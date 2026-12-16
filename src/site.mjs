// Configuración y utilidades compartidas por todas las páginas.

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/hugo-dom%C3%ADnguez-b61134259/',
  github: 'https://github.com/Hubusdom1',
  email: 'hubusdom@gmail.com',
  migymRepo: 'https://github.com/Hubusdom1/mi-gym',
  // Enlace fijado al commit que se copió en assets/js/progression-engine.js
  migymEngine: 'https://github.com/Hubusdom1/mi-gym/blob/bfebbe206165efebfde80e45d5611cb52d5a5d3c/progression-engine.js',
  migymCommit: 'bfebbe2',
  oldSite: 'https://hugo-dominguez-data.hubusdom.chatgpt.site/',
  oldNotebook: 'https://hugo-dominguez-data.hubusdom.chatgpt.site/downloads/energia-notebook-recuperado.ipynb',
  oldEvora: 'https://hugo-dominguez-data.hubusdom.chatgpt.site/projects/evora/',
  // Rellena con la URL del repositorio cuando lo publiques (se muestra en el pie).
  sourceRepo: process.env.SOURCE_REPO || '',
};

// Rutas de cada página en los dos idiomas (carpeta con index.html dentro).
export const PAGES = {
  home: { es: '', en: 'en/' },
  router: { es: 'casos/latencia-routers/', en: 'en/cases/router-latency/' },
  migym: { es: 'casos/mi-gym-progresion/', en: 'en/cases/mi-gym-progression/' },
  hbase: { es: 'casos/hbase-compactacion/', en: 'en/cases/hbase-compaction/' },
};

export const CV = { es: 'cv/Hugo_Dominguez_CV_ES.pdf', en: 'cv/Hugo_Dominguez_CV_EN.pdf' };

export const SITE_URL = (process.env.SITE_URL || '').replace(/\/?$/, process.env.SITE_URL ? '/' : '');
// En la vista previa algunos servidores no resuelven carpetas: se enlaza a index.html.
export const EXPLICIT_INDEX = process.env.EXPLICIT_INDEX === '1';

export const depth = (path) => path.split('/').filter(Boolean).length;

// Enlace relativo desde la página `from` hasta la ruta `to` del sitio.
export function rel(from, to) {
  const up = '../'.repeat(depth(from));
  let [path, hash] = to.split('#');
  if (EXPLICIT_INDEX && (path === '' || path.endsWith('/'))) path += 'index.html';
  const target = path + (hash !== undefined ? `#${hash}` : '');
  if (target === '') return up || './';
  if (target.startsWith('#') && up === '') return target;
  return up + target;
}

export function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Resalta palabras clave de SQL / HBase Shell sin librerías.
export function code(text, keywords = SQL_KEYWORDS) {
  const escaped = esc(text.trim());
  const pattern = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');
  return `<pre class="code"><code>${escaped.replace(pattern, '<span class="k">$1</span>')}</code></pre>`;
}

export const SQL_KEYWORDS = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'WITH', 'AS', 'JOIN', 'ON', 'AND', 'LIMIT', 'DESC', 'INTERVAL', 'NOW', 'ROUND', 'AVG', 'MAX', 'STDDEV', 'COUNT', 'SUM', 'DATE_BIN'];
export const HBASE_KEYWORDS = ['create', 'put', 'flush', 'count', 'alter', 'compact', 'major_compact', 'describe', 'get_table'];
