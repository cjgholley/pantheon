// The heroes. Class sets the strike rhythm; the hero adds a weapon, a Throw, an Art and one twist;
// `god` is what changes when they awaken: new name, colours, Throw, Art and longer reach.
// Traits read by fighters.js: armor, rage, charged, judge, sunrise, archer, chill, warp, airdash, maxPips, reach, outwit, spearman, auto, wheels, vary, wrestle, troops, captor, undying, owl
const CLASSES={
 Striker:{tempo:.9,spd:1.13,pow:.92,chain:['slash','chop','rise','slash','back','Fchop'],launch:['Lfist',{r:94}],crush:'Cchop',rush:'Rclaw',air:['Ac','Aj','Ac','Zchop']},
 Titan:{tempo:1.05,spd:.93,pow:.92,armor:true,chain:['maul','hammer',['Fcleave',{dmg:66}]],launch:['Lfist',{dmg:42,r:98}],crush:['Cchop',{dmg:62}],rush:['Rbutt',{dmg:42}],air:['Aj',['Zchop',{dmg:58}]]},
 Caster:{tempo:.98,spd:.98,pow:1,chain:[['thrust',{r:122}],['wing',{r:108}],'low',['Fwing',{kb:[19,-8],r:124}]],launch:['Lwing',{r:98}],crush:['Cpalm',{r:112}],rush:'Rslide',air:['Aw','At','Zaxe']},
 Trickster:{tempo:.94,spd:1.09,pow:.96,chain:['jab','slash','low','spin','Fspin'],launch:'Lhand',crush:'Clow',rush:'Rkick',air:['Aj','As','Zaxe']},
 // sets a rule on the fight. Each hero brings a different rule; when it pays off, call mark(f) and all their hits grow stronger
 Arbiter:{marks:.07,tempo:1,spd:1.02,pow:1,chain:[['thrust',{r:112}],'back','maul',['Fcleave',{dmg:60,kb:[16,-11]}]],launch:['Lfist',{r:100}],crush:['Cpalm',{r:108}],rush:'Rthrust',air:['Aj','At','Zchop']},
 // outside the other classes, and meant to be too strong
 Special:{tempo:.95,spd:1.1,pow:1,armor:true,chain:['slash','maul','slash','hammer','spin',['Fcleave',{dmg:80}]],launch:['Lfist',{dmg:42,r:104}],crush:['Cchop',{dmg:66}],rush:['Rbutt',{dmg:46}],air:['Aj','As','Aj',['Zchop',{dmg:62}]]},
};
const F=[
 {id:'gilgamesh',pow:.86,name:'Gilgamesh',cls:'Titan',region:'Sumer',realm:'Uruk',col:'#3f7bff',hi:'#ffe9a0',size:1.08,gear:'gilgamesh',weapon:'greataxe',duo:true,thr:['toss',{dur:26,rel:8,c:20}],
  twist:'Fights with Enkidu, who joins in at the end of a combo. If Enkidu is knocked out, he is gone for five seconds and Gilgamesh hits 15% harder.',throwInfo:'Enkidu, who charges in and clubs the rival twice. The second blow breaks a guard',artInfo:'a leap from Enkidu\'s hands into a crushing slam',
  god:{id:'shamash',god:'shamash',ultKey:'sunroad',name:'Shamash',ult:'The Road of the Sun',col:'#ffb52e',hi:'#fff6d0',thr:['toss',{dur:30,rel:10}],hold:'saw',throwInfo:'a slow saw of light that breaks guard',artInfo:'a giant cedar of Lebanon, felled with Enkidu so it crashes down on the rival',heavyInfo:'he draws the saw of light and grinds it down through the rival'}},
 {id:'ramesses',pow:1.09,name:'Ramesses II',cls:'Striker',region:'Egypt',realm:'Abu Simbel',col:'#d9a520',hi:'#fff0c0',gear:'ramesses',weapon:'kingkhopesh',bowman:true,thr:['toss',{dur:30,rel:11,c:22}],
  twist:'The charioteer. While driving, Throw fires arrows, Strike leaps off with a slash and Jump hops down.',throwInfo:'two quick arrows',artInfo:'his war chariot, which tramples the rival, then wheels round for a second pass',
  god:{id:'anubis',god:'anubis',name:'Anubis',bowman:false,ult:'Weighing of the Heart',col:'#14c4ae',hi:'#d8fff6',thr:['toss',{dur:28}],throwInfo:'a sarcophagus that bursts up and shuts the rival inside. They can mash to get out',hold:'soul',artInfo:'three jackals in a line',heavyInfo:'he pulls the soul out of the rival and strikes that, which also costs them belief'}},
 {id:'hammurabi',pow:1.21,name:'Hammurabi',cls:'Arbiter',region:'Babylon',realm:'Babylon',col:'#3fae7a',hi:'#eafff0',gear:'hammurabi',weapon:'sceptre',eye:true,thr:['toss',{dur:26,rel:9}],
  twist:'The lawgiver. Break his law and lightning strikes you, and he earns a mark. Each mark makes him hit 7% harder, up to five a round.',throwInfo:'a law stone that bans jumping, then guarding, then dashing. Rivals can smash it',artInfo:'a ghost of the rival, hitting as hard as the last combo he took',
  god:{id:'marduk',god:'marduk',name:'Marduk',ult:'Fall of Tiamat',col:'#4d7dff',hi:'#e6edff',hold:'winds',thr:['toss',{dur:28,rel:9}],throwInfo:'a law that drops on the rival, and all three can stand at once',artInfo:'his snake-dragon, who charges',heavyInfo:'winds lift the rival into his arrow'}},
 {id:'tukulti',pow:1.12,name:'Tukulti-Ninurta',cls:'Caster',region:'Assyria',realm:'Ashur',col:'#b03a6e',hi:'#ffe28a',gear:'tukulti',weapon:'banner',troops:true,thr:['toss',{dur:18,rel:3,c:12}],
  twist:'Commander: his fourth Strike in a row sends out a squad who chase the rival. His heavy is a soldier swinging a mace from low to high.',throwInfo:'three archers who step up and loose a quick volley',artInfo:'a battering ram that breaks guard',
  god:{id:'ninurta',god:'ninurta',name:'Ninurta',ult:'The Flood-Storm',col:'#c98a2e',hi:'#fff0c4',thr:['toss',{dur:28}],throwInfo:'Sharur, the mace that hunts the rival',hold:'mace',artInfo:'boulders that rain across the arena, nearest first',heavyInfo:'three blows of Sharur that hammer the rival into the ground'}},
 {id:'baal',pow:.8,name:'Baal',cls:'Special',region:'Canaan',realm:'Ugarit',extra:true,col:'#b87a3a',hi:'#ffe9a0',gear:'baal',weapon:'twinclubs',bronze:true,storm:true,maxPips:4,thr:['toss',{dur:28}],
  twist:'Unlockable, and far too strong. Shrugs off light attacks as he swings, and his belief fills by itself.',throwInfo:'both clubs, which fly back to him and hit again on the way',artInfo:'a gale that shoves the rival away',
  god:{id:'baalgod',god:'baal',name:'Baal Unbound',ult:'Rider of the Clouds',col:'#6f8bff',hi:'#fff3c4',thr:['toss',{dur:26}],throwInfo:'a hurled thunderbolt that knocks the rival down',hold:'clap',artInfo:'a lightning spear that falls where the rival stands',heavyInfo:'both clubs slammed together on the rival in a thunderclap'}},
 {id:'hupasiya',pow:1.24,name:'Hupasiya',cls:'Trickster',region:'Hittite Anatolia',realm:'Hattusa',col:'#a8325a',hi:'#ffe0c4',gear:'hupasiya',weapon:'rope',captor:true,thr:['toss',{dur:26}],
  twist:'Hits 25% harder on a rival who is roped, drunk or slowed.',throwInfo:'a rope net that holds the rival',artInfo:'a wine jar trap. Rivals who touch it get left and right mixed up',
  god:{id:'tarhunna',god:'tarhunna',name:'Tarhunna',ult:'The Storm Bulls',col:'#5a9be0',hi:'#fff6cf',thr:['toss',{dur:26}],throwInfo:'a three-pronged thunderbolt that sticks in the ground',hold:'lasso',artInfo:'lightning ropes between the planted bolts',heavyInfo:'a lightning lasso that swings the rival round and slams them'}},
];
// Who is in the trial, in menu order
const PACKS=[
 {name:'Near East',ids:['ramesses','gilgamesh','tukulti','hupasiya','hammurabi','baal'],a:'gilgamesh',b:'hammurabi'}
];
{const O=PACKS.flatMap(p=>p.ids);F.splice(0,F.length,...F.filter(f=>O.includes(f.id)));F.sort((a,b)=>O.indexOf(a.id)-O.indexOf(b.id))}
function compile(f){const m={},add=(k,e,x={})=>{m[k]={...makeMove(e,f.tempo),key:k,...x}};
 f.chain.forEach((e,i)=>add('s'+i,e,{idx:i,next:i<f.chain.length-1?'s'+(i+1):null}));f.air.forEach((e,i)=>add('j'+i,e,{idx:i,next:i<f.air.length-1?'j'+(i+1):null}));
 add('launch',f.launch);add('crush',f.crush);{const[n,o={}]=[].concat(f.chain[f.chain.length-1]);add('heavy',[n,o],{next:'s0'});const h=m.heavy;Object.assign(h,{gb:true,heavy:true,fly:true,dmg:Math.round(h.dmg*1.3),r:h.r+16})}add('rush',f.rush,{next:'s1'});add('thr',f.thr,{next:'s0'});if(f.spearman)add('swr',['Rclaw',{dmg:34,r:104,dur:30}],{next:'s2'});m.thr.rel??=6;if(f.bowman){const h=m.thr;h.keys=[[0,'draw'],[h.rel+8,'draw'],[h.dur,'idle']]}if(f.troops)for(const k of['heavy','crush']){const h=m[k];h.keys=h.keys.map((q,i,A)=>i===A.length-1?q:[q[0],q[1][0]==='w'?'casthi':'cast']);h.ext=true;h.fly=true;h.kb=k==='heavy'?[5,-19]:[4,-15];h.r=Math.max(h.r,132)}
 if(f.chill)for(const k in m)if(m[k].heavy)m[k].chill=1;return m}
F.forEach((h,i)=>{const f=F[i]={size:1,...CLASSES[h.cls],...h};f.ult=h.god.ult;f.last='s'+(f.chain.length-1);f.mv=compile(f);if(f.sword){f.sword={...f.sword,last:'s'+(f.sword.chain.length-1),mv:compile({...f,...f.sword})};f.spear={armor:f.armor,spd:f.spd,last:f.last,mv:f.mv}}f.god={...f,reach:1.22,...h.god,isGod:true};f.god.mv=compile(f.god)});
