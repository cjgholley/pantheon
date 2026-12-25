// Everything new in this build: the giant god around an awakened hero, hero looks and weapons,
// new gods, new ultimates and new arenas.

// ---------- the giant around the hero ----------
const GIANT_SCALE=.46,GW=720,GH=530,GR=.48; // world scale, canvas size, canvas pixels per god unit
function stepGiant(f){const on=f.awake>0&&f.st!=='cine';let q=f.giant;if(!q){if(!on)return;q=f.giant={k:0,rise:0,fade:1,f:[60,120],b:[-40,-10],pole:0}}
 q.k=clamp(q.k+(on?.035:-.06),0,1);if(q.k<=0){f.giant=null;return}q.rise=1-Math.pow(1-q.k,3);q.god=f.def.isGod?f.def.god:q.god;
 const p=f.pose;for(const[a,i]of[[q.f,1],[q.b,3]]){a[0]+=(p[i]/D-a[0])*.5;a[1]+=(p[i+1]/D-a[1])*.5}
 q.pole+=(Math.PI-q.f[1]*D-.45-q.pole)*.5;q.lean=lerp(q.lean||0,clamp(p[0],-.5,.7)*.35,.3)}
function drawGiant(g,f){const q=f.giant;if(!q||f.hide||f.st==='cine'||!q.god)return;const cv2=f.gcv??=layer(GW,GH,()=>{}),h=cv2.getContext('2d');
 // the figure is redrawn every third tick, its position every frame
 if(f.gtick===undefined||G.tick-f.gtick>2||G.tick<f.gtick||f.ggod!==q.god){f.gtick=G.tick;f.ggod=q.god;h.setTransform(1,0,0,1,0,0);h.clearRect(0,0,GW,GH);h.setTransform(GR,0,0,GR,GW/2,GH-46);
 drawGod(h,{x:285*f.f,s:f.f,t:G.tick/60,god:q,small:1,a:{def:{god:q.god}}})}
 const s=GIANT_SCALE/GR,x=f.x-f.f*14,y=f.y+6,blink=f.awake<200&&f.awake%24<8?.45:1;
 glow(g,x,y-120,210*q.k,GODS[q.god].col,.35*q.k);g.save();g.translate(x,y);g.rotate((q.lean||0)*f.f);g.globalAlpha=(f.hid>0?.12:.7+.05*Math.sin(G.tick*.05))*q.k*blink;g.drawImage(cv2,-GW/2*s,-(GH-46)*s,GW*s,GH*s);g.restore();g.globalAlpha=1}

