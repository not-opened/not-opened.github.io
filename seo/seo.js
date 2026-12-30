/* notopened 무료 SEO 점검기 (/seo/) — 2026-12-30 1차 MVP
   - 모든 분석은 브라우저 메모리에서만 수행합니다. 붙여넣은 HTML은 어떤 서버로도 보내지 않습니다.
   - 붙여넣은 HTML 원문은 절대 innerHTML로 넣지 않습니다. DOMParser(비활성 문서)로 읽고
     결과 표시는 textContent / DOM 생성 메서드만 사용합니다. */
(function () {
  'use strict';

  /* ── 배점 (합계 100, HTML 붙여넣기 모드에서는 HTTPS 3점 제외 후 비율 환산) ── */
  var W = {
    title: 12, desc: 12, h1: 10, canonical: 8, robots: 6, og: 10, twitter: 5,
    alt: 10, links: 7, jsonld: 8, viewport: 5, lang: 4, https: 3
  };

  /* ── 예시: 흔한 실수 페이지 (붙여넣기 체험용) ── */
  var SAMPLE_FLAWED = [
    '<!DOCTYPE html>',
    '<html>',
    '<head>',
    '  <meta charset="utf-8">',
    '  <title>우리 가게</title>',
    '  <meta name="robots" content="noindex">',
    '  <meta property="og:title" content="우리 가게">',
    '  <script type="application/ld+json">',
    '    { "@context": "https://schema.org", "@type": "Store", "name": "우리 가게", }',
    '  </script>',
    '</head>',
    '<body>',
    '  <h1>우리 가게에 오신 것을 환영합니다</h1>',
    '  <h1>이번 달 특가 안내</h1>',
    '  <p>신선한 과일과 채소를 매일 아침 들여옵니다. <a href="https://example.com/event" target="_blank">이벤트 보기</a></p>',
    '  <img src="fruit.jpg" alt="사과와 배가 놓인 진열대">',
    '  <img src="sale.jpg">',
    '  <img src="map.png">',
    '  <p>찾아오시는 길은 <a href="https://map.example.com/shop" target="_blank" rel="noopener">지도</a>에서 확인하세요.</p>',
    '  <p><a href="https://partner.example.com" rel="sponsored">제휴 쇼핑몰</a></p>',
    '</body>',
    '</html>'
  ].join('\n');

  var $ = function (id) { return document.getElementById(id); };

  function collapse(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function cpLen(s) { return Array.from(s).length; }
  function formatBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1024 / 1024).toFixed(2) + ' MB';
  }

  /* ────────────────────────── 분석 엔진 ────────────────────────── */

  function collectTypes(node, out) {
    if (!node) return;
    if (Array.isArray(node)) { node.forEach(function (n) { collectTypes(n, out); }); return; }
    if (typeof node !== 'object') return;
    var t = node['@type'];
    if (t) {
      (Array.isArray(t) ? t : [t]).forEach(function (x) {
        if (typeof x === 'string' && out.indexOf(x) === -1) out.push(x);
      });
    }
    if (node['@graph']) collectTypes(node['@graph'], out);
    ['mainEntity', 'hasPart', 'itemListElement'].forEach(function (k) {
      if (node[k]) collectTypes(node[k], out);
    });
  }

  function analyzeHtml(html, opts) {
    opts = opts || {};
    var pageUrl = null;
    if (opts.url) {
      try { pageUrl = new URL(opts.url); } catch (e) { pageUrl = null; }
    }
    if (pageUrl && pageUrl.protocol !== 'http:' && pageUrl.protocol !== 'https:') pageUrl = null;

    var doc = new DOMParser().parseFromString(html, 'text/html');
    var checks = [];
    function add(c) {
      if (c.max == null) c.max = 0;
      if (c.earn == null) c.earn = 0;
      if (!c.note) c.note = '';
      if (!c.advice) c.advice = '';
      if (!c.fix) c.fix = c.label;
      checks.push(c);
      return c;
    }

    /* 1. title */
    var titleEl = doc.querySelector('title');
    var title = collapse(titleEl ? titleEl.textContent : '');
    var tlen = cpLen(title);
    if (!title) {
      add({ id: 'title', label: '타이틀 (<title>)', status: 'bad', max: W.title, earn: 0, short: '타이틀 없음', fix: '타이틀 없음',
        value: '없음', note: '검색 결과의 첫 줄 제목이 비어 있습니다.',
        advice: '<title> 태그를 넣고 핵심 키워드를 앞쪽에 배치하세요. 10~65자(한글 기준 20~40자)가 읽기 좋습니다.' });
    } else if (tlen < 10 || tlen > 65) {
      add({ id: 'title', label: '타이틀 (<title>)', status: 'warn', max: W.title, earn: Math.round(W.title * 0.5),
        short: '타이틀 ' + tlen + '자', fix: tlen < 10 ? '타이틀이 너무 짧음(' + tlen + '자)' : '타이틀이 너무 김(' + tlen + '자)',
        value: tlen + '자 · ' + title,
        note: tlen < 10 ? '너무 짧습니다(10자 미만).' : '너무 깁니다(65자 초과). 검색 결과에서 잘릴 수 있습니다.',
        advice: '핵심 키워드를 앞쪽에 두고 10~65자(한글 20~40자)로 다듬으세요.' });
    } else {
      add({ id: 'title', label: '타이틀 (<title>)', status: 'ok', max: W.title, earn: W.title, short: '타이틀 ' + tlen + '자', fix: '',
        value: tlen + '자 · ' + title, note: '길이 적정(10~65자).' });
    }

    /* 2. meta description */
    var descEl = doc.querySelector('meta[name="description"]');
    var desc = collapse(descEl ? descEl.getAttribute('content') : '');
    var dlen = cpLen(desc);
    if (!desc) {
      add({ id: 'desc', label: '메타 설명 (<meta name="description">)', status: 'bad', max: W.desc, earn: 0, short: '메타 설명 없음', fix: '메타 설명 없음',
        value: '없음', note: '검색 결과에서 제목 아래 보여 줄 요약이 없습니다.',
        advice: '페이지 내용을 50~160자로 요약해 <meta name="description" content="...">에 넣으세요.' });
    } else if (dlen < 50 || dlen > 160) {
      add({ id: 'desc', label: '메타 설명 (<meta name="description">)', status: 'warn', max: W.desc, earn: Math.round(W.desc * 0.5),
        short: '메타 설명 ' + dlen + '자', fix: dlen < 50 ? '메타 설명이 너무 짧음(' + dlen + '자)' : '메타 설명이 너무 김(' + dlen + '자)',
        value: dlen + '자 · ' + desc,
        note: dlen < 50 ? '너무 짧습니다(50자 미만).' : '너무 깁니다(160자 초과). 검색 결과에서 잘릴 수 있습니다.',
        advice: '50~160자 사이로 핵심 내용과 행동을 유도하는 한두 문장을 넣으세요.' });
    } else {
      add({ id: 'desc', label: '메타 설명 (<meta name="description">)', status: 'ok', max: W.desc, earn: W.desc, short: '메타 설명 ' + dlen + '자', fix: '',
        value: dlen + '자 · ' + desc, note: '길이 적정(50~160자).' });
    }

    /* 3. H1~H3 */
    var h1s = doc.querySelectorAll('h1');
    var h1n = h1s.length, h2n = doc.querySelectorAll('h2').length, h3n = doc.querySelectorAll('h3').length;
    var firstH1 = h1n ? collapse(h1s[0].textContent).slice(0, 60) : '';
    var hVal = 'H1 ' + h1n + '개 · H2 ' + h2n + '개 · H3 ' + h3n + '개' + (firstH1 ? ' · 첫 H1: "' + firstH1 + '"' : '');
    if (h1n === 0) {
      add({ id: 'h1', label: '헤딩 구조 (H1~H3)', status: 'bad', max: W.h1, earn: 0, short: 'H1 없음', fix: 'H1 없음',
        value: hVal, note: 'H1이 없습니다. 페이지의 핵심 주제를 대표하는 제목이 비어 있습니다.',
        advice: '페이지 주제를 한 줄로 요약한 <h1>을 1개 넣고, 큰 섹션은 <h2>로 나누세요.' });
    } else if (h1n > 1) {
      add({ id: 'h1', label: '헤딩 구조 (H1~H3)', status: 'warn', max: W.h1, earn: Math.round(W.h1 * 0.4), short: 'H1 ' + h1n + '개', fix: 'H1이 ' + h1n + '개(보통 1개 권장)',
        value: hVal, note: 'H1이 ' + h1n + '개입니다. 보통 페이지 주제를 대표하는 H1은 1개가 좋습니다.',
        advice: '가장 중요한 제목 1개만 <h1>으로 두고 나머지는 <h2>~<h3>로 바꾸세요.' });
    } else if (h2n === 0) {
      add({ id: 'h1', label: '헤딩 구조 (H1~H3)', status: 'warn', max: W.h1, earn: Math.round(W.h1 * 0.8), short: 'H1 1개', fix: 'H2 소제목 없음',
        value: hVal, note: 'H1은 1개지만 H2 소제목이 없습니다.',
        advice: '큰 섹션마다 <h2> 소제목을 두면 검색엔진과 독자가 내용 구조를 이해하기 쉽습니다.' });
    } else {
      add({ id: 'h1', label: '헤딩 구조 (H1~H3)', status: 'ok', max: W.h1, earn: W.h1, short: 'H1 1개', fix: '',
        value: hVal, note: 'H1 1개 · H2 소제목 있음.' });
    }

    /* 4. canonical */
    var canonEl = doc.querySelector('link[rel="canonical"]');
    var canon = canonEl ? collapse(canonEl.getAttribute('href')) : '';
    if (!canon) {
      add({ id: 'canonical', label: '대표 주소 (canonical)', status: 'warn', max: W.canonical, earn: 0, short: 'canonical 없음', fix: 'canonical 없음',
        value: '없음', note: '대표 주소(canonical)가 없습니다.',
        advice: '<link rel="canonical" href="https://...">로 대표 주소를 절대 URL로 지정하세요. 비슷한 주소(www 유무, ?utm 등)가 중복 색인되는 것을 막습니다.' });
    } else if (!/^https?:\/\//i.test(canon)) {
      add({ id: 'canonical', label: '대표 주소 (canonical)', status: 'warn', max: W.canonical, earn: Math.round(W.canonical * 0.5), short: 'canonical 상대경로', fix: 'canonical이 상대 경로',
        value: canon, note: '상대 경로입니다. 기준 주소가 달라지면 잘못 해석될 수 있습니다.',
        advice: 'canonical href를 https://부터 시작하는 절대 주소로 적으세요.' });
    } else {
      var canonNote = '절대 주소로 지정됨.';
      var canonStatus = 'ok';
      if (pageUrl) {
        try {
          var cu = new URL(canon);
          var ph = pageUrl.hostname.replace(/^www\./i, ''), ch = cu.hostname.replace(/^www\./i, '');
          if (ph !== ch) { canonNote = '현재 페이지 도메인(' + pageUrl.hostname + ')과 다른 도메인(' + cu.hostname + ')을 가리킵니다.'; }
          else if (cu.origin + (cu.pathname.replace(/\/index\.html$/, '/')) !== pageUrl.origin + (pageUrl.pathname.replace(/\/index\.html$/, '/'))) {
            canonNote = '현재 페이지 주소와 다른 경로를 가리킵니다 — 의도한 대표 주소인지 확인하세요.';
          }
        } catch (e) { canonNote = '주소 형식을 해석하지 못했습니다.'; canonStatus = 'warn'; }
      }
      add({ id: 'canonical', label: '대표 주소 (canonical)', status: canonStatus, max: W.canonical, earn: W.canonical, short: 'canonical 있음', fix: '',
        value: canon, note: canonNote });
    }

    /* 5. meta robots */
    var robotsEl = doc.querySelector('meta[name="robots"]');
    var robots = robotsEl ? collapse(robotsEl.getAttribute('content')).toLowerCase() : '';
    if (/(^|[\s,])(noindex|none)([\s,]|$)/.test(robots)) {
      add({ id: 'robots', label: '검색 색인 (meta robots)', status: 'bad', max: W.robots, earn: 0, short: 'noindex 설정', fix: 'noindex로 색인 차단',
        value: robots, note: 'noindex가 있어 검색 결과에서 빠집니다.',
        advice: '검색에 노출할 페이지라면 이 태그를 빼거나 content="index,follow"로 바꾸세요. 로그인 후·결제 완료 화면처럼 숨길 페이지에만 noindex를 씁니다.' });
    } else {
      add({ id: 'robots', label: '검색 색인 (meta robots)', status: 'ok', max: W.robots, earn: W.robots, short: robots ? 'robots ' + robots : 'index 허용', fix: '',
        value: robots || '지정 없음 (기본 index,follow)', note: '색인을 막는 noindex가 없습니다.' });
    }

    /* 6. Open Graph */
    var ogProps = ['og:title', 'og:description', 'og:image', 'og:url'];
    var ogMissing = ogProps.filter(function (p) {
      var m = doc.querySelector('meta[property="' + p + '"]');
      return !m || !collapse(m.getAttribute('content'));
    });
    var ogHave = ogProps.length - ogMissing.length;
    if (ogHave === 4) {
      add({ id: 'og', label: 'Open Graph (카톡·SNS 공유 카드)', status: 'ok', max: W.og, earn: W.og, short: 'OG 4/4', fix: '',
        value: '4/4 (og:title · og:description · og:image · og:url)', note: '공유 카드에 필요한 4가지가 모두 있습니다.' });
    } else {
      add({ id: 'og', label: 'Open Graph (카톡·SNS 공유 카드)', status: ogHave === 0 ? 'bad' : 'warn', max: W.og, earn: Math.round(W.og * ogHave / 4),
        short: 'OG ' + ogHave + '/4', fix: 'OG 누락 (' + ogMissing.join(', ') + ')',
        value: ogHave + '/4' + (ogMissing.length ? ' · 누락: ' + ogMissing.join(', ') : ''),
        note: '카톡·SNS로 링크를 공유할 때 미리보기 카드에 쓰입니다.',
        advice: ogMissing.join(', ') + ' 메타 태그를 <head>에 추가하세요. og:image는 1200×630을 권장합니다.' });
    }

    /* 7. Twitter / X 카드 */
    var twEl = doc.querySelector('meta[name="twitter:card"]');
    var tw = twEl ? collapse(twEl.getAttribute('content')).toLowerCase() : '';
    if (tw === 'summary_large_image') {
      add({ id: 'twitter', label: 'Twitter/X 카드', status: 'ok', max: W.twitter, earn: W.twitter, short: 'X 카드 large', fix: '',
        value: tw, note: '큰 이미지 카드로 지정됨.' });
    } else if (tw) {
      add({ id: 'twitter', label: 'Twitter/X 카드', status: 'warn', max: W.twitter, earn: Math.round(W.twitter * 0.6), short: 'X 카드 ' + tw, fix: 'X 카드 summary_large_image 권장',
        value: tw, note: '카드는 있지만 큰 이미지 카드(summary_large_image)가 아닙니다.',
        advice: '<meta name="twitter:card" content="summary_large_image">와 twitter:title·description·image를 함께 넣으세요.' });
    } else {
      add({ id: 'twitter', label: 'Twitter/X 카드', status: 'warn', max: W.twitter, earn: 0, short: 'X 카드 없음', fix: 'Twitter/X 카드 없음',
        value: '없음', note: 'twitter:card 메타 태그가 없습니다.',
        advice: '<meta name="twitter:card" content="summary_large_image">와 twitter:title·description·image를 추가하세요.' });
    }

    /* 8. 이미지 alt */
    var imgs = Array.prototype.slice.call(doc.querySelectorAll('img'));
    var noAlt = imgs.filter(function (im) { return !im.hasAttribute('alt'); });
    if (imgs.length === 0) {
      add({ id: 'alt', label: '이미지 alt 대체 텍스트', status: 'ok', max: W.alt, earn: W.alt, short: '이미지 0개', fix: '',
        value: '이미지 없음', note: '점검할 <img> 태그가 없습니다.' });
    } else if (noAlt.length === 0) {
      add({ id: 'alt', label: '이미지 alt 대체 텍스트', status: 'ok', max: W.alt, earn: W.alt, short: 'alt 누락 0개', fix: '',
        value: '이미지 ' + imgs.length + '개 · alt 누락 0개', note: '모든 이미지에 alt 속성이 있습니다.' });
    } else {
      var altEarn = Math.round(W.alt * (1 - noAlt.length / imgs.length));
      add({ id: 'alt', label: '이미지 alt 대체 텍스트', status: 'warn', max: W.alt, earn: altEarn, short: 'alt 누락 ' + noAlt.length + '개',
        fix: '이미지 alt 누락 ' + noAlt.length + '개 (전체 ' + imgs.length + '개 중)',
        value: '이미지 ' + imgs.length + '개 · alt 누락 ' + noAlt.length + '개',
        note: 'alt 속성이 아예 없는 이미지가 ' + noAlt.length + '개 있습니다.',
        advice: '내용이 있는 이미지에는 alt="설명"을, 장식용 이미지에는 alt=""(빈 값)를 넣으세요.' });
    }

    /* 9. 링크 rel */
    var anchors = Array.prototype.slice.call(doc.querySelectorAll('a[href]'));
    var pageHost = pageUrl ? pageUrl.hostname.replace(/^www\./i, '') : '';
    var ext = anchors.filter(function (a) {
      var h = a.getAttribute('href') || '';
      if (!/^https?:\/\//i.test(h)) return false;
      if (!pageHost) return true;
      try { return new URL(h).hostname.replace(/^www\./i, '') !== pageHost; } catch (e) { return false; }
    });
    var blank = anchors.filter(function (a) { return (a.getAttribute('target') || '').toLowerCase() === '_blank'; });
    var blankNoRel = blank.filter(function (a) {
      var rel = (a.getAttribute('rel') || '').toLowerCase().split(/\s+/);
      return rel.indexOf('noopener') === -1 && rel.indexOf('noreferrer') === -1;
    });
    var relQual = anchors.filter(function (a) { return /(^|\s)(nofollow|sponsored|ugc)(\s|$)/i.test(a.getAttribute('rel') || ''); });
    var linkVal = '링크 ' + anchors.length + '개 · 외부 ' + ext.length + '개 · 새 창 ' + blank.length + '개(noopener 누락 ' + blankNoRel.length + '개) · nofollow/sponsored ' + relQual.length + '개';
    if (blankNoRel.length > 0) {
      add({ id: 'links', label: '링크 rel 점검 (noopener·nofollow/sponsored)', status: 'warn', max: W.links, earn: Math.round(W.links * (1 - blankNoRel.length / blank.length)),
        short: 'noopener 누락 ' + blankNoRel.length + '개', fix: '새 창 링크 noopener 누락 ' + blankNoRel.length + '개',
        value: linkVal, note: 'target="_blank" 링크 중 ' + blankNoRel.length + '개에 rel="noopener"가 없습니다.',
        advice: '새 창으로 여는 링크에는 rel="noopener noreferrer"를 붙이세요. 광고·제휴 링크에는 rel="sponsored" 또는 "nofollow"를 함께 씁니다.' });
    } else {
      add({ id: 'links', label: '링크 rel 점검 (noopener·nofollow/sponsored)', status: 'ok', max: W.links, earn: W.links, short: '링크 rel 정상', fix: '',
        value: linkVal, note: '새 창 링크 ' + blank.length + '개 모두 noopener/noreferrer가 있거나 새 창 링크가 없습니다. nofollow/sponsored ' + relQual.length + '개.' });
    }

    /* 10. JSON-LD 구조화 데이터 */
    var ldScripts = Array.prototype.slice.call(doc.querySelectorAll('script[type="application/ld+json"]'));
    var ldOk = 0, ldBad = 0, ldTypes = [];
    ldScripts.forEach(function (s) {
      try {
        var data = JSON.parse(s.textContent);
        ldOk++;
        collectTypes(data, ldTypes);
      } catch (e) { ldBad++; }
    });
    if (ldOk > 0) {
      add({ id: 'jsonld', label: 'JSON-LD 구조화 데이터', status: 'ok', max: W.jsonld, earn: W.jsonld, short: 'JSON-LD ' + ldOk + '개',
        value: '유효 ' + ldOk + '개' + (ldBad ? ' · 오류 ' + ldBad + '개' : '') + (ldTypes.length ? ' · ' + ldTypes.slice(0, 6).join(', ') : ''),
        note: '문법이 유효한 JSON-LD가 있습니다.' + (ldBad ? ' 오류 블록 ' + ldBad + '개도 확인하세요.' : '') });
    } else if (ldBad > 0) {
      add({ id: 'jsonld', label: 'JSON-LD 구조화 데이터', status: 'bad', max: W.jsonld, earn: 2, short: 'JSON-LD 오류 ' + ldBad + '개', fix: 'JSON-LD 문법 오류 ' + ldBad + '개',
        value: '오류 ' + ldBad + '개', note: 'JSON-LD 블록은 있지만 JSON 문법 오류로 읽히지 않습니다.',
        advice: 'JSON.parse에서 오류가 납니다. 마지막 쉼표·따옴표·중괄호를 점검하세요. 검색엔진도 문법 오류가 있는 구조화 데이터를 무시합니다.' });
    } else {
      add({ id: 'jsonld', label: 'JSON-LD 구조화 데이터', status: 'warn', max: W.jsonld, earn: 0, short: 'JSON-LD 없음', fix: 'JSON-LD 없음',
        value: '없음', note: '구조화 데이터(JSON-LD)가 없습니다.',
        advice: 'FAQPage·WebApplication·Organization·Article 등 페이지 유형에 맞는 schema.org JSON-LD를 <script type="application/ld+json">로 넣으면 검색 결과에 리치 스니펫이 붙을 수 있습니다.' });
    }

    /* 11. viewport */
    var vpEl = doc.querySelector('meta[name="viewport"]');
    var vp = vpEl ? collapse(vpEl.getAttribute('content')) : '';
    if (/width\s*=\s*device-width/i.test(vp)) {
      add({ id: 'viewport', label: '모바일 viewport', status: 'ok', max: W.viewport, earn: W.viewport, short: '모바일 viewport 있음', fix: '',
        value: vp, note: '모바일 화면 폭에 맞춘 viewport가 있습니다.' });
    } else if (vp) {
      add({ id: 'viewport', label: '모바일 viewport', status: 'warn', max: W.viewport, earn: Math.round(W.viewport * 0.6), short: 'viewport 보정 필요', fix: 'viewport에 width=device-width 없음',
        value: vp, note: 'viewport는 있지만 width=device-width가 없습니다.',
        advice: '<meta name="viewport" content="width=device-width, initial-scale=1">로 맞추세요.' });
    } else {
      add({ id: 'viewport', label: '모바일 viewport', status: 'bad', max: W.viewport, earn: 0, short: 'viewport 없음', fix: 'viewport 없음',
        value: '없음', note: 'viewport 메타 태그가 없습니다. 모바일에서 글자가 작게 보이고 모바일 검색에 불리합니다.',
        advice: '<meta name="viewport" content="width=device-width, initial-scale=1">를 <head>에 넣으세요.' });
    }

    /* 12. lang */
    var lang = collapse(doc.documentElement.getAttribute('lang') || '');
    if (lang) {
      add({ id: 'lang', label: '페이지 언어 (html lang)', status: 'ok', max: W.lang, earn: W.lang, short: 'lang=' + lang, fix: '',
        value: lang, note: '문서 언어가 지정됨.' });
    } else {
      add({ id: 'lang', label: '페이지 언어 (html lang)', status: 'warn', max: W.lang, earn: 0, short: 'lang 없음', fix: 'html lang 없음',
        value: '없음', note: '<html> 태그에 lang 속성이 없습니다.',
        advice: '<html lang="ko">처럼 페이지 언어를 지정하세요. 검색엔진이 언어를 판별하고 번역·리더 기능에 씁니다.' });
    }

    /* 13. HTTPS (URL 점검 시에만 채점) */
    if (pageUrl) {
      var https = pageUrl.protocol === 'https:';
      add({ id: 'https', label: 'HTTPS 보안 연결', status: https ? 'ok' : 'bad', max: W.https, earn: https ? W.https : 0,
        short: https ? 'HTTPS' : 'HTTP 주소', fix: https ? '' : 'HTTP 주소',
        value: https ? 'https' : 'http', note: https ? '암호화 연결(https)입니다.' : 'http 주소입니다. 검색 순위·방문자 신뢰에 모두 불리합니다.',
        advice: https ? '' : 'HTTPS 인증서를 적용하고 http→https로 리디렉션하세요.' });
    } else {
      add({ id: 'https', label: 'HTTPS 보안 연결', status: 'info', max: 0, earn: 0, short: '', fix: '',
        value: '확인 불가 (HTML 붙여넣기)', note: 'URL 입력으로 점검하면 HTTPS 여부까지 판정합니다.' });
    }

    /* ── 점수 ── */
    var maxSum = 0, earnSum = 0;
    checks.forEach(function (c) { maxSum += c.max; earnSum += c.earn; });
    var score = maxSum > 0 ? Math.round(earnSum / maxSum * 100) : 0;
    var grade, gradeClass;
    if (score >= 90) { grade = '매우 좋음'; gradeClass = 'ok'; }
    else if (score >= 75) { grade = '양호'; gradeClass = 'ok'; }
    else if (score >= 55) { grade = '보완 필요'; gradeClass = 'warn'; }
    else { grade = '개선 필요'; gradeClass = 'bad'; }

    var priority = checks.filter(function (c) { return c.max > 0 && c.earn < c.max && c.advice; })
      .sort(function (a, b) { return (b.max - b.earn) - (a.max - a.earn); });

    /* ── 통계·추가 확인 ── */
    var body = doc.body || doc.documentElement;
    var visible = '';
    if (body) {
      var walker = doc.createTreeWalker(body, 4 /* SHOW_TEXT */, null);
      var parts = [], node;
      while ((node = walker.nextNode())) {
        var p = node.parentNode;
        var tag = p && p.nodeName ? p.nodeName.toLowerCase() : '';
        if (tag === 'script' || tag === 'style' || tag === 'noscript' || tag === 'template') continue;
        parts.push(node.nodeValue);
      }
      visible = parts.join(' ');
    }
    var words = collapse(visible) ? collapse(visible).split(' ').length : 0;
    var bytes = 0;
    try { bytes = new TextEncoder().encode(html).length; } catch (e) { bytes = html.length; }

    var charsetEl = doc.querySelector('meta[charset]') || doc.querySelector('meta[http-equiv="content-type" i]');
    var charset = '';
    if (charsetEl) {
      charset = charsetEl.getAttribute('charset') || '';
      if (!charset) {
        var ct = charsetEl.getAttribute('content') || '';
        var m = /charset\s*=\s*([\w-]+)/i.exec(ct);
        charset = m ? m[1] : '';
      }
    }

    var extras = [
      { k: 'HTML 크기 (전송 전 원본)', v: formatBytes(bytes), st: bytes > 300 * 1024 ? 'warn' : 'ok', note: bytes > 300 * 1024 ? '300KB가 넘습니다. 불필요한 인라인 스크립트·스타일을 줄이면 로딩이 빨라집니다.' : '가벼운 편입니다.' },
      { k: '대략 단어 수 (본문 텍스트)', v: words.toLocaleString('ko-KR') + '개', st: words < 100 ? 'warn' : 'ok', note: words < 100 ? '본문이 100단어 미만으로 짧습니다. 내용을 보강하면 검색에 유리합니다.' : '본문 분량을 확인했습니다.' },
      { k: '문자 인코딩 (charset)', v: charset || '없음', st: charset ? 'ok' : 'warn', note: charset ? '지정됨.' : '<meta charset="UTF-8">를 <head> 맨 앞에 넣으세요.' },
      { k: 'script 태그 / 스타일시트', v: doc.querySelectorAll('script').length + '개 / ' + doc.querySelectorAll('link[rel="stylesheet"]').length + '개', st: 'info', note: '참고용 개수입니다.' }
    ];

    return {
      url: pageUrl ? pageUrl.href : '',
      targetLabel: pageUrl ? (pageUrl.hostname + pageUrl.pathname).replace(/\/$/, '') || pageUrl.hostname : '붙여넣은 HTML',
      title: title || '(타이틀 없음)',
      score: score, grade: grade, gradeClass: gradeClass,
      checks: checks, priority: priority,
      extras: extras,
      stats: {
        bytes: bytes, words: words, images: imgs.length, missingAlt: noAlt.length,
        links: anchors.length, external: ext.length, blank: blank.length, blankNoRel: blankNoRel.length,
        h1: h1n, h2: h2n, h3: h3n, ldOk: ldOk, ldBad: ldBad
      }
    };
  }

  /* ────────────────────────── 공유 문구 ────────────────────────── */

  function buildShareText(r) {
    var good = r.checks.filter(function (c) { return c.status === 'ok' && c.short; }).map(function (c) { return c.short; });
    var fixes = r.priority.slice(0, 3).map(function (c) { return c.fix; });
    var lines = [];
    lines.push('🔍 무료 SEO 점검 — ' + r.targetLabel);
    lines.push('점수 ' + r.score + '점/100 (' + r.grade + ')');
    if (good.length) lines.push('✅ ' + good.slice(0, 5).join(' · '));
    if (fixes.length) lines.push('🛠 고칠 것: ' + fixes.join(' / '));
    lines.push('👉 내 사이트도 무료로 점검: https://notopened.com/seo/');
    return lines.join('\n');
  }

  /* ────────────────────────── 렌더링 ────────────────────────── */

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var STATUS_TEXT = { ok: '통과', warn: '주의', bad: '개선', info: '참고' };
  var STATUS_ICON = { ok: '✓', warn: '!', bad: '✕', info: 'i' };

  var state = { result: null, token: 0 };

  function renderResult(r) {
    state.result = r;
    var displayTitle = String(r.title || '').replace(/\s*\|\s*notopened\s*$/i, '');
    var bodyEl = $('result-body');
    var emptyEl = $('result-empty');
    if (emptyEl) emptyEl.hidden = true;
    bodyEl.hidden = false;

    /* 점수 링 */
    var ring = $('score-ring');
    var num = $('score-num');
    ring.style.setProperty('--p', String(r.score));
    var ringColor = r.gradeClass === 'ok' ? (r.score >= 90 ? '#34d399' : '#facc15') : (r.gradeClass === 'warn' ? '#fb923c' : '#f87171');
    ring.style.setProperty('--ring-c', ringColor);
    num.textContent = '';
    num.appendChild(document.createTextNode(String(r.score)));
    num.appendChild(el('small', null, '/100'));

    $('score-target').textContent = r.targetLabel + (displayTitle && displayTitle !== '(타이틀 없음)' ? ' · ' + displayTitle : '');
    var okCount = r.checks.filter(function (c) { return c.status === 'ok'; }).length;
    var scored = r.checks.filter(function (c) { return c.max > 0; });
    var badCount = scored.filter(function (c) { return c.status !== 'ok'; }).length;
    $('score-sub').textContent = '채점 항목 ' + scored.length + '개 중 ' + okCount + '개 통과 · ' + badCount + '개 보완';

    var gradeEl = $('score-grade');
    gradeEl.className = 'badge ' + r.gradeClass;
    gradeEl.textContent = r.grade;

    /* 우선 고치기 */
    var prio = $('priority-list');
    prio.textContent = '';
    if (r.priority.length === 0) {
      prio.appendChild(el('li', 'prio-empty', '🎉 채점 항목을 모두 통과했습니다. 지금 상태를 유지하세요.'));
    } else {
      r.priority.slice(0, 5).forEach(function (c, i) {
        var li = el('li');
        var rank = el('span', 'rank', String(i + 1));
        var box = el('div');
        var strong = el('strong', null, c.label);
        strong.appendChild(el('span', 'prio-state', '· ' + (c.max - c.earn) + '점 손실'));
        box.appendChild(strong);
        box.appendChild(el('span', 'fix', c.advice));
        li.appendChild(rank);
        li.appendChild(box);
        prio.appendChild(li);
      });
    }

    /* 전체 체크리스트 */
    var list = $('check-list');
    list.textContent = '';
    r.checks.forEach(function (c) {
      var li = el('li', 'st-' + c.status);
      li.appendChild(el('span', 'ci-ico', STATUS_ICON[c.status] || 'i'));
      var main = el('div', 'ci-main');
      main.appendChild(el('strong', null, c.label));
      main.appendChild(el('span', 'ci-val', c.value || ''));
      if (c.note) main.appendChild(el('span', 'ci-note', c.note));
      li.appendChild(main);
      var st = el('span', 'ci-state');
      st.appendChild(el('span', 'badge ' + c.status, STATUS_TEXT[c.status] || '참고'));
      li.appendChild(st);
      list.appendChild(li);
    });

    /* 추가 확인 */
    var ex = $('extra-list');
    ex.textContent = '';
    r.extras.forEach(function (x) {
      var li = el('li');
      li.appendChild(el('span', 'ex-k', x.k));
      li.appendChild(el('span', 'ex-v', x.v + (x.note ? ' · ' + x.note : '')));
      ex.appendChild(li);
    });
  }

  function appendExtraRows(rows) {
    var ex = $('extra-list');
    if (!ex) return;
    rows.forEach(function (x) {
      var li = el('li');
      li.appendChild(el('span', 'ex-k', x.k));
      li.appendChild(el('span', 'ex-v', x.v + (x.note ? ' · ' + x.note : '')));
      ex.appendChild(li);
    });
  }

  /* ────────────────────────── 화면 동작 ────────────────────────── */

  var toastTimer = null;
  function toast(msg, isErr) {
    var t = $('share-status');
    if (!t) return;
    t.classList.toggle('err', !!isErr);
    t.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.textContent = ''; }, 4000);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function showMsg(kind, nodes) {
    var box = $('url-msg');
    box.className = 'msg ' + kind;
    box.textContent = '';
    nodes.forEach(function (n) {
      if (typeof n === 'string') box.appendChild(document.createTextNode(n));
      else box.appendChild(n);
    });
    box.hidden = false;
  }
  function hideMsg() { var box = $('url-msg'); box.hidden = true; box.textContent = ''; }

  function switchTab(name) {
    var isUrl = name === 'url';
    $('tab-url').setAttribute('aria-selected', isUrl ? 'true' : 'false');
    $('tab-html').setAttribute('aria-selected', isUrl ? 'false' : 'true');
    $('panel-url').hidden = !isUrl;
    $('panel-html').hidden = isUrl;
    $('tab-url').tabIndex = isUrl ? 0 : -1;
    $('tab-html').tabIndex = isUrl ? -1 : 0;
  }

  function normalizeUrl(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
    var u;
    try { u = new URL(s); } catch (e) { return null; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return u;
  }

  function fetchWithTimeout(url, ms) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, ms);
    return fetch(url, { mode: 'cors', credentials: 'omit', redirect: 'follow', referrerPolicy: 'no-referrer', signal: ctl.signal })
      .then(function (res) { clearTimeout(timer); return res; }, function (err) { clearTimeout(timer); throw err; });
  }

  var MAX_HTML = 3 * 1024 * 1024;

  function analyzeAndRender(html, urlObj) {
    if (html.length > MAX_HTML) {
      toast('HTML이 너무 큽니다(3MB 초과). 일부만 붙여넣어 주세요.', true);
      return null;
    }
    var r = analyzeHtml(html, { url: urlObj ? urlObj.href : '' });
    renderResult(r);
    return r;
  }

  function checkRobotsAndSitemap(urlObj, token) {
    var origin = urlObj.origin;
    var rows = [];
    return fetchWithTimeout(origin + '/robots.txt', 8000).then(function (res) {
      if (token !== state.token) return null;
      if (res.status === 404) {
        rows.push({ k: 'robots.txt', v: '없음 (404)', note: '검색엔진에 크롤러 규칙 파일이 없습니다.' });
        return fetchWithTimeout(origin + '/sitemap.xml', 8000).then(function (r2) {
          rows.push({ k: 'sitemap.xml', v: r2.ok ? '있음' : (r2.status === 404 ? '없음 (404)' : '확인 불가 (HTTP ' + r2.status + ')'), note: r2.ok ? 'robots.txt에 Sitemap 줄을 추가하면 더 확실합니다.' : '' });
          return rows;
        }).catch(function () { rows.push({ k: 'sitemap.xml', v: '확인 불가 (CORS/네트워크)' }); return rows; });
      }
      if (!res.ok) { rows.push({ k: 'robots.txt', v: '확인 불가 (HTTP ' + res.status + ')', note: '' }); return rows; }
      return res.text().then(function (txt) {
        if (token !== state.token) return null;
        var sm = [];
        txt.split(/\r?\n/).forEach(function (line) {
          var m = /^\s*sitemap\s*:\s*(\S+)/i.exec(line);
          if (m) sm.push(m[1]);
        });
        var disallowAll = /user-agent\s*:\s*\*\s*[\s\S]{0,200}?disallow\s*:\s*\/\s*(\r?\n|$)/i.test(txt);
        rows.push({ k: 'robots.txt', v: '있음' + (sm.length ? ' · Sitemap ' + sm.length + '줄' : ' · Sitemap 줄 없음') + (disallowAll ? ' · 전체 차단(Dissallow: /) 주의' : ''), note: '' });
        if (sm.length) {
          rows.push({ k: 'sitemap.xml', v: 'robots.txt에 ' + sm.length + '개 선언됨', note: sm[0] });
          return rows;
        }
        return fetchWithTimeout(origin + '/sitemap.xml', 8000).then(function (r2) {
          rows.push({ k: 'sitemap.xml', v: r2.ok ? '있음' : (r2.status === 404 ? '없음 (404)' : '확인 불가 (HTTP ' + r2.status + ')'), note: '' });
          return rows;
        }).catch(function () { rows.push({ k: 'sitemap.xml', v: '확인 불가 (CORS/네트워크)' }); return rows; });
      });
    }).catch(function () {
      rows.push({ k: 'robots.txt', v: '확인 불가 (CORS/네트워크)', note: '상대 서버가 다른 도메인에서의 읽기를 막았습니다.' });
      rows.push({ k: 'sitemap.xml', v: '확인 불가 (CORS/네트워크)' });
      return rows;
    });
  }

  function runUrlCheck() {
    hideMsg();
    var input = $('url-input');
    var raw = input.value;
    var u = normalizeUrl(raw);
    if (!u) {
      showMsg('bad', ['점검할 주소를 확인해 주세요. 예: https://notopened.com/']);
      input.focus();
      return;
    }
    input.value = u.href;
    var btn = $('url-go');
    btn.disabled = true;
    btn.textContent = '불러오는 중…';
    var myToken = ++state.token;

    fetchWithTimeout(u.href, 12000).then(function (res) {
      if (!res.ok) {
        var err = new Error('HTTP ' + res.status);
        err.httpStatus = res.status;
        throw err;
      }
      return res.text();
    }).then(function (html) {
      if (myToken !== state.token) return;
      btn.disabled = false;
      btn.textContent = '점검하기';
      if (!html || !html.trim()) {
        showMsg('bad', ['가져온 내용이 비어 있습니다. HTML 붙여넣기 탭으로 점검해 보세요.']);
        return;
      }
      analyzeAndRender(html, u);
      toast('✅ ' + u.hostname + ' 점검 완료');
      checkRobotsAndSitemap(u, myToken).then(function (rows) {
        if (!rows || myToken !== state.token) return;
        appendExtraRows(rows);
      });
    }).catch(function (e) {
      if (myToken !== state.token) return;
      btn.disabled = false;
      btn.textContent = '점검하기';
      var reason = e && e.httpStatus ? 'HTTP ' + e.httpStatus + ' 응답' : (e && e.name === 'AbortError' ? '시간 초과 (12초)' : 'CORS 정책 또는 네트워크 오류');
      var frag = document.createDocumentFragment();
      var p1 = el('p');
      p1.appendChild(el('strong', null, '이 주소의 HTML을 브라우저에서 직접 가져올 수 없습니다.'));
      p1.appendChild(document.createTextNode(' (' + reason + ')'));
      frag.appendChild(p1);
      var p2 = el('p');
      p2.style.marginTop = '6px';
      p2.textContent = '외부 사이트 대부분은 보안 정책(CORS) 때문에 다른 도메인에서 HTML을 직접 읽지 못하게 막습니다. 실패를 결과로 꾸며내지 않고, 대신 HTML 붙여넣기로 똑같이 점검할 수 있습니다.';
      frag.appendChild(p2);
      var ul = el('ul');
      var li1 = el('li', null, '점검할 페이지에서 페이지 소스 보기(Ctrl+U · 모바일은 주소 앞에 view-source:를 붙임)를 엽니다.');
      var li2 = el('li', null, 'HTML 전체를 복사해(모바일은 길게 눌러 전체 선택) 아래 HTML 붙여넣기 탭에 붙여넣고 「HTML 점검하기」를 누르세요.');
      var li3 = el('li', null, 'notopened.com 내부 페이지처럼 CORS를 열어 둔 사이트는 URL만으로 바로 점검됩니다.');
      ul.appendChild(li1); ul.appendChild(li2); ul.appendChild(li3);
      frag.appendChild(ul);
      var actions = el('div', 'msg-actions');
      var b1 = el('button', 'btn small primary', 'HTML 붙여넣기 탭으로 전환 →');
      b1.type = 'button';
      b1.id = 'btn-to-paste';
      b1.addEventListener('click', function () {
        switchTab('html');
        var ta = $('html-input');
        ta.focus();
        ta.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
      var b2 = el('a', 'btn small', '새 탭에서 페이지 소스 열기');
      b2.href = u.href;
      b2.target = '_blank';
      b2.rel = 'noopener noreferrer';
      actions.appendChild(b1);
      actions.appendChild(b2);
      frag.appendChild(actions);
      var box = $('url-msg');
      box.className = 'msg warn';
      box.textContent = '';
      box.appendChild(frag);
      box.hidden = false;
    });
  }

  function runHtmlCheck() {
    var ta = $('html-input');
    var html = ta.value;
    if (!html || !html.trim()) {
      toast('점검할 HTML을 먼저 붙여넣어 주세요.', true);
      ta.focus();
      return;
    }
    analyzeAndRender(html, null);
    toast('✅ 붙여넣은 HTML 점검 완료 (서버 전송 없음)');
    var bodyEl = $('result-body');
    if (bodyEl && bodyEl.scrollIntoView) bodyEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function shareOrCopy() {
    var r = state.result;
    if (!r) return;
    var text = buildShareText(r);
    if (navigator.share) {
      navigator.share({ title: '무료 SEO 점검 — ' + r.targetLabel, text: text, url: 'https://notopened.com/seo/' })
        .then(function () { toast('공유 창을 열었습니다.'); })
        .catch(function (e) { if (e && e.name !== 'AbortError') toast('공유를 취소했거나 열 수 없습니다.', true); });
      return;
    }
    copyText(text).then(function (ok) {
      toast(ok ? '📋 카톡·메신저에 붙여넣을 결과 문구를 복사했습니다.' : '복사에 실패했습니다. 결과 문구를 길게 눌러 직접 복사해 주세요.', !ok);
    });
  }

  function copyResult() {
    var r = state.result;
    if (!r) return;
    copyText(buildShareText(r)).then(function (ok) {
      toast(ok ? '📋 결과 요약을 복사했습니다. 카톡·메신저에 붙여넣어 보내 보세요.' : '복사에 실패했습니다.', !ok);
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCard(r) {
    var Wc = 1080, Hc = 1080;
    var c = document.createElement('canvas');
    c.width = Wc; c.height = Hc;
    var ctx = c.getContext('2d');
    var font = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR","NanumGothic",sans-serif';
    var g = ctx.createLinearGradient(0, 0, Wc, Hc);
    g.addColorStop(0, '#16243d'); g.addColorStop(1, '#0b1220');
    ctx.fillStyle = g; ctx.fillRect(0, 0, Wc, Hc);
    ctx.fillStyle = 'rgba(250,204,21,0.10)';
    ctx.beginPath(); ctx.arc(920, 130, 260, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.font = '800 34px ' + font;
    ctx.fillText('notopened · 무료 SEO 점검기', 72, 100);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 48px ' + font;
    var label = r.targetLabel.length > 30 ? r.targetLabel.slice(0, 29) + '…' : r.targetLabel;
    ctx.fillText(label, 72, 178);

    /* 점수 원 */
    var cx = 240, cy = 440, rad = 140;
    ctx.lineWidth = 26;
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
    var color = r.gradeClass === 'ok' ? (r.score >= 90 ? '#34d399' : '#facc15') : (r.gradeClass === 'warn' ? '#fb923c' : '#f87171');
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (r.score / 100)); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.font = '900 128px ' + font;
    ctx.fillText(String(r.score), cx, cy + 26);
    ctx.font = '700 32px ' + font;
    ctx.fillStyle = '#abb8cd';
    ctx.fillText('/ 100', cx, cy + 74);

    ctx.textAlign = 'left';
    ctx.fillStyle = color;
    ctx.font = '900 64px ' + font;
    ctx.fillText(r.grade, 440, 420);
    ctx.fillStyle = '#dbe4f5';
    ctx.font = '600 34px ' + font;
    var sub = String(r.title || '').replace(/\s*\|\s*notopened\s*$/i, '');
    if (sub === '(타이틀 없음)') sub = '';
    if (sub.length > 26) sub = sub.slice(0, 25) + '…';
    ctx.fillText(sub, 440, 480);

    /* 고칠 것 3개 */
    var y = 640;
    ctx.fillStyle = '#facc15';
    ctx.font = '800 34px ' + font;
    ctx.fillText(r.priority.length ? '우선 고칠 것' : '모든 항목 통과 🎉', 72, y);
    y += 58;
    ctx.font = '600 34px ' + font;
    r.priority.slice(0, 4).forEach(function (p) {
      var line = '• ' + p.fix;
      if (line.length > 34) line = line.slice(0, 33) + '…';
      ctx.fillStyle = '#e2e8f5';
      ctx.fillText(line, 72, y);
      y += 52;
    });
    if (!r.priority.length) {
      ctx.fillStyle = '#e2e8f5';
      ctx.fillText('• 타이틀 · 메타 설명 · H1 · OG · JSON-LD 모두 정상', 72, y);
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 28px ' + font;
    ctx.fillText('점수는 자체 배점 기준 참고 지표', 72, 1000);
    ctx.fillStyle = '#facc15';
    ctx.font = '800 30px ' + font;
    ctx.textAlign = 'right';
    ctx.fillText('notopened.com/seo/', Wc - 72, 1000);
    ctx.textAlign = 'left';
    return c;
  }

  function saveCard() {
    var r = state.result;
    if (!r) return;
    try {
      var c = drawCard(r);
      c.toBlob(function (blob) {
        if (!blob) { toast('카드 이미지를 만들지 못했습니다.', true); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'notopened-seo-score.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        toast('🖼 결과 카드 PNG를 저장했습니다.');
      }, 'image/png');
    } catch (e) {
      toast('이 브라우저에서는 카드 저장을 지원하지 않습니다.', true);
    }
  }

  /* ────────────────────────── 초기화 ────────────────────────── */

  function init() {
    if (!$('tab-url')) return;
    $('tab-url').addEventListener('click', function () { switchTab('url'); });
    $('tab-html').addEventListener('click', function () { switchTab('html'); });
    $('tab-url').addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { switchTab('html'); $('tab-html').focus(); } });
    $('tab-html').addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { switchTab('url'); $('tab-url').focus(); } });

    $('url-go').addEventListener('click', runUrlCheck);
    $('url-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); runUrlCheck(); }
    });
    $('sample-notopened').addEventListener('click', function () {
      switchTab('url');
      $('url-input').value = 'https://notopened.com/';
      runUrlCheck();
    });
    $('sample-flawed-url').addEventListener('click', function () {
      switchTab('html');
      $('html-input').value = SAMPLE_FLAWED;
      runHtmlCheck();
    });
    $('html-go').addEventListener('click', runHtmlCheck);
    $('sample-flawed').addEventListener('click', function () {
      $('html-input').value = SAMPLE_FLAWED;
      toast('예시 HTML을 넣었습니다. 「HTML 점검하기」를 눌러 보세요.');
    });
    $('html-clear').addEventListener('click', function () {
      $('html-input').value = '';
      $('html-input').focus();
    });
    $('btn-copy').addEventListener('click', copyResult);
    $('btn-share').addEventListener('click', shareOrCopy);
    $('btn-card').addEventListener('click', saveCard);

    /* 결과 패널의 샘플 버튼 */
    var quick = $('empty-sample');
    if (quick) quick.addEventListener('click', function () {
      switchTab('url');
      $('url-input').value = 'https://notopened.com/';
      runUrlCheck();
      $('url-input').scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* QA·디버그용 (읽기 전용) */
  window.notopenedSeo = Object.freeze({ analyze: analyzeHtml, buildShareText: buildShareText, sampleFlawed: SAMPLE_FLAWED });
})();
