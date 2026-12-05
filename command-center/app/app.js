window.APP = (() => {
  const { TICKETS, FEATURES, PROJECTS, NEEDS_YOU, LABEL, byKey, feature, project, projectOf, featureStats, ago, fmtDur, toast } = CC;

  const firstNeeds = () => TICKETS.filter((t) => NEEDS_YOU.has(t.s)).sort((a, b) => a.updated - b.updated)[0];
  const st = {
    scope: "all", q: "", sel: firstNeeds().key, settledOpen: false, collapsed: false,
    open: new Set(FEATURES.filter((f) => !f.settled).map((f) => f.id)),
    settledKeys: new Set(),
    page: "home", fid: null, ftab: "graph", logMode: "transcript", launch: null, tfilter: "all", repo: null,
    lastHash: "#/",
  };
  const pages = {};

  const inScope = (t) => (st.scope === "all" || projectOf(t).id === st.scope)
    && (!st.q || `${t.title} ${t.ref} ${t.repo} ${feature(t.feature).title}`.toLowerCase().includes(st.q.toLowerCase()));
  const isSettled = (t) => t.s === "done" || feature(t.feature).settled || st.settledKeys.has(t.key);
  const slug = (t) => `cc-${t.ref.slice(1)}-${t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const sessionHash = (key) => `#/s/${encodeURIComponent(key)}`;
  let here = location.hash || "#/";
  const go = (hash) => {
    here = hash;
    try { if (location.hash !== hash) history.pushState(null, "", hash); } catch { /* sandboxed preview frames can refuse history writes */ }
    route();
  };

  let app, rail, main, keySheet;

  const LINK_SEL = "aria-[current=page]:bg-surface aria-[current=page]:text-fg aria-[current=page]:shadow-[0_0_0_1px_var(--color-accent-line),0_0_0_3px_var(--color-accent-soft)] max-[759px]:min-h-(--hit-min) [&_.glyph]:flex-none";
  const LINK_KIND = {
    working: `relative flex min-h-[30px] items-center gap-2 rounded-sm px-2 text-sm no-underline hover:bg-surface-3 hover:text-fg-2 ${LINK_SEL} pl-[23px] text-fg-2`,
    waiting: `relative flex items-center gap-2 rounded-sm px-2 text-sm text-muted no-underline hover:bg-surface-3 hover:text-fg-2 ${LINK_SEL} min-h-[28px] pl-[23px]`,
    card: "flex items-center gap-2 rounded-sm text-sm no-underline aria-[current=page]:text-fg max-[759px]:min-h-(--hit-min) [&_.glyph]:flex-none static min-h-0 p-0 font-medium text-fg after:absolute after:inset-0 after:rounded-lg after:content-[''] hover:bg-transparent hover:text-fg focus-visible:shadow-none aria-[current=page]:bg-transparent aria-[current=page]:shadow-none",
  };
  const RAIL_HEADING = "mx-2 mb-1 text-xs font-medium text-muted";
  const RAIL_NOTE = "px-2 text-xs text-muted";
  const RAIL_META = "order-3 flex-none font-mono text-xs tabular-nums text-meta";
  const ITEM_REF = "min-w-[3ch] flex-none font-mono text-2xs tabular-nums text-meta";
  const FEATURE_SUMMARY = "flex min-h-[28px] cursor-pointer list-none items-center gap-[7px] rounded-sm pr-2 text-sm font-medium text-fg-2 hover:bg-surface-3 max-[759px]:min-h-(--hit-min) [&::-webkit-details-marker]:hidden";
  const CHEVRON = "ml-[5px] size-3 flex-none text-meta transition-[rotate] duration-(--motion-fast) group-open/feature:rotate-90";
  const FEATURE_COUNT = "ml-auto inline-flex items-center gap-2 text-xs font-normal whitespace-nowrap text-meta";
  const TALLY = "inline-flex items-center gap-1 before:size-1.5 before:rounded-full before:content-['']";
  const NAV_LINK = "flex min-h-[28px] items-center gap-2 rounded-sm px-2 font-medium text-fg-2 no-underline hover:bg-surface-2 hover:no-underline aria-[current=page]:bg-surface-3 aria-[current=page]:text-fg max-[759px]:min-h-(--hit-min) min-[760px]:group-data-[collapsed]/app:justify-center min-[760px]:group-data-[collapsed]/app:p-0 [&_svg]:text-muted";
  const SCOPE_LINK = `relative flex min-h-[30px] items-center gap-2 rounded-sm px-2 text-sm no-underline hover:bg-surface-3 hover:text-fg-2 ${LINK_SEL} text-fg aria-[current=true]:bg-surface-2`;
  const ICON_BUTTON = "inline-flex items-center justify-center gap-1.5 border rounded-sm font-medium no-underline whitespace-nowrap transition-[background,border-color,color] duration-(--motion-fast) ease-(--ease-out) hover:no-underline active:bg-surface-3 focus-visible:shadow-focus data-disabled:opacity-45 data-disabled:pointer-events-none aria-disabled:opacity-55 aria-disabled:cursor-not-allowed max-[759px]:h-auto max-[759px]:min-h-(--hit-min) border-transparent bg-transparent shadow-none hover:bg-surface-2 h-6 text-xs";
  const COLLAPSED_GROUP = "min-[760px]:group-data-[collapsed]/app:hidden";

  const current = (t) => (st.page === "session" && st.sel === t.key ? ' aria-current="page"' : "");
  const itemLink = (t, kind, inner) =>
    `<a data-rail-link data-key="${t.key}" class="${LINK_KIND[kind]}" href="${sessionHash(t.key)}"${current(t)}>${UI.glyph(t.s)}${inner}</a>`;

  function needsYouCard(t) {
    const p = projectOf(t), f = feature(t.feature), v = (t.verbs || [])[0];
    return `<div class="group/card relative mb-1 grid gap-[3px] rounded-lg border border-border bg-surface px-[10px] pt-[9px] pb-[10px] hover:border-border-strong has-[a[aria-current=page]]:border-accent-line has-[a[aria-current=page]]:shadow-[0_0_0_3px_var(--color-accent-soft)] has-[[data-rail-link]:focus-visible]:shadow-focus" data-rail="card" data-glyph="${t.s}" data-key="${t.key}">
      ${itemLink(t, "card", `<span class="min-w-0 flex-1 truncate">${t.title}</span><time class="${RAIL_META}">${ago(t.updated)}</time>`)}
      <p class="flex min-w-0 items-center gap-[6px] truncate pl-[22px] text-xs text-muted">${UI.avatar(p)}<span>${f.title}</span><span aria-hidden="true">·</span><span class="flex-none font-mono text-xs text-meta">${t.ref}</span></p>
      <p class="mt-0.5 line-clamp-2 pl-[22px] text-xs whitespace-normal text-fg-2 [overflow-wrap:anywhere]" data-rail="reason"><b class="font-medium group-data-[glyph=attention]/card:text-accent group-data-[glyph=failed]/card:text-[color-mix(in_oklab,var(--color-s-failed),var(--color-ink)_12%)]">${t.reason}.</b>${t.detail ? ` ${t.detail}` : ""}${t.last ? ` ${t.last}` : ""}</p>
      ${v ? `<div class="relative z-1 pt-[6px] pl-[22px]"><button type="button" class="${UI.button("small")}" data-verb="${v}">${v.toLowerCase()}</button></div>` : ""}
    </div>`;
  }

  function featureGroup({ f, working, waiting, blocked, ready }, forced) {
    const s = featureStats(f.id), waitingN = waiting.length + blocked + ready;
    const line = [blocked && `${blocked} blocked`, ready && `${ready} ready`].filter(Boolean).join(", ");
    return `<details class="group/feature" data-rail-key="${f.id}"${forced || st.open.has(f.id) ? " open" : ""}>
      <summary class="${FEATURE_SUMMARY}">${UI.icon("chev", CHEVRON)}${UI.avatar(project(f.project))}<span class="min-w-0 truncate">${f.title}</span> <span class="${FEATURE_COUNT}">
        <span class="${TALLY} before:bg-(--glyph)" data-glyph="running">${working.length} working</span>
        <span class="${TALLY} before:bg-transparent before:shadow-[inset_0_0_0_1.5px_var(--color-meta)]" data-rail="waiting">${waitingN} waiting</span>
        <span title="merged">${s.merged}/${s.total}</span></span></summary>
      ${working.length ? `<div class="flex flex-col" role="group" aria-label="Working">${working.map((t) => itemLink(t, "working", `<span class="${ITEM_REF}">${t.ref}</span><span class="min-w-0 flex-1 truncate" data-rail="title">${t.title}</span><span class="sr-only">${LABEL[t.s]}</span><span class="${RAIL_META}" data-rail="timer" data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span>`)).join("")}</div>` : ""}
      ${waitingN ? `<div class="flex flex-col" role="group" aria-labelledby="waiting-${f.id}"><p class="mt-[6px] mb-0.5 pl-[31px] text-2xs font-medium text-meta" id="waiting-${f.id}">Waiting</p>
        ${waiting.map((t) => itemLink(t, "waiting", `<span class="${ITEM_REF}">${t.ref}</span><span data-rail="title" class="min-w-0 flex-1 truncate text-muted">${t.title}</span><span class="order-3 flex-none text-2xs whitespace-nowrap text-meta">${LABEL[t.s]}</span>`)).join("")}
        ${line ? `<p class="mt-0.5 mb-1 pr-2 pl-[31px] text-xs text-meta" data-rail="waiting-line">${line}</p>` : ""}</div>` : ""}
    </details>`;
  }

  function settledRow(t) {
    return `<div class="flex min-h-[30px] items-center gap-2 pr-1 pl-2 text-sm [&_.glyph]:flex-none" data-glyph="${t.s}" data-key="${t.key}">
      ${UI.glyph(t.s)}<a class="min-w-0 flex-1 truncate text-muted no-underline hover:text-fg-2 hover:underline" href="${sessionHash(t.key)}">${t.title}</a><span class="sr-only">${LABEL[t.s]}</span>
      <button class="inline-flex size-6 flex-none cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-meta hover:bg-surface-3 hover:text-fg-2" type="button" data-verb="Remove worktree" aria-label="Remove the worktree for ${t.ref}" title="Remove the worktree">${UI.icon("broom", "size-[14px]")}</button>
    </div>`;
  }

  function railBody() {
    const live = TICKETS.filter((t) => inScope(t) && !isSettled(t));
    const needs = live.filter((t) => NEEDS_YOU.has(t.s)).sort((a, b) => CC.RANK[a.s] - CC.RANK[b.s] || a.updated - b.updated);
    const groups = FEATURES.filter((f) => !f.settled).map((f) => {
      const ts = live.filter((t) => t.feature === f.id && !NEEDS_YOU.has(t.s));
      return { f, working: ts.filter((t) => t.s === "running"), waiting: ts.filter((t) => t.s === "checking" || t.s === "pending"),
        blocked: ts.filter((t) => t.s === "blocked").length, ready: ts.filter((t) => t.s === "ready").length };
    }).filter((g) => g.working.length + g.waiting.length + g.blocked + g.ready);
    const settled = TICKETS.filter((t) => inScope(t) && isSettled(t));
    const forced = !!st.q;
    if (forced && !needs.length && !groups.length && !settled.length) return `<p class="${RAIL_NOTE}">Nothing matches “${st.q}”.</p>`;
    return `${needs.length ? `<section class="[&+&]:mt-[14px]" data-group="needs-you" aria-label="Needs you"><h2 class="${RAIL_HEADING}">Needs you</h2>${needs.map(needsYouCard).join("")}</section>` : ""}
      <section class="[&+&]:mt-[14px]" data-group="in-flight" aria-label="In flight"><h2 class="${RAIL_HEADING}">In flight</h2>
        ${groups.map((g) => featureGroup(g, forced)).join("") || `<p class="${RAIL_NOTE}">${forced ? "No match." : "Nothing in flight."}</p>`}</section>
      ${settled.length || forced ? `<section class="[&+&]:mt-[14px]" data-group="settled" aria-label="Settled"><details class="group/feature" data-rail-key="settled"${forced || st.settledOpen ? " open" : ""}>
        <summary class="${FEATURE_SUMMARY}">${UI.icon("chev", CHEVRON)}<span class="min-w-0 truncate">Settled</span> <span class="${FEATURE_COUNT}">${settled.length}</span></summary>
        ${settled.map(settledRow).join("") || `<p class="${RAIL_NOTE}">No match.</p>`}</details></section>` : ""}`;
  }

  function renderRail() {
    const scopeP = project(st.scope);
    const running = TICKETS.filter((t) => t.s === "running").length;
    const refused = CC.REPOS.filter((r) => r.state === "refused").length;
    const openTickets = TICKETS.filter((t) => t.s !== "done" && (st.scope === "all" || projectOf(t).id === st.scope)).length;
    const nav = [
      ["#/factory", "zap", "Factory", "", st.page === "factory"],
      ["#/tickets", "inbox", "All tickets", openTickets, st.page === "tickets"],
      ["#/insights", "chart", "Insights", "", st.page === "insights"],
      ["#/repos", "repo", "Projects", refused ? `${refused} refused` : "", st.page === "repos" || st.page === "repo", !!refused],
    ];
    const gauges = [["five-hour", CC.USAGE.fiveHour.pct], ["weekly", CC.USAGE.weekly.pct]];

    rail.innerHTML = `
      <div class="flex h-[var(--topbar-h)] flex-none items-center gap-2 pr-1 pl-2 min-[760px]:group-data-[collapsed]/app:h-auto min-[760px]:group-data-[collapsed]/app:flex-col min-[760px]:group-data-[collapsed]/app:justify-center min-[760px]:group-data-[collapsed]/app:gap-[6px] min-[760px]:group-data-[collapsed]/app:px-0 min-[760px]:group-data-[collapsed]/app:pt-[10px] min-[760px]:group-data-[collapsed]/app:pb-2" id="sidebar-head">
        <a class="flex min-w-0 items-center gap-2 text-sm font-semibold text-fg no-underline" href="#/"${st.page === "home" ? ' aria-current="page"' : ""}><span class="grid size-5 flex-none place-items-center rounded-[5px] bg-fg text-surface [&_svg]:size-[13px] [&_svg]:stroke-2" aria-hidden="true">${UI.icon("term")}</span><b class="truncate [font-weight:inherit] min-[760px]:group-data-[collapsed]/app:sr-only">Command Centre</b></a>
        <a aria-label="Launch a feature" title="Launch a feature  C" class="${ICON_BUTTON} ml-auto w-6 px-0 text-meta hover:text-fg min-[760px]:group-data-[collapsed]/app:ml-0" href="#/launch">${UI.icon("plus")}</a>
        <button type="button" data-act="collapse" aria-controls="sidebar" aria-label="Toggle sidebar" title="Toggle sidebar  [" class="${ICON_BUTTON} w-6 px-0 text-meta hover:text-fg max-[759px]:hidden min-[760px]:group-data-[collapsed]/app:order-first min-[760px]:group-data-[collapsed]/app:ml-0 min-[760px]:group-data-[collapsed]/app:[&_svg]:-scale-x-100" aria-expanded="${!st.collapsed}">${UI.icon("panel")}</button>
      </div>
      <form class="relative mx-2 mb-1 flex-none min-[760px]:group-data-[collapsed]/app:sr-only" role="search">
        <input id="rail-search" data-search class="box-border h-[30px] w-full rounded-sm border border-border bg-surface pr-10 pl-[30px] text-sm text-fg placeholder:text-muted" type="search" name="q" placeholder="Search or jump to…" aria-label="Search sessions" autocomplete="off" value="${st.q}">
        ${UI.icon("search", "pointer-events-none absolute top-2 left-[9px] text-meta")}
        <kbd class="absolute top-[6px] right-[7px]" aria-hidden="true">⌘K</kbd>
      </form>
      <details class="relative mx-2 flex-none ${COLLAPSED_GROUP}" data-rail-key="scope">
        <summary class="flex min-h-7 cursor-pointer list-none items-center gap-2 rounded-sm px-2 text-sm font-medium text-fg-2 hover:bg-surface-3 [&::-webkit-details-marker]:hidden after:mr-[2px] after:ml-auto after:size-[6px] after:rotate-45 after:border-r-[1.5px] after:border-b-[1.5px] after:border-solid after:border-meta after:content-['']">
          ${scopeP ? UI.avatar(scopeP) + scopeP.name : "All projects"}${running ? `<span class="ml-auto inline-flex items-center gap-2 text-xs font-normal whitespace-nowrap text-meta">${running} running</span>` : ""}
        </summary>
        <nav aria-label="scope" class="absolute inset-x-0 top-8 z-20 flex flex-col gap-0.5 rounded-lg bg-surface p-1 shadow-float">
          <a href="#/tickets" data-scope="all" class="${SCOPE_LINK}"${st.scope === "all" ? ' aria-current="true"' : ""}>All projects</a>
          ${PROJECTS.map((p) => `<a href="#/tickets" data-scope="${p.id}" class="${SCOPE_LINK}"${st.scope === p.id ? ' aria-current="true"' : ""}>${UI.avatar(p)}${p.name}</a>`).join("")}
        </nav>
      </details>
      <nav id="sidebar-nav" aria-label="pages" class="flex flex-none flex-col gap-[2px] px-2 py-1">
        ${nav.map(([href, ic, label, badge, cur, warn]) => `<a class="${NAV_LINK}" href="${href}"${cur ? ' aria-current="page"' : ""}>${UI.icon(ic)}<span class="min-[760px]:group-data-[collapsed]/app:sr-only">${label}</span>${badge !== "" ? `<span class="ml-auto text-xs font-normal whitespace-nowrap min-[760px]:group-data-[collapsed]/app:hidden ${warn ? "text-[color-mix(in_oklab,var(--color-s-failed),var(--color-ink)_15%)]" : "text-meta"}">${badge}</span>` : ""}</a>`).join("")}
      </nav>
      <div class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto ${COLLAPSED_GROUP}" id="rail"><div id="rail-body">${railBody()}</div></div>
      <div class="flex flex-none flex-col gap-[2px] border-t border-border-soft pt-1 pb-2 min-[760px]:group-data-[collapsed]/app:mt-auto">
        <footer class="flex flex-col gap-2 px-2 pt-2 pb-1 empty:hidden ${COLLAPSED_GROUP}" id="rail-footer">
          ${gauges.map(([label, pct]) => `<span class="grid grid-cols-[4.5rem_1fr_auto] items-center gap-2 text-xs text-muted [&_.meter]:w-auto"><span>${label}</span>${UI.meter(pct, label)}<span class="tabular-nums text-meta" data-rail="pct">${pct}%</span></span>`).join("")}
        </footer>
        <button type="button" id="activity-button" popovertarget="activity-tray" class="${UI.button("ghostSmall")}" aria-label="Activity">${UI.glyph("done")}<span>Activity</span></button>
        <div id="activity-tray" popover class="fixed inset-auto right-4 top-12 m-0 open:flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 rounded-lg border border-border bg-surface p-3 text-fg">
          <div id="activity-tray-body" class="flex flex-col gap-3">
            <p class="text-muted m-0">Nothing in progress</p>
            <section aria-label="Recent"><h2 class="${RAIL_HEADING}">Recent</h2><ul class="m-0 flex list-none flex-col gap-1 p-0"></ul></section>
            <a href="#/activity">All activity ›</a>
          </div>
        </div>
        <button type="button" data-act="keys" class="flex min-h-[28px] items-center gap-2 rounded-sm px-2 font-medium text-fg-2 hover:bg-surface-2 max-[759px]:hidden min-[760px]:group-data-[collapsed]/app:justify-center min-[760px]:group-data-[collapsed]/app:p-0"><span class="min-[760px]:group-data-[collapsed]/app:sr-only">Shortcuts</span><kbd class="ml-auto text-meta min-[760px]:group-data-[collapsed]/app:hidden">?</kbd></button>
      </div>`;
  }

  const MAIN_SIGNAL = "min-w-0 flex-1 border-l border-border bg-surface p-8 has-[>.changes]:overflow-visible has-[>.changes]:p-0 max-[759px]:p-4 max-[759px]:group-has-[[data-route=home]]/app:hidden";
  const backLink = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a>`;

  pages.home = () => {
    main.innerHTML = `${backLink}<section data-route="home"><p class="text-muted">Pick a session from the rail, or see <a href="${sessionHash(firstNeeds().key)}">where to start</a>.</p></section>`;
  };

  function renderMain() {
    main.className = MAIN_SIGNAL;
    const page = pages[st.page] || pages.home;
    page();
    main.scrollTop = 0;
  }

  function render() {
    renderRail();
    renderMain();
  }

  function route() {
    const [path, qs] = here.split("?");
    st.v = new URLSearchParams(qs).get("v") || "A";
    const parts = path.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    const [head, ...rest] = parts;
    st.launch = null;
    if (head === "s" && byKey(rest[0])) {
      st.page = "session";
      st.sel = rest[0];
      st.changes = rest[1] === "changes";
      const log = new URLSearchParams(qs).get("log");
      st.logMode = log === "raw" || log === "insights" ? log : "transcript";
    }
    else if (head === "f" && feature(rest[0])) {
      st.page = "feature";
      st.fid = rest[0];
      if (rest[1] === "launch") { st.page = "launch"; st.launch = rest[0]; }
      else st.ftab = rest[1] === "graph" ? "graph" : "board";
      st.open.add(rest[0]);
    }
    else if (head === "launch") { st.page = "launch"; st.launch = ""; }
    else if (head === "tickets") st.page = "tickets";
    else if (head === "insights") st.page = "insights";
    else if (head === "activity") st.page = "activity";
    else if (head === "factory") st.page = "factory";
    else if (head === "repos" && rest.length === 2) { st.page = "repo"; st.repo = rest.join("/"); }
    else if (head === "repos") st.page = "repos";
    else st.page = "home";

    if (st.page === "session") st.open.add(byKey(st.sel).feature);
    if (!st.launch && st.launch !== "") st.lastHash = here;
    render();
  }

  function verb(name, t) {
    if (name === "Open PR") return toast(`Opening ${t.repo} PR ${t.pr} on GitHub`);
    if (name === "Open log") return go(`${sessionHash(t.key)}?log=raw`);
    if (name === "Refresh") return toast(`Refreshed ${t.ref} from GitHub`);
    const prev = { s: t.s, reason: t.reason, detail: t.detail, verbs: t.verbs, last: t.last, elapsed: t.elapsed };
    if (name === "Re-run" || name === "Resolve") { t.s = "running"; t.reason = "Agent running"; t.elapsed = 0; t.last = name === "Resolve" ? "Rebasing onto main and resolving conflicts." : "Re-running from the last green commit."; t.tokens = t.tokens || 0; t.verbs = ["Kill"]; }
    else if (name === "Kill") { t.s = "failed"; t.reason = "Killed"; t.detail = "Stopped by you"; t.verbs = ["Re-run"]; }
    else if (name === "Remove worktree") return toast(`Removed the worktree for ${t.ref}`);
    else return toast(`${name}: ${t.ref}`);
    render();
    toast(`${name} · ${t.ref} ${t.title}`, () => { Object.assign(t, prev); render(); });
  }

  function settle(t) {
    st.settledKeys.add(t.key);
    const next = TICKETS.find((x) => NEEDS_YOU.has(x.s) && !isSettled(x) && inScope(x));
    if (next) go(sessionHash(next.key)); else render();
    toast(`Settled ${t.ref}`, () => { st.settledKeys.delete(t.key); go(sessionHash(t.key)); });
  }

  function closeOverlay() {
    if (st.launch !== null) go(st.launch ? `#/f/${st.launch}` : "#/");
  }

  function bind() {
    app.addEventListener("click", (e) => {
      const tgt = e.target;
      const v = tgt.closest("[data-verb]");
      if (v) { e.preventDefault(); const k = tgt.closest("[data-key]"); return verb(v.dataset.verb, k ? byKey(k.dataset.key) : byKey(st.sel)); }
      const sc = tgt.closest("[data-scope]");
      if (sc) { st.scope = sc.dataset.scope; return render(); }
      const sl = tgt.closest("[data-scope-link]");
      if (sl) { st.scope = sl.dataset.scopeLink; }
      const act = tgt.closest("[data-act]");
      if (act) {
        const a = act.dataset.act;
        if (a === "collapse") { st.collapsed = !st.collapsed; app.toggleAttribute("data-collapsed", st.collapsed); return renderRail(); }
        if (a === "settle") return settle(byKey(st.sel));
        if (a === "new") return go("#/launch");
        if (a === "keys") return keySheet.showModal();
        if (pages.onAct) pages.onAct(a, act, e);
        return;
      }
      const d = tgt.closest("[data-disclose]");
      if (d) { const o = d.getAttribute("aria-expanded") !== "true"; d.setAttribute("aria-expanded", o); d.nextElementSibling.hidden = !o; return; }
      const scopeMenu = rail.querySelector('[data-rail-key="scope"][open]');
      if (scopeMenu && !scopeMenu.contains(tgt)) scopeMenu.open = false;
    });

    rail.addEventListener("toggle", (e) => {
      const key = e.target.dataset?.railKey;
      if (!key || key === "scope" || st.q) return;
      if (key === "settled") st.settledOpen = e.target.open;
      else if (e.target.open) st.open.add(key);
      else st.open.delete(key);
    }, true);

    app.addEventListener("change", (e) => {
      if (e.target.id === "rb-collapse") st.rbCollapsed = e.target.checked;
      if (pages.onChange) pages.onChange(e);
    });

    app.addEventListener("input", (e) => {
      if (e.target.matches("[data-search]")) {
        st.q = e.target.value;
        renderRail();
        const inp = rail.querySelector("[data-search]");
        inp.focus();
        inp.setSelectionRange(st.q.length, st.q.length);
      }
      if (pages.onInput) pages.onInput(e);
    });

    app.addEventListener("keydown", (e) => {
      if (e.target.matches("[data-search]") && e.key === "Enter") {
        const first = rail.querySelector("[data-key]");
        if (first) { go(sessionHash(first.dataset.key)); e.target.blur(); }
      }
    });

    app.addEventListener("submit", (e) => {
      if (keySheet.contains(e.target)) return;
      e.preventDefault();
      if (rail.contains(e.target)) return;
      if (pages.onSubmit && pages.onSubmit(e) !== false) return;
      const ta = e.target.querySelector("textarea");
      if (!ta.value.trim()) return ta.focus();
      toast(`Sent to the agent on ${byKey(st.sel).ref}`);
      ta.value = "";
    });


    let chord = null;
    document.addEventListener("keydown", (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); const s = rail.querySelector("[data-search]"); s.focus(); s.select(); return; }
      if (mod && /^[0-9]$/.test(e.key)) { const p = e.key === "0" ? "all" : PROJECTS[Number(e.key) - 1]?.id; if (p) { e.preventDefault(); st.scope = p; render(); } return; }
      if (CC.typing(e)) { if (e.key === "Escape") e.target.blur(); return; }
      if (mod || e.altKey) return;
      if (e.key === "Escape") { if (st.launch !== null) return closeOverlay(); return; }
      if (st.launch !== null) return;
      if (chord) {
        const to = { h: "#/", f: "#/factory", t: "#/tickets", i: "#/insights", r: "#/repos" }[e.key];
        chord = null;
        if (to) { e.preventDefault(); return go(to); }
      }
      const keys = [...new Set([...rail.querySelectorAll("[data-rail-link]")].map((el) => el.dataset.key))];
      const i = keys.indexOf(st.sel);
      const t = byKey(st.sel);
      if (e.key === "g") { chord = true; setTimeout(() => { chord = null; }, 900); }
      else if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); const k = keys[i + 1] || keys[0]; if (k) go(sessionHash(k)); }
      else if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); const k = keys[Math.max(0, i - 1)]; if (k) go(sessionHash(k)); }
      else if (e.key === "c") go(st.page === "feature" ? `#/f/${st.fid}/launch` : "#/launch");
      else if (e.key === "?") keySheet.showModal();
      else if (st.page === "feature" && e.key === "v") go(`#/f/${st.fid}/${st.ftab === "graph" ? "board" : "graph"}`);
      else if (st.page !== "session") return;
      else if (e.key === "f") go(`#/f/${t.feature}/${st.ftab}`);
      else if (e.key === "e" && NEEDS_YOU.has(t.s)) settle(t);
      else if (e.key === "r" && t.verbs && t.verbs.includes("Re-run")) verb("Re-run", t);
      else if (e.key === "o" && t.pr) verb("Open PR", t);
      else if (e.key === "Enter") main.querySelector("textarea")?.focus();
    });

    const fromUrl = () => { here = location.hash || "#/"; route(); };
    addEventListener("hashchange", fromUrl);
    addEventListener("popstate", fromUrl);
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      go(a.getAttribute("href") === "#" ? here : a.getAttribute("href"));
    });
  }

  function bindResizer(sep) {
    const setWidth = (w) => {
      const px = Math.min(440, Math.max(220, Math.round(w)));
      app.style.setProperty("--sidebar-w", `${px}px`);
      sep.setAttribute("aria-valuenow", px);
    };
    const width = () => Number(sep.getAttribute("aria-valuenow"));
    let origin = null;
    sep.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      sep.setPointerCapture(e.pointerId);
      origin = { x: e.clientX, w: width() };
      document.documentElement.setAttribute("data-sidebar-resizing", "");
    });
    sep.addEventListener("pointermove", (e) => { if (origin) setWidth(origin.w + e.clientX - origin.x); });
    const end = () => { origin = null; document.documentElement.removeAttribute("data-sidebar-resizing"); };
    sep.addEventListener("pointerup", end);
    sep.addEventListener("pointercancel", end);
    sep.addEventListener("dblclick", () => setWidth(300));
    sep.addEventListener("keydown", (e) => {
      const step = { ArrowLeft: -16, ArrowRight: 16 }[e.key];
      if (step) { e.preventDefault(); setWidth(width() + step); }
    });
  }

  const KEYMAP = [
    ["Anywhere", [["⌘K", "Search sessions, refs, repos and features"], ["J / K", "Next / previous session in the rail"], ["G H · G F · G T · G I · G R", "Home · Factory · All tickets · Insights · Repos"], ["⌘1 – ⌘3", "Scope to project 1–3"], ["⌘0", "All projects"], ["C", "Launch a feature"], ["?", "Show this sheet"], ["Esc", "Close the sheet; clear the search"]]],
    ["In a session", [["F", "Open the feature graph"], ["E", "Settle a merged session (removes its worktree)"], ["R", "Re-run"], ["O", "Open the PR"], ["Enter", "Focus the composer"]]],
    ["On the changes page", [["/", "Filter files"], ["Shift L", "Pending comments"]]],
    ["In a feature", [["V", "Switch graph and board"]]],
  ];

  const keySheetHtml = () => `<dialog id="key-sheet" class="w-[min(480px,calc(100vw-24px))] max-h-[76vh] p-0 bg-surface text-fg border-0 rounded-xl shadow-overlay backdrop:bg-[color-mix(in_oklab,var(--color-fg)_18%,transparent)] open:flex open:flex-col" aria-labelledby="key-sheet-title">
    <form method="dialog" class="flex items-center gap-2 pt-3.5 pr-3 pb-3 pl-[18px] border-b border-border-soft"><h2 id="key-sheet-title" class="m-0 mr-auto text-md font-semibold tracking-display">Keyboard shortcuts</h2><button type="submit" class="${UI.button("ghostSmall")}">Close</button></form>
    <div class="overflow-y-auto px-[18px] py-3.5">${KEYMAP.map(([title, rows]) => `<h3 class="mt-1 mb-1.5 text-xs font-medium text-muted">${title}</h3><dl class="flex flex-col gap-2 mt-0 mx-0 mb-2.5 text-sm">${rows.map(([k, d]) => `<div class="grid grid-cols-[11rem_1fr] gap-[18px] items-center"><dt class="flex gap-1 items-center"><kbd>${k}</kbd></dt><dd class="m-0 text-fg-2">${d}</dd></div>`).join("")}</dl>`).join("")}</div>
  </dialog>`;

  function start(root) {
    root.innerHTML = `<div class="group/app flex min-h-screen" style="--sidebar-w: 300px;">
      <aside class="sticky top-0 flex h-screen w-[var(--sidebar-w)] flex-none flex-col gap-1 overflow-y-auto bg-canvas px-2 max-[759px]:hidden max-[759px]:group-has-[[data-route=home]]/app:flex max-[759px]:group-has-[[data-route=home]]/app:h-auto max-[759px]:group-has-[[data-route=home]]/app:min-h-screen max-[759px]:group-has-[[data-route=home]]/app:w-full min-[760px]:group-data-[collapsed]/app:w-[var(--sidebar-strip)] min-[760px]:group-data-[collapsed]/app:overflow-x-hidden min-[760px]:group-data-[collapsed]/app:px-[6px]" id="sidebar" aria-label="sections"></aside>
      <div class="sticky top-0 z-5 h-screen w-0 flex-none outline-none before:absolute before:inset-y-0 before:-inset-x-[5px] before:cursor-col-resize before:content-[''] after:absolute after:inset-y-0 after:-left-px after:w-0.5 after:transition-[background] after:duration-[var(--motion-fast)] after:ease-out after:content-[''] hover:after:bg-border-strong focus-visible:shadow-none focus-visible:after:bg-accent-line [[data-sidebar-resizing]_&]:after:bg-border-strong max-[759px]:hidden min-[760px]:group-data-[collapsed]/app:hidden" role="separator" tabindex="0" aria-orientation="vertical" aria-controls="sidebar" aria-label="Resize sidebar" title="Drag to resize · double-click to reset" aria-valuemin="220" aria-valuemax="440" aria-valuenow="300"></div>
      <main id="main"></main>
      ${keySheetHtml()}
    </div>`;
    app = root.firstElementChild;
    rail = app.querySelector("#sidebar");
    main = app.querySelector("#main");
    bindResizer(app.querySelector('[role="separator"]'));
    keySheet = app.querySelector("#key-sheet");
    bind();
    route();
    CC.tick();
  }

  return {
    st, pages, go, render, renderRail, renderMain, start, sessionHash, verb,
    get main() { return main; },
  };
})();
