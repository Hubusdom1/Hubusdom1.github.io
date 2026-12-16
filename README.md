# Portfolio de Hugo Domínguez

Web estática (HTML, CSS y JavaScript sin frameworks) con tres casos de datos. Cada caso explica el problema, qué parte hice, una decisión técnica y el resultado, con la prueba más directa disponible.

- **¿Qué router tuvo el mayor pico de latencia?** Práctica con Python, Docker, InfluxDB 3 y SQL, más una demo en SQLite.
- **¿Cuándo propone Mi Gym subir el peso y cuándo pide repetirlo?** Proyecto personal; la demo ejecuta `progression-engine.js` original.
- **¿Qué cambió al compactar una tabla de HBase?** Práctica con HBase y HDFS en Docker.

Versión en español en `/` y en inglés en `/en/`.

## Estructura

```
src/            Generador de páginas (Node, sin dependencias)
  site.mjs      Enlaces, rutas de cada página y utilidades
  evidence.mjs  Cifras sacadas de las capturas de las prácticas
  layout.mjs    Cabecera, pie y <head> comunes
  pages/        Una página por caso, con los textos en español e inglés
  build.mjs     Escribe dist/
static/         Se copia tal cual: CSS, JS, fuentes, imágenes, CV y datos
scripts/
  telemetry_demo.py  Genera la serie sintética y ejecuta las consultas en SQLite
  make_cv.py         Genera los CV en PDF (ReportLab)
  e2e.mjs            Prueba en navegador real (móvil y escritorio)
tests/          Pruebas con node:test
linkedin/       Textos para LinkedIn (solo en tu copia local: está en .gitignore)
```

## Comandos

```bash
npm run build        # genera dist/
npm test             # enlaces, idiomas, metadatos, cifras y demos (sin dependencias)
npm install          # solo hace falta para la prueba en navegador
npm run test:e2e     # recorre las 8 páginas en móvil y escritorio con Chrome
npm run check        # todo lo anterior
npm run serve        # sirve dist/ en http://localhost:8080

npm run data         # vuelve a generar static/data/telemetria-demo.json
SITE_URL=https://hubusdom1.github.io/ npm run cv   # CV con la dirección del portfolio
```

`test:e2e` busca Chrome en `/usr/bin/google-chrome`. En otro sistema indica la ruta con `CHROME_PATH`, por ejemplo en macOS:
`CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:e2e`.

## Publicar en GitHub Pages

1. Crea un repositorio público llamado `Hubusdom1.github.io` (así la web queda en `https://hubusdom1.github.io/`).
2. Sube este proyecto. El flujo `.github/workflows/pages.yml` genera `dist/` con `SITE_URL` y lo publica.
3. En **Settings › Pages**, elige **Source: GitHub Actions**.
4. Abre la dirección en una ventana privada para comprobar que se ve sin iniciar sesión.

Si usas otro nombre de repositorio, la web quedará en `https://hubusdom1.github.io/<repositorio>/`: los enlaces de LinkedIn tendrán que apuntar a esa dirección.

## Procedencia y honestidad

- Las cifras de los casos de routers y HBase salen de las capturas de mis prácticas (`src/evidence.mjs`). Si el texto de una memoria no coincide con su captura, manda la captura; una prueba lo comprueba.
- La serie de la demo de routers es sintética, generada con semilla fija para esta web. No son los datos de la práctica.
- `static/assets/js/progression-engine.js` es una copia sin cambios del commit `bfebbe2` de [Hubusdom1/mi-gym](https://github.com/Hubusdom1/mi-gym). Una prueba comprueba su hash.
- La web y el código de Mi Gym se hicieron con asistencia de IA; cada caso lo indica.
- Fuentes: Big Shoulders Display y Schibsted Grotesk, con licencia SIL Open Font License (`static/assets/fonts/`).
