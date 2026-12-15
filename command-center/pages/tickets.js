(() => {
  if (window.HP) return;
  const V = window.VIEW.tickets;
  const { icon, esc, glyph, $, later, toast } = CC;
  const app = document.getElementById("app");
  const P = CC.params;
  const ui = {
    tab: V.tabs.some((t) => t.id === P.get("tab")) ? P.get("tab") : "all",
    group: P.get("group") === "feature" ? "feature" : "state",
    q: P.get("q") || "",
    sel: new Set(),
  };
  const queued = new Map();
  const patch = new Map();
  const fresh = new Set();

  const view = (t) => ({ ...t, ...patch.get(t.id) });
  const byId = (id) => view(V.tickets.find((t) => t.id === id));
  const inScope = (t) => CC.scope === "all" || t.project === CC.scope;
  const matches = (t) => !ui.q || `${t.title} ${t.ref} ${t.featureTitle} ${t.repo}`.toLowerCase().includes(ui.q.toLowerCase());
  const shown = () => V.tickets.map(view).filter((t) => inScope(t) && (ui.tab === "all" || t.tab === ui.tab) && matches(t));

  function verbBtn(t, v, i) {
    if (queued.has(t.id)) return i ? "" : `<button class="btn btn-sm is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(queued.get(t.id))}</button>`;
    if (v.kind === "link") return `<a class="btn btn-sm btn-secondary" href="${v.href}">${esc(v.label)}</a>`;
    return `<button class="btn btn-sm btn-secondary" data-act="verb" data-id="${t.id}" data-i="${i}">${esc(v.label)}</button>`;
  }

  function row(t) {
    const title = t.href
      ? `<a class="tk-title" href="${t.href}">${esc(t.title)}</a>`
      : `<a class="tk-title" href="#" data-act="session" data-ref="${esc(t.ref)}">${esc(t.title)}</a>`;
    const box = t.select && !patch.has(t.id)
      ? `<input type="checkbox" class="tk-box" data-act="sel" data-id="${t.id}" aria-label="Select ${esc(t.ref)}"${ui.sel.has(t.id) ? " checked" : ""}>`
      : "";
    return `<li class="tk${ui.sel.has(t.id) ? " is-selected" : ""}${fresh.has(t.id) ? " is-arriving" : ""}" data-id="${t.id}">
      <span class="tk-chk">${box}</span>
      ${glyph(t.glyph, t.word, { hide: true, spin: !!t.spin })}
      <div class="tk-main"><div class="lr-title">${title}<span class="lr-ref">${esc(t.ref)}</span></div>
        <div class="tk-reason"><b>${esc(t.word)}</b><span>${esc(t.reason)}</span></div></div>
      <div class="tk-where"><a class="tk-feature" href="${t.featureHref}">${esc(t.featureTitle)}</a><span>${esc(t.repo)}</span></div>
      <span class="tk-pr">${t.pr ? `<a class="pr-chip" href="#" data-act="pr" data-pr="${esc(t.pr)}">${icon("pr")}${esc(t.pr)}</a>` : ""}</span>
      <span class="tk-age"><span class="sr">Updated </span>${esc(t.age)}</span>
      <span class="tk-verbs">${t.verbs.map((v, i) => verbBtn(t, v, i)).join("")}</span>
    </li>`;
  }

  function emptyState() {
    if (ui.q) return `<div class="list"><div class="empty"><b>${esc(V.search.none)} “${esc(ui.q)}”.</b><span>Search covers title, ref, feature and repo in this scope.</span><button class="btn btn-sm btn-secondary" data-act="clearq">Clear the filter</button></div></div>`;
    const [head, next] = V.tabs.find((t) => t.id === ui.tab).empty;
    return `<div class="list"><div class="empty"><b>${esc(head)}</b><span>${esc(next)}</span><button class="btn btn-sm btn-secondary" data-act="tab" data-tab="all">Show all tickets</button></div></div>`;
  }

  function stateGroups(ts) {
    return V.tabs.filter((tab) => tab.id !== "all").map((tab) => {
      const rows = ts.filter((t) => t.tab === tab.id);
      if (!rows.length) return "";
      const count = ui.q ? "" : `<span class="sec-count">${V.counts[tab.id][CC.scope]}</span>`;
      return `<section aria-labelledby="g-${tab.id}"><div class="sec-head"><h2 id="g-${tab.id}">${esc(tab.label)} ${count}</h2></div>
        <ul class="list tk-list">${rows.map(row).join("")}</ul></section>`;
    }).join("");
  }

  function featureGroups(ts) {
    return V.features.map((f) => {
      const rows = ts.filter((t) => t.feature === f.id);
      if (!rows.length) return "";
      return `<section aria-labelledby="g-${f.id}"><div class="sec-head"><h2 id="g-${f.id}"><a class="tk-fhead" href="${f.href}">${esc(f.title)}</a></h2>
        <span class="sec-count">${esc(f.project)}</span><span class="sec-aside">${esc(f.line)}</span></div>
        <ul class="list tk-list">${rows.map(row).join("")}</ul></section>`;
    }).join("");
  }

  function selBar() {
    const picks = [...ui.sel].map(byId);
    if (!picks.length) return "";
    const now = picks.filter((t) => t.select === "launch").length;
    const arm = picks.length - now;
    const label = [now && `Launch ${now} ready`, arm && `${now ? "arm" : "Arm"} ${arm} blocked`].filter(Boolean).join(" · ");
    return `<div class="tk-selbar" role="region" aria-label="Selection">
      <span class="tk-sel-n" aria-live="polite">${picks.length} selected</span><span class="tk-sel-hint">${esc(V.selection.hint)}</span>
      <button class="btn btn-sm btn-quiet" data-act="selclear">Clear</button>
      <button class="btn btn-sm btn-primary" data-act="sellaunch">${esc(label)}</button></div>`;
  }

  function render() {
    const ts = shown();
    $(".ph-sub").textContent = V.sub[CC.scope];
    $(".ph-tabs").innerHTML = `<div class="tk-tabs" role="tablist" aria-label="Filter by state">${V.tabs.map((t) => `<button class="tab" role="tab" aria-selected="${t.id === ui.tab}" data-act="tab" data-tab="${t.id}">${esc(t.label)}<span class="tab-count">${V.counts[t.id][CC.scope]}</span></button>`).join("")}</div>`;
    $(".tk-body").innerHTML = ts.length ? (ui.group === "feature" ? featureGroups(ts) : stateGroups(ts)) : emptyState();
    $(".tk-seg").innerHTML = V.groups.map((g) => `<button role="radio" aria-checked="${g.id === ui.group}" data-act="group" data-group="${g.id}">${esc(g.label)}</button>`).join("");
    $(".tk-sel").innerHTML = selBar();
    fresh.clear();
  }

  function queue(t, v) {
    ui.sel.delete(t.id);
    queued.set(t.id, v.queued);
    render();
    toast(`${v.label} queued for ${t.ref}. The loop acts on its next tick.`);
    later(1200, () => {
      queued.delete(t.id);
      patch.set(t.id, { ...patch.get(t.id), ...v.next });
      fresh.add(t.id);
      render();
    });
  }

  function runVerb(id, i) {
    const t = byId(id);
    const v = t.verbs[i];
    if (v.kind === "toast") return toast(v.toast);
    if (v.kind === "confirm") return CC.confirm(v.confirm, () => queue(t, v));
    queue(t, v);
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and tickets"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">${esc(V.title)}</h1><span class="ph-sub"></span></div>
        <div class="ph-actions"><a class="btn btn-secondary" href="feature.html?launch=1">${icon("launch")}<span class="lbl">Launch a feature</span><kbd>C</kbd></a></div></header>
      <nav class="ph-tabs"></nav>
      <div class="page-scroll"><div class="page-inner tk-page">
        <div class="toolbar"><label class="tree-filter">${icon("search")}<input id="tk-q" type="search" placeholder="${esc(V.search.placeholder)}" aria-label="Filter tickets" autocomplete="off" value="${esc(ui.q)}"><kbd>/</kbd></label>
          <span class="spacer"></span><span class="tk-group-label" id="tk-group-l">Group by</span><div class="seg tk-seg" role="radiogroup" aria-labelledby="tk-group-l"></div></div>
        <div class="tk-body"></div>
        <div class="tk-sel"></div>
      </div></div>
    </main>`;

  $("#tk-q").addEventListener("input", (e) => { ui.q = e.target.value.trim(); render(); });

  CC.boot({
    page: "tickets",
    onScope: () => { ui.sel.clear(); render(); },
    onAct: (act, t) => {
      if (act === "verb") return runVerb(t.dataset.id, +t.dataset.i);
      if (act === "tab") { ui.tab = t.dataset.tab; return render(); }
      if (act === "group") { ui.group = t.dataset.group; return render(); }
      if (act === "clearq") { ui.q = ""; $("#tk-q").value = ""; return render(); }
      if (act === "session") return toast(`Opens ${t.dataset.ref}. Only #212 has a ticket page in this prototype.`);
      if (act === "pr") return toast(`Opens PR ${t.dataset.pr} on GitHub`);
      if (act === "sel") { if (t.checked) ui.sel.add(t.dataset.id); else ui.sel.delete(t.dataset.id); return render(); }
      if (act === "selclear") { ui.sel.clear(); return render(); }
      if (act === "sellaunch") {
        const picks = [...ui.sel].map(byId);
        ui.sel.clear();
        picks.forEach((p) => queued.set(p.id, p.select === "launch" ? "Launch queued" : "Arm queued"));
        render();
        toast(`Queued for ${picks.map((p) => p.ref).join(", ")}. The loop acts on its next tick.`);
        later(1200, () => picks.forEach((p) => {
          queued.delete(p.id);
          patch.set(p.id, p.verbs[0].next);
          fresh.add(p.id);
          render();
        }));
      }
    },
    onKey: (e) => {
      if (e.key !== "/") return false;
      e.preventDefault();
      $("#tk-q").focus();
      return true;
    },
    keys: [{ title: "Tickets", rows: [["/", "Filter tickets"], ["Esc", "Leave the filter"]] }],
  });
  render();
})();
