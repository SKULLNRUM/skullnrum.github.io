
const voyageSaveAllowed=new Set(['voyage-sacred-om','voyage-mother-flame','voyage-eye-of-dawn','isle-sunless-compass','isle-black-disc-awakened','ghost-ship-omen','isle-bell-awakened','isle-dawn-bridge','isle-first-dawn','isle-inverted-temple','isle-black-testament','isle-golden-testament','isle-crimson-testament','isle-city-remembers','isle-remembrance-v22','ghost-compass-reaction','forgotten']);
const voyageRelicMarker={'sacred-om':'voyage-sacred-om','mother-flame':'voyage-mother-flame','eye-of-dawn':'voyage-eye-of-dawn','sunless-compass':'isle-sunless-compass'};
let voyageSave=null;
const voyagePending=new Set();
function validVoyageMarkers(value){return Array.isArray(value)?value.filter(x=>typeof x==='string'&&x.length<=100).slice(0,512):[];}
function readVoyageLocal(key){try{return validVoyageMarkers(JSON.parse(localStorage.getItem(key)||'[]'));}catch{return [];}}
async function prepareVoyageSave(db,uid){
 const key='skullnrum.sea.discoveries.account.'+uid,legacy='skullnrum.sea.discoveries.v1';
 const initial=new Set(readVoyageLocal(key)),confirmed=new Set();
 try{
  const migrationKey='skullnrum.sea.legacy.claimed';
  if(!localStorage.getItem(migrationKey)){
   for(const id of readVoyageLocal(legacy))initial.add(id);
   localStorage.setItem(key,JSON.stringify([...initial]));
   localStorage.setItem(migrationKey,uid);
  }
 }catch{}
 try{
  const [saved,verified]=await Promise.all([
   db.from('voyage_saved_progress').select('discovery_id').eq('member_id',uid),
   db.from('member_voyage_relics').select('relic_id').eq('member_id',uid)
  ]);
  if(!saved.error)for(const row of saved.data||[]){if(voyageSaveAllowed.has(row.discovery_id)){initial.add(row.discovery_id);confirmed.add(row.discovery_id);}}
  if(!verified.error)for(const row of verified.data||[]){if(voyageRelicMarker[row.relic_id])initial.add(voyageRelicMarker[row.relic_id]);}
 }catch(e){console.warn('Voyage account restore unavailable; using saved device progress',e);}
 voyageSave={db,uid,key,initial,confirmed,inFlight:new Set()};
 try{localStorage.setItem(key,JSON.stringify([...initial]));localStorage.setItem(legacy,JSON.stringify([...initial]));localStorage.removeItem('skullnrum.sea.bottle');}catch{}
}
function snapshotVoyage(){try{if(typeof discoveries!=='undefined'&&discoveries instanceof Set)return new Set([...discoveries,...(voyageSave?.initial||[])]);}catch{}return new Set(voyageSave?.initial||[]);}
function trackVoyageJob(job){voyagePending.add(job);job.finally(()=>voyagePending.delete(job));}
function persistVoyage(){
 const state=voyageSave;if(!state)return;const all=snapshotVoyage();
 state.initial=all;try{localStorage.setItem(state.key,JSON.stringify([...all]));}catch{}
 for(const discovery_id of all){
  if(!voyageSaveAllowed.has(discovery_id)||state.confirmed.has(discovery_id)||state.inFlight.has(discovery_id))continue;
  state.inFlight.add(discovery_id);
  trackVoyageJob(Promise.resolve(state.db.from('voyage_saved_progress').insert({member_id:state.uid,discovery_id})).then(({error})=>{if(!error||error.code==='23505')state.confirmed.add(discovery_id);else console.warn('Voyage progress pending sync',error.code);}).catch(()=>{}).finally(()=>state.inFlight.delete(discovery_id)));
  }

}
function installVoyageSave(){
 if(!voyageSave)return;
 try{
  if(typeof discover==='function'&&typeof discoveries!=='undefined'){
   for(const id of voyageSave.initial){if(!discoveries.has(id))discover(id);}
   const previous=discover;discover=function(id){const result=previous(id);persistVoyage();return result;};
  }
 }catch(e){console.warn('Voyage checkpoint binding unavailable',e);}
 persistVoyage();
 try{
  if(typeof recordButton!=='undefined'){
   recordButton.textContent='Relics';
   recordButton.setAttribute('aria-label','View saved voyage relics');
   const panel=document.getElementById('voyageReceipt');
   const code=document.getElementById('voyageReceiptCode');
   const copy=document.getElementById('voyageReceiptCopy'),open=document.getElementById('voyageReceiptOpen'),out=document.getElementById('voyageReceiptStatus');
   if(panel&&code&&copy&&open&&out){
    code.hidden=true;copy.hidden=true;open.hidden=true;
    const intro=panel.querySelector('p'),small=panel.querySelector('small');
    if(intro)intro.textContent='Every relic is saved automatically to thy account.';
    if(small)small.textContent='No receipt or Captain approval is required.';
    recordButton.onclick=()=>{
     persistVoyage();panel.hidden=false;
     const all=snapshotVoyage(),ids=Object.values(voyageRelicMarker).filter(id=>all.has(id));
     const saved=ids.filter(id=>voyageSave.confirmed.has(id)).length;
     out.textContent=ids.length+' / 4 relics collected · '+saved+' saved to thy account';
     Promise.allSettled([...voyagePending]).then(()=>{
      if(!panel.hidden){const n=ids.filter(id=>voyageSave.confirmed.has(id)).length;out.textContent=ids.length+' / 4 relics collected · '+n+' saved'+(n<ids.length?' · Sync pending':'');}
     });
    };
   }
  }
 }catch(e){console.warn('Relic record display unavailable',e);}
 window.addEventListener('pagehide',persistVoyage);
 window.addEventListener('online',persistVoyage);
 window.addEventListener('pageshow',persistVoyage);
 setInterval(()=>{if(!document.hidden)persistVoyage();},12000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)persistVoyage();});
}

