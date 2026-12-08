(() => {
  if (!window.HP) return;
  const { variant: v, qs, F, SETTLED, esc, plural, stats, ledgerRow, consoleBlock, readyCount, bar, emptyRail, hideHeaderLaunch } = HP;
  const V = window.VIEW.tickets;
  const STATES = [
    { id: "open", label: "Open work" },
    { id: "done", label: "Done tab" },
    { id: "filtered-empty", label: "Filtered empty" },
    { id: "caught-up", label: "Caught up" },
    { id: "first-run", label: "First run" },
  ];
  const state = STATES.some((s) => s.id === qs.get("state")) ? qs.get("state") : "open";
  if (state === "caught-up") emptyRail({ keepDone: true });
  if (state === "first-run") emptyRail({ keepDone: false });

  const PAGE = 6;
  const RANGES = [["7d", 7], ["30d", 30], ["90d", 90], ["all", Infinity]];
  const preset = { done: { tab: "done" }, "filtered-empty": { tab: "done", feature: "stream", range: "7d" } }[state] || {};
  const ui = {
    tab: qs.get("tab") || preset.tab || "all",
    feature: qs.get("feature") || preset.feature || "",
    range: qs.get("range") || preset.range || "30d",
    page: +(qs.get("page") || 1),
    q: qs.get("q") || "",
  };
  const sync = () => {
    const p = new URLSearchParams(location.search);
    Object.entries(ui).forEach(([k, val]) => (val && !(k === "page" && val === 1) ? p.set(k, val) : p.delete(k)));
    history.replaceState(null, "", `?${p}`);
  };

  const app = document.getElementById("app");
  const inScope = (t) => CC.scope === "all" || t.project === CC.scope;
  const project = () => (CC.scope === "all" ? "command-center" : CC.scope);
  const matchQ = (t) => !ui.q || `${t.title} ${t.ref} ${t.featureTitle} ${t.repo}`.toLowerCase().includes(ui.q.toLowerCase());
  const open = () => (state === "caught-up" || state === "first-run" ? [] : V.tickets.filter((t) => t.tab !== "merged" && inScope(t)));
  const settled = () => (state === "first-run" ? [] : SETTLED.filter(inScope));
  const within = (key) => RANGES.find(([k]) => k === key)[1];
  const doneFiltered = (skip) => settled().filter((t) =>
    (skip === "feature" || !ui.feature || t.feature === ui.feature)
    && (skip === "range" || t.daysAgo < within(ui.range))
    && (skip === "q" || matchQ(t)));
  const filtersOn = () => !!(ui.feature || ui.q || ui.range !== "all");

  const TABS = [
    { id: "all", label: "All open" },
    { id: "needs", label: "Needs you" },
    { id: "running", label: "Running" },
    { id: "ready", label: "Ready" },
    { id: "blocked", label: "Blocked" },
    { id: "done", label: "Done" },
  ];
  const count = (id) => (id === "done" ? settled().length : open().filter((t) => id === "all" || t.tab === id).length);

  const openRow = (t) => `<li class="tk"><span class="tk-chk"></span>${CC.glyph(t.glyph, t.word, { hide: true, spin: !!t.spin })}
      <div class="tk-main"><div class="lr-title"><a class="tk-title" href="#" data-act="noop">${esc(t.title)}</a><span class="lr-ref">${esc(t.ref)}</span></div>
        <div class="tk-reason"><b>${esc(t.word)}</b><span>${esc(t.reason)}</span></div></div>
      <div class="tk-where"><span class="tk-feature">${esc(t.featureTitle)}</span><span>${esc(t.repo)}</span></div>
      <span class="tk-pr">${t.pr ? `<span class="pr-chip">${CC.icon("pr")}${esc(t.pr)}</span>` : ""}</span>
      <span class="tk-age">${esc(t.age)}</span><span class="tk-verbs"></span></li>`;


  function openBody() {
    const ts = open().filter((t) => (ui.tab === "all" || t.tab === ui.tab) && matchQ(t));
    if (!ts.length) return null;
    const groups = TABS.filter((tab) => tab.id !== "all" && tab.id !== "done").map((tab) => {
      const rows = ts.filter((t) => t.tab === tab.id);
      return rows.length ? `<section><div class="sec-head"><h2>${esc(tab.label)} <span class="sec-count">${rows.length}</span></h2></div><ul class="list tk-list">${rows.map(openRow).join("")}</ul></section>` : "";
    }).join("");
    const s = settled();
    const fold = ui.tab === "all" && s.length
      ? `<button class="hp-fold hp-fold-link" data-act="tab" data-tab="done">${CC.glyph("done", "Done", { hide: true })}<span><b>${plural(s.length, "done ticket", "done tickets")}</b><span class="hp-fold-meta">Last settled ${esc(s[0].ago)} ago · ${esc(s[0].title)}</span></span>${CC.icon("right")}</button>`
      : "";
    return groups + fold;
  }

  function doneBody(rows) {
    const pages = Math.max(1, Math.ceil(rows.length / PAGE));
    ui.page = Math.min(ui.page, pages);
    const slice = rows.slice((ui.page - 1) * PAGE, ui.page * PAGE);
    const from = (ui.page - 1) * PAGE + 1;
    const st = stats(rows);
    return `<p class="hp-done-sum">${st.merged} merged${st.closed ? ` · ${st.closed} closed without merging` : ""} · ${st.cost} · median ${st.median} launch to merge</p>
      <ul class="list">${slice.map(ledgerRow).join("")}</ul>
      <nav class="hp-pager" aria-label="Pages"><span>${from}–${from + slice.length - 1} of ${rows.length}</span>
        <button class="btn btn-sm btn-secondary" data-act="page" data-d="-1"${ui.page === 1 ? " disabled" : ""}>Newer</button>
        <button class="btn btn-sm btn-secondary" data-act="page" data-d="1"${ui.page === pages ? " disabled" : ""}>Older</button></nav>`;
  }

  function filterBar() {
    const feats = [...new Set(settled().map((t) => t.feature))];
    return `<label class="hp-select"><span class="sr">Feature</span><select data-f="feature"><option value="">All features</option>${feats.map((f) => `<option value="${f}"${ui.feature === f ? " selected" : ""}>${esc(F[f].title)}</option>`).join("")}</select></label>
      <div class="seg" role="radiogroup" aria-label="Settled within">${RANGES.map(([k]) => `<button role="radio" aria-checked="${ui.range === k}" data-act="range" data-r="${k}">${k === "all" ? "All time" : k}</button>`).join("")}</div>`;
  }

  function filterChips() {
    const cs = [];
    if (ui.feature) cs.push({ key: "feature", label: F[ui.feature].title, yield: doneFiltered("feature").length });
    if (ui.range !== "all") cs.push({ key: "range", label: `Settled within ${ui.range}`, yield: doneFiltered("range").length });
    if (ui.q) cs.push({ key: "q", label: `“${ui.q}”`, yield: doneFiltered("q").length });
    return cs;
  }

  function filteredEmpty() {
    const cs = filterChips();
    const what = ui.tab === "done" ? "done tickets" : "open tickets";
    const body = cs.length ? `Nothing ${ui.tab === "done" ? "settled" : "open"} matches all ${plural(cs.length, "filter", "filters")}. Remove one, or clear them.` : "";
    return `<div class="hp-center is-list">${consoleBlock({ kind: "filtered", title: `No ${what} match`, body, chips: cs, secondary: { label: "Clear filters", act: "clearall", key: "Esc" } })}</div>`;
  }

  const LAUNCH_KEYS = [["Show ready features", "C"], ["Launch the top match", "⏎"], ["Search", "/"]];

  function noOpen() {
    const s = settled();
    const body = `All ${s.length} tickets launched in ${project()} have settled; the last merged ${s[0].ago} ago.`;
    return `<div class="hp-center is-list">${consoleBlock({ kind: "caught-up", title: "No open tickets", body, launcher: true, project: project(),
      secondary: { label: `Show ${s.length} done`, act: "tab", data: "done" }, secondaryKind: "link", keys: LAUNCH_KEYS })}</div>`;
  }

  function firstRun() {
    const body = `${project()} has ${plural(readyCount, "feature", "features")} with tickets ready. Launch one and its tickets arrive here, grouped by state.`;
    return `<div class="hp-center is-list">${consoleBlock({ kind: "first-run", title: "No tickets yet", body, launcher: true, project: project(), keys: LAUNCH_KEYS })}</div>`;
  }

  function render() {
    sync();
    CC.$(".ph-sub").textContent = state === "first-run" ? "Nothing launched yet" : `${count("all")} open · ${count("done")} done`;
    CC.$(".ph-tabs").innerHTML = state === "first-run" ? "" : `<div class="tk-tabs" role="tablist" aria-label="Filter by state">${TABS.filter((t) => t.id === "all" || t.id === "done" || t.id === ui.tab || count(t.id)).map((t) => `<button class="tab${t.id === "done" ? " hp-tab-done" : ""}" role="tab" aria-selected="${t.id === ui.tab}" data-act="tab" data-tab="${t.id}">${esc(t.label)}<span class="tab-count">${count(t.id)}</span></button>`).join("")}</div>`;
    CC.$(".toolbar").hidden = state === "first-run";
    CC.$(".hp-filters").innerHTML = ui.tab === "done" ? filterBar() : "";
    let body;
    let launchShown = false;
    if (state === "first-run") { body = firstRun(); launchShown = true; } else if (ui.tab === "done") {
      const rows = doneFiltered();
      body = rows.length ? doneBody(rows) : filteredEmpty();
    } else {
      body = openBody();
      if (!body) {
        const noFilters = ui.tab === "all" && !ui.q;
        body = noFilters ? noOpen() : filteredEmpty();
        launchShown = noFilters;
      }
    }
    CC.$(".ph-actions").hidden = launchShown;
    CC.$(".tk-body").innerHTML = body;
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and sessions"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${CC.icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">Tickets</h1><span class="ph-sub"></span></div>
        <div class="ph-actions"><a class="btn btn-secondary" href="feature.html?launch=1">${CC.icon("launch")}<span class="lbl">Launch a feature</span><kbd>C</kbd></a></div></header>
      <nav class="ph-tabs"></nav>
      <div class="page-scroll"><div class="page-inner tk-page hp-page" data-variant="${v}" data-state="${state}">
        <div class="toolbar"><label class="tree-filter">${CC.icon("search")}<input id="tk-q" type="search" placeholder="Search tickets" aria-label="Search tickets" autocomplete="off" value="${esc(ui.q)}"><kbd>/</kbd></label>
          <span class="hp-filters"></span></div>
        <div class="tk-body"></div>
      </div></div>
    </main>`;

  const clearAll = () => { ui.feature = ""; ui.range = "all"; ui.q = ""; CC.$("#tk-q").value = ""; ui.page = 1; render(); };
  CC.$("#tk-q").addEventListener("input", (e) => { ui.q = e.target.value.trim(); ui.page = 1; render(); });
  CC.$(".hp-filters").addEventListener("change", (e) => { if (e.target.dataset.f) { ui[e.target.dataset.f] = e.target.value; ui.page = 1; render(); } });

  CC.boot({
    page: "tickets",
    groups: HP.groups,
    onScope: () => { ui.page = 1; render(); },
    onAct: (act, t) => {
      if (act === "tab") { ui.tab = t.dataset.tab || t.dataset.v; ui.page = 1; return render(); }
      if (act === "range") { ui.range = t.dataset.r; ui.page = 1; return render(); }
      if (act === "page") { ui.page += +t.dataset.d; render(); return CC.$(".page-scroll").scrollTo(0, 0); }
      if (act === "unfilter") {
        const k = t.dataset.v;
        if (k === "range") ui.range = "all"; else ui[k] = "";
        if (k === "q") CC.$("#tk-q").value = "";
        return render();
      }
      if (act === "clearall") return clearAll();
      if (act === "settled") return CC.toast(`Opens the settled page for ${t.dataset.ref}: summary, runs and transcript. That's the second prototype pass.`);
      if (act === "noop") return CC.toast("Opens the launch dialog. Not wired in this prototype.");
    },
    onEscape: (e, typing) => {
      if (typing || !filtersOn() || CC.$(".tk-body .hp-row")) return false;
      clearAll();
      return true;
    },
    onKey: (e) => {
      if (e.key !== "/") return false;
      e.preventDefault();
      CC.$("#tk-q").focus();
      return true;
    },
  });
  render();
  bar(STATES, state);
})();
