// Genera dist/ a partir de src/ y static/. Sin dependencias: node src/build.mjs
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, LINKS, SITE_URL } from './site.mjs';
import { renderHome } from './pages/home.mjs';
import { renderRouter } from './pages/router.mjs';
import { renderMigym } from './pages/migym.mjs';
import { renderHbase } from './pages/hbase.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, process.env.OUT_DIR || 'dist');

const renderers = { home: renderHome, router: renderRouter, migym: renderMigym, hbase: renderHbase };

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(root, 'static'), dist, { recursive: true });

let count = 0;
for (const [id, render] of Object.entries(renderers)) {
  for (const lang of ['es', 'en']) {
    const out = join(dist, PAGES[id][lang], 'index.html');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, render(lang));
    count++;
  }
}

// Página 404 (GitHub Pages la sirve para rutas que no existen). Usa rutas absolutas
// a la raíz del sitio porque puede mostrarse desde cualquier carpeta.
const base = SITE_URL ? new URL(SITE_URL).pathname : '/';
writeFileSync(join(dist, '404.html'), `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página no encontrada | Hugo Domínguez</title>
<link rel="stylesheet" href="${base}assets/css/site.css"></head>
<body><main class="wrap notfound">
<h1>Esta página no existe.</h1>
<p>Puede que el enlace sea de la versión anterior de la web. <a href="${base}">Ir a la portada</a>.</p>
<p lang="en">This page doesn’t exist. <a href="${base}en/">Go to the English home page</a>.</p>
</main></body></html>
`);

writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}sitemap.xml\n` : ''}`);
if (SITE_URL) {
  const urls = Object.values(PAGES).flatMap((p) => [p.es, p.en]).map((p) => `<url><loc>${SITE_URL}${p}</loc></url>`).join('');
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
}
// GitHub Pages: no procesar con Jekyll
writeFileSync(join(dist, '.nojekyll'), '');

console.log(`${count} páginas generadas en ${dist}${SITE_URL ? ` para ${SITE_URL}` : ''}${LINKS.sourceRepo ? '' : ' (sin enlace al repositorio)'}`);
