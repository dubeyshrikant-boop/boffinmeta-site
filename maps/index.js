/* Boffin Control — the main user's screen (the app and the page are the same). Two ways in:
   his own start here (his number + the collectors' numbers; keys are made on this phone), or the link of सहकार जगदीश (only to look). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, X = BMAPS.crypto, ok = /^[A-Za-z0-9_-]{43}$/, net = $('net'), S = null, me = null, HERE = new URL('.', location.href.split('#')[0]).href;
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent), APP = /; wv\)/.test(navigator.userAgent), CARDS = ['new', 'perm', 'keep', 'unit'];
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function write(k, v) { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch (e) { /* private window */ } }
  function units() { return read('bm.all') || {}; }                /* every unit of this phone (one chairman, two branches); bm.c = the open one */
  function put(v) { write('bm.c', v); if (v) { var u = units(); u[v.m] = v; write('bm.all', u); } }
  function drop(v) { var u = units(); delete u[v.m]; write('bm.all', u); write('bm.c', null); }
  function again() { history.replaceState(null, '', location.pathname); location.reload(); }
  function rnd(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  function say(t) { net.hidden = !t; net.textContent = t || ''; }
  function number(t) { var n = t.replace(/[०-९]/g, function (c) { return '०१२३४५६७८९'.indexOf(c); }).replace(/\D/g, '').replace(/^0+/, ''); if (n.length === 12 && n.slice(0, 2) === '91') n = n.slice(2); return /^[6-9]\d{9}$/.test(n) ? n : ''; }
  function show(c) { $('sheet').hidden = !c; CARDS.forEach(function (i) { $(i).hidden = i !== c; }); }
  /* the list of collectors to the service — the same as boffinmaps/live.py setup_body */
  function setup(v) {
    if (!v.k) return Promise.reject(new Error('wait'));             /* opened by his own link a moment ago: the list has not come yet */
    var M = X.ub(v.m), P = Object.keys(v.o).map(function (i) { return X.sha('bm1|' + v.o[i].m).then(function (h) { return { id: i, h: h }; }); }), room, x = X.ub(v.k.x), y = X.ub(v.k.y), pub = new Uint8Array(65);
    pub[0] = 4; pub.set(x, 1); pub.set(y, 33);
    return X.mac(M, 'room').then(function (r) { room = X.hex(r).slice(0, 32); return Promise.all([Promise.all(P), X.mac(M, 'read').then(function (r) { return X.sha(X.b(r)); }), X.mac(M, 'roster').then(X.aes).then(function (k) { return X.seal(k, { s: v.s, c: null, o: v.o, k: v.k }); })]); })
      .then(function (a) { return BMAPS.ask(BMAPI, { a: 'setup', room: room, admin: v.a, read: a[1], officers: a[0], roster: a[2], pub: X.b(pub), soc: v.s, mob: v.n }); })
      .then(function (r) { if (!r.ok) throw new Error('net'); v.old = r.old || 0; put(v); me = v; if (S) S.ask(); });
  }
  function pair() { return crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']).then(function (k) { return crypto.subtle.exportKey('jwk', k.privateKey); }).then(function (j) { return { kty: 'EC', crv: 'P-256', d: j.d, x: j.x, y: j.y }; }); }
  function wa(m, t) { location.href = 'https://wa.me/' + (m ? '91' + m : '') + '?text=' + encodeURIComponent(t); }
  function share(o) { wa(o.m, 'नमस्कार ' + o.n + ',\n' + me.s + ' आपल्या ड्युटीच्या वेळी आपले ठिकाण पाहू इच्छिते.\n\nपरवानगी देण्यासाठी ही लिंक उघडा आणि «परवानगी द्या» दाबा:\n' + HERE + 'duty#' + o.m + '\n\nनंतर कामावर निघताना «ड्युटी सुरू» आणि काम संपल्यावर «ड्युटी संपवा» दाबा.'); }
  function remind(o) { wa(o.m, 'नमस्कार ' + o.n + ',\nकृपया «ड्युटी सुरू» दाबा. Boffin Duty ॲप उघडा, किंवा ही लिंक:\n' + HERE + 'duty\n' + me.s); }
  function mine() { return HERE + '#o.' + me.m + '.' + me.a + '.' + me.n; }
  function keepIt() { me.kept = 1; put(me); $('set').className = ''; wa(me.n, 'Boffin Maps: ' + me.s + '\nही माझ्या युनिटची लिंक आहे. फोन बदलला तर किंवा संगणकावर उघडण्यासाठी. (कोणाला देऊ नका.)\n' + mine()); }
  function copy() { return JSON.parse(JSON.stringify(me)); }
  function bad(e) { alert(e && e.message === 'wait' ? 'माहिती येत आहे. दोन सेकंदांनी पुन्हा दाबा.' : 'इंटरनेट पाहा आणि पुन्हा दाबा.'); }
  function extra(x, d) {
    if (!me || !me.a || !me.o[x.id]) return;
    var w = BMAPS.el('div', 'act'), on = x.box && x.box !== 'x', b = function (t, f, k) { var q = BMAPS.el('button', k || '', t); q.onclick = function (e) { e.stopPropagation(); f(q); }; w.appendChild(q); return q; };
    if (!on) b('📩 परवानगी मागा', function () { share(me.o[x.id]); }); else if (x.st !== 1) b('💬 «ड्युटी सुरू» करायला सांगा', function () { remind(me.o[x.id]); });
    if (x.box) b('🔄 फोन बदलला', function () { if (!confirm('जुना फोन बंद करून ' + x.n + ' यांचा नवीन फोन जोडायचा?')) return; var v = copy(), o = v.o[x.id]; v.o[X.hex(rnd(4))] = o; delete v.o[x.id]; setup(v).then(function () { $('pname').textContent = '✔ जुना फोन बंद केला'; $('ask').onclick = function () { show(''); share(o); }; show('perm'); }).catch(bad); });
    b('✎', function () { var n = (prompt('नाव:', x.n) || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!n || n === x.n) return; var v = copy(); v.o[x.id].n = n; setup(v).catch(bad); }, 'e').setAttribute('aria-label', 'नाव बदला');
    b('✕ काढा', function () { if (!confirm(x.n + ' यांना यादीतून काढायचे? त्यांची जोडणी बंद होईल.')) return; var v = copy(); delete v.o[x.id]; setup(v).catch(bad); }, 'x');
    d.appendChild(w);
  }
  /* the same number has a paid unit already: the days come over with a code from the bill's e-mail, never a second payment */
  function old(box) {
    if (!me.a || !me.old) return;
    var d = BMAPS.el('div', 'oldu'), t = BMAPS.el('p', '', 'या मोबाइल नंबरवर पैसे भरलेले युनिट आधीच सुरू आहे. फोन बदलला असेल तर पुन्हा पैसे भरू नका.'), g = BMAPS.el('button', '', '📧 जुने युनिट येथे आणा'), i = BMAPS.el('input'), e = BMAPS.el('p'); i.hidden = true; i.inputMode = 'numeric'; i.maxLength = 6; i.autocomplete = 'one-time-code';
    d.appendChild(t); d.appendChild(i); d.appendChild(g); d.appendChild(e); d.appendChild(BMAPS.el('p', '', 'नवीन शाखा असेल तर खाली पैसे भरा.')); box.insertBefore(d, box.firstChild); e.hidden = true;
    function tell(x) { e.hidden = !x; e.textContent = x || ''; }
    g.onclick = function () {
      g.disabled = true; tell('');
      (i.hidden ? S.call('code', {}).then(function (j) {
        if (!j.ok) return tell('कोड पाठवता आला नाही. खाली WhatsApp वर कळवा, आम्ही युनिट सुरू करून देऊ.');
        t.textContent = 'बिल ज्या ई-मेलवर येते तेथे (' + j.mail + ') ६ अंकी कोड पाठवला आहे. तो येथे लिहा. Spam मध्येही पाहा.'; i.hidden = false; g.textContent = '✔ चालू करा'; i.focus();
      }) : S.call('move', { code: number6(i.value) }).then(function (j) {
        if (!j.ok) return tell('कोड बरोबर नाही. पुन्हा लिहा.');
        me.old = 0; me.moved = 1; put(me); S.ask();
      })).catch(function () { tell('इंटरनेट पाहा आणि पुन्हा दाबा.'); }).then(function () { g.disabled = false; });
    };
  }
  function number6(t) { return t.replace(/[०-९]/g, function (c) { return '०१२३४५६७८९'.indexOf(c); }).replace(/\D/g, ''); }
  function run(v) {
    me = v; put(v); $('first').hidden = true; $('in').hidden = false; $('all').hidden = $('set').hidden = false; $('add').hidden = !v.a; if (v.s) $('soc').textContent = v.s;
    $('set').className = v.a && !v.kept ? 'dot' : '';
    if (IOS) { var mf = document.querySelector('link[rel=manifest]'); if (mf) mf.remove(); history.replaceState(null, '', v.a ? '#' + mine().split('#')[1] : '#' + v.m); }      /* an iPhone's home-screen icon has a store of its own: the address must carry the unit */
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { /* the browser decides */ });
    S = BMLIVE({ el: $('map'), side: $('side'), m: v.m, api: BMAPI, extra: v.a ? extra : null, invite: v.a ? function (x) { share(me.o[x.id]); } : null, empty: v.a ? 'वर «➕ एजंट» दाबा आणि कलेक्शन एजंटचे नाव व मोबाइल नंबर लिहा.' : 'अजून एकही एजंट जोडलेला नाही.',
      name: v.a ? function () { return me.s; } : null, rename: function () { openUnit(); $('uname').closest('details').open = true; }, old: old,
      due: function (d, j) { if (d && !me.s && j.soc) { me.s = j.soc; $('soc').textContent = me.s; put(me); } $('add').hidden = d || !v.a; $('all').hidden = d; if (d) show(''); else if (v.a) { $('kmv').hidden = !me.moved; me.moved = 0; $('kt').textContent = j.chk ? '✔ सेवा सुरू झाली!' : '✔ सेवा सुरू झाली. ' + BMAPS.deva(j.till.split('-').reverse().join('-')) + ' पर्यंत'; if (me.kept) next(); else show('keep'); } },
      onroster: function (r) { me.s = r.s || me.s; $('soc').textContent = me.s; if (me.a) { me.k = r.k; me.o = r.o; } put(me); },      /* two phones of one unit: the service's list is the right one, never this phone's older copy */
      note: function (k) {
        if (k === 'key' && me.a && me.k && !sessionStorage['bm.re']) { sessionStorage['bm.re'] = 1; setup(copy()).then(again).catch(function () { say('⏳ इंटरनेट बंद आहे. पान पुन्हा उघडा.'); }); return; }      /* the row was cleared as unused: made again */
        say({ off: '⏳ इंटरनेट बंद आहे. सुरू झाले की आपोआप जोडले जाईल.', busy: '⏳ सेवेचे उत्तर आले नाही. आपोआप पुन्हा प्रयत्न सुरू आहे.', key: '⚠ ही लिंक आता चालत नाही. कार्यालयातून नवीन लिंक घ्या.', bad: '⚠ माहिती उघडता आली नाही. पान पुन्हा उघडा.' }[k]); if (k === 'key' && !me.a) drop(me);
      } });
    $('all').onclick = function () { S.fit(); };
  }
  function next() { show(''); if (!Object.keys(me.o || {}).length) $('add').onclick(); }
  function openUnit() {
    $('uinfo').textContent = me.s + (S.till() ? ' · सेवा ' + S.till() + ' पर्यंत' : ''); $('mine').hidden = !me.a; $('uname').value = me.s; $('umob').value = me.n || ''; $('bmsg').textContent = '';
    try { $('bmail').value = localStorage['bmaps.mail'] || ''; } catch (e) { /* private window */ }
    var U = units(), box = $('units'); box.textContent = ''; Object.keys(U).forEach(function (k) { if (k === me.m) return; var b = BMAPS.el('button', 'no b', '🏢 ' + (U[k].s || 'युनिट')); b.onclick = function () { write('bm.c', U[k]); again(); }; box.appendChild(b); });
    show('unit');
  }
  BMAPS.cfg = { style: 'bmaps/style.json', base: HERE.slice(0, -1), logo: 'bmaps/logo.svg' };
  $('add').onclick = function () { show('new'); $('who').value = $('wmob').value = ''; $('who').focus(); };
  $('set').onclick = openUnit; $('close').onclick = $('later').onclick = $('uclose').onclick = function () { show(''); };
  $('klater').onclick = next; $('kgo').onclick = function () { keepIt(); next(); };
  $('more').onclick = function () { show(''); keepIt(); };
  $('view').onclick = function () { wa('', 'Boffin Maps: ' + me.s + '\nएजंट आत्ता कुठे आहेत ते पाहण्यासाठी (फक्त पदाधिकाऱ्यांसाठी):\n' + HERE + '#' + me.m); };
  $('branch').onclick = function () { write('bm.c', null); again(); };
  $('usave').onclick = function () {
    var s = $('uname').value.replace(/\s+/g, ' ').trim(), n = number($('umob').value), v = copy(), b = $('usave'); if (!s) { $('uname').focus(); return; } if (!n) { alert('१० अंकी मोबाइल नंबर बरोबर लिहा.'); return; }
    v.s = s; if (v.n !== n) v.kept = 0; v.n = n; b.disabled = true; setup(v).then(function () { location.reload(); }).catch(bad).then(function () { b.disabled = false; });
  };
  $('bsend').onclick = function () {
    var b = $('bsend'), t = $('bmsg'); b.disabled = true; t.textContent = '';
    S.call('bill', { mail: $('bmail').value }).then(function (j) { t.textContent = j.ok ? '✔ बिल ' + j.no + ' ' + j.mail + ' वर पाठवले.' : { mail: 'ई-मेल बरोबर लिहा.', none: 'अजून एकही बिल झालेले नाही.', slow: 'आज तीनदा पाठवले आहे. Spam मध्ये पाहा.' }[j.error] || 'थोड्या वेळाने पुन्हा दाबा.'; if (j.ok) try { localStorage['bmaps.mail'] = j.mail; } catch (e) { /* */ } })
      .catch(function () { t.textContent = 'इंटरनेट पाहा आणि पुन्हा दाबा.'; }).then(function () { b.disabled = false; });
  };
  $('send').onclick = function () {
    var n = $('who').value.replace(/\s+/g, ' ').trim(), m = number($('wmob').value), b = $('send'); if (!n) { $('who').focus(); return; } if (!m) { alert('१० अंकी मोबाइल नंबर बरोबर लिहा.'); $('wmob').focus(); return; }
    var ids = Object.keys(me.o); if (ids.some(function (i) { return me.o[i].m === m; })) { alert('हा नंबर आधीच यादीत आहे.'); return; } if (ids.length >= 5) { alert('एका युनिटमध्ये ५ एजंट जोडता येतात. दुसऱ्या शाखेसाठी ⚙ मधून नवीन युनिट सुरू करा.'); return; }
    var v = copy(); v.o[X.hex(rnd(4))] = { n: n, m: m }; b.disabled = true;
    setup(v).then(function () { show('perm'); $('pname').textContent = '✔ ' + n + ' यांचा नंबर जोडला'; $('ask').onclick = function () { show(''); share({ n: n, m: m }); }; }).catch(bad).then(function () { b.disabled = false; });
  };
  $('start').onclick = function () {
    var s = $('name').value.replace(/\s+/g, ' ').trim(), n = number($('mob').value), b = $('start'); if (!s) { $('name').focus(); return; } if (!n) { alert('१० अंकी मोबाइल नंबर बरोबर लिहा.'); $('mob').focus(); return; }
    b.disabled = true; pair().then(function (k) { return setup({ m: X.b(rnd(32)), a: X.b(rnd(32)), k: k, s: s, n: n, o: {} }); }).then(function () { run(me); }).catch(bad).then(function () { b.disabled = false; });
  };
  /* a link: #o.… = his own unit on one more phone, #<43 signs> = only to look (also from सहकार जगदीश) */
  function link(h) {
    var own = /^o\.([\w-]{43})\.([\w-]{43})\.([6-9]\d{9})$/.exec(h), m = own ? own[1] : ok.test(h) ? h : '', U = units(), v = read('bm.c'); if (!m) return null; if (v) U[v.m] = v;
    if (U[m] && (U[m].a || !own)) return navigator.standalone && v ? v : U[m];                                                /* the icon of an iPhone always brings its first unit: the one chosen in ⚙ stays */
    if (v && v.m !== m && !confirm('या फोनवर «' + v.s + '» सुरू आहे. हे दुसरे युनिटही येथे जोडायचे? नंतर ⚙ मधून बदलता येते.')) return v;
    return own ? { m: m, a: own[2], n: own[3], o: {}, s: '', kept: 1 } : { m: m, o: {}, s: '' };
  }
  $('uselink').onclick = function () { var v = link($('mylink').value.trim().replace(/^[^#]*#/, '')); if (v) { put(v); again(); } else alert('ही लिंक पूर्ण नाही. WhatsApp मधून पूर्ण लिंक कॉपी करा.'); };
  if (!X || !window.crypto || !crypto.subtle) { $('first').hidden = false; $('start').disabled = true; say('हा ब्राउझर जुना आहे. Chrome मध्ये उघडा.'); return; }
  var h = location.hash.slice(1), v = (h && link(h)) || read('bm.c');
  if (h && !IOS) history.replaceState(null, '', location.pathname);
  if (v && ok.test(v.m)) run(v); else {
    $('first').hidden = false; if (APP) $('other').hidden = true;
    if (/Android/i.test(navigator.userAgent) && !APP) fetch('app.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { if (!a || !a.control) return; $('appbox').hidden = false; $('app').href = a.control; }).catch(function () { /* no app yet */ });
  }
})();
