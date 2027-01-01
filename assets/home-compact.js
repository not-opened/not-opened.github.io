(() => {
  // Opening a deep link into a collapsed guide must still reach that content.
  function revealHash() {
    if (!location.hash || location.hash === '#') return;
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (_) { return; }
    if (!target) return;
    let opened = false;
    for (let p=target.parentElement; p; p=p.parentElement) if (p.matches('details.home-info-fold:not([open])')) { p.open=true; opened=true; }
    if (opened) requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  }
  addEventListener('hashchange',revealHash);
  revealHash();
})();
