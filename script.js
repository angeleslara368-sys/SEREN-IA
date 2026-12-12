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

/* Banda sonora ambiental original generada en el navegador. */
const musicButton=document.querySelector("#musicButton");
let musicContext=null,musicMaster=null,musicVoices=[],musicLoop=null,musicEnabled=false;
function makeTone(freq,when,duration,volume,type="sine"){
 const osc=musicContext.createOscillator(),gain=musicContext.createGain(),filter=musicContext.createBiquadFilter();
 osc.type=type;osc.frequency.setValueAtTime(freq,when);filter.type="lowpass";filter.frequency.value=1200;
 gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(volume,when+.8);gain.gain.setValueAtTime(volume,when+Math.max(.9,duration-.8));gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
 osc.connect(filter);filter.connect(gain);gain.connect(musicMaster);osc.start(when);osc.stop(when+duration+.1);musicVoices.push(osc);
}
function scheduleMusic(){
 if(!musicEnabled||!musicContext)return;
 const now=musicContext.currentTime;
 const chords=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
 let bar=0;
 musicLoop=setInterval(()=>{
  if(!musicEnabled)return;
  const t=musicContext.currentTime+.05,chord=chords[bar%chords.length];
  chord.forEach((f,i)=>makeTone(f,t,4.2,.045-(i*.006),"sine"));
  makeTone([523.25,493.88,440,392][bar%4],t+1.15,2.1,.025,"sine");
  bar++;
 },4000);
 const chord=chords[0];chord.forEach((f,i)=>makeTone(f,now+.05,4.2,.045-(i*.006),"sine"));
 makeTone(523.25,now+1.2,2.1,.025,"sine");
}
async function startMusic(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio){musicButton.textContent="♫ Audio no compatible";return;}
  musicContext=musicContext||new Audio();
  await musicContext.resume();
  musicMaster=musicContext.createGain();musicMaster.gain.setValueAtTime(.0001,musicContext.currentTime);musicMaster.gain.exponentialRampToValueAtTime(.8,musicContext.currentTime+1.4);musicMaster.connect(musicContext.destination);
  musicEnabled=true;scheduleMusic();
  musicButton.textContent="♫ Pausar música";musicButton.setAttribute("aria-pressed","true");
 }catch(error){musicButton.textContent="♫ No se pudo activar · reintentar";musicButton.setAttribute("aria-pressed","false");}
}
function pauseMusic(){
 musicEnabled=false;clearInterval(musicLoop);musicLoop=null;
 if(musicMaster&&musicContext){const now=musicContext.currentTime;musicMaster.gain.cancelScheduledValues(now);musicMaster.gain.setTargetAtTime(.0001,now,.12);setTimeout(()=>{musicVoices.forEach(v=>{try{v.stop()}catch(e){}});musicVoices=[];musicMaster?.disconnect();musicMaster=null;},600);}
 musicButton.textContent="♫ Activar música";musicButton.setAttribute("aria-pressed","false");
}
musicButton.addEventListener("click",()=>{if(musicEnabled)pauseMusic();else startMusic();});
