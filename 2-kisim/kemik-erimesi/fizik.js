/* Çoklu Coulomb saçılması modeli. Birimler: g/cm², MeV/c, mrad (dış arayüz), cm. */
var MS = (function () {
  var X0 = { H: 63.04, C: 42.70, O: 34.24, Na: 27.74, Cl: 19.28, K: 17.32, I: 8.48, P: 21.21 };       // g/cm², PDG
  var A = { H: 1.008, C: 12.011, O: 15.999, Na: 22.990, Cl: 35.45, K: 39.098, I: 126.904, P: 30.974 };
  var Z = { H: 1, C: 6, O: 8, Na: 11, Cl: 17, K: 19, I: 53, P: 15 };
  var F = { su: { H: 2, O: 1 }, NaCl: { Na: 1, Cl: 1 }, KI: { K: 1, I: 1 }, seker: { C: 12, H: 22, O: 11 }, kemik: { K: 2, H: 1, P: 1, O: 4 } };
  // Yoğunluk, 20 °C, g/cm³ (kütle kesri, yoğunluk); ara değerler doğrusal
  var RHO = {
    su: [[0, 0.9982], [1, 0.9982]],
    NaCl: [[0, 0.9982], [0.05, 1.0340], [0.10, 1.0707], [0.20, 1.1478], [0.26, 1.1972]],
    KI: [[0, 0.9982], [0.05, 1.0360], [0.10, 1.0762], [0.20, 1.1659], [0.30, 1.2712], [0.40, 1.3959]],
    seker: [[0, 0.9982], [0.05, 1.0178], [0.10, 1.0381], [0.20, 1.0810], [0.30, 1.1270], [0.40, 1.1765], [0.50, 1.2295]]
  };
  /* Kemik minerali yerine K2HPO4: miktar cm³ başına gram (c). Yoğunluk = 0,9982 + 0,8253·c; eğim, 20 °C tablosundaki
     %1 (1,0068) ve %5 (1,0412) değerlerinden (çözünenin gramı başına 0,175 cm³ hacim), üstü bu eğimle uzatılır. */
  var KB = 1 - 0.9982 * 0.175;
  function wmg(mg) { return mg / 1000 / (0.9982 + KB * mg / 1000); }
  function mgw(w) { return 1000 * w * 0.9982 / (1 - KB * w); }
  var WMAX = { su: 0, NaCl: 0.26, KI: 0.40, seker: 0.50, kemik: wmg(250) };
  function interp(t, x) {
    if (x <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (x <= t[i][0]) { var a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
    return t[t.length - 1][1];
  }
  function density(s, w) { if (s === 'kemik') return 0.9982 / (1 - KB * w); return interp(RHO[s], w); }
  function fractions(f) { var M = 0, o = {}, e; for (e in f) M += A[e] * f[e]; for (e in f) o[e] = A[e] * f[e] / M; return o; }
  function mix(s, w) {
    var o = {}, f = fractions(F.su), e;
    if (s === 'su') w = 0;
    for (e in f) o[e] = (1 - w) * f[e];
    if (s !== 'su') { f = fractions(F[s]); for (e in f) o[e] = (o[e] || 0) + w * f[e]; }
    return o;
  }
  function radLen(c) { var s = 0; for (var e in c) s += c[e] / X0[e]; return 1 / s; }
  // Highland formülü (PDG), rad
  function highland(x, p) { return 13.6 / p * Math.sqrt(x) * (1 + 0.038 * Math.log(x)); }
  // Molière parametreleri: karışımda χc² toplanır, χa ağırlıklı geometrik ortalama (Lynch ve Dahl 1991)
  function moliere(c, g, p) {
    var chi2 = 0, l = 0;
    for (var e in c) {
      if (!c[e]) continue;
      var k = 0.157 * Z[e] * (Z[e] + 1) / A[e] * c[e] * g / (p * p);
      var a = 2.007e-5 * Math.pow(Z[e], 2 / 3) * (1 + 3.34 * Math.pow(Z[e] / 137.036, 2)) / (p * p);
      chi2 += k; l += k * Math.log(a);
    }
    return { chi2: chi2, a2: Math.exp(l / chi2) };
  }
  // Molière dağılımının merkez %98'ine uyan Gauss genişliği (Lynch ve Dahl), rad
  function lynchDahl(m) {
    var Fr = 0.98, v = 0.5 * m.chi2 / m.a2 / (1 - Fr);
    return Math.sqrt(m.chi2 / (1 + Fr * Fr) * ((1 + v) / v * Math.log(1 + v) - 1));
  }
  // Bessel fonksiyonları (Abramowitz ve Stegun yaklaşıkları)
  function J1(x) {
    var ax = Math.abs(x), y, r;
    if (ax < 8) {
      y = x * x;
      return x * (72362614232.0 + y * (-7895059235.0 + y * (242396853.1 + y * (-2972611.439 + y * (15704.48260 + y * -30.16036606))))) /
        (144725228442.0 + y * (2300535178.0 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y)))));
    }
    var z = 8 / ax, xx = ax - 2.356194491; y = z * z;
    r = Math.sqrt(0.636619772 / ax) * (Math.cos(xx) * (1 + y * (0.183105e-2 + y * (-0.3516396496e-4 + y * (0.2457520174e-5 - y * 0.240337019e-6)))) -
      z * Math.sin(xx) * (0.04687499995 + y * (-0.2002690873e-3 + y * (0.8449199096e-5 + y * (-0.88228987e-6 + y * 0.105787412e-6)))));
    return x < 0 ? -r : r;
  }
  function zK1(z) { // z·K1(z), küçük z
    var t = z / 3.75; t *= t;
    var I1 = z * (0.5 + t * (0.87890594 + t * (0.51498869 + t * (0.15084934 + t * 0.02658733))));
    var y = z * z / 4;
    return z * Math.log(z / 2) * I1 + 1 + y * (0.15443144 + y * (-0.67278579 + y * (-0.18156897 - y * 0.01919402)));
  }
  /* Uzaysal açının birikimli dağılımı, açı χc biriminde:
     P(<θ) = θ ∫ J1(kθ) exp(−Ω[1 − kχa K1(kχa)]) dk, Ω = χc²/χa² */
  function table(m) {
    var Om = m.chi2 / m.a2, a = 1 / Math.sqrt(Om), n = 900, km = 8, dk = km / n, g = new Float64Array(n + 1), i, j;
    for (i = 0; i <= n; i++) { var k = i * dk; g[i] = (i === 0 ? 1 : Math.exp(-Om * (1 - zK1(k * a)))) * dk * (i === 0 || i === n ? 0.5 : 1); }
    var th = [0], P = [0];
    for (i = 1; i <= 360; i++) th.push(i * 0.03);
    for (i = 1; i <= 24; i++) th.push(10.8 * Math.pow(5, i / 24));
    for (i = 1; i < th.length; i++) {
      var s = 0, t = th[i];
      for (j = 1; j <= n; j++) s += J1(j * dk * t) * g[j];
      P.push(Math.max(P[i - 1], Math.min(1, s * t)));
    }
    // ters tablo: eşit olasılık adımlı hızlı arama başlangıcı
    var N = 2048, idx = new Uint16Array(N + 1), q = 0, pm = P[P.length - 1];
    for (i = 0; i <= N; i++) { while (q < P.length - 2 && P[q + 1] < i / N * pm) q++; idx[i] = q; }
    return { th: th, P: P, idx: idx, N: N, pm: pm, chic: Math.sqrt(m.chi2) };
  }
  function draw(T, u) {
    var v = u * T.pm, i = T.idx[(u * T.N) | 0];
    while (i < T.P.length - 2 && T.P[i + 1] < v) i++;
    var d = T.P[i + 1] - T.P[i];
    return (T.th[i] + (d > 0 ? (v - T.P[i]) / d : 0) * (T.th[i + 1] - T.th[i])) * T.chic;
  }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var spare = null;
  function gauss(R) {
    if (spare !== null) { var s = spare; spare = null; return s; }
    var r = Math.sqrt(-2 * Math.log(1 - R())), f = 6.283185307179586 * R(); spare = r * Math.sin(f); return r * Math.cos(f);
  }
  // Gamma(a), a < 1 (Marsaglia ve Tsang + a→a+1 dönüşümü)
  function gammaS(a, R) {
    var d = a + 1 - 1 / 3, c = 1 / Math.sqrt(9 * d), x, v, u;
    for (;;) { x = gauss(R); v = 1 + c * x; if (v <= 0) continue; v = v * v * v; u = R(); if (Math.log(1 - u) < 0.5 * x * x + d - d * v + d * Math.log(v)) break; }
    return d * v * Math.pow(1 - R(), 1 / a);
  }

  /* Teleskop: 3 + 3 düzlem, cm */
  var PL = [-16, -11, -6, 6, 11, 16];
  var RES = 3.24e-4;        // cm, MIMOSA26 iç çözünürlüğü
  var XPL = 0.005 / 9.37 + 0.005 / 28.57;    // düzlem: 50 µm Si + 50 µm Kapton
  var XEMPTY = 0.01 / 28.57 + 32 / 30390;    // hücre pencereleri (2 × 50 µm Kapton) + 32 cm hava
  var DP = 150;             // MeV/c, DESY demetinin momentum yayılımı

  // cfg: {s, w, t(cm), E(MeV), empty, nature:'mol'|'high'}
  function prepare(cfg) {
    var c = mix(cfg.s, cfg.w), rho = density(cfg.s, cfg.w), g = rho * cfg.t, X = radLen(c), x = g / X;
    var m = moliere(c, g, cfg.E), ld = lynchDahl(m), hi = highland(x, cfg.E);
    return {
      cfg: cfg, comp: c, rho: rho, X0: X, x: x, mol: m, ld: ld, hi: hi, T: cfg.empty ? null : table(m),
      scale: cfg.nature === 'high' ? hi / ld : 1,
      spl: highland(XPL, cfg.E), sem: highland(XEMPTY, cfg.E), omega: m.chi2 / m.a2
    };
  }
  /* Tek elektron. out: kx, ky (yeniden kurulan kırılma açısı, rad), tx, ty (gerçek), pf (son momentum / nominal), y0, z0 (giriş konumu, cm), hits */
  var STEPS = 10;
  function shoot(S, R, out, detail) {
    var E = S.cfg.E, p = 1 + DP / E * gauss(R); if (p < 0.3) p = 0.3;
    var z = 0, acc = 1;
    if (S.T) {
      var a = S.x / STEPS / Math.LN2; acc = 0;
      for (var i = 0; i < STEPS; i++) { var d = gammaS(a, R); acc += Math.exp(Math.min(2 * (z + d / 2), 10)); z += d; }
      acc = Math.sqrt(acc / STEPS);
    }
    var f = 1 / p, tx = 0, ty = 0;
    if (S.T) { var th = draw(S.T, R()) * acc * f * S.scale, ph = 6.283185307179586 * R(); tx = th * Math.cos(ph); ty = th * Math.sin(ph); }
    var wx = S.sem * f * gauss(R), wy = S.sem * f * gauss(R);
    var py = 0.45 * gauss(R), pz = 0.35 * gauss(R), ay = 5e-4 * gauss(R), az = 5e-4 * gauss(R);
    out.y0 = py; out.z0 = pz; out.pf = p * Math.exp(-z); out.tx = tx; out.ty = ty; out.loss = 1 - Math.exp(-z);
    var hy = shoot.hy, hz = shoot.hz, s = S.spl * f, last = PL[0];
    for (var k = 0; k < 6; k++) {
      if (k === 3) { py += ay * (0 - last); pz += az * (0 - last); last = 0; ay += tx + wx; az += ty + wy; s = S.spl * f * Math.exp(z); }
      py += ay * (PL[k] - last); pz += az * (PL[k] - last); last = PL[k];
      hy[k] = py + RES * gauss(R); hz[k] = pz + RES * gauss(R);
      ay += s * gauss(R); az += s * gauss(R);
    }
    out.kx = (hy[5] - hy[3]) / 10 - (hy[2] - hy[0]) / 10;
    out.ky = (hz[5] - hz[3]) / 10 - (hz[2] - hz[0]) / 10;
    if (detail) { out.hy = Array.from(hy); out.hz = Array.from(hz); }
    return out;
  }
  shoot.hy = new Float64Array(6); shoot.hz = new Float64Array(6);

  /* Histogram: ±20 mrad, 0,01 mrad adım */
  var NB = 4000, BW = 0.01;
  function hist() { return { h: new Uint32Array(NB), n: 0, all: 0 }; }
  function fill(H, v) { var i = Math.floor(v * 1000 / BW + NB / 2); if (i >= 0 && i < NB) H.h[i]++; }
  // Merkez %98'e Gauss uydurma: ln(sayım) − açı² doğrusal, sayım ağırlıklı en küçük kareler. Dönüş: mrad
  function fit(H) {
    var tot = 0, i, h = H.h; for (i = 0; i < NB; i++) tot += h[i];
    if (tot < 300) return NaN;
    var c = 0, q = NB / 2; for (i = 0; i < NB / 2; i++) { c += h[NB / 2 + i] + h[NB / 2 - 1 - i]; if (c >= 0.98 * tot) { q = i + 1; break; } }
    var nb = tot > 20000 ? 40 : 16, st = q / nb, sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (var b = 0; b < nb; b++) {
      var i0 = Math.round(b * st), i1 = Math.round((b + 1) * st), s = 0, m2 = 0; if (i1 <= i0) continue;
      for (i = i0; i < i1; i++) { var cc = h[NB / 2 + i] + h[NB / 2 - 1 - i]; s += cc; m2 += (i + 0.5) * (i + 0.5); }
      if (s < 4) continue;
      var x = m2 / (i1 - i0) * BW * BW, y = Math.log(s / (i1 - i0)); sw += s; sx += s * x; sy += s * y; sxx += s * x * x; sxy += s * x * y;
    }
    var k = (sw * sxy - sx * sy) / (sw * sxx - sx * sx);
    return k < 0 ? Math.sqrt(-0.5 / k) : NaN;
  }
  // Enerji seçiminden sonra kalan genişlik artışı (ayrı benzetimle hesaplanan tablo), x = kalınlık / X0
  var KT = {"x": [0.015, 0.03, 0.055, 0.1, 0.16, 0.25, 0.45, 0.7], "sp": [0.03, 0.05, 0.075], "k": [[1.0013, 1.002, 1.0033, 1.0052, 1.008, 1.0113, 1.0164, 1.0205], [0.9987, 0.9992, 0.9999, 1.0013, 1.0031, 1.0053, 1.0076, 1.01], [0.9884, 0.9886, 0.9891, 0.99, 0.9905, 0.9924, 0.9929, 0.9929]]};
  function kcorr(x, E) {
    var sp = DP / E, a = KT.sp, i = 0; while (i < a.length - 2 && sp > a[i + 1]) i++;
    var f = Math.max(0, Math.min(1, (sp - a[i]) / (a[i + 1] - a[i])));
    var g = function (r) { return interp(KT.x.map(function (v, j) { return [v, r[j]]; }), x); };
    return g(KT.k[i]) * (1 - f) + g(KT.k[i + 1]) * f;
  }
  function theory(s, w, t, E) {
    var c = mix(s, w), g = density(s, w) * t, m = moliere(c, g, E);
    return { mol: lynchDahl(m) * 1000, high: highland(g / radLen(c), E) * 1000 };
  }
  return { wmg: wmg, mgw: mgw, X0: X0, A: A, Z: Z, WMAX: WMAX, density: density, mix: mix, radLen: radLen, highland: highland, moliere: moliere, lynchDahl: lynchDahl, table: table, draw: draw,
    prepare: prepare, shoot: shoot, rng: rng, gauss: gauss, hist: hist, fill: fill, fit: fit, kcorr: kcorr, theory: theory, PL: PL, NB: NB, BW: BW, CUT: 0.9 };
})();
if (typeof module !== 'undefined') module.exports = MS;
