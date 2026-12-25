// Library functions missing in the browsers of older Samsung TVs (Chromium 47-76). Prepended to repo/tv/*.js.
(function () {
  function def(o, k, f) { if (!o[k]) Object.defineProperty(o, k, { value: f, configurable: true, writable: true }); }
  def(Object, 'entries', function (o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }); });
  def(Object, 'values', function (o) { return Object.keys(o).map(function (k) { return o[k]; }); });
  def(Object, 'fromEntries', function (list) { var o = {}; Array.from(list).forEach(function (e) { o[e[0]] = e[1]; }); return o; });
  def(Array.prototype, 'includes', function (v) { return this.indexOf(v) >= 0 || (v !== v && this.some(function (x) { return x !== x; })); });
  def(Array.prototype, 'flat', function (d) {
    d = d === undefined ? 1 : d;
    return this.reduce(function (a, x) { return a.concat(Array.isArray(x) && d > 0 ? x.flat(d - 1) : [x]); }, []);
  });
  def(Array.prototype, 'flatMap', function (f, t) { return this.map(f, t).flat(); });
  def(Array.prototype, 'at', function (i) { return this[i < 0 ? this.length + i : i]; });
  def(String.prototype, 'at', function (i) { return this[i < 0 ? this.length + i : i]; });
  function pad(s, n, p) { p = p === undefined ? ' ' : String(p); var r = ''; while (p && r.length < n - s.length) r += p; return r.slice(0, Math.max(0, n - s.length)); }
  def(String.prototype, 'padStart', function (n, p) { return pad(this, n, p) + this; });
  def(String.prototype, 'padEnd', function (n, p) { return this + pad(this, n, p); });
  def(String.prototype, 'trimStart', function () { return this.replace(/^\s+/, ''); });
  def(String.prototype, 'trimEnd', function () { return this.replace(/\s+$/, ''); });
  def(String.prototype, 'replaceAll', function (a, b) { return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(typeof b === 'function' ? b(a) : b); });
  def(String.prototype, 'matchAll', function (re) {
    var r = new RegExp(re.source, re.flags), out = [], m, s = String(this);
    while ((m = r.exec(s))) { out.push(m); if (m[0] === '') r.lastIndex++; }
    return out[Symbol.iterator]();
  });
  def(Promise.prototype, 'finally', function (f) {
    return this.then(function (v) { return Promise.resolve(f()).then(function () { return v; }); },
      function (e) { return Promise.resolve(f()).then(function () { throw e; }); });
  });
  def(Promise, 'allSettled', function (list) {
    return Promise.all(Array.from(list).map(function (p) {
      return Promise.resolve(p).then(function (value) { return { status: 'fulfilled', value: value }; }, function (reason) { return { status: 'rejected', reason: reason }; });
    }));
  });
  if (typeof globalThis === 'undefined') self.globalThis = self;
})();
