/* Boffin Maps — one way to open the map on every page. The map comes from this program (or, on the phone page, from BMAPS.cfg);
   when no map part can be had, the pins still show on a plain page. */
(function () {
  'use strict';
  var B = window.BMAPS = { cfg: { style: '/jagdish/map/style.json', base: location.origin } };
  B.deva = function (s) { return String(s).replace(/[0-9]/g, function (c) { return '०१२३४५६७८९'[+c]; }); };
  B.rs = function (n) { return B.deva(Math.round(n || 0).toLocaleString('en-IN')); };
  B.el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  B.link = function (href, txt) { var a = B.el('a', '', txt); a.href = href; return a; };
  B.plain = { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#f3f1ec' } }] };
  /* India's outer border as in the Survey of India map: the map's own country lines are left out and these are drawn in their place.
     Without the border file no country border is shown at all, so a wrong one is never seen. */
  B.seema = function (st, b) {
    var p = st.layers.find(function (l) { return l.id === 'boundary_2'; }), i = st.layers.indexOf(p);
    if (!p) return st;
    st.layers = st.layers.filter(function (l) { return l.id !== 'boundary_2' && l.id !== 'boundary_disputed'; });
    if (!b) return st;
    st.sources.bharat = { type: 'geojson', data: b, tolerance: .2, attribution: 'भारताची सीमा: Survey of India (DataMeet)' };
    st.layers.splice(i, 0, { id: 'bharat_seema', type: 'line', source: 'bharat', paint: p.paint, layout: p.layout });
    return st;
  };
  B.style = function () {
    var c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, 9000);
    var o = c ? { signal: c.signal } : {}, seema = fetch(B.cfg.style.replace(/style\.json.*$/, 'bharat_seema.json'), o).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return fetch(B.cfg.style, o).then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (s) { return seema.then(function (b) { clearTimeout(t); return B.seema(JSON.parse(s.split('@@').join(B.cfg.base)), b); }); })
      .catch(function () { clearTimeout(t); return B.plain; });
  };
  B.fit = function (map, pts, pad) {
    if (!pts.length) return;
    var b = new maplibregl.LngLatBounds(pts[0], pts[0]);
    pts.forEach(function (p) { b.extend(p); });
    map.fitBounds(b, { padding: pad || 60, maxZoom: 15.5, duration: 0 });
  };
  /* open(el, {center:[lon,lat], zoom}) → Promise(map) once it can take layers */
  B.open = function (el, o) {
    return B.style().then(function (st) {
      return new Promise(function (ok, no) {
        var map;
        try {
          map = new maplibregl.Map({ container: el, style: st, center: o.center || [77.5, 19.4], zoom: o.zoom || 6, maxZoom: 19, attributionControl: { compact: true },
            locale: { 'NavigationControl.ZoomIn': 'जवळ', 'NavigationControl.ZoomOut': 'लांब', 'NavigationControl.ResetBearing': 'उत्तर वर' } });
        } catch (e) { el.innerHTML = '<p style="padding:14px">या संगणकावर नकाशा उघडला नाही — खालील यादी वापरा.</p>'; no(e); return; }
        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
        el.querySelectorAll('.maplibregl-ctrl button').forEach(function (b) { b.classList.add('sm'); });      /* not one of the program's big 3D buttons */
        map.addControl(new maplibregl.ScaleControl({ maxWidth: 110 }), 'bottom-left');
        var lg = B.el('div', 'bmaps-logo'), im = B.el('img'); im.src = B.cfg.logo || '/static/bmaps/logo.svg'; im.alt = ''; lg.appendChild(im); var by = B.el('span', '', 'Boffin Maps'); by.appendChild(B.el('small', '', 'This map is created by Boffin Meta')); lg.appendChild(by); el.appendChild(lg);
        var bad = 0, told = false;
        map.on('error', function () {
          if (++bad > 3 && !told) { told = true; var m = B.el('div', 'bhu-msg', 'नकाशाचा हा भाग मिळाला नाही (इंटरनेट पाहा) — ठिकाणे बरोबर आहेत.'); m.style.background = '#6b4700'; el.appendChild(m); setTimeout(function () { m.remove(); }, 7000); }
        });
        map.on('styleimagemissing', function (e) { if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) }); });
        var done = false, go = function () { if (!done) { done = true; ok(map); } };
        map.once('style.load', go);
      });
    });
  };
  B.mark = function (map, el, lon, lat, anchor) { return new maplibregl.Marker({ element: el, anchor: anchor || 'center' }).setLngLat([lon, lat]).addTo(map); };
  B.pop = function (map, node, lon, lat) { var d = B.el('div', 'bhu-pop'); d.appendChild(node); return new maplibregl.Popup({ maxWidth: '290px', offset: 14 }).setLngLat([lon, lat]).setDOMContent(d).addTo(map); };
  B.msg = function (map, text, onCancel) {
    var o = map.getContainer().querySelector('.bhu-msg.ask'); if (o) o.remove();
    if (!text) return;
    var m = B.el('div', 'bhu-msg ask', text), c = B.el('button', '', '✕ रद्द'); c.type = 'button';
    c.onclick = function () { m.remove(); if (onCancel) onCancel(); };
    m.appendChild(c); map.getContainer().appendChild(m);
  };
})();
