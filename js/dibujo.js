// Todo el dibujo de la pantalla grande: mapa, personajes, efectos y textos.
'use strict';

const W = 1280, H = 720;
const ctx = document.getElementById('c').getContext('2d');

// héroes: cuerpo y arma van por separado (mirando a la derecha) y se animan por código
const load = src => Object.assign(new Image(), { src });
const HERO_IMG = Object.fromEntries(ORDER.map(c => [c, { full: load(`img/${c}.png`), body: load(`img/${c}-cuerpo.png`), weapon: load(`img/${c}-arma.png`) }]));
const PIVOT = { guerrero: [22, 90], mago: [85, 94], curandero: [83, 84], arquero: [102, 80] };   // la mano, en píxeles de la imagen
const ease = k => 1 - (1 - k) * (1 - k);

// cómo se mueve el arma en cada acción: giro, avance, altura y tamaño
function weaponPose(clase, act, k) {
    const p = { a: 0, x: 0, y: 0, s: 1 };
    if (!act) return p;
    const hit = ease(clamp((k - 0.25) / 0.5, 0, 1)), wind = clamp(k / 0.25, 0, 1);
    if (clase === 'guerrero') {
        const heavy = act !== 'light';
        p.a = k < 0.25 ? -0.7 * wind * (heavy ? 1.6 : 1) : -0.7 + hit * (heavy ? 3.5 : 3);
        p.x = hit * 17; p.y = heavy ? -Math.sin(hit * Math.PI) * 12 : -Math.sin(hit * Math.PI) * 4; p.s = heavy ? 1.55 : 1.15;
    } else if (clase === 'arquero') {
        p.x = k < 0.25 ? -3 * wind : 6 * (1 - hit); p.s = act === 'light' ? 1.1 : 1.4;
    } else if (act === 'light') { p.a = k < 0.25 ? -0.5 * wind : -0.5 + hit * 1.7 * (1 - clamp((k - 0.75) * 4, 0, 1)); p.x = hit * 4; }
    else { p.a = ease(k) * Math.PI * 2; p.y = -Math.sin(k * Math.PI) * 9; p.s = 1.35; }
    return p;
}

function sprite(g, clase, o) {
    const img = HERO_IMG[clase];
    if (!img.body.naturalWidth || !img.weapon.naturalWidth) return;
    const W0 = img.body.naturalWidth, H0 = img.body.naturalHeight, u = 32 / H0, cut = Math.round(H0 * 0.81);
    const step = o.moving && !o.z ? Math.sin(o.t / 65) : 0;
    let sx = 1, sy = 1;
    if (o.z) { const v = clamp(Math.abs(o.vz) / 220, 0, 1); sy = 1 + v * 0.18; sx = 1 - v * 0.12; }
    else if (o.land > 0) { const v = o.land / 0.14; sy = 1 - v * 0.28; sx = 1 + v * 0.25; }
    else if (!o.moving) { sy = 1 + Math.sin(o.t / 330) * 0.035; sx = 1 - Math.sin(o.t / 330) * 0.02; }
    const k = o.act ? clamp(o.k, 0, 1) : 0;
    const lean = o.act ? (k < 0.25 ? -0.18 * (k / 0.25) : 0.28 * (1 - k)) : step * 0.11;

    g.save();
    g.translate(o.x, o.y - (o.z || 0) - Math.abs(step) * 3);
    if (o.flip) g.scale(-1, 1);
    if (o.spin) { g.translate(0, -16); g.rotate(o.spin); g.translate(0, 16); }
    g.rotate(lean); g.scale(sx * u, sy * u); g.translate(-W0 / 2, -H0);
    g.imageSmoothingEnabled = true;
    g.drawImage(img.body, 0, 0, W0, cut, 0, 0, W0, cut);                       // torso
    for (const [from, side] of [[0, 1], [W0 / 2, -1]]) {                        // cada pierna sube por turno
        const lift = Math.max(0, step * side) * 11 + (o.z ? (side > 0 ? 9 : 3) : 0);
        g.drawImage(img.body, from, cut, W0 / 2, H0 - cut, from + step * side * 5, cut - lift, W0 / 2, H0 - cut);
    }
    const p = weaponPose(clase, o.act, k), [px, py] = PIVOT[clase];
    if (!o.act) p.a = step * 0.22 + Math.sin(o.t / 330) * 0.05;
    g.translate(px + p.x / u * 0.5, py + p.y / u * 0.5); g.rotate(p.a); g.scale(p.s, p.s);
    g.drawImage(img.weapon, -px, -py);
    g.restore();
}

