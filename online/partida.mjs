// Partida de pontinho, sem tela e sem rede. O servidor vai usar este mesmo arquivo.
// Quem joga so recebe visao(): a propria mao e a quantidade de cartas dos outros.
import{REGRAS,embaralhar,distribuir,montar}from'./regras.mjs';

export const nova=(pessoas,R=REGRAS,rnd)=>{
  const e={regras:R,pessoas:pessoas.map(p=>({...p})),pontos:Object.fromEntries(pessoas.map(p=>[p.id,0])),rodadas:[],comeca:0};
  return dar(e,rnd);
};
const vivos=e=>e.pessoas.filter(p=>e.pontos[p.id]<e.regras.limite).map(p=>p.id);
const dar=(e,rnd)=>{
  const ids=vivos(e),d=distribuir(ids.length,e.regras,rnd);
  return Object.assign(e,{mesa:ids,vez:ids[e.comeca%ids.length],fase:'compra',maos:Object.fromEntries(ids.map((x,i)=>[x,d.maos[i]])),vira:d.vira,monte:d.monte,lixo:[],pegou:null,ult:null,fim:null});
};
const erro=t=>{throw new Error(t)};

// jogadas: {t:'monte'} {t:'lixo'} {t:'descarta',c} {t:'bate',c} {t:'segue'}
export const jogar=(e,id,j,rnd)=>{
  if(j.t==='segue'){if(e.fase!=='fim')erro('A rodada não acabou.');e.comeca++;return dar(e,rnd)}
  if(e.fase==='fim'||e.fase==='acabou')erro('A rodada acabou.');
  if(id!==e.vez)erro('Não é a sua vez.');
  const m=e.maos[id];
  if(j.t==='monte'||j.t==='lixo'){
    if(e.fase!=='compra')erro('Você já comprou. Descarte uma.');
    if(j.t==='lixo'&&!e.lixo.length)erro('O lixo está vazio.');
    // monte vazio: embaralha o lixo, menos a carta de cima
    if(j.t==='monte'&&!e.monte.length){const topo=e.lixo.pop(),s=new Set(e.lixo);e.monte=embaralhar(rnd).filter(c=>s.has(c));e.lixo=[topo]}
    const c=(j.t==='monte'?e.monte:e.lixo).pop();
    m.push(c);e.pegou=j.t==='lixo'?c:null;e.fase='descarta';e.ult={id,t:j.t,c:j.t==='lixo'?c:null};return e;
  }
  if(j.t!=='descarta'&&j.t!=='bate')erro('Jogada desconhecida.');
  if(e.fase!=='descarta')erro('Compre uma carta primeiro.');
  const i=m.indexOf(j.c);if(i<0)erro('Essa carta não está na sua mão.');
  if(j.t==='descarta'&&j.c===e.pegou)erro('Essa você acabou de pegar do lixo. Descarte outra.');
  const r=m.filter(c=>c!==j.c);
  if(j.t==='bate'&&montar(r,e.vira,e.regras).soltas)erro('Ainda tem carta solta.');
  e.maos[id]=r;e.lixo.push(j.c);e.pegou=null;e.ult={id,t:j.t,c:j.c};
  if(j.t==='descarta'){e.vez=e.mesa[(e.mesa.indexOf(id)+1)%e.mesa.length];e.fase='compra';return e}
  const p={},maos={};
  for(const x of e.mesa){const a=montar(e.maos[x],e.vira,e.regras);maos[x]={jogos:a.jogos,resto:a.resto};if(x!==id){p[x]=a.pontos;e.pontos[x]+=a.pontos}}
  e.rodadas.push({b:id,p});const v=vivos(e);
  e.fim={b:id,p,maos,venceu:v.length===1?v[0]:null};e.fase=v.length===1?'acabou':'fim';return e;
};

export const visao=(e,id)=>({eu:id,pessoas:e.pessoas,pontos:e.pontos,limite:e.regras.limite,mesa:e.mesa,vez:e.vez,fase:e.fase,vira:e.vira,mao:e.maos[id]||[],cartas:Object.fromEntries(e.mesa.map(x=>[x,e.maos[x].length])),monte:e.monte.length,lixo:e.lixo.at(-1)??null,pegou:id===e.vez?e.pegou:null,ult:e.ult,fim:e.fim,rodadas:e.rodadas});
