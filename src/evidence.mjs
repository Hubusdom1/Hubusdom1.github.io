// Cifras tomadas de las capturas de las prácticas (no de cálculos nuevos).
// Si cambias un valor aquí, las páginas y las pruebas lo recogen.

export const ROUTER = {
  practice: 'Big Data Aplicado, tarea 41 (23/11/2026)',
  stack: { versionInflux: '3.12.3', python: '3.13' },
  // Consulta 05: MAX(latency) en los últimos 5 minutos
  max: { router1: 189.26, router2: 246.81 },
  // Consulta 09: media y desviación estándar en los últimos 5 minutos
  stats: { router1: { mean: 21.78, std: 24.39 }, router2: { mean: 27.89, std: 8.18 } },
  // Consulta 10: anomalías (latencia > media + 2σ), lecturas marcadas entre 18:23:53 y 18:27:57 UTC
  anomalies: {
    router1: { count: 6, threshold: 92.91, peak: 255.52 },
    router2: { count: 1, threshold: 56.35, peak: 164.16 },
  },
  // Downsampling: ventana 18:20–18:25 UTC en trafico_5m
  downsampling: {
    window: '18:20–18:25 UTC',
    readings: 149,
    router1: { in: 122.95, out: 80.15, latency: 22.05 },
    router2: { in: 164.32, out: 108.05, latency: 30.63 },
  },
};

export const HBASE = {
  practice: 'Big Data Aplicado, tarea 24 (13/11/2026)',
  rows: 4600,
  // Tamaños en bytes leídos en los listados de HDFS (hdfs dfs -ls -R)
  stages: [
    { key: 'load', rows: 100, files: [] },
    { key: 'flush1', rows: 100, files: [111218] },
    { key: 'batches', rows: 4600, files: [111218, 1605055, 1605055, 1604887] },
    { key: 'minor', rows: 4600, files: [3311243, 1605055], merged: [111218, 1605055, 1604887] },
    { key: 'major', rows: 4600, files: [4913514] },
  ],
};

export const sum = (xs) => xs.reduce((a, b) => a + b, 0);

export function formatNumber(value, lang, digits = 0) {
  return new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: 'always',
  }).format(value);
}
