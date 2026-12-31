/* node tests/balance.js [games] [battle]
   The game has no luck in it, so here the computer hesitates a little at random, to try many different games.
   It plays both sides: checks the rules hold and measures how fair each battle is.
   With no battle named, all of them run, one process per processor core. */
const fs=require('fs'),path=require('path'),N=+process.argv[2]||100,ONLY=process.argv[3];
if(!ONLY){
  const left=[...fs.readFileSync(path.join(__dirname,'../js/battles.js'),'utf8').matchAll(/^  (\w+):\{$/gm)].map(m=>m[1]);
  const run=()=>{const b=left.shift(); if(b) require('child_process').spawn(process.execPath,[__filename,N,b],{stdio:'inherit'}).on('exit',c=>{if(c) process.exitCode=1;run();});};
  require('os').cpus().forEach(run); return;
}
const src=['rules','battles','ai'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8')).join('\n');
new Function('N','k',src+`
  const B=BATTLES[k]; if(B.map.length!==ROWS||[...B.map,...B.us,...B.them].some(l=>l.length!==COLS)) throw Error('bad map '+k);
  const wins=[0,0,0]; let turns=0,night=0,fights=0;
  for(let i=0;i<N;i++){
    const E=newGame(k); let guard=0;
    while(!E.over){
      let e; while(!E.over&&(e=playMove(E,Math.random))){
        if(e.combat) fights++;
        if(++guard>5000) throw Error('endless game '+k);
        if(E.orders<0||new Set(E.u.map(u=>u.p)).size!==E.u.length||E.u.some(u=>routs(u)||NUMBERS.some(n=>!Number.isInteger(u[n])||u[n]<0||u[n]>u.max[n]))) throw Error('invalid state '+JSON.stringify(e));
      }
      if(!E.over) endTurn(E);
    }
    wins[E.over.g<0?2:E.over.g]++; turns+=E.turn; night+=E.over.cause==='night';
  }
  console.log(k.padEnd(11),'player side wins',(wins[0]/N*100).toFixed(0)+'%, turns',(turns/N).toFixed(1)+', fights',(fights/N).toFixed(0)+', ended by nightfall',(night/N*100).toFixed(0)+'%');
`)(N,ONLY);