// ---------- hero looks ----------
// each draws in head space: head at 0,0 with radius 12, facing right; o is the outline pass, sh fills a shape
const loose2=f=>f.awake>0;
const GEAR={
 // braided until she awakens, then her hair comes loose
 draupadi(g,f,o,col,sh,A){if(loose2(f)){const w=Math.sin(G.tick*.2)*5;sh('#17110f',()=>{g.moveTo(8,-11);g.quadraticCurveTo(-14,-24,-22,-2);g.quadraticCurveTo(-30,16,-50,20+w);g.quadraticCurveTo(-40,30,-52,42-w);g.quadraticCurveTo(-22,44,-10,12)})}
  else{sh('#17110f',()=>{g.moveTo(8,-11);g.quadraticCurveTo(-10,-20,-16,-4);g.quadraticCurveTo(-16,6,-9,8)});sh('#17110f',()=>{for(let i=0;i<5;i++){g.moveTo(-10-i*2.4,4+i*8);g.ellipse(-15-i*2.4,4+i*8,5.4-i*.5,5,0,0,TAU)}});if(!o)sh(GOLD,()=>g.rect(-29,37,7,4))}
  sh(GOLD,()=>{g.moveTo(-10,-10);g.quadraticCurveTo(2,-17,12,-8);g.lineTo(11,-5);g.quadraticCurveTo(2,-12,-9,-6)});if(!o){sh(A,()=>g.arc(8,-5,2,0,TAU));g.strokeStyle=GOLD;g.lineWidth=2.4;g.beginPath();g.arc(-6,7,4,0,TAU);g.stroke();g.lineWidth=0}},
 // fair hair to the shoulder, a warrior's braid, a gold band and a torc
 fionn(g,f,o,col,sh,A){const w=Math.sin(G.tick*.16)*3;sh('#f3dc8c',()=>{g.moveTo(10,-10);g.quadraticCurveTo(-6,-22,-16,-6);g.quadraticCurveTo(-22,10,-30,20+w);g.quadraticCurveTo(-18,26,-7,14);g.quadraticCurveTo(-6,4,-3,-3)});sh('#d9b85a',()=>{for(let i=0;i<3;i++){g.moveTo(4-i,8+i*7);g.ellipse(-2-i*1.5,8+i*7,4-i*.5,4.4,0,0,TAU)}});sh(GOLD,()=>{g.moveTo(-13,-7);g.quadraticCurveTo(0,-13,12,-6);g.lineTo(12,-2.6);g.quadraticCurveTo(0,-9,-13,-3)});if(!o){g.strokeStyle=GOLD;g.lineWidth=4;g.beginPath();g.arc(-1,14,8,.3,2.7);g.stroke();g.lineWidth=0}},
 // boar-crested bronze helmet and a fair beard
 beowulf(g,f,o,col,sh,A){sh('#e8c27a',()=>{g.moveTo(-2,4);g.quadraticCurveTo(13,2,14,7);g.quadraticCurveTo(13,19,5,25);g.quadraticCurveTo(-4,17,-2,4)});sh('#b9762c',()=>{g.moveTo(-15,2);g.quadraticCurveTo(-15,-18,0,-19);g.quadraticCurveTo(14,-18,14,-4);g.lineTo(5,-6);g.lineTo(3,8);g.lineTo(-5,12);g.quadraticCurveTo(-12,8,-15,2)});
  sh(GOLD,()=>{g.moveTo(-14,-14);g.quadraticCurveTo(-10,-31,2,-29);g.lineTo(10,-31);g.lineTo(18,-22);g.lineTo(11,-19);g.quadraticCurveTo(0,-22,-14,-14)});if(!o){sh(INK,()=>g.arc(9,-26,1.8,0,TAU));sh('#fff',()=>{g.moveTo(13,-21);g.lineTo(16,-29);g.lineTo(17,-21)})}},
 // rolled royal headband and a long curled beard
 gilgamesh(g,f,o,col,sh,A){sh('#17110f',()=>{g.moveTo(8,-11);g.quadraticCurveTo(-14,-18,-18,2);g.quadraticCurveTo(-20,14,-12,16);g.closePath();g.rect(-4,4,17,25)});if(!o)sh('#8fb0ff',()=>{for(const y of[10,16,22])g.rect(-2,y,13,1.7)});
  sh('#b9791a',()=>{g.moveTo(-13,-8);g.quadraticCurveTo(-10,-26,1,-26);g.quadraticCurveTo(12,-25,12,-8)});sh(GOLD,()=>{g.moveTo(-15,-4);g.quadraticCurveTo(0,-14,14,-6);g.lineTo(14,-12);g.quadraticCurveTo(0,-20,-15,-11)})},
 // the long red braid that names him, a feather, and copper ear ornaments
 redhorn(g,f,o,col,sh,A){const w=Math.sin(G.tick*.15)*4;sh('#c8321c',()=>{g.moveTo(-6,-11);g.quadraticCurveTo(-26,-12,-34,8+w);g.quadraticCurveTo(-42,26,-58,34+w);g.quadraticCurveTo(-34,38,-26,20);g.quadraticCurveTo(-20,2,-8,-3)});sh('#17110f',()=>{g.moveTo(9,-10);g.quadraticCurveTo(-2,-17,-13,-7);g.lineTo(-12,2);g.quadraticCurveTo(-2,-8,9,-7)});
  sh('#fff',()=>{g.moveTo(-6,-13);g.quadraticCurveTo(-22,-28,-18,-46);g.quadraticCurveTo(-6,-34,-2,-14)});sh('#d98a3a',()=>g.arc(-5,5,5.4,0,TAU));if(!o)sh('#7a3a14',()=>{g.rect(-7,3,1.6,1.6);g.rect(-4.6,3,1.6,1.6);g.rect(-7,6.4,4,1.2)});if(!o)sh('#fff',()=>g.rect(2,3,10,2.4))},
 // winged cap
 perseus(g,f,o,col,sh,A){sh('#7a3a1c',()=>{g.moveTo(4,-10);g.quadraticCurveTo(-16,-14,-16,6);g.quadraticCurveTo(-10,12,-7,4)});sh('#b9762c',()=>{g.moveTo(-15,-3);g.quadraticCurveTo(-12,-21,0,-22);g.quadraticCurveTo(12,-20,17,-5);g.quadraticCurveTo(0,-11,-15,-3)});for(const y of[0,7])sh('#fff',()=>{g.moveTo(-4,-10+y*.4);g.quadraticCurveTo(-22,-18+y,-33,-30+y*1.4);g.quadraticCurveTo(-28,-12+y,-10,-4+y*.4)})},
 // the double crown and a false beard
 hatshepsut(g,f,o,col,sh,A){sh('#e0402a',()=>{g.moveTo(-14,-3);g.lineTo(-17,-32);g.lineTo(-10,-32);g.lineTo(-7,-17);g.lineTo(13,-15);g.lineTo(13,-5);g.quadraticCurveTo(0,-9,-14,-3)});sh('#fff',()=>{g.moveTo(-8,-15);g.quadraticCurveTo(-9,-34,0,-42);g.arc(1,-43,4,Math.PI,0);g.quadraticCurveTo(12,-30,12,-15)});sh(GOLD,()=>{g.moveTo(11,-9);g.quadraticCurveTo(20,-14,16,-24);g.lineTo(13,-15)});sh('#2456a8',()=>{g.moveTo(6,11);g.lineTo(11,10);g.lineTo(13,25);g.lineTo(8,24)});if(!o)sh(GOLD,()=>{for(const y of[14,18])g.rect(7,y,6,1.6)});if(!o){g.strokeStyle=A;g.lineWidth=2;g.beginPath();g.moveTo(2,-1);g.lineTo(-5,1);g.stroke();g.lineWidth=0}},
};
// ---------- hero weapons ----------
Object.assign(REACH_TIP,{fianspear:52,chakrams:26,longsword:52,greataxe:46,warclub:44,harpoon:50,harpe:42,khopesh:42});
const ARMS={
 chakrams(g,f,k,at,ln,sh,rim,c){const out=G.shots.some(q=>q.owner.side===f.side&&q.ring);for(const[h,e,front]of[[k.hb,k.eb],[k.hf,k.ef,1]]){if(front&&out)continue;at(h,Math.atan2(h.y-e.y,h.x-e.x),()=>{g.translate(12,0);g.rotate(G.tick*.25);for(const[W,C]of rim?[[10,rim]]:[[5.5,'#fff'],[2,c]]){g.strokeStyle=C;g.lineWidth=W;g.beginPath();g.arc(0,0,13,0,TAU);g.stroke()}if(!rim)for(let i=0;i<4;i++){g.rotate(Math.PI/2);sh([[12,-3],[20,0],[12,4]],'#fff')}})}},
 longsword(g,f,k,at,ln,sh,rim,c){if(G.shots.some(q=>q.owner.side===f.side&&q.kind==='gsword'))return;at(k.hf,k.wa,()=>{sh([[4,-5],[46,-4],[56,0],[46,4],[4,5]],'#ffe6b8');if(!rim)ln(8,0,44,0,1.6,'#b9762c');ln(3,-9,3,9,5,GOLD);ln(-9,0,2,0,5,'#7a4a24')})},
 greataxe(g,f,k,at,ln,sh,rim,c){if(G.shots.some(q=>q.owner.side===f.side&&q.kind==='gaxe'))return;at(k.hf,k.wa,()=>{ln(-20,0,44,0,5,'#7a4a24');g.scale(1,f.f);sh([[26,-2],[18,-26],[34,-30],[50,-22],[42,-2]],GOLD);if(!rim)ln(20,-26,48,-22,2.6,'#fff');sh([[26,2],[30,14],[38,2]],GOLD)})},
 warclub(g,f,k,at,ln,sh,rim,c){at(k.hf,k.wa,()=>{g.scale(1,f.f);sh([[-14,-3],[20,-5],[40,-16],[50,-10],[46,2],[28,6],[-14,4]],'#6b3f22');if(!rim){g.fillStyle='#d98a3a';g.beginPath();g.arc(42,-8,6,0,TAU);g.fill()}sh([[38,-16],[46,-28],[48,-14]],'#fff')})},
 fianspear(g,f,k,at,ln,sh,rim,c){if(G.shots.some(q=>q.owner.side===f.side&&q.kind==='spear'&&q.t<14))return;at(k.hf,k.wa,()=>{ln(-48,0,32,0,4.4,'#7a4a24');sh([[28,0],[38,-9],[60,0],[38,9]],GOLD);if(!rim){ln(32,0,54,0,1.6,'#fff');ln(20,-4,20,4,4,c)}})},
 harpoon(g,f,k,at,ln,sh,rim,c){at(k.hf,k.wa,()=>{ln(-44,0,36,0,4,'#e8dcc4');sh([[30,-3],[56,0],[30,3],[22,10],[26,0],[22,-10]],'#fff');if(!rim)ln(-10,3,-30,14,2,c)})},
 harpe(g,f,k,at,ln,sh,rim,c){at(k.hf,k.wa,()=>{g.scale(1,f.f);sh([[3,-4],[38,-4],[46,0],[38,4],[3,4]],'#ffe6b8');g.beginPath();g.moveTo(28,-3);g.quadraticCurveTo(28,-20,44,-22);g.quadraticCurveTo(36,-14,38,-3);g.closePath();g.fillStyle=rim||'#ffe6b8';g.fill();if(rim){g.strokeStyle=rim;g.lineWidth=5;g.stroke()}ln(1,-7,1,7,4,GOLD)});
  if(!G.shots.some(q=>q.owner.side===f.side&&q.kind==='shield')){const X=k.hb.x,Y=k.hb.y;drawShield(g,X,Y,rim?21:18,rim)}
  for(const[a,b]of[[k.fb,k.kb],[k.ff,k.kf]]){g.fillStyle=rim||'#fff';g.beginPath();g.moveTo(a.x,a.y-3);g.quadraticCurveTo(a.x-f.f*10,a.y-8,a.x-f.f*20,a.y-22);g.quadraticCurveTo(a.x-f.f*20,a.y-6,a.x-f.f*4,a.y);g.fill();if(rim){g.strokeStyle=rim;g.lineWidth=4;g.stroke()}}},
 khopesh(g,f,k,at,ln,sh,rim,c){at(k.hf,k.wa,()=>{g.scale(1,f.f);ln(-6,0,14,0,5,'#2456a8');for(const[W,C]of rim?[[12,rim]]:[[7,GOLD],[2.4,'#fff']]){g.strokeStyle=C;g.lineWidth=W;g.beginPath();g.moveTo(14,0);g.quadraticCurveTo(24,14,36,2);g.quadraticCurveTo(46,-10,44,-20);g.stroke()}})},
};
function drawShield(g,x,y,r,rim,spin=0){g.save();g.translate(x,y);g.rotate(spin);if(rim){g.fillStyle=rim;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()}else{for(const[k,c]of[[1,'#b9762c'],[.8,GOLD],[.62,'#fff6d8']]){g.fillStyle=c;g.beginPath();g.arc(0,0,r*k,0,TAU);g.fill()}g.strokeStyle='#8a560c';g.lineWidth=r*.09;g.beginPath();g.arc(0,0,r*.4,-2.6,.6);g.moveTo(-r*.2,r*.1);g.lineTo(r*.25,-r*.3);g.stroke()}g.restore()}

