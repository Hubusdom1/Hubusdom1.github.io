'use strict';
// Paso a paso de la práctica de HBase: HFiles (bloques proporcionales a sus bytes), bytes y filas.
(() => {
  const box = document.querySelector('[data-hbase]');
  if (!box) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  const stages = JSON.parse(box.dataset.stages);
  const L = JSON.parse(box.dataset.labels);
  const nf = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', { useGrouping: 'always' });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let current = 2;

  box.innerHTML = `
    <div class="stages" role="group" aria-label="${esc(L.step)}">
      ${stages.map((s, i) => `<button type="button" class="chip" data-i="${i}">${i + 1}. ${esc(s.title)}</button>`).join('')}
    </div>
    <div class="stage" aria-live="polite"></div>`;
  const view = box.querySelector('.stage');

  function render() {
    const s = stages[current];
    const total = s.files.reduce((a, b) => a + b, 0);
    box.querySelectorAll('[data-i]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.i) === current)));
    const files = s.files.length
      ? `<div class="hfiles" role="img" aria-label="${s.files.length} ${L.files}: ${s.files.map((b) => nf.format(b)).join(', ')} ${L.bytes}">
          ${s.files.map((b, i) => `<div class="hfile${s.newFiles.includes(i) ? ' is-new' : ''}" style="flex:${b} 1 0" title="${nf.format(b)} ${L.bytes}"></div>`).join('')}
        </div>`
      : `<div class="hfiles-empty">${esc(L.empty)}</div>`;
    view.innerHTML = `
      ${files}
      <div class="hbase-stats">
        <div><strong>${s.files.length}</strong><span>${L.files}</span></div>
        <div><strong>${nf.format(total)}</strong><span>${L.bytes}</span></div>
        <div><strong>${nf.format(s.rows)}</strong><span>${L.rows}</span></div>
      </div>
      <p>${esc(s.text)}</p>
      <pre class="code"><code>${esc(s.command)}</code></pre>
      <p class="actions">
        <button type="button" class="chip" data-move="-1"${current === 0 ? ' disabled' : ''}>${esc(L.prev)}</button>
        <button type="button" class="chip" data-move="1"${current === stages.length - 1 ? ' disabled' : ''}>${esc(L.next)}</button>
      </p>`;
  }

  box.addEventListener('click', (event) => {
    const pick = event.target.closest('[data-i]');
    const move = event.target.closest('[data-move]');
    if (pick) current = Number(pick.dataset.i);
    else if (move) current = Math.min(stages.length - 1, Math.max(0, current + Number(move.dataset.move)));
    else return;
    render();
    if (move) box.querySelector(`[data-move="${move.dataset.move}"]:not([disabled])`)?.focus();
  });
  render();
})();
