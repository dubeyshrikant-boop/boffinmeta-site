/* Boffin Control — the main user's screen (the app and the page are the same). Two ways in:
   his own start here (his number + the collectors' numbers; keys are made on this phone), or the link of सहकार जगदीश (only to look). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, X = BMAPS.crypto, ok = /^[A-Za-z0-9_-]{43}$/, net = $('net'), S = null, R = null, me = null, HERE = new URL('.', location.href.split('#')[0]).href;
  function get() { try { return JSON.parse(localStorage.getItem('bm.c') || 'null'); } catch (e) { return null; } }
  function put(v) { try { if (v) localStorage.setItem('bm.c', JSON.stringify(v)); else localStorage.removeItem('bm.c'); } catch (e) { /* private window */ } }
  function rnd(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  function say(t) { net.hidden = !t; net.textContent = t || ''; }
  function number(t) { var n = t.replace(/[०-९]/g, function (c) { return '०१२३४५६७८९'.indexOf(c); }).replace(/\D/g, ''); if (n.length === 12 && n.slice(0, 2) === '91') n = n.slice(2); if (n.length === 11 && n[0] === '0') n = n.slice(1); return /^[6-9]\d{9}$/.test(n) ? n : ''; }
  /* the list of collectors to the service — the same as boffinmaps/live.py setup_body */
  function setup(v) {
    var M = X.ub(v.m), P = Object.keys(v.o).map(function (i) { return X.sha('bm1|' + v.o[i].m).then(function (h) { return { id: i, h: h }; }); }), room, x = X.ub(v.k.x), y = X.ub(v.k.y), pub = new Uint8Array(65);
    pub[0] = 4; pub.set(x, 1); pub.set(y, 33);
    return X.mac(M, 'room').then(function (r) { room = X.hex(r).slice(0, 32); return Promise.all([Promise.all(P), X.mac(M, 'read').then(function (r) { return X.sha(X.b(r)); }), X.mac(M, 'roster').then(X.aes).then(function (k) { return X.seal(k, { s: v.s, c: null, o: v.o, k: v.k }); })]); })
      .then(function (a) { return BMAPS.ask(BMAPI, { a: 'setup', room: room, admin: v.a, read: a[1], officers: a[0], roster: a[2], pub: X.b(pub), soc: v.s, mob: v.n }); })
      .then(function (r) { if (!r.ok) throw new Error(r.msg === 'unknown' ? 'soon' : 'net'); put(v); me = v; if (S) S.ask(); });
  }
  function pair() { return crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']).then(function (k) { return crypto.subtle.exportKey('jwk', k.privateKey); }).then(function (j) { return { kty: 'EC', crv: 'P-256', d: j.d, x: j.x, y: j.y }; }); }
  function share(o) { location.href = 'https://wa.me/91' + o.m + '?text=' + encodeURIComponent('नमस्कार ' + o.n + ',\n' + me.s + ' आपल्या ड्युटीच्या वेळी आपले ठिकाण पाहू इच्छिते.\n\nपरवानगी देण्यासाठी ही लिंक उघडा आणि «परवानगी द्या» दाबा:\n' + HERE + 'duty#' + o.m + '\n\nनंतर कामावर निघताना «ड्युटी सुरू» आणि काम संपल्यावर «ड्युटी संपवा» दाबा.'); }
  function copy() { return JSON.parse(JSON.stringify(me)); }
  function extra(x, d) {
    if (!me || !me.a) return;
    var w = BMAPS.el('div', 'act'), a = BMAPS.el('button', '', x.box && x.box !== 'x' ? '💬 लिंक पुन्हा पाठवा' : '📩 परवानगी मागा'), c = BMAPS.el('button', '', '🔄 फोन बदलला'), z = BMAPS.el('button', 'x', '✕ काढा'), bad = function () { alert('इंटरनेट पाहा आणि पुन्हा दाबा.'); };
    a.onclick = function (e) { e.stopPropagation(); share(me.o[x.id]); };
    c.onclick = function (e) { e.stopPropagation(); if (!confirm('जुना फोन बंद करून ' + x.n + ' यांचा नवीन फोन जोडायचा?')) return; var v = copy(); v.o[X.hex(rnd(4))] = v.o[x.id]; delete v.o[x.id]; setup(v).catch(bad); };
    z.onclick = function (e) { e.stopPropagation(); if (!confirm(x.n + ' यांना यादीतून काढायचे? त्यांची जोडणी बंद होईल.')) return; var v = copy(); delete v.o[x.id]; setup(v).catch(bad); };
    w.appendChild(a); if (x.box) w.appendChild(c); w.appendChild(z); d.appendChild(w);
  }
  function run(v) {
    me = v; $('first').hidden = true; $('in').hidden = false; $('all').hidden = false; $('add').hidden = !v.a; if (v.s) $('soc').textContent = v.s;
    S = BMLIVE({ el: $('map'), side: $('side'), m: v.m, api: BMAPI, extra: v.a ? extra : null, invite: v.a ? function (x) { share(me.o[x.id]); } : null, empty: v.a ? 'वर «➕ एजंट» दाबा आणि कलेक्शन एजंटचे नाव व मोबाइल नंबर लिहा.' : null,
      due: function (d) { $('add').hidden = d || !v.a; $('all').hidden = d; $('sheet').hidden = true; },
      onroster: function (r) { R = r; if (r.s) $('soc').textContent = r.s; if (me.a && !me.k && r.k) { me.k = r.k; me.o = r.o; me.s = r.s; put(me); } },
      note: function (k) { say({ off: '⏳ इंटरनेट तुटले — पुन्हा जोडत आहे…', key: '⚠ ही लिंक आता चालत नाही. कार्यालयातून नवीन लिंक घ्या.', bad: '⚠ माहिती उघडता आली नाही.' }[k]); if (k === 'key' && !v.a) put(null); } });
    $('all').onclick = function () { S.fit(); };
  }
  BMAPS.cfg = { style: 'bmaps/style.json', base: HERE.slice(0, -1), logo: 'bmaps/logo.svg' };
  $('add').onclick = function () { $('sheet').hidden = $('new').hidden = false; $('perm').hidden = true; $('who').value = $('wmob').value = ''; $('who').focus(); };
  $('more').onclick = function () { $('sheet').hidden = true; location.href = 'https://wa.me/91' + me.n + '?text=' + encodeURIComponent('Boffin Maps: ' + me.s + '\nदुसऱ्या फोनवर किंवा संगणकावर हेच युनिट उघडण्यासाठी (ही लिंक कोणाला देऊ नका):\n' + HERE + '#o.' + me.m + '.' + me.a + '.' + me.n); };
  $('close').onclick = $('later').onclick = function () { $('sheet').hidden = true; };
  function fail(e) { alert(e && e.message === 'soon' ? 'ही सेवा अजून सुरू व्हायची आहे. थोड्या वेळाने पुन्हा पाहा.' : 'इंटरनेट पाहा आणि पुन्हा दाबा.'); }
  $('send').onclick = function () {
    var n = $('who').value.replace(/\s+/g, ' ').trim(), m = number($('wmob').value), b = $('send'); if (!n) { $('who').focus(); return; } if (!m) { alert('१० अंकी मोबाइल नंबर बरोबर लिहा.'); $('wmob').focus(); return; }
    var ids = Object.keys(me.o); if (ids.some(function (i) { return me.o[i].m === m; })) { alert('हा नंबर आधीच यादीत आहे.'); return; } if (ids.length >= 5) { alert('एका युनिटमध्ये ५ एजंट जोडता येतात. दुसऱ्या शाखेसाठी त्या शाखेच्या फोनवर वेगळे युनिट सुरू करा.'); return; }
    var v = copy(); v.o[X.hex(rnd(4))] = { n: n, m: m }; b.disabled = true;
    setup(v).then(function () { $('new').hidden = true; $('perm').hidden = false; $('pname').textContent = '✔ ' + n + ' यांचा नंबर जोडला'; $('ask').onclick = function () { $('sheet').hidden = true; share({ n: n, m: m }); }; }).catch(fail).then(function () { b.disabled = false; });
  };
  $('start').onclick = function () {
    var s = $('name').value.replace(/\s+/g, ' ').trim(), n = number($('mob').value), b = $('start'); if (!s) { $('name').focus(); return; } if (!n) { alert('१० अंकी मोबाइल नंबर बरोबर लिहा.'); $('mob').focus(); return; }
    b.disabled = true; pair().then(function (k) { return setup({ m: X.b(rnd(32)), a: X.b(rnd(32)), k: k, s: s, n: n, o: {} }); }).then(function () { run(me); }).catch(fail).then(function () { b.disabled = false; });
  };
  var h = location.hash.slice(1), v = get();
  var own = /^o\.([\w-]{43})\.([\w-]{43})\.([6-9]\d{9})$/.exec(h);                    /* his own link: the whole unit on one more phone */
  if (own && !(v && v.m === own[1] && v.a)) { if (!(v && v.a) || confirm('या फोनवर «' + v.s + '» आधीच सुरू आहे. त्याऐवजी दुसरे युनिट उघडायचे?')) { v = { m: own[1], a: own[2], n: own[3], o: {}, s: '' }; put(v); } }
  if (ok.test(h) && !(v && v.m === h)) {                          /* the link of सहकार जगदीश */
    if (v && v.a && !confirm('या फोनवर «' + v.s + '» आधीच सुरू आहे. त्याऐवजी ही नवीन लिंक वापरायची?')) h = ''; else { v = { m: h, o: {} }; put(v); }
  }
  if (h) { if (/iP(hone|ad|od)/.test(navigator.userAgent)) { var mf = document.querySelector('link[rel=manifest]'); if (mf) mf.remove(); } else history.replaceState(null, '', location.pathname); }
  if (v && ok.test(v.m)) run(v); else {
    $('first').hidden = false; if (/; wv\)/.test(navigator.userAgent)) $('other').hidden = true;
    if (/Android/i.test(navigator.userAgent) && !/; wv\)/.test(navigator.userAgent)) fetch('app.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { if (!a || !a.control) return; $('appbox').hidden = false; $('app').href = a.control; }).catch(function () { /* no app yet */ });
  }
})();
