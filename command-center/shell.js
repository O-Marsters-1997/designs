(() => {
  const SH = window.SHELL;
  const THEME = ["a"].find((t) => t === new URLSearchParams(location.search).get("theme")) || "";
  const themed = (href) => {
    const t = document.documentElement.dataset.theme;
    if (!href || /^(#|[a-z]+:)/.test(href) || (!t && !href.includes("theme="))) return href;
    const u = new URL(href, location.href);
    if (t) u.searchParams.set("theme", t); else u.searchParams.delete("theme");
    return u.href;
  };
  if (THEME) {
    document.documentElement.dataset.theme = THEME;
    document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="themes.css">');
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (a) a.setAttribute("href", themed(a.getAttribute("href")));
  }, true);
  const PHONE = matchMedia("(max-width: 640px)").matches;
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ICONS = {
    chevron: '<path d="M6 4l4 4-4 4"/>',
    down: '<path d="M4.5 6.5L8 10l3.5-3.5"/>',
    back: '<path d="M10 3.5L5.5 8 10 12.5"/>',
    panel: '<rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="M9.5 3v10"/>',
    rail: '<rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="M6.5 3v10"/>',
    menu: '<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/>',
    send: '<path d="M8 13V3.5M4 7.5l4-4 4 4"/>',
    close: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
    more: '<circle cx="3.5" cy="8" r=".9"/><circle cx="8" cy="8" r=".9"/><circle cx="12.5" cy="8" r=".9"/>',
    pr: '<circle cx="4.5" cy="4" r="1.5"/><circle cx="4.5" cy="12" r="1.5"/><circle cx="11.5" cy="12" r="1.5"/><path d="M4.5 5.5v5M11.5 10.5V7a2 2 0 00-2-2H7.5"/><path d="M9 3.5L7.5 5 9 6.5"/>',
    search: '<circle cx="7" cy="7" r="4"/><path d="M10 10l3 3"/>',
    folder: '<path d="M2.5 4.5a1 1 0 011-1h3l1.5 1.5h4.5a1 1 0 011 1v6a1 1 0 01-1 1h-9a1 1 0 01-1-1z"/>',
    shield: '<path d="M8 2.5l4.5 1.5v3.5c0 3-2 5-4.5 6-2.5-1-4.5-3-4.5-6V4z"/>',
    check: '<path d="M3.5 8.5l3 3 6-7"/>',
    comment: '<path d="M3 3.5h10v7H7l-3 2.5v-2.5H3z"/>',
    plus: '<path d="M8 3.5v9M3.5 8h9"/>',
    diff: '<path d="M5 2.5v6M2 5.5h6M8.5 11h5"/>',
    expand: '<path d="M8 2.5v4M8 13.5v-4M5.5 5L8 2.5 10.5 5M5.5 11L8 13.5 10.5 11"/>',
    arrow: '<path d="M4 12L12 4M6 4h6v6"/>',
    right: '<path d="M3 8h10M9 4l4 4-4 4"/>',
    home: '<path d="M2.5 7.5L8 3l5.5 4.5"/><path d="M4 6.5v6.5h8V6.5"/>',
    factory: '<path d="M2.5 13.5v-6l3.5 2v-2l3.5 2V3.5h4v10z"/><path d="M2 13.5h12"/>',
    ticket: '<path d="M2.5 5a1 1 0 011-1h9a1 1 0 011 1v1.5a1.5 1.5 0 000 3V11a1 1 0 01-1 1h-9a1 1 0 01-1-1V9.5a1.5 1.5 0 000-3z"/><path d="M10 4v8" stroke-dasharray="1.5 1.5"/>',
    chart: '<path d="M2.5 13.5h11"/><path d="M4.5 11V8M8 11V4.5M11.5 11V6.5"/>',
    repo: '<path d="M4 2.5h8.5v9H4.5a1.5 1.5 0 000 3h8"/><path d="M3 4v9"/>',
    activity: '<path d="M2 8h2.5l2-4.5 3 9 2-4.5H14"/>',
    log: '<path d="M3 4h10M3 8h10M3 12h6"/>',
    graph: '<circle cx="4" cy="4" r="1.5"/><circle cx="4" cy="12" r="1.5"/><circle cx="12" cy="8" r="1.5"/><path d="M5.5 4.5l5 3M5.5 11.5l5-3"/>',
    board: '<rect x="2.5" y="3" width="3" height="10" rx="1"/><rect x="6.5" y="3" width="3" height="7" rx="1"/><rect x="10.5" y="3" width="3" height="5" rx="1"/>',
    waves: '<path d="M2.5 5h5M2.5 8h8M2.5 11h11"/>',
    launch: '<path d="M8 13.5V6M4.5 9.5L8 6l3.5 3.5"/><path d="M3 3h10"/>',
    clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
    filter: '<path d="M2.5 4h11M4.5 8h7M6.5 12h3"/>',
    pause: '<path d="M6 4v8M10 4v8"/>',
    play: '<path d="M5 3.5l7 4.5-7 4.5z"/>',
    external: '<path d="M9 3h4v4M13 3L7.5 8.5M11.5 9.5v3a1 1 0 01-1 1h-7a1 1 0 01-1-1v-7a1 1 0 011-1h3"/>',
    lock: '<rect x="3.5" y="7" width="9" height="6.5" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/>',
    keys: '<rect x="1.5" y="4" width="13" height="8" rx="1.5"/><path d="M4 7h1M7 7h2M11 7h1M5 9.5h6"/>',
    branch: '<circle cx="5" cy="4" r="1.5"/><circle cx="5" cy="12" r="1.5"/><circle cx="11" cy="6" r="1.5"/><path d="M5 5.5v5M11 7.5c0 2-2 2.5-6 3"/>',
    alert: '<path d="M8 2.5l6 10.5H2z"/><path d="M8 7v2.5M8 11.2v.1"/>',
    refresh: '<path d="M13 4.5V7.5H10"/><path d="M12.6 7.5A5 5 0 103 8"/>',
    file: '<path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/>',
    filemd: '<path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/><path d="M6 8.5h4M6 10.5h3"/>',
    filecode: '<path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/><path d="M7 8.5l-1 1.25L7 11M9 8.5l1 1.25L9 11"/>',
    files: '<path d="M5.5 4.5V2.5h4.5l3 3v6.5h-2"/><path d="M3 4.5h5l2.5 2.5v6.5H3z"/>',
    changes: '<circle cx="4.5" cy="4" r="1.5"/><circle cx="11.5" cy="12" r="1.5"/><path d="M4.5 5.5v3a2 2 0 002 2h3.5M11.5 10.5v-3a2 2 0 00-2-2H6"/>',
    checks: '<path d="M2.5 4.5l1.5 1.5 2.5-3M2.5 11l1.5 1.5 2.5-3M8.5 4.5h5M8.5 11h5"/>',
    details: '<rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="M5.5 6h5M5.5 8.5h5M5.5 11h3"/>',
    wrench: '<path d="M10.6 3.7a3 3 0 00-3.7 3.9l-3.5 3.5a1.2 1.2 0 001.7 1.7l3.5-3.5a3 3 0 003.9-3.7l-1.6 1.6-1.3-.3-.3-1.3z"/>',
    plug: '<path d="M6 2.5v3M10 2.5v3M4.5 5.5h7v2a3.5 3.5 0 01-7 0zM8 11v2.5"/>',
    terminal: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M4.5 6.5L6.5 8l-2 1.5M8 10h3"/>',
    brain: '<path d="M8 3.5v9M8 3.5a2 2 0 00-3.5 1.2A2 2 0 003.3 8a2 2 0 001.2 3.2A2 2 0 008 12.5M8 3.5a2 2 0 013.5 1.2A2 2 0 0112.7 8a2 2 0 01-1.2 3.2A2 2 0 018 12.5"/>',
    pencil: '<path d="M10.5 3l2.5 2.5-7 7H3.5V10z"/><path d="M9 4.5L11.5 7"/>',
    code: '<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/>',
    eye: '<path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
    outline: '<path d="M5.5 4h8M7.5 8h6M7.5 12h6M2.5 4h.01M4.5 8h.01M4.5 12h.01"/>',
    copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5v-2a1 1 0 00-1-1h-6a1 1 0 00-1 1v6a1 1 0 001 1h2"/>',
    ignored: '<circle cx="8" cy="8" r="5.5"/><path d="M4.2 11.8l7.6-7.6"/>',
    mic: '<rect x="6" y="2" width="4" height="8" rx="2"/><path d="M3.5 8a4.5 4.5 0 009 0M8 12.5v1.5"/>',
    settings: '<path d="M2.5 4.5h6M11.5 4.5h2M2.5 11.5h2M7.5 11.5h6"/><circle cx="10" cy="4.5" r="1.5"/><circle cx="6" cy="11.5" r="1.5"/>',
    machine: '<rect x="2.5" y="3" width="11" height="4" rx="1"/><rect x="2.5" y="9" width="11" height="4" rx="1"/><path d="M5 5h.01M5 11h.01"/>',
    agent: '<rect x="3" y="5" width="10" height="8" rx="2"/><path d="M8 5V2.5M6 9h.01M10 9h.01"/>',
    bell: '<path d="M4 11V7.5a4 4 0 018 0V11l1 1.5H3z"/><path d="M6.5 13.5a1.5 1.5 0 003 0"/>',
    gauge: '<path d="M2.5 11a5.5 5.5 0 0111 0"/><path d="M8 11l2.5-3"/>',
    user: '<circle cx="8" cy="6" r="2.5"/><path d="M3 13.5a5 5 0 0110 0"/>',
    puzzle: '<path d="M3 6h2.5a1.5 1.5 0 013 0H11v2.5a1.5 1.5 0 010 3V14H3z"/>',
    brush: '<path d="M13.5 2.5L8 8"/><path d="M8 8c-2-1-4 0-4 2 0 1-1 2-1.5 2.5 2 .5 5 0 5.5-2.5z"/>',
    tree: '<path d="M3 3v10M3 5.5h4M3 10.5h4"/><rect x="7" y="4" width="6" height="3" rx="1"/><rect x="7" y="9" width="6" height="3" rx="1"/>',
  };
  const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 16 16" aria-hidden="true">${ICONS[n] || ""}</svg>`;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code class="mono">$1</code>');
  const glyph = (g, word, { hide = false, spin = false } = {}) =>
    `<span class="glyph glyph-${g}${spin ? " glyph-spin" : ""}">${hide ? `<span class="sr">${esc(word)}</span>` : esc(word)}</span>`;
  const kbd = (k) => (k ? `<kbd>${esc(k)}</kbd>` : "");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const later = (ms, fn) => setTimeout(fn, REDUCE ? 0 : ms);

  const store = (() => {
    const mem = {};
    return {
      get: (k) => { try { return localStorage.getItem(k) ?? mem[k]; } catch { return mem[k]; } },
      set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch { /* sandboxed previews refuse storage */ } },
    };
  })();

  const qs = new URLSearchParams(location.search);
  const scopeIds = SH.scopes.map((s) => s.id);
  let scope = qs.get("scope") || store.get("cc.scope") || SH.defaultScope;
  if (!scopeIds.includes(scope)) scope = SH.defaultScope;

  const O = { page: "", current: null, groups: null, onAct: null, onKey: null, onEscape: null, onScope: null, keys: null };

  const inScope = (row) => scope === "all" || row.project === scope;

  function railGroups() {
    const groups = O.groups ? O.groups() : structuredClone(SH.rail.groups);
    if (!O.groups) groups[0].rows.unshift({ ...SH.rail.current, trail: SH.rail.current.trail.needs, glyph: "attention" });
    groups.forEach((g) => {
      g.rows = g.rows.filter(inScope);
      g.count = String(g.key === "done" ? (g.doneCount ?? SH.rail.doneCount[scope]) : g.rows.length);
    });
    return groups;
  }

  function railRow(r, g) {
    const cur = r.id === O.current;
    const gl = r.glyph || g.glyph;
    const word = gl === "failed" ? "Failed" : g.word;
    const trail = `${r.trail?.text ? `<span class="rr-time">${esc(r.trail.text)}</span>` : ""}${r.trail?.unread ? '<span class="rr-dot"><span class="sr">New output</span></span>' : ""}`;
    const href = r.href || (r.id === SH.rail.current.id ? SH.rail.current.href : "#");
    return `<li><a href="${href}" class="rr${cur ? " is-current" : ""}${r.entering ? " is-entering" : ""}" data-act="row" data-id="${r.id}" ${cur ? 'aria-current="page"' : ""} title="${esc(r.title)} · ${esc(r.feature)}">
      ${glyph(gl, word, { hide: true, spin: gl === "running" })}
      <span class="rr-title">${esc(r.title)}</span><span class="rr-trail">${trail}</span><span class="rr-feature">${esc(r.feature)}</span></a></li>`;
  }

  function navLink(n) {
    const cur = n.id === O.page;
    const badge = n.badge ? n.badge[scope] : n.aside;
    const aside = n.warn ? `<span class="nav-aside is-warn">${esc(n.warn)}</span>` : badge ? `<span class="nav-aside">${esc(badge)}</span>` : "";
    return `<a href="${n.href}" class="nav-link"${cur ? ' aria-current="page"' : ""} title="${esc(n.label)}  ${esc(n.key || "")}">${icon(n.icon)}<span class="nav-label">${esc(n.label)}</span>${aside}</a>`;
  }

  function renderRail() {
    const sc = SH.scopes.find((s) => s.id === scope);
    const groups = railGroups().map((g) => `<section class="rg" data-group="${g.key}" data-collapsed="${!!g.collapsed}">
        <button class="rg-head" data-act="rg" aria-expanded="${!g.collapsed}">${glyph(g.glyph, g.word, { hide: true })}<span class="rg-word">${esc(g.word)}</span><span class="rg-count">${g.count}</span>${icon("chevron", "rg-chev")}</button>
        <div class="fold"><ul>${g.rows.map((r) => railRow(r, g)).join("") || `<li class="rg-empty">Nothing ${g.key === "needs" ? "needs you" : g.word.toLowerCase()} in ${esc(sc.name)}</li>`}${g.key === "done" ? `<li><a class="rg-all" href="tickets.html?filter=done">See all done →</a></li>` : ""}</ul></div></section>`).join("");
    return `<div class="rail-top">
        <button class="scope" data-act="scope" aria-haspopup="menu" aria-expanded="false" title="Scope  ⌘0–⌘3"><span class="brand-mark" aria-hidden="true"></span><span class="scope-name">${esc(sc.name)}</span>${icon("down", "scope-chev")}</button>
        <button class="icon-btn rail-collapse" data-act="railcollapse" aria-label="Collapse the rail" title="Collapse the rail  [">${icon("rail")}</button>
        <button class="icon-btn rail-close" data-act="menu" aria-label="Close the menu">${icon("close")}</button>
      </div>
      <button class="rail-search" data-act="palette">${icon("search")}<span>Search</span>${kbd("⌘K")}</button>
      <nav class="rail-nav" aria-label="Pages">${SH.nav.map(navLink).join("")}</nav>
      <div class="rail-groups" aria-label="Sessions">${groups}</div>
      <div class="rail-foot">
        <div class="limits">${SH.limits.map((l) => `<div class="limit" title="${esc(l.reset)}"><span class="limit-label">${esc(l.label)}</span><span class="meter"><span class="meter-fill${l.pct >= 80 ? " is-warn" : ""}" style="width:${l.pct}%"></span></span><span class="limit-val">${esc(l.value)}</span></div>`).join("")}</div>
        <nav class="rail-foot-nav" aria-label="More">${SH.foot.map(navLink).join("")}<button class="nav-link" data-act="keys" title="Keyboard shortcuts  ?">${icon("keys")}<span class="nav-label">Shortcuts</span><span class="nav-aside">${kbd("?")}</span></button></nav>
      </div>`;
  }

  let railEl, app;
  function paintRail() {
    if (!railEl) return;
    const scrollTop = $(".rail-groups", railEl)?.scrollTop || 0;
    railEl.innerHTML = renderRail();
    $(".rail-groups", railEl).scrollTop = scrollTop;
  }

  function setScope(id) {
    if (!scopeIds.includes(id) || id === scope) return;
    scope = id;
    store.set("cc.scope", id);
    paintRail();
    O.onScope?.(id);
    toast(`Scoped to ${SH.scopes.find((s) => s.id === id).name}`);
  }

  function toast(text) {
    const t = $(".toast");
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { t.hidden = true; }, 2600);
  }

  function openModal(html, focusSel) {
    const m = $(".modal");
    m.innerHTML = html;
    m.hidden = false;
    openModal.back = openModal.back && m.contains(document.activeElement) ? openModal.back : document.activeElement;
    ($(focusSel || "input, textarea, button", m) || m).focus();
  }
  function closeModal() {
    const m = $(".modal");
    if (m.hidden) return;
    m.hidden = true;
    m.innerHTML = "";
    const back = openModal.back;
    openModal.back = null;
    if (back && back.isConnected) back.focus();
    else $("main [data-act], main button, main a")?.focus();
  }

  function confirm({ title, body, risk, action, danger }, onConfirm) {
    confirm.fn = onConfirm;
    openModal(`<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-b">
      <div class="dlg-head"><h2 id="dlg-t">${esc(title)}</h2><button class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="dlg-body" id="dlg-b"><p>${md(body)}</p>${risk ? `<div class="risk"><b>${esc(risk[0])} at risk</b><span class="mono">${esc(risk[1])}</span></div>` : ""}</div>
      <div class="dlg-foot"><button class="btn btn-quiet" data-act="close">Cancel</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-act="confirmok">${esc(action)}</button></div></div>`, "[data-act=close]");
  }

  function openPop(anchor, html, onPick) {
    const pop = $(".pop");
    closePop();
    pop.innerHTML = html;
    pop.hidden = false;
    anchor.setAttribute("aria-expanded", "true");
    const r = anchor.getBoundingClientRect();
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    const below = r.bottom + 6 + ph < innerHeight;
    pop.style.top = `${below ? r.bottom + 6 : Math.max(8, r.top - ph - 6)}px`;
    pop.style.left = `${Math.max(8, Math.min(r.left < innerWidth / 2 ? r.left : r.right - pw, innerWidth - pw - 8))}px`;
    openPop.anchor = anchor;
    openPop.onPick = onPick;
    $("button", pop)?.focus();
  }
  function closePop() {
    const pop = $(".pop");
    if (pop.hidden) return;
    pop.hidden = true;
    openPop.anchor?.setAttribute("aria-expanded", "false");
    if (pop.contains(document.activeElement)) openPop.anchor?.focus();
  }

  function scopeMenu(anchor) {
    openPop(anchor, `<div class="pop-title">Scope</div>${SH.scopes.map((s) => `<button class="mi" role="menuitemradio" aria-checked="${s.id === scope}" data-pick="${s.id}"><span class="mi-label">${esc(s.name)}</span><span class="mi-aside">${esc(s.running)}</span>${kbd(s.key)}</button>`).join("")}<div class="mi-sep"></div><a class="mi" href="projects.html" role="menuitem"><span class="mi-label">Manage projects</span></a>`, setScope);
  }

  function palette() {
    const items = SH.palette;
    openModal(`<div class="dialog palette" role="dialog" aria-modal="true" aria-label="Search">
      <label class="pal-input">${icon("search")}<input id="pal-q" placeholder="Search sessions, refs, repos and features" autocomplete="off" role="combobox" aria-controls="pal-list" aria-expanded="true" aria-autocomplete="list">${kbd("Esc")}</label>
      <div class="pal-list" id="pal-list" role="listbox" aria-label="Results"></div></div>`, "#pal-q");
    let sel = 0;
    const draw = () => {
      const q = $("#pal-q").value.toLowerCase();
      const hits = items.filter((x) => `${x.title} ${x.meta} ${x.kind}`.toLowerCase().includes(q));
      sel = Math.min(sel, Math.max(0, hits.length - 1));
      let kind = "";
      $("#pal-list").innerHTML = hits.length ? hits.map((x, i) => {
        const head = x.kind !== kind ? `<div class="pal-kind" role="presentation">${x.kind}s</div>` : "";
        kind = x.kind;
        const lead = x.glyph ? glyph(x.glyph, x.kind, { hide: true, spin: x.glyph === "running" }) : icon({ Feature: "graph", Repo: "repo", Page: "right" }[x.kind] || "right", "pal-ic");
        return `${head}<button class="pal-item" role="option" id="pal-${i}" aria-selected="${i === sel}" data-act="palpick" data-i="${items.indexOf(x)}">${lead}<span class="t">${esc(x.title)}</span><span class="m">${esc(x.meta)}</span></button>`;
      }).join("") : '<div class="pal-empty">Nothing matches. Try a ref like #212.</div>';
      $("#pal-q").setAttribute("aria-activedescendant", hits.length ? `pal-${sel}` : "");
      return hits;
    };
    let hits = draw();
    $("#pal-q").addEventListener("input", () => { sel = 0; hits = draw(); });
    $("#pal-q").addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % Math.max(1, hits.length); draw(); $('.pal-item[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }
      if (e.key === "Enter" && hits[sel]) { e.preventDefault(); palPick(items.indexOf(hits[sel])); }
    });
  }
  function palPick(i) {
    const x = SH.palette[i];
    closeModal();
    if (x.href) location.href = themed(x.href);
    else toast(`Opens ${x.title}`);
  }

  function keySheet() {
    const groups = O.keys ? [SH.keymap[0], ...O.keys] : SH.keymap;
    openModal(`<div class="dialog keys" role="dialog" aria-modal="true" aria-labelledby="keys-t">
      <div class="dlg-head"><h2 id="keys-t">Keyboard shortcuts</h2><button class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="dlg-body">${groups.map((g) => `<section><h3>${esc(g.title)}</h3><ul>${g.rows.map(([k, d]) => `<li><span>${esc(d)}</span>${kbd(k)}</li>`).join("")}</ul></section>`).join("")}</div></div>`, "[data-act=close]");
  }

  function tokenSheet() {
    const groups = [
      ["Surfaces", ["canvas", "panel", "rail-bg", "raised", "overlay", "bubble-bg", "code-bg"], "swatch"],
      ["Greys", ["fg", "fg-2", "muted", "meta", "border", "border-soft", "border-strong", "hover", "selected"], "swatch"],
      ["Your move", ["accent", "accent-hover", "accent-soft", "accent-line", "accent-ink", "s-attention-soft"], "swatch"],
      ["State", ["s-running", "s-done", "s-failed", "s-failed-soft", "s-failed-line", "s-failed-ink", "s-queued", "add", "del"], "swatch"],
      ["Charts", ["chart-1", "chart-2", "chart-3", "chart-grid"], "swatch"],
      ["Shape", ["radius", "radius-sm", "radius-xs", "shadow-raised", "shadow-overlay"], "shape"],
      ["Type", ["text-xs", "text-sm", "ui-size", "text-md", "read-size", "title-size", "display-size", "read-lh"], "value"],
      ["Space and size", ["space-1", "space-2", "space-3", "space-4", "space-6", "space-8", "row-h", "bar-h", "btn-h", "rail-w", "panel-w", "col-w", "page-w", "tree-w"], "value"],
      ["Motion", ["dur-fast", "dur-base", "ease-out", "pulse"], "value"],
    ];
    const cs = getComputedStyle(document.documentElement);
    const cell = (n, kind) => {
      const sample = kind === "swatch" ? `<span class="tok-sw" style="background:var(--${n})"></span>`
        : n.startsWith("shadow") ? `<span class="tok-sh" style="box-shadow:var(--${n})"></span>`
        : n.startsWith("radius") ? `<span class="tok-rd" style="border-radius:var(--${n})"></span>` : "";
      return `<div class="tok">${sample}<span class="tok-name mono">--${n}</span><span class="tok-val mono">${esc(cs.getPropertyValue(`--${n}`).trim())}</span></div>`;
    };
    return `<div class="tokens" role="dialog" aria-label="Reader tokens"><div class="tokens-inner"><div class="tokens-head"><h2>Reader tokens</h2><button class="icon-btn" data-act="tokens" aria-label="Close tokens">${icon("close")}</button></div>
      ${groups.map(([t, names, k]) => `<section><h3>${t}</h3>${names.map((n) => cell(n, k)).join("")}</section>`).join("")}</div></div>`;
  }
  function showTokens(on) {
    $(".tokens")?.remove();
    if (on) document.body.insertAdjacentHTML("beforeend", tokenSheet());
  }

  function setRail(mode) {
    app.dataset.rail = mode;
    store.set("cc.rail", mode);
  }

  const SHELL_ACTS = {
    palette: () => palette(),
    toast: (t) => toast(t.dataset.toast),
    railcollapse: () => setRail(app.dataset.rail === "glyphs" ? "full" : "glyphs"),
    rg: (t) => { const g = t.closest(".rg"); g.dataset.collapsed = String(g.dataset.collapsed !== "true"); t.setAttribute("aria-expanded", String(g.dataset.collapsed !== "true")); },
    scope: (t) => scopeMenu(t),
    menu: () => { app.dataset.screen = app.dataset.screen === "rail" ? "page" : "rail"; },
    keys: () => keySheet(),
    close: () => closeModal(),
    confirmok: () => { const fn = confirm.fn; confirm.fn = null; closeModal(); fn?.(); },
    palpick: (t) => palPick(+t.dataset.i),
    tokens: () => { showTokens(false); parent.postMessage({ tokens: false }, "*"); },
    row: (t, e) => {
      if (t.getAttribute("href") !== "#") return;
      e.preventDefault();
      toast(`Opens ${t.title.split(" · ")[0]}. Only #212 has a session in this prototype.`);
    },
  };

  const GO = { h: "home.html", f: "factory.html", t: "tickets.html", i: "insights.html", p: "projects.html", a: "activity.html", l: "logs.html" };

  function boot(opts) {
    Object.assign(O, opts);
    app = document.getElementById("app");
    app.dataset.page = O.page;
    app.dataset.rail = store.get("cc.rail") === "glyphs" && !PHONE ? "glyphs" : "full";
    if (!app.dataset.screen) app.dataset.screen = qs.get("screen") || "page";
    railEl = $(".rail", app);
    if (!$(".pop")) document.body.insertAdjacentHTML("beforeend", `<div class="pop" role="menu" hidden></div><div class="modal" hidden></div><div class="toast" role="status" aria-live="polite" hidden></div>`);
    paintRail();

    document.addEventListener("click", (e) => {
      const pop = $(".pop");
      const pick = e.target.closest("[data-pick]");
      if (pick && pop.contains(pick)) {
        const fn = openPop.onPick;
        closePop();
        fn?.(pick.dataset.pick);
        return;
      }
      if (!pop.hidden && !pop.contains(e.target)) closePop();
      if (e.target.classList.contains("modal")) return closeModal();
      if (e.target.closest(".tokens") && !e.target.closest(".tokens-inner")) return showTokens(false);
      const t = e.target.closest("[data-act]");
      if (!t) return;
      const act = t.dataset.act;
      if (act === "row") {
        if (O.onAct?.(act, t, e)) return e.preventDefault();
        return SHELL_ACTS.row(t, e);
      }
      if (t.tagName === "A" && t.getAttribute("href") === "#") e.preventDefault();
      if (SHELL_ACTS[act]) return SHELL_ACTS[act](t, e);
      O.onAct?.(act, t, e);
    });

    let chord = "";
    addEventListener("keydown", (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); return palette(); }
      if (mod && /^[0-3]$/.test(e.key)) { e.preventDefault(); return setScope(scopeIds[+e.key]); }
      if (e.key === "Escape") {
        if (!$(".pop").hidden) return closePop();
        if (!$(".modal").hidden) return closeModal();
        if ($(".tokens")) return showTokens(false);
        if (O.onEscape?.(e, typing)) return;
        if (typing) return e.target.blur();
        if (PHONE && app.dataset.screen === "rail") app.dataset.screen = "page";
        return;
      }
      if (typing || !$(".modal").hidden || mod || e.altKey) return;
      if (chord === "g") {
        chord = "";
        const to = GO[e.key.toLowerCase()];
        if (to) { e.preventDefault(); location.href = themed(to); }
        return;
      }
      const k = e.key;
      const focused = $(".rr.is-focus");
      if (k === "Enter" && focused) { e.preventDefault(); focused.classList.remove("is-focus"); return focused.click(); }
      if (O.onKey?.(e)) return;
      if (k === "?") return keySheet();
      if (k === "g") { chord = "g"; setTimeout(() => { chord = ""; }, 900); return; }
      if (k === "[") return setRail(app.dataset.rail === "glyphs" ? "full" : "glyphs");
      if (k === "t") return showTokens(!$(".tokens"));
      if (k === "c") { location.href = themed("feature.html?launch=1"); return; }
      if (k === "j" || k === "k") {
        const rows = $$(".rr").filter((r) => r.offsetParent);
        const i = rows.findIndex((r) => r.classList.contains("is-focus"));
        rows.forEach((r) => r.classList.remove("is-focus"));
        const at = i < 0 ? rows.findIndex((r) => r.classList.contains("is-current")) : i;
        const next = rows[Math.max(0, Math.min(rows.length - 1, at + (k === "j" ? 1 : -1)))];
        next?.classList.add("is-focus");
        next?.scrollIntoView({ block: "nearest" });
      }
    });

    addEventListener("message", (e) => { if (e.data && e.data.tokens !== undefined) showTokens(e.data.tokens); });
    if (qs.has("tokens")) addEventListener("load", () => showTokens(true));
    return { paintRail };
  }

  window.CC = {
    PHONE, REDUCE, THEME, themed, icon, esc, md, glyph, kbd, $, $$, later, store, params: qs,
    get scope() { return scope; },
    boot, paintRail, toast, openModal, closeModal, openPop, closePop, confirm, palette, keySheet, showTokens,
  };
})();
