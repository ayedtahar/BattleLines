/* The rules alone. No access to the page, so node can test them.
   Side 0 starts at the bottom of the board and moves up; side 1 starts at the top. */
const COLS=15, ROWS=16, CELLS=COLS*ROWS, NIGHTFALL=15;

/* Nothing is left to chance: the same attack always gives the same result.
   men: how many · armour, kit (weapons), morale, stamina: from 0 to 100, all worn down by fighting
   weapon: what it is good against is in match() · charge: extra attack, in percent, when it arrives at speed
   melee, shoot: share of the weapon's strength used hand to hand and at a distance · range: in cells · mv: cells per move
   skirmish: can still move after shooting · line: can advance as a line · closeOrder: protected by its neighbours · heavy: tires twice as fast uphill and in mud
   still: cannot shoot after moving · flat: cannot leave flat ground */
const TYPES={
  legion:    {name:'Cohort',men:1000,armour:65,weapon:'sword',kit:80,morale:85,stamina:90,charge:10,mv:2,line:1,closeOrder:1,note:'Drilled professionals with short swords and large shields.'},
  punic:     {name:'African veterans',men:1000,armour:65,weapon:'sword',kit:80,morale:90,stamina:90,charge:10,mv:2,line:1,closeOrder:1,note:'Hannibal’s own men. They hold their ranks like a legion.'},
  hoplite:   {name:'Hoplites',men:1000,armour:70,weapon:'spear',kit:75,morale:85,stamina:75,charge:15,mv:2,line:1,closeOrder:1,note:'Bronze, long spears and overlapping shields.'},
  phalanx:   {name:'Pike phalanx',men:1000,armour:50,weapon:'pike',kit:90,morale:85,stamina:80,charge:0,mv:2,line:1,closeOrder:1,note:'A hedge of long pikes. Unbeatable from the front on flat ground, helpless from behind.'},
  spearman:  {name:'Spearmen',men:1000,armour:50,weapon:'spear',kit:70,morale:70,stamina:80,charge:0,mv:2,line:1,closeOrder:1,note:'The backbone of most armies.'},
  foot:      {name:'Foot soldiers',men:1000,armour:40,weapon:'spear',kit:70,morale:80,stamina:95,charge:10,mv:2,line:1,closeOrder:1,note:'Light, quick to recover, and hard to discourage.'},
  militia:   {name:'Militia',men:1000,armour:25,weapon:'spear',kit:55,morale:55,stamina:75,charge:0,mv:2,line:1,closeOrder:1,note:'Willing but poorly trained. Good for holding a gap.'},
  wall:      {name:'Shield wall',men:1000,armour:75,weapon:'axe',kit:80,morale:90,stamina:80,charge:0,mv:1,line:1,closeOrder:1,note:'Long axes behind a wall of shields. Slow, and very hard to move.'},
  manatarms: {name:'Men-at-arms on foot',men:800,armour:90,weapon:'axe',kit:90,morale:85,stamina:70,charge:15,mv:2,line:1,heavy:1,note:'Knights fighting on foot in full armour. They are soon out of breath.'},
  warrior:   {name:'Warriors',men:1000,armour:25,weapon:'sword',kit:75,morale:75,stamina:85,charge:40,mv:2,line:1,note:'Terrible when they charge, fragile when you wait for them.'},
  persian:   {name:'Shield-bearers and archers',men:1000,armour:35,weapon:'bow',kit:70,morale:70,stamina:80,charge:0,mv:2,melee:.75,shoot:.5,range:3,line:1,note:'They shoot from behind tall wicker shields.'},
  velite:    {name:'Skirmishers',men:600,armour:20,weapon:'javelin',kit:75,morale:60,stamina:100,charge:0,mv:4,melee:.45,shoot:.65,range:2,skirmish:1,note:'They throw javelins from two cells away, then slip back behind the line.'},
  slinger:   {name:'Slingers',men:600,armour:10,weapon:'sling',kit:80,morale:65,stamina:100,charge:0,mv:4,melee:.4,shoot:.6,range:4,skirmish:1,note:'Trained from childhood. Their lead bullets fly as far as arrows.'},
  archer:    {name:'Archers',men:600,armour:15,weapon:'bow',kit:80,morale:60,stamina:85,charge:0,mv:3,melee:.35,shoot:.65,range:4,note:'Dangerous from afar, lost as soon as they are caught.'},
  longbow:   {name:'Longbowmen',men:800,armour:25,weapon:'longbow',kit:95,morale:80,stamina:90,charge:0,mv:3,melee:.6,shoot:.75,range:5,note:'Fast, powerful shooting, and they can fight hand to hand.'},
  crossbow:  {name:'Crossbowmen',men:600,armour:35,weapon:'crossbow',kit:85,morale:65,stamina:80,charge:0,mv:2,melee:.4,shoot:.85,range:4,still:1,note:'Bolts go through armour, but they cannot move and shoot in the same turn.'},
  cavalry:   {name:'Cavalry',men:500,armour:50,weapon:'lance',kit:75,morale:75,stamina:80,charge:35,mv:5,mounted:1,note:'Made to go round the line and strike from the side or behind.'},
  rider:     {name:'Riders',men:500,armour:45,weapon:'lance',kit:75,morale:85,stamina:90,charge:35,mv:6,mounted:1,note:'Fast horsemen with lances. Keep them together and choose the moment.'},
  lighthorse:{name:'Light horse',men:500,armour:15,weapon:'javelin',kit:75,morale:70,stamina:100,charge:10,mv:7,melee:.6,shoot:.55,range:3,skirmish:1,mounted:1,note:'The fastest riders on the board. They gallop in, throw their javelins and ride away.'},
  horsebow:  {name:'Horse archers',men:500,armour:25,weapon:'bow',kit:85,morale:75,stamina:95,charge:0,mv:6,melee:.45,shoot:.65,range:4,skirmish:1,mounted:1,note:'They shoot at the gallop, from far away, then ride off before anyone can catch them.'},
  companion: {name:'Companion cavalry',men:500,armour:60,weapon:'lance',kit:90,morale:95,stamina:85,charge:55,mv:5,mounted:1,note:'Shock cavalry in a wedge. One good charge can end the battle.'},
  knight:    {name:'Knights',men:500,armour:80,weapon:'lance',kit:90,morale:85,stamina:70,charge:60,mv:4,mounted:1,heavy:1,note:'The hardest charge of all, on open ground.'},
  cataphract:{name:'Armoured cavalry',men:500,armour:85,weapon:'lance',kit:85,morale:80,stamina:65,charge:45,mv:3,mounted:1,heavy:1,note:'Man and horse in armour. They hit hard, then need rest.'},
  mamluk:    {name:'Mamluks',men:500,armour:65,weapon:'lance',kit:90,morale:95,stamina:90,charge:40,mv:5,shoot:.55,range:3,mounted:1,note:'Trained since childhood with bow and lance.'},
  elephant:  {name:'Elephants',men:20,armour:60,weapon:'tusks',kit:90,morale:60,stamina:75,charge:40,mv:3,mounted:1,note:'When driven back they panic and trample everyone next to them.'},
  chariot:   {name:'Scythed chariots',men:50,armour:20,weapon:'blades',kit:90,morale:55,stamina:60,charge:70,mv:5,mounted:1,flat:1,note:'Blades on the wheels. They need flat ground and rarely come back.'},
  general:   {name:'General',men:100,armour:75,weapon:'sword',kit:80,morale:100,stamina:100,charge:0,mv:5,melee:.6,mounted:1,note:'Units beside him fight better and keep their courage. If he falls, the battle is lost.'},
};
const WEAPONS={sword:'Swords',spear:'Spears',pike:'Pikes',axe:'Axes and polearms',javelin:'Javelins',sling:'Slings',bow:'Bows',longbow:'Longbows',crossbow:'Crossbows',lance:'Lances',tusks:'Tusks',blades:'Blades'};
/* shown to the player: [good against, bad against] */
const ADVICE={sword:['spears and pikes, once past the points','pikes from the front, cavalry charging from the side'],spear:['cavalry coming from the front','swords, anyone behind them'],
  pike:['everyone in front, cavalry most of all','anyone at the side or behind, rough ground'],axe:['heavy armour','bows, cavalry from behind'],javelin:['elephants and chariots','cavalry, any close fight'],
  sling:['troops with little armour, even far away','heavy armour, any close fight'],
  bow:['troops with little armour','heavy armour, any close fight'],longbow:['almost everyone at a distance','cavalry that reaches them'],crossbow:['heavy armour','cavalry, any close fight'],
  lance:['archers, and anyone from the side or behind','spears and pikes from the front, woods, stakes'],tusks:['cavalry, whose horses are afraid, and infantry','javelins'],blades:['infantry in the open','javelins, rough ground']};
