'use strict';
const dreamSearch = document.getElementById('dream-search');
const dreamQuery = document.getElementById('dream-query');
const dreamResults = document.getElementById('dream-results');
const dreamEmpty = document.getElementById('dream-empty');
const dreamFilters = document.getElementById('dream-filters');
const dreamTone = document.getElementById('dream-tone');
const dreamCards = [...document.querySelectorAll('[data-dream-card]')].map(card => ({
  card
  , category: card.dataset.category || ''
  , tone: card.dataset.tone || ''
  , title: (card.querySelector('h2') ? card.querySelector('h2').textContent : '').toLowerCase().normalize('NFC')
  , terms: (card.textContent + ' ' + card.dataset.terms).toLowerCase().normalize('NFC')
}));
let activeCategory = 'all';
let activeTone = 'all';

/* 2026-12-11 새벽 7차: 테마별 연관 검색어 — 좁힌 목록에서 옆 주제로 넘어가는 짧은 길.
   data-terms에 실제로 들어 있는 낱말만 골라 검색이 빈손으로 끝나지 않게 한다. */
const REL_KEYWORDS = {
  'Animals': ['snake', 'dog', 'cat', 'fish']
  , 'Nature': ['water', 'fire', 'mountain', 'flower']
  , 'Body': ['blood', 'nails', 'teeth']
  , 'People and events': ['baby', 'wedding', 'exam', 'death']
  , 'Everyday things': ['house', 'stairs', 'train', 'door']
  , 'Food': ['fruit', 'food', 'rice']
  , 'Money and luck': ['money', 'lottery', 'poop', 'wallet']
  , 'Dream reflection': ['falling', 'flying', 'chased', 'crying']
  , 'Korean folklore': ['dragon', 'tiger', 'pig', 'ghost']
  , 'Taemong': ['dragon', 'tiger', 'pig', 'fruit']
};
function renderRelatedSearches() {
  const wrap = document.getElementById('dream-rel');
  const row = document.getElementById('dream-rel-row');
  const label = document.getElementById('dream-rel-label');
  if (!wrap || !row) return;
  const visible = dreamCards.filter(item => !item.card.hidden);
  const q = dreamQuery ? dreamQuery.value.toLowerCase().normalize('NFC').trim() : '';
  const seen = new Set(q ? q.split(/\s+/).filter(Boolean) : []);
  const themes = activeCategory === 'all' ? [...new Set(visible.map(item => item.category))] : [activeCategory];
  const picks = [];
  /* 테마를 가로질러 한 낱말씩 돌아가며 고른다 (테마를 고른 경우에는 그 테마 안에서). */
  for (let round = 0; round < 4 && picks.length < 5; round++) {
    for (const theme of themes) {
      const kw = (REL_KEYWORDS[theme] || [])[round];
      if (!kw || seen.has(kw)) continue;
      seen.add(kw);
      picks.push(kw);
      if (picks.length >= 5) break;
    }
  }
  if (!visible.length || picks.length < 2) {
    wrap.hidden = true;
    row.replaceChildren();
    return;
  }
  if (label) label.textContent = activeCategory === 'all'
    ? (q ? 'Other topics to try' : 'Related searches')
    : (q ? 'More in ' + categoryLabel(activeCategory) : 'Related searches in ' + categoryLabel(activeCategory));
  row.replaceChildren(...picks.map(kw => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dream-rel-chip';
    button.textContent = kw;
    button.setAttribute('aria-label', 'Search dream guides for ' + kw);
    button.addEventListener('click', () => {
      dreamQuery.value = kw;
      filterDreams();
      dreamQuery.focus({ preventScroll: true });
    });
    return button;
  }));
  wrap.hidden = false;
}

/* 2026-12-13 새벽 4차: 폰에서는 테마 칩이 한 줄로 넘어가므로, 고른 칩이 화면 안으로 들어오게 맞춘다. */
function revealChip(chip) {
  if (!chip) return;
  const box = chip.parentElement;
  if (!box) return;
  if (box.scrollWidth <= box.clientWidth + 2) return;
  const r = chip.getBoundingClientRect();
  const br = box.getBoundingClientRect();
  const target = box.scrollLeft + (r.left - br.left) - (box.clientWidth - r.width) / 2;
  try { box.scrollTo({ left: Math.max(0, target), behavior: 'smooth' }); } catch (e) { box.scrollLeft = Math.max(0, target); }
}

