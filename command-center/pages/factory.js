(() => {
  const D = window.VIEW.factory;
  const { icon, esc, glyph, $, $$, later, toast } = CC;
  const P = CC.params;
  const app = document.getElementById("app");
  const TABS = [["queue", "Queue", "launch"], ["pipeline", "Pipeline", "board"]];
  const LANE_OF = { project: (t) => t.project, feature: (t) => t.featureId, repo: (t) => `repo:${t.repo}` };

  const S = {
    tab: P.get("tab") === "pipeline" ? "pipeline" : "queue",
    paused: P.get("usage") === "high" ? "usage" : null,
    pauseQueued: false,
    patch: {}, pending: new Map(),
    filter: "", by: P.get("by") && LANE_OF[P.get("by")] ? P.get("by") : "", closed: new Set(), blockedAll: false,
  };
  const BY_ID = Object.fromEntries(D.tickets.map((t) => [t.id, t]));
  const T = (id) => {
    const t = { ...BY_ID[id], ...S.patch[id] };
    const k = S.pending.get(id);
    return k ? { ...t, glyph: "queued", word: D.verbs[k].queued, spin: false, line: D.pendingLine, last: "", turn: "" } : t;
  };
  const inScope = (x) => CC.scope === "all" || x.project === CC.scope;
  const fill = (s, t) => s.replace("{ref}", t.ref).replace("{pr}", t.pr || "");

  function verbBtn(t, k) {
    const v = D.verbs[k];
    if (S.pending.get(t.id) === k) return `<button class="btn btn-sm is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(v.queued)}</button>`;
    if (k === "session" && t.href) return `<a class="btn btn-sm btn-secondary" href="${t.href}">${esc(v.label)}</a>`;
    return `<button class="btn btn-sm ${v.danger ? "btn-danger" : "btn-secondary"}" data-act="verb" data-id="${t.id}" data-verb="${k}">${esc(v.label)}</button>`;
  }

  function banner() {
    const p = S.paused && D.paused[S.paused];
    if (!p) return "";
    const btn = p.action ? (S.pauseQueued
      ? `<button class="btn btn-sm is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(D.resumeVerb.queued)}</button>`
      : `<button class="btn btn-sm btn-secondary" data-act="resume">${icon("play")}${esc(p.action)}</button>`) : "";
    return `<div class="banner" data-tone="attention" role="status">${icon("pause")}<span><b>${esc(p.title)}</b> ${esc(p.text)}</span>${btn}</div>`;
  }

  function kpis() {
    const rows = D.kpis[CC.scope].slice();
    if (S.paused === "usage") rows[rows.length - 1] = D.kpisHigh;
    return `<dl class="kpis" style="--kpi-cols:${rows.length}">${rows.map(([l, v, s]) => `<div class="kpi"><dt>${esc(l)}</dt><dd>${esc(v)}</dd><div class="kpi-sub">${esc(s)}</div></div>`).join("")}</dl>`;
  }

  function qRow(id, pos, line) {
    const t = T(id);
    const shown = S.paused && (t.stage === "ready" || t.word === "Armed") && !S.pending.has(id) ? D.queue.pausedLine : S.pending.has(id) || S.patch[id] ? t.line || t.last : line;
    return `<li class="lr q-row" data-id="${id}"><span class="q-pos">${CC.scope === "all" ? esc(pos || "") : ""}</span>${glyph(t.glyph, t.word, { hide: true, spin: t.spin })}
      <span class="lr-main"><span class="lr-title"><span>${esc(t.title)}</span><span class="lr-ref">${esc(t.ref)}</span></span>
        <span class="lr-meta"><span>${esc(t.word)}</span><span>${esc(shown)}</span><span>${esc(t.feature)}</span></span></span>
      <span class="lr-trail">${t.verbs.map((k) => verbBtn(t, k)).join("")}</span></li>`;
  }

  function slots() {
    const s = D.slots;
    const started = D.tickets.filter((t) => T(t.id).stage === "working" && !s.ids.includes(t.id)).map((t) => t.id);
    const used = s.ids.concat(started).map((id) => T(id)).map((t) => `<li class="slot">${glyph(t.glyph, t.word, { hide: true, spin: t.spin })}<span class="slot-main"><span class="slot-title">${esc(t.title)}</span><span class="slot-meta">${esc(t.ref)} · ${esc(t.project)}</span></span><span class="slot-time">${esc(t.time)}</span></li>`).join("");
    const free = s.free.slice(started.length).map((f) => `<li class="slot is-free"><span class="slot-dot" aria-hidden="true"></span><span class="slot-main"><span class="slot-title">${esc(f.text)}</span><span class="slot-meta">${esc(f.sub)}</span></span></li>`).join("");
    return `<section class="box" aria-labelledby="h-slots"><div class="box-head"><h3 id="h-slots">${esc(s.title)}</h3><span class="sec-aside">${esc(s.aside)}</span></div>
      <span class="meter"><span class="meter-fill is-running" style="width:${s.pct}%"></span></span><ul class="slots">${used}${free}</ul></section>`;
  }

  function featureWaves() {
    const list = D.features.filter(inScope);
    return `<section aria-labelledby="h-fw"><div class="sec-head"><h2 id="h-fw">Waves by feature</h2></div>
      <ul class="fw">${list.map((f) => `<li><a class="fw-link" href="${f.href}"><span class="feat-top"><b>${esc(f.title)}</b><span>${esc(f.line)}</span></span>
        <span class="meter"><span class="meter-fill is-done" style="width:${f.pct}%"></span></span>
        <span class="fw-waves">${f.waves.map(([g, w]) => glyph(g, w)).join("")}</span>
        <span class="fw-next">${icon("right")}${esc(f.next)}</span></a></li>`).join("")}</ul></section>`;
  }

  function queueTab() {
    const waiting = (id) => inScope(BY_ID[id]) && T(id).stage !== "working";
    const q = D.queue.rows.filter((r) => waiting(r.id));
    const w = D.waiting.ids.filter(waiting);
    return `${banner()}${kpis()}<div class="page-cols"><div>
      <section aria-labelledby="h-q"><div class="sec-head"><h2 id="h-q">${esc(D.queue.title)} <span class="sec-count">${D.queue.count[CC.scope]}</span></h2></div>
        <p class="sec-note">${esc(D.queue.note)}</p>
        <ul class="list">${q.map((r) => qRow(r.id, r.pos, r.line)).join("") || `<li class="empty">${esc(D.queue.empty)}</li>`}</ul></section>
      <section aria-labelledby="h-w"><div class="sec-head"><h2 id="h-w">${esc(D.waiting.title)} <span class="sec-count">${D.waiting.count[CC.scope]}</span></h2></div>
        <p class="sec-note">${esc(D.waiting.note)}</p>
        <ul class="list">${w.map((id) => qRow(id, "", T(id).line)).join("") || `<li class="empty">${esc(D.waiting.empty)}</li>`}</ul></section>
      ${featureWaves()}
    </div><aside class="fq-side" aria-label="Concurrency">${slots()}</aside></div>`;
  }

  function card(t) {
    const tail = t.stage === "working" && t.last ? `<p class="pc-tail">${t.turn ? `<span class="flag">${esc(t.turn)}</span>` : ""}<span class="mono">${esc(t.last)}</span></p>` : t.line ? `<p class="pc-line">${esc(t.line)}</p>` : "";
    const pr = t.pr ? `<a href="#" class="link pc-pr" data-act="pr" data-id="${t.id}">${icon("pr")}${esc(t.pr)}</a>` : "";
    const verbs = t.verbs.length ? `<div class="pc-acts">${t.verbs.map((k) => verbBtn(t, k)).join("")}</div>` : "";
    return `<li class="pc" data-tone="${t.glyph}"${t.stage === "blocked" ? " data-dashed" : ""}>
      <span class="gn-top">${glyph(t.glyph, t.word, { spin: t.spin })}<span class="pc-time" title="Time in this stage">${esc(t.time)}</span></span>
      <button class="pc-title" data-act="open" data-id="${t.id}">${esc(t.title)}</button>
      <span class="pc-meta"><span>${esc(t.ref)}</span><span>${esc(t.feature)}</span></span>${tail}
      ${pr || verbs ? `<div class="pc-foot">${pr}${verbs}</div>` : ""}</li>`;
  }

  function countKey(lane) {
    const keys = [S.filter, lane].filter(Boolean);
    return keys.length ? keys.sort((a, b) => D.counts[a].total - D.counts[b].total)[0] : CC.scope;
  }

  function columns(ts, lane) {
    const c = D.counts[countKey(lane)];
    return `<div class="pipe">${D.columns.map((col) => {
      let cards = ts.filter((t) => t.stage === col.key);
      let foot = "";
      if (col.key === "blocked" && c.more) {
        if (S.blockedAll) foot = `<button class="btn btn-quiet btn-sm pcol-more" data-act="blocked">Show fewer</button>`;
        else { cards = cards.slice(0, D.blockedCap); foot = `<button class="btn btn-quiet btn-sm pcol-more" data-act="blocked">${esc(c.more)}</button>`; }
      }
      if (col.key === "merged" && cards.length) foot = `<a class="btn btn-quiet btn-sm pcol-more" href="${D.mergedLink.href}">${esc(D.mergedLink.label)}</a>`;
      const pressure = col.key === "review" && Number(c.n.review) >= D.reviewPressure;
      return `<section class="pcol" aria-label="${esc(col.word)}, ${c.n[col.key]}"><h3 class="pcol-head"${pressure ? " data-pressure" : ""}>${glyph(col.glyph, col.word)}<span class="sec-count">${c.n[col.key]}</span>${col.key === "review" && c.oldest ? `<span class="pcol-oldest">${esc(c.oldest)}</span>` : ""}</h3>
        <ul class="pcol-list">${cards.map(card).join("") || `<li class="pcol-empty">${esc(col.empty)}</li>`}</ul>${foot}</section>`;
    }).join("")}</div>`;
  }

  function chipRow(kind, label) {
    const list = D.chips[kind].filter(([, , p]) => CC.scope === "all" || p === CC.scope);
    if (list.length < 2 && !list.some(([k]) => k === S.filter)) return "";
    return `<div class="fchips" role="group" aria-label="${label}"><span class="fchips-label">${label}</span>${list.map(([k, l, , n]) => {
      const on = S.filter === k;
      return `<button class="fchip" data-act="filter" data-key="${k}" aria-pressed="${on}">${esc(l)}${on ? icon("close") : `<span class="fchip-n">${n}</span>`}</button>`;
    }).join("")}</div>`;
  }

  function pipelineTab() {
    const ts = D.tickets.map((t) => T(t.id)).filter((t) => inScope(t) && (!S.filter || t.featureId === S.filter || `repo:${t.repo}` === S.filter));
    const toolbar = `<div class="toolbar pipe-bar">${chipRow("feature", "Feature")}${chipRow("repo", "Repo")}${S.filter ? `<button class="btn btn-quiet btn-sm" data-act="filter" data-key="">Clear</button>` : ""}
      <span class="spacer"></span><span class="fchips-label">Group by</span><div class="seg" role="radiogroup" aria-label="Group by">${D.groupBy.map(([v, l]) => `<button role="radio" aria-checked="${S.by === v}" data-act="by" data-by="${v}">${l}</button>`).join("")}</div>
      ${S.by ? `<button class="btn btn-quiet btn-sm" data-act="lanes" data-open="1">Expand all</button><button class="btn btn-quiet btn-sm" data-act="lanes" data-open="0">Collapse all</button>` : ""}</div>`;
    if (!S.by) return `${banner()}${toolbar}${columns(ts, "")}`;
    const lanes = D.lanes[S.by].filter((l) => ts.some((t) => LANE_OF[S.by](t) === l.key));
    return `${banner()}${toolbar}${lanes.map((l) => {
      const open = !S.closed.has(l.key);
      return `<section class="lane" data-open="${open}"><button class="lane-head" data-act="lane" data-key="${l.key}" aria-expanded="${open}">${icon("chevron", "lane-chev")}<b>${esc(l.name)}</b><span class="sec-count">${esc(l.total)}</span>
        ${l.marks.map(([g, w]) => glyph(g, w, { spin: false })).join("")}
        <span class="segbar" aria-hidden="true">${l.segs.filter(([, n]) => n).map(([g, n]) => `<i class="glyph-${g}" style="flex-grow:${n}"></i>`).join("")}</span></button>
        <div class="fold"><div>${columns(ts.filter((t) => LANE_OF[S.by](t) === l.key), l.key)}</div></div></section>`;
    }).join("")}`;
  }

  function render() {
    $(".ph-sub").textContent = D.sub[CC.scope];
    const lr = D.launchReady[CC.scope];
    const showLaunch = lr && lr.ids.some((id) => T(id).stage === "ready" && !S.pending.has(id) && !S.patch[id]);
    const pause = S.paused ? "" : S.pauseQueued
      ? `<button class="btn btn-secondary is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(D.pauseVerb.queued)}</button>`
      : `<button class="btn btn-secondary" data-act="pause" aria-label="${esc(D.pauseVerb.label)}">${icon("pause")}<span class="lbl">${esc(D.pauseVerb.label)}</span></button>`;
    $(".ph-actions").innerHTML = `${pause}${showLaunch ? `<button class="btn btn-primary" data-act="launchready" aria-label="${esc(lr.label)}">${icon("launch")}<span class="lbl">${esc(lr.label)}</span></button>` : ""}`;
    $(".ph-tabs").innerHTML = TABS.map(([v, l, ic]) => `<button class="tab" role="tab" id="tab-${v}" aria-controls="fx-panel" aria-selected="${S.tab === v}" tabindex="${S.tab === v ? 0 : -1}" data-act="tab" data-tab="${v}">${icon(ic)}${l}</button>`).join("");
    const inner = $(".page-inner");
    inner.setAttribute("aria-labelledby", `tab-${S.tab}`);
    inner.classList.toggle("is-wide", S.tab === "pipeline");
    inner.innerHTML = S.tab === "queue" ? queueTab() : pipelineTab();
  }

  function nextPatch(id, k) {
    const base = BY_ID[id];
    if (k === "kill") return base.killed;
    if (k === "arm" || k === "disarm") return S.patch[id] ? undefined : base.then;
    return base.then;
  }

  function queue(ids, k, msg) {
    ids.forEach((id) => S.pending.set(id, k));
    render();
    toast(msg);
    later(1200, () => {
      ids.forEach((id) => {
        const p = nextPatch(id, k);
        S.pending.delete(id);
        if (p) S.patch[id] = { ...S.patch[id], ...p };
        else delete S.patch[id];
      });
      render();
      ids.forEach((id) => $$(`[data-id="${id}"]`).forEach((n) => n.closest(".pc, .q-row")?.classList.add("is-arriving")));
    });
  }

  function runVerb(id, k) {
    const t = T(id), v = D.verbs[k];
    if (v.act === "toast") return toast(fill(v.toast, t));
    const go = () => queue([id], k, `${v.queued} for ${t.ref}. The loop acts on its next tick.`);
    if (v.act === "confirm") return CC.confirm({ title: `${v.label} ${t.ref}?`, body: v.confirm, risk: [v.risk, t.risk || `${t.ref} · ${t.repo}`], action: v.label, danger: !!v.danger }, go);
    go();
  }

  function setPause(on) {
    const v = on ? D.pauseVerb : D.resumeVerb;
    S.pauseQueued = true;
    render();
    toast(v.toast);
    later(1200, () => {
      S.pauseQueued = false;
      S.paused = on ? "you" : null;
      render();
    });
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and sessions"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">${esc(D.title)}</h1><span class="ph-sub"></span></div>
        <div class="ph-actions"></div></header>
      <div class="ph-tabs" role="tablist" aria-label="Factory views"></div>
      <div class="page-scroll"><div class="page-inner fx" role="tabpanel" id="fx-panel"></div></div>
    </main>`;

  CC.boot({
    page: "factory",
    onScope: () => { S.filter = ""; render(); },
    onAct: (act, t, e) => {
      if (act === "tab") { S.tab = t.dataset.tab; return render(); }
      if (act === "verb") return runVerb(t.dataset.id, t.dataset.verb);
      if (act === "open") {
        const x = T(t.dataset.id);
        return x.href ? (location.href = x.href) : toast(`Opens ${x.ref}. ${D.sessionToast}`);
      }
      if (act === "pr") { e.preventDefault(); return toast(fill(D.prToast, T(t.dataset.id))); }
      if (act === "pause") return setPause(true);
      if (act === "resume") return setPause(false);
      if (act === "launchready") { const lr = D.launchReady[CC.scope]; return queue(lr.ids, "launch", lr.toast); }
      if (act === "filter") { S.filter = S.filter === t.dataset.key ? "" : t.dataset.key; return render(); }
      if (act === "by") { S.by = t.dataset.by; S.closed.clear(); return render(); }
      if (act === "lane") {
        const k = t.dataset.key;
        if (!S.closed.delete(k)) S.closed.add(k);
        t.closest(".lane").dataset.open = String(!S.closed.has(k));
        return t.setAttribute("aria-expanded", String(!S.closed.has(k)));
      }
      if (act === "lanes") { S.closed = t.dataset.open === "1" ? new Set() : new Set(D.lanes[S.by].map((l) => l.key)); return render(); }
      if (act === "blocked") { S.blockedAll = !S.blockedAll; return render(); }
    },
  });
  render();
})();
