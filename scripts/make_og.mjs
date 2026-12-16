// Genera las miniaturas (1200×627) para LinkedIn y redes: static/assets/og/<página>-<idioma>.png
// Uso: npm run og   (necesita Chrome; ruta en CHROME_PATH si no está en /usr/bin/google-chrome)
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { HOME_TEXT, sigRouter, sigGym, sigHbase } from '../src/pages/home.mjs';

const fonts = fileURLToPath(new URL('../static/assets/fonts/', import.meta.url));
const font = (f) => `data:font/woff2;base64,${readFileSync(fonts + f).toString('base64')}`;
const DISPLAY = font('big-shoulders-display-latin-800-normal.woff2');
const TEXT400 = font('schibsted-grotesk-latin-400-normal.woff2');
const TEXT700 = font('schibsted-grotesk-latin-700-normal.woff2');
const out = fileURLToPath(new URL('../static/assets/og/', import.meta.url));
mkdirSync(out, { recursive: true });

const SIGS = { router: sigRouter, migym: sigGym, hbase: sigHbase };

function card({ question, kind, sig, lang }) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
@font-face { font-family: Display; src: url("${DISPLAY}"); font-weight: 800; }
@font-face { font-family: Texto; src: url("${TEXT400}"); font-weight: 400; }
@font-face { font-family: Texto; src: url("${TEXT700}"); font-weight: 700; }
:root { --r1:#2f55c4; --r2:#b7791f; --tinta:#14213d; --azulejo:#1f3e9e; --azulejo-claro:#e8edfa; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 627px; background: #e0a526; padding: 14px; font-family: Texto; color: var(--tinta); }
.frame { height: 100%; background: #fafaf7; border: 8px solid var(--azulejo); border-radius: 10px; padding: 46px 60px 44px;
  display: grid; grid-template-rows: auto 1fr auto; }
.top { display: flex; justify-content: space-between; align-items: baseline; }
.name { font-family: Display; font-weight: 800; font-size: 40px; }
.site { font-size: 24px; color: var(--azulejo); font-weight: 700; }
h1 { font-family: Display; font-weight: 800; font-size: ${question.length > 50 ? 84 : 98}px; line-height: 0.98; align-self: center; max-width: 1000px; }
.bottom { display: flex; justify-content: space-between; align-items: end; gap: 40px; }
.kind { font-size: 27px; font-weight: 700; color: var(--azulejo); max-width: 560px; line-height: 1.25; }
svg { width: 400px; height: auto; flex: none; }
svg text { font-family: Texto; font-size: 13px; fill: var(--tinta); }
</style></head><body><div class="frame">
  <div class="top"><span class="name">Hugo Domínguez</span><span class="site">hubusdom1.github.io</span></div>
  <h1>${question}</h1>
  <div class="bottom"><p class="kind">${kind}</p>${sig}</div>
</div></body></html>`;
}

const jobs = [];
for (const lang of ['es', 'en']) {
  const t = HOME_TEXT[lang];
  jobs.push({
    file: `home-${lang}.png`, lang,
    question: lang === 'es' ? 'Tres casos de datos con la consulta, mi parte y el resultado' : 'Three data case studies with the query, my part and the result',
    kind: lang === 'es' ? 'Busco mi primer puesto de analista de datos junior. Sevilla o remoto.' : 'Looking for my first junior data analyst role. Seville or remote.',
    sig: sigRouter(lang),
  });
  for (const c of t.cases) {
    jobs.push({ file: `${c.id}-${lang}.png`, lang, question: c.question, kind: c.kind.replace(/\.$/, ''), sig: SIGS[c.id](lang) });
  }
}

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 627, deviceScaleFactor: 1 });
for (const job of jobs) {
  await page.setContent(card(job), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out + job.file, type: 'png' });
  console.log('miniatura:', job.file);
}
await browser.close();
