(() => {
  const V = window.VIEW.projects;
  const { icon, esc, glyph, $, later, toast } = CC;
  const app = document.getElementById("app");
  const repoParam = CC.params.get("repo");

  const projects = V.projects.map((p) => ({ ...p, repos: undefined }));
  const owner = {};
  V.projects.forEach((p) => p.repos.forEach((n) => { owner[n] = p.id; }));
  V.loose.repos.forEach((n) => { owner[n] = ""; });
  const repos = { ...V.repos };
  const patch = new Map();
  const queued = new Map();
  const gone = new Set();
  let query = CC.params.get("q") || "";

  const repo = (n) => ({ ...repos[n], ...patch.get(n) });
  const setPatch = (n, o) => patch.set(n, { ...patch.get(n), ...o });
  const visibleProjects = () => projects.filter((p) => CC.scope === "all" || p.id === CC.scope);
  const namesIn = (id) => Object.keys(owner).filter((n) => owner[n] === id && !gone.has(n));
  const queuedBtn = (key) => `<button class="btn btn-sm is-queued" aria-disabled="true">${glyph("queued", "Queued", { hide: true })}${esc(queued.get(key))}</button>`;
  const btn = (key, act, label, name, cls = "btn-secondary") => (queued.has(key) ? queuedBtn(key) : `<button class="btn btn-sm ${cls}" data-act="${act}" data-repo="${esc(name)}">${esc(label)}</button>`);

  function queue(key, verb, subject, then, ms = 1200) {
    queued.set(key, `${verb} queued`);
    render();
    toast(`${verb} queued for ${subject}. The loop acts on its next tick.`);
    later(ms, () => { queued.delete(key); then(); render(); });
  }

  function refresh(n) { queue(`${n}:refresh`, "Refresh", n, () => setPatch(n, { sync: "Synced just now" })); }
  function recheck(n) {
    const r = repo(n);
    queue(`${n}:recheck`, "Check again", n, () => {
      setPatch(n, { glyph: "running", word: "Checking", state: "syncing", status: "Checking the repo again", sync: "Started just now" });
      later(1600, () => { patch.delete(n); render(); toast(r.recheck.toast); });
    });
  }
  function track(n, project) {
    queue(`${n}:track`, "Track", n, () => {
      repos[n] = V.search.tracked(n, project);
      owner[n] = project;
      gone.delete(n);
      toast(`Tracking ${n}. It shows under ${project || "No project"} while the checks run.`);
    });
  }
  function remove(n) {
    CC.confirm({ title: `Stop tracking ${n}?`, body: "Agents stop launching here and the loop stops syncing its tickets. Running agents finish first. The repo on GitHub is not touched.", risk: V.removeRisk[n] || ["Stops syncing", n], action: "Stop tracking", danger: true },
      () => queue(`${n}:remove`, "Untrack", n, () => {
        gone.add(n);
        if (repoParam === n) location.href = "projects.html";
      }));
  }

  function moveMenu(anchor, n) {
    const opts = projects.map((p) => [p.id, p.name]).concat([["", "No project"]]);
    CC.openPop(anchor, `<div class="pop-title">Move ${esc(n)} to</div>${opts.map(([id, name]) => `<button class="mi" role="menuitemradio" aria-checked="${owner[n] === id}" data-pick="move:${id}"><span class="mi-label">${esc(name)}</span></button>`).join("")}`, (pick) => {
      const id = pick.slice(5);
      if (owner[n] === id) return;
      owner[n] = id;
      render();
      toast(`Moved ${n} to ${id ? projects.find((p) => p.id === id).name : "No project"}.`);
    });
  }

  function repoMenu(anchor, n) {
    const r = repo(n);
    CC.openPop(anchor, `<div role="menu" aria-label="${esc(n)}">
      ${r.state !== "refused" ? `<button class="mi" role="menuitem" data-pick="refresh"><span class="mi-label">Refresh now</span></button>` : `<button class="mi" role="menuitem" data-pick="recheck"><span class="mi-label">Check again</span></button>`}
      <button class="mi" role="menuitem" data-pick="move"><span class="mi-label">Move to project…</span></button>
      <button class="mi" role="menuitem" data-pick="github"><span class="mi-label">Open on GitHub</span>${icon("external")}</button>
      <div class="mi-sep"></div>
      <button class="mi is-danger" role="menuitem" data-pick="remove"><span class="mi-label">Stop tracking…</span></button></div>`, (pick) => {
      if (pick === "refresh") return refresh(n);
      if (pick === "recheck") return recheck(n);
      if (pick === "move") return moveMenu(anchor, n);
      if (pick === "github") return toast(`Opens ${n} on GitHub`);
      if (pick === "remove") return remove(n);
    });
  }

  function projectMenu(anchor, id) {
    const p = projects.find((x) => x.id === id);
    CC.openPop(anchor, `<button class="mi" role="menuitem" data-pick="rename"><span class="mi-label">Rename…</span></button>
      <div class="mi-sep"></div><button class="mi is-danger" role="menuitem" data-pick="delete"><span class="mi-label">Delete project…</span></button>`, (pick) => {
      if (pick === "rename") return renameDialog(p);
      if (p.features) return toast(V.deleteBlocked(p));
      CC.confirm({ title: `Delete ${p.name}?`, body: "Its repos stay tracked and move to No project. Nothing on GitHub changes.", risk: ["Grouping", `${namesIn(p.id).length ? namesIn(p.id).join(", ") : "No repos"}`], action: "Delete project", danger: true }, () => {
        namesIn(p.id).forEach((n) => { owner[n] = ""; });
        projects.splice(projects.indexOf(p), 1);
        render();
        toast(`Deleted ${p.name}.`);
      });
    });
  }

  function renameDialog(p) {
    CC.openModal(`<form class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-t" data-form="rename">
      <div class="dlg-head"><h2 id="dlg-t">Rename ${esc(p.name)}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="dlg-body"><div class="field"><label for="pj-name">Name</label><input class="input" id="pj-name" name="name" required maxlength="40" value="${esc(p.name)}" autocomplete="off"><span class="field-help">Shows in the scope menu and on every page header.</span></div></div>
      <div class="dlg-foot"><button type="button" class="btn btn-quiet" data-act="close">Cancel</button><button class="btn btn-primary">Save</button></div></form>`, "#pj-name");
    $(".modal form").addEventListener("submit", (e) => {
      e.preventDefault();
      p.name = e.target.name.value.trim();
      CC.closeModal();
      render();
      toast(`Renamed to ${p.name}.`);
    });
  }

  function newProjectDialog() {
    const all = Object.keys(owner).filter((n) => !gone.has(n));
    CC.openModal(`<form class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
      <div class="dlg-head"><h2 id="dlg-t">New project</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="dlg-body pj-form">
        <div class="field"><label for="pj-name">Name</label><input class="input" id="pj-name" name="name" required maxlength="40" placeholder="e.g. client-work" autocomplete="off"></div>
        <fieldset class="field pj-pick"><legend class="field-label">Repos</legend>
          ${all.map((n) => `<label class="pj-opt"><input type="checkbox" name="repo" value="${esc(n)}"><span>${esc(n)}</span><span class="pj-opt-from">${esc(owner[n] ? projects.find((p) => p.id === owner[n])?.name || "" : "No project")}</span></label>`).join("")}
          <span class="field-help">A repo belongs to one project. Picking one here moves it.</span></fieldset>
      </div>
      <div class="dlg-foot"><button type="button" class="btn btn-quiet" data-act="close">Cancel</button><button class="btn btn-primary">Create project</button></div></form>`, "#pj-name");
    $(".modal form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = e.target.name.value.trim();
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      if (projects.some((p) => p.id === id)) return toast(`${name} already exists.`);
      projects.push({ id, name, line: "Created just now", features: "" });
      [...e.target.querySelectorAll("[name=repo]:checked")].forEach((b) => { owner[b.value] = id; });
      CC.closeModal();
      render();
      toast(`Created ${name}. Scope to it from the menu at the top of the rail.`);
    });
  }

  function repoRow(n) {
    const r = repo(n);
    const action = r.state === "refused" ? btn(`${n}:recheck`, "recheck", "Check again", n)
      : r.state === "syncing" ? "" : btn(`${n}:refresh`, "refresh", "Refresh", n);
    const busy = queued.has(`${n}:remove`) ? queuedBtn(`${n}:remove`) : action;
    return `<li class="pj-repo" data-state="${r.state}">
      ${glyph(r.glyph, r.word, { hide: true, spin: r.state === "syncing" })}
      <a class="pj-main" href="${r.href}"><span class="pj-name">${esc(n)}</span><span class="pj-status"><b>${esc(r.word)}</b><span>${esc(r.status)}</span></span></a>
      <span class="pj-counts"><span>${esc(r.counts)}</span>${r.wtCount ? `<span>${esc(r.wtCount)}</span>` : ""}</span>
      <span class="pj-sync">${esc(r.sync)}</span>
      <span class="pj-acts">${busy}<button class="icon-btn" data-act="repomenu" data-repo="${esc(n)}" aria-label="More for ${esc(n)}" aria-haspopup="menu" aria-expanded="false">${icon("more")}</button></span>
    </li>`;
  }

  function group(p) {
    const names = namesIn(p ? p.id : "");
    if (!p && !names.length) return "";
    const head = p
      ? `<h2 id="pj-${p.id}">${esc(p.name)}</h2><span class="sec-count">${esc(p.line)}</span><span class="sec-aside"><button class="icon-btn" data-act="projmenu" data-id="${p.id}" aria-label="More for ${esc(p.name)}" aria-haspopup="menu" aria-expanded="false">${icon("more")}</button></span>`
      : `<h2 id="pj-loose">${esc(V.loose.name)}</h2><span class="sec-count">${esc(V.loose.line)}</span>`;
    const body = names.length ? names.map(repoRow).join("") : `<li class="empty"><b>No repos in ${esc(p.name)} yet.</b><span>Move a repo here from its menu, or track a new one above.</span></li>`;
    return `<section aria-labelledby="pj-${p ? p.id : "loose"}"><div class="sec-head">${head}</div><ul class="list">${body}</ul></section>`;
  }

  function searchResults() {
    if (!query) return "";
    const hits = V.search.results.filter((x) => x.name.includes(query.toLowerCase())).slice(0, 6);
    if (!hits.length) return `<div class="list"><div class="empty"><b>No repos on GitHub match “${esc(query)}”.</b><span>Check the owner name, or that this machine's gh login can see the repo.</span></div></div>`;
    return `<ul class="list pj-results" aria-label="Repos found">${hits.map((x) => {
      const live = owner[x.name] !== undefined && !gone.has(x.name) ? repo(x.name) : null;
      const right = live ? glyph(live.glyph, live.word, { spin: live.state === "syncing" })
        : queued.has(`${x.name}:track`) ? queuedBtn(`${x.name}:track`)
          : `<button class="btn btn-sm btn-secondary" data-act="track" data-repo="${esc(x.name)}" data-project="${esc(x.project || "")}">Track</button>`;
      return `<li class="pj-hit">${icon("repo")}${live ? `<a href="${live.href}">${esc(x.name)}</a>` : `<span>${esc(x.name)}</span>`}<span class="pj-hit-r">${right}</span></li>`;
    }).join("")}</ul>`;
  }

  function banners() {
    const out = [];
    const ref = repo("acme/legacy-admin");
    if ((CC.scope === "all" || CC.scope === "acme") && !gone.has("acme/legacy-admin") && ref.state === "refused") {
      out.push(`<div class="banner pj-banner" data-tone="failed" role="alert">${glyph("failed", "Refused", { hide: true })}
        <div class="pj-banner-text"><b>${esc(ref.banner.title)}</b><span>${esc(ref.banner.body)}</span></div>
        <span class="pj-banner-acts">${btn("acme/legacy-admin:recheck", "recheck", "Check again", "acme/legacy-admin", "btn-primary")}<button class="btn btn-sm btn-secondary" data-act="github" data-repo="acme/legacy-admin">Open settings on GitHub</button></span></div>`);
    }
    const ie = V.importError;
    if ((CC.scope === "all" || CC.scope === ie.project) && owner[ie.repo] === undefined) {
      out.push(`<div class="banner pj-banner" data-tone="failed">${glyph("failed", "Failed", { hide: true })}
        <div class="pj-banner-text"><b>${esc(ie.title)}</b><span>${esc(ie.body)}</span></div>
        <span class="pj-banner-acts">${queued.has(`${ie.repo}:track`) ? queuedBtn(`${ie.repo}:track`) : `<button class="btn btn-sm btn-secondary" data-act="track" data-repo="${ie.repo}" data-project="${ie.project}">${esc(ie.action)}</button>`}</span></div>`);
    }
    return out.join("");
  }

  function renderList() {
    $(".ph-sub").textContent = V.sub[CC.scope];
    const groups = visibleProjects().map(group).join("") + (CC.scope === "all" ? group(null) : "");
    $(".page-inner").innerHTML = `${banners()}
      <section class="pj-track" aria-labelledby="h-track"><div class="sec-head"><h2 id="h-track">Track a repo</h2></div>
        <p class="sec-note">${esc(V.purpose)}</p>
        <label class="tree-filter pj-search">${icon("search")}<input id="pj-q" type="search" placeholder="${esc(V.search.placeholder)}" aria-label="Search GitHub repos" autocomplete="off" value="${esc(query)}"><kbd>/</kbd></label>
        <p class="pj-note">${esc(V.search.note)}</p><div class="pj-found">${searchResults()}</div></section>
      ${groups || `<div class="list"><div class="empty"><b>No repos tracked here.</b><span>Track a repo above to start launching agents in it.</span></div></div>`}`;
    $("#pj-q").addEventListener("input", (e) => { query = e.target.value.trim(); $(".pj-found").innerHTML = searchResults(); });
  }

  function miniTicket(t) {
    const title = t.href ? `<a class="tk-title" href="${t.href}">${esc(t.title)}</a>` : `<a class="tk-title" href="#" data-act="session" data-ref="${esc(t.ref)}">${esc(t.title)}</a>`;
    return `<li class="pj-tk">${glyph(t.glyph, t.word, { hide: true, spin: !!t.spin })}
      <div class="tk-main"><div class="lr-title">${title}<span class="lr-ref">${esc(t.ref)}</span></div><div class="tk-reason"><b>${esc(t.word)}</b><span>${esc(t.reason)}</span></div></div>
      <span class="tk-pr">${t.pr ? `<a class="pr-chip" href="#" data-act="pr" data-pr="${esc(t.pr)}">${icon("pr")}${esc(t.pr)}</a>` : ""}</span><span class="tk-age">${esc(t.age)}</span></li>`;
  }

  function offerRow(o, i, n) {
    const key = `${n}:import:${i}`;
    const done = patch.get(key);
    const name = o.href ? `<a class="tk-feature" href="${o.href}">${esc(o.feature)}</a>` : `<span class="pj-name">${esc(o.feature)}</span>`;
    let right = `<span class="pj-muted">${esc(o.state)}</span>`;
    if (o.state === "Available") right = queued.has(key) ? queuedBtn(key) : done ? `<span class="pj-muted">Imported</span><a class="btn btn-sm btn-secondary" href="feature.html?launch=1">${esc(o.ready)}</a>` : `<button class="btn btn-sm btn-secondary" data-act="import" data-repo="${esc(n)}" data-i="${i}">${esc(o.importAs)}</button>`;
    return `<li class="pj-offer">${name}<span class="pj-muted">${esc([o.tickets, o.also, o.note].filter(Boolean).join(" · "))}</span><span class="pj-offer-r">${right}</span></li>`;
  }

  function worktreeRow(w, n) {
    const key = `${w.path}:wt`;
    if (gone.has(key)) return "";
    const act = w.removable ? (queued.has(key) ? queuedBtn(key) : `<button class="btn btn-sm btn-secondary" data-act="rmwt" data-path="${esc(w.path)}" data-ref="${esc(w.ref)}">Remove</button>`) : "";
    return `<li class="pj-wt">${glyph(w.glyph, w.word, { hide: true, spin: w.glyph === "running" })}
      <div class="tk-main"><span class="mono pj-path">${esc(w.path)}</span><span class="tk-reason"><b>${esc(w.word)}</b><span>${esc(w.ref)} · ${esc(w.branch)}</span></span></div>
      <span class="tk-age">${esc(w.size)}</span><span class="pj-wt-act">${act}</span></li>`;
  }

  function renderUntracked() {
    $(".ph-title").textContent = repoParam;
    $(".ph-sub").textContent = "Not tracked";
    const project = repoParam.startsWith("acme/") ? "acme" : "";
    $(".page-inner").innerHTML = `<div class="list"><div class="empty"><b>${esc(repoParam)} isn't tracked.</b><span>Track it to check it and launch agents in it.</span>
      ${queued.has(`${repoParam}:track`) ? queuedBtn(`${repoParam}:track`) : `<button class="btn btn-primary" data-act="track" data-repo="${esc(repoParam)}" data-project="${project}">Track ${esc(repoParam)}</button>`}</div></div>`;
  }

  function renderDetail() {
    if (!repos[repoParam] || gone.has(repoParam)) return renderUntracked();
    const n = repoParam;
    const r = repo(n);
    const pname = owner[n] ? projects.find((p) => p.id === owner[n])?.name : "No project";
    $(".ph-title").textContent = n;
    $(".ph-sub").textContent = `${pname} · ${r.word} · ${r.sync}`;
    $(".ph-actions").innerHTML = `${r.state === "tracked" ? btn(`${n}:refresh`, "refresh", "Refresh", n) : ""}<button class="icon-btn" data-act="repomenu" data-repo="${esc(n)}" aria-label="More for ${esc(n)}" aria-haspopup="menu" aria-expanded="false">${icon("more")}</button>`;
    const banner = r.state === "refused" && repos[n].banner
      ? `<div class="banner pj-banner" data-tone="failed" role="alert">${glyph("failed", "Refused", { hide: true })}<div class="pj-banner-text"><b>${esc(r.banner.title)}</b><span>${esc(r.banner.body)}</span></div>
          <span class="pj-banner-acts">${btn(`${n}:recheck`, "recheck", "Check again", n, "btn-primary")}<button class="btn btn-sm btn-secondary" data-act="github" data-repo="${esc(n)}">Open settings on GitHub</button></span></div>`
      : r.state === "syncing" ? `<div class="box pj-quiet">${glyph("running", r.word, { spin: true })}<span>${esc(r.banner ? r.banner.title : r.status)} ${esc(r.banner ? r.banner.body : "")}</span></div>`
        : r.note ? `<div class="box pj-quiet"><span>${esc(r.note)}</span></div>` : "";
    const kpis = r.kpis ? `<dl class="kpis">${r.kpis.map((k) => `<div class="kpi"><dt>${esc(k.label)}</dt><dd>${esc(k.value)}</dd><div class="kpi-sub">${esc(k.sub)}</div></div>`).join("")}</dl>` : "";
    const tickets = r.tickets?.length ? `<ul class="list">${r.tickets.map(miniTicket).join("")}</ul>` : `<div class="list"><div class="empty">${esc(r.emptyTickets || "No tickets in this repo yet.")}</div></div>`;
    const wts = (r.worktrees || []).map((w) => worktreeRow(w, n)).join("");
    const scopeQ = owner[n] ? `scope=${owner[n]}&` : "scope=all&";
    $(".page-inner").innerHTML = `${banner}<div class="page-cols" data-state="${r.state}"><div>
        ${kpis}
        <section aria-labelledby="h-tk"><div class="sec-head"><h2 id="h-tk">Tickets</h2><span class="sec-count">${esc(r.counts)}</span><a class="sec-aside link" href="tickets.html?${scopeQ}q=${encodeURIComponent(n)}">${esc(r.moreTickets || "Open in Tickets")} ${icon("right")}</a></div>${tickets}</section>
        <section aria-labelledby="h-wt"><div class="sec-head"><h2 id="h-wt">Worktrees</h2><span class="sec-count">${esc(r.wtCount || "None")}</span></div>
          ${wts ? `<ul class="list">${wts}</ul>` : `<div class="list"><div class="empty">No worktrees. Each launch makes one, and it goes after its PR merges.</div></div>`}</section>
        <section aria-labelledby="h-of"><div class="sec-head"><h2 id="h-of">Features labelled here</h2></div>
          ${r.offers?.length ? `<ul class="list">${r.offers.map((o, i) => offerRow(o, i, n)).join("")}</ul>` : `<div class="list"><div class="empty">No feature labels found yet.</div></div>`}</section>
      </div>
      <aside class="pj-side" aria-label="Repo setup">
        <section class="box" aria-labelledby="h-ck"><div class="box-head"><h3 id="h-ck">Checks</h3></div>
          <ul class="pj-checks">${r.checks.map((c) => `<li>${glyph(c.glyph, c.word, { hide: true, spin: c.glyph === "running" })}<span class="pj-ck-l">${esc(c.label)}</span><span class="pj-ck-w">${esc(c.word)}</span><span class="pj-ck-d">${esc(c.detail)}</span></li>`).join("")}</ul></section>
        <section class="box" aria-labelledby="h-pp"><div class="box-head"><h3 id="h-pp">Protected paths</h3><span class="sec-aside">${esc(String(r.protected.length || "None"))}</span></div>
          ${r.protected.length ? `<ul class="protect">${r.protected.map((p) => `<li><span class="mono">${esc(p.path)}</span><span class="rule">${esc(p.rule)}</span></li>`).join("")}</ul>` : `<p class="pj-muted">Read from the settings file once the repo passes its checks.</p>`}</section>
        <section class="box" aria-labelledby="h-st"><div class="box-head"><h3 id="h-st">Settings</h3></div><p class="pj-muted">${esc(r.settingsSource)}</p>
          ${r.settings.length ? `<dl class="pj-settings">${r.settings.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join("")}</dl><button class="link pj-edit" data-act="github" data-repo="${esc(n)}">Edit the settings file on GitHub ${icon("external")}</button>` : ""}</section>
      </aside></div>`;
  }

  const render = () => (repoParam ? renderDetail() : renderList());

  const crumb = repoParam ? `<a class="ph-crumb" href="projects.html">Projects ${icon("chevron")}</a>` : "";
  app.innerHTML = `<aside class="rail" aria-label="Navigation and tickets"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main">${crumb}<h1 class="ph-title">${esc(V.title)}</h1><span class="ph-sub"></span></div>
        <div class="ph-actions">${repoParam ? "" : `<button class="btn btn-secondary" data-act="newproject">${icon("plus")}<span class="lbl">New project</span></button>`}</div></header>
      <div></div>
      <div class="page-scroll"><div class="page-inner"></div></div>
    </main>`;

  CC.boot({
    page: "projects",
    onScope: render,
    onAct: (act, t, e) => {
      const n = t.dataset.repo;
      if (act === "refresh") return refresh(n);
      if (act === "recheck") return recheck(n);
      if (act === "track") return track(n, t.dataset.project);
      if (act === "repomenu") return repoMenu(t, n);
      if (act === "projmenu") return projectMenu(t, t.dataset.id);
      if (act === "newproject") return newProjectDialog();
      if (act === "github") return toast(`Opens ${n} settings on GitHub`);
      if (act === "pr") return toast(`Opens PR ${t.dataset.pr} on GitHub`);
      if (act === "session") return toast(`Opens ${t.dataset.ref}. Only #212 has a ticket page in this prototype.`);
      if (act === "import") {
        const key = `${n}:import:${t.dataset.i}`;
        const o = repo(n).offers[+t.dataset.i];
        return queue(key, "Import", o.feature, () => patch.set(key, true));
      }
      if (act === "rmwt") {
        const key = `${t.dataset.path}:wt`;
        return CC.confirm({ title: `Remove the worktree for ${t.dataset.ref}?`, body: "The PR is merged, so nothing is lost from main. The local branch and its build cache go.", risk: ["Worktree", t.dataset.path], action: "Remove worktree", danger: true },
          () => queue(key, "Removal", t.dataset.ref, () => gone.add(key)));
      }
    },
    onKey: (e) => {
      if (e.key !== "/" || repoParam) return false;
      e.preventDefault();
      $("#pj-q").focus();
      return true;
    },
    keys: [{ title: "Projects", rows: [["/", "Search GitHub to track a repo"]] }],
  });
  render();
})();