// ---------- thrown things ----------
const SHOTART={
 chakram(g,s){if(!s.ring)return false;const d=s.owner.def;g.save();g.translate(s.x,s.y);glow(g,0,0,52,d.col,.6);g.rotate(s.t*.6);for(const[w,c]of[[15,INK],[9,'#fff'],[3.5,d.col]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,20,0,TAU);g.stroke()}g.fillStyle='#fff';for(let i=0;i<6;i++){g.rotate(TAU/6);poly(g,[[22,-5],[33,2],[21,6]]);g.fill()}g.restore()},
 spear(g,s){g.save();g.translate(s.x,s.y);glow(g,20,0,46,GOLD,.6);g.rotate(Math.atan2(s.vy,s.vx));for(const[w,c]of[[10,'#ffeee6'],[5,'#7a4a24']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-66,0);g.lineTo(26,0);g.stroke()}g.fillStyle=GOLD;g.strokeStyle='#ffeee6';g.lineWidth=3;poly(g,[[20,0],[32,-11],[60,0],[32,11]]);g.fill();g.stroke();g.restore()},
 hound(g,s){drawBeast(g,s.x,0,Math.sign(s.vx),.92,s.t*.5+s.n,s.n?'hound2':'hound','#ffeee6')},
 gsword(g,s){g.save();g.translate(s.x,s.y);glow(g,0,0,74,s.owner.def.col,.6);g.rotate(s.t*.42*Math.sign(s.vx));for(const[w,c]of[[7,'#ffeee6'],[0,'#ffe6b8']]){poly(g,[[-10,-7],[46,-6],[62,0],[46,6],[-10,7]]);g.fillStyle=g.strokeStyle=c;g.lineWidth=w;g.fill();if(w)g.stroke()}g.strokeStyle=GOLD;g.lineWidth=8;g.beginPath();g.moveTo(-12,-15);g.lineTo(-12,15);g.moveTo(-14,0);g.lineTo(-32,0);g.stroke();g.restore()},
 gaxe(g,s){g.save();g.translate(s.x,s.y);glow(g,0,0,70,s.owner.def.col,.6);g.rotate(s.t*.3*Math.sign(s.vx));g.strokeStyle='#7a4a24';g.lineWidth=8;g.beginPath();g.moveTo(-48,0);g.lineTo(30,0);g.stroke();g.fillStyle=GOLD;g.strokeStyle='#ffeee6';g.lineWidth=4;poly(g,[[8,-3],[-4,-38],[20,-44],[44,-32],[30,-3]]);g.fill();g.stroke();g.restore()},
 dart(g,s){g.save();g.translate(s.x,s.y);g.rotate(Math.atan2(s.vy,s.vx));for(const[w,c]of[[9,'#ffeee6'],[4,'#7a4a24']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-64,0);g.lineTo(30,0);g.stroke()}g.fillStyle='#fff';poly(g,[[26,-7],[50,0],[26,7]]);g.fill();g.fillStyle=s.owner.def.col;for(const q of[-1,1]){poly(g,[[-66,0],[-74,q*11],[-46,q*8],[-38,0]]);g.fill()}g.restore()},
 feather(g,s){g.save();g.translate(s.x,s.y);g.rotate(Math.atan2(s.vy,s.vx));glow(g,0,0,60,s.owner.def.col,.6);for(const[z,c]of[[1.2,INK],[1,'#d98a3a'],[.55,'#fff']]){g.fillStyle=c;g.beginPath();g.moveTo(-48*z,0);g.quadraticCurveTo(0,-20*z,50*z,0);g.quadraticCurveTo(0,20*z,-48*z,0);g.fill()}g.restore()},
 saw(g,s){g.save();g.translate(s.x,s.y);glow(g,0,0,120,s.owner.def.col,.9);g.rotate(s.t*.3*Math.sign(s.vx||1));for(const[R,c]of[[52,INK],[47,GOLD],[30,'#fff']]){g.fillStyle=c;g.beginPath();for(let i=0;i<32;i++){const a=i*TAU/32,q=i%2?R:R*.8;g.lineTo(Math.cos(a+(i%2?.09:0))*q,Math.sin(a+(i%2?.09:0))*q)}g.fill()}g.restore()},
 disc(g,s){g.save();g.translate(s.x,s.y);glow(g,0,0,150,GOLD,.9);g.rotate(s.t*.24);for(const[R,c]of[[64,INK],[58,GOLD],[42,'#ff7a2a'],[34,GOLD],[14,'#fff']]){g.fillStyle=c;g.beginPath();g.arc(0,0,R,0,TAU);g.fill()}for(let i=0;i<12;i++){g.rotate(TAU/12);g.fillStyle=i%2?'#fff':GOLD;poly(g,[[56,-9],[82,3],[56,12]]);g.fill();g.fillRect(12,-1.6,24,3.2)}g.restore()},
 sound(g,s){const S1=Math.sign(s.vx),k=Math.min(clamp(s.t/6,0,1),clamp(s.life/12,0,1)),h=250*k;for(let i=0;i<5;i++){g.strokeStyle=[s.owner.def.col,'#fff','#ff7a2a'][i%3];g.lineWidth=(15-i*2.2)*k;g.globalAlpha=1-i*.15;g.beginPath();g.moveTo(s.x-S1*(i*26+40),4);g.quadraticCurveTo(s.x+S1*(62-i*26),-h*.5,s.x-S1*(i*26+40),-h);g.stroke()}g.globalAlpha=1},
 narwhal(g,s){glow(g,s.x,s.y,90,s.owner.def.col,.7);drawSeal(g,s.x,s.y,Math.sign(s.vx),2,s.t/40);if(G.tick%2)add({k:'ink',x:s.x-Math.sign(s.vx)*60,y:s.y+rnd(-14,14),vx:0,vy:-1,life:16,r:rnd(4,9),c:'#dff8ff'})},
 shield(g,s){glow(g,s.x,s.y,70,GOLD,.6);drawShield(g,s.x,s.y,33,'#ffeee6');drawShield(g,s.x,s.y,29,null,s.t*.3)},
 incense(g,s){const k=Math.min(clamp(s.t/14,0,1),clamp(s.life/30,0,1));for(let i=0;i<9;i++){const a=i*2.4+s.t*.02,r=(i%3)*24+8;g.globalAlpha=.34*k;g.fillStyle=['#e9d7ff',s.owner.def.col,'#ffe28a'][i%3];g.beginPath();g.arc(s.x+Math.cos(a)*r*1.3,s.y+Math.sin(a)*r*.8+Math.sin(s.t*.06+i)*5,(26+(i*13%18))*k,0,TAU);g.fill()}g.globalAlpha=1},
 unseen(g,s){if(!s.go)return;const a=Math.atan2(s.vy,s.vx);g.save();g.translate(s.x,s.y);g.rotate(a);for(let i=0;i<4;i++){g.strokeStyle=i%2?'#fff':s.owner.def.hi;g.lineWidth=6-i;g.beginPath();g.moveTo(-110+i*12,(i-1.5)*18);g.quadraticCurveTo(-20,(i-1.5)*26,44,(i-1.5)*5);g.stroke()}g.restore()},
 statue(g,s){const o=s.owner,sk=skel(P.idle,s.face,0,o.def.size);let lo=0;for(const n in sk)lo=Math.max(lo,sk[n].y);for(const n in sk){sk[n].x+=s.x;sk[n].y+=s.y-lo}const v={...o,def:{...o.def,gear:'hatshepsut'},k:sk,f:s.face,flash:0,st:'free',awake:0,shadow:1};g.globalAlpha=s.life<50&&s.life%10<5?.4:1;strokes(g,sk,14,'#ffeee6');gear(g,v,sk,2.5,'#ffeee6');strokes(g,sk,9,'#b98a3f');gear(g,v,sk,0,'#b98a3f');g.fillStyle='#8a5f26';g.fillRect(s.x-32,s.y-4,64,8);g.globalAlpha=1},
 burn(g,s){const k=Math.min(clamp(s.t/10,0,1),clamp(s.life/20,0,1));for(let i=0;i<13;i++){const X=s.x-s.r+i*s.r*2/12,h=(26+(i*31%30))*k*(1+.3*Math.sin(G.tick*.4+i*2));for(const[z,c]of[[1,'#ff4a1f'],[.68,'#ff9a3d'],[.36,'#fff3c4']]){g.fillStyle=c;g.beginPath();g.moveTo(X-13*z,5);g.quadraticCurveTo(X-12*z,-h*.5*z,X+Math.sin(G.tick*.3+i)*5,-h*z);g.quadraticCurveTo(X+13*z,-h*.4*z,X+13*z,5);g.fill()}}},
 chunkey(g,s){g.save();g.translate(s.x,s.y);g.rotate(s.x*.03);g.fillStyle='#ffeee6';g.beginPath();g.arc(0,0,35,0,TAU);g.fill();g.fillStyle='#8d7a63';g.beginPath();g.arc(0,0,31,0,TAU);g.fill();g.fillStyle='#6b5a46';g.beginPath();g.arc(0,0,20,0,TAU);g.fill();g.strokeStyle=s.owner.def.col;g.lineWidth=5;g.beginPath();g.moveTo(-15,0);g.lineTo(15,0);g.moveTo(0,-15);g.lineTo(0,15);g.stroke();g.restore()},
 bigwave(g,s){g.save();g.translate(s.x,0);g.scale(1.35,1.35);const q={...s,x:0,kind:'wave'};SHOTART.off=1;drawShot(g,q);SHOTART.off=0;g.restore()},
 icewall(g,s){const k=Math.min(clamp(s.t/6,0,1),clamp(s.life/12,0,1));g.lineJoin='round';for(const[x,w,h]of[[-34,26,110],[30,28,128],[0,34,172]]){g.fillStyle='#bff0ff';g.strokeStyle='#fff';g.lineWidth=4;g.globalAlpha=.88;poly(g,[[s.x+x-w,6],[s.x+x-w*.5,-h*k*.8],[s.x+x+4,-h*k],[s.x+x+w*.7,-h*k*.7],[s.x+x+w,6]]);g.fill();g.stroke()}g.globalAlpha=1},
};
['burn','incense','statue','icewall','bigwave','sound'].forEach(k=>BACK.add(k));

