/* Public landing actions only. All account access uses the existing guarded form. */
(() => {
  'use strict';
  const shore = document.getElementById('public-shore');
  const departure = document.getElementById('departure');
  const launch = document.getElementById('shore-voyage-open');
  const back = document.getElementById('shore-voyage-close');
  const entry = document.getElementById('open-auth');
  const modal = document.getElementById('auth-modal');
  if (!shore || !departure || !launch || !back || !entry || !modal) return;
  let returnFocus = null;
  for (const button of shore.querySelectorAll('[data-shore-entry]')) {
    button.addEventListener('click', () => {
      returnFocus = button;
      entry.click();
      if (!modal.classList.contains('open')) returnFocus = null;
    });
  }
  const onClose = new MutationObserver(() => {
    if (modal.classList.contains('open') || !returnFocus) return;
    const target = returnFocus; returnFocus = null;
    if (!shore.closest('main').hidden) target.focus({preventScroll:true});
  });
  onClose.observe(modal,{attributes:true,attributeFilter:['class']});
  // Keep the explicit entry route on refresh until authentication is dismissed
  // or the existing guarded account flow admits the member.
  const directUrl = new URL(location.href);
  if (directUrl.searchParams.get('crew') === '1') {
    const main = shore.closest('main');
    const crewHome = document.getElementById('crew-home');
    const denied = document.getElementById('access-denied');
    const warning = document.getElementById('warning-panel');
    const create = document.getElementById('create-tab');
    const note = document.getElementById('registration-note');
    if (create) create.textContent = 'Create account';
    const explainInvitation = () => {
      if (note && note.textContent.trim() === 'Registration by invitation.') {
        note.textContent = 'Admission by invitation only.';
      }
    };
    if (note) {
      explainInvitation();
      new MutationObserver(explainInvitation).observe(note, {
        childList: true, characterData: true, subtree: true
      });
    }
    // Invitation and recovery links may already have opened the correct modal.
    // Never replace those flows, or bypass MFA, verification or account checks.
    if (main && !main.hidden && crewHome?.hidden && denied?.hidden && warning?.hidden) {
      const previousDisplay = shore.style.display;
      const previousBackground = modal.style.background;
      const alreadyOpen = modal.classList.contains('open');
      if (alreadyOpen || !directUrl.hash) {
        shore.style.display = 'none';
        modal.style.background = '#000';
        if (!alreadyOpen) entry.click();
        if (modal.classList.contains('open')) {
          const restore = new MutationObserver(() => {
            if (modal.classList.contains('open')) return;
            shore.style.display = previousDisplay;
            modal.style.background = previousBackground;
            const url = new URL(location.href);
            url.searchParams.delete('crew');
            history.replaceState(history.state, '', url.pathname + url.search + url.hash);
            restore.disconnect();
          });
          restore.observe(modal, {attributes:true, attributeFilter:['class']});
        } else {
          shore.style.display = previousDisplay;
          modal.style.background = previousBackground;
        }
      }
    }
  }
  launch.addEventListener('click', () => {
    departure.hidden = false; launch.setAttribute('aria-expanded','true');
    requestAnimationFrame(() => {
      departure.scrollIntoView({behavior:'instant',block:'start'});
      window.dispatchEvent(new Event('resize'));
      back.focus({preventScroll:true});
    });
  });
  back.addEventListener('click', () => {
    departure.hidden = true; launch.setAttribute('aria-expanded','false');
    launch.scrollIntoView({behavior:'instant',block:'center'});
    launch.focus({preventScroll:true});
    window.dispatchEvent(new Event('resize'));
  });
})();

