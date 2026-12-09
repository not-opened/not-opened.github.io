/* 2026-12-09 CBDO: "Pick up where you left off" on the English home page.
   Reads only the progress each activity already keeps in this browser and
   writes nothing of its own. No request is made with the data. */
(function () {
  'use strict';

  var block = document.getElementById('resume');
  var list = document.getElementById('resume-list');
  if (!block || !list) return;

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var val = JSON.parse(raw);
      return val == null ? fallback : val;
    } catch (e) { return fallback; }
  }
  function isObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function pad(n) { return ('0' + n).slice(-2); }
  function dayKey(offset) {
    var now = new Date();
    var kst = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 9 * 3600000);
    kst.setDate(kst.getDate() - (offset || 0));
    return kst.getFullYear() + '-' + pad(kst.getMonth() + 1) + '-' + pad(kst.getDate());
  }
  function plural(n, one, many) { return n === 1 ? one : (many || one + 's'); }

  var rows = [];

  /* Saved missed questions — the daily quiz's own review list (round 4).
     Read-only: the home page only counts them and links to the retry. */
  var bank = read('notopened-en-daily-bank-v1', []);
  var due = Array.isArray(bank) ? bank.filter(function (x) {
    return isObject(x) && typeof x.id === 'string' && typeof x.prompt === 'string';
  }).length : 0;

  /* Daily Korea Quiz — records are { 'YYYY-MM-DD': 0..5 } per version store. */
  (function () {
    var merged = {};
    ['notopened-en-daily-v2', 'notopened-en-daily-v1'].forEach(function (key) {
      var data = read(key, null);
      if (!isObject(data)) return;
      Object.keys(data).forEach(function (day) {
        var score = Number(data[day]);
        if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isInteger(score) && score >= 0 && score <= 5) {
          if (!(day in merged) || score > merged[day]) merged[day] = score;
        }
      });
    });
    var days = Object.keys(merged);
    if (!days.length && !due) return;
    var today = merged[dayKey(0)];
    var start = (today == null) ? 1 : 0;
    var streak = 0;
    while (merged[dayKey(streak + start)] != null) streak++;
    var best = days.reduce(function (m, d) { return Math.max(m, merged[d]); }, 0);
    var parts = [];
    if (today != null) parts.push(today + ' of 5 today');
    else if (days.length) parts.push('Best ' + best + ' of 5');
    if (streak >= 2) parts.push(streak + '-day streak');
    else if (today == null && days.length) parts.push(days.length + ' ' + plural(days.length, 'day') + ' played');
    if (due) parts.push(due + ' to review');
    rows.push({
      href: due ? './daily/?saved=1' : './daily/',
      icon: '📅',
      name: 'Daily Korea Quiz',
      detail: parts.join(' · '),
      go: due ? 'Retry ' + due + ' saved' : (today != null ? 'See your result' : 'Play today’s set')
    });
  })();

  /* Janggi — cleared position ids and the best streak. */
  (function () {
    var cleared = read('notopened-janggi-cleared-v1', []);
    var n = Array.isArray(cleared) ? cleared.filter(function (x) { return typeof x === 'string'; }).length : 0;
    if (!n) return;
    var streak = read('notopened-janggi-streak-v1', null);
    var best = isObject(streak) ? Math.max(0, Number(streak.best) || 0) : 0;
    var detail = n + ' of 25 positions cleared';
    if (best >= 2) detail += ' · best streak ' + best;
    rows.push({ href: './janggi/', icon: '♟', name: 'Janggi positions', detail: detail, go: 'Next position' });
  })();

  /* Photo quiz — finished themes out of five, with the best score. */
  (function () {
    var prog = read('gk.progress.v1', null);
    if (!isObject(prog)) return;
    var themes = ['city', 'palaces', 'heritage', 'coast', 'all24'];
    var done = 0, bestRight = 0, bestTotal = 0;
    themes.forEach(function (key) {
      var rec = prog[key];
      if (!isObject(rec)) return;
      if (rec.done) done++;
      var right = Number(rec.right) || 0, total = Number(rec.total) || 0;
      if (total > 0 && (right / total > bestRight / (bestTotal || 1))) { bestRight = right; bestTotal = total; }
    });
    if (!done && !bestTotal) return;
    var detail = done ? done + ' of 5 themes finished' : 'Best ' + bestRight + ' of ' + bestTotal;
    if (done && bestTotal) detail += ' · best ' + bestRight + ' of ' + bestTotal;
    rows.push({ href: './guess-korea/', icon: '📷', name: 'Guess Where in Korea', detail: detail, go: 'Keep guessing' });
  })();

  /* Dream guides — how many were opened on this device. */
  (function () {
    var recent = read('notopened.en.dreams.recent.v1', []);
    var n = Array.isArray(recent) ? recent.filter(function (x) { return isObject(x) && typeof x.slug === 'string'; }).length : 0;
    if (!n) return;
    rows.push({
      href: './dreams/',
      icon: '🌙',
      name: 'Dream guides',
      detail: n + ' ' + plural(n, 'guide') + ' read on this device',
      go: 'Open the list'
    });
  })();

  /* Travel checklist — ticked first-trip items. */
  (function () {
    var box = read('travel.checklist.v1', null);
    if (!isObject(box)) return;
    var n = Object.keys(box).filter(function (k) { return box[k]; }).length;
    if (!n) return;
    rows.push({
      href: './travel/',
      icon: '🧳',
      name: 'First-trip checklist',
      detail: n + ' ' + plural(n, 'item') + ' ticked',
      go: 'Back to the list'
    });
  })();

  /* Saju — a chart saved in this browser. */
  (function () {
    var saved = read('notopened-en-saju', null);
    if (!isObject(saved) || !saved.d) return;
    rows.push({
      href: './saju/',
      icon: '☯',
      name: 'Saju chart',
      detail: saved.h ? 'Saved here with your birth date and hour' : 'Saved here with your birth date',
      go: 'See your elements'
    });
  })();

  if (!rows.length) return;

  var frag = document.createDocumentFragment();
  rows.slice(0, 6).forEach(function (row) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.className = 'resume-row';
    a.href = row.href;
    a.setAttribute('aria-label', row.name + ': ' + row.detail + ' — ' + row.go);

    var ic = document.createElement('span');
    ic.className = 'resume-ic';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = row.icon;

    var copy = document.createElement('span');
    copy.className = 'resume-copy';
    var strong = document.createElement('strong');
    strong.textContent = row.name;
    var small = document.createElement('small');
    small.textContent = row.detail;
    copy.append(strong, small);

    var go = document.createElement('span');
    go.className = 'resume-go';
    go.textContent = row.go + ' →';

    a.append(ic, copy, go);
    li.append(a);
    frag.append(li);
  });
  list.append(frag);

  var sub = document.getElementById('resume-sub');
  if (sub) sub.textContent = rows.length + ' ' + plural(rows.length, 'thing') + ' waiting · this browser only';
  block.hidden = false;
})();
