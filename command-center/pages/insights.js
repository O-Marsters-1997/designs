(() => {
  const V = window.VIEW.insights;
  const C = V.copy;
  const { icon, esc, $, $$, toast } = CC;
  const app = document.getElementById("app");
  const S = {
    range: V.ranges.some((r) => r.id === CC.params.get("range")) ? CC.params.get("range") : V.defaultRange,
    ticket: CC.params.get("ticket") === V.ticket.id,
    metric: V.metrics[0].id,
    rework: V.reworkMetrics[0].id,
    filter: "",
  };
  const view = () => V.byRange[S.range][CC.scope];

  function syncUrl() {
    const q = new URLSearchParams(location.search);
    q.set("range", S.range);
    if (S.ticket) q.set("ticket", V.ticket.id); else q.delete("ticket");
    q.delete("scope");
    history.replaceState(null, "", `?${q}`);
  }

  const seg = (label, act, items, cur) => `<div class="seg" role="group" aria-label="${esc(label)}">${items.map((x) => `<button data-act="${act}" data-id="${x.id}" aria-pressed="${x.id === cur}">${esc(x.label)}</button>`).join("")}</div>`;
  const legend = (items) => `<div class="legend">${items.map(([c, t, box]) => `<span><i class="${box ? "is-box" : ""}" style="--c:var(${c})"></i>${esc(t)}</span>`).join("")}</div>`;
  const srTable = (caption, heads, rows) => `<table class="sr"><caption>${esc(caption)}</caption><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table>`;
  const sec = (id, title, note, body, aside = "") => `<section class="ins-sec" aria-labelledby="${id}"><div class="sec-head"><h2 id="${id}" tabindex="-1">${esc(title)}</h2>${aside}</div>${note ? `<p class="sec-note">${esc(note)}</p>` : ""}${body}</section>`;
  const emptyBox = (text, hint = "") => `<div class="box empty"><b>${esc(text)}</b>${hint ? `<span>${esc(hint)}</span>` : ""}</div>`;

  const PAD = { l: 44, r: 10, t: 10, b: 24 };
  const frame = (w, h, yMax, yTicks, body, label) => {
    const y = (v) => PAD.t + (1 - v / yMax) * (h - PAD.t - PAD.b);
    const grid = yTicks.map((t) => `<line x1="${PAD.l}" x2="${w - PAD.r}" y1="${y(t.v)}" y2="${y(t.v)}"/>`).join("");
    const axis = yTicks.map((t) => `<text x="${PAD.l - 8}" y="${y(t.v)}" dy="0.32em" text-anchor="end">${esc(t.label)}</text>`).join("");
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}"><g class="grid">${grid}</g><g class="axis">${axis}</g>${body(y)}</svg>`;
  };
  const col = (x, w, y0, y1, cls) => {
    const hgt = y0 - y1;
    if (hgt <= 0) return "";
    const r = Math.min(4, w / 2, hgt);
    return `<path class="bar ${cls}" d="M${x} ${y0}V${y1 + r}q0 -${r} ${r} -${r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y0}Z"/>`;
  };
  const fits = (i, n, band, need) => { const every = Math.ceil(need / band); return i % every === 0 || (i === n - 1 && (n - 1) % every >= every / 2); };
  const xLabel =(x, h, text, anchor = "middle") => `<text class="axis" x="${x}" y="${h - 6}" text-anchor="${anchor}">${esc(text)}</text>`;

  function costChart(w, h) {
    const c = view().cost, hl = S.ticket && c.ticket;
    const plotW = w - PAD.l - PAD.r, band = plotW / c.bars.length, bw = Math.max(2, Math.min(24, band - 2));
    return frame(w, h, c.yMax, c.yTicks, (y) => c.bars.map((b, i) => {
      const x = PAD.l + band * i + (band - bw) / 2, base = y(0);
      const marks = hl
        ? col(x, bw, base, y(b.ticket), "s3") + col(x, bw, y(b.ticket) - (b.ticket ? 2 : 0), y(b.value) - (b.ticket ? 2 : 0), "s2")
        : col(x, bw, base, y(b.value), "s1");
      const tip = hl ? `${b.label} · ${b.amount} · ${V.ticket.ref} ${b.ticketAmount}` : `${b.label} · ${b.amount}`;
      return `<g>${marks}<rect class="hit" x="${PAD.l + band * i}" y="${PAD.t}" width="${band}" height="${base - PAD.t}" data-tip="${esc(tip)}"/>${b.tick && fits(i, c.bars.length, band, 44) ? xLabel(x + bw / 2, h, b.label, i === 0 ? "start" : i === c.bars.length - 1 ? "end" : "middle") : ""}</g>`;
    }).join(""), hl ? c.ticket.summary : c.summary);
  }

  function dotChart(w, h) {
    const m = view().perTicket.find((x) => x.id === S.metric);
    const plotW = w - PAD.l - PAD.r - 12;
    return frame(w, h, m.yMax, m.yTicks, (y) => {
      const ym = y(m.median);
      const med = m.dots.length ? `<line class="ref-line" x1="${PAD.l}" x2="${w - PAD.r}" y1="${ym}" y2="${ym}"/><text class="axis" x="${PAD.l + 4}" y="${ym - 6}" text-anchor="start">${esc(m.medianLabel)}</text>` : "";
      const dots = m.dots.map((d) => {
        const cx = PAD.l + 6 + d.x * plotW, cy = y(d.y);
        return `<g><circle class="dot s1" cx="${cx}" cy="${cy}" r="4"/><circle class="hit" cx="${cx}" cy="${cy}" r="12" data-tip="${esc(`${d.ref} ${d.title} · ${d.value} · ${d.when}`)}" data-act="merged" data-ref="${esc(d.ref)}"/></g>`;
      }).join("");
      return med + dots + xLabel(PAD.l, h, m.xStart, "start") + xLabel(w - PAD.r, h, m.xEnd, "end");
    }, m.summary);
  }

  function reworkChart(w, h) {
    const r = view().rework.find((x) => x.id === S.rework);
    const plotW = w - PAD.l - PAD.r, band = plotW / r.cols.length, bw = Math.max(2, Math.min(24, band - 8));
    return frame(w, h, r.yMax, r.yTicks, (y) => r.cols.map((c, i) => {
      const x = PAD.l + band * i + (band - bw) / 2, base = y(0), top = y(c.hit);
      const marks = col(x, bw, base, top, "s1") + col(x, bw, top - (c.hit ? 2 : 0), y(c.hit + c.rest) - (c.hit ? 2 : 0), "s2");
      return `<g>${marks}<rect class="hit" x="${PAD.l + band * i}" y="${PAD.t}" width="${band}" height="${base - PAD.t}" data-tip="${esc(`${c.label} · ${c.hitText} ${r.hitLabel.toLowerCase()} · ${c.restText} ${r.restLabel.toLowerCase()}`)}"/>${fits(i, r.cols.length, band, c.label.length * 7) ? xLabel(x + bw / 2, h, c.label) : ""}</g>`;
    }).join(""), r.summary);
  }

  const CHARTS = { cost: costChart, dots: dotChart, rework: reworkChart };
  function drawCharts() {
    $$(".chart-box").forEach((el) => {
      const w = Math.max(280, Math.floor(el.clientWidth));
      el.innerHTML = CHARTS[el.dataset.chart](w, CC.PHONE ? 180 : 200);
    });
  }

  function costSection(v) {
    const c = v.cost, T = V.ticket;
    let lead = "";
    if (S.ticket && c.ticket) lead = `<div class="ins-ticket"><span><b>${esc(T.ref)}</b> ${esc(T.title)}</span><span class="ins-ticket-line">${esc(c.ticket.line)}</span><span class="ins-ticket-acts"><a class="link" href="${T.href}">${esc(T.open)}${icon("right")}</a><button class="btn btn-quiet btn-sm" data-act="clear">${esc(T.clear)}</button></span></div>`;
    else if (S.ticket) lead = `<div class="ins-ticket"><span>${esc(T.outOfScope)}</span><span class="ins-ticket-acts"><a class="link" href="insights.html?ticket=${T.id}&range=${S.range}&scope=command-center">${esc(T.showIn)}${icon("right")}</a><button class="btn btn-quiet btn-sm" data-act="clear">${esc(T.clear)}</button></span></div>`;
    const hl = S.ticket && c.ticket;
    const leg = hl ? legend([["--chart-3", T.legend, true], ["--color-chart-2", T.other, true]]) : "";
    const rows = c.bars.map((b) => (hl ? [b.label, b.amount, b.ticketAmount] : [b.label, b.amount]));
    return sec("h-cost", C.cost.title, C.cost.note, `${lead}<div class="box ins-chart">${leg}<div class="chart-box" data-chart="cost"></div>${srTable(C.cost.title, hl ? [c.unitHead, C.cost.legend, T.ref] : [c.unitHead, C.cost.legend], rows)}</div>`);
  }

  function perTicketSection(v) {
    const m = v.perTicket.find((x) => x.id === S.metric);
    const body = `<div class="box ins-chart">
      <div class="ins-figure"><b>${esc(m.figure)}</b><span>${esc(m.line)}</span>${m.delta ? `<span class="ins-delta">${esc(m.delta)}</span>` : ""}</div>
      ${m.dots.length ? `<div class="chart-box" data-chart="dots"></div>${srTable(C.perTicket.title, ["Ticket", m.label, "Merged"], m.dots.map((d) => [`${d.ref} ${d.title}`, d.value, d.when]))}` : ""}</div>`;
    return sec("h-per", C.perTicket.title, C.perTicket.note, `<div class="ins-ctl">${seg("Metric", "metric", V.metrics, S.metric)}</div>${body}`);
  }

  function reworkSection(v) {
    const r = v.rework.find((x) => x.id === S.rework);
    const bands = `<table class="tbl ins-bands"><caption class="sr">${esc(C.bands)}</caption><thead><tr><th scope="col">Pushes</th><th scope="col" class="num">Tickets</th><th scope="col" class="num">Share</th><th scope="col" class="num">Median tokens</th><th scope="col" class="num">Median wall clock</th></tr></thead>
      <tbody>${v.bands.map((b) => `<tr><th scope="row">${esc(b.label)}</th><td class="num">${esc(b.count)}</td><td class="num">${esc(b.share)}</td><td class="num">${esc(b.tokens)}</td><td class="num">${esc(b.wall)}</td></tr>`).join("")}</tbody></table>`;
    const body = `<div class="box ins-chart">
      <div class="ins-figure"><b>${esc(r.figure)}</b><span>${esc(r.line)}</span>${r.delta ? `<span class="ins-delta">${esc(r.delta)}</span>` : ""}</div>
      ${legend([["--color-chart-1", r.hitLabel, true], ["--color-chart-2", r.restLabel, true]])}
      <div class="chart-box" data-chart="rework"></div>${srTable(C.rework.title, [r.colHead, r.hitLabel, r.restLabel], r.cols.map((c) => [c.label, c.hitText, c.restText]))}
      <div class="ins-scroll">${bands}</div></div>`;
    return sec("h-rework", C.rework.title, C.rework.note, `<div class="ins-ctl">${seg("Rework metric", "rework", V.reworkMetrics, S.rework)}</div>${body}`);
  }

  function limitsBox() {
    const L = V.limits;
    return `<section class="box" aria-labelledby="h-limits"><div class="box-head"><h3 id="h-limits">${esc(C.limits.title)}</h3></div>
      <ul class="usage">${L.rows.map((r) => `<li><div class="usage-line"><span>${esc(r.label)}</span><b>${esc(r.value)}</b></div><span class="meter" role="meter" aria-valuenow="${r.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(r.label)}"><span class="meter-fill${r.pct >= 80 ? " is-warn" : ""}" style="width:${r.pct}%"></span></span><span class="usage-sub">${esc(r.sub)}</span></li>`).join("")}</ul>
      <p class="usage-note">${esc(L.note)}</p></section>`;
  }

  function stagesSection(v) {
    const s = v.stages;
    if (!s.rows.length) return sec("h-stages", C.stages.title, C.stages.note, emptyBox(C.stages.empty, s.unrecorded));
    const list = `<ul class="ins-stages">${s.rows.map((r) => `<li><div class="usage-line"><span>${esc(r.label)}</span><b>${esc(r.share)} <span class="ins-dim">${esc(r.tokens)}</span></b></div><span class="meter" aria-hidden="true"><span class="meter-fill ins-fill" style="width:${r.width}%"></span></span></li>`).join("")}</ul>`;
    const bars = s.bars.length ? `<div class="ins-sub">${esc(C.stages.byRepo)}</div><ul class="ins-repobars">${s.bars.map((b) => `<li><span class="ins-repo mono">${esc(b.repo)}</span><span class="meter is-stack ins-stack" role="img" aria-label="${esc(`${b.repo}: ${b.rows.map((r) => `${r.label} ${r.share}`).join(", ")}`)}">${b.rows.map((r, i) => `<span class="meter-fill ins-seg" data-i="${i % 2}" style="width:${r.width}%" data-tip="${esc(`${b.repo} · ${r.label} ${r.share} · ${r.tokens} tokens`)}"></span>`).join("")}</span><span class="ins-dim">${esc(b.rows.slice(0, 2).map((r) => `${r.label} ${r.share}`).join(" · "))}</span></li>`).join("")}</ul>` : "";
    return sec("h-stages", C.stages.title, C.stages.note, `<div class="box">${list}${bars}<p class="usage-note">${esc(C.stages.source)}${s.unrecorded ? ` ${esc(s.unrecorded)}` : ""}</p>${srTable(C.stages.title, ["Stage", "Share", "Tokens", "Tickets"], s.rows.map((r) => [r.label, r.share, r.tokens, r.tickets]))}</div>`);
  }

  function mergedRows(v) {
    const q = S.filter.toLowerCase();
    return v.merged.rows.filter((r) => `${r.ref} ${r.title} ${r.feature} ${r.repo}`.toLowerCase().includes(q));
  }
  function mergedBody(v) {
    if (!v.merged.rows.length) return `<div class="empty"><b>${esc(C.merged.empty)}</b><span>${esc(C.merged.emptyHint)}</span>${S.range !== "30d" ? `<button class="btn btn-secondary btn-sm" data-act="range" data-id="30d">${esc(C.merged.wider)}</button>` : ""}</div>`;
    const rows = mergedRows(v);
    if (!rows.length) return `<div class="empty"><b>${esc(C.merged.noMatch)} “${esc(S.filter)}”.</b><span>${esc(C.merged.noMatchHint)}</span></div>`;
    return `<div class="ins-scroll"><table class="tbl ins-merged"><caption class="sr">${esc(C.merged.title)}</caption><thead><tr><th scope="col">Ticket</th><th scope="col">Feature</th><th scope="col">Merged</th><th scope="col" class="num">Spend</th><th scope="col" class="num">Tokens</th><th scope="col" class="num">Wall clock</th><th scope="col" class="num">Pushes</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><th scope="row"><a href="#" class="ins-tk" data-act="merged" data-ref="${esc(r.ref)}">${CC.glyph("done", "Merged", { hide: true })}<span class="ins-tk-title">${esc(r.title)}</span><span class="lr-ref">${esc(r.ref)}</span></a></th><td class="muted">${esc(r.feature)}</td><td class="muted">${esc(r.merged)}</td><td class="num">${esc(r.spend)}</td><td class="num">${esc(r.tokens)}</td><td class="num">${esc(r.wall)}</td><td class="num">${esc(r.pushes)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function mergedSection(v) {
    return `<section class="ins-sec" aria-labelledby="h-merged"><div class="sec-head"><h2 id="h-merged">${esc(C.merged.title)} <span class="sec-count">${esc(v.merged.count)}</span></h2>
      <span class="sec-aside"><label class="tree-filter ins-filter">${icon("search")}<input id="ins-filter" placeholder="${esc(C.merged.filter)}" aria-label="${esc(C.merged.filter)}" value="${esc(S.filter)}"></label></span></div>
      <div class="box ins-tbox" id="ins-merged">${mergedBody(v)}</div></section>`;
  }

  const ledger = (id, cp, heads, rows) => sec(id, cp.title, cp.note, rows.length
    ? `<div class="box ins-tbox"><div class="ins-scroll"><table class="tbl"><caption class="sr">${esc(cp.title)}</caption><thead><tr>${heads.map((h, i) => `<th scope="col"${i ? ' class="num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div></div>`
    : emptyBox(cp.empty));

  function lowerSections(v) {
    const parks = ledger("h-parks", C.parks, ["Reason", "Times", "Tokens"], v.parks.map((r) => `<tr><th scope="row"><div class="ins-cell"><span>${esc(r.reason)}</span><span class="ins-dim">${esc(r.example)}</span></div></th><td class="num">${esc(r.times)}</td><td class="num">${esc(r.tokens)}</td></tr>`));
    const jobs = ledger("h-jobs", C.jobs, ["Job", "Failures", "Fix tokens"], v.jobs.map((r) => `<tr><th scope="row"><div class="ins-cell"><span class="mono">${esc(r.name)}</span><span class="ins-dim">${esc(r.repo)}</span></div></th><td class="num">${esc(r.failures)}</td><td class="num">${esc(r.fix)}</td></tr>`));
    const hot = ledger("h-hot", C.hotspots, ["Path", "Tickets", "Repeats"], v.hotspots.map((r) => `<tr><th scope="row"><div class="ins-cell"><span class="mono">${esc(r.path)}${r.generated ? ` <span class="flag">${esc(C.hotspots.generated)}</span>` : ""}</span><span class="ins-dim">${esc(r.repo)}</span></div></th><td class="num">${esc(r.tickets)}</td><td class="num">${esc(r.repeats)}</td></tr>`));
    const pairs = sec("h-pairs", C.pairs.title, C.pairs.note, v.pairs.length
      ? `<ul class="list">${v.pairs.map((p) => `<li class="lr"><span class="lr-main"><span class="lr-title"><span>${esc(p.a)} <span class="ins-dim">${esc(C.pairs.and)}</span> ${esc(p.b)}</span></span><span class="lr-meta"><span class="mono">${esc(p.path)}</span><span>${esc(p.line)}</span></span></span></li>`).join("")}</ul>`
      : emptyBox(C.pairs.empty));
    return `<div class="ins-grid">${parks}${jobs}${hot}${pairs}</div>`;
  }

  function render() {
    const v = view();
    $(".ph-sub").textContent = v.sub;
    $(".ph-actions").innerHTML = seg("Range", "range", V.ranges, S.range);
    $(".page-inner").innerHTML = `
      <dl class="kpis" style="--kpi-cols:4">${v.kpis.map((k) => `<div class="kpi"><dt>${esc(k.label)}</dt><dd>${esc(k.value)}</dd><div class="kpi-sub">${esc(k.sub)}</div></div>`).join("")}</dl>
      <div class="page-cols"><div>${costSection(v)}${perTicketSection(v)}${reworkSection(v)}</div>
        <aside aria-label="Limits and stages">${limitsBox()}${stagesSection(v)}</aside></div>
      ${mergedSection(v)}${lowerSections(v)}`;
    drawCharts();
  }

  const tip = document.createElement("div");
  tip.className = "chart-tip";
  tip.hidden = true;
  tip.setAttribute("aria-hidden", "true");
  document.body.append(tip);
  const moveTip = (e) => {
    const t = e.target.closest?.("[data-tip]");
    if (!t) { tip.hidden = true; return; }
    tip.textContent = t.dataset.tip;
    tip.hidden = false;
    const w = tip.offsetWidth;
    tip.style.left = `${Math.max(8, Math.min(e.clientX + 12, innerWidth - w - 8))}px`;
    tip.style.top = `${e.clientY - tip.offsetHeight - 10}px`;
  };

  app.innerHTML = `<aside class="rail" aria-label="Navigation and tickets"></aside>
    <main class="page">
      <header class="ph"><button class="icon-btn ph-menu" data-act="menu" aria-label="Menu">${icon("menu")}</button>
        <div class="ph-main"><h1 class="ph-title">${esc(V.title)}</h1><span class="ph-sub"></span></div>
        <div class="ph-actions"></div></header>
      <div></div>
      <div class="page-scroll"><div class="page-inner"></div></div>
    </main>`;

  CC.boot({
    page: "insights",
    onScope: render,
    onAct: (act, t) => {
      if (act === "range") { S.range = t.dataset.id; syncUrl(); return render(); }
      if (act === "metric") { S.metric = t.dataset.id; return render(); }
      if (act === "rework") { S.rework = t.dataset.id; return render(); }
      if (act === "clear") { S.ticket = false; syncUrl(); return render(); }
      if (act === "merged") return toast(`${C.opens} ${t.dataset.ref}. ${C.session}`);
    },
    keys: [{ title: "Insights", rows: [["1–3", "Range: 24h, 7d, 30d"]] }],
    onKey: (e) => {
      const r = V.ranges[+e.key - 1];
      if (!r) return false;
      S.range = r.id;
      syncUrl();
      render();
      return true;
    },
  });

  document.addEventListener("input", (e) => {
    if (e.target.id !== "ins-filter") return;
    S.filter = e.target.value;
    $("#ins-merged").innerHTML = mergedBody(view());
  });
  document.addEventListener("pointermove", moveTip);
  document.addEventListener("pointerleave", () => { tip.hidden = true; });
  document.addEventListener("scroll", () => { tip.hidden = true; }, true);
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawCharts, 100); });

  render();
  if (S.ticket) {
    const sc = $(".page-scroll"), h = $("#h-cost");
    sc.scrollTop = h.getBoundingClientRect().top - sc.getBoundingClientRect().top - 16;
    h.focus({ preventScroll: true });
  }
})();
