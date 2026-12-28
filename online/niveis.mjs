// node online/niveis.mjs [rodadas]: quem bate mais em cada par de niveis
import{nova,jogar,visao}from'./partida.mjs';import{robo,NIVEIS}from'./robo.mjs';
const G=+process.argv[2]||300,so=process.argv[3]?.split(',');
for(const[a,b]of so?[so]:Object.keys(NIVEIS).flatMap(a=>Object.keys(NIVEIS).map(b=>[a,b])).filter(([a,b])=>NIVEIS[a]<NIVEIS[b])){
  let w=0,t=0,tot=0;for(let i=0;i<G;i++){const e=nova([{id:'a'},{id:'b'}],undefined,undefined,i%2),N={a,b};while(e.fase!=='fim'&&e.fase!=='acabou')jogar(e,e.vez,robo(visao(e,e.vez),N[e.vez]));if(e.fim.b){tot++;w+=e.fim.b==='a';t+=e.turno/2}}
  console.log(`${a} contra ${b}: ${a} bate em ${(100*w/tot).toFixed(0)}%, na vez ${(t/tot).toFixed(1)}`)}
