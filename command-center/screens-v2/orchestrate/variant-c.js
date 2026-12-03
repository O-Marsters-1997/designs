window.VARIANTS = window.VARIANTS || {};

VARIANTS.C = {
  name: "Feature lanes",
  echoes: "Linear projects · Conductor workspaces",
  mount(root) {
    const { TICKETS, FEATURES, PROJECTS, NEEDS_YOU, ACTIVE, LABEL, byKey, feature, project, projectOf, ticketsOf, depth, featureStats, featureState, unlocks, icon, glyph, avatar, fmtDur, toast } = CC;

    const st = { scope: "all", sel: null, current: null };

    root.innerHTML = `<div class="vc">
      <aside class="vc-rail" aria-label="Features"></aside>
      <main class="vc-main"></main>
      <aside class="vc-peek" aria-label="Ticket"></aside>
    </div>`;
    const app = root.firstElementChild;
    const rail = app.querySelector(".vc-rail"), main = app.querySelector(".vc-main"), peek = app.querySelector(".vc-peek");

    const live = () => FEATURES.filter((f) => !f.settled && (st.scope === "all" || f.project === st.scope));

    function renderRail() {
      rail.innerHTML = `
        <div class="vc-brand"><span class="vc-mark">${icon("term")}</span>Command Centre</div>
        ${PROJECTS.map((p, i) => {
          const fs = FEATURES.filter((f) => f.project === p.id);
          return `<div class="vc-proj"><div class="nav-label">${avatar(p)}${p.name}<kbd>⌘${i + 1}</kbd></div>
            ${fs.map((f) => {
              const s = featureStats(f.id);
              const n = s.needs ? `<span class="n is-hot">${s.needs} need you</span>` : s.running ? `<span class="n">${s.running} live</span>` : `<span class="n">${s.merged}/${s.total}</span>`;
              return `<button class="vc-feat${f.settled ? " is-settled" : ""}" type="button" data-feature="${f.id}" aria-current="${st.current === f.id}">${glyph(featureState(f.id), true)}<span class="t">${f.title}</span>${n}</button>`;
            }).join("")}</div>`;
        }).join("")}
        <nav class="vc-rail-foot" aria-label="Destinations">
          <a class="nav-item" href="../screens/graph.html">${icon("graph")}Graph</a>
          <a class="nav-item" href="../screens/insights.html">${icon("chart")}Insights</a>
          <a class="nav-item" href="../screens/repos.html">${icon("repo")}Repos</a>
        </nav>`;
    }

    function node(t) {
      const tag = NEEDS_YOU.has(t.s) ? `<span class="tag" data-s="${t.s}">${t.s === "failed" ? t.reason : "Review"}</span>` : "";
      let foot;
      if (t.s === "running") foot = `<span class="shimmer">${t.last}</span>`;
      else if (t.s === "blocked") foot = `after ${t.blockedBy.map((k) => byKey(k).ref).join(", ")}`;
      else if (t.s === "done") foot = `Merged ${t.pr}`;
      else foot = `${t.pr ? `PR ${t.pr}` : LABEL[t.s]}${t.checks ? ` · <span class="mono">${t.checks[0]}/${t.checks[1]}</span> checks` : ""}`;
      const metric = t.s === "running" ? `<span class="tag mono" data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span>` : "";
      return `<button class="vc-node${st.sel === t.key ? " is-sel" : ""}" type="button" data-key="${t.key}" data-s="${t.s}">
        <span class="vc-node-top">${glyph(t.s, true)}<span class="mono">${t.ref}</span>${tag || metric}</span>
        <span class="vc-node-title">${t.title}</span>
        <span class="vc-node-foot">${foot}</span>
      </button>`;
    }

    function lane(f) {
      const ts = ticketsOf(f.id), s = featureStats(f.id), p = project(f.project);
      const waves = Math.max(...ts.map((t) => depth(t))) + 1;
      const seg = [[s.merged, "--s-done"], [s.needs, "--accent"], [s.active, "--s-running"], [s.blocked, "--border-strong"]].filter(([n]) => n).map(([n, c]) => `<span style="flex:${n};background:var(${c})"></span>`).join("");
      return `<section class="vc-lane" id="lane-${f.id}" data-lane="${f.id}" aria-label="${f.title}">
        <header class="vc-lane-head">
          ${avatar(p)}<h2>${f.title}</h2>
          <span class="meta">${p.name} · launched ${f.launched} · ${s.total} tickets in ${waves} waves</span>
          ${s.needs ? `<span class="badge" data-s="attention">${s.needs} need you</span>` : ""}
          <div class="vc-progress"><div class="vc-seg">${seg}</div>${s.merged}/${s.total} merged</div>
        </header>
        <div class="vc-waves">
          <svg class="vc-wires" aria-hidden="true"></svg>
          ${Array.from({ length: waves }, (_, w) => {
            const items = ts.filter((t) => depth(t) === w).sort((a, b) => CC.RANK[a.s] - CC.RANK[b.s]);
            const live = items.filter((t) => ACTIVE.has(t.s)).length, done = items.filter((t) => t.s === "done").length;
            const label = w === 0 ? `${live} running · ${done} merged` : items.every((t) => t.s === "blocked") ? "unlocks as wave " + w + " merges" : `${live} running`;
            return `<div class="vc-wave"><div class="vc-wave-label"><b>Wave ${w + 1}</b>${label}</div>${items.map(node).join("")}</div>`;
          }).join("")}
        </div>
      </section>`;
    }

    function renderMain() {
      const fs = live();
      const all = TICKETS.filter((t) => st.scope === "all" || projectOf(t).id === st.scope);
      const n = (pred) => all.filter(pred).length;
      main.innerHTML = `
        <header class="vc-head">
          <h1>In flight</h1>
          <div class="tabs" role="tablist" aria-label="Project">
            <button class="tab" role="tab" aria-selected="${st.scope === "all"}" data-scope="all">All</button>
            ${PROJECTS.map((p) => `<button class="tab" role="tab" aria-selected="${st.scope === p.id}" data-scope="${p.id}">${avatar(p)}${p.name}</button>`).join("")}
          </div>
          <div class="vc-pulse">
            <span>${glyph("running", true)}<b>${n((t) => t.s === "running")}</b> agents running</span>
            <span>${glyph("attention")}<b>${n((t) => NEEDS_YOU.has(t.s))}</b> need you</span>
            <span>${glyph("blocked")}<b>${n((t) => t.s === "blocked")}</b> queued behind blockers</span>
          </div>
          <button class="btn btn-primary" type="button" data-act="new">${icon("plus", "icon icon-sm")}Launch feature</button>
        </header>
        <nav class="vc-mfeat" aria-label="Jump to feature">${fs.map((f) => { const s = featureStats(f.id); return `<button class="chip" type="button" data-feature="${f.id}">${glyph(featureState(f.id))}${f.title}${s.needs ? ` <b style="color:var(--accent)">${s.needs}</b>` : ""}</button>`; }).join("")}</nav>
        <div class="vc-lanes">${fs.map(lane).join("") || `<p class="meta" style="padding:24px">No features in flight for this project.</p>`}</div>`;
      requestAnimationFrame(wires);
    }

    function wires() {
      main.querySelectorAll(".vc-waves").forEach((wv) => {
        const svg = wv.querySelector(".vc-wires");
        svg.setAttribute("width", wv.scrollWidth);
        svg.setAttribute("height", wv.scrollHeight);
        const paths = [];
        wv.querySelectorAll(".vc-node").forEach((el) => {
          const t = byKey(el.dataset.key);
          (t.blockedBy || []).forEach((k) => {
            const from = wv.querySelector(`[data-key="${CSS.escape(k)}"]`);
            if (!from) return;
            const x1 = from.offsetLeft + from.offsetWidth, y1 = from.offsetTop + from.offsetHeight / 2;
            const x2 = el.offsetLeft, y2 = el.offsetTop + el.offsetHeight / 2, dx = (x2 - x1) / 2;
            const cls = byKey(k).s === "done" ? "is-done" : "is-waiting";
            paths.push(`<path class="${cls}" data-from="${k}" data-to="${t.key}" d="M${x1} ${y1} C${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}"/>`);
          });
        });
        svg.innerHTML = paths.join("");
      });
    }

    function trace(key) {
      main.querySelectorAll(".vc-lane.is-tracing").forEach((l) => l.classList.remove("is-tracing"));
      main.querySelectorAll(".is-lit").forEach((el) => el.classList.remove("is-lit"));
      if (!key) return;
      const el = main.querySelector(`.vc-node[data-key="${CSS.escape(key)}"]`);
      if (!el) return;
      const lane = el.closest(".vc-lane");
      lane.classList.add("is-tracing");
      el.classList.add("is-lit");
      const t = byKey(key);
      const related = [...(t.blockedBy || []), ...unlocks(t).map((u) => u.key)];
      related.forEach((k) => lane.querySelector(`.vc-node[data-key="${CSS.escape(k)}"]`)?.classList.add("is-lit"));
      lane.querySelectorAll(`path[data-from="${CSS.escape(key)}"], path[data-to="${CSS.escape(key)}"]`).forEach((p) => p.classList.add("is-lit"));
    }

    function actions(t) {
      const b = (l, cls, a) => `<button class="btn ${cls}" type="button" ${a}>${l}</button>`;
      if (t.s === "failed" && t.reason === "Conflicts with main") return b("Resolve conflicts", "btn-primary", 'data-verb="Resolve"') + b("Refresh", "", 'data-verb="Refresh"');
      if (t.s === "failed") return b("Re-run", "btn-primary", 'data-verb="Re-run"') + b("Open log", "", 'data-verb="Open log"');
      if (t.s === "attention") return b(`Open PR ${t.pr}`, "btn-primary", 'data-verb="Open PR"') + b("Request changes", "", 'data-verb="Request changes"');
      if (t.s === "running") return b("Kill", "btn-danger", 'data-verb="Kill"');
      if (t.s === "checking") return b("Re-run checks", "", 'data-verb="Re-run"');
      if (t.s === "blocked") return b("Launch on unlock", "btn-primary", 'data-verb="Launch on unlock"');
      return "";
    }

    function renderPeek() {
      const t = st.sel && byKey(st.sel);
      if (!t) return;
      const p = projectOf(t), f = feature(t.feature), un = unlocks(t);
      const chips = (keys) => keys.map((k) => { const x = byKey(k); return `<button class="chip chip-mono" type="button" data-key="${x.key}">${glyph(x.s)}${x.ref}</button>`; }).join("");
      peek.innerHTML = `
        <span class="vc-grab"></span>
        <div class="vc-peek-head"><span class="mono">${t.repo}${t.ref}</span>
          <button class="btn btn-ghost btn-sm btn-icon" type="button" aria-label="Close" data-act="close">${icon("x", "icon icon-sm")}</button></div>
        <div class="vc-peek-body">
          <div><span class="badge" data-s="${t.s}">${glyph(t.s)}${LABEL[t.s]}</span><h2>${t.title}</h2>
            <div class="where">${avatar(p)}${p.name} / ${f.title} · wave ${depth(t) + 1}${t.s === "running" ? ` · <span class="mono" data-elapsed="${t.key}">${fmtDur(t.elapsed)}</span>` : ""}</div></div>
          <p>${t.s === "blocked" ? `Waiting on ${t.blockedBy.map((k) => byKey(k).ref).join(" and ")}, ${t.detail}. It launches by itself once they merge.` : `${t.detail ? t.detail + ". " : ""}${t.last || ""}`}</p>
          <div class="vc-acts">${actions(t)}</div>
          ${t.blockedBy ? `<div class="vc-chain"><h3>Blocked by</h3><div>${chips(t.blockedBy)}</div></div>` : ""}
          ${un.length ? `<div class="vc-chain"><h3>Unlocks</h3><div>${chips(un.map((u) => u.key))}</div></div>` : ""}
          <dl class="vc-props">
            <dt>PR</dt><dd>${t.pr ? `${t.pr}${t.diff ? ` · +${t.diff[0]} −${t.diff[1]}` : ""}` : "—"}</dd>
            <dt>Checks</dt><dd>${t.checks ? `${t.checks[0]}/${t.checks[1]} passing` : "—"}</dd>
            <dt>Spend</dt><dd class="mono">${t.spend || "—"}</dd>
          </dl>
        </div>
        ${t.s !== "done" ? `<form class="composer" data-composer><label class="sr-only" for="vc-c">Message the agent</label><textarea id="vc-c" rows="1" placeholder="${t.s === "blocked" ? "Add context for when this launches…" : "Steer this agent…"}"></textarea><div class="composer-bar"><button class="picker" type="button">Sonnet 5.5${icon("down", "icon icon-sm")}</button><button class="send" type="submit" aria-label="Send">${icon("send")}</button></div></form>` : ""}`;
    }

    function select(key) {
      st.sel = key;
      st.current = byKey(key).feature;
      app.classList.add("is-peeking");
      main.querySelectorAll(".vc-node.is-sel").forEach((el) => el.classList.remove("is-sel"));
      main.querySelector(`.vc-node[data-key="${CSS.escape(key)}"]`)?.classList.add("is-sel");
      renderRail();
      renderPeek();
      trace(key);
    }

    function jump(fid) {
      const f = feature(fid);
      if (st.scope !== "all" && f.project !== st.scope) { st.scope = "all"; renderMain(); }
      if (f.settled) return toast(`${f.title} is settled · ${featureStats(fid).total} merged`);
      st.current = fid;
      renderRail();
      const el = main.querySelector(`#lane-${fid}`);
      const box = main.querySelector(".vc-lanes");
      box.scrollTo({ top: el.offsetTop - box.offsetTop - 8, behavior: "smooth" });
      el.classList.add("is-flash");
      setTimeout(() => el.classList.remove("is-flash"), 700);
    }

    function verb(name, t) {
      const prev = { s: t.s, reason: t.reason, last: t.last, elapsed: t.elapsed, detail: t.detail };
      if (name === "Resolve" || name === "Re-run") { t.s = "running"; t.reason = "Agent running"; t.elapsed = 0; t.last = name === "Resolve" ? "Rebasing onto main and resolving conflicts." : "Re-running the failing checks."; }
      else if (name === "Kill") { t.s = "failed"; t.reason = "Killed"; t.detail = "Stopped by you"; }
      else return toast(`${name} · ${t.ref}`);
      renderMain(); renderRail(); renderPeek(); trace(t.key);
      toast(`${name} · ${t.ref}`, () => { Object.assign(t, prev); renderMain(); renderRail(); renderPeek(); });
    }

    app.addEventListener("click", (e) => {
      const sc = e.target.closest("[data-scope]");
      if (sc) { st.scope = sc.dataset.scope; return renderMain(); }
      const fe = e.target.closest("[data-feature]");
      if (fe) return jump(fe.dataset.feature);
      const v = e.target.closest("[data-verb]");
      if (v) return verb(v.dataset.verb, byKey(st.sel));
      const a = e.target.closest("[data-act]");
      if (a && a.dataset.act === "close") { app.classList.remove("is-peeking"); st.sel = null; main.querySelectorAll(".vc-node.is-sel").forEach((el) => el.classList.remove("is-sel")); return trace(null); }
      if (a && a.dataset.act === "new") return toast("Launch feature opens the picker: ready now vs on unlock");
      const k = e.target.closest("[data-key]");
      if (k) return select(k.dataset.key);
    });

    main.addEventListener("pointerover", (e) => {
      const n = e.target.closest(".vc-node");
      if (n) trace(n.dataset.key);
    });
    main.addEventListener("pointerout", (e) => { if (e.target.closest(".vc-node") && !e.relatedTarget?.closest?.(".vc-node")) trace(st.sel); });

    app.addEventListener("submit", (e) => {
      e.preventDefault();
      const ta = e.target.querySelector("textarea");
      if (!ta.value.trim()) return ta.focus();
      toast(`Sent to the agent on ${byKey(st.sel).ref}`);
      ta.value = "";
    });

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && /^[0-3]$/.test(e.key)) { e.preventDefault(); st.scope = e.key === "0" ? "all" : PROJECTS[Number(e.key) - 1].id; return renderMain(); }
      if (CC.typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const keys = [...main.querySelectorAll(".vc-node")].map((n) => n.dataset.key), i = keys.indexOf(st.sel);
      if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); select(keys[Math.min(keys.length - 1, i + 1)]); }
      else if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); select(keys[Math.max(0, i - 1)]); }
      else if (e.key === "n") { const next = TICKETS.find((t) => NEEDS_YOU.has(t.s) && t.key !== st.sel && keys.includes(t.key)); if (next) select(next.key); }
      else if (e.key === "Escape") { app.classList.remove("is-peeking"); st.sel = null; trace(null); }
    });

    let rz;
    addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(wires, 80); });

    renderRail();
    renderMain();
    CC.tick();
  },
};
