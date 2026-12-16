import { layout } from '../layout.mjs';
import { LINKS, PAGES, CV, rel } from '../site.mjs';
import { ROUTER, HBASE, formatNumber } from '../evidence.mjs';

const T = {
  es: {
    title: 'Hugo Domínguez, analista de datos junior en Sevilla',
    description: 'Portfolio de Hugo Domínguez: tres casos con Python, SQL, InfluxDB 3 y HBase, con la consulta, mi parte y el resultado. Busco mi primer puesto de analista de datos junior.',
    question: '¿Qué router tuvo el mayor pico de latencia?',
    lede: 'En una práctica de Big Data simulé dos routers y consulté su latencia con SQL en InfluxDB 3. Elige uno.',
    choose: 'Elige un router',
    verdictRight: 'Bien visto: el router 2.',
    verdictWrong: 'En esa consulta, el router 2.',
    barsCaption: 'Latencia máxima en los últimos cinco minutos, según la captura de la consulta. Datos simulados por mi script de Python.',
    twist: `Pero la consulta de anomalías miró otros cinco minutos, y ahí el router 1 llegó a <strong>${formatNumber(ROUTER.anomalies.router1.peak, 'es', 2)} ms</strong>, mientras que la única anomalía del router 2 fue de ${formatNumber(ROUTER.anomalies.router2.peak, 'es', 2)} ms.`,
    twist2: 'La respuesta depende de la ventana que consultes.',
    seeCase: 'Ver la consulta y mover la ventana',
    intro: 'Soy Hugo Domínguez, de Sevilla. Trabajo como vendedor en Grupo Tello Alimentación desde septiembre de 2023 y estudio la especialización de FP en Inteligencia Artificial y Big Data. Busco mi primer puesto de <strong>analista de datos junior</strong>, en Sevilla o en remoto.',
    photoAlt: 'Foto de Hugo Domínguez',
    cv: 'Descargar CV (PDF)',
    casesTitle: 'Casos',
    casesIntro: 'Cada caso explica el problema, qué parte hice yo, una decisión técnica y el resultado, con la prueba más directa que tengo.',
    cases: [
      {
        id: 'router',
        question: '¿Qué router tuvo el mayor pico de latencia?',
        kind: 'Práctica académica de Big Data. Python, Docker, InfluxDB 3 y SQL.',
        summary: 'Comparé dos routers simulados con consultas SQL, marqué anomalías con la regla media + 2σ y automaticé un resumen cada cinco minutos.',
      },
      {
        id: 'migym',
        question: '¿Cuándo propone Mi Gym subir el peso y cuándo pide repetirlo?',
        kind: 'Proyecto personal con código asistido por IA. JavaScript y Supabase.',
        summary: 'Una regla decide si la siguiente sesión sube peso, añade una repetición o repite la carga. Pruébala con dos sesiones de ejemplo.',
      },
      {
        id: 'hbase',
        question: '¿Qué cambió al compactar una tabla de HBase?',
        kind: 'Práctica académica de Big Data. HBase, HDFS y Docker.',
        summary: 'Provoqué cada flush y cada compactación a mano para ver cómo cuatro HFiles pasaban a dos y luego a uno, sin perder ninguna de las 4.600 filas.',
      },
    ],
    otherTitle: 'Otros trabajos',
    other: [
      {
        name: 'Notebook de energía solar',
        text: 'Análisis exploratorio con Pandas y Matplotlib sobre un año de datos sintéticos de una vivienda con diez placas solares.',
        link: LINKS.oldNotebook,
        linkText: 'Descargar el notebook (versión anterior de la web)',
      },
      {
        name: 'EVORA',
        text: 'Propuesta de arquitectura de datos para una plataforma de recarga de coches eléctricos, con PostgreSQL, InfluxDB y Neo4j. Es un diseño: no está implementada.',
        link: LINKS.oldEvora,
        linkText: 'Leer la propuesta',
      },
      {
        name: 'Demos anteriores',
        text: 'Árbol de decisión para priorizar incidencias, eficiencia energética de maquinaria y rutas con Dijkstra. Usan datos sintéticos y las hice con asistencia de IA a partir de prácticas.',
        link: LINKS.oldSite + '#projects',
        linkText: 'Ver la versión anterior de la web',
      },
    ],
    aboutTitle: 'Sobre mí',
    experience: 'Experiencia',
    exp: [
      '<strong>Vendedor en Grupo Tello Alimentación</strong>, desde septiembre de 2023. Atención comercial a clientes mayoristas del sector cárnico, ofertas, gestión de pedidos y seguimiento de clientes.',
      'Antes, mozo de almacén en el sector de la videovigilancia.',
    ],
    expNote: 'Mi experiencia comercial me ayuda a entender qué necesita el cliente y a traducirlo en una pregunta que pueda resolver con datos o software.',
    education: 'Formación',
    edu: [
      '<strong>Especialización de FP en Inteligencia Artificial y Big Data</strong>, CEU Andalucía. En curso desde septiembre de 2026; termina en junio de 2027.',
      '<strong>Técnico Superior en Desarrollo de Aplicaciones Web</strong>, CEU Andalucía, 2024–2026.',
      '<strong>Técnico Superior en Comercio Internacional</strong>.',
      '<strong>Técnico en Actividades Comerciales</strong>, Arenal Formación, 2021–2023.',
    ],
    tools: 'Herramientas, según cómo las he usado',
    toolLevels: [
      ['En los casos de esta web', 'Python, SQL, Docker, Git y JavaScript.'],
      ['En otras prácticas del curso', 'Pandas, NumPy, Matplotlib, scikit-learn, Hive, HDFS e InfluxDB 3.'],
      ['Desarrollo web', 'TypeScript, React, Next.js, Java, PostgreSQL y Supabase.'],
      ['Aprendiendo ahora', 'Neo4j y Cypher, Rust y BigQuery.'],
      ['Idiomas', 'Español nativo. Inglés B1, sin certificado.'],
    ],
  },
  en: {
    title: 'Hugo Domínguez, junior data analyst in Seville',
    description: 'Portfolio of Hugo Domínguez: three case studies with Python, SQL, InfluxDB 3 and HBase, showing the query, my part and the result. Looking for a first junior data analyst role.',
    question: 'Which router had the highest latency spike?',
    lede: 'In a Big Data assignment I simulated two routers and queried their latency with SQL in InfluxDB 3. Pick one.',
    choose: 'Pick a router',
    verdictRight: 'Good call: router 2.',
    verdictWrong: 'In that query, router 2.',
    barsCaption: 'Maximum latency over the last five minutes, as shown in the query screenshot. Data simulated by my Python script.',
    twist: `But the anomaly query looked at a different five minutes, and there router 1 reached <strong>${formatNumber(ROUTER.anomalies.router1.peak, 'en', 2)} ms</strong>, while router 2’s only anomaly was ${formatNumber(ROUTER.anomalies.router2.peak, 'en', 2)} ms.`,
    twist2: 'The answer depends on the window you query.',
    seeCase: 'See the query and move the window',
    intro: 'I’m Hugo Domínguez, from Seville, Spain. I’ve worked as a sales representative at Grupo Tello Alimentación since September 2023 and I’m studying a vocational specialisation in Artificial Intelligence and Big Data. I’m looking for my first <strong>junior data analyst</strong> role, in Seville or remote.',
    photoAlt: 'Photo of Hugo Domínguez',
    cv: 'Download CV (PDF)',
    casesTitle: 'Case studies',
    casesIntro: 'Each case explains the problem, which part I did, one technical decision and the result, with the most direct evidence I have.',
    cases: [
      {
        id: 'router',
        question: 'Which router had the highest latency spike?',
        kind: 'Big Data coursework. Python, Docker, InfluxDB 3 and SQL.',
        summary: 'I compared two simulated routers with SQL queries, flagged anomalies with a mean + 2σ rule and automated a five-minute summary.',
      },
      {
        id: 'migym',
        question: 'When does Mi Gym suggest more weight, and when does it ask you to repeat?',
        kind: 'Personal project, code written with AI assistance. JavaScript and Supabase.',
        summary: 'One rule decides whether the next session adds weight, adds a rep or repeats the load. Try it with two example sessions.',
      },
      {
        id: 'hbase',
        question: 'What changed when I compacted an HBase table?',
        kind: 'Big Data coursework. HBase, HDFS and Docker.',
        summary: 'I triggered every flush and compaction by hand to watch four HFiles become two and then one, without losing any of the 4,600 rows.',
      },
    ],
    otherTitle: 'Other work',
    other: [
      {
        name: 'Solar energy notebook',
        text: 'Exploratory analysis with Pandas and Matplotlib on a year of synthetic data for a house with ten solar panels. Written in Spanish.',
        link: LINKS.oldNotebook,
        linkText: 'Download the notebook (previous version of this site)',
      },
      {
        name: 'EVORA',
        text: 'Data architecture proposal for an electric vehicle charging platform, with PostgreSQL, InfluxDB and Neo4j. It is a design, not an implementation.',
        link: LINKS.oldEvora,
        linkText: 'Read the proposal',
      },
      {
        name: 'Earlier demos',
        text: 'A decision tree to prioritise incidents, machine energy efficiency and routing with Dijkstra. They use synthetic data and I built them with AI assistance from coursework.',
        link: LINKS.oldSite + 'en/#projects',
        linkText: 'See the previous version of this site',
      },
    ],
    aboutTitle: 'About me',
    experience: 'Experience',
    exp: [
      '<strong>Sales representative at Grupo Tello Alimentación</strong>, a food distributor, since September 2023. Account management for wholesale meat-sector customers, quotes, order management and customer follow-up.',
      'Before that, warehouse operative in the video surveillance sector.',
    ],
    expNote: 'My sales experience helps me understand what a customer needs and turn it into a question I can answer with data or software.',
    education: 'Education',
    edu: [
      '<strong>Vocational specialisation in Artificial Intelligence and Big Data</strong>, CEU Andalucía. In progress since September 2026; ends June 2027.',
      '<strong>Higher Technician in Web Application Development</strong>, CEU Andalucía, 2024–2026.',
      '<strong>Higher Technician in International Trade</strong>.',
      '<strong>Technician in Commercial Activities</strong>, Arenal Formación, 2021–2023.',
    ],
    tools: 'Tools, by how I have used them',
    toolLevels: [
      ['In the case studies on this site', 'Python, SQL, Docker, Git and JavaScript.'],
      ['In other coursework', 'Pandas, NumPy, Matplotlib, scikit-learn, Hive, HDFS and InfluxDB 3.'],
      ['Web development', 'TypeScript, React, Next.js, Java, PostgreSQL and Supabase.'],
      ['Learning now', 'Neo4j and Cypher, Rust and BigQuery.'],
      ['Languages', 'Spanish (native). English B1, not certified.'],
    ],
  },
};

