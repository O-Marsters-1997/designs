import { c as it, d as at, n as ct, g as ut, a as M, o as dt, b as ht, e as _, i as y, f as V, h as P, s as C, j as A, u as W, t as R, k as ft, l as vt, m as gt, p as bt, q as pt, F as J, r as mt } from "./layout-8qNocIN2.js";
var xt = /* @__PURE__ */ R('<div><div class="mb-[0.4rem] flex items-center gap-[0.6rem] text-[0.85em] text-muted"><span> selected</span><button type=button class=ml-auto>reset view</button><button type=button class=ml-auto>launch selected</button></div><div class="relative h-[70vh] cursor-grab touch-none select-none overflow-hidden rounded border border-border"><div class="absolute left-0 top-0 origin-top-left"><svg aria-hidden=true role=presentation>'), wt = /* @__PURE__ */ R("<svg><path class=fill-none></svg>", !1, !0, !1), $t = /* @__PURE__ */ R('<button type=button data-node class="absolute flex w-[200px] cursor-pointer items-center gap-[0.4rem] rounded border bg-bg px-2 py-[0.3rem] text-left [font:inherit] text-inherit"><span></span><span class="overflow-hidden text-ellipsis whitespace-nowrap text-[0.85em]"> ');
const yt = 5e3, St = 0.25, Ct = 3, Q = /* @__PURE__ */ new Map();
function kt(p, $, a, D) {
  const g = Q.get(p.url) ?? {};
  return Object.assign(g, p, {
    col: $,
    x: a,
    y: D
  }), Q.set(p.url, g), g;
}
function Lt(p) {
  const $ = p.split("/");
  return `#${$[$.length - 1]}`;
}
it("cc-graph", {}, () => {
  ct(), ut().textContent = "";
  const [p, $] = M([]), [a, D] = M(/* @__PURE__ */ new Set()), [g, E] = M({
    x: 0,
    y: 0
  }), [X, Y] = M(1);
  let i;
  const j = /* @__PURE__ */ new Map();
  async function I() {
    try {
      const t = await fetch(`/graph.json${window.location.search}`);
      if (!t.ok) return;
      $(await t.json());
    } catch {
    }
  }
  let N;
  dt(() => {
    I(), N = setInterval(I, yt);
  }), ht(() => clearInterval(N));
  const S = _(() => vt(p()).map((t) => kt(t.row, t.col, t.x, t.y))), O = _(() => gt(S(), (t) => t.blocking)), k = _(() => ft(S())), Z = _(() => {
    const t = a(), o = new Set(t);
    for (const s of O())
      t.has(s.from.url) && o.add(s.to.url), t.has(s.to.url) && o.add(s.from.url);
    return o;
  });
  function tt(t) {
    D((o) => {
      const s = new Set(o);
      return s.has(t) ? s.delete(t) : s.add(t), s;
    });
  }
  function et() {
    var t;
    (t = window.htmx) == null || t.ajax("POST", "/launch/open", {
      target: "#launch-modal",
      swap: "innerHTML",
      values: {
        ticket: [...a()]
      }
    });
  }
  function nt() {
    E({
      x: 0,
      y: 0
    }), Y(1);
  }
  let m = null;
  function st(t) {
    t.target.closest("[data-node]") || (m = {
      x: t.clientX,
      y: t.clientY,
      pan: g()
    }, i == null || i.setPointerCapture(t.pointerId), i == null || i.classList.replace("cursor-grab", "cursor-grabbing"));
  }
  function rt(t) {
    m && E({
      x: m.pan.x + (t.clientX - m.x),
      y: m.pan.y + (t.clientY - m.y)
    });
  }
  function F() {
    m = null, i == null || i.classList.replace("cursor-grabbing", "cursor-grab");
  }
  function ot(t) {
    if (t.preventDefault(), !i) return;
    const o = i.getBoundingClientRect(), s = t.clientX - o.left, x = t.clientY - o.top, c = g(), u = X(), l = (s - c.x) / u, d = (x - c.y) / u, w = Math.min(Ct, Math.max(St, u * (1 - t.deltaY * 1e-3)));
    Y(w), E({
      x: s - l * w,
      y: x - d * w
    });
  }
  function lt(t, o) {
    var u;
    const s = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0]
    }[t.key];
    if (!s) return;
    t.preventDefault();
    const [x] = s, c = x === 0 ? S().filter((l) => l.col === o.col && l.url !== o.url) : S().filter((l) => Math.sign(l.col - o.col) === x);
    c.length !== 0 && (c.sort((l, d) => Math.abs(l.y - o.y) - Math.abs(d.y - o.y)), (u = j.get(c[0].url)) == null || u.focus());
  }
  return (() => {
    var t = xt(), o = t.firstChild, s = o.firstChild, x = s.firstChild, c = s.nextSibling, u = c.nextSibling, l = o.nextSibling, d = l.firstChild, w = d.firstChild;
    y(s, () => a().size, x), c.$$click = nt, u.$$click = et, l.addEventListener("wheel", ot), l.addEventListener("pointercancel", F), l.$$pointerup = F, l.$$pointermove = rt, l.$$pointerdown = st;
    var z = i;
    return typeof z == "function" ? W(z, l) : i = l, y(w, V(J, {
      get each() {
        return O();
      },
      children: (e) => {
        const h = () => a().has(e.from.url) || a().has(e.to.url);
        return (() => {
          var f = wt();
          return P((n) => {
            var b = {
              "stroke-border stroke-[1.5]": !h(),
              "stroke-s-live stroke-[2.5]": h()
            }, v = bt(e);
            return n.e = pt(f, b, n.e), v !== n.t && A(f, "d", n.t = v), n;
          }, {
            e: void 0,
            t: void 0
          }), f;
        })();
      }
    })), y(d, V(J, {
      get each() {
        return S();
      },
      children: (e) => {
        const h = () => a().has(e.url), f = () => h() || Z().has(e.url);
        return (() => {
          var n = $t(), b = n.firstChild, v = b.nextSibling, L = v.firstChild;
          return n.$$keydown = (r) => lt(r, e), n.$$click = () => tt(e.url), W((r) => j.set(e.url, r), n), y(b, () => e.state), y(v, () => Lt(e.url), L), y(v, () => e.title || "untitled", null), P((r) => {
            var G = !f(), T = !!f(), U = !!h(), q = `${e.x}px`, B = `${e.y}px`, H = h(), K = `pill pill-${e.tone}${e.unattended ? " pill-disc" : " pill-ring"}${e.alive ? " pill-pulse" : ""}`;
            return G !== r.e && n.classList.toggle("border-border", r.e = G), T !== r.t && n.classList.toggle("border-s-live", r.t = T), U !== r.a && n.classList.toggle("shadow-[0_0_0_1px_var(--color-s-live)]", r.a = U), q !== r.o && C(n, "left", r.o = q), B !== r.i && C(n, "top", r.i = B), H !== r.n && A(n, "aria-pressed", r.n = H), K !== r.s && mt(b, r.s = K), r;
          }, {
            e: void 0,
            t: void 0,
            a: void 0,
            o: void 0,
            i: void 0,
            n: void 0,
            s: void 0
          }), n;
        })();
      }
    }), null), P((e) => {
      var h = a().size === 0, f = `translate(${g().x}px, ${g().y}px) scale(${X()})`, n = `${k().width}px`, b = `${k().height}px`, v = k().width, L = k().height;
      return h !== e.e && (u.disabled = e.e = h), f !== e.t && C(d, "transform", e.t = f), n !== e.a && C(d, "width", e.a = n), b !== e.o && C(d, "height", e.o = b), v !== e.i && A(w, "width", e.i = v), L !== e.n && A(w, "height", e.n = L), e;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0,
      n: void 0
    }), t;
  })();
});
at(["click", "pointerdown", "pointermove", "pointerup", "keydown"]);