function installVoyageMapNavigation(){
 const header=document.querySelector('#sea > header');
 if(!header||document.getElementById('return-restricted'))return;
 const link=document.createElement('a');
 link.id='return-restricted';link.href='/index.html?view=restricted';link.textContent='← Restricted';link.setAttribute('aria-label','Return to Restricted');
 let returning=false;
 link.addEventListener('click',async e=>{
  e.preventDefault();if(returning)return;returning=true;link.textContent='Saving…';link.setAttribute('aria-busy','true');
  persistVoyage();
  await Promise.race([Promise.allSettled([...voyagePending]),new Promise(r=>setTimeout(r,3500))]);
  persistVoyage();
  try{
   const marker=sessionStorage.getItem('skullnrum.voyage.return');
   const ref=document.referrer?new URL(document.referrer):null;
   if(marker==='restricted'&&ref?.origin===location.origin&&['/','/index.html'].includes(ref.pathname)&&history.length>1){history.back();return;}
  }catch{}
  location.replace('/index.html?view=restricted');
 });
 const title=header.firstElementChild;
 if(!title)return;title.prepend(link);
 const style=document.createElement('style');
 style.textContent=`
 #sea > header{height:auto;min-height:68px;gap:8px}
 #sea > header > div:first-child{min-width:0}
 #sea > header > div:last-child{flex-wrap:wrap;justify-content:flex-end}
 #return-restricted{color:#c7b49a;font:12px Georgia,serif;display:inline-flex;min-height:30px;align-items:center;text-decoration:none;padding:3px 6px 3px 0;touch-action:manipulation}
 #return-restricted:focus-visible{outline:1px solid #bba17e;outline-offset:2px}
 @media(max-width:600px){#sea > header{padding:5px 10px;min-height:70px}#sea > header small{display:none}#sea > header h1{font-size:clamp(13px,3.5vw,20px)}#sea > header button{padding:5px 7px;min-height:34px}#return-restricted{min-height:36px}}
 `;
 document.head.append(style);
}
function installVoyageEnhancements(){installVoyageMapNavigation();installGhostShipDisplay();installVoyageSave();}

