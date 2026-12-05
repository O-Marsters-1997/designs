# Reader hi-fi: notes for the DESIGN.md rewrite

The high-fidelity Reader design for the whole app. Open `index.html`. It is a harness that reaches every page and state at 1440 and 390 wide. Inside the prototype, `?` shows the key sheet and `T` shows the live token sheet.

`explore/session-v2/` is untouched and stays as the reference.

## Files

| File | What it is |
|---|---|
| `index.html` | Harness: every page and state, width 1440/390, scope, Tokens |
| `styles.css` | The one stylesheet: tokens in `:root`, then shell, session, page primitives, then each page |
| `shell.js`, `shell-data.js` | The shared shell (one implementation on every page): rail, scope menu, nav, limits, ⌘K palette, key sheet, menus, dialogs, toasts, token sheet, global keys |
| `session.html`, `app.js`, `data.js` | Session page (transcript, needs-you card, composer, details panel, review mode) |
| `<page>.html`, `pages/<page>.js`, `data/<page>.js` | One per page. `data/<page>.js` is that page's view model (`window.VIEW.<page>`) |

## Tokens

All colours are oklch with hue 90 (warm grey) except the accent, at 276. There is no dark mode (ADR 1). The names port straight to Tailwind v4 `@theme`.

### Surfaces

| Token | Value | Use |
|---|---|---|
| `--canvas` | `oklch(0.99 0.005 90)` | Page ground |
| `--panel` | `oklch(0.998 0.002 90)` | Details panel, overlays docked to the page |
| `--rail-bg` | `oklch(0.975 0.005 90)` | Rail and review file tree |
| `--raised` | `oklch(0.998 0.002 90)` | Composer, needs-you card, result cards, lists, boxes |
| `--overlay` | `oklch(0.998 0.002 90)` | Menus, dialogs, palette |
| `--bubble-bg` | `oklch(0.962 0.005 90)` | Owner's message bubbles |
| `--code-bg` | `oklch(0.955 0.005 90)` | Inline code |
| `--scrim` | `oklch(0.2 0.01 90 / 0.18)` | Behind dialogs and sheets |

### Greys

| Token | Value | Use |
|---|---|---|
| `--fg` | `oklch(0.23 0.005 90)` | Primary text |
| `--fg-2` | `oklch(0.39 0.005 90)` | Secondary text, rail rows |
| `--muted` | `oklch(0.51 0.005 90)` | Labels, quiet controls |
| `--meta` | `oklch(0.555 0.005 90)` | Counts, timestamps, feature labels |
| `--border` | `oklch(0.915 0.005 90)` | Container hairlines |
| `--border-soft` | `oklch(0.94 0.005 90)` | Row separators, section rules |
| `--border-strong` | `oklch(0.86 0.005 90)` | Hover borders, meter track fill |
| `--hover` | `oklch(0.955 0.005 90)` | Row and control hover; meter track |
| `--selected` | `oklch(0.94 0.005 90)` | Current rail row, current nav, selected tab |

### Your move (indigo means "you act here" and nothing else)

| Token | Value | Use |
|---|---|---|
| `--accent` | `oklch(0.56 0.15 276)` | Primary buttons, needs-you glyph, unread dot, focus ring |
| `--accent-hover` | accent mixed with 8% black | Primary hover |
| `--accent-on` | `oklch(0.995 0.001 90)` | Text on the accent |
| `--accent-soft` | accent at 8% on raised | Soft accent ground |
| `--accent-line` | accent at 40% on raised | Needs-you card border, focus ring |
| `--accent-ink` | accent mixed with 30% fg | Accent-coloured text (state word on the card, Replying-to chip) |
| `--s-attention-soft` | accent at 7% on raised | Needs-you tint, Replying-to chip, prompt note |

### State (only through the glyph family, ADR 14)

| Token | Value | Use |
|---|---|---|
| `--s-running` | `oklch(0.76 0.15 75)` | Running, checking and push-pending glyphs |
| `--s-done` | `oklch(0.6 0.14 155)` | Merged glyph, done meters, viewed tick |
| `--s-failed` | `oklch(0.6 0.2 27)` | Failed glyph, danger, the limit meter at 80% or more |
| `--s-failed-soft`, `--s-failed-line`, `--s-failed-ink` | mixes of failed | Failed card tint, border, text |
| `--s-queued` | `oklch(0.72 0.005 90)` | Queued, blocked, ready and armed glyphs |
| `--add`, `--del`, `--add-soft`, `--del-soft` | done or failed mixed toward fg or raised | Diff lines and diffstats |

