/* the officer's page: one button. The place is closed (AES-GCM) on this phone before it leaves. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, go = $('go'), st = $('st'), L = null, C = window.crypto && crypto.subtle, enc = new TextEncoder();
  var on = false, watch = null, last = null, sent = 0, at = null, wtok = '', key = null, looked = 0, lock = null, home = null, homeT = 0, bat = -1, tm = 0, busy = false;
  function ub(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var t = atob(s + '==='.slice((s.length + 3) % 4)), a = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; }
  function b(a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function mac(k, t) { return C.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']).then(function (h) { return C.sign('HMAC', h, enc.encode(t)); }); }
  function say(t, c) { st.textContent = t; st.className = c || ''; }
  function deva(s) { return String(s).replace(/[0-9]/g, function (c) { return '०१२३४५६७८९'[+c]; }); }
  function sha(t) { return C.digest('SHA-256', enc.encode(t)).then(function (a) { return Array.prototype.map.call(new Uint8Array(a), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  function number(t) { var n = t.replace(/[०-९]/g, function (c) { return '०१२३४५६७८९'.indexOf(c); }).replace(/\D/g, ''); if (n.length === 12 && n.slice(0, 2) === '91') n = n.slice(2); if (n.length === 11 && n[0] === '0') n = n.slice(1); return /^[6-9]\d{9}$/.test(n) ? n : ''; }
  function ask(a, x, k) { x.op = 'bm'; x.a = a; return fetch(BMAPI, { method: 'POST', keepalive: !!k, body: JSON.stringify(x) }).then(function (r) { if (!r.ok) throw new Error('net'); return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error || (j.msg === 'unknown' ? 'soon' : 'net')); return j; }); }
  function err(t) { $('err').hidden = !t; $('err').textContent = t || ''; }
  function store(v) { try { if (v) localStorage.setItem('bm.d', JSON.stringify(v)); else localStorage.removeItem('bm.d'); } catch (e) { /* private window */ } }
  if (!C) { $('ask').hidden = false; err('हा ब्राउझर जुना आहे — Chrome मध्ये उघडा.'); $('find').disabled = true; return; }
  /* Android: one button after the permission — the app opens with this same connection; not on the phone yet → it is downloaded, then press again */
  var apk = '';
  function toApp() { $('appbox').hidden = !(apk && L); if (apk && L) $('app').href = 'intent://c/' + b(enc.encode(JSON.stringify({ room: L.room, id: L.id, k: L.k, s: L.s, m: L.m }))) + '#Intent;scheme=boffinduty;package=com.boffinmeta.duty;S.browser_fallback_url=' + encodeURIComponent(apk) + ';end'; }
  if (/Android/i.test(navigator.userAgent)) fetch('app.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { if (!a || !a.duty) return; apk = new URL(a.duty, location.href.split('#')[0]).href; toApp(); }).catch(function () { /* no app yet */ });
  $('app').onclick = function () { if (on) stop(false); };
  /* connected: the big button */
  function ready(v) {
    L = v; $('soc').textContent = v.s; $('num').textContent = deva(v.m); $('ask').hidden = true; $('main').hidden = false; toApp();
    return Promise.all([mac(ub(v.k), 'w').then(function (w) { wtok = b(w); }), mac(ub(v.k), 'e').then(function (e) { return C.importKey('raw', e, 'AES-GCM', false, ['encrypt']); }).then(function (k) { key = k; })]);
  }
  /* his own key goes to the society in a box only the society can open */
  function join(m, h, i) {
    var k = crypto.getRandomValues(new Uint8Array(32)), E = { name: 'ECDH', namedCurve: 'P-256' }, w, e, z;
    return Promise.all([mac(k, 'w').then(function (x) { return sha(b(x)); }), C.generateKey(E, false, ['deriveBits']), C.importKey('raw', ub(i.pub), E, false, [])]).then(function (r) {
      w = r[0]; return Promise.all([C.exportKey('raw', r[1].publicKey), C.deriveBits({ name: 'ECDH', public: r[2] }, r[1].privateKey, 256)]);
    }).then(function (r) { e = b(r[0]); return mac(r[1], 'box'); }).then(function (x) { return C.importKey('raw', x, 'AES-GCM', false, ['encrypt']); }).then(function (x) {
      z = crypto.getRandomValues(new Uint8Array(12)); return C.encrypt({ name: 'AES-GCM', iv: z }, x, enc.encode(JSON.stringify({ k: b(k) })));
    }).then(function (c) { var o = new Uint8Array(12 + c.byteLength); o.set(z); o.set(new Uint8Array(c), 12); return ask('join', { h: h, room: i.room, w: w, box: e + '.' + b(o) }); }).then(function () {
      var v = { room: i.room, id: i.id, k: b(k), s: i.soc, m: m, h: h }; store(v); return ready(v);
    });
  }
  function find() {
    var m = number($('mob').value), B = $('find'); err(''); $('list').textContent = ''; if (!m) { err('१० अंकी मोबाइल नंबर बरोबर लिहा.'); return; }
    B.disabled = true;
    sha('bm1|' + m).then(function (h) {
      return ask('find', { h: h }).then(function (j) {
        if (!j.list.length) { err('हा नंबर अजून कोणत्याही संस्थेने जोडलेला नाही. संस्थेला सांगा: «माझा नंबर ' + deva(m) + ' जोडा», मग पुन्हा «पुढे» दाबा.'); return; }
        j.list.forEach(function (i) {
          var d = document.createElement('div'), t = document.createElement('p'), y = document.createElement('button'); d.className = 'inv'; t.textContent = i.soc + ' (' + deva(i.mob) + ') आपल्या ड्युटीच्या वेळी आपले ठिकाण पाहू इच्छिते. ड्युटी संपली की ठिकाण दिसणार नाही.'; y.className = 'big'; y.textContent = '✔ परवानगी द्या';
          y.onclick = function () { y.disabled = true; join(m, h, i).catch(function (e) { y.disabled = false; err(e.message === 'taken' ? 'हा नंबर दुसऱ्या फोनवर जोडलेला आहे. संस्थेला «फोन बदलला» दाबायला सांगा.' : 'इंटरनेट पाहा आणि पुन्हा दाबा.'); }); };
          d.appendChild(t); d.appendChild(y); $('list').appendChild(d);
        });
      });
    }).catch(function (e) { err(e.message === 'soon' ? 'ही सेवा अजून सुरू व्हायची आहे. थोड्या वेळाने पुन्हा पाहा.' : e.message === 'slow' ? 'खूप वेळा प्रयत्न झाले — थोड्या वेळाने पुन्हा दाबा.' : 'इंटरनेट पाहा आणि पुन्हा दाबा.'); }).then(function () { B.disabled = false; });
  }
  $('find').onclick = find; $('mob').onkeydown = function (e) { if (e.key === 'Enter') find(); };
  $('leave').onclick = function () { if (!confirm('या संस्थेशी जोडणी काढायची?')) return; if (on) stop(false); ask('leave', { h: L.h, room: L.room, w: wtok }).catch(function () { /* the society sees «संपर्क नाही» */ }).then(function () { store(null); location.reload(); }); };
  var sv = null; try { sv = JSON.parse(localStorage.getItem('bm.d') || 'null'); } catch (e) { /* new */ }
  var inv = number(location.hash.slice(1)); if (location.hash) history.replaceState(null, '', location.pathname);      /* the number from the society's message */
  if (sv && sv.k) ready(sv); else { $('ask').hidden = false; if (inv) { $('mob').value = inv; find(); } }
  function send(x, s) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return C.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(JSON.stringify(x))).then(function (c) {
      var o = new Uint8Array(12 + c.byteLength); o.set(iv); o.set(new Uint8Array(c), 12);
      return ask('p', { room: L.room, o: L.id, w: wtok, d: b(o), st: s }, s === 0);
    });
  }
  function dist(a, c) { var r = Math.PI / 180, x = Math.sin((c.la - a.la) * r / 2), y = Math.sin((c.lo - a.lo) * r / 2), q = x * x + Math.cos(a.la * r) * Math.cos(c.la * r) * y * y; return 12742000 * Math.asin(Math.min(1, Math.sqrt(q))); }
  function still() { if (!home || dist(home, last) > Math.max(70, Math.min(last.a || 0, 200))) { home = last; homeT = Date.now(); } return Math.round((Date.now() - homeT) / 1000); }      // seconds at one place
  function tick() {
    if (!on || !last || busy) return;
    var idle = still();
    var now = Date.now(), moved = at ? dist(at, last) : 1e9, gap = now - sent, need = !at ? 0 : moved > 25 ? (looked ? 8000 : 15000) : (looked ? 30000 : 60000);
    if (gap < need) return;
    busy = true; var p = last, v = p.v >= 0 && p.v !== null ? p.v * 3.6 : at && gap < 180000 ? moved / (gap / 1000) * 3.6 : 0; if (v > 130) v = 0;      // a GPS jump, not a speed
    send({ p: [+p.la.toFixed(6), +p.lo.toFixed(6)], a: Math.round(p.a), s: Math.round(v * 10) / 10, b: bat, i: idle }, 1).then(function (r) {
      sent = now; at = p; looked = r.watch; busy = false; if (!on) return;
      say('🟢 ड्युटी सुरू आहे — ठिकाण पोहोचले ' + deva(new Date().toLocaleTimeString('en-GB')), 'ok');
    }).catch(function (e) { busy = false; if (e.message === 'due') { stop(false); say('संस्थेची सेवा सध्या बंद आहे. त्यामुळे ठिकाण पाठवले जात नाही. संस्थेला कळवा.', 'bad'); } else if (e.message === 'link') { stop(false); store(null); say('संस्थेने ही जोडणी बंद केली आहे. पुन्हा जोडण्यासाठी पान नव्याने उघडा.', 'bad'); go.disabled = true; } else if (on) say('⏳ इंटरनेट नाही — आले की आपोआप जाईल.', 'bad'); });
  }
  function awake() { if (on && navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () { /* phone says no */ }); }
  function start() {
    if (!navigator.geolocation) return say('या फोनवर GPS नाही.', 'bad');
    on = true; at = null; home = null; sent = 0; go.className = $('wave').className = 'on'; $('wave').className = 'wave on'; go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>ड्युटी संपवा'; say('ठिकाण घेत आहे… फोनने विचारल्यास «परवानगी द्या / Allow» दाबा.');
    if (navigator.getBattery) navigator.getBattery().then(function (q) { var f = function () { bat = Math.round(q.level * 100); }; f(); q.addEventListener('levelchange', f); }).catch(function () { /* */ });
    watch = navigator.geolocation.watchPosition(function (p) { last = { la: p.coords.latitude, lo: p.coords.longitude, a: p.coords.accuracy, v: p.coords.speed }; tick(); }, function (e) {
      if (e.code === 1) { stop(false); say('परवानगी मिळाली नाही. फोनच्या Settings → Location सुरू करा आणि या पानाला परवानगी द्या.', 'bad'); } else say('GPS मिळत नाही — फोनचे Location सुरू आहे का पाहा.', 'bad');
    }, { enableHighAccuracy: true, maximumAge: 4000, timeout: 30000 });
    tm = setInterval(tick, 4000); awake();
  }
  function stop(tell) {
    on = false; if (watch !== null) navigator.geolocation.clearWatch(watch); watch = null; clearInterval(tm); last = null; if (lock) { lock.release().catch(function () { /* */ }); lock = null; }
    go.className = ''; $('wave').className = 'wave'; go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>ड्युटी सुरू';
    if (tell) { say('ड्युटी संपवत आहे…'); send({ e: 1 }, 0).then(function () { say('✔ ड्युटी संपली. आता आपले ठिकाण कोणालाही दिसत नाही.'); }).catch(function () { say('ठिकाण पाठवणे बंद झाले. (संस्थेला «ड्युटी संपली» कळवण्यासाठी इंटरनेट मिळाले नाही.)', 'bad'); }); }
  }
  go.onclick = function () { if (on) stop(true); else start(); };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { awake(); tick(); } });
})();
