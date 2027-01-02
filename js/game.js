/* Interface, turn flow, saved game. */
const $=i=>document.getElementById(i), SAVE_KEY='battlelines-7';
let E, selected=null, target=null, undoStack=[], logLines=[], lastFight=null, menu=true, twoPlayers=false, busy=false, gameId=0, cursor=cellAt(7,ROWS-3), choice='marathon', handover=false, me=0, skill=1, tale=null, page=0, big=false;
const unitById=id=>E.u.find(u=>u.id===id), humanTurn=()=>!tale&&!busy&&!handover&&!E.over&&!menu&&(twoPlayers||E.side===me);
/* the side whose eyes the board shows, and the side on the left in every list */
const eyes=()=>twoPlayers?menu?0:E.side:me, mine=()=>twoPlayers?0:me, both=()=>[mine(),1-mine()];
const fresh=k=>{const E=newGame(k);return twoPlayers?E:setLevel(E,skill,1-me);};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const count=n=>n.toLocaleString('en-US'), percent=n=>(n>0?'+':'−')+Math.abs(n)+'%';
const menOf=t=>({elephant:'Elephants',chariot:'Chariots'})[t]||'Men';
const unitName=(t,c)=>t==='general'?BATTLES[E.b].leaders[c]:BATTLES[E.b].names?.[c]?.[t]||TYPES[t].name;
const groundName=i=>BATTLES[E.b].labels?.[ground(E,i)]||TERRAINS[ground(E,i)];
const breath=u=>['fresh','a little tired','tired','exhausted'][fatigue(u)];
/* whose eyes the board shows: the player's, or in a two-player game the side to play. While the screen changes hands, only what both can see. */
const shows=v=>tale||E.over||(handover?visible(E,v,0)&&visible(E,v,1):visible(E,v,eyes()));
const lit=i=>tale||E.over||E.u.some(u=>u.c===eyes()&&sees(E,u.p,i));
/* if an enemy came into view, the last move cannot be taken back */
function afterMove(before){if(E.u.some(v=>v.c!==E.side&&visible(E,v,E.side)&&!before.has(v.id))) undoStack=[];}
const inView=()=>new Set(E.u.filter(v=>visible(E,v,E.side)).map(v=>v.id));
const snapshot=()=>({E:tale?tale.real:E,logLines,menu,twoPlayers,choice,handover,me,skill,page});
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(snapshot()));}catch{}}

