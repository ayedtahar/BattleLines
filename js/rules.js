/* Tabula: the rules alone. No access to the page, so node can test them.
   Side 0 starts at the bottom of the board and moves up; side 1 starts at the top. */
const COLS=9, ROWS=10, CELLS=COLS*ROWS, ORDERS=4, NIGHTFALL=24;

/* f: strength · mv: cells per move · d: dice in contact · shot/range: dice and distance when shooting
   toHit: die score that wounds THIS unit · line: can advance as a line
   closeOrder: protected by its neighbours · charge: +1 die after moving */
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
  general: {name:'General',f:2,mv:4,d:1,toHit:5,note:'+1 die for the units beside him. Losing him costs two morale.'},
};
const TERRAINS={'.':'Plain',h:'Hill',f:'Forest',r:'River',g:'Ford',m:'Mud'};

const col=i=>i%COLS, row=i=>Math.floor(i/COLS), cellAt=(c,r)=>c<0||r<0||c>=COLS||r>=ROWS?-1:r*COLS+c;
/* left, right, up-left, up-right, down-left, down-right */
const ADJACENT=[...Array(CELLS).keys()].map(i=>{
  const c=col(i),r=row(i),k=r%2;
  return [[c-1,r],[c+1,r],[c-1+k,r-1],[c+k,r-1],[c-1+k,r+1],[c+k,r+1]].map(p=>cellAt(...p));
});
const neighbours=i=>ADJACENT[i].filter(j=>j>=0);
const cube=i=>{const r=row(i),q=col(i)-(r-(r&1))/2;return [q,r];};
const dist=(a,b)=>{const [q,r]=cube(a),[s,t]=cube(b);return (Math.abs(q-s)+Math.abs(r-t)+Math.abs(q+r-s-t))/2;};

const LETTERS={L:'legion',P:'punic',W:'warrior',V:'velite',A:'archer',C:'cavalry',E:'elephant',G:'general',
  S:'spearman',F:'foot',R:'rider',H:'horsebow',K:'knight',B:'longbow',X:'wall'};
function newGame(k){
  const B=BATTLES[k], E={b:k,turn:1,side:0,orders:ORDERS,u:[],morale:[...B.morale],losses:[0,0],over:null,n:0};
  [B.them,B.us].forEach((l,s)=>l.forEach((line,r)=>[...line].forEach((x,c)=>{
    if(LETTERS[x]) place(E,LETTERS[x],s?0:1,cellAt(c,s?ROWS-l.length+r:r));
  })));
  for(const u of E.u) if(u.t!=='general') u.f-=(B.tired?.[u.c]||0)+(B.tiredWings&&u.c===1&&(col(u.p)<2||col(u.p)>6)?1:0);
  return E;
}
function place(E,t,c,p){E.u.push({id:E.n++,t,c,p,f:TYPES[t].f,m:0,a:0,o:0,r:0});}
const ground=(E,i)=>BATTLES[E.b].map[row(i)][col(i)];
const unitAt=(E,i)=>E.u.find(u=>u.p===i);
const inContact=(E,i,c)=>neighbours(i).some(j=>{const v=unitAt(E,j);return v&&v.c!==c;});
const orderCost=(E,u)=>u.o?0:1;

/* reachable cells → distance walked */
function reachable(E,u){
  const found=new Map();
  if(u.m||u.a||E.orders<orderCost(E,u)) return found;
  const mv=TYPES[u.t].mv; let frontier=[[u.p,0]]; const done=new Set([u.p]);
  while(frontier.length){
    const next=[];
    for(const [i,d] of frontier) for(const j of neighbours(i)){
      if(done.has(j)) continue;
      const x=unitAt(E,j); if(x&&x.c!==u.c) continue;
      done.add(j); if(!x) found.set(j,d+1);
      const s=ground(E,j);
      if(d+1<mv&&!'frm'.includes(s)&&!inContact(E,j,u.c)) next.push([j,d+1]);
    }
    frontier=next;
  }
  return found;
}
const inCloseOrder=(E,u,p=u.p)=>TYPES[u.t].closeOrder&&!'rfm'.includes(ground(E,p))&&
  neighbours(p).filter(j=>{const v=unitAt(E,j);return v&&v!==u&&v.c===u.c&&TYPES[v.t].closeOrder;}).length>=2;

