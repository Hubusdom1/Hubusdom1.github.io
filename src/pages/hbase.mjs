import { layout } from '../layout.mjs';
import { PAGES, rel, code, esc, HBASE_KEYWORDS } from '../site.mjs';
import { HBASE, sum, formatNumber } from '../evidence.mjs';

const CREATE = `create 'test24', {NAME => 'cf', VERSIONS => 1,
  COMPRESSION => 'NONE', CONFIGURATION => {
    'hbase.hstore.compaction.min' => '10',
    'hbase.hstore.compaction.max' => '10',
    'hbase.hregion.majorcompaction' => '0'}},
  {MEMSTORE_FLUSHSIZE => 4194304}`;

const ALTER = `alter 'test24', {NAME => 'cf', CONFIGURATION => {
  'hbase.hstore.compaction.min' => '3',
  'hbase.hstore.compaction.max' => '3',
  'hbase.hregion.majorcompaction' => '0'}}
compact 'test24'`;

const COMMANDS = {
  load: `t = get_table 'test24'
100.times { |i| t.put("fila_%04d" % i, "cf:datos", "X" * 1024) }
count 'test24'`,
  flush1: `flush 'test24'`,
  batches: `1500.times { |i| t.put("lote1_%04d" % i, "cf:datos", "A" * 1024) }
flush 'test24'
# lo mismo con lote2 y lote3, cada uno con su flush
count 'test24'`,
  minor: ALTER,
  major: `major_compact 'test24'
count 'test24'`,
};

