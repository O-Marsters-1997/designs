(() => {
  const { icon, esc, $, $$, toast, params } = CC;
  const PHONE = matchMedia("(max-width: 760px)").matches;
  const THEMES = [["", "Base"], ["a", "Paper"]];

  const toggle = (id, label, on, help = "") => ({ t: "toggle", id, label, on, help });
  const select = (id, label, value, options, help = "") => ({ t: "select", id, label, value, options, help });
  const drill = (label, value, help = "") => ({ t: "drill", label, value, help });

  const NAV = [
    { group: "Agents and AI", items: [
      { id: "agents", label: "Agents", icon: "agent", groups: [
        { title: "Defaults for new sessions", rows: [
          select("model", "Model", "Opus 5.5", ["Opus 5.5", "Sonnet 5.5", "Fable 5.2"]),
          select("effort", "Effort", "High", ["Low", "Medium", "High", "Max"], "Higher effort thinks longer before each tool call."),
          drill("Permissions", "Worktree only", "Agents can edit and run commands inside their own worktree."),
          { t: "number", id: "max-agents", label: "Agents running at once", value: 6, min: 1, max: 12, help: "Tickets past this limit wait in the Factory queue." },
        ] },
        { title: "Talking to a running agent", rows: [
          select("followups", "Follow-ups while a run is going", "Queue until the run ends", ["Queue until the run ends", "Interrupt the run"]),
          toggle("worked", "Collapse finished runs", true, "Show “Worked for 42m” and keep tool calls folded until you open them."),
          select("tooldetail", "Tool call detail", "Summaries, then commands", ["Summaries only", "Summaries, then commands", "Everything expanded"]),
        ] },
        { title: "Agent CLIs", rows: [
          drill("Claude Code", "v2.4.1 · signed in"),
          drill("Codex", "Not installed"),
        ] },
      ] },
      { id: "usage", label: "Usage limits", icon: "gauge", groups: [
        { title: "This window", rows: SHELL.limits.map((l) => ({ t: "meter", label: l.label, pct: l.pct, value: l.value, help: l.reset })) },
        { title: "Pausing", rows: [
          { t: "range", id: "pause-at", label: "Pause launching at", value: 90, min: 50, max: 100, unit: "%", help: "Of the five-hour limit. Running agents finish their turn." },
          { t: "range", id: "reserve", label: "Weekly reserve", value: 15, min: 0, max: 40, unit: "%", help: "Kept back for sessions you start by hand." },
          select("paused", "When paused", "Hold tickets in the queue", ["Hold tickets in the queue", "Launch with Sonnet 5.5"]),
        ] },
      ] },
      { id: "orchestration", label: "Orchestration", icon: "tree", groups: [
        { title: "Waves", rows: [
          toggle("autolaunch", "Launch tickets as their blockers merge", true, "The next wave starts on the loop tick after a merge."),
          { t: "number", id: "wave", label: "Most tickets per wave", value: 3, min: 1, max: 8 },
          toggle("rebase", "Rebase open PRs when main moves", true),
        ] },
        { title: "CI", rows: [
          toggle("fixci", "Fix failing CI automatically", true, "Sends the failing check’s log back to the same agent."),
          select("attempts", "Attempts before asking you", "2", ["1", "2", "3"]),
          drill("Required checks", "From branch protection"),
        ] },
      ] },
    ] },
    { group: "Set up", items: [
      { id: "account", label: "Account", icon: "user", groups: [
        { title: "GitHub", rows: [
          drill("Signed in as", "O-Marsters-1997", "Issues, PRs and checks are read with this account."),
          { t: "button", label: "Sign out of GitHub", action: "Signed out (prototype)", danger: true },
        ] },
        { title: "This machine", rows: [
          { t: "text", id: "machine", label: "Machine name", value: "Olly’s MacBook Pro", help: "Shown under the composer and in Activity." },
        ] },
      ] },
      { id: "general", label: "General", icon: "settings", groups: [
        { title: "Sessions", rows: [
          select("open-in", "Side panel opens on", "Files", ["Files", "Changes", "Checks", "Details", "Closed"]),
          select("editor", "Open files in", "Side panel", ["Side panel", "VS Code", "Cursor", "Zed"], "Where “Open in editor” sends a file."),
          toggle("wrap", "Wrap long lines in the code viewer", false),
        ] },
        { title: "Confirmations", rows: [
          toggle("c-settle", "Settling a session", true, "Closes the issue and deletes the worktree."),
          toggle("c-stop", "Stopping a running agent", true, "Ask before stopping an agent mid-run."),
          toggle("c-remove", "Removing a feature", true, "Its tickets go back to the backlog."),
          toggle("c-empty", "Requesting changes with no comments", false),
        ] },
      ] },
      { id: "appearance", label: "Appearance", icon: "brush", groups: [
        { title: "Theme", rows: [
          { t: "seg", id: "theme", label: "Theme", options: THEMES, help: "Base is today’s Reader look. Paper is the Orca-inspired theme." },
          select("density", "Density", "Comfortable", ["Comfortable", "Compact"]),
          select("reading", "Transcript text size", "Default", ["Smaller", "Default", "Larger"]),
          select("mono", "Code font", "Theme default", ["Theme default", "SF Mono", "JetBrains Mono", "Menlo"]),
          toggle("motion", "Reduce motion", false, "Also follows your system setting."),
        ] },
      ] },
      { id: "projects", label: "Projects and repos", icon: "repo", groups: [
        { title: "Repos", rows: [
          drill("command-center", "3 features · 16 tickets"),
          drill("acme/web", "1 feature · 7 tickets"),
          drill("job-scraper", "1 feature · 5 tickets"),
          drill("acme/legacy-admin", "Refused: no required checks", "Agents won’t launch until the repo has a required check."),
        ] },
      ] },
      { id: "worktrees", label: "Worktrees", icon: "folder", groups: [
        { title: "Location", rows: [
          { t: "text", id: "wt-folder", label: "Worktree folder", value: "~/wt", mono: true },
          select("layout", "Layout", "Folder per project", ["Folder per project", "One flat folder"]),
          drill("Worktrees from other tools", "All hidden", "Claude Code, treepad and other locations."),
        ] },
        { title: "Cleanup", rows: [
          toggle("rm-merged", "Remove a worktree when its PR merges", true),
          select("keep-failed", "Keep failed worktrees for", "7 days", ["1 day", "7 days", "30 days", "Forever"]),
          { t: "button", label: "Clean up 4 stale worktrees now", action: "Removed 4 stale worktrees (prototype)" },
        ] },
      ] },
      { id: "integrations", label: "Integrations", icon: "puzzle", groups: [
        { title: "Connected", rows: [
          drill("GitHub", "Connected"),
          drill("MCP servers", "12 servers"),
        ] },
        { title: "Available", rows: [
          { t: "button", label: "Linear", help: "Import issues as tickets.", action: "Opens Linear to connect", inline: "Connect" },
          { t: "button", label: "Slack", help: "Post when an agent needs you.", action: "Opens Slack to connect", inline: "Connect" },
        ] },
      ] },
    ] },
    { group: "Workflow", items: [
      { id: "notifications", label: "Notifications", icon: "bell", groups: [
        { title: "Tell me when", rows: [
          toggle("n-needs", "An agent needs me", true),
          toggle("n-failed", "A run fails", true),
          toggle("n-merged", "A PR merges", false),
          toggle("n-paused", "Launching pauses for usage", true),
        ] },
        { title: "Delivery", rows: [
          select("deliver", "Send to", "Desktop and phone", ["Desktop", "Desktop and phone", "Nowhere"]),
          toggle("quiet", "Quiet hours, 22:00 to 08:00", true, "Failures still come through."),
        ] },
      ] },
      { id: "shortcuts", label: "Keyboard shortcuts", icon: "keys", groups: SHELL.keymap.map((g) => ({ title: g.title, rows: g.rows.map(([k, label]) => ({ t: "kbd", label, value: k })) })) },
    ] },
  ];

  const ITEMS = NAV.flatMap((g) => g.items);
  const VALUES = {};
  ITEMS.forEach((it) => it.groups.forEach((g) => g.rows.forEach((r) => { if (r.id) VALUES[r.id] = r.t === "toggle" ? r.on : r.t === "seg" ? document.documentElement.dataset.theme || "" : r.value; })));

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

  function setTheme(v) {
    const html = document.documentElement;
    if (v) html.dataset.theme = v; else delete html.dataset.theme;
    if (v && !$('link[href="themes.css"]')) document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="themes.css">');
    const u = new URL(location.href);
    if (v) u.searchParams.set("theme", v); else u.searchParams.delete("theme");
    try { history.replaceState(null, "", u); } catch { /* sandboxed previews refuse URL writes */ }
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
      if (t.dataset.id === "theme") setTheme(t.dataset.val);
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
