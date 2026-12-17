(() => {
  'use strict';
  const origin = 'https://notopened.com';
  const puzzleId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  function getLink(control) {
    if (control.dataset.shareKind === 'puzzle') {
      const id = control.dataset.sharePuzzle || '';
      if (id.length > 64 || !puzzleId.test(id)) return null;
      const url = new URL('/en/janggi/', origin);
      url.searchParams.set('puzzle', id);
      url.hash = 'lesson';
      return { title: 'Try this Janggi puzzle | Notopened', url: url.href, text: control.dataset.shareText || '' };
    }
    const node = document.querySelector('link[rel="canonical"]');
    if (!node) return null;
    const url = new URL(node.href);
    if (url.origin !== origin || !/^\/en\/dreams\/(?:[a-z-]+\/)?$/.test(url.pathname)) return null;
    url.search = '';
    url.hash = '';
    return { title: document.querySelector('h1')?.textContent.trim() || 'Notopened Dream Guide', url: url.href, text: '' };
  }
  for (const control of document.querySelectorAll('[data-share-kind]')) {
    const share = control.querySelector('[data-share-native]');
    const copy = control.querySelector('[data-share-copy]');
    const manual = control.querySelector('[data-share-manual]');
    const status = control.querySelector('[data-share-status]');
    function clear() {
      manual.hidden = true;
      manual.value = '';
      status.textContent = '';
    }
    function showManual(data) {
      manual.value = data.url;
      manual.hidden = false;
      manual.focus();
      manual.select();
      status.textContent = 'Select and copy this link.';
    }
    control.addEventListener('notopened:share-reset', clear);
    control.hidden = false;
    if (typeof navigator.share === 'function') share.hidden = false;
    copy.addEventListener('click', async () => {
      const data = getLink(control);
      if (!data) return;
      clear();
      try {
        if (!navigator.clipboard?.writeText) return showManual(data);
        await navigator.clipboard.writeText(data.text ? data.text + '\n' + data.url : data.url);
        if (getLink(control)?.url === data.url) status.textContent = data.text ? 'Challenge text and link copied.' : 'Link copied.';
      } catch {
        if (getLink(control)?.url === data.url) showManual(data);
      }
    });
    share.addEventListener('click', async () => {
      const data = getLink(control);
      if (!data) return;
      clear();
      try {
        await navigator.share(data);
      } catch (error) {
        if (error.name !== 'AbortError' && getLink(control)?.url === data.url) showManual(data);
      }
    });
  }
  /* 2026-12-18 새벽 5차: Save Dream Card (PNG).
     The card holds only what the page already shows — title, one-line reading,
     a reflection line and the site address. No personal data is drawn or sent. */
  (() => {
    const W = 1080;
    const H = 1350;
    const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

    function clean(text) {
      return String(text || '').replace(/\s+/g, ' ').trim();
    }

    function clip(text, max) {
      const t = clean(text);
      return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
    }

    function wrap(ctx, text, maxWidth, maxLines) {
      const words = clean(text).split(' ');
      const lines = [];
      let line = '';
      let used = 0;
      for (const word of words) {
        const next = line ? line + ' ' + word : word;
        if (ctx.measureText(next).width <= maxWidth) {
          line = next;
          used += 1;
          continue;
        }
        if (line) lines.push(line);
        line = word;
        if (lines.length === maxLines) break;
      }
      if (line && lines.length < maxLines) lines.push(line);
      if (lines.length === maxLines && used < words.length) {
        let last = lines[maxLines - 1];
        while (last.length > 3 && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
        lines[maxLines - 1] = last.replace(/[\s,]$/, '') + '…';
      }
      return lines;
    }

    function readPage() {
      const canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) return null;
      let url;
      try { url = new URL(canonical.href); } catch { return null; }
      if (url.origin !== origin) return null;
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length !== 3 || parts[0] !== 'en' || parts[1] !== 'dreams') return null;
      if (!puzzleId.test(parts[2])) return null;
      const title = clean(document.querySelector('h1')?.textContent);
      if (!title) return null;
      const paragraphs = Array.from(document.querySelectorAll('main p')).map(p => clean(p.textContent)).filter(Boolean);
      const lede = paragraphs.find(text => text.length > 90) || paragraphs[0] || '';
      const reflection = paragraphs.find(text => /\?$/.test(text) && text.length > 30 && text !== lede) || '';
      const category = clean(document.querySelector('main .eyebrow')?.textContent) || 'Dream guides';
      return { title, lede, reflection, category, path: url.pathname };
    }

    function drawCard(data) {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      const pad = 56;
      const x = pad + 44;
      const maxW = W - pad * 2 - 88;
      const lede = clip(data.lede, 320);
      const ask = clip(data.reflection || '', 180);

      /* Measure first so the card box hugs the text instead of leaving a large empty bottom. */
      ctx.font = `800 54px ${SANS}`;
      const titleLines = wrap(ctx, data.title, maxW, 3);
      ctx.font = `400 32px ${SANS}`;
      const bodyLines = wrap(ctx, lede, maxW, 9);
      ctx.font = `600 29px ${SANS}`;
      const askLines = ask ? wrap(ctx, ask, maxW - 36, 3) : [];

      const contentH = 74 + titleLines.length * 70 + 16 + 34 + bodyLines.length * 48
        + (askLines.length ? 20 + askLines.length * 46 + 38 : 0) + 128 + 40;
      const boxTop = 96;
      const boxH = Math.min(Math.max(contentH, 760), H - boxTop - 84);
      canvas.height = boxTop + boxH + 84; /* crop the empty bottom */

      ctx.fillStyle = '#0d1728';
      ctx.fillRect(0, 0, W, H);
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, 'rgba(250,204,21,.14)');
      grad.addColorStop(.5, 'rgba(19,34,58,0)');
      grad.addColorStop(1, 'rgba(56,189,248,.10)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#13223a';
      ctx.strokeStyle = 'rgba(157,176,205,.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(pad, boxTop, W - pad * 2, boxH, 34);
      else ctx.rect(pad, boxTop, W - pad * 2, boxH);
      ctx.fill();
      ctx.stroke();

      let y = boxTop + 74;
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#facc15';
      ctx.font = `700 26px ${SANS}`;
      ctx.fillText(clip('KOREAN DREAM LORE · ' + data.category.toUpperCase(), 46), x, y - 44);

      ctx.fillStyle = '#e8eefc';
      ctx.font = `800 54px ${SANS}`;
      for (const line of titleLines) {
        ctx.fillText(line, x, y);
        y += 70;
      }

      y += 16;
      ctx.strokeStyle = 'rgba(250,204,21,.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 96, y);
      ctx.stroke();
      y += 34;

      ctx.fillStyle = '#9db0cd';
      ctx.font = `400 32px ${SANS}`;
      for (const line of bodyLines) {
        ctx.fillText(line, x, y);
        y += 48;
      }

      if (askLines.length) {
        y += 20;
        ctx.fillStyle = 'rgba(56,189,248,.16)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x - 18, y - 16, maxW + 36, askLines.length * 46 + 38, 18);
        else ctx.rect(x - 18, y - 16, maxW + 36, askLines.length * 46 + 38);
        ctx.fill();
        ctx.fillStyle = '#cfe6ff';
        ctx.font = `600 29px ${SANS}`;
        for (const line of askLines) {
          ctx.fillText(line, x, y);
          y += 46;
        }
      }

      const footTop = boxTop + boxH - 112;
      ctx.strokeStyle = 'rgba(157,176,205,.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, footTop - 22);
      ctx.lineTo(W - x, footTop - 22);
      ctx.stroke();
      ctx.fillStyle = '#e8eefc';
      ctx.font = `800 30px ${SANS}`;
      ctx.fillText('notopened.com/en/dreams', x, footTop);
      ctx.fillStyle = '#9db0cd';
      ctx.font = `400 23px ${SANS}`;
      ctx.fillText(clip('Stories and prompts, not predictions or diagnoses.', 64), x, footTop + 44);
      return canvas;
    }

    async function saveCard(status) {
      const data = readPage();
      if (!data) return;
      const blob = await new Promise(resolve => drawCard(data).toBlob(resolve, 'image/png'));
      if (!blob) return;
      const file = new File([blob], `notopened-dream-${data.path.split('/').filter(Boolean)[2]}.png`, { type: 'image/png' });
      let canShare = false;
      try { canShare = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch { canShare = false; }
      if (canShare) {
        try {
          await navigator.share({ files: [file], title: data.title + ' | notopened' });
          status.textContent = 'Opened the card in the share sheet.';
          return;
        } catch (error) {
          if (error && error.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2500);
      status.textContent = 'Saved the dream card as a PNG.';
    }

    for (const control of document.querySelectorAll('[data-share-kind="dream"]')) {
      if (control.querySelector('[data-share-card]')) continue;
      if (!readPage()) continue;
      const status = control.querySelector('[data-share-status]') || { textContent: '' };
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button ghost';
      button.setAttribute('data-share-card', '');
      button.textContent = 'Save dream card (PNG)';
      button.addEventListener('click', () => {
        button.disabled = true;
        status.textContent = '';
        Promise.resolve(saveCard(status)).catch(() => {
          status.textContent = 'Could not build the card — take a screenshot instead.';
        }).finally(() => { button.disabled = false; });
      });
      const copy = control.querySelector('[data-share-copy]');
      if (copy && copy.parentNode === control) copy.insertAdjacentElement('afterend', button);
      else control.appendChild(button);
    }
  })();
})();
