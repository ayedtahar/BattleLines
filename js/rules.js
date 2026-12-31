/* The rules alone. No access to the page, so node can test them.
   Side 0 starts at the bottom of the board and moves up; side 1 starts at the top. */
const COLS=9, ROWS=12, CELLS=COLS*ROWS, ORDERS=4, NIGHTFALL=24, TIRED=3, EXHAUSTED=5, SPENT=6;

/* f: strength · mv: cells per move · d: dice in contact · shot/range: dice and distance when shooting
   toHit: die score that wounds THIS unit · line: can advance as a line
   closeOrder: protected by its neighbours · charge: +1 die after moving
   heavy: armour that tires men twice as fast uphill and in mud · pike: helpless off flat ground
   still: cannot shoot after moving · flat: cannot leave flat ground */
const TYPES={
  legion:  {name:'Cohort',f:4,mv:2,d:3,toHit:5,line:1,closeOrder:1,note:'Slow and solid. Very hard to break from the front when its neighbours cover it.'},
  punic:   {name:'African veterans',f:4,mv:2,d:3,toHit:5,line:1,closeOrder:1,note:'Hannibal’s own men. They hold their ranks like a legion.'},
  spearman:{name:'Spearmen',f:4,mv:2,d:3,toHit:4,line:1,closeOrder:1,note:'The backbone of most armies. Safe in a line, exposed alone.'},
  foot:    {name:'Foot soldiers',f:4,mv:2,d:3,toHit:4,line:1,closeOrder:1,note:'Spear and round shield. Safe in a line, exposed alone.'},
  wall:    {name:'Shield wall',f:4,mv:1,d:3,toHit:5,line:1,closeOrder:1,note:'Moves one cell at a time. Nothing holds a hill better.'},
  warrior: {name:'Warriors',f:4,mv:2,d:3,toHit:4,line:1,charge:1,note:'Terrible when they charge, fragile when you wait for them.'},
  velite:  {name:'Velites',f:3,mv:3,d:1,shot:2,range:2,toHit:4,note:'Throw javelins from two cells away, then slip back behind the line.'},
  archer:  {name:'Archers',f:3,mv:2,d:1,shot:2,range:3,toHit:4,note:'Shoot from three cells away. Lost as soon as they are caught.'},
  longbow: {name:'Longbowmen',f:3,mv:2,d:2,shot:3,range:3,toHit:4,note:'Three dice from three cells away, and ready to fight hand to hand.'},
  cavalry: {name:'Cavalry',f:3,mv:4,d:3,toHit:5,charge:1,mounted:1,note:'Rides round the line and hits the flank. Wasted against close ranks.'},
  rider:   {name:'Riders',f:3,mv:4,d:3,toHit:5,charge:1,mounted:1,note:'Fast horsemen with lances. Keep them together and choose the moment.'},
  horsebow:{name:'Horse archers',f:3,mv:4,d:1,shot:2,range:2,toHit:4,mounted:1,note:'Ride in, shoot, and stay out of reach.'},
  knight:  {name:'Knights',f:3,mv:3,d:4,toHit:5,charge:1,mounted:1,note:'The hardest charge of all, on open ground.'},
  elephant:{name:'Elephants',f:3,mv:3,d:4,toHit:4,charge:1,mounted:1,note:'When driven back they panic and wound every unit next to them.'},
  hoplite: {name:'Hoplites',f:4,mv:2,d:3,toHit:5,line:1,closeOrder:1,note:'Bronze, long spears and overlapping shields. Very strong side by side.'},
  phalanx: {name:'Pike phalanx',f:4,mv:1,d:4,toHit:5,line:1,closeOrder:1,pike:1,note:'A hedge of long pikes. Nothing faces it on flat ground; rough ground breaks it up.'},
  persian: {name:'Shield-bearers and archers',f:4,mv:2,d:2,shot:1,range:2,toHit:4,line:1,note:'They shoot from behind tall wicker shields, but suffer hand to hand.'},
  militia: {name:'Militia',f:3,mv:2,d:2,toHit:4,line:1,closeOrder:1,note:'Willing but poorly trained. Good for holding a gap, not for winning.'},
  manatarms:{name:'Men-at-arms on foot',f:4,mv:2,d:4,toHit:5,line:1,heavy:1,note:'Knights fighting on foot. Terrible at close range, slow to recover their breath.'},
  crossbow:{name:'Crossbowmen',f:3,mv:2,d:1,shot:3,range:3,toHit:4,still:1,note:'Three dice from three cells away, but they cannot shoot in a turn when they move.'},
  lighthorse:{name:'Light horse',f:3,mv:5,d:2,shot:1,range:2,toHit:4,mounted:1,note:'The fastest riders on the board. They throw javelins and slip away.'},
  companion:{name:'Companion cavalry',f:3,mv:4,d:4,toHit:5,charge:1,mounted:1,note:'Shock cavalry in a wedge. One good charge can end the battle.'},
  cataphract:{name:'Armoured cavalry',f:3,mv:3,d:4,toHit:5,charge:1,mounted:1,heavy:1,note:'Man and horse in armour. They hit hard, then need rest.'},
  mamluk:  {name:'Mamluks',f:3,mv:4,d:3,shot:2,range:2,toHit:5,charge:1,mounted:1,note:'Trained since childhood with bow and lance. Good at everything.'},
  chariot: {name:'Scythed chariots',f:2,mv:4,d:4,toHit:4,charge:1,mounted:1,flat:1,note:'Blades on the wheels. They need flat ground and rarely come back.'},
  general: {name:'General',f:2,mv:4,d:1,toHit:5,note:'+1 die for the units beside him. Losing him costs two morale.'},
};
const TERRAINS={'.':'Plain',h:'Hill',H:'High hill',f:'Wood',F:'Wooded hill',r:'River',g:'Crossing',m:'Mud',w:'Deep water',v:'Ravine',k:'Stakes',K:'Stakes on a hill'};
const LEVEL={h:1,F:1,K:1,H:2}, WOODS='fF', CLOSED='wv', STAKES='kK';

