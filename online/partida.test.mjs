import test from'node:test';import assert from'node:assert/strict';
import{nova,jogar,visao}from'./partida.mjs';import{robo}from'./robo.mjs';import{ehCoringa}from'./regras.mjs';
const P=k=>Array.from({length:k},(_,i)=>({id:'p'+i,nome:'P'+i}));
const inteiro=e=>assert.equal(new Set([...Object.values(e.maos).flat(),e.vira,...e.monte,...e.lixo]).size,104);
test('partidas inteiras de robos, com 104 cartas sempre',()=>{for(const k of[2,2,2,3,4]){const e=nova(P(k));let t=0;while(e.fase!=='acabou'&&t++<4000){if(e.fase==='fim'){jogar(e,null,{t:'segue'});continue}jogar(e,e.vez,robo(visao(e,e.vez)));inteiro(e)}
  assert.equal(e.fase,'acabou');assert(e.pontos[e.fim.venceu]<100);assert.equal(e.rodadas.reduce((a,r)=>a+Object.values(r.p).reduce((x,y)=>x+y,0),0),Object.values(e.pontos).reduce((x,y)=>x+y,0))}});
test('nove cartas para cada e quatro coringas no baralho',()=>{const e=nova(P(2));assert.deepEqual(visao(e,'p0').cartas,{p0:9,p1:9});assert.equal(Array.from({length:104},(_,i)=>i).filter(c=>ehCoringa(c,e.vira)).length,4)});
test('a visao nao entrega a mao dos outros nem o monte',()=>{const e=nova(P(2)),t=visao(e,'p0');assert.equal(t.maos,undefined);assert.equal(typeof t.monte,'number');jogar(e,'p0',{t:'monte'});assert.equal(visao(e,'p1').ult.c,null)});
test('barra jogada errada',()=>{const e=nova(P(2));assert.throws(()=>jogar(e,'p1',{t:'monte'}),/vez/);assert.throws(()=>jogar(e,'p0',{t:'lixo'}),/vazio/);assert.throws(()=>jogar(e,'p0',{t:'descarta',c:e.maos.p0[0]}),/Compre/);jogar(e,'p0',{t:'monte'});assert.throws(()=>jogar(e,'p0',{t:'monte'}),/já comprou/);assert.throws(()=>jogar(e,'p0',{t:'descarta',c:e.maos.p1[0]}),/mão/)});
test('nao devolve a carta que pegou do lixo',()=>{const e=nova(P(2));jogar(e,'p0',{t:'monte'});const c=e.maos.p0[0];jogar(e,'p0',{t:'descarta',c});jogar(e,'p1',{t:'lixo'});assert.throws(()=>jogar(e,'p1',{t:'descarta',c}),/lixo/)});
test('monte vazio reaproveita o lixo',()=>{const e=nova(P(2));e.lixo=e.monte.splice(0);jogar(e,'p0',{t:'monte'});assert.equal(e.lixo.length,1);inteiro(e)});
