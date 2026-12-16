import { readFileSync } from 'node:fs';
import { layout } from '../layout.mjs';
import { PAGES, rel, code } from '../site.mjs';
import { ROUTER, formatNumber } from '../evidence.mjs';

const demo = JSON.parse(readFileSync(new URL('../../static/data/telemetria-demo.json', import.meta.url), 'utf8'));

// Ventana "tranquila" en la que la regla relativa marca muchas lecturas sin picos reales
const quiet = demo.windows
  .map((w) => ({ w, r: w.results.router1 }))
  .filter(({ r }) => r.max < 100)
  .sort((a, b) => b.r.anomalies - a.r.anomalies)[0];

const Q05 = `SELECT device, MAX(latency) AS latencia_maxima
FROM routers
WHERE time >= NOW() - INTERVAL '5 minutes'
GROUP BY device ORDER BY device;`;

const Q09 = `SELECT device, ROUND(AVG(latency), 2) AS media,
       ROUND(STDDEV(latency), 2) AS desviacion
FROM routers
WHERE time >= NOW() - INTERVAL '5 minutes'
GROUP BY device ORDER BY device;`;

const Q10 = `WITH stats AS (
  SELECT device, AVG(latency) AS media,
         STDDEV(latency) AS desviacion
  FROM routers
  WHERE time >= NOW() - INTERVAL '5 minutes'
  GROUP BY device)
SELECT r.time, r.device, ROUND(r.latency, 2) AS latencia,
       ROUND(s.media + 2 * s.desviacion, 2) AS umbral
FROM routers r JOIN stats s ON r.device = s.device
WHERE r.time >= NOW() - INTERVAL '5 minutes'
  AND r.latency > s.media + 2 * s.desviacion
ORDER BY r.time DESC LIMIT 20;`;

