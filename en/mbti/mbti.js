'use strict';
/* English MBTI pairing matcher.
   The score tiers match the Korean page on this site, so one pairing gives one
   answer in both languages. Types travel in the share link; nothing else does. */
(function () {
  const TYPES = {
    INTJ: ['the long-range planner', 'Few words, long view. Says the conclusion first and expects you to keep up.'],
    INTP: ['the quiet theorist', 'Follows an idea to the end, then tells you the interesting part.'],
    ENTJ: ['the organiser', 'Turns a conversation into a plan before the coffee is cold.'],
    ENTP: ['the provocateur', 'Tries an idea out loud to see whether it holds.'],
    INFJ: ['the careful reader', 'Notices what was not said and usually remembers it.'],
    INFP: ['the quiet idealist', 'Cares about the reason behind the plan more than the plan.'],
    ENFJ: ['the host', 'Keeps the group in mind and will say the thing that needs saying.'],
    ENFP: ['the opener', 'Starts three conversations and finishes the one that matters.'],
    ISTJ: ['the keeper of the details', 'Remembers the date, the receipt and the promise.'],
    ISFJ: ['the steady one', 'Looks after the room quietly and does not ask for credit.'],
    ESTJ: ['the closer', 'Wants the decision, the owner and the deadline.'],
    ESFJ: ['the connector', 'Knows who is missing from the table and calls them.'],
    ISTP: ['the practical solver', 'Would rather take it apart than talk about it.'],
    ISFP: ['the gentle observer', 'Notices the light, the mood and the small change.'],
    ESTP: ['the starter', 'Happiest when the plan is already moving.'],
    ESFP: ['the mood-maker', 'Brings the energy and the story afterwards.']
  };
  const GRADES = [
    [96, 'Great synergy', 'You take in the world the same way and differ in almost everything else. That is the pairing people mean when they say someone “completes” them.'],
    [88, 'Steady complement', 'Same way of taking in the world, different ways of charging up. Conversation is easy; the calendar needs a little negotiation.'],
    [80, 'Easy company', 'Three letters in common. You will recognise each other’s habits quickly, which makes for easy company and the occasional echo.'],
    [72, 'Fresh spark', 'Half in common: enough shared ground to start, enough difference to keep it interesting.'],
    [62, 'Needs some care', 'Almost nothing in common on the letters. Expect to translate, and treat that as the interesting part.']
  ];
  const DIMS = [
    ['E', 'I', 'energy', 'Extraversion and introversion — where the day’s energy comes from'],
    ['S', 'N', 'information', 'Sensing and intuition — details first, or the pattern first'],
    ['T', 'F', 'decisions', 'Thinking and feeling — the logic, or the people'],
    ['J', 'P', 'plans', 'Judging and perceiving — a fixed plan, or room to move']
  ];
  const TYPE_TAGS = {
    INTJ: ['long view', 'independent', 'quietly sure'],
    INTP: ['curious', 'exact', 'happiest in theory'],
    ENTJ: ['decisive', 'driven', 'takes the lead'],
    ENTP: ['quick', 'playful', 'argues to think'],
    INFJ: ['perceptive', 'private', 'principled'],
    INFP: ['idealistic', 'gentle', 'value-led'],
    ENFJ: ['warm', 'organising', 'reads the room'],
    ENFP: ['open', 'enthusiastic', 'starts things'],
    ISTJ: ['reliable', 'orderly', 'keeps the record'],
    ISFJ: ['steady', 'caring', 'remembers everything'],
    ESTJ: ['practical', 'direct', 'gets it done'],
    ESFJ: ['sociable', 'attentive', 'brings people in'],
    ISTP: ['hands-on', 'calm', 'fixes things'],
    ISFP: ['observant', 'easygoing', 'aesthetic'],
    ESTP: ['bold', 'in the moment', 'moves first'],
    ESFP: ['fun', 'present', 'lights the room']
  };
  const TYPE_KEYS = Object.keys(TYPES);
  const mySelect = document.getElementById('mbti-you');
  const otherSelect = document.getElementById('mbti-them');
  const result = document.getElementById('mbti-result');
  const status = document.getElementById('mbti-status');
  const share = document.getElementById('mbti-share');
  const copy = document.getElementById('mbti-copy');
  const saveBtn = document.getElementById('mbti-save');
  if (!mySelect || !otherSelect) return;

  for (const key of TYPE_KEYS) {
    for (const [select, label] of [[mySelect, key], [otherSelect, key]]) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = `${key} — ${TYPES[key][0]}`;
      select.append(option);
    }
  }

  function score(a, b) {
    let same = 0;
    for (let i = 0; i < 4; i++) if (a[i] === b[i]) same++;
    const oppositeEI = a[0] !== b[0];
    const sameNS = a[1] === b[1];
    const oppositeTF = a[2] !== b[2];
    const oppositeJP = a[3] !== b[3];
    let tier = 4;
    if (oppositeEI && sameNS && oppositeTF && oppositeJP) tier = 0;
    else if (sameNS && oppositeEI) tier = 1;
    else if (same >= 3) tier = 2;
    else if (same === 2) tier = 3;
    return { tier, same, grade: GRADES[tier] };
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function list(items) {
    const ul = el('ul');
    for (const item of items) ul.append(el('li', '', item));
    return ul;
  }

  function gaugeSvg(value) {
    const r = 54;
    const c = 2 * Math.PI * r;
    const dash = (value / 100 * c).toFixed(1);
    const rest = (c - value / 100 * c).toFixed(1);
    return `<svg class="mbti-gauge" viewBox="0 0 128 128" role="img" aria-label="Chemistry ${value} out of 100">`
      + `<circle class="mbti-gauge-track" cx="64" cy="64" r="${r}"/>`
      + `<circle class="mbti-gauge-value" cx="64" cy="64" r="${r}" stroke-dasharray="${dash} ${rest}" transform="rotate(-90 64 64)"/>`
      + `<text x="64" y="62" text-anchor="middle" class="mbti-gauge-num">${value}</text>`
      + `<text x="64" y="82" text-anchor="middle" class="mbti-gauge-sub">/ 100</text></svg>`;
  }

  /* One “where it shines” line, chosen from the dimension that differs the most usefully. */
  function spotlightFor(a, b) {
    if (a[1] === b[1]) {
      return a[1] === 'N'
        ? { title: 'You see the world the same way', body: 'Both of you reach for the pattern before the detail. Ideas arrive quickly and neither has to translate — just put the first concrete step on paper.' }
        : { title: 'You see the world the same way', body: 'Both of you start with what actually happened. Plans get grounded in facts early, and a story only lands if it comes with a real example.' };
    }
    if (a[2] !== b[2]) {
      return { title: 'Head and heart in the same conversation', body: 'One of you reaches for the answer, the other for how it lands. Used well, that is a decision that is both accurate and kind — say which one you are doing.' };
    }
    if (a[0] !== b[0]) {
      return { title: 'One brings the room, one brings the quiet', body: 'One of you gains energy from company, the other spends it. The pairing works when the quiet one gets a real pause and the social one gets a real outing.' };
    }
    return { title: 'Different maps, same destination', body: 'You take in the world differently: one asks what exactly happened, the other what it means. Ask for the other’s version before deciding yours is the obvious one.' };
  }

  function typeCard(t) {
    const card = el('div', 'mbti-type-card');
    card.append(el('span', 'mbti-type-code', t));
    card.append(el('strong', 'mbti-type-name', TYPES[t][0]));
    card.append(el('p', 'mbti-type-line', TYPES[t][1]));
    const tags = el('div', 'mbti-type-tags');
    for (const tag of TYPE_TAGS[t]) tags.append(el('span', '', tag));
    card.append(tags);
    return card;
  }

  /* Four-letter comparison: same or different, with the pair of letters shown. */
  function dimsRow(a, b) {
    const row = el('div', 'mbti-dims');
    row.setAttribute('aria-label', 'Letter comparison');
    DIMS.forEach(([x, y, label], i) => {
      const same = a[i] === b[i];
      const chip = el('span', same ? 'mbti-dim is-same' : 'mbti-dim is-diff');
      chip.append(el('b', '', same ? a[i] + a[i] : a[i] + ' / ' + b[i]));
      chip.append(el('small', '', same ? label + ' · both ' + a[i] : label + ' · differ'));
      chip.setAttribute('aria-label', same ? `${label}, both ${a[i]}` : `${label}, ${a[i]} versus ${b[i]}`);
      row.append(chip);
    });
    return row;
  }

  /* Conversation openers chosen from the letters that differ first, so the
     question has something to find out rather than something to confirm. */
  const OPENER = {
    EI: 'What does a perfect Saturday look like — a room full of people, or a quiet one just for you?',
    SN: 'When you remember a trip, is it the details first or the feeling first?',
    TF: 'When a friend brings a problem, do you want the answer first or the company first?',
    JP: 'A weekend away: booked by Thursday, or decided on the drive?',
    N: 'What is an idea you have been circling for months?',
    S: 'What is the last thing you noticed that nobody else did?',
    T: 'What is the last decision you changed your mind about — and what changed it?',
    F: 'What is something small that made your week?',
    E: 'What is the best room you have been in this year, and who else was in it?',
    I: 'What do you do to recharge when the day has been too loud?',
    J: 'What is a plan you keep that other people rely on?',
    P: 'What is the best thing you found by changing your mind at the last minute?'
  };
  function openersFor(a, b) {
    const out = [];
    DIMS.forEach(([x, y, label], i) => {
      if (a[i] !== b[i]) out.push({ why: `${label}: ${a[i]} and ${b[i]}`, text: OPENER[x + y] });
    });
    DIMS.forEach(([x, y, label], i) => {
      if (out.length >= 3) return;
      if (a[i] === b[i]) out.push({ why: `${label}: both ${a[i]}`, text: OPENER[a[i]] });
    });
    return out.slice(0, 3);
  }

  function openersBox(a, b) {
    const box = el('section', 'mbti-openers');
    box.append(el('p', 'mbti-openers-kicker', 'Openers that work for this pair'));
    const list = el('ul');
    for (const item of openersFor(a, b)) {
      const li = el('li');
      li.append(el('span', 'mbti-opener-text', '“' + item.text + '”'));
      li.append(el('small', 'mbti-opener-why', item.why));
      list.append(li);
    }
    box.append(list);
    box.append(el('p', 'mbti-openers-note', 'Pick one, ask it once, and let the other person answer first. Nothing here is saved.'));
    return box;
  }

  /* 2026-12-10 2차: 이 조합이 같이 해보면 좋은 활동 3 — 축이 다른지 같은지로 고른다. */
  const TOGETHER = {
    EI_diff: 'One loud hour, then one quiet hour — a market first, a café after.',
    EI_E: 'A night market or a festival: for both of you, more people is more energy.',
    EI_I: 'A café with no timetable. Bring one thing each to read and leave in silence.',
    SN_diff: 'A museum where one of you reads the labels and the other retells the story afterwards.',
    SN_S: 'A cooking class with a clear recipe you can finish and then eat.',
    SN_N: 'A bookshop, then two hours of “what if” over the one book you each picked.',
    TF_diff: 'Cook together: one of you decides the recipe, the other decides the table.',
    TF_T: 'A board game with a scoreboard. Whatever the argument is, it stays on the board.',
    TF_F: 'A photo walk, then a shared album with one line under each photo.',
    JP_diff: 'Agree one fixed time and place, and leave everything after it open.',
    JP_J: 'Plan a day trip on paper and tick it off together.',
    JP_P: 'Pick a neighbourhood and wander without a plan until dinner.'
  };

  /* 2026-12-12 4차: 결과 맨 위에 'In one line' — 가장 중요한 팁을 결론 칸에 묻지 않고 먼저 읽게 한다. */
  const ONE_LINE = {
    E: 'You both refill in company',
    I: 'You both refill in quiet',
    EIdiff: 'One of you refills in company and the other in quiet',
    S: 'you both want the version with details',
    N: 'you both start from the pattern',
    SNdiff: 'one wants the details and the other the pattern',
    T: 'You both reach for the fix first',
    F: 'You both reach for how it lands',
    TFdiff: 'One reaches for the fix, the other for how it lands',
    J: ', and you both keep a plan once it is made.',
    P: ', and neither of you needs a plan to start.',
    JPdiff: ', and one wants the plan while the other wants the option.'
  };
  function oneLineFor(a, b) {
    const energy = a[0] === b[0] ? ONE_LINE[a[0]] : ONE_LINE.EIdiff;
    const info = a[1] === b[1] ? ONE_LINE[a[1]] : ONE_LINE.SNdiff;
    const decide = a[2] === b[2] ? ONE_LINE[a[2]] : ONE_LINE.TFdiff;
    const plans = a[3] === b[3] ? ONE_LINE[a[3]] : ONE_LINE.JPdiff;
    return `${energy} — ${info}. ${decide}${plans}`;
  }

  function oneLineBox(a, b) {
    const box = el('p', 'mbti-oneline');
    box.append(el('strong', '', 'In one line: '));
    box.append(document.createTextNode(oneLineFor(a, b)));
    return box;
  }

  function togetherFor(a, b) {
    const out = [];
    const axis = [0, 1, 2, 3];
    for (const i of axis) {
      if (a[i] !== b[i]) out.push(TOGETHER[['EI', 'SN', 'TF', 'JP'][i] + '_diff']);
    }
    for (const i of axis) {
      if (a[i] === b[i]) out.push(TOGETHER[['EI', 'SN', 'TF', 'JP'][i] + '_' + a[i]]);
    }
    return out.filter(Boolean).slice(0, 3);
  }

  function togetherBox(a, b) {
    const box = el('section', 'mbti-together');
    box.append(el('p', 'mbti-together-kicker', 'Try one of these together'));
    const list = el('ul', 'mbti-together-list');
    for (const text of togetherFor(a, b)) list.append(el('li', '', text));
    box.append(list);
    box.append(el('p', 'mbti-together-note', 'Picked from the four letters only — not from anything you told us about yourselves.'));

    const sub = el('div', 'mbti-korean');
    sub.append(el('h3', 'mbti-korean-title', 'One Korean thing to do with this pair'));
    const links = el('div', 'mbti-korean-grid');
    [
      ['/en/guess-korea/', 'Photo quiz', 'Guess the place together', 'Six photos per round — take turns being the judge.'],
      ['/en/dreams/', 'Dream guide', 'Read one dream guide each', '78 guides; compare which one fits last night.'],
      ['/en/daily/', 'Daily quiz', 'Five Korea questions', 'The same five for both of you — compare scores after.']
    ].forEach(([href, kicker, title, desc]) => {
      const card = el('a', 'mbti-korean-card');
      card.href = href;
      card.append(el('span', 'mbti-korean-kicker', kicker));
      card.append(el('strong', 'mbti-korean-name', title));
      card.append(el('small', 'mbti-korean-desc', desc));
      links.append(card);
    });
    sub.append(links);
    box.append(sub);
    return box;
  }

  /* 2026-12-11 1차: 결과에서 사이트의 다른 코너로 이어지는 동선 — 여행 체크리스트(여행 축에 따라 문구가 달라짐)와 사주. */
  function nextBox(a, b) {
    const box = el('section', 'mbti-next');
    box.append(el('p', 'mbti-next-kicker', 'Take it off the screen'));
    const note = a[3] !== b[3]
      ? 'One of you plans and one improvises, so split the list before you fly: eight items, four each, then swap.'
      : a[3] === 'J'
        ? 'You both like a list, so divide it instead of each writing your own — one booking, one packing.'
        : 'Neither of you will write the list by default. One of you takes it now and names the day you check it.';
    box.append(el('p', 'mbti-next-note', note));
    const grid = el('div', 'mbti-next-grid');
    const travel = el('a', 'mbti-next-card');
    travel.href = '/en/travel/';
    travel.append(el('strong', '', 'First-trip checklist'));
    travel.append(el('small', '', 'Eight items to settle before flying, saved in this browser only.'));
    const saju = el('a', 'mbti-next-card');
    saju.href = '/en/saju/';
    saju.append(el('strong', '', 'Read a saju chart together'));
    saju.append(el('small', '', 'Two birthdays in, compare element balances — it takes a minute.'));
    grid.append(travel, saju);
    box.append(grid);
    box.append(el('p', 'mbti-next-foot', 'Both pages run in your browser with no sign-up.'));
    /* 2026-12-15 새벽 4차: 결과 아래 무료 질문 칩 — 궁합을 읽은 직후의 질문 두 갈래로 바로 잇는다.
       주소에는 주제 이름만 담기고 두 유형 코드는 담기지 않는다. */
    const ask = el('div', 'mbti-next-ask');
    ask.append(el('p', 'mbti-ask-lead', 'Turn it into a question — free, one AI-written reply by email. Only the topic travels in the link, never the two type codes.'));
    const askChips = el('div', 'mbti-ask-chips');
    askChips.setAttribute('role', 'group');
    askChips.setAttribute('aria-label', 'Free question topics');
    [
      ['pairing', '💬 Ask about this pairing'],
      ['love', '💞 Love and relationships']
    ].forEach(([topic, label]) => {
      const a = el('a', 'mbti-ask-chip', label);
      a.href = '/en/ask/?topic=' + topic;
      a.setAttribute('data-ask-topic', topic);
      askChips.append(a);
    });
    ask.append(askChips);
    box.append(ask);
    return box;
  }

  function render() {
    const a = mySelect.value, b = otherSelect.value;
    if (!a || !b) {
      result.hidden = true;
      status.textContent = 'Choose both types to see the pairing.';
      share.hidden = true;
      if (copy) copy.hidden = true;
      if (saveBtn) saveBtn.hidden = true;
      return;
    }
    const { same, grade, tier } = score(a, b);
    const tips = [];
    const caution = [];
    const shared = [];

    // Energy
    if (a[0] !== b[0]) {
      tips.push('Plan the evening by halves: one of you recharges with people, the other with quiet. Agree on when the quiet starts.');
      caution.push('The social one can fill a silence before the quiet one has found the answer. Leave a beat before asking again.');
      shared.push('Energy differs (E / I): one of you gains from the room, the other spends in it.');
    } else if (a[0] === 'E') {
      tips.push('You both gain energy from company, so conversations can run long. Decide the point of the evening before it starts.');
      caution.push('Two extraverts can talk past the decision and leave it for next time.');
      shared.push('Energy matches (E / E): both of you think better with someone to talk to.');
    } else {
      tips.push('Neither of you fills a silence quickly. That is comfortable; just say the practical thing before it waits a week.');
      caution.push('Two introverts can leave an assumption sitting for months.');
      shared.push('Energy matches (I / I): quiet company, no performance needed.');
    }

    // Information
    if (a[1] !== b[1]) {
      tips.push('One of you starts from the detail and the other from the pattern. Say which one you are doing before you start explaining.');
      caution.push('You can describe two halves of the same event and both be right. Check you mean the same thing before you disagree.');
      shared.push('Information differs (S / N): one of you asks “what exactly happened”, the other “what does it mean”.');
    } else if (a[1] === 'N') {
      tips.push('You both jump ahead, so write the first concrete step down where you can both see it.');
      shared.push('Information matches (N / N): ideas arrive faster than the plan.');
    } else {
      tips.push('You both prefer the concrete version. When a plan gets abstract, ask for an example.');
      shared.push('Information matches (S / S): practical detail is welcome, hype is not.');
    }

    // Decisions
    if (a[2] !== b[2]) {
      tips.push('When the other person is upset, ask whether they want the problem solved or the feeling heard. Then do that one.');
      caution.push('A fix offered too early can land as “your feeling is wrong”. Ask first, then answer.');
      shared.push('Decisions differ (T / F): one of you reaches for the answer, the other for how it lands.');
    } else if (a[2] === 'T') {
      tips.push('You both fix things. Add one sentence about how you feel, or the other person will hear only the correction.');
      caution.push('Two thinking styles can be accurate and cold in the same breath.');
      shared.push('Decisions match (T / T): the argument is about the argument, not about you.');
    } else {
      tips.push('You both protect the mood, which is kind and can delay the awkward decision. Put it on the table while it is small.');
      caution.push('Two feeling styles can agree to avoid a disagreement.');
      shared.push('Decisions match (F / F): care is the default setting.');
    }

    // Plans
    if (a[3] !== b[3]) {
      tips.push('Agree on one fixed point — a time, a place — and leave the rest loose. That gives both of you something to hold.');
      caution.push('A loose plan can read as disinterest to the planner, and a fixed plan as pressure to the other. Say which parts are settled.');
      shared.push('Plans differ (J / P): one of you wants the schedule, the other wants the option.');
    } else if (a[3] === 'J') {
      tips.push('Two planners can over-plan. Keep one hour of the day unbooked on purpose.');
      caution.push('A change of plan can feel like a change of trust.');
      shared.push('Plans match (J / J): the calendar is agreed early and kept.');
    } else {
      tips.push('Two improvisors need one small deadline, or the good idea stays an idea.');
      caution.push('Loose ends pile up quietly until someone trips.');
      shared.push('Plans match (P / P): the plan can move, and usually does.');
    }

    if (same <= 1 && caution.length === 0) caution.push('With so little shared, intent is easy to misread. Ask rather than guess.');
    if (same === 4) caution.push('You can finish each other’s sentences and also each other’s mistakes. Invite one outside opinion.');
    if (caution.length === 0) caution.push('Nothing structural — the usual care about time and tone is enough.');

    result.replaceChildren();
    result.hidden = false;
    if (saveBtn) saveBtn.hidden = false;
    if (openedFromLink) { result.append(sharedNote(a, b)); openedFromLink = false; }

    const head = el('div', 'mbti-pair-head');
    head.dataset.tier = String(tier);
    const gauge = el('div', 'mbti-gauge-wrap');
    gauge.innerHTML = gaugeSvg(grade[0]);
    const headBody = el('div', 'mbti-pair-headbody');
    headBody.append(el('p', 'mbti-pair-types', `${a} + ${b}`));
    const scoreRow = el('p', 'mbti-pair-score-row');
    scoreRow.append(el('strong', 'mbti-pair-score', String(grade[0])));
    scoreRow.append(el('span', 'mbti-pair-grade', grade[1]));
    headBody.append(scoreRow);
    headBody.append(el('p', 'mbti-pair-note', grade[2]));
    head.append(gauge, headBody);
    result.append(head);
    result.append(oneLineBox(a, b));
    result.append(dimsRow(a, b));

    const cards = el('div', 'mbti-type-cards');
    cards.append(typeCard(a), typeCard(b));
    result.append(cards);

    const spot = spotlightFor(a, b);
    const spotlight = el('div', 'mbti-spotlight');
    spotlight.append(el('p', 'mbti-spotlight-kicker', 'Where it shines'));
    spotlight.append(el('strong', 'mbti-spotlight-title', spot.title));
    spotlight.append(el('p', 'mbti-spotlight-body', spot.body));
    result.append(spotlight);

    result.append(openersBox(a, b));
    result.append(togetherBox(a, b));
    result.append(nextBox(a, b));

    const cols = el('div', 'mbti-pair-cols');
    cols.append(
      pairCol('Where you click', shared),
      pairCol('How to talk', tips),
      pairCol('Watch for', caution.length ? caution : ['Nothing structural — the usual care about time and tone is enough.'])
    );
    result.append(cols);
    /* 2026-12-12 새벽 5차: 360·390px에서는 세 칸을 세로로 다 펼치면 너무 길어지므로
       첫 칸만 기본으로 열고 나머지는 접이식으로 둔다. 673px 이상에서는 세 칸 모두 펼친다. */
    pairColsEl = cols;
    applyPairColsDefault();

    const who = el('p', 'mbti-pair-who');
    who.textContent = `${a} is ${TYPES[a][0]}. ${TYPES[a][1]} ${b} is ${TYPES[b][0]}. ${TYPES[b][1]}`;
    result.append(who);
    result.append(el('p', 'mbti-pair-foot', 'This is a conversation aid built on the four letter pairs, not a verdict on two people. The Myers & Briggs Foundation itself does not rank type pairings, and no score here predicts whether a friendship or a relationship will work.'));
    result.append(el('p', 'mbti-pair-privacy', 'A shared link carries the two type codes only — no name, birthday or contact details.'));
    const preview = el('p', 'mbti-link-preview');
    preview.append(document.createTextNode('Invite link: '));
    const code = el('code', '', `${location.host}/en/mbti/?a=${a}&b=${b}`);
    preview.append(code);
    result.append(preview);

    if (copy) copy.hidden = false;
    status.textContent = '';
    share.hidden = false;
  }

  function pairCol(title, items) {
    const d = el('details', 'mbti-pair-col');
    const s = el('summary', 'mbti-pair-sum');
    s.append(el('h3', '', title));
    d.append(s, list(items));
    /* 넓은 화면에서는 접힘 상태가 생기지 않도록 열린 채로 고정한다. */
    d.addEventListener('toggle', () => { if (!narrowCols.matches && !d.open) d.open = true; });
    return d;
  }
  function applyPairColsDefault() {
    if (!pairColsEl) return;
    [...pairColsEl.children].forEach((d, i) => { d.open = !narrowCols.matches || i === 0; });
  }
  const narrowCols = window.matchMedia('(max-width:640px)');
  let pairColsEl = null;
  narrowCols.addEventListener('change', applyPairColsDefault);

  /* 2026-12-13 새벽 4차: 친구가 보낸 궁합 링크(?a=&b=)로 들어온 사람이 긴 글을 지나치지 않도록,
     결과 맨 위에 한 줄을 붙이고 결과까지 바로 내려간다. 링크에는 두 유형만 실려 있다. */
  let openedFromLink = false;
  function prefill() {
    const params = new URLSearchParams(location.search);
    const a = (params.get('a') || '').toUpperCase();
    const b = (params.get('b') || '').toUpperCase();
    if (TYPES[a]) mySelect.value = a;
    if (TYPES[b]) otherSelect.value = b;
    openedFromLink = Boolean(TYPES[a] && TYPES[b]);
  }

  function sharedNote(a, b) {
    const box = el('p', 'mbti-shared-note');
    box.append(el('strong', '', 'You opened a shared pairing: '));
    box.append(document.createTextNode(`${a} + ${b}. The link carried the two type codes only — nothing about either of you. `));
    const again = el('button', 'mbti-shared-again');
    again.type = 'button';
    again.textContent = 'Pick other types';
    again.addEventListener('click', () => {
      box.remove();
      const form = document.getElementById('mbti-match-form');
      if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      mySelect.focus({ preventScroll: true });
    });
    box.append(again);
    return box;
  }

  mySelect.addEventListener('change', () => { markPairChips(); render(); });
  otherSelect.addEventListener('change', () => { markPairChips(); render(); });

  /* Result card image: type codes, score and one line each.
     Only the two four-letter codes and the tier text are drawn — no birth data,
     no link parameters and nothing the visitor typed. */
  function cardFont(weight, size) {
    return weight + ' ' + size + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans KR", "Apple SD Gothic Neo", Roboto, sans-serif';
  }
  function cardRound(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach(function (w) {
      const next = line ? line + ' ' + w : w;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = w;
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

  function buildResultCard(a, b) {
    const info = score(a, b);
    const grade = info.grade;
    const tier = info.tier;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    const left = 76;
    const ink = '#16241d';
    const muted = '#5b6b60';
    const tierColor = ['#1f6b4a', '#276a4c', '#7d6a1f', '#a4552d', '#8a4a33'][tier] || '#1f6b4a';

    ctx.fillStyle = '#f6f5ee';
    ctx.fillRect(0, 0, 1080, 1350);
    const wash = ctx.createRadialGradient(540, 0, 60, 540, 0, 760);
    wash.addColorStop(0, 'rgba(47, 107, 79, 0.16)');
    wash.addColorStop(1, 'rgba(47, 107, 79, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1080, 620);

    /* brand row */
    cardRound(ctx, left, 68, 66, 66, 18);
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(left + 26, 86);
    ctx.lineTo(left + 26, 116);
    ctx.lineTo(left + 50, 101);
    ctx.closePath();
    ctx.fillStyle = '#0b1220';
    ctx.fill();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = cardFont(800, 40);
    ctx.fillText('notopened', left + 84, 101);

    ctx.textBaseline = 'top';
    ctx.font = cardFont(800, 62);
    ctx.fillStyle = ink;
    ctx.fillText('MBTI pairing', left, 182);
    ctx.font = cardFont(600, 30);
    ctx.fillStyle = muted;
    ctx.fillText('A conversation prompt, not a test result', left, 262);

    /* score block */
    cardRound(ctx, left, 330, 1080 - left * 2, 250, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(22, 36, 29, 0.10)';
    cardRound(ctx, left, 330, 1080 - left * 2, 250, 28);
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = cardFont(800, 76);
    ctx.fillText(a + ' + ' + b, left + 40, 420);
    ctx.font = cardFont(800, 108);
    ctx.fillStyle = tierColor;
    ctx.fillText(String(grade[0]), left + 40, 520);
    const numW = ctx.measureText(String(grade[0])).width;
    ctx.font = cardFont(600, 36);
    ctx.fillStyle = muted;
    ctx.fillText('/ 100', left + 52 + numW, 532);
    const badgeText = grade[1];
    ctx.font = cardFont(800, 40);
    const bw = ctx.measureText(badgeText).width + 72;
    cardRound(ctx, 1080 - left - 40 - bw, 486, bw, 78, 39);
    ctx.fillStyle = 'rgba(47, 107, 79, 0.10)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = tierColor;
    cardRound(ctx, 1080 - left - 40 - bw, 486, bw, 78, 39);
    ctx.stroke();
    ctx.fillStyle = tierColor;
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, 1080 - left - 40 - bw + 36, 526);

    /* two type cards */
    let y = 618;
    const cardW = (1080 - left * 2 - 24) / 2;
    [a, b].forEach(function (t, i) {
      const x = left + i * (cardW + 24);
      cardRound(ctx, x, y, cardW, 412, 26);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(22, 36, 29, 0.10)';
      cardRound(ctx, x, y, cardW, 412, 26);
      ctx.stroke();

      ctx.textBaseline = 'top';
      ctx.fillStyle = '#1f6b4a';
      ctx.font = cardFont(800, 64);
      ctx.fillText(t, x + 32, y + 34);

      ctx.fillStyle = ink;
      ctx.font = cardFont(700, 34);
      wrapLines(ctx, TYPES[t][0], cardW - 64, 2).forEach(function (line, n) {
        ctx.fillText(line, x + 32, y + 126 + n * 44);
      });

      ctx.fillStyle = muted;
      ctx.font = cardFont(500, 31);
      wrapLines(ctx, TYPES[t][1], cardW - 64, 5).forEach(function (line, n) {
        ctx.fillText(line, x + 32, y + 226 + n * 42);
      });

      ctx.font = cardFont(700, 28);
      let chipX = x + 32;
      const chipY = y + 348;
      TYPE_TAGS[t].forEach(function (tag) {
        const tw = ctx.measureText(tag).width + 40;
        if (chipX + tw > x + cardW - 32) return;
        cardRound(ctx, chipX, chipY, tw, 52, 26);
        ctx.fillStyle = 'rgba(47, 107, 79, 0.10)';
        ctx.fill();
        ctx.fillStyle = '#1f6b4a';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, chipX + 20, chipY + 27);
        ctx.textBaseline = 'top';
        chipX += tw + 10;
      });
    });

    /* one line under the cards */
    ctx.textBaseline = 'top';
    ctx.fillStyle = ink;
    ctx.font = cardFont(600, 30);
    wrapLines(ctx, oneLineFor(a, b), 1080 - left * 2, 4).forEach(function (line, n) {
      ctx.fillText(line, left, 1064 + n * 42);
    });

    /* footer */
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = cardFont(600, 30);
    ctx.fillStyle = muted;
    ctx.fillText('notopened.com/en/mbti', 540, 1290);

    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) { resolve(blob); }, 'image/png');
    });
  }

  function saveResultCard() {
    const a = mySelect.value, b = otherSelect.value;
    if (!a || !b) return;
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Drawing the card…';
    }
    const done = function (msg) {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save result card (PNG)';
      }
      if (msg) status.textContent = msg;
    };
    buildResultCard(a, b).then(function (blob) {
      if (!blob) { done('This browser could not build the image.'); return; }
      let url = '';
      try { url = URL.createObjectURL(blob); } catch (e) { done('This browser could not build the image.'); return; }
      const link = document.createElement('a');
      link.href = url;
      link.download = 'notopened-mbti-' + a + '-' + b + '.png';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 4000);
      done('Saved a PNG of the pairing card — it holds the two type codes only.');
    }).catch(function () {
      done('Could not build the image. Try again in a moment.');
    });
  }

  if (copy) copy.addEventListener('click', async () => {
    const a = mySelect.value, b = otherSelect.value;
    if (!a || !b) return;
    const url = `${location.origin}/en/mbti/?a=${a}&b=${b}#match`;
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copied. It carries the two types and nothing else.';
    } catch (e) {
      status.textContent = url;
    }
  });
  share.addEventListener('click', async () => {
    const a = mySelect.value, b = otherSelect.value;
    if (!a || !b) return;
    const { grade } = score(a, b);
    const url = `${location.origin}/en/mbti/?a=${a}&b=${b}#match`;
    const text = `My MBTI pairing: ${a} + ${b} — ${grade[0]}/100, “${grade[1]}”. What do we get?`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'MBTI pairing', text, url });
        status.textContent = 'Invite sent. The link carries the two types and nothing else.';
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      status.textContent = 'Invite text and link copied. It carries the two types and nothing else.';
    } catch (e) {
      status.textContent = url;
    }
  });
  const example = document.getElementById('mbti-example');
  if (saveBtn) saveBtn.addEventListener('click', saveResultCard);
  if (example) example.addEventListener('click', () => {
    mySelect.value = 'ENFP';
    otherSelect.value = 'INTJ';
    markPairChips();
    render();
  });

  // 2026-12-11 1차: 자주 묻는 궁합 칩 — 누르면 두 유형이 선택되고 결과가 바로 열린다.
  const pairChips = Array.prototype.slice.call(document.querySelectorAll('.mbti-pair-chip'));
  function markPairChips() {
    const now = `${mySelect.value}-${otherSelect.value}`;
    const reversed = `${otherSelect.value}-${mySelect.value}`;
    pairChips.forEach(chip => {
      const pair = chip.getAttribute('data-pair');
      chip.setAttribute('aria-pressed', pair === now || pair === reversed ? 'true' : 'false');
    });
  }
  pairChips.forEach(chip => chip.addEventListener('click', () => {
    const pair = (chip.getAttribute('data-pair') || '').split('-');
    if (!TYPES[pair[0]] || !TYPES[pair[1]]) return;
    mySelect.value = pair[0];
    otherSelect.value = pair[1];
    markPairChips();
    render();
  }));

  prefill();
  markPairChips();
  const arrivedFromLink = openedFromLink;
  if (mySelect.value && otherSelect.value) render();
  else status.textContent = 'Choose both types to see the pairing.';
  if (arrivedFromLink) {
    /* 해시(#match)로 들어와도 결과가 보이게 한 번 더 맞춘다 — 브라우저의 해시 이동 뒤에 실행된다. */
    /* 해시를 먼저 지워 브라우저가 #match로 되돌리는 것을 막고, 결과로 직접 맞춘다. */
    if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    const target = document.getElementById('mbti-result') || document.getElementById('match');
    if (target) {
      const fit = () => {
        const rect = target.getBoundingClientRect();
        window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - 12) });
      };
      /* 화면이 다 그려진 뒤 한 번 더 맞춘다 — 해시(#match) 이동이 늦게 와도 결과가 보이게. */
      window.setTimeout(fit, 60);
      window.addEventListener('load', () => window.setTimeout(fit, 120));
      window.setTimeout(fit, 450);
    }
  }
})();
