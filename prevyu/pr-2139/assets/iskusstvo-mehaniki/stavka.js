/* @mehanika pole=stavka nazvanie=Ставка до ответа
 * «Ставка до ответа» — выбор до рассказа, сверка после него.
 * Общее (RC_MEH, $, award, строки) — obshchee.js; номер механики — src/data/mehaniki-iskusstvo.json (scripts/gen-registry-mehaniki.mjs). */
(function () {
  var H = window.RC_MEHI, M = H.M, $ = H.$, dat = H.dat, s = H.s, itog = H.itog;

  /* ─ Ставка до ответа ─ */
  var S = M.stavka, sv = $('stavka-varianty');
  if (S && sv) {
    var moya = null;
    sv.querySelectorAll('button').forEach(function (b, i) {
      b.addEventListener('click', function () {
        if (moya !== null) return;
        moya = i; b.classList.add('vybran');
        sv.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        $('stavka-prinyata').hidden = false;
        $('stavka-sverka').hidden = false;
        $('stavka-moya').textContent = S.varianty[i];
      });
    });
    $('stavka-proverit').addEventListener('click', function () {
      var ok = moya === S.verno;
      if (ok) dat(['stavka', 5]);
      $('stavka-otvet').hidden = false;
      $('stavka-otvet').querySelector('b').textContent = ok ? s('stavka.da') : s('stavka.net', { v: S.varianty[S.verno] });
      this.hidden = true;
      itog('stavka', ok, 'stavka-sverka');
    });
  }
})();
