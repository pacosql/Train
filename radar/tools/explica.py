#!/usr/bin/env python3
"""Rellena descripcion (en qué consiste), caso (ejemplo / caso de uso) y una
nota por criterio en cada ficha, desde explica/*.txt. Las notas ya
existentes se respetan (se fusionan por encima)."""
import glob, json
from seed import K, lit
out = []
for f in sorted(glob.glob("explica/*.txt")):
    for line in open(f, encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("#"): continue
        parts = line.split("|"); assert len(parts) == 11, (line[:40], len(parts))
        iid, desc, caso, ns = parts[0], parts[1], parts[2], parts[3:]
        d = json.dumps(dict(zip(K, ns)), ensure_ascii=False)
        out.append(f"update radar_items set descripcion={lit(desc)}, caso={lit(caso)}, notas={lit(d)}::jsonb || coalesce(notas,'{{}}'::jsonb) where id={int(iid)};")
print("\n".join(out))