// vecinos con los sprites de Maguillos
const LOOK = {
    guerrero: g => o => sprite(g, 'guerrero', o),
    arquero: g => o => sprite(g, 'arquero', o),
    mago: g => o => sprite(g, 'mago', o),
    curandero: g => o => sprite(g, 'curandero', o),
    rosa: g => o => Civ.draw(g, 'tormenta', 2, o),
    bruno: g => o => Civ.draw(g, 'druida', 3, o),
    lila: g => o => Civ.draw(g, 'hielo', 1, o),
};

function text(s, x, y, size, color = '#fff', align = 'center') {
    ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.lineWidth = size / 6; ctx.strokeStyle = '#1a1018'; ctx.lineJoin = 'round';
    ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function disc(x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
function shadow(x, y, r) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill(); }
function bar(x, y, w, v, color) {
    ctx.fillStyle = '#1a1018'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
    ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, w * clamp(v, 0, 1), 3);
}
const screen = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];

const CHICO = 0.75;                                  // tamaño de personajes y bichos (1 = original)
function small(o, fn) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(CHICO, CHICO); ctx.translate(-o.x, -o.y); fn(o); ctx.restore();
}

function drawHero(h) {
    const draw = LOOK[h.clase](ctx), t = clock * 1000 + ORDER.indexOf(h.clase) * 333;
    const flip = Math.cos(h.face) < -0.1;
    for (const p of h.trail) { ctx.globalAlpha = p.t * 2; draw({ x: p.x, y: p.y, z: h.z, vz: 0, flip, t, moving: true }); }
    ctx.globalAlpha = 1;
    const low = 1 - clamp(h.z / 60, 0, 0.6);
    shadow(h.x, h.y, 9 * low);
    ctx.lineWidth = 1.5; ctx.strokeStyle = CLASSES[h.clase].color; ctx.beginPath(); ctx.ellipse(h.x, h.y, 11 * low, 4.4 * low, 0, 0, Math.PI * 2); ctx.stroke();
    if (h.hp <= 0) {
        ctx.save(); ctx.translate(h.x, h.y - 4); ctx.rotate(-Math.PI / 2); ctx.globalAlpha = 0.7; draw({ x: 0, y: 16, t }); ctx.restore();
        bar(h.x, h.y + 7, 24, h.rev / 1.8, '#80ffa0');
        return;
    }
    if (h.hurt > 0 && Math.floor(clock * 25) % 2) ctx.globalAlpha = 0.35;
    const k = h.act ? 1 - h.actT / h.actMax : 0;
    let spin = 0;
    if (h.z > 0 && h.spin) spin = clamp(h.airT / 0.5, 0, 1) * Math.PI * 2;                           // voltereta al saltar
    if (h.act === 'heavy' && h.clase === 'guerrero' && k > 0.25) spin = Math.sin((k - 0.25) / 0.75 * Math.PI) * 0.5;
    const lunge = h.act && k > 0.25 ? Math.sin((k - 0.25) / 0.75 * Math.PI) * (h.act === 'light' ? 5 : 9) * (h.clase === 'guerrero' ? 1 : -0.6) : 0;
    draw({ x: h.x + Math.cos(h.face) * lunge, y: h.y + Math.sin(h.face) * lunge * 0.5, z: h.z, vz: h.vz, land: h.land, spin, flip, t,
        act: h.act, k, moving: Math.hypot(h.vx, h.vy) > 15 });
    ctx.globalAlpha = 1;
    if (h.swing > 0 && h.clase === 'guerrero') {
        const big = h.combo === 2 || h.act !== 'light', max = h.swingMax, q = 1 - h.swing / max, side = h.combo === 1 ? -1 : 1;
        const full = h.combo === 2 && h.act === 'light';
        const from = full ? h.face : h.face - 1.5 * side, to = from + (full ? 6.3 : 3 * side) * q;
        ctx.lineCap = 'round';
        for (const [w, color] of [[big ? 14 : 9, 'rgba(255,220,170,0.45)'], [big ? 5 : 3, '#ffffff']]) {
            ctx.beginPath(); ctx.arc(h.x, h.y - 10 - h.z, big ? 42 : 30, from, to, side < 0 && !full);
            ctx.lineWidth = w * (1 - q * 0.5); ctx.strokeStyle = color; ctx.stroke();
        }
    }
    bar(h.x, h.y + 7, 22, h.hp / maxHp(h), h.hp / maxHp(h) > 0.35 ? '#60e060' : '#ff6050');
}

