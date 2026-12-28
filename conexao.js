// O mesmo placar em varios celulares, pelo servidor (servidor/placar.mjs).
// O codigo fica em localStorage.pontinho_sala; a ultima versao vista do servidor, em pontinho_base.
globalThis.SALA=(()=>{
  const API=globalThis.PONTINHO_API||'https://pontinho-salas.immfernanda.workers.dev';
  const le=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},poe=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
  const limpa=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,''),valido=c=>/^[A-HJKMNP-Z2-9]{8}$/.test(c);
  const post=async(p,b)=>{
    const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
    try{const r=await fetch(API+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b||{}),signal:c.signal}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.erro||'falha'),{status:r.status});return j}finally{clearTimeout(t)}
  };
  return{
    API,le,poe,limpa,valido,
    mostra:c=>c.slice(0,4)+' '+c.slice(4),
    codigo:()=>{const c=le('pontinho_sala',{}).codigo;return valido(c)?c:null},
    usa:c=>{poe('pontinho_base',null);poe('pontinho_sala',c?{codigo:c}:null)},
    criar:async()=>(await post('/placar')).codigo,
    placar:(c,b)=>post(`/placar/${c}`,b),
    existe:async c=>{try{await post(`/placar/${c}`,{desde:1e12});return true}catch(e){if(e.status===404)return false;throw e}},
    link:c=>new URL('#'+c,location.href.split('#')[0]).href,
    convite(c){return`O placar do nosso pontinho: ${this.link(c)}\nSe já tem o app instalado, toca em Placar em mais celulares e digita ${this.mostra(c)}.`},
    async convida(c){const text=this.convite(c);try{if(navigator.share){await navigator.share({text});return''}}catch(e){if(e.name==='AbortError')return''}try{await navigator.clipboard.writeText(text);return'Convite copiado.'}catch{return'Manda o código '+this.mostra(c)}},
    // conexao aberta, que volta sozinha quando cai
    liga(c,{abre,msg,cai}){
      let ws,ping,pong,vez=0,volta,fim=false;
      const vai=()=>{
        if(fim||ws&&ws.readyState<2)return;clearTimeout(volta);
        ws=new WebSocket(API.replace(/^http/,'ws')+`/placar/${c}/ws`);const w=ws;
        w.onopen=()=>{vez=0;clearInterval(ping);ping=setInterval(()=>{if(w.readyState===1){w.send('ping');clearTimeout(pong);pong=setTimeout(()=>w.close(),9000)}},25000);abre?.()};
        w.onmessage=e=>{clearTimeout(pong);if(e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch{return}msg(m)};
        w.onclose=()=>{if(ws!==w)return;clearInterval(ping);clearTimeout(pong);if(fim)return;cai?.();volta=setTimeout(vai,Math.min(15000,600*2**vez++))};
      };
      const acorda=()=>{if(!document.hidden){if(!ws||ws.readyState>1){vez=0;vai()}else if(ws.readyState===1){ws.send('ping');clearTimeout(pong);const w=ws;pong=setTimeout(()=>{w.close();if(ws===w){ws=null;cai?.();vai()}},4000)}}};
      document.addEventListener('visibilitychange',acorda);addEventListener('online',acorda);vai();
      return{manda:m=>{if(ws?.readyState!==1)return false;ws.send(JSON.stringify(m));return true},fecha(){fim=true;clearTimeout(volta);clearInterval(ping);clearTimeout(pong);document.removeEventListener('visibilitychange',acorda);removeEventListener('online',acorda);ws?.close()}};
    }
  };
})();