/* the same for each kind of unit, in a few words: [strong against, weak against]. tests/rules.js checks them against match() */
const EDGE={
  legion:['spearmen','pikes in front, flank and rear'],punic:['spearmen','pikes in front, flank and rear'],warrior:['spearmen, when charging','arrows, pikes in front'],
  hoplite:['cavalry in front','cavalry on flank and rear'],spearman:['cavalry in front','swords, flank and rear'],foot:['cavalry in front','swords, flank and rear'],militia:['cavalry in front','arrows, swords'],
  phalanx:['everyone in front','flank, rear, rough ground'],wall:['heavy armour, arrows','crossbows, flank and rear'],manatarms:['heavy armour, arrows','crossbows, mud and hills'],
  persian:['light troops, from afar','cavalry, heavy armour'],archer:['light troops, from afar','cavalry, heavy armour'],slinger:['light troops, from afar','cavalry, heavy armour'],
  longbow:['light troops, from very far','cavalry up close'],crossbow:['heavy armour, from afar','cavalry up close'],velite:['elephants, chariots','cavalry up close'],
  cavalry:['archers, flank and rear','spears, pikes in front'],rider:['archers, flank and rear','spears, pikes in front'],companion:['archers, flank and rear','spears, pikes in front'],
  knight:['archers, flank and rear','spears in front, crossbows'],cataphract:['archers, flank and rear','spears in front, crossbows'],mamluk:['archers, flank and rear','spears in front, crossbows'],
  lighthorse:['elephants, chariots','arrows, spears in front'],horsebow:['light troops, from afar','arrows, spears in front'],
  elephant:['cavalry, infantry','javelins'],chariot:['a charge on flat ground','javelins, spears in front'],general:['helping units beside him','standing alone'],
};
/* share of its men below which a unit runs, morale lost at once that drives it back */
const TOO_FEW=.25, SHOCK=30;
/* each fight a unit wins gives it a chevron, up to CHEVRONS. Each chevron: BONUS more morale and stamina, STEADY less morale lost
   (twice that when half its men are gone), and it can lose GRIT more of its men before it runs */
