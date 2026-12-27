import test from 'node:test';import assert from 'node:assert/strict';
import{montar,jogo,arrumar,bateu,ehCoringa,valor,distribuir,embaralhar}from './regras.mjs';
const N='cope';const c=(x,b=0)=>{const v={A:1,J:11,Q:12,K:13}[x.slice(0,-1)]??+x.slice(0,-1);return N.indexOf(x.at(-1))*13+v-1+b*52};
const m=t=>{const v={};return t.split(' ').map(x=>c(x,(v[x]=(v[x]??-1)+1)))};
const v5=c('5c');// coringa: 6 preto
test('coringa e a carta acima do vira, na cor oposta',()=>{assert(ehCoringa(c('6p'),v5));assert(ehCoringa(c('6e'),v5));assert(!ehCoringa(c('6c'),v5));assert(!ehCoringa(c('6o'),v5));assert(ehCoringa(c('6o'),c('5p')));assert(!ehCoringa(c('5p'),v5));assert(ehCoringa(c('Ao'),c('Ke')))});
test('valores',()=>{assert.deepEqual(['6p','Ac','Kc','9c'].map(x=>valor(c(x),v5)),[20,15,10,9])});
test('bate com trinca e sequencias',()=>assert(bateu(m('7c 7o 7e Ac 2c 3c Qp Kp Ap'),v5)));
test('trinca com naipe repetido nao vale',()=>assert(!bateu(m('7c 7c 7e Ac 2c 3c Qp Kp Ap'),v5)));
test('sequencia nao da a volta',()=>assert(!bateu(m('Kp Ap 2p Ac 2c 3c 7c 7o 7e'),v5)));
test('coringa completa um jogo',()=>assert(bateu(m('7c 6e 7e Ac 2c 3c Qp Kp Ap'),v5)));
test('coringa vale como carta normal',()=>assert(bateu(m('6e 7e 8e 6o 7o 8o Qp 6p Ap'),v5)));
test('sequencia de quatro e cinco',()=>assert(bateu(m('7c 8c 9c 10c 2p 3p 4p 5p 6p'),c('Qc'))));
test('pontos da mao',()=>assert.deepEqual(arrumar(m('7c 7o 7e Ac 9o Kp 2p 4e 6c'),c('9c')),{soltas:6,pontos:15+9+10+2+4+6}));
test('104 cartas, sem repetir nem sumir',()=>{assert.equal(new Set(embaralhar()).size,104);const d=distribuir(2);assert.equal(new Set([...d.maos.flat(),d.vira,...d.monte]).size,104);assert.equal(d.monte.length,85)});
test('montar da o mesmo que arrumar, com jogos validos',()=>{for(let k=0;k<400;k++){const d=distribuir(2),h=[...d.maos[0],d.monte[0]],a=arrumar(h,d.vira),b=montar(h,d.vira);assert.deepEqual([b.soltas,b.pontos],[a.soltas,a.pontos]);assert.equal(b.jogos.flat().length+b.resto.length,10);b.jogos.forEach(g=>assert(jogo(g,d.vira)))}});
test('coringa vai para o buraco da sequencia',()=>assert.deepEqual(jogo(m('9c 6e 7c'),v5),m('7c 6e 9c')));
