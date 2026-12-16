// Comprueba el HTML generado: enlaces internos, idiomas, metadatos, imágenes y cifras.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join, dirname, normalize, posix } from 'node:path';
import { buildSite, htmlFiles, read, links } from './helpers.mjs';
import { PAGES } from '../src/site.mjs';

const dist = buildSite();
const pages = htmlFiles(dist).filter((f) => f !== '404.html');

test('se generan las 8 páginas (4 en español y 4 en inglés)', () => {
  assert.equal(pages.length, 8);
  for (const { es, en } of Object.values(PAGES)) {
    assert.ok(existsSync(join(dist, es, 'index.html')), `falta ${es}`);
    assert.ok(existsSync(join(dist, en, 'index.html')), `falta ${en}`);
  }
});

test('cada página declara su idioma y enlaza a su versión en el otro idioma', () => {
  for (const [id, paths] of Object.entries(PAGES)) {
    for (const [lang, other] of [['es', 'en'], ['en', 'es']]) {
      const html = read(join(dist, paths[lang], 'index.html'));
      assert.match(html, new RegExp(`<html lang="${lang}">`), `${id}/${lang}`);
      const href = html.match(new RegExp(`href="([^"]+)" hreflang="${other}"`))?.[1];
      assert.ok(href, `${id}/${lang}: falta el enlace al otro idioma`);
      const resolved = posix.normalize(posix.join('/', paths[lang], href)).replace(/\/?$/, '/');
      assert.equal(resolved, posix.join('/', paths[other]).replace(/\/?$/, '/'), `${id}/${lang} no enlaza a ${other}`);
    }
  }
});

test('todos los enlaces internos y recursos existen', () => {
  const missing = [];
  for (const page of pages) {
    const html = read(join(dist, page));
    for (const link of links(html)) {
      if (/^(https?:|mailto:|data:)/.test(link)) continue;
      const [path, hash] = link.split('#');
      let target = path === '' ? join(dist, page) : normalize(join(dist, dirname(page), path));
      if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
      if (!existsSync(target)) { missing.push(`${page} -> ${link}`); continue; }
      if (hash && target.endsWith('.html') && !read(target).includes(`id="${hash}"`)) missing.push(`${page} -> ${link} (ancla)`);
    }
  }
  assert.deepEqual(missing, []);
});

test('los enlaces externos usan https o mailto', () => {
  for (const page of pages) {
    for (const link of links(read(join(dist, page)))) {
      if (/^(https?:)/.test(link)) assert.ok(link.startsWith('https://'), `${page}: ${link}`);
    }
  }
});

test('metadatos: un h1, título y descripción de longitud razonable', () => {
  for (const page of pages) {
    const html = read(join(dist, page));
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${page}: debe tener un solo h1`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && title.length <= 110, `${page}: título`);
    assert.ok(desc && desc.length >= 80 && desc.length <= 200, `${page}: descripción (${desc?.length})`);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  }
});

test('las imágenes tienen texto alternativo y dimensiones', () => {
  for (const page of pages) {
    for (const img of read(join(dist, page)).matchAll(/<img [^>]+>/g)) {
      assert.match(img[0], /alt="[^"]+"/, `${page}: ${img[0]}`);
      assert.match(img[0], /width="\d+" height="\d+"/, `${page}: ${img[0]}`);
    }
  }
});

test('no quedan marcadores pendientes en el sitio publicado', () => {
  for (const page of htmlFiles(dist)) {
    const html = read(join(dist, page));
    assert.doesNotMatch(html, /\[DATO\]|\bTODO\b|[Ll]orem ipsum|\bundefined\b|\bNaN\b/, page);
  }
});

test('las cifras salen de las capturas, no de los errores de transcripción de la memoria', () => {
  const es = read(join(dist, PAGES.hbase.es, 'index.html'));
  const en = read(join(dist, PAGES.hbase.en, 'index.html'));
  for (const wrong of ['111.128', '4.915.114', '4.926.125']) assert.ok(!es.includes(wrong), `aparece ${wrong}`);
  assert.ok(es.includes('4.913.514') && es.includes('4.926.215') && es.includes('4.916.298'));
  assert.ok(en.includes('4,913,514') && en.includes('4,926,215'));
  const router = read(join(dist, PAGES.router.es, 'index.html'));
  for (const v of ['246,81', '189,26', '255,52', '164,16', '21,78', '24,39', '27,89', '8,18', '92,91', '56,35']) {
    assert.ok(router.includes(v), `falta ${v} en el caso de routers`);
  }
});

test('el CV en español e inglés está enlazado desde todas las páginas', () => {
  for (const page of pages) {
    const html = read(join(dist, page));
    assert.ok(/cv\/Hugo_Dominguez_CV_(ES|EN)\.pdf/.test(html), page);
    assert.ok(html.includes('linkedin.com/in/hugo-dom%C3%ADnguez-b61134259'), `${page}: falta LinkedIn`);
  }
});

test('la versión con index.html explícito (vista previa) también resuelve los enlaces', () => {
  const preview = buildSite({ EXPLICIT_INDEX: '1' });
  for (const page of htmlFiles(preview).filter((f) => f !== '404.html')) {
    for (const link of links(read(join(preview, page)))) {
      if (/^(https?:|mailto:|data:|#)/.test(link)) continue;
      const target = normalize(join(preview, dirname(page), link.split('#')[0]));
      assert.ok(existsSync(target) && statSync(target).isFile(), `${page} -> ${link}`);
    }
  }
});

test('con SITE_URL, cada página declara una miniatura que existe', () => {
  const site = buildSite({ SITE_URL: 'https://hubusdom1.github.io/' });
  for (const page of htmlFiles(site).filter((f) => f !== '404.html')) {
    const html = read(join(site, page));
    const og = html.match(/<meta property="og:image" content="https:\/\/hubusdom1\.github\.io\/([^"]+)">/)?.[1];
    assert.ok(og, `${page}: falta og:image`);
    assert.ok(existsSync(join(site, og)), `${page}: no existe ${og}`);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  }
});
