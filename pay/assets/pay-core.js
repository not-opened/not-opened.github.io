/* notopened 급여·근로 계산기 — 계산 핵심 로직 (2026-12-26 1차 MVP)
   브라우저와 테스트(Node)에서 함께 쓰는 순수 함수 모음. DOM·네트워크 접근 없음.
   근거: 2027년 적용 최저임금 고시(고용노동부고시 제2026-60호), 근로기준법 제18조③·제55조·시행령 제30조,
         근로자퇴직급여 보장법 제4조·제8조, 근로기준법 제2조(평균임금). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.PayCalc = factory(); }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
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
    UNEMPLOYMENT_MAX_DAILY_PROPOSED: 70568  // 개정안(하한의 103%) — 미확정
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

  return {
    CONST: CONST,
    toNumber: toNumber,
    weeklyHolidayHours: weeklyHolidayHours,
    isWeeklyHolidayEligible: isWeeklyHolidayEligible,
    calcHourlyPay: calcHourlyPay,
    calcWeeklyHoliday: calcWeeklyHoliday,
    calcSeverance: calcSeverance,
    calcEmployeeInsurance: calcEmployeeInsurance,
    _parseDateUTC: parseDateUTC,
    _addMonthsUTC: addMonthsUTC,
    _formatDateUTC: formatDateUTC
  };
});
