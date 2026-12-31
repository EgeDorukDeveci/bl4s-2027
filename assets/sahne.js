/* Tam ekran 3B düzenek üstünde anlatım.
   Açılış: laboratuvar/index.html?k=AD#sunum  ->  2-kisim/AD/anlatim.js yüklenir, o da SAHNE({...}) çağırır.
   SAHNE({ baslik, ust: kutunun en üst satırı, don:'../2-kisim/AD/index.html' (Kapat buraya döner), cizimli:'../2-kisim/AD/index.html?cizim' (yavaş/WebGL'siz bilgisayarda buraya geçer), harita:[3B adımı -> çizimli ekran no], cizimler:{ad:'<svg class="cizim">..'}, adimlar:[...] })
   Adım alanları laboratuvar sunumuyla aynıdır (kaynak/sunum.js): d, s, b, m, n, vur, not, cam, lab, g, live, gir, kare, cik, p, lej.
   Ek alanlar:  ciz: çizim adı ya da adları (düğmeyle açılır; WebGL yoksa arka plan olur)
                gor: [{src, ad, alt, renk}], gorNot: 'kısa not', gorOn: a => öne çıkan görselin sırası (-1 yok), gorG: görsel genişliği (birim --u)
                parça (p) içinde k: çizimdeki data-k adı. */
