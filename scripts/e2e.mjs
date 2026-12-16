// Prueba de humo en un navegador real (Chrome/Chromium instalado en el equipo).
// Uso: npm run build && CHROME_PATH=/ruta/a/chrome npm run test:e2e
// Sirve dist/ en un puerto local, recorre las páginas en móvil y escritorio y prueba las demos.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const dist = process.env.DIST_DIR ? process.env.DIST_DIR.replace(/\/?$/, '/') : fileURLToPath(new URL('../dist/', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.txt': 'text/plain' };

const server = createServer(async (req, res) => {
  let path = normalize(join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!path.startsWith(dist.replace(/\/$/, ''))) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(await readFile(path));
  } catch {
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }).end(await readFile(join(dist, '404.html')));
  }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});
const failures = [];
const check = (ok, message) => { console.log(`${ok ? 'ok  ' : 'FALLO'} ${message}`); if (!ok) failures.push(message); };

const PAGES = ['', 'casos/latencia-routers/', 'casos/mi-gym-progresion/', 'casos/hbase-compactacion/', 'en/', 'en/cases/router-latency/', 'en/cases/mi-gym-progression/', 'en/cases/hbase-compaction/'];

try {
  for (const [name, viewport] of [['móvil', { width: 375, height: 812, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['escritorio', { width: 1280, height: 800 }]]) {
    const page = await browser.newPage();
    await page.setViewport(viewport);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', (r) => { if (r.url().startsWith(base)) errors.push(`no carga ${r.url()}`); });

    for (const p of PAGES) {
      const resp = await page.goto(base + p, { waitUntil: 'networkidle0' });
      check(resp.status() === 200, `${name}: ${p || '/'} responde 200`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      check(overflow <= 0, `${name}: ${p || '/'} sin desbordamiento horizontal (${overflow}px)`);
    }

    // Portada: elegir un router muestra la respuesta
    await page.goto(base, { waitUntil: 'networkidle0' });
    check(await page.$eval('#respuesta', (el) => el.hidden), `${name}: la respuesta empieza oculta`);
    await page.click('[data-router="router1"]');
    await new Promise((r) => setTimeout(r, 900));
    const hero = await page.evaluate(() => ({
      hidden: document.getElementById('respuesta').hidden,
      verdict: document.querySelector('.verdict').textContent,
      bar: document.querySelector('.bar-fill.r2').getBoundingClientRect().width,
      pressed: document.querySelector('[data-router="router1"]').getAttribute('aria-pressed'),
    }));
    check(!hero.hidden && hero.verdict.includes('router 2') && hero.bar > 50 && hero.pressed === 'true', `${name}: la portada revela la respuesta (${hero.verdict})`);
    if (name === 'móvil') await page.screenshot({ path: '/tmp/e2e-home-reveal.png', fullPage: false });

    // Navegación: portada -> caso -> versión inglesa
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('.case-list a')]);
    check(/\/casos\/latencia-routers\/(index\.html)?$/.test(page.url()), `${name}: el primer caso se abre desde la portada`);
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('a[hreflang="en"]')]);
    check(/\/en\/cases\/router-latency\/(index\.html)?$/.test(page.url()), `${name}: el selector de idioma lleva a la versión inglesa del caso`);

    // Demo de latencia
    await page.goto(base + 'casos/latencia-routers/', { waitUntil: 'networkidle0' });
    await page.waitForSelector('[data-telemetry] tbody tr');
    const first = await page.$eval('.demo-answer', (el) => el.textContent);
    await page.$eval('#tw-range', (el) => { el.value = '6'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    const later = await page.$eval('.demo-answer', (el) => el.textContent);
    check(first.includes('Router 2') && later.includes('Router 1'), `${name}: mover la ventana cambia el router con mayor pico`);
    await page.click('[data-rule="fixed"]');
    const fixed = await page.$$eval('[data-telemetry] tbody tr td:last-child', (tds) => tds.map((td) => td.textContent.trim()));
    check(fixed.every((t) => t === '0'), `${name}: con umbral fijo, la ventana tranquila no marca anomalías (${fixed})`);
    const sql = await page.$eval('details.sql code', (el) => el.textContent);
    check(sql.includes("'2026-12-01T10:06:00Z'") && sql.includes("'2026-12-01T10:11:00Z'"), `${name}: el SQL muestra la ventana fijada por fechas`);

    // Demo de Mi Gym
    await page.goto(base + 'casos/mi-gym-progresion/', { waitUntil: 'networkidle0' });
    const up = await page.$eval('.proposal .demo-answer', (el) => el.textContent);
    await page.click('[data-preset="margin"]');
    const margin = await page.$eval('.proposal .demo-answer', (el) => el.textContent);
    await page.click('[data-preset="rep"]');
    const rep = await page.$eval('.proposal .target', (el) => el.textContent);
    check(up === 'Probar el siguiente peso' && margin === 'Mantener la referencia' && rep.includes('12, 12 y 12'), `${name}: la demo de Mi Gym cambia la propuesta (${up} / ${margin} / ${rep})`);
    await page.click('button[data-s="s2"][data-i="2"][data-d="1"]');
    const after = await page.$eval('.proposal .demo-answer', (el) => el.textContent);
    check(after === 'Probar el siguiente peso', `${name}: completar la serie con el botón + vuelve a proponer subir`);
    await page.goto(base + 'en/cases/mi-gym-progression/', { waitUntil: 'networkidle0' });
    check((await page.$eval('.proposal .demo-answer', (el) => el.textContent)) === 'Try the next weight', `${name}: la demo en inglés traduce el mensaje del motor`);

    // HBase
    await page.goto(base + 'casos/hbase-compactacion/', { waitUntil: 'networkidle0' });
    await page.click('[data-hbase] [data-i="4"]');
    const stats = await page.$$eval('.hbase-stats strong', (s) => s.map((x) => x.textContent));
    check(stats.join('|') === '1|4.913.514|4.600', `${name}: el paso 5 muestra 1 HFile, 4.913.514 bytes y 4.600 filas (${stats})`);
    if (name === 'móvil') {
      await page.goto(base + 'casos/latencia-routers/#demo', { waitUntil: 'networkidle0' });
      await page.screenshot({ path: '/tmp/e2e-router-demo.png' });
    }

    // Enlaces al CV
    for (const cv of ['cv/Hugo_Dominguez_CV_ES.pdf', 'cv/Hugo_Dominguez_CV_EN.pdf']) {
      const r = await fetch(base + cv);
      check(r.ok && r.headers.get('content-type') === 'application/pdf', `${name}: ${cv} se descarga`);
    }
    check(errors.length === 0, `${name}: sin errores en la consola${errors.length ? ': ' + errors.join(' | ') : ''}`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) { console.error(`\n${failures.length} comprobaciones fallidas`); process.exit(1); }
console.log('\nTodas las comprobaciones en navegador han pasado.');
