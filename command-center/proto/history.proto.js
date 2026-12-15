(() => {
  const qs = new URLSearchParams(location.search);
  if (!qs.has("variant")) return;

  const variant = qs.get("variant");

  const LAST_VISIT = "Fri 17:40";
  const CCR = "olly/command-center";
  const F = {
    talk: { title: "Talk to a running agent" },
    pickers: { title: "Composer pickers" },
    usage: { title: "Usage meters" },
    shortcuts: { title: "Shortcuts" },
    stream: { title: "Pushed stream" },
    timing: { title: "Loop timing" },
    billing: { title: "Billing" },
    testing: { title: "Testing abstractions" },
  };

  const S = (project, repo, num, title, feature, daysAgo, ago, cost, l2m, pushes, runs, since, outcome = "merged") => ({
    ref: repo === CCR ? `#${num}` : `${repo.replace("olly/", "")}#${num}`,
    project, repo, title, feature, featureTitle: F[feature].title, daysAgo, ago, cost, l2m, pushes, runs, since, outcome,
  });
  const SETTLED = [
    S("command-center", CCR, 205, "Result card per run", "talk", 0, "1h", 2.10, "3h 20m", 1, 2, true),
    S("command-center", CCR, 201, "Run boundaries in the transcript view", "talk", 0, "3h", 1.84, "2h 05m", 2, 2, true),
    S("acme", "acme/api", 5, "Wire the export job", "billing", 0, "5h", 3.40, "5h 10m", 3, 3, true),
    S("command-center", CCR, 81, "Weekly window meter", "usage", 1, "1d", 1.22, "1h 40m", 1, 1, true),
    S("command-center", CCR, 80, "Five-hour window meter", "usage", 1, "1d", 1.95, "2h 50m", 2, 2, true),
    S("command-center", CCR, 199, "Effort chip in the composer footer", "pickers", 2, "2d", 0.96, "1h 10m", 1, 1, true),
    S("job-scraper", "olly/job-scraper", 39, "Fake clock for the scheduler", "testing", 2, "2d", 0.70, "", 0, 1, true, "closed"),
    S("command-center", CCR, 208, "Raw-log filter", "talk", 3, "3d", 1.30, "1h 55m", 1, 1, false),
    S("command-center", CCR, 196, "Keyboard sheet", "shortcuts", 4, "4d", 1.12, "2h 30m", 2, 2, false),
    S("command-center", CCR, 195, "Palette scopes", "shortcuts", 4, "4d", 0.88, "1h 20m", 1, 1, false),
    S("acme", "acme/web", 4, "Billing page skeleton", "billing", 5, "5d", 2.45, "4h 05m", 2, 2, false),
    S("job-scraper", "olly/job-scraper", 38, "Recorder transport", "testing", 6, "6d", 1.60, "3h 00m", 2, 2, false),
    S("command-center", CCR, 190, "Stream reconnect backoff", "stream", 7, "7d", 1.75, "2h 40m", 2, 2, false),
    S("command-center", CCR, 188, "Frame diff on the wire", "stream", 7, "7d", 3.10, "6h 15m", 4, 3, false),
    S("command-center", CCR, 187, "SSE heartbeat", "stream", 10, "10d", 0.92, "1h 05m", 1, 1, false),
    S("acme", "acme/api", 3, "Health endpoint", "billing", 11, "11d", 0.64, "50m", 1, 1, false),
    S("command-center", CCR, 180, "Tick timing log", "timing", 13, "13d", 1.40, "2h 10m", 1, 1, false),
    S("job-scraper", "olly/job-scraper", 35, "Golden file helper", "testing", 14, "14d", 1.05, "1h 45m", 1, 1, false),
  ];
  const UNLAUNCHED = [
    { title: "Factory hashes", tickets: 3, ready: 1, waves: 3 },
    { title: "Composer pickers, part 2", tickets: 4, ready: 2, waves: 2 },
    { title: "Insights all-time range", tickets: 2, ready: 2, waves: 1 },
  ];

  Object.keys(window.SHELL.rail.doneCount).forEach((k) => {
    window.SHELL.rail.doneCount[k] = SETTLED.filter((t) => t.daysAgo < 7 && (k === "all" || t.project === k)).length;
  });

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => `${Math.round(n * 2.2)}% of five-hour`;
  const glyph = (g, word) => `<span class="glyph glyph-${g}"><span class="sr">${esc(word)}</span></span>`;
  const outcomeWord = (t) => (t.outcome === "merged" ? "Merged" : "Closed, not merged");
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const facts = (t) => t.outcome === "merged"
    ? `${t.l2m} launch to merge · ${plural(t.pushes, "push", "pushes")} to green · ${plural(t.runs, "run", "runs")}`
    : "PR closed without merging · worktree freed";
  const minutes = (l2m) => { const h = /(\d+)h/.exec(l2m); const m = /(\d+)m/.exec(l2m); return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0); };

  function stats(ts) {
    const merged = ts.filter((t) => t.outcome === "merged");
    const mins = merged.map((t) => minutes(t.l2m)).sort((a, b) => a - b);
    const med = mins.length ? mins[Math.floor(mins.length / 2)] : 0;
    return {
      settled: ts.length, merged: merged.length, closed: ts.length - merged.length,
      cost: money(ts.reduce((s, t) => s + t.cost, 0)),
      median: med ? `${Math.floor(med / 60)}h ${String(med % 60).padStart(2, "0")}m` : "–",
    };
  }

  const ledgerRow = (t) => `<li><a href="#" class="lr hp-row" data-act="settled" data-ref="${esc(t.ref)}">${glyph(t.outcome === "merged" ? "done" : "queued", outcomeWord(t))}
    <span class="lr-main"><span class="lr-title"><span>${esc(t.title)}</span><span class="lr-ref">${esc(t.ref)}</span></span>
      <span class="lr-meta"><span>${esc(outcomeWord(t))} · ${esc(facts(t))}</span></span></span>
    <span class="hp-where"><span>${esc(t.featureTitle)}</span><span>${esc(t.repo)}</span></span>
    <span class="hp-cost">${money(t.cost)}</span><span class="lr-time">${esc(t.ago)}</span></a></li>`;

  const keycaps = (k) => k.split(" ").map((c) => `<kbd>${esc(c)}</kbd>`).join("");
  const btn = (a, kind) => {
    const cls = `btn ${kind === "primary" ? "btn-primary" : kind === "link" ? "btn-quiet hp-link" : "btn-secondary"}`;
    const icon = a.icon ? CC.icon(a.icon) : "";
    const k = a.key && kind !== "link" ? `<kbd>${esc(a.key)}</kbd>` : "";
    return a.href
      ? `<a class="${cls}" href="${a.href}">${icon}<span>${esc(a.label)}</span>${k}</a>`
      : `<button class="${cls}" data-act="${a.act}"${a.data ? ` data-v="${esc(a.data)}"` : ""}>${icon}<span>${esc(a.label)}</span>${k}</button>`;
  };
  const chips = (cs) => (cs?.length ? `<div class="hp-chips">${cs.map((c) => `<button class="hp-chip" data-act="unfilter" data-v="${esc(c.key)}" aria-label="Remove filter ${esc(c.label)}"><span>${esc(c.label)}</span>${CC.icon("close")}</button>`).join("")}</div>` : "");

  const dispatchMeta = (f) => `${plural(f.tickets, "ticket", "tickets")} · ${f.ready} ready now · ${plural(f.waves, "wave", "waves")}`;
  const featureRow = (f, end) => `<li><button class="hp-drow" data-act="dispatch" data-v="${esc(f.title)}" data-q="${esc(f.title.toLowerCase())}">${CC.icon("graph")}<span class="hp-drow-main"><b>${esc(f.title)}</b><span>${esc(dispatchMeta(f))}</span></span>${end}</button></li>`;

  function commandBar({ project, noProject }) {
    if (noProject) {
      return `<div class="hp-cmd"><label class="hp-cmd-input">${CC.icon("repo")}<input placeholder="owner/repo, or a path to a local clone" aria-label="Repository" data-cmd><kbd>⏎</kbd></label>
        <p class="hp-cmd-note">Needs <code>gh auth status</code> to pass on this machine.</p></div>`;
    }
    return `<div class="hp-cmd"><label class="hp-cmd-input">${CC.icon("launch")}<button type="button" class="hp-scope" data-act="noop">${esc(project)}${CC.icon("down")}</button><input placeholder="Launch a feature…" aria-label="Feature to launch" aria-expanded="false" data-cmd autocomplete="off"><span class="hp-cmd-hint">${UNLAUNCHED.length} ready</span><kbd>C</kbd></label>
      <div class="hp-cmd-drop"><ul class="hp-cmd-list">${UNLAUNCHED.map((f) => featureRow(f, '<span class="hp-drow-go">Launch</span><kbd class="hp-enter">⏎</kbd>')).join("")}</ul></div></div>`;
  }

  function consoleBlock(e) {
    const mark = { "first-run": '<span class="brand-mark"></span>', "caught-up": glyph("done", "Caught up"), filtered: CC.icon("filter") }[e.kind];
    const keys = e.keys?.length ? `<dl class="hp-keys">${e.keys.map(([label, k]) => `<div><dt>${esc(label)}</dt><dd>${keycaps(k)}</dd></div>`).join("")}</dl>` : "";
    const launcher = e.launcher ? commandBar(e) : "";
    return `<div class="hp-console${e.compact ? " is-compact" : ""}${launcher ? " has-launcher" : ""}" data-kind="${e.kind}">
      <span class="hp-mark${e.kind === "first-run" ? " is-brand" : ""}" aria-hidden="true">${mark}</span>
      <h2 class="hp-title">${esc(e.title)}</h2><p class="hp-body">${esc(e.body)}</p>${chips(e.chips)}${launcher}
      <div class="hp-actions">${e.primary ? btn(e.primary, "primary") : ""}${e.secondary ? btn(e.secondary, e.secondaryKind || "secondary") : ""}</div>${keys}</div>`;
  }

  function markActive(list) {
    const rows = [...list.querySelectorAll(".hp-drow")];
    rows.forEach((r) => r.classList.remove("is-active"));
    rows.find((r) => !r.parentElement.hidden)?.classList.add("is-active");
  }
  document.addEventListener("input", (e) => {
    if (!e.target.matches("[data-cmd]")) return;
    const list = e.target.closest(".hp-cmd").querySelector(".hp-cmd-list");
    if (!list) return;
    const q = e.target.value.trim().toLowerCase();
    list.querySelectorAll(".hp-drow").forEach((r) => { r.parentElement.hidden = !!q && !r.dataset.q.includes(q); });
    markActive(list);
  });
  const setOpen = (cmd, open) => {
    if (!cmd.querySelector(".hp-cmd-list")) return;
    cmd.classList.toggle("is-open", open);
    cmd.querySelector("[data-cmd]").setAttribute("aria-expanded", open);
    if (open) markActive(cmd.querySelector(".hp-cmd-list"));
  };
  document.addEventListener("focusin", (e) => { const cmd = e.target.closest(".hp-cmd"); if (cmd) setOpen(cmd, true); });
  document.addEventListener("focusout", (e) => {
    const cmd = e.target.closest(".hp-cmd");
    if (cmd && !cmd.contains(e.relatedTarget)) setOpen(cmd, false);
  });
  document.addEventListener("click", (e) => {
    const d = e.target.closest('[data-act="dispatch"]');
    if (d) CC.toast(`Launch queued for ${d.dataset.v}. The loop starts its ready tickets on the next tick.`);
  });
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (e.target.closest(".hp-cmd.is-open") && e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      document.activeElement.blur();
      return;
    }
    if (typing && e.target.matches("[data-cmd]") && e.key === "Enter") {
      e.preventDefault();
      const active = e.target.closest(".hp-cmd").querySelector(".hp-drow.is-active");
      if (active) active.click(); else CC.toast(e.target.value ? `Adds ${e.target.value}. Not wired in this prototype.` : "Type a repo first.");
      return;
    }
    if (typing) return;
    const cmd = document.querySelector("[data-cmd]");
    if (cmd && e.key === "c") { e.preventDefault(); e.stopImmediatePropagation(); cmd.focus(); }
  }, true);

  function bar(states, current) {
    const go = (mut) => { const p = new URLSearchParams(location.search); mut(p); location.search = p.toString(); };
    const si = Math.max(0, states.findIndex((s) => s.id === current));
    const setState = (id) => go((p) => { ["tab", "feature", "range", "page", "q"].forEach((k) => p.delete(k)); p.set("state", id); });
    document.body.insertAdjacentHTML("beforeend", `<div class="hp-bar" role="toolbar" aria-label="Prototype states">
      <span class="hp-bar-v">States</span><span class="hp-bar-sep"></span>${states.map((s) => `<button data-hp="state" data-s="${s.id}" aria-pressed="${s.id === current}">${esc(s.label)}</button>`).join("")}</div>`);
    document.querySelector(".hp-bar").addEventListener("click", (e) => {
      const b = e.target.closest("[data-hp]");
      if (b) setState(b.dataset.s);
    });
    addEventListener("keydown", (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      setState(states[(si + (e.key === "ArrowLeft" ? -1 : 1) + states.length) % states.length].id);
    });
  }

  function emptyRail({ keepDone }) {
    const R = window.SHELL.rail;
    HP.groups = () => structuredClone(R.groups.filter((g) => keepDone && g.key === "done"));
    if (!keepDone) Object.keys(R.doneCount).forEach((k) => { R.doneCount[k] = 0; });
    if (!keepDone) window.SHELL.nav.forEach((n) => { delete n.warn; });
    window.SHELL.nav.forEach((n) => { if (n.badge) Object.keys(n.badge).forEach((k) => { n.badge[k] = n.id === "factory" ? "0 queued" : "0"; }); });
    window.SHELL.foot.forEach((n) => { if (n.aside) n.aside = ""; });
  }

  const hideHeaderLaunch = () => { const a = document.querySelector(".ph-actions"); if (a) a.hidden = true; };

  const readyCount = UNLAUNCHED.length;

  window.HP = { variant, qs, LAST_VISIT, F, SETTLED, readyCount, esc, plural, stats, ledgerRow, consoleBlock, bar, emptyRail, hideHeaderLaunch };
})();
