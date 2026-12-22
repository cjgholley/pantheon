// Fighter state machine, hits, projectiles and computer opponent. One tick = 1/60 s.
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const AWAKEN=500, AWAKE_FOR=1080; // health needed to awaken, and how long it lasts in ticks
const WALL=1000, GRAV=.74, ULT=75, ART=30;
const KEYS=['l','r','u','d','strike','throw','art','ult','dash','charge'];
const blank=()=>Object.fromEntries(KEYS.map(k=>[k,false]));

const highTide=f=>f.def.tide&&G.tick%960<480;
class Fighter{
 constructor(def,side){this.base=def;this.def={...def};this.size0=def.size;this.side=side;this.wins=0;this.in=blank();this.prev=blank();this.buf={};this.reset()}
 form(on){this.def={...(on?this.base.god:this.base)};this.size0=this.def.size}
 reset(){this.form(false);Object.assign(this,{hid:0,sunT:0,sins:0,judged:{},giant:null,stance:0,beat:0,volts:0,grow:0,beast:0,aimFor:20,x:this.side?190:-190,y:0,vx:0,vy:0,f:this.side?-1:1,hp:1000,lag:1000,ki:40,pips:this.def.maxPips||3,pipT:0,guard:100,st:'free',t:0,mv:null,stun:0,inv:0,
  jumps:this.def.jumps||2,airdash:this.def.airdash||1,chill:0,ice:0,heat:0,slowed:0,rest:0,saved:false,combo:0,comboDmg:0,comboT:0,taken:0,awake:0,awoke:false,pose:P.idle.slice(),spin:0,hip:0,ph:0,trail:[],ghosts:[],flash:0,hold:0,hit1:false,landed:false,mark:0,net:0,chased:false,ai:{t:0,plan:'wait'},face:0,look:null,hide:false});
  this.tails=[0,1].map(()=>Array.from({length:7},(_,i)=>({x:this.x-this.f*i*7,y:-95+i*3,px:this.x-this.f*i*7,py:-95+i*3})))}
 get air(){return this.y<0||this.vy<0}
 get busy(){return this.st!=='free'&&this.st!=='guard'&&this.st!=='charge'}
 set(st,t=0){this.st=st;this.t=t}
 press(k){if(this.buf[k]>0){this.buf[k]=0;return true}return false}
 speed(){return this.def.spd*(this.awake?1.14:1)*(this.slowed>0?.58:1)*(1+this.heat*.03)*(highTide(this)?1.14:1)}
 aim(tgt,rate){for(let i=0;i<10;i++){this.pose[i]+=(tgt[i]-this.pose[i])*rate}}
 start(name,o){const m=this.def.mv[name];this.mv=m;this.mvName=name;this.set('atk');this.hit1=false;this.landed=false;this.trail=[];
  if(this.in.l!==this.in.r&&!m.air)this.f=this.in.l?-1:1;
  const dx=o.x-this.x;if(Math.abs(dx)<260)this.f=Math.sign(dx)||this.f;
  // attacks glide toward the rival so chains stay connected
  const d=Math.abs(dx);if(name!=='rush'&&name!=='thr'){this.vx=d<270?this.f*clamp((d-m.r*.62)/7,0,19):this.f*5;if(m.air&&d<200){this.vy=clamp((o.y-this.y)/9,-9,7)-1.5}}
  if(m.spin)this.spin=-TAU;sfx('whoosh',m.heavy?.7:1)}
}

// per-god damage traits; returns a multiplier and applies side effects
const sunUp=f=>f.base.sunrise?clamp(f.sunT/3300,0,1):0;
function bonus(a,d,m){const T=a.def;let k=1;
 if(T.sunrise)k*=.84+.62*sunUp(a);if(a.unseen&&!m.proj){k*=1.35;fx.text(d.x,d.y-160,'Unseen')}
 if(T.execute)k*=1+.38*(1-d.hp/1000);
 if(T.rhythm)k*=1+.09*a.beat;
 if(T.stance){if(a.stance)k*=1.14;else a.hp=Math.min(1000,a.hp+m.dmg*.16)}
 if(a.grow>0)k*=1.18;if(highTide(a))k*=1.16;
 if(T.siphon){const q=Math.min(d.ki,m.proj?4:6);d.ki-=q;a.ki=Math.min(100,a.ki+q*.6)}
 if(T.charged&&++a.volts>=5){a.volts=0;k*=1.9;fx.streak(d.x+40,-900,d.x,d.y-60,T.hi);fx.streak(d.x-30,-900,d.x,d.y-60,T.col);fx.ring(d.x,d.y-60,T.col,170);shake(10);sfx('zap')}
 return k}
function hurt(a,d,m,x,y){
 if(d.inv>0||d.st==='ko'||G.state!=='fight'&&G.state!=='demo')return false;
 if(d.st==='mirror'){ // Perseus's mirror shield
  fx.shards(d.x,d.y-75,d.def.col);stop(14);G.sm=14;cam.z*=1.08;sfx('break');sfx('parry');fx.text(d.x,d.y-160,'Reflected');warp(d,a,a.x-a.f*70,a.y,false);d.inv=24;const was=a.inv;a.inv=0;a.st='free';hurt(d,a,{dmg:112,kb:[13,-12],st:52,heavy:1,fly:1},a.x,a.y-75);a.inv=was;return false}
 a.unseen=a.hid>0;if(!m.proj)a.hid=0;
 // Gilgamesh: the third use of one move within six seconds backfires
 if(d.def.judge){const k=m.key||a.st,J=d.judged[k]??={n:0,t:0};if(G.tick-J.t>360)J.n=0;J.n++;J.t=G.tick;if(J.n>1)a.sins=Math.min(5,a.sins+1);
  if(J.n>=3){J.n=0;a.hp=Math.max(1,a.hp-42);fx.streak(a.x,-900,a.x,a.y-60,'#ffd35c');fx.ring(d.x,d.y-70,'#ffd35c',200);fx.text(a.x,a.y-160,'Judged');sfx('zap');shake(9);d.inv=16;if(d.st==='hit'||d.st==='fly'&&d.y>-6)d.set('free');if(!m.proj&&a.st!=='cine'){a.mv=null;a.set('hit');a.stun=34;a.hurtPose='hit';a.vx=(Math.sign(a.x-d.x)||1)*8}return true}}
 const s=Math.sign(d.x-a.x)||a.f, facing=d.f===-s||m.proj;
 if(d.st==='guard'&&facing&&!d.air&&d.t<=(d.def.parry||8)&&(!d.cpu||d.ai.parry)){d.ki=Math.min(100,d.ki+14);d.guard=100;d.inv=14;fx.ring(x,y,'#fff',210);fx.ring(x,y,d.def.col,130);fx.block(x,y,s);fx.text(d.x,d.y-155,'Parried');stop(13);G.sm=12;cam.z*=1.06;sfx('parry');if(!m.proj){a.mv=null;a.set('hit');a.stun=42;a.hurtPose='hit';a.vx=-s*6;a.landed=false}return true}
 if(d.st==='guard'&&facing&&!d.air){
  if(m.gb||(d.guard-=m.dmg*.55)<=0){d.guard=100;d.set('hit');d.stun=64;d.hurtPose='hit';d.vx=s*5;d.flash=6;fx.ring(x,y,'#fff',150);fx.text(d.x,d.y-150,'Guard broken');stop(12);shake(12);sfx('break');return true}
  d.vx=s*(3+m.dmg*.06);d.hp=Math.max(1,d.hp-m.dmg*.06);fx.block(x,y,s);stop(3);sfx('block');a.ki=Math.min(100,a.ki+1);return true}
 if((d.def.armor||d.grow>0)&&d.st==='atk'&&d.mv&&d.t>=5&&d.t<=d.mv.b&&!m.heavy){d.hp=Math.max(1,d.hp-m.dmg*.8*a.def.pow);d.flash=3;d.rest=0;fx.ring(x,y,d.def.col,70);fx.block(x,y,s);stop(3);sfx('block');return true}
 d.hid=0;d.rest=0;d.beat=0;if(m.slow)d.slowed=150;d.heat=0;if(a.def.heat&&a.heat<8)a.heat++;
 if(d.taken===0){a.combo=0;a.comboDmg=0;a.chased=false}
 d.net=0;
 d.taken++;a.combo++;a.comboT=80;
 const dmg=m.dmg*a.def.pow*(a.awake?1.25:1)*(1+(a.def.rage||0)*(1-a.hp/1000))*(a.air&&a.def.airpow||1)*(1+a.heat*.035)*bonus(a,d,m)*Math.max(.35,Math.pow(.94,d.taken-1));
 d.hp-=dmg;a.comboDmg+=dmg;if(a.def.drain)a.hp=Math.min(1000,a.hp+dmg*a.def.drain*(m.bite||1));a.ki=Math.min(100,a.ki+(m.proj?1.2:3.4));d.ki=Math.min(100,d.ki+2);
 d.f=-s;d.flash=5;d.mv=null;d.trail=[];
 const fly=m.fly||d.air;
 d.stun=Math.max(10,m.st-(d.taken>12?(d.taken-12)*2:0));
 d.vx=s*m.kb[0];
 if(fly){d.set('fly');d.vy=m.kb[1]||-4;if(d.vy<0||!d.air)d.y=Math.min(d.y,-2);if(d.y>-4&&d.vy>0)d.vy=-7;d.spike=!!m.spike;if(m.heavy)d.spin=TAU*.99}
 else{d.set('hit');d.hurtPose=d.taken%2?'hit':'hit2'}
 fx.hit(x,y,s,a.def,m.heavy);stop(m.stop??(m.heavy?12:5));shake(m.heavy?15:5);sfx(m.heavy?'heavy':'hit',1+Math.min(a.combo,14)*.045);fx.cut(x,y,m.heavy?1:.55,a.def.col);
 cam.x+=s*(m.heavy?20:5);
 if(m.heavy&&!m.proj){cam.z*=1.08;G.sm=9;fx.boom(x,y,a.def,.45);rumble(1);if(G.tick-G.impT>50){G.impT=G.tick;G.impact=5}}
 if(m.chill&&d.hp>0&&d.ice<=0){d.chill+=m.chill;if(d.chill>=3){d.chill=0;d.set('hit');d.hurtPose='hit';d.stun=d.ice=84;d.vx=0;d.vy=0;fx.shards(x,y,'#dff8ff');fx.text(d.x,d.y-150,'Frozen');sfx('break')}else fx.ring(d.x,d.y-60,'#bff2ff',70)}else d.ice=0;
 if(d.hp<=0&&d.def.undying&&!d.saved&&G.mode!=='train'){d.saved=true;d.hp=110;d.inv=50;fx.ring(d.x,d.y-70,d.def.col,300);fx.text(d.x,d.y-160,'Not yet');sfx('boom')}
 if(d.hp<=0){if(G.mode==='train')d.hp=1;else{d.hp=0;knockout(a,d)}}
 return true}

