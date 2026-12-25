/* Pure event loop. Input edges are sampled on simulation ticks, independent of display FPS. */
function SkySession(core, host) {
  "use strict";
  const state = {
    phase:'home', day:host.day(), age:0, flight:core, solo:false, held:0,
    log:[], trail:[[],[]], result:null, board:[], store:true, curtain:0, quiet:false,
    pops:[], reduced:false, last:null, focus:'duo', panel:false, displayOnly:false,
    offset:0, rank:0, tab:0, dateKey:0, readable:'', live:null
  };
  const S=state, F=core;
  let sub=0, latch=0, replayIndex=0;
  const fmt=n=>String(n).padStart(3,'0');
  const empty=()=>({day:host.day(),seq:0,scores:[[],[]]});
  function board() {
    let data=null;
    try{ data=host.read(); }catch(e){S.store=false}
    if(!data||data.day!==host.day()||!Number.isSafeInteger(data.seq)||data.seq<0||
       !Array.isArray(data.scores)||data.scores.length!==2||!data.scores.every(Array.isArray))return empty();
    // Treat saved data as untrusted. Only small, bounded, numeric board fields are rendered.
    return {day:data.day,seq:data.seq,scores:data.scores.map(group=>group.filter(r=>r&&
      ['id','score','links','streak','flash'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)&&
      r.score<=9000&&r.links<=20&&r.streak<=r.links&&r.flash<=r.links&&r.id<=data.seq).slice(0,5))};
  }
  function refresh(){S.board=board();S.dateKey=host.day()}
  function announce(text){S.readable=text;if(host.announce)host.announce(text)}
  function clear(){S.held=0;S.playback=0;latch=0;sub=0;S.pops=[];S.trail=[[],[]];S.age=0;S.live=null}
  function change(name){S.phase=name;S.age=0}
  function reset(){
    clear();refresh();S.day=host.day();S.result=null;S.log=[];S.last=null;S.rank=0;
    F.start(S.day,false);S.solo=false;S.tab=0;change(S.displayOnly?'board':'home');
    announce(S.displayOnly?'Daily flight board':'Skybraid. Enter for two players. Space for solo. B for scores.');
  }
  function boot(solo) {
    clear();refresh();S.day=host.day();S.result=null;S.log=[];S.rank=0;
    S.solo=solo;S.tab=solo?1:0;S.last=null;F.start(S.day,solo);change(solo?'ready':'pair');
    announce(solo?'Hold A to climb. Release to dive. Match the blue rings.':'Each pilot takes one key. Hold A and L together to start.');
  }
  function event(verb) {
    if(S.displayOnly)return;
    if(verb==='home'){reset();return}
    if(verb==='motion'){S.reduced=!S.reduced;return}
    if(verb==='board'&&['home','done','board'].includes(S.phase)){
      if(S.phase==='board')reset();else{refresh();change('board')}return;
    }
    if(verb==='help'&&S.phase==='home'){change('help');return}
    if(verb==='pause'&&['ready','play','replay','resume'].includes(S.phase)){
      if(S.phase!=='resume')S.saved=[S.phase,S.age];
      S.held=0;change('pause');announce('Paused. Enter to resume or Escape for home.');return;
    }
    if(verb==='resume'&&S.phase==='pause'){change('resume');return}
    if(verb==='retry'&&S.phase==='done'){boot(S.solo);return}
    if(verb==='watch'&&S.phase==='done'){
      clear();replayIndex=0;F.start(S.day,S.solo);change('replay');announce('Replay. Scores do not change.');return;
    }
    if(verb==='open'&&['home','board','done'].includes(S.phase)){host.open();return}
    if((verb==='duo'||verb==='solo')&&['home','help','done','board','pair'].includes(S.phase))boot(verb==='solo');
  }
  function finish(replay){
    if(replay){change('done');return}
    const score=F.points(), medal=Array.from({length:F.size()},(_,i)=>F.result(i));
    const rec={id:0,score,links:F.linked(),streak:F.longest(),flash:F.flashes()};
    S.rank=0;refresh();
    // A completely unattended flight gets a debrief but never displaces a visitor.
    if(S.log.length>0 && S.board.day===S.day && score>0){
      rec.id=++S.board.seq;
      const items=S.board.scores[S.tab];
      items.push(rec);
      items.sort((a,b)=>b.score-a.score||b.streak-a.streak||b.links-a.links||a.id-b.id);
      items.splice(5);S.rank=items.indexOf(rec)+1;
      try{host.write(S.board)}catch(e){S.store=false}
    }
    S.result={...rec,medal,number:rec.id?fmt(rec.id):'---',clean:F.perfect()};
    S.held=0;change('done');announce('Flight complete. '+score+' points. '+rec.links+' linked gates. Enter to fly again.');
  }
  function step(replay) {
    const now=F.elapsed();
    if(replay){
      while(replayIndex<S.log.length&&S.log[replayIndex][0]===now)latch=S.log[replayIndex++][1];
    }else{
      const held=S.held&(S.solo?1:3);
      if(held!==latch){S.log.push([now,held]);latch=held}
    }
    S.playback=latch;
    const gate=F.count(),gain=F.tick(latch);
    for(let p=0;p<2;p++){
      S.trail[p].push(F.position(p));if(S.trail[p].length>87)S.trail[p].shift()
    }
    if(F.count()>gate){
      const bits=F.result(gate);
      S.pops.push({gate,bits,gain,t:F.elapsed(),y:[F.position(0),F.position(1)]});
      if(!replay)announce('Gate '+(gate+1)+'. '+F.points()+' points.');
    }
    if(S.pops.length&&S.pops[0].t<F.elapsed()-102)S.pops.shift();
    if(F.elapsed()>=F.duration())finish(replay);
  }
  function frame(delta) {
    if(!Number.isFinite(delta)||delta<0)return;
    if(S.phase==='pair'&&delta>.75){S.held=0;F.checkIn(0)}
    if(delta>.75 && ['ready','play','replay','resume'].includes(S.phase))event('pause');
    if(S.phase==='board' && S.dateKey!==host.day())refresh();
    S.age+=Math.min(delta,30);
    if(S.phase==='pair'){
      if(S.age>=25){reset();return}
      sub+=Math.min(delta,.25)*120;
      while(sub>=1-1e-8){
        sub-=1;
        if(F.checkIn(S.held)){
          sub=0;change('ready');announce('Linked! Fly through both rings to build a chain.');return
        }
      }
      return
    }
    if(S.phase==='resume'&&S.age>=1.4){S.phase=S.saved[0];S.age=S.saved[1];sub=0;return}
    if(S.phase==='ready'&&S.age>=2.4){change('play');sub=0;return}
    if(S.phase==='play'||S.phase==='replay'){
      sub+=Math.min(delta,.75)*120;
      while(sub>=1-1e-8&&['play','replay'].includes(S.phase)){sub-=1;step(S.phase==='replay')}
    }
    if(!S.displayOnly&&((S.phase==='pause'&&S.age>=25)||
        (S.phase==='done'&&S.age>=15)||(S.phase==='board'&&S.age>=25)||(S.phase==='help'&&S.age>=35)))reset();
  }
  function send(mask){if(['pair','ready','play','resume'].includes(S.phase)) S.held=mask&3}
  reset();
  return {s:S,frame,event,send,refresh,reset};
}