const CHEVRONS=3, BONUS=10, STEADY=.1, GRIT=.05;
/* in percent: how much each friend beside a general weakens the blows aimed at him */
const GUARD=12;
/* in percent: what an army twice as large adds to each attack, and the most it can add */
const DEEP=10, DEEPER=15;
const TERRAINS={'.':'Plain',h:'Hill',H:'High hill',f:'Wood',F:'Wooded hill',r:'River',g:'Bridge',M:'High mountain',m:'Mud',w:'Deep water',v:'Ravine',k:'Stakes',K:'Stakes on a hill'};
const LEVEL={h:1,F:1,K:1,H:2,M:3}, WOODS='fF', CLOSED='wvrM', STAKES='kK';

const col=i=>i%COLS, row=i=>Math.floor(i/COLS), cellAt=(c,r)=>c<0||r<0||c>=COLS||r>=ROWS?-1:r*COLS+c;
/* rows 1, 3, 5… stand half a cell to the right of the others */
const half=r=>Math.abs(r)%2;
/* left, right, up-left, up-right, down-left, down-right */
const ADJACENT=[...Array(CELLS).keys()].map(i=>{
  const c=col(i),r=row(i),k=half(r);
  return [[c-1,r],[c+1,r],[c-1+k,r-1],[c+k,r-1],[c-1+k,r+1],[c+k,r+1]].map(p=>cellAt(...p));
});
const neighbours=i=>ADJACENT[i].filter(j=>j>=0);
const cube=i=>{const r=row(i),q=col(i)-(r-(r&1))/2;return [q,r];};
const DISTANCES=Uint8Array.from({length:CELLS*CELLS},(_,n)=>{const [q,r]=cube(Math.floor(n/CELLS)),[s,t]=cube(n%CELLS);return (Math.abs(q-s)+Math.abs(r-t)+Math.abs(q+r-s-t))/2;});
const dist=(a,b)=>DISTANCES[a*CELLS+b];

const LETTERS={L:'legion',P:'punic',W:'warrior',V:'velite',A:'archer',s:'slinger',C:'cavalry',E:'elephant',G:'general',
  S:'spearman',F:'foot',R:'rider',H:'horsebow',K:'knight',B:'longbow',X:'wall',O:'hoplite',I:'phalanx',Q:'persian',
  J:'militia',M:'manatarms',U:'crossbow',N:'lighthorse',Y:'companion',Z:'cataphract',D:'mamluk',T:'chariot'};
const campOf=(B,c)=>B.camps?.[c]??(c?cellAt(7,2):cellAt(7,ROWS-3));
/* the difficulty is the morale of the computer's army. Two players, and the tests, play level 1 */
const LEVELS=[{name:'Easy',morale:.65},{name:'Normal',morale:1},{name:'Hard',morale:1.35}];
function setLevel(E,n,c){
  E.heart[c]=E.morale[c]=Math.round(BATTLES[E.b].morale[c]*LEVELS[n].morale); return E;
}
function newGame(k){
  const B=BATTLES[k], E={b:k,turn:1,side:0,u:[],morale:[...B.morale],heart:[...B.morale],losses:[0,0],over:null,n:0,size:[armySize(k,0),armySize(k,1)]};
  [B.them,B.us].forEach((l,s)=>l.forEach((line,r)=>[...line].forEach((x,c)=>{
    if(LETTERS[x]) place(E,LETTERS[x],s?0:1,cellAt(c,s?ROWS-l.length-(B.usRow||0)+r:r+(B.themRow||0)));
  })));
  for(const [t,c,x,y] of B.hidden||[]) place(E,t,c,cellAt(x,y)).w=1;
  for(const u of E.u){
    if(B.weary) u.stamina-=B.weary[u.c];
    if(B.weakWings===u.c&&u.t!=='general'&&(col(u.p)<5||col(u.p)>9)) u.morale=u.max.morale-=25;
  }
  E.full=[0,1].map(c=>armyForce(E,c).worth);
  return E;
}
/* men, armour, kit, morale, stamina: what is left of each, "max" the most it can have · xp: chevrons · face: the way it looks, in degrees, 90 is up
   m: cells moved · a: has attacked (2: has shot, and can still move) · o: has its order · r: has reformed
   s: has given itself away by fighting, and needs a quiet turn to disappear again · h: its order began out of sight · w: the computer keeps it in ambush */