function sigRouter(lang) {
  const max = Math.max(ROUTER.max.router1, ROUTER.max.router2);
  const w = (v) => Math.round((v / max) * 170);
  const f = (v) => formatNumber(v, lang, 2);
  return `<svg class="case-sig" viewBox="0 0 256 74" aria-hidden="true">
  <text x="0" y="22">R1</text><rect x="26" y="10" width="${w(ROUTER.max.router1)}" height="16" rx="3" fill="var(--r1)"/><text x="${32 + w(ROUTER.max.router1)}" y="22">${f(ROUTER.max.router1)}</text>
  <text x="0" y="56">R2</text><rect x="26" y="44" width="${w(ROUTER.max.router2)}" height="16" rx="3" fill="var(--r2)"/><text x="${32 + w(ROUTER.max.router2) - 2}" y="56" text-anchor="start">${f(ROUTER.max.router2)}</text>
</svg>`;
}

function sigGym(lang) {
  const cell = (x, y, label) => `<rect x="${x}" y="${y}" width="26" height="22" rx="3" fill="var(--azulejo-claro)" stroke="var(--r1)" stroke-width="1.5"/><text x="${x + 13}" y="${y + 16}" text-anchor="middle">${label}</text>`;
  const row = (y, label) => `<text x="0" y="${y + 16}">${label}</text>` + [0, 1, 2].map((i) => cell(54 + i * 30, y, 12)).join('');
  return `<svg class="case-sig" viewBox="0 0 256 74" aria-hidden="true">
  ${row(6, lang === 'es' ? 'Lun' : 'Mon')}
  ${row(42, lang === 'es' ? 'Jue' : 'Thu')}
  <path d="M152 38 h22 m-7 -6 l7 6 l-7 6" fill="none" stroke="var(--tinta)" stroke-width="2"/>
  <text x="182" y="43" class="lbl" font-weight="700">${lang === 'es' ? '62,5 kg' : '62.5 kg'}</text>
</svg>`;
}