function vanish(f,o){f.pips--;f.pipT=0;fx.puff(f.x,f.y-60,f.def.col,16);
 const nx=clamp(o.x-o.f*75,-WALL,WALL);f.x=nx;f.y=Math.min(0,o.y);f.vx=0;f.vy=f.y<0?-3:0;f.f=Math.sign(o.x-nx)||1;f.inv=26;f.taken=0;f.spin=0;f.pose=P.wL.slice();f.set('free');f.buf={};
 fx.puff(f.x,f.y-60,'#17110f',12);sfx('vanish');o.combo=0}

// Keraunos: teleport to a thrown bolt, or behind a marked rival
// Keraunos bolts
const ownBolt=f=>f.def.warp&&G.shots.find(s=>s.owner===f&&s.kind==='blade'&&s.t>3&&s.life>0);
function warp(f,o,x,y,then){fx.puff(f.x,f.y-60,f.def.col,8);fx.ghost(f);fx.streak(f.x,f.y-65,x,y-65,f.def.col);f.x=clamp(x,-WALL,WALL);f.y=Math.min(0,y);f.vx=0;f.vy=f.y<0?-3:0;f.f=Math.sign(o.x-f.x)||f.f;f.inv=Math.max(f.inv,9);f.spin=0;f.jumps=Math.max(1,f.jumps);f.mv=null;f.set('free');fx.ring(f.x,f.y-65,f.def.col,80);sfx('zap');if(then&&Math.abs(o.x-f.x)<180&&Math.abs(o.y-f.y)<140)f.start(f.air?'j0':'s2',o)}
function warpBolt(f,o){const s=ownBolt(f);if(!s)return false;s.life=0;f.buf.throw=0;const near=!s.stuck&&Math.abs(s.x-o.x)<110;warp(f,o,near?o.x+(Math.sign(s.vx||f.f))*72:s.x,s.y>-95?0:near?o.y:s.y+80,true);return true}
function warpMark(f,o){f.buf.dash=0;o.mark=0;warp(f,o,o.x-o.f*70,o.y,false);f.inv=14}

function loose(f,o,n,quick){const s=f.f;G.shots.push({owner:f,t:0,hits:0,kind:'arrow',big:n,x:f.x+s*36,y:f.y-86,vx:s*(21+n*5),vy:clamp((o.y-f.y)/Math.max(8,Math.abs(o.x-f.x)/(21+n*5)),-9,9),r:16+n*5,life:60,m:quick?{dmg:17,kb:[2,0],st:16,proj:1,stop:2}:[{dmg:30,kb:[4,0],st:22,proj:1,stop:3},{dmg:56,kb:[8,0],st:32,proj:1,stop:5},{dmg:104,kb:[20,-8],st:46,proj:1,fly:1,heavy:1,gb:1,stop:9}][n]});sfx(n===2?'heavy':'whoosh',1.5)}
const shot=(f,q)=>G.shots.push({owner:f,t:0,hits:0,vx:0,vy:0,...q});
// Every Throw button, by hero and by god
function toss(f,o){const s=f.f,X=f.x+s*30,Y=f.y-82,own=k=>G.shots.filter(q=>q.owner===f&&q.kind===k),add=q=>shot(f,{x:X,y:Y,...q}),aim=v=>clamp((o.y-f.y)/Math.max(8,Math.abs(o.x-f.x)/v),-9,9),base={kb:[2,0],st:16,proj:1,stop:2};
 sfx('whoosh',1.6);({
 draupadi:()=>add({kind:'chakram',ring:1,vx:s*17,r:24,life:70,m:{...base,dmg:19,st:20}}),
 kali:()=>{for(const i of[-1,0,1])add({kind:'chakram',vx:s*(17-Math.abs(i)*2),vy:i*4.4,r:26,life:70,m:{...base,dmg:13,st:20}})},
 beowulf:()=>add({kind:'gsword',vx:s*13,vy:aim(13),r:34,life:60,m:{...base,dmg:42,kb:[10,-7],st:36,fly:1,heavy:1,stop:6}}),
 thor:()=>add({kind:'hammer',vx:s*21,r:30,life:70,m:{...base,dmg:32,kb:[7,0],st:26,stop:6}}),
 gilgamesh:()=>add({kind:'gaxe',y:f.y-120,vx:s*clamp(Math.abs(o.x-f.x)/34,5,17),vy:-11,r:38,life:120,m:{dmg:52,kb:[10,-10],st:42,proj:1,fly:1,heavy:1,stop:8}}),
 shamash:()=>add({kind:'saw',vx:s*7.5,r:46,life:110,multi:3,every:11,m:{...base,dmg:19,kb:[3,0],st:24,gb:1,stop:4}}),
 redhorn:()=>add({kind:'dart',vx:s*27,vy:aim(27),r:16,life:60,m:{...base,dmg:24,kb:[4,0],st:20,stop:4}}),
 birdman:()=>{for(const i of[-1,0,1])add({kind:'feather',vx:s*15,vy:i*2.8+aim(15)*.6,r:20,life:58,m:{...base,dmg:20,kb:[4,0],st:24,stop:4}})},
 ram:()=>loose(f,o,0,1),
 vishnu:()=>{if(!own('disc').length)add({kind:'disc',y:f.y-78,vx:s*10,r:56,life:190,multi:4,every:14,m:{...base,dmg:20,kb:[3,0],st:26,stop:4}})},
 sedna:()=>add({kind:'ice',vx:s*15,vy:aim(15),r:18,life:70,m:{...base,dmg:16,chill:1}}),
 mother:()=>{fx.splash(X,14);add({kind:'narwhal',y:f.y-56,vx:s*20,r:42,life:70,m:{...base,dmg:36,kb:[10,-6],st:34,fly:1,chill:1,stop:6}})},
 perseus:()=>{if(!own('shield').length)add({kind:'shield',vx:s*17,r:32,life:230,multi:3,every:20,m:{...base,dmg:15,kb:[2,0],st:22,stop:3}})},
 zeus:()=>add({kind:'blade',vx:s*19,vy:aim(19),r:16,life:70,m:{...base,dmg:14}}),
 hatshepsut:()=>{const q=own('incense');if(q.length>1)q[0].life=0;add({kind:'incense',vx:s*10,r:74,life:230,multi:6,every:30,m:{...base,dmg:9,kb:[0,0],st:12,slow:1,stop:1}})},
 amun:()=>add({kind:'unseen',x:f.x+s*70,r:40,life:120,m:{...base,dmg:40,kb:[11,-7],st:38,fly:1,heavy:1,stop:6}}),
 })[f.def.id]()}
