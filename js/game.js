/* Interface, turn flow, saved game. */
const $=i=>document.getElementById(i), SAVE_KEY='battlelines-2';
let E, selected=null, target=null, undoStack=[], logLines=[], lastFight=null, menu=true, twoPlayers=false, busy=false, gameId=0, cursor=CELLS-5, choice='marathon', handover=false;
const unitById=id=>E.u.find(u=>u.id===id), humanTurn=()=>!busy&&!handover&&!E.over&&!menu&&(twoPlayers||E.side===0);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pc=x=>Math.round(x*100)+'%', nb=x=>x.toFixed(1);
const unitName=(t,c)=>t==='general'?BATTLES[E.b].leaders[c]:BATTLES[E.b].names?.[c]?.[t]||TYPES[t].name;
const groundName=i=>BATTLES[E.b].labels?.[ground(E,i)]||TERRAINS[ground(E,i)];
const breath=u=>u.e>=EXHAUSTED?'exhausted':u.e>=TIRED?'tired':u.e?'a little tired':'fresh';
/* whose eyes the board shows: the player's, or in a two-player game the side to play. While the screen changes hands, only what both can see. */
const shows=v=>E.over||(handover?visible(E,v,0)&&visible(E,v,1):visible(E,v,twoPlayers&&!menu?E.side:0));
const lit=i=>E.over||E.u.some(u=>u.c===(twoPlayers&&!menu?E.side:0)&&sees(E,u.p,i));
/* if an enemy came into view, the last move cannot be taken back */
function afterMove(before){if(E.u.some(v=>v.c!==E.side&&visible(E,v,E.side)&&!before.has(v.id))) undoStack=[];}
const inView=()=>new Set(E.u.filter(v=>visible(E,v,E.side)).map(v=>v.id));
const snapshot=()=>({E,logLines,menu,twoPlayers,choice,handover});
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(snapshot()));}catch{}}