function drawBug(b) {
    const flying = b.ai === 'swoop' || b.type === 'dragon';
    const hop = b.ai === 'hop' && b.t % 1.1 > 0.6 ? Math.sin((b.t % 1.1 - 0.6) / 0.5 * Math.PI) * 9 : flying ? 8 + Math.sin(b.t * 6) * 3 : 0;
    const im = Monsters.get(b.art, Math.floor(b.t * 7) % 4, b.flash > 0);
    const k = b.type === 'dragon' ? 1.4 : 1, born = b.born > 0 ? 1 - b.born * 1.6 : 1;
    const w = im.width * k * born, h = im.height * k * born;
    shadow(b.x, b.y + 2, b.r);
    const face = nearest(b, alive(), 9999);
    ctx.save(); ctx.translate(b.x, b.y - hop);
    if (face && face.x < b.x && (b.art === 'lobo')) ctx.scale(-1, 1);
    ctx.drawImage(im, -w / 2, -h + 6, w, h);
    ctx.restore();
    if (b.phase === 'aim') {
        ctx.strokeStyle = 'rgba(255,70,50,0.7)'; ctx.lineWidth = b.r; ctx.beginPath(); ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x + Math.cos(b.dir) * 90, b.y + Math.sin(b.dir) * 90); ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (b.hp < b.max && b.type !== 'dragon') bar(b.x, b.y + 8, b.r * 2, b.hp / b.max, '#ff5060');
}

function drawDecor(d) {
    if (d.barrel) {
        shadow(d.x, d.y + 2, 9);
        ctx.fillStyle = '#1a1018'; ctx.fillRect(d.x - 8, d.y - 17, 16, 20);
        ctx.fillStyle = '#a8703c'; ctx.fillRect(d.x - 7, d.y - 16, 14, 18);
        ctx.fillStyle = '#5a5a6c'; ctx.fillRect(d.x - 7, d.y - 12, 14, 2); ctx.fillRect(d.x - 7, d.y - 3, 14, 2);
        return;
    }
    ctx.drawImage(d.im, Math.round(d.x - d.im.width / 2), Math.round(d.y - d.im.height + 4));
}

function drawCat(x, y) {
    shadow(x, y + 1, 7);
    disc(x, y - 4, 6, '#f0a050'); disc(x, y - 12, 5, '#f0a050');
    ctx.fillStyle = '#f0a050'; ctx.fillRect(x - 5, y - 19, 3, 5); ctx.fillRect(x + 2, y - 19, 3, 5);
    ctx.fillStyle = '#1a1018'; ctx.fillRect(x - 3, y - 13, 2, 2); ctx.fillRect(x + 1, y - 13, 2, 2);
}

function drawNpc(n) {
    if (n.id === 'michi') drawCat(n.x, n.y);
    else if (n.id === 'fantasma') {
        const im = Art.monster('fantasma', Math.floor(clock * 5) % 4);
        ctx.globalAlpha = 0.75; ctx.drawImage(im, n.x - im.width / 2, n.y - im.height + Math.sin(clock * 3) * 4); ctx.globalAlpha = 1;
    } else { shadow(n.x, n.y, 8); LOOK[n.id](ctx)({ x: n.x, y: n.y, dir: 'down', t: clock * 1000 }); }
}

