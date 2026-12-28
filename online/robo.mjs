// Robo. So enxerga a visao(), como qualquer pessoa. Devolve uma jogada por vez.
// Nivel: chance de se distrair em cada decisao (largar carta qualquer, nao ver o lixo, a mesa ou o coringa).
export const NIVEIS={leve:.92,normal:.5,duro:0};
import{montar,plano,uso,encosta,troca,loucoComCoringa,soma,ehCoringa,n,s}from'./regras.mjs';
const nota=(m,v)=>{
  let p=montar(m,v).soltas*10;
  for(let i=0;i<m.length;i++)for(let k=i+1;k<m.length;k++){const a=m[i],b=m[k];if(ehCoringa(a,v)||ehCoringa(b,v))continue;const d=Math.abs(n(a)-n(b));if(d===0&&s(a)!==s(b)||s(a)===s(b)&&(d===1||d===2||d>=11))p-=1}
  return p;
};
const larga=(m,v)=>{let r=null;for(const c of m){const p=nota(m.filter(x=>x!==c),v)-Math.min(10,n(c))/20+(ehCoringa(c,v)?500:0);if(!r||p<r.p)r={p,c}}return r.c};
export const robo=(V,nivel='duro',rnd=Math.random)=>{
  const distrai=()=>rnd()<NIVEIS[nivel];
  if(V.fase==='corte')return{t:'corta',em:20+Math.floor(rnd()*65)};
  const mesa=V.jogos.map(g=>g.cs);
  if(V.fase==='compra'){
    if(V.lixo!==null&&!distrai()&&uso(V.mao,V.lixo,mesa,V.vira))return{t:'lixo'};
    if(V.viraLivre&&!distrai()&&uso(V.mao,V.vira,mesa,V.vira))return{t:'vira'};
    return{t:'monte'};
  }
  if(plano(V.mao,mesa,V.vira,undefined,V.deve))return{t:'bate'};
  if(V.deve!==null)return uso(V.mao,V.deve,mesa,V.vira);
  if(!distrai())for(const c of V.mao){const j=mesa.findIndex(g=>troca(g,c,V.vira));if(j>=0)return{t:'troca',j,cs:[c]}}
  // segura os jogos no comeco; desce quando a rodada anda, quando alguem esta perto de bater ou quando arrisca estourar
  const pressa=V.turno>=V.mesa.length*5||V.mesa.some(x=>x!==V.eu&&V.cartas[x]<=4)||V.pontos[V.eu]+soma(V.mao,V.vira)>=V.limite;
  if(pressa){
    const M=montar(V.mao,V.vira),g=M.jogos.find(g=>!loucoComCoringa(g));if(g)return{t:'desce',cs:g};
    if(!distrai())for(const c of M.resto)if(!ehCoringa(c,V.vira)){const j=mesa.findIndex(g=>encosta(g,[c],V.vira));if(j>=0)return{t:'poe',j,cs:[c]}}
  }
  if(distrai()){const q=montar(V.mao,V.vira).resto.filter(c=>!ehCoringa(c,V.vira));if(q.length)return{t:'descarta',c:q[Math.floor(rnd()*q.length)]}}
  return{t:'descarta',c:larga(V.mao,V.vira)};
};
