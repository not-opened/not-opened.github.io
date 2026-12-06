(() => {
  'use strict';
  const form = document.getElementById('ask-form');
  const question = document.getElementById('question');
  const hint = document.getElementById('question-hint');
  const input = document.getElementById('form-question');
  const defaultTopic = new URLSearchParams(location.search).get('topic');
  if (defaultTopic === 'saju') form.elements.askTopic.value = 'saju';
  const startHint = hint.textContent;
  const update = () => {
    hint.textContent = form.elements.askTopic.value === 'saju'
      ? 'Ask about one part of the chart or the tradition. Do not include your birth details. Up to 480 characters.'
      : startHint;
    question.setCustomValidity('');
  };
  form.addEventListener('change', update);
  question.addEventListener('input', () => question.setCustomValidity(''));
  form.addEventListener('submit', event => {
    const text = question.value.trim();
    if (!text || text.length > 480) {
      event.preventDefault();
      question.setCustomValidity('Enter a question of one to 480 characters.');
      question.reportValidity();
      return;
    }
    input.value = (form.elements.askTopic.value === 'saju' ? '[EN SAJU] ' : '[EN DREAM] ') + text;
  });
  update();
  document.getElementById('ask-submit').disabled = false;
})();
