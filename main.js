(function mount(){
'use strict';
const node=id=>document.getElementById(id), canvas=node('sky'), ctx=canvas.getContext('2d',{alpha:false});
const drawer=SkyArt(ctx), boardOnly=location.hash==='#board', storeKey='skybraid.scores.v1';
const inputs=new Map();
let buttons=[],phase='',fallback=null,remote=null,delay=null,child=null,prev=0,elapsed=0,
    nextCheck=0,actionIndex=0,lastPad='',storeWorks=true;
function day(){
  const d=new Date();
  return (10000*d.getFullYear())+(100*(d.getMonth()+1))+d.getDate()
}
const notify=t=>{node('toast').hidden=false;node('toast').textContent=t;clearTimeout(delay);delay=setTimeout(()=>node('toast').hidden=true,3500)};
function read(){
  if(boardOnly&&remote&&remote.day===day())return remote;
  try{
    const data=localStorage.getItem(storeKey);
    if(data&&data.length<5000&&storeWorks)return JSON.parse(data)
  }catch(e){storeWorks=false}
  return fallback
}
function sendBoard(to){
  if(to && !to.closed)to.postMessage({skybraid:'daily-v1',data:read(),persistent:storeWorks},location.protocol==='file:'?'*':location.origin)
}
function write(data){
  // Never persist keys, identity, timestamps or input histories.
  fallback=JSON.parse(JSON.stringify(data));
  try{localStorage.setItem(storeKey,JSON.stringify(fallback))}catch(e){storeWorks=false}
  sendBoard(child);
  if(!storeWorks)throw Error('Temporary board only')
}
function open(){
  if(child&&!child.closed){sendBoard(child);child.focus();return}
  const url=location.href.split('#')[0]+'#board';
  child=window.open(url,'_blank','popup,width=1200,height=740');
  if(!child)notify('Pop-up blocked. Open the board in a new tab with #board.')
}
const game=SkySession(flight,{read,day,write,open,announce:t=>node('status').textContent=t});
const S=game.s;
S.store=storeWorks;
S.reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
if(boardOnly){S.displayOnly=true;game.reset();node('touch').hidden=true}
window.addEventListener('message',e=>{
  if(location.protocol!=='file:'&&e.origin!==location.origin)return;
  if(boardOnly && window.opener && e.source===window.opener && e.data?.skybraid==='daily-v1'){
    remote=e.data.data;S.store=!!e.data.persistent;game.refresh()
  }else if(!boardOnly && child && e.source===child && e.data?.skybraid==='hello-v1')sendBoard(child)
});
if(boardOnly && window.opener)window.opener.postMessage({skybraid:'hello-v1'},location.protocol==='file:'?'*':location.origin);
window.addEventListener('storage',e=>{if(e.key===storeKey){remote=null;game.refresh()}});
function resize(){
  const css=canvas.getBoundingClientRect().width;
  const w=Math.max(800,Math.min(1920,Math.round(css*(devicePixelRatio||1)/16)*16));
  if(w!==canvas.width){canvas.width=w;canvas.height=w/16*9}
  ctx.setTransform(w/1280,0,0,w/1280,0,0)
}
function fullscreen(){
  const result=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
  if(!result)notify('Fullscreen unavailable. Rotate to landscape for a bigger view.');
  else result.catch(()=>notify('Fullscreen unavailable. Try landscape mode.'))
}
function down(id,bit){
  if(bit)inputs.set(id,bit);else inputs.delete(id);
  let mask=0;for(const v of inputs.values())mask|=v;
  game.send(mask)
}
function release(){inputs.clear();game.send(0)}
function dispatch(a){
  if(a==='full'){fullscreen();return}
  if(!['motion','open'].includes(a))release();
  game.event(a);
  if(a!=='open')S.hover=null;
  buttons=drawer(S,elapsed);reconcile()
}
function reconcile(){
  if(phase!==S.phase){
    phase=S.phase;actionIndex=buttons.findIndex(b=>b.id==='duo'||b.id==='retry'||b.id==='resume');
    S.focus=buttons[actionIndex]?.id;lastPad='';
    if(!['pair','ready','play','resume','replay'].includes(phase))release();
    node('landing').hidden=phase!=='home';
    node('paddles').hidden=!['pair','ready','play','resume'].includes(phase);
    const shortcuts=node('shortcuts');
    shortcuts.replaceChildren();
    for(const b of buttons){
      if(phase==='home'&&['duo','solo'].includes(b.id))continue;
      const el=document.createElement('button');el.dataset.action=b.id;el.textContent=b.id==='pause'?'Pause':b.title;
      shortcuts.appendChild(el)
    }
  }
  if(['pair','play','ready','resume'].includes(phase)){
    const gate=flight.count(),cue=gate<flight.size()?flight.target(gate):0;
    const part=cue+'/'+S.held+'/'+S.solo;
    if(part!==lastPad){
      lastPad=part;
      for(const [id,bit] of [['leftpad',1],['rightpad',2]]){
        const pad=node(id),auto=bit===2&&S.solo;
        pad.disabled=auto;
        pad.classList.toggle('active',!!(S.held&bit));
        pad.textContent=(bit===1?'BLUE  /  A':'ORANGE  /  L')+'\n'+(auto?'AUTO':cue&bit?'HOLD':'LET GO')
      }
    }
  }
}
function pointer(e){
  const r=canvas.getBoundingClientRect();
  return {x:1280*(e.clientX-r.left)/r.width,y:720*(e.clientY-r.top)/r.height}
}
function find({x,y}){return buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
function press(e,hand){
  if(boardOnly||e.button!==0)return;
  e.preventDefault();S.keyboard=false;
  const p=pointer(e);
  const b=hand?null:find(p);
  if(b){dispatch(b.id);return}
  if(!['pair','play','ready','resume'].includes(S.phase))return;
  e.currentTarget.setPointerCapture?.(e.pointerId);
  down('p'+e.pointerId,S.solo?1:hand||(p.x<640?1:2))
}
canvas.addEventListener('pointerdown',e=>press(e,0));
canvas.addEventListener('pointermove',e=>{S.hover=find(pointer(e))?.id;S.keyboard=false});
canvas.addEventListener('pointerleave',()=>{S.hover=null});
for(const el of [canvas,node('leftpad'),node('rightpad')]){
  if(el!==canvas)el.addEventListener('pointerdown',e=>press(e,Number(el.dataset.hand)));
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('lostpointercapture',e=>down('p'+e.pointerId,0))
}
for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,e=>down('p'+e.pointerId,0));
node('touch').addEventListener('click',e=>{if(e.target.dataset.action)dispatch(e.target.dataset.action)});
function key(e){
  const k=e.code;
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(k==='KeyF'){if(!e.repeat)fullscreen();return}
  if(boardOnly)return;
  if(!['Tab','ArrowLeft','ArrowRight','KeyA','KeyL','KeyP','KeyR','KeyB','KeyM','KeyO','Space','Enter','Escape','Slash'].includes(k))return;
  e.preventDefault();
  if(e.repeat)return;
  if(k==='KeyA'||k==='KeyL'){
    if(['pair','play','ready','resume'].includes(S.phase))down(k,k==='KeyA'?1:2);
    return
  }
  if(k==='Escape'){dispatch('home');return}
  if(k==='KeyP'&&['pause','play','ready','replay','resume'].includes(S.phase)){dispatch(S.phase==='pause'?'resume':'pause');return}
  if(k==='KeyM'){dispatch('motion');return}
  if(k==='KeyO'&&['home','board','done'].includes(S.phase)){dispatch('open');return}
  if(['play','ready','resume','replay'].includes(S.phase))return;
  if(k==='Tab'||k==='ArrowLeft'||k==='ArrowRight'){
    S.keyboard=true;
    const direction=k==='ArrowLeft'||e.shiftKey?-1:1;
    if(actionIndex<0)actionIndex=direction>0?0:buttons.length-1;
    else actionIndex=(actionIndex+direction+buttons.length)%buttons.length;
    S.focus=buttons[actionIndex]?.id;
    node('status').textContent=buttons[actionIndex]?.title||'';
    return
  }
  // Ignored shortcuts must not clear a pilot's hold or restart a partial link.
  if(S.phase==='pair'&&k!=='Space'&&!(k==='Enter'&&S.keyboard&&S.focus))return;
  const act={
    KeyB:'board',Slash:'help',KeyR:'watch',Space:'solo',
    Enter:S.keyboard&&S.focus?S.focus:S.phase==='done'?'retry':S.phase==='pause'?'resume':'duo'
  }[k];
  if(act){S.keyboard=false;dispatch(act)}
}
window.addEventListener('keydown',key);
window.addEventListener('keyup',e=>down(e.code,0));
function blur(){release();if(['ready','play','replay','resume'].includes(S.phase))dispatch('pause')}
window.addEventListener('blur',blur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
window.addEventListener('resize',resize);
function loop(now){
  const delta=prev?(now-prev)/1000:0;prev=now;
  elapsed+=Math.min(.08,delta);
  game.frame(delta);
  if(boardOnly&&now>nextCheck){nextCheck=now+1500;game.refresh()}
  buttons=drawer(S,elapsed);reconcile();
  requestAnimationFrame(loop)
}
resize();buttons=drawer(S,0);reconcile();requestAnimationFrame(loop)
}());