function drawWorld() {
    const r = ROOMS[room];
    ctx.save();
    ctx.translate(W / 2 + rnd(-shake, shake), H / 2 + rnd(-shake, shake));
    ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    ctx.imageSmoothingEnabled = false;
    Escenario.ground(ctx, room, clock, (x, y) => quest.door || alive().some(h => Math.hypot(h.x - x, h.y - y) < 20));

    if (room === 3) for (const [x, y] of PLATES) {
        const on = quest.door || alive().some(h => Math.hypot(h.x - x, h.y - y) < 20);
        ctx.fillStyle = '#1a1018'; ctx.fillRect(x - 19, y - 15, 38, 30);
        ctx.fillStyle = on ? '#ffd84a' : '#70708a'; ctx.fillRect(x - 17, y - 13 + (on ? 2 : 0), 34, 26 - (on ? 2 : 0));
    }
    for (const w of warns) {
        ctx.globalAlpha = 0.25; disc(w.x, w.y, w.r, '#ff3020');
        ctx.globalAlpha = 0.45; disc(w.x, w.y, w.r * (1 - w.t / w.max), '#ff7030'); ctx.globalAlpha = 1;
    }
    if (exitOpen()) text('➤', r.w - 26 + Math.sin(clock * 5) * 4, r.h / 2, 30, '#80ff90');
    else if (room < 4 && !arena) { ctx.fillStyle = '#4a2c1c'; ctx.fillRect(r.w - 12, r.h / 2 - 65, 12, 130); }
    if (room === 4 && quest.step === 'done') {
        ctx.globalAlpha = 0.4; disc(380, 220, 44 + Math.sin(clock * 4) * 4, '#ffe070'); ctx.globalAlpha = 1; text('🏮', 380, 216, 34);
    }
    for (const d of drops) {
        if (d.kind === 'heart') text('❤', d.x, d.y - 4, 13, '#ff5060');
        else { disc(d.x, d.y - 3, 3.5, '#1a1018'); disc(d.x, d.y - 3, 2.5, Math.floor(clock * 8 + d.x) % 4 ? '#ffd030' : '#fff4a0'); }
    }

    // todo lo que tiene altura, ordenado de atrás hacia adelante
    const items = [];
    for (const d of decor) if (!d.barrel || d.hp > 0) items.push([d.y, () => drawDecor(d)]);
    for (const n of r.npcs) if (!(n.id === 'michi' && quest.cat)) items.push([n.y, () => small(n, drawNpc)]);
    for (const b of bugs) items.push([b.y, () => small(b, drawBug)]);
    for (const h of list()) items.push([h.y, () => small(h, drawHero)]);
    if (quest.cat && list().length) { const h = list()[0]; items.push([h.y + 9, () => small({ x: h.x - 18, y: h.y + 9 }, p => drawCat(p.x, p.y))]); }
    items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
    Escenario.above(ctx, room, clock);

    for (const s of shots) {
        const a = Math.atan2(s.vy, s.vx);
        if (s.kind === 'flecha') {
            ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - Math.cos(a) * 11, s.y - Math.sin(a) * 11); ctx.stroke();
            disc(s.x, s.y, 1.8, '#ffffff');
            ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - Math.cos(a) * 26, s.y - Math.sin(a) * 26); ctx.stroke(); ctx.globalAlpha = 1;
        } else {
            const color = s.kind === 'fuego' ? '#ff8020' : s.kind === 'hielo' ? '#60c8ff' : s.kind === 'luz' ? '#80ffa0' : s.fire ? '#ff4020' : '#b0e040';
            const size = s.kind === 'hielo' ? 9 : s.kind === 'fuego' || s.fire ? 5 : 3.5;
            ctx.globalAlpha = 0.35; disc(s.x, s.y, size * 2, color); ctx.globalAlpha = 1;
            disc(s.x, s.y, size, color); disc(s.x, s.y, size * 0.45, '#fff');
        }
    }
    for (const f of fx) {
        ctx.globalAlpha = clamp(f.t * 3, 0, 1);
        if (f.kind === 'dot') { ctx.fillStyle = f.color; ctx.fillRect(f.x, f.y - 6, f.size, f.size); }
        else if (f.kind === 'ring') { ctx.strokeStyle = f.color; ctx.lineWidth = 6 * f.t * 3; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 - f.t * 2), 0, Math.PI * 2); ctx.stroke(); }
        else text(f.text, f.x, f.y, f.text.endsWith('!') ? 12 : 9, f.color);
    }
    ctx.globalAlpha = 1;
    if (arena) for (const x of [arena.x - 215, arena.x + 215]) for (let y = 10; y < r.h; y += 16) {   // barrera mágica
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(clock * 6 + y); disc(x + Math.sin(clock * 3 + y) * 3, y, 5, '#b070ff'); ctx.globalAlpha = 1;
    }
    ctx.restore();
}

