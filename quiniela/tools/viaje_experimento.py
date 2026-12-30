"""Experimento (30-12-2026, 9ª pasada): viaje del visitante y derbis.
¿Rinde peor el visitante cuanto más lejos viaja, o cambia algo en los derbis, más allá de lo
que dicen el modelo y las cuotas? Distancia en línea recta entre las ciudades de los dos
equipos (coordenadas aproximadas de la ciudad o del estadio, escritas a mano abajo).
Variables sin dirección (valen lo mismo para los dos equipos), así que la corrección de
1 número mueve la ventaja del local y la de 2 además la X:
  km_log   logaritmo de (1 + km), centrado con la media de entrenamiento
  km_rel   lo mismo, pero respecto a la media de su liga (en Escocia todo está cerca)
  derbi    menos de 30 km entre los dos equipos
  lejos    más de 500 km
  isla     uno de los dos es de Canarias, Baleares o Ceuta y el otro no (avión o barco)
Corrección de 1 o 2 números sobre base fija, igual que en horario_experimento.py."""
import warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
import model
from europa_experimento import ll_each, aplica, ajusta

C = {
    # España
    "Alaves": (42.84, -2.69), "Almeria": (36.84, -2.44), "Ath Bilbao": (43.26, -2.95), "Ath Madrid": (40.44, -3.60),
    "Barcelona": (41.38, 2.12), "Betis": (37.36, -5.98), "Cadiz": (36.50, -6.27), "Celta": (42.21, -8.74),
    "Eibar": (43.18, -2.48), "Elche": (38.27, -0.66), "Espanol": (41.35, 2.08), "Getafe": (40.33, -3.72),
    "Girona": (41.96, 2.83), "Granada": (37.15, -3.60), "Huesca": (42.13, -0.42), "La Coruna": (43.37, -8.42),
    "Las Palmas": (28.10, -15.46), "Leganes": (40.34, -3.76), "Levante": (39.50, -0.36), "Malaga": (36.73, -4.43),
    "Mallorca": (39.59, 2.63), "Osasuna": (42.80, -1.64), "Oviedo": (43.36, -5.87), "Real Madrid": (40.45, -3.69),
    "Santander": (43.48, -3.79), "Sevilla": (37.38, -5.97), "Sociedad": (43.30, -1.97), "Sp Gijon": (43.54, -5.64),
    "Valencia": (39.48, -0.36), "Valladolid": (41.64, -4.76), "Vallecano": (40.39, -3.66), "Villarreal": (39.94, -0.10),
    "Albacete": (38.98, -1.85), "Alcorcon": (40.34, -3.84), "Amorebieta": (43.22, -2.73), "Andorra": (42.51, 1.52),
    "Ath Bilbao B": (43.26, -2.95), "Barcelona B": (41.38, 2.05), "Burgos": (42.34, -3.68), "Cartagena": (37.61, -0.99),
    "Castellon": (40.00, -0.05), "Celta B": (42.21, -8.74), "Ceuta": (35.89, -5.32), "Cordoba": (37.87, -4.76),
    "Cultural Leonesa": (42.59, -5.58), "Leonesa": (42.59, -5.58), "Eldense": (38.48, -0.80),
    "Extremadura UD": (38.68, -6.41), "Ferrol": (43.49, -8.24), "Fuenlabrada": (40.28, -3.80), "Gimnastic": (41.12, 1.25),
    "Ibiza": (38.91, 1.43), "Llagostera": (41.83, 2.89), "Logrones": (42.45, -2.45), "Lorca": (37.67, -1.70),
    "Lugo": (43.01, -7.56), "Mirandes": (42.68, -2.95), "Numancia": (41.76, -2.47), "Ponferradina": (42.55, -6.60),
    "Rayo Majadahonda": (40.47, -3.87), "Reus Deportiu": (41.15, 1.11), "Sabadell": (41.55, 2.10),
    "Sevilla B": (37.38, -5.97), "Sociedad B": (43.30, -1.97), "Tenerife": (28.46, -16.26), "UCAM Murcia": (37.99, -1.13),
    "Villarreal B": (39.94, -0.10), "Zaragoza": (41.64, -0.90),
    # Inglaterra y Gales
    "Arsenal": (51.555, -0.108), "Aston Villa": (52.509, -1.885), "Bournemouth": (50.735, -1.838), "Brentford": (51.491, -0.289),
    "Brighton": (50.862, -0.083), "Burnley": (53.789, -2.230), "Cardiff": (51.473, -3.203), "Chelsea": (51.482, -0.191),
    "Coventry": (52.448, -1.496), "Crystal Palace": (51.398, -0.086), "Everton": (53.439, -2.966), "Fulham": (51.475, -0.222),
    "Huddersfield": (53.654, -1.768), "Hull": (53.746, -0.368), "Ipswich": (52.055, 1.145), "Leeds": (53.778, -1.572),
    "Leicester": (52.620, -1.142), "Liverpool": (53.431, -2.961), "Luton": (51.884, -0.432), "Man City": (53.483, -2.200),
    "Man United": (53.463, -2.291), "Middlesbrough": (54.578, -1.217), "Newcastle": (54.976, -1.622), "Norwich": (52.622, 1.309),
    "Nott'm Forest": (52.940, -1.133), "Sheffield United": (53.370, -1.471), "Southampton": (50.906, -1.391), "Stoke": (52.988, -2.175),
    "Sunderland": (54.914, -1.388), "Swansea": (51.643, -3.935), "Tottenham": (51.604, -0.066), "Watford": (51.650, -0.402),
    "West Brom": (52.509, -1.964), "West Ham": (51.539, -0.017), "Wolves": (52.590, -2.130), "Barnsley": (53.552, -1.468),
    "Birmingham": (52.476, -1.868), "Blackburn": (53.729, -2.489), "Blackpool": (53.805, -3.048), "Bolton": (53.580, -2.536),
    "Bristol City": (51.440, -2.620), "Burton": (52.822, -1.627), "Charlton": (51.486, 0.036), "Derby": (52.915, -1.447),
    "Lincoln": (53.218, -0.541), "Millwall": (51.486, -0.051), "Milton Keynes Dons": (52.010, -0.734), "Oxford": (51.716, -1.208),
    "Peterboro": (52.565, -0.240), "Plymouth": (50.388, -4.151), "Portsmouth": (50.796, -1.064), "Preston": (53.772, -2.688),
    "QPR": (51.509, -0.232), "Reading": (51.422, -0.983), "Rotherham": (53.428, -1.362), "Sheffield Weds": (53.411, -1.501),
    "Wigan": (53.548, -2.654), "Wrexham": (53.052, -3.004), "Wycombe": (51.631, -0.800),
    # Escocia
    "Aberdeen": (57.159, -2.089), "Celtic": (55.850, -4.206), "Dundee": (56.475, -2.973), "Dundee United": (56.475, -2.969),
    "Falkirk": (56.005, -3.753), "Hamilton": (55.782, -4.059), "Hearts": (55.939, -3.232), "Hibernian": (55.962, -3.165),
    "Inverness C": (57.495, -4.217), "Kilmarnock": (55.604, -4.508), "Livingston": (55.886, -3.522), "Motherwell": (55.780, -3.980),
    "Partick": (55.881, -4.270), "Rangers": (55.853, -4.309), "Ross County": (57.596, -4.419), "St Johnstone": (56.410, -3.477),
    "St Mirren": (55.850, -4.444),
}
ISLA = {"Las Palmas", "Tenerife", "Mallorca", "Ibiza", "Ceuta"}