window.SAHNE = function (S) {
  'use strict';
  var E = function (id) { return document.getElementById(id); }, app = E('app'), A = null, son = -2, yavas = 0;
  app.classList.add('sahne');
  var sol = document.createElement('div'); sol.id = 'ssol'; sol.innerHTML = '<div id="sciz"><button type="button">Çizimi kapat</button><div></div></div><div id="sgor" hidden><ul></ul><p></p></div>';
  app.insertBefore(sol, E('ppan')); var ciz = E('sciz'), gor = E('sgor');
  var cb = document.createElement('button'); cb.id = 'scizb'; cb.type = 'button'; cb.textContent = 'Ölçülü çizimi aç'; E('ppan').append(cb);
  function dar() { return matchMedia('(max-width:860px),(max-aspect-ratio:1/1)').matches; }
  function camYok() { return !(LAB.dbg && LAB.dbg.R); }
  function yazilim() { try { var g = LAB.dbg.R.getContext(), d = g.getExtension('WEBGL_debug_renderer_info'); return !!d && /swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(d.UNMASKED_RENDERER_WEBGL)); } catch (e) { return false; } }
  function cizAc(v) { if (v) { app.append(ciz); ciz.classList.add('ac'); } else { ciz.classList.remove('ac'); sol.insertBefore(ciz, gor); } }
  function cizKur() {
    var k = A && A.ciz ? [].concat(A.ciz) : [], q = A && A.p && LAB.sun && LAB.sun.p ? A.p[LAB.sun.p - 1] : null; if (k.length > 1 && dar()) k = [k[0]];
    if (q && q.ciz) k = [].concat(q.ciz);
    ciz.lastChild.innerHTML = k.map(function (x) { return S.cizimler[dar() && S.cizimler[x + '-dar'] ? x + '-dar' : x] || ''; }).join(''); cb.hidden = !k.length;
    ciz.querySelectorAll('.cizim').forEach(function (c) { c.classList.toggle('odak', !!(q && q.k)); c.querySelectorAll('[data-k]').forEach(function (g) { g.classList.toggle('on', !!q && g.dataset.k.split(' ').indexOf(q.k) >= 0); }); });
  }
  /* bilgi kutusu ve görseller dışında kalan alanın ortasına bakılır */
  function yer() {
    var st = E('stage'), W = st.clientWidth, H = st.clientHeight, pw = E('ppan').offsetWidth, ph = E('ppan').offsetHeight, gh = gor.hidden ? 0 : gor.offsetHeight; if (!W || !H) return;
    if (dar()) { var fh = Math.max(.3, (H * .43 - gh) / H); LAB.kaydir(0, (1 - fh) / 2, 1, fh); }
    else { var fw = (W - pw - 30) / W, h = Math.max(.45, (H - gh) / H); LAB.kaydir((1 - fw) / 2, (1 - h) / 2, fw, h); }
  }
  addEventListener('adim', function (e) {
    var ayni = A === e.detail.A; A = e.detail.A; cizAc(false); cizKur(); app.classList.toggle('sciz3', camYok()); E('ppan').classList.toggle('gr', !!A.g); if (S.ust) E('pw').textContent = S.ust;
    if (!ayni) { son = -2; gor.hidden = !A.gor; gor.classList.toggle('duz', !A.gorOn); gor.classList.toggle('iki', !!A.gor && A.gor.length < 3); gor.style.setProperty('--g', A.gorG || 15);
      if (A.gor) { gor.firstChild.innerHTML = A.gor.map(function (g) { return '<li style="--c:' + (g.renk || '') + '"><img src="' + g.src + '" width="880" height="800" alt="' + (g.tarif || g.ad) + '"><b>' + g.ad + '</b>' + (g.alt ? '<small>' + g.alt + '</small>' : '') + '</li>'; }).join(''); gor.lastChild.textContent = A.gorNot || ''; gor.lastChild.hidden = !A.gorNot; } }
    yer(); requestAnimationFrame(yer);
  });
  addEventListener('resize', function () { yer(); if (A) cizKur(); });
  setInterval(function () {
    if (!A || !A.gorOn || !LAB.sun || !LAB.sun.a) return; var k = -1; try { k = A.gorOn(LAB.sun.a); } catch (e) { }
    if (k !== son) { son = k; [].forEach.call(gor.firstChild.children, function (l, i) { l.classList.toggle('on', i === k); }); }
  }, 200);
  cb.onclick = function () { cb.blur(); cizAc(true); }; ciz.firstChild.onclick = function () { cizAc(false); };
  addEventListener('keydown', function (e) {
    if (e.key === 'c' || e.key === 'C' || e.key === 'ç' || e.key === 'Ç') { if (!cb.hidden && !camYok()) cizAc(!ciz.classList.contains('ac')); }
    else if (e.key === 'Escape' && ciz.classList.contains('ac')) { e.stopImmediatePropagation(); e.preventDefault(); cizAc(false); }
  }, true);
  /* dokunma: kutu üstünde yana kaydırma, boş sahneye kısa dokunuş/tıklama ileri götürür */
  var d0 = null; app.addEventListener('pointerdown', function (e) { d0 = e.target.closest('button,a,#pbar') ? null : [e.clientX, e.clientY, Date.now()]; }, true);
  app.addEventListener('pointerup', function (e) {
    if (!d0 || !LAB.sun || ciz.classList.contains('ac')) { d0 = null; return; } var x = e.clientX - d0[0], y = e.clientY - d0[1], kutu = !!e.target.closest('#ppan'), t = Date.now() - d0[2]; d0 = null;
    if (kutu && Math.abs(x) > 50 && Math.abs(x) > 1.6 * Math.abs(y)) E(x < 0 ? 'pileri' : 'pgeri').click(); else if (Math.hypot(x, y) < 7 && t < 400 && LAB.sun.i < S.adimlar.length - 1) E('pileri').click();
  }, true);
  /* çizimli sürüm: her zaman düğmeyle, açılmayan ya da çok yavaş 3B'de kendiliğinden */
  function cizimli() { var n = LAB.sun ? LAB.sun.i + 1 : (/-(\d+)$/.exec(location.hash) || [0, 1])[1]; if (S.harita) n = S.harita[n - 1] || 1; location.replace(S.cizimli.replace(/#.*$/, '') + '#sunum-' + n); }
  var kal = /[?&]kal\b/.test(location.search); /* deneme: ?k=..&kal çizime geçmeyi kapatır */
  if (S.cizimli) {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'pciz'; b.textContent = 'Çizimli sürüm'; b.onclick = cizimli; E('pbar').insertBefore(b, E('ptam'));
    var t0 = performance.now(), n = 0, bas = 0;
    var say = function (t) {
      if (document.hidden) { bas = 0; n = 0; } else if (LAB.sun && LAB.sun.a) { if (!bas) { bas = t; n = 0; } n++; if (t - bas > 6000) { var f = n * 1000 / (t - bas); yavas = f < 9 ? yavas + 1 : 0; bas = 0; if (yavas >= 2 && !kal) return cizimli(); } }
      requestAnimationFrame(say);
    };
    requestAnimationFrame(say);
    var bek = setInterval(function () { if (LAB.sun && LAB.sun.a) { clearInterval(bek); if ((camYok() || yazilim()) && !kal) cizimli(); } else if (performance.now() - t0 > 25000) { clearInterval(bek); if (!kal) cizimli(); } }, 300);
  }
  S.adimlar.don = S.don; LAB.sunum(S.adimlar);
  if (!/^#sunum/.test(location.hash)) history.replaceState(null, '', '#sunum');
  document.title = S.baslik || document.title;
};
