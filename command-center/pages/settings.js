(() => {
  const { icon, esc, $, $$, toast, params } = CC;
  const PHONE = matchMedia("(max-width: 760px)").matches;

  const NAV = VIEW.settings.nav;

  const ITEMS = NAV.flatMap((g) => g.items);
  const VALUES = {};
  ITEMS.forEach((it) => it.groups.forEach((g) => g.rows.forEach((r) => { if (r.id) VALUES[r.id] = r.t === "toggle" ? r.on : r.value; })));

  const S = {
    section: ITEMS.some((i) => i.id === params.get("section")) ? params.get("section") : "general",
    q: params.get("q") || "",
    screen: PHONE && !params.get("section") && !params.get("q") ? "nav" : "page",
  };

  const root = $("#settings");
  const uid = (r) => `st-${r.id || r.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  function control(r) {
    const id = uid(r);
    switch (r.t) {
      case "toggle":
        return `<button type="button" class="sw" role="switch" id="${id}" aria-checked="${VALUES[r.id]}" aria-labelledby="${id}-l" data-act="sw" data-id="${r.id}"><span class="sw-knob"></span></button>`;
      case "select":
        return `<span class="st-select"><select id="${id}" data-id="${r.id}">${r.options.map((o) => `<option${o === VALUES[r.id] ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>${icon("down")}</span>`;
      case "seg":
        return `<div class="st-seg" role="radiogroup" aria-labelledby="${id}-l">${r.options.map(([v, l]) => `<button type="button" role="radio" aria-checked="${VALUES[r.id] === v}" data-act="seg" data-id="${r.id}" data-val="${v}">${esc(l)}</button>`).join("")}</div>`;
      case "number":
        return `<input class="st-input st-num" type="number" id="${id}" data-id="${r.id}" value="${VALUES[r.id]}" min="${r.min}" max="${r.max}">`;
      case "range":
        return `<span class="st-range"><input type="range" id="${id}" data-id="${r.id}" value="${VALUES[r.id]}" min="${r.min}" max="${r.max}"><output for="${id}">${VALUES[r.id]}${r.unit}</output></span>`;
      case "text":
        return `<input class="st-input${r.mono ? " mono" : ""}" id="${id}" data-id="${r.id}" value="${esc(VALUES[r.id])}" spellcheck="false">`;
      case "meter":
        return `<span class="st-meter"><span class="meter"><span class="meter-fill" style="width:${r.pct}%"></span></span><b>${esc(r.value)}</b></span>`;
      case "kbd":
        return `<kbd>${esc(r.value)}</kbd>`;
      case "button":
        return r.inline ? `<button type="button" class="btn btn-secondary" data-act="toast" data-toast="${esc(r.action)}">${esc(r.inline)}</button>` : "";
      default:
        return "";
    }
  }

  function row(r) {
    const id = uid(r);
    const help = r.help ? `<span class="st-help">${esc(r.help)}</span>` : "";
    if (r.t === "drill") {
      return `<button type="button" class="st-row st-drill" data-act="toast" data-toast="Opens ${esc(r.label)}"><span class="st-text"><span class="st-label">${esc(r.label)}</span>${help}</span><span class="st-value">${esc(r.value)}</span>${icon("chevron", "st-chev")}</button>`;
    }
    if (r.t === "button" && !r.inline) {
      return `<button type="button" class="st-row st-action${r.danger ? " is-danger" : ""}" data-act="toast" data-toast="${esc(r.action)}"><span class="st-text"><span class="st-label">${esc(r.label)}</span>${help}</span></button>`;
    }
    const labelTag = ["toggle", "seg", "meter", "kbd", "button"].includes(r.t) ? `span id="${id}-l"` : `label for="${id}" id="${id}-l"`;
    return `<div class="st-row" data-t="${r.t}"><span class="st-text"><${labelTag} class="st-label">${esc(r.label)}</${labelTag.split(" ")[0]}>${help}</span><span class="st-ctl">${control(r)}</span></div>`;
  }

  const groupHtml = (g) => `<section class="st-group"><h2>${esc(g.title)}</h2><div class="st-card">${g.rows.map(row).join("")}</div></section>`;

  function results() {
    const q = S.q.toLowerCase();
    const hits = ITEMS.map((it) => ({ it, rows: it.groups.flatMap((g) => g.rows.filter((r) => `${r.label} ${r.help || ""} ${g.title}`.toLowerCase().includes(q))) })).filter((x) => x.rows.length);
    if (!hits.length) return `<div class="st-empty">${icon("search")}<b>Nothing matches “${esc(S.q)}”</b><span>Try a word from a setting’s name, like “worktree”, “model” or “merge”.</span><button class="btn btn-secondary" data-act="clear">Clear the search</button></div>`;
    return hits.map(({ it, rows }) => `<section class="st-group"><h2><button class="st-jump" data-act="nav" data-id="${it.id}">${icon(it.icon)}${esc(it.label)}${icon("chevron")}</button></h2><div class="st-card">${rows.map(row).join("")}</div></section>`).join("");
  }

  function navHtml() {
    return NAV.map((g) => `<div class="st-navgroup"><h3>${esc(g.group)}</h3>${g.items.map((it) => `<button class="st-link" data-act="nav" data-id="${it.id}"${!S.q && it.id === S.section ? ' aria-current="page"' : ""}>${icon(it.icon)}<span>${esc(it.label)}</span></button>`).join("")}</div>`).join("");
  }

  function paint() {
    const cur = ITEMS.find((i) => i.id === S.section);
    const crumb = S.q ? `Search` : esc(cur.label);
    root.dataset.screen = S.screen;
    root.innerHTML = `
      <aside class="st-nav rail" aria-label="Settings sections">
        <a class="st-back" href="session.html">${icon("back")}<span>Back to app</span></a>
        <label class="st-search">${icon("search")}<span class="sr">Search settings</span><input id="st-q" type="search" placeholder="Search settings" value="${esc(S.q)}" autocomplete="off"><kbd>⌘F</kbd></label>
        <nav class="st-links">${navHtml()}</nav>
      </aside>
      <main class="st-main">
        <header class="st-bar">
          <button class="icon-btn st-menu" data-act="menu" aria-label="All settings">${icon("back")}</button>
          <nav class="st-crumbs" aria-label="Breadcrumb"><span>Settings</span><span aria-hidden="true">/</span><b>${crumb}</b></nav>
          <a class="icon-btn" href="session.html" aria-label="Close settings">${icon("close")}</a>
        </header>
        <div class="st-scroll"><div class="st-content">
          ${S.q ? `<p class="st-count">${resultCount()} for “${esc(S.q)}”</p>${results()}` : cur.groups.map(groupHtml).join("")}
        </div></div>
      </main>`;
  }

  function resultCount() {
    const q = S.q.toLowerCase();
    const n = ITEMS.reduce((a, it) => a + it.groups.reduce((b, g) => b + g.rows.filter((r) => `${r.label} ${r.help || ""} ${g.title}`.toLowerCase().includes(q)).length, 0), 0);
    return `${n} ${n === 1 ? "setting" : "settings"}`;
  }

  function repaintContent() {
    const cur = ITEMS.find((i) => i.id === S.section);
    $(".st-content").innerHTML = S.q ? `<p class="st-count">${resultCount()} for “${esc(S.q)}”</p>${results()}` : cur.groups.map(groupHtml).join("");
    $(".st-links").innerHTML = navHtml();
    $(".st-crumbs b").textContent = S.q ? "Search" : cur.label;
  }

  root.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const act = t.dataset.act;
    if (act === "sw") {
      VALUES[t.dataset.id] = !VALUES[t.dataset.id];
      t.setAttribute("aria-checked", String(VALUES[t.dataset.id]));
    } else if (act === "seg") {
      VALUES[t.dataset.id] = t.dataset.val;
      $$(`[data-act="seg"][data-id="${t.dataset.id}"]`).forEach((b) => b.setAttribute("aria-checked", String(b === t)));
    } else if (act === "nav") {
      S.section = t.dataset.id;
      S.q = "";
      S.screen = "page";
      paint();
      $(`.st-link[data-id="${t.dataset.id}"]`)?.focus();
    } else if (act === "menu") {
      S.screen = "nav";
      root.dataset.screen = "nav";
    } else if (act === "clear") {
      S.q = "";
      $("#st-q").value = "";
      repaintContent();
      $("#st-q").focus();
    } else if (act === "toast") {
      toast(t.dataset.toast);
    }
  });

  root.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "st-q") {
      S.q = el.value.trim();
      if (S.q) S.screen = "page";
      root.dataset.screen = S.screen;
      repaintContent();
      return;
    }
    if (el.dataset.id) VALUES[el.dataset.id] = el.type === "number" || el.type === "range" ? +el.value : el.value;
    if (el.type === "range") el.nextElementSibling.textContent = `${el.value}%`;
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") { e.preventDefault(); $("#st-q").focus(); }
    if (e.key === "Escape" && document.activeElement?.id === "st-q" && S.q) { S.q = ""; e.target.value = ""; repaintContent(); }
  });

  paint();
})();
