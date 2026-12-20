# Forward Cube — rutina «procesa»

Cuando Paco diga **«procesa»** (o «procesa los documentos de Forward Cube»):

1. `python3 forwardcube/tools/procesa.py pendientes --dir /tmp/fc` — descarga
   los documentos sin procesar (fuera del repo: **nunca** los copies al repo
   ni a `/mnt/project-files`, son documentos privados de la sociedad).
2. Lee cada archivo (PDF/imagen) y extrae lo que aplique según su tipo:
   - Factura: `tipo` (emitida/recibida), `numero`, `fecha`, `emisor`, `nif_emisor`,
     `receptor`, `nif_receptor`, `base`, `iva_pct`, `iva`, `irpf`, `total`, `concepto`.
   - Ticket: `fecha`, `comercio`, `nif`, `total`, `iva`, `concepto`.
   - Nómina: `periodo`, `trabajador`, `bruto`, `irpf`, `ss_trabajador`, `ss_empresa`, `neto`.
   - Impuestos: `modelo`, `periodo`, `resultado`, `importe`.
   - Resto: `resumen` de una línea.
   Incluye también `category` (factura_emitida, factura_recibida, ticket, nomina,
   impuestos, seguridad_social, banco, sociedad, contrato, otros) y `doc_date`
   (AAAA-MM-DD) si se deducen.
3. `python3 forwardcube/tools/procesa.py marca <id> '<json>'` por documento.
4. Borra `/tmp/fc` y resume a Paco qué se procesó (sin pegar datos sensibles de más).

Seguridad: la tabla `forwardcube_documents` y el bucket privado
`forwardcube-docs` solo responden al usuario dueño (función
`forwardcube_is_owner()` con su uuid fijo). El script usa la service key
pedida en memoria con `$SUPABASE_ACCESS_TOKEN`; no la guardes en ningún sitio.
