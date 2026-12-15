(() => {
  const V = window.VIEW.factories;
  const C = V.copy;
  const { icon, esc, $ } = CC;
  const app = document.getElementById("app");
  const S = { id: CC.params.get("f") || V.defaultId, compare: CC.params.get("compare") || "" };

  const inScope = () => V.factories.filter((f) => CC.scope === "all" || f.projects.includes(CC.scope));
  const current = () => { const list = inScope(); return list.find((f) => f.id === S.id) || list[0]; };

  function syncUrl() {
    const q = new URLSearchParams(location.search);
    q.set("f", S.id);
    if (S.compare) q.set("compare", S.compare); else q.delete("compare");
    q.delete("scope");
    history.replaceState(null, "", `?${q}`);
  }

  const sec = (id, title, note, body, aside = "", part = "") => `<section class="ins-sec"${part ? ` data-part="${part}"` : ""} aria-labelledby="${id}"><div class="sec-head"><h2 id="${id}">${esc(title)}</h2>${aside}</div>${note ? `<p class="sec-note">${esc(note)}</p>` : ""}${body}</section>`;

  function stepRow(s, i) {
    const facts = s.kind === "agent"
      ? [[C.model, s.model], [C.tools, s.tools], [C.prompt, s.prompt, true], [C.handoff, s.handoff], [C.session, s.session]]
      : [[C.command, s.cmd, true]];
    return `<li class="fy-step" data-kind="${s.kind}">
      <span class="fy-n">${i + 1}</span>
      <div class="fy-step-main"><div class="lr-title"><span class="mono">${esc(s.name)}</span><span class="flag">${icon(s.kind === "agent" ? "agent" : "terminal")}${esc(s.kindLabel)}</span>${s.note ? `<span class="fy-note">${esc(s.note)}</span>` : ""}</div>
        <dl class="fy-facts">${facts.map(([k, v, mono]) => `<div><dt>${esc(k)}</dt><dd${mono ? ' class="mono"' : ""}>${esc(v)}</dd></div>`).join("")}</dl></div></li>`;
  }

  function stepBars(steps, cmp) {
    return `<ul class="ins-stages fy-bars">${steps.map((s) => `<li><div class="usage-line"><span class="mono">${esc(s.name)}</span><b>${cmp ? `<span class="ins-dim">${esc(s.prev)} →</span> ` : ""}${esc(s.spend)} <span class="ins-dim">${esc(s.dur)}</span></b></div>
      ${cmp ? `<span class="meter" aria-hidden="true"><span class="meter-fill fy-prev" style="width:${s.prevWidth}%"></span></span>` : ""}
      <span class="meter" aria-hidden="true"><span class="meter-fill ${cmp ? "fy-now" : "ins-fill"}" style="width:${s.width}%"></span></span></li>`).join("")}</ul>`;
  }

  const srTable = (caption, heads, rows) => `<table class="sr"><caption>${esc(caption)}</caption><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

  function perf(f) {
    const cmp = f.compare[S.compare];
    const options = Object.keys(f.compare);
    const picker = options.length
      ? `<div class="seg" role="group" aria-label="${esc(C.compareWith)}"><button data-act="compare" data-id="" aria-pressed="${!cmp}">${esc(C.none)}</button>${options.map((h) => `<button class="mono" data-act="compare" data-id="${h}" aria-pressed="${S.compare === h}">${esc(h)}</button>`).join("")}</div>`
      : "";
    const aside = picker ? `<span class="sec-aside"><span>${esc(C.compareWith)}</span>${picker}</span>` : `<span class="sec-aside">${esc(C.noCompare)}</span>`;
    const kpis = `<dl class="kpis" style="--kpi-cols:${f.perf.kpis.length}">${f.perf.kpis.map((k) => `<div class="kpi"><dt>${esc(k.label)}</dt><dd>${esc(k.value)}</dd><div class="kpi-sub">${esc(k.sub)}</div></div>`).join("")}</dl>`;
    const table = cmp ? `<div class="box ins-tbox" data-component="FactoryCompare"><div class="box-head fy-cmp-head"><h3>${esc(cmp.title)}</h3><span class="sec-aside">${esc(cmp.note)}</span></div><div class="ins-scroll"><table class="tbl"><thead><tr>${cmp.heads.map((h, i) => `<th scope="col"${i ? ' class="num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${cmp.rows.map((r) => `<tr><th scope="row">${esc(r.label)}</th><td class="num">${esc(r.was)}</td><td class="num fy-nowcell">${esc(r.now)}</td><td class="num fy-delta">${esc(r.delta)}</td></tr>`).join("")}</tbody></table></div></div>` : "";
    const steps = cmp ? cmp.steps : f.perf.steps;
    const legend = cmp ? `<div class="legend"><span><i class="is-box" style="--c:var(--color-chart-2)"></i><span class="mono">${esc(cmp.legend[0])}</span></span><span><i class="is-box" style="--c:var(--chart-3)"></i><span class="mono">${esc(cmp.legend[1])}</span></span></div>` : "";
    const bars = `<div class="box" data-part="by-step"><div class="box-head"><h3>${esc(C.byStep)}</h3>${legend ? `<span class="sec-aside">${legend}</span>` : ""}</div>${stepBars(steps, !!cmp)}<p class="usage-note">${esc(cmp ? cmp.stepsNote : f.perf.stepsNote)}</p>
      ${srTable(C.byStep, cmp ? ["Step", cmp.legend[0], cmp.legend[1], "Time"] : ["Step", "Spend", "Time"], steps.map((s) => (cmp ? [s.name, s.prev, s.spend, s.dur] : [s.name, s.spend, s.dur])))}</div>`;
    return sec("h-perf", C.perf, "", `<div class="fy-perf">${cmp ? table : kpis}${bars}</div>`, aside, "performance");
  }

  function side(f) {
    const rules = `<section class="box" data-part="rules" aria-labelledby="h-rules"><div class="box-head"><h3 id="h-rules">${esc(C.rules)}</h3></div>
      <dl class="fy-rules">${f.rules.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>`;
    const bindings = `<section class="box" data-component="FactoryBindings" aria-labelledby="h-bind"><div class="box-head"><h3 id="h-bind">${esc(C.bindings)}</h3></div>
      <ul class="fy-binds">${f.bindings.map((b) => `<li><span class="flag">${esc(b.level)}</span><span class="fy-bind-t">${esc(b.target)}</span><span class="usage-sub">${esc(b.note)}</span></li>`).join("")}</ul>
      <p class="usage-note">${esc(C.bindingsNote)}</p></section>`;
    const versions = `<section class="box" data-component="FactoryVersions" aria-labelledby="h-ver"><div class="box-head"><h3 id="h-ver">${esc(C.versions)}</h3></div>
      <ul class="fy-vers">${f.versions.map((v) => `<li${v.current ? ' aria-current="true"' : ""}><div class="usage-line"><span class="mono">${esc(v.hash)}${v.current ? ` <span class="flag">${esc(C.current)}</span>` : ""}</span><b>${esc(v.tickets)}</b></div><span class="usage-sub">${esc(v.built)} · ${esc(v.change)}</span></li>`).join("")}</ul></section>`;
    return `<aside class="fy-side" aria-label="Rules, bindings and versions">${rules}${bindings}${versions}</aside>`;
  }

  function render() {
    const list = inScope();
    $(".ph-sub").textContent = V.sub[CC.scope];
    const f = current();
    $(".ph-tabs").innerHTML = list.map((x) => `<button class="tab" role="tab" aria-selected="${x === f}" data-act="pick" data-id="${x.id}">${icon("factory")}${esc(x.name)}<span class="tab-count mono">${esc(x.hash)}</span></button>`).join("");
    const inner = $(".page-inner");
    if (!f) { inner.innerHTML = `<div class="box empty"><b>${esc(C.empty)}</b></div>`; return; }
    if (S.compare && !f.compare[S.compare]) S.compare = "";
    const steps = sec("h-steps", C.steps, C.stepsNote, `<ol class="list fy-steps" data-component="FactoryStepList">${f.steps.map(stepRow).join("")}</ol>`, `<span class="sec-aside"><span class="mono">${esc(f.name)} · ${esc(f.hash)}</span></span>`);
    inner.innerHTML = `<p class="fy-line">${esc(f.line)}</p><div class="page-cols"><div>${steps}${perf(f)}</div>${side(f)}</div>`;
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and tickets"></aside>
    <main class="page" data-component="FactoriesPage">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">${esc(V.title)}</h1><span class="ph-sub"></span></div>
        <div class="ph-actions"></div></header>
      <div class="ph-tabs fy-tabs" role="tablist" aria-label="Factories"></div>
      <div class="page-scroll"><div class="page-inner fy-page" role="tabpanel"></div></div>
    </main>`;

  CC.boot({
    page: "factories",
    onScope: render,
    onAct: (act, t) => {
      if (act === "pick") { S.id = t.dataset.id; S.compare = ""; syncUrl(); return render(); }
      if (act === "compare") { S.compare = t.dataset.id; syncUrl(); return render(); }
    },
  });
  render();
})();
