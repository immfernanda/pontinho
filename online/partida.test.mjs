import test from'node:test';import assert from'node:assert/strict';
import{nova as crua,jogar,visao}from'./partida.mjs';import{robo}from'./robo.mjs';import{ehCoringa,jogo,louco,paraBater}from'./regras.mjs';
const P=k=>Array.from({length:k},(_,i)=>({id:'p'+i,nome:'P'+i}));
const nova=p=>{const e=crua(p);return jogar(e,e.corta,{t:'corta',em:50})};
const N='cope',c=(x,b=0)=>{const v={A:1,J:11,Q:12,K:13}[x.slice(0,-1)]??+x.slice(0,-1);return N.indexOf(x.at(-1))*13+v-1+b*52},m=t=>t.split(' ').map(x=>c(x));
const mesa=(mao,vira='5c',outra='2p 9o')=>{const e=nova(P(2));Object.assign(e,{vira:c(vira),fase:'descarta'});e.maos.p0=m(mao);e.maos.p1=m(outra);return e};
const inteiro=e=>assert.equal(new Set([...(e.baralho||[]),...Object.values(e.maos).flat(),...(e.viraUsada||e.vira===null?[]:[e.vira]),...e.monte,...e.lixo,...e.jogos.flatMap(g=>g.cs)]).size,104);
test('partidas inteiras de robos, com 104 cartas e jogos validos sempre',()=>{for(const k of[2,2,2,2,3,4]){const e=nova(P(k));let t=0;while(e.fase!=='acabou'&&t++<4000){if(e.fase==='fim'){jogar(e,null,{t:'segue'});continue}jogar(e,e.vez,robo(visao(e,e.vez)));inteiro(e);e.jogos.forEach(g=>assert(louco(g.cs)||jogo(g.cs,e.vira,e.fim?paraBater(e.regras):e.regras)))}
  assert.equal(e.fase,'acabou');assert(e.pontos[e.fim.venceu]<100);const tot=o=>Object.values(o).reduce((x,y)=>x+y,0);assert.equal(e.rodadas.reduce((a,r)=>a+tot(r.p)+tot(r.multas),0),tot(e.pontos))}});
test('nove cartas para cada e quatro coringas no baralho',()=>{const e=nova(P(2));assert.deepEqual(visao(e,'p0').cartas,{p0:9,p1:9});assert.equal(Array.from({length:104},(_,i)=>i).filter(c=>ehCoringa(c,e.vira)).length,4)});
test('a visao nao entrega a mao dos outros nem o monte',()=>{const e=nova(P(2)),t=visao(e,'p0');assert.equal(t.maos,undefined);assert.equal(typeof t.monte,'number');jogar(e,'p0',{t:'monte'});assert.equal(visao(e,'p1').ult.c,null)});
test('barra jogada errada',()=>{const e=nova(P(2));assert.throws(()=>jogar(e,'p1',{t:'monte'}),/vez/);assert.throws(()=>jogar(e,'p0',{t:'lixo'}),/vazio/);assert.throws(()=>jogar(e,'p0',{t:'desce',cs:e.maos.p0.slice(0,3)}),/Compre/);jogar(e,'p0',{t:'monte'});assert.throws(()=>jogar(e,'p0',{t:'monte'}),/já comprou/);assert.throws(()=>jogar(e,'p0',{t:'descarta',c:e.maos.p1[0]}),/mão/)});
test('do lixo, so para descer com a carta na hora',()=>{
  const e=mesa('3e 4e Kc 8o 2c Jo','9c');e.fase='compra';e.lixo=m('5p');assert.throws(()=>jogar(e,'p0',{t:'lixo'}),/descer com ela/);
  e.lixo=m('5e');jogar(e,'p0',{t:'lixo'});assert.throws(()=>jogar(e,'p0',{t:'descarta',c:c('Kc')}),/Primeiro/);jogar(e,'p0',{t:'desce',cs:m('3e 4e 5e')});jogar(e,'p0',{t:'descarta',c:c('Kc')});assert.equal(e.vez,'p1')});
