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
