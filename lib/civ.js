// Personajes: seis civilizaciones que arrancan en la prehistoria y evolucionan al subir de nivel.
// Civ.draw(g, civ, era, {x, y (pies), dir, t, moving, eyes}) · Civ.era(nivel) · Civ.name(civ, era)
// Cada época es una ficha de ropa, peinado, sombrero y arma; el dibujo (y la luz y el contorno) lo arma Art.make.
(function () {
  "use strict";
  const M = Math;
  const LEVELS = [1, 4, 7, 10, 13];   // nivel en el que empieza cada época
  const WOOD = "#7a5030", STEEL = "#c8d0e0", GOLD = "#f0c040", BONE = "#eee6d0";

  // skin piel · hair [peinado, color] · beard color · top [prenda, color, detalle] · legs color (sin esto, piernas al aire)
  // head [sombrero, color, detalle] · w [arma, color] · shield [color, detalle] · cape color · shoe color
  const cave = (skin, accent) => ({ name: "Cavernícola", skin, hair: ["wild", "#4a2c18"], beard: "#4a2c18", top: ["fur", "#a86c34", accent], shoe: skin, head: ["bone", BONE], w: ["club", WOOD] });

  const CIVS = {
    fuego: [   // Mediterránea
      cave("#e8b088", "#d8401c"),
      { name: "Sumerio", skin: "#c8905c", hair: ["long", "#221810"], beard: "#221810", top: ["kaunakes", "#e8dcb8", "#a8966c"], shoe: "#c8905c", head: ["band", GOLD], w: ["spear", STEEL] },
      { name: "Griego", skin: "#e0a878", hair: ["short", "#3a2414"], beard: "#3a2414", top: ["armor", "#c89038", "#f4f0e4"], shoe: "#7a5030", head: ["greek", "#c89038", "#d8301c"], w: ["spear", STEEL], shield: ["#c89038", "#7a1a10"] },
      { name: "Romano", skin: "#e8b088", hair: ["short", "#3a2414"], top: ["armor", "#b4bccc", "#b82418"], cape: "#b82418", shoe: "#6a3c20", head: ["galea", "#b4bccc", "#d8301c"], w: ["sword", STEEL], shield: ["#b82418", GOLD] },
      { name: "Italiano", skin: "#f0bc94", hair: ["short", "#241810"], beard: "moustache", top: ["suit", "#2c3c6c", "#f4f0e4"], legs: "#242c48", shoe: "#2a1810", head: ["fedora", "#3a3a46", "#c02c24"], w: ["peel", WOOD] }
    ],
    luz: [   // Egipto
      cave("#c8905c", "#f0c040"),
      { name: "Egipcio antiguo", skin: "#b87848", hair: ["bob", "#181010"], top: ["kilt", "#f4f0e0", "#40a0c0"], shoe: "#b87848", head: ["band", "#40a0c0"], w: ["khopesh", "#d8a040"] },
      { name: "Faraón", skin: "#b87848", hair: ["none", "#181010"], beard: "goatee", top: ["kilt", "#f4f0e0", GOLD], shoe: GOLD, head: ["nemes", GOLD, "#2858b0"], w: ["ankh", GOLD], cape: "#2858b0" },
      { name: "Mameluco", skin: "#b87848", hair: ["short", "#181010"], beard: "#181010", top: ["robe", "#2c7a5c", GOLD], shoe: "#8a2c1c", head: ["turban", "#f4f0e0", "#c02c24"], w: ["khopesh", STEEL] },
      { name: "Egipcio moderno", skin: "#b87848", hair: ["short", "#181010"], beard: "moustache", top: ["robe", "#e8e4d8", "#8a7a60"], shoe: "#6a3c20", head: ["fez", "#b82418", "#181010"], w: ["stick", WOOD] }
    ],
    tormenta: [   // China
      cave("#eec090", "#f0c040"),
      { name: "Shang", skin: "#eec090", hair: ["bun", "#14101c"], top: ["robe", "#7a5a34", "#d8c48c"], shoe: "#3a2414", head: ["band", "#c02c24"], w: ["halberd", "#70a080"] },
      { name: "Han", skin: "#eec090", hair: ["bun", "#14101c"], beard: "goatee", top: ["robe", "#a81c1c", "#181018"], shoe: "#181018", head: ["guan", "#181018", GOLD], w: ["halberd", STEEL] },
      { name: "Ming", skin: "#eec090", hair: ["short", "#14101c"], beard: "moustache", top: ["robe", "#2848a0", GOLD], shoe: "#181018", head: ["ming", "#181018", GOLD], w: ["firelance", "#c02c24"] },
      { name: "China moderna", skin: "#eec090", hair: ["short", "#14101c"], top: ["suit", "#c02c24", GOLD], legs: "#242430", shoe: "#f4f0e4", head: ["none"], w: ["firework", "#f0c040"] }
    ],
    hielo: [   // Japón
      cave("#f0c498", "#60b0f0"),
      { name: "Yayoi", skin: "#eec090", hair: ["loops", "#14101c"], top: ["tunic", "#d8ccac", "#8a6a44"], shoe: "#eec090", head: ["band", "#c02c24"], w: ["bow", WOOD] },
      { name: "Samurái", skin: "#eec090", hair: ["short", "#14101c"], top: ["samurai", "#a82020", GOLD], legs: "#2a2440", shoe: "#181018", head: ["kabuto", "#2a2a38", GOLD], w: ["katana", STEEL] },
      { name: "Shogun", skin: "#eec090", hair: ["bun", "#14101c"], beard: "moustache", top: ["kimono", "#3a2a6a", GOLD], legs: "#22222e", shoe: "#181018", head: ["eboshi", "#181018"], w: ["katana", STEEL], cape: "#201840" },
      { name: "Japonés moderno", skin: "#eec090", hair: ["spiky", "#14101c"], top: ["suit", "#2c3040", "#f4f0e4"], legs: "#22242e", shoe: "#181018", head: ["hachimaki", "#f4f0e4", "#c02c24"], w: ["katana", STEEL] }
    ],
    oscuridad: [   // Mesoamérica
      cave("#b47848", "#a050e0"),
      { name: "Olmeca", skin: "#a86c40", hair: ["short", "#181010"], top: ["kilt", "#8a3a24", "#40a070"], shoe: "#a86c40", head: ["olmec", "#6a7060", "#40a070"], w: ["club", "#5a6458"] },
      { name: "Maya", skin: "#b47848", hair: ["long", "#181010"], top: ["kilt", "#2890a0", GOLD], shoe: "#7a3c20", head: ["feathers", "#30c070", "#e04030"], w: ["spear", "#40b080"] },
      { name: "Azteca", skin: "#b47848", hair: ["long", "#181010"], top: ["armor", "#e0b030", "#a82020"], shoe: "#7a3c20", head: ["eagle", "#8a5a2c", GOLD], w: ["macuahuitl", "#241830"], shield: ["#a82020", "#30c070"], cape: "#6a2a90" },
      { name: "Mexicano", skin: "#c08858", hair: ["short", "#181010"], beard: "moustache", top: ["poncho", "#2a8a4c", "#d83c30"], legs: "#2c2c3c", shoe: "#6a3c20", head: ["sombrero", "#d8b060", "#c02c24"], w: ["guitar", "#a8601c"] }
    ],
    druida: [   // Andes
      cave("#c08050", "#50c040"),
      { name: "Caral", skin: "#b47848", hair: ["long", "#181010"], top: ["tunic", "#d8c8a0", "#a85028"], shoe: "#b47848", head: ["band", "#50a040"], w: ["stick", WOOD] },
      { name: "Inca", skin: "#b47848", hair: ["bob", "#181010"], top: ["tunic", "#c02c24", GOLD], shoe: "#7a3c20", head: ["inca", GOLD, "#c02c24"], w: ["mace", GOLD], cape: "#2a8a4c", shield: ["#e0b030", "#2a5aa8"] },
      { name: "Gaucho", skin: "#d8a070", hair: ["long", "#241810"], beard: "#241810", top: ["poncho", "#9a3024", "#e8d8b0"], legs: "#3a3430", shoe: "#2a1c10", head: ["gaucho", "#241c1c", "#c02c24"], w: ["bolas", "#6a4424"] },
      { name: "Argentino", skin: "#e8b088", hair: ["spiky", "#4a2c18"], beard: "#6a4424", top: ["stripes", "#78c0f0", "#f8f8f8"], legs: "#20242c", shoe: "#2858b0", head: ["none"], w: ["mate", "#8a5a2c"] }
    ]
  };

  // ---------- piezas ----------
  function hairBack(P, L, u, view) {
    const [h, c] = L.hair;
    if (h === "long") P.rc(14, 22 + u, 21, view === "back" ? 17 : 15, c);
    if (h === "wild") { P.el(24, 23 + u, 13, 12, c); for (const [x, y] of [[11, 20], [13, 31], [37, 22], [34, 32], [16, 12], [31, 11]]) P.el(x, y + u, 2.5, 2.5, c); }
    if (h === "bob") P.rc(14, 20 + u, 21, 12, c);
  }
  function hairTop(P, L, u, view) {
    const [h, c] = L.hair; if (h === "none") return;
    if (view === "back") { P.el(24, 22 + u, 10, 10, c); if (h === "long" || h === "wild") P.rc(15, 24 + u, 19, 11, c); }
    else {
      P.el(24, 17 + u, 10.5, 5.5, c); P.rc(14, 18 + u, 3, h === "short" || h === "spiky" || h === "bun" ? 5 : 11, c);
      if (view !== "side") P.rc(32, 18 + u, 3, h === "short" || h === "spiky" || h === "bun" ? 5 : 11, c); else P.rc(14, 18 + u, 8, 8, c);
      if (h === "wild") for (const x of [17, 22, 27, 31]) P.tri(x - 3, 17 + u, x + 3, 17 + u, x, 9 + u, c);
    }
    if (h === "spiky") for (const x of [17, 22, 27, 31]) P.tri(x - 3, 15 + u, x + 3, 15 + u, x + 1, 9 + u, c);
    if (h === "bun") P.el(24, 11 + u, 4, 3.5, c);
    if (h === "loops") { P.el(13, 24 + u, 3, 5, c); P.el(35, 24 + u, 3, 5, c); }
  }

  function torso(P, L, u, view) {
    const [t, c, d] = L.top, side = view === "side", x = side ? 18 : 16, w = side ? 13 : 17;
    P.rc(x, 33 + u, w, 12 - u, c);
    if (t === "fur") { for (let i = 0; i < w; i += 4) P.tri(x + i, 44, x + i + 4, 44, x + i + 2, 49, c); if (!side) P.tri(x + 8, 33 + u, x + w, 33 + u, x + w, 41 + u, L.skin); for (const [a, b] of [[2, 36], [6, 40], [4, 43], [9, 38]]) P.rc(x + a, b, 2, 2, "#6a3c1c"); P.rc(x, 42, w, 2, d); }
    else if (t === "kaunakes") { P.rc(x - 1, 44, w + 2, 6, c); for (let y = 37; y <= 47; y += 4) for (let i = 0; i < w; i += 4) P.tri(x + i, y, x + i + 4, y, x + i + 2, y + 3, d); if (!side) P.tri(x + 7, 33 + u, x + w, 33 + u, x + w, 38 + u, L.skin); }
    else if (t === "kilt") { P.rc(x, 33 + u, w, 8 - u, L.skin); P.rc(x, 41, w, 8, c); P.rc(x, 41, w, 2, d); P.tri(21, 43, 28, 43, 24, 50, d); P.rc(x + 1, 33 + u, w - 2, 3, d); }
    else if (t === "tunic") { P.rc(x, 44, w, 5, c); P.rc(x, 41, w, 2, d); P.rc(x, 47, w, 2, d); P.rc(x + 3, 33 + u, w - 6, 2, d); }
    else if (t === "armor") { P.rc(x, 33 + u, w, 9 - u, c); for (let i = 0; i < w; i += 4) P.rc(x + i, 42, 3, 8, d); P.rc(x, 41, w, 2, "#6a3c1c"); if (view === "front") { P.el(21, 36 + u, 3, 2.5, c); P.el(28, 36 + u, 3, 2.5, c); P.rc(24, 35 + u, 1, 6, "#6a3c1c"); } }
    else if (t === "robe") { P.tri(x, 40, x, 54, x - 3, 54, c); P.tri(x + w - 1, 40, x + w - 1, 54, x + w + 2, 54, c); P.rc(x, 44, w, 10, c); P.rc(x, 41, w, 3, d); P.rc(x - 2, 52, w + 4, 2, d); if (view !== "back") { P.ln(20, 33 + u, 24, 40 + u, d, 2); P.ln(28, 33 + u, 24, 40 + u, d, 2); } }
    else if (t === "kimono") { P.rc(x, 44, w, 6, c); P.rc(x, 41, w, 4, d); if (view !== "back") { P.ln(19, 33 + u, 26, 40 + u, "#f4f0e4", 2); P.ln(29, 33 + u, 24, 40 + u, d, 1); } }
    else if (t === "samurai") { for (let y = 34; y <= 46; y += 4) { P.rc(x - 1, y, w + 2, 3, c); P.rc(x - 1, y + 3, w + 2, 1, d); } }
    else if (t === "suit") { if (view === "front") { P.tri(20, 33 + u, 29, 33 + u, 24.5, 42 + u, d); P.rc(24, 35 + u, 2, 8, L.head[0] === "fedora" ? "#c02c24" : "#2a2a34"); } P.rc(x, 44, w, 2, c); }
    else if (t === "poncho") { P.tri(24, 29 + u, 9, 46, 39, 46, c); P.rc(x - 2, 36 + u, w + 4, 8, c); P.rc(13, 41, 23, 2, d); P.rc(11, 44, 27, 1, d); if (view !== "back") P.tri(21, 33 + u, 28, 33 + u, 24.5, 37 + u, d); }
    else if (t === "stripes") { for (let i = 1; i < w; i += 5) P.rc(x + i, 33 + u, 3, 12 - u, d); }
  }

  function hat(P, L, u, view) {
    const [t, c, d] = L.head, f = view === "front", side = view === "side";
    const Y = y => y + u;
    if (t === "bone") { if (view !== "back") { P.ln(17, Y(13), 31, Y(11), c, 2); for (const [x, y] of [[16, 12], [16, 15], [32, 10], [32, 13]]) P.el(x, Y(y), 1.6, 1.6, c); } }
    else if (t === "band") { P.rc(14, Y(17), 21, 3, c); if (f) P.el(24, Y(17), 2, 2, "#e04030"); }
    else if (t === "greek") { P.el(24, Y(19), 12, 9, c); P.rc(12, Y(19), 4, 12, c); if (!side) P.rc(33, Y(19), 4, 12, c); if (f) P.rc(23, Y(19), 3, 8, c); if (view === "back") P.rc(14, Y(20), 21, 10, c); P.el(24, Y(8), 11, 4, d); P.rc(21, Y(8), 7, 5, d); }
    else if (t === "galea") { P.el(24, Y(18), 11.5, 8, c); P.rc(13, Y(19), 23, 2, GOLD); P.rc(13, Y(20), 3, 10, c); if (!side) P.rc(33, Y(20), 3, 10, c); if (view === "back") P.rc(14, Y(20), 21, 9, c); P.el(24, Y(9), 13, 3.5, d); P.rc(22, Y(9), 5, 4, GOLD); }
    else if (t === "fedora") { P.el(24, Y(14), 8, 6, c); P.rc(16, Y(14), 17, 3, d); P.rc(10, Y(17), 29, 3, c); }
    else if (t === "nemes") { P.el(24, Y(17), 12, 8, c); P.tri(13, Y(17), 8, Y(35), 18, Y(33), c); if (!side) P.tri(35, Y(17), 40, Y(35), 30, Y(33), c); if (view === "back") P.rc(14, Y(17), 21, 16, c); for (let x = 16; x <= 32; x += 5) P.ln(x, Y(11), x - 1, Y(18), d, 2); for (let y = 24; y <= 33; y += 4) { P.rc(11, Y(y), 6, 2, d); if (!side) P.rc(32, Y(y), 6, 2, d); } P.rc(14, Y(19), 21, 2, d); if (f) P.rc(23, Y(9), 3, 6, "#e04030"); }
    else if (t === "turban") { P.el(24, Y(15), 12.5, 7, c); P.ln(13, Y(17), 33, Y(11), "#c8c0ac", 2); P.ln(16, Y(19), 35, Y(14), "#c8c0ac", 1); if (f) P.el(24, Y(15), 2.5, 3, d); }
    else if (t === "fez") { P.rc(17, Y(8), 15, 10, c); P.ln(24, Y(8), 34, Y(16), d, 1); P.rc(33, Y(16), 2, 3, d); }
    else if (t === "guan") { P.rc(19, Y(7), 11, 8, c); P.rc(13, Y(11), 23, 2, d); P.rc(23, Y(7), 3, 8, d); }
    else if (t === "ming") { P.el(24, Y(16), 11, 7, c); P.el(24, Y(10), 7, 5, c); P.rc(5, Y(15), 9, 3, c); P.rc(35, Y(15), 9, 3, c); if (f) P.rc(22, Y(16), 5, 3, d); }
    else if (t === "kabuto") { P.el(24, Y(17), 12, 8, c); P.rc(12, Y(20), 25, 2, d); P.tri(12, Y(21), 7, Y(29), 16, Y(28), c); if (!side) P.tri(36, Y(21), 41, Y(29), 32, Y(28), c); if (view === "back") P.rc(13, Y(21), 23, 7, c); P.ln(20, Y(13), 12, Y(3), d, 2); P.ln(28, Y(13), 36, Y(3), d, 2); if (f) P.el(24, Y(14), 3, 3, d); }
    else if (t === "eboshi") { P.el(24, Y(16), 10, 4, c); P.tri(17, Y(15), 31, Y(15), side ? 14 : 28, Y(3), c); }
    else if (t === "hachimaki") { P.rc(14, Y(17), 21, 3, c); if (f) P.el(24, Y(18), 2, 1.5, d); if (view === "back") P.ln(24, Y(19), 29, Y(26), c, 2); }
    else if (t === "olmec") { P.el(24, Y(17), 12.5, 9, c); P.rc(12, Y(17), 4, 11, c); if (!side) P.rc(33, Y(17), 4, 11, c); P.rc(13, Y(18), 23, 3, c); P.el(24, Y(13), 3, 3, d); if (view === "back") P.rc(14, Y(18), 21, 9, c); }
    else if (t === "feathers") { for (let i = -3; i <= 3; i++) { P.ln(24 + i * 2, Y(15), 24 + i * 6, Y(2 + M.abs(i) * 2), i % 2 ? d : c, 3); } P.rc(14, Y(16), 21, 3, GOLD); }
    else if (t === "eagle") { P.el(24, Y(17), 12, 8, c); P.rc(12, Y(18), 4, 12, c); if (!side) P.rc(33, Y(18), 4, 12, c); if (view === "back") P.rc(14, Y(18), 21, 10, c); for (const x of [15, 24, 33]) P.tri(x - 3, Y(12), x + 3, Y(12), x, Y(3), "#c04828"); if (view !== "back") P.tri(19, Y(16), 29, Y(16), side ? 36 : 24, Y(21), d); }
    else if (t === "sombrero") { P.el(24, Y(11), 7, 7, c); P.el(24, Y(17), 20, 3.5, c); P.rc(17, Y(12), 15, 3, d); for (let x = 7; x <= 41; x += 5) P.rc(x, Y(18), 2, 1, d); }
    else if (t === "inca") { P.rc(14, Y(15), 21, 4, d); P.rc(14, Y(15), 21, 1, c); P.el(24, Y(11), 4, 4, c); for (const x of [19, 29]) P.ln(x, Y(14), x + (x < 24 ? -3 : 3), Y(4), "#30a060", 2); if (f) for (let x = 19; x <= 29; x += 3) P.rc(x, Y(19), 2, 3, d); P.el(12, Y(27), 2.5, 2.5, c); if (!side) P.el(36, Y(27), 2.5, 2.5, c); }
    else if (t === "gaucho") { P.rc(17, Y(9), 15, 8, c); P.rc(17, Y(14), 15, 2, d); P.rc(10, Y(16), 29, 3, c); }
  }

  // arma en la mano: (x, y) es el puño
  function weapon(P, L, x, y) {
    const [t, c] = L.w;
    if (t === "club") { P.ln(x, y + 3, x + 2, y - 8, c, 3); P.el(x + 4, y - 13, 5, 7, c); P.rc(x + 2, y - 16, 2, 2, "#c8c8b0"); P.rc(x + 6, y - 11, 2, 2, "#c8c8b0"); }
    else if (t === "stick") { P.ln(x, y - 16, x, y + 14, c, 2); P.el(x + 1, y - 17, 3, 3, c); }
    else if (t === "spear") { P.ln(x, y - 20, x, y + 14, WOOD, 2); P.tri(x - 3, y - 20, x + 5, y - 20, x + 1, y - 30, c); }
    else if (t === "halberd") { P.ln(x, y - 20, x, y + 14, WOOD, 2); P.tri(x - 2, y - 20, x + 3, y - 20, x + 1, y - 29, c); P.tri(x + 2, y - 20, x + 9, y - 22, x + 2, y - 12, c); P.rc(x - 2, y - 13, 6, 2, "#c02c24"); }
    else if (t === "sword") { P.rc(x - 1, y - 16, 4, 14, c); P.tri(x - 1, y - 16, x + 3, y - 16, x + 1, y - 21, c); P.rc(x - 3, y - 3, 8, 2, GOLD); P.rc(x, y - 1, 2, 5, WOOD); }
    else if (t === "katana") { P.ln(x, y - 3, x + 7, y - 24, c, 2); P.rc(x - 2, y - 4, 6, 2, GOLD); P.ln(x - 1, y + 4, x + 1, y - 2, "#2a1830", 2); }
    else if (t === "khopesh") { P.ln(x, y + 2, x, y - 10, WOOD, 2); P.ln(x, y - 10, x + 6, y - 15, c, 3); P.ln(x + 6, y - 15, x + 4, y - 23, c, 3); P.ln(x + 4, y - 23, x - 1, y - 24, c, 2); }
    else if (t === "ankh") { P.ln(x, y - 12, x, y + 14, c, 2); P.el(x + 1, y - 18, 4, 5, c); P.el(x + 1, y - 18, 1.5, 2.5, "#2858b0"); P.rc(x - 5, y - 13, 13, 2, c); }
    else if (t === "mace") { P.ln(x, y - 12, x, y + 8, WOOD, 2); P.el(x + 1, y - 15, 4, 4, c); for (const [a, b] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) P.el(x + 1 + a, y - 15 + b, 1.5, 1.5, c); }
    else if (t === "macuahuitl") { P.ln(x, y + 4, x + 1, y - 3, "#c02c24", 2); P.rc(x - 1, y - 23, 5, 21, "#a8703c"); for (let i = y - 21; i < y - 4; i += 4) { P.tri(x - 1, i, x - 1, i + 3, x - 4, i + 1, c); P.tri(x + 3, i, x + 3, i + 3, x + 6, i + 1, c); } }
    else if (t === "bow") { for (let i = -15; i <= 15; i++) P.rc(x + 1 + M.round(5 * (1 - i * i / 225)), y - 3 + i, 2, 1, c); P.ln(x + 1, y - 18, x + 1, y + 12, "#e8e4d0", 1); P.ln(x - 4, y - 3, x + 8, y - 3, STEEL, 1); }
    else if (t === "firelance") { P.ln(x, y - 14, x, y + 12, WOOD, 2); P.rc(x - 2, y - 23, 6, 10, c); P.rc(x - 2, y - 19, 6, 2, GOLD); P.tri(x - 3, y - 23, x + 5, y - 23, x + 1, y - 31, "#ffb020"); }
    else if (t === "firework") { P.ln(x, y - 8, x, y + 6, WOOD, 1); P.rc(x - 2, y - 20, 6, 12, "#2858b0"); P.tri(x - 3, y - 20, x + 5, y - 20, x + 1, y - 26, c); for (const [a, b] of [[-5, -27], [7, -25], [1, -31], [-4, -21]]) P.rc(x + a, y + b, 2, 2, "#ffe45a"); }
    else if (t === "peel") { P.ln(x, y - 14, x, y + 12, c, 2); P.el(x + 1, y - 20, 7, 7, c); P.el(x + 1, y - 20, 5.5, 5.5, "#e8a840"); P.el(x + 1, y - 20, 4, 4, "#d83c28"); for (const [a, b] of [[-1, -22], [3, -20], [0, -18]]) P.rc(x + a, y + b, 2, 2, "#f8f0c0"); }
    else if (t === "guitar") { P.ln(x, y - 6, x + 3, y - 22, "#4a2c14", 3); P.rc(x + 2, y - 26, 4, 5, "#4a2c14"); P.el(x, y - 1, 6, 5.5, c); P.el(x - 1, y + 6, 7, 6, c); P.el(x, y + 2, 2, 2, "#2a1408"); P.ln(x - 1, y + 7, x + 3, y - 21, "#e8e4d0", 1); }
    else if (t === "bolas") { for (const [a, b] of [[-3, 11], [3, 14], [8, 8]]) { P.ln(x, y, x + a, y + b, c, 1); P.el(x + a, y + b, 2.6, 2.6, "#d8d0c0"); } }
    else if (t === "mate") { P.el(x + 2, y - 2, 4, 5, c); P.rc(x - 1, y - 7, 7, 2, STEEL); P.ln(x + 3, y - 6, x + 7, y - 14, STEEL, 1); P.rc(x + 1, y - 6, 3, 1, "#60a030"); }
  }
  const shield = (P, L, x, y) => { const [c, d] = L.shield; P.el(x, y, 7, 8, c); P.el(x, y, 4.5, 5.5, d); P.el(x, y, 2, 2, c); };

  // ---------- un cuadro: vista front/side/back y paso 0..3 ----------
  function sprite(L, view, step, breath, eyes) {
    const u = breath, side = view === "side", back = view === "back", up1 = step === 1 ? 3 : 0, up2 = step === 3 ? 3 : 0;
    const handX = side ? 27 : back ? 11 : 37, offX = back ? 36 : 12;
    return Art.make(48, 60, P => {
      if (L.cape && !back) P.tri(24, 26, side ? 8 : 10, 52, side ? 26 : 38, 52, L.cape);
      if (back && L.w[0] !== "bolas") weapon(P, L, handX, 40 + u);
      hairBack(P, L, u, view);
      // piernas y pies
      const leg = L.legs || L.skin, lx = side ? [19 + (step === 1 ? 5 : step === 3 ? -3 : 0), 24 + (step === 3 ? 5 : step === 1 ? -3 : 0)] : [17, 26];
      [up1, up2].forEach((up, i) => { P.rc(lx[i], 44, 6, 11 - up, leg); P.rc(lx[i] - (side ? 0 : 1), 53 - up, side ? 8 : 7, 3, L.shoe); });
      // brazo de atrás
      const sleeve = L.top[0] === "kilt" || L.top[0] === "fur" || L.top[0] === "armor" || L.top[0] === "kaunakes" ? L.skin : L.top[1];
      if (!side) P.ln(16, 34 + u, offX - 1, 41 + u, sleeve, 4); else P.ln(22, 34 + u, 18 - (step === 1 ? 3 : 0), 42 + u, sleeve, 4);
      torso(P, L, u, view);
      // brazo del arma
      if (side) { P.ln(25, 34 + u, handX - 1, 39 + u, sleeve, 4); P.el(handX + .5, 40 + u, 2.6, 2.6, L.skin); }
      else { P.ln(31, 34 + u, 34, 41 + u, sleeve, 4); P.el(13, 42 + u, 2.6, 2.6, L.skin); P.el(36, 42 + u, 2.6, 2.6, L.skin); }
      // cabeza
      P.el(24, 23 + u, 10, 10, L.skin);
      hairTop(P, L, u, view);
      if (L.beard && !back) {
        const b = L.beard, c = b === "moustache" || b === "goatee" ? L.hair[1] : b, cx = side ? 29 : 24;
        if (b === "moustache") { P.rc(cx - 5, 29 + u, 11, 2, c); P.rc(cx - 6, 30 + u, 2, 2, c); if (!side) P.rc(cx + 5, 30 + u, 2, 2, c); }
        else if (b === "goatee") P.tri(cx - 3, 31 + u, cx + 3, 31 + u, cx, 39 + u, c);
        else { P.el(cx, 31 + u, side ? 5 : 8, 4, c); P.tri(cx - 6, 31 + u, cx + 6, 31 + u, cx, 39 + u, c); }
      }
      if (L.cape && back) { P.tri(24, 27 + u, 11, 51, 37, 51, L.cape); P.rc(16, 33 + u, 17, 9, L.cape); }
      hat(P, L, u, view);
    }, P => {
      // cara y arma van arriba, sin sombreado, para que se lean bien
      const col = eyes || "#1c1018";
      if (view === "front") for (const x of [19, 27]) { P.rc(x, 23 + u, 3, 4, col); P.px(x, 23 + u, "#ffffff"); }
      if (side) { P.rc(29, 23 + u, 3, 4, col); P.px(30, 23 + u, "#ffffff"); }
    });
  }
  const itemCache = {};
  // arma y escudo en su propia capa, con contorno, para que no se confundan con el cuerpo
  function items(L, view, u) {
    return Art.make(48, 60, P => {
      if (view !== "back") weapon(P, L, view === "side" ? 29 : 37, 40 + u);
      if (view !== "back" && L.w[0] !== "bolas") P.el(view === "side" ? 29 : 37, 41 + u, 2.4, 2.4, L.skin);
      if (L.shield) shield(P, L, view === "back" ? 35 : view === "side" ? 19 : 11, 43 + u);
    });
  }

  const cache = {};
  function frame(civ, era, view, step, breath, eyes) {
    const key = [civ, era, view, step, breath, eyes || ""].join("|"); if (cache[key]) return cache[key];
    const L = CIVS[civ][era], c = sprite(L, view, step, breath, eyes), ik = [civ, era, view, breath].join("|");
    c.getContext("2d").drawImage(itemCache[ik] || (itemCache[ik] = items(L, view, breath)), 0, 0);
    return (cache[key] = c);
  }

  // {x, y} son los pies; mide lo mismo que medía el mago
  function draw(g, civ, era, o) {
    const dir = o.dir || "down", t = o.t || 0, view = dir === "down" ? "front" : dir === "up" ? "back" : "side";
    const step = o.moving ? M.floor(t / 120) % 4 : 0, breath = !o.moving && t % 1800 > 900 ? 1 : 0, im = frame(civ, era, view, step, breath, o.eyes);
    g.save(); g.imageSmoothingEnabled = false; g.translate(o.x, o.y); if (dir === "left") g.scale(-1, 1);
    g.drawImage(im, -12, -28, 24, 30); g.restore();
  }

  window.Civ = {
    draw, LEVELS,
    era: lvl => LEVELS.reduce((e, from, i) => lvl >= from ? i : e, 0),
    name: (civ, era) => CIVS[civ][era].name
  };
})();