// Every Art button
function castArt(f,o){const s=f.f,add=q=>shot(f,q),go=st=>{f.set(st);f.hit1=false;f.vx=0;f.vy=0};sfx('cast');
 ({
 draupadi:()=>go('vow'),kali:()=>go('dance'),
 beowulf:()=>go('grab'),thor:()=>go('grab'),birdman:()=>go('grab'),
 gilgamesh:()=>{go('slam');f.y=Math.min(f.y,-2)},shamash:()=>{go('slam');f.y=Math.min(f.y,-2)},
 redhorn:()=>{for(const q of G.shots)if(q.owner===f&&q.kind==='chunkey')q.life=0;add({kind:'chunkey',x:f.x+s*50,y:-30,vx:s*11,r:40,life:260,m:{dmg:46,kb:[4,-11],st:42,proj:1,fly:1,stop:5}});sfx('rock')},
 aurelian:()=>go('blaze'),sol:()=>go('chariot'),
 vishnu:()=>{shake(12);fx.ring(f.x+s*30,f.y-95,'#fff',160);sfx('boom');add({kind:'sound',x:f.x+s*60,y:0,vx:s*13,r:46,life:70,m:{dmg:88,kb:[19,-9],st:46,proj:1,fly:1,heavy:1,stop:8}})},
 sedna:()=>add({kind:'wave',x:f.x+s*40,y:0,vx:s*10.5,r:54,life:80,m:{dmg:72,kb:[13,-10],st:44,proj:1,fly:1,heavy:1,chill:2}}),
 mother:()=>add({kind:'bigwave',x:f.x+s*40,y:0,vx:s*11,r:66,life:62,m:{dmg:86,kb:[9,-9],st:46,proj:1,fly:1,heavy:1,chill:2}}),
 perseus:()=>go('mirror'),
 zeus:()=>{warp(f,o,o.x-f.f*20,o.y-210,false);go('dive');f.inv=12},
 hatshepsut:()=>{f.hid=290;fx.puff(f.x,f.y-60,f.def.hi,16);fx.ring(f.x,f.y-70,f.def.col,160);sfx('vanish')},
 amun:()=>{for(const q of G.shots)if(q.owner===f&&q.kind==='statue')q.life=0;add({kind:'statue',x:f.x,y:f.y,face:f.f,r:50,life:330});f.hid=330;fx.puff(f.x,f.y-60,f.def.hi,16);sfx('vanish')},
 })[f.def.id]()}

