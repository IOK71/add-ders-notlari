/* ADD Ders Notları — etkileşimli grafikler (JSXGraph) */
(function () {
  'use strict';
  var C = {
    mavi: '#1F4E79', yesil: '#2E6B3A', turuncu: '#B35C00', kirmizi: '#9E2A2B',
    gri: '#888888', mor: '#5B3F8C', acikmavi: '#cfe0f0'
  };
  JXG.Options.text.useMathJax = false;
  JXG.Options.text.fontSize = 13;
  JXG.Options.text.cssDefaultStyle = 'font-family: inherit;';

  function board(el, bbox, opts) {
    var div = document.createElement('div');
    div.className = 'jxgbox';
    div.id = 'jxg' + Math.random().toString(36).slice(2);
    el.appendChild(div);
    var o = {
      boundingbox: bbox, axis: true, showCopyright: false, showNavigation: true,
      keepaspectratio: false, pan: { enabled: true, needTwoFingers: true },
      zoom: { wheel: true, needShift: true, pinch: true, min: 0.2, max: 8 },
      defaultAxes: {
        x: { ticks: { drawZero: true, insertTicks: true, minorTicks: 0, label: { fontSize: 11 } } },
        y: { ticks: { insertTicks: true, minorTicks: 0, label: { fontSize: 11 } } }
      }
    };
    for (var k in (opts || {})) o[k] = opts[k];
    return JXG.JSXGraph.initBoard(div.id, o);
  }

  function controls(el) {
    var d = document.createElement('div');
    d.className = 'etk-kontrol';
    el.appendChild(d);
    return d;
  }

  function slider(ctrl, label, min, max, step, val, fn) {
    var w = document.createElement('label');
    w.className = 'etk-surgu';
    var s = document.createElement('span');
    var inp = document.createElement('input');
    inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
    var out = document.createElement('output');
    s.innerHTML = label;
    w.appendChild(s); w.appendChild(inp); w.appendChild(out);
    ctrl.appendChild(w);
    var dec = (String(step).split('.')[1] || '').length;
    function upd() { out.textContent = Number(inp.value).toFixed(dec).replace('.', ',').replace('-', '−'); fn(Number(inp.value)); }
    inp.addEventListener('input', upd);
    upd();
    return {
      input: inp,
      set: function (v) { inp.value = v; upd(); },
      get: function () { return Number(inp.value); }
    };
  }

  function select(ctrl, label, options, fn) {
    var w = document.createElement('label');
    w.className = 'etk-secim';
    w.innerHTML = '<span>' + label + '</span>';
    var sel = document.createElement('select');
    options.forEach(function (o, i) {
      var op = document.createElement('option'); op.value = i; op.textContent = o; sel.appendChild(op);
    });
    sel.addEventListener('change', function () { fn(Number(sel.value)); });
    w.appendChild(sel); ctrl.appendChild(w);
    return sel;
  }

  /* Oynat/Durdur: bir kaydırıcıyı zamanla ilerletir */
  function player(ctrl, sl, speed, loop) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'etk-dugme'; b.textContent = '▶ Oynat';
    ctrl.appendChild(b);
    var run = false, last = null;
    function step(ts) {
      if (!run) return;
      if (last !== null) {
        var v = sl.get() + speed * (ts - last) / 1000;
        var mx = Number(sl.input.max);
        if (v > mx) {
          if (loop) v = Number(sl.input.min);
          else { v = mx; stop(); }
        }
        sl.set(v);
      }
      last = ts;
      requestAnimationFrame(step);
    }
    function stop() { run = false; last = null; b.textContent = '▶ Oynat'; }
    b.addEventListener('click', function () {
      if (run) { stop(); return; }
      if (sl.get() >= Number(sl.input.max) && !loop) sl.set(Number(sl.input.min));
      run = true; b.textContent = '❚❚ Durdur'; requestAnimationFrame(step);
    });
    return { stop: stop };
  }

  function note(ctrl) {
    var p = document.createElement('div'); p.className = 'etk-not'; ctrl.appendChild(p); return p;
  }

  function curve(brd, fn, a, b, attr) {
    return brd.create('functiongraph', [fn, a, b], Object.assign({ strokeWidth: 2, highlight: false, numberPointsHigh: 600, numberPointsLow: 300 }, attr));
  }

  var W = {};


  /* ---------------- ortak sayısal yardımcılar ---------------- */
  /* y' = f(x,y) için RK4; noktalar kutudan taşınca durur */
  function cozumEgrisi(f, x0, y0, xa, xb, ylim) {
    var X = [], Y = [];
    function git(h, son) {
      var x = x0, y = y0, xs = [], ys = [], i, n = Math.ceil(Math.abs((son - x0) / h));
      for (i = 0; i < n; i++) {
        var k1 = f(x, y), k2 = f(x + h / 2, y + h * k1 / 2), k3 = f(x + h / 2, y + h * k2 / 2), k4 = f(x + h, y + h * k3);
        var yn = y + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
        if (!isFinite(yn) || Math.abs(yn) > ylim || Math.abs(yn - y) > ylim / 3) break;
        x += h; y = yn; xs.push(x); ys.push(y);
      }
      return [xs, ys];
    }
    var h = (xb - xa) / 600, g = git(-h, xa), s = git(h, xb);
    X = g[0].reverse().concat([x0], s[0]); Y = g[1].reverse().concat([y0], s[1]);
    return [X, Y];
  }
  function veriEgrisi(brd, fn, attr) {
    var c = brd.create('curve', [[0], [0]], Object.assign({ strokeWidth: 3, strokeColor: C.mavi, highlight: false }, attr));
    c.updateDataArray = function () { var d = fn(); this.dataX = d[0]; this.dataY = d[1]; };
    return c;
  }
  function sabitDogru(brd, a, b, attr) {
    return brd.create('segment', [a, b], Object.assign({ fixed: true, highlight: false, strokeColor: C.gri, strokeWidth: 1.5, withLabel: false, point1: { visible: false }, point2: { visible: false } }, attr));
  }
  function dikYazi(v) { return Number(v).toFixed(2).replace('-', '−').replace('.', ','); }

  /* 1 — Doğrultu alanı */
  W.dogrultu = function (el) {
    var D = [
      { ad: 'y\' = x − y', f: function (x, y) { return x - y; } },
      { ad: 'y\' = sin x − y', f: function (x, y) { return Math.sin(x) - y; } },
      { ad: 'y\' = y(2 − y)/2', f: function (x, y) { return y * (2 - y) / 2; } },
      { ad: 'y\' = x² − y', f: function (x, y) { return x * x - y; } },
      { ad: 'y\' = 2xy/(1 + x²)', f: function (x, y) { return 2 * x * y / (1 + x * x); } }];
    var f = D[0].f;
    var ctrl = controls(el);
    var brd = null, n = null;
    select(ctrl, 'Denklem:', D.map(function (d) { return d.ad; }), function (i) { f = D[i].f; brd.fullUpdate(); yaz(); });
    brd = board(el, [-4, 4, 5, -4]);
    veriEgrisi(brd, function () {
      var X = [], Y = [], x, y;
      for (x = -3.75; x <= 4.8; x += 0.45) for (y = -3.75; y <= 3.8; y += 0.4) {
        var m = f(x, y), r = 1.0, L = 0.16 / Math.sqrt(1 + m * m * r);
        X.push(x - L, x + L, NaN); Y.push(y - m * L, y + m * L, NaN);
      }
      return [X, Y];
    }, { strokeColor: C.gri, strokeWidth: 1.2 });
    var P = brd.create('point', [0, 1], { name: 'P', size: 5, fillColor: C.kirmizi, strokeColor: C.kirmizi });
    veriEgrisi(brd, function () { return cozumEgrisi(f, P.X(), P.Y(), -4, 5, 12); }, {});
    n = note(el);
    function yaz() { n.innerHTML = 'P = (' + dikYazi(P.X()) + '; ' + dikYazi(P.Y()) + ') noktasında eğim: ' + dikYazi(f(P.X(), P.Y())) + '. Mavi eğri, P\'den geçen çözümdür (sayısal, RK4).'; }
    P.on('drag', yaz); yaz(); brd.update();
  };

  /* 1 — Tekliğin bozulması */
  W.teklik = function (el) {
    var a = 1;
    var brd = board(el, [-1.5, 5, 4, -1]);
    curve(brd, function (x) { return x <= a ? 0 : Math.pow(x - a, 3); }, -1.5, 4, { strokeColor: C.mavi, strokeWidth: 3.5 });
    brd.create('point', [0, 0], { name: '(0,0)', size: 4, fixed: true, fillColor: C.kirmizi, strokeColor: C.kirmizi, label: { offset: [-35, -12] } });
    slider(controls(el), 'a =', 0, 3, 0.05, 1, function (v) { a = v; brd.update(); });
    note(el).innerHTML = 'Her a ≥ 0 için eğri (0,0)\'dan geçer ve y\' = 3y<sup>2/3</sup> denklemini sağlar: çözüm x = a\'ya kadar y = 0 üzerinde kalır, sonra ayrılır.';
  };

  /* 2 — Lineer denklem */
  W.lineer = function (el) {
    var c = 2;
    function yp(x) { return (Math.sin(x) - Math.cos(x)) / 2; }
    var brd = board(el, [-1, 4, 11, -3]);
    curve(brd, yp, -1, 11, { strokeColor: C.kirmizi, strokeWidth: 2.5 });
    curve(brd, function (x) { return c * Math.exp(-x); }, -1, 11, { strokeColor: C.turuncu, dash: 2 });
    curve(brd, function (x) { return yp(x) + c * Math.exp(-x); }, -1, 11, { strokeColor: C.mavi, strokeWidth: 3 });
    slider(controls(el), 'c =', -3, 4, 0.1, 2, function (v) { c = v; brd.update(); });
    note(el).innerHTML = '<span style="color:' + C.mavi + '">━ y</span> = <span style="color:' + C.kirmizi + '">━ özel çözüm</span> + <span style="color:' + C.turuncu + '">┅ c e<sup>−x</sup></span>. x büyüdükçe c\'nin etkisi kaybolur.';
  };

  /* 3 — Dik yörüngeler */
  W.dikyorunge = function (el) {
    var A = [
      { ad: 'y = cx²  ve  x² + 2y² = k', cift: true, m: function (x, y) { return [x, 2 * y]; } },
      { ad: 'x² + y² = 2cy  ve  x² + y² = kx', m: function (x, y) { return [x * x - y * y, 2 * x * y]; } },
      { ad: 'xy = c  ve  y² − x² = k', m: function (x, y) { return [x, -y]; } },
      { ad: 'x² + y² = c²  ve  y = kx', m: function (x, y) { return [y, -x]; } }];
    var s = A[0].m, cift = true, brd;
    select(controls(el), 'Aile:', A.map(function (d) { return d.ad; }), function (i) { s = A[i].m; cift = !!A[i].cift; brd.update(); });
    brd = board(el, [-4, 3, 4, -3], { keepaspectratio: true });
    var P = brd.create('point', [1, 1], { name: 'P', size: 5, fillColor: C.kirmizi, strokeColor: C.kirmizi });
    function iz(d) {               /* yön alanı boyunca iz sür (yay uzunluğuyla) */
      function tek(yon) {
        var x = P.X(), y = P.Y(), X = [], Y = [], h = 0.02 * yon;
        for (var i = 0; i < 1500; i++) {
          var v = d(x, y), L = Math.hypot(v[0], v[1]); if (L < 1e-5) break;
          var w = d(x + h / 2 * v[0] / L, y + h / 2 * v[1] / L), M = Math.hypot(w[0], w[1]); if (M < 1e-5) break;
          x += h * w[0] / M; y += h * w[1] / M;
          if (Math.abs(x) > 9 || Math.abs(y) > 9) break;
          X.push(x); Y.push(y);
        }
        return [X, Y];
      }
      var a = tek(-1), b = tek(1);
      return [a[0].reverse().concat([P.X()], b[0]), a[1].reverse().concat([P.Y()], b[1])];
    }
    veriEgrisi(brd, function () { var d = iz(s); return cift ? [d[0].concat([NaN], d[0].map(function (v) { return -v; })), d[1].concat([NaN], d[1])] : d; }, { strokeColor: C.mavi });
    veriEgrisi(brd, function () { return iz(function (x, y) { var v = s(x, y); return [-v[1], v[0]]; }); }, { strokeColor: C.turuncu });
    note(el).innerHTML = 'P\'yi sürükleyin: <span style="color:' + C.mavi + '">ailenin eğrisi</span> ile <span style="color:' + C.turuncu + '">dik yörünge</span> P\'de her zaman dik kesişir.';
    brd.update();
  };

  /* 3 — Logaritmik spiral */
  W.spiral = function (el) {
    var al = 45, brd, i;
    brd = board(el, [-4, 3, 4, -3], { keepaspectratio: true });
    for (i = 0; i < 8; i++) sabitDogru(brd, [0, 0], [9 * Math.cos(i * Math.PI / 4), 9 * Math.sin(i * Math.PI / 4)], { strokeWidth: 1 });
    veriEgrisi(brd, function () {
      var X = [], Y = [], k = 1 / Math.tan(al * Math.PI / 180);
      for (var t = -8 * Math.PI; t <= 8 * Math.PI; t += 0.03) { var r = Math.exp(k * t); if (r < 0.003 || r > 9) continue; X.push(r * Math.cos(t)); Y.push(r * Math.sin(t)); }
      return [X, Y];
    }, {});
    slider(controls(el), 'α (derece) =', 20, 89, 1, 45, function (v) { al = v; brd.update(); });
    note(el).innerHTML = 'r = e<sup>θ/tan α</sup> spirali bütün ışınları aynı α açısıyla keser. α → 90° iken spiral çembere yaklaşır.';
  };

  /* 4 — Clairaut */
  W.clairaut = function (el) {
    var c = 1;
    var brd = board(el, [-3, 5, 7, -5]);
    veriEgrisi(brd, function () { var X = [], Y = []; for (var y = -6; y <= 6; y += 0.05) { X.push(y * y / 4); Y.push(y); } return [X, Y]; }, { strokeColor: C.kirmizi });
    [-3, -1.5, -0.8, -0.5, 0.5, 0.8, 1.5, 3].forEach(function (k) { sabitDogru(brd, [-12, -12 * k + 1 / k], [16, 16 * k + 1 / k], { strokeWidth: 0.8 }); });
    curve(brd, function (x) { return c * x + 1 / c; }, -12, 16, { strokeColor: C.mavi, strokeWidth: 3 });
    brd.create('point', [function () { return 1 / (c * c); }, function () { return 2 / c; }], { name: '', size: 5, fillColor: C.kirmizi, strokeColor: C.kirmizi });
    var n, isaret = 1, ctrl = controls(el);
    function yaz() { brd.update(); if (n) n.innerHTML = 'Doğru: y = ' + dikYazi(c) + ' x + (' + dikYazi(1 / c) + '). Parabole (' + dikYazi(1 / (c * c)) + '; ' + dikYazi(2 / c) + ') noktasında teğettir.'; }
    var sl = slider(ctrl, '|c| =', 0.4, 3, 0.05, 1, function (v) { c = isaret * v; yaz(); });
    select(ctrl, 'İşaret:', ['c > 0', 'c < 0'], function (i) { isaret = i ? -1 : 1; sl.set(sl.get()); });
    n = note(el); yaz();
  };

  /* 5 — Sönüm */
  W.sonum = function (el) {
    var b = 0.4, n, pl;
    function y(x) {
      var d = b * b / 4 - 1;
      if (Math.abs(d) < 1e-9) return (1 + x * b / 2) * Math.exp(-b * x / 2);
      if (d < 0) { var w = Math.sqrt(-d); return Math.exp(-b * x / 2) * (Math.cos(w * x) + b / (2 * w) * Math.sin(w * x)); }
      var s = Math.sqrt(d), r1 = -b / 2 + s, r2 = -b / 2 - s; return (r2 * Math.exp(r1 * x) - r1 * Math.exp(r2 * x)) / (r2 - r1);
    }
    var kap = document.createElement('div'); kap.className = 'etk-iki'; el.appendChild(kap);
    var k1 = document.createElement('div'), k2 = document.createElement('div'); kap.appendChild(k1); kap.appendChild(k2);
    var brd = board(k1, [-1, 1.4, 21, -1.2]);
    pl = board(k2, [-4.2, 1.6, 1, -1.6]);
    curve(brd, function (x) { return b < 2 ? Math.exp(-b * x / 2) / Math.sqrt(1 - b * b / 4) : NaN; }, 0, 21, { strokeColor: C.gri, dash: 2, strokeWidth: 1 });
    curve(brd, function (x) { return b < 2 ? -Math.exp(-b * x / 2) / Math.sqrt(1 - b * b / 4) : NaN; }, 0, 21, { strokeColor: C.gri, dash: 2, strokeWidth: 1 });
    curve(brd, y, 0, 21, { strokeColor: C.mavi, strokeWidth: 3 });
    [1, -1].forEach(function (s) {
      pl.create('point', [function () { var d = b * b / 4 - 1; return -b / 2 + (d > 0 ? s * Math.sqrt(d) : 0); }, function () { var d = b * b / 4 - 1; return d < 0 ? s * Math.sqrt(-d) : 0; }], { name: '', size: 5, fillColor: C.kirmizi, strokeColor: C.kirmizi });
    });
    slider(controls(el), 'b =', 0, 4, 0.05, 0.4, function (v) { b = v; brd.update(); pl.update(); yaz(); });
    n = note(el);
    function yaz() { if (n) n.innerHTML = 'Solda çözüm, sağda r² + br + 1 = 0\'ın kökleri (karmaşık düzlem). ' + (b === 0 ? 'b = 0: sönüm yok, sürekli salınım.' : b < 2 ? 'b < 2: kökler karmaşık, salınarak söner.' : b === 2 ? 'b = 2: çift kök.' : 'b > 2: iki farklı negatif kök, salınım yok.'); }
    yaz();
  };

  /* 6 — Rezonans */
  W.rezonans = function (el) {
    var w = 0.8, n;
    function y(x) { var d = 1 - w * w; return Math.abs(d) < 1e-6 ? x * Math.sin(x) : 2 * (Math.cos(w * x) - Math.cos(x)) / d; }
    var brd = board(el, [-2, 42, 62, -42]);
    curve(brd, function (x) { return x; }, 0, 42, { strokeColor: C.gri, dash: 2, strokeWidth: 1 });
    curve(brd, function (x) { return -x; }, 0, 42, { strokeColor: C.gri, dash: 2, strokeWidth: 1 });
    curve(brd, y, 0, 62, { strokeColor: C.mavi, strokeWidth: 2, numberPointsHigh: 1200, numberPointsLow: 800 });
    slider(controls(el), 'ω =', 0.5, 1.5, 0.01, 0.8, function (v) { w = v; brd.update(); yaz(); });
    n = note(el);
    function yaz() { if (n) n.innerHTML = 'y\'\' + y = 2cos ωx, y(0) = y\'(0) = 0. ' + (Math.abs(w - 1) < 1e-6 ? 'ω = 1: rezonans, y = x sin x sınırsız büyür.' : 'ω ≠ 1: çözüm sınırlıdır; ω, 1\'e yaklaştıkça vurular uzar ve yükselir (|y| ≤ ' + (4 / Math.abs(1 - w * w)).toFixed(1).replace('.', ',') + ').'); }
    yaz();
  };

  /* 7 — Airy: kısmi toplamlar */
  W.airy = function (el) {
    var N = 4, hangi = 0;
    function S(x, M) { var t = hangi ? x : 1, s = t; for (var k = 1; k <= M; k++) { var m = 3 * k + hangi; t *= x * x * x / (m * (m - 1)); s += t; } return s; }
    var ctrl = controls(el), brd;
    select(ctrl, 'Çözüm:', ['a₀ = 1, a₁ = 0', 'a₀ = 0, a₁ = 1'], function (i) { hangi = i; brd.update(); });
    brd = board(el, [-10, 4, 3, -3]);
    curve(brd, function (x) { return S(x, 60); }, -10, 3, { strokeColor: C.gri, strokeWidth: 4 });
    curve(brd, function (x) { return S(x, N); }, -10, 3, { strokeColor: C.mavi, strokeWidth: 2 });
    slider(ctrl, 'N =', 0, 25, 1, 4, function (v) { N = v; if (brd) brd.update(); });
    note(el).innerHTML = 'Gri: tam çözüm, mavi: ilk N + 1 terimin toplamı. N arttıkça uyum orijinden uzağa yayılır.';
  };

  /* 7 — Legendre ve Bessel */
  W.legendre = function (el) {
    var n = 3;
    function P(k, x) { var a = 1, b = x, i, c; if (k === 0) return 1; for (i = 2; i <= k; i++) { c = ((2 * i - 1) * x * b - (i - 1) * a) / i; a = b; b = c; } return b; }
    var brd = board(el, [-1.15, 1.25, 1.15, -1.25]);
    curve(brd, function (x) { return P(n, x); }, -1, 1, { strokeColor: C.mavi, strokeWidth: 3 });
    slider(controls(el), 'n =', 0, 10, 1, 3, function (v) { n = v; brd.update(); });
    note(el).innerHTML = 'P<sub>n</sub>(1) = 1; n çift ise çift, n tek ise tek fonksiyondur ve (−1, 1)\'de tam n sıfırı vardır.';
  };
  W.bessel = function (el) {
    var n = 0;
    function J(k, x) { var s = 0, M = 60; for (var i = 0; i < M; i++) { var t = Math.PI * (i + 0.5) / M; s += Math.cos(k * t - x * Math.sin(t)); } return s / M; }
    var brd = board(el, [-1, 1.2, 26, -0.7]);
    curve(brd, function (x) { return Math.sqrt(2 / (Math.PI * x)); }, 0.4, 26, { strokeColor: C.gri, dash: 2, strokeWidth: 1 });
    curve(brd, function (x) { return -Math.sqrt(2 / (Math.PI * x)); }, 0.4, 26, { strokeColor: C.gri, dash: 2, strokeWidth: 1 });
    curve(brd, function (x) { return J(n, x); }, 0, 26, { strokeColor: C.mavi, strokeWidth: 3 });
    slider(controls(el), 'ν =', 0, 8, 1, 0, function (v) { n = v; brd.update(); });
    note(el).innerHTML = 'J<sub>ν</sub>(x). Kesikli çizgiler ±√(2/(πx)): büyük x\'te genlik bu hızla söner. ν büyüdükçe ilk tepe sağa kayar.';
  };

  /* 8 — Faz portresi */
  W.fazportresi = function (el) {
    var O = [[1, 2, 3, 2], [-1, -2, 2, -1], [-2, 1, 1, -2], [0, -2, 1, 0], [1, -1, 1, 3], [1, 0, 0, 2]];
    var A = O[1].slice(), n, brd, sl = [];
    var ctrl = controls(el);
    select(ctrl, 'Hazır örnek:', ['Seçiniz…', 'Eyer', 'Kararlı odak', 'Kararlı düğüm', 'Merkez', 'Çift özdeğer (eksik)', 'Kararsız düğüm'], function (i) { if (i) O[i - 1].forEach(function (v, j) { sl[j].set(v); }); });
    brd = board(el, [-4, 3, 4, -3], { keepaspectratio: true });
    function iz(x0, y0) {
      var yon, sonuc = [[], []];
      for (yon = -1; yon <= 1; yon += 2) {
        var x = x0, y = y0, X = [], Y = [], i;
        for (i = 0; i < 700; i++) {
          var u = A[0] * x + A[1] * y, v = A[2] * x + A[3] * y, L = Math.hypot(u, v);
          if (L < 1e-4) break;
          var h = yon * 0.03 / Math.max(L, 0.2);
          var xm = x + h / 2 * u, ym = y + h / 2 * v;
          x += h * (A[0] * xm + A[1] * ym); y += h * (A[2] * xm + A[3] * ym);
          if (Math.abs(x) > 8 || Math.abs(y) > 8) break;
          X.push(x); Y.push(y);
        }
        if (yon < 0) sonuc = [X.reverse().concat([x0]), Y.reverse().concat([y0])];
        else sonuc = [sonuc[0].concat(X), sonuc[1].concat(Y)];
      }
      return sonuc;
    }
    veriEgrisi(brd, function () {
      var X = [], Y = [];
      for (var k = 0; k < 12; k++) [1.1, 2.6].forEach(function (r) { var d = iz(r * Math.cos(k * Math.PI / 6 + 0.1), r * Math.sin(k * Math.PI / 6 + 0.1)); X = X.concat(d[0], [NaN]); Y = Y.concat(d[1], [NaN]); });
      return [X, Y];
    }, { strokeColor: '#9bb4cc', strokeWidth: 1.2 });
    veriEgrisi(brd, function () {  /* yön okları */
      var X = [], Y = [];
      for (var i = -3.5; i <= 3.6; i += 1) for (var j = -2.5; j <= 2.6; j += 1) {
        var u = A[0] * i + A[1] * j, v = A[2] * i + A[3] * j, L = Math.hypot(u, v); if (L < 1e-6) continue;
        u *= 0.16 / L; v *= 0.16 / L;
        X.push(i - u - v * 0.6, i + u, i - u + v * 0.6, NaN); Y.push(j - v + u * 0.6, j + v, j - v - u * 0.6, NaN);
      }
      return [X, Y];
    }, { strokeColor: C.gri, strokeWidth: 1.3 });
    var P = brd.create('point', [2, 1], { name: 'P', size: 5, fillColor: C.kirmizi, strokeColor: C.kirmizi });
    veriEgrisi(brd, function () { return iz(P.X(), P.Y()); }, {});
    var c2 = controls(el);
    ['a', 'b', 'c', 'd'].forEach(function (h, j) { sl.push(slider(c2, h + ' =', -4, 4, 0.1, A[j], function (v) { A[j] = v; brd.update(); yaz(); })); });
    n = note(el);
    function yaz() {
      if (!n) return;
      var T = A[0] + A[3], D = A[0] * A[3] - A[1] * A[2], d = T * T - 4 * D, s, tur, e = 1e-9;
      if (Math.abs(d) < e) d = 0; if (Math.abs(T) < e) T = 0;
      if (d >= 0) s = 'λ = ' + dikYazi((T + Math.sqrt(d)) / 2) + ' ve ' + dikYazi((T - Math.sqrt(d)) / 2); else s = 'λ = ' + dikYazi(T / 2) + ' ± ' + dikYazi(Math.sqrt(-d) / 2) + 'i';
      if (Math.abs(D) < e) tur = 'det A = 0: orijin tek denge noktası değildir';
      else if (D < 0) tur = 'eyer, kararsız';
      else if (d >= 0) tur = 'düğüm, ' + (T < 0 ? 'asimptotik kararlı' : 'kararsız');
      else tur = T === 0 ? 'merkez, kararlı' : 'odak, ' + (T < 0 ? 'asimptotik kararlı' : 'kararsız');
      n.innerHTML = 'x\' = ax + by, y\' = cx + dy &nbsp;·&nbsp; ' + s + ' &nbsp;·&nbsp; <strong>' + tur + '</strong>. P\'yi sürükleyin.';
    }
    yaz();
  };

  /* 9 — Açılıp kapanan kuvvet */
  W.adim = function (el) {
    var a = 3.14, g = 3.14;
    function k(x, s) { return x < s ? 0 : 1 - Math.cos(x - s); }
    var brd = board(el, [-0.5, 2.6, 20, -2.4]);
    veriEgrisi(brd, function () { var b = a + g; return [[0, a, NaN, a, b, NaN, b, 20], [0, 0, NaN, 1, 1, NaN, 0, 0]]; }, { strokeColor: C.turuncu, strokeWidth: 3 });
    curve(brd, function (x) { return k(x, a) - k(x, a + g); }, 0, 20, { strokeColor: C.mavi, strokeWidth: 3 });
    var ctrl = controls(el), n;
    slider(ctrl, 'açılma a =', 0, 6, 0.02, 3.14, function (v) { a = v; brd.update(); });
    slider(ctrl, 'süre b − a =', 0.2, 12.6, 0.02, 3.14, function (v) { g = v; brd.update(); yaz(); });
    n = note(el);
    function yaz() { if (n) n.innerHTML = 'Kuvvet kesildikten sonraki genlik 2|sin((b − a)/2)| = ' + dikYazi(2 * Math.abs(Math.sin(g / 2))) + '. Süre 2π ≈ 6,28 olursa hareket tam o anda durur.'; }
    yaz();
  };

  /* 10 — Özdeğer avı */
  W.ozdeger = function (el) {
    var l = 2, n;
    function y(x) { if (Math.abs(l) < 1e-9) return x; if (l > 0) { var m = Math.sqrt(l); return Math.sin(m * x) / m; } var q = Math.sqrt(-l); return Math.sinh(q * x) / q; }
    var brd = board(el, [-0.3, 2.2, 3.7, -1.6]);
    curve(brd, y, 0, Math.PI, { strokeColor: C.mavi, strokeWidth: 3 });
    sabitDogru(brd, [Math.PI, -4], [Math.PI, 8], { dash: 2 });
    brd.create('point', [Math.PI, 0], { name: 'π', size: 4, fixed: true, fillColor: '#000', strokeColor: '#000' });
    brd.create('point', [Math.PI, function () { return y(Math.PI); }], { name: '', size: 5, fillColor: C.kirmizi, strokeColor: C.kirmizi });
    slider(controls(el), 'λ =', -1, 17, 0.05, 2, function (v) { l = v; brd.update(); yaz(); });
    n = note(el);
    function yaz() { if (n) { var r = Math.round(Math.sqrt(Math.max(l, 0))); var oz = r > 0 && Math.abs(l - r * r) < 1e-6; n.innerHTML = 'y\'\' + λy = 0, y(0) = 0, y\'(0) = 1 çözümü. y(π) = ' + dikYazi(y(Math.PI)) + (oz ? ' → <strong>λ = ' + r * r + ' özdeğerdir</strong>, özfonksiyon sin ' + (r > 1 ? r : '') + 'x.' : '. Kırmızı nokta eksene değdiğinde λ özdeğerdir; deneyin: 1, 4, 9, 16.'); } }
    yaz();
  };

  /* 10 — Fourier kısmi toplamları */
  W.fourier = function (el) {
    var PI = Math.PI, F = [
      { ad: 'Kare dalga', f: function (x) { return x > 0 ? 1 : -1; }, a0: 0, a: function () { return 0; }, b: function (n) { return n % 2 ? 4 / (n * PI) : 0; } },
      { ad: 'f(x) = x', f: function (x) { return x; }, a0: 0, a: function () { return 0; }, b: function (n) { return 2 * (n % 2 ? 1 : -1) / n; } },
      { ad: 'f(x) = |x|', f: Math.abs, a0: PI, a: function (n) { return n % 2 ? -4 / (PI * n * n) : 0; }, b: function () { return 0; } },
      { ad: 'f(x) = x²', f: function (x) { return x * x; }, a0: 2 * PI * PI / 3, a: function (n) { return 4 * (n % 2 ? -1 : 1) / (n * n); }, b: function () { return 0; } }];
    var g = F[0], N = 5, brd, kutu = [[-7, 1.6, 7, -1.6], [-7, 4, 7, -4], [-7, 4, 7, -0.6], [-7, 11, 7, -1.5]];
    function per(x) { var y = x - 2 * PI * Math.floor((x + PI) / (2 * PI)); return g.f(y); }
    function S(x) { var s = g.a0 / 2; for (var n = 1; n <= N; n++) s += g.a(n) * Math.cos(n * x) + g.b(n) * Math.sin(n * x); return s; }
    var ctrl = controls(el);
    select(ctrl, 'Fonksiyon:', F.map(function (q) { return q.ad; }), function (i) { g = F[i]; brd.setBoundingBox(kutu[i], false); brd.fullUpdate(); });
    brd = board(el, kutu[0]);
    veriEgrisi(brd, function () { var X = [], Y = [], o = null; for (var x = -7; x <= 7; x += 0.01) { var y = per(x); if (o !== null && Math.abs(y - o) > 0.5) { X.push(NaN); Y.push(NaN); } X.push(x); Y.push(y); o = y; } return [X, Y]; }, { strokeColor: C.gri, strokeWidth: 3 });
    curve(brd, S, -7, 7, { strokeColor: C.mavi, strokeWidth: 2, numberPointsHigh: 1400, numberPointsLow: 900 });
    slider(ctrl, 'N =', 0, 60, 1, 5, function (v) { N = v; if (brd) brd.update(); });
    note(el).innerHTML = 'Mavi: S<sub>N</sub>. Sıçrama olan fonksiyonlarda taşma N ile yok olmaz (Gibbs olayı); sürekli fonksiyonlarda yakınsama her yerde hızlıdır.';
  };

  function init(root) {
    (root || document).querySelectorAll('.etkilesim[data-widget]').forEach(function (box) {
      if (box.dataset.hazir) return;
      var fn = W[box.dataset.widget];
      if (!fn) return;
      box.dataset.hazir = '1';
      try { fn(box.querySelector('.etk-alan')); } catch (e) { console.error(e); }
    });
  }
  window.ADNEtkilesim = { init: init, W: W };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
})();
