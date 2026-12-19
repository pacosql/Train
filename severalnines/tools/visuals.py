"""Visuals per slide for Severalnines Prep. Run: python3 severalnines/tools/visuals.py  ->  severalnines/visuals.json
Keys are "<lessonId>:<slideIndex>". Types are rendered by viz.js: ha, hub, planes, logos, grid, flow, cycle, stack,
stats, bars, vs, map, timeline, quote, people, funnel. A slide may also take a list of specs (stacked)."""
import json, pathlib

CODE = 5    # bump when viz.js changes (and set window.S9_VIZ_CODE in viz.js to the same number)
LOGOS = 1   # bump when logos.js changes (tools/logos.py writes window.S9_LOGOS_CODE)
V = {}
def add(lid, *specs):
    for i, s in enumerate(specs):
        if s: V[f"{lid}:{i}"] = s

T = lambda k: f"icons/team/{k}.jpg"
ENGINES = ["mysql", "mariadb", "galera", "postgres", "timescale", "mongodb", "sqlserver", "redis", "valkey", "elasticsearch", "clickhouse"]

# ---------------- ClusterControl, CCX ----------------
add("cc-1",
    {"t": "hub", "center": "cc", "items": ["mysql", "postgres", "mariadb", "mongodb", "sqlserver", "valkey", {"k": "kubernetes", "l": "Kubernetes"}, {"k": "aws", "l": "Any cloud"}, {"l": "On-prem", "k": "linux"}]},
    {"t": "grid", "cols": 4, "fast": 1, "items": [{"i": "🚀", "l": "Deploy"}, {"i": "🔒", "l": "Secure"}, {"i": "💾", "l": "Backup"}, {"i": "📈", "l": "Scale"}, {"i": "🔁", "l": "Failover"}, {"i": "👀", "l": "Observe"}, {"i": "🔌", "l": "Integrate"}, {"i": "⬆️", "l": "Upgrade"}, {"i": "🛠️", "l": "Manage"}, {"i": "📊", "l": "Report"}, {"i": "⚙️", "l": "DevOps tools"}, {"i": "🤖", "l": "AI ops", "c": "#a87bff"}]},
    {"t": "logos", "items": ENGINES},
    {"t": "flow", "steps": [{"i": "🏚️", "l": "Existing cluster", "s": "built by hand"}, {"k": "cc", "l": "Import", "s": "SSH, no rebuild"}, {"i": "✅", "l": "Managed", "s": "same standard binaries"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "🧑‍💻", "l": "Platform & DevOps teams", "s": "internal database service"}, {"i": "🗄️", "l": "DBAs", "s": "large fleets"}, {"i": "☁️", "l": "Service providers", "s": "managed database offers", "c": "#19c3a6"}]},
)
add("cc-2",
    {"t": "stack", "layers": [{"l": "Enterprise", "s": "custom price", "i": "🏢"}, {"l": "Advanced", "s": "custom price", "i": "⭐"}, {"l": "Advanced Self-Serve", "s": "from €250 / node / month", "i": "💳"}, {"l": "Community", "s": "free: deploy + monitor", "i": "🆓"}]},
    {"t": "grid", "cols": 2, "items": [{"i": "🛰️", "l": "Ops Centre", "s": "large fleets"}, {"i": "✅", "l": "Backup verification", "s": "+ ops reports, audit logs"}, {"i": "🔑", "l": "RBAC, LDAP, AD, SSO", "s": "OIDC and SAML 2.0"}, {"i": "🛟", "l": "24x7 support", "s": "2-hour response"}]},
    {"t": "flow", "steps": [{"i": "📜", "l": "One script", "s": "install"}, {"i": "⏱️", "l": "~10 minutes", "s": "up and running"}, {"i": "🧪", "l": "30-day trial", "s": "Enterprise, no card"}]},
    {"t": "bars", "title": "Per node, per year (list)", "items": [{"l": "ClusterControl self-serve", "k": "cc", "v": 3000, "t": "€3,000", "c": "#00a3e0"}, {"l": "MySQL Enterprise (MEM)", "k": "mysql", "v": 3000, "t": "~€3,000+", "c": "#4479A1"}], "cap": "Promotions: up to 40% off the first year for 10+ nodes"},
    {"t": "flow", "steps": [{"i": "🎓", "l": "Certified Administrator"}, {"k": "galera", "l": "Galera training", "s": "€750 / student / day"}, {"i": "🤝", "l": "Partner enablement"}]},
)
add("ccx-1",
    {"t": "planes"},
    {"t": "vs", "a": {"t": "Service providers", "i": "☁️", "c": "#19c3a6", "items": ["New revenue", "Customer retention", "Faster go-to-market"]}, "b": {"t": "In-house platform teams", "i": "🏢", "c": "#7b8cff", "items": ["Internal DBaaS for developers", "Compliance", "Lower TCO"]}, "mid": "&"},
    {"t": "planes", "top": {"l": "Control plane", "s": "stateless services + 2 metadata databases"}, "bottom": "Data plane: clusters on dedicated VMs"},
    {"t": "grid", "cols": 3, "fast": 1, "items": [{"i": "🖱️", "l": "Few-click provisioning"}, {"i": "🔁", "l": "Failover & auto-recovery"}, {"i": "💾", "l": "Backups & DR"}, {"i": "↕️", "l": "Scale up, out, in"}, {"i": "🧱", "l": "Firewall & encryption"}, {"i": "📊", "l": "Dashboards & query monitoring"}]},
    {"t": "stack", "layers": [{"l": "CCX Cloud", "s": "fully managed by Severalnines", "k": "s9"}, {"l": "CCX", "s": "ready-made DBaaS platform", "k": "ccx"}, {"l": "ClusterControl", "s": "automation, build your own layer", "k": "cc"}]},
)
add("ccx-2",
    {"t": "logos", "groups": [{"t": "Runs on", "items": ["aws", "gcp", "cleura", "safespring", "evroc"]}, {"t": "Engines", "items": ["postgres", "mysql", "galera", "mariadb", "valkey", "sqlserver"]}]},
    {"t": "stats", "items": [{"n": "99.98%", "l": "SLA, at least"}, {"n": "per hour", "l": "instance + storage + IOPS + egress", "c": "#19c3a6"}, {"n": "SOC 2", "l": "Type II + ISO 27001", "c": "#a87bff"}]},
    {"t": "flow", "steps": [{"i": "🔎", "l": "Scan", "s": "agents read signals"}, {"i": "🧠", "l": "Analyse", "s": "deeper checks"}, {"i": "🛠️", "l": "Fix", "s": "propose or auto-apply, guardrailed"}]},
    {"t": "bars", "title": "DBscout, per database server per month", "items": [{"l": "Starter", "v": 29, "t": "$29"}, {"l": "Growth", "v": 49, "t": "$49"}, {"l": "Business", "v": 149, "t": "$149", "c": "#a87bff"}], "cap": "14-day free trial · no PII leaves: signals masked locally"},
    {"t": "flow", "steps": [{"k": "dbscout", "l": "DBscout", "s": "low-cost entry"}, {"k": "cc", "l": "ClusterControl", "s": "upgrade path"}, {"k": "ccx", "l": "CCX", "s": "full service"}]},
)
# ---------------- Customers, market, partners ----------------
add("customers-1",
    [{"t": "stats", "items": [{"n": "3,000+", "l": "database nodes"}, {"n": "12", "l": "countries", "c": "#19c3a6"}]}, {"t": "logos", "groups": [{"t": "From", "items": ["oracle", "sqlserver", "ibm"]}, {"t": "To open source", "items": ["mysql", "mariadb", "postgres", "mongodb", "redis"]}]}],
    {"t": "stats", "items": [{"n": "99.999%", "l": "uptime · NHS orthopaedic hospital", "c": "#3ddc97"}, {"n": "6", "l": "months project"}]},
    [{"t": "flow", "steps": [{"k": "aws", "l": "AWS"}, {"i": "🖥️", "l": "Bare metal + ClusterControl"}]}, {"t": "stats", "items": [{"n": "−63%", "l": "cost", "c": "#3ddc97"}, {"n": "2×", "l": "faster failover"}]}],
    {"t": "stats", "items": [{"n": "🇸🇪", "l": "MariaDB kept in Sweden, on CCX"}, {"n": "1 hour", "l": "to the first cluster", "c": "#19c3a6"}, {"n": "100%", "l": "compliant", "c": "#3ddc97"}]},
    {"t": "stats", "items": [{"n": "745+", "l": "Indonesian agencies served"}, {"n": "+30%", "l": "uptime", "c": "#3ddc97"}, {"n": "8 h/day", "l": "operations saved", "c": "#19c3a6"}]},
    [{"t": "quote", "q": "Setting up a cluster takes a matter of minutes.", "by": "Viafirma, Spain · PostgreSQL HA"}],
)
add("market-1",
    {"t": "grid", "cols": 2, "items": [{"i": "🏢", "l": "Hyperscaler DBaaS", "s": "AWS, Google, Azure"}, {"i": "🧩", "l": "Managed open source", "s": "Aiven, Instaclustr"}, {"i": "🎯", "l": "Single-engine vendors", "s": "Oracle, EDB, MongoDB, MariaDB, Percona"}, {"i": "🛠️", "l": "Do it yourself", "s": "scripts, Ansible, operators", "c": "#ffb020"}]},
    {"t": "vs", "a": {"t": "Aiven", "k": "aiven", "items": ["Finnish, 2016", "Runs on hyperscalers", "Developer brand"]}, "b": {"t": "Severalnines", "k": "s9", "items": ["Swedish, 2011", "Runs on YOUR infrastructure", "Sovereign by design"]}},
    {"t": "flow", "steps": [{"k": "instaclustr", "l": "Instaclustr", "s": "Australia"}, {"k": "netapp", "l": "NetApp", "s": "acquired 2022"}, {"k": "cassandra", "l": "Cassandra, Kafka, Postgres…"}]},
    {"t": "vs", "a": {"t": "Percona", "k": "percona", "items": ["Free software: PMM, operators, Everest", "Support and services"]}, "b": {"t": "EDB", "k": "edb", "c": "#ff5a36", "items": ["Enterprise Postgres", "Oracle compatibility", "Postgres AI platform"]}, "mid": "partner or rival"},
    {"t": "logos", "groups": [{"t": "The DIY toolbox", "items": ["ansible", "terraform", "patroni", "kubernetes"]}], "cap": "\"Free\", but paid in engineering time forever, and fragile when the expert leaves"},
)
add("partners-1",
    {"t": "stats", "items": [{"n": "~33", "l": "partners listed"}, {"n": "20+", "l": "per the About page", "c": "#19c3a6"}]},
    {"t": "logos", "groups": [{"t": "Hyperscalers", "items": ["aws", "gcp", "azure"]}, {"t": "Database vendors", "items": ["mariadb", "mongodb", "percona", "codership"]}, {"t": "Infrastructure", "items": ["intel", "nutanix", "mirantis", "zadara"]}]},
    {"t": "map", "groups": [{"t": "Nordics", "items": [{"f": "🇸🇪", "l": "Cleura"}, {"f": "🇸🇪", "l": "Safespring", "s": "+ Norway"}, {"f": "🇸🇪", "l": "Elastx"}]}, {"t": "Asia and new", "items": [{"f": "🇹🇭", "l": "True IDC"}, {"f": "🇳🇱", "l": "GooshCloud", "s": "on FishOS"}]}]},
    {"t": "map", "items": [{"f": "🇮🇩", "l": "Indonesia", "s": "DJM, Lintas, Nagitec, Telematic"}, {"f": "🇵🇭", "l": "Philippines", "s": "GOCOM, iOne, Sandz"}, {"f": "🇪🇺", "l": "Europe", "s": "dbi, OptimaData, Aspicon…"}, {"f": "🇹🇷", "l": "Turkey", "s": "Profelis"}, {"f": "🇮🇳", "l": "India", "s": "G.T. Enterprises"}, {"f": "🇧🇷", "l": "Brazil / LatAm", "s": "Targetware"}]},
    {"t": "map", "groups": [{"t": "Strong", "items": [{"f": "🌏", "l": "Southeast Asia"}, {"f": "🇸🇪", "l": "Nordics"}, {"f": "🇨🇭", "l": "Central Europe"}]}, {"t": "Thin: your opportunity", "items": [{"f": "🇺🇸", "l": "North America", "gap": 1}, {"f": "🇬🇧", "l": "UK", "gap": 1}, {"f": "🇪🇸", "l": "Spain", "gap": 1}, {"f": "🇫🇷", "l": "France", "gap": 1}, {"f": "🇦🇪", "l": "Middle East", "gap": 1}]}]},
)
add("program-1",
    {"t": "grid", "cols": 3, "items": [{"i": "🌍", "l": "Reach", "s": "customers and regions you can't cover"}, {"i": "🧰", "l": "Capability", "s": "services, language, integration", "c": "#19c3a6"}, {"i": "🤝", "l": "Trust", "s": "people buy from people they know", "c": "#ffb020"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "🏷️", "l": "Resellers / VARs"}, {"i": "🧑‍🔧", "l": "Integrators & consultancies"}, {"i": "🛎️", "l": "Managed service providers"}, {"i": "☁️", "l": "Cloud & hosting", "c": "#19c3a6"}, {"i": "🔗", "l": "Technology alliances", "c": "#a87bff"}]},
    {"t": "stack", "layers": [{"l": "Sell-with", "s": "co-sell, each sells its part", "i": "🤝"}, {"l": "Sell-through", "s": "partner resells to end customer", "i": "🔀"}, {"l": "Sell-to", "s": "partner IS the customer (provider buys CCX)", "i": "🎯"}]},
    {"t": "cycle", "center": "Partner lifecycle", "steps": [{"i": "🎣", "l": "Recruit"}, {"i": "📝", "l": "Onboard"}, {"i": "🎓", "l": "Enable"}, {"i": "⚡", "l": "Activate"}, {"i": "📈", "l": "Grow"}, {"i": "🔍", "l": "Review"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "🎯", "l": "Right customers", "s": "the ones who need us"}, {"i": "🧠", "l": "Database skills", "s": "+ infrastructure"}, {"i": "💰", "l": "Own pipeline", "s": "and a reason to care", "c": "#3ddc97"}]},
)
add("program-2",
    {"t": "stack", "layers": [{"l": "Gold / Premier", "s": "best margin, leads, MDF", "c": "#ffcf3d", "i": "🥇"}, {"l": "Silver / Advanced", "s": "certified engineers, references", "c": "#c8d3df", "i": "🥈"}, {"l": "Registered / Authorized", "s": "entry level", "c": "#c98b55", "i": "🥉"}]},
    {"t": "bars", "title": "Typical partner economics", "items": [{"l": "Reseller discount", "v": 30, "t": "15–30%"}, {"l": "Referral fee", "v": 15, "t": "10–15%", "c": "#19c3a6"}, {"l": "Deal-reg bonus", "v": 8, "t": "extra", "c": "#ffb020"}]},
    {"t": "flow", "steps": [{"i": "📝", "l": "Partner registers"}, {"i": "🛡️", "l": "Protected ~90 days"}, {"i": "💰", "l": "Higher margin"}]},
    {"t": "vs", "a": {"t": "Technical", "i": "🧪", "items": ["Sandbox", "Training & certification", "POC support"]}, "b": {"t": "Sales", "i": "📣", "items": ["Pitch deck & battle cards", "Pricing guide", "Case studies"]}, "mid": "+"},
    {"t": "grid", "cols": 3, "items": [{"i": "💶", "l": "MDF"}, {"i": "🎙️", "l": "Co-branded webinars"}, {"i": "🎪", "l": "Events"}, {"i": "📰", "l": "Press releases"}, {"i": "📚", "l": "Case studies"}, {"i": "🎯", "l": "Leads passed"}]},
)
add("role-1",
    {"t": "people", "items": [{"img": T("simona-lazea"), "l": "Simona Lazea", "s": "VP Sales · your manager"}, {"i": "🧭", "l": "You", "s": "Partner Development Manager"}]},
    {"t": "cycle", "center": "Your job", "steps": [{"i": "🎯", "l": "Target lists"}, {"i": "🎣", "l": "Recruit"}, {"i": "📝", "l": "Onboard"}, {"i": "📣", "l": "Market"}, {"i": "🤝", "l": "Early deals"}, {"i": "🩺", "l": "Diagnose"}]},
    {"t": "stats", "items": [{"n": "ARR", "l": "new, from partners you recruit"}, {"n": "#", "l": "partners signed and activated", "c": "#19c3a6"}, {"n": "⏱", "l": "time to first deal", "c": "#ffb020"}]},
    {"t": "grid", "cols": 2, "items": [{"i": "🏗️", "l": "Built a partner program"}, {"i": "💰", "l": "Partner-sourced revenue"}, {"i": "🗄️", "l": "Talks open-source databases"}, {"k": "hubspot", "l": "HubSpot, remote"}]},
    {"t": "flow", "steps": [{"i": "🙋", "l": "No partner owner", "s": "until now"}, {"i": "📋", "l": "~33 partners", "s": "quality unknown"}, {"k": "ccx", "l": "Provider products", "s": "CCX, metering, MCP"}]},
)

