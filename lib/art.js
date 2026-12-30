// Arte propio generado por código: monstruos animados, bosque, ruinas, suelo e íconos.
// Cada dibujo se arma con formas simples; finish() le pone luz arriba-izquierda, sombra abajo-derecha y contorno.
(function () {
  "use strict";
  const M = Math, TAU = M.PI * 2;
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => M.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const hash = (x, y) => { const v = M.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - M.floor(v); };

  function make(w, h, body, detail, opts) {
    const o = opts || {}, grid = new Array(w * h).fill(null);
    const set = (x, y, c) => { x = M.round(x); y = M.round(y); if (x >= 0 && y >= 0 && x < w && y < h) grid[y * w + x] = c; };
    const P = {
      px: set,
      rc: (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x + i, y + j, c); },
      el: (cx, cy, rx, ry, c) => { for (let y = M.floor(cy - ry); y <= cy + ry; y++) for (let x = M.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c); },
      ln: (x0, y0, x1, y1, c, th) => { const n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))) || 1, t = th || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) set(x + a, y + b, c); } },
      tri: (ax, ay, bx, by, cx, cy, c) => {
        const s = (px, py, qx, qy, rx, ry) => (px - rx) * (qy - ry) - (qx - rx) * (py - ry);
        for (let y = M.floor(M.min(ay, by, cy)); y <= M.max(ay, by, cy); y++) for (let x = M.floor(M.min(ax, bx, cx)); x <= M.max(ax, bx, cx); x++) {
          const d1 = s(x, y, ax, ay, bx, by), d2 = s(x, y, bx, by, cx, cy), d3 = s(x, y, cx, cy, ax, ay);
          if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) set(x, y, c);
        }
      }
    };
    body(P);
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? null : grid[y * w + x], out = grid.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y);
      if (c) {
        if (!at(x, y - 1) || !at(x - 1, y)) out[y * w + x] = mix(c, "#fff4d0", 0.34);
        else if (!at(x, y + 1) || !at(x + 1, y) || !at(x, y + 2) || !at(x + 2, y)) out[y * w + x] = mix(c, "#140a30", 0.34);
      } else if (o.outline !== false && (at(x, y - 1) || at(x, y + 1) || at(x - 1, y) || at(x + 1, y))) out[y * w + x] = o.line || "#120a1c";
    }
    grid.splice(0, grid.length, ...out);
    if (detail) detail(P);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d");
    grid.forEach((c, i) => { if (c) { g.fillStyle = c; g.fillRect(i % w, i / w | 0, 1, 1); } });
    return cv;
  }
  const white = im => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); return c; };

  // ---------- monstruos: 4 cuadros cada uno ----------
  const MONSTERS = {
    slime: f => { const s = [0, 1, 2, 1][f];
      return make(28, 24, P => { P.el(14, 16 + s * .5, 10 + s, 7 - s * .6, "#4cbc48"); P.el(14, 12 + s, 7, 6 - s * .5, "#4cbc48"); P.el(5 - s * .6, 21, 3, 1.5, "#3a9a3c"); P.el(23 + s * .6, 21, 2.5, 1.2, "#3a9a3c"); },
        P => { P.el(10, 11 + s, 2.4, 1.6, "#c8f8a0"); P.px(8, 14 + s, "#c8f8a0"); for (const x of [10, 17]) { P.rc(x, 14 + s, 3, 4, "#10240c"); P.px(x, 14 + s, "#ffffff"); } P.rc(13, 19 + s, 4, 1, "#10240c"); P.px(19, 9 + s, "#e8ffd0"); }); },
    murcielago: f => { const w = [-7, -2, 5, -1][f], b = [1, 0, -1, 0][f];
      return make(38, 28, P => {
          for (const d of [-1, 1]) { const X = v => 19 + d * v; P.tri(X(3), 12 + b, X(17), 12 + w, X(10), 19 + b, "#6a3a9a"); P.tri(X(3), 11 + b, X(17), 12 + w, X(9), 9 + w * .5, "#7c48ae"); P.ln(X(3), 12 + b, X(17), 12 + w, "#4a2670", 1); P.tri(X(2), 9 + b, X(7), 3 + b, X(6), 11 + b, "#5a2e86"); }
          P.el(19, 14 + b, 6, 7, "#5a2e86"); },
        P => { for (const x of [15, 21]) { P.rc(x, 12 + b, 2, 2, "#ff5040"); P.px(x, 12 + b, "#ffd060"); } P.rc(16, 17 + b, 6, 1, "#1a0826"); P.px(17, 18 + b, "#ffffff"); P.px(20, 18 + b, "#ffffff"); }); },
    esqueleto: f => { const s = [0, 1, 0, -1][f], u = f % 2;
      return make(30, 36, P => {
          const bone = "#dcd6c0";
          P.ln(12, 26, 11 - s * 2, 33, bone, 2); P.ln(16, 26, 17 + s * 2, 33, bone, 2); P.rc(9 - s * 2, 33, 4, 2, bone); P.rc(17 + s * 2, 33, 4, 2, bone);
          P.rc(14, 17 + u, 2, 8, bone); for (const y of [18, 21]) P.rc(10, y + u, 10, 2, bone); P.rc(11, 25, 8, 2, bone);
          P.ln(10, 18 + u, 6, 25 + s, bone, 2); P.ln(19, 18 + u, 23, 23 - s, bone, 2);
          P.el(15, 10 + u, 8, 7, bone); P.rc(11, 15 + u, 8, 3, bone);
          P.ln(24, 23 - s, 27, 9 - s, "#8a94a8", 2); P.rc(21, 23 - s, 7, 2, "#7a4a20"); },
        P => { for (const x of [11, 17]) { P.rc(x, 9 + u, 3, 4, "#1a1020"); P.px(x + 1, 10 + u, "#ff5030"); } P.px(15, 13 + u, "#1a1020"); for (const x of [12, 14, 16]) P.px(x, 16 + u, "#3a3040"); P.ln(10, 5 + u, 13, 8 + u, "#8a846e", 1); }); },
    fantasma: f => { const u = [0, 1, 2, 1][f];
      return make(32, 38, P => {
          P.el(16, 13 + u, 10, 10, "#a8dcf0"); P.rc(6, 13 + u, 21, 14, "#a8dcf0");
          for (let i = 0; i < 4; i++) P.tri(6 + i * 5.3, 26 + u, 11.6 + i * 5.3, 26 + u, 8.6 + i * 5.3 + (f < 2 ? -2 : 2), 34 + u - (i % 2) * 3, "#a8dcf0");
          P.ln(7, 18 + u, 2, 23 - u, "#a8dcf0", 3); P.ln(23, 18 + u, 28, 22 + u, "#a8dcf0", 3); },
        P => { for (const x of [10, 19]) { P.el(x + 1, 14 + u, 2.2, 3, "#0c2034"); P.px(x + 1, 14 + u, "#60f0ff"); } P.el(16, 21 + u, 2, 2.6, "#0c2034"); P.el(11, 7 + u, 2.5, 1.5, "#ffffff"); }, { line: "#2a5878" }); },
    ogro: f => { const s = [0, 2, 0, -2][f], u = f % 2;
      return make(58, 58, P => {
          const skin = "#86a23c", dk = "#6c8630";
          P.rc(17, 41, 9, 12 - M.max(0, s), dk); P.rc(32, 41, 9, 12 + M.min(0, s), dk); P.el(21, 53 - M.max(0, s), 6, 3, dk); P.el(37, 53 + M.min(0, s), 6, 3, dk);
          P.el(29, 31 + u, 16, 14, skin); P.el(14, 24 + u, 7, 7, skin); P.el(44, 24 + u, 7, 7, skin);
          P.ln(12, 27 + u, 7, 42 + u + s, skin, 6); P.ln(43, 27 + u, 47, 38 + u - s, skin, 6); P.el(10, 46 + u + s, 4.5, 4.5, skin); P.el(50, 41 + u - s, 4.5, 4.5, skin);
          P.ln(47, 40 + u - s, 50, 18 + u - s, "#6a4424", 4); P.el(52, 13 + u - s, 6, 9, "#7a5030");
          P.rc(17, 38 + u, 25, 6, "#6a3c22"); for (let i = 0; i < 5; i++) P.tri(17 + i * 5, 43 + u, 22 + i * 5, 43 + u, 19.5 + i * 5, 49 + u, "#6a3c22");
          P.el(29, 16 + u, 10, 9, skin); P.tri(20, 12 + u, 14, 3 + u, 25, 8 + u, "#d8cca8"); P.tri(38, 12 + u, 44, 3 + u, 33, 8 + u, "#d8cca8"); P.el(19, 18 + u, 3, 3, dk); P.el(39, 18 + u, 3, 3, dk); },
        P => { P.rc(22, 13 + u, 6, 2, "#2a3008"); P.rc(31, 13 + u, 6, 2, "#2a3008"); for (const x of [23, 33]) { P.rc(x, 15 + u, 3, 2, "#ff3818"); P.px(x, 15 + u, "#ffd040"); } P.el(29.5, 19 + u, 2, 1.4, "#5a7028");
          P.rc(23, 21 + u, 13, 3, "#2a1008"); for (const x of [23, 34]) P.tri(x, 23 + u, x + 2.5, 23 + u, x + 1, 18 + u, "#f4efdc");
          P.ln(25, 30 + u, 33, 34 + u, "#5a7028", 1); P.px(52, 9 + u - s, "#c8c8d8"); P.px(55, 14 + u - s, "#c8c8d8"); P.px(49, 17 + u - s, "#c8c8d8"); P.rc(28, 39 + u, 4, 4, "#d8a830"); }); }
  };
  const cache = {};
  function monster(kind, frame, flash) {
    const key = kind + frame + (flash ? "f" : ""); if (cache[key]) return cache[key];
    return (cache[key] = flash ? white(monster(kind, frame)) : MONSTERS[kind](frame));
  }

  // ---------- decorado ----------
  const pine = leaf => make(44, 64, P => { P.rc(19, 50, 6, 11, "#5a3820"); for (const [y, w] of [[54, 21], [42, 18], [30, 14], [19, 10]]) P.tri(22 - w, y, 22 + w, y, 22, y - 19, leaf); },
    P => { for (let i = 0; i < 46; i++) { const y = 12 + hash(i, 3) * 38 | 0, x = 22 + (hash(i, 7) - .5) * (y - 4) * .6 | 0; P.rc(x, y, 2, 1, mix(leaf, hash(i, 9) > .5 ? "#c8f0a0" : "#081818", .28)); } });
  const oak = leaf => make(56, 62, P => { P.rc(24, 40, 8, 18, "#63401f"); P.tri(18, 59, 38, 59, 28, 48, "#63401f"); for (const [x, y, rx, ry] of [[28, 22, 20, 17], [13, 31, 11, 10], [43, 31, 11, 10], [28, 36, 17, 10]]) P.el(x, y, rx, ry, leaf); },
    P => { for (let i = 0; i < 90; i++) { const x = 9 + hash(i, 1) * 38 | 0, y = 10 + hash(i, 2) * 33 | 0; P.rc(x, y, 2, 2, mix(leaf, y < 25 ? "#e0f890" : "#0a1c14", .24)); } });
  const DECOR = [];
  function decor() {
    if (DECOR.length) return DECOR;
    DECOR.push(pine("#2f6a4a"), pine("#24584c"), oak("#4a7c36"), oak("#6a7a30"),
      make(30, 22, P => { P.el(12, 13, 10, 7, "#6c7086"); P.el(21, 15, 7, 5, "#5c6076"); P.el(9, 9, 5, 4, "#7c8096"); }, P => { P.ln(12, 9, 15, 15, "#3c4056", 1); P.rc(4, 17, 5, 2, "#4a7c3a"); }),
      make(28, 20, P => { P.el(14, 12, 12, 7, "#3a7c3c"); P.el(8, 9, 6, 5, "#3a7c3c"); P.el(19, 8, 7, 6, "#3a7c3c"); }, P => { for (const [x, y] of [[8, 9], [17, 7], [21, 13], [12, 14]]) { P.rc(x, y, 2, 2, "#e04860"); P.px(x, y, "#ffb0b8"); } }),
      make(26, 44, P => { P.rc(6, 8, 13, 31, "#8a8a9c"); P.rc(3, 37, 19, 5, "#76768a"); P.rc(4, 8, 17, 4, "#9a9aac"); P.tri(6, 9, 13, 9, 6, 1, "#8a8a9c"); }, P => { for (const x of [9, 13, 16]) P.ln(x, 13, x, 35, "#62627a", 1); P.ln(11, 20, 17, 26, "#4a4a60", 1); P.rc(3, 37, 8, 2, "#4a7c3a"); P.ln(6, 30, 9, 37, "#4a7c3a", 1); }),
      make(20, 24, P => { P.el(10, 8, 7, 7, "#7c7c92"); P.rc(3, 8, 15, 13, "#7c7c92"); P.rc(1, 20, 19, 3, "#5a4830"); }, P => { P.rc(9, 6, 2, 10, "#46465c"); P.rc(6, 9, 8, 2, "#46465c"); }),
      make(18, 18, P => { P.rc(7, 9, 4, 8, "#e8dcc0"); P.el(9, 8, 8, 5, "#d83c38"); P.rc(2, 13, 3, 4, "#e8dcc0"); P.el(3.5, 12, 3, 2.5, "#d83c38"); }, P => { for (const [x, y] of [[5, 6], [11, 5], [13, 9], [8, 9]]) P.rc(x, y, 2, 1, "#fff4e0"); })
    );
    return DECOR;
  }

  // ---------- suelo en bloques que se dibujan una sola vez ----------
  const CH = 256, chunks = new Map();
  function noise(x, y) { const i = M.floor(x), j = M.floor(y), u = x - i, v = y - j, s = t => t * t * (3 - 2 * t), a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * s(u) + (c - a) * s(v) + (a - b - c + d) * s(u) * s(v); }
  function chunk(cx, cy) {
    const key = cx + "," + cy; let c = chunks.get(key); if (c) return c;
    c = document.createElement("canvas"); c.width = c.height = CH; const g = c.getContext("2d");
    const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (let y = 0; y < CH; y += 2) for (let x = 0; x < CH; x += 2) {
      const wx = cx * CH + x, wy = cy * CH + y, d = (hash(wx, wy) - .5) * .07, n = noise(wx / 46, wy / 46) + d, path = noise(wx / 150 + 9, wy / 150 + 4) + d * .5;
      const clear = M.hypot(wx, wy * 1.5) + d * 260 < 62;
      R(clear || (path > .47 && path < .53) ? (n > .5 ? "#6a5638" : "#5e4c34") : n < .36 ? "#2c5036" : n < .52 ? "#356040" : n < .68 ? "#3e6c44" : "#48784a", x, y, 2, 2);
    }
    for (let i = 0; i < 260; i++) {
      const x = hash(cx * 71 + i, cy) * (CH - 6) | 0, y = hash(cx, cy * 53 + i) * (CH - 6) | 0, k = hash(i, cx + cy);
      if (k < .62) { R("#5a9050", x, y, 1, 3); R("#5a9050", x + 2, y + 1, 1, 2); R("#274830", x + 1, y + 2, 1, 1); }
      else if (k < .72) { const col = k < .655 ? "#f2a3c8" : k < .69 ? "#ffe27a" : "#b8d8ff"; R(col, x, y + 1, 3, 1); R(col, x + 1, y, 1, 3); R("#fff8e0", x + 1, y + 1, 1, 1); }
      else if (k < .8) { R("#8a8898", x, y, 3, 2); R("#b0aebc", x, y, 2, 1); R("#22382c", x, y + 2, 3, 1); }
    }
    if (chunks.size > 60) chunks.delete(chunks.keys().next().value);
    chunks.set(key, c); return c;
  }
  function ground(g, camX, camY, W, H) { for (let j = M.floor(camY / CH); j * CH < camY + H; j++) for (let i = M.floor(camX / CH); i * CH < camX + W; i++) g.drawImage(chunk(i, j), i * CH - camX, j * CH - camY); }

  // árboles y ruinas fijos en el mundo: la misma celda siempre tiene lo mismo, y nada tapa el claro de la fogata
  function props(camX, camY, W, H) {
    const list = [], C = 62, kinds = decor().length;
    for (let j = M.floor(camY / C) - 1; j <= (camY + H + 70) / C; j++) for (let i = M.floor(camX / C) - 1; i <= (camX + W + 40) / C; i++) {
      if (hash(i + 5, j + 11) > .36) continue;
      const x = i * C + 8 + hash(i, j * 3) * 46, y = j * C + 8 + hash(i * 7, j) * 46;
      if (M.hypot(x, y * 1.4) < 120) continue;
      list.push({ x, y, im: DECOR[M.floor(hash(i * 13, j * 17) * kinds)] });
    }
    return list;
  }

  // borde del mapa: dos hileras de árboles pegados, una detrás de la otra, y más allá todo queda oscuro
  function edge(camX, camY, W, H, BX, BY) {
    const list = [], kinds = decor().length, put = (x, y, i) => { if (x > camX - 60 && x < camX + W + 60 && y > camY - 20 && y < camY + H + 90) list.push({ x, y, im: DECOR[hash(i, 31) < .6 ? M.floor(hash(i, 5) * 2) : 2 + M.floor(hash(i, 9) * 2)] }); };
    for (let k = 0, x = -BX - 40; x <= BX + 40; x += 26, k++) { put(x + hash(k, 1) * 8, -BY - 4 - hash(k, 2) * 6, k); put(x + 13, -BY - 28, k + 500); put(x + hash(k, 3) * 8, BY + 18 + hash(k, 4) * 6, k + 900); put(x + 13, BY + 40, k + 1400); }
    for (let k = 0, y = -BY; y <= BY + 30; y += 22, k++) for (const s of [-1, 1]) { put(s * (BX + 6 + hash(k, s + 6) * 6), y, k + 2000 + s * 70); put(s * (BX + 34), y + 11, k + 3000 + s * 70); }
    return list;
  }

  // ---------- íconos de mejora ----------
  const ICONS = [
    P => { P.ln(5, 14, 15, 4, "#d8e0f0", 3); P.tri(14, 3, 19, 1, 17, 7, "#d8e0f0"); P.ln(3, 11, 9, 17, "#d8a830", 2); P.ln(2, 17, 5, 14, "#7a4a20", 3); },
    P => { P.tri(11, 1, 4, 12, 11, 11, "#ffd24a"); P.tri(9, 9, 16, 8, 7, 19, "#ffd24a"); },
    P => { for (const [x, y] of [[10, 5], [5, 14], [15, 14]]) P.el(x, y, 3.4, 3.4, "#b36bff"); },
    P => { P.el(10, 10, 9, 9, "#58c8f0"); P.el(10, 10, 6, 6, "#1c3a60"); P.el(10, 10, 3, 3, "#58c8f0"); },
    P => { P.rc(6, 2, 7, 11, "#a86838"); P.el(11, 14, 7, 4, "#a86838"); P.rc(4, 17, 15, 2, "#4a2c18"); },
    P => { P.el(6, 7, 5, 5, "#e84858"); P.el(14, 7, 5, 5, "#e84858"); P.tri(1, 9, 19, 9, 10, 19, "#e84858"); },
    P => { P.el(10, 13, 7, 6, "#e8541c"); P.tri(4, 11, 16, 11, 11, 1, "#e8541c"); P.el(10, 14, 3.5, 4, "#ffd24a"); },
    P => { P.el(10, 8, 8, 7, "#d83c48"); P.rc(2, 8, 17, 9, "#d83c48"); P.el(10, 9, 3.5, 4, null); P.rc(7, 9, 7, 10, null); P.rc(2, 14, 5, 4, "#e8ecf8"); P.rc(14, 14, 5, 4, "#e8ecf8"); },
    P => { P.tri(10, 1, 6, 13, 14, 13, "#ffe27a"); P.tri(1, 8, 19, 8, 10, 14, "#ffe27a"); P.tri(4, 19, 10, 10, 10, 15, "#ffe27a"); P.tri(16, 19, 10, 10, 10, 15, "#ffe27a"); }
  ];
  const icon = i => make(20, 20, ICONS[i]);

  window.Art = { decor, make, monster, ground, props, edge, icon, hash };
})();
