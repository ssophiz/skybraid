'use strict';
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm'), test=require('node:test'), assert=require('node:assert/strict');
function init(){
  let env={};vm.createContext(env);
  for(const name of ['js/flight.js','session.js'])vm.runInContext(readFileSync(join(__dirname,name),'utf8'),env);
  const data={day:20261226,writes:0,b:null};
  const game=env.SkySession(env.flight,{day:()=>data.day,read:()=>data.b,write:b=>{data.b=structuredClone(b);data.writes++}});
  return [game,env.flight,data]
}
function go(game,mode){
  game.event(mode);
  if(mode==='duo'){game.send(3);game.frame(.25);game.frame(.25);game.send(0)}
  for(let i=0;i<5;i++)game.frame(.49);assert.equal(game.s.phase,'play')
}
function run(game,F,delay=39){
  for(let tick=0;tick<3600;tick++){
    const i=F.count();
    if(i<20&&tick===F.timeAt(i)-delay)game.send(F.target(i));
    game.frame(1/120)
  }
  assert.equal(game.s.phase,'done');
}
test('duo requires a continuous shared hold, clears on release, starts on tick 60',()=>{
  const [g,F,d]=init();g.event('duo');
  for(let bit of [1,2,0]){g.send(bit);g.frame(.25);g.frame(.25);assert.equal(F.together(),0)}
  g.send(3);g.frame(.25);g.frame(29/120);assert.equal(g.s.phase,'pair');
  g.send(1);g.frame(1/120);assert.equal(F.together(),0);
  g.send(3);g.frame(.25);g.frame(29/120);assert.equal(g.s.phase,'pair');
  g.frame(1/120);assert.equal(g.s.phase,'ready');assert.equal(F.elapsed(),0);
  g.event('home');g.event('duo');g.send(1);g.frame(25);
  assert.equal(g.s.phase,'home');assert.equal(d.writes,0)
});
test('full run, deterministic replay under uneven frame delivery, one score write',()=>{
  const [g,F,d]=init();go(g,'duo');run(g,F);
  assert.equal(F.points(),8900);assert.equal(d.writes,1);assert.equal(g.s.rank,1);
  g.event('watch');for(let step=0;step<500&&g.s.phase==='replay';step++)g.frame([.12,.067,.066,.15][step%4]);
  assert.equal(F.points(),8900);assert.equal(d.writes,1);assert.equal(g.s.phase,'done');
  g.frame(15.1);assert.equal(g.s.phase,'home');assert.equal(g.s.log.length,0);assert.equal(g.s.result,null)
});
test('pause again during resume and abandon a held key',()=>{
  const [g,F]=init();go(g,'duo');g.send(3);g.frame(.1);let now=F.elapsed();
  for(let j=0;j<3;j++){g.event('pause');assert.equal(g.s.phase,'pause');g.event('resume');g.frame(.18)}
  g.frame(.96);assert.equal(g.s.phase,'pause');assert.equal(g.s.held,0);assert.equal(F.elapsed(),now);
  g.event('resume');for(let i=0;i<4;i++)g.frame(.4);assert.equal(g.s.phase,'play');g.frame(.1);
  assert.equal(F.elapsed(),now+12);g.event('pause');g.frame(25);assert.equal(g.s.phase,'home')
});
test('a silent run cannot rank; midnight clears the board even on a passive second screen',()=>{
  const [g,F,d]=init();go(g,'solo');for(let i=0;i<60;i++)g.frame(.5);
  assert.equal(d.writes,0);g.event('home');go(g,'solo');run(g,F);
  assert.equal(d.writes,1);g.s.displayOnly=true;g.reset();assert.equal(g.s.phase,'board');
  d.day++;g.frame(.01);assert.equal(g.s.board.scores[1].length,0);assert.equal(g.s.board.day,d.day)
});
test('200 sequential visitors, clean resets, separate top fives, no cross-player input',()=>{
  const [g,F,d]=init();
  for(let i=0;i<200;i++){
    go(g,i%2===0?'duo':'solo');assert.equal(g.s.log.length,0);assert.equal(F.points(),0);
    run(g,F,32+(i%60));assert.equal(g.s.result.id,i+1);
    g.frame(16);assert.equal(g.s.held,0);assert.equal(F.elapsed(),0);
  }
  assert.equal(d.writes,200);for(const list of d.b.scores){
    assert.equal(list.length,5);
    for(let i=1;i<5;i++)assert.ok(list[i-1].score>=list[i].score)
  }
});
test('discard malformed board data, lapsed course cannot enter the new day',()=>{
  const [g,F,d]=init();
  d.b={day:d.day,seq:1,scores:[[{id:1,score:1e20,streak:0,links:0,flash:0}],[]]};
  g.refresh();assert.equal(g.s.board.scores[0].length,0);
  go(g,'duo');d.day++;run(g,F);assert.equal(d.writes,0);
});
