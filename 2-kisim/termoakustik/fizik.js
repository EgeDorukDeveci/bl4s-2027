var TA = (function () {
  // Saf su (SMOW) yoğunluğu, UNESCO 1981 (EOS-80), kg/m³
  function rhoW(T) {
    return 999.842594 + 6.793952e-2 * T - 9.095290e-3 * T * T + 1.001685e-4 * T ** 3
      - 1.120083e-6 * T ** 4 + 6.536332e-9 * T ** 5;
  }
  // Deniz suyu yoğunluğu, 1 atm, EOS-80 (Millero ve Poisson 1981). Geçerli: -2..40 °C, 0..42 g/kg
  function rho(T, S) {
    var A = 8.24493e-1 - 4.0899e-3 * T + 7.6438e-5 * T * T - 8.2467e-7 * T ** 3 + 5.3875e-9 * T ** 4;
    var B = -5.72466e-3 + 1.0227e-4 * T - 1.6546e-6 * T * T;
    var C = 4.8314e-4;
    return rhoW(T) + A * S + B * S ** 1.5 + C * S * S;
  }
  // Isıl genleşme katsayısı β = -(1/ρ) dρ/dT, 1/K (sayısal türev)
  function beta(T, S) {
    var h = 1e-3;
    return -(rho(T + h, S) - rho(T - h, S)) / (2 * h) / rho(T, S);
  }
  // Ses hızı, UNESCO (Chen ve Millero 1977), p = 0. Geçerli: 0..40 °C, 0..40 g/kg
  function sound(T, S) {
    var Cw = 1402.388 + 5.03830 * T - 5.81090e-2 * T * T + 3.3432e-4 * T ** 3
      - 1.47797e-6 * T ** 4 + 3.1419e-9 * T ** 5;
    var A = 1.389 - 1.262e-2 * T + 7.166e-5 * T * T + 2.008e-6 * T ** 3 - 3.21e-8 * T ** 4;
    var B = -1.922e-2 - 4.42e-5 * T;
    var D = 1.727e-3;
    return Cw + A * S + B * S ** 1.5 + D * S * S;
  }
  // Özgül ısı, J/(kg K). Saf su için polinom uydurma; tuzluluk düzeltmesi yaklaşık (S=35'te ~%4,6 düşüş).
  function cp(T, S) {
    var w = 4217.4 - 3.720283 * T + 0.1412855 * T * T - 2.654387e-3 * T ** 3 + 2.093236e-5 * T ** 4;
    return w * (1 - 1.31e-3 * S);
  }
  // Donma noktası, UNESCO 1983, 1 atm
  function freeze(S) {
    return -0.0575 * S + 1.710523e-3 * S ** 1.5 - 2.154996e-4 * S * S;
  }
  // Grüneisen parametresi Γ = β c² / c_p (boyutsuz)
  function gruneisen(T, S) {
    var c = sound(T, S);
    return beta(T, S) * c * c / cp(T, S);
  }
  // En yüksek yoğunluk sıcaklığı (β = 0), ikiye bölme
  function tMaxDensity(S) {
    var a = -8, b = 10;
    if (beta(a, S) * beta(b, S) > 0) return NaN;
    for (var i = 0; i < 60; i++) {
      var m = (a + b) / 2;
      if (beta(a, S) * beta(m, S) <= 0) b = m; else a = m;
    }
    return (a + b) / 2;
  }

  var E = 1.602176634e-19;
  // Merkezdeki doz, Gy. Q: C, sigma: m, Scol: MeV cm²/g (çarpışma durdurma gücü, tahmini)
  function centerDose(Q, sigma, Scol) {
    var N = Q / E;
    var sigCm = sigma * 100;
    var fluence = N / (2 * Math.PI * sigCm * sigCm); // 1/cm²
    return fluence * Scol * 1.602176634e-10; // MeV/g -> J/kg
  }

  /* Çizgisel (silindirik) kaynak, Gauss enine profil, sonlu uzunluk L.
     Başlangıç basıncı p0(ρ) = p0max exp(-ρ²/2σ²), başlangıç hızı 0.
     3B çözüm (Poisson): p(t) = ∂/∂t [ t · M(ct) ], M = dedektör merkezli R yarıçaplı küre üzerindeki ortalama.
     İnce ışın yaklaşımı (σ << r) ile M(R) = (q / 2πR) ∫₀^{umax} N(R cos u; r, σ) du,
     q = p0max · 2πσ² (kesit integrali), umax = min(π/2, asin(L / 2R)). */
  function sphericalMean(R, r, sigma, L) {
    if (R <= 0) return 0;
    var umax = Math.PI / 2;
    var lim = L / (2 * R);
    if (lim < 1) umax = Math.asin(lim);
    var n = 600, du = umax / n, sum = 0;
    var k = 1 / (Math.sqrt(2 * Math.PI) * sigma);
    for (var i = 0; i < n; i++) {
      var u = (i + 0.5) * du;
      var s = R * Math.cos(u) - r;
      sum += k * Math.exp(-s * s / (2 * sigma * sigma));
    }
    return sum * du / (2 * Math.PI * R);
  }

  // Birim q için basınç-zaman eğrisi, t dizisi üzerinde (s). Merkezi fark ile türev.
  function lineSignal(ts, r, sigma, L, c) {
    var out = new Float64Array(ts.length);
    var dt = 2e-9;
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i];
      if (t <= 0) { out[i] = 0; continue; }
      var f1 = (t + dt) * sphericalMean(c * (t + dt), r, sigma, L);
      var f0 = Math.max(t - dt, 0) * sphericalMean(c * Math.max(t - dt, 0), r, sigma, L);
      out[i] = (f1 - f0) / (2 * dt);
    }
    return out;
  }

  // İkinci dereceden basit alçak geçiren (iki yönlü tek kutup), hidrofon bant sınırı için
  function lowpass(x, dt, fc) {
    if (!fc) return x;
    var a = Math.exp(-2 * Math.PI * fc * dt), y = new Float64Array(x.length), p = 0, i;
    for (i = 0; i < x.length; i++) { p = (1 - a) * x[i] + a * p; y[i] = p; }
    p = 0;
    for (i = x.length - 1; i >= 0; i--) { p = (1 - a) * y[i] + a * p; y[i] = p; }
    return y;
  }

  // Basit sözde rastgele (tekrarlanabilir) normal dağılım
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function gauss(rand) {
    var u = 1 - rand(), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /* Tam benzetim. p: parametreler
     T (°C), S (g/kg), Q (nC), sigma (mm), r (cm), L (cm, kap uzunluğu = ışının sudaki yolu),
     W (cm, kap enine iç ölçüsü), refl (bool), fc (MHz, 0 = ideal), resid (20 °C genliğine oran, işaretli),
     noise (Pa, tek atım rms), avg (atım sayısı), Scol (MeV cm²/g), seed */
  function simulate(p) {
    var T = p.T, S = p.S;
    var c = sound(T, S), b = beta(T, S), G = gruneisen(T, S), rh = rho(T, S);
    var sigma = p.sigma * 1e-3, r = p.r * 1e-2, L = p.L * 1e-2, W = p.W * 1e-2;
    var D = centerDose(p.Q * 1e-9, sigma, p.Scol);
    var G20 = gruneisen(20, 0);
    var Geff = G + p.resid * G20; // artık sinyal varsayımı: sıcaklıktan bağımsız ek terim
    var p0 = Geff * rh * D; // merkezdeki başlangıç basıncı, Pa
    var q = p0 * 2 * Math.PI * sigma * sigma;

    var t0 = -5e-6, t1 = (r + 0.12) / c + 10e-6;
    if (t1 < 50e-6) t1 = 50e-6;
    var n = 1400, dt = (t1 - t0) / (n - 1), ts = new Float64Array(n), i;
    for (i = 0; i < n; i++) ts[i] = t0 + i * dt;

    // Kaynak listesi: doğrudan + birinci derece yansıma (görüntü kaynakları)
    var srcs = [{ d: r, k: 1 }];
    if (p.refl) {
      var h = W / 2;
      var Zw = rh * c, Zp = 1190 * 2750; // PMMA yaklaşık akustik empedansı
      var Rw = (Zp - Zw) / (Zp + Zw);
      srcs.push({ d: 2 * h - r, k: Rw });          // yakın yan duvar
      srcs.push({ d: 2 * h + r, k: Rw });          // uzak yan duvar
      srcs.push({ d: Math.hypot(r, 2 * h), k: Rw }); // taban
      srcs.push({ d: Math.hypot(r, 2 * h), k: -1 }); // su yüzeyi (hava, R = -1)
    }
    var y = new Float64Array(n);
    for (var j = 0; j < srcs.length; j++) {
      var sg = lineSignal(ts, srcs[j].d, sigma, L, c);
      for (i = 0; i < n; i++) y[i] += q * srcs[j].k * sg[i];
    }
    var clean = lowpass(y, dt, p.fc ? p.fc * 1e6 : 0);

    // Elektromanyetik parazit (atım anında, gösterim amaçlı) ve gürültü
    var rand = rng(p.seed || 7);
    var nrms = p.noise / Math.sqrt(Math.max(1, p.avg));
    var emAmp = 0.35 * Math.max(Math.abs(p0) * 0.02, 3 * p.noise);
    var meas = new Float64Array(n);
    for (i = 0; i < n; i++) {
      var t = ts[i], em = 0;
      if (t > 0 && t < 3e-6) em = emAmp * Math.sin(2 * Math.PI * 4e6 * t) * Math.exp(-t / 0.6e-6);
      meas[i] = clean[i] + em + nrms * gauss(rand);
    }

    // Doğrudan dalganın tepe-tepe değerleri (yansımalardan önceki pencere)
    var tA = r / c, tEnd = p.refl ? Math.min((W - 2 * r > 0 ? (W - r) / c : 1), tA + 15e-6) : tA + 15e-6;
    var pmax = -Infinity, pmin = Infinity, tmax = 0, tmin = 0;
    for (i = 0; i < n; i++) {
      if (ts[i] < tA - 4e-6 || ts[i] > tEnd) continue;
      if (clean[i] > pmax) { pmax = clean[i]; tmax = ts[i]; }
      if (clean[i] < pmin) { pmin = clean[i]; tmin = ts[i]; }
    }
    // Bipolar dalganın baskın frekansı ~ 1 / (2 |t_tepe - t_çukur|)
    var fdom = Math.abs(tmin - tmax) > 0 ? 1 / (2 * Math.abs(tmin - tmax)) : 0;
    // İşaretli genlik: ilk gelen tepe hangisiyse
    var first = tmax < tmin ? pmax : pmin;

    return {
      ts: ts, clean: clean, meas: meas, dt: dt,
      c: c, beta: b, G: G, Geff: Geff, rho: rh, cp: cp(T, S), D: D, p0: p0,
      dTpulse: D / cp(T, S), arrival: tA, pmax: pmax, pmin: pmin, pp: pmax - pmin,
      first: first, fdom: fdom, tmd: tMaxDensity(S), tf: freeze(S),
      emAmp: emAmp, nrms: nrms
    };
  }

  // Sıcaklıkla genlik eğrisi için hızlı ölçek: genlik ∝ Γ_eff ρ (şekil c ile çok az değişir)
  function ampFactor(T, S, resid) {
    return (gruneisen(T, S) + resid * gruneisen(20, 0)) * rho(T, S);
  }

  // Yalnız doğrudan dalganın ilk tepe değeri (işaretli), dar zaman penceresinde hızlı hesap. Grafik eğrisi için.
  function firstPeak(p) {
    var c = sound(p.T, p.S), sigma = p.sigma * 1e-3, r = p.r * 1e-2, L = p.L * 1e-2;
    var D = centerDose(p.Q * 1e-9, sigma, p.Scol);
    var p0 = (gruneisen(p.T, p.S) + p.resid * gruneisen(20, 0)) * rho(p.T, p.S) * D;
    var q = p0 * 2 * Math.PI * sigma * sigma;
    var t0 = (r - 5 * sigma) / c - 1e-6, t1 = (r + 16 * sigma) / c + (p.fc ? 3 / (p.fc * 1e6) : 0) + 3e-6;
    var n = 240, dt = (t1 - t0) / (n - 1), ts = new Float64Array(n), i;
    for (i = 0; i < n; i++) ts[i] = t0 + i * dt;
    var y = lineSignal(ts, r, sigma, L, c);
    for (i = 0; i < n; i++) y[i] *= q;
    y = lowpass(y, dt, p.fc ? p.fc * 1e6 : 0);
    var mx = -Infinity, mn = Infinity, tx = 0, tn = 0;
    for (i = 0; i < n; i++) {
      if (y[i] > mx) { mx = y[i]; tx = ts[i]; }
      if (y[i] < mn) { mn = y[i]; tn = ts[i]; }
    }
    return { first: tx < tn ? mx : mn, tFirst: Math.min(tx, tn), pp: mx - mn };
  }

  return {
    firstPeak: firstPeak,
    rho: rho, rhoW: rhoW, beta: beta, sound: sound, cp: cp, freeze: freeze, gruneisen: gruneisen,
    tMaxDensity: tMaxDensity, centerDose: centerDose, sphericalMean: sphericalMean,
    lineSignal: lineSignal, simulate: simulate, ampFactor: ampFactor, lowpass: lowpass
  };
})();


