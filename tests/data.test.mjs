// Recalcula en JavaScript los resultados que SQLite guardó en la demo y comprueba las cifras de HBase.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './helpers.mjs';
import { HBASE, ROUTER, sum } from '../src/evidence.mjs';

const demo = JSON.parse(readFileSync(join(root, 'static/data/telemetria-demo.json'), 'utf8'));

const mean = (xs) => sum(xs) / xs.length;
const sampleStd = (xs) => { const m = mean(xs); return Math.sqrt(sum(xs.map((x) => (x - m) ** 2)) / (xs.length - 1)); };
const close = (a, b, tol = 0.006) => Math.abs(a - b) <= tol;

test('la demo tiene 20 minutos de lecturas por router y 16 ventanas de 5 minutos', () => {
  assert.equal(demo.series.router1.length, 1200);
  assert.equal(demo.series.router2.length, 1200);
  assert.equal(demo.meta.rows, 2400);
  assert.equal(demo.windows.length, 16);
  for (const w of demo.windows) assert.equal(w.end - w.start, 300);
});

test('máximo, media, desviación y anomalías coinciden con un cálculo independiente', () => {
  for (const w of demo.windows) {
    for (const d of ['router1', 'router2']) {
      const xs = demo.series[d].slice(w.start, w.end);
      const r = w.results[d];
      const m = mean(xs), s = sampleStd(xs);
      assert.ok(close(Math.max(...xs), r.max), `${w.hasta} ${d} max`);
      assert.ok(close(m, r.mean), `${w.hasta} ${d} media`);
      assert.ok(close(s, r.std), `${w.hasta} ${d} desviación`);
      assert.equal(xs.filter((x) => x > m + 2 * s).length, r.anomalies, `${w.hasta} ${d} anomalías`);
      assert.equal(xs.filter((x) => x > 100).length, r.over100, `${w.hasta} ${d} >100 ms`);
    }
  }
});

test('el recuento de ventanas ganadas cuadra con los máximos', () => {
  const wins = { router1: 0, router2: 0 };
  for (const w of demo.windows) wins[w.results.router1.max >= w.results.router2.max ? 'router1' : 'router2']++;
  assert.deepEqual(wins, demo.meta.wins);
});

test('HBase: las sumas de bytes y filas de cada paso son coherentes', () => {
  const st = Object.fromEntries(HBASE.stages.map((s) => [s.key, s]));
  assert.equal(sum(st.batches.files), 4926215);
  assert.equal(sum(st.minor.files), 4916298);
  assert.equal(sum(st.major.files), 4913514);
  assert.equal(sum(st.minor.merged), 3321160);
  // La minor sustituye exactamente los tres archivos fusionados y conserva el cuarto
  const kept = [...st.batches.files];
  for (const f of st.minor.merged) kept.splice(kept.indexOf(f), 1);
  assert.deepEqual(kept, [st.minor.files[1]]);
  for (const key of ['batches', 'minor', 'major']) assert.equal(st[key].rows, HBASE.rows);
});

test('routers: la diferencia de máximos y los umbrales cuadran con media + 2σ de la captura', () => {
  assert.ok(close(ROUTER.max.router2 - ROUTER.max.router1, 57.55));
  // Los umbrales de la consulta de anomalías salen de otra ventana: no tienen por qué
  // coincidir con la media y la desviación de la consulta 09 (eso es lo que explica el caso).
  assert.ok(!close(ROUTER.stats.router1.mean + 2 * ROUTER.stats.router1.std, ROUTER.anomalies.router1.threshold, 0.5));
});
