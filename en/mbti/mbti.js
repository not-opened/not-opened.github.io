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
  const TYPE_KEYS = Object.keys(TYPES);
  const mySelect = document.getElementById('mbti-you');
  const otherSelect = document.getElementById('mbti-them');
  const result = document.getElementById('mbti-result');
  const status = document.getElementById('mbti-status');
  const share = document.getElementById('mbti-share');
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

  function render() {
    const a = mySelect.value, b = otherSelect.value;
    if (!a || !b) {
      result.hidden = true;
      status.textContent = 'Choose both types to see the pairing.';
      share.hidden = true;
      return;
    }
    const { same, grade } = score(a, b);
    const tips = [];
    const caution = [];
    const shared = [];

    // Energy
    if (a[0] !== b[0]) {
      tips.push('Plan the evening by halves: one of you recharges with people, the other with quiet. Agree on when the quiet starts.');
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

    result.replaceChildren();
    result.hidden = false;

    const head = el('div', 'mbti-pair-head');
    head.append(el('p', 'mbti-pair-types', `${a} + ${b}`));
    head.append(el('p', 'mbti-pair-score-row'));
    const scoreRow = head.querySelector('.mbti-pair-score-row');
    scoreRow.append(el('strong', 'mbti-pair-score', String(grade[0])));
    scoreRow.append(el('span', 'mbti-pair-grade', grade[1]));
    const meter = el('div', 'mbti-pair-meter');
    const fill = el('span');
    fill.style.width = grade[0] + '%';
    meter.append(fill);
    head.append(meter);
    head.append(el('p', 'mbti-pair-note', grade[2]));
    result.append(head);

    const cols = el('div', 'mbti-pair-cols');
    const click = el('section', 'mbti-pair-col');
    click.append(el('h3', '', 'Where you click'));
    click.append(list(shared));
    const talk = el('section', 'mbti-pair-col');
    talk.append(el('h3', '', 'How to talk'));
    talk.append(list(tips));
    const care = el('section', 'mbti-pair-col');
    care.append(el('h3', '', 'Watch for'));
    care.append(list(caution.length ? caution : ['Nothing structural — the usual care about time and tone is enough.']));
    cols.append(click, talk, care);
    result.append(cols);

    const who = el('p', 'mbti-pair-who');
    who.textContent = `${a} is ${TYPES[a][0]}. ${TYPES[a][1]} ${b} is ${TYPES[b][0]}. ${TYPES[b][1]}`;
    result.append(who);
    result.append(el('p', 'mbti-pair-foot', 'This is a conversation aid built on the four letter pairs, not a verdict on two people. The Myers & Briggs Foundation itself does not rank type pairings, and no score here predicts whether a friendship or a relationship will work.'));

    status.textContent = '';
    share.hidden = false;
  }

  function prefill() {
    const params = new URLSearchParams(location.search);
    const a = (params.get('a') || '').toUpperCase();
    const b = (params.get('b') || '').toUpperCase();
    if (TYPES[a]) mySelect.value = a;
    if (TYPES[b]) otherSelect.value = b;
  }

  mySelect.addEventListener('change', render);
  otherSelect.addEventListener('change', render);
  share.addEventListener('click', async () => {
    const url = `${location.origin}/en/mbti/?a=${mySelect.value}&b=${otherSelect.value}#match`;
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copied. It carries the two types and nothing else.';
    } catch (e) {
      status.textContent = url;
    }
  });
  const example = document.getElementById('mbti-example');
  if (example) example.addEventListener('click', () => {
    mySelect.value = 'ENFP';
    otherSelect.value = 'INTJ';
    render();
  });

  prefill();
  if (mySelect.value && otherSelect.value) render();
  else status.textContent = 'Choose both types to see the pairing.';
})();
