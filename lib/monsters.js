// Monstruos nuevos y jefes, 4 cuadros cada uno. Los cinco originales siguen viviendo en art.js.
// Monsters.get(tipo, cuadro, golpeado) -> canvas
(function () {
  "use strict";
  const M = Math, mk = (w, h, body, detail, o) => Art.make(w, h, body, detail, o);
  const eyes = (P, x1, x2, y, c, s) => { for (const x of [x1, x2]) { P.rc(x, y, s || 2, s || 2, c); P.px(x, y, "#ffffff"); } };

  const DRAW = {
    arana: f => { const s = [0, 1, 0, -1][f];
      return mk(42, 32, P => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const k = i % 2 ? s : -s, y = 11 + i * 4, kx = 21 + d * (12 + (i === 1 ? 4 : 0)), ky = 2 + i * 9 + k; P.ln(21 + d * 5, y, kx, ky, "#7a4a98", 1); P.ln(kx, ky, kx + d * 4, ky + 8, "#7a4a98", 1); } P.el(21, 11, 8, 8, "#5c3472"); P.el(21, 21, 6, 5, "#4a2c5c"); },
        P => { eyes(P, 18, 23, 20, "#ff4030"); P.px(17, 18, "#ff4030"); P.px(25, 18, "#ff4030"); P.tri(18, 6, 24, 6, 21, 11, "#e04868"); P.tri(18, 16, 24, 16, 21, 11, "#e04868"); P.rc(19, 25, 1, 3, "#f4f0e0"); P.rc(23, 25, 1, 3, "#f4f0e0"); }); },
    lobo: f => { const s = [0, 2, 0, -2][f];
      return mk(38, 28, P => { const c = "#7c8094"; P.el(16, 15, 11, 7, c); P.el(27, 11, 7, 6, c); P.tri(23, 8, 25, 0, 28, 7, c); P.tri(29, 7, 33, 1, 33, 10, c); P.rc(31, 11, 6, 4, c); P.ln(7, 13, 1, 7 + s, c, 3); for (const [x, k] of [[9, s], [14, -s], [21, s], [25, -s]]) P.ln(x, 19, x + k, 26, "#5c6074", 3); },
        P => { eyes(P, 28, 31, 9, "#ffc020"); P.px(36, 11, "#181018"); P.rc(30, 15, 6, 1, "#181018"); P.px(32, 16, "#ffffff"); P.px(35, 16, "#ffffff"); }); },
    hongo: f => { const s = [0, 1, 2, 1][f];
      return mk(30, 32, P => { P.rc(10, 16, 10, 13, "#e8dcc0"); P.el(10, 29, 4, 2, "#c8bc9c"); P.el(20, 29, 4, 2, "#c8bc9c"); P.el(15, 11 + s, 13, 9 - s * .5, "#8a3ab0"); },
        P => { for (const [x, y] of [[8, 8], [17, 5], [22, 11], [12, 13]]) P.el(x, y + s, 2, 1.5, "#d8ff8a"); eyes(P, 11, 17, 21, "#1c1018"); P.rc(13, 25, 4, 1 + (s > 1), "#4a1c30"); }); },
    momia: f => { const s = [0, 1, 0, -1][f];
      return mk(28, 36, P => { const c = "#d8ceaa"; P.el(14, 10, 8, 8, c); P.rc(8, 16, 12, 12, c); P.rc(8 - s, 27, 5, 8, c); P.rc(15 + s, 27, 5, 8, c); P.ln(8, 19, 1, 21 + s, c, 3); P.ln(19, 19, 26, 19 - s, c, 3); },
        P => { for (let y = 6; y <= 32; y += 4) P.ln(8, y, 20, y + 2, "#9a8c68", 1); P.rc(9, 9, 11, 3, "#241c10"); eyes(P, 10, 16, 9, "#60ff90"); P.ln(24, 21, 26, 28, "#d8ceaa", 1); }); },
    orco: f => { const s = [0, 2, 0, -2][f];
      return mk(36, 38, P => { const c = "#5c9a4c"; P.rc(11 - s, 28, 5, 9, "#4a3424"); P.rc(20 + s, 28, 5, 9, "#4a3424"); P.el(18, 23, 10, 9, "#6a4a2c"); P.el(18, 11, 9, 8, c); P.tri(9, 9, 2, 5, 10, 14, c); P.tri(27, 9, 34, 5, 26, 14, c); P.ln(9, 20, 5, 29 + s, c, 4); P.ln(27, 20, 30, 27 - s, c, 4); P.ln(31, 28 - s, 32, 10 - s, "#6a4424", 3); P.el(32, 9 - s, 4, 6, "#8a94a8"); },
        P => { eyes(P, 13, 21, 9, "#ff3818", 3); P.rc(13, 15, 11, 2, "#1c2808"); P.rc(14, 13, 2, 3, "#f4efdc"); P.rc(21, 13, 2, 3, "#f4efdc"); P.rc(10, 24, 16, 2, "#c8a040"); }); },
    jabali: f => { const s = [0, 2, 0, -2][f];
      return mk(38, 28, P => { const c = "#8a5438"; P.el(17, 14, 13, 9, c); P.el(29, 16, 7, 7, c); P.tri(25, 11, 27, 4, 31, 10, c); for (let x = 7; x <= 24; x += 4) P.tri(x, 8, x + 4, 7, x + 1, 1, "#4a2c1c"); for (const [x, k] of [[8, s], [13, -s], [22, s], [26, -s]]) P.ln(x, 20, x + k, 26, "#5a3420", 3); },
        P => { eyes(P, 30, 30, 12, "#ff3020"); P.el(35, 18, 3, 3, "#d8906c"); P.ln(32, 21, 37, 14, "#f4f0e0", 2); }); },
    diablillo: f => { const w = [-5, -1, 4, 0][f];
      return mk(36, 34, P => { const c = "#d8442c"; for (const d of [-1, 1]) P.tri(18 + d * 5, 17, 18 + d * 17, 12 + w, 18 + d * 11, 24, "#8a1c28"); P.el(18, 14, 7, 7, c); P.tri(12, 10, 10, 1, 16, 8, "#f0d8a0"); P.tri(24, 10, 26, 1, 20, 8, "#f0d8a0"); P.el(18, 23, 5, 6, c); P.ln(15, 28, 13, 32, c, 2); P.ln(21, 28, 23, 32, c, 2); P.ln(18, 28, 27, 33, "#8a1c28", 1); },
        P => { eyes(P, 14, 20, 12, "#ffe040", 3); P.rc(15, 18, 7, 1, "#3a0810"); P.px(16, 19, "#ffffff"); P.px(20, 19, "#ffffff"); }); },
    golem: f => { const s = [0, 1, 0, -1][f];
      return mk(42, 42, P => { const c = "#8a8698"; P.rc(11, 31 - s, 8, 10 + s, c); P.rc(23, 31 + s, 8, 10 - s, c); P.el(21, 23, 13, 11, c); P.el(21, 9, 7, 6, "#9a96a8"); P.el(6, 25 + s, 5, 9, c); P.el(36, 25 - s, 5, 9, c); P.el(6, 34 + s, 6, 5, "#76728a"); P.el(36, 34 - s, 6, 5, "#76728a"); },
        P => { eyes(P, 17, 23, 8, "#50e8ff", 3); P.ln(14, 18, 20, 26, "#4c4860", 1); P.ln(28, 16, 24, 24, "#4c4860", 1); P.el(21, 24, 3, 3, "#50e8ff"); P.rc(8, 19, 5, 3, "#4a7c3a"); }); },
    escarabajo: f => { const s = [0, 1, 0, -1][f];
      return mk(32, 26, P => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P.ln(16 + d * 7, 11 + i * 4, 16 + d * 14, 13 + i * 5 + (i % 2 ? s : -s), "#2a3848", 2); P.el(16, 13, 10, 10, "#2890a0"); P.el(16, 21, 6, 4, "#2a3848"); P.ln(12, 23, 8, 25 + s, "#c8a040", 2); P.ln(20, 23, 24, 25 - s, "#c8a040", 2); },
        P => { P.ln(16, 4, 16, 19, "#105060", 1); eyes(P, 13, 18, 20, "#ff8020"); P.el(11, 8, 2.5, 3, "#80f0e0"); }); },
    ojo: f => { const s = [0, 1, 2, 1][f];
      return mk(30, 36, P => { for (let i = 0; i < 4; i++) P.ln(8 + i * 5, 22, 6 + i * 6 + (i % 2 ? s : -s), 33, "#8a4a7c", 2); P.el(15, 14, 12, 12, "#c86a9a"); },
        P => { P.el(15, 14, 8, 7, "#f4f0e8"); P.el(15, 14 + s - 1, 4, 4, "#30c060"); P.el(15, 14 + s - 1, 1.5, 3, "#08180c"); P.px(13, 12, "#ffffff"); P.ln(8, 9, 11, 11, "#c83048", 1); P.ln(22, 19, 19, 17, "#c83048", 1); }); },
    espectro: f => { const u = [0, 1, 2, 1][f];
      return mk(34, 40, P => { const c = "#3a2c5c"; P.el(17, 13 + u, 9, 10, c); P.tri(8, 16 + u, 26, 16 + u, 17 + (f - 1.5), 38, c); P.tri(9, 18, 14, 18, 7, 33 + u, c); P.tri(20, 18, 25, 18, 28, 33 - u, c); P.ln(10, 19 + u, 3, 25, c, 3); P.ln(24, 19 + u, 31, 25, c, 3); },
        P => { P.el(17, 13 + u, 5, 6, "#0c0618"); eyes(P, 14, 19, 12 + u, "#b060ff"); P.ln(3, 25, 1, 29, "#d8d0f0", 1); P.ln(31, 25, 33, 29, "#d8d0f0", 1); }, { line: "#7a5ab8" }); },
    gargola: f => { const w = [-8, -2, 6, -1][f];
      return mk(46, 36, P => { const c = "#6c7490"; for (const d of [-1, 1]) { P.tri(23 + d * 5, 16, 23 + d * 22, 9 + w, 23 + d * 14, 25, "#545c78"); P.ln(23 + d * 4, 14, 23 + d * 22, 9 + w, c, 2); } P.el(23, 20, 8, 9, c); P.el(23, 10, 7, 6, c); P.tri(17, 8, 15, 0, 21, 6, c); P.tri(29, 8, 31, 0, 25, 6, c); P.rc(17, 27, 4, 7, c); P.rc(25, 27, 4, 7, c); },
        P => { eyes(P, 19, 25, 9, "#ffb020", 3); P.rc(20, 14, 7, 2, "#181c2c"); P.ln(20, 18, 24, 25, "#3c445c", 1); }); },
    lava: f => { const s = [0, 1, 2, 1][f];
      return mk(34, 28, P => { P.el(17, 19 + s * .5, 13 + s, 8 - s * .6, "#c83818"); P.el(17, 14 + s, 9, 8 - s * .5, "#c83818"); for (const x of [8, 17, 25]) P.tri(x - 3, 11 + s, x + 3, 11 + s, x, 2 + (x === 17 ? 0 : 4) - s, "#ff8a1a"); },
        P => { for (const [x, y] of [[9, 18], [22, 22], [26, 17], [13, 23]]) P.el(x, y, 2, 1.4, "#ffd24a"); eyes(P, 12, 20, 15 + s, "#fff6c0", 3); P.rc(14, 21, 7, 2, "#3a0c04"); }); },
    demonio: f => { const s = [0, 2, 0, -2][f];
      return mk(46, 46, P => { const c = "#9a2438"; for (const d of [-1, 1]) P.tri(23 + d * 8, 20, 23 + d * 22, 6 + s, 23 + d * 19, 30, "#3a1424"); P.rc(14 - s, 33, 7, 12, c); P.rc(25 + s, 33, 7, 12, c); P.el(23, 26, 12, 11, c); P.el(23, 12, 9, 8, c); for (const d of [-1, 1]) { P.ln(23 + d * 6, 7, 23 + d * 13, 4, "#e8d8b0", 3); P.ln(23 + d * 13, 4, 23 + d * 12, 0, "#e8d8b0", 2); P.ln(23 + d * 10, 22, 23 + d * 16, 33 + d * s, c, 5); } },
        P => { eyes(P, 18, 26, 10, "#ffe040", 3); P.rc(18, 16, 11, 3, "#24040c"); for (const x of [19, 23, 27]) P.px(x, 16, "#ffffff"); P.ln(23, 21, 23, 33, "#5a0c20", 1); P.el(23, 27, 3, 3, "#ff8a1a"); }); },
    // ---------- jefes propios ----------
    dragon: f => { const w = [-10, -3, 7, -2][f], u = f % 2;
      return mk(84, 68, P => { const c = "#b82c2c", d = "#7a1420";
          for (const s of [-1, 1]) { P.tri(42 + s * 10, 28, 42 + s * 41, 10 + w, 42 + s * 30, 44, d); P.ln(42 + s * 8, 26, 42 + s * 41, 10 + w, c, 3); P.ln(42 + s * 20, 22 + w * .4, 42 + s * 30, 44, c, 2); }
          P.el(42, 42 + u, 17, 16, c); P.el(42, 22 + u, 13, 11, c); P.el(42, 30 + u, 8, 6, c); P.rc(28, 53, 9, 12, d); P.rc(47, 53, 9, 12, d); P.ln(52, 50, 74, 63, c, 6);
          for (const s of [-1, 1]) { P.tri(42 + s * 6, 14, 42 + s * 18, 2, 42 + s * 13, 18, "#f0d8a0"); } },
        P => { eyes(P, 35, 46, 18 + u, "#ffe040", 4); P.el(39, 28 + u, 1.5, 1.5, "#24040c"); P.el(46, 28 + u, 1.5, 1.5, "#24040c"); P.rc(36, 31 + u, 13, 2, "#24040c"); for (const x of [37, 41, 45]) P.px(x, 33 + u, "#ffffff"); for (let y = 37; y <= 53; y += 4) P.rc(36, y + u, 13, 2, "#e8a840"); }); }
  };

  // jefes que son un monstruo agrandado con su corona o su arma
  const BIG = {
    reina: ["arana", 2, (g, w) => { g.fillStyle = "#f0c040"; for (const x of [-8, -2, 4]) g.fillRect(w / 2 + x, 4, 4, 9); g.fillRect(w / 2 - 8, 10, 16, 5); }],
    lich: ["esqueleto", 2.1, (g, w) => { g.fillStyle = "#7a2ac0"; for (const x of [-12, -3, 6]) g.fillRect(w / 2 + x, 2, 5, 12); g.fillRect(w / 2 - 12, 11, 23, 5); g.fillStyle = "#60ffb0"; g.fillRect(w / 2 - 2, 12, 4, 4); }],
    coloso: ["golem", 1.9, (g, w) => { g.fillStyle = "#ff8a1a"; for (const [x, y] of [[-20, 30], [12, 28], [-3, 46]]) g.fillRect(w / 2 + x, y, 7, 4); }],
    segador: ["espectro", 2.2, (g, w, h) => { g.fillStyle = "#6a4424"; g.fillRect(w - 14, 14, 4, h - 26); g.fillStyle = "#d8e0f0"; g.fillRect(w - 34, 10, 24, 5); g.fillRect(w - 40, 15, 12, 4); }]
  };
  function build(kind, frame) {
    if (DRAW[kind]) return DRAW[kind](frame);
    const [base, k, extra] = BIG[kind], im = get(base, frame), c = document.createElement("canvas");
    c.width = M.round(im.width * k); c.height = M.round(im.height * k); const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    g.drawImage(im, 0, 0, c.width, c.height); extra(g, c.width, c.height); return c;
  }
  const OLD = { slime: 1, murcielago: 1, esqueleto: 1, fantasma: 1, ogro: 1 }, cache = {};
  const white = im => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); return c; };
  function get(kind, frame, flash) {
    if (OLD[kind]) return Art.monster(kind, frame, flash);
    const key = kind + frame + (flash ? "f" : "");
    return cache[key] || (cache[key] = flash ? white(get(kind, frame)) : build(kind, frame));
  }
  window.Monsters = { get };
})();
