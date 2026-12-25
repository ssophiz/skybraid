/* SKYBRAID pilots. All coordinates, emblems and animation are drawn here.
   The local origin is the flight marker. Positive X points at the spinner. */
(function (root) {
  "use strict";
  const ink = "#102543", edge = "#fffef2", sun = "#ffd355";
  const paint = [
    { high: "#62f1ff", base: "#0099dc", shade: "#1453ad", dark: "#1b3d77",
      paper: "#fcfffb", fold: "#acdbee", scarf: "#ffbc23", knot: "#f56b27",
      fur: "#fffbf0", cheek: "#ffd1bd", ear: "#ff9e8d", lens: "#075087" },
    { high: "#ffae42", base: "#ff5629", shade: "#c32c27", dark: "#892037",
      paper: "#fff6cf", fold: "#f1b677", scarf: "#38f0d2", knot: "#00aac1",
      fur: "#f38237", cheek: "#ffba6a", ear: "#683348", lens: "#65416c" }
  ];

  root.drawGlider = function drawGlider(c, x, y, angle, scale, side, t, glow) {
    const panda = side === 1;
    const p = paint[panda ? 1 : 0];
    const tick = t + (panda ? 1.7 : 0);
    const stripe = glow ? "#ffe55c" : p.paper;
    const halo = glow ? "#fff59b" : edge;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    c.lineCap = "round";
    c.lineJoin = "round";

    // Each segment following the anchor is a line, a quadratic or a cubic.
    function finish(fill, width, stroke) {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (width) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
    }
    function path(a, fill, width = 0, stroke = ink) {
      c.beginPath();
      c.moveTo(a[0][0], a[0][1]);
      for (let i = 1; i < a.length; i++) {
        const v = a[i];
        if (v.length === 2) c.lineTo(v[0], v[1]);
        else if (v.length === 4) c.quadraticCurveTo(v[0],v[1],v[2],v[3]);
        else c.bezierCurveTo(v[0],v[1],v[2],v[3],v[4],v[5]);
      }
      if (fill) c.closePath();
      finish(fill, width, stroke);
    }
    function oval(u, v, a, b, fill, width = 0, stroke = ink, rot = 0) {
      c.beginPath(); c.ellipse(u, v, a, b, rot, 0, Math.PI*2);
      finish(fill, width, stroke);
    }
    function line(a, w, color = ink) { path(a, null, w, color); }
    function sparkle(u,v,r,color) {
      path([[u,v-r],[u+.27*r,v-.24*r],[u+.95*r,v],[u+.27*r,v+.24*r],
            [u,v+r],[u-.27*r,v+.24*r],[u-.95*r,v],[u-.27*r,v-.24*r]], color);
    }
    function rim(shape, w = 5.7) {
      path(shape, halo, glow ? w+2 : w, halo);
    }
    const fin = [[-69,2],[-76,-18],[-77,-22,-73,-22],[-63,-22],
      [-59,-22,-56,-18],[-38,1]];
    const body = [[-73,0],[-51,0,-29,-5,-11,-7],[22,-13,47,-11,55,-6],
      [61,-2,62,14,54,19],[45,27,14,27,-15,20],[-47,12,-69,6,-73,4],
      [-76,2,-73,0]];
    const wing = [[-3,9],[28,11],[35,12,31,17],[2,39],[-2,42,-9,42],
      [-32,42],[-37,42,-34,38],[-13,13],[-10,9,-3,9]];
    const tail = [[-73,2],[-53,3],[-64,11],[-76,11],[-77,10,-73,2]];
    const cowl = [[45,-8],[54,-8,58,-5],[65,3,60,16,55,20],
      [50,24,43,23],[49,8,45,-8]];
    // A silhouette keyline keeps the craft visible even against dark peaks.
    rim(fin); rim(body); rim(tail); rim(wing); rim(cowl);
    path(fin,p.base,3.1);
    path([[-74,-20],[-62,-20],[-60,-19,-58,-17],[-73,-17]],p.high);
    path([[-68,-1],[-72,-13],[-56,-13],[-44,-2]],p.shade);
    path([[-71,-11],[-57,-15],[-53,-11],[-70,-6]],stripe);
    path([[-69,-4],[-50,-9],[-47,-6],[-68,-1]],p.base);

    // Trailing scarf has a different free end on each aeroplane.
    const flap = Math.sin(tick*13)*2.2;
    const scarf = [[-10,-5],[-25,-21,-35,-7+flap,-51,-14-flap*.55],
      [-46,-7-flap*.6],[-50,-5-flap*.6],[-34,1+flap,-28,-12,-14,3]];
    path(scarf,p.scarf,2.2);
    line([[-43,-9-flap*.5],[-33,-6+flap,-26,-13,-19,-8]],1.8,p.knot);

    // Fuselage. The pilot leans over its top edge.
    path(body,p.base,3.4);
    path([[-65,2],[-35,0,-20,-5,-14,-5],[-8,4,14,4,23,-7],
          [32,-10,46,-7],[42,0],[8,8,-32,6,-65,2]],p.high);
    path([[-67,3],[-34,8,11,15,50,4],[49,18],[35,30,-12,17,-67,3]],p.shade);
    path([[-62,4],[-31,6,18,10,47,-2],[47,6],[25,15,-31,11,-62,4]],stripe);
    path([[-15,19],[11,22,34,22,47,15],[43,22],[15,27,-15,19]],p.dark);
    line([[-64,0],[-42,-1,-19,-4]],1.5,p.paper);
    path([[-18,-6],[-1,-2,11,-1,23,-9],[21,3,-13,5,-18,-6]],p.dark,1.5);

    // Turn the head a fraction into the wind. The goggles, ears and chin
    // share a single moving frame so the face stays intact during a bank.
    c.save();
    c.translate(0,Math.sin(tick*4)*.65);
    c.rotate(.025*Math.sin(tick*3.3));
    if (panda) {
      const left=[[-18,-22],[-24,-27,-24,-40,-17,-39],[-10,-39,-4,-31],[-7,-24]];
      const right=[[3,-28],[11,-39,17,-37],[22,-35,17,-22]];
      rim(left,4.2); rim(right,4.2);
      path(left,p.paper,2.8); path(right,p.paper,2.8);
      path([[-18,-26],[-22,-37,-17,-35],[-10,-32],[-8,-27]],p.ear);
      path([[7,-28],[15,-37,16,-32],[15,-26]],p.ear);
    } else {
      const longEar=[[-11,-24],[-20,-27,-37,-34,-34,-39],
        [-31,-44,-12,-36,-6,-28]];
      const shortEar=[[-8,-26],[-17,-34,-19,-41,-14,-41],
        [-8,-42,-1,-35,1,-28]];
      rim(longEar,4.4); rim(shortEar,4.4);
      path(longEar,p.fur,2.6); path(shortEar,p.fur,2.6);
      line([[-29,-38],[-22,-36,-14,-31]],2.9,p.ear);
      line([[-13,-38],[-9,-36,-5,-30]],2.8,p.ear);
    }
    const head=[[-18,-10],[-25,-32,-7,-37,5,-34],[16,-32,21,-24,20,-15],
      [28,-9,20,0,7,1],[-5,3,-17,-1,-18,-10]];
    rim(head,4.3);
    path(head,p.fur,2.9);
    // Padded flight cap, enamel stripe and hinged brass ear cup.
    path([[-18,-9],[-25,-31,-8,-36,5,-33],[13,-32,17,-27,17,-25],
      [7,-28,-3,-24,-7,-17],[-10,-12,-11,-6,-18,-9]],p.shade,2.2);
    path([[-18,-22],[-16,-30,-3,-36,8,-31],[-6,-30,-10,-24,-12,-20]],p.high);
    line([[-9,-31],[-15,-27,-15,-21]],2.4,p.paper);
    if (panda) {
      path([[-10,-15],[-5,-23,4,-21,7,-13],[10,-19,15,-20,19,-16],
        [17,-11,14,-8,8,-8],[0,-4,-8,-9,-10,-15]],"#8b3934");
      path([[-9,-13],[-3,-11,1,-11,5,-14],[9,-15,13,-12,17,-14],
        [23,-13,24,-6,15,-3],[4,2,-9,-3,-9,-13]],p.paper);
    }
    line([[-20,-19],[-6,-22]],5.8);
    line([[-18,-19],[-7,-21]],2.4,sun);
    oval(-14,-12,6.7,7.4,p.base,2.3);
    oval(-14,-12,3.7,4.1,sun,1.35);
    line([[-15.5,-12],[-13.5,-14]],1.2,edge);
    // Clear blue goggles with two deliberately chunky catchlights.
    for (const [u,v,a,b] of [[.5,-20.1,7.9,6.9],[15.4,-20.9,6.5,6.3]]) {
      oval(u,v,a+1,b+1,sun,1.85,ink,-.14);
      oval(u+.4,v+.2,a-.9,b-.9,p.lens,1.25,ink,-.14);
      oval(u+1.3,v+1.2,a*.56,b*.63,ink);
      oval(u+2.8,v-1.6,2.3,2.65,edge);
      line([[u-a*.58,v+1],[u-a*.4,v+3.6,u-.5,v+3.8]],1.5,p.high);
    }
    oval(-2,-8.6,3.6,1.7,panda?"#ff9b6e":p.cheek);
    oval(11.9,-10.1,2.55,1.7,ink);
    line([[11.9,-9],[10.1,-5,6.7,-7]],1.5);
    line([[11.9,-9],[12.6,-6.7,15,-7.4]],1.4);
    path([[-15,-5],[-4,-2,9,0,16,-3],[15,2,11,2],[-11,2],[-15,1]],p.scarf,1.8);
    oval(-13,-3,5,3.7,p.knot,1.7);
    c.restore();

    // Cockpit lip and two paws resting on the rim.
    line([[-18,-5],[-13,2,13,5,22,-7]],3.5,ink);
    line([[-17,-5],[-11,2,11,4,20,-5]],1.45,p.paper);
    oval(-6,0,4.7,3.5,panda?p.ear:p.fur,1.8);
    oval(12,-.7,4.3,3.4,panda?p.ear:p.fur,1.8);
    path([[20,-5],[22,-19,27,-18],[31,-17,35,-11,35,-7],[28,-7,20,-5]],
      "#8fecff",2.25);
    line([[25,-14],[28,-14,30,-11]],1.9,edge);
    for(let i=0;i<3;i++) line([[35+i*4.1,8-i],[33+i*4.1,13-i]],2.1,ink);
    path(tail,p.shade,2.5);
    path([[-72,3],[-58,4],[-64,7],[-74,7]],stripe);
    // Foreshortened swept wing, with a two-tone trailing edge and insignia.
    path(wing,p.base,3);
    path([[-3,11],[26,12],[13,19],[-19,26],[-10,14]],p.high);
    path([[-30,36],[27,18],[1,38],[-6,40],[-32,40]],p.shade);
    path([[-22,26],[18,24],[8,32],[-29,34]],stripe);
    line([[-31,38],[-10,14,-5,12]],1.7,p.paper);
    oval(1,23,9.1,6.7,p.paper,1.65,ink,-.25);
    oval(1,23,6.7,4.65,p.shade,0,ink,-.25);
    sparkle(1,23,5.1,sun);

    // Propeller is an ellipse projected almost edge-on. Keep the hub fixed.
    path(cowl,p.paper,2.8);
    path([[45,21],[49,13,48,9],[59,5],[60,15,54,19],[50,22,45,21]],p.fold);
    path([[55,-5],[67,-4,66,15,56,18],[61,6,55,-5]],p.dark,2.2);
    oval(52,-1,1.6,1.6,ink);
    oval(52,16,1.6,1.6,ink);
    oval(68,6,6.6,27,"rgba(255,255,255,0.28)",1.1,"rgba(255,255,255,.83)",-.015);
    for (let i=0;i<2;i++) {
      const phase = tick*19+i*Math.PI;
      const dx = 4.8*Math.sin(phase), dy = 25*Math.cos(phase);
      if (Math.abs(dy)<3) continue;
      const tip=[68+dx,6+dy];
      line([[68,6],tip],4.7);
      line([[68+dx*.78,6+dy*.78],tip],2.9,sun);
    }
    path([[62,-1],[69,-3,77,3,78,6],[77,10,67,14,62,12],[65,6,62,-1]],sun,2.5);
    path([[65,10],[71,10,76,6],[73,11,65,11]],p.knot);
    line([[66,1],[69,1,72,3]],1.45,edge);
    if (glow) {
      sparkle(-56,-11,4.9,"#fff89e");
      sparkle(31,-17,5.5,"#fff89e");
      sparkle(18,35,5.1,"#fff89e");
    }
    c.restore();
  };
})(window);
