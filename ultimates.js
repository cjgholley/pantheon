// Cinematic ultimates. Each champion calls up a god. Timelines are beats (seconds) plus per-frame staging and two drawing layers.
function startCine(a,d){if(!a.def.isGod)a.form(true);a.hid=d.hid=0;a.trail=[];d.trail=[];a.spin=d.spin=0;G.shots=[];
 const c={a,d,t:0,n:0,x:clamp(d.x,-640,640),s:a.f,U:ULTS[a.def.ultKey||a.def.god],lines:[],cam:null,dark:0,god:{rise:0,fade:1,f:[60,120],b:[-40,-10]}};G.cine=c;d.taken=Math.max(1,d.taken);a.comboT=400;d.st='cine';a.st='cine';d.net=d.ice=d.chill=0;stop(0);sfx('boom');sfx('ready')}
function cineHit(c,dmg,x,y,big){const {a,d}=c,v=dmg*a.def.pow*(a.awake?1.15:1)*(c.U.k||1);wound(d,v);a.combo++;a.comboDmg+=v;d.flash=4;fx.hit(x,y,c.s,a.def,big);shake(big?20:6);sfx(big?'boom':'hit')}
function stepCine(){const c=G.cine,{a,d,U}=c;c.t+=1/60;const t=c.t;for(const f of[a,d])if(f.flash>0)f.flash--;
 if(t<1){a.x=c.x-c.s*150;a.y=0;d.x=c.x;d.y=0;a.f=c.s;d.f=-c.s;a.aim(P[U.intro],.25);d.aim(P.hit,.3);c.dark=Math.min(1,t*6);c.cam={x:a.x+c.s*20,y:-88,z:2.6-.25*t};return}
 while(U.beats[c.n]&&t>=U.beats[c.n][0])U.beats[c.n++][1](c);
 c.cam={x:c.x-c.s*120,y:-290,z:.74};U.stage(c,t);
 const over=t-U.hit;c.dark=over<0?1:Math.max(0,1-over*1.1);if(over>.45)c.god.fade=Math.max(0,1-(over-.45)*2);if(over>.6)c.cam={x:c.x-c.s*40,y:-190,z:1};
 if(t>=U.end){G.cine=null;if(!a.awake)a.form(false);a.hide=d.hide=false;a.st='free';a.y=Math.min(0,a.y);a.vx=0;a.vy=0;a.inv=30;a.spin=0;if(d.hp<=0&&d.def.undying&&!d.saved){d.saved=true;d.hp=110;fx.text(d.x,d.y-160,'Not yet')}d.vx=c.s*3;d.vy=0;d.spin=0;
  if(d.hp<=0&&d.def.undying&&!d.saved){d.saved=true;d.hp=110;fx.text(d.x,d.y-160,'Not yet')}
  if(d.hp<=0&&G.mode!=='train')knockout(a,d);else{d.hp=Math.max(1,d.hp);d.set(d.y<0?'fly':'down');d.stun=30}d.inv=30}}
const rep=(from,to,every,fn)=>{const r=[];for(let t=from,i=0;t<to;t+=every,i++)r.push([t,c=>fn(c,i)]);return r};
const mid=c=>[c.d.x,c.d.y-66],ease=k=>{k=clamp(k,0,1);return 1-Math.pow(1-k,3)};
const summon=(c,t,t0=1)=>{c.a.x=c.x-c.s*250;c.a.y=0;c.a.f=c.s;return ease((t-t0)/.8)};
const rise=[1.02,c=>{sfx('boom');shake(16);fx.splash(godX(c),24)}];
function finish(c,dmg,s){cineHit(c,dmg,...mid(c),true);fx.boom(c.d.x,c.d.y-60,c.a.def,s);fx.splash(c.d.x,24);fx.flash(.95);shake(34);for(let i=0;i<3;i++)fx.ring(c.d.x,-30,i%2?'#fff':c.a.def.col,200+i*150)}
const fallen=(c,t)=>{c.d.y=Math.min(0,c.d.y+11);c.d.aim(c.d.y<0?P.falling:P.down,.25);c.a.aim(P.cross,.12)};

