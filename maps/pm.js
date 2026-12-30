/* our own map on the phone: maharashtra.pmtiles cut into small files (/mh/0000.bin …), read straight from them — no server work */
(function () {
  'use strict';
  var head = null, P = {}, order = [], dirs = {};
  function part(k) {
    if (!P[k]) { P[k] = fetch('mh/' + ('000' + k).slice(-4) + '.bin').then(function (r) { if (!r.ok) throw new Error('map'); return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); }); P[k].catch(function () { delete P[k]; }); order.push(k); if (order.length > 260) delete P[order.shift()]; }
    return P[k];
  }
  function read(m, off, n) {
    var a = Math.floor(off / m.part), z = Math.floor((off + n - 1) / m.part), L = [];
    for (var k = a; k <= z; k++) L.push(part(k));
    return Promise.all(L).then(function (B) { var o = new Uint8Array(n), w = 0; B.forEach(function (b, i) { var s = i ? 0 : off - a * m.part, c = b.subarray(s, Math.min(b.length, s + n - w)); o.set(c, w); w += c.length; }); return o; });
  }
  function gun(b) { return b[0] === 31 && b[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function (x) { return new Uint8Array(x); }) : Promise.resolve(b); }
  function dir(b) {
    var i = 0, v = function () { var r = 0, m = 1, c; do { c = b[i++]; r += (c & 127) * m; m *= 128; } while (c > 127); return r; }, n = v(), e = [], t = 0, k;
    for (k = 0; k < n; k++) { t += v(); e.push([t, 0, 0, 0]); }
    for (k = 0; k < n; k++) e[k][3] = v();
    for (k = 0; k < n; k++) e[k][2] = v();
    for (k = 0; k < n; k++) { var o = v(); e[k][1] = o === 0 && k ? e[k - 1][1] + e[k - 1][2] : o - 1; }
    return e;
  }
  function id(z, x, y) {
    var acc = (Math.pow(4, z) - 1) / 3, n = Math.pow(2, z), d = 0;
    for (var s = n / 2; s >= 1; s /= 2) { var rx = (x & s) ? 1 : 0, ry = (y & s) ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { x = n - 1 - x; y = n - 1 - y; } var t = x; x = y; y = t; } }
    return acc + d;
  }
  function open() {
    return head || (head = fetch('mh/mh.json').then(function (r) { return r.json(); }).then(function (m) {
      return read(m, 0, Math.min(16384, m.size)).then(function (b) {
        var dv = new DataView(b.buffer), g = function (o) { return Number(dv.getBigUint64(o, true)); };
        m.root = [g(8), g(16)]; m.leaf = g(40); m.data = g(56);
        return gun(b.slice(m.root[0], m.root[0] + m.root[1])).then(function (d) { m.dir = dir(d); return m; });
      });
    }));
  }
  function look(m, d, t, depth) {
    var a = 0, z = d.length - 1, r = null;
    while (a <= z) { var k = (a + z) >> 1; if (d[k][0] <= t) { r = d[k]; a = k + 1; } else z = k - 1; }
    if (!r) return Promise.resolve(null);
    if (r[3] === 0) { if (depth > 3) return Promise.resolve(null); var q = r[1]; dirs[q] = dirs[q] || read(m, m.leaf + r[1], r[2]).then(gun).then(dir); dirs[q].catch(function () { delete dirs[q]; }); return dirs[q].then(function (e) { return look(m, e, t, depth + 1); }); }
    return t < r[0] + r[3] ? read(m, m.data + r[1], r[2]).then(gun) : Promise.resolve(null);
  }
  function tile(z, x, y) { return open().then(function (m) { return look(m, m.dir, id(z, x, y), 0); }); }
  window.BMPM = tile;
  if (window.maplibregl) maplibregl.addProtocol('bm', function (p) {
    var a = p.url.slice(5).split('/'); return tile(+a[0], +a[1], +a[2]).then(function (b) { return { data: b ? b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) : new ArrayBuffer(0) }; }).catch(function (e) { head = null; throw e; });
  });
})();