let dark = null;
function light() {                                   // oscuridad con luz alrededor de cada héroe
    const r = ROOMS[room];
    if (room === 0) return;
    dark = dark || Object.assign(document.createElement('canvas'), { width: W / 4, height: H / 4 });
    const g = dark.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    g.fillStyle = r.floor === 'bosque' ? 'rgba(6,14,30,0.25)' : 'rgba(6,4,16,0.55)'; g.fillRect(0, 0, dark.width, dark.height);
    g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, radius) => {
        const [sx, sy] = screen(x, y), px = sx / 4, py = sy / 4, pr = radius * cam.z / 4;
        const grad = g.createRadialGradient(px, py, pr * 0.2, px, py, pr);
        grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grad; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
    };
    for (const h of list()) hole(h.x, h.y - 8, 110);
    for (const s of shots) hole(s.x, s.y, 34);
    for (const n of r.npcs) hole(n.x, n.y, 60);
    for (const [x, y, radius] of Escenario.layout(room).lights) if (Math.abs(x - cam.x) < 700 / cam.z + radius) hole(x, y, radius + Math.sin(clock * 7 + x) * 4);
    const king = bugs.find(b => b.type === 'dragon');
    if (king) hole(king.x, king.y - 20, 120);
    ctx.drawImage(dark, 0, 0, W, H);
    for (let i = 0; i < 24; i++) {                       // luciérnagas
        const x = (Art.hash(i, 1) * W + Math.sin(clock * 0.5 + i) * 60), y = (Art.hash(i, 2) * H + Math.cos(clock * 0.7 + i * 2) * 40);
        ctx.globalAlpha = 0.3 + 0.3 * Math.sin(clock * 3 + i); disc(x, y, 2.5, r.floor === 'bosque' ? '#d8ff80' : '#c0a0ff'); ctx.globalAlpha = 1;
    }
}

function drawHud() {
    const r = ROOMS[room];
    // nombres de los vecinos y globo de atención
    for (const n of r.npcs) {
        if (n.id === 'michi' && quest.cat) continue;
        const [x, y] = screen(n.x, n.y - 28);
        text(T(n.id), x, y, 17, '#ffd84a');
        const mark = (n.id === 'rosa' && ['talk', 'done'].includes(quest.step)) || (n.id === 'bruno' && quest.cat && !quest.sharp) || n.id === 'michi';
        if (mark) text('!', x, y - 28 + Math.sin(clock * 5) * 4, 34, '#ffe040');
    }
    for (const h of list()) {                            // nombre sobre la cabeza
        const [x, y] = screen(h.x, h.y - 30 - h.z * CHICO);
        text(nameOf(h), x, y, 17, '#fff');
        ctx.fillStyle = CLASSES[h.clase].color; ctx.fillRect(x - 14, y + 10, 28, 3);
    }
    if (test && heroes[leader]) { const [x, y] = screen(heroes[leader].x, heroes[leader].y - 42 - heroes[leader].z * CHICO); text('▼', x, y + Math.sin(clock * 6) * 3, 20, '#ffd84a'); }

    text(T('r_' + r.id), 20, 24, 26, '#ffd84a', 'left');
    text(T(goal()), 20, 54, 18, '#fff', 'left');
    if (!quest.cat && quest.step !== 'talk') text(T('g_michi'), 20, 80, 15, '#a0d8ff', 'left');
    text(`${T('level')} ${team.level}`, W / 2 - 150, 24, 22, '#ffd84a', 'right');
    ctx.fillStyle = '#1a1018'; ctx.fillRect(W / 2 - 138, 17, 276, 14);
    ctx.fillStyle = '#ffd030'; ctx.fillRect(W / 2 - 135, 20, 270 * team.xp / need(), 8);
    text(`● ${team.coins}`, W / 2 + 150, 24, 20, '#ffd030', 'left');
    if (!test) text(`${T('code')}: ${code}`, W - 190, 24, 18, '#fff', 'right');

    list().forEach((h, i) => {                           // fichas del equipo
        const x = 20 + i * 200, y = H - 52;
        ctx.fillStyle = 'rgba(16,12,24,0.75)'; ctx.fillRect(x, y, 190, 40);
        ctx.fillStyle = CLASSES[h.clase].color; ctx.fillRect(x, y, 5, 40);
        text(`${CLASSES[h.clase].icon} ${nameOf(h)}`, x + 12, y + 13, 16, '#fff', 'left');
        ctx.fillStyle = '#1a1018'; ctx.fillRect(x + 12, y + 27, 168, 7);
        ctx.fillStyle = h.hp / maxHp(h) > 0.35 ? '#60e060' : '#ff6050'; ctx.fillRect(x + 12, y + 27, 168 * clamp(h.hp / maxHp(h), 0, 1), 7);
        if (h.sp <= 0) text('★', x + 174, y + 13, 18, '#ffd84a');
    });
    const king = bugs.find(b => b.type === 'dragon');
    if (king) {
        ctx.fillStyle = '#1a1018'; ctx.fillRect(W / 2 - 304, 56, 608, 22);
        ctx.fillStyle = '#e03848'; ctx.fillRect(W / 2 - 300, 60, 600 * king.hp / king.max, 14);
        text(T('boss'), W / 2, 94, 20, '#ff9090');
    }
    if (room === 3 && !quest.door) text(T('plates'), W / 2, 110, 24, '#ffd84a');
    else if (exitOpen() && alive().some(h => h.x > r.w - 160)) text(T('together'), W / 2, 110, 24, '#80ff90');
    if (present().some(h => h.hp <= 0)) text(T('revive'), W / 2, 145, 22, '#80ffa0');
    if (noteT > 0) text(T(note), W / 2, 200, 46, note === 'fell' || note === 'ambush' ? '#ff9090' : '#ffd84a');
    if (test) text(T('keys'), W - 16, H - 66, 14, '#fff', 'right');
    if (dialog) {
        ctx.fillStyle = 'rgba(16,12,24,0.93)'; ctx.fillRect(90, H - 230, W - 180, 160);
        ctx.strokeStyle = '#8c5c38'; ctx.lineWidth = 5; ctx.strokeRect(90, H - 230, W - 180, 160);
        text(T(dialog.who), 122, H - 200, 26, '#ffd84a', 'left');
        text(T(dialog.lines[dialog.i]), W / 2, H - 145, 26);
        text(`${test ? 'E' : T('next')} ▶`, W - 122, H - 95, 18, '#80ff90', 'right');
    }
    if (state === 'win') {
        ctx.fillStyle = 'rgba(10,8,16,0.75)'; ctx.fillRect(0, 0, W, H);
        text(T('win'), W / 2, 250, 80, '#ffd84a'); text(T('winSub'), W / 2, 340, 34);
        text(`${T('level')} ${team.level}  ·  ● ${team.coins}`, W / 2, 400, 26, '#ffd030');
        text(T('again'), W / 2, 480, 48, '#80ff90'); text(T('press'), W / 2, 530, 18);
    }
}

