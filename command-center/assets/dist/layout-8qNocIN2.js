const he = (e, t) => e === t, de = Symbol("solid-track"), R = {
  equals: he
};
let ee = le;
const S = 1, B = 2, te = {
  owned: null,
  cleanups: null,
  context: null,
  owner: null
};
var d = null;
let D = null, pe = null, h = null, p = null, C = null, F = 0;
function M(e, t) {
  const n = h, r = d, s = e.length === 0, l = t === void 0 ? r : t, i = s ? te : {
    owned: null,
    cleanups: null,
    context: l ? l.context : null,
    owner: l
  }, o = s ? e : () => e(() => _(() => N(i)));
  d = i, h = null;
  try {
    return T(o, !0);
  } finally {
    h = n, d = r;
  }
}
function ne(e, t) {
  t = t ? Object.assign({}, R, t) : R;
  const n = {
    value: e,
    observers: null,
    observerSlots: null,
    comparator: t.equals || void 0
  }, r = (s) => (typeof s == "function" && (s = s(n.value)), re(n, s));
  return [se.bind(n), r];
}
function H(e, t, n) {
  const r = W(e, t, !1, S);
  P(r);
}
function ge(e, t, n) {
  ee = Ce;
  const r = W(e, t, !1, S);
  r.user = !0, C ? C.push(r) : P(r);
}
function $(e, t, n) {
  n = n ? Object.assign({}, R, n) : R;
  const r = W(e, t, !0, 0);
  return r.observers = null, r.observerSlots = null, r.comparator = n.equals || void 0, P(r), se.bind(r);
}
function _(e) {
  if (h === null) return e();
  const t = h;
  h = null;
  try {
    return e();
  } finally {
    h = t;
  }
}
function Ue(e) {
  ge(() => _(e));
}
function ye(e) {
  return d === null || (d.cleanups === null ? d.cleanups = [e] : d.cleanups.push(e)), e;
}
function se() {
  if (this.sources && this.state)
    if (this.state === S) P(this);
    else {
      const e = p;
      p = null, T(() => I(this), !1), p = e;
    }
  if (h) {
    const e = this.observers;
    if (!e || e[e.length - 1] !== h) {
      const t = e ? e.length : 0;
      h.sources ? (h.sources.push(this), h.sourceSlots.push(t)) : (h.sources = [this], h.sourceSlots = [t]), e ? (e.push(h), this.observerSlots.push(h.sources.length - 1)) : (this.observers = [h], this.observerSlots = [h.sources.length - 1]);
    }
  }
  return this.value;
}
function re(e, t, n) {
  let r = e.value;
  return (!e.comparator || !e.comparator(r, t)) && (e.value = t, e.observers && e.observers.length && T(() => {
    for (let s = 0; s < e.observers.length; s += 1) {
      const l = e.observers[s], i = D && D.running;
      i && D.disposed.has(l), (i ? !l.tState : !l.state) && (l.pure ? p.push(l) : C.push(l), l.observers && oe(l)), i || (l.state = S);
    }
    if (p.length > 1e6)
      throw p = [], new Error();
  }, !1)), t;
}
function P(e) {
  if (!e.fn) return;
  N(e);
  const t = F;
  be(e, e.value, t);
}
function be(e, t, n) {
  let r;
  const s = d, l = h;
  h = d = e;
  try {
    r = e.fn(t);
  } catch (i) {
    return e.pure && (e.state = S, e.owned && e.owned.forEach(N), e.owned = null), e.updatedAt = n + 1, ie(i);
  } finally {
    h = l, d = s;
  }
  (!e.updatedAt || e.updatedAt <= n) && (e.updatedAt != null && "observers" in e ? re(e, r) : e.value = r, e.updatedAt = n);
}
function W(e, t, n, r = S, s) {
  const l = {
    fn: e,
    state: r,
    updatedAt: null,
    owned: null,
    sources: null,
    sourceSlots: null,
    cleanups: null,
    value: t,
    owner: d,
    context: d ? d.context : null,
    pure: n
  };
  return d === null || d !== te && (d.owned ? d.owned.push(l) : d.owned = [l]), l;
}
function U(e) {
  if (e.state === 0) return;
  if (e.state === B) return I(e);
  if (e.suspense && _(e.suspense.inFallback)) return e.suspense.effects.push(e);
  const t = [e];
  for (; (e = e.owner) && (!e.updatedAt || e.updatedAt < F); )
    e.state && t.push(e);
  for (let n = t.length - 1; n >= 0; n--)
    if (e = t[n], e.state === S)
      P(e);
    else if (e.state === B) {
      const r = p;
      p = null, T(() => I(e, t[0]), !1), p = r;
    }
}
function T(e, t) {
  if (p) return e();
  let n = !1;
  t || (p = []), C ? n = !0 : C = [], F++;
  try {
    const r = e();
    return we(n), r;
  } catch (r) {
    n || (C = null), p = null, ie(r);
  }
}
function we(e) {
  if (p && (le(p), p = null), e) return;
  const t = C;
  C = null, t.length && T(() => ee(t), !1);
}
function le(e) {
  for (let t = 0; t < e.length; t++) U(e[t]);
}
function Ce(e) {
  let t, n = 0;
  for (t = 0; t < e.length; t++) {
    const r = e[t];
    r.user ? e[n++] = r : U(r);
  }
  for (t = 0; t < n; t++) U(e[t]);
}
function I(e, t) {
  e.state = 0;
  for (let n = 0; n < e.sources.length; n += 1) {
    const r = e.sources[n];
    if (r.sources) {
      const s = r.state;
      s === S ? r !== t && (!r.updatedAt || r.updatedAt < F) && U(r) : s === B && I(r, t);
    }
  }
}
function oe(e) {
  for (let t = 0; t < e.observers.length; t += 1) {
    const n = e.observers[t];
    n.state || (n.state = B, n.pure ? p.push(n) : C.push(n), n.observers && oe(n));
  }
}
function N(e) {
  let t;
  if (e.sources)
    for (; e.sources.length; ) {
      const n = e.sources.pop(), r = e.sourceSlots.pop(), s = n.observers;
      if (s && s.length) {
        const l = s.pop(), i = n.observerSlots.pop();
        r < s.length && (l.sourceSlots[i] = r, s[r] = l, n.observerSlots[r] = i);
      }
    }
  if (e.tOwned) {
    for (t = e.tOwned.length - 1; t >= 0; t--) N(e.tOwned[t]);
    delete e.tOwned;
  }
  if (e.owned) {
    for (t = e.owned.length - 1; t >= 0; t--) N(e.owned[t]);
    e.owned = null;
  }
  if (e.cleanups) {
    for (t = e.cleanups.length - 1; t >= 0; t--) e.cleanups[t]();
    e.cleanups = null;
  }
  e.state = 0;
}
function _e(e) {
  return e instanceof Error ? e : new Error(typeof e == "string" ? e : "Unknown error", {
    cause: e
  });
}
function ie(e, t = d) {
  throw _e(e);
}
const Ae = Symbol("fallback");
function J(e) {
  for (let t = 0; t < e.length; t++) e[t]();
}
function Se(e, t, n = {}) {
  let r = [], s = [], l = [], i = 0, o = t.length > 1 ? [] : null;
  return ye(() => J(l)), () => {
    let c = e() || [], f = c.length, a, u;
    return c[de], _(() => {
      let g, m, E, j, L, y, b, w, O;
      if (f === 0)
        i !== 0 && (J(l), l = [], r = [], s = [], i = 0, o && (o = [])), n.fallback && (r = [Ae], s[0] = M((ae) => (l[0] = ae, n.fallback())), i = 1);
      else if (i === 0) {
        for (s = new Array(f), u = 0; u < f; u++)
          r[u] = c[u], s[u] = M(x);
        i = f;
      } else {
        for (E = new Array(f), j = new Array(f), o && (L = new Array(f)), y = 0, b = Math.min(i, f); y < b && r[y] === c[y]; y++) ;
        for (b = i - 1, w = f - 1; b >= y && w >= y && r[b] === c[w]; b--, w--)
          E[w] = s[b], j[w] = l[b], o && (L[w] = o[b]);
        for (g = /* @__PURE__ */ new Map(), m = new Array(w + 1), u = w; u >= y; u--)
          O = c[u], a = g.get(O), m[u] = a === void 0 ? -1 : a, g.set(O, u);
        for (a = y; a <= b; a++)
          O = r[a], u = g.get(O), u !== void 0 && u !== -1 ? (E[u] = s[a], j[u] = l[a], o && (L[u] = o[a]), u = m[u], g.set(O, u)) : l[a]();
        for (u = y; u < f; u++)
          u in E ? (s[u] = E[u], l[u] = j[u], o && (o[u] = L[u], o[u](u))) : s[u] = M(x);
        s = s.slice(0, i = f), r = c.slice(0);
      }
      return s;
    });
    function x(g) {
      if (l[u] = g, o) {
        const [m, E] = ne(u);
        return o[u] = E, t(c[u], m);
      }
      return t(c[u]);
    }
  };
}
function Ie(e, t) {
  return _(() => e(t || {}));
}
const me = (e) => `Stale read from <${e}>.`;
function Ve(e) {
  const t = "fallback" in e && {
    fallback: () => e.fallback
  };
  return $(Se(() => e.each, e.children, t || void 0));
}
function Fe(e) {
  const t = e.keyed, n = $(() => e.when, void 0, void 0), r = t ? n : $(n, void 0, {
    equals: (s, l) => !s == !l
  });
  return $(() => {
    const s = r();
    if (s) {
      const l = e.children;
      return typeof l == "function" && l.length > 0 ? _(() => l(t ? s : () => {
        if (!_(r)) throw me("Show");
        return n();
      })) : l;
    }
    return e.fallback;
  }, void 0, void 0);
}
const De = (e) => $(() => e());
function Ee(e, t, n) {
  let r = n.length, s = t.length, l = r, i = 0, o = 0, c = t[s - 1].nextSibling, f = null;
  for (; i < s || o < l; ) {
    if (t[i] === n[o]) {
      i++, o++;
      continue;
    }
    for (; t[s - 1] === n[l - 1]; )
      s--, l--;
    if (s === i) {
      const a = l < r ? o ? n[o - 1].nextSibling : n[l - o] : c;
      for (; o < l; ) e.insertBefore(n[o++], a);
    } else if (l === o)
      for (; i < s; )
        (!f || !f.has(t[i])) && t[i].remove(), i++;
    else if (t[i] === n[l - 1] && n[o] === t[s - 1]) {
      const a = t[--s].nextSibling;
      e.insertBefore(n[o++], t[i++].nextSibling), e.insertBefore(n[--l], a), t[s] = n[l];
    } else {
      if (!f) {
        f = /* @__PURE__ */ new Map();
        let u = o;
        for (; u < l; ) f.set(n[u], u++);
      }
      const a = f.get(t[i]);
      if (a != null)
        if (o < a && a < l) {
          let u = i, x = 1, g;
          for (; ++u < s && u < l && !((g = f.get(t[u])) == null || g !== a + x); )
            x++;
          if (x > a - o) {
            const m = t[i];
            for (; o < a; ) e.insertBefore(n[o++], m);
          } else e.replaceChild(n[o++], t[i++]);
        } else i++;
      else t[i++].remove();
    }
  }
}
const Q = "_$DX_DELEGATE";
function He(e, t, n, r) {
  let s;
  const l = () => {
    const o = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
    return o.innerHTML = e, n ? o.content.firstChild.firstChild : r ? o.firstChild : o.content.firstChild;
  }, i = t ? () => _(() => document.importNode(s || (s = l()), !0)) : () => (s || (s = l())).cloneNode(!0);
  return i.cloneNode = i, i;
}
function qe(e, t = window.document) {
  const n = t[Q] || (t[Q] = /* @__PURE__ */ new Set());
  for (let r = 0, s = e.length; r < s; r++) {
    const l = e[r];
    n.has(l) || (n.add(l), t.addEventListener(l, Oe));
  }
}
function Ge(e, t, n) {
  n == null ? e.removeAttribute(t) : e.setAttribute(t, n);
}
function We(e, t) {
  t == null ? e.removeAttribute("class") : e.className = t;
}
function ze(e, t, n = {}) {
  const r = Object.keys(t || {}), s = Object.keys(n);
  let l, i;
  for (l = 0, i = s.length; l < i; l++) {
    const o = s[l];
    !o || o === "undefined" || t[o] || (X(e, o, !1), delete n[o]);
  }
  for (l = 0, i = r.length; l < i; l++) {
    const o = r[l], c = !!t[o];
    !o || o === "undefined" || n[o] === c || !c || (X(e, o, !0), n[o] = c);
  }
  return n;
}
function Je(e, t, n) {
  n != null ? e.style.setProperty(t, n) : e.style.removeProperty(t);
}
function Qe(e, t, n) {
  return _(() => e(t, n));
}
function xe(e, t, n, r) {
  if (n !== void 0 && !r && (r = []), typeof t != "function") return V(e, t, r, n);
  H((s) => V(e, t(), s, n), r);
}
function X(e, t, n) {
  const r = t.trim().split(/\s+/);
  for (let s = 0, l = r.length; s < l; s++) e.classList.toggle(r[s], n);
}
function Oe(e) {
  let t = e.target;
  const n = `$$${e.type}`, r = e.target, s = e.currentTarget, l = (c) => Object.defineProperty(e, "target", {
    configurable: !0,
    value: c
  }), i = () => {
    const c = t[n];
    if (c && !t.disabled) {
      const f = t[`${n}Data`];
      if (f !== void 0 ? c.call(t, f, e) : c.call(t, e), e.cancelBubble) return;
    }
    return t.host && typeof t.host != "string" && !t.host._$host && t.contains(e.target) && l(t.host), !0;
  }, o = () => {
    for (; i() && (t = t._$host || t.parentNode || t.host); ) ;
  };
  if (Object.defineProperty(e, "currentTarget", {
    configurable: !0,
    get() {
      return t || document;
    }
  }), e.composedPath) {
    const c = e.composedPath();
    l(c[0]);
    for (let f = 0; f < c.length - 2 && (t = c[f], !!i()); f++) {
      if (t._$host) {
        t = t._$host, o();
        break;
      }
      if (t.parentNode === s)
        break;
    }
  } else o();
  l(r);
}
function V(e, t, n, r, s) {
  for (; typeof n == "function"; ) n = n();
  if (t === n) return n;
  const l = typeof t, i = r !== void 0;
  if (e = i && n[0] && n[0].parentNode || e, l === "string" || l === "number") {
    if (l === "number" && (t = t.toString(), t === n))
      return n;
    if (i) {
      let o = n[0];
      o && o.nodeType === 3 ? o.data !== t && (o.data = t) : o = document.createTextNode(t), n = k(e, n, r, o);
    } else
      n !== "" && typeof n == "string" ? n = e.firstChild.data = t : n = e.textContent = t;
  } else if (t == null || l === "boolean")
    n = k(e, n, r);
  else {
    if (l === "function")
      return H(() => {
        let o = t();
        for (; typeof o == "function"; ) o = o();
        n = V(e, o, n, r);
      }), () => n;
    if (Array.isArray(t)) {
      const o = [], c = n && Array.isArray(n);
      if (q(o, t, n, s))
        return H(() => n = V(e, o, n, r, !0)), () => n;
      if (o.length === 0) {
        if (n = k(e, n, r), i) return n;
      } else c ? n.length === 0 ? Y(e, o, r) : Ee(e, n, o) : (n && k(e), Y(e, o));
      n = o;
    } else if (t.nodeType) {
      if (Array.isArray(n)) {
        if (i) return n = k(e, n, r, t);
        k(e, n, null, t);
      } else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
      n = t;
    }
  }
  return n;
}
function q(e, t, n, r) {
  let s = !1;
  for (let l = 0, i = t.length; l < i; l++) {
    let o = t[l], c = n && n[e.length], f;
    if (!(o == null || o === !0 || o === !1)) if ((f = typeof o) == "object" && o.nodeType)
      e.push(o);
    else if (Array.isArray(o))
      s = q(e, o, c) || s;
    else if (f === "function")
      if (r) {
        for (; typeof o == "function"; ) o = o();
        s = q(e, Array.isArray(o) ? o : [o], Array.isArray(c) ? c : [c]) || s;
      } else
        e.push(o), s = !0;
    else {
      const a = String(o);
      c && c.nodeType === 3 && c.data === a ? e.push(c) : e.push(document.createTextNode(a));
    }
  }
  return s;
}
function Y(e, t, n = null) {
  for (let r = 0, s = t.length; r < s; r++) e.insertBefore(t[r], n);
}
function k(e, t, n, r) {
  if (n === void 0) return e.textContent = "";
  const s = r || document.createTextNode("");
  if (t.length) {
    let l = !1;
    for (let i = t.length - 1; i >= 0; i--) {
      const o = t[i];
      if (s !== o) {
        const c = o.parentNode === e;
        !l && !i ? c ? e.replaceChild(s, o) : e.insertBefore(s, n) : c && o.remove();
      } else l = !0;
    }
  } else e.insertBefore(s, n);
  return [s];
}
function ke(e) {
  return Object.keys(e).reduce((n, r) => {
    const s = e[r];
    return n[r] = Object.assign({}, s), ce(s.value) && !Te(s.value) && !Array.isArray(s.value) && (n[r].value = Object.assign({}, s.value)), Array.isArray(s.value) && (n[r].value = s.value.slice(0)), n;
  }, {});
}
function ve(e) {
  return e ? Object.keys(e).reduce((n, r) => {
    const s = e[r];
    return n[r] = ce(s) && "value" in s ? s : {
      value: s
    }, n[r].attribute || (n[r].attribute = Pe(r)), n[r].parse = "parse" in n[r] ? n[r].parse : typeof n[r].value != "string", n;
  }, {}) : {};
}
function $e(e) {
  return Object.keys(e).reduce((n, r) => (n[r] = e[r].value, n), {});
}
function Ne(e, t) {
  const n = ke(t);
  return Object.keys(t).forEach((s) => {
    const l = n[s], i = e.getAttribute(l.attribute), o = e[s];
    i != null && (l.value = l.parse ? ue(i) : i), o != null && (l.value = Array.isArray(o) ? o.slice(0) : o), l.reflect && Z(e, l.attribute, l.value, !!l.parse), Object.defineProperty(e, s, {
      get() {
        return l.value;
      },
      set(c) {
        const f = l.value;
        l.value = c, l.reflect && Z(this, l.attribute, l.value, !!l.parse);
        for (let a = 0, u = this.__propertyChangedCallbacks.length; a < u; a++)
          this.__propertyChangedCallbacks[a](s, c, f);
      },
      enumerable: !0,
      configurable: !0
    });
  }), n;
}
function ue(e) {
  if (e)
    try {
      return JSON.parse(e);
    } catch {
      return e;
    }
}
function Z(e, t, n, r) {
  if (n == null || n === !1) return e.removeAttribute(t);
  let s = r ? JSON.stringify(n) : n;
  e.__updating[t] = !0, s === "true" && (s = ""), e.setAttribute(t, s), Promise.resolve().then(() => delete e.__updating[t]);
}
function Pe(e) {
  return e.replace(/\.?([A-Z]+)/g, (t, n) => "-" + n.toLowerCase()).replace("_", "-").replace(/^-/, "");
}
function ce(e) {
  return e != null && (typeof e == "object" || typeof e == "function");
}
function Te(e) {
  return Object.prototype.toString.call(e) === "[object Function]";
}
function je(e) {
  return typeof e == "function" && e.toString().indexOf("class") === 0;
}
let v;
function Xe() {
  return v;
}
function Ye() {
  Object.defineProperty(v, "renderRoot", {
    value: v
  });
}
function Le(e, t) {
  const n = Object.keys(t);
  return class extends e {
    static get observedAttributes() {
      return n.map((s) => t[s].attribute);
    }
    constructor() {
      super(), this.__initialized = !1, this.__released = !1, this.__releaseCallbacks = [], this.__propertyChangedCallbacks = [], this.__updating = {}, this.props = {};
      for (let s of n)
        this[s] = void 0;
    }
    connectedCallback() {
      if (this.__initialized) return;
      this.__releaseCallbacks = [], this.__propertyChangedCallbacks = [], this.__updating = {}, this.props = Ne(this, t);
      const s = $e(this.props), l = this.Component, i = v;
      try {
        v = this, this.__initialized = !0, je(l) ? new l(s, {
          element: this
        }) : l(s, {
          element: this
        });
      } finally {
        v = i;
      }
    }
    async disconnectedCallback() {
      if (await Promise.resolve(), this.isConnected) return;
      this.__propertyChangedCallbacks.length = 0;
      let s = null;
      for (; s = this.__releaseCallbacks.pop(); ) s(this);
      delete this.__initialized, this.__released = !0;
    }
    attributeChangedCallback(s, l, i) {
      if (this.__initialized && !this.__updating[s] && (s = this.lookupProp(s), s in t)) {
        if (i == null && !this[s]) return;
        this[s] = t[s].parse ? ue(i) : i;
      }
    }
    lookupProp(s) {
      if (t)
        return n.find((l) => s === l || s === t[l].attribute);
    }
    get renderRoot() {
      return this.shadowRoot || this.attachShadow({
        mode: "open"
      });
    }
    addReleaseCallback(s) {
      this.__releaseCallbacks.push(s);
    }
    addPropertyChangedCallback(s) {
      this.__propertyChangedCallbacks.push(s);
    }
  };
}
function Me(e, t = {}, n = {}) {
  const {
    BaseElement: r = HTMLElement,
    extension: s,
    customElements: l = window.customElements
  } = n;
  return (i) => {
    if (!e) throw new Error("tag is required to register a Component");
    let o = l.get(e);
    return o ? (o.prototype.Component = i, o) : (o = Le(r, ve(t)), o.prototype.Component = i, o.prototype.registeredTag = e, l.define(e, o, s), o);
  };
}
function Ke(e) {
  const t = Object.keys(e), n = {};
  for (let r = 0; r < t.length; r++) {
    const [s, l] = ne(e[t[r]]);
    Object.defineProperty(n, t[r], {
      get: s,
      set(i) {
        l(() => i);
      }
    });
  }
  return n;
}
function Re(e) {
  if (e.assignedSlot && e.assignedSlot._$owner)
    return e.assignedSlot._$owner;
  let t = e.parentNode;
  for (; t; ) {
    if (t._$owner)
      return t._$owner;
    if (t.assignedSlot && t.assignedSlot._$owner)
      return t.assignedSlot._$owner;
    t = t.parentNode;
  }
  return e._$owner;
}
function Be(e) {
  return (t, n) => {
    const { element: r } = n;
    return M((s) => {
      const l = Ke(t);
      r.addPropertyChangedCallback((o, c) => l[o] = c), r.addReleaseCallback(() => {
        r.renderRoot.textContent = "", s();
      });
      const i = e(l, n);
      return xe(r.renderRoot, i);
    }, Re(r));
  };
}
function et(e, t, n) {
  return arguments.length === 2 && (n = t, t = {}), Me(e, t)(Be(n));
}
const z = 260, K = 64, fe = 200, G = 40, A = 24;
function tt(e) {
  const t = [];
  let n = A;
  for (const r of e)
    if (r.root) {
      t.push({ row: r.root, col: 0, x: A, y: n });
      let s = n;
      for (const l of r.children)
        s += K, t.push({ row: l, col: 1, x: A + z, y: s });
      n = s + K;
    } else
      for (const s of r.children)
        t.push({ row: s, col: 0, x: A, y: n }), n += K;
  return t;
}
function nt(e) {
  const t = /* @__PURE__ */ new Map();
  return e.map((n) => {
    const r = t.get(n.col) ?? A;
    return t.set(n.col, r + K), { ...n, x: A + n.col * z, y: r };
  });
}
function st(e, t) {
  const n = new Map(e.map((s) => [s.url, s])), r = [];
  for (const s of e)
    for (const l of t(s) || []) {
      const i = n.get(l);
      i && r.push({ from: i, to: s });
    }
  return r;
}
function rt(e) {
  const t = e.from.x + fe, n = e.from.y + G / 2, r = e.to.x, s = e.to.y + G / 2, l = Math.max(40, (r - t) / 2);
  return `M ${t} ${n} C ${t + l} ${n}, ${r - l} ${s}, ${r} ${s}`;
}
function lt(e) {
  const t = e.reduce((r, s) => Math.max(r, s.col), 0), n = e.reduce((r, s) => Math.max(r, s.y), 0);
  return { width: A * 2 + t * z + fe, height: n + G + A };
}
export {
  Ve as F,
  Fe as S,
  ne as a,
  ye as b,
  et as c,
  qe as d,
  $ as e,
  Ie as f,
  Xe as g,
  H as h,
  xe as i,
  Ge as j,
  lt as k,
  tt as l,
  st as m,
  Ye as n,
  Ue as o,
  rt as p,
  ze as q,
  We as r,
  Je as s,
  He as t,
  Qe as u,
  nt as v,
  De as w
};
