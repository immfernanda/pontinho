// Partida de pontinho, sem tela e sem rede. O servidor vai usar este mesmo arquivo.
// Quem joga so recebe visao(): a propria mao e a quantidade de cartas dos outros.
import{REGRAS,embaralhar,jogo,loucoComCoringa,paraBater,encosta,troca,plano,uso,soma,ehCoringa}from'./regras.mjs';

// comeca: posicao de quem corta e abre a primeira rodada
export const nova=(pessoas,R=REGRAS,rnd,comeca=0)=>dar({regras:R,pessoas:pessoas.map(p=>({...p})),pontos:Object.fromEntries(pessoas.map(p=>[p.id,0])),rodadas:[],comeca},rnd);
const vivos=e=>e.pessoas.filter(p=>e.pontos[p.id]<e.regras.limite).map(p=>p.id);
// Uma pessoa embaralha e a outra corta. Quem corta recebe a primeira carta e abre a rodada.
const dar=(e,rnd)=>{
  const ids=vivos(e),k=e.comeca%ids.length;
  return Object.assign(e,{mesa:ids,corta:ids[k],embaralha:ids[(k+ids.length-1)%ids.length],vez:ids[k],fase:'corte',turno:0,baralho:embaralhar(rnd),embs:0,passou:false,corte:null,maos:Object.fromEntries(ids.map(x=>[x,[]])),vira:null,monte:[],lixo:[],jogos:[],multas:{},viraUsada:false,deve:null,ult:null,fim:null});
};
// O fim da lista e o topo do baralho. em: quantas cartas ficam no monte de cima.
// Quem corta leva a de baixo do monte de cima; o resto sai do topo do monte de baixo, e o de cima vai para o fundo.
const cortar=(e,em)=>{
  const b=e.baralho,k=e.mesa.indexOf(e.corta),cima=b.slice(-em);
  e.maos[e.corta].push(cima.shift());e.monte=[...cima,...b.slice(0,-em)];e.baralho=null;e.corte=em;
  for(let i=1;i<e.regras.cartas*e.mesa.length;i++)e.maos[e.mesa[(k+i)%e.mesa.length]].push(e.monte.pop());
  e.vira=e.monte.pop();e.fase='compra';return e;
};
const erro=t=>{throw new Error(t)};
// b: quem bateu, ou null quando alguem estourou na multa
const encerra=(e,b)=>{
  const p={};
  if(b!==null)for(const x of e.mesa)if(x!==b){p[x]=soma(e.maos[x],e.vira,e.regras);e.pontos[x]+=p[x]}
  const v=vivos(e),venceu=v.length===1?v[0]:v.length?null:b;
  e.rodadas.push({b,p,multas:{...e.multas}});e.fim={b,p,multas:{...e.multas},maos:Object.fromEntries(e.mesa.map(x=>[x,e.maos[x]])),venceu};e.fase=venceu===null?'fim':'acabou';return e;
};
const pega=(e,id,cs)=>{const m=e.maos[id];if(!Array.isArray(cs)||!cs.length||new Set(cs).size!==cs.length||cs.some(c=>!m.includes(c)))erro('Essa carta não está na sua mão.');return m.filter(c=>!cs.includes(c))};

