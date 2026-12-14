'use strict';
/* Janggi practice: 25 verified positions across four stages.
   Puzzle data lives in puzzles.json and is checked by the rules-engine test. */
const STORE_KEY = 'notopened-janggi-cleared-v1';
const letters = 'ABC';
const ns = 'http://www.w3.org/2000/svg';
const by = id => document.getElementById(id);
let puzzles = [];
let i = 0;
let done = false;
let cleared = new Set();
/* 2026-12-07: 연속 정답 스트릭·힌트 사용 기록 (브라우저에만 저장) */
const STREAK_KEY = 'notopened-janggi-streak-v1';
let streak = 0;
let bestStreak = 0;
let hinted = new Set();
/* 2026-12-09 3차: 이번 문제에서 몇 번 만에 맞혔는지 (첫 시도 표시용) */
let tries = 0;
/* 2026-12-11 새벽 3차: 틀린 문제를 모아 두고 다시 푸는 복습 목록 (브라우저에만 저장) */
const MISSED_KEY = 'notopened-janggi-missed-v1';
let missed = new Set();
let review = null;   // 복습 중이면 다시 풀 문제 id 목록
let reviewIdx = 0;
/* 2026-12-13 새벽 2차: 마지막으로 풀던 위치 기억 (브라우저에만 저장, 위치 id만) */
const LAST_KEY = 'notopened-janggi-last-v1';
const BADGES = [
  { n: 1, ico: '🌱', label: 'First' },
  { n: 5, ico: '🔥', label: '5' },
  { n: 10, ico: '♟️', label: '10' },
  { n: 15, ico: '🏅', label: '15' },
  { n: 25, ico: '👑', label: 'All 25' }
];
let lastId = null;
let resumeDismissed = false;
function loadLast() {
  try {
    const raw = JSON.parse(localStorage.getItem(LAST_KEY) || 'null');
    lastId = raw && typeof raw.id === 'string' ? raw.id : null;
  } catch (e) { lastId = null; }
}
function saveLast(id) {
  if (!id) return;
  lastId = id;
  try { localStorage.setItem(LAST_KEY, JSON.stringify({ id, at: Date.now() })); } catch (e) { /* ignore */ }
}
function renderResume() {
  const card = by('resume-card');
  if (!card) return;
  const p = lastId ? puzzles.find(x => x.id === lastId) : null;
  const current = puzzles[i];
  const show = !!p && !review && !resumeDismissed && (!current || current.id !== p.id);
  if (!show) { card.hidden = true; return; }
  const at = puzzles.indexOf(p) + 1;
  const clearedLast = cleared.has(p.id);
  by('resume-name').textContent = `Position ${at} · ${p.name}`;
  by('resume-meta').textContent = `${p.stage} — ${clearedLast ? 'this one is already cleared, but you can look again' : 'not cleared yet'}`;
  by('resume-btn').textContent = clearedLast ? 'Open this position' : 'Resume this position';
  card.hidden = false;
}
/* 연속 클리어 수에 따른 진행 배지 — 잠긴 배지도 보여 주어 다음 목표가 보이게 한다. */
function renderBadges() {
  const row = by('badge-row');
  if (!row) return;
  row.replaceChildren();
  const total = puzzles.length || 25;
  for (const b of BADGES) {
    const goal = Math.min(b.n, total);
    const earned = cleared.size >= goal;
    const chip = document.createElement('span');
    chip.className = 'progress-badge' + (earned ? ' is-earned' : '');
    chip.setAttribute('role', 'listitem');
    chip.innerHTML = `<span aria-hidden="true">${earned ? b.ico : '🔒'}</span><span class="pb-n">${goal === total && b.n === 25 ? '25' : goal}</span>`;
    chip.setAttribute('aria-label', `${goal} position${goal === 1 ? '' : 's'} cleared badge — ${earned ? 'earned' : 'not earned yet'}`);
    chip.title = earned ? `Unlocked: ${goal} positions cleared` : `Clear ${goal} position${goal === 1 ? '' : 's'} to unlock`;
    row.append(chip);
  }
  const caption = by('badge-caption');
  if (caption) {
    const next = BADGES.map(b => Math.min(b.n, total)).find(n => cleared.size < n);
    caption.textContent = next
      ? `Badges unlock as you clear positions — ${cleared.size} of ${total} cleared, ${next - cleared.size} more to the ${next} badge.`
      : `All ${total} positions cleared — every badge is yours.`;
  }
}
function loadStreak() {
  try {
    const raw = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}');
    bestStreak = Math.max(0, Number(raw.best) || 0);
    streak = Math.max(0, Number(raw.streak) || 0);
  } catch (e) { bestStreak = 0; streak = 0; }
}
function saveStreak() {
  try { localStorage.setItem(STREAK_KEY, JSON.stringify({ streak, best: bestStreak })); } catch (e) { /* ignore */ }
}
function renderSummary() {
  const clearedEl = by('round-cleared');
  if (clearedEl) clearedEl.textContent = `${cleared.size} / ${puzzles.length || 25}`;
  const sEl = by('round-streak');
  if (sEl) {
    /* 2026-12-09 7차: 두 문제 이상 연속으로 맞히면 불꽃 칩으로 눈에 띄게. */
    const hot = streak >= 2;
    sEl.classList.toggle('is-hot', hot);
    sEl.innerHTML = hot ? `🔥 <b>${streak}</b> in a row` : `Streak ${streak}`;
    sEl.setAttribute('aria-label', hot ? `${streak} correct answers in a row` : `Correct streak ${streak}`);
  }
  const bEl = by('round-best');
  if (bEl) bEl.textContent = `Best ${bestStreak}`;
  const fill = by('round-meter-fill');
  if (fill && puzzles.length) fill.style.width = Math.round((cleared.size / puzzles.length) * 100) + '%';
  renderBadges();
  renderResume();
}

