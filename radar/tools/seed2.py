#!/usr/bin/env python3
"""Segunda tanda del Radar (dic 2026): categorías + región para todo, y ~110
negocios más (grandes referentes, España, Región de Murcia, Tennessee/EE. UU.
trasladables). Puntos en el orden de seed.K:
foso_ia oceano bezos10 sombra capital ventaja autoservicio dolor
    python3 radar/tools/seed2.py > /tmp/seed2.sql
"""
import json
from seed import K, lit, arr, js

CAT_EXISTENTES = {
 "Duolingo":("🎓 Educación y exámenes","Global"), "Preply":("🎓 Educación y exámenes","Global"),
 "Speak":("🎓 Educación y exámenes","EE. UU."), "Cambly":("🎓 Educación y exámenes","EE. UU."),
 "Academia de exámenes Cambridge (B2/C1) local":("🎓 Educación y exámenes","España"),
 "Smartick":("🎓 Educación y exámenes","España"), "Photomath / Gauth (resolvedores)":("🎓 Educación y exámenes","Global"),
 "OpositaTest":("🎓 Educación y exámenes","España"), "Todotest (test DGT)":("🎓 Educación y exámenes","España"),
 "Superprof":("🎓 Educación y exámenes","Europa"), "Plausible Analytics":("💻 Software y apps","Europa"),
 "Carrd":("💻 Software y apps","EE. UU."), "Photo AI (Pieter Levels)":("💻 Software y apps","Global"),
 "Tally":("💻 Software y apps","Europa"), "Senja / Testimonial.to":("💻 Software y apps","Global"),
 "Playtomic":("💪 Salud, deporte y bienestar","España"), "SaaS vertical para un nicho (p. ej. clínicas de fisio)":("💻 Software y apps","España"),
 "Plantillas Notion y productos digitales":("📣 Medios, marketing y creadores","Global"),
 "Newsletter de nicho con patrocinios":("📣 Medios, marketing y creadores","Global"),
 "Webs de nicho SEO + afiliación":("📣 Medios, marketing y creadores","Global"),
 "Apps para Shopify (micro-SaaS en marketplace)":("💻 Software y apps","Global"),
 "Coworking pequeño":("🏠 Inmobiliario y espacios","España"), "Lavandería autoservicio":("🏪 Físicos desatendidos","España"),
 "Trasteros automatizados (self-storage)":("🏪 Físicos desatendidos","España"),
 "Tiendas 24 h desatendidas / vending":("🏪 Físicos desatendidos","España"),
 "Pistas de pádel":("💪 Salud, deporte y bienestar","España"), "Alquiler de campers y autocaravanas":("🎉 Ocio y turismo","España"),
 "Apartamentos turísticos":("🏠 Inmobiliario y espacios","España"), "Puntos de recarga para coche eléctrico":("🏪 Físicos desatendidos","España"),
 "Salas de estudio 24 h":("🏪 Físicos desatendidos","España"), "Empresa de reparto de última milla (DSP)":("🚚 Logística e industria","España"),
 "Consultoría Power BI para pymes":("🧰 Servicios B2B","España"), "Agencia de automatización con IA":("🧰 Servicios B2B","Global"),
 "Anuncios UGC con avatares IA (Arcads, Creatify…)":("📣 Medios, marketing y creadores","Global"),
 "Creador de contenido con patrocinios":("📣 Medios, marketing y creadores","Global"),
 "Compra de un micro-SaaS en Acquire.com":("🤝 Compra de negocios","Global"),
 "Traspaso de negocio tradicional con gerente":("🤝 Compra de negocios","España"),
}
CAT_PROP = {
 "Inglés B2/C1 para las familias de Ortografía 10":"🎓 Educación y exámenes", "Mates de secundaria (continuación de Mates10)":"🎓 Educación y exámenes",
 "Simulador PAU/EBAU con corrección por criterios oficiales":"🎓 Educación y exámenes", "Tests de oposiciones de nicho en la Región de Murcia":"🎓 Educación y exámenes",
 "Ortografía para opositores y procesos de selección":"🎓 Educación y exámenes", "Sala de estudio 24 h en Murcia":"🏪 Físicos desatendidos",
 "Mini trasteros en nave alquilada (Murcia)":"🏪 Físicos desatendidos", "Cuadros de mando para empresas de reparto (DSP)":"💻 Software y apps",
 "Corrector de Writing para academias de inglés":"🎓 Educación y exámenes", "Teórico de conducir en varios idiomas para inmigrantes":"🎓 Educación y exámenes",
 "Comprar un micro-SaaS educativo y fusionarlo con Ortografía 10":"🤝 Compra de negocios", "Generador de exámenes para profesores (LOMLOE)":"🎓 Educación y exámenes",
}

E, S, F, SL, SA, CO, I, L, M, C, O, AG, MA, R = ("🎓 Educación y exámenes","💻 Software y apps","🏪 Físicos desatendidos",
 "🧰 Servicios locales y a domicilio","💪 Salud, deporte y bienestar","🍔 Comida y bebida","🏠 Inmobiliario y espacios",
 "🚚 Logística e industria","📣 Medios, marketing y creadores","🤝 Compra de negocios","🎉 Ocio y turismo","🌱 Agro y alimentación",
 "🐾 Mascotas","🏆 Grandes referentes")
