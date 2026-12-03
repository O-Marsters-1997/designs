window.VARIANTS = window.VARIANTS || {};

VARIANTS.B = {
  name: "Attention inbox",
  echoes: "Linear inbox · Claude agent view",
  mount(root) {
    const { TICKETS, FEATURES, PROJECTS, NEEDS_YOU, ACTIVE, LABEL, byKey, feature, project, projectOf, ticketsOf, depth, featureStats, featureState, unlocks, icon, glyph, avatar, ago, fmtDur, toast } = CC;

    const UPDATES = [
      { key: "olly/command-center#89", text: "Opened PR #31", min: 1 },
      { key: "acme/api#11", text: "Opened PR #2, waiting on checks", min: 2 },
      { key: "acme/web#10", text: "Finished with 2 commits, waiting to push", min: 4 },
      { key: "olly/job-scraper#41", text: "Agent started", min: 7 },
      { key: "olly/command-center#88", text: "Agent started", min: 21 },
      { key: "acme/api#5", text: "Merged PR #1", min: 70 },
      { key: "olly/command-center#81", text: "Merged PR #28 · Usage meters complete", min: 880 },
    ];
    const eventText = (t) => ({
      failed: t.reason,
      attention: `PR ${t.pr} ready for review`,
    }[t.s]);

    const st = { view: "inbox", tab: "needs", scope: "all", feature: null, sel: null, settled: new Set(), read: new Set(), g: false };

    root.innerHTML = `<div class="vb">
      <aside class="vb-side" aria-label="Workspace"></aside>
      <main class="vb-main"></main>
      <aside class="vb-peek" aria-label="Peek"></aside>
      <div class="vb-scrim"></div>
      <nav class="vb-tabbar" aria-label="Primary"></nav>
    </div>`;
    const app = root.firstElementChild;
    const side = app.querySelector(".vb-side"), main = app.querySelector(".vb-main"), peek = app.querySelector(".vb-peek"), tabbar = app.querySelector(".vb-tabbar");

    const inScope = (t) => st.scope === "all" || projectOf(t).id === st.scope;
    const needs = () => TICKETS.filter((t) => NEEDS_YOU.has(t.s) && !st.settled.has(t.key) && inScope(t)).sort((a, b) => CC.RANK[a.s] - CC.RANK[b.s] || a.updated - b.updated);
    const active = () => TICKETS.filter((t) => ACTIVE.has(t.s) && inScope(t));
    const reviews = () => TICKETS.filter((t) => t.s === "attention" && inScope(t));

    function ring(fid) {
      const s = featureStats(fid), c = 2 * Math.PI * 6, pct = s.merged / s.total;
      return `<svg class="vb-ring" viewBox="0 0 16 16" aria-hidden="true"><circle class="track" cx="8" cy="8" r="6"/><circle class="fill" cx="8" cy="8" r="6" stroke-dasharray="${c * pct} ${c}" transform="rotate(-90 8 8)"/></svg>`;
    }

    function renderSide() {
      const n = needs().length;
      side.innerHTML = `
        <div class="vb-ws"><span class="vb-mark">${icon("term")}</span><b>Command Centre</b><button class="btn btn-ghost btn-sm btn-icon" type="button" aria-label="New launch" data-act="new">${icon("plus", "icon icon-sm")}</button></div>
        <button class="btn vb-search" type="button" data-act="search">${icon("search", "icon icon-sm")}Search<kbd>⌘K</kbd></button>
        <nav class="vb-nav" aria-label="Views">
          <button class="nav-item" data-view="inbox" ${st.view === "inbox" ? 'aria-current="page"' : ""}>${icon("inbox")}Inbox<span class="count${n ? " is-hot" : ""}">${n || ""}</span></button>
          <button class="nav-item" data-view="running" ${st.view === "running" ? 'aria-current="page"' : ""}>${icon("play")}Running<span class="count">${active().length}</span></button>
          <button class="nav-item" data-view="reviews" ${st.view === "reviews" ? 'aria-current="page"' : ""}>${icon("review")}Reviews<span class="count">${reviews().length}</span></button>
        </nav>
        <nav class="vb-nav" aria-label="Features">
          <div class="nav-label">Features</div>
          ${FEATURES.filter((f) => !f.settled).map((f) => {
            const s = featureState(f.id), hot = s === "failed" || s === "attention";
            return `<button class="nav-item" data-feature="${f.id}" ${st.view === "feature" && st.feature === f.id ? 'aria-current="page"' : ""}>${ring(f.id)}<span style="overflow:hidden;text-overflow:ellipsis">${f.title}</span>${hot ? `<span class="vb-dot" data-s="${s}"></span>` : ""}<span class="count"${hot ? "" : ' style="margin-left:auto"'}>${featureStats(f.id).merged}/${featureStats(f.id).total}</span></button>`;
          }).join("")}
        </nav>
        <nav class="vb-nav" aria-label="Projects">
          <div class="nav-label">Projects</div>
          ${PROJECTS.map((p, i) => `<button class="nav-item" data-scope="${p.id}" ${st.scope === p.id ? 'aria-current="page"' : ""}>${avatar(p)}${p.name}<span class="count">⌘${i + 1}</span></button>`).join("")}
        </nav>
        <div class="vb-foot">
          <nav class="vb-nav" aria-label="More">
            <a class="nav-item" href="../screens/graph.html">${icon("graph")}Graph</a>
            <a class="nav-item" href="../screens/insights.html">${icon("chart")}Insights</a>
            <a class="nav-item" href="../screens/repos.html">${icon("repo")}Repos</a>
          </nav>
          <div class="vb-usage"><div><span>Five-hour window</span><span>38%</span></div><div class="meter"><span style="width:38%"></span></div><div><span>Weekly</span><span>12%</span></div><div class="meter"><span style="width:12%"></span></div></div>
        </div>`;
      const n2 = needs().length;
      tabbar.innerHTML = `
        <button type="button" data-view="inbox" ${st.view === "inbox" ? 'aria-current="page"' : ""}>${icon("inbox")}Inbox${n2 ? `<b>${n2}</b>` : ""}</button>
        <button type="button" data-view="running" ${st.view === "running" ? 'aria-current="page"' : ""}>${icon("play")}Running</button>
        <button type="button" data-act="nav" ${st.view === "feature" ? 'aria-current="page"' : ""}>${icon("layers")}Features</button>
        <button type="button" data-act="search">${icon("search")}Search</button>`;
    }

    function item(t, text, min, read) {
      const p = projectOf(t), f = feature(t.feature);
      const hover = NEEDS_YOU.has(t.s) ? `<span class="vb-hover"><button class="btn btn-ghost btn-sm btn-icon" type="button" data-settle title="Settle (E)" aria-label="Settle">${icon("check", "icon icon-sm")}</button><button class="btn btn-ghost btn-sm btn-icon" type="button" data-snooze title="Snooze (H)" aria-label="Snooze">${icon("snooze", "icon icon-sm")}</button></span>` : "";
      return `<div class="vb-item${st.sel === t.key ? " is-sel" : ""}${read ? " is-read" : ""}" role="button" tabindex="0" data-key="${t.key}">
        ${glyph(t.s, true)}
        <div class="vb-item-main">
          <div class="vb-item-title"><span>${text}</span></div>
          <div class="vb-item-sub"><span class="mono">${t.ref}</span><span class="t">${t.title}</span></div>
        </div>
        <div class="vb-item-end"><span class="chip">${avatar(p)}${f.title}</span>${hover}<span class="vb-age">${ago(min)}</span></div>
      </div>`;
    }

    function fleet() {
      const a = TICKETS.filter((t) => t.s === "running" && inScope(t));
      return `<div class="vb-fleet" aria-label="Agents working"><span>${a.length} agents working</span>${a.map((t) => `<button class="vb-agent" type="button" data-key="${t.key}">${glyph("running", true)}${avatar(projectOf(t))}${t.ref}<span class="mono" data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span></button>`).join("")}</div>`;
    }

    function listHTML() {
      if (st.view === "inbox") {
        if (st.tab === "needs") {
          const n = needs();
          if (!n.length) return `<div class="vb-empty">${glyph("done")}<b>Nothing needs you</b><span>${active().length} agents are working. You'll hear about it here when one fails or a PR is ready.</span></div>`;
          return n.map((t) => item(t, eventText(t), t.updated, st.read.has(t.key))).join("");
        }
        return UPDATES.filter((u) => inScope(byKey(u.key))).map((u) => item(byKey(u.key), u.text, u.min, true)).join("");
      }
      if (st.view === "running") return active().sort((a, b) => CC.RANK[a.s] - CC.RANK[b.s]).map((t) => item(t, t.s === "running" ? `<span class="shimmer">${t.last}</span>` : t.last, t.updated, true)).join("");
      if (st.view === "reviews") return reviews().map((t) => item(t, `PR ${t.pr} · +${t.diff[0]} −${t.diff[1]}`, t.updated, false)).join("") || `<div class="vb-empty"><b>No PRs waiting</b></div>`;
      const ts = ticketsOf(st.feature), waves = Math.max(...ts.map((t) => depth(t))) + 1;
      return Array.from({ length: waves }, (_, w) => {
        const items = ts.filter((t) => depth(t) === w).sort((a, b) => CC.RANK[a.s] - CC.RANK[b.s]);
        const merged = items.filter((t) => t.s === "done").length;
        return `<div class="vb-gl">Wave ${w + 1}<span class="meta">${merged}/${items.length} merged${w ? " · launches as blockers merge" : ""}</span></div>${items.map((t) => item(t, t.s === "blocked" ? `Blocked · ${t.detail}` : t.s === "running" ? `<span class="shimmer">${t.last}</span>` : eventText(t) || t.reason, t.updated, !NEEDS_YOU.has(t.s))).join("")}`;
      }).join("");
    }

    function renderMain() {
      const n = needs().length;
      const title = { inbox: "Inbox", running: "Running", reviews: "Reviews", feature: st.feature && feature(st.feature).title }[st.view];
      const scopeP = project(st.scope);
      main.innerHTML = `
        <header class="vb-head">
          <button class="btn btn-ghost btn-icon vb-menu-btn" type="button" aria-label="Menu" data-act="nav">${icon("menu")}</button>
          <h1>${st.view === "feature" ? avatar(project(feature(st.feature).project)) : ""}${title}</h1>
          ${st.view === "inbox" ? `<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="${st.tab === "needs"}" data-tab="needs">Needs you<span class="count">${n}</span></button><button class="tab" role="tab" aria-selected="${st.tab === "updates"}" data-tab="updates">Updates<span class="count">${UPDATES.length}</span></button></div>` : ""}
          <div class="vb-head-end">
            ${scopeP ? `<button class="chip" type="button" data-scope="all">${avatar(scopeP)}${scopeP.name} ${icon("x", "icon icon-sm")}</button>` : ""}
            ${st.view === "inbox" && st.tab === "needs" && n ? `<button class="btn btn-ghost btn-sm" type="button" data-act="settle-all">Settle all</button>` : ""}
            <button class="btn btn-ghost btn-sm btn-icon" type="button" aria-label="Filter">${icon("filter", "icon icon-sm")}</button>
          </div>
        </header>
        ${st.view === "inbox" ? `<div class="vb-mtabs tabs" role="tablist"><button class="tab" role="tab" aria-selected="${st.tab === "needs"}" data-tab="needs">Needs you<span class="count">${n}</span></button><button class="tab" role="tab" aria-selected="${st.tab === "updates"}" data-tab="updates">Updates</button></div>` : ""}
        ${st.view === "inbox" || st.view === "running" ? fleet() : ""}
        <div class="vb-list" role="list">${listHTML()}</div>`;
    }

    function actionsFor(t) {
      const btn = (label, cls, attr, key) => `<button class="btn ${cls}" type="button" ${attr}>${label}${key ? ` <kbd>${key}</kbd>` : ""}</button>`;
      if (t.s === "failed" && t.reason === "Conflicts with main") return btn("Resolve conflicts", "btn-primary", 'data-verb="Resolve"', "↵") + btn("Refresh", "", 'data-verb="Refresh"') + btn("Settle", "", "data-settle", "E");
      if (t.s === "failed") return btn("Re-run failing checks", "btn-primary", 'data-verb="Re-run"', "↵") + btn("Open log", "", 'data-verb="Open log"') + btn("Settle", "", "data-settle", "E");
      if (t.s === "attention") return btn(`Open PR ${t.pr}`, "btn-primary", 'data-verb="Open PR"', "↵") + btn("Request changes", "", 'data-act="changes"') + btn("Settle", "", "data-settle", "E");
      if (t.s === "running") return btn("Kill", "btn-danger", 'data-verb="Kill"') + btn("Open session", "", 'data-act="open"');
      if (t.s === "checking") return btn("Re-run checks", "", 'data-verb="Re-run"') + btn("Open session", "", 'data-act="open"');
      if (t.s === "blocked") return btn("Launch on unlock", "btn-primary", 'data-act="auto"') + btn("Launch now anyway", "", 'data-act="force"');
      return btn("Open session", "", 'data-act="open"');
    }

    function renderPeek() {
      const t = st.sel && byKey(st.sel);
      if (!t) {
        peek.innerHTML = `<div class="vb-peek-head">Peek</div><div class="vb-empty"><span>Select an item, or press <kbd>J</kbd> to start.</span></div>`;
        return;
      }
      const p = projectOf(t), f = feature(t.feature), s = featureStats(f.id), un = unlocks(t);
      const bar = [["done", s.merged, "--s-done"], ["needs", s.needs, "--accent"], ["active", s.active, "--s-running"], ["blocked", s.blocked, "--border-strong"]]
        .filter(([, n]) => n).map(([, n, c]) => `<span style="flex:${n};background:var(${c})"></span>`).join("");
      peek.innerHTML = `
        <span class="vb-grab"></span>
        <div class="vb-peek-head"><span class="mono">${t.repo}${t.ref}</span><button class="btn btn-ghost btn-sm btn-icon" type="button" aria-label="Close peek" data-act="close">${icon("x", "icon icon-sm")}</button></div>
        <div class="vb-peek-body">
          <div>
            <span class="badge" data-s="${t.s}">${glyph(t.s)}${LABEL[t.s]}</span>
            <h2>${t.title}</h2>
            <div class="where">${avatar(p)}${p.name}<span class="meta">/</span>${f.title}${t.s === "running" ? `<span class="meta">·</span><span class="mono" data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span>` : ""}</div>
          </div>
          ${t.s === "blocked" ? `<div class="vb-what"><b>Waiting on ${t.blockedBy.length === 1 ? "one ticket" : `${t.blockedBy.length} tickets`}</b><span>${t.detail}.</span></div>`
            : `<div class="vb-what"><b>${eventText(t) || t.reason}</b><span>${t.detail || t.last}</span></div>`}
          <div class="vb-actions">${actionsFor(t)}</div>
          ${t.last && t.s !== "blocked" ? `<div class="vb-sec"><h3>Last from the agent</h3><p class="vb-quote">${t.last}</p></div>` : ""}
          ${t.blockedBy ? `<div class="vb-sec"><h3>Blocked by</h3><ul class="vb-mini">${t.blockedBy.map((k) => { const b = byKey(k); return `<li data-key="${b.key}">${glyph(b.s)}<span class="mono">${b.ref}</span>${b.title}<span class="meta">${LABEL[b.s]}</span></li>`; }).join("")}</ul></div>` : ""}
          ${un.length ? `<div class="vb-sec"><h3>Merging this unlocks</h3><ul class="vb-mini">${un.map((u) => `<li data-key="${u.key}">${glyph(u.s)}<span class="mono">${u.ref}</span>${u.title}</li>`).join("")}</ul></div>` : ""}
          <div class="vb-sec"><h3>${f.title} · ${s.merged} of ${s.total} merged</h3><div class="vb-bar">${bar}</div></div>
          <dl class="vb-props">
            <dt>PR</dt><dd>${t.pr ? `${t.pr}${t.diff ? ` · +${t.diff[0]} −${t.diff[1]}` : ""}` : "—"}</dd>
            <dt>Checks</dt><dd>${t.checks ? `${t.checks[0]}/${t.checks[1]} passing` : "—"}</dd>
            <dt>Spend</dt><dd class="mono">${t.spend || "—"}</dd>
          </dl>
        </div>`;
    }

    function render() { renderSide(); renderMain(); renderPeek(); }

    function select(key, open = true) {
      st.sel = key;
      st.read.add(key);
      if (open) app.classList.add("is-peeking");
      renderMain();
      renderPeek();
    }

    function keysInList() { return [...main.querySelectorAll(".vb-item")].map((el) => el.dataset.key); }

    function settle(t, snooze) {
      const keys = keysInList(), i = keys.indexOf(t.key);
      st.settled.add(t.key);
      const next = keysInList().length ? keys.filter((k) => k !== t.key)[Math.min(i, keys.length - 2)] : null;
      st.sel = next || null;
      if (!st.sel) app.classList.remove("is-peeking");
      render();
      toast(snooze ? `Snoozed ${t.ref} for 1 hour` : `Settled ${t.ref}`, () => { st.settled.delete(t.key); st.sel = t.key; render(); });
    }

    function verb(name, t) {
      if (name === "Open PR" || name === "Open log" || name === "Refresh") return toast(`${name} · ${t.ref}`);
      const prev = { s: t.s, reason: t.reason, last: t.last, elapsed: t.elapsed, verbs: t.verbs };
      if (name === "Kill") { t.s = "failed"; t.reason = "Killed"; t.detail = "Stopped by you"; }
      else { t.s = "running"; t.reason = "Agent running"; t.elapsed = 0; t.last = name === "Resolve" ? "Rebasing onto main and resolving conflicts." : "Re-running the failing checks."; }
      render();
      toast(`${name} · ${t.ref}`, () => { Object.assign(t, prev); render(); });
    }

    app.addEventListener("click", (e) => {
      const tgt = e.target;
      if (tgt.closest(".vb-scrim")) { app.classList.remove("is-peeking", "nav-open"); return; }
      const vw = tgt.closest("[data-view]");
      if (vw) { st.view = vw.dataset.view; st.sel = null; app.classList.remove("nav-open", "is-peeking"); return render(); }
      const fe = tgt.closest("[data-feature]");
      if (fe) { st.view = "feature"; st.feature = fe.dataset.feature; st.sel = null; app.classList.remove("nav-open", "is-peeking"); return render(); }
      const sc = tgt.closest("[data-scope]");
      if (sc) { st.scope = st.scope === sc.dataset.scope ? "all" : sc.dataset.scope; app.classList.remove("nav-open"); return render(); }
      const tb = tgt.closest("[data-tab]");
      if (tb) { st.tab = tb.dataset.tab; return renderMain(); }
      const row = tgt.closest("[data-key]");
      const t = row ? byKey(row.dataset.key) : st.sel && byKey(st.sel);
      if (tgt.closest("[data-settle]")) return settle(t);
      if (tgt.closest("[data-snooze]")) return settle(t, true);
      const v = tgt.closest("[data-verb]");
      if (v) return verb(v.dataset.verb, byKey(st.sel));
      const act = tgt.closest("[data-act]");
      if (act) {
        const a = act.dataset.act;
        if (a === "close") { app.classList.remove("is-peeking"); st.sel = null; renderMain(); return renderPeek(); }
        if (a === "nav") { app.classList.add("nav-open"); return; }
        if (a === "settle-all") { const n = needs(); n.forEach((x) => st.settled.add(x.key)); st.sel = null; render(); return toast(`Settled ${n.length} items`, () => { n.forEach((x) => st.settled.delete(x.key)); render(); }); }
        if (a === "auto") return toast(`${byKey(st.sel).ref} will launch when its blockers merge`);
        if (a === "force") return toast("Launching ahead of blockers is a prototype stub");
        if (a === "open") return toast("Opens the session transcript");
        if (a === "changes") return toast("Opens the composer to send review notes to the agent");
        if (a === "search") return toast("⌘K palette: features, sessions, tickets, repos");
        if (a === "new") return toast("New launch opens the feature picker");
        return;
      }
      if (row) select(row.dataset.key);
    });

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && /^[0-3]$/.test(e.key)) { e.preventDefault(); st.scope = e.key === "0" ? "all" : PROJECTS[Number(e.key) - 1].id; return render(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); return toast("⌘K palette: features, sessions, tickets, repos"); }
      if (CC.typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (st.g) {
        st.g = false;
        const to = { i: "inbox", r: "running", v: "reviews" }[e.key];
        if (to) { st.view = to; st.sel = null; return render(); }
      }
      const keys = keysInList(), i = keys.indexOf(st.sel), t = st.sel && byKey(st.sel);
      if (e.key === "g") st.g = true;
      else if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); const k = keys[i + 1] || keys[0]; if (k) select(k, false); }
      else if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); const k = keys[Math.max(0, i - 1)]; if (k) select(k, false); }
      else if (e.key === " ") { e.preventDefault(); app.classList.toggle("is-peeking"); }
      else if (e.key === "e" && t && NEEDS_YOU.has(t.s)) settle(t);
      else if (e.key === "h" && t && NEEDS_YOU.has(t.s)) settle(t, true);
      else if (e.key === "Enter" && t) peek.querySelector(".vb-actions .btn")?.click();
      else if (e.key === "Escape") { app.classList.remove("is-peeking", "nav-open"); }
    });

    st.sel = needs()[0].key;
    render();
    CC.tick();
  },
};
