import test from 'node:test';import assert from 'node:assert/strict';
import{montar,jogo,louco,loucoComCoringa,encosta,plano,uso,soma,ehCoringa,valor,distribuir,embaralhar}from './regras.mjs';
const N='cope';const c=(x,b=0)=>{const v={A:1,J:11,Q:12,K:13}[x.slice(0,-1)]??+x.slice(0,-1);return N.indexOf(x.at(-1))*13+v-1+b*52};
const m=t=>{const v={};return t.split(' ').map(x=>c(x,(v[x]=(v[x]??-1)+1)))};
const v5=c('5c');// coringa: 6 preto
test('coringa e a carta acima do vira, na cor oposta',()=>{assert(ehCoringa(c('6p'),v5));assert(ehCoringa(c('6e'),v5));assert(!ehCoringa(c('6c'),v5));assert(!ehCoringa(c('6o'),v5));assert(ehCoringa(c('6o'),c('5p')));assert(!ehCoringa(c('5p'),v5));assert(ehCoringa(c('Ao'),c('Ke')))});
test('valores: numero vale o numero, figura 10, coringa 15',()=>{assert.deepEqual(['6p','Ac','Jc','Qc','Kc','9c','6c'].map(x=>valor(c(x),v5)),[15,1,10,10,10,9,6]);assert.equal(soma(m('6p Kc 2e'),v5),27)});
test('bate com trinca e sequencias',()=>assert.equal(montar(m('7c 7o 7e Ac 2c 3c Qp Kp Ap'),v5).soltas,0));
test('trinca com naipe repetido nao vale',()=>assert(!jogo(m('7c 7c 7e'),v5)));
test('sequencia nao da a volta',()=>assert(!jogo(m('Kp Ap 2p'),v5)));
test('coringa no meio da sequencia, nunca na ponta',()=>{assert.deepEqual(jogo(m('9c 6e 7c'),v5),m('7c 6e 9c'));assert.equal(jogo(m('7c 8c 6e'),v5),null);assert.equal(jogo(m('Qc Kc 6e'),v5),null)});
test('um coringa por jogo',()=>assert.equal(jogo(m('7c 6e 9c 6p Jc'),v5),null));
test('coringa no proprio lugar e carta normal',()=>{assert(jogo(m('6e 7e 8e'),v5));assert(!loucoComCoringa(jogo(m('6e 6p 6c'),v5)))});
test('jogo louco com coringa e reconhecido',()=>{const g=jogo(m('7c 7o 6e'),v5);assert(louco(g)&&loucoComCoringa(g));assert(!loucoComCoringa(jogo(m('7c 7o 7e'),v5)));assert(!loucoComCoringa(jogo(m('7c 6e 9c'),v5)))});
test('encostar: 6 e 7 no 3 4 5; coringa e 8; coringa sozinho nao',()=>{const g=m('3e 4e 5e'),v=c('9c');assert.deepEqual(encosta(g,m('7e 6e'),v),m('3e 4e 5e 6e 7e'));assert.deepEqual(encosta(g,m('10p 7e'),v),m('3e 4e 5e 10p 7e'));assert.equal(encosta(g,m('10p'),v),null);assert.equal(encosta(g,m('7e'),v),null);assert.equal(encosta(g,m('6p'),v),null);assert.equal(encosta(m('7c 7o 7e'),m('7p'),v),null)});
test('plano junta mao, mesa e descarte',()=>{const v=c('9c'),mesa=[m('3e 4e 5e')];const p=plano(m('6e 10p 8e 2o 2p 2c Ko'),mesa,v);assert(p);assert.equal(p.c,c('Ko'));assert.equal(plano(m('6e 9p 2o 2p Ko'),mesa,v),null);assert.deepEqual(plano(m('6e'),mesa,v).c,c('6e'));assert.equal(plano(m('6e 7e'),mesa,v)!==null,true)});
test('montar acha o mesmo que a busca bruta',()=>{const bruta=(h,v)=>{if(!h.length)return 0;const[a,...r]=h;let b=1+bruta(r,v);for(let i=0;i<1<<r.length;i++){const g=[a,...r.filter((_,k)=>i>>k&1)];if(g.length>2&&jogo(g,v))b=Math.min(b,bruta(r.filter((_,k)=>!(i>>k&1)),v))}return b};
  for(let k=0;k<60;k++){const d=distribuir(2),h=d.maos[0].slice(0,8),x=montar(h,d.vira);assert.equal(x.soltas,bruta(h,d.vira));assert.equal(x.jogos.flat().length+x.resto.length,8)}});
test('104 cartas, sem repetir nem sumir',()=>{assert.equal(new Set(embaralhar()).size,104);const d=distribuir(2);assert.equal(new Set([...d.maos.flat(),d.vira,...d.monte]).size,104);assert.equal(d.monte.length,85)});
