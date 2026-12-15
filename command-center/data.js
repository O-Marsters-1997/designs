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
      factory: { name: "implement", hash: "3f9c2a1", href: "factories.html?f=implement", line: "Fixed at launch · bound to command-center" },
      raise: { mode: "manual", sha: "a41c9e2", line: "command-center raises by hand. Nothing is pushed until you raise." },
      pr: { number: 212, title: "Queue follow-ups while a run is going", none: "No PR yet", noneLine: "Raise opens a draft PR from a41c9e2", merged: "Merged into main 4m ago" },
      models: ["Opus 5.5", "Sonnet 5.5", "Fable 5.2"],
      efforts: ["Low", "Medium", "High", "Max"],
      model: "Opus 5.5",
      effort: "High",
      stats: [
        { label: "Duration", value: "1h 18m" },
        { label: "Spend", value: "9%", sub: "of a five-hour window" },
        { label: "Steps", value: "7", sub: "1 fix round" },
        { label: "Tool calls", value: "34" },
      ],
    },

    states: {
      needs: { glyph: "attention", word: "Parked", group: "needs" },
      running: { glyph: "running", word: "Building", group: "running" },
      failed: { glyph: "failed", word: "Parked", group: "needs" },
      done: { glyph: "done", word: "Merged", group: "done" },
      killed: { glyph: "failed", word: "Stopped", group: "needs" },
      review: { glyph: "attention", word: "Awaiting raise", group: "needs" },
    },

    verbs: {
      needs: ["rerun", "raisepr", "graph", "raw", "remove"],
      running: ["raisepr", "graph", "raw", "kill"],
      failed: ["fixci", "rerun", "raisepr", "graph", "raw", "remove"],
      done: ["settle", "pr", "graph", "raw"],
      killed: ["rerun", "raisepr", "graph", "raw", "remove"],
      review: ["raisepr", "rerun", "graph", "raw", "remove"],
    },
    verbTable: {
      rerun: { label: "Re-run", key: "R", section: "run" },
      fixci: { label: "Fix the failure", key: "I", hint: "Edit the prompt and send it", section: "run" },
      pr: { label: "Open PR #212", key: "O", section: "pr" },
      raisepr: {
        label: "Raise PR at a41c9e2", key: "", section: "pr",
        unavailableIn: { needs: "Parked, not built", running: "Still building", failed: "Parked, not built", killed: "Stopped, not built" },
        why: "Raise pushes the branch and opens a draft PR at the SHA you reviewed. #212 is not built yet, so there is nothing to raise.",
        confirm: {
          title: "Raise PR for #212?",
          body: "Pushes cc/queue-follow-ups and opens a draft PR. The raise binds to a41c9e2, the tip you reviewed, so any newer commit voids it.",
          risk: ["local tip", "a41c9e2 · 6 files, 1 protected"],
          action: "Raise PR",
        },
      },
      graph: { label: "Open the feature graph", key: "F", section: "go" },
      raw: { label: "Show the raw log", key: "", toggle: true, section: "go" },
      kill: {
        label: "Kill the live step", key: "", danger: true, section: "danger",
        confirm: {
          title: "Kill the follow-up step?",
          body: "kill on github.com/O-Marsters-1997/command-center/issues/212 signals the process group of its live step, stopping it where it is. The factory sees the step end and parks the ticket. It cannot be undone.",
          risk: ["pgid", "48213"],
          action: "Kill run",
        },
      },
      remove: {
        label: "Remove the worktree", key: "E", danger: true, section: "danger",
        confirm: {
          title: "Remove this worktree?",
          body: "remove-worktree on github.com/O-Marsters-1997/command-center/issues/212 closes its GitHub issue, deletes its worktree from disk, and drops it from the board. It cannot be undone.",
          risk: ["worktree", "~/wt/command-center/queue-follow-ups"],
          action: "Remove worktree",
        },
      },
      settle: {
        label: "Settle and remove the worktree", key: "E", section: "run",
        confirm: {
          title: "Settle this ticket?",
          body: "remove-worktree on github.com/O-Marsters-1997/command-center/issues/212 closes its GitHub issue, deletes its worktree from disk, and drops it from the board. PR #212 is merged, so nothing unpushed is at risk.",
          risk: ["worktree", "~/wt/command-center/queue-follow-ups"],
          action: "Settle",
        },
      },
    },

    prompt: { text: "Implement #212: let the owner queue a follow-up while a run is going, and send it when the run ends.", meta: "Ticket #212 · 09:18" },

    run1: {
      label: "Run 1 · 6 steps", duration: "48m", files: "6 files", toolCalls: "23 tool calls", spend: "7% of five-hour", outcome: "Built",
      diffstat: total,
      final: "Built. The loop now drains queued follow-ups when a run ends, and the composer shows “Queued for when this run ends” while one is going. The first verify failed on the new migration’s lock timeout; one fix round added it and verify passes.",
      steps: [
        {
          name: "plan", kind: "agent", model: "Opus 5.5", glyph: "done", exit: "exit 0", duration: "4m", spend: "1%",
          items: [
            { kind: "prose", text: "I’ll read how a follow-up becomes a prompt today, then write down where a queue fits." },
            { kind: "group", summary: "Read 6 files, ran 1 command", rows: [
              { verb: "Read", target: "apps/server/internal/services/reconcile/workflow/compose.go" },
              { verb: "Read", target: "apps/server/internal/loop/tick.go" },
              { verb: "Read", target: "apps/server/internal/services/reconcile/store/queries/intents.sql" },
              { verb: "Read", target: "docs/adr/0009-the-loop-owns-reconciled-state.md" },
              { verb: "Read", target: "apps/server/internal/web/view/session.go" },
              { verb: "Read", target: "apps/web/src/routes/session/Composer.tsx" },
              { verb: "Ran", target: "rg -n \"ComposeFollowUp\" apps/server" },
            ] },
          ],
          handoff: { to: "implement", path: "~/.cc/handoffs/212/plan.md", text: "A follow-up is one more intent kind: add `follow_up_intents` with `drained_at`. The loop drains a ticket’s queue when its run ends, as one prompt. The composer only queues while a run is live. Touch compose.go, drain.go, session.go, Composer.tsx and one migration." },
        },
        {
          name: "implement", kind: "agent", model: "Sonnet 5.5", glyph: "done", exit: "exit 0", duration: "27m", spend: "4%",
          items: [
            { kind: "prose", text: "Following the plan: the composer queues, and the loop stays the only writer (ADR 9)." },
            { kind: "group", summary: "Edited 6 files, ran 2 commands", rows: [
              { verb: "Edit", target: "apps/server/internal/db/migrations/0051_follow_up_intent.sql", meta: "+15" },
              { verb: "Edit", target: "apps/server/internal/services/reconcile/workflow/compose.go", meta: "+8 −3" },
              { verb: "Edit", target: "apps/server/internal/loop/drain.go", meta: "+14 −2" },
              { verb: "Edit", target: "apps/server/internal/loop/drain_test.go", meta: "+17" },
              { verb: "Edit", target: "apps/server/internal/web/view/session.go", meta: "+3 −1" },
              { verb: "Edit", target: "apps/web/src/routes/session/Composer.tsx", meta: "+5 −2" },
              { verb: "Ran", target: "just sqlc" },
              { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
            ] },
          ],
          handoff: { to: "fix", path: "~/.cc/handoffs/212/implement.md", text: "Queue, drain and composer hint are in. The drain test covers one run ending with two queued follow-ups. Not covered: a restart between queue and drain." },
        },
        {
          name: "verify", kind: "command", command: "just verify", glyph: "failed", exit: "exit 1", duration: "2m 14s", spend: "",
          items: [{ kind: "output", text: "--- FAIL: TestMigrations/0051 (0.41s)\n    migrate_test.go:48: 0051_follow_up_intent.sql: DDL without SET lock_timeout\nFAIL\tcommand-center/apps/server/internal/db\t0.52s" }],
        },
        {
          name: "fix · round 1", kind: "agent", model: "Sonnet 5.5", glyph: "done", exit: "exit 0", duration: "9m", spend: "1%",
          items: [
            { kind: "prose", text: "Verify failed: the migration runs DDL without `SET lock_timeout`. Adding it to both directions." },
            { kind: "group", summary: "Edited 1 file", rows: [
              { verb: "Edit", target: "apps/server/internal/db/migrations/0051_follow_up_intent.sql", meta: "+2" },
            ] },
          ],
        },
        {
          name: "verify", kind: "command", command: "just verify", glyph: "done", exit: "exit 0", duration: "2m 02s", spend: "",
          items: [{ kind: "output", text: "ok  \tcommand-center/apps/server/internal/db\t0.61s\nok  \tcommand-center/apps/server/internal/loop\t1.84s\nweb build: 0 errors" }],
        },
        {
          name: "review", kind: "agent", model: "Opus 5.5", glyph: "done", exit: "exit 0", duration: "4m", spend: "1%",
          items: [
            { kind: "prose", text: "Read the diff against the plan. The migration touches a protected path, so I’ve called that out first in the PR body." },
            { kind: "group", summary: "Read the diff, read 1 file", rows: [
              { verb: "Ran", target: "git diff main...cc/queue-follow-ups --stat" },
              { verb: "Read", target: "apps/server/internal/db/migrations/0051_follow_up_intent.sql" },
            ] },
          ],
          handoff: { to: "delivery", path: "~/.cc/handoffs/212/review.md", text: "PR body: queue follow-ups while a run is going. Protected path: migration 0051, with `SET lock_timeout` in both directions." },
        },
      ],
    },

    followUp: { text: "Queued follow-ups should survive a restart of cc. Can you persist them rather than keep them in memory?", meta: "You · 10:42" },

    run2: {
      label: "Run 2 · your message",
      card: { duration: "21m", files: "2 files", toolCalls: "13 tool calls", spend: "3% of five-hour", outcome: "Built",
        diffstat: { add: "+16", del: "−3" },
        final: "Follow-ups now live in follow_up_intents with a drained_at column, so a restart keeps them. The restart test passes and verify is green." },
      step: {
        name: "follow-up", kind: "agent", model: "Opus 5.5", resumes: "Resumes the implement session",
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
      },
      endings: {
        needs: {
          glyph: "attention", exit: "Parked", duration: "18m", spend: "2%", items: [],
          final: "Tests pass. One choice is yours before I go on: when two follow-ups are queued during a run, should the agent get them as one combined prompt, or as two prompts in order?",
        },
        running: {
          live: true, items: [{ kind: "group", live: true, summary: "Running tests", rows: [
            { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
            { verb: "Edit", target: "apps/server/internal/loop/drain_test.go", meta: "+22" },
          ] }],
        },
        failed: {
          glyph: "done", exit: "exit 0", duration: "18m", spend: "2%", items: [],
          steps: [
            { name: "verify", kind: "command", command: "just verify", glyph: "failed", exit: "exit 1", duration: "2m 09s", spend: "",
              items: [{ kind: "output", text: "--- FAIL: TestDrainAfterRestart (0.88s)\n    drain_test.go:31: prompts after restart = 1, want 2\nFAIL\tcommand-center/apps/server/internal/loop\t1.12s" }] },
            { name: "fix · round 2", kind: "agent", model: "Sonnet 5.5", glyph: "done", exit: "exit 0", duration: "6m", spend: "1%",
              items: [{ kind: "prose", text: "The drain reads the queue before the restart replays it. Moving the read after replay." }, { kind: "group", summary: "Edited 1 file", rows: [{ verb: "Edit", target: "apps/server/internal/loop/tick.go", meta: "+6 −1" }] }] },
            { name: "verify", kind: "command", command: "just verify", glyph: "failed", exit: "exit 1", duration: "2m 11s", spend: "",
              items: [{ kind: "output", text: "--- FAIL: TestDrainAfterRestart (0.91s)\n    drain_test.go:31: prompts after restart = 1, want 2\nFAIL\tcommand-center/apps/server/internal/loop\t1.15s" }] },
          ],
          final: "Parked after 2 fix rounds. TestDrainAfterRestart still sends both queued follow-ups as one prompt.",
        },
        killed: {
          glyph: "failed", exit: "Killed", duration: "9m", spend: "1%",
          items: [{ kind: "group", summary: "Killed while running tests", rows: [
            { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
            { verb: "Edit", target: "apps/server/internal/loop/drain_test.go", meta: "+22" },
            { verb: "Ran", target: "go test ./apps/server/internal/loop/...", failed: true },
          ] }],
          final: "Killed by you. The worktree and branch are as the step left them.",
        },
        built: {
          glyph: "done", exit: "exit 0", duration: "18m", spend: "2%",
          items: [{ kind: "group", summary: "Ran tests, edited 1 file", rows: [
            { verb: "Ran", target: "go test ./apps/server/internal/loop/..." },
            { verb: "Edit", target: "apps/server/internal/loop/drain_test.go", meta: "+22" },
          ] }],
          steps: [
            { name: "verify", kind: "command", command: "just verify", glyph: "done", exit: "exit 0", duration: "2m 05s", spend: "",
              items: [{ kind: "output", text: "ok  \tcommand-center/apps/server/internal/loop\t1.79s\nweb build: 0 errors" }] },
          ],
        },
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
        glyph: "attention", word: "Parked", kicker: "The follow-up step parked with a question",
        title: "Combine queued follow-ups, or send them in order?",
        why: "Two follow-ups can be queued during one run. Combining them saves a run; sending them in order keeps each answer separate.",
        actions: [{ label: "Reply", act: "reply", primary: true }, { label: "Combine into one prompt", act: "option" }, { label: "Send in order", act: "option" }],
      },
      failed: {
        glyph: "failed", word: "Parked", kicker: "implement parks after 2 fix rounds",
        title: "Verify still fails after 2 fix rounds",
        why: "TestDrainAfterRestart: want 2 prompts after restart, got 1. The log is in the last verify step.",
        actions: [{ label: "Fix the failure", act: "fixci", primary: true, key: "I" }, { label: "Re-run", act: "rerun", key: "R" }, { label: "Reply", act: "reply" }],
      },
      done: {
        glyph: "done", word: "Merged", quiet: true,
        title: "PR #212 merged into main",
        why: "Nothing is left to push. Settle closes the issue and removes the worktree.",
        actions: [{ label: "Settle", act: "settle", primary: true, key: "E" }, { label: "Open PR #212", act: "pr" }],
      },
      killed: {
        glyph: "failed", word: "Stopped",
        title: "The follow-up step was killed",
        why: "The loop signalled pgid 48213. The worktree and branch are as the agent left them.",
        actions: [{ label: "Re-run", act: "rerun", primary: true, key: "R" }, { label: "Reply", act: "reply" }],
      },
      review: {
        glyph: "attention", word: "Awaiting raise", kicker: "Built · command-center raises by hand",
        title: "Review the local diff, then raise",
        why: "6 files changed across both runs, and 1 touches a protected path. Nothing is pushed until you raise at a41c9e2.",
        actions: [{ label: "Review the diff", act: "review", primary: true, key: "D" }, { label: "Raise PR", act: "raisepr" }, { label: "Reply", act: "reply" }],
      },
    },

    fixCIPrompt: "Verify fails in TestDrainAfterRestart: want 2 prompts after restart, got 1. The log is in ~/.cc/runs/9/verify.log. Fix the cause rather than the test, and stop when just verify passes.",

    composer: { placeholder: "Reply or add a follow-up", queuedPlaceholder: "Add a follow-up", queuedHint: "Queued for when this run ends" },

    checks: {
      title: "Verify on cc/queue-follow-ups",
      note: "The factory’s command steps. CI runs on GitHub after you raise.",
      base: [
        { glyph: "failed", word: "Failed", name: "just verify", attempt: "Run 1", exit: "exit 1", time: "2m 14s" },
        { glyph: "done", word: "Passed", name: "just verify", attempt: "Run 1 · fix 1", exit: "exit 0", time: "2m 02s" },
      ],
      extra: {
        failed: [
          { glyph: "failed", word: "Failed", name: "just verify", attempt: "Run 2", exit: "exit 1", time: "2m 09s" },
          { glyph: "failed", word: "Failed", name: "just verify", attempt: "Run 2 · fix 2", exit: "exit 1", time: "2m 11s" },
        ],
        review: [{ glyph: "done", word: "Passed", name: "just verify", attempt: "Run 2", exit: "exit 0", time: "2m 05s" }],
        done: [{ glyph: "done", word: "Passed", name: "just verify", attempt: "Run 2", exit: "exit 0", time: "2m 05s" }],
      },
    },

    steps: [
      { run: "Run 1", step: "plan", model: "Opus 5.5", exit: "0", glyph: "done", word: "exit 0", duration: "4m", spend: "1%" },
      { run: "Run 1", step: "implement", model: "Sonnet 5.5", exit: "0", glyph: "done", word: "exit 0", duration: "27m", spend: "4%" },
      { run: "Run 1", step: "verify", model: "just verify", exit: "1", glyph: "failed", word: "exit 1", duration: "2m", spend: "" },
      { run: "Run 1", step: "fix · 1", model: "Sonnet 5.5", exit: "0", glyph: "done", word: "exit 0", duration: "9m", spend: "1%" },
      { run: "Run 1", step: "verify", model: "just verify", exit: "0", glyph: "done", word: "exit 0", duration: "2m", spend: "" },
      { run: "Run 1", step: "review", model: "Opus 5.5", exit: "0", glyph: "done", word: "exit 0", duration: "4m", spend: "1%" },
      { run: "Run 2", step: "follow-up", model: "Opus 5.5", exit: "", glyph: "live", word: "", duration: "18m", spend: "2%" },
    ],
    tools: [
      { name: "Read", count: "14", pct: 41 },
      { name: "Edit", count: "11", pct: 32 },
      { name: "Bash", count: "7", pct: 21 },
      { name: "Search", count: "2", pct: 6 },
    ],
    insightsLink: "Spend over time on Insights",
    factoryLink: "implement · 3f9c2a1 on Factories",

    stack: {
      feature: "Talk to a running agent", merged: 3, total: 7, pct: 43, wave: "Wave 2 of 3",
      blockers: [{ glyph: "done", word: "Done", title: "Result card per run", ref: "#205" }],
      unlocks: [
        { glyph: "queued", word: "Blocked", title: "Withdraw a queued follow-up", ref: "#221" },
        { glyph: "queued", word: "Blocked", title: "Drain follow-ups after a restart", ref: "#222" },
      ],
      inFlight: [{ glyph: "running", word: "Building", title: "Stream tool lines to the ticket tail", ref: "#215" }],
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

    review: {
      title: "Review the local diff",
      sub: "Not pushed · raise binds to this tip",
      raise: "Raise PR at a41c9e2",
      raised: "Raise queued at a41c9e2. The loop pushes and opens the draft PR on its next tick.",
    },

    request: {
      before: "The owner reviewed the local diff on cc/queue-follow-ups at a41c9e2 and left {n}. They are attached as review-comments.json.",
      after: "Address each comment and reply with what you changed. Nothing is pushed until the owner raises.",
      attachment: "~/.cc/runs/{run}/review-comments.json",
      why: "Add a comment or a note first.",
      sent: "Changes requested. #212 goes back to Building with your comments attached.",
    },

    notBuilt: "Queued follow-ups, withdrawing them and per-run result-card numbers have no backend yet.",
  };
})();