function categoryLabel(cat) {
  if (cat === 'all') return 'All themes';
  const chip = dreamFilters ? dreamFilters.querySelector('button[data-cat="' + cat + '"]') : null;
  if (!chip) return cat;
  return (chip.dataset.label || chip.textContent).replace(/\s+\d+$/, '').trim();
}

/* 2026-12-20 새벽 1차: 꿈의 결(톤) 필터 라벨 */
function toneLabel(tone) {
  if (tone === 'all') return 'All tones';
  const chip = dreamTone ? dreamTone.querySelector('button[data-tone="' + tone + '"]') : null;
  if (!chip) return tone;
  return (chip.dataset.label || chip.textContent).replace(/\s+\d+$/, '').trim();
}

function filterDreams() {
  const words = dreamQuery.value.toLowerCase().normalize('NFC').trim().split(/\s+/).filter(Boolean);
  let matches = 0;
  /* 2026-12-15 새벽 2차: 낱말이 둘 이상일 때 모든 낱말이 들어 있는 카드만 보여 주면
     "teeth falling"처럼 자연스러운 검색이 0건이 됐다. 그럴 때는 하나라도 걸린 카드를
     많이 걸린 순서로 몇 장 보여 주고, 문장으로 그 사실을 밝힌다. */
  const partial = [];
  for (const item of dreamCards) {
    const inCategory = activeCategory === 'all' || item.category === activeCategory;
    const inTone = activeTone === 'all' || item.tone === activeTone;
    const hits = words.filter(word => item.terms.includes(word)).length;
    const exact = inCategory && inTone && hits === words.length;
    item.card.hidden = !exact;
    if (exact) matches++;
    else if (inCategory && inTone && hits > 0) partial.push({ item, hits });
  }
  let looseMatch = false;
  if (!matches && words.length > 1 && partial.length) {
    partial.sort((a, b) => b.hits - a.hits);
    const top = partial.slice(0, 8);
    for (const pick of top) pick.item.card.hidden = false;
    matches = top.length;
    looseMatch = true;
  }
  const count = matches + ' ' + (matches === 1 ? 'guide' : 'guides');
  const query = dreamQuery.value.trim();
  const toneScope = activeTone === 'all' ? '' : toneLabel(activeTone).toLowerCase() + ' · ';
  dreamResults.textContent = query
    ? (looseMatch
      ? count + ' closest for “' + query + '” — no guide has every word'
      : count + ' for “' + query + '” in ' + toneScope + categoryLabel(activeCategory).toLowerCase())
    : (activeTone === 'all' ? '' : toneLabel(activeTone) + ' · ') + categoryLabel(activeCategory) + ' · ' + count;
  if (dreamEmpty) dreamEmpty.hidden = matches !== 0;
  /* 2026-12-12 2차: 검색 결과가 있을 때도 무료 질문 길을 함께 둔다 (0건일 때는 #dream-empty 안내가 맡는다). */
  const searchAsk = document.getElementById('dream-search-ask');
  if (searchAsk) searchAsk.hidden = !(query && matches > 0);
  const clear = document.getElementById('dream-query-clear');
  if (clear) clear.hidden = query === '';
  renderRelatedSearches();
  return matches;
}

function resetAll() {
  activeCategory = 'all';
  activeTone = 'all';
  if (dreamQuery) dreamQuery.value = '';
  if (dreamFilters) {
    for (const chip of dreamFilters.querySelectorAll('button[data-cat]')) {
      chip.setAttribute('aria-pressed', String(chip.dataset.cat === 'all'));
    }
    revealChip(dreamFilters.querySelector('button[data-cat="all"]'));
  }
  if (dreamTone) {
    for (const chip of dreamTone.querySelectorAll('button[data-tone]')) {
      chip.setAttribute('aria-pressed', String(chip.dataset.tone === 'all'));
    }
  }
  filterDreams();
}

if (dreamFilters) {
  dreamFilters.addEventListener('click', event => {
    const button = event.target.closest('button[data-cat]');
    if (!button) return;
    activeCategory = button.dataset.cat;
    for (const chip of dreamFilters.querySelectorAll('button[data-cat]')) {
      chip.setAttribute('aria-pressed', String(chip === button));
    }
    revealChip(button);
    filterDreams();
  });
}
if (dreamTone) {
  dreamTone.addEventListener('click', event => {
    const button = event.target.closest('button[data-tone]');
    if (!button) return;
    activeTone = button.dataset.tone || 'all';
    for (const chip of dreamTone.querySelectorAll('button[data-tone]')) {
      chip.setAttribute('aria-pressed', String(chip === button));
    }
    filterDreams();
  });
}
if (dreamQuery) {
  dreamQuery.addEventListener('input', filterDreams);
  dreamQuery.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dreamQuery.value = '';
      filterDreams();
      return;
    }
    if (event.key === 'Enter') {
      /* 첫 결과로 바로 이동 — 검색어를 다 치고 Enter만 눌러도 열린다. */
      event.preventDefault();
      if (dreamQuery.value.trim()) saveSearch(dreamQuery.value);
      const first = dreamCards.find(item => !item.card.hidden);
      const link = first && first.card.querySelector('a');
      if (link) link.focus({ preventScroll: true });
      if (first) first.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}
