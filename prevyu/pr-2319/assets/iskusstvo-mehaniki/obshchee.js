/* Общее для механик дня искусства (Р889) — DenIskusstvo; грузится раньше файлов механик (<поле>.js).
 * Данные из карточки дня — window.RC_MEH, строки интерфейса — window.RC_MEH_STROKI (словарь src/data/stroki-mehanik/<язык>.json, Р902).
 * s('detali.vremya', { n: 2, m: 5 }) — строка словаря, {n}/{m} заменяются значениями.
 * Баллы — общий award() (museum-score.js), реестр ключей — ballyDnya (src/lib/den-razmetka.mjs): dt0…, pazl, stavka, sudba, poryadok, sravnenie (композиция баллов не даёт). */
(function () {
  var S = window.RC_MEH_STROKI || {};
  window.RC_MEHI = {
    M: window.RC_MEH || {},
    $: function (id) { return document.getElementById(id); },
    dat: function (k) { if (typeof window.award === 'function') window.award(k[0], k[1]); },
    // итог игры — событие rc-igra для «Моей картины дня» (rc-lichnyy-sled.js); только при data-rc-lichnyy на <html>
    itog: function (igra, pobeda, id) {
      if (!document.documentElement.hasAttribute('data-rc-lichnyy')) return;
      var el = document.getElementById(id);
      document.dispatchEvent(new CustomEvent('rc-igra', { detail: { e: pobeda ? 'vyigral' : 'proigral', igra: igra, el: el && el.closest('section') || el } }));
    },
    s: function (k, v) {
      var t = S[k];
      if (t == null) return k;
      return v ? t.replace(/\{(\w+)\}/g, function (m, x) { return x in v ? v[x] : m; }) : t;
    }
  };
})();
