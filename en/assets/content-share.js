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
})();
