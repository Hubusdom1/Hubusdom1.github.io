'use strict';
// Portada: el visitante elige un router y se muestra la respuesta con las barras.
(() => {
  const group = document.querySelector('[data-guess]');
  const reveal = document.getElementById('respuesta');
  if (!group || !reveal) return;
  const verdict = reveal.querySelector('.verdict');

  group.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-router]');
    if (!button) return;
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    verdict.textContent = button.dataset.router === 'router2' ? reveal.dataset.right : reveal.dataset.wrong;
    const firstTime = reveal.hidden;
    reveal.hidden = false;
    // Un solo movimiento: las barras crecen la primera vez que se muestra la respuesta
    requestAnimationFrame(() => requestAnimationFrame(() => reveal.classList.add('is-open')));
    if (firstTime && reveal.getBoundingClientRect().top > window.innerHeight * 0.75) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      reveal.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  });
})();
