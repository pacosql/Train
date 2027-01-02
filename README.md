# Train — hosting de pruebas de concepto

Este repo es un **hosting compartido** para pequeñas apps de prueba de
concepto, todas desplegadas juntas en GitHub Pages y, cuando lo
necesitan, compartiendo un mismo proyecto de Supabase.

## Convención

Cada app vive en su propia carpeta en la raíz del repo y sigue estas
reglas para no interferir con las demás:

- **Carpeta propia**: `<app>/index.html`, `<app>/manifest.json`,
  `<app>/sw.js`, `<app>/config.js`, `<app>/icons/`.
- **URL propia**: `https://<usuario>.github.io/Train/<app>/`.
- **Prefijo propio en Supabase**: todas las tablas de la app se llaman
  `<app>_algo` (p. ej. `weights_hello`, `weights_entries`), aunque
  compartan proyecto de Supabase con otras apps de este repo.
- **Caché propia**: el `CACHE_NAME` de cada `sw.js` empieza por
  `<app>-`, y su limpieza en `activate` solo borra cachés con ese
  prefijo — así el service worker de una app nunca borra la caché de
  otra (el Cache Storage es compartido por todo el origen
  `github.io`).
- **Build id**: cada `index.html`/`sw.js` lleva un marcador
  `__BUILD_ID__` que el workflow de despliegue sustituye por el hash
  corto del commit, visible al pie de página — sirve para confirmar
  de un vistazo qué versión estás viendo.

## Apps

| App | Carpeta | URL | Prefijo Supabase |
|---|---|---|---|
| 🏋️ Weights | [`weights/`](./weights) | `/Train/weights/` | `weights_` |
| 🧠 Math Games | [`football/`](./football) | `/Train/football/` | `football_` |
| 🎾 Pistas | [`pistas/`](./pistas) | `/Train/pistas/` | `pistas_` |
| 🎬 Cartelera Cine | [`cartelera/`](./cartelera) | `/Train/cartelera/` | `cartelera_` |
| 🎾 Nombra | [`nombra/`](./nombra) | `/Train/nombra/` | `nombra_` |
| 📚 Vocabulary | [`vocab/`](./vocab) | `/Train/vocab/` | `vocab_` |
| 📈 Negocios | [`negocios/`](./negocios) | `/Train/negocios/` | `negocios_` |
| 🗂️ Contactos | [`contactos/`](./contactos) | `/Train/contactos/` | `contactos_` |
| 💼 Empleo | [`empleo/`](./empleo) | `/Train/empleo/` | `empleo_` |
| ✳️ Logos | [`logos/`](./logos) | `/Train/logos/` | `logos_` |
| 🔤 Logo Orto | [`logoorto/`](./logoorto) | `/Train/logoorto/` | `logoorto_` |
| ➕ Nombre Mates | [`nombremates/`](./nombremates) | `/Train/nombremates/` | `nombremates_` |
| ➗ Mates10 | [`mates10/`](./mates10) | `/Train/mates10/` | `mates10_` |
| 🏢 Nombre Empresa | [`empresa/`](./empresa) | `/Train/empresa/` | `empresa_` |
| ✍️ Nombre Ortografía | [`nombreortografia/`](./nombreortografia) | `/Train/nombreortografia/` | `nombreortografia_` |
| 📺 Series | [`series/`](./series) | `/Train/series/` | `series_` |
| ✍️ Orto | [`orto/`](./orto) | `/Train/orto/` | `orto_` |
| ✒️ Nombre Autor | [`autor/`](./autor) | `/Train/autor/` | `autor_` |
| 📥 Bandeja | [`bandeja/`](./bandeja) | `/Train/bandeja/` | `bandeja_` |
| 💶 Gastos | [`gastos/`](./gastos) | `/Train/gastos/` | `gastos_` |
| 🧊 Forward Cube | [`forwardcube/`](./forwardcube) (privada, con login; «procesa»: [`forwardcube/RUTINA.md`](./forwardcube/RUTINA.md)) | `/Train/forwardcube/` | `forwardcube_` |
| 🔊 Read Aloud | [`readaloud/`](./readaloud) | `/Train/readaloud/` | `readaloud_` |
| 🔭 Observa | [`observa/`](./observa) (alumno: `/observa/alumno/`, padre: `/observa/padre/`) | `/Train/observa/` | `observa_` |
| 🐷 Hucha | [`hucha/`](./hucha) | `/Train/hucha/` | `hucha_` |
| 📣 Orto Redes | [`ortoredes/`](./ortoredes) | `/Train/ortoredes/` | `ortoredes_` |
| 📝 Lengua | [`lengua/`](./lengua) (alumno: `/lengua/alumno/`, padre: `/lengua/padre/`, revisor: `/lengua/revisor/`) | `/Train/lengua/` | `lengua_` |
| 🔬 Science | [`science/`](./science) (alumno: `/science/alumno/`, padre: `/science/padre/`) | `/Train/science/` | `science_` |
| 🅾️ Ortologo | [`ortologo/`](./ortologo) | `/Train/ortologo/` | `ortologo_` |
| ⚡ Power | [`power/`](./power) | `/Train/power/` | `power_` |
| 🧠 GIA | [`gia/`](./gia) | `/Train/gia/` | `gia_` |
| 🏆 Logros | [`logros/`](./logros) | `/Train/logros/` | `logros_` |
| 🔟 Ortografía 10 | [`ortografia10/`](./ortografia10) | `/Train/ortografia10/` | `ortografia10_` |
| 🔠 Letters10 (Ortografía10 en inglés) | [`letters10/`](./letters10) | `/Train/letters10/` | `letters10_` |
| 🏆 SHS Ranking | [`shs/`](./shs) | `/Train/shs/` | `shs_` |
| 💬 Interview Coach | [`interview/`](./interview) | `/Train/interview/` | `interview_` |
| 🟠 Canonical Prep | [`canonical/`](./canonical) (contenido en `canonical/tools/content/`, build: `python3 canonical/tools/build.py`) | `/Train/canonical/` | `canonical_` |
| 🔷 Severalnines Prep | [`severalnines/`](./severalnines) (contenido en `severalnines/tools/content/`, build: `python3 severalnines/tools/build.py` y `python3 severalnines/tools/gym.py`) | `/Train/severalnines/` | `severalnines_` |
| ⚽ Quiniela 1X2 | [`quiniela/`](./quiniela) (datos y modelo: `python3 quiniela/tools/build.py` regenera `quiniela/data.json`) | `/Train/quiniela/` | `quiniela_` |
| 🍑 Atlanta | [`atlanta/`](./atlanta) (notas de Paco: [`atlanta/RUTINA.md`](./atlanta/RUTINA.md)) | `/Train/atlanta/` | `atlanta_` |
| 🇬🇧 London | [`london/`](./london) (contenido en `london/tools/content/` y `london/tools/stories.txt`, build: `python3 london/tools/build.py`) | `/Train/london/` | `london_` |
| 📡 Radar de negocios | [`radar/`](./radar) (rutina diaria: [`radar/RUTINA.md`](./radar/RUTINA.md)) | `/Train/radar/` | `radar_` |

