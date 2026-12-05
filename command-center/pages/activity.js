(() => {
  const V = window.VIEW.activity;
  const { icon, esc, glyph, $, later, toast } = CC;
  const app = document.getElementById("app");
  const M = V.memory;
  const ui = {
    outcome: V.outcomes.some((o) => o.id === CC.params.get("outcome")) ? CC.params.get("outcome") : "all",
    q: "", verb: "", feature: "", range: "30d",
    mem: M.defaultRange, at: null, breakdown: false,
    open: new Set(),
  };
  const queued = new Map();
  const gone = new Set();

  const inScope = (x) => CC.scope === "all" || x.project === CC.scope;
  const filtered = () => !!(ui.q || ui.verb || ui.feature || ui.range !== "30d" || ui.outcome !== "all");
  const rangeDays = () => V.ranges.find((r) => r.id === ui.range).days;
  const matches = (e) => inScope(e)
    && (ui.outcome === "all" || e.outcome === ui.outcome)
    && (!ui.verb || e.verb === ui.verb)
    && (!ui.feature || e.feature === ui.feature)
    && rangeDays().includes(e.day)
    && (!ui.q || `${e.ref} ${e.title} ${e.feature} ${e.detail}`.toLowerCase().includes(ui.q.toLowerCase()));

  function progressRow(p) {
    const a = p.action;
    const btn = queued.has(p.id)
      ? `<button class="btn btn-sm is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(a.queued)}</button>`
      : `<button class="btn btn-sm btn-secondary" data-act="pact" data-id="${p.id}">${esc(a.label)}</button>`;
    return `<li class="ac-prog" data-id="${p.id}">${glyph(p.glyph, p.word, { hide: true, spin: p.glyph === "running" })}
      <div class="ac-prog-main"><div class="lr-title"><span><b class="ac-verb-in">${esc(p.verb)}</b> ${esc(p.title)}</span><span class="lr-ref">${esc(p.ref)}</span></div>
        <div class="ac-reason"><b>${esc(p.word)}</b><span>${esc(p.detail)}</span></div>
        <ol class="ac-steps" aria-label="Steps">${p.trail.map(([t, s]) => `<li>${t ? `<span class="mono">${esc(t)}</span>` : ""}${esc(s)}</li>`).join("")}</ol></div>
      <span class="ac-prog-act">${btn}</span></li>`;
  }

  function progress() {
    const items = V.progress.items.filter((p) => inScope(p) && !gone.has(p.id));
    const count = gone.size ? "" : `<span class="sec-count">${V.progress.counts[CC.scope]}</span>`;
    return `<section aria-labelledby="h-prog"><div class="sec-head"><h2 id="h-prog">${esc(V.progress.title)} ${count}</h2><span class="sec-aside">The loop acts on its next tick</span></div>
      <ul class="list">${items.map(progressRow).join("") || `<li class="empty">${esc(V.progress.empty)}</li>`}</ul></section>`;
  }

  function memory() {
    const s = M.series[ui.mem];
    const n = s.bars.length;
    const cur = ui.at === null ? n - 1 : ui.at;
    const sel = s.bars[cur];
    const bars = s.bars.map((b, i) => `<rect class="bar ${i === cur ? "s1" : "s2"}" x="${i + 0.15}" y="${100 - b.pct}" width="0.7" height="${b.pct}" data-act="bar" data-i="${i}"><title>${esc(b.label)}, ${esc(b.value)}</title></rect>`).join("");
    const step = (label, ic, to, ok) => `<button class="icon-btn" data-act="bar" data-i="${to}" aria-label="${label}"${ok ? "" : " disabled"}>${icon(ic)}</button>`;
    const bd = ui.breakdown ? `<ul class="ac-bd">${M.breakdown.map((r) => `<li><div class="ac-bd-row"><span class="lr-ref">${esc(r.ref)}</span><span class="ac-bd-t">${esc(r.title)}</span><span class="ac-bd-v">${esc(r.value)}</span></div>
        <ul class="ac-procs">${r.procs.map(([p, v]) => `<li><span class="mono">${esc(p)}</span><span class="ac-bd-v">${esc(v)}</span></li>`).join("")}</ul></li>`).join("")}
        <li><div class="ac-bd-row"><span class="ac-bd-t">${esc(M.other[0])}</span><span class="ac-bd-v">${esc(M.other[1])}</span></div></li></ul>` : "";
    return `<section class="box ac-mem" aria-labelledby="h-mem">
      <div class="box-head"><h3 id="h-mem">${esc(M.title)}</h3><span class="sec-aside">${esc(M.note)}</span></div>
      <div class="ac-mem-bar">
        <div class="seg" role="radiogroup" aria-label="Time range">${M.ranges.map((r) => `<button role="radio" aria-checked="${r === ui.mem}" data-act="memrange" data-r="${r}">${r}</button>`).join("")}</div>
        <span class="ac-mem-step">${step("Previous bucket", "back", cur - 1, cur > 0)}${step("Next bucket", "chevron", cur + 1, cur < n - 1)}</span>
      </div>
      <div class="ac-chart">
        <svg class="chart" viewBox="0 0 ${n} 100" preserveAspectRatio="none" role="img" aria-label="Peak memory over the last ${ui.mem}. Selected ${esc(sel.label)}, ${esc(sel.value)}.">
          <g class="grid"><line x1="0" x2="${n}" y1="${100 - M.limitPct}" y2="${100 - M.limitPct}" class="ac-limit" vector-effect="non-scaling-stroke"/></g>${bars}</svg>
        <span class="ac-limit-label" style="bottom:${M.limitPct}%">${esc(M.limitLabel)}</span>
      </div>
      <div class="ac-ticks" aria-hidden="true">${s.ticks.map((t) => `<span style="left:${t.at}%">${esc(t.label)}</span>`).join("")}</div>
      <p class="ac-cap" aria-live="polite"><span class="ac-cap-span">${esc(sel.label)}</span><b>${esc(sel.value)}</b><span>${esc(M.caption)}</span>
        <button class="link" data-act="breakdown" aria-expanded="${ui.breakdown}">Breakdown ${icon("down")}</button></p>${bd}</section>`;
  }

  function row(e) {
    const open = ui.open.has(e.id);
    const link = e.href ? `<a class="link" href="${e.href}">Open session ${icon("right")}</a>` : `<button class="link" data-act="session" data-ref="${esc(e.ref)}">Open session ${icon("right")}</button>`;
    return `<li class="ac-row">
      <button class="ac-sum" data-act="exp" data-id="${e.id}" aria-expanded="${open}" aria-controls="m-${e.id}">
        <time class="ac-time">${esc(e.time)}</time>${glyph(e.glyph, e.outcome, { hide: true })}
        <span class="ac-verb">${esc(e.verb)}${e.auto ? '<span class="flag">auto</span>' : ""}</span>
        <span class="ac-main"><span class="ac-title"><span>${esc(e.title)}</span><span class="lr-ref">${esc(e.ref)}</span></span><span class="ac-detail">${esc(e.detail)}</span></span>
        <span class="ac-feature">${esc(e.feature)}</span><span class="ac-out">${esc(e.outcome)}</span><span class="ac-dur">${esc(e.dur)}</span>${icon("chevron", "ac-chev")}
      </button>
      <div class="ac-more" id="m-${e.id}"${open ? "" : " hidden"}>
        ${e.trail.length ? `<ol class="ac-trail">${e.trail.map(([t, s]) => `<li><span class="mono">${esc(t)}</span><span>${esc(s)}</span></li>`).join("")}</ol>` : `<p class="ac-muted">Reported by the loop, not a queued verb.</p>`}
        ${e.peak ? `<p class="ac-peak${e.peakWarn ? " is-warn" : ""}">${e.peakWarn ? glyph("failed", "Warning", { hide: true }) : ""}${esc(e.peak)}</p>` : ""}
        <p class="ac-links">${link}<a class="link" href="${e.featureHref}">Open ${esc(e.feature)} ${icon("right")}</a></p>
      </div></li>`;
  }

  function feed() {
    const shown = V.events.filter(matches);
    if (!shown.length) return `<div class="list"><div class="empty"><b>${esc(V.empty.head)}</b><span>${esc(V.empty.next)}</span><button class="btn btn-sm btn-secondary" data-act="clear">Clear filters</button></div></div>`;
    return V.days.map((d) => {
      const rows = shown.filter((e) => e.day === d.id);
      if (!rows.length) return "";
      const counts = filtered() ? "" : `<span class="sec-aside ac-daycounts">${d.counts[CC.scope].map((c) => glyph(c.glyph, c.text)).join("")}</span>`;
      return `<section aria-labelledby="d-${d.id}"><div class="sec-head"><h2 id="d-${d.id}">${esc(d.label)}</h2>${d.sub ? `<span class="sec-count">${esc(d.sub)}</span>` : ""}${counts}</div>
        <ul class="list">${rows.map(row).join("")}</ul></section>`;
    }).join("") + `<p class="ac-older"><span>${esc(V.older)}</span><button class="btn btn-sm btn-secondary" data-act="older">Load older</button></p>`;
  }

  const pick = (label, act, value) => `<button class="btn btn-sm btn-secondary ac-pick" data-act="${act}" aria-haspopup="menu" aria-expanded="false">${esc(value || label)}${icon("down")}</button>`;

  function render() {
    $(".ph-tabs").innerHTML = `<div class="ac-tabs" role="tablist" aria-label="Outcome">${V.outcomes.map((o) => `<button class="tab" role="tab" aria-selected="${o.id === ui.outcome}" data-act="outcome" data-o="${esc(o.id)}">${esc(o.label)}<span class="tab-count">${V.counts[CC.scope][o.id]}</span></button>`).join("")}</div>`;
    $(".ac-progress").innerHTML = progress();
    $(".ac-memory").innerHTML = memory();
    $(".ac-filters").innerHTML = `${pick("All actions", "verbpick", ui.verb)}${pick("All features", "featpick", ui.feature)}
      <div class="seg" role="radiogroup" aria-label="Time">${V.ranges.map((r) => `<button role="radio" aria-checked="${r.id === ui.range}" data-act="range" data-r="${r.id}">${esc(r.label)}</button>`).join("")}</div>`;
    $(".ac-feed").innerHTML = feed();
  }

  function menu(anchor, title, options, current, onPick) {
    CC.openPop(anchor, `<div class="pop-title">${esc(title)}</div>${[["", `All ${title.toLowerCase()}`]].concat(options.map((o) => [o, o])).map(([v, l]) => `<button class="mi" role="menuitemradio" aria-checked="${v === current}" data-pick="v:${esc(v)}"><span class="mi-label">${esc(l)}</span></button>`).join("")}`, (p) => { onPick(p.slice(2)); render(); });
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and sessions"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">${esc(V.title)}</h1><span class="ph-sub">${esc(V.sub)}</span></div>
        <div class="ph-actions"><a class="btn btn-secondary" href="logs.html">${icon("log")}<span class="lbl">Logs</span></a></div></header>
      <nav class="ph-tabs"></nav>
      <div class="page-scroll"><div class="page-inner ac-page">
        <div class="ac-progress"></div>
        <div class="ac-memory"></div>
        <div class="toolbar ac-toolbar" role="search"><label class="tree-filter">${icon("search")}<input id="ac-q" type="search" placeholder="${esc(V.search.placeholder)}" aria-label="Search activity" autocomplete="off"><kbd>/</kbd></label><span class="ac-filters"></span></div>
        <div class="ac-feed"></div>
      </div></div>
    </main>`;

  let timer;
  $("#ac-q").addEventListener("input", (e) => { clearTimeout(timer); timer = setTimeout(() => { ui.q = e.target.value.trim(); $(".ac-feed").innerHTML = feed(); }, 150); });

  function stepTo(i) {
    const n = M.series[ui.mem].bars.length;
    ui.at = Math.max(0, Math.min(n - 1, i));
    $(".ac-memory").innerHTML = memory();
  }

  CC.boot({
    page: "activity",
    onScope: render,
    onAct: (act, t) => {
      if (act === "outcome") { ui.outcome = t.dataset.o; return render(); }
      if (act === "range") { ui.range = t.dataset.r; return render(); }
      if (act === "memrange") { ui.mem = t.dataset.r; ui.at = null; return render(); }
      if (act === "bar") return stepTo(+t.dataset.i);
      if (act === "breakdown") { ui.breakdown = !ui.breakdown; return render(); }
      if (act === "verbpick") return menu(t, "Actions", V.verbs, ui.verb, (v) => { ui.verb = v; });
      if (act === "featpick") return menu(t, "Features", V.features.filter(inScope).map((f) => f.title), ui.feature, (v) => { ui.feature = v; });
      if (act === "clear") { Object.assign(ui, { q: "", verb: "", feature: "", range: "30d", outcome: "all" }); $("#ac-q").value = ""; return render(); }
      if (act === "older") return toast("Older activity loads from the server. This prototype holds the last 3 days.");
      if (act === "session") return toast(`Opens ${t.dataset.ref}. Only #212 has a session in this prototype.`);
      if (act === "exp") {
        const id = t.dataset.id;
        if (!ui.open.delete(id)) ui.open.add(id);
        t.setAttribute("aria-expanded", String(ui.open.has(id)));
        $(`#m-${id}`).hidden = !ui.open.has(id);
        return;
      }
      if (act === "pact") {
        const p = V.progress.items.find((x) => x.id === t.dataset.id);
        return CC.confirm(p.action.confirm, () => {
          queued.set(p.id, p.action.queued);
          render();
          toast(`${p.action.label} queued for ${p.ref}. The loop acts on its next tick.`);
          later(1200, () => { queued.delete(p.id); gone.add(p.id); render(); toast(p.action.done); });
        });
      }
    },
    onKey: (e) => {
      if (e.key === "/") { e.preventDefault(); $("#ac-q").focus(); return true; }
      const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!dir) return false;
      e.preventDefault();
      const n = M.series[ui.mem].bars.length;
      stepTo((ui.at ?? n - 1) + dir);
      return true;
    },
    keys: [{ title: "Activity", rows: [["/", "Search activity"], ["← / →", "Step through the memory chart"]] }],
  });
  render();
})();
