/* About and CV: one sheet over the line. Links to #about or #cv open it anywhere. */
(function () {
  "use strict";
  var d = document.getElementById("about"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, came = false;
  function which() { return location.hash === "#about" || location.hash === "#cv" ? location.hash.slice(1) : ""; }
  function show(w) { if (!d.open) d.showModal(); if (w === "cv") document.getElementById("cv").scrollIntoView({ behavior: "auto" }); else d.scrollTop = 0; }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#about"], a[href="#cv"]'), h = e.target.closest && e.target.closest('dialog a[href="#hello"]');
    if (h) { e.preventDefault(); came = false; d.close(); document.querySelector('.top a[href="#hello"]').click(); return; }
    if (!a) return; e.preventDefault(); var w = a.getAttribute("href"); if (location.hash !== w) { try { history.pushState(null, "", w); came = true; } catch (x) {} } show(w.slice(1));
  });
  d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  d.addEventListener("close", function () { if (!which()) return; if (came) { came = false; history.back(); } else try { history.replaceState(null, "", location.pathname + location.search); } catch (x) {} });
  addEventListener("popstate", function () { var w = which(); if (w) show(w); else if (d.open) d.close(); });
  if (which()) show(which());
})();
