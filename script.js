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

/* Sonido ambiental original de cascada.
   Se activa al pulsar el botón porque el navegador bloquea el audio automático. */
const musicButton=document.querySelector("#musicButton");
let audioCtx=null,musicMaster=null,musicSources=[],musicTimer=null,musicOn=false;
function makeWaterNoise(){
 const length=audioCtx.sampleRate*5;
 const buffer=audioCtx.createBuffer(1,length,audioCtx.sampleRate);
 const data=buffer.getChannelData(0);
 let brown=0;
 for(let i=0;i<length;i++){
  const white=Math.random()*2-1;
  brown=(brown+0.025*white)/1.025;
  data[i]=brown*3.5;
 }
 return buffer;
}
function startWaterLayer({frequency,type,gain,modulation=0}){
 const source=audioCtx.createBufferSource();
 source.buffer=makeWaterNoise();
 source.loop=true;
 const filter=audioCtx.createBiquadFilter();
 filter.type=type;
 filter.frequency.value=frequency;
 filter.Q.value=0.65;
 const layerGain=audioCtx.createGain();
 layerGain.gain.value=gain;
 source.connect(filter);
 filter.connect(layerGain);
 layerGain.connect(musicMaster);
 source.start();
 musicSources.push(source);
 if(modulation){
  const lfo=audioCtx.createOscillator();
  const lfoGain=audioCtx.createGain();
  lfo.frequency.value=modulation;
  lfoGain.gain.value=gain*0.22;
  lfo.connect(lfoGain);
  lfoGain.connect(layerGain.gain);
  lfo.start();
  musicSources.push(lfo);
 }
}
function startMusic(){
 try{
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine){musicButton.textContent="Audio no compatible";return;}
  if(!audioCtx)audioCtx=new AudioEngine();
  audioCtx.resume().then(()=>{
   if(musicOn)return;
   musicMaster=audioCtx.createGain();
   musicMaster.gain.setValueAtTime(0.0001,audioCtx.currentTime);
   musicMaster.gain.linearRampToValueAtTime(0.72,audioCtx.currentTime+1.4);
   musicMaster.connect(audioCtx.destination);
   musicOn=true;
   /* Capa grave: el caudal continuo de la cascada. */
   startWaterLayer({frequency:1050,type:"lowpass",gain:0.78,modulation:0.09});
   /* Capa brillante: el agua que salpica y cae sobre la superficie. */
   startWaterLayer({frequency:2600,type:"bandpass",gain:0.20,modulation:0.16});
   /* Brillo suave de gotas lejanas. */
   startWaterLayer({frequency:5200,type:"highpass",gain:0.055,modulation:0.07});
   musicButton.textContent="♫ Pausar cascada";
   musicButton.setAttribute("aria-pressed","true");
  });
 }catch(error){
  musicButton.textContent="♫ Reintentar sonido";
  musicButton.setAttribute("aria-pressed","false");
 }
}
function pauseMusic(){
 musicOn=false;
 if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
 if(musicMaster&&audioCtx){
  const now=audioCtx.currentTime;
  musicMaster.gain.cancelScheduledValues(now);
  musicMaster.gain.setTargetAtTime(0.0001,now,0.22);
  const oldMaster=musicMaster;
  const oldSources=musicSources.slice();
  setTimeout(()=>{
   oldSources.forEach(source=>{try{source.stop()}catch(error){}});
   oldMaster.disconnect();
  },1100);
  musicMaster=null;
  musicSources=[];
 }
 musicButton.textContent="♫ Escuchar cascada";
 musicButton.setAttribute("aria-pressed","false");
}
musicButton.textContent="♫ Escuchar cascada";
musicButton.addEventListener("click",()=>{if(musicOn)pauseMusic();else startMusic();});