## Añadir una app nueva

1. Crea `<app>/` con su propio `index.html`, `manifest.json`, `sw.js`,
   `config.js` e `icons/` (puedes copiar la estructura de `weights/`
   como plantilla).
2. Usa un `CACHE_NAME` con prefijo `<app>-` en su `sw.js`.
3. Prefija todas sus tablas de Supabase con `<app>_`.
4. Añade siempre una entrada a la tabla de arriba **y** una tarjeta
   (botón) en el [`index.html`](./index.html) de la raíz que enlace a
   `<app>/` — todas las apps deben quedar accesibles desde el índice.

## 3. Publica el hosting (GitHub Pages)

1. En GitHub: **Settings → Pages → Build and deployment → Source**, elige
   **GitHub Actions** (solo hay que hacerlo una vez para todo el repo).
2. El workflow [`.github/workflows/pages.yml`](./.github/workflows/pages.yml)
   despliega automáticamente en cada push a `main`, y sella cada
   `index.html`/`sw.js` de cada app con el hash del commit.
3. Para probarlo ahora mismo sin esperar al merge: pestaña **Actions** →
   *Deploy static site to Pages* → **Run workflow**, eligiendo la rama.
4. Cuando termine, la raíz queda en `https://<tu-usuario>.github.io/Train/`
   con enlaces a cada app.

### Orden de la portada

La portada ordena las tarjetas por actividad: arriba lo último que has
abierto o lo que ha cambiado hace menos, y cada tarjeta dice "Abierta
hace…" o "Cambios hace…". No hay que hacer nada al añadir una app:

- el deploy ejecuta [`.github/scripts/activity.py`](./.github/scripts/activity.py),
  que genera `activity.json` con la fecha del último commit de cada
  carpeta enlazada desde la portada (por eso el checkout baja el
  historial completo);
- el mismo script inyecta en cada página `.html` de esas carpetas una
  línea que guarda en `localStorage` (`train_activity`, compartido por
  todo el origen) cuándo se abrió la app, también si entras desde el
  icono del móvil. Solo cambia la copia publicada, no el repo.

El uso se guarda en el navegador de cada dispositivo, así que el orden
por "Abierta" es el de ese móvil u ordenador.