const col=i=>i%COLS, row=i=>Math.floor(i/COLS), cellAt=(c,r)=>c<0||r<0||c>=COLS||r>=ROWS?-1:r*COLS+c;
/* left, right, up-left, up-right, down-left, down-right */
const ADJACENT=[...Array(CELLS).keys()].map(i=>{
  const c=col(i),r=row(i),k=r%2;
  return [[c-1,r],[c+1,r],[c-1+k,r-1],[c+k,r-1],[c-1+k,r+1],[c+k,r+1]].map(p=>cellAt(...p));
});
const neighbours=i=>ADJACENT[i].filter(j=>j>=0);
const cube=i=>{const r=row(i),q=col(i)-(r-(r&1))/2;return [q,r];};
const DISTANCES=Uint8Array.from({length:CELLS*CELLS},(_,n)=>{const [q,r]=cube(Math.floor(n/CELLS)),[s,t]=cube(n%CELLS);return (Math.abs(q-s)+Math.abs(r-t)+Math.abs(q+r-s-t))/2;});
const dist=(a,b)=>DISTANCES[a*CELLS+b];

const LETTERS={L:'legion',P:'punic',W:'warrior',V:'velite',A:'archer',C:'cavalry',E:'elephant',G:'general',
  S:'spearman',F:'foot',R:'rider',H:'horsebow',K:'knight',B:'longbow',X:'wall',O:'hoplite',I:'phalanx',Q:'persian',
  J:'militia',M:'manatarms',U:'crossbow',N:'lighthorse',Y:'companion',Z:'cataphract',D:'mamluk',T:'chariot'};
