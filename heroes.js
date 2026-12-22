// The heroes. Class sets the strike rhythm; the hero adds a weapon, a Throw, an Art and one twist;
// `god` is what changes when they awaken: new name, colours, Throw, Art and longer reach.
// Traits read by fighters.js: armor, rage, charged, judge, sunrise, archer, chill, warp, airdash, maxPips, reach
const CLASSES={
 Striker:{tempo:.9,spd:1.13,pow:.92,chain:['slash','chop','rise','slash','back','Fchop'],launch:['Lfist',{r:94}],crush:'Cchop',rush:'Rclaw',air:['Ac','Aj','Ac','Zchop']},
 Titan:{tempo:1.05,spd:.93,pow:.92,armor:true,chain:['maul','hammer',['Fcleave',{dmg:66}]],launch:['Lfist',{dmg:42,r:98}],crush:['Cchop',{dmg:62}],rush:['Rbutt',{dmg:42}],air:['Aj',['Zchop',{dmg:58}]]},
 Caster:{tempo:.98,spd:.98,pow:1,chain:[['thrust',{r:122}],['wing',{r:108}],'low',['Fwing',{kb:[19,-8],r:124}]],launch:['Lwing',{r:98}],crush:['Cpalm',{r:112}],rush:'Rslide',air:['Aw','At','Zaxe']},
 Trickster:{tempo:.94,spd:1.09,pow:.96,chain:['jab','slash','low','spin','Fspin'],launch:'Lhand',crush:'Clow',rush:'Rkick',air:['Aj','As','Zaxe']},
};
const F=[
 {id:'draupadi',pow:0.92,name:'Draupadi',cls:'Striker',region:'Southern India',realm:'Granite',col:'#ff4fa0',hi:'#ffe0ee',gear:'draupadi',weapon:'chakrams',rage:.35,thr:'toss',
  twist:'Hits harder as her health drops.',throwInfo:'a chakram that returns',artInfo:'a cutting rush',
  god:{id:'kali',god:'kali',name:'Kali',ult:'Dance of Kali',col:'#ff3d6e',hi:'#ffd0dc',throwInfo:'three returning blades',artInfo:'a whirl of swords'}},
 {id:'beowulf',pow:0.81,name:'Beowulf',cls:'Titan',region:'Northern Europe',realm:'Norse',col:'#d98a3a',hi:'#ffe6c2',size:1.07,gear:'beowulf',weapon:'longsword',charged:true,thr:['toss',{dur:32,rel:12,c:26}],
  twist:'Every fifth hit calls lightning.',throwInfo:'a heavy spinning sword',artInfo:'a crushing grab that ignores guard',
  god:{id:'thor',god:'thor',name:'Thor',ult:'Fall of Mjolnir',col:'#4fc3ff',hi:'#f2fbff',thr:['toss',{dur:28,rel:9}],throwInfo:'a hammer that hits going out and coming back',artInfo:'a lightning slam that ignores guard'}},
 {id:'gilgamesh',pow:0.76,name:'Gilgamesh',cls:'Titan',region:'Sumer',realm:'Babylonian',col:'#3f7bff',hi:'#ffe9a0',size:1.08,gear:'gilgamesh',weapon:'greataxe',judge:true,thr:['toss',{dur:34,rel:13,c:28}],
  twist:'Land the same move on him three times and it backfires.',throwInfo:'a lobbed axe',artInfo:'a leaping slam',
  god:{id:'shamash',god:'shamash',name:'Shamash',ult:'The Sun Judges',col:'#ffb52e',hi:'#fff6d0',thr:['toss',{dur:30,rel:10}],throwInfo:'a slow saw of light that breaks guard',artInfo:'a slam that hits harder for every move the rival repeated'}},
 {id:'redhorn',pow:0.92,name:'Red Horn',cls:'Titan',region:'Mississippian North America',realm:'Cahokia',col:'#e0552b',hi:'#ffe2b8',size:1.05,spd:.97,gear:'redhorn',weapon:'warclub',thr:['toss',{dur:22,rel:7,c:14}],
  twist:'The quickest throw of any Titan.',throwInfo:'an atlatl dart',artInfo:'a chunkey stone that rolls and bounces back',
  god:{id:'birdman',god:'birdman',name:'Birdman',ult:'Through Three Worlds',col:'#ff7a3d',hi:'#fff0d8',jumps:3,thr:['toss',{dur:26}],throwInfo:'three wing blades',artInfo:'seizes the rival, flies up and dives'}},
 {id:'aurelian',name:'Aurelian',cls:'Titan',region:'Rome',realm:'Roman',unlock:true,col:'#c94fd6',hi:'#ffe08a',size:1.1,spd:.76,pow:1.02,gear:'sol',weapon:'whip',sunrise:true,burning:true,maxPips:1,
  thr:['thrust',{ext:1,dur:36,a:11,b:17,c:26,r:250,dmg:22,kb:[-15,-3],st:34,fly:false}],
  twist:'Slowest hero, with one vanish pip, but his power rises like the sun all round.',throwInfo:'a flaming whip that drags rivals in',artInfo:'a burst of fire around him',
  god:{id:'sol',god:'sol',name:'Sol Invictus',ult:'Unconquered Sun',col:'#ff7a1f',hi:'#ffe9a0',throwInfo:'a whip that leaves burning ground',artInfo:'a chariot charge'}},
 {id:'ram',pow:1.27,name:'Ram',cls:'Caster',region:'Northern India',realm:'Lanka',col:'#38c172',hi:'#fff6cf',gear:'rama',weapon:'bow',archer:true,thr:['toss',{dur:22,rel:7}],
  twist:'Hold Art to draw his bow: a full draw pierces and knocks down.',throwInfo:'a quick arrow',artInfo:'a bow shot you hold to draw',
  god:{id:'vishnu',god:'vishnu',name:'Vishnu',ult:'Stride Across the World',col:'#ffb62e',hi:'#fff3c4',archer:false,thr:['toss',{dur:30,rel:10}],throwInfo:'a huge discus that crosses the arena and returns',artInfo:'a wall of sound from his conch'}},
 {id:'sedna',pow:1.08,name:'Sedna',cls:'Caster',region:'Polar North',realm:'Inuit',col:'#7fe3ff',hi:'#f0fcff',gear:'sedna',weapon:'harpoon',hair:true,chill:true,thr:['toss',{dur:22}],
  twist:'Ice and heavy hits build chill. Three stacks freeze the rival.',throwInfo:'an ice shard',artInfo:'a wave',
  god:{id:'mother',god:'sedna',name:'Mother of the Sea',ult:'Mother of the Sea',col:'#5fd0ff',hi:'#f0fcff',thr:['toss',{dur:26}],throwInfo:'a charging narwhal',artInfo:'a great wave that freezes where it stops'}},
 {id:'perseus',pow:1.05,name:'Perseus',cls:'Trickster',region:'Mycenaean',realm:'Mycenae',col:'#ff8a5c',hi:'#fff0dc',gear:'perseus',weapon:'harpe',sandals:true,airdash:2,thr:['toss',{dur:24}],
  twist:'Winged sandals: a second dash in the air.',throwInfo:"Athena's shield, which hangs in the air and returns",artInfo:'a mirror stance that turns an attack back',
  god:{id:'zeus',god:'zeus',name:'Zeus',ult:'Wrath of Zeus',col:'#ffd21f',hi:'#fffbe0',warp:true,weapon:null,thr:'toss',throwInfo:'a thunderbolt. Throw again to teleport to it, or Dash to appear behind a marked rival',artInfo:'a drop from above'}},
 {id:'hatshepsut',pow:1.17,name:'Hatshepsut',cls:'Trickster',region:'Egypt',realm:'Deir el-Bahri',col:'#14c4ae',hi:'#ffe28a',gear:'hatshepsut',weapon:'khopesh',thr:['toss',{dur:26}],
  twist:'Unseen, her next strike hits 35% harder.',throwInfo:'incense that lingers and slows',artInfo:'vanish from sight',
  god:{id:'amun',god:'amun',name:'Amun',ult:'The Hidden One',col:'#23a5e8',hi:'#ffe28a',thr:['toss',{dur:26}],throwInfo:'an unseen wind that waits, then strikes',artInfo:'vanishes and leaves a statue. If the rival hits it, he strikes from behind'}},
];
function compile(f){const m={},add=(k,e,x={})=>{m[k]={...makeMove(e,f.tempo),key:k,...x}};
 f.chain.forEach((e,i)=>add('s'+i,e,{idx:i,next:i<f.chain.length-1?'s'+(i+1):null}));f.air.forEach((e,i)=>add('j'+i,e,{idx:i,next:i<f.air.length-1?'j'+(i+1):null}));
 add('launch',f.launch);add('crush',f.crush);add('rush',f.rush,{next:'s1'});add('thr',f.thr,{next:'s0'});m.thr.rel??=6;
 if(f.chill)for(const k in m)if(m[k].heavy)m[k].chill=1;return m}
F.forEach((h,i)=>{const f=F[i]={size:1,...CLASSES[h.cls],...h};f.ult=h.god.ult;f.mv=compile(f);f.god={...f,reach:1.22,...h.god,isGod:true};f.god.mv=compile(f.god)});
