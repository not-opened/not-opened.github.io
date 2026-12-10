/* 지난 카드 상세를 열면 '읽음'으로 기록합니다. 브라우저에만 저장하고 서버로 보내지 않습니다. */
(() => {
  const time = document.querySelector('article time[datetime]');
  const date = time ? time.getAttribute('datetime').slice(0, 10) : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const KEY = 'notopened.today.read.v1.' + (document.documentElement.lang === 'en' ? 'en' : 'ko');
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    const all = raw && typeof raw === 'object' ? raw : {};
    if (!all[date]) {
      all[date] = 'read';
      const keys = Object.keys(all).sort().slice(-180);
      const trimmed = {};
      keys.forEach((k) => { trimmed[k] = all[k]; });
      localStorage.setItem(KEY, JSON.stringify(trimmed));
    }
  } catch { /* 저장소를 쓸 수 없으면 표시만 생략합니다. */ }

  /* 2026-12-10 2차: 카드를 읽고 나서 바로 보낼 수 있는 공유 블록.
     링크 복사 / 기한·요약까지 복사. 값은 페이지에서 읽어 그대로 쓰고 서버로 보내지 않습니다. */
  const KO = document.documentElement.lang !== 'en';
  const T = KO ? {
    heading: '이 카드 보내기',
    lede: '기한이 있는 소식은 링크와 한 줄 요약을 함께 보내면 놓치기 어려워요.',
    linkBtn: '🔗 링크 복사',
    textBtn: '📋 요약까지 복사',
    linkOk: '링크를 복사했어요. 붙여넣기만 하면 됩니다.',
    textOk: '제목·기한·링크를 복사했어요.',
    fail: '복사가 막혔어요. 주소창의 링크를 직접 복사해 주세요.',
    note: '복사는 이 브라우저에서만 처리되고 서버로 보내지 않습니다.'
  } : {
    heading: 'Send this card',
    lede: 'For anything with a deadline, send the link with one line of context.',
    linkBtn: '🔗 Copy link',
    textBtn: '📋 Copy with summary',
    linkOk: 'Link copied — just paste it.',
    textOk: 'Title, key dates and link copied.',
    fail: 'Copy was blocked. Please copy the address from the bar.',
    note: 'Copying happens in this browser only — nothing is sent to a server.'
  };

  const article = document.querySelector('.day-layout article') || document.querySelector('main article');
  if (!article || article.querySelector('.day-share')) return;

  const canonical = document.querySelector('link[rel="canonical"]');
  const url = canonical && canonical.href ? canonical.href : location.href;
  const titleEl = article.querySelector('h1');
  const title = titleEl ? titleEl.textContent.trim() : document.title.replace(/\s*\|\s*notopened$/, '');
  const ledeEl = article.querySelector('.lede');
  const lede = ledeEl ? ledeEl.textContent.trim() : '';
  const facts = [...article.querySelectorAll('dl > dt')].slice(0, 3).map((dt) => {
    const dd = dt.nextElementSibling;
    return dd && dd.tagName === 'DD' ? `${dt.textContent.trim()}: ${dd.textContent.trim()}` : '';
  }).filter(Boolean);

  const box = document.createElement('section');
  box.className = 'day-share';
  box.setAttribute('aria-label', T.heading);
  const h2 = document.createElement('h2');
  h2.textContent = T.heading;
  const p = document.createElement('p');
  p.className = 'day-share-lede';
  p.textContent = T.lede;
  const actions = document.createElement('div');
  actions.className = 'day-share-actions';
  const linkBtn = document.createElement('button');
  linkBtn.type = 'button';
  linkBtn.className = 'day-share-btn is-primary';
  linkBtn.textContent = T.linkBtn;
  const textBtn = document.createElement('button');
  textBtn.type = 'button';
  textBtn.className = 'day-share-btn';
  textBtn.textContent = T.textBtn;
  const status = document.createElement('p');
  status.className = 'day-share-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const note = document.createElement('p');
  note.className = 'day-share-note';
  note.textContent = T.note;
  actions.append(linkBtn, textBtn);
  box.append(h2, p, actions, status, note);
  article.append(box);

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch { return false; }
    }
  }

  function summaryText() {
    const lines = [title];
    if (lede) lines.push(lede);
    facts.forEach((line) => lines.push('· ' + line));
    lines.push(url);
    return lines.join('\n');
  }

  linkBtn.addEventListener('click', async () => {
    status.textContent = (await copy(url)) ? T.linkOk : T.fail;
    linkBtn.classList.toggle('is-done', status.textContent === T.linkOk);
  });
  textBtn.addEventListener('click', async () => {
    status.textContent = (await copy(summaryText())) ? T.textOk : T.fail;
    textBtn.classList.toggle('is-done', status.textContent === T.textOk);
  });

  /* 2026-12-11 새벽 6차: '최근 카드 · 더 놀기' 패널은 1000px 미만에서 접이식.
     넓은 화면에서는 항상 펼쳐 두고(요약줄 숨김), 좁은 화면에서는 접어 시작한다. */
  const fold = document.querySelector('.day-side details.day-side-fold');
  if (fold) {
    const wide = window.matchMedia('(min-width: 1000px)');
    const syncFold = () => {
      fold.open = wide.matches ? true : fold.hasAttribute('data-user-open');
    };
    fold.addEventListener('toggle', () => {
      if (!wide.matches) {
        if (fold.open) fold.setAttribute('data-user-open', '');
        else fold.removeAttribute('data-user-open');
      }
    });
    fold.removeAttribute('data-user-open');
    syncFold();
    if (wide.addEventListener) wide.addEventListener('change', syncFold);
    else if (wide.addListener) wide.addListener(syncFold);
  }
})();
