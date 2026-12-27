'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM,VirtualConsole}=require('jsdom');
const {createCanvas}=require('@napi-rs/canvas');
const file=process.argv[2]||require('node:path').join(__dirname,'../Skybraid.html');
const html=fs.readFileSync(file,'utf8');
const records=[],fail=[];
function boot(url,deny=false,configure=()=>{}){
  const queue=[];
  let ms=1000,w,savedOpen;
  const log=new VirtualConsole();log.on('jsdomError',e=>fail.push(e.message));
  const d=new JSDOM(html,{url,virtualConsole:log,runScripts:'dangerously',pretendToBeVisual:true,beforeParse(win){
    win.OffscreenCanvas=createCanvas;
    win.requestAnimationFrame=fn=>queue.push(fn);
    win.HTMLCanvasElement.prototype.getContext=function(){if(!this.back)this.back=createCanvas(800,450);return this.back.getContext('2d')};
    win.HTMLCanvasElement.prototype.getBoundingClientRect=()=>({width:1280,height:720,left:0,top:0});
    win.open=(url)=>{savedOpen=url;return {closed:false,postMessage:data=>records.push(data),focus(){}}};
    if(deny)Object.defineProperty(win,'localStorage',{get(){throw Error('disabled')},configurable:true})
    configure(win);
  }});
  w=d.window;
  const el=id=>w.document.getElementById(id);
  const step=(dt=100)=>{assert.ok(!fail.length,fail.join());assert.equal(queue.length,1);queue.shift()(ms+=dt)};
  const key=(code,down=true)=>w.dispatchEvent(new w.KeyboardEvent(down?'keydown':'keyup',{code,cancelable:true}));
  const press=(x,y,id=1,what='pointerdown')=>{
    const ev=new w.MouseEvent(what,{bubbles:true,cancelable:true,button:0,clientX:x,clientY:y});
    Object.defineProperty(ev,'pointerId',{value:id});el('sky').dispatchEvent(ev)
  };
  return {w,el,step,key,press,get url(){return savedOpen}};
}
for (const deny of [false,true]){
  const s=boot(deny?'file:///local/Skybraid.html':'https://standalone.invalid/',deny),{w,el,step,key,press}=s;
  step();assert.ok(el('status').textContent.includes('Skybraid'));
  key('KeyO');assert.ok(s.url.endsWith('#board'));
  press(530,500);step();assert.ok(el('status').textContent.includes('Each pilot'));
  press(220,300,21);for(let n=0;n<9;n++)step();
  assert.equal(w.flight.together(),0);
  press(882,300,22);for(let n=0;n<6;n++)step();
  assert.ok(el('status').textContent.includes('Linked!'));
  press(220,300,21,'pointerup');press(882,300,22,'pointercancel');
  for(let n=0;n<25;n++)step();
  key('KeyA');key('KeyL');step(250);assert.ok(w.flight.position(0)>.9 && w.flight.position(1)>.9);
  key('KeyA',false);step(250);assert.ok(w.flight.position(0)<.1 && w.flight.position(1)>.9);
  w.dispatchEvent(new w.Event('blur'));const now=w.flight.elapsed();step();assert.equal(now,w.flight.elapsed());
  key('Enter');step(350);w.dispatchEvent(new w.Event('blur'));step(500);assert.equal(now,w.flight.elapsed());
  key('Enter');for(let i=0;i<4;i++)step(400);
  for(let n=0;n<100 && w.flight.elapsed()<3600;n++){
    key('KeyA',n%2===0);key('KeyL',n%3===1);step(400)
  }
  const score=w.flight.points();
  assert.equal(w.flight.elapsed(),3600);
  assert.ok(el('status').textContent.includes('Flight complete'));
  assert.equal(records.at(-1).data.seq,1);
  const writes=records.length;
  key('KeyR');for(let j=0;j<75;j++)step(400);
  assert.equal(w.flight.points(),score);
  assert.equal(w.flight.elapsed(),3600);assert.equal(records.length,writes);
  step(16000);assert.ok(!el('landing').hidden);
  key('Space');for(let j=0;j<10;j++)step(350);
  press(842,340);step(310);assert.ok(w.flight.position(0)>.92);
  key('Escape');assert.equal(w.flight.elapsed(),0);assert.ok(!el('landing').hidden);
  console.log('DOM integration passed',deny?'file fallback':'storage',score);
  w.close()
}
// The same two touch zones must launch and steer, regardless of who arrives first.
for(const order of [[165,1090],[1090,165]]){
  const {w,el,step,key,press}=boot('file:///local/Skybraid.html',true);
  step();key('Enter');step();
  press(order[0],660,1);step();
  assert.equal(w.flight.together(),0);
  press(order[1],660,2);
  for(let i=0;i<5;i++)step();
  assert.match(el('status').textContent,/Linked!/);
  for(let i=0;i<7;i++)step(400);
  assert.ok(w.flight.position(0)>.9 && w.flight.position(1)>.9);
  press(order[0],660,1,'pointerup');step(300);
  const first=order[0]<640?0:1;
  assert.ok(w.flight.position(first)<.1 && w.flight.position(1-first)>.9);
  press(order[1],660,2,'pointercancel');step(300);
  assert.ok(w.flight.position(1-first)<.1);
  w.close()
}
{
  const {w,el,step,key,press}=boot('file:///local/Skybraid.html',true);
  step();key('Enter');key('KeyA');step();
  for(const k of ['KeyB','KeyR','Slash','Enter'])key(k);
  key('KeyL');step(250);assert.equal(w.flight.together(),.5);
  key('Enter');step(250);assert.match(el('status').textContent,/Linked!/);
  key('KeyA',false);key('KeyL',false);key('Escape');key('Enter');
  press(130,88);step();assert.equal(el('landing').hidden,false);
  key('Enter');press(1150,88);step();assert.match(el('status').textContent,/Hold A to climb/);
  key('Escape');key('Enter');key('Tab');key('Enter');step();
  assert.equal(el('landing').hidden,false);
  key('Enter');key('ArrowLeft');key('Enter');step();
  assert.match(el('status').textContent,/Hold A to climb/);
  w.close()
}
console.log('Both touch orders, uninterrupted pairing, navigation and independent releases passed');
const b=boot('file:///local/Skybraid.html#board',true);
b.step();assert.ok(b.el('touch').hidden);b.key('Enter');b.step(500);assert.equal(b.w.flight.elapsed(),0);b.w.close();
assert.deepEqual(fail,[]);console.log('No DOM errors, display-only board passed');
// Two independent documents. Simulate only the browser's window transport.
for(const fileMode of [true,false]){
  let board,main,hello=0,delivered=0;
  const lines=[],pending=[];
  const origin=fileMode?'null':'https://standalone.invalid';
  function transport(to,from,data,target) {
    assert.equal(target,fileMode?'*':origin);
    const copy=structuredClone(data);
    pending.push(()=>to.dispatchEvent(new to.MessageEvent('message',{source:from,origin,data:copy})));
  }
  function flush(){while(pending.length)pending.shift()()}
  const deck=boot(fileMode?'file:///local/Skybraid.html':origin+'/',fileMode,win=>{
    main=win;
    win.open=url=>{
      board=boot(url,fileMode,other=>{
        other.opener=main;
        main.postMessage=(data,target)=>{hello++;transport(main,other,data,target)};
        other.postMessage=(data,target)=>{delivered++;transport(other,main,data,target)};
        const ctx=other.document.createElement('canvas').getContext('2d');
        const proto=Object.getPrototypeOf(ctx);
        const native=proto.fillText;
        const targetCtx=other.HTMLCanvasElement.prototype.getContext;
        other.HTMLCanvasElement.prototype.getContext=function(){
          const c=targetCtx.call(this);
          if(this.id==='sky')c.fillText=function(value,...args){lines.push(String(value));return native.call(this,value,...args)};
          return c
        };
      });
      return board.w;
    }
  });
  deck.step();deck.key('KeyO');flush();board.step();
  assert.equal(hello,1);assert.equal(delivered,1);
  assert.ok(lines.includes('DAILY FLIGHT BOARD'));
  deck.key('Enter');deck.key('KeyA');deck.key('KeyL');
  for(let i=0;i<6;i++)deck.step(100);
  for(let i=0;i<6;i++)deck.step(450);
  for(let i=0;i<61;i++)deck.step(500);
  assert.equal(main.flight.elapsed(),3600);
  flush();assert.equal(delivered,2);
  lines.length=0;board.step(250);
  const score=main.flight.points();
  assert.ok(score>0 && lines.some(s=>s.replaceAll(',','')===String(score)),JSON.stringify(lines));
  assert.ok(lines.some(l=>l.includes(fileMode?'TEMPORARY SCORES':'LOCAL SCORES')));
  console.log('Two simulated windows agree',fileMode?'storage denied':'normal',score);
  board.w.close();main.close();
}
assert.deepEqual(fail,[]);

