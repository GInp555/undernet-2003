// Presentation only. No game state or random draws.
const fx=(()=>{
 const sound=document.getElementById('sound');
 const toast=document.getElementById('toast');
 const tones={done:[740,988],rare:[523,784,1047],relic:[659,988,1319,1568],virus:[294,196,294],arrest:[330,247,165,82]};
 let enabled=false,ctx,timer,lastRisk,lastGame;
 try{enabled=localStorage.getItem('undernet_se')==='on'}catch{}
 function label(){
  sound.textContent=enabled?'SE ON':'SE OFF';
  sound.setAttribute('aria-pressed',String(enabled));
 }
 function unlock(){
  if(!enabled)return;
  try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{}
 }
 function beep(kind){
  if(!enabled||!ctx)return;
  tones[kind].forEach((hz,i)=>{
   const t=ctx.currentTime+i*(kind==='arrest'?.16:.08);
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type=kind==='virus'?'square':'triangle';
   osc.frequency.value=hz;
   gain.gain.setValueAtTime(.001,t);
   gain.gain.linearRampToValueAtTime(.075,t+.008);
   gain.gain.exponentialRampToValueAtTime(.001,t+.15);
   osc.connect(gain).connect(ctx.destination);
   osc.start(t);osc.stop(t+.16);
  });
 }
 label();
 document.addEventListener('click',unlock,true);
 sound.onclick=()=>{
  enabled=!enabled;
  label();
  try{localStorage.setItem('undernet_se',enabled?'on':'off')}catch{}
  if(enabled){unlock();beep('done')}
 };
 function clear(){
  clearTimeout(timer);
  toast.hidden=true;
  delete document.body.dataset.mood;
 }
 function play(kind,item){
  beep(kind);
  if(kind==='done')return;
  clear();
  const danger=kind==='virus';
  toast.className=kind;
  toast.textContent=danger?'⚠ ウイルス検出':item?'★ 珍品を発見！':'✦ レアファイル発見';
  if(item){
   const img=new Image();
   img.src='assets/'+item.id+'.svg';
   img.alt='';
   toast.append(img,item.name);
  }
  toast.hidden=false;
  document.body.dataset.mood=kind;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const color=danger?'#ff4848':'#ffcf46';
   document.querySelector('.shell').animate([{boxShadow:'inset 0 0 42px '+color},{boxShadow:'inset 0 0 0 transparent'}],{duration:550});
  }
  timer=setTimeout(clear,item?1750:950);
 }
 function update(game,risk){
  if(lastGame!==game)clear();
  else if(game.ended){
   clear();
   beep('arrest');
  }else if(risk>lastRisk){
   const chip=document.getElementById('risk-chip');
   chip.append(' ↑');
   const status=document.getElementById('status');
   status.textContent='⚠ 逮捕リスク上昇 ｜ '+status.textContent;
   if(toast.hidden){
    document.body.dataset.mood='risk';
    clearTimeout(timer);
    timer=setTimeout(clear,1400);
   }
  }
  lastGame=game;
  lastRisk=risk;
 }
 return {play,update};
})();