const NUMBERS=['men','armour','kit','morale','stamina'];
function place(E,t,c,p){
  const max={}; for(const n of NUMBERS) max[n]=BATTLES[E.b].quality?.[c]?.[t]?.[n]??TYPES[t][n];
  max.men=Math.round(max.men*sizeOf(E,t,c)/10)*10||max.men;
  const u={id:E.n++,t,c,p,...max,max,xp:0,face:c?270:90,m:0,a:0,o:0,r:0,s:0,h:0,w:0};E.u.push(u);
  for(let n=BATTLES[E.b].veterans?.[c]?.[t]||0;n--;) promote(u);
  return u;
}
/* how many real men one man of TYPES stands for, so that each army is as large as it was. Elephants, chariots and generals are counted one by one */
const COUNTED=['elephant','chariot','general'], sizeOf=(E,t,c)=>COUNTED.includes(t)?1:E.size?.[c]??1;
function armySize(k,c){
  const B=BATTLES[k], all=[...(c?B.them:B.us).join('')].filter(x=>LETTERS[x]).map(x=>LETTERS[x]).concat((B.hidden||[]).filter(h=>h[1]===c).map(h=>h[0]),(B.reinforcements||[]).filter(r=>r.c===c).flatMap(r=>r.u.map(u=>u[0])));
  const sum=f=>all.filter(f).reduce((n,t)=>n+TYPES[t].men,0);
  return B.men?(B.men[c]-sum(t=>COUNTED.includes(t)))/sum(t=>!COUNTED.includes(t)):1;
}
/* what a unit is worth, in ordinary foot soldiers: its men, times what weapons, armour, courage and chevrons add. A horseman counts for two */
const WEIGHT={elephant:50,chariot:20};
const worth=u=>u.men*Math.max(1,(u.kit+u.armour+Math.min(u.morale,100))/150*(1+.15*u.xp)*(WEIGHT[u.t]||(TYPES[u.t].mounted?2:1)));
const armyForce=(E,c)=>E.u.filter(u=>u.c===c).reduce((a,u)=>({men:a.men+u.men,worth:a.worth+worth(u)}),{men:0,worth:0});
const ground=(E,i)=>BATTLES[E.b].map[row(i)][col(i)];
const level=(E,i)=>LEVEL[ground(E,i)]||0, inWood=(E,i)=>WOODS.includes(ground(E,i));
const unitAt=(E,i)=>E.u.find(u=>u.p===i);

/* ---- sight ----
   On open ground everybody sees everybody. Woods and hills hide what is behind them, unless you or the target stand higher.
   Troops inside a wood are seen from the next cell only, or from two cells by someone standing higher. */
const middle=i=>[col(i)+half(row(i))/2,row(i)*Math.sqrt(3)/2], SIGHT={};
function sightMap(k){
  const map=BATTLES[k].map.join(''); if(SIGHT[map]) return SIGHT[map];
  const lev=[...map].map(x=>LEVEL[x]||0), top=[...map].map((x,i)=>lev[i]+(WOODS.includes(x)?1:0)), T=new Uint8Array(CELLS*CELLS);
  const nearest=(x,y)=>{let b=0,d=9;const r=Math.round(y/(Math.sqrt(3)/2));for(let q=Math.max(0,r-1);q<=Math.min(ROWS-1,r+1);q++) for(let c=0;c<COLS;c++){const i=q*COLS+c,[a,e]=middle(i),z=(a-x)**2+(e-y)**2;if(z<d){d=z;b=i;}}return b;};
  for(let p=0;p<CELLS;p++) for(let q=0;q<CELLS;q++){
    const n=dist(p,q); if(n<2){T[p*CELLS+q]=1;continue;}
    if(WOODS.includes(map[q])&&(n>2||lev[p]<=lev[q])) continue;
    const high=Math.max(lev[p],lev[q]), [a,b]=middle(p), [c,d]=middle(q);
    /* two lines, a hair to each side: one clear line is enough */
    T[p*CELLS+q]=[-.02,.02].some(z=>{for(let i=1;i<n;i++){const x=a+(c-a)*i/n-(d-b)*z, y=b+(d-b)*i/n+(c-a)*z;if(top[nearest(x,y)]>high) return false;}return true;})?1:0;
  }
  return SIGHT[map]=T;
}
const weather=E=>{const w=BATTLES[E.b].fog;return w&&E.turn<=w.until?w.sight:99;};
const sees=(E,p,q)=>sightMap(E.b)[p*CELLS+q]===1&&dist(p,q)<=weather(E)+level(E,p);
const visible=(E,v,side)=>v.c===side||!!v.s||E.u.some(u=>u.c===side&&sees(E,u.p,v.p));
/* hidden by the ground itself, not only by fog: the start of an ambush */
const concealed=(E,u)=>{const T=sightMap(E.b);return !u.s&&!E.u.some(v=>v.c!==u.c&&T[v.p*CELLS+u.p]);};
/* what one side knows: its own units and the enemies it can see */
const known=(E,side)=>({...E,u:E.u.filter(v=>visible(E,v,side))});
const inContact=(E,i,c)=>neighbours(i).some(j=>{const v=unitAt(E,j);return v&&v.c!==c&&visible(E,v,c);});
/* 0 fresh, 1 a little tired, 2 tired, 3 exhausted */
const fatigue=u=>{const x=u.stamina/TYPES[u.t].stamina;return x<.25?3:x<.5?2:x<.8?1:0;};
const speed=u=>Math.max(1,TYPES[u.t].mv-(fatigue(u)===3?1:0));
const lose=(u,k,n)=>{u[k]=Math.max(0,u[k]-n);}, gain=(u,k,n)=>{u[k]=Math.min(u.max[k],u[k]+n);};
/* the side of v that p is on */
const angle=(p,q)=>{const [a,b]=middle(p),[c,d]=middle(q);return (Math.atan2(b-d,c-a)*180/Math.PI+360)%360;};
/* "rear" is kept for an enemy who has got past the line: behind the unit, and nearer than it to its own edge of the board */
const arc=(v,p)=>{const d=Math.abs((angle(v.p,p)-v.face+540)%360-180), past=v.c?row(p)<row(v.p):row(p)>row(v.p);return d<=65?'front':d>125&&past?'rear':'side';};
/* a unit that looks more or less ahead looks straight ahead, so that a line stays a line */
const look=(u,a)=>{const home=u.c?270:90;u.face=Math.abs((a-home+540)%360-180)<=65?home:Math.round(a/30)*30%360;};
const reach=(E,t,de,p)=>TYPES[t].range?TYPES[t].range+(level(E,de)>level(E,p)?1:0):0;
/* an army caught on the march is slower at first */
const pace=(E,u)=>{const s=BATTLES[E.b].slow;return Math.max(1,speed(u)-(s&&s.c===u.c&&E.turn<=s.until?1:0));};

