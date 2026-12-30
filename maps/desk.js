/* Boffin Meta's own page: whose 30 days run, money that found no owner, the bills. The key comes once in the link and stays on this phone. */
(function () {
  'use strict';
  var h = location.hash.slice(1), K, $ = function (i) { return document.getElementById(i); };
  try { if (/^[0-9a-f]{64}$/.test(h)) localStorage['bmaps.desk'] = h; K = localStorage['bmaps.desk']; } catch (e) { K = h; }
  if (h) history.replaceState(null, '', location.pathname);
  function dv(t) { return String(t).replace(/\d/g, function (d) { return '०१२३४५६७८९'[d]; }); }
  function day(t) { return t ? dv(t.split('-').reverse().join('-')) : ''; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  function ask(x) { x.op = 'bm'; x.a = 'desk'; x.key = K; return fetch(BMAPI, { method: 'POST', body: JSON.stringify(x) }).then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error || 'net'); return j; }); }
  function bad(e) { $('st').textContent = e.message === 'key' ? 'ही लिंक चालत नाही.' : 'इंटरनेट पाहा आणि पान पुन्हा उघडा.'; }
  function row(a, b, c, btn) { var r = el('div', 'dr'), s = el('span'); s.appendChild(el('b', '', a)); s.appendChild(el('small', c || '', b)); r.appendChild(s); (btn || []).forEach(function (x) { r.appendChild(x); }); return r; }
  function card(t, rows, none) { var c = el('div', 'card'); c.appendChild(el('h2', '', t)); if (!rows.length) c.appendChild(el('p', '', none)); rows.forEach(function (r) { c.appendChild(r); }); return c; }
  function act(t, f) { var b = el('button', '', t); b.onclick = function () { b.disabled = true; f().then(show).catch(function (e) { b.disabled = false; alert(e.message === 'again' ? 'हे आधीच चालू केले आहे.' : 'झाले नाही. पुन्हा दाबा.'); }); }; return b; }
  function open(u, amt, ref, id) { if (!confirm(u.soc + '\n₹ ' + amt + ' मिळाले. ३० दिवस चालू करायचे आणि बिल पाठवायचे?')) return Promise.reject(new Error('')); return ask({ do: 'open', room: u.room, amt: amt, ref: ref, id: id }); }
  function show() {
    return ask({ do: 'list' }).then(function (j) {
      var on = j.units.filter(function (u) { return u.till >= j.today; }), wait = j.units.filter(function (u) { return u.amt; }), d = $('dk'); d.textContent = '';
      $('st').textContent = dv(on.length) + ' युनिट चालू · बँकेचा शेवटचा संदेश: ' + (j.heard ? dv(j.heard) : 'अजून नाही') + (j.ping ? ' · फोन जोडला: ' + dv(j.ping.split(' · ')[0]) : '');
      d.appendChild(card('पैशांची वाट', wait.map(function (u) {
        return row(u.soc, dv(u.mob) + ' · ₹' + dv(u.amt) + (u.ref ? ' · UTR ' + u.ref : ''), '', [act('✔ पैसे आले, चालू करा', function () { var r = u.ref || prompt('UPI क्रमांक (UTR), माहीत असेल तर:', '') || ''; return open(u, u.amt, r); })]);
      }), 'सध्या कोणी नाही.'));
      if (j.cash.length) d.appendChild(card('आलेले पैसे, मालक सापडला नाही', j.cash.map(function (c) {
        var s = el('select'); s.appendChild(el('option', '', 'कोणाचे?')); j.units.forEach(function (u, i) { var o = el('option', '', u.soc + ' · ' + u.mob); o.value = i; s.appendChild(o); });
        return row('₹' + dv(c.amt), dv(c.when) + (c.ref ? ' · UTR ' + c.ref : '') + (c.phone ? ' · ' + dv(c.phone) : ''), '', [s, act('चालू करा', function () { var u = j.units[s.value]; return u ? open(u, c.amt, c.ref, c.id) : Promise.reject(new Error('')); })]);
      })));
      d.appendChild(card('चालू युनिट', on.map(function (u) { return row(u.soc, dv(u.mob) + ' · ' + dv(u.n) + ' एजंट · ' + day(u.till) + ' पर्यंत', 'ok'); }), 'अजून एकही नाही.'));
      d.appendChild(card('बिले', j.bills.map(function (b) { return row(b.no + ' · ' + b.soc, day(b.when) + ' · ₹' + dv(b.amt) + ' · ' + (b.mailed ? '✔ मेल गेला' : 'मेल गेला नाही'), b.mailed ? '' : 'no', [act('✉ पुन्हा पाठवा', function () { return ask({ do: 'mail', no: b.no }).then(function (r) { if (!r.sent) throw new Error('mail'); }); })]); }), 'अजून एकही नाही.'));
    });
  }
  if (K) { show().catch(bad); document.addEventListener('visibilitychange', function () { if (!document.hidden) show().catch(bad); }); } else bad(new Error('key'));
})();