/* dice u rolls against v; de/m let the caller weigh a move not played yet */
function dice(E,u,v,o={}){
  const T=TYPES[u.t], de=o.de??u.p, m=o.m??u.m, D=dist(de,v.p), shot=D>1, mods=[];
  if(shot&&!(T.range>=D)) return null;
  const addMod=(t,n)=>mods.push([t,n]);
  if(o.riposte) addMod('Riposte',-1);
  if(u.f<=TYPES[u.t].f/2) addMod('Weakened',-1);
  if(u.t!=='general'&&neighbours(de).some(j=>{const g=unitAt(E,j);return g&&g.c===u.c&&g.t==='general';})) addMod('General beside it',1);
  if(!shot){
    if(!o.riposte){
      const s=neighbours(v.p).filter(j=>{const w=unitAt(E,j);return w&&w!==u&&w.c===u.c;}).length;
      if(s) addMod('Friends around the target',Math.min(2,s));
      if(T.charge&&m>=(T.mounted?2:1)) addMod('Charge',1);
    }
    if(ground(E,de)==='r') addMod('Standing in water',-1);
    if(ground(E,de)==='m') addMod('Stuck in the mud',-1);
    if(inCloseOrder(E,v)) addMod('Close ranks',T.mounted?-2:-1);
    if(T.mounted&&ground(E,v.p)==='f') addMod('Horses in a forest',-1);
  }
  const s=ground(E,v.p);
  if(s==='h'&&ground(E,de)!=='h') addMod('Target holds the hill',-1);
  if(s==='f') addMod('Target among trees',-1);
  const base=shot?T.shot:T.d;
  return {shot,base,mods,n:Math.max(1,base+mods.reduce((a,x)=>a+x[1],0)),toHit:TYPES[v.t].toHit};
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
  if(!D.shot){
    const R=dice(E,{...v,p:v.p},{...u,p:o.de??u.p},{riposte:1});
    riposte=R.n*(7-R.toHit)/6*(1-killed-pushed);
  }
  return {...D,loss,killed,pushed,riposte,surrounded:!retreat};
}
function retreatCell(E,v){
  const s=v.c?-1:1, r=row(v.p);
  const l=neighbours(v.p).filter(j=>!unitAt(E,j)).map(j=>[(row(j)-r)*s*3-(inContact(E,j,v.c)?1:0)-(ground(E,j)==='r'?1:0),j]).filter(x=>x[0]>-3);
  return l.length?l.sort((a,b)=>b[0]-a[0])[0][1]:-1;
}
function wound(E,v,n){
  const x=Math.min(v.f,n); v.f-=x; E.losses[v.c]+=x;
  if(v.f>0) return x;
  E.u.splice(E.u.indexOf(v),1);
  E.morale[v.c]=Math.max(0,E.morale[v.c]-(v.t==='general'?2:1));
  return x;
}
function checkEnd(E){
  if(E.over) return;
  for(const c of [1-E.side,E.side]) if(E.morale[c]<=0||!E.u.some(u=>u.c===c)){E.over={g:1-c,cause:'rout'};return;}
}
const targets=(E,u,de=u.p)=>u.a||E.orders<orderCost(E,u)?[]:E.u.filter(v=>v.c!==u.c&&(dist(de,v.p)===1||TYPES[u.t].range>=dist(de,v.p)));

