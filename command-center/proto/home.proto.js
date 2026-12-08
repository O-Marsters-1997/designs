(() => {
  if (!window.HP) return;
  const { variant: v, qs, LAST_VISIT, SETTLED, readyCount, esc, plural, stats, ledgerRow, consoleBlock, bar, emptyRail, hideHeaderLaunch } = HP;
  const V = window.VIEW.home;
  const STATES = [
    { id: "busy", label: "Busy" },
    { id: "caught-up", label: "Caught up" },
    { id: "first-feature", label: "First run · no tickets" },
    { id: "first-project", label: "First run · no project" },
  ];
  const state = STATES.some((s) => s.id === qs.get("state")) ? qs.get("state") : "busy";
  if (state === "caught-up") emptyRail({ keepDone: true });
  if (state.startsWith("first")) emptyRail({ keepDone: false });

  const app = document.getElementById("app");
  const inScope = (x) => CC.scope === "all" || x.project === CC.scope;
  const project = () => (CC.scope === "all" ? "command-center" : CC.scope);

  const needRow = (n) => `<li class="ni" data-tone="${n.glyph}">
      <div class="ni-head">${CC.glyph(n.glyph, n.word)}<span class="lr-ref">${esc(n.ref)}</span></div>
      <h3 class="ni-title"><span>${esc(n.title)}</span></h3><p class="ni-why">${esc(n.reason)}</p>
      <div class="ni-foot"><span class="lr-meta">${n.meta.map((m) => `<span>${esc(m)}</span>`).join("")}</span>
        <span class="ni-actions">${n.actions.map((a, j) => `<button class="btn btn-sm ${j ? "btn-secondary" : "btn-primary"}" data-act="noop">${esc(a.label)}</button>`).join("")}</span></div></li>`;
  const runRow = (r) => `<li><a href="#" class="lr" data-act="noop">${CC.glyph("running", "Running", { hide: true, spin: true })}
      <span class="lr-main"><span class="lr-title"><span>${esc(r.title)}</span><span class="lr-ref">${esc(r.ref)}</span></span><span class="lr-tail mono">${esc(r.tail)}</span></span>
      <span class="lr-trail"><span>${esc(r.cost)}</span><span class="lr-time">${esc(r.elapsed)}</span></span></a></li>`;
  const nextRow = (n) => `<li class="lr">${CC.glyph(n.glyph, n.word, { hide: true })}
      <span class="lr-main"><span class="lr-title"><span>${esc(n.title)}</span><span class="lr-ref">${esc(n.ref)}</span></span><span class="lr-meta"><span>${esc(`${n.word} · ${n.detail}`)}</span></span></span></li>`;
  const usageBox = () => `<section class="box" aria-labelledby="h-usage"><div class="box-head"><h3 id="h-usage">Usage</h3></div>
      <ul class="usage">${V.usage.rows.map((r) => `<li><div class="usage-line"><span>${esc(r.label)}</span><b>${esc(r.value)}</b></div><span class="meter"><span class="meter-fill" style="width:${r.pct}%"></span></span><span class="usage-sub">${esc(r.sub)}</span></li>`).join("")}</ul></section>`;
  const section = (id, title, count, body, aside = "") => `<section aria-labelledby="h-${id}"><div class="sec-head"><h2 id="h-${id}">${esc(title)}${count != null ? ` <span class="sec-count">${count}</span>` : ""}</h2>${aside}</div>${body}</section>`;

  const since = () => SETTLED.filter((t) => t.since && inScope(t));
  const allDone = () => SETTLED.filter(inScope);
  const doneHref = `tickets.html?${new URLSearchParams({ variant: v, state: "done" })}`;
  const ledger = (rows) => section("recap", "Since you were last here", rows.length,
    `<ul class="list">${rows.map(ledgerRow).join("")}</ul><div class="hp-foot"><a class="link" href="${doneHref}">See all ${allDone().length} done tickets</a><a class="link" href="insights.html">Insights</a></div>`,
    `<span class="sec-aside">${LAST_VISIT}</span>`);

  function busy() {
    const needs = V.needs.filter(inScope);
    const running = V.running.filter(inScope);
    const next = V.next.filter(inScope);
    const r = since();
    const st = stats(r);
    const fold = r.length ? `<details class="hp-fold"><summary>${CC.glyph("done", "Settled", { hide: true })}<span><b>${plural(st.settled, "ticket", "tickets")} settled since you were last here</b><span class="hp-fold-meta">${st.merged} merged${st.closed ? `, ${st.closed} closed` : ""} · ${st.cost} · since ${LAST_VISIT}</span></span>${CC.icon("down")}</summary>
        <ul class="list">${r.map(ledgerRow).join("")}</ul><div class="hp-foot"><a class="link" href="${doneHref}">See all ${allDone().length} done tickets</a><a class="link" href="insights.html">Insights</a></div></details>` : "";
    return section("needs", "Needs you", needs.length, `<ul class="list needs">${needs.map(needRow).join("")}</ul>`)
      + section("run", "Running", running.length, `<ul class="list">${running.map(runRow).join("")}</ul>`, '<span class="sec-aside">Newest output first</span>')
      + section("next", "Up next", next.length, `<ul class="list">${next.map(nextRow).join("")}</ul>`)
      + fold;
  }

  const last = () => allDone()[0];
  const COPY = {
    "caught-up": () => ({
      kind: "caught-up", title: "All caught up",
      body: `Nothing needs you, and no agent is running or queued. ${plural(since().length, "ticket", "tickets")} settled since ${LAST_VISIT}; the last merged ${last().ago} ago.`,
    }),
    "first-feature": () => ({
      kind: "first-run", title: "Launch your first feature",
      body: `${project()} is tracked. Launch a feature and its tickets become a graph: agents start on the ones with no blockers, and the rest wait for theirs to merge.`,
    }),
    "first-project": () => ({
      kind: "first-run", title: "Add a project",
      body: "Command Centre runs coding agents on your GitHub tickets, one worktree per ticket. Start by tracking a repo.",
    }),
  };

  const LAUNCH_KEYS = [["Show ready features", "C"], ["Launch the top match", "⏎"], ["Search", "⌘ K"]];

  function emptyView() {
    const c = COPY[state]();
    if (state === "caught-up") {
      return { main: consoleBlock({ ...c, launcher: true, project: project(), secondary: { label: "Open done tickets", href: doneHref }, secondaryKind: "link", keys: LAUNCH_KEYS, compact: true }) + ledger(since()), side: usageBox() };
    }
    if (state === "first-project") {
      return { full: consoleBlock({ ...c, launcher: true, noProject: true, keys: [["Add the repo", "⏎"], ["Go to Projects", "G P"], ["Show shortcuts", "?"]] }) };
    }
    return { full: consoleBlock({ ...c, launcher: true, project: project(), keys: LAUNCH_KEYS, body: `${project()} has ${plural(readyCount, "feature", "features")} with tickets ready. Launch one and agents start on the tickets with no blockers.` }) };
  }

  function render() {
    const sub = {
      busy: V.sub[CC.scope],
      "caught-up": `All caught up · ${plural(since().length, "ticket", "tickets")} settled since ${LAST_VISIT}`,
      "first-feature": "1 project · nothing launched yet",
      "first-project": "No projects yet",
    }[state];
    CC.$(".ph-sub").textContent = sub;
    const inner = CC.$(".page-inner");
    if (state === "busy") {
      inner.innerHTML = `<div class="page-cols"><div>${busy()}</div><aside class="home-side" aria-label="Overview">${usageBox()}</aside></div>`;
      return;
    }
    const out = emptyView();
    hideHeaderLaunch();
    inner.innerHTML = out.full
      ? `<div class="hp-center">${out.full}</div>`
      : `<div class="page-cols"><div>${out.main}</div><aside class="home-side" aria-label="Overview">${out.side}</aside></div>`;
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and sessions"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${CC.icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">Home</h1><span class="ph-sub"></span></div>
        <div class="ph-actions"><a class="btn btn-secondary" href="feature.html?launch=1">${CC.icon("launch")}<span class="lbl">Launch a feature</span><kbd>C</kbd></a></div></header>
      <div></div>
      <div class="page-scroll"><div class="page-inner hp-page" data-variant="${v}" data-state="${state}"></div></div>
    </main>`;

  CC.boot({
    page: "home",
    groups: HP.groups,
    onScope: render,
    onAct: (act, t) => {
      if (act === "settled") return CC.toast(`Opens the settled page for ${t.dataset.ref}: summary, runs and transcript. That's the second prototype pass.`);
      if (act === "noop") return CC.toast("Opens the launch dialog. Not wired in this prototype.");
    },
  });
  render();
  bar(STATES, state);
})();
