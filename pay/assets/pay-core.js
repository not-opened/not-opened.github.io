/* notopened 급여·근로 계산기 — 계산 핵심 로직 (2026-12-26 1차 MVP · 2026-12-27 연봉 실수령액 확장)
   브라우저와 테스트(Node)에서 함께 쓰는 순수 함수 모음. DOM·네트워크 접근 없음.
   근거: 2027년 적용 최저임금 고시(고용노동부고시 제2026-60호), 근로기준법 제18조③·제55조·시행령 제30조,
         근로자퇴직급여 보장법 제4조·제8조, 근로기준법 제2조(평균임금),
         소득세법 시행령 [별표 2] 근로소득 간이세액표 <개정 2026. 2. 27.>, 소득세법 제55조·지방세법 제103조의13,
         2027년 4대보험 요율(국민연금법 부칙, 국민건강보험법 시행령 제44조, 노인장기요양보험법 시행령 제4조, 고용산재보험료징수법 시행령 제12조). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(root); }
  else { root.PayCalc = factory(root); }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  var CONST = {
    YEAR: 2027,
    MIN_WAGE: 10700,            // 2027년 적용 최저임금(시간급), 고용노동부고시 제2026-60호
    MIN_WAGE_2026: 10320,       // 2026년 적용 최저임금(시간급)
    MIN_WAGE_MONTHLY: 2236300,  // 2027년 월 환산액(209시간 기준)
    MIN_WAGE_MONTHLY_2026: 2156880,
    MONTHLY_HOURS: 209,         // 주 40시간 + 주휴 8시간 = 48시간 × 4.345 = 208.56 → 209
    WEEKS_PER_MONTH: 4.345,
    WEEKS_PER_YEAR: 52,
    HOLIDAY_MIN_WEEKLY_HOURS: 15,
    HOLIDAY_MAX_DAILY_HOURS: 8,
    FULL_TIME_WEEKLY_HOURS: 40,
    SEVERANCE_MIN_DAYS: 365,
    SEVERANCE_DAYS_PER_YEAR: 30,
    DAYS_PER_YEAR: 365,
    // 2027년 4대보험 요율 (2026-12-26 확인)
    RATES: {
      pension: 0.10, pensionEmployee: 0.05, pensionEmployer: 0.05,            // 확정: 국민연금법 부칙(법률 제20903호) 제4조
      health: 0.0719, healthEmployee: 0.03595, healthEmployer: 0.03595,      // 확정: 2026-09-08 제15차 건정심(동결)
      ltcOfIncome: 0.009994, ltcOfHealth: 0.1390,                            // 확정: 2026-12-22 국무회의 의결(시행 2027-01-01)
      unemployment: 0.018, unemploymentEmployee: 0.009,                      // 현행(시행령 제12조). 2.0%(각 1.0%) 개정안은 공포 전
      unemploymentProposed: 0.020, unemploymentProposedEmployee: 0.010
    },
    UNEMPLOYMENT_MIN_DAILY_2027: 68480,     // 최저임금×80%×8시간 (확정 산식)
    UNEMPLOYMENT_MAX_DAILY_CURRENT: 68100,  // 현행 시행령 제68조
    UNEMPLOYMENT_MAX_DAILY_PROPOSED: 70568, // 개정안(하한의 103%) — 미확정
    // --- 연봉 실수령액(2026-12-27 추가) ---
    WITHHOLDING_TABLE_AMEND: '2026-02-27',   // 소득세법 시행령 [별표 2] 근로소득 간이세액표 개정일(현행)
    PENSION_BASE_MIN: 410000,                 // 국민연금 기준소득월액 하한 (2026-07 ~ 2027-06)
    PENSION_BASE_MAX: 6590000,                // 국민연금 기준소득월액 상한 (2026-07 ~ 2027-06)
    NON_TAXABLE_MEAL_DEFAULT: 200000,         // 비과세 식대 기본값(월 20만원)
    DEPENDENTS_MIN: 1,                        // 공제대상가족 수 최소(본인)
    DEPENDENTS_MAX: 10                        // 이 계산기 입력 상한
  };

  function toNumber(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (v === null || v === undefined) return 0;
    var n = parseFloat(String(v).replace(/[,\s₩원]/g, ''));
    return isFinite(n) ? n : 0;
  }

  function round2(n) { return Math.round(n * 100) / 100; }
  function roundWon(n) { return Math.round(n); }
  function clampNonNeg(n) { return n > 0 ? n : 0; }

  /* 주휴시간: 4주 평균 주 소정근로시간이 15시간 이상일 때만 발생.
     (주 소정근로시간 ÷ 40) × 8시간, 주 40시간을 넘는 부분은 8시간으로 상한. */
  function weeklyHolidayHours(weeklyHours) {
    var h = toNumber(weeklyHours);
    if (h < CONST.HOLIDAY_MIN_WEEKLY_HOURS) return 0;
    var capped = Math.min(h, CONST.FULL_TIME_WEEKLY_HOURS);
    return round2(capped / CONST.FULL_TIME_WEEKLY_HOURS * CONST.HOLIDAY_MAX_DAILY_HOURS);
  }

  function isWeeklyHolidayEligible(weeklyHours) {
    return toNumber(weeklyHours) >= CONST.HOLIDAY_MIN_WEEKLY_HOURS;
  }

  /* 시급·월급 계산 */
  function calcHourlyPay(opts) {
    opts = opts || {};
    var wage = clampNonNeg(toNumber(opts.hourlyWage));
    var hoursPerDay = clampNonNeg(toNumber(opts.hoursPerDay));
    var daysPerWeek = clampNonNeg(toNumber(opts.daysPerWeek));
    var includeHoliday = opts.includeHolidayPay !== false;
    var weeklyHours = hoursPerDay * daysPerWeek;
    var holidayEligible = weeklyHours >= CONST.HOLIDAY_MIN_WEEKLY_HOURS;
    var holidayHours = weeklyHolidayHours(weeklyHours);
    var includedHolidayHours = includeHoliday ? holidayHours : 0;
    var dailyPay = wage * hoursPerDay;
    var baseWeeklyPay = wage * weeklyHours;
    var weeklyHolidayPay = wage * includedHolidayHours;
    var weeklyPay = baseWeeklyPay + weeklyHolidayPay;
    var monthlyHours = Math.round((weeklyHours + includedHolidayHours) * CONST.WEEKS_PER_MONTH);
    var monthlyPay = wage * monthlyHours;
    var annualPay = monthlyPay * 12;
    var meetsMinWage = wage >= CONST.MIN_WAGE;
    var shortfallPerHour = Math.max(0, CONST.MIN_WAGE - wage);
    var monthlyShortfall = shortfallPerHour * monthlyHours;
    var overtimeHours = Math.max(0, weeklyHours - CONST.FULL_TIME_WEEKLY_HOURS);
    return {
      hourlyWage: wage, hoursPerDay: hoursPerDay, daysPerWeek: daysPerWeek,
      weeklyHours: round2(weeklyHours), includeHolidayPay: includeHoliday,
      holidayEligible: holidayEligible, holidayHours: holidayHours,
      includedHolidayHours: includedHolidayHours, dailyPay: roundWon(dailyPay),
      baseWeeklyPay: roundWon(baseWeeklyPay), weeklyHolidayPay: roundWon(weeklyHolidayPay),
      weeklyPay: roundWon(weeklyPay), monthlyHours: monthlyHours,
      monthlyPay: roundWon(monthlyPay), annualPay: roundWon(annualPay),
      meetsMinWage: meetsMinWage, shortfallPerHour: roundWon(shortfallPerHour),
      monthlyShortfall: roundWon(monthlyShortfall),
      minWage: CONST.MIN_WAGE, overtimeHours: round2(overtimeHours)
    };
  }

  /* 주휴수당 계산 */
  function calcWeeklyHoliday(opts) {
    opts = opts || {};
    var wage = clampNonNeg(toNumber(opts.hourlyWage));
    var weeklyHours = clampNonNeg(toNumber(opts.weeklyHours));
    var perfectAttendance = opts.perfectAttendance !== false;
    var eligible = weeklyHours >= CONST.HOLIDAY_MIN_WEEKLY_HOURS;
    var holidayHours = (eligible && perfectAttendance) ? weeklyHolidayHours(weeklyHours) : 0;
    var weeklyPay = wage * holidayHours;
    var monthlyPay = weeklyPay * CONST.WEEKS_PER_MONTH;
    var annualPay = weeklyPay * CONST.WEEKS_PER_YEAR;
    return {
      hourlyWage: wage, weeklyHours: round2(weeklyHours), perfectAttendance: perfectAttendance,
      eligible: eligible, holidayHours: holidayHours,
      weeklyPay: roundWon(weeklyPay), monthlyPay: roundWon(monthlyPay), annualPay: roundWon(annualPay),
      capped: weeklyHours > CONST.FULL_TIME_WEEKLY_HOURS,
      cappedHours: round2(Math.max(0, weeklyHours - CONST.FULL_TIME_WEEKLY_HOURS)),
      shortfallHoursToEligible: round2(Math.max(0, CONST.HOLIDAY_MIN_WEEKLY_HOURS - weeklyHours)),
      minWage: CONST.MIN_WAGE
    };
  }

  /* 날짜(YYYY-MM-DD)를 UTC 자정 기준 밀리초로 */
  function parseDateUTC(str) {
    if (typeof str !== 'string') return null;
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(str.trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var ms = Date.UTC(y, mo - 1, d);
    var dt = new Date(ms);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return ms;
  }

  function addMonthsUTC(ms, delta) {
    var d = new Date(ms);
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + delta, day = d.getUTCDate();
    var ty = y + Math.floor(m / 12);
    var tm = ((m % 12) + 12) % 12;
    var lastDay = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
    return Date.UTC(ty, tm, Math.min(day, lastDay));
  }

  function formatDateUTC(ms) {
    var d = new Date(ms);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate());
  }

  var DAY_MS = 86400000;

  /* 퇴직금 계산 — 퇴사일은 마지막 근무일(양 끝 포함) */
  function calcSeverance(opts) {
    opts = opts || {};
    var hire = parseDateUTC(opts.hireDate);
    var retire = parseDateUTC(opts.retireDate);
    if (hire === null || retire === null) return { valid: false, error: 'date' };
    if (retire < hire) return { valid: false, error: 'order' };

    var days = Math.round((retire - hire) / DAY_MS) + 1;

    // 평균임금 산정기간: 퇴사일(마지막 근무일) 포함 직전 3개월 (예: 2026-12-31 → 2026-10-01 ~ 2026-12-31, 92일)
    var periodEnd = retire;
    var periodStart = addMonthsUTC(retire, -3) + DAY_MS;
    if (periodStart > periodEnd) periodStart = periodEnd;
    var avgPeriodDays = Math.round((periodEnd - periodStart) / DAY_MS) + 1;

    var recent3mPay = clampNonNeg(toNumber(opts.recent3mPay));
    var annualBonus = clampNonNeg(toNumber(opts.annualBonus));
    var annualLeavePay = clampNonNeg(toNumber(opts.annualLeavePay));
    var weeklyHours = opts.weeklyHours === undefined || opts.weeklyHours === '' ? 40 : clampNonNeg(toNumber(opts.weeklyHours));

    var bonusIncluded = annualBonus * 3 / 12;
    var leaveIncluded = annualLeavePay * 3 / 12;
    var wageTotal = recent3mPay + bonusIncluded + leaveIncluded;
    var dailyAvg = avgPeriodDays > 0 ? wageTotal / avgPeriodDays : 0;

    var meetsYear = days >= CONST.SEVERANCE_MIN_DAYS;
    var meetsHours = weeklyHours >= CONST.HOLIDAY_MIN_WEEKLY_HOURS;
    var eligible = meetsYear && meetsHours;
    var severance = eligible ? dailyAvg * CONST.SEVERANCE_DAYS_PER_YEAR * days / CONST.DAYS_PER_YEAR : 0;

    return {
      valid: true, error: null,
      hireDate: formatDateUTC(hire), retireDate: formatDateUTC(retire),
      days: days, years: round2(days / CONST.DAYS_PER_YEAR),
      periodStart: formatDateUTC(periodStart), periodEnd: formatDateUTC(periodEnd),
      avgPeriodDays: avgPeriodDays,
      recent3mPay: roundWon(recent3mPay), annualBonus: roundWon(annualBonus), annualLeavePay: roundWon(annualLeavePay),
      bonusIncluded: roundWon(bonusIncluded), leaveIncluded: roundWon(leaveIncluded),
      wageTotal: roundWon(wageTotal), dailyAvg: roundWon(dailyAvg),
      weeklyHours: round2(weeklyHours), meetsYear: meetsYear, meetsHours: meetsHours, eligible: eligible,
      shortOfYearDays: Math.max(0, CONST.SEVERANCE_MIN_DAYS - days),
      severance: roundWon(severance)
    };
  }

  /* 근로자 부담 4대보험료 추정(월 보수 기준, 2027년 요율) */
  function calcEmployeeInsurance(monthlyPay, useProposedUnemployment) {
    var pay = clampNonNeg(toNumber(monthlyPay));
    var R = CONST.RATES;
    var pension = roundWon(pay * R.pensionEmployee);
    var health = roundWon(pay * R.healthEmployee);
    var ltc = roundWon(pay * R.ltcOfIncome * 0.5); // 직장가입자 절반 부담 (건강보험료 × 13.90% ÷ 2 와 같은 값)
    var unemploymentRate = useProposedUnemployment ? R.unemploymentProposedEmployee : R.unemploymentEmployee;
    var unemployment = roundWon(pay * unemploymentRate);
    var total = pension + health + ltc + unemployment;
    return {
      monthlyPay: roundWon(pay),
      pension: pension, health: health, ltc: ltc,
      unemployment: unemployment, unemploymentRate: unemploymentRate,
      total: total, takeHomeBeforeTax: roundWon(pay) - total
    };
  }

  function floor10(n) { return Math.floor(n / 10) * 10; }

  /* 2026년 근로소득 간이세액표 데이터(별표 2) — pay-tax-2026.js가 먼저 로드되어 있어야 한다 */
  function getWithholdingTable() {
    if (typeof module === 'object' && module.exports && typeof require === 'function') {
      try { return require('./pay-tax-2026.js'); } catch (e) { /* browser fallback below */ }
    }
    return root && root.PayTaxTable2026 ? root.PayTaxTable2026 : null;
  }

  /* 월급여(비과세 제외)와 공제대상가족 수에 따른 간이세액표 금액(자녀 세액공제 전, 원)
     - 770천원 미만: 0원
     - 10,000천원 미만: 표의 해당 구간 [이상, 미만) 값
     - 10,000천원 이상: 별표 2 표 하단 계산식 (10,000천원인 경우의 세액) + 가산액 */
  function withholdingTableAmount(monthlyTaxable, dependents) {
    var T = getWithholdingTable();
    var pay = clampNonNeg(toNumber(monthlyTaxable));
    if (!T || pay < 770000) return 0;
    var fam = Math.max(1, Math.min(11, Math.floor(toNumber(dependents) || 1)));
    var amounts;
    if (pay >= 10000000) {
      if (pay === 10000000) {
        amounts = T.at10m;
      } else {
        var extra = 0;
        for (var i = 0; i < T.over10m.length; i++) {
          var b = T.over10m[i];
          var upTo = (b[1] === null || b[1] === undefined) ? Infinity : b[1];
          if (pay <= upTo) { extra = b[2] + (pay - b[0]) * b[3] * b[4]; break; }
        }
        amounts = T.at10m.map(function (t) { return floor10(t + extra); });
      }
    } else {
      var thousand = Math.floor(pay / 1000);
      var rows = T.rows, lo = 0, hi = rows.length - 1;
      while (lo < hi) {
        var mid = (lo + hi + 1) >> 1;
        if (rows[mid][0] <= thousand) lo = mid; else hi = mid - 1;
      }
      amounts = rows[lo].slice(1);
    }
    if (fam <= 11) return amounts[fam - 1] || 0;
    // 11명 초과(별표 2 제4호): 11명 세액 − (10명 세액 − 11명 세액) × 초과 가족 수
    return Math.max(0, amounts[10] - (amounts[9] - amounts[10]) * (fam - 11));
  }

  /* 별표 2 제3호 8세 이상 20세 이하 자녀 세액공제(월) — 2026-03-01 이후 원천징수분 */
  function childCredit2026(children) {
    var n = Math.max(0, Math.floor(toNumber(children)));
    if (n <= 0) return 0;
    var T = getWithholdingTable();
    var c = (T && T.childCredit) ? T.childCredit : { one: 20830, two: 45830, perExtra: 33330 };
    if (n === 1) return c.one;
    return c.two + (n - 2) * c.perExtra;
  }

  /* 월 소득세·지방소득세 (2026년 간이세액표 기준) */
  function calcWithholdingTax(monthlyTaxable, dependents, children) {
    var pay = clampNonNeg(toNumber(monthlyTaxable));
    var fam = Math.max(1, Math.floor(toNumber(dependents) || 1));
    var kids = Math.max(0, Math.floor(toNumber(children)));
    if (kids > Math.max(0, fam - 1)) kids = Math.max(0, fam - 1);
    var tableAmount = withholdingTableAmount(pay, fam);
    var child = childCredit2026(kids);
    var incomeTax = floor10(Math.max(0, tableAmount - child));
    var localIncomeTax = floor10(incomeTax * 0.1);
    return {
      monthlyTaxable: roundWon(pay), dependents: fam, children: kids,
      tableAmount: tableAmount, childCredit: child,
      incomeTax: incomeTax, localIncomeTax: localIncomeTax, total: incomeTax + localIncomeTax,
      tableAvailable: !!getWithholdingTable()
    };
  }

  /* 연봉 실수령액 계산 — 2027년 4대보험 근로자 부담 + 2026년 근로소득 간이세액표(현행)
     opts: { annualSalary, monthlyNonTaxable(기본 20만원), dependents(1~10, 기본 1), children(0~, 기본 0) }
     - 비과세 소득(식대)은 4대보험·소득세 과세대상에서 뺀다(2027 최저임금·4대보험 가이드와 같은 기준).
     - 국민연금은 기준소득월액 하한 41만·상한 659만(2026-07~2027-06)을 적용한다.
     - 소득세는 월 과세급여(비과세 제외)로 간이세액표를 조회해 자녀 세액공제를 뺀 뒤 10원 미만 버림, 지방소득세는 소득세의 10%. */
  function calcSalaryNetPay(opts) {
    opts = opts || {};
    var annual = clampNonNeg(toNumber(opts.annualSalary));
    if (!annual && opts.monthlySalary !== undefined) annual = clampNonNeg(toNumber(opts.monthlySalary)) * 12;
    var nonTaxable = (opts.monthlyNonTaxable === undefined || opts.monthlyNonTaxable === null || opts.monthlyNonTaxable === '')
      ? CONST.NON_TAXABLE_MEAL_DEFAULT : clampNonNeg(toNumber(opts.monthlyNonTaxable));
    var depRaw = Math.floor(toNumber(opts.dependents) || 1);
    var dependents = Math.max(CONST.DEPENDENTS_MIN, Math.min(CONST.DEPENDENTS_MAX, depRaw));
    var children = Math.max(0, Math.floor(toNumber(opts.children)));
    if (children > dependents - 1) children = Math.max(0, dependents - 1);

    var monthlyGross = roundWon(annual / 12);
    var monthlyTaxable = clampNonNeg(monthlyGross - nonTaxable);
    var R = CONST.RATES;
    var pensionBase = 0, pension = 0;
    if (monthlyTaxable > 0) {
      pensionBase = Math.min(Math.max(monthlyTaxable, CONST.PENSION_BASE_MIN), CONST.PENSION_BASE_MAX);
      pension = roundWon(pensionBase * R.pensionEmployee);
    }
    var health = roundWon(monthlyTaxable * R.healthEmployee);
    var ltc = roundWon(monthlyTaxable * R.ltcOfIncome * 0.5);
    var unemployment = roundWon(monthlyTaxable * R.unemploymentEmployee);
    var insuranceTotal = pension + health + ltc + unemployment;
    var wh = calcWithholdingTax(monthlyTaxable, dependents, children);
    var totalDeduction = insuranceTotal + wh.incomeTax + wh.localIncomeTax;
    var monthlyNet = monthlyGross - totalDeduction;
    return {
      annualSalary: roundWon(annual), monthlyGross: monthlyGross, monthlyNonTaxable: roundWon(nonTaxable),
      monthlyTaxable: monthlyTaxable, dependents: dependents, children: children,
      pensionBase: pensionBase, pensionCapped: monthlyTaxable > CONST.PENSION_BASE_MAX,
      pensionFloored: monthlyTaxable > 0 && monthlyTaxable < CONST.PENSION_BASE_MIN,
      pension: pension, health: health, ltc: ltc, unemployment: unemployment,
      insuranceTotal: insuranceTotal,
      withholdingTableAmount: wh.tableAmount, childCredit: wh.childCredit,
      incomeTax: wh.incomeTax, localIncomeTax: wh.localIncomeTax,
      totalDeduction: totalDeduction, monthlyNet: monthlyNet, annualNet: monthlyNet * 12,
      deductionRate: monthlyGross > 0 ? totalDeduction / monthlyGross : 0,
      tableAvailable: wh.tableAvailable
    };
  }

  return {
    CONST: CONST,
    toNumber: toNumber,
    weeklyHolidayHours: weeklyHolidayHours,
    isWeeklyHolidayEligible: isWeeklyHolidayEligible,
    calcHourlyPay: calcHourlyPay,
    calcWeeklyHoliday: calcWeeklyHoliday,
    calcSeverance: calcSeverance,
    calcEmployeeInsurance: calcEmployeeInsurance,
    floor10: floor10,
    withholdingTableAmount: withholdingTableAmount,
    childCredit2026: childCredit2026,
    calcWithholdingTax: calcWithholdingTax,
    calcSalaryNetPay: calcSalaryNetPay,
    _parseDateUTC: parseDateUTC,
    _addMonthsUTC: addMonthsUTC,
    _formatDateUTC: formatDateUTC
  };
});