# ---------------- Ring 1, first half ----------------
add("company-1",
    {"t": "timeline", "items": [{"y": "Today", "l": "Ring 1 · essentials of everything"}, {"y": "Next", "l": "Ring 2 · working knowledge"}, {"y": "Then", "l": "Ring 3 · expert"}, {"y": "18 Jan", "l": "Day one at Severalnines", "i": "🚀"}]},
    {"t": "hub", "center": "s9", "label": "Severalnines", "items": ["mysql", "postgres", "mariadb", "mongodb", {"k": "linux", "l": "On-prem"}, {"k": "aws", "l": "Any cloud"}, {"k": "kubernetes", "l": "Kubernetes"}, {"i": "🔒", "l": "Your control", "k": "s9"}]},
    {"t": "stack", "layers": [{"l": "DBscout", "s": "AI agents for DB health · preview", "k": "dbscout", "c": "#a87bff"}, {"l": "CCX", "s": "ready-made, white-label DBaaS", "k": "ccx", "c": "#19c3a6"}, {"l": "ClusterControl", "s": "automation you run yourself", "k": "cc"}]},
    {"t": "people", "items": [{"img": T("vinay-joosery"), "l": "Vinay Joosery", "s": "CEO · ex-MySQL AB"}, {"img": T("johan-andersson"), "l": "Johan Andersson", "s": "CTO · ex-MySQL AB"}], "cap": "Founded 2011"},
    {"t": "bars", "title": "Downtime per year", "items": [{"l": "99.9%", "v": 526, "t": "8.8 hours", "c": "#ff5a5a"}, {"l": "99.99%", "v": 53, "t": "53 min", "c": "#ffb020"}, {"l": "99.999%", "v": 5.3, "t": "5 min", "c": "#3ddc97"}]},
    {"t": "stats", "items": [{"n": "🇸🇪", "l": "Kalmar, Sweden"}, {"n": "50+", "l": "people, remote worldwide", "c": "#19c3a6"}, {"n": "ISO", "l": "27001 + SOC 2 Type II", "c": "#a87bff"}]},
)
add("company-2",
    {"t": "people", "items": [{"img": T("vinay-joosery"), "l": "Vinay Joosery", "s": "CEO · MySQL, Sun, Oracle, Pentaho"}]},
    {"t": "people", "items": [{"img": T("johan-andersson"), "l": "Johan Andersson", "s": "CTO · father of ClusterControl"}]},
    {"t": "people", "items": [{"img": T("alexander-yu"), "l": "Alexander Yu", "s": "VP Product · your roadmap ally"}]},
    {"t": "people", "items": [{"img": T("simona-lazea"), "l": "Simona Lazea", "s": "VP Sales · your manager"}]},
    {"t": "people", "items": [{"img": T("kyle-buzzell"), "l": "Kyle Buzzell", "s": "Director of Marketing"}]},
    {"t": "map", "items": [{"f": "🛠️", "l": "Ashraf Sharif"}, {"f": "🐘", "l": "Sebastian Insausti"}, {"f": "🇮🇩", "l": "Agus Syafaat"}, {"f": "🇮🇩", "l": "Sucahyo Ardy Prasetiyo"}], "cap": "Webinars, demos, POC support: your enablement team"},
)
add("dbbasics-1",
    {"t": "grid", "cols": 3, "items": [{"i": "🔐", "l": "Store safely"}, {"i": "🔎", "l": "Find fast", "c": "#19c3a6"}, {"i": "👥", "l": "Many writers, no chaos", "c": "#ffb020"}]},
    {"t": "flow", "steps": [{"i": "👤", "l": "customers", "s": "id, name"}, {"i": "🔑", "l": "key", "s": "customer_id"}, {"i": "🧾", "l": "orders", "s": "id, customer_id, total"}], "cap": "SELECT … FROM orders JOIN customers"},
    {"t": "grid", "cols": 2, "items": [{"i": "⚛️", "l": "Atomic", "s": "all or nothing"}, {"i": "✅", "l": "Consistent", "s": "rules always hold"}, {"i": "🧍", "l": "Isolated", "s": "no interference"}, {"i": "🪨", "l": "Durable", "s": "committed = kept"}]},
    {"t": "vs", "a": {"t": "Proprietary", "i": "💰", "items": ["Oracle, SQL Server, Db2", "License fees"]}, "b": {"t": "Open source", "i": "🆓", "items": ["MySQL, MariaDB, PostgreSQL", "Free to use; pay for operations"]}},
    {"t": "vs", "a": {"t": "Day 1", "i": "🚀", "c": "#00a3e0", "items": ["Deploy"]}, "b": {"t": "Day 2", "i": "🔁", "c": "#ffb020", "items": ["Monitor, back up, patch", "Upgrade, scale, recover", "Where the money & pain are"]}},
)
add("dbbasics-2",
    {"t": "logos", "items": ["mysql", "mariadb", "postgres", "sqlserver"]},
    {"t": "logos", "items": [{"k": "mongodb", "s": "documents"}, {"k": "redis", "s": "key-value"}, {"k": "valkey", "s": "key-value"}]},
    {"t": "logos", "items": [{"k": "elasticsearch", "s": "search & logs"}, {"k": "clickhouse", "s": "analytics"}, {"k": "timescale", "s": "time series"}]},
    {"t": "vs", "a": {"t": "OLTP", "i": "🛒", "items": ["Many small transactions", "Orders, payments"]}, "b": {"t": "OLAP", "i": "📊", "items": ["Few huge queries", "Reports, dashboards"]}},
    {"t": "hub", "center": "s9", "label": "One platform", "items": ["mysql", "postgres", "mongodb", "redis", "elasticsearch", "clickhouse"], "cap": "3 to 6 engines per company, each with its own tools"},
)
add("mysql-1",
    {"t": "timeline", "items": [{"y": "1995", "l": "MySQL AB, Sweden 🇸🇪"}, {"y": "2008", "l": "Sun buys MySQL · $1B"}, {"y": "2010", "l": "Oracle buys Sun"}]},
    {"t": "flow", "steps": [{"k": "mysql", "l": "MySQL"}, {"i": "🍴", "l": "Fork, 2009", "s": "Monty Widenius"}, {"k": "mariadb", "l": "MariaDB", "s": "private (K1) 2024"}]},
    {"t": "timeline", "items": [{"y": "5.7", "l": "End of life Oct 2023", "i": "⛔"}, {"y": "8.0", "l": "End of life Apr 2026", "i": "⛔"}, {"y": "8.4 LTS", "l": "Current long-term line", "i": "✅"}, {"y": "9.x", "l": "Innovation releases", "i": "🧪"}]},
    {"t": "logos", "items": [{"k": "percona", "l": "Percona Server"}, {"k": "galera", "l": "XtraDB Cluster"}, {"i": "🤝", "l": "Support + partner"}]},
    {"t": "vs", "a": {"t": "InnoDB", "i": "✅", "c": "#3ddc97", "items": ["Default", "Transactional", "Crash-safe"]}, "b": {"t": "MyISAM", "i": "🦖", "c": "#ff7a59", "items": ["Old", "No transactions"]}},
)
add("mysql-2",
    {"t": "ha", "mode": "replication", "db": "mysql"},
    {"t": "flow", "steps": [{"i": "🆔", "l": "Every transaction gets an ID"}, {"i": "📍", "l": "Replicas know where they are"}, {"k": "cc", "l": "Easy automatic failover"}]},
    {"t": "flow", "steps": [{"i": "✍️", "l": "Write"}, {"i": "📨", "l": "1 replica received", "s": "primary waits"}, {"i": "✅", "l": "Commit", "s": "less data loss"}]},
    {"t": "ha", "mode": "galera", "db": "galera", "app": "Every node writes"},
    {"t": "vs", "a": {"t": "Group Replication", "k": "mysql", "items": ["Oracle's answer", "Single or multi-primary"]}, "b": {"t": "Galera", "k": "galera", "items": ["Codership", "Multi-primary, synchronous"]}},
)
add("postgres-1",
    {"t": "timeline", "items": [{"y": "1986", "l": "UC Berkeley, Michael Stonebraker"}, {"y": "today", "l": "Community-run, permissive license"}]},
    {"t": "logos", "groups": [{"t": "Extensions", "items": [{"l": "pgvector", "i": "🧠"}, {"l": "PostGIS", "i": "🗺️"}, "timescale"]}], "cap": "Most-used database in developer surveys"},
    {"t": "flow", "steps": [{"l": "Snowflake", "i": "❄️", "s": "bought Crunchy Data"}, {"l": "Databricks", "i": "🧱", "s": "bought Neon"}, {"l": "Supabase", "i": "⚡", "s": "Postgres for developers"}], "cap": "2025: everyone wants a Postgres business"},
    {"t": "vs", "a": {"t": "Built in", "k": "postgres", "items": ["Streaming replication"]}, "b": {"t": "Not built in", "i": "🧩", "items": ["Automatic failover", "→ Patroni, repmgr, ClusterControl"]}},
    {"t": "timeline", "items": [{"y": "yearly", "l": "New major every autumn, 5 years support"}, {"y": "17", "l": "Incremental backups"}, {"y": "18", "l": "Asynchronous I/O"}]},
)
add("engines-1",
    {"t": "flow", "steps": [{"k": "sqlserver", "l": "SQL Server"}, {"k": "linux", "l": "On Linux", "s": "since 2017"}, {"k": "cc", "l": "ClusterControl & CCX"}]},
    {"t": "vs", "a": {"t": "Replica set", "k": "mongodb", "items": ["High availability"]}, "b": {"t": "Sharding", "i": "🧩", "items": ["Scale out"]}, "mid": "+", "cap": "License: SSPL since 2018, not OSI open source"},
    {"t": "flow", "steps": [{"k": "redis", "l": "Redis", "s": "license change 2024"}, {"i": "🍴", "l": "Fork"}, {"k": "valkey", "l": "Valkey", "s": "Linux Foundation · AWS, Google, Oracle"}]},
    {"t": "logos", "items": [{"k": "elasticsearch", "s": "AGPL option 2024 · CC supports 8.19"}, {"k": "opensearch", "s": "the AWS fork"}]},
    {"t": "stats", "items": [{"n": "OLAP", "l": "columnar, very fast", "c": "#FFCC01"}, {"n": "Aug 2026", "l": "added in ClusterControl 2.5"}]},
)
add("ha-1",
    {"t": "bars", "title": "Downtime per year", "items": [{"l": "99.9%", "v": 526, "t": "8.8 hours", "c": "#ff5a5a"}, {"l": "99.99%", "v": 53, "t": "53 minutes", "c": "#ffb020"}, {"l": "99.999%", "v": 5.3, "t": "5 minutes", "c": "#3ddc97"}]},
    {"t": "timeline", "items": [{"y": "last backup", "l": "data is safe up to here", "i": "💾"}, {"y": "RPO", "l": "data you would lose", "i": "⚠️"}, {"y": "crash", "l": "disaster", "i": "💥"}, {"y": "0 RPO", "l": "needs synchronous replication", "i": "🔁"}]},
    {"t": "bars", "title": "Time to recover (RTO)", "items": [{"l": "Manual failover", "v": 60, "t": "30 min – hours", "c": "#ff5a5a"}, {"l": "Automatic failover", "v": 2, "t": "seconds – 2 min", "c": "#3ddc97"}]},
    {"t": "vs", "a": {"t": "High availability", "i": "🔁", "items": ["Survive a server failure", "Replicas copy mistakes instantly"]}, "b": {"t": "Backup", "i": "💾", "items": ["Undo mistakes", "Corruption, ransomware"]}, "mid": "≠"},
    {"t": "ha", "mode": "dr", "db": "postgres"},
)
add("dbaas-1",
    {"t": "flow", "steps": [{"i": "🙋", "l": "Ask for a database"}, {"i": "🔗", "l": "Get an endpoint"}, {"i": "🛠️", "l": "Provider runs it", "s": "patches, backups, failover"}]},
    {"t": "logos", "groups": [{"t": "AWS", "items": [{"k": "rds", "l": "RDS"}, {"k": "aws", "l": "Aurora"}, {"k": "aws", "l": "DynamoDB"}]}, {"t": "Google", "items": [{"k": "gcp", "l": "Cloud SQL"}, {"k": "gcp", "l": "AlloyDB"}, {"k": "gcp", "l": "Spanner"}]}, {"t": "Azure", "items": [{"k": "azure", "l": "Azure SQL"}, {"k": "azure", "l": "Cosmos DB"}]}]},
    {"t": "grid", "cols": 3, "items": [{"i": "⚡", "l": "Minutes, not weeks"}, {"i": "🙅", "l": "No DBA for basics"}, {"i": "🧑‍💻", "l": "Developers self-serve"}]},
    {"t": "grid", "cols": 2, "items": [{"i": "🔒", "l": "Lock-in", "s": "Aurora, egress fees", "c": "#ff7a59"}, {"i": "💸", "l": "Cost at scale", "c": "#ff7a59"}, {"i": "🎛️", "l": "Limited control", "s": "versions, extensions, location", "c": "#ff7a59"}, {"i": "🇺🇸", "l": "CLOUD Act", "s": "US jurisdiction", "c": "#ff5a5a"}]},
    {"t": "stack", "layers": [{"l": "CCX Cloud", "s": "DBaaS from Severalnines", "k": "s9"}, {"l": "CCX", "s": "full DBaaS you or a local provider run", "k": "ccx"}, {"l": "ClusterControl", "s": "DBaaS-like automation, your infra", "k": "cc"}]},
)
add("dbaas-2",
    {"t": "logos", "items": [{"k": "docker", "s": "containers"}, {"k": "kubernetes", "s": "runs & heals them"}]},
    {"t": "vs", "a": {"t": "Stateless apps", "i": "🎈", "c": "#3ddc97", "items": ["Kill & restart anytime"]}, "b": {"t": "Databases", "i": "🗄️", "c": "#ff7a59", "items": ["Stable storage", "Careful failover", "→ Operators"]}},
    {"t": "flow", "steps": [{"k": "github", "l": "Git", "s": "desired state"}, {"i": "🔄", "l": "Argo CD", "s": "syncs"}, {"k": "kubernetes", "l": "Cluster"}], "cap": "Every change is a reviewed pull request"},
    {"t": "planes", "top": {"l": "Control plane: the brain", "s": "who runs it? that's the sovereignty question"}, "bottom": "Data plane: where the databases actually run"},
    {"t": "grid", "cols": 2, "items": [{"i": "🧑‍💻", "l": "Self-service"}, {"i": "🤖", "l": "Automation"}, {"i": "📈", "l": "Elasticity"}, {"i": "📏", "l": "Metering"}], "cap": "On OpenStack, CloudStack, VMware or Kubernetes, anywhere"},
)
add("sovereignty-1",
    {"t": "grid", "cols": 3, "items": [{"i": "⚖️", "l": "Data", "s": "whose laws apply"}, {"i": "🧑‍🔧", "l": "Operational", "s": "who runs it, who can access", "c": "#19c3a6"}, {"i": "🔧", "l": "Technical", "s": "can you move or replace it", "c": "#a87bff"}]},
    {"t": "flow", "steps": [{"i": "🇪🇺", "l": "Data in Europe"}, {"i": "🏢", "l": "US provider"}, {"i": "🇺🇸", "l": "CLOUD Act / FISA 702", "s": "US law reaches it", "c": "#ff5a5a"}]},
    {"t": "timeline", "items": [{"y": "2018", "l": "GDPR"}, {"y": "2020", "l": "Schrems II kills Privacy Shield", "i": "⚖️"}, {"y": "2023", "l": "Data Privacy Framework"}, {"y": "?", "l": "Could fall again", "i": "⚠️"}]},
    {"t": "hub", "center": "s9", "label": "Sovereign DBaaS", "items": [{"i": "📍", "l": "Any location", "k": "linux"}, "aws", "gcp", "openstack", "postgres", "mysql"]},
    {"t": "quote", "q": "European hosting settles where data sits, not who operates it or whether it can move.", "by": "GooshCloud announcement"},
)

