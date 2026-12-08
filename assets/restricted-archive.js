/* Presentation only. Authorization and signed audio remain in the existing player. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const room=$('relic-player'),home=$('crew-home'),play=$('relic-play'),audio=$('relic-audio'),lock=$('relic-lock-status'),range=$('relic-seek'),elapsed=$('relic-elapsed'),duration=$('relic-duration'),state=$('relic-archive-state'),progress=$('relic-fragments'),transport=$('relic-transport');
 if([room,home,play,audio,lock,range,elapsed,duration,state,progress,transport].some(x=>!x))return;
 const diamonds=[...progress.querySelectorAll('i')];
 let revealed=false,dragging=false;
 function format(n){if(!Number.isFinite(n)||n<0)return '—:—';n=Math.floor(n);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
 function time(){
  const ready=room.dataset.archive==='unsealed'&&Number.isFinite(audio.duration)&&audio.duration>0;
  range.disabled=!ready;
  if(!ready){range.value='0';range.style.setProperty('--played','0%');elapsed.textContent='0:00';duration.textContent='—:—';return;}
  range.max=String(audio.duration);
  if(!dragging)range.value=String(audio.currentTime||0);
  range.style.setProperty('--played',Math.min(100,Number(range.value)/audio.duration*100)+'%');
  elapsed.textContent=format(dragging?Number(range.value):audio.currentTime);duration.textContent=format(audio.duration);
 }
 function sync(){
  const message=lock.textContent||'',match=message.match(/(\d+)\s*\/\s*4/),earned=/recording is earned/i.test(message),unsealed=!play.disabled&&/Unsealed/i.test(message);
  const count=unsealed||earned?4:match?Math.max(0,Math.min(4,Number(match[1]))):0;
  const mode=unsealed?'unsealed':earned?'earned':/Seeking/.test(message)?'checking':'sealed';
  room.dataset.archive=mode;
  room.dataset.playing=String(unsealed&&play.getAttribute('aria-label')==='Pause');
  state.textContent=mode==='unsealed'?'THE SEAL IS BROKEN':mode==='earned'?'THE FOUR ARE FOUND':mode==='checking'?'SEEKING THY RECORD':'THE RECORDING IS SEALED';
  diamonds.forEach((x,i)=>x.classList.toggle('found',i<count));
  progress.setAttribute('aria-label',count+' of 4 collected relics');
  transport.hidden=!unsealed;
  if(home.hidden)revealed=false;
  if(unsealed&&!room.hidden&&!home.hidden&&!revealed){revealed=true;room.classList.add('archive-reveal');}
  if(room.hidden||home.hidden)room.classList.remove('archive-reveal');
  time();
 }
 range.addEventListener('pointerdown',()=>{if(!range.disabled)dragging=true;});
 range.addEventListener('input',()=>{if(range.disabled)return;try{audio.currentTime=Number(range.value);}catch{}time();});
 for(const event of ['pointerup','pointercancel','change','blur'])range.addEventListener(event,()=>{dragging=false;time();});
 for(const event of ['timeupdate','loadedmetadata','durationchange','emptied','seeking','seeked','ended'])audio.addEventListener(event,time);
 const observer=new MutationObserver(sync);
 observer.observe(lock,{childList:true,characterData:true,subtree:true});
 observer.observe(play,{attributes:true,attributeFilter:['disabled','aria-label']});
 observer.observe(room,{attributes:true,attributeFilter:['hidden']});
 observer.observe(home,{attributes:true,attributeFilter:['hidden']});
 sync();
})();