function installGhostShipDisplay(){
  const frame=document.getElementById('game'), voyage=document.getElementById('voyage');
  if(!(frame instanceof HTMLIFrameElement)||!voyage||frame.title!=='Ghost Ship')return;
  const descriptor=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'srcdoc');
  if(!descriptor?.get||!descriptor?.set)return;
  const entry="<script>\n(()=>{'use strict';const $=id=>document.getElementById(id);";
  const patchUrl=new URL('./ghost-ship-display.js?v=2',location.href).href;
  Object.defineProperty(frame,'srcdoc',{
    configurable:true,enumerable:descriptor.enumerable,
    get(){return descriptor.get.call(this);},
    set(value){
      if(typeof value==='string'&&value.includes('Ghost Ship</title>')&&value.includes(entry)&&!value.includes(patchUrl)){
        const restoreNeedle="const coarse=matchMedia('(pointer:coarse)').matches;",restorePatch="const savedRelicIds=new Set((document.documentElement.dataset.savedRelics||'').split(',').filter(x=>/^[012]$/.test(x)).map(Number));for(const r of relics)r.taken=savedRelicIds.has(r.id);found=relics.filter(r=>r.taken).length;$('count').textContent=found+' / 3';$('dots').textContent='\\u25c6'.repeat(found)+'\\u25c7'.repeat(3-found);";
        if(value.split(restoreNeedle).length===2){
          const saved=snapshotVoyage(),ids=['voyage-sacred-om','voyage-mother-flame','voyage-eye-of-dawn'].flatMap((id,i)=>saved.has(id)?[i]:[]);
          value=value.replace('<html','<html data-saved-relics="'+ids.join(',')+'"').replace(restoreNeedle,()=>restorePatch+restoreNeedle);
        }
        const desktopLook=[["let drag=null;function look", "let drag=null;\nfunction mouseReady(){return running&&!letterOpen&&!revealing&&!opening&&!encounter&&dawn.phase!=='flash'&&dawn.phase!=='reward'}\nfunction captureView(){\n if(coarse||!mouseReady()||document.pointerLockElement===canvas||!canvas.requestPointerLock)return;\n try{const pending=canvas.requestPointerLock();pending?.catch(()=>{});}catch{}\n}\ndocument.addEventListener('pointerlockchange',()=>{drag=null;keys.clear();});\ncanvas.addEventListener('click',e=>{if(!coarse&&e.button===0)captureView()});\ncanvas.addEventListener('mousemove',e=>{\n if(!coarse&&mouseReady()&&!document.pointerLockElement&&!drag&&!e.buttons)look(e.movementX,e.movementY);\n});\nfunction look"], ["running=true;$('overlay').classList.add('hidden');", "running=true;$('overlay').classList.add('hidden');captureView();"], ["drag={id:e.pointerId,x:e.clientX", "if(document.pointerLockElement===canvas){if(e.button===0){const r=canvas.getBoundingClientRect();touchApparition({clientX:r.left+r.width/2,clientY:r.top+r.height/2});}return;}drag={id:e.pointerId,x:e.clientX"], ["if(running&&!encounter&&document.pointerLockElement===canvas)look", "if(mouseReady()&&document.pointerLockElement===canvas)look"], ["canvas.addEventListener('dblclick',()=>{if(running&&!encounter&&canvas.requestPointerLock)try{canvas.requestPointerLock();}catch(e){}});", ""]];
        for(const [before,after] of desktopLook)value=value.replace(before,()=>after);
        value=value.replace('DRAG TO LOOK','MOUSE TO LOOK · ESC TO RELEASE');
        value=value.replace(entry,'<script src="'+patchUrl+'"></script>'+entry);
      }
      descriptor.set.call(this,value);
    }
  });
  const style=document.createElement('style');
  style.textContent=`
    #voyage:not([hidden]) { top:0; bottom:auto; height:100dvh; max-height:100dvh; box-sizing:border-box; overflow:hidden; }
    #voyage > #game { min-width:0; min-height:0; flex:1 1 0; display:block; }
    @media (orientation:landscape) and (max-height:500px) {
      #voyage:not([hidden]) { padding-left:env(safe-area-inset-left); padding-right:env(safe-area-inset-right); }
      #voyage > #back { position:absolute; top:max(3px,env(safe-area-inset-top)); left:50%; transform:translateX(-50%); z-index:2; margin:0; padding:4px 9px; font-size:10px; line-height:1.2; white-space:nowrap; background:#0a0808d9; }
      #voyage > #game { width:100%; height:100%; }
    }
  `;
  document.head.append(style);
}
(async()=>{'use strict';const out=document.getElementById('voyage-load-status');try{if(!window.supabase)throw Error('Connection unavailable. Reload to retry.');const db=window.supabase.createClient('https://ivemrhhnlkabqnocreho.supabase.co','sb_publishable_UVv8yWhWE90HBtwArXyh2g_VXETnlKh');const {data:{user},error}=await db.auth.getUser();if(error||!user)throw Error('Sign in to SKULLNRUM before entering.');const [access,profile]=await Promise.all([db.rpc('can_access_crew'),db.from('profiles').select('deletion_pending').eq('id',user.id).single()]);if(access.error||!access.data||profile.error||profile.data.deletion_pending)throw Error('Complete thy sign-in before entering.');out.textContent='Unfolding the sea chart…';const paths=[5,14,13,1].flatMap((n,g)=>Array.from({length:n},(_,i)=>'voyage-data/part-0'+g+'-'+String(i).padStart(2,'0')+'.txt'));const parts=[];for(let i=0;i<paths.length;i+=6){const batch=await Promise.all(paths.slice(i,i+6).map(async p=>{const r=await fetch(p+(p.endsWith('part-03-00.txt')?'?chart=10':'?chart=8'));if(!r.ok)throw Error('The chart is incomplete. Reload to retry.');return r.text();}));parts.push(...batch);}const source=parts.join('');const bytes=new TextEncoder().encode(source);const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!=='1ecf91800c7bec58d9f630df50587546e30c201dea1f4bcb275533d48914c00d')throw Error('The chart could not be verified. Reload to retry.');await prepareVoyageSave(db,user.id);document.open();document.write(source);document.close();try{if(document.getElementById('voyage'))installVoyageEnhancements();else document.addEventListener('DOMContentLoaded',installVoyageEnhancements,{once:true});}catch(e){console.warn('Ghost Ship display enhancement unavailable',e);}}catch(e){out.textContent=e instanceof Error?e.message:'The passage is unavailable.';}})();