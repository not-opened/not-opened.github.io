'use strict';
/* English saju calculator.
   The day cycle, the month table and the luck formula mirror the Korean
   fortune page so the same birth date gives the same result on both sites.
   Everything is computed locally; only a tab name ever goes into a share link. */
(function () {
  const STEMS = [
    ['甲', 'Gap', 'Wood'], ['乙', 'Eul', 'Wood'], ['丙', 'Byeong', 'Fire'], ['丁', 'Jeong', 'Fire'],
    ['戊', 'Mu', 'Earth'], ['己', 'Gi', 'Earth'], ['庚', 'Gyeong', 'Metal'], ['辛', 'Sin', 'Metal'],
    ['壬', 'Im', 'Water'], ['癸', 'Gye', 'Water']
  ];
  const BRANCHES = [
    ['子', 'Rat', 'Water'], ['丑', 'Ox', 'Earth'], ['寅', 'Tiger', 'Wood'], ['卯', 'Rabbit', 'Wood'],
    ['辰', 'Dragon', 'Earth'], ['巳', 'Snake', 'Fire'], ['午', 'Horse', 'Fire'], ['未', 'Goat', 'Earth'],
    ['申', 'Monkey', 'Metal'], ['酉', 'Rooster', 'Metal'], ['戌', 'Dog', 'Earth'], ['亥', 'Pig', 'Water']
  ];
  const MONTH_FIRST_STEM = [2, 4, 6, 8, 0, 2, 4, 6, 8, 0];
  const ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  const GEN = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
  const KE = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };
  const ELEMENT_ADVICE = {
    Wood: { color: 'green and mint', number: '3 and 8', habit: 'a short walk after lunch' },
    Fire: { color: 'coral and burgundy', number: '2 and 7', habit: 'one message you have been putting off' },
    Earth: { color: 'beige and mustard', number: '5 and 0', habit: 'ten minutes of tidying one surface' },
    Metal: { color: 'silver and white', number: '4 and 9', habit: 'a list of three things, not ten' },
    Water: { color: 'navy and pale blue', number: '1 and 6', habit: 'a glass of water and five quiet minutes' }
  };
  const DAY_LINE = {
    Wood: 'A day for beginnings: choose one thing and start it before the afternoon.',
    Fire: 'A day for words: say the short version out loud, then let it settle.',
    Earth: 'A day for steadying: finish something open instead of adding more.',
    Metal: 'A day for cutting: pick three things and let the rest wait.',
    Water: 'A day for listening: hold the decision until later in the day.'
  };
  const HOURS = [
    ['-1', 'I do not know the hour'], ['0', 'Rat 23:30–01:30'], ['1', 'Ox 01:30–03:30'], ['2', 'Tiger 03:30–05:30'],
    ['3', 'Rabbit 05:30–07:30'], ['4', 'Dragon 07:30–09:30'], ['5', 'Snake 09:30–11:30'], ['6', 'Horse 11:30–13:30'],
    ['7', 'Goat 13:30–15:30'], ['8', 'Monkey 15:30–17:30'], ['9', 'Rooster 17:30–19:30'], ['10', 'Dog 19:30–21:30'],
    ['11', 'Pig 21:30–23:30']
  ];
  const form = document.getElementById('saju-form');
  if (!form) return;
  const birthInput = document.getElementById('sa-birth');
  const hourSelect = document.getElementById('sa-hour');
  const result = document.getElementById('sa-result');
  const status = document.getElementById('sa-status');
  const shareButton = document.getElementById('sa-share');
  const today = new Date();

  for (const [value, label] of HOURS) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    hourSelect.append(option);
  }
  birthInput.max = isoDate(today);

  function isoDate(date) {
    const y = date.getFullYear(), m = String(date.getMonth() + 1).padStart(2, '0'), d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  function kstToday() {
    // The reader is in Korea; use the KST calendar day for “today”.
    const now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 9 * 3600000);
  }
  function dayIndex(y, m, d) {
    const delta = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 1)) / 86400000);
    return ((10 + delta) % 60 + 60) % 60;
  }
  function pillarsFor(dateStr, hourIdx) {
    const parts = String(dateStr || '').split('-').map(Number);
    const [y, m, d] = parts;
    if (!y || !m || !d) return null;
    const adjYear = (m < 2 || (m === 2 && d < 4)) ? y - 1 : y;
    const yStem = ((adjYear - 4) % 10 + 10) % 10;
    const yBranch = ((adjYear - 4) % 12 + 12) % 12;
    const solarMonth = d >= 5 ? (m - 2 + 12) % 12 : (m - 3 + 12) % 12;
    const mBranch = (2 + solarMonth) % 12;
    const mStem = (MONTH_FIRST_STEM[yStem] + solarMonth) % 10;
    const idx60 = dayIndex(y, m, d);
    const dStem = idx60 % 10;
    const dBranch = idx60 % 12;
    const out = [
      { label: 'Year', s: yStem, b: yBranch },
      { label: 'Month', s: mStem, b: mBranch },
      { label: 'Day', s: dStem, b: dBranch }
    ];
    const hour = Number(hourIdx);
    if (Number.isInteger(hour) && hour >= 0 && hour <= 11) {
      out.push({ label: 'Hour', s: ((dStem % 5) * 2 + hour) % 10, b: hour % 12 });
    }
    return { pillars: out, idx60, hourKnown: out.length === 4 };
  }
  function counts(pillars) {
    const c = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    for (const p of pillars) {
      c[STEMS[p.s][2]] += 1;
      c[BRANCHES[p.b][2]] += 1;
    }
    return c;
  }
  function affinity(dayEl, targetEl) {
    if (dayEl === targetEl || GEN[dayEl] === targetEl) return 3;
    if (GEN[targetEl] === dayEl) return 2;
    return (KE[dayEl] === targetEl || KE[targetEl] === dayEl) ? 0 : 1;
  }
  function hash(text) {
    let state = 2166136261;
    for (const ch of String(text)) state = Math.imul(state ^ ch.charCodeAt(0), 16777619) >>> 0;
    return state;
  }
  function scoreFor(dateKey, stem, branch, userDayStem, fillEl) {
    const dayEl = STEMS[stem][2];
    const idx60 = dayIndex(...dateKey.split('-').map(Number));
    const fillBonus = affinity(dayEl, fillEl) * 2;
    const selfBonus = affinity(dayEl, STEMS[userDayStem][2]);
    const cycle = idx60 % 4;
    const noise = hash(`notopened-lucky:${dateKey}:${userDayStem}`) % 33;
    return 55 + ((fillBonus + selfBonus + cycle + noise) % 44);
  }
  function dayInfo(offsetDays) {
    const base = kstToday();
    const target = new Date(Date.UTC(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays));
    const key = isoDate(new Date(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate()));
    const idx60 = dayIndex(target.getUTCFullYear(), target.getUTCMonth() + 1, target.getUTCDate());
    const stem = idx60 % 10, branch = idx60 % 12;
    return { key, idx60, stem, branch, label: new Date(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate()) };
  }
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function labelOf(date) { return `${MONTHS[date.getMonth()]} ${date.getDate()}`; }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function render(chart) {
    const todayInfo = dayInfo(0);
    const userDayStem = chart.pillars[2].s;
    const balance = counts(chart.pillars);
    const sorted = ELEMENTS.slice().sort((a, b) => balance[b] - balance[a]);
    const strong = sorted[0], weak = sorted[sorted.length - 1];
    const totalChars = chart.pillars.length * 2;
    const advice = ELEMENT_ADVICE[weak];

    result.replaceChildren();
    result.hidden = false;

    const head = el('p', 'saju-result-head');
    head.textContent = chart.hourKnown
      ? 'Four pillars, eight characters — calculated in this browser.'
      : 'Three pillars, six characters — add a birth hour for the fourth.';
    result.append(head);

    const table = el('table', 'saju-chart saju-chart-live');
    const caption = el('caption', '', 'Your chart');
    table.append(caption);
    const thead = el('thead');
    const headRow = el('tr');
    headRow.append(el('td'));
    for (const p of chart.pillars) headRow.append(el('th', '', p.label));
    thead.append(headRow);
    table.append(thead);
    const tbody = el('tbody');
    const stemRow = el('tr');
    stemRow.append(el('th', '', 'Stem'));
    const branchRow = el('tr');
    branchRow.append(el('th', '', 'Branch'));
    for (const p of chart.pillars) {
      const sCell = el('td', p.label === 'Day' ? 'saju-highlight' : '');
      sCell.append(el('span', 'sa-hanja', STEMS[p.s][0]));
      sCell.append(el('small', '', `${STEMS[p.s][2]}`));
      stemRow.append(sCell);
      const bCell = el('td');
      bCell.append(el('span', 'sa-hanja', BRANCHES[p.b][0]));
      bCell.append(el('small', '', BRANCHES[p.b][1]));
      branchRow.append(bCell);
    }
    tbody.append(stemRow, branchRow);
    table.append(tbody);
    result.append(table);

    const dayMaster = el('p', 'saju-takeaway');
    dayMaster.textContent = `Day master: ${STEMS[chart.pillars[2].s][0]} ${STEMS[chart.pillars[2].s][1]}, a ${STEMS[chart.pillars[2].s][2]} stem. Many readers start here, then read the other seven characters against it.`;
    result.append(dayMaster);

    const balanceBox = el('div', 'sa-balance');
    balanceBox.append(el('h3', '', 'Five-element balance'));
    for (const element of ELEMENTS) {
      const row = el('div', 'sa-bar-row');
      row.append(el('span', 'sa-bar-label', element));
      const track = el('div', 'sa-bar');
      const fill = el('span', 'sa-bar-fill sa-' + element.toLowerCase());
      fill.style.width = Math.round(balance[element] / totalChars * 100) + '%';
      track.append(fill);
      row.append(track);
      row.append(el('span', 'sa-bar-count', String(balance[element])));
      balanceBox.append(row);
    }
    balanceBox.append(el('p', 'saju-muted', `Strongest: ${strong}. Thinnest: ${weak}. A chart is not a score; the counts only say which element has more room to speak.`));
    result.append(balanceBox);

    const daily = el('div', 'sa-daily');
    daily.append(el('h3', '', `Today, ${labelOf(todayInfo.label)} (${WEEKDAYS[todayInfo.label.getDay()]})`));
    const todayPillar = el('p', 'sa-today');
    todayPillar.append(el('span', 'sa-hanja sa-today-hanja', `${STEMS[todayInfo.stem][0]}${BRANCHES[todayInfo.branch][0]}`));
    todayPillar.append(document.createTextNode(` ${STEMS[todayInfo.stem][1]}-${BRANCHES[todayInfo.branch][1]} — day ${todayInfo.idx60 + 1} of the 60-day cycle, a ${STEMS[todayInfo.stem][2]} day.`));
    daily.append(todayPillar);
    daily.append(el('p', '', DAY_LINE[STEMS[todayInfo.stem][2]]));

    const scoreToday = scoreFor(todayInfo.key, todayInfo.stem, todayInfo.branch, userDayStem, weak);
    const weekDays = [];
    for (let k = 1; k <= 6; k++) {
      const info = dayInfo(k);
      weekDays.push({ info, score: scoreFor(info.key, info.stem, info.branch, userDayStem, weak) });
    }
    const weekAvg = Math.round((scoreToday + weekDays.reduce((sum, d) => sum + d.score, 0)) / 7);
    const best = weekDays.slice().sort((a, b) => b.score - a.score)[0];
    const nextDays = [];
    for (let k = 7; k <= 13; k++) {
      const info = dayInfo(k);
      nextDays.push(scoreFor(info.key, info.stem, info.branch, userDayStem, weak));
    }
    const nextAvg = Math.round(nextDays.reduce((a, b) => a + b, 0) / nextDays.length);

    const grid = el('div', 'sa-scores');
    for (const [label, value, note] of [
      ['Today', scoreToday, `${STEMS[todayInfo.stem][2]} day · thinning ${weak}`],
      ['This week', weekAvg, `best: ${labelOf(best.info.label)} (${best.score})`],
      ['Next week', nextAvg, 'seven days from today']
    ]) {
      const cell = el('div', 'sa-score-card');
      cell.append(el('span', 'sa-score-label', label));
      cell.append(el('strong', 'sa-score-value', String(value)));
      const bar = el('div', 'sa-score-bar');
      const fill = el('span');
      fill.style.width = value + '%';
      bar.append(fill);
      cell.append(bar);
      cell.append(el('small', '', note));
      grid.append(cell);
    }
    daily.append(grid);
    const adj = el('p', 'sa-advice');
    adj.textContent = `This week, the chart is short on ${weak}. The traditional ways to top it up are ${advice.color}, the number ${advice.number}, and ${advice.habit}. Treat the score as a game with a calendar, not a forecast.`;
    daily.append(adj);
    result.append(daily);

    const foot = el('p', 'saju-muted sa-privacy');
    foot.textContent = 'Your date is kept in this browser only, so it is here when you come back. The share button copies a link with the tab name and nothing else — no date, no hour, no name.';
    result.append(foot);
    status.textContent = '';
    shareButton.hidden = false;
  }

  function readForm() {
    const value = birthInput.value;
    if (!value) {
      status.textContent = 'Choose a birth date first.';
      return null;
    }
    const year = Number(value.slice(0, 4));
    if (year < 1900 || new Date(value) > new Date()) {
      status.textContent = 'Use a date between 1900 and today.';
      return null;
    }
    return value;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = readForm();
    if (!value) return;
    const chart = pillarsFor(value, hourSelect.value);
    if (!chart) return;
    try {
      localStorage.setItem('notopened-en-saju', JSON.stringify({ d: value, h: hourSelect.value }));
    } catch (e) { /* storage may be off; the chart still renders */ }
    render(chart);
    result.scrollIntoView({ block: 'nearest' });
  });

  const example = document.getElementById('sa-example');
  if (example) example.addEventListener('click', () => {
    birthInput.value = '1995-05-15';
    hourSelect.value = '6';
    const chart = pillarsFor(birthInput.value, hourSelect.value);
    render(chart);
    status.textContent = 'Sample date loaded. The chart is computed the same way as for any other date.';
  });

  if (shareButton) shareButton.addEventListener('click', async () => {
    const url = location.origin + '/en/saju/?tab=saju#calculator';
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copied. It carries the tab name only — no birth date.';
    } catch (e) {
      status.textContent = url;
    }
  });

  try {
    const saved = JSON.parse(localStorage.getItem('notopened-en-saju') || 'null');
    if (saved && saved.d) {
      birthInput.value = saved.d;
      if (saved.h !== undefined) hourSelect.value = saved.h;
      const chart = pillarsFor(saved.d, hourSelect.value);
      if (chart) {
        render(chart);
        status.textContent = 'Showing the last chart saved in this browser.';
      }
    }
  } catch (e) { /* ignore */ }
})();
