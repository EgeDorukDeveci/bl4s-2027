/* Yaş grafiği, ayar eğrisi ve gizli hasta örneği. Hesap: fizik.js (laboratuvar simülasyonuyla aynı Molière modeli). */
(function () {
  var $ = function (i) { return document.getElementById(i); }, C = { su: '#4FD8E8', ok: '#9BE08A', uy: '#F2B544', te: '#FF7A6B', ha: '#C9A7FF', ink: '#EEF3F8', soft: '#C8D6E6', mut: '#9DADC2' };
  var v = function (x, d) { return x.toFixed(d).replace('.', ',').replace('-', '−'); };
  function tx(x, y, t, o) { o = o || {}; return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" fill="' + (o.c || C.mut) + '" font-size="' + (o.s || 14) + '" text-anchor="' + (o.a || 'start') + '"' + (o.b ? ' font-weight="600"' : '') + '>' + t + '</text>'; }
  function ln(p, c, w, d) { return '<polyline points="' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
  function rc(x, y, w, h, c, o) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + c + '" fill-opacity="' + o + '"/>'; }
  function bas(id, h) { var s = $(id), w = Math.max(300, Math.round(s.clientWidth || window.GW || 700)); h = w < 460 ? Math.round(w * .95) : h; s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.style.height = 'auto'; return [s, w, h]; }

  function yas() {
    var q = bas('yasg', 430), W = q[1], H = q[2], l = 44, b = H - 46, X = function (a) { return l + (a - 20) / 65 * (W - l - 8); }, Y = function (m) { return b - m / 180 * (b - 12); }, f = function (a) { return 188 - 1.63 * a; }, s = '';
    s += rc(l, Y(80), W - l - 8, Y(0) - Y(80), C.te, .13) + rc(l, Y(120), W - l - 8, Y(80) - Y(120), C.uy, .13) + rc(l, Y(180), W - l - 8, Y(120) - Y(180), C.ok, .13);
    s += tx(l + 10, Y(80) + 22, 'kemik erimesi', { c: C.te, b: 1 }) + tx(l + 10, Y(120) + 22, 'azalmış', { c: C.uy, b: 1 }) + tx(W - 18, Y(180) + 24, 'normal', { c: C.ok, b: 1, a: 'end' });
    [0, 80, 120, 180].forEach(function (m) { s += tx(l - 8, Y(m) + 5, m, { a: 'end' }); });
    for (var a = 20; a <= 80; a += 10) s += tx(X(a), b + 20, a, { a: 'middle' });
    s += tx((l + W) / 2, H - 6, 'yaş', { a: 'middle', c: C.soft }) + ln([[l, b], [W - 8, b]], '#7F93AE', 1.3);
    s += ln([[X(20), Y(f(20))], [X(40), Y(f(40))]], C.ink, 2, '6 6') + ln([[X(40), Y(f(40))], [X(85), Y(f(85))]], C.ink, 3.4);
    [[150, C.ok], [100, C.uy], [60, C.te]].forEach(function (p) { var a = (188 - p[0]) / 1.63; s += '<circle cx="' + X(a) + '" cy="' + Y(p[0]) + '" r="8" fill="' + p[1] + '" stroke="#0A0E17" stroke-width="3"/>' + tx(X(a) + 13, Y(p[0]) - 9, p[0], { c: C.ink, b: 1, s: 16 }); });
    q[0].innerHTML = s;
  }

  // ayar noktaları: 100 000 izlik benzetim (sabit tohum), su 300 000 iz
  var AY = [[60, 1.0477, .0030], [80, 1.0634, .0031], [100, 1.0801, .0031], [120, 1.0963, .0032], [150, 1.1178, .0032], [200, 1.1546, .0034]], th0 = MS.theory('su', 0, 2, 3000).mol;
  var r = function (m) { return MS.theory('kemik', MS.wmg(m), 2, 3000).mol / th0; }, ters = function (q) { var a = 0, b = 250; for (var i = 0; i < 40; i++) { var m = (a + b) / 2; if (r(m) < q) a = m; else b = m; } return (a + b) / 2; };
  var son = null; // {m, d, r, e, acik}
  var renk = function (m) { return m < 80 ? C.te : m < 120 ? C.uy : C.ok; };
  function egri() {
    var q = bas('egri', 450), W = q[1], H = q[2], l = 50, b = H - 46, X = function (c) { return l + c / 215 * (W - l - 8); }, Y = function (o) { return b - (o - 1) / .18 * (b - 12); }, s = '', dar = W < 460;
    s += rc(X(0), 12, X(80) - X(0), b - 12, C.te, .13) + rc(X(80), 12, X(120) - X(80), b - 12, C.uy, .13) + rc(X(120), 12, X(215) - X(120), b - 12, C.ok, .13);
    s += tx(X(40), 34, dar ? 'erime' : 'kemik erimesi', { c: C.te, b: 1, a: 'middle' }) + tx(X(100), 34, 'azalmış', { c: C.uy, b: 1, a: 'middle' }) + tx(X(165), 34, 'normal', { c: C.ok, b: 1, a: 'middle' });
    [1, 1.05, 1.1, 1.15].forEach(function (o) { s += tx(l - 8, Y(o) + 5, v(o, 2), { a: 'end' }) + (o > 1 ? ln([[l, Y(o)], [W - 8, Y(o)]], '#33465F', 1, '3 6') : ''); });
    [0, 40, 80, 120, 160, 200].forEach(function (c) { s += tx(X(c), b + 20, c, { a: 'middle' }); });
    s += ln([[l, b], [W - 8, b]], '#7F93AE', 1.3) + tx((l + W) / 2, H - 6, 'mineral (mg/cm³)', { a: 'middle', c: C.soft }) + tx(l + 8, dar ? 56 : 58, 'sapma oranı (su = 1)', { c: C.soft });
    var p = []; for (var c = 0; c <= 210; c += 10) p.push([X(c), Y(r(c))]); s += ln(p, C.ink, 2.6);
    AY.forEach(function (k) { s += ln([[X(k[0]), Y(k[1] - k[2])], [X(k[0]), Y(k[1] + k[2])]], renk(k[0]), 2) + '<circle cx="' + X(k[0]) + '" cy="' + Y(k[1]) + '" r="6" fill="' + renk(k[0]) + '" stroke="#0A0E17" stroke-width="2"/>'; });
    if (son) s += ln([[l, Y(son.r)], [X(son.m), Y(son.r)], [X(son.m), b]], C.ha, 2.2, '7 5') + '<circle cx="' + X(son.m) + '" cy="' + Y(son.r) + '" r="9" fill="' + C.ha + '" stroke="#0A0E17" stroke-width="3"/>' + tx(X(son.m) + (son.m > 150 ? -14 : 14), Y(son.r) + 22, 'gizli örnek', { c: C.ha, b: 1, a: son.m > 150 ? 'end' : 'start', s: 15 });
    q[0].innerHTML = s;
  }

  /* gizli örnek: önce su (300 000) ve boş kap (100 000) bir kez, sonra her örnek için 100 000 elektron */
  var R = MS.rng((Date.now() & 0x7fffffff) || 1), o = {}, ref = null, LIST = [65, 140, 100], gizli = LIST.shift(), mesgul = false, cik = $('cikti');
  function say(s, w, n, bosmu, ilerle, bit) {
    var P = MS.prepare({ s: s, w: w, t: 2, E: 3000, nature: 'mol', empty: bosmu }), H = MS.hist(), k = 0;
    (function tur() {
      var t = Date.now();
      while (k < n && Date.now() - t < 14) for (var i = 0; i < 500 && k < n; i++, k++) { MS.shoot(P, R, o); if (o.pf < MS.CUT) continue; H.n++; MS.fill(H, o.kx); MS.fill(H, o.ky); }
      ilerle(k); if (k < n) setTimeout(tur, 0); else bit(MS.fit(H), P, H.n);
    })();
  }
  function net(f, P, n) { var g = Math.sqrt(f * f - ref.e * ref.e) / MS.kcorr(P.x, 3000); return [g, 1.38 * f * f / g / g / Math.sqrt(4 * n)]; }
  function suya(ilerle, bit) {
    if (ref && ref.su) return bit(); ref = {};
    say('su', 0, 100000, true, function (k) { ilerle(k, 'Boş kap ölçülüyor'); }, function (f) { ref.e = f; say('su', 0, 300000, false, function (k) { ilerle(100000 + k, 'Su ölçülüyor'); }, function (f, P, n) { ref.su = net(f, P, n); bit(); }); });
  }
  function yaz(h) { cik.innerHTML = h; }
  function olc() {
    if (mesgul) return; mesgul = true; $('olc').disabled = true; $('zarf').disabled = true;
    if (son && son.acik) gizli = LIST.length ? LIST.shift() : 5 * Math.round(7 + 30 * Math.random());
    son = null; egri(); var on = ref && ref.su ? 0 : 400000, top = on + 100000;
    yaz('<p id="is"></p><div class="ilerleme"><i id="cb"></i></div>');
    var il = function (k, t) { $('is').textContent = t + ': ' + k.toLocaleString('tr-TR') + ' elektron'; $('cb').style.width = 100 * k / top + '%'; };
    suya(il, function () {
      say('kemik', MS.wmg(gizli), 100000, false, function (k) { il(on + k, 'Gizli örnek ölçülüyor'); }, function (f, P, n) {
        var a = net(f, P, n), q = a[0] / ref.su[0], e = q * Math.sqrt(a[1] * a[1] + ref.su[1] * ref.su[1]), m = ters(q), d = Math.max(1, ters(q + e) - m);
        son = { m: m, d: d, r: q, e: e, acik: false }; mesgul = false; $('olc').disabled = false; $('olc').textContent = 'Yeniden ölç'; $('zarf').disabled = false; egri(); sonuc();
      });
    });
  }
  function sonuc() {
    var s = son, sin = function (x) { return x < 80 ? 0 : x < 120 ? 1 : 2; }, a = sin(s.m - s.d), b = sin(s.m + s.d);
    var g = a === b ? ['erime', 'azalmis', 'saglikli'][a] : '';
    yaz((g ? '<img src="gorsel/kemik-' + g + '.webp" alt="" style="float:right;width:128px;height:auto;margin-left:16px;border:2px solid ' + renk(s.m) + '">' : '') + '<p>Sapma oranı ' + v(s.r, 3) + ' ± ' + v(s.e, 3) + '</p><p class="buyuk">' + v(s.m, 0) + ' ± ' + v(s.d, 0) + ' mg/cm³</p><p style="margin-top:6px;color:' + (a === b ? renk(s.m) : C.ink) + '">' + (a === b ? ['Kemik erimesi', 'Azalmış', 'Normal'][a] + ' aralığında' : 'Sınırda, ölçüm tekrarlanır') + '</p><p style="margin-top:10px">Zarftaki değer: <b>' + (s.acik ? gizli + ' mg/cm³' : 'kapalı') + '</b></p>' + (g ? '<p class="not" style="margin-top:6px">Görsel, bu miktardaki kemiğin bilgisayar modelidir. Kapta gerçek kemik yok.</p>' : ''));
  }
  $('olc').addEventListener('click', olc);
  $('zarf').addEventListener('click', function () { if (!son || mesgul) return; son.acik = true; $('zarf').disabled = true; $('olc').textContent = 'Yeni gizli örnek'; sonuc(); });
  function ciz() { yas(); egri(); }
  addEventListener('resize', function () { setTimeout(ciz, 80); }); addEventListener('ekran', ciz); ciz(); if (document.fonts) document.fonts.ready.then(ciz);
})();
