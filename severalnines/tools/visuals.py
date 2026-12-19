"""Visuals per slide for Severalnines Prep. Run: python3 severalnines/tools/visuals.py  ->  severalnines/visuals.json
Keys are "<lessonId>:<slideIndex>". Types are rendered by viz.js: ha, hub, planes, logos, grid, flow, cycle, stack,
stats, bars, vs, map, timeline, quote, people, funnel. A slide may also take a list of specs (stacked)."""
import json, pathlib

CODE = 2    # bump when viz.js changes (and set window.S9_VIZ_CODE in viz.js to the same number)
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

out = pathlib.Path(__file__).resolve().parent.parent / "visuals.json"
out.write_text(json.dumps({"code": CODE, "logos": LOGOS, "slides": V}, ensure_ascii=False, separators=(",", ":")))
print(out, len(V), "slides with visuals")
