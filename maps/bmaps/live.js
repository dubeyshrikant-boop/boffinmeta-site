/* 📡 थेट ठिकाण — the manager's screen (the same script in the program and on the phone). BMLIVE({el, side, m, base, near}) */
(function () {
  'use strict';
  var B = window.BMAPS, C = crypto.subtle, enc = new TextEncoder(), dec = new TextDecoder();
  var LONG = 20, PAL = ['#e6194b', '#0082c8', '#f58231', '#3cb44b', '#911eb4', '#e6ac00', '#00a8a8', '#f032e6', '#5b5bd6', '#8a5a00', '#d62f7f', '#2b8a3e'];
  function ub(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var t = atob(s + '==='.slice((s.length + 3) % 4)); var a = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; }
  function b(a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function mac(k, t) { return C.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']).then(function (h) { return C.sign('HMAC', h, enc.encode(t)); }); }
  function aes(k) { return C.importKey('raw', k, 'AES-GCM', false, ['encrypt', 'decrypt']); }
  function open(k, s) { var x = ub(s); return C.decrypt({ name: 'AES-GCM', iv: x.slice(0, 12) }, k, x.slice(12)).then(function (p) { return JSON.parse(dec.decode(p)); }); }
  function hex(a) { return Array.prototype.map.call(new Uint8Array(a), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function seal(k, x) { var iv = crypto.getRandomValues(new Uint8Array(12)); return C.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(JSON.stringify(x))).then(function (c) { var o = new Uint8Array(12 + c.byteLength); o.set(iv); o.set(new Uint8Array(c), 12); var t = ''; for (var i = 0; i < o.length; i += 4096) t += String.fromCharCode.apply(null, o.subarray(i, i + 4096)); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }); }
  function sha(t) { return C.digest('SHA-256', enc.encode(t)).then(hex); }
  /* a collector's key comes in a box only the society's private key (kept in the closed roster) opens: ECDH P-256 → AES-GCM */
  function unbox(jwk, t) {
    var p = t.split('.'); return Promise.all([C.importKey('jwk', jwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']), C.importKey('raw', ub(p[0]), { name: 'ECDH', namedCurve: 'P-256' }, false, [])])
      .then(function (k) { return C.deriveBits({ name: 'ECDH', public: k[1] }, k[0], 256); }).then(function (z) { return mac(z, 'box'); }).then(aes).then(function (k) { return open(k, p[1]); }).then(function (v) { return ub(v.k); });
  }
  /* the meeting point (boffinmaps/live/service.gs): plain text, so the browser asks no second question */
  B.ask = function (u, x) { x.op = 'bm'; return fetch(u, { method: 'POST', body: JSON.stringify(x) }).then(function (r) { if (!r.ok) throw new Error('net'); return r.json(); }); };
  B.crypto = { ub: ub, b: b, mac: mac, aes: aes, open: open, hex: hex, seal: seal, sha: sha };
  function dist(a, c) { var R = 6371000, r = Math.PI / 180, x = Math.sin((c[1] - a[1]) * r / 2), y = Math.sin((c[0] - a[0]) * r / 2), h = x * x + Math.cos(a[1] * r) * Math.cos(c[1] * r) * y * y; return 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); }
  B.dist = dist;
  function ago(ms) { var s = Math.max(0, Math.round(ms / 1000)); return s < 45 ? 'आत्ता' : s < 3600 ? B.deva(Math.max(1, Math.round(s / 60))) + ' मिनिटांपूर्वी' : s < 86400 ? B.deva(Math.floor(s / 3600)) + ' तासांपूर्वी' : B.deva(Math.floor(s / 86400)) + ' दिवसांपूर्वी'; }
  function hm(t) { return B.deva(new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })); }
  function far(m) { return m < 1000 ? B.deva(Math.round(m / 10) * 10) + ' मी.' : B.deva((m / 1000).toFixed(1)) + ' किमी'; }
  function ini(n) { return n.replace(/^(श्री|सौ|श्रीमती|कु|shri|smt|mr|mrs)\.?\s+/i, '').split(/\s+/).slice(0, 2).map(function (w) { var g = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter('mr').segment(w), function (z) { return z.segment; }) : w; return g[0] || ''; }).join(''); }

  window.BMLIVE = function (o) {
    var O = {}, off = 0, sel = null, first = true, map = null, keysP, K = {}, ver = null, tm = 0, turn = 0, stop = false, note = o.note || function () {};
    var M = ub(o.m), side = o.side;
    keysP = Promise.all([mac(M, 'room'), mac(M, 'read'), mac(M, 'roster').then(aes)]).then(function (r) { K.room = hex(r[0]).slice(0, 32); K.read = b(r[1]); K.roster = r[2]; });
    var mapP = B.open(o.el, o.center ? { center: o.center, zoom: 12 } : {}).then(function (m) {
      map = m;
      m.addSource('tr', { type: 'geojson', lineMetrics: true, data: { type: 'FeatureCollection', features: [] } });
      m.addLayer({ id: 'trw', type: 'line', source: 'tr', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 10, 'line-opacity': .85 } });
      m.addLayer({ id: 'trc', type: 'line', source: 'tr', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-width': 6 } });
      m.on('dragstart', function () { follow = false; hand = true; }); m.on('zoomstart', function (e) { if (e.originalEvent) hand = true; }); m.on('resize', function () { if (!sel && !hand) fit(); });
      Object.keys(O).forEach(function (i) { if (O[i].p) glide(O[i]); }); if (fit()) first = false;
      return m;
    }).catch(function () { return null; });                 /* an old phone without a map still gets the list, the minutes and 📞 */
    var follow = false, hand = false;                      /* hand = the user moved the map himself */
    function officer(id) { return O[id] || (O[id] = { id: id, n: '…', t: 0, st: 0, c: PAL[Object.keys(O).length % PAL.length] }); }
    function key(x) { if (x.kb !== x.box) { x.kb = x.box; x.k = unbox(K.jwk, x.box).then(function (k) { return mac(k, 'e'); }).then(aes); } return x.k; }
    function live(x) { return x.st === 1 && x.p && Date.now() + off - x.t < 5 * 60000; }
    function state(x) { if (!x.box) return ['off', '⏳ परवानगीची वाट']; if (x.box === 'x') return ['off', 'त्यांनी जोडणी काढली']; if (!x.t || !x.p && !x.st) return ['off', x.t ? 'ड्युटी संपली' + (x.t ? ' · ' + ago(Date.now() + off - x.t) : '') : '✔ जोडले — ड्युटी सुरू केलेली नाही']; if (!x.st) return ['off', 'ड्युटी संपली · ' + ago(Date.now() + off - x.t)]; var d = Date.now() + off - x.t, g = d < 5 * 60000 && (x.v || {}).g; return g ? ['late', g === 1 ? '⚠ फोनचे Location बंद आहे' : '⚠ GPS मिळत नाही'] : [d < 5 * 60000 ? 'on' : 'late', (d < 5 * 60000 ? '' : 'संपर्क नाही — ') + ago(d)]; }
    /* why, and the one thing to do: shown under his name */
    function why(x) {
      if (state(x)[0] !== 'late') return ''; var v = x.v || {};
      if (Date.now() + off - x.t < 5 * 60000) return (v.g === 1 ? 'त्यांना फोनचे Location सुरू करायला सांगा.' : 'ते इमारतीत असतील किंवा फोनचे Location बंद असेल. फोन करून विचारा.') + (x.p ? ' नकाशावर शेवटचे ठिकाण आहे.' : '');
      return (v.b >= 0 && v.b <= 5 ? 'फोनची बॅटरी संपली असावी (शेवटी ' + B.deva(v.b) + '%).' : 'फोनचे इंटरनेट बंद असेल किंवा ॲप बंद झाले असेल.') + ' 📞 दाबून विचारा.';
    }
    /* minutes at one place: counted on his phone (v.i, seconds), running on while he is on duty; under 5 minutes = not «stopped» */
    function stay(x) { var v = x.v || {}; if (!live(x) || v.g || !(v.i >= 0)) return 0; var m = Math.floor((v.i + Math.max(0, Date.now() + off - x.t) / 1000) / 60); return m >= 5 ? m : 0; }
    function marker(x) {
      if (!x.mk) {
        var e = B.el('div', 'bml'); e.style.setProperty('--c', x.c); e.appendChild(B.el('i')); x.face = B.el('b', '', ini(x.n)); e.appendChild(x.face); x.tag = B.el('span', '', x.n); e.appendChild(x.tag);
        e.onclick = function (ev) { ev.stopPropagation(); choose(x.id); };
        x.at = x.p.slice(); x.mk = B.mark(map, e, x.p[0], x.p[1]);
      }
      x.face.textContent = ini(x.n); var w = stay(x); x.tag.textContent = x.n.split(/\s+/)[0] + (w ? ' · ⏸ ' + B.deva(w) + ' मि.' : ''); x.mk.getElement().className = x.mk.getElement().className.replace(/ (on|off|late|sel)\b/g, '') + ' ' + state(x)[0] + (sel === x.id ? ' sel' : ''); x.tag.className = w >= LONG ? 'long' : '';
    }
    function glide(x) {                                   /* the mark slides to the new place, it does not jump */
      if (!map) return; marker(x);
      var a = x.at.slice(), z = x.p.slice(), t0 = performance.now(), T = document.hidden || dist(a, z) > 5000 ? 0 : 1400, run = x.run = {};
      (function step(t) { if (x.run !== run) return; var q = T ? Math.min(1, Math.max(0, (t - t0) / T)) : 1, e = q * (2 - q); x.at = [a[0] + (z[0] - a[0]) * e, a[1] + (z[1] - a[1]) * e]; x.mk.setLngLat(x.at); if (q < 1) requestAnimationFrame(step); })(t0);
      if (follow && sel === x.id) map.easeTo({ center: z, duration: 1200 });
    }
    /* points kept on his phone while there was no internet: q = [seconds before, Δlat, Δlon (1e-5°), …] seen from p */
    function kept(v, t) { var o = [], q = v.q || [], i; if (v.p) for (i = 0; i + 2 < q.length; i += 3) o.push([v.p[1] + q[i + 2] / 1e5, v.p[0] + q[i + 1] / 1e5, t - q[i] * 1000]); return o; }
    function take(x, r) {
      x.t = r.t; x.st = r.st;
      if (!r.d) { x.p = null; if (x.mk) { x.mk.remove(); x.mk = null; } return Promise.resolve(); }
      return key(x).then(function (k) { return open(k, r.d); }).then(function (v) {
        if (r.t < x.t) return;
        if (v.n && x.n === '…') x.n = v.n;
        x.v = v;
        if (v.p) { x.p = [v.p[1], v.p[0]]; if (map) glide(x); } else { x.p = null; x.v = v.g ? v : {}; x.run = {}; if (x.mk) { x.mk.remove(); x.mk = null; } }
        if (sel === x.id && x.tr && v.p && r.st) { x.tr = x.tr.concat(kept(v, r.t), v.g ? [] : [[v.p[1], v.p[0], r.t]]).sort(function (a, c) { return a[2] - c[2]; }); trail(x); }
      }).catch(function () { x.p = x.p || null; });
    }
    function stops(tr) {
      var S = [], i = 0;
      while (i < tr.length) { var j = i; while (j + 1 < tr.length && dist(tr[i], tr[j + 1]) < 70) j++; var till = j + 1 < tr.length ? tr[j + 1][2] : tr[j][2]; if (till - tr[i][2] >= 300000 && till - tr[j][2] < 900000) S.push({ at: tr[i], a: tr[i][2], z: till }); i = j + 1; }
      return S;
    }
    function trail(x) {
      if (!map) return; var p = (x && x.tr || []), f = p.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: p.map(function (q) { return [q[0], q[1]]; }) } }] : [];
      map.getSource('tr').setData({ type: 'FeatureCollection', features: f });
      if (x) map.setPaintProperty('trc', 'line-gradient', ['interpolate', ['linear'], ['line-progress'], 0, '#ffd43b', .5, '#ff922b', 1, x.c]);
      (x && x.km || []).forEach(function (m) { m.remove(); });
      if (x && p.length > 1) { var s = B.el('div', 'bml-s', '🚩 ' + hm(p[0][2])); x.km = [B.mark(map, s, p[0][0], p[0][1], 'bottom')]; stops(p).forEach(function (q, i) { var e = B.el('div', 'bml-n', B.deva(i + 1)); e.style.background = x.c; x.km.push(B.mark(map, e, q.at[0], q.at[1])); }); }
    }
    function choose(id) {
      var x = O[id], old = sel && O[sel]; if (old && old.km) { old.km.forEach(function (m) { m.remove(); }); old.km = []; }
      sel = sel === id ? null : id; follow = !!sel; trail(null);
      if (sel && x.p && map) map.flyTo({ center: x.p, zoom: Math.max(map.getZoom(), 15), duration: 900 });
      if (sel) { x.tr = null; ask(); }
      Object.keys(O).forEach(function (i) { if (O[i].p && map) marker(O[i]); }); draw();
    }
    function near(p) {
      if (!o.near || !o.near.length || !p) return ''; var best = null, bd = 400;
      o.near.forEach(function (a) { var d = dist(p, [a.lo, a.la]); if (d < bd) { bd = d; best = a; } });
      return best ? '🏠 ' + best.n + ' यांच्या घरापासून ' + far(Math.max(bd, 10)) : '';
    }
    function draw() {
      if (!side) return; side.textContent = '';
      var L = Object.keys(O).map(function (i) { return O[i]; }).sort(function (a, c) { return ((stay(c) >= LONG) - (stay(a) >= LONG)) || (live(c) - live(a)) || (c.st - a.st) || a.n.localeCompare(c.n, 'mr'); });
      var h = B.el('div', 'bml-h', B.deva(L.filter(function (x) { return x.st === 1 && Date.now() + off - x.t < 5 * 60000; }).length) + ' जण आत्ता ड्युटीवर'); h.appendChild(B.el('small', '', ' · एकूण ' + B.deva(L.length))); side.appendChild(h);
      L.forEach(function (x) {
        var s = state(x), r = B.el('div', 'bml-r ' + s[0] + (sel === x.id ? ' sel' : '')); r.setAttribute('role', 'button'); r.tabIndex = 0; r.onkeydown = function (ev) { if (ev.key === 'Enter') choose(x.id); }; r.style.setProperty('--c', x.c);
        r.appendChild(B.el('i', '', ini(x.n))); var t = B.el('span'); t.appendChild(B.el('b', '', x.n)); t.appendChild(B.el('small', '', s[1])); r.appendChild(t);
        var v = x.v || {}, w = stay(x), e = B.el('em', w >= LONG ? 'long' : ''); if (live(x) && !v.g) e.textContent = w ? '⏸ ' + B.deva(w) + ' मि. थांबले' : (v.s > 12 ? '🏍 ' + B.deva(Math.round(v.s)) + ' किमी/ता' : v.s > 1.5 ? '🚶 चालत' : v.a > 200 ? '📍 अंदाजे ±' + far(v.a) : '📍 थांबले') + (v.b >= 0 ? '  🔋' + B.deva(v.b) + '%' : ''); r.appendChild(e);
        if (o.invite && (!x.box || x.box === 'x')) { var q = B.el('button', 'bml-q', '📩 परवानगी मागा'); q.onclick = function (ev) { ev.stopPropagation(); o.invite(x); }; r.appendChild(q); }
        if (/^[6-9]\d{9}$/.test(x.m || '')) { var c = B.link('tel:+91' + x.m, '📞'); c.className = 'bml-c'; c.title = x.n + ' यांना फोन करा — ' + x.m; c.setAttribute('aria-label', c.title); c.onclick = function (ev) { ev.stopPropagation(); }; r.appendChild(c); }
        var y = why(x); if (y) r.appendChild(B.el('div', 'bml-w', y));
        if (sel === x.id && (x.p || (x.tr || []).length || o.extra)) {
          var d = B.el('div', 'bml-d'); var nr = near(x.p); if (nr) d.appendChild(B.el('p', '', nr));
          var km = 0, tr = x.tr || []; for (var i = 1; i < tr.length; i++) km += dist(tr[i - 1], tr[i]);
          if (tr.length) d.appendChild(B.el('p', '', 'आजचा प्रवास ' + far(km) + (tr.length ? ' · सुरुवात ' + hm(tr[0][2]) : '') + (v.a ? ' · अचूकता ±' + B.deva(Math.round(v.a)) + ' मी.' : '')));
          stops(tr).forEach(function (q, i) { var w = near(q.at), e = B.el('div', 'bml-t', B.deva(i + 1) + '. ' + hm(q.a) + ' ते ' + hm(q.z) + ' — ' + B.deva(Math.round((q.z - q.a) / 60000)) + ' मिनिटे थांबले' + (w ? ' · ' + w : '')); e.onclick = function (ev) { ev.stopPropagation(); follow = false; if (map) map.flyTo({ center: [q.at[0], q.at[1]], zoom: 17 }); }; d.appendChild(e); });
          if (x.p) { var g = B.link('https://www.google.com/maps/dir/?api=1&destination=' + x.p[1] + ',' + x.p[0], '🧭 तेथे जाण्याचा रस्ता'); g.target = '_blank'; g.rel = 'noopener'; g.onclick = function (ev) { ev.stopPropagation(); }; d.appendChild(g); } if (o.extra) o.extra(x, d); r.appendChild(d);
        }
        r.onclick = function () { choose(x.id); }; side.appendChild(r);
      });
      if (!L.length) side.appendChild(B.el('p', 'mute', o.empty || 'अजून एकही वसुली अधिकारी जोडलेला नाही.'));
    }
    function fit() { if (!map) return 0; var p = Object.keys(O).map(function (i) { return O[i]; }).filter(function (x) { return x.p && x.st; }).map(function (x) { return x.p; }); if (!p.length) p = Object.keys(O).map(function (i) { return O[i].p; }).filter(Boolean); if (p.length) B.fit(map, p, 80); return p.length; }
    /* somebody on duty drove out of the picture: the map follows, unless the user moved it himself */
    function lost() { if (!map || hand || sel) return false; var g = map.getBounds(); return Object.keys(O).some(function (i) { return O[i].p && live(O[i]) && !g.contains(O[i].p); }); }
    function list(R) {
      Object.keys(O).forEach(function (i) { if (!R.o[i]) { if (O[i].mk) O[i].mk.remove(); if (sel === i) { sel = null; trail(null); } delete O[i]; } });
      Object.keys(R.o).forEach(function (i) { var x = officer(i); x.n = R.o[i].n; x.m = R.o[i].m; });
      K.jwk = R.k; if (o.onroster) o.onroster(R);
      if (R.c && !o._off) { o._off = 1; mapP.then(function () { if (!map) return; B.mark(map, B.el('div', 'bhu-o', '🏢'), R.c[1], R.c[0], 'bottom'); if (first) map.jumpTo({ center: [R.c[1], R.c[0]], zoom: 12 }); }); }
    }
    function way(x, P) {
      return key(x).then(function (k) { return Promise.all(P.map(function (q) { return open(k, q[1]).then(function (v) { return kept(v, q[0]).concat(v.p && !v.g ? [[v.p[1], v.p[0], q[0]]] : []); }).catch(function () { return []; }); })); })
        .then(function (p) { x.tr = [].concat.apply([], p).sort(function (a, c) { return a[2] - c[2]; }); if (sel === x.id) { trail(x); if (map && !x.p && x.tr.length) B.fit(map, x.tr.map(function (q) { return [q[0], q[1]]; }), 70); } });
    }
    /* the 30 days: the pay card in place of the list; the money is seen by the service itself, so the map opens without any code */
    var payEl = null, warn = null;
    function rs(n) { return '₹' + B.deva(n.toLocaleString('en-IN')); }
    function day(t) { return B.deva(t.split('-').reverse().join('-')); }
    /* the unit's own amount to Boffin's UPI ID: QR (another phone / computer) + «UPI ॲप उघडा» (this phone); the service sees the money itself */
    var MAIL = 'bmaps.mail', HELP = 'https://wa.me/919175233969?text=';
    function help(t) { var a = B.link(HELP + encodeURIComponent('Boffin Maps: ' + t + (o.name ? ' (' + o.name() + ')' : '')), '💬 अडचण आली? Boffin Meta ला WhatsApp करा'); a.className = 'bml-hp'; a.target = '_blank'; a.rel = 'noopener'; return a; }
    /* the money may be on its way: the same amount comes back at once, he is never led to pay twice */
    function again(box, w) { keysP.then(function () { return B.ask(o.api, { a: 'pay', room: K.room, read: K.read, mail: localStorage[MAIL] }); }).then(function (j) { if (j.ok) qr(box, j, w); else pay(box); }).catch(function () { pay(box); }); }
    function pay(box) {
      box.textContent = ''; box.parentNode.classList.remove('bml-q'); var f = B.el('form'), i = B.el('input'), g = B.el('button', '', 'पुढे ›'), e = B.el('p', 'bml-pe'); i.type = 'email'; i.required = true; i.maxLength = 120; i.placeholder = 'बिलासाठी ई-मेल'; i.autocomplete = 'email'; try { i.value = localStorage[MAIL] || ''; } catch (x) { /* private window */ }
      if (o.name && o.name()) { var nm = B.el('p', 'bml-nm', 'बिल या नावाने: ' + o.name() + ' '); if (o.rename) { var rn = B.el('a', '', '✎ बदला'); rn.href = '#'; rn.onclick = function (v) { v.preventDefault(); o.rename(); }; nm.appendChild(rn); } box.appendChild(nm); }
      f.appendChild(i); f.appendChild(g); f.appendChild(e); box.appendChild(f);
      f.onsubmit = function (v) {
        v.preventDefault(); g.disabled = true; e.textContent = '';
        keysP.then(function () { return B.ask(o.api, { a: 'pay', room: K.room, read: K.read, mail: i.value }); }).then(function (j) {
          if (j.ok) { try { localStorage[MAIL] = j.mail; } catch (x) { /* */ } return qr(box, j); }
          e.textContent = j.error === 'mail' ? 'ई-मेल बरोबर लिहा.' : j.error === 'full' ? 'सध्या नवीन युनिटसाठी जागा नाही. पैसे भरू नका. थोड्या दिवसांनी पुन्हा पाहा.' : j.error === 'early' ? 'सेवा ' + day(j.till) + ' पर्यंत सुरू आहे.' : 'थोड्या वेळाने पुन्हा दाबा.';
        }).catch(function () { e.textContent = 'इंटरनेट पाहा आणि पुन्हा दाबा.'; }).then(function () { g.disabled = false; });
      };
    }
    function qr(box, j, w) {
      var u = 'upi://pay?pa=' + j.upi + '&pn=' + encodeURIComponent('Boffin Meta LLP') + '&am=' + j.amt + '&cu=INR&tn=' + encodeURIComponent('Boffin Maps ' + K.room.slice(0, 6)), n = B.deva(Number(j.amt).toLocaleString('en-IN', { minimumFractionDigits: 2 }));
      box.textContent = ''; box.parentNode.classList.add('bml-q');
      if (w) box.appendChild(B.el('p', 'bml-ok', (w === 2 ? '✔ तुमचा UTR क्रमांक मिळाला आहे. पैशांची खात्री झाली की सेवा सुरू होईल. ' : 'पैसे भरले असतील तर खाली UTR क्रमांक लिहा. ') + 'पुन्हा पैसे भरू नका.'));
      box.appendChild(B.el('h3', 'bml-step', '१. पैसे भरा'));
      box.appendChild(B.el('strong', 'bml-pa', '₹' + n)); box.appendChild(B.el('p', '', 'अगदी हीच रक्कम भरा. त्यावरून तुमचे पैसे ओळखले जातात.'));
      var IP = /iPhone|iPad/i.test(navigator.userAgent), W = IP ? [['GPay ने भरा', 'gpay://upi/pay', '#1a73e8'], ['PhonePe ने भरा', 'phonepe://pay', '#5f259f'], ['Paytm ने भरा', 'paytmmp://pay', '#0b7a9e']] : /Android/i.test(navigator.userAgent) ? [['GPay / PhonePe ने भरा', 'upi://pay', '#0b6b49']] : [];
      W.forEach(function (z) { var a = B.el('a', 'bml-p2', z[0]); a.href = u.replace('upi://pay', z[1]); a.style.background = z[2]; box.appendChild(a); });
      if (window.upiCard) { var d = B.el('div', 'bml-qr'); d.innerHTML = upiCard(u, j.upi); box.appendChild(d); }
      box.appendChild(B.el('small', '', 'UPI ॲपने नकार दिला तर या QR चा स्क्रीनशॉट घ्या आणि UPI ॲपमध्ये Scan → Gallery मधून तो निवडा.'));
      box.appendChild(B.el('h3', 'bml-step', '२. UTR क्रमांक लिहा'));
      var f = B.el('form'), i = B.el('input'), g = B.el('button', '', 'सेवा सुरू करा'), e = B.el('p', 'bml-pe'); i.inputMode = 'numeric'; i.maxLength = 16; i.placeholder = 'UTR क्रमांक (१२ अंकी)'; i.setAttribute('aria-label', 'UTR क्रमांक, १२ अंकी'); i.autocomplete = 'off';
      box.appendChild(B.el('p', '', 'पैसे भरल्यावर UPI ॲपमध्ये UTR किंवा UPI Ref क्रमांक दिसतो. तो लिहिला की नकाशा लगेच उघडतो.'));
      f.appendChild(i); f.appendChild(g); f.appendChild(e); box.appendChild(f);
      var bm = B.el('p', '', 'पैशांची खात्री झाली की बिल येईल: ' + j.mail + ' '), ch = B.el('a', '', '✎ बदला'); ch.href = '#'; ch.onclick = function (v) { v.preventDefault(); pay(box); }; bm.appendChild(ch); box.appendChild(bm);
      f.onsubmit = function (v) {
        v.preventDefault(); var r = i.value.replace(/[०-९]/g, function (c) { return '०१२३४५६७८९'.indexOf(c); }).replace(/\D/g, ''); e.className = 'bml-pe'; e.textContent = '';
        if (r.length !== 12) { e.textContent = 'UTR क्रमांक १२ अंकी असतो. तो बरोबर लिहा.'; i.focus(); return; }
        g.disabled = true; g.textContent = 'सुरू करत आहे…';
        B.ask(o.api, { a: 'utr', room: K.room, read: K.read, ref: r }).then(function (j) {
          if (j.open) { if (warn) { warn.remove(); warn = null; } return ask(); }
          e.className = j.ok ? 'bml-pe bml-ok' : 'bml-pe'; e.textContent = j.ok ? '✔ क्रमांक मिळाला. पैशांची खात्री झाली की सेवा सुरू होईल. पुन्हा पैसे भरू नका.' : { ref: 'UTR क्रमांक १२ अंकी असतो. तो बरोबर लिहा.', used: 'हा UTR क्रमांक आधीच वापरला आहे. खाली WhatsApp वर कळवा.' }[j.error] || 'थोड्या वेळाने पुन्हा दाबा.'; })
          .catch(function () { e.textContent = 'इंटरनेट पाहा आणि पुन्हा दाबा.'; }).then(function () { g.disabled = false; g.textContent = 'सेवा सुरू करा'; });
      };
    }
    function due(j) {
      note('on'); Object.keys(O).forEach(function (i) { if (O[i].mk) O[i].mk.remove(); }); O = api.officers = {}; sel = null; ver = null; first = true; if (warn) { warn.remove(); warn = null; } if (map) trail(null);
      if (!payEl) {
        payEl = B.el('div', 'bml-pay'); side.style.display = 'none'; side.parentNode.insertBefore(payEl, side); if (o.due) o.due(true, j);
        if (j.no) payEl.appendChild(B.el('p', 'bml-no', 'तुम्ही लिहिलेल्या UTR चे पैसे खात्यात दिसले नाहीत. क्रमांक पुन्हा पाहा किंवा WhatsApp वर कळवा.'));
        payEl.appendChild(B.el('b', '', j.till ? '३० दिवस पूर्ण झाले (' + day(j.till) + ')' : 'थेट ठिकाण सुरू करा')); payEl.appendChild(B.el('strong', '', rs(j.price)));
        payEl.appendChild(B.el('p', '', B.deva(j.days) + ' दिवस · ' + B.deva(j.max) + ' एजंटपर्यंत · एक संस्था किंवा एक शाखा'));
        var box = B.el('div', 'bml-pm'); payEl.appendChild(box); payEl.appendChild(B.el('small', '', 'कोड किंवा पासवर्ड नाही. भरलेले पैसे परत मिळत नाहीत.')); payEl.appendChild(help('मदत हवी आहे.'));
        var m = ''; try { m = localStorage[MAIL] || ''; } catch (x) { /* private window */ }
        if (j.wait && m) again(box, j.wait); else pay(box);
        if (o.old) o.old(payEl);
      }
    }
    function paid(j) { payEl.remove(); payEl = null; side.style.display = ''; if (o.due) o.due(false, j); note('on'); }
    /* open on trust: one line until the money is found, then one line that it was */
    var look = null;
    function chk(j) {
      if (j.chk && !look) { look = B.el('div', 'bml-look', 'सेवा सुरू आहे. पैशांची खात्री होत आहे.'); side.parentNode.insertBefore(look, side); }
      else if (!j.chk && look) { var l = look; look = null; if (!j.ok) return l.remove(); l.className = 'bml-look ok'; l.textContent = '✔ पैसे मिळाले. सेवा ' + day(j.till) + ' पर्यंत. बिल ई-मेलवर येईल.'; setTimeout(function () { l.remove(); }, 60000); }
    }
    function soon(j) {                                       /* the last three days: pay early, the days are added at the end */
      if (!warn) { warn = B.el('div', 'bml-due'); warn.appendChild(B.el('span')); var g = B.el('button', '', 'आत्ताच भरा'), box = B.el('div', 'bml-pm'); g.onclick = function () { g.remove(); pay(box); }; warn.appendChild(g); warn.appendChild(box); side.parentNode.insertBefore(warn, side); }
      warn.firstChild.textContent = j.left > 0 ? 'सेवा ' + B.deva(j.left) + ' दिवसांत संपेल.' : 'सेवेचा आज शेवटचा दिवस आहे.';
    }
    /* ask → show → ask again: 4 s while someone is on duty, 5 s otherwise, slower and slower while the service does not answer; nothing while the page is hidden */
    var fails = 0;
    function ask() {
      clearTimeout(tm); if (stop || document.hidden) return; var me = ++turn, want = sel && !(O[sel] || {}).tr ? sel : null;
      return keysP.then(function () { return B.ask(o.api, { a: 'live', room: K.room, read: K.read, v: ver, trail: want }); }).then(function (j) {
        if (me !== turn) return;
        if (j.error === 'key') { stop = true; note('key'); return; }
        if (j.error === 'due') { fails = 0; till = j.till; chk(j); return due(j); } if (payEl && j.ok) paid(j); if (j.ok) chk(j); if (j.left <= 3) soon(j); else if (warn) { warn.remove(); warn = null; }
        if (!j.ok) throw new Error('net');
        fails = 0; till = j.till; off = j.now - Date.now(); note('on');
        return (j.roster ? open(K.roster, j.roster).then(function (R) { list(R); ver = j.v; }) : Promise.resolve()).then(function () { draw();
          var fresh = false;
          return Promise.all(j.all.filter(function (r) { return O[r.id]; }).map(function (r) {
            var x = O[r.id], was = live(x); x.box = r.k; if (r.t === x.t && r.st === x.st) return;
            return take(x, r).then(function () { if (!was && live(x)) fresh = true; }).catch(function () { /* one unreadable phone never hides the others */ });
          })).then(function () { if (want && j.trail && O[want]) return way(O[want], j.trail); }).then(function () { if ((first || fresh || lost()) && !sel && fit()) first = false; draw(); });
        }).catch(function () { note('bad'); });
      }).catch(function () { if (me === turn) { fails++; if (fails > 1 || navigator.onLine === false) note(navigator.onLine === false ? 'off' : 'busy'); } }).then(function () { if (me === turn && !stop) tm = setTimeout(ask, fails > 1 ? Math.min(30000, 4000 * Math.pow(1.6, fails)) * (.8 + Math.random() * .4) : Object.keys(O).some(function (i) { return live(O[i]); }) ? 4000 : 5000); });
    }
    var till = '';
    window.addEventListener('online', function () { fails = 0; ask(); });
    var api = { call: function (a, x) { return keysP.then(function () { x.a = a; x.room = K.room; x.read = K.read; return B.ask(o.api, x); }); }, till: function () { return till ? day(till) : ''; }, fit: function () { sel = null; follow = hand = false; trail(null); fit(); draw(); }, map: mapP, officers: O, choose: choose, ask: ask };
    ask(); draw(); setInterval(function () { draw(); Object.keys(O).forEach(function (i) { if (O[i].mk) marker(O[i]); }); }, 15000);
    document.addEventListener('visibilitychange', function () { if (sel && O[sel] && !document.hidden) O[sel].tr = null; ask(); });
    return api;
  };
})();