const ULTS={
zeus:{intro:'cross',hit:3.62,end:5,beats:[
  ...rep(1.08,2.3,.085,(c,i)=>{const an=i*2.4+rnd(.5),R=230,x=c.x+Math.cos(an)*R,y=Math.min(-6,-190+Math.sin(an)*R*.75),lx=c.lx??c.x-c.s*200,ly=c.ly??0;
   c.lines.push([lx,ly-60,x,y-60,c.t]);c.lx=x;c.ly=y;c.a.f=x>lx?1:-1;c.a.x=x;c.a.y=y;c.a.pose=P.dash.slice();fx.ghost(c.a);cineHit(c,9,...mid(c));sfx('zap')}),
  [2.35,c=>{c.call=c.t;c.a.pose=P.casthi.slice();rise[1](c);sfx('ready')}],
  [3.44,c=>{c.god.thrown=1;c.from=godHand(c);c.fly=c.t;sfx('zap');sfx('whoosh',.4)}],
  [3.62,c=>{c.bolt=c.t;c.d.y=-60;finish(c,200,3);sfx('zap')}]],
 stage(c,t){const{d}=c;if(t<3.62){d.y=lerp(d.y,-150,.08);d.aim(P.hit,.2);d.pose[0]+=Math.sin(t*60)*.1}else fallen(c,t);
  if(!c.call){c.cam={x:c.x,y:-200,z:1.05};return}
  const r=summon(c,t,2.35);if(t<3.62)c.a.aim(P.casthi,.2);c.god.pole=lerp(c.god.pole??1.4,1.95,.08);
  t<3.36?godMove(c,r,[172,215],[70,96],.12):godMove(c,r,[82,88],[-60,-30],.5)},
 back(c,g){drawGod(g,c);const T=c.t;if(c.bolt)return;g.lineCap='round';for(const l of c.lines){const al=clamp(1-(T-l[4])*2.2,.25,1);g.globalAlpha=al;zig(g,l[0],l[1],l[2],l[3],7,c.a.def.col,5);zig(g,l[0],l[1],l[2],l[3],3,'#fff',3)}g.globalAlpha=1},
 front(c,g){const T=c.t;if(c.fly&&!c.bolt){const k=clamp((T-c.fly)/.18,0,1),x=lerp(c.from[0],c.x,k),y=lerp(c.from[1],-90,k);glow(g,x,y,330,c.a.def.col,.9);drawBolt(g,x,y,Math.atan2(-90-c.from[1],c.x-c.from[0])+Math.PI/2,235,46,c.a.def.col,'#fff')}
  if(c.bolt&&T-c.bolt<.6){const w=1-(T-c.bolt)/.6;for(let i=0;i<5;i++)zig(g,c.x+(i-2)*150,-1100,c.x,0,(i===2?70:22)*w,c.a.def.col,34);zig(g,c.x,-1100,c.x,0,32*w,'#fff',26)}}},

kali:{intro:'cross',hit:3.6,end:5,beats:[rise,
  ...rep(1.85,3.05,.085,(c,i)=>{c.lines.push([rnd(TAU),c.t]);cineHit(c,9,...mid(c));sfx('whoosh',1.4)}),
  [3.1,c=>{c.still=1;sfx('ready')}],[3.6,c=>{c.final=c.t;c.d.y=-120;finish(c,195,2.2);sfx('break')}]],
 stage(c,t){const r=summon(c,t),w=Math.sin(t*15);c.god.whirl=t<1.8?0:t<3.1?1:0;
  t<3.1?godMove(c,r,[95+w*48,110+w*60],[-80-w*45,-100-w*50],.4):t<3.52?godMove(c,r,[165,200],[-60,-30],.25):godMove(c,r,[62,48],[-70,-60],.65);
  if(t<3.6){c.d.y=lerp(c.d.y,-170,.07);c.d.aim(P.hit,.2);c.a.aim(P.casthi,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c)},
 front(c,g){const[x,y]=mid(c),cres=(a,L,w,col)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(-L,0);g.quadraticCurveTo(0,-w*2.4,L,0);g.quadraticCurveTo(0,-w*.6,-L,0);g.fill();g.restore()};
  for(const l of c.lines){const k=(c.t-l[1])/.2;if(k<1){cres(l[0],300*(.5+k),70*(1-k),c.a.def.col);cres(l[0],240*(.5+k),34*(1-k),'#fff')}}
  if(c.final){const k=(c.t-c.final)/.5;if(k<1)for(let i=0;i<8;i++){cres(i*TAU/8,620*(.6+k*.4),110*(1-k),c.a.def.col);cres(i*TAU/8,520*(.6+k*.4),52*(1-k),'#fff')}}}},

marduk:{intro:'clench',hit:3.52,end:4.9,beats:[rise,[1.6,c=>{c.net=1;c.god.bow=1;fx.ring(c.d.x,-60,'#fff',160);sfx('cast')}],
  ...rep(1.9,3.1,.2,c=>{cineHit(c,19,...mid(c));sfx('whoosh',1.2)}),
  [3.15,c=>sfx('ready')],[3.38,c=>{c.god.thrown=1;c.from=godHand(c);c.fly=c.t;sfx('whoosh',.4);sfx('heavy')}],
  [3.52,c=>{c.net=0;c.pierce=c.t;finish(c,205,2.6)}]],
 stage(c,t){const r=summon(c,t),{d}=c;c.cam.x=c.x-c.s*20;c.cam.z=.68;
  if(t<1.6)godMove(c,r,[70,100],[-40,-10]);else godMove(c,r,[84,90],t<3.38?[lerp(90,28,ease((t-1.8)/1.4)),lerp(100,128,ease((t-1.8)/1.4))]:[-70,-90],t<3.38?.14:.5);
  if(t<3.52){d.x=lerp(d.x,c.x+c.s*250,.06);d.y=t>1.6?lerp(d.y,-255+Math.sin(t*9)*10,.07):0;d.aim(P.hit,.2);c.a.aim(P.cast,.2);if(t>1.6&&G.tick%2)for(const q of[-90,90])fx.wind({x:d.x+q,y:0,owner:c.a,tall:420})}else fallen(c,t)},
 back(c,g){drawGod(g,c)},front(c,g){const al=(x,y,L)=>{g.save();g.translate(x,y);g.scale(c.s,1);drawArrow(g,L,c.a.def.col);g.restore()};
  if(c.fly&&!c.pierce){const k=(c.t-c.fly)/.14;al(lerp(c.from[0]-c.s*250,c.d.x-c.s*200,k),-318,260)}
  if(c.pierce&&c.t-c.pierce<.5){const k=(c.t-c.pierce)/.5;for(const[w,cl]of[[90,c.a.def.col],[40,'#fff']]){g.strokeStyle=cl;g.lineWidth=w*(1-k);g.beginPath();g.moveTo(c.from[0],-318);g.lineTo(c.x+c.s*1500,-318);g.stroke()}}}},

anubis:{intro:'cross',hit:3.6,end:5,beats:[rise,[1.55,c=>{c.scale=c.t;c.tilt=0;c.tv=0;sfx('cast')}],
  ...rep(1.95,3,.21,(c,i)=>{c.tv+=(i%2?-1:1)*.035;cineHit(c,20,...mid(c));sfx('block')}),
  [3.15,c=>{c.verdict=c.t;fx.text(c.x,-455,'Found wanting');sfx('ready')}],
  [3.6,c=>{c.pillar=c.t;c.d.y=0;finish(c,195,2.4)}]],
 stage(c,t){const r=summon(c,t),{d}=c;godMove(c,r,t>3.42?[84,62]:[112,96],[-46,-8],t>3.42?.5:.12);
  if(c.scale){c.tv=(c.tv-c.tilt*.03)*.96;c.tilt+=c.tv;if(c.verdict)c.tilt=lerp(c.tilt,-.62,.07);const q=pans(c)[0];if(t<3.6){d.x=lerp(d.x,q[0],.3);d.y=lerp(d.y,q[1]-4,.3);d.aim(c.verdict?P.hit:P.kneel,.2)}else fallen(c,t)}else d.aim(P.hit,.2);c.a.aim(P.cast,.2)},
 back(c,g){drawGod(g,c);if(!c.scale||c.god.fade<=0)return;const h=godHand(c),ps=pans(c),k=ease((c.t-c.scale)*3)*c.god.fade;g.globalAlpha=k;for(const[w,cl]of[[20,'#17110f'],[11,'#ffd36b']]){g.strokeStyle=cl;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(h[0],h[1]);g.lineTo(h[0],h[1]-60);g.moveTo(ps[0][0],ps[0][2]);g.lineTo(ps[1][0],ps[1][2]);g.stroke()}
  for(const q of ps){g.strokeStyle='#ffd36b';g.lineWidth=4;g.beginPath();g.moveTo(q[0]-60,q[1]);g.lineTo(q[0],q[2]);g.lineTo(q[0]+60,q[1]);g.stroke();g.fillStyle='#ffd36b';g.strokeStyle='#17110f';g.lineWidth=5;g.beginPath();g.moveTo(q[0]-72,q[1]);g.quadraticCurveTo(q[0],q[1]+46,q[0]+72,q[1]);g.closePath();g.fill();g.stroke()}
  const f=ps[1];g.save();g.translate(f[0],f[1]-4);g.rotate(.25);g.fillStyle='#fff';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-34,-60,4,-124);g.quadraticCurveTo(34,-60,0,0);g.fill();g.strokeStyle=c.a.def.col;g.lineWidth=4;g.beginPath();g.moveTo(0,6);g.lineTo(3,-112);g.stroke();g.restore();g.globalAlpha=1},
 front(c,g){if(c.pillar&&c.t-c.pillar<.6){const k=1-(c.t-c.pillar)/.6;for(const[w,cl]of[[210,c.a.def.col],[120,'#ffd36b'],[56,'#fff']]){g.fillStyle=cl;g.globalAlpha=.85;g.fillRect(c.d.x-w*k/2,-1300,w*k,1310)}g.globalAlpha=1}}},