function sigHbase() {
  const total = 4926215;
  const rows = HBASE.stages.slice(2).map((s) => s.files);
  let out = '';
  rows.forEach((files, r) => {
    let x = 0;
    files.forEach((b) => {
      const w = Math.max(4, (b / total) * 250 - 2);
      out += `<rect x="${x.toFixed(1)}" y="${r * 25 + 2}" width="${w.toFixed(1)}" height="18" rx="3" fill="${r === 0 ? 'var(--r1)' : 'var(--r2)'}"/>`;
      x += w + 2;
    });
  });
  return `<svg class="case-sig" viewBox="0 0 256 74" aria-hidden="true">${out}</svg>`;
}

export function renderHome(lang) {
  const t = T[lang];
  const path = PAGES.home[lang];
  const max = Math.max(ROUTER.max.router1, ROUTER.max.router2);
  const pct = (v) => ((v / max) * 100).toFixed(1) + '%';
  const sigs = { router: sigRouter(lang), migym: sigGym(lang), hbase: sigHbase(lang) };

  const body = `
<section class="hero wrap" aria-labelledby="pregunta">
  <div class="hero-grid">
    <h1 id="pregunta" class="question">${t.question}</h1>
    <div class="hero-side">
      <p class="lede">${t.lede}</p>
      <div class="plaques" role="group" aria-label="${t.choose}" data-guess>
        <button type="button" class="plaque" data-router="router1" aria-pressed="false">Router 1</button>
        <button type="button" class="plaque" data-router="router2" aria-pressed="false">Router 2</button>
      </div>
    </div>
  </div>
  <div class="reveal" id="respuesta" hidden aria-live="polite" data-right="${t.verdictRight}" data-wrong="${t.verdictWrong}">
    <p class="verdict"></p>
    <ul class="bars">
      <li class="bar-row"><span class="bar-label">Router 1</span><span class="bar-track"><span class="bar-fill r1" style="--w:${pct(ROUTER.max.router1)}"></span></span><span class="bar-value">${formatNumber(ROUTER.max.router1, lang, 2)} ms</span></li>
      <li class="bar-row"><span class="bar-label">Router 2</span><span class="bar-track"><span class="bar-fill r2" style="--w:${pct(ROUTER.max.router2)}"></span></span><span class="bar-value">${formatNumber(ROUTER.max.router2, lang, 2)} ms</span></li>
    </ul>
    <p class="bars-caption">${t.barsCaption}</p>
    <div class="twist"><p>${t.twist}</p><p><strong>${t.twist2}</strong></p></div>
    <a class="button-link" href="${rel(path, PAGES.router[lang])}">${t.seeCase}</a>
  </div>
</section>

<section class="intro" aria-label="${lang === 'es' ? 'Presentación' : 'Introduction'}">
  <div class="wrap">
    <img src="${rel(path, 'assets/img/hugo.webp')}" width="240" height="320" alt="${t.photoAlt}">
    <p>${t.intro}</p>
    <p class="actions">
      <a class="button-link" href="${rel(path, CV[lang])}">${t.cv}</a>
      <a class="button-link secondary" href="${LINKS.linkedin}">LinkedIn</a>
      <a class="button-link secondary" href="${LINKS.github}">GitHub</a>
    </p>
  </div>
</section>

<section class="section" id="casos" aria-labelledby="casos-titulo">
  <div class="wrap">
    <h2 class="section-title" id="casos-titulo">${t.casesTitle}</h2>
    <p class="measure muted">${t.casesIntro}</p>
    <ul class="case-list">
      ${t.cases
        .map(
          (c) => `<li><a class="case-link" href="${rel(path, PAGES[c.id][lang])}">
        <div>
          <h3 class="question">${c.question}</h3>
          <p class="case-kind">${c.kind}</p>
          <p class="case-summary">${c.summary}</p>
        </div>
        ${sigs[c.id]}
      </a></li>`
        )
        .join('\n      ')}
    </ul>
  </div>
</section>

<section class="section" aria-labelledby="otros-titulo">
  <div class="wrap">
    <h2 class="section-title" id="otros-titulo">${t.otherTitle}</h2>
    <ul class="other-list">
      ${t.other.map((o) => `<li><strong>${o.name}</strong>${o.text} <a href="${o.link}">${o.linkText}</a></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="section" id="sobre-mi" aria-labelledby="sobre-titulo">
  <div class="wrap">
    <h2 class="section-title" id="sobre-titulo">${t.aboutTitle}</h2>
    <div class="about-grid">
      <div>
        <h3>${t.experience}</h3>
        <ul class="plain-list">${t.exp.map((e) => `<li>${e}</li>`).join('')}</ul>
        <p class="measure" style="margin-top:1rem">${t.expNote}</p>
        <h3 style="margin-top:2rem">${t.education}</h3>
        <ul class="plain-list">${t.edu.map((e) => `<li>${e}</li>`).join('')}</ul>
      </div>
      <div>
        <h3>${t.tools}</h3>
        <dl class="tool-levels">${t.toolLevels.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
      </div>
    </div>
  </div>
</section>`;

  return layout({ id: 'home', lang, title: t.title, description: t.description, body, scripts: ['assets/js/hero.js'] });
}

// Para las miniaturas (scripts/make_og.mjs)
export { T as HOME_TEXT, sigRouter, sigGym, sigHbase };
