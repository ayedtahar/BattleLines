/* Plays the recordings of sound-data.js. Several takes of one sound are used in turn. */
const TAKES={clash:['clash1','clash2','clash3'],arrows:['arrows1','arrows2'],gallop:['gallop1','gallop2']};
const VOLUME={tap:.35,march:.6,gallop:.7,turn:.6,ambience:.13,elephant:.55};
const buffers={}, turnOf={};
let audio=null, master=null, ambience=null, soundOn=true;
try{soundOn=localStorage.getItem('battlelines-sound')!=='off';}catch{}
/* decoding does not need a tap from the player, only playing does */
const soundsReady=(async()=>{
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext; if(!Offline) return;
  const decoder=new Offline(2,1,44100);
  await Promise.all(Object.entries(SOUND_DATA).map(([name,text])=>new Promise(done=>{
    const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0));
    decoder.decodeAudioData(bytes.buffer,b=>{buffers[name]=b;done();},done);
  })));
})().catch(()=>{});
function openAudio(){
  if(!audio){
    audio=new (window.AudioContext||window.webkitAudioContext)(); master=audio.createGain(); master.gain.value=soundOn?.9:0;
    master.connect(audio.createDynamicsCompressor()).connect(audio.destination);
  }
  if(audio.state!=='running') audio.resume();
}
function emit(name,volume,loop=false){
  const s=audio.createBufferSource(), g=audio.createGain(); s.buffer=buffers[name]; s.loop=loop; g.gain.value=volume;
  s.connect(g).connect(master); s.start(); return {s,g};
}
async function play(name){
  if(!soundOn||document.hidden) return;
  try{
    openAudio(); await soundsReady;
    const takes=TAKES[name]||[name], i=turnOf[name]=((turnOf[name]??-1)+1)%takes.length;
    emit(takes[i],VOLUME[name]??.8);
  }catch{} /* the game goes on without sound */
}
/* the distant battle heard during a game */
let wantAmbience=false;
async function setAmbience(on){
  wantAmbience=on;
  try{
    if(!on){if(ambience){ambience.g.gain.setTargetAtTime(0,audio.currentTime,.5);ambience.s.stop(audio.currentTime+3);ambience=null;}return;}
    if(!soundOn) return;
    openAudio(); await soundsReady;
    if(wantAmbience&&!ambience){ambience=emit('ambience',0,true);ambience.g.gain.setTargetAtTime(VOLUME.ambience,audio.currentTime,1.5);}
  }catch{}
}
function setSound(on){
  soundOn=on; try{localStorage.setItem('battlelines-sound',on?'on':'off');}catch{}
  if(audio) master.gain.value=on?.9:0; if(on&&wantAmbience) setAmbience(true);
}
document.addEventListener('visibilitychange',()=>{if(audio) document.hidden?audio.suspend():audio.resume();});
