/* SKYBRAID • The pass at daybreak. All coordinates are logical pixels. */
(function () {
  "use strict";
  const tau = Math.PI * 2;
  const ivory = "#fffde7";
  const sheets = new Map();

  function paint(c) {
    function fill(color) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    function poly(color, ...xy) {
      c.beginPath();
      c.moveTo(xy[0], xy[1]);
      for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i+1]);
      fill(color);
    }
    function disk(color, x, y, r) {
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      fill(color);
    }
    function line(color, width, ...xy) {
      c.beginPath();
      c.moveTo(xy[0], xy[1]);
      for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i+1]);
      stroke(color, width);
    }
    function stroke(color, width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    function box(color, x, y, w, h) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    function at(x, y, scale, fn) {
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      fn();
      c.restore();
    }
    function wash(top, bottom, ...colors) {
      const g = c.createLinearGradient(0, top, 0, bottom);
      colors.forEach(([v, color]) => g.addColorStop(v, color));
      return g;
    }
    return {c, fill, poly, disk, stroke, line, box, at, wash};
  }

  // Cache the still artwork when a canvas factory is available. The same
  // paths can be painted directly by a headless renderer without a DOM.
  function sheet(b, name, w, h, x, y, make) {
    if (!sheets.has(name)) {
      let surface;
      try {
        if (typeof OffscreenCanvas !== "undefined") surface = new OffscreenCanvas(w, h);
        else if (typeof document !== "undefined" && document.createElement) {
          surface = document.createElement("canvas");
          surface.width = w;
          surface.height = h;
        }
        const sc = surface && surface.getContext("2d");
        if (sc) make(paint(sc));
        else surface = null;
      } catch (_) { surface = null; }
      sheets.set(name, surface || null);
    }
    const surface = sheets.get(name);
    if (surface) b.c.drawImage(surface, x, y);
    else b.at(x, y, 1, () => make(b));
  }

  function light({c, box, disk, stroke, poly, wash}) {
    box(wash(0, 580, [0,"#229ccc"], [.25,"#74d6e6"], [.51,"#b6e9ef"],
      [.79,"#e6f5e4"], [1,"#ffe4bf"]), 0, 0, 1280, 720);
    const x = 1036, y = 145;
    const corona = c.createRadialGradient(x, y, 71, x, y, 310);
    corona.addColorStop(0, "#fff2aeaa");
    corona.addColorStop(.36, "#fff6cd61");
    corona.addColorStop(1, "#fff7cf00");
    box(corona, 715, 0, 565, 456);
    disk("#fff9bd", x, y, 72);
    disk(wash(74, 212, [0,"#fffde2"], [.54,"#fff6b1"], [1,"#ffe49b"]), x, y, 69);
    for (const [r, a, z, alpha] of [[84,.03,6.09,"#fffde3ce"], [89,3.1,4.7,"#fffde3c4"],
      [128,1.5,5.26,"#fffde37a"], [128,5.87,6.94,"#fffde391"], [137,2.9,3.74,"#fffde366"]]) {
      c.beginPath();
      c.arc(x, y, r, a, z);
      stroke(alpha, 1.35);
    }
    disk(ivory, x-128, y, 3.1);
    disk(ivory, x+84, y, 2.5);
    for (const [a,b,r] of [[733,63,6],[470,134,4],[888,200,4],[1166,89,7],[206,89,5],[126,218,3]]) {
      poly("#fffde8c5", a-r,b, a-1,b-1, a,b-1.55*r, a+1,b-1, a+r,b, a+1,b+1, a,b+1.55*r, a-1,b+1);
    }
    c.beginPath();
    c.moveTo(-15, 213);
    c.bezierCurveTo(331, 80, 571, 173, 830, -12);
    c.bezierCurveTo(567, 181, 325, 88, -15, 217);
    c.closePath();
    c.fillStyle = "#fffce94a";
    c.fill();
    c.beginPath();
    c.moveTo(-15, 222);
    c.bezierCurveTo(285, 107, 549, 188, 811, 10);
    stroke("#fffce94f", 1.1);
  }

  function wisp({c, at, fill, poly}, x, y, scale, alpha) {
    at(x,y,scale,()=>{
      c.globalAlpha = alpha;
      c.beginPath();
      c.moveTo(-115, 1);
      c.lineTo(-58, -4);
      c.quadraticCurveTo(-44, -15, -32, -9);
      c.bezierCurveTo(-15, -32, 20, -34, 38, -14);
      c.quadraticCurveTo(52, -20, 67, -6);
      c.lineTo(131, -2);
      fill(ivory);
      poly(ivory, -134,8, -43,3.3, 28,6);
      poly(ivory, 38,9, 104,4, 155,5);
    });
  }

  function balloon({c, at, fill, poly, line, box}, x, y, scale) {
    at(x,y,scale,()=>{
      line("#936f59",1, -8,20,-4,32, 4,32,8,20);
      c.beginPath();
      c.moveTo(-6,24);
      c.bezierCurveTo(-10,15,-26,5,-23,-12);
      c.bezierCurveTo(-17,-38,18,-38,23,-12);
      c.bezierCurveTo(26,5,10,15,6,24);
      fill("#f78c6e");
      c.beginPath();
      c.moveTo(-4,24);
      c.bezierCurveTo(-20,0,-22,-24,0,-31);
      c.bezierCurveTo(19,-25,20,-3,4,24);
      fill("#fff6d3");
      c.beginPath();
      c.moveTo(-1,24);
      c.quadraticCurveTo(-11,-13,0,-31);
      c.quadraticCurveTo(12,-17,1,24);
      fill("#ff9472");
      poly("#ab615b59", -17,9, -5,11, 11,6, 20,-3, 23,-11, 22,0, 18,9, 6,24, -6,24);
      box("#845f53",-4,31,8,6);
      box("#ffce88",-5,30,10,2);
    });
  }

  // Serrated snow line, a ridge in shadow, and warm catches of light.
  function peak({c,at,poly,wash}, x, y, size, mirror, pale) {
    at(x,y,size,()=>{
      if (mirror) c.scale(-1,1);
      const ice = pale ? "#b2deeb" : "#9bd4e4";
      const cool = pale ? "#96c9df" : "#77b9d1";
      const dark = pale ? "#8cbfd8" : "#6aabc5";
      const snow = pale ? "#f7f8e9" : "#fffce9";
      const silhouette = [-366,280, -254,183,-237,184,-213,151,-191,143,-160,111,
        -131,103,-113,76,-87,86,-43,37,-32,39,-5,1,0,0,26,34,39,29,74,85,
        91,80,114,109,133,105,190,173,207,171,293,238,350,285,350,510,-366,510];
      poly(ice,...silhouette);
      c.save();
      c.clip();
      poly(cool, -381,291,-263,178,-214,185,-147,117,-206,216,-99,168,-10,56,
         -36,158,11,126,67,158,79,93,196,158,161,286,20,364,-230,365);
      poly(dark,0,0,37,39,46,35,96,102,125,123,198,208,149,185,
        185,256,94,197,107,243,35,162,4,157,19,101,-14,119);
      poly(cool,0,0,90,12,73,83,100,104,51,76,61,96,30,63,19,85);
      poly(snow,-161,115,-76,4,4,-14,3,38,-27,80,-20,55,-48,75,-68,112,-67,91,
        -101,118,-98,107,-142,149,-119,112);
      poly("#dbf0ef", -4,-4,36,30,56,19,108,90,111,116,83,94,86,107,52,83,40,52,26,49,
        21,63,6,37,2,52,-16,72);
      poly("#fffce7", -4,2,1,-2,23,29,10,28,0,15,-13,45,-11,23,-27,43);
      poly("#cae8ec",132,61,205,172,165,149,165,161,142,135,133,143,118,122,109,130,90,102);
      poly("#f5f8ec",-96,96,-109,78,-132,103,-117,98,-119,107);
      poly("#e9f5ef",-160,111,-214,152,-203,150,-239,191,-166,133,-182,162,-150,120,-145,101);
      poly("#d6edf0", -78,115,-115,157,-83,133,-143,209,-70,140);
      poly(ice, -29,99,-35,144,-14,114,-41,188,-40,144,-56,172);
      poly(ice, 7,77,18,98,12,96,19,132,-5,138,4,126,-6,128,10,104);
      poly(ice, 29,80,69,155,49,134,68,172,33,130,41,132);
      poly("#ffffff66", -146,162,-185,216,-180,197,-219,213);
      poly(cool, 114,136,134,159,125,160,150,199,120,178,92,145);
      c.fillStyle = wash(80,330,[0,"#eff9ed00"],[.72,"#daf4e6b3"],[1,"#e6f3df"]);
      c.fillRect(-390,70,790,460);
      c.restore();
    });
  }

  function backbone(b) {
    b.box(b.wash(212,410,[0,"#deefdf00"],[1,"#ddecde"]),0,240,2560,270);
    for (const args of [
      [-19,92,.92,true],[221,164,.87,false],[396,143,.84,true],
      [546,121,1,false],[874,92,.91,false],[1185,111,.77,true],
      [1350,77,1.06,true],[1641,118,.97,true],[1820,43,1.05,false],
      [2137,90,.83,false],[2358,93,1.08,true],[2541,92,.92,true]
    ]) peak(b,...args,true);
    for (const args of [
      [-116,91,1.01,false],[161,133,.86,true],[430,210,.89,true],[686,141,.76,false],
      [991,6,1.12,false],[1210,137,.94,true],[1450,120,1.08,true],
      [1687,180,.89,false],[1937,126,.86,false],[2205,71,1.17,true],[2444,91,1.01,false]
    ]) peak(b,...args,false);
  }

  // A cloud is a hand-drawn silhouette with three cut-paper shadow levels.
  function billow({c, at, fill, poly, line}, x, y, scale, back, mirror=false) {
    at(x, y, scale, ()=>{
      if (mirror) c.scale(-1,1);
      c.beginPath();
      c.moveTo(-240,139);
      c.bezierCurveTo(-223,88,-199,70,-163,72);
      c.bezierCurveTo(-158,46,-132,24,-96,32);
      c.bezierCurveTo(-87,9,-69,3,-49,6);
      c.bezierCurveTo(-27,-44,63,-40,68,16);
      c.bezierCurveTo(88,13,106,29,106,45);
      c.bezierCurveTo(125,37,149,46,159,74);
      c.bezierCurveTo(201,65,237,90,245,127);
      c.lineTo(296,220); c.lineTo(296,530);
      c.lineTo(-303,530); c.lineTo(-303,220);
      fill(back ? "#fffae1" : "#fffee9");
      c.save(); c.clip();
      c.beginPath();
      c.moveTo(-236,131);
      c.quadraticCurveTo(-211,93,-159,97);
      c.quadraticCurveTo(-117,94,-103,68);
      c.bezierCurveTo(-79,61,-66,49,-62,35);
      c.quadraticCurveTo(-39,45,-20,30);
      c.bezierCurveTo(4,30,31,13,35,-16);
      c.quadraticCurveTo(58,-8,59,27);
      c.quadraticCurveTo(86,18,97,57);
      c.quadraticCurveTo(141,39,154,81);
      c.quadraticCurveTo(210,78,239,124);
      c.lineTo(303,234); c.lineTo(303,530); c.lineTo(-315,530); c.lineTo(-315,234);
      fill(back ? "#fbeed8" : "#ffe6c7");
      c.beginPath();
      c.moveTo(-270,158);
      c.quadraticCurveTo(-217,119,-164,133);
      c.quadraticCurveTo(-141,88,-93,101);
      c.quadraticCurveTo(-81,66,-37,74);
      c.quadraticCurveTo(-14,33,46,53);
      c.quadraticCurveTo(60,54,67,38);
      c.quadraticCurveTo(83,51,76,68);
      c.quadraticCurveTo(115,50,130,90);
      c.quadraticCurveTo(170,83,176,104);
      c.quadraticCurveTo(220,103,245,141);
      c.lineTo(297,241); c.lineTo(297,530); c.lineTo(-302,530); c.lineTo(-302,239);
      fill(back ? "#c5e2e0" : "#aadbe2");
      c.beginPath();
      c.moveTo(-150,174);
      c.quadraticCurveTo(-118,120,-84,134);
      c.quadraticCurveTo(-55,86,-11,114);
      c.quadraticCurveTo(25,70,69,95);
      c.quadraticCurveTo(95,82,121,108);
      c.quadraticCurveTo(199,108,218,171);
      c.lineTo(300,226); c.lineTo(300,530); c.lineTo(-288,530); c.lineTo(-200,226);
      fill(back ? "#abd4dd" : "#83c5d9");
      c.restore();
      if (!back) {
        c.beginPath();
        c.moveTo(-164,73);
        c.bezierCurveTo(-158,46,-132,24,-96,32);
        c.bezierCurveTo(-87,9,-69,3,-49,6);
        c.bezierCurveTo(-27,-44,63,-40,68,16);
        c.quadraticCurveTo(97,15,106,45);
        c.quadraticCurveTo(144,31,159,74);
        c.lineWidth = 2.3;
        c.strokeStyle = "#fff7d2";
        c.stroke();
        poly(ivory, -153,87,-129,86,-86,80,-123,86,-158,89);
        line("#fff9dc",2,2,43,11,41,24,34);
      }
    });
  }

  function sea(b) {
    b.box(b.wash(45,280,[0,"#ebf2e100"],[.66,"#c2e0e0"],[1,"#aae0e4"]),0,45,2400,275);
    for (const a of [[36,87,1],[232,129,.97],[476,109,.88],[621,100,.65],
      [811,121,.95],[1064,99,1.07],[1232,37,.82],[1444,49,1.1],
      [1713,130,1.28],[2006,93,1.03],[2185,103,.91],[2436,87,1]]) {
      billow(b,...a,true);
    }
    for (const [x,y,s] of [[145,88,.88],[527,82,.74],[923,98,.9],[1316,60,.65],
      [1892,108,1.3],[2061,88,1.04]]) wisp(b,x,y,s,.7);
  }

  function fir({poly}, x, y, h) {
    const p = h * .19;
    poly("#29778a", x,y-h, x+p*.6,y-.6*h, x+p*.3,y-.65*h, x+p*.94,y-.32*h,
      x+p*.59,y-.36*h, x+p,y, x-p,y, x-p*.59,y-.36*h, x-p*.94,y-.32*h,
      x-p*.3,y-.65*h, x-p*.6,y-.6*h);
    poly("#438e8a", x,y-h, x+p*.6,y-.6*h, x+p*.3,y-.65*h,
      x+p*.94,y-.32*h, x+p*.6,y-.36*h, x+p,y, x+.12*p,y);
  }

  function windFarm({c,at,poly,disk}, x, t) {
    at(x,591,1,()=>{
      poly("#83bdc5",-305,146,-234,66,-160,51,-99,13,-71,11,-26,-13,
        6,-20,71,-19,148,23,182,31,249,77,352,144);
      poly("#a5d0b6",-226,63,-160,51,-99,13,-71,11,-26,-13,6,-20,
        71,-19,148,23,103,12,66,-7,19,-11,-39,5,-84,27,-99,26,-160,55);
      poly("#6eabb9",-100,109,-57,67,16,29,42,21,100,24,115,43,154,53,246,142);
      for (const [a,y,s] of [[-95,19,.57],[99,-2,.73],[3,-15,1]]) {
        at(a,y,s,()=>{
          poly("#f8f4d7",-4,0,-2,-75,2,-75,4,0);
          poly("#74abb5",-4,0,-2,-75,0,-75,0,0);
          c.translate(0,-75);
          c.rotate(.83*t+a);
          for(let blade=0;blade<3;blade++) {
            poly("#ffffec",0,0,-4,-10,1,-45,1,-11);
            poly("#f69169",0,-37,1,-45,1,-37);
            c.rotate(tau/3);
          }
          disk("#7cabb4",0,0,3.2);
          disk("#fffbe4",.8,-.8,2.5);
        });
      }
    });
  }

  function beacon(b,x,y,s,t) {
    const {c,at,box,poly,line,disk,fill}=b;
    at(x,y,s,()=>{
      // Shaded viaduct spans below the light.
      for (let j=0;j<5;j++) {
        const a=-477+j*82;
        c.beginPath();
        c.moveTo(a, 15); c.lineTo(a+83,15); c.lineTo(a+83,195);
        c.lineTo(a+75,195); c.lineTo(a+75,72);
        c.bezierCurveTo(a+75,22,a+8,22,a+8,72);
        c.lineTo(a+8,195); c.lineTo(a,195);
        fill("#5094a4");
        c.beginPath();
        c.moveTo(a+8,112);
        c.lineTo(a+8,72);
        c.bezierCurveTo(a+8,22,a+75,22,a+75,72);
        c.bezierCurveTo(a+71,31,a+13,37,a+13,76);
        c.lineTo(a+13,110);
        fill("#377c94");
        box("#dbe4c8",a+3,69,5,113);
        for (let k=0;k<7;k++) box("#41819b",a+k*12,9,2,8);
      }
      box("#468a9b",-479,9,414,2);
      box("#fff5cb",-477,15,414,4);
      box("#82b5b1",-477,19,414,4);
      poly("#376f88",-695,194,-685,52,-595,17,-506,-4,-460,17,-445,59,-430,76,-408,182);
      for (let k=0;k<11;k++) fir(b,-605+k*12,17,28+18*Math.sin(k*7.2));
      poly("#77af97",-715,70,-656,14,-580,20,-512,-8,-480,7,-442,44,-509,17,-590,46,-646,38);
      // Crag and sunlit turf.
      poly("#286283",-177,196,-145,92,-122,69,-113,40,-66,12,-49,-5,
        39,-12,76,12,101,8,164,39,222,143,226,201);
      poly("#528da0",-154,149,-122,69,-113,40,-66,12,-81,61,-105,77,-124,124,-94,104);
      poly("#3e8499",-82,168,-62,102,-52,53,-22,37,-27,88,-47,116,-38,98,-40,142);
      poly("#83b5aa", -31,17,30,2,69,31,82,63,130,59,147,102,118,94,87,122,71,91,50,63,63,100,32,87,19,43);
      poly("#9acc84",-121,48,-66,7,-59,-4,-23,-11,52,-12,105,0,164,35,
        128,42,76,29,42,11,26,19,21,13,-8,13,-38,23,-77,26);
      poly("#659e84",-116,46,-76,29,-60,14,-18,10,9,4,65,-1,88,9,
        124,14,164,35,129,42,76,29,42,11,26,19,21,13,-8,13,-38,23,-77,26);
      for (const [x2,y2,h] of [[41,0,24],[53,1,41],[68,2,31],[90,9,45],[109,15,31],[125,22,33],
        [-59,8,19],[-73,13,24],[-88,28,18]]) fir(b,x2,y2,h);
      box("#f9ddb3",-35,-18,29,16);
      poly("#db5b43",-39,-18,-31,-27,-9,-27,-5,-18);
      box("#286283",-28,-13,6,11);
      // A red-striped watchtower.
      poly("#fff8cc",-18,0,-10,-65,10,-65,18,0);
      poly("#ec6346",-13,-42,13,-42,16,-23,-16,-23);
      poly("#3a719b55",-18,0,-10,-65,0,-65,0,-24,-5,-9,-4,0);
      box("#325d75",-14,-67,28,5);
      box("#325d75",-9,-82,18,15);
      box("#ffca63",-6,-79,12,10);
      box("#fffbe0",-2,-79,6,8);
      line("#305e73",2,0,-97,0,-82);
      poly("#df6249",-13,-82,0,-94,13,-82);
      box("#2f5d76",-4,-14,7,14);
      box("#2f5d76",-3,-53,5,7);
      line("#325d75",1.6,-14,-66,-14,-73,14,-73,14,-66);
      // A small windsock streamed towards the left.
      line("#315f71",2,35,0,35,-44);
      disk("#f6ba69",35,-44,2.6);
      c.save(); c.translate(35,-40); c.rotate(.08*Math.sin(5*t));
      poly("#ec614a",0,-4,0,4,-25,9,-33,8,-33,4,-26,3);
      poly(ivory,-8,-2,-8,6,-13,7,-13,0);
      poly(ivory,-21,2,-21,8,-25,9,-25,3);
      c.restore();
    });
  }
  function nearClouds(b) {
    b.box(b.wash(98,220,[0,"#fff8dc00"],[1,"#91cdd7"]),0,98,2060,130);
    for (const a of [[28,54,1.22],[286,137,1.04],[495,123,.92],[705,180,1.17],
      [924,161,.81],[1141,126,1.1],[1394,72,1.27],[1660,101,.87],[1859,97,1.14],[2088,54,1.22]]) {
      billow(b,...a,false,a[0]%2===1);
    }
  }
  function drawHorizon(ctx,seconds,lowMotion) {
    const t=lowMotion || !Number.isFinite(seconds) ? 0 : seconds;
    const b=paint(ctx);
    const {c, poly}=b;
    const wrap=(x,period)=>((x%period)+period)%period;
    function strip(id, w, y, dx, fn, opacity) {
      const offset = -wrap(dx,w);
      c.save();
      c.globalAlpha=opacity;
      sheet(b,id,w,720-y,offset,y,fn);
      if (offset+w<1281) sheet(b,id,w,720-y,offset+w-.5,y,fn);
      c.restore();
    }
    c.save();
    try {
      c.globalCompositeOperation="source-over";
      c.globalAlpha=1;
      sheet(b,"light",1280,720,0,0,light);
      for (const [x,y,s,a] of [[-20,120,1.9,.55],[346,124,.86,.74],[596,49,.8,.49],
        [830,220,1.16,.62],[1162,173,1.63,.82],[1241,159,.94,.55],[1475,71,1.6,.77]]) {
        wisp(b,wrap(x+270-17*t,1830)-270,y,s,a);
      }
      strip("peaks",2560,222,9*t,backbone,.72);
      for (const [x,y,s,a] of [[93,354,1.75,.49],[231,390,1.03,.45],[475,297,.62,.42],
        [851,389,1.78,.55],[1136,339,.82,.64],[1384,288,1.08,.58]]) {
        wisp(b,wrap(x+290-26*t,1880)-290,y,s,a);
      }
      for (const [x,y,s] of [[247,189,.8],[288,200,.43],[1240,233,.5],[1675,209,.62]]) {
        balloon(b,wrap(x+56-20*t,1880)-56,y+5*Math.sin(.7*t+x),s);
      }
      for (let i=0;i<5;i++) {
        const x=wrap(740+35*i-37*t,1920)-27;
        const y=121+8*Math.abs(i-2)+5*Math.sin(t*.9+i);
        const h=4+2*Math.cos(t*2+i);
        poly("#ffffffbf",x-11,y-h,x-3,y-4,x,y-1,x+5,y-h,x+10,y-h-1,x+5,y-2,x,y+2,x-4,y-2);
      }
      strip("sea",2400,404,36*t,sea,.94);
      windFarm(b,wrap(1789+360-45*t,2650)-360,t);
      const ledge=wrap(1122+250-61*t,2310)-250;
      beacon(b,ledge,599,.92,t);
      strip("banks",2060,520,95*t,nearClouds,1);
    } finally { c.restore(); }
  }
  window.drawHorizon=drawHorizon;
}());