# ---------------- Ring 2 ----------------
add("company-3",
    {"t": "timeline", "items": [{"y": "2011", "l": "Founded: automate MySQL Cluster and Galera"}, {"y": "early", "l": "A cluster 'configurator'"}, {"y": "later", "l": "Multi-database automation platform"}, {"y": "2023", "l": "Coins 'Sovereign DBaaS'"}, {"y": "2026", "l": "CCX, DBscout, ClickHouse"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "🤝", "l": "Team first"}, {"i": "🏔️", "l": "High standards"}, {"i": "🎯", "l": "Extreme ownership"}, {"i": "💡", "l": "Pragmatic creativity"}, {"i": "🫱", "l": "Sincerity"}]},
    {"t": "logos", "groups": [{"t": "Standard, unmodified open source", "items": ["mysql", "mariadb", "postgres", "mongodb", "valkey"]}], "cap": "Free Community tier · founders are ex-MySQLers"},
    {"t": "quote", "q": "Cloud is an operating model, not a place.", "by": "The Sovereign DBaaS thesis, 2023"},
    {"t": "stats", "items": [{"n": "100s", "l": "of customers"}, {"n": "3,000+", "l": "nodes at ABSA", "c": "#19c3a6"}, {"n": "99.999%", "l": "NHS hospital uptime", "c": "#3ddc97"}]},
)
add("company-5",
    {"t": "stats", "items": [{"n": "🇸🇪 Kalmar", "l": "legal seat · 100% remote"}, {"n": "€0 VC", "l": "bootstrapped", "c": "#3ddc97"}, {"n": "40–50", "l": "people", "c": "#19c3a6"}, {"n": "12,000+", "l": "ClusterControl deployments", "c": "#ffb020"}]},
    {"t": "stack", "layers": [{"l": "DBscout", "s": "2026 virtual DBA · covers RDS & Aurora", "k": "dbscout", "c": "#a87bff"}, {"l": "CCX", "s": "multi-tenant DBaaS: Cloud or for Service Providers", "k": "ccx", "c": "#19c3a6"}, {"l": "ClusterControl", "s": "self-managed ops · ClickHouse in 2.5.0", "k": "cc"}]},
    {"t": "people", "items": [{"img": T("simona-lazea"), "l": "Simona", "s": "Oracle, MongoDB, Bunnyshell"}, {"img": T("vinay-joosery"), "l": "Vinay", "s": "MySQL, Sun, Oracle, Pentaho"}, {"img": T("johan-andersson"), "l": "Johan", "s": "MySQL Cluster, Ericsson"}, {"img": T("alexander-yu"), "l": "Alexander", "s": "VP Product, Japan"}, {"img": T("kyle-buzzell"), "l": "Kyle", "s": "Aiven's first marketer"}]},
    {"t": "grid", "cols": 2, "items": [{"i": "🧑‍💼", "l": "Michał Kardasz", "s": "recruiting, your first contact"}, {"i": "📣", "l": "Guillermo E.", "s": "marketing operations"}, {"i": "✈️", "l": "Natalia Cristea", "s": "sales & events"}, {"i": "❓", "l": "Mark Rubin", "s": "VP BD? confirm", "c": "#ffb020"}]},
    {"t": "timeline", "items": [{"y": "2014–17", "l": "Percona Live: MySQL & Galera"}, {"y": "2024", "l": "Data Community Conf, Bern"}, {"y": "Dec 25", "l": "IT Press Tour, Athens"}, {"y": "Jun 26", "l": "Money20/20 Europe"}, {"y": "Oct 26", "l": "Jakarta summit, Gold Partner"}, {"y": "Nov 26", "l": "MRO Europe · NEXXT AI"}]},
)
add("dbbasics-3",
    {"t": "flow", "steps": [{"i": "✍️", "l": "Change"}, {"i": "📜", "l": "Log first", "s": "redo log / WAL"}, {"i": "🧠", "l": "Memory", "s": "buffer pool"}, {"i": "💽", "l": "Disk", "s": "later"}], "cap": "After a crash, replay the log"},
    {"t": "vs", "a": {"t": "Without index", "i": "🐢", "items": ["Read every row", "Full table scan"]}, "b": {"t": "With index", "i": "⚡", "items": ["Jump to the row", "Writes slightly slower"]}},
    {"t": "flow", "steps": [{"i": "❓", "l": "SQL query"}, {"i": "🧮", "l": "Optimizer", "s": "picks a plan"}, {"i": "🗺️", "l": "EXPLAIN", "s": "shows it"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "👥", "l": "Many sessions"}, {"i": "🔒", "l": "Locks or MVCC"}, {"i": "💥", "l": "Deadlocks", "c": "#ff5a5a"}]},
    {"t": "flow", "steps": [{"i": "📱", "l": "1,000 app connections"}, {"i": "🚰", "l": "Pooler", "s": "PgBouncer, ProxySQL"}, {"i": "🗄️", "l": "50 DB connections"}]},
)
add("mysql-3",
    {"t": "ha", "mode": "lb", "db": "mysql", "lb": "Proxy"},
    {"t": "ha", "mode": "lb", "db": "mysql", "lb": "ProxySQL: R/W split"},
    {"t": "grid", "cols": 3, "items": [{"i": "⚖️", "l": "HAProxy", "s": "generic TCP"}, {"k": "mariadb", "l": "MaxScale", "s": "commercial"}, {"i": "🎈", "l": "Keepalived", "s": "floating virtual IP"}]},
    {"t": "grid", "cols": 2, "items": [{"i": "⚡", "l": "Queries / second"}, {"i": "⏳", "l": "Replication lag"}, {"i": "🔌", "l": "Connections"}, {"i": "🧠", "l": "Buffer pool"}], "cap": "MySQL Enterprise Monitor is end-of-life: an opening"},
)
add("postgres-2",
    {"t": "ha", "mode": "replication", "db": "postgres"},
    {"t": "vs", "a": {"t": "Patroni + etcd", "k": "patroni", "items": ["Failover only", "You glue the rest"]}, "b": {"t": "ClusterControl", "k": "cc", "c": "#00a3e0", "items": ["Failover", "Backups, upgrades, monitoring", "One UI for day 2"]}},
    {"t": "ha", "mode": "backup", "db": "postgres", "note": "pg_dump · pg_basebackup · pgBackRest / Barman (point-in-time)"},
    {"t": "flow", "steps": [{"k": "postgres", "l": "Old version"}, {"i": "🔁", "l": "Logical replication", "s": "table changes"}, {"k": "postgres", "l": "New version / system"}]},
    {"t": "flow", "steps": [{"i": "✏️", "l": "Updates"}, {"i": "👻", "l": "Dead rows", "s": "bloat"}, {"i": "🧹", "l": "VACUUM", "s": "autovacuum"}]},
)
add("engines-2",
    {"t": "stack", "layers": [{"l": "Enterprise", "s": "per core, expensive", "k": "sqlserver", "c": "#E2403A"}, {"l": "Standard", "s": "per core", "c": "#ff8a65"}, {"l": "Developer", "s": "free, non-production", "c": "#7b8cff"}, {"l": "Express", "s": "free, small", "c": "#3ddc97"}]},
    {"t": "vs", "a": {"t": "Availability Groups", "k": "sqlserver", "items": ["Replicas of databases", "Readable secondaries"]}, "b": {"t": "Failover Cluster Instance", "i": "🗄️", "items": ["Shared storage", "On Linux: Pacemaker"]}},
    {"t": "timeline", "items": [{"y": "2019", "l": "Supported in CCX"}, {"y": "2022", "l": "Supported in CCX"}, {"y": "Nov 2025", "l": "SQL Server 2025: vectors"}]},
    {"t": "flow", "steps": [{"k": "azure", "l": "Azure", "s": "US CLOUD Act"}, {"k": "sqlserver", "l": "SQL Server on Linux"}, {"i": "🇪🇺", "l": "evroc · Safespring · Cleura", "s": "via CCX"}]},
)
add("ha-2",
    {"t": "ha", "mode": "failover", "db": "mysql"},
    {"t": "ha", "mode": "galera", "db": "galera", "app": "Majority: 2 of 3"},
    {"t": "ha", "mode": "lb", "db": "postgres", "lb": "VIP + proxy"},
    {"t": "ha", "mode": "dr", "db": "mysql", "a": "Site A", "b": "Site B", "as": "active", "bs": "passive / standby", "note": "Active-active needs Galera; distance limits synchronous replication"},
)

