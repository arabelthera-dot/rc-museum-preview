/* @mehanika pole=kompoziciya nazvanie=Композиция
 * «Композиция» — схема поверх полотна: слои (линии, центр, рама) включаются кнопкой, тапом по схеме, стрелками ←/→.
 * Общее (RC_MEH, $, award, строки) — obshchee.js; номер механики — src/data/mehaniki-iskusstvo.json (scripts/gen-registry-mehaniki.mjs). */
(function () {
  var H = window.RC_MEHI, M = H.M, $ = H.$, dat = H.dat, itog = H.itog, s = H.s;

  /* ─ Композиция ─ без скрипта видны все слои и все пояснения; со скриптом — по одному слою */
  var KM = M.kompoziciya, km = $('kompoziciya');
  if (KM && km) {
    km.classList.add('km-js');
    var kb2 = km.querySelectorAll('.km-sloi button'), kg = km.querySelectorAll('.km-g'), kt = km.querySelectorAll('.km-t'), videl = {}, dano = false;
    var pokazSloy = function (i, vkl) {
      kb2[i].setAttribute('aria-pressed', vkl ? 'true' : 'false');
      kg[i].classList.toggle('on', vkl); kt[i].classList.toggle('on', vkl);
      if (vkl) videl[i] = 1;
      if (!dano && Object.keys(videl).length === KM.n) { dano = true; dat(['kompoziciya', 5]); $('km-itog').hidden = false; itog('kompoziciya', true, 'kompoziciya'); }
    };
    kb2.forEach(function (b, i) {
      b.addEventListener('click', function () { pokazSloy(i, b.getAttribute('aria-pressed') !== 'true'); });
      b.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (j < 0 || j >= kb2.length) return;
        e.preventDefault(); kb2[j].focus();
      });
    });
    // тап или клик по линии/области на холсте — выделить её пояснение
    kg.forEach(function (g, i) {
      g.addEventListener('click', function () {
        kt.forEach(function (t, k) { t.classList.toggle('akcent', k === i); });
        kg.forEach(function (x, k) { x.classList.toggle('akcent', k === i); });
      });
    });
  }

})();
