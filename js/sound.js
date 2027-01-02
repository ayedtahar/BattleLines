/* Plays the recordings of sound-data.js. Several takes of one sound are used in turn. */
const TAKES={gallop:['gallop1','gallop2'],weapons:['weapons1','weapons2','weapons3'],arrows:['arrows1','arrows2']};
const VOLUME={march:.6,gallop:.7,line:.8,weapons:.8,arrows:.9,slings:.8,javelins:.9};
const buffers={}, turnOf={};
let audio=null, master=null, soundOn=true;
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
function emit(name,volume){
  const s=audio.createBufferSource(), g=audio.createGain(); s.buffer=buffers[name]; g.gain.value=volume;
  s.connect(g).connect(master); s.start();
}
async function play(name){
  if(!soundOn||document.hidden) return;
  try{
    openAudio(); await soundsReady;
    const takes=TAKES[name]||[name], i=turnOf[name]=((turnOf[name]??-1)+1)%takes.length;
    emit(takes[i],VOLUME[name]);
  }catch{} /* the game goes on without sound */
}
function setSound(on){
  soundOn=on; try{localStorage.setItem('battlelines-sound',on?'on':'off');}catch{}
  if(audio) master.gain.value=on?.9:0;
}
document.addEventListener('visibilitychange',()=>{if(audio) document.hidden?audio.suspend():audio.resume();});
/* phones only allow sound after a first tap, wherever it is */
addEventListener('click',()=>{if(soundOn) try{openAudio();}catch{}},{once:true});