/* ---- actions: these change E ---- */
function giveOrder(E,u){if(!u.o){E.orders--;u.o=1;}}
function move(E,u,p){const d=reachable(E,u).get(p); if(!d) return false; giveOrder(E,u); u.p=p;u.m=d; return true;}
function attack(E,u,v,rng=Math.random){
  const D=dice(E,u,v), roll=(n,s)=>{const l=Array.from({length:n},()=>1+Math.floor(rng()*6));return {l,s,k:l.filter(x=>x>=s).length};};
  giveOrder(E,u); u.a=1;
  const J=roll(D.n,D.toHit), ev={u:u.id,v:v.id,nu:u.t,nv:v.t,cu:u.c,ou:v.p,de:u.p,shot:D.shot,roll:J,mods:D.mods,loss:0,hits:[]};
  let k=J.k, dest=-1;
  if(k>=2&&k<v.f){dest=retreatCell(E,v); if(dest<0){k++;ev.surrounded=true;}}
  ev.loss=wound(E,v,k); ev.hits.push([v.p,ev.loss]);
  if(v.f<=0) ev.killed=true;
  else if(dest>=0){
    v.p=dest; ev.retreat=dest;
    if(v.t==='elephant'){ev.panic=true;for(const j of neighbours(dest)){const w=unitAt(E,j);if(w){wound(E,w,1);ev.hits.push([j,1]);}}}
  }else if(!D.shot){
    const R=dice(E,v,u,{riposte:1}), Q=roll(R.n,R.toHit);
    ev.riposte=Q; ev.taken=wound(E,u,Q.k); ev.hits.push([u.p,ev.taken]); if(u.f<=0) ev.fell=true;
  }
  checkEnd(E); return ev;
}
const canReform=(E,u)=>!u.r&&!u.m&&!u.a&&u.f<TYPES[u.t].f&&E.orders>=orderCost(E,u)&&!inContact(E,u.p,u.c);
function reform(E,u){if(!canReform(E,u)) return false; giveOrder(E,u); u.f++;u.r=1;u.a=1;u.m=1; return true;}

/* the whole connected line steps one cell, slanting left (0) or right (1), for two orders */
function lineOf(E,u){
  if(!TYPES[u.t].line) return [];
  const l=[u];
  for(const x of l) for(const j of neighbours(x.p)){const v=unitAt(E,j); if(v&&v.c===u.c&&TYPES[v.t].line&&!l.includes(v)) l.push(v);}
  return l;
}
function linePlan(E,u,dir){
  if(E.orders<2) return [];
  const occupied=new Set(E.u.map(x=>x.p)), plan=[];
  for(const x of lineOf(E,u).sort((a,b)=>(row(a.p)-row(b.p))*(u.c?-1:1))){
    if(x.m||x.a||x.o||inContact(E,x.p,x.c)) continue;
    const j=ADJACENT[x.p][(u.c?4:2)+dir];
    if(j<0||occupied.has(j)) continue;
    occupied.delete(x.p);occupied.add(j);plan.push([x.id,j]);
  }
  return plan;
}
function advanceLine(E,u,dir){
  const plan=linePlan(E,u,dir); if(plan.length<2) return false;
  E.orders-=2; for(const [id,j] of plan){const x=E.u.find(y=>y.id===id);x.p=j;x.m=1;} return true;
}
function endTurn(E){
  const ev={}, B=BATTLES[E.b], c=E.side, x=unitAt(E,B.camps[1-c]);
  if(x&&x.c===c){E.morale[1-c]--;ev.looted=1-c;checkEnd(E);}
  if(E.over) return ev;
  E.side=1-c; if(!E.side) E.turn++;
  if(E.turn>NIGHTFALL){
    const r=E.morale.map((m,i)=>m/B.morale[i]);
    E.turn=NIGHTFALL;E.over={g:r[0]===r[1]?-1:r[0]>r[1]?0:1,cause:'night'};return ev;
  }
  E.orders=ORDERS; for(const u of E.u) if(u.c===E.side) u.m=u.a=u.o=0;
  for(const R of B.reinforcements||[]) if(R.turn===E.turn&&R.c===E.side){
    for(const [t,co,ra] of R.u){let p=cellAt(co,ra); if(unitAt(E,p)) p=neighbours(p).find(j=>!unitAt(E,j))??-1; if(p>=0) place(E,t,R.c,p);}
    ev.reinforcements=R.text;
  }
  return ev;
}
