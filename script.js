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
/* Música ambiental suave: se inicia solo al pulsar el botón. */
const musicButton=document.querySelector("#musicButton");
let audioContext=null, musicOn=false, musicOscillators=[], musicGains=[], musicTimer=null, noteIndex=0;
const melody=[261.63,329.63,392.00,329.63,293.66,349.23,440.00,349.23];
function startAmbientMusic(){
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx){musicButton.textContent="Audio no disponible";return;}
 audioContext=audioContext||new AudioCtx();
 audioContext.resume().then(()=>{
  const master=audioContext.createGain(); master.gain.setValueAtTime(0,audioContext.currentTime); master.gain.linearRampToValueAtTime(0.42,audioContext.currentTime+2); master.connect(audioContext.destination);
  musicGains.push(master);
  [174.61,220.00,261.63].forEach((frequency,index)=>{
   const osc=audioContext.createOscillator(), gain=audioContext.createGain();
   osc.type="sine"; osc.frequency.value=frequency;
   gain.gain.value=[0.12,0.075,0.055][index];
   osc.connect(gain); gain.connect(master); osc.start();
   musicOscillators.push(osc); musicGains.push(gain);
  });
  function playNote(){
   if(!musicOn)return;
   const osc=audioContext.createOscillator(), gain=audioContext.createGain();
   const now=audioContext.currentTime;
   osc.type="sine"; osc.frequency.value=melody[noteIndex%melody.length];
   gain.gain.setValueAtTime(0,now); gain.gain.linearRampToValueAtTime(0.09,now+0.25); gain.gain.exponentialRampToValueAtTime(0.001,now+3.2);
   osc.connect(gain); gain.connect(master); osc.start(now); osc.stop(now+3.3);
   musicOscillators.push(osc); musicGains.push(gain); noteIndex++;
  }
  musicOn=true; playNote(); musicTimer=setInterval(playNote,3500);
  musicButton.textContent="♫ Pausar música"; musicButton.setAttribute("aria-pressed","true");
 });
}
function stopAmbientMusic(){
 musicOn=false; clearInterval(musicTimer); musicTimer=null;
 if(audioContext){musicGains.forEach(g=>{try{g.disconnect();}catch(e){}});musicOscillators.forEach(o=>{try{o.stop();}catch(e){}});}
 musicGains=[];musicOscillators=[];
 musicButton.textContent="♫ Activar música";musicButton.setAttribute("aria-pressed","false");
}
musicButton.addEventListener("click",()=>{if(musicOn)stopAmbientMusic();else startAmbientMusic();});
