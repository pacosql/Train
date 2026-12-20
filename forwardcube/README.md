# 🧊 Forward Cube — gestión documental

App privada de Forward Cube SL para subir (arrastrar o «+»), ver y descargar
facturas, tickets, nóminas y documentos de la sociedad. Detecta duplicados
por SHA-256 del contenido (aunque el archivo tenga otro nombre).

- Login obligatorio (usuario `admin`, internamente `admin@forwardcube.invalid`).
- Tabla `forwardcube_documents` y bucket **privado** `forwardcube-docs`; RLS
  y políticas de Storage solo dejan pasar al uuid del dueño
  (`public.forwardcube_is_owner()`), aunque alguien se registre en el proyecto.
- Ver/descargar con enlaces firmados de 2 minutos; cierre de sesión a los 30 min sin uso.
- «Procesa»: ver [`RUTINA.md`](./RUTINA.md).
