// node online/probabilidade.mjs [maos] [partidas] [pessoas]
import{REGRAS,distribuir,montar}from './regras.mjs';
import{nova,jogar,visao}from './partida.mjs';
import{robo}from './robo.mjs';
const H=+process.argv[2]||60000,G=+process.argv[3]||1500,rnd=m=>Math.floor(Math.random()*m),pc=x=>(100*x).toFixed(1).replace('.',',')+'%';
const C=(a,b)=>{let r=1;for(let i=0;i<b;i++)r*=(a-i)/(b-i);return r};
console.log('CONTA EXATA, 2 pessoas, 9 cartas, 104 cartas, 4 coringas');
for(const k of[0,1,2,3])console.log(`  ${k} coringa na mao: ${pc(C(4,k)*C(99,9-k)/C(103,9))}`);
console.log(`  uma carta exata que falta, 1 copia fora, esta com a outra pessoa: ${pc(9/94)}`);
console.log(`  idem com as 2 copias fora: ${pc(1-C(92,9)/C(94,9))}`);
let par=0,rep=0,gem=0;const pronto=[0,0,0,0];
for(let i=0;i<H;i++){const{maos:[a,b],vira}=distribuir(2,REGRAS,rnd);if(a.some(c=>b.some(d=>c%52===d%52)))gem++;if(new Set(a.map(c=>c%52)).size<9)rep++;const f=montar(a,vira).soltas;pronto[f===0?3:f<=3?2:f<=6?1:0]++}
console.log(`SORTEIO DE ${H} MAOS\n  as duas pessoas tem uma carta gemea: ${pc(gem/H)}\n  a pessoa recebe duas cartas identicas: ${pc(rep/H)}\n  comeca sem nenhum jogo: ${pc(pronto[0]/H)}\n  com 1 jogo: ${pc(pronto[1]/H)}, com 2: ${pc(pronto[2]/H)}, ja batida: ${(100*pronto[3]/H).toFixed(3)}%`);
for(const P of process.argv[4]?[+process.argv[4]]:[2,4]){const vez=[],pts=[];let prim=0,multa=0,preso=0;
  for(let g=0;g<G/(P/2);g++){const e=nova(Array.from({length:P},(_,i)=>({id:i})),REGRAS,rnd);let t=0;while(e.fase!=='fim'&&e.fase!=='acabou'&&t++<3000)jogar(e,e.vez,robo(visao(e,e.vez)),rnd);
    if(!e.fim||e.fim.b===null){preso++;continue}vez.push(Math.ceil(e.turno/P));if(e.fim.b===0)prim++;pts.push(...Object.values(e.fim.p))}
  vez.sort((a,b)=>a-b);
  console.log(`${P} ROBOS, ${vez.length} rodadas, ${preso} sem batida\n  bate na vez: metade ate a ${vez[vez.length>>1]}, 90% ate a ${vez[Math.floor(vez.length*.9)]}\n  quem comeca vence: ${pc(prim/vez.length)}\n  quem perde leva em media ${(pts.reduce((a,b)=>a+b,0)/pts.length).toFixed(0)} pontos`)}
