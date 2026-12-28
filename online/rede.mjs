// Conexao com o servidor das salas. Endereco vazio esconde o jogo entre pessoas.
const PADRAO='https://pontinho-salas.immfernanda.workers.dev';
const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const SERVIDOR=(local&&new URLSearchParams(location.search).get('servidor'))||PADRAO;
const CH='pontinho_chave';
const chave=()=>{let k=null;try{k=localStorage[CH]}catch{}if(!/^[\w-]{20,64}$/.test(k||'')){k=[...crypto.getRandomValues(new Uint8Array(18))].map(b=>b.toString(16).padStart(2,'0')).join('');try{localStorage[CH]=k}catch{}}return k};
// abre({oi, chegou, mudou}): oi() devolve quem e a pessoa; volta sozinho quando cai
export function abre({oi,chegou,mudou}){
  let ws=null,vivo=true,falhas=0,rel=0,ping=0,pong=0;
  const liga=()=>{
    if(!vivo||ws&&ws.readyState<2)return;clearTimeout(rel);
    const w=ws=new WebSocket(SERVIDOR.replace(/^http/,'ws')+'/ws?chave='+chave());
    w.onopen=()=>{if(w!==ws)return;falhas=0;w.send(JSON.stringify({t:'oi',...oi()}));mudou(true);clearInterval(ping);ping=setInterval(()=>{if(pong){pong=0;w.close();cai(w);return}pong=1;try{w.send('ping')}catch{}},15000);pong=0};
    w.onmessage=ev=>{if(w!==ws)return;if(ev.data==='pong'){pong=0;return}chegou(JSON.parse(ev.data))};
    w.onclose=()=>cai(w);
  };
  const cai=w=>{if(w!==ws)return;ws=null;clearInterval(ping);if(!vivo)return;mudou(false);clearTimeout(rel);rel=setTimeout(liga,Math.min(8000,600*2**falhas++))};
  const volta=()=>{if(document.visibilityState==='visible'&&!ws){falhas=0;liga()}};
  document.addEventListener('visibilitychange',volta);addEventListener('online',volta);liga();
  return{envia:m=>{if(ws?.readyState===1){ws.send(JSON.stringify(m));return true}return false},oi:()=>ws?.readyState===1&&ws.send(JSON.stringify({t:'oi',...oi()})),fecha(){vivo=false;document.removeEventListener('visibilitychange',volta);removeEventListener('online',volta);clearTimeout(rel);clearInterval(ping);const w=ws;ws=null;w?.close()}};
}