add("dbaas-3",
    {"t": "flow", "steps": [{"k": "aws", "l": "Public cloud"}, {"i": "🏠", "l": "On-prem, colo or local cloud"}], "cap": "37signals left AWS and published the savings"},
    {"t": "grid", "cols": 3, "items": [{"i": "💶", "l": "Cost", "s": "at steady state"}, {"i": "🎛️", "l": "Control", "s": "and performance", "c": "#19c3a6"}, {"i": "⚖️", "l": "Regulation", "s": "and sovereignty", "c": "#a87bff"}]},
    {"t": "vs", "a": {"t": "Leave RDS, no automation", "k": "rds", "items": ["Lose failover & backups", "Hire many more DBAs"]}, "b": {"t": "Leave RDS with ClusterControl", "k": "cc", "items": ["Cloud-style operations on-prem", "Same small team"]}},
    {"t": "stack", "layers": [{"l": "Egress", "s": "per GB out", "i": "📤"}, {"l": "IOPS", "s": "per operation", "i": "⚡"}, {"l": "Storage", "s": "per GB", "i": "💽"}, {"l": "Instance", "s": "per hour · 2 vCPU 8 GB ≈ $0.30", "i": "🖥️"}]},
    {"t": "bars", "title": "Total cost of ownership", "items": [{"l": "People", "v": 50, "t": "biggest", "c": "#ff7a59"}, {"l": "Infrastructure", "v": 25}, {"l": "Licenses", "v": 15, "c": "#a87bff"}, {"l": "Downtime risk", "v": 10, "t": "hidden", "c": "#ff5a5a"}], "cap": "Automation shrinks the people bar"},
)
add("sovereignty-2",
    {"t": "stats", "items": [{"n": "NIS2", "l": "essential & important entities · Oct 2024"}, {"n": "🔗", "l": "your suppliers are your risk", "c": "#ffb020"}]},
    {"t": "grid", "cols": 2, "items": [{"i": "🏦", "l": "Banks"}, {"i": "🛡️", "l": "Insurers"}, {"i": "💳", "l": "Payment firms"}, {"i": "📈", "l": "Investment firms"}], "cap": "DORA · 17 Jan 2025 · concentration risk & exit plans"},
    {"t": "timeline", "items": [{"y": "Sep 2025", "l": "EU Data Act applies"}, {"y": "now", "l": "Providers must help you switch"}, {"y": "12 Jan 2027", "l": "Switching charges banned", "i": "🚫"}]},
    {"t": "timeline", "items": [{"y": "2025→", "l": "AI Act phased in, risk-based"}, {"y": "Jun 2026", "l": "Cloud and AI Development Act proposed"}, {"y": "next", "l": "Sovereignty scored in public tenders"}]},
    {"t": "bars", "title": "European sovereign cloud IaaS spend (Gartner)", "items": [{"l": "2025", "v": 6.9, "t": "$6.9B", "c": "#5d7a99"}, {"l": "2026", "v": 12.6, "t": "$12.6B (+83%)", "c": "#3ddc97"}]},
)
add("cc-3",
    {"t": "flow", "steps": [{"i": "🖥️", "l": "Web UI / s9s CLI"}, {"i": "🔌", "l": "API"}, {"k": "cc", "l": "CMON controller"}, {"i": "🔑", "l": "SSH, agentless"}, {"k": "mysql", "l": "DB hosts"}]},
    {"t": "logos", "groups": [{"t": "Observe", "items": ["prometheus", "grafana"]}], "cap": "Query monitor: top & slow queries · Advisors: scripted checks you can write"},
    {"t": "logos", "groups": [{"t": "Notify", "items": [{"i": "💬", "l": "Slack"}, {"i": "📟", "l": "PagerDuty"}, {"i": "📧", "l": "Email"}, {"i": "🪝", "l": "Webhooks"}]}, {"t": "Automate & store", "items": ["terraform", "ansible", "aws"]}]},
    {"t": "grid", "cols": 3, "fast": 1, "items": [{"i": "👤", "l": "DB users"}, {"i": "🔐", "l": "TLS"}, {"i": "🗝️", "l": "Key management"}, {"i": "📜", "l": "Audit logs"}, {"i": "🧑‍🤝‍🧑", "l": "RBAC, LDAP, SSO"}, {"i": "🛂", "l": "pbrun"}]},
    {"t": "hub", "center": "kubernetes", "label": "K8s Ops Panel", "items": [{"k": "mysql", "l": "MOCO"}, {"k": "postgres", "l": "CloudNativePG"}, {"k": "mongodb", "l": "MongoDB op."}, {"k": "elasticsearch", "l": "ECK"}, {"k": "github", "l": "GitOps"}, {"k": "cc", "l": "CC via Helm"}]},
)
add("ccx-3",
    {"t": "grid", "cols": 3, "items": [{"k": "openstack", "l": "Runs its own cloud", "s": "OpenStack, CloudStack, VMware, K8s"}, {"i": "🏛️", "l": "Needs sovereignty", "s": "enterprise & public sector"}, {"i": "🕳️", "l": "No mature DBaaS", "s": "the gap CCX fills", "c": "#ffb020"}]},
    {"t": "flow", "steps": [{"k": "elastx", "l": "Elastx", "s": "Sweden"}, {"k": "ccx", "l": "CCX for CSPs", "s": "GA May 2024"}, {"i": "🔒", "l": "Fully sovereign", "s": "control plane in Elastx"}]},
    {"t": "flow", "v": 1, "steps": [{"i": "🗂️", "l": "Service model, customers, DB catalogue"}, {"i": "🔀", "l": "White-label DBaaS or hybrid automation?"}, {"i": "🏗️", "l": "Infra & control-plane requirements"}, {"i": "🧪", "l": "Scope POC + commercial next steps"}]},
    {"t": "flow", "steps": [{"i": "🏢", "l": "End customer", "s": "pays provider"}, {"i": "☁️", "l": "Provider", "s": "margin over infra"}, {"k": "s9", "l": "Severalnines", "s": "platform fee ~ usage"}]},
    {"t": "grid", "cols": 1, "items": [{"i": "🛠️", "l": "\"We'll build it with Ansible\"", "s": "→ cost of maintaining every engine, forever"}, {"k": "aws", "l": "\"Customers want RDS\"", "s": "→ sovereignty, portability, local service"}, {"i": "🫥", "l": "\"What if you disappear?\"", "s": "→ standard open-source DBs keep running"}]},
)
add("customers-2",
    {"t": "map", "items": [{"f": "🇳🇬", "l": "CoralPay", "s": "99.99% on Galera"}, {"f": "🇫🇮", "l": "Paytrail"}, {"f": "🇹🇷", "l": "iyzico"}, {"f": "🇸🇪", "l": "Westpay"}, {"f": "🇮🇩", "l": "Veritrans"}, {"f": "💳", "l": "APAC gateway", "s": "PCI DSS"}]},
    {"t": "map", "items": [{"f": "🇮🇩", "l": "BSrE"}, {"f": "🇮🇹", "l": "EtnaID, SielteID", "s": "SPID identity"}, {"f": "🇸🇪", "l": "Freja eID"}, {"f": "🇫🇷", "l": "CNRS"}, {"f": "🔭", "l": "Gravitational Observatory"}]},
    {"t": "map", "items": [{"f": "🇲🇾", "l": "Telekom Malaysia"}, {"f": "🇳🇨", "l": "CAN'L"}, {"f": "🛰️", "l": "Speedcast"}, {"f": "🇹🇷", "l": "Bulutistan", "s": "50% of Turkish cloud"}, {"f": "🇦🇺", "l": "VentraIP"}]},
    {"t": "stats", "items": [{"n": "200M", "l": "Eurovision viewers (EBU)"}, {"n": "⚽", "l": "Wyscout football data", "c": "#19c3a6"}, {"n": "🎰", "l": "SportPesa, Latvijas Loto", "c": "#ffb020"}]},
    {"t": "stats", "items": [{"n": "1,500", "l": "databases · Black Hills utility"}, {"n": "14,000", "l": "students on Moodle · Antwerp", "c": "#19c3a6"}]},
)
add("market-2",
    {"t": "vs", "a": {"t": "Hyperscaler DBaaS", "k": "aws", "items": ["Their infrastructure", "Proprietary engines", "One cloud"]}, "b": {"t": "Severalnines", "k": "s9", "items": ["Your choice of infrastructure", "Standard open source", "Same model everywhere"]}},
    {"t": "vs", "a": {"t": "Aiven", "k": "aiven", "items": ["They run it", "You depend on them", "Competitor to providers"]}, "b": {"t": "CCX", "k": "ccx", "items": ["You or your local provider run it", "Providers become peers"]}},
    {"t": "bars", "title": "Engines covered", "items": [{"l": "Oracle EM for MySQL", "k": "oracle", "v": 1, "t": "1 · ~€5,350/server", "c": "#F80000"}, {"l": "MongoDB Ops Manager", "k": "mongodb", "v": 1, "t": "1", "c": "#47A248"}, {"l": "ClusterControl", "k": "cc", "v": 11, "t": "11 technologies"}]},
    {"t": "stack", "layers": [{"l": "ClusterControl ops layer", "s": "visibility, backups, governance, audit", "k": "cc"}, {"l": "Kubernetes operators", "s": "deployment primitives", "k": "kubernetes"}]},
    {"t": "flow", "steps": [{"i": "🧾", "l": "DIY true cost", "s": "time, knowledge, incidents"}, {"i": "🆓", "l": "Free tier + 30-day trial"}, {"i": "📥", "l": "Import clusters", "s": "start in an afternoon"}]},
)
add("partners-2",
    {"t": "stats", "items": [{"n": "🇸🇪 Elastx", "l": "regulated customers · ISO-certified"}, {"n": "May 2024", "l": "CCX launch partner", "c": "#19c3a6"}]},
    {"t": "stack", "layers": [{"l": "GooshCloud", "s": "the service (NL + PT)", "k": "gooshcloud"}, {"l": "ClusterControl", "s": "databases (replaced Ansible)", "k": "cc"}, {"l": "FishOS by Sardina", "s": "the cloud", "k": "openstack"}]},
    {"t": "hub", "center": "s9", "label": "Indonesia", "items": [{"l": "DJM", "i": "🤝"}, {"l": "Telematic"}, {"l": "Lintas Media"}, {"l": "Nagitec"}, {"l": "BSrE"}, {"l": "Veritrans"}, {"l": "DTS summit"}, {"l": "Local engineers"}]},
    {"t": "logos", "items": [{"k": "mirantis", "s": "K8s + OpenStack"}, {"k": "nutanix", "s": "VMware alternative"}, {"k": "zadara", "s": "edge, pay-as-you-go"}]},
    {"t": "flow", "steps": [{"k": "vmware", "l": "VMware", "s": "Broadcom licensing"}, {"i": "🔀", "l": "OpenStack, Nutanix, Proxmox, K8s"}, {"k": "cc", "l": "DB conversation", "s": "every migration"}]},
)
add("program-3",
    {"t": "grid", "cols": 3, "items": [{"k": "ccx", "l": "Provider track", "s": "CCX & CC for providers"}, {"i": "🧑‍🔧", "l": "Solutions track", "s": "integrators, MSPs, resellers", "c": "#ffb020"}, {"i": "🔗", "l": "Alliance track", "s": "infra & DB vendors", "c": "#a87bff"}]},
    {"t": "flow", "steps": [{"i": "📐", "l": "Platform fee"}, {"i": "📊", "l": "+ usage share", "s": "metering in CC 2.5"}, {"i": "🚀", "l": "Joint launch", "s": "PR, webinar, case study"}]},
    {"t": "stack", "layers": [{"l": "Services", "s": "stay 100% with the partner", "i": "🧰"}, {"l": "Deal-reg bonus", "i": "🛡️"}, {"l": "Resale discount by tier", "s": "certification required", "i": "🏷️"}]},
    {"t": "vs", "a": {"t": "Partner-sourced", "i": "🎣", "items": ["Partner found the deal"]}, "b": {"t": "Partner-influenced", "i": "🤝", "items": ["Partner helped close it"]}, "mid": "≠", "cap": "Reps are never penalised for partner deals"},
    {"t": "flow", "steps": [{"k": "hubspot", "l": "HubSpot", "s": "records, deal-reg, pipeline"}, {"i": "🚪", "l": "Simple portal", "s": "assets, training, form"}, {"i": "📦", "l": "PRM later", "s": "if volume grows"}]},
)
add("program-4",
    {"t": "grid", "cols": 3, "items": [{"i": "☁️", "l": "Providers", "s": "regional clouds & telcos"}, {"i": "🧑‍🔧", "l": "Integrators", "s": "VMware & Oracle exit specialists", "c": "#ffb020"}, {"k": "openstack", "l": "Alliances", "s": "OpenStack, K8s, HCI"}]},
    {"t": "funnel", "steps": [{"l": "Customer overlap"}, {"l": "Technical capacity", "s": "how many DB engineers?"}, {"l": "Commitment", "s": "sponsor, plan, first deal"}]},
    {"t": "grid", "cols": 1, "items": [{"k": "ccx", "l": "Providers: \"your own sovereign DBaaS in weeks\""}, {"i": "🔁", "l": "Integrators: \"projects into recurring revenue\"", "c": "#ffb020"}, {"i": "🧩", "l": "Alliances: \"complete your platform with day-2 ops\"", "c": "#a87bff"}]},
    {"t": "logos", "groups": [{"t": "Industry", "items": [{"i": "💳", "l": "Money20/20"}, {"i": "📡", "l": "MWC Doha"}, {"i": "🇮🇩", "l": "DTS Indonesia"}]}, {"t": "Open source", "items": [{"i": "🐧", "l": "FOSDEM"}, {"k": "percona", "l": "Percona Live"}, {"k": "postgres", "l": "PGConf"}, {"k": "kubernetes", "l": "KubeCon"}]}]},
    {"t": "map", "items": [{"f": "🇪🇸", "l": "Spain", "s": "Viafirma"}, {"f": "🇲🇽", "l": "Mexico"}, {"f": "🇨🇴", "l": "Colombia"}, {"f": "🇨🇱", "l": "Chile"}, {"f": "🇦🇷", "l": "Argentina"}, {"f": "🇧🇷", "l": "Brazil", "s": "Targetware"}]},
)
add("role-2",
    {"t": "flow", "steps": [{"i": "👂", "l": "Days 1–30", "s": "listen & diagnose"}, {"i": "📐", "l": "31–60", "s": "design & align"}, {"i": "🚀", "l": "61–90", "s": "launch & first wins", "c": "#3ddc97"}]},
    {"t": "stack", "layers": [{"l": "Joint plans, top 3–5 partners", "i": "🤝"}, {"l": "Program v1: tracks, tiers, economics", "i": "📐"}, {"l": "Rules of engagement + deal-reg", "i": "⚖️"}]},
    {"t": "stats", "items": [{"n": "v1", "l": "program launched"}, {"n": "Top 20", "l": "targets recruited from", "c": "#19c3a6"}, {"n": "3 KPIs", "l": "reported", "c": "#ffb020"}]},
    {"t": "grid", "cols": 1, "items": [{"i": "📒", "l": "Who transacted last year, and why?"}, {"i": "🥊", "l": "Where did we lose, and could a partner have helped?"}, {"i": "🧾", "l": "Price list, discount authority, contract?"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "🔌", "l": "Wake a dormant partner"}, {"i": "🇪🇸", "l": "Spanish webinar"}, {"i": "📰", "l": "Joint press release"}]},
)
add("role-4",
    {"t": "people", "items": [{"img": T("simona-lazea"), "l": "Simona Lazea", "s": "pipeline, not logos"}]},
    {"t": "grid", "cols": 2, "items": [{"k": "aws", "l": "Partners from the inside", "s": "AWS GSI/ISV + your consultancy"}, {"k": "ccx", "l": "Recurring revenue engine", "s": "sourced · influenced · 90 days"}, {"i": "🇪🇸", "l": "Iberia + LatAm", "s": "no published partner yet", "c": "#ffb020"}, {"k": "opensearch", "l": "Observability", "s": "→ DBscout"}]},
    {"t": "grid", "cols": 2, "fast": 1, "items": [{"i": "📊", "l": "Partner share of pipeline?"}, {"i": "🌍", "l": "Priority regions?"}, {"i": "🧩", "l": "Who owns what?"}, {"i": "💸", "l": "Rep comp & conflict?"}, {"i": "🏆", "l": "Provider or consultancy?"}, {"k": "dbscout", "l": "DBscout via partners?"}, {"i": "🎯", "l": "A great first 90 days?"}]},
)

