import { c as K, n as Q, g as V, a as w, o as W, e as C, v as X, m as Y, k as Z, i as c, f as m, S as E, F as U, h as $, j, p as ee, s as M, w as O, t as b } from "./layout-8qNocIN2.js";
const F = "refused";
function te(a) {
  return new Set(a.filter((n) => n.label !== F).map((n) => n.url));
}
function re(a, n, h) {
  return a.filter((s) => s.url !== h && n.has(s.url) && (s.blocked_by || []).includes(h));
}
function ne(a, n, h) {
  const s = new Map(a.map((d) => [d.url, d])), i = s.get(h);
  return ((i == null ? void 0 : i.blocked_by) || []).filter((d) => s.has(d)).filter((d) => !n.has(d)).map((d) => s.get(d));
}
function le(a) {
  const n = new Map(a.map((i) => [i.url, i])), h = /* @__PURE__ */ new Map();
  function s(i) {
    var x;
    const v = h.get(i);
    if (v !== void 0) return v;
    h.set(i, 0);
    const d = (((x = n.get(i)) == null ? void 0 : x.blocked_by) || []).filter((L) => n.has(L)), k = d.length === 0 ? 0 : 1 + Math.max(...d.map(s));
    return h.set(i, k), k;
  }
  for (const i of a) s(i.url);
  return h;
}
var ae = /* @__PURE__ */ b('<p class="banner ribbon mb-2"data-tone=stop role=status>'), se = /* @__PURE__ */ b('<div class="relative mb-3 overflow-hidden rounded border border-border"><svg aria-hidden=true role=presentation>'), ie = /* @__PURE__ */ b('<form method=post action=/launch><table class="mb-3 w-full max-w-4xl"><tbody><tr><th></th><th>label</th><th>ticket</th><th>base</th><th>base verdict</th><th>why</th></tr></tbody></table><button type=submit>[ confirm ]'), oe = /* @__PURE__ */ b("<div>"), de = /* @__PURE__ */ b("<p class=text-muted>loading&hellip;"), ue = /* @__PURE__ */ b('<svg><path class="fill-none stroke-border stroke-[1.5]"></svg>', !1, !0, !1), ce = /* @__PURE__ */ b('<div class="absolute flex w-[200px] items-center overflow-hidden text-ellipsis whitespace-nowrap rounded border border-border bg-bg px-2 py-[0.3rem] text-[0.85em]"> '), he = /* @__PURE__ */ b("<input type=hidden name=ticket>"), fe = /* @__PURE__ */ b("<input type=hidden name=hash>"), be = /* @__PURE__ */ b("<tr><td><input type=checkbox></td><td></td><td> </td><td></td><td></td><td class=text-muted>");
function R(a) {
  const n = a.split("/");
  return `#${n[n.length - 1]}`;
}
function I(a) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: <output> would break that byte-for-byte match.
    (() => {
      var n = ae();
      return c(n, () => a.children), n;
    })()
  );
}
K("cc-launch-modal", {
  feature: "",
  tickets: ""
}, (a) => {
  Q(), V().textContent = "";
  const [n, h] = w([]), [s, i] = w(/* @__PURE__ */ new Set()), [v, d] = w(null), [k, x] = w(!1), [L, N] = w(!1);
  W(async () => {
    try {
      const t = a.tickets || `feature=${encodeURIComponent(a.feature)}`, r = await fetch(`/launch/candidates?${t}`);
      if (!r.ok) throw new Error(String(r.status));
      const o = await r.json();
      h(o), i(te(o));
    } catch {
      x(!0);
    } finally {
      N(!0);
    }
  });
  function D(t) {
    return t.map((r) => `${R(r.url)} ${r.title}`).join(", ");
  }
  function z(t) {
    if (t.label === F) return;
    if (!s().has(t.url)) {
      const o = ne(n(), s(), t.url);
      if (o.length > 0) {
        d(`${R(t.url)} is blocked by ${D(o)} -- tick it first`);
        return;
      }
      d(null), i((e) => new Set(e).add(t.url));
      return;
    }
    const r = re(n(), s(), t.url);
    if (r.length > 0) {
      d(`${D(r)} depends on ${R(t.url)} -- clear it first`);
      return;
    }
    d(null), i((o) => {
      const e = new Set(o);
      return e.delete(t.url), e;
    });
  }
  const P = C(() => n().filter((t) => s().has(t.url))), B = C(() => {
    const t = P(), r = le(t);
    return X(t.map((o) => ({
      ...o,
      col: r.get(o.url) ?? 0
    })));
  }), G = C(() => Y(B(), (t) => t.blocked_by)), y = C(() => Z(B()));
  return (() => {
    var t = oe();
    return c(t, m(E, {
      get when() {
        return L();
      },
      get fallback() {
        return de();
      },
      get children() {
        return m(E, {
          get when() {
            return !k();
          },
          get fallback() {
            return m(I, {
              get children() {
                return ["could not load candidates", O(() => O(() => !!a.feature)() && ` for ${a.feature}`), "."];
              }
            });
          },
          get children() {
            return [m(E, {
              get when() {
                return v();
              },
              children: (r) => m(I, {
                get children() {
                  return r();
                }
              })
            }), (() => {
              var r = se(), o = r.firstChild;
              return c(o, m(U, {
                get each() {
                  return G();
                },
                children: (e) => (() => {
                  var u = ue();
                  return $(() => j(u, "d", ee(e))), u;
                })()
              })), c(r, m(U, {
                get each() {
                  return B();
                },
                children: (e) => (() => {
                  var u = ce(), l = u.firstChild;
                  return c(u, () => R(e.url), l), c(u, () => e.title || "untitled", null), $((f) => {
                    var g = `${e.x}px`, p = `${e.y}px`;
                    return g !== f.e && M(u, "left", f.e = g), p !== f.t && M(u, "top", f.t = p), f;
                  }, {
                    e: void 0,
                    t: void 0
                  }), u;
                })()
              }), null), $((e) => {
                var u = `${y().width}px`, l = `${y().height}px`, f = y().width, g = y().height;
                return u !== e.e && M(r, "width", e.e = u), l !== e.t && M(r, "height", e.t = l), f !== e.a && j(o, "width", e.a = f), g !== e.o && j(o, "height", e.o = g), e;
              }, {
                e: void 0,
                t: void 0,
                a: void 0,
                o: void 0
              }), r;
            })(), (() => {
              var r = ie(), o = r.firstChild, e = o.firstChild;
              e.firstChild;
              var u = o.nextSibling;
              return c(e, m(U, {
                get each() {
                  return n();
                },
                children: (l) => (() => {
                  var f = be(), g = f.firstChild, p = g.firstChild, T = g.nextSibling, S = T.nextSibling, H = S.firstChild, q = S.nextSibling, A = q.nextSibling, J = A.nextSibling;
                  return p.addEventListener("change", () => z(l)), c(g, m(E, {
                    get when() {
                      return O(() => !!s().has(l.url))() && l.label !== F;
                    },
                    get children() {
                      return [(() => {
                        var _ = he();
                        return $(() => _.value = l.url), _;
                      })(), (() => {
                        var _ = fe();
                        return $(() => _.value = `${l.url} ${l.prompt_hash}`), _;
                      })()];
                    }
                  }), null), c(T, () => l.label), c(S, () => l.ref, H), c(S, () => l.title, null), c(q, () => l.base), c(A, () => l.base_verdict), c(J, () => l.reason), $(() => p.disabled = l.label === F), $(() => p.checked = s().has(l.url)), f;
                })()
              }), null), $(() => u.disabled = P().length === 0), r;
            })()];
          }
        });
      }
    })), t;
  })();
});
