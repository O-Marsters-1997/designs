(() => {
  const { TICKETS, PROJECTS, FEATURES, ACTIVITY, LABEL, byKey, feature, projectOf, ago, toast } = CC;
  const { st, pages, sessionHash } = APP;
  const { esc, DIALOG, DIALOG_TITLE, DIALOG_BODY, LAUNCH_ACTIONS } = APP.sessionKit;
  const main = () => APP.main;

  const BACK = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a>`;
  const PURPOSE = "mb-5 text-sm text-muted";
  const COUNT = "font-medium text-muted";
  const SELECT = "min-h-[30px] rounded-sm border border-border bg-surface px-2 text-xs";
  const PILL_TABS = "inline-flex self-end gap-0.5 mb-4 p-0.5 border border-border rounded-full bg-surface-2 max-[759px]:max-w-full max-[759px]:overflow-x-auto";
  const PILL_TAB = "inline-flex items-center gap-1 min-h-7 px-3 border-0 rounded-full bg-transparent text-fg-2 font-medium font-[inherit] no-underline cursor-pointer focus-visible:shadow-focus aria-[current=page]:bg-surface aria-[current=page]:text-fg aria-[current=page]:shadow-[0_0_0_1px_var(--color-border),0_1px_0_var(--color-shadow-hairline)] aria-selected:bg-surface aria-selected:text-fg aria-selected:shadow-[0_0_0_1px_var(--color-border),0_1px_0_var(--color-shadow-hairline)] max-[759px]:h-auto max-[759px]:min-h-(--hit-min) max-[759px]:whitespace-nowrap";
  const SCOPE_TABS = `${PILL_TABS} max-w-full overflow-x-auto [scrollbar-width:none]`;
  const CHIP = "inline-flex items-center gap-[5px] rounded-full border bg-surface font-medium whitespace-nowrap border-border text-fg-2 h-[22px] px-2 text-xs max-w-64 no-underline transition-[background,border-color] duration-(--motion-fast) ease-out hover:bg-surface-2 hover:no-underline aria-[current=true]:border-accent-line aria-[current=true]:bg-accent-soft aria-[current=true]:text-fg [&_svg]:size-3 [&_svg]:stroke-2";
  const CHIP_COMPACT = "inline-flex items-center gap-[5px] rounded-full border bg-surface font-medium whitespace-nowrap border-border text-fg-2 h-[18px] px-1.5 font-mono text-[11px] shrink-0";
  const STEP = "rounded-sm px-1.5 py-0.5 text-muted no-underline hover:text-fg";
  const STEP_OFF = "px-1.5 py-0.5 text-muted opacity-40";
  const PRIMARY_SMALL = `${UI.button("primary").replace("h-7 px-2.5 ", "").replace("text-sm ", "")} h-6 px-2 text-xs`;
  const GHOST_LINK = `${UI.button("ghostSmall")} w-full`;
  const CARD_LINE = "m-0 line-clamp-2 text-xs leading-[1.45] text-muted";
  const MEM_MAX_GB = 32;

  const plural = (n, one, many) => (n === 1 ? one : many);
  const segbar = (segs) => `<span class="flex gap-[2px] w-[180px] h-1.5" aria-hidden="true">${segs.map((s) => `<span class="block min-w-[2px] rounded-[2px] bg-[var(--glyph,var(--color-s-queued))]" data-glyph="${s.word}"${s.title ? ` title="${s.title}, ${s.count}"` : ""} style="flex-grow: ${s.count};"></span>`).join("")}</span>`;
  const glyphText = (word, text, pulse = false) => UI.glyph(word, { pulse, label: text });
  const clock = (ms) => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

  const RANGES = [["", "Any time"], ["today", "Today"], ["7d", "Last 7 days"], ["30d", "Last 30 days"]];
  const OUTCOMES = [["", "All", "pending"], ["done", "Done", "done"], ["failed", "Failed", "failed"], ["withdrawn", "Withdrawn", "pending"]];
  const PRESETS = { "1h": [60, 60], "6h": [72, 300], "24h": [96, 900], "7d": [84, 7200] };
  const ORDER = Object.keys(PRESETS);
  const PAGE_SIZE = 25;
  const act = { q: "", verb: "", project: "", feature: "", range: "", outcome: "", page: 1, mem: "24h", at: null };

  const filtered = () => !!(act.q.trim() || act.outcome || act.verb || act.project || act.feature || act.range);
  const startOfToday = () => new Date().setHours(0, 0, 0, 0);
  const activityRows = () => ACTIVITY.map((a) => ({ ...a, t: byKey(a.key), queued: Date.now() - a.at * 60000, glyph: a.outcome === "withdrawn" ? "pending" : a.outcome }));

  function inScope(r) {
    const since = { today: startOfToday(), "7d": Date.now() - 7 * 864e5, "30d": Date.now() - 30 * 864e5 }[act.range] || 0;
    if (r.queued < since || (act.verb && r.verb !== act.verb)) return false;
    if ((act.project && projectOf(r.t).id !== act.project) || (act.feature && r.t.feature !== act.feature)) return false;
    const q = act.q.trim().toLowerCase();
    return !q || [r.t.repo + r.t.ref, r.t.title, r.t.feature, r.detail].some((f) => f.toLowerCase().includes(q));
  }

  function emptyText(total) {
    if (!total && !filtered()) return "No actions in the last 30 days.";
    let s = `No ${act.outcome ? `${act.outcome} ` : ""}actions`;
    if (act.verb) s += ` of ${act.verb}`;
    if (act.project) s += ` in ${act.project}`;
    if (act.feature) s += ` on ${act.feature}`;
    if (act.q.trim()) s += ` match '${act.q.trim()}'`;
    return `${s}${{ today: " today", "7d": " in the last 7 days", "30d": " in the last 30 days" }[act.range] || ""}.`;
  }

  function dayLabel(ms) {
    const key = new Date(ms).toDateString();
    if (key === new Date().toDateString()) return "Today";
    if (key === new Date(Date.now() - 864e5).toDateString()) return "Yesterday";
    return new Date(ms).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
  }

  function row(r) {
    const ref = `${r.t.repo}${r.t.ref}`;
    return `<details id="act-${r.id}" class="border-b border-border-soft" data-row><summary class="grid min-h-[46px] cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0 px-2 py-1 hover:bg-surface-2 md:grid-cols-[3.5rem_auto_9rem_9rem_minmax(0,1fr)_9rem_5rem_4rem] md:gap-y-1"><time class="hidden text-xs text-muted md:block" datetime="${new Date(r.queued).toISOString()}">${clock(r.queued)}</time><span class="glyph" data-glyph="${r.glyph}" title="${r.outcome}"></span><span class="min-w-0 truncate font-medium md:col-auto">${r.verb}${r.auto ? ` <span class="flag">auto</span>` : ""} <span class="font-mono text-xs text-muted md:hidden">${ref}</span></span><span class="hidden truncate font-mono text-xs text-muted md:block">${ref}</span><span class="col-span-3 col-start-1 row-start-2 min-w-0 truncate text-sm md:col-span-1 md:col-start-auto md:row-start-auto">${esc(r.t.title)}${r.detail ? ` <span class="${r.outcome === "failed" ? "text-[var(--color-s-failed)]" : "text-muted"}">${esc(r.detail)}</span>` : ""}</span><span class="hidden truncate text-xs text-muted md:block">${r.t.feature}</span><span class="col-start-3 row-start-1 text-right text-xs md:col-start-auto md:row-start-auto">${r.outcome}</span><span class="hidden text-right text-xs text-muted md:block">${r.dur}</span></summary><div class="px-2 pb-3 pl-10 text-sm"><ol class="m-0 list-none p-0">${r.trail.map(([off, phase, out]) => `<li class="flex gap-3"><span class="w-12 text-right font-mono text-xs text-muted">${off}</span><span>${phase}${out ? ` · ${out}` : ""}</span></li>`).join("")}</ol>${r.peak ? `<p class="mt-1 text-xs ${r.peak[1] ? "text-[var(--color-s-failed)]" : "text-muted"}">Peak memory ${r.peak[0].toFixed(1)} GB</p>` : ""}<a class="mt-2 inline-block" href="${sessionHash(r.key)}">Open session ›</a></div></details>`;
  }

  function results() {
    const all = activityRows();
    const scoped = all.filter(inScope);
    const shown = scoped.filter((r) => !act.outcome || r.outcome === act.outcome);
    const pagesN = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
    act.page = Math.min(act.page, pagesN);
    const days = [];
    for (const r of shown.slice((act.page - 1) * PAGE_SIZE, act.page * PAGE_SIZE)) {
      const label = dayLabel(r.queued);
      if (days.at(-1)?.label !== label) days.push({ label, key: new Date(r.queued).toISOString().slice(0, 10), rows: [] });
      days.at(-1).rows.push(r);
    }
    const tabs = OUTCOMES.map(([v, label]) => `<label class="${PILL_TAB}"${act.outcome === v ? ' aria-current="page"' : ""}><input class="sr-only" type="radio" name="outcome" value="${v}"${act.outcome === v ? " checked" : ""}>${label} <span class="${COUNT}">${v ? scoped.filter((r) => r.outcome === v).length : scoped.length}</span></label>`).join("");
    const pager = (label, enabled, dir) => (enabled
      ? `<a class="${UI.button("small")}" href="#/activity" data-act="act-page" data-dir="${dir}">${label}</a>`
      : `<span class="${UI.button("small")} cursor-not-allowed opacity-50" aria-disabled="true">${label}</span>`);
    const day = (d) => {
      const ts = OUTCOMES.slice(1).map(([v, label, glyph]) => ({ label, glyph, count: d.rows.filter((r) => r.outcome === v).length })).filter((t) => t.count);
      return `<section id="day-${d.key}" aria-labelledby="day-h-${d.key}"><h2 id="day-h-${d.key}" class="flex h-[34px] items-center gap-3 border-b border-border-soft px-2 text-sm font-medium text-fg-2">${d.label}${segbar(ts.map((t) => ({ word: t.glyph, count: t.count })))}<span class="ml-auto flex gap-3 text-xs font-normal">${ts.map((t) => glyphText(t.glyph, `${t.count} ${t.label}`)).join("")}</span></h2>${d.rows.map(row).join("")}</section>`;
    };
    const first = Math.min((act.page - 1) * PAGE_SIZE + 1, shown.length), last = Math.min(act.page * PAGE_SIZE, shown.length);
    return `<div id="activity-results"><div role="radiogroup" aria-label="Outcome" class="${PILL_TABS} mt-3 mb-3 self-start">${tabs}</div>${days.length ? "" : `<p class="text-muted" role="status">${esc(emptyText(all.length))}${filtered() ? ` <a href="#/activity" data-act="act-clear">Clear filters</a>` : ""}</p>`}${days.map(day).join("")}${shown.length ? `<nav class="mt-3 flex items-center gap-3 text-sm" aria-label="pages">${pager("‹ Newer", act.page > 1, -1)}<span class="text-muted">${first}–${last} of ${shown.length} · page ${act.page} of ${pagesN}</span>${pager("Older ›", act.page < pagesN, 1)}</nav>` : ""}</div>`;
  }

  function memBars() {
    const [n, step] = PRESETS[act.mem], ms = step * 1000;
    const end = Math.floor(Date.now() / ms) * ms;
    return Array.from({ length: n }, (_, i) => {
      const start = end - (n - 1 - i) * ms, k = start / ms;
      const gb = Math.max(0, 6 + 3.4 * Math.sin(k / 9) + 2.2 * Math.sin(k / 3.3) + (k % 41 === 0 ? 20 : 0));
      return { start, stop: start + ms, gb };
    });
  }
  const spanLabel = (b) => `${new Date(b.start).toLocaleDateString("en-GB", { weekday: "short" })} ${clock(b.start)}–${clock(b.stop)}`;
  const memPct = (gb) => Math.min(100, Math.round((gb / MEM_MAX_GB) * 100));
  const memLink = (label, sym, data) => (data === null ? `<span class="${STEP_OFF}" aria-disabled="true" aria-label="${label}">${sym}</span>` : `<a class="${STEP}" href="#/activity" aria-label="${label}" ${data}>${sym}</a>`);
  const tickEvery = { "1h": [15, 1], "6h": [60, 1], "24h": [60, 3], "7d": [1440, 24] };

  function memory() {
    const bars = memBars(), cur = act.at === null ? bars.length - 1 : Math.min(Math.max(act.at, 0), bars.length - 1);
    const sel = bars[cur];
    const runs = TICKETS.filter((t) => t.s === "running").map((t, i) => ({ t, gopls: 0.5 + (i % 3) * 0.2, agent: 0.3 + (i % 2) * 0.1 }));
    const runGb = runs.reduce((s, r) => s + r.gopls + r.agent, 0);
    const zi = ORDER.indexOf(act.mem);
    const [mins, hours] = tickEvery[act.mem];
    const ticks = bars.map((b, i) => [b, i]).filter(([b]) => {
      const d = new Date(b.start);
      return mins < 60 ? d.getMinutes() % mins === 0 : d.getMinutes() === 0 && d.getHours() % hours === 0;
    });
    const tickText = (b) => (act.mem === "7d" ? new Date(b.start).toLocaleDateString("en-GB", { weekday: "short" }) : clock(b.start));
    const bar = (b, i) => {
      const title = `${spanLabel(b)}, ${b.gb ? `${b.gb.toFixed(1)} GB` : "no samples"}`;
      return `<a class="group flex h-full min-w-0 flex-1 flex-col justify-end" draggable="false" href="#/activity" data-act="mem-bar" data-bar="${i}" title="${title}" aria-label="${title}"${i === cur ? ' aria-current="true"' : ""}><span class="block rounded-t-[1px] group-aria-[current]:bg-fg ${memPct(b.gb) >= 90 ? "bg-[var(--color-s-failed)]" : "bg-surface-3 group-hover:bg-muted"}" style="height: ${memPct(b.gb)}%;"></span></a>`;
    };
    const proc = (args, gb) => `<li class="flex items-baseline gap-2"><code class="min-w-0 flex-1 truncate font-mono text-xs">${args}</code><span class="font-mono text-xs tabular-nums text-fg-2">${gb.toFixed(1)} GB</span></li>`;
    const breakdown = runs.length ? `<details class="mt-2 text-sm"><summary class="cursor-pointer text-muted hover:text-fg">Breakdown</summary><ul class="m-0 mt-2 list-none space-y-1 p-0">${runs.map((r, i) => `<li><details><summary class="flex cursor-pointer items-baseline gap-2"><span class="font-mono text-xs text-fg-2">${r.t.repo}${r.t.ref}</span><span class="min-w-0 flex-1 truncate">${esc(r.t.title)}</span><span class="font-mono text-xs tabular-nums">${(r.gopls + r.agent).toFixed(1)} GB</span></summary><ul class="m-0 list-none py-1 pl-4">${proc("gopls serve", r.gopls)}${proc(`claude --print T${i + 1}`, r.agent)}</ul></details></li>`).join("")}<li class="flex items-baseline gap-2"><span class="min-w-0 flex-1">Everything else on the machine</span><span class="font-mono text-xs tabular-nums">${Math.max(0, sel.gb - runGb).toFixed(1)} GB</span></li></ul></details>` : "";
    return `<section id="mem" class="mb-4" aria-labelledby="mem-h"><div class="flex items-center gap-3"><h2 id="mem-h" class="m-0 text-sm font-medium text-fg">Memory</h2><nav class="ml-auto flex items-center gap-0.5 font-mono text-xs" aria-label="Zoom and step">${memLink("Previous bucket", "‹", cur > 0 ? `data-act="mem-bar" data-bar="${cur - 1}"` : null)}${memLink("Next bucket", "›", cur < bars.length - 1 ? `data-act="mem-bar" data-bar="${cur + 1}"` : null)}${memLink("Zoom out", "−", zi < ORDER.length - 1 ? `data-act="mem-range" data-range="${ORDER[zi + 1]}"` : null)}${memLink("Zoom in", "+", zi > 0 ? `data-act="mem-range" data-range="${ORDER[zi - 1]}"` : null)}</nav><nav class="flex items-center gap-0.5 font-mono text-xs" aria-label="Time range">${ORDER.map((r) => `<a class="rounded-sm px-1.5 py-0.5 no-underline ${r === act.mem ? "bg-surface-3 font-medium text-fg" : "text-muted hover:text-fg"}" href="#/activity" data-act="mem-range" data-range="${r}"${r === act.mem ? ' aria-current="true"' : ""}>${r}</a>`).join("")}</nav></div><div class="relative mt-3 flex h-24 items-end gap-px" role="group" aria-label="Peak memory over time"><span class="pointer-events-none absolute inset-x-0 border-t border-dashed border-border" style="bottom: 90%;"></span>${bars.map(bar).join("")}</div><div class="relative h-5 border-t border-border-soft font-mono text-[11px] text-muted" aria-hidden="true">${ticks.map(([b, i]) => `<span class="absolute top-0 h-full border-l border-border pl-1 pt-1 leading-none whitespace-nowrap" style="left: ${((i / bars.length) * 100).toFixed(2)}%;">${tickText(b)}</span>`).join("")}</div><p class="m-0 mt-3 text-sm text-fg" aria-live="polite"><span class="mr-2 whitespace-nowrap font-mono text-xs text-fg-2">${spanLabel(sel)}</span><span class="mr-2 whitespace-nowrap font-mono text-xs tabular-nums ${memPct(sel.gb) >= 90 ? "text-[var(--color-s-failed)]" : "text-fg-2"}">${sel.gb.toFixed(1)} GB</span>${runs.length ? `Mostly <code class="font-mono text-[0.9em]">gopls</code> across ${runs.length} run${runs.length === 1 ? "" : "s"}.` : "No agents running."}</p>${breakdown}</section>`;
  }

  pages.activity = () => {
    const verbs = [...new Set(ACTIVITY.map((a) => a.verb))].sort();
    const opts = (list, cur) => list.map(([v, l]) => `<option value="${v}"${v === cur ? " selected" : ""}>${l}</option>`).join("");
    main().innerHTML = `${BACK}<h1>Activity</h1><p class="${PURPOSE}">What was asked of command centre and how it ended, over the last 30 days.</p>${memory()}<form id="activity-filters" role="search"><div class="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-border-soft bg-surface py-2"><input id="activity-q" class="min-h-[30px] min-w-0 flex-1 rounded-sm border border-border px-2 text-sm" type="search" name="q" value="${esc(act.q)}" placeholder="Search ref, title, feature, detail  /" aria-label="Search activity" data-key="/" autocomplete="off"><select name="verb" aria-label="Action" class="${SELECT}">${opts([["", "All actions"], ...verbs.map((v) => [v, v])], act.verb)}</select><select name="project" aria-label="Project" class="${SELECT}">${opts([["", "All projects"], ...PROJECTS.map((p) => [p.id, p.name])], act.project)}</select><select name="feature" aria-label="Feature" class="${SELECT}">${opts([["", "All features"], ...FEATURES.map((f) => [f.id, f.id])], act.feature)}</select><select name="range" aria-label="Time" class="${SELECT}">${opts(RANGES, act.range)}</select></div>${results()}</form>`;
  };

  const refreshResults = () => { main().querySelector("#activity-results").outerHTML = results(); };

  const COLUMNS = [
    ["blocked", "blocked", "Blocked", "Nothing waiting on a blocker"],
    ["ready", "ready", "Ready", "Nothing ready to launch"],
    ["working", "running", "Agent working", "No agents running"],
    ["pr", "checking", "PR / CI", "No PRs in checks"],
    ["review", "attention", "Review me", "Nothing waiting on you"],
    ["merged", "done", "Merged", "Nothing merged yet"],
  ];
  const STAGE = { blocked: "blocked", ready: "ready", running: "working", pending: "working", checking: "pr", attention: "review", done: "merged" };
  const BLOCKED_CAP = 4, MERGED_CAP = 10, REVIEW_PRESSURE = 3;
  const fac = { project: "", feature: "", repo: "", by: "", closed: new Set(), blockedAll: false, armed: new Set(), ask: null };

  const stageOf = (t) => STAGE[t.s] || (t.pr ? "pr" : "working");
  const flaggedOf = (t) => t.s === "failed" || t.s === "attention";
  const launchable = (t) => t.s === "ready" || t.s === "blocked";
  const inFactory = (t) => (!fac.project || projectOf(t).id === fac.project) && (!fac.feature || t.feature === fac.feature) && (!fac.repo || t.repo === fac.repo);
  const liveTickets = () => TICKETS.filter((t) => !feature(t.feature).settled);

  function subline(t) {
    if (t.s === "running") return "";
    if (flaggedOf(t)) return `<p class="${CARD_LINE}"><b class="font-medium text-fg">${esc(t.reason)}.</b> ${esc(t.detail || "")}</p>`;
    if (t.blockedBy?.length) return `<p class="${CARD_LINE}">After <span class="font-mono">${t.blockedBy.map((k) => byKey(k).ref).join(", ")}</span></p>`;
    if (t.pr) return `<p class="${CARD_LINE}"><span class="font-mono">PR ${t.pr}</span>${t.checks ? ` · ${t.checks[0]}/${t.checks[1]} checks` : ""}</p>`;
    if (fac.armed.has(t.key)) return `<p class="${CARD_LINE}">waiting for a slot</p>`;
    const d = t.s === "pending" ? t.last : t.detail;
    return d ? `<p class="${CARD_LINE}">${esc(d)}</p>` : "";
  }

  function card(t) {
    const flagged = flaggedOf(t), alive = t.s === "running", armed = fac.armed.has(t.key);
    const buttons = (t.verbs || []).filter((v) => v !== "Open PR" && v !== "Open log").map((v) => `<button type="button" class="${UI.button("small")}" data-act="fac-verb" data-name="${v}" data-ticket="${t.key}">${v.toLowerCase()}</button>`);
    if (armed) buttons.push(`<button type="button" class="${UI.button("small")}" data-act="fac-disarm" data-ticket="${t.key}">disarm</button>`);
    else if (launchable(t)) buttons.push(`<button type="button" class="${PRIMARY_SMALL}" data-act="fac-launch" data-ticket="${t.key}">${t.s === "blocked" ? "Arm" : "Launch"}</button>`);
    const calm = !flagged && !(launchable(t) && !armed);
    return `<article class="group/card grid gap-1.5 rounded-lg border border-border-soft bg-surface p-2.5 transition-[border-color] duration-(--motion-fast) ease-out [view-transition-class:factory-card] hover:border-border-strong data-blocked:border-dashed data-blocked:border-border data-blocked:bg-transparent data-[flagged=attention]:border-accent-line data-[flagged=attention]:bg-accent-soft data-[flagged=failed]:border-[color-mix(in_oklab,var(--color-s-failed)_35%,var(--color-surface))] data-[flagged=failed]:bg-s-failed-soft"${flagged ? ` data-flagged="${t.s}"` : ""}${t.s === "blocked" ? ' data-blocked=""' : ""}${calm ? ' data-calm=""' : ""}><a class="grid gap-1 text-inherit no-underline" href="${sessionHash(t.key)}"><span class="flex items-center gap-1.5">${UI.glyph(t.s, { pulse: alive, title: LABEL[t.s] })}<span class="font-mono text-xs text-meta">${t.ref}</span><span class="ml-auto font-mono text-xs text-meta" title="Time in this stage"><time>${ago(t.updated)}</time></span></span><b class="line-clamp-2 text-sm leading-[1.35] font-medium">${esc(t.title || "Untitled")}</b></a><span class="flex min-w-0 items-center gap-1.5 text-xs text-muted">${UI.avatar(projectOf(t))}<span class="truncate">${esc(feature(t.feature).title)} ·${t.repo}</span></span>${alive ? `<p class="m-0 flex items-center gap-1.5 overflow-hidden text-xs leading-[1.45] text-muted"><span class="${CHIP_COMPACT}">turn ${t.turns}</span>${t.last ? `<span class="truncate font-mono text-[11px] text-fg-2" title="${esc(t.last)}">${esc(t.last)}</span>` : ""}</p>` : ""}${subline(t)}${t.pr ? `<span class="flex items-center gap-2"><a class="ml-auto text-xs text-muted" href="#/factory" data-act="fac-pr" data-ticket="${t.key}">PR ${t.pr}</a></span>` : ""}${buttons.length ? `<div class="flex flex-wrap items-center gap-1.5 fine-desktop:[&_:is(button,a)]:min-h-0 fine-desktop:group-data-calm/card:[&_:is(button,a)]:opacity-0 fine-desktop:group-data-calm/card:[&_:is(button,a)]:transition-opacity fine-desktop:group-data-calm/card:group-hover/card:[&_:is(button,a)]:opacity-100 fine-desktop:group-data-calm/card:group-focus-within/card:[&_:is(button,a)]:opacity-100 [&_:is(button,a)]:min-h-9 [&_form]:contents">${buttons.join("")}</div>` : ""}</article>`;
  }

  function column([stage, glyph, title, empty], ts) {
    let cards = ts.filter((t) => stageOf(t) === stage);
    const total = cards.length;
    let foot = "";
    if (stage === "merged") {
      cards.sort((a, b) => a.updated - b.updated);
      if (total > MERGED_CAP) { cards = cards.slice(0, MERGED_CAP); foot = `<a class="${GHOST_LINK}" href="#/tickets">See all ${total} merged</a>`; }
    } else if (stage === "blocked") {
      if (fac.blockedAll && total > BLOCKED_CAP) foot = `<a class="${GHOST_LINK}" href="#/factory" data-act="fac-blocked" data-all="0">Show fewer</a>`;
      else if (total > BLOCKED_CAP) { foot = `<a class="${GHOST_LINK}" href="#/factory" data-act="fac-blocked" data-all="1">Show ${total - BLOCKED_CAP} more</a>`; cards = cards.slice(0, BLOCKED_CAP); }
    } else {
      cards.sort((a, b) => flaggedOf(b) - flaggedOf(a) || b.updated - a.updated);
    }
    const review = stage === "review";
    const oldest = review && total ? `<span class="ml-auto font-mono text-xs font-normal text-meta" title="Longest time in Review me">oldest <time>${ago(Math.max(...cards.map((t) => t.updated)))}</time></span>` : "";
    return `<section class="group/col flex min-w-0 flex-col gap-2 rounded-lg bg-canvas p-1.5" data-stage="${stage}"${review && total >= REVIEW_PRESSURE ? ' data-pressure=""' : ""} aria-label="${title}, ${total}"><h3 class="flex h-[30px] items-center gap-2 px-1 text-sm font-medium text-fg-2 group-data-pressure/col:rounded-sm group-data-pressure/col:bg-accent-soft group-data-pressure/col:text-accent">${UI.glyph(glyph)}${title} <span class="${COUNT}">${total}</span>${oldest}</h3>${cards.length ? cards.map(card).join("") : `<p class="m-0 rounded-lg border border-dashed border-border-soft px-2 py-3 text-center text-xs text-meta">${empty}</p>`}${foot}</section>`;
  }

  const LANE_KEY = { project: (t) => projectOf(t).id, feature: (t) => t.feature, repo: (t) => t.repo };
  const lanesOf = (ts) => (fac.by ? [...new Set(ts.map(LANE_KEY[fac.by]))].map((key) => ({ key, ts: ts.filter((t) => LANE_KEY[fac.by](t) === key) })) : [{ key: "", ts }]);

  function lane(l) {
    const open = !fac.closed.has(l.key);
    const grid = `<div class="grid grid-cols-[minmax(0,1fr)] gap-2 min-[761px]:auto-cols-[minmax(172px,1fr)] min-[761px]:grid-flow-col min-[761px]:grid-cols-none min-[761px]:items-start min-[761px]:overflow-x-auto min-[761px]:pb-2 min-[761px]:[scrollbar-color:var(--color-border-strong)_transparent] min-[761px]:[scrollbar-width:thin]">${COLUMNS.map((c) => column(c, l.ts)).join("")}</div>`;
    if (!l.key) return `<div class="[&+&]:mt-3">${grid}</div>`;
    const t0 = l.ts[0];
    const name = { project: () => projectOf(t0).name, feature: () => feature(l.key).title, repo: () => l.key }[fac.by]();
    const working = l.ts.filter((t) => t.s === "running").length, needs = l.ts.filter((t) => t.s === "failed").length;
    const segs = COLUMNS.map(([stage, glyph, title]) => ({ word: glyph, title, count: l.ts.filter((t) => stageOf(t) === stage).length })).filter((s) => s.count);
    return `<div class="[&+&]:mt-3"><a class="mb-2 flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 rounded-lg px-2 py-1 text-sm text-fg-2 no-underline hover:bg-surface-2 hover:no-underline [&_svg]:size-3.5 [&_svg]:stroke-2 [&_svg]:transition-transform [&_svg]:duration-(--motion-fast) [&_svg]:ease-out aria-expanded:[&_svg]:rotate-90" href="#/factory" data-act="fac-lane" data-lane="${esc(l.key)}" aria-expanded="${open}">${UI.icon("chev")}${fac.by === "repo" ? "" : UI.avatar(projectOf(t0))}<b class="truncate font-medium text-fg">${esc(name)}</b><span class="${COUNT}">${l.ts.length}</span>${working ? glyphText("running", `${working} working`, true) : ""}${needs ? glyphText("failed", `${needs} ${plural(needs, "needs", "need")} you`) : ""}<span class="ml-auto">${segbar(segs)}</span></a>${open ? grid : ""}</div>`;
  }

  const tab = (label, count, current, data, mark = "") => `<a class="${PILL_TAB}" href="#/factory" data-act="fac-set" ${data}${current ? ' aria-current="page"' : ""}>${mark}${label}${count ? ` <span class="${COUNT}">${count}</span>` : ""}</a>`;
  const chip = (label, count, current, data) => `<a class="${CHIP}" href="#/factory" data-act="fac-set" ${data}${current ? ' aria-current="true" title="Remove this filter"' : ""}><span class="truncate">${esc(label)}</span>${current ? UI.icon("x") : `<span class="text-meta">${count}</span>`}</a>`;

  function scopeBar(live) {
    const inProject = live.filter((t) => !fac.project || projectOf(t).id === fac.project);
    const feats = [...new Set(inProject.filter((t) => !fac.repo || t.repo === fac.repo).map((t) => t.feature))];
    const repos = [...new Set(inProject.filter((t) => !fac.feature || t.feature === fac.feature).map((t) => t.repo))];
    const showF = feats.length > 1 || fac.feature, showR = repos.length > 1 || fac.repo;
    const chips = showF || showR ? `<div class="mt-3 flex flex-wrap items-center gap-1.5">${showF ? `<span class="mr-1 text-xs font-medium text-muted">Feature</span>${feats.map((f) => chip(f, inProject.filter((t) => t.feature === f).length, fac.feature === f, `data-k="feature" data-v="${fac.feature === f ? "" : f}"`)).join("")}` : ""}${showR ? `<span class="mx-1 ml-3 text-xs font-medium text-muted">Repo</span>${repos.map((r) => chip(r, inProject.filter((t) => t.repo === r).length, fac.repo === r, `data-k="repo" data-v="${fac.repo === r ? "" : r}"`)).join("")}` : ""}${fac.feature || fac.repo ? `<a class="${UI.button("ghostSmall")} ml-1" href="#/factory" data-act="fac-clear">Clear</a>` : ""}</div>` : "";
    return `<nav class="mb-4" aria-label="Factory scope"><div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><div aria-label="Project" class="${SCOPE_TABS}">${tab("All projects", live.length, !fac.project, 'data-k="project" data-v=""')}${PROJECTS.map((p) => tab(p.name, live.filter((t) => projectOf(t).id === p.id).length, fac.project === p.id, `data-k="project" data-v="${p.id}"`, UI.avatar(p))).join("")}</div><div class="flex items-center gap-2"><span class="text-xs font-medium text-muted">Group by</span><div aria-label="Group by" class="${SCOPE_TABS}">${[["", "None"], ["project", "Project"], ["feature", "Feature"], ["repo", "Repo"]].map(([v, l]) => tab(l, 0, fac.by === v, `data-k="by" data-v="${v}"`)).join("")}</div></div></div>${chips}</nav>`;
  }

  pages.factory = () => {
    const live = liveTickets(), ts = live.filter(inFactory);
    const n = (pred) => ts.filter(pred).length;
    const working = n((t) => t.s === "running"), needs = n((t) => t.s === "failed");
    const ask = fac.ask;
    main().innerHTML = `${BACK}<section data-route="factory" class="factory"><header class="mb-5"><h1>Factory</h1><p class="${PURPOSE} flex flex-wrap gap-x-4 gap-y-1">${glyphText("running", `${working} ${plural(working, "agent", "agents")} working`, working > 0)}${needs ? glyphText("failed", `${needs} ${plural(needs, "needs", "need")} you`) : ""}${glyphText("attention", `${n((t) => t.s === "attention")} to review`)}${glyphText("done", `${n((t) => t.s === "done")} merged`)}</p></header>${scopeBar(live)}${fac.by ? `<p class="mb-2 flex items-center justify-end gap-1"><a class="${UI.button("ghostSmall")}" href="#/factory" data-act="fac-all" data-open="1">Expand all</a><a class="${UI.button("ghostSmall")}" href="#/factory" data-act="fac-all" data-open="0">Collapse all</a></p>` : ""}${lanesOf(ts).map(lane).join("")}<dialog id="fac-confirm" class="${DIALOG}" aria-labelledby="fac-confirm-t"><h2 id="fac-confirm-t" class="${DIALOG_TITLE}">Confirm ${ask ? ask.verb.toLowerCase() : ""}</h2><div class="${DIALOG_BODY}"><p>${ask ? `${ask.verb} the agent running on ${byKey(ask.key).ref}?` : ""}</p><div class="${LAUNCH_ACTIONS}"><button type="button" class="${UI.button("ghost")}" data-act="dialog-close">Cancel</button><button type="button" class="${UI.button("danger")}" data-act="fac-confirm">Confirm</button></div></div></dialog></section>`;
  };

  function launch(t) {
    const prev = { s: t.s, reason: t.reason, detail: t.detail, verbs: t.verbs, last: t.last, elapsed: t.elapsed, turns: t.turns, tokens: t.tokens, updated: t.updated };
    Object.assign(t, { s: "running", reason: "Agent running", detail: "", verbs: ["Kill"], last: `Working on ${t.title}`, elapsed: 0, turns: 1, tokens: t.tokens || 0, updated: 0 });
    APP.render();
    toast(`Launched ${t.ref} ${t.title}`, () => { Object.assign(t, prev); APP.render(); });
  }

  const OWN = /^(act|mem|fac)-/;
  const baseAct = pages.onAct;
  pages.onAct = (a, el, e) => {
    if (!OWN.test(a)) return baseAct?.(a, el, e);
    e?.preventDefault();
    const d = el.dataset, t = d.ticket && byKey(d.ticket);
    if (a === "act-page") act.page += Number(d.dir);
    else if (a === "act-clear") Object.assign(act, { q: "", verb: "", project: "", feature: "", range: "", outcome: "", page: 1 });
    else if (a === "mem-bar") act.at = Number(d.bar);
    else if (a === "mem-range") { act.mem = d.range; act.at = null; }
    else if (a === "fac-set") {
      fac[d.k] = d.v;
      if (d.k === "project") { fac.feature = ""; fac.repo = ""; }
      if (d.k === "by") fac.closed.clear();
    }
    else if (a === "fac-clear") { fac.feature = ""; fac.repo = ""; }
    else if (a === "fac-lane") { if (!fac.closed.delete(d.lane)) fac.closed.add(d.lane); }
    else if (a === "fac-all") fac.closed = d.open === "1" ? new Set() : new Set(lanesOf(liveTickets().filter(inFactory)).map((l) => l.key));
    else if (a === "fac-blocked") fac.blockedAll = d.all === "1";
    else if (a === "fac-pr") return toast(`Opening ${t.repo} PR ${t.pr} on GitHub`);
    else if (a === "fac-launch" && t.s === "ready") return launch(t);
    else if (a === "fac-launch") {
      fac.armed.add(t.key);
      toast(`Armed ${t.ref}: it launches once its blockers merge`, () => { fac.armed.delete(t.key); APP.renderMain(); });
    }
    else if (a === "fac-disarm") { fac.armed.delete(t.key); toast(`Disarmed ${t.ref}`); }
    else if (a === "fac-verb" && d.name === "Kill") { fac.ask = { verb: d.name, key: t.key }; APP.renderMain(); return main().querySelector("#fac-confirm").showModal(); }
    else if (a === "fac-verb") return APP.verb(d.name, t);
    else if (a === "fac-confirm") { const ask = fac.ask; fac.ask = null; el.closest("dialog").close(); return APP.verb(ask.verb, byKey(ask.key)); }
    APP.renderMain();
  };

  const baseSubmit = pages.onSubmit;
  pages.onSubmit = (e) => {
    if (e.target.id !== "activity-filters") return baseSubmit ? baseSubmit(e) : false;
    act.q = e.target.q.value;
    act.page = 1;
    refreshResults();
  };

  const baseChange = pages.onChange;
  pages.onChange = (e) => {
    if (!e.target.closest?.("#activity-filters") || e.target.id === "activity-q") return baseChange?.(e);
    act[e.target.name] = e.target.value;
    act.page = 1;
    if (e.target.name === "outcome") refreshResults();
    else APP.renderMain();
  };

  let timer;
  const baseInput = pages.onInput;
  pages.onInput = (e) => {
    if (e.target.id !== "activity-q") return baseInput?.(e);
    clearTimeout(timer);
    timer = setTimeout(() => { act.q = e.target.value; act.page = 1; refreshResults(); }, 250);
  };

  document.addEventListener("keydown", (e) => {
    if (st.page !== "activity" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest?.("input, select, textarea, dialog")) return;
    if (e.key === "/") { e.preventDefault(); return main().querySelector("#activity-q")?.focus(); }
    const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const n = PRESETS[act.mem][0];
    act.at = Math.min(Math.max((act.at ?? n - 1) + dir, 0), n - 1);
    APP.renderMain();
  });
})();
