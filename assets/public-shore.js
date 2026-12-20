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
        note.textContent = 'New here? Open your invitation link from the Captain to create your account.';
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
