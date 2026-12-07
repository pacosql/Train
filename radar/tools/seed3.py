#!/usr/bin/env python3
"""Tercera tanda (dic 2026): franquicias (Franchise 500 de Entrepreneur y
franquicias en España) + negocios tradicionales que analiza Eric Ponce.
    python3 radar/tools/seed3.py > /tmp/seed3.sql
Puntos: foso_ia oceano bezos10 sombra capital ventaja autoservicio dolor
"""
from seed import K, lit, arr, js

FR = "🏷️ Franquicias"
CO = "🍔 Comida y bebida"
F500 = "Entrepreneur Franchise 500 (edición 2026, publicada 13-ene-2026) · entrepreneur.com"
ES = "Listados de franquicias en España (IFEMA, HubSpot) — cifras orientativas, comprobar en el DIP de cada marca"
EP = "Análisis de negocios tradicionales de Eric Ponce (YouTube), recogido por COPE, ene-2026"

# (nombre, url, categoria, region, inversion, tendencia, resumen, traccion, prediccion, puntos, traslado, fuente)
N = [
# ---- Franchise 500 (EE. UU.) ----
("Valvoline Instant Oil Change","https://www.vioc.com",FR,"EE. UU.",0,"estable","Cambio de aceite exprés sin bajarte del coche.","N.º 1 de automoción en la Franchise 500 de 2026.","Rápido, barato y recurrente; el coche eléctrico lo amenaza a 10-15 años.","9 6 5 4 0 0 8 6","Cambio de aceite exprés en 10 minutos en una gasolinera de Murcia: en España casi no existe el formato.",F500),
("Tommy's Express Car Wash","https://www.tommys-express.com",FR,"EE. UU.",0,"crece","Túnel de lavado exprés con suscripción mensual.","N.º 2 de automoción en la Franchise 500 de 2026.","Suscripción + automatización; mucho capital.","9 6 9 8 0 0 9 5","Lavado por suscripción (ver ficha de Mister Car Wash).",F500),
("Midas","https://www.midas.com",FR,"EE. UU.",165000,"estable","Talleres de mantenimiento rápido (frenos, neumáticos).","Puesto 54 de la Franchise 500 de 2026; también en España (taller de coche desde ~165 K€ según listados).","Estable mientras haya coches; necesita mecánicos.","9 4 8 3 0 0 5 8",None,F500),
("Cruise Planners","https://www.cruiseplanners.com",FR,"EE. UU.",10000,"crece","Agencia de viajes desde casa especializada en cruceros, por franquicia.","Puesto 43 de la Franchise 500 de 2026 (sube 27 puestos).","Se trabaja desde casa y a deshoras: encaja con un empleo. La IA amenaza la reserva simple, no el asesoramiento de cruceros.","5 6 7 8 9 3 5 5","Agencia de cruceros online en inglés para residentes extranjeros de la costa (Cartagena es puerto de cruceros).",F500),
("Fully Promoted","https://www.fullypromoted.com",FR,"EE. UU.",60000,"estable","Bordado, serigrafía y merchandising para empresas.","N.º 1 en su categoría en la Franchise 500 de 2026.","B2B recurrente, pero venta asistida.","8 4 8 4 4 1 4 6",None,F500),
("The UPS Store","https://www.theupsstore.com",FR,"EE. UU.",0,"estable","Envíos, buzones e impresión en local de barrio.","Fija en los primeros puestos de la Franchise 500 en años recientes.","Estable; el e-commerce mantiene las devoluciones.","9 5 8 4 0 3 6 6","En España: Mail Boxes Etc. (ver ficha).",F500),
("Ace Hardware","https://www.acehardware.com",FR,"EE. UU.",0,"estable","Ferreterías de barrio con central de compras.","Habitual en el top de la Franchise 500.","La ferretería de barrio aguanta por cercanía y consejo.","10 5 9 2 0 0 5 7",None,F500),
("Jersey Mike's","https://www.jerseymikes.com",FR,"EE. UU.",0,"crece","Bocadillos recién cortados.","Entre los primeros de la Franchise 500 en años recientes.","Restauración: operación intensa.","9 2 9 2 0 0 6 6",None,F500),
("Taco Bell","https://www.tacobell.es",FR,"EE. UU.",0,"crece","Comida rápida mexicana; también en España.","N.º 1 de la Franchise 500 en ediciones recientes.","Marca fuerte; inversión alta.","9 3 8 2 0 0 7 6",None,F500),
("Planet Fitness","https://www.planetfitness.com",FR,"EE. UU.",0,"estable","Gimnasio barato y para principiantes.","Habitual en la Franchise 500.","Low cost fitness: en España ya existe (Basic-Fit).","9 3 9 6 0 0 9 5",None,F500),
("Two Men and a Truck","https://twomenandatruck.com",FR,"EE. UU.",80000,"estable","Mudanzas locales con marca de confianza.","Clásico de la Franchise 500.","Mudanzas: estable; personal intensivo.","9 4 9 4 2 0 6 7","Mudanzas pequeñas con presupuesto online por fotos en Murcia.",F500),
("Mr. Handyman","https://www.mrhandyman.com",FR,"EE. UU.",60000,"crece","Manitas para pequeñas reparaciones del hogar con reserva online.","Habitual en la Franchise 500 (grupo Neighborly).","Faltan oficios: dolor creciente.","9 5 9 5 4 0 6 7","Red de manitas con reserva y precio cerrado online en Murcia.",F500),
("Budget Blinds","https://www.budgetblinds.com",FR,"EE. UU.",50000,"estable","Venta e instalación de cortinas y estores a domicilio.","Habitual en la Franchise 500.","Venta asistida a domicilio.","9 4 8 4 5 0 3 5",None,F500),
("Jan-Pro (limpieza de oficinas)","https://jan-pro.com",FR,"EE. UU.",10000,"estable","Limpieza comercial por contrato.","Habitual en la Franchise 500.","Recurrente y estable; margen bajo y rotación de personal.","9 3 9 5 9 0 4 7",None,F500),
("Sport Clips","https://sportclips.com",FR,"EE. UU.",200000,"estable","Peluquería masculina con temática deportiva.","Habitual en la Franchise 500.","Peluquería: Bezos alto, océano rojo en España.","10 2 10 3 0 0 6 5",None,F500),
("The Joint Chiropractic","https://www.thejoint.com",FR,"EE. UU.",200000,"crece","Quiropráctica sin cita y con suscripción mensual.","Cientos de clínicas (dato público aprox.).","Suscripción de salud; en España requiere fisioterapeutas.","9 6 8 4 0 0 7 7","Fisioterapia por suscripción mensual sin cita en Murcia.",F500),
("Primrose Schools","https://www.primroseschools.com",FR,"EE. UU.",0,"crece","Escuelas infantiles de calidad por franquicia.","Habitual en la Franchise 500.","Educación infantil: Bezos alto, muy regulado.","10 5 10 3 0 2 5 9",None,F500),
# ---- Franquicias en España ----
("Kids&Us","https://www.kidsandus.es",FR,"España",50000,"crece","Escuelas de inglés para niños desde 1 año, método propio (Manresa).","Cientos de centros en España y otros países (dato público aprox.).","Inglés infantil presencial: los padres pagan por la inmersión humana, menos sustituible por IA que el inglés de adultos.","7 4 9 3 5 6 4 8",None,ES),
("ALOHA Mental Arithmetic","https://www.alohaspain.com",FR,"España",15000,"estable","Cálculo mental con ábaco para niños, por franquicia.","Presente en decenas de países.","Producto educativo extraescolar; conecta con Mates10.","7 6 8 4 8 6 4 6",None,ES),
("Helen Doron English","https://www.helendoron.es",FR,"España",20000,"estable","Inglés para niños con método propio.","Franquicia internacional.","Similar a Kids&Us, más pequeña.","7 3 8 3 7 5 4 7",None,ES),
("Naturhouse","https://www.naturhouse.com",FR,"España",10000,"estable","Dietética y productos de nutrición con asesor.","Miles de centros (dato público aprox.); entrada desde ~10 K€ según listados.","Entrada barata; la IA y las apps de nutrición presionan.","5 3 7 3 9 0 4 5",None,ES),
("General Óptica","https://www.generaloptica.es",FR,"España",10000,"estable","Ópticas de barrio.","Inversión mínima desde ~10 K€ según listados.","Ver bien: Bezos alto; requiere óptico.","9 3 10 3 9 0 4 8",None,ES),
("100 Montaditos","https://spain.100montaditos.com",FR,"España",39000,"estable","Cervecería de bocadillos pequeños a precio bajo (Sevilla).","Inversión base ~39 K€ según IFEMA.","Restauración intensiva en operación.","9 2 8 2 6 0 6 5",None,ES),
("Charanga","https://www.charanga.com",FR,"España",40000,"estable","Moda infantil.","Inversión desde ~40 K€ según listados.","Retail de moda compite con online.","8 2 6 3 6 0 6 4",None,ES),
("Llaollao","https://www.llaollaoweb.com",FR,"España",80000,"estable","Yogur helado (Dénia).","Cientos de locales en varios países.","Marca fuerte; estacional.","8 3 6 3 2 0 7 3",None,ES),
("Mr Jeff (lavandería)","https://mrjeffapp.com",FR,"España",40000,"estable","Lavandería con recogida a domicilio por app (Valencia).","Expansión internacional rápida y luego ajuste (dato público aprox.).","Lavandería + app; cuidado con su historial de ajustes.","9 5 9 6 6 1 9 6",None,ES),
("Tecnocasa","https://www.tecnocasa.es",FR,"España",50000,"estable","Agencias inmobiliarias de barrio.","Red grande en España.","Venta muy asistida, horario comercial.","8 3 8 1 5 0 2 7",None,ES),
("Mail Boxes Etc. España","https://www.mbe.es",FR,"España",60000,"estable","Envíos, embalaje e impresión para pymes y particulares.","Red de cientos de centros en España.","Servicio de barrio estable.","8 5 8 3 4 0 5 6",None,ES),
("Telepizza","https://www.telepizza.es",FR,"España",250000,"cae","Pizza a domicilio.","Marca histórica en España.","Presión de agregadores y competencia.","8 2 7 2 0 0 7 5",None,ES),
# ---- Eric Ponce: negocio tradicional para invertir ----
("Poké bar","",CO,"España",60000,"estable","Bol de arroz con toppings para comer rápido.","Favorito de Eric Ponce por margen (arroz y toppings baratos).","Moda asentada; competencia creciente.","9 3 6 4 5 0 7 4",None,EP),
("Heladería artesanal","",CO,"España",60000,"estable","Helado artesano de temporada.","Analizada por Eric Ponce.","Estacional; en Murcia la temporada es larga.","9 3 9 4 5 0 7 3",None,EP),
("Local de açaí bowls","",CO,"España",50000,"cae","Bowls de açaí con fruta y granola.","Analizado por Eric Ponce.","Moda; riesgo de pasar.","8 4 4 4 6 0 7 3",None,EP),
("Cafetería de especialidad","",CO,"España",70000,"estable","Café de especialidad con brunch.","Analizada por Eric Ponce.","Océano rojo en el centro de las ciudades; aguanta la buena ubicación.","9 2 9 3 4 0 6 4",None,EP),
]