# ---------------- Ring 3 ----------------
add("company-4",
    {"t": "stats", "items": [{"n": "50+", "l": "employees"}, {"n": "100s", "l": "customers", "c": "#19c3a6"}, {"n": "~33", "l": "partners listed", "c": "#ffb020"}], "cap": "Every partner deal is visible to the CEO"},
    {"t": "vs", "a": {"t": "Per node subscription", "k": "cc", "items": ["ClusterControl", "Software you run"]}, "b": {"t": "Consumption & SaaS", "k": "ccx", "items": ["Providers resell CCX", "CCX Cloud, DBscout"]}},
    {"t": "timeline", "items": [{"y": "Aug 26", "l": "CC 2.5: ClickHouse, MCP, metering"}, {"y": "Dec 26", "l": "CC 2.5.1: SSO, controller HA, operators"}, {"y": "2026", "l": "GooshCloud on FishOS, Indonesia"}]},
    {"t": "grid", "cols": 3, "items": [{"k": "ccx", "l": "Show the provider play"}, {"i": "📏", "l": "Ask: metering, billing, white-label"}, {"i": "⚖️", "l": "Bring the regulation timeline"}]},
)
add("dbbasics-4",
    {"t": "vs", "a": {"t": "Scale up", "i": "⬆️", "items": ["A bigger server", "Simple, has a ceiling"]}, "b": {"t": "Scale out", "i": "↔️", "items": ["More servers", "Reads easy, writes hard"]}},
    {"t": "flow", "steps": [{"i": "🔑", "l": "Shard key", "s": "e.g. customer id"}, {"i": "🗄️", "l": "Shard A", "s": "A–M"}, {"i": "🗄️", "l": "Shard B", "s": "N–Z"}], "cap": "Powerful, complex to operate"},
    {"t": "grid", "cols": 3, "items": [{"i": "🎯", "l": "Consistency"}, {"i": "🟢", "l": "Availability", "c": "#3ddc97"}, {"i": "✂️", "l": "Partition tolerance", "c": "#ffb020"}], "cap": "In a network split, pick C or A → quorum"},
    {"t": "vs", "a": {"t": "TOI", "k": "galera", "items": ["Total order isolation", "All nodes at once, blocks"]}, "b": {"t": "Rolling upgrade", "i": "🔄", "items": ["Node by node", "No global lock"]}},
    {"t": "flow", "steps": [{"i": "📄", "l": "Text"}, {"i": "🔢", "l": "Embedding", "s": "[0.12, -0.8, …]"}, {"i": "🧲", "l": "Similarity search"}, {"k": "postgres", "l": "pgvector", "s": "+ MariaDB 11.8"}]},
)
add("mysql-4",
    {"t": "grid", "cols": 2, "items": [{"i": "🧠", "l": "Primary A", "s": "\"I'm primary\"", "c": "#ff5a5a"}, {"i": "🧠", "l": "Primary B", "s": "\"No, I am\"", "c": "#ff5a5a"}, {"i": "🔀", "l": "Data diverges", "c": "#ffb020"}, {"i": "🛡️", "l": "Fencing + quorum", "s": "the cure", "c": "#3ddc97"}]},
    {"t": "flow", "steps": [{"i": "✍️", "l": "Write on a replica", "c": "#ff5a5a"}, {"i": "🆔", "l": "GTID sets differ"}, {"i": "⛔", "l": "Failover blocked or data lost", "c": "#ff5a5a"}]},
    {"t": "vs", "a": {"t": "Logical", "i": "📝", "items": ["mysqldump, mydumper", "Portable, slow when big"]}, "b": {"t": "Physical", "k": "percona", "items": ["XtraBackup, MariaDB Backup", "Fast, hot"]}, "mid": "+ binlogs = PITR"},
    {"t": "timeline", "items": [{"y": "minor", "l": "Rolling, node by node", "i": "✅"}, {"y": "5.7→8.0", "l": "Defaults change, features removed", "i": "⚠️"}, {"y": "8.0→8.4", "l": "Query plans change: test, test, test", "i": "🧪"}]},
    {"t": "grid", "cols": 1, "items": [{"i": "🧬", "l": "Which flavour, version, topology?"}, {"i": "⏱️", "l": "How do you fail over today, and how long?"}, {"i": "💾", "l": "When did you last test a restore?"}]},
)
add("postgres-3",
    {"t": "logos", "items": [{"k": "timescale"}, {"l": "PostGIS", "i": "🗺️"}, {"l": "pgvector", "i": "🧠"}, {"l": "Citus", "i": "🧩"}], "cap": "Extensions decide which managed service you can use"},
    {"t": "flow", "steps": [{"i": "❓", "l": "Question"}, {"k": "postgres", "l": "Find similar rows", "s": "HNSW / IVFFlat"}, {"i": "🤖", "l": "LLM answers", "s": "with your data"}]},
    {"t": "flow", "steps": [{"k": "postgres", "l": "Transactions"}, {"i": "🔁", "l": "Replicate changes"}, {"k": "clickhouse", "l": "Analytics"}]},
    {"t": "logos", "groups": [{"t": "Enterprise", "items": ["edb"]}, {"t": "Managed", "items": ["rds", "gcp", "azure", "aiven"]}, {"t": "Developer platforms", "items": [{"l": "Supabase", "i": "⚡"}, {"l": "Neon", "i": "🟢"}]}]},
    {"t": "flow", "steps": [{"k": "oracle", "l": "Oracle RAC", "s": "license costs"}, {"i": "🧑‍🔧", "l": "Partner migrates"}, {"k": "postgres", "l": "Postgres", "s": "run by ClusterControl"}], "cap": "Quod Financial did exactly this"},
)
add("engines-3",
    {"t": "logos", "groups": [{"t": "Relicensed", "items": [{"k": "mongodb", "s": "2018"}, {"k": "elasticsearch", "s": "2021"}, {"k": "terraform", "s": "2023"}, {"k": "redis", "s": "2024"}]}, {"t": "Forked", "items": ["opensearch", {"l": "OpenTofu", "i": "🍴"}, "valkey"]}]},
    {"t": "logos", "items": [{"k": "mysql", "l": "MOCO"}, {"k": "postgres", "l": "CloudNativePG"}, {"k": "mongodb", "l": "Percona / Community"}, {"k": "elasticsearch", "l": "ECK"}]},
    {"t": "grid", "cols": 3, "fast": 1, "items": [{"k": "postgres", "l": "Transactions"}, {"k": "mongodb", "l": "Documents"}, {"k": "valkey", "l": "Cache"}, {"k": "elasticsearch", "l": "Search"}, {"k": "clickhouse", "l": "Analytics"}, {"k": "timescale", "l": "Time series"}]},
    {"t": "hub", "center": "cc", "label": "11 in 1", "items": ENGINES},
)
add("ha-3",
    {"t": "stats", "items": [{"n": "3", "l": "copies"}, {"n": "2", "l": "media", "c": "#19c3a6"}, {"n": "1", "l": "off-site", "c": "#ffb020"}, {"n": "+1 / 0", "l": "immutable · zero errors", "c": "#a87bff"}]},
    {"t": "ha", "mode": "backup", "db": "mysql", "note": "ClusterControl restores on a separate host, automatically"},
    {"t": "timeline", "items": [{"y": "00:00", "l": "Full backup", "i": "💾"}, {"y": "→", "l": "Transaction logs keep flowing", "i": "📜"}, {"y": "14:31:59", "l": "Restore to here", "i": "⏪"}, {"y": "14:32", "l": "DROP TABLE oops", "i": "💥"}]},
    {"t": "hub", "center": "cc", "label": "Controller pool", "items": [{"i": "🏢", "l": "Site 1", "k": "linux"}, {"l": "Site 2", "k": "linux"}, {"l": "Site 3", "k": "linux"}, {"l": "OpenBao secrets", "i": "🔐"}]},
    {"t": "quote", "q": "Concentration creates fragility.", "by": "Vinay Joosery, \"The Monolithic Trap\""},
)
add("dbaas-4",
    {"t": "logos", "items": [{"i": "🏢", "l": "Tenant A", "s": "own VMs"}, {"i": "🏬", "l": "Tenant B", "s": "own VMs"}, {"i": "🏭", "l": "Tenant C", "s": "own VMs"}], "cap": "Isolated · no noisy neighbours · quotas"},
    {"t": "grid", "cols": 2, "items": [{"k": "postgres", "l": "Engines"}, {"i": "🔢", "l": "Versions"}, {"i": "📦", "l": "Sizes"}, {"i": "🌍", "l": "Regions"}]},
    {"t": "flow", "steps": [{"i": "📏", "l": "Meter per tenant per hour"}, {"i": "🧾", "l": "Provider billing", "s": "e.g. WHMCS"}, {"i": "🏷️", "l": "Your brand on the portal"}]},
    {"t": "vs", "a": {"t": "Build", "k": "ansible", "items": ["Ansible, scripts, operators", "Booking.com scale only"]}, "b": {"t": "Buy", "k": "ccx", "items": ["CCX ready-made", "Or CC under your portal"]}},
    {"t": "grid", "cols": 3, "items": [{"i": "💶", "l": "Premium over compute"}, {"i": "🧲", "l": "Stickiest workload", "c": "#19c3a6"}, {"i": "🥊", "l": "Beat hyperscalers on more than price", "c": "#ffb020"}]},
)
add("sovereignty-3",
    {"t": "stack", "layers": [{"l": "Access and auditability", "i": "🔍"}, {"l": "Unified operational standards", "i": "📐"}, {"l": "Loosely coupled DB & orchestration", "i": "🧩"}]},
    {"t": "vs", "a": {"t": "Hyperscaler sovereign regions", "k": "aws", "items": ["AWS European Sovereign Cloud", "Microsoft EU Data Boundary", "Still US-owned"]}, "b": {"t": "Sovereign DBaaS", "k": "s9", "items": ["Control", "Portability", "Local operators"]}},
    {"t": "flow", "steps": [{"i": "🗃️", "l": "Your data"}, {"i": "🧠", "l": "Your models"}, {"i": "🏠", "l": "Your infrastructure"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "🪖", "l": "Defence"}, {"i": "🏛️", "l": "Government"}, {"i": "⚡", "l": "Critical infrastructure"}], "cap": "Air-gapped: ClusterControl installs offline"},
    {"t": "grid", "cols": 1, "items": [{"i": "🛡️", "l": "\"Protectionism?\"", "s": "→ resilience and choice"}, {"i": "🔐", "l": "\"Hyperscalers are safer\"", "s": "→ control, audits, certifications"}, {"i": "💸", "l": "\"More expensive\"", "s": "→ TCO and switching costs"}]},
)
add("cc-4",
    {"t": "grid", "cols": 2, "items": [{"k": "clickhouse", "l": "ClickHouse support"}, {"k": "postgres", "l": "PG backups to S3, PG17 incremental"}, {"i": "📏", "l": "Usage metering"}, {"i": "⚡", "l": "Parallel deployments"}]},
    {"t": "grid", "cols": 2, "items": [{"i": "🔑", "l": "SSO: OIDC, SAML 2.0"}, {"i": "🤖", "l": "MCP Server 1.0"}, {"k": "kubernetes", "l": "Mongo & Elastic operators"}, {"k": "linux", "l": "RHEL, Rocky, Alma 10"}]},
    {"t": "flow", "steps": [{"i": "💬", "l": "Ask the AI", "s": "\"why is it slow?\""}, {"i": "🔌", "l": "MCP → ClusterControl"}, {"i": "🧪", "l": "Dry run"}, {"i": "✅", "l": "Admin approves", "s": "audited"}]},
    {"t": "flow", "steps": [{"i": "📈", "l": "Metrics & logs"}, {"i": "🤖", "l": "Support Assistant GPT"}, {"i": "🎯", "l": "Root cause, faster"}]},
    {"t": "flow", "steps": [{"i": "🐤", "l": "Canary"}, {"i": "🌊", "l": "Maintenance waves"}, {"i": "🚧", "l": "Recovery gates"}], "cap": "Standardize database operations. Keep control of your infrastructure."},
)
add("customers-3",
    {"t": "grid", "cols": 3, "items": [{"k": "ccx", "l": "Providers", "s": "Bulutistan, VentraIP, Elastx, GooshCloud"}, {"i": "🧑‍🔧", "l": "Integrators", "s": "ABSA, Quod, Eurofunk", "c": "#ffb020"}, {"i": "🌏", "l": "Regional resellers", "s": "BSrE, CoralPay, EtnaID", "c": "#a87bff"}]},
    {"t": "flow", "steps": [{"i": "🧗", "l": "Challenge"}, {"i": "🛠️", "l": "Solution"}, {"i": "📊", "l": "Result", "s": "measurable"}, {"i": "💬", "l": "Quote", "s": "named person"}]},
    {"t": "grid", "cols": 3, "fast": 1, "items": [{"i": "💳", "l": "Payments", "s": "uptime, PCI DSS"}, {"i": "🏥", "l": "Healthcare", "s": "uptime, residency"}, {"i": "🏛️", "l": "Government", "s": "sovereignty, on-prem"}, {"i": "🧑‍💻", "l": "SaaS", "s": "cost, failover"}, {"i": "☁️", "l": "Providers", "s": "revenue, retention"}]},
    {"t": "stats", "items": [{"n": "few", "l": "partner-led case studies", "c": "#ff7a59"}, {"n": "2", "l": "CCX provider stories (Elastx, DRT)", "c": "#ffb020"}, {"n": "you", "l": "build the proof", "c": "#3ddc97"}]},
)
add("market-3",
    {"t": "flow", "steps": [{"l": "Neon", "i": "🟢"}, {"l": "Databricks", "i": "🧱"}, {"l": "Crunchy", "i": "🐘"}, {"l": "Snowflake", "i": "❄️"}], "cap": "Independence becomes a differentiator"},
    {"t": "logos", "items": ["evroc", "cleura", "safespring", "elastx", "ovh", "scaleway", {"l": "STACKIT", "i": "🇩🇪"}]},
    {"t": "flow", "steps": [{"i": "🤖", "l": "AI assistant"}, {"i": "🔌", "l": "MCP"}, {"i": "🛂", "l": "Approvals, audit, dry run"}, {"k": "postgres", "l": "Databases"}]},
    {"t": "flow", "steps": [{"k": "github", "l": "Pull request"}, {"k": "kubernetes", "l": "Platform"}, {"i": "🗄️", "l": "Self-service database"}]},
    {"t": "stack", "layers": [{"l": "3 · Technology alliances", "s": "Mirantis, Nutanix, Zadara, FishOS", "i": "🔗"}, {"l": "2 · Consultancies & integrators", "s": "ClusterControl, migrations", "i": "🧑‍🔧"}, {"l": "1 · Regional cloud providers", "s": "CCX", "k": "ccx"}]},
)
add("partners-3",
    {"t": "funnel", "steps": [{"l": "~33 listed"}, {"l": "Latent", "s": "relationship, no deals"}, {"l": "Active", "s": "deal in last 12 months"}]},
    {"t": "grid", "cols": 3, "fast": 1, "items": [{"i": "🧩", "l": "Wrong fit"}, {"i": "🎓", "l": "No enablement"}, {"i": "💸", "l": "No incentive"}, {"i": "🕳️", "l": "No pipeline"}, {"i": "⚔️", "l": "Channel conflict"}, {"i": "🔧", "l": "Fix or let go", "c": "#3ddc97"}]},
    {"t": "stats", "items": [{"n": "ARR", "l": "new, from recruited partners"}, {"n": "#", "l": "signed & activated", "c": "#19c3a6"}, {"n": "⏱", "l": "time to first deal", "c": "#ffb020"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "🧪", "l": "Technical", "s": "sandbox, training, POC"}, {"i": "💶", "l": "Commercial", "s": "margins, deal-reg, terms", "c": "#3ddc97"}, {"i": "📣", "l": "Marketing", "s": "content, events, leads", "c": "#ffb020"}]},
)
add("program-5",
    {"t": "cycle", "center": "Joint plan", "steps": [{"i": "🎯", "l": "Goals"}, {"i": "🧑‍💼", "l": "Sponsors"}, {"i": "📈", "l": "Pipeline"}, {"i": "🗓️", "l": "QBR"}]},
    {"t": "bars", "title": "Partner health score", "items": [{"l": "Engagement", "v": 35, "t": "training, portal, registrations"}, {"l": "Pipeline & revenue", "v": 45, "t": "the core", "c": "#3ddc97"}, {"l": "Satisfaction", "v": 20, "t": "partner NPS", "c": "#ffb020"}]},
    {"t": "cycle", "center": "Feedback loop", "steps": [{"i": "📥", "l": "Collect"}, {"i": "💰", "l": "Rank by revenue"}, {"i": "🛠️", "l": "Product"}, {"i": "📣", "l": "Tell partners"}]},
    {"t": "grid", "cols": 3, "items": [{"i": "🐝", "l": "Too many partners", "c": "#ff5a5a"}, {"i": "📑", "l": "Complex tiers & paperwork", "c": "#ff5a5a"}, {"i": "⌛", "l": "Conflict & slow payouts", "c": "#ff5a5a"}]},
    {"t": "timeline", "items": [{"y": "Q1", "l": "Diagnose, rules, top-partner plans, Spanish pilot"}, {"y": "Q2", "l": "Program v1, recruit, first activations"}, {"y": "Q3–Q4", "l": "Scale what works, case studies, revenue share target"}]},
)
add("role-3",
    {"t": "people", "items": [{"img": T("vinay-joosery"), "l": "Vinay", "s": "market, vision, where to bet"}]},
    {"t": "people", "items": [{"img": T("johan-andersson"), "l": "Johan", "s": "architecture, certification, POC standards"}]},
    {"t": "people", "items": [{"img": T("alexander-yu"), "l": "Alexander", "s": "roadmap, metering, monthly partner feedback"}]},
    {"t": "people", "items": [{"img": T("simona-lazea"), "l": "Simona", "s": "deal-reg, comp neutrality, shared HubSpot forecast"}]},
    {"t": "people", "items": [{"img": T("kyle-buzzell"), "l": "Kyle", "s": "partner page, launches, lead routing"}]},
)

out = pathlib.Path(__file__).resolve().parent.parent / "visuals.json"
out.write_text(json.dumps({"code": CODE, "logos": LOGOS, "slides": V}, ensure_ascii=False, separators=(",", ":")))
print(out, len(V), "slides with visuals")
