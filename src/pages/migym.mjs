import { layout } from '../layout.mjs';
import { PAGES, LINKS, rel, esc } from '../site.mjs';

// Extracto simplificado de progression-engine.js (la demo ejecuta el original completo)
const EXCERPT = {
  es: `// Poco margen en alguna serie: mantener la carga
if (logs.some(l => Number.isInteger(l.rir) && l.rir < 2)) return mantener;

// Aún quedan repeticiones dentro del rango: +1 en la serie más floja
if (logs.some(l => l.reps < exercise.max)) return unaRepeticionMas;

// Para subir peso hace falta otra sesión comparable,
// en otro día y de los últimos 42 días
const repite = anterior
  && otroDia(anterior, ultima)
  && ahora - anterior.finished <= 42 * DIA
  && seriesAnteriores.every(l => l.kg === kg && l.reps >= exercise.max)
  && seriesAnteriores.at(-1).rir >= 2;
if (!repite) return mantener;

// El salto no puede superar el 10 % de la carga
if (salto / kg > 0.1) return revisarSalto;
return { kg: kg + salto, reps: Array(series).fill(exercise.min) };`,
  en: `// Little margin on any set: keep the load
if (logs.some(l => Number.isInteger(l.rir) && l.rir < 2)) return keep;

// Reps still left within the range: +1 on the weakest set
if (logs.some(l => l.reps < exercise.max)) return oneMoreRep;

// Adding weight needs another comparable session,
// on a different day and from the last 42 days
const repeated = previous
  && differentDay(previous, latest)
  && now - previous.finished <= 42 * DAY
  && previousSets.every(l => l.kg === kg && l.reps >= exercise.max)
  && previousSets.at(-1).rir >= 2;
if (!repeated) return keep;

// The jump can't exceed 10% of the load
if (step / kg > 0.1) return reviewStep;
return { kg: kg + step, reps: Array(sets).fill(exercise.min) };`,
};

