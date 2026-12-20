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
  // Explicit Crew deep link: reuse the existing guarded authentication flow.
  const directUrl = new URL(location.href);
  if (directUrl.searchParams.get('crew') === '1') {
    directUrl.searchParams.delete('crew');
    history.replaceState(history.state, '', directUrl.pathname + directUrl.search + directUrl.hash);
    const main = shore.closest('main');
    const crewHome = document.getElementById('crew-home');
    const denied = document.getElementById('access-denied');
    const warning = document.getElementById('warning-panel');
    // Do not interrupt invitation, recovery, restricted-account or already admitted views.
    if (main && !main.hidden && crewHome?.hidden && denied?.hidden && warning?.hidden &&
        !modal.classList.contains('open') && !directUrl.hash) {
      const previousDisplay = shore.style.display;
      shore.style.display = 'none';
      entry.click();
      if (modal.classList.contains('open')) {
        const restore = new MutationObserver(() => {
          if (modal.classList.contains('open')) return;
          shore.style.display = previousDisplay;
          restore.disconnect();
        });
        restore.observe(modal, {attributes:true, attributeFilter:['class']});
      } else {
        shore.style.display = previousDisplay;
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