// ---------- new gods ----------
Object.assign(GODS,{
 shamash:{name:'Shamash',col:'#ffb52e',hi:'#fff6d0',deep:'#1a2a5e'},
 birdman:{name:'Birdman',col:'#ff7a3d',hi:'#fff0d8',deep:'#4a1d12'},
 vishnu:{name:'Vishnu',col:'#ffb62e',hi:'#fff3c4',deep:'#1f5596'},
 amun:{name:'Amun',col:'#ffd35c',hi:'#fff3c4',deep:'#1b4a8c'},
});
GODS.sol={name:'Sol Invictus',col:'#ff7a1f',hi:'#ffe9a0',deep:'#5a1608'};
const tongue=(g,x,y,w,h,sway,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.9,y-h*.5,x+sway,y-h);g.quadraticCurveTo(x+w,y-h*.45,x+w,y);g.fill()};
Object.assign(HEADS,{
 vishnu:HEADS.rama,
 shamash(g,col,hi,deep,T){visage(g,'#8a5a3a',col,'#fff3d0',{hair:'#1c1420',beard:'#1c1420',beardLen:150,long:80});g.strokeStyle=GOLD;g.lineWidth=5;g.beginPath();for(let y=66;y<136;y+=20)for(const x of[-18,0,18]){g.moveTo(x+6,y);g.arc(x,y,6,0,5)}g.stroke();for(const y of[0,-24,-48,-72]){g.save();g.translate(0,y);for(const s of[-1,1])HORN(g,s,GOLD);g.restore()}g.fillStyle='#3565d8';g.strokeStyle=INK;g.lineWidth=5;poly(g,[[-46,-32],[-24,-178],[24,-178],[46,-32]]);g.fill();g.stroke();glow(g,0,-196,90,'#fff3c4',.9);g.fillStyle='#fff';g.beginPath();g.arc(0,-196,26,0,TAU);g.fill();g.stroke()},
 // falcon-dancer profile: beaked mask, forked eye, beaded forelock, hair knot
 birdman(g,col,hi,deep,T){g.lineJoin=g.lineCap='round';g.fillStyle='#17110f';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(-6,-60);g.quadraticCurveTo(-70,-70,-60,20);g.quadraticCurveTo(-70,60,-52,84);g.lineTo(-24,40);g.fill();g.beginPath();g.ellipse(-38,-86,28,24,-.4,0,TAU);g.fill();g.fillStyle='#d98a3a';poly(g,[[-92,-124],[-40,-92],[-34,-78],[-84,-104]]);g.fill();g.stroke();
  g.fillStyle='#a5532c';g.strokeStyle=col;g.lineWidth=7;g.beginPath();g.ellipse(4,0,48,58,0,0,TAU);g.fill();g.stroke();g.strokeStyle=INK;g.lineWidth=6;g.fillStyle='#ffc83d';g.beginPath();g.moveTo(34,-26);g.quadraticCurveTo(96,-18,86,34);g.quadraticCurveTo(66,10,36,16);g.closePath();g.fill();g.stroke();
  g.fillStyle='#fff';g.beginPath();g.moveTo(-6,-22);g.lineTo(32,-24);g.lineTo(30,0);g.lineTo(8,30);g.lineTo(6,6);g.lineTo(-18,24);g.lineTo(-8,0);g.closePath();g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(15,-11,7,0,TAU);g.fill();g.fillStyle='#fff3d8';for(let i=0;i<5;i++){g.beginPath();g.arc(26+i*5,-58+i*13,8,0,TAU);g.fill();g.stroke()}g.fillStyle='#d98a3a';g.beginPath();g.arc(-30,18,20,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(-30,18,8,0,TAU);g.stroke()},
 // two tall plumes on a low crown, and a braided beard
 amun(g,col,hi,deep,T){g.strokeStyle=INK;g.lineWidth=6;for(const s of[-1,1]){g.fillStyle=s<0?'#e0402a':'#23a5e8';g.beginPath();g.moveTo(s*3,-60);g.lineTo(s*3,-250);g.quadraticCurveTo(s*20,-290,s*44,-262);g.quadraticCurveTo(s*56,-170,s*38,-60);g.closePath();g.fill();g.stroke();g.strokeStyle=GOLD;g.lineWidth=5;g.beginPath();for(let y=-90;y>-250;y-=26){g.moveTo(s*6,y);g.lineTo(s*44,y-14)}g.stroke();g.strokeStyle=INK;g.lineWidth=6}
  visage(g,'#2f7fd0',col,'#0f2c58',{lips:'#0f2c58',eyes:'#fff'});g.fillStyle='#17110f';for(const s of[-1,1]){poly(g,[[s*34,-10],[s*58,-14],[s*56,-6]]);g.fill()}g.fillStyle='#17305e';g.strokeStyle=GOLD;g.lineWidth=5;g.beginPath();g.moveTo(-11,54);g.lineTo(11,54);g.lineTo(15,124);g.quadraticCurveTo(22,142,30,136);g.quadraticCurveTo(18,158,-2,138);g.closePath();g.fill();g.stroke();g.fillStyle=GOLD;g.strokeStyle=INK;poly(g,[[-52,-24],[-56,-68],[56,-68],[52,-24],[0,-38]]);g.fill();g.stroke()},
});
Object.assign(BEHIND,{
 shamash(g,col,hi,deep,T){for(let i=0;i<11;i++){const a=-1.45+i*.29;g.save();g.translate(0,-330);g.rotate(a);const L=330+Math.sin(T*4+i*1.7)*26;g.strokeStyle=i%2?'#fff6d0':col;g.lineWidth=i%2?16:26;g.lineCap='round';g.beginPath();g.moveTo(0,-110);for(let y=-130;y>-L;y-=18)g.lineTo(Math.sin(y*.05+T*5)*13,y);g.stroke();g.restore()}},
 birdman(g,col,hi,deep,T,q){const w=q.wing??Math.sin(T*3)*.4;for(const s of[-1,1])for(let i=0;i<8;i++){const k=i/7,a=s*(1.75-k*.95-w*.35*(1-k*.3)),L=520-Math.abs(k-.25)*200;g.save();g.translate(s*96,-306+k*60);g.rotate(a);g.fillStyle=['#7a3a1c','#d98a3a','#fff0d8'][i%3];g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(-24,0);g.quadraticCurveTo(-40,-L*.6,0,-L);g.quadraticCurveTo(40,-L*.6,24,0);g.fill();g.stroke();g.strokeStyle='#c8321c';g.lineWidth=9;g.beginPath();g.moveTo(-24,-L*.72);g.lineTo(24,-L*.72);g.stroke();g.restore()}},
 // upper pair of arms: discus and conch
 vishnu(g,col,hi,deep,T,q,arm,armLines){glow(g,0,-420,360,'#ffe28a',.5);for(const[s,u,l]of[[-1,-122,-176],[1,126,178]]){const A=godArm([u+Math.sin(T*3)*6,l],s);arm(A,1);arm(A,0);armLines(A);const[x,y]=A[2];if(s>0){if(!q.nodisc){g.save();g.translate(x,y-60);g.rotate(T*7);for(const[R,c]of[[62,INK],[56,GOLD],[36,'#ff7a2a'],[14,'#fff']]){g.fillStyle=c;g.beginPath();g.arc(0,0,R,0,TAU);g.fill()}for(let i=0;i<10;i++){g.rotate(TAU/10);g.fillStyle='#fff';poly(g,[[54,-8],[78,3],[54,11]]);g.fill()}g.restore()}}else{g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(x-10,y+10);g.quadraticCurveTo(x-66,y-40,x-18,y-88);g.quadraticCurveTo(x+4,y-112,x+22,y-92);g.quadraticCurveTo(x+52,y-50,x+12,y+8);g.closePath();g.fill();g.stroke();g.strokeStyle='#ff9ab0';g.beginPath();for(const k of[0,1,2]){g.moveTo(x-32+k*4,y-30-k*20);g.quadraticCurveTo(x,y-22-k*20,x+26-k*4,y-38-k*18)}g.stroke()}}},
 amun(g,col,hi,deep,T){g.strokeStyle='#fff';g.lineCap='round';for(let i=0;i<5;i++){g.globalAlpha*=1;g.lineWidth=7;const a=T*1.4+i*1.3;g.beginPath();g.ellipse(0,-250+i*30,230+i*16,70,.1*i,a,a+1.5);g.stroke()}},
 sol(g,col,hi,deep,T){for(const[k,c]of[[1,'#ff4a1f'],[.72,'#ff9a3d'],[.42,'#fff3c4']])for(let i=0;i<15;i++){const q=i/14,x=-215+q*430,y=-250-Math.sin(q*Math.PI)*170;tongue(g,x,y+130,36*k,(230+(i*53%80))*k*(1+.16*Math.sin(T*11+i*2)),Math.sin(T*8+i)*18,c)}},
});
Object.assign(BIG,{
 shamash(g){pole(g,70,-50,18,GOLD);g.lineWidth=9;for(const[w,c]of[[14,INK],[0,'#fff6d0']]){g.fillStyle=g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-20,-50);for(let i=0;i<9;i++){g.lineTo(-24-Math.sin(i/8*Math.PI)*26,-60-i*34);g.lineTo(-50-Math.sin(i/8*Math.PI)*26,-76-i*34)}g.lineTo(6,-390);g.quadraticCurveTo(34,-220,20,-50);g.closePath();g.fill();if(w)g.stroke()}},
 vishnu(g,col,hi,q){BIG.hanuman(g,col,hi,{})},
 amun(g){pole(g,250,-230,13,GOLD);g.fillStyle='#23a5e8';g.strokeStyle=INK;g.lineWidth=6;poly(g,[[-14,-226],[-30,-262],[24,-296],[58,-270],[14,-256],[12,-226]]);g.fill();g.stroke();g.beginPath();g.moveTo(0,250);g.lineTo(-22,282);g.moveTo(0,250);g.lineTo(22,282);g.strokeStyle=GOLD;g.lineWidth=11;g.stroke()},
});

