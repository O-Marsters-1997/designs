(() => {
  if (window.HP) return;
  const V = window.VIEW.home;
  const { icon, esc, glyph, $, later, toast } = CC;
  const app = document.getElementById("app");
  const done = new Set();
  const queued = new Map();
  const moved = [];

  const inScope = (x) => CC.scope === "all" || x.project === CC.scope;
  const pick = (m) => m[CC.scope];

  function actionBtn(a, item, primary) {
    const key = `${item.id}:${a.label}`;
    if (queued.has(key)) return `<button class="btn btn-sm is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(a.queued)}</button>`;
    const cls = `btn btn-sm ${primary ? "btn-primary" : "btn-secondary"}`;
    if (a.act === "open" || a.act === "href") return `<a class="${cls}" href="${a.href}">${esc(a.label)}</a>`;
    return `<button class="${cls}" data-act="verb" data-id="${item.id}" data-label="${esc(a.label)}">${esc(a.label)}</button>`;
  }

  function needRow(n, i) {
    const title = n.href ? `<a href="${n.href}" class="ni-link">${esc(n.title)}</a>` : `<span>${esc(n.title)}</span>`;
    return `<li class="ni" data-id="${n.id}" data-tone="${n.glyph}">
      <div class="ni-head">${glyph(n.glyph, n.word)}<span class="lr-ref">${esc(n.ref)}</span></div>
      <h3 class="ni-title">${title}</h3>
      <p class="ni-why">${esc(n.reason)}</p>
      <div class="ni-foot"><span class="lr-meta">${n.meta.map((m) => `<span>${esc(m)}</span>`).join("")}</span>
        <span class="ni-actions">${n.actions.map((a, j) => actionBtn(a, n, i === 0 && j === 0)).join("")}</span></div>
    </li>`;
  }

  function runRow(r) {
    return `<li><a href="#" class="lr" data-act="session" data-title="${esc(r.title)}">${glyph("running", r.word || "Running", { hide: true, spin: !r.word })}
      <span class="lr-main"><span class="lr-title"><span>${esc(r.title)}</span><span class="lr-ref">${esc(r.ref)}</span></span>
        <span class="lr-tail mono">${esc(r.tail)}</span></span>
      <span class="lr-trail">${r.unread ? '<span class="rr-dot"><span class="sr">New output</span></span>' : ""}<span>${esc(r.cost)}</span><span class="lr-time">${esc(r.elapsed)}</span></span></a></li>`;
  }

  function nextRow(n) {
    return `<li class="lr" data-id="${n.id}">${glyph(n.glyph, n.word, { hide: true })}
      <span class="lr-main"><span class="lr-title"><span>${esc(n.title)}</span><span class="lr-ref">${esc(n.ref)}</span></span>
        <span class="lr-meta"><span>${esc(queued.has(`${n.id}:Arm`) ? "Armed · launches when #216 merges" : `${n.word} · ${n.detail}`)}</span></span></span>
      <span class="lr-trail">${n.actions.map((a) => actionBtn(a, n, false)).join("")}</span></li>`;
  }

  const empty = (text) => `<li class="empty">${esc(text)}</li>`;

  function render() {
    const needs = V.needs.filter((n) => inScope(n) && !done.has(n.id));
    const running = moved.filter(inScope).concat(V.running.filter(inScope));
    const next = V.next.filter((n) => inScope(n) && !done.has(n.id));
    const u = V.usage;
    $(".ph-sub").textContent = pick(V.sub);
    $(".page-inner").innerHTML = `<div class="page-cols">
      <div>
        <section aria-labelledby="h-needs">
          <div class="sec-head"><h2 id="h-needs">Needs you <span class="sec-count">${pick(V.counts.needs)}</span></h2></div>
          <ul class="list needs">${needs.map(needRow).join("") || empty(V.empty.needs)}</ul>
        </section>
        <section aria-labelledby="h-run">
          <div class="sec-head"><h2 id="h-run">Running <span class="sec-count">${pick(V.counts.running)}</span></h2><span class="sec-aside">Newest output first</span></div>
          <ul class="list">${running.map(runRow).join("") || empty(V.empty.running)}</ul>
        </section>
        <section aria-labelledby="h-next">
          <div class="sec-head"><h2 id="h-next">Up next <span class="sec-count">${pick(V.counts.next)}</span></h2><a class="sec-aside link" href="factory.html">Factory ${icon("right")}</a></div>
          <ul class="list">${next.map(nextRow).join("") || empty(V.empty.next)}</ul>
        </section>
      </div>
      <aside class="home-side" aria-label="Overview">
        <section class="box" aria-labelledby="h-usage">
          <div class="box-head"><h3 id="h-usage">${esc(u.title)}</h3></div>
          <ul class="usage">${u.rows.map((r) => `<li><div class="usage-line"><span>${esc(r.label)}</span><b>${esc(r.value)}</b></div><span class="meter"><span class="meter-fill${r.pct >= 80 ? " is-warn" : ""}" style="width:${r.pct}%"></span></span><span class="usage-sub">${esc(r.sub)}</span></li>`).join("")}</ul>
          <div class="usage-spend"><span>${esc(u.spend.label)}</span><b>${esc(u.spend.value)}</b><span class="usage-sub">${esc(u.spend.sub)}</span></div>
          <p class="usage-note">${esc(u.note)}</p>
        </section>
        <section aria-labelledby="h-feat">
          <div class="sec-head"><h2 id="h-feat">Features in flight</h2></div>
          <ul class="feats">${V.features.filter(inScope).map((f) => `<li><a href="${f.href}" class="feat"><span class="feat-top"><b>${esc(f.title)}</b><span>${esc(f.running)}</span></span><span class="meter"><span class="meter-fill is-done" style="width:${f.pct}%"></span></span><span class="feat-line">${esc(f.line)}</span></a></li>`).join("") || '<li class="empty">No features in flight.</li>'}</ul>
        </section>
        <section aria-labelledby="h-merged">
          <div class="sec-head"><h2 id="h-merged">Recently merged</h2><a class="sec-aside link" href="activity.html">Activity ${icon("right")}</a></div>
          <ul class="merged">${V.merged.filter(inScope).map((m) => `<li>${glyph("done", "Merged", { hide: true })}<span class="merged-title">${esc(m.title)}</span><span class="merged-meta">${esc(m.meta)}</span></li>`).join("") || '<li class="empty">Nothing merged yet.</li>'}</ul>
        </section>
      </aside></div>`;
  }

  function runVerb(id, label) {
    const item = V.needs.concat(V.next).find((x) => x.id === id);
    const a = item.actions.find((x) => x.label === label);
    if (a.act === "toast") return toast(a.toast);
    if (a.act === "confirm") return CC.confirm(V.disarm, () => { queued.set(`${id}:${label}`, true); render(); toast("Disarm queued. The loop drops the armed launch on its next tick."); later(1200, () => { done.add(id); render(); }); });
    queued.set(`${id}:${label}`, true);
    render();
    toast(`${a.verb} queued for ${item.ref}. The loop acts on its next tick.`);
    if (a.stays) return;
    later(1400, () => {
      const row = document.querySelector(`[data-id="${id}"]`);
      const go = () => {
        done.add(id);
        moved.unshift({ id: `${id}-run`, project: item.project, ref: item.ref, title: item.title, tail: a.moves, elapsed: "now", cost: "$0.00" });
        render();
        document.querySelector(".list .lr")?.classList.add("is-arriving");
      };
      if (!row || CC.REDUCE) return go();
      row.classList.add("is-leaving");
      setTimeout(go, 180);
    });
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and sessions"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">${esc(V.title)}</h1><span class="ph-sub"></span></div>
        <div class="ph-actions"><a class="btn btn-secondary" href="feature.html?launch=1">${icon("launch")}<span class="lbl">Launch a feature</span><kbd>C</kbd></a></div></header>
      <div></div>
      <div class="page-scroll"><div class="page-inner"></div></div>
    </main>`;

  CC.boot({
    page: "home",
    onScope: render,
    onAct: (act, t) => {
      if (act === "verb") return runVerb(t.dataset.id, t.dataset.label);
      if (act === "session") return toast(`Opens ${t.dataset.title}. Only #212 has a session in this prototype.`);
    },
  });
  render();
})();
