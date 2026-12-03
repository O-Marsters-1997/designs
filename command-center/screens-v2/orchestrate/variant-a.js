window.VARIANTS = window.VARIANTS || {};

VARIANTS.A = {
  name: "Session rail",
  echoes: "T3 Code sidebar v2 · Cursor agents",
  mount(root) {
    const { TICKETS, FEATURES, PROJECTS, NEEDS_YOU, ACTIVE, LABEL, byKey, feature, project, projectOf, ticketsOf, depth, featureStats, unlocks, icon, glyph, avatar, ago, fmtDur, toast } = CC;

    const firstNeeds = TICKETS.filter((t) => NEEDS_YOU.has(t.s)).sort((a, b) => a.updated - b.updated)[0];
    const st = {
      scope: "all", q: "", sel: firstNeeds.key, view: "rail", settledOpen: false, menu: false,
      open: new Set(FEATURES.filter((f) => !f.settled).map((f) => f.id)),
      blockedOpen: new Set(), settledKeys: new Set(),
      mode: "session", fid: null, ftab: "graph", logMode: "transcript",
    };

    const inScope = (t) => (st.scope === "all" || projectOf(t).id === st.scope)
      && (!st.q || `${t.title} ${t.ref} ${t.repo} ${feature(t.feature).title}`.toLowerCase().includes(st.q.toLowerCase()));
    const isSettled = (t) => t.s === "done" || feature(t.feature).settled || st.settledKeys.has(t.key);
    const slug = (t) => `cc-${t.ref.slice(1)}-${t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

    root.innerHTML = `<div class="va" data-view="rail">
      <aside class="va-rail" aria-label="Sessions"></aside>
      <main class="va-main"></main>
    </div>`;
    const app = root.firstElementChild;
    const rail = app.querySelector(".va-rail");
    const main = app.querySelector(".va-main");

    function card(t) {
      const p = projectOf(t), f = feature(t.feature);
      const verbs = (t.verbs || []).slice(0, 2).map((v, i) => `<button class="btn btn-sm${i === 0 && t.s === "attention" ? " btn-primary" : ""}" type="button" data-verb="${v}">${v}</button>`).join("");
      return `<div class="va-card${st.sel === t.key ? " is-sel" : ""}" role="button" tabindex="0" data-key="${t.key}">
        <div class="va-card-top">${glyph(t.s)}<span class="va-card-title">${t.title}</span><span class="meta">${ago(t.updated)}</span></div>
        <div class="va-card-sub">${avatar(p)}${p.name}<span class="meta">·</span>${f.title}<span class="mono">${t.ref}</span></div>
        <p class="va-card-last"><b data-s="${t.s}">${t.reason}.</b> ${t.last}</p>
        <div class="va-card-act">${verbs}</div>
      </div>`;
    }

    function row(t) {
      const metric = t.s === "running" ? `<span class="mono" data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span>`
        : t.checks ? `<span class="mono">${t.checks[0]}/${t.checks[1]}</span>` : "";
      return `<div class="va-row${st.sel === t.key ? " is-sel" : ""}${t.s === "blocked" ? " is-blocked" : ""}" role="button" tabindex="0" data-key="${t.key}">
        ${glyph(t.s, true)}<span class="t">${t.title}</span>${metric}</div>`;
    }

    function renderRail() {
      const live = TICKETS.filter((t) => inScope(t) && !isSettled(t));
      const needs = live.filter((t) => NEEDS_YOU.has(t.s)).sort((a, b) => CC.RANK[a.s] - CC.RANK[b.s] || a.updated - b.updated);
      const groups = FEATURES.filter((f) => !f.settled).map((f) => {
        const ts = live.filter((t) => t.feature === f.id && !NEEDS_YOU.has(t.s));
        return { f, active: ts.filter((t) => ACTIVE.has(t.s)), blocked: ts.filter((t) => t.s === "blocked") };
      }).filter((g) => g.active.length || g.blocked.length);
      const settled = TICKETS.filter((t) => inScope(t) && isSettled(t));
      const scopeP = project(st.scope);
      const running = TICKETS.filter((t) => t.s === "running").length;

      rail.innerHTML = `
        <div class="va-rail-head">
          <span class="va-mark">${icon("term")}</span><b>Command Centre</b>
          <button class="btn btn-ghost btn-sm btn-icon" type="button" aria-label="New launch" data-act="new">${icon("plus", "icon icon-sm")}</button>
        </div>
        <div class="va-tools">
          <label class="va-search">${icon("search", "icon icon-sm")}<span class="sr-only">Search sessions</span>
            <input type="search" placeholder="Search or jump to…" value="${st.q}" data-search><kbd>⌘K</kbd></label>
          <div class="va-scope">
            <button class="va-scope-btn" type="button" aria-haspopup="menu" aria-expanded="${st.menu}" data-act="scope">
              ${scopeP ? avatar(scopeP) + scopeP.name : icon("layers", "icon icon-sm") + "All projects"}
              <span class="meta" style="font-weight:400">${running} running</span>${icon("down")}
            </button>
            <div class="va-menu" role="menu" ${st.menu ? "" : "hidden"}>
              <button role="menuitemradio" aria-checked="${st.scope === "all"}" data-scope="all">${icon("layers", "icon icon-sm")}All projects<kbd>⌘0</kbd></button>
              ${PROJECTS.map((p, i) => `<button role="menuitemradio" aria-checked="${st.scope === p.id}" data-scope="${p.id}">${avatar(p)}${p.name}<kbd>⌘${i + 1}</kbd></button>`).join("")}
            </div>
          </div>
        </div>
        <div class="va-rail-scroll">
          ${needs.length ? `<section class="va-sec"><h3 class="nav-label">Needs you <span class="count">${needs.length}</span></h3>${needs.map(card).join("")}</section>` : ""}
          <section class="va-sec"><h3 class="nav-label">In flight</h3>
            ${groups.map(({ f, active, blocked }) => {
              const s = featureStats(f.id), p = project(f.project), open = st.open.has(f.id), bOpen = st.blockedOpen.has(f.id);
              return `<div class="va-group">
                <div class="va-ghead${st.mode === "feature" && st.fid === f.id ? " is-current" : ""}">
                  <button class="va-gtoggle" type="button" aria-expanded="${open}" aria-label="${open ? "Collapse" : "Expand"} ${f.title}" data-toggle="${f.id}">${icon("chev")}</button>
                  <button class="va-gopen" type="button" data-feature="${f.id}" title="Open ${f.title} graph">${avatar(p)}<span>${f.title}</span>${icon("graph", "icon va-gicon")}<span class="va-prog">${s.merged}/${s.total}</span></button>
                </div>
                <div class="va-rows" ${open ? "" : "hidden"}>
                  ${active.map(row).join("")}
                  ${blocked.length ? (bOpen ? blocked.map(row).join("") + `<button class="va-more" type="button" data-blocked="${f.id}">Hide blocked</button>`
                    : `<button class="va-more" type="button" data-blocked="${f.id}"><span class="status" data-s="blocked"></span>${blocked.length} blocked, waiting on this wave</button>`) : ""}
                </div>
              </div>`;
            }).join("") || `<p class="meta" style="padding:0 8px;font-size:var(--text-xs)">Nothing running in this scope.</p>`}
          </section>
          <section class="va-sec">
            <button class="nav-label va-settled-toggle" type="button" aria-expanded="${st.settledOpen}" data-act="settled">Settled <span class="count">${settled.length}</span>${icon("down")}</button>
            <div class="va-rows" ${st.settledOpen ? "" : "hidden"}>${settled.map(row).join("")}</div>
          </section>
        </div>
        <footer class="va-rail-foot">
          <div class="va-usage"><span>5h</span><div class="meter"><span style="width:38%"></span></div><span class="meta">38%</span><span>Week</span><div class="meter"><span style="width:12%"></span></div><span class="meta">12%</span></div>
          <nav class="va-foot-nav" aria-label="Destinations">
            <a class="btn btn-ghost btn-icon" href="board.html" aria-label="Board" title="Board">${icon("filter")}</a>
            <a class="btn btn-ghost btn-icon" href="../screens/graph.html" aria-label="Graph" title="Graph">${icon("graph")}</a>
            <a class="btn btn-ghost btn-icon" href="../screens/insights.html" aria-label="Insights" title="Insights">${icon("chart")}</a>
            <a class="btn btn-ghost btn-icon" href="../screens/repos.html" aria-label="Repos" title="Repos">${icon("repo")}</a>
            <button class="btn btn-ghost btn-icon" type="button" aria-label="Settings" title="Settings" style="margin-left:auto">${icon("settings")}</button>
          </nav>
        </footer>`;
    }

    function stack(t) {
      const ts = ticketsOf(t.feature);
      const waves = Math.max(...ts.map((x) => depth(x))) + 1;
      return Array.from({ length: waves }, (_, w) => {
        const items = ts.filter((x) => depth(x) === w).sort((a, b) => CC.RANK[a.s] - CC.RANK[b.s]);
        return `<div class="va-wave"><div class="va-wave-label">Wave ${w + 1}</div><div class="va-rows">${items.map(row).join("")}</div></div>`;
      }).join("");
    }

    function stateBlock(t) {
      const un = unlocks(t);
      const unlockLine = un.length ? `<div class="va-unlocks">Merging this unlocks ${un.map((u) => `<button class="chip chip-mono" type="button" data-key="${u.key}">${glyph(u.s)}${u.ref}</button>`).join("")}</div>` : "";
      if (t.s === "failed") {
        return `<div class="va-callout" data-s="failed">
          <div class="va-callout-head">${glyph("failed")}${t.reason}<span class="mono">${t.pr ? `PR ${t.pr}` : ""}${t.checks ? ` · ${t.checks[0]}/${t.checks[1]} checks` : ""}</span></div>
          <p>${t.detail}.</p>
          <div class="va-callout-act">${(t.verbs || []).map((v, i) => `<button class="btn${i === 0 ? " btn-primary" : ""}" type="button" data-verb="${v}">${v}${i === 0 ? " <kbd>R</kbd>" : ""}</button>`).join("")}</div>
          ${unlockLine}
        </div>`;
      }
      if (t.s === "attention") {
        return `<div class="va-callout" data-s="attention">
          <div class="va-callout-head">${glyph("attention")}Pull request ${t.pr} is ready<span class="mono">+${t.diff[0]} −${t.diff[1]} · ${t.checks[0]}/${t.checks[1]} checks</span></div>
          <p>${t.detail}. Review and merge on GitHub; Command Centre picks up the merge.</p>
          <div class="va-callout-act"><a class="btn btn-primary" href="#" data-verb="Open PR">Open PR ${t.pr} <kbd>O</kbd></a><button class="btn" type="button" data-act="settle">Settle <kbd>E</kbd></button></div>
          ${unlockLine}
        </div>`;
      }
      return unlockLine;
    }

    function renderMain() {
      if (st.mode === "feature") return renderFeature();
      const t = byKey(st.sel);
      const p = projectOf(t), f = feature(t.feature);
      const topVerbs = t.s === "running" ? `<button class="btn btn-danger" type="button" data-verb="Kill">${icon("x", "icon icon-sm")}<span class="btn-label">Kill</span></button>`
        : t.pr ? `<a class="btn" href="#" data-verb="Open PR">${icon("review", "icon icon-sm")}<span class="btn-label">PR ${t.pr}</span></a>` : "";
      let body;
      if (t.s === "blocked") {
        body = `<div class="va-head">${`<span class="badge" data-s="blocked">${glyph("blocked")}Blocked · ${t.detail}</span>`}<h1>${t.title}</h1><p>${t.repo} ${t.ref} · launches automatically when every blocker merges.</p></div>
          <ul class="va-waiting">${t.blockedBy.map((k) => { const b = byKey(k); return `<li data-key="${b.key}">${glyph(b.s)}<span class="mono">${b.ref}</span>${b.title}<span class="meta">${LABEL[b.s]}</span></li>`; }).join("")}</ul>
          <label class="va-switch"><input type="checkbox" checked data-act="auto"> Launch the moment it unblocks</label>`;
      } else {
        const running = t.s === "running";
        body = `<div class="va-head"><span class="badge" data-s="${t.s}">${glyph(t.s)}${LABEL[t.s]}</span><h1>${t.title}</h1><p>${t.repo} ${t.ref} · <span class="mono">${slug(t)}</span></p></div>
          <div class="va-prompt"><span class="meta">Launched from the ticket · ${f.launched}</span><div class="bubble">Implement ${t.repo}${t.ref}, “${t.title}”. Stay inside the ticket's scope, keep existing tests green, and open a PR against main.</div></div>
          <div class="va-worked">${running ? `<span class="shimmer">Working for <span data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span></span>` : `Worked · ${t.spend || "$0.00"}`}${t.turns ? `<span class="meta">· ${t.turns} turns · ${t.tokens.toLocaleString()} tokens</span>` : ""}
            <div class="tabs va-logtabs" role="tablist" aria-label="Log view"><button class="tab" role="tab" aria-selected="${st.logMode === "transcript"}" data-logmode="transcript">Transcript</button><button class="tab" role="tab" aria-selected="${st.logMode === "raw"}" data-logmode="raw">Raw log</button></div></div>
          ${st.logMode === "raw" ? rawLog(t) : transcript(t)}
          ${stateBlock(t)}`;
      }
      const placeholder = { running: "Steer this agent while it works…", failed: "Tell the agent how to fix it, or re-run as is…", attention: "Ask for changes before you review…", blocked: "Add context for when this launches…" }[t.s] || "Ask about this run…";

      main.innerHTML = `
        <header class="va-top">
          <button class="btn btn-ghost btn-icon va-back" type="button" aria-label="Back to sessions" data-act="back">${icon("back")}</button>
          <nav class="va-crumbs" aria-label="Breadcrumb"><span class="va-crumb-proj">${avatar(p)} ${p.name}</span><span class="sep va-crumb-sep1">/</span><button class="va-crumb-link" type="button" data-feature="${f.id}">${f.title}</button><span class="sep">/</span><strong>${t.title}</strong></nav>
          <div class="va-top-end">${topVerbs}<button class="btn btn-ghost btn-icon" type="button" aria-label="Toggle stack panel" data-act="panel">${icon("sidebar")}</button></div>
        </header>
        <div class="va-body">
          <div class="va-thread-wrap">
            <div class="va-thread"><div class="va-thread-inner">${body}</div></div>
            <div class="va-composer-wrap"><form class="composer" data-composer>
              <label class="sr-only" for="va-c">Message</label>
              <textarea id="va-c" rows="2" placeholder="${placeholder}"></textarea>
              <div class="composer-bar">
                <button class="picker" type="button">${icon("bolt", "icon icon-sm")}Sonnet 5.5${icon("down", "icon icon-sm")}</button><span class="sep"></span>
                <button class="picker" type="button">Medium${icon("down", "icon icon-sm")}</button><span class="sep"></span>
                <button class="picker" type="button">${icon("lock", "icon icon-sm")}Worktree${icon("down", "icon icon-sm")}</button>
                <button class="send" type="submit" aria-label="Send">${icon("send")}</button>
              </div>
            </form></div>
          </div>
          <aside class="va-panel" aria-label="Feature stack">
            <h2>${avatar(p)}${f.title}<span class="meta">${featureStats(f.id).merged}/${featureStats(f.id).total} merged</span></h2>
            <div class="va-panel-links"><button class="btn btn-sm" type="button" data-feature="${f.id}" data-ftab="graph">${icon("graph", "icon icon-sm")}Graph</button><button class="btn btn-sm" type="button" data-feature="${f.id}" data-ftab="board">${icon("filter", "icon icon-sm")}Board</button></div>
            ${stack(t)}
            <dl class="va-props">
              <dt>Repo</dt><dd>${t.repo}</dd>
              <dt>Branch</dt><dd class="mono">${slug(t)}</dd>
              <dt>PR</dt><dd>${t.pr || "—"}</dd>
              <dt>Checks</dt><dd>${t.checks ? `${t.checks[0]}/${t.checks[1]} passing` : "—"}</dd>
              <dt>Spend</dt><dd class="mono">${t.spend || "—"}</dd>
            </dl>
          </aside>
        </div>`;
    }

    const LOG_ICON = { read: "repo", grep: "search" };
    const fileList = (files) => files.map(([p, a, d]) => `<li><span class="mono">${p}</span><span class="va-diff"><span class="add">+${a}</span><span class="del">−${d}</span></span></li>`).join("");

    function entry(e) {
      const at = e.at ? `<span class="va-at">${e.at}</span>` : `<span class="va-at"></span>`;
      if (e.t === "phase") return `<div class="va-phase">${e.text}</div>`;
      if (e.t === "msg") return `<div class="va-log va-log-msg">${at}<span class="va-ico"></span><p class="va-msg">${e.text}</p></div>`;
      if (e.t === "you") return `<div class="va-log va-log-you">${at}<span class="va-ico"></span><div class="bubble">${e.text}<span class="meta">You, mid-run</span></div></div>`;
      if (e.t === "live") return `<div class="va-log">${at}<span class="va-ico">${glyph("running", true)}</span><span class="shimmer">${e.text}</span></div>`;
      if (e.t === "sys") return `<div class="va-log va-log-sys">${at}<span class="va-ico">${icon("term", "icon icon-sm")}</span><span>${e.text}${e.code ? ` <span class="code">${e.code}</span>` : ""}${e.tail ? ` <span class="meta">${e.tail}</span>` : ""}</span></div>`;
      if (e.t === "git") return `<div class="va-log va-log-sys">${at}<span class="va-ico">${icon("merged", "icon icon-sm")}</span><span>${e.text} <span class="code">${e.code}</span></span></div>`;
      if (e.t === "pr") return `<div class="va-log">${at}<span class="va-ico">${icon("review", "icon icon-sm")}</span><span><b>${e.text}</b> <span class="meta">${e.tail}</span></span></div>`;
      if (e.t === "tools") return `<div class="va-log">${at}<span class="va-ico">${icon("search", "icon icon-sm")}</span><div><button class="disclosure" type="button" aria-expanded="false" data-disclose>${e.text}${icon("chev", "icon icon-sm")}</button>
        <ul class="va-sub" hidden>${e.items.map(([k, v]) => `<li><span class="va-kind">${k}</span><span class="mono">${v}</span></li>`).join("")}</ul></div></div>`;
      if (e.t === "edit") {
        const a = e.files.reduce((n, f) => n + f[1], 0), d = e.files.reduce((n, f) => n + f[2], 0);
        return `<div class="va-log">${at}<span class="va-ico">${icon("layers", "icon icon-sm")}</span><div><button class="disclosure" type="button" aria-expanded="false" data-disclose>Edited ${e.files.length} file${e.files.length > 1 ? "s" : ""} <span class="va-diff"><span class="add">+${a}</span><span class="del">−${d}</span></span>${icon("chev", "icon icon-sm")}</button>
          <ul class="va-sub va-files" hidden>${fileList(e.files)}</ul></div></div>`;
      }
      if (e.t === "cmd") {
        const ok = e.exit === 0;
        return `<div class="va-log">${at}<span class="va-ico">${icon("term", "icon icon-sm")}</span><div class="va-cmd${ok ? "" : " is-fail"}">
          <button class="va-cmd-head" type="button" aria-expanded="${!!e.open}" data-disclose><span class="mono">$ ${e.cmd}</span><span class="va-exit">${ok ? `${icon("check", "icon icon-sm")}${e.dur}` : `exit ${e.exit} · ${e.dur}`}</span></button>
          <pre ${e.open ? "" : "hidden"}>${e.out.join("\n")}</pre></div></div>`;
      }
      if (e.t === "checks") {
        const pass = e.items.filter((c) => c[1] === "pass").length;
        return `<div class="va-log">${at}<span class="va-ico">${glyph(pass === e.items.length ? "done" : "failed")}</span><div><b class="va-checks-title">Checks ${pass}/${e.items.length} passing</b>
          <ul class="va-checks">${e.items.map(([n, s, d]) => `<li>${glyph(s === "pass" ? "done" : "failed")}<span>${n}</span><span class="meta">${d}</span></li>`).join("")}</ul></div></div>`;
      }
      if (e.t === "error") return `<div class="va-log">${at}<span class="va-ico"></span><div class="va-err"><b>${e.title}</b><pre>${e.out.join("\n")}</pre></div></div>`;
      return "";
    }

    function transcript(t) { return `<div class="va-log-list">${CC.logFor(t).map(entry).join("")}</div>`; }

    function rawLog(t) {
      const strip = (s) => String(s).replace(/<[^>]+>/g, "");
      const lines = CC.logFor(t).flatMap((e) => {
        const head = (kind, text) => `<span class="va-at">${e.at || "live"}</span><span class="va-kind">${kind}</span>${text}`;
        if (e.t === "phase") return [head("phase", e.text)];
        if (e.t === "tools") return e.items.map(([k, v]) => head(k, v));
        if (e.t === "edit") return e.files.map(([p, a, d]) => head("edit", `${p}  +${a} −${d}`));
        if (e.t === "cmd") return [head("bash", `${e.cmd}  → exit ${e.exit} (${e.dur})`), ...e.out.map((o) => `<span class="va-at"></span><span class="va-kind"></span><span class="meta">${o}</span>`)];
        if (e.t === "checks") return e.items.map(([n, s, d]) => head("check", `${n}  ${s} (${d})`));
        if (e.t === "error") return [head("error", e.title), ...e.out.map((o) => `<span class="va-at"></span><span class="va-kind"></span><span class="va-raw-err">${o}</span>`)];
        return [head(e.t === "msg" ? "agent" : e.t === "you" ? "you" : e.t, strip(`${e.text || ""}${e.code ? " " + e.code : ""}${e.tail ? " " + e.tail : ""}`))];
      });
      return `<div class="va-raw"><div class="va-raw-head"><span class="mono">~/.cc/runs/${t.repo.split("/")[1]}/${t.ref.slice(1)}.jsonl</span><span class="meta">${lines.length} lines</span></div>${lines.map((l) => `<div class="va-raw-line">${l}</div>`).join("")}</div>`;
    }

    function openFeature(fid, tab) {
      st.mode = "feature";
      st.fid = fid;
      if (tab) st.ftab = tab;
      st.open.add(fid);
      app.dataset.view = "thread";
      render();
    }

    function gnode(t) {
      const tag = NEEDS_YOU.has(t.s) ? `<span class="tag" data-s="${t.s}">${t.s === "failed" ? t.reason : "Review"}</span>`
        : t.s === "running" ? `<span class="tag mono" data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span>` : "";
      const foot = t.s === "running" ? `<span class="shimmer">${t.last}</span>`
        : t.s === "blocked" ? `after ${t.blockedBy.map((k) => byKey(k).ref).join(", ")}`
        : t.s === "done" ? `Merged ${t.pr}` : `${t.pr ? `PR ${t.pr}` : LABEL[t.s]}${t.checks ? ` · ${t.checks[0]}/${t.checks[1]} checks` : ""}`;
      return `<button class="va-node${st.sel === t.key ? " is-sel" : ""}" type="button" data-key="${t.key}" data-s="${t.s}">
        <span class="va-node-top">${glyph(t.s, true)}<span class="mono">${t.ref}</span>${tag}</span>
        <span class="va-node-title">${t.title}</span><span class="va-node-foot">${foot}</span></button>`;
    }

    function boardRow(t) {
      const metric = t.s === "running" ? `<span class="mono" data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span>` : `<span class="mono">${t.spend || "—"}</span>`;
      const reason = t.s === "blocked" ? `Blocked by ${t.blockedBy.map((k) => byKey(k).ref).join(", ")} · ${t.detail}` : t.s === "running" ? `<span class="shimmer">${t.last}</span>` : (t.detail || t.reason);
      return `<div class="va-brow" role="button" tabindex="0" data-key="${t.key}">${glyph(t.s, true)}<span class="mono va-bref">${t.ref}</span>
        <span class="va-btitle"><b>${t.title}</b><span>${reason}</span></span>
        <span class="va-bcell">${t.repo}</span><span class="va-bcell mono">${t.checks ? `${t.checks[0]}/${t.checks[1]}` : "—"}</span><span class="va-bcell mono">${t.pr || "—"}</span><span class="va-bcell va-bm">${metric}</span></div>`;
    }

    function renderFeature() {
      const f = feature(st.fid), p = project(f.project), ts = ticketsOf(f.id), s = featureStats(f.id);
      const waves = Math.max(...ts.map((t) => depth(t))) + 1;
      const seg = [[s.merged, "--s-done"], [s.needs, "--accent"], [s.active, "--s-running"], [s.blocked, "--border-strong"]].filter(([n]) => n).map(([n, c]) => `<span style="flex:${n};background:var(${c})"></span>`).join("");
      const graph = `<div class="va-graph"><svg class="va-wires" aria-hidden="true"></svg>${Array.from({ length: waves }, (_, w) => {
        const items = ts.filter((t) => depth(t) === w).sort((a, b) => CC.RANK[a.s] - CC.RANK[b.s]);
        const live = items.filter((t) => ACTIVE.has(t.s)).length;
        return `<div class="va-gwave"><div class="va-gwave-label"><b>Wave ${w + 1}</b>${w && items.every((t) => t.s === "blocked") ? `unlocks as wave ${w} merges` : `${live} in progress`}</div>${items.map(gnode).join("")}</div>`;
      }).join("")}</div>`;
      const groups = [["Needs you", (t) => NEEDS_YOU.has(t.s)], ["In progress", (t) => ACTIVE.has(t.s)], ["Blocked", (t) => t.s === "blocked"], ["Done", (t) => t.s === "done"]];
      const board = `<div class="va-board">${groups.map(([label, pred]) => {
        const items = ts.filter(pred);
        return items.length ? `<div class="va-bgroup">${label}<span class="meta">${items.length}</span></div>${items.map(boardRow).join("")}` : "";
      }).join("")}</div>`;

      main.innerHTML = `
        <header class="va-top">
          <button class="btn btn-ghost btn-icon va-back" type="button" aria-label="Back to sessions" data-act="back">${icon("back")}</button>
          <nav class="va-crumbs" aria-label="Breadcrumb"><span class="va-crumb-proj">${avatar(p)} ${p.name}</span><span class="sep va-crumb-sep1">/</span><strong>${f.title}</strong></nav>
          <div class="va-top-end">
            <div class="tabs" role="tablist" aria-label="Feature view">
              <button class="tab" role="tab" aria-selected="${st.ftab === "graph"}" data-ftab="graph">${icon("graph", "icon icon-sm")}Graph</button>
              <button class="tab" role="tab" aria-selected="${st.ftab === "board"}" data-ftab="board">${icon("filter", "icon icon-sm")}Board</button>
            </div>
          </div>
        </header>
        <div class="va-fview">
          <div class="va-fhead">
            <h1>${f.title}</h1>
            <p>${p.name} · launched ${f.launched} · ${s.total} tickets in ${waves} waves<span class="va-hint"> · <kbd>V</kbd> switches view</span></p>
            <div class="tabs va-ftabs-m" role="tablist" aria-label="Feature view"><button class="tab" role="tab" aria-selected="${st.ftab === "graph"}" data-ftab="graph">Graph</button><button class="tab" role="tab" aria-selected="${st.ftab === "board"}" data-ftab="board">Board</button></div>
            <div class="va-fstats"><div class="va-seg">${seg}</div>
              <span>${glyph("done")}${s.merged} merged</span><span>${glyph("attention")}${s.needs} need you</span><span>${glyph("running")}${s.active} in progress</span><span>${glyph("blocked")}${s.blocked} blocked</span></div>
          </div>
          ${st.ftab === "graph" ? graph : board}
        </div>`;
      if (st.ftab === "graph") requestAnimationFrame(drawWires);
    }

    function drawWires() {
      const g = main.querySelector(".va-graph");
      if (!g) return;
      const svg = g.querySelector(".va-wires");
      svg.setAttribute("width", g.scrollWidth);
      svg.setAttribute("height", g.scrollHeight);
      const paths = [];
      g.querySelectorAll(".va-node").forEach((el) => {
        (byKey(el.dataset.key).blockedBy || []).forEach((k) => {
          const from = g.querySelector(`[data-key="${CSS.escape(k)}"]`);
          if (!from) return;
          const x1 = from.offsetLeft + from.offsetWidth, y1 = from.offsetTop + from.offsetHeight / 2;
          const x2 = el.offsetLeft, y2 = el.offsetTop + el.offsetHeight / 2, dx = (x2 - x1) / 2;
          paths.push(`<path class="${byKey(k).s === "done" ? "is-done" : ""}" data-from="${k}" data-to="${el.dataset.key}" d="M${x1} ${y1} C${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}"/>`);
        });
      });
      svg.innerHTML = paths.join("");
    }

    function trace(key) {
      const g = main.querySelector(".va-graph");
      if (!g) return;
      g.classList.toggle("is-tracing", !!key);
      g.querySelectorAll(".is-lit").forEach((el) => el.classList.remove("is-lit"));
      if (!key) return;
      const t = byKey(key);
      [key, ...(t.blockedBy || []), ...unlocks(t).map((u) => u.key)].forEach((k) => g.querySelector(`.va-node[data-key="${CSS.escape(k)}"]`)?.classList.add("is-lit"));
      g.querySelectorAll(`path[data-from="${CSS.escape(key)}"], path[data-to="${CSS.escape(key)}"]`).forEach((p) => p.classList.add("is-lit"));
    }

    main.addEventListener("pointerover", (e) => { const n = e.target.closest(".va-node"); if (n) trace(n.dataset.key); });
    main.addEventListener("pointerout", (e) => { if (e.target.closest(".va-node") && !e.relatedTarget?.closest?.(".va-node")) trace(null); });
    addEventListener("resize", () => { if (st.mode === "feature" && st.ftab === "graph") drawWires(); });

    function render() { renderRail(); renderMain(); }

    function select(key, toThread = true) {
      st.sel = key;
      st.mode = "session";
      const t = byKey(key);
      st.open.add(t.feature);
      if (t.s === "blocked") st.blockedOpen.add(t.feature);
      if (toThread) app.dataset.view = "thread";
      render();
    }

    function order() { return [...rail.querySelectorAll("[data-key]")].map((el) => el.dataset.key); }

    function verb(name, t) {
      if (name === "Open PR") return toast(`Opening ${t.repo} PR ${t.pr} on GitHub`);
      const prev = { s: t.s, reason: t.reason, detail: t.detail, verbs: t.verbs, last: t.last, elapsed: t.elapsed };
      if (name === "Re-run" || name === "Resolve") { t.s = "running"; t.reason = "Agent running"; t.elapsed = 0; t.last = name === "Resolve" ? "Rebasing onto main and resolving conflicts." : "Re-running from the last green commit."; t.tokens = t.tokens || 0; t.verbs = ["Kill"]; }
      else if (name === "Kill") { t.s = "failed"; t.reason = "Killed"; t.detail = "Stopped by you"; t.verbs = ["Re-run"]; }
      else return toast(`${name}: ${t.ref}`);
      render();
      toast(`${name} · ${t.ref} ${t.title}`, () => { Object.assign(t, prev); render(); });
    }

    function settle(t) {
      st.settledKeys.add(t.key);
      const next = TICKETS.find((x) => NEEDS_YOU.has(x.s) && !isSettled(x) && inScope(x));
      if (next) st.sel = next.key;
      render();
      toast(`Settled ${t.ref}`, () => { st.settledKeys.delete(t.key); st.sel = t.key; render(); });
    }

    app.addEventListener("click", (e) => {
      const v = e.target.closest("[data-verb]");
      if (v) { e.preventDefault(); const k = e.target.closest("[data-key]"); return verb(v.dataset.verb, k && rail.contains(k) ? byKey(k.dataset.key) : byKey(st.sel)); }
      const sc = e.target.closest("[data-scope]");
      if (sc) { st.scope = sc.dataset.scope; st.menu = false; return renderRail(); }
      const act = e.target.closest("[data-act]");
      if (act) {
        const a = act.dataset.act;
        if (a === "scope") { st.menu = !st.menu; return renderRail(); }
        if (a === "settled") { st.settledOpen = !st.settledOpen; return renderRail(); }
        if (a === "panel") { app.classList.toggle(matchMedia("(max-width: 1180px)").matches ? "panel-over" : "no-panel"); return; }
        if (a === "back") { app.dataset.view = "rail"; return; }
        if (a === "settle") return settle(byKey(st.sel));
        if (a === "new") return toast("New launch opens the feature picker");
        return;
      }
      const tg = e.target.closest("[data-toggle]");
      if (tg) { const id = tg.dataset.toggle; st.open.has(id) ? st.open.delete(id) : st.open.add(id); return renderRail(); }
      const fh = e.target.closest("[data-feature]");
      if (fh) return openFeature(fh.dataset.feature, fh.dataset.ftab);
      const ft = e.target.closest("[data-ftab]");
      if (ft) { st.ftab = ft.dataset.ftab; return renderMain(); }
      const lm = e.target.closest("[data-logmode]");
      if (lm) { st.logMode = lm.dataset.logmode; return renderMain(); }
      const bo = e.target.closest("[data-blocked]");
      if (bo) { const id = bo.dataset.blocked; st.blockedOpen.has(id) ? st.blockedOpen.delete(id) : st.blockedOpen.add(id); return renderRail(); }
      const d = e.target.closest("[data-disclose]");
      if (d) { const o = d.getAttribute("aria-expanded") !== "true"; d.setAttribute("aria-expanded", o); d.nextElementSibling.hidden = !o; return; }
      const k = e.target.closest("[data-key]");
      if (k) return select(k.dataset.key);
      if (st.menu && !e.target.closest(".va-scope")) { st.menu = false; renderRail(); }
    });

    app.addEventListener("input", (e) => {
      if (e.target.matches("[data-search]")) {
        st.q = e.target.value;
        renderRail();
        const inp = rail.querySelector("[data-search]");
        inp.focus();
        inp.setSelectionRange(st.q.length, st.q.length);
      }
    });

    app.addEventListener("submit", (e) => {
      e.preventDefault();
      const ta = e.target.querySelector("textarea");
      if (!ta.value.trim()) return ta.focus();
      toast(`Sent to the agent on ${byKey(st.sel).ref}`);
      ta.value = "";
    });

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); rail.querySelector("[data-search]").focus(); return; }
      if ((e.metaKey || e.ctrlKey) && /^[0-3]$/.test(e.key)) { e.preventDefault(); st.scope = e.key === "0" ? "all" : PROJECTS[Number(e.key) - 1].id; return renderRail(); }
      if (CC.typing(e)) { if (e.key === "Escape") e.target.blur(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const keys = order();
      const i = keys.indexOf(st.sel);
      if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); if (keys[i + 1]) select(keys[i + 1], false); }
      else if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); if (keys[i - 1]) select(keys[i - 1], false); }
      else if (e.key === "e") { const t = byKey(st.sel); if (NEEDS_YOU.has(t.s)) settle(t); }
      else if (e.key === "r") { const t = byKey(st.sel); if (t.verbs && t.verbs.includes("Re-run")) verb("Re-run", t); }
      else if (e.key === "o") { const t = byKey(st.sel); if (t.pr) verb("Open PR", t); }
      else if (e.key === "v" && st.mode === "feature") { st.ftab = st.ftab === "graph" ? "board" : "graph"; renderMain(); }
      else if (e.key === "g" && st.mode === "session") openFeature(byKey(st.sel).feature);
      else if (e.key === "Enter" && st.mode === "session") main.querySelector("textarea").focus();
      else if (e.key === "Escape") { st.menu = false; app.dataset.view = "rail"; renderRail(); }
    });

    const q = new URLSearchParams(location.search);
    if (q.get("ticket") && byKey(q.get("ticket"))) st.sel = q.get("ticket");
    if (q.get("log") === "raw") st.logMode = "raw";
    if (q.get("feature") && feature(q.get("feature"))) openFeature(q.get("feature"), q.get("tab"));
    else render();
    CC.tick();
  },
};