function step(f,o){
 const I=f.in;for(const k of KEYS){if(I[k]&&!f.prev[k])f.buf[k]=12;else if(f.buf[k]>0)f.buf[k]--;f.prev[k]=I[k]}
 f.t++;if(f.inv>0)f.inv--;if(f.mark>0)f.mark--;if(f.ice>0)f.ice--;if(f.slowed>0)f.slowed--;if(f.grow>0){f.grow--;f.def.size+=((f.grow>14?f.size0*1.5:f.size0)-f.def.size)*.16;if(!f.grow)f.def.size=f.size0}if(f.def.regen&&++f.rest>150&&f.hp<1000&&f.st!=='ko')f.hp=Math.min(1000,f.hp+f.def.regen);if(f.net>0)f.net--;if(f.flash>0)f.flash--;if(f.comboT>0&&--f.comboT===0)f.combo=0;
 f.lag+=(f.hp-f.lag)*(o.combo&&f.taken?.0:.06);if(f.lag<f.hp)f.lag=f.hp;
 if(f.hid>0)f.hid--;if(G.state==='fight')f.sunT++;
 if(f.pips<(f.def.maxPips||3)&&(f.pipT+=f.def.pips||1)>520){f.pips++;f.pipT=0}
 if(f.guard<100&&f.st!=='guard')f.guard=Math.min(100,f.guard+.35);
 if(f.awake>0){if(f.awake>1)f.awake--;f.ki=Math.min(100,f.ki+.09);if(G.tick%3===0)fx.aura(f);if(f.awake===1&&f.st==='free'){f.awake=0;f.form(false);fx.puff(f.x,f.y-90,f.def.hi,20);fx.text(f.x,f.y-160,'The god withdraws');sfx('vanish')}}
 if(f.def.burning&&G.tick%(sunUp(f)>.5||f.awake?2:4)===0&&f.st!=='down')add({k:'ink',x:f.x+rnd(-20,20),y:f.y-rnd(8,110),vx:-f.vx*.1,vy:-rnd(1,3.4),life:rnd(12,24),r:rnd(4,8+sunUp(f)*8),c:['#ff7a1f','#ffc83d','#ff4a1f'][G.tick%3]})
 f.spin*=f.st==='atk'?.68:.86;if(Math.abs(f.spin)<.03)f.spin=0;
 const sp=f.speed(),dir=(I.r?1:0)-(I.l?1:0);let pose=P.idle,rate=.3;
 const free=f.st==='free'||f.st==='guard'||f.st==='charge';

 if(free){
  f.taken=0;const g=!f.air;
  if(f.press('ult')){if(f.ki>=ULT&&G.state!=='over'){f.f=Math.sign(o.x-f.x)||f.f;f.ki-=ULT;f.set('ult');f.vx=0;f.vy=0;f.hit1=false;fx.ring(f.x,f.y-70,f.def.col,200);stop(8);sfx('ready')}else if(f.ki<ULT)fx.text(f.x,f.y-150,'Need 75 belief')}
  else if(f.press('art')){if(f.ki>=ART&&f.def.archer){f.ki-=ART;f.f=Math.sign(o.x-f.x)||f.f;f.set('aim')}else if(f.ki>=ART){f.ki-=ART;f.f=Math.sign(o.x-f.x)||f.f;f.set('art');f.vx=0;if(f.air)f.vy=-2;fx.ring(f.x,f.y-70,f.def.col,90)}else fx.text(f.x,f.y-150,'Need 30 belief')}
  else if(f.press('strike')){f.start(f.air?'j0':I.d?'crush':I.u?'launch':'s0',o)}
  else if(f.buf.throw>0&&ownBolt(f))warpBolt(f,o);
  else if(f.press('throw')){f.start('thr',o)}
  else if(f.buf.dash>0&&f.def.warp&&o.mark>0&&dir!==-Math.sign(o.x-f.x))warpMark(f,o);
  else if(f.buf.dash>0&&(g||f.airdash>0)){f.buf.dash=0;if(!g)f.airdash--;f.set('dash');f.dd=dir||Math.sign(o.x-f.x)||f.f;f.f=f.dd;f.dy=f.air&&dir!==-Math.sign(o.x-f.x)?clamp((o.y-f.y)/14,-9,9):0;fx.dust(f.x,f.y,-f.dd);sfx('dash')}
  else if(f.press('u')&&f.jumps>0&&!I.strike){f.jumps--;f.vy=-14.5;f.y=Math.min(f.y,-1);f.st='free';if(!g){f.spin=-TAU;fx.ring(f.x,f.y,'#fff',50)}else fx.dust(f.x,0,0);sfx('jump')}
  else if(I.d&&g){if(f.st!=='guard')f.set('guard')}
  else if(I.charge&&g){if(f.st!=='charge'){f.set('charge');f.hold=0}}
  else if(f.st!=='free')f.set('free');
 }
 switch(f.st){
 case'free':
  if(!f.air){f.vx=lerp(f.vx,dir*7.4*sp,.32);if(Math.abs(f.vx)>1.2){f.ph+=Math.abs(f.vx)*.043;pose=runPose(f.ph);f.f=Math.sign(f.vx);rate=.5}
   else{const b=Math.sin(G.tick*.09+f.side*2);pose=P.idle.slice();pose[0]+=b*.04;pose[1]+=b*.07;pose[3]-=b*.06;pose[5]+=b*.05;pose[6]-=b*.05;f.f=Math.sign(o.x-f.x)||f.f;rate=.28}}
  else{f.vx=lerp(f.vx,dir*7.4*sp,.1);if(dir)f.f=dir;pose=f.vy<0?P.up:P.fall;rate=.22}break;
 case'guard':f.vx*=.8;f.f=Math.sign(o.x-f.x)||f.f;pose=P.guard;rate=.5;break;
 case'charge':f.vx*=.7;pose=P.charge.slice();pose[0]+=Math.sin(G.tick*.9)*.03;f.hold++;f.ki=Math.min(100,f.ki+(f.hold>10?.72:.2)*(f.def.charge||1));fx.aura(f);if(f.hold%14===1)sfx('charge',1+f.ki/160);
  if(f.hold>50&&(f.hp<AWAKEN||G.mode==='train')&&(!f.awoke||G.mode==='train')&&!f.awake){f.awoke=true;f.awake=AWAKE_FOR;f.form(true);f.inv=60;f.set('roar');f.called=G.tick;G.sm=26;cam.z*=1.12;fx.flash(.5);fx.splash(f.x,24);fx.ring(f.x,-70,f.def.col,340);fx.ring(f.x,-70,'#fff',220);shake(24);stop(16);sfx('boom');if(Math.abs(o.x-f.x)<230&&o.inv<=0&&o.st!=='ko'){o.set('fly');o.stun=30;o.vx=Math.sign(o.x-f.x)*13;o.vy=-7;o.y=Math.min(o.y,-2)}}break;
 case'roar':pose=P.roar;rate=.3;f.vx=0;if(f.t>44)f.set('free');break;
 case'dash':f.vx=f.dd*19*sp;f.vy=f.dy;f.y+=0;pose=P.dash;rate=.5;if(f.t%2===0)fx.ghost(f);
  if(f.buf.strike>0&&f.t>2){f.buf.strike=0;f.start('rush',o);f.vx=f.dd*15}
  else if(f.t>=13||(Math.abs(o.x-f.x)<62&&Math.abs(o.y-f.y)<80&&Math.sign(o.x-f.x)===f.dd&&f.t>3)){f.vx*=.45;f.set('free')}break;
 case'atk':{const m=f.mv;if(f.buf.throw>0&&(f.mvName==='thr'&&f.t>9||f.t>=m.c)&&ownBolt(f)){warpBolt(f,o);break}let i=0;while(i<m.keys.length-2&&f.t>=m.keys[i+1][0])i++;const a=m.keys[i],b=m.keys[i+1],k=clamp((f.t-a[0])/(b[0]-a[0]),0,1),A=P[a[1]],B=P[b[1]],e=k*k*(3-2*k);pose=A.map((v,j)=>lerp(v,B[j],e));rate=.72;
  if(f.mvName!=='rush'||f.t>12)f.vx*=.84;if(m.air&&f.t<m.b)f.vy*=.9;
  if(f.mvName==='thr'&&f.t===m.rel&&!m.ext)toss(f,o);if(m.ext&&f.t===m.b&&f.def.id==='sol'&&!f.air){for(const q of G.shots)if(q.owner===f&&q.kind==='burn')q.life=0;shot(f,{kind:'burn',x:clamp(f.x+f.f*165,-WALL,WALL),y:0,r:120,life:260});sfx('cast')}
  if(f.t>=m.a&&f.t<=m.b&&!f.hit1){const dx=(o.x-f.x)*f.f,dy=(o.y-f.y);
   if(dx>-22&&dx<m.r*f.def.size*(f.def.reach||1)&&Math.abs(dy)<(m.follow?125:96)){f.hit1=true;
    if(o.st==='atk'&&o.mv&&o.t>=o.mv.a&&o.t<=o.mv.b&&!o.hit1&&o.f===-f.f&&!m.heavy){o.hit1=true;const mx=(f.x+o.x)/2;fx.ring(mx,f.y-80,'#fff',120);fx.hit(mx,f.y-80,1,f.def,true);f.vx=-f.f*9;o.vx=f.f*9;stop(8);shake(8);sfx('block')}
    else if(hurt(f,o,m,o.x-f.f*14,o.y-(m.limb[0]==='f'?72:84))){f.landed=o.st==='hit'||o.st==='fly';
     if(f.landed&&m.follow){f.vy=-14;f.y=Math.min(f.y,-2);f.vx=f.f*2;f.jumps=1}else if(m.air&&f.landed)f.vy=-4;if(f.landed&&f.awake&&f.def.warp)o.mark=240}}}
  if(f.landed&&m.heavy&&f.t>m.b&&f.buf.dash>0&&f.ki>=8&&!f.chased&&(o.st==='fly')){f.buf.dash=0;f.ki-=8;f.chased=true;f.mv=null;f.set('chase');fx.ring(f.x,f.y-60,f.def.col,120);sfx('dash');break}
  if(f.t>=m.c){
   if(f.buf.ult>0&&f.ki>=ULT||f.buf.art>0&&f.ki>=ART){f.set('free');break}
   if(f.landed&&f.buf.dash>0&&f.ki>=8){f.ki-=8;f.set('free');fx.ring(f.x,f.y-60,f.def.hi,60);break}
   if(f.def.rhythm&&f.landed&&f.t===m.c&&!m.heavy)fx.ring(f.x,f.y-70,'#fff',46);
   if(f.buf.strike>0){if(f.def.rhythm&&f.landed){const on=f.cpu?Math.random()<[.15,.45,.75][pick.lvl]:f.buf.strike>=9&&f.t<=m.c+6;if(on){f.beat=Math.min(5,f.beat+1);fx.ring(f.x,f.y-70,f.def.hi,70+f.beat*16);if(f.beat>1)fx.text(f.x,f.y-160,'On beat x'+f.beat);sfx('drum',1+f.beat*.12)}else f.beat=0}let n=f.air?(m.air?m.next:'j0'):I.u&&!m.heavy?'launch':I.d&&!m.heavy?'crush':m.next;if(n){f.buf.strike=0;f.start(n,o);break}}
   if(f.buf.throw>0&&f.mvName!=='thr'&&!m.heavy){f.buf.throw=0;f.start('thr',o);break}}
  if(f.st==='atk'&&f.t>=m.dur){f.set('free');f.mv=null}break}
 case'art':pose=f.t<9?P.w5:['sedna','mother','vishnu','amun','hatshepsut'].includes(f.def.id)||f.def.warp?P.casthi:P.cast;rate=.5;f.vx*=.8;if(f.air)f.vy*=.8;if(f.t<10)fx.aura(f);if(f.t===10)castArt(f,o);if(f.t>30)f.set('free');break;
 case'ult':if(f.t<16){pose=P.w5;rate=.35;f.vx=0;f.vy=0;fx.aura(f);fx.aura(f)}else{pose=P.aD;rate=.6;f.vx=f.f*25;f.vy=clamp((o.y-f.y)/6,-14,14);fx.ghost(f);
   const dx=(o.x-f.x)*f.f;if(!f.hit1&&dx<82&&dx>-40&&Math.abs(o.y-f.y)<95&&o.inv<=0&&o.st!=='ko'){f.hit1=true;
    if(o.st==='guard'&&o.f===-f.f){hurt(f,o,{dmg:60,kb:[14,0],st:20,limb:'ff'},o.x-f.f*20,o.y-80);fx.text(o.x,o.y-150,'Blocked');f.vx=-f.f*8;f.set('spent')}
    else{startCine(f,o);return}}
   if(f.t>34){f.vx*=.4;f.set('spent')}}break;
 case'chase':{pose=P.dash;rate=.6;const tx=o.x-f.f*58,ty=Math.min(o.y,-1);f.vx=clamp((tx-f.x)/2.5,-46,46);f.vy=clamp((ty-f.y)/2.5,-34,34);if(f.y>-1)f.y=-1;fx.ghost(f);
  if(f.t>3&&Math.abs(tx-f.x)<26&&Math.abs(ty-f.y)<40||f.t>20){if(o.st==='fly'){o.vx*=.25;o.vy=Math.min(o.vy,-5)}f.vx*=.2;f.vy=-4;f.jumps=1;f.set('free');fx.ring(f.x,f.y-60,'#fff',90)}break}
 case'dance':pose=f.t%10<5?P.a2:P.a4;rate=.6;f.f=f.t%8<4?1:-1;f.vx=clamp((o.x-f.x)/5,-10,10);f.vy=f.air?clamp((o.y-f.y)/6,-8,8):0;fx.ghost(f);fx.cut(f.x+rnd(-45,45),f.y-rnd(30,95),.6,f.def.col);
  if(f.t%7===0&&Math.abs(o.x-f.x)<110&&Math.abs(o.y-f.y)<105){f.f=Math.sign(o.x-f.x)||1;const last=f.t>=42;hurt(f,o,last?{dmg:44,kb:[13,-9],st:42,heavy:1,fly:1}:{dmg:17,kb:[1,0],st:22,stop:3},o.x,o.y-75);if(f.st!=='dance')break}
  if(f.t>=46){f.f=Math.sign(o.x-f.x)||1;f.set('spent')}break;
 // a grab that ignores guard: Beowulf crushes, Thor lifts and slams, Birdman carries off
 case'grab':pose=f.t<9?P.w5:P.dash;rate=.5;f.vx=f.t<9?0:f.f*19;f.vy=0;if(f.t>=9)fx.ghost(f);
  if(f.t>=9&&!['down','rise','ko','held'].includes(o.st)&&o.inv<=0&&Math.abs(o.x-f.x)<84&&Math.abs(o.y-f.y)<95){o.set('held');o.mv=null;o.net=0;if(!o.taken){f.combo=0;f.comboDmg=0;o.taken=1}f.set(f.def.id==='birdman'?'skydrop':'squeeze');stop(8);shake(8);sfx('heavy');break}
  if(f.t>25)f.set('spent');break;
 case'squeeze':pose=P.clench;rate=.3;f.vx=0;f.vy=0;{const th=f.def.id==='thor';if(th)pose=P.casthi;o.x=clamp(f.x+f.f*(th?20:54),-WALL,WALL);o.y=th?-lerp(34,150,clamp(f.t/16,0,1)):-34}o.vx=o.vy=0;f.comboT=80;
  if(f.t%9===0&&f.t<46){const v=21*f.def.pow;o.hp=Math.max(1,o.hp-v);f.combo++;f.comboDmg+=v;o.flash=4;f.ki=Math.min(100,f.ki+2);fx.hit(o.x,o.y-70,f.f,f.def,false);stop(4);shake(5);sfx('hit',.8+f.t*.01)}
  if(f.def.id==='thor'&&f.t%9===0)fx.streak(o.x+rnd(-60,60),-900,o.x,o.y-60,f.def.col);
  if(f.t>=50){if(f.def.id==='thor'){fx.streak(o.x,-900,o.x,0,'#fff');hurt(f,o,{dmg:74,kb:[7,20],st:50,heavy:1,fly:1,spike:1},o.x,o.y-70);for(const q of[-1,1])shot(f,{kind:'spark',x:f.x+q*60,y:0,vx:q*13,r:30,life:40,m:{dmg:18,kb:[4,-9],st:30,proj:1,fly:1,stop:3}});shake(20);sfx('boom')}else hurt(f,o,{dmg:56,kb:[19,-13],st:50,heavy:1,fly:1},o.x,o.y-70);f.set('spent')}break;
 case'skydrop':f.comboT=80;if(f.t<34){pose=P.hang;rate=.5;f.vx=0;f.vy=-15*(1-f.t/40);if(f.t%9===0){const v=16*f.def.pow;o.hp=Math.max(1,o.hp-v);f.combo++;f.comboDmg+=v;fx.hit(o.x,o.y-70,f.f,f.def,false);sfx('hit')}}else{pose=P.aB;rate=.5;f.vx=0;f.vy=30;fx.ghost(f)}
  if(o.st==='held'){o.x=clamp(f.x+f.f*16,-WALL,WALL);o.y=Math.min(-2,f.y+52);o.vx=o.vy=0}else{f.set('spent');break}
  if(f.t>=34&&f.y>-66||f.t>90){f.y=-2;fx.splash(f.x,24);fx.ring(f.x,0,f.def.col,260);shake(20);sfx('boom');hurt(f,o,{dmg:96,kb:[12,-13],st:50,heavy:1,fly:1},o.x,o.y-50);f.vy=-4;f.set('spent')}break;
 // Draupadi: a rush that cuts straight through
 case'vow':if(f.t<8){pose=P.wX;rate=.4;f.vx=0;f.vy=0}else{pose=f.t%6<3?P.aX:P.aBf;rate=.6;f.vx=f.f*23;f.vy=f.air?clamp((o.y-f.y)/6,-9,9):0;fx.ghost(f);if(f.t%5===0&&Math.abs(o.x-f.x)<112&&Math.abs(o.y-f.y)<100){const last=f.t>=20;fx.cut(o.x,o.y-70,.8,f.def.col);hurt(f,o,last?{dmg:46,kb:[12,-11],st:44,heavy:1,fly:1}:{dmg:20,kb:[20,0],st:24,stop:2},o.x,o.y-75);if(f.st!=='vow')break}}if(f.t>30||f.t>8&&Math.abs(f.x)>=WALL){f.vx*=.3;f.set('spent',8)}break;
 // Aurelian: a ring of fire around him
 case'blaze':pose=f.t<16?P.clench:P.roar;rate=.4;f.vx=0;f.vy=f.air?0:f.vy;if(f.t<16)fx.aura(f);if(f.t===16){fx.boom(f.x,f.y-60,{col:'#ff7a1f',hi:'#ffc83d'},1.9);fx.ring(f.x,f.y-40,'#ffc83d',420);shake(16);sfx('boom');if(Math.hypot(o.x-f.x,o.y-f.y)<205)hurt(f,o,{dmg:88,kb:[16,-11],st:48,heavy:1,fly:1},o.x,o.y-60)}if(f.t>34)f.set('spent',10);break;
 case'held':pose=P.hit;rate=.4;if(o.st!=='squeeze'&&o.st!=='skydrop'){f.set('fly');f.stun=10;f.vy=-3}break;
 case'swoop':pose=f.t<10?P.hang:P.aB;rate=.4;fx.ghost(f);if(f.t<10){f.vx=0;f.vy=-15}else if(f.t<26){if(f.t===10)f.f=Math.sign(o.x-f.x)||f.f;f.vx=clamp((o.x-f.x)/5,-24,24)+f.f*4;f.vy=clamp((o.y-f.y)/4,-20,24);if(!f.hit1&&Math.abs(o.x-f.x)<78&&Math.abs(o.y-f.y)<95){f.hit1=true;hurt(f,o,{dmg:86,kb:[4,-11],st:46,heavy:1,fly:1,bite:2.4},o.x,o.y-80);f.t=26}}else{f.vx=f.f*9;f.vy=-9}if(f.t>38){f.vy=-3;f.set('free')}break;
 case'chariot':pose=P.charge;rate=.4;f.vx=f.f*(f.t<8?4:18);fx.trail(f);if(f.t>=8&&f.t%7===0&&(o.x-f.x)*f.f>-30&&(o.x-f.x)*f.f<175&&Math.abs(o.y-f.y)<110){const last=f.t>34;hurt(f,o,last?{dmg:46,kb:[17,-11],st:44,heavy:1,fly:1}:{dmg:18,kb:[19,0],st:22,stop:2},o.x,o.y-70);if(f.st!=='chariot')break}if(f.t>42||Math.abs(f.x)>=WALL){f.vx*=.4;f.set('spent',6)}break;
 // Ram: draw while Art is held, loose on release
 case'aim':pose=P.draw;rate=.35;f.vx=lerp(f.vx,dir*3.4*sp,.2);f.f=Math.sign(o.x-f.x)||f.f;if(f.t===1)f.aimFor=rnd(6,62);if(f.t===22||f.t===48){fx.ring(f.x+f.f*30,f.y-84,f.t===48?'#ffc83d':f.def.hi,f.t===48?90:50);sfx('charge',f.t===48?1.8:1.2)}
  if(!I.art&&f.t>5||f.t>84){loose(f,o,f.t>=48?2:f.t>=22?1:0);f.set('loosed')}break;
 case'loosed':pose=P.cast;rate=.5;f.vx*=.85;if(f.t>11)f.set('free');break;
 // Shiva: three stomps, the last one launches
 case'tandava':pose=f.t%14<8?P.stomp:P.stompd;rate=.55;f.vx=clamp((o.x-f.x)/16,-5,5);if(f.t%14===9){const last=f.t>30;fx.ring(f.x,-8,f.def.col,190);fx.ring(f.x,-8,'#ff7a2a',140);fx.splash(f.x,16);shake(9);sfx('drum',.8);if(Math.abs(o.x-f.x)<165&&o.y>-120)hurt(f,o,last?{dmg:58,kb:[11,-13],st:46,heavy:1,fly:1}:{dmg:28,kb:[-2,0],st:26,stop:4},o.x,o.y-60);if(f.st!=='tandava')break}if(f.t>46)f.set('free');break;
 // Thor: leap, then slam
 case'slam':pose=f.t<17?P.wO:P.aO;rate=.5;if(f.t<17){f.vy=-15+f.t*.9;f.vx=clamp((o.x-f.x)/9,-15,15)}else{f.vx*=.7;f.vy=31;fx.ghost(f)}if(f.y>-1&&f.t<3)f.y=-2;break;
 case'charmed':pose=runPose(f.t*.14);rate=.3;f.f=Math.sign(o.x-f.x)||f.f;f.vx=Math.abs(o.x-f.x)>64?f.f*3.6:0;if(f.t>54)f.set('free');break;
 case'bubbled':pose=P.falling;rate=.12;f.vx*=.9;f.vy=f.y>-150?-3:Math.sin(f.t*.2)*.6;if(f.y>-2)f.y=-2;if(f.t>50){f.set('fly');f.stun=12;f.vy=-3;fx.ring(f.x,f.y-60,'#dff8ff',110)}break;
 case'flaming':pose=P.aB;rate=.4;f.vx*=.8;if(f.air)f.vy*=.8;if(f.t>44)f.set('free');break;
 case'mirror':pose=P.cross;rate=.5;f.vx=0;if(f.t%5===0)fx.puff(f.x+rnd(-30,30),f.y-60,'#5d6a7c',2);if(f.t>38)f.set('spent',12);break;
 case'soar':pose=P.hang.slice();pose[1]+=Math.sin(f.t*.9)*.5;pose[3]-=Math.sin(f.t*.9)*.5;rate=.6;f.vx=clamp((o.x-f.x)/24,-6,6);f.vy=f.t<14?-16:0;if(f.t>=16&&f.t%5===0)G.shots.push({owner:f,t:0,hits:0,kind:'hail',x:f.x+rnd(-70,70),y:f.y-10,vx:rnd(-2,2),vy:14,r:20,life:70,m:{dmg:19,kb:[1,0],st:24,proj:1,stop:2}});if(f.t>54){f.vy=0;f.set('free')}break;
 case'dive':pose=f.t<9?P.wA3:P.aA3;rate=.5;f.vx=0;f.vy=f.t<9?0:27;if(f.t<9)f.x=lerp(f.x,o.x-f.f*18,.3);else{fx.ghost(f);if(!f.hit1&&Math.abs(o.x-f.x)<78&&f.y>o.y-105&&f.y<o.y+60){f.hit1=true;if(hurt(f,o,{dmg:104,kb:[8,-10],st:44,heavy:1,fly:1},o.x,o.y-80))o.mark=300}}break;
 case'spent':pose=P.rise;f.vx*=.85;if(f.t>26)f.set('free');break;
 case'hit':pose=P[f.hurtPose||'hit'];rate=.55;f.vx*=.88;if(f.buf.dash>0&&f.pips>0&&f.t>2){f.buf.dash=0;vanish(f,o);break}if(f.t>f.stun)f.set('free');break;
 case'fly':pose=f.vy<2?P.tumble:P.falling;rate=.25;f.vx*=.985;if(f.buf.dash>0&&f.pips>0&&f.t>3){f.buf.dash=0;vanish(f,o)}break;
 case'down':pose=P.down;rate=.45;f.vx*=.86;f.inv=Math.max(f.inv,2);if(f.t>26||f.t>12&&(I.u||I.dash)){f.set('rise');f.inv=26}break;
 case'rise':pose=P.rise;rate=.3;if(f.t>13)f.set('free');break;
 case'ko':pose=f.air?P.tumble:P.down;rate=.3;f.vx*=f.air?.99:.88;break;
 case'win':pose=P.win;rate=.12;f.vx*=.8;break;
 }
 // motion
 const wasAir=f.air;f.x+=f.vx;
 if(f.air){const float=f.st==='slam'||f.st==='skydrop'||f.st==='vow'||f.st==='blaze'||f.st==='bubbled'||f.st==='chase'||f.st==='grab'||f.st==='squeeze'||f.st==='held'||f.st==='swoop'||f.st==='soar'||f.st==='dance'||f.st==='dash'||f.st==='dive'||f.st==='ult'||f.st==='atk'&&f.mv?.air&&f.t<f.mv.b;
  if(!float)f.vy+=f.st==='fly'?GRAV*(.62+Math.min(.7,f.taken*.045)):GRAV;if(f.def.glide&&f.in.u&&f.st==='free'&&f.vy>2.2)f.vy=2.2;f.y+=f.vy}
 else if(f.st==='dash'||f.st==='ult')f.vy=Math.min(0,f.vy),f.y+=f.vy;
 if(f.y>=0){if(wasAir){f.y=0;const v=f.vy;f.vy=0;f.jumps=f.def.jumps||2;f.airdash=f.def.airdash||1;
   if(f.st==='fly'){fx.splash(f.x,Math.min(18,8+v));if(f.spike||v>15){f.spike=false;f.y=-1;f.vy=-7;f.vx*=.6;shake(12);fx.ring(f.x,0,'#fff',140);sfx('heavy')}else{f.set('down');f.spin=0;sfx('land')}}
   else if(f.st==='ko'){fx.splash(f.x,12);if(v>6){f.y=-1;f.vy=-v*.4}}
   else if(f.st==='slam'){f.set('spent',4);fx.splash(f.x,24);fx.ring(f.x,0,f.def.col,260);if(f.def.isGod)fx.streak(f.x,-900,f.x,0,f.def.hi);shake(20);stop(6);sfx('boom');{const v=f.def.id==='shamash'?o.sins:0;if(Math.abs(o.x-f.x)<135&&o.y>-110){if(v)fx.text(o.x,o.y-165,'Verdict x'+v);hurt(f,o,{dmg:80+v*17,kb:[8,-13],st:46,heavy:1,fly:1},o.x,o.y-60);o.sins=0}}for(const q of[-1,1])shot(f,{kind:'quake',x:f.x+q*60,y:0,vx:q*12,r:30,life:34,m:{dmg:28,kb:[3,-9],st:34,proj:1,fly:1,stop:4}})}
   else if(f.st==='dive'){f.set('spent');fx.splash(f.x,20);fx.ring(f.x,0,f.def.col,190);fx.streak(f.x+20,-900,f.x,0,f.def.col);shake(12);sfx('zap')}
   else{fx.splash(f.x,5);sfx('land',1.4);if(f.st==='atk'&&f.mv.air){f.set('free');f.mv=null}}}
  else{f.y=0;f.vy=0}}
 if(Math.abs(f.x)>WALL){f.x=clamp(f.x,-WALL,WALL);if(f.st==='fly'&&Math.abs(f.vx)>9){f.vx*=-.32;f.vy=-9;f.y=Math.min(f.y,-2);shake(18);stop(7);cam.z*=1.05;fx.ring(f.x,f.y-60,'#fff',170);fx.cut(f.x,f.y-60,1.2,'#fff');fx.text(f.x-Math.sign(f.x)*60,f.y-140,'Wall slam');sfx('heavy',.8)}}
 if(f.st==='fly'&&Math.hypot(f.vx,f.vy)>11&&G.tick%2)fx.trail(f);
 f.aim(pose,rate)}

