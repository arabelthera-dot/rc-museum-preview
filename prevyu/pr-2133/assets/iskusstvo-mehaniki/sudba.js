/* @mehanika pole=sudba nazvanie=Судьба героя
 * «Судьба героя» — кто изображён и что с ним было потом; карточки открываются по одной, точка героя — на холсте зума.
 * Общее (RC_MEH, $, award, строки) — obshchee.js; номер механики — src/data/mehaniki-iskusstvo.json (scripts/gen-registry-mehaniki.mjs). */
(function () {
  var H = window.RC_MEHI, M = H.M, $ = H.$, dat = H.dat, s = H.s;

  /* ─ Судьба героя ─ без скрипта видны все карточки; со скриптом — первая, остальные по кнопке «Что было потом» */
  var SB = M.sudba, sbBox = $('sudba');
  if (SB && sbBox) {
    var paneli = sbBox.querySelectorAll('.sudba-geroy'), taby = sbBox.querySelectorAll('[role="tab"]');
    var vseOtkryty = function () {
      var ok = true;
      paneli.forEach(function (p) { if (p.querySelector('.sudba-k[hidden]')) ok = false; });
      if (ok) dat(['sudba', 5]);
    };
    paneli.forEach(function (p) {
      var kk = p.querySelectorAll('.sudba-k'), btn = p.querySelector('.sudba-dalshe'), n = 1;
      kk.forEach(function (k, i) { if (i > 0) k.hidden = true; });
      if (kk.length > 1) btn.hidden = false;
      btn.addEventListener('click', function () {
        var k = kk[n++]; k.hidden = false; k.classList.add('nov');
        if (n >= kk.length) { btn.hidden = true; vseOtkryty(); }
        else btn.focus();
      });
    });
    var vybrat = function (i) {
      taby.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      paneli.forEach(function (p, k) { p.hidden = k !== i; });
    };
    taby.forEach(function (t, i) {
      t.addEventListener('click', function () { vybrat(i); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (j < 0 || j >= taby.length) return;
        e.preventDefault(); taby[j].focus(); vybrat(j);
      });
    });
    if (taby.length) vybrat(0);
    // «Показать на холсте»: к зуму, приблизить героя, обвести кольцом
    sbBox.querySelectorAll('.sudba-holst').forEach(function (b) {
      b.addEventListener('click', function () {
        var h = SB.geroi[Number(b.dataset.i)], v = window.RC_ZV, AR = M.ar;
        if (!v || h.x == null) return;
        $('zoomwrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
        var pt = new OpenSeadragon.Point(h.x, h.y * AR);
        document.querySelectorAll('#viewer .ring.geroy').forEach(function (e) { v.removeOverlay(e); });
        var r = document.createElement('div'); r.className = 'ring geroy';
        v.addOverlay({ element: r, location: pt });
        v.viewport.panTo(pt, false); v.viewport.zoomTo(2.4);
      });
    });
  }

})();
