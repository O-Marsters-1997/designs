(() => {
  const numbered = (hunks) =>
    hunks.map((h) => {
      let o = h.old, n = h.new;
      const rows = h.lines.map(([k, text]) => {
        const row = { k, text, old: k === "+" ? "" : o, new: k === "-" ? "" : n };
        if (k !== "+") o++;
        if (k !== "-") n++;
        return row;
      });
      return { head: h.head, gap: h.gap, rows };
    });
  const stat = (hunks) => {
    let add = 0, del = 0;
    hunks.forEach((h) => h.rows.forEach((r) => { if (r.k === "+") add++; if (r.k === "-") del++; }));
    return { add: add ? `+${add}` : "", del: del ? `−${del}` : "", a: add, d: del };
  };

  const files = [
    {
      path: "apps/server/internal/loop/drain.go",
      hunks: [
        {
          head: "@@ -18,11 +18,20 @@ func (l *Loop) tick(ctx context.Context) error {", old: 18, new: 18,
          lines: [
            [" ", "\tended := l.endedRuns(ctx)"],
            [" ", "\tfor _, run := range ended {"],
            ["-", "\t\tl.compose(ctx, run.Ticket)"],
            ["+", "\t\tqueued, err := l.store.QueuedFollowUps(ctx, run.Ticket)"],
            ["+", "\t\tif err != nil {"],
            ["+", "\t\t\treturn fmt.Errorf(\"queued follow-ups for %s: %w\", run.Ticket, err)"],
            ["+", "\t\t}"],
            ["+", "\t\tif len(queued) == 0 {"],
            ["+", "\t\t\tcontinue"],
            ["+", "\t\t}"],
            ["+", "\t\tif err := l.drain(ctx, run.Ticket, queued); err != nil {"],
            ["+", "\t\t\treturn err"],
            ["+", "\t\t}"],
            [" ", "\t}"],
            [" ", "\treturn nil"],
            [" ", "}"],
          ],
        },
        {
          head: "@@ -61,6 +70,10 @@ func (l *Loop) drain(ctx context.Context, t TicketURL, queued []FollowUp) error {", old: 61, new: 70,
          gap: {
            label: "31 hidden lines",
            lines: [
              "func (l *Loop) drain(ctx context.Context, t TicketURL, queued []FollowUp) error {",
              "\tif l.hasLiveRun(t) {",
              "\t\treturn nil",
              "\t}",
            ],
          },
          lines: [
            [" ", "\tprompt := workflow.ComposeFollowUps(queued)"],
            ["-", "\treturn l.launch(ctx, t, prompt)"],
            ["+", "\tif err := l.launch(ctx, t, prompt); err != nil {"],
            ["+", "\t\treturn err"],
            ["+", "\t}"],
            ["+", "\treturn l.store.MarkDrained(ctx, ids(queued))"],
            [" ", "}"],
          ],
        },
      ],
    },
    {
      path: "apps/server/internal/loop/drain_test.go",
      hunks: [
        {
          head: "@@ -0,0 +1,22 @@", old: 0, new: 1,
          lines: [
            ["+", "package loop"],
            ["+", ""],
            ["+", "func TestDrainAfterRestart(t *testing.T) {"],
            ["+", "\tdb := cctest.New(t)"],
            ["+", "\tl := newTestLoop(t, db)"],
            ["+", "\tl.queue(t, \"ticket/212\", \"persist the queue\")"],
            ["+", "\tl.queue(t, \"ticket/212\", \"and test a restart\")"],
            ["+", ""],
            ["+", "\tl = restart(t, l)"],
            ["+", "\tl.endRun(t, \"ticket/212\")"],
            ["+", "\tl.tick(t)"],
            ["+", ""],
            ["+", "\tgot := l.prompts(t, \"ticket/212\")"],
            ["+", "\tif len(got) != 2 {"],
            ["+", "\t\tt.Fatalf(\"prompts after restart = %d, want 2\", len(got))"],
            ["+", "\t}"],
            ["+", "}"],
          ],
        },
      ],
    },
    {
      path: "apps/server/internal/services/reconcile/workflow/compose.go",
      hunks: [
        {
          head: "@@ -128,14 +128,24 @@ func Compose(t Ticket) string {", old: 128, new: 128,
          lines: [
            [" ", "\treturn b.String()"],
            [" ", "}"],
            [" ", ""],
            ["-", "// ComposeFollowUp builds the prompt for one follow-up once a run ends."],
            ["-", "func ComposeFollowUp(message string) string {"],
            ["-", "\treturn followUpLead + message"],
            ["+", "// ComposeFollowUps builds one prompt from every follow-up queued during a run."],
            ["+", "func ComposeFollowUps(queued []FollowUp) string {"],
            ["+", "\tvar b strings.Builder"],
            ["+", "\tb.WriteString(followUpLead)"],
            ["+", "\tfor i, f := range queued {"],
            ["+", "\t\tfmt.Fprintf(&b, \"%d. %s\\n\", i+1, f.Message)"],
            ["+", "\t}"],
            ["+", "\treturn b.String()"],
            [" ", "}"],
          ],
        },
      ],
    },
    {
      path: "apps/web/src/routes/session/Composer.tsx",
      hunks: [
        {
          head: "@@ -41,12 +41,15 @@ export function Composer(props: ComposerProps) {", old: 41, new: 41,
          lines: [
            [" ", "  return ("],
            [" ", "    <form class=\"composer\" onSubmit={send}>"],
            ["-", "      <textarea placeholder=\"Send a follow-up when this run ends\" />"],
            ["-", "      <button disabled={props.view.agent_running}>Send</button>"],
            ["+", "      <textarea placeholder={props.view.composer.placeholder} />"],
            ["+", "      <Show when={props.view.agent_running}>"],
            ["+", "        <span class=\"cm-hint\">{props.view.composer.queued_hint}</span>"],
            ["+", "      </Show>"],
            ["+", "      <button>{props.view.composer.send_label}</button>"],
            [" ", "    </form>"],
            [" ", "  );"],
          ],
        },
      ],
    },
    {
      path: "apps/server/internal/db/migrations/0051_follow_up_intent.sql",
      protected: "Migrations: a human reviews every new migration before merge",
      hunks: [
        {
          head: "@@ -0,0 +1,16 @@", old: 0, new: 1,
          lines: [
            ["+", "-- +goose Up"],
            ["+", "SET lock_timeout = '5s';"],
            ["+", "CREATE TABLE follow_up_intents ("],
            ["+", "  id          bigserial PRIMARY KEY,"],
            ["+", "  ticket_url  text NOT NULL,"],
            ["+", "  message     text NOT NULL,"],
            ["+", "  queued_at   timestamptz NOT NULL DEFAULT now(),"],
            ["+", "  drained_at  timestamptz"],
            ["+", ");"],
            ["+", "CREATE INDEX follow_up_intents_pending"],
            ["+", "  ON follow_up_intents (ticket_url) WHERE drained_at IS NULL;"],
            ["+", ""],
            ["+", "-- +goose Down"],
            ["+", "SET lock_timeout = '5s';"],
            ["+", "DROP TABLE follow_up_intents;"],
          ],
        },
      ],
    },
    {
      path: "apps/server/internal/web/view/session.go",
      hunks: [
        {
          head: "@@ -48,7 +48,9 @@ type SessionPage struct {", old: 48, new: 48,
          lines: [
            [" ", "\tCallout        bool               `json:\"callout\"`"],
            [" ", "\tPRURL          string             `json:\"prurl\"`"],
            [" ", ""],
            ["-", "\tPendingMessages []string `json:\"pending_messages\"`"],
            ["+", "\tPendingMessages []PendingMessage `json:\"pending_messages\"`"],
            ["+", "\tComposer        ComposerView     `json:\"composer\"`"],
            ["+", "\tQueuedHint      string           `json:\"queued_hint\"`"],
            [" ", "\tModel           string           `json:\"model\"`"],
            [" ", "\tModels          []string         `json:\"models\"`"],
          ],
        },
      ],
    },
  ];
  files.forEach((f, i) => {
    f.id = `f-${i}`;
    f.hunks = numbered(f.hunks);
    Object.assign(f, stat(f.hunks));
    const slash = f.path.lastIndexOf("/");
    f.dir = f.path.slice(0, slash + 1);
    f.name = f.path.slice(slash + 1);
  });
  const add = files.reduce((s, f) => s + f.a, 0);
  const del = files.reduce((s, f) => s + f.d, 0);
  const total = { files: `${files.length} files`, add: `+${add}`, del: `−${del}` };

  window.FIXTURE = {
    session: {
      title: "Queue follow-ups while a run is going",
      ref: "#212",
      feature: "Talk to a running agent",
      repo: "command-center",
      branch: "cc/queue-follow-ups",
      worktree: "~/wt/command-center/queue-follow-ups",
      launched: "Launched 1h 24m ago",
      pr: { number: 212, title: "Queue follow-ups while a run is going", state: "Open · draft", merged: "Merged into main 4m ago" },
      models: ["Opus 5.5", "Sonnet 5.5", "Fable 5.2"],
      efforts: ["Low", "Medium", "High", "Max"],
      model: "Opus 5.5",
      effort: "High",
      stats: [
        { label: "Duration", value: "1h 18m" },
        { label: "Cost", value: "$4.12", sub: "6% of the week" },
        { label: "Tool calls", value: "34" },
        { label: "CI attempts", value: "2" },
      ],
    },

    states: {
      needs: { glyph: "attention", word: "Needs you", group: "needs" },
      running: { glyph: "running", word: "Running", group: "running" },
      failed: { glyph: "failed", word: "Failed", group: "needs" },
      done: { glyph: "done", word: "Merged", group: "done" },
      killed: { glyph: "failed", word: "Stopped", group: "needs" },
      review: { glyph: "attention", word: "Needs you", group: "needs" },
    },

    verbs: {
      needs: ["rerun", "pr", "graph", "raw"],
      running: ["pr", "graph", "raw", "kill"],
      failed: ["fixci", "rerun", "pr", "graph", "raw", "remove"],
      done: ["settle", "pr", "graph", "raw"],
      killed: ["rerun", "pr", "graph", "raw", "remove"],
      review: ["rerun", "pr", "graph", "raw"],
    },
    verbTable: {
      rerun: { label: "Re-run", key: "R" },
      fixci: { label: "Fix CI", key: "I", hint: "Edit the prompt and send it" },
      pr: { label: "Open PR #212", key: "O" },
      graph: { label: "Open the feature graph", key: "F" },
      raw: { label: "Show the raw log", key: "", toggle: true },
      kill: {
        label: "Kill this run", key: "", danger: true,
        confirm: {
          title: "Kill run 2?",
          body: "kill on github.com/O-Marsters-1997/command-center/issues/212 signals the process group of its live agent run, stopping it where it is. It cannot be undone.",
          risk: ["pgid", "48213"],
          action: "Kill run",
        },
      },
      remove: {
        label: "Remove the worktree", key: "E", danger: true,
        confirm: {
          title: "Remove this worktree?",
          body: "remove-worktree on github.com/O-Marsters-1997/command-center/issues/212 closes its GitHub issue, deletes its worktree from disk, and drops it from the board. It cannot be undone.",
          risk: ["worktree", "~/wt/command-center/queue-follow-ups"],
          action: "Remove worktree",
        },
      },
      settle: {
        label: "Settle and remove the worktree", key: "E",
        confirm: {
          title: "Settle this session?",
          body: "remove-worktree on github.com/O-Marsters-1997/command-center/issues/212 closes its GitHub issue, deletes its worktree from disk, and drops it from the board. PR #212 is merged, so nothing unpushed is at risk.",
          risk: ["worktree", "~/wt/command-center/queue-follow-ups"],
          action: "Settle",
        },
      },
    },

    rail: {
      nav: ["Home", "Factory", "Tickets", "Insights"],
      groups: [
        { key: "needs", word: "Needs you", glyph: "attention",
          rows: [{ id: "s214", title: "Pick the default effort per repo", feature: "Composer pickers", trail: { text: "6m" } }] },
        { key: "running", word: "Running", glyph: "running",
          rows: [
            { id: "s215", title: "Stream tool lines to the session tail", feature: "Talk to a running agent", trail: { text: "12m" } },
            { id: "s216", title: "Persist a last-seen marker per session", feature: "Rail unread", trail: { text: "4m", unread: true } },
            { id: "s217", title: "Drop the worktree picker", feature: "Composer pickers", trail: { text: "27m" } },
          ] },
        { key: "queued", word: "Queued", glyph: "queued",
          rows: [
            { id: "s218", title: "Model chip defaults from the session", feature: "Composer pickers", trail: {} },
            { id: "s219", title: "Unread dot in rail rows", feature: "Rail unread", trail: {} },
          ] },
        { key: "done", word: "Done", glyph: "done", collapsed: true,
          rows: [
            { id: "s205", title: "Result card per run", feature: "Talk to a running agent", trail: { text: "#205" } },
            { id: "s201", title: "Run boundaries in the transcript view", feature: "Talk to a running agent", trail: { text: "#201" } },
            { id: "s199", title: "Effort chip in the composer footer", feature: "Composer pickers", trail: { text: "#199" } },
          ] },
      ],
      doneCount: 9,
      current: {
        id: "s212", title: "Queue follow-ups while a run is going", feature: "Talk to a running agent",
        trail: { needs: { unread: true }, running: { text: "18m" }, failed: { unread: true }, done: { text: "#212" } },
      },
    },

    prompt: { text: "Implement #212: let the owner queue a follow-up while a run is going, and send it when the run ends.", meta: "Ticket #212 · 09:18" },

    run1: {
      label: "Run 1", duration: "42m", files: "6 files", toolCalls: "21 tool calls", cost: "$2.61", ci: "2 CI attempts",
      diffstat: total,
      final: "Opened PR #212. The loop now drains queued follow-ups when a run ends, and the composer shows “Queued for when this run ends” while one is going. The first CI run failed on the new migration’s lock timeout; that is fixed and go test passes.",
      items: [
        { kind: "prose", text: "I’ll start with how a follow-up becomes a prompt today, then add a queue the loop drains when a run ends." },
        { kind: "group", summary: "Read 6 files, ran 2 commands", rows: [
          { verb: "Read", target: "apps/server/internal/services/reconcile/workflow/compose.go" },
          { verb: "Read", target: "apps/server/internal/loop/tick.go" },
          { verb: "Read", target: "apps/server/internal/services/reconcile/store/queries/intents.sql" },
          { verb: "Read", target: "docs/adr/0009-the-loop-owns-reconciled-state.md" },
          { verb: "Read", target: "apps/server/internal/web/view/session.go" },
          { verb: "Read", target: "apps/web/src/routes/session/Composer.tsx" },
          { verb: "Ran", target: "rg -n \"ComposeFollowUp\" apps/server" },
          { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
        ] },
        { kind: "prose", text: "A follow-up can be one more intent kind, so the composer only queues it and the loop stays the only writer (ADR 9)." },
        { kind: "group", summary: "Edited 6 files, ran 3 commands", rows: [
          { verb: "Edit", target: "apps/server/internal/db/migrations/0051_follow_up_intent.sql", meta: "+15" },
          { verb: "Edit", target: "apps/server/internal/services/reconcile/workflow/compose.go", meta: "+8 −3" },
          { verb: "Edit", target: "apps/server/internal/loop/drain.go", meta: "+14 −2" },
          { verb: "Edit", target: "apps/server/internal/loop/drain_test.go", meta: "+17" },
          { verb: "Edit", target: "apps/server/internal/web/view/session.go", meta: "+3 −1" },
          { verb: "Edit", target: "apps/web/src/routes/session/Composer.tsx", meta: "+5 −2" },
          { verb: "Ran", target: "just sqlc" },
          { verb: "Ran", target: "go test ./..." },
          { verb: "Ran", target: "gh pr create --draft" },
        ] },
        { kind: "prose", text: "CI failed on go test: the migration ran without `SET lock_timeout`. I added it and pushed; the rerun passed." },
      ],
    },

    followUp: { text: "Queued follow-ups should survive a restart of cc. Can you persist them rather than keep them in memory?", meta: "You · 10:42" },

    run2: {
      label: "Run 2",
      card: { duration: "21m", files: "2 files", toolCalls: "13 tool calls", cost: "$1.51", ci: "CI passed",
        diffstat: { add: "+16", del: "−3" },
        final: "Follow-ups now live in follow_up_intents with a drained_at column, so a restart keeps them. The restart test passes and CI is green." },
      items: [
        { kind: "prose", text: "I’ll move the queue into Postgres so it survives a restart. First, how intents are stored today." },
        { kind: "group", summary: "Read 4 files, searched 2 patterns", rows: [
          { verb: "Read", target: "apps/server/internal/services/reconcile/store/queries/intents.sql" },
          { verb: "Read", target: "apps/server/internal/db/migrations/0051_follow_up_intent.sql" },
          { verb: "Search", target: "\"follow_up_queued\"" },
          { verb: "Read", target: "apps/server/internal/loop/drain.go" },
          { verb: "Search", target: "\"DrainFollowUps\"" },
          { verb: "Read", target: "apps/server/internal/loop/drain_test.go" },
        ] },
        { kind: "prose", text: "Intents already persist, so the queue only needs a `drained_at` column and the loop needs to read it back on start. Nothing in memory has to survive." },
        { kind: "group", summary: "Edited 2 files, ran 1 command", rows: [
          { verb: "Edit", target: "apps/server/internal/db/migrations/0051_follow_up_intent.sql", meta: "+2" },
          { verb: "Edit", target: "apps/server/internal/loop/drain.go", meta: "+14 −3" },
          { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
        ] },
      ],
      endings: {
        needs: [{ kind: "prose", text: "Tests pass. One choice is yours before I go on: when two follow-ups are queued during a run, should the agent get them as one combined prompt, or as two prompts in order?" }],
        running: [{ kind: "group", live: true, summary: "Running tests", rows: [
          { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
          { verb: "Edit", target: "apps/server/internal/loop/drain_test.go", meta: "+22" },
        ] }],
        failed: [
          { kind: "prose", text: "Tests pass locally and I pushed. CI disagrees: the restart test fails on the runner, where the loop sends both queued follow-ups as one prompt." },
          { kind: "group", summary: "Ran 3 commands, 1 failed", rows: [
            { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
            { verb: "Ran", target: "git push" },
            { verb: "Ran", target: "gh run watch 1189042", failed: true },
          ] },
        ],
      },
      liveLines: [
        { verb: "Ran", target: "go test -run TestDrainAfterRestart ./apps/server/internal/loop/" },
        { verb: "Read", target: "apps/server/internal/loop/tick.go" },
        { verb: "Edit", target: "apps/server/internal/loop/tick.go", meta: "+6 −1" },
        { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
      ],
    },

    queued: { running: ["Also log how many follow-ups each drain sends."] },

    cards: {
      needs: {
        glyph: "attention", word: "Needs you",
        title: "Combine queued follow-ups, or send them in order?",
        why: "Two follow-ups can be queued during one run. Combining them saves a run; sending them in order keeps each answer separate.",
        actions: [{ label: "Reply", act: "reply", primary: true }, { label: "Combine into one prompt", act: "option" }, { label: "Send in order", act: "option" }],
      },
      failed: {
        glyph: "failed", word: "Failed",
        title: "CI failed on go test",
        why: "TestDrainAfterRestart: want 2 prompts after restart, got 1. Run 2 ended after pushing.",
        actions: [{ label: "Fix CI", act: "fixci", primary: true, key: "I" }, { label: "Re-run", act: "rerun", key: "R" }, { label: "Reply", act: "reply" }],
      },
      done: {
        glyph: "done", word: "Merged", quiet: true,
        title: "PR #212 merged into main",
        why: "Nothing is left to push. Settle closes the issue and removes the worktree.",
        actions: [{ label: "Settle", act: "settle", primary: true, key: "E" }, { label: "Open PR #212", act: "pr" }],
      },
      killed: {
        glyph: "failed", word: "Stopped",
        title: "Run 2 was killed",
        why: "The loop signalled pgid 48213. The worktree and branch are as the agent left them.",
        actions: [{ label: "Re-run", act: "rerun", primary: true, key: "R" }, { label: "Reply", act: "reply" }],
      },
      review: {
        glyph: "attention", word: "Needs you",
        title: "Run 2 finished. Review the diff?",
        why: "6 files changed across both runs, and 1 touches a protected path.",
        actions: [{ label: "Open review", act: "review", primary: true }, { label: "Reply", act: "reply" }],
      },
    },

    fixCIPrompt: "CI failed on go test in TestDrainAfterRestart: want 2 prompts after restart, got 1. Read the failing job log with `gh run view 1189042 --log-failed`, fix the cause rather than the test, and push.",

    composer: { placeholder: "Reply or add a follow-up", queuedPlaceholder: "Add a follow-up", queuedHint: "Queued for when this run ends" },

    checks: {
      base: [
        { glyph: "failed", word: "Failed", name: "go test", attempt: "Run 1", time: "2m 14s" },
        { glyph: "done", word: "Passed", name: "go test", attempt: "Rerun", time: "2m 02s" },
        { glyph: "done", word: "Passed", name: "lint", attempt: "Rerun", time: "48s" },
        { glyph: "done", word: "Passed", name: "web build", attempt: "Rerun", time: "1m 31s" },
      ],
      failed: [{ glyph: "failed", word: "Failed", name: "go test", attempt: "Run 2", time: "2m 09s" }],
    },

    runs: [
      { run: "Run 1", step: "implement", start: "09:18", duration: "31m", tokens: "1.9M", calls: "17", glyph: "done", outcome: "Done" },
      { run: "Run 1", step: "verify", start: "09:49", duration: "2m", tokens: "—", calls: "1", glyph: "done", outcome: "Passed" },
      { run: "Run 1", step: "fix · 1", start: "09:52", duration: "9m", tokens: "0.6M", calls: "3", glyph: "done", outcome: "Done" },
      { run: "Run 2", step: "follow-up", start: "10:42", duration: "18m", tokens: "0.9M", calls: "13", glyph: "live", outcome: "" },
    ],
    tools: [
      { name: "Read", count: "14", pct: 41 },
      { name: "Edit", count: "11", pct: 32 },
      { name: "Bash", count: "7", pct: 21 },
      { name: "Search", count: "2", pct: 6 },
    ],
    stages: [
      { name: "Implement", time: "31m" },
      { name: "Verify", time: "2m" },
      { name: "Fix", time: "9m" },
      { name: "Follow-up", time: "18m" },
    ],
    insightsLink: "Cost over time on Insights",

    stack: {
      feature: "Talk to a running agent", merged: 3, total: 7, pct: 43, wave: "Wave 2 of 3",
      blockers: [{ glyph: "done", word: "Done", title: "Run boundaries in the transcript view", ref: "#201" }],
      unlocks: [
        { glyph: "running", word: "Running", title: "Stream tool lines to the session tail", ref: "#215" },
        { glyph: "queued", word: "Queued", title: "Unread dot in rail rows", ref: "#219" },
      ],
      inFlight: [{ glyph: "running", word: "Running", title: "Stream tool lines to the session tail", ref: "#215" }],
    },

    protected: [{ path: "apps/server/internal/db/migrations/0051_follow_up_intent.sql", rule: "Migrations: a human reviews every new migration before merge" }],

    diff: {
      base: "main", tip: "a41c9e2",
      total,
      files,
      tree: [
        { name: "apps/server/internal", dirs: [
          { name: "db/migrations", files: [4] },
          { name: "loop", files: [0, 1] },
          { name: "services/reconcile/workflow", files: [2] },
          { name: "web/view", files: [5] },
        ] },
        { name: "apps/web/src/routes/session", files: [3] },
      ],
      comments: [{ id: 1, file: "f-0", line: 27, text: "Should this skip the drain when the run failed? A failed run probably wants the owner, not the queue." }],
    },

    request: {
      before: "The owner reviewed your changes on cc/queue-follow-ups at a41c9e2 and left {n}. They are attached as review-comments.json.",
      after: "Address each comment, push, and reply with what you changed.",
      attachment: "~/.cc/runs/{run}/review-comments.json",
      why: "Add a comment or a note first.",
    },

    keymap: [
      { title: "Anywhere", rows: [
        ["⌘K", "Search sessions, refs, repos and features"],
        ["J / K", "Next / previous session in the rail"],
        ["G H · G F · G T · G I", "Home · Factory · Tickets · Insights"],
        ["[", "Collapse or expand the rail"],
        ["?", "Show this sheet"],
        ["Esc", "Close the sheet; clear the search"],
      ] },
      { title: "In a session", rows: [
        ["Enter", "Focus the composer"],
        ["D", "Open the review"],
        ["R", "Re-run"],
        ["I", "Fix CI: edit the prompt and send it"],
        ["O", "Open the PR"],
        ["F", "Open the feature graph"],
        ["E", "Settle a merged session (removes its worktree)"],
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
      { kind: "Session", glyph: "attention", title: "Queue follow-ups while a run is going", meta: "#212 · Talk to a running agent" },
      { kind: "Session", glyph: "attention", title: "Pick the default effort per repo", meta: "#214 · Composer pickers" },
      { kind: "Session", glyph: "running", title: "Stream tool lines to the session tail", meta: "#215 · Talk to a running agent" },
      { kind: "Session", glyph: "running", title: "Persist a last-seen marker per session", meta: "#216 · Rail unread" },
      { kind: "Session", glyph: "running", title: "Drop the worktree picker", meta: "#217 · Composer pickers" },
      { kind: "Session", glyph: "queued", title: "Model chip defaults from the session", meta: "#218 · Composer pickers" },
      { kind: "Feature", glyph: "", title: "Talk to a running agent", meta: "3 of 7 merged" },
      { kind: "Feature", glyph: "", title: "Composer pickers", meta: "1 of 4 merged" },
      { kind: "Repo", glyph: "", title: "command-center", meta: "12 sessions" },
    ],

    notBuilt: "Queued follow-ups, withdrawing them, per-run result-card numbers and the unread dot have no backend yet.",
  };
})();
