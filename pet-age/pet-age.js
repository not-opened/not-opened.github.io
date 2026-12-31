/* notopened 반려동물 나이 계산기 (/pet-age/) — 2026-12-31 1차 MVP
   순수 브라우저 계산(서버 0 · 저장 0). 입력값은 textContent로만 표시하고 innerHTML을 쓰지 않는다. */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  // ── AAHA·Zoetis '생리학적 나이' 표 (2019) — Dog Owner's Home Veterinary Handbook 부록 B ──
  // 체급 열: 소형(≤20lb ≈ ≤9.07kg), 중형(21–50lb ≈ 9.52–22.7kg), 대형(51–90lb ≈ 23.1–40.8kg)
  var DOG_TABLE = {
    small:  { 2: 24, 3: 28, 4: 32, 5: 36, 6: 40, 7: 44, 8: 48, 9: 52, 10: 56, 11: 60, 12: 64, 13: 68, 14: 72, 15: 76, 16: 80, 17: 84, 18: 88, 19: 92, 20: 96 },
    medium: { 2: 24, 3: 28, 4: 33, 5: 37, 6: 42, 7: 47, 8: 51, 9: 56, 10: 60, 11: 65, 12: 69, 13: 74, 14: 78, 15: 83, 16: 87, 17: 92, 18: 96, 19: 101, 20: 105 },
    large:  { 2: 24, 3: 30, 4: 35, 5: 40, 6: 45, 7: 50, 8: 55, 9: 61, 10: 66, 11: 72, 12: 77, 13: 82, 14: 88, 15: 93, 16: 99, 17: 104, 18: 109, 19: 115, 20: 120 }
  };
  var DOG_TAIL_SLOPE = { small: 4, medium: 5, large: 6 };
  var DOG_MAX_ROW = 20;

  var SIZE_LABEL = {
    small: '소형 (~10kg)',
    medium: '중형 (10~25kg)',
    large: '대형 (25kg+)'
  };
  var SIZE_SHORT = { small: '소형', medium: '중형', large: '대형' };

  // ── 건강 체크포인트 (AAHA·AAFP·AVMA 공개 가이드라인 요약, 일반 안내) ──
  var CHECKPOINTS = {
    dog: {
      puppy: [
        ['예방접종 시리즈', '생후 6~16주 사이에 여러 차례 접종하고, 광견병 접종 시기와 다음 부스터 일정을 수의사와 정하세요.'],
        ['구충·외부기생충 예방', '어린 강아지는 정기 구충이 필요해요. 심장사상충 예방은 수의사가 정한 시기에 시작하세요.'],
        ['사회화와 훈련', '생후 3~14주가 사회화의 핵심 시기예요. 안전한 환경에서 사람·소리·다른 동물에 익숙해지게 해 주세요.'],
        ['성장 속도에 맞춘 영양', '체급에 따라 성장 속도가 달라요. 급한 살찌우기는 관절에 부담이 될 수 있으니 사료량은 수의사와 상담하세요.']
      ],
      young: [
        ['연 1회 이상 건강검진', 'AAHA·AVMA 예방의료 지침은 모든 반려견에게 연 1회 이상 건강검진을 권장합니다.'],
        ['예방접종 부스터·기생충 예방', '1차 접종 후 부스터 일정과 심장사상충·외부기생충 예방 주기를 확인하세요.'],
        ['체중 관리', '중성화 후 살이 찌기 쉬워요. 한 달에 한 번 체중을 재고 갈비뼈가 만져지는지 확인하세요.'],
        ['치아 점검', '치석이 쌓이기 시작하는 시기예요. 양치 습관을 들이고 1년에 한 번 구강 점검을 받으세요.']
      ],
      adult: [
        ['연 1회 건강검진·기초 혈액검사', '혈액·소변 검사로 우리 아이의 정상 수치를 기록해 두면 나중에 변화를 알아채기 쉬워요.'],
        ['치석·치주 관리', '스케일링이 필요한지, 집에서 양치·덴탈 간식이 맞는지 수의사와 상담하세요.'],
        ['관절·체중 관리', '적정 체중을 유지하고 미끄러운 바닥·높은 계단을 줄이면 관절 부담을 낮출 수 있어요.'],
        ['피부·귀·눈 점검', '귀 냄새, 긁는 행동, 눈곱 같은 작은 변화를 기록해 두고 검진 때 알려 주세요.']
      ],
      senior: [
        ['6개월마다 검진', 'AAHA·AVMA는 시니어 반려견에게 더 잦은 검진을 권장합니다. 6개월 간격으로 혈액·소변 검사를 받아 보세요.'],
        ['관절과 근육 살펴보기', '일어서기·계단·산책을 망설이면 관절 통증 신호일 수 있어요. 미끄럼 방지 매트와 낮은 침대가 도움이 됩니다.'],
        ['심장·신장·치아 점검', '시니어에게 흔한 심장·신장·치주 문제는 조기 발견이 중요해요. 검진 때 청진과 구강을 꼭 확인하세요.'],
        ['인지·행동 변화 관찰', '밤에 서성임, 이름 반응 저하, 배변 실수 같은 변화는 수의사에게 알려 주세요.'],
        ['운동과 사료 조정', '같은 산책이라도 짧게 자주, 사료량과 단백질·인 함량은 수의사와 상담해 조정하세요.']
      ]
    },
    cat: {
      kitten: [
        ['예방접종 시리즈', '생후 6~16주 사이 허피스·칼리시·범백 접종을 여러 차례 받아요. 백혈병(FeLV) 검사·접종은 생활 환경에 따라 수의사와 상담하세요.'],
        ['구충·외부기생충 예방', '새끼 고양이는 정기 구충이 필요해요. 벼룩·진드기 예방도 수의사가 정한 시기에 시작하세요.'],
        ['중성화 상담', '생후 5~6개월 전후가 일반적인 상담 시기예요. 실내 생활 여부에 따라 수의사와 결정하세요.'],
        ['환경 적응·사회화', '조용한 공간과 스크래처·숨을 곳을 마련해 주면 새 환경에 적응하기 쉬워요.']
      ],
      young: [
        ['연 1회 이상 건강검진', '2021 AAHA/AAFP 가이드라인은 모든 고양이에게 연 1회 이상 검진을 권장합니다.'],
        ['예방접종 부스터·기생충 예방', '부스터 일정과 심장사상충·외부기생충 예방 주기를 수의사와 확인하세요.'],
        ['비만 예방', '고양이는 살이 찌기 쉬워요. 하루 사료량을 지키고 장난감·캣타워로 자주 움직이게 해 주세요.'],
        ['치아·구강 점검', '치주질환은 고양이에게 흔해요. 입 냄새·침 흘림이 있으면 검진 때 구강을 확인하세요.']
      ],
      mature: [
        ['연 1회 검진 + 1~2년마다 혈액·소변 검사', 'AAFP 가이드라인은 성묘(7~10세)에게 1~2년마다 혈액·소변 검사를 권장합니다.'],
        ['신장·갑상선 살피기', '물을 많이 마시거나 화장실을 자주 가면 신장병·갑상선항진증 신호일 수 있어요.'],
        ['관절·점프 살펴보기', '높은 곳에 덜 오르거나 점프를 망설이면 관절 통증 신호일 수 있어요. 계단·발판을 만들어 주세요.'],
        ['체중·근육량 점검', '등뼈·어깨·허벅지의 근육이 빠졌는지 검진 때 함께 확인하세요.']
      ],
      senior: [
        ['6개월마다 검진', 'AAFP는 시니어 고양이에게 최소 6개월마다 검진을 권장합니다. 만성질환이 있으면 더 자주 확인하세요.'],
        ['혈액·소변·T4·혈압 검사', '신장 지표·갑상선 호르몬(T4)·혈압 검사를 정기적으로 받아 초기 변화를 잡으세요.'],
        ['화장실·물 섭취 변화 관찰', '소변량·횟수, 물 마시는 양, 밤 울음·배변 실수는 질환 신호일 수 있어요.'],
        ['편안한 휴식처와 낮은 발판', '따뜻하고 조용한 곳, 낮은 화장실·식수대를 여러 곳에 두면 움직임이 편해져요.'],
        ['치아·관절 관리', '치아 흡수·관절 통증은 겉으로 잘 드러나지 않아요. 검진 때 구강과 보행을 확인하세요.']
      ]
    }
  };

  // ── 상태 ──
  var state = { species: 'dog', size: 'small', mode: 'date' };
  var last = null;

  // ── 계산 함수 ──
  function dogHumanAge(years, size) {
    if (!(years > 0)) return 0;
    if (years <= 0.5) return years * 20;                       // 0 → 0, 6개월 → 10세
    if (years <= 1) return 10 + (years - 0.5) * 10;            // 6개월 10 → 1세 15
    if (years <= 2) return 15 + (years - 1) * 9;               // 1세 15 → 2세 24
    var t = DOG_TABLE[size] || DOG_TABLE.small;
    if (years >= DOG_MAX_ROW) return t[DOG_MAX_ROW] + (years - DOG_MAX_ROW) * (DOG_TAIL_SLOPE[size] || 4);
    var lo = Math.floor(years);
    if (lo < 2) lo = 2;
    var hi = lo + 1;
    return t[lo] + (t[hi] - t[lo]) * (years - lo);
  }

  function catHumanAge(years) {
    if (!(years > 0)) return 0;
    if (years <= 0.25) return years * 16;                      // 3개월 → 4세
    if (years <= 0.5) return 4 + (years - 0.25) * 24;          // 3개월 4 → 6개월 10
    if (years <= 1) return 10 + (years - 0.5) * 10;            // 6개월 10 → 1세 15
    if (years <= 2) return 15 + (years - 1) * 9;               // 1세 15 → 2세 24
    return 24 + (years - 2) * 4;                               // 이후 연 4세
  }

  function humanAge(years) {
    return state.species === 'dog' ? dogHumanAge(years, state.size) : catHumanAge(years);
  }

  function ucsdHumanAge(years) {
    if (!(years >= 0.3)) return null;
    return 16 * Math.log(years) + 31;
  }

  function dogSeniorAge(size) {
    return size === 'large' ? 5 : size === 'medium' ? 6 : 7;
  }

  function getStage(species, size, years) {
    if (species === 'dog') {
      if (years < 1) return { key: 'puppy', label: '퍼피', range: '1세 미만', desc: '빠르게 자라는 시기예요. 예방접종 시리즈와 사회화, 구충이 가장 중요합니다.' };
      if (years < 3) return { key: 'young', label: '청년기', range: '1~3세', desc: '성장이 거의 끝나고 신체·사회성이 완성되는 시기예요. 1년마다 검진으로 기초값을 쌓아 두세요.' };
      var seniorAt = dogSeniorAge(size);
      if (years < seniorAt) return { key: 'adult', label: '성견', range: '3세 ~ 시니어 전 (' + SIZE_SHORT[size] + ' ' + seniorAt + '세 전)', desc: '성인기예요. 1년마다 건강검진과 혈액·소변 검사로 변화를 살펴보고 치아·관절을 챙기세요.' };
      return { key: 'senior', label: '시니어', range: SIZE_SHORT[size] + ' ' + seniorAt + '세 이상', desc: '예상 수명의 마지막 25% 구간으로 보는 시기예요. 6개월 간격 검진과 관절·심장·신장·인지 변화 관찰을 권장합니다.' };
    }
    if (years < 1) return { key: 'kitten', label: '키튼', range: '1세 미만', desc: '예방접종 시리즈와 사회화, 중성화 상담이 필요한 시기예요.' };
    if (years < 7) return { key: 'young', label: '청년기', range: '1~6세', desc: '성묘가 된 청년기예요. 비만 예방과 연 1회 이상 정기 검진이 중요해요.' };
    if (years <= 10) return { key: 'mature', label: '성묘', range: '7~10세 (성인기)', desc: '성인기 후반이에요. 신장·갑상선·치아·관절을 주의 깊게 살피고 1~2년마다 혈액·소변 검사를 받아 보세요.' };
    return { key: 'senior', label: '시니어', range: '11세 이상', desc: '시니어예요. 최소 6개월마다 검진과 혈액·소변·T4·혈압 검사를 권장합니다.' };
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function ageTextFromMonths(months, days) {
    if (days !== null && days !== undefined && days < 60) return '생후 ' + days + '일';
    var y = Math.floor(months / 12), m = months % 12;
    if (y <= 0) return '생후 ' + m + '개월';
    return '만 ' + y + '세' + (m > 0 ? ' ' + m + '개월' : '');
  }

  // ── 입력 읽기/검증 ──
  function showInputMsg(text) {
    var el = $('input-msg');
    if (!text) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false;
    el.textContent = text;
  }

  function readInput() {
    var name = ($('pet-name').value || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    if (state.mode === 'date') {
      var v = $('birth-date').value;
      if (!v) return { error: '생년월일을 입력해 주세요. 생일을 모르면 ‘나이 직접 입력’ 탭을 이용하세요.' };
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      if (!m) return { error: '생년월일 형식을 다시 확인해 주세요.' };
      var by = parseInt(m[1], 10), bm = parseInt(m[2], 10), bd = parseInt(m[3], 10);
      var b = new Date(by, bm - 1, bd);
      if (b.getFullYear() !== by || b.getMonth() !== bm - 1 || b.getDate() !== bd) return { error: '달력에 없는 날짜예요. 생년월일을 다시 확인해 주세요.' };
      var now = new Date();
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (b.getTime() > today.getTime()) return { error: '생년월일이 오늘보다 뒤입니다. 다시 확인해 주세요.' };
      var days = Math.floor((today.getTime() - b.getTime()) / 86400000);
      var months = (today.getFullYear() - by) * 12 + (today.getMonth() + 1 - bm) - (today.getDate() < bd ? 1 : 0);
      if (months > 480) return { error: '40세가 넘는 나이는 계산할 수 없어요. 생년월일을 다시 확인해 주세요.' };
      return { name: name, months: months, days: days, years: months / 12, source: 'date', birth: v, inputY: null, inputM: null };
    }
    var ys = ($('age-years').value || '').trim(), ms = ($('age-months').value || '').trim();
    if (ys === '' && ms === '') return { error: '나이를 입력해 주세요. 예: 3년 6개월' };
    var y = ys === '' ? 0 : Number(ys), mo = ms === '' ? 0 : Number(ms);
    if (!isFinite(y) || !isFinite(mo) || Math.floor(y) !== y || Math.floor(mo) !== mo) return { error: '나이는 숫자로 입력해 주세요. (년·개월은 정수)' };
    if (y < 0 || mo < 0) return { error: '나이는 0보다 커야 해요.' };
    if (mo > 11) return { error: '개월은 0~11 사이로 입력해 주세요. 12개월 이상은 ‘년’에 더해 주세요.' };
    if (y > 40) return { error: '나이는 40세까지 계산할 수 있어요.' };
    var total = y * 12 + mo;
    if (total <= 0) return { error: '0보다 큰 나이를 입력해 주세요. (예: 3년 6개월)' };
    return { name: name, months: total, days: null, years: total / 12, source: 'age', birth: null, inputY: y, inputM: mo };
  }

  // ── 결과 그리기 ──
  function render() {
    var inp = readInput();
    if (inp.error) { showInputMsg(inp.error); return false; }
    showInputMsg('');

    var years = inp.years;
    var human = humanAge(years);
    var humanR = Math.max(0, Math.round(human));
    var stage = getStage(state.species, state.size, years);
    var speciesName = state.species === 'dog' ? '강아지' : '고양이';
    var speciesBadge = state.species === 'dog' ? '강아지 · ' + SIZE_SHORT[state.size] + (state.size === 'small' ? ' (~10kg)' : state.size === 'medium' ? ' (10~25kg)' : ' (25kg+)') : '고양이';

    last = {
      name: inp.name,
      species: state.species,
      size: state.size,
      speciesName: speciesName,
      speciesBadge: speciesBadge,
      months: inp.months,
      days: inp.days,
      years: years,
      ageText: ageTextFromMonths(inp.months, inp.days),
      human: humanR,
      stage: stage,
      source: inp.source,
      birth: inp.birth,
      inputY: inp.inputY,
      inputM: inp.inputM
    };

    $('res-name').textContent = inp.name || speciesName;
    $('res-species').textContent = speciesBadge;
    $('res-human').textContent = '약 ' + humanR + '세';
    $('res-sub').textContent = last.ageText + (last.birth ? ' (' + last.birth + ' 출생)' : '') + ' · 표 기준 환산';
    $('res-stage').textContent = '생애 단계 · ' + stage.label;
    $('res-stage-range').textContent = stage.range;
    $('res-stage-desc').textContent = stage.desc;

    var altEl = $('res-alt');
    if (state.species === 'dog') {
      var alt = ucsdHumanAge(years);
      if (alt !== null) {
        altEl.hidden = false;
        altEl.textContent = '참고 · UCSD DNA 메틸화 공식(라브라도 기준): 약 ' + Math.round(alt) + '세';
      } else { altEl.hidden = true; altEl.textContent = ''; }
    } else { altEl.hidden = true; altEl.textContent = ''; }

    var list = $('cp-list');
    while (list.firstChild) list.removeChild(list.firstChild);
    var items = CHECKPOINTS[state.species][stage.key] || [];
    for (var i = 0; i < items.length; i++) {
      var li = document.createElement('li');
      var no = document.createElement('span');
      no.className = 'cp-no'; no.setAttribute('aria-hidden', 'true'); no.textContent = String(i + 1);
      var box = document.createElement('div');
      var st = document.createElement('strong'); st.textContent = items[i][0];
      var tx = document.createElement('span'); tx.className = 'cp-txt'; tx.textContent = items[i][1];
      box.appendChild(st); box.appendChild(tx);
      li.appendChild(no); li.appendChild(box);
      list.appendChild(li);
    }

    $('result-empty').hidden = true;
    $('result-body').hidden = false;
    $('share-status').textContent = '';
    $('share-status').className = 'toast';

    syncUrl();
    return true;
  }

  // ── 공유 링크 ──
  function buildShareUrl() {
    if (!last) return 'https://notopened.com/pet-age/';
    var p = new URLSearchParams();
    p.set('sp', last.species);
    if (last.species === 'dog') p.set('sz', last.size);
    if (last.source === 'date') p.set('bd', last.birth);
    else { p.set('y', String(last.inputY)); p.set('mo', String(last.inputM)); }
    if (last.name) p.set('n', last.name);
    return location.origin + location.pathname + '?' + p.toString();
  }

  function syncUrl() {
    try {
      var url = buildShareUrl();
      if (url.indexOf('?') > -1) history.replaceState(null, '', url);
      else history.replaceState(null, '', location.pathname);
    } catch (e) { /* 무시 */ }
  }

  function shareText() {
    var who = last.name ? last.name : last.speciesName;
    return '[반려동물 나이 계산기] ' + who + ' (' + last.speciesBadge + ') · ' + last.ageText + ' → 사람 나이 약 ' + last.human + '세 · 생애 단계 ' + last.stage.label + ' · 정확한 건강 판단은 수의사와 상담하세요.';
  }

  function setToast(text, isErr) {
    var t = $('share-status');
    t.textContent = text;
    t.className = 'toast' + (isErr ? ' err' : '');
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyLink() {
    if (!last) { setToast('먼저 나이를 계산해 주세요.', true); return; }
    var url = buildShareUrl();
    var done = function () { setToast('링크를 복사했어요. 카톡·문자로 붙여넣어 보내 보세요.'); };
    var fail = function () {
      if (fallbackCopy(url)) done();
      else setToast('링크를 복사하지 못했어요. 주소창의 주소를 길게 눌러 복사해 주세요.', true);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(fail);
    } else fail();
  }

  function shareKakao() {
    if (!last) { setToast('먼저 나이를 계산해 주세요.', true); return; }
    var url = buildShareUrl();
    var text = shareText();
    if (navigator.share) {
      navigator.share({ title: '반려동물 나이 계산기 — ' + (last.name || last.speciesName), text: text, url: url })
        .then(function () { setToast('공유 창을 열었어요.'); })
        .catch(function (err) {
          if (err && err.name === 'AbortError') return;
          copyLink();
        });
    } else {
      copyLink();
    }
  }

  // ── 결과 카드 PNG (1080×1350) ──
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  var CARD_FONT = '"Noto Sans CJK KR","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  function setCardFont(ctx, weight, size) { ctx.font = weight + ' ' + size + 'px ' + CARD_FONT; }
  function fitSize(ctx, text, maxW, start, weight) {
    var s = start;
    setCardFont(ctx, weight, s);
    while (ctx.measureText(text).width > maxW && s > 24) { s -= 2; setCardFont(ctx, weight, s); }
    return s;
  }

  // 글자 단위 줄바꿈(한글은 어절이 길어도 글자 단위로 안전하게 나눔). maxLines를 넘으면 마지막 줄에 …
  function wrapByChars(ctx, text, maxW, maxLines) {
    var lines = [], cur = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      var test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur.length) {
        lines.push(cur);
        cur = ch;
        if (lines.length >= maxLines) {
          var lastLine = lines[maxLines - 1];
          while (lastLine.length && ctx.measureText(lastLine + '…').width > maxW) lastLine = lastLine.slice(0, -1);
          lines[maxLines - 1] = lastLine + '…';
          return lines;
        }
      } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawCard() {
    var W = 1080, H = 1350;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    if (!ctx) return null;

    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b1220');
    g.addColorStop(0.55, '#172644');
    g.addColorStop(1, '#0b1220');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var rg = ctx.createRadialGradient(W, 0, 20, W, 0, 520);
    rg.addColorStop(0, 'rgba(250,204,21,.22)');
    rg.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, 620);

    // 상단 라벨
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#facc15';
    setCardFont(ctx, 800, 40);
    ctx.fillText('반려동물 나이 계산기', W / 2, 108);
    ctx.fillStyle = '#abb8cd';
    setCardFont(ctx, 600, 28);
    ctx.fillText('notopened.com/pet-age', W / 2, 158);

    // 이름
    var displayName = last.name || last.speciesName;
    ctx.fillStyle = '#f8fafc';
    fitSize(ctx, displayName, 900, 104, 900);
    ctx.fillText(displayName, W / 2, 300);

    // 종류·나이
    var sub = last.speciesBadge + ' · ' + last.ageText;
    ctx.fillStyle = '#abb8cd';
    fitSize(ctx, sub, 920, 42, 600);
    ctx.fillText(sub, W / 2, 398);

    ctx.strokeStyle = 'rgba(255,255,255,.16)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(100, 470); ctx.lineTo(980, 470); ctx.stroke();

    // 사람 나이
    ctx.fillStyle = '#abb8cd';
    setCardFont(ctx, 700, 46);
    ctx.fillText('사람 나이 환산', W / 2, 566);

    var big = '약 ' + last.human + '세';
    ctx.fillStyle = '#facc15';
    fitSize(ctx, big, 920, 220, 900);
    ctx.fillText(big, W / 2, 730);

    // 생애 단계 pill
    var pillText = '생애 단계 · ' + last.stage.label;
    setCardFont(ctx, 900, 48);
    var tw = ctx.measureText(pillText).width;
    var pw = Math.min(W - 120, tw + 92), ph = 96, px = (W - pw) / 2, py = 858;
    ctx.fillStyle = '#facc15';
    rr(ctx, px, py, pw, ph, 48); ctx.fill();
    ctx.fillStyle = '#1a1403';
    ctx.fillText(pillText, W / 2, py + ph / 2 + 2);

    // 단계 안내 (2줄까지 줄바꿈)
    ctx.fillStyle = '#dbe4f5';
    setCardFont(ctx, 600, 36);
    var descLines = wrapByChars(ctx, last.stage.range + ' · ' + last.stage.desc, 920, 2);
    for (var li = 0; li < descLines.length; li++) ctx.fillText(descLines[li], W / 2, 1004 + li * 52);

    ctx.fillStyle = '#abb8cd';
    setCardFont(ctx, 600, 30);
    ctx.fillText('AAHA·AVMA 수의학 기준표 기반 참고용 추정', W / 2, 1128);
    ctx.fillText('정확한 건강 판단은 수의사와 상담하세요', W / 2, 1172);

    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.beginPath(); ctx.moveTo(100, 1226); ctx.lineTo(980, 1226); ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    setCardFont(ctx, 800, 38);
    ctx.fillText('무료 · 가입 없음 · 브라우저에서만 계산', W / 2, 1284);

    return c;
  }

  function saveCard() {
    if (!last) { setToast('먼저 나이를 계산해 주세요.', true); return; }
    var c = drawCard();
    if (!c) { setToast('이 브라우저에서는 카드 이미지를 만들 수 없어요.', true); return; }
    var safe = (last.name || last.speciesName).replace(/[^\w가-힣-]/g, '').slice(0, 20) || last.speciesName;
    var filename = 'pet-age-' + safe + '.png';
    var finish = function (blob) {
      if (!blob) { setToast('카드 이미지를 만들지 못했어요.', true); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      setToast('결과 카드를 PNG(1080×1350)로 저장했어요.');
    };
    if (c.toBlob) c.toBlob(finish, 'image/png');
    else {
      try {
        var a2 = document.createElement('a');
        a2.href = c.toDataURL('image/png'); a2.download = filename;
        document.body.appendChild(a2); a2.click(); document.body.removeChild(a2);
        setToast('결과 카드를 PNG(1080×1350)로 저장했어요.');
      } catch (e) { setToast('카드 이미지를 만들지 못했어요.', true); }
    }
  }

  // ── UI 탭/선택 ──
  function selectSpecies(sp, doRender) {
    state.species = sp === 'cat' ? 'cat' : 'dog';
    var dog = state.species === 'dog';
    $('tab-dog').setAttribute('aria-selected', dog ? 'true' : 'false');
    $('tab-cat').setAttribute('aria-selected', dog ? 'false' : 'true');
    $('tab-dog').tabIndex = dog ? 0 : -1;
    $('tab-cat').tabIndex = dog ? -1 : 0;
    $('panel-dog-size').hidden = !dog;
    if (doRender !== false && last) render();
  }

  function selectSize(sz, doRender) {
    if (sz !== 'small' && sz !== 'medium' && sz !== 'large') return;
    state.size = sz;
    var btns = document.querySelectorAll('.size-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-size') === sz ? 'true' : 'false');
    }
    if (doRender !== false && last) render();
  }

  function selectMode(mode, doRender) {
    state.mode = mode === 'age' ? 'age' : 'date';
    var date = state.mode === 'date';
    $('tab-date').setAttribute('aria-selected', date ? 'true' : 'false');
    $('tab-age').setAttribute('aria-selected', date ? 'false' : 'true');
    $('tab-date').tabIndex = date ? 0 : -1;
    $('tab-age').tabIndex = date ? -1 : 0;
    $('panel-date').hidden = !date;
    $('panel-age').hidden = date;
    if (doRender !== false && last) render();
  }

  // 탭 키보드 이동
  function wireTablist(ids) {
    for (var i = 0; i < ids.length; i++) {
      (function (idx) {
        var el = $(ids[idx]);
        el.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
          e.preventDefault();
          var next = e.key === 'ArrowRight' ? (idx + 1) % ids.length : e.key === 'ArrowLeft' ? (idx - 1 + ids.length) % ids.length : e.key === 'Home' ? 0 : ids.length - 1;
          $(ids[next]).focus();
          $(ids[next]).click();
        });
      })(i);
    }
  }

  // ── 초기화 ──
  function init() {
    var ds = $('birth-date');
    ds.max = todayStr();

    $('tab-dog').addEventListener('click', function () { selectSpecies('dog', true); });
    $('tab-cat').addEventListener('click', function () { selectSpecies('cat', true); });
    wireTablist(['tab-dog', 'tab-cat']);

    var btns = document.querySelectorAll('.size-btn');
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener('click', function () { selectSize(b.getAttribute('data-size'), true); });
      })(btns[i]);
    }

    $('tab-date').addEventListener('click', function () { selectMode('date', true); });
    $('tab-age').addEventListener('click', function () { selectMode('age', true); });
    wireTablist(['tab-date', 'tab-age']);

    $('btn-calc').addEventListener('click', function () {
      if (render()) {
        var rb = $('result-body');
        if (rb && rb.scrollIntoView) { try { rb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
      }
    });
    $('btn-copy').addEventListener('click', copyLink);
    $('btn-share').addEventListener('click', shareKakao);
    $('btn-card').addEventListener('click', saveCard);

    ['birth-date', 'age-years', 'age-months', 'pet-name'].forEach(function (id) {
      $(id).addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); $('btn-calc').click(); }
      });
    });

    // URL 쿼리로 들어온 경우 채워서 바로 계산
    var q;
    try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
    if (q) {
      var sp = q.get('sp');
      var sz = q.get('sz');
      var bd = q.get('bd');
      var y = q.get('y');
      var mo = q.get('mo');
      var n = q.get('n');
      var hadAge = false;
      if (sp === 'cat') selectSpecies('cat', false);
      else if (sp === 'dog') selectSpecies('dog', false);
      if (sz === 'small' || sz === 'medium' || sz === 'large') selectSize(sz, false);
      if (n) $('pet-name').value = String(n).slice(0, 20);
      if (bd && /^\d{4}-\d{2}-\d{2}$/.test(bd)) {
        selectMode('date', false);
        $('birth-date').value = bd;
        hadAge = true;
      } else if (y !== null || mo !== null) {
        selectMode('age', false);
        if (y !== null && /^\d{1,2}$/.test(y)) $('age-years').value = y;
        if (mo !== null && /^\d{1,2}$/.test(mo)) $('age-months').value = mo;
        hadAge = true;
      }
      if (hadAge) render();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