test('do lixo para encostar na mesa tambem vale',()=>{const e=mesa('Kc 8o 2c Jo','9c');e.jogos=[{id:'p1',cs:m('3e 4e 5e')}];e.fase='compra';e.lixo=m('6e');jogar(e,'p0',{t:'lixo'});jogar(e,'p0',{t:'poe',j:0,cs:m('6e')});assert.equal(e.jogos[0].cs.length,4)});
test('quem abre pode usar o vira, os outros nao',()=>{
  const e=mesa('3c 4c Kc 8o 9p Jo','2c');e.fase='compra';jogar(e,'p0',{t:'vira'});jogar(e,'p0',{t:'desce',cs:m('2c 3c 4c')});assert(e.viraUsada);jogar(e,'p0',{t:'descarta',c:c('Kc')});e.maos.p1=m('3c 4c 9o 5p 7o');assert.throws(()=>jogar(e,'p1',{t:'vira'}),/abre/);
  const f=mesa('3c 5c Kc 8o 9p','2c');f.fase='compra';assert.throws(()=>jogar(f,'p0',{t:'vira'}),/descer com ela/)});
test('desce, encosta no jogo do outro e soma a mao inteira',()=>{const e=mesa('3e 4e 5e Kc 8o 2c','9c','7e 6e 10o 4o');jogar(e,'p0',{t:'desce',cs:m('5e 3e 4e')});assert.equal(e.maos.p0.length,3);jogar(e,'p0',{t:'descarta',c:c('Kc')});e.fase='descarta';jogar(e,'p1',{t:'poe',j:0,cs:m('6e 7e')});assert.equal(e.jogos[0].cs.length,5);jogar(e,'p1',{t:'descarta',c:c('10o')});e.fase='descarta';e.maos.p0=m('8o 2c');e.vez='p1';jogar(e,'p1',{t:'descarta',c:c('4o')});assert.equal(e.fase,'fim');assert.deepEqual(e.fim.p,{p0:10})});
test('jogo louco com coringa so para bater',()=>{const e=mesa('7c 7o 6e Kc 2o');assert.throws(()=>jogar(e,'p0',{t:'desce',cs:m('7c 7o 6e')}),/bater/);e.maos.p0=m('7c 7o 6e Kc');jogar(e,'p0',{t:'bate'});assert.equal(e.fim.b,'p0')});
test('largar o coringa custa 30 na hora, mas nao para bater',()=>{const e=mesa('6e 2c 9o');jogar(e,'p0',{t:'descarta',c:c('6e')});assert.equal(e.pontos.p0,30);assert.equal(e.vez,'p1');const f=mesa('6e');jogar(f,'p0',{t:'descarta',c:c('6e')});assert.equal(f.pontos.p0,0);assert.equal(f.fim.b,'p0')});
test('estourar na multa acaba a partida',()=>{const e=mesa('6e 2c 9o');e.pontos.p0=80;jogar(e,'p0',{t:'descarta',c:c('6e')});assert.equal(e.fase,'acabou');assert.equal(e.fim.venceu,'p1');assert.equal(e.fim.b,null)});
test('monte vazio reaproveita o lixo',()=>{const e=nova(P(2));e.lixo=e.monte.splice(0);jogar(e,'p0',{t:'monte'});assert.equal(e.lixo.length,1);inteiro(e)});
test('corte: a primeira e a de baixo do monte de cima, o resto sai do monte de baixo',()=>{
  for(const em of[1,10,52,90,103]){const e=crua(P(2)),b=[...e.baralho];assert.equal(e.corta,'p0');assert.equal(e.embaralha,'p1');assert.equal(visao(e,'p0').baralho,undefined);
    assert.throws(()=>jogar(e,'p1',{t:'corta',em}),/vez/);assert.throws(()=>jogar(e,'p0',{t:'monte'}),/corte/);assert.throws(()=>jogar(e,'p0',{t:'corta',em:104}),/meio/);
    jogar(e,'p0',{t:'corta',em});const ordem=[b[104-em],...b.slice(0,104-em).reverse(),...b.slice(105-em).reverse()];
    assert.deepEqual(e.maos.p0,ordem.slice(0,18).filter((_,i)=>i%2===0));assert.deepEqual(e.maos.p1,ordem.slice(0,18).filter((_,i)=>i%2));assert.equal(e.vira,ordem[18]);assert.deepEqual([...e.monte].reverse(),ordem.slice(19));assert.equal(e.vez,'p0');inteiro(e)}});
