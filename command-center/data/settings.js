(() => {
  const toggle = (id, label, on, help = "") => ({ t: "toggle", id, label, on, help });
  const select = (id, label, value, options, help = "") => ({ t: "select", id, label, value, options, help });
  const drill = (label, value, help = "") => ({ t: "drill", label, value, help });

  const nav = [
    { group: "Agents and AI", items: [
      { id: "agents", label: "Agents", icon: "agent", groups: [
        { title: "Defaults for new tickets", rows: [
          select("model", "Model", "Opus 5.5", ["Opus 5.5", "Sonnet 5.5", "Fable 5.2"]),
          select("effort", "Effort", "High", ["Low", "Medium", "High", "Max"], "Higher effort thinks longer before each tool call."),
          drill("Permissions", "Worktree only", "Agents can edit and run commands inside their own worktree."),
          { t: "number", id: "max-agents", label: "Agents running at once", value: 6, min: 1, max: 12, help: "Tickets past this limit wait in the Factory queue." },
        ] },
        { title: "Talking to a running agent", rows: [
          select("followups", "Follow-ups while a run is going", "Queue until the run ends", ["Queue until the run ends", "Interrupt the run"]),
          toggle("worked", "Collapse finished runs", true, "Show “Worked for 42m” and keep tool calls folded until you open them."),
          select("tooldetail", "Tool call detail", "Summaries, then commands", ["Summaries only", "Summaries, then commands", "Everything expanded"]),
        ] },
        { title: "Agent CLIs", rows: [
          drill("Claude Code", "v2.4.1 · signed in"),
          drill("Codex", "Not installed"),
        ] },
      ] },
      { id: "usage", label: "Usage limits", icon: "gauge", groups: [
        { title: "This window", rows: window.SHELL.limits.map((l) => ({ t: "meter", label: l.label, pct: l.pct, value: l.value, help: l.reset })) },
        { title: "Pausing", rows: [
          { t: "range", id: "pause-at", label: "Pause launching at", value: 90, min: 50, max: 100, unit: "%", help: "Of the five-hour limit. Running agents finish their turn." },
          { t: "range", id: "reserve", label: "Weekly reserve", value: 15, min: 0, max: 40, unit: "%", help: "Kept back for agent work you do in herdr." },
          select("paused", "When paused", "Hold tickets in the queue", ["Hold tickets in the queue", "Launch with Sonnet 5.5"]),
        ] },
      ] },
      { id: "orchestration", label: "Orchestration", icon: "tree", groups: [
        { title: "Waves", rows: [
          toggle("autolaunch", "Launch tickets as their blockers merge", true, "The next wave starts on the loop tick after a merge."),
          { t: "number", id: "wave", label: "Most tickets per wave", value: 3, min: 1, max: 8 },
          toggle("rebase", "Rebase open PRs when main moves", true),
        ] },
        { title: "CI", rows: [
          toggle("fixci", "Fix failing CI automatically", true, "Sends the failing check’s log back to the same agent."),
          select("attempts", "Attempts before asking you", "2", ["1", "2", "3"]),
          drill("Required checks", "From branch protection"),
        ] },
      ] },
    ] },
    { group: "Set up", items: [
      { id: "account", label: "Account", icon: "user", groups: [
        { title: "GitHub", rows: [
          drill("Signed in as", "O-Marsters-1997", "Issues, PRs and checks are read with this account."),
          { t: "button", label: "Sign out of GitHub", action: "Signed out (prototype)", danger: true },
        ] },
        { title: "This machine", rows: [
          { t: "text", id: "machine", label: "Machine name", value: "Olly’s MacBook Pro", help: "Shown under the composer and in Activity." },
        ] },
      ] },
      { id: "general", label: "General", icon: "settings", groups: [
        { title: "Tickets", rows: [
          select("open-in", "Side panel opens on", "Files", ["Files", "Changes", "Checks", "Details", "Closed"]),
          select("editor", "Open files in", "Side panel", ["Side panel", "VS Code", "Cursor", "Zed"], "Where “Open in editor” sends a file."),
          toggle("wrap", "Wrap long lines in the code viewer", false),
        ] },
        { title: "Confirmations", rows: [
          toggle("c-settle", "Settling a ticket", true, "Closes the issue and deletes the worktree."),
          toggle("c-stop", "Stopping a running agent", true, "Ask before stopping an agent mid-run."),
          toggle("c-remove", "Removing a feature", true, "Its tickets go back to the backlog."),
          toggle("c-empty", "Requesting changes with no comments", false),
        ] },
      ] },
      { id: "appearance", label: "Appearance", icon: "brush", groups: [
        { title: "Display", rows: [
          select("density", "Density", "Comfortable", ["Comfortable", "Compact"]),
          select("reading", "Transcript text size", "Default", ["Smaller", "Default", "Larger"]),
          select("mono", "Code font", "Theme default", ["Theme default", "SF Mono", "JetBrains Mono", "Menlo"]),
          toggle("motion", "Reduce motion", false, "Also follows your system setting."),
        ] },
      ] },
      { id: "projects", label: "Projects and repos", icon: "repo", groups: [
        { title: "Repos", rows: [
          drill("command-center", "3 features · 16 tickets"),
          drill("acme/web", "1 feature · 7 tickets"),
          drill("job-scraper", "1 feature · 5 tickets"),
          drill("acme/legacy-admin", "Refused: no required checks", "Agents won’t launch until the repo has a required check."),
        ] },
      ] },
      { id: "worktrees", label: "Worktrees", icon: "folder", groups: [
        { title: "Location", rows: [
          { t: "text", id: "wt-folder", label: "Worktree folder", value: "~/wt", mono: true },
          select("layout", "Layout", "Folder per project", ["Folder per project", "One flat folder"]),
          drill("Worktrees from other tools", "All hidden", "Claude Code, treepad and other locations."),
        ] },
        { title: "Cleanup", rows: [
          toggle("rm-merged", "Remove a worktree when its PR merges", true),
          select("keep-failed", "Keep failed worktrees for", "7 days", ["1 day", "7 days", "30 days", "Forever"]),
          { t: "button", label: "Clean up 4 stale worktrees now", action: "Removed 4 stale worktrees (prototype)" },
        ] },
      ] },
      { id: "integrations", label: "Integrations", icon: "puzzle", groups: [
        { title: "Connected", rows: [
          drill("GitHub", "Connected"),
          drill("MCP servers", "12 servers"),
        ] },
        { title: "Available", rows: [
          { t: "button", label: "Linear", help: "Import issues as tickets.", action: "Opens Linear to connect", inline: "Connect" },
          { t: "button", label: "Slack", help: "Post when an agent needs you.", action: "Opens Slack to connect", inline: "Connect" },
        ] },
      ] },
    ] },
    { group: "Workflow", items: [
      { id: "notifications", label: "Notifications", icon: "bell", groups: [
        { title: "Tell me when", rows: [
          toggle("n-needs", "An agent needs me", true),
          toggle("n-failed", "A run fails", true),
          toggle("n-merged", "A PR merges", false),
          toggle("n-paused", "Launching pauses for usage", true),
        ] },
        { title: "Delivery", rows: [
          select("deliver", "Send to", "Desktop and phone", ["Desktop", "Desktop and phone", "Nowhere"]),
          toggle("quiet", "Quiet hours, 22:00 to 08:00", true, "Failures still come through."),
        ] },
      ] },
      { id: "shortcuts", label: "Keyboard shortcuts", icon: "keys", groups: window.SHELL.keymap.map((g) => ({ title: g.title, rows: g.rows.map(([k, label]) => ({ t: "kbd", label, value: k })) })) },
    ] },
  ];

  window.VIEW = window.VIEW || {};
  window.VIEW.settings = { nav };
})();
