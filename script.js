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
/* Música ambiental suave: requiere activar el sonido con un toque. */
const musicButton=document.querySelector("#musicButton");
let audioContext=null, musicNodes=[], musicOn=false;
function startAmbientMusic(){
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx)return;
 audioContext=audioContext||new AudioCtx();
 audioContext.resume();
 const master=audioContext.createGain(); master.gain.value=0.025; master.connect(audioContext.destination);
 [174.61,220,261.63].forEach((frequency,index)=>{
  const osc=audioContext.createOscillator(), gain=audioContext.createGain();
  osc.type="sine"; osc.frequency.value=frequency; gain.gain.value=index===0?0.55:0.22;
  osc.connect(gain); gain.connect(master); osc.start(); musicNodes.push(osc);
 });
 musicNodes.push(master); musicOn=true;
 musicButton.textContent="♫ Pausar música"; musicButton.setAttribute("aria-pressed","true");
}
function stopAmbientMusic(){
 musicNodes.forEach(node=>{try{if(node.stop)node.stop();else node.disconnect();}catch(e){}});
 musicNodes=[]; musicOn=false;
 musicButton.textContent="♫ Activar música"; musicButton.setAttribute("aria-pressed","false");
}
musicButton.addEventListener("click",()=>{if(musicOn)stopAmbientMusic();else startAmbientMusic();});