const campOf=(B,c)=>B.camps?.[c]??(c?4:CELLS-5);
const ordersFor=E=>{const s=BATTLES[E.b].slow;return s&&s.c===E.side&&E.turn<=s.until?s.orders:ORDERS;};
function newGame(k){
  const B=BATTLES[k], E={b:k,turn:1,side:0,orders:ORDERS,u:[],morale:[...B.morale],losses:[0,0],over:null,n:0};
  [B.them,B.us].forEach((l,s)=>l.forEach((line,r)=>[...line].forEach((x,c)=>{
    if(LETTERS[x]) place(E,LETTERS[x],s?0:1,cellAt(c,s?ROWS-l.length-(B.usRow||0)+r:r+(B.themRow||0)));
  })));
  for(const [t,c,x,y] of B.hidden||[]) place(E,t,c,cellAt(x,y)).w=1;
  for(const u of E.u){
    if(B.weary) u.e=B.weary[u.c];
    if(B.weakWings===u.c&&u.t!=='general'&&(col(u.p)<2||col(u.p)>6)) u.f--;
  }
  E.orders=ordersFor(E);
  return E;
}
/* f: strength left · m: cells moved · a: has attacked · o: has its order · r: has reformed · e: fatigue
   s: has given itself away by fighting, and needs a quiet turn to disappear again · h: its order began out of sight · w: the computer keeps it in ambush */
function place(E,t,c,p){const u={id:E.n++,t,c,p,f:TYPES[t].f,m:0,a:0,o:0,r:0,e:0,s:0,h:0,w:0};E.u.push(u);return u;}
const ground=(E,i)=>BATTLES[E.b].map[row(i)][col(i)];
const level=(E,i)=>LEVEL[ground(E,i)]||0, inWood=(E,i)=>WOODS.includes(ground(E,i));
const unitAt=(E,i)=>E.u.find(u=>u.p===i);

/* ---- sight ----
   On open ground everybody sees everybody. Woods and hills hide what is behind them, unless you or the target stand higher.
   Troops inside a wood are seen from the next cell only, or from two cells by someone standing higher. */
const middle=i=>[col(i)+(row(i)%2)/2,row(i)*Math.sqrt(3)/2], SIGHT={};
function sightMap(k){
  if(SIGHT[k]) return SIGHT[k];
  const map=BATTLES[k].map.join(''), lev=[...map].map(x=>LEVEL[x]||0), top=[...map].map((x,i)=>lev[i]+(WOODS.includes(x)?1:0)), T=new Uint8Array(CELLS*CELLS);
  const nearest=(x,y)=>{let b=0,d=9;const r=Math.round(y/(Math.sqrt(3)/2));for(let q=Math.max(0,r-1);q<=Math.min(ROWS-1,r+1);q++) for(let c=0;c<COLS;c++){const i=q*COLS+c,[a,e]=middle(i),z=(a-x)**2+(e-y)**2;if(z<d){d=z;b=i;}}return b;};
  for(let p=0;p<CELLS;p++) for(let q=0;q<CELLS;q++){
    const n=dist(p,q); if(n<2){T[p*CELLS+q]=1;continue;}
    if(WOODS.includes(map[q])&&(n>2||lev[p]<=lev[q])) continue;
    const high=Math.max(lev[p],lev[q]), [a,b]=middle(p), [c,d]=middle(q);
    /* two lines, a hair to each side: one clear line is enough */
    T[p*CELLS+q]=[-.02,.02].some(z=>{for(let i=1;i<n;i++){const x=a+(c-a)*i/n-(d-b)*z, y=b+(d-b)*i/n+(c-a)*z;if(top[nearest(x,y)]>high) return false;}return true;})?1:0;
  }
  return SIGHT[k]=T;
}
const weather=E=>{const w=BATTLES[E.b].fog;return w&&E.turn<=w.until?w.sight:99;};
const sees=(E,p,q)=>sightMap(E.b)[p*CELLS+q]===1&&dist(p,q)<=weather(E)+level(E,p);
const visible=(E,v,side)=>v.c===side||!!v.s||E.u.some(u=>u.c===side&&sees(E,u.p,v.p));
/* hidden by the ground itself, not only by fog: the start of an ambush */
const concealed=(E,u)=>{const T=sightMap(E.b);return !u.s&&!E.u.some(v=>v.c!==u.c&&T[v.p*CELLS+u.p]);};
/* what one side knows: its own units and the enemies it can see */
const known=(E,side)=>({...E,u:E.u.filter(v=>visible(E,v,side))});
const inContact=(E,i,c)=>neighbours(i).some(j=>{const v=unitAt(E,j);return v&&v.c!==c&&visible(E,v,c);});
const speed=u=>Math.max(1,TYPES[u.t].mv-(u.e>=EXHAUSTED?1:0));
const tire=(u,n)=>{u.e=Math.min(SPENT,u.e+n);};
const reach=(E,t,de,p)=>TYPES[t].range?TYPES[t].range+(level(E,de)>level(E,p)?1:0):0;
const orderCost=(E,u)=>u.o?0:1;