function content(lang) {
  const n = (v) => formatNumber(v, lang);
  const st = Object.fromEntries(HBASE.stages.map((s) => [s.key, s]));
  const before = sum(st.batches.files);
  const after = sum(st.major.files);
  const merged = sum(st.minor.merged);
  if (lang === 'es') {
    return {
      title: '¿Qué cambió al compactar una tabla de HBase? | Hugo Domínguez',
      description: 'Práctica de HBase y HDFS en Docker: cómo cuatro HFiles pasan a dos con la compactación minor y a uno con la major, conservando las 4.600 filas.',
      crumbs: 'Casos',
      h1: '¿Qué cambió al compactar una tabla de HBase?',
      lead: `El número de archivos: de cuatro HFiles a dos con la compactación minor y a uno con la major. Las ${n(HBASE.rows)} filas siguieron ahí y el tamaño total apenas cambió.`,
      facts: [
        ['Tipo', 'Práctica académica de Big Data Aplicado, noviembre de 2026.'],
        ['Entorno', 'HBase 1.2.6 sobre HDFS (un NameNode y tres DataNodes) en Docker Compose.'],
        ['Datos', 'Filas generadas en HBase Shell, con valores de 1.024 caracteres.'],
        ['Mi parte', 'Configuré la tabla para controlar el flush y la compactación, cargué los datos por lotes y comprobé cada paso con listados de HDFS y <code>count</code>.'],
        ['Prueba', 'Capturas de los listados de HDFS antes y después de cada compactación.'],
      ],
      problemTitle: 'El problema',
      problem: 'La práctica pedía seguir el recorrido de una escritura en HBase: WAL, MemStore, flush a HFiles y compactaciones minor y major. HBase decide por su cuenta cuándo hace flush y cuándo compacta, así que con la configuración por defecto no se puede observar cada paso.',
      mineTitle: 'Qué hice yo',
      mine: [
        'Creé la tabla <code>test24</code> con una familia (<code>cf</code>), una versión por celda y sin compresión, para poder interpretar los tamaños.',
        'Cargué 100 filas sin flush y comprobé que se podían consultar aunque todavía no hubiera ningún HFile.',
        'Añadí tres lotes de 1.500 filas con un flush después de cada uno, para tener cuatro archivos.',
        'Lancé una compactación minor y después una major, y guardé el listado de HDFS y el recuento después de cada una.',
      ],
      stepsTitle: 'Paso a paso',
      stepsIntro: 'Cada bloque es un HFile, con un ancho proporcional a su tamaño. Las cifras salen de los listados de HDFS.',
      stages: {
        load: ['Carga sin flush', 'Las 100 filas se pueden consultar, pero la carpeta cf sigue vacía: están en MemStore y protegidas por el WAL.'],
        flush1: ['Primer flush', 'El flush vuelca MemStore a un HFile inmutable.'],
        batches: ['Tres lotes', 'Cada lote termina con un flush. Como compaction.min era 10, HBase no juntó los archivos.'],
        minor: ['Compactación minor', `Con mínimo y máximo en 3, la minor juntó tres archivos (${n(merged)} bytes) en uno de ${n(st.minor.files[0])} bytes y dejó el cuarto igual.`],
        major: ['Compactación major', 'La major reescribe todos los HFiles de la familia en uno.'],
      },
      labels: { files: 'HFiles', bytes: 'bytes', rows: 'filas', empty: 'Sin HFiles en cf', prev: 'Anterior', next: 'Siguiente', step: 'Paso' },
      decisionTitle: 'Una decisión técnica: que HBase no compactara antes de tiempo',
      decision: 'Al crear la tabla subí <code>compaction.min</code> y <code>compaction.max</code> a 10, para que HBase no juntara solo mis primeros cuatro archivos, y puse <code>majorcompaction</code> a 0 para desactivar la major periódica. Así cada compactación ocurrió cuando yo la pedí. Para la minor bajé los dos valores a 3.',
      resultTitle: 'Resultado',
      resultIntro: `Las filas no cambian en ninguna compactación. Los bytes bajan un poco, de ${n(before)} a ${n(after)}, aunque no hay compresión: se reorganizan bloques, índices y metadatos internos. No lo presento como una mejora de rendimiento, porque no lo medí.`,
      tableCaption: 'Estado observado en cada paso',
      th: ['Paso', 'HFiles', 'Bytes en HFiles', 'Filas'],
      capBefore: 'Listado de HDFS con los cuatro HFiles antes de compactar.',
      capMinor: 'Después de la minor: dos HFiles.',
      capMajor: 'Después de la major: un HFile.',
      capCount: 'La major y el recuento final: 4.600 filas.',
      altBefore: 'Cuatro HFiles de 111218, 1605055, 1605055 y 1604887 bytes.',
      altMinor: 'Dos HFiles de 3311243 y 1605055 bytes.',
      altMajor: 'Un HFile de 4913514 bytes.',
      altCount: 'HBase Shell: major_compact y count con resultado 4600 filas.',
      limitsTitle: 'Lo que esta práctica no demuestra',
      limits: [
        'No medí el rendimiento de lectura antes y después.',
        'No probé borrados ni versiones antiguas, que la major también limpia.',
        'La tabla tenía una sola región; con varias, cada región compacta sus propios archivos.',
      ],
      askTitle: 'Pregúntame por…',
      ask: [
        'Qué archivos juntó la minor y cuál dejó fuera.',
        'Por qué el tamaño baja un poco si la compresión está desactivada.',
        'Si las 100 primeras filas estaban protegidas antes del primer flush.',
      ],
      back: 'Volver a todos los casos',
    };
  }
  return {
    title: 'What changed when I compacted an HBase table? | Hugo Domínguez',
    description: 'HBase and HDFS coursework in Docker: how four HFiles become two with a minor compaction and one with a major compaction, keeping all 4,600 rows.',
    crumbs: 'Case studies',
    h1: 'What changed when I compacted an HBase table?',
    lead: `The number of files: from four HFiles to two with the minor compaction and to one with the major. All ${n(HBASE.rows)} rows were still there and the total size barely changed.`,
    facts: [
      ['Type', 'Big Data coursework (Big Data Aplicado), November 2026.'],
      ['Environment', 'HBase 1.2.6 on HDFS (one NameNode and three DataNodes) in Docker Compose.'],
      ['Data', 'Rows generated in HBase Shell, with 1,024-character values.'],
      ['My part', 'I configured the table to control flushes and compactions, loaded the data in batches and checked every step with HDFS listings and <code>count</code>.'],
      ['Evidence', 'Screenshots of the HDFS listings before and after each compaction.'],
    ],
    problemTitle: 'The problem',
    problem: 'The assignment asked me to follow a write through HBase: WAL, MemStore, flush to HFiles, and minor and major compactions. HBase decides on its own when to flush and when to compact, so with the default settings you can’t observe each step.',
    mineTitle: 'What I did',
    mine: [
      'Created the <code>test24</code> table with one column family (<code>cf</code>), one version per cell and no compression, so the sizes could be interpreted.',
      'Loaded 100 rows without flushing and checked they could be queried even though no HFile existed yet.',
      'Added three batches of 1,500 rows with a flush after each one, to get four files.',
      'Ran a minor compaction and then a major one, and saved the HDFS listing and the row count after each.',
    ],
    stepsTitle: 'Step by step',
    stepsIntro: 'Each block is an HFile, with a width proportional to its size. Figures come from the HDFS listings.',
    stages: {
      load: ['Load without flush', 'The 100 rows can be queried, but the cf folder is still empty: they are in the MemStore and protected by the WAL.'],
      flush1: ['First flush', 'The flush writes the MemStore to an immutable HFile.'],
      batches: ['Three batches', 'Each batch ends with a flush. Since compaction.min was 10, HBase didn’t merge the files.'],
      minor: ['Minor compaction', `With minimum and maximum set to 3, the minor compaction merged three files (${n(merged)} bytes) into one of ${n(st.minor.files[0])} bytes and left the fourth untouched.`],
      major: ['Major compaction', 'The major compaction rewrites every HFile in the family into one.'],
    },
    labels: { files: 'HFiles', bytes: 'bytes', rows: 'rows', empty: 'No HFiles in cf', prev: 'Previous', next: 'Next', step: 'Step' },
    decisionTitle: 'A technical decision: stop HBase from compacting too early',
    decision: 'When creating the table I raised <code>compaction.min</code> and <code>compaction.max</code> to 10, so HBase wouldn’t merge my first four files on its own, and set <code>majorcompaction</code> to 0 to turn off periodic major compactions. That way each compaction happened when I asked for it. For the minor compaction I lowered both values to 3.',
    resultTitle: 'Result',
    resultIntro: `The row count doesn’t change in any compaction. The bytes go down slightly, from ${n(before)} to ${n(after)}, even without compression: blocks, indexes and internal metadata are reorganised. I don’t present it as a performance gain, because I didn’t measure that.`,
    tableCaption: 'State observed at each step',
    th: ['Step', 'HFiles', 'Bytes in HFiles', 'Rows'],
    capBefore: 'HDFS listing with the four HFiles before compacting.',
    capMinor: 'After the minor compaction: two HFiles.',
    capMajor: 'After the major compaction: one HFile.',
    capCount: 'The major compaction and the final count: 4,600 rows.',
    altBefore: 'Four HFiles of 111218, 1605055, 1605055 and 1604887 bytes.',
    altMinor: 'Two HFiles of 3311243 and 1605055 bytes.',
    altMajor: 'One HFile of 4913514 bytes.',
    altCount: 'HBase Shell: major_compact and count returning 4600 rows.',
    limitsTitle: 'What this assignment does not show',
    limits: [
      'I didn’t measure read performance before and after.',
      'I didn’t test deletes or old versions, which a major compaction also cleans up.',
      'The table had a single region; with several, each region compacts its own files.',
    ],
    askTitle: 'Ask me about…',
    ask: [
      'Which files the minor compaction merged and which one it left out.',
      'Why the size drops slightly when compression is turned off.',
      'Whether the first 100 rows were protected before the first flush.',
    ],
    back: 'Back to all case studies',
  };
}

