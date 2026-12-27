// node online/probabilidade.mjs [maos] [partidas] [pessoas]
import{REGRAS,distribuir,ehCoringa,arrumar,n,s}from './regras.mjs';
const H=+process.argv[2]||60000,G=+process.argv[3]||1500,rnd=m=>Math.floor(Math.random()*m),pc=x=>(100*x).toFixed(1).replace('.',',')+'%';
const C=(a,b)=>{let r=1;for(let i=0;i<b;i++)r*=(a-i)/(b-i);return r};
console.log('CONTA EXATA, 2 pessoas, 9 cartas, 104 cartas, 4 coringas');
for(const k of[0,1,2,3])console.log(`  ${k} coringa na mao: ${pc(C(4,k)*C(99,9-k)/C(103,9))}`);
console.log(`  uma carta exata que falta, 1 copia fora, esta com a outra pessoa: ${pc(9/94)}`);
console.log(`  idem com as 2 copias fora: ${pc(1-C(92,9)/C(94,9))}`);
let par=0,rep=0,gem=0;const pronto=[0,0,0,0];
for(let i=0;i<H;i++){const{maos:[a,b],vira}=distribuir(2,REGRAS,rnd);if(a.some(c=>b.some(d=>c%52===d%52)))gem++;if(new Set(a.map(c=>c%52)).size<9)rep++;const f=arrumar(a,vira).soltas;pronto[f===0?3:f<=3?2:f<=6?1:0]++}
console.log(`SORTEIO DE ${H} MAOS\n  as duas pessoas tem uma carta gemea: ${pc(gem/H)}\n  a pessoa recebe duas cartas identicas: ${pc(rep/H)}\n  comeca sem nenhum jogo: ${pc(pronto[0]/H)}\n  com 1 jogo: ${pc(pronto[1]/H)}, com 2: ${pc(pronto[2]/H)}, ja batida: ${(100*pronto[3]/H).toFixed(3)}%`);
// robo simples: guarda o que forma jogo e o que esta perto de formar
const nota=(m,v)=>{let p=arrumar(m,v).soltas*10;for(let i=0;i<m.length;i++)for(let k=i+1;k<m.length;k++){const a=m[i],b=m[k];if(ehCoringa(a,v)||ehCoringa(b,v))continue;const d=Math.abs(n(a)-n(b));if(d===0&&s(a)!==s(b)||s(a)===s(b)&&(d===1||d===2||d>=11))p-=1}for(const c of m)if(ehCoringa(c,v))p-=6;return p};
const melhor=(m,v)=>{let r=null;m.forEach((c,i)=>{const k=m.filter((_,z)=>z!==i),p=nota(k,v);if(!r||p<r.p)r={p,k,c}});return r};
for(const P of process.argv[4]?[+process.argv[4]]:[2,4]){let vez=[],pts=[],prim=0,seca=0;
  for(let g=0;g<G/(P/2);g++){const{maos,vira,monte,lixo}=distribuir(P,REGRAS,rnd);let t=0,fim=false;
    while(monte.length&&!fim){const q=t%P,m=maos[q],L=lixo.at(-1);let j=null;if(L!=null&&!ehCoringa(L,vira)){j=melhor([...m,L],vira);if(j.p<nota(m,vira)-8)lixo.pop();else j=null}
      j??=melhor([...m,monte.pop()],vira);maos[q]=j.k;lixo.push(j.c);t++;
      if(arrumar(j.k,vira).soltas===0){fim=true;vez.push(Math.ceil(t/P));if(!q)prim++;maos.forEach((x,i)=>i!==q&&pts.push(arrumar(x,vira).pontos))}}
    if(!fim)seca++}
  vez.sort((a,b)=>a-b);const md=pts.reduce((a,b)=>a+b,0)/pts.length;
  console.log(`${P} ROBOS, ${vez.length+seca} rodadas\n  bate na vez: metade ate a ${vez[vez.length>>1]}, 90% ate a ${vez[Math.floor(vez.length*.9)]}\n  monte acaba sem ninguem bater: ${pc(seca/(vez.length+seca))}\n  quem comeca vence: ${pc(prim/vez.length)}\n  quem perde leva em media ${md.toFixed(0)} pontos se so contam as cartas soltas`)}
