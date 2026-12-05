(() => {
  const V = window.VIEW.logs;
  const C = V.copy;
  const { icon, esc, glyph, $, toast } = CC;
  const app = document.getElementById("app");
  const q = CC.params;
  const S = {
    source: V.sources.some((s) => s.id === q.get("source")) ? q.get("source") : "loop",
    session: q.get("session") || "",
    level: "all",
    filter: "",
    follow: true,
    sent: {},
  };

  const inScope = (x) => CC.scope === "all" || !x.project || x.project === CC.scope;
  const sessions = () => V.sessions.filter((s) => CC.scope === "all" || s.project === CC.scope);
  function currentSession() {
    const list = sessions();
    return list.find((s) => s.id === S.session) || list[0] || null;
  }
  function stream() {
    if (S.source !== "session") return { key: S.source, base: V[S.source].lines, live: V[S.source].live };
    const s = currentSession();
    return s ? { key: s.id, base: s.lines, live: s.live } : null;
  }
  const allLines = (st) => st.base.concat(st.live.slice(0, S.sent[st.key] || 0)).filter(inScope);
  const lineText = (l) => `${l.at} ${V.levelWord[l.level]} ${JSON.stringify(l.fields)}`.toLowerCase();
  const passes = (l) => (S.level === "all" || l.level === S.level) && lineText(l).includes(S.filter.toLowerCase());
  const lineHtml = (l, fresh) => `<div class="lg-line${fresh ? " is-fresh" : ""}" data-lv="${l.level}"><span class="lg-at">${esc(l.at)}</span><span class="lg-lv">${esc(V.levelWord[l.level])}</span><span class="lg-json">${esc(JSON.stringify(l.fields)).replace(/(&quot;\w+&quot;):/g, '<span class="k">$1</span>:')}</span></div>`;

  function syncUrl() {
    const p = new URLSearchParams(location.search);
    p.set("source", S.source);
    if (S.source === "session" && currentSession()) p.set("session", currentSession().id); else p.delete("session");
    p.delete("scope");
    history.replaceState(null, "", `?${p}`);
  }

  function emptyHtml(st) {
    if (!st) return `<div class="raw-log lg-log empty"><b>${esc(C.noSessions)}</b><span>${esc(C.noSessionsHint)}</span></div>`;
    if (S.filter) return `<div class="raw-log lg-log empty"><b>${esc(C.noMatch)} “${esc(S.filter)}”.</b><span>${esc(C.noMatchHint)}</span></div>`;
    return `<div class="raw-log lg-log empty"><b>${esc(C.noLevel)}</b><span>${esc(C.noLevelHint)}</span></div>`;
  }

  function sessionBar() {
    if (S.source !== "session") return "";
    const s = currentSession();
    if (!s) return "";
    return `<div class="lg-session">
      <button class="btn btn-secondary lg-pick" data-act="pick" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(`${C.session}: ${s.ref} ${s.title}`)}">${glyph(s.glyph, s.word, { hide: true, spin: s.glyph === "running" })}<span class="lg-pick-ref">${esc(s.ref)}</span><span class="lg-pick-title">${esc(s.title)}</span>${icon("down")}</button>
      <span class="lg-session-meta">${esc(s.word)} · ${esc(s.meta)}</span>
      <a href="#" class="link lg-open" data-act="open" data-ref="${esc(s.ref)}">${esc(C.openSession)}${icon("right")}</a></div>`;
  }

  function paintLog() {
    const st = stream(), box = $(".lg-wrap");
    const lines = st ? allLines(st).filter(passes) : [];
    box.innerHTML = lines.length
      ? `<div class="raw-log lg-log" role="log" aria-live="off" aria-label="${esc(C.log)}" tabindex="0">${lines.map((l) => lineHtml(l)).join("")}</div><button class="btn btn-secondary btn-sm lg-jump" data-act="jump" hidden>${icon("down")}${esc(C.jump)}</button>`
      : emptyHtml(st);
    const log = $(".lg-log[role=log]");
    if (log) {
      if (S.follow) log.scrollTop = log.scrollHeight;
      lastTop = log.scrollTop;
      log.addEventListener("scroll", onScroll);
    }
    paintFollow();
  }

  function paintFollow() {
    const sw = $("#lg-follow");
    sw.setAttribute("aria-checked", String(S.follow));
    const jump = $(".lg-jump");
    if (jump) jump.hidden = S.follow;
    $(".lg-foot").textContent = CC.REDUCE ? C.still : S.follow ? C.following : C.paused;
  }

  function render() {
    const src = V.sources.find((s) => s.id === S.source);
    $(".ph-sub").textContent = V.sub[CC.scope];
    $(".ph-tabs").innerHTML = V.sources.map((s) => `<button class="tab" role="tab" id="tab-${s.id}" aria-controls="lg-panel" aria-selected="${s.id === S.source}" data-act="source" data-id="${s.id}">${esc(s.label)}</button>`).join("");
    $(".page-inner").innerHTML = `<div class="lg" id="lg-panel" role="tabpanel" aria-labelledby="tab-${S.source}">
      <p class="sec-note lg-note">${esc(src.note)}</p>
      ${sessionBar()}
      <div class="raw-bar lg-bar">
        <label class="tree-filter">${icon("search")}<input id="lg-filter" placeholder="${esc(C.filter)}" aria-label="${esc(C.filter)}" value="${esc(S.filter)}"></label>
        <div class="seg" role="group" aria-label="Level">${V.levels.map((l) => `<button data-act="level" data-id="${l.id}" aria-pressed="${l.id === S.level}">${esc(l.label)}</button>`).join("")}</div>
        <label class="lg-follow"><button class="switch" id="lg-follow" role="switch" aria-checked="${S.follow}" data-act="follow"></button><span>${esc(C.follow)}</span></label>
      </div>
      <div class="lg-wrap"></div>
      <p class="lg-foot" aria-live="polite"></p></div>`;
    paintLog();
  }

  function setFollow(on) {
    S.follow = on;
    const log = $(".lg-log[role=log]");
    if (on && log) log.scrollTop = log.scrollHeight;
    paintFollow();
  }

  let lastTop = 0;
  function onScroll(e) {
    const el = e.target, atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    const up = el.scrollTop < lastTop - 2;
    lastTop = el.scrollTop;
    if (S.follow && up && !atBottom) { S.follow = false; paintFollow(); }
    else if (!S.follow && atBottom) { S.follow = true; paintFollow(); }
  }

  function tick() {
    const st = stream();
    if (!st) return;
    const n = S.sent[st.key] || 0, next = st.live[n];
    if (!next) return;
    S.sent[st.key] = n + 1;
    if (!inScope(next) || !passes(next)) return;
    const log = $(".lg-log[role=log]");
    if (!log) return paintLog();
    log.insertAdjacentHTML("beforeend", lineHtml(next, true));
    if (S.follow) log.scrollTop = log.scrollHeight;
  }

  function pickSession(anchor) {
    const list = sessions(), cur = currentSession();
    CC.openPop(anchor, `<div class="lg-menu"><div class="pop-title">${esc(C.session)}</div>${list.map((s) => `<button class="mi" role="menuitemradio" aria-checked="${s.id === cur?.id}" data-pick="${s.id}">${glyph(s.glyph, s.word, { hide: true, spin: s.glyph === "running" })}<span class="mi-label">${esc(s.title)}</span><span class="mi-aside">${esc(s.ref)}</span></button>`).join("")}
      ${CC.scope === "all" || CC.scope === "command-center" ? `<div class="mi-sep"></div><a class="mi" role="menuitem" href="session.html?state=needs&raw=1">${glyph("attention", "Needs you", { hide: true })}<span class="mi-label">${esc(C.rawFor212)}</span><span class="mi-aside">${esc(C.rawFor212Meta)}</span></a>` : ""}</div>`, (id) => {
      S.session = id;
      S.follow = true;
      syncUrl();
      render();
    });
  }

  app.innerHTML = `<aside class="rail" aria-label="Navigation and sessions"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">${esc(V.title)}</h1><span class="ph-sub"></span></div>
        <div class="ph-actions"></div></header>
      <div class="ph-tabs" role="tablist" aria-label="Source"></div>
      <div class="page-scroll lg-scroll"><div class="page-inner lg-inner"></div></div>
    </main>`;

  CC.boot({
    page: "logs",
    onScope: () => { S.follow = true; syncUrl(); render(); },
    onAct: (act, t) => {
      if (act === "source") { S.source = t.dataset.id; S.follow = true; syncUrl(); render(); return $(`#tab-${S.source}`).focus(); }
      if (act === "level") { S.level = t.dataset.id; S.follow = true; render(); return; }
      if (act === "follow") return setFollow(!S.follow);
      if (act === "jump") return setFollow(true);
      if (act === "pick") return pickSession(t);
      if (act === "open") return toast(`Opens ${t.dataset.ref}. ${C.onlySession}`);
    },
    keys: [{ title: "Logs", rows: [["/", "Filter the log"], ["F", "Follow the tail"], ["←  →", "Previous or next source"]] }],
    onKey: (e) => {
      if (e.key === "/") { e.preventDefault(); $("#lg-filter").focus(); return true; }
      if (e.key === "f") { setFollow(!S.follow); return true; }
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.getAttribute?.("role") === "tab") {
        const i = V.sources.findIndex((s) => s.id === S.source), n = V.sources.length;
        S.source = V.sources[(i + (e.key === "ArrowRight" ? 1 : n - 1)) % n].id;
        S.follow = true;
        syncUrl();
        render();
        $(`#tab-${S.source}`).focus();
        return true;
      }
      return false;
    },
  });

  document.addEventListener("input", (e) => {
    if (e.target.id !== "lg-filter") return;
    S.filter = e.target.value;
    S.follow = true;
    paintLog();
  });

  render();
  document.fonts?.ready.then(() => { if (S.follow) setFollow(true); });
  if (!CC.REDUCE) setInterval(tick, 2400);
})();
