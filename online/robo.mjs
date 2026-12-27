// Robo simples. So enxerga a visao(), como qualquer pessoa.
import{montar,ehCoringa,n,s}from'./regras.mjs';
const nota=(m,v)=>{
  let p=montar(m,v).soltas*10;
  for(let i=0;i<m.length;i++)for(let k=i+1;k<m.length;k++){const a=m[i],b=m[k];if(ehCoringa(a,v)||ehCoringa(b,v))continue;const d=Math.abs(n(a)-n(b));if(d===0&&s(a)!==s(b)||s(a)===s(b)&&(d===1||d===2||d>=11))p-=1}
  for(const c of m)if(ehCoringa(c,v))p-=6;
  return p;
};
const melhor=(m,v,nao)=>{let r=null;for(const c of m){if(c===nao)continue;const k=m.filter(x=>x!==c),p=nota(k,v)-Math.min(10,n(c))/20;if(!r||p<r.p)r={p,k,c}}return r};
export const robo=V=>{
  if(V.fase==='compra'){
    if(V.lixo===null)return{t:'monte'};
    const j=melhor([...V.mao,V.lixo],V.vira,V.lixo);
    return{t:j.p<nota(V.mao,V.vira)-8?'lixo':'monte'};
  }
  const j=melhor(V.mao,V.vira,V.pegou);
  if(montar(j.k,V.vira).soltas===0)return{t:'bate',c:j.c};
  // a carta que pegou do lixo pode sair se for para bater
  if(V.pegou!==null){const k=V.mao.filter(x=>x!==V.pegou);if(montar(k,V.vira).soltas===0)return{t:'bate',c:V.pegou}}
  return{t:'descarta',c:j.c};
};
