// Regras do pontinho, sem tela e sem rede. Serve para o servidor e para as contas.
// Base: regra da Copag, com o coringa da casa. O que muda de casa para casa fica em REGRAS.
export const REGRAS={cartas:9,limite:100,coringa:'corOposta',maxCoringaPorJogo:1,asDepoisDoRei:true,valorCoringa:20,valorAs:15,valorFigura:10};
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

// Melhor arrumacao da mao: o menor numero de cartas soltas e, no empate, menos pontos.
// O coringa tambem pode ser usado como carta normal, no proprio valor.
export const arrumar=(mao,vira,R=REGRAS)=>{
  const q=new Array(52).fill(0),wt=[];let W=0;
  for(const c of mao)if(ehCoringa(c,vira,R)){W++;wt.push(tipo(c))}else q[tipo(c)]++;
  const memo=new Map(),custo=t=>valor(t,vira,R),menor=(a,b)=>b.f<a.f||b.f===a.f&&b.p<a.p?b:a;
  const rec=w=>{
    let i=0;while(i<52&&!q[i])i++;
    if(i===52)return{f:w,p:w*R.valorCoringa};
    const k=q.join('')+w;if(memo.has(k))return memo.get(k);
    const x=i%13+1,np=Math.floor(i/13);
    q[i]--;const sobra=rec(w);let m={f:sobra.f+1,p:sobra.p+custo(i)};
    const tenta=(resto,cor)=>{if(cor>w||cor>R.maxCoringaPorJogo)return;resto.forEach(t=>q[t]--);m=menor(m,rec(w-cor));resto.forEach(t=>q[t]++)};
    // trinca: mesmo valor, naipes diferentes
    const irmas=[0,1,2,3].filter(z=>z!==np).map(z=>z*13+x-1).filter(t=>q[t]);
    irmas.forEach((a,j)=>{tenta([a],1);irmas.slice(j+1).forEach(b=>tenta([a,b],0))});tenta([],2);
    // sequencia de 3 a 5; maiores sao soma dessas
    for(const eu of x===1&&R.asDepoisDoRei?[1,14]:[x])for(let L=3;L<=5;L++)for(let a=Math.max(1,eu-L+1);a<=eu&&a+L-1<=(R.asDepoisDoRei?14:13);a++){
      const pos=[];for(let z=a;z<a+L;z++)if(z!==eu)pos.push(np*13+(z-1)%13);
      if(new Set(pos).size<pos.length||pos.includes(i))continue;
      const falta=pos.filter(t=>!q[t]);
      if(falta.length<=R.maxCoringaPorJogo)tenta(pos.filter(t=>q[t]),falta.length);
      if(!falta.length&&w)pos.forEach(t=>tenta(pos.filter(u=>u!==t),1));
    }
    q[i]++;memo.set(k,m);return m;
  };
  // cada coringa: livre ou no proprio valor
  let melhor={f:99,p:999};
  for(let b=0;b<1<<W;b++){let w=W;for(let i=0;i<W;i++)if(b>>i&1){q[wt[i]]++;w--}melhor=menor(melhor,rec(w));for(let i=0;i<W;i++)if(b>>i&1)q[wt[i]]--}
  return{soltas:melhor.f,pontos:melhor.p};
};
export const bateu=(mao,vira,R=REGRAS)=>arrumar(mao,vira,R).soltas===0;

// Um jogo pronto (trinca ou sequencia), em ordem de mostrar, ou null.
export const jogo=(cs,vira,R=REGRAS)=>{
  if(cs.length<3)return null;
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
      if(p.at(-1)<(R.asDepoisDoRei?14:13))return[...o,cor];
      if(p[0]>1)return[cor,...o];
    }
  }
  return null;
};

// Igual a arrumar, mas diz quais sao os jogos e o que ficou solto. Serve para a mao de 9 ou 10 cartas.
export const montar=(mao,vira,R=REGRAS)=>{
  const N=mao.length,T=1<<N,J=[],bits=new Uint8Array(T);
  for(let b=1;b<T;b++)bits[b]=bits[b>>1]+(b&1);
  for(let b=7;b<T;b++)if(bits[b]>=3&&bits[b]<=5){const g=jogo(mao.filter((_,i)=>b>>i&1),vira,R);if(g)J.push([b,g])}
  const memo=new Array(T);
  const rec=b=>{
    if(!b)return{f:0,p:0,j:[]};if(memo[b])return memo[b];
    const i=31-Math.clz32(b),r=rec(b&~(1<<i));let m={f:r.f+1,p:r.p+valor(mao[i],vira,R),j:r.j};
    for(const[x,g]of J)if(x>>i&1&&(x&b)===x){const y=rec(b&~x);if(y.f<m.f||y.f===m.f&&y.p<m.p)m={f:y.f,p:y.p,j:[...y.j,g]}}
    return memo[b]=m;
  };
  const m=rec(T-1),us=new Set(m.j.flat());
  return{soltas:m.f,pontos:m.p,jogos:m.j,resto:mao.filter(c=>!us.has(c))};
};
