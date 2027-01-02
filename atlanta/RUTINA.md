# Atlanta: rutina para procesar las notas de Paco

Paco graba o escribe notas en la pestaña **Notas** de
https://pacosql.github.io/Train/atlanta/ : consejos que le dan, ideas,
amigos, cambios de fechas o de ruta. La app no tiene IA: las notas se quedan
*pendientes* hasta que esta rutina las procesa. Se ejecuta sola una vez al
día y también cuando Paco dice «procesa las notas de Atlanta». Todo en
**español**.

El viaje: Paco con las niñas, del 15 de julio al 10 de agosto de 2027
aproximadamente. Atlanta primero y luego hacia el norte (Charlotte,
Washington DC, Filadelfia, quizá Nueva York).

Reglas duras:
- Solo la carpeta `atlanta/` y las tablas `atlanta_*`.
- Nunca escribas el token `sbp_...` en ningún archivo.
- No borres notas ni amigos. No inventes datos de personas.
- Si no hay notas pendientes, termina sin hacer nada más y sin avisar.

## Pasos

1. Repo en `/home/user/Train` (si no está: `add_repo` `pacosql/train`).
   Comprueba `$SUPABASE_ACCESS_TOKEN`.
2. `python3 atlanta/tools/notas.py` lista las pendientes y pasa a texto las
   grabaciones. La transcripción puede tener erratas en nombres propios.
3. Lee el estado actual antes de escribir, para no duplicar:
   `python3 atlanta/tools/db.py "select * from atlanta_etapas order by orden"`
   y lo mismo con `atlanta_reservas`, `atlanta_amigos` (where not borrado) y
   `atlanta_consejos`.
4. Reparte lo que diga cada nota (una nota puede tocar varias cosas):
   - **Consejo o recomendación** (un sitio, un restaurante, un truco): fila en
     `atlanta_consejos` (`ciudad`, `tipo`: ver, comer, niñas, práctico, ruta;
     `titulo` corto, `texto`, `url` si hay web oficial, `nota_id`). Si merece
     la pena, comprueba en la web lo que cambie (horarios, precios, si hay
     que reservar) y dilo en el texto. Ciudades tal cual: Atlanta, Charlotte,
     Washington DC, Filadelfia, Nueva York; `null` si es general.
   - **Algo que hay que reservar o comprar**: fila en `atlanta_reservas`
     (`prioridad` ya/pronto/luego, `orden`, `titulo`, `cuando`, `detalle`,
     `url`). Si dice que ya tiene algo, márcalo `hecho = true`.
   - **Un amigo nuevo o datos de uno**: inserta o actualiza `atlanta_amigos`
     (`nombre`, `ciudad`, `contacto`, `notas`, `estado`).
   - **Cambio de fechas, ciudades u orden**: actualiza `atlanta_etapas`
     (fechas encadenadas: el `hasta` de una es el `desde` de la siguiente) y
     revisa los textos de `atlanta_reservas` que citen fechas.
   - **Una pregunta**: respóndela en `respuesta` (busca en la web si hace falta).
   - **Un cambio en la propia app**: hazlo en `atlanta/`, fusiona en `main`
     y haz push, como dice el `CLAUDE.md` de la raíz.
   Usa dollar-quoting (`$t$...$t$`) en los textos.
5. Si has cambiado `atlanta_etapas`, `atlanta_reservas` o `atlanta_consejos`:
   `python3 atlanta/tools/db.py exporta` regenera `atlanta/datos.json` (la
   copia que usa la app cuando el servidor no responde); súbelo a `main`.
6. Cierra cada nota: `python3 atlanta/tools/notas.py hecha N "..."` con una
   o dos frases claras para Paco de qué se ha hecho (las lee en la app).
7. Si alguna nota pide una decisión suya o algo urgente (por ejemplo,
   entradas que se agotan), díselo en el resumen final. Si no, resumen de
   una línea.

## Si no llegan notas

La app guarda primero en el móvil y sube cuando puede. El 2027-01-02 el
proyecto de Supabase estaba restringido por pasarse de tráfico de salida
(`exceed_egress_quota`, la API REST devuelve 402 a todas las apps), así que
las notas se quedan en el móvil de Paco hasta que se restablezca. La
Management API (`db.py`) sí funciona en ese estado. Compruébalo con:
`curl -s -o /dev/null -w "%{http_code}" "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/atlanta_etapas?select=id" -H "apikey: <anon key de config.js>"`
