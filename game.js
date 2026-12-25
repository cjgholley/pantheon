// Loop, rounds, input, sound and menus.
const $=i=>document.getElementById(i);
let AC,master,noise,muted=false;
function audio(){if(!AC)try{AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:.5;const cp=AC.createDynamicsCompressor();master.connect(cp);cp.connect(AC.destination);noise=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{AC=null}AC?.resume?.()}
function burst(f,q,len,vol,f2=f,type='bandpass',at=0){const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(b);b.connect(g);g.connect(master);s.start(t,Math.random()*.3,len)}
function tone(f,f2,len,vol,type='sine',at=0){const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(master);o.start(t);o.stop(t+len)}
const SFX={whoosh:r=>burst(900*r,1.2,.14,.35,300*r),dash:()=>burst(500,.8,.2,.5,2400),jump:()=>burst(400,1,.12,.3,1200),land:r=>{burst(500*r,.7,.12,.3,120);tone(110*r,50,.1,.35)},
 hit:r=>{burst(2400*r,.7,.06,1,600);burst(500,.6,.09,.7,140);tone(230*r,62,.12,.9,'triangle')},heavy:r=>{burst(3200,.6,.05,1);burst(1100*r,.4,.32,1.2,90);tone(170,28,.42,1.3);tone(380*r,55,.13,.5,'square')},drum:r=>{tone(130*r,52,.22,1.1);burst(900,1,.05,.6,300)},parry:()=>{tone(1760,1740,.5,.3);tone(2640,2600,.4,.18);burst(5200,2,.12,.7);tone(120,40,.25,.8)},block:()=>{tone(1250,820,.09,.28,'square');burst(3200,3,.07,.5)},
 break:()=>{burst(4200,1,.32,.8,700);tone(700,90,.3,.4,'sawtooth')},vanish:()=>{burst(300,.6,.24,.8,3400);tone(900,300,.12,.2)},cast:()=>{tone(180,620,.22,.35,'sawtooth');burst(700,1,.3,.6,2600)},ready:()=>{tone(330,1320,.5,.3,'sawtooth');tone(660,1980,.6,.2)},
 charge:r=>tone(120*r,190*r,.22,.22,'triangle'),zap:()=>{burst(5200,.6,.12,.7,1500);tone(1900,120,.13,.3,'sawtooth')},rock:()=>burst(260,.8,.2,1,70),boom:()=>{burst(700,.3,.9,1.2,45,'lowpass');tone(110,24,.8,1.2)}};
function sfx(n,r=1){if(AC&&!muted&&G.state!=='demo')SFX[n](r)}
// drum loop
let beat=0,beatT=0;function music(){if(!AC||muted||G.paused||G.state!=='fight'||G.cine){beatT=0;return}const n=AC.currentTime;if(!beatT)beatT=n+.05;while(beatT<n+.12){const at=beatT-n,b=beat%16;if([0,3,6,8,11,14].includes(b))tone(b%8?92:72,42,.24,.42,'sine',at);if([4,12,13].includes(b))burst(420,1.4,.1,.16,200,'bandpass',at);const m=[0,0,3,0,5,0,3,0,7,0,5,0,3,0,-2,0][b];if(b%2===0&&(beat>>4)%4>1)tone(196*2**(m/12),196*2**(m/12),.2,.07,'triangle',at);beat++;beatT+=.128}}

const pick={pack:0,seen:{},a:1,b:4,mode:'cpu',lvl:1};try{Object.assign(pick,JSON.parse(localStorage.pantheonTrial||'{}'))}catch{}
if(!F[pick.a])pick.a=0;if(!F[pick.b])pick.b=1;if(!PACKS[pick.pack])pick.pack=0;
const packOf=i=>PACKS.findIndex(p=>p.ids.includes(F[i].id)),heroAt=id=>F.findIndex(f=>f.id===id);
if(packOf(pick.a)!==pick.pack)pick.a=heroAt(PACKS[pick.pack].a);if(packOf(pick.b)!==pick.pack)pick.b=heroAt(PACKS[pick.pack].b);
const G={state:'demo',mode:'cpu',t:0,tick:0,stop:0,flash:0,shots:[],cine:null,sm:0,impact:0,impT:-99,clock:99,round:1,paused:false,slow:1,a:null,b:null};
function setup(a,b,state,mode){G.a=new Fighter(F[a],0);G.b=new Fighter(F[b],1);G.mode=mode;G.round=1;round(state)}
function round(state){for(const f of[G.a,G.b])f.reset();G.state=state;G.t=0;G.clock=99;G.shots=[];G.cine=null;G.stop=0;G.slow=1;G.timeup=false;G.winner=null;parts.length=0;cam.x=0;cam.z=1;for(const f of[G.a,G.b])animate(f)}
function knockout(w,l){if(G.state==='demo'){round('demo');return}if(G.state!=='fight')return;G.winner=w;G.loser=l;l.set('ko');l.hp=0;if(l.y>=0&&!w.cineEnd)l.y=-2;l.vy=Math.min(l.vy,-8);w.wins++;G.state='ko';G.t=0;G.slow=.25;fx.flash(.8);shake(24);sfx('boom')}
function timeUp(){const d=G.a.hp+G.a.arm-G.b.hp-G.b.arm;G.timeup=true;G.state='ko';G.t=0;G.winner=d>0?G.a:d<0?G.b:null;G.loser=d>0?G.b:G.a;if(G.winner)G.winner.wins++;else{G.a.wins++;G.b.wins++}}

// gamepad rumble
function rumble(v){if(G.state!=='demo')for(const q of pads())try{q.vibrationActuator?.playEffect('dual-rumble',{duration:140,strongMagnitude:v,weakMagnitude:v*.6})?.catch?.(()=>{})}catch{}}
function tick(){G.tick++;if(G.impact>0)G.impact--;const{a,b}=G;
 if(G.stop>0){G.stop--;stepFx();updateCam();return}
 if(G.sm>0)G.sm--;G.t++;readInputs();
 if(G.cine)stepCine();else{
  if(G.state==='intro'){a.in=blank();b.in=blank();if(G.t>(G.mode==='train'?40:75)){G.state='fight';G.t=0}}
  if(G.state==='ko'||G.state==='over'){a.in=blank();b.in=blank();if(G.t===26)G.slow=1;if(G.t>70&&G.winner&&G.winner.st==='free'&&!G.winner.air)G.winner.set('win');
   if(G.state==='ko'&&G.t>200){const m=Math.max(a.wins,b.wins);if(m>=2&&a.wins!==b.wins){G.state='over';G.t=0;$('eh').textContent=(G.mode==='duo'?G.winner===a?'Player 1 wins':'Player 2 wins':G.winner===a?'You win':'You lose')+' '+a.wins+' to '+b.wins;$('end').hidden=false;$('again').focus()}else{G.round++;round('intro');return}}}
  step(a,b);if(!G.cine)step(b,a);if(!G.cine){separate(a,b);stepShots()}
  if(G.state==='fight'){if(G.mode==='train'){for(const f of[a,b])if(!f.taken&&f.st==='free'&&!(f===a?b:a).combo){f.hp=Math.min(1000,f.hp+12);if(f.hp>=1000)f.arm=Math.min(f.armMax,f.arm+6)}a.ki=Math.min(100,a.ki+.35)}else if((G.clock-=1/60)<=0&&!G.cine){G.clock=0;timeUp()}}
 }
 animate(a);animate(b);stepFx();updateCam()}

let last=0,acc=0;
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000);last=n;music();if(G.paused)return;if(G.state==='demo')menuTop=$('panel').getBoundingClientRect().top/innerHeight*H;acc+=dt*G.slow*(G.sm>0&&!G.stop&&!G.cine?.4:1);while(acc>=1/60){acc-=1/60;tick()}draw()}

