/* The second loop: one thing to play with at each stop. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById("toy-" + id); }, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var INK = "#2b1a4f", SUN = "#ffcf3f", VIO = "#6a3fb5", BLUE = "#1673c4", AI = "#f04e2b", SOFT = "#645a80";
  function el(tag, cls, html, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (tag === "button") e.type = "button"; if (parent) parent.appendChild(e); return e; }
  function shown(id) { return document.getElementById(id).classList.contains("on"); }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function board(box, ratio, paint) {
    var c = el("canvas", "game", null, box), g = c.getContext("2d"), o = { c: c, g: g, w: 0, h: 0 };
    o.paint = function () { if (!o.w) return; g.setTransform(o.d, 0, 0, o.d, 0, 0); g.clearRect(0, 0, o.w, o.h); paint(g, o.w, o.h); };
    o.at = function (e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
    new ResizeObserver(function () { var w = c.clientWidth; if (!w) return; o.w = w; o.h = Math.round(w * ratio); o.d = Math.min(devicePixelRatio || 1, 2); c.style.height = o.h + "px"; c.width = o.w * o.d; c.height = o.h * o.d; o.paint(); }).observe(box); return o;
  }
  function disc(g, x, y, r, f, edge) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); if (edge) { g.lineWidth = 3; g.strokeStyle = edge; g.stroke(); } }

  /* Project plans: which delay really matters? */
  (function () {
    var box = $("plans"), T0 = [["Plan", 3, []], ["Design", 4, [0]], ["Order parts", 2, [0]], ["Build", 5, [1, 2]], ["Test", 2, [3]]], T, big = el("p", "big", "", box), g = el("div", "gantt", null, box); g.style.marginTop = "20px";
    var rows = T0.map(function (t, i) { var b = el("button", "", "<span>" + t[0] + "</span><i><b></b><u></u></i>", g); b.onclick = function () { if (T[i][1] < 6) { var was = plan().end; T[i][1]++; show(i, was); } }; return b; });
    var cap = el("p", "cap", "", box), p = el("div", "pick", null, box); p.style.marginTop = "14px"; el("button", "", "Start over", p).onclick = reset;
    function plan() { var s = [], e = [], ls = []; T.forEach(function (t, i) { s[i] = Math.max.apply(0, [0].concat(t[2].map(function (k) { return e[k]; }))); e[i] = s[i] + t[1]; }); var end = Math.max.apply(0, e); for (var i = 4; i >= 0; i--) { var lf = end; T.forEach(function (t, k) { if (t[2].indexOf(i) >= 0) lf = Math.min(lf, ls[k]); }); ls[i] = lf - T[i][1]; } return { s: s, f: ls.map(function (v, i) { return v - s[i]; }), end: end }; }
    function show(i, was) { var q = plan(); rows.forEach(function (b, k) { b.className = q.f[k] ? "" : "crit"; b.style.setProperty("--a", q.s[k]); b.style.setProperty("--n", T[k][1]); b.style.setProperty("--f", q.f[k]); b.setAttribute("aria-label", T[k][0] + ", " + T[k][1] + " days" + (q.f[k] ? ", " + q.f[k] + " to spare" : ", on the critical path") + ". Add a day."); });
      big.innerHTML = "Finishes on day <b>" + q.end + "</b>"; cap.innerHTML = i == null ? "Tap a task to delay it by a day. One of them has room to spare." : q.end === was ? "<b>No change to the finish.</b> " + T[i][0] + " had room to spare." : "<b>The whole project slips.</b> " + T[i][0] + " is on the critical path."; }
    function reset() { T = T0.map(function (t) { return [t[0], t[1], t[2]]; }); show(); } reset();
  })();

  /* Customers: k-means, live */
  (function () {
    var box = $("customers"), r = rng(23), P = [], K = 3, C = [VIO, "#e0862b", "#1f8a70", "#d14b8f", BLUE], M = [], raf = 0, n = 0;
    [[.22, .3], [.5, .72], [.78, .32]].forEach(function (m) { for (var i = 0; i < 44; i++) { var a = r() * 6.28, d = Math.sqrt(-2 * Math.log(r() + 1e-6)) * .068; P.push([m[0] + Math.cos(a) * d, m[1] + Math.sin(a) * d * 1.5, 0]); } });
    var p = el("div", "pick", null, box), b = [1, 2, 3, 4, 5].map(function (k) { var q = el("button", "", k, p); q.setAttribute("aria-label", k + " groups"); q.onclick = function () { run(k); }; return q; }); p.style.marginBottom = "16px";
    var s = board(box, .54, function (g, w, h) { P.forEach(function (q) { g.globalAlpha = .8; disc(g, q[0] * w, q[1] * h, Math.max(3.5, w * .0085), C[q[2]]); }); g.globalAlpha = 1; M.forEach(function (m, i) { disc(g, m[0] * w, m[1] * h, 11, C[i], INK); }); }); s.c.style.touchAction = "pan-y";
    var big = el("p", "big", "", box), cap = el("p", "cap", "", box); big.style.marginTop = "18px"; var W = ["Everyone is the same customer.", "Better, but two kinds of people share a group.", "Three real groups. Each needs a different message.", "Now it's splitting people who think alike.", "Five messages, and most of them say the same thing."];
    function assign() { P.forEach(function (q) { var d = 9; M.forEach(function (m, i) { var e = (q[0] - m[0]) * (q[0] - m[0]) + (q[1] - m[1]) * (q[1] - m[1]) * .5; if (e < d) { d = e; q[2] = i; } }); }); }
    function step() { assign(); var mv = 0; M.forEach(function (m, i) { var x = 0, y = 0, k = 0; P.forEach(function (q) { if (q[2] === i) { x += q[0]; y += q[1]; k++; } }); if (!k) return; var e = calm ? 1 : .16; mv += Math.abs(x / k - m[0]) + Math.abs(y / k - m[1]); m[0] += (x / k - m[0]) * e; m[1] += (y / k - m[1]) * e; }); return mv; }
    function run(k) { K = k; M = [[.3, .2], [.6, .85], [.9, .5], [.1, .6], [.6, .5]].slice(0, k); n = 0; b.forEach(function (q, i) { q.setAttribute("aria-pressed", i + 1 === k); }); big.innerHTML = "<b>" + k + "</b> " + (k > 1 ? "groups" : "group"); cap.textContent = W[k - 1] + " (Sample people.)"; if (calm) { for (var i = 0; i < 40; i++) step(); s.paint(); } else if (!raf) raf = requestAnimationFrame(tick); }
    function tick() { var m = step(); s.paint(); raf = m > .002 && n++ < 240 ? requestAnimationFrame(tick) : 0; } run(3);
  })();

  /* Wearables: tap your own pulse */
  (function () {
    var box = $("wearables"), T = [], raf = 0, big = el("p", "big", "Tap along with your pulse", box), beat = 0; big.style.marginBottom = "18px";
    function wave(d) { return d < 0 ? 0 : d < .05 ? d * 3 : d < .1 ? .15 - (d - .05) * 9 : d < .15 ? -.3 + (d - .1) * 26 : d < .21 ? 1 - (d - .15) * 23 : d < .27 ? -.38 + (d - .21) * 6.3 : d > .4 && d < .62 ? Math.sin((d - .4) / .22 * Math.PI) * .2 : 0; }
    var s = board(box, .4, function (g, w, h) {
      var now = performance.now() / 1000, y0 = h * .62; g.beginPath(); for (var x = 0; x <= w; x += 1.5) { var t = now - (w - x) / w * 4, v = 0; for (var i = T.length - 1; i >= 0 && i > T.length - 14; i--) { var d = t - T[i]; if (d >= 0 && d < .7) { v = wave(d); break; } } g.lineTo(x, y0 - v * h * .44); } g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = VIO; g.stroke();
      var dt = T.length ? now - T[T.length - 1] : 9; disc(g, w - 22, y0 - wave(dt) * h * .44, 9 + Math.max(0, 1 - dt * 3) * 7, SUN, INK);
    });
    var b = el("button", "btn", "Tap here on every beat", box); b.style.marginTop = "20px"; el("p", "cap", "Two fingers on your neck, then tap. It's only a toy, but a real patch does this from your skin all day.", box);
    function hit() { var n = performance.now() / 1000; if (T.length && n - T[T.length - 1] > 3) T = []; T.push(n); var k = Math.min(8, T.length - 1); if (k > 2) { var bpm = Math.round(60 * k / (T[T.length - 1] - T[T.length - 1 - k])); big.innerHTML = "About <b>" + bpm + "</b> beats a minute"; } else big.innerHTML = T.length < 4 ? "Keep going, <b>" + (4 - T.length) + "</b> more" : ""; if (!raf) raf = requestAnimationFrame(tick); }
    b.addEventListener("pointerdown", hit); b.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) hit(); }); s.c.addEventListener("pointerdown", hit);
    function tick() { s.paint(); raf = performance.now() / 1000 - T[T.length - 1] < 4.6 ? requestAnimationFrame(tick) : 0; }
  })();

  /* GitHub: my real commits */
  (function () {
    var box = $("open"), R = [
      { n: "paperclip-plugins", d: "A project manager and a product lifecycle tool for companies run by people and AI agents: Gantt charts, critical path, sprints and change requests.", m: "TypeScript, open source", k: ["Sep 20|The first version of both plugins", "Sep 20|Handle a project with no tasks yet", "Sep 20|Fix the overview queries", "Sep 20|Tidy up the sprint board", "Sep 20|An editable Gantt chart, like MS Project", "Sep 20|Leave cancelled tasks out of the plan", "Sep 20|Drag the divider between tasks and timeline", "Sep 21|Budgets, weekly status reports and a risk log", "Sep 21|Work out cost from who does the task", "Sep 21|Keep existing details when updating a person", "Sep 21|Tidy the reminders page"] },
      { n: "portfolio", d: "The site you're on. No frameworks: the line, the physics and every toy are plain JavaScript.", m: "HTML, CSS and JavaScript", k: ["Jun 2|First commit", "Jun 13|Version 1.1", "Sep 28|Security and maintenance"] }], p = el("div", "pick", null, box), o = el("div", "repo", null, box);
    var b = R.map(function (q, i) { var z = el("button", "", q.n, p); z.onclick = function () { set(i); }; return z; });
    function set(i) { var q = R[i]; b.forEach(function (z, j) { z.setAttribute("aria-pressed", i === j); }); o.innerHTML = ""; el("p", "", q.d, o); var bd = el("div", "beads", null, o), msg = el("p", "big", "", o), sub = el("p", "cap", "", o); sub.style.marginTop = "8px"; var z = q.k.map(function (k, j) { var e = el("button", "", null, bd), s = k.split("|"); e.setAttribute("aria-label", s[0] + ": " + s[1]); e.onclick = e.onmouseenter = function () { pick(j); }; return e; }); function pick(j) { var s = q.k[j].split("|"); msg.textContent = s[1]; sub.textContent = s[0] + ", 2026. Each bead is one step I saved. " + q.m + "."; z.forEach(function (e, l) { e.setAttribute("aria-pressed", l === j); }); } pick(q.k.length > 5 ? 4 : 0); if (q.k.length < 5) bd.style.maxWidth = "220px"; var a = el("a", "", "Open it on GitHub", el("p", "", null, o)); a.href = "https://github.com/SaiSuprabath/" + q.n; a.target = "_blank"; a.rel = "noopener"; } set(0);
  })();

  /* Jagriti Yatra: drive the train around. Stops from the 2022 handbook; no borders, only the route */
  (function () {
    var box = $("yatra"), P = [[19.07, 72.88, "Mumbai", "All aboard, on Christmas Eve.", -1], [8.08, 77.55, "Kanyakumari", "The southern tip of the country.", 1], [12.97, 77.59, "Bengaluru", "The Garden City, and the tech one.", -1], [9.93, 78.12, "Madurai", "Aravind Eye Care, where Dr. V's story stayed with me.", 1], [13.72, 80.23, "Sriharikota", "Where India launches its rockets.", 1], [17.69, 83.22, "Visakhapatnam", "Through my home city.", 1], [19.39, 85.05, "Ganjam", "Villages that built their own clean water.", 1], [25.14, 85.44, "Nalanda", "One of the oldest universities in the world.", 1], [26.5, 83.78, "Deoria", "Where Jagriti itself began.", 1], [28.61, 77.21, "Delhi", "Goonj, born from the city's winter nights.", 1], [26.57, 74.86, "Tilonia", "A small village with very big ideas.", -1], [23.02, 72.57, "Ahmedabad", "The closing ceremony.", -1], [19.07, 72.88, "Mumbai", "Home again, 8,000 km later.", -1]];
    var v = 0, goal = 0, raf = 0, touched = 0, big = el("p", "big", "", box), cap = el("p", "cap", "", box); cap.style.marginTop = "6px";
    function xy(k, w, h) { var i = Math.min(11, Math.floor(k)), u = k - i, a = P[i], b = P[i + 1], q = h - 60, s = q / 20.6, X = function (o) { return w / 2 + (o - 79) * .94 * s; }, Y = function (l) { return 30 + (28.65 - l) * s; }; return [X(a[1] + (b[1] - a[1]) * u), Y(a[0] + (b[0] - a[0]) * u)]; }
    var s = board(box, .63, function (g, w, h) {
      var i, q; g.lineJoin = g.lineCap = "round"; g.setLineDash([1, 9]); g.lineWidth = 3; g.strokeStyle = "#b9a5e0"; g.beginPath(); for (i = 0; i < 13; i++) { q = xy(i, w, h); g.lineTo(q[0], q[1]); } g.stroke(); g.setLineDash([]);
      g.lineWidth = 5; g.strokeStyle = VIO; g.beginPath(); for (i = 0; i <= Math.floor(v); i++) { q = xy(i, w, h); g.lineTo(q[0], q[1]); } q = xy(v, w, h); g.lineTo(q[0], q[1]); g.stroke();
      g.font = "550 15px Text, sans-serif"; g.textBaseline = "middle"; for (i = 0; i < 12; i++) { q = xy(i, w, h); var on = i <= v + .02; disc(g, q[0], q[1], 6, on ? VIO : "#fff", VIO); g.fillStyle = Math.round(v) % 12 === i ? INK : SOFT; g.textAlign = P[i][4] < 0 ? "right" : "left"; var ly = q[1] + [0, 8, 0, -5, 0, 7, -6, 7, -6, 0, 0, 0][i]; g.lineWidth = 5; g.strokeStyle = "#fff"; g.strokeText(P[i][2], q[0] + P[i][4] * 14, ly); g.fillText(P[i][2], q[0] + P[i][4] * 14, ly); }
      q = xy(v, w, h); var n = xy(Math.min(12, v + .02), w, h), m = xy(Math.max(0, v - .02), w, h), a = Math.atan2(n[1] - m[1], n[0] - m[0]); g.save(); g.translate(q[0], q[1]); if (Math.cos(a) < 0) g.scale(-1, 1), a = Math.PI - a; g.rotate(a); g.fillStyle = AI; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(-17, -10, 34, 18, [5, 10, 4, 4]); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillRect(-11, -5, 6, 6); g.fillRect(-2, -5, 6, 6); disc(g, -9, 9, 3.5, INK); disc(g, 8, 9, 3.5, INK); g.restore();
    }); s.c.style.touchAction = "pan-y"; s.c.style.marginTop = "14px";
    var inp = el("input", "", null, box); inp.type = "range"; inp.min = 0; inp.max = 1200; inp.value = 0; inp.setAttribute("aria-label", "Drive the train along the route"); el("div", "ends", "<span>December 24</span><span>January 8</span>", box);
    function set(k) { v = k; var i = Math.round(v), at = Math.abs(v - i) < .3; big.textContent = at ? P[i][2] : "On the way to " + P[Math.min(12, Math.ceil(v))][2]; cap.textContent = at ? P[i][3] : "Mostly by night."; s.paint(); }
    inp.oninput = function () { touched = 1; cancelAnimationFrame(raf); set(inp.value / 100); }; set(0);
    document.getElementById("yatra").addEventListener("arrive", function () { if (touched || calm) return; var t0 = performance.now(); (function go(n) { if (touched) return; var p = Math.min(1, Math.max(0, n - t0) / 3600), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; inp.value = 500 * e; set(5 * e); if (p < 1) raf = requestAnimationFrame(go); })(t0); }); if (document.fonts) document.fonts.ready.then(s.paint);
  })();

  /* Table tennis */
  (function () {
    var box = $("tabletennis"), big = el("p", "big", "Move over the table to play", box), me = .5, it = .5, b = { x: .5, y: .5, vx: 0, vy: 0 }, on = 0, n = 0, best = 0, raf = 0, prev = 0; big.style.marginBottom = "16px";
    var s = board(box, .68, function (g, w, h) { g.fillStyle = BLUE; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2, 12); g.lineTo(w / 2, h - 12); g.stroke(); g.setLineDash([3, 7]); g.lineWidth = 4; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.setLineDash([]); g.lineCap = "round"; g.lineWidth = 13; g.strokeStyle = INK; g.beginPath(); g.moveTo((it - .075) * w, h * .06); g.lineTo((it + .075) * w, h * .06); g.stroke(); g.strokeStyle = AI; g.beginPath(); g.moveTo((me - .085) * w, h * .94); g.lineTo((me + .085) * w, h * .94); g.stroke(); disc(g, b.x * w, b.y * h, 9, SUN, INK); });
    var cap = el("p", "cap", "You're the red bat. It gets faster.", box);
    function serve() { b = { x: .5, y: .16, vx: (Math.random() - .5) * .5, vy: .62 }; n = 0; on = 1; prev = performance.now(); big.innerHTML = "Rally: <b>0</b>"; if (!raf) raf = requestAnimationFrame(tick); }
    function tick(now) {
      var dt = Math.min(.03, (now - prev) / 1000); prev = now; if (!on || !(shown("tabletennis") || document.body.classList.contains("plain"))) { on = 0; raf = 0; return; }
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < .03 || b.x > .97) { b.vx *= -1; b.x = Math.max(.03, Math.min(.97, b.x)); } it += Math.max(-1.1 * dt, Math.min(1.1 * dt, b.x - it));
      if (b.vy < 0 && b.y < .09) { b.vy = Math.abs(b.vy); b.vx += (Math.random() - .5) * .5; }
      if (b.vy > 0 && b.y > .91 && b.y < .98 && Math.abs(b.x - me) < .115) { n++; best = Math.max(best, n); b.y = .91; b.vy = -Math.min(1.7, Math.abs(b.vy) * 1.055); b.vx = Math.max(-1.1, Math.min(1.1, (b.x - me) * 7 + b.vx * .35)); big.innerHTML = "Rally: <b>" + n + "</b>"; }
      if (b.y > 1.04) { on = 0; big.innerHTML = n ? "A rally of <b>" + n + "</b>" : "Missed it"; cap.textContent = (best > n ? "Your best is " + best + ". " : "") + "Click or tap the table to serve again."; }
      s.paint(); raf = on ? requestAnimationFrame(tick) : 0;
    }
    s.c.addEventListener("pointermove", function (e) { me = Math.max(.08, Math.min(.92, s.at(e)[0])); if (!on && !best && !n && b.vy === 0) serve(); else if (!on) s.paint(); });
    s.c.addEventListener("pointerdown", function (e) { me = Math.max(.08, Math.min(.92, s.at(e)[0])); if (!on) serve(); });
  })();

  /* Badminton: pull back, let go */
  (function () {
    var box = $("badminton"), X0 = .16, Y0 = .56, pull = null, F = null, raf = 0, prev = 0, big = el("p", "big", "Pull the shuttle back and let go", box), ghost = [], trail = []; big.style.marginBottom = "16px";
    var s = board(box, .56, function (g, w, h) {
      var gy = h * .9; g.fillStyle = "#9cc4ea"; g.fillRect(0, gy, w, h - gy); g.fillStyle = SUN; g.fillRect(w * .78, gy - 2, w * .15, 7); g.fillStyle = INK; g.fillRect(w * .5 - 2, h * .5, 4, gy - h * .5); g.strokeStyle = SOFT; g.lineWidth = 1; for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * .5 - 7, h * (.51 + i * .035)); g.lineTo(w * .5 + 7, h * (.51 + i * .035)); g.stroke(); }
      function dots(a, c) { g.fillStyle = c; a.forEach(function (q, i) { if (i % 3 === 0) { g.beginPath(); g.arc(q[0] * w, q[1] * h, 2.4, 0, 7); g.fill(); } }); } dots(ghost, "#b9a5e0"); dots(trail, BLUE);
      var x = X0, y = Y0, a = -.5; if (pull) { x += pull[0]; y += pull[1]; a = Math.atan2(-pull[1] * h, -pull[0] * w); g.strokeStyle = AI; g.lineWidth = 3; g.beginPath(); g.moveTo(X0 * w, Y0 * h); g.lineTo(x * w, y * h); g.stroke(); } if (F) { x = F.x; y = F.y; a = F.a; }
      g.save(); g.translate(x * w, y * h); g.rotate(a); g.beginPath(); g.moveTo(-2, -5); g.lineTo(-26, -13); g.lineTo(-26, 13); g.lineTo(-2, 5); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-2, 0); g.lineTo(-26, 0); g.stroke(); disc(g, 2, 0, 6.5, SUN, INK); g.restore();
    });
    var cap = el("p", "cap", "Clear the net and land on the yellow line. Pale dots show where a ball with no feathers would go.", box);
    function sim(v, drag, out) { var q = { x: X0, y: Y0, vx: v[0], vy: v[1] }, k = 0; while (q.y < .9 && q.x < 1.6 && k++ < 900) { step(q, .006, drag); if (k % 2 && q.x < 1.02 && q.y > -.6) out.push([q.x, q.y]); } }
    function step(q, dt, drag) { var sp = Math.hypot(q.vx, q.vy); q.vx -= drag * sp * q.vx * dt; q.vy += (1.5 - drag * sp * q.vy) * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    s.c.style.cursor = "grab"; s.c.addEventListener("pointerdown", function (e) { if (F && raf) return; F = null; trail = []; ghost = []; pull = [0, 0]; s.c.setPointerCapture(e.pointerId); move(e); }); s.c.addEventListener("pointermove", move);
    function move(e) { if (!pull) return; var p = s.at(e), x = p[0] - X0, y = p[1] - Y0, l = Math.hypot(x, y), m = Math.min(1, .3 / (l || 1)); pull = [Math.max(-.14, x * m), Math.min(.3, y * m)]; s.paint(); }
    function let_go() { if (!pull) return; var v = [-pull[0] * 15, -pull[1] * 10]; if (Math.hypot(pull[0], pull[1]) < .025) { pull = null; s.paint(); return; } pull = null; ghost = []; sim([v[0] * .8, v[1] * .8], 0, ghost); F = { x: X0, y: Y0, vx: v[0], vy: v[1], a: 0, net: 0 }; prev = performance.now(); if (calm) { while (!land(.006)); s.paint(); } else raf = requestAnimationFrame(tick); }
    addEventListener("pointerup", let_go); addEventListener("pointercancel", function () { pull = null; });
    function land(dt) { var x0 = F.x; step(F, dt, 2.2); F.a = Math.atan2(F.vy, F.vx); trail.push([F.x, F.y]); if (x0 < .5 && F.x >= .5 && F.y > .5 && !F.net) { F.net = 1; F.x = .49; F.vx = -.05; } if (F.y >= .89 || F.x > 1.05 || F.x < -.1) { F.y = Math.min(F.y, .89); big.innerHTML = F.net ? "Into the net" : F.x > .78 && F.x < .935 ? "<b>Right on the line</b>" : F.x < .5 ? "Didn't reach the net" : F.x >= .935 ? "Out, just long" : "In, but short"; return 1; } return 0; }
    function tick(now) { var dt = Math.min(.03, (now - prev) / 1000) * .9, d = 0; prev = now; for (var i = 0; i < 5 && !d; i++) d = land(dt / 5); s.paint(); raf = d ? 0 : requestAnimationFrame(tick); }
  })();

  /* Outside: walk until the sun goes down */
  (function () {
    var box = $("outside"), v = .2, touched = 0, r = rng(8), H = [[.5, .055, 5, "#b9a5e0", "#4d3f86"], [.62, .06, 7.3, "#8f78c9", "#38296b"], [.76, .05, 4.1, "#5b3f9e", "#251745"]], stars = []; for (var i = 0; i < 46; i++) stars.push([r(), r() * .42, r()]);
    function mix(a, b, t) { var p = function (s, i) { return s[0] === "#" ? parseInt(s.substr(1 + i * 2, 2), 16) : +s.match(/\d+/g)[i]; }; return "rgb(" + [0, 1, 2].map(function (i) { return Math.round(p(a, i) + (p(b, i) - p(a, i)) * t); }) + ")"; }
    function ridge(l, x) { return l[0] + Math.sin(x * l[2] + l[0] * 9) * l[1] + Math.sin(x * l[2] * 2.3 + 1) * l[1] * .45; }
    var s = board(box, .56, function (g, w, h) {
      var n = Math.max(0, (v - .55) / .45), d = Math.min(1, v / .7), sk = g.createLinearGradient(0, 0, 0, h * .7); sk.addColorStop(0, mix(mix("#a9cdf2", "#7a5fc0", d), "#1b1240", n)); sk.addColorStop(1, mix(mix("#e8f2fc", "#ffb48a", d), "#6c3f86", n)); g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 14); g.clip(); g.fillStyle = sk; g.fillRect(0, 0, w, h);
      stars.forEach(function (q) { g.globalAlpha = Math.max(0, n - q[2] * .5) * 1.2 > 1 ? 1 : Math.max(0, n - q[2] * .5) * 1.2; disc(g, q[0] * w, q[1] * h, 1.4, "#fff"); }); g.globalAlpha = 1; disc(g, w * (.3 + v * .42), h * (.1 + v * .56), w * .042, mix("#ffcf3f", "#ff7a45", d));
      H.forEach(function (l, k) { g.beginPath(); g.moveTo(0, h); for (var x = 0; x <= 60; x++) g.lineTo(x / 60 * w, ridge(l, x / 60 + v * .12 * (k + 1)) * h); g.lineTo(w, h); g.fillStyle = mix(l[3], l[4], n); g.fill(); if (k === 2) { var px = .08 + v * .8, py = ridge(l, px + v * .36) * h, a = Math.sin(v * 90) * 5, X = px * w; g.strokeStyle = g.fillStyle = SUN; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(X, py - 11); g.lineTo(X - a, py); g.moveTo(X, py - 11); g.lineTo(X + a, py); g.moveTo(X, py - 11); g.lineTo(X + 1, py - 23); g.stroke(); disc(g, X + 1, py - 30, 5, SUN); } }); g.restore();
    }); s.c.style.touchAction = "pan-y";
    var inp = el("input", "", null, box); inp.type = "range"; inp.min = 0; inp.max = 1000; inp.value = 200; inp.setAttribute("aria-label", "Walk the trail"); el("div", "ends", "<span>Afternoon</span><span>Night</span>", box); var cap = el("p", "big", "", box); cap.style.marginTop = "12px";
    function set() { v = inp.value / 1000; s.paint(); cap.innerHTML = v < .4 ? "Drag to walk the trail" : v < .62 ? "Sunset from the ridge" : v < .86 ? "Time to head back" : "<b>Should have packed a flashlight</b>"; } inp.oninput = function () { touched = 1; set(); }; set();
    document.getElementById("outside").addEventListener("arrive", function () { if (touched || calm) return; var t0 = performance.now(); (function go(n) { if (touched) return; var p = Math.min(1, Math.max(0, n - t0) / 2600); inp.value = 200 + 340 * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); set(); if (p < 1) requestAnimationFrame(go); })(t0); });
  })();

  /* Beginner: eight strings, Sa to Sa */
  (function () {
    var box = $("beginner"), N = ["Sa", "Re", "Ga", "Ma", "Pa", "Dha", "Ni", "Sa"], S = [0, 2, 4, 5, 7, 9, 11, 12], A = N.map(function () { return 0; }), raf = 0, ac = null, buf = [], down = 0, last = -1, big = el("p", "big", "Press and sweep across the strings", box); big.style.marginBottom = "16px";
    var s = board(box, .56, function (g, w, h) { var now = performance.now(); g.fillStyle = "#c98a4b"; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); disc(g, w / 2, h * .54, h * .3, INK); g.lineWidth = 5; g.strokeStyle = "#8a5522"; g.stroke(); g.font = "600 17px Text, sans-serif"; g.textAlign = "center"; N.forEach(function (n, i) { var x = (i + .5) / 8 * w, t = (now - A[i]) / 1000, a = A[i] && t < 1.5 ? Math.sin(t * 95) * 9 * Math.exp(-t * 3.4) : 0; g.lineWidth = 4.5 - i * .3; g.strokeStyle = t < .5 && A[i] ? SUN : "#fff"; g.beginPath(); g.moveTo(x, 34); g.quadraticCurveTo(x + a * 2, h / 2, x, h); g.stroke(); g.fillStyle = "#fff"; g.fillText(n, x, 23); }); });
    el("p", "cap", "This makes sound. Sa Re Ga Ma is do re mi fa.", box);
    function pluck(i) { A[i] = performance.now(); big.innerHTML = "<b>" + N[i] + "</b>"; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); if (!buf[i]) { var sr = ac.sampleRate, f = 261.63 * Math.pow(2, S[i] / 12), L = Math.round(sr / f), n = Math.round(sr * 1.8), B = buf[i] = ac.createBuffer(1, n, sr), d = B.getChannelData(0), lp = 0; for (var k = 0; k < n; k++) { if (k < L) { lp += (Math.random() * 2 - 1 - lp) * .5; d[k] = lp; } else d[k] = (d[k - L] + d[k - L + 1 > k - 1 ? k - L : k - L + 1]) * .497; } } var q = ac.createBufferSource(), v = ac.createGain(); q.buffer = buf[i]; v.gain.value = .5; q.connect(v).connect(ac.destination); q.start(); } catch (x) {} if (!raf) raf = requestAnimationFrame(tick); }
    function tick() { s.paint(); raf = performance.now() - Math.max.apply(0, A) < 1600 ? requestAnimationFrame(tick) : 0; }
    function over(e) { if (!down) return; var i = Math.max(0, Math.min(7, Math.floor(s.at(e)[0] * 8))); if (i !== last) { var st = last < 0 ? i : last + (i > last ? 1 : -1); for (var k = st; ; k += i > st ? 1 : -1) { pluck(k); if (k === i) break; } last = i; } }
    s.c.addEventListener("pointerdown", function (e) { down = 1; last = -1; s.c.setPointerCapture(e.pointerId); over(e); }); s.c.addEventListener("pointermove", over); addEventListener("pointerup", function () { down = 0; }); addEventListener("pointercancel", function () { down = 0; }); if (document.fonts) document.fonts.ready.then(s.paint);
  })();

  /* Photography: a wall of my photos */
  (function () {
    var box = $("photos"), P = [["fog", "Fog on the campus lagoon", "Northwestern, March 2026", "Misty lagoon with bare trees reflected under a heavy cloud", 1], ["shore", "Pink hour", "Lake Michigan, June 2026", "Green shoreline with a tiny pink-lit Chicago skyline far away"], ["lighthouse", "Chicago Harbor Lighthouse", "June 2026", "Old white lighthouse with red roofs on a breakwater"], ["skyline", "The city switching on", "Chicago from the lake, June 2026", "Chicago skyline at dusk with lights coming on", 1], ["sunset", "Campus on fire", "Northwestern, June 2026", "Red clouds over a yellow sunset and dark campus buildings", 1], ["chicago", "Going up", "A Chicago subway stairway, September 2026", "Tiled wall with the word Chicago beside dark stairs"], ["moon", "Moon over ice", "The lake shore, December 2025", "Crescent moon and pink light over icy water"], ["clouds", "Summer, seen from campus", "Lake Michigan, June 2026", "Large summer clouds above a calm blue lake", 1]], w = el("div", "wall", null, box), open = -1;
    var b = P.map(function (q, i) { var t = el("button", q[4] ? "wide" : "", null, w), m = el("img", "", null, t); m.src = "img/shot-" + q[0] + ".webp"; m.alt = q[3]; m.loading = "lazy"; t.setAttribute("aria-label", "Open photo: " + q[1]); t.onclick = function () { show(i); }; return t; });
    var big = el("div", "print", null, w), im = el("button", "", null, big), pic = el("img", "", null, im), cap = el("p", "cap", "Tap a photo to open it.", box), p = el("div", "pick", null, box); big.hidden = true; im.setAttribute("aria-label", "Back to all photos");
    el("button", "", "All photos", p).onclick = shut; el("button", "", "Next photo", p).onclick = function () { show((open + 1) % P.length); }; p.style.visibility = "hidden";
    function show(i) { open = i; pic.src = "img/shot-" + P[i][0] + ".webp"; pic.alt = P[i][3]; pic.style.objectFit = P[i][0] === "shore" ? "contain" : "cover"; big.hidden = false; p.style.visibility = ""; cap.innerHTML = "<b>" + P[i][1] + ".</b> " + P[i][2] + "."; if (!calm && big.animate) { var a = b[i].getBoundingClientRect(), z = w.getBoundingClientRect(); big.animate([{ clipPath: "inset(" + (a.top - z.top) + "px " + (z.right - a.right) + "px " + (z.bottom - a.bottom) + "px " + (a.left - z.left) + "px round 10px)" }, { clipPath: "inset(0 round 14px)" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" }); } }
    function shut() { big.hidden = true; p.style.visibility = "hidden"; cap.textContent = "Tap a photo to open it."; if (open >= 0) b[open].focus({ preventScroll: true }); open = -1; } im.onclick = shut;
  })();

  /* Movies: pick a ticket */
  (function () {
    var box = $("movies"), M = [["Good Will Hunting", "1997, Gus Van Sant", "A gifted young man, and the one person who won't let him hide."], ["The Shawshank Redemption", "1994, Frank Darabont", "Hope, patience and a very small hammer."], ["C/o Kancharapalem", "2018, Venkatesh Maha, Telugu", "Love at every age, in one neighbourhood, with the people who live there in the cast."], ["Romancham", "2023, Jithu Madhavan, Malayalam", "Seven bachelors, one rented house and a homemade Ouija board."]];
    var c = el("div", "screen", "<div></div>", box), d = c.firstChild, t = el("div", "tickets", null, box); el("p", "cap", "Pick a ticket. Four of my favorites.", box);
    var b = M.map(function (m, i) { var q = el("button", "", "<span>" + m[0] + "</span>", t); q.onclick = function () { set(i); }; return q; });
    function set(i) { b.forEach(function (q, j) { q.setAttribute("aria-pressed", i === j); }); d.innerHTML = '<p class="big">' + M[i][0] + "</p><p>" + M[i][2] + "</p><small>" + M[i][1] + "</small>"; if (!calm && d.animate) d.animate([{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 600, easing: "ease-out" }); } set(0);
  })();

  /* 2027: join the dots */
  (function () {
    var box = $("year"), D = [[.1, .2, "Operations"], [.205, .2, "Lean"], [.33, .43, "Data"], [.66, .41, "Products"], [.8, .46, "AI agents"], [.93, .56, "Teaching"], [.8, .645, "Reading"], [.6, .655, "Sport"], [.41, .9, "Photography"], [.32, .9, "Ukulele"], [.41, .655, "Speaking"], [.15, .55, "Flying"]], n = 0, at = null, fly = 0, raf = 0, t0 = 0;
    var big = el("p", "big", "Start at dot 1 and join them up", box); big.style.marginBottom = "16px";
    var s = board(box, .6, function (g, w, h) {
      var lift = fly, dx = 0, dy = 0, tilt = 0; if (lift) { dx = lift < .5 ? lift * 2.6 * w : (lift - 1) * 2.6 * w; dy = lift < .5 ? -lift * lift * 1.5 * h : (1 - lift) * .22 * h; tilt = lift < .5 ? -lift * .5 : (1 - lift) * .1; }
      if (lift && lift < 1) { g.setLineDash([2, 10]); g.lineCap = "round"; g.lineWidth = 3; g.strokeStyle = BLUE; g.beginPath(); g.moveTo(0, .5 * h); g.quadraticCurveTo(w * .5, .5 * h, w * .1 + Math.max(0, dx), .5 * h + dy); g.stroke(); g.setLineDash([]); }
      g.save(); g.translate(w / 2 + dx, h / 2 + dy); g.rotate(tilt); g.translate(-w / 2, -h / 2); g.lineJoin = g.lineCap = "round"; g.lineWidth = 5; g.strokeStyle = VIO; g.beginPath(); for (var i = 0; i < n; i++) g.lineTo(D[i][0] * w, D[i][1] * h); if (n === 12) { g.closePath(); g.fillStyle = "#fff"; g.fill(); } else if (n && at) g.lineTo(at[0] * w, at[1] * h); g.stroke();
      if (n === 12) { for (i = 0; i < 6; i++) disc(g, (.36 + i * .06) * w, .5 * h, w * .012, BLUE); g.beginPath(); g.moveTo(.745 * w, .47 * h); g.lineTo(.8 * w, .485 * h); g.lineTo(.83 * w, .53 * h); g.lineTo(.745 * w, .53 * h); g.closePath(); g.fillStyle = SUN; g.fill(); }
      else D.forEach(function (d, i) { var x = d[0] * w, y = d[1] * h, nx = i === n; disc(g, x, y, nx ? 15 : 12, i < n ? VIO : nx ? SUN : "#fff", INK); g.fillStyle = i < n ? "#fff" : INK; g.font = "600 13px Text, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(i + 1, x, y + .5); }); g.restore();
    });
    var cap = el("p", "cap", "Each dot is something I do, or want to do.", box), p = el("div", "pick", null, box), step = el("button", "", "Join the next dot", p), again = el("button", "", "Start over", p); p.style.marginTop = "12px"; step.onclick = join; again.onclick = function () { n = 0; at = null; fly = 0; cancelAnimationFrame(raf); raf = 0; step.style.display = ""; big.textContent = "Start at dot 1 and join them up"; cap.textContent = "Each dot is something I do, or want to do."; s.paint(); };
    function join() { if (n > 11) return; big.innerHTML = "<b>" + D[n][2] + "</b>"; n++; if (n === 12) { at = null; step.style.display = "none"; big.innerHTML = "It was <b>a plane</b> all along"; cap.textContent = "On their own they're just dots. Learning to fly is on my list for 2027."; if (!calm) { t0 = performance.now() + 900; raf = requestAnimationFrame(tick); } } s.paint(); }
    function tick(now) { fly = Math.max(0, Math.min(1, (now - t0) / 3200)); if (fly === 1) fly = 0; s.paint(); raf = now < t0 + 3200 && n === 12 ? requestAnimationFrame(tick) : 0; }
    function near(e) { if (n > 11) return; at = s.at(e); var k = 0; while (n < 12 && k++ < 1 && Math.hypot((D[n][0] - at[0]) * s.w, (D[n][1] - at[1]) * s.h) < 24) join(); s.paint(); }
    s.c.addEventListener("pointermove", near); s.c.addEventListener("pointerdown", near); s.c.addEventListener("pointerleave", function () { at = null; s.paint(); }); if (document.fonts) document.fonts.ready.then(s.paint);
  })();
})();
