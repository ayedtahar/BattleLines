/* node tests/rules.js: checks the rules one by one on small hand-made positions. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const src=['rules','battles','ai'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8')).join('\n');
new Function('assert',src+`
  /* an empty plain; "ground" changes some of its cells: {'column,row': letter} */
  let maps=0; const plain=Array(ROWS).fill('.'.repeat(COLS));
  const on=(ground,...u)=>{const k='test'+maps++,map=plain.map(l=>[...l]);for(const c in ground){const [x,y]=c.split(',');map[y][x]=ground[c];}
    BATTLES[k]={morale:[8,8],leaders:['',''],peoples:['',''],us:[],them:[],map:map.map(l=>l.join(''))};const E=newGame(k);for(const [t,c,x,y] of u) place(E,t,c,cellAt(x,y));return E;};
  const REAL=Object.keys(BATTLES), field=(...u)=>on({},...u);
  const always=n=>()=>(n-1)/6+.01; let count=0; const test=(name,f)=>{f();count++;console.log('ok  '+name);};
  test('every battle is well formed',()=>{assert.equal(REAL.length,20);for(const k of REAL){const B=BATTLES[k],E=newGame(k);
    assert(B.map.length===ROWS&&[...B.map,...B.us,...B.them].every(l=>l.length===COLS),k); assert([...B.map.join('')].every(x=>TERRAINS[x]),k);
    for(const c of [0,1]) assert.equal(E.u.filter(u=>u.c===c&&u.t==='general').length,1,k); assert(E.u.every(u=>u.f>0&&u.p>=0&&!CLOSED.includes(ground(E,u.p))),k); assert.equal(new Set(E.u.map(u=>u.p)).size,E.u.length,k);
    for(const c of [0,1]) assert(!CLOSED.includes(ground(E,campOf(B,c))),k+' camp'); assert(B.text&&B.tip&&B.past&&B.forces.length===2,k);}});
  test('on a plain everybody sees everybody',()=>{const E=field(['legion',0,4,11],['legion',1,4,0]);assert(visible(E,E.u[1],0)&&visible(E,E.u[0],1));});
  test('a wood hides what is behind it, unless you stand on a hill',()=>{const l=[['legion',0,4,8],['legion',1,4,4]],w={'3,6':'f','4,6':'f','5,6':'f','3,5':'f','4,5':'f'};
    let E=on(w,...l);assert(!visible(E,E.u[1],0));E=on({...w,'4,8':'H'},...l);assert(visible(E,E.u[1],0));});
  test('troops in a wood are seen from the next cell only, two from above',()=>{for(const [y,g,seen] of [[6,'.',false],[5,'.',true],[6,'h',true],[7,'h',false]]){const E=on({'4,4':'f',['4,'+y]:g},['legion',0,4,y],['legion',1,4,4]);assert.equal(visible(E,E.u[1],0),seen,y+g);}});
  test('fog shortens the view and lifts',()=>{const E=field(['legion',0,4,8],['legion',1,4,2]);BATTLES[E.b].fog={sight:3,until:2};assert(!visible(E,E.u[1],0));E.turn=3;assert(visible(E,E.u[1],0));});
  test('an ambush adds a die and forbids striking back',()=>{const E=on({'4,6':'f'},['warrior',0,4,6],['legion',1,4,3]);const u=E.u[0];assert(concealed(E,u));assert(move(E,u,cellAt(4,4)));const e=attack(E,u,E.u[1],always(1));assert(e.surprise&&!e.riposte&&e.mods.some(m=>m[0]==='Ambush'));assert(visible(E,u,1));});
  test('walking into a hidden enemy stops the move',()=>{const E=on({'4,4':'f'},['cavalry',0,4,8],['legion',1,4,4]);assert(reachable(E,E.u[0]).has(cellAt(4,4)));const w=move(E,E.u[0],cellAt(4,4));assert.equal(w.found.length,1);assert.equal(dist(E.u[0].p,cellAt(4,4)),1);});
  test('climbing stops and tires a unit, heavy armour twice as much',()=>{for(const [t,n] of [['legion',1],['manatarms',2]]){const E=on({'3,6':'h','4,6':'h','5,6':'h','3,5':'h','4,5':'h','5,5':'h'},[t,0,4,7]);assert(!reachable(E,E.u[0]).has(cellAt(4,5)));move(E,E.u[0],cellAt(4,6));assert.equal(E.u[0].e,n);}});
  test('tired units lose a die, exhausted ones two and a cell of speed',()=>{const E=field(['cavalry',0,4,5],['legion',1,4,4]);const n=()=>dice(E,E.u[0],E.u[1]).mods.reduce((a,m)=>a+m[1],0);assert.equal(n(),0);E.u[0].e=TIRED;assert.equal(n(),-1);E.u[0].e=EXHAUSTED;assert.equal(n(),-2);assert.equal(speed(E.u[0]),3);});
  test('a quiet turn gives breath back, except to the thirsty',()=>{for(const [thirst,e] of [[1,2],[0,3]]){const E=field(['legion',0,4,9],['legion',1,4,2]);BATTLES[E.b].thirst=thirst;E.u[0].e=3;endTurn(E);assert.equal(E.u[0].e,e);}});
  test('high ground: one die more downhill, one less uphill, one cell more for bows',()=>{const m=(E,a,b)=>dice(E,E.u[a],E.u[b]).mods.reduce((x,y)=>x+y[1],0);let E=on({'4,5':'h'},['legion',0,4,5],['legion',1,4,4]);assert.equal(m(E,0,1),1);assert.equal(m(E,1,0),-1);
    E=on({'4,8':'h'},['archer',0,4,8],['legion',1,4,4]);assert.equal(targets(E,E.u[0]).length,1);E=field(['archer',0,4,8],['legion',1,4,4]);assert.equal(targets(E,E.u[0]).length,0);});
  test('nobody crosses or falls back into deep water',()=>{const E=on({'3,3':'w','4,3':'w','5,3':'w'},['legion',0,4,5],['legion',1,4,4]);for(const j of neighbours(cellAt(4,4))) if(row(j)===3) assert(ground(E,j)==='w');const d=retreatCell(E,E.u[1]);assert(d<0||ground(E,d)!=='w');const F=on({'4,6':'v'},['legion',0,4,7]);assert(!reachable(F,F.u[0]).has(cellAt(4,6)));});
  test('crossbowmen cannot move and shoot',()=>{const E=field(['crossbow',0,4,8],['legion',1,4,5]);assert.equal(targets(E,E.u[0]).length,1);move(E,E.u[0],cellAt(3,8));assert.equal(targets(E,E.u[0]).length,0);});
  test('the Karluks change sides at Talas',()=>{const E=newGame('talas'),n=E.u.filter(u=>u.c===0).length,k=E.u.filter(u=>u.t==='horsebow').length;for(let i=0;i<10;i++) endTurn(E);assert.equal(E.turn,6);assert.equal(E.u.filter(u=>u.c===0).length,n+k);});
  test('the computer only knows what it can see',()=>{const E=on({'4,6':'f'},['legion',0,4,6],['cavalry',1,4,2],['general',1,4,0]);assert.equal(known(E,1).u.length,2);});
  test('a unit moves no further than its speed',()=>{const E=field(['legion',0,4,5]);for(const [p,d] of reachable(E,E.u[0])) assert(d<=2&&dist(p,E.u[0].p)<=2);});
  test('a unit stops when it meets an enemy',()=>{const E=field(['cavalry',0,4,8],['legion',1,4,5]),r=reachable(E,E.u[0]);assert(!r.has(E.u[1].p));assert(!r.has(cellAt(4,3)));});
  test('moving and attacking cost one order',()=>{const E=field(['legion',0,4,5],['legion',1,4,2]);move(E,E.u[0],cellAt(4,3));attack(E,E.u[0],E.u[1],always(1));assert.equal(E.orders,ORDERS-1);});
  test('two losses drive the target back without a reply',()=>{const E=field(['legion',0,4,5],['legion',1,4,4]);E.u[0].f=4;let i=0;const e=attack(E,E.u[0],E.u[1],()=>i++<2?.99:0);assert.equal(e.loss,2);assert(e.retreat>=0&&!e.riposte);});
  test('a target that survives strikes back with one die less',()=>{const E=field(['legion',0,4,5],['legion',1,4,4]);const e=attack(E,E.u[0],E.u[1],always(1));assert.equal(e.riposte.l.length,2);});
  test('nobody strikes back at shooters',()=>{const E=field(['archer',0,4,6],['legion',1,4,3]);assert(!attack(E,E.u[0],E.u[1],always(1)).riposte);});
  test('close ranks take one die, two if mounted',()=>{const l=[['legion',1,3,4],['legion',1,4,4],['legion',1,5,4]];for(const [t,n] of [['legion',-1],['cavalry',-2]]){const E=field([t,0,4,5],...l);assert.equal(dice(E,E.u[0],E.u[2]).mods.find(m=>m[0]==='Close ranks')[1],n);}});
  test('losing a general costs two morale',()=>{const E=field(['legion',0,4,5],['general',1,4,4],['legion',1,0,0]);attack(E,E.u[0],E.u[1],always(6));assert.equal(E.morale[1],6);});
  test('a line advances together for two orders',()=>{const E=field(['legion',0,3,8],['legion',0,4,8],['legion',0,5,8],['legion',1,0,0]);assert(advanceLine(E,E.u[1],1));assert.equal(E.orders,ORDERS-2);assert(E.u.slice(0,3).every(u=>row(u.p)===7));});
  console.log(count+' tests passed');
`)(assert);
