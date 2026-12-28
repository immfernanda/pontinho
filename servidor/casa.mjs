// A casa: quem esta online, salas e partidas. Sem rede e sem relogio proprio, para dar para testar.
// envia(id,msg) manda para uma pessoa; guarda(sala) e apaga(cod) persistem.
import{nova,jogar,visao}from'../online/partida.mjs';
export const LUGARES=2,VALIDADE=24*3600e3,MAXSALAS=60;
const LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ';
const sorteia=m=>crypto.getRandomValues(new Uint32Array(1))[0]%m;
const palavra=k=>Array.from({length:k},()=>LETRAS[sorteia(LETRAS.length)]).join('');
const texto=(t,k)=>String(t??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').trim().slice(0,k);
const erro=t=>{throw new Error(t)};
const JOGADAS=['embaralha','passa','corta','monte','lixo','vira','desce','poe','troca','descarta','bate','fura'];

export class Casa{
  constructor({envia,guarda=()=>{},apaga=()=>{},salas=[],gente=[],agora=()=>Date.now()}){
    Object.assign(this,{envia,guarda,apaga,agora});this.gente=new Map(gente.map(g=>[g.id,g]));this.salas=new Map(salas.map(s=>[s.cod,s]));this.erros=new Map();
  }
  salaDe(id){for(const s of this.salas.values())if(s.gente.some(g=>g.id===id))return s;return null}
  limpa(){for(const s of[...this.salas.values()])if(this.agora()-s.mexeu>VALIDADE&&!s.gente.some(g=>this.gente.has(g.id))){this.salas.delete(s.cod);this.apaga(s.cod)}}
  lista(){
    return{t:'casa',gente:[...this.gente.values()].map(g=>({id:g.id,nome:g.nome,p:g.p,sala:this.salaDe(g.id)?.cod||null})),
      salas:[...this.salas.values()].filter(s=>s.gente.some(g=>this.gente.has(g.id))).map(s=>({cod:s.cod,nomes:s.gente.map(g=>g.nome),senha:!!s.senha,n:s.gente.length,joga:!!s.E}))};
  }
  espalha(){const l=this.lista();for(const id of this.gente.keys())this.envia(id,l)}
  mostra(s){
    s.mexeu=this.agora();this.guarda(s);
    for(const g of s.gente)this.envia(g.id,{t:'sala',eu:g.id,sala:{cod:s.cod,chave:s.chave,senha:!!s.senha,gente:s.gente.map(x=>({...x,on:this.gente.has(x.id)})),prontos:s.prontos,joga:!!s.E},V:s.E?visao(s.E,g.id):null});
  }
  // nome e personagem; volta para a sala onde a pessoa estava
  oi(id,m){
    const g={id,nome:texto(m.nome,16)||'Visita',p:/^[a-z]{2,12}$/.test(m.p)?m.p:'unicornio'};
    if(!this.gente.has(id)&&this.gente.size>=200)erro('A casa está cheia.');
    this.gente.set(id,g);this.limpa();const s=this.salaDe(id);
    if(s){s.gente=s.gente.map(x=>x.id===id?g:x);if(s.E)s.E.pessoas=s.E.pessoas.map(x=>x.id===id?g:x);this.mostra(s)}else this.envia(id,{t:'sala',eu:id,sala:null,V:null});
    this.espalha();
  }
  caiu(id){if(!this.gente.delete(id))return;const s=this.salaDe(id);if(s)this.mostra(s);this.espalha()}
  senta(s,id){if(s.gente.length>=LUGARES)erro('Essa sala já está cheia.');this.sai(id,s);if(!s.gente.some(g=>g.id===id))s.gente.push(this.gente.get(id));this.mostra(s);this.espalha()}
  sai(id,menos){
    const s=this.salaDe(id);if(!s||s===menos)return;
    const g=s.gente.find(x=>x.id===id);s.gente=s.gente.filter(x=>x.id!==id);s.E=null;s.prontos=[];
    this.envia(id,{t:'sala',eu:id,sala:null,V:null});
    if(!s.gente.length){this.salas.delete(s.cod);this.apaga(s.cod)}else{this.mostra(s);s.gente.forEach(x=>this.envia(x.id,{t:'erro',m:g.nome+' saiu da sala.'}))}
  }
  cria(id,senha){
    this.limpa();if(this.salas.size>=MAXSALAS)erro('Tem sala demais. Tente mais tarde.');this.sai(id);
    let cod;do cod=palavra(4);while(this.salas.has(cod));
    const s={cod,chave:palavra(12),senha:senha||null,gente:[],chamados:[],prontos:[],E:null,mexeu:this.agora()};this.salas.set(cod,s);s.gente.push(this.gente.get(id));return s;
  }
  comeca(s){s.prontos=[];s.E=nova(s.gente.map(g=>({...g})),undefined,undefined,sorteia(s.gente.length))}
  // m ja vem com m.senha embaralhada pelo servidor
  recebe(id,m){
    if(!this.gente.has(id))erro('Diga seu nome primeiro.');
    const s=this.salaDe(id);
    if(m.t==='criar'){const n=this.cria(id,m.senha);this.mostra(n);return this.espalha()}
    if(m.t==='entrar'){
      const a=this.salas.get(texto(m.sala,4).toUpperCase());if(!a)erro('Essa sala não existe mais.');if(a===s)return this.mostra(a);
      const livre=!a.senha||a.chamados.includes(id)||m.chave===a.chave;
      if(!livre){
        const k=id+a.cod,e=this.erros.get(k)||0;if(e>=8)erro('Muitas senhas erradas. Peça o link.');
        if(!m.senha)return this.envia(id,{t:'senha',sala:a.cod});
        if(m.senha!==a.senha){this.erros.set(k,e+1);erro('Senha errada.')}
      }
      return this.senta(a,id);
    }
    if(m.t==='sair'){this.sai(id);return this.espalha()}
    if(m.t==='chamar'){
      const q=this.gente.get(m.id);if(!q||q.id===id)erro('Essa pessoa saiu.');
      let a=s;if(!a){a=this.cria(id,null);this.mostra(a);this.espalha()}
      if(a.gente.some(g=>g.id===q.id))erro('Já está na sala.');if(a.gente.length>=LUGARES)erro('A sala já está cheia.');
      if(!a.chamados.includes(q.id))a.chamados=[...a.chamados,q.id].slice(-20);this.guarda(a);
      const e=this.gente.get(id);return this.envia(q.id,{t:'convite',sala:a.cod,nome:e.nome,p:e.p});
    }
    if(!s)erro('Entre em uma sala.');
    if(m.t==='reage'){const f=texto(m.f,40);if(f)s.gente.forEach(g=>g.id!==id&&this.envia(g.id,{t:'reacao',f,m:['pula','treme','gira'].includes(m.m)?m.m:'pula'}));return}
    if(m.t==='comecar'){if(s.E)return;if(s.gente.length<2)erro('Falta gente na mesa.');this.comeca(s);this.mostra(s);return this.espalha()}
    if(!s.E)erro('A partida não começou.');
    // proxima rodada e revanche: quando todo mundo que esta online tocar
    if(m.t==='segue'||m.t==='denovo'){
      if(s.E.fase!==(m.t==='segue'?'fim':'acabou'))return;
      if(!s.prontos.includes(id))s.prontos.push(id);
      if(s.gente.every(g=>s.prontos.includes(g.id)||!this.gente.has(g.id))){s.prontos=[];if(m.t==='segue')jogar(s.E,id,{t:'segue'});else this.comeca(s)}
      return this.mostra(s);
    }
    if(m.t==='jogada'){
      const j=m.j||{};if(!JOGADAS.includes(j.t))erro('Jogada desconhecida.');
      if(j.t==='corta'&&!s.E.passou)erro('Espere embaralhar.');
      const e=structuredClone(s.E);jogar(e,id,{t:j.t,em:j.em,j:j.j,c:j.c,cs:j.cs});s.E=e;return this.mostra(s);
    }
    erro('Não entendi.');
  }
}