/* ---- board ---- */
function build(){
  turned=!twoPlayers&&me===1;
  const B=BATTLES[E.b], [x,y,w,h]=VB, r=document.documentElement;
  r.querySelector('#colors').textContent=B.colors.map(([e,o,k],c)=>`.c${c}{--e:${e};--o:${o};--k:${k}}`).join('');
  const edge=tale?18:0; /* the film does not show the wooden frame */
  $('board').setAttribute('viewBox',[x+edge,y+edge,w-2*edge,h-2*edge].join(' ')); r.style.setProperty('--ground',B.ground[0]); home();
  $('board').innerHTML=`<defs>${SYMBOLS}${SLINGER}<clipPath id="field"><rect x="${x+14}" y="${y+14}" width="${w-28}" height="${h-28}" rx="6"/></clipPath>
    <linearGradient id="wood" x2="1" y2="1"><stop stop-color="#94602f"/><stop offset="1" stop-color="#5d3617"/></linearGradient></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="url(#wood)"/><rect x="${x+11}" y="${y+11}" width="${w-22}" height="${h-22}" rx="8" fill="#2f1a0a"/>
    ${[[x+12,y+12],[x+w-12,y+12],[x+12,y+h-12],[x+w-12,y+h-12]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="8" fill="#e0b953" stroke="#6d4a16" stroke-width="2"/>`).join('')}
    <g clip-path="url(#field)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${B.ground[0]}"/>${terrain(E.b)}</g>
    <g id="shade"></g><g id="cells"></g><g id="range"></g><polygon id="cursor" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="6 5"/><g id="units"></g><g id="effects"></g>`;
}
/* the outline of a group of cells */
function rangeLine(cells){
  const inside=new Set(cells), side=(i,k)=>ADJACENT[i][k]; let d='';
  for(const i of cells){const [x,y]=xy(i), P=n=>{const a=(n*60-30+(turned?180:0))*Math.PI/180;return `${(x+R*Math.cos(a)).toFixed(1)} ${(y+R*Math.sin(a)).toFixed(1)}`;};
    [[1,0],[5,1],[4,2],[0,3],[2,4],[3,5]].forEach(([k,n])=>{if(!inside.has(side(i,k))) d+=`M${P(n)}L${P(n+1)}`;});}
  return `<path d="${d}"/>`;
}
function render(){
  const u=unitById(selected), canPlay=humanTurn(), B=BATTLES[E.b];
  /* cells within reach */
  const p=u&&canPlay&&u.c===E.side?reachable(E,u):new Map();
  $('cells').innerHTML=[...p.keys()].map(i=>{const [x,y]=xy(i), canHit=targets(E,{...u},i).length;
    return `<polygon points="${hexa(i,.92)}" fill="#fff6d8" fill-opacity=".42" stroke="#fff6d8" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="${canHit?9:6}" fill="${canHit?'#c8281a':'#5a3a14'}"/>`;}).join('');
  /* how far the selected unit shoots from where it stands */
  $('range').innerHTML=u&&canPlay&&!handover&&TYPES[u.t].range?rangeLine([...Array(CELLS).keys()].filter(i=>i===u.p||dist(u.p,i)<=reach(E,u.t,u.p,i))):'';
  $('cursor').setAttribute('points',hexa(cursor,.95));
  /* what nobody on your side can see */
  $('shade').innerHTML=handover?'':[...Array(CELLS).keys()].filter(i=>!lit(i)).map(i=>`<polygon points="${hexa(i,1.01)}"/>`).join('');
  /* pieces: nodes are kept so that moves slide */
  const G=$('units'), seen=new Set(), shot=u&&canPlay&&u.c===E.side?targets(E,u).map(v=>v.id):[];
  for(const v of E.u.filter(shows).sort((a,b)=>spot(a.p)-spot(b.p))){
    const mineToHide=!tale&&!handover&&!E.over&&v.c===eyes()&&!visible(E,v,1-v.c), look=[v.men,v.morale,v.c,v.face,breath(v),v.xp,mineToHide].join();
    let g=$('u'+v.id); const [x,y]=xy(v.p), isNew=!g;
    if(isNew){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='u'+v.id;g.dataset.look='';G.append(g);}
    seen.add(g.id);
    if(g.dataset.look!==look){g.dataset.look=look;g.innerHTML=`<g class="body"><rect class="ring" x="-41" y="-17" width="82" height="50" rx="11" fill="none" stroke="#ffe08a" stroke-width="3"/>${piece(v)}${facing(v)}${veteran(v)}${mineToHide?hiddenMark(v):''}</g>`;}
    g.style.transform=`translate(${x}px,${y}px)`;
    const mine=!menu&&!tale&&v.c===E.side&&!E.over, able=mine&&ready(v);
    g.setAttribute('class','unit c'+v.c+(mine&&!able?' spent':'')+(able&&canPlay?' ready':'')+(v.id===selected?' selected':'')+(shot.includes(v.id)?' target':'')+(v.id===target?' aimed':''));
  }
  [...G.children].forEach(g=>{if(!seen.has(g.id)) g.remove();});
  if(menu||tale||E.over){setBig(false);home();}
  document.body.className=menu?'menu page'+page:tale?'tale'+(tale.phase==='text'?' reading':''):E.over?'over':'playing'+(big?' big':'');
  $('armies').innerHTML=menu||tale?'':armies(); $('turn').innerHTML=menu||tale?'':turnInfo();
  $('panel').innerHTML=menu?menuView():tale?taleView():E.over?endView():turnView(u);
  $('story').hidden=!tale; $('pen').hidden=!tale||tale.n>0;
  if(tale){$('story').textContent=HISTORY[E.b][tale.n][0];$('reel').firstChild.textContent=`${B.name}, ${B.date} · ${tale.n+1} / ${HISTORY[E.b].length}`;}
  $('pill').innerHTML=big?`<b>Turn ${E.turn}</b>${both().map(c=>`<span>${B.peoples[c]} ${E.morale[c]}/${E.heart[c]}</span>`).join('')}`:'';
  $('start').hidden=!handover; $('start').textContent=`▶ ${B.leaders[E.side]} is ready`;
  save();
}

/* ---- the two armies, above the board ----
   Full squares are men. Pale squares are what weapons, armour, courage and experience add to them. Dark squares are lost. Both armies use the same scale. */
const STEPS=[250,500,1000,2000,2500,5000,10000,20000], SQUARES=28;
const step=()=>STEPS.find(n=>Math.max(...E.full)/n<=SQUARES);
function strength(c){
  const f=armyForce(E,c), n=step(), morale=E.heart[c], part=x=>Math.round(100*Math.max(0,Math.min(1,x)));
  const squares=[...Array(Math.ceil(Math.max(E.full[c],f.worth)/n)).keys()].map(k=>`<i style="--men:${part(f.men/n-k)}%;--worth:${part(f.worth/n-k)}%"></i>`).join('');
  const about=x=>count(Math.round(x/100)*100);
  return `<span class="squares" role="img" aria-label="${about(f.men)} men, worth ${about(f.worth)} ordinary foot soldiers">${squares}</span><small>${`${about(f.men)} men · <span class="${E.morale[c]<=morale*.34?'low':''}">morale ${E.morale[c]}/${morale}</span>`}</small>`;
}

/* ---- side panel ---- */
/* before a battle, three screens: the battle, the side, the difficulty. Two players need no difficulty */
function menuView(){
  const B=BATTLES[choice], brief=mine()?B.other:B, last=page===2||page===1&&twoPlayers;
  const option=(a,v,on,name,text)=>`<button class="battle" data-a="${a}" data-v="${v}" aria-pressed="${on}"><b>${name}</b><span>${text}</span></button>`;
  const title=(t,about)=>`<div><p class="small">Step ${page+1} of ${twoPlayers&&page?2:3}${about?' · '+about:''}</p><h2 tabindex="-1">${t}</h2></div>`;
  const odds={Easy:0,Medium:1,Hard:2}[B.level];
  const screen=[
    ()=>title('Choose a battle','')+[...new Set(Object.values(BATTLES).map(b=>b.era))].map(era=>`<h3>${era}</h3><div class="battles">${Object.entries(BATTLES).filter(([,b])=>b.era===era).map(([k,b])=>option('battle',k,k===choice,b.name,b.date)).join('')}</div>`).join(''),
    ()=>title('Choose your side',`${B.name}, ${B.date}`)+`<div class="options sides">${[0,1].map(c=>option('side',c,!twoPlayers&&me===c,B.peoples[c],`${B.leaders[c]}, ${B.forces[c]} men`)).join('')}${option('twoPlayers',1,twoPlayers,'Both: two players','Take turns on the same screen')}</div>
      <div class="brief"><p>${brief.text}</p><p>${brief.tip}</p>${armies()}<p class="small">Each square stands for ${count(step())} men. Full squares: the men. Pale squares: what their weapons, armour, courage and experience add. Army sizes are estimates, still debated by historians.</p></div>`,
    ()=>title('Choose the difficulty',`${B.name}, ${B.date}`)+`<div class="options">${LEVELS.map((l,n)=>option('skill',n,n===skill,l.name,['The computer’s army gives up sooner','The computer’s army has its normal morale','The computer’s army holds on longer'][n])).join('')}</div>
      <div class="brief"><p><b>You are ${B.leaders[me]}, against ${B.leaders[1-me]}.</b></p><p>On this field, ${['the odds are in your favour','the sides are about even','the odds are against you'][me?2-odds:odds]}.</p></div>`,
  ][page]();
  return `${screen}<div class="steps">${page?`<button data-a="page" data-v="${page-1}">‹ Back</button>`:`<p><b>${B.name}</b><span>${B.date}</span></p>`}${last?'<button class="gold" data-a="begin">▶ Start</button>':`<button class="gold" data-a="page" data-v="${page+1}">Next ›</button>`}</div>`;
}
/* strong and weak points, on one line */
const edge=t=>`<p class="edge"><span><b>Strong:</b> ${EDGE[t][0]}</span><span><b>Weak:</b> ${EDGE[t][1]}</span></p>`;
/* can this unit still move or attack this turn? */
const ready=u=>u.c===E.side&&(reachable(E,u).size>0||targets(E,u).length>0);
/* the turn and the units still to play: in the header on a phone, in the panel on a wide screen. Nothing is said of the computer's units: some of them are out of sight */
const turnInfo=()=>tale?'':`<h2>Turn ${E.turn}<small> / ${NIGHTFALL}</small></h2>${humanTurn()?`<div class="left">${E.u.filter(ready).length} ready</div>`:''}`;
const armies=()=>`<div class="armies">${both().map(c=>`<div class="side c${c}${!menu&&!tale&&!E.over&&E.side===c?' playing':''}"><b>${BATTLES[E.b].peoples[c]}</b>${strength(c)}</div>`).join('')}</div>`;
const stripes=u=>u.xp?`<svg class="stripes" viewBox="-8 ${-3-u.xp*7} 16 ${u.xp*7+12}" role="img" aria-label="${u.xp} chevron${u.xp>1?'s':''}">${chevrons(u.xp)}</svg>`:'';
/* ---- the strip under the buttons: the chosen unit and its numbers, or the attack about to be made. Its height never changes, so the board never jumps ---- */
function unitStrip(u){
  const B=BATTLES[E.b], canPlay=humanTurn(), v=unitById(target), plan=u&&v&&canPlay&&forecast(E,u,v);
  if(handover) return `<div class="hint"><b>${B.leaders[E.side]} is next</b><p>Pass the screen. Only what both armies can see is shown.</p></div>`;
  if(plan){
    const col=(a,b)=>`<div><b>${unitName(a.t,a.c)}</b>${['men','morale'].map(k=>`<span>${label(k,a.t)} ${count(a[k])} → <b class="${b[k]<a[k]?'down':''}">${count(b[k])}</b></span>`).join('')}</div>`;
    return `<div class="duel">${col(u,plan.after[0])}${col(v,plan.after[1])}<p class="verdict">${plan.killed?v.t==='general'?'Their commander is lost: you win!':'They run away!':plan.pushed?'They fall back.':'They hold.'}${plan.fell?u.t==='general'?' Your commander is lost: you lose the battle!':' Your unit runs away!':''}</p></div>`;
  }
  if(u){
    const T=TYPES[u.t], about=[`moves ${pace(E,u)}`,T.range&&`shoots ${T.range}`,T.charge&&`charge +${T.charge}%`,breath(u),u.c===E.side&&canPlay&&!visible(E,u,1-u.c)&&'hidden'].filter(Boolean).join(' · ');
    return `<div class="chosen">${thumb(u.t,u.c)}<h3>${stripes(u)}${unitName(u.t,u.c)}</h3><p>${about}</p>${bars(u)}${edge(u.t)}</div>`;
  }
  if(!canPlay) return `<div class="hint"><b>${B.leaders[E.side]} is moving his army…</b><p>${logLines[0]||''}</p></div>`;
  return `<div class="hint"><b>${twoPlayers?`${B.leaders[E.side]} to play`:'Your turn'}</b><p>Each unit can move, then attack, once per turn. Gold ring: still ready.</p></div>`;
}
/* the buttons, right under the board and always in the same place. The middle one is Attack, or what else the chosen unit can do */
function buttons(u,v){
  const canPlay=humanTurn(), mine=u&&u.c===E.side&&canPlay; let middle='';
  if(mine&&!v){
    const g=TYPES[u.t].line?[0,1].map(d=>linePlan(E,u,d).length):[0,0], arrow=turned?['↗','↖']:u.c?['↙','↘']:['↖','↗'], left=turned?1:0;
    const line=d=>`<button data-a="line" data-v="${d}" aria-label="Advance the line to the ${d===left?'left':'right'}, ${g[d]} units" ${g[d]<2?'disabled':''}>${d===left?arrow[d]+' Line':'Line '+arrow[d]}</button>`;
    const some=g[0]>1||g[1]>1;
    middle=(some?line(left):'')+(canReform(E,u)?`<button data-a="reform" aria-label="Reform the ranks: 25 more morale, 30 more stamina, once only">Reform</button>`:'')+(some?line(1-left):'');
  }
  middle=middle||`<button data-a="attack" class="${v&&canPlay?'gold':''}" ${u&&v&&canPlay?'':'disabled'}>Attack</button>`;
  return `<div class="actions"><button data-a="undo" ${canPlay&&undoStack.length?'':'disabled'}>Undo</button><div>${middle}</div><button data-a="end" class="${canPlay&&!E.u.some(ready)?'gold':''}" ${canPlay?'':'disabled'}>End turn</button></div>`;
}
function turnView(u){
  const canPlay=humanTurn(), v=unitById(target), T=u&&TYPES[u.t], mine=u&&u.c===E.side&&canPlay;
  let h=`${buttons(u,v)}<div id="unit">${unitStrip(u)}</div><div class="turn">${turnInfo()}</div>`;
  if(handover) return h;
  const unseen=canPlay&&!u?E.u.filter(v=>v.c!==E.side&&!visible(E,v,E.side)).length:0;
  if(unseen) h+=`<p>${unseen} enemy unit${unseen>1?'s are':' is'} out of sight. Dark cells are the places nobody on your side can see.</p>`;
  if(u&&!(v&&canPlay)){
    const c=mine?targets(E,u):[], canMove=mine&&reachable(E,u).size;
    if(mine) h+=`<p>${c.length?'Tap an enemy ringed in red to attack it'+(canMove?', or a light cell to move.':'.'):canMove?u.a===2?'They have shot, and can still move away: tap a light cell.':'Tap a light cell. A red dot means you can attack from there.':'This unit can do nothing more this turn.'}</p>`;
    h+=`<div class="brief"><p>${T.note}</p><p>${groundName(u.p)}${inCloseOrder(E,u)?', close ranks':''}, ${breath(u)}${mine&&!visible(E,u,1-u.c)?', <b>hidden from the enemy</b>':''}.${T.range?` Shoots up to ${T.range} cells${T.skirmish?', then can move away':''}.`:''}</p>${u.xp?`<p>${stripes(u)}<b>${EXPERIENCE[u.xp]}.</b> Loses ${Math.round(steady(u)*100)}% less morale, and fights on until ${Math.round((TOO_FEW-GRIT*u.xp)*100)}% of its men are left.</p>`:''}${advice(u.t)}</div>`;
  }
  if(u&&v&&canPlay){
    const x=forecast(E,u,v);
    if(x) h+=`<div class="combat"><h3>${unitName(u.t,u.c)} against ${unitName(v.t,v.c)}</h3>
      <p class="verdict">${verdict(x)}</p>
      ${change(unitName(v.t,v.c),v,x.after[1],['men','morale','armour'])}${change(unitName(u.t,u.c),u,x.after[0],['men','morale','kit','stamina'])}
      <h4>Why</h4><ul><li><span>${WEAPONS[TYPES[u.t].weapon]}, ${x.shot?'from a distance':'hand to hand'}</span><span>${x.base}</span></li>${x.mods.map(([t,n])=>`<li><span>${t}</span><span>${percent(n)}</span></li>`).join('')}<li><b>Force of the attack</b><b>${x.power}</b></li><li><span>Stopped by armour</span><span>−${x.stopped}%</span></li>${v.xp?`<li><span>${EXPERIENCE[v.xp]}: morale they lose</span><span>−${Math.round(steady(v)*100)}%</span></li>`:''}</ul></div>`;
  }else if(lastFight) h+=fightView(lastFight);
  return h+`<ul class="log">${logLines.slice(0,6).map(t=>`<li>${t}</li>`).join('')}</ul>`;
}
const EXPERIENCE=['','Seasoned','Veterans','Elite'];
/* the five numbers of a unit */
const LABELS={armour:'Armour',kit:'Weapons',morale:'Morale',stamina:'Stamina'}, label=(k,t)=>LABELS[k]||menOf(t);
const bars=u=>`<ul class="bars">${NUMBERS.map(k=>`<li><span>${label(k,u.t)}</span><i><b style="width:${100*u[k]/(k==='men'?u.max.men:Math.max(100,u.max[k]))}%" class="${k==='morale'&&u[k]<30||k==='men'&&u.men<u.max.men*.4?'low':''}"></b></i><span>${count(u[k])}</span></li>`).join('')}</ul>`;
const advice=t=>ADVICE[TYPES[t].weapon]?`<p class="advice"><b>${WEAPONS[TYPES[t].weapon]}.</b> Strong against ${ADVICE[TYPES[t].weapon][0]}. Weak against ${ADVICE[TYPES[t].weapon][1]}.</p>`:'';
/* what an attack does to one unit: each number before and after */
const change=(name,a,b,keys)=>`<div class="change"><b>${name}</b><ul>${keys.map(k=>`<li><span>${label(k,a.t)}</span><span>${count(a[k])} → <b class="${b[k]<a[k]?'down':''}">${count(b[k])}</b></span></li>`).join('')}</ul></div>`;
const verdict=x=>[x.side==='rear'?'You strike from behind.':x.side==='side'?'You strike from the side.':'',x.surprise?'They do not see you coming.':'',
  x.killed?'They run away: the unit is lost to them.':x.pushed?'They fall back.':x.trapped?'They have nowhere to go, and lose more courage.':'They hold.',
  x.promoted==='attacker'?'Your unit earns a chevron.':x.promoted?'They win this fight and earn a chevron.':'',
  x.back?`They strike back${x.fell?', and your unit runs away!':'.'}`:x.killed||x.pushed?'':'They cannot strike back.'].filter(Boolean).join(' ');
const fightView=e=>`<div class="combat"><h3>${unitName(e.nu,e.cu)} against ${unitName(e.nv,1-e.cu)}</h3><p>${describe(e)}</p>${e.mods.length?`<ul>${e.mods.map(([t,n])=>`<li><span>${t}</span><span>${percent(n)}</span></li>`).join('')}</ul>`:''}</div>`;
function endView(){
  const B=BATTLES[E.b], g=E.over.g, q=E.over.cause==='night';
  const title=g<0?'Nobody wins':twoPlayers?`${B.leaders[g]} wins`:g===me?'Victory':'Defeat';
  const next=Object.keys(BATTLES)[Object.keys(BATTLES).indexOf(E.b)+1];
  return `<h2 style="font-size:36px">${title}</h2><p>${q?'Night parts the armies.':E.over.cause==='general'?`${B.leaders[1-g]} ${E.over.fled?'flees':'falls'} on turn ${E.turn}. Without a commander, the army gives up.`:`${B.peoples[1-g]}: morale breaks on turn ${E.turn} and the army runs.`}</p>
  <div class="brief"><h3>What really happened</h3><button data-a="tale">▶ Watch it on the map</button><p>${B.past}</p></div>
  <div class="combat"><ul>${both().map(c=>`<li><span>${B.peoples[c]}, losses</span><b>${count(E.losses[c])}</b></li><li><span>${B.peoples[c]}, units standing</span><b>${E.u.filter(u=>u.c===c).length}</b></li>`).join('')}</ul></div>
  ${g===me&&!twoPlayers&&next?`<button class="gold" data-a="nextBattle" data-v="${next}">Next battle: ${BATTLES[next].name}</button>`:''}
  <button data-a="begin" class="${g===me&&!twoPlayers&&next?'':'gold'}">Play again: ${B.name}</button><button data-a="menu">Choose another battle</button>`;
}
function describe(e){
  const p=(n,m)=>`${count(n)} lost, morale −${m}`, you=unitName(e.nu,e.cu), they=unitName(e.nv,1-e.cu);
  let s=`${e.surprise?'Ambush! ':''}${BATTLES[E.b].peoples[e.cu]}, ${you} ${e.shot?'shoot at':'attack'} ${they}${e.side==='rear'?' from behind':e.side==='side'?' from the side':''}: ${p(e.men,e.morale)}`;
  if(e.killed) s+=e.killed==='morale'?'. Their courage is gone, they run':'. Too few are left, they run'; else if(e.retreat>=0) s+='. They fall back'; else if(e.trapped) s+='. They have nowhere to run';
  if(e.panic) s+='. The elephants panic and trample their neighbours';
  if(e.back) s+=`. They strike back: ${p(e.back.men,e.back.morale)}${e.fell?', and the attackers run':''}`;
  if(e.promoted!==undefined) s+=`. ${e.promoted===e.u?you:they} earn a chevron`;
  if(e.followed.length) s+=`. Seeing this, others run too: ${e.followed.map(([t,c])=>unitName(t,c)).join(', ')}`;
  return s+'.';
}

/* ---- zoom: two fingers make the map larger, one finger drags it. In full screen the map takes all the room ---- */
const view={z:1,x:0,y:0}, fingers=new Map(); let dragged=false;
/* the room for the map, the size of the map when view.z is 1, and the smallest zoom */
function frame(){const b=$('board'), p=$('picture');return big?{w:p.clientWidth,h:p.clientHeight,W:VB[2],H:VB[3],least:Math.min(p.clientWidth/VB[2],p.clientHeight/VB[3]),x0:0,y0:0}
  :{w:b.clientWidth,h:b.clientHeight,W:b.clientWidth,H:b.clientHeight,least:1,x0:(p.clientWidth-b.clientWidth)/2,y0:(p.clientHeight-b.clientHeight)/2};}
function fit(glide=false){
  const b=$('board'), {w,h,W,H,least}=frame(), keep=(x,all,size,a,z)=>size<all-1?(all-size)/2:Math.max(all-size-z,Math.min(a,x)), k=big?1:0;
  view.z=Math.max(least,Math.min(least*4,view.z)); view.x=keep(view.x,w,W*view.z,0,60*k); view.y=keep(view.y,h,H*view.z,44*k,0);
  b.classList.toggle('glide',glide); b.style.width=big?W*view.z+'px':''; b.style.height=big?H*view.z+'px':'';
  b.style.transform=big?`translate(${view.x}px,${view.y}px)`:view.z>1.01?`translate(${view.x}px,${view.y}px) scale(${view.z})`:'';
}
/* zooms around a point of the picture, its centre if none is given */
function zoomAt(k,x=$('picture').clientWidth/2,y=$('picture').clientHeight/2){const z=view.z, {x0,y0}=frame();x-=x0;y-=y0;view.z*=k;fit();const q=view.z/z;view.x=x-(x-view.x)*q;view.y=y-(y-view.y)*q;fit();}
function home(){if(!big){view.z=1;view.x=view.y=0;fit();}}
/* brings a cell into view, when something happens there */
function bring(i){
  if(i<0||(!big&&view.z<1.01)) return; const [a,b]=xy(i), {w,h,W}=frame(), k=W*view.z/VB[2], x=(a-VB[0])*k+view.x, y=(b-VB[1])*k+view.y;
  if(x<40||y<40||x>w-40||y>h-40){view.x+=w/2-x;view.y+=h/2-y;fit(true);}
}
function setBig(on){
  if(big===on) return; big=on; $('big').setAttribute('aria-pressed',on); $('big').setAttribute('aria-label',on?'Leave full screen':'Full screen');
  if(on){document.documentElement.requestFullscreen?.().catch(()=>{});render();
    /* it opens as large as the height of the screen, on the player's own army */
    const {clientWidth:w,clientHeight:h}=$('picture');view.z=Math.min(Math.max(w/VB[2],h/VB[3]),Math.min(w/VB[2],h/VB[3])*1.9);view.x=(w-VB[2]*view.z)/2;view.y=-1e6;}
  else{if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});home();}
  fit();
}

/* ---- actions ---- */
/* ---- what really happened, shown as a film. The player's own battle waits in tale.real.
   Each scene: one sentence over the blurred field, then the sentence goes and the troops move. Nothing goes on to the next scene until the player asks ---- */
function taleView(){
  const last=tale.n===HISTORY[E.b].length-1;
  return `<div class="film"><button data-a="scene" data-v="-1" ${tale.n?'':'disabled'}>‹ Back</button><button data-a="scene" data-v="0">↻ Again</button>${last?'<button class="gold" data-a="closeTale">The end</button>':`<button class="gold" data-a="scene" data-v="1">Next ›</button>`}</div>`;
}
async function scene(n){
  const run=++tale.run, text=HISTORY[E.b][n][0];
  tale.n=n; tale.phase='text'; E=stage(E.b,n); render();
  await wait(1400+text.length*45); if(tale?.run===run) act();
}
async function act(){
  const [n,S]=[tale.n,HISTORY[E.b][tale.n]], run=++tale.run, still=()=>tale?.run===run;
  tale.phase='show'; render(); if(S.length<2) return;
  await wait(500); if(!still()) return;
  const {moved}=playScene(E,S,false); render();
  if(moved.length){play(moved.some(u=>TYPES[u.t].mounted)?'gallop':'march');await wait(1500);} if(!still()) return;
  const {hits,lost}=playScene(E,S,true);
  /* whoever flees runs towards his own edge of the map, whoever is destroyed fades where he stands */
  for(const u of lost){const g=$('u'+u.id);if(!g) continue;const ghost=g.cloneNode(true);ghost.id='';$('effects').append(ghost);ghost.getBoundingClientRect();ghost.classList.add('gone');if(u.fled) ghost.style.transform+=` translateY(${(u.c===1)===turned?170:-170}px)`;setTimeout(()=>ghost.remove(),1700);}
  render(); if(hits.length) play(/arrow|shoot/.test(S[0])?'arrows':/javelin/.test(S[0])?'javelins':'weapons'); hits.forEach(shake); /* no numbers here: nobody knows them unit by unit */
}
/* asked too early, the next scene waits: the moves of this one are shown first */
function turnScene(d){if(d>0&&tale.phase==='text'&&HISTORY[E.b][tale.n].length>1) act();else if(HISTORY[E.b][tale.n+d]) scene(tale.n+d);}
function closeTale(){if(!tale) return;E=tale.real;tale=null;build();render();}
function shake(id){const c=$('u'+id)?.firstElementChild;if(c){c.classList.add('shake');setTimeout(()=>c.classList.remove('shake'),340);}}
function loss([i,n]){
  const [x,y]=xy(i), t=document.createElementNS('http://www.w3.org/2000/svg','text');
  t.setAttribute('class','loss');t.setAttribute('x',x);t.setAttribute('y',y-12);t.textContent='−'+count(n);$('effects').append(t);setTimeout(()=>t.remove(),1250);
}
function log(t){logLines.unshift(t);logLines.length=Math.min(logLines.length,12);}
function remember(){undoStack.push(JSON.stringify(E));}
async function announce(t,ms=1300){const a=$('banner');a.textContent=t;a.classList.add('shown');await wait(ms);a.classList.remove('shown');}
function showFight(e){
  play(e.shot?shotSound(e.nu):'weapons');
  lastFight=e; log(describe(e)); bring(e.ou);
  e.hits.forEach(loss);
  const w=e.promoted!==undefined&&unitById(e.promoted);
  if(w&&shows(w)){const [x,y]=xy(w.p),g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','promoted');g.innerHTML=`<g transform="translate(${x},${y-46}) scale(2.600)">${chevrons(1)}</g>`;$('effects').append(g);setTimeout(()=>g.remove(),1600);}
  render();
  [e.u,e.v].forEach(shake);
}
function begin(k){gameId++;tale=null;busy=handover=false;choice=k;E=fresh(k);selected=target=lastFight=null;undoStack=[];logLines=[];menu=false;build();render();
  announce(`${BATTLES[k].name}, ${BATTLES[k].date}`,1500);if(innerWidth<=900) scrollTo(0,0);
  next(1300);}
function tapCell(i){
  cursor=i; if(menu||tale||E.over) return;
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
  undoStack=[]; const e=attack(E,u,v); target=null; selected=!E.over&&u.a===2&&reachable(E,u).size?u.id:null; showFight(e); if(E.over) finish();
}
const shotSound=t=>({sling:'slings',javelin:'javelins'})[TYPES[t].weapon]||'arrows';
const moveSound=u=>play(TYPES[u.t].mounted||u.t==='general'?'gallop':'march');
function finish(){announce(E.over.g<0?'Night falls':E.over.cause==='general'?`${BATTLES[E.b].leaders[1-E.over.g]} ${E.over.fled?'flees':'falls'}! The battle is over`:`${BATTLES[E.b].peoples[1-E.over.g]}: the army breaks`,1800);}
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
/* the computer plays, if it is its turn. At the start of a battle it waits until the title is gone */
async function next(delay=550){
  if(E.over||menu) return;
  if(twoPlayers) return;
  if(E.side===me) return;
  const n=gameId; busy=true; render(); await wait(delay);
  while(n===gameId&&!E.over){
    const before=new Set(E.u.filter(v=>visible(E,v,me)).map(v=>v.id)), e=playMove(E); if(!e) break;
    const noticed=e.combat||(e.k==='line'?E.u.some(v=>v.c!==me&&visible(E,v,me)):before.has(e.u)||visible(E,unitById(e.u),me));
    if(e.combat){if(e.combat.surprise&&e.combat.v!==undefined) announce('Ambush!',900);showFight(e.combat);await wait(850);}
    else if(!noticed){await wait(40);} /* the player must not learn of moves made out of sight */
    else{if(e.k==='line') log(`${BATTLES[E.b].leaders[1-me]} moves the whole line forward.`);if(e.k==='advance') {moveSound(unitById(e.u));bring(unitById(e.u).p);} else if(e.k==='line') play('line');render();await wait(260);}
  }
  if(n!==gameId) return;
  busy=false; if(E.over){render();return finish();}
  switchSide();
}
const ACTIONS={
  page:v=>{page=+v;render();$('panel').scrollTop=0;scrollTo(0,0);$('panel').querySelector('h2').focus({preventScroll:true});},
  battle:k=>{choice=k;E=fresh(k);build();render();}, twoPlayers:v=>{twoPlayers=v==='1';E=fresh(choice);build();render();},
  side:v=>{me=+v;twoPlayers=false;E=fresh(choice);build();render();}, skill:v=>{skill=+v;E=fresh(choice);render();},
  begin:()=>begin(menu?choice:E.b), nextBattle:begin, menu:openMenu, attack:strike, end:passTurn,
  undo:()=>{if(!humanTurn()||!undoStack.length) return;E=JSON.parse(undoStack.pop());selected=target=null;render();},
  tale:()=>{selected=target=null;$('banner').classList.remove('shown');tale={real:E,n:0,run:0};build();scrollTo(0,0);scene(0);}, closeTale,
  scene:d=>turnScene(+d),
  line:d=>{const u=unitById(selected);if(!humanTurn()||!u) return;const av=JSON.stringify(E);const b=inView();if(advanceLine(E,u,+d)){undoStack.push(av);afterMove(b);play('line');lastFight=null;}render();},
  reform:()=>{const u=unitById(selected);if(!humanTurn()||!u) return;remember();reform(E,u);selected=null;render();},
};
function openMenu(){gameId++;tale=null;busy=handover=false;menu=true;page=0;selected=target=lastFight=null;undoStack=[];choice=E.b;E=fresh(choice);logLines=[];build();render();}

/* ---- the papyrus: each stroke is [path, width of the nib, time]. The nib is held at a slant, as scribes did, so a stroke is thick one way and thin the other ---- */
const STROKES=[
  ['M30 30l4-3 4 4-1 17 4 3',5,.16],['M37 33q7-7 11-3l-1 18 4 3',5,.2],['M58 40l10-6q0-6-5-5-7 4-6 13 1 8 6 8 4-1 7-5',5,.28],['M74 30l5 0 9 19 5 1',5,.16],['M91 30q-9 8-15 20',3,.14],['M102 21l-2 24q1 6 9 3',5,.18],['M95 30l14-2',4,.1], /* next */
  ['M28 60q22-6 44-1t40-4',2.500,.22],['M34 64q30-4 52-1',1.200,.14], /* two lines under the word */
  ['M17 77C45 68 84 70 104 84',1,.2], /* a first try, too light */
  ['M16 80C40 70 78 70 99 84C118 98 110 116 96 108S104 84 122 104Q131 117 134 142',5,.75],['M20 83C44 73 76 74 97 88',2.500,.25], /* the shaft, then once more */
  ['M134 143Q125 137 117 125',5,.16],['M135 143Q140 132 149 122',5,.16],['M120 131Q127 138 134 145',3,.1],['M147 128Q140 136 135 145',3,.1], /* the head */
  ['M17 80l-8-9',3.500,.07],['M23 78l-8-9',3.500,.07],['M29 76l-8-9',3.500,.07],['M17 81l-5 9',3.500,.07],['M23 79l-5 9',3.500,.07],['M29 77l-5 9',3.500,.07], /* the feathers */
  ['M40 100l0 18',3.500,.08],['M32 107l16-1',3.500,.08],['M60 98q-9 6 0 11t-2 11',3,.16],['M76 104l3 3',4.500,.05],['M84 104l3 3',4.500,.05],['M80 112l3 3',4.500,.05], /* signs in the margin */
];
(()=>{
  const any=seeded(77), n=(a,b)=>a+(b-a)*any(), edge=[]; /* a torn sheet */
  for(let x=6;x<154;x+=n(5,11)) edge.push([x,n(5,10)]); for(let y=8;y<138;y+=n(5,10)) edge.push([n(152,158),y]); for(let x=154;x>8;x-=n(4,9)) edge.push([x,n(138,147)]); for(let y=138;y>10;y-=n(5,10)) edge.push([n(3,8),y]);
  const sheet='M'+edge.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z'; let t=1.1;
  const fibres=[...Array(46)].map((_,i)=>{const y=6+i*3;return `<path d="M4 ${y+n(-1,1)}Q80 ${y+n(-2,2)} 158 ${y+n(-1,1)}" stroke="${any()<.5?'#fff3cf':'#7d5620'}" stroke-opacity="${n(.1,.34).toFixed(2)}" stroke-width="${n(.5,1.500).toFixed(1)}"/>`;}).join('')+[...Array(30)].map((_,i)=>`<path d="M${6+i*5+n(-1,1)} 4V148" stroke="#7d5620" stroke-opacity="${n(.04,.17).toFixed(2)}" stroke-width="1"/>`).join('');
  const ink=STROKES.map(([d,nib,time],k)=>{const copies=Math.max(1,Math.round(nib/.8)), g=`<g style="--d:${t.toFixed(2)}s;--t:${time}s"${nib===1?' opacity=".45"':''}>${[...Array(copies)].map((_,i)=>{const o=i*.8-nib/2;return `<path pathLength="1" d="${d}" transform="translate(${(o*.77).toFixed(2)} ${(-o*.64).toFixed(2)})"/>`;}).join('')}</g>`;t+=time+(k===6||k===8||k===9?.22:.05);return g;}).join('');
  const blots=[[66,86,1.800],[70,90,.9],[112,62,1.300],[140,36,2.200],[144,41,1],[98,128,1.400]].map(([x,y,r],i)=>`<circle class="blot" cx="${x}" cy="${y}" r="${r}" fill="#2b1507" style="--d:${(1.6+i*.5).toFixed(1)}s"/>`).join('');
  $('pen').innerHTML=`<svg viewBox="0 0 162 152"><defs><clipPath id="torn"><path d="${sheet}"/></clipPath><radialGradient id="old" r=".72"><stop offset=".45" stop-color="#ecd7a0"/><stop offset=".8" stop-color="#d5b473"/><stop offset="1" stop-color="#94662c"/></radialGradient></defs>
    <path d="${sheet}" fill="url(#old)"/><g clip-path="url(#torn)" fill="none">${fibres}<ellipse cx="128" cy="26" rx="26" ry="17" fill="#8a5a20" fill-opacity=".16"/><ellipse cx="22" cy="130" rx="24" ry="15" fill="#8a5a20" fill-opacity=".2"/><path d="${sheet}" stroke="#4f2f0e" stroke-opacity=".55" stroke-width="3.500"/></g><g class="ink">${ink}</g>${blots}</svg>`;
})();

/* ---- events ---- */
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){const {a,v}=b.dataset;ACTIONS[a](v);$('panel').querySelector(`[data-a="${a}"]${v?`[data-v="${v}"]`:''}`)?.focus({preventScroll:true});}});
$('board').addEventListener('click',e=>{
  if(dragged) return;
  const q=$('board').getBoundingClientRect(), k=Math.min(q.width/VB[2],q.height/VB[3]), p={x:(e.clientX-q.left-q.width/2)/k+VB[0]+VB[2]/2,y:(e.clientY-q.top-q.height/2)/k+VB[1]+VB[3]/2}; let m=-1,d=R*R;
  for(let i=0;i<CELLS;i++){const [x,y]=xy(i),q=(x-p.x)**2+(y-p.y)**2;if(q<d){d=q;m=i;}} if(m>=0) tapCell(m);
});
$('big').onclick=()=>{setBig(!big);render();}; $('reel-close').onclick=closeTale;
$('zoom').addEventListener('click',e=>{if(e.target.dataset.z) zoomAt(+e.target.dataset.z);});
addEventListener('resize',()=>fit()); document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&big){setBig(false);render();}else fit();});
$('picture').addEventListener('wheel',e=>{if(!big&&!e.ctrlKey) return;e.preventDefault();const q=$('picture').getBoundingClientRect();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX-q.left,e.clientY-q.top);},{passive:false});
$('board').addEventListener('pointerdown',e=>{if(!fingers.size) dragged=false;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});});
addEventListener('pointermove',e=>{
  const f=fingers.get(e.pointerId); if(!f||document.body.className.slice(0,7)!=='playing'||(!big&&view.z<1.01&&fingers.size<2)) return;
  const q=$('picture').getBoundingClientRect(), other=[...fingers].find(([id])=>id!==e.pointerId)?.[1], far=()=>Math.hypot(f.x-other.x,f.y-other.y), was=other&&far();
  const dx=e.clientX-f.x, dy=e.clientY-f.y; if(!dragged&&!other&&Math.hypot(e.clientX-f.x0,e.clientY-f.y0)<9) return;
  dragged=true; f.x=e.clientX; f.y=e.clientY; view.x+=dx/(other?2:1); view.y+=dy/(other?2:1);
  if(other&&was>0) zoomAt(far()/was,(f.x+other.x)/2-q.left,(f.y+other.y)/2-q.top); else fit();
});
for(const t of ['pointerup','pointercancel']) addEventListener(t,e=>fingers.delete(e.pointerId));
$('board').addEventListener('keydown',e=>{
  const D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(D){const j=cellAt(col(spot(cursor))+D[0],row(spot(cursor))+D[1]);if(j>=0) cursor=spot(j);$('cursor').setAttribute('points',hexa(cursor,.95));}
  else if(e.key==='Enter'||e.key===' ') tapCell(cursor); else return; e.preventDefault();
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&tale&&!$('rules').open) closeTale();else if(tale&&e.key==='ArrowRight') turnScene(1);else if(tale&&e.key==='ArrowLeft') turnScene(-1);else if(e.key==='Escape'&&selected!==null&&!$('rules').open){selected=target=null;render();}});
const showSound=()=>{$('sound').setAttribute('aria-pressed',soundOn);}; showSound();
$('sound').onclick=()=>{setSound(!soundOn);showSound();};
$('start').onclick=()=>{handover=false;render();announce(`${BATTLES[E.b].leaders[E.side]} to play`,900);}; $('menu-open').onclick=openMenu; $('rules-open').onclick=()=>$('rules').showModal(); $('rules-close').onclick=()=>$('rules').close();
$('rules-body').innerHTML=`<h3>The squares above the map</h3><p><b>Full squares</b> are the men still fighting. <b>Pale squares</b> are what their weapons, armour, courage and experience add. <b>Dark squares</b> are what has been lost. Both armies use the same scale, so you can compare them at a glance.</p><h3>How to win</h3><p>Break the enemy’s morale before yours breaks. Each unit that runs away costs one point. <b>If a general falls or flees, his army gives up at once and the battle is over.</b> Ending your turn on the enemy camp costs them one as well. On turn ${NIGHTFALL} night falls, and the army that kept more of its morale wins.</p>
<h3>Giving orders</h3><ul><li>On your turn, <b>each of your units can move once, then attack once</b>. A gold ring means that it can still do something. Then tap “End turn”.</li><li>The difficulty changes the morale of the computer’s army, and nothing else: a third less on Easy, a third more on Hard.</li><li>The “Line” buttons, next to Undo, move all the line infantry standing side by side by one cell. Each of them can then attack.</li><li>A unit stops when it meets an enemy. Climbing, woods and mud take 2 cells of its movement instead of 1. They take 3 for horses in a wood, and for heavy armour uphill or in mud. But a unit can always move by one cell. Units can pass through friends. Nobody crosses a river, a lake, a ravine or a high mountain. The only way over a river is a bridge.</li></ul>
<h3>How far each unit moves</h3><p>Infantry in close ranks walks: 2 cells. Light infantry and archers: 3 or 4. Horses go further: 5 to 7, the lightest furthest of all. Horses that carry heavy armour are slower: knights 4, armoured cavalry 3. So are elephants: 3. A shield wall hardly moves: 1.</p><h3>The numbers of a unit</h3><ul><li>There is no luck in this game. The same attack always gives the same result, and you see it before you attack.</li><li><b>Men</b>: fewer men, weaker attack. The cream bar on each block. Each army is as large as historians think it was, so a unit does not stand for the same number of men on both sides. The larger army has <b>deeper ranks</b>: its attacks are stronger, up to ${DEEPER}%.</li><li><b>Morale</b>: courage. The green bar on each block, red when it is nearly gone.</li><li><b>Armour</b> stops part of every blow. <b>Weapons</b> give the force of the attack. Both wear out as they are used.</li><li><b>Stamina</b>: spent by running, climbing and fighting.</li><li><b>Charge</b>: extra force for a unit that attacks after a run on open ground.</li><li>A unit <b>runs away</b> when its morale reaches 0, or when fewer than a quarter of its men are left. Its neighbours lose morale when they see it.</li></ul>
<h3>Fighting</h3><ul><li>Each weapon is good against some enemies and bad against others. Spears stop horses from the front. Swords get past spears. Axes break heavy armour. Javelins bring down elephants.</li><li><b>Front, side and back</b>: the small round compass on each block shows where it looks. From the side: +25%. From behind: +60%, and it cannot strike back. “From behind” means that you got past the line, into the ground the unit is defending.</li><li><b>Horsemen against spears and pikes</b>: from the front there is no charge, and the horses are hit first. From the side, some of the spears turn in time, unless another of your units already holds the enemy, or it is an ambush. So pin them first, then send the horsemen round.</li><li>A unit looks where it walks or strikes. At the end of its turn it turns towards the nearest enemy, but infantry in a line keeps the line until an enemy touches it.</li><li>A unit that loses ${SHOCK} morale in one attack falls back. With nowhere to go, it loses 15 more.</li><li>Otherwise it strikes back, with 30% less force. Nobody strikes back at shooters.</li></ul>
<h3>Shooting</h3><ul><li>Each kind of shooter has its own range: longbows 5 cells, bows, crossbows, slings and steppe horse archers 4, mamluks, Persian archers and light horse with javelins 3, javelins thrown on foot 2. The dashed red line shows it when you tap a unit.</li><li>Beyond 2 cells, each cell takes 10% off the force. Every volley uses up arrows, and so weapons.</li><li>Horse archers, light horse, slingers and skirmishers can <b>shoot, then move away</b>. Crossbowmen cannot shoot in a turn when they move.</li></ul>
<h3>Experience</h3><ul><li>A unit that wins a fight earns a <b>chevron</b>, three at most. Troops who were already veterans on that day start with some. The attacker wins if the enemy runs or falls back. The defender wins if it holds and costs the attacker a larger share of his men.</li><li>Each chevron gives +${BONUS} morale and +${BONUS} stamina at once.</li><li>Veterans resist hard attacks, most of all when few of them are left. Each chevron saves ${STEADY*100}% of the morale they would lose, ${STEADY*200}% once half their men are gone. They also fight on longer before running: until 20%, 15%, then 10% of their men are left.</li></ul>
<h3>High ground</h3><ul><li><b>Attacking uphill</b>: −25%. <b>Attacking downhill</b>: +20%. Bows and javelins reach one cell further from above.</li><li>From a hill you see over woods and smaller hills.</li></ul>
<h3>Fatigue</h3><ul><li>Climbing, crossing mud, moving at full speed and fighting all cost stamina. Heavy armour tires twice as fast uphill and in mud.</li><li>One amber drop: <b>tired</b>, −20%. Two red drops: <b>exhausted</b>, −40% and one cell slower.</li><li>A unit that does nothing for a turn, out of contact, gets back 12 stamina and 5 morale. Reforming the ranks helps more.</li></ul>
<h3>Sight and ambush</h3><ul><li>Woods and hills hide what is behind them. Dark cells are out of your sight, and enemies there are not shown.</li><li>Troops inside a wood are seen only from the next cell, or from two cells by someone higher. The crossed eye marks your units the enemy cannot see.</li><li><b>Ambush</b>: a unit that begins its move hidden strikes with 25% more force, and its target cannot strike back. After fighting, it needs a quiet turn to disappear again.</li><li>The computer obeys the same rules: it only knows what its own units can see.</li></ul>
<h3>Position</h3><ul><li><b>Friends around the target</b>: +10% for each, two at most.</li><li><b>Close ranks</b>: −20% against the front of line infantry standing between two neighbours.</li><li><b>Wood</b>: −25% against whoever stands in it, and −30% more for horses. <b>Mud</b>: −25% when attacking from it. <b>Stakes</b>: −50% for horses.</li><li><b>General</b>: the units beside him strike 15% harder and lose less morale. Each friend beside him weakens the blows aimed at him by ${GUARD}%, four friends at most.</li></ul>
<h3>The pieces</h3><div class="pieces">${Object.entries(TYPES).map(([t,T],i)=>`<div class="card">${thumb(t,i%2)}<h3>${T.name}</h3><p>${T.note}</p>${bars({t,...T,max:T})}<p class="advice">Moves ${T.mv}${T.range?`, shoots up to ${T.range} cells${T.skirmish?', then can move away':''}`:''}${T.charge?`, charge +${T.charge}%`:''}.</p>${advice(t)}</div>`).join('')}</div>`;

/* ---- resume a saved game ---- */
function start(){
  let d; try{d=JSON.parse(localStorage.getItem(SAVE_KEY));}catch{}
  if(d?.E&&BATTLES[d.E.b]&&!d.E.u.some(u=>CLOSED.includes(ground(d.E,u.p)))) {({E,logLines,menu,twoPlayers,choice,handover,me=0,skill=1,page=0}=d);for(const u of E.u) u.xp??=0;E.heart??=[...BATTLES[E.b].morale];} else E=fresh(choice);
  build(); render(); next();
}
start();
