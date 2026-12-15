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
