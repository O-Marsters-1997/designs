(() => {
  window.VIEW = window.VIEW || {};
  const WT = "~/.command-centre/worktrees/";
  const CHECK_NAMES = ["Clone", "Squash-only merges", "Default branch is main", "Settings file"];
  const checks = (...rows) => rows.map(([glyph, word, detail], i) => ({ label: CHECK_NAMES[i], glyph, word, detail }));
  const passed = (settings = ["done", "Passed", ".command-centre.toml on main"]) => checks(["done", "Passed", "Cloned 12 Nov"], ["done", "Passed", "Merge commits and rebase merges are off"], ["done", "Passed", "origin/main"], settings);
  const STANDARD_PROTECTED = [
    { path: ".github/workflows/**", rule: "CI: a human approves any workflow change" },
    { path: ".command-centre.toml", rule: "Settings: agents never edit their own limits" },
  ];
  const settings = (o) => [
    { label: "Base branch", value: "origin/main" },
    { label: "Parallel agents", value: o.parallel || "3" },
    { label: "Default model", value: "Opus 5.5" },
    { label: "Default effort", value: o.effort || "High" },
    { label: "Required checks", value: o.checks },
    { label: "Worktrees", value: "Removed 1 day after merge" },
  ];
  const tk = (glyph, word, ref, title, reason, age, extra = {}) => ({ glyph, word, ref, title, reason, age, ...extra });

  const repos = {
    "olly/command-center": {
      name: "olly/command-center", project: "command-center", state: "tracked", glyph: "done", word: "Tracked",
      status: "Checks passed · base origin/main", counts: "16 tickets · 10 open · 3 running", wtCount: "5 worktrees", sync: "Synced 1m ago",
      kpis: [
        { label: "Open tickets", value: "10", sub: "2 need you" },
        { label: "Running", value: "3", sub: "of 3 parallel slots" },
        { label: "Worktrees", value: "5", sub: "1.8 GB on disk" },
        { label: "Last sync", value: "1m", sub: "Every 30s while agents run" },
      ],
      checks: passed(),
      tickets: [
        tk("attention", "Needs you", "#212", "Queue follow-ups while a run is going", "Asks a question", "2m", { href: "session.html?state=needs" }),
        tk("attention", "Ready for review", "#214", "Pick the default effort per repo", "Every required check passed", "6m", { pr: "#214" }),
        tk("running", "Running", "#215", "Stream tool lines to the session tail", "Editing Transcript.tsx", "12m", { spin: true }),
        tk("running", "Running", "#216", "Persist a last-seen marker per session", "Running go test", "4m", { spin: true }),
        tk("running", "Running", "#217", "Drop the worktree picker", "Reading Composer.tsx", "27m", { spin: true }),
        tk("queued", "Armed", "#218", "Model chip defaults from the session", "Launches when #217 merges", "1h"),
      ],
      moreTickets: "10 more in Tickets",
      worktrees: [
        { path: `${WT}cc-212-queue-follow-ups`, branch: "cc-212-queue-follow-ups", ref: "#212", glyph: "attention", word: "Needs you", size: "412 MB" },
        { path: `${WT}cc-215-stream-tool-lines`, branch: "cc-215-stream-tool-lines", ref: "#215", glyph: "running", word: "Running", size: "388 MB" },
        { path: `${WT}cc-216-persist-last-seen`, branch: "cc-216-persist-last-seen", ref: "#216", glyph: "running", word: "Running", size: "301 MB" },
        { path: `${WT}cc-217-drop-worktree-picker`, branch: "cc-217-drop-worktree-picker", ref: "#217", glyph: "running", word: "Running", size: "356 MB" },
        { path: `${WT}cc-205-result-card`, branch: "cc-205-result-card", ref: "#205", glyph: "done", word: "Merged", size: "362 MB", removable: true },
      ],
      protected: [{ path: "apps/server/internal/db/migrations/**", rule: "Migrations: a human reviews every new migration before merge" }, ...STANDARD_PROTECTED],
      settingsSource: ".command-centre.toml on main",
      settings: settings({ checks: "build, test, lint" }),
      offers: [
        { feature: "Talk to a running agent", href: "feature.html?id=talk", state: "Imported", tickets: "7 tickets" },
        { feature: "Composer pickers", href: "feature.html?id=pickers", state: "Imported", tickets: "4 tickets" },
        { feature: "Rail unread", href: "feature.html?id=unread", state: "Imported", tickets: "3 tickets" },
      ],
    },
    "olly/cc-agents": {
      name: "olly/cc-agents", project: "command-center", state: "syncing", glyph: "running", word: "Syncing",
      status: "Cloning, then checking", counts: "No tickets yet", wtCount: "", sync: "Started 40s ago",
      banner: { tone: "running", title: "Checking the repo on GitHub, then cloning it.", body: "Agents can launch here once all four checks pass. This takes about a minute." },
      kpis: [
        { label: "Open tickets", value: "0", sub: "Imports after the checks" },
        { label: "Running", value: "0", sub: "" },
        { label: "Worktrees", value: "0", sub: "" },
        { label: "Last sync", value: "40s", sub: "Clone in progress" },
      ],
      checks: checks(["running", "Running", "Cloning 38 MB of 120 MB"], ["queued", "Waiting", "After the clone"], ["queued", "Waiting", "After the clone"], ["queued", "Waiting", "After the clone"]),
      tickets: [], worktrees: [], protected: STANDARD_PROTECTED,
      settingsSource: "Read after the clone", settings: [],
      offers: [],
      emptyTickets: "No tickets until the checks pass. Features labelled in this repo show here to import.",
    },
    "acme/web": {
      name: "acme/web", project: "acme", state: "tracked", glyph: "done", word: "Tracked",
      status: "Checks passed · defaults in use", counts: "3 tickets · 3 open · 1 running", wtCount: "2 worktrees", sync: "Synced 2m ago",
      note: "No .command-centre.toml on main, so defaults are in use. Add one to set required checks and protected paths.",
      kpis: [
        { label: "Open tickets", value: "3", sub: "1 needs you" },
        { label: "Running", value: "1", sub: "of 2 parallel slots" },
        { label: "Worktrees", value: "2", sub: "640 MB on disk" },
        { label: "Last sync", value: "2m", sub: "Every 30s while agents run" },
      ],
      checks: passed(["done", "Defaults", "No settings file, defaults in use"]),
      tickets: [
        tk("failed", "Failed", "acme/web#1", "Wire the config loader", "Conflicts with main", "9m", { pr: "#4" }),
        tk("running", "Running", "acme/web#2", "Wire the metrics endpoint", "Writing the handler test", "1h 15m", { spin: true }),
        tk("queued", "Blocked", "acme/web#3", "Document the audit log", "Blocked by #1, #2", "40m"),
      ],
      worktrees: [
        { path: `${WT}cc-1-wire-the-config-loader`, branch: "cc-1-wire-the-config-loader", ref: "acme/web#1", glyph: "failed", word: "Failed", size: "290 MB" },
        { path: `${WT}cc-2-wire-metrics`, branch: "cc-2-wire-metrics", ref: "acme/web#2", glyph: "running", word: "Running", size: "350 MB" },
      ],
      protected: STANDARD_PROTECTED,
      settingsSource: "Defaults (no .command-centre.toml on main)",
      settings: settings({ parallel: "2", checks: "Every check on the PR" }),
      offers: [
        { feature: "Billing", href: "feature.html?id=billing", state: "Imported", tickets: "7 tickets", also: "Also labelled in acme/api" },
        { feature: "Observability", href: "", state: "Available", tickets: "3 tickets", importAs: "Import 3 tickets", ready: "Launch 2 ready" },
      ],
    },
    "acme/api": {
      name: "acme/api", project: "acme", state: "tracked", glyph: "done", word: "Tracked",
      status: "Checks passed · base origin/main", counts: "4 tickets · 3 open · 1 checking", wtCount: "3 worktrees", sync: "Synced 2m ago",
      kpis: [
        { label: "Open tickets", value: "3", sub: "1 needs you" },
        { label: "Running", value: "1", sub: "Checking PR #2" },
        { label: "Worktrees", value: "3", sub: "710 MB on disk" },
        { label: "Last sync", value: "2m", sub: "Every 30s while agents run" },
      ],
      checks: passed(),
      tickets: [
        tk("attention", "Ready for review", "acme/api#12", "Retry the metrics endpoint", "Every required check passed", "14m", { pr: "#3" }),
        tk("running", "Checking", "acme/api#11", "Add the config loader", "1 of 2 checks passed", "3m", { pr: "#2" }),
        tk("queued", "Ready", "acme/api#13", "Add the invoice PDF export", "No blockers", "2h"),
        tk("done", "Merged", "acme/api#5", "Wire the export job", "Merged into main", "3h", { pr: "#1" }),
      ],
      worktrees: [
        { path: `${WT}cc-12-retry-metrics`, branch: "cc-12-retry-metrics", ref: "acme/api#12", glyph: "attention", word: "Ready for review", size: "240 MB" },
        { path: `${WT}cc-11-config-loader`, branch: "cc-11-config-loader", ref: "acme/api#11", glyph: "running", word: "Checking", size: "230 MB" },
        { path: `${WT}cc-5-wire-export-job`, branch: "cc-5-wire-export-job", ref: "acme/api#5", glyph: "done", word: "Merged", size: "240 MB", removable: true },
      ],
      protected: [{ path: "db/migrations/**", rule: "Migrations: a human reviews every new migration before merge" }, { path: "internal/billing/ledger.go", rule: "Money: a human approves every ledger change" }, ...STANDARD_PROTECTED],
      settingsSource: ".command-centre.toml on main",
      settings: settings({ parallel: "2", checks: "build" }),
      offers: [{ feature: "Billing", href: "feature.html?id=billing", state: "Imported", tickets: "7 tickets", also: "Also labelled in acme/web" }],
    },
    "acme/legacy-admin": {
      name: "acme/legacy-admin", project: "acme", state: "refused", glyph: "failed", word: "Refused",
      status: "Allows merge commits · squash-only check failed", counts: "No tickets", wtCount: "", sync: "Checked 3h ago",
      banner: {
        tone: "failed", title: "Refused: acme/legacy-admin allows merge commits.",
        body: "Agents only land work as squash merges, so the loop won't launch here. Turn off merge commits and rebase merging in the repo's GitHub settings, then check again.",
      },
      kpis: [
        { label: "Open tickets", value: "0", sub: "Not imported while refused" },
        { label: "Running", value: "0", sub: "" },
        { label: "Worktrees", value: "0", sub: "" },
        { label: "Last check", value: "3h", sub: "Failed at squash-only merges" },
      ],
      checks: checks(["done", "Passed", "Cloned 3h ago"], ["failed", "Failed", "Merge commits are allowed"], ["queued", "Skipped", "Runs after squash-only merges pass"], ["queued", "Skipped", "Runs after squash-only merges pass"]),
      tickets: [], worktrees: [], protected: [],
      settingsSource: "Not read while refused", settings: [],
      offers: [{ feature: "Admin cleanup", href: "", state: "Waiting", tickets: "4 tickets", note: "Imports once the repo passes its checks" }],
      emptyTickets: "No tickets while the repo is refused. Fix the setting on GitHub, then check again.",
      recheck: { glyph: "failed", word: "Refused", toast: "acme/legacy-admin is still refused: it allows merge commits." },
    },
    "olly/job-scraper": {
      name: "olly/job-scraper", project: "job-scraper", state: "tracked", glyph: "done", word: "Tracked",
      status: "Checks passed · base origin/main", counts: "5 tickets · 5 open · 1 running", wtCount: "3 worktrees", sync: "Synced 30s ago",
      kpis: [
        { label: "Open tickets", value: "5", sub: "2 need you" },
        { label: "Running", value: "1", sub: "of 3 parallel slots" },
        { label: "Worktrees", value: "3", sub: "520 MB on disk" },
        { label: "Last sync", value: "30s", sub: "Every 30s while agents run" },
      ],
      checks: passed(),
      tickets: [
        tk("failed", "Failed", "#43", "Extract the transport recorder helper", "2 checks failing", "31m", { pr: "#19" }),
        tk("attention", "Ready for review", "#42", "Share the failing-store doubles", "Every required check passed", "48m", { pr: "#18" }),
        tk("running", "Running", "#41", "Adopt RunGolden across source adapters", "smartrecruiters next", "6m", { spin: true }),
        tk("queued", "Ready", "#46", "Snapshot-test the digest email", "No blockers", "50m"),
        tk("queued", "Blocked", "#44", "Fold handler tests into handlerstest", "Blocked by #42", "48m"),
      ],
      worktrees: [
        { path: `${WT}js-43-transport-recorder`, branch: "js-43-transport-recorder", ref: "#43", glyph: "failed", word: "Failed", size: "180 MB" },
        { path: `${WT}js-42-failing-store-doubles`, branch: "js-42-failing-store-doubles", ref: "#42", glyph: "attention", word: "Ready for review", size: "170 MB" },
        { path: `${WT}js-41-adopt-rungolden`, branch: "js-41-adopt-rungolden", ref: "#41", glyph: "running", word: "Running", size: "170 MB" },
      ],
      protected: [{ path: "testdata/golden/**", rule: "Goldens: a human approves every regenerated golden file" }, ...STANDARD_PROTECTED],
      settingsSource: ".command-centre.toml on main",
      settings: settings({ checks: "go test ./..., lint" }),
      offers: [{ feature: "Testing abstractions", href: "feature.html?id=testing", state: "Imported", tickets: "5 tickets" }],
    },
    "olly/notes-api": {
      name: "olly/notes-api", project: "", state: "tracked", glyph: "done", word: "Tracked",
      status: "Checks passed · in no project", counts: "No tickets imported", wtCount: "", sync: "Synced 1h ago",
      kpis: [
        { label: "Open tickets", value: "0", sub: "1 feature to import" },
        { label: "Running", value: "0", sub: "" },
        { label: "Worktrees", value: "0", sub: "" },
        { label: "Last sync", value: "1h", sub: "Idle: nothing running" },
      ],
      checks: passed(),
      tickets: [], worktrees: [], protected: STANDARD_PROTECTED,
      settingsSource: ".command-centre.toml on main",
      settings: settings({ parallel: "1", effort: "Medium", checks: "test" }),
      offers: [{ feature: "sync", href: "", state: "Available", tickets: "3 tickets", importAs: "Import 3 tickets", ready: "Launch 1 ready" }],
      emptyTickets: "No tickets imported yet. Import the sync feature to launch it here.",
    },
  };
  Object.values(repos).forEach((r) => { r.href = `projects.html?repo=${encodeURIComponent(r.name)}`; });

  const removeRisk = (r) => ["Stops syncing", `${r.counts}${r.wtCount ? ` · ${r.wtCount}` : ""}`];

  window.VIEW.projects = {
    title: "Projects",
    sub: {
      all: "3 projects · 7 repos · 1 refused · 1 syncing",
      "command-center": "2 repos · 1 syncing",
      acme: "3 repos · 1 refused",
      "job-scraper": "1 repo",
    },
    purpose: "Agents only launch in repos that pass four checks: clone, squash-only merges, a main default branch and a valid settings file.",
    importError: {
      project: "acme", title: "Import of search-v2 refused 14m ago.",
      body: "#31 is blocked by acme/search#4, and acme/search isn't tracked.", action: "Track acme/search", repo: "acme/search",
    },
    projects: [
      { id: "command-center", name: "command-center", short: "2 repos", line: "2 repos · 16 tickets · 3 running", features: "Talk to a running agent, Composer pickers, Rail unread, Usage meters", repos: ["olly/command-center", "olly/cc-agents"] },
      { id: "acme", name: "acme", short: "3 repos", line: "3 repos · 7 tickets · 2 running", features: "Billing", repos: ["acme/web", "acme/api", "acme/legacy-admin"] },
      { id: "job-scraper", name: "job-scraper", short: "1 repo", line: "1 repo · 5 tickets · 1 running", features: "Testing abstractions", repos: ["olly/job-scraper"] },
    ],
    loose: { name: "No project", line: "1 repo · shows under All projects only", repos: ["olly/notes-api"] },
    repos,
    removeRisk: Object.fromEntries(Object.values(repos).map((r) => [r.name, removeRisk(r)])),
    search: {
      placeholder: "Track a repo: search owner/name",
      note: "Search runs as this machine's gh identity.",
      results: [
        { name: "acme/web", glyph: "done", word: "Tracked" },
        { name: "acme/api", glyph: "done", word: "Tracked" },
        { name: "acme/legacy-admin", glyph: "failed", word: "Refused" },
        { name: "acme/search", project: "acme" },
        { name: "acme/infra", project: "acme" },
        { name: "olly/command-center", glyph: "done", word: "Tracked" },
        { name: "olly/cc-agents", glyph: "running", word: "Syncing" },
        { name: "olly/job-scraper", glyph: "done", word: "Tracked" },
        { name: "olly/notes-api", glyph: "done", word: "Tracked" },
        { name: "olly/dotfiles", project: "" },
        { name: "olly/portfolio", project: "" },
      ],
      tracked: (name, project) => ({
        name, project, state: "syncing", glyph: "running", word: "Syncing", status: "Cloning, then checking", counts: "No tickets yet", wtCount: "", sync: "Started just now",
        href: `projects.html?repo=${encodeURIComponent(name)}`,
      }),
    },
    deleteBlocked: (p) => `${p.name} still has features (${p.features}), so it can't be deleted. Finish or move them first.`,
  };
})();
