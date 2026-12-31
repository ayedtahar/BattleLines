/* node tests/rules.js: checks the rules one by one on small hand-made positions. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const src=['rules','battles','ai'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8')).join('\n');
new Function('assert',src+`
  const field=(...u)=>{const E=newGame('zama');E.u=[];for(const [t,c,x,y] of u) place(E,t,c,cellAt(x,y));return E;};
  const always=n=>()=>(n-1)/6+.01; let count=0; const test=(name,f)=>{f();count++;console.log('ok  '+name);};
  test('every battle is well formed',()=>{for(const k in BATTLES){const B=BATTLES[k],E=newGame(k);
    assert(B.map.length===ROWS&&[...B.map,...B.us,...B.them].every(l=>l.length===COLS),k); assert([...B.map.join('')].every(x=>TERRAINS[x]),k);
    for(const c of [0,1]) assert.equal(E.u.filter(u=>u.c===c&&u.t==='general').length,1,k); assert(E.u.every(u=>u.f>0),k);}});
  test('a unit moves no further than its speed',()=>{const E=field(['legion',0,4,5]);for(const [p,d] of reachable(E,E.u[0])) assert(d<=2&&dist(p,E.u[0].p)<=2);});
  test('a unit stops when it meets an enemy',()=>{const E=field(['cavalry',0,4,8],['legion',1,4,5]),r=reachable(E,E.u[0]);assert(!r.has(E.u[1].p));assert(!r.has(cellAt(4,3)));});
  test('moving and attacking cost one order',()=>{const E=field(['legion',0,4,5],['legion',1,4,2]);move(E,E.u[0],cellAt(4,3));attack(E,E.u[0],E.u[1],always(1));assert.equal(E.orders,ORDERS-1);});
  test('two losses drive the target back without a reply',()=>{const E=field(['legion',0,4,5],['legion',1,4,4]);E.u[0].f=4;let i=0;const e=attack(E,E.u[0],E.u[1],()=>i++<2?.99:0);assert.equal(e.loss,2);assert(e.retreat>=0&&!e.riposte);});
  test('a target that survives strikes back with one die less',()=>{const E=field(['legion',0,4,5],['legion',1,4,4]);const e=attack(E,E.u[0],E.u[1],always(1));assert.equal(e.riposte.l.length,2);});
  test('nobody strikes back at shooters',()=>{const E=field(['archer',0,4,6],['legion',1,4,3]);assert(!attack(E,E.u[0],E.u[1],always(1)).riposte);});
  test('close ranks take one die, two if mounted',()=>{const l=[['legion',1,3,4],['legion',1,4,4],['legion',1,5,4]];for(const [t,n] of [['legion',-1],['cavalry',-2]]){const E=field([t,0,4,5],...l);assert.equal(dice(E,E.u[0],E.u[2]).mods.find(m=>m[0]==='Close ranks')[1],n);}});
  test('losing a general costs two morale',()=>{const E=field(['legion',0,4,5],['general',1,4,4],['legion',1,0,0]);attack(E,E.u[0],E.u[1],always(6));assert.equal(E.morale[1],BATTLES.zama.morale[1]-2);});
  test('a line advances together for two orders',()=>{const E=field(['legion',0,3,8],['legion',0,4,8],['legion',0,5,8],['legion',1,0,0]);assert(advanceLine(E,E.u[1],1));assert.equal(E.orders,ORDERS-2);assert(E.u.slice(0,3).every(u=>row(u.p)===7));});
  console.log(count+' tests passed');
`)(assert);
