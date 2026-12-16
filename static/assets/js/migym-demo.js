'use strict';
// Demo de Mi Gym: construye dos sesiones de ejemplo y llama al motor original
// (window.GYM_PROGRESSION, cargado desde progression-engine.js sin modificar).
(() => {
  const box = document.querySelector('[data-migym]');
  if (!box || !window.GYM_PROGRESSION) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';

  const EXERCISE = { id: 'prensa', sets: 3, min: 8, max: 12 };
  const KG = 60;
  const NOW = Date.UTC(2026, 11, 11, 9, 0); // viernes
  const THURSDAY = Date.UTC(2026, 11, 10, 19, 0);
  const MONDAY = Date.UTC(2026, 11, 7, 19, 0);
  const SAME_THURSDAY = Date.UTC(2026, 11, 10, 17, 30);

  const PRESETS = {
    up: { s1: [12, 12, 12], r1: 2, s2: [12, 12, 12], r2: 2, sameDay: false, step: '2.5' },
    margin: { s1: [12, 12, 12], r1: 2, s2: [12, 12, 12], r2: 1, sameDay: false, step: '2.5' },
    rep: { s1: [12, 12, 12], r1: 2, s2: [12, 12, 11], r2: 2, sameDay: false, step: '2.5' },
    sameday: { s1: [12, 12, 12], r1: 2, s2: [12, 12, 12], r2: 2, sameDay: true, step: '2.5' },
  };

  const T = {
    es: {
      presets: 'Ejemplos',
      presetNames: { up: 'Sube el peso', margin: 'Sin margen al final', rep: 'Falta una repetición', sameday: 'Mismo día' },
      s1: 'Sesión anterior',
      s2: 'Última sesión',
      day1: { false: 'Lunes 7 de diciembre', true: 'Jueves 10 de diciembre, por la tarde' },
      day2: 'Jueves 10 de diciembre',
      dayLabel: 'Día',
      dayOptions: { false: 'Lunes', true: 'El mismo jueves' },
      set: (n) => `Serie ${n}`,
      less: 'Una repetición menos',
      more: 'Una repetición más',
      reps: (n) => `${n} rep.`,
      rir: 'Repeticiones en reserva en la última serie',
      rirOptions: [['', 'Sin indicar'], ['0', 'Ninguna'], ['1', 'Una'], ['2', 'Dos'], ['3', 'Tres o más']],
      step: 'Menor salto de peso disponible',
      stepOptions: [['2.5', '2,5 kg'], ['10', '10 kg'], ['', 'Sin indicar']],
      next: 'Propuesta para la siguiente sesión',
      target: (kg, reps) => `${kg} kg en 3 series de ${reps[0]}, ${reps[1]} y ${reps[2]} repeticiones`,
      noLoad: 'Sin carga propuesta: hay que revisar la referencia.',
      status: 'Estado que devuelve el motor',
    },
    en: {
      presets: 'Examples',
      presetNames: { up: 'Add weight', margin: 'No margin at the end', rep: 'One rep short', sameday: 'Same day' },
      s1: 'Previous session',
      s2: 'Latest session',
      day1: { false: 'Monday 7 December', true: 'Thursday 10 December, afternoon' },
      day2: 'Thursday 10 December',
      dayLabel: 'Day',
      dayOptions: { false: 'Monday', true: 'Same Thursday' },
      set: (n) => `Set ${n}`,
      less: 'One rep fewer',
      more: 'One rep more',
      reps: (n) => `${n} reps`,
      rir: 'Reps in reserve on the last set',
      rirOptions: [['', 'Not logged'], ['0', 'None'], ['1', 'One'], ['2', 'Two'], ['3', 'Three or more']],
      step: 'Smallest available weight jump',
      stepOptions: [['2.5', '2.5 kg'], ['10', '10 kg'], ['', 'Not set']],
      next: 'Suggestion for the next session',
      target: (kg, reps) => `${kg} kg for 3 sets of ${reps[0]}, ${reps[1]} and ${reps[2]} reps`,
      noLoad: 'No load suggested: the reference needs reviewing.',
      status: 'Status returned by the engine',
    },
  }[lang];

  // Traducción de los títulos y mensajes del motor (la app está en español)
  const EN = {
    'Crear tu primera referencia': 'Create your first reference',
    'Revisar la referencia': 'Review the reference',
    'Mantener la referencia': 'Keep the reference',
    'Una repetición más': 'One more rep',
    'Confirmar el salto de carga': 'Confirm the weight jump',
    'Revisar el salto disponible': 'Review the available jump',
    'Probar el siguiente peso': 'Try the next weight',
    'Falta el esfuerzo de la última serie. Repite una referencia cómoda y anota cuántas repeticiones te quedaban.': 'The effort for the last set is missing. Repeat a comfortable reference and note how many reps you had left.',
    'En alguna serie anotaste poco margen. Mantén o ajusta la carga para completar el trabajo con control.': 'You logged little margin on a set. Keep or adjust the load so you complete the work with control.',
    'Alguna serie quedó por debajo del rango actual. Revisa la carga y el esfuerzo antes de intentar progresar.': 'A set fell below the current range. Check the load and the effort before trying to progress.',
    'Has llegado al máximo del rango con margen. Confírmalo en otra sesión comparable antes de proponer más peso.': 'You reached the top of the range with margin. Confirm it in another comparable session before more weight is suggested.',
    'Has completado el máximo del rango con margen en dos sesiones. Indica el menor salto de peso disponible para calcular una propuesta.': 'You completed the top of the range with margin in two sessions. Enter the smallest available weight jump to calculate a suggestion.',
    'El salto indicado supera el límite conservador de esta propuesta (10 % de la carga), o el rango admitido. Mantén la referencia y revisa una progresión adecuada.': 'The jump entered exceeds the conservative limit for this suggestion (10% of the load), or the allowed range. Keep the reference and review a suitable progression.',
    'En dos sesiones comparables completaste el máximo del rango con al menos dos repeticiones en reserva al terminar. Se propone un salto disponible y volver al inicio del rango.': 'In two comparable sessions you completed the top of the range with at least two reps in reserve at the end. It suggests one available jump and going back to the bottom of the range.',
  };
  const tr = (text) => {
    if (lang === 'es') return text;
    const rep = text.match(/^Completaste el rango .* Prueba una repetición más en la serie (\d+), con la misma carga\.$/);
    if (rep) return `You stayed within the range and logged at least two reps in reserve at the end. Try one more rep on set ${rep[1]}, with the same load.`;
    return EN[text] || text;
  };
  const kgFmt = (v) => new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', { maximumFractionDigits: 2 }).format(v);

  const state = structuredClone(PRESETS.up);

  function session(key) {
    const reps = state[key];
    const rir = key === 's1' ? 'r1' : 'r2';
    const dayControl = key === 's1'
      ? `<label class="small">${T.dayLabel} <select data-day>${['false', 'true'].map((v) => `<option value="${v}"${String(state.sameDay) === v ? ' selected' : ''}>${T.dayOptions[v]}</option>`).join('')}</select></label>`
      : `<p class="meta">${T.day2}</p>`;
    return `<div class="session">
      <h3>${T[key]}</h3>
      ${key === 's1' ? `<p class="meta">${T.day1[state.sameDay]}</p>` : ''}
      ${dayControl}
      ${reps.map((n, i) => `<div class="set-row"><span>${T.set(i + 1)}</span>
        <span class="stepper">
          <button type="button" data-s="${key}" data-i="${i}" data-d="-1" aria-label="${T.less}, ${T.set(i + 1)}">−</button>
          <output aria-live="polite">${kgFmt(KG)} kg × ${n}</output>
          <button type="button" data-s="${key}" data-i="${i}" data-d="1" aria-label="${T.more}, ${T.set(i + 1)}">+</button>
        </span></div>`).join('')}
      <label class="small" style="display:block;margin-top:.5rem">${T.rir}<br>
        <select data-rir="${rir}">${T.rirOptions.map(([v, l]) => `<option value="${v}"${String(state[rir] ?? '') === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
      </label>
    </div>`;
  }

  function history() {
    const make = (id, finished, reps, rir) => ({
      id, finished,
      exercises: [{
        id: EXERCISE.id, sets: 3, min: EXERCISE.min, max: EXERCISE.max, plannedSets: 3,
        logs: reps.map((r, i) => {
          const log = { kg: KG, reps: r, done: true };
          if (i === reps.length - 1 && Number.isInteger(rir)) log.rir = rir;
          return log;
        }),
      }],
    });
    return [
      make('anterior', state.sameDay ? SAME_THURSDAY : MONDAY, state.s1, state.r1),
      make('ultima', THURSDAY, state.s2, state.r2),
    ];
  }

  function render() {
    const step = state.step === '' ? null : Number(state.step);
    const g = window.GYM_PROGRESSION.suggest(EXERCISE, history(), { step, known: true, duplicate: false, now: NOW });
    const active = Object.entries(PRESETS).find(([, p]) => JSON.stringify(p) === JSON.stringify(state))?.[0];
    box.innerHTML = `
      <div class="demo-controls">
        <div><span class="small" style="font-weight:700">${T.presets}</span>
          <div class="presets">${Object.keys(PRESETS).map((k) => `<button type="button" class="chip" data-preset="${k}" aria-pressed="${k === active}">${T.presetNames[k]}</button>`).join('')}</div>
        </div>
        <div class="sessions">${session('s1')}${session('s2')}</div>
        <label>${T.step} <select data-step>${T.stepOptions.map(([v, l]) => `<option value="${v}"${state.step === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      <div class="proposal" aria-live="polite">
        <p class="small muted" style="margin-bottom:.25rem">${T.next}</p>
        <p class="demo-answer">${tr(g.title)}</p>
        <p class="target">${g.kg === null ? T.noLoad : T.target(kgFmt(g.kg), g.reps)}</p>
        <p>${tr(g.reason)}</p>
        <p class="small muted">${T.status}: <code>${g.status}</code></p>
      </div>`;
  }

  box.addEventListener('click', (event) => {
    const preset = event.target.closest('[data-preset]');
    if (preset) { Object.assign(state, structuredClone(PRESETS[preset.dataset.preset])); render(); focusAgain(`[data-preset="${preset.dataset.preset}"]`); return; }
    const b = event.target.closest('button[data-s]');
    if (!b) return;
    const arr = state[b.dataset.s];
    const i = Number(b.dataset.i);
    arr[i] = Math.min(13, Math.max(6, arr[i] + Number(b.dataset.d)));
    render();
    focusAgain(`button[data-s="${b.dataset.s}"][data-i="${i}"][data-d="${b.dataset.d}"]`);
  });
  box.addEventListener('change', (event) => {
    const el = event.target;
    if (el.matches('[data-rir]')) state[el.dataset.rir] = el.value === '' ? null : Number(el.value);
    if (el.matches('[data-day]')) state.sameDay = el.value === 'true';
    if (el.matches('[data-step]')) state.step = el.value;
    const selector = el.matches('[data-rir]') ? `[data-rir="${el.dataset.rir}"]` : el.matches('[data-day]') ? '[data-day]' : '[data-step]';
    render();
    focusAgain(selector);
  });
  // Al redibujar, el foco vuelve al control que se estaba usando (teclado y lector de pantalla)
  function focusAgain(selector) { box.querySelector(selector)?.focus(); }

  render();
})();
