/* Every sound is made here by the browser: there are no audio files.
   Each entry of SOUNDS plays on audio context a, into node out, from time t. */
const noiseCache=new WeakMap();
function noise(a){
  if(!noiseCache.has(a)){const b=a.createBuffer(1,a.sampleRate,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;noiseCache.set(a,b);}
  return noiseCache.get(a);
}
/* volume that rises to v in `rise` seconds, then fades until t+len */
function shape(a,out,t,v,rise,len){
  const g=a.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+rise); g.gain.exponentialRampToValueAtTime(.0001,t+len); g.connect(out); return g;
}
function hiss(a,out,t,{f=1000,to=f,q=1,v=.3,rise=.004,len=.1,type='bandpass'}){
  const s=a.createBufferSource(), k=a.createBiquadFilter(); s.buffer=noise(a); s.loop=true;
  k.type=type; k.Q.value=q; k.frequency.setValueAtTime(f,t); k.frequency.exponentialRampToValueAtTime(to,t+len);
  s.connect(k).connect(shape(a,out,t,v,rise,len)); s.start(t,Math.random()*.8); s.stop(t+len+.02);
}
function tone(a,out,t,{f=200,to=f,v=.3,rise=.005,len=.2,type='sine'}){
  const o=a.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(to,t+len);
  o.connect(shape(a,out,t,v,rise,len)); o.start(t); o.stop(t+len+.02);
}
const drum=(a,out,t,v=.7)=>{tone(a,out,t,{f:130,to:48,v,len:.42}); hiss(a,out,t,{f:700,to:300,q:.7,v:v*.7,len:.1});};
function horn(a,out,t,f,len,v=.16){
  const k=a.createBiquadFilter(); k.type='lowpass'; k.frequency.setValueAtTime(350,t); k.frequency.linearRampToValueAtTime(1500,t+.15); k.connect(out);
  const g=a.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+.08); g.gain.setValueAtTime(v,t+len*.7); g.gain.linearRampToValueAtTime(.0001,t+len); g.connect(k);
  for(const d of [-5,4]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(g);o.start(t);o.stop(t+len+.02);}
}
const blade=(a,out,t,v=.12)=>{const f=1700+Math.random()*900; for(const [m,k] of [[1,1],[1.51,.7],[2.32,.45]]) tone(a,out,t,{f:f*m,to:f*m*.985,v:v*k,rise:.002,len:.28}); hiss(a,out,t,{f:4200,v:v*1.4,len:.05});};
const step=(a,out,t,v=.3)=>hiss(a,out,t,{f:520,to:260,q:.8,v:v*1.7,len:.09});
const hoof=(a,out,t,v=.4)=>{hiss(a,out,t,{f:480,q:3,v,len:.055}); tone(a,out,t,{f:150,to:85,v:v*.5,len:.06});};
const rattle=(a,out,t)=>{for(let i=0;i<7;i++) hiss(a,out,t+i*.036+Math.random()*.02,{f:1700+Math.random()*1300,q:5,v:.45,len:.035});};
const SOUNDS={
  tap:(a,o,t)=>hiss(a,o,t,{f:900,q:2,v:1.3,len:.06}),
  march:(a,o,t)=>{for(let i=0;i<4;i++){step(a,o,t+i*.15,.9);step(a,o,t+i*.15+.03,.5);}},
  gallop:(a,o,t)=>{for(let i=0;i<4;i++) for(const d of [0,.07,.14]) hoof(a,o,t+i*.24+d,.55);},
  line:(a,o,t)=>{for(let i=0;i<4;i++){drum(a,o,t+i*.28,.45);step(a,o,t+i*.28,.9);step(a,o,t+i*.28+.14,.7);}},
  arrows:(a,o,t)=>{rattle(a,o,t);for(let i=0;i<5;i++){const s=t+.25+i*.05;hiss(a,o,s,{f:3400,to:900,q:1.5,v:.8,rise:.05,len:.28});hiss(a,o,s+.29,{f:520,to:260,q:1,v:1.3,len:.08});}},
  clash:(a,o,t)=>{rattle(a,o,t);drum(a,o,t+.27,.5);for(let i=0;i<5;i++) blade(a,o,t+.28+i*.1+Math.random()*.04,.13);},
  destroyed:(a,o,t)=>{drum(a,o,t+.8,.8);hiss(a,o,t+.8,{f:500,to:120,q:.7,v:.45,len:.6});},
  elephant:(a,o,t)=>{const s=t+.75;for(const [m,v] of [[1,.22],[1.5,.13]]) tone(a,o,s,{f:330*m,to:760*m,v,rise:.12,len:.75,type:'sawtooth'});},
  reform:(a,o,t)=>{for(let i=0;i<3;i++){hiss(a,o,t+i*.17,{f:420,q:2,v:.8,len:.1});tone(a,o,t+i*.17,{f:210,to:140,v:.25,len:.1});}},
  turn:(a,o,t)=>{drum(a,o,t,.6);drum(a,o,t+.22,.4);drum(a,o,t+.36,.7);},
  start:(a,o,t)=>{horn(a,o,t,147,.45);horn(a,o,t+.45,220,.4);horn(a,o,t+.85,294,1);drum(a,o,t+.85,.6);},
  reinforcements:(a,o,t)=>{horn(a,o,t,220,.22);horn(a,o,t+.25,220,.22);horn(a,o,t+.5,330,.8);},
  victory:(a,o,t)=>{[[0,196,.25],[.25,262,.25],[.5,330,.25],[.75,392,1.3]].forEach(([d,f,l])=>horn(a,o,t+d,f,l,.13));horn(a,o,t+.75,262,1.3,.09);for(const d of [0,.25,.5,.75]) drum(a,o,t+d,.45);},
  defeat:(a,o,t)=>{[[0,220,.5],[.5,196,.5],[1,147,1.5]].forEach(([d,f,l])=>horn(a,o,t+d,f,l,.14));drum(a,o,t+1,.7);drum(a,o,t+1.6,.5);},
};
let audio=null, master=null, soundOn=true;
try{soundOn=localStorage.getItem('battlelines-sound')!=='off';}catch{}
function play(name){
  if(!soundOn||document.hidden) return;
  try{
    if(!audio){
      audio=new (window.AudioContext||window.webkitAudioContext)(); master=audio.createGain(); master.gain.value=.8;
      const limit=audio.createDynamicsCompressor(); master.connect(limit).connect(audio.destination);
    }
    if(audio.state!=='running') audio.resume();
    SOUNDS[name](audio,master,audio.currentTime+.02);
  }catch{} /* the game goes on without sound */
}
function setSound(on){
  soundOn=on; try{localStorage.setItem('battlelines-sound',on?'on':'off');}catch{}
  if(audio) master.gain.value=on?.8:0;
}