function content(lang) {
  if (lang === 'es') {
    return {
      title: '¿Cuándo propone Mi Gym subir el peso y cuándo pide repetirlo? | Hugo Domínguez',
      description: 'Mi Gym, app de entrenamiento: la regla que decide si la siguiente sesión sube peso, añade una repetición o repite la carga, con una demo que ejecuta el código original.',
      crumbs: 'Casos',
      h1: '¿Cuándo propone Mi Gym subir el peso y cuándo pide repetirlo?',
      lead: 'Solo propone más peso cuando las dos últimas sesiones comparables, en días distintos, llegaron al máximo del rango con al menos dos repeticiones en reserva al terminar. Si te quedó menos margen, mantiene la carga.',
      facts: [
        ['Tipo', 'Proyecto personal, en desarrollo.'],
        ['Qué es', 'Una aplicación web instalable para registrar entrenamientos. Funciona sin cuenta y, con cuenta, sincroniza los datos con Supabase.'],
        ['Herramientas', 'JavaScript sin frameworks, service worker y Supabase (PostgreSQL con seguridad por filas).'],
        ['Asistencia de IA', 'El código lo generé con asistencia de IA (Codex). Yo definí lo que debía hacer la app y revisé su comportamiento.'],
        ['Prueba', `<a href="${LINKS.migymEngine}">progression-engine.js en GitHub</a>. La demo de abajo ejecuta ese mismo archivo, sin cambios.`],
      ],
      problemTitle: 'El problema',
      problem: 'La app guarda cada serie con su peso, sus repeticiones y, si quieres, cuántas repeticiones te quedaban en reserva. Antes de la siguiente sesión tiene que proponer un objetivo sin inventarse cargas: ni a partir del peso corporal ni con datos incompletos.',
      mineTitle: 'Qué parte hice yo',
      mine: 'Definí qué tenía que hacer la app y revisé que se comportara así; el código lo escribí con asistencia de IA. El motor de progresión es un archivo de 60 líneas sin dependencias, de modo que se puede probar aislado, como en esta página.',
      demoTitle: 'Pruébalo con dos sesiones',
      demoIntro: 'Prensa de piernas: 3 series de 8 a 12 repeticiones con 60 kg. Cambia las repeticiones o el margen de la última serie y mira qué propone el motor para la siguiente sesión.',
      demoNote: `La demo carga <code>progression-engine.js</code> del commit <a href="${LINKS.migymEngine}">${LINKS.migymCommit}</a> sin modificar. Los mensajes son los de la app.`,
      decisionTitle: 'Una decisión técnica: dos sesiones antes de subir',
      decision: [
        'Para que una sola buena sesión no dispare una subida, el motor exige dos sesiones comparables seguidas, en días distintos, y que la anterior sea de los últimos 42 días. El salto no puede superar el 10 % de la carga y, después de subir, vuelve al inicio del rango.',
        'Si falta un dato (el margen de la última serie, una serie, la misma carga en todas), no rellena nada: pide revisar la referencia.',
      ],
      excerptCaption: 'Extracto simplificado. El original comprueba también sustituciones, cargas mezcladas, sesiones de hace más de 21 días y saltos fuera de rango.',
      resultTitle: 'Resultado',
      result: 'La propuesta nunca se aplica sola: se revisa y se acepta antes de empezar, y las repeticiones realizadas empiezan en blanco. La app todavía no tiene un enlace público; el código sí está en GitHub.',
      limitsTitle: 'Lo que este proyecto no demuestra',
      limits: [
        'Las reglas son decisiones de producto conservadoras, no una pauta de entrenamiento validada.',
        'Solo compara el mismo ejercicio con las mismas series y el mismo rango. Si cambias de máquina, no puede saberlo por los kilos.',
      ],
      askTitle: 'Pregúntame por…',
      ask: [
        'Por qué exige dos sesiones en días distintos y no una.',
        'Qué hace el motor si falta el margen de la última serie.',
        'Cómo evita la app pisar datos al sincronizar dos dispositivos con Supabase.',
      ],
      repo: 'Ver el repositorio de Mi Gym',
      back: 'Volver a todos los casos',
    };
  }
  return {
    title: 'When does Mi Gym suggest more weight, and when does it ask you to repeat? | Hugo Domínguez',
    description: 'Mi Gym, a training app: the rule that decides whether the next session adds weight, adds a rep or repeats the load, with a demo that runs the original code.',
    crumbs: 'Case studies',
    h1: 'When does Mi Gym suggest more weight, and when does it ask you to repeat?',
    lead: 'It only suggests more weight when the last two comparable sessions, on different days, reached the top of the rep range with at least two reps in reserve at the end. If you had less margin, it keeps the load.',
    facts: [
      ['Type', 'Personal project, in progress.'],
      ['What it is', 'An installable web app to log workouts. It works without an account and, with one, syncs data to Supabase.'],
      ['Tools', 'JavaScript without frameworks, a service worker and Supabase (PostgreSQL with row-level security).'],
      ['AI assistance', 'I generated the code with AI assistance (Codex). I defined what the app had to do and reviewed how it behaved.'],
      ['Evidence', `<a href="${LINKS.migymEngine}">progression-engine.js on GitHub</a>. The demo below runs that same file, unchanged.`],
    ],
    problemTitle: 'The problem',
    problem: 'The app stores each set with its weight, its reps and, optionally, how many reps you had left in reserve. Before the next session it has to suggest a target without inventing loads: not from body weight and not from incomplete data.',
    mineTitle: 'What I did',
    mine: 'I defined what the app had to do and checked that it behaved that way; I wrote the code with AI assistance. The progression engine is a 60-line file with no dependencies, so it can be tested on its own, as on this page.',
    demoTitle: 'Try it with two sessions',
    demoIntro: 'Leg press: 3 sets of 8 to 12 reps at 60 kg. Change the reps or the margin on the last set and see what the engine suggests for the next session.',
    demoNote: `The demo loads <code>progression-engine.js</code> from commit <a href="${LINKS.migymEngine}">${LINKS.migymCommit}</a>, unchanged. The app’s messages are in Spanish; here they are translated.`,
    decisionTitle: 'A technical decision: two sessions before adding weight',
    decision: [
      'So that one good session doesn’t trigger an increase, the engine requires two consecutive comparable sessions, on different days, with the earlier one from the last 42 days. The jump can’t exceed 10% of the load and, after increasing, it goes back to the bottom of the range.',
      'If something is missing (the margin on the last set, a set, the same load on every set), it fills nothing in: it asks you to review the reference.',
    ],
    excerptCaption: 'Simplified excerpt. The original also checks substitutions, mixed loads, sessions older than 21 days and out-of-range jumps.',
    resultTitle: 'Result',
    result: 'The suggestion is never applied on its own: you review and accept it before starting, and the reps you actually do start empty. The app has no public link yet; the code is on GitHub.',
    limitsTitle: 'What this project does not show',
    limits: [
      'The rules are conservative product decisions, not a validated training guideline.',
      'It only compares the same exercise with the same sets and range. If you switch machines, it can’t tell from the kilos.',
    ],
    askTitle: 'Ask me about…',
    ask: [
      'Why it requires two sessions on different days instead of one.',
      'What the engine does if the margin on the last set is missing.',
      'How the app avoids overwriting data when two devices sync with Supabase.',
    ],
    repo: 'See the Mi Gym repository',
    back: 'Back to all case studies',
  };
}

