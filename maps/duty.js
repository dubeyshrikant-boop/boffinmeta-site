/* the officer's page: one button. The place is closed (AES-GCM) on this phone before it leaves. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, go = $('go'), st = $('st'), L = null, C = window.crypto && crypto.subtle, enc = new TextEncoder();
  var on = false, watch = null, last = null, sent = 0, at = null, wtok = '', key = null, looked = 0, lock = null, home = null, homeT = 0, bat = -1, tm = 0, busy = false;
  var Q = [], fails = 0, retry = 0, gone = 0, gps = 0, began = 0, seen = 0, links = 0, IOS = /iP(hone|ad|od)/.test(navigator.userAgent), HOURS = 14;      // Q = points kept while there is no internet
  function ub(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var t = atob(s + '==='.slice((s.length + 3) % 4)), a = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; }
  function b(a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function mac(k, t) { return C.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']).then(function (h) { return C.sign('HMAC', h, enc.encode(t)); }); }
  function say(t, c) { st.textContent = t; st.className = c || ''; }
  function deva(s) { return String(s).replace(/[0-9]/g, function (c) { return '०१२३४५६७८९'[+c]; }); }
  function sha(t) { return C.digest('SHA-256', enc.encode(t)).then(function (a) { return Array.prototype.map.call(new Uint8Array(a), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  function number(t) { var n = t.replace(/[०-९]/g, function (c) { return '०१२३४५६७८९'.indexOf(c); }).replace(/\D/g, '').replace(/^0+/, ''); if (n.length === 12 && n.slice(0, 2) === '91') n = n.slice(2); return /^[6-9]\d{9}$/.test(n) ? n : ''; }
  function ask(a, x, k) { x.op = 'bm'; x.a = a; return fetch(BMAPI, { method: 'POST', keepalive: !!k, body: JSON.stringify(x) }).then(function (r) { if (!r.ok) throw new Error('net'); return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error || 'net'); return j; }); }
  function err(t) { $('err').hidden = !t; $('err').textContent = t || ''; }
  /* what is wrong + the one thing to do, above everything */
  function msg(t, b, f, href) { var m = $('msg'); m.hidden = !t; m.textContent = t || ''; if (!b) return; var a = document.createElement(href ? 'a' : 'button'); a.textContent = b; if (href) { a.className = 'wa'; a.href = href; } else a.onclick = f; m.appendChild(a); }
  function mem(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window */ } return null; }
  function store(v) { try { if (v) localStorage.setItem('bm.d', JSON.stringify(v)); else ['bm.d', 'bm.end', 'bm.on'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { /* private window */ } }
  if (!C) { $('ask').hidden = false; err('हा ब्राउझर जुना आहे — Chrome मध्ये उघडा.'); $('find').disabled = true; return; }
  /* Android: one button after the permission — the app opens with this same connection; not on the phone yet → it is downloaded, then press again */
  var apk = '';
  function toApp() { $('appbox').hidden = !(apk && L); if (apk && L) $('app').href = 'intent://c/' + b(enc.encode(JSON.stringify({ room: L.room, id: L.id, k: L.k, s: L.s, m: L.m }))) + '#Intent;scheme=boffinduty;package=com.boffinmeta.duty;S.browser_fallback_url=' + encodeURIComponent(apk) + ';end'; }
  if (/Android/i.test(navigator.userAgent)) fetch('app.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { if (!a || !a.duty) return; apk = new URL(a.duty, location.href.split('#')[0]).href; toApp(); }).catch(function () { /* no app yet */ });
  $('app').onclick = function () { if (on) stop(false); };
  if (/FBAN|FBAV|Instagram|; wv\)/.test(navigator.userAgent)) msg('हे पान दुसऱ्या ॲपमध्ये उघडले आहे. तेथे ठिकाण चालत नाही. वरच्या ⋮ मेनूतून «Open in Chrome / Browser» निवडा.');
  /* connected: the big button */
  function ready(v) {
    L = v; $('soc').textContent = v.s; $('num').textContent = deva(v.m); $('ask').hidden = true; $('main').hidden = false; toApp();
    if (IOS) history.replaceState(null, '', '#c.' + b(enc.encode(JSON.stringify({ room: v.room, id: v.id, k: v.k, s: v.s, m: v.m, h: v.h }))));      /* an iPhone's home-screen icon has a store of its own */
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { /* */ });
    return Promise.all([mac(ub(v.k), 'w').then(function (w) { wtok = b(w); }), mac(ub(v.k), 'e').then(function (e) { return C.importKey('raw', e, 'AES-GCM', false, ['encrypt']); }).then(function (k) { key = k; })]);
  }
  /* his own key goes to the society in a box only the society can open */
  function join(m, h, i) {
    var T = mem('bm.k'), k = T && T.r === i.room + i.id ? ub(T.k) : crypto.getRandomValues(new Uint8Array(32)); mem('bm.k', { r: i.room + i.id, k: b(k) });      /* the answer was lost on the way: the same key once more, or he would be «another phone» to the service */
    var E = { name: 'ECDH', namedCurve: 'P-256' }, w, e, z;
    return Promise.all([mac(k, 'w').then(function (x) { return sha(b(x)); }), C.generateKey(E, false, ['deriveBits']), C.importKey('raw', ub(i.pub), E, false, [])]).then(function (r) {
      w = r[0]; return Promise.all([C.exportKey('raw', r[1].publicKey), C.deriveBits({ name: 'ECDH', public: r[2] }, r[1].privateKey, 256)]);
    }).then(function (r) { e = b(r[0]); return mac(r[1], 'box'); }).then(function (x) { return C.importKey('raw', x, 'AES-GCM', false, ['encrypt']); }).then(function (x) {
      z = crypto.getRandomValues(new Uint8Array(12)); return C.encrypt({ name: 'AES-GCM', iv: z }, x, enc.encode(JSON.stringify({ k: b(k) })));
    }).then(function (c) { var o = new Uint8Array(12 + c.byteLength); o.set(z); o.set(new Uint8Array(c), 12); return ask('join', { h: h, room: i.room, w: w, box: e + '.' + b(o) }); }).then(function (j) {
      var v = { room: i.room, id: j.id || i.id, k: b(k), s: i.soc, m: m, h: h }; store(v); mem('bm.k', null); return ready(v);
    });
  }
  function find() {
    var m = number($('mob').value), B = $('find'); err(''); msg(''); $('list').textContent = ''; if (!m) { err('१० अंकी मोबाइल नंबर बरोबर लिहा.'); return; }
    B.disabled = true;
    sha('bm1|' + m).then(function (h) {
      return ask('find', { h: h }).then(function (j) {
        if (!j.list.length) { err('हा नंबर अजून कोणत्याही संस्थेने जोडलेला नाही. संस्थेला सांगा: «माझा नंबर ' + deva(m) + ' जोडा», मग पुन्हा «पुढे» दाबा.'); return; }
        j.list.forEach(function (i) {
          var d = document.createElement('div'), t = document.createElement('p'), y = document.createElement('button'); d.className = 'inv'; t.textContent = i.soc + ' (' + deva(i.mob) + ') आपल्या ड्युटीच्या वेळी आपले ठिकाण पाहू इच्छिते. ड्युटी संपली की ठिकाण दिसणार नाही.'; y.className = 'big'; y.textContent = '✔ परवानगी द्या';
          y.onclick = function () { y.disabled = true; msg(''); (L && L.room !== i.room ? ask('leave', { h: L.h, room: L.room, w: wtok }).catch(function () { /* the old society sees no contact */ }) : Promise.resolve()).then(function () { return join(m, h, i); }).catch(function (e) { y.disabled = false; if (e.message !== 'taken') return err(e.message === 'none' ? 'संस्थेने हा नंबर काढला आहे. संस्थेला विचारा.' : 'इंटरनेट पाहा आणि पुन्हा दाबा.');
              err(''); msg('हा नंबर आधी दुसऱ्या फोनवर, ॲपमध्ये किंवा ब्राउझरमध्ये जोडलेला आहे. येथे जोडण्यासाठी संस्थेने आपल्या नावापुढे «🔄 फोन बदलला» दाबायला हवे. त्यांनी दाबले की पुन्हा «✔ परवानगी द्या» दाबा.', '📩 संस्थेला WhatsApp वर कळवा', null, 'https://wa.me/91' + i.mob + '?text=' + encodeURIComponent('नमस्कार,\nमाझा फोन बदलला आहे. कृपया Boffin Maps मध्ये माझ्या नावावर दाबून «🔄 फोन बदलला» दाबा.\nमाझा नंबर: ' + m)); }); };
          d.appendChild(t); d.appendChild(y); $('list').appendChild(d);
        });
      });
    }).catch(function (e) { err(e.message === 'slow' ? 'खूप वेळा प्रयत्न झाले — थोड्या वेळाने पुन्हा दाबा.' : 'इंटरनेट पाहा आणि पुन्हा दाबा.'); }).then(function () { B.disabled = false; });
  }
  $('find').onclick = find; $('mob').onkeydown = function (e) { if (e.key === 'Enter') find(); };
  $('leave').onclick = function () { if (!confirm('या संस्थेशी जोडणी काढायची?')) return; if (on) stop(false); ask('leave', { h: L.h, room: L.room, w: wtok }).catch(function () { /* the society sees «संपर्क नाही» */ }).then(function () { store(null); location.reload(); }); };
  var sv = null; try { sv = JSON.parse(localStorage.getItem('bm.d') || 'null'); } catch (e) { /* new */ }
  var hash = location.hash, inv = /^#[\d०-९+]{10,16}$/.test(hash) ? number(hash) : ''; if (location.hash) history.replaceState(null, '', location.pathname);      /* the number from the society's message */
  var ch = /^#c\.([\w-]{60,900})$/.exec(hash);
  if (!(sv && sv.k) && ch) try {                                    /* the iPhone's own icon; anywhere else the society's name is shown and he says yes */
    var cv = JSON.parse(new TextDecoder().decode(ub(ch[1])));
    if (/^[0-9a-f]{32}$/.test(cv.room) && /^[0-9a-f]{8}$/.test(cv.id) && /^[\w-]{43}$/.test(cv.k) && /^[0-9a-f]{64}$/.test(cv.h) && number(String(cv.m)) && (navigator.standalone || confirm(cv.s + '\n\nआपल्या ड्युटीच्या वेळी या संस्थेला आपले ठिकाण दिसेल. जोडायचे?'))) { sv = { room: cv.room, id: cv.id, k: cv.k, h: cv.h, s: String(cv.s).slice(0, 120), m: number(String(cv.m)) }; store(sv); }
  } catch (e) { /* not ours */ }
  if (sv && sv.k) ready(sv).then(function () {
    var o = mem('bm.on');                                          /* the page was closed or the phone restarted in the middle of a duty */
    if (mem('bm.end')) end().catch(function () { /* when the internet is back */ });
    if (o && Date.now() - o.at < 2 * 3600000 && Date.now() - o.b < HOURS * 3600000) start(o.b); else if (o) { mem('bm.on', null); say('मागची ड्युटी पान बंद झाल्याने थांबली होती. आज सुरू करण्यासाठी वरील बटण दाबा.', 'bad'); }
    if (inv) other(inv);
  }); else { $('ask').hidden = false; if (inv) { $('mob').value = inv; find(); } }
  /* he is connected already and opened the message of one more society or branch */
  function other(m) {
    sha('bm1|' + m).then(function (h) { return ask('find', { h: h }); }).then(function (j) {
      var i = j.list.filter(function (x) { return x.room !== L.room; })[0]; if (!i) return;
      msg('«' + i.soc + '» यांनीही आपली परवानगी मागितली आहे. एका वेळी एकाच ठिकाणी जोडता येते. आत्ता «' + L.s + '» जोडलेले आहे.', '«' + i.soc + '» याला जोडा', function () { if (on) stop(true); msg(''); $('main').hidden = $('appbox').hidden = true; $('ask').hidden = false; $('mob').value = m; find(); });
    }).catch(function () { /* not now */ });
  }
  function end() { return send({ e: 1 }, 0).then(function () { mem('bm.end', null); }); }                    // «ड्युटी संपली»: kept until it has reached
  window.addEventListener('online', function () { retry = 0; if (on) tick(); else if (L && mem('bm.end')) end().catch(function () { /* next time */ }); });
  function send(x, s) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return C.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(JSON.stringify(x))).then(function (c) {
      var o = new Uint8Array(12 + c.byteLength); o.set(iv); o.set(new Uint8Array(c), 12);
      return ask('p', { room: L.room, o: L.id, w: wtok, d: b(o), st: s }, s === 0);
    });
  }
  function dist(a, c) { var r = Math.PI / 180, x = Math.sin((c.la - a.la) * r / 2), y = Math.sin((c.lo - a.lo) * r / 2), q = x * x + Math.cos(a.la * r) * Math.cos(c.la * r) * y * y; return 12742000 * Math.asin(Math.min(1, Math.sqrt(q))); }
  function still() { if (!home || dist(home, last) > Math.max(70, Math.min(last.a || 0, 200))) { home = last; homeT = Date.now(); } return Math.round((Date.now() - homeT) / 1000); }      // seconds at one place
  /* where he was while there was no internet: [seconds before, Δlat, Δlon in 1e-5°] from this place, the oldest first, as many as one letter holds */
  function pack(p, now) { var o = [], n = 0; while (n < Q.length) { var q = Q[n], z = [Math.round((now - q[0]) / 1000), Math.round((q[1] - p.la) * 1e5), Math.round((q[2] - p.lo) * 1e5)]; if (JSON.stringify(o.concat(z)).length > 370) break; o = o.concat(z); n++; } return { q: o, n: n }; }
  function keep() { var z = Q[Q.length - 1], p = z ? { la: z[1], lo: z[2] } : at; if (!fails || !last || last.a > 200 || p && dist(p, last) < 60) return; Q.push([Date.now(), last.la, last.lo]); if (Q.length > 400) Q = Q.filter(function (x, i) { return i % 2; }); }
  function tick() {
    var now = Date.now();
    if (!on) return;
    if (now < seen) { sent = Math.min(sent, now); home = null; retry = 0; Q = []; if (began > now) began = now; } seen = now;           // the phone's clock was put back
    if (now - began > HOURS * 3600000) { stop(true); msg('१४ तास झाल्याने ड्युटी आपोआप संपवली. काम सुरू असेल तर पुन्हा «ड्युटी सुरू» दाबा.'); return; }
    if (busy || now < retry || (!last && !gps)) return;
    var p = last || at, idle = last ? still() : -1, moved = at && p ? dist(at, p) : 1e9, gap = now - sent, need = !at && !sent ? 0 : Q.length ? 3000 : gps ? 60000 : moved > 25 ? (looked ? 8000 : 15000) : (looked ? 30000 : 60000);
    if (gap < need) return;
    busy = true; var v = p && p.v >= 0 && p.v !== null ? p.v * 3.6 : at && gap < 180000 ? moved / (gap / 1000) * 3.6 : 0; if (v > 130) v = 0;      // a GPS jump, not a speed
    var k = p ? pack(p, now) : { q: [], n: 0 }, x = { a: p ? Math.round(p.a) : 0, s: gps ? 0 : Math.round(v * 10) / 10, b: bat, i: gps ? -1 : idle };
    if (p) x.p = [+p.la.toFixed(6), +p.lo.toFixed(6)]; if (gps) x.g = 2; if (k.n) x.q = k.q;
    send(x, 1).then(function (r) {
      Q.splice(0, k.n); fails = links = 0; sent = now; at = p; looked = r.watch; busy = false; if (!on) return; mem('bm.on', { b: began, at: now });
      if (gps) say('⚠ फोनला ठिकाण मिळत नाही. फोनचे Location सुरू करा किंवा मोकळ्या जागेत या.', 'bad'); else say('🟢 ड्युटी सुरू आहे — ठिकाण पोहोचले ' + deva(new Date().toLocaleTimeString('en-GB')), 'ok');
    }).catch(function (e) {
      busy = false; if (!on) return; fails++;
      if (e.message === 'due') { fails = 0; retry = now + 300000; say('⏸ संस्थेच्या सेवेचे ३० दिवस संपले आहेत. संस्थेला कळवा. त्यांनी पैसे भरले की ठिकाण आपोआप जाऊ लागेल.', 'bad'); return; }
      if (e.message === 'link' && ++links > 1) { var m = L.m; stop(false); store(null); L = null; $('main').hidden = $('appbox').hidden = true; $('ask').hidden = false; $('mob').value = m; msg('संस्थेने ही जोडणी बंद केली आहे. संस्था बदलली किंवा फोन बदलला असेल तर «पुढे» दाबा.'); if (IOS) history.replaceState(null, '', location.pathname); return; }
      retry = now + Math.min(60000, 5000 * Math.pow(2, Math.min(fails, 5) - 1)) * (.8 + Math.random() * .4); keep();
      say(navigator.onLine === false ? '⏳ इंटरनेट बंद आहे. ड्युटी सुरूच आहे, इंटरनेट आले की राहिलेला मार्ग आपोआप जाईल.' : '⏳ ठिकाण पोहोचले नाही. ड्युटी सुरूच आहे, आपोआप पुन्हा पाठवत आहे.', 'bad');
    });
  }
  function awake() { if (on && navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () { /* phone says no */ }); }
  function denied() {
    msg('फोनने ठिकाणाची परवानगी दिलेली नाही. ' + (IOS ? 'Settings → Privacy & Security → Location Services → Safari Websites → «While Using the App» निवडा. मग हे पान पुन्हा उघडा.' : 'वर पत्त्याच्या डावीकडील खुणेवर दाबा → Permissions → Location → Allow. मग पुन्हा «ड्युटी सुरू» दाबा.'));
  }
  function look() {
    if (watch !== null) navigator.geolocation.clearWatch(watch);
    watch = navigator.geolocation.watchPosition(function (p) {
      gone = gps = 0; var n = { la: p.coords.latitude, lo: p.coords.longitude, a: p.coords.accuracy, v: p.coords.speed, t: Date.now() };
      if (last && n.a > 500 && last.a < 200 && n.t - last.t < 180000) return;                       // a guess from a far tower, not a move
      last = n; keep(); tick();
    }, function (e) {
      if (e.code === 1 && document.hidden) return;                     // Chrome says «refused» while the page is only being closed or put away: not his answer, the duty goes on when he is back
      if (e.code === 1) { stop(false); say('ड्युटी सुरू झाली नाही.', 'bad'); denied(); return; }
      gone = gone || Date.now(); if (Date.now() - gone > 60000 || !last) { gps = 1; if (!sent || Date.now() - sent > 60000) say('⚠ फोनला ठिकाण मिळत नाही. फोनचे Location सुरू करा किंवा मोकळ्या जागेत या.', 'bad'); }
    }, { enableHighAccuracy: true, maximumAge: 4000, timeout: 30000 });
  }
  function start(b0) {
    if (!navigator.geolocation) return say('या फोनवर GPS नाही.', 'bad');
    msg(''); began = b0 || Date.now(); mem('bm.on', { b: began, at: Date.now() }); mem('bm.end', null); Q = []; fails = retry = gone = gps = links = 0; seen = Date.now();
    on = true; at = null; home = null; sent = 0; go.className = 'on'; $('wave').className = 'wave on'; go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>ड्युटी संपवा'; say('ठिकाण घेत आहे… फोनने विचारल्यास «परवानगी द्या / Allow» दाबा.');
    if (navigator.getBattery) navigator.getBattery().then(function (q) { var f = function () { bat = Math.round(q.level * 100); }; f(); q.addEventListener('levelchange', f); }).catch(function () { /* */ });
    look();
    tm = setInterval(tick, 4000); awake();
  }
  function stop(tell) {
    on = false; busy = false; mem('bm.on', null); if (watch !== null) navigator.geolocation.clearWatch(watch); watch = null; clearInterval(tm); last = null; if (lock) { lock.release().catch(function () { /* */ }); lock = null; }
    go.className = ''; $('wave').className = 'wave'; go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>ड्युटी सुरू';
    if (tell) { say('ड्युटी संपवत आहे…'); mem('bm.end', 1); end().then(function () { say('✔ ड्युटी संपली. आता आपले ठिकाण कोणालाही दिसत नाही.'); }).catch(function () { if (!on) say('✔ ड्युटी संपली. ठिकाण जात नाही. (इंटरनेट आले की संस्थेलाही कळेल.)'); }); }
  }
  go.onclick = function () { if (on) stop(true); else start(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden || !on) return; if (last && Date.now() - last.t > 60000) { last = null; at = null; } busy = false; look(); awake(); });      // back from the pocket: a fresh place, never the old one
})();