/* 풀이 뒤 현재 단계와 전체 진행률을 나란한 미니 바로 보여 줍니다. */
function renderMiniProgress(p) {
  const box = by('mini-progress');
  if (!box) return;
  if (!p || !puzzles.length) { box.hidden = true; return; }
  const stageItems = puzzles.filter(x => x.stage === p.stage);
  const clearedStage = stageItems.filter(x => cleared.has(x.id)).length;
  const stageLabel = by('mp-stage-label');
  if (stageLabel) { stageLabel.textContent = p.stage; stageLabel.title = p.stage; }
  const stageNum = by('mp-stage-num');
  if (stageNum) stageNum.textContent = `${clearedStage}/${stageItems.length}`;
  const stageFill = by('mp-stage-fill');
  if (stageFill) stageFill.style.width = Math.round((clearedStage / stageItems.length) * 100) + '%';
  const allLabel = by('mp-all-label');
  if (allLabel) allLabel.textContent = `All ${puzzles.length}`;
  const allNum = by('mp-all-num');
  if (allNum) allNum.textContent = `${cleared.size}/${puzzles.length}`;
  const allFill = by('mp-all-fill');
  if (allFill) allFill.style.width = Math.round((cleared.size / puzzles.length) * 100) + '%';
  box.hidden = false;
}
function hintFor(p) {
  const piece = p.actor && p.actor[3] ? p.actor[3] : 'piece';
  if (p.hint) return p.hint;
  if (p.note) return p.note;
  if (p.mode === 'escape') return 'Your general is in check. Find the point that takes it out of the attack — or blocks the line.';
  if (p.mode === 'mate') return `Look for the point where the ${piece} attacks the general and also covers the squares it could step to.`;
  if (p.mode === 'fork' || p.mode === 'double') return `One point can attack two enemy pieces at once. Check what the ${piece} reaches from each letter.`;
  return `Trace the ${piece} one step at a time. Only one letter matches how it is allowed to move.`;
}

/* 힌트 첫 문장(핵심 포인터)과 나머지를 나눈다 — 국문 /go-chess/의 '첫 수 포인터'와 같은 역할. */
function splitFirstSentence(text) {
  const t = String(text || '').trim();
  const m = t.match(/^([^.?!]+[.?!])\s+([\s\S]+)$/);
  if (!m) return { key: t, rest: '' };
  return { key: m[1].trim(), rest: m[2].trim() };
}