const dreamClear = document.getElementById('dream-query-clear');
if (dreamClear) dreamClear.addEventListener('click', () => {
  dreamQuery.value = '';
  filterDreams();
  dreamQuery.focus();
});
const dreamTry = document.getElementById('dream-query-try');
if (dreamTry) dreamTry.addEventListener('click', event => {
  const button = event.target.closest('button[data-try]');
  if (!button) return;
  dreamQuery.value = button.dataset.try;
  if (dreamQuery.value.trim()) saveSearch(dreamQuery.value);
  filterDreams();
  dreamQuery.focus();
});
if (dreamQuery) dreamQuery.addEventListener('change', () => {
  if (dreamQuery.value.trim()) saveSearch(dreamQuery.value);
});
const dreamGuidesEl = document.getElementById('dream-guides');
if (dreamGuidesEl) dreamGuidesEl.addEventListener('click', event => {
  if (event.target.closest('a') && dreamQuery && dreamQuery.value.trim()) saveSearch(dreamQuery.value);
});

/* 2026-12-20 새벽 1차: 최근 검색어(최대 5개) — 이 기기에만 저장하고 주소·서버로 보내지 않는다. */
const SEARCH_KEY = 'notopened.en.dreams.searches.v1';
const searchHist = document.getElementById('dream-search-history');
const searchHistChips = document.getElementById('dream-search-history-chips');
const searchHistClear = document.getElementById('dream-search-history-clear');
function readSearches() {
  try {
    const raw = JSON.parse(localStorage.getItem(SEARCH_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    return raw.filter(t => typeof t === 'string' && t.trim() && !seen.has(t.trim()) && seen.add(t.trim()))
      .map(t => t.trim()).slice(0, 5);
  } catch (e) { return []; }
}
function renderSearches() {
  if (!searchHist || !searchHistChips) return;
  const list = readSearches();
  searchHistChips.textContent = '';
  list.forEach(term => {
    /* 2026-12-20 새벽 2차: 검색어 칩마다 개별 삭제(×) 버튼 */
    const wrap = document.createElement('span');
    wrap.className = 'sh-chip-wrap';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sh-chip';
    button.textContent = term;
    button.setAttribute('data-recent-q', term);
    button.setAttribute('aria-label', 'Search dream guides again for ' + term);
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'sh-chip-x';
    x.setAttribute('data-recent-remove', term);
    x.setAttribute('aria-label', 'Remove recent search ' + term);
    const xe = document.createElement('span');
    xe.setAttribute('aria-hidden', 'true');
    xe.textContent = '×';
    x.appendChild(xe);
    wrap.append(button, x);
    searchHistChips.appendChild(wrap);
  });
  searchHist.hidden = list.length === 0;
}
function writeSearches(list) {
  try { localStorage.setItem(SEARCH_KEY, JSON.stringify(list.slice(0, 5))); } catch (e) { /* private mode */ }
  renderSearches();
}
function saveSearch(term) {
  term = (term || '').trim().slice(0, 40);
  if (!term) return;
  const list = readSearches().filter(t => t !== term);
  list.unshift(term);
  writeSearches(list.slice(0, 5));
}
if (searchHistClear) searchHistClear.addEventListener('click', () => {
  writeSearches([]);
  const hs = document.getElementById('dream-search-history-status');
  if (hs) hs.textContent = '';
  if (dreamResults) dreamResults.textContent = 'Recent searches cleared on this device.';
});
if (searchHistChips) searchHistChips.addEventListener('click', event => {
  const rx = event.target.closest('button[data-recent-remove]');
  if (rx) {
    const gone = rx.getAttribute('data-recent-remove') || '';
    writeSearches(readSearches().filter(t => t !== gone));
    const hs = document.getElementById('dream-search-history-status');
    if (hs) hs.textContent = 'Removed recent search “' + gone + '”.';
    return;
  }
  const button = event.target.closest('button[data-recent-q]');
  if (!button || !dreamQuery) return;
  dreamQuery.value = button.getAttribute('data-recent-q') || '';
  filterDreams();
  dreamQuery.focus();
});
renderSearches();
const dreamReset = document.getElementById('dream-reset');
if (dreamReset) dreamReset.addEventListener('click', resetAll);
if (dreamSearch) dreamSearch.hidden = false;
if (dreamFilters) dreamFilters.hidden = false;
if (dreamTone) dreamTone.hidden = false;

/* 2026-12-08 5차: 상세 페이지·공유 링크에서 넘어오는 ?theme= / ?q= 동선 (브레드컬과 허브 필터 연결) */
function applyUrlState() {
  if (!dreamQuery || !dreamFilters) return false;
  const params = new URLSearchParams(location.search);
  const theme = params.get('theme');
  const q = params.get('q');
  let touched = false;
  if (theme) {
    const target = [...dreamFilters.querySelectorAll('button[data-cat]')]
      .find(button => button.dataset.cat.toLowerCase() === theme.toLowerCase());
    if (target) {
      activeCategory = target.dataset.cat;
      for (const chip of dreamFilters.querySelectorAll('button[data-cat]')) {
        chip.setAttribute('aria-pressed', String(chip === target));
      }
      revealChip(target);
      touched = true;
    }
  }
  if (dreamTone) {
    const tone = params.get('tone');
    if (tone) {
      const target = [...dreamTone.querySelectorAll('button[data-tone]')]
        .find(button => button.dataset.tone.toLowerCase() === tone.toLowerCase());
      if (target) {
        activeTone = target.dataset.tone;
        for (const chip of dreamTone.querySelectorAll('button[data-tone]')) {
          chip.setAttribute('aria-pressed', String(chip === target));
        }
        touched = true;
      }
    }
  }
  if (q) {
    dreamQuery.value = q;
    touched = true;
  }
  return touched;
}

const urlTouched = applyUrlState();
filterDreams();
if (urlTouched && location.hash === '#dream-guides') {
  const guides = document.getElementById('dream-guides');
  if (guides) window.setTimeout(() => guides.scrollIntoView({ block: 'start' }), 40);
}

/* 2026-12-07 3차: 카테고리 칩에 편수 표시 + Random dream pick (2026-12-08 4차: 칩 라벨·접근성 정비) */
const dreamRandom = document.getElementById('dream-random');
const dreamRandomNote = document.getElementById('dream-random-note');
if (dreamFilters) {
  for (const chip of dreamFilters.querySelectorAll('button[data-cat]')) {
    const cat = chip.dataset.cat;
    const n = cat === 'all' ? dreamCards.length : dreamCards.filter(item => item.category === cat).length;
    const base = chip.textContent.replace(/\s+\d+$/, '').trim();
    chip.dataset.label = base;
    chip.innerHTML = '<span class="chip-label">' + base + '</span><span class="chip-count">' + n + '</span>';
    chip.setAttribute('aria-label', base + ', ' + n + (n === 1 ? ' guide' : ' guides'));
  }
}
if (dreamTone) {
  for (const chip of dreamTone.querySelectorAll('button[data-tone]')) {
    const tone = chip.dataset.tone;
    const n = tone === 'all' ? dreamCards.length : dreamCards.filter(item => item.tone === tone).length;
    const base = chip.textContent.replace(/\s+\d+$/, '').trim();
    chip.dataset.label = base;
    chip.innerHTML = '<span class="chip-label">' + base + '</span><span class="chip-count">' + n + '</span>';
    chip.setAttribute('aria-label', base + ', ' + n + (n === 1 ? ' guide' : ' guides'));
  }
}
if (dreamRandom) {
  dreamRandom.addEventListener('click', () => {
    const pool = dreamCards.filter(item => !item.card.hidden);
    if (!pool.length) {
      dreamRandomNote.textContent = 'No guide matches this filter yet — clear the search and try again.';
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    for (const item of dreamCards) item.card.classList.remove('dream-picked');
    pick.card.classList.add('dream-picked');
    pick.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const title = pick.card.querySelector('h2');
    const link = pick.card.querySelector('a');
    dreamRandomNote.innerHTML = 'Today’s pick: <a href="' + link.getAttribute('href') + '">' + title.textContent + '</a> — read it, or press again for another.';
    window.setTimeout(() => pick.card.classList.remove('dream-picked'), 2600);
  });
}