function drawLobby() {
    ctx.fillStyle = '#1e3826'; ctx.fillRect(0, 0, W, H);
    text(T('title'), W / 2, 70, 68, '#ffd84a');
    if (qr) {
        const n = qr.getModuleCount(), s = Math.floor(320 / n), size = n * s, x0 = 90, y0 = 170;
        ctx.fillStyle = '#fff'; ctx.fillRect(x0 - 16, y0 - 16, size + 32, size + 32);
        ctx.fillStyle = '#000';
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(x0 + c * s, y0 + r * s, s, s);
        text(T('scan'), x0 + size / 2, y0 + size + 45, 22);
        text(`${T('code')}: ${code}`, x0 + size / 2, y0 + size + 85, 34, '#ffd84a');
    } else text(netOk ? T('connecting') : T('nonet'), 250, 330, 24);
    ctx.imageSmoothingEnabled = false;
    ORDER.forEach((c, i) => {
        const y = 190 + i * 100, h = heroes[c];
        ctx.fillStyle = h ? CLASSES[c].color : 'rgba(255,255,255,0.1)'; ctx.fillRect(520, y - 42, 670, 84);
        ctx.save(); ctx.translate(570, y + 32); ctx.scale(2.3, 2.3); LOOK[c](ctx)({ x: 0, y: 0, dir: 'down', t: performance.now() + i * 333, moving: !!h }); ctx.restore();
        text(h ? `${h.name ? h.name + ' · ' : ''}${T(c)} ✔` : `${T(c)} (${T('free')})`, 625, y - 14, 30, '#fff', 'left');
        text(T('d_' + c), 625, y + 22, 18, '#fff', 'left');
    });
    if (list().length) { text(T('start'), 855, 600, 56, '#80ff90'); text(T('press'), 855, 642, 18); }
    if (/^(localhost|127\.|$)/.test(location.hostname)) text(T('local'), W / 2, 700, 18, '#ff9090');
}

(function loop() {
    testBtn.style.display = state === 'lobby' ? '' : 'none';
    testBtn.textContent = T('test');
    if (state === 'lobby') drawLobby();
    else { drawWorld(); light(); drawHud(); }
    requestAnimationFrame(loop);
})();