/* 힌트와 함께 보여 주는 '먼저 볼 것' 3단계 — 국문 /go-chess/의 관찰 순서를 장기 판에 맞춰 옮겼습니다. */
const WATCH_STEPS = {
  escape: [
    'Find the checking piece, then list every point your general can step to — including the palace diagonals.',
    'Cross off the escape points that still stand on an attack line.',
    'Look for a block or a capture that removes the check itself.'
  ],
  mate: [
    'Locate the enemy general and the squares it could escape to.',
    'Find the point where your piece checks the general and covers those escape squares at once.',
    'Check that your own general is not left open after the move.'
  ],
  fork: [
    'Name the two pieces you want to win before you move.',
    'Trace what your piece reaches from each letter — one step at a time.',
    'Pick the point that attacks both pieces and cannot be captured cheaply.'
  ],
  discover: [
    'Look for the piece that is hiding the line to the enemy general.',
    'Check what opens up when that piece steps aside.',
    'Make sure the moving piece does something useful as well.'
  ],
  only: [
    'Read the task once: which piece are you moving, and where can it legally go?',
    'Trace its allowed directions from where it stands now.',
    'Rule out the points blocked by another piece or by the palace edge.'
  ]
};
const WATCH_GENERIC = [
  'Find your own general first and check whether it is safe.',
  'List the enemy pieces that can reach your side of the board.',
  'Choose the point that improves your position without leaving the general open.'
];
function watchSteps(p) {
  return WATCH_STEPS[p.mode] || WATCH_GENERIC;
}
function renderHintBox(p) {
  const box = by('hint-box');
  if (!box) return;
  box.replaceChildren();
  if (!p) { box.hidden = true; return; }
  const parts = splitFirstSentence(hintFor(p));
  const first = document.createElement('p');
  first.className = 'hint-first';
  const firstLabel = document.createElement('span');
  firstLabel.className = 'hint-first-label';
  firstLabel.textContent = 'Key point';
  const keyStrong = document.createElement('strong');
  keyStrong.className = 'hint-key';
  keyStrong.textContent = parts.key;
  first.append(firstLabel, keyStrong);
  if (parts.rest) {
    const rest = document.createElement('span');
    rest.className = 'hint-rest';
    rest.textContent = ' ' + parts.rest;
    first.append(rest);
  }
  const kicker = document.createElement('p');
  kicker.className = 'hint-watch';
  kicker.textContent = 'What to check first';
  const ol = document.createElement('ol');
  ol.className = 'hint-steps';
  for (const step of watchSteps(p)) {
    const li = document.createElement('li');
    li.textContent = step;
    ol.append(li);
  }
  const why = document.createElement('p');
  why.className = 'hint-why';
  why.textContent = 'The answer is still up to you — the checklist only tells you where to look. Your streak resets for this position.';
  box.append(first, kicker, ol, why);
  box.hidden = false;
}

function loadMissed() {
  try {
    const raw = JSON.parse(localStorage.getItem(MISSED_KEY) || '[]');
    missed = new Set(Array.isArray(raw) ? raw.filter(x => typeof x === 'string') : []);
  } catch (e) {
    missed = new Set();
  }
}
function saveMissed() {
  try {
    localStorage.setItem(MISSED_KEY, JSON.stringify([...missed].slice(-50)));
  } catch (e) { /* private mode: the list just will not persist */ }
}
function renderReviewButton() {
  const btn = by('review-missed');
  if (!btn) return;
  const n = missed.size;
  btn.hidden = n === 0 || !!review;
  btn.textContent = n === 1 ? 'Review the 1 position you missed' : `Review the ${n} positions you missed`;
  btn.setAttribute('aria-label', n === 1
    ? 'Review the one position you answered wrong'
    : `Review the ${n} positions you answered wrong`);
}
function renderReviewBar() {
  const bar = by('review-bar');
  if (!bar) return;
  if (!review) { bar.hidden = true; return; }
  bar.hidden = false;
  const pos = by('review-pos');
  if (pos) pos.textContent = `Reviewing missed positions · ${reviewIdx + 1} of ${review.length}`;
}

function loadCleared() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    cleared = new Set(Array.isArray(raw) ? raw.filter(x => typeof x === 'string') : []);
  } catch (e) {
    cleared = new Set();
  }
}
function saveCleared() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify([...cleared]));
  } catch (e) { /* private mode: progress just will not persist */ }
}

function label(svg, x, y, text, size) {
  const t = document.createElementNS(ns, 'text');
  t.setAttribute('x', x); t.setAttribute('y', y);
  t.setAttribute('text-anchor', 'middle');
  t.setAttribute('font-size', size);
  t.setAttribute('font-weight', '600');
  t.setAttribute('fill', '#7c6229');
  t.setAttribute('opacity', '.85');
  t.setAttribute('pointer-events', 'none');
  t.textContent = text;
  svg.append(t);
}
function grid() {
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 900 1000');
  svg.setAttribute('aria-hidden', 'true');
  const add = (x1, y1, x2, y2, w = 3) => {
    const l = document.createElementNS(ns, 'line');
    for (const [k, v] of Object.entries({ x1: x1 * 100 + 50, x2: x2 * 100 + 50, y1: y1 * 100 + 50, y2: y2 * 100 + 50, stroke: '#795329', 'stroke-width': w })) l.setAttribute(k, v);
    svg.append(l);
  };
  for (let x = 0; x < 9; x++) add(x, 0, x, 9);
  for (let y = 0; y < 10; y++) add(0, y, 8, y);
  for (const y of [0, 7]) { add(3, y, 5, y + 2, 4); add(5, y, 3, y + 2, 4); }
  for (let x = 0; x < 9; x++) label(svg, 50 + x * 100, 992, 'ABCDEFGHI'[x], 22);
  for (let y = 0; y < 10; y++) label(svg, 16, 58 + y * 100, String(y + 1), 18);
  return svg;
}
function position(el, x, y) {
  el.style.setProperty('--x', ((x + .5) / 9 * 100) + '%');
  el.style.setProperty('--y', ((y + .5) * 10) + '%');
}
/* Hanja pieces in the same 2.5D art as the Korean /go-chess/ board.
   Han (漢, green) and Cho (楚, red) use different characters for general and soldier. */