function separate(a,b){if([a,b].some(f=>['down','rise','ko','dash','fly','held','squeeze','swoop','soar','grab','chariot','charmed','bubbled','slam','skydrop','vow'].includes(f.st)))return;const d=b.x-a.x;if(Math.abs(d)<44&&Math.abs(a.y-b.y)<90){const s=(Math.sign(d)||1)*(44-Math.abs(d))/2;a.x=clamp(a.x-s,-WALL,WALL);b.x=clamp(b.x+s,-WALL,WALL)}}

const TALL={spark:55,quake:46,beast:105,lion:100,pool:90,roots:130,jackal:95,clone:115,wave:150,sun:230,mine:80,chunkey:70,sound:230,bigwave:210},LIGHT=new Set(['blade','arrow','ice','glob','hail','dart','feather']);
// shots with their own per-tick behaviour; returning false skips the normal hit check
const ZONES={
 hammer(s){if(G.tick%2)fx.wind({x:s.x,y:0,owner:s.owner,tall:40-s.y})},
 gaxe(s){s.vy+=.62;if(s.y>-24&&s.vy>0){fx.splash(s.x,20);fx.shards(s.x,-20,s.owner.def.col);shake(8);sfx('rock');s.life=0;return false}},
 // flies out, hangs spinning, then comes home
 shield(s,own){if(s.t>22&&s.t<150){s.vx*=.8;s.vy=Math.sin(s.t*.12)*.5}if(s.t>=150){const dx=own.x-s.x,dy=own.y-80-s.y,L=Math.hypot(dx,dy)||1;s.vx=dx/L*19;s.vy=dy/L*19;s.hits=Math.min(s.hits,2);if(L<42)s.life=0}},
 disc(s,own){if(s.t>74){const dx=own.x-s.x,dy=own.y-80-s.y,L=Math.hypot(dx,dy)||1;s.vx=lerp(s.vx,dx/L*13,.08);s.vy=lerp(s.vy,dy/L*13,.08);if(!s.back){s.back=1;s.hits=Math.min(s.hits,2)}if(L<50&&s.t>96)s.life=0}},
 incense(s){s.vx*=.93;s.y=Math.min(s.y+.25,-58)},
 // hangs still, then goes for the rival; only the dust gives it away
 unseen(s,own,o){if(s.t<44){if(s.t%5===0)add({k:'ink',x:s.x+rnd(-34,34),y:s.y+rnd(-34,34),vx:rnd(-1,1),vy:rnd(-1,1),life:18,r:rnd(3,7),c:'#fff6d8'});return false}if(s.t===44||!s.go){s.go=1;const dx=o.x-s.x,dy=o.y-70-s.y,L=Math.hypot(dx,dy)||1;s.vx=dx/L*27;s.vy=dy/L*27;sfx('whoosh',.6)}fx.wind({x:s.x,y:0,owner:own,tall:-s.y+50})},
 // the decoy: strike it and Amun is behind you
 statue(s,own,o){s.life--;own.hid=Math.max(own.hid,2);if(own.st==='atk'||own.st==='hit'||own.st==='fly'||own.st==='ult'){own.hid=0;s.life=0;fx.shards(s.x,s.y-60,own.def.hi);return false}
  const struck=o.st==='atk'&&o.mv&&o.t>=o.mv.a&&o.t<=o.mv.b&&Math.abs(o.x-s.x)<o.mv.r+20&&Math.abs(o.y-s.y)<110||['dance','vow','chariot','slam','dive','blaze','ult'].includes(o.st)&&o.t>8&&Math.abs(o.x-s.x)<80||G.shots.some(q=>q.owner===o&&q.m&&q.life>0&&!q.delay&&Math.abs(q.x-s.x)<q.r+24&&q.y>-160);
  if(struck&&!['cine','ko'].includes(own.st)){s.life=0;own.hid=0;fx.shards(s.x,s.y-60,own.def.hi);fx.text(s.x,s.y-160,'Behind you');sfx('break');o.mv=null;if(o.st==='atk')o.set('free');warp(own,o,o.x-o.f*72,o.y,false);own.f=Math.sign(o.x-own.x)||1;o.inv=0;hurt(own,o,{dmg:92,kb:[13,-11],st:48,heavy:1,fly:1},o.x,o.y-75);own.start('s1',o)}return false},
 burn(s,own,o){s.life--;if(s.t%12===0&&Math.abs(o.x-s.x)<s.r&&!o.air&&o.inv<=0&&!['ko','down','cine','held'].includes(o.st)){o.hp=Math.max(1,o.hp-8);o.flash=2;own.comboDmg+=8}return false},
 chunkey(s,own){if(Math.abs(s.x)>WALL-30&&Math.sign(s.vx)===Math.sign(s.x)){s.vx*=-1;s.turn=1;fx.splash(s.x,12);sfx('rock')}if(s.hits&&s.t-(s.hitT??=s.t)>34){s.hits=0;s.hitT=undefined;s.n=(s.n||0)+1;if(s.n>1)s.life=0}},
 bigwave(s,own){if(s.life<=2||Math.abs(s.x)>WALL){s.life=0;shot(own,{kind:'icewall',x:clamp(s.x,-WALL,WALL),y:0,r:52,life:210});fx.shards(s.x,-70,'#dff8ff');sfx('break');return false}},
 icewall(s,own,o){s.life--;if(!s.done&&s.t>6&&Math.abs(o.x-s.x)<58&&o.y>-120&&!['down','rise','held','ko','cine'].includes(o.st)&&o.inv<=0){s.done=1;s.life=Math.min(s.life,14);hurt(own,o,{dmg:26,kb:[0,0],st:30,proj:1,chill:3,stop:5},o.x,o.y-75)}for(const q of G.shots)if(q.owner!==own&&LIGHT.has(q.kind)&&Math.abs(q.x-s.x)<34&&q.y>-150){fx.block(q.x,q.y,1);q.life=0}return false},
};
function stepShots(){for(const s of G.shots){s.t++;const o=s.owner===G.a?G.b:G.a,own=s.owner,k=s.kind;
  if(ZONES[k]){if(ZONES[k](s,own,o)===false)continue}
  if(s.delay>0){s.delay--;s.life--;if(k==='sun'&&s.delay>12){s.x=lerp(s.x,o.x,.05)}continue}
  if(s.m&&!s.m.key)s.m.key=k;if(!s.began){s.began=1;s.t=0;if(k==='sun'){fx.boom(s.x,s.y,own.def,1.5);shake(14);sfx('boom')}if(k==='beam')sfx('zap');if(k==='clone')fx.puff(s.x,-60,own.def.hi,6)}
  if(s.home&&s.t>10||k==='orb'){const dx=o.x-s.x,dy=o.y-70-s.y,L=Math.hypot(dx,dy)||1,v=k==='orb'?2.8:12.5;s.vx=lerp(s.vx,dx/L*v,k==='orb'?.02:.09);s.vy=lerp(s.vy,dy/L*v,k==='orb'?.02:.09)}
  if((k==='chakram'||k==='hammer')&&s.t>17){const dx=own.x-s.x,dy=own.y-80-s.y,L=Math.hypot(dx,dy)||1;s.vx=lerp(s.vx,dx/L*20,.16);s.vy=lerp(s.vy,dy/L*20,.16);if(L<40&&s.t>24)s.life=0}
  if(k==='glob')s.vy+=.6;if(k==='sonic')s.r=24+s.t*2.6;
  s.x+=s.vx;s.y+=s.vy;s.life--;
  if(k==='blade'&&own.def.warp&&s.y>-14&&!s.stuck){s.stuck=1;s.vx=s.vy=0;s.y=-20;s.life=300;fx.splash(s.x,6)}
  if(LIGHT.has(k)&&!s.stuck&&s.y>0){fx.splash(s.x,k==='glob'?13:6);if(k==='glob')fx.ring(s.x,0,own.def.col,80);s.life=0}
  if(k==='gust'&&G.tick%2)fx.wind({x:s.x,y:0,owner:own,tall:-s.y+70});
  const tall=TALL[k],arm=k==='mine'?s.t>22:true;
  const near=!s.stuck&&arm&&Math.abs(o.x-s.x)<s.r+20&&(tall?o.y>-tall:Math.abs(o.y-66-s.y)<(k==='beam'?62:Math.min(s.r,60)+52));
  const can=s.multi?s.hits<s.multi&&s.t%s.every===0:k==='chakram'||k==='hammer'?s.hits<(s.t>17?2:1):!s.hits&&(k!=='sun'||s.t<8);
  if(near&&can&&s.life>0&&!['down','rise','held'].includes(o.st)&&!(k==='bubble'&&o.st==='bubbled')){const keep=own.x;
   if(!s.vx&&k!=='beam')own.x=own.x===o.x?o.x-1:own.x;
   if(hurt(own,o,s.m,o.x,o.y-75)){s.hits++;
    if(k==='bubble'&&(o.st==='hit'||o.st==='fly')){o.set('bubbled');o.vx=o.vy=0}
    if(k==='net'){s.life=0;if(o.st==='hit')o.net=o.stun}
    if(k==='blade'){s.life=0;if(own.def.warp)o.mark=300}
    if(k==='mine')fx.shards(s.x,-40,own.def.col);
    if(['raven','jackal','clone','lion','beast','quake','spark','stone','boulder','bubble','rose','ice','glob','hail','mine','dart','feather','gsword','gaxe','narwhal','unseen'].includes(k)){s.life=0;fx.puff(s.x,tall?-40:s.y,own.def.col,7)}}
   own.x=keep}
  if(LIGHT.has(k)&&!s.stuck)for(const q of G.shots)if(q.owner!==own&&LIGHT.has(q.kind)&&!q.stuck&&q.life>0&&s.life>0&&Math.hypot(q.x-s.x,q.y-s.y)<q.r+s.r){fx.block(s.x,s.y,1);q.life=s.life=0}
 }G.shots=G.shots.filter(s=>s.life>0)}

