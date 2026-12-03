# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One developer (the owner) who scopes work into GitHub tickets and hands them
to coding agents. Mostly at a desk; also checks in from a phone to see what
is running and to unblock agents (resolve, re-run, review, launch on unlock).
Some tickets on the board belong to other humans; the "yours" split exists
for that, not for a team.

## Product Purpose

Command Centre launches coding agents on scoped tickets and watches them to a
merged PR. Tickets are grouped into features, and features carry dependency
stacks, so launching a feature means many agents running in waves as
blockers merge. Success is the owner keeping several features moving across
projects at once without losing track of which agent needs them.

## Positioning

Other parallel-agent tools treat sessions as independent chats. Command
Centre knows the dependency stack: it can say which ticket unlocks which,
launch tickets the moment their blockers merge, and show a whole feature's
wave progress across repos.

## Operating Context

- A heavy day: 2–3 projects, 2–4 features running, under 10 live agents.
- Agents run in git worktrees per ticket, open PRs, and wait on required checks.
- Usage is bounded by five-hour and weekly model limits, shown as meters.
- Existing app: Go templates + htmx, with Solid islands for the dependency
  graph and the launch modal (`~/Documents/coding/ai-development/command-center`).

## Capabilities and Constraints

- Ticket states: blocked, running, checking, push_pending, review_me,
  conflicts_with_main, merged (plus failed runs and failing checks).
- Verbs: launch, launch on unlock, kill, resolve, refresh, re-run,
  remove-worktree.
- Destinations beyond the board: dependency graph, insights (spend per merged
  ticket), repos.
- Open: whether agents can ask the owner questions mid-run (no "awaiting
  input" state exists today).

## Evidence on Hand

- Demo fixtures: `data/graph.json`, `data/candidates.json` (billing feature,
  acme/web and acme/api, 12 tickets).
- Current UI captures in `screens/`.
- Other projects and features used in prototypes are illustrative and must
  stay labelled as such outside prototypes.

## Product Principles

1. Attention first: what needs the owner outranks what is merely running.
2. The feature is the unit of launch; the ticket run is the unit of work.
3. Dependencies are shown, never hidden — blocked work says what it waits on.
4. Every unblocking action works from a phone.
5. Quiet while agents work; loud only on state changes that need a human.

## Provenance

Formalized by Open Design from candidate 9aecb877-110e-4e61-baa8-9fcad813eec8.