// ---------- new ultimates ----------
const HANUMAN={name:'Hanuman',gear:'hanuman',weapon:'gada',col:'#ff8f2e',hi:'#ffe9c0',size:2.1};
const band=(g,c,y,h,col,mark)=>{g.globalAlpha=.55;g.fillStyle=col;g.fillRect(c.x-1700,y,3400,h);g.globalAlpha=1;g.fillStyle='#fff';for(let i=0;i<24;i++)mark(c.x-1700+i*145,y+h*.5,i)};
Object.assign(ULTS,{
 // Hanuman carries Ram up, then Vishnu fills the sky
 vishnu:{intro:'draw',hit:4.25,end:5.6,beats:[
  [1.02,c=>{const h=c.hn=new Fighter(HANUMAN_DEF,0);h.f=c.s;h.x=c.x-c.s*520;h.y=0;h.pose=P.dash.slice();sfx('whoosh',.4)}],
  [1.36,c=>{cineHit(c,40,...mid(c),true);fx.splash(c.x,20);c.leap=c.t;sfx('jump')}],
  [2.3,c=>{c.carry=c.t;c.a.hide=true;c.hn.hide=true;rise[1](c);sfx('ready')}],
  ...[2.75,2.98,3.21,3.44].map((t,i)=>[t,c=>{c.lines.push(c.t);cineHit(c,24,...mid(c));sfx('drum',.7+i*.1);shake(8)}]),
  [3.7,c=>{c.god.nodisc=1;c.fly=c.t;sfx('whoosh',.3);sfx('ready')}],[4.25,c=>{c.disc=c.t;c.d.y=0;finish(c,195,3.2);for(let i=0;i<4;i++)fx.ring(c.x,-40,i%2?'#fff':GOLD,220+i*140)}]],
  stage(c,t){const{a,d,hn:h}=c;a.f=c.s;if(!c.carry){if(h){if(!c.leap){h.x=lerp(h.x,c.x-c.s*150,.16);h.aim(runPose(t*22),.6);a.x=c.x-c.s*150;a.aim(P.casthi,.2);c.cam={x:c.x-c.s*60,y:-150,z:1.15}}
    else{const k=(t-c.leap)/.94;h.x=c.x-c.s*(150+k*60);h.y=-900*ease(k);h.aim(k<.3?P.up:P.hang,.3);h.hip=-110;a.x=h.x-c.s*6;a.y=h.y-215;a.aim(P.casthi,.3);c.cam={x:h.x+c.s*60,y:h.y-235,z:.98};cam.y=lerp(cam.y,h.y-385,.3)}place(h)}d.aim(P.tumble,.12);d.y=lerp(d.y,c.leap?-60:0,.1);return}
   const r=ease((t-2.3)/.7);c.cam={x:c.x-c.s*120,y:-330,z:.62};c.god.pole=.3;t<3.7?godMove(c,r,[110,140],[-60,-20]):t<4.1?godMove(c,r,[150,178],[-80,-40],.2):godMove(c,r,[80,70],[-60,-30],.4);
   if(t<4.25){d.y=lerp(d.y,-150,.07);d.aim(P.tumble,.12)}else{fallen(c,t);if(t>5){a.hide=false;a.x=c.x-c.s*250;a.y=0}}},
  back(c,g){if(!c.carry)return;const k=ease((c.t-2.3)/.9)*c.god.fade;for(let i=0;i<70;i++){const x=c.x-1500+(i*443%3000),y=-1100+(i*277%1050);g.globalAlpha=k*(.4+.6*Math.abs(Math.sin(c.t*2+i)));g.fillStyle=i%4?'#fff':GOLD;g.beginPath();g.arc(x,y,2+i%4,0,TAU);g.fill()}g.globalAlpha=1;drawGod(g,c)},
  front(c,g){if(c.hn&&!c.hn.hide){drawBody(g,c.hn);if(c.leap)drawBody(g,c.a)}
   for(const t0 of c.lines){const k=(c.t-t0)/.5;if(k<1){g.strokeStyle=k<.5?'#fff':GOLD;g.lineWidth=22*(1-k);g.beginPath();g.arc(godX(c)-c.s*150,-560,120+k*760,0,TAU);g.stroke()}}
   if(c.fly&&!c.disc){const k=clamp((c.t-c.fly)/.55,0,1),X=lerp(godX(c)+c.s*150,c.x,k*k),Y=lerp(-600,-70,k*k)-Math.sin(k*Math.PI)*260;glow(g,X,Y,420,GOLD,1);g.save();g.translate(X,Y);g.scale(1+k*1.3,1+k*1.3);SHOTART.disc(g,{x:0,y:0,t:c.t*90});g.restore()}
   if(c.disc&&c.t-c.disc<.6){const k=1-(c.t-c.disc)/.6;for(const[w,cl]of[[230,GOLD],[130,'#fff3c4'],[60,'#fff']]){g.globalAlpha=.88;g.fillStyle=cl;g.fillRect(c.x-w*k/2,-1300,w*k,1310)}g.globalAlpha=1}}},
 // he rises between two mountains; one cut of light
 shamash:{intro:'cross',hit:3.7,end:5,beats:[[1.02,c=>{c.mts=c.t;sfx('rock');sfx('boom');shake(16)}],
  ...rep(1.95,3.05,.14,(c,i)=>{c.lines.push([-1.2+i*.3,c.t]);cineHit(c,14,...mid(c));sfx('zap')}),
  [3.15,c=>{c.still=c.t;fx.text(c.x,-430,'Judged');sfx('ready')}],[3.7,c=>{c.cut=c.t;c.d.y=0;finish(c,210,3)}]],
  stage(c,t){const r=summon(c,t,1.2);c.god.pole=t<3.15?.2:t<3.55?-.4:lerp(c.god.pole,2.1,.5);t<3.15?godMove(c,r,[118,150],[-60,-20]):t<3.55?godMove(c,r,[168,196],[-70,-30],.3):godMove(c,r,[78,64],[-50,-10],.6);
   if(t<3.7){c.d.y=lerp(c.d.y,-110,.06);c.d.aim(c.still?P.kneel:P.hit,.15);c.a.aim(P.clench,.2)}else fallen(c,t)},
  back(c,g){const k=ease((c.t-c.mts)*1.6),f=c.god.fade;g.globalAlpha=f;const X=godX(c);glow(g,X,-330,900*k,'#ffe28a',.7*f);g.globalAlpha=f;for(const s of[-1,1]){const x=X+s*330;g.fillStyle='#2b3a78';g.strokeStyle=GOLD;g.lineWidth=8;poly(g,[[x-260,30],[x-120,-250*k],[x-40,-330*k],[x+20,-470*k],[x+80,-320*k],[x+150,-230*k],[x+270,30]]);g.fill();g.stroke();g.fillStyle='#ffe9b0';poly(g,[[x-10,-400*k],[x+20,-470*k],[x+58,-370*k],[x+22,-390*k]]);g.fill()}g.globalAlpha=1;drawGod(g,c)},
  front(c,g){const X=godX(c),[x,y]=mid(c);for(const l of c.lines){const w=1-(c.t-l[1])/.22;if(w>0){for(const[z,cl]of[[40,GOLD],[15,'#fff']]){g.strokeStyle=cl;g.lineWidth=z*w;g.lineCap='round';g.beginPath();g.moveTo(X+Math.sin(l[0])*330,-330-Math.cos(l[0])*330);g.lineTo(x,y);g.stroke()}}}
   if(c.cut&&c.t-c.cut<.55){const k=(c.t-c.cut)/.55;for(const[w,cl]of[[170,GOLD],[90,'#fff3c4'],[36,'#fff']]){g.fillStyle=cl;g.beginPath();g.moveTo(c.x-c.s*150,-1100);g.quadraticCurveTo(c.x+c.s*(w*(1-k)*2+70),-420,c.x+c.s*30,20);g.quadraticCurveTo(c.x+c.s*(70-w*(1-k)*.6),-420,c.x-c.s*150,-1100);g.fill()}}}},
 // from the world below, through this one, to the sky, and back down
 birdman:{intro:'hang',hit:3.75,end:5,beats:[rise,[1.75,c=>{c.grab=c.t;cineHit(c,30,...mid(c),true);sfx('heavy')}],
  ...rep(2,3.1,.16,(c,i)=>{c.lines.push(c.t);cineHit(c,16,...mid(c));fx.ring(c.x,c.d.y-60,i%2?'#fff':c.a.def.col,220);sfx('whoosh',1+i*.06)}),
  [3.2,c=>{c.dive=c.t;sfx('ready')}],[3.75,c=>{c.d.y=0;c.land=c.t;finish(c,200,3)}]],
  stage(c,t){const up=c.grab?ease((t-1.75)/1.3)*1250:0,dn=c.dive?clamp((t-3.3)/.42,0,1)**2:0,Y=-(up*(1-dn));c.lift=c.land?0:Y;const r=summon(c,t);c.god.wing=c.dive?-1:Math.sin(t*13);c.dive?godMove(c,r,[40,20],[-30,-10],.3):godMove(c,r,[96,110],[-60,-30],.2);
   if(!c.land){c.d.y=c.grab?Y-60:lerp(c.d.y,0,.1);c.d.aim(c.dive?P.falling:P.hit,.2);c.a.aim(P.hang,.2);c.a.hide=!!c.grab;if(c.grab)c.cam={x:c.x-c.s*110,y:Y-260,z:.7};if(c.dive&&G.tick%2)fx.streak(c.x+rnd(-120,120),Y-500,c.x,Y-90,'#fff')}else{c.a.hide=false;fallen(c,t)}},
  back(c,g){band(g,c,10,300,'#0c4a5e',(x,y,i)=>{g.beginPath();g.arc(x,y-60+Math.sin(c.t*4+i)*10,12,0,Math.PI);g.fill()});if(c.grab&&!c.land){band(g,c,-560,40,'#7a3a1c',(x,y)=>{poly(g,[[x-16,y+14],[x,y-14],[x+16,y+14]]);g.fill()});band(g,c,-1180,46,GOLD,(x,y,i)=>{g.beginPath();for(let k=0;k<16;k++){const a=k*TAU/16,q=k%2?7:18;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()})}g.save();g.translate(0,c.lift||0);drawGod(g,c);g.restore()},
  front(c,g){if(c.dive&&!c.land){glow(g,c.x,c.d.y-60,360,c.a.def.col,.8)}}},
 // columns out of the dark, and a hand nobody sees
 amun:{intro:'cross',hit:3.7,end:5,beats:[[1.02,c=>{c.col=c.t;sfx('rock');shake(14)}],
  ...rep(1.9,3.05,.19,(c,i)=>{c.lines.push([rnd(TAU),c.t]);cineHit(c,20,...mid(c));sfx('whoosh',.6+i*.05)}),
  [3.1,c=>{c.hand=c.t;sfx('ready')}],[3.7,c=>{c.shut=c.t;finish(c,205,2.8);sfx('break')}]],
  stage(c,t){const r=summon(c,t,1.4);c.god.pole=.12;godMove(c,r,t>3.1?[104,150]:[80,96],[-50,-10],.15);if(!c.shut)c.god.fade=lerp(c.god.fade,c.hand?.95:.4+.12*Math.sin(t*5),.1);if(t<3.7){c.d.y=lerp(c.d.y,-170,.07);c.d.aim(P.hit,.15);c.d.pose[0]+=Math.sin(t*50)*.05;c.a.aim(P.cast,.2)}else fallen(c,t)},
  back(c,g){const f=c.shut?c.god.fade:1;[[-900,.8],[-520,1.05],[-170,1.3],[190,1.3],[540,1.05],[920,.8]].forEach(([x,s],i)=>{const k=ease((c.t-c.col-i*.09)*1.9),X=c.x+x,h=980*s*k,w=78*s;g.globalAlpha=f*.95;g.fillStyle='#8a5f36';g.fillRect(X-w,-h,w*2,h+20);g.fillStyle='#6b4526';g.fillRect(X+w*.3,-h,w*.7,h+20);g.fillStyle='#d9a860';poly(g,[[X-w,-h],[X-w*1.6,-h-90*s],[X+w*1.6,-h-90*s],[X+w,-h]]);g.fill();g.fillStyle='#23a5e8';for(let y=70;y<h-40;y+=150)g.fillRect(X-w,-y-26,w*2,9);g.fillStyle=GOLD;for(let y=130;y<h-60;y+=150){g.beginPath();g.ellipse(X-w*.25,-y,w*.3,w*.17,0,0,TAU);g.fill()}});g.globalAlpha=1;drawGod(g,c)},
  front(c,g){const[x,y]=mid(c);for(const l of c.lines){const k=(c.t-l[1])/.28;if(k<1){g.save();g.translate(x,y);g.rotate(l[0]);g.strokeStyle='#fff';g.lineWidth=12*(1-k);g.beginPath();g.moveTo(-320+k*160,-24);g.quadraticCurveTo(0,20,320*k+40,-10);g.stroke();g.restore()}}
   if(c.hand){const k=c.shut?1:ease((c.t-c.hand)/.6),al=c.shut?clamp(1-(c.t-c.shut)*3,0,1):.75*k;if(al>0)for(const q of[-1,1]){g.save();g.translate(x+q*lerp(430,62,k),y);g.scale(-q,1);g.lineCap=g.lineJoin='round';for(const[o,cl,z]of[[16,'#fff',.9],[0,'#2f6fb8',.6]]){g.globalAlpha=al*z;g.strokeStyle=g.fillStyle=cl;g.lineWidth=40+o;g.beginPath();g.roundRect(-190,-70,110,170,36);g.fill();g.lineWidth=o;if(o)g.stroke();g.lineWidth=36+o;g.beginPath();for(let i=0;i<4;i++){const Y=-60+i*44;g.moveTo(-100,Y);g.lineTo(-30,Y-8);g.lineTo(lerp(60,6,k),lerp(Y-8,Y+14,k))}g.moveTo(-120,-60);g.quadraticCurveTo(-110,-130,lerp(0,-46,k),-126);g.stroke()}g.restore()}g.globalAlpha=1}}},
 // wholly on fire: a fireball gathers overhead and falls
 sol:{intro:'casthi',hit:3.85,end:5.2,beats:[rise,
  ...rep(1.75,2.5,.11,(c,i)=>{cineHit(c,11,...mid(c));fx.boom(c.x+rnd(-60,60),c.d.y-rnd(20,110),c.a.def,.5);sfx('zap')}),
  [2.55,c=>{c.ball=c.t;sfx('charge',.5);sfx('boom')}],...[2.8,3.02,3.22].map((t,i)=>[t,c=>{shake(9+i*4);sfx('charge',.8+i*.3)}]),
  [3.4,c=>{c.drop=c.t;sfx('whoosh',.25);sfx('ready')}],[3.85,c=>{c.land=c.t;c.d.y=0;finish(c,230,4);fx.boom(c.x,-60,{col:'#ff4a1f',hi:'#ffc83d'},3.4);for(let i=0;i<4;i++)fx.ring(c.x,-40,i%2?'#fff':'#ff7a1f',260+i*170);for(let i=0;i<60;i++)add({k:'ink',x:c.x+rnd(-200,200),y:-rnd(0,120),vx:rnd(-12,12),vy:-rnd(3,17),g:.4,life:rnd(30,60),r:rnd(6,18),c:['#ff4a1f','#ffc83d','#fff3c4'][i%3]})}]],
  stage(c,t){const r=summon(c,t);c.ball?t<3.4?godMove(c,r,[160,182],[-160,-182],.16):godMove(c,r,[72,56],[-20,30],.4):godMove(c,r,[100+Math.sin(t*14)*24,120],[-70,-40],.4);
   if(c.ball&&!c.land)c.cam={x:c.x-c.s*150,y:-470,z:.5};if(t<3.85){c.d.y=lerp(c.d.y,c.ball?0:-90,.08);c.d.aim(c.ball?P.kneel:P.tumble,.15);c.a.aim(P.casthi,.2)}else fallen(c,t);if(G.tick%2)fx.ember(c.a.x+rnd(-30,30),-rnd(0,120),c.a.def)},
  back(c,g){glow(g,godX(c),-300,900,'#ff4a1f',.6*c.god.fade);drawGod(g,c)},
  front(c,g){if(!c.ball||c.land&&c.t-c.land>.12)return;const k=ease((c.t-c.ball)/.8),q=c.drop?clamp((c.t-c.drop)/.45,0,1):0,X0=godX(c),x=lerp(X0,c.x,q),y=lerp(-900,-120,q*q),R=(60+190*k)*(1+.04*Math.sin(c.t*40));if(!c.drop)for(let i=0;i<14;i++){const a=i*TAU/14+c.t*4,z=R+260*((i*.37+c.t*-1.6)%1+1)%260;g.fillStyle='#ffc83d';g.beginPath();g.arc(x+Math.cos(a)*(R+z*.6),y+Math.sin(a)*(R+z*.6),9,0,TAU);g.fill()}glow(g,x,y,R*3.2,'#ff4a1f',.9);drawSun(g,x,y,R,c.a.def);for(let i=0;i<9;i++)tongue(g,x+(i-4)*R*.2,y-R*.6,R*.16,R*(.6+.2*Math.sin(c.t*20+i)),Math.sin(c.t*16+i)*18,i%2?'#ff9a3d':'#ff4a1f')}},
});
const HANUMAN_DEF={id:'hanuman',mv:{},...HANUMAN};HANUMAN_DEF.god=HANUMAN_DEF;

// ---------- new arenas ----------
const wallBlocks=(g,x,y,w,h,lit,shade)=>{g.fillStyle=lit;g.fillRect(x,y,w,h);g.strokeStyle=shade;g.lineWidth=4;for(let j=0,Y=y;Y<y+h;j++,Y+=46){g.beginPath();g.moveTo(x,Y);g.lineTo(x+w,Y);for(let X=x+(j%2?40:0)+(j*17%22);X<x+w;X+=70+(j*29%24)){g.moveTo(X,Y);g.lineTo(X+5,Math.min(y+h,Y+46))}g.stroke()}};
const lioness=(g,x,y,s,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+s*54,y);g.lineTo(x+s*44,y-34);g.quadraticCurveTo(x+s*36,y-70,x+s*18,y-88);g.lineTo(x+s*8,y-64);g.lineTo(x+s*2,y-66);g.lineTo(x+s*10,y-104);g.quadraticCurveTo(x+s*12,y-128,x+s*32,y-122);g.quadraticCurveTo(x+s*58,y-92,x+s*72,y-40);g.lineTo(x+s*80,y);g.fill()};
const boulder=(g,x,y,w,h,c,l)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*1.1,y-h*.8,x-w*.4,y-h*1.1,x,y-h);g.bezierCurveTo(x+w*.7,y-h*1.05,x+w*1.1,y-h*.5,x+w,y);g.fill();g.fillStyle=l;g.beginPath();g.ellipse(x-w*.3,y-h*.72,w*.36,h*.13,-.3,0,TAU);g.fill()};
const mound=(g,x,y,w,h,c,l,house)=>{g.fillStyle=c;poly(g,[[x-w/2,y],[x-w*.32,y-h*.55],[x-w*.25,y-h*.55],[x-w*.15,y-h],[x+w*.15,y-h],[x+w*.25,y-h*.55],[x+w*.32,y-h*.55],[x+w/2,y]]);g.fill();g.fillStyle=l;poly(g,[[x-w*.04,y],[x-w*.025,y-h],[x+w*.025,y-h],[x+w*.04,y]]);g.fill();if(house){g.fillStyle='#c98a4a';g.fillRect(x-w*.08,y-h-26,w*.16,28);g.fillStyle='#7a4a24';poly(g,[[x-w*.11,y-h-22],[x,y-h-70],[x+w*.11,y-h-22]]);g.fill()}};
const basalt=(g,x,y,r,c,l)=>{g.fillStyle=c;poly(g,[[x-r,y],[x-r*.5,y+r*.3],[x+r*.5,y+r*.3],[x+r,y],[x+r,y+520],[x-r,y+520]]);g.fill();g.fillStyle=l;poly(g,[[x-r,y],[x-r*.5,y-r*.3],[x+r*.5,y-r*.3],[x+r,y],[x+r*.5,y+r*.3],[x-r*.5,y+r*.3]]);g.fill();g.strokeStyle='rgba(20,24,30,.35)';g.lineWidth=3;g.beginPath();for(const q of[-.5,.5]){g.moveTo(x+r*q,y+r*.3);g.lineTo(x+r*q,y+520)}g.stroke()};
Object.assign(REALMS,{
 // the Giant's Causeway, with Scotland across the water
 Causeway:{sky:['#5f86a0','#9fc0bd','#f2e3b4'],sun:'#fffbe0',cloud:'#e4ece0',sea:'#1f5a63',glint:'#b4e0d4',bits:'#eaf4ea',make:()=>[
  [.12,ridge('#7d9c9f',70,34)],
  [.26,layer(3000,520,(g,w,H)=>{for(const[x,W,h,d]of[[0,900,330,1],[2250,800,290,-1]]){g.fillStyle='#4f7a52';poly(g,d>0?[[x,H],[x,H-h],[x+W*.6,H-h*.9],[x+W*.8,H-h*.45],[x+W,H]]:[[x,H],[x+W*.2,H-h*.45],[x+W*.4,H-h*.9],[x+W,H-h],[x+W,H]]);g.fill();g.fillStyle='#5a5f60';poly(g,d>0?[[x,H],[x,H-h*.62],[x+W*.62,H-h*.6],[x+W*.8,H-h*.4],[x+W,H]]:[[x,H],[x+W*.2,H-h*.4],[x+W*.38,H-h*.6],[x+W,H-h*.62],[x+W,H]]);g.fill();g.strokeStyle='#474b4d';g.lineWidth=7;g.beginPath();for(let i=0;i<16;i++){const X=x+(d>0?i*34:W-i*34);g.moveTo(X,H-h*.6);g.lineTo(X,H)}g.stroke()}})],
  [.5,layer(3000,520,(g,w,H)=>{for(let row=0;row<3;row++)for(let i=0;i<46;i++){const x=i*68+(row%2?34:0),d=Math.min(Math.abs(x-560),Math.abs(x-2350)),h=Math.max(0,170-d*.36)+(i*37+row*23)%34;basalt(g,x,H-60-h+row*20,36,['#4a5054','#565d60','#41474b'][(i+row)%3],['#8a9390','#9aa39c','#7d8683'][(i*2+row)%3])}})]]},
 Mycenae:{sky:['#e8864a','#f3a765','#ffd49a'],sun:'#fff3cf',cloud:'#ffdcb0',sea:'#1d5f70',glint:'#8ad0cc',bits:'#a89048',make:()=>[
  [.12,ridge('#c96f46',190,70,(g,w,H)=>{g.fillStyle='#c96f46';poly(g,[[500,H],[900,H-330],[1080,H-300],[1300,H-440],[1560,H-250],[1900,H-370],[2300,H]]);g.fill()})],
  [.26,ridge('#96512f',120,40,(g,w,H)=>{for(const[x,W,h]of[[560,520,130],[1960,620,150]]){wallBlocks(g,x,H-90-h,W,h+40,'#d9a874','#a87648')}g.fillStyle='#b98256';g.fillRect(2160,H-330,220,100);g.fillStyle='#8a3a22';for(let i=0;i<5;i++)g.fillRect(2174+i*44,H-330,18,100);g.fillStyle='#d9a874';g.fillRect(2146,H-350,248,24)})],
  [.5,ridge('#4d2f22',60,20,(g,w,H)=>{wallBlocks(g,1080,H-330,250,310,'#c99a68','#8a6240');wallBlocks(g,1590,H-330,250,310,'#c99a68','#8a6240');g.fillStyle='#3a2218';g.fillRect(1382,H-210,156,190);g.fillStyle='#e0b482';g.fillRect(1330,H-250,56,232);g.fillRect(1534,H-250,56,232);g.fillRect(1310,H-290,300,46);g.fillStyle='#e8c292';poly(g,[[1340,H-290],[1460,H-440],[1580,H-290]]);g.fill();for(const s of[-1,1])lioness(g,1460,H-292,s*.92,'#a8744a');g.fillStyle='#a8744a';g.fillRect(1452,H-392,16,100);g.fillRect(1442,H-402,36,12);[210,330,820,2060,2500,2780].forEach((x,i)=>cypress(g,x,H-40,.7+(i%3)*.16,'#33302a'))})]]},
 Lanka:{sky:['#3f5fae','#c97fa8','#ffc48a'],sun:'#fff0c4',cloud:'#f7c6c0',sea:'#0f5a8c',glint:'#9fe0f0',bits:'#ffd27a',make:()=>[
  [.12,layer(3000,520,(g,w,H)=>{g.fillStyle='#8a6fae';poly(g,[[1250,H-40],[1420,H-190],[1560,H-250],[1700,H-240],[1880,H-170],[2100,H-40]]);g.fill();for(const[x,s]of[[1500,.5],[1650,.72],[1800,.5]])shikhara(g,x,H-190,s,'#ffd76a','#d99a2e','#fff3c4')})],
  [.26,layer(3000,520,(g,w,H)=>{g.fillStyle='#2f7fb0';for(let i=0;i<34;i++){const x=i*92,h=30+(i*37%26);g.beginPath();g.moveTo(x-60,H);g.quadraticCurveTo(x,H-70-h,x+60,H);g.fill()}g.fillStyle='#dff4ff';for(let i=0;i<34;i++)g.fillRect(i*92-14,H-54-(i*37%26)*.5,30,5)})],
  [.5,layer(3000,520,(g,w,H)=>{for(let i=0;i<30;i++){const x=i*104+20;boulder(g,x,H-14,58+(i*13%16),40+(i*29%34),['#7a6a78','#8f7d86','#6b5c6e'][i%3],'#b5a4ac')}[360,1340,2360].forEach(x=>{g.fillStyle='#ff8f2e';g.fillRect(x,H-190,7,140);poly(g,[[x+7,H-188],[x+76,H-166],[x+7,H-142]]);g.fill()})})]]},
 Granite:{sky:['#4a3a6e','#a8567a','#f0935e'],sun:'#ffd9a0',cloud:'#5a4470',sea:'#3a2f5c',glint:'#d99ac0',bits:'#cfe6ff',rain:1,make:()=>[
  [.12,ridge('#6e4470',110,40,(g,w,H)=>{for(const[x,W,h]of[[600,260,230],[1180,330,330],[1760,280,250],[2360,340,300]])boulder(g,x,H-40,W,h,'#6e4470','#8a5884')})],
  [.26,ridge('#8a4038',90,30,(g,w,H)=>{for(const[x,W,h]of[[420,120,120],[980,170,190],[1130,90,90],[1900,150,170],[2060,100,100],[2560,150,140]])boulder(g,x,H-74,W,h,'#a8604a','#c98a6a')})],
  [.5,ridge('#4a1f24',64,20,(g,w,H)=>{for(const[x,s]of[[330,1],[2140,1.1]]){g.fillStyle='#3a2420';for(const[d,W]of[[0,26],[-70,9],[-44,11],[52,10],[84,8],[-104,7]])g.fillRect(x+d*s-W*s/2,H-250*s,W*s,216*s);g.fillStyle='#2f4a34';for(const[a,b,q]of[[0,-290,120],[-120,-250,86],[120,-256,90],[-50,-340,80],[62,-344,84]]){g.beginPath();g.ellipse(x+a*s,H+b*s,q*s*1.1,q*s*.66,0,0,TAU);g.fill()}}[880,1500,2620].forEach((x,i)=>boulder(g,x,H-34,90+i*20,90+i*16,'#6b3a34','#935446'))})]]},
 Cahokia:{sky:['#7a4f8a','#e0765a','#ffc27a'],sun:'#fff0c0',cloud:'#f0a08a',sea:'#3f4a78',glint:'#ffc2a0',bits:'#e8c26a',make:()=>[
  [.12,ridge('#a85f6a',60,20,(g,w,H)=>{mound(g,1480,H-50,900,250,'#a85f6a','#c27a72',1);mound(g,620,H-50,380,120,'#a85f6a','#c27a72');mound(g,2350,H-50,420,130,'#a85f6a','#c27a72')})],
  [.26,ridge('#7a6a3a',60,16,(g,w,H)=>{mound(g,900,H-50,440,130,'#8f8044','#c9a86a',1);mound(g,2040,H-50,500,150,'#8f8044','#c9a86a',1);g.fillStyle='#5b3f26';for(let x=0;x<w;x+=26)g.fillRect(x,H-104-(x*7%14),15,70)})],
  [.5,ridge('#4a3a24',56,16,(g,w,H)=>{for(let x=20;x<w;x+=34){const h=60+(x*13%50);g.strokeStyle='#8a7a3a';g.lineWidth=5;g.beginPath();g.moveTo(x,H-36);g.quadraticCurveTo(x+6,H-36-h*.6,x+16,H-40-h);g.stroke()}for(const x of[700,1500,2360]){g.fillStyle='#7a4a24';g.fillRect(x-9,H-290,18,250);g.fillStyle='#d98a3a';g.beginPath();g.arc(x,H-300,26,0,TAU);g.fill();g.fillStyle='#fff';for(const s of[-1,1]){poly(g,[[x+s*20,H-300],[x+s*78,H-326],[x+s*70,H-292],[x+s*26,H-282]]);g.fill()}}})]]},
 'Deir el-Bahri':{sky:['#e8a04a','#f5c074','#ffe3b0'],sun:'#fffbe8',cloud:'#fde6bd',sea:'#1a7468',glint:'#9fe0c4',bits:'#fff0c4',make:()=>[
  [.12,layer(3000,520,(g,w,H)=>{g.fillStyle='#d99250';g.beginPath();g.moveTo(0,H);let i=0;for(let x=0;x<=w;x+=60,i++)g.lineTo(x,H-300-((i*47)%60)-(x>900&&x<2200?70:0));g.lineTo(w,H);g.fill();g.strokeStyle='#b9743a';g.lineWidth=10;for(let x=30;x<w;x+=74){g.beginPath();g.moveTo(x,H-290-(x*7%40));g.lineTo(x+8,H-90);g.stroke()}})],
  [.26,layer(3000,520,(g,w,H)=>{g.fillStyle='#c1843f';g.fillRect(0,H-70,w,70);for(let r=0;r<3;r++){const W=1500-r*330,y=H-60-r*92;g.fillStyle='#fbe3b4';g.fillRect(1520-W/2,y-86,W,90);g.fillStyle='#a8672e';for(let x=1520-W/2+18;x<1520+W/2-20;x+=38)g.fillRect(x,y-70,20,70);g.fillStyle='#fff0cf';g.fillRect(1520-W/2-8,y-92,W+16,14)}g.fillStyle='#fff0cf';poly(g,[[1450,H-50],[1478,H-250],[1562,H-250],[1590,H-50]]);g.fill()})],
  [.5,ridge('#7a4120',56,16,(g,w,H)=>{[180,320,2560,2740].forEach((x,i)=>palm(g,x,H-40,.9+(i%3)*.2,'#33421f'));[720,1040,1960,2280].forEach(x=>{g.fillStyle='#e8bf7c';g.fillRect(x-70,H-76,140,40);poly(g,[[x-64,H-76],[x-60,H-116],[x+22,H-120],[x+30,H-160],[x+50,H-176],[x+66,H-160],[x+66,H-76]]);g.fill();g.fillStyle='#2456a8';poly(g,[[x+26,H-124],[x+30,H-164],[x+44,H-178],[x+38,H-120]]);g.fill()})})]]},
});