// Computer opponent: chooses a plan, then holds the same buttons a player would.
function think(f,o,lv){if(o.hid>0){const st=G.shots.find(q=>q.owner===o&&q.kind==='statue');f.ai.lx??=o.x;o=Object.assign(Object.create(o),{x:st?st.x:f.ai.lx})}else f.ai.lx=undefined;
 const I=f.in=blank(),A=f.ai,_=f.cpu=true,d=Math.abs(o.x-f.x),to=o.x>f.x?'r':'l',away=o.x>f.x?'l':'r',tap=k=>{if(!f.prev[k])I[k]=true};
 const block=[.18,.45,.72][lv],van=[.006,.02,.045][lv],react=[34,20,11][lv];
 if(f.st==='hit'||f.st==='fly'){if(f.taken>2&&Math.random()<van)tap('dash');return}

 if(f.def.warp){const s=ownBolt(f);if(s&&Math.abs(s.x-o.x)<150&&Math.random()<[.05,.14,.3][lv]){tap('throw');return}if(o.mark>0&&d>90&&f.st==='free'&&Math.random()<[.02,.09,.2][lv]){A.plan='strike';A.t=20;tap('dash');return}}
 if(f.st==='aim'){I.art=f.t<f.aimFor;return}
 if(f.st==='atk'){if(f.landed||Math.random()<.3){
   if(f.landed&&f.ki>=ULT&&Math.random()<[.02,.07,.14][lv]){tap('ult');return}
   if(f.landed&&f.ki>=ART+20&&f.mv.idx>=2&&Math.random()<.12){tap('art');return}
   if(f.landed&&f.mv.heavy&&f.t>f.mv.b&&!f.chased&&Math.random()<[.01,.04,.12][lv]){tap('dash');return}
   if(f.t>f.mv.c-4&&Math.random()<[.16,.5,.9][lv]){if(A.launch&&!f.air)I.u=true;tap('strike')}}return}
 const threat=(o.st==='atk'&&o.t<o.mv.b&&d<150)||o.st==='ult'||G.shots.some(s=>s.owner===o&&Math.abs(s.x-f.x)<150);
 if(threat&&A.seen!==o.t-G.tick){A.seen=o.t-G.tick;if(Math.random()<block){A.plan='guard';A.t=22;A.parry=Math.random()<[.03,.12,.3][lv]}}
 if(f.def.id==='perseus'&&threat&&f.ki>=ART&&f.st==='free'&&Math.random()<[.01,.03,.08][lv]){tap('art');return}
 if(--A.t<=0){A.t=react+rnd(16);A.launch=Math.random()<.35;const r=Math.random();
  if(o.st==='guard'&&d<120&&r<[.2,.45,.7][lv])A.plan='crush';
  else if(f.hp<AWAKEN-30&&!f.awoke&&d>230&&r<.75){A.plan='charge';A.t=75}
  else if(d>330)A.plan=r<.3&&f.ki<90?'charge':r<.5?'throw':r<.62&&f.ki>=ART?'art':r<.86?'dash':'run';
  else if(d>120)A.plan=r<.42?'dash':r<.72?'run':r<.82&&f.ki>=ART?'art':r<.92?'jump':'throw';
  else A.plan=r<[.42,.72,.86][lv]?'strike':r<.9?'back':'jump';
  if(A.plan==='charge')A.t+=30;A.did=0}
 switch(A.plan){
 case'guard':I.d=true;break;case'charge':I.charge=true;if(d<(f.hp<AWAKEN&&!f.awoke&&f.hold>20?95:170))A.t=0;break;
 case'throw':if(!A.did++)tap('throw');break;case'art':if(!A.did++)tap('art');break;
 case'dash':if(f.st==='dash'){if(d<170)tap('strike')}else if(!A.did++){I[to]=true;tap('dash')}else I[to]=true;if(d<95&&f.st==='free'){A.plan='strike'}break;
 case'run':I[to]=true;if(d<90)A.plan='strike';break;
 case'back':I[away]=true;break;
 case'jump':if(!A.did++)tap('u');I[to]=true;if(f.air&&d<110)tap('strike');break;
 case'crush':I.d=true;tap('strike');break;
 case'strike':if(d>100)I[to]=true;else{if(A.launch)I.u=true;tap('strike')}break}
}
