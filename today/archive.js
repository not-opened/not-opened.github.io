(() => {
  const fmt = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map(({type,value}) => [type,value]));
  const today = [parts.year, parts.month, parts.day].join('-');
  for (const el of document.querySelectorAll('[data-event-end]')) {
    el.hidden = !(today > el.dataset.eventEnd);
  }
})();
