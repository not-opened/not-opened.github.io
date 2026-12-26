/* notopened 급여·근로 계산기 — 화면 연결 스크립트 (2026-12-26 1차 MVP)
   모든 계산은 pay-core.js의 순수 함수로 브라우저 안에서만 실행. 서버 전송·저장 없음. */
(function () {
  'use strict';
  var C = window.PayCalc;
  if (!C) return;

  function $(id) { return document.getElementById(id); }
  function won(n) {
    var v = Math.round(Number(n) || 0);
    var neg = v < 0; v = Math.abs(v);
    return (neg ? '-' : '') + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function wonUnit(n) { return won(n) + '원'; }
  function hours(h) {
    var v = Math.round((Number(h) || 0) * 100) / 100;
    return String(v).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  }
  function num(el, fallback) {
    if (!el) return fallback || 0;
    var v = parseFloat(String(el.value).replace(/[,\s]/g, ''));
    return isFinite(v) ? v : (fallback || 0);
  }
  function setText(id, text) { var el = $(id); if (el) el.textContent = text; }
  function setMsg(id, cls, html) {
    var el = $(id); if (!el) return;
    el.className = 'msg ' + cls;
    el.innerHTML = html;
    el.hidden = false;
  }

  /* 숫자 입력칸: 입력할 때마다 콤마 서식 (값 자체는 숫자만 남긴다) */
  function decorateNumberInputs() {
    document.querySelectorAll('input[data-comma]').forEach(function (el) {
      el.addEventListener('input', function () {
        var digits = String(el.value).replace(/[^\d]/g, '');
        el.value = digits === '' ? '' : won(parseFloat(digits));
      });
    });
  }

  /* ===================== 1) 시급·월급 계산기 ===================== */
  function initHourly() {
    var wageEl = $('hw-wage'), dayEl = $('hw-day'), daysEl = $('hw-days'), holEl = $('hw-holiday');
    if (!wageEl) return;

    function render() {
      var wage = num(wageEl), perDay = num(dayEl), perWeek = num(daysEl);
      var include = !!(holEl && holEl.checked);
      var r = C.calcHourlyPay({ hourlyWage: wage, hoursPerDay: perDay, daysPerWeek: perWeek, includeHolidayPay: include });

      setText('hw-main-label', include && r.holidayEligible ? '월 환산 급여 (주휴수당 포함 · 세전)' : (include ? '월 환산 급여 (세전)' : '월 환산 급여 (주휴수당 제외 · 세전)'));
      setText('hw-main', won(r.monthlyPay) + '원');
      setText('hw-main-sub', '월 환산 ' + r.monthlyHours + '시간 기준 · 주 ' + hours(r.weeklyHours) + '시간');

      setText('hw-out-wage', wonUnit(r.hourlyWage));
      setText('hw-out-daily', wonUnit(r.dailyPay));
      setText('hw-out-daily-sub', '하루 ' + hours(r.hoursPerDay) + '시간');
      setText('hw-out-weekly', wonUnit(r.weeklyPay));
      setText('hw-out-weekly-sub', include && r.weeklyHolidayPay > 0
        ? '소정근로 ' + won(r.baseWeeklyPay) + '원 + 주휴 ' + won(r.weeklyHolidayPay) + '원'
        : '주 ' + hours(r.weeklyHours) + '시간 × 시급');
      setText('hw-out-holiday-hours', hours(r.includedHolidayHours) + '시간');
      setText('hw-out-holiday', wonUnit(r.weeklyHolidayPay));
      setText('hw-out-month-hours', r.monthlyHours + '시간');
      setText('hw-out-annual', wonUnit(r.annualPay));

      // 최저임금 배지
      var badge = $('hw-badge');
      if (badge) {
        if (r.meetsMinWage) {
          badge.className = 'badge ok';
          badge.textContent = '✓ 2027 최저임금 10,700원 이상';
        } else {
          badge.className = 'badge bad';
          badge.textContent = '⚠ 2027 최저임금 미달 (' + won(r.shortfallPerHour) + '원 부족)';
        }
      }

      // 안내 문구
      var msgs = [];
      var cls = 'ok';
      if (!r.meetsMinWage) {
        cls = 'bad';
        msgs.push('<strong>2027년 최저임금(시간급 10,700원)보다 ' + won(r.shortfallPerHour) + '원 낮아요.</strong> 월 환산으로 약 ' + won(r.monthlyShortfall) + '원 부족합니다. 최저임금은 주휴수당을 제외한 시간급 기준으로 비교합니다.');
      } else {
        msgs.push('<strong>2027년 최저임금(시간급 10,700원)을 충족합니다.</strong> 최저임금은 주휴수당을 제외한 시간급 기준으로 비교하며, 2027-01-01부터 12-31까지 적용됩니다.');
      }
      if (r.weeklyHours > 0 && !r.holidayEligible) {
        if (cls === 'ok') cls = 'warn';
        msgs.push('주 ' + hours(r.weeklyHours) + '시간은 주 15시간 미만이라 주휴수당이 발생하지 않습니다.');
      }
      if (!include && r.holidayEligible) {
        if (cls === 'ok') cls = 'warn';
        msgs.push('주휴수당을 빼고 계산했습니다. 주휴수당(주 ' + hours(r.holidayHours) + '시간분 ' + wonUnit(r.holidayHours * r.hourlyWage) + ')을 더하면 주급·월급이 올라갑니다.');
      }
      if (r.overtimeHours > 0) {
        if (cls === 'ok') cls = 'warn';
        msgs.push('주 40시간을 넘는 <strong>' + hours(r.overtimeHours) + '시간</strong>은 연장근로에 해당해 가산수당(통상 시급의 1.5배 등)이 별도로 붙습니다. 이 계산에는 연장 가산수당을 넣지 않았습니다.');
      }
      if (perDay <= 0 || perWeek <= 0 || wage <= 0) {
        cls = 'warn';
        msgs = ['시급과 근무시간을 0보다 크게 입력하면 결과가 계산됩니다.'];
      }
      setMsg('hw-msg', cls, msgs.join('<br>'));

      var otNote = $('hw-ot-note');
      if (otNote) otNote.hidden = r.overtimeHours <= 0;
    }

    [wageEl, dayEl, daysEl].forEach(function (el) {
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });
    if (holEl) holEl.addEventListener('change', render);
    document.querySelectorAll('[data-hw-wage]').forEach(function (b) {
      b.addEventListener('click', function () { wageEl.value = won(parseFloat(b.getAttribute('data-hw-wage'))); render(); });
    });
    document.querySelectorAll('[data-hw-hours]').forEach(function (b) {
      b.addEventListener('click', function () {
        var perDay = parseFloat(b.getAttribute('data-hw-day') || '8');
        var days = parseFloat(b.getAttribute('data-hw-days') || '5');
        dayEl.value = hours(perDay); daysEl.value = hours(days); render();
      });
    });
    var reset = $('hw-reset');
    if (reset) reset.addEventListener('click', function () {
      wageEl.value = won(C.CONST.MIN_WAGE); dayEl.value = '8'; daysEl.value = '5';
      if (holEl) holEl.checked = true; render();
    });
    render();
    window.__payRender = render;
  }

  /* ===================== 2) 주휴수당 계산기 ===================== */
  function initWeeklyHoliday() {
    var wageEl = $('wh-wage'), hoursEl = $('wh-hours'), attendEl = $('wh-attend');
    if (!wageEl) return;

    function render() {
      var r = C.calcWeeklyHoliday({ hourlyWage: num(wageEl), weeklyHours: num(hoursEl), perfectAttendance: !(attendEl && !attendEl.checked) });

      setText('wh-main-label', r.eligible ? '주휴수당 (주당 · 세전)' : '주휴수당 (지급 대상 아님)');
      setText('wh-main', won(r.weeklyPay) + '원');
      setText('wh-main-sub', r.eligible
        ? '주휴 ' + hours(r.holidayHours) + '시간 × 시급 ' + wonUnit(r.hourlyWage)
        : '4주 평균 주 소정근로시간 15시간 미만');

      setText('wh-out-hours', hours(r.weeklyHours) + '시간');
      setText('wh-out-holiday-hours', hours(r.holidayHours) + '시간');
      setText('wh-out-weekly', wonUnit(r.weeklyPay));
      setText('wh-out-monthly', wonUnit(r.monthlyPay));
      setText('wh-out-monthly-sub', '주휴수당 × 4.345');
      setText('wh-out-annual', wonUnit(r.annualPay));

      var badge = $('wh-badge');
      if (badge) {
        if (r.eligible && r.perfectAttendance) {
          badge.className = 'badge ok';
          badge.textContent = '✓ 지급 대상 (주 15시간 이상 · 개근)';
        } else if (r.eligible && !r.perfectAttendance) {
          badge.className = 'badge warn';
          badge.textContent = '⚠ 이번 주는 결근 · 주휴수당 0원';
        } else {
          badge.className = 'badge bad';
          badge.textContent = '✕ 지급 대상 아님 (주 15시간 미만)';
        }
      }

      var msgs = [], cls = 'ok';
      if (!r.eligible) {
        cls = 'bad';
        msgs.push('<strong>주 ' + hours(r.weeklyHours) + '시간은 주 15시간 미만이라 주휴수당이 없습니다.</strong>' + (r.shortfallHoursToEligible > 0 ? ' 15시간까지 ' + hours(r.shortfallHoursToEligible) + '시간 부족합니다. ' : '') + '4주 동안을 평균해 1주 소정근로시간이 15시간 이상이어야 합니다(근로기준법 제18조 제3항).');
      } else if (!r.perfectAttendance) {
        cls = 'warn';
        msgs.push('<strong>1주 소정근로일을 개근하지 않으면 그 주의 주휴수당은 발생하지 않습니다.</strong> 주휴수당은 1주 동안의 소정근로일을 개근한 근로자에게 주어집니다(근로기준법 시행령 제30조).');
      } else {
        msgs.push('<strong>(주 소정근로시간 ÷ 40) × 8시간 × 시급</strong>으로 계산했습니다. 1주 소정근로일을 개근했다면 주 ' + wonUnit(r.weeklyPay) + '이 발생합니다.');
      }
      if (r.capped) {
        if (cls === 'ok') cls = 'warn';
        msgs.push('주 40시간을 넘는 ' + hours(r.cappedHours) + '시간은 주휴수당 산정에서 빠지고, 주휴시간은 8시간이 상한입니다(최대 8시간 × 시급).');
      }
      if (num(hoursEl) <= 0 || num(wageEl) <= 0) {
        cls = 'warn';
        msgs = ['시급과 주 소정근로시간을 0보다 크게 입력하면 결과가 계산됩니다.'];
      }
      setMsg('wh-msg', cls, msgs.join('<br>'));
    }

    [wageEl, hoursEl].forEach(function (el) {
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });
    if (attendEl) attendEl.addEventListener('change', render);
    document.querySelectorAll('[data-wh-hours]').forEach(function (b) {
      b.addEventListener('click', function () { hoursEl.value = b.getAttribute('data-wh-hours'); render(); });
    });
    var reset = $('wh-reset');
    if (reset) reset.addEventListener('click', function () {
      wageEl.value = won(C.CONST.MIN_WAGE); hoursEl.value = '40'; if (attendEl) attendEl.checked = true; render();
    });
    render();
    window.__payRender = render;
  }

  /* ===================== 3) 퇴직금 계산기 ===================== */
  function initSeverance() {
    var hireEl = $('sv-hire'), retireEl = $('sv-retire'), payEl = $('sv-pay'), bonusEl = $('sv-bonus'), leaveEl = $('sv-leave'), weekEl = $('sv-weekly');
    if (!hireEl) return;

    function render() {
      var r = C.calcSeverance({
        hireDate: hireEl.value, retireDate: retireEl.value,
        recent3mPay: num(payEl), annualBonus: num(bonusEl), annualLeavePay: num(leaveEl),
        weeklyHours: weekEl ? num(weekEl) : 40
      });
      var msg = $('sv-msg'), badge = $('sv-badge');

      if (!r.valid) {
        setText('sv-main-label', '예상 퇴직금 (세전)');
        setText('sv-main', '0원');
        setText('sv-main-sub', '입사일·퇴사일을 확인해 주세요');
        ['sv-out-days', 'sv-out-period', 'sv-out-bonus', 'sv-out-leave', 'sv-out-total', 'sv-out-avg'].forEach(function (id) { setText(id, '—'); });
        if (badge) { badge.className = 'badge warn'; badge.textContent = '입력 확인 필요'; }
        if (r.error === 'order') setMsg('sv-msg', 'bad', '<strong>퇴사일이 입사일보다 빠릅니다.</strong> 입사일과 퇴사일(마지막 근무일)을 다시 확인해 주세요.');
        else setMsg('sv-msg', 'bad', '<strong>입사일과 퇴사일을 모두 입력해 주세요.</strong> 날짜는 달력에서 고르면 됩니다.');
        return;
      }

      var showPay = r.eligible ? r.severance : 0;
      setText('sv-main-label', r.eligible ? '예상 퇴직금 (세전 · 모의계산)' : '예상 퇴직금 (지급 대상 아님)');
      setText('sv-main', won(showPay) + '원');
      setText('sv-main-sub', r.eligible
        ? '1일 평균임금 ' + wonUnit(r.dailyAvg) + ' × 30일 × ' + won(r.days) + '/' + C.CONST.DAYS_PER_YEAR
        : (r.meetsYear ? '1주 소정근로시간 15시간 미만' : '계속근로기간 1년 미만'));

      setText('sv-out-days', won(r.days) + '일 (' + r.years + '년)');
      setText('sv-out-period', r.periodStart + ' ~ ' + r.periodEnd + ' (' + r.avgPeriodDays + '일)');
      setText('sv-out-bonus', wonUnit(r.bonusIncluded));
      setText('sv-out-leave', wonUnit(r.leaveIncluded));
      setText('sv-out-total', wonUnit(r.wageTotal));
      setText('sv-out-avg', wonUnit(r.dailyAvg));

      if (r.eligible) {
        if (badge) { badge.className = 'badge ok'; badge.textContent = '✓ 퇴직금 지급 대상 (1년 이상 · 주 15시간 이상)'; }
        setMsg('sv-msg', 'ok', '<strong>근로자퇴직급여 보장법 제8조(계속근로 1년에 30일분 이상의 평균임금)</strong> 기준으로 계산했습니다. 1일 평균임금은 퇴직일 이전 3개월 임금총액에 연간 상여금·연차수당의 3/12을 더해 그 기간 총일수로 나눈 값입니다. 통상임금이 평균임금보다 높으면 통상임금을 기준으로 하며, 퇴직소득세와 회사 규정에 따라 실제 지급액은 달라질 수 있습니다.');
      } else if (!r.meetsYear) {
        if (badge) { badge.className = 'badge bad'; badge.textContent = '✕ 1년 미만 (' + won(r.days) + '일) · 퇴직금 대상 아님'; }
        setMsg('sv-msg', 'bad', '<strong>계속근로기간이 1년 미만(' + won(r.days) + '일)이면 퇴직금 지급 의무가 없습니다.</strong> 1년까지 ' + won(r.shortOfYearDays) + '일 남았습니다. 다만 취업규칙·근로계약에서 더 유리하게 정했다면 그에 따릅니다.');
      } else {
        if (badge) { badge.className = 'badge bad'; badge.textContent = '✕ 주 15시간 미만 · 퇴직급여 대상 아님'; }
        setMsg('sv-msg', 'bad', '<strong>4주를 평균해 1주 소정근로시간이 15시간 미만이면 퇴직급여제도를 설정할 의무가 없습니다</strong>(근로자퇴직급여 보장법 제4조 제1항 단서).');
      }
    }

    [hireEl, retireEl].forEach(function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
    [payEl, bonusEl, leaveEl, weekEl].forEach(function (el) { if (el) { el.addEventListener('input', render); el.addEventListener('change', render); } });

    var sample = $('sv-sample');
    if (sample) sample.addEventListener('click', function () {
      hireEl.value = '2014-10-02'; retireEl.value = '2017-09-15';
      payEl.value = won(7080000); bonusEl.value = won(4000000); leaveEl.value = won(300000); weekEl.value = '40';
      render(); setMsg('sv-msg', 'ok', $('sv-msg').innerHTML + '<br><em>고용노동부 퇴직금 계산 예제(재직 1,080일 · 3개월 92일)를 불러왔습니다.</em>');
    });
    var reset = $('sv-reset');
    if (reset) reset.addEventListener('click', function () {
      hireEl.value = '2022-01-01'; retireEl.value = '2026-12-31';
      payEl.value = won(9000000); bonusEl.value = '0'; leaveEl.value = '0'; weekEl.value = '40'; render();
    });
    render();
    window.__payRender = render;
  }

  decorateNumberInputs();
  var page = document.body.getAttribute('data-page');
  if (page === 'hourly-wage') initHourly();
  else if (page === 'weekly-holiday-pay') initWeeklyHoliday();
  else if (page === 'severance-pay') initSeverance();
})();
