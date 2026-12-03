(() => {
  const { TICKETS, FEATURES, PROJECTS, LABEL, byKey, feature, project, ticketsOf, icon, glyph, avatar, toast } = CC;
  const { st, pages } = APP;
  const main = () => APP.main;

  const VARIANTS = [["A", "Projects page · checkboxes"], ["B", "Launch-led · select mode"], ["C", "Feature-led · keyboard"]];
  const USAGES = [["none", "no reading"], ["stale", "stale reading"], ["live", "live reading"]];
  const q0 = new URLSearchParams(location.search);
  st.pv = VARIANTS.some(([k]) => k === q0.get("variant")) ? q0.get("variant") : "A";
  st.usage = USAGES.some(([k]) => k === q0.get("usage")) ? q0.get("usage") : "none";
  st.pick = new Set();
  const NONE = { id: null, name: "No project", hue: 0 };

  const GH = {
    "search-v2": { project: "acme", title: "Search v2", repos: ["acme/web", "acme/api"], tickets: [
      ["acme/web", "#31", "Index the product catalogue", []],
      ["acme/web", "#32", "Search results page", ["#31"]],
      ["acme/api", "#14", "Search endpoint", []],
      ["acme/api", "#15", "Rank results by recency", ["#14"]],
    ] },
    digest: { project: "job-scraper", title: "Weekly digest", repos: ["olly/job-scraper"], tickets: [
      ["olly/job-scraper", "#50", "Collect the week's matches", []],
      ["olly/job-scraper", "#51", "Render the digest email", ["#50"]],
      ["olly/job-scraper", "#52", "Schedule the Monday send", ["#51"]],
    ] },
  };
  Object.entries(GH).forEach(([id, g]) => FEATURES.push({ id, project: g.project, title: g.title, launched: "not launched" }));
  const imported = {};
  const unimported = (f) => (GH[f.id] ? GH[f.id].repos.filter((r) => !(imported[f.id] || []).includes(r)) : []);
  const launchable = (t) => t.s === "ready" || (t.s === "blocked" && !t.armed);
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  function importFrom(fid, repos, then) {
    st.importing = { fid, repos };
    APP.render();
    setTimeout(() => {
      const add = GH[fid].tickets.filter(([r]) => repos.includes(r));
      add.forEach(([repo, ref, title, deps]) => TICKETS.push({
        updated: 0, feature: fid, repo, ref, title, key: repo + ref,
        ...(deps.length ? { s: "blocked", blockedBy: deps.map((d) => repo + d), reason: "Blocked", detail: "not yet merged" }
          : { s: "ready", reason: "Ready to launch", detail: "No blockers" }),
      }));
      imported[fid] = [...(imported[fid] || []), ...repos];
      st.importing = null;
      st.open.add(fid);
      toast(`Imported ${plural(add.length, "ticket")} from ${repos.join(", ")}`);
      if (then) then(add.map(([repo, ref]) => byKey(repo + ref))); else APP.render();
    }, 1400);
  }

  function launchNow(ts) {
    ts.forEach((t) => {
      if (t.s === "ready") Object.assign(t, { s: "running", reason: "Agent running", elapsed: 0, last: "Starting in a fresh worktree from origin/main", verbs: ["Kill"], tokens: 0 });
      else t.armed = true;
    });
  }

  const U = CC.USAGE;
  const AGE = { none: "never", stale: "3h ago", live: "2m ago" };

  function railUsage() {
    const s = st.usage, base = `class="cc-usage pp-usage" href="#/insights"`;
    if (st.pv === "B") {
      return `<a ${base} title="Account usage from Claude Code's statusline"><span class="pp-line">${icon("clock", "icon icon-sm")}${s === "none" ? "Usage · no reading"
        : `5h <b>${U.fiveHour.pct}%</b> · week <b>${U.weekly.pct}%</b>${s === "stale" ? `<span class="meta">· 3h old</span>` : ""}`}</span></a>`;
    }
    if (st.pv === "C") {
      const cell = (l, g) => `<span>${l}</span><div class="meter${s === "none" ? " pp-empty" : ""}"><span style="width:${s === "none" ? 0 : g.pct}%"></span></div><span class="meta">${s === "none" ? "—" : `${g.pct}%`}</span>`;
      return `<a ${base}>${cell("5h", U.fiveHour)}${cell("Week", U.weekly)}<span class="pp-src"><i data-src="${s}"></i>${s === "none" ? "No reading · statusline silent" : `Statusline · ${AGE[s]}`}</span></a>`;
    }
    const cell = (l, g) => (s === "none" ? `<span>${l}</span><span class="pp-noread">no reading</span>`
      : `<span>${l}</span><div class="meter${s === "stale" ? " pp-stale" : ""}"><span style="width:${g.pct}%"></span></div><span class="meta">${g.pct}%</span>`);
    return `<a ${base}>${cell("5h", U.fiveHour)}${cell("Week", U.weekly)}${s === "stale" ? `<span class="pp-noread">read 3h ago</span>` : ""}</a>`;
  }

  function insightLimits() {
    const s = st.usage;
    const meter = (g, cls = "") => `<div class="meter${cls}"><span style="width:${g.pct}%"></span></div>`;
    if (st.pv === "B") {
      if (s === "none") return `<div class="cc-empty pp-limits-empty">${icon("clock")}<b>No usage reading yet</b><span>cc reads account-wide usage from Claude Code's statusline. It shows here after any Claude Code session on this machine, whether cc started it or you did.</span></div>`;
      return `${s === "stale" ? `<div class="cc-note">${icon("clock", "icon icon-sm")}<span>Last read 3h ago. The five-hour window may have reset since; it refreshes with the next Claude Code session.</span></div>` : ""}
        <div class="cc-limits">${[["Five-hour window", U.fiveHour], ["Weekly", U.weekly]].map(([l, g]) => `<div class="cc-limit"><span>${l}</span>${meter(g, s === "stale" ? " pp-stale" : "")}<b>${g.pct}%</b><span class="meta">${s === "stale" ? "as of 3h ago" : `resets ${g.resets}`}</span></div>`).join("")}</div>`;
    }
    if (st.pv === "C") {
      const row = (l, g) => `<tr><th scope="row">${l}</th><td>${s === "none" ? `<div class="meter pp-empty"><span></span></div>` : meter(g, s === "stale" ? " pp-stale" : "")}</td><td class="num">${s === "none" ? "—" : `<b>${g.pct}%</b>`}</td><td class="meta">${s === "none" ? "unknown" : g.resets}</td></tr>`;
      return `<div class="cc-table-wrap"><table class="cc-table pp-limtable"><thead><tr><th>Window</th><th>Used</th><th class="num">%</th><th>Resets</th></tr></thead>
        <tbody>${row("Five-hour", U.fiveHour)}${row("Weekly", U.weekly)}</tbody></table></div>
        <ul class="pp-sources">
          <li><i data-src="${s}"></i><b>Claude Code statusline</b><span class="meta">account-wide, every session · last read ${AGE[s]}</span></li>
          <li><i data-src="stale"></i><b>cc run logs</b><span class="meta">cc's own runs only · last line 6h ago</span></li>
          <li class="pp-parse">${glyph("failed")}<span>One rate-limit line didn't parse, 14m ago: <span class="code">unknown field "overageStatus"</span></span></li>
        </ul>`;
    }
    const lim = (l, g) => (s === "none" ? `<div class="cc-limit"><span>${l}</span><span class="pp-noread">No reading</span><b>—</b><span class="meta">reset unknown</span></div>`
      : `<div class="cc-limit"><span>${l}</span>${meter(g, s === "stale" ? " pp-stale" : "")}<b>${g.pct}%</b><span class="meta">${s === "stale" ? "as of 3h ago" : `resets ${g.resets}`}</span></div>`);
    const note = { none: "No reading yet. cc reads account-wide usage from Claude Code's statusline, so any session on this machine updates it, cc's or yours.",
      stale: "The last reading is 3h old, so the five-hour window may have reset. It refreshes with the next Claude Code session.",
      live: "Account-wide, read 2m ago from Claude Code's statusline." }[s];
    return `<div class="cc-limits">${lim("Five-hour window", U.fiveHour)}${lim("Weekly", U.weekly)}<p class="pp-limit-note">${note}</p></div>`;
  }

  function pickBar() {
    const sel = [...st.pick].map(byKey), n = sel.length;
    const now = sel.filter((t) => t.s === "ready").length, arm = n - now;
    const label = [now && `Launch ${now} now`, arm && `arm ${arm}`].filter(Boolean).join(" · ").replace(/^arm/, "Arm");
    const go = `<a class="btn btn-primary btn-sm" href="#/launch?tickets=${encodeURIComponent([...st.pick].join(","))}">${label}${st.pv === "C" ? " <kbd>L</kbd>" : ""}</a>`;
    const feats = new Set(sel.map((t) => t.feature));
    const where = feats.size > 1 ? `across ${feats.size} features` : n ? feature(sel[0].feature).title : "";
    if (st.pv === "A") return n ? `<div class="pp-bar" role="region" aria-label="Selection"><b>${n} selected</b><span class="meta">${where}</span><button class="btn btn-ghost btn-sm" type="button" data-act="pick-clear">Clear</button>${go}</div>` : "";
    if (st.pv === "B") {
      return st.selecting
        ? `<div class="pp-tools is-on"><b>${n ? `${n} selected` : "Select tickets to launch"}</b><span class="meta">${n ? where : "Click rows · shift-click for a range"}</span><button class="btn btn-ghost btn-sm" type="button" data-act="select-mode">Cancel</button>${n ? go : ""}</div>`
        : `<div class="pp-tools"><button class="btn btn-sm" type="button" data-act="select-mode">${icon("check", "icon icon-sm")}Select</button></div>`;
    }
    return `<div class="pp-tools pp-keys${n ? " is-on" : ""}">${n ? `<b>${n} selected</b><span class="meta">${where}</span>` : ""}<span class="meta pp-hint"><kbd>J</kbd><kbd>K</kbd> move · <kbd>X</kbd> select · <kbd>⇧</kbd>click range · <kbd>Esc</kbd> clear</span>${n ? go : ""}</div>`;
  }

  function syncPick() {
    const b = main().querySelector(".pp-board");
    if (!b) return;
    b.classList.toggle("is-selecting", !!st.selecting);
    b.querySelectorAll(".pp-row").forEach((r) => {
      const on = st.pick.has(r.dataset.row);
      r.classList.toggle("is-picked", on);
      r.classList.toggle("is-cursor", st.cursor === r.dataset.row);
      const cb = r.querySelector("[data-pick]");
      if (cb) cb.checked = on;
    });
    b.querySelectorAll("[data-act=pick-group]").forEach((btn) => { btn.textContent = groupKeys(btn).every((k) => st.pick.has(k)) ? "Clear" : "Select all"; });
    const slot = main().querySelector(".pp-barslot");
    if (slot) slot.innerHTML = pickBar();
  }

  function groupKeys(btn) {
    const keys = [];
    for (let el = btn.closest(".cc-bgroup").nextElementSibling; el && el.classList.contains("pp-row"); el = el.nextElementSibling) {
      if (launchable(byKey(el.dataset.row))) keys.push(el.dataset.row);
    }
    return keys;
  }

  function togglePick(key, range) {
    const t = byKey(key);
    if (!launchable(t)) { syncPick(); return toast(`${t.ref} is ${(t.armed ? "armed" : LABEL[t.s]).toLowerCase()}; only ready or unarmed blocked tickets launch`); }
    const on = !st.pick.has(key);
    let keys = [key];
    if (range && st.anchor) {
      const all = [...main().querySelectorAll(".pp-row")].map((r) => r.dataset.row);
      const [a, b] = [all.indexOf(st.anchor), all.indexOf(key)].sort((x, y) => x - y);
      if (a >= 0) keys = all.slice(a, b + 1).filter((k) => launchable(byKey(k)));
    }
    keys.forEach((k) => (on ? st.pick.add(k) : st.pick.delete(k)));
    st.anchor = key;
    syncPick();
  }

  function enhance(board) {
    if (!board) return;
    board.classList.add("pp-board", `pp-v${st.pv}`);
    board.querySelectorAll("a.cc-brow").forEach((a) => {
      const key = decodeURIComponent(a.getAttribute("href").slice(4));
      const row = document.createElement("div");
      row.className = "pp-row";
      row.dataset.row = key;
      a.replaceWith(row);
      row.append(a);
      if (st.pv !== "C") row.insertAdjacentHTML("afterbegin", `<span class="pp-box">${launchable(byKey(key)) ? `<input type="checkbox" data-pick="${key}" aria-label="Select ${byKey(key).ref} ${byKey(key).title}">` : ""}</span>`);
    });
    if (st.pv !== "C") {
      board.querySelectorAll(".cc-bgroup").forEach((g) => {
        if (/^(Ready to launch|Blocked)/.test(g.textContent)) g.insertAdjacentHTML("beforeend", `<button class="pp-groupsel" type="button" data-act="pick-group">Select all</button>`);
      });
    }
    board.insertAdjacentHTML("beforebegin", `<div class="pp-barslot">${pickBar()}</div>`);
    syncPick();
  }

  function launchSet(keys) {
    const ts = keys.map(byKey).filter((t) => t && launchable(t));
    if (!st.setSel || st.setSel.src !== keys.join()) st.setSel = { src: keys.join(), keys: new Set(ts.map((t) => t.key)) };
    const fids = [...new Set(ts.map((t) => t.feature))];
    const body = fids.map((fid) => {
      const f = feature(fid), p = project(f.project);
      return `<fieldset class="cc-cands"><legend>${avatar(p)} ${f.title}<span class="meta">${p.name}</span></legend>${ts.filter((t) => t.feature === fid).map((t) => `<label class="cc-cand">
        <input type="checkbox" data-sp="${t.key}" ${st.setSel.keys.has(t.key) ? "checked" : ""}>${glyph(t.s)}<span class="mono">${t.ref}</span><span class="cc-cand-t">${t.title}</span>
        <span class="meta">${t.s === "ready" ? t.repo : `on unlock, after ${t.blockedBy.map((k) => byKey(k).ref).join(", ")}`}</span></label>`).join("")}</fieldset>`;
    }).join("");
    return `<div class="cc-scrim" data-close></div><form class="cc-dialog cc-dialog-launch" role="dialog" aria-modal="true" aria-labelledby="dlg-t" data-form="launch-set">
      <div class="cc-dialog-head"><h2 id="dlg-t">Launch ${plural(ts.length, "selected ticket")}</h2><button class="btn btn-ghost btn-sm btn-icon" type="button" aria-label="Close" data-close>${icon("x", "icon icon-sm")}</button></div>
      <div class="cc-dialog-body"><p class="pp-sub">From your selection${fids.length > 1 ? ` across ${fids.length} features` : ""}. Ready tickets launch now; blocked ones arm.</p>${body || `<div class="cc-empty"><b>Nothing to launch</b><span>The selection has no ready or unarmed tickets left.</span></div>`}</div>
      <div class="cc-dialog-foot"><div class="cc-dialog-actions"><button class="btn btn-ghost" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" data-set-btn ${st.setSel.keys.size ? "" : "disabled"}>${setLabel()}</button></div></div>
    </form>`;
  }
  function setLabel() {
    const sel = [...st.setSel.keys].map(byKey), now = sel.filter((t) => t.s === "ready").length, arm = sel.length - now;
    return [now && `Launch ${now} now`, arm && `arm ${arm}`].filter(Boolean).join(" · ").replace(/^arm/, "Arm") || "Select tickets to launch";
  }

  const RG = { ready: "done", refused: "failed", pending: "running" };
  const swatches = (cur = 1) => `<fieldset class="cc-hues"><legend class="sr-only">Colour</legend>${[1, 2, 3].map((h) => `<label><input type="radio" name="hue" value="${h}" ${cur === h ? "checked" : ""}><span class="avatar" data-hue="${h}"><span class="sr-only">Colour ${h}</span>${["T", "O", "S"][h - 1]}</span></label>`).join("")}</fieldset>`;
  const moveSelect = (r) => `<label class="cc-select cc-select-sm"><span class="sr-only">Project of ${r.name}</span><select data-pmove="${r.name}">
    ${PROJECTS.map((p) => `<option value="${p.id}" ${r.project === p.id ? "selected" : ""}>${p.name}</option>`).join("")}<option value="" ${r.project ? "" : "selected"}>No project</option></select>${icon("down", "icon icon-sm")}</label>`;
  const projForm = (attrs, p, extra = "") => `<form class="pp-pform" data-form="pp-proj" ${attrs}>
    <div class="field"><label for="pp-n">Name</label><input id="pp-n" class="input" name="name" required maxlength="40" value="${p ? p.name : ""}" placeholder="e.g. side-projects" autofocus></div>
    <div class="field"><span class="cc-flabel">Colour</span>${swatches(p ? p.hue : 1)}</div>${extra}
    <div class="cc-dialog-actions"><button class="btn btn-ghost btn-sm" type="button" data-act="pp-cancel">Cancel</button><button class="btn btn-primary btn-sm" type="submit">${p ? "Save" : "Create project"}</button></div></form>`;

  function featureRows(repo) {
    return FEATURES.filter((f) => !f.settled && ((GH[f.id] && GH[f.id].repos.includes(repo)) || ticketsOf(f.id).some((t) => t.repo === repo))).map((f) => {
      const n = GH[f.id] ? GH[f.id].tickets.filter(([r]) => r === repo).length : ticketsOf(f.id).filter((t) => t.repo === repo).length;
      const done = !GH[f.id] || (imported[f.id] || []).includes(repo);
      const busy = st.importing && st.importing.fid === f.id && st.importing.repos.includes(repo);
      const also = GH[f.id] ? GH[f.id].repos.filter((r) => r !== repo) : [];
      const ready = ticketsOf(f.id).filter((t) => t.s === "ready").length;
      const right = busy ? `<span class="shimmer">Importing from ${repo}…</span>`
        : done ? `<span class="meta">Imported</span><a class="btn btn-sm${ready ? " btn-primary" : ""}" href="#/f/${f.id}/launch">${ready ? `Launch ${ready} ready` : "Launch"}</a>`
        : `<button class="btn btn-sm" type="button" data-act="a-import" data-v="${f.id}" data-repo="${repo}">Import ${plural(n, "ticket")}</button>`;
      return `<div class="pp-feat"><span><b>${f.title}</b><span class="meta">${plural(n, "ticket")} in this repo${also.length ? ` · also labelled in ${also.join(", ")}` : ""}</span></span>${right}</div>`;
    }).join("");
  }

  function aProjects() {
    const list = [...PROJECTS, NONE];
    const sel = st.aproj === "__new" ? null : list.find((p) => (p.id ?? "") === (st.aproj ?? PROJECTS[0].id)) || PROJECTS[0];
    const reposOf = (p) => CC.REPOS.filter((r) => (r.project || null) === p.id);
    let detail;
    if (!sel) {
      detail = `<h2 class="pp-h2">New project</h2>${projForm("", null, `<fieldset class="cc-prepos"><legend>Repos</legend>${CC.REPOS.map((r) => `<label><input type="checkbox" name="repo" value="${r.name}"><span class="mono">${r.name}</span><span class="meta">${(project(r.project) || NONE).name}</span></label>`).join("")}</fieldset>`)}`;
    } else {
      const rs = reposOf(sel);
      detail = `<div class="pp-phead"><span class="avatar pp-avatar-lg" data-hue="${sel.hue}">${sel.name[0]}</span><div><h2>${sel.name}</h2><p class="meta">${plural(rs.length, "repo")}</p></div>
          ${sel.id ? `<button class="btn btn-sm" type="button" data-act="a-edit" aria-expanded="${!!st.aedit}">Edit</button>` : ""}</div>
        ${st.aedit && sel.id ? projForm(`data-edit="${sel.id}"`, sel) : ""}
        ${rs.map((r) => `<article class="pp-pcard"><header>${glyph(RG[r.state], true)}<a class="mono" href="#/repos/${r.name}">${r.name}</a>${moveSelect(r)}</header>
          ${r.state === "ready" ? `<h3 class="pp-h3">Features on GitHub</h3>${featureRows(r.name) || `<p class="meta">No feature labels on this repo's issues.</p>`}`
            : `<p class="meta">${r.state === "refused" ? `Refused: ${r.reason}.` : "Checking the repo."} Features import once it's ready.</p>`}</article>`).join("") || `<div class="cc-empty"><b>No repos here</b><span>Move a repo in with its project menu.</span></div>`}`;
    }
    main().innerHTML = `${APP.topbar("<strong>Projects</strong>")}
      <div class="cc-page">
        <div class="cc-page-head"><h1>Projects</h1><p>A project groups repos so their features share a colour and a rail scope. Import a repo's GitHub features here, then launch.</p></div>
        <div class="pp-projects">
          <nav class="pp-plist" aria-label="Projects">${list.map((p) => (reposOf(p).length || p.id ? `<button class="pp-pitem" type="button" data-act="a-proj" data-v="${p.id ?? ""}" aria-current="${!!sel && sel.id === p.id}">${avatar(p)}<span>${p.name}</span><span class="count">${reposOf(p).length}</span></button>` : "")).join("")}
            <button class="pp-pitem" type="button" data-act="a-proj" data-v="__new" aria-current="${!sel}">${icon("plus", "icon icon-sm")}New project</button></nav>
          <section class="pp-pdetail" aria-live="polite">${detail}</section>
        </div>
      </div>`;
  }

  function cRepos() {
    const groups = [...PROJECTS, NONE].map((p) => ({ p, repos: CC.REPOS.filter((r) => (r.project || null) === p.id) })).filter((g) => g.p.id || g.repos.length);
    main().innerHTML = `${APP.topbar("<strong>Repos</strong>")}
      <div class="cc-page cc-page-narrow">
        <div class="cc-page-head"><h1>Repos</h1><p>Grouped by project. A project gives its repos' features one colour and one scope in the rail.</p></div>
        ${groups.map(({ p, repos }) => `<section class="cc-repo-group">
          ${st.cedit === p.id && p.id ? projForm(`data-edit="${p.id}"`, p) : `<h2 class="nav-label pp-ghead">${avatar(p)}${p.name}<span class="count">${repos.length}</span>${p.id ? `<button class="btn btn-ghost btn-sm" type="button" data-act="c-edit" data-v="${p.id}">Edit</button>` : ""}</h2>`}
          ${repos.map((r) => `<div class="cc-repo-row pp-crow">${glyph(RG[r.state], true)}<a class="cc-repo-main" href="#/repos/${r.name}"><b class="mono">${r.name}</b><span class="meta">${r.state === "refused" ? r.reason : r.state === "pending" ? "Checking" : "Ready"}</span></a>${moveSelect(r)}</div>`).join("") || `<p class="meta pp-none">No repos yet. Move one here from its project menu.</p>`}
        </section>`).join("")}
        ${st.cedit === "__new" ? `<section class="cc-repo-group">${projForm("", null)}</section>` : `<button class="btn" type="button" data-act="c-edit" data-v="__new">${icon("plus", "icon icon-sm")}New project</button>`}
      </div>`;
  }

  function bProjChip(r) {
    const p = project(r.project);
    const menu = st.bproj ? `<div class="pp-pop" role="menu">${[...PROJECTS, NONE].map((x) => `<button type="button" role="menuitemradio" aria-checked="${(r.project || null) === x.id}" data-act="b-move" data-v="${x.id ?? ""}">${avatar(x)}${x.name}</button>`).join("")}
      <div class="pp-pop-sep"></div>${st.bnew ? projForm(`data-repo="${r.name}"`, null) : `<button type="button" data-act="b-new">${icon("plus", "icon icon-sm")}New project…</button>`}</div>` : "";
    return `<span class="pp-projwrap"><button class="pp-projchip" type="button" aria-haspopup="menu" aria-expanded="${!!st.bproj}" data-act="b-proj">${p ? avatar(p) + p.name : "No project"}${icon("down", "icon icon-sm")}</button>${menu}</span>`;
  }

  function bImportStep(f) {
    const g = GH[f.id], p = project(f.project), left = unimported(f);
    if (!st.bscope || st.bscope.fid !== f.id) st.bscope = { fid: f.id, repos: new Set(left) };
    const busy = st.importing && st.importing.fid === f.id;
    const n = g.tickets.filter(([r]) => st.bscope.repos.has(r) && left.includes(r)).length;
    return `<div class="cc-scrim" data-close></div><form class="cc-dialog cc-dialog-launch" role="dialog" aria-modal="true" aria-labelledby="dlg-t" data-form="b-import">
      <div class="cc-dialog-head"><span class="cc-dialog-proj">${avatar(p)}${p.name}</span><h2 id="dlg-t">Import ${f.title}</h2><a class="btn btn-ghost btn-sm" href="#/launch">Change feature</a><button class="btn btn-ghost btn-sm btn-icon" type="button" aria-label="Close" data-close>${icon("x", "icon icon-sm")}</button></div>
      <div class="cc-dialog-body"><p class="pp-sub">On GitHub, not imported yet. Labelled in ${plural(left.length, "tracked repo")}; tick the ones to import from. Then you pick what to launch.</p>
        ${left.map((r) => { const ts = g.tickets.filter(([x]) => x === r); return `<fieldset class="cc-cands"><legend><label class="pp-repo-pick"><input type="checkbox" data-bscope="${r}" ${st.bscope.repos.has(r) ? "checked" : ""} ${busy ? "disabled" : ""}><span class="mono">${r}</span><span class="meta">${plural(ts.length, "ticket")}</span></label></legend>
          ${ts.map(([, ref, title, deps]) => `<div class="cc-cand pp-preview">${glyph(deps.length ? "blocked" : "ready")}<span class="mono">${ref}</span><span class="cc-cand-t">${title}</span><span class="meta">${deps.length ? `after ${deps.join(", ")}` : "no blockers"}</span></div>`).join("")}</fieldset>`; }).join("")}
      </div>
      <div class="cc-dialog-foot"><div class="cc-dialog-actions">${busy ? `<span class="shimmer pp-busy">Importing from ${st.importing.repos.join(", ")}…</span>`
        : `<button class="btn btn-ghost" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" ${n ? "" : "disabled"}>Import ${plural(n, "ticket")}</button>`}</div></div>
    </form>`;
  }

  function cPreview(f) {
    const g = GH[f.id], p = project(f.project), left = unimported(f);
    if (!st.cscope || st.cscope.fid !== f.id) st.cscope = { fid: f.id, repos: new Set(left) };
    const pick = g.tickets.filter(([r]) => st.cscope.repos.has(r));
    const ready = pick.filter(([, , , d]) => !d.length).length;
    const busy = st.importing && st.importing.fid === f.id;
    main().innerHTML = `${APP.topbar(`<a class="cc-crumb-proj" href="#/">${avatar(p)} ${p.name}</a><span class="sep">/</span><strong>${f.title}</strong>`)}
      <div class="cc-page cc-page-narrow">
        <div class="cc-page-head"><span class="badge">${icon("inbox", "icon icon-sm")}On GitHub · not imported</span><h1>${f.title}</h1><p>${p.name} · ${plural(g.tickets.length, "labelled issue")} in ${plural(g.repos.length, "repo")}</p></div>
        <section class="cc-module"><h2>Import from</h2>
          <div class="pp-chips">${left.map((r) => `<button class="chip pp-chip" type="button" aria-pressed="${st.cscope.repos.has(r)}" data-act="c-scope" data-v="${r}" ${busy ? "disabled" : ""}>${st.cscope.repos.has(r) ? icon("check", "icon icon-sm") : ""}<span class="mono">${r}</span><span class="meta">${g.tickets.filter(([x]) => x === r).length}</span></button>`).join("")}</div>
          <p class="cc-help">A ticket whose blocker sits in a repo you leave out stays blocked until you import that repo too.</p></section>
        <section class="cc-module"><h2>Tickets <span class="meta">${pick.length}</span></h2>
          <div class="cc-board">${pick.map(([repo, ref, title, deps]) => `<div class="cc-brow pp-static">${glyph(deps.length ? "blocked" : "ready")}<span class="mono cc-bref">${ref}</span><span class="cc-btitle"><b>${title}</b><span>${deps.length ? `after ${deps.join(", ")}` : "No blockers, launches now"}</span></span><span class="cc-bcell">${repo}</span><span class="cc-bcell mono">—</span><span class="cc-bcell mono">—</span><span class="cc-bcell"></span></div>`).join("")}</div></section>
        <div class="pp-cta">${busy ? `<span class="shimmer">Importing from ${st.importing.repos.join(", ")}…</span>`
          : `<button class="btn btn-primary" type="button" data-act="c-import" data-v="launch" ${ready ? "" : "disabled"}>Import and launch ${ready} ready</button><button class="btn" type="button" data-act="c-import" data-v="only" ${pick.length ? "" : "disabled"}>Import only</button>`}</div>
      </div>`;
  }

  function notImported(f) {
    const p = project(f.project);
    main().innerHTML = `${APP.topbar(`<a class="cc-crumb-proj" href="#/">${avatar(p)} ${p.name}</a><span class="sep">/</span><strong>${f.title}</strong>`)}
      <div class="cc-page"><div class="cc-empty"><b>${f.title} isn't imported</b><span>It's labelled on GitHub but has no tickets here yet.</span>
        ${st.pv === "A" ? `<a class="btn" href="#/repos">Import it from Projects</a>` : `<a class="btn btn-primary" href="#/f/${f.id}/launch">Import and launch</a>`}</div></div>`;
  }

  function ghSection() {
    const fs = FEATURES.filter((f) => unimported(f).length && (st.scope === "all" || f.project === st.scope));
    if (!fs.length) return "";
    return `<section class="cc-sec pp-gh"><h3 class="nav-label">On GitHub <span class="count">${fs.length}</span></h3>${fs.map((f) => `<a class="pp-ghrow" href="#/f/${f.id}/graph">${avatar(project(f.project))}<span>${f.title}</span><span class="meta">${unimported(f).length < GH[f.id].repos.length ? "partly imported" : `${GH[f.id].tickets.length} issues`}</span></a>`).join("")}</section>`;
  }

  function patchRail() {
    const rail = document.querySelector(".cc-rail");
    const u = rail.querySelector(".cc-usage:not(.pp-usage)");
    if (u) u.outerHTML = railUsage();
    if (st.pv === "C" && !rail.querySelector(".pp-gh")) {
      const secs = rail.querySelectorAll(".cc-rail-scroll > .cc-sec");
      secs[secs.length - 1].insertAdjacentHTML("beforebegin", ghSection());
    }
    if (st.pv === "A") {
      const repos = rail.querySelector('.cc-nav a[href="#/repos"]');
      if (repos && !repos.dataset.pp) { repos.dataset.pp = "1"; repos.childNodes[1].textContent = "Projects"; }
    }
  }

  function switcher() {
    let el = document.getElementById("pp-switch");
    if (!el) {
      el = document.createElement("nav");
      el.id = "pp-switch";
      el.className = "pp-switch";
      el.setAttribute("aria-label", "Prototype variant");
      document.body.appendChild(el);
      el.addEventListener("click", (e) => {
        const b = e.target.closest("[data-pp]");
        if (!b) return;
        if (b.dataset.pp === "usage") { st.usage = USAGES[(USAGES.findIndex(([k]) => k === st.usage) + 1) % USAGES.length][0]; return refresh(); }
        cycle(Number(b.dataset.pp));
      });
    }
    const [k, name] = VARIANTS.find(([x]) => x === st.pv);
    el.innerHTML = `<button type="button" data-pp="-1" aria-label="Previous variant">${icon("back", "icon icon-sm")}</button><span><b>${k}</b>${name}</span><button type="button" data-pp="1" aria-label="Next variant">${icon("chev", "icon icon-sm")}</button>
      <i class="pp-sep"></i><button type="button" data-pp="usage" class="pp-ubtn" title="Cycle the usage state (#934)">Usage: ${USAGES.find(([x]) => x === st.usage)[1]}</button>`;
  }

  function cycle(d) {
    const i = VARIANTS.findIndex(([x]) => x === st.pv);
    st.pv = VARIANTS[(i + d + VARIANTS.length) % VARIANTS.length][0];
    Object.assign(st, { selecting: false, cursor: null, anchor: null, bproj: false, bnew: false, bimport: null, aedit: false, cedit: null });
    st.pick.clear();
    refresh();
  }

  function refresh() {
    const p = new URLSearchParams(location.search);
    p.set("variant", st.pv);
    p.set("usage", st.usage);
    try { history.replaceState(null, "", `?${p}${location.hash}`); } catch { /* sandboxed preview frames can refuse history writes */ }
    APP.render();
    switcher();
  }

  const base = { insights: pages.insights, tickets: pages.tickets, repo: pages.repo, repos: pages.repos, launch: pages.launch, onAct: pages.onAct, onChange: pages.onChange, onSubmit: pages.onSubmit };

  pages.insights = () => {
    base.insights();
    const lim = main().querySelector('[aria-labelledby="lim-h"] .cc-limits');
    if (lim) lim.outerHTML = insightLimits();
  };
  pages.tickets = () => { base.tickets(); enhance(main().querySelector(".cc-board")); };
  pages.repos = () => (st.pv === "A" ? aProjects() : st.pv === "C" ? cRepos() : base.repos());
  pages.repo = () => {
    base.repo();
    const r = CC.REPOS.find((x) => x.name === st.repo);
    const head = main().querySelector(".cc-page-head p");
    if (!r || !head) return;
    const open = TICKETS.filter((t) => t.repo === r.name && t.s !== "done").length;
    if (st.pv === "B") head.innerHTML = `${bProjChip(r)} · ${open} open tickets · base <span class="code">origin/main</span>`;
    if (st.pv === "A") head.insertAdjacentHTML("beforeend", ` · <a class="cc-link" href="#/repos" data-act="a-proj" data-v="${r.project ?? ""}">Project and imports</a>`);
  };

  const ghPick = /<a class="cc-pick" href="#\/f\/(search-v2|digest)\/launch">[\s\S]*?<\/a>/g;
  pages.launch = () => {
    const q = new URLSearchParams(location.hash.split("?")[1] || "");
    if (st.launch === "" && q.get("tickets")) return launchSet(q.get("tickets").split(","));
    if (st.launch === "") {
      const html = base.launch().replace(ghPick, (m, id) => (ticketsOf(id).length ? m : ""));
      if (st.pv !== "B") return html;
      const gh = FEATURES.filter((f) => unimported(f).length && (st.scope === "all" || f.project === st.scope));
      const rows = gh.map((f) => `<a class="cc-pick" href="#/f/${f.id}/launch">${avatar(project(f.project))}<span><b>${f.title}</b><span class="meta">${project(f.project).name} · on GitHub in ${unimported(f).join(", ")}</span></span><span class="cc-pick-n">${GH[f.id].tickets.filter(([r]) => unimported(f).includes(r)).length} to import</span>${icon("chev", "icon icon-sm")}</a>`).join("");
      return html.replace('<div class="cc-pick-list">', '<h3 class="pp-pickh">Imported</h3><div class="cc-pick-list">')
        .replace(/<\/div><\/div>\s*<\/div>\s*$/, `</div>${rows ? `<h3 class="pp-pickh">On GitHub, not imported</h3><div class="cc-pick-list">${rows}</div>` : ""}</div></div>`);
    }
    const f = feature(st.launch);
    if (st.pv === "B" && GH[f.id] && (!ticketsOf(f.id).length || st.bimport === f.id)) return bImportStep(f);
    const html = base.launch();
    if (st.pv === "B" && unimported(f).length) return html.replace('<div class="cc-dialog-body">', `<div class="cc-dialog-body"><div class="cc-note">${icon("inbox", "icon icon-sm")}<span>Also labelled in ${unimported(f).join(", ")}, not imported.</span><button class="btn btn-ghost btn-sm" type="button" data-act="b-import">Import</button></div>`);
    return html;
  };

  function moveRepo(name, id) {
    const r = CC.REPOS.find((x) => x.name === name), prev = r.project;
    r.project = id;
    st.bproj = false;
    APP.render();
    toast(`Moved ${r.name} to ${(project(id) || NONE).name}`, () => { r.project = prev; APP.render(); });
  }

  pages.onAct = (a, el, e) => {
    const v = el.dataset.v;
    if (a === "pick-clear") { st.pick.clear(); return syncPick(); }
    if (a === "pick-group") { const ks = groupKeys(el), all = ks.every((k) => st.pick.has(k)); ks.forEach((k) => (all ? st.pick.delete(k) : st.pick.add(k))); return syncPick(); }
    if (a === "select-mode") { st.selecting = !st.selecting; if (!st.selecting) st.pick.clear(); return syncPick(); }
    if (a === "a-proj") { st.aproj = v; st.aedit = false; return APP.renderMain(); }
    if (a === "a-edit") { st.aedit = !st.aedit; return APP.renderMain(); }
    if (a === "a-import") return importFrom(v, [el.dataset.repo]);
    if (a === "c-edit") { st.cedit = v; return APP.renderMain(); }
    if (a === "pp-cancel") { Object.assign(st, { aedit: false, cedit: null, bnew: false, aproj: st.aproj === "__new" ? undefined : st.aproj }); return APP.renderMain(); }
    if (a === "b-proj") { st.bproj = !st.bproj; st.bnew = false; return APP.renderMain(); }
    if (a === "b-new") { st.bnew = true; return APP.renderMain(); }
    if (a === "b-move") return moveRepo(st.repo, v || null);
    if (a === "b-import") { st.bimport = st.launch; return APP.renderOverlay(); }
    if (a === "c-scope") { st.cscope.repos.has(v) ? st.cscope.repos.delete(v) : st.cscope.repos.add(v); return APP.renderMain(); }
    if (a === "c-import") {
      const fid = st.fid;
      return importFrom(fid, [...st.cscope.repos], (added) => {
        st.cscope = null;
        if (v === "launch") { const ready = added.filter((t) => t.s === "ready"); launchNow(ready); toast(`Imported ${added.length}, launched ${ready.length}`); }
        APP.go(`#/f/${fid}/graph`);
      });
    }
    if (a === "c-rest") return importFrom(st.fid, unimported(feature(st.fid)));
    return base.onAct && base.onAct(a, el, e);
  };

  pages.onChange = (e) => {
    if (e.target.matches("[data-pmove]")) return moveRepo(e.target.dataset.pmove, e.target.value || null);
    if (e.target.matches("[data-bscope]")) { const r = e.target.dataset.bscope; e.target.checked ? st.bscope.repos.add(r) : st.bscope.repos.delete(r); return APP.renderOverlay(); }
    if (e.target.matches("[data-sp]")) {
      const k = e.target.dataset.sp;
      e.target.checked ? st.setSel.keys.add(k) : st.setSel.keys.delete(k);
      const b = document.querySelector("[data-set-btn]");
      b.disabled = !st.setSel.keys.size;
      b.textContent = setLabel();
      return;
    }
    return base.onChange && base.onChange(e);
  };

  pages.onSubmit = (e) => {
    const f = e.target, kind = f.dataset.form;
    if (kind === "launch-set") {
      const sel = [...st.setSel.keys].map(byKey);
      const prev = sel.map((t) => ({ t, s: t.s, armed: t.armed, elapsed: t.elapsed, last: t.last, reason: t.reason, verbs: t.verbs }));
      const label = setLabel();
      launchNow(sel);
      st.pick.clear();
      Object.assign(st, { selecting: false, setSel: null });
      APP.go(st.lastHash);
      toast(label.replace(/^Launch/, "Launched").replace("arm", "armed").replace(/^Arm/, "Armed"), () => { prev.forEach(({ t, ...o }) => Object.assign(t, o)); APP.render(); });
      return true;
    }
    if (kind === "b-import") {
      const fid = st.launch;
      importFrom(fid, [...st.bscope.repos].filter((r) => unimported(feature(fid)).includes(r)), () => { st.bimport = null; st.bscope = null; st.lsel = null; APP.render(); });
      return true;
    }
    if (kind === "pp-proj") {
      const d = new FormData(f), name = d.get("name").trim().toLowerCase().replace(/\s+/g, "-"), hue = Number(d.get("hue") || 1);
      if (f.dataset.edit) Object.assign(project(f.dataset.edit), { name, hue });
      else {
        if (PROJECTS.some((p) => p.id === name)) { toast(`A project called ${name} already exists`); return true; }
        PROJECTS.push({ id: name, name, hue });
        d.getAll("repo").forEach((n) => { CC.REPOS.find((r) => r.name === n).project = name; });
        if (f.dataset.repo) CC.REPOS.find((r) => r.name === f.dataset.repo).project = name;
        if (st.pv === "A") st.aproj = name;
      }
      Object.assign(st, { aedit: false, cedit: null, bnew: false, bproj: false });
      APP.render();
      toast(f.dataset.edit ? `Saved ${name}` : `Created ${name}`);
      return true;
    }
    return base.onSubmit ? base.onSubmit(e) : false;
  };

  document.addEventListener("click", (e) => {
    const box = e.target.closest("[data-pick]");
    if (box) return togglePick(box.dataset.pick, e.shiftKey);
    const a = e.target.closest(".pp-row a.cc-brow");
    if (!a) return;
    const mode = (st.pv === "B" && st.selecting) || (st.pv === "C" && (e.metaKey || e.ctrlKey || (e.shiftKey && st.pick.size)));
    if (!mode) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    togglePick(a.closest(".pp-row").dataset.row, e.shiftKey);
  }, true);

  addEventListener("keydown", (e) => {
    if (CC.typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); return cycle(e.key === "ArrowLeft" ? -1 : 1); }
    if (st.launch !== null || st.overlay) return;
    const rows = [...main().querySelectorAll(".pp-row")].map((r) => r.dataset.row);
    if (!rows.length) return;
    const k = e.key.toLowerCase();
    if (k === "escape" && (st.pick.size || st.selecting)) { st.pick.clear(); st.selecting = false; st.cursor = null; }
    else if (st.pv !== "C") return;
    else if (k === "j" || k === "k") { const i = rows.indexOf(st.cursor); st.cursor = rows[k === "j" ? Math.min(rows.length - 1, i + 1) : Math.max(0, i - 1)]; }
    else if (k === "x" && st.cursor) { e.preventDefault(); e.stopImmediatePropagation(); return togglePick(st.cursor, e.shiftKey); }
    else if (k === "l" && st.pick.size) { e.preventDefault(); e.stopImmediatePropagation(); return main().querySelector(".pp-barslot a.btn-primary").click(); }
    else if (k === "enter" && st.cursor) { e.preventDefault(); e.stopImmediatePropagation(); return APP.go(APP.sessionHash(st.cursor)); }
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
    syncPick();
    main().querySelector(".pp-row.is-cursor")?.scrollIntoView({ block: "nearest" });
  }, true);

  const start = APP.start;
  APP.start = (root) => {
    start(root);
    const baseFeature = pages.feature;
    pages.feature = () => {
      const f = feature(st.fid);
      if (!ticketsOf(f.id).length) return st.pv === "C" ? cPreview(f) : notImported(f);
      baseFeature();
      if (st.pv === "C" && unimported(f).length) main().querySelector(".cc-fhead").insertAdjacentHTML("afterend", `<div class="cc-note pp-fnote">${icon("inbox", "icon icon-sm")}<span>Also labelled in ${unimported(f).join(", ")}, not imported.</span><button class="btn btn-sm" type="button" data-act="c-rest">Import ${unimported(f).length > 1 ? "them" : "it"}</button></div>`);
      if (st.ftab === "board") enhance(main().querySelector(".cc-board"));
    };
    new MutationObserver(patchRail).observe(root.querySelector(".cc-rail"), { childList: true });
    refresh();
  };
})();
