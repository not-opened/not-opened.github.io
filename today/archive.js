(() => {
  const fmt = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const today = [parts.year, parts.month, parts.day].join('-');
  /* 2026-12-15 새벽 1차: 영문 지난 카드는 끝난 행사뿐 아니라 아직 열려 있는 기간도 적는다.
     'Until Dec 24'가 보이면 오늘 가도 되는 카드인지 한눈에 판단된다.
     4차: 국문 목록도 같은 구분을 쓴다 — 아직 열려 있으면 '12월 24일까지', 끝나면 원래의 종료 표기.
     끝난 뒤에 쓸 표기는 dataset.endLabel에 한 번만 보관해 두었다가 되돌린다. */
  const isKo = document.documentElement.lang === 'ko';
  const fmtEnd = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', month: 'short', day: 'numeric' });
  /* 국문은 '12월 31일까지'처럼 한국어 표기를 직접 만든다(Intl의 '12. 31.' 표기보다 읽기 좋다). */
  const koEnd = (iso) => {
    const [, m, d] = String(iso).split('-').map(Number);
    return m && d ? m + '월 ' + d + '일까지' : '';
  };
  for (const el of document.querySelectorAll('[data-event-end]')) {
    const end = el.dataset.eventEnd;
    if (!end) continue;
    const over = today > end;
    el.hidden = !over;
    if (el.dataset.endLabel == null) el.dataset.endLabel = el.textContent.trim();
    if (!over) {
      el.hidden = false;
      const day = fmtEnd.format(new Date(end + 'T12:00:00+09:00'));
      el.textContent = isKo ? koEnd(end) : 'Until ' + day;
      el.title = isKo ? '이 날짜까지 이어지는 기간 안내예요. 기간이 끝나면 종료 표시로 바뀝니다.' : 'This notice runs until this date; after it ends the tag changes to an ended label.';
    } else {
      el.textContent = el.dataset.endLabel || el.textContent;
      el.title = '';
    }
  }

  /* 2026-12-15 새벽 3차: 기간(end date)이 없는 상시 안내 카드에 배지를 붙여,
     끝난 행사·기간 한정 카드와 한눈에 구분한다. 4차: 국문 목록에도 같은 배지('상시 안내'). */
  const evergreenText = isKo ? '상시 안내' : 'Evergreen guide';
  const evergreenTitle = isKo
    ? '기간이 정해지지 않은 안내 — 오늘도 그대로 쓸 수 있어요'
    : 'No end date — this guide is still useful today';
  for (const li of document.querySelectorAll('.archive > li[data-card-date]')) {
    if (li.querySelector('[data-event-end]')) continue;
    if (li.querySelector('.tag-evergreen')) continue;
    const h2 = li.querySelector('h2');
    if (!h2) continue;
    const badge = document.createElement('span');
    badge.className = 'tag tag-evergreen';
    badge.textContent = evergreenText;
    badge.title = evergreenTitle;
    badge.setAttribute('aria-label', evergreenText + ': ' + evergreenTitle);
    h2.parentNode.insertBefore(badge, h2);
  }

  /* 2026-12-11 새벽 3차: 카드 상세의 주제(‘여행 ·’)를 눌러 같은 주제 카드만 모아 보게 한다. */
  const KO = document.documentElement.lang === 'ko';
  function linkDayTopic() {
    const meta = document.querySelector('article .meta, article > .meta');
    if (!meta) return;
    const first = meta.firstChild;
    if (!first || first.nodeType !== 3) return;
    const m = String(first.nodeValue || '').match(/^\s*([^·]+?)\s*·\s*(.*)$/);
    if (!m) return;
    const topic = m[1].trim();
    if (!topic) return;
    const a = document.createElement('a');
    a.className = 'topic-link';
    a.href = (KO ? '/today/' : '/en/today/') + '?tag=' + encodeURIComponent(topic);
    a.textContent = topic;
    a.setAttribute('aria-label', KO ? topic + ' 카드만 모아 보기' : 'See only ' + topic + ' cards');
    a.title = a.getAttribute('aria-label');
    const tail = document.createTextNode(' · ' + m[2]);
    first.replaceWith(a, tail);
  }
  if (!document.body.classList.contains('archive-page')) { linkDayTopic(); return; }

  /* 2026-12-08 새벽 2차: 지난 카드 읽음 표시 · 연속 방문 · 주제 필터 (국문 목록에서만, 브라우저 저장 전용) */
  if (!document.body.classList.contains('archive-page')) return;
  const T = KO ? {
    all: '전체',
    unread: '안 읽은 카드만 보기',
    streak: (d, best, read, total) => `🔥 연속 ${d}일 방문${best > d ? ` (최고 ${best}일)` : ''} · 카드 ${total}장 중 ${read}장 읽음`,
    showing: (n) => ` · 지금 보이는 카드 ${n}장`,
    readFlag: '✓ 읽음',
    next: (title) => `이어 읽기: ${title} →`,
    allRead: '모든 카드를 다 읽었어요 · 최신 카드 다시 보기 →',
    empty: '이 조건에 맞는 카드가 아직 없어요. 필터를 ‘전체’로 바꿔 보세요.',
    noQuery: (q) => `‘${q}’에 맞는 카드가 없어요. 다른 낱말로 찾아보거나 검색어를 지워 보세요.`,
    reset: '모두 보기',
    copySummary: '요약 복사',
    copyLink: '링크 복사',
    copiedSummary: '요약을 복사했어요.',
    copiedLink: '링크를 복사했어요.',
    copyFail: '복사가 안 됐어요. 제목을 길게 눌러 직접 복사해 주세요.',
    period: '기간',
    periodAll: '전체',
    running: '진행 중',
    evergreen: '상시 안내',
    ended: '종료',
    periodHint: '진행 중',
    shownPeriod: (label) => ` · ${label}만`
  } : {
    all: 'All',
    unread: 'Unread only',
    streak: (d, best, read, total) => `🔥 ${d}-day visit streak${best > d ? ` (best ${best})` : ''} · ${read} of ${total} cards read`,
    showing: (n) => ` · showing ${n} card${n === 1 ? '' : 's'}`,
    readFlag: '✓ Read',
    next: (title) => `Continue: ${title} →`,
    allRead: 'You have read every card · open the latest again →',
    empty: 'No cards match this filter yet. Switch back to All.',
    noQuery: (q) => `No cards match “${q}”. Try another word, or clear the search.`,
    copySummary: 'Copy summary',
    copyLink: 'Copy link',
    copiedSummary: 'Summary copied — paste it anywhere.',
    copiedLink: 'Link copied.',
    copyFail: 'Copy failed — long-press the title to copy it yourself.',
    period: 'By date',
    periodAll: 'All',
    running: 'Running',
    evergreen: 'Evergreen',
    ended: 'Ended',
    periodHint: 'Running now',
    reset: 'Show all',
    shownPeriod: (label) => ` · ${label.toLowerCase()}`
  };
  const list = document.querySelector('ol.archive');
  const tools = document.getElementById('archive-tools');
  if (!list || !tools) return;

  /* 2026-12-15 새벽 4차: 카드 순서 고르기 — 기본은 최신순, 오래된 것부터 보고 싶으면 '오래된순'.
     순서는 주소(?sort=old)에 남겨 링크로 공유해도 같은 순서로 열린다. */
  const T_ORDER = isKo ? { label: '카드 순서', newest: '최신순', oldest: '오래된순' } : { label: 'Card order', newest: 'Newest first', oldest: 'Oldest first' };

  const READ_KEY = 'notopened.today.read.v1.' + (KO ? 'ko' : 'en');
  const VISIT_KEY = 'notopened.today.visits.v1.' + (KO ? 'ko' : 'en');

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
    const tags = [...li.querySelectorAll('.tag')].filter((t) => !t.hasAttribute('data-event-end') && !t.classList.contains('tag-evergreen'));
    const link = li.querySelector('h2 a');
    const time = li.querySelector('time[datetime]');
    /* 2026-12-15 새벽 5차: 기간 표시를 필터로도 쓸 수 있게 카드마다 상태를 미리 정해 둔다.
       running = 아직 끝나지 않은 기간 안내 · evergreen = 기간이 없는 상시 안내 · ended = 기간이 지난 카드. */
    const endEl = li.querySelector('[data-event-end]');
    const end = endEl ? String(endEl.dataset.eventEnd || '').slice(0, 10) : '';
    return {
      li,
      end,
      status: !end ? 'evergreen' : (today > end ? 'ended' : 'running'),
      tags: tags.map((t) => t.textContent.trim()),
      date: time ? time.getAttribute('datetime').slice(0, 10) : li.dataset.cardDate || '',
      title: link ? link.textContent.trim() : '',
      href: link ? link.getAttribute('href') : '',
      desc: (li.querySelector('p') ? li.querySelector('p').textContent : '').trim(),
      anchor: link,
    };
  }).filter((c) => c.date);
  if (!cards.length) return;

  /* 2026-12-10 새벽 4차: 카드 요약·링크 복사 버튼 (국문·영문 동일) */
  const absolute = (href) => { try { return new URL(href, location.origin).href; } catch { return href || location.href; } };
  function copyFallback(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch { return false; }
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch { /* fall through to the textarea fallback */ }
    return copyFallback(text);
  }
  function addCopyRow(c) {
    const row = document.createElement('div');
    row.className = 'card-copy';
    const status = document.createElement('span');
    status.className = 'card-copy-status';
    status.setAttribute('role', 'status');
    const makeBtn = (label, build, doneText) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'card-copy-btn'; b.textContent = label;
      b.addEventListener('click', async (e) => {
        e.preventDefault(); e.stopPropagation();
        const ok = await copyText(build());
        status.textContent = ok ? doneText : T.copyFail;
        if (ok) window.setTimeout(() => { if (status.textContent === doneText) status.textContent = ''; }, 4000);
      });
      return b;
    };
    row.append(
      makeBtn(T.copySummary, () => `${c.title} — ${c.desc}\n${absolute(c.href)}`, T.copiedSummary),
      makeBtn(T.copyLink, () => absolute(c.href), T.copiedLink),
      status
    );
    c.li.append(row);
  }
  for (const c of cards) if (c.href) addCopyRow(c);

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
  let activeTag = T.all;
  /* 2026-12-11 새벽 3차: /today/?tag=여행 처럼 주제·검색을 주소로 공유할 수 있게 한다. */
  const startParams = new URLSearchParams(location.search);
  let order = startParams.get('sort') === 'old' ? 'old' : 'new';
  let appliedOrder = '';
  const PERIODS = ['all', 'running', 'evergreen', 'ended'];
  const startWhen = startParams.get('when');
  let activePeriod = PERIODS.includes(startWhen) ? startWhen : 'all';
  const startTag = startParams.get('tag');
  if (startTag && counts.has(startTag)) activeTag = startTag;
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
  filters.append(chip(T.all, cards.length));
  for (const [tag, n] of counts) filters.append(chip(tag, n));

  const orderBox = document.createElement('div');
  orderBox.className = 'archive-order';
  orderBox.setAttribute('role', 'group');
  orderBox.setAttribute('aria-label', T_ORDER.label);
  const orderLabel = document.createElement('span');
  orderLabel.className = 'archive-order-label';
  orderLabel.textContent = T_ORDER.label;
  orderBox.append(orderLabel);
  const orderButtons = [['new', T_ORDER.newest], ['old', T_ORDER.oldest]].map(([key, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter-chip';
    b.dataset.order = key;
    b.setAttribute('aria-pressed', key === order ? 'true' : 'false');
    b.textContent = label;
    b.addEventListener('click', () => { order = key; render(); });
    orderBox.append(b);
    return b;
  });
  /* 2026-12-15 새벽 6차: 순서·기간 줄을 한 묶음(.archive-rows)으로 담아, 폴드 펼친 폭(673~759px)에서
     두 줄이 따로 쌓이지 않고 한 줄에 서고 좁은 화면에서는 자연스럽게 줄바꿈되게 한다. */
  const rowsBox = document.createElement('div');
  rowsBox.className = 'archive-rows';
  filters.before(rowsBox);
  rowsBox.append(orderBox);

  /* 2026-12-15 새벽 5차: 기간 필터 — 목록 배지('12월 24일까지'·'상시 안내'·'종료')를 그대로 눌러
     지금 가도 되는 카드만 모아 볼 수 있게 한다. ?when=running|evergreen|ended 로 공유된다. */
  const periodCounts = { running: 0, evergreen: 0, ended: 0 };
  for (const c of cards) periodCounts[c.status] += 1;
  const periodBox = document.createElement('div');
  periodBox.className = 'archive-order';
  periodBox.id = 'archive-period';
  periodBox.setAttribute('role', 'group');
  periodBox.setAttribute('aria-label', T.period);
  const periodLabel = document.createElement('span');
  periodLabel.className = 'archive-order-label';
  periodLabel.textContent = T.period;
  periodBox.append(periodLabel);
  const periodButtons = [['all', T.periodAll, cards.length], ['running', T.running, periodCounts.running], ['evergreen', T.evergreen, periodCounts.evergreen], ['ended', T.ended, periodCounts.ended]]
    .map(([key, label, count]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'filter-chip';
      b.dataset.period = key;
      b.setAttribute('aria-pressed', key === activePeriod ? 'true' : 'false');
      b.textContent = `${label} ${count}`;
      b.addEventListener('click', () => { activePeriod = key; render(); });
      periodBox.append(b);
      return b;
    });
  rowsBox.append(periodBox);

  const unreadOnly = document.getElementById('archive-unread-only');
  const status = document.getElementById('archive-status');
  const continueLink = document.getElementById('archive-continue');
  if (unreadOnly) unreadOnly.addEventListener('change', render);

  /* 2026-12-10 2차: 제목·주제·요약 검색 — 필터와 함께 걸러진다. */
  const queryInput = document.getElementById('archive-query');
  const queryClear = document.getElementById('archive-query-clear');
  let query = '';
  const normalizeQuery = (value) => String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
  function searchText(c) {
    return normalizeQuery([c.title, c.desc, c.tags.join(' ')].join(' '));
  }
  function syncQuery() {
    query = queryInput ? normalizeQuery(queryInput.value) : '';
    if (queryClear) queryClear.hidden = !query;
  }
  if (queryInput) {
    queryInput.addEventListener('input', () => { syncQuery(); render(); });
    queryInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && queryInput.value) { e.preventDefault(); queryInput.value = ''; syncQuery(); render(); }
      if (e.key === 'Enter') {
        e.preventDefault();
        const first = (order === 'old' ? [...cards].reverse() : cards).find((c) => !c.li.hidden && c.anchor);
        if (first) first.anchor.click();
      }
    });
  }
  if (queryClear) queryClear.addEventListener('click', () => {
    if (queryInput) queryInput.value = '';
    syncQuery(); render();
    if (queryInput) queryInput.focus();
  });
  const startQuery = startParams.get('q');
  if (startQuery && queryInput) { queryInput.value = startQuery; syncQuery(); }

  function resetAll() {
    /* 2026-12-15 새벽 2차: 빈 결과 안내의 '모두 보기' — 주제·검색·안 읽은 카드 필터를 한 번에 푼다. */
    activeTag = T.all;
    if (queryInput) queryInput.value = '';
    query = '';
    if (queryClear) queryClear.hidden = true;
    if (unreadOnly) unreadOnly.checked = false;
    activePeriod = 'all';
    render();
  }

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
          flag.textContent = T.readFlag;
          time.after(flag);
        }
        if (flag) flag.hidden = false;
      } else if (flag) flag.hidden = true;
    }
    for (const b of filters.children) {
      b.setAttribute('aria-pressed', b.dataset.tag === activeTag ? 'true' : 'false');
    }
    for (const b of orderButtons) {
      b.setAttribute('aria-pressed', b.dataset.order === order ? 'true' : 'false');
    }
    for (const b of periodButtons) {
      b.setAttribute('aria-pressed', b.dataset.period === activePeriod ? 'true' : 'false');
    }
    const ordered = order === 'old' ? [...cards].reverse() : cards;
    if (appliedOrder !== order) {
      for (const c of ordered) list.append(c.li);
      list.classList.toggle('is-oldest-first', order === 'old');
      appliedOrder = order;
    }
    const onlyUnread = !!(unreadOnly && unreadOnly.checked);
    let shown = 0;
    for (const c of cards) {
      const byTag = activeTag === T.all || c.tags.includes(activeTag);
      const byRead = !onlyUnread || !read[c.date];
      const byQuery = !query || searchText(c).includes(query);
      const byPeriod = activePeriod === 'all' || c.status === activePeriod;
      const visible = byTag && byRead && byQuery && byPeriod;
      c.li.hidden = !visible;
      if (visible) shown += 1;
    }
    let text = T.streak(days, bestDays, readCount, cards.length);
    if (activePeriod !== 'all') text += T.shownPeriod(T[activePeriod]);
    if (onlyUnread || activeTag !== T.all || query || activePeriod !== 'all') text += T.showing(shown);
    if (status) status.textContent = text;
    list.classList.toggle('is-filtered', onlyUnread || activeTag !== T.all || !!query || activePeriod !== 'all');

    const nextCard = ordered.find((c) => !read[c.date] && (activeTag === T.all || c.tags.includes(activeTag)) && (!query || searchText(c).includes(query)) && (activePeriod === 'all' || c.status === activePeriod));
    if (continueLink) {
      if (nextCard && readCount < cards.length) {
        continueLink.hidden = false;
        continueLink.href = nextCard.href;
        const short = nextCard.title.length > 34 ? nextCard.title.slice(0, 34) + '…' : nextCard.title;
        continueLink.textContent = T.next(short);
      } else {
        continueLink.hidden = readCount === 0;
        if (readCount) continueLink.textContent = T.allRead;
        if (readCount && cards[0]) continueLink.href = cards[0].href;
      }
    }
    if (window.history && history.replaceState) {
      const params = new URLSearchParams();
      if (activeTag !== T.all) params.set('tag', activeTag);
      if (query) params.set('q', query);
      if (order === 'old') params.set('sort', 'old');
      if (activePeriod !== 'all') params.set('when', activePeriod);
      const qs = params.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    }
  const empty = document.getElementById('archive-empty');
  const emptyMessage = query ? T.noQuery(query) : T.empty;
  if (!shown) {
    let box = empty;
    if (!box) {
      box = document.createElement('p');
      box.id = 'archive-empty';
      box.className = 'archive-empty';
      list.after(box);
    }
    /* 2026-12-15 새벽 2차: 걸러진 결과가 0장일 때 문장만 두지 않고, 한 번에 풀어 주는 버튼을 둔다. */
    box.replaceChildren(document.createTextNode(emptyMessage + ' '));
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'archive-empty-reset';
    resetBtn.textContent = T.reset;
    resetBtn.addEventListener('click', resetAll);
    box.append(resetBtn);
  } else if (empty) {
    empty.remove();
  }
  }

  tools.hidden = false;
  render();
  window.addEventListener('pageshow', (e) => { if (e.persisted) render(); });
})();