def km(a, b):
    (la1, lo1), (la2, lo2) = C[a], C[b]
    p1, p2, dl = np.radians(la1), np.radians(la2), np.radians(lo2 - lo1)
    h = np.sin((p2 - p1) / 2) ** 2 + np.cos(p1) * np.cos(p2) * np.sin(dl / 2) ** 2
    return 6371 * 2 * np.arcsin(np.sqrt(h))


def feats(F):
    d = np.array([km(h, a) if h in C and a in C else np.nan for h, a in zip(F.home, F.away)])
    out = pd.DataFrame(index=F.index)
    out["km"] = d
    out["km_log"] = np.log1p(d)
    out["km_rel"] = out.km_log - out.km_log.groupby(F["div"]).transform("mean")   # geografía fija, no hay fuga
    out["derbi"] = (d < 30).astype(float)
    out["lejos"] = (d > 500).astype(float)
    out["isla"] = np.array([float((h in ISLA) != (a in ISLA)) for h, a in zip(F.home, F.away)])
    return out


if __name__ == "__main__":
    df = model.load()
    F, _ = model.build_features(df)
    F = pd.concat([F, feats(F)], axis=1)
    y = F.res.map({"H": 0, "D": 1, "A": 2}).to_numpy()
    cols = model.OWN + model.MKT; okm = F.mH.notna().to_numpy()
    S = ["1516", "1617", "1718", "1819", "1920", "2021", "2122", "2223", "2324", "2425", "2526", "2627"]
    PRUEBA = S[-8:]
    for c in ("bH", "bD", "bA", "pH", "pD", "pA"): F[c] = np.nan
    for s in S:
        tr = okm & (F.season < s).to_numpy(); te = okm & (F.season == s).to_numpy()
        F.loc[te, ["bH", "bD", "bA"]] = model.Softmax().fit(model.xmat(F[tr], cols), y[tr]).predict(model.xmat(F[te], cols))
        F.loc[te, ["pH", "pD", "pA"]] = model.Softmax().fit(model.xmat(F[tr], model.OWN), y[tr]).predict(model.xmat(F[te], model.OWN))
    ok = F.bH.notna().to_numpy() & F.km.notna().to_numpy()
    sin = F.bH.notna().to_numpy() & F.km.isna().to_numpy()
    if sin.any():
        print("sin coordenadas:", sorted(set(F.home[sin]) | set(F.away[sin]) - set(C)))
    V = ["km_log", "km_rel", "derbi", "lejos", "isla"]
    te_all = ok & F.season.isin(PRUEBA).to_numpy(); Y = y[te_all]
    print("partidos de prueba (%s a %s): %d; km mediano %.0f" % (PRUEBA[0], PRUEBA[-1], te_all.sum(), np.nanmedian(F.km[te_all])))
    pts_all = np.where(y == 0, 1, np.where(y == 1, .5, 0)); esp_all = (F.mH + .5 * F.mD).to_numpy()
    emp = (y == 1).astype(float); mD = F.mD.to_numpy(); kmv = F.km.to_numpy()
    grupos = {"derbi (<30 km)": kmv < 30, "30-150 km": (kmv >= 30) & (kmv < 150), "150-500 km": (kmv >= 150) & (kmv < 500),
              "lejos (>500 km)": kmv > 500, "isla": F.isla.to_numpy() == 1,
              "isla en casa": np.array([h in ISLA and a not in ISLA for h, a in zip(F.home, F.away)]),
              "isla fuera": np.array([a in ISLA and h not in ISLA for h, a in zip(F.home, F.away)])}
    for g, mm in grupos.items():
        m = te_all & mm; pts = pts_all[m]; n = m.sum()
        print("  %-16s n=%5d  resultado medio del local %.3f frente a %.3f según cuotas (±%.3f); empates %.3f frente a %.3f (±%.3f)"
              % (g, n, pts.mean(), esp_all[m].mean(), 1.96 * pts.std() / np.sqrt(n), emp[m].mean(), mD[m].mean(), 1.96 * emp[m].std() / np.sqrt(n)))
    rng = np.random.default_rng(0)
    for bn, bc in {"final 5 ligas": ["bH", "bD", "bA"], "cuotas tal cual": ["mH", "mD", "mA"], "propio sin cuotas": ["pH", "pD", "pA"]}.items():
        Pb = F[bc].to_numpy(float); lb = ll_each(Pb[te_all], Y)
        print("\n%-17s base       acierto %.4f  logloss %.4f  (n=%d)" % (bn, (Pb[te_all].argmax(1) == Y).mean(), lb.mean(), len(Y)))
        for v in V:
            x = F[v].to_numpy(float)
            for k in (1, 2):
                Q = Pb.copy(); ws = []
                for s in PRUEBA:
                    tr, te = ok & (F.season < s).to_numpy(), ok & (F.season == s).to_numpy()
                    mu, sd = x[tr].mean(), x[tr].std()
                    if sd < 1e-6: continue
                    w = ajusta(Pb[tr], (x[tr] - mu) / sd, y[tr], k); ws.append(w[0])
                    Q[te] = aplica(Pb[te], (x[te] - mu) / sd, w)
                l = ll_each(Q[te_all], Y); d = lb - l
                bs = [d[rng.integers(0, len(d), len(d))].mean() for _ in range(2000)]
                print("  +%-8s %dp  acierto %.4f  logloss %.4f  mejora %+.5f (IC95 %+.5f a %+.5f)  b por temporada %s"
                      % (v, k, (Q[te_all].argmax(1) == Y).mean(), l.mean(), d.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5),
                         " ".join("%+.3f" % a for a in ws)))
