(() => {
'use strict';
const $=id=>document.getElementById(id), status=$('status'), allowed=new Set(['sacred-om','mother-flame','eye-of-dawn','sunless-compass']);
if(!window.supabase){status.textContent='Connection unavailable. Reload the page.';return;}
const db=window.supabase.createClient('https://ivemrhhnlkabqnocreho.supabase.co','sb_publishable_UVv8yWhWE90HBtwArXyh2g_VXETnlKh');
let uid=null,owner=false,gen=0;
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n;}
function receipt(raw){if(!raw.startsWith('SKV1:')||raw.length>512)throw Error('Invalid receipt');const ids=[...new Set(raw.slice(5).split(','))];if(!ids.length||ids.some(x=>!allowed.has(x)))throw Error('Invalid receipt');return ids;}
function title(id){return id.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');}
function reset(){gen++;uid=null;owner=false;$('member').hidden=true;$('founder').hidden=true;$('reports').replaceChildren();$('queue').replaceChildren();}
async function load(){
 reset();const v=gen;status.textContent='Seeking thy account…';
 try{
 const {data:{user},error}=await db.auth.getUser();if(v!==gen)return;if(error||!user){status.textContent='Sign in through SKULLNRUM first, then reopen this archive.';return;}
 const [profile,access]=await Promise.all([db.from('profiles').select('role,deletion_pending').eq('id',user.id).single(),db.rpc('can_access_crew')]);
 if(v!==gen)return;if(profile.error||access.error||!access.data||profile.data.deletion_pending){status.textContent='Complete sign-in and any two-factor verification on SKULLNRUM first.';return;}
 uid=user.id;owner=profile.data.role==='owner';status.textContent='Thy private voyage record.';$('member').hidden=false;$('founder').hidden=!owner;await refresh();
 }catch{if(v===gen)status.textContent='Connection unavailable. Reload to retry.';}
}
async function refresh(){
 if(!uid)return;const v=gen,member=uid;const r=await db.from('voyage_discovery_reports').select('relic_id,status,reported_at').eq('member_id',member).order('reported_at',{ascending:false});
 if(v!==gen)return;$('reports').replaceChildren();if(r.error){$('reports').append(node('p','Records unavailable.'));}else for(const row of r.data||[]){const card=node('article','');card.append(node('p',title(row.relic_id)),node('small',row.status==='pending'?'Awaiting verification':row.status==='approved'?'Recorded in thy relics':'Not verified'));$('reports').append(card);}
 if(!owner)return;
 const q=await db.from('voyage_discovery_reports').select('member_id,relic_id,reported_at,profiles(username)').eq('status','pending').order('reported_at').limit(100);
 if(v!==gen)return;$('queue').replaceChildren();$('review-status').textContent=q.error?'Records unavailable.':q.data.length?'Pending records':'No records awaiting review.';
 for(const row of q.data||[]){const card=node('article','');card.append(node('p',(row.profiles?.username||row.member_id)+' · '+title(row.relic_id)),node('small',new Date(row.reported_at).toLocaleString()));
 for(const decision of ['approved','rejected']){const b=node('button',decision==='approved'?'Approve verified discovery':'Reject report');b.type='button';b.onclick=async()=>{if(v!==gen||!owner||!confirm((decision==='approved'?'Confirm independently verified discovery?':'Reject this unverified report?')))return;for(const el of card.querySelectorAll('button'))el.disabled=true;try{const result=await db.from('voyage_discovery_reports').update({status:decision}).eq('member_id',row.member_id).eq('relic_id',row.relic_id).eq('status','pending').select('status').single();if(result.error)throw Error();await refresh();}catch{if(v===gen){$('review-status').textContent='Review failed. Refresh and retry.';for(const el of card.querySelectorAll('button'))el.disabled=false;}}};card.append(b);} $('queue').append(card);}
}
$('refresh').onclick=refresh;
$('submit').onclick=async()=>{if(!uid)return;const v=gen,button=$('submit'),out=$('report-status');let ids;try{ids=receipt($('receipt').value.trim());}catch{out.textContent='That receipt is not valid.';return;}button.disabled=true;out.textContent='Recording thy discoveries…';try{for(const id of ids){if(v!==gen)return;const r=await db.from('voyage_discovery_reports').insert({relic_id:id});if(r.error&&r.error.code!=='23505')throw Error();}if(v===gen){$('receipt').value='';out.textContent='Discoveries recorded for verification.';await refresh();}}catch{if(v===gen)out.textContent='Some records could not be submitted. Retry safely.';}finally{button.disabled=false;}};
try{const hash=new URLSearchParams(location.hash.slice(1));const raw=hash.get('receipt');if(raw){receipt(raw);$('receipt').value=raw;history.replaceState(null,'',location.pathname+location.search);}}catch{}
db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')reset();if(event==='SIGNED_IN'||event==='SIGNED_OUT'||event==='USER_UPDATED')setTimeout(load,0);});
load();
})();