// input
const base={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',Space:'dash'},right={KeyJ:'strike',KeyK:'throw',KeyL:'art',KeyI:'ult',KeyU:'charge'},arr={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'};
const MAPS={solo:{...base,...right,...arr,ShiftLeft:'dash'},left:{...base,KeyF:'strike',KeyG:'throw',KeyH:'art',KeyT:'ult',KeyR:'charge'},right:{...arr,...right,KeyO:'dash',Numpad1:'strike',Numpad2:'throw',Numpad3:'art',Numpad5:'ult',Numpad4:'charge',Numpad0:'dash'}};
const down=new Set(),taps=new Set(),touch=new Set();
const pads=()=>{try{return[...navigator.getGamepads()].filter(Boolean)}catch{return[]}};
const PAD={0:'u',1:'throw',2:'strike',3:'art',4:'charge',5:'dash',6:'d',7:'ult',12:'u',13:'d',14:'l',15:'r'};
function readPad(g,I){if(!g)return;for(const i in PAD)if(g.buttons[i]?.pressed)I[PAD[i]]=true;if(g.axes[0]<-.4)I.l=true;if(g.axes[0]>.4)I.r=true;if(g.axes[1]>.6)I.d=true}
function readInputs(){const{a,b,mode}=G;if(G.state==='demo'){think(a,b,2);think(b,a,2);return}
 const get=map=>{const I=blank();for(const k in map)if(down.has(k)||taps.has(k))I[map[k]]=true;return I},ps=pads();
 a.in=get(mode==='duo'?MAPS.left:MAPS.solo);for(const k of touch)a.in[k]=true;
 if(mode==='duo'){b.in=get(MAPS.right);if(ps.length>1){readPad(ps[0],a.in);readPad(ps[1],b.in)}else readPad(ps[0],b.in)}
 else{readPad(ps[0],a.in);if(mode==='train')b.in=blank();else think(b,a,pick.lvl)}taps.clear()}
const playing=()=>G.state!=='demo'&&!G.paused&&$('end').hidden;
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'&&G.state!=='demo'){if(!$('pause').hidden)resume();else if(G.state!=='demo'&&$('end').hidden)pause();return}
 if(!playing()||e.ctrlKey||e.metaKey)return;if(MAPS.solo[e.code]||MAPS.left[e.code]||MAPS.right[e.code]){e.preventDefault();if(!e.repeat){down.add(e.code);taps.add(e.code)}}});
