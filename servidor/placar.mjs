// Placar compartilhado: um objeto por codigo. Cada partida e um documento com revisao.
// O celular manda so o que mudou, com a revisao que conhecia; se alguem mudou antes, recebe a versao nova e junta (conexao.js).
import{DurableObject}from'cloudflare:workers';
const LETRAS='ABCDEFGHJKMNPQRSTUVWXYZ23456789',CODIGO=/^[A-HJKMNP-Z2-9]{8}$/,DOC=1.9e6,CORPO=6e6;
const sorteia=()=>{let t='';while(t.length<8)for(const x of crypto.getRandomValues(new Uint8Array(16)))if(x<248&&t.length<8)t+=LETRAS[x%31];return t};
const json=(x,status,h)=>new Response(JSON.stringify(x),{status,headers:{'content-type':'application/json',...h}});

export async function rotaPlacar(req,env,u,pode){
  const o=req.headers.get('origin')||'',h={'access-control-allow-origin':o,vary:'origin'};
  if(!pode(o))return json({erro:'origem'},403,{});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...h,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type','access-control-max-age':'86400'}});
  if(u.pathname==='/placar'&&req.method==='POST'){const codigo=sorteia();return await env.PLACAR.getByName(codigo).criar()?json({codigo},200,h):json({erro:'tente de novo'},503,h)}
  const[,cod,ws]=u.pathname.match(/^\/placar\/([^/]+)(\/ws)?$/)||[];
  if(!CODIGO.test(cod||''))return json({erro:'codigo'},404,h);
  const p=env.PLACAR.getByName(cod);
  if(ws)return req.headers.get('upgrade')==='websocket'?p.fetch(req):json({erro:'ws'},426,h);
  if(req.method!=='POST')return json({erro:'metodo'},405,h);
  if(+(req.headers.get('content-length')||CORPO+1)>CORPO)return json({erro:'grande'},413,h);
  let b;try{b=await req.json()}catch{return json({erro:'json'},400,h)}
  const r=await p.troca(b||{});return r?json(r,200,h):json({erro:'codigo'},404,h);
}

export class PlacarDO extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))}
  existe(){return this.sql.exec("SELECT 1 FROM sqlite_master WHERE name='docs'").toArray().length>0}
  criar(){if(this.existe())return false;this.sql.exec('CREATE TABLE docs(id TEXT PRIMARY KEY,rev INTEGER,dado TEXT)');return true}
  rev(){return this.sql.exec('SELECT max(rev) r FROM docs').one().r||0}
  troca({desde=0,envia=[]}){
    if(!this.existe())return null;
    const ok={},volta=new Set();
    for(const x of Array.isArray(envia)?envia.slice(0,500):[]){
      if(!x||!/^(conf|j:[\w-]{1,40})$/.test(x.id))continue;
      const at=this.sql.exec('SELECT rev FROM docs WHERE id=?',x.id).toArray()[0]?.rev||0;
      if(at!==(+x.base||0)){volta.add(x.id);continue}
      const s=x.dado&&typeof x.dado==='object'?JSON.stringify(x.dado):null;
      if(s&&s.length>DOC||x.id==='conf'&&!s)continue;
      ok[x.id]=this.rev()+1;this.sql.exec('INSERT OR REPLACE INTO docs VALUES(?,?,?)',x.id,ok[x.id],s);
    }
    const docs=this.sql.exec('SELECT id,rev,dado FROM docs WHERE rev>? ORDER BY rev',+desde||0).toArray().filter(d=>!(d.id in ok));
    for(const id of volta)if(!docs.some(d=>d.id===id))docs.push(...this.sql.exec('SELECT id,rev,dado FROM docs WHERE id=?',id).toArray());
    if(Object.keys(ok).length)for(const w of this.ctx.getWebSockets())try{w.send('{"t":"mudou"}')}catch{}
    return{rev:this.rev(),ok,docs:docs.map(d=>({id:d.id,rev:d.rev,dado:d.dado?JSON.parse(d.dado):null}))};
  }
  // a conexao so serve para avisar que mudou
  async fetch(){const[c,s]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(s);if(!this.existe())s.close(4404,'codigo');return new Response(null,{status:101,webSocket:c})}
  webSocketMessage(){}
  webSocketClose(ws,c){try{ws.close(c===1005||c===1006?1000:c)}catch{}}
}
