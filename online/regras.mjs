// Regras do pontinho, sem tela e sem rede. Serve para o servidor e para as contas.
// Base: regra da Copag, com o coringa da casa. O que muda de casa para casa fica em REGRAS.
export const REGRAS={cartas:9,limite:100,coringa:'corOposta',maxCoringaPorJogo:1,asDepoisDoRei:true,valorCoringa:15,valorAs:15,valorFigura:10,multaCoringa:30};
export const NAIPES=['copas','ouros','espadas','paus'];

// carta: 0 a 103. n: 1 (as) a 13 (rei), s: naipe, dois baralhos
export const n=c=>c%52%13+1;
export const s=c=>Math.floor(c%52/13);
const tipo=c=>c%52;

// sorteio sem vies, com o gerador seguro do sistema
const sorteia=m=>{const b=new Uint32Array(1),max=2**32-2**32%m;do crypto.getRandomValues(b);while(b[0]>=max);return b[0]%m};
export const embaralhar=(rnd=sorteia)=>{const d=Array.from({length:104},(_,i)=>i);for(let i=103;i>0;i--){const k=rnd(i+1);[d[i],d[k]]=[d[k],d[i]]}return d};

// Regra da casa: a carta seguinte ao vira, nos dois naipes da cor oposta. Vira 5 vermelho, coringa 6 preto.
// Depois do rei vem o as. Outras casas usam 'todos' os naipes ou so o mesmo 'naipe'.
export const vermelha=c=>s(c)<2;
export const ehCoringa=(c,vira,R=REGRAS)=>n(c)===n(vira)%13+1&&(R.coringa==='todos'||(R.coringa==='naipe'?s(c)===s(vira):vermelha(c)!==vermelha(vira)));
export const valor=(c,vira,R=REGRAS)=>ehCoringa(c,vira,R)?R.valorCoringa:n(c)===1?R.valorAs:n(c)>10?R.valorFigura:n(c);

export const distribuir=(pessoas,R=REGRAS,rnd)=>{
  const d=embaralhar(rnd),maos=Array.from({length:pessoas},()=>[]);
  for(let v=0;v<R.cartas;v++)maos.forEach(m=>m.push(d.pop()));
  return{maos,vira:d.pop(),monte:d,lixo:[]};
};

// Um jogo (trinca ou sequencia), em ordem de mostrar, ou null.
// Trinca e o "jogo louco": tres naipes diferentes. O coringa nunca fica na ponta da sequencia,
// a nao ser para bater: ai as regras passam por paraBater().
export const paraBater=R=>({...R,coringaNaPonta:true});
export const jogo=(cs,vira,R=REGRAS)=>{
  if(cs.length<3)return null;
  if(cs.length>3&&new Set(cs.map(s)).size>2)return null;
  for(const cor of[null,...(R.maxCoringaPorJogo?cs.filter(c=>ehCoringa(c,vira,R)):[])]){
    const q=cs.filter(c=>c!==cor);
    if(cs.length===3&&q.every(c=>n(c)===n(q[0]))&&new Set(q.map(s)).size===q.length)return cor===null?q:[...q,cor];
    if(q.some(c=>s(c)!==s(q[0])))continue;
    for(const alto of[0,1]){
      if(alto&&!R.asDepoisDoRei)continue;
      const v=c=>alto&&n(c)===1?14:n(c),o=[...q].sort((a,b)=>v(a)-v(b)),p=o.map(v);
      if(p.some((x,i)=>i&&x===p[i-1])||p.at(-1)-p[0]>=cs.length)continue;
      if(cor===null){if(p.at(-1)-p[0]===q.length-1)return o;continue}
      const f=p.findIndex((x,i)=>i&&x-p[i-1]>1);
      if(f>0)return[...o.slice(0,f),cor,...o.slice(f)];
      if(R.coringaNaPonta)return p.at(-1)<14?[...o,cor]:[cor,...o];
    }
  }
  return null;
};

// Jogo louco: a trinca. Com coringa no lugar de uma carta, so desce para bater.
export const louco=g=>n(g[0])===n(g[1]);
export const loucoComCoringa=g=>louco(g)&&n(g[2])!==n(g[0]);
export const soma=(mao,vira,R=REGRAS)=>mao.reduce((a,c)=>a+valor(c,vira,R),0);

// Melhor arrumacao da mao: menos cartas soltas e, no empate, menos pontos soltos, sem gastar coringa a toa.
export const montar=(mao,vira,R=REGRAS)=>{
  const N=mao.length,T=1<<N,J=[],bits=new Uint8Array(T);
  for(let b=1;b<T;b++)bits[b]=bits[b>>1]+(b&1);
  for(let b=7;b<T;b++)if(bits[b]>=3&&bits[b]<=7){const g=jogo(mao.filter((_,i)=>b>>i&1),vira,R);if(g)J.push([b,g])}
  const memo=new Array(T);
  const rec=b=>{
    if(!b)return{f:0,p:0,j:[]};if(memo[b])return memo[b];
    const i=31-Math.clz32(b),r=rec(b&~(1<<i));let m={f:r.f+1,p:r.p+(ehCoringa(mao[i],vira,R)?0:valor(mao[i],vira,R)),j:r.j};
    for(const[x,g]of J)if(x>>i&1&&(x&b)===x){const y=rec(b&~x);if(y.f<m.f||y.f===m.f&&y.p<m.p)m={f:y.f,p:y.p,j:[...y.j,g]}}
    return memo[b]=m;
  };
  const m=rec(T-1),us=new Set(m.j.flat());
  return{soltas:m.f,pontos:m.p,jogos:m.j,resto:mao.filter(c=>!us.has(c))};
};

