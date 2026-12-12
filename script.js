const menuButton=document.querySelector("#menuButton");
const nav=document.querySelector("#nav");
menuButton.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));menuButton.textContent=open?"×":"☰";});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menuButton.setAttribute("aria-expanded","false");menuButton.textContent="☰";}));
const start=document.querySelector("#start"),timer=document.querySelector("#timer"),phase=document.querySelector("#phase"),instruction=document.querySelector("#instruction"),orb=document.querySelector("#orb");
let remaining=60,interval=null,phaseTimer=null,step=0;
const phases=[{name:"Inhala",text:"Toma aire suavemente, si te resulta cómodo."},{name:"Exhala",text:"Deja salir el aire con calma, sin forzarlo."}];
function showTime(){timer.textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");}
function nextPhase(){phase.textContent=phases[step].name;instruction.textContent=phases[step].text;step=(step+1)%2;phaseTimer=setTimeout(nextPhase,4000);}
function stop(done){clearInterval(interval);clearTimeout(phaseTimer);interval=null;phaseTimer=null;orb.classList.remove("active");remaining=60;showTime();phase.textContent=done?"¡Bien!":"Listo";instruction.textContent=done?"Terminaste tu pausa. Continúa a tu propio ritmo.":"Cuando estés preparado/a, inicia tu pausa.";start.textContent=done?"Repetir pausa ↻":"Volver a comenzar →";}
start.addEventListener("click",()=>{if(interval){stop(false);return;}remaining=60;step=0;showTime();start.textContent="Detener pausa ■";orb.classList.add("active");nextPhase();interval=setInterval(()=>{remaining--;showTime();if(remaining<=0)stop(true);},1000);});
showTime();

/* Música ambiental original: se inicia únicamente al pulsar el control,
   porque los navegadores bloquean el audio automático. */
const musicButton=document.querySelector("#musicButton");
let audioCtx=null,musicMaster=null,musicNodes=[],musicTimer=null,musicOn=false,barIndex=0;
const progressions=[
 [261.63,329.63,392.00,523.25],
 [220.00,261.63,329.63,440.00],
 [174.61,220.00,261.63,392.00],
 [196.00,246.94,293.66,392.00]
];
function playPad(frequency,when,duration,level){
 const osc=audioCtx.createOscillator();
 const voiceGain=audioCtx.createGain();
 const low=audioCtx.createBiquadFilter();
 osc.type="sine";
 osc.frequency.setValueAtTime(frequency,when);
 low.type="lowpass";low.frequency.value=900;
 voiceGain.gain.setValueAtTime(0.0001,when);
 voiceGain.gain.linearRampToValueAtTime(level,when+1.8);
 voiceGain.gain.setValueAtTime(level,when+duration-1.8);
 voiceGain.gain.linearRampToValueAtTime(0.0001,when+duration);
 osc.connect(low);low.connect(voiceGain);voiceGain.connect(musicMaster);
 osc.start(when);osc.stop(when+duration+.08);
 musicNodes.push(osc);
}
function playBar(){
 if(!musicOn||!audioCtx||!musicMaster)return;
 const chord=progressions[barIndex%progressions.length];
 const when=audioCtx.currentTime+.08;
 chord.forEach((note,index)=>playPad(note,when,7.6,index===0?0.19:0.13));
 playPad(chord[2]*2,when+1.9,4.6,.065);
 barIndex++;
}
async function startMusic(){
 try{
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine){musicButton.textContent="Audio no compatible";return;}
  if(!audioCtx)audioCtx=new AudioEngine();
  if(audioCtx.state==="suspended")await audioCtx.resume();
  if(musicOn)return;
  musicMaster=audioCtx.createGain();
  musicMaster.gain.setValueAtTime(.0001,audioCtx.currentTime);
  musicMaster.gain.linearRampToValueAtTime(0.95,audioCtx.currentTime+0.8);
  musicMaster.connect(audioCtx.destination);
  musicOn=true;barIndex=0;playBar();
  musicTimer=setInterval(playBar,7600);
  musicButton.textContent="♫ Pausar música";
  musicButton.setAttribute("aria-pressed","true");
 }catch(error){
  musicButton.textContent="♫ Reintentar música";
  musicButton.setAttribute("aria-pressed","false");
 }
}
function pauseMusic(){
 musicOn=false;
 if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
 if(musicMaster&&audioCtx){
  const now=audioCtx.currentTime;
  musicMaster.gain.cancelScheduledValues(now);
  musicMaster.gain.setTargetAtTime(.0001,now,.18);
  const oldMaster=musicMaster;
  setTimeout(()=>{musicNodes.forEach(node=>{try{node.stop()}catch(error){}});musicNodes=[];oldMaster.disconnect();},900);
  musicMaster=null;
 }
 musicButton.textContent="♫ Escuchar música";
 musicButton.setAttribute("aria-pressed","false");
}
musicButton.textContent="♫ Escuchar música";
musicButton.addEventListener("click",()=>{if(musicOn)pauseMusic();else startMusic();});
