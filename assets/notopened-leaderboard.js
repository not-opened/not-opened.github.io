/* NotOpened Unified Global Leaderboard Client v1.0
 * Connects to Cloudflare Workers + D1 (₩0 Free Tier), with automatic localStorage TOP 5 fallback.
 */
(() => {
  'use strict';

  const curScript = document.currentScript;
  const DEFAULT_ENDPOINT = (curScript && curScript.getAttribute('data-endpoint'))
    || 'https://notopened-leaderboard.notopened.workers.dev';
  const LOCAL_KEY = 'notopened_unified_lb_local_v1';

  function loadLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : { nick: '', boards: {} };
    } catch (_) {
      return { nick: '', boards: {} };
    }
  }

  function saveLocal(data) {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch (_) {}
  }

  function localTop(game, board, order) {
    const db = loadLocal();
    const key = `${game}:${board}`;
    const list = Array.isArray(db.boards[key]) ? [...db.boards[key]] : [];
    list.sort((a, b) => order === 'asc' ? a.score - b.score : b.score - a.score);
    return { ok: true, mode: 'local', total: list.length, top: list.slice(0, 10) };
  }

  function localSubmit(game, board, nick, score, order, meta) {
    const db = loadLocal();
    const key = `${game}:${board}`;
    const cleanNick = String(nick || '').trim().slice(0, 10) || 'RACER';
    db.nick = cleanNick;
    const list = Array.isArray(db.boards[key]) ? [...db.boards[key]] : [];
    const entry = { nick: cleanNick, score: Number(score), meta: String(meta || ''), created_at: Math.floor(Date.now() / 1000) };
    list.push(entry);
    list.sort((a, b) => order === 'asc' ? a.score - b.score : b.score - a.score);
    db.boards[key] = list.slice(0, 10);
    saveLocal(db);
    const rank = list.indexOf(entry) + 1;
    const total = list.length;
    return { ok: true, mode: 'local', rank, total, percentile: Math.max(1, Math.round((rank / total) * 100)), top: db.boards[key] };
  }

  async function fetchTop({ game, board, order = 'desc', limit = 10, endpoint = DEFAULT_ENDPOINT }) {
    try {
      const u = `${endpoint}/top?game=${encodeURIComponent(game)}&board=${encodeURIComponent(board)}&order=${encodeURIComponent(order)}&limit=${limit}`;
      const res = await fetch(u, { method: 'GET', mode: 'cors' });
      if (!res.ok) throw new Error('http_' + res.status);
      const data = await res.json();
      if (!data || !data.ok) throw new Error('api_err');
      return { ...data, mode: 'global' };
    } catch (_) {
      return localTop(game, board, order);
    }
  }

  async function submitScore({ game, board, nick, score, order = 'desc', meta = '', endpoint = DEFAULT_ENDPOINT }) {
    // Always mirror to local storage as well
    const localRes = localSubmit(game, board, nick, score, order, meta);
    try {
      const res = await fetch(`${endpoint}/submit`, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game, board, nick, score, order, meta })
      });
      if (!res.ok) throw new Error('http_' + res.status);
      const data = await res.json();
      if (!data || !data.ok) throw new Error('api_err');
      return { ...data, mode: 'global' };
    } catch (_) {
      return localRes;
    }
  }

  function getSavedNick() {
    return loadLocal().nick || '';
  }

  window.NotOpenedLB = { fetchTop, submitScore, getSavedNick, endpoint: DEFAULT_ENDPOINT };
})();
