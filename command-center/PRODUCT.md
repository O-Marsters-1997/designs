# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One developer, the owner. They scope work into GitHub tickets and hand the
tickets to factories. Mostly at a desk. They also check in from a phone to
answer a parked ticket, approve a plan, review a diff or raise a PR. Some
tickets on the board belong to other people. The "yours" split exists for
them. It is not a team product.

## Product purpose

Command Centre is the control plane for factories. A factory is a fixed list
of steps (agent steps and command steps) identified by its hash. Command
Centre runs factories over a ticket DAG, delivers each Built ticket as a PR,
and shows the owner how each factory version performs so they can tune it.

The owner talks to agents synchronously in herdr. Command Centre does not
host live chat, terminals or process monitors. When a factory needs the owner
it parks the ticket with a reason or a question, and the owner answers in
Command Centre.

Success is the owner keeping several features moving across projects while
reading only what needs them, and knowing which factory hash to keep.

## Positioning

Other parallel-agent tools treat sessions as independent chats. Command
Centre knows the dependency DAG and the factory behind every ticket. It
launches a ticket when its blockers merge, says which ticket unlocks which,
and compares two factory hashes on spend, fix rounds and park rate.

## Operating context

- A heavy day is 2 or 3 projects, 2 to 4 features in flight, and under 10 tickets building.
- Each ticket builds in its own git worktree. A factory never pushes or opens
  a PR. Delivery does that, automatically or when the owner raises by hand.
- Spend is a share of the five-hour and weekly model windows, shown as meters.
  The UI never shows dollars.
- The app lives in `~/Documents/coding/ai-development/command-center`. Its
  ADRs are the source of truth for states and verbs.

## Capabilities and constraints

- Ticket states (ADR 1) are Blocked, Ready, Building, Built, Awaiting raise,
  In review, Parked and Settled.
- A planner turns a spec into a proposed DAG. The owner approves or revises
  the plan before any ticket is filed.
- Factories bind at feature, project or repo level, falling back to the
  default. The hash is fixed at launch.
- The owner reviews the local diff before a manual raise. Raise binds to the
  reviewed SHA. Request changes sends the ticket back to Building with the
  comments attached.
- Destinations are Home, Queue, Tickets, Factories, Insights, Projects,
  Activity and Settings, plus the ticket and feature pages.

## Evidence on hand

- The prototype (`index.html`) shows the app after the herdr split. The app
  is mid-migration and lags it.
- Other projects and features in the prototype are illustrative and must stay
  labelled as such outside it.

## Product principles

1. Attention first. A parked ticket outranks a building one.
2. The feature is the unit of launch, the ticket is the unit of delivery, and
   the factory hash is the unit of tuning.
3. Dependencies are always shown. Blocked work says what it waits on.
4. Every unblocking action works from a phone.
5. Quiet while factories work. Loud only when a human has to act.
6. Synchronous agent work belongs in herdr, not here.
