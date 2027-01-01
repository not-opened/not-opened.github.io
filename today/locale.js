(() => {
  const zone = 'Asia/Seoul';
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en', {timeZone:zone, year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
  const today = [parts.year,parts.month,parts.day].join('-');
  const ja = document.documentElement.lang === 'ja';
  for (const badge of document.querySelectorAll('[data-event-end]')) {
    const end=badge.dataset.eventEnd;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(end)) continue;
    const date = new Intl.DateTimeFormat(ja?'ja-JP':'zh-TW',{timeZone:zone,month:'long',day:'numeric'}).format(new Date(end+'T12:00:00+09:00'));
    badge.textContent=today>end?(ja?'終了':'已結束'):(ja?date+'まで':date+'截止');
    badge.hidden=false;
  }
  const filters=document.querySelector('.loc-filters');
  if (!filters) return;
  const list=[...document.querySelectorAll('#card-list > li[data-card-date]')];
  const empty=document.querySelector('.loc-filter-note');
  const apply=mode=>{
    let shown=0;
    for(const li of list){
      const end=li.querySelector('[data-event-end]')?.dataset.eventEnd;
      li.hidden=mode==='running'&&(!end||today>end);
      if(!li.hidden)shown++;
    }
    for(const btn of filters.querySelectorAll('button[data-filter]'))btn.setAttribute('aria-pressed',String(btn.dataset.filter===mode));
    if(empty)empty.hidden=shown>0;
  };
  filters.hidden=false;
  for(const btn of filters.querySelectorAll('button[data-filter]'))btn.addEventListener('click',()=>apply(btn.dataset.filter));
  apply(new URLSearchParams(location.search).get('when')==='running'?'running':'all');
})();
