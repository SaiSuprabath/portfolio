/* The mouse is a dot pulling a short line. When it rests, the line curls into a small infinity.
   Off for touch, and for people who ask for less motion. */
(function () {
  "use strict";
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), path = document.createElementNS(ns, "path"), about = document.getElementById("about");
  svg.id = "tail"; svg.setAttribute("aria-hidden", "true"); svg.appendChild(path); document.body.appendChild(svg); document.documentElement.classList.add("pet");
  var N = 26, P = null, mx = 0, my = 0, moved = 0, run = false, quiet = false, link = false;
  function frame(now) {
    var rest = now - moved, curl = link ? 0 : Math.min(1, Math.max(0, (rest - 260) / 500)), i, d = "";
    P[0] = [mx, my];
    for (i = 1; i < N; i++) {
      var a = P[i - 1], b = P[i], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1, gap = 3.4;
      if (l > gap) { b[0] += dx / l * (l - gap) * .72; b[1] += dy / l * (l - gap) * .72; }
      if (curl) { var t = Math.PI / 2 + i / (N - 1) * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), q = 26 / (1 + s * s); b[0] += (mx + c * q - b[0]) * curl * .3; b[1] += (my + s * c * q - b[1]) * curl * .3; }
    }
    for (i = 0; i < N - 1; i++) { var u = P[i], v = P[i + 1]; d += i ? "Q" + u[0].toFixed(1) + " " + u[1].toFixed(1) + " " + ((u[0] + v[0]) / 2).toFixed(1) + " " + ((u[1] + v[1]) / 2).toFixed(1) : "M" + u[0].toFixed(1) + " " + u[1].toFixed(1); }
    path.setAttribute("d", d + "L" + P[N - 1][0].toFixed(1) + " " + P[N - 1][1].toFixed(1));
    svg.classList.toggle("on", !quiet && rest < (link ? 160 : 2600));
    if (rest < 3000) requestAnimationFrame(frame); else run = false;
  }
  addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; moved = performance.now();
    if (!P || !run) { P = []; for (var i = 0; i < N; i++) P.push([mx, my]); }
    quiet = !!(e.target.closest && e.target.closest(".toy, iframe, input")); // the games have the mouse to themselves
    link = !!(e.target.closest && e.target.closest("a, button, summary, p, h1, h2, li"));
    var h = about && about.open ? about : document.body; if (svg.parentNode !== h) h.appendChild(svg);
    if (!run) { run = true; requestAnimationFrame(frame); }
  }, { passive: true });
  document.addEventListener("mouseover", function (e) { if (e.target.tagName === "IFRAME") quiet = true; });
  document.addEventListener("mouseleave", function () { quiet = true; });
})();
