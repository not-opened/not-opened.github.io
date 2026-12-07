(() => {
  const fmt = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const today = [parts.year, parts.month, parts.day].join('-');
  for (const el of document.querySelectorAll('[data-event-end]')) {
    el.hidden = !(today > el.dataset.eventEnd);
  }

  /* 2026-12-08 새벽 2차: 지난 카드 읽음 표시 · 연속 방문 · 주제 필터 (국문 목록에서만, 브라우저 저장 전용) */
  if (document.documentElement.lang !== 'ko' || !document.body.classList.contains('archive-page')) return;
  const list = document.querySelector('ol.archive');
  const tools = document.getElementById('archive-tools');
  if (!list || !tools) return;

  const READ_KEY = 'notopened.today.read.v1';
  const VISIT_KEY = 'notopened.today.visits.v1';

  function safeGet(key, fallback) {
    try {
      const raw = JSON.parse(localStorage.getItem(key));
      return raw && typeof raw === 'object' ? raw : fallback;
    } catch { return fallback; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: just don't persist */ }
  }
  const shiftDay = (date, delta) => {
    const d = new Date(date + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  };

  const cards = [...list.querySelectorAll(':scope > li')].map((li) => {
    const tags = [...li.querySelectorAll('.tag')].filter((t) => !t.hasAttribute('data-event-end'));
    const link = li.querySelector('h2 a');
    const time = li.querySelector('time[datetime]');
    return {
      li,
      tags: tags.map((t) => t.textContent.trim()),
      date: time ? time.getAttribute('datetime').slice(0, 10) : li.dataset.cardDate || '',
      title: link ? link.textContent.trim() : '',
      href: link ? link.getAttribute('href') : '',
      anchor: link,
    };
  }).filter((c) => c.date);
  if (!cards.length) return;

  /* --- 읽음 기록 --- */
  function loadRead() { return safeGet(READ_KEY, {}); }
  function markRead(date, via) {
    const all = loadRead();
    if (all[date]) return false;
    all[date] = via || 'open';
    const keys = Object.keys(all).sort().slice(-180);
    const trimmed = {};
    keys.forEach((k) => { trimmed[k] = all[k]; });
    safeSet(READ_KEY, trimmed);
    return true;
  }
  /* 카드 링크를 누를 때도 기록해, 날짜 페이지에 스크립트가 없는 새 카드도 바로 반영되게 한다. */
  for (const c of cards) {
    if (!c.anchor) continue;
    c.anchor.addEventListener('click', () => { markRead(c.date, 'click'); c.li.dataset.read = '1'; });
  }

  /* --- 연속 방문 --- */
  const visits = safeGet(VISIT_KEY, {});
  let days = 0;
  if (visits.last === today) {
    days = Math.max(1, Number(visits.days) || 1);
  } else {
    days = visits.last === shiftDay(today, -1) ? Math.max(1, Number(visits.days) || 0) + 1 : 1;
    safeSet(VISIT_KEY, { last: today, days, best: Math.max(days, Number(visits.best) || 0) });
  }
  const bestDays = Math.max(days, Number(visits.best) || 0);

  /* --- 주제 필터 --- */
  const counts = new Map();
  for (const c of cards) for (const t of c.tags) counts.set(t, (counts.get(t) || 0) + 1);
  let activeTag = '전체';
  const filters = document.getElementById('archive-filters');
  const chip = (label, count) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter-chip';
    b.dataset.tag = label;
    b.setAttribute('aria-pressed', label === activeTag ? 'true' : 'false');
    b.textContent = count == null ? label : `${label} ${count}`;
    b.addEventListener('click', () => { activeTag = label; render(); });
    return b;
  };
  filters.append(chip('전체', cards.length));
  for (const [tag, n] of counts) filters.append(chip(tag, n));

  const unreadOnly = document.getElementById('archive-unread-only');
  const status = document.getElementById('archive-status');
  const continueLink = document.getElementById('archive-continue');
  if (unreadOnly) unreadOnly.addEventListener('change', render);

  function render() {
    const read = loadRead();
    let readCount = 0;
    for (const c of cards) {
      const isRead = !!read[c.date];
      c.li.classList.toggle('is-read', isRead);
      c.li.dataset.read = isRead ? '1' : '0';
      const time = c.li.querySelector('time');
      let flag = c.li.querySelector('.read-flag');
      if (isRead) {
        readCount += 1;
        if (!flag && time) {
          flag = document.createElement('span');
          flag.className = 'read-flag';
          flag.textContent = '✓ 읽음';
          time.after(flag);
        }
        if (flag) flag.hidden = false;
      } else if (flag) flag.hidden = true;
    }
    for (const b of filters.children) {
      b.setAttribute('aria-pressed', b.dataset.tag === activeTag ? 'true' : 'false');
    }
    const onlyUnread = !!(unreadOnly && unreadOnly.checked);
    let shown = 0;
    for (const c of cards) {
      const byTag = activeTag === '전체' || c.tags.includes(activeTag);
      const byRead = !onlyUnread || !read[c.date];
      const visible = byTag && byRead;
      c.li.hidden = !visible;
      if (visible) shown += 1;
    }
    let text = `🔥 연속 ${days}일 방문${bestDays > days ? ` (최고 ${bestDays}일)` : ''} · 카드 ${cards.length}장 중 ${readCount}장 읽음`;
    if (onlyUnread || activeTag !== '전체') text += ` · 지금 보이는 카드 ${shown}장`;
    if (status) status.textContent = text;
    list.classList.toggle('is-filtered', onlyUnread || activeTag !== '전체');

    const nextCard = cards.find((c) => !read[c.date] && (activeTag === '전체' || c.tags.includes(activeTag)));
    if (continueLink) {
      if (nextCard && readCount < cards.length) {
        continueLink.hidden = false;
        continueLink.href = nextCard.href;
        continueLink.textContent = `이어 읽기: ${nextCard.title.slice(0, 20)}${nextCard.title.length > 20 ? '…' : ''} →`;
      } else {
        continueLink.hidden = readCount === 0;
        if (readCount) continueLink.textContent = '모든 카드를 다 읽었어요 · 최신 카드 다시 보기 →';
        if (readCount && cards[0]) continueLink.href = cards[0].href;
      }
    }
    const empty = document.getElementById('archive-empty');
    if (!shown && !empty) {
      const p = document.createElement('p');
      p.id = 'archive-empty';
      p.className = 'archive-empty';
      p.textContent = '이 조건에 맞는 카드가 아직 없어요. 필터를 ‘전체’로 바꿔 보세요.';
      list.after(p);
    } else if (shown && empty) {
      empty.remove();
    }
  }

  tools.hidden = false;
  render();
  window.addEventListener('pageshow', (e) => { if (e.persisted) render(); });
})();
