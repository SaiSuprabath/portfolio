/* One picture under each story. Photos are mine; drawings are drawn here, in code. */
(function () {
  "use strict";
  var INK = "#2b1a4f", LAV = "#cbb9ee", PALE = "#ebe4f8", SUN = "#ffcf3f", OPS = "#1f8a70", AI = "#f04e2b", VIO = "#6a3fb5", BLUE = "#1673c4";
  function r(x, y, w, h, f, q, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q || 0) + '" fill="' + f + '" ' + (more || "") + "/>"; }
  function c(x, y, q, f, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="' + f + '" ' + (more || "") + "/>"; }
  function p(d, s, w, more) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" ' + (more || "") + "/>"; }
  function f(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
  function t(x, y, s, a, fill) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "middle") + '"' + (fill ? ' style="fill:' + fill + '"' : "") + ">" + s + "</text>"; }
  function rep(n, fn) { var o = ""; for (var i = 0; i < n; i++) o += fn(i); return o; }
  var EDGE = 'stroke="' + INK + '" stroke-width="3"';
  function qr(x, y, u) { var a = "1110111100101010110111010001011101111000111010110".split(""), o = r(x - u, y - u, u * 9, u * 9, "#fff", 2, EDGE); a.forEach(function (v, i) { if (+v) o += r(x + i % 7 * u, y + Math.floor(i / 7) * u, u + .3, u + .3, INK); }); return o; }
  function bottle(x, y, fill, turn) { return '<g transform="translate(' + x + " " + y + ") rotate(" + (turn || 0) + ')">' + r(-8, -58, 16, 12, INK, 2) + f("M-8 -46 h16 q9 5 9 16 v26 q0 4 -4 4 h-26 q-4 0 -4 -4 v-26 q0 -11 9 -16z", fill) + r(-17, -26, 34, 13, "#fff") + "</g>"; }

  var D = {
    energy: function () {
      var src = [[52, 96], [106, 70], [170, 112], [238, 58], [296, 104]];
      return r(28, 112, 50, 84, LAV, 8) + r(86, 86, 42, 110, "#b9a5e0", 21) + r(146, 128, 60, 68, LAV) + f("M146 128 l20 -18 v18 l20 -18 v18 l20 -18 v18z", LAV) + r(228, 74, 20, 122, "#b9a5e0") + r(268, 120, 58, 76, LAV, 8) +
        src.map(function (q, i) { return p("M" + q[0] + " " + (q[1] + 24) + " V" + (22 + i * 9) + " H" + (400 - i * 0) + " L" + 424 + " " + (72 + i * 12), OPS, 3) + c(q[0], q[1] + 28, 8, SUN, EDGE); }).join("") +
        r(420, 44, 152, 112, "#fff", 10, 'stroke="' + INK + '" stroke-width="5"') + p("M440 72 l22 10 20 -6 22 24 22 4 26 26", OPS, 5) + p("M482 158 v26 M456 186 h80 M510 158 v26", INK, 5) + p("M16 197 H584", INK, 3);
    },
    translator: function () {
      return r(24, 92, 128, 100, LAV, 10) + r(44, 112, 42, 34, "#fff", 4) + c(120, 129, 15, "#fff") + p("M120 129 l8 -8", AI, 4) + r(40, 164, 96, 10, "#b9a5e0", 5) + f("M60 20 h96 a12 12 0 0 1 12 12 v28 a12 12 0 0 1 -12 12 h-60 l-14 14 v-14 h-22 a12 12 0 0 1 -12 -12 v-28 a12 12 0 0 1 12 -12z", INK) + p("M74 46 q8 -16 16 0 t16 0 t16 0 t16 0", "#fff", 4) +
        p("M176 128 C220 60 250 60 272 104", OPS, 4, 'stroke-dasharray="1 10"') + p("M328 104 C350 60 380 60 420 100", OPS, 4, 'stroke-dasharray="1 10"') + f("M258 194 v-26 a42 42 0 0 1 84 0 v26z", "#4e2a84") + c(300, 98, 25, SUN, EDGE) +
        r(430, 40, 146, 152, "#fff", 8, EDGE) + r(430, 40, 146, 30, OPS, 8) + rep(4, function (i) { return p("M430 " + (100 + i * 23) + " h146", LAV, 2) + r(444, 81 + i * 23, 50, 9, LAV, 4) + r(512, 81 + i * 23, [44, 26, 50, 34][i], 9, i === 2 ? AI : "#8fcdb9", 4); }) + p("M16 194 H414", INK, 3);
    },
    defects: function () {
      return p("M20 160 H580", INK, 4) + r(20, 160, 560, 26, LAV, 13) + rep(12, function (i) { return c(42 + i * 47, 173, 6, INK); }) + rep(10, function (i) { return i === 6 ? "" : bottle(56 + i * 54, 158, i % 2 ? "#8fcdb9" : OPS); }) + p("M380 0 V34 M380 34 q-24 4 -26 28 M380 34 q24 4 26 28", INK, 5) + bottle(380, 116, AI, 14);
    },
    label: function () {
      var st = [[-9, "#fff"], [7, SUN], [-4, "#fff"], [12, "#f7b8a8"], [-2, "#fff"]];
      return r(46, 36, 180, 158, LAV, 20) + rep(5, function (i) { return '<g transform="translate(' + (70 + i * 14) + " " + (56 + i * 17) + ") rotate(" + st[i][0] + ')">' + r(0, 0, 92, 48, st[i][1], 3, 'stroke="' + INK + '" stroke-width="2.5"') + p("M12 16 q8 -8 14 0 t14 0 t14 0 t14 0 M12 32 q8 -7 14 0 t14 0 t14 0", INK, 2.5) + "</g>"; }) +
        p("M256 116 H326 M308 98 l20 18 -20 18", INK, 5) + r(368, 36, 180, 158, LAV, 20) + qr(428, 82, 8.5) + p("M16 195 H584", INK, 3);
    },
    ideas: function () { return rep(25, function (i) { var x = 28 + i % 13 * 42, y = 30 + Math.floor(i / 13) * 88; return r(x, y, 34, 70, i < 25 ? OPS : LAV, 5) + rep(12, function (k) { return r(x + 6 + k % 3 * 8, y + 12 + Math.floor(k / 3) * 13, 5.4, 8, "#fff", 1.5); }); }); },
    nexus: function () {
      var a = ["Weather", "Traffic", "Ports", "Events", "Warehouse"];
      return a.map(function (n, i) { var x = 58 + i * 121; return p("M" + x + " 52 C" + x + " 88 300 70 300 104", AI, 3) + c(x, 44, 12, "#fff", 'stroke="' + AI + '" stroke-width="4"') + t(x, 22, n); }).join("") + c(300, 112, 17, SUN, EDGE) + t(326, 118, "One forecast", "start") +
        r(0, 192, 330, 48, "#8fb9e4") + p("M0 192 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0", "#fff", 3) + f("M40 176 h180 l-18 30 h-146z", INK) + r(62, 154, 28, 22, AI) + r(92, 154, 28, 22, SUN) + r(122, 154, 28, 22, "#b9a5e0") + r(77, 132, 28, 22, "#b9a5e0") + r(107, 132, 28, 22, AI) + r(176, 144, 30, 32, "#fff", 2, EDGE) +
        r(330, 192, 270, 48, LAV) + r(372, 156, 62, 30, AI, 3) + f("M438 164 h20 l12 13 v9 h-32z", INK) + c(390, 190, 8, INK) + c(420, 190, 8, INK) + c(456, 190, 8, INK) + f("M508 192 v-42 l40 -20 40 20 v42z", "#fff") + p("M508 192 v-42 l40 -20 40 20 v42 M528 192 v-28 h40 v28", INK, 3);
    },
    agents: function () {
      var h = [18, 40, 64, 30, 52, 78, 44, 22, 58, 34, 70, 48, 26, 60, 36, 74, 50, 28, 44, 62, 30, 54, 20, 40, 26];
      return t(28, 32, "Old", "start") + t(28, 218, "New", "start") + h.map(function (v, i) { var x = 30 + i * 22, odd = i > 13 && i < 17, w = odd ? v * .35 : v; return r(x, 112 - v, 12, v, VIO, 6) + r(x, 128, 12, w, odd ? AI : "#b9a5e0", 6); }).join("") + r(326, 26, 82, 188, "none", 12, 'stroke="' + AI + '" stroke-width="3.5" stroke-dasharray="2 9" stroke-linecap="round"');
    },
    less: function () { return p("M24 120 C60 10 150 20 130 110 S50 220 90 200 S230 30 180 60 S70 100 150 170 S260 190 226 90 S120 60 200 130 S290 180 330 120 L540 120", INK, 6) + c(24, 120, 11, "#fff", EDGE) + c(376, 120, 11, "#fff", EDGE) + c(456, 120, 11, "#fff", EDGE) + c(548, 120, 18, AI, EDGE); },
    server: function () {
      return c(520, 48, 24, SUN) + c(510, 42, 22, PALE) + r(74, 58, 196, 122, INK, 12) + r(86, 70, 172, 98, "#fff", 4) + p("M104 94 l12 9 -12 9 M126 114 h22", AI, 5) + r(104, 130, 96, 9, LAV, 4) + r(104, 146, 60, 9, LAV, 4) + r(48, 180, 248, 16, "#4e2a84", 8) + p("M48 188 C20 188 22 224 0 224", INK, 4) +
        p("M312 126 C350 70 390 70 428 118", AI, 4, 'stroke-dasharray="1 11"') + r(438, 74, 74, 124, INK, 13) + r(446, 86, 58, 98, "#fff", 4) + r(454, 96, 42, 12, SUN, 4) + r(454, 116, 42, 8, LAV, 4) + r(454, 130, 30, 8, LAV, 4) + r(454, 150, 42, 8, LAV, 4);
    },
    tldr: function () {
      return r(28, 78, 122, 84, "#fff", 8, EDGE) + p("M30 84 l59 44 59 -44", INK, 3) + p("M168 120 h44 M200 106 l14 14 -14 14", INK, 4) + rep(5, function (i) { var x = 232 + i * 13, y = 112 - i * 17; return r(x, y, 130, 72, "#fff", 8, EDGE) + r(x + 14, y + 14, 74, 9, i === 4 ? AI : LAV, 4) + (i === 4 ? r(x + 14, y + 32, 100, 7, LAV, 3) + r(x + 14, y + 46, 82, 7, LAV, 3) : ""); }) +
        p("M432 120 h30 M450 106 l14 14 -14 14", INK, 4) + r(480, 26, 92, 184, INK, 15) + r(489, 40, 74, 154, "#fff", 5) + r(507, 52, 48, 24, AI, 8) + r(497, 86, 54, 50, PALE, 8) + r(505, 96, 38, 6, "#b9a5e0", 3) + r(505, 108, 32, 6, "#b9a5e0", 3) + r(505, 120, 20, 6, AI, 3);
    },
    alumni: function () { var n = ["Operations", "Product", "Data and AI", "Finance"], y = [36, 94, 152, 208]; return n.map(function (k, i) { var on = i === 1, d = "M44 122 C150 122 170 " + y[i] + " 280 " + y[i] + " H430"; return p(d, on ? AI : "#b9a5e0", on ? 6 : 4) + [280, 356, 430].map(function (x) { return c(x, y[i], on ? 9 : 7, on ? SUN : "#fff", on ? EDGE : 'stroke="#b9a5e0" stroke-width="3"'); }).join("") + t(454, y[i] + 6, k, "start"); }).join("") + c(44, 122, 17, SUN, EDGE); },
    open: function () {
      var w = [[0, 120, 1], [104, 96, 0], [176, 150, 0], [300, 108, 1], [392, 76, 0]];
      return rep(7, function (i) { return p("M" + (112 + i * 78) + " 16 V224", PALE, 2); }) + w.map(function (q, i) { var y = 24 + i * 42; return (q[2] ? c(56, y + 14, 14, SUN, EDGE) : r(42, y, 28, 28, VIO, 7, EDGE) + c(51, y + 14, 3, "#fff") + c(61, y + 14, 3, "#fff")) + r(112 + q[0], y, q[1], 28, q[2] ? SUN : VIO, 7) + (w[i + 1] ? p("M" + (112 + q[0] + q[1]) + " " + (y + 14) + " h7 v28", INK, 2.5) : ""); }).join("");
    },
    shelf: function () { return [["The Innovator's Dilemma", 380, 40, INK, "#fff"], ["Getting to Yes", 300, 74, SUN, INK], ["Range", 340, 52, VIO, "#fff"], ["The Selfish Gene", 410, 28, OPS, "#fff"], ["The Psychology of Money", 360, 62, "#c93a1b", "#fff"]].map(function (b, i) { var y = 26 + i * 37; return r(b[2] + 40, y, b[1], 35, b[3], 4) + t(b[2] + 60, y + 23, b[0], "start", b[4]); }).join("") + p("M30 213 H570", INK, 4); },
    tabletennis: function () { return p("M64 150 H536", BLUE, 14) + p("M120 156 V214 M480 156 V214", INK, 5) + p("M300 143 V112", INK, 4) + p("M92 96 Q160 60 214 141 Q300 14 398 141 Q450 66 508 80", INK, 3, 'stroke-dasharray="1 10"') + c(508, 80, 10, SUN, EDGE) + '<g transform="rotate(24 76 108)">' + r(70, 128, 12, 34, INK, 5) + c(76, 104, 28, AI) + '</g><g transform="rotate(-24 528 92)">' + r(522, 112, 12, 34, INK, 5) + c(528, 88, 28, INK) + "</g>"; },
    yatra: function () { // 21 people, one colour for each of the 8 states
      var K = [AI, SUN, OPS, VIO, BLUE, "#e58fb8", "#7fc6b3", "#c98a4b"], k = 0;
      return p("M0 204 H600", INK, 4) + rep(24, function (i) { return p("M" + (12 + i * 25) + " 204 v10", INK, 4); }) + rep(3, function (j) { var x = 8 + j * 176; return r(x, 82, 166, 96, j % 2 ? "#4e2a84" : INK, 10) + r(x, 158, 166, 8, SUN) + rep(7, function (i) { var y = i < 4 ? 98 : 128, wx = i < 4 ? x + 12 + i * 37 : x + 30 + (i - 4) * 37, c0 = K[k++ % 8]; return r(wx, y, 28, 24, "#fff", 4) + c(wx + 14, y + 11, 6, c0) + f("M" + (wx + 4) + " " + (y + 24) + " a10 8 0 0 1 20 0z", c0); }) + c(x + 34, 188, 12, INK) + c(x + 132, 188, 12, INK) + (j ? r(x - 10, 164, 10, 5, INK) : ""); }) +
        r(526, 164, 10, 5, INK) + f("M536 178 V92 h34 q22 26 26 86z", AI) + f("M548 104 h18 q9 12 13 26 h-31z", "#fff") + c(556, 188, 12, INK) + p("M548 78 q-16 -18 -36 -10 M548 78 q-30 -40 -68 -28", LAV, 7);
    },
    movies: function () {
      return '<path d="M196 104 L600 8 V232 L196 132z" fill="#ffcf3f" opacity=".38"/>' + r(64, 92, 116, 78, INK, 10) + f("M180 104 l22 -8 v44 l-22 -8z", INK) + c(92, 60, 34, LAV, EDGE) + c(158, 66, 26, LAV, EDGE) + [0, 1, 2, 3, 4].map(function (i) { var a = i * 1.2566; return c(92 + Math.cos(a) * 18, 60 + Math.sin(a) * 18, 5.5, INK) + c(158 + Math.cos(a) * 13, 66 + Math.sin(a) * 13, 4.5, INK); }).join("") + c(120, 130, 13, AI) + p("M96 172 L72 222 M148 172 L172 222", INK, 6) +
        f("M430 128 h84 l-12 94 h-60z", "#fff") + rep(3, function (i) { return f("M" + (442 + i * 26) + " 128 h13 l" + (-2 - i * 1.2 + 1) + " 94 h-9z", AI); }) + p("M430 128 h84 l-12 94 h-60z", INK, 3) + [[440, 120], [458, 108], [478, 114], [496, 106], [506, 121], [470, 94], [488, 92]].map(function (q) { return c(q[0], q[1], 12, "#fff", EDGE); }).join("");
    },
    badminton: function () {
      return '<g transform="rotate(38 130 120)">' + r(125, 150, 10, 104, INK, 5) + '<ellipse cx="130" cy="92" rx="46" ry="60" fill="#fff" stroke="' + INK + '" stroke-width="7"/>' + rep(6, function (i) { return p("M" + (100 + i * 12) + " " + (46 + Math.abs(i - 2.5) * 5) + " V" + (138 - Math.abs(i - 2.5) * 5), LAV, 2); }) + rep(8, function (i) { return p("M" + (92 + Math.abs(i - 3.5) * 3) + " " + (50 + i * 12) + " H" + (168 - Math.abs(i - 3.5) * 3), LAV, 2); }) + "</g>" +
        p("M214 84 C330 -10 452 10 494 92", BLUE, 4, 'stroke-dasharray="1 11"') + '<g transform="translate(504 116) rotate(-16)">' + f("M-10 12 h20 l18 -52 h-56z", "#fff") + p("M-10 12 L-28 -40 M0 12 V-42 M10 12 L28 -40 M-21 -20 H21 M-28 -40 H28", INK, 3) + f("M-11 12 h22 v6 a11 11 0 0 1 -22 0z", SUN) + p("M-11 12 h22 v6 a11 11 0 0 1 -22 0z", INK, 3) + "</g>" + p("M330 214 H584", INK, 3);
    }
  };
  var CAP = {
    energy: "Every meter reports to one screen.", translator: "Where I sat: between the machines and the data.", defects: "Find it, lift it out, then fix the reason.", label: "Before, a sticker for every change. After, one label.",
    ideas: "53,000 hours is about 25 years of one person's full-time work.", nexus: "Five agents watch. The rest agree on one date.", agents: "The same call, handled by both versions. I look for the gap.", less: "First untangle it. Then hand it over.",
    server: "Always on, and I can reach it from my phone.", tldr: "From my inbox to an answer.", alumni: "One program, many paths.", yatra: "My group: 21 people from 8 states, with no first language in common.", open: "Circles are people, squares are AI agents. One plan for both.", shelf: "Next on the pile."
  };
  var PHOTO = {
    turn: ["skyline", "Chicago, seen from campus.", "Lake Michigan under summer clouds with the Chicago skyline on the horizon"],
    arkaease: ["arka-notes", "Notes from my user interviews.", "Sticky notes from user interviews in yellow, purple and green groups"],
    plans: ["campus-sunset", "Northwestern at sunset, June 2026.", "Red and gold sunset over dark campus buildings and a church tower"],
    customers: ["lagoon", "Fog on the campus lagoon, March 2026.", "Campus buildings and trees reflected in a still, misty lagoon"],
    wearables: ["campus-lake", "Campus, the lake, and Chicago in the distance.", "View over the campus lagoon and Lake Michigan to the Chicago skyline"],
    outside: ["hike", "Me on a monsoon hike, July 2024.", "Suprabath in a raincoat on a narrow green ridge with mist in the valley"],
    photos: ["sails", "Sailboats on Lake Michigan, October 2026.", "A row of white sailboats on the horizon behind breaking waves"],
    beginner: ["dusk", "The lake shore, one December evening.", "Crescent moon and a pink sunset reflected in icy water"]
  };
  Object.keys(D).concat(Object.keys(PHOTO)).forEach(function (id) {
    var say = document.querySelector("#" + id + " .say"); if (!say) return; var e = document.createElement("figure"), ph = PHOTO[id]; e.className = "pic";
    e.innerHTML = ph ? '<img src="img/' + ph[0] + '.webp" width="1100" height="440" loading="lazy" alt="' + ph[2] + '" />' : '<svg viewBox="0 0 600 240" aria-hidden="true">' + D[id]() + "</svg>";
    var cap = ph ? ph[1] : CAP[id]; if (cap) { var q = document.createElement("figcaption"); q.textContent = cap; e.appendChild(q); } say.appendChild(e);
  });
})();
