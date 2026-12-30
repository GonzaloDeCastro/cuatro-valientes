// Los lugares de la aventura: suelo pintado una sola vez, objetos con volumen y detalles animados.
'use strict';

const Escenario = (() => {
    const WALL = 56;                                   // franja del fondo (árboles o paredes) donde no se camina
    const hash = (x, y) => Art.hash(x, y);
    const noise = (x, y) => {
        const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = t => t * t * (3 - 2 * t);
        const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
        return a + (b - a) * s(u) + (c - a) * s(v) + (a - b - c + d) * s(u) * s(v);
    };
    const make = Art.make;

    // ---------- objetos ----------
    let cache = null;
    function sprites() {
        if (cache) return cache;
        const d = Art.decor();                          // 0-1 pinos, 2-3 robles, 4 roca, 5 arbusto, 6 columna, 7 lápida, 8 hongo
        const house = (roof, wall) => make(96, 92, P => {
            P.rc(66, 12, 9, 20, '#8a8290'); P.rc(12, 46, 72, 40, wall);
            P.tri(2, 50, 48, 6, 94, 50, roof); P.rc(8, 80, 80, 8, '#8a8290');
        }, P => {
            for (let i = 0; i < 5; i++) { const y = 18 + i * 7, half = (y - 6) * 1.02; P.ln(48 - half, y, 48 + half, y, 'rgba(0,0,0,0.35)', 1); for (let x = 48 - half + 4 + (i % 2) * 4; x < 48 + half; x += 9) P.rc(x, y - 3, 1, 3, 'rgba(0,0,0,0.3)'); }
            for (const x of [13, 30, 63, 81]) P.rc(x, 50, 3, 32, '#6a4424');
            P.rc(13, 50, 71, 3, '#6a4424'); P.ln(15, 80, 30, 54, '#6a4424', 2); P.ln(81, 80, 66, 54, '#6a4424', 2);
            P.rc(39, 60, 18, 26, '#5a3418'); P.el(48, 61, 9, 6, '#5a3418'); P.rc(52, 73, 2, 2, '#f0c040');
            for (const x of [18, 68]) { P.rc(x, 59, 11, 11, '#4a2c14'); P.rc(x + 1, 60, 9, 9, '#ffd870'); P.rc(x + 5, 60, 1, 9, '#4a2c14'); P.rc(x + 1, 64, 9, 1, '#4a2c14'); P.rc(x - 1, 70, 13, 4, '#7a4a28'); for (let k = 0; k < 4; k++) P.rc(x + k * 3, 68, 2, 2, ['#f06080', '#ffe060'][k % 2]); }
            P.el(48, 33, 6, 6, '#4a2c14'); P.el(48, 33, 4, 4, '#ffd870');
        });
        cache = {
            pine: d[0], pine2: d[1], oak: d[2], oak2: d[3], rock: d[4], bush: d[5], column: d[6], grave: d[7], shroom: d[8],
            houses: [house('#b04a38', '#e8d4ac'), house('#3a6aa0', '#e4dcc4'), house('#4a8a52', '#ecd8b8'), house('#8a5aa0', '#e8d0b0'), house('#c07a2a', '#e0d4b8')],
            fountain: make(64, 56, P => { P.el(32, 40, 30, 14, '#9a9aac'); P.el(32, 38, 24, 10, '#3a8ac8'); P.rc(27, 14, 10, 26, '#b0b0c0'); P.el(32, 14, 13, 5, '#9a9aac'); P.el(32, 12, 9, 3, '#58b0e8'); P.el(32, 6, 4, 4, '#b0b0c0'); },
                P => { for (const x of [14, 24, 40, 50]) P.rc(x, 38 + (x % 3), 4, 1, '#a0e0ff'); }),
            stall: make(62, 54, P => { P.rc(6, 14, 4, 38, '#6a4424'); P.rc(52, 14, 4, 38, '#6a4424'); P.rc(4, 34, 54, 14, '#a8703c'); P.tri(0, 18, 31, 0, 62, 18, '#d04838'); P.rc(2, 16, 58, 7, '#d04838'); },
                P => { for (let x = 6; x < 58; x += 12) P.rc(x, 14, 6, 9, '#f4ecd8'); for (let i = 0; i < 10; i++) P.el(10 + i * 4.6, 32 - (i % 3), 3, 3, ['#e83828', '#f0a020', '#60b040'][i % 3]); P.rc(4, 40, 54, 1, '#6a4424'); }),
            well: make(38, 48, P => { P.el(19, 38, 16, 8, '#8a8a9c'); P.rc(3, 28, 32, 10, '#8a8a9c'); P.el(19, 28, 16, 6, '#1c3048'); P.rc(5, 10, 3, 22, '#6a4424'); P.rc(30, 10, 3, 22, '#6a4424'); P.tri(0, 14, 19, 0, 38, 14, '#8a4a30'); },
                P => { P.ln(19, 12, 19, 24, '#c8b080', 1); P.rc(16, 22, 7, 6, '#8a5a2c'); for (let x = 6; x < 32; x += 7) P.rc(x, 33, 5, 1, '#5c5c70'); }),
            lamp: make(16, 46, P => { P.rc(7, 14, 3, 30, '#3a3a48'); P.rc(4, 42, 9, 3, '#3a3a48'); P.rc(3, 4, 11, 12, '#4a4a58'); }, P => { P.rc(5, 6, 7, 8, '#ffe080'); P.rc(8, 6, 1, 8, '#4a4a58'); }),
            fence: make(46, 22, P => { for (const x of [2, 15, 28, 41]) { P.rc(x, 5, 4, 15, '#a8743c'); P.tri(x, 5, x + 4, 5, x + 2, 1, '#a8743c'); } P.rc(0, 9, 46, 3, '#8a5c2c'); P.rc(0, 15, 46, 3, '#8a5c2c'); }),
            sign: make(30, 32, P => { P.rc(13, 14, 4, 17, '#6a4424'); P.tri(20, 3, 29, 9, 20, 15, '#c89058'); P.rc(2, 4, 20, 11, '#c89058'); }, P => { P.rc(6, 7, 12, 1, '#5a3418'); P.rc(6, 11, 9, 1, '#5a3418'); }),
            log: make(48, 22, P => { P.rc(6, 6, 36, 12, '#7a5030'); P.el(8, 12, 5, 6, '#c89c68'); P.el(42, 12, 4, 6, '#6a4428'); }, P => { P.el(8, 12, 2.5, 3, '#8a6038'); P.ln(14, 9, 34, 9, '#5a381c', 1); P.ln(18, 14, 38, 14, '#5a381c', 1); P.rc(24, 5, 8, 2, '#5a9a40'); }),
            stump: make(24, 20, P => { P.rc(5, 8, 14, 10, '#7a5030'); P.el(12, 8, 7, 4, '#c89c68'); P.tri(2, 18, 7, 12, 8, 18, '#7a5030'); P.tri(16, 18, 17, 12, 22, 18, '#7a5030'); }, P => { P.el(12, 8, 4, 2, '#a87c4c'); P.px(12, 8, '#6a4428'); }),
            tent: make(58, 46, P => { P.tri(2, 42, 29, 4, 56, 42, '#c8a860'); P.tri(18, 42, 29, 16, 40, 42, '#4a3420'); }, P => { P.ln(29, 4, 12, 42, '#9a7c3c', 1); P.ln(29, 4, 46, 42, '#9a7c3c', 1); P.rc(28, 0, 2, 6, '#6a4424'); }),
            ruin: make(58, 52, P => { P.rc(4, 12, 11, 38, '#8a8a9c'); P.rc(40, 26, 11, 24, '#8a8a9c'); P.rc(2, 8, 16, 6, '#9a9aac'); P.rc(20, 40, 16, 10, '#76768a'); }, P => { for (let y = 18; y < 48; y += 8) { P.rc(5, y, 9, 1, '#5c5c70'); if (y > 30) P.rc(41, y, 9, 1, '#5c5c70'); } P.rc(3, 8, 9, 3, '#5a9a40'); P.rc(40, 25, 8, 3, '#5a9a40'); }),
            fern: make(28, 18, P => { for (const [x, y] of [[2, 6], [7, 1], [14, 0], [21, 2], [26, 7]]) P.ln(14, 16, x, y, '#3c8a44', 3); }, P => { P.ln(14, 16, 14, 3, '#7ac860', 1); }),
            flowers: ['#f06090', '#ffe060', '#a0c0ff', '#f0f0f0'].map(c => make(18, 14, P => { for (const [x, y] of [[4, 6], [10, 3], [14, 8], [8, 10]]) { P.ln(x, y, x, 13, '#3c7a34', 1); P.el(x, y, 2.4, 2.4, c); } }, P => { for (const [x, y] of [[4, 6], [10, 3], [14, 8], [8, 10]]) P.px(x, y, '#ffb020'); })),
            crystal: ['#50d8f0', '#b070ff', '#60f0a0'].map(c => make(30, 36, P => { P.tri(6, 32, 11, 8, 16, 32, c); P.tri(11, 34, 18, 2, 24, 34, c); P.tri(20, 34, 25, 16, 29, 34, c); P.el(17, 33, 13, 3, '#4a465c'); }, P => { P.ln(16, 9, 16, 28, '#ffffff', 1); P.ln(10, 14, 10, 27, '#ffffff', 1); })),
            spike: make(24, 38, P => { P.tri(2, 36, 11, 2, 20, 36, '#6a6280'); P.tri(12, 36, 18, 18, 23, 36, '#585070'); }, P => { P.ln(10, 10, 8, 30, '#8a82a0', 1); }),
            cart: make(34, 28, P => { P.tri(2, 6, 32, 6, 28, 20, '#6a5040'); P.rc(5, 6, 24, 14, '#6a5040'); P.el(9, 23, 4, 4, '#3a3a48'); P.el(25, 23, 4, 4, '#3a3a48'); }, P => { for (const [x, y] of [[10, 5], [16, 3], [23, 5]]) P.el(x, y, 4, 3, '#f0c040'); P.rc(5, 12, 24, 2, '#3a3a48'); }),
            bones: make(26, 16, P => { P.ln(3, 12, 16, 6, '#e8e4d0', 2); P.ln(8, 5, 20, 13, '#e8e4d0', 2); P.el(20, 7, 4, 4, '#e8e4d0'); }, P => { P.px(19, 7, '#2a2030'); P.px(22, 7, '#2a2030'); }),
            torch: make(10, 26, P => { P.rc(4, 10, 3, 15, '#6a4424'); P.rc(2, 8, 7, 4, '#4a4a58'); }),
            brazier: make(30, 34, P => { P.rc(12, 16, 6, 14, '#8a6a30'); P.rc(6, 29, 18, 4, '#8a6a30'); P.tri(2, 8, 28, 8, 15, 20, '#c89a40'); P.rc(2, 6, 26, 4, '#e0b050'); }),
            pillar: make(34, 82, P => { P.rc(7, 8, 20, 66, '#a8a4b8'); P.rc(2, 72, 30, 8, '#8a869c'); P.rc(2, 2, 30, 8, '#bcb8cc'); }, P => { for (const x of [12, 17, 22]) P.ln(x, 12, x, 68, '#76728a', 1); P.rc(8, 40, 6, 2, '#5c586c'); }),
            statue: make(36, 60, P => { P.rc(4, 46, 28, 12, '#76728a'); P.tri(8, 46, 18, 16, 28, 46, '#a8a4b8'); P.el(18, 14, 7, 8, '#a8a4b8'); P.ln(29, 8, 29, 46, '#8a869c', 3); }, P => { P.rc(15, 13, 2, 2, '#60f0ff'); P.rc(20, 13, 2, 2, '#60f0ff'); P.rc(10, 50, 16, 2, '#4c4860'); }),
            banner: make(24, 56, P => { P.rc(0, 2, 24, 4, '#c89a40'); P.rc(3, 6, 18, 40, '#8a1c28'); P.tri(3, 46, 12, 46, 3, 55, '#8a1c28'); P.tri(12, 46, 21, 46, 21, 55, '#8a1c28'); }, P => { P.el(12, 24, 6, 6, '#f0c040'); P.tri(6, 20, 9, 13, 12, 20, '#f0c040'); P.tri(12, 20, 15, 13, 18, 20, '#f0c040'); P.rc(10, 23, 2, 2, '#8a1c28'); P.rc(13, 23, 2, 2, '#8a1c28'); }),
            throne: make(64, 84, P => { P.rc(14, 4, 36, 60, '#4a2c58'); P.tri(10, 14, 18, 0, 24, 14, '#c89a40'); P.tri(40, 14, 46, 0, 54, 14, '#c89a40'); P.rc(8, 40, 48, 30, '#c89a40'); P.rc(2, 68, 60, 14, '#76728a'); }, P => { P.rc(18, 12, 28, 40, '#8a1c38'); P.el(32, 20, 4, 4, '#60f0ff'); P.rc(14, 52, 36, 10, '#a82838'); }),
            gold: make(30, 18, P => { P.el(15, 14, 14, 4, '#d8a020'); P.el(12, 10, 8, 5, '#f0c040'); P.el(20, 11, 7, 4, '#f0c040'); }, P => { for (const [x, y] of [[9, 8], [15, 6], [21, 10], [6, 13], [24, 14]]) P.rc(x, y, 2, 2, '#fff4a0'); }),
        };
        return cache;
    }

    // ---------- qué hay en cada sala ----------
    // cada objeto: {x, y (base), im, r (choca si es > 0)}
    const layouts = {};
    function layout(n) {
        if (layouts[n]) return layouts[n];
        const S = sprites(), r = ROOMS[n], mid = r.h / 2, props = [], lights = [], flames = [], smoke = [];
        const put = (im, x, y, rad = 0) => props.push({ x, y, im, r: rad });
        const torch = (x, y) => { put(S.torch, x, y); flames.push([x, y - 20, 1]); lights.push([x, y - 20, 90]); };
        const brazier = (x, y) => { put(S.brazier, x, y, 10); flames.push([x, y - 28, 1.6]); lights.push([x, y - 24, 110]); };
        // manchones de naturaleza, lejos del camino, de los vecinos y entre sí
        const scatter = (kinds, amount, seed, gap, solid) => {
            for (let i = 0, put0 = 0; put0 < amount && i < amount * 25; i++) {
                const x = 24 + hash(i, seed) * (r.w - 48), y = WALL + 22 + hash(seed + 7, i) * (r.h - WALL - 34);
                if (Math.abs(y - mid) < 62 || r.npcs.some(o => Math.hypot(o.x - x, o.y - y) < 60) || props.some(p => Math.hypot(p.x - x, p.y - y) < gap)) continue;
                put(kinds[i % kinds.length], x, y, solid); put0++;
            }
        };

        if (n === 0) {
            [[105, 126], [235, 112], [530, 112], [668, 132], [92, 392]].forEach(([x, y], i) => { put(S.houses[i], x, y, 34); smoke.push([x + 22, y - 74]); });
            put(S.fountain, 478, 184, 26); put(S.stall, 250, 318, 26); put(S.well, 682, 300, 15);
            for (const [x, y] of [[170, 170], [318, 140], [440, 130], [610, 172], [318, 290], [470, 292]]) { put(S.lamp, x, y, 4); lights.push([x, y - 36, 60]); }
            for (let x = 176; x <= 360; x += 46) put(S.fence, x, 404);
            for (let x = 470; x <= 560; x += 46) put(S.fence, x, 404);
            put(S.sign, 724, mid - 42, 6);
            scatter([S.oak, S.pine, S.oak2], 9, 3, 56, 7);
            scatter([...S.flowers, S.bush], 34, 21, 24, 0);
        } else if (n === 1) {
            put(S.tent, 230, 120, 24); put(S.log, 250, 172, 14); flames.push([186, 152, 1.3]); lights.push([186, 150, 90]); put(S.stump, 165, 148, 8);
            put(S.ruin, 620, 118, 22); put(S.ruin, 1180, 390, 22);
            for (const [x, y] of [[520, 350], [880, 120], [1260, 130], [300, 380], [1090, 340]]) put(S.log, x, y, 13);
            for (const [x, y] of [[1310, 86], [1372, 92], [1300, 112]]) put(S.shroom, x, y);
            put(S.sign, 56, mid - 45, 6);
            scatter([S.oak, S.pine, S.oak2, S.pine2], 58, 5, 40, 7);
            scatter([S.stump, S.rock], 14, 9, 36, 9);
            scatter([S.fern, S.bush, S.fern, ...S.flowers, S.shroom], 110, 17, 20, 0);
        } else if (n === 2) {
            for (let x = 90; x < r.w; x += 190) torch(x, WALL + 6);
            [[180, 112], [420, 390], [660, 100], [930, 384], [1180, 108], [1420, 372], [320, 120], [1330, 390]].forEach(([x, y], i) => { const k = i % 3; put(S.crystal[k], x, y, 11); lights.push([x, y - 16, 70]); });
            put(S.cart, 560, 372, 15); put(S.cart, 1250, 362, 15);
            scatter([S.spike, S.spike, S.rock], 30, 31, 34, 8);
            scatter([S.bones, S.shroom], 24, 41, 30, 0);
        } else if (n === 3) {
            for (const x of [70, 200, 500, 630]) put(S.pillar, x, 112, 12);
            for (const x of [70, 630]) put(S.pillar, x, 392, 12);
            put(S.statue, 120, 300, 14); put(S.statue, 580, 300, 14);
            for (const [x, y] of [[270, 104], [430, 104], [130, 160], [570, 160]]) brazier(x, y);
        } else {
            put(S.throne, 610, 128, 28);
            for (const x of [90, 220, 350, 480, 720]) put(S.pillar, x, 108, 12);
            for (const x of [155, 285, 415]) put(S.banner, x, 76);
            for (const x of [90, 350, 620]) put(S.pillar, x, 424, 12);
            for (const [x, y] of [[550, 130], [670, 130], [40, 160], [40, 320]]) brazier(x, y);
            for (const [x, y] of [[660, 160], [560, 168], [700, 340], [180, 390], [520, 400]]) put(S.gold, x, y);
            scatter([S.bones, S.grave, S.spike], 10, 51, 50, 8);
        }
        return (layouts[n] = { props, lights, flames, smoke });
    }

    // ---------- suelo, caminos, agua y paredes: se pintan una vez ----------
    const floors = {};
    const RIVER = { 1: 720, 2: 760 };                    // columna donde pasa el arroyo
    const riverX = (n, y) => RIVER[n] + Math.sin(y / 46) * 26;

    function floor(n) {
        if (floors[n]) return floors[n];
        const r = ROOMS[n], mid = r.h / 2, c = document.createElement('canvas');
        c.width = r.w; c.height = r.h;
        const g = c.getContext('2d');
        const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
        const pick = (tones, v) => tones[Math.max(0, Math.min(tones.length - 1, Math.floor(v * tones.length)))];
        const outside = n < 2;

        if (outside) {
            for (let y = 0; y < r.h; y += 2) for (let x = 0; x < r.w; x += 2) {
                const v = noise(x / 60 + n * 9, y / 60) * 0.7 + noise(x / 14, y / 14) * 0.3 + (hash(x, y) - 0.5) * 0.12;
                const wave = mid + (n ? Math.sin(x / 130) * 16 : 0), off = Math.abs(y - wave) + (noise(x / 11, y / 11) - 0.5) * 16;
                let col = pick(n ? ['#27482f', '#2f5636', '#38643c', '#447442', '#50844a'] : ['#3c6e3a', '#467c40', '#528a46', '#60984e', '#6ea656'], (v - 0.2) * 1.6);
                if (off < 26) col = pick(['#7a5c38', '#8c6c44', '#9c7c50', '#a88a5c'], noise(x / 9, y / 9) + (hash(x, y) - 0.5) * 0.4);
                else if (off < 30) col = '#5c5030';
                R(col, x, y, 2, 2);
            }
            if (n === 0) {                                // plaza y veredas empedradas
                const stone = (x, y) => { R('#565262', x, y, 11, 8); R(pick(['#8e8a98', '#9c98a6', '#aaa6b2'], hash(x, y)), x, y, 10, 7); R('#c0bcc8', x + 1, y + 1, 6, 1); };
                const paved = (x, y) => Math.hypot(x - 390, (y - mid) * 1.5) < 130 || [[105, 126], [235, 112], [530, 112], [668, 132], [92, 392]].some(([hx, hy]) => {
                    const tx = 390, ty = mid, dx = tx - hx, dy = ty - hy, t = Math.max(0, Math.min(1, ((x - hx) * dx + (y - hy - 8) * dy) / (dx * dx + dy * dy)));
                    return Math.hypot(x - hx - dx * t, y - hy - 8 - dy * t) < 13;
                });
                for (let y = WALL; y < r.h; y += 8) for (let x = -8 + ((y / 8) % 2) * 5; x < r.w; x += 11) if (paved(x + 5, y + 4)) stone(x, y);
                // laguna con nenúfares
                for (let y = -30; y <= 30; y += 2) for (let x = -52; x <= 52; x += 2) {
                    const e = Math.hypot(x / 52, y / 30) + (noise(x / 12, y / 12) - 0.5) * 0.18;
                    if (e < 1) R(e > 0.86 ? '#c8b078' : e > 0.7 ? '#4a9ac8' : '#2e78ac', 640 + x, 372 + y, 2, 2);
                }
                for (const [x, y] of [[622, 366], [662, 384], [650, 358]]) { R('#3a8a44', x, y, 10, 5); R('#60b858', x + 2, y, 6, 2); R('#f0a0c0', x + 4, y - 2, 3, 3); }
                // huerta
                R('#6a4a2c', 180, 356, 170, 36);
                for (let y = 362; y < 390; y += 9) for (let x = 186; x < 344; x += 12) { R('#54381e', x - 2, y + 4, 10, 3); R('#4a9a3c', x, y, 6, 5); R(x % 24 < 12 ? '#f08030' : '#e04048', x + 2, y + 1, 3, 3); }
            }
            for (let i = 0; i < r.w * r.h / 420; i++) {   // matas de pasto, florcitas y piedritas
                const x = hash(i, n + 1) * r.w, y = WALL + hash(n + 3, i) * (r.h - WALL), k = hash(i, 77);
                if (Math.abs(y - mid) < 34) { if (k < 0.15) R('#c0a878', x, y, 2, 2); continue; }
                if (k < 0.75) { R(n ? '#5a9a50' : '#82b860', x, y - 3, 1, 4); R(n ? '#5a9a50' : '#82b860', x + 3, y - 2, 1, 3); R('#24422a', x + 1, y, 2, 1); }
                else if (k < 0.88) { const col = pick(['#f2a3c8', '#ffe27a', '#d8e8ff'], hash(i, 5)); R(col, x - 1, y, 4, 2); R(col, x, y - 1, 2, 4); R('#f0a020', x, y, 2, 2); }
                else { R('#8a8898', x, y, 4, 3); R('#b0aebc', x, y, 3, 1); }
            }
        } else if (n === 2) {                              // piso de cueva
            for (let y = 0; y < r.h; y += 2) for (let x = 0; x < r.w; x += 2) {
                const v = noise(x / 40, y / 40) * 0.65 + noise(x / 10, y / 10) * 0.35 + (hash(x, y) - 0.5) * 0.14;
                let col = pick(['#2a2638', '#343046', '#3e3a50', '#48425a', '#544e66'], (v - 0.2) * 1.6);
                if (Math.abs(noise(x / 34 + 5, y / 34 + 2) - 0.5) < 0.012) col = '#1c1828';   // grietas
                if (Math.abs(y - mid) + (noise(x / 12, y / 12) - 0.5) * 18 < 24) col = pick(['#4c4050', '#58485a', '#645262'], noise(x / 8, y / 8));
                R(col, x, y, 2, 2);
            }
            for (let x = 0; x < r.w; x += 14) R('#5a4030', x, mid - 15, 6, 30);      // vías
            for (const y of [mid - 10, mid + 8]) { R('#2a2430', 0, y + 2, r.w, 2); R('#a8a4b4', 0, y, r.w, 2); }
        } else {                                           // templo y trono: losas grandes
            const tones = n === 3 ? ['#54607a', '#5c6884', '#64708c', '#6c7894'] : ['#38223a', '#402842', '#482e48', '#50344e'];
            R(n === 3 ? '#2e3448' : '#1e1020', 0, 0, r.w, r.h);
            for (let y = 0; y < r.h; y += 28) for (let x = -20 + ((y / 28) % 2) * 20; x < r.w; x += 40) {
                R(pick(tones, hash(x + 3, y + n)), x + 1, y + 1, 38, 26); R('rgba(255,255,255,0.12)', x + 1, y + 1, 38, 2); R('rgba(0,0,0,0.25)', x + 1, y + 25, 38, 2);
                if (hash(y, x) > 0.82) { g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 8, y + 3); g.lineTo(x + 16, y + 12); g.lineTo(x + 14, y + 24); g.stroke(); }
            }
            if (n === 3) {                                 // mosaico central
                for (const [rad, col] of [[118, '#8a6a30'], [110, '#3a4058'], [78, '#c89a40'], [72, '#46506e'], [30, '#c89a40'], [24, '#2e3448']]) { g.fillStyle = col; g.beginPath(); g.ellipse(350, 262, rad * 1.5, rad, 0, 0, 7); g.fill(); }
                g.strokeStyle = '#c89a40'; g.lineWidth = 2;
                for (let a = 0; a < 6.28; a += 0.785) { g.beginPath(); g.moveTo(350 + Math.cos(a) * 45, 262 + Math.sin(a) * 30); g.lineTo(350 + Math.cos(a) * 108, 262 + Math.sin(a) * 72); g.stroke(); }
            } else {                                       // alfombra hasta el trono
                R('#c89a40', 0, mid - 32, 610, 64); R('#8a1c28', 0, mid - 28, 608, 56); R('#a42c38', 0, mid - 20, 606, 40);
                for (let x = 20; x < 590; x += 34) { R('#c89a40', x, mid - 3, 6, 6); R('#c89a40', x + 2, mid - 6, 2, 12); }
                R('#c89a40', 582, 122, 56, mid - 90); R('#a42c38', 586, 122, 48, mid - 94);
                for (const y of [WALL + 8, r.h - 46]) { R('#1a0c10', 0, y - 3, r.w, 30); R('#c83c10', 0, y, r.w, 24); }   // canales de lava
            }
        }

        if (RIVER[n]) {                                    // arroyo con puente sobre el camino
            const lava = false;
            for (let y = 0; y < r.h; y += 2) {
                const cx = riverX(n, y) + (noise(y / 9, 3) - 0.5) * 8;
                R(n === 1 ? '#c8b078' : '#1c1828', cx - 36, y, 72, 2); R('#3f8cc0', cx - 30, y, 60, 2); R('#2e6ea4', cx - 20, y, 40, 2); R('#24588c', cx - 8, y, 16, 2);
                if (hash(y, 9) > 0.86) R('#8ac8ec', cx - 24 + hash(y, 4) * 44, y, 8, 1);
            }
            const bx = riverX(n, mid);
            R('rgba(0,0,0,0.35)', bx - 46, mid + 32, 92, 9);
            for (let x = bx - 46; x < bx + 46; x += 10) { R('#3a2414', x, mid - 36, 10, 70); R(x % 20 < 10 ? '#a8743c' : '#996830', x, mid - 34, 9, 66); R('#c89058', x, mid - 34, 9, 2); }
            for (const y of [mid - 42, mid + 30]) { R('#3a2414', bx - 50, y, 100, 7); R('#8a5c2c', bx - 49, y + 1, 98, 4); for (const x of [-50, -18, 14, 44]) { R('#3a2414', bx + x, y - 7, 7, 15); R('#8a5c2c', bx + x + 1, y - 6, 5, 12); } }
        }

        if (outside) {                                     // bosque tupido al fondo y a los costados
            const S = sprites(), trees = [S.pine2, S.pine, S.oak, S.oak2];
            const tree = (x, y, i) => { const im = trees[Math.floor(hash(i, 13) * 4)]; g.drawImage(im, x - im.width / 2, y - im.height + 6); };
            const grad = g.createLinearGradient(0, 0, 0, WALL + 30); grad.addColorStop(0, 'rgba(4,14,10,0.9)'); grad.addColorStop(1, 'rgba(4,14,10,0)');
            g.fillStyle = grad; g.fillRect(0, 0, r.w, WALL + 30);
            for (let k = 0, x = 4; x < r.w + 20; x += 21, k++) tree(x + hash(k, 2) * 9, WALL - 18 + hash(k, 3) * 8, k);
            for (let k = 0, x = 16; x < r.w + 20; x += 25, k++) tree(x + hash(k, 4) * 9, WALL + 6 + hash(k, 5) * 10, k + 300);
            for (let k = 0, x = 0; x < r.w + 30; x += 30, k++) { const bush = S.bush; g.drawImage(bush, x - 14, r.h - 14 + hash(k, 8) * 6); }
        } else {                                           // pared de piedra al fondo
            const tones = n === 2 ? ['#4a4260', '#564e6c', '#625a78'] : n === 3 ? ['#6a748e', '#76809a', '#828ca6'] : ['#4a2a44', '#563250', '#623a5a'];
            R('#120c18', 0, 0, r.w, WALL);
            for (let row = 0; row * 14 < WALL - 6; row++) for (let x = -(row % 2) * 13, i = 0; x < r.w; x += 26, i++) {
                const h = hash(i, row + n), bump = n === 2 ? Math.floor(hash(i + 9, row) * 6) : 0;
                R(pick(tones, h), x + 1, row * 14 + 1 + bump, 24, 12); R('rgba(255,255,255,0.16)', x + 1, row * 14 + 1 + bump, 24, 2);
            }
            R('rgba(0,0,0,0.55)', 0, WALL - 6, r.w, 6); R('rgba(0,0,0,0.25)', 0, WALL, r.w, 10);
            for (let x = 0, i = 0; x < r.w; x += 22, i++) { const h = 8 + hash(i, 61) * 14; g.fillStyle = tones[0]; g.beginPath(); g.moveTo(x, r.h); g.lineTo(x + 12, r.h - (n === 2 ? h : 9)); g.lineTo(x + 24, r.h); g.fill(); }
        }
        const v = g.createRadialGradient(r.w / 2, mid, r.h * 0.4, r.w / 2, mid, Math.max(r.w, r.h) * 0.7);
        v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.28)');
        g.fillStyle = v; g.fillRect(0, 0, r.w, r.h);
        return (floors[n] = c);
    }

    const dot = (g, x, y, rad, color, alpha = 1) => { g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.globalAlpha = 1; };

    // lo que se mueve pegado al suelo: agua, lava y runas
    function ground(g, n, t, lit) {
        const r = ROOMS[n];
        g.drawImage(floor(n), 0, 0);
        if (RIVER[n]) for (let i = 0; i < 40; i++) {
            const y = (hash(i, 1) * r.h + t * 34) % r.h;
            if (Math.abs(y - r.h / 2) < 44) continue;
            g.fillStyle = 'rgba(190,230,255,0.55)'; g.fillRect(riverX(n, y) - 22 + hash(i, 2) * 40, y, 2, 6);
        }
        if (n === 0) for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(200,240,255,0.6)'; g.fillRect(600 + hash(i, 3) * 80, 358 + hash(i, 4) * 26 + Math.sin(t * 2 + i) * 2, 6 + Math.sin(t * 3 + i) * 3, 1); }
        if (n === 4) for (const y0 of [WALL + 8, r.h - 46]) for (let i = 0; i < 46; i++) {
            const x = (hash(i, y0) * r.w + t * 9) % r.w, y = y0 + 4 + hash(y0, i) * 15;
            dot(g, x, y, 3 + Math.sin(t * 3 + i) * 2, i % 3 ? '#ff8a20' : '#ffd040', 0.85);
        }
        if (n === 3) {
            g.lineWidth = 3;
            for (const [x, y] of PLATES) {
                const on = lit(x, y);
                g.strokeStyle = on ? '#ffd84a' : 'rgba(120,200,255,0.3)'; g.globalAlpha = on ? 0.7 + Math.sin(t * 8) * 0.3 : 1;
                g.beginPath(); g.moveTo(x, y); g.lineTo(350 + (x < 350 ? -40 : 40), y); g.lineTo(350, 262); g.stroke(); g.globalAlpha = 1;
            }
            dot(g, 350, 262, 14 + Math.sin(t * 2) * 2, '#60d8ff', 0.4);
        }
    }

    // llamas y humo (encima de los objetos)
    function above(g, n, t) {
        const L = layout(n);
        for (const [x, y, s] of L.flames) {
            dot(g, x, y, 13 * s, '#ff9020', 0.14);
            for (let i = 0; i < 4; i++) {
                const k = (t * 2.2 + i * 0.27 + x * 0.013) % 1;
                dot(g, x + Math.sin(t * 9 + i * 2 + x) * 2 * s, y - k * 13 * s, (1 - k) * 4.5 * s, k < 0.3 ? '#fff0a0' : k < 0.65 ? '#ffa020' : '#e04010');
            }
        }
        for (const [x, y] of L.smoke) for (let i = 0; i < 4; i++) {
            const k = (t * 0.25 + i * 0.25 + x * 0.007) % 1;
            dot(g, x + Math.sin(k * 5 + x) * 5 + k * 12, y - k * 42, 3 + k * 6, '#e0e0ea', 0.35 * (1 - k));
        }
        const r = ROOMS[n];
        for (let i = 0; i < (n === 1 ? 44 : 20); i++) {   // hojas, mariposas o chispas
            const x = (hash(i, 91) * r.w + t * (n < 2 ? 14 : 3) + Math.sin(t + i) * 12) % r.w;
            if (n === 0) { const y = 80 + hash(91, i) * (r.h - 110) + Math.sin(t * 2 + i) * 10, flap = Math.abs(Math.sin(t * 14 + i)) * 4;
                if (i < 9) { g.fillStyle = ['#ffe060', '#ff90c0', '#a0d0ff'][i % 3]; g.fillRect(x - flap, y, flap, 3); g.fillRect(x + 1, y, flap, 3); } }
            else if (n === 1) { const y = (hash(91, i) * r.h + t * 22) % r.h; g.globalAlpha = 0.85; g.fillStyle = ['#a8d860', '#e0a030', '#7ab848'][i % 3]; g.fillRect(x, y, 4, 2 + (Math.sin(t * 5 + i) > 0)); g.globalAlpha = 1; }
            else { const y = r.h - ((hash(91, i) * r.h + t * (n === 4 ? 30 : 9)) % r.h); dot(g, x, y, 1.3, n === 4 ? '#ff9030' : n === 3 ? '#80e0ff' : '#c0b0e0', 0.5 + Math.sin(t * 3 + i) * 0.3); }
        }
    }

    return { WALL, layout, ground, above };
})();
