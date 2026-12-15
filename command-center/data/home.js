(() => {
  window.VIEW = window.VIEW || {};
  window.VIEW.home = {
    title: "Home",
    sub: {
      all: "7 need you · 6 building across 3 projects",
      "command-center": "3 need you · 3 building",
      acme: "2 need you · 2 building",
      "job-scraper": "2 need you · 1 building",
    },
    counts: {
      needs: { all: "7", "command-center": "3", acme: "2", "job-scraper": "2" },
      next: { all: "4", "command-center": "2", acme: "1", "job-scraper": "1" },
    },
    needs: [
      {
        id: "s212", project: "command-center", glyph: "attention", word: "Parked", ref: "#212",
        title: "Queue follow-ups while a run is going",
        reason: "Parked with a question: combine two queued follow-ups into one prompt, or send them in order?",
        meta: ["Talk to a running agent", "implement · 3f9c2a1", "2m ago"],
        href: "session.html?state=needs",
        actions: [{ label: "Answer", act: "open", href: "session.html?state=needs" }, { label: "Open ticket", act: "open", href: "session.html?state=needs" }],
      },
      {
        id: "plan-spend", project: "command-center", glyph: "attention", word: "Plan awaiting approval", ref: "plan 4c1e9a0",
        title: "Spend per window",
        reason: "The planner split the spec into 6 tickets in 3 waves. Nothing launches until you approve the plan.",
        meta: ["docs/prds/spend-per-window.md", "to-plan · 8d02b17", "11m ago"],
        href: "feature.html?id=spend",
        actions: [{ label: "Review the plan", act: "open", href: "feature.html?id=spend" }],
      },
      {
        id: "acme-12", project: "acme", glyph: "attention", word: "Awaiting raise", ref: "acme/api#12",
        title: "Retry the metrics endpoint",
        reason: "Built. acme/api raises by hand, so review the local diff and raise the PR. 2 files, +31 −4.",
        meta: ["Billing", "acme/api", "14m ago"],
        actions: [{ label: "Review the diff", act: "toast", toast: "Opens the local diff for acme/api#12" }, { label: "Raise", act: "queue", verb: "Raise", queued: "Raise queued" }],
      },
      {
        id: "acme-1", project: "acme", glyph: "failed", word: "Parked", ref: "acme/web#1",
        title: "Wire the config loader",
        reason: "Parked after 2 fix rounds: the rebase onto main still conflicts in src/config/loader.ts.",
        meta: ["Billing", "acme-review · b71e04d", "9m ago"],
        actions: [{ label: "Re-run", act: "queue", verb: "Re-run", queued: "Re-run queued" }, { label: "Open ticket", act: "toast", toast: "Opens acme/web#1. Only #212 has a ticket page in this prototype." }],
      },
      {
        id: "s214", project: "command-center", glyph: "attention", word: "In review", ref: "#214",
        title: "Pick the default effort per repo",
        reason: "Every required check passed on PR #214. It waits for you to merge on GitHub.",
        meta: ["Composer pickers", "command-center", "6m ago"],
        actions: [{ label: "Open PR #214", act: "toast", toast: "Opens PR #214 on GitHub" }],
      },
      {
        id: "js-43", project: "job-scraper", glyph: "failed", word: "Parked", ref: "job-scraper#43",
        title: "Extract the transport recorder helper",
        reason: "Parked after 3 fix rounds: go test ./queue/... and lint still fail on PR #19.",
        meta: ["Testing abstractions", "implement · 3f9c2a1", "31m ago"],
        actions: [{ label: "Fix CI", act: "toast", toast: "Opens #43 with the Fix CI prompt ready to edit" }, { label: "Re-run", act: "queue", verb: "Re-run", queued: "Re-run queued" }],
      },
      {
        id: "js-42", project: "job-scraper", glyph: "attention", word: "In review", ref: "job-scraper#42",
        title: "Share the failing-store doubles",
        reason: "Every required check passed on PR #18. It waits for you to merge on GitHub.",
        meta: ["Testing abstractions", "olly/job-scraper", "48m ago"],
        actions: [{ label: "Open PR #18", act: "toast", toast: "Opens PR #18 on GitHub" }],
      },
    ],
    next: [
      { id: "s218", project: "command-center", ref: "#218", glyph: "queued", word: "Armed", title: "Model chip defaults from the ticket", detail: "Launches when #217 merges", actions: [{ label: "Disarm", act: "confirm", verb: "disarm" }] },
      { id: "s219", project: "command-center", ref: "#219", glyph: "queued", word: "Blocked", title: "Show the factory hash in the ticket header", detail: "Waits on #216", then: "Armed · launches when #216 merges", actions: [{ label: "Arm", act: "queue", verb: "Arm", queued: "Armed", stays: true }] },
      { id: "acme-13", project: "acme", ref: "acme/api#13", glyph: "queued", word: "Ready", title: "Add the invoice PDF export", detail: "No blockers", actions: [{ label: "Launch", act: "queue", verb: "Launch", queued: "Launch queued" }] },
      { id: "js-46", project: "job-scraper", ref: "job-scraper#46", glyph: "queued", word: "Ready", title: "Snapshot-test the digest email", detail: "No blockers", actions: [{ label: "Launch", act: "queue", verb: "Launch", queued: "Launch queued" }] },
    ],
    disarm: {
      title: "Disarm #218?",
      body: "disarm drops the launch armed to start when #217 merges. #218 goes back to Blocked and waits for you.",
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
      spend: { label: "Spent today", value: "41% of five-hour", sub: "4 merged · 10% per merge" },
    },
    features: [
      { project: "command-center", title: "Talk to a running agent", line: "3 of 7 merged · Wave 2 of 3", pct: 43, running: "1 building", href: "feature.html" },
      { project: "command-center", title: "Composer pickers", line: "1 of 4 merged · Wave 1 of 2", pct: 25, running: "1 building", href: "feature.html?id=composer" },
      { project: "command-center", title: "Factory hashes", line: "0 of 3 merged · Wave 1 of 3", pct: 0, running: "1 building", href: "feature.html?id=rail" },
      { project: "acme", title: "Billing", line: "1 of 7 merged · Wave 2 of 3", pct: 14, running: "2 building", href: "feature.html?id=billing" },
      { project: "job-scraper", title: "Testing abstractions", line: "0 of 5 merged · Wave 1 of 2", pct: 0, running: "1 building", href: "feature.html?id=testing" },
    ],
    merged: [
      { project: "command-center", ref: "#205", title: "Result card per run", meta: "PR #205 · 1h ago" },
      { project: "command-center", ref: "#201", title: "Run boundaries in the transcript view", meta: "PR #201 · 3h ago" },
      { project: "acme", ref: "acme/api#5", title: "Wire the export job", meta: "PR #1 · 5h ago" },
      { project: "command-center", ref: "#199", title: "Effort chip in the composer footer", meta: "PR #199 · yesterday" },
    ],
    empty: {
      needs: "Nothing needs you in this scope. Tickets show here when a factory parks one, a plan waits for approval, or a built ticket waits for you to raise it.",
      next: "Nothing is armed or ready to launch.",
    },
  };
})();
