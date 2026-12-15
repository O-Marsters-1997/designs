(() => {
  window.VIEW = window.VIEW || {};
  const SCOPES = ["all", "command-center", "acme", "job-scraper"];
  const WT = "~/.command-centre/worktrees/";

  const feature = (id, title, project, line) => ({ id, title, project, line, href: `feature.html?id=${id}` });
  const FEATURES = [
    feature("talk", "Talk to a running agent", "command-center", "3 of 7 merged · Wave 2 of 3"),
    feature("pickers", "Composer pickers", "command-center", "1 of 4 merged · Wave 1 of 2"),
    feature("unread", "Factory hashes", "command-center", "0 of 3 merged · Wave 1 of 3"),
    feature("usage", "Usage meters", "command-center", "2 of 2 merged · Settled yesterday"),
    feature("billing", "Billing", "acme", "1 of 7 merged · Wave 1 of 3"),
    feature("testing", "Testing abstractions", "job-scraper", "0 of 5 merged · Wave 1 of 2"),
  ];

  const kill = (ref, wt) => ({
    label: "Kill", kind: "confirm", queued: "Kill queued",
    confirm: { title: `Kill ${ref}?`, body: "The agent stops mid-run. Its commits stay in the worktree, and you can re-run it later.", risk: ["Uncommitted work", `${WT}${wt}`], action: "Kill the agent", danger: true },
    next: { tab: "ready", glyph: "queued", word: "Ready", reason: "Killed by you just now. The worktree keeps its commits.", age: "now", verbs: [] },
  });
  const arm = (after) => ({
    label: "Arm", kind: "queue", queued: "Arm queued",
    next: { glyph: "queued", word: "Armed", reason: `Launches when ${after} merges`, age: "now", get verbs() { return [disarm(after)]; } },
  });
  const disarm = (after, ref) => ({
    label: "Disarm", kind: "confirm", queued: "Disarm queued",
    confirm: { title: `Disarm ${ref || "this ticket"}?`, body: `It stays blocked and won't launch when ${after} merges.`, risk: ["Armed launch", `after ${after}`], action: "Disarm" },
    next: { glyph: "queued", word: "Blocked", reason: `Blocked by ${after} · not armed`, age: "now", get verbs() { return [arm(after)]; } },
  });
  const launch = () => ({
    label: "Launch", kind: "queue", queued: "Launch queued",
    next: { tab: "running", glyph: "running", word: "Building", reason: "Launched just now. The agent is reading the ticket.", age: "now", verbs: [] },
  });
  const openPr = (pr) => ({ label: `Open PR ${pr}`, kind: "toast", toast: `Opens PR ${pr} on GitHub` });
  const review = (ref, files) => ({ label: `Review ${files}`, kind: "toast", toast: `Opens the review for ${ref}. Only #212 has a ticket page in this prototype.` });
  const removeWt = (ref, wt) => ({
    label: "Remove worktree", kind: "confirm", queued: "Removal queued",
    confirm: { title: `Remove the worktree for ${ref}?`, body: "The PR is merged, so nothing is lost from main. The local branch and its build cache go.", risk: ["Worktree", `${WT}${wt}`], action: "Remove worktree", danger: true },
    next: { reason: "Merged · worktree removed", verbs: [] },
  });

  const T = (o) => ({ verbs: [], pr: "", ...o, ref: o.repo.startsWith("acme/") ? `${o.repo}${o.ref}` : o.ref, id: `${o.repo}-${o.ref.slice(1)}`.replace(/[^a-z0-9]/gi, "-") });
  const CC = "olly/command-center";
  const tickets = [
    T({ project: "command-center", feature: "talk", repo: CC, ref: "#212", title: "Queue follow-ups while a run is going", tab: "needs", glyph: "attention", word: "Parked", reason: "Parked with a question: combine two queued follow-ups into one prompt, or send them in order?", age: "2m", href: "session.html?state=needs",
      verbs: [{ label: "Reply", kind: "link", href: "session.html?state=needs" }, { label: "Review 6 files", kind: "link", href: "session.html?state=needs&mode=review" }] }),
    T({ project: "command-center", feature: "pickers", repo: CC, ref: "#214", title: "Pick the default effort per repo", tab: "needs", glyph: "attention", word: "In review", reason: "Every required check passed. 3 files changed, +48 −12.", pr: "#214", age: "6m", verbs: [review("#214", "3 files"), openPr("#214")] }),
    T({ project: "command-center", feature: "talk", repo: CC, ref: "#215", title: "Stream tool lines to the ticket tail", tab: "running", glyph: "running", word: "Building", spin: true, reason: "Editing apps/web/src/routes/session/Transcript.tsx · 1 follow-up queued", age: "12m", verbs: [kill("#215", "cc-215-stream-tool-lines")] }),
    T({ project: "command-center", feature: "unread", repo: CC, ref: "#216", title: "Store the factory hash on each launch", tab: "running", glyph: "running", word: "Building", spin: true, reason: "Running go test ./apps/server/internal/store/...", age: "4m", verbs: [kill("#216", "cc-216-store-factory-hash")] }),
    T({ project: "command-center", feature: "pickers", repo: CC, ref: "#217", title: "Drop the worktree picker", tab: "running", glyph: "running", word: "Building", spin: true, reason: "Reading apps/web/src/routes/session/Composer.tsx", age: "27m", verbs: [kill("#217", "cc-217-drop-worktree-picker")] }),
    T({ project: "command-center", feature: "pickers", repo: CC, ref: "#218", title: "Model chip defaults from the ticket", tab: "blocked", glyph: "queued", word: "Armed", reason: "Launches when #217 merges", age: "1h", verbs: [disarm("#217", "#218")] }),
    T({ project: "command-center", feature: "talk", repo: CC, ref: "#221", title: "Withdraw a queued follow-up", tab: "blocked", glyph: "queued", word: "Blocked", reason: "Blocked by #212 · waits on your answer", age: "2h", select: "arm", verbs: [arm("#212")] }),
    T({ project: "command-center", feature: "talk", repo: CC, ref: "#222", title: "Drain follow-ups after a restart", tab: "blocked", glyph: "queued", word: "Blocked", reason: "Blocked by #212, #215 · neither merged", age: "2h", select: "arm", verbs: [arm("#212, #215")] }),
    T({ project: "command-center", feature: "unread", repo: CC, ref: "#219", title: "Show the factory hash in the ticket header", tab: "blocked", glyph: "queued", word: "Blocked", reason: "Blocked by #216 · no PR yet", age: "40m", select: "arm", verbs: [arm("#216")] }),
    T({ project: "command-center", feature: "unread", repo: CC, ref: "#220", title: "Compare runs across two factory hashes", tab: "blocked", glyph: "queued", word: "Blocked", reason: "Blocked by #219 · not launched", age: "40m", select: "arm", verbs: [arm("#219")] }),
    T({ project: "command-center", feature: "talk", repo: CC, ref: "#205", title: "Result card per run", tab: "merged", glyph: "done", word: "Merged", reason: "Merged into main · worktree kept", pr: "#205", age: "1h", verbs: [removeWt("#205", "cc-205-result-card")] }),
    T({ project: "command-center", feature: "talk", repo: CC, ref: "#201", title: "Run boundaries in the transcript view", tab: "merged", glyph: "done", word: "Merged", reason: "Merged into main · worktree removed", pr: "#201", age: "3h" }),
    T({ project: "command-center", feature: "talk", repo: CC, ref: "#208", title: "Raw-log filter", tab: "merged", glyph: "done", word: "Merged", reason: "Merged into main · worktree removed", pr: "#208", age: "1d" }),
    T({ project: "command-center", feature: "pickers", repo: CC, ref: "#199", title: "Effort chip in the composer footer", tab: "merged", glyph: "done", word: "Merged", reason: "Merged into main · worktree removed", pr: "#199", age: "1d" }),
    T({ project: "command-center", feature: "usage", repo: CC, ref: "#80", title: "Five-hour window meter", tab: "merged", glyph: "done", word: "Merged", reason: "Merged into main · worktree kept", pr: "#27", age: "1d", verbs: [removeWt("#80", "cc-80-five-hour-meter")] }),
    T({ project: "command-center", feature: "usage", repo: CC, ref: "#81", title: "Weekly limit meter", tab: "merged", glyph: "done", word: "Merged", reason: "Merged into main · worktree removed", pr: "#28", age: "1d" }),

    T({ project: "acme", feature: "billing", repo: "acme/web", ref: "#1", title: "Wire the config loader", tab: "needs", glyph: "failed", word: "Failed", reason: "Conflicts with main. cc-1-wire-the-config-loader no longer merges cleanly.", pr: "#4", age: "9m",
      verbs: [
        { label: "Resolve", kind: "queue", queued: "Resolve queued", next: { tab: "running", glyph: "running", word: "Building", spin: true, reason: "Resolving conflicts: rebasing onto 3 new commits on main.", age: "now", verbs: [] } },
        { label: "Refresh", kind: "queue", queued: "Refresh queued", stays: true, next: { reason: "Refreshed just now. Still conflicts with main." } },
      ] }),
    T({ project: "acme", feature: "billing", repo: "acme/api", ref: "#12", title: "Retry the metrics endpoint", tab: "needs", glyph: "attention", word: "Awaiting raise", reason: "Built. acme/api raises by hand, so review the local diff and raise the PR. 2 files, +31 −4.", age: "14m",
      verbs: [{ label: "Review the diff", kind: "toast", toast: "Opens the local diff for acme/api#12" }, { label: "Raise", kind: "queue", queued: "Raise queued", next: { glyph: "attention", word: "In review", reason: "PR raised just now. Waits for checks, then for you to merge on GitHub.", age: "now", verbs: [] } }] }),
    T({ project: "acme", feature: "billing", repo: "acme/web", ref: "#2", title: "Wire the metrics endpoint", tab: "running", glyph: "running", word: "Building", spin: true, reason: "Writing the handler test for /metrics", age: "1h 15m", verbs: [kill("acme/web#2", "cc-2-wire-metrics")] }),
    T({ project: "acme", feature: "billing", repo: "acme/api", ref: "#11", title: "Add the config loader", tab: "running", glyph: "running", word: "Checking", reason: "1 of 2 checks passed · build still running", pr: "#2", age: "3m",
      verbs: [{ label: "Re-run checks", kind: "queue", queued: "Re-run queued", next: { reason: "Checks re-requested just now · 0 of 2 passed", age: "now", verbs: [] } }] }),
    T({ project: "acme", feature: "billing", repo: "acme/api", ref: "#13", title: "Add the invoice PDF export", tab: "ready", glyph: "queued", word: "Ready", reason: "No blockers · launches on Opus 5.5, high effort", age: "2h", select: "launch", verbs: [launch()] }),
    T({ project: "acme", feature: "billing", repo: "acme/web", ref: "#3", title: "Document the audit log", tab: "blocked", glyph: "queued", word: "Blocked", reason: "Blocked by #1, #2 · neither merged", age: "40m", select: "arm", verbs: [arm("#1, #2")] }),
    T({ project: "acme", feature: "billing", repo: "acme/api", ref: "#5", title: "Wire the export job", tab: "merged", glyph: "done", word: "Merged", reason: "Merged into main · worktree kept", pr: "#1", age: "3h", verbs: [removeWt("acme/api#5", "cc-5-wire-export-job")] }),

    T({ project: "job-scraper", feature: "testing", repo: "olly/job-scraper", ref: "#43", title: "Extract the transport recorder helper", tab: "needs", glyph: "failed", word: "Failed", reason: "2 checks failing: go test ./queue/... and lint.", pr: "#19", age: "31m",
      verbs: [
        { label: "Re-run", kind: "queue", queued: "Re-run queued", next: { tab: "running", glyph: "running", word: "Building", spin: true, reason: "Re-running with the 2 failing checks in the prompt.", age: "now", verbs: [] } },
      ] }),
    T({ project: "job-scraper", feature: "testing", repo: "olly/job-scraper", ref: "#42", title: "Share the failing-store doubles", tab: "needs", glyph: "attention", word: "In review", reason: "Every required check passed. 11 files import storetest, net −192 lines.", pr: "#18", age: "48m", verbs: [review("#42", "11 files"), openPr("#18")] }),
    T({ project: "job-scraper", feature: "testing", repo: "olly/job-scraper", ref: "#41", title: "Adopt RunGolden across source adapters", tab: "running", glyph: "running", word: "Building", spin: true, reason: "ashby and workable converted; smartrecruiters next", age: "6m", verbs: [kill("#41", "js-41-adopt-rungolden")] }),
    T({ project: "job-scraper", feature: "testing", repo: "olly/job-scraper", ref: "#46", title: "Snapshot-test the digest email", tab: "ready", glyph: "queued", word: "Ready", reason: "No blockers · launches on Opus 5.5, high effort", age: "50m", select: "launch", verbs: [launch()] }),
    T({ project: "job-scraper", feature: "testing", repo: "olly/job-scraper", ref: "#44", title: "Fold handler tests into handlerstest", tab: "blocked", glyph: "queued", word: "Blocked", reason: "Blocked by #42 · in review", age: "48m", select: "arm", verbs: [arm("#42")] }),
  ];

  const byId = Object.fromEntries(FEATURES.map((f) => [f.id, f]));
  tickets.forEach((t) => { t.featureTitle = byId[t.feature].title; t.featureHref = byId[t.feature].href; });

  const TABS = [
    { id: "all", label: "All" },
    { id: "needs", label: "Needs you", glyph: "attention", empty: ["Nothing needs you here.", "Parked tickets, diffs awaiting raise and PRs in review land in this list."] },
    { id: "running", label: "Building", glyph: "running", empty: ["Nothing is building here.", "Launch a ready ticket, or arm a blocked one so it starts when its blockers merge."] },
    { id: "ready", label: "Ready", glyph: "queued", empty: ["No tickets are ready to launch.", "A ticket is ready once every blocker has merged."] },
    { id: "blocked", label: "Blocked", glyph: "queued", empty: ["Nothing is blocked here.", "Blocked tickets show what they wait on."] },
    { id: "merged", label: "Merged", glyph: "done", empty: ["Nothing has merged here yet.", "Merged tickets show here with their PR."] },
  ];

  const inScope = (s) => (t) => s === "all" || t.project === s;
  const counts = Object.fromEntries(TABS.map((tab) => [tab.id, Object.fromEntries(SCOPES.map((s) => [s, String(tickets.filter(inScope(s)).filter((t) => tab.id === "all" || t.tab === tab.id).length)]))]));

  window.VIEW.tickets = {
    title: "Tickets",
    sub: {
      all: "21 open across 5 features in 3 projects",
      "command-center": "10 open across 3 features",
      acme: "6 open in Billing",
      "job-scraper": "5 open in Testing abstractions",
    },
    tabs: TABS,
    counts,
    groups: [{ id: "state", label: "State" }, { id: "feature", label: "Feature" }],
    features: FEATURES,
    tickets,
    search: { placeholder: "Filter by title, ref, feature or repo", none: "No tickets match" },
    selection: { hint: "Ready tickets launch now. Blocked tickets are armed and launch when their blockers merge." },
  };
})();
