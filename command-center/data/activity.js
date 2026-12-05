(() => {
  window.VIEW = window.VIEW || {};
  const SCOPES = ["all", "command-center", "acme", "job-scraper"];
  const NOW = Date.UTC(2026, 11, 4, 15, 0);
  const MAX_GB = 32;
  const pad = (n) => String(n).padStart(2, "0");
  const hm = (ms) => { const d = new Date(ms); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
  const day = (ms) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(ms).getUTCDay()];

  const RANGES = { "1h": [60, 60, 15], "6h": [72, 300, 60], "24h": [96, 900, 180], "7d": [84, 7200, 1440] };
  const memory = Object.fromEntries(Object.entries(RANGES).map(([id, [n, step, tickMin]]) => {
    const ms = step * 1000;
    const end = NOW - ms;
    const bars = Array.from({ length: n }, (_, i) => {
      const start = end - (n - 1 - i) * ms;
      const k = start / ms;
      const gb = Math.max(0.4, 6 + 3.4 * Math.sin(k / 9) + 2.2 * Math.sin(k / 3.3) + (k % 41 === 0 ? 20 : 0));
      const pct = Math.min(100, Math.round((gb / MAX_GB) * 100));
      return { label: `${day(start)} ${hm(start)}–${hm(start + ms)}`, value: `${gb.toFixed(1)} GB`, pct, over: pct >= 90 };
    });
    const ticks = bars.map((b, i) => [i, end - (n - 1 - i) * ms]).filter(([, s]) => {
      const d = new Date(s);
      const mins = d.getUTCHours() * 60 + d.getUTCMinutes();
      return mins % tickMin === 0;
    }).map(([i, s]) => ({ at: +((i / n) * 100).toFixed(2), label: id === "7d" ? day(s) : hm(s) }));
    return [id, { bars, ticks }];
  }));

  const TRAIL = {
    act: (picked, done, outcome = "Done") => [["+0s", "Queued"], [picked, "Picked up"], [done, outcome]],
    run: (picked, ran, done, outcome) => [["+0s", "Queued"], [picked, "Picked up"], [ran, "Running"], [done, outcome]],
  };

  const F = { talk: "Talk to a running agent", pickers: "Composer pickers", unread: "Rail unread", usage: "Usage meters", billing: "Billing", testing: "Testing abstractions" };
  const E = (o) => ({ auto: false, dur: "", peak: "", trail: [], ...o, feature: F[o.f], featureHref: `feature.html?id=${o.f}`, outcome: { done: "Done", failed: "Failed", withdrawn: "Withdrawn", attention: "Needs you" }[o.glyph === "queued" ? "withdrawn" : o.glyph] });
  const events = [
    E({ id: "e1", day: "today", time: "14:58", project: "command-center", f: "talk", verb: "Question", glyph: "attention", ref: "#212", title: "Queue follow-ups while a run is going", detail: "Asks: combine two queued follow-ups into one prompt, or send them in order?", href: "session.html?state=needs" }),
    E({ id: "e2", day: "today", time: "14:56", project: "command-center", f: "unread", verb: "Launch", glyph: "done", ref: "#216", title: "Persist a last-seen marker per session", detail: "Agent started in cc-216-persist-last-seen", dur: "3s", trail: TRAIL.act("+2s", "+3s") }),
    E({ id: "e3", day: "today", time: "14:54", project: "job-scraper", f: "testing", verb: "Launch", glyph: "done", ref: "#41", title: "Adopt RunGolden across source adapters", detail: "Agent started in js-41-adopt-rungolden", dur: "2s", trail: TRAIL.act("+1s", "+2s") }),
    E({ id: "e4", day: "today", time: "14:54", project: "command-center", f: "pickers", verb: "Checks", glyph: "done", auto: true, ref: "#214", title: "Pick the default effort per repo", detail: "3 of 3 checks passed. PR #214 is ready for review." }),
    E({ id: "e5", day: "today", time: "14:51", project: "acme", f: "billing", verb: "Refresh", glyph: "failed", ref: "acme/web#1", title: "Wire the config loader", detail: "Conflicts with main: main moved 3 commits since PR #4 opened.", dur: "4s", trail: TRAIL.act("+2s", "+4s", "Failed") }),
    E({ id: "e6", day: "today", time: "14:48", project: "command-center", f: "talk", verb: "Launch", glyph: "done", auto: true, ref: "#215", title: "Stream tool lines to the session tail", detail: "Armed launch: #208 merged.", dur: "3s", trail: TRAIL.act("+2s", "+3s") }),
    E({ id: "e7", day: "today", time: "14:46", project: "acme", f: "billing", verb: "Checks", glyph: "done", auto: true, ref: "acme/api#12", title: "Retry the metrics endpoint", detail: "1 of 1 checks passed. PR #3 is ready for review." }),
    E({ id: "e8", day: "today", time: "14:40", project: "command-center", f: "pickers", verb: "Push", glyph: "done", auto: true, ref: "#214", title: "Pick the default effort per repo", detail: "Pushed 3 commits and opened PR #214.", dur: "6s", trail: TRAIL.act("+1s", "+6s") }),
    E({ id: "e9", day: "today", time: "14:33", project: "command-center", f: "pickers", verb: "Launch", glyph: "done", ref: "#217", title: "Drop the worktree picker", detail: "Agent started in cc-217-drop-worktree-picker", dur: "2s", trail: TRAIL.act("+1s", "+2s") }),
    E({ id: "e10", day: "today", time: "14:29", project: "job-scraper", f: "testing", verb: "Checks", glyph: "failed", auto: true, ref: "#43", title: "Extract the transport recorder helper", detail: "go test ./queue/... and lint failed on PR #19." }),
    E({ id: "e11", day: "today", time: "14:12", project: "job-scraper", f: "testing", verb: "Checks", glyph: "done", auto: true, ref: "#42", title: "Share the failing-store doubles", detail: "6 of 6 checks passed. PR #18 is ready for review." }),
    E({ id: "e12", day: "today", time: "14:08", project: "job-scraper", f: "testing", verb: "Re-run", glyph: "done", ref: "#43", title: "Extract the transport recorder helper", detail: "Run finished with 2 commits after 6m 12s.", dur: "6m 15s", peak: "Peak memory 3.1 GB", trail: TRAIL.run("+2s", "+3s", "+6m 15s", "Done") }),
    E({ id: "e13", day: "today", time: "14:00", project: "command-center", f: "talk", verb: "Merge", glyph: "done", ref: "#205", title: "Result card per run", detail: "PR #205 merged into main by you." }),
    E({ id: "e14", day: "today", time: "13:45", project: "acme", f: "billing", verb: "Launch", glyph: "done", ref: "acme/web#2", title: "Wire the metrics endpoint", detail: "Agent started in cc-2-wire-metrics", dur: "3s", trail: TRAIL.act("+2s", "+3s") }),
    E({ id: "e15", day: "today", time: "13:20", project: "acme", f: "billing", verb: "Retry push", glyph: "queued", ref: "acme/api#11", title: "Add the config loader", detail: "Superseded by a newer push.", dur: "40s", trail: TRAIL.act("+0s", "+40s", "Withdrawn") }),
    E({ id: "e16", day: "today", time: "13:10", project: "command-center", f: "pickers", verb: "Arm", glyph: "done", ref: "#218", title: "Model chip defaults from the session", detail: "Launches when #217 merges.", dur: "1s", trail: TRAIL.act("+1s", "+1s") }),
    E({ id: "e17", day: "today", time: "12:58", project: "acme", f: "billing", verb: "Push", glyph: "done", auto: true, ref: "acme/api#11", title: "Add the config loader", detail: "Pushed 2 commits and opened PR #2.", dur: "5s", trail: TRAIL.act("+1s", "+5s") }),
    E({ id: "e18", day: "today", time: "12:00", project: "command-center", f: "talk", verb: "Merge", glyph: "done", ref: "#201", title: "Run boundaries in the transcript view", detail: "PR #201 merged into main by you." }),
    E({ id: "e19", day: "today", time: "11:45", project: "acme", f: "billing", verb: "Remove worktree", glyph: "done", ref: "acme/api#5", title: "Wire the export job", detail: "Removed cc-5-wire-export-job.", dur: "1s", trail: TRAIL.act("+0s", "+1s") }),
    E({ id: "e20", day: "today", time: "11:40", project: "acme", f: "billing", verb: "Merge", glyph: "done", ref: "acme/api#5", title: "Wire the export job", detail: "PR #1 merged into main by you." }),
    E({ id: "e21", day: "yesterday", time: "17:30", project: "command-center", f: "talk", verb: "Merge", glyph: "done", ref: "#208", title: "Raw-log filter", detail: "PR #208 merged into main by you." }),
    E({ id: "e22", day: "yesterday", time: "16:05", project: "command-center", f: "pickers", verb: "Merge", glyph: "done", ref: "#199", title: "Effort chip in the composer footer", detail: "PR #199 merged into main by you." }),
    E({ id: "e23", day: "yesterday", time: "15:22", project: "job-scraper", f: "testing", verb: "Kill", glyph: "done", ref: "#41", title: "Adopt RunGolden across source adapters", detail: "Stopped at your request. 0 commits kept.", dur: "2s", trail: TRAIL.act("+1s", "+2s") }),
    E({ id: "e24", day: "yesterday", time: "15:10", project: "command-center", f: "usage", verb: "Merge", glyph: "done", ref: "#81", title: "Weekly limit meter", detail: "PR #28 merged into main by you." }),
    E({ id: "e25", day: "yesterday", time: "14:58", project: "job-scraper", f: "testing", verb: "Launch", glyph: "failed", auto: true, ref: "#41", title: "Adopt RunGolden across source adapters", detail: "No commits after this run's baseline.", dur: "24m 14s", peak: "Peak memory 7.6 GB, near this machine's limit", peakWarn: true, trail: TRAIL.run("+3s", "+4s", "+24m 14s", "Failed") }),
    E({ id: "e26", day: "yesterday", time: "14:40", project: "command-center", f: "usage", verb: "Merge", glyph: "done", ref: "#80", title: "Five-hour window meter", detail: "PR #27 merged into main by you." }),
    E({ id: "e27", day: "yesterday", time: "11:02", project: "acme", f: "billing", verb: "Cancel", glyph: "queued", ref: "acme/web#2", title: "Wire the metrics endpoint", detail: "Cancelled before it started.", dur: "12s", trail: TRAIL.act("+0s", "+12s", "Withdrawn") }),
    E({ id: "e28", day: "mon", time: "10:15", project: "acme", f: "billing", verb: "Follow-up", glyph: "done", ref: "acme/api#11", title: "Add the config loader", detail: "Sent your note on the env var names; the run picked it up.", dur: "5m 32s", peak: "Peak memory 1.9 GB", trail: TRAIL.run("+1s", "+2s", "+5m 32s", "Done") }),
    E({ id: "e29", day: "mon", time: "09:40", project: "acme", f: "billing", verb: "Launch", glyph: "done", ref: "acme/api#5", title: "Wire the export job", detail: "Agent started in cc-5-wire-export-job", dur: "3s", trail: TRAIL.act("+2s", "+3s") }),
  ];

  const DAYS = [{ id: "today", label: "Today", sub: "Friday 4 December" }, { id: "yesterday", label: "Yesterday", sub: "Thursday 3 December" }, { id: "mon", label: "Mon 30 Nov", sub: "" }];
  const OUTCOMES = [{ id: "all", label: "All" }, { id: "Done", label: "Done" }, { id: "Failed", label: "Failed" }, { id: "Withdrawn", label: "Withdrawn" }, { id: "Needs you", label: "Needs you" }];
  const inScope = (s) => (e) => s === "all" || e.project === s;
  const countsOf = (list) => Object.fromEntries(OUTCOMES.map((o) => [o.id, String(list.filter((e) => o.id === "all" || e.outcome === o.id).length)]));
  const GLYPH_OF = { Done: "done", Failed: "failed", Withdrawn: "queued", "Needs you": "attention" };
  const dayCounts = (list) => OUTCOMES.slice(1).map((o) => ({ glyph: GLYPH_OF[o.id], text: `${list.filter((e) => e.outcome === o.id).length} ${o.label.toLowerCase()}` })).filter((c) => !c.text.startsWith("0 "));

  window.VIEW.activity = {
    title: "Activity",
    sub: "What was asked of the loop and how it ended, last 30 days",
    outcomes: OUTCOMES,
    counts: Object.fromEntries(SCOPES.map((s) => [s, countsOf(events.filter(inScope(s)))])),
    verbs: ["Launch", "Re-run", "Question", "Checks", "Push", "Merge", "Refresh", "Arm", "Kill", "Cancel", "Retry push", "Remove worktree", "Follow-up"],
    features: Object.entries(F).map(([id, title]) => ({ id, title, project: id === "billing" ? "acme" : id === "testing" ? "job-scraper" : "command-center" })),
    ranges: [{ id: "today", label: "Today", days: ["today"] }, { id: "7d", label: "7 days", days: ["today", "yesterday", "mon"] }, { id: "30d", label: "30 days", days: ["today", "yesterday", "mon"] }],
    days: DAYS.map((d) => ({ ...d, counts: Object.fromEntries(SCOPES.map((s) => [s, dayCounts(events.filter(inScope(s)).filter((e) => e.day === d.id))])) })),
    events,
    progress: {
      title: "In progress",
      counts: { all: "2", "command-center": "1", acme: "1", "job-scraper": "0" },
      empty: "Nothing in progress. Verbs you queue show here until the loop acts on them.",
      items: [
        { id: "p1", project: "command-center", glyph: "queued", word: "Queued", verb: "Follow-up", ref: "#215", title: "Stream tool lines to the session tail", detail: "Sends when this run ends · queued 3m ago",
          trail: [["+0s", "Queued"], ["", "Waits for the run to end"]],
          action: { label: "Withdraw", queued: "Withdraw queued", confirm: { title: "Withdraw the follow-up for #215?", body: "The note is dropped and never reaches the agent. The run carries on.", risk: ["Follow-up", "“Also stream the stderr lines, dimmed.”"], action: "Withdraw follow-up", danger: true }, done: "Follow-up withdrawn. It moves to Today as Withdrawn." } },
        { id: "p2", project: "acme", glyph: "running", word: "Running", verb: "Re-run checks", ref: "acme/api#11", title: "Add the config loader", detail: "Picked up 1m ago · 1 of 2 checks passed",
          trail: [["+0s", "Queued"], ["+2s", "Picked up"], ["+4s", "Running"]],
          action: { label: "Cancel", queued: "Cancel queued", confirm: { title: "Cancel the re-run for acme/api#11?", body: "The build check stops. PR #2 keeps its last results until you re-run it.", risk: ["Running check", "build on PR #2"], action: "Cancel re-run", danger: true }, done: "Re-run cancelled. It moves to Today as Withdrawn." } },
      ],
    },
    memory: {
      title: "Memory",
      note: "Peak memory on this machine. Not scoped to a project.",
      ranges: Object.keys(RANGES),
      defaultRange: "24h",
      limitPct: 90,
      limitLabel: "90% of 32 GB",
      series: memory,
      caption: "Mostly gopls across 6 runs.",
      breakdown: [
        { ref: "#215", title: "Stream tool lines to the session tail", value: "0.8 GB", procs: [["gopls serve", "0.5 GB"], ["claude --print T1", "0.3 GB"]] },
        { ref: "#216", title: "Persist a last-seen marker per session", value: "1.1 GB", procs: [["gopls serve", "0.7 GB"], ["claude --print T2", "0.4 GB"]] },
        { ref: "#217", title: "Drop the worktree picker", value: "1.2 GB", procs: [["gopls serve", "0.9 GB"], ["claude --print T3", "0.3 GB"]] },
        { ref: "acme/web#2", title: "Wire the metrics endpoint", value: "0.9 GB", procs: [["gopls serve", "0.5 GB"], ["claude --print T4", "0.4 GB"]] },
        { ref: "acme/api#11", title: "Add the config loader", value: "0.6 GB", procs: [["go build ./...", "0.6 GB"]] },
        { ref: "#41", title: "Adopt RunGolden across source adapters", value: "1.0 GB", procs: [["gopls serve", "0.7 GB"], ["claude --print T6", "0.3 GB"]] },
      ],
      other: ["Everything else on the machine", "2.1 GB"],
    },
    search: { placeholder: "Search ref, title, feature or detail" },
    older: "Showing the last 3 days. Older activity loads 25 at a time.",
    empty: { head: "No actions match these filters.", next: "Try another outcome or a longer time range." },
  };
})();