const PIECE_ART = { general: 'king', chariot: 'chariot', cannon: 'cannon', horse: 'horse', elephant: 'elephant', soldier: 'soldier' };
const PIECE_SYM = {
  han: { general: '漢', chariot: '車', cannon: '包', horse: '馬', elephant: '象', guard: '士', soldier: '兵' },
  cho: { general: '楚', chariot: '車', cannon: '包', horse: '馬', elephant: '象', guard: '士', soldier: '卒' }
};
function piece(a, active) {
  const [x, y, , name, kindOrEnemy, enemyKind] = a;
  const enemy = typeof kindOrEnemy === 'boolean' ? kindOrEnemy : false;
  const kind = typeof kindOrEnemy === 'boolean' ? enemyKind : kindOrEnemy;
  const side = enemy ? 'cho' : 'han';
  const symbol = (PIECE_SYM[side] || {})[kind] || '';
  const file = PIECE_ART[kind];
  const p = document.createElement('span');
  p.className = 'piece ' + side + (file ? ' art' : ' tile') + (active ? ' start' : '');
  if (file) {
    const img = document.createElement('img');
    img.src = './assets/' + side + '-' + file + '.webp';
    img.alt = '';
    img.decoding = 'async';
    p.append(img);
  } else {
    const b = document.createElement('b');
    b.textContent = symbol;
    p.append(b);
  }
  p.setAttribute('aria-label', `${name}${symbol ? ' (' + symbol + ')' : ''}`);
  p.setAttribute('role', 'img');
  position(p, x, y);
  return p;
}
function point(x, y) { return 'file ' + 'abcdefghi'[x].toUpperCase() + ', rank ' + (10 - y); }

function renderStages() {
  const box = by('stages');
  box.replaceChildren();
  const order = [];
  for (const p of puzzles) if (!order.includes(p.stage)) order.push(p.stage);
  for (const stage of order) {
    const items = puzzles.filter(p => p.stage === stage);
    const clearedCount = items.filter(p => cleared.has(p.id)).length;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stage-row';
    b.innerHTML = `<span>${stage}</span><span class="stage-count">${clearedCount}/${items.length}</span>`;
    b.setAttribute('aria-label', `Practice ${stage}, ${clearedCount} of ${items.length} cleared`);
    b.addEventListener('click', () => {
      review = null; reviewIdx = 0; renderReviewBar(); renderReviewButton();
      const target = puzzles.findIndex(p => p.stage === stage && !cleared.has(p.id));
      i = target === -1 ? puzzles.indexOf(items[0]) : target;
      draw(true);
    });
    box.append(b);
  }
  const total = by('total');
  if (total) total.textContent = `${cleared.size} of ${puzzles.length} cleared`;
  renderSummary();
  const note = by('stage-note');
  const current = puzzles[i];
  if (note && current) {
    const all = puzzles.filter(x => x.stage === current.stage);
    note.textContent = `${current.stage}: ${all.filter(x => cleared.has(x.id)).length} of ${all.length} cleared`;
  }
}

