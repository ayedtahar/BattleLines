/* What really happened: each battle told again on the board, scene by scene.
   A scene is [text, order, order…]. An order is [who, what, where or how much].
   who: side, then types, then the columns and rows where the units started. '0' all of side 0, '1:cavalry+archer@9-11' some of side 1, '0:legion@10-10,12-13'.
   what: go [columns, rows] in formation · to [column, row] gather there · join the reinforcements · swap changes sides · away, back [column, row] leave the field and return
         · then, after the moves: hit a share of the men is lost · run flees · fall is destroyed.
   The moves are a summary. Where historians disagree, the text says so. */
const HISTORY={
  marathon:[
    ['The Persians land at Marathon, and the Greeks are fewer.'],
    ['The Greeks run across the plain, under the arrows.',['0:hoplite','go',[0,-4]],['0:general','go',[0,-2]],['0:hoplite','hit',.06]],
    ['In the middle, the Persians break the thin Greek line.',['0:hoplite@6-8','go',[0,2]],['1:persian','go',[0,3]],['1:archer@7','go',[0,1]],['0:hoplite@6-8','hit',.4]],
    ['But on both sides, the strong Greek wings win.',['1:militia','hit',.3],['1:militia','run'],['1:archer@5','run'],['1:archer@9','run']],
    ['The wings turn inwards and close on the Persian centre.',['0:hoplite@3-5','to',[5,7]],['0:hoplite@9-11','to',[9,7]],['1:persian','hit',.45]],
    ['The Persians run to their ships, and seven are taken.',['0:hoplite','go',[0,-2]],['1','run']],
    ['Herodotus counts 192 Athenian dead, and 6,400 Persians.'],
  ],
  gaugamela:[
    ['Darius has made the plain flat for his chariots.'],
    ['Alexander moves to the right, and Persian horsemen follow.',['0','go',[0,-3]],['1:cavalry+cataphract@9-11','go',[0,5]],['0:companion@10-11','hit',.1]],
    ['The chariots charge, but javelins bring down the horses.',['1:chariot','go',[0,3]],['0:velite','hit',.15],['1:chariot','fall']],
    ['A gap opens in the Persian line.',['1:persian@8','go',[-1,1]],['0:companion','to',[8,6]],['0:general','to',[8,7]]],
    ['Alexander charges through it, and Darius flees.',['0:companion','to',[8,3]],['0:general','to',[8,4]],['1:persian+hoplite','hit',.3],['1:general','run']],
    ['On the other wing, the Persians nearly win.',['1:cavalry+cataphract@3-4','to',[4,10]],['0:cavalry+lighthorse','hit',.35],['0:phalanx','hit',.1]],
    ['Their king is gone, and the Persian army falls apart.',['1','run']],
  ],
  trasimene:[
    ['In thick fog, Hannibal hides his army above the road.'],
    ['The first Romans find the road blocked.',['1:legion+velite@10-11','to',[11,5]],['1:legion+velite@10-11','hit',.08]],
    ['Hannibal’s men come down from the hills, all at once.',['0:warrior+slinger','go',[0,-2]],['0:lighthorse','go',[0,-2]],['1:legion+velite','hit',.3]],
    ['The cavalry closes the road behind the Romans.',['0:cavalry','to',[4,6]],['1:cavalry','hit',.5],['1:cavalry','fall']],
    ['Flaminius is killed by a Gallic horseman, says Livy.',['1:legion+velite','hit',.3],['1:general','fall']],
    ['Many Romans drown in the lake, in their armour.',['1:legion+velite@4-8','go',[0,-1]],['1:legion+velite@4-8','fall']],
    ['About 6,000 Romans break out, and 15,000 lie dead.',['1','run']],
  ],
  cannae:[
    ['Hannibal’s 50,000 men face 86,000 Romans.'],
    ['Along the river, his heavy cavalry crushes the Roman horse.',['0:cavalry','to',[5,5]],['0:lighthorse','go',[0,-5]],['1:cavalry@4','run'],['1:cavalry@11','hit',.1]],
    ['In the centre, the Gauls step back, but do not break.',['1:velite','to',[7,3]],['0:warrior+slinger','go',[0,1]],['1:legion','to',[7,9]],['0:warrior','hit',.3]],
    ['The Africans turn inwards and strike from both sides.',['0:punic@5','to',[5,10]],['0:punic@9','to',[9,10]],['1:legion','hit',.2]],
    ['The heavy cavalry rides round behind the Romans.',['0:cavalry','to',[9,4]],['1:cavalry','run']],
    ['It strikes from behind, and the ring is closed.',['0:cavalry','to',[7,5]],['0:lighthorse','to',[10,7]],['1:velite','fall'],['1:legion','hit',.3]],
    ['Around 50,000 Romans die in one afternoon.',['1:legion','hit',.4],['1:legion','fall'],['1:general','run']],
  ],
  zama:[
    ['Hannibal has 80 elephants, but Scipio has more horsemen.'],
    ['The elephants run through lanes left open for them.',['0:velite','to',[7,13]],['1:elephant','go',[0,6]],['0:legion','hit',.05],['1:elephant','fall']],
    ['The Roman horsemen chase the cavalry of Carthage away.',['0:cavalry+lighthorse','go',[0,-7]],['1:cavalry+lighthorse','hit',.3],['1:cavalry+lighthorse','run']],
    ['The legions beat the first two lines of Carthage.',['0:cavalry+lighthorse','away'],['0:legion','go',[0,-3]],['1:warrior+spearman','go',[0,4]],['0:legion','hit',.15],['1:warrior+spearman','hit',.5],['1:warrior+spearman','run']],
    ['Hannibal’s veterans come last, and neither side gives way.',['1:punic','go',[0,5]],['0:legion','go',[0,-1]],['0:legion','hit',.2],['1:punic','hit',.25]],
    ['The horsemen come back, and strike from behind.',['0:cavalry+lighthorse','back',[7,5]],['1:punic','hit',.5]],
    ['Hannibal escapes, and Carthage asks for peace.',['1:punic','fall'],['1:general','run']],
  ],
  bibracte:[
    ['Caesar waits on a hill for the attack of the Helvetii.'],
    ['They climb, and Roman javelins pin their shields together.',['0:velite','to',[7,13]],['1:warrior','go',[0,6]],['1:warrior','hit',.25]],
    ['The legions come down, and the Helvetii fall back.',['1:warrior','go',[0,-6]],['0:legion','go',[0,-5]],['1:warrior','hit',.1]],
    ['The Boii and the Tulingi strike the open Roman flank.',['1:warrior','go',[0,1]],['1','join'],['0:legion@8-10','hit',.25]],
    ['Caesar’s third line turns to face them.',['0:legion@9-10','to',[10,7]],['0:militia','go',[0,-3]],['1:warrior','hit',.2],['0:legion','hit',.1]],
    ['They fight from midday to evening.',['1:warrior','hit',.35],['0:legion','hit',.15]],
    ['The Helvetii lose the last fight, at night, by their wagons.',['1:velite+cavalry','run'],['1','run']],
  ],
  pharsalus:[
    ['Pompey puts nearly all his cavalry on one wing.'],
    ['Caesar hides some of his men behind his own horsemen.',['0:legion@10','to',[11,13]]],
    ['His legions charge, and stop halfway to breathe.',['0:legion@4-9','go',[1,-5]],['0:velite','go',[0,-3]],['0:general','go',[0,-2]]],
    ['They charge again, but Caesar’s horsemen are pushed back.',['0:legion@4-9','go',[0,-2]],['0:cavalry','to',[11,13]],['1:cavalry','go',[0,6]],['1:legion','hit',.1],['0:legion@4-9','hit',.1],['0:cavalry','hit',.3]],
    ['The hidden men stand up, and Pompey’s cavalry flees.',['0:legion@10','go',[0,-1]],['1:cavalry','hit',.35],['1:cavalry','run']],
    ['They go on, and strike Pompey’s open flank.',['0:legion@10','to',[11,4]],['1:archer','fall'],['1:legion','hit',.35]],
    ['Pompey rides away, and his army surrenders.',['1:general','run'],['1:legion','run']],
  ],
  teutoburg:[
    ['Arminius leads three Roman legions into a trap.'],
    ['The long column enters the forest, in rain and mud.',['0','go',[0,-1]]],
    ['The tribes come out of the trees and throw their spears.',['1:warrior+velite','go',[0,1]],['0','hit',.15]],
    ['For days, the Romans march on under attack.',['1:warrior+velite','go',[0,-1]],['0','go',[0,1]],['0:legion+velite+archer','hit',.25]],
    ['The cavalry tries to reach the Rhine, and is caught.',['0:cavalry','go',[0,2]],['1:velite','to',[7,7]],['0:cavalry','fall']],
    ['Between a hill and a marsh, the tribes attack everywhere.',['1:warrior@4-6','to',[4,10]],['1:warrior@7-10','to',[10,10]],['0:legion+velite+archer','hit',.45]],
    ['Varus is dead, and three legions are lost.',['0','fall']],
  ],
  yarmouk:[
    ['The Byzantines have ravines behind them, and only one bridge.'],
    ['For days, they attack both wings of the Arab army.',['1:spearman@4-5','go',[0,5]],['1:spearman@9-10','go',[0,5]],['0:foot@4-5','hit',.2],['0:foot@9-10','hit',.2]],
    ['Each time, Khalid’s horsemen come to the rescue.',['1:spearman@4-5','go',[0,-5]],['1:spearman@9-10','go',[0,-5]],['0:rider','to',[7,9]],['1:spearman','hit',.12]],
    ['On the Day of Lost Eyes, arrows blind many men.',['1:archer','go',[0,2]],['0:foot','hit',.15],['0:archer','hit',.2]],
    ['On the last day, Khalid drives their cavalry off the field.',['0:rider','to',[10,6]],['1:archer','go',[0,-2]],['1:cataphract+lighthorse','hit',.4],['1:cataphract+lighthorse','run']],
    ['His horsemen strike from the side, and hold the bridge.',['0:foot','go',[0,-5]],['0:archer','go',[0,-3]],['0:rider@5-6','to',[11,4]],['0:rider@8-9','to',[7,2]],['1:spearman+archer','hit',.45]],
    ['Many fall into the ravines, and Byzantium loses Syria.',['0:foot','go',[0,-1]],['1','fall']],
  ],
  qadisiyyah:[
    ['Rostam has crossed the canal with his war elephants.'],
    ['First day: the elephants frighten the Arab horses.',['0:archer','to',[7,13]],['1:elephant','go',[0,5]],['0:rider+foot','hit',.12],['1:elephant','hit',.3]],
    ['Second day: horsemen arrive from Syria to help the Arabs.',['1:elephant','go',[0,-5]],['0','join'],['1:spearman','hit',.08]],
    ['Third day: the elephants turn back through their own army.',['1:elephant','go',[0,4]],['1:spearman+persian','hit',.1],['1:elephant','run']],
    ['They fight all night, in the dark.',['1:spearman+persian','go',[0,4]],['0:foot','go',[0,-2]],['1:spearman+persian','hit',.25],['0:foot','hit',.25]],
    ['Arab horsemen break through in a sandstorm, and Rostam dies.',['0:rider','to',[7,5]],['1:spearman+persian','hit',.2],['1:general','fall']],
    ['His army runs, and many drown in the canal.',['1','run']],
  ],
  guadalete:[
    ['King Roderic comes to stop Tariq, who landed from Africa.'],
    ['They fight for several days: a week, say some chronicles.',['0:foot','go',[0,-4]],['0:archer','go',[0,-2]],['1:spearman','go',[0,4]],['1:archer','go',[0,1]],['0:foot','hit',.15],['1:spearman','hit',.15]],
    ['Roderic’s wings leave him, say later chronicles.',['1:cavalry','run'],['1:warrior','run']],
    ['Tariq’s horsemen attack the centre from both sides.',['0:rider+lighthorse@3-5','to',[4,6]],['0:rider+lighthorse@9-11','to',[9,5]],['1:spearman','hit',.45],['1:archer','fall']],
    ['Roderic disappears, and only his horse is found, they say.',['1:general','run']],
    ['Within a few years, most of Spain has changed hands.',['1','run']],
  ],
  tours:[
    ['Charles Martel’s men wait on foot, among the trees.'],
    ['The horsemen of Abd al-Rahman charge up the slope.',['0:velite','to',[7,13]],['1:rider','go',[0,7]],['1:lighthorse','go',[0,4]],['1:rider','hit',.15],['0:wall','hit',.1]],
    ['The Franks stand “like a wall of ice”, says a chronicle.',['1:rider','go',[0,-2]],['1:rider','hit',.15]],
    ['A rumour spreads: the Franks are in the camp!',['0','join'],['1:rider@3-5','go',[0,-4]],['1:rider@9-11','go',[0,-4]],['1:lighthorse','go',[0,-4]]],
    ['Abd al-Rahman is surrounded and killed.',['1:general','to',[7,7]],['0:wall','go',[0,-4]],['0:spearman','go',[0,-3]],['1:rider','hit',.2],['1:general','fall']],
    ['In the morning, his army has gone.',['1','run']],
  ],
  talas:[
    ['Gao Xianzhi leads the Tang army, with Karluk allies.'],
    ['For days nobody wins, thanks to the Chinese crossbows.',['0:foot','go',[0,-4]],['0:archer','go',[0,-2]],['1:spearman','go',[0,4]],['1:crossbow','go',[0,1]],['0:foot','hit',.18],['1:spearman','hit',.15]],
    ['Then the Karluks change sides, and nobody knows why.',['1:horsebow','swap']],
    ['The Tang army is caught between two enemies.',['0:horsebow','to',[6,4]],['0:rider@4-5','to',[4,8]],['0:rider@9-10','to',[10,8]],['1','hit',.35]],
    ['Its line breaks, and Gao escapes in the night.',['1:spearman+crossbow','hit',.3],['1:spearman+crossbow','fall'],['1','run']],
    ['The winners stop here, and no conquest follows.'],
  ],
  hastings:[
    ['Harold’s men stand on a hill, shield against shield.'],
    ['The Normans climb, and the wall throws them back.',['0:archer','go',[0,-3]],['0:spearman','go',[0,-6]],['0:knight','go',[0,-4]],['0:spearman','hit',.2],['1:wall','hit',.05]],
    ['Some run, until William shows his face: he is alive.',['0:spearman@4-6','go',[0,4]],['0:general','to',[7,8]],['1:warrior@4-5','to',[5,7]],['0:spearman@4-6','hit',.1]],
    ['The English who chased them are cut off and killed.',['0:knight@4-6','to',[5,6]],['1:warrior@4-5','fall']],
    ['The Normans pretend to flee, and it works again.',['0:spearman@8-10','go',[0,4]],['1:warrior@9-10','to',[9,7]],['0:knight@8-10','to',[9,6]],['1:warrior@9-10','fall']],
    ['Near evening Harold is killed, perhaps by an arrow.',['0:archer','go',[0,-1]],['0:spearman+knight','to',[7,6]],['1:wall','hit',.45],['1:general','fall']],
    ['The English leave in the dark, and William will be king.',['1','run']],
  ],
  hattin:[
    ['In the July heat, the crusaders have no water.'],
    ['They stop on a dry hill, and Saladin surrounds them.',['0:horsebow@4-6','to',[3,5]],['0:horsebow@8-10','to',[11,5]],['0:rider+foot','go',[0,-3]],['1','hit',.1]],
    ['Saladin’s men set fire to the dry grass around them.',['0:archer','go',[0,-4]],['1:spearman+crossbow','hit',.2]],
    ['The crusader foot soldiers climb the Horns of Hattin.',['1:spearman@4-6','to',[5,2]],['1:spearman@7-10','to',[9,2]]],
    ['Raymond of Tripoli charges, gets through, and rides away.',['0:foot@8-9','go',[-1,0]],['1:knight@10-11','to',[9,11]],['1:knight@10-11','run']],
    ['The last knights charge, and nearly reach Saladin.',['1:knight@3-4','to',[6,7]],['0:mamluk','go',[0,-2]],['1:knight@3-4','hit',.5],['0:foot','hit',.1],['1:knight@3-4','fall']],
    ['King Guy is taken, and Jerusalem soon falls.',['0:foot+rider','go',[0,-2]],['1','fall']],
  ],
  navas:[
    ['The Almohads hold the high ground.'],
    ['The first Christian line climbs the slope.',['0:spearman','go',[0,-5]],['1:militia','hit',.35],['0:spearman','hit',.1]],
    ['Higher up, the main army stops it.',['1:foot','go',[0,2]],['1:horsebow','to',[4,7]],['1:lighthorse','go',[0,3]],['0:spearman','hit',.35]],
    ['The three kings charge together, with all their reserve.',['0:knight','go',[0,-5]],['0:general','go',[0,-4]],['0:militia','go',[0,-3]],['1:foot+militia','hit',.45]],
    ['Under this charge, the Almohad army gives way.',['1:foot+militia+archer+horsebow+lighthorse','run']],
    ['Knights break the chains around the tent, says tradition.',['0:knight','to',[7,4]],['1:wall','hit',.4],['1:wall','fall']],
    ['The caliph escapes, but his power in Spain is broken.',['1:general','run']],
  ],
  bouvines:[
    ['Otto’s army catches King Philip as he crosses a bridge.'],
    ['French knights charge, and take the count of Flanders.',['0:knight@9-10','to',[10,5]],['0:cavalry@11','go',[0,-7]],['1:knight@10-11','hit',.5],['1:knight@10-11','run']],
    ['Otto’s foot soldiers push through, and reach the king.',['1:spearman@6-8','go',[0,6]],['0:militia','hit',.35]],
    ['Philip falls from his horse, and his knights save him.',['0:knight@4-5','to',[7,10]],['0:general','hit',.3],['1:spearman@6-8','hit',.5],['1:spearman@6-8','run']],
    ['They charge Otto in their turn, and he leaves the field.',['0:knight@4-5','to',[7,4]],['1:knight@5-9','hit',.3],['1:general','run']],
    ['On the other wing, the English are beaten too.',['0:cavalry@3','go',[0,-6]],['0:crossbow@4','go',[0,-3]],['1:knight+cavalry@3-5','hit',.3],['1:knight+cavalry','run']],
    ['The last pikemen fight in a circle, to the end.',['1:phalanx','to',[7,6]],['1:phalanx','fall'],['1','run']],
  ],
  ainjalut:[
    ['Qutuz hides most of his horsemen in the hills.'],
    ['Baybars attacks the Mongols with a small force.',['0:lighthorse','to',[7,6]],['1:horsebow','hit',.05],['0:lighthorse','hit',.1]],
    ['He pretends to flee, and the Mongols follow.',['0:lighthorse','to',[7,10]],['1','go',[0,4]]],
    ['The hidden horsemen come down, and the trap closes.',['0:mamluk@3-5','to',[4,7]],['0:mamluk@9-11','to',[10,7]],['1','hit',.3]],
    ['The Mongols fight hard, and one wing begins to break.',['0:mamluk@3-5','go',[0,2]],['0:mamluk@3-5','hit',.4]],
    ['Qutuz throws off his helmet and leads the charge himself.',['0:general','to',[6,9]],['0:foot','go',[0,-2]],['0:mamluk@3-5','go',[0,-1]],['1','hit',.35]],
    ['Kitbuqa is killed, and the Mongols never take Egypt.',['1:general','fall'],['1','run']],
  ],
  kulikovo:[
    ['Dmitry hides a regiment in an oak wood, say chronicles.'],
    ['Two champions fight first, they say, and both die.'],
    ['The horde attacks, and the first Russian line falls.',['1:cataphract+rider','go',[0,6]],['1:horsebow','go',[0,4]],['1:spearman+crossbow','go',[0,4]],['0:archer','fall'],['0:spearman+militia','hit',.25]],
    ['The Russian left is pushed back towards the river.',['0:militia+cataphract@4,11-12','to',[4,12]],['1:horsebow+cataphract@3-5','go',[0,2]],['0:militia+cataphract@4,11-12','hit',.45],['0:spearman@5-7','hit',.25]],
    ['The hidden regiment rides out and strikes from behind.',['0:cataphract@3-4,9-10','to',[6,7]],['1:cataphract+rider+horsebow','hit',.45]],
    ['Mamai’s army runs, and is chased for miles.',['1','run']],
    ['Dmitry is found alive, and is now called Donskoy.'],
  ],
  agincourt:[
    ['Two armies wait in the mud, between two woods.'],
    ['Henry moves forward, and his archers begin to shoot.',['0:manatarms','go',[0,-1]],['1:crossbow','hit',.1]],
    ['French knights charge, but mud and stakes stop them.',['1:knight','go',[0,5]],['1:knight','hit',.4]],
    ['Their horses turn, and run through the French behind them.',['1:manatarms','go',[0,2]],['1:crossbow','go',[0,-1]],['1:manatarms','hit',.1],['1:knight','run']],
    ['Men in heavy armour walk through the mud, under the arrows.',['1:manatarms','go',[0,5]],['1:general','go',[0,6]],['1:manatarms','hit',.25],['0:manatarms','hit',.1]],
    ['Packed too close, they cannot fight, and thousands fall.',['0:longbow@4-6','to',[5,10]],['0:longbow@8-10','to',[9,10]],['1:manatarms','hit',.4],['1:manatarms','fall'],['1:general','fall']],
    ['The last French line leaves the field.',['1','run']],
  ],
};
/* the units an order is about */
function cast(E,who){
  const [,c,types,x0,x1,y0,y1]=who.match(/^([01])(?::([a-z+]+))?(?:@(\d+)(?:-(\d+))?)?(?:,(\d+)(?:-(\d+))?)?$/);
  return E.u.filter(u=>u.c===+c&&(!types||types.split('+').includes(u.t))&&(!x0||col(u.from)>=+x0&&col(u.from)<=+(x1||x0))&&(!y0||row(u.from)>=+y0&&row(u.from)<=+(y1||y0)));
}
/* each unit takes the free cell nearest to the one it aims at */
function settle(E,group,aim){
  const free=i=>!CLOSED.includes(ground(E,i))&&!unitAt(E,i); for(const u of group) u.p=-1;
  for(const u of group){const a=aim(u);u.p=[...Array(CELLS).keys()].filter(free).sort((i,j)=>dist(i,a)-dist(j,a)||dist(i,u.was)-dist(j,u.was)||i-j)[0];}
}
const LATER=['hit','run','fall'];
/* plays one half of a scene: the moves, or what comes of them. Returns what happened, for the screen and the sounds */
function playScene(E,[,...orders],later){
  const ev={moved:[],hits:[],lost:[]};
  for(const [who,what,how] of orders.filter(o=>LATER.includes(o[1])===later)){
    if(what==='join'){for(const R of BATTLES[E.b].reinforcements) for(const [t,x,y] of R.u){const u=place(E,t,R.c,-1);u.was=u.from=cellAt(x,y);settle(E,[u],()=>u.was);ev.moved.push(u);} continue;}
    if(what==='back'){const g=E.gone.filter(u=>cast({u:[u]},who).length);E.gone=E.gone.filter(u=>!g.includes(u));E.u.push(...g);settle(E,g,()=>cellAt(...how));ev.moved.push(...g);continue;}
    const g=cast(E,who); for(const u of g) u.was=u.p;
    if(what==='go') settle(E,g,u=>cellAt(Math.max(0,Math.min(COLS-1,col(u.was)+how[0])),Math.max(0,Math.min(ROWS-1,row(u.was)+how[1]))));
    if(what==='to') settle(E,g.sort((a,b)=>dist(a.was,cellAt(...how))-dist(b.was,cellAt(...how))),()=>cellAt(...how));
    if(what==='swap') for(const u of g) u.c=1-u.c;
    if(what==='hit') for(const u of g){const n=Math.round(u.men*how);u.men-=n;ev.hits.push(u.id);}
    if(what==='away'){E.gone=g;E.u=E.u.filter(u=>!g.includes(u));}
    if(what==='run'||what==='fall'){E.u=E.u.filter(u=>!g.includes(u));ev.lost.push(...g.map(u=>({id:u.id,c:u.c,fled:what==='run'})));}
    if(what==='go'||what==='to') ev.moved.push(...g);
  }
  for(const u of E.u){const near=E.u.filter(v=>v.c!==u.c).sort((a,b)=>dist(u.p,a.p)-dist(u.p,b.p))[0];if(near&&dist(u.p,near.p)<6) look(u,angle(u.p,near.p));}
  return ev;
}
/* the battlefield before scene n */
function stage(k,n){
  const E=newGame(k); for(const u of E.u) u.from=u.p;
  for(const s of HISTORY[k].slice(0,n)){playScene(E,s,false);playScene(E,s,true);}
  return E;
}
