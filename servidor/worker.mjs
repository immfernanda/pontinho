// Servidor do Pontinho na Cloudflare: um unico objeto guarda a casa toda. O placar compartilhado fica em placar.mjs.
import{DurableObject}from'cloudflare:workers';
import{Casa}from'./casa.mjs';
import{PlacarDO,rotaPlacar}from'./placar.mjs';
export{PlacarDO};
const PODE=o=>o==='https://immfernanda.github.io'||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o||'');
const resumo=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');

export class CasaDO extends DurableObject{
  constructor(ctx,env){
    super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
    ctx.blockConcurrencyWhile(async()=>{
      const salas=[...(await ctx.storage.list({prefix:'sala:'})).values()],gente=ctx.getWebSockets().map(w=>w.deserializeAttachment()).filter(Boolean);
      this.casa=new Casa({salas,gente,envia:(id,m)=>{const t=JSON.stringify(m);for(const w of ctx.getWebSockets(id))try{w.send(t)}catch{}},guarda:s=>ctx.storage.put('sala:'+s.cod,s),apaga:c=>ctx.storage.delete('sala:'+c)});
    });
  }
  async fetch(req){
    // a chave fica so no aparelho; o que os outros veem e um resumo dela
    const chave=new URL(req.url).searchParams.get('chave')||'';if(!/^[\w-]{20,64}$/.test(chave))return new Response('Chave inválida.',{status:400});
    const id='g'+(await resumo('pontinho:'+chave)).slice(0,14),[a,b]=Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b,[id]);b.serializeAttachment(null);return new Response(null,{status:101,webSocket:a});
  }
  async webSocketMessage(ws,t){
    const id=this.ctx.getTags(ws)[0];
    try{
      if(typeof t!=='string'||t.length>2000)throw new Error('Mensagem grande demais.');
      const m=JSON.parse(t);if(m.senha)m.senha=await resumo('senha:'+String(m.senha).slice(0,40));
      if(m.t==='oi'){this.casa.oi(id,m);ws.serializeAttachment(this.casa.gente.get(id))}else this.casa.recebe(id,m);
    }catch(x){try{ws.send(JSON.stringify({t:'erro',m:x instanceof SyntaxError||x instanceof TypeError?'Algo deu errado.':x.message}))}catch{}}
  }
  sumiu(ws){const id=this.ctx.getTags(ws)[0];if(!this.ctx.getWebSockets(id).some(w=>w!==ws&&w.readyState===1))this.casa.caiu(id)}
  async webSocketClose(ws,c){try{ws.close(c===1005||c===1006?1000:c)}catch{}this.sumiu(ws)}
  async webSocketError(ws){this.sumiu(ws)}
}
export default{
  fetch(req,env){
    const u=new URL(req.url);if(/^\/placar(\/|$)/.test(u.pathname))return rotaPlacar(req,env,u,PODE);
    if(u.pathname!=='/ws')return new Response('Servidor do Pontinho no ar.',{headers:{'content-type':'text/plain; charset=utf-8'}});
    if(req.headers.get('Upgrade')!=='websocket')return new Response('Só WebSocket.',{status:426});
    if(!PODE(req.headers.get('Origin')))return new Response('Origem não permitida.',{status:403});
    return env.CASA.get(env.CASA.idFromName('casa'),{locationHint:'sam'}).fetch(req);
  }
};
