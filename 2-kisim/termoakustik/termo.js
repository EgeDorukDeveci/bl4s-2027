/* Yoğunluk grafiği ve sıcaklık taraması. Fizik: fizik.js (laboratuvar simülasyonuyla aynı model). */
(function () {
  var $ = function (i) { return document.getElementById(i); }, C = { su: '#4FD8E8', tz: '#F2B544', mavi: '#5AA8FF', ink: '#EEF3F8', soft: '#C8D6E6', mut: '#9DADC2' };
  var v = function (x, d) { return x.toFixed(d).replace('.', ',').replace('-', '−'); };
  function tx(x, y, t, o) { o = o || {}; return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" fill="' + (o.c || C.mut) + '" font-size="' + (o.s || 14) + '" text-anchor="' + (o.a || 'start') + '"' + (o.b ? ' font-weight="600"' : '') + (o.h ? ' stroke="#0C1220" stroke-width="5" paint-order="stroke"' : '') + '>' + t + '</text>'; }
  function ln(p, c, w, d) { return '<polyline points="' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
  function rc(x, y, w, h, c, o) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + c + '" fill-opacity="' + o + '"/>'; }
  function bas(id, h) { var s = $(id), w = Math.max(300, Math.round(s.clientWidth || window.GW || 700)); h = w < 460 ? Math.round(w * .95) : h; s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.style.height = 'auto'; return [s, w, h]; }
  var P0 = { Q: 1.2961617, sigma: 2, r: 5, L: 20, fc: 1, resid: 0, Scol: 2.3 }, tepe = function (T, S) { return TA.firstPeak(Object.assign({ T: T, S: S }, P0)).first; };

  function yogunluk() {
    var q = bas('yog', 430), W = q[1], H = q[2], dar = W < 460, l = 14, b = H - 46, R0 = 999.69, R1 = 1000.0, X = function (T) { return l + T / 10 * (W - l - 14); }, Y = function (r) { return b - (r - R0) / (R1 - R0) * (b - 56); }, s = '', p = [];
    s += rc(X(0), 40, X(3.98) - X(0), b - 40, C.mavi, .13) + rc(X(3.98), 40, X(10) - X(3.98), b - 40, C.tz, .11);
    for (var T = 0; T <= 10.001; T += .2) p.push([X(T), Y(TA.rhoW(T))]);
    s += ln(p, C.ink, 3.4) + ln([[X(3.98), 40], [X(3.98), b]], C.su, 2, '6 5');
    s += '<circle cx="' + X(3.98) + '" cy="' + Y(TA.rhoW(3.98)) + '" r="8" fill="' + C.su + '" stroke="#0A0E17" stroke-width="3"/>';
    s += tx(X(3.98), 26, 'en yoğun: 4 °C', { a: 'middle', c: C.su, b: 1, s: 16 });
    var y = b - (dar ? 62 : 92);
    s += tx(X(2), y, dar ? 'ısınınca' : 'Isınan su', { a: 'middle', c: '#A9CEFF', b: 1, s: 16 }) + tx(X(2), y + 21, 'büzülür', { a: 'middle', c: '#A9CEFF', b: 1, s: 16 }) + (dar ? '' : tx(X(2), y + 44, 'ses ters döner', { a: 'middle', c: C.soft, s: 15 }));
    s += tx(X(6), y, dar ? 'ısınınca' : 'Isınan su', { a: 'middle', c: C.tz, b: 1, s: 16 }) + tx(X(6), y + 21, 'genleşir', { a: 'middle', c: C.tz, b: 1, s: 16 }) + (dar ? '' : tx(X(6), y + 44, 'ses olağan yönde', { a: 'middle', c: C.soft, s: 15 }));
    for (T = 0; T <= 10; T += 2) s += tx(X(T), b + 20, T, { a: 'middle' });
    s += ln([[l, b], [W - 8, b]], '#7F93AE', 1.3) + tx((l + W) / 2, H - 6, 'su sıcaklığı (°C)', { a: 'middle', c: C.soft }) + tx(l + 4, 60, 'yoğunluk', { c: C.soft });
    q[0].innerHTML = s;
  }

  /* tarama: 1, 1,5 … 8 °C. Her nokta 100 atımın ortalaması (0,3 Pa) ve 0,03 °C sıcaklık okuma dağılımı: yapay veri */
  var TT = []; for (var i = 0; i <= 14; i++) TT.push(1 + i * .5);
  var tohum = 20271, rnd = function () { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; }, gs = function () { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283185 * rnd()); };
  var veri = { a: [], b: [] }, sure = 0;
  function nokta(T, S) { return { T: T, a: tepe(T + .03 * gs(), S) + .3 * gs() }; }
  function sifir(p) { p = p.filter(function (q) { return q.T <= 6; }); if (p.length < 9) return NaN; var n = p.length, sx = 0, sy = 0, xx = 0, xy = 0; p.forEach(function (q) { sx += q.T; sy += q.a; xx += q.T * q.T; xy += q.T * q.a; }); var m = (n * xy - sx * sy) / (n * xx - sx * sx); return -(sy - m * sx) / n / m; }
  function tarama() {
    var q = bas('tar', 450), W = q[1], H = q[2], dar = W < 460, l = 48, b = H - 46, X = function (T) { return l + (T - .6) / 7.8 * (W - l - 10); }, Y = function (a) { return b - (a + 26) / 62 * (b - 14); }, s = '';
    s += rc(l, Y(0), W - l - 10, Y(-26) - Y(0), C.mavi, .08);
    [-20, -10, 0, 10, 20, 30].forEach(function (a) { s += tx(l - 8, Y(a) + 5, String(a).replace('-', '−'), { a: 'end' }) + ln([[l, Y(a)], [W - 10, Y(a)]], a ? '#2B3B54' : '#C8D6E6', a ? 1 : 1.6); });
    for (var T = 1; T <= 8; T++) s += tx(X(T), b + 20, T, { a: 'middle' });
    s += tx((l + W) / 2, H - 6, 'su sıcaklığı (°C)', { a: 'middle', c: C.soft }) + tx(l + 8, 28, 'ilk tepe (Pa)', { c: C.soft }) + tx(W - 18, Y(-22), 'ters dönen ses', { a: 'end', c: '#A9CEFF' });
    [[0, C.su], [5, C.tz]].forEach(function (k) { var p = []; for (var T = .8; T <= 8.2; T += .2) p.push([X(T), Y(tepe(T, k[0]))]); s += ln(p, k[1], 2.4, '7 6'); });
    [['a', C.su, 0, 'tatlı su'], ['b', C.tz, 5, 'tuzlu su']].forEach(function (k, i) {
      var z = sifir(veri[k[0]]), m = TA.tMaxDensity(k[2]); veri[k[0]].forEach(function (p) { s += '<circle cx="' + X(p.T) + '" cy="' + Y(p.a) + '" r="5.5" fill="' + k[1] + '" stroke="#0A0E17" stroke-width="2"/>'; });
      s += ln([[X(m), Y(0) - 13], [X(m), Y(0) + 13]], k[1], 4) + (i ? tx(X(m) - 8, Y(0) - 20, 'tuzlu 2,9 °C', { a: 'end', c: k[1], b: 1, s: 16, h: 1 }) : tx(X(m) + 10, Y(0) + 32, 'tatlı 4,0 °C', { c: k[1], b: 1, s: 16, h: 1 }));
    });
    q[0].innerHTML = s;
  }
  function yaz() {
    var z = sifir(veri.a), y = sifir(veri.b), bit = !isNaN(z) && !isNaN(y);
    $('cikti').innerHTML = '<p>Tatlı suda sessiz sıcaklık</p><p class="buyuk" style="color:' + C.su + '">' + (isNaN(z) ? '–' : v(z, 2) + ' °C') + '</p><p style="margin-top:10px">5 g/L tuzlu suda</p><p class="buyuk" style="color:' + C.tz + '">' + (isNaN(y) ? '–' : v(y, 2) + ' °C') + '</p>' + (bit ? '<p style="margin-top:10px">Kayma: <b>' + v(z - y, 2) + ' °C</b>. Beklenen: 1,1 °C.</p>' : '');
  }
  function basla() {
    clearInterval(sure); veri = { a: [], b: [] }; var n = 0; $('tarabas').disabled = true; tarama(); yaz();
    sure = setInterval(function () { var k = n < TT.length ? 'a' : 'b'; veri[k].push(nokta(TT[n % TT.length], k === 'a' ? 0 : 5)); n++; tarama(); yaz(); if (n >= 2 * TT.length) { clearInterval(sure); $('tarabas').disabled = false; $('tarabas').textContent = 'Taramayı yinele'; } }, 170);
  }
  $('tarabas').onclick = function () { basla(); this.blur(); };
  function hep() { yogunluk(); tarama(); }
  hep(); addEventListener('resize', hep); addEventListener('ekran', function () { hep(); });
  if (document.fonts) document.fonts.ready.then(hep);
})();
