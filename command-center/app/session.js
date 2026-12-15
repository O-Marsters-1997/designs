(() => {
  const { FEATURES, NEEDS_YOU, ACTIVE, LABEL, byKey, feature, ticketsOf, depth, featureStats, unlocks, fmtDur, toast } = CC;
  const { st, pages, sessionHash } = APP;
  const main = () => APP.main;

  const DETAILS_MARKER = "list-none [&::-webkit-details-marker]:hidden";
  const SKILL_PILL = "inline-flex items-center gap-[3px] rounded-full border border-border py-0 pr-1.5 pl-1 text-xs leading-5 font-medium text-ink";
  const CODE = "rounded-[5px] border border-border bg-surface px-[0.4em] py-[0.08em] text-[0.86em]";
  const DIFF_ROW = { add: "bg-s-done-soft shadow-[inset_2px_0_var(--color-s-done)]", del: "bg-s-failed-soft shadow-[inset_2px_0_var(--color-s-failed)]" };
  const BADGE = "inline-flex h-[22px] items-center gap-1.5 rounded-sm bg-surface-2 pr-2 pl-[5px] text-xs font-medium whitespace-nowrap text-fg-2 [&_.glyph]:text-inherit [&_.glyph::before]:size-3 [&_.glyph:not(.glyph-done,.glyph-failed)::before]:p-[1.5px] [&_.glyph-done::before]:p-0 [&_.glyph-failed::before]:p-0 [&_.glyph-done::after]:left-[3.8px] [&_.glyph-failed::after]:left-1.5 [&_.glyph-failed::after]:w-[5px] data-[glyph=attention]:bg-accent-soft data-[glyph=attention]:text-[color-mix(in_oklab,var(--color-accent),var(--color-ink)_10%)] data-[glyph=failed]:bg-s-failed-soft data-[glyph=failed]:text-[color-mix(in_oklab,var(--color-s-failed),var(--color-ink)_15%)] data-[glyph=done]:bg-s-done-soft data-[glyph=done]:text-[color-mix(in_oklab,var(--color-s-done),var(--color-ink)_30%)] data-[glyph=running]:bg-s-running-soft data-[glyph=running]:text-[color-mix(in_oklab,var(--color-s-running),var(--color-ink)_50%)] data-[glyph=pending]:bg-s-running-soft data-[glyph=pending]:text-[color-mix(in_oklab,var(--color-s-running),var(--color-ink)_50%)] data-[glyph=checking]:bg-s-running-soft data-[glyph=checking]:text-[color-mix(in_oklab,var(--color-s-running),var(--color-ink)_50%)]";
  const META_LINE = "m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted [&_[title]]:cursor-help [&_a]:text-inherit [&_a]:underline-offset-[3px] [&>*+*]:before:mr-2 [&>*+*]:before:inline-block [&>*+*]:before:size-[3px] [&>*+*]:before:rounded-full [&>*+*]:before:bg-border-strong [&>*+*]:before:align-middle [&>*+*]:before:content-['']";
  const PROMPT_BOX = "m-0 rounded-lg border border-border-soft bg-surface";
  const PROMPT_BAR = "flex min-h-(--hit-min) items-center gap-2 rounded-[inherit] px-3 py-2 text-xs text-meta";
  const PILL_TABS = "inline-flex self-end gap-0.5 mb-4 p-0.5 border border-border rounded-full bg-surface-2 max-[759px]:max-w-full max-[759px]:overflow-x-auto";
  const PILL_TAB = "inline-flex items-center gap-1 min-h-7 px-3 border-0 rounded-full bg-transparent text-fg-2 font-medium font-[inherit] no-underline cursor-pointer focus-visible:shadow-focus aria-[current=page]:bg-surface aria-[current=page]:text-fg aria-[current=page]:shadow-[0_0_0_1px_var(--color-border),0_1px_0_var(--color-shadow-hairline)] aria-selected:bg-surface aria-selected:text-fg aria-selected:shadow-[0_0_0_1px_var(--color-border),0_1px_0_var(--color-shadow-hairline)] max-[759px]:h-auto max-[759px]:min-h-(--hit-min) max-[759px]:whitespace-nowrap";
  const STEP = `${UI.button().replace("h-7 px-2.5 ", "")} shrink-0 h-auto min-h-7 py-1 px-3 font-mono aria-[current=page]:border-accent-line aria-[current=page]:bg-accent-soft`;
  const STACK_ROW = "flex min-h-[30px] items-center gap-2 rounded-sm px-2 no-underline hover:bg-surface-2 aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium focus-visible:shadow-focus focus-visible:outline-none";
  const STACK_LINK = "max-[759px]:inline-flex max-[759px]:min-h-(--hit-min)";
  const FOLD_SUMMARY = `flex min-h-7 cursor-pointer items-center gap-1.5 rounded-sm py-0 pr-2 pl-0.5 text-xs text-muted hover:bg-surface-2 hover:text-fg-2 focus-visible:shadow-focus focus-visible:outline-none ${DETAILS_MARKER}`;
  const STACK_HEADING = "mb-1 flex items-center gap-1.5 text-xs font-medium text-muted";
  const STACK_COUNT = "font-normal text-meta tabular-nums";
  const STACK_PROPS = "grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-[6px] border-t border-border-soft pt-3 text-xs [&_dd]:min-w-0 [&_dd]:truncate [&_dd]:text-fg-2 [&_dt]:text-muted";
  const CALLOUT = "rounded-lg border border-border bg-surface px-4 py-3 data-[glyph=attention]:border-accent-line data-[glyph=attention]:bg-[color-mix(in_oklab,var(--color-accent-soft),var(--color-surface)_40%)] data-[glyph=failed]:border-[color-mix(in_oklab,var(--color-s-failed),var(--color-surface)_70%)] data-[glyph=failed]:bg-[color-mix(in_oklab,var(--color-s-failed-soft),var(--color-surface)_40%)]";
  const COMPOSER = "flex flex-col gap-2 rounded-xl bg-surface pt-3 pr-3 pb-2 pl-4 shadow-float focus-within:shadow-[var(--shadow-float),var(--shadow-focus)] [&_textarea]:min-h-11 [&_textarea]:w-full [&_textarea]:resize-none [&_textarea]:border-0 [&_textarea]:bg-transparent [&_textarea]:py-0.5 [&_textarea]:text-md [&_textarea]:leading-[1.6] [&_textarea:focus-visible]:shadow-none";
  const PICKER = "relative inline-flex h-[26px] flex-none items-center gap-[5px] rounded-sm px-2 text-sm font-medium whitespace-nowrap text-muted hover:bg-border-soft focus-within:shadow-focus has-[select]:after:-mt-[3px] has-[select]:after:size-[5px] has-[select]:after:pointer-events-none has-[select]:after:rotate-45 has-[select]:after:border-r-[1.5px] has-[select]:after:border-b-[1.5px] has-[select]:after:border-current [&_select]:h-full [&_select]:cursor-pointer [&_select]:appearance-none [&_select]:border-0 [&_select]:bg-transparent [&_select]:p-0 [&_select]:text-[inherit] [&_select]:[font:inherit]";
  const SEP = "mx-1 h-3.5 w-px bg-border";
  const DIALOG = "fixed top-[12vh] left-1/2 z-40 m-0 open:flex max-h-[76vh] w-[min(620px,calc(100vw-24px))] -translate-x-1/2 flex-col overflow-hidden rounded-[var(--radius-xl)] border-0 bg-surface p-0 text-fg shadow-[var(--shadow-overlay)] backdrop:bg-scrim max-[759px]:inset-x-0 max-[759px]:top-auto max-[759px]:bottom-0 max-[759px]:left-0 max-[759px]:max-h-[90dvh] max-[759px]:w-auto max-[759px]:translate-x-0 max-[759px]:rounded-b-none max-[759px]:pb-[env(safe-area-inset-bottom)]";
  const DIALOG_TITLE = "m-0 min-w-0 flex-1 truncate text-[length:var(--text-md)] font-semibold tracking-(--tracking-display) px-[18px] py-3";
  const DIALOG_BODY = "min-h-0 flex-1 overflow-y-auto px-[18px] py-[var(--spacing-3)]";
  const LAUNCH_ACTIONS = "flex justify-end gap-1.5 max-[760px]:[&_:is(a,button)]:min-h-10 max-[760px]:[&_:is(a,button)]:flex-1";
  const LAUNCH_FLIGHT = "text-sm text-fg-2 [&_summary]:cursor-pointer [&_ul]:mt-1.5 [&_ul]:grid [&_ul]:gap-0.5 [&_ul]:list-none [&_ul]:p-0 [&_li]:flex [&_li]:min-h-8 [&_li]:items-center [&_li]:gap-2.5 [&_li]:px-2";
  const MODELS = ["claude-sonnet-5-5", "claude-opus-5-5"];
  const EFFORTS = ["low", "medium", "high"];

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const issueUrl = (t) => `https://github.com/${t.repo}/issues/${t.ref.slice(1)}`;
  const slug = (t) => `cc-${t.ref.slice(1)}-${t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const launched = (t) => !["blocked", "ready"].includes(t.s);
  const checksOf = (t) => CC.logFor(t).filter((e) => e.t === "checks").flatMap((e) => e.items);
  const redChecks = (t) => checksOf(t).filter(([, s]) => s !== "pass").map(([n]) => n);
  const glyphOf = (s) => ({ pass: "done", fail: "failed" })[s] || s;

  const sayLine = (html) => `<div class="line line-say [&_li::marker]:text-muted [&_p]:mb-[0.9rem] [&_ul]:mb-[0.9rem] [&_ul]:list-disc [&_ul]:pl-5"><p>${html.replace(/<span class="code">(.*?)<\/span>/g, `<code class="${CODE}">$1</code>`)}</p></div>`;

  const recordLine = ({ verb, arg = "", result = "", checks = [] }) =>
    `<div class="line line-record${checks.length ? " line-checks" : ""}">${result ? `<span class="font-mono">${result}</span> ` : ""}<span class="line-label">${verb}</span>${arg ? ` ${arg}` : ""}${checks.length ? `<ul class="mt-2 grid list-none gap-1 p-0 text-sm">${checks.map(([n, s, d]) => `<li class="flex items-baseline gap-3" data-glyph="${glyphOf(s)}"><span>${n}</span><span class="font-mono text-xs text-muted">${d}</span></li>`).join("")}</ul>` : ""}</div>`;

  function callLine({ verb, arg = "", result = "", failed = false, added = 0, removed = 0, output = "", diff = [] }) {
    const tally = !failed && (added || removed) ? `<span class="text-s-done">+${added}</span> <span class="text-s-failed">−${removed}</span>` : result;
    return `<details class="line call group/call"${failed ? ' data-glyph="failed"' : ""}>
      <summary class="group/head flex min-w-0 cursor-pointer items-baseline gap-2 py-[3px] text-xs max-[640px]:flex-wrap ${DETAILS_MARKER}">
        <span class="flex-none font-medium text-fg-2 group-data-[glyph=failed]/call:text-s-failed">${verb}</span>
        ${arg ? `<code class="min-w-0 flex-1 overflow-hidden text-2xs text-ellipsis whitespace-nowrap text-meta group-hover/head:text-fg-2 group-open/call:text-fg-2">${esc(arg)}</code>` : ""}
        <span class="ml-auto flex-none font-mono text-2xs whitespace-nowrap text-muted group-data-[glyph=failed]/call:text-s-failed max-[640px]:ml-0">${tally}</span>
      </summary>
      <div class="mt-0.5 mb-2">
        ${arg ? `<pre class="my-1 rounded-sm bg-transparent px-3 py-2 text-xs whitespace-pre-wrap text-fg-2 shadow-[inset_0_0_0_1px_var(--color-border-soft)] [overflow-wrap:anywhere]">${esc(arg)}</pre>` : ""}
        ${output ? `<pre class="my-1 rounded-sm bg-surface-2 px-3 py-2 text-xs whitespace-pre-wrap text-fg-2 group-data-[glyph=failed]/call:text-s-failed [overflow-wrap:anywhere]">${esc(output)}</pre>` : ""}
        ${diff.length ? `<div class="mt-[0.45rem] mb-[0.2rem] overflow-hidden rounded-[9px] border border-border bg-surface font-mono text-[12.5px] leading-[1.7]">${diff.map(([op, text]) => `<div class="px-3 whitespace-pre-wrap [overflow-wrap:anywhere] ${DIFF_ROW[op] || ""}">${esc(text)}</div>`).join("")}</div>` : ""}
      </div>
    </details>`;
  }

  function foldLine(calls, failed, mix, lines) {
    return `<details class="group/fold mb-2">
      <summary class="group/fs flex min-w-0 cursor-pointer items-center gap-2 py-1 text-xs text-muted hover:text-fg before:inline-block before:w-[0.75em] before:content-['›'] before:transition-transform before:duration-(--motion-base) before:ease-out group-open/fold:before:rotate-90 motion-reduce:before:transition-none ${DETAILS_MARKER}">
        <span class="flex-none tabular-nums">${calls} tool call${calls === 1 ? "" : "s"}</span>${failed ? ` <span class="flex-none text-s-failed tabular-nums">· ${failed} failed</span>` : ""}
        <span class="min-w-0 flex-[1_1_0] overflow-hidden text-ellipsis whitespace-nowrap text-meta opacity-0 transition-opacity duration-(--motion-fast) ease-out group-hover/fs:opacity-100 group-focus-visible/fs:opacity-100 group-open/fold:opacity-100 motion-reduce:transition-none">${mix}</span>
      </summary>
      <div class="mb-4 ml-1 border-l border-border pl-4">${lines}</div>
    </details>`;
  }

  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  function lineOf(e) {
    if (e.t === "msg" || e.t === "live") return sayLine(e.text);
    if (e.t === "you") return `<div class="line line-you"><span class="line-label">you</span> ${e.text}</div>`;
    if (e.t === "sys" || e.t === "git" || e.t === "pr") return recordLine({ verb: e.text, arg: [e.code, e.tail].filter(Boolean).join(" ") });
    if (e.t === "checks") return recordLine({ verb: "checks", result: `${e.items.filter(([, s]) => s === "pass").length}/${e.items.length}`, checks: e.items });
    if (e.t === "tools") return foldLine(e.items.length, 0, e.text, e.items.map(([k, v]) => callLine({ verb: cap(k), arg: v, result: "done" })).join(""));
    if (e.t === "edit") return e.files.map(([p, a, d]) => callLine({ verb: "Edit", arg: p, added: a, removed: d })).join("");
    if (e.t === "cmd") return callLine({ verb: "Ran", arg: e.cmd, result: e.exit === 0 ? `✓ ${e.dur}` : `exit ${e.exit} ${e.dur}`, failed: e.exit !== 0, output: e.out.join("\n") });
    if (e.t === "error") return callLine({ verb: "Result", arg: e.title, result: "failed", failed: true, output: e.out.join("\n") });
    return "";
  }

  function transcript(t) {
    if (!launched(t)) return `<p class="text-muted">Nothing to show yet: no run has written a log.</p>`;
    const log = CC.logFor(t);
    const last = log.findLastIndex((e) => e.t === "msg");
    const final = t.s !== "running" && last >= 0 ? log[last] : null;
    const phases = [{ skill: "", at: "+00:00", items: [] }];
    log.forEach((e) => {
      if (e === final) return;
      if (e.t === "phase") phases.push({ skill: e.text.toLowerCase(), at: `+${e.at}`, items: [] });
      else phases[phases.length - 1].items.push(lineOf(e));
    });
    const sections = phases.filter((p) => p.items.length).map((p) => `<section class="mb-6">
      <header class="mb-2 flex items-baseline gap-2 text-xs text-muted">${p.skill ? `<span class="${SKILL_PILL}">${p.skill}</span>` : `<span class="text-xs font-medium text-fg">start</span>`}<span class="h-px flex-1 self-center bg-border"></span><span class="tabular-nums">${p.at}</span></header>
      ${p.items.join("")}</section>`).join("");
    const result = final ? `<section class="mt-5 mb-2 animate-[result-arrive_420ms_var(--ease-out)_both] border-t border-border-soft pt-4 motion-reduce:animate-none" aria-label="Result"><h2 class="mb-2 flex items-center gap-2 text-xs font-medium text-muted">${UI.glyph(t.s)}Result</h2>${sayLine(final.text)}</section>` : "";
    return `<div class="mt-3 font-sans text-read leading-read [&_code]:font-mono [&_code]:tabular-nums [&_pre]:font-mono [&_pre]:tabular-nums"><div>${sections}</div>${result}</div>`;
  }

  function rawLines(t) {
    const strip = (s) => String(s || "").replace(/<[^>]+>/g, "");
    return CC.logFor(t).flatMap((e) => {
      const line = (Type, Tool, Summary, Failed = false) => ({ At: e.at || "live", Type, Tool, Summary, Failed, JSON: JSON.stringify(e, null, 2) });
      if (e.t === "tools") return e.items.map(([k, v]) => line("tool", cap(k), v));
      if (e.t === "edit") return e.files.map(([p, a, d]) => line("tool", "Edit", `${p} +${a} −${d}`));
      if (e.t === "cmd") return [line("tool", "Bash", `${e.cmd} → exit ${e.exit} (${e.dur})`, e.exit !== 0)];
      if (e.t === "checks") return e.items.map(([n, s, d]) => line("check", "", `${n} ${s} (${d})`, s !== "pass"));
      if (e.t === "error") return [line("error", "", e.title, true)];
      return [line(e.t === "msg" || e.t === "live" ? "assistant" : e.t === "you" ? "user" : "system", "", strip(`${e.text || ""} ${e.code || ""} ${e.tail || ""}`).trim())];
    });
  }

  function rawLog(t) {
    const all = rawLines(t);
    if (!all.length || !launched(t)) return `<p class="text-muted">No log was kept for this run.</p>`;
    const kind = st.rawKind || "", q = (st.rawQ || "").toLowerCase();
    const lines = all.filter((l) => (!kind || l.Type === kind) && (!q || `${l.Tool} ${l.Summary}`.toLowerCase().includes(q)));
    return `<form class="flex flex-wrap items-center gap-2 mb-3" role="search" data-form="raw-filter">
        <select name="kind" aria-label="kind"><option value="">all kinds</option>${[...new Set(all.map((l) => l.Type))].map((k) => `<option value="${k}"${k === kind ? " selected" : ""}>${k}</option>`).join("")}</select>
        <input type="search" name="q" value="${esc(st.rawQ || "")}" placeholder="Search the log" aria-label="search the log" autocomplete="off">
        <button class="${UI.button()}" type="submit">Filter</button>
        <span class="text-muted text-xs">${lines.length} of ${all.length} lines</span>
      </form>
      ${lines.length ? `<div class="overflow-x-auto rounded-lg border border-border-soft"><table class="w-full table-fixed [&_td]:pt-2.5 [&_td]:align-top [&_td]:whitespace-nowrap [&_th:nth-child(-n+3)]:w-28" aria-label="raw log">
        <thead><tr><th scope="col">time</th><th scope="col">kind</th><th scope="col">tool</th><th scope="col">summary</th></tr></thead>
        <tbody>${lines.map((l, i) => `<tr id="raw-${i}"><td class="font-mono">${l.Failed ? `${UI.glyph("failed")} ` : ""}${l.At}</td><td>${l.Type}</td><td class="font-mono">${l.Tool}</td>
          <td class="[&_summary]:cursor-pointer [&_summary]:overflow-hidden [&_summary]:text-ellipsis"><details><summary>${esc(l.Summary)}</summary><pre class="mt-2 mb-3 rounded-lg border border-border-soft bg-canvas p-3 font-mono text-2xs leading-[1.75] whitespace-pre-wrap [overflow-wrap:anywhere]">${esc(l.JSON)}</pre></details></td></tr>`).join("")}</tbody>
      </table></div>` : `<p class="text-muted">No lines match this filter.</p>`}`;
  }

  function insights(t) {
    const PULSE_CARD = "rounded-card border border-border bg-surface px-6 py-[22px] max-[560px]:px-4 max-[560px]:py-[18px] [&>h2]:m-0";
    const PULSE_LIMITS = "mt-4 grid list-none gap-4 p-0";
    const PULSE_LIMIT = "grid gap-1.5 text-sm [&_.meter]:h-1.5 [&_.meter]:w-auto";
    const calls = rawLines(t).filter((l) => l.Type === "tool");
    const tools = Object.entries(calls.reduce((m, l) => ({ ...m, [l.Tool]: (m[l.Tool] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
    const figures = [["Spend", t.spend || "—"], ["Turns", t.turns ?? "—"], ["Tokens", t.tokens ? t.tokens.toLocaleString() : "—"], ["Tool calls", calls.length]];
    const done = launched(t) && t.s !== "running";
    return `<section aria-label="Ticket insights" class="flex flex-col gap-4">
      <div class="grid grid-cols-4 gap-2 max-[560px]:grid-cols-2">${figures.map(([l, v]) => `<div class="flex flex-col gap-0.5 rounded-lg border border-transparent px-4 py-3.5 text-inherit no-underline hover:bg-surface-2"><span class="text-sm text-muted">${l}</span><b class="text-[24px] font-[600] tracking-[-0.02em] tabular-nums max-[560px]:text-[20px]">${v}</b></div>`).join("")}</div>
      <div class="${PULSE_CARD}"><h2>Spend</h2>${done ? `<p class="text-muted">Chart not in the prototype's mock data.</p>` : `<p class="text-muted">No run has finished yet.</p>`}</div>
      <div class="${PULSE_CARD}"><h2>Stage share</h2><p class="text-muted">Not recorded: this ticket's runs carry no skill phases.</p></div>
      <div class="${PULSE_CARD}"><h2>Tool use</h2>${tools.length ? `<ul class="${PULSE_LIMITS}" aria-label="tool use">${tools.map(([n, c]) => { const pct = Math.round((c / calls.length) * 100); return `<li class="${PULSE_LIMIT}"><span class="flex items-baseline justify-between gap-2"><span class="font-mono">${n}</span><b class="tabular-nums">${c}</b></span>${UI.meter(pct, n)}</li>`; }).join("")}</ul>` : `<p class="text-muted">No tool calls recorded.</p>`}</div>
      <div class="${PULSE_CARD}"><h2>Runs</h2>${launched(t) ? `<div class="overflow-x-auto rounded-lg border border-border-soft"><table class="w-full" aria-label="runs"><thead><tr><th scope="col">step</th><th scope="col">start</th><th scope="col">duration</th><th scope="col">tokens</th><th scope="col">tool calls</th><th scope="col">outcome</th></tr></thead>
        <tbody><tr><td><details><summary>implement</summary><p class="text-muted text-xs">${tools.map(([n, c]) => `${n} ${c}`).join(", ") || "No tool calls."}</p><a href="${sessionHash(t.key)}?run=1">Open transcript</a></details></td><td class="font-mono">${feature(t.feature).launched}</td><td class="font-mono">${t.elapsed ? fmtDur(t.elapsed) : "—"}</td><td class="font-mono">${t.tokens ? t.tokens.toLocaleString() : "—"}</td><td class="font-mono">${calls.length}</td><td>${LABEL[t.s]}</td></tr></tbody></table></div>` : `<p class="text-muted">No runs yet.</p>`}</div>
    </section>`;
  }

  const stackRow = (x, { muted = false, metric = "", current = false } = {}) =>
    `<li><a class="${STACK_ROW} ${muted ? "text-muted" : "text-fg-2 hover:text-fg aria-[current=page]:text-fg"} ${STACK_LINK}" href="${sessionHash(x.key)}"${current ? ' aria-current="page"' : ""}>${UI.glyph(x.s)}<span class="flex-none font-mono text-2xs text-meta tabular-nums">${x.ref}</span><span class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap">${x.title}</span><span class="flex-none font-mono text-2xs text-meta tabular-nums">${metric}</span><span class="sr-only">${LABEL[x.s]}</span></a></li>`;
  const stackList = (xs, opts = {}) => `<ul class="m-0 flex list-none flex-col p-0">${xs.map((x) => stackRow(x, { ...opts, metric: opts.waves ? `wave ${depth(x) + 1}` : "", current: x.key === st.sel })).join("")}</ul>`;

  function details(t) {
    const f = feature(t.feature), s = featureStats(f.id), pct = s.total ? Math.round((s.merged / s.total) * 100) : 0;
    const blockers = (t.blockedBy || []).map(byKey).filter(Boolean), un = unlocks(t);
    return `<header class="flex flex-col gap-2">
        <h2 class="m-0 flex items-center gap-2 text-md font-semibold tracking-tight"><span>${f.title}</span></h2>
        <div class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-xs text-muted [&_.meter]:w-auto"><span class="meter" data-glyph="done" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${s.merged} of ${s.total} merged"><span class="meter-fill" style="width: ${pct}%;"></span></span><span class="font-mono">${s.merged}/${s.total} merged</span></div>
        <nav class="flex gap-3 text-xs [&_a]:text-muted [&_a]:underline-offset-[3px] [&_a:hover]:text-fg" aria-label="Feature views"><a href="#/f/${f.id}/graph">Graph</a><a href="#/f/${f.id}/board">Board</a></nav>
      </header>
      <section class="flex flex-col gap-0.5 border-t border-border-soft pt-3" aria-labelledby="stack-this">
        <h3 id="stack-this" class="${STACK_HEADING}">This ticket</h3>
        ${blockers.length ? `<p class="mt-1.5 text-2xs text-meta">Blocked by</p>${stackList(blockers)}` : ""}
        ${un.length ? `<p class="mt-1.5 text-2xs text-meta">Merging it unlocks</p>${stackList(un)}` : ""}
        ${!blockers.length && !un.length ? `<p class="m-0 text-xs text-meta">Nothing blocks it and nothing waits on it.</p>` : ""}
      </section>
      <dl class="${STACK_PROPS}"><dt>PR</dt><dd>${t.pr ? `<a href="#" data-verb="Open PR">${t.pr}</a>` : "—"}</dd><dt>Checks</dt><dd>${t.checks ? `${t.checks[0]}/${t.checks[1]} passing` : "—"}</dd><dt>Spend</dt><dd class="font-mono">${t.spend || "—"}</dd></dl>
      <details><summary class="${FOLD_SUMMARY}">Edit blockers</summary>
        <form data-form="blockers" class="m-0 mt-2 flex flex-col gap-2 border-0 p-0 max-[759px]:[&_button]:min-h-(--hit-min) max-[759px]:[&_input]:min-h-(--hit-min) max-[759px]:[&_input]:w-full">
          <fieldset class="m-0 flex flex-col gap-2 border-0 p-0"><legend class="sr-only">Blockers</legend>
            ${blockers.map((b) => `<input type="text" name="blocked_by" value="${issueUrl(b)}" aria-label="blocked by">`).join("")}
            <input type="text" name="blocked_by" placeholder="add a blocker URL" aria-label="add a blocker">
          </fieldset>
          <button type="submit" class="${UI.button()}">save</button>
        </form></details>`;
  }

  const isLive = (x) => ACTIVE.has(x.s) || NEEDS_YOU.has(x.s);

  function activity(t) {
    const ts = ticketsOf(t.feature).sort((a, b) => depth(a) - depth(b));
    const live = ts.filter(isLive);
    const folds = [["Blocked", ts.filter((x) => x.s === "blocked")], ["Ready", ts.filter((x) => x.s === "ready")], ["Merged", ts.filter((x) => x.s === "done")]];
    return `<section class="flex flex-col gap-0.5 pt-3" aria-labelledby="stack-live">
      <h3 id="stack-live" class="${STACK_HEADING}">In flight <span class="${STACK_COUNT}">${live.length}</span></h3>
      ${live.length ? stackList(live, { waves: true }) : `<p class="m-0 text-xs text-meta">Nothing is running in this feature.</p>`}
      ${folds.filter(([, xs]) => xs.length).map(([label, xs]) => `<details><summary class="${FOLD_SUMMARY}">${label}<span class="${STACK_COUNT} ml-auto">${xs.length}</span></summary>${stackList(xs, { muted: true, waves: true })}</details>`).join("")}
    </section>`;
  }

  function rightbar(t) {
    const tab = st.rbTab || "details";
    const live = ticketsOf(t.feature).filter(isLive).length;
    const tabBtn = (id, label) => `<button type="button" role="tab" id="rb-tab-${id}" data-act="rb-tab" data-v="${id}" class="${PILL_TAB}" aria-selected="${tab === id}" aria-controls="rb-panel-${id}" tabindex="${tab === id ? 0 : -1}">${label}</button>`;
    return `<button type="button" popovertarget="rightbar" class="${UI.button().replace("inline-flex ", "")} hidden max-[1179px]:row-start-1 max-[1179px]:inline-flex max-[1179px]:justify-self-end">Panel</button>
      <aside id="rightbar" class="group/rb sticky top-0 m-0 flex h-auto w-auto flex-col gap-4 overflow-visible border-0 border-l border-border-soft bg-surface px-3 py-4 text-inherit max-[1179px]:not-popover-open:hidden max-[1179px]:popover-open:fixed max-[1179px]:popover-open:top-[calc(var(--topbar-h)+var(--spacing-2))] max-[1179px]:popover-open:right-2 max-[1179px]:popover-open:bottom-2 max-[1179px]:popover-open:left-auto max-[1179px]:popover-open:w-[300px] max-[1179px]:popover-open:max-w-[calc(100vw-var(--spacing-4))] max-[1179px]:popover-open:overflow-y-auto max-[1179px]:popover-open:rounded-lg max-[1179px]:popover-open:shadow-overlay" popover aria-label="Details and activity">
        <input type="checkbox" id="rb-collapse" class="sr-only" aria-label="Sidebar collapsed"${st.rbCollapsed ? " checked" : ""}>
        <div class="flex items-center justify-between gap-2"><label for="rb-collapse" class="ml-auto inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-medium text-fg-2 group-has-[#rb-collapse:focus-visible]/rb:shadow-focus max-[1179px]:hidden" title="Collapse or expand the sidebar">${UI.icon("chev", "transition-transform duration-150 min-[1180px]:group-has-[#rb-collapse:checked]/rb:rotate-180")}</label></div>
        <div class="min-[1180px]:group-has-[#rb-collapse:checked]/rb:hidden"><div>
          <div role="tablist" class="${PILL_TABS}" aria-label="Sidebar view">${tabBtn("details", "Details")}${tabBtn("activity", `Activity · ${live}`)}</div>
          <div role="tabpanel" id="rb-panel-details" aria-labelledby="rb-tab-details"${tab === "details" ? "" : " hidden"}><div class="flex flex-col gap-4 pt-3">${details(t)}</div></div>
          <div role="tabpanel" id="rb-panel-activity" aria-labelledby="rb-tab-activity"${tab === "activity" ? "" : " hidden"}><div class="flex flex-col gap-4 pt-3">${activity(t)}</div></div>
        </div></div>
      </aside>`;
  }

  function actions(t) {
    const callout = NEEDS_YOU.has(t.s);
    const verbs = (t.verbs || []).filter((v) => v !== "Open PR");
    const fixCi = t.s === "failed" && redChecks(t).length;
    const ready = t.s === "ready" ? `<a class="${UI.button()}" href="#/f/${t.feature}/launch">Launch</a>` : "";
    return `<div class="flex flex-col gap-3">
      <div class="flex flex-wrap gap-2${callout ? ` ${CALLOUT}` : ""}" data-glyph="${t.s}">
        ${verbs.map((v) => `<span><button class="${UI.button()}" type="button" ${v === "Kill" ? 'data-act="confirm-kill"' : `data-verb="${v}"`}>${v}</button></span>`).join("")}
        ${fixCi ? `<button type="button" class="${UI.button()}" data-act="fix-ci">Fix CI</button>` : ""}
        ${ready}
        ${t.pr ? `<a class="${UI.button()}" href="#" data-verb="Open PR">Open PR</a>` : ""}
        ${launched(t) ? `<a class="${UI.button()}" href="${sessionHash(t.key)}?log=raw">Open log</a>` : ""}
      </div>
      ${t.s === "running" ? `<p class="text-muted" data-glyph="running">Agent is running${t.turns ? ` · ${t.turns} turns` : ""}</p>` : ""}
      ${(t.sent || []).map((m) => `<p data-glyph="pending"><span class="text-muted">you</span> ${esc(m)}</p>`).join("")}
      <dialog id="confirm-kill" class="${DIALOG}" aria-labelledby="confirm-kill-t"><h2 id="confirm-kill-t" class="${DIALOG_TITLE}">Confirm</h2><div class="${DIALOG_BODY}"><p>Kill the agent running on ${t.ref}?</p><div class="${LAUNCH_ACTIONS}"><button type="button" class="${UI.button("ghost")}" data-act="dialog-close">Cancel</button><button type="button" class="${UI.button("danger")}" data-act="kill">Confirm</button></div></div></dialog>
      ${fixCi ? `<dialog id="fix-ci" class="${DIALOG}" aria-labelledby="fix-ci-t"><h2 id="fix-ci-t" class="${DIALOG_TITLE}">Fix CI</h2><div class="${DIALOG_BODY}"><form data-form="fix-ci" class="flex flex-col gap-3">
        <p class="text-muted text-sm">The failed log of each red Actions check is attached when you send.</p>
        <ul class="${LAUNCH_FLIGHT}">${redChecks(t).map((n) => `<li>${n}</li>`).join("")}</ul>
        <textarea rows="6" required aria-label="Prompt">CI is failing on this branch. Fix the failing checks:\n\n${redChecks(t).map((n) => `- ${n}`).join("\n")}\n\nReproduce each failure locally, fix its cause and commit.</textarea>
        <div class="${LAUNCH_ACTIONS}"><button type="button" class="${UI.button("ghost")}" data-act="dialog-close">Cancel</button><button type="submit" class="${UI.button("primary")}">Send</button></div>
      </form></div></dialog>` : ""}
    </div>`;
  }

  function composer(t) {
    if (!launched(t) || t.s === "done") return "";
    const running = t.s === "running";
    return `<form class="${COMPOSER}" data-form="follow-up">
      <textarea rows="2" required placeholder="${running ? "Send the running agent a message…" : "Send this run a follow-up prompt…"}" aria-label="follow-up prompt"></textarea>
      <div class="flex flex-none flex-wrap items-center gap-2">
        <label class="${PICKER}"><span class="sr-only">Model</span><select name="model">${MODELS.map((m) => `<option>${m}</option>`).join("")}</select></label><span class="${SEP}"></span>
        <label class="${PICKER}"><span class="sr-only">Effort</span><select name="effort"><option value="">Default effort</option>${EFFORTS.map((e) => `<option>${e}</option>`).join("")}</select></label><span class="${SEP}"></span>
        <span class="${PICKER}" title="~/.cc/worktrees/${t.repo.split("/")[1]}/${slug(t)}">Worktree</span>
        <button class="ml-auto inline-grid size-[30px] flex-none cursor-pointer place-items-center rounded-full border-0 bg-accent text-md text-accent-on hover:bg-accent-hover focus-visible:shadow-focus max-[759px]:size-(--hit-min)" type="submit" aria-label="Send">Send</button>
      </div>
    </form>`;
  }

  pages.session = () => {
    if (st.changes) return pages.changes();
    const t = byKey(st.sel), f = feature(t.feature);
    const mode = st.logMode;
    const tab = (href, label, cur) => `<a class="${PILL_TAB}" href="${href}"${cur ? ' aria-current="page"' : ""}>${label}</a>`;
    const base = sessionHash(t.key);
    const worked = !launched(t) ? "" : t.s === "running"
      ? `<span class="font-mono tabular-nums">Working for <span data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span>${t.turns ? ` · ${t.turns} turns` : ""}</span>`
      : t.turns ? `<span class="font-mono tabular-nums">Worked for ${t.turns} turns</span>` : "";
    main().innerHTML = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a>
      <article class="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-6 min-[1180px]:has-[#rb-collapse:checked]:grid-cols-[minmax(0,1fr)_auto] max-[1179px]:grid-cols-[minmax(0,1fr)]" data-session="${issueUrl(t)}">
        <div class="mx-auto flex w-full max-w-[720px] min-w-0 flex-col gap-4 max-[1179px]:[grid-row:2]">
          <header class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 class="m-0 min-w-0 text-xl leading-[1.25] font-semibold tracking-display text-balance">${t.title}</h1>
            <p class="${META_LINE}">
              <span class="${BADGE}" data-glyph="${t.s}">${UI.glyph(t.s, { pulse: t.s === "running", label: LABEL[t.s] })}</span>
              <span class="font-mono">${t.repo} ${t.ref}</span>
              ${launched(t) ? `<span class="font-mono" title="~/.cc/worktrees/${t.repo.split("/")[1]}/${slug(t)}">${slug(t)}</span>` : ""}
              ${t.pr ? `<a href="#" data-verb="Open PR">PR ${t.pr}</a>` : ""}
              ${worked}
            </p>
            ${NEEDS_YOU.has(t.s) && t.detail ? `<p class="m-0 basis-full text-sm text-fg-2">${t.detail}</p>` : ""}
          </header>
          ${launched(t) ? `<details class="group/prompt ${PROMPT_BOX}">
            <summary class="group/bar cursor-pointer hover:text-fg-2 focus-visible:shadow-focus focus-visible:outline-none ${PROMPT_BAR} ${DETAILS_MARKER}"><span class="flex-none font-medium text-muted group-hover/bar:text-fg-2">Prompt</span><span class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap group-open/prompt:invisible">/implement ${issueUrl(t)}</span><span class="flex-none font-mono tabular-nums">${f.launched}</span></summary>
            <pre class="m-0 max-h-[50vh] overflow-auto border-t border-border-soft px-4 pt-3 pb-4 font-sans text-sm leading-read whitespace-pre-wrap text-fg-2 [overflow-wrap:anywhere]">/implement ${issueUrl(t)}\n## Base branch\nThis worktree was cut from \`origin/main\`.</pre>
          </details>
          <nav id="step-strip" class="flex items-center gap-2 mb-4 overflow-x-auto" aria-label="steps"><a class="${STEP}" href="${base}?run=1" title="${MODELS[0]}" aria-current="page">${UI.glyph(t.s === "done" ? "done" : t.s, { pulse: t.s === "running" })}<span>implement</span><span class="text-muted">${t.elapsed ? fmtDur(t.elapsed) : ""}${t.turns ? `${t.elapsed ? " · " : ""}${t.turns}t` : ""}</span></a></nav>`
            : `<p class="${PROMPT_BOX} ${PROMPT_BAR}"><span class="flex-none font-medium text-muted">Prompt</span><span class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap">No run has started yet.</span></p>`}
          <nav class="${PILL_TABS}" aria-label="log view">${tab(base, "Transcript", mode === "transcript")}${tab(`${base}?log=raw`, "Raw log", mode === "raw")}${tab(`${base}?log=insights`, "Insights", mode === "insights")}${tab(`${base}/changes`, "Changes", false)}</nav>
          ${mode === "insights" ? insights(t) : mode === "raw" ? rawLog(t) : transcript(t)}
          ${actions(t)}
          ${composer(t)}
        </div>
        ${rightbar(t)}
      </article>`;
  };

  APP.sessionKit = { esc, DIALOG, DIALOG_TITLE, DIALOG_BODY, LAUNCH_ACTIONS, COMPOSER, PICKER, SEP, PILL_TAB, MODELS, EFFORTS };

  const openDialog = (id) => main().querySelector(`#${id}`)?.showModal();
  const baseAct = pages.onAct;
  pages.onAct = (a, el, e) => {
    if (a === "rb-tab") { st.rbTab = el.dataset.v; APP.renderMain(); return main().querySelector(`#rb-tab-${st.rbTab}`)?.focus(); }
    if (a === "confirm-kill") return openDialog("confirm-kill");
    if (a === "fix-ci") return openDialog("fix-ci");
    if (a === "dialog-close") return el.closest("dialog").close();
    if (a === "kill") { el.closest("dialog").close(); return APP.verb("Kill", byKey(st.sel)); }
    return baseAct && baseAct(a, el, e);
  };

  const baseSubmit = pages.onSubmit;
  pages.onSubmit = (e) => {
    const form = e.target.dataset.form, t = byKey(st.sel);
    if (form === "follow-up" || form === "fix-ci") {
      const ta = e.target.querySelector("textarea"), text = ta.value.trim();
      if (!text) return ta.focus();
      e.target.closest("dialog")?.close();
      (t.sent ||= []).push(text);
      APP.renderMain();
      return toast(form === "fix-ci" ? `Sent the Fix CI prompt to ${t.ref}` : `Sent to the agent on ${t.ref}`);
    }
    if (form === "blockers") {
      const urls = [...e.target.querySelectorAll('[name="blocked_by"]')].map((i) => i.value.trim()).filter(Boolean);
      const keys = urls.map((u) => u.match(/github\.com\/(.+?)\/issues\/(\d+)/)).filter(Boolean).map(([, r, n]) => `${r}#${n}`);
      const known = keys.filter(byKey), unknown = urls.length - known.length;
      t.blockedBy = known;
      APP.render();
      return toast(unknown ? `Saved; ${unknown} blocker${unknown > 1 ? "s" : ""} not found in this mock` : `Saved the blockers for ${t.ref}`);
    }
    if (form === "raw-filter") {
      st.rawKind = e.target.kind.value;
      st.rawQ = e.target.q.value;
      return APP.renderMain();
    }
    return baseSubmit && baseSubmit(e);
  };
})();
