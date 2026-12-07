/* 지난 카드 상세를 열면 '읽음'으로 기록합니다. 브라우저에만 저장하고 서버로 보내지 않습니다. */
(() => {
  const time = document.querySelector('article time[datetime]');
  const date = time ? time.getAttribute('datetime').slice(0, 10) : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const KEY = 'notopened.today.read.v1.' + (document.documentElement.lang === 'en' ? 'en' : 'ko');
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    const all = raw && typeof raw === 'object' ? raw : {};
    if (all[date]) return;
    all[date] = 'read';
    const keys = Object.keys(all).sort().slice(-180);
    const trimmed = {};
    keys.forEach((k) => { trimmed[k] = all[k]; });
    localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch { /* 저장소를 쓸 수 없으면 표시만 생략합니다. */ }
})();