function content(lang) {
  const f = (v, d = 2) => formatNumber(v, lang, d);
  const A = ROUTER.anomalies;
  const S = ROUTER.stats;
  const D = ROUTER.downsampling;
  const qEnd = quiet.w.hasta.slice(11, 16);
  const qThr = f(quiet.r.threshold);
  const wins = demo.meta.wins;
  const total = demo.windows.length;

  if (lang === 'es') {
    return {
      title: '¿Qué router tuvo el mayor pico de latencia? | Hugo Domínguez',
      description: 'Práctica de Big Data con Python, Docker, InfluxDB 3 y SQL: máximos, desviación, anomalías con media + 2σ y una demo en SQLite para mover la ventana de cinco minutos.',
      crumbs: 'Casos',
      h1: '¿Qué router tuvo el mayor pico de latencia?',
      lead: `Depende de la ventana. En la consulta de máximos ganó el router 2, con ${f(ROUTER.max.router2)} ms frente a ${f(ROUTER.max.router1)} ms. En la de anomalías, que miró otros cinco minutos, el router 1 llegó a ${f(A.router1.peak)} ms.`,
      facts: [
        ['Tipo', 'Práctica académica de Big Data Aplicado, noviembre de 2026.'],
        ['Datos', 'Telemetría simulada: una lectura por segundo y router, con tráfico de entrada, tráfico de salida y latencia.'],
        ['Herramientas', `Python 3.13, Docker Compose, InfluxDB 3 Core ${ROUTER.stack.versionInflux} y SQL (DataFusion).`],
        ['Mi parte', 'Monté el entorno, preparé el generador y las consultas, y escribí un plugin propio de downsampling.'],
        ['Prueba', 'Capturas de los resultados en InfluxDB 3 y una demo con SQLite cuyos datos puedes descargar.'],
      ],
      problemTitle: 'El problema',
      problem: [
        'Dos routers envían cada segundo su tráfico y su latencia. La práctica pedía comprobar los datos, filtrarlos, agregarlos por ventanas de tiempo, detectar anomalías y guardar un resumen cada cinco minutos.',
        'El enunciado estaba escrito para InfluxDB 2 (Flux, buckets, <code>aggregateWindow()</code> y tasks). Yo trabajé con InfluxDB 3, que se consulta con SQL.',
      ],
      mineTitle: 'Qué hice yo',
      mine: [
        'Desplegué InfluxDB 3 Core con Docker Compose y un volumen persistente, y resolví un problema de permisos de ese volumen.',
        'Preparé un script de Python que escribe cada segundo <code>traffic_in</code>, <code>traffic_out</code> y <code>latency</code> de <code>router1</code> y <code>router2</code>.',
        'Adapté el enunciado a InfluxDB 3: bases de datos en lugar de buckets, columnas en lugar de <code>_field</code>, <code>DATE_BIN()</code> en lugar de <code>aggregateWindow()</code> y triggers del Processing Engine en lugar de tasks.',
        'Escribí nueve consultas: filtros, medias, máximos, ventanas de diez segundos, desviación y anomalías.',
        'El trigger oficial de downsampling devolvía una excepción y no escribía nada. Lo deshabilité y escribí un plugin propio que guarda las medias de cada ventana completa de cinco minutos.',
      ],
      queryTitle: 'La consulta',
      queryIntro: 'La pregunta de la portada sale de esta consulta: la latencia máxima de cada router en los últimos cinco minutos.',
      capMax: 'Captura del resultado en InfluxDB 3 Core. Recorté la línea de comandos porque incluía el token de administrador.',
      altMax: `Resultado en consola: router1 ${ROUTER.max.router1}, router2 ${ROUTER.max.router2}.`,
      statsIntro: 'El máximo no lo cuenta todo. Con la media y la desviación estándar se ve cómo se comporta cada router el resto del tiempo:',
      altStats: `Resultado en consola: router1 media ${S.router1.mean} y desviación ${S.router1.std}; router2 media ${S.router2.mean} y desviación ${S.router2.std}.`,
      capStats: 'Captura de la consulta de media y desviación sobre los últimos cinco minutos.',
      statsRead: `El router 1 tiene menos latencia media (${f(S.router1.mean)} ms frente a ${f(S.router2.mean)} ms) pero mucha más dispersión (${f(S.router1.std)} ms frente a ${f(S.router2.std)} ms): casi siempre va rápido, pero a veces se dispara.`,
      decisionTitle: 'Una decisión técnica: qué cuenta como anomalía',
      decision: 'Usé un umbral relativo por router: una lectura es anómala si supera su media más dos desviaciones estándar en los últimos cinco minutos. Así cada router se compara consigo mismo y no con un número fijo.',
      altAnom: `Tabla de siete anomalías: seis de router1 con umbral ${A.router1.threshold} y una de router2 de ${A.router2.peak} con umbral ${A.router2.threshold}.`,
      capAnom: 'Captura de la consulta de anomalías. Las lecturas marcadas van de las 18:23:53 a las 18:27:57 UTC.',
      tableCaption: 'Resumen de la captura de anomalías',
      th: ['Router', 'Anomalías', 'Umbral', 'Lectura más alta'],
      review: `Al preparar esta web revisé las capturas juntas y vi algo que no comenté en la memoria: en la consulta de anomalías el router 1 llega a ${f(A.router1.peak)} ms, más que los ${f(ROUTER.max.router1)} ms que daba la consulta de máximos. No es un error. Las dos consultas usan <code>NOW() - INTERVAL '5 minutes'</code> y las ejecuté en momentos distintos, así que cada una miró cinco minutos diferentes. Si la repitiera, fijaría la ventana con fechas explícitas para que las consultas fueran comparables.`,
      demoTitle: 'Demo: mueve la ventana',
      demoIntro: 'Para enseñarlo sin InfluxDB, generé una serie de veinte minutos y ejecuté las mismas consultas en SQLite, con la ventana fijada por fechas. Mueve el final de la ventana y cambia la regla de anomalías.',
      demoNote: `Serie sintética generada para esta web con asistencia de IA y una semilla fija (${demo.meta.rows.toLocaleString('es-ES')} lecturas). Imita el patrón de la práctica, pero no son sus datos. SQLite no trae <code>STDDEV</code>, así que la registré como función de agregado en Python.`,
      demoData: 'Descargar los datos y resultados de la demo (JSON)',
      demoRead: `Lo que se ve: el router 1 tiene el mayor pico en ${wins.router1} de las ${total} ventanas y el router 2 en ${wins.router2}. Además, la regla media + 2σ tiene un punto débil: en la ventana que termina a las ${qEnd}, el router 1 no pasa de ${f(quiet.r.max)} ms y aun así la regla marca ${quiet.r.anomalies} lecturas, porque sin picos la desviación es pequeña y el umbral baja a ${qThr} ms. Un umbral fijo de 100 ms no marca ninguna. En un caso real probaría a combinar las dos reglas.`,
      resultTitle: 'Resultado: un resumen cada cinco minutos',
      result: `El plugin se ejecuta cada minuto y solo escribe cuando se cierra una ventana completa de cinco minutos. En la ventana de ${D.window.replace('–', ' a ')}, cada router aportó ${D.readings} lecturas:`,
      dsCaption: 'Medias guardadas en la tabla resumida (el tráfico está en unidades simuladas)',
      dsTh: ['Router', 'Entrada', 'Salida', 'Latencia'],
      limitsTitle: 'Lo que esta práctica no demuestra',
      limits: [
        'Los datos son simulados: no he medido una red real.',
        'No medí el rendimiento de InfluxDB.',
        'La regla de anomalías no se validó con incidencias reales.',
        'Los archivos de la práctica (Docker Compose, generador y plugin) no están publicados.',
      ],
      askTitle: 'Pregúntame por…',
      ask: [
        'Por qué dos consultas sobre «los últimos cinco minutos» dan máximos distintos para el mismo router.',
        'Por qué sustituí el downsampling oficial por un plugin y cómo evito escribir ventanas incompletas.',
        'Qué cambiaría de la regla media + 2σ y por qué.',
      ],
      back: 'Volver a todos los casos',
    };
  }
  return {
    title: 'Which router had the highest latency spike? | Hugo Domínguez',
    description: 'Big Data coursework with Python, Docker, InfluxDB 3 and SQL: maximums, standard deviation, mean + 2σ anomalies and a SQLite demo to move the five-minute window.',
    crumbs: 'Case studies',
    h1: 'Which router had the highest latency spike?',
    lead: `It depends on the window. In the maximum query, router 2 won with ${f(ROUTER.max.router2)} ms against ${f(ROUTER.max.router1)} ms. In the anomaly query, which looked at a different five minutes, router 1 reached ${f(A.router1.peak)} ms.`,
    facts: [
      ['Type', 'Big Data coursework (Big Data Aplicado), November 2026.'],
      ['Data', 'Simulated telemetry: one reading per second per router, with inbound traffic, outbound traffic and latency.'],
      ['Tools', `Python 3.13, Docker Compose, InfluxDB 3 Core ${ROUTER.stack.versionInflux} and SQL (DataFusion).`],
      ['My part', 'I set up the environment, prepared the generator and the queries, and wrote my own downsampling plugin.'],
      ['Evidence', 'Screenshots of the InfluxDB 3 results and a SQLite demo whose data you can download.'],
    ],
    problemTitle: 'The problem',
    problem: [
      'Two routers report their traffic and latency every second. The assignment asked me to check the data, filter it, aggregate it into time windows, detect anomalies and store a summary every five minutes.',
      'The brief was written for InfluxDB 2 (Flux, buckets, <code>aggregateWindow()</code> and tasks). I worked with InfluxDB 3, which is queried with SQL.',
    ],
    mineTitle: 'What I did',
    mine: [
      'Deployed InfluxDB 3 Core with Docker Compose and a persistent volume, and fixed a permissions problem on that volume.',
      'Prepared a Python script that writes <code>traffic_in</code>, <code>traffic_out</code> and <code>latency</code> for <code>router1</code> and <code>router2</code> every second.',
      'Adapted the brief to InfluxDB 3: databases instead of buckets, columns instead of <code>_field</code>, <code>DATE_BIN()</code> instead of <code>aggregateWindow()</code> and Processing Engine triggers instead of tasks.',
      'Wrote nine queries: filters, averages, maximums, ten-second windows, standard deviation and anomalies.',
      'The official downsampling trigger raised an exception and wrote nothing. I disabled it and wrote my own plugin that stores the averages of each complete five-minute window.',
    ],
    queryTitle: 'The query',
    queryIntro: 'The question on the home page comes from this query: each router’s maximum latency over the last five minutes.',
    capMax: 'Screenshot of the result in InfluxDB 3 Core. I cropped the command line because it contained the admin token.',
    altMax: `Console output: router1 ${ROUTER.max.router1}, router2 ${ROUTER.max.router2}.`,
    statsIntro: 'The maximum doesn’t tell the whole story. Mean and standard deviation show how each router behaves the rest of the time:',
    altStats: `Console output: router1 mean ${S.router1.mean} and standard deviation ${S.router1.std}; router2 mean ${S.router2.mean} and standard deviation ${S.router2.std}.`,
    capStats: 'Screenshot of the mean and standard deviation query over the last five minutes. Column names are in Spanish.',
    statsRead: `Router 1 has a lower mean latency (${f(S.router1.mean)} ms against ${f(S.router2.mean)} ms) but much more spread (${f(S.router1.std)} ms against ${f(S.router2.std)} ms): it is usually fast, but it sometimes spikes.`,
    decisionTitle: 'A technical decision: what counts as an anomaly',
    decision: 'I used a relative threshold per router: a reading is anomalous if it exceeds that router’s mean plus two standard deviations over the last five minutes. Each router is compared with itself, not with a fixed number.',
    altAnom: `Table of seven anomalies: six from router1 with a threshold of ${A.router1.threshold} and one from router2 of ${A.router2.peak} with a threshold of ${A.router2.threshold}.`,
    capAnom: 'Screenshot of the anomaly query. The flagged readings run from 18:23:53 to 18:27:57 UTC. Column names are in Spanish.',
    tableCaption: 'Summary of the anomaly screenshot',
    th: ['Router', 'Anomalies', 'Threshold', 'Highest reading'],
    review: `While preparing this site I reviewed the screenshots side by side and noticed something I didn’t mention in my report: in the anomaly query router 1 reaches ${f(A.router1.peak)} ms, more than the ${f(ROUTER.max.router1)} ms from the maximum query. It isn’t an error. Both queries use <code>NOW() - INTERVAL '5 minutes'</code> and I ran them at different times, so each looked at a different five minutes. If I did it again, I would fix the window with explicit timestamps so the queries are comparable.`,
    demoTitle: 'Demo: move the window',
    demoIntro: 'To show this without InfluxDB, I generated a twenty-minute series and ran the same queries in SQLite, with the window fixed by timestamps. Move the end of the window and switch the anomaly rule.',
    demoNote: `Synthetic series generated for this site with AI assistance and a fixed seed (${demo.meta.rows.toLocaleString('en-GB')} readings). It mimics the pattern from the assignment, but it is not that data. SQLite has no <code>STDDEV</code>, so I registered it as an aggregate function in Python.`,
    demoData: 'Download the demo data and results (JSON)',
    demoRead: `What it shows: router 1 has the highest spike in ${wins.router1} of the ${total} windows and router 2 in ${wins.router2}. The mean + 2σ rule also has a weak spot: in the window ending at ${qEnd}, router 1 never goes above ${f(quiet.r.max)} ms and the rule still flags ${quiet.r.anomalies} readings, because without spikes the deviation is small and the threshold drops to ${qThr} ms. A fixed 100 ms threshold flags none. In a real setting I would try combining both rules.`,
    resultTitle: 'Result: a summary every five minutes',
    result: `The plugin runs every minute and only writes when a complete five-minute window closes. In the ${D.window.replace('–', ' to ')} window, each router contributed ${D.readings} readings:`,
    dsCaption: 'Averages stored in the downsampled table (traffic is in simulated units)',
    dsTh: ['Router', 'Inbound', 'Outbound', 'Latency'],
    limitsTitle: 'What this assignment does not show',
    limits: [
      'The data is simulated: I haven’t measured a real network.',
      'I didn’t measure InfluxDB performance.',
      'The anomaly rule wasn’t validated against real incidents.',
      'The assignment files (Docker Compose, generator and plugin) are not published.',
    ],
    askTitle: 'Ask me about…',
    ask: [
      'Why two queries over “the last five minutes” give different maximums for the same router.',
      'Why I replaced the official downsampler with a plugin, and how I avoid writing incomplete windows.',
      'What I would change about the mean + 2σ rule, and why.',
    ],
    back: 'Back to all case studies',
  };
}