B2B = "🧰 Servicios B2B"

# (nombre, url, categoria, region, inversion, tendencia, resumen, traccion, prediccion, "puntos x8", traslado|None)
N = [
# ---------- Grandes referentes (lecciones, no para copiar) ----------
("Projet Voltaire (Woonoz)","https://www.projet-voltaire.fr",E,"Europa",300000,"estable","Entrenamiento de ortografía francesa con certificado propio usado por empresas y universidades.","Millones de usuarios en Francia; el Certificat Voltaire aparece en CV y lo piden escuelas (dato público aprox.).","Es el precedente directo de Ortografía 10. Su foso no es la app sino el certificado reconocido por empresas y escuelas. Aguanta 10 años mientras escribir bien siga puntuando en selección.","7 6 9 9 3 9 8 7","El traslado ya lo estás haciendo: el salto que falta es un «Certificado Ortografía 10» con baremo, que empresas y academias pidan."),
("Mercadona","https://www.mercadona.es",R,"España",0,"estable","Supermercados con marca propia y obsesión por el «jefe» (cliente).","Líder de la distribución en España (dato público).","Referente de cómo ganar con algo que no cambia (comer barato y bien). Nada que copiar a tu escala, mucho que aprender en operación.","10 3 10 1 0 0 6 9",None),
("Inditex (Zara)","https://www.inditex.com",R,"España",0,"estable","Moda rápida con cadena de suministro integrada.","Uno de los mayores grupos de moda del mundo.","Su foso es la logística y la escala. Lección: velocidad de reposición como ventaja.","10 3 7 1 0 0 8 6",None),
("Amazon","https://www.amazon.es",R,"Global",0,"crece","Comercio online, logística y nube.","Referente mundial; lo conoces por dentro.","El ejemplo del test de Bezos: precios bajos, entrega rápida y surtido no van a cambiar.","10 1 10 1 0 4 10 9",None),
("Mailchimp","https://mailchimp.com",R,"EE. UU.",0,"estable","Email marketing que creció sin inversores y se vendió por unos 12.000 M$ (2021).","Bootstrapped durante 20 años (dato público).","Lección de autoservicio y freemium paciente. Hoy el email marketing está saturado.","4 1 7 9 0 0 10 6",None),
("37signals (Basecamp)","https://basecamp.com",R,"EE. UU.",0,"estable","Software de gestión de proyectos rentable con equipo pequeño y sin inversores.","Rentable durante más de 20 años.","Lección: empresa pequeña, calmada y rentable. Buena referencia de estilo para ti.","3 1 7 9 0 0 9 6",None),
("Canva","https://www.canva.com",R,"Global",0,"crece","Diseño fácil para no diseñadores.","Más de 200 M de usuarios activos (dato público aprox.).","Ganó democratizando una herramienta. La IA es palanca para ellos, no amenaza.","6 2 7 9 0 0 10 6",None),
("Airbnb","https://www.airbnb.es",R,"Global",0,"estable","Marketplace de alojamiento entre particulares.","Referente mundial.","Efecto red. En España choca con la regulación de pisos turísticos.","9 2 6 6 0 0 10 7",None),
("Booking.com","https://www.booking.com",R,"Europa",0,"estable","Reservas de hotel con comisión.","Referente mundial.","La IA conversacional puede cambiar cómo se busca hotel; su foso son los acuerdos con hoteles.","8 2 7 9 0 0 10 7",None),
("Shopify","https://www.shopify.com",R,"Global",0,"crece","Plataforma para montar tiendas online.","Millones de comercios.","Lección: vender palas en la fiebre del oro.","7 3 8 9 0 0 10 7",None),
("Stripe","https://stripe.com",R,"Global",0,"crece","Pagos online para desarrolladores.","Referente mundial.","Foso regulatorio y de confianza.","10 3 9 9 0 0 9 8",None),
("Kumon","https://www.kumon.es",E,"Global",30000,"estable","Método japonés de refuerzo de mates y lectura por franquicia.","Millones de alumnos en el mundo y centros por toda España (dato público aprox.).","Aguanta porque los padres pagan por la constancia, no por el contenido. La IA amenaza el contenido, no el hábito vigilado.","7 4 9 3 6 3 4 8",None),
("Babbel","https://www.babbel.com",E,"Europa",0,"cae","App de idiomas por suscripción.","Millones de suscriptores (dato público aprox.).","Presión fuerte de la IA conversacional gratuita.","3 1 5 9 0 0 10 5",None),
("Kahoot!","https://kahoot.com",E,"Europa",0,"estable","Concursos en clase desde el móvil.","Cientos de millones de jugadores (dato público aprox.).","Viralidad en el aula como canal; muy copiado.","4 2 6 9 0 0 9 4",None),
("Chegg","https://www.chegg.com",E,"EE. UU.",0,"cae","Respuestas a deberes y tutoría para universitarios.","Pérdida fuerte de suscriptores desde la llegada de ChatGPT (dato público).","El caso más claro de negocio educativo arrasado por la IA. Aviso para cualquier «respuestas de deberes».","0 1 2 9 0 0 10 5",None),
("Wuolah","https://www.wuolah.com",E,"España",0,"crece","Plataforma de apuntes universitarios financiada con publicidad (Sevilla).","Millones de estudiantes en España (dato público aprox.).","Su foso es el contenido subido por alumnos de cada asignatura concreta. Lección de crecimiento viral en facultades.","6 5 7 8 0 2 9 6",None),
("Lingokids","https://lingokids.com",E,"España",0,"crece","App de inglés para niños pequeños (Madrid).","Decenas de millones de familias (dato público aprox.).","Marca y contenido infantil curado: difícil de igualar con IA genérica.","6 3 8 9 0 2 10 6",None),
("Genially","https://genially.com",S,"España",0,"crece","Creación de contenidos interactivos, muy usada por profesores (Córdoba).","Decenas de millones de usuarios (dato público aprox.).","Fuerte entre docentes; la IA puede commoditizar parte.","4 3 6 9 0 1 10 5",None),
("Domestika","https://www.domestika.org",E,"España",0,"estable","Cursos online creativos.","Millones de alumnos (dato público aprox.).","La IA presiona los cursos grabados; aguantan los de autor.","4 2 6 9 0 0 10 4",None),
("Civitatis","https://www.civitatis.com",O,"España",0,"crece","Marketplace de visitas guiadas y excursiones en español (Madrid).","Crecimiento rentable con poca financiación (dato público aprox.).","Foso: oferta de guías en cientos de destinos y SEO en español.","8 4 8 9 0 0 10 6",None),
("Taxdown","https://taxdown.es",S,"España",0,"crece","App para hacer la declaración de la renta con asesor.","Cientos de miles de declaraciones (dato público aprox.).","Dolor anual garantizado (Bezos alto). Foso: confianza y garantía ante Hacienda.","6 5 9 9 0 0 9 8",None),
("Factorial","https://factorialhr.es",S,"España",0,"crece","Software de RR. HH. para pymes (Barcelona).","Unicornio español (dato público).","Venta muy asistida; referencia de SaaS español.","5 3 7 6 0 0 5 7",None),
("Holded","https://www.holded.com",S,"España",0,"estable","Software de facturación y contabilidad para pymes.","Comprado por Visma (dato público).","La normativa (Verifactu) es su foso.","7 3 8 8 0 0 8 8",None),
("Typeform","https://www.typeform.com",S,"España",0,"cae","Formularios conversacionales (Barcelona).","Referente, ahora con competidores baratos como Tally.","Software fácilmente clonable; presión de precio.","2 1 6 9 0 0 10 5",None),
("Glovo","https://glovoapp.com",L,"España",0,"estable","Reparto a domicilio por app.","Comprada por Delivery Hero (dato público).","Márgenes estrechos y regulación laboral (ley rider).","8 2 7 2 0 3 9 7",None),
("Wallapop","https://es.wallapop.com",R,"España",0,"crece","Compraventa de segunda mano entre particulares.","Uno de los marketplaces más usados de España.","Efecto red y tendencia a la segunda mano.","9 3 8 9 0 0 10 6",None),
("Idealista","https://www.idealista.com",R,"España",0,"estable","Portal inmobiliario líder.","Vendido a fondos por miles de millones (dato público).","Efecto red de anuncios: casi inexpugnable.","10 3 9 9 0 0 9 8",None),
("Fever","https://feverup.com",O,"España",0,"crece","Descubrimiento de planes y eventos propios (Candlelight).","Presencia en cientos de ciudades (dato público aprox.).","Crea experiencias replicables en muchas ciudades: buena idea para copiar a pequeña escala.","7 4 7 8 0 0 10 5",None),
("Paack","https://paack.co",L,"España",0,"estable","Última milla para e-commerce (Barcelona).","Operador relevante en España.","Sector que conoces; margen muy estrecho.","7 3 6 2 0 8 3 7",None),
("Goiko","https://www.goiko.com",CO,"España",0,"crece","Hamburgueserías de marca muy reconocible.","Más de cien locales (dato público aprox.).","Restauración con marca; muy intensiva en operación.","9 2 9 2 0 0 6 6",None),
("Mr. Wonderful","https://www.mrwonderfulshop.es",M,"España",0,"cae","Regalos y papelería con mensajes positivos.","Gran éxito en 2012-2018.","Ejemplo de moda que se agota: poco Bezos.","5 2 3 8 0 0 9 3",None),
("Hawkers","https://www.hawkersco.com",M,"España",0,"cae","Gafas de sol vendidas con marketing en redes.","Crecimiento explosivo y luego reestructuración (dato público).","Depender de anuncios en redes no es foso.","3 1 4 8 0 0 10 4",None),
("Mathnasium","https://www.mathnasium.com",E,"EE. UU.",80000,"estable","Centros de refuerzo de matemáticas por franquicia.","Más de 1.000 centros en EE. UU. y otros países (dato público aprox.).","El padre paga por un sitio físico con método y seguimiento.","7 5 8 4 2 5 4 8","En España apenas existe como marca: un centro de mates con método propio + app Mates10 en Murcia."),
("Princeton Review / Kaplan","https://www.princetonreview.com",E,"EE. UU.",0,"estable","Preparación de exámenes de acceso (SAT, GMAT…).","Referentes históricos.","Los exámenes de acceso son Bezos puro, pero la IA abarata la práctica.","5 4 9 9 0 0 9 9","Equivalente español: preparación de la PAU por comunidad (ver propuesta del simulador)."),
# ---------- Región de Murcia ----------
("ElPozo Alimentación","https://www.elpozo.com",AG,"Murcia",0,"estable","Cárnicas de Alhama de Murcia (Grupo Fuertes).","Una de las mayores empresas de la región.","Referente industrial murciano; nada replicable a tu escala.","9 3 9 1 0 0 2 7",None),
("Hero España","https://www.hero.es",AG,"Murcia",0,"estable","Mermeladas y alimentación infantil, fábrica en Alcantarilla.","Marca líder en sus categorías.","Alimentación con marca: estable.","8 3 9 1 0 0 3 6",None),
("Estrella de Levante","https://www.estrelladelevante.es",CO,"Murcia",0,"estable","Cerveza murciana, fábrica en Espinardo (grupo Damm).","Marca muy ligada a la identidad local.","Lección: marca local con orgullo de región.","9 3 9 1 0 0 4 5",None),
("Primafrío","https://www.primafrio.com",L,"Murcia",0,"crece","Transporte frigorífico internacional desde Alhama de Murcia.","Una de las mayores flotas frigoríficas de Europa (dato público aprox.).","Crece con la exportación hortofrutícola de la región.","8 3 9 1 0 3 2 8",None),
("Hefame","https://www.hefame.es",L,"Murcia",0,"estable","Cooperativa de distribución farmacéutica (Santomera).","Gran distribuidora del sureste.","Estable y regulado.","9 4 9 1 0 0 3 8",None),
("J. García Carrión (Don Simón)","https://www.garciacarrion.com",AG,"Murcia",0,"estable","Zumos y vinos, origen en Jumilla.","Uno de los mayores grupos de bebidas de Europa (dato público aprox.).","Escala industrial; lección de marca blanca y propia.","9 3 9 1 0 0 3 6",None),
("Odilo","https://www.odilo.es",E,"Murcia",0,"crece","Plataforma de bibliotecas digitales y aprendizaje, nacida en Cartagena.","Clientes institucionales en decenas de países (dato público aprox.).","Prueba de que desde la región se puede hacer edtech B2B global. Venta muy asistida.","6 5 7 5 0 2 3 6",None),
("UCAM","https://www.ucam.edu",E,"Murcia",0,"crece","Universidad privada en Murcia con fuerte apuesta por deporte y online.","Decenas de miles de alumnos (dato público aprox.).","La educación con título oficial es Bezos puro. Inspiración: alianzas con universidades privadas para cursos con crédito.","10 4 9 1 0 2 4 8",None),
("Grupo Orenes","https://www.orenes.es",O,"Murcia",0,"estable","Juego (salones, apuestas) y hostelería.","Grupo grande de la región.","Sector regulado y con riesgo reputacional.","8 3 7 2 0 0 6 5",None),
("Polaris World (resorts de golf)","",I,"Murcia",0,"cae","Resorts residenciales de golf para extranjeros, quebró tras la crisis de 2008.","Caso conocido del boom y la burbuja inmobiliaria en la región.","Lección: el negocio dependía del crédito y la especulación, no de una necesidad estable.","8 3 2 3 0 0 4 3",None),
("Agroexportación hortofrutícola","",AG,"Murcia",0,"estable","Lechuga, brócoli, limón y fruta de hueso para Europa.","La «huerta de Europa»: sector clave de la región.","Estable pero dependiente del agua (trasvase) y del clima.","9 4 7 3 0 1 2 7",None),
("Bodega en Jumilla/Yecla/Bullas","",AG,"Murcia",0,"estable","Vino de Monastrell con denominación de origen.","Tres D. O. en la región.","Bonito pero intensivo en capital y en ventas.","8 2 9 4 0 0 4 4",None),
("Gestoría para residentes extranjeros (Costa Cálida)","",SL,"Murcia",5000,"crece","Trámites, impuestos y NIE para británicos y nórdicos en Mazarrón, Camposol, San Javier…","Gran colonia de residentes extranjeros en la costa murciana.","Dolor estable (burocracia española) y tu inglés es ventaja. Requiere atención en horario laboral, salvo con un gestor contratado.","7 5 9 3 9 6 4 9",None),
("Mantenimiento de casas y piscinas para extranjeros","",SL,"Murcia",15000,"estable","Cuidado de viviendas de segunda residencia mientras los dueños no están.","Muy común en urbanizaciones de la costa.","Recurrente y físico; necesita un operario de confianza.","9 4 9 5 8 4 5 7",None),
("Escuelas de vela y kite en el Mar Menor","",O,"Murcia",40000,"estable","Cursos y alquiler de material náutico.","Mar Menor y Cabo de Palos: destino náutico.","Estacional y afectado por la crisis ambiental del Mar Menor.","9 4 6 4 5 0 6 4",None),
("Academias de oposiciones en Murcia","",E,"Murcia",30000,"estable","Preparación presencial de oposiciones autonómicas y docentes.","Muchas academias en Murcia capital.","Estable; la IA y las plataformas online presionan precios.","6 3 9 3 6 3 3 9",None),
("Turismo de cruceros en Cartagena","",O,"Murcia",5000,"crece","Excursiones cortas para pasajeros de cruceros.","Cartagena recibe cientos de escalas al año (dato público aprox.).","Se vende por plataformas (Civitatis/GetYourGuide); necesita guías.","8 5 7 5 9 0 9 4",None),
# ---------- Tennessee ----------
("Dollar General","https://www.dollargeneral.com",R,"Tennessee",0,"estable","Tiendas pequeñas de bajo precio en pueblos (Goodlettsville, TN).","Más de 20.000 tiendas en EE. UU. (dato público aprox.).","Bezos puro: precio bajo cerca de casa en zonas rurales.","9 4 9 1 0 0 8 7","En la España vaciada hay pueblos sin tienda: tiendas de proximidad desatendidas en pueblos de la Región."),
("Tractor Supply","https://www.tractorsupply.com",R,"Tennessee",0,"crece","Tiendas para el estilo de vida rural: animales, campo, herramientas (Brentwood, TN).","Más de 2.000 tiendas (dato público aprox.).","El nicho «vida rural de fin de semana» crece con el teletrabajo.","9 5 9 2 0 0 7 6","Tienda/online de suministros para huertos y animales de las casas de campo murcianas."),
("Cracker Barrel","https://www.crackerbarrel.com",CO,"Tennessee",0,"cae","Restaurante de comida casera con tienda de regalos (Lebanon, TN).","Cadena de más de 600 locales (dato público aprox.).","En declive por clientela envejecida.","9 3 6 1 0 0 5 4",None),
("FedEx","https://www.fedex.com",L,"Tennessee",0,"estable","Mensajería urgente con hub en Memphis.","Referente mundial.","Lección de logística en red.","10 3 9 1 0 5 7 8",None),
("AutoZone","https://www.autozone.com",R,"Tennessee",0,"estable","Recambios de coche para el que se lo arregla él mismo (Memphis).","Más de 6.000 tiendas (dato público aprox.).","Estable mientras haya coches de combustión viejos.","9 4 8 2 0 0 7 7",None),
("HCA Healthcare","https://hcahealthcare.com",SA,"Tennessee",0,"crece","Mayor grupo hospitalario privado de EE. UU. (Nashville).","Cientos de hospitales.","Salud: Bezos máximo. Nashville es la capital sanitaria de EE. UU.","10 4 10 1 0 0 3 10",None),
("Asurion","https://www.asurion.com",SL,"Tennessee",0,"crece","Seguro y reparación de móviles y electrodomésticos (Nashville).","Cientos de millones de clientes vía operadoras (dato público aprox.).","Vende vía operadoras: canal B2B2C muy fuerte.","8 4 8 7 0 1 9 7","Reparación de móviles a domicilio con suscripción en Murcia."),
("Ramsey Solutions (Dave Ramsey)","https://www.ramseysolutions.com",E,"Tennessee",0,"estable","Educación financiera personal: salir de deudas (Franklin, TN).","Millones de oyentes y cursos en iglesias y escuelas (dato público aprox.).","Educación financiera: dolor estable. Muy ligado a la persona del fundador.","6 5 9 4 0 1 8 8","Curso/app de finanzas personales para familias y adolescentes en español, sin cara (marca), vía colegios."),
("Pilot Flying J","https://pilotflyingj.com",F,"Tennessee",0,"estable","Áreas de servicio para camioneros (Knoxville).","Cientos de áreas en EE. UU.","Necesidad estable del transporte por carretera.","9 4 8 3 0 4 8 7","Áreas de descanso seguras para camioneros en el corredor mediterráneo (Murcia es nudo de transporte frigorífico)."),
("Hattie B's (pollo picante de Nashville)","https://hattieb.com",CO,"Tennessee",0,"crece","Pollo frito picante, plato icónico de Nashville.","Colas diarias y expansión a varios estados.","Un plato local convertido en marca exportable.","8 4 7 2 3 0 6 5","Food truck o local de «Nashville hot chicken» en Murcia: concepto casi inexistente en España."),
("MoonPie (Chattanooga Bakery)","https://www.moonpie.com",CO,"Tennessee",0,"estable","Galleta con malvavisco centenaria (Chattanooga).","Más de 100 años vendiéndose (efecto Lindy).","Lindy puro: producto sencillo que dura un siglo.","8 3 10 3 0 0 6 4",None),
("Jack Daniel's (Lynchburg)","https://www.jackdaniels.com",CO,"Tennessee",0,"estable","Destilería de whiskey con turismo de visita.","Una de las marcas de licor más vendidas del mundo.","La visita a la fábrica es negocio en sí.","10 3 10 2 0 0 6 4","Turismo de bodega/almazara en Jumilla con experiencia y tienda."),
("Fiestas de despedida en Nashville","https://www.visitmusiccity.com",O,"Tennessee",30000,"crece","Industria de despedidas de soltera: pedal taverns, tractores-fiesta, honky tonks.","Nashville es la capital de las despedidas de EE. UU.","Experiencia grupal con alta disposición a pagar.","8 4 7 6 6 0 8 5","Despedidas «todo organizado» en Cartagena/La Manga con barco, bici-bar y paquete reservable online."),
("Gibson Guitars (Nashville)","https://www.gibson.com",R,"Tennessee",0,"estable","Guitarras icónicas; quebró en 2018 y se recuperó.","Marca centenaria.","Lección: marca fuerte sobrevive a una mala gestión.","9 4 9 1 0 0 6 4",None),
("SERVPRO","https://www.servpro.com",SL,"Tennessee",60000,"crece","Limpieza y restauración tras inundaciones e incendios, franquicia (Gallatin, TN).","Más de 2.000 franquicias (dato público aprox.).","Lo paga la aseguradora: dolor urgente con presupuesto.","9 6 9 5 4 2 4 10","Empresa de secado y restauración tras inundaciones (DANA) trabajando con aseguradoras en el sureste."),
# ---------- EE. UU. trasladables a España ----------
("Lavado exprés con suscripción (Mister Car Wash)","https://mistercarwash.com",F,"EE. UU.",400000,"crece","Túneles de lavado rápidos con tarifa plana mensual.","Más de 400 locales y millones de socios (dato público aprox.).","Suscripción + automatización: modelo muy rentable en EE. UU.","9 6 9 8 0 0 9 5","En España el lavado por suscripción apenas existe: probar tarifa plana en un autolavado existente."),
("Golf simulador indoor (X-Golf, Five Iron)","https://fiveirongolf.com",O,"EE. UU.",70000,"crece","Locales con simuladores de golf, bar y clases.","Cadenas en expansión en EE. UU.","El golf indoor crece mucho; Murcia tiene clientes de golf extranjeros.","9 7 7 7 3 2 8 4","Local con 3-4 simuladores en Murcia/costa, reservas online y acceso con código."),
("Pickleball (Chicken N Pickle)","https://chickennpickle.com",SA,"EE. UU.",80000,"crece","El deporte que más crece en EE. UU. con locales de pistas + restauración.","Millones de jugadores en EE. UU. (dato público aprox.).","En España puede ser el «nuevo pádel» para mayores y extranjeros.","8 8 6 6 2 2 7 4","Adaptar pistas de pádel o tenis infrautilizadas a pickleball en la costa (público británico y nórdico)."),
("Crumbl Cookies","https://crumblcookies.com",CO,"EE. UU.",150000,"cae","Galletas gigantes con sabores que rotan cada semana.","Explosión 2020-2023 y luego caída de ventas por tienda (dato público aprox.).","Modelo viral en TikTok que se agota: lección sobre modas.","6 3 4 3 0 0 7 3",None),
("Swig (dirty soda)","https://swigdrinks.com",CO,"EE. UU.",100000,"crece","Refrescos personalizados en drive-thru.","Cientos de locales en expansión (dato público aprox.).","Tendencia de bebida personalizable.","7 6 5 3 1 0 8 3",None),
("1-800-GOT-JUNK (retirada de trastos)","https://www.1800gotjunk.com",SL,"EE. UU.",40000,"crece","Retirada de muebles y trastos a domicilio con reserva online.","Franquicia con cientos de camiones (dato público aprox.).","Necesidad estable (mudanzas, herencias) y poca marca en España.","9 6 9 5 5 1 8 7","Servicio de vaciado de pisos y retirada de trastos en Murcia con presupuesto por foto vía web."),
("Control de mosquitos por suscripción (Mosquito Joe)","https://www.mosquitojoe.com",SL,"EE. UU.",30000,"crece","Tratamientos periódicos de jardín contra mosquitos.","Franquicia en cientos de zonas.","El mosquito tigre avanza en España: dolor creciente.","9 8 8 6 7 1 7 7","Suscripción antimosquitos para chalets y urbanizaciones de la Región."),
("Dogtopia / guardería canina","https://www.dogtopia.com",MA,"EE. UU.",80000,"crece","Guardería de perros de día con webcams.","Cientos de centros (dato público aprox.).","Más perros que niños en muchas ciudades españolas.","9 6 9 5 3 1 7 7","Guardería canina de día en Murcia con cámara en la app para el dueño."),
("Recogida de excrementos de perro (DoodyCalls)","https://www.doodycalls.com",MA,"EE. UU.",5000,"estable","Limpieza semanal de jardines con perros por suscripción.","Varios negocios de este tipo en EE. UU.","Raro, recurrente y sin competencia en España.","9 9 8 6 10 0 8 4","Suscripción de limpieza de jardines para chalets con perros en la costa."),
("Autolavado de perros (self-serve dog wash)","",MA,"EE. UU.",20000,"crece","Máquina o estación de lavado de perros autoservicio.","Muy extendido en gasolineras de EE. UU. y Australia.","Desatendido, barato y poco visto en Murcia.","9 8 8 9 8 1 9 4","Instalar estaciones de lavado canino en gasolineras o lavaderos de Murcia."),
("Home Instead (cuidado de mayores)","https://www.homeinstead.com",SA,"EE. UU.",50000,"crece","Cuidadores a domicilio para personas mayores, por franquicia.","Más de 1.000 oficinas (dato público aprox.).","El envejecimiento es la tendencia más segura de los próximos 10 años.","10 5 10 3 5 2 3 10","Agencia de cuidadores con app para que los hijos vean el seguimiento (Bezos máximo)."),
("Goldfish Swim School","https://www.goldfishswimschool.com",SA,"EE. UU.",200000,"crece","Escuela de natación infantil en piscina climatizada propia.","Más de 100 escuelas (dato público aprox.).","Seguridad acuática: los padres pagan siempre.","10 6 10 4 0 1 7 8",None),
("Code Ninjas","https://www.codeninjas.com",E,"EE. UU.",80000,"estable","Centros de programación para niños por franquicia.","Cientos de centros (dato público aprox.).","La programación infantil pierde sentido frente a la IA; mejor robótica/IA.","5 4 4 4 2 3 5 4",None),
("Orangetheory / boutique fitness","https://www.orangetheory.com",SA,"EE. UU.",200000,"estable","Clases dirigidas de alta intensidad con pulsómetro.","Más de 1.000 estudios (dato público aprox.).","En España ya hay muchas; mercado saturado en ciudades.","9 3 7 3 0 0 7 5",None),
("Club Pilates / pilates reformer","https://www.clubpilates.com",SA,"EE. UU.",100000,"crece","Estudio de pilates con máquinas reformer.","Cientos de estudios (dato público aprox.).","Moda fuerte ahora en España; riesgo de saturación.","9 3 6 4 2 0 7 5",None),
("IV drips / med spa","",SA,"EE. UU.",80000,"crece","Clínicas de bienestar: sueros, láser, estética.","Sector en auge en EE. UU.","Regulación sanitaria en España (necesita médico).","8 5 5 3 2 0 6 5",None),
("Lavandería con recogida (wash & fold)","",SL,"EE. UU.",30000,"crece","Recogen la ropa, la lavan, doblan y devuelven en 24 h.","Muy común en ciudades de EE. UU.","Une lavandería física con app: menos competencia que el autoservicio.","9 6 9 6 6 1 9 6","Lavandería autoservicio en Murcia + servicio de recogida para pisos de estudiantes y Airbnb."),
("Fiestas infantiles con hinchables (bounce house rental)","",O,"EE. UU.",10000,"estable","Alquiler de castillos hinchables para cumpleaños con reserva online.","Miles de pequeños negocios en EE. UU.","Necesidad estable; reserva online y un ayudante los fines de semana.","9 4 9 6 9 0 8 4","Alquiler de hinchables y mesas para comuniones y cumpleaños en la Región con web de reservas."),
("Escape room","",O,"EE. UU.",30000,"cae","Juego de escape en local físico.","Boom 2015-2019; ahora saturado en España.","Océano rojo en España.","8 2 5 6 6 0 8 3",None),
("Lanzamiento de hachas (axe throwing)","",O,"EE. UU.",30000,"estable","Local de lanzamiento de hachas con bar.","Cadenas en EE. UU.","Moda de ocio de grupos; poca presencia en España.","9 7 5 5 6 0 8 3","Local de ocio para despedidas y empresas en Murcia."),
("Rutas de cajeros/vending (ATM route)","",F,"EE. UU.",20000,"estable","Comprar máquinas y colocarlas en locales a cambio de comisión.","Negocio de bolsillo típico en EE. UU.","El efectivo cae en España; el vending de productos aguanta mejor.","8 6 4 8 8 0 10 3",None),
("Notaría móvil y apostillas","",SL,"EE. UU.",2000,"estable","Notarios que van a domicilio y gestionan apostillas.","Muy común en EE. UU.","En España el notario está regulado; sí cabe la gestión de apostillas y traducciones juradas online.","7 6 8 6 10 3 8 7","Gestión online de apostillas y traducciones juradas para residentes extranjeros."),
("H&R Block (declaraciones)","https://www.hrblock.com",SL,"EE. UU.",0,"estable","Preparación de impuestos en locales y online.","Millones de declaraciones al año.","Dolor anual garantizado.","7 4 10 6 0 0 7 9","Equivalente español: Taxdown; nicho libre en la declaración de residentes extranjeros."),
("Gestión de alquiler para inversores remotos","",I,"EE. UU.",5000,"estable","Empresa que gestiona pisos de alquiler para dueños que viven lejos.","Sector enorme en EE. UU.","Recurrente y estable.","8 5 9 5 9 3 4 7","Gestión de alquiler para propietarios británicos y nórdicos en la Costa Cálida."),
("Storage para caravanas y barcos","",F,"EE. UU.",60000,"crece","Parcelas vigiladas para guardar caravanas, barcos y remolques.","Muy común en EE. UU.","Variante de trasteros con menos obra: solo terreno vallado.","10 7 9 10 4 1 9 6","Parking vigilado de autocaravanas y barcos cerca de La Manga/Mar Menor."),
("Sylvan Learning","https://www.sylvanlearning.com",E,"EE. UU.",80000,"estable","Centros de refuerzo escolar con evaluación inicial.","Más de 700 centros (dato público aprox.).","Refuerzo escolar: estable, presión de la IA.","6 4 8 4 2 4 4 8",None),
("Pressure washing (limpieza a presión)","",SL,"EE. UU.",5000,"estable","Limpieza de fachadas, terrazas y placas solares.","Negocio de entrada típico en EE. UU.","En Murcia, la limpieza de placas solares tiene demanda creciente.","9 5 8 5 10 0 7 5","Limpieza de placas solares por suscripción en naves y chalets de la Región."),
# ---------- Más España ----------
("Autoescuela online + prácticas","https://www.carnetonline.es",E,"España",30000,"crece","Teórico online y prácticas con profesores asociados.","Varias startups españolas.","Necesidad estable; regulación de autoescuelas.","7 5 8 6 6 1 7 8",None),
("Academia online de inglés para adultos (ABA English)","https://www.abaenglish.com",E,"España",0,"cae","Curso de inglés online con vídeos.","Millones de usuarios (dato público aprox.).","Cursos grabados de inglés: muy presionados por la IA.","2 1 5 9 0 0 10 5",None),
("Cursos de oposiciones docentes (Magister, CEN)","",E,"España",0,"estable","Preparación de oposiciones de maestro y profesor.","Decenas de miles de opositores docentes al año.","Estable, conecta con la ortografía (las faltas penalizan).","6 4 9 6 0 5 6 9",None),
("Tiendanimal","https://www.tiendanimal.es",MA,"España",0,"crece","E-commerce de productos para mascotas.","Comprado por Kiwoko (dato público).","Recurrencia (pienso) y mercado creciente.","6 3 9 9 0 0 10 6",None),
("Clínica veterinaria low cost","",MA,"España",80000,"crece","Veterinaria con precios cerrados y planes de salud.","Cadenas en expansión.","Necesita veterinario; plan de salud por suscripción.","9 5 9 3 2 0 5 8",None),
("Salón de uñas con reserva online","",SA,"España",20000,"estable","Manicura con reserva por app.","Muy extendido.","Océano rojo en ciudades.","9 2 8 4 7 0 7 4",None),
("Franquicia de comida asiática para llevar","",CO,"España",120000,"estable","Sushi/poke para llevar en locales pequeños.","Muchas franquicias.","Saturado.","9 2 6 3 0 0 7 4",None),
("Gimnasio 24 h low cost","",SA,"España",250000,"estable","Gimnasio sin personal con acceso por app.","Cadenas en expansión (Basic-Fit, etc.).","Desatendido pero mucho capital; competencia de grandes cadenas.","9 3 9 8 0 0 9 5",None),
("Taller de reparación de móviles","",SL,"España",15000,"estable","Reparación de pantallas y baterías.","Muy extendido.","El derecho a reparar ayuda; océano rojo.","8 2 8 3 8 0 6 6",None),
("Marketplace de alquiler de material (herramientas)","",S,"España",10000,"estable","Alquiler entre particulares de herramientas y equipos.","Intentos en varios países.","Necesita masa crítica (efecto red): no encaja con tus criterios.","6 7 6 8 9 0 9 3",None),
]