function draw(focus) {
  const p = puzzles[i];
  const share = by('puzzle-share');
  if (share) {
    share.dataset.sharePuzzle = p.id;
    share.dataset.shareText = `Can you find the winning move? ${p.name} — ${p.stage}.`;
    share.dispatchEvent(new Event('notopened:share-reset'));
  }
  done = false;
  tries = 0;
  const meta = by('solve-meta');
  if (meta) { meta.hidden = true; meta.replaceChildren(); }
  const mini = by('mini-progress');
  if (mini) mini.hidden = true;
  by('finish').hidden = true;
  by('lesson').hidden = false;
  by('continue').hidden = true;
  const hintBox = by('hint-box');
  if (hintBox) { hintBox.hidden = true; hintBox.replaceChildren(); }
  const hintBtn = by('hint-btn');
  if (hintBtn) { hintBtn.setAttribute('aria-expanded', 'false'); hintBtn.textContent = 'Show hint'; }
  renderNextRoutes(null);
  renderSummary();
  by('coach').textContent = 'Choose A, B or C on the board or below.';
  by('coach').className = 'reveal coach';
  by('count').textContent = review
    ? `Review · ${reviewIdx + 1} of ${review.length}`
    : `${p.stage} · ${i + 1} of ${puzzles.length}`;
  renderReviewBar();
  renderReviewButton();
  const clearedHere = puzzles.filter(x => x.stage === p.stage && cleared.has(x.id)).length;
  const stageTotal = puzzles.filter(x => x.stage === p.stage).length;
  by('meter').style.width = review
    ? ((reviewIdx + 1) / review.length * 100) + '%'
    : (clearedHere / stageTotal * 100) + '%';
  by('stage-note').textContent = `${p.stage}: ${clearedHere} of ${stageTotal} cleared`;
  by('lesson-title').textContent = p.name;
  by('task').textContent = p.task;
  by('note').textContent = p.note || '';
  by('note').hidden = !p.note;
  const board = by('board');
  board.replaceChildren(grid(), piece(p.actor, true), ...p.pieces.map(x => piece(x, false)));
  const buttons = by('pick-buttons');
  buttons.replaceChildren();
  p.choices.forEach((choice, j) => {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'target' + (p.pieces.some(x => x[0] === choice.x && x[1] === choice.y) ? ' occupied' : '');
    t.textContent = letters[j];
    t.setAttribute('aria-label', 'Option ' + letters[j] + ', ' + point(choice.x, choice.y));
    position(t, choice.x, choice.y);
    const below = document.createElement('button');
    below.type = 'button';
    below.className = 'button ghost';
    below.textContent = letters[j];
    below.setAttribute('aria-label', 'Choose ' + letters[j] + ', ' + point(choice.x, choice.y));
    board.append(t);
    buttons.append(below);
    t.addEventListener('click', () => attempt(j, t));
    below.addEventListener('click', () => attempt(j, t));
  });
  if (focus) by('lesson-title').focus();
  if (focus && !review) saveLast(p.id);
  renderResume();
  renderStages();
}

function attemptChip(n) {
  const suffix = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
  return n === 1
    ? '<span class="sm ok">✓ First try</span>'
    : `<span class="sm">${n}${suffix} try</span>`;
}
function escapeHtml(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function renderSolveMeta(info) {
  const box = by('solve-meta');
  if (!box) return;
  const chips = [];
  chips.push(attemptChip(tries + 1));
  if (info.usedHint) {
    chips.push('<span class="sm ok">✓ Solved</span>');
    chips.push('<span class="sm warn">Hint used · streak paused</span>');
  } else {
    if (streak >= 2) chips.push(`<span class="sm hot">🔥 ${streak} in a row</span>`);
    if (streak >= 1 && bestStreak > streak) chips.push(`<span class="sm">Best ${bestStreak}</span>`);
  }
  box.innerHTML = chips.join('');
  box.hidden = chips.length === 0;
}

function attempt(j, target) {
  if (done) return;
  const p = puzzles[i], c = p.choices[j];
  if (!c.ok) {
    tries += 1;
    missed.add(p.id);
    saveMissed();
    renderReviewButton();
    by('coach').innerHTML = `<strong class="coach-lead">Not quite — attempt ${tries + 1}.</strong> <span class="exp-lead">${escapeHtml(c.tip)}</span>`;
    by('coach').className = 'reveal coach bad';
    target.classList.add('no');
    return;
  }
  const firstTry = tries === 0;
  const tipParts = splitFirstSentence(c.tip);
  by('coach').innerHTML = '<strong class="coach-lead">Correct.</strong> '
    + '<span class="exp-lead">' + escapeHtml(tipParts.key) + '</span>'
    + (tipParts.rest ? ' ' + escapeHtml(tipParts.rest) : '');
  by('coach').className = 'reveal coach good';
  done = true;
  cleared.add(p.id);
  saveCleared();
  saveLast(p.id);
  if (missed.delete(p.id)) { saveMissed(); renderReviewButton(); }
  if (!hinted.has(p.id)) { streak += 1; bestStreak = Math.max(bestStreak, streak); saveStreak(); }
  renderSummary();
  renderSolveMeta({ firstTry, usedHint: hinted.has(p.id) });
  renderMiniProgress(p);
  for (const b of document.querySelectorAll('#board button, #pick-buttons button')) b.disabled = true;
  const board = by('board');
  board.replaceChildren(grid(),
    ...p.pieces.filter(x => x[0] !== c.x || x[1] !== c.y).map(x => piece(x, false)),
    piece([c.x, c.y, ...p.actor.slice(2)], true));
  const more = by('continue');
  more.textContent = i + 1 === puzzles.length ? 'See your progress' : 'Next puzzle';
  more.hidden = true;
  renderNextRoutes(p);
  if (review) {
    /* 복습 중에는 다음 동선 대신 복습 목록의 다음 문제로만 이어진다. */
    by('next-routes').hidden = true;
    const left = review.length - reviewIdx - 1;
    more.hidden = false;
    more.textContent = left > 0
      ? `Next missed position (${left} left)`
      : 'Finish review';
    more.focus();
  } else {
    const firstRoute = document.querySelector('#route-grid a, #route-grid button');
    if (firstRoute) firstRoute.focus();
    else { more.hidden = false; more.focus(); }
  }
  renderStages();
}

const hintButton = by('hint-btn');
if (hintButton) hintButton.addEventListener('click', () => {
  const p = puzzles[i];
  const box = by('hint-box');
  if (!p || !box) return;
  const open = box.hidden;
  box.hidden = !open;
  if (open) renderHintBox(p); else box.replaceChildren();
  hintButton.textContent = open ? 'Hide hint' : 'Show hint';
  hintButton.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) { hinted.add(p.id); streak = 0; saveStreak(); renderSummary(); }
});

