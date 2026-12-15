(() => {
  const FEAT = { talk: "Talk to a running agent", composer: "Composer pickers", rail: "Factory hashes", billing: "Billing", testing: "Testing abstractions" };
  const PROJ = { talk: "command-center", composer: "command-center", rail: "command-center", billing: "acme", testing: "job-scraper" };
  const t = (id, featureId, ref, repo, title, stage, glyph, word, o = {}) => ({
    id, featureId, feature: FEAT[featureId], project: PROJ[featureId], ref, repo, title, stage, glyph, word, verbs: [], ...o,
  });
  const killed = { glyph: "failed", word: "Stopped", spin: false, line: "Killed · worktree kept", last: "", turn: "", verbs: ["rerun"] };
  const armed = (line) => ({ glyph: "queued", word: "Armed", line, verbs: ["disarm"] });

  const tickets = [
    t("t212", "talk", "#212", "command-center", "Queue follow-ups while a run is going", "review", "attention", "Parked", { time: "2m", line: "Parked with a question: combine two queued follow-ups into one prompt, or send them in order?", pr: "PR #212", href: "session.html?state=needs", verbs: ["session", "kill"], risk: "#212 · 1h 18m of work, worktree kept", killed }),
    t("c214", "composer", "#214", "command-center", "Pick the default effort per repo", "review", "attention", "In review", { time: "6m", line: "Every required check passed. 3 files changed, +48 −12.", pr: "PR #214", verbs: ["review"] }),
    t("b12", "billing", "acme/api#12", "acme/api", "Retry the metrics endpoint", "review", "attention", "In review", { time: "14m", line: "Every required check passed. 2 files changed, +31 −4.", pr: "PR #3", verbs: ["review"] }),
    t("j42", "testing", "#42", "olly/job-scraper", "Share the failing-store doubles", "review", "attention", "In review", { time: "48m", line: "Every required check passed. 4 files changed, +88 −61.", pr: "PR #18", verbs: ["review"] }),

    t("b1", "billing", "acme/web#1", "acme/web", "Wire the config loader", "pr", "failed", "Failed", { time: "9m", line: "Conflicts with main. The branch no longer merges cleanly.", pr: "PR #4", verbs: ["resolve"], then: { stage: "working", glyph: "running", word: "Running", spin: true, line: "", last: "Rebasing onto main", turn: "turn 1", verbs: ["kill"] } }),
    t("j43", "testing", "#43", "olly/job-scraper", "Extract the transport recorder helper", "pr", "failed", "Failed", { time: "31m", line: "2 checks failing: go test ./queue/... and lint.", pr: "PR #19", verbs: ["rerun"], then: { stage: "working", glyph: "running", word: "Running", spin: true, line: "", last: "Re-running from the last green commit", turn: "turn 1", verbs: ["kill"] } }),
    t("b11", "billing", "acme/api#11", "acme/api", "Add the config loader", "pr", "running", "Checking", { time: "3m", line: "1 of 2 checks passed", pr: "PR #2", verbs: ["rerun"], then: { line: "Re-running checks · 0 of 2 passed" } }),

    t("t215", "talk", "#215", "command-center", "Stream tool lines to the ticket tail", "working", "running", "Running", { spin: true, time: "12m", turn: "turn 9", last: "Edit apps/web/src/routes/session/Transcript.tsx", verbs: ["kill"], risk: "#215 · 12m of work, worktree kept", killed }),
    t("c217", "composer", "#217", "command-center", "Drop the worktree picker", "working", "running", "Running", { spin: true, time: "27m", turn: "turn 14", last: "Read apps/web/src/routes/session/Composer.tsx", verbs: ["kill"], risk: "#217 · 27m of work, worktree kept", killed }),
    t("r216", "rail", "#216", "command-center", "Store the factory hash on each launch", "working", "running", "Running", { spin: true, time: "4m", turn: "turn 3", last: "Ran go test ./apps/server/internal/store/...", verbs: ["kill"], risk: "#216 · 4m of work, worktree kept", killed }),
    t("b2", "billing", "acme/web#2", "acme/web", "Wire the metrics endpoint", "working", "running", "Running", { spin: true, time: "1h 15m", turn: "turn 4", last: "Edit src/metrics/endpoint.ts", verbs: ["kill"], risk: "acme/web#2 · 1h 15m of work, worktree kept", killed }),
    t("j41", "testing", "#41", "olly/job-scraper", "Adopt RunGolden across source adapters", "working", "running", "Running", { spin: true, time: "6m", turn: "turn 14", last: "Edit sources/greenhouse/adapter_test.go", verbs: ["kill"], risk: "#41 · 6m of work, worktree kept", killed }),

    t("b13", "billing", "acme/api#13", "acme/api", "Add the invoice PDF export", "ready", "queued", "Ready", { time: "2h", line: "No blockers", verbs: ["launch"], launch: true, then: { stage: "working", glyph: "running", word: "Running", spin: true, line: "", last: "Starting in a fresh worktree from origin/main", turn: "turn 1", time: "now", verbs: ["kill"] } }),
    t("j46", "testing", "#46", "olly/job-scraper", "Snapshot-test the digest email", "ready", "queued", "Ready", { time: "50m", line: "No blockers", verbs: ["launch"], launch: true, then: { glyph: "queued", word: "Launch queued", line: "Waits for a free slot", verbs: [] } }),

    t("c218", "composer", "#218", "command-center", "Model chip defaults from the ticket", "blocked", "queued", "Armed", { time: "27m", line: "Armed · launches when #217 merges", verbs: ["disarm"], then: { word: "Blocked", line: "After #217", verbs: ["arm"] } }),
    t("r219", "rail", "#219", "command-center", "Show the factory hash in the ticket header", "blocked", "queued", "Blocked", { time: "4m", line: "After #216", verbs: ["arm"], then: armed("Armed · launches when #216 merges") }),
    t("t221", "talk", "#221", "command-center", "Withdraw a queued follow-up", "blocked", "queued", "Blocked", { time: "1h", line: "After #212", verbs: ["arm"], then: armed("Armed · launches when #212 merges") }),
    t("t222", "talk", "#222", "command-center", "Drain follow-ups after a restart", "blocked", "queued", "Blocked", { time: "1h", line: "After #212, #215", verbs: ["arm"], then: armed("Armed · launches when #212 and #215 merge") }),
    t("r220", "rail", "#220", "command-center", "Compare runs across two factory hashes", "blocked", "queued", "Blocked", { time: "4m", line: "After #219", verbs: ["arm"], then: armed("Armed · launches when #219 merges") }),
    t("b3", "billing", "acme/web#3", "acme/web", "Document the audit log", "blocked", "queued", "Blocked", { time: "40m", line: "After acme/web#1, acme/web#2", verbs: ["arm"], then: armed("Armed · launches when web#1 and web#2 merge") }),
    t("j44", "testing", "#44", "olly/job-scraper", "Fold handler tests into handlerstest", "blocked", "queued", "Blocked", { time: "48m", line: "After #42", verbs: ["arm"], then: armed("Armed · launches when #42 merges") }),

    t("t205", "talk", "#205", "command-center", "Result card per run", "merged", "done", "Merged", { time: "1h", pr: "PR #205" }),
    t("t208", "talk", "#208", "command-center", "Raw-log filter", "merged", "done", "Merged", { time: "2h", pr: "PR #208" }),
    t("t201", "talk", "#201", "command-center", "Run boundaries in the transcript view", "merged", "done", "Merged", { time: "3h", pr: "PR #201" }),
    t("b5", "billing", "acme/api#5", "acme/api", "Wire the export job", "merged", "done", "Merged", { time: "5h", pr: "PR #1" }),
    t("c199", "composer", "#199", "command-center", "Effort chip in the composer footer", "merged", "done", "Merged", { time: "1d", pr: "PR #199" }),
  ];

  const c = (total, blocked, ready, working, pr, review, merged, more = "", oldest = "") => ({ total, n: { blocked, ready, working, pr, review, merged }, more, oldest });
  const counts = {
    all: c(26, "7", "2", "5", "3", "4", "5", "Show 3 more", "oldest 48m"),
    "command-center": c(14, "5", "0", "3", "0", "2", "4", "Show 1 more", "oldest 6m"),
    acme: c(7, "1", "1", "1", "2", "1", "1", "", "oldest 14m"),
    "job-scraper": c(5, "1", "1", "1", "1", "1", "0", "", "oldest 48m"),
    talk: c(7, "2", "0", "1", "0", "1", "3", "", "oldest 2m"),
    composer: c(4, "1", "0", "1", "0", "1", "1", "", "oldest 6m"),
    rail: c(3, "2", "0", "1", "0", "0", "0"),
    "repo:acme/web": c(3, "1", "0", "1", "1", "0", "0"),
    "repo:acme/api": c(4, "0", "1", "0", "1", "1", "1", "", "oldest 14m"),
  };
  counts.billing = counts.acme;
  counts.testing = counts["job-scraper"];
  counts["repo:command-center"] = counts["command-center"];
  counts["repo:olly/job-scraper"] = counts["job-scraper"];

  const seg = (b, r, w, p, v, m) => [["queued", b], ["queued", r], ["running", w], ["running", p], ["attention", v], ["done", m]];
  const lane = (key, name, project, total, marks, segs) => ({ key, name, project, total, marks, segs });

  window.VIEW = window.VIEW || {};
  window.VIEW.queue = {
    title: "Queue",
    sub: {
      all: "5 building · 4 up next · 5 of 6 slots in use",
      "command-center": "3 building · 2 up next · 5 of 6 slots in use",
      acme: "1 building · 1 up next · 5 of 6 slots in use",
      "job-scraper": "1 building · 1 up next · 5 of 6 slots in use",
    },
    launchReady: {
      all: { label: "Launch 2 ready", ids: ["b13", "j46"], toast: "Launch queued for acme/api#13 and #46. One takes the free slot; the other waits for the next." },
      "command-center": null,
      acme: { label: "Launch 1 ready", ids: ["b13"], toast: "Launch queued for acme/api#13. It takes the free slot on the loop's next tick." },
      "job-scraper": { label: "Launch 1 ready", ids: ["j46"], toast: "Launch queued for #46. It takes the free slot on the loop's next tick." },
    },
    kpis: {
      all: [["Slots in use", "5 of 6", "1 free"], ["Agents working", "5", "across 3 projects"], ["Ready", "2", "1 fits now"], ["Armed", "1", "launches on unlock"], ["Five-hour", "62%", "Resets in 1h 48m"]],
      "command-center": [["Slots in use", "5 of 6", "3 here · 1 free"], ["Agents working", "3", "in 3 features"], ["Ready", "0", "nothing ready"], ["Armed", "1", "launches on unlock"], ["Five-hour", "62%", "Resets in 1h 48m"]],
      acme: [["Slots in use", "5 of 6", "1 here · 1 free"], ["Agents working", "1", "in Billing"], ["Ready", "1", "fits now"], ["Armed", "0", "none armed"], ["Five-hour", "62%", "Resets in 1h 48m"]],
      "job-scraper": [["Slots in use", "5 of 6", "1 here · 1 free"], ["Agents working", "1", "in Testing abstractions"], ["Ready", "1", "fits now"], ["Armed", "0", "none armed"], ["Five-hour", "62%", "Resets in 1h 48m"]],
    },
    kpisHigh: ["Five-hour", "96%", "Paused · resets in 22m"],
    queue: {
      title: "Up next",
      note: "What the loop launches next, in order. Ready tickets take a free slot; armed ones launch when their blockers merge.",
      rows: [
        { id: "b13", pos: "1", line: "Takes the free slot next" },
        { id: "j46", pos: "2", line: "Waits for a slot after acme/api#13" },
        { id: "c218", pos: "", line: "Launches when #217 merges" },
        { id: "r219", pos: "", line: "Next to unblock: #216 is running. Arm it to launch on merge." },
      ],
      count: { all: "4", "command-center": "2", acme: "1", "job-scraper": "1" },
      empty: "Nothing ready or armed in this scope. Arm a blocked ticket below, or launch a feature.",
      pausedLine: "Paused · waits until launching resumes",
    },
    waiting: {
      title: "Waiting on blockers",
      note: "Not armed. Each needs a launch from you once its blockers merge, or arm it now.",
      ids: ["t221", "t222", "r220", "b3", "j44"],
      count: { all: "5", "command-center": "3", acme: "1", "job-scraper": "1" },
      empty: "Nothing else waits on a blocker in this scope.",
    },
    slots: {
      title: "Slots",
      aside: "5 of 6 in use · shared across projects",
      ids: ["t215", "c217", "r216", "b2", "j41"],
      free: [{ text: "Free slot", sub: "acme/api#13 takes it next" }],
      pct: 83,
    },
    features: [
      { id: "talk", project: "command-center", title: "Talk to a running agent", line: "Wave 2 of 3 · 3 of 7 merged", pct: 43, href: "feature.html?id=talk", waves: [["done", "Wave 1 · merged"], ["attention", "Wave 2 · 1 needs you, 1 running"], ["queued", "Wave 3 · 2 blocked"]], next: "Wave 3 unlocks when #212 and #215 merge." },
      { id: "composer", project: "command-center", title: "Composer pickers", line: "Wave 1 of 2 · 1 of 4 merged", pct: 25, href: "feature.html?id=composer", waves: [["running", "Wave 1 · 1 merged, 1 running"], ["attention", "Wave 2 · 1 to review, 1 armed"]], next: "#218 launches when #217 merges." },
      { id: "rail", project: "command-center", title: "Factory hashes", line: "Wave 1 of 3 · 0 of 3 merged", pct: 0, href: "feature.html?id=rail", waves: [["running", "Wave 1 · 1 running"], ["queued", "Wave 2 · 1 blocked"], ["queued", "Wave 3 · 1 blocked"]], next: "Wave 2 unlocks when #216 merges." },
      { id: "billing", project: "acme", title: "Billing", line: "Wave 2 of 3 · 1 of 7 merged", pct: 14, href: "feature.html?id=billing", waves: [["done", "Wave 1 · merged"], ["failed", "Wave 2 · 1 failed, 1 to review, 2 running, 1 ready"], ["queued", "Wave 3 · 1 blocked"]], next: "Wave 3 unlocks when acme/web#1 and acme/web#2 merge." },
      { id: "testing", project: "job-scraper", title: "Testing abstractions", line: "Wave 1 of 2 · 0 of 5 merged", pct: 0, href: "feature.html?id=testing", waves: [["failed", "Wave 1 · 1 failed, 1 to review, 1 running, 1 ready"], ["queued", "Wave 2 · 1 blocked"]], next: "Wave 2 unlocks when #42 merges." },
    ],
    paused: {
      you: { title: "Launching is paused.", text: "You paused it. Ready and armed tickets wait; running agents carry on.", action: "Resume launching" },
      usage: { title: "Launching is paused.", text: "Five-hour usage is at 96%, past the 95% pause line. Ready and armed tickets wait, and the queue resumes when the window resets in 22m.", action: "" },
    },
    pauseVerb: { label: "Pause launching", queued: "Pause queued", toast: "Pause queued. The loop stops launching on its next tick." },
    resumeVerb: { label: "Resume launching", queued: "Resume queued", toast: "Resume queued. The loop starts launching again on its next tick." },
    columns: [
      { key: "blocked", glyph: "queued", word: "Blocked", empty: "Nothing waits on a blocker" },
      { key: "ready", glyph: "queued", word: "Ready", empty: "Nothing ready to launch" },
      { key: "working", glyph: "running", word: "Building", empty: "Nothing building" },
      { key: "pr", glyph: "running", word: "PR and checks", empty: "No PRs in checks" },
      { key: "review", glyph: "attention", word: "Needs you", empty: "Nothing waiting on you" },
      { key: "merged", glyph: "done", word: "Merged", empty: "Nothing merged yet" },
    ],
    blockedCap: 4,
    reviewPressure: 3,
    mergedLink: { label: "All merged tickets", href: "tickets.html" },
    counts,
    groupBy: [["", "None"], ["project", "Project"], ["feature", "Feature"], ["repo", "Repo"]],
    lanes: {
      project: [
        lane("command-center", "command-center", "command-center", "14", [["running", "3 working"], ["attention", "2 to review"]], seg(5, 0, 3, 0, 2, 4)),
        lane("acme", "acme", "acme", "7", [["running", "1 working"], ["failed", "1 needs you"]], seg(1, 1, 1, 2, 1, 1)),
        lane("job-scraper", "job-scraper", "job-scraper", "5", [["running", "1 working"], ["failed", "1 needs you"]], seg(1, 1, 1, 1, 1, 0)),
      ],
      feature: [
        lane("talk", "Talk to a running agent", "command-center", "7", [["running", "1 working"], ["attention", "1 needs you"]], seg(2, 0, 1, 0, 1, 3)),
        lane("composer", "Composer pickers", "command-center", "4", [["running", "1 working"], ["attention", "1 to review"]], seg(1, 0, 1, 0, 1, 1)),
        lane("rail", "Factory hashes", "command-center", "3", [["running", "1 working"]], seg(2, 0, 1, 0, 0, 0)),
        lane("billing", "Billing", "acme", "7", [["running", "1 working"], ["failed", "1 needs you"]], seg(1, 1, 1, 2, 1, 1)),
        lane("testing", "Testing abstractions", "job-scraper", "5", [["running", "1 working"], ["failed", "1 needs you"]], seg(1, 1, 1, 1, 1, 0)),
      ],
      repo: [
        lane("repo:command-center", "command-center", "command-center", "14", [["running", "3 working"], ["attention", "2 to review"]], seg(5, 0, 3, 0, 2, 4)),
        lane("repo:acme/web", "acme/web", "acme", "3", [["running", "1 working"], ["failed", "1 needs you"]], seg(1, 0, 1, 1, 0, 0)),
        lane("repo:acme/api", "acme/api", "acme", "4", [["attention", "1 to review"]], seg(0, 1, 0, 1, 1, 1)),
        lane("repo:olly/job-scraper", "olly/job-scraper", "job-scraper", "5", [["running", "1 working"], ["failed", "1 needs you"]], seg(1, 1, 1, 1, 1, 0)),
      ],
    },
    chips: {
      feature: [["talk", "Talk to a running agent", "command-center", "7"], ["composer", "Composer pickers", "command-center", "4"], ["rail", "Factory hashes", "command-center", "3"], ["billing", "Billing", "acme", "7"], ["testing", "Testing abstractions", "job-scraper", "5"]],
      repo: [["repo:command-center", "command-center", "command-center", "14"], ["repo:acme/web", "acme/web", "acme", "3"], ["repo:acme/api", "acme/api", "acme", "4"], ["repo:olly/job-scraper", "olly/job-scraper", "job-scraper", "5"]],
    },
    verbs: {
      session: { label: "Open ticket", act: "session" },
      review: { label: "Review", act: "toast", toast: "Opens the review for {ref}" },
      launch: { label: "Launch", act: "queue", queued: "Launch queued" },
      arm: { label: "Arm", act: "queue", queued: "Arm queued" },
      disarm: { label: "Disarm", act: "confirm", queued: "Disarm queued", risk: "armed launch", confirm: "Disarm drops the armed launch. The ticket goes back to Blocked and waits for you." },
      rerun: { label: "Re-run", act: "queue", queued: "Re-run queued" },
      resolve: { label: "Rebase and resolve", act: "queue", queued: "Resolve queued" },
      kill: { label: "Kill", act: "confirm", queued: "Kill queued", danger: true, risk: "work in progress", confirm: "Kill stops the agent on its next tick. The worktree and branch stay, so you can re-run it later." },
    },
    pendingLine: "Queued · the loop acts on its next tick",
    sessionToast: "Only #212 has a ticket page in this prototype.",
    prToast: "Opens {pr} for {ref} on GitHub",
    tickets,
  };
})();