export function renderRouter(lang) {
  const t = content(lang);
  const path = PAGES.router[lang];
  const f = (v, d = 2) => formatNumber(v, lang, d);
  const A = ROUTER.anomalies;
  const D = ROUTER.downsampling;
  const img = (file, alt, cap, w, h) => `<figure class="evidence"><div class="scroll-x"><img src="${rel(path, 'assets/img/' + file)}" alt="${alt}" width="${w}" height="${h}" loading="lazy"></div><figcaption>${cap}</figcaption></figure>`;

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
        ${t.problem.map((p) => `<p>${p}</p>`).join('')}
      </section>
      <section>
        <h2>${t.mineTitle}</h2>
        <ul class="plain-list">${t.mine.map((m) => `<li>${m}</li>`).join('')}</ul>
      </section>
      <section>
        <h2>${t.queryTitle}</h2>
        <p>${t.queryIntro}</p>
        ${code(Q05)}
        ${img('router-maximos.png', t.altMax, t.capMax, 272, 113)}
        <p>${t.statsIntro}</p>
        ${code(Q09)}
        ${img('router-media-desviacion.png', t.altStats, t.capStats, 462, 121)}
        <p>${t.statsRead}</p>
      </section>
      <section>
        <h2>${t.decisionTitle}</h2>
        <p>${t.decision}</p>
        ${code(Q10)}
        ${img('router-anomalias.png', t.altAnom, t.capAnom, 580, 218)}
        <div class="scroll-x"><table class="data">
          <caption>${t.tableCaption}</caption>
          <thead><tr>${t.th.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
          <tbody>
            <tr><td><span class="swatch r1"></span>Router 1</td><td>${A.router1.count}</td><td>${f(A.router1.threshold)} ms</td><td>${f(A.router1.peak)} ms</td></tr>
            <tr><td><span class="swatch r2"></span>Router 2</td><td>${A.router2.count}</td><td>${f(A.router2.threshold)} ms</td><td>${f(A.router2.peak)} ms</td></tr>
          </tbody>
        </table></div>
        <p>${t.review}</p>
      </section>
      <section id="demo">
        <h2>${t.demoTitle}</h2>
        <p>${t.demoIntro}</p>
        <div class="demo" data-telemetry data-src="${rel(path, 'data/telemetria-demo.json')}">
          <noscript>${lang === 'es' ? 'La demo necesita JavaScript.' : 'The demo needs JavaScript.'}</noscript>
        </div>
        <p class="small muted">${t.demoNote} <a href="${rel(path, 'data/telemetria-demo.json')}">${t.demoData}</a>.</p>
        <p>${t.demoRead}</p>
      </section>
      <section>
        <h2>${t.resultTitle}</h2>
        <p>${t.result}</p>
        <div class="scroll-x"><table class="data">
          <caption>${t.dsCaption}</caption>
          <thead><tr>${t.dsTh.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
          <tbody>
            <tr><td><span class="swatch r1"></span>Router 1</td><td>${f(D.router1.in)}</td><td>${f(D.router1.out)}</td><td>${f(D.router1.latency)} ms</td></tr>
            <tr><td><span class="swatch r2"></span>Router 2</td><td>${f(D.router2.in)}</td><td>${f(D.router2.out)}</td><td>${f(D.router2.latency)} ms</td></tr>
          </tbody>
        </table></div>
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

  return layout({ id: 'router', lang, title: t.title, description: t.description, body, scripts: ['assets/js/telemetria.js'], current: 'cases' });
}
