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
    raw: false,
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

  const ICONS = {
    chevron: '<path d="M6 4l4 4-4 4"/>',
    down: '<path d="M4.5 6.5L8 10l3.5-3.5"/>',
    back: '<path d="M10 3.5L5.5 8 10 12.5"/>',
    panel: '<rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="M9.5 3v10"/>',
    rail: '<rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="M6.5 3v10"/>',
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
    diff: '<path d="M5 2.5v6M2 5.5h6M8.5 11h5"/><rect x="2.5" y="2.5" width="11" height="11" rx="1.5" opacity="0"/>',
    expand: '<path d="M8 2.5v4M8 13.5v-4M5.5 5L8 2.5 10.5 5M5.5 11L8 13.5 10.5 11"/>',
    arrow: '<path d="M4 12L12 4M6 4h6v6"/>',
  };
  const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 16 16" aria-hidden="true">${ICONS[n]}</svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code class="mono">$1</code>');
  const glyph = (g, word, { hide = false, spin = false } = {}) =>
    `<span class="glyph glyph-${g}${spin ? " glyph-spin" : ""}">${hide ? `<span class="sr">${esc(word)}</span>` : esc(word)}</span>`;
  const kbd = (k) => (k ? `<kbd>${esc(k)}</kbd>` : "");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const later = (ms, fn) => setTimeout(fn, REDUCE ? 0 : ms);
  const st = () => F.states[S.state] || F.states.running;
  const live = () => S.state === "running";

  function railView() {
    const groups = structuredClone(F.rail.groups);
    const cur = F.rail.current;
    const trail = cur.trail[S.state] || { unread: true };
    const g = groups.find((x) => x.key === st().group);
    if (!S.settled) g.rows.unshift({ ...cur, trail, glyph: st().glyph });
    groups.forEach((x) => { x.count = String(x.key === "done" ? F.rail.doneCount + (st().group === "done" ? 1 : 0) : x.rows.length); });
    return groups;
  }

  function renderRail() {
    const groups = railView()
      .map((g) => {
        const rows = g.rows
          .map((r) => {
            const cur = r.id === F.rail.current.id;
            const gl = r.glyph || g.glyph;
            const trail = `${r.trail.text ? `<span class="rr-time">${esc(r.trail.text)}</span>` : ""}${r.trail.unread ? '<span class="rr-dot"><span class="sr">New output</span></span>' : ""}`;
            return `<li><a href="#" class="rr${cur ? " is-current" : ""}${cur && S.entering && g.key === "needs" ? " is-entering" : ""}" data-act="row" ${cur ? 'aria-current="page"' : ""} title="${esc(r.title)} · ${esc(r.feature)}">
              ${glyph(gl, gl === "failed" ? "Failed" : g.word, { hide: true, spin: gl === "running" })}
              <span class="rr-title">${esc(r.title)}</span><span class="rr-feature">${esc(r.feature)}</span><span class="rr-trail">${trail}</span></a></li>`;
          })
          .join("");
        return `<section class="rg" data-group="${g.key}" data-collapsed="${!!g.collapsed}">
          <button class="rg-head" data-act="rg" aria-expanded="${!g.collapsed}">${glyph(g.glyph, g.word, { hide: true })}<span class="rg-word">${esc(g.word)}</span><span class="rg-count">${g.count}</span>${icon("chevron", "rg-chev")}</button>
          <div class="fold"><ul>${rows}</ul></div></section>`;
      })
      .join("");
    return `<div class="rail-top">
        <span class="brand"><span class="brand-mark" aria-hidden="true"></span><span class="brand-name">Command Centre</span></span>
        <button class="icon-btn" data-act="railcollapse" aria-label="Collapse the rail" title="Collapse the rail  [">${icon("rail")}</button>
      </div>
      <button class="rail-search" data-act="palette">${icon("search")}<span>Search</span>${kbd("⌘K")}</button>
      <nav class="rail-nav">${F.rail.nav.map((n) => `<a href="#" data-act="toast" data-toast="${n} isn’t part of this prototype">${n}</a>`).join("")}</nav>
      <div class="rail-groups">${groups}</div>`;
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
    return `<div class="tr${r.failed ? " is-failed" : ""}${fresh ? " is-fresh" : ""}">${r.failed ? glyph("failed", "Failed", { hide: true }) : ""}<span class="tr-verb">${esc(r.verb)}</span><span class="tr-target mono">${esc(r.target)}</span>${r.meta ? `<span class="tr-meta mono">${esc(r.meta)}</span>` : ""}</div>`;
  }

  function group(g) {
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
        <pre class="raw-log">${lines.map((l) => esc(l).replace(/(&quot;\w+&quot;):/g, '<span class="k">$1</span>:')).join("\n") || "No lines match."}</pre></div>`;
    }
    const r2 = F.run2;
    const run2 = S.run2Folded
      ? resultCard("run2", r2.label, r2.card, r2.items.concat(r2.endings.running.map((g) => ({ ...g, live: false, summary: "Ran tests, edited 1 file" }))))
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
        <ul class="protect">${F.protected.map((p) => `<li><span class="mono">${esc(p.path)}</span><span class="rule">${esc(p.rule)}</span></li>`).join("")}</ul></div>
      <div class="pn-section"><h3>Checks</h3><table class="tbl"><tbody>${checks.map((c) => `<tr><td>${glyph(c.glyph, c.word)}</td><td>${esc(c.name)}</td><td class="muted">${esc(c.attempt)}</td><td class="num">${esc(c.time)}</td></tr>`).join("")}</tbody></table></div>
      <div class="pn-section"><h3>Runs</h3>
        <table class="tbl"><thead><tr><th></th><th>Step</th><th>Start</th><th class="num">Time</th><th class="num">Tokens</th></tr></thead><tbody>${runs}</tbody></table></div>
      <div class="pn-section"><h3>Tool calls<span class="h-aside">34</span></h3>
        <ul class="mixes">${F.tools.map((t) => `<li><span class="mix-name">${t.name}</span><span class="meter"><span class="meter-fill" style="width:${t.pct}%"></span></span><span class="mix-n">${t.count}</span></li>`).join("")}</ul>
        <h4>Stages</h4>
        <ul class="mixes">${F.stages.map((t) => `<li><span class="mix-name">${t.name}</span><span></span><span class="mix-n">${t.time}</span></li>`).join("")}</ul>
        <a href="#" class="pn-link" data-act="toast" data-toast="Opens Insights scoped to #212">${esc(F.insightsLink)}${icon("arrow")}</a></div>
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
        <button class="viewed" data-act="viewed" aria-pressed="${viewed}"><span class="box">${icon("check")}</span>Viewed</button>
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
        <div class="diffs" tabindex="-1">${fileOrder.map(renderFile).join("")}</div>
      </div>
      <div class="rv-bar"><div class="rv-dock">${reviewDock()}</div></div>`;
  }

  const app = document.getElementById("app");
  app.innerHTML = `<aside class="rail" aria-label="Sessions"></aside>
    <main class="session"><header class="sh"></header><div class="scroll"><div class="scroll-inner"></div></div><div class="dock"></div><div class="review"></div></main>
    <div class="scrim" data-act="panel"></div><aside class="panel" aria-label="Session details"></aside>`;
  document.body.insertAdjacentHTML("beforeend", `<div class="pop" role="menu" hidden></div><div class="modal" hidden></div><div class="toast" role="status" hidden></div>`);

  const scroller = $(".scroll");
  const toBottom = () => { scroller.scrollTop = scroller.scrollHeight; };
  const nearBottom = () => scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 120;

  function paint(...parts) {
    const all = !parts.length;
    app.dataset.panel = S.panel ? "open" : "closed";
    app.dataset.rail = S.rail;
    app.dataset.screen = S.screen;
    $(".session").dataset.mode = S.mode;
    if (all || parts.includes("rail")) $(".rail").innerHTML = renderRail();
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

  function toast(text) {
    const t = $(".toast");
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { t.hidden = true; }, 2600);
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
    const v = F.verbTable[key], c = v.confirm;
    openModal(`<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t">
      <div class="dlg-head"><h2 id="dlg-t">${esc(c.title)}</h2><button class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="dlg-body"><p>${esc(c.body)}</p><div class="risk"><b>${esc(c.risk[0])} at risk</b><span class="mono">${esc(c.risk[1])}</span></div></div>
      <div class="dlg-foot"><button class="btn btn-quiet" data-act="close">Cancel</button><button class="btn ${v.danger ? "btn-danger" : "btn-primary"}" data-act="confirm" data-verb="${key}">${esc(c.action)}</button></div></div>`, "[data-act=close]");
  }

  function confirmed(key) {
    closeModal();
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
      toast("Remove queued. The loop deletes the worktree on its next tick.");
    }
  }

  function openModal(html, focusSel) {
    const m = $(".modal");
    m.innerHTML = html;
    m.hidden = false;
    openModal.back = document.activeElement;
    ($(focusSel || "input, textarea, button", m) || m).focus();
  }
  function closeModal() {
    const m = $(".modal");
    if (m.hidden) return;
    m.hidden = true;
    m.innerHTML = "";
    openModal.back?.focus?.();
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
    pop.style.top = `${below ? r.bottom + 6 : r.top - ph - 6}px`;
    pop.style.left = `${Math.max(8, Math.min(r.right - pw, innerWidth - pw - 8, r.left < innerWidth / 2 ? r.left : r.right - pw))}px`;
    openPop.anchor = anchor;
    openPop.onPick = onPick;
    $("button", pop)?.focus();
  }
  function closePop() {
    const pop = $(".pop");
    if (pop.hidden) return;
    pop.hidden = true;
    openPop.anchor?.setAttribute("aria-expanded", "false");
  }

  function moreMenu(anchor) {
    const keys = F.verbs[S.state] || F.verbs.needs;
    const items = keys.map((k) => {
      const v = F.verbTable[k];
      const label = k === "raw" ? (S.raw ? "Hide the raw log" : v.label) : v.label;
      const pend = S.pending.has(k) ? " · queued" : "";
      return `${v.danger ? '<div class="mi-sep"></div>' : ""}<button class="mi${v.danger ? " is-danger" : ""}" role="menuitem" data-pick="${k}">${esc(label + pend)}${kbd(v.key)}</button>`;
    }).join("");
    openPop(anchor, items, (k) => verb(k));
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
      return `<button class="pc" data-pick="${c.id}"><span class="mono">${esc(fileById[fid].name)}:${row.new || row.old}</span><span>${esc(c.text)}</span></button>`;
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

  function palette() {
    const items = F.palette;
    openModal(`<div class="dialog palette" role="dialog" aria-modal="true" aria-label="Search">
      <label class="pal-input">${icon("search")}<input id="pal-q" placeholder="Search sessions, refs, repos and features" autocomplete="off" role="combobox" aria-controls="pal-list" aria-expanded="true">${kbd("Esc")}</label>
      <div class="pal-list" id="pal-list" role="listbox"></div></div>`, "#pal-q");
    let sel = 0;
    const draw = () => {
      const q = $("#pal-q").value.toLowerCase();
      const hits = items.filter((x) => `${x.title} ${x.meta}`.toLowerCase().includes(q));
      sel = Math.min(sel, Math.max(0, hits.length - 1));
      let kind = "";
      $("#pal-list").innerHTML = hits.length ? hits.map((x, i) => {
        const head = x.kind !== kind ? `<div class="pal-kind">${x.kind}s</div>` : "";
        kind = x.kind;
        return `${head}<button class="pal-item" role="option" aria-selected="${i === sel}" data-act="palpick" data-i="${items.indexOf(x)}">${x.glyph ? glyph(x.glyph, x.kind, { hide: true, spin: x.glyph === "running" }) : '<span class="dot"></span>'}<span class="t">${esc(x.title)}</span><span class="m">${esc(x.meta)}</span></button>`;
      }).join("") : '<div class="pal-empty">Nothing matches. Try a ref like #212.</div>';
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
    const x = F.palette[i];
    closeModal();
    if (x.title === F.session.title) { S.screen = "session"; paint(); return; }
    toast(`Opens ${x.title}`);
  }

  function keySheet() {
    openModal(`<div class="dialog keys" role="dialog" aria-modal="true" aria-labelledby="keys-t">
      <div class="dlg-head"><h2 id="keys-t">Keyboard shortcuts</h2><button class="icon-btn" data-act="close" aria-label="Close">${icon("close")}</button></div>
      <div class="dlg-body">${F.keymap.map((g) => `<section><h3>${g.title}</h3><ul>${g.rows.map(([k, d]) => `<li><span>${esc(d)}</span>${kbd(k)}</li>`).join("")}</ul></section>`).join("")}</div></div>`, "[data-act=close]");
  }

  function tokenSheet() {
    const groups = [
      ["Surfaces", ["canvas", "panel", "raised", "overlay", "rail-bg", "bubble-bg"], "swatch"],
      ["Greys", ["fg", "fg-2", "muted", "meta", "border", "border-soft", "border-strong", "hover", "selected"], "swatch"],
      ["Your move and state", ["accent", "accent-soft", "accent-line", "s-attention-soft", "s-failed", "s-failed-soft", "s-failed-line", "s-running", "s-done", "s-queued"], "swatch"],
      ["Shape", ["radius", "radius-sm", "shadow-raised", "shadow-overlay"], "shape"],
      ["Type and space", ["ui-size", "read-size", "read-lh", "para-gap", "row-h", "gutter", "rail-w", "panel-w", "col-w", "tree-w"], "value"],
      ["Motion", ["dur-fast", "dur-base", "ease-out", "pulse"], "value"],
    ];
    const cs = getComputedStyle(document.documentElement);
    const cell = (n, kind) => {
      const sample = kind === "swatch" ? `<span class="tk-sw" style="background:var(--${n})"></span>`
        : n.startsWith("shadow") ? `<span class="tk-sh" style="box-shadow:var(--${n})"></span>`
        : n.startsWith("radius") ? `<span class="tk-rd" style="border-radius:var(--${n})"></span>` : "";
      return `<div class="tk">${sample}<span class="tk-name mono">--${n}</span><span class="tk-val mono">${esc(cs.getPropertyValue(`--${n}`).trim())}</span></div>`;
    };
    return `<div class="tokens"><div class="tokens-inner"><div class="tokens-head"><h2>Reader tokens</h2><button class="icon-btn" data-act="tokens" aria-label="Close tokens">${icon("close")}</button></div>
      ${groups.map(([t, names, k]) => `<section><h3>${t}</h3>${names.map((n) => cell(n, k)).join("")}</section>`).join("")}</div></div>`;
  }
  function showTokens(on) {
    $(".tokens")?.remove();
    if (on) document.body.insertAdjacentHTML("beforeend", tokenSheet());
  }

  document.addEventListener("click", (e) => {
    const pop = $(".pop");
    const pick = e.target.closest("[data-pick]");
    if (pick && pop.contains(pick)) {
      const fn = openPop.onPick;
      closePop();
      fn(pick.dataset.pick);
      return;
    }
    if (!pop.hidden && !pop.contains(e.target)) closePop();
    if (e.target.classList.contains("modal")) return closeModal();
    if (e.target.closest(".tokens") && !e.target.closest(".tokens-inner")) return showTokens(false);
    const t = e.target.closest("[data-act]");
    if (!t) return;
    if (t.tagName === "A") e.preventDefault();
    const act = t.dataset.act;
    const actions = {
      panel: () => { S.panel = !S.panel; paint("header"); app.dataset.panel = S.panel ? "open" : "closed"; },
      tab: () => { S.tab = t.dataset.tab; paint("panel"); },
      more: () => moreMenu(t),
      chip: () => chipMenu(t),
      railcollapse: () => { S.rail = S.rail === "glyphs" ? "full" : "glyphs"; app.dataset.rail = S.rail; },
      rg: () => { const g = t.closest(".rg"); g.dataset.collapsed = String(g.dataset.collapsed !== "true"); t.setAttribute("aria-expanded", String(g.dataset.collapsed !== "true")); },
      row: () => { if (t.getAttribute("aria-current")) { S.screen = "session"; paint(); } else toast(`Opens ${t.title.split(" · ")[0]}`); },
      home: () => { S.screen = "rail"; app.dataset.screen = "rail"; },
      palette: () => palette(),
      toast: () => toast(t.dataset.toast),
      tg: () => { const g = t.closest(".tg"); g.dataset.open = String(g.dataset.open !== "true"); t.setAttribute("aria-expanded", g.dataset.open); },
      rc: () => { const c = t.closest(".rc"); c.dataset.open = String(c.dataset.open !== "true"); t.setAttribute("aria-expanded", c.dataset.open); $("span", t).textContent = c.dataset.open === "true" ? "Hide run" : "Show run"; },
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
      withdraw: () => { S.queued.splice(+t.dataset.q, 1); paint("transcript"); toast("Withdrawn. It won’t be sent."); },
      raw: () => verb("raw"),
      review: () => openReview(),
      rvback: () => { if (PHONE && S.rv.screen === "file") { S.rv.screen = "list"; $(".review").dataset.rscreen = "list"; showPhoneFile(); } else closeReview(); },
      keys: () => keySheet(),
      tf: () => goFile(t.dataset.file, { focus: true }),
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
      close: () => closeModal(),
      confirm: () => confirmed(t.dataset.verb),
      palpick: () => palPick(+t.dataset.i),
      tokens: () => { showTokens(false); parent.postMessage({ tokens: false }, "*"); },
    };
    actions[act]?.();
  });

  document.addEventListener("mousedown", (e) => {
    const ln = e.target.closest(".ln[data-lid]");
    if (ln && !e.target.closest(".ln-add")) setFocus(ln.dataset.lid, false);
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "tree-filter") {
      S.rv.filter = e.target.value;
      $(".tree-list").innerHTML = renderTree();
      $$(".rf").forEach((el) => { el.hidden = !fileById[el.dataset.file].path.toLowerCase().includes(S.rv.filter.toLowerCase()); });
      if (!$(".tree-list .tf:not([hidden])")) $(".tree-list").insertAdjacentHTML("beforeend", '<div class="tree-empty">No files match.</div>');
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

  let chord = "";
  addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); return palette(); }
    if (e.key === "Escape") {
      if (!$(".pop").hidden) return closePop();
      if (!$(".modal").hidden) return closeModal();
      if ($(".tokens")) return showTokens(false);
      if (typing) return e.target.blur();
      if (S.panel) { S.panel = false; app.dataset.panel = "closed"; return paint("header"); }
      if (S.mode === "review") return $("[data-act=rvback]").click();
      return;
    }
    if (typing || !$(".modal").hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    if (chord === "g") {
      chord = "";
      const where = { h: "Home", f: "Factory", t: "Tickets", i: "Insights" }[e.key.toLowerCase()];
      if (where) toast(`${where} isn’t part of this prototype`);
      return;
    }
    const k = e.key;
    if (k === "?") return keySheet();
    if (k === "g") { chord = "g"; setTimeout(() => { chord = ""; }, 900); return; }
    if (k === "[" && S.mode !== "review") { S.rail = S.rail === "glyphs" ? "full" : "glyphs"; app.dataset.rail = S.rail; return; }
    if (k === "t") return showTokens(!$(".tokens"));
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
      if (map[k]) { e.preventDefault(); map[k](); }
      return;
    }
    const verbKeys = { r: "rerun", i: "fixci", o: "pr", f: "graph", e: S.state === "done" ? "settle" : "remove" };
    const avail = F.verbs[S.state] || [];
    if (k === "Enter") { e.preventDefault(); return $("#cm-input")?.focus(); }
    if (k === "d") return openReview();
    if (k === "\\") { S.panel = !S.panel; app.dataset.panel = S.panel ? "open" : "closed"; return paint("header"); }
    if (k === "j" || k === "k") {
      const rows = $$(".rr").filter((r) => r.offsetParent);
      const i = rows.findIndex((r) => r.classList.contains("is-focus"));
      rows.forEach((r) => r.classList.remove("is-focus"));
      const at = i < 0 ? rows.findIndex((r) => r.classList.contains("is-current")) : i;
      rows[Math.max(0, Math.min(rows.length - 1, at + (k === "j" ? 1 : -1)))]?.classList.add("is-focus");
      return;
    }
    if (verbKeys[k] && avail.includes(verbKeys[k])) { e.preventDefault(); verb(verbKeys[k]); }
  });

  addEventListener("message", (e) => { if (e.data && e.data.tokens !== undefined) showTokens(e.data.tokens); });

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
  if (params.has("panel")) { S.panel = true; S.tab = params.get("panel") || "overview"; paint("panel", "header"); }
  if (params.has("tokens")) addEventListener("load", () => showTokens(true));
  addEventListener("load", () => document.fonts.ready.then(() => { if (S.mode === "transcript") toBottom(); }));
  runLive();
})();
