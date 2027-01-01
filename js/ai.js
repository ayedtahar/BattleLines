/* The opponent: it weighs every possible move of every unit, plays the best one, and starts again until nothing is worth doing.
   It plays by the same rules of sight: it only knows the enemies its own units can see. */
const GETAWAY=3, BLOCK=8;
function cellValue(E,u,p){
  const T=TYPES[u.t], enemies=E.u.filter(v=>v.c!==u.c), friends=E.u.filter(v=>v.c===u.c&&v!==u), s=ground(E,p);
  const enemyCamp=campOf(BATTLES[E.b],1-u.c), nearest=enemies.length?Math.min(...enemies.map(v=>dist(p,v.p))):dist(p,enemyCamp);
  const around=neighbours(p).map(j=>unitAt(E,j)).filter(v=>v&&v!==u), near=around.filter(v=>v.c!==u.c).length, linked=around.length-near;
  const hold=BATTLES[E.b].hold===u.c&&!T.mounted&&nearest>1; /* an army told to hold waits on its hill */
  let n=((LEVEL[s]||0)*(hold?6:2)+(s==='m'?-2:WOODS.includes(s)?(T.mounted||T.closeOrder?-2:1):STAKES.includes(s)&&!T.mounted?2:0)-(T.weapon==='pike'&&s!=='.'?3:0));
  if(u.t==='general'){ /* everything is lost with him: he stays behind his men, away from whoever could reach him */
    const danger=enemies.filter(v=>dist(p,v.p)<=Math.max(TYPES[v.t].mv+1,reach(E,v.t,v.p,p))).length;
    const shooters=enemies.filter(v=>TYPES[v.t].range&&reach(E,v.t,v.p,p)>=dist(p,v.p)).length;
    return n-shooters*5-Math.abs(nearest-4)*2-near*14-Math.max(0,danger-linked)*3+Math.min(4,linked)*3;
  }
  const weak=u.men<u.max.men*.45||u.morale<30;
  if(T.range) n-=Math.abs(nearest-T.range-(u.a===2?1:0))*2+near*5;
  else if(weak) n+=Math.min(nearest,4)*1.5-near*3;
  else n-=nearest*(hold?.4:2.2)+Math.max(0,near-1)*3;
  if(T.line) n+=Math.min(3,linked)*1.3;
  /* do not walk alone into charging distance */
  if(!near&&nearest<=3){const a=E.u.filter(v=>v.c!==u.c&&dist(p,v.p)<=TYPES[v.t].mv+1).length, b=friends.filter(v=>dist(p,v.p)<=2).length; n-=Math.max(0,a-b)*2+2.5;}
  if(T.mounted&&!weak&&enemies.length) n-=Math.min(...enemies.map(v=>dist(p,v.p)+(TYPES[v.t].closeOrder?2:0)));
  if(p===enemyCamp) n+=14; else n-=dist(p,enemyCamp)*.25;
  /* a side that can get away runs for the way out, and the other one stands in it */
  const X=BATTLES[E.b].escape;
  if(X){const d=Math.min(...X.cells.map(([x,y])=>dist(p,cellAt(x,y)))); if(u.c===X.c) n+=d?-d*GETAWAY:25; else if(!T.range&&!d) n+=BLOCK;}
  const ownCamp=campOf(BATTLES[E.b],u.c);
  if(p===ownCamp&&enemies.some(v=>dist(v.p,ownCamp)<=3)) n+=5;
  return n;
}
function strikeValue(E,u,v,o){
  const x=forecast(E,u,v,o), g=v.t==='general';
  const cost=x.back?x.back.men/u.max.men*4*(u.t==='general'?30:6.5)+x.back.morale*.12+(x.fell?(u.t==='general'?500:25):0):0;
  return x.men/v.max.men*(g?55:36)+Math.min(x.morale,v.morale)*.15+(x.killed?(g?500:22):0)+(x.pushed?5:0)+(x.promoted==='attacker'?1.5:x.promoted?-1.5:0)-cost+1;
}
/* noise is only used by the tests, to see many different games: in the real game the computer never draws lots */
function chooseMove(real,noise){
  const E=known(real,real.side);
  let best=null; const consider=(s,c)=>{if(noise) s+=noise()*2; if(!best||s>best.s) best={s,...c};};
  for(const u of E.u.filter(x=>x.c===E.side&&!x.w)){
    const here=cellValue(E,u,u.p), price=u.o?0:.4, weary=[0,.4,2.6,5][fatigue(u)];
    for(const v of targets(E,u)) consider(strikeValue(E,u,v)-price,{k:'strike',u:u.id,v:v.id});
    for(const [p,m] of reachable(E,u)){
      const gain=cellValue(E,u,p)-here; let blow=0;
      for(const v of targets(E,u,p)) blow=Math.max(blow,strikeValue(E,u,v,{de:p,m}));
      consider(gain+blow*.97-price-(blow?weary/2:weary),{k:'advance',u:u.id,p});
    }
    if(canReform(E,u)) consider((u.max.morale-u.morale)/9+(u.max.stamina-u.stamina)/14-2,{k:'regroup',u:u.id});
    if(TYPES[u.t].line) for(const d of [0,1]){
      const plan=linePlan(E,u,d); if(plan.length<3) continue;
      let s=0; for(const [id,j] of plan){const x=E.u.find(y=>y.id===id);s+=cellValue(E,x,j)-cellValue(E,x,x.p);}
      consider(s/2,{k:'line',u:u.id,d});
    }
  }
  return best&&best.s>.3?best:null;
}
/* plays one move; returns the event, or null when the turn is over */
function playMove(E,noise){
  /* troops in ambush wait together until an enemy comes within reach, or they are found */
  const waiting=E.u.filter(u=>u.w&&u.c===E.side);
  if(waiting.length&&(E.turn>=(BATTLES[E.b].wake||4)||waiting.some(u=>u.men<u.max.men||E.u.some(v=>v.c!==u.c&&dist(u.p,v.p)<=Math.min(4,TYPES[u.t].mv+1)&&visible(E,v,u.c))))) for(const u of waiting) u.w=0;
  const c=chooseMove(E,noise); if(!c) return null;
  const u=E.u.find(x=>x.id===c.u);
  if(c.k==='strike') return {...c,combat:attack(E,u,E.u.find(x=>x.id===c.v))};
  ({advance:()=>move(E,u,c.p),regroup:()=>reform(E,u),line:()=>advanceLine(E,u,c.d)})[c.k]();
  return c;
}