test('na rodada seguinte trocam: quem cortou embaralha',()=>{const e=nova(P(2));e.fase='fim';jogar(e,null,{t:'segue'});assert.equal(e.corta,'p1');assert.equal(e.embaralha,'p0')});
test('trocar pelo coringa da mesa leva ele para a mao',()=>{const e=mesa('8p Kc 2o');e.jogos=[{id:'p1',cs:m('7p 6e 9p 10p')}];assert.throws(()=>jogar(e,'p0',{t:'troca',j:0,cs:m('Kc')}),/coringa/);jogar(e,'p0',{t:'troca',j:0,cs:m('8p')});assert.deepEqual(e.maos.p0,m('Kc 2o 6e'));assert.deepEqual(e.jogos[0].cs,m('7p 8p 9p 10p'));assert.equal(e.vez,'p0');
  const f=mesa('9o Kc 2o');f.fase='compra';f.lixo=m('8p');f.jogos=[{id:'p1',cs:m('7p 6e 9p 10p')}];jogar(f,'p0',{t:'lixo'});assert.throws(()=>jogar(f,'p0',{t:'descarta',c:c('Kc')}),/Primeiro/);jogar(f,'p0',{t:'troca',j:0,cs:m('8p')});jogar(f,'p0',{t:'descarta',c:c('Kc')});assert.equal(f.vez,'p1')});
test('so quem embaralha embaralha, e o robo de cada nivel joga ate o fim',()=>{const e=crua(P(2),undefined,undefined,1);assert.equal(e.corta,'p1');const b=[...e.baralho];jogar(e,'p0',{t:'embaralha'});assert.notDeepEqual(e.baralho,b);assert.equal(new Set(e.baralho).size,104);assert.throws(()=>jogar(e,'p1',{t:'embaralha'}),/embaralha/);
  for(const n of['leve','normal','duro'])for(let i=0;i<4;i++){const e=crua(P(2));let t=0;while(e.fase!=='fim'&&e.fase!=='acabou'&&t++<3000){jogar(e,e.vez,robo(visao(e,e.vez),n));inteiro(e)}assert(e.fim)}});
test('coringa na ponta so para bater',()=>{const V='9e';
  let e=mesa('10o 2p 3p',V);jogar(e,'p0',{t:'bate'});assert.equal(e.fim.b,'p0');
  e=mesa('10o 2p 3p',V);jogar(e,'p0',{t:'desce',cs:m('10o 2p 3p')});assert.equal(e.fim.b,'p0');
  e=mesa('10o 2p 3p Kc',V);jogar(e,'p0',{t:'desce',cs:m('10o 2p 3p')});assert.equal(e.fase,'descarta');jogar(e,'p0',{t:'descarta',c:c('Kc')});assert.equal(e.fim.b,'p0');
  e=mesa('10o 2p 3p Kc 7o',V);assert.throws(()=>jogar(e,'p0',{t:'desce',cs:m('10o 2p 3p')}),/ponta/);
  e=mesa('10o 2p 3p',V);e.fase='compra';e.lixo=m('4p');jogar(e,'p0',{t:'lixo'});jogar(e,'p0',{t:'bate'});assert.equal(e.fim.b,'p0');
  e=mesa('10o Qp Kp Ap'.replace('Qp ',''),V);jogar(e,'p0',{t:'bate'});assert.equal(e.fim.b,'p0')});
test('furar a vez so para bater, e nunca com a propria carta',()=>{const f=()=>{const e=nova(P(3));Object.assign(e,{vira:c('9e'),fase:'descarta',vez:'p0'});e.maos.p0=m('4p Kc 8o');e.maos.p1=m('7o 9o Jc');e.maos.p2=m('2p 3p');jogar(e,'p0',{t:'descarta',c:c('4p')});return e};
  let e=f();assert.throws(()=>jogar(e,'p0',{t:'fura'}),/furar/);assert.throws(()=>jogar(e,'p1',{t:'fura'}),/bater/);assert.equal(e.vez,'p1');jogar(e,'p2',{t:'fura'});assert.equal(e.fim.b,'p2');assert.equal(e.fim.p.p2,undefined);
  e=f();jogar(e,'p1',{t:'monte'});assert.throws(()=>jogar(e,'p2',{t:'fura'}),/furar/)});
