/* @mehanika pole=pazl nazvanie=Собери пазл картины
 * «Собери пазл» — плитки холста меняются местами: тап/Enter по двум плиткам или перетаскивание; уровни 3×3/4×4/6×6 — кнопками (Р909 п.20), баллы — один раз за день;
 *   «Собрать вместе» (Р909 п.21) — расклад передаётся другу ссылкой (#pazl=…), без сервера; только при кнопке #pazl-vmeste (флаг PUBLIC_PAZL_VMESTE).
 * Общее (RC_MEH, $, award, строки) — obshchee.js; номер механики — src/data/mehaniki-iskusstvo.json (scripts/gen-registry-mehaniki.mjs). */
(function () {
  var H = window.RC_MEHI, M = H.M, $ = H.$, dat = H.dat, s = H.s, itog = H.itog;

  /* ─ Пазл ─ */
  var P = M.pazl, doska = $('pazl-doska');
  if (P && doska) {
    var n, kl, poryadok, vybr, sobran, zachteno = false, hody = 0, peredach = 0;
    var urovni = P.urovni || [{ n: P.setka, h2: P.h2 }];
    var risovat = function () {
      kl.forEach(function (b, mesto) {
        var kus = poryadok[mesto];
        b.style.backgroundPosition = (kus % n) * 100 / (n - 1) + '% ' + Math.floor(kus / n) * 100 / (n - 1) + '%';
        b.classList.toggle('na-meste', kus === mesto);
        b.classList.toggle('vybran', vybr === mesto);
        b.setAttribute('aria-label', s('pazl.plitka', { n: mesto + 1 }) + (kus === mesto ? s('pazl.na-meste') : ''));
      });
      $('pazl-schet').textContent = s('pazl.schet', { n: poryadok.filter(function (v, k) { return v === k; }).length, m: n * n });
    };
    var obmen = function (a, b) {
      var t = poryadok[a]; poryadok[a] = poryadok[b]; poryadok[b] = t; vybr = null; hody++; risovat();
      if (!sobran && poryadok.every(function (v, k) { return v === k; })) {
        sobran = true;
        if (!zachteno) { zachteno = true; dat(['pazl', 15]); }
        doska.classList.add('sobran');
        $('pazl-itog').hidden = false;
        itog('pazl', true, 'pazl');
        if (peredach && $('pazl-vmeste-msg')) { $('pazl-vmeste-msg').textContent = s('pazl.vmeste-sobrali', { n: hody, m: peredach }); $('pazl-vmeste-msg').hidden = false; }
      }
    };
    var sobrat = function (u, rasklad) {
      n = u.n; kl = []; poryadok = []; vybr = null; sobran = false;
      if (!rasklad) { hody = 0; peredach = 0; if ($('pazl-vmeste-msg')) $('pazl-vmeste-msg').hidden = true; }
      doska.innerHTML = ''; doska.classList.remove('sobran'); doska.classList.toggle('melko', n >= 6);
      doska.style.setProperty('--n', n);
      if ($('pazl-h2') && u.h2) $('pazl-h2').textContent = u.h2;
      $('pazl-itog').hidden = true;
      for (var i = 0; i < n * n; i++) poryadok.push(i);
      // перемешивание Фишера–Йетса; собранный с первого раза расклад перемешивается заново
      if (rasklad) poryadok = rasklad.slice();
      else do { for (var j = poryadok.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = poryadok[j]; poryadok[j] = poryadok[r]; poryadok[r] = t; } }
      while (poryadok.every(function (v, k) { return v === k; }));
      poryadok.forEach(function (x, mesto) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'pz'; b.draggable = true;
        b.style.backgroundImage = 'url(' + P.src + ')'; b.style.backgroundSize = n * 100 + '% ' + n * 100 + '%';
        b.addEventListener('click', function () {
          if (sobran) return;
          if (vybr === null) { vybr = mesto; risovat(); } else if (vybr === mesto) { vybr = null; risovat(); } else obmen(vybr, mesto);
        });
        b.addEventListener('dragstart', function (e) { vybr = mesto; e.dataTransfer.setData('text/plain', String(mesto)); });
        b.addEventListener('dragover', function (e) { e.preventDefault(); });
        b.addEventListener('drop', function (e) { e.preventDefault(); var ot = Number(e.dataTransfer.getData('text/plain')); if (!sobran && ot !== mesto) obmen(ot, mesto); });
        doska.appendChild(b); kl.push(b);
      });
      risovat();
    };
    var knopki = $('pazl-urovni') ? $('pazl-urovni').querySelectorAll('button') : [];
    Array.prototype.forEach.call(knopki, function (k, i) {
      k.addEventListener('click', function () {
        Array.prototype.forEach.call(knopki, function (x) { x.setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
        sobrat(urovni[i]);
      });
    });
    /* «Собрать вместе» (Р909 п.21): без своего сервера — ход передаётся ссылкой.
     * Расклад зашит в адрес после #: #pazl=<n>.<плитки base36>.<ходы>.<передачи>; друг открывает ссылку на своём телефоне и
     * продолжает с того же места. Адрес после # браузер на сервер не шлёт — сайт остаётся статическим. Нет кнопки (флаг выключен) — ничего не делает. */
    var vm = $('pazl-vmeste'), vmMsg = $('pazl-vmeste-msg');
    var urovenN = function (k) { return urovni.filter(function (u) { return u.n === k; })[0]; };
    var kod = function () { return n + '.' + poryadok.map(function (v) { return v.toString(36); }).join('') + '.' + hody + '.' + (peredach + 1); };
    var izKoda = function (h) {
      var m = /^#pazl=(\d)\.([0-9a-z]+)\.(\d{1,5})\.(\d{1,4})$/.exec(h || ''), u = m && urovenN(Number(m[1]));
      if (!u || m[2].length !== u.n * u.n) return null;
      var r = m[2].split('').map(function (c) { return parseInt(c, 36); });
      if (r.slice().sort(function (a, b) { return a - b; }).some(function (v, k) { return v !== k; })) return null; // не перестановка — ссылка битая
      return { u: u, r: r, hody: Number(m[3]), peredach: Number(m[4]) };
    };
    var vybratKnopku = function (k) { Array.prototype.forEach.call(knopki, function (x) { x.setAttribute('aria-pressed', Number(x.dataset.n) === k ? 'true' : 'false'); }); };
    var soobshchit = function (t) { if (vmMsg) { vmMsg.textContent = t; vmMsg.hidden = false; } };
    if (vm) {
      vm.hidden = false;
      vm.addEventListener('click', function () {
        var url = location.origin + location.pathname + '#pazl=' + kod();
        var tekst = s('pazl.vmeste-tekst', { n: poryadok.filter(function (v, k) { return v === k; }).length, m: n * n });
        if (navigator.share) { navigator.share({ title: document.title, text: tekst, url: url }).catch(function () {}); return; }
        var pole = $('pazl-vmeste-url');
        if (pole) { pole.value = url; pole.hidden = false; pole.select(); }
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { soobshchit(s('pazl.vmeste-skopirovano')); }, function () { soobshchit(s('pazl.vmeste-skopiruyte')); });
        else soobshchit(s('pazl.vmeste-skopiruyte'));
      });
    }
    var prinyat = function () {
      var z = vm && izKoda(location.hash);
      if (!z) return false;
      vybratKnopku(z.u.n); sobrat(z.u, z.r); hody = z.hody; peredach = z.peredach;
      soobshchit(s('pazl.vmeste-peredali', { n: hody, m: peredach }));
      if (poryadok.every(function (v, k) { return v === k; })) { sobran = true; doska.classList.add('sobran'); $('pazl-itog').hidden = false; }
      $('pazl').scrollIntoView();
      return true;
    };
    if (vm) window.addEventListener('hashchange', prinyat);
    if (!prinyat()) sobrat(urovni.filter(function (u) { return u.vybran; })[0] || urovni[0]);
  }

})();