export function renderMigym(lang) {
  const t = content(lang);
  const path = PAGES.migym[lang];
  const body = `
<div class="wrap">
  <p class="crumbs"><a href="${rel(path, PAGES.home[lang] + '#casos')}">${t.crumbs}</a></p>
  <header class="case-head">
    <h1 class="question">${t.h1}</h1>
    <p class="lead">${t.lead}</p>
  </header>
  <div class="case-layout">
    <aside class="fact-sheet" aria-label="${lang === 'es' ? 'Ficha del caso' : 'Case summary'}">
      <dl>${t.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    </aside>
    <article class="case-body">
      <section>
        <h2>${t.problemTitle}</h2>
        <p>${t.problem}</p>
      </section>
      <section>
        <h2>${t.mineTitle}</h2>
        <p>${t.mine}</p>
      </section>
      <section id="demo">
        <h2>${t.demoTitle}</h2>
        <p>${t.demoIntro}</p>
        <div class="demo" data-migym>
          <noscript>${lang === 'es' ? 'La demo necesita JavaScript.' : 'The demo needs JavaScript.'}</noscript>
        </div>
        <p class="small muted">${t.demoNote}</p>
      </section>
      <section>
        <h2>${t.decisionTitle}</h2>
        ${t.decision.map((p) => `<p>${p}</p>`).join('')}
        <figure class="evidence">
          <pre class="code"><code>${esc(EXCERPT[lang])}</code></pre>
          <figcaption>${t.excerptCaption}</figcaption>
        </figure>
      </section>
      <section>
        <h2>${t.resultTitle}</h2>
        <p>${t.result}</p>
        <p><a class="button-link secondary" href="${LINKS.migymRepo}">${t.repo}</a></p>
      </section>
      <section>
        <h2>${t.limitsTitle}</h2>
        <ul class="plain-list limits">${t.limits.map((l) => `<li>${l}</li>`).join('')}</ul>
      </section>
      <section>
        <h2>${t.askTitle}</h2>
        <ul class="ask">${t.ask.map((a) => `<li>${a}</li>`).join('')}</ul>
      </section>
      <p><a href="${rel(path, PAGES.home[lang] + '#casos')}">${t.back}</a></p>
    </article>
  </div>
</div>`;
  return layout({
    id: 'migym', lang, title: t.title, description: t.description, body,
    scripts: ['assets/js/progression-engine.js', 'assets/js/migym-demo.js'], current: 'cases',
  });
}