/* what the next cell takes from the movement of a unit: open ground 1, a climb or a wood 2, mud 2, but 3 for horses in a wood and for heavy armour uphill or in mud */
function toll(E,u,i,j){const T=TYPES[u.t], s=ground(E,j);return Math.max(1,level(E,j)>level(E,i)?T.heavy?3:2:0,'fF'.includes(s)?T.mounted?3:2:0,s==='m'?T.heavy?3:2:0);}
/* reachable cells → [distance walked, cell before]. A unit with any movement left can always enter the next cell.
   Enemies out of sight are not avoided: you walk into them. */
function walk(E,u){
  const found=new Map();
  if(u.m||u.a===1) return found; /* a: 2 means that it has shot and may still ride or run away */
  const mv=pace(E,u), before=new Map([[u.p,-1]]), spent=new Map([[u.p,0]]), stages=Array.from({length:mv},()=>[]); stages[0].push([u.p,0]);
  /* the cells are left in the order of the movement already spent */
  for(let n=0;n<mv;n++) for(const [i,d] of stages[n]){
    if(spent.get(i)!==n||(i!==u.p&&inContact(E,i,u.c))) continue;
    for(const j of neighbours(i)){
      const s=ground(E,j), all=Math.min(mv,n+toll(E,u,i,j));
      if(all>=(spent.get(j)??99)||CLOSED.includes(s)||(TYPES[u.t].flat&&s!=='.')) continue;
      const x=unitAt(E,j); if(x&&x.c!==u.c&&visible(E,x,u.c)) continue;
      spent.set(j,all); before.set(j,i); if(!x||x.c!==u.c) found.set(j,[d+1,before]);
      if(all<mv) stages[all].push([j,d+1]);
    }
  }
  return found;
}
const reachable=(E,u)=>new Map([...walk(E,u)].map(([p,[d]])=>[p,d]));
/* fatigue of walking a path */
function effort(E,u,path){
  const k=TYPES[u.t].heavy?2:1, end=ground(E,path[path.length-1]);
  let n=path.length-1>=TYPES[u.t].mv&&TYPES[u.t].mv>1?1:0; /* each point costs 10 stamina */
  if(path.some((p,i)=>i&&level(E,p)>level(E,path[i-1]))) n+=k;
  if(end==='m') n+=k;
  return n;
}
const inCloseOrder=(E,u,p=u.p)=>TYPES[u.t].closeOrder&&!'fFm'.includes(ground(E,p))&&
  neighbours(p).filter(j=>{const v=unitAt(E,j);return v&&v!==u&&v.c===u.c&&TYPES[v.t].closeOrder;}).length>=2;

/* what a weapon is worth against a target, seen from one side of it: [reason, percent] */
function match(u,v,side,shot){
  const w=TYPES[u.t].weapon, V=TYPES[v.t], x=V.weapon, l=[], beast=v.t==='elephant'||v.t==='chariot';
  if(w==='javelin'&&beast) l.push(['Javelins against '+(v.t==='elephant'?'elephants':'chariots'),60]);
  if(shot){
    if(w==='bow'||w==='sling') l.push(v.armour>=60?[(w==='bow'?'Arrows':'Sling bullets')+' against heavy armour',-25]:v.armour<=30?[(w==='bow'?'Arrows':'Sling bullets')+' against light armour',20]:null);
    if(w==='longbow'&&v.armour<=30) l.push(['Arrows against light armour',20]);
    if(w==='crossbow'&&v.armour>=60) l.push(['Bolts through heavy armour',30]);
    return l.filter(Boolean);
  }
  if(w==='spear'&&V.mounted&&!beast) l.push(['Spears against horses',50]);
  if(w==='pike') l.push(V.mounted?['Pikes against horses',70]:['Long reach of the pikes',20]);
  if(w==='sword'&&(x==='spear'||(x==='pike'&&side!=='front'))) l.push(['Swords inside the spears',15]);
  if(w==='axe'&&v.armour>=60) l.push(['Axes against heavy armour',25]);
  if(TYPES[u.t].mounted&&u.t!=='general'&&side==='front'){
    if(x==='spear') l.push([w==='tusks'?'Elephants facing spears':'Horses facing spears',w==='tusks'?-10:-55]);
    if(x==='pike') l.push(['Horses facing pikes',-75]);
  }else if(side==='front'&&x==='pike'&&w!=='pike') l.push(['Facing the pikes',-35]);
  if(w==='lance'&&V.range&&!V.mounted) l.push(['Horsemen among shooters',40]);
  if(w==='tusks') l.push(V.mounted?['Horses fear elephants',35]:['Elephants against infantry',15]);
  return l;
}
const besideGeneral=(E,u,p=u.p)=>u.t!=='general'&&neighbours(p).some(j=>{const g=unitAt(E,j);return g&&g.c===u.c&&g.t==='general';});

