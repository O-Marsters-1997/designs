(() => {
  const pass = (name, time) => ["done", "Passed", name, time];
  const fail = (name, time) => ["failed", "Failed", name, time];
  const run = (name, time) => ["running", "Running", name, time];
  const CHECKS3 = [pass("go test", "2m 02s"), pass("lint", "48s"), pass("web build", "1m 31s")];

  const VERBS = {
    session: { label: "Open session", act: "session" },
    pr: { label: "Open PR", act: "toast", toast: "Opens PR {pr} on GitHub" },
    log: { label: "Open the log", act: "href", href: "logs.html" },
    review: { label: "Review files", act: "toast", toast: "Opens the review for {ref}" },
    fixci: { label: "Fix CI", act: "toast", toast: "Opens {ref} with the Fix CI prompt ready to edit" },
    launch: { label: "Launch", act: "queue", queued: "Launch queued" },
    arm: { label: "Arm", act: "queue", queued: "Arm queued" },
    disarm: { label: "Disarm", act: "confirm", queued: "Disarm queued", risk: "armed launch", confirm: "Disarm drops the armed launch. The ticket goes back to Blocked and waits for you to launch it." },
    rerun: { label: "Re-run", act: "queue", queued: "Re-run queued" },
    resolve: { label: "Rebase and resolve", act: "queue", queued: "Resolve queued" },
    kill: { label: "Kill", act: "confirm", queued: "Kill queued", danger: true, risk: "work in progress", confirm: "Kill stops the agent on its next tick. The worktree and branch stay, so you can re-run it later." },
    worktree: { label: "Remove worktree", act: "confirm", queued: "Removal queued", danger: true, risk: "worktree", confirm: "Remove worktree deletes the checkout on disk. The merged PR and its history stay on GitHub.", after: "Merged · worktree removed" },
  };

  const merged = (o) => ({ glyph: "done", word: "Merged", col: "done", verbs: ["pr", "worktree"], checks: CHECKS3, ...o, trail: "" });

  const talk = {
    id: "talk", project: "command-center", title: "Talk to a running agent",
    sub: "command-center · 3 of 7 merged · Wave 2 of 3", pct: 43,
    facts: "Launched 3h ago · 7 tickets in 3 waves · $6.12 spent",
    summary: [["attention", "1 needs you"], ["running", "1 running"], ["queued", "2 blocked"], ["done", "3 merged"]],
    waves: [
      { name: "Wave 1", glyph: "done", word: "Merged", line: "3 of 3 merged", note: "Unlocked wave 2 three hours ago.", tickets: ["t205", "t201", "t208"] },
      { name: "Wave 2", glyph: "attention", word: "Needs you", line: "1 needs you · 1 running", note: "Wave 3 unlocks when #212 and #215 merge.", tickets: ["t212", "t215"] },
      { name: "Wave 3", glyph: "queued", word: "Blocked", line: "2 blocked · none armed", note: "Arm both to launch the moment their blockers merge.", tickets: ["t221", "t222"] },
    ],
    tickets: {
      t201: merged({ ref: "#201", title: "Run boundaries in the transcript view", repo: "command-center", line: "PR #201 · merged 3h ago", trail: "#201", reason: "Merged 3h ago. Its worktree is still on disk.", pr: { num: "#201", title: "Run boundaries in the transcript view", state: "Merged 3h ago" }, unlocks: ["t215"] }),
      t205: merged({ ref: "#205", title: "Result card per run", repo: "command-center", line: "PR #205 · merged 1h ago", trail: "#205", reason: "Merged 1h ago. Its worktree is still on disk.", pr: { num: "#205", title: "Result card per run", state: "Merged 1h ago" }, unlocks: ["t212"] }),
      t208: merged({ ref: "#208", title: "Raw-log filter", repo: "command-center", line: "PR #208 · merged 2h ago", trail: "#208", reason: "Merged 2h ago. Its worktree is still on disk.", pr: { num: "#208", title: "Raw-log filter", state: "Merged 2h ago" }, unlocks: ["t215"] }),
      t212: {
        ref: "#212", title: "Queue follow-ups while a run is going", repo: "command-center", glyph: "attention", word: "Needs you", col: "needs",
        line: "Asked a question 2m ago", trail: "2m", href: "session.html?state=needs",
        reason: "Asks: combine two queued follow-ups into one prompt, or send them in order?",
        pr: { num: "#212", title: "Queue follow-ups while a run is going", state: "Open · draft" }, checks: [fail("go test", "2m 14s"), ...CHECKS3],
        blockedBy: ["t205"], unlocks: ["t221", "t222"], verbs: ["session", "pr", "kill"],
        risk: "#212 · 1h 18m of work, worktree kept", killed: { glyph: "failed", word: "Stopped", line: "Killed · worktree kept", col: "needs" },
      },
      t215: {
        ref: "#215", title: "Stream tool lines to the session tail", repo: "command-center", glyph: "running", word: "Running", spin: true, col: "running",
        line: "Running 12m · no PR yet", trail: "12m", tail: "Edit apps/web/src/routes/session/Transcript.tsx",
        reason: "Working in its worktree for 12m. Last step: edit apps/web/src/routes/session/Transcript.tsx.",
        checks: [], blockedBy: ["t201", "t208"], unlocks: ["t222"], verbs: ["session", "kill"],
        risk: "#215 · 12m of work, worktree kept", killed: { glyph: "failed", word: "Stopped", line: "Killed · worktree kept", col: "needs" },
      },
      t221: {
        ref: "#221", title: "Withdraw a queued follow-up", repo: "command-center", glyph: "queued", word: "Blocked", col: "blocked",
        line: "Waits on #212", trail: "", reason: "Waits on #212 to merge. Arm it to launch the moment #212 merges.",
        blockedBy: ["t212"], unlocks: [], verbs: ["arm"], launch: "arm",
        then: { glyph: "queued", word: "Armed", line: "Armed · launches when #212 merges", verbs: ["disarm"], armed: true },
      },
      t222: {
        ref: "#222", title: "Drain follow-ups after a restart", repo: "command-center", glyph: "queued", word: "Blocked", col: "blocked",
        line: "Waits on #212, #215", trail: "", reason: "Waits on #212 and #215 to merge. Arm it to launch the moment both merge.",
        blockedBy: ["t212", "t215"], unlocks: [], verbs: ["arm"], launch: "arm",
        then: { glyph: "queued", word: "Armed", line: "Armed · launches when #212 and #215 merge", verbs: ["disarm"], armed: true },
      },
    },
    recent: [
      ["attention", "#212 asked a question", "2m ago"],
      ["running", "#215 launched", "12m ago"],
      ["done", "#205 merged", "1h ago"],
    ],
    launch: {
      summary: "Arms 2 for later",
      button: "Arm 2",
      slots: { line: "5 of 6 slots in use", pct: 83, note: "Armed tickets take a slot only when they launch." },
      preview: [["When #212 merges", "#221 launches in a fresh worktree from origin/main"], ["When #212 and #215 merge", "#222 launches"]],
      flight: [["t212", "already needs you"], ["t215", "already running"]],
    },
  };

  const billing = {
    id: "billing", project: "acme", title: "Billing",
    sub: "acme · 1 of 7 merged · Wave 2 of 3", pct: 14,
    facts: "Launched 2h ago · 7 tickets in 3 waves · $2.13 spent",
    summary: [["failed", "1 failed"], ["attention", "1 to review"], ["running", "2 running"], ["queued", "1 ready · 1 blocked"], ["done", "1 merged"]],
    waves: [
      { name: "Wave 1", glyph: "done", word: "Merged", line: "1 of 1 merged", note: "Unlocked wave 2 five hours ago.", tickets: ["b5"] },
      { name: "Wave 2", glyph: "failed", word: "Failed", line: "1 failed · 1 to review · 2 running · 1 ready", note: "Wave 3 unlocks when acme/web#1 and acme/web#2 merge.", tickets: ["b1", "b2", "b11", "b12", "b13"] },
      { name: "Wave 3", glyph: "queued", word: "Blocked", line: "1 blocked · none armed", note: "Arm it to launch the moment its blockers merge.", tickets: ["b3"] },
    ],
    tickets: {
      b5: merged({ ref: "acme/api#5", title: "Wire the export job", repo: "acme/api", line: "PR #1 · merged 5h ago", trail: "#1", reason: "Merged 5h ago. Its worktree is still on disk.", pr: { num: "#1", title: "Wire the export job", state: "Merged 5h ago" }, checks: [pass("build", "1m 12s")], unlocks: ["b1", "b2", "b11", "b12", "b13"] }),
      b1: {
        ref: "acme/web#1", title: "Wire the config loader", repo: "acme/web", glyph: "failed", word: "Failed", col: "needs",
        line: "Conflicts with main", trail: "9m", reason: "Conflicts with main. cc-1-wire-the-config-loader no longer merges cleanly; main moved 3 commits since the PR opened.",
        pr: { num: "#4", title: "Wire the config loader", state: "Open · conflicts with main" }, checks: [pass("build", "1m 40s"), pass("test", "2m 05s")],
        blockedBy: ["b5"], unlocks: ["b3"], verbs: ["resolve", "log", "pr"],
        then: { glyph: "running", word: "Running", spin: true, line: "Rebasing onto main", col: "running", verbs: ["session", "kill"] },
      },
      b2: {
        ref: "acme/web#2", title: "Wire the metrics endpoint", repo: "acme/web", glyph: "running", word: "Running", spin: true, col: "running",
        line: "Running 1h 15m · no PR yet", trail: "1h 15m", tail: "Edit src/metrics/endpoint.ts",
        reason: "Working in its worktree for 1h 15m. Last step: edit src/metrics/endpoint.ts.",
        checks: [], blockedBy: ["b5"], unlocks: ["b3"], verbs: ["session", "kill"],
        risk: "acme/web#2 · 1h 15m of work, worktree kept", killed: { glyph: "failed", word: "Stopped", line: "Killed · worktree kept", col: "needs" },
      },
      b11: {
        ref: "acme/api#11", title: "Add the config loader", repo: "acme/api", glyph: "running", word: "Checking", col: "running",
        line: "PR #2 · 1 of 2 checks", trail: "Checks", reason: "The PR is open and waiting on required checks. 1 of 2 passed so far.",
        pr: { num: "#2", title: "Add the config loader", state: "Open · waiting on checks" }, checks: [pass("build", "1m 02s"), run("test", "3m")],
        blockedBy: ["b5"], unlocks: [], verbs: ["rerun", "pr"],
        then: { glyph: "running", word: "Checking", line: "Re-running checks", verbs: ["pr"] },
      },
      b12: {
        ref: "acme/api#12", title: "Retry the metrics endpoint", repo: "acme/api", glyph: "attention", word: "Ready for review", col: "needs",
        line: "PR #3 · checks passed", trail: "14m", reason: "Every required check passed. 2 files changed, +31 −4.",
        pr: { num: "#3", title: "Retry the metrics endpoint", state: "Open · ready for review" }, checks: [pass("build", "58s")],
        blockedBy: ["b5"], unlocks: [], verbs: ["review", "pr"],
      },
      b13: {
        ref: "acme/api#13", title: "Add the invoice PDF export", repo: "acme/api", glyph: "queued", word: "Ready", col: "ready",
        line: "No blockers", trail: "", reason: "Every blocker has merged. Launch starts an agent in a fresh worktree from origin/main.",
        blockedBy: ["b5"], unlocks: [], verbs: ["launch"], launch: "now",
        then: { glyph: "running", word: "Running", spin: true, line: "Starting in a fresh worktree", col: "running", trail: "now", verbs: ["session", "kill"] },
      },
      b3: {
        ref: "acme/web#3", title: "Document the audit log", repo: "acme/web", glyph: "queued", word: "Blocked", col: "blocked",
        line: "Waits on web#1, web#2", trail: "", reason: "Waits on acme/web#1 and acme/web#2 to merge. Arm it to launch the moment both merge.",
        blockedBy: ["b1", "b2"], unlocks: [], verbs: ["arm"], launch: "arm",
        then: { glyph: "queued", word: "Armed", line: "Armed · launches when web#1 and web#2 merge", verbs: ["disarm"], armed: true },
      },
    },
    recent: [
      ["failed", "acme/web#1 conflicts with main", "9m ago"],
      ["attention", "acme/api#12 ready for review", "14m ago"],
      ["done", "acme/api#5 merged", "5h ago"],
    ],
    launch: {
      summary: "Launches 1 now, arms 1 for later",
      button: "Launch 1, arm 1",
      slots: { line: "5 of 6 slots in use", pct: 83, note: "1 launch fits now." },
      preview: [["Now", "acme/api#13 starts in a fresh worktree from origin/main"], ["When web#1 and web#2 merge", "acme/web#3 launches"]],
      flight: [["b1", "already failed"], ["b2", "already running"], ["b11", "already checking"], ["b12", "already ready for review"]],
    },
  };

  const composer = {
    id: "composer", project: "command-center", title: "Composer pickers",
    sub: "command-center · 1 of 4 merged · Wave 1 of 2", pct: 25,
    facts: "Launched 1h ago · 4 tickets in 2 waves · $2.31 spent",
    summary: [["attention", "1 to review"], ["running", "1 running"], ["queued", "1 armed"], ["done", "1 merged"]],
    waves: [
      { name: "Wave 1", glyph: "running", word: "Running", line: "1 merged · 1 running", note: "#218 launches when #217 merges.", tickets: ["c199", "c217"] },
      { name: "Wave 2", glyph: "attention", word: "Ready for review", line: "1 to review · 1 armed", note: "Last wave.", tickets: ["c214", "c218"] },
    ],
    tickets: {
      c199: merged({ ref: "#199", title: "Effort chip in the composer footer", repo: "command-center", line: "PR #199 · merged yesterday", trail: "#199", reason: "Merged yesterday. Its worktree is still on disk.", pr: { num: "#199", title: "Effort chip in the composer footer", state: "Merged yesterday" }, unlocks: ["c214"] }),
      c217: {
        ref: "#217", title: "Drop the worktree picker", repo: "command-center", glyph: "running", word: "Running", spin: true, col: "running",
        line: "Running 27m · no PR yet", trail: "27m", reason: "Working in its worktree for 27m. Last step: read apps/web/src/routes/session/Composer.tsx.",
        checks: [], unlocks: ["c218"], verbs: ["session", "kill"],
        risk: "#217 · 27m of work, worktree kept", killed: { glyph: "failed", word: "Stopped", line: "Killed · worktree kept", col: "needs" },
      },
      c214: {
        ref: "#214", title: "Pick the default effort per repo", repo: "command-center", glyph: "attention", word: "Ready for review", col: "needs",
        line: "PR #214 · checks passed", trail: "6m", reason: "Every required check passed. 3 files changed, +48 −12.",
        pr: { num: "#214", title: "Pick the default effort per repo", state: "Open · ready for review" }, checks: CHECKS3,
        blockedBy: ["c199"], unlocks: [], verbs: ["review", "pr"],
      },
      c218: {
        ref: "#218", title: "Model chip defaults from the session", repo: "command-center", glyph: "queued", word: "Armed", col: "ready", armed: true,
        line: "Armed · launches when #217 merges", trail: "", reason: "Armed. It launches the moment #217 merges.",
        blockedBy: ["c217"], unlocks: [], verbs: ["disarm"],
        then: { glyph: "queued", word: "Blocked", line: "Waits on #217", col: "blocked", verbs: ["arm"], armed: false, launch: "arm" },
      },
    },
    recent: [["attention", "#214 ready for review", "6m ago"], ["running", "#217 launched", "27m ago"], ["queued", "#218 armed", "27m ago"]],
    launch: { empty: "Nothing to launch in Composer pickers. #218 is already armed, and the rest are running or merged.", flight: [["c217", "already running"], ["c214", "already ready for review"], ["c218", "already armed"]] },
  };

  const rail = {
    id: "rail", project: "command-center", title: "Rail unread",
    sub: "command-center · 0 of 3 merged · Wave 1 of 3", pct: 0,
    facts: "Launched 4m ago · 3 tickets in 3 waves · $0.09 spent",
    summary: [["running", "1 running"], ["queued", "2 blocked"]],
    waves: [
      { name: "Wave 1", glyph: "running", word: "Running", line: "1 running", note: "Wave 2 unlocks when #216 merges.", tickets: ["r216"] },
      { name: "Wave 2", glyph: "queued", word: "Blocked", line: "1 blocked", note: "Wave 3 unlocks when #219 merges.", tickets: ["r219"] },
      { name: "Wave 3", glyph: "queued", word: "Blocked", line: "1 blocked", note: "Last wave.", tickets: ["r220"] },
    ],
    tickets: {
      r216: {
        ref: "#216", title: "Persist a last-seen marker per session", repo: "command-center", glyph: "running", word: "Running", spin: true, col: "running",
        line: "Running 4m · no PR yet", trail: "4m", reason: "Working in its worktree for 4m. Last step: ran go test ./apps/server/internal/store/...",
        checks: [], unlocks: ["r219"], verbs: ["session", "kill"],
        risk: "#216 · 4m of work, worktree kept", killed: { glyph: "failed", word: "Stopped", line: "Killed · worktree kept", col: "needs" },
      },
      r219: {
        ref: "#219", title: "Unread dot in rail rows", repo: "command-center", glyph: "queued", word: "Blocked", col: "blocked",
        line: "Waits on #216", trail: "", reason: "Waits on #216 to merge. Arm it to launch the moment #216 merges.",
        blockedBy: ["r216"], unlocks: ["r220"], verbs: ["arm"], launch: "arm", refuseClear: "#220 waits on #219. Clear #220 first, or keep both.",
        then: { glyph: "queued", word: "Armed", line: "Armed · launches when #216 merges", verbs: ["disarm"], armed: true },
      },
      r220: {
        ref: "#220", title: "Mark a session read on open", repo: "command-center", glyph: "queued", word: "Blocked", col: "blocked",
        line: "Waits on #219", trail: "", reason: "Waits on #219, which is not armed yet. Arm #219 too, or this waits for a manual launch.",
        blockedBy: ["r219"], unlocks: [], verbs: ["arm"], launch: "arm", requires: ["r219"], refusePick: "#220 waits on #219, which this launch leaves unarmed. Tick #219 first.",
        then: { glyph: "queued", word: "Armed", line: "Armed · launches when #219 merges", verbs: ["disarm"], armed: true },
      },
    },
    recent: [["running", "#216 launched", "4m ago"]],
    launch: {
      summary: "Arms 2 for later", button: "Arm 2",
      slots: { line: "5 of 6 slots in use", pct: 83, note: "Armed tickets take a slot only when they launch." },
      preview: [["When #216 merges", "#219 launches"], ["When #219 merges", "#220 launches"]],
      flight: [["r216", "already running"]],
    },
  };

  const testing = {
    id: "testing", project: "job-scraper", title: "Testing abstractions",
    sub: "job-scraper · 0 of 5 merged · Wave 1 of 2", pct: 0,
    facts: "Launched 48m ago · 5 tickets in 2 waves · $0.70 spent",
    summary: [["failed", "1 failed"], ["attention", "1 to review"], ["running", "1 running"], ["queued", "1 ready · 1 blocked"]],
    waves: [
      { name: "Wave 1", glyph: "failed", word: "Failed", line: "1 failed · 1 to review · 1 running · 1 ready", note: "Wave 2 unlocks when #42 merges.", tickets: ["j43", "j42", "j41", "j46"] },
      { name: "Wave 2", glyph: "queued", word: "Blocked", line: "1 blocked", note: "Last wave.", tickets: ["j44"] },
    ],
    tickets: {
      j43: {
        ref: "#43", title: "Extract the transport recorder helper", repo: "olly/job-scraper", glyph: "failed", word: "Failed", col: "needs",
        line: "2 checks failing", trail: "31m", reason: "2 checks failing: go test ./queue/... and lint. Two queue tests assert on the old field names.",
        pr: { num: "#19", title: "Extract the transport recorder helper", state: "Open · 2 checks failing" }, checks: [fail("go test ./queue/...", "1m 50s"), fail("lint", "41s"), pass("build", "1m 02s")],
        unlocks: [], verbs: ["fixci", "rerun", "pr"],
        then: { glyph: "running", word: "Running", spin: true, line: "Re-running from the last green commit", col: "running", verbs: ["session", "kill"] },
      },
      j42: {
        ref: "#42", title: "Share the failing-store doubles", repo: "olly/job-scraper", glyph: "attention", word: "Ready for review", col: "needs",
        line: "PR #18 · checks passed", trail: "48m", reason: "Every required check passed. 4 files changed, +88 −61.",
        pr: { num: "#18", title: "Share the failing-store doubles", state: "Open · ready for review" }, checks: [pass("build", "1m 02s"), pass("go test", "2m 10s")],
        unlocks: ["j44"], verbs: ["review", "pr"],
      },
      j41: {
        ref: "#41", title: "Adopt RunGolden across source adapters", repo: "olly/job-scraper", glyph: "running", word: "Running", spin: true, col: "running",
        line: "Running 6m · no PR yet", trail: "6m", reason: "Working in its worktree for 6m. Last step: edit sources/greenhouse/adapter_test.go.",
        checks: [], unlocks: [], verbs: ["session", "kill"],
        risk: "#41 · 6m of work, worktree kept", killed: { glyph: "failed", word: "Stopped", line: "Killed · worktree kept", col: "needs" },
      },
      j46: {
        ref: "#46", title: "Snapshot-test the digest email", repo: "olly/job-scraper", glyph: "queued", word: "Ready", col: "ready",
        line: "No blockers", trail: "", reason: "Nothing blocks it. Launch starts an agent in a fresh worktree from origin/main.",
        unlocks: [], verbs: ["launch"], launch: "now",
        then: { glyph: "running", word: "Running", spin: true, line: "Starting in a fresh worktree", col: "running", trail: "now", verbs: ["session", "kill"] },
      },
      j44: {
        ref: "#44", title: "Fold handler tests into handlerstest", repo: "olly/job-scraper", glyph: "queued", word: "Blocked", col: "blocked",
        line: "Waits on #42", trail: "", reason: "Waits on #42 to merge. Arm it to launch the moment #42 merges.",
        blockedBy: ["j42"], unlocks: [], verbs: ["arm"], launch: "arm",
        then: { glyph: "queued", word: "Armed", line: "Armed · launches when #42 merges", verbs: ["disarm"], armed: true },
      },
    },
    recent: [["failed", "#43 checks failed", "31m ago"], ["attention", "#42 ready for review", "48m ago"], ["running", "#41 launched", "6m ago"]],
    launch: {
      summary: "Launches 1 now, arms 1 for later", button: "Launch 1, arm 1",
      slots: { line: "5 of 6 slots in use", pct: 83, note: "1 launch fits now." },
      preview: [["Now", "#46 starts in a fresh worktree from origin/main"], ["When #42 merges", "#44 launches"]],
      flight: [["j43", "already failed"], ["j42", "already ready for review"], ["j41", "already running"]],
    },
  };

  window.VIEW = window.VIEW || {};
  window.VIEW.feature = {
    defaultId: "talk",
    verbs: VERBS,
    pendingLine: "Queued · the loop acts on its next tick",
    none: { pr: "No pull request yet.", waits: "No blockers.", unlocks: "Nothing waits on this ticket." },
    launchNow: { title: "Launch now", hint: "No blockers. Each starts in a fresh worktree." },
    launchArm: { title: "Arm for later", hint: "Each launches the moment its blockers merge." },
    launchNone: "Select tickets to launch",
    launchEmpty: "Nothing to launch",
    launchDone: "Every ticket is running, armed or merged.",
    launchQueued: "Launch queued",
    flightTitle: "Already in flight or armed",
    alreadyArmed: "already armed",
    features: { talk, billing, composer, rail, testing },
    list: [
      { id: "talk", project: "command-center", title: "Talk to a running agent", line: "3 of 7 merged · Wave 2 of 3", launchable: "2 to arm" },
      { id: "composer", project: "command-center", title: "Composer pickers", line: "1 of 4 merged · Wave 1 of 2", launchable: "" },
      { id: "rail", project: "command-center", title: "Rail unread", line: "0 of 3 merged · Wave 1 of 3", launchable: "2 to arm" },
      { id: "billing", project: "acme", title: "Billing", line: "1 of 7 merged · Wave 2 of 3", launchable: "1 ready · 1 to arm" },
      { id: "testing", project: "job-scraper", title: "Testing abstractions", line: "0 of 5 merged · Wave 1 of 2", launchable: "1 ready · 1 to arm" },
    ],
    outOfScope: "This feature is in another project. Pick a feature in this scope, or widen the scope to all projects.",
    board: [
      { key: "needs", glyph: "attention", word: "Needs you", empty: "Nothing needs you." },
      { key: "running", glyph: "running", word: "Running", empty: "No agents running." },
      { key: "ready", glyph: "queued", word: "Ready", empty: "Nothing ready to launch." },
      { key: "blocked", glyph: "queued", word: "Blocked", empty: "Nothing waits on a blocker." },
      { key: "done", glyph: "done", word: "Merged", empty: "Nothing merged yet." },
    ],
    edgeLegend: [["Blocker merged", "is-met"], ["Still waiting", "is-wait"]],
    defaults: { model: "Opus 5.5", effort: "High", base: "origin/main" },
    models: ["Opus 5.5", "Sonnet 5.5", "Fable 5.2"],
    efforts: ["Low", "Medium", "High", "Max"],
    usage: {
      normal: { label: "Five-hour", value: "62%", pct: 62, sub: "Resets in 1h 48m · launching pauses at 100%" },
      high: { label: "Five-hour", value: "94%", pct: 94, sub: "Resets in 22m · launching pauses at 100%", warn: "Five-hour usage is at 94%. Agents launched now may pause partway when it reaches 100%. Armed tickets wait for the reset in 22m." },
    },
    sessionToast: "Only #212 has a session in this prototype.",
  };
})();
