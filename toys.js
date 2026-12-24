/* One small thing to play with at each stop. Numbers shown as results are real; samples say so. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById("toy-" + id); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var OPS = "#1f8a70", AI = "#f04e2b", SUN = "#ffcf3f", INK = "#2b1a4f", FAINT = "#d5d8e4";
  function el(tag, cls, html, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (tag === "button") e.type = "button"; if (parent) parent.appendChild(e); return e; }
  function arrive(id, fn) { document.getElementById(id).addEventListener("arrive", fn); }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function sheet(box, ratio, paint) {
    var c = el("canvas", "", null, box), g = c.getContext("2d"), o = { c: c, g: g, w: 0, h: 0, paint: function () { if (o.w) { g.setTransform(o.d, 0, 0, o.d, 0, 0); g.clearRect(0, 0, o.w, o.h); paint(o); } } };
    new ResizeObserver(function () { var w = c.clientWidth; if (!w) return; o.w = w; o.h = Math.round(w * ratio); o.d = Math.min(devicePixelRatio || 1, 2); c.style.height = o.h + "px"; c.width = o.w * o.d; c.height = o.h * o.d; o.paint(); }).observe(box); return o;
  }

  /* 708 meters */
  (function () {
    var box = $("energy"), cols = 36, n = 708, on = new Uint8Array(n), lit = 0;
    var s = sheet(box, .56, function (o) { var u = o.w / cols; for (var i = 0; i < n; i++) { o.g.beginPath(); o.g.arc((i % cols + .5) * u, (Math.floor(i / cols) + .5) * u, on[i] ? u * .36 : u * .17, 0, 7); o.g.fillStyle = on[i] ? (i % 13 === 0 ? SUN : OPS) : "#b4abcb"; o.g.fill(); } });
    s.c.style.cursor = "crosshair"; var cap = el("p", "cap", "Sweep across the meters to switch them on.", box);
    function light(x, y, r) { var u = s.w / cols, ch = 0; for (var i = 0; i < n; i++) if (!on[i]) { var dx = (i % cols + .5) * u - x, dy = (Math.floor(i / cols) + .5) * u - y; if (dx * dx + dy * dy < r * r) { on[i] = 1; lit++; ch = 1; } } if (ch) { s.paint(); cap.innerHTML = lit < n ? "<b>" + lit + "</b> of 708 on" : "<b>All 708 on.</b> Now you can see where the energy goes."; if (lit > n * .82 && lit < n) flood(); } }
    var fl = 0; function flood() { if (fl) return; fl = 1; var r = 0, t = setInterval(function () { r += s.w * .05; light(s.w / 2, s.h / 2, r); if (lit === n || r > s.w * 2) clearInterval(t); }, calm ? 1 : 30); }
    s.c.addEventListener("pointermove", function (e) { var b = s.c.getBoundingClientRect(); light(e.clientX - b.left, e.clientY - b.top, s.w * .055); });
    s.c.addEventListener("pointerdown", function (e) { var b = s.c.getBoundingClientRect(); light(e.clientX - b.left, e.clientY - b.top, s.w * .12); });
  })();

  /* 1,000 units */
  (function () {
    var box = $("defects"), r = rng(77), cols = 50, bad = [], v = 0; while (bad.length < 18) { var k = Math.floor(r() * 1000); if (bad.indexOf(k) < 0) bad.push(k); }
    var s = sheet(box, .41, function (o) { var u = o.w / cols, left = Math.round(18 - 16 * v); for (var i = 0; i < 1000; i++) { var b = bad.indexOf(i), isBad = b >= 0 && b < left, x = (i % cols + .5) * u, y = (Math.floor(i / cols) + .5) * u; o.g.fillStyle = isBad ? AI : "#c4bdd6"; o.g.beginPath(); isBad ? o.g.arc(x, y, u * .62, 0, 7) : o.g.roundRect(x - u * .2, y - u * .34, u * .4, u * .68, u * .2); o.g.fill(); } });
    var inp = el("input", "", null, box); inp.type = "range"; inp.min = 0; inp.max = 100; inp.value = 0; inp.setAttribute("aria-label", "Move from before the program to after it");
    el("div", "ends", "<span>Before</span><span>After</span>", box); var cap = el("p", "cap big", "", box);
    function set() { v = inp.value / 100; s.paint(); var d = Math.round(18 - 16 * v); cap.innerHTML = "<b>" + d + "</b> defects in 1,000 units"; } inp.oninput = set; set();
  })();

  /* The label */
  (function () {
    var box = $("label"), b = el("button", "tag", null, box), n = 17, r = rng(5), cells = "", st = 0;
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var c = function (a, z) { var i = x - a, j = y - z; return i >= 0 && j >= 0 && i < 5 && j < 5 ? (i === 0 || j === 0 || i === 4 || j === 4 || (i === 2 && j === 2) ? 1 : 0) : -1; }, f = Math.max(c(0, 0), c(12, 0), c(0, 12)); if (f === -1) f = r() > .52 ? 1 : 0; cells += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + INK + '" opacity="' + f + '"/>'; }
    b.innerHTML = '<svg viewBox="0 0 17 17" aria-hidden="true">' + cells + '</svg><span><span class="big"></span><small></small></span>';
    var T = [["Needs cleaning", "Mixer 04. Waiting for the team.", AI], ["Being cleaned", "Mixer 04. Started just now.", "#b98700"], ["Clean and ready", "Mixer 04. The label never moved.", OPS]], big = b.querySelector(".big"), sm = b.querySelector("small"), rects = b.querySelectorAll("rect");
    function show() { big.textContent = T[st][0]; big.style.color = T[st][2]; sm.textContent = T[st][1]; rects.forEach(function (q, i) { q.style.transitionDelay = calm ? "0s" : (i % 17 + Math.floor(i / 17)) * 9 + "ms"; q.style.fill = st === 2 ? OPS : INK; }); }
    b.onclick = function () { st = (st + 1) % 3; show(); }; show(); el("p", "cap", "Tap the label to do the job. (An illustration, not a real code.)", box);
  })();

  /* 19 ideas, tracked the way I ran the real portfolio: stage by stage */
  (function () {
    var box = $("ideas"), r = rng(31), G = ["#d8d4e3", "#e9e6f1", "#d9efdc", "#bfe5c0", "#9ad99b"], R = [], v = 0;
    for (var i = 0; i < 19; i++) R.push(i < 4 ? { a: i * .05, b: .62 + i * .1, top: 5 } : i === 9 || i === 14 ? { a: .1, b: .55, top: 1.4 + r() * 1.3, stop: 1 } : { a: i * .035, b: 1.1 + r() * .5, top: 5 });
    var s = sheet(box, .54, function (o) {
      var g = o.g, w = o.w, y0 = 26, hh = (o.h - y0) / 19; for (var k = 0; k < 5; k++) { g.fillStyle = G[k]; g.fillRect(k * w / 5, y0, w / 5 + 1, o.h - y0); }
      g.fillStyle = "#645a80"; g.font = "550 15px Text, sans-serif"; g.textBaseline = "top"; for (k = 0; k < 6; k++) { g.textAlign = k ? k === 5 ? "right" : "center" : "left"; g.fillText("IL" + k, k * w / 5, 2); }
      R.forEach(function (q, i) { var p = Math.max(0, Math.min(1, (v - q.a) / (q.b - q.a))) * q.top, y = y0 + (i + .5) * hh, x = Math.max(3, p / 5 * w), done = p >= 5, held = q.stop && v >= q.b; g.lineWidth = Math.max(3, hh * .34); g.lineCap = "butt"; g.strokeStyle = g.fillStyle = held ? AI : done ? OPS : "#4e2a84"; if (x > 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(x - 11, y); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 13, y - hh * .4); g.lineTo(x - 13, y + hh * .4); g.fill(); } if (held) g.fillRect(x, y - hh * .45, 4, hh * .9); });
    });
    var inp = el("input", "", null, box); inp.type = "range"; inp.min = 0; inp.max = 100; inp.value = 0; inp.setAttribute("aria-label", "Move through time"); el("div", "ends", "<span>Start</span><span>August 2025</span>", box); var cap = el("p", "big", "", box); el("p", "cap", "IL0 is an idea and IL5 is a result people can feel. I tracked the real portfolio in this style. The rows here are made up, but the four that finished are real.", box);
    function set() { v = inp.value / 100; s.paint(); var d = R.filter(function (q) { return q.top === 5 && v >= q.b; }).length; cap.innerHTML = d === 4 ? "<b>4 delivered</b>, 53,000 hours saved" : d ? "<b>" + d + "</b> delivered so far" : v ? "19 ideas on their way" : "Drag to move through time"; } inp.oninput = function () { touched = 1; set(); }; var touched = 0; inp.value = 48; set(); if (document.fonts) document.fonts.ready.then(s.paint);
    arrive("ideas", function () { if (touched || calm) return; var t0 = performance.now(); (function go(n) { if (touched) return; var p = Math.min(1, Math.max(0, n - t0) / 1600); inp.value = 48 * (1 - Math.pow(1 - p, 3)); set(); if (p < 1) requestAnimationFrame(go); })(t0); });
  })();

  /* Translator */
  (function () {
    var box = $("translator"), T = [["The line keeps stopping.", "Stops over 2 minutes, by cause and by shift."], ["We always run out of time on Mondays.", "Planned against actual output, by weekday."], ["That machine is acting up again.", "Drift from normal vibration, last 30 days."]], k = 0, side = 0;
    var c = el("button", "flip", '<span class="who"></span><span class="big"></span>', box), who = c.firstChild, big = c.lastChild, p = el("div", "pick", null, box); el("p", "cap", "Made-up examples. Tap the card to translate it.", box);
    function show() { who.textContent = side ? "What the data team needs" : "What the shop floor says"; big.textContent = side ? T[k][1] : "\u201c" + T[k][0] + "\u201d"; c.classList.toggle("data", !!side); }
    c.onclick = function () { side = 1 - side; if (calm || !c.animate) return show(); c.animate([{ transform: "perspective(900px) rotateX(0)" }, { transform: "perspective(900px) rotateX(90deg)" }], { duration: 150, easing: "ease-in" }).onfinish = function () { show(); c.animate([{ transform: "perspective(900px) rotateX(-90deg)" }, { transform: "perspective(900px) rotateX(0)" }], { duration: 200, easing: "ease-out" }); }; };
    var n = el("button", "", "Another one", p); n.onclick = function () { k = (k + 1) % T.length; side = 0; show(); }; show();
  })();

  /* ArkaEase: the real screens from the product document */
  (function () {
    var box = $("arkaease"), wrapper = el("div", "app", null, box), ph = el("button", "phone", null, wrapper), side = el("div", "", null, wrapper), T = [["Power is expensive now, and cheap in an hour.", "The app has already found the best time to heat the home."], ["One tap, and it's scheduled.", "It says what it will do and what it should save, so people can trust it."], ["The car charged itself overnight.", "It waited for the low price and was ready by morning."], ["Proof, every week.", "Savings and carbon, in plain numbers."]], k = 0;
    var im = T.map(function (t, i) { var m = el("img", "", null, ph); m.src = "img/arka" + (i + 1) + ".webp"; m.alt = "ArkaEase design, screen " + (i + 1) + ": " + t[0]; m.loading = "lazy"; return m; }), a = el("p", "big", "", side), b = el("p", "cap", "", side), p = el("div", "pick", null, side), d = T.map(function (t, i) { var q = el("button", "", i + 1, p); q.setAttribute("aria-label", "Screen " + (i + 1)); q.onclick = function () { set(i); }; return q; }); el("p", "cap", "Design screens with sample data.", side); ph.setAttribute("aria-label", "Next screen");
    function set(i) { k = i; im.forEach(function (m, j) { m.className = j === i ? "on" : ""; }); d.forEach(function (q, j) { q.setAttribute("aria-pressed", j === i); }); a.textContent = T[i][0]; b.textContent = T[i][1]; } ph.onclick = function () { set((k + 1) % T.length); }; set(0);
  })();

  /* Nexus: five delay agents feeding one forecast */
  (function () {
    var box = $("nexus"), F = [["Storm", .9, .8], ["Traffic", .4, .35], ["Busy port", 2.2, 1.2], ["Strike", 3, 2.4], ["Slow warehouse", .8, .4]], on = F.map(function () { return 0; }), m = 12, sd = .8, tm = 12, ts = .8, raf = 0;
    var p = el("div", "pick", null, box), b = F.map(function (f, i) { var q = el("button", "", f[0], p); q.onclick = function () { on[i] = 1 - on[i]; q.setAttribute("aria-pressed", !!on[i]); aim(); }; q.setAttribute("aria-pressed", "false"); return q; });
    var s = sheet(box, .42, function (o) {
      var g = o.g, base = o.h - 34, X = function (d) { return (d - 8) / 18 * o.w; }; g.beginPath(); g.moveTo(0, base); for (var i = 0; i <= 160; i++) { var d = 8 + i / 160 * 18, z = (d - m) / sd; g.lineTo(X(d), base - (base - 16) * Math.pow(.8 / sd, .55) * Math.exp(-z * z / 2)); } g.lineTo(o.w, base); g.closePath(); g.fillStyle = "rgba(240,78,43,.16)"; g.fill(); g.lineWidth = 4; g.strokeStyle = AI; g.stroke();
      g.fillStyle = INK; g.fillRect(0, base, o.w, 3); g.font = "500 15px Text, sans-serif"; g.fillStyle = "#645a80"; g.textBaseline = "top"; g.textAlign = "center"; [10, 14, 18, 22].forEach(function (d) { g.fillText("Day " + d, X(d), base + 11); });
      g.fillStyle = SUN; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(X(m), base, 9, 0, 7); g.fill(); g.stroke();
    }); s.c.style.marginTop = "18px";
    var cap = el("p", "big", "", box); el("p", "cap", "Give the shipment some trouble. Each button is one agent reporting a delay. (Sample numbers.)", box);
    function aim() { tm = 12; var v = .64; F.forEach(function (f, i) { if (on[i]) { tm += f[1]; v += f[2] * f[2]; } }); ts = Math.sqrt(v); cap.innerHTML = "Day <b>" + Math.round(tm) + "</b>, give or take " + (Math.round(ts * 1.6) < 2 ? "a day" : Math.round(ts * 1.6) + " days"); if (calm) { m = tm; sd = ts; s.paint(); } else if (!raf) raf = requestAnimationFrame(tick); }
    function tick() { m += (tm - m) * .12; sd += (ts - sd) * .12; s.paint(); raf = Math.abs(tm - m) + Math.abs(ts - sd) > .004 ? requestAnimationFrame(tick) : 0; } aim();
  })();

  /* Parity check */
  (function () {
    var box = $("agents"), q = el("div", "qa", '<div class="h"><span>Customer asks</span><span>Old</span><span>New</span><span></span></div>', box), R = [["Can I move my visit?", "Offers new dates", "Offers new dates"], ["Is my part in stock?", "Checks, then tells", "Checks, then tells"], ["When do you close?", "6 PM today", "9 PM today"], ["What will it cost?", "Gives a range", "Gives a range"]], rows = R.map(function (r) { return el("div", "", "<span>" + r[0] + "</span><span>" + r[1] + "</span><span>" + r[2] + "</span><i></i>", q); });
    var b = el("button", "btn", "Run the check", box), cap = el("p", "cap", "Made-up questions, to show the idea.", box), t;
    b.onclick = function () { clearInterval(t); var i = 0; rows.forEach(function (r) { r.className = ""; }); cap.textContent = "Checking…"; b.textContent = "Run it again"; rows[0].className = "now"; t = setInterval(function () { rows[i].className = R[i][1] === R[i][2] ? "ok" : "bad"; i++; if (rows[i]) rows[i].className = "now"; else { clearInterval(t); cap.innerHTML = "<b>One answer changed.</b> Better to find it here than on a live call."; } }, calm ? 1 : 520); };
  })();

  /* ECRS */
  (function () {
    var box = $("less"), p = el("div", "pick", null, box), s = el("div", "steps", null, box), cap = el("p", "cap", "", box), k = 0;
    var L = [["Get email", "Print email", "Type into sheet", "Check sheet", "Email manager", "Wait for reply", "Type into system", "Check system", "File the paper", "Tell customer"], ["Get email", "Type into sheet", "Check sheet", "Email manager", "Wait for reply", "Type into system", "Check system", "Tell customer"], ["Get email", "Type and check once", "Email manager", "Wait for reply", "Tell customer"], ["Get email", "Tell customer", "Type and check once", "Email manager", "Wait for reply"], ["Read request", "Tell customer", "Manager sees exceptions"]];
    var M = ["Eliminate", "Combine", "Rearrange", "Simplify"], W = ["Ten steps to answer one request. Press Eliminate.", "Two steps helped nobody, so they're gone.", "Entering and checking twice becomes once.", "The customer hears back first, not last.", "Three steps left. <b>Now</b> it's worth giving some to an AI agent."];
    var b = M.map(function (m, i) { var q = el("button", "", m, p); q.onclick = function () { if (i === k) { k++; move(); } }; return q; }), again = el("button", "", "Start over", p); again.onclick = function () { k = 0; show(); };
    function move() { [].forEach.call(s.children, function (c) { if (L[k].indexOf(c.textContent) < 0) c.className = "out"; }); setTimeout(show, calm ? 0 : 360); }
    function show() { s.innerHTML = ""; L[k].forEach(function (t) { el("span", k === 4 && t !== "Manager sees exceptions" ? "agent" : k && L[k - 1].indexOf(t) < 0 ? "new" : "", t, s); }); b.forEach(function (q, i) { q.disabled = i !== k; q.setAttribute("aria-pressed", i === k); }); again.style.display = k === 4 ? "" : "none"; cap.innerHTML = W[k] + (k ? "" : " (A made-up example.)"); } show();
  })();

  /* The server, layer by layer */
  (function () {
    var box = $("server"), s = el("div", "stack", null, box), T = [["Apps I build", "A newsletter archive, an alumni map, and soon a team of agents."], ["A small language model", "Llama 3.2, with 3 billion parameters. Small enough for this machine, good enough for everyday work."], ["Ubuntu Linux", "Always on, locked down, and reachable from my phone."], ["A 2018 gaming laptop", "8 GB of memory and a 4 GB graphics card. Its battery is dead, so it stays plugged in."]];
    var b = T.map(function (t, i) { var q = el("button", "", t[0] + "<span>" + t[1] + "</span>", s); q.setAttribute("aria-expanded", "false"); q.onclick = function () { var o = q.getAttribute("aria-expanded") === "true"; b.forEach(function (z) { z.setAttribute("aria-expanded", "false"); }); q.setAttribute("aria-expanded", !o); }; return q; }); b[3].setAttribute("aria-expanded", "true"); el("p", "cap", "Open it up, one layer at a time.", box);
  })();

  /* The archive pipeline */
  (function () {
    var box = $("tldr"), p = el("div", "pipe", null, box), o = el("div", "note", "", box), T = [["Fetch", "Get today's stories", "It collects the newsletter each day."], ["Guard", "Is this really new?", "Repeats and broken pages stop here."], ["Parse", "Pull out the useful parts", "Title, summary, link and date."], ["Store", "Put it where I can find it", "More than 1,500 stories so far."], ["Embed", "Turn meaning into numbers", "So a search for “cheaper AI” can find a story that never uses those words."]];
    var b = T.map(function (t, i) { var q = el("button", "", t[0], p); q.onclick = function () { set(i); }; return q; }), nx = el("button", "btn", "Send a story through", box), t;
    function set(i) { p.style.setProperty("--p", i / 4); b.forEach(function (q, j) { q.classList.toggle("on", j <= i); q.setAttribute("aria-pressed", j === i); }); o.innerHTML = '<p class="big">' + T[i][1] + '</p><p class="cap">' + T[i][2] + "</p>"; }
    nx.onclick = function () { clearInterval(t); var i = 0; set(0); t = setInterval(function () { set(++i); if (i > 3) clearInterval(t); }, 1500); }; b.forEach(function (q) { q.addEventListener("click", function () { clearInterval(t); }); }); set(0);
  })();

  /* Alumni map */
  (function () {
    var box = $("alumni"), F = ["Operations", "Product", "Data and AI", "Finance"], r = rng(9), P = [], want = 0, raf = 0;
    var p = el("div", "pick", null, box); p.style.marginBottom = "14px"; var b = F.map(function (t, i) { var q = el("button", "", t, p); q.onclick = function () { set(i); }; return q; });
    for (var i = 0; i < 120; i++) { var a = r() * 6.283; P.push({ f: i % 4, a: a, j: r(), x: .5, y: .5, tx: 0, ty: 0 }); }
    var s = sheet(box, .58, function (o) { P.forEach(function (q) { o.g.beginPath(); o.g.arc(q.x * o.w, q.y * o.h, q.f === want ? 6.5 : 4, 0, 7); o.g.fillStyle = q.f === want ? AI : "#c4bdd6"; o.g.fill(); }); o.g.beginPath(); o.g.arc(o.w / 2, o.h / 2, 11, 0, 7); o.g.fillStyle = SUN; o.g.fill(); o.g.lineWidth = 3; o.g.strokeStyle = INK; o.g.stroke(); });
    var cap = el("p", "cap", "", box);
    function aim() { P.forEach(function (q) { var R = q.f === want ? .11 + q.j * .16 : .33 + q.j * .15; q.tx = .5 + Math.cos(q.a) * R * .98; q.ty = .5 + Math.sin(q.a) * R; }); }
    function tick() { var m = 0; P.forEach(function (q) { var e = .06 + q.j * .07; q.x += (q.tx - q.x) * e; q.y += (q.ty - q.y) * e; m += Math.abs(q.tx - q.x); }); s.paint(); raf = m > .05 ? requestAnimationFrame(tick) : 0; }
    function set(k) { want = k; b.forEach(function (q, j) { q.setAttribute("aria-pressed", j === k); }); aim(); cap.textContent = "You're the yellow dot. The closest people work in " + F[k].toLowerCase().replace(" ai", " AI") + ". (Sample dots, not real people.)"; if (calm) { P.forEach(function (q) { q.x = q.tx; q.y = q.ty; }); s.paint(); } else if (!raf) raf = requestAnimationFrame(tick); } set(0);
  })();

  /* Shelf */
  (function () {
    var box = $("shelf"), row = el("div", "books", null, box), n = el("div", "note", "", box), r = rng(12), C = [[OPS, "#fff"], [INK, "#fff"], [SUN, INK], ["#c93a1b", "#fff"], ["#dcd0f4", INK]];
    var b = (window.READING || []).map(function (k, i) { var q = el("button", "", null, row); q.textContent = k.title.replace("The Almanack of ", "").replace(/—/g, " ").replace(/ {2,}/g, " "); q.setAttribute("aria-label", k.title); var c = C[(i * 2 + (i > 4 ? 1 : 0)) % 5]; q.style.setProperty("--c", c[0]); q.style.setProperty("--t", c[1]); q.style.setProperty("--h", 74 + r() * 16 + "%"); if (q.textContent.length > 20) q.style.setProperty("--h", "90%"); q.onclick = function () { set(i); }; return q; });
    function set(i) { var k = window.READING[i]; b.forEach(function (q, j) { q.setAttribute("aria-pressed", j === i); }); n.innerHTML = ""; el("p", "big", "", n).textContent = k.title; el("p", "", "", n).textContent = k.author + (k.status === "now" ? ", reading now" : k.type === "article" ? ", article" : ""); var t = el("p", "cap", "", n); t.style.color = INK; t.textContent = k.note; if (k.link) { var a = el("a", "", "Read it", n); a.href = k.link; a.target = "_blank"; a.rel = "noopener"; } } if (b.length) set(0);
  })();

  /* Calendar */
  (function () {
    var box = $("hello"), S = window.SITE || {}, w = el("div", "cal", null, box); if (/^https:\/\/calendar\.(google\.com|app\.google)\//.test(S.calendar || "")) { var l = 0; arrive("hello", load); document.getElementById("plain").addEventListener("click", load); function load() { if (l++) return; var f = el("iframe", "", null, w); f.src = S.calendar + (S.calendar.indexOf("?") < 0 ? "?gv=true" : ""); f.title = "Book a time with Sai"; var a = el("a", "", "Open the calendar in a new tab", w); a.href = S.calendar; a.target = "_blank"; a.rel = "noopener"; } return; }
    function chicago(d, hm) { var p = hm.split(":"), u = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), +p[0], +p[1]), s = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(u)).reduce(function (o, x) { o[x.type] = +x.value; return o; }, {}); return new Date(u + (u - Date.UTC(s.year, s.month - 1, s.day, s.hour, s.minute))); }
    var days = [], c = new Date(), t0 = new Date(Date.UTC(c.getFullYear(), c.getMonth(), c.getDate())); while (days.length < 5) { t0 = new Date(+t0 + 864e5); var md = (t0.getUTCMonth() + 1) * 100 + t0.getUTCDate(); if (t0.getUTCDay() % 6 && [101, 704, 1224, 1225, 1231].indexOf(md) < 0) days.push(t0); }
    var day = 0, time = -1; el("p", "big", "Pick a time", w); var d1 = el("div", "pick", null, w), d2 = el("div", "pick", null, w), cap = el("p", "", "", w); cap.style.color = "#645a80"; var a = el("a", "btn", "Send the invite", w); a.target = "_blank"; a.rel = "noopener";
    var db = days.map(function (d, i) { var q = el("button", "", d.toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }), d1); q.onclick = function () { day = i; draw(); }; return q; });
    var tb = (S.times || []).map(function (h, i) { var q = el("button", "", "", d2); q.onclick = function () { time = i; draw(); }; return q; });
    function iso(d) { return d.toISOString().replace(/[-:]|\.\d+/g, ""); }
    function draw() { db.forEach(function (q, i) { q.setAttribute("aria-pressed", i === day); }); tb.forEach(function (q, i) { q.textContent = chicago(days[day], S.times[i]).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); q.setAttribute("aria-pressed", i === time); });
      if (time < 0) { a.setAttribute("aria-disabled", "true"); a.removeAttribute("href"); cap.textContent = "Shown in your own time zone. Opens Google Calendar with me already invited."; } else { var s = chicago(days[day], S.times[time]); a.removeAttribute("aria-disabled"); a.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Chat with Sai") + "&dates=" + iso(s) + "/" + iso(new Date(+s + 18e5)) + "&add=" + encodeURIComponent(S.email) + "&details=" + encodeURIComponent("What would you like to talk about?"); cap.textContent = s.toLocaleString([], { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }) + " your time, for 30 minutes. I'll confirm by accepting."; } } draw();
  })();
})();