/* one blow, without playing it. de and m weigh a move not played yet; back: it is the target striking back.
   Returns the reasons in percent, the men killed and the morale lost. */
function blow(E,u,v,o={}){
  const T=TYPES[u.t], de=o.de??u.p, m=o.m??u.m, D=dist(de,v.p), shot=D>1, mods=[];
  if(shot&&(!(reach(E,u.t,de,v.p)>=D)||(T.still&&m))) return null;
  const up=level(E,v.p)-level(E,de), surprise=o.back?false:u.o?!!u.h:concealed(E,u), side=o.back?'front':arc(v,de);
  const add=(t,n)=>{if(n) mods.push([t,n]);};
  for(const [t,n] of match(u,v,side,shot)) add(t,n);
  if(side==='side') add('From the side',25); if(side==='rear') add('From behind',60);
  if(surprise) add('Ambush',25);
  /* the larger army stands deeper: more men behind each man who fights */
  if(!COUNTED.includes(u.t)&&!COUNTED.includes(v.t)){
    const n=Math.max(-DEEPER,Math.min(DEEPER,Math.round(DEEP*Math.log2(u.max.men/TYPES[u.t].men/(v.max.men/TYPES[v.t].men)))));
    if(Math.abs(n)>1) add(n>0?'Deeper ranks':'Thinner ranks',n);
  }
  let charge=0;
  if(!shot){
    if(!o.back){
      const n=neighbours(v.p).filter(j=>{const w=unitAt(E,j);return w&&w.id!==u.id&&w.c===u.c;}).length;
      add('Friends around the target',Math.min(2,n)*10);
      /* horses do not run onto spears and pikes. From the side, some of the men have time to turn, unless another enemy already holds them */
      const held=neighbours(v.p).some(j=>{const w=unitAt(E,j);return w&&w.id!==u.id&&w.c===u.c;});
      const points=T.mounted&&T.weapon!=='tusks'&&['spear','pike'].includes(TYPES[v.t].weapon)&&(side==='front'||side==='side'&&!held&&!surprise);
      if(points&&side==='side') add('Some spears turn in time',-25);
      if(T.charge&&!points&&m>=(T.mounted?2:1)&&up<=0&&!inWood(E,v.p)&&ground(E,de)!=='m') add('Charge',charge=T.charge);
    }
    if(up<0) add('Fighting downhill',20);
    if(T.weapon==='pike'&&ground(E,de)!=='.') add('Pikes on rough ground',-50);
    if(T.mounted&&STAKES.includes(ground(E,v.p))) add('Horses against stakes',-50);
    if(T.mounted&&inWood(E,v.p)) add('Horses in a wood',-30);
    if(ground(E,de)==='m') add('Stuck in the mud',-25);
    if(side==='front'&&inCloseOrder(E,v)) add('Close ranks',-20);
  }else{
    add('Far away',-10*Math.max(0,D-2));
    if(BATTLES[E.b].rain) add('Rain on the bows',-30);
  }
  if(up>0) add('Target stands higher',-25);
  if(inWood(E,v.p)) add('Target among trees',-25);
  if(v.t==='general') add('His men protect him',-GUARD*Math.min(4,neighbours(v.p).filter(j=>unitAt(E,j)?.c===v.c).length));
  if(besideGeneral(E,u,de)) add('General beside it',15);
  const tired=fatigue(u); if(tired>1) add(tired===3?'Exhausted':'Tired',tired===3?-40:-20);
  const ready=o.back==='front'&&TYPES[v.t].mounted&&['spear','pike'].includes(T.weapon); /* horses that come at the points are hit first */
  if(o.back&&!ready) add(o.back==='side'?'Struck from the side':'Striking back',o.back==='side'?-50:-30);
  const base=Math.round(u.kit*.36*(shot?T.shoot:T.melee||1)*(.4+.6*u.men/u.max.men));
  const power=Math.max(1,Math.round(base*Math.max(.2,1+mods.reduce((a,x)=>a+x[1],0)/100))), stopped=Math.round(v.armour*.5);
  const share=power*(100-stopped)/1e4, men=Math.min(v.men,Math.max(1,Math.round(v.max.men*share)));
  const morale=Math.round((share*80+(side==='rear'?20:side==='side'?8:0)+(surprise?12:0)+charge/5)*(besideGeneral(E,v)?.7:1)*(1-steady(v)));
  return {shot,side,surprise,base,mods,power,stopped,men,morale};
}
/* share of the morale loss that experience spares, most of all when few are left */
const steady=v=>v.xp*STEADY*(v.men<v.max.men*.5?2:1);
const routs=u=>u.morale<=0||u.men<u.max.men*(TOO_FEW-GRIT*u.xp);
function promote(u){
  if(u.xp>=CHEVRONS) return false;
  u.xp++; u.max={...u.max,morale:u.max.morale+BONUS,stamina:u.max.stamina+BONUS}; gain(u,'morale',BONUS); gain(u,'stamina',BONUS); return true;
}
/* a whole exchange, played on copies: attack() does exactly what this announces */
function forecast(E,u,v,o={}){
  const D=blow(E,u,v,o); if(!D) return null;
  const a={...u,p:o.de??u.p}, d={...v}, free=retreatCell(E,v)>=0; let shaken=D.morale;
  const driven=D.morale>=SHOCK, trapped=driven&&!free; if(trapped) shaken+=15;
  lose(d,'men',D.men); lose(d,'morale',shaken); lose(d,'armour',3);
  lose(a,'kit',D.shot?7:3); lose(a,'stamina',D.shot?5:10); if(!D.shot) lose(d,'stamina',8);
  const killed=routs(d), pushed=!killed&&driven&&free; let back=null;
  if(!killed&&!pushed&&!D.shot&&!D.surprise&&D.side!=='rear'){
    back=blow(E,d,a,{back:D.side}); lose(d,'kit',2); lose(a,'men',back.men); lose(a,'morale',back.morale); lose(a,'armour',3);
  }
  const fell=!!back&&routs(a);
  /* the attacker wins if the enemy gives way, the defender if it holds and costs the attacker a larger share of his men */
  const won=killed||pushed||trapped&&!fell?a:fell||back&&back.men/a.max.men>D.men/d.max.men?d:null;
  const promoted=won&&promote(won)?(won===a?'attacker':'defender'):null;
  return {...D,morale:shaken,killed,pushed,trapped,back,fell,promoted,after:[a,d]};
}
function retreatCell(E,v){
  const s=v.c?-1:1, r=row(v.p);
  const l=neighbours(v.p).filter(j=>!unitAt(E,j)&&!CLOSED.includes(ground(E,j))&&!(TYPES[v.t].flat&&ground(E,j)!=='.')).map(j=>[(row(j)-r)*s*3-(inContact(E,j,v.c)?1:0),j]).filter(x=>x[0]>-3);
  return l.length?l.sort((a,b)=>b[0]-a[0])[0][1]:-1;
}
/* a unit runs away: the army loses heart, and so do the friends who see it, who may run in their turn */
function flee(E,v,ev){
  if(!E.u.includes(v)) return;
  const near=neighbours(v.p).map(j=>unitAt(E,j)).filter(w=>w&&w.c===v.c);
  E.u.splice(E.u.indexOf(v),1);
  E.morale[v.c]=Math.max(0,E.morale[v.c]-1);
  /* without its commander an army gives up at once */
  if(v.t==='general'){E.over??={g:1-v.c,cause:'general',fled:v.morale<=0};return;}
  for(const w of near) if(w.t!=='general'){lose(w,'morale',7);if(routs(w)&&E.u.includes(w)){ev.followed.push([w.t,w.c]);flee(E,w,ev);}}
}
function checkEnd(E){
  if(E.over) return;
  for(const c of [1-E.side,E.side]) if(E.morale[c]<=0||!E.u.some(u=>u.c===c)){E.over={g:1-c,cause:'rout'};return;}
}
const targets=(E,u,de=u.p)=>u.a?[]:E.u.filter(v=>v.c!==u.c&&(dist(de,v.p)===1||(reach(E,u.t,de,v.p)>=dist(de,v.p)&&!(TYPES[u.t].still&&(u.m||de!==u.p))))&&visible(E,v,u.c));

