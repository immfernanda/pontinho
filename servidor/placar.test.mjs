// Precisa do servidor local: npx wrangler dev --port 8787. Sem ele, os testes sao pulados.
import test from'node:test';import a from'node:assert';
const API='http://localhost:8787',H={origin:'http://localhost:8000','content-type':'application/json'};
const post=async(p,b)=>{const r=await fetch(API+p,{method:'POST',headers:H,body:JSON.stringify(b||{})});return{s:r.status,j:await r.json()}};
const skip=!await fetch(API).then(()=>true,()=>false);
test('placar: revisao, conflito, codigo e origem',{skip},async()=>{
  const c=(await post('/placar')).j.codigo,p=b=>post('/placar/'+c,b);a.match(c,/^[A-Z2-9]{8}$/);
  let r=(await p({desde:0,envia:[{id:'conf',base:0,dado:{x:1}},{id:'../x',base:0,dado:{}},{id:'j:a',base:0,dado:{y:1}}]})).j;a.deepEqual(r.ok,{conf:1,'j:a':2});
  r=(await p({desde:r.rev,envia:[{id:'conf',base:0,dado:{x:2}},{id:'j:a',base:2,dado:null}]})).j;a.deepEqual(r.ok,{'j:a':3});a.equal(r.docs[0].dado.x,1);
  a.equal((await post('/placar/AAAAAAAA',{desde:0})).s,404);
  a.equal((await fetch(API+'/placar',{method:'POST',headers:{origin:'https://mau.exemplo'}})).status,403);
});
