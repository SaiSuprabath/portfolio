/* The loop: one line, shaped like infinity, that you travel along. */
(function () {
  "use strict";
  var body = document.body, cv = document.getElementById("line"), g = cv.getContext("2d");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var INK = "#2b1a4f", SUN = "#ffcf3f";
  // two loops share one line: work, then life. Each has its own pair of colours
  var LOOPS = [["#1f8a70", "#ffcf3f", "#f04e2b"], ["#6a3fb5", "#f3a6c8", "#1673c4"]], world = 0, flat = 1, flip = null;

  /* ---- shape: equal steps along a lemniscate ---- */
  var N = 1600, X = [], Y = [], A = [], LEN = 0;
  (function () {
    var M = 24000, px, py, raw = [[0, 0, 0]], i, t, s, d;
    for (i = 0; i <= M; i++) {
      t = Math.PI / 2 + i / M * Math.PI * 2; s = Math.sin(t); d = 1 + s * s;
      var x = Math.cos(t) / d, y = s * Math.cos(t) / d;
      if (i) LEN += Math.hypot(x - px, y - py);
      raw[i] = [x, y, LEN]; px = x; py = y;
    }
    // exact positions, so nothing trembles when the camera is close
    var j = 0;
    for (i = 0; i < N; i++) {
      var want = i / N * LEN; while (raw[j + 1][2] < want) j++;
      t = Math.PI / 2 + (j + (want - raw[j][2]) / (raw[j + 1][2] - raw[j][2])) / M * Math.PI * 2; s = Math.sin(t); var c = Math.cos(t); d = 1 + s * s;
      X[i] = c / d; Y[i] = s * c / d;
      A[i] = Math.atan2((c * c - s * s) / d - 2 * s * s * c * c / (d * d), -s / d - 2 * s * c * c / (d * d));
      if (i) A[i] -= Math.round((A[i] - A[i - 1]) / (2 * Math.PI)) * 2 * Math.PI;
    }
  })();
  function wrap(v) { return ((v % 1) + 1) % 1; }
  function at(arr, s) { var f = wrap(s) * N, i = Math.floor(f) % N, k = (i + 1) % N, u = f - Math.floor(f); return arr[i] + (arr[k] - arr[i]) * u; }

  /* ---- stops ---- */
  var stops = [].map.call(document.querySelectorAll(".stop"), function (el, i) {
    var s = +el.dataset.s, w = +el.dataset.w || 0; if (s > .5) el.classList.add("ai"); if (w) el.classList.add("life");
    return { el: el, id: el.id, name: el.dataset.name, s: s, w: w, seen: false, color: LOOPS[w][s < .5 ? 0 : s > .5 ? 2 : 1] };
  });
  function mine() { return stops.filter(function (p) { return p.w === world; }); }
  var byId = {}; stops.forEach(function (p) { byId[p.id] = p; });
  try { JSON.parse(sessionStorage.getItem("seen") || "[]").forEach(function (id) { if (byId[id]) byId[id].seen = true; }); } catch (e) {}
  var QUICK = ["label", "turn", "agents", "less", "hello"], route = null;

  var labels = $("labels"), dots = $("dots");
  stops.forEach(function (p) {
    var b = p.label = document.createElement("button"); b.type = "button"; b.textContent = p.name; labels.appendChild(b);
    if (p.id === "turn") b.className = "hub";
    b.onclick = function () { route = null; p.id === "turn" && world ? turnOver(0) : go(p); };
    b.onmouseenter = b.onfocus = function () { hover = p; wake(); }; b.onmouseleave = b.onblur = function () { hover = null; wake(); };
    var d = p.dot = document.createElement("button"); d.type = "button"; d.title = p.name; d.setAttribute("aria-label", p.name); d.className = (p.s > .5 ? "ai" : "") + (p.w ? " life" : ""); dots.appendChild(d);
    d.onclick = function () { route = null; go(p); };
    var l = p.el.querySelector(".link"), to = l && byId[l.dataset.to];
    if (to) { p.to = to; var k = document.createElement("button"); k.type = "button"; k.textContent = "Go to " + to.name.replace(/^The /, "the "); l.append(" ", k); k.onclick = function () { route = null; go(to); }; }
  });
  var lobes = [["Operations", "2022 to 2025", -.56, 0], ["Products and AI", "2025 to now", .56, 0], ["Teach and learn", "Classes, code, books", -.56, 1], ["Play", "Sport, films and photos", .56, 1]].map(function (o) {
    var e = document.createElement("span"); e.innerHTML = "<b>" + o[0] + "</b>" + o[1]; e.style.setProperty("--c", LOOPS[o[3]][o[2] < 0 ? 0 : 2]); labels.appendChild(e); return { e: e, x: o[2], w: o[3] };
  });

  /* ---- camera ---- */
  var W, H, dpr, z0, z1, R0, ax0, ay0, lineY, tall;
  var cam = { k: 0, s: 0 }, tween = null, here = null, hover = null, intro = calm ? 1 : 0, introFrom = 0;
  function size() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
    tall = W < 760; R0 = tall ? Math.PI / 2 : 0; var top = body.classList.contains("plain") ? 200 : $("home").querySelector(".hero").getBoundingClientRect().bottom + (tall ? 0 : 12);
    var room = H - top - (tall ? 148 : 120);
    z0 = tall ? Math.min((room - 50) / 2, (W - 200) / .72) : Math.min((W - 300) / 2, (room - 84) / .72);
    ax0 = W / 2; ay0 = top + room / 2 + (tall ? 4 : 12); z1 = tall ? 4600 : Math.max(9000, W * 11); document.documentElement.style.setProperty("--lz", Math.max(.6, Math.min(1, z0 / (tall ? 190 : 400)))); lineY = tall ? 84 : Math.max(108, H * .19);
    document.documentElement.style.setProperty("--y", lineY + "px"); wake();
  }
  var S = { x: new Float64Array(N), y: new Float64Array(N) }, C = {};
  function project() {
    var k = cam.k, z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * k), w = (1 / z - 1 / z1) / (1 / z0 - 1 / z1);
    var th = -at(A, cam.s) - R0; th -= Math.round(th / (2 * Math.PI)) * 2 * Math.PI; var e = k * k * (3 - 2 * k), r = R0 + th * e;
    C.fx = at(X, cam.s) * (1 - w); C.fy = at(Y, cam.s) * (1 - w); C.ax = ax0 + (W / 2 - ax0) * k; C.ay = ay0 + (lineY - ay0) * k; C.z = z; C.c = Math.cos(r); C.n = Math.sin(r); C.r = r; var o = 1 - k, l;
    for (var i = 0; i < N; i++) { var dx = (X[i] - C.fx) * z, dy = (Y[i] * flat - C.fy) * z; l = X[i] < 0 ? 0 : 1; S.x[i] = C.ax + dx * C.c - dy * C.n + DX[i] + LX[l] * WT[i] * o; S.y[i] = C.ay + dx * C.n + dy * C.c + DY[i] + LY[l] * WT[i] * o; }
  }
  function pt(x, y) { var dx = (x - C.fx) * C.z, dy = (y * flat - C.fy) * C.z; return [C.ax + dx * C.c - dy * C.n, C.ay + dx * C.n + dy * C.c]; }

  // the exact point at s, between samples
  function on(s) { var f = wrap(s) * N, i = Math.floor(f) % N, k = (i + 1) % N, u = f - Math.floor(f); return [S.x[i] + (S.x[k] - S.x[i]) * u, S.y[i] + (S.y[k] - S.y[i]) * u]; }

  /* ---- the line behaves like a string: it can be pulled anywhere, and runs at the same speed on every screen ---- */
  var DX = new Float64Array(N), DY = new Float64Array(N), VX = new Float64Array(N), VY = new Float64Array(N), grab = null, energy = 0;
  // the whole side leans with the pull, so the white inside and its name move too
  var LX = [0, 0], LY = [0, 0], UX = [0, 0], UY = [0, 0], WT = X.map(function (x) { var w = Math.min(1, Math.abs(x) / .4); return w * w * (3 - 2 * w); });
  function physics(dt) {
    var h = LEN * C.z / N, c = Math.min(.85, h * .75 * 14 / dt), n = Math.max(1, Math.ceil(c * dt / (h * .75))), t = dt / n, k = c * c / (h * h) * t, f = Math.exp(-t * .0032), i, q, a, b;
    for (q = 0; q < n; q++) {
      for (i = 0; i < N; i++) { a = i ? i - 1 : N - 1; b = i === N - 1 ? 0 : i + 1; VX[i] = (VX[i] + k * (DX[a] + DX[b] - 2 * DX[i]) - 9e-6 * DX[i] * t) * f; VY[i] = (VY[i] + k * (DY[a] + DY[b] - 2 * DY[i]) - 9e-6 * DY[i] * t) * f; }
      for (i = 0; i < N; i++) { DX[i] += VX[i] * t; DY[i] += VY[i] * t; }
      if (grab) bump(grab.i, function (i, w) { if (w < .02) return; DX[i] += ((grab.x - LX[X[i] < 0 ? 0 : 1] * WT[i]) * w - DX[i]) * w; DY[i] += ((grab.y - LY[X[i] < 0 ? 0 : 1] * WT[i]) * w - DY[i]) * w; VX[i] *= 1 - w; VY[i] *= 1 - w; });
    }
    for (q = 0; q < 2; q++) { a = grab && (X[grab.i] < 0 ? 0 : 1) === q ? .42 : 0; for (i = 0; i < 4; i++) { t = dt / 4; UX[q] += ((a ? grab.x * a : 0) - LX[q]) * 9e-5 * t - UX[q] * .009 * t; UY[q] += ((a ? grab.y * a : 0) - LY[q]) * 9e-5 * t - UY[q] * .009 * t; LX[q] += UX[q] * t; LY[q] += UY[q] * t; } }
    energy = 0; for (i = 0; i < 2; i++) energy += 60 * (Math.abs(LX[i]) + Math.abs(LY[i])) + 4000 * (Math.abs(UX[i]) + Math.abs(UY[i])); for (i = 0; i < N; i += 4) energy += Math.abs(DX[i]) + Math.abs(DY[i]) + 16 * (Math.abs(VX[i]) + Math.abs(VY[i]));
  }
  function bump(i0, fn) { var h = LEN * C.z / N, r = Math.min(N / 3, Math.ceil(300 / h)); for (var j = -r; j <= r; j++) { var x = j * h / 110; fn((i0 + j + N) % N, Math.exp(-x * x)); } }
  function still() { DX.fill(0); DY.fill(0); VX.fill(0); VY.fill(0); [LX, LY, UX, UY].forEach(function (a) { a[0] = a[1] = 0; }); }
  function nearest(x, y) { var b = 1e9, k = 0; for (var i = 0; i < N; i++) { var d = (S.x[i] - x) * (S.x[i] - x) + (S.y[i] - y) * (S.y[i] - y); if (d < b) { b = d; k = i; } } return { i: k, d: Math.sqrt(b) }; }
  function ball(x, y) { if (cam.k > .1) return null; var best = null, d = 26; mine().forEach(function (p) { var q = on(p.s), e = Math.hypot(q[0] - x, q[1] - y); if (e < d) { d = e; best = p; } }); return best; }

  var last = null;
  addEventListener("pointermove", function (e) {
    if (body.classList.contains("plain")) return;
    if (grab) {
      var x = e.clientX - grab.px, y = e.clientY - grab.py, l = Math.hypot(x, y); if (l > 5) grab.moved = true;
      var s = l > 170 ? (170 + 110 * (1 - Math.exp(-(l - 170) / 110))) / l : 1; grab.x = x * s; grab.y = y * s; wake(); return;
    }
    if (last && !calm && e.pointerType === "mouse" && !tween) {
      var m = nearest(e.clientX, e.clientY), p = ball(e.clientX, e.clientY), dt = Math.max(8, e.timeStamp - last[2]);
      if (m.d < 22 && !p) { var vx = (e.clientX - last[0]) / dt, vy = (e.clientY - last[1]) / dt, v = Math.hypot(vx, vy), lim = v > 1 ? 1 / v : 1; bump(m.i, function (i, w) { w = w * w * w * .11; VX[i] += vx * lim * w; VY[i] += vy * lim * w; }); wake(); }
      if (e.target === cv) { cv.style.cursor = p ? "pointer" : m.d < 34 ? "grab" : ""; if (p !== hover) { hover = p; wake(); } }
    }
    last = [e.clientX, e.clientY, e.timeStamp];
  });
  cv.addEventListener("pointerdown", function (e) {
    var p = ball(e.clientX, e.clientY), m = p ? { i: Math.round(p.s * N) % N, d: 0 } : nearest(e.clientX, e.clientY); if (m.d > 40 || tween || flip) return;
    grab = { i: m.i, px: e.clientX, py: e.clientY, x: 0, y: 0, stop: p, moved: false }; cv.style.cursor = "grabbing"; try { cv.setPointerCapture(e.pointerId); } catch (x) {} wake();
  });
  addEventListener("pointerup", function () { if (!grab) return; var g0 = grab; grab = null; cv.style.cursor = ""; if (calm) still(); wake(); if (g0.stop && !g0.moved) { route = null; go(g0.stop); } });
  addEventListener("pointercancel", function () { grab = null; wake(); });

  /* ---- drawing ---- */
  function stroke(width, style, from, to) {
    g.lineWidth = width; g.strokeStyle = style; g.beginPath(); var pen = false, m = 260;
    for (var q = from; q <= to; q++) { var i = (q + N) % N, x = S.x[i], y = S.y[i]; if (x < -m || y < -m || x > W + m || y > H + m) { pen = false; continue; } if (!pen) { g.moveTo(x, y); pen = true; } else { var j = (i - 1 + N) % N; g.quadraticCurveTo(S.x[j], S.y[j], (S.x[j] + x) / 2, (S.y[j] + y) / 2); } }
    g.stroke();
  }
  function ring(x, y, r, fill, edge) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = edge; g.stroke(); }
  function draw(now) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = "round";
    var a = pt(-.3, 0), b = pt(.3, 0), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]);
    LOOPS[world].forEach(function (c, i) { gr.addColorStop(i / 2, c); });
    // inside of the loops: white, so the line is where two worlds meet
    g.globalAlpha = Math.min(1, intro * 1.4) ; g.fillStyle = "#fff"; g.beginPath(); for (var v = 0; v < N; v += cam.k > .3 ? 1 : 3) v ? g.lineTo(S.x[v], S.y[v]) : g.moveTo(S.x[v], S.y[v]); g.closePath(); if (intro > .98 || cam.k) g.fill(); g.globalAlpha = 1;
    var home = 1 - Math.min(1, cam.k * 3), end = Math.round(N * intro);
    if (home > .02 && hover && hover.to && hover.to.w === world) { var i = Math.round(hover.s * N) % N, j = Math.round(hover.to.s * N) % N, mx = (S.x[i] + S.x[j]) / 2, my = (S.y[i] + S.y[j]) / 2; g.setLineDash([2, 9]); g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.moveTo(S.x[i], S.y[i]); g.quadraticCurveTo(mx + (ax0 - mx) * .5, my + (ay0 - my) * .9, S.x[j], S.y[j]); g.stroke(); g.setLineDash([]); }
    var wide = (tall ? 5 : 6) + cam.k * 2;
    if (cam.k > .4) { var c0 = Math.round(wrap(cam.s) * N), near = Math.round(N * .22); g.globalAlpha = Math.max(0, 1 - (cam.k - .4) / .55); stroke(wide, gr, c0 + near, c0 + N - near); g.globalAlpha = 1; stroke(wide, gr, c0 - near + N, c0 + near + N); }
    else stroke(wide, gr, 0, end);
    mine().forEach(function (p) { if (p.s > intro) return; var q = on(p.s), is = p === here && !tween, r = (tall ? 7 : 8) + (p === hover ? 4 : 0) + cam.k * 3; ring(q[0], q[1], is ? r + 3 * cam.k : r, is ? SUN : p.seen ? p.color : "#fff", INK); });
    if (world && home > .3 && intro === 1) { var hb = on(.5); ring(hb[0], hb[1], tall ? 7 : 8, "#fff", INK); }
    if (tween && cam.k > .02) { var t = on(cam.s); ring(t[0], t[1], 11 + 3 * cam.k, SUN, INK); }
    if (done() && !calm && home > .5) for (var q = 0; q < 3; q++) { var u = on(now / 14000 + q / 3); ring(u[0], u[1], 5, INK, INK); }
    if (intro < 1 && end) { var w0 = on(intro); ring(w0[0], w0[1], 9, SUN, INK); }
    if (home > .02) place();
  }
  function place() {
    stops.forEach(function (p) {
      var i = Math.round(p.s * N) % N, at0 = on(p.s), off = p.w !== world && p.id !== "turn"; p.label.style.display = off ? "none" : ""; if (off) return; var cx = p.s < .5 ? -.56 : .56, dx = X[i] - cx, dy = Y[i] * 1.9, r = C.r;
      if (p.id === "turn") { p.label.style.transform = tall ? "translate(" + (at0[0] + 18) + "px," + at0[1] + "px) translate(0,-50%)" : "translate(" + at0[0] + "px," + (at0[1] + 44) + "px) translate(-50%,0)"; p.label.style.opacity = intro === 1 ? 1 : 0; return; }
      if (tall) { dx = 0; dy = Y[i]; }
      var x = dx * Math.cos(r) - dy * Math.sin(r), y = dx * Math.sin(r) + dy * Math.cos(r), l = Math.hypot(x, y) || 1; x /= l; y /= l;
      p.label.style.transform = "translate(" + (at0[0] + x * 18) + "px," + (at0[1] + y * 18) + "px) translate(" + (x * 50 - 50) + "%," + (y * 50 - 50) + "%)";
      p.label.style.opacity = intro >= p.s ? 1 : 0; p.label.classList.toggle("seen", p.seen); p.label.classList.toggle("near", hover && hover.to === p);
    });
    lobes.forEach(function (o) { o.e.style.display = o.w === world ? "" : "none"; var q = pt(o.x, 0); var n = o.x < 0 ? 0 : 1; o.e.style.transform = "translate(" + (q[0] + LX[n]) + "px," + (q[1] + LY[n]) + "px) translate(-50%,-50%)"; });
  }
  var running = false, prev = 0, kick = false;
  function wake() { kick = true; if (!running) { running = true; prev = performance.now(); requestAnimationFrame(frame); } }
  function ease(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function frame(now) {
    if (body.classList.contains("plain")) { running = false; return; }
    if (intro < 1) { introFrom = introFrom || now; var u = Math.min(1, (now - introFrom) / 2300); intro = u < 1 ? 1 - Math.pow(1 - u, 2.2) : 1; }
    if (tween) { var p = Math.min(1, (now - tween.t) / tween.ms), e = ease(p); cam.s = tween.s0 + (tween.s1 - tween.s0) * e; cam.k = tween.k0 + (tween.k1 - tween.k0) * e - tween.dip * Math.sin(Math.PI * p); if (p === 1) { var f = tween.done; tween = null; cam.s = wrap(cam.s); f && f(); } }
    if (flip) { // turn the loop over: it closes to a single line, then opens as the other loop
      flip.t0 = flip.t0 || now; var fp = Math.min(1, (now - flip.t0) / flip.ms); flat = Math.abs(Math.cos(Math.PI * ease(fp)));
      if (fp >= .5 && world !== flip.to) { setWorld(flip.to); if (!calm) for (var fi = 0; fi < N; fi++) VY[fi] += Math.sin(fi / N * Math.PI * 6) * .5; energy = 999; }
      if (fp === 1) { var fd = flip.done; flip = null; flat = 1; body.classList.remove("flipping"); fd && fd(); }
    }
    var dt = Math.min(34, Math.max(4, now - prev)); prev = now; project(); if (energy > 40 || grab || kick) { physics(dt); kick = false; project(); } draw(now);
    if (tween || flip || intro < 1 || grab || energy > 40 || (done() && !here && !calm)) requestAnimationFrame(frame); else { still(); energy = 0; running = false; project(); draw(now); }
  }

  /* ---- travelling ---- */
  function done() { return mine().every(function (p) { return p.seen; }); }
  function neighbour(dir) { var list = mine(); if (!here) return route ? byId[route[0]] : list[0]; if (route) { var i = route.indexOf(here.id) + dir; return i < 0 || i >= route.length ? null : byId[route[i]]; } return list[(list.indexOf(here) + dir + list.length) % list.length]; }
  function fly(s1, k1, cb) {
    var from = cam.s, dist = 0; if (cam.k > .5 && s1 !== null) { var d = s1 - from; d -= Math.round(d); dist = Math.abs(d); s1 = from + d; } else if (s1 === null) s1 = from; else from = s1;
    tween = { t: performance.now(), ms: calm ? 1 : cam.k > .5 && k1 > .5 ? 850 + dist * 2400 : 1150, s0: from, s1: s1, k0: cam.k, k1: k1, dip: k1 > .5 && cam.k > .5 ? Math.min(.72, dist * 1.7) : 0, done: cb }; intro = 1; wake();
  }
  // the picture takes whatever room the story leaves; on a phone it goes after the thing to play with
  function fit(el) {
    var f = el.querySelector(".pic"); if (!f) return; var say = el.querySelector(".say"), last = tall || body.classList.contains("plain"); if (last && f.parentNode === say) el.appendChild(f); if (!last && f.parentNode !== say) say.appendChild(f);
    f.style.maxWidth = ""; if (last) return; var d = el.querySelector("details"), was = d && d.open; if (was) d.open = false; f.style.display = "none"; var used = say.offsetHeight; f.style.display = ""; if (was) d.open = true;
    var cap = f.querySelector("figcaption"); f.style.maxWidth = Math.max(250, Math.min(say.clientWidth, (el.clientHeight - used - 32 - 26 - (cap ? 36 : 0)) * 2.5)) + "px";
  }
  function setWorld(w) {
    world = w; body.classList.toggle("life", !!w); document.querySelectorAll("[data-loop]").forEach(function (e) { e.hidden = !body.classList.contains("plain") && +e.dataset.loop !== w; });
    byId.turn.label.textContent = w ? "Back to work" : byId.turn.name; $("over").textContent = w ? "Back to work" : "Life outside work"; hover = null; size(); ui();
  }
  function turnOver(w, cb) {
    if (flip || tween) return; intro = 1; still(); grab = null; if (w === world) { cb && cb(); return; }
    if (!cb) url(w ? "#life" : location.pathname); body.classList.add("flipping"); flip = { to: w, ms: calm ? 1 : cb ? 620 : 950, done: cb }; wake();
  }
  function go(p, silent) {
    if (body.classList.contains("plain")) { p.el.scrollIntoView(); return; }
    if (flip) return;
    if (p.w !== world) { // the stop is on the other loop: step back, turn over, step in
      if (here) { here.el.classList.remove("on"); here = null; fly(null, 0, function () { body.classList.remove("away"); turnOver(p.w, function () { go(p, silent); }); }); } else turnOver(p.w, function () { go(p, silent); });
      return;
    }
    if (!silent && location.hash !== "#" + p.id) url("#" + p.id);
    if (here) here.el.classList.remove("on"); here = p; hover = null; body.classList.add("away"); ui();
    fly(p.s, 1, function () { if (here !== p) return; p.el.classList.add("on"); fit(p.el); p.el.scrollTop = 0; p.seen = true; ui(); try { sessionStorage.setItem("seen", JSON.stringify(stops.filter(function (q) { return q.seen; }).map(function (q) { return q.id; }))); } catch (e) {} p.el.dispatchEvent(new Event("arrive")); $("live").textContent = p.el.querySelector("h2").textContent; });
  }
  function url(u) { try { history.pushState(null, "", u); } catch (e) {} }
  function home(silent) { route = null; if (!silent && location.hash) url(world ? "#life" : location.pathname); if (here) here.el.classList.remove("on"); here = null; fly(null, 0, function () { body.classList.remove("away"); }); }
  function ui() {
    var a = neighbour(-1), b = neighbour(1); $("prev").innerHTML = a ? "<span></span>" : ""; if (a) $("prev").firstChild.textContent = a.name; $("next").innerHTML = "<span></span>"; $("next").firstChild.textContent = b ? b.name : "See the rest";
    $("prev").style.visibility = a ? "" : "hidden"; $("prev").setAttribute("aria-label", a ? "Previous: " + a.name : "Previous"); $("next").setAttribute("aria-label", b ? "Next: " + b.name : "See the whole loop");
    stops.forEach(function (p) { if (p.w !== world) { p.dot.style.display = "none"; return; } p.dot.classList.toggle("seen", p.seen); p === here ? p.dot.setAttribute("aria-current", "step") : p.dot.removeAttribute("aria-current"); p.dot.style.display = route && route.indexOf(p.id) < 0 ? "none" : ""; });
    $("out").textContent = done() ? "You closed the loop" : "See the whole loop";
  }
  function step(dir) { if (tween) return; var n = neighbour(dir); n ? go(n) : dir > 0 && home(); }

  $("start").onclick = function () { route = null; var list = mine(); go(list.filter(function (p) { return !p.seen; })[0] || list[0]); };
  $("over").onclick = function () { turnOver(1 - world); };
  $("quick").onclick = function () { route = QUICK; go(byId[QUICK[0]]); };
  $("prev").onclick = function () { step(-1); }; $("next").onclick = function () { step(1); }; $("out").onclick = function () { home(); };
  document.querySelector(".name").onclick = function (e) { e.preventDefault(); body.classList.contains("plain") ? scrollTo(0, 0) : here && home(); };
  document.querySelector('.top a[href="#hello"]').onclick = function (e) { e.preventDefault(); route = null; go(byId.hello); };
  $("plain").onclick = function () { mode(!body.classList.contains("plain")); };
  function mode(plain) {
    body.classList.toggle("plain", plain); $("plain").innerHTML = plain ? "Back<i> to the loop</i>" : "<i>Read as a </i>page"; $("plain").setAttribute("aria-pressed", plain);
    stops.forEach(function (p) { p.el.classList.remove("on"); var d = p.el.querySelector("details"); if (d) d.open = plain; if (plain) fit(p.el); }); here = null; tween = null; flip = null; flat = 1; cam.k = 0; body.classList.remove("flipping"); setWorld(plain ? 0 : world); body.classList.remove("away"); if (!plain) { scrollTo(0, 0); size(); } else scrollTo(0, 0);
  }
  addEventListener("popstate", function () { if (/^#(about|cv)$/.test(location.hash)) return; var p = byId[location.hash.slice(1)]; if (p && p === here) return; if (p) return go(p, true); var w = location.hash === "#life" ? 1 : 0; if (here) home(true); else if (w !== world) turnOver(w, function () {}); });
  addEventListener("keydown", function (e) {
    if (document.querySelector("dialog[open]") || body.classList.contains("plain") || /INPUT|TEXTAREA|IFRAME/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft" && here) step(-1); else if (e.key === "Escape" && here) home();
  });
  var sum = 0, quiet = 0, rest = 0;
  addEventListener("wheel", function (e) {
    if (body.classList.contains("plain") || e.ctrlKey || document.querySelector("dialog[open]")) return; var now = performance.now(); if (now - quiet > 180) sum = 0; var gap = now - quiet; quiet = now;
    var el = here && here.el, d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (el && Math.abs(e.deltaY) >= Math.abs(e.deltaX) && el.scrollHeight > el.clientHeight + 4 && (d > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2)) { rest = now + 500; return; }
    if (tween || flip) { rest = now + 350; return; } if (now < rest) { if (gap < 90) rest = Math.max(rest, now + 90); return; }
    sum += d; if (Math.abs(sum) > 70) { var dir = sum > 0 ? 1 : -1; sum = 0; if (here || dir > 0) step(dir); }
  }, { passive: true });
  var touch = null;
  addEventListener("touchstart", function (e) { touch = e.touches.length === 1 && !document.querySelector("dialog[open]") && !(e.target.closest && e.target.closest("input,.toy canvas")) ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  addEventListener("touchend", function (e) { if (!touch || grab || body.classList.contains("plain")) return; var t = e.changedTouches[0], dx = t.clientX - touch[0], dy = t.clientY - touch[1]; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) step(dx < 0 ? 1 : -1); });
  addEventListener("resize", function () { size(); if (here) fit(here.el); });

  var first = byId[location.hash.slice(1)]; if (first ? first.w : location.hash === "#life") world = 1;
  mode(false); ui(); size(); if (document.fonts) document.fonts.ready.then(size);
  if (first) go(first, true);
})();