// ---- placar em varios celulares
// Compara o que esta no aparelho com a base (ultima versao vista no servidor), manda so o que mudou
// e junta o que mudou nos dois lados. Funciona sem internet: o que ficou para tras vai quando voltar.
globalThis.PLACAR=(()=>{
  const ord=x=>Array.isArray(x)?x.map(ord):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>[k,ord(x[k])])):x;
  const h=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
  // imagens grandes viram um resumo, para a base nao dobrar o espaco
  const leve=x=>typeof x==='string'?(x.length>300?'#'+h(x):x):Array.isArray(x)?x.map(leve):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,leve(v)])):x;
  const txt=x=>JSON.stringify(ord(leve(x))),marca=x=>x==null?'0':h(txt(x)),igual=(a,b)=>txt(a??null)===txt(b??null);
  const guarda=(id,x)=>id==='conf'||x&&!x.fim?leve(x):undefined;
  // tres versoes: servidor, base e a daqui
  const lista=(S,B,M,k)=>{const b=new Map((B||[]).map(x=>[x[k],x])),m=new Map(M.map(x=>[x[k],x])),s=new Set(S.map(x=>x[k]));
    return[...S.filter(x=>!(b.has(x[k])&&!m.has(x[k]))).map(x=>{const y=m.get(x[k]);return y&&b.has(x[k])&&!igual(y,b.get(x[k]))?y:x}),...M.filter(x=>!s.has(x[k])&&!b.has(x[k]))]};
  const campos=(S,B,M,ks)=>{const r={...S};for(const k of ks)if(!igual(M[k],B?.[k])){if(M[k]===undefined)delete r[k];else r[k]=M[k]}return r};
  const juntaJogo=(S,B,M)=>{const r=campos(S,B,M,['limite','castigo','inicio','jog']);r.rodadas=lista(S.rodadas,B?.rodadas,M.rodadas,'k');return r};
  const juntaConf=(S,B,M)=>{const r=campos(S,B,M,['limite','castigos']);r.jogadores=lista(S.jogadores,B?.jogadores,M.jogadores,'id');const tinha=new Set(B?.imgs||[]),tem=new Set(M.imgs.map(leve));
    r.imgs=[...new Set([...S.imgs.filter(x=>!(tinha.has(leve(x))&&!tem.has(leve(x)))),...M.imgs.filter(x=>!tinha.has(leve(x)))])];return r};
  // primeira vez neste aparelho: vale o que ja esta na mesa, mais as partidas daqui
  const chegar=(conf,jogos,SC,SJ,novoId)=>{
    const meus=jogos.filter(j=>j.rodadas.length&&!SJ.some(x=>x.id===j.id)),usa=new Set(meus.flatMap(j=>j.jog)),de={},js=[...SC.jogadores],nm=x=>x.nome.trim().toLowerCase();
    for(const p of conf.jogadores){if(!usa.has(p.id))continue;let q=js.find(x=>nm(x)===nm(p));if(!q){q=js.some(x=>x.id===p.id)?{...p,id:novoId()}:p;js.push(q)}de[p.id]=q.id}
    const id=q=>de[q]||q,ob=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[id(k),v])),topo=Math.min(Infinity,...SJ.filter(j=>!j.fim).map(j=>j.inicio));
    return{conf:{...SC,jogadores:js,imgs:[...new Set([...SC.imgs,...(meus.length?conf.imgs:[])])]},jogos:[...SJ,...meus.map((j,i)=>({...j,jog:j.jog.map(id),rodadas:j.rodadas.map(r=>({...r,b:id(r.b),p:ob(r.p),c:ob(r.c)})),inicio:Math.min(j.inicio,topo-1-i)}))]};
  };

  // o: {le()->{conf,jogos,vazio}, aplica(conf,jogos), normConf, normJogo, fecha(j), novoId, estado(txt)}
  return Object.assign(o=>{
    let indo=false,denovo=false,con=null,t=0,erro=0;
    const base=()=>SALA.le('pontinho_base',null);
    const docs=()=>{const{conf,jogos}=o.le();return new Map([['conf',conf],...jogos.map(j=>['j:'+j.id,j])])};
    async function uma(cod){
      let B=base();if(B?.codigo!==cod||o.le().vazio)B=null;
      if(!B){
        const r=await SALA.placar(cod,{desde:0});if(SALA.codigo()!==cod)return false;
        const C=r.docs.find(d=>d.id==='conf')?.dado,L=o.le();B={codigo:cod,rev:r.rev,d:{}};
        const SJ=r.docs.filter(d=>d.id!=='conf'&&d.dado).map(d=>o.normJogo({...d.dado,id:d.id.slice(2)})).filter(Boolean);
        if(C){const SC=o.normConf(C),x=chegar(L.conf,L.jogos,SC,SJ,o.novoId);o.aplica(x.conf,x.jogos);B.d.conf={r:r.docs.find(d=>d.id==='conf').rev,h:marca(SC),v:guarda('conf',SC)}}
        for(const d of r.docs)if(d.id!=='conf'){const n=SJ.find(j=>'j:'+j.id===d.id);B.d[d.id]={r:d.rev,h:marca(n),v:n&&guarda(d.id,n)}}
        SALA.poe('pontinho_base',B);
      }
      const D=docs(),envia=[],mandei={};
      for(const[id,x]of D)if(marca(x)!==(B.d[id]?.h??'0'))envia.push({id,base:B.d[id]?.r||0,dado:x});
      const some=Object.keys(B.d).filter(id=>B.d[id].h!=='0'&&!D.has(id));
      // muita partida sumindo de uma vez nao e gente apagando: comeca de novo pelo servidor
      if(some.length>5){SALA.poe('pontinho_base',null);return true}
      some.forEach(id=>envia.push({id,base:B.d[id].r,dado:null}));envia.forEach(x=>mandei[x.id]=x.dado&&clona(x.dado));
      const r=await SALA.placar(cod,{desde:B.rev,envia});if(SALA.codigo()!==cod)return false;
      for(const id in r.ok)B.d[id]={r:r.ok[id],h:marca(mandei[id]),v:mandei[id]?guarda(id,mandei[id]):undefined};
      const A=docs();let mexeu=false;
      for(const d of r.docs){
        const b=B.d[d.id],cur=A.get(d.id),meu=marca(cur)!==(b?.h??'0');let n=null;
        if(d.dado){n=d.id==='conf'?o.normConf(d.dado):o.normJogo({...d.dado,id:d.id.slice(2)});if(!n)continue}
        B.d[d.id]={r:d.rev,h:marca(n),v:n?guarda(d.id,n):undefined};
        if(!n){if(cur){A.delete(d.id);mexeu=true}continue}
        if(!meu){if(marca(cur)!==marca(n)){A.set(d.id,n);mexeu=true}continue}
        if(!cur)continue; // apaguei aqui: a proxima volta apaga la
        const f=d.id==='conf'?juntaConf(n,b?.v,cur):o.fecha(juntaJogo(n,b?.v,cur));
        if(marca(f)!==marca(cur)){A.set(d.id,f);mexeu=true}
      }
      if(mexeu)o.aplica(A.get('conf'),[...A].filter(([k])=>k!=='conf').map(([,v])=>v).sort((a,b)=>b.inicio-a.inicio));
      B.rev=r.rev;SALA.poe('pontinho_base',B);
      return r.docs.some(d=>envia.some(x=>x.id===d.id));
    }
    async function gira(){
      const cod=SALA.codigo();if(!cod)return;if(indo){denovo=true;return}
      indo=true;clearTimeout(t);
      try{let k=0;do{denovo=false;if(await uma(cod))denovo=true}while(denovo&&++k<6);erro=0;o.estado('Sincronizado')}
      catch(e){if(e.status===404){o.estado('Esse código não existe mais');indo=false;return}erro++;o.estado('Sem conexão. Envio quando voltar');t=setTimeout(gira,Math.min(60000,3000*2**erro))}
      indo=false;
    }
    const clona=x=>JSON.parse(JSON.stringify(x));
    return{gira,muda:()=>{if(SALA.codigo()){clearTimeout(t);t=setTimeout(gira,250)}},
      liga(){con?.fecha();con=null;const c=SALA.codigo();if(!c)return;gira();con=SALA.liga(c,{abre:gira,msg:m=>{if(m.t==='mudou')gira()},cai:()=>o.estado('Sem conexão. Envio quando voltar')})},
      desliga(){con?.fecha();con=null;clearTimeout(t)}};
  },{juntaJogo,juntaConf,chegar,marca});
})();