/* reachable cells → [distance walked, cell before]. Enemies out of sight are not avoided: you walk into them. */
function walk(E,u){
  const found=new Map();
  if(u.m||u.a||E.orders<orderCost(E,u)) return found;
  const mv=speed(u); let frontier=[[u.p,0]]; const done=new Map([[u.p,-1]]);
  while(frontier.length){
    const next=[];
    for(const [i,d] of frontier) for(const j of neighbours(i)){
      const s=ground(E,j);
      if(done.has(j)||CLOSED.includes(s)||(TYPES[u.t].flat&&s!=='.')) continue;
      const x=unitAt(E,j); if(x&&x.c!==u.c&&visible(E,x,u.c)) continue;
      done.set(j,i); if(!x||x.c!==u.c) found.set(j,[d+1,done]);
      if(d+1<mv&&!'frmF'.includes(s)&&level(E,j)<=level(E,i)&&!inContact(E,j,u.c)) next.push([j,d+1]);
    }
    frontier=next;
  }
  return found;
}
const reachable=(E,u)=>new Map([...walk(E,u)].map(([p,[d]])=>[p,d]));
/* fatigue of walking a path */
function effort(E,u,path){
  const k=TYPES[u.t].heavy?2:1, end=ground(E,path[path.length-1]);
  let n=path.length-1>=TYPES[u.t].mv&&TYPES[u.t].mv>1?1:0;
  if(path.some((p,i)=>i&&level(E,p)>level(E,path[i-1]))) n+=k;
  if('rm'.includes(end)) n+=k;
  return n;
}
const inCloseOrder=(E,u,p=u.p)=>TYPES[u.t].closeOrder&&!'rfFm'.includes(ground(E,p))&&
  neighbours(p).filter(j=>{const v=unitAt(E,j);return v&&v!==u&&v.c===u.c&&TYPES[v.t].closeOrder;}).length>=2;

