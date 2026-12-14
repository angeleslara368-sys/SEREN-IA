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

/* Grabación real de agua en cascada, servida desde Wikimedia Commons.
   Se reproduce solo después de pulsar el botón. */
const musicButton=document.querySelector("#musicButton");
const waterfallAudio=new Audio("https://commons.wikimedia.org/wiki/Special:Redirect/file/Water_fall.ogg");
waterfallAudio.loop=true;
waterfallAudio.preload="none";
waterfallAudio.volume=0.42;
let musicOn=false;
musicButton.textContent="♫ Escuchar cascada";
musicButton.addEventListener("click",async()=>{
 if(!musicOn){
  try{
   await waterfallAudio.play();
   musicOn=true;
   musicButton.textContent="♫ Pausar cascada";
   musicButton.setAttribute("aria-pressed","true");
  }catch(error){
   musicButton.textContent="♫ Reintentar sonido";
   musicButton.setAttribute("aria-pressed","false");
  }
 }else{
  waterfallAudio.pause();
  musicOn=false;
  musicButton.textContent="♫ Escuchar cascada";
  musicButton.setAttribute("aria-pressed","false");
 }
});
