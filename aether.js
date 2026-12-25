// The look of the gods: see-through, shimmering with shifting light. And the fire on Shamash's weapons.
const AW=2000,AH=1560,AK=.72,AY=1330;let aeCv;
const aeHue=(T,i,a)=>`hsla(${250+78*Math.sin(T*.9+i*1.35)|0},90%,74%,${a})`;
// tints whatever is already on the canvas; nothing outside the figure changes
function aether(h,w,H,T,k=1,lite){h.save();h.setTransform(1,0,0,1,0,0);h.globalAlpha=1;h.globalCompositeOperation='source-atop';
 let q=h.createLinearGradient(w*.2,0,w*.8,H);for(let i=0;i<=5;i++)q.addColorStop(i/5,aeHue(T,i,.27*k));h.fillStyle=q;h.fillRect(0,0,w,H);
 for(const[o,sp,W]of lite?[[0,.34,.07]]:[[0,.34,.07],[.45,.34,.035],[.7,.21,.05]]){const c=((T*sp+o)%1)*1.5-.25;q=h.createLinearGradient(0,H,w*.6,0);const s=x=>clamp(x,0,1);q.addColorStop(s(c-W),'rgba(255,255,255,0)');q.addColorStop(s(c),`rgba(240,252,255,${.5*k})`);q.addColorStop(s(c+W),'rgba(255,255,255,0)');h.fillStyle=q;h.fillRect(0,0,w,H)}
 h.fillStyle='#fff';for(let i=0;i<(lite?22:70);i++){const a=Math.sin(T*3.1+i*2.3);if(a<.2)continue;h.globalAlpha=a*.85;h.beginPath();h.arc(w*(.2+(i*.6180339%1)*.6),((i*.7548776-T*.05)%1+1)%1*H,w*(.0011+(i%3)*.0007),0,TAU);h.fill()}h.restore()}
const drawGod0=drawGod;
drawGod=function(g,c){const q=c.god;if(!q||q.rise<=0||q.fade<=0)return;
 if(c.small){drawGod0(g,c);aether(g,g.canvas.width,g.canvas.height,c.t,1,1);return}
 const cv=aeCv??=layer(AW*AK|0,AH*AK|0,()=>{}),h=cv.getContext('2d'),X=godX(c),T=c.t,f=q.fade,col=GODS[c.a.def.god].col;
 h.setTransform(1,0,0,1,0,0);h.clearRect(0,0,cv.width,cv.height);h.setTransform(AK,0,0,AK,(AW/2-X)*AK,AY*AK);
 // the figure alone goes on the layer; its glow goes straight to the stage
 q.fade=1;c.small=2;drawGod0(h,c);c.small=0;q.fade=f;aether(h,cv.width,cv.height,T);
 glow(g,X,-330+(1-q.rise)*760,640,col,.6*f);const put=(x,y)=>g.drawImage(cv,X-AW/2+x,-AY+y,AW,AH);g.save();
 g.globalCompositeOperation='lighter';for(const s of[-1,1]){g.globalAlpha=(.15+.07*Math.sin(T*5+s))*f;put(s*(13+7*Math.sin(T*2.6)),-6+Math.sin(T*3.4+s)*7)}
 g.globalCompositeOperation='source-over';g.globalAlpha=f*(.8+.05*Math.sin(T*3));put(0,0);g.restore();g.globalAlpha=1};
// an awakened hero carries a little of the same light
const drawBody0=drawBody;
drawBody=function(g,f){if(f.awake&&f.k&&f.hid<=0){const T=G.tick/60,z=9*f.def.size;g.save();for(const s of[-1,1]){g.save();g.translate(s*(5+2.5*Math.sin(T*4)),-2+Math.sin(T*5+s)*3);g.globalAlpha=.42;const c=aeHue(T*1.6,s*1.5,1);strokes(g,f.k,z+5,c);g.fillStyle=c;g.beginPath();g.arc(f.k.hd.x,f.k.hd.y,14*f.def.size,0,TAU);g.fill();g.restore()}
  for(let i=0;i<7;i++){const u=(T*.7+i/7)%1;g.globalAlpha=(1-u)*.9;g.fillStyle=i%2?'#fff':aeHue(T,i,1);g.beginPath();g.arc(f.x+Math.sin(i*2.4+T*2)*38,f.y-8-u*150,2.6*(1-u)+.8,0,TAU);g.fill()}g.restore()}drawBody0(g,f)};

