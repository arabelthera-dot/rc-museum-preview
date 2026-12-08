/* @mehanika pole=poryadok nazvanie=Расставь по порядку
 * «Расставь по порядку» — события в верную хронологию: тап по двум (палец, мышь), перетаскивание, Alt+стрелки; «Проверить».
 * Общее (RC_MEH, $, award, строки) — obshchee.js; номер механики — src/data/mehaniki-iskusstvo.json (scripts/gen-registry-mehaniki.mjs). */
(function () {
  var H = window.RC_MEHI, M = H.M, $ = H.$, dat = H.dat, s = H.s, itog = H.itog;

  /* ─ Расставь по порядку ─ без скрипта список стоит в верном порядке; со скриптом — перемешан */
  var PR = M.poryadok, spisok = $('por-spisok');
  if (PR && spisok) {
    var li = Array.prototype.slice.call(spisok.children), pv = null, gotovo = false;
    do { for (var a = li.length - 1; a > 0; a--) { var b2 = Math.floor(Math.random() * (a + 1)), t2 = li[a]; li[a] = li[b2]; li[b2] = t2; } }
    while (li.every(function (e, k) { return Number(e.dataset.i) === k; }));
    var postroit = function (fokus) {
      li.forEach(function (e, k) {
        spisok.appendChild(e);
        e.classList.toggle('vybran', pv === k);
        e.querySelector('.por-b').setAttribute('aria-label', s('poryadok.mesto', { n: k + 1, t: e.querySelector('.por-t').textContent }) + (pv === k ? s('poryadok.vybrano') : ''));
      });
      if (fokus != null) li[fokus].querySelector('.por-b').focus();
    };
    var pomenyat = function (x, y) {
      if (gotovo || x === y || y < 0 || y >= li.length) return;
      var t = li[x]; li[x] = li[y]; li[y] = t; pv = null;
      li.forEach(function (e) { e.classList.remove('verno', 'neverno'); });
      postroit(y);
    };
    li.forEach(function (e) {
      var btn = e.querySelector('.por-b');
      e.draggable = true;
      btn.addEventListener('click', function () {
        if (gotovo) return;
        var k = li.indexOf(e);
        if (pv === null) { pv = k; postroit(); } else if (pv === k) { pv = null; postroit(); } else pomenyat(pv, k);
      });
      btn.addEventListener('keydown', function (ev) {
        if (!ev.altKey || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return;
        ev.preventDefault(); var k = li.indexOf(e); pomenyat(k, ev.key === 'ArrowUp' ? k - 1 : k + 1);
      });
      e.addEventListener('dragstart', function (ev) { ev.dataTransfer.setData('text/plain', String(li.indexOf(e))); });
      e.addEventListener('dragover', function (ev) { ev.preventDefault(); });
      e.addEventListener('drop', function (ev) { ev.preventDefault(); pomenyat(Number(ev.dataTransfer.getData('text/plain')), li.indexOf(e)); });
    });
    postroit();
    $('por-proverit').addEventListener('click', function () {
      if (gotovo) return;
      var verno = 0;
      li.forEach(function (e, k) { var ok = Number(e.dataset.i) === k; if (ok) verno++; e.classList.toggle('verno', ok); e.classList.toggle('neverno', !ok); });
      if (verno === li.length) {
        gotovo = true; dat(['poryadok', 10]); spisok.classList.add('gotov');
        li.forEach(function (e) { var k = document.createElement('span'); k.className = 'por-kogda'; k.textContent = (PR.kogda || [])[Number(e.dataset.i)] || ''; e.querySelector('.por-b').insertBefore(k, e.querySelector('.por-t')); });
        $('por-schet').textContent = s('poryadok.vse');
        if ($('por-itog')) $('por-itog').hidden = false;
        this.hidden = true;
        itog('poryadok', true, 'poryadok');
      } else $('por-schet').textContent = s('poryadok.schet', { n: verno, m: li.length });
    });
  }

})();