### Charts

| Token | Value | Use |
|---|---|---|
| `--chart-1` | `var(--fg-2)` | Main series |
| `--chart-2` | `oklch(0.72 0.005 90)` | Comparison series |
| `--chart-3` | `var(--accent)` | Only the series the owner is acting on (e.g. #212 arriving from the panel) |
| `--chart-grid` | `var(--border-soft)` | Gridlines |

### Shape and depth

| Token | Value | Use |
|---|---|---|
| `--radius` | 10px | Cards, lists, dialogs, panel |
| `--radius-sm` | 6px | Buttons, inputs, rows, menus |
| `--radius-xs` | 4px | kbd, flags, segmented thumbs, brand mark |
| `--shadow-raised` | ring + 1px + 8/24 blur | Raised things in the flow: composer, needs-you card, result cards, file cards |
| `--shadow-overlay` | ring + 2px + 24/56 blur | Panel, menus, dialogs, toasts |
| `--focus` | 2px raised gap, then 2px accent-line | The single focus ring |

### Type

| Token | Value | Use |
|---|---|---|
| `--font`, `--font-mono` | Inter variable; JetBrains Mono variable (local woff2) | Mono only for paths, SHAs, tool calls, diffs and log lines |
| `--text-xs` | 11.5px | Mono targets, paths |
| `--text-sm` | 12px | Meta, counts, section asides |
| `--ui-size` | 13px | All UI text: rail, tables, buttons |
| `--text-md` | 14px | Inbox item titles, phone rows |
| `--read-size` / `--read-lh` | 15px / 1.7 | Transcript prose and bubbles |
| `--title-size` | 15px | Page and session titles |
| `--display-size` | 22px | KPI numbers only |

### Space and size

| Token | Value | Use |
|---|---|---|
| `--space-1` … `--space-8` | 4, 8, 12, 16, 24, 32px | Rhythm on a 4px grid |
| `--row-h` | 32px | Collapsed rail rows, group heads |
| `--bar-h` | 52px | Header bars |
| `--btn-h` | 32px | Buttons (44px on phone) |
| `--rail-w` | 264px (56px collapsed) | Rail |
| `--panel-w` | 400px | Details panel and graph node panel (bottom sheet on phone) |
| `--col-w` | 784px | Transcript reading column, `.page-inner.is-reading` |
| `--page-w` | 1120px | Page content max width |
| `--tree-w` | 264px | Review file tree |
| `--gutter`, `--pad-x`, `--para-gap`, `--rg-gap` | 36, 32, 18, 14px | Session rhythm |

### Motion

| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 120ms | Hover, press, menus |
| `--dur-base` | 180ms | Folds, panel, arrive and leave |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | Everything |
| `--pulse` | 1100ms | The one loud moment: a row entering Needs you pulses its tint once |

Everything stops under `prefers-reduced-motion`.

## Components: shell and session

| Component | Kobalte primitive or element | Notes |
|---|---|---|
| Rail | `<aside>` + `<nav>`; group heads are a **Collapsible** | Groups: Needs you, Running, Queued, Done (collapsed). Glyph-collapse with `[` |
| Rail row | `<a>` | Two lines: glyph, title, trail (elapsed, unread dot, PR, Armed/Blocked), then the feature label |
| Scope switcher | **DropdownMenu** with `RadioItem`s | All projects + each project; ⌘0–⌘3; footer link to Projects |
| Nav link | `<a aria-current="page">` | Icon, label and a server badge (needs count, queued count, refused) |
| Limits | `<div>` + meter (**Progress** if you want the role) | Five-hour and weekly, in the rail foot |
| ⌘K palette | **Dialog** + **Combobox** (listbox in a dialog) | Sessions, features, repos, pages |
| Key sheet | **Dialog** | "Anywhere" plus the page's own keys |
| Verbs menu | **DropdownMenu** | Sections; unavailable verbs show disabled with their reason (Raise PR: "PR #212 exists", Disarm: "Nothing armed"); queued verbs read "Queued" |
| Confirm | **AlertDialog** | The server's text plus what is at risk (`pgid 48213`, worktree path) |
| Toast | **Toast** (`role=status`) | Every queued verb says the loop acts on its next tick |
| Session header | `<header>` | Title, glyph and word; repo / branch / worktree / age in mono; Review with count; details toggle; verbs |
| Tool row and fold group | **Collapsible** | Folds to "Read 6 files, ran 2 commands" with the last two lines showing |
| Run result card | **Collapsible** | Duration · tool calls · cost, final message, diffstat, files, PR chip, Show run |
| User bubble | `<div>` | Queued follow-up: outlined, "Queued for when this run ends", Withdraw |
| Needs-you card | `<section>` + **Button**s | Tones: attention (indigo tint), failed (red tint), quiet (settling) |
| Composer | `<form>` + **TextField** (textarea) | Replying-to chip; model and effort chips are **DropdownMenu** `RadioGroup`s; send is a **Button** |
| Details panel | **Dialog** (non-modal overlay) + **Tabs** | Overview / Diff; a bottom sheet on phone |
| Stat grid | `<dl>` | 2×2 in the panel |
| Checks, runs tables | `<table>` | A runs row opens its result card |
| Review | `<div>` | Tree (`<nav>`, file **Button**s) + diff cards (**Collapsible**) + dock |
| Viewed | **ToggleButton** (`aria-pressed`) | Ticks off and dims in the tree |
| Line comment | `<textarea>` in a thread | C on the focused line; Edit / Delete |
| Request changes | **Dialog** | Previews the prompt and the attachment JSON; model and effort chips |
| Phone file pager | `<nav>` + **Button**s | Previous / next file and "2 of 6" |

## Departures from direction.md

| Decision | What changed | Why |
|---|---|---|
| 8b Rail row (one line) | Rows are two lines: the title and trail, then the feature label beneath. They are 44px instead of 32px; collapsed glyph rows stay 32px | At 264px one line could not hold a title and a feature label. Both were cut to slivers ("Talk to a r…", "Co"). Two lines keep the 264px rail and show both whole |
| Rail top | The brand line became the scope switcher (brand mark + project name + chevron) | PRODUCT.md puts scope in the rail's scope menu. A brand line that does nothing wastes the top slot |
| Rail nav | A vertical icon nav (Home, Factory, Tickets, Insights, Projects), with Activity, Logs, Shortcuts and the two limit meters in the rail foot | The horizontal text links had no current state and no room for five destinations, and they vanished in glyph-collapse. Icons survive collapse |
| Phone home | On every page except the session, the page itself is home and the menu button opens the rail. The session keeps "rail is home" | Home now *is* the needs-you inbox with bigger actions than a rail row, so it serves decision 11's intent better than the rail |
| Header | Content fades under the header (a 16px mask) instead of meeting a hard edge | The hard cut made result cards look clipped |
| Charts stay on Insights | Activity keeps Signal's per-run memory chart | It is in the Activity inventory. Moving it to Insights is the alternative; owner's call |
| Syncing repo | Shown in a plain box, not a tinted banner | Tints are only for needs-you and failed. `.banner` now defaults to a neutral tone |
| Stage share on Insights | Alternating greys, not a categorical palette | Grey-first charts. Identity comes from labels, the tooltip and the hidden table |

## Pages

Every page shares the shell and the same skeleton: `.page` > `.ph` header > `.ph-tabs` > `.page-scroll` > `.page-inner`. Each view model also covers scope `all` and each project.

| Page | Route (prototype) | What it holds |
|---|---|---|
| Session | `session.html?state=needs\|running\|failed\|done`, `&mode=review`, `&panel=overview\|diff`, `&raw=1` | As settled in direction.md, polished |
| Home | `home.html` | Needs-you inbox: each item has a reason and actions, and only the top item's first action is indigo. Also Running (with each run's last tool line), Up next (armed, blocked, ready), Usage, Features in flight and Recently merged |
| Factory | `factory.html?tab=queue\|pipeline`, `&usage=high` | Queue tab: slots, Up next in order, Waiting on blockers, Waves by feature, slot list. Pipeline tab: Signal's stage columns, with filter chips and group-by lanes. Pause and resume launching are queued intents |
| Tickets | `tickets.html` | Tabs by state; group by state or feature; search; every row's verbs per state; bulk launch and arm |
| Feature | `feature.html?id=…&view=graph\|board\|waves&node=…&launch=1` | **The dependency graph:** an SVG DAG in wave columns. Edges are solid when merged and dashed while waiting. Hovering a node traces its path. Arrows and J/K move between nodes, and a node opens a 400px details panel (a sheet on phone). On phone the graph becomes a list per wave with "Waits on" lines. Also the Board and Waves tabs and the launch dialog |
| Launch dialog | `feature.html?launch=1` | Launch-now and arm-for-later sections, dependency refusals, a slots and five-hour preview, a wave timeline, model and effort chips, extra context, and the server's summary ("Launches 1 now, arms 1 for later") |
| Insights | `insights.html?range=24h\|7d\|30d&ticket=212` | KPI row; cost over time (#212 in accent when arriving from the session panel); per merged ticket (dots + median); rework; limits; stage share; merged-tickets table; parked runs, failing jobs, conflict hotspots, should-have-been-stacked |
| Projects | `projects.html`, `?repo=acme/web` | Refused-repo banner (acme/legacy-admin) with the fix; Track a repo; projects with their repos and states; repo detail with its checks, tickets, worktrees, protected paths, settings and features to import |
| Activity | `activity.html?outcome=…` | In-progress intents (withdraw or cancel), filters, feed grouped by day with expandable steps, memory chart |
| Logs | `logs.html?source=loop\|session\|server` | Under the session's raw-log pattern: mono JSON with dimmed keys, filter, level toggle, Follow switch, "Jump to latest", live tail, empty states |

## Components: pages (beyond the shell and session)

| Component | Kobalte primitive or element |
|---|---|
| Page tabs (Tickets states, Feature Graph/Board/Waves, Factory Queue/Pipeline, Logs sources, Activity outcomes) | **Tabs** |
| Range, group-by, metric, level, time toggles (`.seg`) | **ToggleGroup** |
| Filter chips (Factory pipeline) | **ToggleButton** |
| Feature switcher, Change feature, row menus, Move to project, Action and Feature filters, session picker | **DropdownMenu** (radio items where it is a choice) |
| Launch dialog, New project, Rename | **Dialog** with **TextField** and **Checkbox** |
| Kill, Disarm, Remove worktree, Stop tracking, Delete project, Withdraw, Cancel | **AlertDialog** |
| Graph node details | **Dialog** (non-modal overlay; a sheet on phone) |
| Follow (Logs) | **Switch** |
| Bulk select, launch picks | **Checkbox** |
| Activity row, pipeline lanes, "Already in flight" | **Collapsible** |
| GitHub repo search | **TextField**, or **Combobox** if it needs keyboard picking |
| Refusal and refused-repo banners | `role=alert` element (Kobalte **Alert**) |
| Inbox item, list row, KPI row, box, tables, charts, graph | Plain elements and SVG |

## New view-model fields

The tables below list only what Signal's view models don't already carry. Every label, count and state word is a server field (ADR 13).

### Shell (every page)

| Field | Type | Example |
|---|---|---|
| `scopes[]` | `{id, name, key, running}` | `{id: "acme", name: "acme", key: "⌘2", running: "2 running"}` |
| `nav[].badge[scope]` | string | Home `"2"`, Factory `"2 queued"`, Tickets `"16"`; Projects warning `"1 refused"` |
| `limits[]` | `{label, pct, value, reset}` | `{label: "Five-hour", pct: 62, value: "62%", reset: "Resets in 1h 48m"}` |
| `rail.groups[].rows[]` | `{id, project, title, feature, glyph?, trail{text?, unread?}}` | Trail text is elapsed, `#212`, `Armed`, `Blocked` or `Checks` |
| `rail.doneCount[scope]` | number | `9` |
| `palette[]` | `{kind, glyph, title, meta, href}` | Sessions, features, repos, pages |

### Session

| Field | Example |
|---|---|
| `run.card{duration, toolCalls, cost, final, diffstat, files}` per finished run | `42m · 21 tool calls · $2.61` (prototype-only: per-run numbers) |
| `queued[]` follow-ups, and `composer.queuedHint` | `Queued for when this run ends` (prototype-only: no backend) |
| `verbTable[k].section`, `.unavailable`, `.why` | Raise PR: `"PR #212 exists"`; Disarm: `"Nothing armed"` |
| `verbTable[k].confirm{title, body, risk, action}` | `risk: ["pgid", "48213"]` |
| `stats[]`, `tools[]`, `stages[]`, `stack{…}` | Panel numbers |
| `insightsLink` | `Cost over time on Insights` → `insights.html?ticket=212` |

### Pages

Full shapes are in each `data/<page>.js`. The fields new to the server are:

- **Home:**
  - `sub[scope]` and `counts.{needs,running,next}[scope]`
  - `needs[]`: `{glyph, word, ref, title, reason, meta[], actions[{label, act}]}`
  - `running[]`: `{tail, elapsed, cost, unread}`
  - `next[]`: `{word, detail}`
  - `usage.spend{value, sub}`, `features[]{line, pct, running}`, `merged[]{meta}`
  - `empty.*` copy
- **Factory:**
  - `sub`, `kpis` and `launchReady`, each per scope
  - `queue.rows[{id, pos, line}]`
  - `slots{aside, ids, free, pct}`
  - `paused{you, usage}`
  - `counts[key]{total, n, more, oldest}`, `lanes[by][]`, `chips[kind][]`
  - Per ticket: `{stage, time, turn, last}`
- **Feature:**
  - `sub`, `pct`, `facts`, `summary[[glyph, text]]`
  - `waves[{name, glyph, word, line, note, tickets[]}]`
  - Per ticket: `{col, line, trail, reason, pr, checks, blockedBy[], unlocks[], verbs[], launch, armed, risk, requires[], refusePick, refuseClear, then}`
  - `launch{summary, button, slots, preview[[when, what]], flight[], empty}`
- **Tickets:**
  - Per ticket: `{tab, glyph, word, reason, pr, age, select, verbs[{label, kind, queued, confirm, next}]}`
  - `counts[tab][scope]`, `features[{line}]`, `tabs[].empty`
- **Projects:**
  - Per repo: `{state, glyph, word, status, counts, wtCount, sync, banner, checks[], worktrees[], protected[], settings[], offers[]}`
  - `importError`, `search.results[]`, `removeRisk`
- **Activity:**
  - Per event: `{day, time, verb, auto, glyph, outcome, detail, dur, trail[[offset, step]], peak, peakWarn}`
  - `counts[scope][outcome]`, `days[].counts`
  - `progress.items[{action}]`
  - `memory.series[range]`
- **Insights:**
  - `byRange[range][scope]`: `kpis`, `cost{bars, yTicks, ticket}`, `perTicket[]`, `rework[]`, `bands`, `stages`, `merged.rows[]`, `parks`, `jobs`, `hotspots`, `pairs`
  - `ticket{…}` for the session link
- **Logs:**
  - `sources[]`, `levels`
  - Per source: `{lines[{at, level, project, fields}], live[]}`
  - `sessions[{ref, title, glyph, word}]`
  - A stream of new lines

## Prototype-only (no backend yet)

- These need new server state:
  - **Queued follow-ups and withdrawing them:** an intent the loop drains when a run ends (`compose.go:137`).
  - **Per-run numbers on result cards:** needs run boundaries.
  - **The unread dot:** needs a per-session last-seen marker.
- **The loop's tick:** faked everywhere with a 1.2s delay. Counts in headers, KPIs, tabs and slots don't update after a verb; the server would push a new view.
- **Client-side counts:** two labels are counted from the owner's checkbox selection, against the spirit of ADR 13:
  - Tickets' bulk bar, "Launch 1 ready · arm 2 blocked"
  - the launch dialog's summary for a non-default selection

  The server's launch preview should answer both.
- **Graph layout and path highlight:** computed in the client from `blockedBy` and `unlocks` and the wave lists. That is layout, not a label; the server could also send positions.
- **Insights and Activity fixtures:** these compute their medians, ticks and counts once, at load, standing in for the server. The page scripts only scale and render.
- **Not queued:** project rename, move, create and delete save immediately as owner config, not loop intents. Confirm that's right.
- **Disarm and Raise PR:** in the session they show in the verbs menu, disabled with the reason, because the fixture has nothing armed and its PR exists. On Home, Factory and Feature, Disarm is live for #218.

## Open questions for the owner

1. **Two-line rail rows:** these replace decision 8b's single line. Keep them?
2. **Activity's memory chart:** keep it there, or move it to Insights?
3. **Project config:** should rename, move, create and delete be queued intents like every other verb?
4. **Usage-high state:** `?usage=high` changes Factory and the launch dialog, but the rail meters still read 62% in that state.
5. **A shell scope setter:** the shell has no way to set scope from a deep link, so `feature.html?id=billing` shows Billing under the command-center scope until you change it.
