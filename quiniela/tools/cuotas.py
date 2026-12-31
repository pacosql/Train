"""Guarda una foto del % de las casas de apuestas (APU) y del % de apostantes (LAE) de cada
partido de la próxima quiniela (quiniela15.com) en la tabla quiniela_cuotas. Una foto por
pasada de la rutina, igual que quiniela_alineaciones: con ellas se podrá medir si el
movimiento de la cuota de una hora a otra (señal de noticia) dice algo. Nunca se borra."""
import os, json, urllib.request
import slates
from alineaciones import anon_key

SB = "https://dzlhsdpgyxnjwudmrnul.supabase.co/rest/v1/quiniela_cuotas"


def main():
    os.makedirs(slates.CACHE, exist_ok=True)
    req = urllib.request.Request("https://www.quiniela15.com/pronostico-quiniela", headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/120"})
    open(os.path.join(slates.CACHE, "next.html"), "wb").write(urllib.request.urlopen(req, timeout=40).read())
    d = slates.parse_next()
    rows = [r for r in d["rows"] if r.get("apu") or r.get("lae")]
    if not rows:
        print("sin porcentajes en la página: no se guarda nada"); return
    key = anon_key()
    body = json.dumps({"jornada": d["jornada"], "cierre": d.get("cierre"), "partidos": d["rows"]}).encode()
    urllib.request.urlopen(urllib.request.Request(SB, data=body, method="POST", headers={"apikey": key, "Authorization": "Bearer " + key, "Content-Type": "application/json"}), timeout=40)
    print("foto de cuotas guardada: jornada", d["jornada"], "con", len(rows), "partidos con porcentajes")


if __name__ == "__main__":
    main()
