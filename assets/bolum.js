/* Sayfa ve sunum davranışı. Sunum: #sunum ya da #sunum-3 ile açılır; sağ/sol ok ilerler, F tam ekran, Esc çıkar.
   Bir ekranda .parcalar listesi varsa sağ ok önce parçaları sırayla öne çıkarır (data-k ile çizimdeki gruba bağlanır). */
(function () {
  var E = [].slice.call(document.querySelectorAll('.ekran')), n = -1, B = document.body, kum = document.querySelector('.kumanda'), serit = document.querySelector('.serit'), son = 0;
  function parca(s, i) {
    var L = [].slice.call(s.querySelectorAll('.parcalar li')); if (!L.length) return;
    s.dataset.p = i; var k = i >= 0 ? L[i].dataset.k : null;
    L.forEach(function (li, j) { li.classList.toggle('on', j === i); li.querySelector('button').setAttribute('aria-expanded', j === i); });
    [].forEach.call(s.querySelectorAll('.cizim'), function (c) {
      c.classList.toggle('odak', k !== null);
      [].forEach.call(c.querySelectorAll('[data-k]'), function (g) { g.classList.toggle('on', g.dataset.k.split(' ').indexOf(k) >= 0); });
    });
    sigdir();
  }
  E.forEach(function (s) {
    [].forEach.call(s.querySelectorAll('.parcalar li'), function (li, i) { li.querySelector('button').addEventListener('click', function () { parca(s, +s.dataset.p === i && s.dataset.p !== undefined ? -1 : i); }); });
    [].forEach.call(s.querySelectorAll('.cizim [data-k]'), function (g) { g.style.cursor = 'pointer'; g.addEventListener('click', function () { var L = [].slice.call(s.querySelectorAll('.parcalar li')), i = L.findIndex(function (x) { return x.dataset.k === g.dataset.k.split(' ')[0]; }); if (i >= 0) parca(s, i); }); });
  });
  function sigdir() {
    if (n < 0) return;
    var w = innerWidth, h = innerHeight, tel = w < 900; B.classList.toggle('telefon', tel); if (tel) { E[n].style.transform = ''; return; }
    var ic = E[n].firstElementChild, k = Math.min(w / 1200, (h - 72) / Math.max(ic.offsetHeight + 24, 560));
    E[n].style.transform = 'translate(' + (w - 1200 * k) / 2 + 'px,' + Math.max(16, (h - 56 - ic.offsetHeight * k) / 2) + 'px) scale(' + k + ')';
  }
  function git(i, sona) {
    if (n < 0) son = scrollY;
    n = Math.max(0, Math.min(E.length - 1, i)); B.classList.add('sunum');
    E.forEach(function (s, j) { s.classList.toggle('aktif', j === n); });
    parca(E[n], sona ? E[n].querySelectorAll('.parcalar li').length - 1 : -1);
    kum.querySelector('span').textContent = (n + 1) + ' / ' + E.length; serit.style.width = 100 * (n + 1) / E.length + '%';
    history.replaceState(null, '', '#sunum-' + (n + 1)); scrollTo(0, 0); sigdir(); dispatchEvent(new Event('ekran')); sigdir();
  }
  function cik() { var s = E[n]; if (n < 0) return; n = -1; B.classList.remove('sunum', 'telefon'); E.forEach(function (x) { x.classList.remove('aktif'); x.style.transform = ''; parca(x, -1); }); if (document.fullscreenElement) document.exitFullscreen(); history.replaceState(null, '', '#' + s.id); dispatchEvent(new Event('ekran')); s.scrollIntoView(); }
  function ileri() { var s = E[n], m = s.querySelectorAll('.parcalar li').length, p = +(s.dataset.p === undefined ? -1 : s.dataset.p); if (p < m - 1) parca(s, p + 1); else if (n < E.length - 1) git(n + 1); }
  function geri() { var s = E[n], p = +(s.dataset.p === undefined ? -1 : s.dataset.p); if (p >= 0) parca(s, p - 1); else if (n > 0) git(n - 1, true); }
  function tam() { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
  [].forEach.call(document.querySelectorAll('[data-sunum]'), function (b) { b.addEventListener('click', function (e) { e.preventDefault(); git(0); }); });
  var is = { geri: geri, ileri: ileri, tam: tam, cik: cik };
  [].forEach.call(kum.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { is[b.dataset.is](); b.blur(); }); });
  addEventListener('keydown', function (e) {
    if (n < 0 || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, t = e.target.tagName;
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && t !== 'BUTTON')) { e.preventDefault(); ileri(); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); geri(); }
    else if (k === 'f' || k === 'F') tam(); else if (k === 'Escape') cik();
  });
  addEventListener('resize', sigdir); document.fonts && document.fonts.ready.then(sigdir);
  function adres() { var m = location.hash.match(/^#sunum(?:-(\d+))?$/); if (m) git((+m[1] || 1) - 1); }
  addEventListener('hashchange', adres); adres();
})();
