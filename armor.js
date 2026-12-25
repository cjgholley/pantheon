// Armour: a second bar that goes first. While it lasts, health is safe. Once it is gone every blow costs more.
// Each suit is drawn from the hero's own culture, and comes off the body a piece at a time.
const RAW=1.3,PLATE={Striker:300,Titan:350,Caster:270,Trickster:260,Arbiter:300,Special:360};
const armFrac=f=>f.armMax?f.arm/f.armMax:0;
const CHIPS=[.75,.5,.25,0]; // arm bands, the kilt's woven detail, the shoulder cap, then the belt
function wound(d,v,min=0){if(d.arm>0){const was=armFrac(d),q=Math.min(d.arm,v);d.arm-=q;v-=q;if(d.arm<.5)d.arm=0;const now=armFrac(d);
  for(let i=0;i<CHIPS.length;i++)if(was>CHIPS[i]&&now<=CHIPS[i])chip(d,i===CHIPS.length-1)}
 if(v>0)d.hp=Math.max(min,d.hp-v*RAW)}
function chip(d,all){const S0=SUITS[d.base.id]||{},cols=[S0.m||'#c98a3a',S0.trim||GOLD,INK];for(let i=0;i<(all?26:8);i++){const a=rnd(TAU),v=rnd(4,all?16:10);add({k:'shard',x:d.x+rnd(-14,14),y:d.y-rnd(30,100),vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,g:.5,life:rnd(26,48),r:rnd(5,all?15:10),a,c:cols[i%3]})}
 sfx(all?'break':'block');if(all){fx.ring(d.x,d.y-70,S0.trim||GOLD,260);fx.ring(d.x,d.y-70,'#fff',150);shake(14);stop(6)}}