/* 정답 뒤 다음 동선: 다음 문제 / 다른 단계 / 사주·운세 */
function routeTargets(p) {
  const stages = [...new Set(puzzles.map((x) => x.stage))];
  const nextSame = puzzles[i + 1] || null;
  const here = stages.indexOf(p.stage);
  const rotated = [...stages.slice(here + 1), ...stages.slice(0, here)];
  let nextStage = null;
  for (const stage of rotated) {
    const found = puzzles.find((x) => x.stage === stage && !cleared.has(x.id));
    if (found) { nextStage = found; break; }
  }
  if (!nextStage) nextStage = puzzles.find((x) => !cleared.has(x.id) && x.id !== p.id) || null;
  return { nextSame, nextStage };
}
function routeItem(label, sub, meta) {
  const el = document.createElement('a');
  el.href = '#';
  const span = document.createElement('span');
  span.className = 'route-label';
  span.textContent = label;
  if (sub) {
    const small = document.createElement('small');
    small.textContent = sub;
    span.append(small);
  }
  const m = document.createElement('span');
  m.className = 'route-meta';
  m.textContent = meta;
  el.append(span, m);
  return el;
}
function nextUnsolvedFrom(p) {
  const n = puzzles.length;
  const start = puzzles.indexOf(p);
  if (start < 0) return null;
  for (let k = 1; k <= n; k++) {
    const q = puzzles[(start + k) % n];
    if (q.id !== p.id && !cleared.has(q.id)) return q;
  }
  return null;
}
function renderNextRoutes(p) {
  const wrap = by('next-routes'), grid = by('route-grid');
  if (!wrap || !grid) return;
  grid.replaceChildren();
  if (!p) { wrap.hidden = true; return; }
  /* 2026-12-15 새벽 2차: 마지막 수를 두고 나면 남은 문제가 있어도 'See your progress'를
     늘 첫 번째 동선에 둔다 — 예전에는 남은 문제가 하나라도 있으면 끝 화면으로 갈 길이 없었다. */
  if (i + 1 >= puzzles.length) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'See your progress';
    btn.addEventListener('click', advance);
    grid.append(btn);
  }
  const { nextSame, nextStage } = routeTargets(p);
  const nextUnsolved = nextUnsolvedFrom(p);
  const remaining = puzzles.filter(x => !cleared.has(x.id)).length;
  if (nextUnsolved) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'route-primary';
    const span = document.createElement('span');
    span.className = 'route-label';
    span.textContent = 'Next unsolved position';
    const small = document.createElement('small');
    small.textContent = nextUnsolved.name;
    span.append(small);
    const meta = document.createElement('span');
    meta.className = 'route-meta';
    meta.textContent = nextUnsolved.stage + ' · ' + remaining + ' left';
    btn.append(span, meta);
    btn.addEventListener('click', () => { i = puzzles.indexOf(nextUnsolved); draw(true); });
    grid.append(btn);
  }
  if (nextSame && nextSame !== nextUnsolved) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const span = document.createElement('span');
    span.className = 'route-label';
    span.textContent = 'Next in this stage';
    const small = document.createElement('small');
    small.textContent = nextSame.name;
    span.append(small);
    const meta = document.createElement('span');
    meta.className = 'route-meta';
    meta.textContent = 'Position ' + (puzzles.indexOf(nextSame) + 1) + ' · ' + nextSame.stage;
    btn.append(span, meta);
    btn.addEventListener('click', advance);
    grid.append(btn);
  }
  if (nextStage && nextStage !== nextUnsolved) {
    const btn = routeItem('Try another level', nextStage.name, nextStage.stage);
    btn.addEventListener('click', (e) => { e.preventDefault(); i = puzzles.indexOf(nextStage); draw(true); });
    grid.append(btn);
  }
  const saju = routeItem('Saju & Fortune', 'Four Pillars chart and today’s fortune', 'Korean divination');
  saju.href = '/en/saju/';
  grid.append(saju);
  wrap.hidden = grid.children.length === 0;
}
function advance() {
  if (!done) return;
  if (review) {
    reviewIdx += 1;
    if (reviewIdx >= review.length) { endReview(); return; }
    const nextId = review[reviewIdx];
    const at = puzzles.findIndex(x => x.id === nextId);
    i = at === -1 ? 0 : at;
    draw(true);
    return;
  }
  if (++i === puzzles.length) {
    by('lesson').hidden = true;
    const fin = by('finish');
    fin.hidden = false;
    renderFinishRecap();
    by('finish-title').focus();
    try { fin.scrollIntoView({ block: 'start' }); } catch (e) { /* ignore */ }
  }
  else draw(true);
}