// Synthetic inputs into the packaged game. The simulated rectangle is
// deliberately offset, so a page-space vs canvas-space mix-up fails here.
let launches=0;
for(const width of [640,960,1280]){
  const {w,el,step,key,press}=boot('file:///local/Skybraid.html',true);
  const rect={left:73,top:37,width,height:width*9/16};
  el('sky').getBoundingClientRect=()=>rect;
  w.dispatchEvent(new w.Event('resize'));
  step();
  for(const x of [18,144,269])for(const y of [12,33,53])for(const first of [0,1]){
    const send=(pilot,action='pointerdown')=>{
      const cx=rect.left+((pilot?952:41)+x)*rect.width/1280;
      const cy=rect.top+(630+y)*rect.height/720;
      press(cx,cy,20+pilot,action);
    };
    key('Enter');step();
    send(first);step(250);
    assert.equal(w.flight.together(),0);
    send(1-first);step(250);
    assert.equal(w.flight.together(),.5);
    // Cancel one touch. A new half-second must start from zero.
    send(1-first,'pointercancel');step(100);
    assert.equal(w.flight.together(),0);
    send(1-first);step(250);
    assert.equal(w.flight.together(),.5);
    step(250);
    assert.match(el('status').textContent,/Linked!/);
    for(let i=0;i<6;i++)step(500);
    assert.ok(w.flight.position(0)>.9 && w.flight.position(1)>.9);
    send(first,'pointerup');step(300);
    assert.ok(w.flight.position(first)<.1 && w.flight.position(1-first)>.9);
    send(1-first,'pointercancel');step(300);
    assert.ok(w.flight.position(1-first)<.1);
    key('Escape');step();
    assert.equal(el('landing').hidden,false);
    launches++;
  }
  w.close();
}
assert.equal(launches,54);
assert.deepEqual(fail,[]);
console.log('Cancelled and rejoined on scaled, offset canvases:',launches);