/* ---- actions: these change E ---- */
function giveOrder(E,u){if(!u.o){u.h=concealed(E,u)?1:0;u.o=1;}}
/* returns false, or the cells walked; "found" lists the hidden enemies met on the way */
function move(E,u,p){
  const w=walk(E,u).get(p); if(!w) return false;
  let path=[p]; while(path[0]!==u.p) path.unshift(w[1].get(path[0]));
  const lurking=E.u.filter(v=>v.c!==u.c&&!visible(E,v,u.c)), found=[];
  giveOrder(E,u);
  if(lurking.length) for(let i=1;i<path.length;i++){
    found.push(...lurking.filter(v=>dist(v.p,path[i])<=1));
    if(found.length){path=path.slice(0,i+1);while(path.length>1&&unitAt(E,path[path.length-1])) path.pop();break;}
  }
  u.p=path[path.length-1]; u.m=Math.max(1,path.length-1); lose(u,'stamina',10*effort(E,u,path));
  if(path.length>1) look(u,angle(path[path.length-2],u.p));
  return {path,found};
}
function attack(E,u,v){
  const x=forecast(E,u,v), dest=x.pushed?retreatCell(E,v):-1, [a,d]=x.after;
  const ev={u:u.id,v:v.id,nu:u.t,nv:v.t,cu:u.c,ou:v.p,de:u.p,shot:x.shot,side:x.side,surprise:x.surprise,mods:x.mods,power:x.power,men:x.men,morale:x.morale,trapped:x.trapped,hits:[[v.p,x.men]],followed:[]};
  giveOrder(E,u); u.a=x.shot&&TYPES[u.t].skirmish?2:1; u.s=2; look(u,angle(u.p,v.p));
  for(const n of [...NUMBERS,'max','xp']){u[n]=a[n];v[n]=d[n];}
  if(x.promoted) ev.promoted=x.promoted==='attacker'?u.id:v.id;
  E.losses[v.c]+=x.men;
  if(x.back){ev.back={men:x.back.men,morale:x.back.morale,mods:x.back.mods};ev.hits.push([u.p,x.back.men]);E.losses[u.c]+=x.back.men;}
  if(x.killed){ev.killed=v.morale<=0?'morale':'men';flee(E,v,ev);}
  else if(dest>=0){
    v.p=dest; ev.retreat=dest;
    if(v.t==='elephant'){ev.panic=true;for(const j of neighbours(dest)){const w=unitAt(E,j);if(w){const n=Math.round(w.max.men*.15);lose(w,'men',n);lose(w,'morale',10);E.losses[w.c]+=n;ev.hits.push([j,n]);if(routs(w)) flee(E,w,ev);}}}
  }
  if(x.fell){ev.fell=true;flee(E,u,ev);}
  checkEnd(E); return ev;
}
const canReform=(E,u)=>!u.r&&!u.m&&!u.a&&(u.morale<u.max.morale||u.stamina<u.max.stamina)&&!inContact(E,u.p,u.c);
function reform(E,u){if(!canReform(E,u)) return false; giveOrder(E,u); gain(u,'morale',25);gain(u,'stamina',30);gain(u,'kit',10);u.r=1;u.a=1;u.m=1; return true;}
/* at the end of its side's turn a unit turns towards the nearest enemy it knows of, unless one already stands in front of it.
   Infantry standing in a line keeps the line, and only turns against an enemy who touches it */