/* dice u rolls against v; de/m let the caller weigh a move not played yet */
function dice(E,u,v,o={}){
  const T=TYPES[u.t], de=o.de??u.p, m=o.m??u.m, D=dist(de,v.p), shot=D>1, mods=[];
  if(shot&&(!(reach(E,u.t,de,v.p)>=D)||(T.still&&m))) return null;
  const up=level(E,v.p)-level(E,de), surprise=o.riposte?false:u.o?!!u.h:concealed(E,u);
  const addMod=(t,n)=>mods.push([t,n]);
  if(o.riposte) addMod('Riposte',-1);
  if(u.f<=TYPES[u.t].f/2) addMod('Weakened',-1);
  if(u.e>=EXHAUSTED) addMod('Exhausted',-2); else if(u.e>=TIRED) addMod('Tired',-1);
  if(surprise) addMod('Ambush',1);
  if(u.t!=='general'&&neighbours(de).some(j=>{const g=unitAt(E,j);return g&&g.c===u.c&&g.t==='general';})) addMod('General beside it',1);
  if(!shot){
    if(!o.riposte){
      const s=neighbours(v.p).filter(j=>{const w=unitAt(E,j);return w&&w!==u&&w.c===u.c;}).length;
      if(s) addMod('Friends around the target',Math.min(2,s));
      if(T.charge&&m>=(T.mounted?2:1)) addMod('Charge',1);
    }
    if(up<0) addMod('Attacking downhill',1);
    if(T.pike&&ground(E,de)!=='.') addMod('Pikes on rough ground',-2);
    if(T.mounted&&STAKES.includes(ground(E,v.p))) addMod('Horses against stakes',-2);
    if(ground(E,de)==='r') addMod('Standing in water',-1);
    if(ground(E,de)==='m') addMod('Stuck in the mud',-1);
    if(inCloseOrder(E,v)) addMod('Close ranks',T.mounted?-2:-1);
    if(T.mounted&&inWood(E,v.p)) addMod('Horses in a wood',-1);
  }else if(BATTLES[E.b].rain) addMod('Rain on the bows',-1);
  if(up>0) addMod('Target stands higher',-1);
  if(inWood(E,v.p)) addMod('Target among trees',-1);
  const base=shot?T.shot:T.d;
  return {shot,base,mods,surprise,n:Math.max(1,base+mods.reduce((a,x)=>a+x[1],0)),toHit:TYPES[v.t].toHit};
}
const binomial=(n,p)=>{let t=[1];for(let i=0;i<n;i++){const s=Array(t.length+1).fill(0);t.forEach((x,k)=>{s[k]+=x*(1-p);s[k+1]+=x*p;});t=s;}return t;};
function forecast(E,u,v,o={}){
  const D=dice(E,u,v,o); if(!D) return null;
  const odds=binomial(D.n,(7-D.toHit)/6), retreat=retreatCell(E,v)>=0;
  let loss=0,killed=0,pushed=0;
  odds.forEach((p,k)=>{
    let x=k; if(k>=2&&k<v.f&&!retreat) x++;
    loss+=p*Math.min(v.f,x); if(x>=v.f) killed+=p; else if(k>=2) pushed+=p;
  });
  let riposte=0;
  if(!D.shot&&!D.surprise){
    const R=dice(E,{...v,p:v.p},{...u,p:o.de??u.p},{riposte:1});
    riposte=R.n*(7-R.toHit)/6*(1-killed-pushed);
  }
  return {...D,loss,killed,pushed,riposte,surrounded:!retreat};
}
function retreatCell(E,v){
  const s=v.c?-1:1, r=row(v.p);
  const l=neighbours(v.p).filter(j=>!unitAt(E,j)&&!CLOSED.includes(ground(E,j))&&!(TYPES[v.t].flat&&ground(E,j)!=='.')).map(j=>[(row(j)-r)*s*3-(inContact(E,j,v.c)?1:0)-(ground(E,j)==='r'?1:0),j]).filter(x=>x[0]>-3);
  return l.length?l.sort((a,b)=>b[0]-a[0])[0][1]:-1;
}
function wound(E,v,n){
  const x=Math.min(v.f,n); v.f-=x; E.losses[v.c]+=x;
  if(v.f>0) return x;
  E.u.splice(E.u.indexOf(v),1);
  E.morale[v.c]=Math.max(0,E.morale[v.c]-(v.t==='general'?BATTLES[E.b].leaderWorth?.[v.c]||2:1));
  return x;
}
function checkEnd(E){
  if(E.over) return;
  for(const c of [1-E.side,E.side]) if(E.morale[c]<=0||!E.u.some(u=>u.c===c)){E.over={g:1-c,cause:'rout'};return;}
}
const targets=(E,u,de=u.p)=>u.a||E.orders<orderCost(E,u)?[]:E.u.filter(v=>v.c!==u.c&&(dist(de,v.p)===1||(reach(E,u.t,de,v.p)>=dist(de,v.p)&&!(TYPES[u.t].still&&(u.m||de!==u.p))))&&visible(E,v,u.c));

