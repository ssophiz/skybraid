'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const context={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/flight.js'),'utf8'),context);
const f=context.flight;
const lines=fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/);
assert.equal(lines.length,128);
let index=0;
for(let day=400;day<464;day++)for(const solo of [false,true]){
  f.start(day,solo);
  if(!solo){
    for(let t=1;t<=59;t++)assert.equal(f.checkIn(3),false);
    assert.equal(f.checkIn(1),false);
    for(let t=1;t<=60;t++)assert.equal(f.checkIn(3),t===60)
  }
  const events=[];
  for(let t=0;t<3600;t++){
    const mask=(Math.floor(t/(21+day%139))&1)|((Math.floor(t/(23+day%137))&1)<<1);
    const i=f.count(),gain=f.tick(mask);
    if(i!==f.count())events.push([f.elapsed(),f.target(i),f.result(i),gain].join('-'))
  }
  assert.equal(events.length,20);
  assert.equal([day,+solo,f.points(),f.longest(),events.join('.')].join(','),lines[index++]);
}
console.log('128 JVM and JS flights match across 2560 gate decisions, course timing, score and streak.');
