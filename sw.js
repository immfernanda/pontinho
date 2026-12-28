const C='pontinho24';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icone192.png','icone512.png','lilita.woff2','conexao.js','online/','online/regras.mjs','online/partida.mjs','online/robo.mjs','online/rede.mjs',...['unicornio','cogumelo','caveira','pao','leitora','mago','chippig','minhoca','aranha','zumbi','goblin','broto','helice','rato','robo','broco','astro','skate','torrada','gato','olho','cartola','coruja','drago'].map(n=>'personagens/'+n+'.webp')])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())));
});