/* SKULLNRUM Inscription UI v1 — presentation only */
(function inscription(){
  'use strict';
  const get=id=>document.getElementById(id);
  const modal=get('auth-modal'),form=get('auth-form'),title=get('auth-title'),submit=get('submit-auth'),signin=get('signin-tab'),create=get('create-tab'),letter=get('invitation-letter'),admission=get('admission'),recovery=get('recovery-panel'),account=get('account-view'),note=get('registration-note'),message=get('form-message'),close=get('close-auth'),forgot=get('forgot-password'),resend=get('resend-verification');
  const fields=[get('display-name'),get('email'),get('password')];
  if(![modal,form,title,submit,signin,create,letter,admission,recovery,account,note,message,close,forgot,resend,...fields].every(Boolean))return;
  const panel=modal.querySelector('.auth-panel');
  if(!panel)return;
  const style=document.createElement('style');
  style.textContent=`
/* Scoped to account access only: The Inscription */
#auth-modal.inscription{background:#060606!important;backdrop-filter:none;padding:max(18px,env(safe-area-inset-top)) 22px max(22px,env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain;align-items:center}
#auth-modal.inscription .auth-panel{width:min(100%,440px);box-sizing:border-box;background:none;border:0;box-shadow:none;padding:22px 12px 18px;text-align:center;color:#e3dbcf;min-width:0;margin:auto}
#auth-modal.inscription .ledger-masthead{display:block;background:none;border:0;padding:0;margin:0 0 clamp(38px,8vh,70px)}
#auth-modal.inscription .ledger-masthead .auth-kicker{display:block;color:#b93846;font:400 clamp(23px,6vw,28px)/1.25 Georgia,serif;letter-spacing:.12em;margin:0}
#auth-modal.inscription :is(.ledger-crest,.ledger-motto,.ledger-engraving,.ledger-heading,.ledger-invitation,.ledger-divider){display:none!important}
#auth-modal.inscription #close-auth{position:fixed;top:max(14px,env(safe-area-inset-top));left:14px;right:auto;color:#aaa;min-width:44px;min-height:44px;font:24px/1 Georgia,serif;padding:0;z-index:2}
#auth-modal.inscription #auth-title{font:400 28px/1.25 Georgia,serif;color:#e3dbcf;margin:0 0 24px}
#auth-modal.inscription[data-view="form"] #auth-title,#auth-modal.inscription[data-view="letter"] #auth-title{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0}
#auth-modal.inscription .inscription-prompt{font:400 clamp(24px,6vw,31px)/1.22 Georgia,serif;letter-spacing:0;margin:0 0 18px;color:#e3dbcf;text-wrap:balance}
#auth-modal.inscription #auth-form{display:flex;flex-direction:column;align-items:center;gap:0;padding:0;margin:0;width:100%}
#auth-modal.inscription #auth-form .field{display:none;margin:0;width:100%;min-width:0}
#auth-modal.inscription[data-stage="name"] #auth-form [data-inscription-field="name"],#auth-modal.inscription[data-stage="email"] #auth-form [data-inscription-field="email"],#auth-modal.inscription[data-stage="password"] #auth-form [data-inscription-field="password"]{display:block;animation:inscriptionFade .36s ease both}
#auth-modal.inscription #auth-form .field label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#auth-modal.inscription #auth-form .field input,#auth-modal.inscription #admission-name{width:100%;box-sizing:border-box;padding:10px 2px;min-height:54px;outline:none;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;color:#d2c5b2;font:italic 26px/1.3 Georgia,serif;text-align:center;caret-color:#b93846}
#auth-modal.inscription #auth-form #password{font-style:normal;letter-spacing:.18em}
#auth-modal.inscription #auth-form #email{font-size:clamp(19px,5vw,25px)}
#auth-modal.inscription #auth-form input::placeholder,#auth-modal.inscription #admission-name::placeholder{color:#a99b8a;opacity:1}
#auth-modal.inscription #auth-form input:focus-visible,#auth-modal.inscription #admission-name:focus-visible{background:transparent!important;border:0!important;outline:0}
#auth-modal.inscription #auth-form input:-webkit-autofill{-webkit-text-fill-color:#d2c5b2!important;-webkit-box-shadow:0 0 0 60px #060606 inset!important}
#auth-modal.inscription .inscription-diamond{width:7px;height:7px;background:#a72a37;transform:rotate(45deg);margin:8px auto 20px;animation:inscriptionPulse 3s ease-in-out infinite;flex:none}
#auth-modal.inscription :is(.submit,.inscription-next,.inscription-back,.tab,#forgot-password,#resend-verification){font:400 16px/1.3 Georgia,serif;letter-spacing:0;text-transform:none;background:transparent!important;border:0!important;box-shadow:none!important;color:#c95a65;min-height:44px;padding:10px 12px;cursor:pointer;width:auto;margin:0}
#auth-modal.inscription :is(button):disabled{opacity:.48;cursor:default}
#auth-modal.inscription button:focus-visible{outline:1px solid #c95a65;outline-offset:3px}
#auth-modal.inscription .inscription-back,#auth-modal.inscription :is(#forgot-password,#resend-verification,.tab){font-size:13px;color:#a69a8e}
#auth-modal.inscription .tabs{display:flex;justify-content:center;gap:8px;border:0;margin:10px 0 0;order:2}
#auth-modal.inscription .tab[aria-selected="true"]{display:none}
#auth-modal.inscription #auth-form .form-message,#auth-modal.inscription #registration-note,#auth-modal.inscription #admission-status{font:13px/1.5 Georgia,serif;color:#d09399;max-width:340px;margin:8px auto;overflow-wrap:anywhere}
#auth-modal.inscription #registration-note{color:#a69a8e;font-size:12px;margin:12px auto 0}
#auth-modal.inscription #auth-form .form-message:empty{display:none}
#auth-modal.inscription .inscription-steps{display:flex;justify-content:center;gap:10px;margin:16px 0 0}
#auth-modal.inscription .inscription-steps i{width:4px;height:4px;border-radius:50%;background:#39312c}
#auth-modal.inscription .inscription-steps i.on{background:#bc3948}
#auth-modal.inscription[data-view="letter"] #auth-form,#auth-modal.inscription[data-view="letter"] .tabs{display:none!important}
#auth-modal.inscription #invitation-letter{border:0!important;background:none!important;padding:0!important;margin:0!important}
#auth-modal.inscription #invitation-letter>img,#auth-modal.inscription #invitation-letter>p{display:none}
#auth-modal.inscription #invitation-letter h2{font:400 28px/1.25 Georgia,serif;color:#e3dbcf;margin:0 0 16px}
#auth-modal.inscription #accept-invitation{display:flex;flex-direction:column;align-items:center;gap:14px;margin:auto;color:#d2c5b2}
#auth-modal.inscription #accept-invitation::before{content:"S";display:grid;place-items:center;width:51px;height:51px;border-radius:46% 51% 43% 53%;background:radial-gradient(circle at 35% 32%,#8c2835,#56131c 72%);box-shadow:inset 0 0 0 2px #77212d,inset 0 0 0 6px #5a1620;color:#d08388;font:26px Georgia,serif}
#auth-modal.inscription #admission label{display:block;font:400 25px Georgia,serif;margin:0 0 12px}
#auth-modal.inscription #admission input{display:block;margin:0 auto 15px}
#auth-modal.inscription[data-view="verify"] .tabs{display:none}
#auth-modal.inscription[data-view="verify"] #registration-note{display:none}
#auth-modal.inscription[data-view="form"] #registration-note:empty{display:none}
#auth-modal.inscription[data-view="form"] #auth-form #resend-verification{font-size:12px}
@keyframes inscriptionFade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@keyframes inscriptionPulse{0%,100%{opacity:.7}50%{opacity:1}}
@media(max-height:520px){#auth-modal.inscription .ledger-masthead{margin-bottom:24px}#auth-modal.inscription .auth-panel{padding-top:14px}#auth-modal.inscription .inscription-prompt{margin-bottom:8px}}
@media(prefers-reduced-motion:reduce){#auth-modal.inscription *,#auth-modal.inscription *::before{animation:none!important;transition:none!important}}
`;
  style.textContent += '\n#auth-modal.inscription .auth-panel::before,#auth-modal.inscription .auth-panel::after,#auth-modal.inscription #submit-auth::before,#auth-modal.inscription #submit-auth::after{display:none!important;content:none!important;}\n#auth-modal.inscription .auth-panel{filter:none!important;color-scheme:dark!important;}';
  document.head.append(style);
  // Keep the original inputs, form, button and security handlers. No new auth client.
  const make=(tag,cls,label)=>{const e=document.createElement(tag);e.className=cls;if(label)e.textContent=label;return e};
  const prompt=make('h2','inscription-prompt');
  const diamond=make('div','inscription-diamond');diamond.setAttribute('aria-hidden','true');
  const next=make('button','inscription-next','Continue');next.type='button';
  const back=make('button','inscription-back','Back');back.type='button';
  const steps=make('div','inscription-steps');steps.setAttribute('aria-hidden','true');
  const verifyBack=make('button','inscription-back','Back to sign in');verifyBack.type='button';verifyBack.hidden=true;
  form.prepend(prompt);
  submit.before(diamond,next);
  submit.after(back,verifyBack,steps);
  // Keep recovery controls reachable after the primary action.
  steps.after(forgot,resend,message);
  const ids=['name','email','password'];
  fields.forEach((f,i)=>{f.closest('.field').dataset.inscriptionField=ids[i];f.placeholder=['Thy name','Email address','Secret password'][i];f.setAttribute('aria-label',['Crew name','Email address','Secret password'][i]);if(i!==2){f.autocapitalize='none';f.spellcheck=false}});
  fields[0].maxLength=24;
  const heading=letter.querySelector('h2');if(heading)heading.textContent='An invitation awaits.';
  const admissionName=get('admission-name');if(admissionName){admissionName.placeholder='Thy name';admissionName.setAttribute('aria-label','Crew name');const label=admission.querySelector('label');if(label)label.textContent='What shall we call you?'}
  const admissionButton=get('admission-submit');if(admissionButton)admissionButton.textContent='Enter The Crew';
  signin.textContent='Already aboard? Sign in';
  create.textContent='I have an invitation';
  let lastMode=null,wasOpen=false,index=0,verification=false,previousStage='';
  const creating=()=>create.getAttribute('aria-selected')==='true';
  const flow=()=>creating()?['name','email','password']:['email','password'];
  const fieldFor=stage=>fields[ids.indexOf(stage)];
  const normalView=()=>!form.hidden&&letter.hidden&&admission.hidden&&recovery.hidden&&account.hidden;
  function render(focus=false){
    const open=modal.classList.contains('open'),mode=creating()?'create':'signin';
    if(!open){if(wasOpen){verification=false;index=0;previousStage='';}wasOpen=false;return}
    if(!wasOpen||mode!==lastMode){index=0;lastMode=mode}
    wasOpen=true;
    const msg=message.textContent.trim();
    if(msg.startsWith('Check your email to verify.'))verification=true;
    const kind=!recovery.hidden?'recovery':!admission.hidden?'admission':!letter.hidden?'letter':!account.hidden?'account':normalView()?(verification?'verify':'form'):'other';
    modal.dataset.view=kind;
    if(kind!=='form'&&kind!=='verify')return;
    const seq=flow();index=Math.min(index,seq.length-1);
    const stage=verification?'verify':seq[index];
    modal.dataset.stage=stage;
    const final=stage==='password';
    const text=verification?'Verify your email':stage==='name'?'What shall we call you?':stage==='email'?(creating()?'Where shall we reach you?':'Welcome back.'):'Secret password';
    if(prompt.textContent!==text)prompt.textContent=text;
    next.hidden=verification||final;
    submit.hidden=verification||!final;
    back.hidden=verification||index===0;
    verifyBack.hidden=!verification;
    forgot.hidden=verification||creating()||stage!=='password';
    // Preserve the real resend handler and its countdown, including after registration.
    resend.hidden=!verification&&(creating()||stage!=='password');
    diamond.hidden=verification;
    if(stage!==previousStage||steps.childElementCount!==seq.length){steps.replaceChildren(...seq.map((_,i)=>make('i',i<=index?'on':'')));previousStage=stage;}
    steps.hidden=verification;
    if(final&&!submit.disabled){const label=creating()?'Create account':'Enter The Crew';if(submit.textContent!==label)submit.textContent=label;}
    if(focus&&!verification&&fieldFor(stage))fieldFor(stage).focus({preventScroll:true});
  }
  function valid(stage){
    const f=fieldFor(stage);
    if(!f)return false;
    let error='';
    if(stage==='name'&&!/^[A-Za-z0-9_]{3,24}$/.test(f.value.trim()))error='Use 3–24 letters, numbers or underscores.';
    else if(stage==='email'&&(!f.value.trim()||!f.checkValidity()))error='Enter a valid email address.';
    else if(stage==='password'&&f.value.length<8)error='Enter a password of at least 8 characters.';
    if(error){message.textContent=error;f.focus({preventScroll:true});return false}
    return true;
  }
  function advance(){
    if(!normalView()||verification||submit.disabled)return;
    if(!valid(flow()[index]))return;
    message.textContent='';index=Math.min(index+1,flow().length-1);render(true);
  }
  next.addEventListener('click',advance);
  back.addEventListener('click',()=>{if(submit.disabled)return;index=Math.max(0,index-1);message.textContent='';render(true)});
  verifyBack.addEventListener('click',()=>{verification=false;index=0;message.textContent='';signin.click();render(true)});
  // Native submit is allowed only after validating all real inputs; then the original
  // submit listener performs the existing server invitation/sign-in checks.
  form.noValidate=true;
  form.addEventListener('submit',e=>{
    if(!normalView()||verification||submit.disabled){e.preventDefault();e.stopImmediatePropagation();return}
    const seq=flow();
    if(index<seq.length-1){e.preventDefault();e.stopImmediatePropagation();advance();return}
    for(let i=0;i<seq.length;i++){
      if(!valid(seq[i])){e.preventDefault();e.stopImmediatePropagation();index=i;render(true);return}
    }
  },true);
  form.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&fields.includes(e.target)&&!e.isComposing&&index<flow().length-1){e.preventDefault();advance()}
  });
  // Mode controls continue to call their existing guarded listeners.
  [signin,create].forEach(b=>b.addEventListener('click',()=>{if(b.disabled)return;verification=false;index=0;render(false)}));
  // Observe only the existing state signals, not our own generated DOM.
  const observer=new MutationObserver(()=>render(false));
  observer.observe(modal,{attributes:true,attributeFilter:['class']});
  [form,letter,admission,recovery,account].forEach(e=>observer.observe(e,{attributes:true,attributeFilter:['hidden']}));
  observer.observe(create,{attributes:true,attributeFilter:['aria-selected','hidden','disabled']});
  observer.observe(submit,{attributes:true,attributeFilter:['disabled']});
  observer.observe(message,{childList:true,characterData:true,subtree:true});
  modal.classList.add('inscription');
  render(false);
})();
