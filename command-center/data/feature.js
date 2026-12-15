(() => {
  const pass = (name, time) => ["done", "Passed", name, time];
  const fail = (name, time) => ["failed", "Failed", name, time];
  const run = (name, time) => ["running", "Running", name, time];
  const CHECKS3 = [pass("go test", "2m 02s"), pass("lint", "48s"), pass("web build", "1m 31s")];

  const VERBS = {
    session: { label: "Open ticket", act: "session" },
    pr: { label: "Open PR", act: "toast", toast: "Opens PR {pr} on GitHub" },
    review: { label: "Review the diff", act: "toast", toast: "Opens the local diff for {ref}" },
    raise: { label: "Raise", act: "queue", queued: "Raise queued" },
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
    facts: "Launched 3h ago · 7 tickets in 3 waves · implement · 3f9c2a1 · 9% of a five-hour window",
    summary: [["attention", "1 parked"], ["running", "1 building"], ["queued", "2 blocked"], ["done", "3 merged"]],
    waves: [
      { name: "Wave 1", glyph: "done", word: "Merged", line: "3 of 3 merged", note: "Unlocked wave 2 three hours ago.", tickets: ["t205", "t201", "t208"] },
      { name: "Wave 2", glyph: "attention", word: "Needs you", line: "1 parked · 1 building", note: "Wave 3 unlocks when #212 and #215 merge.", tickets: ["t212", "t215"] },
      { name: "Wave 3", glyph: "queued", word: "Blocked", line: "2 blocked · none armed", note: "Arm both to launch the moment their blockers merge.", tickets: ["t221", "t222"] },
    ],
    tickets: {
      t201: merged({ ref: "#201", title: "Run boundaries in the transcript view", repo: "command-center", line: "PR #201 · merged 3h ago", trail: "#201", reason: "Merged 3h ago. Its worktree is still on disk.", pr: { num: "#201", title: "Run boundaries in the transcript view", state: "Merged 3h ago" }, unlocks: ["t215"] }),
      t205: merged({ ref: "#205", title: "Result card per run", repo: "command-center", line: "PR #205 · merged 1h ago", trail: "#205", reason: "Merged 1h ago. Its worktree is still on disk.", pr: { num: "#205", title: "Result card per run", state: "Merged 1h ago" }, unlocks: ["t212"] }),
      t208: merged({ ref: "#208", title: "Raw-log filter", repo: "command-center", line: "PR #208 · merged 2h ago", trail: "#208", reason: "Merged 2h ago. Its worktree is still on disk.", pr: { num: "#208", title: "Raw-log filter", state: "Merged 2h ago" }, unlocks: ["t215"] }),
      t212: {
        ref: "#212", title: "Queue follow-ups while a run is going", repo: "command-center", glyph: "attention", word: "Parked", col: "needs",
        line: "Parked with a question 2m ago", trail: "2m", href: "session.html?state=needs",
        reason: "Parked with a question: combine two queued follow-ups into one prompt, or send them in order?",
        pr: { num: "#212", title: "Queue follow-ups while a run is going", state: "Open · draft" }, checks: [fail("go test", "2m 14s"), ...CHECKS3],
        blockedBy: ["t205"], unlocks: ["t221", "t222"], verbs: ["session", "pr", "kill"],
        risk: "#212 · 1h 18m of work, worktree kept", killed: { glyph: "failed", word: "Stopped", line: "Killed · worktree kept", col: "needs" },
      },
      t215: {
        ref: "#215", title: "Stream tool lines to the ticket tail", repo: "command-center", glyph: "running", word: "Running", spin: true, col: "running",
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
      ["attention", "#212 parked with a question", "2m ago"],
      ["running", "#215 launched", "12m ago"],
      ["done", "#205 merged", "1h ago"],
    ],
    launch: {
      summary: "Arms 2 for later",
      button: "Arm 2",
      slots: { line: "5 of 6 slots in use", pct: 83, note: "Armed tickets take a slot only when they launch." },
      preview: [["When #212 merges", "#221 launches in a fresh worktree from origin/main"], ["When #212 and #215 merge", "#222 launches"]],
      flight: [["t212", "already parked"], ["t215", "already building"]],
    },
  };

  const billing = {
    id: "billing", project: "acme", title: "Billing",
    sub: "acme · 1 of 7 merged · Wave 2 of 3", pct: 14,
    facts: "Launched 2h ago · 7 tickets in 3 waves · acme-review · b71e04d · 4% of a five-hour window",
    summary: [["failed", "1 failed"], ["attention", "1 awaiting raise"], ["running", "2 building"], ["queued", "1 ready · 1 blocked"], ["done", "1 merged"]],
    waves: [
      { name: "Wave 1", glyph: "done", word: "Merged", line: "1 of 1 merged", note: "Unlocked wave 2 five hours ago.", tickets: ["b5"] },
      { name: "Wave 2", glyph: "failed", word: "Failed", line: "1 failed · 1 awaiting raise · 2 building · 1 ready", note: "Wave 3 unlocks when acme/web#1 and acme/web#2 merge.", tickets: ["b1", "b2", "b11", "b12", "b13"] },
      { name: "Wave 3", glyph: "queued", word: "Blocked", line: "1 blocked · none armed", note: "Arm it to launch the moment its blockers merge.", tickets: ["b3"] },
    ],
    tickets: {
      b5: merged({ ref: "acme/api#5", title: "Wire the export job", repo: "acme/api", line: "PR #1 · merged 5h ago", trail: "#1", reason: "Merged 5h ago. Its worktree is still on disk.", pr: { num: "#1", title: "Wire the export job", state: "Merged 5h ago" }, checks: [pass("build", "1m 12s")], unlocks: ["b1", "b2", "b11", "b12", "b13"] }),
      b1: {
        ref: "acme/web#1", title: "Wire the config loader", repo: "acme/web", glyph: "failed", word: "Failed", col: "needs",
        line: "Conflicts with main", trail: "9m", reason: "Conflicts with main. cc-1-wire-the-config-loader no longer merges cleanly; main moved 3 commits since the PR opened.",
        pr: { num: "#4", title: "Wire the config loader", state: "Open · conflicts with main" }, checks: [pass("build", "1m 40s"), pass("test", "2m 05s")],
        blockedBy: ["b5"], unlocks: ["b3"], verbs: ["resolve", "pr"],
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
        ref: "acme/api#12", title: "Retry the metrics endpoint", repo: "acme/api", glyph: "attention", word: "Awaiting raise", col: "needs",
        line: "Built · local diff to review", trail: "14m", reason: "Built. acme/api raises by hand, so review the local diff and raise the PR. 2 files changed, +31 −4.",
        checks: [], blockedBy: ["b5"], unlocks: [], verbs: ["review", "raise"],
        then: { glyph: "running", word: "In review", line: "PR #3 · draft · checks running", col: "running", verbs: ["pr"] },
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
      ["attention", "acme/api#12 built, awaiting raise", "14m ago"],
      ["done", "acme/api#5 merged", "5h ago"],
    ],
    launch: {
      summary: "Launches 1 now, arms 1 for later",
      button: "Launch 1, arm 1",
      slots: { line: "5 of 6 slots in use", pct: 83, note: "1 launch fits now." },
      preview: [["Now", "acme/api#13 starts in a fresh worktree from origin/main"], ["When web#1 and web#2 merge", "acme/web#3 launches"]],
      flight: [["b1", "already failed"], ["b2", "already building"], ["b11", "already checking"], ["b12", "already awaiting raise"]],
    },
  };

  const composer = {
    id: "composer", project: "command-center", title: "Composer pickers",
    sub: "command-center · 1 of 4 merged · Wave 1 of 2", pct: 25,
    facts: "Launched 1h ago · 4 tickets in 2 waves · implement · 3f9c2a1 · 3% of a five-hour window",
    summary: [["attention", "1 in review"], ["running", "1 building"], ["queued", "1 armed"], ["done", "1 merged"]],
    waves: [
      { name: "Wave 1", glyph: "running", word: "Building", line: "1 merged · 1 building", note: "#218 launches when #217 merges.", tickets: ["c199", "c217"] },
      { name: "Wave 2", glyph: "attention", word: "In review", line: "1 in review · 1 armed", note: "Last wave.", tickets: ["c214", "c218"] },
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
        ref: "#214", title: "Pick the default effort per repo", repo: "command-center", glyph: "attention", word: "In review", col: "needs",
        line: "PR #214 · checks passed", trail: "6m", reason: "Every required check passed on PR #214. It waits for you to merge on GitHub.",
        pr: { num: "#214", title: "Pick the default effort per repo", state: "Open · in review" }, checks: CHECKS3,
        blockedBy: ["c199"], unlocks: [], verbs: ["pr"],
      },
      c218: {
        ref: "#218", title: "Model chip defaults from the ticket", repo: "command-center", glyph: "queued", word: "Armed", col: "ready", armed: true,
        line: "Armed · launches when #217 merges", trail: "", reason: "Armed. It launches the moment #217 merges.",
        blockedBy: ["c217"], unlocks: [], verbs: ["disarm"],
        then: { glyph: "queued", word: "Blocked", line: "Waits on #217", col: "blocked", verbs: ["arm"], armed: false, launch: "arm" },
      },
    },
    recent: [["attention", "#214 in review", "6m ago"], ["running", "#217 launched", "27m ago"], ["queued", "#218 armed", "27m ago"]],
    launch: { empty: "Nothing to launch in Composer pickers. #218 is already armed, and the rest are building, in review or merged.", flight: [["c217", "already building"], ["c214", "already in review"], ["c218", "already armed"]] },
  };

  const rail = {
    id: "rail", project: "command-center", title: "Factory hashes",
    sub: "command-center · 0 of 3 merged · Wave 1 of 3", pct: 0,
    facts: "Launched 4m ago · 3 tickets in 3 waves · implement · 3f9c2a1 · under 1% of a five-hour window",
    summary: [["running", "1 building"], ["queued", "2 blocked"]],
    waves: [
      { name: "Wave 1", glyph: "running", word: "Building", line: "1 building", note: "Wave 2 unlocks when #216 merges.", tickets: ["r216"] },
      { name: "Wave 2", glyph: "queued", word: "Blocked", line: "1 blocked", note: "Wave 3 unlocks when #219 merges.", tickets: ["r219"] },
      { name: "Wave 3", glyph: "queued", word: "Blocked", line: "1 blocked", note: "Last wave.", tickets: ["r220"] },
    ],
    tickets: {
      r216: {
        ref: "#216", title: "Store the factory hash on each launch", repo: "command-center", glyph: "running", word: "Running", spin: true, col: "running",
        line: "Running 4m · no PR yet", trail: "4m", reason: "Working in its worktree for 4m. Last step: ran go test ./apps/server/internal/store/...",
        checks: [], unlocks: ["r219"], verbs: ["session", "kill"],
        risk: "#216 · 4m of work, worktree kept", killed: { glyph: "failed", word: "Stopped", line: "Killed · worktree kept", col: "needs" },
      },
      r219: {
        ref: "#219", title: "Show the factory hash in the ticket header", repo: "command-center", glyph: "queued", word: "Blocked", col: "blocked",
        line: "Waits on #216", trail: "", reason: "Waits on #216 to merge. Arm it to launch the moment #216 merges.",
        blockedBy: ["r216"], unlocks: ["r220"], verbs: ["arm"], launch: "arm", refuseClear: "#220 waits on #219. Clear #220 first, or keep both.",
        then: { glyph: "queued", word: "Armed", line: "Armed · launches when #216 merges", verbs: ["disarm"], armed: true },
      },
      r220: {
        ref: "#220", title: "Compare runs across two factory hashes", repo: "command-center", glyph: "queued", word: "Blocked", col: "blocked",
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
      flight: [["r216", "already building"]],
    },
  };

  const testing = {
    id: "testing", project: "job-scraper", title: "Testing abstractions",
    sub: "job-scraper · 0 of 5 merged · Wave 1 of 2", pct: 0,
    facts: "Launched 48m ago · 5 tickets in 2 waves · implement · 3f9c2a1 · 1% of a five-hour window",
    summary: [["failed", "1 failed"], ["attention", "1 in review"], ["running", "1 building"], ["queued", "1 ready · 1 blocked"]],
    waves: [
      { name: "Wave 1", glyph: "failed", word: "Failed", line: "1 failed · 1 in review · 1 building · 1 ready", note: "Wave 2 unlocks when #42 merges.", tickets: ["j43", "j42", "j41", "j46"] },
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
        ref: "#42", title: "Share the failing-store doubles", repo: "olly/job-scraper", glyph: "attention", word: "In review", col: "needs",
        line: "PR #18 · checks passed", trail: "48m", reason: "Every required check passed on PR #18. It waits for you to merge on GitHub.",
        pr: { num: "#18", title: "Share the failing-store doubles", state: "Open · in review" }, checks: [pass("build", "1m 02s"), pass("go test", "2m 10s")],
        unlocks: ["j44"], verbs: ["pr"],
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
    recent: [["failed", "#43 checks failed", "31m ago"], ["attention", "#42 in review", "48m ago"], ["running", "#41 launched", "6m ago"]],
    launch: {
      summary: "Launches 1 now, arms 1 for later", button: "Launch 1, arm 1",
      slots: { line: "5 of 6 slots in use", pct: 83, note: "1 launch fits now." },
      preview: [["Now", "#46 starts in a fresh worktree from origin/main"], ["When #42 merges", "#44 launches"]],
      flight: [["j43", "already failed"], ["j42", "already in review"], ["j41", "already building"]],
    },
  };

  const proposed = (ref, title, blockedBy, unlocks, reason) => ({
    ref, title, repo: "command-center", glyph: "queued", word: "Proposed", col: "blocked", line: "implement · 3f9c2a1", trail: "",
    reason, blockedBy, unlocks, verbs: [],
  });
  const filed = (ref, blockers) => blockers
    ? { ref, word: "Blocked", col: "blocked", line: `Waits on ${blockers}`, launch: "arm", then: { glyph: "queued", word: "Armed", line: `Armed · launches when ${blockers} merge`, verbs: ["disarm"], armed: true }, verbs: ["arm"] }
    : { ref, word: "Ready", col: "ready", line: "No blockers", launch: "now", then: { glyph: "running", word: "Building", spin: true, line: "Starting in a fresh worktree", col: "running", trail: "now", verbs: ["session", "kill"] }, verbs: ["launch"] };

  const spend = {
    id: "spend", project: "command-center", title: "Spend per window",
    sub: "command-center · plan awaiting approval · 6 proposed tickets", pct: 0,
    facts: "Planned 11m ago from docs/prds/spend-per-window.md · nothing launched",
    summary: [["attention", "Plan awaiting approval"], ["queued", "6 proposed"]],
    plan: {
      word: "Plan awaiting approval", hash: "plan 4c1e9a0",
      title: "Approve the plan before anything launches",
      text: "The planner turned the spec into 6 tickets in 3 waves. Nothing launches until you approve. A bad breakdown repeats in every later wave, so this is the cheapest place to fix it.",
      facts: [["Spec", "docs/prds/spend-per-window.md"], ["Planner", "to-plan · 8d02b17"], ["Factory", "implement · 3f9c2a1, for every ticket"], ["Plan", "4c1e9a0 · 6 tickets · 3 waves"]],
      check: ["done", "Passes the blocked_by closure check"],
      approve: { label: "Approve plan", queued: "Approve queued", toast: "Approve queued for plan 4c1e9a0. The loop files 6 tickets on its next tick." },
      revise: {
        label: "Revise…", title: "Revise the plan", body: "Your note goes to the planner with the spec. It writes a new plan, and this one is dropped.",
        placeholder: "What should the planner change? For example: split T3 so the weight capture lands before the factor fit.",
        send: "Send to the planner", toast: "Revise queued. The planner reruns with your note.",
      },
      replanning: { glyph: "running", word: "Replanning", text: "The planner is rewriting the plan with your note. The new plan shows here for approval." },
      approved: {
        sub: "command-center · 0 of 6 merged · Wave 1 of 3",
        facts: "Approved just now · 6 tickets in 3 waves · implement · 3f9c2a1 · nothing spent yet",
        summary: [["queued", "2 ready · 4 blocked"]],
        waves: [
          { name: "Wave 1", glyph: "queued", word: "Ready", line: "2 ready", note: "Wave 2 unlocks when #230 and #231 merge.", tickets: ["p1", "p2"] },
          { name: "Wave 2", glyph: "queued", word: "Blocked", line: "2 blocked", note: "Wave 3 unlocks when #232 and #233 merge.", tickets: ["p3", "p4"] },
          { name: "Wave 3", glyph: "queued", word: "Blocked", line: "2 blocked", note: "Last wave.", tickets: ["p5", "p6"] },
        ],
        recent: [["done", "Plan 4c1e9a0 approved", "now"], ["attention", "Plan proposed by to-plan", "11m ago"]],
        launch: {
          summary: "Launches 2 now, arms 4 for later", button: "Launch 2, arm 4",
          slots: { line: "5 of 6 slots in use", pct: 83, note: "1 launch fits now; the other waits for a slot." },
          preview: [["Now", "#230 and #231 start in fresh worktrees from origin/main"], ["When #230 and #231 merge", "#232 and #233 launch"], ["When #232 and #233 merge", "#234 and #235 launch"]],
          flight: [],
        },
        filed: {
          p1: filed("#230"), p2: filed("#231"), p3: filed("#232", "#230 and #231"), p4: filed("#233", "#231"),
          p5: filed("#234", "#232"), p6: filed("#235", "#232 and #233"),
        },
      },
    },
    waves: [
      { name: "Wave 1", glyph: "queued", word: "Proposed", line: "2 proposed", note: "Starts when you approve the plan.", tickets: ["p1", "p2"] },
      { name: "Wave 2", glyph: "queued", word: "Proposed", line: "2 proposed", note: "Waits on wave 1.", tickets: ["p3", "p4"] },
      { name: "Wave 3", glyph: "queued", word: "Proposed", line: "2 proposed", note: "Last wave.", tickets: ["p5", "p6"] },
    ],
    tickets: {
      p1: proposed("T1", "Store window readings from the statusline", [], ["p3"], "Proposed. ccx record-usage posts each statusline payload; the daemon dedupes readings on (at, window)."),
      p2: proposed("T2", "Fit the weight factor per interval", [], ["p3", "p4"], "Proposed. Weight each request at API rates and fit the factor from the intervals between readings."),
      p3: proposed("T3", "Freeze each run's weight at disposition", ["p1", "p2"], ["p5", "p6"], "Proposed. Capture a run's weight once, in the transaction that records its outcome."),
      p4: proposed("T4", "Show spend per ticket as a window share", ["p2"], ["p6"], "Proposed. A ticket's spend is every run it needed until its PR merged."),
      p5: proposed("T5", "Read Calibrating below the sample floor", ["p3"], [], "Proposed. Below the minimum number of samples every spend value reads Calibrating."),
      p6: proposed("T6", "Spend per merged ticket on Insights", ["p3", "p4"], [], "Proposed. Plot each merged ticket's share of the five-hour window."),
    },
    recent: [["attention", "Plan proposed by to-plan · 8d02b17", "11m ago"], ["done", "Spec imported from docs/prds/spend-per-window.md", "14m ago"]],
    launch: { empty: "Nothing launches until you approve the plan.", flight: [] },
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
    features: { talk, billing, composer, rail, testing, spend },
    list: [
      { id: "talk", project: "command-center", title: "Talk to a running agent", line: "3 of 7 merged · Wave 2 of 3", launchable: "2 to arm" },
      { id: "composer", project: "command-center", title: "Composer pickers", line: "1 of 4 merged · Wave 1 of 2", launchable: "" },
      { id: "rail", project: "command-center", title: "Factory hashes", line: "0 of 3 merged · Wave 1 of 3", launchable: "2 to arm" },
      { id: "spend", project: "command-center", title: "Spend per window", line: "Plan awaiting approval", launchable: "" },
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
    sessionToast: "Only #212 has a ticket page in this prototype.",
  };
})();
