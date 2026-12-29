// Planes de negocio del Radar. Cada plan es un objeto con:
//   id, emoji, titulo, resumen, fecha, veredicto,
//   html()  -> devuelve el HTML del plan (se pinta dentro de <main id="view">)
//   mount(root) -> opcional, engancha sliders/gráficos interactivos
// Para añadir un plan nuevo: añade otro objeto al array (el más reciente arriba).
(function () {
  const f0 = (n) => Math.round(n).toLocaleString("es-ES", { useGrouping: "always" });
  const f1 = (n) => n.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const f2 = (n) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sign = (n, f = f0) => (n < 0 ? "−" : "") + f(Math.abs(n));

  // ---------------------------------------------------------------
  // Modelo económico (España, Región de Murcia, cifras de 2026)
  // ---------------------------------------------------------------
  const M = {
    precio: 19, // €/h que paga el cliente, sin IVA
    salario: 9.85, // € brutos por hora de jornada (SMI 2026: 17.094 €/año ÷ 1.735 h)
    ss: 0.33, // Seguridad Social a cargo de la empresa (30,65 % + accidentes ≈ 2 %)
    absent: 0.05, // sustituciones por bajas y permisos
    otros: 0.4, // km, prevención, uniforme, formación, por hora pagada
    ocup: 85, // % de horas pagadas que se facturan
    horas: 2500, // horas facturadas al mes
    fijos: 5000, // estructura al mes
  };
  // Coste de una hora PAGADA a la cuidadora
  const costeHoraPagada = (p) => p.salario * (1 + p.ss) * (1 + p.absent) + p.otros;
  // Coste de una hora FACTURADA con una ocupación dada
  const costeHoraFact = (p, ocup = p.ocup) => costeHoraPagada(p) / (ocup / 100);
  const resultado = (p, ocup = p.ocup, horas = p.horas, precio = p.precio) =>
    horas * (precio - costeHoraFact(p, ocup)) - p.fijos;

  // ---------------------------------------------------------------
  // Gráficos SVG sencillos
  // ---------------------------------------------------------------
  const COL = { sal: "#7aa2ff", ss: "#b79cff", otros: "#8e98b8", vacio: "#f2b84b", margen: "#5ad1b4", perd: "#ef6b6b" };

  // Barras apiladas: a dónde va cada euro del cliente según la ocupación
  function chartReparto(p) {
    const ocs = [100, 90, 80, 70, 60];
    const W = 360, rowH = 36, left = 46, right = 62, top = 6;
    const maxV = Math.max(p.precio, costeHoraFact(p, 60)) * 1.02;
    const x = (v) => (v / maxV) * (W - left - right);
    let rows = "";
    ocs.forEach((oc, i) => {
      const y = top + i * rowH;
      const sal = p.salario, ss = p.salario * p.ss, ot = costeHoraPagada(p) - sal - ss;
      const vacio = costeHoraFact(p, oc) - costeHoraPagada(p);
      const margen = p.precio - costeHoraFact(p, oc);
      let cx = left; const seg = (v, c) => { const w = x(v); const r = `<rect x="${cx.toFixed(1)}" y="${y}" width="${Math.max(w, 0).toFixed(1)}" height="22" fill="${c}"/>`; cx += w; return r; };
      rows += `<text x="${left - 6}" y="${y + 16}" text-anchor="end" fill="#e8ecf8" font-size="13" font-weight="600">${oc} %</text>`;
      rows += seg(sal, COL.sal) + seg(ss, COL.ss) + seg(ot, COL.otros) + seg(vacio, COL.vacio);
      if (margen >= 0) rows += seg(margen, COL.margen);
      rows += `<text x="${(cx + 5).toFixed(1)}" y="${y + 16}" fill="${margen >= 0 ? COL.margen : COL.perd}" font-size="13" font-weight="700">${sign(margen, f2)} €</text>`;
    });
    const px = left + x(p.precio);
    const H = top + ocs.length * rowH + 20;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Reparto del precio por hora según la ocupación" style="width:100%;height:auto">
      ${rows}
      <line x1="${px}" x2="${px}" y1="0" y2="${H - 18}" stroke="#e8ecf8" stroke-dasharray="4 4"/>
      <text x="${px}" y="${H - 4}" text-anchor="middle" fill="#e8ecf8" font-size="12">precio ${f2(p.precio)} €</text>
    </svg>
    <div class="lg"><span><i style="background:${COL.sal}"></i>Sueldo bruto</span><span><i style="background:${COL.ss}"></i>Seguridad Social</span><span><i style="background:${COL.otros}"></i>Bajas, km, prevención</span><span><i style="background:${COL.vacio}"></i>Horas pagadas sin facturar</span><span><i style="background:${COL.margen}"></i>Tu margen bruto</span></div>`;
  }

  // Líneas: resultado mensual según la ocupación, para tres precios
  function chartLineas(p) {
    const W = 360, H = 250, L = 40, R = 10, T = 16, B = 30;
    const precios = [p.precio - 2, p.precio, p.precio + 3];
    const cols = ["#ef6b6b", "#7aa2ff", "#5ad1b4"];
    const ocs = []; for (let o = 55; o <= 100; o += 5) ocs.push(o);
    const vals = precios.map((pr) => ocs.map((o) => resultado(p, o, p.horas, pr)));
    const mn = Math.min(...vals.flat(), 0), mx = Math.max(...vals.flat(), 0);
    const X = (o) => L + ((o - 55) / 45) * (W - L - R);
    const Y = (v) => T + (1 - (v - mn) / (mx - mn)) * (H - T - B);
    let g = "";
    const step = Math.pow(10, Math.floor(Math.log10((mx - mn) / 4))) * ((mx - mn) / 4 / Math.pow(10, Math.floor(Math.log10((mx - mn) / 4))) > 5 ? 5 : (mx - mn) / 4 / Math.pow(10, Math.floor(Math.log10((mx - mn) / 4))) > 2 ? 2.5 : 1);
    for (let v = Math.ceil(mn / step) * step; v <= mx; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v) < 1 ? "#e8ecf8" : "#26304f"}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" fill="#8e98b8" font-size="12">${sign(v / 1000, (n) => f0(n))}k</text>`;
    ocs.filter((o) => o % 10 === 0).forEach((o) => (g += `<text x="${X(o)}" y="${H - 12}" text-anchor="${o === 100 ? "end" : "middle"}" fill="#8e98b8" font-size="12">${o} %</text>`));
    vals.forEach((vs, i) => {
      g += `<polyline fill="none" stroke="${cols[i]}" stroke-width="2.5" points="${vs.map((v, k) => X(ocs[k]).toFixed(1) + "," + Y(v).toFixed(1)).join(" ")}"/>`;
      g += `<text x="${X(57)}" y="${Y(vs[0]) - 9}" text-anchor="start" fill="${cols[i]}" font-size="13" font-weight="700">${f0(precios[i])} €/h</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Resultado mensual según ocupación y precio" style="width:100%;height:auto">${g}</svg>`;
  }

  // Barras horizontales genéricas
  function chartBarras(items, unidad) {
    const W = 360, rowH = 44, right = 76;
    const mx = Math.max(...items.map((i) => i.v));
    const rows = items.map((it, i) => { const y = i * rowH, w = (it.v / mx) * (W - right);
      return `<text x="0" y="${y + 14}" fill="#e8ecf8" font-size="13">${it.l}</text><rect x="0" y="${y + 20}" width="${w.toFixed(1)}" height="16" rx="3" fill="${it.c || COL.sal}"/><text x="${(w + 6).toFixed(1)}" y="${y + 33}" fill="#e8ecf8" font-size="13" font-weight="700">${it.t || f0(it.v)}${unidad}</text>`; }).join("");
    return `<svg viewBox="0 0 ${W} ${items.length * rowH}" style="width:100%;height:auto;margin:8px 0" role="img">${rows}</svg>`;
  }

  function tablaOcupacion(p) {
    const ocs = [60, 70, 80, 85, 90, 100];
    const tr = ocs.map((o) => { const c = costeHoraFact(p, o), m = p.precio - c, r = resultado(p, o);
      return `<tr><td><b>${o}&nbsp;%</b></td><td>${f2(c)}&nbsp;€</td><td class="${m < 0 ? "neg" : "pos"}">${sign(m, f2)}&nbsp;€</td><td class="${m < 0 ? "neg" : "pos"}">${sign((m / p.precio) * 100, f0)}&nbsp;%</td><td class="${r < 0 ? "neg" : "pos"}"><b>${sign(r)}&nbsp;€</b></td></tr>`; }).join("");
    return `<div class="tw"><table class="tight"><thead><tr><th>Ocup.</th><th>Coste por hora</th><th>Margen por hora</th><th>Comisión</th><th>Al mes</th></tr></thead><tbody>${tr}</tbody></table></div>`;
  }

  function tablaAnios(p) {
    const ys = [
      { n: "Año 1", h: 700, oc: 80, fj: 4200, pr: p.precio },
      { n: "Año 2", h: 2400, oc: 86, fj: 5500, pr: p.precio + 0.5 },
      { n: "Año 3", h: 4200, oc: 88, fj: 8500, pr: p.precio + 1 },
    ];
    const tr = ys.map((y) => { const q = { ...p, fijos: y.fj }; const ing = y.h * y.pr * 12; const res = resultado(q, y.oc, y.h, y.pr) * 12;
      return `<tr><td><b>${y.n.replace(" ", "&nbsp;")}</b></td><td>${f0(y.h)}</td><td>${f0(y.h / 52)}</td><td>${f0(y.h / (y.oc / 100) / 108)}</td><td>${y.oc}&nbsp;%</td><td>${f0(ing / 1000)}&nbsp;k€</td><td class="${res < 0 ? "neg" : "pos"}"><b>${sign(res / 1000)}&nbsp;k€</b></td></tr>`; }).join("");
    return `<div class="tw"><table class="tight"><thead><tr><th></th><th>Horas al mes</th><th>Clien-tes</th><th>Cuida-dores</th><th>Ocup.</th><th>Ventas al año</th><th>Resul-tado</th></tr></thead><tbody>${tr}</tbody></table></div>`;
  }

  // ---------------------------------------------------------------
  // PLAN 1 — Agencia de cuidado de mayores
  // ---------------------------------------------------------------
  const cuidado = {
    id: "cuidado-mayores",
    emoji: "🧓",
    titulo: "Agencia de cuidado de mayores a domicilio",
    resumen: "Mayores activos que cuidan a mayores (modelo Seniors Helping Seniors) llevado a la Región de Murcia. Qué cobras, qué pagas, cuánto te queda con el 60, 70 y 80 % de ocupación, contratos, responsabilidad si alguien se cae, equipo, cómo le va al sector y qué hacen las aseguradoras y Cruz Roja.",
    fecha: "2026-12-29",
    veredicto: "Negocio real y con demanda creciente, pero de margen fino: gana quien llena las horas, no quien sube el precio.",
    html() {
      const p = M, chp = costeHoraPagada(p);
      const be = (oc, pr = p.precio) => p.fijos / (pr - costeHoraFact(p, oc));
      return `
<div class="plan">
  <button class="btn small" data-plan="">← Planes de negocio</button>
  <h2 style="font-size:1.35rem;margin-top:12px">🧓 Agencia de cuidado de mayores a domicilio</h2>
  <p class="muted">Plan de negocio · 29 de diciembre de 2026 · España, Región de Murcia · cifras de 2026</p>

  <div class="card">
    <h3 style="margin-top:0">En 30 segundos</h3>
    <ul>
      <li><b>Qué cobras:</b> unos <b>19 € por hora</b> más IVA (20,90 € con el 10 %). En Murcia el rango razonable va de 17 a 22 €.</li>
      <li><b>Qué pagas:</b> la cuidadora cobra <b>${f2(p.salario)} € brutos</b> por hora, que es el salario mínimo. A ti esa hora te cuesta <b>${f2(chp)} €</b> con Seguridad Social, bajas, kilómetros y prevención.</li>
      <li><b>Tu comisión:</b> si todas las horas pagadas se facturan, te quedan <b>${f2(p.precio - chp)} € por hora, un ${f0(((p.precio - chp) / p.precio) * 100)} %</b>. De ahí sale la oficina.</li>
      <li><b>Ocupación:</b> con el <b>80 %</b> te quedan ${f2(p.precio - costeHoraFact(p, 80))} € por hora. Con el <b>70 %</b> pierdes ${f2(Math.abs(p.precio - costeHoraFact(p, 70)))} € por hora y con el <b>60 %</b> pierdes ${f2(Math.abs(p.precio - costeHoraFact(p, 60)))} €. El punto de equilibrio está en el <b>${f0((chp / p.precio) * 100)} %</b> antes de pagar la oficina.</li>
      <li><b>Cómo lo resuelve el sector:</b> nadie contrata a jornada completa. Se hacen contratos a tiempo parcial del tamaño de las horas ya vendidas, y así la ocupación real se mueve entre el 85 y el 92 %.</li>
      <li><b>Beneficio realista:</b> entre el 5 y el 10 % de las ventas. Con 1 millón de euros de ventas (unos 85 clientes), entre 50.000 y 100.000 € al año.</li>
      <li><b>¿Despega?</b> El sector crece un 7 a 10 % al año desde hace once años, pero es un negocio de crecimiento constante y no de despegue. Las agencias locales viven bien y no se hacen grandes; las que escalan lo hacen con capital ajeno.</li>
      <li><b>Aseguradoras y Cruz Roja:</b> no son tu competencia directa. Las aseguradoras subcontratan el servicio y pueden ser un canal; Cruz Roja atiende con voluntarios a quien no puede pagar.</li>
      <li><b>Jubilados como cuidadores:</b> contratados en nómina no les compensa, porque pierden pensión. Como autónomos que facturan menos del salario mínimo (17.094 € al año) conservan el 100 % de la pensión y no pagan cuota. Eso cambia el modelo: sección 17.</li>
      <li><b>Lo que decide el negocio:</b> encontrar y retener cuidadores. En EE. UU. se marcha el 75 % cada año y más de la mitad lo hace en los primeros 90 días.</li>
    </ul>
  </div>

  <div class="seg chips toc">
    <a href="#p-modelo">1 Idea</a><a href="#p-dinero">2 Dinero</a><a href="#p-ocup">3 Ocupación</a><a href="#p-calc">4 Calculadora</a><a href="#p-modelos">5 Qué modelo funciona</a><a href="#p-gente">6 Quién trabaja</a><a href="#p-contratos">7 Contratos</a><a href="#p-caida">8 Si se cae</a><a href="#p-equipo">9 Equipo</a><a href="#p-legal">10 Licencias</a><a href="#p-clientes">11 Clientes</a><a href="#p-3anios">12 Tres años</a><a href="#p-riesgos">13 Riesgos</a><a href="#p-veredicto">14 Veredicto</a><a href="#p-sector">15 ¿Le va bien al sector?</a><a href="#p-aseg">16 Aseguradoras y Cruz Roja</a><a href="#p-jubilados">17 Jubilados que trabajan</a><a href="#p-fuentes">Fuentes</a>
  </div>

  <div class="card" id="p-modelo">
    <h3 style="margin-top:0">1 · La idea</h3>
    <p>Una agencia que envía a casa de una persona mayor a alguien que la acompaña y la ayuda unas horas a la semana: compañía, paseo, compra, comida, ir al médico, aseo ligero, recordar la medicación, orden de la casa y respiro para la familia.</p>
    <p>La variante <b>"mayores que cuidan a mayores"</b> viene de la franquicia estadounidense Seniors Helping Seniors: los cuidadores tienen entre 55 y 70 años, trabajan pocas horas y conectan mejor con el cliente. En EE. UU. tiene unas 150 unidades. La media de ventas por unidad está entre 0,85 y 1,3 millones de dólares según el año y la fuente, el canon de entrada ronda los 50.000 $ y el royalty es del 5 al 6 % de las ventas.</p>
    <p><b>Qué sirve y qué no sirve de esa idea en España:</b></p>
    <ul>
      <li>Sirve para clientes con poca dependencia (lo que la ley llama grado I o sin grado): compañía y ayuda ligera. Es donde el cuidador sénior encaja y donde menos riesgo físico hay.</li>
      <li>No sirve para movilizar a una persona encamada, ducharla si no se tiene en pie o hacer noches. Ahí hace falta gente con formación y fuerza. Si aceptas esos clientes, necesitas una segunda plantilla más joven y titulada.</li>
    </ul>
    <p class="muted">He supuesto España y Región de Murcia. Si lo querías para Tennessee, al final de la sección 5 tienes la comparación: allí los números son mejores.</p>
  </div>

  <div class="card" id="p-dinero">
    <h3 style="margin-top:0">2 · Cobras al cliente, pagas al empleado: la cuenta de una hora</h3>
    <div class="tw"><table>
      <tbody>
        <tr><td>El cliente paga (con IVA del 10 %)</td><td><b>${f2(p.precio * 1.1)} €</b></td></tr>
        <tr><td>IVA que ingresas a Hacienda</td><td>−${f2(p.precio * 0.1)} €</td></tr>
        <tr><td><b>Tu ingreso por hora</b></td><td><b>${f2(p.precio)} €</b></td></tr>
        <tr><td>Sueldo bruto de la cuidadora</td><td>−${f2(p.salario)} €</td></tr>
        <tr><td>Seguridad Social de la empresa (33 %)</td><td>−${f2(p.salario * p.ss)} €</td></tr>
        <tr><td>Sustituciones por bajas y permisos (5 %)</td><td>−${f2(p.salario * (1 + p.ss) * p.absent)} €</td></tr>
        <tr><td>Kilómetros, prevención, uniforme, formación</td><td>−${f2(p.otros)} €</td></tr>
        <tr><td><b>Margen bruto si la hora se factura</b></td><td class="pos"><b>${f2(p.precio - chp)} € (${f0(((p.precio - chp) / p.precio) * 100)} %)</b></td></tr>
      </tbody></table></div>
    <p><b>De dónde sale cada cifra:</b></p>
    <ul>
      <li><b>Sueldo.</b> El convenio estatal de dependencia fija para la auxiliar de ayuda a domicilio 1.145,81 € al mes en 14 pagas (tabla de 2025, no hay tabla de 2026). Eso queda por debajo del salario mínimo de 2026, que es de 1.221 € en 14 pagas, 17.094 € al año. Por tanto se paga el mínimo. La jornada del convenio es de 1.735 horas al año, así que la hora sale a 9,85 € brutos. La cuidadora recibe en mano unos 9,20 €.</li>
      <li><b>Seguridad Social.</b> En 2026 la empresa paga 23,60 % de contingencias comunes, 5,50 % de desempleo, 0,20 % de Fogasa, 0,60 % de formación y 0,75 % del mecanismo de equidad. Suma 30,65 %. Con accidentes de trabajo, que en esta actividad ronda el 2 % (mi estimación), queda en el 33 %.</li>
      <li><b>Precio.</b> No hay tarifa oficial del mercado privado. Las referencias: la Comunidad paga a las empresas concertadas en Murcia 17,50 € por hora con IVA (2025); las agencias nacionales dicen que no bajan de 13 € y las guías de precios dan de 12 a 20 € según ciudad. Una cuidadora contratada directamente por la familia cuesta a la familia unos 12 a 13 € con su Seguridad Social. Por eso 19 € es un precio que se puede defender en Murcia y 22 € ya exige vender calidad. Antes de arrancar hay que pedir tres presupuestos reales en Murcia: es el dato que me falta confirmar.</li>
      <li><b>IVA.</b> Una empresa privada con precio libre aplica el 10 %. Si el cliente tiene una prestación de dependencia que cubre más del 10 % del precio, se aplica el 4 %, y eso te hace 1,10 € por hora más barato para la familia sin tocar tu margen.</li>
    </ul>
    <p><b>Si pagas mejor que el mínimo</b>, que es lo que recomienda todo el que ha tenido una agencia: a 11 € brutos por hora tu coste sube a ${f2(costeHoraPagada({ ...p, salario: 11 }))} € y necesitas cobrar 21 € para conservar el mismo margen.</p>
  </div>

  <div class="card" id="p-ocup">
    <h3 style="margin-top:0">3 · Qué pasa con el 60, el 70 y el 80 % de ocupación</h3>
    <p><b>Ocupación</b> es el porcentaje de las horas que pagas a tu plantilla que consigues facturar a un cliente. Lo que no facturas son desplazamientos entre casas, huecos entre servicios, clientes que cancelan o ingresan en el hospital y formación.</p>
    <p>Cada barra es una hora cobrada a ${f2(p.precio)} €. Lo que pasa de la línea blanca lo pones tú.</p>
    ${chartReparto(p)}
    <p style="margin-top:14px">Con ${f0(p.horas)} horas facturadas al mes (unos ${f0(p.horas / 52)} clientes de 12 horas semanales) y ${f0(p.fijos)} € de oficina. "Comisión" es la parte del precio que te queda antes de pagar la oficina:</p>
    ${tablaOcupacion(p)}
    <p><b>Lectura:</b></p>
    <ul>
      <li>Al <b>60 %</b> pierdes dinero en cada hora que vendes. Cuanto más creces, más pierdes.</li>
      <li>Al <b>70 %</b> sigues perdiendo. No hay precio razonable en Murcia que lo arregle: harían falta ${f2(costeHoraFact(p, 70) + 2)} € por hora.</li>
      <li>Al <b>80 %</b> ganas ${f2(p.precio - costeHoraFact(p, 80))} € por hora, que no paga la oficina hasta tener ${f0(be(80))} horas al mes.</li>
      <li>El negocio empieza a existir al <b>85 %</b> y es bueno al <b>90 %</b>.</li>
    </ul>
    <p>El mismo cálculo según el precio que consigas cobrar:</p>
    ${chartLineas(p)}
    <p class="muted">Resultado al mes en miles de euros según la ocupación, con ${f0(p.horas)} horas facturadas.</p>
    <p><b>Cómo se consigue el 85 a 90 %:</b></p>
    <ul>
      <li><b>Contrato indefinido a tiempo parcial</b> por las horas que ya tienes vendidas para esa persona, por ejemplo 20 a la semana, más un pacto de horas complementarias para crecer. No contratas 40 horas esperando llenarlas.</li>
      <li><b>Servicio mínimo de 2 horas</b>, mejor 3. Una visita de 1 hora con 20 minutos de trayecto es un 75 % de ocupación por construcción.</li>
      <li><b>Zonas compactas.</b> Cada cuidador trabaja en uno o dos barrios o en un pueblo. Empezar por una zona, no por toda la región.</li>
      <li><b>Cancelaciones con 24 a 48 horas</b> o se cobran. Los ingresos hospitalarios son la principal fuente de horas vacías.</li>
      <li><b>Clientes de 10 horas o más a la semana.</b> Los de 2 horas sueltas dan trabajo de oficina y no llenan jornadas.</li>
    </ul>
    <p class="muted">En EE. UU. la referencia es la misma: las agencias medias andan por el 75 % y las mejores superan el 85 %.</p>
  </div>

  <div class="card" id="p-calc">
    <h3 style="margin-top:0">4 · Calculadora: mueve los números</h3>
    <div id="calc"></div>
  </div>

  <div class="card" id="p-modelos">
    <h3 style="margin-top:0">5 · Qué modelo de negocio funciona</h3>
    <p>En España hay tres maneras legales de montar esto, y la pregunta de la comisión tiene una respuesta distinta en cada una.</p>
    <div class="kind" style="margin:10px 0"><b>A · Empresa de ayuda a domicilio.</b> Tú contratas al cuidador y cobras de 17 a 22 € por hora.
      <ul><li><b>Tu margen:</b> 10 a 25 % bruto, 5 a 10 % neto.</li><li><b>Riesgo de ocupación:</b> todo tuyo.</li><li><b>Si pasa algo:</b> respondes tú como empleador.</li><li><b>Sirve para:</b> servicios por horas.</li><li><b>Pega:</b> margen fino y mucha gestión.</li></ul></div>
    <div class="kind" style="margin:10px 0"><b>B · Agencia de selección y gestión.</b> La familia contrata a la cuidadora como empleada de hogar. Tú cobras una cuota de selección y una cuota mensual por nóminas, sustituciones y seguimiento.
      <ul><li><b>Tu margen:</b> casi todo es margen, pero el ingreso por cliente es pequeño.</li><li><b>Riesgo de ocupación:</b> ninguno.</li><li><b>Si pasa algo:</b> responde sobre todo la familia; tú, si seleccionaste mal.</li><li><b>Sirve para:</b> internas y jornadas largas con una sola familia.</li><li><b>Pega:</b> hace falta volumen y compites con Cuideo, Qida, Aiudo y Cuidum.</li></ul></div>
    <div class="kind" style="margin:10px 0"><b>C · Plataforma con autónomos.</b> Nadie contrata al cuidador: es autónomo y tú cobras una comisión del 15 al 25 % por hora.
      <ul><li><b>Tu margen:</b> alto sobre el papel, sin riesgo de ocupación.</li><li><b>Si pasa algo:</b> la responsabilidad queda difusa, y eso es un problema.</li><li><b>Pega:</b> la Inspección de Trabajo lo trata como falsos autónomos, con multas y cuotas atrasadas.</li></ul></div>
    <p><b>Las cuotas del modelo B</b> no las publican: Cuideo, Qida y Aiudo dan presupuesto por teléfono. Aiudo dice que su cuota mensual es el 4,58 % del coste total del servicio. Lo que recuerdo del sector, sin haberlo podido confirmar hoy, es una selección de 200 a 400 € y una cuota de 60 a 120 € al mes. Con una interna que cuesta a la familia unos 1.900 € al mes, ese 4,58 % son 87 €.</p>
    <p><b>Lo que funciona, según quienes lo hacen:</b></p>
    <ul>
      <li><b>Cliente privado, no contrato público.</b> En todos los datos de EE. UU. el cliente que paga de su bolsillo deja de un 30 a un 45 % bruto y de un 12 a un 20 % neto; el contrato público deja un dígito. En Murcia el concierto público paga 17,50 € con IVA: menos que tu precio privado y con más exigencias.</li>
      <li><b>Pagar por encima del mercado.</b> Las agencias que pagan en el cuarto más alto de su zona tienen un 35 % menos de rotación. Es más barato que reponer gente.</li>
      <li><b>Horarios previsibles.</b> Los cuidadores no se van por tener pocas horas sino por no saber cuáles.</li>
      <li><b>Responder al teléfono.</b> Las familias y los cuidadores se saltan a la agencia cuando la oficina no contesta, factura mal o paga tarde.</li>
      <li><b>El dueño hace de todo al principio:</b> administrador, cuadrante, guardia telefónica y comercial ante hospitales y residencias. Quien lo cuenta dice que el primer año se lleva a casa menos de 70.000 $ porque reinvierte.</li>
    </ul>
    <p><b>Mi recomendación para España: modelo mixto.</b> Empresa de ayuda a domicilio (A) para las horas, con plantilla propia y sénior, y selección y gestión (B) para las familias que piden interna o más de 30 horas semanales. El B cobra por adelantado, no tiene riesgo de ocupación y te evita decir que no a un cliente. El C, descartado.</p>
    <p><b>Franquicia o por libre.</b> En España hay franquicias pequeñas: Wayalia pide 12.900 € de canon, 375 € al mes y el 3,5 % de las ventas; Cuidabi, 12.500 € de canon. Con tu experiencia de gerente no las necesitas: lo que dan (manuales, marca poco conocida, programa) se compra o se escribe por menos.</p>
    <h3>Si fuera en EE. UU.</h3>
    ${chartBarras([
      { l: "EE. UU.: cobras por hora", v: 35, t: "35 $", c: COL.sal },
      { l: "EE. UU.: pagas al cuidador", v: 16.8, t: "16,80 $", c: COL.otros },
      { l: "Murcia: cobras por hora", v: 19, t: "19 €", c: COL.sal },
      { l: "Murcia: pagas al cuidador", v: 9.85, t: "9,85 €", c: COL.otros },
    ], "")}
    <p>Allí el cliente paga una mediana de 35 $ y el cuidador gana una mediana de 16,78 $. La agencia se queda entre el 30 y el 45 % bruto porque las cargas sociales son un 10 a 12 % y no un 33 %, y porque se paga solo la hora trabajada. Aun así, la mediana de beneficio neto del sector es del 9,7 %. El margen se lo come la rotación y la oficina, igual que aquí.</p>
  </div>

  <div class="card" id="p-gente">
    <h3 style="margin-top:0">6 · Quién se pone a trabajar en esto y cómo se mueve</h3>
    <p><b>En España, hoy:</b> sobre todo mujeres de 45 a 60 años, muchas llegadas de Latinoamérica, con contratos a tiempo parcial. Los sindicatos describen el oficio así: sueldo bajo, jornadas parciales que no llegan a un sueldo completo, horarios que cambian cada semana según decida la empresa y desplazamientos entre casas que a menudo no se pagan. Una oferta pública de este mes en Andalucía: 30 horas semanales, 1.155 € brutos, 180 días.</p>
    <p><b>Cómo cambian de una cosa a otra:</b></p>
    <ul>
      <li><b>De la agencia a la familia.</b> Es la fuga más común. La familia paga 19 € y la cuidadora recibe 9: ambas ganan si se arreglan a 12 o 13 sin ti. Suele pasar tras meses con el mismo cliente, cuando la familia ofrece más dinero o más horas, o cuando la oficina falla.</li>
      <li><b>De la privada a la contrata pública.</b> Las empresas que llevan la ayuda a domicilio de un ayuntamiento ofrecen horas estables y la plantilla se conserva aunque cambie la empresa. Quien puede, se va ahí.</li>
      <li><b>A residencias y hospitales.</b> Turnos fijos, sin coche y con compañeras.</li>
      <li><b>De interna a externa por horas</b> en cuanto tienen papeles y vivienda.</li>
    </ul>
    <p><b>En EE. UU.</b>, donde hay datos: la rotación fue del 79,2 % en 2023 y del 75 % en 2024. El 57 % de las bajas ocurre en los primeros 90 días. Solo se contrata al 12,8 % de quienes solicitan el puesto. Reponer a un cuidador cuesta de 2.500 a 5.000 $.</p>
    <p><b>Por qué el cuidador sénior cambia esto.</b> Una persona de 58 a 68 años que quiere 15 a 25 horas a la semana no busca una jornada completa, no se va a una residencia y no compite con la contrata pública. Es el perfil que pide exactamente el contrato a tiempo parcial que tú necesitas para tener la ocupación alta. De dónde sale en España:</p>
    <ul>
      <li>Parados de más de 52 años, que son el grupo con más paro de larga duración.</li>
      <li>Prejubilados y personas que cuidaron a sus padres y se quedaron fuera del mercado.</li>
      <li>Jubilados que quieren complementar la pensión. Aquí la forma legal lo decide todo: en nómina pierden pensión y como autónomos por debajo del salario mínimo no. Está desarrollado en la <a href="#p-jubilados" class="in">sección 17</a>.</li>
    </ul>
    <p><b>Límites del cuidador sénior:</b> más riesgo de lesión propia, así que nada de levantar peso; muchos no tienen el certificado profesional; y menos disponibilidad en fines de semana.</p>
    <p class="muted">Me pediste comentarios de Reddit. No puedo leer Reddit desde aquí: bloquea el acceso automático. Lo de arriba sale de informes del sector, de artículos escritos por dueños de agencias y de publicaciones sindicales. Si pegas en el chat dos o tres hilos que te interesen, los incorporo.</p>
  </div>

  <div class="card" id="p-contratos">
    <h3 style="margin-top:0">7 · Cómo hago los contratos</h3>
    <p><b>Con el cliente: contrato de prestación de servicios.</b> Lo redacta un abogado una vez (600 a 1.500 €) y sirve de plantilla. Debe llevar:</p>
    <ul>
      <li><b>Valoración inicial y plan de cuidados</b> firmados: qué tareas se hacen y cuáles no. Es el documento que te protege si hay una reclamación.</li>
      <li><b>Lo que no se hace:</b> nada sanitario (inyecciones, curas, sondas), no se administra medicación (solo se recuerda), no se maneja dinero sin justificante, no se conduce el coche del cliente salvo pacto y seguro.</li>
      <li><b>Obligación de medios, no de resultado:</b> te comprometes a prestar el servicio con diligencia, no a que no ocurra nada.</li>
      <li><b>Precio, mínimo de horas, festivos y noches</b> con recargo (25 a 50 %), y revisión anual con el IPC o la subida del salario mínimo. Esta cláusula es vital: el salario mínimo ha subido todos los años y es el 70 % de tu coste.</li>
      <li><b>Cobro por domiciliación</b> a principio de mes o por quincenas. Tú pagas nóminas a fin de mes: no financies al cliente.</li>
      <li><b>Cancelación</b> con 24 a 48 horas; si no, se cobra el servicio.</li>
      <li><b>No contratación directa:</b> si la familia contrata a tu cuidador durante el contrato o en los 12 meses siguientes, paga una cantidad fija (lo habitual es de 1.500 a 3.000 €). Va en el contrato del cliente y no en el del trabajador, porque prohibir a un empleado trabajar para otro después de irse te obliga a pagarle una compensación.</li>
      <li><b>Obligaciones del cliente:</b> casa segura (sin alfombras sueltas, con asideros si se acordó), informar de cambios de salud, y un familiar de contacto.</li>
      <li><b>Protección de datos:</b> manejas datos de salud, que son de categoría especial. Consentimiento expreso y un registro de quién accede.</li>
      <li><b>Desistimiento:</b> si se firma en casa del cliente, tiene 14 días para echarse atrás.</li>
    </ul>
    <p><b>Con el trabajador:</b></p>
    <ul>
      <li><b>Indefinido a tiempo parcial</b> bajo el convenio estatal de dependencia, con las horas ya vendidas, pacto de horas complementarias y periodo de prueba. El convenio permite repartir de forma irregular el 10 % de la jornada.</li>
      <li>Categoría de auxiliar de ayuda a domicilio. Kilómetros a 0,18 € si usa su coche entre servicios. Plus de 21,78 € por domingo o festivo trabajado.</li>
      <li>Anexos: confidencialidad, prohibición de aceptar regalos, dinero o herencias, protocolo de llaves, protocolo de caídas y urgencias, y registro horario desde el móvil al entrar y salir de cada casa.</li>
      <li><b>No uses autónomos.</b> Si tú pones el precio, el horario y el cliente, es un empleado, y la Inspección reclama cuotas de cuatro años con recargo.</li>
    </ul>
    <p><b>En el modelo B</b> hay dos papeles: tu contrato de selección y gestión con la familia, y el contrato de empleo de hogar entre la familia y la cuidadora, que tú preparas. Para cobrar por colocar trabajadores hay que presentar una declaración responsable como agencia de colocación ante el servicio público de empleo, y nunca se cobra al trabajador.</p>
  </div>

  <div class="card" id="p-caida">
    <h3 style="margin-top:0">8 · Responsabilidad: si la persona mayor se cae</h3>
    <p><b>La regla.</b> Respondes si hubo culpa o descuido de tu cuidador o de tu organización. La empresa responde por lo que hacen sus empleados (artículo 1903 del Código Civil). No respondes por una caída que habría ocurrido igual: una de cada tres personas mayores de 65 años se cae al menos una vez al año, y un juez lo sabe.</p>
    <p><b>Lo que mira un juez o una aseguradora:</b></p>
    <ul>
      <li>¿Se valoró el riesgo de caída al empezar y quedó por escrito?</li>
      <li>¿El cuidador hacía lo que decía el plan de cuidados, o algo que no le tocaba, como ducharla sin ayuda técnica?</li>
      <li>¿Estaba formado? ¿Hay registro de la formación?</li>
      <li>¿Qué hizo después? ¿Avisó al 112 y a la familia? ¿Hay parte de incidencia del mismo día?</li>
    </ul>
    <p><b>Tus cuatro defensas, por orden:</b></p>
    <ol>
      <li><b>Sociedad limitada.</b> Responde la empresa con su patrimonio y no tú con el tuyo, salvo negligencia grave como administrador.</li>
      <li><b>Seguro de responsabilidad civil</b> de explotación, profesional y patronal, con un límite de 600.000 a 1.200.000 € por siniestro. Para una agencia pequeña calculo de 1.000 a 2.500 € al año; es una estimación mía y hay que pedirla a un corredor. Pide que incluya defensa jurídica, daños a bienes del cliente y robo o infidelidad de empleados, que es la reclamación más frecuente después de las caídas.</li>
      <li><b>Papeles:</b> valoración, plan de cuidados firmado, registro de cada visita, parte de incidencias.</li>
      <li><b>Selección de clientes.</b> Si el plan dice compañía y ayuda ligera, no aceptas a quien necesita grúa. El cuidador sénior te obliga a esta disciplina, y eso baja el riesgo.</li>
    </ol>
    <p><b>Protocolo de caída que firma cada cuidador:</b> no levantar a la persona si hay dolor, golpe en la cabeza o no puede moverse; llamar al 112; llamar a la coordinadora; avisar a la familia; no irse hasta que llegue alguien; escribir el parte antes de 24 horas.</p>
    <p><b>La otra mitad del riesgo es tu trabajador.</b> Las lesiones de espalda al movilizar a alguien son accidente de trabajo. Lo cubre la mutua, pero si no tienes plan de prevención la Seguridad Social te recarga la prestación del 30 al 50 %. Hace falta un servicio de prevención ajeno (400 a 800 € al año más reconocimientos médicos) y una evaluación de riesgos que contemple el trabajo en domicilios.</p>
    <p><b>Lo penal</b> queda para la imprudencia grave: dejar sola a una persona con demencia, o un maltrato. Se previene con selección, referencias comprobadas y visitas de supervisión sin avisar.</p>
    <p class="muted">Esto es orientación general. El contrato y la póliza los debe revisar un abogado y un corredor de seguros antes de atender al primer cliente.</p>
  </div>

  <div class="card" id="p-equipo">
    <h3 style="margin-top:0">9 · Qué tipo de empleado necesito para gestionarlo</h3>
    <p>El negocio lo lleva <b>una persona clave: la coordinadora</b>. Es quien visita al cliente, hace la valoración, selecciona a los cuidadores, monta el cuadrante semanal y resuelve la baja de las siete de la mañana.</p>
    <div class="tw"><table>
      <thead><tr><th>Puesto</th><th>Perfil</th><th>Coste empresa al año</th><th>Cuándo</th></tr></thead>
      <tbody>
        <tr><td><b>Coordinadora</b></td><td>Trabajadora social o técnico en atención a la dependencia con 3 años o más en ayuda a domicilio. Carné y coche.</td><td>31.000 € (convenio: 1.660 € en 14 pagas) a 38.000 €</td><td>Desde el día 1. Una por cada 50 a 60 clientes.</td></tr>
        <tr><td><b>Gerente y comercial</b></td><td>Tú, o alguien con experiencia en el sector que visite hospitales, centros de salud, farmacias y residencias.</td><td>0 € si eres tú; 40.000 a 50.000 € si lo contratas</td><td>Desde el día 1.</td></tr>
        <tr><td><b>Administración</b></td><td>Facturación, cobros, registro horario, altas y bajas con la gestoría.</td><td>24.000 €</td><td>A partir de 60 clientes. Antes, media jornada o la coordinadora.</td></tr>
        <tr><td><b>Segunda coordinadora</b></td><td>Igual que la primera.</td><td>31.000 €</td><td>Al pasar de 60 clientes.</td></tr>
        <tr><td><b>Guardia telefónica</b></td><td>Rotatoria entre coordinación y gerencia, con plus de disponibilidad (24,19 € por turno según convenio).</td><td>3.000 a 5.000 €</td><td>Desde el día 1, de 7 a 22 h.</td></tr>
      </tbody></table></div>
    <p><b>Fuera de la empresa:</b> gestoría laboral (el coste sube con cada nómina: de 10 a 15 € por trabajador y mes), servicio de prevención, corredor de seguros, abogado para el contrato y programa de gestión con registro horario en el móvil (de 100 a 250 € al mes).</p>
    <p><b>Los cuidadores:</b> para 2.500 horas al mes hacen falta unos 28 a 25 horas semanales. Qué pedir: referencias comprobadas, entrevista en persona, una jornada de prueba acompañada y, si vas a atender a personas con grado de dependencia reconocido, el certificado de profesionalidad de atención sociosanitaria en el domicilio o el título de técnico. Para compañía y ayuda ligera a clientes privados no es obligatorio, pero formar a cada uno 20 horas antes de empezar es barato y es tu defensa.</p>
    <p><b>Estructura de ${f0(p.fijos)} € al mes que uso en los cálculos:</b></p>
    ${chartBarras([
      { l: "Coordinadora", v: 2600, c: COL.sal },
      { l: "Publicidad y captación", v: 1100, c: COL.ss },
      { l: "Oficina pequeña o coworking", v: 400, c: COL.otros },
      { l: "Gestoría y prevención", v: 400, c: COL.otros },
      { l: "Seguros", v: 150, c: COL.otros },
      { l: "Programa, teléfono, varios", v: 350, c: COL.otros },
    ], " €")}
    <p class="muted">No incluye tu sueldo. Si contratas gerente, suma 3.500 a 4.000 € al mes y el punto de equilibrio casi se duplica.</p>
  </div>

  <div class="card" id="p-legal">
    <h3 style="margin-top:0">10 · Licencias y trámites en la Región de Murcia</h3>
    <ul>
      <li><b>Sociedad limitada</b> y alta en la actividad de servicios sociales sin alojamiento para mayores.</li>
      <li><b>Autorización e inscripción</b> en el registro de entidades, centros y servicios sociales de la Comunidad (Decreto 3/2015). El servicio de ayuda a domicilio tiene además su propia norma (Decreto 124/2002), cuyos requisitos mínimos se aplican a cualquier entidad que lo preste. No he podido leer el texto vigente de los dos decretos: hay que confirmar con la Consejería de Política Social qué se exige a una empresa que solo atiende a clientes privados.</li>
      <li><b>Acreditación</b>, que es un escalón más: permite que tus clientes paguen con la prestación económica vinculada al servicio de la ley de dependencia. Es lo que hace asequible tu precio para muchas familias, y además baja el IVA al 4 %. Qida cita ayudas de hasta 747 € al mes según grado y renta.</li>
      <li><b>Concierto con la Comunidad:</b> más adelante o nunca. Paga 17,50 € con IVA y exige plantilla titulada.</li>
      <li><b>Agencia de colocación</b> (declaración responsable) si haces el modelo B.</li>
      <li><b>Prevención de riesgos, protección de datos, registro horario y plan de igualdad</b> a partir de 50 trabajadores, que con contratos parciales se alcanza pronto.</li>
    </ul>
    <p><b>Plazo realista:</b> de 3 a 5 meses desde que constituyes la sociedad hasta el primer cliente, por la autorización.</p>
  </div>

  <div class="card" id="p-clientes">
    <h3 style="margin-top:0">11 · De dónde salen los clientes</h3>
    <p>Quien llama no es la persona mayor: es <b>la hija de 50 a 60 años</b>, casi siempre con prisa porque ha habido una caída, un alta hospitalaria o un diagnóstico.</p>
    <ul>
      <li><b>Prescriptores</b> (lo más barato y lo que más dura): trabajadoras sociales de hospitales y centros de salud, farmacias, médicos de familia, ortopedias, centros de día, residencias con lista de espera, administradores de fincas y parroquias.</li>
      <li><b>Búsqueda local:</b> ficha de Google con reseñas y anuncios para búsquedas como "cuidadora por horas en Murcia". El cliente busca cuando ya tiene el problema.</li>
      <li><b>El propio cuidador sénior</b> es publicidad: reportaje fácil para la prensa regional y boca a boca en su entorno.</li>
      <li><b>Empresas y mutuas:</b> horas de cuidado para los padres de los empleados como beneficio social.</li>
    </ul>
    <p><b>Cuentas de captación.</b> Un cliente de 12 horas semanales factura unos 990 € al mes y deja de 200 a 250 € de margen bruto. Los clientes duran poco: en EE. UU. se pierde el 27 % al año por fallecimiento o ingreso en residencia. Si un cliente dura 18 meses, deja unos 4.000 € de margen. Puedes gastar de 300 a 500 € en conseguirlo, no más.</p>
    <p><b>Mercado:</b> la Región de Murcia tiene unos 250.000 mayores de 65 años (aproximadamente el 16 % de 1,57 millones de habitantes; cifra redondeada por mí). Con 85 clientes llegas al millón de euros: no necesitas cuota de mercado, necesitas una zona bien trabajada.</p>
  </div>

  <div class="card" id="p-3anios">
    <h3 style="margin-top:0">12 · Tres años en números</h3>
    ${tablaAnios(p)}
    <p class="muted">Horas facturadas al mes, clientes de 12 horas semanales, cuidadores de 25 horas semanales, ventas y resultado antes de impuestos en miles de euros. No incluye tu sueldo.</p>
    <p><b>Dinero para arrancar: de 60.000 a 80.000 €.</b></p>
    ${chartBarras([
      { l: "Pérdidas del primer año", v: 35000, c: COL.perd },
      { l: "Colchón de nóminas (un mes)", v: 15000, c: COL.vacio },
      { l: "Abogado, autorización, web, marca", v: 9000, c: COL.otros },
      { l: "Programa, equipos, formación inicial", v: 5000, c: COL.otros },
      { l: "Imprevistos", v: 8000, c: COL.otros },
    ], " €")}
    <p>El año 1 pierde porque la coordinadora cobra desde el primer día y las horas llegan poco a poco. El año 3 deja cerca del 9 % sobre ventas si tú haces de gerente, y un 4 a 5 % si lo contratas, con una oficina de tres personas. Venderla: las agencias con cliente privado se valoran en EE. UU. por un múltiplo de su beneficio; en España compran los grupos grandes del sector y los fondos, y pagan por cartera de clientes estable.</p>
  </div>

  <div class="card" id="p-riesgos">
    <h3 style="margin-top:0">13 · Riesgos, de mayor a menor</h3>
    <ol>
      <li><b>No encontrar cuidadores</b> o perderlos antes de 90 días. Respuesta: pagar 1 € por hora más que el mínimo, horario fijo y el perfil sénior.</li>
      <li><b>Subida del salario mínimo.</b> Subió un 3,1 % en 2026. Cada 3 % son 0,40 € por hora de coste. Respuesta: cláusula de revisión anual.</li>
      <li><b>Fuga de cliente y cuidador juntos.</b> Respuesta: cláusula de no contratación, rotar un segundo cuidador conocido y que la oficina dé valor (sustituciones, seguimiento).</li>
      <li><b>Ocupación baja en el arranque.</b> Respuesta: no contratar horas que no estén vendidas.</li>
      <li><b>Un siniestro grave</b> con mala prensa. Respuesta: seguro, papeles y selección de clientes.</li>
      <li><b>Competencia</b> de la economía sumergida (10 € por hora en mano) y de las plataformas nacionales. Respuesta: vender tranquilidad a la hija, no horas baratas.</li>
      <li><b>Dependencia de la coordinadora.</b> Si se va, se lleva el cuadrante en la cabeza. Respuesta: programa de gestión y procesos escritos.</li>
    </ol>
  </div>

  <div class="card" id="p-veredicto">
    <h3 style="margin-top:0">14 · Veredicto y cómo encaja contigo</h3>
    <p><b>Como negocio:</b> la demanda es segura y crece con la edad de la población. No lo sustituye la inteligencia artificial y dentro de diez años se seguirá necesitando. Es un negocio de operaciones con margen del 5 al 10 %: se gana por disciplina en el cuadrante, no por una idea.</p>
    <p><b>Contra tus criterios del Radar</b> (opinión mía):</p>
    <ul>
      <li>🟢 Resiste a la IA, dolor real, no cambia en 10 años.</li>
      <li>🟢 Capital: cabe en 60.000 a 80.000 €.</li>
      <li>🔴 Compatible con tu trabajo: no, salvo que contrates gerente, y entonces el beneficio de los tres primeros años se va en su sueldo.</li>
      <li>🔴 Autoservicio: ninguno. Es teléfono y personas.</li>
      <li>🟡 Ventaja tuya: el programa de gestión, el cuadrante que optimiza la ocupación y la captación digital. Ahí sí puedes ser mejor que una agencia tradicional.</li>
    </ul>
    <p><b>Si lo quieres probar sin montarlo entero,</b> una prueba de 60 días y menos de 3.000 €: una página para una sola zona de Murcia, 500 € en anuncios de Google y diez visitas a farmacias y trabajadoras sociales. Mides dos cosas: cuántas familias piden presupuesto a 19 a 21 € por hora y cuántas personas de más de 55 años responden a una oferta de 20 horas semanales. Si salen 15 familias y 15 candidatos, hay negocio. Antes de atender a nadie hace falta la autorización.</p>
  </div>

  <div class="card" id="p-sector">
    <h3 style="margin-top:0">15 · ¿Les va bien a las empresas que hay, o no es un negocio de despegue?</h3>
    <p><b>Respuesta corta:</b> el sector crece todos los años y nadie se queda sin clientes, pero no es un negocio que despegue. Es de crecimiento constante, margen corto y empresas locales.</p>
    <p><b>El mercado en España</b> (informe de DBK, datos de 2025):</p>
    ${chartBarras([
      { l: "Facturación de 2024", v: 2650, t: "2.650 M€", c: COL.otros },
      { l: "Facturación de 2025 (+7,5 %)", v: 2850, t: "2.850 M€", c: COL.margen },
    ], "")}
    <ul>
      <li><b>2.850 millones de euros</b> en 2025, un 7,5 % más. En 2024 creció un 10,2 %. Son <b>once años seguidos</b> de crecimiento.</li>
      <li>La ayuda a domicilio son 2.590 millones y 695.000 usuarios. El resto es teleasistencia.</li>
      <li>Hay 1.635.462 personas con una prestación de dependencia, un 9,4 % más en un año, y 152.249 en lista de espera.</li>
    </ul>
    <p><b>Quién se lleva ese dinero.</b> Aquí está la clave:</p>
    ${chartBarras([
      { l: "Usuarios atendidos por el sistema público", v: 92, t: "92 %", c: COL.sal },
      { l: "Usuarios privados", v: 8, t: "8 %", c: COL.margen },
      { l: "Cuota de las 5 mayores empresas", v: 51.1, t: "51 %", c: COL.vacio },
      { l: "Cuota de las 10 mayores", v: 62.3, t: "62 %", c: COL.vacio },
    ], "")}
    <ul>
      <li>El <b>92 % de los usuarios los paga la administración</b>, con contratos que ganan por concurso cinco grandes grupos (de memoria: Clece, Atenzia, Sacyr Social, DomusVi, Macrosad). Tienen la mitad del mercado y márgenes muy bajos. Ahí no entras.</li>
      <li>El <b>mercado privado es el 8 % de los usuarios</b>. Es donde estaría tu agencia. Es pequeño pero es el que mejor paga y el que más crece, porque la ayuda pública no llega: da de media 37 a 40 horas al mes, y solo 20 al grado I. Las familias completan el resto de su bolsillo.</li>
      <li>El resto del sector son, según DBK, <b>empresas pequeñas de ámbito local o regional</b>.</li>
    </ul>
    <p><b>Tres tipos de empresa y cómo les va:</b></p>
    <div class="kind" style="margin:10px 0"><b>Los grandes grupos de contratas públicas.</b> Facturan cientos de millones, crecen con el presupuesto público y ganan muy poco por hora. Su negocio es el volumen y la subrogación de plantillas.</div>
    <div class="kind" style="margin:10px 0"><b>Las plataformas con capital riesgo.</b> Son las únicas que han despegado, y lo han hecho con dinero de inversores y con el modelo B, en el que la familia es la empleadora.
      <ul><li><b>Qida:</b> 60 millones de "facturación bruta" en 2023, pero solo 16 millones de ingresos contables, porque el resto son los sueldos que pagan las familias. Captó 18 millones en 2024 y 37 millones en noviembre de 2025. Quiere multiplicar por cuatro las ventas en tres años <b>comprando empresas pequeñas del sector</b>.</li>
      <li><b>Cuideo:</b> 35 millones de facturación bruta en 2021 y 8,2 millones captados. Dijo haber llegado al equilibrio en 2020. No he encontrado cifras posteriores.</li>
      <li>Ninguna publica beneficios. Que sigan necesitando rondas indica que el crecimiento se compra, no se financia solo.</li></ul></div>
    <div class="kind" style="margin:10px 0"><b>Las agencias locales independientes y las franquicias.</b> Es lo que tú montarías. De 300.000 € a 1,5 millones de ventas, un 5 a 10 % de beneficio y el dueño dentro. Las franquicias españolas son pequeñas: Wayalia declara 35 locales y Cuidabi 4 con una media de 400.000 €. No hay datos públicos de cuántas cierran; es la cifra que más echo en falta.</div>
    <p><b>En EE. UU. el patrón es el mismo.</b> El mercado mueve entre 174.000 y 192.000 millones de dólares y crece un 4 % al año. Las agencias individuales ganan una mediana del 9,7 %. Quien gana mucho dinero son los fondos que compran muchas agencias pequeñas y las juntan: el 41 % de las compras del primer semestre de 2026 las hizo capital riesgo, y la mayor fue de 3.000 millones de dólares.</p>
    <p><b>Qué significa para ti:</b></p>
    <ul>
      <li>No esperes un despegue. Una agencia local bien llevada llega a 1 millón de euros en tres años y a 2 o 3 en siete, con una segunda zona.</li>
      <li><b>Hay salida.</b> Qida ha dicho que compra empresas pequeñas, y los grupos grandes también. Una agencia con 80 clientes privados estables se puede vender.</li>
      <li>El camino para ganar más que un sueldo es el de los fondos: <b>comprar dos o tres agencias locales ya hechas</b> y ponerles un programa de gestión común. Con tu capital y tu perfil, eso encaja mejor que empezar de cero. Es opinión mía.</li>
    </ul>
  </div>

  <div class="card" id="p-aseg">
    <h3 style="margin-top:0">16 · Qué hacen las aseguradoras y Cruz Roja</h3>
    <p><b>Las aseguradoras no cuidan: regalan o venden el servicio de otro.</b> Lo usan para fidelizar a sus clientes mayores, y lo subcontratan.</p>
    <ul>
      <li><b>DKV</b> tiene un acuerdo con Qida: sus asegurados acceden a la atención a domicilio con descuento. Qida dice tener acuerdos también con Adeslas y Quirónsalud.</li>
      <li><b>Catalana Occidente</b> (con Plus Ultra y Seguros Bilbao) tiene acuerdo con Cuideo: asesoramiento gratuito sobre dependencia y cuidadores y teleasistencia en pago por uso, a precio rebajado.</li>
      <li><b>Mapfre</b> incluye gratis ayuda a domicilio durante la convalecencia tras una hospitalización en su seguro de vida para personas de 55 a 77 años y en su producto Generación Senior.</li>
      <li><b>Sanitas</b> vende una póliza para mayores de 60 años que incluye auxiliar a domicilio, envío de medicamentos y acompañamiento en el hospital.</li>
    </ul>
    <p class="muted">Los acuerdos de DKV y Catalana Occidente son de hace cuatro o cinco años: conviene comprobar que siguen en vigor.</p>
    <p><b>El seguro de dependencia casi no existe.</b> A cierre de 2025 lo tenían 92.000 personas en toda España y movía 13,2 millones de euros en primas. Además paga un dinero, no presta el servicio. Es decir, ninguna aseguradora va a pagar a tus clientes 12 horas semanales durante años: eso lo paga la familia, con o sin la ayuda pública.</p>
    ${chartBarras([
      { l: "Personas con prestación pública de dependencia", v: 1635462, t: "1.635.000", c: COL.sal },
      { l: "Usuarios de ayuda a domicilio", v: 695000, t: "695.000", c: COL.ss },
      { l: "Personas con seguro privado de dependencia", v: 92000, t: "92.000", c: COL.vacio },
    ], "")}
    <p><b>Qué significa para ti:</b></p>
    <ul>
      <li><b>Son un canal, no un competidor.</b> Quien presta el servicio en Murcia para estas pólizas es una empresa local subcontratada por la plataforma o por la compañía de asistencia. Tú puedes ser esa empresa.</li>
      <li><b>Pagan poco y exigen respuesta en 24 a 48 horas.</b> Son servicios cortos, de 10 a 30 horas tras un alta hospitalaria. No dan margen, pero llenan horas vacías, que es lo que sube tu ocupación.</li>
      <li><b>Traen clientes.</b> Una familia que prueba 20 horas gratis por su seguro y queda contenta es la que luego contrata 12 horas semanales pagando.</li>
      <li><b>Los acuerdos nacionales ya están cogidos</b> por Qida y Cuideo. Lo realista es ofrecerte como proveedor regional a esas plataformas y a las compañías de asistencia, y a los mediadores de seguros de Murcia como servicio para sus clientes mayores.</li>
    </ul>
    <h3>Cruz Roja</h3>
    <ul>
      <li><b>Teleasistencia.</b> Es su servicio de pago: el botón fijo cuesta de 25 a 30 € al mes y el móvil de 10 a 15,50 €. También gestiona contratos públicos, por ejemplo el de la Diputación de Alicante con hasta 13.200 usuarios.</li>
      <li><b>Ayuda a domicilio complementaria.</b> Compañía, acompañamiento a gestiones y contra la soledad, con voluntarios y sin coste, para personas mayores vulnerables. La entidad habla de más de 240.000 mayores atendidos; la cifra no tiene fecha clara.</li>
      <li><b>No vende</b> 12 horas semanales de cuidado personal a una familia que puede pagarlas. Cáritas y las asociaciones de familiares de enfermos de alzhéimer hacen un papel parecido.</li>
    </ul>
    <p><b>Lectura:</b> Cruz Roja cubre a quien no puede pagar y la administración a quien tiene grado reconocido, con pocas horas. Tu cliente es la familia de renta media que necesita más horas de las que le dan, o que no quiere esperar. A Cruz Roja la puedes tener de aliada: tú no montas teleasistencia, la recomiendas, y sus trabajadoras sociales te derivan a quien pide más de lo que ellas pueden dar.</p>
    <p><b>Un aviso sobre la idea de "mayores que cuidan a mayores":</b> la compañía y el paseo son justo lo que Cruz Roja da gratis con voluntarios. Para cobrar 19 € por hora, tu servicio tiene que incluir lo que un voluntario no hace: horario fijo garantizado, aseo, comidas, sustitución si falla el cuidador y un responsable al teléfono.</p>
  </div>

  <div class="card" id="p-jubilados">
    <h3 style="margin-top:0">17 · Jubilados que trabajan: cuánto pueden y cómo modelar el negocio con ellos</h3>
    <p><b>Respuesta corta.</b> En España un jubilado puede trabajar, pero el límite no se mide igual según cómo trabaje:</p>
    <ul>
      <li><b>Como autónomo</b> no hay límite de horas sino de dinero: puede ingresar hasta el salario mínimo anual, <b>17.094 € en 2026</b>, cobrando el <b>100 % de su pensión</b> y <b>sin darse de alta ni pagar cuota de autónomos</b>. A 12 € por hora son unas 27 horas a la semana.</li>
      <li><b>Contratado en nómina</b> no hay ninguna franja de horas que no afecte a la pensión: desde la primera hora se la recortan.</li>
    </ul>
    <p><b>Las tres vías legales:</b></p>
    <div class="kind" style="margin:10px 0"><b>1 · Autónomo por debajo del salario mínimo</b> (artículo 213.4 de la Ley General de la Seguridad Social).
      <ul><li>Pensión: el 100 %.</li><li>Límite: ingresos anuales de la actividad que no superen el salario mínimo. Una fuente da 18.004 € para 2027; sin confirmar.</li><li>Seguridad Social: no cotiza y no se da de alta en autónomos. El Tribunal Supremo lo ha confirmado en 2026 (sentencia 162/2026, según la prensa especializada; no he leído la sentencia).</li><li>Hacienda: sí. Alta en el censo de actividades, facturas, IVA del 10 % cada trimestre y declaración de la renta.</li><li>Si un año se pasa del límite, la pensión de ese periodo se considera indebida y hay que devolverla.</li></ul></div>
    <div class="kind" style="margin:10px 0"><b>2 · Jubilación flexible</b> (nueva norma en vigor desde el 28 de agosto de 2026, Real Decreto 416/2026). Es la vía para un contrato a tiempo parcial.
      <ul><li>Jornada: entre el 33 y el 80 % de una jornada completa. En este convenio, entre 13 y 31 horas a la semana. Por debajo de 13 horas no se puede.</li><li>Pensión: se reduce en la misma proporción que se trabaja. Con media jornada, media pensión.</li><li>Mejora: si empieza a trabajar al menos seis meses después de jubilarse, recupera un 15 % de la pensión (jornadas del 33 al 55 %) o un 25 % (del 55 al 80 %).</li><li>Lo cotizado no mejora la pensión después.</li><li>También admite trabajo por cuenta propia, pero entonces la pensión se queda en el 25 %.</li></ul></div>
    <div class="kind" style="margin:10px 0"><b>3 · Jubilación activa</b> (artículo 214). Para quien retrasó la jubilación al menos un año.
      <ul><li>Pensión: 45 % con un año de retraso, 55 % con dos, 65 % con tres, 80 % con cuatro y 100 % con cinco. Sube 5 puntos por cada año trabajando.</li><li>Sirve para cualquier jornada, en nómina o como autónomo.</li><li>Para la empresa es barato: en lugar del 33 % de Seguridad Social paga un 7 % de solidaridad más bajas y accidentes, alrededor del 10 %. El trabajador paga un 2 %.</li><li>En la práctica solo conserva la pensión entera quien se jubiló cinco años tarde, es decir, con más de 70 años.</li></ul></div>
    <p><b>Lo que se lleva al mes un jubilado con una pensión de 1.500 €</b> si trabaja 48 horas al mes (el mínimo de la jubilación flexible, unas 12 a 13 horas por semana), antes de impuestos:</p>
    ${chartBarras([
      { l: "No trabaja", v: 1500, t: "1.500 €", c: COL.otros },
      { l: "Nómina, jubilación activa con 1 año de retraso", v: 675 + 48 * 9.85, t: f0(675 + 48 * 9.85) + " €", c: COL.perd },
      { l: "Nómina, jubilación flexible, primeros 6 meses", v: 1005 + 48 * 9.85, t: f0(1005 + 48 * 9.85) + " €", c: COL.perd },
      { l: "Nómina, jubilación flexible con la mejora del 15 %", v: 1230 + 48 * 9.85, t: f0(1230 + 48 * 9.85) + " €", c: COL.vacio },
      { l: "Autónomo a 12 € por hora, IVA incluido", v: 1500 + 48 * 12 / 1.1, t: f0(1500 + 48 * 12 / 1.1) + " €", c: COL.margen },
    ], "")}
    <p><b>Lectura:</b> contratado al salario mínimo, un jubilado recién retirado trabaja 48 horas para acabar con ${f0(1500 - (1005 + 48 * 9.85))} € menos que si se queda en casa. Con la mejora gana ${f0(1230 + 48 * 9.85 - 1500)} € al mes, que son ${f1((1230 + 48 * 9.85 - 1500) / 48)} € por hora trabajada. Como autónomo gana ${f0(48 * 12 / 1.1)} €. <b>La nómina no sirve para atraer jubilados; el trabajo por cuenta propia sí.</b></p>
    <p class="muted">Cálculo mío a partir de las normas. Supongo que la mejora del 15 % se suma a la pensión ya reducida, que es como la describen los resúmenes del decreto. Hay que validarlo con una gestoría antes de ofrecérselo a nadie.</p>

    <h3>Cómo se modela el negocio por ahí: modelo D</h3>
    <p>Si los cuidadores son jubilados autónomos, tu empresa ya no es una agencia con plantilla. Es una <b>plataforma que pone en contacto, verifica y cobra</b>.</p>
    <div class="tw"><table class="tight">
      <thead><tr><th></th><th>A · Plantilla en nómina</th><th>D · Jubilados autónomos</th></tr></thead>
      <tbody>
        <tr><td><b>Paga la familia</b></td><td>${f2(M.precio * 1.1)} € por hora</td><td>15,00 € por hora</td></tr>
        <tr><td><b>Recibe el cuidador</b></td><td>${f2(M.salario)} € brutos, y pierde pensión</td><td>12,00 € (10,91 € sin IVA), y conserva la pensión</td></tr>
        <tr><td><b>Te queda a ti</b></td><td>${f2(M.precio - costeHoraFact(M, 85))} € con el 85 % de ocupación</td><td>3,00 € (2,48 € tras tu IVA, que es del 21 %)</td></tr>
        <tr><td><b>Riesgo de ocupación</b></td><td>Tuyo</td><td>Ninguno</td></tr>
        <tr><td><b>Nóminas y Seguridad Social</b></td><td>Todas</td><td>Ninguna</td></tr>
        <tr><td><b>Oficina necesaria</b></td><td>${f0(M.fijos)} € al mes</td><td>3.000 a 4.000 € al mes</td></tr>
        <tr><td><b>Con 2.500 horas al mes</b></td><td>${sign(resultado(M))} € al mes</td><td>${f0(2500 * 2.48 - 3500)} € al mes</td></tr>
      </tbody></table></div>
    <p>La familia paga un 28 % menos, el jubilado gana más y tú ganas más con menos estructura. Por eso merece la pena mirarlo en serio.</p>
    <p><b>El riesgo es uno y es grande: el falso autónomo.</b> Si tu empresa fija el precio, el horario y el cliente, la Inspección de Trabajo dirá que son empleados tuyos, te reclamará las cotizaciones de cuatro años y al jubilado le pueden pedir que devuelva pensión. Para que sea trabajo por cuenta propia de verdad:</p>
    <ul>
      <li>El jubilado <b>pone su precio</b> y su disponibilidad en su perfil, y <b>acepta o rechaza</b> cada familia.</li>
      <li>La familia <b>elige</b> a la persona. Tú no asignas.</li>
      <li>Sin exclusividad, sin uniforme, sin cuadrante hecho por ti y sin sanciones.</li>
      <li>Tu ingreso es una <b>comisión de servicio que paga la familia</b> por la verificación, el seguro, el cobro y la búsqueda de sustituto.</li>
      <li>Tareas de compañía y ayuda ligera. Nada sanitario.</li>
      <li>Un dictamen de un abogado laboralista antes de lanzar. Es el mejor dinero que se puede gastar en este plan.</li>
    </ul>
    <p><b>Lo que hace tu plataforma</b>, y aquí es donde tu perfil de software sí cuenta:</p>
    <ul>
      <li><b>Contador del límite:</b> avisa a cada jubilado de cuánto lleva facturado en el año y lo frena antes de los 17.094 €. Ninguno quiere jugarse la pensión.</li>
      <li><b>Papeles hechos:</b> alta en Hacienda, facturas automáticas y el IVA trimestral preparado con una gestoría asociada, por 15 a 25 € al mes.</li>
      <li><b>Verificación:</b> identidad, referencias, antecedentes y entrevista.</li>
      <li><b>Seguro colectivo</b> de responsabilidad civil y accidentes para cada servicio reservado.</li>
      <li><b>Cobro por la aplicación</b> y liquidación semanal al jubilado.</li>
    </ul>
    <p><b>Límites del modelo D:</b></p>
    <ul>
      <li>Cada jubilado puede hacer como mucho unas 27 horas semanales a 12 €. Para 2.500 horas al mes necesitas unos 40 activos, con varios a pocas horas.</li>
      <li>No puedes garantizar la sustitución como lo hace una empresa con plantilla. Para clientes con mucha dependencia sigue haciendo falta el modelo A.</li>
      <li>La responsabilidad si alguien se cae recae primero en el autónomo y en su seguro. La tuya se limita a la selección, pero una familia demandará a quien tenga dinero: el seguro colectivo no es opcional.</li>
      <li>La plataforma no puede acreditarse para la prestación pública de dependencia, así que la familia paga todo de su bolsillo.</li>
    </ul>

    <h3>¿Hay jubilados suficientes?</h3>
    <p>Sí, y cada año más. Es la misma ola que crea a tus clientes.</p>
    <ul>
      <li>En los cuatro primeros meses de 2026 se jubilaron 126.643 personas: unas <b>380.000 al año</b>.</li>
      <li>La edad real de jubilación es de 65,5 años y la edad legal sube a 67 en 2027.</li>
      <li>La pensión media del sistema es de 1.235 € al mes. Quien cobra menos de 1.200 € es quien más motivo tiene para sumar 500 a 1.000 €.</li>
      <li>El 12,3 % de los nuevos jubilados ya retrasa la jubilación voluntariamente: hay ganas de seguir activos.</li>
    </ul>
    <p><b>Mi recomendación revisada.</b> Si la idea que te atrae es la de mayores que cuidan a mayores, el vehículo en España es el <b>modelo D para compañía y ayuda ligera</b>, y dejar el modelo A solo para los clientes que necesitan cuidado personal con garantía. El D exige menos capital (20.000 a 30.000 €), no tiene nóminas, es compatible con tu trabajo y es un producto de software. Su punto débil es legal, no económico, y se despeja con un dictamen antes de escribir una línea de código.</p>
    <p class="muted">Otros negocios que emplean a jubilados con esta misma fórmula: clases y mentoría, pequeños arreglos, acompañamiento a gestiones y médicos, cuidado de casas y mascotas. El Radar los buscará a partir de ahora.</p>
  </div>

  <div class="card" id="p-fuentes">
    <h3 style="margin-top:0">Fuentes y qué falta por confirmar</h3>
    <p class="muted">Consultadas el 29 de diciembre de 2026.</p>
    <ul class="src">
      <li><a href="https://laboria.app/convenio-colectivo/dependencia/" target="_blank" rel="noopener">Convenio estatal de dependencia: sueldos, jornada de 1.735 h y pluses</a></li>
      <li><a href="https://www.hola.com/al-dia/20260227886495/cuanto-cuesta-dar-alta-empleada-hogar-2026-cuotas-multas-smi/" target="_blank" rel="noopener">Salario mínimo de 2026</a></li>
      <li><a href="https://www.ibermutua.es/wp-content/uploads/2026/04/BASES-Y-TIPOS-DE-COTIZACION-A-LA-SEGURIDAD-SOCIAL-PARA-2026.pdf" target="_blank" rel="noopener">Tipos de cotización de 2026 (Ibermutua)</a></li>
      <li><a href="https://www.borm.es/services/anuncio/ano/2025/numero/2922/pdf?id=836970" target="_blank" rel="noopener">Precio público de la hora de ayuda a domicilio en Murcia: 17,50 € (BORM, 2025)</a></li>
      <li><a href="https://sede.agenciatributaria.gob.es/Sede/en_gb/ayuda/manuales-videos-folletos/manuales-practicos/manual-especifico-personas-discapacidad/iva/aplicacion-tipos-reducidos/servicios-teleasistencia-ayuda-domicilio-centro-noche.html" target="_blank" rel="noopener">IVA de la ayuda a domicilio (Agencia Tributaria)</a></li>
      <li><a href="https://aiudo.es/cuanto-cobra-cuidador-de-ancianos/" target="_blank" rel="noopener">Aiudo: precios de mercado</a> · <a href="https://aiudo.es/precios/" target="_blank" rel="noopener">Aiudo: qué incluye la cuota</a> · <a href="https://www.qida.es/cuidado-de-ancianos-a-domicilio-precios" target="_blank" rel="noopener">Qida</a></li>
      <li><a href="https://ugt-sp.es/wp-content/uploads/IMPRESCINDIBLES_OCTUBRE_2025_ugt.pdf" target="_blank" rel="noopener">UGT, octubre de 2025: condiciones de las auxiliares</a></li>
      <li><a href="https://laadministracionaldia.inap.es/noticia.asp?id=1136523" target="_blank" rel="noopener">Decreto 3/2015 de la Región de Murcia: autorización y registro</a></li>
      <li><a href="https://www.vidacaixa.es/articulos/jubilacion-y-pensiones/jubilacion-activa" target="_blank" rel="noopener">Jubilación activa en 2026</a></li>
      <li><a href="https://www.boss.healthcare/post/home-care-margins" target="_blank" rel="noopener">EE. UU.: márgenes y ocupación de las agencias</a></li>
      <li><a href="https://activatedinsights.com/articles/why-your-caregivers-are-leaving-to-work-privately-and-what-you-can-do-about-it/" target="_blank" rel="noopener">EE. UU.: por qué los cuidadores se van con el cliente</a></li>
      <li><a href="https://homehealthcarenews.com/2024/08/caregiver-turnover-referral-rejections-continue-to-increase-in-home-care/" target="_blank" rel="noopener">EE. UU.: rotación del 79,2 % y contratación del 12,8 %</a> · <a href="https://www.hcaoa.org/newsletters/activated-insights-benchmarking-report-now-available-member-discount-included" target="_blank" rel="noopener">rotación del 75 % en 2024</a></li>
      <li><a href="https://www.seniorliving.org/basics/corporateseniorcare/seniors-helping-seniors/" target="_blank" rel="noopener">Seniors Helping Seniors: precios al cliente</a> · <a href="https://www.franchisehelp.com/franchises/seniors-helping-seniors" target="_blank" rel="noopener">datos de la franquicia</a></li>
      <li><a href="https://www.dbk.es/es/detalle-nota/servicios-asistenciales-domicilio-2026" target="_blank" rel="noopener">DBK: el mercado español de servicios a domicilio en 2025</a></li>
      <li><a href="https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/derechos-sociales-consumo-agenda-2030/paginas/2026/100426-panel-saad-dependencia.aspx" target="_blank" rel="noopener">Dependencia: personas atendidas y lista de espera</a> · <a href="https://blogs.uned.es/catedraunedfuenlabrada/wp-content/uploads/sites/313/2026/07/XXVI-DICTAMEN-OBSERVATORIO-DE-LA-DEPENDENCIA.pdf" target="_blank" rel="noopener">horas por grado</a></li>
      <li><a href="https://www.plantadoce.com/empresa/qida-incrementa-un-50-su-facturacion-alcanzando-60-millones-de-euros" target="_blank" rel="noopener">Qida: facturación</a> · <a href="https://capital-riesgo.es/es/articles/qida-capta-37-millones-para-acelerar-su-expansi-n-en-el-sector-de-la-atenci-n-domiciliaria/" target="_blank" rel="noopener">ronda de 37 millones</a> · <a href="https://www.alimarket.es/sanidad/noticia/354990/cuideo-alcanza-los-5-m-en-una-ronda-de-financiacion-serie-b--en-la-que-participa-atresmedia" target="_blank" rel="noopener">Cuideo</a></li>
      <li><a href="https://dkv.es/corporativo/noticias/dkv-y-qida-se-alian-para-ofrecer-los-clientes-de-la-aseguradora-una-atencion-domiciliaria" target="_blank" rel="noopener">DKV y Qida</a> · <a href="https://www.grupoaseguranza.com/noticias-de-seguros/catalana-occidente-firma-acuerdo-cuideo-para-ampliar-servicios3" target="_blank" rel="noopener">Catalana Occidente y Cuideo</a> · <a href="https://www.mapfre.es/generacion-senior/" target="_blank" rel="noopener">Mapfre Generación Senior</a></li>
      <li><a href="https://roams.es/actualidad/seguros/seguro-dependencia-sigue-sin-calar-pese-envejecimiento/" target="_blank" rel="noopener">Seguro de dependencia: 92.000 asegurados</a></li>
      <li><a href="https://selectra.es/alarmas/teleasistencia" target="_blank" rel="noopener">Precios de la teleasistencia de Cruz Roja</a> · <a href="https://www.65ymas.com/sociedad/entrevista-con-javier-senent-presidente-de-cruz-roja-espanola_4897_102.html" target="_blank" rel="noopener">Cruz Roja y mayores</a></li>
      <li><a href="https://www.levinassociates.com/?p=130175" target="_blank" rel="noopener">EE. UU.: compras de agencias por fondos en 2026</a> · <a href="https://www.ibisworld.com/united-states/market-size/home-care-providers/1579" target="_blank" rel="noopener">tamaño del mercado</a></li>
      <li><a href="https://www.boe.es/buscar/act.php?id=BOE-A-2026-11474" target="_blank" rel="noopener">Real Decreto 416/2026: jubilación flexible (BOE)</a></li>
      <li><a href="https://www.autonomosyemprendedor.es/autonomos/autonomos-jubilados-pueden-trabajar-cobrar-pension-pagar-cuota-superan-limite/20260916173939055902.html" target="_blank" rel="noopener">Jubilados autónomos por debajo del salario mínimo</a> · <a href="https://www.laboroteca.es/sentencias-compatibilidad-jubilacion-trabajo-por-cuenta-propia-smi/" target="_blank" rel="noopener">sentencias</a></li>
      <li><a href="https://elderecho.com/jubilacion-activa-nueva-regulacion-a-partir-de-1-de-abril/" target="_blank" rel="noopener">Jubilación activa: porcentajes y cotización de solidaridad</a></li>
      <li><a href="https://andaluciainforma.eldiario.es/?p=32810" target="_blank" rel="noopener">Nuevas jubilaciones y pensión media en 2026</a></li>
      <li><a href="https://lexpress-franchise.com/es/franquicia/wayalia/" target="_blank" rel="noopener">Wayalia</a> · <a href="https://lexpress-franchise.com/es/franquicia/cuidabi/" target="_blank" rel="noopener">Cuidabi</a></li>
    </ul>
    <p><b>Sin confirmar, por orden de importancia:</b></p>
    <ol>
      <li>El precio por hora que cobran hoy las agencias privadas en Murcia. No lo publican: hay que pedir tres presupuestos.</li>
      <li>Qué exige exactamente la Comunidad a una empresa que solo atiende a clientes privados.</li>
      <li>La prima del seguro y el tipo de accidentes de trabajo: son estimaciones mías.</li>
      <li>Las cuotas de Cuideo, Qida y Aiudo: son de memoria.</li>
      <li>Los comentarios de Reddit: no he podido leerlos.</li>
      <li>Los nombres de los cinco grandes grupos y los beneficios de Qida y Cuideo: los nombres son de memoria y los beneficios no se publican.</li>
      <li>Cuántas agencias pequeñas y franquicias cierran: no hay dato público.</li>
      <li>El modelo D con jubilados autónomos: los números son míos y la frontera con el falso autónomo necesita el dictamen de un laboralista.</li>
    </ol>
  </div>

  <div class="actions"><button class="btn" data-planfb="cuidado-mayores">💬 Comentar este plan</button><button class="btn" data-plan="">← Volver</button></div>
</div>`;
    },
    mount(root) {
      const box = root.querySelector("#calc"); if (!box) return;
      const p = { ...M };
      const sl = (k, label, min, max, step, unit, fmt) => `<label class="sl"><span>${label}</span><b id="cv-${k}">${fmt(p[k])}${unit}</b><input class="slider" type="range" min="${min}" max="${max}" step="${step}" value="${p[k]}" data-calc="${k}"></label>`;
      const fm = { precio: f2, salario: f2, ocup: f0, horas: f0, fijos: f0 };
      box.innerHTML = sl("precio", "Precio al cliente por hora, sin IVA", 14, 28, 0.5, " €", f2) + sl("salario", "Sueldo bruto por hora del cuidador", 9.85, 14, 0.05, " €", f2) + sl("ocup", "Ocupación", 50, 100, 1, " %", f0) + sl("horas", "Horas facturadas al mes", 200, 8000, 100, " h", f0) + sl("fijos", "Oficina y estructura al mes", 2000, 15000, 250, " €", f0) + `<div id="calcOut"></div>`;
      const out = box.querySelector("#calcOut");
      const paint = () => {
        const chf = costeHoraFact(p), m = p.precio - chf, r = resultado(p);
        const beH = m > 0 ? p.fijos / m : null;
        out.innerHTML = `<div class="kpis">
          <div><small>Coste por hora facturada</small><b>${f2(chf)} €</b></div>
          <div><small>Margen por hora</small><b class="${m < 0 ? "neg" : "pos"}">${sign(m, f2)} € (${sign((m / p.precio) * 100)} %)</b></div>
          <div><small>Resultado al mes</small><b class="${r < 0 ? "neg" : "pos"}">${sign(r)} €</b></div>
          <div><small>Resultado al año</small><b class="${r < 0 ? "neg" : "pos"}">${sign(r * 12)} €</b></div>
          <div><small>Ventas al año</small><b>${f0(p.horas * p.precio * 12)} €</b></div>
          <div><small>Horas para no perder</small><b>${beH ? f0(beH) + " h al mes" : "nunca"}</b></div>
          <div><small>Clientes de 12 h/semana</small><b>${f0(p.horas / 52)}</b></div>
          <div><small>Cuidadores de 25 h/semana</small><b>${f0(p.horas / (p.ocup / 100) / 108)}</b></div>
        </div>
        <p class="muted" style="font-size:.8rem">De cada ${f2(p.precio)} € que ingresas: ${f2(p.salario)} € son sueldo bruto, ${f2(p.salario * p.ss)} € Seguridad Social, ${f2(costeHoraPagada(p) - p.salario * (1 + p.ss))} € bajas y gastos, ${f2(chf - costeHoraPagada(p))} € horas pagadas sin facturar.</p>
        ${chartReparto(p)}`;
      };
      box.addEventListener("input", (e) => { const k = e.target.dataset.calc; if (!k) return; p[k] = Number(e.target.value); box.querySelector("#cv-" + k).textContent = fm[k](p[k]) + (k === "ocup" ? " %" : k === "horas" ? " h" : " €"); paint(); });
      paint();
    },
  };

  window.RADAR_PLANES = [cuidado];
})();
