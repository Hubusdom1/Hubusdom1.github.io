import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');

let cached;
// Genera el sitio en una carpeta temporal (una vez por proceso de prueba).
export function buildSite(env = {}) {
  if (cached && !Object.keys(env).length) return cached;
  const out = mkdtempSync(join(tmpdir(), 'portfolio-'));
  execFileSync(process.execPath, [join(root, 'src/build.mjs')], {
    env: { ...process.env, OUT_DIR: out, SITE_URL: '', ...env },
    stdio: 'pipe',
  });
  if (!Object.keys(env).length) cached = out;
  return out;
}

export function htmlFiles(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full, base);
    return name.endsWith('.html') ? [full.slice(base.length + 1)] : [];
  });
}

export const read = (file) => readFileSync(file, 'utf8');

// Extrae atributos href/src de un HTML sin dependencias.
export function links(html) {
  return [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1].replaceAll('&amp;', '&'));
}
