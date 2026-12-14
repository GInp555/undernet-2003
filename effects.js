// Presentation only. No game state or random draws.
const fx=(()=>{
 const sound=document.getElementById('sound');
 const toast=document.getElementById('toast');
 const tones={cash:[659,988,1319],upgrade:[392,523,784,1047],assemble:[392,494,587,784,1175],
  mutation:[110,147,139,294,440,880],low:[494,370],cut:[440,294],fake:[330,220,147],corrupt:[247,165,110],
  good:[523,659],done:[740,988],rare:[523,784,1047],relic:[659,988,1319,1568],virus:[294,196,294],arrest:[330,247,165,82]};
 let enabled=false,ctx,timer,opening,previous,bus;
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
  if(bus)bus.disconnect();
  bus=ctx.createGain();
  bus.connect(ctx.destination);
  if(kind==='mutation'&&!reduced.matches){
   const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.28),ctx.sampleRate);
   const samples=buffer.getChannelData(0);
   let seed=11;
   for(let i=0;i<samples.length;i++){
    seed=(seed*16807)%2147483647;
    samples[i]=(seed/2147483647-.5)*.055*(1-i/samples.length);
   }
   const noise=ctx.createBufferSource();
   noise.buffer=buffer;noise.connect(bus);noise.start();
  }
  tones[kind].forEach((hz,i)=>{
   const t=ctx.currentTime+i*(kind==='arrest'?.16:.08);
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type=kind==='virus'?'square':'triangle';
   osc.frequency.value=hz;
   gain.gain.setValueAtTime(.001,t);
   gain.gain.linearRampToValueAtTime(.075,t+.008);
   gain.gain.exponentialRampToValueAtTime(.001,t+.15);
   osc.connect(gain).connect(bus);
   osc.start(t);osc.stop(t+.16);
  });
 }
 label();
 document.addEventListener('click',unlock,true);
 sound.onclick=()=>{
  enabled=!enabled;
  label();
  try{localStorage.setItem('undernet_se',enabled?'on':'off')}catch{}
  if(enabled){unlock();beep('done')}else bus?.disconnect()
 };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const signed=n=>n>0?'+'+n:String(n);
 const money=n=>n.toLocaleString('ja-JP')+'円';
 const el=id=>document.getElementById(id);
 const animate=(node,keyframes,ms)=>{
  if(!reduced.matches)node?.animate?.(keyframes,{duration:ms,easing:'ease-out'});
 };
 function clear(){
  clearTimeout(timer);
  clearTimeout(opening);
  toast.hidden=true;
  toast.replaceChildren();
  delete document.body.dataset.mood;
  document.body.classList.remove('opening');
  el('unpack')?.remove();
 }
 function react(kind){
  document.body.dataset.mood=kind;
  beep(kind);
 }
 function notify(kind,title,lines,duration,image){
  react(kind);
  toast.className=kind;
  toast.hidden=false;
  if(image){
   const img=new Image();
   img.src='assets/'+image+'.svg';
   img.alt='';
   toast.append(img);
  }
  const heading=document.createElement('strong');
  heading.textContent=title;
  toast.append(heading);
  for(const text of lines){
   const line=document.createElement('div');
   line.textContent=text;
   toast.append(line);
  }
  animate(toast,[{opacity:.2,scale:'.87'},{opacity:1,scale:'1.04',offset:.6},{scale:'1'}],200);
  timer=setTimeout(clear,duration);
 }
 function unpack(after){
  const box=el('pending');
  const card=box.querySelector('.receipt');
  const kind=card.classList[1];
  const cover=document.createElement('button');
  cover.id='unpack';
  cover.innerHTML='<b>▰▰▰▰▰▰　100%</b><br>受信完了 ・ タップで開封';
  document.body.classList.add('opening');
  box.append(cover);
  function reveal(){
   clear();
   react(kind);
   const big=['rare','relic'].includes(kind);
   animate(card,[{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'none'}],180);
   if(big||kind==='virus'){
    animate(card,[{boxShadow:'inset 0 0 36px '+(big?'#ffbf21':'#ef445c')},{boxShadow:'none'}],700);
   }
   if(after)after();
   else timer=setTimeout(clear,big?1550:650);
  }
  cover.onclick=reveal;
  if(reduced.matches)reveal();
  else opening=setTimeout(reveal,320);
 }
 // Read snapshots only, including simultaneous rewards from a single action.
 function update(game,info){
  const last=previous;
  const now={game,...info,money:game.money,karma:game.karma,rep:game.reputation,
   downloads:game.downloads,relics:game.relics.length,mature:game.virusAchievements,
   security:game.security,first:game.inventory[0],jobs:game.jobsDone};
  previous=now;
  clear();
  if(last?.game!==game)return;
  if(game.ended){beep('arrest');return}
  const rows=[];
  let kind,title,duration=680;
  if(now.money>last.money){
   kind='cash';
   title='＋'+money(now.money-last.money);
   const count=now.jobs-last.jobs;
   if(count>1){title='一括納品 '+count+'件　'+title;duration=1700}
   rows.push((count===1?'納品完了 ｜ ':'')+money(last.money)+' → '+money(now.money));
   animate(el('stats').querySelector('strong'),[{background:'#ffce48',color:'#603500'},{background:'transparent'}],680);
  }
  if(now.karma!==last.karma||info.event==='good'||info.event==='fake'){
   const change=now.karma-last.karma;
   kind=kind||'good';
   title=title||(change>0?'通信網の汚染が進行':'良品を放流');
   rows.push(`カルマ ${signed(last.karma)} → ${signed(now.karma)}（${signed(change)}）｜ 評判 ${signed(now.rep)}`);
   duration=1450;
  }
  if(now.risk>last.risk){
   el('risk-chip').append(' ↑');
   el('status').textContent='⚠ 逮捕リスク上昇 ｜ '+el('status').textContent;
   rows.push('⚠ 逮捕リスク上昇');
   kind='virus';title=title||'監視が強まった';
  }
  if(now.money<last.money){
   kind='upgrade';duration=1150;
   title='強化完了　−'+money(last.money-now.money);
   if(now.pc!==last.pc)rows.push(`PC ×${last.pc} → ×${now.pc} ｜ 予約 ${last.capacity} → ${now.capacity}件`);
   if(now.line!==last.line)rows.push(`回線 ×${last.line} → ×${now.line}`);
   if(now.slots!==last.slots)rows.push(`HDD ${last.slots} → ${now.slots}枠`);
   if(now.security!==last.security)rows.push(`隔離解析 Lv.${last.security} → Lv.${now.security}`);
  }
  if(info.event==='assemble'){
   kind='assemble';duration=1650;
   title='★ 4/4 復元成功！';
   rows.push(now.first.name,'4枠 → 1枠　＋12 XP');
  }
  if(now.mature>last.mature){
   if(title)rows.unshift(title);
   kind='mutation';duration=1900;
   title='変異成功 ｜ '+info.active.name;
   rows.push(info.active.curse+' → '+info.active.blessing);
  }
  let image;
  if(now.relics>last.relics){
   if(title)rows.unshift(title);
   image=info.relic.id;
   title='★ '+info.relic.name;
   kind='relic';duration=1900;
   rows.push(`珍品アルバム　${now.relics} / ${info.count}`);
  }
  const show=kind?()=>notify(kind,title,rows,duration,image):null;
  if(now.downloads>last.downloads&&game.pending)unpack(show);
  else show?.();
 }
 function progress(id,amount,q){
  const bar=document.querySelector(`.invest select[data-id="${id}"]`)?.closest('.transfer-row').querySelector('.bar i');
  animate(bar,[{width:(100*(q.total-q.remaining-amount)/q.total)+'%'},{width:(100*(q.total-q.remaining)/q.total)+'%'}],230);
 }
 return {update,progress};
})();
