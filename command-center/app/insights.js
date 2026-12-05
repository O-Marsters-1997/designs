(() => {
  const { byKey } = CC;
  const { st, pages } = APP;
  const main = () => APP.main;

  const SUB = "text-sm text-muted";
  const TABLE_FRAME = "mt-3 overflow-x-auto rounded-lg border border-border-soft";
  const CARD = "rounded-card border border-border bg-surface px-6 py-[22px] max-[560px]:px-4 max-[560px]:py-[18px] [&>h2]:m-0";
  const CHIP = "inline-flex items-center whitespace-nowrap rounded-sm bg-surface-2 px-1.5 py-px font-mono text-[11.5px] tabular-nums text-muted data-[tone=good]:bg-s-done-soft data-[tone=good]:text-[color-mix(in_oklab,var(--color-s-done),var(--color-ink)_28%)] data-[tone=bad]:bg-s-failed-soft data-[tone=bad]:text-[color-mix(in_oklab,var(--color-s-failed),var(--color-ink)_20%)]";
  const LIMIT_LIST = "mt-4 grid list-none gap-4 p-0";
  const LIMIT_ITEM = "grid gap-1.5 text-sm";
  const LIMIT_METER = "h-1.5 w-auto";
  const LEDGER = "w-full [&_thead_th]:font-mono [&_thead_th]:uppercase [&_thead_th]:tracking-[0.06em]";
  const LEDGER_BAR = "h-1.5 w-16 overflow-hidden rounded-sm bg-surface-2";
  const LEDGER_FILL = "block h-full bg-viz";
  const SELECT = "min-h-[30px] rounded-sm border border-border bg-surface px-2 text-xs";
  const PILL_TABS = "inline-flex self-end gap-0.5 mb-4 p-0.5 border border-border rounded-full bg-surface-2 max-[759px]:max-w-full max-[759px]:overflow-x-auto";
  const RANGE_TABS = "inline-flex gap-0.5 p-0.5 border border-border rounded-full bg-surface-2 max-[759px]:max-w-full max-[759px]:overflow-x-auto mb-0 self-auto";
  const TILE = "flex flex-col gap-0.5 rounded-lg border border-transparent px-4 py-3.5 text-inherit no-underline hover:bg-surface-2 aria-[current=page]:border-border aria-[current=page]:bg-viz-soft";
  const CHIP_MARK = "inline-flex items-center rounded-sm bg-surface-2 px-1.5 text-2xs text-muted shrink-0";

  const TODAY = new Date(2026, 9, 16);
  const DAY = 864e5;
  const DEFAULTS = { range: "30d", repo: "", feature: "", metric: "tokens", view: "ticket", rework: "green" };
  const REPOS = ["acme/api", "acme/web", "olly/command-center", "olly/job-scraper"];
  const SKILLS = { acme: ["tdd", "go-idiomatic", "code-review"], "olly/job-scraper": ["tdd", "go-testing"], "olly/command-center": ["solid-app", "tdd", "frontend-best-practices"] };

  const M = (title, repo, feature, ago, key) => ({ title, repo, feature, ago, key });
  const MERGED = [
    M("Wire the export job", "acme/api", "billing", 2, "acme/api#5"),
    M("Weekly limit meter", "olly/command-center", "usage-meters", 4, "olly/command-center#81"),
    M("Add the invoice model", "acme/api", "billing", 5),
    M("Five-hour window meter", "olly/command-center", "usage-meters", 6, "olly/command-center#80"),
    M("Golden-test the greenhouse adapter", "olly/job-scraper", "test-abstractions", 8),
    M("Wire the Stripe webhook", "acme/web", "billing", 9),
    M("Session index schema", "olly/command-center", "global-view", 11),
    M("Document the refund flow", "acme/web", "billing", 14),
    M("Golden-test the lever adapter", "olly/job-scraper", "test-abstractions", 15),
    M("Usage line parser", "olly/command-center", "usage-meters", 18),
    M("Extract the tax table", "acme/api", "billing", 21),
    M("Project filter for the rail", "olly/command-center", "global-view", 24),
    M("Add the billing settings page", "acme/web", "billing", 27),
    M("Introduce storetest", "olly/job-scraper", "test-abstractions", 29),
    M("Reset-time formatter", "olly/command-center", "usage-meters", 33),
    M("Retry failed charges", "acme/api", "billing", 40),
    M("Recorder for HTTP fixtures", "olly/job-scraper", "test-abstractions", 47),
    M("Feature grouping", "olly/command-center", "global-view", 52),
    M("Seed the plan catalogue", "acme/api", "billing", 61),
    M("Table-drive the parser tests", "olly/job-scraper", "test-abstractions", 75),
  ].map((m, i) => {
    const h = (n) => ((i * n + 11) % 17) / 16;
    const tokens = Math.round(120000 + h(37) * 380000);
    const pushes = i % 5 === 3 ? 3 + (i % 2) : i % 3 === 0 ? 2 : 1;
    const follow = i % 4 === 2;
    const conflicted = i % 7 === 3;
    const skills = SKILLS[m.repo.startsWith("acme/") ? "acme" : m.repo];
    const stages = m.ago > 55 ? null : [["Setup", "setup", 0.08 + h(5) * 0.06], ...skills.map((s, j) => [s, String(j + 1), (skills.length - j) * (0.5 + h(13 + j))]),
      ...(follow ? [["Follow-ups", "follow-ups", 0.4]] : []), ...(conflicted ? [["Resolve", "resolve", 0.3]] : [])];
    const total = stages ? stages.reduce((n, s) => n + s[2], 0) : 1;
    return {
      ...m, tokens, pushes, conflicted, refreshed: conflicted || i % 4 === 1,
      wall: Math.round(900 + h(23) * 5400), tools: Math.round(30 + h(29) * 120), pct: (tokens / 5.2e6) * 100,
      stages: stages && stages.map(([label, hue, w]) => ({ label, hue, tokens: Math.round((w / total) * tokens) })),
      merged: new Date(TODAY - m.ago * DAY),
    };
  });

  const PARKS = [
    { reason: "Needs a decision on the API shape", example: "Should refunds be a separate endpoint or a flag on charges?", repo: "acme/api", feature: "billing", ago: 3, tokens: 84000 },
    { reason: "Needs a decision on the API shape", example: "Keep the v1 invoice fields or rename them now?", repo: "acme/api", feature: "billing", ago: 19, tokens: 61000 },
    { reason: "Missing credentials", example: "STRIPE_TEST_KEY is not set in the worktree", repo: "acme/web", feature: "billing", ago: 9, tokens: 22000 },
    { reason: "Ticket too large", example: "Splitting into adapter-by-adapter tickets", repo: "olly/job-scraper", feature: "test-abstractions", ago: 12, tokens: 143000 },
    { reason: "Blocked by a failing upstream test", example: "queue tests fail on main before any change", repo: "olly/job-scraper", feature: "test-abstractions", ago: 26, tokens: 38000 },
    { reason: "Ticket too large", example: "The index and the sort want separate PRs", repo: "olly/command-center", feature: "global-view", ago: 44, tokens: 117000 },
  ];
  const JOBS = [
    { name: "go test ./queue/...", repo: "olly/job-scraper", feature: "test-abstractions", ago: 2, fix: 52000 },
    { name: "lint", repo: "olly/job-scraper", feature: "test-abstractions", ago: 2, fix: 9000 },
    { name: "lint", repo: "olly/job-scraper", feature: "test-abstractions", ago: 15, fix: 7000 },
    { name: "e2e / chromium", repo: "olly/command-center", feature: "usage-meters", ago: 6, fix: 71000 },
    { name: "e2e / chromium", repo: "olly/command-center", feature: "global-view", ago: 24, fix: 64000 },
    { name: "build", repo: "acme/web", feature: "billing", ago: 9, fix: 18000 },
    { name: "integration", repo: "acme/api", feature: "billing", ago: 21, fix: 96000 },
  ];
  const CONFLICTS = [
    { path: "internal/billing/invoice.go", repo: "acme/api", feature: "billing", ago: 5, ticket: "acme/api#22", repeat: false },
    { path: "internal/billing/invoice.go", repo: "acme/api", feature: "billing", ago: 21, ticket: "acme/api#24", repeat: true },
    { path: "go.sum", repo: "acme/api", feature: "billing", ago: 21, ticket: "acme/api#24", repeat: false, generated: true },
    { path: "web/src/rail.tsx", repo: "olly/command-center", feature: "global-view", ago: 11, ticket: "olly/command-center#86", repeat: false },
    { path: "web/src/rail.tsx", repo: "olly/command-center", feature: "global-view", ago: 24, ticket: "olly/command-center#87", repeat: false },
    { path: "app/routes/settings.tsx", repo: "acme/web", feature: "billing", ago: 27, ticket: "acme/web#14", repeat: false },
  ];
  const PAIRS = [
    { a: "olly/command-center#86", b: "olly/command-center#87", path: "web/src/rail.tsx", repo: "olly/command-center", feature: "global-view", ago: 24 },
    { a: "acme/api#22", b: "acme/api#24", path: "internal/billing/invoice.go", repo: "acme/api", feature: "billing", ago: 21 },
  ];

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const median = (xs) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const sum = (xs, f) => xs.reduce((n, x) => n + f(x), 0);
  const fmtTokens = (v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(1)}k` : `${Math.round(v)}`);
  const fmtWall = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, "0")}m` : s >= 60 ? `${Math.floor(s / 60)}m` : `${Math.round(s)}s`);
  const fmtDay = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const pctOf = (n, d) => `${d ? Math.round((n / d) * 100) : 0}%`;
  const ticketName = (k) => k.slice(k.lastIndexOf("#"));

  const METRICS = [
    ["tokens", "Tokens", (r) => r.tokens, fmtTokens],
    ["pct", "% of week", (r) => r.pct, (v) => `${v.toFixed(1)}%`],
    ["wall", "Wall clock", (r) => r.wall, fmtWall],
    ["tools", "Tool calls", (r) => r.tools, (v) => `${Math.round(v)}`],
  ];
  const REWORK = [
    ["green", "First push green", (rs) => rs.filter((r) => r.pushes === 1).length / rs.length, (rs) => rs.length, true],
    ["conflicted", "Refreshes conflicted", (rs) => { const x = rs.filter((r) => r.refreshed); return x.length ? x.filter((r) => r.conflicted).length / x.length : null; }, (rs) => rs.filter((r) => r.refreshed).length, false],
    ["pushes", "Three or more pushes", (rs) => rs.filter((r) => r.pushes >= 3).length / rs.length, (rs) => rs.length, false],
  ];

  function params() {
    const q = new URLSearchParams((st.lastHash || "").split("?")[1] || "");
    const p = Object.fromEntries(Object.entries(DEFAULTS).map(([k, v]) => [k, q.get(k) || v]));
    if (!["7d", "30d", "90d"].includes(p.range)) p.range = DEFAULTS.range;
    if (!REPOS.includes(p.repo)) p.repo = "";
    return p;
  }
  const href = (p, change = {}) => {
    const n = { ...p, ...change }, q = new URLSearchParams();
    Object.entries(n).forEach(([k, v]) => { if (v && v !== DEFAULTS[k]) q.set(k, v); });
    const s = q.toString();
    return s ? `#/insights?${s}` : "#/insights";
  };

  const scoped = (p, offset = 0) => (x) => {
    const days = parseInt(p.range, 10), d = x.ago - offset * days;
    return d >= 0 && d < days && (!p.repo || x.repo === p.repo) && (!p.feature || x.feature === p.feature);
  };
  const weeksOf = (p) => Array.from({ length: Math.ceil(parseInt(p.range, 10) / 7) }, (_, w) => w).reverse();
  const byWeek = (p, rows) => weeksOf(p).map((w) => ({ week: new Date(TODAY - (w + 1) * 7 * DAY + DAY), rows: rows.filter((r) => Math.floor(r.ago / 7) === w) }));

  function chip(now, prev, n, lowerIsBetter) {
    if (!n) return null;
    if (now == null || !prev) return { text: "n too small" };
    const f = (now - prev) / prev;
    return { text: `${f < 0 ? "↘" : "↗"} ${f >= 0 ? "+" : ""}${(f * 100).toFixed(1)}%`, tone: Math.abs(f) < 1e-9 ? "" : (f < 0) === lowerIsBetter ? "good" : "bad" };
  }

  function spark(xs) {
    const pts = xs.filter((x) => x != null);
    if (pts.length < 2) return "";
    const lo = Math.min(...pts), span = Math.max(Math.max(...pts) - lo, 1e-9);
    return pts.map((v, i) => `${i ? "L" : "M"} ${(i * 72 / (pts.length - 1)).toFixed(2)} ${(26 - ((v - lo) / span) * 24).toFixed(2)}`).join(" ");
  }
  const sparkSvg = (id, path) => `<svg class="block flex-none overflow-visible" width="72" height="28" viewBox="0 0 72 28" aria-hidden="true"><defs><linearGradient id="spark-${id}" x1="0" y1="0" x2="0" y2="1"><stop class="[stop-color:var(--color-viz)] [stop-opacity:0.25]" offset="0"></stop><stop class="[stop-color:var(--color-viz)] [stop-opacity:0]" offset="1"></stop></linearGradient></defs><path d="${path} V28 H0 Z" fill="url(#spark-${id})"></path><path class="fill-none stroke-viz stroke-[1.5]" d="${path}"></path></svg>`;

  const chipMark = (c) => (c ? `<span class="${CHIP}"${c.tone ? ` data-tone="${c.tone}"` : ""}>${c.text}</span>` : "");
  const tiles = (label, list, cols = 4) => `<nav class="mt-4 grid gap-2 max-[560px]:grid-cols-2 ${cols === 3 ? "grid-cols-3" : "grid-cols-4"}" aria-label="${label}">${list.map((t) => `<a class="${TILE}" href="${t.href}"${t.current ? ' aria-current="page"' : ""}><span class="${SUB}">${t.label}</span><span class="flex items-end justify-between gap-2"><b class="text-[24px] font-semibold tabular-nums tracking-[-0.02em] max-[560px]:text-[20px]">${t.figure}</b>${t.spark ? sparkSvg(t.id, t.spark) : ""}</span>${t.chip ? `<span>${chipMark(t.chip)}</span>` : ""}</a>`).join("")}</nav>`;
  const pillTabs = (cls, label, tabs) => `<nav class="${cls}" aria-label="${label}">${tabs.map(([h, text, cur]) => `<a class="${APP.sessionKit.PILL_TAB}" href="${h}"${cur ? ' aria-current="page"' : ""}>${text}</a>`).join("")}</nav>`;
  const select = (name, label, all, options, value) => `<select class="${SELECT}" aria-label="${label}" data-ins="${name}"><option value="">${all}</option>${options.map((o) => `<option value="${o}"${o === value ? " selected" : ""}>${o}</option>`).join("")}</select>`;
  const emptyLine = (text, cls = "mt-3") => `<p class="text-muted ${cls} mb-0">${text}</p>`;

  const W = 720, H = 240, PAD = { l: 48, r: 12, t: 12, b: 28 };
  const AXIS = 'fill="var(--color-muted)" font-size="11" font-family="var(--font-mono)"';
  function frame(ymax, fmt, xTicks) {
    const y = (v) => PAD.t + (1 - v / ymax) * (H - PAD.t - PAD.b);
    const grid = [0, 0.5, 1].map((f) => `<line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(ymax * f)}" y2="${y(ymax * f)}" stroke="var(--color-border${f ? "-soft" : ""})"></line><text x="${PAD.l - 8}" y="${y(ymax * f)}" dy="0.32em" text-anchor="end" ${AXIS}>${fmt(ymax * f)}</text>`).join("");
    const ticks = xTicks.map(([x, label, anchor = "middle"]) => `<text x="${x}" y="${H - 8}" text-anchor="${anchor}" ${AXIS}>${label}</text>`).join("");
    return { y, axes: grid + ticks };
  }
  const svg = (label, body) => `<svg class="block h-auto w-full overflow-visible" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${body}</svg>`;

  function ticketChart(p, rows, [, , val, fmt]) {
    const days = parseInt(p.range, 10), xs = [...rows].sort((a, b) => a.merged - b.merged);
    const x = (r) => PAD.l + (1 - r.ago / days) * (W - PAD.l - PAD.r);
    const ymax = Math.max(...xs.map(val)) * 1.15;
    const { y, axes } = frame(ymax, fmt, [[PAD.l, fmtDay(new Date(TODAY - days * DAY)), "start"], [W - PAD.r, fmtDay(TODAY), "end"]]);
    const rolling = xs.map((r, i) => median(xs.slice(Math.max(0, i - 9), i + 1).map(val)));
    const line = xs.map((r, i) => `${i ? "L" : "M"}${x(r).toFixed(1)} ${y(rolling[i]).toFixed(1)}`).join(" ");
    const dots = xs.map((r) => {
      const ref = r.key ? ticketName(r.key) : r.repo;
      const dot = `<circle cx="${x(r).toFixed(1)}" cy="${y(val(r)).toFixed(1)}" r="4.5" fill="var(--color-viz)" fill-opacity="0.8"><title>${esc(`${ref} ${r.title}\nMerged ${fmtDay(r.merged)}\n${fmt(val(r))}${r.key ? "\nClick to open the session" : ""}`)}</title></circle>`;
      return r.key && byKey(r.key) ? `<a href="${APP.sessionHash(r.key)}">${dot}</a>` : dot;
    }).join("");
    return svg("Merged ticket cost", `${axes}<path d="${line}" fill="none" stroke="var(--color-viz)" stroke-width="2" stroke-dasharray="5 4"></path>${dots}`);
  }

  function weekChart(p, rows, [, , val, fmt]) {
    const weeks = byWeek(p, rows).map((w) => ({ ...w, value: w.rows.length ? median(w.rows.map(val)) : null })).filter((w) => w.value != null);
    if (!weeks.length) return emptyLine("No merged tickets in these weeks", "");
    const ymax = Math.max(...weeks.map((w) => w.value)) * 1.15, rangeMedian = median(rows.map(val));
    const x = (i) => PAD.l + (weeks.length === 1 ? (W - PAD.l - PAD.r) / 2 : (i * (W - PAD.l - PAD.r)) / (weeks.length - 1));
    const { y, axes } = frame(ymax, fmt, weeks.map((w, i) => [x(i), fmtDay(w.week), i === 0 && weeks.length > 1 ? "start" : i === weeks.length - 1 && weeks.length > 1 ? "end" : "middle"]));
    const pts = weeks.map((w, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(w.value).toFixed(1)}`).join(" ");
    const base = y(0).toFixed(1);
    return svg("Merged ticket cost", `<defs><linearGradient id="ins-area" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--color-viz)" stop-opacity="0"></stop><stop offset="1" stop-color="var(--color-viz)" stop-opacity="0.3"></stop></linearGradient></defs>${axes}
      <path d="${pts} L${x(weeks.length - 1).toFixed(1)} ${base} L${x(0).toFixed(1)} ${base} Z" fill="url(#ins-area)"></path>
      <line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(rangeMedian)}" y2="${y(rangeMedian)}" stroke="var(--color-meta)" stroke-dasharray="4 4"></line>
      <path d="${pts}" fill="none" stroke="var(--color-viz)" stroke-width="2.25"></path>
      ${weeks.map((w, i) => `<circle cx="${x(i)}" cy="${y(w.value)}" r="10" fill="transparent"><title>Week of ${fmtDay(w.week)}\nMedian ${fmt(w.value)} · ${w.rows.length} tickets</title></circle>`).join("")}`);
  }

  function reworkChart(p, rows) {
    const asPct = p.rework === "pushes";
    const bars = byWeek(p, rows).filter((w) => w.rows.length).map((w) => {
      if (asPct) { const v = w.rows.filter((r) => r.pushes >= 3).length / w.rows.length; return { w, total: v, hit: v, tip: `Week of ${fmtDay(w.week)}\n${(v * 100).toFixed(1)}% needed three or more pushes · ${w.rows.length} tickets` }; }
      const pool = p.rework === "conflicted" ? w.rows.filter((r) => r.refreshed) : w.rows;
      const hit = p.rework === "conflicted" ? pool.filter((r) => !r.conflicted).length : pool.filter((r) => r.pushes === 1).length;
      return { w, total: pool.length, hit, tip: `Week of ${fmtDay(w.week)}\n${hit} of ${pool.length} tickets ${p.rework === "conflicted" ? "refreshed without conflict" : "green on the first push"}` };
    });
    const ymax = asPct ? 1 : Math.max(1, ...bars.map((b) => b.total));
    const band = (W - PAD.l - PAD.r) / bars.length;
    const { y, axes } = frame(ymax, asPct ? (v) => `${Math.round(v * 100)}%` : (v) => `${Math.round(v)}`, bars.map((b, i) => [PAD.l + band * (i + 0.5), fmtDay(b.w.week)]));
    const rect = (i, v, fill, op) => `<rect x="${PAD.l + band * i + 2}" y="${y(v)}" width="${Math.max(band - 4, 1)}" height="${y(0) - y(v)}" fill="${fill}" fill-opacity="${op}"></rect>`;
    return svg("Rework by week", `${axes}${bars.map((b, i) => `<g><title>${b.tip}</title>${asPct ? "" : rect(i, b.total, "var(--color-meta)", 0.35)}${rect(i, b.hit, "var(--color-viz)", 1)}</g>`).join("")}`);
  }

  function stageRows(list) {
    const totals = {};
    list.forEach((r) => r.stages.forEach((s) => { (totals[s.label] ||= { label: s.label, hue: s.hue, tokens: 0 }).tokens += s.tokens; }));
    const rows = Object.values(totals), all = sum(rows, (r) => r.tokens), top = Math.max(...rows.map((r) => r.tokens));
    return rows.map((r) => ({ ...r, share: r.tokens / all, top: r.tokens === top }));
  }
  const stageList = (rows) => `<ul class="${LIMIT_LIST}" aria-label="stage share">${[...rows].sort((a, b) => b.share - a.share).map((r) => `<li class="${LIMIT_ITEM}"><span class="flex items-baseline justify-between gap-2"><span class="stage-key" data-stage="${r.hue}">${esc(r.label)}</span><b class="tabular-nums">${Math.round(r.share * 100)}% <span class="text-muted font-normal">${fmtTokens(r.tokens)}</span></b></span><span class="meter ${LIMIT_METER}" aria-hidden="true"><span class="meter-fill"${r.top ? " data-top" : ""} style="width: ${(r.share * 100).toFixed(2)}%;"></span></span></li>`).join("")}</ul>`;
  const unrecorded = (n) => (n ? `<p class="mt-3 ${SUB}">${n} earlier ${n === 1 ? "ticket was" : "tickets were"} not recorded with skill phases and ${n === 1 ? "is" : "are"} left out.</p>` : "");

  function limit(label, u) {
    return `<li class="${LIMIT_ITEM}"><span class="flex items-baseline justify-between gap-2"><span>${label}</span><b class="tabular-nums">${u.pct}%</b></span><span class="meter ${LIMIT_METER}" role="meter" aria-valuenow="${u.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${label}"><span class="meter-fill" style="width: ${u.pct}%;"></span></span><span class="text-muted text-xs">resets ${u.resets}</span></li>`;
  }

  const ledgerTable = (label, heads, body) => `<div class="${TABLE_FRAME}"><table class="${LEDGER}" aria-label="${label}"><thead><tr>${heads.map((h, i) => `<th scope="col"${i ? ' class="text-right"' : ""}>${h}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
  const barCell = (share, value) => `<td class="text-right tabular-nums"><span class="inline-flex items-center justify-end gap-2"><span class="${LEDGER_BAR} hidden sm:block" aria-hidden="true"><span class="${LEDGER_FILL}" style="width: ${share}%;"></span></span>${value}</span></td>`;
  const card = (id, title, sub, body, extra = "") => `<section class="${CARD}${extra}" aria-labelledby="${id}"><h2 id="${id}">${title}</h2><p class="${SUB}">${sub}</p>${body}</section>`;

  function grouped(list, key) {
    const out = {};
    list.forEach((x) => { (out[key(x)] ||= []).push(x); });
    return Object.entries(out);
  }

  pages.insights = () => {
    const p = params(), days = parseInt(p.range, 10), inScope = scoped(p), prevScope = scoped(p, 1);
    const repoScoped = (x) => !p.repo || x.repo === p.repo;
    const features = [...new Set(MERGED.filter(repoScoped).map((r) => r.feature))].sort();
    if (!features.includes(p.feature)) p.feature = "";
    const rows = MERGED.filter(inScope), prev = MERGED.filter(prevScope);
    const metric = METRICS.find((m) => m[0] === p.metric) || METRICS[0];
    const recorded = rows.filter((r) => r.stages), unrec = rows.length - recorded.length;

    const costTiles = METRICS.map(([id, label, val, fmt]) => {
      const now = rows.length ? median(rows.map(val)) : null, before = prev.length >= 2 ? median(prev.map(val)) : null;
      const weekly = byWeek(p, rows).map((w) => (w.rows.length ? median(w.rows.map(val)) : null));
      return { id, label, href: href(p, { metric: id }), current: id === metric[0], figure: now == null ? "—" : fmt(now), spark: spark(weekly), chip: chip(rows.length >= 2 ? now : null, before, rows.length, true) };
    });
    const rework = REWORK.find((r) => r[0] === p.rework) || REWORK[0];
    const reworkTiles = REWORK.map(([id, label, f, n, higherIsBetter]) => {
      const now = rows.length ? f(rows) : null, before = prev.length >= 2 ? f(prev) : null;
      const weekly = byWeek(p, rows).map((w) => (w.rows.length ? f(w.rows) : null));
      return { id: `rw-${id}`, label, href: href(p, { rework: id }), current: id === rework[0], figure: now == null ? "—" : `${Math.round(now * 100)}%`, spark: spark(weekly), chip: chip(rows.length >= 2 ? now : null, before, n(rows), !higherIsBetter) };
    });
    const sel = costTiles.find((t) => t.current);

    const bands = [["First push", "done", (r) => r.pushes === 1], ["Two pushes", "running", (r) => r.pushes === 2], ["Three or more", "failed", (r) => r.pushes >= 3]].map(([label, g, f]) => {
      const xs = rows.filter(f);
      return `<div class="flex flex-col gap-0.5 border-l-[3px] py-1 pl-3 data-[band=done]:border-l-s-done data-[band=failed]:border-l-s-failed data-[band=running]:border-l-s-running" data-band="${g}"><span class="${SUB}">${label}</span><b class="text-[20px] tabular-nums tracking-[-0.02em]">${xs.length} <span class="text-muted font-normal">${pctOf(xs.length, rows.length)}</span></b><span class="text-muted text-sm">median ${fmtTokens(median(xs.map((r) => r.tokens)))} tokens · ${fmtWall(median(xs.map((r) => r.wall)))}</span></div>`;
    }).join("");

    const flow = recorded.length ? stageRows(recorded) : [];
    const bars = grouped(recorded, (r) => (p.repo ? r.feature : r.repo)).sort(([a], [b]) => a.localeCompare(b)).map(([label, xs]) => ({ label, rows: stageRows(xs) }));
    const stageSource = `<p class="mt-3 ${SUB}">Stages: skills these tickets loaded</p>`;

    const skills = p.repo ? grouped(recorded.flatMap((r) => r.stages.filter((s) => /^\d$/.test(s.hue)).map((s) => ({ ...s, r }))), (s) => s.label)
      .map(([skill, xs]) => ({ skill, tickets: xs.length, share: xs.length / recorded.length, tokens: sum(xs, (s) => s.tokens) })).sort((a, b) => b.tokens - a.tokens) : [];

    const parks = grouped(PARKS.filter(inScope), (x) => x.reason).map(([reason, xs]) => ({ reason, example: xs[0].example, times: xs.length, tokens: sum(xs, (x) => x.tokens) })).sort((a, b) => b.times - a.times || b.tokens - a.tokens);
    const jobs = grouped(JOBS.filter(inScope), (x) => `${x.name}\n${x.repo}`).map(([, xs]) => ({ name: xs[0].name, repo: xs[0].repo, failures: xs.length, fix: sum(xs, (x) => x.fix) })).sort((a, b) => b.failures - a.failures || b.fix - a.fix);
    const hotspots = grouped(CONFLICTS.filter(inScope), (x) => x.path).map(([path, xs]) => ({ path, generated: !!xs[0].generated, tickets: new Set(xs.map((x) => x.ticket)).size, repeats: xs.filter((x) => x.repeat).length })).sort((a, b) => b.tickets - a.tickets);
    const pairs = PAIRS.filter(inScope);
    const topOf = (xs, f) => Math.max(1, ...xs.map(f));

    const scope = `${rows.length} merged ${rows.length === 1 ? "ticket" : "tickets"} in the last ${days} days${p.repo ? ` in ${p.repo}` : ` across ${REPOS.length} repos`}`;

    main().innerHTML = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a><section data-route="insights">
      <header class="mb-5 flex flex-wrap items-end gap-4"><div><h1>Insights</h1><p class="${SUB}">${scope}</p></div>
        <div class="ml-auto flex flex-wrap items-center gap-2">${select("repo", "Repository", `All repos (${REPOS.length})`, REPOS, p.repo)}${pillTabs(RANGE_TABS, "Range", ["7d", "30d", "90d"].map((r) => [href(p, { range: r }), r, r === p.range]))}</div></header>
      <div class="grid grid-cols-1 gap-4">
        <section class="${CARD}" aria-labelledby="cost-h"><h2 id="cost-h">Per merged ticket</h2><p class="${SUB}">Median per ticket, from launch to merge.</p>
          ${tiles("Metric", costTiles)}
          <p class="mt-5 mb-0 flex flex-wrap items-baseline gap-2"><b class="text-3xl font-semibold tabular-nums">${sel.figure}</b><span class="text-muted">median ${sel.label} per ticket${sel.chip ?`, ${chipMark(sel.chip)} vs the prior ${days} days` : ""}</span></p>
          <div class="mt-4 flex flex-wrap items-center justify-between gap-2">${select("feature", "Feature", "All features", features, p.feature)}${pillTabs(PILL_TABS, "Grouping", [[href(p, { view: "ticket" }), "Each ticket", p.view === "ticket"], [href(p, { view: "week" }), "By week", p.view === "week"]])}</div>
          <div class="mt-4">${rows.length ? (p.view === "week" ? weekChart(p, rows, metric) : ticketChart(p, rows, metric)) : `<p class="text-muted">No merged tickets in the last ${days} days</p>`}</div>
        </section>
        <div class="flex min-w-0 flex-col gap-4">
          <section class="${CARD}" aria-labelledby="limits-h"><h2 id="limits-h">Limits</h2><ul class="${LIMIT_LIST}" aria-label="limits">${limit("five-hour", CC.USAGE.fiveHour)}${limit("weekly", CC.USAGE.weekly)}</ul><p class="mt-4 ${SUB}">Readings come from the usage lines agents write while they run, so a window with no recent run has no reading.</p></section>
          ${card("stage-share-h", "Stage share", "Where a ticket's tokens go, largest stage first.", (flow.length ? `<div class="mt-3">${stageList(flow)}</div>${stageSource}` : emptyLine(`No recorded tickets in the last ${days} days`)) + unrecorded(unrec))}
        </div>
      </div>
      ${card("rework-h", "Rework", "How many pushes merged tickets needed before CI went green, and what the extra pushes cost.", tiles("Rework metric", reworkTiles, 3) + (rows.length ? `<div class="mt-4">${reworkChart(p, rows)}</div><div class="mt-4 grid grid-cols-3 gap-3 max-[560px]:grid-cols-[minmax(0,1fr)]">${bands}</div>` : emptyLine(`No merged tickets in the last ${days} days`, "mt-4")), " mt-4")}
      ${card("bars-h", "Where a ticket's tokens go", `Each bar is 100% of the tokens that ${p.repo ? "feature" : "repo"}'s tickets spent.`, (bars.length ? `<ul class="mt-3 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-sm" aria-label="stages">${[...flow].map((s) => `<li class="before:mr-2 before:inline-block before:size-[0.6rem] before:rounded-sm before:bg-(--stage) before:content-['']" data-stage="${s.hue}">${esc(s.label)}</li>`).join("")}</ul>
        <ul class="mt-3 grid list-none gap-3 p-0" aria-label="token share by stage">${bars.map((b) => `<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-3 text-sm max-[560px]:grid-cols-[minmax(0,1fr)]"><span class="min-w-0 truncate" title="${b.label}">${b.label}</span><span class="flex h-3.5 overflow-hidden rounded-sm bg-surface-2" role="img" aria-label="${b.rows.map((r) => `${r.label} ${Math.round(r.share * 100)}%, `).join("")}">${b.rows.map((r) => `<span class="h-full bg-(--stage)" data-stage="${r.hue}" style="width: ${(r.share * 100).toFixed(2)}%;" title="${esc(r.label)} ${Math.round(r.share * 100)}%"></span>`).join("")}</span></li>`).join("")}</ul>${stageSource}` : emptyLine(`No recorded tickets in the last ${days} days`)) + unrecorded(unrec), " mt-4")}
      ${p.repo ? card("skills-h", "Skills", "Skills these tickets loaded, the share of tickets that loaded each, and the tokens spent in them.", (skills.length ? ledgerTable("skills", ["Skill", "Tickets", "Tokens"], skills.map((s) => `<tr><th scope="row" class="w-full max-w-0"><span class="block truncate font-mono" title="${s.skill}">${s.skill}</span></th><td class="text-right tabular-nums"><span class="inline-flex items-center justify-end gap-2"><span class="${LEDGER_BAR}" aria-hidden="true"><span class="${LEDGER_FILL}" style="width: ${Math.round(s.share * 100)}%;"></span></span>${s.tickets} <span class="text-muted">${Math.round(s.share * 100)}%</span></span></td><td class="text-right tabular-nums">${fmtTokens(s.tokens)}</td></tr>`).join("")) : emptyLine(`No skills loaded in the last ${days} days`)) + unrecorded(unrec), " mt-4") : `<p class="text-muted mt-4 mb-0">Pick a repo above to see its skills.</p>`}
      <div class="mt-4 grid grid-cols-1 gap-4">
        ${card("parks-h", "Why runs parked", "Reasons agents handed a ticket back to you, with the tokens those runs spent.", parks.length ? ledgerTable("why runs parked", ["Reason", "Times", "Tokens"], parks.map((r) => `<tr><th scope="row" class="w-full max-w-0"><span class="block truncate" title="${esc(r.example)}">${esc(r.reason)}</span></th>${barCell(Math.round((r.times / topOf(parks, (x) => x.times)) * 100), r.times)}<td class="text-right tabular-nums">${fmtTokens(r.tokens)}</td></tr>`).join("")) : emptyLine(`No parked runs in the last ${days} days`))}
        ${card("jobs-h", "Failing jobs", "CI checks that failed on a pushed ticket, with the tokens fix runs spent on them.", (jobs.length ? ledgerTable("failing jobs", ["Job", "Failures", "Fix tokens"], jobs.map((r) => `<tr><th scope="row" class="w-full max-w-0"><span class="flex min-w-0 items-center gap-2"><span class="truncate font-mono" title="${esc(r.name)}">${esc(r.name)}</span><span class="${CHIP_MARK}">${r.repo}</span></span></th>${barCell(Math.round((r.failures / topOf(jobs, (x) => x.failures)) * 100), r.failures)}<td class="text-right tabular-nums">${fmtTokens(r.fix)}</td></tr>`).join("")) : emptyLine(`No failing jobs in the last ${days} days`)) + `<p class="mt-3 ${SUB}">Rollup checks, such as the repo's insights.rollup_checks (default *-status-check), are left out: they fail whenever any job does.</p>`)}
      </div>
      <div class="mt-4 grid grid-cols-1 gap-4">
        ${card("hotspots-h", "Conflict hotspots", "Paths merge conflicts left unresolved. A repeat is a ticket conflicting again on a path it already conflicted on.", hotspots.length ? `<div class="${TABLE_FRAME}"><table class="w-full" aria-label="conflict hotspots"><thead><tr><th scope="col">Path</th><th scope="col" class="text-right">Tickets</th><th scope="col" class="text-right">Repeats</th></tr></thead><tbody>${hotspots.map((r) => `<tr><th scope="row" class="w-full max-w-0"><span class="flex min-w-0 items-center gap-2"><span class="truncate font-mono" title="${r.path}">${r.path}</span>${r.generated ? `<span class="${CHIP_MARK}">generated</span>` : ""}</span></th><td class="text-right tabular-nums"><span class="inline-flex items-center justify-end gap-2"><span class="meter hidden w-16 sm:block" aria-hidden="true"><span class="meter-fill" style="width: ${Math.round((r.tickets / topOf(hotspots, (x) => x.tickets)) * 100)}%;"></span></span>${r.tickets}</span></td><td class="text-right tabular-nums${r.repeats ? "" : " text-muted"}">${r.repeats || "—"}</td></tr>`).join("")}</tbody></table></div>` : emptyLine(`No conflicts recorded in the last ${days} days`))}
        ${card("stack-h", "Should have been stacked", "Tickets in one feature, open at once, that conflicted on the same hand-written path.", pairs.length ? `<ul class="mt-3 grid list-none gap-3 p-0">${pairs.map((x) => `<li class="grid min-w-0 gap-0.5 text-sm"><span><span class="font-mono" title="${x.a}">${ticketName(x.a)}</span> <span class="text-muted">and</span> <span class="font-mono" title="${x.b}">${ticketName(x.b)}</span></span><span class="min-w-0 truncate font-mono text-muted" title="${x.path}">${x.path}</span></li>`).join("")}</ul>` : emptyLine(`No pairs in the last ${days} days`))}
      </div>
    </section>`;
  };

  const baseChange = pages.onChange;
  pages.onChange = (e) => {
    const name = e.target.dataset?.ins;
    if (name && st.page === "insights") return APP.go(href(params(), name === "repo" ? { repo: e.target.value, feature: "" } : { [name]: e.target.value }));
    return baseChange && baseChange(e);
  };
})();