function turnAbout(E,u){
  const inLine=TYPES[u.t].line&&neighbours(u.p).some(j=>{const w=unitAt(E,j);return row(j)===row(u.p)&&w&&w.c===u.c&&TYPES[w.t].line;});
  const l=E.u.filter(v=>v.c!==u.c&&visible(E,v,u.c)).map(v=>[dist(u.p,v.p),arc(u,v.p)==='front'?0:1,v.id,v]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
  if(l.length&&l[0][1]&&(!inLine||l[0][0]===1)) look(u,angle(u.p,l[0][3].p));
}

/* the whole connected line steps one cell, slanting left (0) or right (1) */
function lineOf(E,u){
  if(!TYPES[u.t].line) return [];
  const l=[u];
  for(const x of l) for(const j of neighbours(x.p)){const v=unitAt(E,j); if(v&&v.c===u.c&&TYPES[v.t].line&&!l.includes(v)) l.push(v);}
  return l;
}
function linePlan(E,u,dir){
  const occupied=new Set(E.u.filter(x=>visible(E,x,u.c)).map(x=>x.p)), plan=[];
  for(const x of lineOf(E,u).sort((a,b)=>(row(a.p)-row(b.p))*(u.c?-1:1))){
    if(x.m||x.a||x.o||inContact(E,x.p,x.c)) continue;
    const j=ADJACENT[x.p][(u.c?4:2)+dir];
    if(j<0||CLOSED.includes(ground(E,j))||occupied.has(j)) continue;
    occupied.delete(x.p);occupied.add(j);plan.push([x.id,j]);
  }
  return plan;
}
function advanceLine(E,u,dir){
  const plan=linePlan(E,u,dir); if(plan.length<2) return false;
  /* whoever finds a hidden enemy in the way stays put */
  for(const [id,j] of plan){const x=E.u.find(y=>y.id===id);if(unitAt(E,j)) continue;giveOrder(E,x);lose(x,'stamina',10*effort(E,x,[x.p,j]));x.p=j;x.m=1;x.face=u.c?270:90;} return true;
}
function endTurn(E){
  const ev={}, B=BATTLES[E.b], c=E.side, x=unitAt(E,campOf(B,1-c));
  for(const u of E.u) if(u.c===c){
    /* a unit that did nothing gets its breath and its courage back, unless it is in contact or dying of thirst */
    if(!u.m&&!u.a&&B.thirst!==c&&!inContact(E,u.p,c)){gain(u,'stamina',12);gain(u,'morale',besideGeneral(E,u)?10:5);}
    turnAbout(E,u);
  }
  if(x&&x.c===c){E.morale[1-c]--;ev.looted=1-c;checkEnd(E);}
  if(E.over) return ev;
  E.side=1-c; if(!E.side) E.turn++;
  if(E.turn>NIGHTFALL){
    const r=E.morale.map((m,i)=>m/E.heart[i]);
    E.turn=NIGHTFALL;E.over={g:r[0]===r[1]?-1:r[0]>r[1]?0:1,cause:'night'};return ev;
  }
  for(const u of E.u) if(u.c===E.side) {u.m=u.a=u.o=u.h=0;u.s=Math.max(0,u.s-1);}
  for(const R of B.reinforcements||[]) if(R.turn===E.turn&&R.c===E.side){
    for(const [t,co,ra] of R.u){let p=cellAt(co,ra); if(unitAt(E,p)) p=neighbours(p).find(j=>!unitAt(E,j))??-1; if(p>=0) place(E,t,R.c,p);}
    ev.reinforcements=R.text; E.full[R.c]=Math.max(E.full[R.c],armyForce(E,R.c).worth);
  }
  const D=B.defect;
  if(D&&D.turn===E.turn&&D.c!==E.side){
    let n=0; for(const u of E.u) if(u.c===D.c&&u.t===D.t){u.c=1-D.c;u.m=u.a=u.o=u.s=u.h=0;n++;}
    if(n){E.morale[D.c]=Math.max(0,E.morale[D.c]-1);ev.reinforcements=D.text;checkEnd(E);}
  }
  return ev;
}