odin:{intro:'clench',hit:3.55,end:4.9,beats:[rise,[1.6,c=>{c.runes=c.t;sfx('ready')}],
  ...rep(1.95,3.05,.14,(c,i)=>{c.lines.push([i*2.4,c.t]);cineHit(c,14,...mid(c));sfx('whoosh',1.6)}),
  [3.38,c=>{c.god.thrown=1;c.from=godHand(c);c.fly=c.t;sfx('whoosh',.4)}],
  [3.55,c=>{c.pierce=c.t;c.runes=0;finish(c,200,2.7)}]],
 stage(c,t){const r=summon(c,t);c.god.pole=lerp(c.god.pole??.3,t>3?1.95:.25,.1);t<3?godMove(c,r,[62,118],[-70,20]):t<3.36?godMove(c,r,[160,205],[60,95],.2):godMove(c,r,[82,88],[-60,-30],.5);
  if(t<3.55){c.d.y=lerp(c.d.y,t>1.6?-165:0,.07);c.d.aim(P.tumble,.15);c.a.aim(P.casthi,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c);if(!c.runes)return;const[x,y]=mid(c),k=ease((c.t-c.runes)*2.2),R=185*k,col=c.a.def.col;g.strokeStyle=col;g.lineWidth=6;g.globalAlpha=k;for(const q of[1,.74]){g.beginPath();g.arc(x,y,R*q,0,TAU);g.stroke()}
  g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';for(let i=0;i<12;i++){g.save();g.translate(x,y);g.rotate(i*TAU/12+c.t*.8);g.translate(0,-R*.87);g.beginPath();for(const[a,b,e,f]of RUNES[i%6]){g.moveTo(a,b);g.lineTo(e,f)}g.stroke();g.restore()}g.globalAlpha=1},
 front(c,g){const[x,y]=mid(c),sp=(X,Y,a,L)=>{g.save();g.translate(X,Y);g.rotate(a);g.lineCap='round';for(const[w,cl]of[[15,c.a.def.col],[7,'#fff']]){g.strokeStyle=cl;g.lineWidth=w*L/200;g.beginPath();g.moveTo(-L,0);g.lineTo(0,0);g.stroke()}poly(g,[[-L*.06,-L*.09],[L*.24,0],[-L*.06,L*.09]]);g.fillStyle='#fff';g.fill();g.restore()};
  for(const l of c.lines){const k=(c.t-l[1])/.24;if(k<1){g.globalAlpha=1-k*k;const q=lerp(260,-150,k);sp(x-Math.cos(l[0])*q,y-Math.sin(l[0])*q,l[0],150);g.globalAlpha=1}}
  if(c.fly&&!c.pierce){const k=(c.t-c.fly)/.17,X=lerp(c.from[0],c.x,k),Y=lerp(c.from[1],-90,k);glow(g,X,Y,300,c.a.def.col,.9);sp(X,Y,Math.atan2(-90-c.from[1],c.x-c.from[0]),420)}
  if(c.pierce&&c.t-c.pierce<.7){g.globalAlpha=1-(c.t-c.pierce)/.7;sp(c.x,-30,Math.atan2(-90-c.from[1],c.x-c.from[0]),420);g.globalAlpha=1}}},

wukong:{intro:'cross',hit:3.55,end:4.9,beats:[rise,
  ...rep(1.85,3,.105,(c,i)=>{c.lines.push([i*2.2+rnd(.5),c.t,i]);cineHit(c,11,...mid(c));sfx('whoosh',1.4)}),
  [3.1,c=>{c.god.thrown=1;c.pil=c.t;sfx('ready')}],[3.55,c=>{c.d.y=0;c.down=c.t;finish(c,200,2.6)}]],
 stage(c,t){const r=summon(c,t),w=Math.sin(t*14);c.god.pole=.4+t*(t<3?7:0);t<3.1?godMove(c,r,[110+w*14,125],[-60,-20]):t<3.5?godMove(c,r,[168,184],[-140,-165],.3):godMove(c,r,[70,58],[-60,-30],.6);
  if(t<3.55){c.d.y=lerp(c.d.y,-160,.07);c.d.aim(P.tumble,.15);c.a.aim(P.casthi,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c)},
 front(c,g){const[x,y]=mid(c);for(const l of c.lines){const k=(c.t-l[1])/.3;if(k<1){const q=lerp(230,-60,k),X=x-Math.cos(l[0])*q,Y=y-Math.sin(l[0])*q*.7,sk=skel(P[['a4','aD','aA2','aO'][l[2]%4]],Math.cos(l[0])>0?1:-1,0,.96);for(const n in sk){sk[n].x+=X;sk[n].y+=Y}g.globalAlpha=1-k*k;strokes(g,sk,13,'#ffeee6');strokes(g,sk,9,c.a.def.col);g.fillStyle=c.a.def.col;g.beginPath();g.arc(sk.hd.x,sk.hd.y,12,0,TAU);g.fill();g.globalAlpha=1}}
  if(c.pil){const k=clamp((c.t-c.pil)/.45,0,1),f=c.down?clamp(1-(c.t-c.down-.35)*2.5,0,1):1;if(f>0){g.globalAlpha=f;g.save();g.translate(c.x,lerp(-1100,0,k*k*k));drawStaff(g,-1500,4,120);g.restore();g.globalAlpha=1}}}},

serpent:{intro:'clench',hit:3.6,end:5,beats:[rise,[1.7,c=>{c.coil=c.t;sfx('cast')}],
  ...rep(2,3.1,.18,c=>{cineHit(c,18,...mid(c));sfx('break')}),[3.2,c=>sfx('ready')],[3.6,c=>{c.done=1;c.d.y=-60;finish(c,205,2.8);for(const q of BOW)fx.ring(c.x,-60,q,140+BOW.indexOf(q)*70)}]],
 stage(c,t){const r=summon(c,t);godMove(c,r,[0,0],[0,0]);c.god.lunge=t<3.2?0:t<3.5?-.35*ease((t-3.2)/.25):lerp(c.god.lunge,1,.45);
  if(t<3.6){c.d.y=lerp(c.d.y,t>1.7?-150:0,.08);c.d.aim(P.hit,.2);if(c.coil)c.d.pose[0]+=Math.sin(t*50)*.05;c.a.aim(P.casthi,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c);if(c.coil&&!c.done)coils(c,g,0)},front(c,g){if(c.coil&&!c.done)coils(c,g,1)}},

camazotz:{intro:'roar',hit:3.5,end:4.8,beats:[rise,[1.5,c=>{c.bats=Array.from({length:42},()=>({a:rnd(TAU),r:rnd(350,900),v:rnd(.04,.09),h:rnd(.4,.8),p:rnd(9)}));sfx('vanish')}],
  ...rep(1.9,3,.1,c=>{cineHit(c,11,...mid(c));c.a.hp=Math.min(1000,c.a.hp+9);sfx('whoosh',1.7)}),[3.05,c=>sfx('ready')],[3.5,c=>{c.claw=c.t;c.bats=null;finish(c,190,2.2);c.a.hp=Math.min(1000,c.a.hp+60)}]],
 stage(c,t){const r=summon(c,t),w=Math.sin(t*6)*8;t<3.05?godMove(c,r,[100+w,130],[-100-w,-130]):t<3.42?godMove(c,r,[160,195],[-150,-190],.25):godMove(c,r,[66,40],[30,60],.6);
  if(t<3.5){c.d.y=lerp(c.d.y,-150,.07);c.d.aim(P.tumble,.15);c.a.aim(P.hang,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c)},
 front(c,g){const[x,y]=mid(c);if(c.bats)for(const b of c.bats){b.a+=b.v;b.r=lerp(b.r,rnd(40,190),.035);drawBat(g,x+Math.cos(b.a)*b.r,y+Math.sin(b.a)*b.r*b.h,15+b.h*12,G.tick*.6+b.p,c.a.def.col)}
  if(c.claw){const k=(c.t-c.claw)/.5;if(k<1)for(const s of[-1,1])for(let i=-1;i<=1;i++){g.save();g.translate(c.x+i*70,-120);g.rotate(s*.85);for(const[w,cl]of[[46,c.a.def.col],[20,'#fff']]){g.fillStyle=cl;g.beginPath();g.moveTo(0,-520);g.quadraticCurveTo(w*(1-k),0,0,520);g.quadraticCurveTo(-w*(1-k),0,0,-520);g.fill()}g.restore()}}}},

inti:{intro:'casthi',hit:3.5,end:4.9,beats:[rise,[1.75,c=>sfx('ready')],
  [2.2,c=>{c.ray=c.t;sfx('zap');sfx('boom')}],...rep(2.25,3.3,.08,c=>{cineHit(c,10,...mid(c));fx.ember(c.d.x+rnd(-50,50),-rnd(0,170),c.a.def)}),[3.5,c=>{c.end=c.t;c.d.y=0;finish(c,195,3.2)}]],
 stage(c,t){const r=summon(c,t);t<2.2?godMove(c,r,[125,165],[-125,-165]):t<3.4?godMove(c,r,[95,70],[-95,-110],.3):godMove(c,r,[130,150],[-130,-150],.3);
  if(t<3.5){c.d.y=lerp(c.d.y,-60,.05);c.d.aim(P.hit2,.2);c.d.pose[0]+=Math.sin(t*50)*.05;c.a.aim(P.casthi,.2)}else fallen(c,t);if(c.ray&&!c.end)shake(5)},
 back(c,g){drawGod(g,c)},front(c,g){const X=godX(c)+c.s*8,Y=-440;if(c.t>1.7&&!c.ray){const k=(c.t-1.7)/.5;for(let i=0;i<10;i++){const a=i*TAU/10+c.t*3,q=260*(1-k);g.fillStyle='#fff';g.beginPath();g.arc(X+Math.cos(a)*q,Y+Math.sin(a)*q,9,0,TAU);g.fill()}glow(g,X,Y,260*k,'#ffffff',.8)}
  if(c.ray&&(!c.end||c.t-c.end<.35)){const w=(c.end?1-(c.t-c.end)/.35:Math.min(1,(c.t-c.ray)*7))*(1+.1*Math.sin(c.t*70)),a=Math.atan2(-60-Y,c.x-X),L=1500;g.save();g.translate(X,Y);g.rotate(a);for(const[h,cl]of[[150,c.a.def.col],[96,c.a.def.hi],[46,'#fff']]){g.fillStyle=cl;g.globalAlpha=.92;poly(g,[[0,-26*w],[L*.24,-h*w],[L,-h*w*1.2],[L,h*w*1.2],[L*.24,h*w],[0,26*w]]);g.fill()}g.restore();g.globalAlpha=1}}},

tezcatlipoca:{intro:'cross',hit:3.55,end:4.9,beats:[rise,[1.5,c=>{c.mir=c.t;c.cr=[];sfx('cast')}],
  ...rep(1.95,3.05,.16,(c,i)=>{c.cr.push(rnd(TAU));cineHit(c,16,...mid(c));sfx('break')}),[3.1,c=>{c.still=1;sfx('ready')}],
  [3.55,c=>{c.mir=0;const y=-150;finish(c,200,2);for(let i=0;i<4;i++)fx.shards(c.x+rnd(-90,90),y+rnd(-90,90),c.a.def.col);sfx('break')}]],
 stage(c,t){const r=summon(c,t);t<3.1?godMove(c,r,[104,92],[-60,-10]):t<3.45?godMove(c,r,[125,140],[-70,-30],.25):godMove(c,r,[84,58],[-60,-20],.6);
  if(t<3.55){c.d.y=lerp(c.d.y,-90,.08);c.d.aim(P.hit,.2);c.a.aim(P.cast,.2);if(G.tick%3===0)fx.puff(c.x+rnd(-170,170),-rnd(40,330),'#4b5666',2)}else fallen(c,t)},
 back(c,g){drawGod(g,c);if(!c.mir)return;const k=ease((c.t-c.mir)*2.4),R=200*k,x=c.x,y=-170;g.fillStyle='#0b0d12';g.strokeStyle='#17110f';g.lineWidth=44*k;g.beginPath();g.arc(x,y,R,0,TAU);g.fill();g.stroke();g.strokeStyle='#ffc83d';g.lineWidth=26*k;g.stroke();
  if(k>.9){g.fillStyle='#ffb02e';for(const s of[-1,1]){poly(g,[[x+s*28,y-52],[x+s*92,y-84],[x+s*78,y-38]]);g.fill()}g.fillStyle='#0b0d12';for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*66,y-58,5,16,0,0,TAU);g.fill()}g.fillStyle='#fff';for(const[a,b]of[[-60,70],[-24,56],[24,56],[60,70]]){poly(g,[[x+a-13,y+b-20],[x+a,y+b+30],[x+a+13,y+b-20]]);g.fill()}}},
 front(c,g){if(!c.mir)return;const x=c.x,y=-170;for(const a of c.cr){g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*80,y+Math.sin(a)*80);g.lineTo(x+Math.cos(a+.25)*140,y+Math.sin(a+.25)*140);g.lineTo(x+Math.cos(a+.05)*196,y+Math.sin(a+.05)*196);g.stroke()}}},

thunderbird:{intro:'hang',hit:3.6,end:4.9,beats:[rise,
  ...[1.9,2.3,2.7].map((t,i)=>[t,c=>{c.flap=c.t;c.zap=c.t;cineHit(c,40,...mid(c),true);fx.splash(c.x,18);fx.ring(c.x,-20,'#fff',340);sfx('boom');sfx('zap')}]),
  [3.1,c=>{c.dive=c.t;sfx('ready')}],[3.6,c=>{c.zap=c.t;c.d.y=0;finish(c,185,2.8);sfx('zap')}]],
 stage(c,t){const r=summon(c,t);godMove(c,r,[0,0],[0,0]);const f=c.flap?t-c.flap:9;c.god.wing=c.dive?lerp(c.god.wing,t<3.45?1:-.8,.25):f<.4?lerp(1,-.9,ease(f/.16)):lerp(c.god.wing??0,.9,.1);c.god.lunge=c.dive?(t<3.42?-.3*ease((t-3.1)/.25):lerp(c.god.lunge,1,.4)):0;
  if(t<3.6){c.d.y=lerp(c.d.y,-150-(f<.3?70:0),.12);c.d.x=c.x+c.s*(f<.4?26*Math.sin(f*8):0);c.d.aim(P.tumble,.15);c.a.aim(P.hang,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c)},front(c,g){if(c.zap){const w=1-(c.t-c.zap)/.32;if(w>0)for(let i=0;i<4;i++){const X=c.x+(i-1.5)*120;zig(g,X+80,-1100,lerp(X,c.x,.7),0,34*w,'#7fc4ff',26);zig(g,X+80,-1100,lerp(X,c.x,.7),0,13*w,'#fff',18)}}}},

sedna:{intro:'cross',hit:3.6,end:5.1,beats:[rise,[1.5,c=>{c.sea=c.t;sfx('whoosh',.25)}],
  ...rep(1.95,3.05,.18,(c,i)=>{c.lines.push([i%2?1:-1,c.t,i]);cineHit(c,18,...mid(c));sfx('rock')}),
  [3.1,c=>{c.whale=c.t;sfx('ready');sfx('whoosh',.2)}],[3.6,c=>{c.ice=c.t;c.d.y=-300;finish(c,195,2.4);fx.shards(c.x,-320,'#dff8ff');fx.shards(c.x,-320,c.a.def.col)}]],
 stage(c,t){const r=summon(c,t),w=Math.sin(t*3)*10;t<3.1?godMove(c,r,[92+w,104+w],[-84,-60]):godMove(c,r,[150,172],[-140,-165],.2);
  if(t<3.6){c.d.y=lerp(c.d.y,c.sea?-190:0,.07);c.d.x=c.x+Math.sin(t*5)*16;c.d.aim(P.tumble,.1);c.a.aim(P.casthi,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c)},
 front(c,g){const[x,y]=mid(c),col=c.a.def.col;
  for(const l of c.lines){const k=(c.t-l[1]+.1)/.55;if(k<1)drawSeal(g,x+l[0]*lerp(-520,520,k),y+40-Math.sin(k*Math.PI)*70,l[0],l[2]%3,c.t)}
  if(c.whale){const k=clamp((c.t-c.whale)/.5,0,1),q=c.ice?(c.t-c.ice):0;drawWhale(g,c.x,lerp(560,-150,ease(k))+q*q*900,c.s)}
  if(c.sea){const k=ease((c.t-c.sea)*1.4)*(c.ice?Math.max(0,1-(c.t-c.ice)*1.3):1),h=150*k;if(h>1){g.globalAlpha=.6;g.fillStyle='#1c6f9a';g.beginPath();g.moveTo(c.x-1500,40);for(let i=0;i<=60;i++){const X=c.x-1500+i*50;g.lineTo(X,-h+Math.sin(X*.012+c.t*4)*16*k)}g.lineTo(c.x+1500,40);g.fill();g.globalAlpha=1;g.strokeStyle='#dff8ff';g.lineWidth=7;g.beginPath();for(let i=0;i<=60;i++){const X=c.x-1500+i*50;g.lineTo(X,-h+Math.sin(X*.012+c.t*4)*16*k)}g.stroke()}}}},

sol:{intro:'casthi',hit:3.6,end:5,beats:[rise,
  [1.8,c=>{c.run=[1.8,.75,-1,-190];sfx('whoosh',.3)}],[2.6,c=>{c.run=[2.6,.65,1,-150];sfx('whoosh',.3)}],[3.28,c=>{c.run=[3.28,.34,0,0];sfx('ready')}],
  ...[2.05,2.13,2.21,2.29,2.37,2.82,2.9,2.98,3.06].map(t=>[t,c=>{cineHit(c,14,...mid(c));for(let k=0;k<3;k++)add({k:'ink',x:c.d.x+rnd(-40,40),y:c.d.y-rnd(0,120),vx:rnd(-3,3),vy:-rnd(1,5),life:20,r:rnd(5,13),c:k%2?'#ffc83d':'#ff8a2a'})}]),
  [3.6,c=>{c.run=null;c.d.y=0;finish(c,205,2);for(let i=0;i<3;i++)fx.ring(c.x,-40,i%2?'#fff':'#ffc83d',260+i*130)}]],
 stage(c,t){const r=summon(c,t),w=Math.sin(t*9)*14;t<3.2?godMove(c,r,[112+w,150+w],[-56,-10]):t<3.42?godMove(c,r,[165,190],[-80,-60],.3):godMove(c,r,[72,56],[-60,-20],.6);
  if(t<3.6){c.d.y=lerp(c.d.y,-120,.07);c.d.aim(P.tumble,.15);c.a.aim(P.casthi,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c)},
 front(c,g){if(!c.run)return;const[t0,len,dir,Y]=c.run,k=clamp((c.t-t0)/len,0,1);let x,y,a=0,s=c.s;
  if(dir){s=dir<0?-c.s:c.s;x=c.x+s*lerp(-1250,1250,k);y=Y-Math.sin(k*Math.PI)*110}else{x=lerp(c.x-c.s*900,c.x-c.s*60,k);y=lerp(-900,-20,k*k);a=c.s*.62*(1-k*.4)}
  g.save();g.translate(x,y);g.rotate(a);glow(g,-s*60,-120,430,'#ffc83d',.85);drawQuadriga(g,0,0,s,1.5,c.a.def,4);g.restore()}},

ishtar:{intro:'casthi',hit:3.65,end:5,beats:[rise,
  ...Array.from({length:7},(_,i)=>[1.75+i*.2,c=>{c.lines.push([i,c.t]);cineHit(c,22,...mid(c));sfx('rock');shake(6)}]),
  [3.2,c=>{c.star=c.t;sfx('ready')}],[3.65,c=>{c.star=0;c.shut=c.t;c.d.y=0;finish(c,200,2.6)}]],
 stage(c,t){const r=summon(c,t);c.god.pole=.5;t<3.2?godMove(c,r,[104,120],[-70,-20]):t<3.5?godMove(c,r,[165,186],[-120,-150],.3):godMove(c,r,[74,56],[-60,-20],.6);
  if(t<3.65){c.d.y=lerp(c.d.y,-30,.06);c.d.aim(P.hit,.2);c.a.aim(P.casthi,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c);const f=c.shut?Math.max(0,1-(c.t-c.shut)*3):1;g.globalAlpha=f;for(const[i,t0]of c.lines){const k=ease((c.t-t0)/.16),w=470-i*54,h=500-i*52,y=lerp(-1100,0,k);g.fillStyle=i%2?'#2b56c4':'#3565d8';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(c.x-w/2,y+8);g.lineTo(c.x-w/2,y-h);for(let q=0;q<7;q++){const X=c.x-w/2+q*w/7;g.lineTo(X,y-h-(q%2?0:22));g.lineTo(X+w/7,y-h-(q%2?0:22))}g.lineTo(c.x+w/2,y-h);g.lineTo(c.x+w/2,y+8);const v=w*.5-17;g.lineTo(c.x+v,y+8);g.lineTo(c.x+v,y-h*.55);g.arc(c.x,y-h*.55,v,0,Math.PI,true);g.lineTo(c.x-v,y+8);g.closePath();g.fill();g.stroke();g.strokeStyle=GOLD;g.lineWidth=5;g.beginPath();g.moveTo(c.x-w/2+5,y-h+10);g.lineTo(c.x+w/2-5,y-h+10);g.stroke()}g.globalAlpha=1},
 front(c,g){if(!c.star)return;const k=clamp((c.t-c.star)/.45,0,1),x=c.x,y=lerp(-1000,-70,k*k),R=150;glow(g,x,y,440,'#ff9ecb',1);g.save();g.translate(x,y);g.rotate(c.t*3);for(const[z,cl]of[[R,GOLD],[R*.72,'#fff']]){g.fillStyle=cl;g.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16,q=i%2?z*.4:z;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill()}g.restore()}},

shango:{intro:'roar',hit:3.6,end:4.9,beats:[rise,
  ...[1.8,2.0,2.2,2.5,2.6,2.7,3.0].map((t,i)=>[t,c=>{c.lines.push([c.x+[-120,110,0,-60,60,-20,0][i],c.t]);cineHit(c,21,...mid(c));sfx('drum',.8+i*.1);sfx('zap');shake(9);fx.ring(c.x,0,i%2?'#fff':c.a.def.col,260)}]),
  [3.1,c=>sfx('ready')],[3.6,c=>{c.cut=c.t;c.d.y=0;finish(c,200,3)}]],
 stage(c,t){const r=summon(c,t),b=Math.abs(Math.sin(t*15));c.god.pole=t<3.1?.35:t<3.45?-.5:lerp(c.god.pole,2.2,.5);t<3.1?godMove(c,r,[92+b*24,140+b*20],[-60-b*30,-20],.4):t<3.45?godMove(c,r,[168,205],[-70,-30],.3):godMove(c,r,[78,64],[-50,-10],.6);
  if(t<3.6){c.d.y=lerp(c.d.y,-120,.07);c.d.aim(P.tumble,.15);c.a.aim(b>.5?P.stomp:P.stompd,.4)}else fallen(c,t)},
 back(c,g){drawGod(g,c)},front(c,g){for(const l of c.lines){const w=1-(c.t-l[1])/.22;if(w>0){zig(g,l[0]+70,-1100,l[0],0,32*w,c.a.def.col,24);zig(g,l[0]+70,-1100,l[0],0,12*w,'#fff',16)}}
  if(c.cut&&c.t-c.cut<.5){const k=(c.t-c.cut)/.5;for(const[w,cl]of[[150,c.a.def.col],[80,'#ff9a3d'],[34,'#fff']]){g.fillStyle=cl;g.beginPath();g.moveTo(c.x-c.s*120,-1000);g.quadraticCurveTo(c.x+c.s*(w*(1-k)*2+60),-400,c.x+c.s*30,20);g.quadraticCurveTo(c.x+c.s*(60-w*(1-k)*.6),-400,c.x-c.s*120,-1000);g.fill()}}}},

shiva:{intro:'cross',hit:3.7,end:5.1,beats:[rise,
  ...[1.8,2.05,2.3,2.55,2.8].map((t,i)=>[t,c=>{cineHit(c,28,...mid(c));fx.ring(c.x,-60,i%2?'#ff7a2a':'#fff',300);sfx('drum',.7);shake(8)}]),
  [3.05,c=>{c.eye=c.t;sfx('ready')}],[3.4,c=>{c.ray=c.t;sfx('zap')}],[3.7,c=>{c.ray=0;c.eye=0;c.ash=c.t;finish(c,210,3);for(let i=0;i<60;i++)add({k:'ink',x:c.x+rnd(-90,90),y:-rnd(0,220),vx:rnd(-3,3),vy:-rnd(1,7),life:rnd(30,60),r:rnd(4,12),c:i%2?'#c9d3e0':'#ff7a2a'})}]],
 stage(c,t){const r=summon(c,t),w=Math.sin(t*12)*16;c.god.pole=.3+Math.sin(t*6)*.08;t<3.05?godMove(c,r,[100+w,128-w],[-46+w,-18],.3):godMove(c,r,[72,140],[-40,-70],.15);
  if(t<3.7){c.d.y=lerp(c.d.y,-130,.06);c.d.aim(t>3.05?P.hit2:P.tumble,.12);c.a.aim(P.stomp,.2)}else fallen(c,t);if(c.eye)c.cam={x:c.x-c.s*200,y:-360,z:lerp(.74,1.02,ease((t-c.eye)*2))}},
 back(c,g){drawGod(g,c)},
 front(c,g){const X=godX(c)+c.s*8,Y=-473;if(c.eye){const k=ease((c.t-c.eye)*3.5);glow(g,X,Y,260*k,'#ff5a1f',1);g.fillStyle='#fff';g.beginPath();g.ellipse(X,Y,17*k,36*k,0,0,TAU);g.fill();g.fillStyle='#ff3b1f';g.beginPath();g.ellipse(X,Y,8*k,17*k,0,0,TAU);g.fill()}
  if(c.ray){const[x,y]=mid(c),k=clamp((c.t-c.ray)*9,0,1);for(const[w,cl]of[[54,'#ff3b1f'],[28,'#ffb02e'],[10,'#fff']]){g.strokeStyle=cl;g.lineWidth=w*(1+.2*Math.sin(c.t*80));g.lineCap='round';g.beginPath();g.moveTo(X,Y);g.lineTo(lerp(X,x,k),lerp(Y,y,k));g.stroke()}glow(g,x,y,230*k,'#ff7a2a',.9)}}},

rama:{intro:'draw',hit:3.6,end:4.9,beats:[[1.02,c=>{rise[1](c);c.god.bow=1}],
  ...rep(1.75,2.75,.07,(c,i)=>{c.lines.push([rnd(-150,150),c.t]);if(i%2===0)cineHit(c,17,...mid(c));sfx('whoosh',1.8)}),
  [2.85,c=>sfx('ready')],[3.3,c=>{c.god.thrown=1;c.fly=c.t;sfx('whoosh',.4);sfx('heavy')}],[3.6,c=>{c.disc=c.t;c.d.y=0;finish(c,205,3);for(let i=0;i<4;i++)fx.ring(c.x,-40,i%2?'#fff':GOLD,220+i*140)}]],
 stage(c,t){const r=summon(c,t),q=ease((t-2.6)/.6);t<3.3?godMove(c,r,[150,158],[lerp(100,60,q),lerp(130,160,q)],.2):godMove(c,r,[140,150],[-70,-90],.5);
  if(t<3.6){c.d.y=lerp(c.d.y,-70,.06);c.d.aim(P.hit,.2);c.a.aim(P.draw,.3)}else fallen(c,t);c.cam.y=-330;c.cam.z=.66},
 back(c,g){drawGod(g,c)},
 front(c,g){const col=c.a.def.col;for(const l of c.lines){const k=(c.t-l[1])/.16;if(k<1.8){const X=c.x+l[0]+(1-Math.min(k,1))*-c.s*200,Y=lerp(-1000,-6,Math.min(1,k));g.globalAlpha=k>1?1-(k-1)/.8:1;g.save();g.translate(X,Y);g.rotate(Math.atan2(994,c.s*200));for(const[w,cl]of[[9,col],[4,'#fff']]){g.strokeStyle=cl;g.lineWidth=w;g.beginPath();g.moveTo(-90,0);g.lineTo(0,0);g.stroke()}g.restore();g.globalAlpha=1}}
  if(c.fly&&!c.disc){const k=clamp((c.t-c.fly)/.3,0,1),a=k<.4,x=a?lerp(c.x-c.s*60,c.x+c.s*40,k/.4):c.x,y=a?lerp(-500,-1100,k/.4):lerp(-1200,-60,(k-.4)/.6);glow(g,x,y,340,GOLD,1);g.save();g.translate(x,y);g.rotate(c.t*14);for(let i=0;i<12;i++){g.rotate(TAU/12);g.fillStyle=i%2?'#fff':GOLD;poly(g,[[-12,-30],[0,-130],[12,-30]]);g.fill()}g.lineWidth=14;g.strokeStyle='#fff';g.beginPath();g.arc(0,0,58,0,TAU);g.stroke();g.restore()}
  if(c.disc&&c.t-c.disc<.6){const k=1-(c.t-c.disc)/.6;for(const[w,cl]of[[230,GOLD],[130,'#fff3c4'],[60,'#fff']]){g.globalAlpha=.88;g.fillStyle=cl;g.fillRect(c.x-w*k/2,-1300,w*k,1310)}g.globalAlpha=1}}},

hanuman:{intro:'roar',hit:3.65,end:5,beats:[rise,
  ...[1.8,2.05,2.3].map(t=>[t,c=>{c.jab=c.t;cineHit(c,46,...mid(c),true);fx.splash(c.x,16)}]),
  [2.5,c=>{c.mt=c.t;c.god.lift=1;sfx('rock');sfx('boom');shake(20)}],[3.4,c=>{c.drop=c.t;sfx('whoosh',.3)}],[3.65,c=>{c.down=c.t;c.d.y=0;finish(c,210,3);for(let i=0;i<3;i++)fx.shards(c.x+(i-1)*110,-60,'#8d7a63');sfx('rock')}]],
 stage(c,t){const r=summon(c,t),j=c.jab?t-c.jab:9;c.god.pole=j<.12?2:.2;c.mt?t<3.4?godMove(c,r,[160,184],[-160,-186],.16):godMove(c,r,[92,70],[-30,40],.5):j<.12?godMove(c,r,[90,78],[-60,-10],.6):godMove(c,r,[140,170],[-60,-10],.2);
  if(t<3.65){c.d.y=lerp(c.d.y,c.mt?-10:-90,.08);c.d.aim(c.mt?P.hit2:P.tumble,.15);c.a.aim(P.casthi,.2)}else fallen(c,t);if(c.mt&&!c.down){c.cam.y=-420;c.cam.z=.56}},
 back(c,g){drawGod(g,c)},front(c,g){if(!c.mt)return;const X=godX(c),k=ease((c.t-c.mt)*2);let x=X,y=lerp(-200,-640,k),a=1;if(c.drop){const q=clamp((c.t-c.drop)/.25,0,1);x=lerp(X,c.x,q);y=lerp(-640,10,q*q)}if(c.down)a=clamp(1-(c.t-c.down-.35)*2.4,0,1);if(a>0){g.globalAlpha=a;drawMountain(g,x,y,1+.0*k);g.globalAlpha=1}}},

cernunnos:{intro:'casthi',hit:3.7,end:5,beats:[rise,[1.5,c=>{c.vine=c.t;sfx('rock')}],
  ...rep(1.85,3.25,.14,(c,i)=>{c.lines.push([i%4,c.t,rnd(-14,26)]);cineHit(c,16,...mid(c));sfx('rock');shake(5)}),
  [3.3,c=>{c.antler=c.t;sfx('ready')}],[3.7,c=>{c.vine=0;c.d.y=-170;finish(c,195,2.4);for(let i=0;i<40;i++)add({k:'ink',x:c.x+rnd(-80,80),y:-rnd(40,260),vx:rnd(-9,9),vy:-rnd(1,9),g:.2,life:rnd(30,60),r:rnd(4,9),c:i%3?'#7fae4e':'#ff9a3d'})}]],
 stage(c,t){const r=summon(c,t),w=Math.sin(t*5)*10;t<3.3?godMove(c,r,[96+w,122],[-96-w,-126]):godMove(c,r,[150,176],[-150,-176],.25);
  if(t<3.7){c.d.y=lerp(c.d.y,c.antler&&t>3.55?-200:-60,.12);c.d.aim(P.hit,.2);c.a.aim(P.casthi,.2)}else fallen(c,t)},
 back(c,g){drawGod(g,c);if(c.vine)for(let i=0;i<6;i++){const k=ease((c.t-c.vine)*2-i*.1),X=c.x-75+i*30,b=(i%2?1:-1)*46;for(const[w,cl]of[[20,INK],[12,'#5b3f26']]){g.strokeStyle=cl;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(X,8);g.bezierCurveTo(X+b,-60*k,X-b,-120*k,c.x+(i-2.5)*9,-170*k);g.stroke()}}},
 front(c,g){for(const[n,t0,o]of c.lines){const k=(c.t-t0+.12)/.55;if(k<1){const s=n%2?-1:1;drawBeast(g,c.x-c.s*s*lerp(760,-760,k),o,c.s*s,1.8,c.t*24+n,['stag','boar','wolf','stag'][n],'#f1f7d8')}}
  if(c.antler&&c.t<4.1){const k=ease((c.t-c.antler)*2.6),al=c.t>3.7?1-(c.t-3.7)/.4:1;g.globalAlpha=al;for(const[w,cl]of[[42,INK],[27,'#e8cfa0']]){g.strokeStyle=cl;g.lineWidth=w;g.lineCap='round';g.beginPath();for(const s of[-1,1]){g.moveTo(c.x+s*30,40);g.bezierCurveTo(c.x+s*230,-60*k,c.x+s*220,-260*k,c.x+s*90,-430*k);for(const[x,y,X,Y]of[[160,-90,40,-150],[186,-190,50,-240],[160,-300,20,-330]]){g.moveTo(c.x+s*x,y*k);g.lineTo(c.x+s*X,Y*k)}}g.stroke()}g.globalAlpha=1}}},

thor:{intro:'cross',hit:3.7,end:5,beats:[rise,
  ...rep(1.8,2.9,.12,(c,i)=>{c.lines.push([rnd(TAU),c.t]);cineHit(c,14,...mid(c));sfx('zap')}),
  [3,c=>{c.god.thrown=1;c.from=godHand(c);c.up=c.t;sfx('whoosh',.4)}],[3.7,c=>{c.land=c.t;c.d.y=0;finish(c,215,3.2);sfx('zap')}]],
 stage(c,t){const r=summon(c,t);c.god.pole=t<3?t*16:0;t<2.85?godMove(c,r,[118,152],[-60,-20]):t<3.3?godMove(c,r,[168,184],[-80,-40],.4):godMove(c,r,[t<3.55?170:70,t<3.55?186:50],[-70,-30],.5);
  if(t<3.7){c.d.y=lerp(c.d.y,-130,.07);c.d.aim(P.tumble,.15);c.a.aim(P.casthi,.2)}else fallen(c,t);if(c.up&&!c.land){c.cam.y=-400;c.cam.z=.6}},
 back(c,g){drawGod(g,c)},
 front(c,g){const[x,y]=mid(c),col=c.a.def.col;if(!c.up){const h=godHand(c);for(const l of c.lines){const w=1-(c.t-l[1])/.2;if(w>0){zig(g,h[0],h[1],x,y,22*w,col,26);zig(g,h[0],h[1],x,y,9*w,'#fff',18)}}}
  if(c.up){const T=c.t-c.up;let X,Y,k=1.4,al=1;if(T<.25){X=lerp(c.from[0],c.x,T/.25);Y=lerp(c.from[1],-1200,T/.25)}else{const q=clamp((T-.35)/.35,0,1);X=c.x;Y=lerp(-1500,-20,q*q*q);k=2.4}if(c.land)al=clamp(1-(c.t-c.land-.4)*2.5,0,1);if(al>0&&(T<.25||T>.35)){g.globalAlpha=al;if(!c.land)for(let i=0;i<4;i++)zig(g,X+rnd(-160,160),Y-700,X+rnd(-90,90),Y-120,13,i%2?'#fff':col,30);g.save();g.translate(X,Y);if(T>=.25){g.rotate(Math.PI);g.translate(0,250)}else g.rotate(T*30);glow(g,0,-190,420,col,.7);drawMjolnir(g,k,col);g.restore();g.globalAlpha=1}}
  if(c.land&&c.t-c.land<.6){const w=1-(c.t-c.land)/.6;for(let i=0;i<7;i++)zig(g,c.x+(i-3)*180,-1100,c.x+(i-3)*70,0,(i===3?70:22)*w,i%2?'#fff':col,34)}}},

mamiwata:{intro:'casthi',hit:3.65,end:5,beats:[rise,[1.6,c=>{c.orb=c.t;sfx('cast')}],
  ...rep(1.95,3.15,.17,(c,i)=>{cineHit(c,18,...mid(c));c.a.ki=Math.min(100,c.a.ki+3);sfx('whoosh',1+i*.06)}),
  [3.2,c=>{c.crush=c.t;sfx('ready')}],[3.65,c=>{c.orb=0;c.d.y=-150;finish(c,200,2.4);fx.splash(c.x,30);for(let i=0;i<40;i++)add({k:'ink',x:c.x,y:-210,vx:rnd(-14,14),vy:rnd(-14,6),g:.5,life:rnd(24,46),r:rnd(5,13),c:i%2?'#dff8ff':'#18c7c1'})}]],
 stage(c,t){const r=summon(c,t),w=Math.sin(t*3)*10;c.god.pole=-.3;t<3.2?godMove(c,r,[104+w,134+w],[-80,-120]):godMove(c,r,[80,100],[30,100],.3);
  if(t<3.65){c.d.y=lerp(c.d.y,c.orb?-150:0,.07);c.d.x=c.x+Math.sin(t*4)*(c.crush?6:26);c.d.spin=c.orb?t*1.4:0;c.d.aim(P.falling,.1);c.a.aim(P.casthi,.2)}else{c.d.spin=0;fallen(c,t)}},
 back(c,g){drawGod(g,c);if(c.orb)python(c,g,0)},
 front(c,g){if(!c.orb)return;const k=ease((c.t-c.orb)*2),R=185*k*(c.crush?1-.42*ease((c.t-c.crush)*2.4):1),x=c.x,y=-215;g.globalAlpha=.5;g.fillStyle='#1a8fa6';g.beginPath();g.arc(x,y,R,0,TAU);g.fill();g.globalAlpha=1;g.strokeStyle='#dff8ff';g.lineWidth=8;g.stroke();g.lineCap='round';for(let i=0;i<4;i++){g.strokeStyle=i%2?'#fff':c.a.def.col;g.lineWidth=6;const a=c.t*5+i*1.6;g.beginPath();g.ellipse(x,y,R*(.88-i*.16),R*(.4-i*.06),i*.5,a,a+2.2);g.stroke()}python(c,g,1)}},

poseidon:{intro:'cross',hit:3.65,end:4.9,beats:[rise,
  ...[1.95,2.35,2.75].map(t=>[t,c=>{c.jab=c.t;c.d.vy=-13;cineHit(c,40,...mid(c),true);fx.splash(c.d.x,22);sfx('rock')}]),
  [3.1,c=>{c.wave=c.t;sfx('whoosh',.25);sfx('boom')}],[3.65,c=>{c.d.y=-90;finish(c,185,2.4)}]],
 stage(c,t){const r=summon(c,t),q=c.god,j=c.jab?t-c.jab:9;q.pole=t>3.05?lerp(q.pole,.3,.2):3.4;
  if(t>3.05)godMove(c,r,[150,170],[-150,-170],.2);else j<.2?godMove(c,r,[105,75],[-60,-10],.6):godMove(c,r,[150,130],[-60,10],.16);
  if(t<3.65){c.d.vy+=.75;c.d.y=clamp(c.d.y+c.d.vy,-230,0);c.d.aim(t<1.95?P.hit:P.tumble,.2);c.a.aim(t<3.1?P.cast:P.casthi,.2)}else{fallen(c,t);if(t<4.1)c.d.x+=c.s*4}},
 back(c,g){drawGod(g,c)},
 front(c,g){const col=c.a.def.col;if(c.jab&&c.t-c.jab<.35){const k=1-(c.t-c.jab)/.35;for(const[w,cl]of[[46,'#0f4a7a'],[34,col],[15,'#fff']]){g.fillStyle=cl;g.beginPath();g.moveTo(c.d.x-w*1.5*k,4);g.lineTo(c.d.x-w*k*.7,-360);g.quadraticCurveTo(c.d.x,-360-w*1.3,c.d.x+w*k*.7,-360);g.lineTo(c.d.x+w*1.5*k,4);g.fill()}}
  if(!c.wave)return;const k=(c.t-c.wave)/.55,X=c.x+c.s*lerp(-1150,40,Math.min(k,1))+(k>1?c.s*(k-1)*900:0),h=480*(k>1?Math.max(0,1-(k-1)*.9):ease(k*1.6));if(h<=2)return;
  g.save();g.translate(X,0);g.scale(c.s,1);for(const[o,cl]of[[0,'#0f4a7a'],[-60,col],[-120,'#a9dcff']]){g.fillStyle=cl;g.globalAlpha=.94;g.beginPath();g.moveTo(-1300,30);g.lineTo(-1300,-h*.25);g.quadraticCurveTo(-320+o,-h*.4,-120+o,-h);g.bezierCurveTo(40+o,-h*1.14,150+o,-h*.92,150+o,-h*.68);g.bezierCurveTo(90+o,-h*.86,-10+o,-h*.76,0+o,-h*.45);g.quadraticCurveTo(20+o,-h*.12,130+o,30);g.closePath();g.fill()}
  g.fillStyle='#fff';g.globalAlpha=1;for(let i=0;i<14;i++){g.beginPath();g.arc(-150+i*22+Math.sin(G.tick*.4+i)*7,-h*(1.02-(i/14)**2*.3)+Math.cos(G.tick*.3+i*2)*8,10+(i%3)*6,0,TAU);g.fill()}g.restore()}}
};
const RUNES=[[[0,-14,0,14],[0,-10,9,-3],[0,0,9,7]],[[-7,-14,-7,14],[-7,-14,7,-4],[7,-4,-7,4],[-7,4,8,14]],[[0,-14,0,14],[-9,-5,0,-14],[9,-5,0,-14]],[[-8,-14,-8,14],[8,-14,8,14],[-8,-5,8,5]],[[7,-14,-6,-3],[-6,-3,6,4],[6,4,-6,14]],[[-8,-14,8,14],[8,-14,-8,14]]];
// scale pans: [x, pan height, beam-end height], rival's side first
function pans(c){const h=godHand(c),L=165;return[-1,1].map(q=>{const y=h[1]-60+Math.sin(c.tilt)*L*q;return[h[0]+c.s*q*Math.cos(c.tilt)*L,Math.min(-6,y+225),y]})}
