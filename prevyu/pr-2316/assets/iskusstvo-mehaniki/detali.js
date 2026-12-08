/* @mehanika pole=detali nazvanie=Найди деталь
 * «Найди деталь» — поиск на холсте зума (window.RC_ZV — вьюер OpenSeadragon) с таймером; без мыши — сетка 3×3 зон.
 * Общее (RC_MEH, $, award, строки) — obshchee.js; номер механики — src/data/mehaniki-iskusstvo.json (scripts/gen-registry-mehaniki.mjs). */
(function () {
  var H = window.RC_MEHI, M = H.M, $ = H.$, dat = H.dat, s = H.s, itog = H.itog;

  /* ─ Найди деталь ─ */
  var D = M.detali;
  if (D && $('gstart')) {
    var g = { on: false, found: [], t: 0, timer: null, kbd: 0 };
    var celi = D.celi, AR = M.ar;
    var bar = $('gamebar'), task = $('gtask'), tm = $('gtime'), res = $('gres'), kb = $('gkbd');
    var ostalos = function () { return celi.filter(function (c, i) { return g.found.indexOf(i) < 0; }); };
    var sparks = function (vid) { document.querySelectorAll('#viewer .spark').forEach(function (e) { e.style.display = vid ? '' : 'none'; }); };
    var pokaz = function () {
      task.textContent = s('detali.najdite') + ostalos().map(function (c) { return c.n; }).join(', ');
      if (!kb) return;
      var sel = $('gkbd-cel');
      sel.innerHTML = '';
      celi.forEach(function (c, i) { if (g.found.indexOf(i) < 0) { var o = document.createElement('option'); o.value = i; o.textContent = c.n; sel.appendChild(o); } });
    };
    var nashel = function (i) {
      var c = celi[i], v = window.RC_ZV;
      g.found.push(i);
      dat(['dt' + i, 5]);
      if (v) {
        var r = document.createElement('div'); r.className = 'ring';
        v.addOverlay({ element: r, location: new OpenSeadragon.Point(c.x, c.y * AR) });
      }
      if (c.d) { $('zct').textContent = s('detali.kartochka', { n: c.n }); $('zcx').textContent = c.d; $('zcard').style.display = 'block'; }
      pokaz();
      if (g.found.length === celi.length) konec(true);
    };
    var konec = function (pobeda) {
      g.on = false; clearInterval(g.timer); bar.style.display = 'none'; sparks(true);
      $('zoomwrap').classList.remove('igra');
      // время вышло — не найденные детали обводятся пунктиром: подсказка, где искать в следующий раз
      var v = window.RC_ZV;
      if (!pobeda && v) celi.forEach(function (c, i) {
        if (g.found.indexOf(i) >= 0) return;
        var r = document.createElement('div'); r.className = 'ring mimo';
        v.addOverlay({ element: r, location: new OpenSeadragon.Point(c.x, c.y * AR) });
      });
      if (kb) kb.hidden = true;
      res.hidden = false;
      res.innerHTML = pobeda
        ? s('detali.vse', { bally: celi.length * 5 })
        : s('detali.vremya', { n: g.found.length, m: celi.length });
      $('gstart').textContent = s('detali.snova');
      itog('detali', pobeda, 'gres');
    };
    $('gstart').addEventListener('click', function () {
      var v = window.RC_ZV;
      g.on = true; g.t = D.sekund; res.hidden = true; sparks(false);
      document.querySelectorAll('#viewer .ring').forEach(function (e) { if (v) v.removeOverlay(e); });
      g.found = [];
      bar.style.display = 'flex'; tm.textContent = g.t; pokaz();
      $('zoomwrap').classList.add('igra');
      if (kb) kb.hidden = false;
      $('zoomwrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
      // холст с полями: детали у самого края не уходят под палец и кнопки просмотра
      if (v) { v.viewport.goHome(true); v.viewport.zoomTo(v.viewport.getHomeZoom() * 0.88, null, true); }
      clearInterval(g.timer);
      g.timer = setInterval(function () { g.t--; tm.textContent = g.t; if (g.t <= 0) konec(false); }, 1000);
    });
    var ozhidat = setInterval(function () {
      var v = window.RC_ZV; if (!v) return; clearInterval(ozhidat);
      v.addHandler('canvas-click', function (ev) {
        if (!g.on || !ev.quick) return;
        var p = v.viewport.pointFromPixel(ev.position), fx = p.x, fy = p.y / AR;
        // допуск — 6% стороны холста, но не меньше 22 px экрана (палец на телефоне)
        var dop = Math.max(0.06, 22 / v.viewport.getContainerSize().x / v.viewport.getZoom(true));
        celi.forEach(function (c, i) { if (g.found.indexOf(i) < 0 && Math.abs(fx - c.x) < dop && Math.abs(fy - c.y) < dop) nashel(i); });
      });
    }, 200);
    // без мыши: деталь из списка + одна из 9 зон (верх/середина/низ × лево/центр/право)
    if (kb) {
      kb.querySelectorAll('[data-zona]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (!g.on) return;
          var i = Number($('gkbd-cel').value), c = celi[i], z = Number(b.dataset.zona);
          var zx = Math.min(2, Math.floor(c.x * 3)), zy = Math.min(2, Math.floor(c.y * 3));
          if (zy * 3 + zx === z) { $('gkbd-otvet').textContent = s('detali.verno', { n: c.n }); nashel(i); }
          else $('gkbd-otvet').textContent = s('detali.ne-zdes');
        });
      });
    }
  }

})();
