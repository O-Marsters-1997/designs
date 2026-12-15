(() => {
  window.SHELL = {
    defaultScope: "command-center",
    scopes: [
      { id: "all", name: "All projects", key: "⌘0", running: "6 building" },
      { id: "command-center", name: "command-center", key: "⌘1", running: "3 building" },
      { id: "acme", name: "acme", key: "⌘2", running: "2 building" },
      { id: "job-scraper", name: "job-scraper", key: "⌘3", running: "1 building" },
    ],

    nav: [
      { id: "home", label: "Home", href: "home.html", icon: "home", key: "G H", badge: { all: "7", "command-center": "3", acme: "2", "job-scraper": "2" } },
      { id: "queue", label: "Queue", href: "queue.html", icon: "board", key: "G Q", badge: { all: "4 queued", "command-center": "2 queued", acme: "1 queued", "job-scraper": "1 queued" } },
      { id: "tickets", label: "Tickets", href: "tickets.html", icon: "ticket", key: "G T", badge: { all: "28", "command-center": "16", acme: "7", "job-scraper": "5" } },
      { id: "factories", label: "Factories", href: "factories.html", icon: "factory", key: "G F", badge: { all: "3", "command-center": "2", acme: "1", "job-scraper": "1" } },
      { id: "insights", label: "Insights", href: "insights.html", icon: "chart", key: "G I" },
      { id: "projects", label: "Projects", href: "projects.html", icon: "repo", key: "G P", warn: "1 refused" },
    ],

    foot: [
      { id: "activity", label: "Activity", href: "activity.html", icon: "activity", key: "G A", aside: "2 in progress" },
      { id: "settings", label: "Settings", href: "settings.html", icon: "settings", key: "⌘ ," },
    ],

    limits: [
      { label: "Five-hour", pct: 62, value: "62%", reset: "Resets in 1h 48m" },
      { label: "Weekly", pct: 38, value: "38%", reset: "Resets Monday 09:00" },
    ],

    rail: {
      doneCount: { all: 14, "command-center": 9, acme: 3, "job-scraper": 2 },
      groups: [
        { key: "needs", word: "Needs you", glyph: "attention",
          rows: [
            { id: "s214", project: "command-center", title: "Pick the default effort per repo", feature: "Composer pickers", trail: { text: "6m" } },
            { id: "acme-12", project: "acme", title: "Retry the metrics endpoint", feature: "Billing", trail: { text: "Raise" } },
            { id: "acme-1", project: "acme", glyph: "failed", title: "Wire the config loader", feature: "Billing", trail: { text: "9m" } },
            { id: "js-43", project: "job-scraper", glyph: "failed", title: "Extract the transport recorder", feature: "Testing abstractions", trail: { text: "31m" } },
            { id: "js-42", project: "job-scraper", title: "Share the failing-store doubles", feature: "Testing abstractions", trail: { text: "48m" } },
          ] },
        { key: "running", word: "Building", glyph: "running",
          rows: [
            { id: "s215", project: "command-center", title: "Stream tool lines to the ticket tail", feature: "Talk to a running agent", trail: { text: "12m" } },
            { id: "s216", project: "command-center", title: "Store the factory hash on each launch", feature: "Factory hashes", trail: { text: "4m" } },
            { id: "s217", project: "command-center", title: "Drop the worktree picker", feature: "Composer pickers", trail: { text: "27m" } },
            { id: "acme-2", project: "acme", title: "Wire the metrics endpoint", feature: "Billing", trail: { text: "1h 15m" } },
            { id: "acme-11", project: "acme", title: "Add the config loader", feature: "Billing", trail: { text: "Checks" } },
            { id: "js-41", project: "job-scraper", title: "Adopt RunGolden across adapters", feature: "Testing abstractions", trail: { text: "6m" } },
          ] },
        { key: "queued", word: "Queued", glyph: "queued",
          rows: [
            { id: "s218", project: "command-center", title: "Model chip defaults from the ticket", feature: "Composer pickers", trail: { text: "Armed" } },
            { id: "s219", project: "command-center", title: "Show the factory hash in the ticket header", feature: "Factory hashes", trail: { text: "Blocked" } },
            { id: "acme-13", project: "acme", title: "Add the invoice PDF export", feature: "Billing", trail: { text: "Ready" } },
            { id: "js-46", project: "job-scraper", title: "Snapshot-test the digest email", feature: "Testing abstractions", trail: { text: "Ready" } },
          ] },
        { key: "done", word: "Settled", glyph: "done", collapsed: true,
          rows: [
            { id: "s205", project: "command-center", title: "Result card per run", feature: "Talk to a running agent", trail: { text: "#205" } },
            { id: "s201", project: "command-center", title: "Run boundaries in the transcript", feature: "Talk to a running agent", trail: { text: "#201" } },
            { id: "s199", project: "command-center", title: "Effort chip in the composer footer", feature: "Composer pickers", trail: { text: "#199" } },
            { id: "acme-5", project: "acme", title: "Wire the export job", feature: "Billing", trail: { text: "#1" } },
          ] },
      ],
      current: {
        id: "s212", project: "command-center", title: "Queue follow-ups while a run is going", feature: "Talk to a running agent", href: "session.html",
        trail: { needs: { text: "2m" }, running: { text: "18m" }, failed: { text: "5m" }, done: { text: "#212" } },
      },
    },

    keymap: [
      { title: "Anywhere", rows: [
        ["⌘K", "Search tickets, refs, repos and features"],
        ["⌘0 – ⌘3", "Scope to all projects or project 1–3"],
        ["J / K", "Move through the rail"],
        ["G H · G Q · G T", "Home · Queue · Tickets"],
        ["G F · G I · G P · G A", "Factories · Insights · Projects · Activity"],
        ["C", "Launch a feature"],
        ["[", "Collapse or expand the rail"],
        ["?", "Show this sheet"],
        ["Esc", "Close the sheet, menu or panel"],
      ] },
      { title: "On a ticket", rows: [
        ["Enter", "Focus the composer"],
        ["D", "Review the local diff"],
        ["R", "Re-run"],
        ["I", "Fix the failure: edit the prompt and send it"],
        ["O", "Open the PR"],
        ["F", "Open the feature graph"],
        ["E", "Settle a merged ticket (removes its worktree)"],
        ["\\", "Show or hide the details panel"],
      ] },
      { title: "In the review", rows: [
        ["J / K", "Next / previous line"],
        ["N / P", "Next / previous change"],
        ["] / [", "Next / previous file"],
        ["V", "Mark the file viewed"],
        ["Shift V", "Mark viewed and go to the next unviewed file"],
        ["O", "Collapse or expand the file"],
        ["C", "Comment on the focused line"],
        ["Shift L", "Pending comments"],
        ["/", "Filter files"],
        ["Esc", "Back to the transcript"],
      ] },
    ],

    palette: [
      { kind: "Ticket", glyph: "attention", title: "Queue follow-ups while a run is going", meta: "#212 · Talk to a running agent", href: "session.html?state=needs" },
      { kind: "Ticket", glyph: "attention", title: "Pick the default effort per repo", meta: "#214 · Composer pickers" },
      { kind: "Ticket", glyph: "failed", title: "Wire the config loader", meta: "acme/web#1 · Billing" },
      { kind: "Ticket", glyph: "running", title: "Stream tool lines to the ticket tail", meta: "#215 · Talk to a running agent" },
      { kind: "Ticket", glyph: "running", title: "Store the factory hash on each launch", meta: "#216 · Factory hashes" },
      { kind: "Ticket", glyph: "running", title: "Drop the worktree picker", meta: "#217 · Composer pickers" },
      { kind: "Ticket", glyph: "queued", title: "Model chip defaults from the ticket", meta: "#218 · Composer pickers" },
      { kind: "Feature", glyph: "", title: "Talk to a running agent", meta: "3 of 7 merged", href: "feature.html" },
      { kind: "Feature", glyph: "", title: "Composer pickers", meta: "1 of 4 merged", href: "feature.html?id=composer" },
      { kind: "Feature", glyph: "", title: "Billing", meta: "acme · 1 of 7 merged", href: "feature.html?id=billing" },
      { kind: "Feature", glyph: "", title: "Spend per window", meta: "Plan awaiting approval", href: "feature.html?id=spend" },
      { kind: "Factory", glyph: "", title: "implement", meta: "3f9c2a1 · command-center", href: "factories.html" },
      { kind: "Factory", glyph: "", title: "acme-review", meta: "b71e04d · acme", href: "factories.html?f=acme-review" },
      { kind: "Repo", glyph: "", title: "command-center", meta: "13 tickets", href: "projects.html" },
      { kind: "Repo", glyph: "", title: "acme/web", meta: "8 tickets", href: "projects.html" },
      { kind: "Page", glyph: "", title: "Home", meta: "G H", href: "home.html" },
      { kind: "Page", glyph: "", title: "Queue", meta: "G Q", href: "queue.html" },
      { kind: "Page", glyph: "", title: "Tickets", meta: "G T", href: "tickets.html" },
      { kind: "Page", glyph: "", title: "Factories", meta: "G F", href: "factories.html" },
      { kind: "Page", glyph: "", title: "Insights", meta: "G I", href: "insights.html" },
      { kind: "Page", glyph: "", title: "Projects", meta: "G P", href: "projects.html" },
      { kind: "Page", glyph: "", title: "Activity", meta: "G A", href: "activity.html" },
    ],
  };
})();
