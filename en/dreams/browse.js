'use strict';
const dreamSearch = document.getElementById('dream-search');
const dreamQuery = document.getElementById('dream-query');
const dreamResults = document.getElementById('dream-results');
const dreamEmpty = document.getElementById('dream-empty');
const dreamFilters = document.getElementById('dream-filters');
const dreamCards = [...document.querySelectorAll('[data-dream-card]')].map(card => ({
  card,
  category: card.dataset.category || '',
  terms: (card.textContent + ' ' + card.dataset.terms).toLowerCase().normalize('NFC')
}));
let activeCategory = 'all';

function filterDreams() {
  const words = dreamQuery.value.toLowerCase().normalize('NFC').trim().split(/\s+/).filter(Boolean);
  let matches = 0;
  for (const item of dreamCards) {
    const inCategory = activeCategory === 'all' || item.category === activeCategory;
    const inSearch = words.every(word => item.terms.includes(word));
    item.card.hidden = !(inCategory && inSearch);
    if (!item.card.hidden) matches++;
  }
  dreamResults.textContent = matches + ' ' + (matches === 1 ? 'guide' : 'guides');
  dreamEmpty.hidden = matches !== 0;
}
if (dreamFilters) {
  dreamFilters.addEventListener('click', event => {
    const button = event.target.closest('button[data-cat]');
    if (!button) return;
    activeCategory = button.dataset.cat;
    for (const chip of dreamFilters.querySelectorAll('button[data-cat]')) {
      chip.setAttribute('aria-pressed', String(chip === button));
    }
    filterDreams();
  });
}
dreamQuery.addEventListener('input', filterDreams);
dreamSearch.hidden = false;
if (dreamFilters) dreamFilters.hidden = false;
filterDreams();

/* 2026-12-07 3차: 카테고리 칩에 편수 표시 + Random dream pick */
const dreamRandom = document.getElementById('dream-random');
const dreamRandomNote = document.getElementById('dream-random-note');
if (dreamFilters) {
  for (const chip of dreamFilters.querySelectorAll('button[data-cat]')) {
    const cat = chip.dataset.cat;
    const n = cat === 'all' ? dreamCards.length : dreamCards.filter(item => item.category === cat).length;
    const base = chip.textContent.replace(/\s+\d+$/, '').trim();
    chip.textContent = base + ' ' + n;
  }
}
if (dreamRandom) {
  dreamRandom.addEventListener('click', () => {
    const pool = dreamCards.filter(item => !item.card.hidden);
    if (!pool.length) {
      dreamRandomNote.textContent = 'No guide matches this filter yet — clear the search and try again.';
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    for (const item of dreamCards) item.card.classList.remove('dream-picked');
    pick.card.classList.add('dream-picked');
    pick.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const title = pick.card.querySelector('h2');
    const link = pick.card.querySelector('a');
    dreamRandomNote.innerHTML = 'Today’s pick: <a href="' + link.getAttribute('href') + '">' + title.textContent + '</a> — read it, or press again for another.';
    window.setTimeout(() => pick.card.classList.remove('dream-picked'), 2600);
  });
}
