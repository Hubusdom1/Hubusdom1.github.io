// El motor de Mi Gym se carga tal cual y se comprueban los escenarios de la demo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { root } from './helpers.mjs';

const file = join(root, 'static/assets/js/progression-engine.js');
const source = readFileSync(file, 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const engine = sandbox.window.GYM_PROGRESSION;

// sha256 de progression-engine.js en Hubusdom1/mi-gym, commit bfebbe2
const UPSTREAM_SHA256 = '9c01f7b6930f4fe4266a8611952edc1c017815a1cc23d286732a81604a393b12';

const EXERCISE = { id: 'prensa', sets: 3, min: 8, max: 12 };
const NOW = Date.UTC(2026, 11, 11, 9, 0);
const THURSDAY = Date.UTC(2026, 11, 10, 19, 0);
const MONDAY = Date.UTC(2026, 11, 7, 19, 0);
const SAME_THURSDAY = Date.UTC(2026, 11, 10, 17, 30);

function session(id, finished, reps, rir) {
  return {
    id, finished,
    exercises: [{
      id: 'prensa', sets: 3, min: 8, max: 12, plannedSets: 3,
      logs: reps.map((r, i) => (i === reps.length - 1 && Number.isInteger(rir) ? { kg: 60, reps: r, done: true, rir } : { kg: 60, reps: r, done: true })),
    }],
  };
}

function run({ s1 = [12, 12, 12], r1 = 2, s2 = [12, 12, 12], r2 = 2, sameDay = false, step = 2.5 } = {}) {
  const history = [session('anterior', sameDay ? SAME_THURSDAY : MONDAY, s1, r1), session('ultima', THURSDAY, s2, r2)];
  return engine.suggest(EXERCISE, history, { step, known: true, duplicate: false, now: NOW });
}

test('el archivo del motor es idéntico al del repositorio de Mi Gym', () => {
  assert.equal(createHash('sha256').update(source).digest('hex'), UPSTREAM_SHA256);
});

test('dos sesiones al máximo con margen: propone 62,5 kg y volver a 8 repeticiones', () => {
  const g = run();
  assert.equal(g.status, 'load');
  assert.equal(g.kg, 62.5);
  assert.deepEqual([...g.reps], [8, 8, 8]);
});

test('sin margen en la última serie: mantiene la carga', () => {
  const g = run({ r2: 1 });
  assert.equal(g.status, 'hold');
  assert.equal(g.kg, 60);
});

test('falta una repetición: propone una más en la serie más floja', () => {
  const g = run({ s2: [12, 12, 11] });
  assert.equal(g.status, 'reps');
  assert.deepEqual([...g.reps], [12, 12, 12]);
  assert.match(g.reason, /serie 3/);
});

test('las dos sesiones el mismo día: no sube todavía', () => {
  const g = run({ sameDay: true });
  assert.equal(g.status, 'hold');
  assert.match(g.reason, /otra sesión comparable/);
});

test('salto de 10 kg sobre 60 kg supera el 10 %: pide revisar el salto', () => {
  assert.equal(run({ step: 10 }).status, 'step');
});

test('sin salto indicado: pide el menor salto disponible', () => {
  const g = run({ step: null });
  assert.equal(g.status, 'step');
  assert.equal(g.ready, true);
});

test('sin el esfuerzo de la última serie: mantiene y pide anotarlo', () => {
  const g = run({ r2: null });
  assert.equal(g.status, 'hold');
  assert.match(g.reason, /Falta el esfuerzo/);
});