// jogadas: {t:'embaralha'} {t:'passa'} {t:'corta',em} {t:'monte'} {t:'lixo'} {t:'vira'} {t:'desce',cs} {t:'poe',j,cs} {t:'troca',j,cs:[c]} {t:'descarta',c} {t:'bate'} {t:'fura'} {t:'segue'}
export const jogar=(e,id,j,rnd)=>{
  if(j.t==='segue'){if(e.fase!=='fim')erro('A rodada não acabou.');e.comeca++;return dar(e,rnd)}
  if(e.fase==='fim'||e.fase==='acabou')erro('A rodada acabou.');
  if(j.t==='embaralha'){if(e.fase!=='corte'||id!==e.embaralha)erro('Não é você quem embaralha.');e.baralho=embaralhar(rnd);e.embs++;return e}
  if(j.t==='passa'){if(e.fase!=='corte'||id!==e.embaralha)erro('Não é você quem embaralha.');e.passou=true;return e}
  // furar a vez: quem consegue bater com a carta que outra pessoa acabou de largar pega e bate
  if(j.t==='fura'){
    if(e.fase!=='compra'||e.ult?.t!=='descarta'||e.ult.id===id||!e.maos[id])erro('Agora não dá para furar a vez.');
    const c=e.lixo.at(-1);if(!plano([...e.maos[id],c],e.jogos.map(g=>g.cs),e.vira,e.regras,c))erro('Só fura a vez quem consegue bater.');
    e.maos[id].push(e.lixo.pop());e.deve=c;e.vez=id;e.fase='descarta';e.turno++;return jogar(e,id,{t:'bate'});
  }
  if(id!==e.vez)erro('Não é a sua vez.');
  if(e.fase==='corte'){
    if(j.t!=='corta')erro('Primeiro corte o baralho.');
    if(!Number.isInteger(j.em)||j.em<1||j.em>=e.baralho.length)erro('Corte no meio do baralho.');
    return cortar(e,j.em);
  }
  const m=e.maos[id],V=e.vira,R=e.regras,mesa=e.jogos.map(g=>g.cs);
  // do lixo, ou o vira para quem abre a rodada: so para descer na hora
  if(j.t==='lixo'||j.t==='vira'){
    if(e.fase!=='compra')erro('Você já comprou.');
    if(j.t==='lixo'&&!e.lixo.length)erro('O lixo está vazio.');
    if(j.t==='vira'&&(e.turno||e.viraUsada))erro('O vira é só para quem abre a rodada.');
    const c=j.t==='lixo'?e.lixo.at(-1):V;
    if(!uso(m,c,mesa,V,R))erro('Só pode pegar essa se for descer com ela agora.');
    if(j.t==='lixo')e.lixo.pop();else e.viraUsada=true;
    m.push(c);e.deve=c;e.fase='descarta';e.turno++;e.ult={id,t:j.t,c};return e;
  }
  if(j.t==='monte'){
    if(e.fase!=='compra')erro('Você já comprou.');
    // monte vazio: embaralha o lixo, menos a carta de cima
    if(!e.monte.length){if(e.lixo.length<2)erro('Acabaram as cartas do monte.');const topo=e.lixo.pop(),s=new Set(e.lixo);e.monte=embaralhar(rnd).filter(c=>s.has(c));e.lixo=[topo]}
    m.push(e.monte.pop());e.fase='descarta';e.turno++;e.ult={id,t:j.t,c:null};return e;
  }
  if(e.fase!=='descarta')erro('Compre uma carta primeiro.');
  if(e.deve!==null&&j.t!=='bate'&&!(j.cs||[]).includes(e.deve))erro('Primeiro desça a carta que você pegou.');
  if(j.t==='desce'){
    const r=pega(e,id,j.cs),g=jogo(j.cs,V,r.length<2?paraBater(R):R);
    if(!g)erro('Isso não é um jogo. O coringa não pode ficar na ponta.');
    if(loucoComCoringa(g)&&r.length>1)erro('Jogo louco com coringa, só para bater.');
    e.maos[id]=r;e.deve=null;e.jogos.push({id,cs:g});e.ult={id,t:'desce',cs:g};return r.length?e:encerra(e,id);
  }
  if(j.t==='poe'){
    const g=e.jogos[j.j]||erro('Esse jogo não está na mesa.'),r=pega(e,id,j.cs),k=encosta(g.cs,j.cs,V,r.length<2?paraBater(R):R);
    if(!k)erro('Não encaixa nesse jogo.');
    g.cs=k;e.maos[id]=r;e.deve=null;e.ult={id,t:'poe',cs:[...j.cs]};return r.length?e:encerra(e,id);
  }
  if(j.t==='troca'){
    const g=e.jogos[j.j]||erro('Esse jogo não está na mesa.'),r=pega(e,id,j.cs),k=j.cs.length===1&&troca(g.cs,j.cs[0],V,R);
    if(!k)erro('Essa não é a carta do coringa.');
    g.cs=k.g;e.maos[id]=[...r,k.coringa];e.deve=null;e.ult={id,t:'troca',cs:[...j.cs],c:k.coringa};return e;
  }
  if(j.t==='bate'){
    const p=plano(m,mesa,V,R,e.deve)||erro('Ainda não dá para bater.');
    p.poe.forEach(({j,cs})=>{e.jogos[j].cs=encosta(e.jogos[j].cs,cs,V,paraBater(R))});p.desce.forEach(cs=>e.jogos.push({id,cs}));
    if(p.c!==null)e.lixo.push(p.c);e.maos[id]=[];e.deve=null;e.ult={id,t:'bate',c:p.c};return encerra(e,id);
  }
  if(j.t!=='descarta')erro('Jogada desconhecida.');
  const r=pega(e,id,[j.c]);
  e.maos[id]=r;e.lixo.push(j.c);e.ult={id,t:'descarta',c:j.c};
  if(!r.length)return encerra(e,id);
  // largou o coringa sem bater: multa na hora
  if(ehCoringa(j.c,V,R)){e.multas[id]=(e.multas[id]||0)+R.multaCoringa;e.pontos[id]+=R.multaCoringa;e.ult.multa=R.multaCoringa;if(vivos(e).length<2)return encerra(e,null)}
  e.vez=e.mesa[(e.mesa.indexOf(id)+1)%e.mesa.length];e.fase='compra';return e;
};

export const visao=(e,id)=>({eu:id,pessoas:e.pessoas,pontos:e.pontos,limite:e.regras.limite,mesa:e.mesa,vez:e.vez,fase:e.fase,corta:e.corta,embaralha:e.embaralha,corte:e.corte,embs:e.embs,passou:e.passou,turno:e.turno,vira:e.vira,viraLivre:!e.turno&&!e.viraUsada,viraUsada:e.viraUsada,mao:e.maos[id]||[],cartas:Object.fromEntries(e.mesa.map(x=>[x,e.maos[x].length])),jogos:e.jogos,monte:e.monte.length,lixo:e.lixo.at(-1)??null,pilha:e.lixo.slice(-3),deve:e.deve,ult:e.ult,fim:e.fim,rodadas:e.rodadas});
