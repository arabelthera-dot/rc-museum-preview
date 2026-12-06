/* @mehanika pole=sravnenie nazvanie=Сравнение с мировой живописью
 * «Сравнение с мировой живописью» — русская картина рядом с западной: сначала ответ «чем иначе», потом разбор (+5 за верный).
 * Общее (RC_MEH, $, award, строки) — obshchee.js; номер механики — src/data/mehaniki-iskusstvo.json (scripts/gen-registry-mehaniki.mjs). */
(function () {
  var H = window.RC_MEHI, M = H.M, $ = H.$, dat = H.dat, s = H.s, itog = H.itog;

  /* ─ Сравнение с мировой живописью ─ без скрипта разбор виден сразу; со скриптом — после ответа */
  var SR = M.sravnenie, srBox = $('sravnenie');
  if (SR && srBox) {
    srBox.classList.add('sr-js');
    var srV = $('sr-varianty'), srOtv = null;
    srV.querySelectorAll('button').forEach(function (b, i) {
      b.addEventListener('click', function () {
        if (srOtv !== null) return;
        srOtv = i;
        var ok = i === SR.verno;
        srV.querySelectorAll('button').forEach(function (x, k) {
          x.disabled = true;
          if (k === SR.verno) x.classList.add('verno');
          else if (k === i) x.classList.add('neverno');
        });
        if (ok) dat(['sravnenie', 5]);
        $('sr-itog').textContent = ok ? s('sravnenie.da') : s('sravnenie.net', { v: SR.varianty[SR.verno] });
        $('sr-razbor').classList.add('on');
        itog('sravnenie', ok, 'sravnenie');
      });
    });
  }
})();
