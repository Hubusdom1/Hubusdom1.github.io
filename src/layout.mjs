import { LINKS, PAGES, CV, SITE_URL, EXPLICIT_INDEX, rel, esc } from './site.mjs';

const UI = {
  es: {
    skip: 'Saltar al contenido',
    navLabel: 'Navegación principal',
    cases: 'Casos',
    about: 'Sobre mí',
    cv: 'CV',
    other: 'English',
    otherLang: 'en',
    contact: 'Busco mi primer puesto de analista de datos junior, en Sevilla o en remoto.',
    write: 'Escríbeme',
    footerNote: 'Web estática en HTML, CSS y JavaScript, sin frameworks. La construí con asistencia de IA a partir de mis prácticas y proyectos; los datos de cada caso indican si son simulados.',
    source: 'Código de esta web',
  },
  en: {
    skip: 'Skip to content',
    navLabel: 'Main navigation',
    cases: 'Case studies',
    about: 'About',
    cv: 'CV',
    other: 'Español',
    otherLang: 'es',
    contact: 'I’m looking for my first junior data analyst role, in Seville or remote.',
    write: 'Email me',
    footerNote: 'Static site in HTML, CSS and JavaScript, no frameworks. I built it with AI assistance from my coursework and projects; each case says whether its data is simulated.',
    source: 'Source code for this site',
  },
};

const FAVICON = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="3" y="3" width="58" height="58" rx="6" fill="#fff" stroke="#e0a526" stroke-width="5"/><rect x="11" y="11" width="42" height="42" rx="4" fill="#fff" stroke="#1f3e9e" stroke-width="4"/><text x="32" y="42" text-anchor="middle" font-family="Arial Narrow,Arial,sans-serif" font-weight="800" font-size="24" fill="#1f3e9e">HD</text></svg>'
);

export function layout({ id, lang, title, description, body, scripts = [], current = '' }) {
  const ui = UI[lang];
  const path = PAGES[id][lang];
  const otherPath = PAGES[id][ui.otherLang];
  const home = PAGES.home[lang];
  const abs = (p) => (SITE_URL ? SITE_URL + p : null);
  const alternates = ['es', 'en']
    .map((l) => (abs(PAGES[id][l]) ? `<link rel="alternate" hreflang="${l}" href="${abs(PAGES[id][l])}">` : ''))
    .join('');
  const canonical = abs(path) ? `<link rel="canonical" href="${abs(path)}">` : '';
  const ogUrl = abs(path) ? `<meta property="og:url" content="${abs(path)}">` : '';
  // Miniatura generada con scripts/make_og.mjs (las redes necesitan una URL absoluta)
  const ogImage = SITE_URL
    ? `<meta property="og:image" content="${SITE_URL}assets/og/${id}-${lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta property="og:image:alt" content="${esc(title)}">
<meta name="twitter:card" content="summary_large_image">`
    : '';
  const root = rel(path, '');
  const scriptTags = scripts.map((s) => `<script defer src="${rel(path, s)}"></script>`).join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${EXPLICIT_INDEX ? '<meta name="claude:search" content="Portfolio personal de un analista de datos junior en Sevilla, en español e inglés. Tres casos con consultas SQL, capturas y demos interactivas: latencia de routers, progresión de cargas en una app de gimnasio y compactación en HBase. Diseño claro con letras condensadas azules y ocres.">' : ''}
<meta name="description" content="${esc(description)}">
${canonical}${alternates}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:locale" content="${lang === 'es' ? 'es_ES' : 'en_GB'}">
${ogUrl}
${ogImage}
<meta name="theme-color" content="#fafaf7">
<link rel="icon" href="${FAVICON}">
<link rel="preload" href="${rel(path, 'assets/fonts/big-shoulders-display-latin-800-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel(path, 'assets/css/site.css')}">
${scriptTags}
</head>
<body data-root="${root}">
<a class="skip" href="#main">${ui.skip}</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${rel(path, home)}">Hugo Domínguez</a>
    <nav class="site-nav" aria-label="${ui.navLabel}">
      <a href="${rel(path, home + '#casos')}"${current === 'cases' ? ' aria-current="page"' : ''}>${ui.cases}</a>
      <a href="${rel(path, home + '#sobre-mi')}">${ui.about}</a>
      <a href="${rel(path, CV[lang])}">${ui.cv}</a>
      <a href="${LINKS.linkedin}">LinkedIn</a>
      <a href="${rel(path, otherPath)}" hreflang="${ui.otherLang}" lang="${ui.otherLang}">${ui.other}</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <p class="contact-line">${ui.contact}</p>
    <p class="links">
      <a href="mailto:${LINKS.email}">${LINKS.email}</a>
      <a href="${LINKS.linkedin}">LinkedIn</a>
      <a href="${LINKS.github}">GitHub</a>
      <a href="${rel(path, CV[lang])}">${ui.cv} (PDF)</a>
    </p>
    <p class="note">${ui.footerNote}${LINKS.sourceRepo ? ` <a href="${LINKS.sourceRepo}">${ui.source}</a>.` : ''}</p>
  </div>
</footer>
</body>
</html>
`;
}
