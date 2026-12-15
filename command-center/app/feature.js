(() => {
  const { FEATURES, NEEDS_YOU, ACTIVE, LABEL, byKey, feature, project, ticketsOf, depth, ago, toast } = CC;
  const { st, pages, sessionHash } = APP;
  const { esc, DIALOG, DIALOG_TITLE, DIALOG_BODY, LAUNCH_ACTIONS, COMPOSER, PICKER, SEP, PILL_TAB, MODELS, EFFORTS } = APP.sessionKit;
  const main = () => APP.main;

  const PILL_TABS = "inline-flex self-end gap-0.5 mb-4 p-0.5 border border-border rounded-full bg-surface-2 max-[759px]:max-w-full max-[759px]:overflow-x-auto";
  const HAS_RIGHTBAR = "grid grid-cols-[minmax(0,1fr)_300px] items-start gap-6 min-[1180px]:has-[#rb-collapse:checked]:grid-cols-[minmax(0,1fr)_auto] max-[1179px]:grid-cols-[minmax(0,1fr)]";
  const RB_MAIN = "min-w-0 max-[1179px]:row-start-2";
  const STACK_PROPS = "grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-[6px] border-t border-border-soft pt-3 text-xs [&_dd]:min-w-0 [&_dd]:truncate [&_dd]:text-fg-2 [&_dt]:text-muted";
  const ROW = "flex items-stretch hover:bg-surface-2 data-[cursor]:shadow-[inset_2px_0_0_var(--color-accent)] data-[selected]:bg-accent-soft";
  const ROW_LINK = "min-w-0 flex-1 grid min-h-[46px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-border-soft px-2 py-1 text-inherit no-underline hover:bg-surface-2 md:grid-cols-[auto_4rem_minmax(0,1fr)_9rem_3.5rem_3.5rem_7rem]";
  const BANNER = "m-0 px-4 py-2 border-b border-border bg-[color-mix(in_oklab,var(--glyph,var(--color-s-queued))_12%,transparent)] text-[color:var(--glyph,var(--color-s-queued))] shadow-[inset_3px_0_0_var(--glyph,var(--color-s-queued))]";
  const LAUNCH_HEAD = "flex flex-none items-center gap-2 border-b border-border-soft px-[18px] py-3";
  const LAUNCH_FOOT = "flex-none border-t border-border-soft px-[18px] py-3";
  const LAUNCH_SECTION_TITLE = "mb-1.5 text-sm font-medium [&_.text-muted]:ml-1.5 [&_.text-muted]:text-xs [&_.text-muted]:font-normal max-[760px]:[&_.text-muted]:hidden";
  const LAUNCH_FLIGHT = "text-sm text-fg-2 [&_summary]:cursor-pointer [&_ul]:mt-1.5 [&_ul]:grid [&_ul]:gap-0.5 [&_ul]:list-none [&_ul]:p-0 [&_li]:flex [&_li]:min-h-8 [&_li]:items-center [&_li]:gap-2.5 [&_li]:px-2";
  const OPTION_LIST = "m-0 grid list-none gap-0.5 p-0";
  const ROW_REF = "flex-none font-mono text-xs text-meta max-[759px]:hidden";
  const ROW_META = "ml-auto max-w-[55%] flex-none truncate text-xs text-meta max-[759px]:max-w-1/2";
  const CLOSE = `${UI.button("ghostSmall")} w-6 px-0`;
  const PHONE = matchMedia("(max-width: 759px)");
  const CARD = { colW: 288, rowH: 120, nodeW: 240, nodeH: 104 };
  const MARGIN = 24;

  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const refs = (keys) => keys.map((k) => byKey(k)?.ref || k).join(", ");
  const selectable = (t) => t.s === "ready" || (t.s === "blocked" && !t.armed);
  const onUnlock = (t) => t.s === "blocked" && !t.armed;
  const wavesOf = (fid) => 1 + Math.max(0, ...ticketsOf(fid).map((t) => depth(t)));

  const SECTIONS = [
    { key: "needs-you", glyph: "attention", stat: "need you", title: "Needs you", has: (t) => NEEDS_YOU.has(t.s) },
    { key: "in-progress", glyph: "running", stat: "in progress", title: "In progress", has: (t) => ACTIVE.has(t.s) },
    { key: "ready", glyph: "ready", stat: "ready", title: "Ready", has: (t) => t.s === "ready" },
    { key: "blocked", glyph: "blocked", stat: "blocked", title: "Blocked", has: (t) => t.s === "blocked" },
    { key: "done", glyph: "done", stat: "merged", title: "Done", has: (t) => t.s === "done" },
  ];
  const sectionsOf = (fid) => SECTIONS.map((s) => ({ ...s, rows: ticketsOf(fid).filter(s.has) })).filter((s) => s.rows.length);

  const detailOf = (t) => t.s === "blocked" ? `blocked by ${refs(t.blockedBy || [])}, ${t.detail}` : t.detail || t.last || t.reason;
  const trailing = (t) => t.s === "running" ? ago(Math.max(1, Math.round(t.elapsed / 60))) : t.tokens ? `${t.tokens} tok` : "";

  function boardRow(t) {
    const check = selectable(t)
      ? `<label class="flex w-8 shrink-0 cursor-pointer items-center justify-center border-b border-border-soft"><input type="checkbox" data-select value="${esc(t.key)}" data-feature="${t.feature}"${onUnlock(t) ? " data-armed" : ""} aria-label="select ${t.ref}"></label>`
      : `<span class="w-8 shrink-0 border-b border-border-soft" aria-hidden="true"></span>`;
    return `<div class="${ROW}" data-row>${check}<a class="${ROW_LINK}" href="${sessionHash(t.key)}" data-ref="${t.ref}">
      ${UI.glyph(t.s, { pulse: t.s === "running", title: LABEL[t.s] })}
      <span class="hidden font-mono text-xs text-meta md:inline">${t.ref}</span>
      <span class="grid min-w-0"><b class="truncate text-sm font-medium">${esc(t.title)}</b><span class="truncate text-xs text-muted">${esc(detailOf(t))}${t.s === "blocked" ? "" : unlocksNote(t)}</span></span>
      <span class="hidden truncate text-xs text-fg-2 md:block">${t.repo}</span>
      <span class="hidden font-mono text-xs md:inline">${t.checks ? `${t.checks[0]}/${t.checks[1]}` : ""}</span>
      <span class="hidden font-mono text-xs md:inline">${t.pr || ""}</span>
      <span class="justify-self-end font-mono text-xs text-fg-2">${trailing(t)}</span>
    </a></div>`;
  }

  function unlocksNote(t) {
    const n = CC.unlocks(t).length;
    return NEEDS_YOU.has(t.s) && n ? ` <b class="text-fg-2">Locks ${plural(n, "ticket")}.</b>` : "";
  }

  function board(fid) {
    const sections = sectionsOf(fid);
    return `<div id="board">
      ${sections.length ? sections.map((s) => `<section data-section="${s.key}" aria-labelledby="section-${s.key}">
        <h2 class="flex h-[34px] items-center gap-2 border-b border-border-soft px-2 text-sm font-medium text-fg-2" id="section-${s.key}">${s.title} <span class="font-medium text-muted">${s.rows.length}</span>
          ${s.key === "ready" || s.key === "blocked" ? `<span class="ml-auto flex gap-2 text-xs font-normal"><button type="button" data-act="select-all" class="${UI.button("small")}">Select all</button><button type="button" data-act="select-clear" class="${UI.button("small")}">Clear</button></span>` : ""}
        </h2>
        ${s.rows.map(boardRow).join("")}
      </section>`).join("") : `<p class="px-2 py-3 text-sm text-muted">No tickets match this view.</p>`}
      <div id="select-bar" role="region" aria-label="selection" hidden class="fixed inset-x-0 bottom-4 z-20 mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center gap-3 rounded-lg border border-accent-line bg-surface px-4 py-2 shadow-lg">
        <span class="text-sm" data-select-summary aria-live="polite"></span>
        <button type="button" data-act="select-reset" class="${UI.button("small")}">Clear</button>
        <a href="#/f/${fid}/launch?picked=1" data-select-launch class="${UI.button("primary")} h-6 px-2 text-xs"></a>
      </div>
    </div>`;
  }

  function syncSelection() {
    const boxes = [...main().querySelectorAll("#board input[data-select]")];
    for (const box of boxes) {
      box.checked = st.bsel.has(box.value);
      box.closest("[data-row]").toggleAttribute("data-selected", box.checked);
    }
    const bar = main().querySelector("#select-bar");
    if (!bar) return;
    const picks = [...st.bsel].map(byKey);
    const arm = picks.filter(onUnlock).length;
    bar.hidden = !picks.length;
    bar.querySelector("[data-select-summary]").textContent = `${picks.length} selected · ${feature(st.fid).title}`;
    bar.querySelector("[data-select-launch]").textContent = `Launch ${picks.length - arm} now · arm ${arm}`;
  }

  function layout(fid) {
    const ts = ticketsOf(fid);
    const ys = new Map();
    return ts.map((t) => {
      const col = depth(t);
      const y = ys.get(col) ?? MARGIN;
      ys.set(col, y + CARD.rowH);
      return { t, col, x: MARGIN + col * CARD.colW, y };
    });
  }

  function waveSubtitle(col, nodes) {
    if (col > 0 && nodes.every((n) => n.t.s === "blocked")) return `unlocks as wave ${col} merges`;
    return `${nodes.filter((n) => ACTIVE.has(n.t.s)).length} in progress`;
  }

  function subline(t) {
    if (t.s === "blocked" && t.blockedBy?.length) return `after ${refs(t.blockedBy)}`;
    if (!t.pr) return t.detail || LABEL[t.s];
    return `PR ${t.pr}${t.checks ? ` · ${t.checks[0]}/${t.checks[1]} checks` : ""}`;
  }

  const card = (n, stacked) => `<a data-node data-url="${esc(n.t.key)}" href="${sessionHash(n.t.key)}" class="grid cursor-pointer content-start gap-1 rounded-lg border px-3 py-2 text-left no-underline [font:inherit] text-inherit ${stacked ? "w-full" : "absolute"} ${n.t.s === "blocked" ? "bg-canvas border-dashed" : "bg-surface"} ${n.t.s === "done" ? "border-border-soft" : "border-border"}" style="${stacked ? `height: ${CARD.nodeH}px;` : `left: ${n.x}px; top: ${n.y}px; width: ${CARD.nodeW}px; height: ${CARD.nodeH}px;`}">
    <span class="flex items-center gap-2">${UI.glyph(n.t.s, { pulse: n.t.s === "running", title: LABEL[n.t.s] })}<span class="font-mono text-xs text-meta">${n.t.ref}</span><span class="ml-auto truncate text-2xs text-muted">${n.t.s === "failed" || n.t.s === "attention" ? LABEL[n.t.s] : ""}</span></span>
    <span class="line-clamp-2 overflow-hidden text-sm font-medium leading-[1.35]">${esc(n.t.title)}</span>
    <span class="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-muted">${esc(subline(n.t))}</span>
  </a>`;

  function edgePath(from, to) {
    const x1 = from.x + CARD.nodeW, y1 = from.y + CARD.nodeH / 2, x2 = to.x, y2 = to.y + CARD.nodeH / 2;
    const dx = Math.max(40, (x2 - x1) / 2);
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  }

  function graph(fid) {
    const nodes = layout(fid);
    if (!nodes.length) return `<p class="px-2 py-3 text-sm text-muted">No tickets match this view.</p>`;
    const cols = Array.from({ length: 1 + Math.max(...nodes.map((n) => n.col)) }, (_, c) => c);
    const inCol = (c) => nodes.filter((n) => n.col === c);
    const label = (c) => `<b class="font-medium text-fg-2">Wave ${c + 1}</b> ${waveSubtitle(c, inCol(c))}`;
    if (PHONE.matches) {
      return `<div data-graph><div class="grid gap-4">${cols.map((c) => `<section class="grid gap-2"><h3 class="text-xs text-muted">${label(c)}</h3>${inCol(c).map((n) => card(n, true)).join("")}</section>`).join("")}</div></div>`;
    }
    const byKeyNode = new Map(nodes.map((n) => [n.t.key, n]));
    const edges = nodes.flatMap((to) => (to.t.blockedBy || []).filter((k) => byKeyNode.has(k)).map((k) => ({ from: byKeyNode.get(k), to })));
    const width = MARGIN * 2 + (cols.length - 1) * CARD.colW + CARD.nodeW;
    const height = Math.max(...nodes.map((n) => n.y)) + CARD.nodeH + MARGIN;
    return `<div data-graph><div class="relative h-[70vh] overflow-auto rounded border border-border" data-graph-panel><div class="relative" style="width: ${width}px; height: ${height}px;">
      ${cols.map((c) => `<span class="absolute top-1 w-60 truncate text-xs text-muted" style="left: ${MARGIN + c * CARD.colW}px;">${label(c)}</span>`).join("")}
      <svg width="${width}" height="${height}" aria-hidden="true">${edges.map((e) => `<path class="fill-none stroke-border stroke-[1.5]" data-from="${esc(e.from.t.key)}" data-to="${esc(e.to.t.key)}" d="${edgePath(e.from, e.to)}"></path>`).join("")}</svg>
      ${nodes.map((n) => card(n, false)).join("")}
    </div></div></div>`;
  }

  function traceChain(key) {
    const traced = new Set([key]);
    for (const next of [(k) => byKey(k).blockedBy || [], (k) => CC.unlocks(byKey(k)).map((u) => u.key)]) {
      const queue = [key], seen = new Set([key]);
      while (queue.length) {
        for (const k of next(queue.pop())) {
          if (seen.has(k)) continue;
          seen.add(k);
          traced.add(k);
          queue.push(k);
        }
      }
    }
    return traced;
  }

  function trace(key) {
    const g = main().querySelector("[data-graph]");
    if (!g) return;
    const lit = key ? traceChain(key) : new Set();
    g.querySelectorAll("[data-node]").forEach((el) => {
      const on = lit.has(el.dataset.url), done = byKey(el.dataset.url).s === "done";
      el.classList.toggle("border-s-attention", on);
      el.classList.toggle("border-border", !on && !done);
      el.classList.toggle("border-border-soft", !on && done);
    });
    g.querySelectorAll("path[data-from]").forEach((p) => {
      const on = lit.has(p.dataset.from) && lit.has(p.dataset.to);
      p.setAttribute("class", on ? "fill-none stroke-s-attention stroke-[2.5]" : "fill-none stroke-border stroke-[1.5]");
    });
  }

  function rightbar(f) {
    const tab = st.rbTab === "activity" ? "activity" : "details";
    const tabBtn = (id, label) => `<button type="button" role="tab" id="rb-tab-${id}" data-act="rb-tab" data-v="${id}" class="${PILL_TAB}" aria-selected="${tab === id}" aria-controls="rb-panel-${id}" tabindex="${tab === id ? 0 : -1}">${label}</button>`;
    const sections = sectionsOf(f.id);
    return `<button type="button" popovertarget="rightbar" class="${UI.button().replace("inline-flex ", "")} hidden max-[1179px]:row-start-1 max-[1179px]:inline-flex max-[1179px]:justify-self-end">Panel</button>
      <aside id="rightbar" class="group/rb sticky top-0 m-0 flex h-auto w-auto flex-col gap-4 overflow-visible border-0 border-l border-border-soft bg-surface px-3 py-4 text-inherit max-[1179px]:not-popover-open:hidden max-[1179px]:popover-open:fixed max-[1179px]:popover-open:top-[calc(var(--topbar-h)+var(--spacing-2))] max-[1179px]:popover-open:right-2 max-[1179px]:popover-open:bottom-2 max-[1179px]:popover-open:left-auto max-[1179px]:popover-open:w-[300px] max-[1179px]:popover-open:max-w-[calc(100vw-var(--spacing-4))] max-[1179px]:popover-open:overflow-y-auto max-[1179px]:popover-open:rounded-lg max-[1179px]:popover-open:shadow-overlay" popover aria-label="Details and activity">
        <input type="checkbox" id="rb-collapse" class="sr-only" aria-label="Sidebar collapsed"${st.rbCollapsed ? " checked" : ""}>
        <div class="flex items-center justify-between gap-2"><label for="rb-collapse" class="ml-auto inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-medium text-fg-2 group-has-[#rb-collapse:focus-visible]/rb:shadow-focus max-[1179px]:hidden" title="Collapse or expand the sidebar">${UI.icon("chev", "transition-transform duration-150 min-[1180px]:group-has-[#rb-collapse:checked]/rb:rotate-180")}</label></div>
        <div class="min-[1180px]:group-has-[#rb-collapse:checked]/rb:hidden"><div>
          <div role="tablist" class="${PILL_TABS}" aria-label="Sidebar view">${tabBtn("details", "Details")}${tabBtn("activity", "Activity")}</div>
          <div role="tabpanel" id="rb-panel-details" aria-labelledby="rb-tab-details"${tab === "details" ? "" : " hidden"}><div class="flex flex-col gap-4 pt-3">
            <h2 class="flex items-center gap-2 text-md font-semibold tracking-tight">${esc(f.title)}</h2>
            <dl class="${STACK_PROPS}"><dt>Project</dt><dd>${project(f.project).name}</dd><dt>Tickets</dt><dd>${ticketsOf(f.id).length}</dd><dt>Waves</dt><dd>${wavesOf(f.id)}</dd>${sections.map((s) => `<dt>${s.title}</dt><dd>${s.rows.length}</dd>`).join("")}</dl>
          </div></div>
          <div role="tabpanel" id="rb-panel-activity" aria-labelledby="rb-tab-activity"${tab === "activity" ? "" : " hidden"}><div class="flex flex-col gap-4 pt-3"><div class="flex flex-col gap-3">
            <p class="m-0 text-muted">Nothing in progress</p>
            <section aria-label="Recent"><h2 class="mx-2 mt-0 mb-1 text-xs font-medium text-muted">Recent</h2><ul class="m-0 flex list-none flex-col gap-1 p-0"></ul></section>
            <a href="#/activity">All activity ›</a>
          </div></div></div>
        </div></div>
      </aside>`;
  }

  pages.feature = () => {
    const f = feature(st.fid), ts = ticketsOf(f.id), sections = sectionsOf(f.id), mode = st.ftab;
    if (st.bselFid !== f.id) { st.bsel = new Set(); st.bselFid = f.id; }
    st.lsel = null;
    const launchCount = ts.filter(selectable).length;
    const tab = (href, label, cur) => `<a class="${PILL_TAB}" href="${href}"${cur ? ' aria-current="page"' : ""}>${label}</a>`;
    main().innerHTML = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a>
      <section data-route="${mode === "graph" ? "feature-graph" : "feature"}" class="${HAS_RIGHTBAR}">
        <div class="${RB_MAIN}">
          <div class="flex items-center justify-between gap-2">
            <nav aria-label="feature views" class="${PILL_TABS}">${tab(`#/f/${f.id}/graph`, "Graph", mode === "graph")}${tab(`#/f/${f.id}`, "Board", mode === "board")}</nav>
            <a class="${UI.button()}" href="#/f/${f.id}/launch">Launch${launchCount ? ` · ${launchCount}` : ""}</a>
          </div>
          <header class="mb-[22px] max-w-[1100px]">
            <h1 class="mb-1 text-xl font-semibold tracking-display">${esc(f.title)}</h1>
            <p class="mb-3.5 text-sm text-muted">launched <time>${f.launched}</time> · ${plural(ts.length, "ticket")} in ${plural(wavesOf(f.id), "wave")} · <kbd>V</kbd> switches view</p>
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-fg-2">
              <span class="flex gap-[2px] w-[180px] h-1.5" aria-hidden="true">${sections.map((s) => `<span class="block min-w-[2px] rounded-[2px] bg-[var(--glyph,var(--color-s-queued))]" data-glyph="${s.glyph}" style="flex-grow: ${s.rows.length};"></span>`).join("")}</span>
              ${sections.map((s) => UI.glyph(s.glyph, { label: `${s.rows.length} ${s.stat}` })).join("")}
            </div>
          </header>
          ${mode === "graph" ? graph(f.id) : board(f.id)}
        </div>
        ${rightbar(f)}
      </section>`;
    if (mode === "board") syncSelection();
  };

  function candidatesOf(fid) {
    const ts = ticketsOf(fid).filter((t) => t.s !== "done");
    return { now: ts.filter((t) => t.s === "ready"), unlock: ts.filter(onUnlock), refused: ts.filter((t) => !selectable(t)) };
  }

  const launchLabel = (keys) => {
    const picked = [...keys].map(byKey), arm = picked.filter(onUnlock).length, now = picked.length - arm;
    if (now && arm) return `Launch ${now} now · arm ${arm}`;
    if (now) return `Launch ${now} now`;
    if (arm) return `Arm ${arm}`;
    return "Select tickets to launch";
  };

  const launchSection = (title, hint, word, rows) => rows.length ? `<section class="mb-4">
    <h3 class="${LAUNCH_SECTION_TITLE}">${title} <span class="text-muted">${rows.length}</span> <span class="text-muted">${hint}</span></h3>
    <ul class="${OPTION_LIST}">${rows.map((t) => {
      const when = word === "blocked" ? `after ${refs(t.blockedBy || [])}` : t.repo;
      return `<li class="flex min-h-[38px] items-center gap-2.5 rounded-sm px-2 text-sm hover:bg-surface-2 max-[759px]:min-h-12">
        <label class="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 [&_input]:m-0 [&_input]:size-[15px] [&_input]:accent-accent"><input type="checkbox" data-lpick="${esc(t.key)}"${st.lsel.keys.has(t.key) ? " checked" : ""}>${UI.glyph(word)}<span class="${ROW_REF}">${t.ref}</span><span class="min-w-0 truncate">${esc(t.title)}</span></label>
        <span class="${ROW_META}" title="${esc(when)}">${esc(when)}</span>
      </li>`;
    }).join("")}</ul>
  </section>` : "";

  function launchModal(f) {
    const p = project(f.project), c = candidatesOf(f.id), cancel = `#/f/${f.id}`;
    if (st.lsel?.fid !== f.id) {
      const all = [...c.now, ...c.unlock].map((t) => t.key);
      const picked = location.hash.includes("picked=1") && st.bselFid === f.id && st.bsel.size ? [...st.bsel] : all;
      st.lsel = { fid: f.id, keys: new Set(picked), refusal: "" };
    }
    const empty = !c.now.length && !c.unlock.length && !c.refused.length;
    const foot = `<div class="${LAUNCH_FOOT}"><a class="${UI.button("ghost")}" href="${cancel}">Cancel</a></div>`;
    const ticked = st.lsel.keys.size;
    return `<dialog id="launch-modal" aria-labelledby="launch-dialog-title" class="${DIALOG}">
      <header class="${LAUNCH_HEAD}">
        <span class="inline-flex flex-none items-center gap-1.5 border-r border-border-soft pr-2.5 text-sm text-fg-2">${UI.avatar(p)}${p.name}</span>
        <h2 id="launch-dialog-title" class="${DIALOG_TITLE.replace(" px-[18px] py-3", "")}">Launch ${esc(f.title)}</h2>
        <a href="#/launch" class="${UI.button("ghostSmall")}">Change feature</a>
        <a aria-label="Close" class="${CLOSE}" href="${cancel}">${UI.icon("x")}</a>
      </header>
      ${empty ? `<div class="${DIALOG_BODY}"><p class="text-muted">${esc(f.title)} has no tickets to launch.</p></div>${foot}` : `<form class="flex min-h-0 flex-1 flex-col" data-form="launch">
        <div class="${DIALOG_BODY}">
          ${st.lsel.refusal ? `<p class="${BANNER}" data-glyph="failed" role="alert">${esc(st.lsel.refusal)}</p>` : ""}
          ${launchSection("Ready now", "no blockers, launch in fresh worktrees", "ready", c.now)}
          ${launchSection("On unlock", "armed, each launches the moment its blockers merge", "blocked", c.unlock)}
          ${c.refused.length ? `<details class="${LAUNCH_FLIGHT}"><summary>${c.refused.length} already in flight or refused</summary><ul>${c.refused.map((t) => `<li>${UI.glyph("pending")}<span class="${ROW_REF}">${t.ref}</span><span class="min-w-0 truncate">${esc(t.title)}</span><span class="${ROW_META}">${t.armed ? "already armed" : `already ${LABEL[t.s].toLowerCase()}`}</span></li>`).join("")}</ul></details>` : ""}
        </div>
        <div class="${LAUNCH_FOOT}">
          <div class="${COMPOSER} mb-3">
            <label class="sr-only" for="launch-context">Extra context for every agent</label>
            <textarea id="launch-context" name="context" rows="2" placeholder="Extra context for every agent in this launch (optional)"></textarea>
            <div class="flex flex-none flex-wrap items-center gap-2">
              <span class="${PICKER}"><select name="model" aria-label="Model">${MODELS.map((m) => `<option value="${m}">${m}</option>`).join("")}</select></span><span class="${SEP}"></span>
              <span class="${PICKER}"><select name="effort" aria-label="Effort"><option value="">Default</option>${EFFORTS.map((e) => `<option value="${e}">${e}</option>`).join("")}</select></span><span class="${SEP}"></span>
              <span class="rounded-sm bg-border-soft px-2 py-1 font-mono text-xs text-muted">base origin/main</span>
            </div>
          </div>
          <div class="${LAUNCH_ACTIONS}"><a class="${UI.button("ghost")}" href="${cancel}">Cancel</a><button type="submit" class="${UI.button("primary")}" data-launch-btn${ticked ? "" : " disabled data-disabled"}>${launchLabel(st.lsel.keys)} <kbd>⌘↵</kbd></button></div>
        </div>
      </form>`}
    </dialog>`;
  }

  function picker() {
    st.lsel = null;
    const fs = FEATURES.filter((f) => candidatesOf(f.id).now.length + candidatesOf(f.id).unlock.length > 0);
    return `<dialog open aria-labelledby="launch-dialog-title" class="${DIALOG.replace("shadow-[var(--shadow-overlay)]", "shadow-[var(--shadow-overlay),0_0_0_100vmax_var(--color-scrim)]")}">
      <header class="${LAUNCH_HEAD}"><h2 id="launch-dialog-title" class="${DIALOG_TITLE.replace(" px-[18px] py-3", "")}">Launch a feature</h2><a href="#/" aria-label="Close" class="${CLOSE}">${UI.icon("x")}</a></header>
      <div class="${DIALOG_BODY}">${fs.length ? `<ul class="${OPTION_LIST}" aria-label="features with launchable work">${fs.map((f) => {
        const c = candidatesOf(f.id);
        return `<li><a class="flex min-h-12 items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-sm text-fg hover:bg-surface-2 focus-visible:bg-surface-2" href="#/f/${f.id}/launch">${UI.avatar(project(f.project))}<span class="min-w-0 flex-1 font-medium">${esc(f.title)}</span><span class="text-xs text-fg-2">${c.now.length} ready${c.unlock.length ? ` · ${c.unlock.length} on unlock` : ""}</span>${UI.icon("chev")}</a></li>`;
      }).join("")}</ul>` : `<p class="text-muted">No feature has work to launch.</p>`}</div>
    </dialog>`;
  }

  pages.launch = () => {
    const f = st.launch ? feature(st.launch) : null;
    main().innerHTML = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a><section data-route="launch">${f ? launchModal(f) : picker()}</section>`;
    const modal = main().querySelector("#launch-modal");
    if (!modal) return;
    modal.showModal();
    modal.addEventListener("close", () => { if (st.page === "launch" && main().contains(modal)) APP.go(`#/f/${f.id}`); });
  };

  function renderLaunchBody() {
    const scroll = main().querySelector(`#launch-modal .${DIALOG_BODY.split(" ")[0]}`)?.scrollTop;
    const ctx = main().querySelector("#launch-context")?.value;
    const old = main().querySelector("#launch-modal");
    old.outerHTML = launchModal(feature(st.launch));
    const modal = main().querySelector("#launch-modal");
    modal.showModal();
    modal.addEventListener("close", () => { if (st.page === "launch" && main().contains(modal)) APP.go(`#/f/${st.launch}`); });
    if (ctx) modal.querySelector("#launch-context").value = ctx;
    if (scroll) modal.querySelector(`.${DIALOG_BODY.split(" ")[0]}`).scrollTop = scroll;
  }

  function toggle(key) {
    const c = candidatesOf(st.launch), all = [...c.now, ...c.unlock];
    const keys = st.lsel.keys, t = byKey(key), names = (ts) => ts.map((x) => `${x.ref} ${x.title}`).join(", ");
    st.lsel.refusal = "";
    if (!keys.has(key)) {
      const missing = (t.blockedBy || []).map(byKey).filter((b) => all.includes(b) && !keys.has(b.key));
      if (missing.length) st.lsel.refusal = `${t.ref} is blocked by ${names(missing)} -- tick it first`;
      else keys.add(key);
    } else {
      const dependents = all.filter((d) => keys.has(d.key) && (d.blockedBy || []).includes(key));
      if (dependents.length) st.lsel.refusal = `${names(dependents)} depends on ${t.ref} -- clear it first`;
      else keys.delete(key);
    }
    renderLaunchBody();
  }

  function launch() {
    const picked = [...st.lsel.keys].map(byKey);
    if (!picked.length) return;
    const label = launchLabel(st.lsel.keys);
    const prev = picked.map((t) => ({ t, s: t.s, armed: t.armed, elapsed: t.elapsed, last: t.last, reason: t.reason, verbs: t.verbs, updated: t.updated }));
    picked.forEach((t) => {
      if (t.s === "ready") Object.assign(t, { s: "running", reason: "Agent running", elapsed: 0, last: "Starting in a fresh worktree from origin/main", verbs: ["Kill"], updated: 0 });
      else t.armed = true;
    });
    st.lsel = null;
    st.bsel = new Set();
    main().querySelector("#launch-modal")?.remove();
    APP.go("#/");
    toast(label.replace(/^Launch/, "Launched").replace("arm", "armed").replace(/^Arm/, "Armed"), () => { prev.forEach(({ t, ...o }) => Object.assign(t, o)); APP.render(); });
  }

  const sectionKeys = (el) => [...el.closest("section").querySelectorAll("input[data-select]")].map((b) => b.value);
  const baseAct = pages.onAct;
  pages.onAct = (a, el, e) => {
    if (a === "select-all") { sectionKeys(el).forEach((k) => st.bsel.add(k)); return syncSelection(); }
    if (a === "select-clear") { sectionKeys(el).forEach((k) => st.bsel.delete(k)); return syncSelection(); }
    if (a === "select-reset") { st.bsel.clear(); return syncSelection(); }
    return baseAct && baseAct(a, el, e);
  };

  let anchor = null;
  document.addEventListener("click", (e) => {
    const box = e.target.closest?.("#board input[data-select]");
    if (!box || st.page !== "feature") return;
    const order = [...main().querySelectorAll("#board input[data-select]")].map((b) => b.value);
    if (e.shiftKey && anchor && order.includes(anchor)) {
      const [a, b] = [order.indexOf(anchor), order.indexOf(box.value)].sort((x, y) => x - y);
      order.slice(a, b + 1).forEach((k) => st.bsel.add(k));
    } else if (box.checked) st.bsel.add(box.value);
    else st.bsel.delete(box.value);
    anchor = box.value;
    syncSelection();
  });

  const baseChange = pages.onChange;
  pages.onChange = (e) => {
    if (e.target.matches("[data-lpick]")) return toggle(e.target.dataset.lpick);
    return baseChange && baseChange(e);
  };

  const baseSubmit = pages.onSubmit;
  pages.onSubmit = (e) => {
    if (e.target.dataset.form === "launch") { launch(); return true; }
    return baseSubmit && baseSubmit(e);
  };

  const nodeOf = (el) => el?.closest?.("[data-graph] [data-node]");
  document.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse" && nodeOf(e.target)) trace(nodeOf(e.target).dataset.url); });
  document.addEventListener("pointerout", (e) => { if (nodeOf(e.target) && !nodeOf(e.relatedTarget)) trace(null); });
  document.addEventListener("focusin", (e) => { const n = nodeOf(e.target); if (n?.matches(":focus-visible")) trace(n.dataset.url); });
  document.addEventListener("focusout", (e) => { if (nodeOf(e.target)) trace(null); });
  document.addEventListener("keydown", (e) => {
    const form = main().querySelector('#launch-modal [data-form="launch"]');
    if (form && (e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); return form.requestSubmit(); }
    const n = nodeOf(e.target);
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!n || !dir) return;
    e.preventDefault();
    e.stopPropagation();
    const nodes = layout(st.fid), at = nodes.find((x) => x.t.key === n.dataset.url);
    const pool = dir[0] === 0 ? nodes.filter((x) => x.col === at.col && x !== at && Math.sign(x.y - at.y) === dir[1]) : nodes.filter((x) => Math.sign(x.col - at.col) === dir[0]);
    const nearest = pool.sort((a, b) => Math.abs(a.y - at.y) - Math.abs(b.y - at.y) || Math.abs(a.col - at.col) - Math.abs(b.col - at.col))[0];
    if (nearest) main().querySelector(`[data-node][data-url="${CSS.escape(nearest.t.key)}"]`)?.focus();
  }, true);
  PHONE.addEventListener("change", () => { if (st.page === "feature" && st.ftab === "graph") APP.renderMain(); });
})();