cols = "tipo,nombre,url,resumen,categoria,region,sector,pais,inversion_eur,traccion,tendencia,prediccion,traslado,puntos,notas,etiquetas,fuente,origen"
upd = ",".join(f"{c}=excluded.{c}" for c in cols.split(",") if c != "nombre")
out = []; n = 0
for row in N:
    nom, url, cat, reg, inv, tend, res, trac, pred, pts, tras, fuente = row
    if cat is None: continue
    p = [int(x) for x in pts.split()]; assert len(p) == 8 and all(0 <= x <= 10 for x in p), nom
    tags = [reg.lower()] + (["franquicia"] if cat == FR else []) + (["trasladable"] if tras else [])
    vals = ["'existente'", lit(nom), lit(url or None), lit(res), lit(cat), lit(reg), lit(cat.split(" ", 1)[1]), lit(reg),
            "null" if not inv else lit(inv), lit(trac), lit(tend), lit(pred), lit(tras), js(dict(zip(K, p))), "'{}'::jsonb", arr(tags), lit(fuente), "'inicial'"]
    out.append(f"insert into radar_items ({cols}) values ({','.join(vals)}) on conflict (nombre) do update set {upd};"); n += 1
# SERVPRO ya existe: marcarlo también como Franchise 500
out.append("update radar_items set traccion = traccion || ' Puesto 12 de la Franchise 500 de 2026.', etiquetas = array_append(etiquetas,'franquicia') where nombre='SERVPRO' and traccion not like '%Franchise 500%';")
out.append(f"insert into radar_rutinas (resumen,nuevos,fuentes) values ('Tercera tanda: {n} franquicias y negocios tradicionales (Franchise 500 2026, franquicias en España, análisis de Eric Ponce).',{n},array['entrepreneur.com','ifema.es','cope.es']);")
print("\n".join(out))