// Encostar cartas em um jogo da mesa: devolve o jogo novo, em ordem, ou null.
// No jogo louco e queimar: so entra carta de mesmo valor e de um dos tres naipes que ja estao nele.
export const encosta=(mesa,cs,vira,R=REGRAS)=>{
  if(!cs.length)return null;
  if(louco(mesa))return cs.every(c=>n(c)===n(mesa[0])&&mesa.some(x=>s(x)===s(c)))?[...mesa,...cs]:null;
  return jogo([...mesa,...cs],vira,R);
};

// Trocar pelo coringa da mesa: c e a carta que ele esta substituindo na sequencia. Devolve {g, coringa} ou null.
export const troca=(mesa,c,vira,R=REGRAS)=>{
  if(louco(mesa)||ehCoringa(c,vira,R))return null;const so={...R,maxCoringaPorJogo:0};
  if(jogo(mesa,vira,so))return null; // coringa no proprio lugar e carta normal
  for(const x of mesa)if(ehCoringa(x,vira,R)){const g=jogo([...mesa.filter(y=>y!==x),c],vira,so);if(g)return{g,coringa:x}}
  return null;
};

// Da para bater? Procura como descer e encostar tudo, sobrando no maximo a carta do descarte (c).
// deve: carta pega do lixo ou do vira, que nao pode ser a do descarte.
export const plano=(mao,mesa,vira,R0=REGRAS,deve=null)=>{
  const R=paraBater(R0);
  const N=mao.length,T=1<<N,tira=b=>mao.filter((_,i)=>b>>i&1);
  // o que cabe nos jogos da mesa
  let ja=new Map([[0,[]]]);
  mesa.forEach((g,j)=>{
    const ops=[];
    const cabe=mao.map((c,i)=>i).filter(i=>louco(g)?n(mao[i])===n(g[0]):ehCoringa(mao[i],vira,R)||g.some(x=>s(x)===s(mao[i])));
    for(let k=1;k<1<<cabe.length;k++){let b=0;cabe.forEach((i,z)=>{if(k>>z&1)b|=1<<i});if(encosta(g,tira(b),vira,R))ops.push(b)}
    const nv=new Map(ja);for(const[b,l]of ja)for(const o of ops)if(!(b&o)&&!nv.has(b|o))nv.set(b|o,[...l,{j,cs:tira(o)}]);
    ja=nv;
  });
  for(const[b,poe]of[...ja].sort((x,y)=>x[1].length-y[1].length)){
    const falta=mao.filter((_,i)=>!(b>>i&1));
    for(const c of[...[...falta].sort((x,y)=>ehCoringa(x,vira,R)-ehCoringa(y,vira,R)||valor(y,vira,R)-valor(x,vira,R)),null]){
      if(c!==null&&c===deve)continue;
      const q=falta.filter(x=>x!==c);if(q.length===1||q.length===2)continue;
      const m=q.length?montar(q,vira,R):{soltas:0,jogos:[]};
      if(!m.soltas)return{c,poe,desce:m.jogos};
    }
  }
  return null;
};

// Como usar agora a carta c, do lixo ou do vira: {t:'desce',cs}, {t:'poe',j,cs}, {t:'troca',j,cs}, {t:'bate'} ou null.
export const uso=(mao,c,mesa,vira,R=REGRAS)=>{
  const m=mao.filter(x=>x!==c);let r=null;
  if(plano([...m,c],mesa,vira,R,c))return{t:'bate'};
  const bom=(j,cs)=>{const f=montar(m.filter(x=>!cs.includes(x)),vira,R),k=f.soltas+cs.filter(x=>ehCoringa(x,vira,R)).length*2;if(!r||k<r.k)r={k,j}};
  for(let b=0;b<1<<m.length;b++){
    const cs=[c,...m.filter((_,i)=>b>>i&1)];if(cs.length>7||cs.length>m.length)continue;
    const g=jogo(cs,vira,R);if(g&&!loucoComCoringa(g))bom({t:'desce',cs:g},cs);
    if(cs.length<5)mesa.forEach((g,j)=>{if(encosta(g,cs,vira,R))bom({t:'poe',j,cs},cs)});
  }
  if(!r)mesa.forEach((g,j)=>{if(troca(g,c,vira,R))r={j:{t:'troca',j,cs:[c]}}});
  return r&&r.j;
};
