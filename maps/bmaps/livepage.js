/* «📡 थेट ठिकाण» inside the program: starts live.js with the page's data */
(function () {
  'use strict';
  var D = JSON.parse(document.getElementById('bhud').textContent), net = document.getElementById('bmnet');
  var S = BMLIVE({ el: document.getElementById('bhu'), side: document.getElementById('bhuside'), m: D.m, api: D.api, near: D.near, center: D.c,
    note: function (k) { var t = { off: '⏳ इंटरनेट बंद आहे. सुरू झाले की आपोआप जोडले जाईल.', busy: '⏳ सेवेचे उत्तर आले नाही. आपोआप पुन्हा प्रयत्न सुरू आहे.', key: '⚠ सेवेने ओळखले नाही — खाली नंबर पुन्हा जतन करा.', bad: '⚠ माहिती उघडता आली नाही.' }[k]; net.hidden = !t; net.textContent = t || ''; } });
  document.getElementById('bmall').onclick = function () { S.fit(); };
  document.querySelectorAll('[data-copy]').forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText(b.dataset.copy).then(function () { b.textContent = '✔ घेतली'; }).catch(function () { prompt('ही लिंक घ्या:', b.dataset.copy); }); }; });
})();
