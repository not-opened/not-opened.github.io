(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('ask-form'), question = get('question'), hint = get('question-hint');
  const sajuChoice = get('saju-choice'), sajuOptions = get('saju-options');
  const fields = get('birth-fields'), birth = get('birth-date');
  const known = get('time-known'), clock = get('birth-clock');
  const time = get('birth-time'), zone = get('birth-zone'), payload = get('form-question');
  const human = get('human'), humanValue = get('form-human');
  const DREAM_PREFILL = 'Last night I dreamed that ';
  const dreamHint = hint.textContent;
  const dayMs = 86400000;
  const stems = '甲乙丙丁戊己庚辛壬癸', branches = '子丑寅卯辰巳午未申酉戌亥';
  // Mirror the site's civil-date chart, but suppress pillars near uncertain cutoffs.
  const monthFirstStem = [2,4,6,8,0,2,4,6,8,0];
  const now = new Date();
  const adultYear = now.getFullYear() - 18, adultMonth = now.getMonth();
  const adultDay = Math.min(now.getDate(), new Date(adultYear, adultMonth + 1, 0).getDate());
  birth.max = [adultYear, String(adultMonth + 1).padStart(2,'0'), String(adultDay).padStart(2,'0')].join('-');

  const cityOptions = [
    ['Asia/Seoul','Seoul'],['Asia/Tokyo','Tokyo'],['Asia/Shanghai','Shanghai'],['Asia/Hong_Kong','Hong Kong'],
    ['Asia/Taipei','Taipei'],['Asia/Singapore','Singapore'],['Asia/Manila','Manila'],['Asia/Bangkok','Bangkok'],
    ['Asia/Ho_Chi_Minh','Ho Chi Minh City'],['Asia/Jakarta','Jakarta'],['Asia/Kolkata','Kolkata'],
    ['Asia/Karachi','Karachi'],['Asia/Dhaka','Dhaka'],['Asia/Dubai','Dubai'],['Asia/Riyadh','Riyadh'],
    ['Europe/London','London'],['Europe/Paris','Paris'],['Europe/Berlin','Berlin'],['Europe/Rome','Rome'],
    ['Europe/Madrid','Madrid'],['Europe/Istanbul','Istanbul'],['Africa/Cairo','Cairo'],['Africa/Johannesburg','Johannesburg'],
    ['America/New_York','New York'],['America/Toronto','Toronto'],['America/Chicago','Chicago'],
    ['America/Denver','Denver'],['America/Phoenix','Phoenix'],['America/Los_Angeles','Los Angeles'],
    ['America/Vancouver','Vancouver'],['America/Mexico_City','Mexico City'],['America/Sao_Paulo','São Paulo'],
    ['America/Buenos_Aires','Buenos Aires'],['Pacific/Honolulu','Honolulu'],['Australia/Perth','Perth'],
    ['Australia/Sydney','Sydney'],['Australia/Brisbane','Brisbane'],['Pacific/Auckland','Auckland']
  ];
  for (const [value, label] of cityOptions.sort((a,b) => a[1].localeCompare(b[1]))) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    zone.append(option);
  }

  // Round-trip plausible offsets around the requested civil time. A time in
  // a spring gap has no match, and one in a fall overlap has two.
  function uniqueLocalMinute(y,m,d,h,min,tz) {
    if (!tz) return true;
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', {timeZone:tz,year:'numeric',month:'numeric',
        day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
      const asCivil = epoch => {
        const p = Object.fromEntries(formatter.formatToParts(epoch).map(p => [p.type, Number(p.value)]));
        return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
      };
      const wanted = Date.UTC(y,m-1,d,h,min);
      const offsets = new Set([-2,-1,0,1,2].map(k => wanted+k*dayMs).map(t => asCivil(t)-t));
      return [...offsets].filter(offset => asCivil(wanted-offset) === wanted).length === 1;
    } catch (_) { return false; }
  }
  const pair = (s,b) => stems[s] + branches[b];
  const mod = (n,m) => ((n%m)+m)%m;
  function chart(date, localTime, tz) {
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || date < birth.min || date > birth.max) return null;
    const [y,m,d] = date.split('-').map(Number);
    const stamp = Date.UTC(y,m-1,d);
    if (new Date(stamp).toISOString().slice(0,10) !== date) return null;
    const adjustedYear = m < 2 || (m === 2 && d < 4) ? y-1 : y;
    const ys = mod(adjustedYear-4,10);
    const yearPair = m === 2 && d >= 2 && d <= 6 ? '-' : pair(ys,mod(adjustedYear-4,12));
    const month = mod(d >= 5 ? m-2 : m-3,12);
    const monthPair = d >= 2 && d <= 10 ? '-' : pair(mod(monthFirstStem[ys]+month,10),(2+month)%12);
    const cycle = mod(10 + Math.round((stamp-Date.UTC(1900,0,1))/dayMs),60);
    const ds = cycle%10;
    let hourPair = '-';
    if (localTime) {
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(localTime)) return null;
      const [h,min] = localTime.split(':').map(Number);
      const mins = h*60+min;
      if (mins >= 90 && mins < 1380 && uniqueLocalMinute(y,m,d,h,min,tz)) {
        const hb = Math.floor((mins+30)/120)%12;
        hourPair = pair(((ds%5)*2+hb)%10,hb);
      }
    }
    return [yearPair,monthPair,pair(ds,cycle%12),hourPair].join('/');
  }

  const isSaju = () => form.elements.askTopic.value === 'saju';
  const isPersonal = () => isSaju() && form.elements.sajuStyle.value === 'personal';
  /* 2026-12-11 새벽 5차: /en/dreams/?topic=dream 처럼 주제만 주소로 넘겨 받아 첫 선택지를 맞춘다.
     6차: /en/saju/ 결과의 질문 칩(career·element·love)도 같은 방식으로 받는다.
     주소에는 주제 이름만 들어가고 생년월일·출생시간·이름은 담지 않는다. */
  const PRESETS = {
    dream: { topic: 'dream', draft: DREAM_PREFILL },
    saju: { topic: 'saju', draft: '' },
    career: {
      topic: 'saju',
      draft: 'I am weighing a job change and the timing of it. What should I look at first in my chart?',
      note: 'You came from the Saju page, so a career and timing question is ready. Rewrite it in your own words.'
    },
    element: {
      topic: 'saju',
      draft: 'My chart is thin on one element. What does that mean, and how do I bring more of it into everyday life?',
      note: 'You came from the Saju page, so a missing-element question is ready. Add what you noticed in your chart.'
    },
    love: {
      topic: 'saju',
      draft: 'I have a question about love and relationships. What in my chart is worth reading first?',
      note: 'A love and relationships question is ready. Add a line about your situation.'
    },
    /* 2026-12-15 새벽 4차: 영문 MBTI 결과의 '이 궁합' 칩 — 두 유형 코드는 주소에 담기지 않고 주제 이름만 온다. */
    pairing: {
      topic: 'saju',
      draft: 'Two of us have very different type codes, and it shows when we plan something together. What is worth understanding first?',
      note: 'You came from the English MBTI page, so a question about two people’s fit is ready. Add one line about your situation.'
    }
  };
  /* 2026-12-15 새벽 5차: /en/saju/ 질문 칩이 이 사주에서 부족한·강한 오행 이름을 sessionStorage로 넘긴다.
     주소에는 주제 이름과 ?el=strong 역할만 담기므로 링크를 복사해도 오행·날짜가 따라가지 않는다. */
  const EL_NAMES = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  let chartEls = null;
  try { chartEls = JSON.parse(sessionStorage.getItem('notopened.ask.saju') || 'null'); } catch (e) { chartEls = null; }
  if (chartEls) {
    const role = new URLSearchParams(location.search).get('el') === 'strong' ? 'strong' : 'weak';
    const target = EL_NAMES.includes(chartEls[role]) ? chartEls[role] : '';
    if (target) {
      PRESETS.element.draft = role === 'strong'
        ? 'My chart is heavy on ' + target + '. How does that show up day to day, and how do I work with it instead of against it?'
        : 'My chart is thin on ' + target + '. What does that mean, and what are small everyday ways to bring more of it in?';
      PRESETS.element.note = 'You came from the Saju page, so a question about your ' + (role === 'strong' ? 'strong ' : 'thin ') + target + ' element is ready. The element came from that page in this browser only — it is not in the address.';
    }
  }
  const presetNote = get('topic-preset');
  function applyTopicPreset() {
    const preset = PRESETS[new URLSearchParams(location.search).get('topic') || ''];
    if (!preset) return;
    const radio = form.querySelector('input[name="askTopic"][value="' + preset.topic + '"]');
    if (!radio) return;
    radio.checked = true;
    if (presetNote) {
      presetNote.hidden = false;
      presetNote.textContent = preset.note
        || (preset.topic === 'dream'
          ? 'You came from a dream page, so a dream question is already selected. Change it below if you like.'
          : 'You came from the Saju pages, so a Saju question is already selected. Change it below if you like.');
    }
    if (preset.draft && !question.value.trim()) {
      question.value = preset.draft;
      question.setSelectionRange(question.value.length, question.value.length);
    }
  }
  applyTopicPreset();
  function update() {
    const saju = isSaju(), personal = isPersonal(), hasTime = personal && known.checked;
    sajuChoice.hidden = sajuOptions.disabled = !saju;
    fields.hidden = fields.disabled = !personal;
    birth.required = personal;
    question.maxLength = personal ? 478 : 480;
    clock.hidden = !hasTime;
    time.disabled = zone.disabled = !hasTime;
    time.required = hasTime;
    hint.textContent = personal ? 'Ask about one part of your chart. Up to 478 characters.'
      : saju ? 'Ask about Saju, such as what a Day Master means. Up to 480 characters.' : dreamHint;
    birth.setCustomValidity('');
    question.setCustomValidity('');
    if (!saju) form.elements.sajuStyle.value = 'general';
    if (saju && question.value === DREAM_PREFILL) question.value = '';
    if (!personal) { birth.value = ''; known.checked = false; }
    if (!hasTime) { time.value = ''; zone.value = ''; }
  }
  form.addEventListener('change', update);
  question.addEventListener('input', () => question.setCustomValidity(''));
  human.addEventListener('input', () => human.setCustomValidity(''));
  birth.addEventListener('input', () => birth.setCustomValidity(''));
  form.addEventListener('submit', event => {
    payload.value = '';
    // Human check: the shared Google Form only accepts 3, so a bot posting
    // straight to the form endpoint is rejected before a confirmation email.
    if (human.value.trim() !== '3') {
      event.preventDefault();
      human.setCustomValidity('Add the answer to 1 + 2 as a number.');
      human.reportValidity();
      return;
    }
    humanValue.value = '3';
    const q = question.value.trim();
    if (!q || q.length > question.maxLength || q === DREAM_PREFILL.trim()) {
      event.preventDefault();
      question.setCustomValidity(!q || q === DREAM_PREFILL.trim()
        ? 'Write your dream or question in a few words first.'
        : 'Enter a question of one to ' + question.maxLength + ' characters.');
      question.reportValidity();
      return;
    }
    if (!isSaju()) { payload.value = '[EN DREAM] ' + q; return; }
    if (!isPersonal()) { payload.value = '[EN SAJU] ' + q; return; }
    const summary = chart(birth.value,known.checked ? time.value : '',known.checked ? zone.value : '');
    if (!summary || (known.checked && !time.value)) {
      event.preventDefault();
      birth.setCustomValidity('Enter a valid birth date. This form is for adults aged 18 and over.');
      birth.reportValidity();
      return;
    }
    payload.value = '[EN SAJU] ' + summary + '\n' + q;
  });
  update();
  get('ask-submit').disabled = false;
})();