// ---------- drawing ----------
// The body stays a bare stick figure. Culture shows in the hat (see GEAR) and in a war kilt with a metal belt; a shoulder cap and arm bands match the belt.
// Fuller suits are saved in armor-breastplates.js and armor-detailed.js.
const RIM='#ffeee6',LINE='#3a200c';
// m: belt metal, and the colour of the armour bar; c: cloth; t: trim; k: how the kilt is made; l: length; b: the belt's one ornament
const SUITS={
 ramesses:{m:'#ffc83d',c:'#fff6e4',t:'#e0a530',k:'pleat',l:20,b:'#2456a8'},
 gilgamesh:{m:'#c8823c',c:'#f0e2c4',t:'#c9b48a',k:'fleece',l:22,b:'#3f7bff'},
 tukulti:{m:'#c08238',c:'#8a2a5a',t:'#ffd98a',k:'fringe',l:25,b:'#ffe9a0'},
 hupasiya:{m:'#c08a54',c:'#e8d4b4',t:'#a02a4a',k:'fringe',l:17,b:'#a02a4a'},
 hammurabi:{m:'#d0a04c',c:'#e4f0dc',t:'#2f8a64',k:'fringe',l:24,b:'#2f8a64'},
 baal:{m:'#ffcf4a',c:'#5a78e0',t:'#ffe9a0',k:'pleat',l:19,b:'#fff',glow:'#9fb4ff'},
 fionn:{m:'#e0b040',c:'#c8781c',t:'#ffe08a',k:'plaid',l:20,b:'#4f9a5a'},
 aeneas:{m:'#c07a34',c:'#a83a2c',t:'#ffd98a',k:'strips',l:18,b:'#ffd98a'},
 beowulf:{m:'#d6a544',c:'#2f7a4a',t:'#ffd86a',k:'hem',l:21,b:'#c8321c'},
 odysseus:{m:'#c07a34',c:'#f0e6cc',t:'#2fb0a0',k:'wave',l:19,b:'#fff0d0'},
 theseus:{m:'#4ab8d8',c:'#3a6ad0',t:'#fff3d8',k:'petal',l:18,b:'#fff3d8'},
 aurelian:{m:'#d08a34',c:'#a82a1c',t:'#ffe08a',k:'strips',l:20,b:'#ffe08a'},
 perseus:{m:'#cf8638',c:'#3a6ab0',t:'#ffd07a',k:'pleat',l:18,b:'#ffd07a'},
 nezha:{m:'#e88a48',c:'#fff0d8',t:'#ff3b3b',k:'petal',l:17,b:'#ff3b3b'},
 draupadi:{m:'#ffc83d',c:'#b8305a',t:'#ffd35c',k:'petal',l:26,b:'#e0402a'},
 ram:{m:'#ffc83d',c:'#f0b83c',t:'#c0501c',k:'pleat',l:23,b:'#2a7a5a'},
 huangdi:{m:'#9a9a50',c:'#e8b83c',t:'#7a2a1c',k:'hem',l:25,b:'#7fe0b0'},
 redhorn:{m:'#d0703c',c:'#b88a5a',t:'#fff3e0',k:'fringe',l:17,b:'#fff3e0'},
 manco:{m:'#ffc83d',c:'#fff6e4',t:'#c4321c',k:'check',l:20,b:'#c4321c'},
 sedna:{m:'#efe4cc',c:'#6a7a8a',t:'#f4ead4',k:'fringe',l:18,b:'#8fc8d8'},
 seapeoples:{m:'#c8783c',c:'#e8dcc0',t:'#2f7a8a',k:'strips',l:19,b:'#ffe2b0'},
 hunahpu:{m:'#2fae7a',c:'#d8a840',t:'#3a2414',k:'spots',l:19,b:'#7fe0b0'},
};
for(const i in SUITS)SUITS[i].trim=SUITS[i].t;
// each weave draws inside the kilt; w is the sway, l the length
const WEAVE={
 pleat(g,K,w,l){g.lineWidth=1.5;g.beginPath();for(let i=-3;i<=3;i++){g.moveTo(i*2.2,0);g.lineTo(i*3.9+w,l)}g.stroke()},
 strips(g,K,w,l){g.lineWidth=2.6;g.beginPath();for(let i=-2;i<=2;i++){g.moveTo(i*3.6,0);g.lineTo(i*5.6+w,l)}g.stroke()},
 fringe(g,K,w,l){g.fillRect(-20,l-8,40,2.6);g.lineWidth=1.8;g.beginPath();for(let x=-14;x<=14;x+=4){g.moveTo(x+w,l-6);g.lineTo(x+w,l+2)}g.stroke()},
 fleece(g,K,w,l){for(let r=0,y=2;y<l+2;y+=7,r++)for(let x=-15+(r%2)*3;x<16;x+=6){g.beginPath();g.moveTo(x-2.7+w*y/l,y);g.lineTo(x+2.7+w*y/l,y);g.lineTo(x+w*y/l,y+6);g.fill()}},
 plaid(g,K,w,l){g.lineWidth=1.5;g.beginPath();for(const x of[-6,0,6]){g.moveTo(x*.8,0);g.lineTo(x*1.4+w,l)}for(const y of[6,13]){g.moveTo(-20,y);g.lineTo(20,y)}g.stroke()},
 wave(g,K,w,l){g.lineWidth=2.2;g.beginPath();for(let x=-16;x<=16;x+=2)g.lineTo(x+w,l*.6+Math.sin(x*.8)*2.2);g.stroke()},
 petal(g,K,w,l){g.lineWidth=2.2;g.beginPath();for(const x of[-9,0,9]){g.moveTo(x-4.5+w,l-9);g.quadraticCurveTo(x+w,l+3,x+4.5+w,l-9)}g.stroke()},
 hide(g,K,w,l){g.lineWidth=2;g.beginPath();for(const[x,y]of[[-5,6],[3,4],[-1,12],[6,12]]){g.moveTo(x+w*.5,y);g.lineTo(x-1+w*.5,y+4)}g.stroke()},
 check(g,K,w,l){for(let r=0;r<2;r++)for(let q=-3;q<4;q++)if((r+q)&1)g.fillRect(q*5+w-2.5,l-11+r*5,5,5)},
 spots(g,K,w,l){for(const[x,y]of[[-6,5],[1,3],[6,8],[-3,11],[4,14],[-8,14]]){g.beginPath();g.arc(x+w*.6,y,1.7,0,TAU);g.fill()}},
 hem(){}};
