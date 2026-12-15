(() => {
  const D = window.VIEW.feature;
  const { icon, esc, glyph, kbd, $, $$, later, toast } = CC;
  const P = CC.params;
  const app = document.getElementById("app");
  const VIEWS = [["graph", "Graph"], ["board", "Board"], ["waves", "Waves"]];
  const G = { w: 264, h: 78, col: 344, row: 94, top: 70, pad: 20 };

  const S = {
    id: D.features[P.get("id")] ? P.get("id") : D.defaultId,
    view: VIEWS.some(([v]) => v === P.get("view")) ? P.get("view") : "graph",
    sel: null, lit: null, picks: new Set(), patch: {}, pending: new Map(),
    model: D.defaults.model, effort: D.defaults.effort,
    usage: D.usage[P.get("usage") === "high" ? "high" : "normal"],
    l: null, plan: {},
  };
  const F = () => {
    const f = D.features[S.id];
    return S.plan[S.id] === "approved" ? { ...f, ...f.plan.approved } : f;
  };
  const gated = () => !!F().plan && S.plan[S.id] !== "approved";
  const T = (id) => {
    const t = { id, ...F().tickets[id], ...S.patch[id] };
    const k = S.pending.get(id);
    return k ? { ...t, glyph: "queued", word: D.verbs[k].queued, spin: false, line: D.pendingLine } : t;
  };
  const order = () => F().waves.flatMap((w) => w.tickets);
  let linked = P.has("id") && !P.has("scope");
  const inScope = () => linked || CC.scope === "all" || F().project === CC.scope;
  const launchable = (t) => t.launch && !t.armed && !S.pending.has(t.id) && (t.col === "ready" || t.col === "blocked");
  const fill = (s, t) => s.replace("{ref}", t.ref).replace("{pr}", t.pr ? t.pr.num : "");
  const launchOpen = () => !!$(".modal .launch");

  function setURL() {
    const q = new URLSearchParams(location.search);
    q.set("id", S.id);
    q.set("view", S.view);
    q.delete("launch");
    q.delete("node");
    history.replaceState(null, "", `?${q}`);
  }

  function layout() {
    const w = F().waves;
    const max = Math.max(...w.map((x) => x.tickets.length));
    const pos = {};
    w.forEach((x, c) => x.tickets.forEach((id, r) => {
      pos[id] = { c, x: G.pad + c * G.col, y: G.top + (r + (max - x.tickets.length) / 2) * G.row };
    }));
    return { pos, width: G.pad * 2 + (w.length - 1) * G.col + G.w, height: G.top + (max - 1) * G.row + G.h + G.pad };
  }

  const nodeBody = (t) => `<span class="gn-top">${glyph(t.glyph, t.word, { spin: t.spin })}<span class="gn-ref">${esc(t.ref)}</span></span>
    <span class="gn-title">${esc(t.title)}</span><span class="gn-line">${esc(t.line)}</span>`;

  const nodeAttrs = (t) => `data-act="node" data-node="${t.id}" data-tone="${t.glyph}"${t.col === "blocked" ? " data-dashed" : ""} aria-pressed="${S.sel === t.id}"`;

  function graph() {
    const { pos, width, height } = layout();
    const edges = order().flatMap((id) => (T(id).blockedBy || []).filter((b) => pos[b]).map((b) => {
      const a = pos[b], z = pos[id];
      const x1 = a.x + G.w, y1 = a.y + G.h / 2, x2 = z.x - 4, y2 = z.y + G.h / 2, dx = Math.max(32, (x2 - x1) / 2);
      return `<path class="ge ${T(b).glyph === "done" ? "is-met" : "is-wait"}" data-from="${b}" data-to="${id}" d="M${x1} ${y1} C${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}"/>`;
    })).join("");
    const heads = F().waves.map((w, c) => `<div class="gw" style="left:${G.pad + c * G.col}px;width:${G.w}px"><span class="gw-name">${esc(w.name)}</span>${glyph(w.glyph, w.word)}<span class="gw-line">${esc(w.line)}</span></div>`).join("");
    const nodes = order().map((id) => {
      const t = T(id), p = pos[id];
      return `<button class="gn" ${nodeAttrs(t)} style="left:${p.x}px;top:${p.y}px;width:${G.w}px;height:${G.h}px">${nodeBody(t)}</button>`;
    }).join("");
    return `<section aria-labelledby="h-graph">
      <div class="sec-head"><h2 id="h-graph">Dependencies</h2><span class="sec-aside legend">${D.edgeLegend.map(([l, c]) => `<span><i class="lg-edge ${c}"></i>${esc(l)}</span>`).join("")}</span></div>
      <div class="graph-box"><div class="graph" style="width:${width}px;height:${height}px">
        <svg class="graph-edges" width="${width}" height="${height}" aria-hidden="true">${edges}</svg>
        ${heads}${nodes}</div></div>
    </section>`;
  }

  function row(id) {
    const t = T(id);
    const waits = (t.col === "blocked" || t.armed) && t.blockedBy?.length
      ? `<ul class="waits">${t.blockedBy.map((b) => { const x = T(b); return `<li><span class="waits-on">Waits on</span>${glyph(x.glyph, x.word, { hide: true, spin: x.spin })}<span class="waits-ref">${esc(x.ref)}</span><span class="waits-title">${esc(x.title)}</span></li>`; }).join("")}</ul>` : "";
    return `<li><button class="lr fv-row" ${nodeAttrs(t)}>${glyph(t.glyph, t.word, { hide: true, spin: t.spin })}
      <span class="lr-main"><span class="lr-title"><span>${esc(t.title)}</span><span class="lr-ref">${esc(t.ref)}</span></span>
        <span class="lr-meta"><span>${esc(t.word)}</span><span>${esc(t.line)}</span></span></span>
      <span class="lr-trail"><span class="lr-time">${esc(t.trail || "")}</span>${icon("chevron")}</span></button>${waits}</li>`;
  }

  function waveList() {
    return F().waves.map((w, i) => `<section aria-labelledby="h-w${i}">
      <div class="sec-head"><h2 id="h-w${i}">${esc(w.name)} ${glyph(w.glyph, w.word)}</h2><span class="sec-aside">${esc(w.line)}</span></div>
      <ul class="list">${w.tickets.map(row).join("")}</ul>
      <p class="wave-note">${icon("right")}${esc(w.note)}</p></section>`).join("");
  }

  function board() {
    const ids = order();
    const cols = D.board.map((c) => {
      const cards = ids.filter((id) => T(id).col === c.key).map((id) => {
        const t = T(id);
        const check = launchable(t) ? `<label class="bc-check"><input type="checkbox" data-sel="${id}"${S.picks.has(id) ? " checked" : ""}><span class="sr">Select ${esc(t.ref)}</span></label>` : "";
        return `<li class="bc">${check}<button class="gn bc-main" ${nodeAttrs(t)}>${nodeBody(t)}</button></li>`;
      }).join("");
      const bulk = c.key === "ready" || c.key === "blocked" ? `<span class="bcol-acts"><button class="btn btn-quiet btn-sm" data-act="selall" data-col="${c.key}">Select all</button><button class="btn btn-quiet btn-sm" data-act="selnone" data-col="${c.key}">Clear</button></span>` : "";
      return `<section class="bcol" aria-label="${esc(c.word)}"><div class="bcol-head">${glyph(c.glyph, c.word)}${bulk}</div>
        <ul class="bcol-list">${cards || `<li class="bcol-empty">${esc(c.empty)}</li>`}</ul></section>`;
    }).join("");
    return `<section aria-label="Board"><div class="board">${cols}</div></section>${selbar()}`;
  }

  function selbar() {
    if (!S.picks.size) return "";
    return `<div class="selbar" role="region" aria-label="Selection"><span class="selbar-sum">${esc(pickSummary([...S.picks]))}</span>
      <button class="btn btn-quiet btn-sm" data-act="selreset">Clear</button>
      <button class="btn btn-primary btn-sm" data-act="launchpicked">${esc(pickButton([...S.picks]))}…</button></div>`;
  }

  const split = (ids) => [ids.filter((id) => T(id).launch === "now").length, ids.filter((id) => T(id).launch === "arm").length];
  function pickSummary(ids) {
    const [n, a] = split(ids);
    return [n && `Launches ${n} now`, a && `${n ? "arms" : "Arms"} ${a} for later`].filter(Boolean).join(", ") || D.launchNone;
  }
  function pickButton(ids) {
    const [n, a] = split(ids);
    return [n && `Launch ${n}`, a && `${n ? "arm" : "Arm"} ${a}`].filter(Boolean).join(", ") || D.launchNone;
  }

  function strip() {
    const f = F();
    return `<div class="fh-strip"><span class="fh-progress"><span>${esc(f.sub)}</span><span class="meter"><span class="meter-fill is-done" style="width:${f.pct}%"></span></span></span>
      <span class="fh-sum">${f.summary.map(([g, w]) => glyph(g, w)).join("")}</span><span class="fh-facts">${esc(f.facts)}</span></div>`;
  }

  function planGate() {
    if (!gated()) return "";
    const p = F().plan, st = S.plan[S.id];
    if (st === "replanning") {
      return `<section class="box plan-gate" data-component="PlanGate" data-state="replanning" aria-label="${esc(p.replanning.word)}">
        <div class="pg-head" data-part="head">${glyph(p.replanning.glyph, p.replanning.word, { spin: true })}<span class="mono pg-hash">${esc(p.hash)}</span></div>
        <p class="pg-text" data-part="text">${esc(p.replanning.text)}</p></section>`;
    }
    const approve = st === "approving"
      ? `<button class="btn is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(p.approve.queued)}</button>`
      : `<button class="btn btn-primary" data-act="planapprove">${esc(p.approve.label)}</button>`;
    return `<section class="box plan-gate" data-component="PlanGate" data-state="awaiting" aria-labelledby="pg-t">
      <div class="pg-head" data-part="head">${glyph("attention", p.word)}<span class="mono pg-hash">${esc(p.hash)}</span></div>
      <h2 class="pg-title" id="pg-t">${esc(p.title)}</h2>
      <p class="pg-text" data-part="text">${esc(p.text)}</p>
      <dl class="pg-facts" data-part="facts">${p.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="mono">${esc(v)}</dd></div>`).join("")}</dl>
      <div class="pg-foot"><span class="pg-check" data-part="check">${glyph(p.check[0], p.check[1])}</span>
        <span class="pg-acts" data-part="actions"><button class="btn btn-secondary" data-act="planrevise"${st === "approving" ? " disabled" : ""}>${esc(p.revise.label)}</button>${approve}</span></div>
    </section>`;
  }

  function approvePlan() {
    const p = F().plan;
    S.plan[S.id] = "approving";
    render();
    toast(p.approve.toast);
    const id = S.id;
    later(1200, () => {
      S.plan[id] = "approved";
      Object.entries(D.features[id].plan.approved.filed).forEach(([tid, patch]) => { S.patch[tid] = { ...S.patch[tid], ...patch }; });
      render();
    });
  }

  function revisePlan() {
    const r = F().plan.revise;
    CC.openModal(`<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="pr-t" data-component="PlanRevise">
      <div class="dlg-head"><h2 id="pr-t">${esc(r.title)}</h2><button class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="dlg-body"><p>${esc(r.body)}</p><label class="sr" for="pr-note">Note for the planner</label><textarea id="pr-note" rows="4" placeholder="${esc(r.placeholder)}"></textarea></div>
      <div class="dlg-foot"><button class="btn btn-quiet" data-act="close">Cancel</button><button class="btn btn-primary" data-act="plansend" disabled>${esc(r.send)}</button></div></div>`, "#pr-note");
    $("#pr-note").addEventListener("input", (e) => { $("[data-act=plansend]").disabled = !e.target.value.trim(); });
  }

  function recent() {
    return `<section aria-labelledby="h-recent"><div class="sec-head"><h2 id="h-recent">Recent</h2><a class="sec-aside link" href="activity.html">Activity ${icon("right")}</a></div>
      <ul class="recent">${F().recent.map(([g, text, time]) => `<li>${glyph(g, text, { hide: true })}<span>${esc(text)}</span><span class="recent-time">${esc(time)}</span></li>`).join("")}</ul></section>`;
  }

  function outOfScope() {
    const list = D.list.filter((x) => CC.scope === "all" || x.project === CC.scope);
    return `<div class="empty"><b>${esc(F().title)} is not in ${esc(CC.scope)}</b><span>${esc(D.outOfScope)}</span></div>
      <section aria-labelledby="h-feats"><div class="sec-head"><h2 id="h-feats">Features in ${esc(CC.scope)}</h2></div>
      <ul class="list">${list.map((x) => `<li><button class="lr" data-act="goto-feature" data-id="${x.id}">${icon("graph")}<span class="lr-main"><span class="lr-title"><span>${esc(x.title)}</span></span><span class="lr-meta"><span>${esc(x.line)}</span></span></span>${icon("chevron")}</button></li>`).join("")}</ul></section>`;
  }

  function render() {
    const f = F();
    document.title = `${f.title} · Command Centre`;
    $(".ph-title").innerHTML = `<button class="fh-switch" data-act="switch" aria-haspopup="menu" aria-expanded="false">${esc(f.title)}${icon("down")}</button>`;
    $(".ph-sub").textContent = f.sub;
    $(".fh-meter .meter-fill").style.width = `${f.pct}%`;
    $(".ph-actions").hidden = gated();
    $(".ph-tabs").innerHTML = VIEWS.map(([v, label]) => `<button class="tab" role="tab" id="tab-${v}" aria-controls="fv-panel" aria-selected="${S.view === v}" tabindex="${S.view === v ? 0 : -1}" data-act="view" data-view="${v}">${icon(v)}${label}</button>`).join("")
      + `<span class="ph-tabs-end fv-keys">${kbd("V")}<span>graph or board</span>${kbd("J")}${kbd("K")}<span>move</span>${kbd("↵")}<span>open</span></span>`;
    const inner = $(".page-inner");
    inner.setAttribute("aria-labelledby", `tab-${S.view}`);
    if (!inScope()) { inner.innerHTML = outOfScope(); return; }
    const body = S.view === "board" ? board() : S.view === "waves" || CC.PHONE ? waveList() : graph();
    inner.innerHTML = planGate() + strip() + body + recent();
  }

  function verbBtn(t, k, primary) {
    const v = D.verbs[k];
    if (S.pending.get(t.id) === k) return `<button class="btn btn-sm is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(v.queued)}</button>`;
    const cls = `btn btn-sm ${v.danger ? "btn-danger" : primary ? "btn-primary" : "btn-secondary"}`;
    if (v.act === "href") return `<a class="${cls}" href="${v.href}">${esc(v.label)}</a>`;
    if (k === "session" && t.href) return `<a class="${cls}" href="${t.href}">${esc(v.label)}</a>`;
    return `<button class="${cls}" data-act="verb" data-id="${t.id}" data-verb="${k}">${esc(v.label)}</button>`;
  }

  function deps(ids, none) {
    if (!ids?.length) return `<p class="np-none">${esc(none)}</p>`;
    return `<ul class="deps">${ids.map((id) => { const d = T(id); return `<li><button class="np-dep" data-act="node" data-node="${id}">${glyph(d.glyph, d.word, { hide: true, spin: d.spin })}<span class="dep-title">${esc(d.title)}</span><span class="dep-word">${esc(d.word)}</span><span class="dep-ref">${esc(d.ref)}</span></button></li>`; }).join("")}</ul>`;
  }

  function renderPanel() {
    const p = $(".panel");
    if (!S.sel) { p.innerHTML = ""; return; }
    const t = T(S.sel);
    const pr = t.pr
      ? `<a href="#" class="pr-line" data-act="verb" data-id="${t.id}" data-verb="pr">${icon("pr")}<span class="pr-num">${esc(t.pr.num)}</span><span class="pr-title">${esc(t.pr.title)}</span></a><span class="pr-state">${esc(t.pr.state)}</span>`
      : `<p class="np-none">${esc(D.none.pr)}</p>`;
    const checks = t.checks?.length ? `<div class="pn-section"><h3>Checks</h3><table class="tbl"><tbody>${t.checks.map(([g, w, n, time]) => `<tr><td>${glyph(g, w, { spin: g === "running" })}</td><td>${esc(n)}</td><td class="num">${esc(time)}</td></tr>`).join("")}</tbody></table></div>` : "";
    p.innerHTML = `<div class="sheet-grip" aria-hidden="true"></div>
      <div class="np-head">${glyph(t.glyph, t.word, { spin: t.spin })}<span class="np-ref">${esc(t.ref)}</span><button class="icon-btn pn-close" data-act="panel" aria-label="Close the details">${icon("close")}</button></div>
      <div class="pn-body">
        <div class="pn-section"><h2 class="np-title" id="np-title" tabindex="-1">${esc(t.title)}</h2><p class="np-why">${esc(t.reason)}</p>
          <p class="np-meta"><span class="mono">${esc(t.repo)}</span><span>${esc(F().title)}</span>${t.trail ? `<span>${esc(t.trail)}</span>` : ""}</p>
          <div class="np-acts">${(t.verbs || []).map((k, i) => verbBtn(t, k, i === 0)).join("")}</div></div>
        <div class="pn-section"><h3>Pull request</h3>${pr}</div>${checks}
        <div class="pn-section"><h3>Waits on</h3>${deps(t.blockedBy, D.none.waits)}</div>
        <div class="pn-section"><h3>Unlocks</h3>${deps(t.unlocks, D.none.unlocks)}</div>
      </div>`;
  }

  function select(id, focusPanel) {
    S.sel = id;
    app.dataset.panel = id ? "open" : "closed";
    $(".panel").setAttribute("aria-label", id ? `${T(id).ref} details` : "Ticket details");
    $$("[data-node]").forEach((n) => n.setAttribute("aria-pressed", String(n.dataset.node === id)));
    renderPanel();
    if (id && focusPanel) $("#np-title")?.focus();
  }

  function closePanel() {
    const id = S.sel;
    select(null);
    $(`main [data-node="${id}"]`)?.focus();
  }

  function walk(id, next, lit) {
    for (const k of next(id)) if (!lit.has(k)) { lit.add(k); walk(k, next, lit); }
  }

  function trace(id) {
    if (S.lit === id) return;
    S.lit = id;
    const lit = new Set(id ? [id] : []);
    if (id) {
      walk(id, (x) => T(x).blockedBy || [], lit);
      walk(id, (x) => T(x).unlocks || [], lit);
    }
    $$(".graph .gn").forEach((n) => n.classList.toggle("is-lit", lit.has(n.dataset.node)));
    $$(".graph .ge").forEach((e) => e.classList.toggle("is-lit", lit.has(e.dataset.from) && lit.has(e.dataset.to)));
  }

  function nextPatch(id, k) {
    const base = F().tickets[id];
    if (k === "kill") return base.killed;
    if (k === "worktree") return { line: D.verbs.worktree.after, verbs: ["pr"] };
    if (k === "disarm") return base.armed ? base.then : undefined;
    if (k === "arm" && base.armed) return undefined;
    return base.then;
  }

  function queue(ids, verbOf, msg) {
    ids.forEach((id) => S.pending.set(id, verbOf(id)));
    render();
    renderPanel();
    toast(msg);
    later(1200, () => {
      ids.forEach((id) => {
        const p = nextPatch(id, S.pending.get(id));
        S.pending.delete(id);
        if (p) S.patch[id] = { ...S.patch[id], ...p };
        else delete S.patch[id];
      });
      render();
      renderPanel();
      ids.forEach((id) => $$(`main [data-node="${id}"]`).forEach((n) => n.classList.add("is-arriving")));
    });
  }

  function runVerb(id, k) {
    const t = T(id), v = D.verbs[k];
    if (S.pending.has(id)) return toast(`${t.word}. The loop acts on its next tick.`);
    if (v.act === "toast") return toast(fill(v.toast, t));
    if (v.act === "session") return t.href ? (location.href = t.href) : toast(`Opens ${t.ref}. ${D.sessionToast}`);
    const go = () => queue([id], () => k, `${v.queued} for ${t.ref}. The loop acts on its next tick.`);
    if (v.act === "confirm") return CC.confirm({ title: `${v.label} ${t.ref}?`, body: v.confirm, risk: [v.risk, t.risk || `${t.ref} · ${t.repo}`], action: v.label, danger: !!v.danger }, go);
    go();
  }

  const cands = () => order().filter((id) => launchable(T(id)));
  const chipBtn = (kind) => `<button type="button" class="chip" data-act="lchip" data-chip="${kind}" aria-haspopup="menu" aria-expanded="false">${esc(kind === "model" ? S.model : `${S.effort} effort`)}${icon("down")}</button>`;

  function launchRow(id) {
    const t = T(id);
    return `<li><label class="ld-row"><input type="checkbox" data-lpick="${id}"${S.l.keys.has(id) ? " checked" : ""}>
      <span class="ld-title">${esc(t.title)}</span><span class="ld-ref">${esc(t.ref)}</span><span class="ld-meta">${esc(t.launch === "arm" ? t.line : t.repo)}</span></label></li>`;
  }

  function flightList(flight) {
    if (!flight.length) return "";
    return `<details class="ld-flight"><summary>${icon("chevron")}${esc(D.flightTitle)}<span class="ld-hint">${esc(flight.map(([id]) => T(id).ref).join(", "))}</span></summary>
      <ul>${flight.map(([id, why]) => { const t = T(id); return `<li>${glyph(t.glyph, t.word, { hide: true, spin: t.spin })}<span class="ld-title">${esc(t.title)}</span><span class="ld-ref">${esc(t.ref)}</span><span class="ld-meta">${esc(why)}</span></li>`; }).join("")}</ul></details>`;
  }

  function launchHTML() {
    const f = F(), L = f.launch, c = cands();
    const known = (L.flight || []).map(([id]) => id);
    const flight = (L.flight || []).concat(order().filter((id) => T(id).armed && !known.includes(id)).map((id) => [id, D.alreadyArmed]));
    const head = `<div class="dlg-head"><span class="ld-proj">${esc(f.project)}</span><h2 id="ld-t">Launch ${esc(f.title)}</h2>
      <button class="chip" data-act="lfeature" aria-haspopup="menu" aria-expanded="false">Change feature${icon("down")}</button>
      <button class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>`;
    if (!c.length) {
      return `<div class="dialog is-wide launch" role="dialog" aria-modal="true" aria-labelledby="ld-t">${head}
        <div class="dlg-body"><div class="empty"><b>${esc(D.launchEmpty)}</b><span>${esc(L.empty || D.launchDone)}</span></div>${flightList(flight)}</div>
        <div class="dlg-foot"><button class="btn btn-secondary" data-act="close">Close</button></div></div>`;
    }
    const now = c.filter((id) => T(id).launch === "now"), arm = c.filter((id) => T(id).launch === "arm");
    const sec = (s, ids) => ids.length ? `<section class="ld-sec"><h3 class="dlg-sub">${esc(s.title)}<span class="ld-hint">${esc(s.hint)}</span></h3><ul class="ld-list">${ids.map(launchRow).join("")}</ul></section>` : "";
    const u = S.usage;
    return `<div class="dialog is-wide launch" role="dialog" aria-modal="true" aria-labelledby="ld-t">${head}
      <div class="dlg-body">
        <div class="banner" data-tone="failed" role="alert" id="ld-refusal"${S.l.refusal ? "" : " hidden"}>${icon("alert")}<span></span></div>
        ${u.warn ? `<div class="banner" data-tone="attention">${icon("alert")}<span>${esc(u.warn)}</span></div>` : ""}
        ${sec(D.launchNow, now)}${sec(D.launchArm, arm)}${flightList(flight)}
        <section class="ld-sec"><h3 class="dlg-sub">Preview</h3>
          <div class="ld-preview">
            <div class="ld-cap"><span class="ld-cap-label">Slots</span><span class="meter"><span class="meter-fill" style="width:${L.slots.pct}%"></span></span><b>${esc(L.slots.line)}</b><span class="ld-cap-note">${esc(L.slots.note)}</span></div>
            <div class="ld-cap"><span class="ld-cap-label">${esc(u.label)}</span><span class="meter"><span class="meter-fill${u.pct >= 80 ? " is-warn" : ""}" style="width:${u.pct}%"></span></span><b>${esc(u.value)}</b><span class="ld-cap-note">${esc(u.sub)}</span></div>
            <ol class="ld-steps">${L.preview.map(([when, what]) => `<li><span class="ld-when">${esc(when)}</span><span>${esc(what)}</span></li>`).join("")}</ol>
          </div></section>
        <div class="ld-compose"><label class="sr" for="ld-ctx">Extra context for every agent</label>
          <textarea id="ld-ctx" rows="2" placeholder="Extra context for every agent in this launch (optional)">${esc(S.l.ctx)}</textarea>
          <div class="cm-foot">${chipBtn("model")}${chipBtn("effort")}<span class="flag mono">${icon("branch")}base ${esc(D.defaults.base)}</span></div></div>
      </div>
      <div class="dlg-foot"><span class="why" id="ld-sum" aria-live="polite"></span><button class="btn btn-quiet" data-act="close">Cancel</button><button class="btn btn-primary" data-act="launchgo" id="ld-go"></button></div></div>`;
  }

  function syncLaunch() {
    const go = $("#ld-go");
    if (!go) return;
    const ids = [...S.l.keys];
    const isDefault = ids.length === cands().length && F().launch.summary;
    $("#ld-sum").textContent = isDefault ? F().launch.summary : pickSummary(ids);
    go.innerHTML = `${esc(isDefault ? F().launch.button : pickButton(ids))}${kbd("⌘↵")}`;
    go.disabled = !ids.length;
    const r = $("#ld-refusal");
    r.hidden = !S.l.refusal;
    $("span", r).textContent = S.l.refusal;
    $$("[data-lpick]").forEach((b) => { b.checked = S.l.keys.has(b.dataset.lpick); });
  }

  function openLaunch(picked) {
    if (!inScope()) return toast(D.outOfScope);
    S.l = { keys: new Set(picked?.length ? picked : cands()), refusal: "", ctx: "" };
    CC.openModal(launchHTML(), cands().length ? "[data-lpick]" : "[data-act=close]");
    syncLaunch();
  }

  function togglePick(id, on) {
    const t = T(id);
    S.l.refusal = "";
    if (on) {
      if (t.requires?.some((r) => !S.l.keys.has(r))) S.l.refusal = t.refusePick;
      else S.l.keys.add(id);
    } else if ([...S.l.keys].some((d) => T(d).requires?.includes(id))) S.l.refusal = t.refuseClear;
    else S.l.keys.delete(id);
    syncLaunch();
  }

  function launchGo() {
    const go = $("#ld-go");
    const ids = [...S.l.keys];
    if (!ids.length || go.classList.contains("is-queued")) return;
    const summary = $("#ld-sum").textContent;
    go.classList.add("is-queued");
    go.setAttribute("aria-disabled", "true");
    go.innerHTML = `${glyph("queued", "Queued", { hide: true })}${esc(D.launchQueued)}`;
    S.picks.clear();
    later(450, () => {
      CC.closeModal();
      queue(ids, (id) => (T(id).launch === "now" ? "launch" : "arm"), `${summary}: queued. The loop acts on its next tick.`);
    });
  }

  function featureMenu(anchor, launchOnly) {
    const list = D.list.filter((x) => (CC.scope === "all" || x.project === CC.scope) && (!launchOnly || x.launchable));
    const html = `<div class="pop-title">${launchOnly ? "Features with work to launch" : "Features"}</div>${list.map((x) => `<button class="mi" role="menuitemradio" aria-checked="${x.id === S.id}" data-pick="${x.id}"><span class="mi-label">${esc(x.title)}</span><span class="mi-aside">${esc(launchOnly ? x.launchable : x.line)}</span></button>`).join("")}`;
    CC.openPop(anchor, html, (id) => {
      switchTo(id);
      if (launchOnly) openLaunch();
    });
  }

  function switchTo(id) {
    if (!D.features[id]) return;
    if (launchOpen()) CC.closeModal();
    S.id = id;
    S.picks.clear();
    S.lit = null;
    select(null);
    setURL();
    render();
  }

  function move(e) {
    const nodes = $$("main [data-node]").filter((n) => n.offsetParent);
    if (!nodes.length) return false;
    const cur = nodes.indexOf(document.activeElement);
    const k = e.key;
    let next;
    if (cur < 0) next = nodes.find((n) => n.dataset.node === S.sel) || nodes[0];
    else if (S.view === "graph" && !CC.PHONE && (k === "ArrowLeft" || k === "ArrowRight")) {
      const { pos } = layout(), at = pos[nodes[cur].dataset.node], dc = k === "ArrowRight" ? 1 : -1;
      next = nodes.filter((n) => pos[n.dataset.node].c === at.c + dc).sort((a, b) => Math.abs(pos[a.dataset.node].y - at.y) - Math.abs(pos[b.dataset.node].y - at.y))[0];
    } else {
      const d = k === "j" || k === "ArrowDown" || k === "ArrowRight" ? 1 : -1;
      next = nodes[Math.max(0, Math.min(nodes.length - 1, cur + d))];
    }
    e.preventDefault();
    if (!next) return true;
    next.focus();
    next.scrollIntoView({ block: "nearest", inline: "nearest" });
    return true;
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and tickets"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title"></h1><span class="ph-sub"></span><span class="meter fh-meter" aria-hidden="true"><span class="meter-fill is-done"></span></span></div>
        <div class="ph-actions"><button class="btn btn-primary" data-act="launch" aria-label="Launch…">${icon("launch")}<span class="lbl">Launch…</span>${kbd("L")}</button></div></header>
      <div class="ph-tabs" role="tablist" aria-label="Feature views"></div>
      <div class="page-scroll"><div class="page-inner fv" role="tabpanel" id="fv-panel"></div></div>
    </main>
    <div class="scrim" data-act="panel"></div><aside class="panel" aria-label="Ticket details"></aside>`;
  app.dataset.panel = "closed";

  CC.boot({
    page: "feature",
    onScope: () => { linked = false; S.picks.clear(); select(null); render(); },
    onAct: (act, t, e) => {
      if (act === "view") { S.view = t.dataset.view; S.lit = null; setURL(); return render(); }
      if (act === "node") { e.preventDefault(); return select(t.dataset.node, true); }
      if (act === "panel") return closePanel();
      if (act === "verb") { e.preventDefault(); return runVerb(t.dataset.id, t.dataset.verb); }
      if (act === "planapprove") return approvePlan();
      if (act === "planrevise") return revisePlan();
      if (act === "plansend") {
        CC.closeModal();
        S.plan[S.id] = "replanning";
        render();
        return toast(F().plan.revise.toast);
      }
      if (act === "launch") return openLaunch();
      if (act === "launchpicked") return openLaunch([...S.picks]);
      if (act === "launchgo") return launchGo();
      if (act === "switch") return featureMenu(t, false);
      if (act === "lfeature") return featureMenu(t, true);
      if (act === "goto-feature") return switchTo(t.dataset.id);
      if (act === "lchip") {
        const kind = t.dataset.chip, list = kind === "model" ? D.models : D.efforts, cur = kind === "model" ? S.model : S.effort;
        return CC.openPop(t, `<div class="pop-title">${kind === "model" ? "Model" : "Effort"} for every agent in this launch</div>${list.map((x) => `<button class="mi" role="menuitemradio" aria-checked="${x === cur}" data-pick="${esc(x)}">${esc(x)}${x === cur ? icon("check", "check") : ""}</button>`).join("")}`, (x) => {
          if (kind === "model") S.model = x; else S.effort = x;
          t.outerHTML = chipBtn(kind);
          $(`[data-chip="${kind}"]`).focus();
        });
      }
      if (act === "selall" || act === "selnone") {
        order().filter((id) => T(id).col === t.dataset.col && launchable(T(id))).forEach((id) => (act === "selall" ? S.picks.add(id) : S.picks.delete(id)));
        return render();
      }
      if (act === "selreset") { S.picks.clear(); return render(); }
    },
    onKey: (e) => {
      const k = e.key;
      if (k === "v") { S.view = S.view === "graph" ? "board" : "graph"; S.lit = null; setURL(); render(); return true; }
      if (k === "l" || k === "c") { openLaunch(); return true; }
      if (["j", "k", "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(k)) return move(e);
      return false;
    },
    onEscape: () => {
      if (!S.sel) return false;
      closePanel();
      return true;
    },
    keys: [{ title: "Feature", rows: [["V", "Switch graph and board"], ["J / K or arrows", "Move between tickets"], ["Enter", "Open the ticket's details"], ["L", "Launch…"], ["⌘↵", "Launch from the dialog"], ["Esc", "Close the details"]] }],
  });

  document.addEventListener("change", (e) => {
    if (e.target.matches("[data-lpick]")) return togglePick(e.target.dataset.lpick, e.target.checked);
    if (!e.target.matches("[data-sel]")) return;
    if (e.target.checked) S.picks.add(e.target.dataset.sel); else S.picks.delete(e.target.dataset.sel);
    render();
  });
  document.addEventListener("input", (e) => { if (e.target.id === "ld-ctx") S.l.ctx = e.target.value; });
  document.addEventListener("keydown", (e) => {
    if (launchOpen() && (e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); launchGo(); }
  });
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    trace(e.target.closest?.(".graph .gn")?.dataset.node || null);
  });
  document.addEventListener("focusin", (e) => { trace(e.target.closest?.(".graph .gn")?.dataset.node || null); });

  render();
  if (F().tickets[P.get("node")]) select(P.get("node"), false);
  if (P.has("launch")) openLaunch();
})();