// ---------- fire ----------
const FIRE=['#ff4a12','#ff8a1f','#ffc83d','#fff3c4'];
// flames all round a circle
const fireRing=(g,x,y,R,n,L=.55)=>{const T=G.tick;for(let p=0;p<3;p++)for(let i=0;i<n;i++){g.save();g.translate(x,y);g.rotate((i+p*.33)*TAU/n+T*.05*(p%2?-1:1));tongue(g,0,-R*.82,R*(.24-p*.05),R*(L-p*.13)*(1+.32*Math.sin(T*.55+i*2.1+p)),Math.sin(T*.4+i*1.7)*R*.2,FIRE[p]);g.restore()}};
const blazeRow=(g,x0,x1,y,h,n,k=0)=>{const T=G.tick;for(let p=0;p<3;p++)for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+.5+p*.25)/n),w=Math.abs(x1-x0)/n;tongue(g,x,y,w*(.8-p*.18),h*(1-p*.27)*(.72+.38*Math.sin(T*.42+i*2.3+p+k)),Math.sin(T*.3+i+k)*w*.6,FIRE[p])}};
const bigSaw=BIG.shamash;BIG.shamash=(g,col,hi,q)=>{const T=G.tick;for(let i=0;i<4;i++)glow(g,-14,-90-i*90,130,'#ff7a1f',.5);
 for(let p=0;p<3;p++)for(let i=0;i<9;i++){const y=-60-i*36;for(const s of[-1,1]){g.save();g.translate(s*(s<0?34:14),y);g.rotate(s*(.75-p*.12));tongue(g,0,8,20-p*5,(104-p*28)*(1+.3*Math.sin(T*.5+i*1.9+s+p)),Math.sin(T*.4+i)*16,FIRE[p]);g.restore()}}
 bigSaw(g,col,hi,q);tongue(g,0,-370,20,120*(1+.25*Math.sin(T*.6)),Math.sin(T*.4)*20,FIRE[2]);g.strokeStyle='#ff8a1f';g.lineWidth=7;g.beginPath();g.moveTo(2,-70);g.quadraticCurveTo(10,-220,2,-350);g.stroke()};
const shotSaw=SHOTART.saw;SHOTART.saw=(g,s)=>{const d=Math.sign(s.vx||1);for(let i=0;i<8;i++){const u=i/8;g.globalAlpha=(1-u)*.8;g.fillStyle=FIRE[i%3];g.beginPath();g.arc(s.x-d*(20+u*150),s.y+Math.sin(G.tick*.5+i*2)*20*u,26*(1-u)+4,0,TAU);g.fill()}g.globalAlpha=1;fireRing(g,s.x,s.y,60,11);shotSaw(g,s)};
const axe0=ARMS.greataxe;ARMS.greataxe=(g,f,k,at,ln,sh,rim,c)=>{const hot=!rim&&f.def.god==='shamash'&&!G.shots.some(q=>q.owner.side===f.side&&q.kind==='gaxe'),z=f.blaze||1;if(hot)at(k.hf,k.wa,()=>{const T=G.tick;g.translate(34,-10*f.f);g.rotate(-k.wa);glow(g,0,0,60*z,'#ff7a1f',.85);for(let p=0;p<3;p++)for(let i=0;i<5;i++){g.save();g.rotate((i-2)*.42);tongue(g,0,9*z,(11-p*2.6)*z,(46-p*11-Math.abs(i-2)*7)*z*(1+.28*Math.sin(T*.6+i*2+p)),Math.sin(T*.5+i)*8*z,FIRE[p]);g.restore()}});axe0(g,f,k,at,ln,sh,rim,c)};