export function renderHbase(lang) {
  const t = content(lang);
  const path = PAGES.hbase[lang];
  const n = (v) => formatNumber(v, lang);
  const stages = HBASE.stages.map((s) => ({
    key: s.key,
    title: t.stages[s.key][0],
    text: t.stages[s.key][1],
    command: lang === 'en' ? COMMANDS[s.key].replace('# lo mismo con lote2 y lote3, cada uno con su flush', '# same with lote2 and lote3, each followed by a flush') : COMMANDS[s.key],
    files: s.files,
    rows: s.rows,
    newFiles: s.key === 'minor' ? [0] : s.key === 'major' ? [0] : [],
  }));
  const img = (file, alt, cap, w, h) => `<figure class="evidence"><div class="scroll-x"><img src="${rel(path, 'assets/img/' + file)}" alt="${alt}" width="${w}" height="${h}" loading="lazy"></div><figcaption>${cap}</figcaption></figure>`;

  const body = `
<div class="wrap">
  <p class="crumbs"><a href="${rel(path, PAGES.home[lang] + '#casos')}">${t.crumbs}</a></p>
  <header class="case-head">
    <h1 class="question">${t.h1}</h1>
    <p class="lead">${t.lead}</p>
  </header>
  <div class="case-layout">
    <aside class="fact-sheet" aria-label="${lang === 'es' ? 'Ficha del caso' : 'Case summary'}">
      <dl>${t.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    </aside>
    <article class="case-body">
      <section>
        <h2>${t.problemTitle}</h2>
        <p>${t.problem}</p>
      </section>
      <section>
        <h2>${t.mineTitle}</h2>
        <ul class="plain-list">${t.mine.map((m) => `<li>${m}</li>`).join('')}</ul>
      </section>
      <section id="demo">
        <h2>${t.stepsTitle}</h2>
        <p>${t.stepsIntro}</p>
        <div class="demo" data-hbase data-stages="${esc(JSON.stringify(stages))}" data-labels="${esc(JSON.stringify(t.labels))}">
          <noscript>${lang === 'es' ? 'El paso a paso necesita JavaScript; la tabla de resultados de abajo tiene los mismos datos.' : 'The step-by-step view needs JavaScript; the results table below has the same data.'}</noscript>
        </div>
      </section>
      <section>
        <h2>${t.decisionTitle}</h2>
        <p>${t.decision}</p>
        ${code(CREATE, HBASE_KEYWORDS)}
        ${code(ALTER, HBASE_KEYWORDS)}
      </section>
      <section>
        <h2>${t.resultTitle}</h2>
        <p>${t.resultIntro}</p>
        <div class="scroll-x"><table class="data">
          <caption>${t.tableCaption}</caption>
          <thead><tr>${t.th.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
          <tbody>
            ${stages.map((s) => `<tr><td>${s.title}</td><td>${s.files.length}</td><td>${n(sum(s.files))}</td><td>${n(s.rows)}</td></tr>`).join('\n            ')}
          </tbody>
        </table></div>
        ${img('hbase-antes.png', t.altBefore, t.capBefore, 935, 154)}
        ${img('hbase-minor.png', t.altMinor, t.capMinor, 935, 78)}
        ${img('hbase-major.png', t.altMajor, t.capMajor, 935, 39)}
        ${img('hbase-count.png', t.altCount, t.capCount, 370, 209)}
      </section>
      <section>
        <h2>${t.limitsTitle}</h2>
        <ul class="plain-list limits">${t.limits.map((l) => `<li>${l}</li>`).join('')}</ul>
      </section>
      <section>
        <h2>${t.askTitle}</h2>
        <ul class="ask">${t.ask.map((a) => `<li>${a}</li>`).join('')}</ul>
      </section>
      <p><a href="${rel(path, PAGES.home[lang] + '#casos')}">${t.back}</a></p>
    </article>
  </div>
</div>`;
  return layout({ id: 'hbase', lang, title: t.title, description: t.description, body, scripts: ['assets/js/hbase.js'], current: 'cases' });
}