/* 2026-12-15 새벽 2차: 'See your progress'를 눌렀을 때 숫자 없는 마무리 문장만 보이던 것을
   지우고 단계별 진행과 배지 수를 여기서 바로 보여 준다. */
function renderFinishRecap() {
  const total = puzzles.length || 25;
  const num = by('finish-cleared');
  if (num) num.textContent = `${cleared.size} of ${total}`;
  const best = by('finish-best');
  if (best) best.textContent = String(bestStreak);
  const list = by('finish-stages');
  if (list) {
    list.replaceChildren();
    const stages = [];
    for (const p of puzzles) if (!stages.includes(p.stage)) stages.push(p.stage);
    for (const stage of stages) {
      const items = puzzles.filter(x => x.stage === stage);
      const count = items.filter(x => cleared.has(x.id)).length;
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = stage;
      const n = document.createElement('span');
      n.className = 'n';
      n.textContent = `${count}/${items.length}`;
      li.append(name, n);
      list.append(li);
    }
  }
  const note = by('finish-note');
  if (note) {
    const earned = BADGES.filter(b => cleared.size >= Math.min(b.n, total)).length;
    const left = total - cleared.size;
    note.textContent = left > 0
      ? `${left} position${left === 1 ? '' : 's'} still open — pick a stage in Your progress to fill them in. ${earned} of ${BADGES.length} badges earned.`
      : `All ${total} positions cleared — every badge is yours.`;
  }
}

