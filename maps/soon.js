/* Until the service answers, the visitor is told before he types anything. Goes away by itself. */
fetch(BMAPI, { method: 'POST', body: '{"op":"bm","a":"find"}' }).then(function (r) { return r.json(); }).then(function (j) {
  if (j.msg !== 'unknown') return;
  document.querySelectorAll('[data-soon]').forEach(function (e) {
    var d = document.createElement('p'); d.textContent = '⏳ ही सेवा लवकरच सुरू होत आहे. तोपर्यंत WhatsApp वर कळवा, सुरू झाली की सांगू.';
    d.style.cssText = 'background:#FFF3CF;border:2px solid #F0B429;border-radius:14px;padding:10px 14px;margin:14px 0;font-weight:700;color:#4A3200'; e.prepend(d);
  });
}).catch(function () {});