const armBand=(g,a,b,c,s)=>{g.lineCap='butt';for(const[u,v,w,C]of[[.3,.76,14,RIM],[.37,.69,9.6,c]]){g.strokeStyle=C;g.lineWidth=w*s;g.beginPath();g.moveTo(lerp(a.x,b.x,u),lerp(a.y,b.y,u));g.lineTo(lerp(a.x,b.x,v),lerp(a.y,b.y,v));g.stroke()}g.lineCap='round'};
function hipFrame(g,f,k,fn){const s=f.def.size,a=Math.atan2(k.neck.x-k.hip.x,-(k.neck.y-k.hip.y));g.save();g.translate(k.hip.x,k.hip.y);g.rotate(a);g.scale(f.f*s,s);g.lineJoin=g.lineCap='round';fn();g.restore()}
function plates(g,f,k){const K=SUITS[f.base?.id];if(!K||f.armMax===undefined)return;const p=armFrac(f),l=K.l,s=f.def.size,hot=f.flash>2&&p>0,metal=hot?'#fff':K.m;g.save();
 if(p>CHIPS[0]){armBand(g,k.eb,k.hb,metal,s);armBand(g,k.ef,k.hf,metal,s)}
 hipFrame(g,f,k,()=>{const w=Math.sin(G.tick*.17)*1.8-clamp(f.vx*f.f,-8,8)*.7,W=7.5+l*.26,path=()=>{g.beginPath();g.moveTo(-6.5,-6);g.lineTo(6.5,-6);g.lineTo(W+w,l);g.quadraticCurveTo(w,l+2.5,-W+w,l);g.closePath()};
  path();g.strokeStyle=RIM;g.lineWidth=5;g.stroke();g.fillStyle=K.c;g.fill();g.save();path();g.clip();g.strokeStyle=g.fillStyle=K.t;
  // the woven detail goes at half armour, leaving plain cloth and a torn hem
  if(p>CHIPS[1]){WEAVE[K.k](g,K,w,l);if(K.k!=='fringe')g.fillRect(-24,l-2.6,48,6)}
  g.restore();
  if(p<=CHIPS[1]){g.fillStyle=RIM;for(const x of[-4,5]){poly(g,[[x-2+w,l+3],[x+w,l-5],[x+2+w,l+3]]);g.fill()}}
  // the metal belt is the last of it to break
  if(p>0){if(K.glow)glow(g,0,-6,30,K.glow,.4+(1-p)*.5);g.fillStyle=RIM;g.beginPath();g.roundRect(-10.5,-10.5,21,10.5,4);g.fill();g.fillStyle=hot?'#fff':K.m;g.beginPath();g.roundRect(-8.5,-8.5,17,6.6,2.4);g.fill();if(!hot){g.fillStyle=K.b;g.beginPath();g.arc(3.5,-5.2,2.5,0,TAU);g.fill();
   if(p<.25){g.strokeStyle=LINE;g.lineWidth=1.6;g.beginPath();g.moveTo(-5,-8.5);g.lineTo(-3,-5.5);g.lineTo(-5,-2);g.stroke()}}}});
 if(K.glow&&p>0&&p<.5&&G.tick%6<3)zig(g,k.hip.x-12,k.hip.y-6,k.hip.x+rnd(-24,24),k.hip.y+rnd(-20,24),2.5,K.glow,8);
 if(p>CHIPS[2]){g.save();g.translate(k.sh.x,k.sh.y);g.rotate(-Math.atan2(k.ef.x-k.sh.x,k.ef.y-k.sh.y));g.scale(s,s);const cap=()=>{g.beginPath();g.moveTo(-7,6);g.quadraticCurveTo(-8,-7.5,0,-7.5);g.quadraticCurveTo(8,-7.5,7,6);g.closePath()};cap();g.strokeStyle=RIM;g.lineWidth=4.5;g.lineJoin='round';g.stroke();g.fillStyle=metal;g.fill();if(!hot){g.fillStyle=K.b;g.beginPath();g.arc(0,.5,2.4,0,TAU);g.fill()}g.restore()}
 g.restore();g.globalAlpha=1}
// the armour bar sits on top of the health bar, cut into plates, in the colour of the hero's own material
function armorBar(f,bw,bar){const S0=SUITS[f.base.id]||{},p=armFrac(f),w=bw-4;bar(16,3,bw+8,16,1,'#17110f');bar(20,6,w,9,1,'#3a2a24');bar(20,6,w,9,(f.armLag||0)/(f.armMax||1),'#fff');bar(20,6,w,9,p,S0.m||'#c98a3a');if(p>0){ctx.globalAlpha=.45;bar(20,6,w,3,p,'#fff');ctx.globalAlpha=1}ctx.fillStyle='#17110f';for(let i=1;i<10;i++)ctx.fillRect(20+w*i/10,6,2.5,9)}
