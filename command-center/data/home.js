(() => {
  window.VIEW = window.VIEW || {};
  window.VIEW.home = {
    title: "Home",
    sub: {
      all: "6 need you · 6 running across 3 projects",
      "command-center": "2 need you · 3 running",
      acme: "2 need you · 2 running",
      "job-scraper": "2 need you · 1 running",
    },
    counts: {
      needs: { all: "6", "command-center": "2", acme: "2", "job-scraper": "2" },
      running: { all: "6", "command-center": "3", acme: "2", "job-scraper": "1" },
      next: { all: "4", "command-center": "2", acme: "1", "job-scraper": "1" },
    },
    needs: [
      {
        id: "s212", project: "command-center", glyph: "attention", word: "Needs you", ref: "#212",
        title: "Queue follow-ups while a run is going",
        reason: "Asks: combine two queued follow-ups into one prompt, or send them in order?",
        meta: ["Talk to a running agent", "command-center", "2m ago"],
        href: "session.html?state=needs",
        actions: [{ label: "Reply", act: "open", href: "session.html?state=needs" }, { label: "Review 6 files", act: "open", href: "session.html?state=needs&mode=review" }],
      },
      {
        id: "s214", project: "command-center", glyph: "attention", word: "Ready for review", ref: "#214",
        title: "Pick the default effort per repo",
        reason: "Every required check passed. 3 files changed, +48 −12.",
        meta: ["Composer pickers", "command-center", "6m ago"],
        actions: [{ label: "Review 3 files", act: "toast", toast: "Opens the review for #214" }, { label: "Open PR #214", act: "toast", toast: "Opens PR #214 on GitHub" }],
      },
      {
        id: "acme-1", project: "acme", glyph: "failed", word: "Failed", ref: "acme/web#1",
        title: "Wire the config loader",
        reason: "Conflicts with main. cc-1-wire-the-config-loader no longer merges cleanly.",
        meta: ["Billing", "acme/web", "9m ago"],
        actions: [{ label: "Rebase and resolve", act: "queue", verb: "Resolve", queued: "Resolve queued", moves: "Rebasing onto main" }, { label: "Open the log", act: "href", href: "logs.html" }],
      },
      {
        id: "acme-12", project: "acme", glyph: "attention", word: "Ready for review", ref: "acme/api#12",
        title: "Retry the metrics endpoint",
        reason: "Every required check passed. 2 files changed, +31 −4.",
        meta: ["Billing", "acme/api", "14m ago"],
        actions: [{ label: "Review 2 files", act: "toast", toast: "Opens the review for acme/api#12" }],
      },
      {
        id: "js-43", project: "job-scraper", glyph: "failed", word: "Failed", ref: "job-scraper#43",
        title: "Extract the transport recorder helper",
        reason: "2 checks failing: go test ./queue/... and lint.",
        meta: ["Testing abstractions", "olly/job-scraper", "31m ago"],
        actions: [{ label: "Fix CI", act: "toast", toast: "Opens #43 with the Fix CI prompt ready to edit" }, { label: "Re-run", act: "queue", verb: "Re-run", queued: "Re-run queued", moves: "Re-running from the last green commit" }],
      },
      {
        id: "js-42", project: "job-scraper", glyph: "attention", word: "Ready for review", ref: "job-scraper#42",
        title: "Share the failing-store doubles",
        reason: "Every required check passed. 4 files changed, +88 −61.",
        meta: ["Testing abstractions", "olly/job-scraper", "48m ago"],
        actions: [{ label: "Review 4 files", act: "toast", toast: "Opens the review for job-scraper#42" }],
      },
    ],
    running: [
      { id: "s215", project: "command-center", ref: "#215", title: "Stream tool lines to the session tail", meta: ["Talk to a running agent", "command-center"], tail: "Edit apps/web/src/routes/session/Transcript.tsx", elapsed: "12m", cost: "$0.41" },
      { id: "s216", project: "command-center", ref: "#216", title: "Persist a last-seen marker per session", meta: ["Rail unread", "command-center"], tail: "Ran go test ./apps/server/internal/store/...", elapsed: "4m", cost: "$0.09", unread: true },
      { id: "s217", project: "command-center", ref: "#217", title: "Drop the worktree picker", meta: ["Composer pickers", "command-center"], tail: "Read apps/web/src/routes/session/Composer.tsx", elapsed: "27m", cost: "$0.88" },
      { id: "acme-2", project: "acme", ref: "acme/web#2", title: "Wire the metrics endpoint", meta: ["Billing", "acme/web"], tail: "Edit src/metrics/endpoint.ts", elapsed: "1h 15m", cost: "$1.72" },
      { id: "acme-11", project: "acme", ref: "acme/api#11", title: "Add the config loader", meta: ["Billing", "acme/api"], tail: "Waiting on checks · 1 of 2 passed", elapsed: "Checks", cost: "$0.38", word: "Checking" },
      { id: "js-41", project: "job-scraper", ref: "job-scraper#41", title: "Adopt RunGolden across source adapters", meta: ["Testing abstractions", "olly/job-scraper"], tail: "Edit sources/greenhouse/adapter_test.go", elapsed: "6m", cost: "$0.32" },
    ],
    next: [
      { id: "s218", project: "command-center", ref: "#218", glyph: "queued", word: "Armed", title: "Model chip defaults from the session", detail: "Launches when #217 merges", actions: [{ label: "Disarm", act: "confirm", verb: "disarm" }] },
      { id: "s219", project: "command-center", ref: "#219", glyph: "queued", word: "Blocked", title: "Unread dot in rail rows", detail: "Waits on #216", actions: [{ label: "Arm", act: "queue", verb: "Arm", queued: "Armed", stays: true }] },
      { id: "acme-13", project: "acme", ref: "acme/api#13", glyph: "queued", word: "Ready", title: "Add the invoice PDF export", detail: "No blockers", actions: [{ label: "Launch", act: "queue", verb: "Launch", queued: "Launch queued", moves: "Starting" }] },
      { id: "js-46", project: "job-scraper", ref: "job-scraper#46", glyph: "queued", word: "Ready", title: "Snapshot-test the digest email", detail: "No blockers", actions: [{ label: "Launch", act: "queue", verb: "Launch", queued: "Launch queued", moves: "Starting" }] },
    ],
    disarm: {
      title: "Disarm #218?",
      body: "disarm drops the launch armed to start when #217 merges. #218 goes back to Ready and waits for you.",
      risk: ["armed launch", "#218 · waits on #217"],
      action: "Disarm",
    },
    usage: {
      title: "Usage",
      note: "Launching pauses when the five-hour limit is spent.",
      rows: [
        { label: "Five-hour", pct: 62, value: "62%", sub: "Resets in 1h 48m" },
        { label: "Weekly", pct: 38, value: "38%", sub: "Resets Monday 09:00" },
      ],
      spend: { label: "Spent today", value: "$11.84", sub: "4 merged · $2.96 per merge" },
    },
    features: [
      { project: "command-center", title: "Talk to a running agent", line: "3 of 7 merged · Wave 2 of 3", pct: 43, running: "1 running", href: "feature.html" },
      { project: "command-center", title: "Composer pickers", line: "1 of 4 merged · Wave 1 of 2", pct: 25, running: "1 running", href: "feature.html" },
      { project: "command-center", title: "Rail unread", line: "0 of 3 merged · Wave 1 of 3", pct: 0, running: "1 running", href: "feature.html" },
      { project: "acme", title: "Billing", line: "1 of 7 merged · Wave 2 of 3", pct: 14, running: "2 running", href: "feature.html" },
      { project: "job-scraper", title: "Testing abstractions", line: "0 of 5 merged · Wave 1 of 2", pct: 0, running: "1 running", href: "feature.html" },
    ],
    merged: [
      { project: "command-center", ref: "#205", title: "Result card per run", meta: "PR #205 · 1h ago" },
      { project: "command-center", ref: "#201", title: "Run boundaries in the transcript view", meta: "PR #201 · 3h ago" },
      { project: "acme", ref: "acme/api#5", title: "Wire the export job", meta: "PR #1 · 5h ago" },
      { project: "command-center", ref: "#199", title: "Effort chip in the composer footer", meta: "PR #199 · yesterday" },
    ],
    empty: {
      needs: "Nothing needs you in this scope. Agents ask here when they need a decision, a review or a fix.",
      running: "No agents are running in this scope.",
      next: "Nothing is armed or ready to launch.",
    },
  };
})();