/* ---- actions: these change E ---- */
function giveOrder(E,u){if(!u.o){u.h=concealed(E,u)?1:0;E.orders--;u.o=1;}}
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
  u.p=path[path.length-1]; u.m=Math.max(1,path.length-1); tire(u,effort(E,u,path));
  return {path,found};
}
function attack(E,u,v,rng=Math.random){
  const D=dice(E,u,v), roll=(n,s)=>{const l=Array.from({length:n},()=>1+Math.floor(rng()*6));return {l,s,k:l.filter(x=>x>=s).length};};
  giveOrder(E,u); u.a=1; u.s=2;
  if(!D.shot){tire(u,1);tire(v,1);}
  const J=roll(D.n,D.toHit), ev={u:u.id,v:v.id,nu:u.t,nv:v.t,cu:u.c,ou:v.p,de:u.p,shot:D.shot,surprise:D.surprise,roll:J,mods:D.mods,loss:0,hits:[]};
  let k=J.k, dest=-1;
  if(k>=2&&k<v.f){dest=retreatCell(E,v); if(dest<0){k++;ev.surrounded=true;}}
  ev.loss=wound(E,v,k); ev.hits.push([v.p,ev.loss]);
  if(v.f<=0) ev.killed=true;
  else if(dest>=0){
    v.p=dest; ev.retreat=dest;
    if(v.t==='elephant'){ev.panic=true;for(const j of neighbours(dest)){const w=unitAt(E,j);if(w){wound(E,w,1);ev.hits.push([j,1]);}}}
  }else if(!D.shot&&!D.surprise){
    const R=dice(E,v,u,{riposte:1}), Q=roll(R.n,R.toHit);
    ev.riposte=Q; ev.taken=wound(E,u,Q.k); ev.hits.push([u.p,ev.taken]); if(u.f<=0) ev.fell=true;
  }
  checkEnd(E); return ev;
}
const canReform=(E,u)=>!u.r&&!u.m&&!u.a&&u.f<TYPES[u.t].f&&E.orders>=orderCost(E,u)&&!inContact(E,u.p,u.c);
function reform(E,u){if(!canReform(E,u)) return false; giveOrder(E,u); u.f++;u.e=Math.max(0,u.e-2);u.r=1;u.a=1;u.m=1; return true;}

/* the whole connected line steps one cell, slanting left (0) or right (1), for two orders */
function lineOf(E,u){
  if(!TYPES[u.t].line) return [];
  const l=[u];
  for(const x of l) for(const j of neighbours(x.p)){const v=unitAt(E,j); if(v&&v.c===u.c&&TYPES[v.t].line&&!l.includes(v)) l.push(v);}
  return l;
}
function linePlan(E,u,dir){
  if(E.orders<2) return [];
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
  E.orders-=2; /* whoever finds a hidden enemy in the way stays put */
  for(const [id,j] of plan){const x=E.u.find(y=>y.id===id);if(unitAt(E,j)) continue;tire(x,effort(E,x,[x.p,j]));x.p=j;x.m=1;} return true;
}
function endTurn(E){
  const ev={}, B=BATTLES[E.b], c=E.side, x=unitAt(E,campOf(B,1-c));
  /* a unit that did nothing gets its breath back, unless it is in contact or dying of thirst */
  for(const u of E.u) if(u.c===c&&u.e&&!u.m&&!u.a&&B.thirst!==c&&!inContact(E,u.p,c)) u.e--;
  if(x&&x.c===c){E.morale[1-c]--;ev.looted=1-c;checkEnd(E);}
  if(E.over) return ev;
  E.side=1-c; if(!E.side) E.turn++;
  if(E.turn>NIGHTFALL){
    const r=E.morale.map((m,i)=>m/B.morale[i]);
    E.turn=NIGHTFALL;E.over={g:r[0]===r[1]?-1:r[0]>r[1]?0:1,cause:'night'};return ev;
  }
  E.orders=ordersFor(E); for(const u of E.u) if(u.c===E.side) {u.m=u.a=u.o=u.h=0;u.s=Math.max(0,u.s-1);}
  for(const R of B.reinforcements||[]) if(R.turn===E.turn&&R.c===E.side){
    for(const [t,co,ra] of R.u){let p=cellAt(co,ra); if(unitAt(E,p)) p=neighbours(p).find(j=>!unitAt(E,j))??-1; if(p>=0) place(E,t,R.c,p);}
    ev.reinforcements=R.text;
  }
  const D=B.defect;
  if(D&&D.turn===E.turn&&D.c!==E.side){
    let n=0; for(const u of E.u) if(u.c===D.c&&u.t===D.t){u.c=1-D.c;u.m=u.a=u.o=u.s=u.h=0;n++;}
    if(n){E.morale[D.c]=Math.max(0,E.morale[D.c]-1);ev.reinforcements=D.text;checkEnd(E);}
  }
  return ev;
}
