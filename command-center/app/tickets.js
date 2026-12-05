(() => {
  const { TICKETS, PROJECTS, LABEL, byKey, feature, project, projectOf, fmtDur, toast } = CC;
  const { st, pages, sessionHash } = APP;
  const { esc, PILL_TAB } = APP.sessionKit;
  const main = () => APP.main;

  const PURPOSE = "mb-5 text-sm text-muted";
  const COUNT = "font-medium text-muted";
  const PILL_TABS = "inline-flex self-end gap-0.5 mb-4 p-0.5 border border-border rounded-full bg-surface-2 max-[759px]:max-w-full max-[759px]:overflow-x-auto";
  const SELECT_FIELD = "min-h-[30px] rounded-sm border border-border bg-surface px-2 text-xs";
  const BADGE = "inline-flex h-[22px] items-center gap-1.5 rounded-sm bg-surface-2 pr-2 pl-[5px] text-xs font-medium whitespace-nowrap text-fg-2 [&_.glyph]:text-inherit [&_.glyph::before]:size-3 [&_.glyph:not(.glyph-done,.glyph-failed)::before]:p-[1.5px] [&_.glyph-done::before]:p-0 [&_.glyph-failed::before]:p-0 [&_.glyph-done::after]:left-[3.8px] [&_.glyph-failed::after]:left-1.5 [&_.glyph-failed::after]:w-[5px] data-[glyph=attention]:bg-accent-soft data-[glyph=attention]:text-[color-mix(in_oklab,var(--color-accent),var(--color-ink)_10%)] data-[glyph=failed]:bg-s-failed-soft data-[glyph=failed]:text-[color-mix(in_oklab,var(--color-s-failed),var(--color-ink)_15%)] data-[glyph=done]:bg-s-done-soft data-[glyph=done]:text-[color-mix(in_oklab,var(--color-s-done),var(--color-ink)_30%)] data-[glyph=running]:bg-s-running-soft data-[glyph=running]:text-[color-mix(in_oklab,var(--color-s-running),var(--color-ink)_50%)] data-[glyph=pending]:bg-s-running-soft data-[glyph=pending]:text-[color-mix(in_oklab,var(--color-s-running),var(--color-ink)_50%)] data-[glyph=checking]:bg-s-running-soft data-[glyph=checking]:text-[color-mix(in_oklab,var(--color-s-running),var(--color-ink)_50%)]";
  const BANNER = "m-0 px-4 py-2 border-b border-border bg-[color-mix(in_oklab,var(--glyph,var(--color-s-queued))_12%,transparent)] text-[color:var(--glyph,var(--color-s-queued))] shadow-[inset_3px_0_0_var(--glyph,var(--color-s-queued))]";
  const CHIP = "inline-flex items-center gap-[5px] rounded-full border bg-surface font-medium whitespace-nowrap border-border-soft text-muted h-[22px] px-2 text-xs max-w-full";
  const ROW = "flex items-stretch hover:bg-surface-2 data-[cursor]:shadow-[inset_2px_0_0_var(--color-accent)] data-[selected]:bg-accent-soft";
  const ROW_LINK = "min-w-0 flex-1 grid min-h-[46px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-border-soft px-2 py-1 text-inherit no-underline hover:bg-surface-2 md:grid-cols-[auto_4rem_minmax(0,1fr)_9rem_3.5rem_3.5rem_7rem]";
  const REPO_ROW = "grid min-h-[52px] grid-cols-[14px_minmax(0,1fr)_110px_14px] items-center gap-3 border-b border-border-soft px-2 py-1.5 text-sm text-inherit hover:bg-surface-2 max-[759px]:min-h-[60px] max-[759px]:grid-cols-[14px_minmax(0,1fr)_14px]";

  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const banner = (word, html) => `<p class="${BANNER}" data-glyph="${word}" role="${word === "failed" ? "alert" : "status"}">${html}</p>`;
  const swatches = (checked) => `<fieldset class="flex flex-wrap items-center gap-2"><legend class="sr-only">hue</legend>${[1, 2, 3].map((h) => `<label class="cursor-pointer rounded-full has-[:checked]:ring-2 has-[:checked]:ring-accent has-[:focus-visible]:ring-2"><input type="radio" name="hue" class="sr-only" aria-label="hue ${h}" value="${h}"${h === checked ? " checked" : ""}>${UI.avatar({ hue: h, name: "A" })}</label>`).join("")}</fieldset>`;

  const SECTIONS = [
    ["needs-you", "Needs you", (t) => t.s === "failed" || t.s === "attention"],
    ["in-progress", "In progress", (t) => ["running", "checking", "pending"].includes(t.s)],
    ["ready", "Ready", (t) => t.s === "ready"],
    ["blocked", "Blocked", (t) => t.s === "blocked"],
    ["done", "Done", (t) => t.s === "done"],
  ];
  const SELECTABLE = new Set(["ready", "blocked"]);
  const scoped = (t) => st.scope === "all" || projectOf(t).id === st.scope;
  const filterParam = () => new URLSearchParams(location.hash.split("?")[1]).get("filter") || "";

  const sel = (st.tsel ||= new Set());
  let anchor = null;

  function detail(t) {
    if (t.s === "blocked") return `blocked by ${t.blockedBy.map((k) => byKey(k).ref).join(", ")}, ${t.detail}`;
    return t.detail || t.last || LABEL[t.s];
  }

  function metric(t) {
    if (t.s === "running") return `<span data-elapsed="${esc(t.key)}">${fmtDur(t.elapsed)}</span>`;
    return t.tokens ? `${t.tokens} tok` : "";
  }

  function owner(t) {
    const f = feature(t.feature);
    return `<span class="${CHIP}">${UI.avatar(project(f.project))}<span class="truncate">${esc(f.title)}</span></span>`;
  }

  function row(t, section) {
    const box = SELECTABLE.has(section)
      ? `<label class="flex w-8 shrink-0 cursor-pointer items-center justify-center border-b border-border-soft"><input type="checkbox" data-act="tsel" data-select value="${esc(t.key)}" data-feature="${t.feature}"${t.armed ? " data-armed" : ""} aria-label="select ${t.ref}"${sel.has(t.key) ? " checked" : ""}></label>`
      : `<span class="w-8 shrink-0 border-b border-border-soft" aria-hidden="true"></span>`;
    return `<div class="${ROW}" data-row${sel.has(t.key) ? " data-selected" : ""}>${box}<a class="${ROW_LINK}" href="${sessionHash(t.key)}" data-ref="${t.ref}">
      ${UI.glyph(t.s, { pulse: t.s === "running", title: esc(t.reason) })}
      <span class="hidden font-mono text-xs text-meta md:inline">${t.ref}</span>
      <span class="grid min-w-0"><b class="truncate text-sm font-medium">${esc(t.title)}</b><span class="truncate text-xs text-muted">${esc(detail(t))}</span></span>
      <span class="hidden truncate text-xs text-fg-2 md:block">${owner(t)}</span>
      <span class="hidden font-mono text-xs md:inline">${t.checks ? `${t.checks[0]}/${t.checks[1]}` : ""}</span>
      <span class="hidden font-mono text-xs md:inline">${t.pr || ""}</span>
      <span class="justify-self-end font-mono text-xs text-fg-2">${metric(t)}</span>
    </a></div>`;
  }

  function sectioned(ts) {
    return SECTIONS.map(([key, title, pred]) => ({ key, title, rows: ts.filter(pred) })).filter((s) => s.rows.length);
  }

  function section(s) {
    const tools = SELECTABLE.has(s.key)
      ? `<span class="ml-auto flex gap-2 text-xs font-normal"><button type="button" data-act="tsel-all" class="${UI.button("small")}">Select all</button><button type="button" data-act="tsel-clear" class="${UI.button("small")}">Clear</button></span>`
      : "";
    return `<section data-section="${s.key}" aria-labelledby="section-${s.key}">
      <h2 class="flex h-[34px] items-center gap-2 border-b border-border-soft px-2 text-sm font-medium text-fg-2" id="section-${s.key}">${s.key === "ready" ? "Ready to launch" : s.title} <span class="${COUNT}">${s.rows.length}</span>${tools}</h2>
      ${s.rows.map((t) => row(t, s.key)).join("")}
    </section>`;
  }

  const selectBar = () => `<div id="select-bar" role="region" aria-label="selection" hidden class="fixed inset-x-0 bottom-4 z-20 mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center gap-3 rounded-lg border border-accent-line bg-surface px-4 py-2 shadow-lg"><span class="text-sm" data-select-summary aria-live="polite"></span><button type="button" data-act="tsel-reset" class="${UI.button("small")}">Clear</button><a href="#/launch" data-select-launch class="${UI.button("primary").replace("h-7 px-2.5 border rounded-sm text-sm", "border rounded-sm")} h-6 px-2 text-xs"></a></div>`;

  function board(ts, empty) {
    const sections = sectioned(ts);
    return `<div id="board">${sections.length ? sections.map(section).join("") : `<p class="px-2 py-3 text-sm text-muted">${empty}</p>`}</div>${selectBar()}`;
  }

  function syncSelection() {
    const boxes = [...main().querySelectorAll("#board input[data-select]")];
    for (const k of [...sel]) if (!boxes.some((b) => b.value === k)) sel.delete(k);
    boxes.forEach((b) => { b.checked = sel.has(b.value); b.closest("[data-row]").toggleAttribute("data-selected", b.checked); });
    const bar = main().querySelector("#select-bar");
    if (!bar) return;
    const picks = [...sel].map(byKey);
    bar.hidden = !picks.length;
    const arm = picks.filter((t) => t.s !== "ready").length;
    const features = [...new Set(picks.map((t) => t.feature))];
    bar.querySelector("[data-select-summary]").textContent = `${picks.length} selected · ${features.length === 1 ? features[0] : `across ${features.length} features`}`;
    const link = bar.querySelector("[data-select-launch]");
    link.textContent = `Launch ${picks.length - arm} now · arm ${arm}`;
    link.href = `#/launch?${new URLSearchParams(picks.map((t) => ["ticket", t.key]))}`;
  }

  pages.tickets = () => {
    const all = TICKETS.filter(scoped), filter = filterParam();
    const sections = sectioned(all);
    const open = all.filter((t) => t.s !== "done");
    const feats = new Set(open.map((t) => t.feature)).size, projs = new Set(open.map((t) => projectOf(t).id)).size;
    const tab = (href, label, count, current) => `<a class="${PILL_TAB}" href="${href}"${current ? ' aria-current="page"' : ""}>${label} <span class="${COUNT}">${count}</span></a>`;
    const shown = filter ? all.filter(SECTIONS.find(([k]) => k === filter)?.[2] || (() => false)) : all;
    main().innerHTML = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a><section data-route="tickets">
      <h1>All tickets</h1>
      <p class="${PURPOSE}">${open.length} open across ${plural(feats, "feature")} in ${plural(projs, "project")}.</p>
      <nav class="${PILL_TABS}" aria-label="ticket filters">${tab("#/tickets", "All", open.length, !filter)}${sections.map((s) => tab(`#/tickets?filter=${s.key}`, s.title, s.rows.length, filter === s.key)).join("")}</nav>
      ${board(shown, "No tickets match this view.")}
    </section>`;
    syncSelection();
  };

  const REPO_GLYPH = { ready: "done", refused: "failed", pending: "running" };
  const CHECK_GLYPH = { ok: "done", default: "done", fail: "failed", skip: "blocked", run: "running", wait: "blocked" };
  const CHECK_TEXT = { ok: "Passed", default: "Missing, defaults in use", skip: "Skipped", run: "Running…", wait: "Waiting" };
  const repoByName = (n) => CC.REPOS.find((r) => r.name === n);
  const openIn = (name) => TICKETS.filter((t) => t.repo === name && t.s !== "done").length;
  const status = (r) => (r.state === "refused" ? `Refused: ${r.reason}` : r.state === "pending" ? "Cloning, then checking" : "Checks passed");
  const featureByTitle = (title) => CC.FEATURES.find((f) => f.title === title);
  const IMPORTED_COUNT = 3;

  function offer(r, o) {
    const f = featureByTitle(o.f);
    const ready = f ? CC.ticketsOf(f.id).filter((t) => t.s === "ready").length : 0;
    let right;
    if (o.importing) right = `<span class="text-xs text-muted animate-pulse" role="status">Importing from ${r.name}…</span>`;
    else if (o.imported) right = `<span class="text-xs text-muted">Imported</span>${ready ? `<a class="${UI.button("primary").replace("h-7 px-2.5 border rounded-sm text-sm", "border rounded-sm")} h-6 px-2 text-xs" href="#/f/${f.id}/launch">Launch ${ready} ready</a>` : ""}`;
    else right = `<button type="button" class="${UI.button("small")}" data-act="import" data-repo="${r.name}" data-f="${esc(o.f)}">Import ${plural(o.tickets || IMPORTED_COUNT, "ticket")}</button>`;
    return `<li class="flex min-h-10 flex-wrap items-center gap-2 px-3.5 text-sm not-first:border-t not-first:border-border-soft">
      ${f ? `<a href="#/f/${f.id}">${esc(f.id)}</a>` : `<span>${esc(o.f)}</span>`}
      ${o.also ? `<span class="text-muted text-xs">also labelled in ${o.also.join(", ")}</span>` : ""}
      <span class="ml-auto flex items-center gap-2">${right}</span></li>`;
  }

  function repoCard(r) {
    const n = openIn(r.name), offers = CC.REPO_FEATURES[r.name] || [];
    return `<div class="mb-2">
      <a class="${REPO_ROW}" href="#/repos/${r.name}">${UI.glyph(REPO_GLYPH[r.state], { pulse: r.state === "pending", label: `<span class="sr-only">${status(r)}</span>` })}
        <span class="grid min-w-0"><b class="font-mono text-[12.5px] font-medium">${r.name}</b><span class="truncate text-xs ${r.state === "refused" ? "text-s-failed" : "text-muted"}">${esc(status(r))}</span></span>
        <span class="text-right text-xs text-muted max-[759px]:hidden">${r.state === "ready" ? (n ? `${n} open` : "No open tickets") : ""}</span>${UI.icon("chev", "text-meta")}</a>
      <form class="flex items-center gap-2 px-2 py-1" data-form="move-repo" data-repo="${r.name}">
        <select name="project" aria-label="project of ${r.name}" class="${SELECT_FIELD}"><option value=""${r.project ? "" : " selected"}>No project</option>${PROJECTS.map((p) => `<option value="${p.id}"${p.id === r.project ? " selected" : ""}>${esc(p.name)}</option>`).join("")}</select>
        <button type="submit" class="${UI.button("small")}">Move</button>
      </form>
      ${offers.length ? `<ul class="m-0 list-none rounded-lg border border-border-soft p-0" aria-label="features of ${r.name}">${offers.map((o) => offer(r, o)).join("")}</ul>` : ""}
    </div>`;
  }

  function groups() {
    const gs = PROJECTS.map((p) => ({ p, anchor: `p-${p.id}`, repos: CC.REPOS.filter((r) => r.project === p.id) }));
    gs.push({ p: null, anchor: "p-", repos: CC.REPOS.filter((r) => !r.project || !project(r.project)) });
    return gs.filter((g) => g.repos.length && (st.scope === "all" || g.p?.id === st.scope));
  }

  const groupAvatar = (p) => UI.avatar(p || { hue: 0, name: " " });

  function group(g) {
    const edit = g.p ? `<details class="mb-2"><summary>Edit project</summary>
        <form class="mt-2 flex flex-wrap items-center gap-2" data-form="edit-project" data-project="${g.p.id}"><input type="text" name="name" required maxlength="40" value="${esc(g.p.name)}" autocomplete="off" aria-label="name of ${esc(g.p.name)}">${swatches(g.p.hue)}<button type="submit" class="${UI.button("small")}">Save</button></form>
        <form class="mt-2" data-form="delete-project" data-project="${g.p.id}"><button type="submit" class="${UI.button("small")}">Delete project</button></form>
      </details>` : "";
    return `<section class="mt-[22px]" data-scope-kind="${g.p ? "project" : "repo"}" id="${g.anchor}">
      <h2 class="m-0 mb-1 flex items-center gap-2 px-1 text-sm">${groupAvatar(g.p)}${g.p ? esc(g.p.name) : "No project"}<span class="text-muted">${plural(g.repos.length, "repo")}</span></h2>
      ${edit}${g.repos.map(repoCard).join("")}
    </section>`;
  }

  function searchResults(q) {
    const hits = CC.GH_SEARCH.filter((n) => n.includes(q.toLowerCase())).slice(0, 6);
    const hit = (n) => {
      const r = repoByName(n);
      const right = r && r.state === "refused"
        ? `<span class="${BADGE}" data-glyph="failed" title="${esc(r.reason)}">${UI.glyph("failed", { label: `Refused: ${esc(r.reason)}` })}</span>`
        : r ? `<span class="${BADGE}" data-glyph="${REPO_GLYPH[r.state]}">${UI.glyph(REPO_GLYPH[r.state], { label: r.state === "ready" ? "Tracked" : "Checking" })}</span>`
          : `<button type="button" class="${UI.button("small")}" data-act="track" data-repo="${n}">Track</button>`;
      return `<div class="flex min-h-9 items-center gap-2.5 rounded-sm py-0 pr-1.5 pl-2.5 text-sm hover:bg-surface-2 [&>:last-child]:ml-auto">${UI.icon("repo")}<a class="font-mono" href="#/repos/${n}">${n}</a>${right}</div>`;
    };
    return `<div class="rounded-lg bg-surface p-1 shadow-float" aria-label="repos found">${hits.map(hit).join("")}${hits.length ? "" : `<p class="text-muted text-sm p-2">No repos on GitHub match &ldquo;${esc(q)}&rdquo;.</p>`}</div>`;
  }

  pages.repos = () => {
    const gs = groups(), err = CC.IMPORT_ERROR;
    main().innerHTML = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a><section data-route="repos">
      <h1>Projects</h1>
      <p class="${PURPOSE}">Agents only launch in repos that pass four checks: clone, squash-only merges, a main default branch and a valid settings file. Import a feature from the repo that carries its label, then launch it.</p>
      ${err ? banner("failed", `import of ${esc(err.feature)} refused ${err.age}. ${esc(err.message)}`) : ""}
      <div class="relative"><form role="search" data-form="repo-search"><input type="search" name="q" placeholder="Track a repo: search owner/name" autocomplete="off" aria-label="search repos" class="block w-full" data-repo-search value="${esc(st.trackQ || "")}"></form><div class="absolute inset-x-0 top-[calc(100%+4px)] z-20" data-repo-results>${st.trackQ ? searchResults(st.trackQ) : ""}</div></div>
      <p class="text-muted text-xs mt-1 mb-3">Search runs as this machine's <code>gh</code> identity.</p>
      <div class="grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="projects" class="flex flex-col gap-1 md:sticky md:top-2 md:self-start">
          ${gs.map((g) => `<a class="flex items-center gap-2 px-2 py-1" href="#${g.anchor}" data-act="jump">${groupAvatar(g.p)}<span class="truncate">${g.p ? esc(g.p.name) : "No project"}</span><span class="ml-auto text-muted text-xs">${g.repos.length}</span></a>`).join("")}
          <a class="px-2 py-1" href="#new-project" data-act="jump">New project</a>
        </nav>
        <div>
          ${gs.map(group).join("") || `<p class="text-muted">no repos tracked.</p>`}
          <section class="mt-6 [&>h2]:mb-2.5" id="new-project" aria-labelledby="new-project-h"><h2 id="new-project-h">New project</h2>
            <form class="flex flex-col gap-3" data-form="new-project">
              <input type="text" name="name" required maxlength="40" placeholder="project name" autocomplete="off" aria-label="project name">
              ${swatches(1)}
              <fieldset class="flex flex-col gap-1"><legend class="text-muted text-xs">repos</legend>${CC.REPOS.map((r) => `<label class="flex items-center gap-2"><input type="checkbox" name="repo" value="${r.name}"><span class="font-mono">${r.name}</span></label>`).join("")}</fieldset>
              <button type="submit" class="${UI.button("primary")}">Create project</button>
            </form>
          </section>
        </div>
      </div>
    </section>`;
  };

  pages.repo = () => {
    const r = repoByName(st.repo);
    const back = `<a href="#/repos" class="mb-3 inline-flex min-h-(--hit-min) items-center text-fg-2">‹ Projects</a>`;
    if (!r) {
      main().innerHTML = `${back}<section data-route="repo"><h1 class="font-mono">${esc(st.repo)}</h1><p class="${PURPOSE}">This repo isn't tracked. Track it from <a href="#/repos">Projects</a> to launch agents in it.</p></section>`;
      return;
    }
    const p = project(r.project), ts = TICKETS.filter((t) => t.repo === r.name);
    const callout = r.state === "refused"
      ? `${banner("failed", `Refused: ${esc(r.reason)}. ${esc(r.fix)}`)}<p class="mt-2 mb-5 flex gap-2"><button type="button" class="${UI.button("primary")}" data-act="retrack" data-repo="${r.name}">Track again</button><button type="button" class="${UI.button()}" data-act="gh-settings" data-repo="${r.name}">Open settings on GitHub</button></p>`
      : r.state === "pending" ? `<div class="mb-5">${banner("running", "Checking the repo on GitHub, then cloning it.")}</div>`
        : r.note ? `<div class="mb-5">${banner("done", esc(r.note)).replace(BANNER, `${BANNER} border-0 shadow-none rounded-sm bg-surface-2 text-fg-2`)}</div>` : "";
    main().innerHTML = `${back}<section data-route="repo">
      <h1 class="font-mono">${r.name}</h1>
      <p class="${PURPOSE} flex flex-wrap items-center gap-2">${p ? `${UI.avatar(p)} ${esc(p.name)}` : "No project"} · ${status(r)} · base <code>origin/main</code></p>
      ${callout}
      <h2 class="mb-2 text-sm font-medium text-fg-2">Checks</h2>
      <ul class="m-0 mb-6 list-none rounded-lg border border-border-soft p-0">${CC.CHECKS.map(([id, label]) => `<li class="flex min-h-10 items-center gap-2 px-3.5 text-sm not-first:border-t not-first:border-border-soft">${UI.glyph(CHECK_GLYPH[r.checks[id]], { pulse: r.checks[id] === "run" })}<span>${label}</span><span class="ml-auto text-xs text-muted">${r.checks[id] === "fail" ? esc(r.reason) : CHECK_TEXT[r.checks[id]]}</span></li>`).join("")}</ul>
      <h2 class="mb-2 text-sm font-medium text-fg-2">Tickets</h2>
      ${board(ts, "No tickets in this repo yet")}
    </section>`;
    syncSelection();
  };

  function rerender() {
    if (["repos", "repo"].includes(st.page)) APP.renderMain();
  }

  function track(name, failOn) {
    let r = repoByName(name);
    const owner = name.split("/")[0];
    if (!r) {
      r = { name, project: name.includes("job-scraper") ? "job-scraper" : owner === "acme" ? "acme" : null, checks: {} };
      CC.REPOS.push(r);
    }
    Object.assign(r, { state: "pending", checks: { clone: "run", squash: "wait", main: "wait", settings: "wait" } });
    st.trackQ = "";
    toast(`Tracking ${name}`);
    rerender();
    setTimeout(() => {
      if (failOn) {
        Object.assign(r.checks, { clone: "ok", squash: "ok", main: "ok", settings: "ok", [failOn]: "fail" });
        r.state = "refused";
        toast(`${name} is still refused: ${r.reason.toLowerCase()}`);
      } else {
        Object.assign(r, { state: "ready", checks: { clone: "ok", squash: "ok", main: "ok", settings: "ok" } });
        delete r.reason;
        toast(`${name} is ready for agents`);
      }
      rerender();
    }, 1500);
  }

  const groupKeys = (el) => [...el.closest("section").querySelectorAll("input[data-select]")].map((b) => b.value);

  const baseAct = pages.onAct;
  pages.onAct = (a, el, e) => {
    if (a === "tsel") {
      const order = [...main().querySelectorAll("#board input[data-select]")].map((b) => b.value);
      const keys = e?.shiftKey && anchor && order.includes(anchor)
        ? order.slice(Math.min(order.indexOf(anchor), order.indexOf(el.value)), Math.max(order.indexOf(anchor), order.indexOf(el.value)) + 1)
        : [el.value];
      keys.forEach((k) => (el.checked ? sel.add(k) : sel.delete(k)));
      anchor = el.value;
      return syncSelection();
    }
    if (a === "tsel-all") { groupKeys(el).forEach((k) => sel.add(k)); return syncSelection(); }
    if (a === "tsel-clear") { groupKeys(el).forEach((k) => sel.delete(k)); return syncSelection(); }
    if (a === "tsel-reset") { sel.clear(); return syncSelection(); }
    if (a === "jump") { e.preventDefault(); return main().querySelector(el.getAttribute("href"))?.scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (a === "track") return track(el.dataset.repo);
    if (a === "retrack") {
      const r = repoByName(el.dataset.repo);
      return track(r.name, Object.keys(r.checks).find((k) => r.checks[k] === "fail"));
    }
    if (a === "import") {
      const o = CC.REPO_FEATURES[el.dataset.repo].find((x) => x.f === el.dataset.f);
      o.importing = true;
      rerender();
      return setTimeout(() => { o.importing = false; o.imported = true; rerender(); toast(`Imported ${o.f} from ${el.dataset.repo}`); }, 1200);
    }
    return baseAct && baseAct(a, el, e);
  };

  let searchTimer;
  const baseInput = pages.onInput;
  pages.onInput = (e) => {
    if (e.target.matches("[data-repo-search]")) {
      clearTimeout(searchTimer);
      const value = e.target.value.trim();
      searchTimer = setTimeout(() => {
        st.trackQ = value;
        const box = main().querySelector("[data-repo-results]");
        if (box) box.innerHTML = value ? searchResults(value) : "";
      }, 300);
      return;
    }
    return baseInput && baseInput(e);
  };

  const baseSubmit = pages.onSubmit;
  pages.onSubmit = (e) => {
    const f = e.target, form = f.dataset.form;
    if (form === "repo-search") return true;
    if (form === "move-repo") {
      const r = repoByName(f.dataset.repo), prev = r.project;
      r.project = f.project.value || null;
      rerender();
      APP.renderRail();
      return toast(`Moved ${r.name} to ${r.project ? project(r.project).name : "No project"}`, () => { r.project = prev; rerender(); });
    }
    if (form === "edit-project") {
      const p = project(f.dataset.project);
      p.name = f.name.value.trim();
      p.hue = Number(f.hue.value) || p.hue;
      APP.render();
      return toast(`Saved ${p.name}`);
    }
    if (form === "delete-project") {
      const p = project(f.dataset.project), i = PROJECTS.indexOf(p);
      if (CC.FEATURES.some((x) => x.project === p.id)) return toast(`${p.name} still has features, so it can't be deleted`);
      PROJECTS.splice(i, 1);
      CC.REPOS.forEach((r) => { if (r.project === p.id) r.project = null; });
      APP.render();
      return toast(`Deleted ${p.name}`);
    }
    if (form === "new-project") {
      const name = f.name.value.trim();
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      if (project(id)) return toast(`${name} already exists`);
      PROJECTS.push({ id, name, hue: Number(f.hue.value) || 1, repos: [] });
      [...f.querySelectorAll('[name="repo"]:checked')].forEach((b) => { repoByName(b.value).project = id; });
      APP.render();
      return toast(`Created ${name}`);
    }
    return baseSubmit && baseSubmit(e);
  };
})();
