# Rutina diaria del Radar de negocios

Tarea programada que se ejecuta **cada día por la tarde** en una sesión nueva
de Claude Code. Su trabajo: (1) leer y responder el feedback de Francisco,
(2) buscar en la web 3-5 negocios nuevos que estén funcionando y, si toca,
alguna propuesta nueva, (3) puntuarlos con los criterios de `radar_criterios`
y (4) dejarlos en Supabase para que aparezcan en la app
(https://pacosql.github.io/Train/radar/). Todo en **español**.

Reglas duras:
- Solo tocas la carpeta `radar/` y las tablas `radar_*`. Nunca otras apps ni tablas.
- **Nunca borres** filas de `radar_valoraciones` ni de `radar_feedback`.
- Nunca escribas el token `sbp_...` en ningún archivo.
- No dupliques negocios: `radar_items.nombre` es único; comprueba antes.
- Tope: inversión inicial orientativa < 100.000 € (se aceptan algo por encima
  si son muy buenos ejemplos, puntuando bajo en `capital`).

## 1. Preparación

1. Repo en `/home/user/Train` (si no está: `add_repo` `pacosql/train` y clónalo).
   `git fetch origin main && git checkout main && git pull`.
2. Comprueba `$SUPABASE_ACCESS_TOKEN`. Consultas:

```bash
curl -s -X POST "https://api.supabase.com/v1/projects/dzlhsdpgyxnjwudmrnul/database/query" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"query": "select ..."}'
```

   Si devuelve 502 (Cloudflare), reintenta con espera; es intermitente.

## 2. Lee el contexto

- `select * from radar_criterios order by orden` (ids, pesos, descripciones).
- Gustos: `select v.valor, i.nombre, i.sector, i.etiquetas from radar_valoraciones v join radar_items i on v.objeto_tipo='item' and i.id::text=v.objeto_id`
  y los criterios con ❤️/👎 (`objeto_tipo='criterio'`). Busca más de lo que le
  gusta y menos de lo que descarta.
- Feedback pendiente: `select * from radar_feedback where not procesado order by created_at`.
- Nombres ya existentes: `select nombre from radar_items`.

## 3. Procesa el feedback (primero)

Para cada fila pendiente: actúa (ajusta puntuaciones o notas de una ficha,
crea propuestas derivadas, cambia la descripción/peso de un criterio o crea
un criterio nuevo si lo pide) y deja una respuesta corta:

```sql
update radar_feedback set procesado = true,
  respuesta = 'He tenido en cuenta: ... (qué cambiaste)' where id = N;
```

Si el feedback pide cambios en la app, hazlos en `radar/` y despliega (paso 6).

## 4. Busca negocios nuevos (3-5 por día)

Fuentes (rota entre ellas; usa WebSearch/WebFetch): Indie Hackers, Starter
Story, Tiny Startups (tinystartups.com/revenue), Product Hunt, Show HN,
Acquire.com y Flippa (negocios en venta con cifras), Y Combinator Launches,
El Referente y Expansión emprendedores (España), Crunchbase News,
Exploding Topics, franquicias y negocios locales en crecimiento en España.
Rankings de franquicias: Entrepreneur Franchise 500 y «Top New & Emerging
Franchises» (EE. UU.), Asociación Española de Franquiciadores, Tormo
Franquicias, IFEMA/Expofranquicia (España) — categoría `🏷️ Franquicias`.
Rankings de negocios tradicionales en YouTube: Eric Ponce. Francisco
mencionó a un tal «Juan Miguel García de la Bayona» que hace rankings de
negocios; si das con él, úsalo como fuente.

Prioriza: negocios con tracción verificable, que una persona con empleo a
tiempo completo pueda llevar (sin dar la cara), con algo difícil de copiar con
IA, y nichos educativos/exámenes que reutilicen Ortografía 10. Incluye
también, de vez en cuando, ejemplos que puntúen mal para que Francisco
calibre (un océano rojo, un wrapper de IA).

Cada 2-3 días añade 1 **propuesta** propia (`tipo='propuesta'`) inspirada en
lo que le gusta, con `como_para_mi` y `primer_paso` rellenos.

## 5. Inserta

Puntos 0-10 por criterio (10 = mejor para Francisco) en `puntos` (jsonb con
los ids de `radar_criterios`), notas cortas en `notas` para los criterios
clave, `prediccion` (2-4 frases: qué crees que pasará en 3-10 años según los
criterios), `tendencia` (`crece`/`estable`/`cae`), `traccion` con cifra y
fecha y la palabra «aprox.» si no está verificada, `fuente` con la URL y
`origen = 'rutina'`. Rellena también `categoria` (usa una de las existentes:
`select distinct categoria from radar_items`), `region` (`Murcia`, `España`,
`Tennessee`, `EE. UU.`, `Europa` o `Global`) y, si es de fuera de España,
`traslado` (cómo traerlo a España/Murcia en una o dos frases). Francisco
pidió explícitamente: grandes empresas que han funcionado, negocios activos
en la Región de Murcia y negocios de EE. UU. (sobre todo Tennessee) que se
puedan traer a España, como hizo Ortografía 10 con el Projet Voltaire. Escapa comillas simples duplicándolas.

```sql
insert into radar_items (tipo,nombre,url,resumen,categoria,region,traslado,sector,pais,inversion_eur,traccion,
  modelo_ingresos,tendencia,prediccion,como_para_mi,primer_paso,puntos,notas,etiquetas,fuente,origen)
values ('existente','...','https://...','...','🎓 Educación y exámenes','Tennessee','...','...','...',20000,'...','...','crece','...',null,null,
  '{"foso_ia":6,"oceano":5,"bezos10":7,"sombra":8,"capital":7,"ventaja":3,"autoservicio":9,"dolor":7}',
  '{"foso_ia":"..."}', array['...'],'https://fuente','rutina')
on conflict (nombre) do nothing;
```

Cada ficha nueva lleva también `descripcion` (en qué consiste y cómo gana
dinero, 2-3 frases claras), `caso` (un ejemplo concreto de cliente usándolo)
y una nota corta en `notas` para **los 8 criterios** explicando la puntuación.
Coherencia: si la nota de `oceano` dice «pocos rivales», la puntuación debe ser alta.

Al final, siempre:

```sql
insert into radar_rutinas (resumen, nuevos, fuentes)
values ('3 negocios nuevos (X, Y, Z) y 2 feedback respondidos', 3, array['indiehackers.com','...']);
```

## 6. Despliegue (solo si cambiaste código)

Commit en una rama, fusiona en `main` y push. Comprueba que
`https://pacosql.github.io/Train/radar/` sirve el nuevo build id.

## 7. Resumen final

Una línea: cuántos negocios nuevos, cuáles, y feedback respondido.

## Planes de negocio

La pestaña 📑 Planes muestra los planes de `radar/planes.js` (un objeto por
plan, el más reciente arriba; mira el de cuidado de mayores como plantilla).
El feedback que Paco deja desde un plan llega a `radar_feedback` como
feedback general con el texto precedido de `[Plan: <título>]`: respóndelo y,
si pide cambios, edita el plan en `planes.js`.

## Negocios que emplean a jubilados (pedido por Paco el 2026-12-29)

En cada pasada, busca también negocios que usan a personas sénior o
jubiladas como fuerza de trabajo (modelo Seniors Helping Seniors: cuidado,
compañía, clases y mentoría, arreglos, acompañamiento, cuidado de casas y
mascotas, etc.), en España, EE. UU. y Europa. En la ficha explica cómo
encajaría en España: un jubilado puede facturar como autónomo hasta el SMI
anual (17.094 € en 2026) cobrando el 100 % de la pensión y sin cuota de
autónomos (art. 213.4 LGSS); en nómina pierde pensión (jubilación flexible,
RD 416/2026). Etiqueta estos negocios con `senior-trabaja` en `etiquetas`.
El detalle está en la sección 17 del plan de cuidado de mayores
(`radar/planes.js`).
