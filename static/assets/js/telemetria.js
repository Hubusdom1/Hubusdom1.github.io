'use strict';
// Demo de latencia: mueve la ventana de 5 minutos y cambia la regla de anomalías.
// Los resultados vienen calculados con SQLite (scripts/telemetry_demo.py); aquí solo se dibujan.
(() => {
  const box = document.querySelector('[data-telemetry]');
  if (!box) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  const L = {
    es: {
      loading: 'Cargando datos…',
      error: 'No se pudieron cargar los datos de la demo. Recarga la página.',
      window: 'Ventana de cinco minutos',
      rule: 'Regla de anomalías',
      relative: 'media + 2σ',
      fixed: 'más de 100 ms',
      peak: (r, v) => `Mayor pico: ${r}, con ${v} ms`,
      tie: (d) => ` (gana por ${d} ms)`,
      router: (n) => `Router ${n}`,
      th: ['Router', 'Máximo', 'Media', 'Desviación', 'Anomalías'],
      caption: (a, b) => `Resultados en SQLite para la ventana de ${a} a ${b} UTC`,
      threshold: (v) => `umbral ${v}`,
      sql: 'Ver las consultas con la ventana fijada',
      chartLabel: (a, b) => `Latencia por segundo de los dos routers entre ${a} y ${b} UTC`,
      tipIdle: 'Pasa el dedo o el ratón por la gráfica para ver cada segundo.',
      tip: (t, a, b) => `${t} UTC. Router 1: ${a} ms. Router 2: ${b} ms.`,
      seconds: 's',
    },
    en: {
      loading: 'Loading data…',
      error: 'The demo data could not be loaded. Reload the page.',
      window: 'Five-minute window',
      rule: 'Anomaly rule',
      relative: 'mean + 2σ',
      fixed: 'over 100 ms',
      peak: (r, v) => `Highest spike: ${r}, with ${v} ms`,
      tie: (d) => ` (wins by ${d} ms)`,
      router: (n) => `Router ${n}`,
      th: ['Router', 'Max', 'Mean', 'Std dev', 'Anomalies'],
      caption: (a, b) => `SQLite results for the window from ${a} to ${b} UTC`,
      threshold: (v) => `threshold ${v}`,
      sql: 'See the queries with the window fixed',
      chartLabel: (a, b) => `Latency per second for both routers between ${a} and ${b} UTC`,
      tipIdle: 'Drag a finger or the mouse across the chart to read each second.',
      tip: (t, a, b) => `${t} UTC. Router 1: ${a} ms. Router 2: ${b} ms.`,
      seconds: 's',
    },
  }[lang];
  const nf = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const f = (v) => nf.format(v);
  const hhmm = (iso) => iso.slice(11, 16);
  const hhmmss = (iso) => iso.slice(11, 19);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  box.textContent = L.loading;
  fetch(box.dataset.src)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(init)
    .catch(() => { box.textContent = L.error; });

  function init(data) {
    const W = data.windows;
    const state = { i: 0, rule: 'relative' };
    box.innerHTML = `
      <div class="demo-controls">
        <div>
          <label for="tw-range">${L.window}: <output id="tw-out"></output></label>
          <input id="tw-range" type="range" min="0" max="${W.length - 1}" step="1" value="0">
          <div class="range-labels" aria-hidden="true"><span>${hhmm(W[0].hasta)}</span><span>${hhmm(W[W.length - 1].hasta)}</span></div>
        </div>
        <fieldset>
          <legend>${L.rule}</legend>
          <div class="segmented">
            <button type="button" data-rule="relative" aria-pressed="true">${L.relative}</button>
            <button type="button" data-rule="fixed" aria-pressed="false">${L.fixed}</button>
          </div>
        </fieldset>
      </div>
      <p class="demo-answer" aria-live="polite"></p>
      <p class="small" aria-hidden="true">
        <span class="swatch r1"></span>${L.router(1)}&nbsp;&nbsp;&nbsp;<span class="swatch r2"></span>${L.router(2)}
      </p>
      <svg class="chart" viewBox="0 0 640 270" role="img"></svg>
      <p class="chart-tip">${L.tipIdle}</p>
      <div class="scroll-x"><table class="data"><caption></caption><thead><tr>${L.th.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
      <details class="sql"><summary>${L.sql}</summary><pre class="code"><code></code></pre></details>`;

    const range = box.querySelector('#tw-range');
    const out = box.querySelector('#tw-out');
    const answer = box.querySelector('.demo-answer');
    const svg = box.querySelector('svg');
    const tip = box.querySelector('.chart-tip');
    const caption = box.querySelector('caption');
    const tbody = box.querySelector('tbody');
    const sql = box.querySelector('details code');

    // El ancho del viewBox sigue al ancho real de la gráfica para que el texto no se encoja en el móvil
    let VBW = 640;
    const X0 = 44, Y0 = 250, Y1 = 14, YMAX = 270;
    let X1 = VBW - 54;
    const x = (s) => X0 + (s / (data.meta.window_s - 1)) * (X1 - X0);
    const y = (v) => Y0 - (Math.min(v, YMAX) / YMAX) * (Y0 - Y1);

    function render() {
      VBW = Math.round(Math.max(320, Math.min(640, svg.clientWidth || 640)));
      X1 = VBW - 54;
      svg.setAttribute('viewBox', `0 0 ${VBW} 270`);
      const w = W[state.i];
      const r = w.results;
      out.textContent = `${hhmm(w.desde)}–${hhmm(w.hasta)} UTC`;
      const best = r.router1.max >= r.router2.max ? 1 : 2;
      const diff = Math.abs(r.router1.max - r.router2.max);
      answer.textContent = L.peak(L.router(best), f(r[`router${best}`].max)) + (diff < 1 ? L.tie(f(diff)) : '');

      // Gráfica
      const s1 = data.series.router1.slice(w.start, w.end);
      const s2 = data.series.router2.slice(w.start, w.end);
      const pts = (s) => s.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
      let grid = '';
      for (const v of [0, 50, 100, 150, 200, 250]) {
        grid += `<line class="grid" x1="${X0}" x2="${X1}" y1="${y(v)}" y2="${y(v)}"/><text x="${X0 - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
      }
      grid += `<text x="${X0 - 8}" y="${Y1 - 2}" text-anchor="end">ms</text>`;
      for (const m of VBW < 480 ? [0, 120, 240] : [0, 60, 120, 180, 240, 299]) {
        const label = m === 299 ? hhmm(w.hasta) : hhmm(new Date(Date.parse(w.desde) + m * 1000).toISOString());
        grid += `<text x="${x(m)}" y="${Y0 + 16}" text-anchor="middle">${label}</text>`;
      }
      let thresholds = '';
      if (state.rule === 'relative') {
        const t1 = r.router1.threshold, t2 = r.router2.threshold;
        thresholds = `<line class="th1" x1="${X0}" x2="${X1}" y1="${y(t1)}" y2="${y(t1)}" stroke-width="1.5"/>
          <line class="th2" x1="${X0}" x2="${X1}" y1="${y(t2)}" y2="${y(t2)}" stroke-width="1.5"/>
          <text class="lbl" x="${X1 + 4}" y="${y(Math.max(t1, t2)) - 2}">${f(Math.max(t1, t2))}</text>
          <text class="lbl" x="${X1 + 4}" y="${y(Math.min(t1, t2)) + 12}">${f(Math.min(t1, t2))}</text>`;
      } else {
        thresholds = `<line class="th0" x1="${X0}" x2="${X1}" y1="${y(100)}" y2="${y(100)}" stroke-width="1.5"/><text class="lbl" x="${X1 + 4}" y="${y(100) + 4}">100</text>`;
      }
      svg.setAttribute('aria-label', L.chartLabel(hhmm(w.desde), hhmm(w.hasta)));
      svg.innerHTML = `${grid}
        <polyline class="l2" fill="none" stroke-width="2" stroke-linejoin="round" points="${pts(s2)}"/>
        <polyline class="l1" fill="none" stroke-width="2" stroke-linejoin="round" points="${pts(s1)}"/>
        ${thresholds}
        <line class="cursor" x1="0" x2="0" y1="${Y1}" y2="${Y0}" stroke="var(--tinta)" stroke-width="1" visibility="hidden"/>
        <rect x="${X0}" y="${Y1}" width="${X1 - X0}" height="${Y0 - Y1}" fill="transparent"/>`;

      // Tabla
      caption.textContent = L.caption(hhmm(w.desde), hhmm(w.hasta));
      tbody.innerHTML = ['router1', 'router2'].map((d, k) => {
        const v = r[d];
        const count = state.rule === 'relative' ? `${v.anomalies} <span class="muted small">(${L.threshold(f(v.threshold))})</span>` : `${v.over100}`;
        return `<tr><td><span class="swatch r${k + 1}"></span>${L.router(k + 1)}</td><td>${f(v.max)}</td><td>${f(v.mean)}</td><td>${f(v.std)}</td><td>${count}</td></tr>`;
      }).join('');

      // SQL con la ventana fijada
      const fill = (q) => q.replaceAll(':desde', `'${w.desde}'`).replaceAll(':hasta', `'${w.hasta}'`);
      sql.innerHTML = esc([fill(data.queries.max), fill(data.queries.stats), fill(state.rule === 'relative' ? data.queries.anomalies : data.queries.fixed)].join('\n\n'));
    }

    function pointer(event) {
      const w = W[state.i];
      const rect = svg.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / rect.width) * VBW;
      const k = Math.round(((px - X0) / (X1 - X0)) * (data.meta.window_s - 1));
      const cursor = svg.querySelector('.cursor');
      if (k < 0 || k >= data.meta.window_s) { cursor.setAttribute('visibility', 'hidden'); tip.textContent = L.tipIdle; return; }
      cursor.setAttribute('x1', x(k)); cursor.setAttribute('x2', x(k)); cursor.setAttribute('visibility', 'visible');
      const t = hhmmss(new Date(Date.parse(w.desde) + k * 1000).toISOString());
      tip.textContent = L.tip(t, f(data.series.router1[w.start + k]), f(data.series.router2[w.start + k]));
    }

    range.addEventListener('input', () => { state.i = Number(range.value); render(); });
    box.querySelectorAll('[data-rule]').forEach((b) => b.addEventListener('click', () => {
      state.rule = b.dataset.rule;
      box.querySelectorAll('[data-rule]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      render();
    }));
    svg.addEventListener('pointermove', pointer);
    svg.addEventListener('pointerdown', pointer);
    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(render, 150); });
    svg.addEventListener('pointerleave', () => { svg.querySelector('.cursor').setAttribute('visibility', 'hidden'); tip.textContent = L.tipIdle; });
    render();
  }
})();
