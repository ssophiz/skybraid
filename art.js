/* All scene artwork is drawn in logical 1280 x 720 units. */
function SkyArt(c){
  'use strict';
  const ink='#102744',blue='#006AB1',coral='#C63822',sky='#20CDF9',red='#FF6939',gold='#ffda4e',white='#fffdf2',mint='#89ffe7';
  const paints=[sky,red], deep=[blue,coral], pi=Math.PI;
  const pill=(x,y,w,h,r,col,line,sw=3)=>{
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
    if(line){c.lineWidth=sw;c.strokeStyle=line;c.stroke()}
  };
  const line=(pts,col,size=2)=>{
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=size;c.strokeStyle=col;c.stroke()
  };
  function star(x,y,r,color,outline){
    c.save();c.translate(x,y);c.beginPath();
    for(let i=0;i<8;i++){const angle=i*pi/4,rr=i%2===0?r:r*.345;c.lineTo(Math.cos(angle)*rr,Math.sin(angle)*rr)}
    c.closePath();if(outline){c.lineWidth=4;c.strokeStyle=outline;c.stroke()}
    c.fillStyle=color;c.fill();c.restore()
  }
  function label(text,x,y,size,color=ink,font='text',align='center',limit,stroke,weight=3){
    c.font=(font==='impact'?'italic 900 '+size+'px FlightTitle,Impact,sans-serif':font==='code'?'700 '+size+'px FlightCode,monospace':'800 '+size+'px FlightText,Arial,sans-serif');
    c.textAlign=align;c.textBaseline='middle';
    c.lineJoin='round';
    if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.strokeText(String(text),x,y,limit||1400)}
    c.fillStyle=color;c.fillText(String(text),x,y,limit||1400)
  }
  function tag(x,y,str,color=ink,txt=white,w=160){
    pill(x-w/2,y-16,w,32,16,color);label(str,x,y+.5,16,txt,'code','center',w-14)
  }
  const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  let boxes=[],S,F,T;
  function button(id,x,y,w,h,title,key,bg=ink,fg=white,sz=24){
    const hover=S.hover===id||S.focus===id&&S.keyboard;
    boxes.push({id,x,y,w,h,title});
    c.save();c.translate(x,y-(hover?3:0));
    pill(0,6,w,h,Math.min(21,h/3),ink,ink,3);
    pill(0,0,w,h,Math.min(21,h/3),bg,ink,4);
    if(hover){pill(4,4,w-8,h-8,Math.min(17,h/3),'#ffffff10',bg===ink?gold:white,3)}
    if(key){
      const ww=Math.max(32,key.length*11+13);
      pill(w-ww-13,(h-29)/2,ww,29,7,bg===ink?'#294361':'#fff9d8',fg===white?'#6c8399':ink,1.5);
      label(key,w-ww/2-13,h/2+.5,15,fg,'code');
      label(title,(w-ww-12)/2,h/2,sz,fg,'text','center',w-ww-42)
    }else label(title,w/2,h/2,sz,fg,'text','center',w-20);
    c.restore()
  }
  function stripe(x,y,colour,n,drift=0){
    const track=[];
    for(let j=0;j<=48;j++){
      const p=j/48;
      track.push([x-p*n,y+Math.sin(1.7*T+7*p)*p*47+drift*p])
    }
    c.lineCap='round';line(track,white,24);line(track,ink,18);line(track,colour,12)
  }
  function brand(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);c.rotate(-.082);
    const face=(xx,title,color)=>{
      label(title,xx,9,174,ink,'impact','left',undefined,ink,29);
      label(title,xx,0,174,color,'impact','left',undefined,ink,16)
    };
    label('SKY',0,-5000,174,ink,'impact','left');
    const a=c.measureText('SKY').width-2, b=c.measureText('BRAID').width, offset=-(a+b)/2;
    face(offset,'SKY',white);face(offset+a,'BRAID',gold);
    star(offset-19,-38,24,white,ink);star(offset+a+b+20,13,17,gold,ink);
    c.restore()
  }
  function home(){
    const up=208+11*Math.sin(T*1.6),down=375+12*Math.sin(T*1.42+.6);
    stripe(93,up+14,sky,200,70);
    for(const [color,width] of [[white,24],[ink,18],[red,12]]){
      c.beginPath();c.moveTo(989,down+8);c.bezierCurveTo(893,down+25,945,222,781,220);
      c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
    window.drawGlider(c,182,up,-.116+.03*Math.sin(T),1.36,0,T,true);
    window.drawGlider(c,1084,down,-.07+.028*Math.cos(T),1.55,1,T,true);
    tag(153,57,'CO-OP   /   30 SEC',ink,white,216);
    button('board',1004,31,230,48,'Flight board','B',white,ink,20);
    brand(643,239,1.03);
    label('Two pilots. One perfect run.',640,367,35,ink,'text','center',645,white,6);
    label('Hold to spread your wings. Release to tuck in.',640,414,24,ink,'text','center',792,white,5);
    button('duo',381,469,314,78,'Fly together','ENTER',gold,ink,31);
    button('solo',712,469,192,78,'Solo','SPACE',white,ink,27);
    button('help',531,573,221,47,'How to fly','?',ink,white,20);
    tag(146,663,S.reduced?'M  LOW MOTION':'M  FULL MOTION',ink,white,204);
    boxes.push({id:'motion',x:44,y:642,w:206,h:44,title:'Toggle motion'});
    tag(1138,663,'F  FULLSCREEN',ink,white,196);
    boxes.push({id:'full',x:1038,y:642,w:200,h:44,title:'Fullscreen'});
  }
  const courseY=(p,out)=>360+(p===0?-1:1)*(69+out*119);
  const X=267, speed=401;
  function ring(x,y,p,out,active,pass){
    c.save();c.translate(x,y);
    const col=paints[p];
    const circle=(rx,ry,color,w)=>{c.beginPath();c.ellipse(0,0,rx,ry,0,0,2*pi);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
    if(!active)c.globalAlpha=.73;
    if(pass)circle(34,51,gold,13);
    c.fillStyle=p===0?'#dbfaffaa':'#fff0d0ac';c.beginPath();c.ellipse(0,0,26,42,0,0,2*pi);c.fill();
    circle(26,42,white,19);circle(26,42,ink,14);circle(26,42,col,8);
    if(active)star(0,0,14,pass?gold:white,ink);
    const h=p===0?-1:1;
    if(x>318){
      const text=out?'HOLD':'LET GO';
      tag(0,h*65,text,active?ink:white,active?white:ink,86)
    }
    c.restore()
  }
  function trail(p,y){
    c.save();c.lineCap='round';const a=S.trail[p],path=[];
    for(let i=0;i<=68;i++){
      const v=i<a.length?a[a.length-1-i]:0;
      path.push([X-54-i*(speed/120),courseY(p,v)+Math.sin(i*.18+T*7)*i*.07])
    }
    path[0][1]=y;
    line(path,white,18);line(path,deep[p],12);line(path,paints[p],7);c.restore()
  }
  function pad(x,y,p,isDown,next,solo){
    const color=paints[p],bot=p===1&&solo;
    pill(x,y,287,65,18,isDown?color:ink,white,4);
    const dark=isDown?ink:white;
    pill(x+12,y+11,62,43,10,bot?'#fff3b0':white,ink,2);
    label(bot?'AI':p===0?'A':'L',x+43,y+32,25,ink,'code');
    label(p===0?'BLUE':'ORANGE',x+88,y+33,19,dark,'text','left');
    label(bot?'AUTO':next?'HOLD':'LET GO',x+268,y+33,18,isDown?ink:gold,'code','right');
  }
  function play(){
    const cur=F.count(),clock=F.elapsed(),elapsed=clock/120,head=cur<F.size()?F.target(cur):0;
    const flashStart=X+speed/6,flashEnd=X+speed*.50;
    for(let p=0;p<2;p++){
      for(let i=0;i<2;i++){
        const y=courseY(p,i);
        c.setLineDash([14,14]);line([[38,y],[1280,y]],'#153a5945',2.3);c.setLineDash([]);
      }
    }
    // The striped strip is the half-second timing bonus zone.
    const inZone=cur<F.size()&&(F.timeAt(cur)-clock)<=60&&(F.timeAt(cur)-clock)>=20;
    pill(flashStart,102,flashEnd-flashStart,510,16,inZone?'#ffdb48a0':'#fff9a83d',inZone?'#f6aa22':'#fff9cb',3);
    tag((flashStart+flashEnd)/2,357,'FLASH',inZone?gold:ink,inZone?ink:gold,90);
    const bx=X;
    for(let i=Math.min(cur+3,F.size()-1);i>=cur;i--){
      const x=bx+(F.timeAt(i)-clock)*speed/120;
      if(x>1330)continue;
      const y0=courseY(0,F.target(i)&1),y1=courseY(1,(F.target(i)>>1)&1);
      c.setLineDash([5,8]);line([[x,y0+50],[x,y1-50]],'#1e485c60',2);c.setLineDash([]);
      for(let p=0;p<2;p++){
        const out=(F.target(i)>>p)&1;
        ring(x,p?y1:y0,p,out,i===cur,i===cur&&inZone)
      }
    }
    for(let p=0;p<2;p++){
      const y=courseY(p,F.position(p)),a=(p===0?-1:1)*F.velocity(p)*.034;
      trail(p,y);
      window.drawGlider(c,X,y,S.reduced?0:a,.88,p,T,F.streak()>=3)
    }
    for(const pop of S.pops){
      const age=(clock-pop.t)/100;
      if(age>1)continue;
      c.save();c.globalAlpha=Math.min(1,(1-age)*3);
      const w=(pop.bits&3)===3;
      if(!S.reduced){
        for(let p=0;p<2;p++)if(pop.bits&(1<<p)){
          for(let j=0;j<10;j++){
            const th=j*2.4,r=30+(j%3+2)*age*32;
            star(X+r*Math.cos(th)-age*94,courseY(p,pop.y[p])+r*Math.sin(th),8*(1-age)+1,j%2===0?gold:white,deep[p])
          }
        }
      }
      const banner=(pop.bits&8?'FLASH ':w?'LINK ':pop.gain?'ONE ':'MISS')+(pop.gain?'+'+pop.gain:'');
      tag(626,357-15*age,banner,w?ink:white,w?gold:ink,172);
      c.restore()
    }
    pill(36,22,1208,64,20,ink,white,3);
    label(S.phase==='replay'?'REPLAY':S.solo?'SOLO':'DUO',60,54,20,sky,'code','left');
    label(num(F.points()),204,51,42,white,'impact','center',124);
    label('LINK  x'+F.streak(),306,54,18,gold,'code','left');
    for(let i=0;i<F.size();i++){
      const flag=F.result(i),col=i>=cur?'#39516a':flag&8?gold:(flag&3)===3?mint:(flag&3)?'#e69f74':'#855468';
      pill(455+i*24,45,18,18,5,col,i===cur?white:null,2)
    }
    label(String(cur).padStart(2,'0')+' / 20',990,54,17,white,'code');
    label(String(Math.max(0,Math.ceil(30-elapsed)))+'s',1111,52,36,white,'impact');
    button('pause',1163,32,56,38,'II','',gold,ink,20);
    const pressed=S.phase==='replay'?S.playback:S.held;
    pad(41,630,0,!!(pressed&1),head&1,S.solo);
    pad(952,630,1,S.solo?F.position(1)>.5:!!(pressed&2),head&2,S.solo);
    if(S.phase==='replay')tag(640,660,'INSTANT REPLAY   /   ESC TO EXIT',ink,white,394);
    else tag(640,660,elapsed<7?'HOLD TO SPREAD   /   RELEASE TO TUCK':'SWITCH IN GOLD FOR A FLASH BONUS',ink,white,448);
  }
  function card(x,y,w,h){
    pill(x,y+9,w,h,33,ink,ink,6);pill(x,y,w,h,33,white,ink,6)
  }
  function pair(){
    const left=S.held&1,right=S.held&2;
    button('home',41,61,184,53,'Back','ESC',white,ink,22);
    button('solo',1055,61,184,53,'Solo','SPACE',white,ink,22);
    label('MEET YOUR WINGMATE',640,90,75,ink,'impact','center',768,white,7);
    label('Take one side each. Hold together to launch!',640,164,29,ink,'text','center',965,white,6);
    for(let p=0;p<2;p++){
      const x=p===0?332:948,active=p?right:left;
      card(x-224,221,448,290);
      pill(x-206,236,412,177,17,active?paints[p]:'#deefeb');
      window.drawGlider(c,x,324+5*Math.sin(T*3+p),active?-.15:0,1.62,p,T,!!active);
      const title=(p?'L   /   ORANGE':'A   /   BLUE')+(active?'   READY!':'   HOLD');
      label(title,x,459,32,ink,'text','center',400);
    }
    const bar=F.together();
    pill(435,563,410,32,16,ink,white,4);
    if(bar>0)pill(439,567,Math.max(1,402*bar),24,12,gold);
    star(640,580,24,bar>0?gold:white,ink);
    const hint=left&&right?'LINKING WINGS':left?'WAITING FOR ORANGE':right?'WAITING FOR BLUE':'HOLD FOR HALF A SECOND';
    tag(640,662,hint,ink,white,308);
    // Keep both thumbs on the same controls from pairing through flight.
    pad(41,630,0,!!left,true,false);
    pad(952,630,1,!!right,true,false)
  }
  function ready(){
    const countdown=S.phase==='resume'?1.4:2.4;
    const r=1-S.age/countdown;
    pill(0,0,1280,720,0,'#0b244233');
    card(382,211,525,282);
    label(S.phase==='resume'?'BACK IN THE AIR':S.solo?'YOU FLY BLUE':'GET IN FORMATION',644,267,52,ink,'impact');
    label(S.phase==='resume'?'Match the next rings.':S.solo?'Hold A or touch to climb.':'Hold A and L to spread out.',644,327,25,ink);
    pill(438,431,409,18,9,'#c2dada');
    pill(438,431,Math.max(1,409*r),18,9,red);
    label(r<.15?'FLY!':String(Math.ceil(r*countdown)),642,384,70,coral,'impact')
  }
  function how(){
    card(136,60,1008,591);
    label('FLIGHT SCHOOL',640,128,70,ink,'impact');
    const lessons=[['HOLD','Spread to the outer rings.'],['RELEASE','Tuck toward the middle.'],['FLASH  +100','Switch as rings enter gold.']];
    lessons.forEach(([title,body],i)=>{
      const x=333+i*308;
      pill(x-144,190,288,292,21,'#def2ec');
      if(i===2)pill(x-53,200,108,161,14,'#ffdf76');
      for(let p=0;p<2;p++){
        const dir=p?1:-1,y=279+dir*(i===0?56:34);
        line([[x-110,279+dir*(i===0?28:64)],[x-44,y],[x+116,y]],deep[p],4);
        window.drawGlider(c,x-26,y,dir*(i===0?.24:-.21),.62,p,T,false);
        c.save();c.translate(x+70,y);c.scale(.48,.48);ring(0,0,p,i===0,true,i===2);c.restore();
      }
      label(title,x,395,41,ink,'impact');
      label(body,x,442,20,ink,'text','center',263);
    });
    label('Blue holds A or the left side. Orange holds L or the right side.',640,515,23,ink);
    button('duo',258,557,302,62,'Fly together','ENTER',gold,ink,24);
    button('solo',576,557,239,62,'Fly solo','SPACE',white,ink,23);
    button('home',831,557,187,62,'Back','ESC',ink,white,22);
  }
  function pause(){
    pill(0,0,1280,720,0,'#10274480');
    card(344,185,592,342);
    label('HOLDING PATTERN',640,258,63,ink,'impact');
    label('Reset in '+Math.max(1,Math.ceil(25-S.age))+' seconds',640,326,25,ink);
    button('resume',389,390,271,70,'Resume','ENTER',gold,ink,27);
    button('home',681,390,200,70,'Exit','ESC',white,ink,23)
  }
  function done(){
    const R=S.result;
    const title=R.links===20?'PERFECT PAIR':R.links>=16?'SKY WEAVERS':R.links>=10?'WINGMATES':'ROOKIE CREW';
    card(220,40,840,632);
    tag(640,86,(S.solo?'SOLO':'DUO')+'   /   FLIGHT '+R.number,ink,white,254);
    label(title,640,163,90,ink,'impact');
    window.drawGlider(c,256,171,-.13,1.3,0,T,true);
    window.drawGlider(c,1024,171,.08,1.3,1,T,true);
    label(num(R.score),640,264,101,coral,'impact');
    if(S.rank)tag(845,267,'TODAY  #'+S.rank,ink,gold,148);
    for(let j=0;j<20;j++){
      const x=316+j*34,v=R.medal[j];
      for(let p=0;p<2;p++){
        const y=339+(p?11:-11);
        pill(x-13,y-9,27,18,5,v&(1<<p)?paints[p]:'#c9d9dc');
      }
      if(v&8)star(x,339,11,gold,ink)
    }
    [['LINKED',R.links+' / 20'],['BEST CHAIN',R.streak],['FLASHES',R.flash]].forEach(([name,v],i)=>{
      const x=430+210*i;label(name,x,398,17,blue,'code');label(v,x,438,44,ink,'impact')
    });
    label(R.flash<4?'Next time, switch in the gold zone for +100.':'Keep both wings on target to build a longer chain.',640,493,22,ink);
    button('retry',290,534,235,63,'Again','ENTER',gold,ink,26);
    button('watch',543,534,204,63,'Replay','R',white,ink,24);
    button('board',765,534,220,63,'Scores','B',ink,white,23);
    const back='ESC   /   HOME IN '+Math.max(1,Math.ceil(15-S.age))+'s';
    label(back,640,634,18,ink,'code');boxes.push({id:'home',x:466,y:614,w:348,h:42,title:'Home'})
  }
  function leaderboard(){
    const day=String(S.board.day);
    tag(640,53,day.slice(0,4)+' / '+day.slice(4,6)+' / '+day.slice(6),ink,white,217);
    label('DAILY FLIGHT BOARD',640,126,84,ink,'impact','center',947,white,7);
    window.drawGlider(c,161,118,-.19,1.25,0,T,true);
    window.drawGlider(c,1117,118,-.05,1.25,1,T,true);
    for(let n=0;n<2;n++){
      const x=84+570*n,rows=S.board.scores[n];
      card(x,204,540,338);
      pill(x+18,222,504,56,14,n?gold:sky);
      label(n?'SOLO   /   1P':'DUO   /   2P',x+42,250,30,ink,'impact','left');
      label('LINKS     SCORE',x+491,251,18,ink,'code','right');
      if(!rows.length)label('Claim the first flight!',x+270,396,26,ink);
      rows.forEach((row,i)=>{
        const y=309+46*i;
        if(i===0)pill(x+18,y-20,504,40,10,'#fff0b4');
        label('#'+(i+1),x+41,y,23,ink,'code','left');
        label('FLT '+String(row.id).padStart(3,'0'),x+123,y,23,ink,'code','left',146);
        label(row.links,x+356,y,23,ink,'code','right');
        label(num(row.score),x+491,y,25,ink,'text','right');
      })
    }
    if(S.displayOnly){
      tag(640,626,'SKYBRAID    /    NEXT UP AT THE FLIGHT DECK',ink,gold,519)
    }else{
      button('duo',251,585,280,62,'Fly together','ENTER',gold,ink,24);
      button('open',548,585,270,62,'Second screen','O',white,ink,22);
      button('home',835,585,190,62,'Home','ESC',ink,white,23)
    }
    const hint=S.store?'LOCAL SCORES   /   RESETS AT MIDNIGHT':'STORAGE OFF   /   TEMPORARY SCORES';
    tag(640,688,hint,ink,white,422)
  }
  return function render(state,seconds){
    boxes=[];S=state;T=S.reduced?0:seconds;F=S.flight;
    c.save();c.lineJoin='round';c.lineCap='round';
    window.drawHorizon(c,T,S.reduced);
    switch(S.phase){
      case 'home':home();break;
      case 'pair':pair();break;
      case 'help':how();break;
      case 'done':done();break;
      case 'board':leaderboard();break;
      default:
        play();
        if(S.phase==='ready'||S.phase==='resume')ready();
        if(S.phase==='pause'){boxes=[];pause()}
    }
    c.restore();
    return boxes
  }
}
