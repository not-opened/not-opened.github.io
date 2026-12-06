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
  if (sEl) sEl.textContent = `Streak ${streak}`;
  const bEl = by('round-best');
  if (bEl) bEl.textContent = `Best ${bestStreak}`;
  const fill = by('round-meter-fill');
  if (fill && puzzles.length) fill.style.width = Math.round((cleared.size / puzzles.length) * 100) + '%';
}
function hintFor(p) {
  const piece = p.actor && p.actor[3] ? p.actor[3] : 'piece';
  if (p.note) return 'Hint: ' + p.note;
  if (p.mode === 'escape') return `Hint: your general is in check. Find the point that takes it out of the attack — or blocks the line.`;
  if (p.mode === 'mate') return `Hint: look for the point where the ${piece} attacks the general and also covers the squares it could step to.`;
  if (p.mode === 'fork' || p.mode === 'double') return `Hint: one point can attack two enemy pieces at once. Check what the ${piece} reaches from each letter.`;
  return `Hint: trace the ${piece} one step at a time. Only one letter matches how it is allowed to move.`;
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
    share.dispatchEvent(new Event('notopened:share-reset'));
  }
  done = false;
  by('finish').hidden = true;
  by('lesson').hidden = false;
  by('continue').hidden = true;
  const hintBox = by('hint-box');
  if (hintBox) { hintBox.hidden = true; hintBox.textContent = ''; }
  const hintBtn = by('hint-btn');
  if (hintBtn) { hintBtn.setAttribute('aria-expanded', 'false'); hintBtn.textContent = 'Show hint'; }
  renderSummary();
  by('coach').textContent = 'Choose A, B or C on the board or below.';
  by('coach').className = 'reveal coach';
  by('count').textContent = `${p.stage} · ${i + 1} of ${puzzles.length}`;
  const clearedHere = puzzles.filter(x => x.stage === p.stage && cleared.has(x.id)).length;
  const stageTotal = puzzles.filter(x => x.stage === p.stage).length;
  by('meter').style.width = (clearedHere / stageTotal * 100) + '%';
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
  renderStages();
}

function attempt(j, target) {
  if (done) return;
  const p = puzzles[i], c = p.choices[j];
  by('coach').textContent = (c.ok ? 'Correct. ' : 'Try again. ') + c.tip;
  by('coach').className = 'reveal coach ' + (c.ok ? 'good' : 'bad');
  if (!c.ok) { target.classList.add('no'); return; }
  done = true;
  cleared.add(p.id);
  saveCleared();
  if (!hinted.has(p.id)) { streak += 1; bestStreak = Math.max(bestStreak, streak); saveStreak(); }
  renderSummary();
  for (const b of document.querySelectorAll('#board button, #pick-buttons button')) b.disabled = true;
  const board = by('board');
  board.replaceChildren(grid(),
    ...p.pieces.filter(x => x[0] !== c.x || x[1] !== c.y).map(x => piece(x, false)),
    piece([c.x, c.y, ...p.actor.slice(2)], true));
  const more = by('continue');
  more.textContent = i + 1 === puzzles.length ? 'See your progress' : 'Next puzzle';
  more.hidden = false;
  more.focus();
  renderStages();
}

const hintButton = by('hint-btn');
if (hintButton) hintButton.addEventListener('click', () => {
  const p = puzzles[i];
  const box = by('hint-box');
  if (!p || !box) return;
  const open = box.hidden;
  box.hidden = !open;
  box.textContent = open ? hintFor(p) : '';
  hintButton.textContent = open ? 'Hide hint' : 'Show hint';
  hintButton.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) { hinted.add(p.id); streak = 0; saveStreak(); renderSummary(); }
});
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
by('continue').addEventListener('click', () => {
  if (!done) return;
  if (++i === puzzles.length) { by('lesson').hidden = true; by('finish').hidden = false; by('finish-title').focus(); }
  else draw(true);
});
by('again').addEventListener('click', () => { i = 0; draw(true); });
for (const id of ['quick-start', 'quick-start-2']) {
  const quick = by(id);
  if (!quick) continue;
  quick.addEventListener('click', event => {
    if (!puzzles.length) return; // anchor fallback while positions load
    event.preventDefault();
    const first = puzzles.findIndex(p => !cleared.has(p.id));
    i = first === -1 ? 0 : first;
    draw(true);
    by('lesson').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
by('restart-stage').addEventListener('click', () => {
  const stage = puzzles[i].stage;
  const first = puzzles.findIndex(p => p.stage === stage);
  i = first === -1 ? 0 : first;
  draw(true);
});
by('reset-progress').addEventListener('click', () => {
  if (!window.confirm('Clear the puzzles you have already solved on this device?')) return;
  cleared = new Set();
  saveCleared();
  i = 0;
  by('finish').hidden = true;
  draw(true);
});

function showError() {
  by('load-error').hidden = false;
  by('lesson').hidden = true;
}

loadCleared();
loadStreak();
fetch('./puzzles.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    if (!Array.isArray(data) || !data.length) throw new Error('empty');
    puzzles = data;
    const keys = new URLSearchParams(window.location.search).getAll('puzzle');
    const sharedIndex = keys.length === 1 ? puzzles.findIndex(p => p.id === keys[0]) : -1;
    if (sharedIndex >= 0) i = sharedIndex;
    else if (cleared.size === puzzles.length) i = puzzles.length - 1;
    draw(false);
    if (sharedIndex >= 0) by('lesson').scrollIntoView({ block: 'start' });
  })
  .catch(showError);
