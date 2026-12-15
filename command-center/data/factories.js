(() => {
  window.VIEW = window.VIEW || {};

  const agent = (name, model, tools, prompt, o = {}) => ({ name, kind: "agent", kindLabel: "Agent", model, tools, prompt, handoff: "Writes a handoff", session: "Fresh context", ...o });
  const command = (name, cmd, o = {}) => ({ name, kind: "command", kindLabel: "Command", cmd, ...o });
  const kpi = (label, value, sub) => ({ label, value, sub });
  const step = (name, spend, width, dur, prev, prevWidth) => ({ name, spend, width, dur, prev, prevWidth });

  const implement = {
    id: "implement", name: "implement", hash: "3f9c2a1", projects: ["command-center", "job-scraper"],
    line: "5 steps · built 2 days ago · 14 tickets launched under it",
    steps: [
      agent("plan", "Opus 5.5", "Read, Grep, Glob", "factories/implement/plan.md"),
      agent("implement", "Sonnet 5.5", "Read, Edit, Write, Bash", "factories/implement/implement.md", { note: "Takes owner messages" }),
      command("verify", "just verify", { note: "Runs after implement and after each fix" }),
      agent("fix", "Sonnet 5.5", "Read, Edit, Bash", "factories/implement/fix.md", { handoff: "No handoff", session: "Resumes implement's session", note: "Runs when verify fails" }),
      agent("review", "Opus 5.5", "Read, Grep", "factories/implement/review.md", { note: "Its handoff becomes the PR body" }),
    ],
    rules: [["On failure", "fix"], ["Fix rounds", "At most 2"], ["Parks when", "2 fix rounds fail, or a step asks a question"], ["Owner messages", "implement, resuming its session"]],
    bindings: [
      { level: "Project", target: "command-center", note: "Every repo in the project" },
      { level: "Repo", target: "olly/job-scraper", note: "Set in .command-centre.toml" },
    ],
    versions: [
      { hash: "3f9c2a1", built: "2 days ago", tickets: "14 tickets", current: true, change: "review reads the diff, not the transcript" },
      { hash: "a83d6e0", built: "9 days ago", tickets: "22 tickets", change: "fix resumes implement's session" },
      { hash: "51b0c4f", built: "3 weeks ago", tickets: "9 tickets", change: "First version" },
    ],
    perf: {
      kpis: [
        kpi("Spend per merged ticket", "7.4%", "of a five-hour window"),
        kpi("Launch to merge", "1h 52m", "median over 11 merged"),
        kpi("Fix rounds", "0.8", "per ticket"),
        kpi("Park rate", "14%", "2 of 14 parked"),
      ],
      steps: [step("plan", "1.2%", 16, "6m"), step("implement", "3.6%", 49, "31m"), step("verify", "0%", 0, "2m"), step("fix", "1.3%", 18, "9m"), step("review", "1.3%", 17, "5m")],
      stepsNote: "Share of a five-hour window per merged ticket, by step. implement costs most.",
    },
    compare: {
      a83d6e0: {
        title: "3f9c2a1 against a83d6e0",
        note: "11 merged tickets under 3f9c2a1, 19 under a83d6e0.",
        heads: ["Metric", "a83d6e0", "3f9c2a1", "Change"],
        rows: [
          { label: "Spend per merged ticket", was: "9.1%", now: "7.4%", delta: "−1.7 points", better: true },
          { label: "Launch to merge", was: "2h 20m", now: "1h 52m", delta: "−28m", better: true },
          { label: "Fix rounds per ticket", was: "1.1", now: "0.8", delta: "−0.3", better: true },
          { label: "Park rate", was: "9%", now: "14%", delta: "+5 points", better: false },
        ],
        steps: [step("plan", "1.2%", 16, "6m", "1.2%", 16), step("implement", "3.6%", 49, "31m", "3.7%", 50), step("verify", "0%", 0, "2m", "0%", 0), step("fix", "1.3%", 18, "9m", "1.6%", 22), step("review", "1.3%", 17, "5m", "2.6%", 35)],
        stepsNote: "review got cheaper: it now reads the diff instead of the transcript.",
        legend: ["a83d6e0", "3f9c2a1"],
      },
      "51b0c4f": {
        title: "3f9c2a1 against 51b0c4f",
        note: "11 merged tickets under 3f9c2a1, 8 under 51b0c4f.",
        heads: ["Metric", "51b0c4f", "3f9c2a1", "Change"],
        rows: [
          { label: "Spend per merged ticket", was: "12.6%", now: "7.4%", delta: "−5.2 points", better: true },
          { label: "Launch to merge", was: "3h 05m", now: "1h 52m", delta: "−1h 13m", better: true },
          { label: "Fix rounds per ticket", was: "1.9", now: "0.8", delta: "−1.1", better: true },
          { label: "Park rate", was: "22%", now: "14%", delta: "−8 points", better: true },
        ],
        steps: [step("plan", "1.2%", 16, "6m", "1.4%", 19), step("implement", "3.6%", 49, "31m", "4.1%", 56), step("verify", "0%", 0, "2m", "0%", 0), step("fix", "1.3%", 18, "9m", "4.4%", 60), step("review", "1.3%", 17, "5m", "2.7%", 37)],
        stepsNote: "Most of the saving is in fix: resuming implement's session stopped it re-reading the ticket.",
        legend: ["51b0c4f", "3f9c2a1"],
      },
    },
  };

  const acme = {
    id: "acme-review", name: "acme-review", hash: "b71e04d", projects: ["acme"],
    line: "6 steps · built 5 days ago · 7 tickets launched under it",
    steps: [
      agent("plan", "Opus 5.5", "Read, Grep, Glob", "factories/acme-review/plan.md"),
      agent("implement", "Sonnet 5.5", "Read, Edit, Write, Bash", "factories/acme-review/implement.md", { note: "Takes owner messages" }),
      command("verify", "npm test && npm run lint", { note: "Runs after implement and after each fix" }),
      agent("fix", "Sonnet 5.5", "Read, Edit, Bash", "factories/acme-review/fix.md", { handoff: "No handoff", session: "Resumes implement's session", note: "Runs when verify fails" }),
      agent("security", "Opus 5.5", "Read, Grep", "factories/acme-review/security.md", { note: "Parks on a finding" }),
      agent("review", "Opus 5.5", "Read, Grep", "factories/acme-review/review.md", { note: "Its handoff becomes the PR body" }),
    ],
    rules: [["On failure", "fix"], ["Fix rounds", "At most 2"], ["Parks when", "2 fix rounds fail, security finds something, or a step asks a question"], ["Owner messages", "implement, resuming its session"]],
    bindings: [{ level: "Project", target: "acme", note: "acme/web and acme/api; both raise by hand" }],
    versions: [
      { hash: "b71e04d", built: "5 days ago", tickets: "7 tickets", current: true, change: "Adds the security step" },
      { hash: "e2a9c13", built: "3 weeks ago", tickets: "12 tickets", change: "First version" },
    ],
    perf: {
      kpis: [
        kpi("Spend per merged ticket", "Calibrating", "1 merged so far"),
        kpi("Launch to merge", "4h 10m", "1 merged"),
        kpi("Fix rounds", "1.4", "per ticket"),
        kpi("Park rate", "29%", "2 of 7 parked"),
      ],
      steps: [step("plan", "1.0%", 12, "7m"), step("implement", "3.9%", 48, "38m"), step("verify", "0%", 0, "4m"), step("fix", "2.2%", 27, "14m"), step("security", "0.6%", 7, "3m"), step("review", "0.5%", 6, "4m")],
      stepsNote: "Share of a five-hour window per ticket, by step. Too few merged tickets for a per-merge figure.",
    },
    compare: {
      e2a9c13: {
        title: "b71e04d against e2a9c13",
        note: "1 merged ticket under b71e04d, 10 under e2a9c13. Read the change as a hint until more merge.",
        heads: ["Metric", "e2a9c13", "b71e04d", "Change"],
        rows: [
          { label: "Spend per merged ticket", was: "8.3%", now: "Calibrating", delta: "Not enough merges", better: null },
          { label: "Launch to merge", was: "3h 40m", now: "4h 10m", delta: "+30m", better: false },
          { label: "Fix rounds per ticket", was: "1.3", now: "1.4", delta: "+0.1", better: false },
          { label: "Park rate", was: "17%", now: "29%", delta: "+12 points", better: false },
        ],
        steps: [step("plan", "1.0%", 12, "7m", "1.0%", 12), step("implement", "3.9%", 48, "38m", "4.0%", 49), step("verify", "0%", 0, "4m", "0%", 0), step("fix", "2.2%", 27, "14m", "2.0%", 25), step("security", "0.6%", 7, "3m", "—", 0), step("review", "0.5%", 6, "4m", "0.6%", 7)],
        stepsNote: "security is new in b71e04d, so e2a9c13 has no bar for it.",
        legend: ["e2a9c13", "b71e04d"],
      },
    },
  };

  const verifyOnly = {
    id: "verify-only", name: "verify-only", hash: "0d4e771", projects: ["command-center"],
    line: "2 command steps · built 6 days ago · 4 tickets launched under it",
    steps: [
      command("format", "just fmt"),
      command("verify", "just verify", { note: "Parks on failure" }),
    ],
    rules: [["On failure", "Park"], ["Fix rounds", "None"], ["Parks when", "verify fails"], ["Owner messages", "Not taken: a command-only factory has no agent step"]],
    bindings: [{ level: "Feature", target: "Usage meters", note: "Outranks the project's implement" }],
    versions: [{ hash: "0d4e771", built: "6 days ago", tickets: "4 tickets", current: true, change: "First version" }],
    perf: {
      kpis: [
        kpi("Spend per merged ticket", "0%", "no agent steps"),
        kpi("Launch to merge", "22m", "median over 4 merged"),
        kpi("Fix rounds", "0", "per ticket"),
        kpi("Park rate", "25%", "1 of 4 parked"),
      ],
      steps: [step("format", "0%", 0, "40s"), step("verify", "0%", 0, "2m")],
      stepsNote: "Command steps use no window share.",
    },
    compare: {},
  };

  const all = [implement, acme, verifyOnly];

  window.VIEW.factories = {
    title: "Factories",
    defaultId: "implement",
    sub: {
      all: "3 factories across 3 projects · bindings resolve feature, then project, then repo, then the default",
      "command-center": "2 factories · implement is the project default",
      acme: "1 factory · acme-review is the project default",
      "job-scraper": "1 factory · implement, bound to the repo",
    },
    factories: all,
    copy: {
      steps: "Steps", stepsNote: "A launch fixes the factory by hash. Follow-ups, feedback rounds and resumes keep that copy; only a re-run picks up a newer one.",
      rules: "Rules",
      bindings: "Bindings", bindingsNote: "At launch each ticket resolves feature, then project, then repo, then the default.",
      versions: "Versions", current: "Current",
      perf: "Performance", byStep: "By step",
      compareWith: "Compare with", none: "None",
      noCompare: "Only one version, so there is nothing to compare yet.",
      empty: "No factory is bound in this scope. Bind one in the project's settings or in .command-centre.toml.",
      handoff: "Handoff", session: "Session", tools: "Tools", model: "Model", prompt: "Prompt", command: "Command",
    },
  };
})();
