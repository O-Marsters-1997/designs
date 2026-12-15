(() => {
  const { byKey, NEEDS_YOU, toast } = CC;
  const { st, pages, sessionHash } = APP;
  const main = () => APP.main;
  const K = () => APP.sessionKit;

  const ICON = "flex-none fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5] [:where(&)]:size-4";
  const svg = (d, cls = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${ICON}${cls ? ` ${cls}` : ""}"><path d="${d}"></path></svg>`;
  const D = {
    files: "M3 6h18M3 12h18M3 18h12",
    bubble: "M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12Z",
    bubblePlus: "M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12ZM12 9v6M9 12h6",
    fold: "m6 4 6 6 6-6M6 20l6-6 6 6",
    chev: "m9 6 6 6-6 6",
    copy: "M8 8h12v12H8zM4 15V6a2 2 0 0 1 2-2h9",
    check: "m5 12.5 4.5 4.5L19 7.5",
  };
  const CHEVRON = "size-4 flex-none text-muted [transition:rotate_var(--motion-fast)] motion-reduce:transition-none [details[open]>summary_&]:rotate-90";
  const GHOST = UI.button("ghostSmall");
  const ICON_BTN = GHOST.replace("h-6 px-2 text-xs", "h-6 text-xs w-6 px-0");
  const PRIMARY_LG = `${UI.button("primary").replace("h-7 px-2.5 ", "h-7 ")} min-h-9 px-4 py-0 max-[760px]:min-h-10`;
  const CHIP = "inline-block min-w-5 px-[5px] rounded-full bg-s-running-soft shadow-[inset_0_0_0_1px_var(--color-s-running)] text-fg text-xs text-center";
  const CHIP_ON_PRIMARY = "inline-block min-w-5 ml-0.5 px-[5px] rounded-full bg-accent-on text-accent text-xs font-semibold text-center";
  const TREE_ROW = "flex items-center gap-1.5 min-h-7 px-2 rounded-xs";
  const TREE_NAME = "flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-inherit no-underline";
  const STAT = "ml-auto text-fg-2 font-mono text-xs whitespace-nowrap";
  const LN = "h-auto relative w-17 min-w-17 py-0 pr-2 pl-7 border-b-0 border-r border-border-soft align-top text-meta text-right select-none";
  const LN_FILL = { added: " bg-s-done-soft text-s-done", deleted: " bg-s-failed-soft text-s-failed", context: "" };
  const ROW_FILL = { added: " bg-s-done-soft", deleted: " bg-s-failed-soft", context: "" };
  const KIND_DOT = { added: "bg-s-done", deleted: "bg-s-failed", modified: "bg-s-queued" };
  const CMT_BTN = "absolute top-px left-1 z-1 place-items-center size-6 p-0 border rounded-xs bg-surface cursor-pointer max-[759px]:-top-0.5 max-[759px]:left-0 max-[759px]:size-7 group-hover/line:grid group-[.is-focus]/line:grid focus-visible:grid hidden border-border text-accent";
  const THREAD_CELL = "h-auto px-3 pt-2 pb-3 border-y border-border-soft bg-canvas align-top whitespace-normal";
  const REVIEW_BOX = "grid gap-2 max-w-184 ml-17 p-3 border border-border-strong border-l-3 rounded-sm bg-surface font-sans text-sm leading-ui [&_:is(button,a)]:min-h-7 max-[759px]:[&_:is(button,a)]:min-h-(--hit-min)";
  const PENDING_FLAG = "flex items-center gap-2 [&_.flag]:ml-0 [&_.flag]:border-s-running [&_.flag]:text-[color-mix(in_oklab,var(--color-s-running),var(--color-ink)_50%)] [&_.flag]:cursor-default";
  const SECTION_TITLE = "mb-1.5 text-sm font-medium [&_.text-muted]:ml-1.5 [&_.text-muted]:text-xs [&_.text-muted]:font-normal max-[760px]:[&_.text-muted]:hidden";
  const BASE = "main";

  const review = (t) => ((st.reviews ||= {})[t.key] ||= { viewed: new Set(), open: {}, comments: [], expanded: {}, form: null, editing: 0, nextId: 1, q: "", wrap: false, ws: false, tree: false });
  const sideLabel = (side, line) => (side === "old" ? `Removed line ${line}` : `Line ${line}`);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const tip = (t) => [...`${t.repo}${t.ref}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16).padStart(8, "0");

  const placeholder = (path, tag, n) => {
    const nn = String(n).padStart(2, "0");
    if (path.endsWith(".go")) return `\t${tag}${nn}()`;
    if (path.endsWith(".json")) return `  "${tag}${nn}": true,`;
    return `${tag} ${nn}`;
  };

  const HUNK_SIZE = 8, MAX_HUNKS = 4, GAP_FIRST = 3, GAP_BETWEEN = 23, EXPAND_STEP = 20;

  function linesOf(f) {
    if (f.kind === "added") return Array.from({ length: f.added }, (_, i) => ({ kind: "added", new: i + 1, text: placeholder(f.path, "call", i + 1) }));
    const rows = [];
    let o = 1, n = 1;
    const ctx = () => {
      const row = { kind: "context", old: o, new: n, text: placeholder(f.path, "step", o) };
      o++;
      n++;
      return row;
    };
    const hunks = Math.min(MAX_HUNKS, Math.ceil(Math.max(f.deleted, f.added) / HUNK_SIZE));
    const share = (total, h) => Math.floor((total * (h + 1)) / hunks) - Math.floor((total * h) / hunks);
    for (let h = 0; h < hunks; h++) {
      rows.push({ gap: `${f.path}:${h}`, lines: Array.from({ length: h ? GAP_BETWEEN : GAP_FIRST }, ctx) });
      for (let i = 0; i < 3; i++) rows.push(ctx());
      for (let i = share(f.deleted, h); i > 0; i--) rows.push({ kind: "deleted", old: o, text: placeholder(f.path, "step", o++) });
      for (let i = share(f.added, h); i > 0; i--) rows.push({ kind: "added", new: n, text: placeholder(f.path, "call", n++) });
    }
    for (let i = 0; i < 3; i++) rows.push(ctx());
    return rows;
  }

  const GAP_CELL = "h-auto px-3 py-0 border-y border-border-soft bg-surface-2 align-top text-muted font-sans text-xs";
  const GAP_BTN = "ms-2 min-h-7 px-2 border border-border-soft rounded-sm bg-surface text-muted cursor-pointer hover:bg-surface-2 hover:text-fg focus-visible:bg-surface-2 focus-visible:text-fg";

  function gapRows(f, g, r) {
    const open = r.expanded[g.gap] || { top: 0, bottom: 0 };
    const hidden = g.lines.length - open.top - open.bottom;
    const btn = (dir, label) => `<button type="button" class="${GAP_BTN}" data-act="expand" data-gap="${g.gap}" data-dir="${dir}" data-hidden="${hidden}">${label}</button>`;
    const section = f.path.endsWith(".go") ? ` · <span class="text-meta font-mono">func run() {</span>` : "";
    const bar = hidden > 0 ? `<tr><td colspan="3" class="${GAP_CELL}"><span>${plural(hidden, "hidden line", "hidden lines")}</span>${section} ${hidden <= EXPAND_STEP ? btn("all", "Expand all") : `${btn("top", "Expand down")} ${btn("bottom", "Expand up")}`}</td></tr>` : "";
    const shown = (ls) => ls.map((l) => lineRow(f, l, r)).join("");
    return shown(g.lines.slice(0, open.top)) + bar + shown(g.lines.slice(g.lines.length - open.bottom));
  }

  function filesOf(t) {
    const merged = new Map();
    CC.logFor(t).filter((e) => e.t === "edit").forEach((e) => e.files.forEach(([path, added, deleted]) => {
      const m = merged.get(path) || { path, added: 0, deleted: 0 };
      m.added += added;
      m.deleted += deleted;
      merged.set(path, m);
    }));
    return filesUnder(treeOf([...merged.values()].sort((a, b) => a.path.localeCompare(b.path)))).map((f, i) => {
      const file = { ...f, id: `f-${i}`, kind: f.deleted === 0 ? "added" : "modified" };
      const total = f.added + f.deleted, adds = Math.round((f.added * 5) / total);
      return { ...file, bar: [0, 1, 2, 3, 4].map((c) => (c < adds ? "added" : "deleted")), lines: linesOf(file) };
    });
  }

  function treeOf(files) {
    const root = { dirs: new Map(), files: [] };
    files.forEach((f) => {
      let node = root;
      f.path.split("/").slice(0, -1).forEach((p) => {
        if (!node.dirs.has(p)) node.dirs.set(p, { dirs: new Map(), files: [] });
        node = node.dirs.get(p);
      });
      node.files.push(f);
    });
    return root;
  }
  const filesUnder = (node) => [...[...node.dirs.values()].flatMap(filesUnder), ...node.files];

  function treeHtml(node, r) {
    const match = (f) => !r.q || f.path.toLowerCase().includes(r.q.toLowerCase());
    const dirs = [...node.dirs].filter(([, d]) => filesUnder(d).some(match)).map(([name, d]) => {
      const all = filesUnder(d);
      return `<details class="[&>:not(summary)]:ml-3" data-dir="" open=""><summary class="flex items-center gap-1.5 min-h-7 px-2 rounded-xs list-none [&::-webkit-details-marker]:hidden text-fg-2 cursor-pointer hover:bg-surface-2">${svg(D.chev, CHEVRON)}<span class="${TREE_NAME}">${name}</span><span class="${STAT}">${all.filter((f) => r.viewed.has(f.path)).length}/${all.length}</span></summary>${treeHtml(d, r)}</details>`;
    });
    const files = node.files.filter(match).map((f) => `<div class="${TREE_ROW} hover:bg-surface-2" data-file="${f.path}"><input class="m-0 accent-s-done" type="checkbox" aria-label="Viewed ${f.path}" data-viewed="${f.path}"${r.viewed.has(f.path) ? " checked" : ""}><span role="img" class="size-2 flex-none rounded-full ${KIND_DOT[f.kind]}" title="${f.kind === "added" ? "Added" : "Modified"}" aria-label="${f.kind === "added" ? "Added" : "Modified"}"></span><a class="${TREE_NAME}" href="#${f.id}" title="${f.path}" data-act="goto-file" data-target="${f.id}">${f.path.split("/").pop()}</a>${r.comments.some((c) => c.path === f.path) ? `<span class="${CHIP}">${r.comments.filter((c) => c.path === f.path).length}</span>` : ""}</div>`);
    return dirs.join("") + files.join("");
  }

  function commentForm({ meta, label, initial, submit, hint, id }) {
    return `<tr class="review-thread"${id ? ` id="${id}"` : ""}><td colspan="3" class="${THREAD_CELL}">
      <form class="review-comment ${REVIEW_BOX} border-l-accent" data-form="review-comment">
        <div class="flex items-center gap-2 text-xs text-muted">${meta}</div>
        <textarea class="w-full min-h-20 resize-y p-2 border border-border-strong rounded-sm bg-canvas text-fg focus-visible:border-accent" required autofocus aria-label="${label}" placeholder="Leave a comment for the agent">${K().esc(initial)}</textarea>
        <div class="flex items-center gap-2"><span class="text-xs text-muted"><kbd>⌘</kbd> <kbd>Enter</kbd> to ${hint}, <kbd>Esc</kbd> to cancel</span><span class="flex-1"></span><button type="button" class="${UI.button()}" data-act="comment-cancel">Cancel</button><button type="submit" class="${UI.button("primary")}">${submit}</button></div>
      </form></td></tr>`;
  }

  const thread = (c, r) => r.editing === c.id
    ? commentForm({ meta: `Edit comment · ${sideLabel(c.side, c.line)}`, label: "Edit comment", initial: c.body, submit: "Save", hint: "save", id: `c-${c.id}` })
    : `<tr class="review-thread" id="c-${c.id}"><td colspan="3" class="${THREAD_CELL}"><div class="review-comment ${REVIEW_BOX} border-l-s-running">
        <div class="${PENDING_FLAG}"><span class="flag">Pending</span><span>${sideLabel(c.side, c.line)}</span><span class="flex-1"></span><button type="button" class="${GHOST}" aria-label="Edit comment on line ${c.line}" data-act="comment-edit" data-id="${c.id}">Edit</button><button type="button" class="${GHOST}" aria-label="Delete comment on line ${c.line}" data-act="comment-delete" data-id="${c.id}">Delete</button></div>
        <p class="whitespace-pre-wrap wrap-anywhere">${K().esc(c.body)}</p>
      </div></td></tr>`;

  function lineRow(f, l, r) {
    const side = l.kind === "deleted" ? "old" : "new", n = side === "old" ? l.old : l.new;
    const here = r.comments.filter((c) => c.path === f.path && c.side === side && c.line === n);
    const form = r.form && r.form.path === f.path && r.form.side === side && r.form.line === n
      ? commentForm({ meta: `Comment on · ${sideLabel(side, n)}`, label: "Comment", initial: "", submit: "Add comment", hint: "add" }) : "";
    return `<tr class="diff-line group/line${ROW_FILL[l.kind]}" data-kind="${l.kind}" data-side="${side}" data-line="${n}" data-rid="${f.id}:${side}:${n}"><td class="${LN}${LN_FILL[l.kind]}"><button type="button" title="Comment  c" class="${CMT_BTN}" aria-label="Comment on line ${n}" data-act="comment" data-path="${f.path}" data-side="${side}" data-line="${n}">${svg(D.bubblePlus, here.length ? "hidden" : "size-3.5")}${svg(D.bubble, here.length ? "block size-3.5" : "hidden")}</button>${l.old || ""}</td><td class="${LN}${LN_FILL[l.kind]}">${l.new || ""}</td><td class="h-auto px-3 py-0 border-b-0 align-top"><pre class="whitespace-pre group-[.is-wrap]/changes:whitespace-pre-wrap group-[.is-wrap]/changes:wrap-anywhere"><span class="inline-block w-[1.25ch] text-meta select-none" aria-hidden="true">${l.kind === "added" ? "+" : l.kind === "deleted" ? "−" : " "}</span><span>${K().esc(l.text)}</span></pre></td></tr>${here.map((c) => thread(c, r)).join("")}${form}`;
  }

  function fileHtml(f, r) {
    const viewed = r.viewed.has(f.path), open = r.open[f.path] ?? !viewed;
    const slash = f.path.lastIndexOf("/");
    return `<details class="diff-file border border-border rounded-lg bg-surface scroll-mt-[calc(var(--changes-bar)+var(--spacing-3))]" id="${f.id}" data-file="${f.path}" data-kind="${f.kind}"${open ? ' open=""' : ""}>
      <summary tabindex="-1" data-act="file-toggle" data-path="${f.path}" class="sticky top-(--changes-bar) z-10 flex items-center gap-2 min-h-11 px-3 py-2 rounded-t-lg cursor-pointer [details:not([open])>&]:rounded-lg [details[open]>&]:border-b [details[open]>&]:border-border list-none [&::-webkit-details-marker]:hidden ${viewed ? "bg-surface" : "bg-surface-2"}">
        <button type="button" aria-label="Collapse file" class="${ICON_BTN}" aria-expanded="${open}" data-act="file-toggle" data-path="${f.path}">${svg(D.chev, CHEVRON)}</button>
        <span class="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap font-mono text-sm" title="${f.path}"><span class="text-muted">${f.path.slice(0, slash + 1)}</span><b class="font-semibold">${f.path.slice(slash + 1)}</b></span>
        <button type="button" aria-label="Copy file path" title="Copy path" class="${ICON_BTN}" data-act="copy-path" data-path="${f.path}">${svg(D.copy)}</button>
        <span class="flex items-center gap-2 ml-auto"><span class="font-mono text-xs"><span class="text-s-done">+${f.added}</span> <span class="text-s-failed">−${f.deleted}</span></span><span class="inline-flex gap-px" aria-hidden="true">${f.bar.map((c) => `<i class="size-2 ${c === "added" ? "bg-s-done" : "bg-s-failed"}"></i>`).join("")}</span><label class="diff-viewed group/viewed inline-flex items-center gap-1.5 px-2.5 py-1 border border-border-strong rounded-sm bg-surface text-xs font-medium cursor-pointer has-checked:border-s-done has-checked:bg-s-done-soft has-focus-visible:shadow-focus"><input class="absolute opacity-0 pointer-events-none" type="checkbox" data-viewed="${f.path}"${viewed ? " checked" : ""}>${svg(D.check, "hidden size-4 group-has-checked/viewed:block")}Viewed</label></span>
      </summary>
      <div class="overflow-x-auto rounded-b-lg"><table class="w-full text-sm leading-[1.55] font-mono"><tbody>${f.lines.map((l) => (l.gap ? gapRows(f, l, r) : lineRow(f, l, r))).join("")}</tbody></table></div>
    </details>`;
  }

  function requestState(t, r) {
    if (t.s === "running") return { ok: false, why: "the agent is still running" };
    if (["blocked", "ready"].includes(t.s)) return { ok: false, why: "no run has started yet" };
    if (t.s === "done") return { ok: false, why: "the ticket has merged" };
    if (!NEEDS_YOU.has(t.s)) return { ok: false, why: t.reason ? t.reason.toLowerCase() : "nothing to follow up" };
    return { ok: true, why: r.comments.length ? `${plural(r.comments.length, "comment goes", "comments go")} to the agent` : "Add a note or a comment to send" };
  }

  function requestDialog(t, r) {
    const k = K();
    return `<dialog id="request-dialog" class="${k.DIALOG}" aria-labelledby="request-t"><h2 id="request-t" class="${k.DIALOG_TITLE}">Request changes</h2>
      <form data-form="request-changes" class="flex min-h-0 flex-1 flex-col">
        <div class="${k.DIALOG_BODY}">
          <p id="req-sub" class="mt-0.5 text-muted font-mono text-xs">Branch tip ${tip(t)} · ${plural(r.comments.length, "pending comment", "pending comments")}</p>
          <section class="mb-4"><h3 class="${SECTION_TITLE}"><label for="request-note">Request changes text</label><span class="text-muted">${r.comments.length ? "optional when there are comments" : "required with no comments"}</span></h3>
            <textarea id="request-note" name="note" class="w-full min-h-18 px-3 py-2 border border-border-strong rounded-sm bg-canvas text-fg text-sm resize-y focus-visible:border-accent" rows="3" autofocus placeholder="Anything the comments don't cover?"></textarea></section>
          <ul class="grid gap-3">${r.comments.length ? r.comments.map((c) => `<li class="grid gap-2 p-3 border border-border border-l-3 border-l-s-running rounded-sm"><div class="flex items-center gap-2"><a class="min-w-0 overflow-hidden text-accent font-mono text-xs text-ellipsis whitespace-nowrap" href="#c-${c.id}" data-act="goto-comment" data-id="${c.id}">${c.path}:${c.line}</a><span class="flag flag-warning">${sideLabel(c.side, c.line)}</span><span class="flex-1"></span><button type="button" class="${GHOST}" data-act="comment-delete" data-id="${c.id}">Remove</button></div><p class="text-sm whitespace-pre-wrap">${k.esc(c.body)}</p></li>`).join("") : `<li class="text-muted text-sm">No comments yet. Add one with the + beside a diff line.</li>`}</ul>
        </div>
        <div class="flex-none border-t border-border-soft px-[18px] py-3">
          <div class="${k.COMPOSER} mb-3"><div class="flex flex-none flex-wrap items-center gap-2"><label class="${k.PICKER}"><span class="sr-only">Model</span><select name="model">${k.MODELS.map((m) => `<option>${m}</option>`).join("")}</select></label><span class="${k.SEP}"></span><label class="${k.PICKER}"><span class="sr-only">Effort</span><select name="effort"><option value="">Default effort</option>${k.EFFORTS.map((e) => `<option>${e}</option>`).join("")}</select></label></div></div>
          <div class="${k.LAUNCH_ACTIONS}"><button type="button" class="${UI.button()}" data-act="dialog-close">Cancel</button><div class="flex flex-1 items-center justify-end gap-2 max-[760px]:flex-wrap"><p class="m-0 mr-auto text-fg-2 text-xs max-[760px]:mr-0 max-[760px]:mb-1 max-[760px]:basis-full" id="req-why" role="status">${requestState(t, r).why}</p><button type="submit" class="${UI.button("primary")}" aria-describedby="req-why">Send to agent <kbd>⌘↵</kbd></button></div></div>
        </div>
      </form></dialog>`;
  }

  const drawer = (r) => `<dialog id="comments-drawer" class="inset-0 left-auto w-[min(26rem,100vw)] max-w-screen h-dvh max-h-dvh m-0 p-3 border-0 border-l border-border bg-surface" aria-labelledby="comments-drawer-title"><form method="dialog" class="flex items-center gap-2 pt-3.5 pr-3 pb-3 pl-[18px] border-b border-border-soft"><h2 id="comments-drawer-title" class="m-0 mr-auto text-md font-semibold tracking-display">Pending comments</h2><button type="submit" class="${GHOST}">Close</button></form><ol class="grid gap-2 mt-3">${r.comments.map((c) => `<li><button class="grid gap-0.5 w-full min-h-9 p-2 border border-border rounded-sm bg-surface text-fg text-left cursor-pointer" type="button" data-act="goto-comment" data-id="${c.id}"><span class="font-mono text-xs text-fg-2">${c.path}:${c.line}</span><span class="whitespace-pre-wrap wrap-anywhere">${K().esc(c.body)}</span></button></li>`).join("")}</ol>${r.comments.length ? "" : `<p class="text-muted text-sm">No pending comments. Press <kbd>c</kbd> on a line to add one.</p>`}</dialog>`;

  pages.changes = () => {
    const t = byKey(st.sel), r = review(t), files = filesOf(t);
    const added = files.reduce((s, f) => s + f.added, 0), deleted = files.reduce((s, f) => s + f.deleted, 0);
    const viewedN = files.filter((f) => r.viewed.has(f.path)).length, pct = files.length ? Math.round((viewedN / files.length) * 100) : 0;
    const req = requestState(t, r), pending = r.comments.length;
    const stat = `<span class="text-s-done">+${added}</span> <span class="text-s-failed">−${deleted}</span>`;
    main().innerHTML = `<a href="#/" class="mb-3 hidden min-h-(--hit-min) items-center text-fg-2 max-[759px]:inline-flex">‹ Sections</a><section data-route="changes"><article class="changes group/changes [--changes-bar:3.25rem]${r.wrap ? " is-wrap" : ""}" data-ticket="https://github.com/${t.repo}/issues/${t.ref.slice(1)}" data-tip="${tip(t)}">
      <header class="sticky top-0 z-20 flex items-center gap-3 min-h-(--changes-bar) px-4 py-2 border-b border-border bg-canvas max-[760px]:gap-2 max-[760px]:px-3">
        <button type="button" aria-controls="changes-tree" aria-label="Show files" class="${ICON_BTN.replace("inline-flex ", "")} hidden max-[960px]:inline-flex" aria-expanded="${r.tree}" data-act="tree-toggle">${svg(D.files)}</button>
        <a class="${K().PILL_TAB}" href="${sessionHash(t.key)}" data-active="">‹ Session</a>
        <span class="max-[760px]:hidden font-mono text-sm">${plural(files.length, "file", "files")} ${stat}</span>
        <span class="max-[760px]:hidden text-muted text-sm">against <code>origin/${BASE}</code></span>
        <label class="inline-flex items-center gap-1.5 text-sm whitespace-nowrap max-[760px]:hidden"><input id="changes-ws" type="checkbox"${r.ws ? " checked" : ""}> Ignore whitespace</label>
        <label class="inline-flex items-center gap-1.5 text-sm whitespace-nowrap max-[760px]:hidden"><input id="changes-wrap" type="checkbox"${r.wrap ? " checked" : ""}> Wrap lines</label>
        <span class="changes-progress flex items-center gap-2 ml-auto whitespace-nowrap"><span class="text-sm" aria-live="polite">${viewedN} of ${files.length} viewed</span><span class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" data-glyph="done" aria-label="Files viewed" aria-valuenow="${pct}"><span class="meter-fill" style="width: ${pct}%;"></span></span></span>
        <button id="comments-btn" type="button" title="Pending comments (Shift L)" aria-label="Pending comments" class="${GHOST}" data-act="comments-drawer">${svg(D.bubble)}<span class="${CHIP}">${pending}</span></button>
        ${req.ok
          ? `<button id="request-changes" type="button" class="${PRIMARY_LG}" data-act="request-open">Request changes${pending ? `<span class="${CHIP_ON_PRIMARY}" aria-hidden="true">${pending}</span><span class="sr-only">(${plural(pending, "pending comment", "pending comments")})</span>` : ""}</button>`
          : `<button id="request-changes" type="button" aria-disabled="true" aria-describedby="request-why" class="${PRIMARY_LG}" title="${req.why}" data-act="request-blocked">Request changes</button><span id="request-why" hidden="">${req.why}</span>`}
      </header>
      ${drawer(r)}
      ${req.ok ? requestDialog(t, r) : ""}
      ${files.length ? `<div class="grid grid-cols-[19rem_minmax(0,1fr)] items-start max-[960px]:grid-cols-[minmax(0,1fr)]">
        <aside class="peer sticky top-(--changes-bar) flex flex-col h-[calc(100vh-var(--changes-bar))] border-r border-border bg-surface max-[960px]:fixed max-[960px]:inset-y-0 max-[960px]:left-0 max-[960px]:right-auto max-[960px]:z-40 max-[960px]:w-[min(20rem,88vw)] max-[960px]:h-auto max-[960px]:shadow-overlay max-[960px]:not-data-open:hidden" id="changes-tree" aria-label="Changed files"${r.tree ? ' data-open=""' : ""}>
          <div class="flex items-center gap-2 px-3 pt-3 pb-2 text-sm font-semibold">Files changed <span class="${STAT}">${stat}</span><button type="button" title="Collapse all folders" aria-label="Collapse all folders" class="${ICON_BTN}" data-act="tree-fold">${svg(D.fold)}</button></div>
          <label class="flex items-center gap-2 mx-3 mb-2 px-2 border border-border-strong rounded-sm bg-canvas text-muted focus-within:shadow-focus"><input class="flex-1 min-w-0 px-0 py-1.5 border-0 bg-transparent text-fg text-sm focus-visible:shadow-none" id="changes-filter" type="search" placeholder="Filter files…" aria-label="Filter files" autocomplete="off" value="${K().esc(r.q)}"><kbd class="px-[5px] rounded-xs bg-surface-3 text-fg-2 text-2xs leading-normal" aria-hidden="true">/</kbd></label>
          <nav class="flex-1 overflow-auto px-1 pb-3 text-sm" aria-label="Changed files tree">${treeHtml(treeOf(files), r)}</nav>
          <div class="px-3 py-2 border-t border-border"><button type="button" class="${GHOST}" data-act="keys">Shortcuts <kbd>?</kbd></button></div>
        </aside>
        <div class="hidden bg-scrim max-[960px]:peer-data-open:fixed max-[960px]:peer-data-open:inset-0 max-[960px]:peer-data-open:z-35 max-[960px]:peer-data-open:block" data-act="tree-toggle"></div>
        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 min-w-0 p-4 max-[760px]:p-2">${files.map((f) => fileHtml(f, r)).join("")}</div>
      </div>` : `<p class="text-muted p-4">Nothing differs from <code>origin/${BASE}</code>.</p>`}
    </article></section>`;
    main().querySelector(".review-thread textarea")?.focus();
  };

  const rerender = (scrollTo) => {
    const y = window.scrollY;
    APP.renderMain();
    if (scrollTo) main().querySelector(`#${scrollTo}`)?.scrollIntoView({ block: "center" });
    else window.scrollTo(0, y);
  };
  const current = () => review(byKey(st.sel));
  const findComment = (id) => current().comments.find((c) => c.id === Number(id));

  const baseAct = pages.onAct;
  pages.onAct = (a, el, e) => {
    if (!st.changes) return baseAct && baseAct(a, el, e);
    const r = current();
    if (["goto-file", "goto-comment"].includes(a)) e.preventDefault();
    if (a === "comment") { r.form = { path: el.dataset.path, side: el.dataset.side, line: Number(el.dataset.line) }; r.editing = 0; return rerender(); }
    if (a === "comment-cancel") { r.form = null; r.editing = 0; return rerender(); }
    if (a === "comment-edit") { r.editing = Number(el.dataset.id); r.form = null; return rerender(); }
    if (a === "comment-delete") {
      const c = findComment(el.dataset.id), at = r.comments.indexOf(c);
      r.comments.splice(at, 1);
      rerender();
      if (main().querySelector("#request-dialog") && el.closest("dialog")) main().querySelector("#request-dialog").showModal();
      return toast(`${c.path}:${c.line} deleted`, () => { r.comments.splice(at, 0, c); rerender(); });
    }
    if (a === "file-toggle") {
      if (e.target.closest("label")) return;
      e.preventDefault();
      r.open[el.dataset.path] = !el.closest("details").open;
      return rerender();
    }
    if (a === "copy-path") { e.preventDefault(); navigator.clipboard?.writeText(el.dataset.path).catch(() => {}); return toast(`Copied ${el.dataset.path}`); }
    if (a === "expand") {
      const open = (r.expanded[el.dataset.gap] ||= { top: 0, bottom: 0 }), size = Number(el.dataset.hidden);
      if (el.dataset.dir === "all") open.top += size;
      else open[el.dataset.dir] += Math.min(EXPAND_STEP, size);
      return rerender();
    }
    if (a === "tree-toggle") { r.tree = !r.tree; return rerender(); }
    if (a === "tree-fold") return main().querySelectorAll("details[data-dir]").forEach((d) => { d.open = false; });
    if (a === "goto-file") { r.tree = false; const id = el.dataset.target; const f = filesOf(byKey(st.sel)).find((x) => x.id === id); r.open[f.path] = true; return rerender(id); }
    if (a === "goto-comment") { el.closest("dialog")?.close(); return rerender(`c-${el.dataset.id}`); }
    if (a === "comments-drawer") return main().querySelector("#comments-drawer").showModal();
    if (a === "request-open") return main().querySelector("#request-dialog").showModal();
    if (a === "request-blocked") return toast(`Can't request changes: ${el.title}`);
    return baseAct && baseAct(a, el, e);
  };

  const baseSubmit = pages.onSubmit;
  pages.onSubmit = (e) => {
    if (!st.changes) return baseSubmit && baseSubmit(e);
    const form = e.target.dataset.form, t = byKey(st.sel), r = review(t);
    if (form === "review-comment") {
      const body = e.target.querySelector("textarea").value.trim();
      if (!body) return;
      if (r.editing) findComment(r.editing).body = body;
      else r.comments.push({ id: r.nextId++, ...r.form, body });
      r.form = null;
      r.editing = 0;
      return rerender();
    }
    if (form === "request-changes") {
      const note = e.target.note.value.trim();
      if (!note && !r.comments.length) return toast("Add a note or a comment first");
      (t.sent ||= []).push(note || `Address ${plural(r.comments.length, "review comment", "review comments")}`);
      const n = r.comments.length;
      r.comments = [];
      e.target.closest("dialog").close();
      APP.go(sessionHash(t.key));
      return toast(`Sent ${n ? plural(n, "comment", "comments") : "your note"} to the agent on ${t.ref}`);
    }
    return baseSubmit && baseSubmit(e);
  };

  const baseChange = pages.onChange;
  pages.onChange = (e) => {
    if (st.changes) {
      const r = current(), el = e.target;
      if (el.dataset.viewed) {
        if (el.checked) r.viewed.add(el.dataset.viewed); else r.viewed.delete(el.dataset.viewed);
        delete r.open[el.dataset.viewed];
        return rerender();
      }
      if (el.id === "changes-wrap") { r.wrap = el.checked; return rerender(); }
      if (el.id === "changes-ws") { r.ws = el.checked; return; }
    }
    return baseChange && baseChange(e);
  };

  const baseInput = pages.onInput;
  pages.onInput = (e) => {
    if (st.changes && e.target.id === "changes-filter") {
      current().q = e.target.value;
      main().querySelector('[aria-label="Changed files tree"]').innerHTML = treeHtml(treeOf(filesOf(byKey(st.sel))), current());
      return;
    }
    return baseInput && baseInput(e);
  };

  document.addEventListener("keydown", (e) => {
    if (!st.changes || st.page !== "session") return;
    const ta = e.target.closest?.(".review-thread textarea");
    if (ta && e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); return ta.form.requestSubmit(); }
    if (ta && e.key === "Escape") { e.preventDefault(); const r = current(); r.form = null; r.editing = 0; return rerender(); }
    const req = e.target.closest?.("#request-dialog form");
    if (req && e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); return req.requestSubmit(); }
    if (e.target.matches?.("input, textarea, select")) return;
    if (e.key === "/") { e.preventDefault(); return main().querySelector("#changes-filter")?.focus(); }
    if (e.key === "L" && e.shiftKey) return main().querySelector("#comments-drawer")?.showModal();
  });
})();
