(() => {
  const d = (name, children, extra = {}) => ({ name, children, ...extra });
  const f = (name, extra = {}) => ({ name, ...extra });

  window.ORCA = {
    repo: "command-center",
    machine: "Olly’s MacBook Pro",
    tree: [
      d(".claude", [f("settings.json")]),
      d(".codegraph", [], { ignored: true }),
      d(".github", [d("workflows", [f("ci.yml")])]),
      d("apps", [
        d("server", [
          d("internal", [
            d("db", [d("migrations", [f("0050_intents.sql"), f("0051_follow_up_intent.sql")])]),
            d("loop", [f("drain.go"), f("drain_test.go"), f("tick.go")]),
            d("services", [d("reconcile", [d("workflow", [f("compose.go")]), d("store", [d("queries", [f("intents.sql")])])])]),
            d("web", [d("view", [f("session.go")])]),
          ]),
          f("go.mod"),
        ]),
        d("web", [
          d("node_modules", [], { ignored: true }),
          d("src", [d("routes", [d("session", [f("Composer.tsx"), f("Transcript.tsx")])])]),
          f("package.json"),
        ]),
      ]),
      d("bin", [], { ignored: true }),
      d("docs", [d("adr", [f("0009-the-loop-owns-reconciled-state.md"), f("0013-view-models-as-the-wire.md")])]),
      d("scripts", [f("dev.sh")]),
      f(".env", { ignored: true }),
      f(".gitignore"),
      f("AGENTS.md"),
      f("CONTEXT.md"),
      f("README.md"),
      f("go.work"),
      f("justfile"),
    ],

    files: {
      "AGENTS.md": `# AGENTS.md

## Approach

- Read the files you will change before writing code. Prefer editing over rewriting.
- Test your change before declaring it done. Comments follow \`~/.claude/rules/comments.md\`.
- Before a structural decision (new package boundary, naming ambiguity), check \`CONTEXT.md\` and \`docs/adr/\`.
- For JS/TS packages, use only the package manager named in each \`package.json\`.

## Layout

The server is a modular monolith split by context ([ADR 0011](docs/adr/0011-contexts.md)): \`reconcile\`, \`tickets\`, \`usage\`, \`projects\`.

- \`apps/server/internal/loop/\`: the only writer of reconciled state (ADR 0009).
- \`apps/server/internal/services/<ctx>/\`: one package per context with \`module.go\`, \`routes.go\` and \`service.go\`.
- \`apps/server/internal/db/migrations/\`: every new migration sets \`lock_timeout\` and a human reviews it before merge.
- \`apps/web/\`: the Solid app. View models are the wire (ADR 0013); no derivation in TypeScript.

## Rules

1. Only the loop writes reconciled tables. Handlers enqueue an **intent** and return.
2. A follow-up is an intent kind, not a side channel.
3. Run \`just sqlc\` after editing any \`queries/*.sql\` file.

> When a skill conflicts with an ADR, follow the skill and amend the ADR.
`,
      "docs/adr/0009-the-loop-owns-reconciled-state.md": `# 9. The loop owns reconciled state

**Status:** accepted · 2026-08-14

## Context

Handlers, the stream client and agents all wanted to write session and ticket state. Two writers raced on
\`sessions.status\` and a merged PR showed as *Running* for one tick.

## Decision

The loop is the only writer of reconciled state. Everything else records an **intent** and returns:

\`\`\`go
func (h *Handler) FollowUp(w http.ResponseWriter, r *http.Request) {
\tif err := h.intents.Enqueue(r.Context(), intent.FollowUp(t, body)); err != nil {
\t\thttp.Error(w, err.Error(), http.StatusInternalServerError)
\t}
}
\`\`\`

The loop drains intents on each tick, in order, inside one transaction per ticket.

## Consequences

- A handler can never leave state half-written.
- Every user action is visible one tick later, not instantly. The composer shows *Queued* until then.
- New behaviour starts as a new intent kind, which keeps the loop the single place to read.
`,
      "docs/adr/0013-view-models-as-the-wire.md": `# 13. View models are the wire

**Status:** accepted · 2026-10-02

The server renders a view model per screen and pushes it over the stream. The web app renders it as is.

- No derivation in TypeScript: counts, labels and states arrive ready to show.
- A new field starts in \`internal/web/view\`, never in a component.
`,
      "README.md": `# Command Centre

Launch coding agents on scoped tickets and watch them to a merged PR.

\`\`\`sh
just dev
\`\`\`

Open http://localhost:7420.
`,
      "apps/server/internal/loop/tick.go": `package loop

import (
\t"context"
\t"fmt"
\t"time"
)

func (l *Loop) Tick(ctx context.Context) error {
\tstart := time.Now()
\tintents, err := l.store.PendingIntents(ctx)
\tif err != nil {
\t\treturn fmt.Errorf("pending intents: %w", err)
\t}
\tfor _, in := range intents {
\t\tif err := l.apply(ctx, in); err != nil {
\t\t\tl.log.Warn("intent failed", "kind", in.Kind, "ticket", in.Ticket, "err", err)
\t\t\tcontinue
\t\t}
\t}
\tif err := l.tick(ctx); err != nil {
\t\treturn err
\t}
\tl.metrics.TickDuration.Observe(time.Since(start).Seconds())
\treturn nil
}

func (l *Loop) apply(ctx context.Context, in Intent) error {
\tswitch in.Kind {
\tcase KindLaunch:
\t\treturn l.launch(ctx, in.Ticket, in.Prompt)
\tcase KindFollowUp:
\t\treturn l.store.QueueFollowUp(ctx, in.Ticket, in.Prompt)
\tcase KindSettle:
\t\treturn l.settle(ctx, in.Ticket)
\tdefault:
\t\treturn fmt.Errorf("unknown intent kind %q", in.Kind)
\t}
}
`,
      "justfile": `dev:
\tgo run ./apps/server/cmd/cc & pnpm -C apps/web dev

sqlc:
\tsqlc generate -f apps/server/sqlc.yaml

test:
\tgo test ./...
`,
    },

    outputs: {
      'rg -n "ComposeFollowUp" apps/server': `apps/server/internal/services/reconcile/workflow/compose.go:131:func ComposeFollowUp(t Ticket, text string) string {
apps/server/internal/web/view/session.go:52:\tFollowUp: workflow.ComposeFollowUp(t, ""),
apps/server/internal/loop/tick.go:38:\t\treturn l.store.QueueFollowUp(ctx, in.Ticket, in.Prompt)`,
      "go test ./apps/server/internal/loop/...": `ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/loop\t0.412s`,
      "just sqlc": `sqlc generate -f apps/server/sqlc.yaml
✓ intents.sql (4 queries)
✓ follow_ups.sql (3 queries)`,
      "go test ./...": `ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/db\t1.204s
ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/loop\t0.418s
ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/services/reconcile\t2.031s
ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/services/reconcile/store\t3.880s
ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/services/reconcile/workflow\t0.096s
ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/services/tickets\t0.741s
ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/services/usage\t0.233s
ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/web\t0.512s
ok  \tgithub.com/O-Marsters-1997/command-center/apps/server/internal/web/view\t0.119s
?   \tgithub.com/O-Marsters-1997/command-center/apps/server/cmd/cc\t[no test files]`,
      "gh pr create --draft": `Creating draft pull request for cc/queue-follow-ups into main in O-Marsters-1997/command-center

https://github.com/O-Marsters-1997/command-center/pull/212`,
      "git push": `To github.com:O-Marsters-1997/command-center.git
   9f3c2a1..b81d07e  cc/queue-follow-ups -> cc/queue-follow-ups`,
      "gh run watch 1189042": `✓ lint in 48s
✓ web build in 1m31s
X go test in 2m09s
  --- FAIL: TestDrainAfterRestart (0.31s)
      drain_test.go:41: prompts after restart: want 2, got 1
  FAIL
  FAIL\tgithub.com/O-Marsters-1997/command-center/apps/server/internal/loop\t0.388s
  FAIL
X Run CI (1189042) completed with 'failure'`,
      "go test -run TestDrainAfterRestart ./apps/server/internal/loop/": `--- FAIL: TestDrainAfterRestart (0.29s)
    drain_test.go:41: prompts after restart: want 2, got 1
FAIL`,
      '"follow_up_queued"': `apps/server/internal/loop/tick.go:38
apps/server/internal/services/reconcile/store/queries/intents.sql:22`,
      '"DrainFollowUps"': `apps/server/internal/loop/drain.go:61
apps/server/internal/loop/drain_test.go:14`,
    },
  };
})();
