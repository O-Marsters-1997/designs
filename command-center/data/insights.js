(() => {
  const PROJECTS = ["command-center", "acme", "job-scraper"];
  const SCOPES = ["all", ...PROJECTS];
  const REPOS = { "command-center": ["command-center"], acme: ["acme/web", "acme/api"], "job-scraper": ["olly/job-scraper"] };
  const SKILLS = { "command-center": ["solid-app", "tdd", "frontend-best-practices"], acme: ["tdd", "go-idiomatic", "code-review"], "job-scraper": ["tdd", "go-testing"] };
  const NOW = new Date(2026, 11, 4, 14, 0);
  const HOUR = 36e5;

  const M = (project, repo, ref, title, feature, h) => ({ project, repo, ref, title, feature, h });
  const MERGED = [
    M("command-center", "command-center", "#205", "Result card per run", "Talk to a running agent", 1),
    M("command-center", "command-center", "#201", "Run boundaries in the transcript view", "Talk to a running agent", 3),
    M("acme", "acme/api", "acme/api#5", "Wire the export job", "Billing", 5),
    M("command-center", "command-center", "#208", "Raw-log filter", "Talk to a running agent", 9),
    M("command-center", "command-center", "#199", "Effort chip in the composer footer", "Composer pickers", 26),
    M("command-center", "command-center", "#81", "Weekly limit meter", "Usage meters", 30),
    M("command-center", "command-center", "#80", "Five-hour window meter", "Usage meters", 33),
    M("acme", "acme/api", "acme/api#3", "Add the invoice model", "Payments", 50),
    M("job-scraper", "olly/job-scraper", "job-scraper#38", "Golden-test the greenhouse adapter", "Source adapters", 75),
    M("command-center", "command-center", "#77", "Usage line parser", "Global view", 98),
    M("acme", "acme/web", "acme/web#9", "Wire the Stripe webhook", "Payments", 146),
    M("job-scraper", "olly/job-scraper", "job-scraper#36", "Golden-test the lever adapter", "Source adapters", 196),
    M("command-center", "command-center", "#74", "Reset-time formatter", "Global view", 218),
    M("acme", "acme/web", "acme/web#8", "Document the refund flow", "Payments", 266),
    M("command-center", "command-center", "#71", "Project filter for the rail", "Global view", 316),
    M("job-scraper", "olly/job-scraper", "job-scraper#33", "Introduce storetest", "Source adapters", 362),
    M("acme", "acme/api", "acme/api#2", "Extract the tax table", "Payments", 410),
    M("command-center", "command-center", "#68", "Ticket index schema", "Global view", 482),
    M("acme", "acme/web", "acme/web#6", "Add the billing settings page", "Payments", 578),
    M("job-scraper", "olly/job-scraper", "job-scraper#30", "Recorder for HTTP fixtures", "Source adapters", 650),
    M("acme", "acme/api", "acme/api#1", "Retry failed charges", "Payments", 818),
    M("command-center", "command-center", "#63", "Feature grouping", "Global view", 914),
    M("acme", "acme/api", "acme/api#4", "Seed the plan catalogue", "Payments", 1082),
    M("job-scraper", "olly/job-scraper", "job-scraper#27", "Table-drive the parser tests", "Source adapters", 1200),
  ].map((m, i) => {
    const h = (n) => ((i * n + 11) % 17) / 16;
    const tokens = Math.round(120000 + h(37) * 380000);
    const pushes = i % 5 === 3 ? 3 + (i % 2) : i % 3 === 0 ? 2 : 1;
    const conflicted = i % 7 === 3;
    const skills = SKILLS[m.project];
    const stages = i === 13 || i === 20 ? null : [["Setup", 0.08 + h(5) * 0.06], ...skills.map((s, j) => [s, (skills.length - j) * (0.5 + h(13 + j))]),
      ...(i % 4 === 2 ? [["Follow-ups", 0.4]] : []), ...(conflicted ? [["Resolve", 0.3]] : [])];
    const total = stages ? stages.reduce((n, s) => n + s[1], 0) : 1;
    return {
      ...m, tokens, pushes, conflicted, refreshed: conflicted || i % 4 === 1,
      spend: Math.round(tokens * 13.64 / 1e4) / 100,
      wall: Math.round(900 + h(23) * 5400), tools: Math.round(30 + h(29) * 120), pct: (tokens / 5.2e6) * 100,
      stages: stages && stages.map(([label, w]) => ({ label, tokens: Math.round((w / total) * tokens) })),
    };
  });

  const PARKS = [
    { reason: "Needs a decision on the API shape", example: "Should refunds be a separate endpoint or a flag on charges?", project: "acme", days: 3, tokens: 84000 },
    { reason: "Needs a decision on the API shape", example: "Keep the v1 invoice fields or rename them now?", project: "acme", days: 19, tokens: 61000 },
    { reason: "Missing credentials", example: "STRIPE_TEST_KEY is not set in the worktree", project: "acme", days: 0.4, tokens: 22000 },
    { reason: "Ticket too large", example: "Splitting into adapter-by-adapter tickets", project: "job-scraper", days: 12, tokens: 143000 },
    { reason: "Blocked by a failing upstream test", example: "queue tests fail on main before any change", project: "job-scraper", days: 26, tokens: 38000 },
    { reason: "Asked how to send queued follow-ups", example: "Combine two queued follow-ups into one prompt, or send them in order?", project: "command-center", days: 0.05, tokens: 31000 },
    { reason: "Ticket too large", example: "The index and the sort want separate PRs", project: "command-center", days: 22, tokens: 117000 },
  ];
  const JOBS = [
    { name: "go test ./queue/...", repo: "olly/job-scraper", project: "job-scraper", days: 0.5, fix: 52000 },
    { name: "lint", repo: "olly/job-scraper", project: "job-scraper", days: 0.5, fix: 9000 },
    { name: "lint", repo: "olly/job-scraper", project: "job-scraper", days: 15, fix: 7000 },
    { name: "e2e / chromium", repo: "command-center", project: "command-center", days: 6, fix: 71000 },
    { name: "e2e / chromium", repo: "command-center", project: "command-center", days: 24, fix: 64000 },
    { name: "build", repo: "acme/web", project: "acme", days: 9, fix: 18000 },
    { name: "integration", repo: "acme/api", project: "acme", days: 21, fix: 96000 },
  ];
  const CONFLICTS = [
    { path: "cmd/server/main.go", repo: "acme/web", project: "acme", days: 0.4, ticket: "acme/web#1", repeat: false },
    { path: "internal/billing/invoice.go", repo: "acme/api", project: "acme", days: 5, ticket: "acme/api#22", repeat: false },
    { path: "internal/billing/invoice.go", repo: "acme/api", project: "acme", days: 21, ticket: "acme/api#24", repeat: true },
    { path: "go.sum", repo: "acme/api", project: "acme", days: 21, ticket: "acme/api#24", repeat: false, generated: true },
    { path: "apps/web/src/rail.tsx", repo: "command-center", project: "command-center", days: 11, ticket: "#86", repeat: false },
    { path: "apps/web/src/rail.tsx", repo: "command-center", project: "command-center", days: 24, ticket: "#87", repeat: false },
    { path: "app/routes/settings.tsx", repo: "acme/web", project: "acme", days: 27, ticket: "acme/web#14", repeat: false },
  ];
  const PAIRS = [
    { a: "#86", b: "#87", path: "apps/web/src/rail.tsx", feature: "Global view", project: "command-center", days: 24 },
    { a: "acme/api#22", b: "acme/api#24", path: "internal/billing/invoice.go", feature: "Payments", project: "acme", days: 21 },
  ];

  const SPENT_TODAY = { "command-center": 13.42, acme: 8.62, "job-scraper": 4 };
  const BASE = { "command-center": 16.28, acme: 11.22, "job-scraper": 5.72 };
  const daily = (p, d) => (d === 0 ? SPENT_TODAY[p] : Math.round(BASE[p] * (0.55 + (((d * 7 + p.length * 3) % 11) / 10)) * 100) / 100);
  const T212 = { hourly: { 22: 5.74, 23: 3.32 }, today: 9.06 };
  const HOURW = [1, 0, 0, 0, 0, 0, 0, 1, 3, 4, 6, 5, 4, 6, 7, 5, 4, 3, 2, 2, 3, 2, 3, 4];
  function hourly(p) {
    const fixed = p === "command-center" ? T212.hourly : {};
    const left = SPENT_TODAY[p] - Object.values(fixed).reduce((n, v) => n + v, 0);
    const wsum = HOURW.reduce((n, w, i) => n + (fixed[i] != null ? 0 : w), 0);
    return HOURW.map((w, i) => (fixed[i] != null ? fixed[i] : Math.round((left * w / wsum) * 100) / 100));
  }

  const money = (v) => `${v && v < 1 ? v.toFixed(1) : Math.round(v)}%`;
  const tok = (v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${Math.round(v / 1e3)}k` : `${Math.round(v)}`);
  const wall = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, "0")}m` : `${Math.floor(s / 60)}m`);
  const pct = (n, d) => `${d ? Math.round((n / d) * 100) : 0}%`;
  const median = (xs) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const sum = (xs, f = (x) => x) => xs.reduce((n, x) => n + f(x), 0);
  const day = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const ago = (h) => (h < 1 ? "just now" : h < 24 ? `${Math.round(h)}h ago` : h < 48 ? "yesterday" : `${Math.round(h / 24)} days ago`);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const hh = (d) => `${String(d.getHours()).padStart(2, "0")}:00`;
  function ticks(max, fmt) {
    const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw || 1));
    const step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw);
    return { max: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => ({ v: step * i, label: fmt(step * i) })) };
  }

  const RANGES = {
    "24h": { hours: 24, label: "24h", long: "the last 24 hours", prior: "the 24 hours before", unit: "hour" },
    "7d": { hours: 168, label: "7d", long: "the last 7 days", prior: "the 7 days before", unit: "day" },
    "30d": { hours: 720, label: "30d", long: "the last 30 days", prior: "the 30 days before", unit: "day" },
  };
  const slots = (range) => (range === "24h" ? 24 : range === "7d" ? 7 : 30);

  function buckets(range) {
    const n = slots(range);
    if (range === "24h") return Array.from({ length: n }, (_, i) => ({ label: hh(new Date(NOW - (23 - i) * HOUR)), tick: i % 6 === 0 || i === 23 }));
    return Array.from({ length: n }, (_, i) => ({ label: day(new Date(NOW - (n - 1 - i) * 24 * HOUR)), tick: n === 7 || i % 7 === 1 || i === n - 1 }));
  }
  function spendSeries(range, ps) {
    const n = slots(range);
    if (range === "24h") return Array.from({ length: n }, (_, i) => Math.round(sum(ps, (p) => hourly(p)[i]) * 100) / 100);
    return Array.from({ length: n }, (_, i) => Math.round(sum(ps, (p) => daily(p, n - 1 - i)) * 100) / 100);
  }
  function priorSpend(range, ps) {
    if (range === "24h") return sum(ps, (p) => daily(p, 1));
    const n = slots(range);
    return sum(ps, (p) => sum(Array.from({ length: n }, (_, i) => daily(p, n + i))));
  }
  function ticketSeries(range, scope) {
    if (scope !== "all" && scope !== "command-center") return null;
    const n = slots(range);
    return Array.from({ length: n }, (_, i) => (range === "24h" ? T212.hourly[i] || 0 : i === n - 1 ? T212.today : 0));
  }

  const METRICS = [
    { id: "spend", label: "Spend", unit: "spend", val: (r) => r.spend, fmt: money },
    { id: "tokens", label: "Tokens", unit: "tokens", val: (r) => r.tokens, fmt: tok },
    { id: "pct", label: "% of week", unit: "of the weekly limit", val: (r) => r.pct, fmt: (v) => `${v.toFixed(1)}%` },
    { id: "wall", label: "Wall clock", unit: "wall clock", val: (r) => r.wall, fmt: wall },
    { id: "tools", label: "Tool calls", unit: "tool calls", val: (r) => r.tools, fmt: (v) => `${Math.round(v)}` },
  ];
  const REWORK = [
    { id: "green", label: "First push green", pool: (rs) => rs, hit: (r) => r.pushes === 1, hitLabel: "Green on the first push", restLabel: "Needed more pushes", of: ["merged ticket", "merged tickets"] },
    { id: "conflicted", label: "Refreshes conflicted", pool: (rs) => rs.filter((r) => r.refreshed), hit: (r) => r.conflicted, hitLabel: "Refresh conflicted", restLabel: "Refreshed cleanly", of: ["refreshed ticket", "refreshed tickets"] },
    { id: "pushes", label: "Three or more pushes", pool: (rs) => rs, hit: (r) => r.pushes >= 3, hitLabel: "Three or more pushes", restLabel: "Fewer pushes", of: ["merged ticket", "merged tickets"] },
  ];

  function view(range, scope) {
    const R = RANGES[range], ps = scope === "all" ? PROJECTS : [scope];
    const inScope = (x) => ps.includes(x.project);
    const rows = MERGED.filter((r) => inScope(r) && r.h < R.hours);
    const prev = MERGED.filter((r) => inScope(r) && r.h >= R.hours && r.h < R.hours * 2);
    const inDays = (x) => inScope(x) && x.days * 24 < R.hours;
    const repos = ps.flatMap((p) => REPOS[p]);
    const spend = spendSeries(range, ps), total = sum(spend), before = priorSpend(range, ps);
    const green = rows.filter((r) => r.pushes === 1).length;
    const delta = (now, then) => {
      const f = (now - then) / then;
      return `${f < 0 ? "Down" : "Up"} ${Math.abs(f * 100).toFixed(0)}% on ${R.prior}`;
    };
    const tooFew = `Too few tickets in ${R.prior} to compare`;

    const bs = buckets(range);
    const t212 = ticketSeries(range, scope);
    const peak = Math.max(...spend);
    const yc = ticks(peak * 1.1, (v) => `${v % 1 ? v.toFixed(1) : v}%`);
    const cost = {
      yMax: yc.max, yTicks: yc.ticks,
      bars: bs.map((b, i) => ({
        label: b.label, tick: b.tick, value: spend[i], amount: money(spend[i]),
        other: Math.round((spend[i] - (t212 ? t212[i] : 0)) * 100) / 100, ticket: t212 ? t212[i] : 0, ticketAmount: money(t212 ? t212[i] : 0),
      })),
      summary: `Spend per ${R.unit} over ${R.long}: ${money(total)} of five-hour in total, highest ${money(peak)} at ${bs[spend.indexOf(peak)].label}.`,
      unitHead: range === "24h" ? "Hour" : "Day",
      ticket: t212 ? { line: "9% of five-hour so far over 2 runs · launched 1h 24m ago · not merged yet", summary: "#212 Queue follow-ups while a run is going spent 9% of five-hour, all of it in the last two hours." } : null,
    };

    const perTicket = METRICS.map((m) => {
      const vals = rows.map(m.val), med = median(vals);
      const ym = ticks(Math.max(1e-9, ...vals) * 1.15, m.fmt);
      const top = rows.length ? rows.reduce((a, b) => (m.val(b) > m.val(a) ? b : a)) : null;
      return {
        id: m.id, label: m.label,
        figure: rows.length ? m.fmt(med) : "—",
        line: rows.length ? `median ${m.unit} per merged ticket` : `No merged tickets in ${R.long}`,
        delta: !rows.length ? "" : prev.length >= 2 ? delta(med, median(prev.map(m.val))) : tooFew,
        yMax: ym.max, yTicks: ym.ticks, median: med, medianLabel: `Median ${m.fmt(med)}`,
        dots: rows.map((r) => ({ x: 1 - r.h / R.hours, y: m.val(r), ref: r.ref, title: r.title, value: m.fmt(m.val(r)), when: `merged ${ago(r.h)}` })),
        summary: top ? `${plural(rows.length, "merged ticket", "merged tickets")}, median ${m.fmt(med)} ${m.unit}. Highest: ${top.ref} at ${m.fmt(m.val(top))}.` : "No merged tickets.",
        xStart: range === "24h" ? hh(new Date(NOW - 24 * HOUR)) : day(new Date(NOW - R.hours * HOUR)), xEnd: "Now",
      };
    });

    const rbk = range === "24h" ? 6 : range === "7d" ? 7 : 5, span = R.hours / rbk;
    const rbLabel = (i) => {
      const end = new Date(NOW - (rbk - 1 - i) * span * HOUR), start = new Date(end - span * HOUR);
      if (range === "24h") return `${hh(start)}–${hh(end)}`;
      if (range === "7d") return day(end);
      return `${day(new Date(+start + 24 * HOUR))}–${day(end)}`;
    };
    const rework = REWORK.map((k) => {
      const pool = k.pool(rows), hit = pool.filter(k.hit).length, prevPool = k.pool(prev);
      const cols = Array.from({ length: rbk }, (_, i) => {
        const lo = (rbk - 1 - i) * span, inB = pool.filter((r) => r.h >= lo && r.h < lo + span), n = inB.filter(k.hit).length;
        return { label: rbLabel(i), hit: n, rest: inB.length - n, hitText: String(n), restText: String(inB.length - n), totalText: String(inB.length) };
      });
      const yr = ticks(Math.max(4, ...cols.map((c) => c.hit + c.rest)), (v) => `${v}`);
      return {
        id: k.id, label: k.label, figure: pool.length ? pct(hit, pool.length) : "—",
        line: pool.length ? `${hit} of ${plural(pool.length, ...k.of)}` : `No ${k.of[1]} in ${R.long}`,
        delta: !pool.length ? "" : prevPool.length >= 2 ? `${pct(prevPool.filter(k.hit).length, prevPool.length)} in ${R.prior}` : tooFew,
        hitLabel: k.hitLabel, restLabel: k.restLabel, yMax: yr.max, yTicks: yr.ticks, cols, colHead: range === "24h" ? "Hours" : range === "7d" ? "Day" : "Days",
        summary: `${k.label}: ${pool.length ? `${hit} of ${plural(pool.length, ...k.of)}` : "none"} over ${R.long}.`,
      };
    });
    const bands = [["First push", (r) => r.pushes === 1], ["Two pushes", (r) => r.pushes === 2], ["Three or more", (r) => r.pushes >= 3]].map(([label, f]) => {
      const xs = rows.filter(f);
      return { label, count: String(xs.length), share: pct(xs.length, rows.length), tokens: xs.length ? tok(median(xs.map((r) => r.tokens))) : "—", wall: xs.length ? wall(median(xs.map((r) => r.wall))) : "—" };
    });

    const recorded = rows.filter((r) => r.stages);
    const stageTotals = (xs) => {
      const t = {};
      xs.forEach((r) => r.stages.forEach((s) => { t[s.label] = (t[s.label] || 0) + s.tokens; }));
      const all = sum(Object.values(t));
      return Object.entries(t).sort((a, b) => b[1] - a[1]).map(([label, n]) => ({ label, tokens: tok(n), share: pct(n, all), width: Math.round((n / all) * 1000) / 10, tickets: String(xs.filter((r) => r.stages.some((s) => s.label === label)).length) }));
    };
    const unrec = rows.length - recorded.length;

    const group = (xs, key) => xs.reduce((o, x) => ((o[key(x)] ||= []).push(x), o), {});
    const parks = Object.values(group(PARKS.filter(inDays), (x) => x.reason)).sort((a, b) => b.length - a.length).map((xs) => ({ reason: xs[0].reason, example: xs[0].example, times: String(xs.length), tokens: tok(sum(xs, (x) => x.tokens)) }));
    const jobs = Object.values(group(JOBS.filter(inDays), (x) => `${x.name} ${x.repo}`)).sort((a, b) => b.length - a.length).map((xs) => ({ name: xs[0].name, repo: xs[0].repo, failures: String(xs.length), fix: tok(sum(xs, (x) => x.fix)) }));
    const hotspots = Object.values(group(CONFLICTS.filter(inDays), (x) => x.path)).map((xs) => ({ path: xs[0].path, repo: xs[0].repo, generated: !!xs[0].generated, tickets: String(new Set(xs.map((x) => x.ticket)).size), repeats: String(xs.filter((x) => x.repeat).length) }));
    const pairs = PAIRS.filter(inDays).map((x) => ({ a: x.a, b: x.b, path: x.path, line: `${x.feature} · open at once · ${ago(x.days * 24)}` }));

    return {
      sub: `${plural(rows.length, "merged ticket", "merged tickets")} in ${R.long} across ${plural(repos.length, "repo", "repos")}`,
      kpis: [
        { label: "Spend, % of five-hour", value: money(total), sub: delta(total, before) },
        { label: "Merged tickets", value: String(rows.length), sub: `${plural(prev.length, "ticket", "tickets")} in ${R.prior}` },
        { label: "Spend per merged ticket", value: rows.length ? money(total / rows.length) : "—", sub: rows.length ? `median ${money(median(rows.map((r) => r.spend)))} of five-hour from launch to merge` : "Nothing merged yet" },
        { label: "First push green", value: rows.length ? pct(green, rows.length) : "—", sub: rows.length ? `${green} of ${plural(rows.length, "merged ticket", "merged tickets")}` : "Nothing merged yet" },
      ],
      cost, perTicket, rework, bands,
      stages: {
        rows: stageTotals(recorded),
        bars: repos.length > 1 ? repos.map((repo) => ({ repo, rows: stageTotals(recorded.filter((r) => r.repo === repo)) })).filter((b) => b.rows.length) : [],
        unrecorded: unrec ? `${plural(unrec, "earlier ticket was", "earlier tickets were")} not recorded with skill phases and ${unrec === 1 ? "is" : "are"} left out.` : "",
      },
      merged: {
        count: String(rows.length),
        rows: rows.map((r) => ({ ref: r.ref, title: r.title, feature: r.feature, repo: r.repo, merged: ago(r.h), spend: money(r.spend), tokens: tok(r.tokens), wall: wall(r.wall), pushes: String(r.pushes) })),
      },
      parks, jobs, hotspots, pairs,
    };
  }

  const byRange = {};
  Object.keys(RANGES).forEach((r) => { byRange[r] = {}; SCOPES.forEach((s) => { byRange[r][s] = view(r, s); }); });

  window.VIEW = window.VIEW || {};
  window.VIEW.insights = {
    title: "Insights",
    ranges: Object.entries(RANGES).map(([id, r]) => ({ id, label: r.label, long: r.long })),
    defaultRange: "7d",
    metrics: METRICS.map((m) => ({ id: m.id, label: m.label })),
    reworkMetrics: REWORK.map((k) => ({ id: k.id, label: k.label })),
    byRange,
    ticket: {
      id: "212", ref: "#212", title: "Queue follow-ups while a run is going", href: "session.html?state=needs",
      legend: "#212 Queue follow-ups while a run is going", other: "Every other ticket", open: "Open the ticket",
      outOfScope: "#212 is in command-center, outside this scope.", showIn: "Show it in command-center", clear: "Clear #212",
    },
    limits: {
      rows: [
        { label: "Five-hour", pct: 62, value: "62%", sub: "Resets in 1h 48m" },
        { label: "Weekly", pct: 38, value: "38%", sub: "Resets Monday 09:00" },
      ],
      note: "Launching pauses at 100% of the five-hour limit. Readings come from the usage lines agents write while they run, so a window with no recent run has no reading.",
    },
    copy: {
      cost: { title: "Spend over time", note: "Spend across every run in this scope as a share of one five-hour window, including runs that have not merged.", legend: "Spend" },
      perTicket: { title: "Per merged ticket", note: "Each dot is one merged ticket, from launch to merge. The line is the median." },
      rework: { title: "Rework", note: "How many pushes merged tickets needed before CI went green, and what the extra pushes cost." },
      stages: { title: "Where a ticket's tokens go", note: "Share of tokens by stage, largest first.", byRepo: "By repo", source: "Stages: skills these tickets loaded", empty: "No recorded tickets in this range." },
      merged: { title: "Merged tickets", filter: "Filter by ref, title or feature", noMatch: "No merged tickets match", noMatchHint: "Try a ref like #205, or a feature name.", empty: "Nothing merged in this range.", emptyHint: "Pick a longer range to see earlier merges.", wider: "Show 30 days" },
      parks: { title: "Why runs parked", note: "Reasons agents handed a ticket back to you, with the tokens those runs spent.", empty: "No runs parked in this range." },
      jobs: { title: "Failing jobs", note: "CI checks that failed on a pushed ticket, with the tokens fix runs spent on them.", empty: "No CI job failed in this range." },
      hotspots: { title: "Conflict hotspots", note: "Paths merge conflicts left unresolved. A repeat is a ticket conflicting again on a path it already conflicted on.", empty: "No merge conflicts in this range.", generated: "generated" },
      pairs: { title: "Should have been stacked", note: "Tickets in one feature, open at once, that conflicted on the same hand-written path.", empty: "No conflicting pairs in this range.", and: "and" },
      limits: { title: "Limits" },
      bands: "Merged tickets by pushes needed",
      opens: "Opens the merged ticket for",
      session: "Only #212 has a ticket page in this prototype.",
    },
  };
})();
