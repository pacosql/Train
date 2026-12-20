#!/usr/bin/env python3
"""Procesado de documentos de Forward Cube (ver ../RUTINA.md).

Usa $SUPABASE_ACCESS_TOKEN para pedir la service key en memoria (nunca la
escribe a disco ni al repo) y salta así el RLS que solo deja ver los
documentos al dueño.

  python3 forwardcube/tools/procesa.py pendientes [--dir /tmp/fc]
      Lista los documentos sin procesar y los descarga a --dir.
  python3 forwardcube/tools/procesa.py marca <id> <json>
      Guarda los datos extraídos (JSON) y, si vienen, category/doc_date;
      marca el documento como procesado.
  python3 forwardcube/tools/procesa.py todos
      Lista todos los documentos (id, categoría, fecha, nombre).
"""
import json, os, sys, urllib.request, urllib.parse

REF = "dzlhsdpgyxnjwudmrnul"
URL = f"https://{REF}.supabase.co"
TABLE = "forwardcube_documents"
BUCKET = "forwardcube-docs"


def req(url, method="GET", headers=None, data=None):
    r = urllib.request.Request(url, method=method, headers=headers or {}, data=data)
    with urllib.request.urlopen(r) as resp:
        return resp.read()


def service_key():
    tok = os.environ.get("SUPABASE_ACCESS_TOKEN")
    if not tok:
        sys.exit("Falta $SUPABASE_ACCESS_TOKEN")
    keys = json.loads(req(f"https://api.supabase.com/v1/projects/{REF}/api-keys?reveal=true",
                          headers={"Authorization": f"Bearer {tok}"}))
    return next(k["api_key"] for k in keys if k["name"] == "service_role")


def H(key, extra=None):
    h = {"apikey": key, "Authorization": f"Bearer {key}"}
    h.update(extra or {})
    return h


def rows(key, query):
    return json.loads(req(f"{URL}/rest/v1/{TABLE}?{query}", headers=H(key)))


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    key = service_key()
    cmd = sys.argv[1]
    if cmd == "pendientes":
        out = sys.argv[sys.argv.index("--dir") + 1] if "--dir" in sys.argv else "/tmp/forwardcube"
        os.makedirs(out, exist_ok=True)
        for d in rows(key, "processed=eq.false&order=created_at"):
            ext = os.path.splitext(d["storage_path"])[1]
            dest = os.path.join(out, d["id"] + ext)
            data = req(f"{URL}/storage/v1/object/{BUCKET}/{urllib.parse.quote(d['storage_path'])}", headers=H(key))
            with open(dest, "wb") as f:
                f.write(data)
            print(json.dumps({"id": d["id"], "filename": d["filename"], "category": d["category"],
                              "file": dest, "size": d["size_bytes"]}, ensure_ascii=False))
    elif cmd == "marca":
        doc_id, payload = sys.argv[2], json.loads(sys.argv[3])
        patch = {"extracted": payload, "processed": True}
        for k in ("category", "doc_date"):
            if k in payload:
                patch[k] = payload.pop(k)
        patch["processed_at"] = __import__("datetime").datetime.utcnow().isoformat() + "Z"
        req(f"{URL}/rest/v1/{TABLE}?id=eq.{doc_id}", method="PATCH",
            headers=H(key, {"Content-Type": "application/json", "Prefer": "return=minimal"}),
            data=json.dumps(patch).encode())
        print("ok", doc_id)
    elif cmd == "todos":
        for d in rows(key, "order=doc_date.desc.nullslast,created_at.desc"):
            print(d["id"], d["category"], d["doc_date"] or "-", "✓" if d["processed"] else "·", d["filename"])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