/* 2026-12-11 새벽 3차: 틀린 문제만 모아 다시 풀기 */
function startReview() {
  const list = puzzles.filter(p => missed.has(p.id)).map(p => p.id);
  if (!list.length) { renderReviewButton(); return; }
  review = list;
  reviewIdx = 0;
  i = puzzles.findIndex(x => x.id === review[0]);
  draw(true);
  by('lesson').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function endReview() {
  const doneCount = review ? review.length : 0;
  review = null;
  reviewIdx = 0;
  renderReviewBar();
  renderReviewButton();
  const next = puzzles.findIndex(p => !cleared.has(p.id));
  i = next === -1 ? 0 : next;
  draw(true);
  const note = by('stage-note');
  if (note) note.textContent = missed.size
    ? `Review finished · ${doneCount} position${doneCount === 1 ? '' : 's'} revisited, ${missed.size} still saved.`
    : `Review finished · ${doneCount} position${doneCount === 1 ? '' : 's'} revisited. Nothing is left in the review list.`;
}
function exitReview() {
  review = null;
  reviewIdx = 0;
  renderReviewBar();
  renderReviewButton();
  draw(true);
}
const shareResult = by('share-result');
if (shareResult) shareResult.addEventListener('click', () => {
  const text = `I cleared ${cleared.size} of ${puzzles.length} Janggi positions on notopened — best streak ${bestStreak}.\nLearn the seven pieces and try a position:`;
  const url = 'https://notopened.com/en/janggi/';
  const status = by('share-result-status');
  const done = ok => { if (status) status.textContent = ok ? 'Copied to the clipboard.' : 'Select the address bar and copy the page link.'; };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text + '\n' + url).then(() => done(true), () => done(false));
  } else {
    done(false);
  }
});
by('continue').addEventListener('click', advance);
/* 2026-12-13 새벽 1차: 키보드로 풀기 — A/B/C(또는 1/2/3)로 답 고르기, H 힌트, N·→·Enter 다음 문제.
   입력란·버튼 안에서는 브라우저 기본 동작을 먼저 둔다(포커스된 링크의 Enter는 링크 열기). */
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
  const el = event.target;
  const tag = String((el && el.tagName) || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el && el.isContentEditable)) return;
  const key = String(event.key || '').toLowerCase();
  /* 2026-12-15 새벽 2차: 마무리 화면에서도 키보드가 멈추지 않게 — 화살표로 버튼 사이를 옮기고,
     N은 다음 한국 놀이 카드로 초점을 보낸다(예전에는 lesson이 숨겨지면 키 입력이 모두 무시됐다). */
  const finish = by('finish');
  if (finish && !finish.hidden) {
    const items = [...finish.querySelectorAll('a[href], button:not([disabled])')]
      .filter(node => !node.hidden && node.getClientRects().length);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement);
    if (key === 'arrowdown' || key === 'arrowright') {
      event.preventDefault();
      items[current < 0 ? 0 : (current + 1) % items.length].focus();
      return;
    }
    if (key === 'arrowup' || key === 'arrowleft') {
      event.preventDefault();
      items[current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length].focus();
      return;
    }
    if (key === 'n') {
      const card = finish.querySelector('.try-next-card');
      if (card) {
        event.preventDefault();
        card.focus();
        try { card.scrollIntoView({ block: 'center' }); } catch (e) { /* ignore */ }
      }
    }
    return;
  }
  const lesson = by('lesson');
  if (!lesson || lesson.hidden) return;
  const interactive = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY';
  if (!done) {
    let pos = ['a', 'b', 'c'].indexOf(key);
    if (pos < 0) pos = ['1', '2', '3'].indexOf(key);
    if (pos >= 0) {
      const board = by('board');
      const target = board ? board.querySelectorAll('button.target')[pos] : null;
      if (!target) return;
      event.preventDefault();
      attempt(pos, target);
      return;
    }
    if (key === 'h' && hintButton) {
      event.preventDefault();
      hintButton.click();
    }
    return;
  }
  if (key === 'n' || key === 'arrowright' || (key === 'enter' && !interactive)) {
    event.preventDefault();
    /* 2026-12-15 새벽 1차: 화면에 보이는 1순위 다음 동선(보통 'Next unsolved position')과
       키보드 N이 같은 곳으로 가게 한다 — 예전에는 N이 풀었던 문제로 되돌아갔다. */
    if (!review) {
      const primary = document.querySelector('#route-grid a, #route-grid button');
      if (primary) { primary.click(); return; }
    }
    advance();
  }
});
const reviewBtn = by('review-missed');
if (reviewBtn) reviewBtn.addEventListener('click', startReview);
const reviewExit = by('review-exit');
if (reviewExit) reviewExit.addEventListener('click', exitReview);
by('again').addEventListener('click', () => { review = null; reviewIdx = 0; i = 0; draw(true); });
for (const id of ['quick-start', 'quick-start-2']) {
  const quick = by(id);
  if (!quick) continue;
  quick.addEventListener('click', event => {
    if (!puzzles.length) return; // anchor fallback while positions load
    event.preventDefault();
    review = null; reviewIdx = 0;
    const first = puzzles.findIndex(p => !cleared.has(p.id));
    i = first === -1 ? 0 : first;
    draw(true);
    by('lesson').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
by('restart-stage').addEventListener('click', () => {  review = null; reviewIdx = 0;
  const stage = puzzles[i].stage;
  const first = puzzles.findIndex(p => p.stage === stage);
  i = first === -1 ? 0 : first;
  draw(true);
});
by('reset-progress').addEventListener('click', () => {
  if (!window.confirm('Clear the puzzles you have already solved on this device?')) return;
  cleared = new Set();
  saveCleared();
  missed = new Set();
  saveMissed();
  review = null;
  reviewIdx = 0;
  i = 0;
  lastId = null;
  try { localStorage.removeItem(LAST_KEY); } catch (e) { /* ignore */ }
  by('finish').hidden = true;
  draw(true);
});
/* 2026-12-13 새벽 2차: 이어서 풀기 — 저장된 마지막 위치를 열거나 이 화면에서만 숨긴다. */
const resumeBtn = by('resume-btn');
if (resumeBtn) resumeBtn.addEventListener('click', () => {
  const at = lastId ? puzzles.findIndex(p => p.id === lastId) : -1;
  if (at < 0) { by('resume-card').hidden = true; return; }
  review = null;
  reviewIdx = 0;
  i = at;
  draw(true);
  by('lesson').scrollIntoView({ block: 'start' });
});
const resumeDismissBtn = by('resume-dismiss');
if (resumeDismissBtn) resumeDismissBtn.addEventListener('click', () => {
  resumeDismissed = true;
  renderResume();
});

function showError() {
  by('load-error').hidden = false;
  by('lesson').hidden = true;
}

loadCleared();
loadStreak();
loadLast();
fetch('./puzzles.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    if (!Array.isArray(data) || !data.length) throw new Error('empty');
    puzzles = data;
    loadMissed();
    missed = new Set([...missed].filter(id => puzzles.some(p => p.id === id)));
    renderReviewButton();
    const keys = new URLSearchParams(window.location.search).getAll('puzzle');
    const sharedIndex = keys.length === 1 ? puzzles.findIndex(p => p.id === keys[0]) : -1;
    if (sharedIndex >= 0) i = sharedIndex;
    else if (cleared.size === puzzles.length) i = puzzles.length - 1;
    draw(false);
    if (sharedIndex >= 0) by('lesson').scrollIntoView({ block: 'start' });
  })
  .catch(showError);
