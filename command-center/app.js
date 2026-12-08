(() => {
  const F = window.FIXTURE;
  const params = new URLSearchParams(location.search);
  const PHONE = matchMedia("(max-width: 640px)").matches;
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const START = F.states[params.get("state")] ? params.get("state") : "needs";

  const fileById = Object.fromEntries(F.diff.files.map((f) => [f.id, f]));
  const fileOrder = [];
  F.diff.tree.forEach(function walk(d) {
    (d.dirs || []).forEach(walk);
    (d.files || []).forEach((i) => fileOrder.push(F.diff.files[i].id));
  });
  const lineOf = (fid, n) => {
    const f = fileById[fid];
    for (let h = 0; h < f.hunks.length; h++) {
      const r = f.hunks[h].rows.findIndex((row) => row.new === n);
      if (r >= 0) return `${fid}:${h}:${r}`;
    }
    return `${fid}:0:0`;
  };

  const S = {
    state: START,
    ending: START,
    mode: params.get("mode") === "review" ? "review" : "transcript",
    screen: params.get("screen") || "session",
    panel: false,
    tab: "overview",
    rail: "full",
    raw: params.has("raw"),
    rawFilter: "",
    model: F.session.model,
    effort: F.session.effort,
    queued: [...(F.queued[START] || [])],
    replies: [],
    run2Folded: START === "done",
    run3: null,
    chip: null,
    pending: new Set(),
    settled: false,
    entering: START !== "running" && START !== "done",
    rv: {
      viewed: new Set(),
      open: new Set(fileOrder),
      comments: F.diff.comments.map((c) => ({ id: c.id, lid: lineOf(c.file, c.line), text: c.text })),
      form: null,
      focus: null,
      filter: "",
      current: fileOrder[0],
      screen: params.get("rscreen") || "list",
      revealed: new Set(),
    },
  };
  let nextId = 10;

  const { icon, esc, md, glyph, kbd, $, $$, later, toast, openModal, closeModal, openPop, closePop } = CC;
  const st = () => F.states[S.state] || F.states.running;
  const live = () => S.state === "running";

  const ORCA = !!CC.THEME;
  const OR = window.ORCA;
  S.ft = { open: new Set(["apps", "apps/server", "apps/server/internal", "apps/server/internal/loop", "docs", "docs/adr"]), q: "", mode: "names" };
  S.view = ORCA && params.get("file") ? { path: params.get("file"), mode: params.get("view") || "" } : null;
  if (ORCA && !PHONE && S.mode !== "review") { S.panel = true; S.tab = "files"; }

  const pathFile = (p) => F.diff.files.find((x) => x.path === p);
  const statusOf = (p) => { const f = pathFile(p); return f ? (f.hunks[0].rows.every((r) => r.k === "+") ? "A" : "M") : ""; };
  const langOf = (p) => ({ go: "go", ts: "ts", tsx: "ts", js: "ts", sql: "sql", md: "md", yml: "yml", json: "ts" })[p.split(".").pop()] || "";
  const KW = {
    go: new Set("break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var nil true false err string int bool error".split(" ")),
    ts: new Set("as async await break case const default else export extends false for from function if import interface let new null return switch true type undefined props".split(" ")),
    sql: new Set("add alter and as begin by column commit create default exists from if in index insert into key not null on or primary references select set table timestamptz text bigint bigserial uuid jsonb unique update values where lock_timeout".split(" ")),
  };

  function hl(text, lang) {
    const s = String(text).replace(/\t/g, "    ");
    if (lang === "md") return /^#{1,6} /.test(s) ? `<span class="hl-k">${esc(s)}</span>` : esc(s);
    const kw = KW[lang];
    if (!kw) return esc(s);
    const re = lang === "sql"
      ? /(--.*$)|('(?:[^'\\]|\\.)*')|\b(\d+)\b|\b([A-Za-z_]\w*)\b/g
      : /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b/g;
    let out = "", i = 0, m;
    while ((m = re.exec(s))) {
      out += esc(s.slice(i, m.index));
      i = re.lastIndex;
      const [w, c, str, num, id] = m;
      const cls = c ? "c" : str ? "s" : num ? "n" : kw.has(lang === "sql" ? id.toLowerCase() : id) ? "k" : s[i] === "(" ? "f" : /^[A-Z]/.test(id) && lang !== "sql" ? "t" : "";
      out += cls ? `<span class="hl-${cls}">${esc(w)}</span>` : esc(w);
    }
    return out + esc(s.slice(i));
  }

  function sourceOf(path) {
    if (OR.files[path]) return { lang: langOf(path), lines: OR.files[path].replace(/\n$/, "").split("\n").map((text, i) => ({ n: i + 1, text })) };
    const f = pathFile(path);
    if (!f) return null;
    const lines = [];
    let next = 1, del = false;
    f.hunks.forEach((h) => {
      const first = h.rows.find((r) => r.new !== "");
      if (first && first.new > next) lines.push({ gap: first.new - next, from: next });
      h.rows.forEach((r) => {
        if (r.new === "") { del = true; return; }
        lines.push({ n: r.new, text: r.text, add: r.k === "+", delBefore: del });
        del = false;
        next = r.new + 1;
      });
    });
    return { lang: langOf(path), lines };
  }

  function mdRender(src) {
    const inline = (s) => esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="#" data-act="toast" data-toast="Opens $2">$1</a>');
    const lines = src.split("\n");
    let html = "", i = 0;
    while (i < lines.length) {
      const l = lines[i];
      const fence = l.match(/^```(\w*)/);
      if (fence) {
        const body = [];
        while (++i < lines.length && !lines[i].startsWith("```")) body.push(lines[i]);
        i++;
        html += `<pre class="md-code"><code>${body.map((b) => hl(b, fence[1])).join("\n")}</code></pre>`;
        continue;
      }
      const h = l.match(/^(#{1,3}) (.*)/);
      if (h) { html += `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`; i++; continue; }
      const list = l.match(/^(- |\d+\. )/);
      if (list) {
        const tag = list[1] === "- " ? "ul" : "ol";
        const items = [];
        while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ""));
        html += `<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${tag}>`;
        continue;
      }
      if (l.startsWith("> ")) { html += `<blockquote>${inline(l.slice(2))}</blockquote>`; i++; continue; }
      if (!l.trim()) { i++; continue; }
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(#|- |\d+\. |> |```)/.test(lines[i])) para.push(lines[i++]);
      html += `<p>${inline(para.join(" "))}</p>`;
    }
    return html;
  }

  const VERB_ICON = { Read: "file", Edit: "pencil", Ran: "terminal", Search: "search" };

  function outBlock(r) {
    let body, n, open = "";
    const df = pathFile(r.target);
    if (OR.outputs[r.target]) {
      body = esc(OR.outputs[r.target]);
      n = OR.outputs[r.target].split("\n").length;
    } else if (r.verb === "Edit" && df) {
      const rows = df.hunks.flatMap((h) => h.rows);
      body = rows.map((x) => `<span class="o-${x.k === "+" ? "a" : x.k === "-" ? "d" : "c"}">${x.k === " " ? " " : x.k === "-" ? "−" : "+"} ${hl(x.text, langOf(r.target))}</span>`).join("");
      n = rows.length;
      open = r.target;
    } else if (sourceOf(r.target)) {
      const src = sourceOf(r.target);
      body = src.lines.filter((x) => !x.gap).map((x) => `<span class="o-c"><i>${x.n}</i>${hl(x.text, src.lang)}</span>`).join("");
      n = src.lines.length;
      open = r.target;
    } else {
      body = esc(r.verb === "Read" ? `Read ${r.target.split("/").pop()} into context.` : "Finished with no output.");
      n = 1;
    }
    const more = n > 9 ? `<button class="ot-more" data-act="otmore">Show full output</button>` : "";
    const link = open ? `<button class="ot-open" data-act="ft" data-path="${esc(open)}" data-mode="${r.verb === "Edit" ? "diff" : "source"}">${icon("files")}Open in the side panel</button>` : "";
    return `<div class="ot-out" data-full="${n <= 9}"><pre class="mono">${body}</pre></div><div class="ot-acts">${more}${link}</div>`;
  }

  function orcaRow(r, fresh = false) {
    return `<div class="ot${r.failed ? " is-failed" : ""}${fresh ? " is-fresh" : ""}" data-open="false">
      <button class="ot-head" data-act="ot" aria-expanded="false">${icon(VERB_ICON[r.verb] || "wrench", "ot-ic")}<span class="ot-verb">${esc(r.verb)}</span><span class="ot-target mono">${esc(r.target)}</span>${r.meta ? `<span class="ot-meta mono">${esc(r.meta)}</span>` : ""}${r.failed ? glyph("failed", "Failed", { hide: true }) : ""}${icon("chevron", "ot-chev")}</button>
      <div class="fold"><div>${outBlock(r)}</div></div></div>`;
  }

  function orcaGroup(g) {
    const open = !!g.live;
    const tail = g.live ? glyph("running", "Running", { hide: true, spin: true }) : g.rows.some((r) => r.failed) ? glyph("failed", "One failed", { hide: true }) : icon("check", "tg-ok");
    return `<div class="tg og" data-open="${open}"${g.live ? " data-live" : ""}>
      <button class="tg-head" data-act="tg" aria-expanded="${open}">${icon("wrench", "tg-ic")}<span class="tg-sum">${esc(g.summary)}</span>${tail}</button>
      <div class="fold"><div class="tg-rows">${g.rows.map((r) => orcaRow(r)).join("")}</div></div></div>`;
  }

  function worked(id, label, dur, items, finalHtml = "", foot = "") {
    return `<div class="rc wk" id="${id}" data-open="false">
      <button class="wk-head rc-toggle" data-act="rc" aria-expanded="false"><span>Worked for ${esc(dur)}</span>${icon("down", "rc-chev")}<span class="wk-label">${esc(label)}</span></button>
      <div class="fold"><div class="run-body">${items.map(item).join("")}</div></div>
      ${finalHtml}${foot}</div>`;
  }

  function orcaRun2() {
    const r2 = F.run2, end = r2.endings[S.ending] || [];
    if (S.ending === "running") {
      return `<div class="run wk is-live" id="run2"><div class="wk-head">${glyph("running", "Working", { hide: true, spin: true })}<span>Working for ${esc(SHELL.rail.current.trail.running.text)}</span><span class="wk-label">${esc(r2.label)}</span></div>
        <div class="run-body">${r2.items.concat(end).map(item).join("")}</div></div>`;
    }
    const finals = end.filter((x) => x.kind === "prose");
    return worked("run2", r2.label, r2.card.duration, r2.items.concat(end.filter((x) => x.kind !== "prose")), finals.map(item).join(""));
  }

  function filesTree() {
    if (S.ft.q) {
      const q = S.ft.q.toLowerCase();
      const all = [];
      const walk = (n, pre) => { const p = pre ? `${pre}/${n.name}` : n.name; if (n.children) n.children.forEach((c) => walk(c, p)); else all.push(p); };
      OR.tree.forEach((n) => walk(n, ""));
      if (S.ft.mode === "contents") {
        const hits = [];
        all.forEach((p) => (sourceOf(p)?.lines || []).forEach((l) => { if (l.text && l.text.toLowerCase().includes(q)) hits.push({ p, l }); }));
        if (!hits.length) return `<p class="ft-empty">No file contains “${esc(S.ft.q)}”.</p>`;
        return hits.slice(0, 40).map(({ p, l }) => `<button class="ft-hit" data-act="ft" data-path="${esc(p)}" data-mode="source"><span class="ft-hit-path mono">${esc(p)}<i>:${l.n}</i></span><span class="ft-hit-line mono">${esc(l.text.trim())}</span></button>`).join("");
      }
      const hits = all.filter((p) => p.toLowerCase().includes(q));
      if (!hits.length) return `<p class="ft-empty">No file name matches “${esc(S.ft.q)}”.</p>`;
      return hits.map((p) => ftRow({ name: p.split("/").pop() }, p, 0, p.split("/").slice(0, -1).join("/"))).join("");
    }
    let html = "";
    const walk = (n, pre, depth) => {
      const p = pre ? `${pre}/${n.name}` : n.name;
      html += ftRow(n, p, depth);
      if (n.children && S.ft.open.has(p)) n.children.forEach((c) => walk(c, p, depth + 1));
    };
    OR.tree.forEach((n) => walk(n, "", 0));
    return html;
  }

  function ftRow(n, p, depth, hint = "") {
    const dir = !!n.children;
    const changed = dir ? F.diff.files.some((f) => f.path.startsWith(`${p}/`)) : statusOf(p);
    const ic = dir ? "folder" : p.endsWith(".md") ? "filemd" : /\.(go|tsx?|sql|js)$/.test(p) ? "filecode" : "file";
    const mark = n.ignored ? icon("ignored", "ft-ign") : dir ? (changed ? '<span class="ft-dot" aria-label="Has changes"></span>' : "") : changed ? `<span class="ft-st" data-st="${changed}" aria-label="${changed === "A" ? "Added" : "Modified"}">${changed}</span>` : "";
    const cur = S.view && S.view.path === p ? ' aria-current="true"' : "";
    return `<button class="ft-row${n.ignored ? " is-ignored" : ""}${changed && !n.ignored ? " is-changed" : ""}" data-act="ft" data-path="${esc(p)}"${dir ? ` aria-expanded="${S.ft.open.has(p)}"` : ""}${cur} style="--d:${depth}">
      <span class="ft-chev">${dir ? icon("chevron") : ""}</span>${icon(ic, "ft-ic")}<span class="ft-name">${esc(n.name)}${hint ? `<i>${esc(hint)}</i>` : ""}</span>${mark}</button>`;
  }

  function codeView(src) {
    return `<div class="cv" role="table" aria-label="Source">${src.lines.map((l) => l.gap
      ? `<div class="cv-gap">${icon("expand")}${l.gap} unchanged ${l.gap === 1 ? "line" : "lines"}</div>`
      : `<div class="cv-ln${l.add ? " is-add" : ""}${l.delBefore ? " is-delb" : ""}" id="cv-${l.n}"><span class="cv-n">${l.n}</span><span class="cv-t">${hl(l.text, src.lang) || " "}</span></div>`).join("")}</div>`;
  }

  function diffView(f) {
    const lang = langOf(f.path);
    return `<div class="cv cv-diff">${f.hunks.map((h) => `<div class="cv-hunk mono">${esc(h.head)}</div>${h.rows.map((r) => `<div class="cv-ln${r.k === "+" ? " is-add" : r.k === "-" ? " is-del" : ""}"><span class="cv-n">${r.old}</span><span class="cv-n">${r.new}</span><span class="cv-k">${r.k === " " ? "" : r.k === "-" ? "−" : "+"}</span><span class="cv-t">${hl(r.text, lang) || " "}</span></div>`).join("")}`).join("")}</div>`;
  }

  function viewer() {
    const v = S.view, src = sourceOf(v.path), df = pathFile(v.path), isMd = v.path.endsWith(".md");
    const modes = [...(isMd && src ? [["preview", "eye", "Preview"]] : []), ...(src ? [["source", "code", "Source"]] : []), ...(df ? [["diff", "changes", "Changes"]] : [])];
    const mode = modes.some((m) => m[0] === v.mode) ? v.mode : modes[0]?.[0];
    const parts = v.path.split("/");
    const st = statusOf(v.path);
    const body = !mode
      ? `<div class="vw-empty">${icon("file")}<b>${esc(parts.at(-1))}</b><span>This file isn’t part of the session fixture, so there’s nothing to show. Try a changed file or a markdown doc.</span></div>`
      : mode === "preview" ? `<article class="mdv">${mdRender(OR.files[v.path])}</article>`
      : mode === "diff" ? diffView(df) : codeView(src);
    const meta = mode === "diff" ? `<span class="diffstat mono"><span class="add">${df.add}</span> <span class="del">${df.del}</span></span>` : src ? `<span class="vw-lines">${src.lines.filter((l) => !l.gap).length} lines</span>` : "";
    return `<div class="vw-bar">
        ${icon(parts.at(-1).endsWith(".md") ? "filemd" : "filecode", "vw-ic")}
        <span class="vw-path mono" title="${esc(v.path)}"><b>${esc(parts.at(-1))}</b><span class="df-dir">${esc(parts.slice(0, -1).join("/"))}</span></span>
        ${st ? `<span class="ft-st" data-st="${st}">${st}</span>` : ""}
        <div class="vw-modes" role="group" aria-label="View">${modes.map(([id, ic, label]) => `<button class="icon-btn" data-act="vwmode" data-mode="${id}" aria-pressed="${mode === id}" aria-label="${label}" title="${label}">${icon(ic)}</button>`).join("")}</div>
        <button class="icon-btn" data-act="vwclose" aria-label="Close the file" title="Close  Esc">${icon("close")}</button>
      </div>
      <div class="vw-sub">${meta}<span class="spacer"></span><button class="btn btn-quiet" data-act="toast" data-toast="Copied ${esc(v.path)}">${icon("copy")}Copy path</button><button class="btn btn-quiet" data-act="toast" data-toast="Opens ${esc(parts.at(-1))} in VS Code">${icon("external")}Open in editor</button></div>
      <div class="vw-body" data-mode="${mode || "empty"}">${body}</div>`;
  }

  function changesPane() {
    const d = F.diff;
    return `<div class="pn-section"><h3>${d.total.files}<span class="h-aside diffstat mono"><span class="add">${d.total.add}</span> <span class="del">${d.total.del}</span></span></h3>
      <div class="chg">${fileOrder.map((id) => {
        const f = fileById[id], st = statusOf(f.path);
        return `<button class="chg-row" data-act="ft" data-path="${esc(f.path)}" data-mode="diff"${S.view?.path === f.path ? ' aria-current="true"' : ""}><span class="ft-st" data-st="${st}">${st}</span><span class="df-path mono"><b>${esc(f.name)}</b><span class="df-dir">${esc(f.dir)}</span></span>${f.protected ? icon("shield", "chg-shield") : ""}<span class="diffstat mono"><span class="add">${f.add}</span> <span class="del">${f.del}</span></span></button>`;
      }).join("")}</div>
      <button class="btn btn-secondary pn-cta" data-act="review">Open the review${kbd("D")}</button></div>`;
  }

  function checksPane() {
    const checks = (S.state === "failed" ? F.checks.failed : []).concat(F.checks.base);
    return `<div class="pn-section"><h3>CI on #${F.session.pr.number}<span class="h-aside">${checks.filter((c) => c.glyph === "done").length} of ${checks.length} passed</span></h3>
      <table class="tbl"><tbody>${checks.map((c) => `<tr><td>${glyph(c.glyph, c.word)}</td><td>${esc(c.name)}</td><td class="muted">${esc(c.attempt)}</td><td class="num">${esc(c.time)}</td></tr>`).join("")}</tbody></table></div>`;
  }

  function paintDrawer() {
    app.dataset.viewer = S.view ? "on" : "off";
    $(".drawer").innerHTML = S.view ? viewer() : "";
    $$(".ft-row, .chg-row").forEach((r) => {
      if (S.view && r.dataset.path === S.view.path) r.setAttribute("aria-current", "true");
      else r.removeAttribute("aria-current");
    });
  }

  function orcaPanel() {
    requestAnimationFrame(paintDrawer);
    const tabs = [["files", "files", "Files"], ["diff", "changes", "Changes"], ["checks", "checks", "Checks"], ["overview", "details", "Details"]];
    const titles = { files: OR.repo, diff: "Changes", checks: "Checks", overview: "Details" };
    const tools = S.tab === "files"
      ? `<button class="icon-btn" data-act="ftcollapse" aria-label="Collapse all folders" title="Collapse all">${icon("outline")}</button><button class="icon-btn" data-act="toast" data-toast="File tree refreshed" aria-label="Refresh">${icon("refresh")}</button>`
      : "";
    const pane = S.tab === "files"
      ? `<div class="ft-tools"><div class="seg2" role="group" aria-label="Search by">${["names", "contents"].map((m) => `<button data-act="ftmode" data-mode="${m}" aria-pressed="${S.ft.mode === m}">${m === "names" ? "Names" : "Contents"}</button>`).join("")}</div>
          <label class="ft-find">${icon("filter")}<span class="sr">${S.ft.mode === "names" ? "Find files" : "Search in files"}</span><input id="ft-q" placeholder="${S.ft.mode === "names" ? "Find files" : "Search in files"}" value="${esc(S.ft.q)}" autocomplete="off"></label></div>
          <div class="ft-list">${filesTree()}</div>`
      : S.tab === "diff" ? changesPane() : S.tab === "checks" ? checksPane() : overview();
    return `<div class="sheet-grip" aria-hidden="true"></div>
      <div class="pn-rail" role="tablist" aria-label="Side panel">${tabs.map(([id, ic, label]) => `<button role="tab" class="pr-tab" data-act="tab" data-tab="${id}" aria-selected="${S.tab === id}" aria-label="${label}" title="${label}">${icon(ic)}${id === "diff" ? `<span class="pr-badge">${F.diff.files.length}</span>` : ""}</button>`).join("")}
        <button class="icon-btn pn-close" data-act="panel" aria-label="Close the side panel" title="Close  \\">${icon("panel")}</button></div>
      <div class="pn-head"><b>${esc(titles[S.tab])}</b>${tools}</div>
      <div class="pn-body pn-orca">${pane}</div>`;
  }

  function openFile(path, mode = "") {
    S.view = { path, mode };
    if (!S.panel) { S.panel = true; app.dataset.panel = "open"; paint("header", "panel"); }
    paintDrawer();
  }

  function railView() {
    const groups = structuredClone(SHELL.rail.groups);
    const cur = SHELL.rail.current;
    const trail = cur.trail[S.state] || { unread: true };
    const g = groups.find((x) => x.key === st().group);
    if (!S.settled) g.rows.unshift({ ...cur, trail, glyph: st().glyph, entering: S.entering && g.key === "needs" });
    groups.find((x) => x.key === "done").doneCount = SHELL.rail.doneCount[CC.scope] + (st().group === "done" ? 1 : 0);
    return groups;
  }

  function renderHeader() {
    const s = F.session;
    return `<button class="icon-btn sh-back" data-act="home" aria-label="Back to sessions">${icon("back")}</button>
      <div class="sh-main">
        <div class="sh-line"><h1 class="sh-title">${esc(s.title)}</h1>${glyph(st().glyph, st().word, { spin: live() })}</div>
        <div class="sh-meta mono"><span>${esc(s.repo)}</span><span>${esc(s.branch)}</span><span>${esc(s.worktree)}</span><span class="sh-age">${esc(s.launched)}</span></div>
      </div>
      <button class="btn btn-quiet sh-review" data-act="review" title="Open the review  D">${icon("diff")}<span class="lbl">Review</span><span class="count">${F.diff.files.length}</span></button>
      <button class="icon-btn" data-act="panel" aria-label="Details" aria-pressed="${S.panel}" title="Details  \\">${icon("panel")}</button>
      <button class="icon-btn" data-act="more" aria-label="Session actions" aria-haspopup="menu" aria-expanded="false">${icon("more")}</button>`;
  }

  function toolRow(r, fresh = false) {
    if (ORCA) return orcaRow(r, fresh);
    return `<div class="tr${r.failed ? " is-failed" : ""}${fresh ? " is-fresh" : ""}">${r.failed ? glyph("failed", "Failed", { hide: true }) : ""}<span class="tr-verb">${esc(r.verb)}</span><span class="tr-target mono">${esc(r.target)}</span>${r.meta ? `<span class="tr-meta mono">${esc(r.meta)}</span>` : ""}</div>`;
  }

  function group(g) {
    if (ORCA) return orcaGroup(g);
    const open = !!g.live;
    const lead = g.live ? glyph("running", "Running", { hide: true, spin: true }) : icon("chevron", "tg-chev");
    const tail = g.live ? "" : `<div class="tg-tail">${g.rows.slice(-2).map((r) => toolRow(r)).join("")}</div>`;
    return `<div class="tg" data-open="${open}"${g.live ? " data-live" : ""}>
      <button class="tg-head" data-act="tg" aria-expanded="${open}">${lead}<span class="tg-sum">${esc(g.summary)}</span></button>
      <div class="fold"><div class="tg-rows">${g.rows.map((r) => toolRow(r)).join("")}</div></div>${tail}</div>`;
  }
  const item = (it) => (it.kind === "prose" ? `<p class="prose">${md(it.text)}</p>` : group(it));

  function bubble({ text, meta, kicker, queued, qi, arriving }) {
    const k = kicker ? `<div class="bubble-kicker">${esc(kicker)}</div>` : "";
    const m = queued
      ? `<span class="bubble-meta">${glyph("queued", "Queued", { hide: true })}${esc(F.composer.queuedHint)}<button class="linklike" data-act="withdraw" data-q="${qi}">Withdraw</button></span>`
      : `<span class="bubble-meta">${esc(meta || "")}</span>`;
    return `<div class="bubble-row${arriving ? " is-arriving" : ""}"${queued ? ' data-queued="true"' : ""}><div class="bubble">${k}<p>${esc(text)}</p></div>${m}</div>`;
  }

  function resultCard(id, label, c, items) {
    if (ORCA) {
      return worked(id, label, c.duration, items, `<p class="prose">${md(c.final)}</p>`,
        `<div class="wk-foot"><span class="diffstat mono"><span class="add">${c.diffstat.add}</span> <span class="del">${c.diffstat.del}</span></span><span>${c.files}</span><span>${c.toolCalls}</span><span>${c.cost}</span><a href="#" class="pr-chip" data-act="toast" data-toast="Opens PR #${F.session.pr.number} on GitHub">${icon("pr")}<span>#${F.session.pr.number}</span></a></div>`);
    }
    return `<div class="rc" id="${id}" data-open="false">
      <div class="rc-top"><span class="rc-label">${label}</span>${glyph("done", "Done")}<span class="rc-meta">${c.duration} · ${c.toolCalls} · ${c.cost}</span></div>
      <p class="rc-final">${md(c.final)}</p>
      <div class="rc-foot">
        <span class="diffstat mono"><span class="add">${c.diffstat.add}</span> <span class="del">${c.diffstat.del}</span></span>
        <span class="rc-files">${c.files}</span>
        <a href="#" class="pr-chip" data-act="toast" data-toast="Opens PR #${F.session.pr.number} on GitHub">${icon("pr")}<span>#${F.session.pr.number}</span></a>
        <button class="rc-toggle" data-act="rc" aria-expanded="false"><span>Show run</span>${icon("chevron", "rc-chev")}</button>
      </div>
      <div class="fold"><div class="run-body">${items.map(item).join("")}</div></div>
    </div>`;
  }

  function rawLines() {
    const lines = [];
    const push = (run, it) => {
      if (it.kind === "prose") lines.push(`{"run":${run},"type":"assistant","text":${JSON.stringify(it.text)}}`);
      else it.rows.forEach((r) => lines.push(`{"run":${run},"type":"tool_use","name":"${r.verb === "Ran" ? "Bash" : r.verb}","input":${JSON.stringify(r.target)}}`));
    };
    F.run1.items.forEach((it) => push(1, it));
    F.run2.items.concat(F.run2.endings[S.ending] || []).forEach((it) => push(2, it));
    return lines;
  }

  function renderTranscript() {
    if (S.raw) {
      const lines = rawLines().filter((l) => l.toLowerCase().includes(S.rawFilter.toLowerCase()));
      return `<div class="raw">
        <div class="raw-bar"><label class="tree-filter">${icon("search")}<input id="raw-filter" placeholder="Filter the raw log" value="${esc(S.rawFilter)}"></label>
          <button class="btn btn-secondary" data-act="raw">Back to the transcript</button></div>
        ${lines.length ? `<pre class="raw-log">${lines.map((l) => esc(l).replace(/(&quot;\w+&quot;):/g, '<span class="k">$1</span>:')).join("\n")}</pre>` : `<div class="raw-log empty"><b>No lines match “${esc(S.rawFilter)}”.</b><span>Filter by a tool name like Bash, or a path.</span></div>`}</div>`;
    }
    const r2 = F.run2;
    const run2 = S.run2Folded
      ? resultCard("run2", r2.label, r2.card, r2.items.concat(r2.endings.running.map((g) => ({ ...g, live: false, summary: "Ran tests, edited 1 file" }))))
      : ORCA ? orcaRun2()
      : `<div class="run" id="run2"><div class="run-mark"><span>${r2.label}</span></div>${r2.items.map(item).join("")}${(r2.endings[S.ending] || []).map(item).join("")}</div>`;
    const replies = S.replies.map((r) => bubble(r)).join("");
    const run3 = S.run3
      ? `<div class="run" id="run3"><div class="run-mark"><span>Run 3</span></div>${group({ live: true, summary: S.run3, rows: [{ verb: "Read", target: "apps/server/internal/loop/drain.go" }] })}</div>`
      : "";
    const queued = S.queued.map((text, i) => bubble({ text, queued: true, qi: i })).join("");
    return `<div class="transcript">
      ${bubble({ text: F.prompt.text, meta: F.prompt.meta })}
      ${resultCard("run1", F.run1.label, F.run1, F.run1.items)}
      ${bubble({ text: F.followUp.text, meta: F.followUp.meta })}
      ${run2}${replies}${run3}${queued}
    </div>`;
  }

  function renderCard() {
    if (S.settled) return `<section class="nc" data-tone="quiet"><div class="nc-head">${glyph("running", "Settling", { spin: true })}</div><p class="nc-why">Settle is queued. The loop closes #212 and removes the worktree on its next tick.</p></section>`;
    const c = F.cards[S.state];
    if (!c) return "";
    const tone = c.quiet ? "quiet" : c.glyph === "failed" ? "failed" : "attention";
    return `<section class="nc" data-tone="${tone}" aria-label="${esc(c.word)}">
      <div class="nc-head">${glyph(c.glyph, c.word)}</div>
      <h2 class="nc-title">${esc(c.title)}</h2>
      <p class="nc-why">${md(c.why)}</p>
      <div class="nc-actions">${c.actions.map((a) => `<button class="btn ${a.primary ? "btn-primary" : "btn-secondary"}" data-act="card" data-card="${a.act}" data-option="${esc(a.label)}">${esc(a.label)}${a.key && !PHONE ? kbd(a.key) : ""}</button>`).join("")}</div>
    </section>`;
  }

  const chipBtn = (kind) => `<button type="button" class="chip" data-act="chip" data-chip="${kind}" aria-haspopup="listbox" aria-expanded="false">${esc(kind === "model" ? S.model : `${S.effort} effort`)}${icon("down")}</button>`;

  function renderComposer() {
    const chip = S.chip ? `<div class="cm-chip"><span>${esc(S.chip.label)}</span><b>${esc(S.chip.title)}</b><button type="button" class="icon-btn" data-act="unchip" aria-label="Clear">${icon("close")}</button></div>` : "";
    if (ORCA) {
      const s = F.session;
      return `<form class="composer oc">
        ${chip}
        <label class="sr" for="cm-input">Message</label>
        <textarea id="cm-input" rows="2" placeholder="${live() ? F.composer.queuedPlaceholder : F.composer.placeholder}"></textarea>
        <div class="cm-foot">
          <button type="button" class="icon-btn" data-act="toast" data-toast="Attach a file or screenshot" aria-label="Attach">${icon("plus")}</button>
          <button type="button" class="icon-btn" data-act="toast" data-toast="Permissions: edits stay inside the worktree" aria-label="Permissions">${icon("shield")}</button>
          ${live() ? `<span class="cm-hint">${glyph("queued", "Queued", { hide: true })}${F.composer.queuedHint}</span>` : ""}
          <span class="cm-spacer"></span>${chipBtn("model")}${chipBtn("effort")}
          <button type="button" class="icon-btn" data-act="toast" data-toast="Dictation starts here" aria-label="Dictate">${icon("mic")}</button>
          <button type="submit" class="send" aria-label="${live() ? "Queue" : "Send"}" disabled>${icon("send")}</button></div>
      </form>
      <div class="cm-status"><span>${icon("machine")}${esc(OR.machine)}</span><span>${icon("folder")}<span class="mono">${esc(s.worktree)}</span></span><span>${icon("branch")}<span class="mono">${esc(s.branch)}</span></span></div>`;
    }
    return `<form class="composer">
      ${chip}
      <label class="sr" for="cm-input">Message</label>
      <textarea id="cm-input" rows="1" placeholder="${live() ? F.composer.queuedPlaceholder : F.composer.placeholder}"></textarea>
      <div class="cm-foot">${chipBtn("model")}${chipBtn("effort")}
        ${live() ? `<span class="cm-hint">${glyph("queued", "Queued", { hide: true })}${F.composer.queuedHint}</span>` : ""}
        <button type="submit" class="send" aria-label="${live() ? "Queue" : "Send"}" disabled>${icon("send")}</button></div>
    </form>`;
  }

  function overview() {
    const s = F.session;
    const checks = (S.state === "failed" ? F.checks.failed : []).concat(F.checks.base);
    const liveGlyph = { running: ["running", "Running", true], needs: ["attention", "Needs you"], review: ["done", "Done"], failed: ["failed", "Failed"], killed: ["failed", "Stopped"], done: ["done", "Done"] }[S.state];
    let lastRun = "";
    const runs = F.runs.map((r) => {
      const head = r.run !== lastRun ? `<tr class="run-group"><td colspan="5">${r.run}</td></tr>` : "";
      lastRun = r.run;
      const g = r.glyph === "live" ? glyph(liveGlyph[0], liveGlyph[1], { hide: true, spin: !!liveGlyph[2] }) : glyph(r.glyph, r.outcome, { hide: true });
      return `${head}<tr class="run-row" data-act="runrow" data-run="${r.run === "Run 1" ? "run1" : "run2"}"><td>${g}</td><td>${esc(r.step)}</td><td class="muted">${r.start}</td><td class="num">${r.duration}</td><td class="num">${r.tokens}</td></tr>`;
    }).join("");
    const dep = (d) => `<li>${glyph(d.glyph, d.word, { hide: true })}<span class="dep-title">${esc(d.title)}</span><span class="dep-ref">${d.ref}</span></li>`;
    const k = F.stack;
    return `<div class="pn-section">
        <a href="#" class="pr-line" data-act="toast" data-toast="Opens PR #${s.pr.number} on GitHub">${icon("pr")}<span class="pr-num">#${s.pr.number}</span><span class="pr-title">${esc(s.pr.title)}</span></a>
        <span class="pr-state">${S.state === "done" ? s.pr.merged : s.pr.state}</span>
      </div>
      <div class="pn-section"><dl class="stats">${s.stats.map((x) => `<div class="stat"><dt>${x.label}</dt><dd>${x.value}${x.sub ? `<small>${x.sub}</small>` : ""}</dd></div>`).join("")}</dl></div>
      <div class="pn-section"><h3>Protected paths<span class="h-aside">${F.protected.length}</span></h3>
        <ul class="protect">${F.protected.map((p) => `<li><span class="mono">${esc(p.path).replace(/\//g, "/<wbr>")}</span><span class="rule">${esc(p.rule)}</span></li>`).join("")}</ul></div>
      <div class="pn-section"><h3>Checks</h3><table class="tbl"><tbody>${checks.map((c) => `<tr><td>${glyph(c.glyph, c.word)}</td><td>${esc(c.name)}</td><td class="muted">${esc(c.attempt)}</td><td class="num">${esc(c.time)}</td></tr>`).join("")}</tbody></table></div>
      <div class="pn-section"><h3>Runs</h3>
        <table class="tbl"><thead><tr><th></th><th>Step</th><th>Start</th><th class="num">Time</th><th class="num">Tokens</th></tr></thead><tbody>${runs}</tbody></table></div>
      <div class="pn-section"><h3>Tool calls<span class="h-aside">34</span></h3>
        <ul class="mixes">${F.tools.map((t) => `<li><span class="mix-name">${t.name}</span><span class="meter"><span class="meter-fill" style="width:${t.pct}%"></span></span><span class="mix-n">${t.count}</span></li>`).join("")}</ul>
        <h4>Stages</h4>
        <ul class="mixes">${F.stages.map((t) => `<li><span class="mix-name">${t.name}</span><span></span><span class="mix-n">${t.time}</span></li>`).join("")}</ul>
        <a href="insights.html?ticket=212" class="pn-link">${esc(F.insightsLink)}${icon("arrow")}</a></div>
      <div class="pn-section"><h3>Feature</h3>
        <div class="stack-head"><b>${esc(k.feature)}</b><span>${k.merged} of ${k.total} merged · ${k.wave}</span></div>
        <div class="meter"><span class="meter-fill is-done" style="width:${k.pct}%"></span></div>
        <h4>Blocked by</h4><ul class="deps">${k.blockers.map(dep).join("")}</ul>
        <h4>Unlocks</h4><ul class="deps">${k.unlocks.map(dep).join("")}</ul>
        <h4>In flight</h4><ul class="deps">${k.inFlight.map(dep).join("")}</ul>
        <div class="stack-links"><a href="#" class="pn-link" data-act="toast" data-toast="Opens the feature graph">Feature graph ${kbd("F")}</a><a href="#" class="pn-link" data-act="toast" data-toast="Opens the feature board">Board${icon("arrow")}</a></div>
      </div>`;
  }

  function diffSummary() {
    const d = F.diff;
    return `<div class="pn-section"><h3>${d.total.files}<span class="h-aside diffstat mono"><span class="add">${d.total.add}</span> <span class="del">${d.total.del}</span></span></h3>
      <ul class="dfl">${fileOrder.map((id) => {
        const f = fileById[id];
        return `<li>${S.rv.viewed.has(id) ? icon("check", "tick") : f.protected ? icon("shield") : icon("diff")}<span class="df-path mono"><span class="df-dir">${esc(f.dir)}</span>${esc(f.name)}</span><span class="diffstat mono"><span class="add">${f.add}</span> <span class="del">${f.del}</span></span></li>`;
      }).join("")}</ul>
      <button class="btn btn-secondary pn-cta" data-act="review">Open the review${kbd("D")}</button></div>`;
  }

  function renderPanel() {
    if (ORCA) return orcaPanel();
    const tab = (id, label, extra = "") => `<button role="tab" class="pn-tab" data-act="tab" data-tab="${id}" aria-selected="${S.tab === id}">${label}${extra}</button>`;
    return `<div class="sheet-grip" aria-hidden="true"></div>
      <div class="pn-tabs" role="tablist">${tab("overview", "Overview")}${tab("diff", "Diff", `<span class="tab-count">${F.diff.files.length}</span>`)}
        <button class="icon-btn pn-close" data-act="panel" aria-label="Close the details">${icon("close")}</button></div>
      <div class="pn-body" data-show="${S.tab}"><div class="pn-pane" data-pane="overview">${overview()}</div><div class="pn-pane" data-pane="diff">${diffSummary()}</div></div>`;
  }

  const commentsOn = (lid) => S.rv.comments.filter((c) => c.lid === lid);
  const fileComments = (fid) => S.rv.comments.filter((c) => c.lid.startsWith(`${fid}:`));

  function thread(lid) {
    const list = commentsOn(lid).map((c) => S.rv.form && S.rv.form.edit === c.id ? "" :
      `<div class="cmt"><div class="cmt-head"><b>You</b><span class="pending">Pending</span><span class="cmt-acts"><button data-act="cedit" data-c="${c.id}">Edit</button><button data-act="cdel" data-c="${c.id}">Delete</button></span></div><p>${esc(c.text)}</p></div>`).join("");
    const form = S.rv.form && S.rv.form.lid === lid
      ? `<div class="cmt-form"><textarea id="cmt-input" placeholder="Leave a comment for the agent" aria-label="Comment">${esc(S.rv.form.text || "")}</textarea><div class="cmt-form-acts"><button class="btn btn-quiet" data-act="ccancel">Cancel</button><button class="btn btn-secondary" data-act="csave">${S.rv.form.edit ? "Save" : "Add comment"}${kbd("⌘↵")}</button></div></div>`
      : "";
    return list || form ? `<div class="thread">${list}${form}</div>` : "";
  }

  function renderFile(fid) {
    const f = fileById[fid];
    const open = S.rv.open.has(fid);
    const viewed = S.rv.viewed.has(fid);
    const nc = fileComments(fid).length;
    const hunks = f.hunks.map((h, hi) => {
      let gap = "";
      if (h.gap) {
        gap = S.rv.revealed.has(`${fid}:${hi}`)
          ? h.gap.lines.map((t) => `<div class="ln"><span class="ln-o"></span><span class="ln-n"></span><span class="ln-k"></span><span class="ln-t">${esc(t.replace(/\t/g, "    "))}</span></div>`).join("")
          : `<button class="gap" data-act="gap" data-gap="${fid}:${hi}">${icon("expand")}Show ${h.gap.label}</button>`;
      }
      const rows = h.rows.map((r, ri) => {
        const lid = `${fid}:${hi}:${ri}`;
        const cls = r.k === "+" ? " add" : r.k === "-" ? " del" : "";
        const focus = S.rv.focus === lid ? " is-focus" : "";
        return `<div class="ln${cls}${focus}" data-lid="${lid}" data-k="${r.k === " " ? "c" : r.k === "+" ? "a" : "d"}"><span class="ln-o">${r.old}</span><span class="ln-n">${r.new}</span><span class="ln-k">${r.k === " " ? "" : r.k === "-" ? "−" : "+"}</span><span class="ln-t">${esc(r.text.replace(/\t/g, "    ")) || " "}</span><button class="ln-add" data-act="cadd" data-lid="${lid}" aria-label="Comment on line ${r.new || r.old}">${icon("plus")}</button></div>${thread(lid)}`;
      }).join("");
      return `${gap}<div class="hunk-head">${esc(h.head)}</div>${rows}`;
    }).join("");
    const protect = f.protected ? `<div class="rf-protect">${icon("shield")}<span>${esc(f.protected)}</span></div>` : "";
    return `<section class="rf" id="rf-${fid}" data-file="${fid}" data-open="${open}">
      <div class="rf-head">
        <button class="rf-toggle" data-act="rftoggle" aria-expanded="${open}">${icon("chevron")}<span class="rf-path mono"><span class="df-dir">${esc(f.dir)}</span>${esc(f.name)}</span></button>
        ${f.protected ? `<span class="flag">${icon("shield")}Protected</span>` : ""}
        ${nc ? `<span class="rf-ccount">${icon("comment")}${nc}</span>` : ""}
        <span class="diffstat mono"><span class="add">${f.add}</span> <span class="del">${f.del}</span></span>
        <button class="viewed" data-act="viewed" aria-pressed="${viewed}"><span class="vbox">${icon("check")}</span>Viewed</button>
      </div>
      <div class="fold"><div>${protect}<div class="code">${hunks}</div></div></div>
    </section>`;
  }

  function treeRow(fid, depth) {
    const f = fileById[fid];
    const viewed = S.rv.viewed.has(fid);
    const match = !S.rv.filter || f.path.toLowerCase().includes(S.rv.filter.toLowerCase());
    const mark = viewed ? icon("check", "tick") : f.protected ? icon("shield") : "";
    return `<button class="tf${viewed ? " is-viewed" : ""}${S.rv.current === fid ? " is-current" : ""}" data-act="tf" data-file="${fid}" style="--depth:${depth}"${match ? "" : " hidden"}>
      <span class="tf-mark">${mark}</span><span class="tf-name">${esc(f.name)}</span><span class="diffstat mono"><span class="add">${f.add}</span> <span class="del">${f.del}</span></span></button>`;
  }

  function renderTree() {
    let html = "";
    const walk = (d, depth) => {
      const files = (d.files || []).map((i) => F.diff.files[i].id);
      const hasMatch = (dd) => (dd.files || []).some((i) => !S.rv.filter || F.diff.files[i].path.toLowerCase().includes(S.rv.filter.toLowerCase())) || (dd.dirs || []).some(hasMatch);
      html += `<div class="td" style="padding-left:${8 + depth * 12}px"${hasMatch(d) ? "" : " hidden"}>${icon("folder")}${esc(d.name)}</div>`;
      (d.dirs || []).forEach((x) => walk(x, depth + 1));
      files.forEach((fid) => { html += treeRow(fid, depth + 1); });
    };
    F.diff.tree.forEach((d) => walk(d, 0));
    return html;
  }

  function reviewProgress() {
    const n = S.rv.viewed.size, t = fileOrder.length;
    return `${glyph(n === t ? "done" : "queued", n === t ? "Reviewed" : "In review", { hide: true })}<span>${n} of ${t} viewed</span><span class="meter"><span class="meter-fill is-done" style="width:${(n / t) * 100}%"></span></span>`;
  }

  function reviewDock() {
    const n = S.rv.comments.length, t = fileOrder.length, all = S.rv.viewed.size === t;
    return `<button class="rv-ccount" data-act="pending" aria-haspopup="dialog" aria-expanded="false">${icon("comment")}${n} ${n === 1 ? "comment" : "comments"}</button>
      <span class="rv-sep"></span>${chipBtn("model")}${chipBtn("effort")}<span class="spacer"></span>
      ${all ? `<span class="rv-done is-arriving">${glyph("done", `All ${t} files reviewed`)}</span>` : ""}
      <button class="btn ${n || all ? "btn-primary" : "btn-secondary"}" data-act="request">Request changes</button>`;
  }

  function pager() {
    const i = fileOrder.indexOf(S.rv.current);
    const side = (fid, dir) => fid
      ? `<button class="btn btn-secondary" data-act="rvstep" data-step="${dir}">${dir < 0 ? icon("back") : ""}<span class="mono">${esc(fileById[fid].name)}</span>${dir > 0 ? icon("chevron") : ""}</button>`
      : "<span></span>";
    return `<nav class="rv-pager" aria-label="Files">${side(fileOrder[i - 1], -1)}<span class="rv-pos">${i + 1} of ${fileOrder.length}</span>${side(fileOrder[i + 1], 1)}</nav>`;
  }

  function renderReview() {
    const d = F.diff;
    return `<div class="rv-head">
        <button class="icon-btn" data-act="rvback" aria-label="Back" title="Back to the transcript  Esc">${icon("back")}</button>
        <div class="rv-title"><h1>Review</h1><span class="mono">${esc(F.session.branch)} → ${d.base} · ${d.tip}</span></div>
        <div class="rv-progress">${reviewProgress()}</div>
        <button class="icon-btn" data-act="keys" aria-label="Keyboard shortcuts" title="Shortcuts  ?"><kbd>?</kbd></button>
      </div>
      <div class="rv-body">
        <nav class="tree" aria-label="Changed files"><label class="tree-filter">${icon("search")}<input id="tree-filter" placeholder="Filter files" value="${esc(S.rv.filter)}">${kbd("/")}</label><div class="tree-list">${renderTree()}</div></nav>
        <div class="diffs" tabindex="-1">${fileOrder.map(renderFile).join("")}${PHONE ? pager() : ""}</div>
      </div>
      <div class="rv-bar"><div class="rv-dock">${reviewDock()}</div></div>`;
  }

  const app = document.getElementById("app");
  app.innerHTML = `<aside class="rail" aria-label="Navigation and sessions"></aside>
    <main class="session"><header class="sh"></header><div class="scroll"><div class="scroll-inner"></div></div><div class="dock"></div><div class="review"></div></main>
    <div class="scrim" data-act="panel"></div>${ORCA ? '<aside class="drawer" aria-label="File viewer"></aside>' : ""}<aside class="panel" aria-label="Session details"></aside>`;
  app.dataset.screen = S.screen === "rail" ? "rail" : "page";
  CC.boot({
    page: "session",
    current: SHELL.rail.current.id,
    groups: railView,
    keys: SHELL.keymap.slice(1),
    onAct: (act, t, e) => onAct(act, t, e),
    onKey: (e) => onKey(e),
    onEscape: (e, typing) => onEscape(e, typing),
  });

  const scroller = $(".scroll");
  const toBottom = () => { scroller.scrollTop = scroller.scrollHeight; };
  const nearBottom = () => scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 120;

  function paint(...parts) {
    const all = !parts.length;
    app.dataset.panel = S.panel ? "open" : "closed";
    $(".session").dataset.mode = S.mode;
    if (all || parts.includes("rail")) CC.paintRail();
    if (all || parts.includes("header")) $(".sh").innerHTML = renderHeader();
    if (all || parts.includes("transcript")) {
      const stick = nearBottom();
      $(".scroll-inner").innerHTML = renderTranscript();
      if (stick || all) requestAnimationFrame(toBottom);
    }
    if (all || parts.includes("dock")) { $(".dock").innerHTML = `${renderCard()}${renderComposer()}`; bindComposer(); }
    if (all || parts.includes("panel")) $(".panel").innerHTML = renderPanel();
    if (all || parts.includes("review")) {
      const keep = $(".diffs") ? $(".diffs").scrollTop : 0;
      $(".review").innerHTML = renderReview();
      $(".review").dataset.rscreen = S.rv.screen;
      $(".diffs").scrollTop = keep;
      $(".diffs").addEventListener("scroll", trackCurrent, { passive: true });
      if (PHONE) showPhoneFile();
    }
  }

  function bindComposer() {
    const input = $("#cm-input");
    const send = $(".send");
    const sync = () => {
      input.style.height = "auto";
      input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
      send.disabled = !input.value.trim();
    };
    input.addEventListener("input", sync);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $(".composer").requestSubmit(); } });
    $(".composer").addEventListener("submit", (e) => { e.preventDefault(); submit(input.value.trim()); });
    if (S.chip && S.chip.prefill) { input.value = S.chip.prefill; S.chip.prefill = ""; }
    sync();
  }

  function setState(next, { enter = false } = {}) {
    S.state = next;
    S.entering = enter;
    paint("rail", "header", "dock", "panel");
  }

  function leaveCard(then) {
    const card = $(".nc");
    if (!card || REDUCE) return then();
    card.classList.add("is-leaving");
    setTimeout(then, 200);
  }

  function startRun3(summary) {
    S.run3 = summary;
    setState("running");
    paint("transcript");
  }

  function submit(text) {
    if (!text) return;
    if (live()) {
      S.queued.push(text);
      paint("transcript", "dock");
      $$(".bubble-row[data-queued]").pop()?.classList.add("is-arriving");
      toBottom();
      return;
    }
    const chip = S.chip;
    S.chip = null;
    leaveCard(() => {
      S.replies.push({ text, meta: "You · now", kicker: chip ? (chip.kind === "fixci" ? "Fix CI" : `Replying to: ${chip.title}`) : "", arriving: true });
      S.state = "between";
      $(".dock").innerHTML = renderComposer();
      bindComposer();
      paint("transcript");
      toBottom();
      S.replies.forEach((r) => { r.arriving = false; });
      later(700, () => startRun3(chip && chip.kind === "fixci" ? "Fixing CI" : "Reading your reply"));
    });
  }

  function reply(prefillOption = "") {
    const c = F.cards[S.state] || F.cards.needs;
    S.chip = { label: "Replying to", title: c.title, kind: "reply", prefill: prefillOption };
    paint("dock");
    $("#cm-input").focus();
  }

  function fixCI() {
    S.chip = { label: "Fix CI", title: "edit the prompt, then send", kind: "fixci", prefill: F.fixCIPrompt };
    S.mode = "transcript";
    paint();
    const input = $("#cm-input");
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  function verb(key) {
    const v = F.verbTable[key];
    if (!v) return;
    if (key === "raw") { S.raw = !S.raw; S.mode = "transcript"; paint("transcript"); return; }
    if (key === "pr") return toast(`Opens PR #${F.session.pr.number} on GitHub`);
    if (key === "graph") return toast("Opens the feature graph for Talk to a running agent");
    if (key === "fixci") return fixCI();
    if (v.confirm) return confirmVerb(key);
    if (key === "rerun") {
      S.pending.add("rerun");
      toast("Re-run queued. The loop starts it on its next tick.");
      later(1200, () => { S.pending.delete("rerun"); leaveCard(() => startRun3("Re-running from the last prompt")); });
    }
  }

  function confirmVerb(key) {
    const v = F.verbTable[key];
    CC.confirm({ ...v.confirm, danger: v.danger }, () => confirmed(key));
  }

  function confirmed(key) {
    if (key === "settle") {
      leaveCard(() => { S.settled = true; paint("dock", "rail"); toast("Settle queued for #212"); });
    } else if (key === "kill") {
      toast("Kill queued for run 2 · pgid 48213");
      later(900, () => leaveCard(() => {
        const g = $(".tg[data-live]");
        if (g) g.outerHTML = group({ summary: "Killed while running tests", rows: F.run2.endings.running[0].rows.concat([{ verb: "Ran", target: "go test ./apps/server/internal/loop/...", failed: true }]) });
        setState("killed", { enter: true });
      }));
    } else if (key === "remove") {
      S.pending.add("remove");
      toast("Remove queued. The loop deletes the worktree on its next tick.");
    } else if (key === "disarm") {
      S.pending.add("disarm");
      toast("Disarm queued. The loop drops the armed launch on its next tick.");
    }
  }

  function moreMenu(anchor) {
    const keys = F.verbs[S.state] || F.verbs.needs;
    let lastSection = "";
    const items = keys.map((k) => {
      const v = F.verbTable[k];
      const label = k === "raw" ? (S.raw ? "Hide the raw log" : v.label) : v.label;
      const pending = S.pending.has(k);
      const sep = v.section !== lastSection && lastSection ? '<div class="mi-sep"></div>' : "";
      lastSection = v.section;
      const disabled = pending || v.unavailable;
      const aside = pending ? '<span class="mi-aside">Queued</span>' : v.unavailable ? `<span class="mi-aside">${esc(v.unavailable)}</span>` : "";
      return `${sep}<button class="mi${v.danger ? " is-danger" : ""}" role="menuitem" data-pick="${k}"${disabled ? ' aria-disabled="true"' : ""}><span class="mi-label">${esc(label)}</span>${aside}${disabled ? "" : kbd(v.key)}</button>`;
    }).join("");
    openPop(anchor, `<div class="pop-title">Session</div>${items}`, (k) => {
      const v = F.verbTable[k];
      if (S.pending.has(k)) return toast(`${v.label} is already queued`);
      if (v.unavailable) return toast(v.why);
      verb(k);
    });
  }

  function chipMenu(anchor) {
    const kind = anchor.dataset.chip;
    const list = kind === "model" ? F.session.models : F.session.efforts;
    const cur = kind === "model" ? S.model : S.effort;
    openPop(anchor, `<div class="pop-title">${kind === "model" ? "Model" : "Effort"} for the next run</div>${list.map((x) => `<button class="mi" role="menuitemradio" aria-checked="${x === cur}" data-pick="${esc(x)}">${esc(x)}${x === cur ? icon("check", "check") : ""}</button>`).join("")}`, (x) => {
      if (kind === "model") S.model = x; else S.effort = x;
      $$(`.chip[data-chip=${kind}]`).forEach((c) => { c.innerHTML = `${esc(kind === "model" ? S.model : `${S.effort} effort`)}${icon("down")}`; });
    });
  }

  function pendingMenu(anchor) {
    const list = S.rv.comments;
    if (!list.length) return openPop(anchor, '<div class="pop-title">No comments yet. Press C on a line to add one.</div>', () => {});
    openPop(anchor, `<div class="pop-title">Pending comments</div>${list.map((c) => {
      const [fid, h, r] = c.lid.split(":");
      const row = fileById[fid].hunks[h].rows[r];
      return `<button class="pcm" data-pick="${c.id}"><span class="mono">${esc(fileById[fid].name)}:${row.new || row.old}</span><span>${esc(c.text)}</span></button>`;
    }).join("")}`, (id) => {
      const c = list.find((x) => String(x.id) === id);
      if (c) focusLine(c.lid, true);
    });
  }

  function openReview() {
    S.mode = "review";
    S.panel = false;
    S.raw = false;
    S.rv.screen = "list";
    paint();
    if (!PHONE) $(".diffs").focus({ preventScroll: true });
  }
  function closeReview() {
    S.mode = "transcript";
    paint();
  }

  function trackCurrent() {
    const box = $(".diffs");
    const top = box.getBoundingClientRect().top + 48;
    let cur = fileOrder[0];
    $$(".rf:not([hidden])", box).forEach((el) => { if (el.getBoundingClientRect().top <= top) cur = el.dataset.file; });
    if (cur !== S.rv.current) {
      S.rv.current = cur;
      $$(".tf").forEach((t) => t.classList.toggle("is-current", t.dataset.file === cur));
    }
  }

  function goFile(fid, { focus = false } = {}) {
    S.rv.current = fid;
    if (PHONE) { S.rv.screen = "file"; $(".review").dataset.rscreen = "file"; showPhoneFile(); }
    $$(".tf").forEach((t) => t.classList.toggle("is-current", t.dataset.file === fid));
    const el = $(`#rf-${fid}`);
    if (!PHONE) el.scrollIntoView({ block: "start", behavior: REDUCE ? "auto" : "smooth" });
    else $(".diffs").scrollTop = 0;
    if (focus) {
      if (!S.rv.open.has(fid)) toggleFile(fid, true);
      const first = $(".ln", el);
      if (first) setFocus(first.dataset.lid, false);
    }
  }

  function showPhoneFile() {
    $$(".rf").forEach((el) => { el.hidden = S.rv.screen === "file" && el.dataset.file !== S.rv.current; });
    const p = $(".rv-pager");
    if (p) p.outerHTML = pager();
  }

  function toggleFile(fid, open = !S.rv.open.has(fid)) {
    if (open) S.rv.open.add(fid); else S.rv.open.delete(fid);
    const el = $(`#rf-${fid}`);
    el.dataset.open = String(open);
    $(".rf-toggle", el).setAttribute("aria-expanded", String(open));
  }

  function markViewed(fid, advance = false) {
    const on = !S.rv.viewed.has(fid);
    if (on) S.rv.viewed.add(fid); else S.rv.viewed.delete(fid);
    const el = $(`#rf-${fid}`);
    $(".viewed", el).setAttribute("aria-pressed", String(on));
    toggleFile(fid, !on);
    const tf = $(`.tf[data-file="${fid}"]`);
    tf.outerHTML = treeRow(fid, +tf.style.getPropertyValue("--depth"));
    $(".rv-progress").innerHTML = reviewProgress();
    $(".rv-dock").innerHTML = reviewDock();
    if (on && advance) {
      const next = fileOrder.find((id) => !S.rv.viewed.has(id));
      if (next) goFile(next, { focus: true });
    }
  }

  function setFocus(lid, scroll = true) {
    $$(".ln.is-focus").forEach((el) => el.classList.remove("is-focus"));
    S.rv.focus = lid;
    const el = $(`.ln[data-lid="${lid}"]`);
    if (!el) return;
    el.classList.add("is-focus");
    const fid = lid.split(":")[0];
    if (fid !== S.rv.current) { S.rv.current = fid; $$(".tf").forEach((t) => t.classList.toggle("is-current", t.dataset.file === fid)); }
    if (scroll) el.scrollIntoView({ block: "nearest" });
  }

  function focusLine(lid, scroll) {
    const fid = lid.split(":")[0];
    if (!S.rv.open.has(fid)) toggleFile(fid, true);
    if (PHONE) { S.rv.current = fid; S.rv.screen = "file"; $(".review").dataset.rscreen = "file"; showPhoneFile(); }
    setFocus(lid, false);
    if (scroll) $(`.ln[data-lid="${lid}"]`).scrollIntoView({ block: "center", behavior: REDUCE ? "auto" : "smooth" });
  }

  function visibleLines() {
    return $$(".rf:not([hidden])").filter((el) => S.rv.open.has(el.dataset.file)).flatMap((el) => $$(".ln[data-lid]", el));
  }

  function moveLine(step) {
    const lines = visibleLines();
    if (!lines.length) return;
    const i = lines.findIndex((el) => el.dataset.lid === S.rv.focus);
    const next = lines[Math.max(0, Math.min(lines.length - 1, i < 0 ? 0 : i + step))];
    setFocus(next.dataset.lid);
  }

  function moveChange(step) {
    const lines = visibleLines();
    const starts = lines.filter((el, i) => el.dataset.k !== "c" && (i === 0 || lines[i - 1].dataset.k === "c" || lines[i - 1].closest(".rf") !== el.closest(".rf")));
    if (!starts.length) return;
    const i = lines.findIndex((el) => el.dataset.lid === S.rv.focus);
    const pick = step > 0 ? starts.find((el) => lines.indexOf(el) > i) : [...starts].reverse().find((el) => lines.indexOf(el) < i);
    if (pick) { setFocus(pick.dataset.lid, false); pick.scrollIntoView({ block: "center" }); }
  }

  function moveFile(step) {
    const i = fileOrder.indexOf(S.rv.current);
    const next = fileOrder[Math.max(0, Math.min(fileOrder.length - 1, i + step))];
    goFile(next, { focus: true });
  }

  function rerenderFile(fid) {
    const el = $(`#rf-${fid}`);
    el.outerHTML = renderFile(fid);
    if (PHONE) showPhoneFile();
  }

  function openForm(lid, edit = null) {
    const fid = lid.split(":")[0];
    const prev = S.rv.form;
    S.rv.form = { lid, edit, text: edit ? S.rv.comments.find((c) => c.id === edit).text : "" };
    if (prev && prev.lid.split(":")[0] !== fid) rerenderFile(prev.lid.split(":")[0]);
    if (!S.rv.open.has(fid)) S.rv.open.add(fid);
    rerenderFile(fid);
    setFocus(lid, false);
    const ta = $("#cmt-input");
    ta.focus();
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); saveComment(); }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cancelComment(); }
    });
  }
  function saveComment() {
    const ta = $("#cmt-input");
    const text = ta.value.trim();
    const f = S.rv.form;
    if (!text) return cancelComment();
    if (f.edit) S.rv.comments.find((c) => c.id === f.edit).text = text;
    else S.rv.comments.push({ id: nextId++, lid: f.lid, text });
    S.rv.form = null;
    rerenderFile(f.lid.split(":")[0]);
    setFocus(f.lid, false);
    $(".rv-dock").innerHTML = reviewDock();
  }
  function cancelComment() {
    const f = S.rv.form;
    S.rv.form = null;
    rerenderFile(f.lid.split(":")[0]);
    setFocus(f.lid, false);
  }

  function requestDialog() {
    const n = S.rv.comments.length;
    const nWord = `${n} ${n === 1 ? "comment" : "comments"}`;
    const attach = JSON.stringify(S.rv.comments.map((c) => {
      const [fid, h, r] = c.lid.split(":");
      const row = fileById[fid].hunks[h].rows[r];
      return { path: fileById[fid].path, line: row.new || row.old, side: row.new ? "new" : "old", body: c.text };
    }), null, 2);
    openModal(`<div class="dialog is-wide" role="dialog" aria-modal="true" aria-labelledby="rq-t">
      <div class="dlg-head"><h2 id="rq-t">Request changes</h2><button class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="dlg-body">
        <div class="preview"><p>${esc(F.request.before.replace("{n}", nWord))}</p><textarea id="rq-note" placeholder="Add a note for the agent (optional)"></textarea><p>${esc(F.request.after)}</p></div>
        <div class="dlg-sub">Attached <span class="mono">${esc(F.request.attachment.replace("{run}", "4"))}</span></div>
        <pre class="attach">${n ? esc(attach) : "No comments attached."}</pre>
      </div>
      <div class="dlg-foot"><span class="dlg-chips">${chipBtn("model")}${chipBtn("effort")}</span><span class="why" ${n ? "hidden" : ""}>${esc(F.request.why)}</span>
        <button class="btn btn-quiet" data-act="close">Cancel</button><button class="btn btn-primary" data-act="sendrequest" ${n ? "" : "disabled"}>Send to the agent${kbd("⌘↵")}</button></div></div>`, "#rq-note");
    const note = $("#rq-note");
    note.addEventListener("input", () => {
      const ok = n || note.value.trim();
      $("[data-act=sendrequest]").disabled = !ok;
      $(".dlg-foot .why").hidden = !!ok;
    });
    note.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !$("[data-act=sendrequest]").disabled) sendRequest(); });
  }

  function sendRequest() {
    const n = S.rv.comments.length;
    const note = $("#rq-note").value.trim();
    closeModal();
    S.rv.comments = [];
    S.mode = "transcript";
    S.replies.push({ text: note || `Please address the ${n === 1 ? "comment" : `${n} comments`} on the diff.`, meta: "You · now", kicker: `Requested changes · ${n} ${n === 1 ? "comment" : "comments"}`, arriving: true });
    S.chip = null;
    paint();
    S.replies.forEach((r) => { r.arriving = false; });
    if (live()) { toast("Queued for when this run ends"); return; }
    leaveCard(() => {
      S.state = "between";
      $(".dock").innerHTML = renderComposer();
      bindComposer();
      later(700, () => startRun3(`Addressing ${n} review ${n === 1 ? "comment" : "comments"}`));
    });
  }

  function onAct(act, t) {
    const actions = {
      panel: () => { S.panel = !S.panel; paint("header"); app.dataset.panel = S.panel ? "open" : "closed"; },
      tab: () => { S.tab = t.dataset.tab; paint("panel"); },
      ot: () => { const r = t.closest(".ot"); r.dataset.open = String(r.dataset.open !== "true"); t.setAttribute("aria-expanded", r.dataset.open); },
      otmore: () => { t.closest(".ot").querySelector(".ot-out").dataset.full = "true"; t.remove(); },
      ft: () => {
        const p = t.dataset.path;
        if (t.hasAttribute("aria-expanded")) {
          if (S.ft.open.has(p)) S.ft.open.delete(p); else S.ft.open.add(p);
          $(".ft-list").innerHTML = filesTree();
          $(`.ft-row[data-path="${CSS.escape(p)}"]`)?.focus();
          return;
        }
        openFile(p, t.dataset.mode || "");
      },
      ftmode: () => { S.ft.mode = t.dataset.mode; paint("panel"); $("#ft-q").focus(); },
      ftcollapse: () => { S.ft.open.clear(); $(".ft-list").innerHTML = filesTree(); },
      vwmode: () => { S.view.mode = t.dataset.mode; paintDrawer(); $(`.vw-modes [data-mode="${t.dataset.mode}"]`)?.focus(); },
      vwclose: () => {
        const p = S.view.path;
        S.view = null;
        paintDrawer();
        ($(`.ft-row[data-path="${CSS.escape(p)}"], .chg-row[data-path="${CSS.escape(p)}"]`) || $(".pr-tab[aria-selected=true]"))?.focus();
      },
      more: () => moreMenu(t),
      chip: () => chipMenu(t),
      row: () => { if (!t.getAttribute("aria-current")) return false; app.dataset.screen = "page"; S.screen = "session"; return true; },
      home: () => { S.screen = "rail"; app.dataset.screen = "rail"; },
      tg: () => { const g = t.closest(".tg"); g.dataset.open = String(g.dataset.open !== "true"); t.setAttribute("aria-expanded", g.dataset.open); },
      rc: () => { const c = t.closest(".rc"); c.dataset.open = String(c.dataset.open !== "true"); t.setAttribute("aria-expanded", c.dataset.open); if (!ORCA) $("span", t).textContent = c.dataset.open === "true" ? "Hide run" : "Show run"; },
      runrow: () => {
        S.panel = false; app.dataset.panel = "closed"; paint("header");
        const c = $(`#${t.dataset.run}`);
        if (!c) return;
        if (c.classList.contains("rc") && c.dataset.open !== "true") $(".rc-toggle", c).click();
        c.scrollIntoView({ block: "start", behavior: REDUCE ? "auto" : "smooth" });
        c.classList.remove("is-flash"); void c.offsetWidth; c.classList.add("is-flash");
      },
      card: () => {
        const a = t.dataset.card;
        if (a === "reply") reply();
        else if (a === "option") reply(t.dataset.option);
        else if (a === "review") openReview();
        else verb(a);
      },
      unchip: () => { S.chip = null; paint("dock"); $("#cm-input").focus(); },
      withdraw: () => { S.queued.splice(+t.dataset.q, 1); paint("transcript"); toast("Withdrawn. It won’t be sent."); $("#cm-input")?.focus(); },
      raw: () => verb("raw"),
      review: () => openReview(),
      rvback: () => { if (PHONE && S.rv.screen === "file") { S.rv.screen = "list"; $(".review").dataset.rscreen = "list"; showPhoneFile(); } else closeReview(); },
      keys: () => CC.keySheet(),
      tf: () => goFile(t.dataset.file, { focus: true }),
      rvstep: () => moveFile(+t.dataset.step),
      rftoggle: () => toggleFile(t.closest(".rf").dataset.file),
      viewed: () => markViewed(t.closest(".rf").dataset.file),
      gap: () => { S.rv.revealed.add(t.dataset.gap); rerenderFile(t.dataset.gap.split(":")[0]); },
      cadd: () => openForm(t.dataset.lid),
      cedit: () => { const c = S.rv.comments.find((x) => x.id === +t.dataset.c); openForm(c.lid, c.id); },
      cdel: () => { const c = S.rv.comments.find((x) => x.id === +t.dataset.c); S.rv.comments = S.rv.comments.filter((x) => x !== c); rerenderFile(c.lid.split(":")[0]); $(".rv-dock").innerHTML = reviewDock(); },
      ccancel: () => cancelComment(),
      csave: () => saveComment(),
      pending: () => pendingMenu(t),
      request: () => requestDialog(),
      sendrequest: () => sendRequest(),
    };
    return actions[act]?.();
  }

  document.addEventListener("mousedown", (e) => {
    const ln = e.target.closest(".ln[data-lid]");
    if (ln && !e.target.closest(".ln-add")) setFocus(ln.dataset.lid, false);
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "tree-filter") {
      S.rv.filter = e.target.value;
      $(".tree-list").innerHTML = renderTree();
      $$(".rf").forEach((el) => { el.hidden = !fileById[el.dataset.file].path.toLowerCase().includes(S.rv.filter.toLowerCase()); });
      if (!$(".tree-list .tf:not([hidden])")) $(".tree-list").insertAdjacentHTML("beforeend", `<div class="tree-empty">No files match “${esc(S.rv.filter)}”.</div>`);
    }
    if (e.target.id === "ft-q") {
      S.ft.q = e.target.value;
      $(".ft-list").innerHTML = filesTree();
    }
    if (e.target.id === "raw-filter") {
      S.rawFilter = e.target.value;
      const pos = e.target.selectionStart;
      paint("transcript");
      const f = $("#raw-filter");
      f.focus();
      f.setSelectionRange(pos, pos);
    }
  });

  function onEscape(e, typing) {
    if (typing) { e.target.blur(); return true; }
    if (S.view) { onAct("vwclose"); return true; }
    if (S.panel) { S.panel = false; app.dataset.panel = "closed"; paint("header"); return true; }
    if (S.mode === "review") { $("[data-act=rvback]").click(); return true; }
    if (S.raw) { verb("raw"); return true; }
    return false;
  }

  function onKey(e) {
    const k = e.key;
    if (S.mode === "review") {
      const fid = S.rv.focus ? S.rv.focus.split(":")[0] : S.rv.current;
      const map = {
        j: () => moveLine(1), k: () => moveLine(-1),
        n: () => moveChange(1), p: () => moveChange(-1),
        "]": () => moveFile(1), "[": () => moveFile(-1),
        v: () => markViewed(fid), V: () => markViewed(fid, true),
        o: () => toggleFile(fid),
        c: () => S.rv.focus && openForm(S.rv.focus),
        L: () => pendingMenu($(".rv-ccount")),
        "/": () => $("#tree-filter").focus(),
      };
      if (map[k]) { e.preventDefault(); map[k](); return true; }
      return k !== "?" && k !== "t" && k !== "g";
    }
    const verbKeys = { r: "rerun", i: "fixci", o: "pr", f: "graph", e: S.state === "done" ? "settle" : "remove" };
    const avail = F.verbs[S.state] || [];
    if (k === "Enter") { e.preventDefault(); $("#cm-input")?.focus(); return true; }
    if (k === "d") { openReview(); return true; }
    if (k === "\\") { S.panel = !S.panel; app.dataset.panel = S.panel ? "open" : "closed"; paint("header"); return true; }
    if (verbKeys[k] && avail.includes(verbKeys[k])) { e.preventDefault(); verb(verbKeys[k]); return true; }
    return false;
  }


  let ticker = null;
  function runLive() {
    clearInterval(ticker);
    if (REDUCE) return;
    let i = 0, ended = false;
    ticker = setInterval(() => {
      const box = $(".tg[data-live] .tg-rows");
      if (!box) return;
      const lines = F.run2.liveLines;
      box.insertAdjacentHTML("beforeend", toolRow(lines[i++ % lines.length], true));
      while (box.children.length > 5) box.firstElementChild.remove();
      if (S.mode === "transcript" && nearBottom()) toBottom();
      if (!ended && i >= 4 && S.ending === "running" && !S.run2Folded && !S.run3) { ended = true; endRun2(); }
    }, 2400);
  }

  function endRun2() {
    const run = $("#run2");
    run?.classList.add("is-folding");
    setTimeout(() => {
      S.run2Folded = true;
      const drained = S.queued.splice(0);
      drained.forEach((text) => S.replies.push({ text, meta: "You · sent when run 2 ended", kicker: "" }));
      if (drained.length) {
        S.run3 = "Reading the queued follow-up";
        paint("transcript", "dock");
        $("#run2")?.classList.add("is-arriving");
        toBottom();
        return;
      }
      paint("transcript");
      $("#run2")?.classList.add("is-arriving");
      setState("review", { enter: true });
      toBottom();
    }, REDUCE ? 0 : 220);
  }

  paint();
  S.entering = false;
  if (S.mode === "review" && PHONE && params.get("rscreen") === "file") { S.rv.current = fileOrder[0]; showPhoneFile(); }
  if (params.has("viewed")) fileOrder.slice(0, +params.get("viewed")).forEach((fid) => markViewed(fid));
  if (params.has("panel")) {
    S.panel = true;
    S.tab = params.get("panel") || "overview";
    if (!ORCA && !["overview", "diff"].includes(S.tab)) S.tab = "diff";
    app.dataset.panel = "open";
    paint("panel", "header");
  }
  addEventListener("load", () => document.fonts.ready.then(() => { if (S.mode === "transcript") toBottom(); }));
  runLive();
})();