/* ---- board ---- */
function build(){
  const B=BATTLES[E.b], [x,y,w,h]=VB, r=document.documentElement;
  r.querySelector('#colors').textContent=B.colors.map(([e,o,k],c)=>`.c${c}{--e:${e};--o:${o};--k:${k}}`).join('');
  $('board').setAttribute('viewBox',VB.join(' '));
  $('board').innerHTML=`<defs>${SYMBOLS}<clipPath id="field"><rect x="${x+14}" y="${y+14}" width="${w-28}" height="${h-28}" rx="6"/></clipPath>
    <linearGradient id="wood" x2="1" y2="1"><stop stop-color="#94602f"/><stop offset="1" stop-color="#5d3617"/></linearGradient></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="url(#wood)"/><rect x="${x+11}" y="${y+11}" width="${w-22}" height="${h-22}" rx="8" fill="#2f1a0a"/>
    ${[[x+12,y+12],[x+w-12,y+12],[x+12,y+h-12],[x+w-12,y+h-12]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="8" fill="#e0b953" stroke="#6d4a16" stroke-width="2"/>`).join('')}
    <g clip-path="url(#field)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${B.ground[0]}"/>${terrain(E.b)}</g>
    <g id="shade"></g><g id="cells"></g><polygon id="cursor" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="6 5"/><g id="units"></g><g id="effects"></g>`;
}
function render(){
  const u=unitById(selected), canPlay=humanTurn(), B=BATTLES[E.b];
  /* cells within reach */
  const p=u&&canPlay&&u.c===E.side?reachable(E,u):new Map();
  $('cells').innerHTML=[...p.keys()].map(i=>{const [x,y]=xy(i), canHit=targets(E,{...u},i).length;
    return `<polygon points="${hexa(i,.92)}" fill="#fff6d8" fill-opacity=".42" stroke="#fff6d8" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="${canHit?9:6}" fill="${canHit?'#c8281a':'#5a3a14'}"/>`;}).join('');
  $('cursor').setAttribute('points',hexa(cursor,.95));
  /* what nobody on your side can see */
  $('shade').innerHTML=handover?'':[...Array(CELLS).keys()].filter(i=>!lit(i)).map(i=>`<polygon points="${hexa(i,1.01)}"/>`).join('');
  /* pieces: nodes are kept so that moves slide */
  const G=$('units'), seen=new Set(), shot=u&&canPlay&&u.c===E.side?targets(E,u).map(v=>v.id):[];
  for(const v of E.u.filter(shows).sort((a,b)=>a.p-b.p)){
    const mineToHide=!handover&&!E.over&&v.c===(twoPlayers&&!menu?E.side:0)&&!visible(E,v,1-v.c), look=[v.f,v.c,breath(v),mineToHide].join();
    let g=$('u'+v.id); const [x,y]=xy(v.p), isNew=!g;
    if(isNew){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='u'+v.id;g.dataset.look='';G.append(g);}
    seen.add(g.id);
    if(g.dataset.look!==look){g.dataset.look=look;g.innerHTML=`<g class="body"><rect class="ring" x="-41" y="-17" width="82" height="50" rx="11" fill="none" stroke="#ffe08a" stroke-width="3"/>${piece(v)}${mineToHide?HIDDEN:''}</g>`;}
    g.style.transform=`translate(${x}px,${y}px)`;
    const mine=!menu&&v.c===E.side&&!E.over, able=mine&&(reachable(E,v).size||targets(E,v).length);
    g.setAttribute('class','unit c'+v.c+(mine&&!able?' spent':'')+(able&&canPlay?' ready':'')+(v.id===selected?' selected':'')+(shot.includes(v.id)?' target':'')+(v.id===target?' aimed':''));
  }
  [...G.children].forEach(g=>{if(!seen.has(g.id)) g.remove();});
  $('score').innerHTML=[0,1].map(c=>`<div class="side c${c}${!menu&&E.side===c?' playing':''}"><b>${B.peoples[c]}</b><span class="morale" role="img" aria-label="Morale ${E.morale[c]} of ${B.morale[c]}">${[...Array(B.morale[c]).keys()].map(k=>`<i class="${k<E.morale[c]?'':'empty'}"></i>`).join('')}</span></div>`).join('');
  $('panel').innerHTML=menu?menuView():E.over?endView():turnView(u);
  $('start').hidden=!menu&&!handover; $('start').textContent=handover?`▶ ${B.leaders[E.side]} is ready`:`▶ Play ${BATTLES[choice].name}`;
  save();
}

/* ---- side panel ---- */
function menuView(){
  const B=BATTLES[choice];
  const eras=[...new Set(Object.values(BATTLES).map(b=>b.era))];
  return `<h2>${B.name}, ${B.date}</h2>
  <div class="brief"><p><b>${B.leaders[0]} against ${B.leaders[1]}.</b> ${B.level}.</p><p>${B.text}</p><p>${B.tip}</p><ul>${[0,1].map(c=>`<li><span>${B.peoples[c]}</span><b>${B.forces[c]} men</b></li>`).join('')}</ul><p class="small">Army sizes are estimates, still debated by historians.</p></div>
  <div class="row"><button data-a="twoPlayers" data-v="0" class="${twoPlayers?'':'gold'}" aria-pressed="${!twoPlayers}">Against the computer</button><button data-a="twoPlayers" data-v="1" class="${twoPlayers?'gold':''}" aria-pressed="${twoPlayers}">Two players</button></div>
  <h2>Choose a battle</h2>${eras.map(era=>`<h3>${era}</h3><div class="battles">${Object.entries(BATTLES).filter(([,b])=>b.era===era).map(([k,b])=>`<button class="battle" data-a="battle" data-v="${k}" aria-pressed="${k===choice}"><b>${b.name}</b><span>${b.date}</span></button>`).join('')}</div>`).join('')}`;
}
function turnView(u){
  const B=BATTLES[E.b], canPlay=humanTurn(), v=unitById(target);
  let h=`<div class="row" style="align-items:center"><h2>Turn ${E.turn}<small style="font-size:16px"> / ${NIGHTFALL}</small></h2><div class="orders" role="img" aria-label="${E.orders} orders left">${[...Array(ORDERS).keys()].map(k=>`<i class="${k<E.orders?'':'empty'}"></i>`).join('')}&nbsp;${E.orders} order${E.orders>1?'s':''}</div></div>`;
  if(handover) return h+`<p>Pass the screen to ${B.leaders[E.side]}. Only what both armies can see is shown.</p>`;
  if(!canPlay) h+=`<p>${B.leaders[E.side]} is giving orders…</p>`;
  else if(!u) h+=`<p>${twoPlayers?`${B.leaders[E.side]} to play. `:''}Tap a unit ringed in gold. One order lets it move, then attack.</p>`;
  const unseen=canPlay&&!u?E.u.filter(v=>v.c!==E.side&&!visible(E,v,E.side)).length:0;
  if(unseen) h+=`<p>${unseen} enemy unit${unseen>1?'s are':' is'} out of sight. Dark cells are the places nobody on your side can see.</p>`;
  if(u&&!(v&&canPlay)){
    const T=TYPES[u.t], mine=u.c===E.side&&canPlay, c=mine?targets(E,u):[], canMove=mine&&reachable(E,u).size;
    h+=`<div class="card">${thumb(u.t,u.c)}<h3>${unitName(u.t,u.c)}</h3><p>Strength ${u.f}/${T.f} · moves ${speed(u)} · ${T.d} ${T.d>1?'dice':'die'}${T.shot?` · shoots ${T.shot} dice up to ${T.range} cells`:''}. Wounded on ${T.toHit}+.<br>${groundName(u.p)}${inCloseOrder(E,u)?', close ranks':''}, ${breath(u)}${mine&&!visible(E,u,1-u.c)?', <b>hidden from the enemy</b>':''}.</p></div>`;
    if(mine) h+=`<p>${c.length?'Tap an enemy ringed in red to attack it'+(canMove?', or a light cell to move.':'.'):canMove?'Tap a light cell. A red dot means you can attack from there.':'This unit can do nothing more this turn.'}</p>`;
    else h+=`<p>${T.note}</p>`;
    if(mine&&T.line){const g=[0,1].map(d=>linePlan(E,u,d).length);
      h+=`<div class="row"><button data-a="line" data-v="0" ${g[0]<2?'disabled':''}>↖ Advance the line${g[0]>1?` (${g[0]})`:''}</button><button data-a="line" data-v="1" ${g[1]<2?'disabled':''}>Advance the line${g[1]>1?` (${g[1]})`:''} ↗</button></div>`.replace(/↖|↗/g,x=>u.c?{'↖':'↙','↗':'↘'}[x]:x);
      if(g[0]>1||g[1]>1) h+=`<p>The whole line moves one cell for two orders.</p>`;}
    if(mine&&canReform(E,u)) h+=`<button data-a="reform">Reform the ranks (+1 strength, less tired, once only)</button>`;
  }
  if(u&&v&&canPlay){
    const x=forecast(E,u,v);
    if(x) h+=`<div class="combat"><h3>${unitName(u.t,u.c)} against ${unitName(v.t,v.c)}</h3><ul><li><span>${x.shot?'Shooting':'Hand to hand'}</span><span>${x.base} ${x.base>1?'dice':'die'}</span></li>${x.mods.map(([t,n])=>`<li><span>${t}</span><span>${n>0?'+':'−'}${Math.abs(n)}</span></li>`).join('')}<li><b>Total, wounds on ${x.toHit}+</b><b>${x.n} ${x.n>1?'dice':'die'}</b></li></ul>
      <div class="forecast"><div><b>${nb(x.loss)}</b><span>losses you cause</span></div><div><b>${pc(x.killed+x.pushed)}</b><span>driven back or destroyed</span></div><div><b>${nb(x.riposte)}</b><span>losses you take</span></div></div>
      ${x.surprise&&!x.shot?'<p>They do not see you coming: they cannot strike back.</p>':''}${x.surrounded?'<p>No way out: if it has to fall back, it loses one more.</p>':''}<button class="gold" data-a="attack">Attack</button></div>`;
  }else if(lastFight) h+=fightView(lastFight);
  if(canPlay) h+=`<div class="row"><button data-a="undo" ${undoStack.length?'':'disabled'}>Undo</button><button data-a="end" class="${E.orders?'':'gold'}">End turn</button></div>`;
  return h+`<ul class="log">${logLines.slice(0,6).map(t=>`<li>${t}</li>`).join('')}</ul>`;
}
const fightView=e=>`<div class="combat"><h3>${unitName(e.nu,e.cu)} against ${unitName(e.nv,1-e.cu)}</h3><div class="dice">${e.roll.l.map(n=>dieFace(n,n>=e.roll.s)).join('')}</div>${e.riposte?`<p>Strikes back</p><div class="dice">${e.riposte.l.map(n=>dieFace(n,n>=e.riposte.s)).join('')}</div>`:''}<p>${describe(e)}</p></div>`;
function endView(){
  const B=BATTLES[E.b], g=E.over.g, q=E.over.cause==='night';
  const title=g<0?'Nobody wins':twoPlayers?`${B.leaders[g]} wins`:g?'Defeat':'Victory';
  const next=Object.keys(BATTLES)[Object.keys(BATTLES).indexOf(E.b)+1];
  return `<h2 style="font-size:36px">${title}</h2><p>${q?'Night parts the armies.':`${B.peoples[1-g]}: morale breaks on turn ${E.turn} and the army runs.`}</p>
  <div class="combat"><ul>${[0,1].map(c=>`<li><span>${B.peoples[c]}, losses</span><b>${E.losses[c]}</b></li><li><span>${B.peoples[c]}, units standing</span><b>${E.u.filter(u=>u.c===c).length}</b></li>`).join('')}</ul></div>
  <div class="brief"><h3>What really happened</h3><p>${B.past}</p></div>
  ${!g&&!twoPlayers&&next?`<button class="gold" data-a="nextBattle" data-v="${next}">Next battle: ${BATTLES[next].name}</button>`:''}
  <button data-a="begin" class="${!g&&!twoPlayers&&next?'':'gold'}">Play again: ${B.name}</button><button data-a="menu">Choose another battle</button>`;
}
function describe(e){
  const p=n=>`${n} loss${n>1?'es':''}`;
  let s=`${e.surprise?'Ambush! ':''}${BATTLES[E.b].peoples[e.cu]}, ${unitName(e.nu,e.cu)}: ${e.shot?'shooting':'attack'}, ${e.loss?p(e.loss):'no losses'}`;
  if(e.killed) s+=`, ${unitName(e.nv,1-e.cu)} destroyed`; else if(e.retreat>=0) s+=', the enemy falls back'; else if(e.surrounded) s+=', with nowhere to run';
  if(e.panic) s+='. The elephants panic';
  if(e.riposte) s+=`. Struck back: ${e.taken?p(e.taken):'no losses'}${e.fell?', the attacker is destroyed':''}`;
  return s+'.';
}

/* ---- actions ---- */
function log(t){logLines.unshift(t);logLines.length=Math.min(logLines.length,12);}
function remember(){undoStack.push(JSON.stringify(E));}
async function announce(t,ms=1300){const a=$('banner');a.textContent=t;a.classList.add('shown');await wait(ms);a.classList.remove('shown');}
function showFight(e){
  if(!e.shot) play('weapons');
  lastFight=e; log(describe(e)); 
  for(const [i,n] of e.hits){
    const [x,y]=xy(i), t=document.createElementNS('http://www.w3.org/2000/svg','text');
    t.setAttribute('class','loss');t.setAttribute('x',x);t.setAttribute('y',y-12);t.textContent=n?'−'+n:'0';$('effects').append(t);setTimeout(()=>t.remove(),1250);
  }
  render();
  for(const id of [e.u,e.v]){const c=$('u'+id)?.firstElementChild;if(c){c.classList.add('shake');setTimeout(()=>c.classList.remove('shake'),340);}}
}
function begin(k){gameId++;busy=handover=false;choice=k;E=newGame(k);selected=target=lastFight=null;undoStack=[];logLines=[];menu=false;build();render();
  announce(`${BATTLES[k].name}, ${BATTLES[k].date}`,1500);if(innerWidth<=900) scrollTo(0,0);}
function tapCell(i){
  cursor=i; if(menu||E.over) return;
  const v=unitAt(E,i), u=unitById(selected);
  if(!humanTurn()) return;
  if(u&&u.c===E.side){
    if(v&&v.c!==u.c&&targets(E,u).includes(v)){if(target===v.id) return strike(); target=v.id; return render();}
    if((!v||!visible(E,v,E.side))&&reachable(E,u).has(i)){const b=inView();remember();const w=move(E,u,i);afterMove(b);moveSound(u);if(w.found.length){log(`${unitName(u.t,u.c)}: hidden enemies found!`);announce('Hidden enemies!',1100);}lastFight=null;target=null;if(!targets(E,u).length) selected=null;return render();}
  }
  const w=v&&shows(v)?v:null; target=null; selected=w&&w.id!==selected?w.id:null; if(w) lastFight=null; render();
}
function strike(){
  const u=unitById(selected), v=unitById(target); if(!humanTurn()||!u||!v) return;
  undoStack=[]; const e=attack(E,u,v); selected=target=null; showFight(e); if(E.over) finish();
}
const moveSound=u=>play(TYPES[u.t].mounted||u.t==='general'?'gallop':'march');
function finish(){announce(E.over.g<0?'Night falls':`${BATTLES[E.b].peoples[1-E.over.g]}: the army breaks`,1800);}
async function passTurn(){
  if(!humanTurn()) return;
  selected=target=lastFight=null; undoStack=[]; switchSide(); if(twoPlayers&&!E.over){handover=true;render();return;} await next();
}
function switchSide(){
  const ev=endTurn(E), B=BATTLES[E.b];
  if(ev.looted>=0){log(`The camp of ${B.leaders[ev.looted]} is looted: one morale lost.`);}
  if(ev.reinforcements){log(ev.reinforcements);announce(ev.reinforcements,2300);}
  render(); if(E.over) finish();
}
async function next(){
  if(E.over||menu) return;
  if(twoPlayers) return;
  if(E.side!==1) return;
  const n=gameId; busy=true; render(); await wait(550);
  while(n===gameId&&!E.over){
    const before=new Set(E.u.filter(v=>visible(E,v,0)).map(v=>v.id)), e=playMove(E); if(!e) break;
    const noticed=e.combat||(e.k==='line'?E.u.some(v=>v.c===1&&visible(E,v,0)):before.has(e.u)||visible(E,unitById(e.u),0));
    if(e.combat){if(e.combat.surprise&&e.combat.v!==undefined) announce('Ambush!',900);showFight(e.combat);await wait(1250);}
    else if(!noticed){await wait(120);} /* the player must not learn of moves made out of sight */
    else{if(e.k==='line') log(`${BATTLES[E.b].leaders[1]} moves the whole line forward.`);if(e.k==='advance') moveSound(unitById(e.u)); else if(e.k==='line') play('line');render();await wait(520);}
  }
  if(n!==gameId) return;
  busy=false; if(E.over){render();return finish();}
  switchSide();
}
const ACTIONS={
  battle:k=>{choice=k;E=newGame(k);build();render();$('panel').scrollTop=0;if(innerWidth<=900) scrollTo({top:0,behavior:'smooth'});}, twoPlayers:v=>{twoPlayers=v==='1';render();},
  begin:()=>begin(menu?choice:E.b), nextBattle:begin, menu:openMenu, attack:strike, end:passTurn,
  undo:()=>{if(!humanTurn()||!undoStack.length) return;E=JSON.parse(undoStack.pop());selected=target=null;render();},
  line:d=>{const u=unitById(selected);if(!humanTurn()||!u) return;const av=JSON.stringify(E);const b=inView();if(advanceLine(E,u,+d)){undoStack.push(av);afterMove(b);play('line');lastFight=null;}render();},
  reform:()=>{const u=unitById(selected);if(!humanTurn()||!u) return;remember();reform(E,u);selected=null;render();},
};
function openMenu(){gameId++;busy=handover=false;menu=true;selected=target=lastFight=null;undoStack=[];choice=E.b;E=newGame(choice);logLines=[];build();render();}

/* ---- events ---- */
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){const {a,v}=b.dataset;ACTIONS[a](v);$('panel').querySelector(`[data-a="${a}"]${v?`[data-v="${v}"]`:''}`)?.focus({preventScroll:true});}});
$('board').addEventListener('click',e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('board').getScreenCTM().inverse()); let m=-1,d=R*R;
  for(let i=0;i<CELLS;i++){const [x,y]=xy(i),q=(x-p.x)**2+(y-p.y)**2;if(q<d){d=q;m=i;}} if(m>=0) tapCell(m);
});
$('board').addEventListener('keydown',e=>{
  const D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(D){const j=cellAt(col(cursor)+D[0],row(cursor)+D[1]);if(j>=0) cursor=j;$('cursor').setAttribute('points',hexa(cursor,.95));}
  else if(e.key==='Enter'||e.key===' ') tapCell(cursor); else return; e.preventDefault();
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&selected!==null&&!$('rules').open){selected=target=null;render();}});
const showSound=()=>{$('sound').setAttribute('aria-pressed',soundOn);}; showSound();
$('sound').onclick=()=>{setSound(!soundOn);showSound();};
$('start').onclick=()=>{if(!handover) return begin(choice);handover=false;render();announce(`${BATTLES[E.b].leaders[E.side]} to play`,900);}; $('menu-open').onclick=openMenu; $('rules-open').onclick=()=>$('rules').showModal(); $('rules-close').onclick=()=>$('rules').close();
$('rules-body').innerHTML=`<p>Break the enemy’s morale before yours breaks. Each unit destroyed costs one point, a general two. Ending your turn on the enemy camp costs them one as well. On turn ${NIGHTFALL} night falls, and the army that kept more of its morale wins.</p>
<h3>Giving orders</h3><ul><li>You have ${ORDERS} orders per turn. One order lets a unit move, then attack.</li><li>“Advance the line” moves all the line infantry standing side by side, for two orders. Any of them can then attack for one more order.</li><li>A unit stops when it meets an enemy, when it climbs, and when it enters a wood, a river or mud. Units can pass through friends. Nobody crosses deep water or a ravine.</li></ul>
<h3>Fighting</h3><ul><li>The attacker rolls its dice. Each die that reaches the target’s number costs the target one strength.</li><li>Two losses at once drive the target back, and it cannot strike back. With nowhere to go, it loses one more.</li><li>Otherwise it strikes back with one die less. Nobody strikes back at shooters.</li></ul>
<h3>High ground</h3><ul><li><b>Attacking uphill</b>: −1 die. <b>Attacking downhill</b>: +1 die. Bows and javelins reach one cell further from above.</li><li>From a hill you see over woods and smaller hills.</li></ul>
<h3>Fatigue</h3><ul><li>Climbing, crossing water or mud, moving at full speed and fighting hand to hand all tire a unit. Heavy armour tires twice as fast uphill and in mud.</li><li>One amber drop: <b>tired</b>, −1 die. Two red drops: <b>exhausted</b>, −2 dice and one cell slower.</li><li>A unit that does nothing for a turn, out of contact, recovers a little. Reforming the ranks helps more.</li></ul>
<h3>Sight and ambush</h3><ul><li>Woods and hills hide what is behind them. Dark cells are out of your sight, and enemies there are not shown.</li><li>Troops inside a wood are seen only from the next cell, or from two cells by someone higher. The crossed eye marks your units the enemy cannot see.</li><li><b>Ambush</b>: a unit that begins its order hidden rolls +1 die, and its target cannot strike back. After fighting, it needs a quiet turn to disappear again.</li><li>The computer obeys the same rules: it only knows what its own units can see.</li></ul>
<h3>Position</h3><ul><li><b>Friends around the target</b>: +1 die for each, two at most.</li><li><b>Close ranks</b>: line infantry between two neighbours takes 1 die from the attacker, 2 if mounted.</li><li><b>Wood</b>: −1 die against whoever stands in it. <b>River, mud</b>: −1 die when attacking from it. <b>Stakes</b>: −2 dice for horses.</li><li><b>General</b>: +1 die for the units beside him. <b>Charge</b>: +1 die for warriors and most mounted units after a run.</li></ul>
<h3>The pieces</h3><div class="pieces">${Object.entries(TYPES).map(([t,T],i)=>`<div class="card">${thumb(t,i%2)}<h3>${T.name}</h3><p>${T.note}</p></div>`).join('')}</div>`;

/* ---- resume a saved game ---- */
function start(){
  let d; try{d=JSON.parse(localStorage.getItem(SAVE_KEY));}catch{}
  if(d?.E&&BATTLES[d.E.b]) ({E,logLines,menu,twoPlayers,choice,handover}=d); else E=newGame(choice);
  build(); render(); next();
}
start();