addEventListener('keyup',e=>down.delete(e.code));
addEventListener('blur',()=>{down.clear();touch.clear();if(playing()&&G.state==='fight')pause()});
document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();touch.add(k)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>touch.delete(k)});

// menus
$('kt').innerHTML=[['Move','A / D','A / D','← / →','Left stick'],['Jump (twice in air)','W','W','↑','A'],['Guard','S','S','↓','LT'],['Switch sides (up close)','Away + J','Away + F','Away + J','Away + X'],['Strike (hold: heavy)','J','F','J or num 1','X'],['Throw','K','G','K or num 2','B'],['Art (30 belief)','L','H','L or num 3','Y'],['Ultimate (75 belief)','I','T','I or num 5','RT'],['Call on your god (hold)','U','R','U or num 4','LB'],['Dash / vanish','Space','Space','O or num 0','RB'],['Pause','Esc','Esc','Esc','']].map(r=>'<tr>'+r.map(c=>`<td>${c}</td>`).join('')+'</tr>').join('');
function portrait(c,d){const g=c.getContext('2d'),f=new Fighter(d,0);f.x=0;f.pose=P.idle.slice();f.hip=-52;for(let i=0;i<30;i++){place(f);tails(f)}g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(1.5,0,0,1.5,c.width/2-6,c.height-10);drawFighter(g,f)}
function build(id,key){$(id).innerHTML=F.map((f,i)=>`<button data-i="${i}" aria-label="${f.name}" title="${f.name}" style="--k:${f.col}"><canvas width="170" height="230" aria-hidden="true"></canvas></button>`).join('');$(id).insertAdjacentHTML('beforeend','<button class="rnd" aria-label="Random fighter" title="Random fighter">?</button>');$(id).lastChild.onclick=()=>{const q=PACKS[pick.pack].ids;pick[key]=heroAt(q[Math.random()*q.length|0]);sync()};$(id).querySelectorAll('button[data-i]').forEach((b,i)=>{const c=b.firstChild;c.width=260;c.height=240;c.style.objectFit='cover';portrait(c,F[i]);b.onclick=()=>{pick[key]=i;sync()}})}
function sync(){for(const[id,k,n]of[['p1','a','i1'],['p2','b','i2']]){$(id).querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===pick[k]);b.hidden=b.dataset.i!==undefined&&packOf(i)!==pick.pack});const q=F[pick[k]];$(n.replace('i','n')).innerHTML=`${q.name} <span>${q.cls==='Special'?'★ Special':q.cls}, ${q.region}. Awakens into ${q.god.name}</span>`;$(n).innerHTML=`${q.twist} <b>Throw:</b> ${q.throwInfo}. <b>Art:</b> ${q.artInfo}.<br><b>As ${q.god.name}:</b> Throw is ${q.god.throwInfo}. Art ${/^(a|an) /.test(q.god.artInfo)?'is ':''}${q.god.artInfo}.${q.god.heavyInfo?` <b>Hold Strike:</b> ${q.god.heavyInfo}.`:''}`}
 for(const[id,k]of[['mode','mode'],['lvl','lvl']])$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(pick[k])));
 $('lvl').style.visibility=pick.mode==='cpu'?'':'hidden';$('l1').textContent=pick.mode==='duo'?'Player 1':'Your hero';$('l2').textContent=pick.mode==='duo'?'Player 2':pick.mode==='train'?'Dummy':'Rival';try{localStorage.pantheonTrial=JSON.stringify(pick)}catch{}}
$('mode').onclick=e=>{if(e.target.dataset.v){pick.mode=e.target.dataset.v;sync()}};$('lvl').onclick=e=>{if(e.target.dataset.v){pick.lvl=+e.target.dataset.v;sync()}};
const coarse=matchMedia('(pointer:coarse)').matches;
function fight(){audio();$('menu').hidden=true;$('end').hidden=true;$('touch').hidden=!coarse;$('pz').hidden=!coarse;document.activeElement?.blur();down.clear();setup(pick.a,pick.b,'intro',pick.mode)}
function menu(){$('menu').hidden=false;$('end').hidden=$('pause').hidden=$('touch').hidden=$('pz').hidden=true;G.paused=false;setup(pick.a,pick.b,'demo','cpu')}
function pause(){G.paused=true;$('pause').hidden=false;$('quit').hidden=G.state==='demo';$('resume').textContent=G.state==='demo'?'Close':'Resume';$('resume').focus()}
function resume(){G.paused=false;$('pause').hidden=true;down.clear();document.activeElement?.blur()}
$('go').onclick=fight;$('again').onclick=fight;$('tomenu').onclick=menu;$('quit').onclick=menu;$('how').onclick=pause;$('pz').onclick=pause;$('resume').onclick=resume;
$('snd').onclick=()=>{muted=!muted;if(master)master.gain.value=muted?0:.5;$('snd').textContent='Sound: '+(muted?'off':'on')};
build('p1','a');build('p2','b');sync();setup(pick.a,pick.b,'demo','cpu');requestAnimationFrame(frame);
