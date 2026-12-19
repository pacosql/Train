// Slide visuals for Severalnines Prep.
// visuals.json maps "<lessonId>:<slideIndex>" to a spec {t: type, ...}; this file turns a spec into HTML/SVG.
// The page re-fetches visuals.json (and this file, when its "code" number changes) while you listen,
// so new visuals appear without reloading. Brand icons come from logos.js (window.S9_LOGOS).
window.S9_VIZ_CODE = 5;
(function () {
  const LG = () => window.S9_LOGOS || {};
  const e = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const D = (i, base = 0.35, step = 0.35) => `animation-delay:${(base + i * step).toFixed(2)}s`;

  // A logo as HTML: the icon, or a coloured text badge when there is no icon.
  function logo(k, cls = "") {
    const g = LG()[k];
    if (!g) return `<span class="vz-badge ${cls}" style="--c:#8aa"><span>${e(String(k).slice(0, 3))}</span></span>`;
    if (g.d) return `<svg class="vz-ic ${cls}" viewBox="0 0 24 24" aria-label="${e(g.n)}"><path fill="${g.c}" d="${g.d}"/></svg>`;
    return `<span class="vz-badge ${cls}" style="--c:${g.c}"><span>${e(g.t)}</span></span>`;
  }
  const lname = (k) => (LG()[k] || {}).n || k;
  // A logo inside an SVG drawing, centred at (x, y) with size s.
  function slogo(k, x, y, s) {
    const g = LG()[k];
    if (g && g.d) return `<svg x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" viewBox="0 0 24 24"><path fill="${g.c}" d="${g.d}"/></svg>`;
    const c = g ? g.c : "#8aa", t = g ? g.t : String(k).slice(0, 3);
    return `<g><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.22}" fill="${c}" opacity=".18" stroke="${c}"/><text x="${x}" y="${y + s * 0.13}" text-anchor="middle" font-size="${s * (t.length > 2 ? 0.3 : 0.4)}" font-weight="800" fill="${c}">${e(t)}</text></g>`;
  }
  const items = (a) => (a || []).map((x) => (typeof x === "string" ? (LG()[x] ? { k: x } : { l: x }) : x));

  // ---------- server drawings ----------
  // A database server: a rounded box with a disk icon and the engine logo.
  function server(x, y, o = {}) {
    const w = o.w || 74, h = o.h || 62, c = o.c || "#00a3e0", cls = o.cls || "", st = o.style || "";
    return `<g class="vz-pop ${cls}" style="${st}">
      <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="10" fill="#17202e" stroke="${c}" stroke-width="2"/>
      ${o.k ? slogo(o.k, x, y - 6, 26) : `<g fill="none" stroke="${c}" stroke-width="2"><ellipse cx="${x}" cy="${y - 14}" rx="14" ry="5"/><path d="M${x - 14} ${y - 14}v20c0 3 6 5 14 5s14-2 14-5v-20"/></g>`}
      <text x="${x}" y="${y + h / 2 - 7}" text-anchor="middle" font-size="11" font-weight="700" fill="#cfe3f5">${e(o.label || "")}</text>
      ${o.role ? `<rect x="${x - (o.role.length * 3.4 + 8)}" y="${y - h / 2 - 9}" width="${o.role.length * 6.8 + 16}" height="16" rx="8" fill="${o.rc || c}"/><text x="${x}" y="${y - h / 2 + 3}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0b1320">${e(o.role)}</text>` : ""}
    </g>`;
  }
  const arrow = (x1, y1, x2, y2, o = {}) => `<line class="vz-flowline ${o.cls || ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || "#00a3e0"}" stroke-width="${o.w || 2.5}" marker-end="url(#vzA${o.m || ""})" style="${o.style || ""}"/>`;
  const defs = `<defs>
    <marker id="vzA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#00a3e0"/></marker>
    <marker id="vzAg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#3ddc97"/></marker>
    <marker id="vzAo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffb020"/></marker>
    <marker id="vzAr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff5a5a"/></marker>
  </defs>`;
  const app = (x, y, label = "App") => `<g class="vz-pop"><rect x="${x - 34}" y="${y - 16}" width="68" height="32" rx="8" fill="#22314a" stroke="#7fa7d9"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="12" font-weight="700" fill="#dce9f7">${e(label)}</text></g>`;
  const cap = (x, y, t, c = "#9fb3c8", s = 11) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" fill="${c}">${e(t)}</text>`;

  function ha(s) {
    const k = s.db, m = s.mode || "replication", W = 400, H = 260;
    let g = "";
    if (m === "replication" || m === "failover") {
      const f = m === "failover";
      g += app(200, 28, s.app || "App");
      g += server(200, 118, { k, role: "PRIMARY", label: f ? "fails" : "writes", c: f ? "#ff5a5a" : "#00a3e0", rc: f ? "#ff5a5a" : "#00a3e0", cls: f ? "vz-fail" : "" });
      g += server(90, 214, { k, role: f ? "NEW PRIMARY" : "REPLICA", label: "reads", c: f ? "#3ddc97" : "#5d7a99", rc: f ? "#3ddc97" : "#5d7a99", cls: f ? "vz-promote" : "", w: f ? 86 : 74 });
      g += server(310, 214, { k, role: "REPLICA", label: "reads", c: "#5d7a99", rc: "#5d7a99" });
      g += arrow(200, 46, 200, 80, { cls: f ? "vz-cut" : "" });
      if (f) g += `<path class="vz-flowline vz-late" d="M170 40 C 100 60, 80 120, 88 176" fill="none" stroke="#3ddc97" stroke-width="2.5" marker-end="url(#vzAg)"/>` + cap(60, 120, "auto failover", "#3ddc97", 11);
      g += arrow(170, 148, 112, 178, { cls: f ? "vz-cut" : "", c: "#5d7a99" }) + arrow(230, 148, 288, 178, { c: "#5d7a99", cls: f ? "vz-cut" : "" });
      if (f) g += `<g class="vz-x"><line x1="176" y1="94" x2="224" y2="142" stroke="#ff5a5a" stroke-width="6"/><line x1="224" y1="94" x2="176" y2="142" stroke="#ff5a5a" stroke-width="6"/></g>`;
      else g += cap(338, 160, "replication", "#7f95ad");
    } else if (m === "galera") {
      g += app(200, 26, s.app || "App");
      const P = [[200, 112], [92, 214], [308, 214]];
      g += `<polygon class="vz-ring" points="200,112 92,214 308,214" fill="none" stroke="#e5a33a" stroke-width="2.5" stroke-dasharray="7 6"/>`;
      P.forEach(([x, y], i) => (g += server(x, y, { k, role: "WRITE", label: `node ${i + 1}`, c: "#e5a33a", rc: "#e5a33a", style: D(i) })));
      g += cap(200, 186, "synchronous replication", "#e5a33a", 11) + arrow(200, 44, 200, 76);
      g += `<path class="vz-flowline" d="M176 34 C 110 40, 80 120, 86 176" fill="none" stroke="#00a3e0" stroke-width="2" marker-end="url(#vzA)"/><path class="vz-flowline" d="M224 34 C 290 40, 320 120, 314 176" fill="none" stroke="#00a3e0" stroke-width="2" marker-end="url(#vzA)"/>`;
    } else if (m === "dr") {
      const R = (x, t, sub) => `<g class="vz-pop"><rect x="${x - 88}" y="40" width="176" height="200" rx="16" fill="#101826" stroke="#33465f" stroke-dasharray="5 5"/><text x="${x}" y="62" text-anchor="middle" font-size="13" font-weight="800" fill="#cfe3f5">${e(t)}</text><text x="${x}" y="78" text-anchor="middle" font-size="10" fill="#8aa0b8">${e(sub)}</text></g>`;
      g += R(100, s.a || "Region A", s.as || "primary site") + R(300, s.b || "Region B", s.bs || "disaster recovery site");
      g += server(100, 128, { k, role: "PRIMARY", label: "live" }) + server(100, 206, { k, role: "REPLICA", label: "local HA", c: "#5d7a99", rc: "#5d7a99", style: D(1) });
      g += server(300, 128, { k, role: "STANDBY", label: "ready", c: "#3ddc97", rc: "#3ddc97", style: D(2) }) + server(300, 206, { k, label: "backups", c: "#5d7a99", style: D(3) });
      g += arrow(140, 128, 256, 128, { c: "#ffb020", m: "o" }) + cap(200, 118, "async copy", "#ffb020", 11) + arrow(100, 160, 100, 172, { c: "#5d7a99" });
      g += cap(200, 22, s.note || "RPO: how much data you can lose · RTO: how fast you are back", "#9fb3c8", 11);
    } else if (m === "backup") {
      g += server(60, 120, { k, label: "database" });
      const B = (x, ic, t, i) => `<g class="vz-pop" style="${D(i)}"><circle cx="${x}" cy="120" r="30" fill="#17202e" stroke="#00a3e0" stroke-width="2"/><text x="${x}" y="130" text-anchor="middle" font-size="26">${ic}</text><text x="${x}" y="172" text-anchor="middle" font-size="11.5" font-weight="700" fill="#cfe3f5">${e(t)}</text></g>`;
      g += B(150, "💾", "backup", 1) + B(240, "☁️", "copy offsite", 2) + B(330, "✅", "verify restore", 3);
      g += arrow(100, 120, 116, 120) + arrow(182, 120, 206, 120) + arrow(272, 120, 296, 120);
      g += cap(200, 222, s.note || "A backup you have never restored is only a hope", "#9fb3c8", 12);
    } else if (m === "lb") {
      g += app(200, 26, s.app || "App");
      g += `<g class="vz-pop"><rect x="130" y="76" width="140" height="38" rx="19" fill="#1d2a3d" stroke="#ffb020" stroke-width="2"/><text x="200" y="100" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffcf70">${e(s.lb || "Load balancer")}</text></g>`;
      g += arrow(200, 44, 200, 72, { c: "#ffb020", m: "o" });
      [[80, "PRIMARY", "#00a3e0"], [200, "REPLICA", "#5d7a99"], [320, "REPLICA", "#5d7a99"]].forEach(([x, r, c], i) => (g += server(x, 200, { k, role: r, c, rc: c, label: i ? "reads" : "writes", style: D(i + 1) }) + arrow(200, 116, x, 164, { c: "#ffb020", m: "o" })));
    }
    return `<svg class="vz-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${defs}${g}</svg>`;
  }

  // Hub: one product in the middle, everything it manages around it.
  function hub(s) {
    const it = items(s.items), n = it.length, cx = 200, cy = 130, R = n > 8 ? 108 : 98;
    let g = defs;
    it.forEach((x, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n, px = cx + R * 1.45 * Math.cos(a), py = cy + R * Math.sin(a);
      g += `<line class="vz-flowline" x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#2c4a66" stroke-width="2" style="${D(i, 0.4, 0.12)}"/>`;
      g += `<g class="vz-pop" style="${D(i, 0.4, 0.12)}"><circle cx="${px}" cy="${py}" r="23" fill="#121b28" stroke="#2c4a66"/>${x.k ? slogo(x.k, px, py, 26) : ""}<text x="${px}" y="${py + 35}" text-anchor="middle" font-size="10" font-weight="700" fill="#cfe3f5">${e(x.l || lname(x.k))}</text></g>`;
    });
    const c = s.center || "cc";
    g += `<g class="vz-pop"><circle cx="${cx}" cy="${cy}" r="40" fill="#0e2338" stroke="#00a3e0" stroke-width="3" class="vz-pulse"/>${LG()[c] ? slogo(c, cx, cy - 6, 34) : ""}<text x="${cx}" y="${cy + (LG()[c] ? 24 : 5)}" text-anchor="middle" font-size="${LG()[c] ? 10 : 12}" font-weight="800" fill="#e8f4ff">${e(s.label || lname(c))}</text></g>`;
    return `<svg class="vz-svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid meet">${g}</svg>`;
  }

  // Control plane / data plane picture (CCX-style architectures).
  function planes(s) {
    const t = s.top || { l: "Control plane", s: "stateless services on your Kubernetes" }, dbs = s.dbs || ["mysql", "postgres", "mariadb", "valkey", "sqlserver"];
    const clouds = s.clouds || ["openstack", "vmware", "cloudstack", "aws", "gcp"];
    let g = defs;
    g += `<g class="vz-pop"><rect x="70" y="8" width="260" height="34" rx="17" fill="#1d2a3d" stroke="#7fa7d9"/><text x="200" y="30" text-anchor="middle" font-size="12.5" font-weight="800" fill="#dce9f7">👩‍💻 ${e(s.users || "Customers: portal, API, Terraform")}</text></g>`;
    g += arrow(200, 44, 200, 64);
    g += `<g class="vz-pop" style="${D(1)}"><rect x="30" y="68" width="340" height="62" rx="14" fill="#0e2338" stroke="#00a3e0" stroke-width="2"/><text x="200" y="90" text-anchor="middle" font-size="13" font-weight="800" fill="#e8f4ff">${e(t.l)}</text><text x="200" y="106" text-anchor="middle" font-size="10.5" fill="#9fc7e8">${e(t.s)}</text>${slogo("kubernetes", 56, 99, 26)}${slogo(s.brand || "ccx", 344, 99, 28)}</g>`;
    g += arrow(200, 132, 200, 150);
    g += `<g class="vz-pop" style="${D(2)}"><rect x="30" y="154" width="340" height="62" rx="14" fill="#101826" stroke="#3ddc97" stroke-width="2"/><text x="44" y="170" font-size="10.5" font-weight="800" fill="#3ddc97">${e(s.bottom || "Data plane: database clusters on dedicated VMs")}</text></g>`;
    dbs.forEach((k, i) => (g += `<g class="vz-pop" style="${D(i, 1.2, 0.15)}">${slogo(k, 70 + i * (260 / Math.max(1, dbs.length - 1)), 194, 26)}</g>`));
    g += `<text x="200" y="236" text-anchor="middle" font-size="10" fill="#8aa0b8">runs on</text>`;
    clouds.forEach((k, i) => (g += `<g class="vz-pop" style="${D(i, 1.8, 0.12)}">${slogo(k, 200 - ((clouds.length - 1) * 30) / 2 + i * 30, 250, 18)}</g>`));
    return `<svg class="vz-svg" viewBox="0 0 400 262" preserveAspectRatio="xMidYMid meet">${g}</svg>`;
  }

  // ---------- HTML renderers ----------
  const R = {
    ha, hub, planes,
    logos(s) {
      const groups = s.groups || [{ items: s.items }], n = groups.reduce((a, g) => a + g.items.length, 0);
      return `<div class="vz-logos ${n > 5 ? "vz-sm" : ""}">${groups.map((gr, gi) => `${gr.t ? `<div class="vz-gt">${e(gr.t)}</div>` : ""}<div class="vz-lg">${items(gr.items).map((x, i) => `<div class="vz-lc vz-pop" style="${D(i + gi * 3, 0.3, 0.12)}">${x.k ? logo(x.k) : `<span class="vz-emo">${e(x.i || "•")}</span>`}<b>${e(x.l || lname(x.k))}</b>${x.s ? `<i>${e(x.s)}</i>` : ""}</div>`).join("")}</div>`).join("")}</div>`;
    },
    grid(s) {
      return `<div class="vz-grid ${s.cols ? "c" + s.cols : ""}">${items(s.items).map((x, i) => `<div class="vz-tile vz-pop" style="${D(i, 0.3, s.fast ? 0.08 : 0.15)};${x.c ? `--c:${x.c}` : ""}">${x.k ? logo(x.k) : `<span class="vz-emo">${e(x.i || "")}</span>`}<b>${e(x.l || lname(x.k))}</b>${x.s ? `<i>${e(x.s)}</i>` : ""}</div>`).join("")}</div>`;
    },
    flow(s) {
      const st = items(s.steps);
      return `<div class="vz-flow ${s.v ? "v" : ""}">${st.map((x, i) => `${i ? `<span class="vz-arr vz-pop" style="${D(i, 0.2, 0.45)}">➜</span>` : ""}<div class="vz-step vz-pop" style="${D(i, 0.35, 0.45)};${x.c ? `--c:${x.c}` : ""}">${x.k ? logo(x.k) : x.i ? `<span class="vz-emo">${e(x.i)}</span>` : `<span class="vz-num">${i + 1}</span>`}<b>${e(x.l || lname(x.k))}</b>${x.s ? `<i>${e(x.s)}</i>` : ""}</div>`).join("")}</div>`;
    },
    cycle(s) {
      const st = items(s.steps), n = st.length, cx = 200, cy = 128, r = 92;
      let g = defs + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#2c4a66" stroke-width="3" stroke-dasharray="6 7" class="vz-spin"/>`;
      if (s.center) g += `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#e8f4ff">${e(s.center)}</text>`;
      st.forEach((x, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n, px = cx + r * 1.3 * Math.cos(a), py = cy + r * Math.sin(a);
        g += `<g class="vz-pop" style="${D(i, 0.3, 0.3)}"><rect x="${px - 52}" y="${py - 22}" width="104" height="44" rx="12" fill="#13233a" stroke="#00a3e0"/><text x="${px}" y="${py - 3}" text-anchor="middle" font-size="15">${e(x.i || "")}</text><text x="${px}" y="${py + 14}" text-anchor="middle" font-size="11" font-weight="800" fill="#e8f4ff">${e(x.l)}</text></g>`;
      });
      return `<svg class="vz-svg" viewBox="0 0 400 256" preserveAspectRatio="xMidYMid meet">${g}</svg>`;
    },
    stack(s) {
      return `<div class="vz-stack">${(s.layers || []).map((x, i, a) => `<div class="vz-layer vz-slide" style="${D(a.length - 1 - i, 0.3, 0.3)};--c:${x.c || ["#00a3e0", "#19c3a6", "#7b8cff", "#ffb020", "#ff7a59", "#a87bff"][i % 6]}">${x.k ? logo(x.k) : x.i ? `<span class="vz-emo">${e(x.i)}</span>` : ""}<b>${e(x.l)}</b>${x.s ? `<i>${e(x.s)}</i>` : ""}${x.logos ? `<span class="vz-ll">${x.logos.map((k) => logo(k)).join("")}</span>` : ""}</div>`).join("")}</div>`;
    },
    stats(s) {
      return `<div class="vz-stats">${(s.items || []).map((x, i) => `<div class="vz-stat vz-pop" style="${D(i, 0.3, 0.4)};${x.c ? `--c:${x.c}` : ""}"><b style="font-size:${String(x.n).length <= 4 ? 12 : String(x.n).length <= 6 ? 9.5 : 7.5}cqmin">${e(x.n)}</b><span>${e(x.l)}</span></div>`).join("")}</div>`;
    },
    bars(s) {
      const max = Math.max(...(s.items || []).map((x) => x.v));
      return `<div class="vz-bars">${s.title ? `<div class="vz-gt">${e(s.title)}</div>` : ""}${(s.items || []).map((x, i) => `<div class="vz-bar"><span class="vz-bl">${x.k ? logo(x.k) : ""}${e(x.l)}</span><span class="vz-bt"><span class="vz-bf" style="width:${(100 * x.v) / max}%;${D(i, 0.3, 0.25)};${x.c ? `--c:${x.c}` : ""}"></span><em style="${D(i, 0.8, 0.25)}">${e(x.t ?? x.v)}</em></span></div>`).join("")}</div>`;
    },
    vs(s) {
      const col = (c, i) => `<div class="vz-col vz-pop" style="${D(i, 0.3, 0.6)};--c:${c.c || (i ? "#3ddc97" : "#ff7a59")}"><div class="vz-ch">${c.k ? logo(c.k) : c.i ? `<span class="vz-emo">${e(c.i)}</span>` : ""}<b>${e(c.t)}</b></div>${(c.items || []).map((x, j) => `<div class="vz-ci vz-pop" style="${D(j, 0.6 + i * 0.6, 0.25)}">${e(x)}</div>`).join("")}</div>`;
      return `<div class="vz-vs">${col(s.a, 0)}<div class="vz-vsx">${e(s.mid || "vs")}</div>${col(s.b, 1)}</div>`;
    },
    map(s) {
      const groups = s.groups || [{ items: s.items }], n = groups.reduce((a, g) => a + g.items.length, 0);
      return `<div class="vz-logos ${n > 5 ? "vz-sm" : ""}">${groups.map((gr, gi) => `${gr.t ? `<div class="vz-gt">${e(gr.t)}</div>` : ""}<div class="vz-lg">${gr.items.map((x, i) => `<div class="vz-lc vz-pop ${x.gap ? "vz-gap" : ""}" style="${D(i + gi * 2, 0.3, 0.1)}"><span class="vz-flag">${e(x.f)}</span><b>${e(x.l)}</b>${x.s ? `<i>${e(x.s)}</i>` : ""}</div>`).join("")}</div>`).join("")}</div>`;
    },
    timeline(s) {
      return `<div class="vz-tl">${(s.items || []).map((x, i) => `<div class="vz-tli vz-pop" style="${D(i, 0.3, 0.3)}"><span class="vz-ty">${e(x.y)}</span><span class="vz-td"></span><span class="vz-tt">${x.i ? e(x.i) + " " : ""}${e(x.l)}</span></div>`).join("")}</div>`;
    },
    quote(s) {
      return `<div class="vz-quote vz-pop"><div class="vz-qm">“</div><div class="vz-qt">${e(s.q)}</div>${s.by ? `<div class="vz-qb">${e(s.by)}</div>` : ""}</div>`;
    },
    people(s) {
      return `<div class="vz-grid c${Math.min(3, (s.items || []).length)}">${(s.items || []).map((x, i) => `<div class="vz-tile vz-pop vz-person" style="${D(i, 0.3, 0.2)}">${x.img ? `<img src="${e(x.img)}" alt="">` : `<span class="vz-emo">${e(x.i || "👤")}</span>`}<b>${e(x.l)}</b>${x.s ? `<i>${e(x.s)}</i>` : ""}</div>`).join("")}</div>`;
    },
    funnel(s) {
      const n = (s.steps || []).length;
      return `<div class="vz-funnel">${(s.steps || []).map((x, i) => `<div class="vz-fs vz-pop" style="width:${100 - (i * 55) / Math.max(1, n - 1)}%;${D(i, 0.3, 0.35)};--c:${["#00a3e0", "#19c3a6", "#7b8cff", "#ffb020", "#ff7a59", "#3ddc97"][i % 6]}"><b>${e(x.l || x)}</b>${x.s ? `<i>${e(x.s)}</i>` : ""}</div>`).join("")}</div>`;
    },
  };

  window.S9_VIZ = function (spec) {
    if (!spec) return "";
    const list = Array.isArray(spec) ? spec : [spec];
    try { return list.map((s) => (R[s.t] ? `<div class="vz vzt-${s.t}">${s.title && !["bars"].includes(s.t) ? `<div class="vz-h">${e(s.title)}</div>` : ""}${R[s.t](s)}${s.cap ? `<div class="vz-cap">${e(s.cap)}</div>` : ""}</div>` : "")).join(""); }
    catch (err) { console.warn("viz", err); return ""; }
  };
  window.S9_VIZ_CSS = `
  .viz { flex:1 1 0; min-width:0; min-height:0; display:flex; flex-direction:column; gap:1.5cqmin; container-type:size; position:relative; }
  .vz { flex:1 1 0; min-height:0; display:flex; flex-direction:column; justify-content:center; gap:2cqmin; }
  .vz-h { color:var(--o); font-weight:800; font-size:4.6cqmin; text-transform:uppercase; letter-spacing:.06em; text-align:center; }
  .vz-cap { color:#9fb3c8; font-size:4.4cqmin; text-align:center; }
  .vz-svg { width:100%; height:100%; min-height:0; flex:1 1 0; font-family:inherit; }
  .vz-ic { width:1em; height:1em; flex:none; }
  .vz-badge { display:inline-grid; place-items:center; min-width:1em; height:1em; padding:0 .1em; box-sizing:border-box; border-radius:.22em; border:.05em solid var(--c); color:var(--c); background:color-mix(in srgb, var(--c) 16%, transparent); font-weight:800; line-height:1; flex:none; }
  .vz-badge > span { font-size:.4em; }
  .vz-emo { font-size:1em; line-height:1; }
  .vz-pop { opacity:0; animation:vzPop .55s cubic-bezier(.2,.9,.3,1.3) both; transform-box:fill-box; transform-origin:center; }
  .vz-slide { opacity:0; animation:vzSlide .55s ease both; }
  @keyframes vzPop { from { opacity:0; transform:scale(.6); } to { opacity:1; transform:none; } }
  @keyframes vzSlide { from { opacity:0; transform:translateY(-40%); } to { opacity:1; transform:none; } }
  .vz-flowline { stroke-dasharray:6 6; animation:vzDash 1s linear infinite; }
  @keyframes vzDash { to { stroke-dashoffset:-24; } }
  .vz-pulse { animation:vzPulse 2.4s ease-in-out infinite; }
  @keyframes vzPulse { 50% { stroke-width:6; stroke-opacity:.6; } }
  .vz-spin { animation:vzDash 1.6s linear infinite; }
  .vz-ring { animation:vzDash 1.2s linear infinite; }
  .vz-fail { animation:vzPop .5s both, vzFail 1s 1.6s both; }
  @keyframes vzFail { to { opacity:.35; } }
  .vz-x { opacity:0; animation:vzPop .4s 1.8s both; }
  .vz-cut { animation:vzDash 1s linear infinite, vzFail .6s 1.8s both; }
  .vz-late { opacity:0; animation:vzPop .4s 2.6s both, vzDash 1s linear infinite; }
  .vz-promote rect:first-child { animation:vzGlow 1.4s 2.6s ease-in-out infinite; }
  @keyframes vzGlow { 50% { stroke-width:5; } }
  .vz-logos { display:flex; flex-direction:column; gap:2.5cqmin; justify-content:center; height:100%; }
  .vz-gt { color:#8fb2d1; font-weight:800; font-size:4.4cqmin; text-transform:uppercase; letter-spacing:.06em; }
  .vz-lg { display:flex; flex-wrap:wrap; gap:2.4cqmin; justify-content:center; }
  .vz-lc { display:flex; flex-direction:column; align-items:center; gap:1cqmin; min-width:17cqmin; padding:2.2cqmin 2cqmin; border-radius:2.6cqmin; background:#121b28; border:1px solid #23344a; }
  .vz-lc .vz-ic, .vz-lc .vz-badge, .vz-lc .vz-emo, .vz-flag { font-size:10cqmin; }
  .vz-lc b { font-size:4.2cqmin; color:#e6eef7; text-align:center; } .vz-lc i, .vz-tile i, .vz-step i, .vz-layer i { font-style:normal; color:#94a9bf; font-size:3.5cqmin; text-align:center; }
  .vz-sm { gap:1.6cqmin; } .vz-sm .vz-lg { gap:1.6cqmin; } .vz-sm .vz-lc { min-width:14cqmin; padding:1.4cqmin 1.4cqmin; }
  .vz-sm .vz-lc .vz-ic, .vz-sm .vz-lc .vz-badge, .vz-sm .vz-lc .vz-emo, .vz-sm .vz-flag { font-size:7cqmin; } .vz-sm .vz-lc b { font-size:3.6cqmin; } .vz-sm .vz-lc i { font-size:3.1cqmin; }
  .vz-gap { border-style:dashed; border-color:#ffb020; } .vz-gap b { color:#ffcf70; }
  .vz-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:2.4cqmin; align-content:center; height:100%; }
  .vz-grid.c2 { grid-template-columns:repeat(2, 1fr); } .vz-grid.c4 { grid-template-columns:repeat(4, 1fr); } .vz-grid.c1 { grid-template-columns:1fr; }
  .vz-tile { --c:#00a3e0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1.2cqmin; padding:2.4cqmin 1.6cqmin; border-radius:2.6cqmin; background:color-mix(in srgb, var(--c) 10%, #111a26); border:1px solid color-mix(in srgb, var(--c) 45%, transparent); text-align:center; }
  .vz-tile .vz-ic, .vz-tile .vz-badge, .vz-tile .vz-emo { font-size:9cqmin; }
  .vz-tile b { font-size:4.3cqmin; color:#eef5fc; line-height:1.15; }
  .vz-person img { width:20cqmin; height:20cqmin; border-radius:50%; object-fit:cover; border:2px solid var(--o); }
  .vz-flow { display:flex; align-items:center; justify-content:center; gap:1.4cqmin; flex-wrap:wrap; height:100%; align-content:center; }
  .vz-flow.v { flex-direction:column; flex-wrap:nowrap; }
  .vz-flow.v .vz-arr { transform:rotate(90deg); }
  .vz-step { --c:#00a3e0; display:flex; flex-direction:column; align-items:center; gap:1cqmin; padding:2.4cqmin 2cqmin; min-width:19cqmin; max-width:30cqmin; border-radius:2.6cqmin; background:color-mix(in srgb, var(--c) 12%, #111a26); border:1.5px solid var(--c); text-align:center; }
  .vz-flow.v .vz-step { flex-direction:row; max-width:none; width:80%; padding:1.4cqmin 2.4cqmin; gap:2.4cqmin; text-align:left; }
  .vz-step .vz-ic, .vz-step .vz-badge, .vz-step .vz-emo { font-size:8cqmin; }
  .vz-step b { font-size:4.4cqmin; color:#eef5fc; line-height:1.15; }
  .vz-num { display:grid; place-items:center; width:7cqmin; height:7cqmin; border-radius:50%; background:var(--c); color:#0b1320; font-weight:800; font-size:4.2cqmin; }
  .vz-arr { color:var(--o); font-size:6cqmin; }
  .vz-stack { display:flex; flex-direction:column; gap:1.6cqmin; justify-content:center; height:100%; }
  .vz-layer { --c:#00a3e0; display:flex; align-items:center; gap:2.4cqmin; padding:2.2cqmin 3cqmin; border-radius:2.4cqmin; background:color-mix(in srgb, var(--c) 16%, #111a26); border-left:1.4cqmin solid var(--c); }
  .vz-layer .vz-ic, .vz-layer .vz-badge, .vz-layer .vz-emo { font-size:7cqmin; }
  .vz-layer b { font-size:4.6cqmin; color:#eef5fc; } .vz-layer i { margin-left:auto; text-align:right; }
  .vz-ll { display:flex; gap:1.2cqmin; margin-left:auto; } .vz-ll .vz-ic, .vz-ll .vz-badge { font-size:6cqmin; }
  .vz-stats { display:grid; grid-template-columns:repeat(auto-fit, minmax(38cqmin, 1fr)); gap:2.6cqmin; align-content:center; height:100%; }
  .vz-stat { --c:var(--o); padding:3cqmin; border-radius:3cqmin; background:#111a26; border:1px solid #23344a; text-align:center; }
  .vz-stat b { display:block; font-size:12cqmin; color:var(--c); line-height:1; font-weight:800; }
  .vz-stat span { display:block; margin-top:1.4cqmin; font-size:4.3cqmin; color:#cfe0f0; }
  .vz-bars { display:flex; flex-direction:column; gap:2.4cqmin; justify-content:center; height:100%; }
  .vz-bar { display:grid; grid-template-columns:34cqmin 1fr; align-items:center; gap:2cqmin; }
  .vz-bl { display:flex; align-items:center; gap:1.4cqmin; font-size:4.3cqmin; color:#e6eef7; font-weight:700; } .vz-bl .vz-ic, .vz-bl .vz-badge { font-size:6cqmin; }
  .vz-bt { position:relative; height:9cqmin; background:#141e2b; border-radius:1.4cqmin; overflow:hidden; }
  .vz-bf { --c:var(--o); position:absolute; inset:0 auto 0 0; background:linear-gradient(90deg, color-mix(in srgb, var(--c) 60%, transparent), var(--c)); border-radius:1.4cqmin; transform-origin:left; animation:vzGrow 1s cubic-bezier(.2,.8,.2,1) both; }
  .vz-bt em { position:absolute; right:1.6cqmin; top:0; bottom:0; display:flex; align-items:center; text-shadow:0 1px 3px #000; font-style:normal; font-weight:800; font-size:4.2cqmin; color:#fff; opacity:0; animation:vzPop .4s both; }
  @keyframes vzGrow { from { transform:scaleX(0); } }
  .vz-vs { display:grid; grid-template-columns:1fr auto 1fr; gap:2cqmin; align-items:stretch; height:100%; align-content:center; }
  .vz-col { --c:#00a3e0; display:flex; flex-direction:column; gap:1.6cqmin; padding:2.6cqmin; border-radius:2.6cqmin; background:color-mix(in srgb, var(--c) 10%, #111a26); border-top:1cqmin solid var(--c); }
  .vz-ch { display:flex; align-items:center; gap:1.6cqmin; } .vz-ch b { font-size:5cqmin; color:var(--c); } .vz-ch .vz-ic, .vz-ch .vz-badge, .vz-ch .vz-emo { font-size:7cqmin; }
  .vz-ci { font-size:4.1cqmin; color:#dfe9f3; padding-left:2.6cqmin; position:relative; line-height:1.2; } .vz-ci::before { content:""; position:absolute; left:0; top:.45em; width:1.3cqmin; height:1.3cqmin; border-radius:50%; background:var(--c); }
  .vz-vsx { align-self:center; font-weight:800; color:#7f95ad; font-size:5cqmin; }
  .vz-tl { position:relative; display:flex; flex-direction:column; gap:2.2cqmin; justify-content:center; height:100%; padding-left:2cqmin; }
  .vz-tl::before { content:""; position:absolute; left:calc(2cqmin + 17cqmin + 1.6cqmin); top:4%; bottom:4%; width:.7cqmin; background:linear-gradient(var(--o), #2c4a66); border-radius:1cqmin; }
  .vz-tli { display:grid; grid-template-columns:17cqmin 4cqmin 1fr; align-items:center; gap:1.4cqmin; }
  .vz-ty { font-weight:800; color:var(--o); font-size:4.6cqmin; text-align:right; } .vz-td { width:3.4cqmin; height:3.4cqmin; border-radius:50%; background:var(--o); box-shadow:0 0 0 1cqmin #0f0f12; justify-self:center; z-index:1; }
  .vz-tt { font-size:4.2cqmin; color:#e6eef7; line-height:1.2; }
  .vz-quote { display:flex; flex-direction:column; justify-content:center; height:100%; padding:2cqmin 4cqmin; border-left:1.2cqmin solid var(--o); }
  .vz-qm { font-size:24cqmin; line-height:.6; color:var(--o); opacity:.5; } .vz-qt { font-size:7cqmin; line-height:1.2; font-weight:700; color:#eef5fc; } .vz-qb { margin-top:2.4cqmin; color:#9fb3c8; font-size:4.4cqmin; }
  .vz-funnel { display:flex; flex-direction:column; align-items:center; gap:1.4cqmin; justify-content:center; height:100%; }
  .vz-fs { --c:#00a3e0; display:flex; flex-direction:column; align-items:center; padding:1.8cqmin; border-radius:2cqmin; background:color-mix(in srgb, var(--c) 25%, #111a26); border:1px solid var(--c); text-align:center; }
  .vz-fs b { font-size:4.4cqmin; color:#fff; } .vz-fs i { font-style:normal; font-size:3.5cqmin; color:#cfe0f0; }
  `;
})();
