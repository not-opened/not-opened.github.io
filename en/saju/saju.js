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
    Earth: { color: 'beige and mustard', number: '5 and 10', habit: 'ten minutes of tidying one surface' },
    Metal: { color: 'silver and white', number: '4 and 9', habit: 'a list of three things, not ten' },
    Water: { color: 'navy and pale blue', number: '1 and 6', habit: 'a glass of water and five quiet minutes' }
  };
  const ELEMENT_META = {
    Wood: { hanja: '木', color: '#3d795c' },
    Fire: { hanja: '火', color: '#b6543b' },
    Earth: { hanja: '土', color: '#a98b3e' },
    Metal: { hanja: '金', color: '#7c8492' },
    Water: { hanja: '水', color: '#3a6285' }
  };
  // Day Master notes are written for one stem each: three keywords, one line,
  // and the traditional “lucky” pair the Korean page also uses as a light touch.
  const DAY_MASTER = {
    Gap: {
      keywords: ['pioneer', 'steady growth', 'straight talk'],
      line: 'Yang Wood is the tall tree: visible, upright, and slower to bend than people expect.',
      luckyColor: { name: 'Forest green', hex: '#2f6b4f' },
      luckyItem: 'a wooden pencil you actually use',
      strength: 'starting things and keeping them alive after the first week',
      watch: 'digging in when a small turn would help'
    },
    Eul: {
      keywords: ['flexible', 'patient', 'quietly persuasive'],
      line: 'Yin Wood is the climbing plant: it finds the light without breaking the wall.',
      luckyColor: { name: 'Mint green', hex: '#7fc4a4' },
      luckyItem: 'a small potted plant on your desk',
      strength: 'adapting without losing the thread',
      watch: 'saying yes while you are still deciding'
    },
    Byeong: {
      keywords: ['open', 'warm', 'hard to miss'],
      line: 'Yang Fire is the sun: it lights the whole room and does not ask to be thanked.',
      luckyColor: { name: 'Coral', hex: '#e2674b' },
      luckyItem: 'a bright scarf or a bold notebook',
      strength: 'giving a group its energy and its direction',
      watch: 'burning hot for a week and then needing a month off'
    },
    Jeong: {
      keywords: ['attentive', 'focused', 'discerning'],
      line: 'Yin Fire is the candle: a small light placed exactly where it is needed.',
      luckyColor: { name: 'Burgundy', hex: '#8c2f39' },
      luckyItem: 'a candle you light at dinner',
      strength: 'noticing the one detail everyone else walked past',
      watch: 'keeping a small worry lit long after it is useful'
    },
    Mu: {
      keywords: ['reliable', 'grounded', 'hard to budge'],
      line: 'Yang Earth is the mountain: people build on it because it stays put.',
      luckyColor: { name: 'Mustard', hex: '#c9a227' },
      luckyItem: 'a sturdy canvas tote',
      strength: 'being the person others can plan around',
      watch: 'carrying a weight that should have been shared'
    },
    Gi: {
      keywords: ['nurturing', 'adaptable', 'detail-keeping'],
      line: 'Yin Earth is the garden bed: it holds what is planted and makes room for it.',
      luckyColor: { name: 'Beige', hex: '#cbb89d' },
      luckyItem: 'a notebook with a cloth cover',
      strength: 'making a place feel organised and calm',
      watch: 'looking after everyone before asking what you need'
    },
    Gyeong: {
      keywords: ['decisive', 'fair', 'built for the hard call'],
      line: 'Yang Metal is the axe: it is not cruel, it is simply finished deciding.',
      luckyColor: { name: 'Silver', hex: '#a7adb5' },
      luckyItem: 'a good pen with some weight to it',
      strength: 'cutting a messy problem down to the real one',
      watch: 'being right in a tone that costs more than it earns'
    },
    Sin: {
      keywords: ['precise', 'polished', 'quality-sensitive'],
      line: 'Yin Metal is the jewel: small, exact, and easy to recognise at a glance.',
      luckyColor: { name: 'Ivory', hex: '#f2efe4' },
      luckyItem: 'a small pair of scissors or tweezers',
      strength: 'finishing things to a standard other people notice',
      watch: 'waiting for perfect before letting anyone see it'
    },
    Im: {
      keywords: ['big-picture', 'mobile', 'think in motion'],
      line: 'Yang Water is the river: it does not argue with the rock, it goes around it and arrives.',
      luckyColor: { name: 'Navy', hex: '#23395b' },
      luckyItem: 'a refillable water bottle',
      strength: 'seeing where a plan is heading before the meeting starts',
      watch: 'changing course so often that nobody else can book a date'
    },
    Gye: {
      keywords: ['observant', 'soft-spoken', 'perceptive'],
      line: 'Yin Water is the rain: quiet enough that people forget to be careful around it.',
      luckyColor: { name: 'Pale blue', hex: '#9ec5e5' },
      luckyItem: 'a warm cup of tea at the same time each day',
      strength: 'reading a room without being told anything',
      watch: 'absorbing a mood that was never yours to carry'
    }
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

  function percent(part, whole) {
    return whole ? Math.round((part / whole) * 100) : 0;
  }

  /* A small five-axis radar drawn inline: no library, no request, no data. */
  function radarSvg(balance, totalChars) {
    const cx = 100, cy = 100, R = 62;
    const maxCount = Math.max(...ELEMENTS.map(e => balance[e]), 1);
    const angle = i => (-90 + i * 72) * Math.PI / 180;
    const point = (i, r) => [cx + Math.cos(angle(i)) * r, cy + Math.sin(angle(i)) * r];
    const fmt = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    const rings = [0.25, 0.5, 0.75, 1].map(k =>
      `<polygon points="${ELEMENTS.map((_, i) => fmt(point(i, R * k))).join(' ')}" fill="none" stroke="#dde3d2" stroke-width="1"/>`
    ).join('');
    const axes = ELEMENTS.map((_, i) => {
      const [x, y] = point(i, R);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#dde3d2" stroke-width="1"/>`;
    }).join('');
    const shape = ELEMENTS.map((e, i) => fmt(point(i, R * (0.12 + 0.88 * (balance[e] / maxCount))))).join(' ');
    const dots = ELEMENTS.map((e, i) => {
      const [x, y] = point(i, R * (0.12 + 0.88 * (balance[e] / maxCount)));
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${ELEMENT_META[e].color}"/>`;
    }).join('');
    const labels = ELEMENTS.map((e, i) => {
      const [x, y] = point(i, R + 18);
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#4a6156">${e}</text>`;
    }).join('');
    return `<svg class="sa-radar" viewBox="0 0 200 200" role="img" aria-label="Five-element balance: ${ELEMENTS.map(e => `${e} ${balance[e]} of ${totalChars}`).join(', ')}">${rings}${axes}<polygon points="${shape}" fill="rgba(61,121,92,0.22)" stroke="#3d795c" stroke-width="2" stroke-linejoin="round"/>${dots}${labels}</svg>`;
  }

  /* At-a-glance card: the chart's shape, its keywords, and three practices
     for today. All of it is derived from the same eight characters the table
     above already shows, so nothing new is claimed about the reader. */
  function summaryCard(chart, balance) {
    const totalChars = chart.pillars.length * 2;
    const sorted = ELEMENTS.slice().sort((a, b) => balance[b] - balance[a]);
    const strong = sorted[0], thin = sorted[sorted.length - 1];
    const stem = STEMS[chart.pillars[2].s];
    const info = DAY_MASTER[stem[1]];
    const advice = ELEMENT_ADVICE[thin];
    const box = el('section', 'sa-summary');
    box.setAttribute('aria-label', 'Your chart at a glance');
    const elements = ELEMENTS.map((element) => {
      const count = balance[element];
      const cls = ['sa-sum-el'];
      if (element === strong) cls.push('is-strong');
      if (element === thin) cls.push('is-thin');
      return `<span class="${cls.join(' ')}" style="--el:${ELEMENT_META[element].color}">`
        + `<i aria-hidden="true">${ELEMENT_META[element].hanja}</i>`
        + `<b>${element}</b><small>${count}/${totalChars}</small></span>`;
    }).join('');
    const keywords = [...info.keywords, `${strong.toLowerCase()}-forward`, `needs ${thin.toLowerCase()}`]
      .map((k) => `<span>${k}</span>`).join('');
    box.innerHTML = `<p class="sa-sum-kicker">Your chart at a glance</p>`
      + `<p class="sa-sum-headline">${/^[AEIOU]/i.test(strong) ? 'An' : 'A'} <strong>${strong}-leaning</strong> chart with the least <strong>${thin}</strong>.</p>`
      + `<div class="sa-sum-elements" aria-label="Element counts out of ${totalChars} characters">${elements}</div>`
      + `<div class="sa-sum-keywords" aria-label="Keywords">${keywords}</div>`
      + `<div class="sa-sum-practice"><h4>Three small things for today</h4><ul>`
      + `<li><b>Colour</b> reach for ${advice.color}.</li>`
      + `<li><b>Number</b> the tradition pairs ${thin} with ${advice.number}.</li>`
      + `<li><b>One habit</b> ${advice.habit}.</li></ul>`
      + `<p class="saju-muted">A light suggestion from the element that is thinnest here — not a forecast, and nothing is sent anywhere.</p></div>`;
    return box;
  }

  function dayMasterCard(chart) {
    const stem = STEMS[chart.pillars[2].s];
    const info = DAY_MASTER[stem[1]];
    const balance = counts(chart.pillars);
    const sorted = ELEMENTS.slice().sort((a, b) => balance[b] - balance[a]);
    const strong = sorted[0], thin = sorted[sorted.length - 1];
    const box = el('section', 'sa-daymaster');
    box.innerHTML = `<div class="sa-dm-head">
        <span class="sa-dm-hanja" aria-hidden="true">${stem[0]}</span>
        <div><p class="sa-dm-kicker">Your Day Master</p><h3 class="sa-dm-title">${stem[1]} ${stem[2]}</h3></div>
      </div>
      <div class="sa-dm-tags">${info.keywords.map(k => `<span>${k}</span>`).join('')}</div>
      <p class="sa-dm-line">${info.line}</p>
      <div class="sa-dm-lucky">
        <div class="sa-lucky"><span class="sa-lucky-label">Lucky colour</span><span class="sa-lucky-value"><i class="sa-swatch" style="background:${info.luckyColor.hex}" aria-hidden="true"></i>${info.luckyColor.name}</span></div>
        <div class="sa-lucky"><span class="sa-lucky-label">Lucky item</span><span class="sa-lucky-value">${info.luckyItem}</span></div>
      </div>
      <div class="sa-dm-two">
        <p><strong>At your best</strong>${info.strength}.</p>
        <p><strong>Watch for</strong>${info.watch}.</p>
      </div>
      <p class="sa-dm-foot">This is the traditional reading of one stem, not a personality test. The other seven characters sit around it: this chart leans on <strong>${strong}</strong> and has the least <strong>${thin}</strong>.</p>`;
    return box;
  }

  /* 2026-12-10 2차: 균형/보완 팁 — 얇은 오행을 '부족'이 아니라 '채울 자리'로 읽도록 색 대비와 문장을 정리 */
  function thinCallout(thin, strong, advice, totalChars, thinCount) {
    const meta = ELEMENT_META[thin];
    return `<section class="sa-thin" style="--thin:${meta.color}" aria-label="Balancing the thin element">`
      + `<p class="sa-thin-kicker">Where the chart is thin · ${thin}</p>`
      + `<p class="sa-thin-lede"><strong>${thin}</strong> appears in ${thinCount} of ${totalChars} characters, fewer than <strong>${strong}</strong>. A lean element is read as where to put attention, not as something missing.</p>`
      + `<div class="sa-thin-grid">`
      + `<div class="sa-thin-item"><span>Colour</span><strong>${advice.color}</strong></div>`
      + `<div class="sa-thin-item"><span>Number</span><strong>${advice.number}</strong></div>`
      + `<div class="sa-thin-item is-wide"><span>One small habit</span><strong>${advice.habit}</strong></div>`
      + `</div>`
      + `<p class="saju-muted">Pick one of the three, not all of them — the tradition treats balance as a direction, not a checklist.</p>`
      + `</section>`;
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
    result.append(summaryCard(chart, balance));
    result.append(dayMasterCard(chart));

    const balanceBox = el('div', 'sa-balance');
    const barRows = ELEMENTS.map((element) => {
      const pct = percent(balance[element], totalChars);
      return `<div class="sa-bar-row"><span class="sa-bar-label"><i class="sa-dot" style="background:${ELEMENT_META[element].color}" aria-hidden="true"></i>${element}</span>`
        + `<span class="sa-bar"><span class="sa-bar-fill sa-${element.toLowerCase()}" style="width:${pct}%"></span></span>`
        + `<span class="sa-bar-count">${balance[element]} · ${pct}%</span></div>`;
    }).join('');
    balanceBox.innerHTML = `<h3>Five-element balance</h3>`
      + `<div class="sa-balance-grid"><div class="sa-radar-wrap">${radarSvg(balance, totalChars)}</div>`
      + `<div class="sa-bars">${barRows}</div></div>`
      + `<p class="saju-muted">Strongest: ${strong}. Thinnest: ${weak}. A chart is not a score; the counts only say which element has more room to speak.</p>`
      + thinCallout(weak, strong, advice, totalChars, balance[weak]);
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

    /* 2026-12-11 새벽 3차: 오늘 카드 하나에 이어, 앞으로 엿새를 날짜별로 한 줄에 보여 준다.
       같은 달력 놀이(60일 주기)를 쓰는 값이라 새로 저장하는 정보는 없다. */
    const grid = el('div', 'sa-scores is-single');
    const todayCell = el('div', 'sa-score-card');
    todayCell.append(el('span', 'sa-score-label', 'Today'));
    todayCell.append(el('strong', 'sa-score-value', String(scoreToday)));
    const bar = el('div', 'sa-score-bar');
    const fill = el('span');
    fill.style.width = scoreToday + '%';
    bar.append(fill);
    todayCell.append(bar);
    todayCell.append(el('small', '', `${STEMS[todayInfo.stem][2]} day · thinning ${weak}`));
    grid.append(todayCell);
    daily.append(grid);

    const weekBox = el('div', 'sa-week');
    weekBox.append(el('p', 'sa-week-title', 'Next six days'));
    const strip = el('div', 'sa-week-grid');
    strip.setAttribute('role', 'list');
    const bestKey = best.info.key;
    for (const d of weekDays) {
      const dow = WEEKDAYS[d.info.label.getDay()].slice(0, 3);
      const element = STEMS[d.info.stem][2];
      const cell = el('div', 'sa-week-day' + (d.info.key === bestKey ? ' is-best' : ''));
      cell.setAttribute('role', 'listitem');
      cell.setAttribute('aria-label', `${WEEKDAYS[d.info.label.getDay()]} ${labelOf(d.info.label)}: ${element} day, ${d.score}`);
      if (d.info.key === bestKey) cell.title = `Best day this week: ${labelOf(d.info.label)} (${d.score})`;
      cell.append(el('span', 'sa-week-dow', dow));
      cell.append(el('span', 'sa-week-date', String(d.info.label.getDate())));
      const dot = el('span', 'sa-week-el');
      dot.style.background = ELEMENT_META[element].color;
      cell.append(dot);
      cell.append(el('span', 'sa-week-score', String(d.score)));
      strip.append(cell);
    }
    weekBox.append(strip);
    weekBox.append(el('p', 'sa-week-sum', `This week averages ${weekAvg} · best ${labelOf(best.info.label)} (${best.score}) · next week ${nextAvg}.`));
    daily.append(weekBox);
    const adj = el('p', 'sa-advice');
    adj.textContent = `This week, the chart is short on ${weak}. The traditional ways to top it up are ${advice.color}, the number ${advice.number}, and ${advice.habit}. Treat the score as a game with a calendar, not a forecast.`;
    daily.append(adj);
    result.append(daily);

    const foot = el('p', 'saju-muted sa-privacy');
    foot.textContent = '🔒 Your date is kept in this browser only (localStorage), so it is here when you come back, and it is never put in the page address. “Share my type” copies a link with your day master and two elements — no date, no hour, no name.';
    result.append(foot);

    const shareAgain = el('button', 'button sa-share-bottom', 'Share my type');
    shareAgain.type = 'button';
    shareAgain.addEventListener('click', shareType);
    const copyReading = el('button', 'button ghost sa-copy-bottom', '📋 Copy this reading');
    copyReading.type = 'button';
    copyReading.addEventListener('click', () => copyReadingText(copyReading, chart, balance, strong, weak, advice, scoreToday));
    const nextStrip = el('nav', 'sa-result-next');
    nextStrip.setAttribute('aria-label', 'Next on this site');
    nextStrip.innerHTML = '<a class="sa-next-card" href="/en/ask/?topic=saju"><strong>💬 Ask about this chart</strong><span>Send one question about your reading — a free reply comes by email.</span></a>'
      + '<a class="sa-next-card" href="/en/dreams/"><strong>🌙 What a dream means</strong><span>Look up a dream you remember in the guide, then see what it is taken to suggest.</span></a>'
      + '<a class="sa-next-card" href="/en/mbti/"><strong>💞 MBTI chemistry</strong><span>Pick two type codes and get a score, two cards and a few openers.</span></a>'
      + '<p class="sa-next-more"><a href="/en/janggi/">One janggi move →</a> <span aria-hidden="true">·</span> <a href="/en/daily/">Five Korea questions today →</a></p>';
    const actions = el('div', 'sa-result-actions');
    const saveCard = el('button', 'button sa-save-card', '🖼️ Save result card (PNG)');
    saveCard.type = 'button';
    saveCard.addEventListener('click', () => saveResultCard(saveCard, chart, balance, strong, weak, advice));
    actions.append(saveCard, shareAgain, copyReading, nextStrip);
    result.append(actions);

    /* 2026-12-11 새벽 6차: 결과 하단 맞춤 질문 칩 — 국문 /fortune/ 사주 결과와 같은 흐름.
       주소에는 주제 이름만 넘기고 생년월일·출생시간·이름은 담지 않는다. */
    const ask = el('div', 'sa-ask-chips');
    const askLabel = el('p', 'sa-ask-label', 'More about this chart — pick a question to start');
    askLabel.id = 'sa-ask-label';
    const askRow = el('div', 'sa-ask-row');
    askRow.setAttribute('role', 'group');
    askRow.setAttribute('aria-labelledby', 'sa-ask-label');
    /* 2026-12-15 새벽 5차: 칩을 이 사주에 맞춘다 — 부족한 오행·강한 오행의 이름을 그대로 쓰고,
       두 번째(강한 오행) 질문은 ?el=strong 역할 이름만 주소에 담는다. 오행 이름은 이 브라우저의
       sessionStorage로만 넘겨 /en/ask/가 질문을 그 오행으로 채운다(주소에는 날짜·시간·오행 모두 없음). */
    const chipDefs = [
      ['saju', '🔮 Ask about my chart', ''],
      ['career', '💼 Career & timing', ''],
      ['element', '🌱 Thin on ' + weak, ''],
      ['element', '⚖️ Strong ' + strong, '&el=strong', strong === weak],
      ['love', '💞 Love & relationships', ''],
      ['dream', '🌙 Dream meaning', '']
    ];
    for (const [topic, label, extra, hide] of chipDefs) {
      if (hide) continue;
      const a = el('a', 'sa-ask-chip', label);
      a.href = '/en/ask/?topic=' + topic + (extra || '');
      a.setAttribute('data-ask-topic', topic);
      if (extra) a.setAttribute('data-ask-el', 'strong');
      askRow.append(a);
    }
    try { sessionStorage.setItem('notopened.ask.saju', JSON.stringify({ weak, strong })); } catch (e) { /* storage blocked: keep the generic draft */ }
    const askNote = el('p', 'sa-ask-note', 'Free, one AI-written reply by email. Only the topic travels in the link — never your date or hour.');
    ask.append(askLabel, askRow, askNote);
    result.append(ask);
    status.textContent = '';
    shareButton.hidden = false;
  }

  /* 결과 텍스트 복사 — 생년월일·출생시간은 문장에 넣지 않는다(오행 개수·일간·팁만). */
  async function copyReadingText(btn, chart, balance, strong, weak, advice, scoreToday) {
    const stem = STEMS[chart.pillars[2].s];
    const totalChars = chart.pillars.length * 2;
    const strongCount = balance[strong], weakCount = balance[weak];
    const lines = [
      `My saju chart — ${totalChars} characters in ${chart.pillars.length} pillars`,
      `Day master: ${stem[1]} ${stem[0]} — ${stem[2]}`,
      `Strongest element: ${strong} (${strongCount} of ${totalChars}) · thinnest: ${weak} (${weakCount} of ${totalChars})`,
      `Today reads ${scoreToday}/100 — a game with a calendar, not a forecast.`,
      `A small way to bring in ${weak}: ${advice.color}, the number ${advice.number}, and ${advice.habit}.`,
      '',
      'No birth date, hour or name is included.',
      'https://notopened.com/en/saju/'
    ];
    const text = lines.join('\n');
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand('copy');
        area.remove();
      } catch (err) { ok = false; }
    }
    if (btn) {
      btn.textContent = ok ? '✓ Reading copied' : 'Copy blocked — select the text instead';
      btn.classList.toggle('is-copied', ok);
      window.setTimeout(() => {
        btn.textContent = '📋 Copy this reading';
        btn.classList.remove('is-copied');
      }, 2600);
    }
  }

  /* 2026-12-18 새벽 4차: 결과 카드를 PNG로 저장한다.
     카드에는 Day Master·오행 개수·한 줄 조언·주소만 그린다. 생년월일·출생시간·성별·
     이름은 캔버스에도 주소에도 담지 않으며, 원국(네 기둥)도 그리지 않는다. */
  function cardFont(weight, size) {
    return weight + ' ' + size + 'px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  }

  function cardRound(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function cardWrap(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
    const lines = [];
    let line = '';
    words.forEach(word => {
      const next = line ? line + ' ' + word : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    });
    if (line) lines.push(line);
    const limit = maxLines || 3;
    if (lines.length > limit) {
      const kept = lines.slice(0, limit);
      kept[limit - 1] = kept[limit - 1].replace(/[\s,.;:—–-]+$/, '') + '…';
      return kept;
    }
    return lines;
  }

  function buildSajuCard(chart, balance, strong, weak, advice) {
    const total = chart.pillars.length * 2;
    const stem = STEMS[chart.pillars[2].s];
    const dm = DAY_MASTER[stem[1]] || {};
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    const left = 76;
    const ink = '#18392e';
    const muted = '#4a6156';

    ctx.fillStyle = '#f7f4e9';
    ctx.fillRect(0, 0, 1080, 1350);
    const wash = ctx.createRadialGradient(540, 0, 60, 540, 0, 700);
    wash.addColorStop(0, 'rgba(32, 74, 57, 0.16)');
    wash.addColorStop(1, 'rgba(32, 74, 57, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1080, 640);

    /* brand */
    cardRound(ctx, left, 68, 66, 66, 18);
    ctx.fillStyle = '#fbcb63';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(left + 26, 86);
    ctx.lineTo(left + 26, 116);
    ctx.lineTo(left + 50, 101);
    ctx.closePath();
    ctx.fillStyle = '#18392e';
    ctx.fill();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = ink;
    ctx.font = cardFont(800, 40);
    ctx.fillText('notopened', left + 84, 101);

    ctx.textBaseline = 'top';
    ctx.font = cardFont(700, 26);
    ctx.fillStyle = muted;
    ctx.fillText('SAJU · FOUR PILLARS', left, 168);

    /* Day Master */
    ctx.font = cardFont(800, 120);
    ctx.fillStyle = ink;
    ctx.fillText(stem[0], left, 204);
    const hanjaW = ctx.measureText(stem[0]).width;
    ctx.textBaseline = 'alphabetic';
    ctx.font = cardFont(800, 58);
    ctx.fillText(stem[1], left + hanjaW + 26, 300);
    ctx.font = cardFont(600, 32);
    ctx.fillStyle = muted;
    ctx.fillText('Day Master · ' + stem[2], left + hanjaW + 26, 348);

    ctx.textBaseline = 'top';
    ctx.font = cardFont(600, 33);
    ctx.fillStyle = ink;
    cardWrap(ctx, dm.line || '', 1080 - left * 2, 3).forEach((line, i) => {
      ctx.fillText(line, left, 384 + i * 46);
    });

    /* five elements */
    cardRound(ctx, left, 566, 1080 - left * 2, 448, 30);
    ctx.fillStyle = '#fffdf7';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(24, 57, 46, 0.10)';
    cardRound(ctx, left, 566, 1080 - left * 2, 448, 30);
    ctx.stroke();

    ctx.font = cardFont(800, 30);
    ctx.fillStyle = muted;
    ctx.fillText('FIVE-ELEMENT BALANCE', left + 44, 602);

    const barX = left + 44;
    const barW = 1080 - left * 2 - 88;
    let y = 646;
    ELEMENTS.forEach(element => {
      const count = balance[element] || 0;
      const pct = total ? Math.round((count / total) * 100) : 0;
      ctx.beginPath();
      ctx.arc(barX + 9, y + 13, 9, 0, Math.PI * 2);
      ctx.fillStyle = ELEMENT_META[element].color;
      ctx.fill();
      ctx.font = cardFont(700, 30);
      ctx.fillStyle = ink;
      ctx.fillText(element, barX + 30, y);
      ctx.fillStyle = muted;
      ctx.textAlign = 'right';
      ctx.fillText(count + ' · ' + pct + '%', barX + barW, y);
      ctx.textAlign = 'left';
      const trackY = y + 36;
      ctx.fillStyle = '#e5e7da';
      cardRound(ctx, barX, trackY, barW, 12, 6);
      ctx.fill();
      if (pct > 0) {
        const fillW = Math.max(14, Math.round(barW * (pct / 100)));
        ctx.fillStyle = ELEMENT_META[element].color;
        cardRound(ctx, barX, trackY, fillW, 12, 6);
        ctx.fill();
      }
      y += 64;
    });

    ctx.font = cardFont(700, 30);
    ctx.fillStyle = ink;
    ctx.fillText('Strongest: ' + strong + '  ·  Thinnest: ' + weak, left + 44, 966);

    /* one line of advice */
    ctx.font = cardFont(700, 28);
    ctx.fillStyle = muted;
    ctx.fillText('ONE LINE', left, 1042);
    ctx.font = cardFont(600, 32);
    ctx.fillStyle = ink;
    const adviceLine = 'Short on ' + weak + ': ' + advice.color + ', the number ' + advice.number + ', and ' + advice.habit + '.';
    cardWrap(ctx, adviceLine, 1080 - left * 2, 3).forEach((line, i) => {
      ctx.fillText(line, left, 1078 + i * 44);
    });

    /* footer */
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = cardFont(600, 30);
    ctx.fillStyle = muted;
    ctx.fillText('notopened.com/en/saju', 540, 1290);
    ctx.textAlign = 'left';

    return new Promise(resolve => {
      canvas.toBlob(blob => resolve(blob), 'image/png');
    });
  }

  function saveResultCard(btn, chart, balance, strong, weak, advice) {
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Drawing the card…';
    const done = message => {
      btn.disabled = false;
      btn.textContent = label;
      if (message) status.textContent = message;
    };
    buildSajuCard(chart, balance, strong, weak, advice).then(blob => {
      if (!blob) { done('This browser could not build the image.'); return; }
      let url = '';
      try { url = URL.createObjectURL(blob); } catch (e) { done('This browser could not build the image.'); return; }
      const link = document.createElement('a');
      link.href = url;
      link.download = 'notopened-saju-card.png';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 4000);
      done('Saved a PNG card — the Day Master, the five-element counts and one line, never your birth date or hour.');
    }).catch(() => {
      done('Could not build the image. Try again in a moment.');
    });
  }

  function readForm() {    const value = birthInput.value;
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

  const STEM_BY_ROMAN = {};
  STEMS.forEach(s => { STEM_BY_ROMAN[s[1].toLowerCase()] = s; });
  const ELEMENT_BY_NAME = {};
  ELEMENTS.forEach(e => { ELEMENT_BY_NAME[e.toLowerCase()] = e; });

  /* A shared link carries the type only, so the recipient can see the shape
     of the reading without ever receiving the birth date or hour. */
  function renderSharedCard() {
    const holder = document.getElementById('sa-shared');
    if (!holder) return;
    const params = new URLSearchParams(location.search);
    const stem = STEM_BY_ROMAN[(params.get('dm') || '').toLowerCase()];
    if (!stem) { holder.hidden = true; return; }
    const info = DAY_MASTER[stem[1]];
    const strong = ELEMENT_BY_NAME[(params.get('el') || '').toLowerCase()];
    const thin = ELEMENT_BY_NAME[(params.get('s') || '').toLowerCase()];
    const elementLine = strong || thin
      ? `<p class="sa-shared-line">${strong ? `Strongest element: <strong>${strong}</strong>` : ''}${strong && thin ? ' · ' : ''}${thin ? `thinnest: <strong>${thin}</strong>` : ''}.</p>`
      : '';
    holder.hidden = false;
    holder.innerHTML = `<p class="sa-shared-kicker">Someone shared a saju type</p>`
      + `<p class="sa-shared-type"><span class="sa-dm-hanja" aria-hidden="true">${stem[0]}</span> ${stem[1]} ${stem[2]} day master</p>`
      + `<div class="sa-dm-tags">${info.keywords.map(k => `<span>${k}</span>`).join('')}</div>`
      + elementLine
      + `<p class="sa-shared-lucky"><i class="sa-swatch" style="background:${info.luckyColor.hex}" aria-hidden="true"></i>${info.luckyColor.name} · ${info.luckyItem}</p>`
      + `<p class="saju-muted">This card carries the type only. No birth date, hour or name travelled with this link. Add your own date below to see your chart.</p>`
      + `<a class="sa-shared-cta" href="#calculator">Read your own chart →</a>`;
  }

  async function shareType() {
    const value = birthInput.value;
    if (!value) {
      status.textContent = 'Read a chart first — then you can share its type.';
      return;
    }
    const chart = pillarsFor(value, hourSelect.value);
    if (!chart) return;
    const stem = STEMS[chart.pillars[2].s];
    const balance = counts(chart.pillars);
    const sorted = ELEMENTS.slice().sort((a, b) => balance[b] - balance[a]);
    const url = `${location.origin}/en/saju/?dm=${stem[1].toLowerCase()}&el=${sorted[0].toLowerCase()}&s=${sorted[sorted.length - 1].toLowerCase()}#calculator`;
    const text = `My saju type: a ${stem[1]} ${stem[2]} day master, heavy on ${sorted[0]} and light on ${sorted[sorted.length - 1]}. What does your chart say?`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My saju type', text, url });
        status.textContent = 'Shared. The link carries the type only — no birth date.';
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      status.textContent = 'Share text and link copied. The link carries the type only — no birth date.';
    } catch (e) {
      status.textContent = url;
    }
  }

  if (shareButton) shareButton.addEventListener('click', shareType);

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

  renderSharedCard();
})();