out = []
for nom, (cat, reg) in CAT_EXISTENTES.items():
    out.append(f"update radar_items set categoria={lit(cat)}, region={lit(reg)} where nombre={lit(nom)};")
for nom, cat in CAT_PROP.items():
    out.append(f"update radar_items set categoria={lit(cat)}, region='Murcia' where nombre={lit(nom)};")
cols = "tipo,nombre,url,resumen,categoria,region,sector,pais,inversion_eur,traccion,tendencia,prediccion,traslado,puntos,notas,etiquetas,fuente,origen"
upd = ",".join(f"{c}=excluded.{c}" for c in cols.split(",") if c != "nombre")
seen = set()
for (nom, url, cat, reg, inv, tend, res, trac, pred, pts, tras) in N:
    assert nom not in seen, nom; seen.add(nom)
    p = [int(x) for x in pts.split()]; assert len(p) == 8 and all(0 <= x <= 10 for x in p), nom
    assert tend in ("crece", "estable", "cae"), nom
    tags = [reg.lower()] + (["trasladable"] if tras else [])
    vals = ["'existente'", lit(nom), lit(url or None), lit(res), lit(cat), lit(reg), lit(cat.split(" ", 1)[1]), lit(reg),
            "null" if not inv else lit(inv), lit(trac), lit(tend), lit(pred), lit(tras), js(dict(zip(K, p))), "'{}'::jsonb", arr(tags),
            "'Análisis de Claude (dic 2026)'", "'inicial'"]
    out.append(f"insert into radar_items ({cols}) values ({','.join(vals)}) on conflict (nombre) do update set {upd};")
out.append("insert into radar_rutinas (resumen,nuevos,fuentes) values ('Segunda tanda: categorías y región para todo, %d negocios más (referentes, España, Murcia, Tennessee y EE. UU. trasladables).',%d,array['análisis de Claude']);" % (len(N), len(N)))
print("\n".join(out))
