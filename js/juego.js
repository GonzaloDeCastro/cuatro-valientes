// Pantalla grande: simula la aventura. Los celulares mandan movimiento, ataque, esquivar, poder y hablar.
'use strict';

const SPECIAL_CD = 10, DASH_CD = 1.1;
let lang = savedLang();
const T = k => TEXT[lang][k];

let state = 'lobby';            // lobby | play | win
let test = false, leader = 'guerrero';
let heroes = {};                // clase -> héroe
let bugs = [], shots = [], fx = [], drops = [], warns = [], decor = [];
let room = 0, quest, dialog = null, arena = null, note = '', noteT = 0, clock = 0;
let team = { level: 1, xp: 0, coins: 0 };
let shake = 0, freeze = 0;
const cam = { x: 380, y: 210, z: 2.2 };
let peer = null, code = '', qr = null, netOk = false;
const keys = new Set();

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const list = () => ORDER.filter(c => heroes[c]).map(c => heroes[c]);
const present = () => list().filter(h => h.bot || (h.conn && h.conn.open));
const alive = () => present().filter(h => h.hp > 0);
const nearest = (from, arr, max) => {
    let best = null, bd = max;
    for (const o of arr) { const d = dist(from, o) - (o.r || 0); if (d < bd) { bd = d; best = o; } }
    return best;
};
const say = (k, secs = 3) => { note = k; noteT = secs; };
const maxHp = h => CLASSES[h.clase].hp + (team.level - 1) * 12;
const power = () => (1 + (team.level - 1) * 0.1) * (quest.sharp ? 1.3 : 1);
const need = () => 14 + team.level * 10;
const nameOf = h => h.name || T(h.clase);
const send = (h, msg) => { if (h.conn && h.conn.open) h.conn.send(msg); };
const buzz = (h, ms) => send(h, { t: 'buzz', ms });

// ---------- partida ----------
function addHero(clase, conn, cid, name = '') {
    const i = ORDER.indexOf(clase);
    const h = { clase, conn, cid, name, bot: false, x: 340 + i * 26, y: 230, vx: 0, vy: 0, dx: 0, dy: 0, face: 0, atk: false, swing: 0, combo: 0, comboT: 0,
        hp: CLASSES[clase].hp, cd: 0, sp: 0, dash: 0, dashT: 0, safe: 0, rev: 0, z: 0, vz: 0, airT: 0, land: 0, spin: false, airUsed: false, act: null, actT: 0, actMax: 1, pending: null, swingMax: 0.16, healT: 0, hurt: 0, trail: [] };
    heroes[clase] = h;
    return h;
}

function start() {
    if (!list().length || state === 'play') return;
    quest = { step: 'talk', cat: false, sharp: false, cleared: {}, door: false };
    team = { level: 1, xp: 0, coins: 0 };
    for (const h of list()) { const bot = h.bot; addHero(h.clase, h.conn, h.cid, h.name).bot = bot; }
    state = 'play';
    enter(0, 'start');
}

function startTest() {
    if (state !== 'lobby') return;
    test = true;
    for (const c of ORDER) if (!heroes[c]) addHero(c, null, c).bot = true;
    leader = list().find(h => h.bot).clase;
    start();
}

function enter(n, from) {
    room = n;
    const r = ROOMS[n];
    bugs = []; shots = []; fx = []; drops = []; warns = []; dialog = null; arena = null;
    list().forEach((h, i) => {
        h.x = from === 'left' ? 50 : from === 'right' ? r.w - 60 : r.w / 2 - 40 + i * 26;
        h.y = from === 'start' ? r.h * 0.55 : r.h / 2 - 34 + i * 23;
        h.vx = h.vy = 0; h.trail = [];
        if (h.hp <= 0) h.hp = maxHp(h) * 0.5;
    });
    // objetos del lugar (los que tienen radio frenan el paso) y barriles
    decor = Escenario.layout(n).props.map(p => ({ ...p }));
    const spot = i => ({ x: 20 + Art.hash(i, n + 3) * (r.w - 40), y: 20 + Art.hash(n + 9, i) * (r.h - 30) });
    for (let i = 0; i < (r.barrels || 0); i++) {
        const p = spot(i + 700);
        let y = clamp(p.y, Escenario.WALL + 24, r.h - 20);
        if (Math.abs(y - r.h / 2) < 55) y = r.h / 2 + (y < r.h / 2 ? -55 : 55);     // el camino queda libre
        decor.push({ x: p.x, y, barrel: true, r: 8, hp: 1 });
    }
    cam.x = list()[0]?.x || r.w / 2; cam.y = r.h / 2;
    Sonido.song(r.song);
}

function spawnBug(type, x, y) {
    const b = BUGS[type], n = Math.max(1, present().length);
    const hp = b.hp * (type === 'dragon' || type === 'golem' ? 0.3 + n * 0.22 : 0.7 + n * 0.1);
    const bug = { ...b, type, x, y, kx: 0, ky: 0, hp, max: hp, t: rnd(0, 2), phase: 'go', wait: 0.8, bite: 0, flash: 0, born: 0.5, turn: 0 };
    bugs.push(bug);
    burst(x, y, '#c090ff', 10);
    return bug;
}

function launchWave() {
    const r = ROOMS[room], f = arena.fight, n = Math.max(1, present().length);
    const wave = f.waves[arena.wave];
    const extra = wave.length > 1 ? Math.round(wave.length * (n - 2) * 0.25) : 0;
    const types = [...wave];
    for (let i = 0; i < extra; i++) types.push(wave[i % wave.length]);
    for (const type of extra < 0 ? types.slice(0, wave.length + extra) : types)
        spawnBug(type, clamp(arena.x + rnd(30, 190) * (Math.random() < 0.7 ? 1 : -1), 30, r.w - 30), rnd(Escenario.WALL + 30, r.h - 30));
    Sonido.sfx(wave.includes('dragon') ? 'rugido' : 'aviso');
}

// salida al este (avanzar) y al oeste (volver)
function exitOpen() {
    if (arena) return false;
    if (room === 0) return quest.step !== 'talk';
    if (room === 1 || room === 2) return ROOMS[room].fights.every((_, i) => quest.cleared[room + '-' + i]);
    if (room === 3) return quest.door;
    return false;
}

function goal() {
    if (quest.step === 'talk') return 'g_talk';
    if (quest.step === 'done') return 'g_volver';
    return ['g_bosque', 'g_bosque', 'g_llave', 'g_baldosas', 'g_rey'][room];
}

// ---------- hablar ----------
function talkTarget(h) { return arena ? null : nearest(h, ROOMS[room].npcs.filter(n => !(n.id === 'michi' && quest.cat)), 42); }

function talk(h) {
    if (state !== 'play' || h.hp <= 0) return;
    if (dialog) {
        Sonido.sfx('hablar');
        dialog.i++;
        if (dialog.i >= dialog.lines.length) { const done = dialog.done; dialog = null; if (done) done(); }
        return;
    }
    const npc = talkTarget(h);
    if (!npc) return;
    let lines, done;
    if (npc.id === 'rosa') {
        if (quest.step === 'done') { lines = ['rosa5']; done = () => { state = 'win'; Sonido.sfx('nivel'); Sonido.song('calma'); }; }
        else if (quest.step === 'talk') { lines = ['rosa1', 'rosa2', 'rosa3']; done = () => { quest.step = 'go'; }; }
        else lines = ['rosa4'];
    } else if (npc.id === 'bruno') {
        if (quest.cat && !quest.sharp) { lines = ['bruno2']; done = () => { quest.sharp = true; Sonido.sfx('nivel'); }; }
        else lines = [quest.sharp ? 'bruno3' : 'bruno1'];
    } else if (npc.id === 'lila') lines = [quest.cat ? (quest.sharp ? 'lila3' : 'lila2') : 'lila1'];
    else if (npc.id === 'michi') { lines = ['michi1']; done = () => { quest.cat = true; }; }
    else lines = ['fantasma1', 'fantasma2'];
    Sonido.sfx('hablar');
    for (const o of list()) { o.vx = o.vy = 0; o.atk = false; }
    dialog = { who: npc.id, lines, i: 0, done };
}

// ---------- efectos ----------
function burst(x, y, color, n, speed = 70) {
    for (let i = 0; i < n; i++) {
        const a = rnd(0, 7), v = rnd(speed * 0.3, speed);
        fx.push({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, t: rnd(0.2, 0.55), size: rnd(1.5, 3) });
    }
}
const ring = (x, y, r, color) => fx.push({ kind: 'ring', x, y, r, color, t: 0.3 });
const number = (x, y, text, color) => fx.push({ kind: 'text', x: x + rnd(-6, 6), y, vx: 0, vy: -26, text, color, t: 0.7 });

// ---------- combate (solo cuando el jugador aprieta) ----------
function hitBug(b, dmg, angle, push) {
    if (b.hp <= 0) return;
    const crit = Math.random() < 0.12, total = Math.round(dmg * power() * (crit ? 1.8 : 1) * rnd(0.9, 1.1));
    b.hp -= total;
    if (b.type !== 'dragon') b.flash = 0.1; else if (b.flash < -0.25) b.flash = 0.05;   // el jefe no queda blanco fijo
    const k = b.type === 'dragon' ? 0.08 : b.type === 'golem' ? 0.3 : 1;
    b.kx += Math.cos(angle) * push * k; b.ky += Math.sin(angle) * push * k;
    number(b.x, b.y - b.r - 4, crit ? total + '!' : String(total), crit ? '#ffd84a' : '#ffffff');
    burst(b.x, b.y, b.goo, 4);
    Sonido.sfx('golpe');
    if (b.hp <= 0) kill(b);
}

function kill(b) {
    burst(b.x, b.y, b.goo, 18, 110);
    Sonido.sfx('muerte');
    shake = Math.max(shake, b.r > 15 ? 7 : 2);
    for (let i = 0; i < b.xp; i++) drops.push({ x: b.x, y: b.y, vx: rnd(-60, 60), vy: rnd(-60, 60), kind: 'coin', t: 0 });
    if (Math.random() < 0.14 || b.r > 15) drops.push({ x: b.x, y: b.y, vx: rnd(-30, 30), vy: rnd(-30, 30), kind: 'heart', t: 0 });
}

function breakBarrel(o) {
    o.hp = 0;
    burst(o.x, o.y, '#a8703c', 14);
    Sonido.sfx('golpe');
    const kind = Math.random() < 0.35 ? 'heart' : 'coin';
    for (let i = 0; i < (kind === 'coin' ? 3 : 1); i++) drops.push({ x: o.x, y: o.y, vx: rnd(-50, 50), vy: rnd(-50, 50), kind, t: 0 });
}

function area(x, y, r, dmg, color, push) {
    ring(x, y, r, color); burst(x, y, color, 24, r * 2.2);
    for (const b of [...bugs]) if (dist(b, { x, y }) < r + b.r) hitBug(b, dmg, Math.atan2(b.y - y, b.x - x), push);
    for (const o of decor) if (o.barrel && o.hp > 0 && dist(o, { x, y }) < r + o.r) breakBarrel(o);
}

function shoot(h, a, dmg, speed, kind) {
    shots.push({ x: h.x, y: h.y - 8, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmg, kind, life: CLASSES[h.clase].range / speed, hit: new Set() });
}

// apunta hacia donde mira el héroe; corrige un poco si hay un bicho cerca de esa dirección
function aim(h, range) {
    const off = b => { const d = Math.atan2(b.y - h.y, b.x - h.x) - h.face; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
    const t = nearest(h, bugs.filter(b => off(b) < 1), range);
    return t ? Math.atan2(t.y - h.y, t.x - h.x) : h.face;
}

// cada acción tiene preparación y golpe: así se ve el movimiento
function act(h, name, time, delay, fn) {
    h.act = name; h.actT = h.actMax = time;
    h.pending = fn ? { t: delay, fn } : null;
}

function melee(h, a, reach, dmg, push, around) {
    let hit = false;
    for (const b of [...bugs]) {
        const d = Math.atan2(b.y - h.y, b.x - h.x) - a;
        if (dist(h, b) < reach + b.r && (around || Math.cos(d) > 0.1)) { hitBug(b, dmg, a, push); hit = true; }
    }
    for (const o of decor) if (o.barrel && o.hp > 0 && dist(h, o) < reach + o.r) breakBarrel(o);
    return hit;
}

const ready = h => state === 'play' && h.hp > 0 && h.cd <= 0 && !dialog;

function attack(h) {                               // golpe rápido
    if (!ready(h)) return;
    if (h.z > 0) return airAttack(h);
    const c = CLASSES[h.clase], a = aim(h, c.range + 30);
    h.cd = c.cd; h.face = a;
    if (h.clase === 'guerrero') {                  // combo de tres: el tercero gira
        h.combo = h.comboT > 0 ? (h.combo + 1) % 3 : 0; h.comboT = 0.7;
        const big = h.combo === 2;
        h.cd = big ? 0.5 : c.cd; h.swing = h.swingMax = big ? 0.24 : 0.17;
        h.vx += Math.cos(a) * (big ? 160 : 90); h.vy += Math.sin(a) * (big ? 160 : 90);
        Sonido.sfx('espada');
        act(h, 'light', big ? 0.3 : 0.24);
        if (melee(h, a, c.range + (big ? 14 : 0), c.dmg * (big ? 1.9 : 1), big ? 260 : 130, big)) { freeze = big ? 0.07 : 0.03; shake = Math.max(shake, big ? 4 : 1.5); }
        return;
    }
    act(h, 'light', 0.24, 0.06, () => {
        if (h.clase === 'mago') { shoot(h, h.face, c.dmg, 230, 'fuego'); Sonido.sfx('fuego'); }
        else if (h.clase === 'curandero') { shoot(h, h.face, c.dmg, 250, 'luz'); Sonido.sfx('luz'); }
        else { shoot(h, h.face, c.dmg, 380, 'flecha'); Sonido.sfx('flecha'); }
    });
}

function heavy(h) {                                // golpe fuerte: tarda más y pega distinto
    if (!ready(h)) return;
    if (h.z > 0) return airAttack(h);
    const c = CLASSES[h.clase], a = aim(h, c.range + 40);
    h.face = a; h.cd = 1.1;
    if (h.clase === 'guerrero') act(h, 'heavy', 0.55, 0.26, () => {       // mazazo con onda expansiva
        const x = h.x + Math.cos(h.face) * 30, y = h.y + Math.sin(h.face) * 30;
        h.swing = h.swingMax = 0.24;
        area(x, y, 44, c.dmg * 2.6, '#ffb060', 320);
        freeze = 0.09; shake = Math.max(shake, 7); Sonido.sfx('boom');
    });
    else if (h.clase === 'mago') act(h, 'heavy', 0.55, 0.3, () => {       // bola de hielo que atraviesa y frena
        shoot(h, h.face, c.dmg * 2, 170, 'hielo'); Sonido.sfx('luz'); Sonido.sfx('boom');
    });
    else if (h.clase === 'curandero') act(h, 'heavy', 0.55, 0.3, () => {  // círculo sagrado: daña y cura alrededor
        area(h.x, h.y, 58, c.dmg * 1.8, '#90ffd0', 220); Sonido.sfx('cura');
        for (const o of alive()) if (dist(o, h) < 58) { o.hp = Math.min(maxHp(o), o.hp + 12); burst(o.x, o.y - 8, '#a0ffc0', 6, 40); }
    });
    else act(h, 'heavy', 0.45, 0.22, () => {                              // tres flechas en abanico
        for (const d of [-0.22, 0, 0.22]) shoot(h, h.face + d, c.dmg * 1.3, 400, 'flecha');
        Sonido.sfx('flecha'); Sonido.sfx('espada'); shake = Math.max(shake, 2);
    });
}

function airAttack(h) {                            // golpe en el aire, distinto según el héroe
    if (h.airUsed) return;
    h.airUsed = true; h.cd = 0.5; h.spin = false;
    const a = aim(h, 220);
    h.face = a;
    if (h.clase === 'arquero') {                   // abanico de flechas desde arriba
        h.vz = 90; act(h, 'heavy', 0.35);
        for (let i = -2; i <= 2; i++) shoot(h, a + i * 0.2, CLASSES.arquero.dmg, 360, 'flecha');
        Sonido.sfx('flecha');
        return;
    }
    h.vz = -300; h.slam = true;                    // los demás caen en picada
    act(h, 'slam', 0.5);
}

function land(h) {
    h.land = 0.14;
    burst(h.x, h.y + 2, '#d8d0b0', 8, 45);
    if (!h.slam) return;
    h.slam = false; freeze = 0.08; shake = Math.max(shake, 6); Sonido.sfx('boom');
    const c = CLASSES[h.clase];
    if (h.clase === 'guerrero') area(h.x, h.y, 50, c.dmg * 2.2, '#ffd080', 300);
    else if (h.clase === 'mago') for (const d of [30, 68, 106]) area(h.x + Math.cos(h.face) * d, h.y + Math.sin(h.face) * d, 24, c.dmg * 1.3, '#ff9040', 160);
    else { area(h.x, h.y, 48, c.dmg * 1.8, '#fff0a0', 260); for (const o of alive()) if (dist(o, h) < 48) o.hp = Math.min(maxHp(o), o.hp + 10); }
}

function jump(h) {
    if (state !== 'play' || h.hp <= 0 || h.z > 0 || dialog) return;
    h.z = 0.1; h.vz = 175; h.airT = 0; h.spin = true; h.airUsed = false; h.pending = null; h.act = null;
    burst(h.x, h.y + 2, '#d8d0b0', 5, 35);
    Sonido.sfx('salto');
}

function dash(h) {
    if (state !== 'play' || h.hp <= 0 || h.dash > 0 || dialog) return;
    h.dash = DASH_CD; h.dashT = 0.18; h.safe = 0.35;
    const moving = Math.hypot(h.dx, h.dy) > 0.2, a = moving ? Math.atan2(h.dy, h.dx) : h.face;
    h.vx = Math.cos(a) * 330; h.vy = Math.sin(a) * 330;
    burst(h.x, h.y + 4, '#d8d0b0', 8, 40);
    Sonido.sfx('salto');
}

function special(h) {
    if (state !== 'play' || h.hp <= 0 || h.sp > 0 || dialog) return;
    h.sp = SPECIAL_CD;
    shake = Math.max(shake, 7);
    if (h.clase === 'guerrero') { area(h.x, h.y, 80, 70, '#ff8060', 320); h.safe = 1; Sonido.sfx('boom'); }
    else if (h.clase === 'mago') { const t = nearest(h, bugs, 220) || h; area(t.x, t.y, 90, 75, '#c080ff', 220); freeze = 0.08; Sonido.sfx('boom'); }
    else if (h.clase === 'arquero') { for (let i = 0; i < 22; i++) shoot(h, i / 22 * Math.PI * 2, 34, 330, 'flecha'); Sonido.sfx('boom'); }
    else {
        for (const o of present()) {
            o.hp = o.hp > 0 ? Math.min(maxHp(o), o.hp + maxHp(o) * 0.5) : maxHp(o) * 0.5;
            ring(o.x, o.y, 26, '#80ffa0'); burst(o.x, o.y, '#a0ffc0', 12, 50);
        }
        Sonido.sfx('cura');
    }
}

function hurt(h, dmg, from) {
    if (h.safe > 0 || h.hp <= 0) return;
    if (h.z > 8 && !from.flies) return;                 // lo pasó por arriba
    h.hp = Math.max(0, h.hp - dmg); h.hurt = 0.25; h.safe = 0.45;
    const a = Math.atan2(h.y - from.y, h.x - from.x);
    h.vx += Math.cos(a) * 170; h.vy += Math.sin(a) * 170;
    number(h.x, h.y - 20, '-' + Math.round(dmg), '#ff6060');
    shake = Math.max(shake, 3);
    Sonido.sfx('dano'); buzz(h, h.hp > 0 ? 80 : 400);
}

// ---------- modo prueba: un héroe con el teclado y los demás lo acompañan ----------
function drive(dt) {
    const me = heroes[leader];
    if (!me) return;
    const k = (...c) => c.some(x => keys.has(x));
    me.dx = (k('arrowright', 'd') ? 1 : 0) - (k('arrowleft', 'a') ? 1 : 0);
    me.dy = (k('arrowdown', 's') ? 1 : 0) - (k('arrowup', 'w') ? 1 : 0);
    me.atk = k('j');
    list().filter(h => h.bot && h !== me).forEach((h, i) => {
        const c = CLASSES[h.clase], ranged = h.clase !== 'guerrero';
        const foe = arena ? nearest(h, bugs, 400) : null;
        let to = { x: me.x + [-26, -26, -48][i % 3], y: me.y + [-24, 24, 0][i % 3] }, slack = 8;
        if (room === 3 && !quest.door) { const p = PLATES[ORDER.indexOf(h.clase)]; to = { x: p[0], y: p[1] }; }
        else if (me.x > ROOMS[room].w - 90 || me.x < 90) to = { x: me.x, y: me.y + [-20, 20, 34][i % 3] };
        else if (foe) { to = foe; slack = ranged ? 110 : 26; }
        const fallen = present().find(o => o.hp <= 0);
        if (fallen) { to = fallen; slack = 8; }
        const d = dist(h, to);
        h.dx = d > slack ? (to.x - h.x) / d : foe && ranged && d < 55 ? (h.x - to.x) / d : 0;
        h.dy = d > slack ? (to.y - h.y) / d : foe && ranged && d < 55 ? (h.y - to.y) / d : 0;
        if (h.hp > 0 && !(room === 3 && !quest.door) && dist(h, me) > 230) { h.x = me.x - 14; h.y = me.y; }   // si se engancha, vuelve
        h.atk = false;
        if (foe && dist(h, foe) < c.range + foe.r && h.cd <= 0 && Math.random() < dt * 2.5) { h.face = Math.atan2(foe.y - h.y, foe.x - h.x); (Math.random() < 0.25 ? heavy : attack)(h); }
        if (foe && Math.random() < dt * 0.3) jump(h);
    });
}

// ---------- simulación ----------
function updateHero(h, dt) {
    const c = CLASSES[h.clase], r = ROOMS[room];
    h.sp = Math.max(0, h.sp - dt); h.dash = Math.max(0, h.dash - dt);
    h.cd -= dt; h.hurt -= dt; h.swing -= dt; h.safe -= dt; h.dashT -= dt; h.comboT -= dt; h.land -= dt;
    if (h.act && (h.actT -= dt) <= 0 && !(h.act === 'slam' && h.z > 0)) h.act = null;
    if (h.pending && (h.pending.t -= dt) <= 0) { const fn = h.pending.fn; h.pending = null; if (h.hp > 0) fn(); }
    if (h.z > 0) {                                   // en el aire
        h.airT += dt; h.vz -= 560 * dt; h.z += h.vz * dt;
        if (h.z <= 0) { h.z = 0; h.vz = 0; h.spin = false; if (h.act === 'slam') h.act = null; land(h); }
    }
    if (h.hp <= 0) {
        const helper = alive().some(o => dist(o, h) < 30);
        h.rev = helper ? h.rev + dt : 0;
        if (h.rev >= 1.8) { h.hp = maxHp(h) * 0.5; h.rev = 0; h.safe = 1; ring(h.x, h.y, 26, '#80ffa0'); Sonido.sfx('cura'); }
        h.vx = h.vy = 0; h.z = 0; h.act = null; h.pending = null; h.slam = false;
        return;
    }
    // inercia: acelera y frena en vez de arrancar de golpe
    if (h.dashT <= 0) {
        const k = Math.min(1, dt * 14);
        h.vx += (h.dx * c.speed - h.vx) * k; h.vy += (h.dy * c.speed - h.vy) * k;
    } else h.trail.push({ x: h.x, y: h.y, t: 0.2 });
    if (h.dx || h.dy) h.face = Math.atan2(h.dy, h.dx);
    h.x += h.vx * dt; h.y += h.vy * dt;
    h.trail = h.trail.filter(p => (p.t -= dt) > 0);
    collide(h, 6);
    h.x = clamp(h.x, 14, r.w - 14); h.y = clamp(h.y, Escenario.WALL + 8, r.h - 8);
    if (arena) h.x = clamp(h.x, arena.x - 205, arena.x + 205);
    if (h.atk) attack(h);
    if (h.clase === 'curandero' && (h.healT -= dt) <= 0) {
        h.healT = 1;
        for (const o of alive()) if (dist(o, h) < 60 && o.hp < maxHp(o)) { o.hp = Math.min(maxHp(o), o.hp + 5); burst(o.x, o.y - 6, '#a0ffc0', 3, 25); }
    }
}

function collide(o, radius) {
    for (const d of decor) {
        if (!d.r || (d.barrel && d.hp <= 0)) continue;
        const dx = o.x - d.x, dy = o.y - d.y, len = Math.hypot(dx, dy), min = d.r + radius;
        if (len < min && len > 0.01) { o.x = d.x + dx / len * min; o.y = d.y + dy / len * min; }
    }
}

function updateBug(b, dt, targets) {
    if (b.slow > 0) { b.slow -= dt; if (b.type !== 'dragon') dt *= 0.45; }
    b.t += dt; b.flash -= dt; b.bite -= dt; b.born -= dt; b.wait -= dt;
    b.x += b.kx * dt; b.y += b.ky * dt;
    const damp = Math.exp(-dt * 9); b.kx *= damp; b.ky *= damp;
    const t = nearest(b, targets, Infinity), r = ROOMS[room];
    if (!t || b.born > 0) return;
    const a = Math.atan2(t.y - b.y, t.x - b.x), d = dist(b, t);
    const move = (ang, v) => { b.x += Math.cos(ang) * v * dt; b.y += Math.sin(ang) * v * dt; };

    if (b.ai === 'hop') { const s = b.t % 1.1; if (s > 0.6) move(a, b.speed * 2.3); }
    else if (b.ai === 'swoop') move(a + Math.sin(b.t * 4) * 1.1, b.speed * (d < 50 ? 1.5 : 1));
    else if (b.ai === 'charge') {                       // avisa, embiste, descansa
        if (b.phase === 'go') { move(a, b.speed); if (d < 110 && b.wait <= 0) { b.phase = 'aim'; b.wait = 0.55; b.dir = a; } }
        else if (b.phase === 'aim') { b.flash = Math.sin(b.t * 40) > 0 ? 0.05 : 0; if (b.wait <= 0) { b.phase = 'run'; b.wait = 0.5; } }
        else { move(b.dir, b.speed * 4.5); if (b.wait <= 0) { b.phase = 'go'; b.wait = 2; } }
    } else if (b.ai === 'spit') {
        if (d < 80) move(a + Math.PI, b.speed); else if (d > 150) move(a, b.speed);
        if (b.wait <= 0 && d < 220) { b.wait = 2.2; shots.push({ x: b.x, y: b.y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, dmg: b.dmg, kind: 'veneno', life: 2.2, enemy: true }); }
    } else if (b.ai === 'slam') {
        if (b.wait > 0.9 || d > 34) move(a, b.speed);
        if (b.wait <= 0 && d < 60) { b.wait = 2.6; warns.push({ x: b.x, y: b.y, r: 55, t: 0.9, max: 0.9, dmg: b.dmg, owner: b }); }
    } else if (b.ai === 'boss') boss(b, dt, targets, t, a, d, move);
    else move(a, b.speed);

    collide(b, b.ai === 'swoop' || b.ai === 'boss' ? -20 : b.r * 0.6);
    b.x = clamp(b.x, 14, r.w - 14); b.y = clamp(b.y, Escenario.WALL + 10, r.h - 8);
    if (d < b.r + 8 && b.bite <= 0 && (t.z <= 8 || b.ai === 'swoop')) { b.bite = 0.9; hurt(t, b.dmg, { x: b.x, y: b.y, flies: b.ai === 'swoop' }); }
}

function boss(b, dt, targets, t, a, d, move) {
    const angry = b.hp < b.max * 0.5;
    if (b.phase === 'run') { move(b.dir, 260); if (b.wait <= 0) { b.phase = 'go'; b.wait = 1.6; } return; }
    if (b.phase === 'aim') { b.flash = Math.sin(b.t * 40) > 0 ? 0.05 : 0; if (b.wait <= 0) { b.phase = 'run'; b.wait = 0.6; Sonido.sfx('rugido'); shake = 6; } return; }
    if (d > 40) move(a, b.speed * (angry ? 1.4 : 1));
    if (b.wait > 0) return;
    const move4 = b.turn++ % 4;
    b.wait = angry ? 1.7 : 2.5;
    if (move4 === 0) {                                  // abanico de fuego
        const n = angry ? 9 : 6;
        for (let i = 0; i < n; i++) { const ang = a + (i - (n - 1) / 2) * 0.27; shots.push({ x: b.x, y: b.y - 6, vx: Math.cos(ang) * 130, vy: Math.sin(ang) * 130, dmg: 14, kind: 'veneno', fire: true, life: 3, enemy: true }); }
        Sonido.sfx('fuego');
    } else if (move4 === 1) {                           // fuego del cielo sobre cada héroe
        for (const h of targets) warns.push({ x: h.x, y: h.y, r: 38, t: 1.1, max: 1.1, dmg: 22 });
        Sonido.sfx('aviso');
    } else if (move4 === 2) { b.phase = 'aim'; b.wait = 0.8; b.dir = a; }
    else for (let i = 0; i < (angry ? 4 : 2); i++) spawnBug(i % 2 ? 'murcielago' : 'baba', b.x + rnd(-50, 50), b.y + rnd(-50, 50));
}

function updateShots(dt) {
    for (const s of shots) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        if (s.enemy) {
            const h = alive().find(o => Math.hypot(o.x - s.x, o.y - 8 - s.y) < 11);
            if (h) { s.life = 0; hurt(h, s.dmg, s); }
            continue;
        }
        if (s.kind === 'fuego' && Math.random() < 0.6) burst(s.x, s.y, '#ff9030', 1, 15);
        const barrel = decor.find(o => o.barrel && o.hp > 0 && Math.hypot(o.x - s.x, o.y - 6 - s.y) < o.r + 4);
        if (barrel) { s.life = 0; breakBarrel(barrel); }
        const hit = bugs.find(b => b.hp > 0 && !s.hit.has(b) && Math.hypot(b.x - s.x, b.y - 8 - s.y) < b.r + 6);
        if (hit) {
            s.hit.add(hit);
            const a = Math.atan2(s.vy, s.vx);
            if (s.kind === 'hielo') { hitBug(hit, s.dmg, a, 110); hit.slow = 2.5; burst(hit.x, hit.y, '#a0e0ff', 10); }
            else if (s.kind === 'fuego') { area(s.x, s.y + 8, 30, s.dmg, '#ff9040', 120); s.life = 0; }
            else { hitBug(hit, s.dmg, a, s.kind === 'flecha' ? 90 : 60); if (s.kind !== 'flecha' || s.hit.size > 1) s.life = 0; }   // la flecha atraviesa a dos
        }
        if (s.kind === 'luz') for (const o of alive()) if (!s.hit.has(o) && o.clase !== 'curandero' && Math.hypot(o.x - s.x, o.y - 8 - s.y) < 11 && o.hp < maxHp(o)) {
            s.hit.add(o); o.hp = Math.min(maxHp(o), o.hp + 7); burst(o.x, o.y - 8, '#a0ffc0', 6, 40);
        }
    }
    shots = shots.filter(s => s.life > 0);
}

function updateDrops(dt) {
    for (const d of drops) {
        d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= Math.exp(-dt * 5); d.vy *= Math.exp(-dt * 5);
        const h = nearest(d, alive(), 55);
        if (!h || d.t < 0.35) continue;
        const len = dist(d, h) || 1;
        d.x += (h.x - d.x) / len * 190 * dt; d.y += (h.y - d.y) / len * 190 * dt;
        if (len > 9) continue;
        d.got = true;
        if (d.kind === 'heart') { h.hp = Math.min(maxHp(h), h.hp + 30); number(h.x, h.y - 20, '+30', '#60ff80'); Sonido.sfx('cura'); }
        else { team.coins++; team.xp++; Sonido.sfx('moneda'); }
    }
    drops = drops.filter(d => !d.got);
    if (team.xp >= need()) {
        team.xp -= need(); team.level++;
        for (const h of present()) { h.hp = maxHp(h); ring(h.x, h.y, 34, '#ffd84a'); }
        say('levelup', 2.5); Sonido.sfx('nivel');
    }
}

function updateCamera(dt) {
    const r = ROOMS[room], who = alive().length ? alive() : list();
    if (!who.length) return;
    const xs = who.map(h => h.x), ys = who.map(h => h.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    let x = (minX + maxX) / 2, y = (minY + maxY) / 2;
    let z = clamp(Math.min(1280 / (maxX - minX + 260), 720 / (maxY - minY + 190)), 1.6, 2);
    if (arena) { x = arena.x; y = r.h / 2; z = 1280 / 460; z = Math.min(z, 1.8); }
    z = Math.max(z, 1280 / r.w, 720 / r.h);
    const k = Math.min(1, dt * 4);
    cam.z += (z - cam.z) * k;
    cam.x += (clamp(x, 640 / cam.z, r.w - 640 / cam.z) - cam.x) * k;
    cam.y += (clamp(y, 360 / cam.z, r.h - 360 / cam.z) - cam.y) * k;
    // nadie puede quedar fuera de la pantalla
    if (!arena && maxX - minX > 560) for (const h of alive()) h.x = clamp(h.x, x - 280, x + 280);
    if (maxY - minY > 320) for (const h of alive()) h.y = clamp(h.y, y - 160, y + 160);
}

function update(dt) {
    clock += dt; noteT -= dt; shake *= Math.exp(-dt * 9);
    for (const f of fx) { f.t -= dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.kind === 'dot') { f.vx *= 0.92; f.vy *= 0.92; } } }
    fx = fx.filter(f => f.t > 0);
    if (state !== 'play') return;
    if (freeze > 0) { freeze -= dt; return; }              // pausa mínima al pegar: da sensación de peso
    updateCamera(dt);
    if (test) drive(dt);
    if (dialog) return;

    const r = ROOMS[room];
    for (const h of present()) updateHero(h, dt);

    if (!arena) {
        const i = r.fights.findIndex((f, n) => !quest.cleared[room + '-' + n] && alive().some(h => h.x > f.at));
        if (i >= 0) {
            arena = { i, x: r.fights[i].at + 40, fight: r.fights[i], wave: 0, t: 1 };
            for (const h of present()) if (Math.abs(h.x - arena.x) > 200) { h.x = arena.x - 160; h.y = r.h / 2 + rnd(-40, 40); }
            say('ambush', 2); Sonido.song('pelea');
            launchWave();
        }
    } else if (!bugs.length) {
        if ((arena.t -= dt) <= 0) {
            if (++arena.wave < arena.fight.waves.length) { arena.t = 1; launchWave(); }
            else {
                quest.cleared[room + '-' + arena.i] = true; arena = null;
                Sonido.song(r.song); Sonido.sfx('nivel'); say('clear', 2);
                for (const h of present()) h.hp = h.hp > 0 ? Math.min(maxHp(h), h.hp + 30) : maxHp(h) * 0.5;
                if (room === 4) { quest.step = 'done'; ring(380, 220, 160, '#ffe070'); shake = 10; }
            }
        }
    }

    const targets = alive();
    for (const b of bugs) updateBug(b, dt, targets);
    for (let i = 0; i < bugs.length; i++) for (let j = i + 1; j < bugs.length; j++) {   // que no se encimen
        const a = bugs[i], b = bugs[j], d = dist(a, b), min = (a.r + b.r) * 0.8;
        if (d < min && d > 0.01) { const p = (min - d) / d * 0.5; const dx = (b.x - a.x) * p, dy = (b.y - a.y) * p; a.x -= dx; a.y -= dy; b.x += dx; b.y += dy; }
    }
    for (const w of warns) {
        w.t -= dt;
        if (w.t > 0 || (w.owner && w.owner.hp <= 0)) continue;
        ring(w.x, w.y, w.r, '#ff6030'); burst(w.x, w.y, '#ff8040', 18, 120); shake = Math.max(shake, 5); Sonido.sfx('boom');
        for (const h of alive()) if (dist(h, w) < w.r) hurt(h, w.dmg, w);
    }
    warns = warns.filter(w => w.t > 0 && !(w.owner && w.owner.hp <= 0));
    updateShots(dt);
    updateDrops(dt);
    bugs = bugs.filter(b => b.hp > 0);

    if (present().length && !alive().length) {             // no hay derrota: se repite la emboscada
        say('fell');
        const at = arena ? arena.x - 170 : null;
        for (const h of present()) h.hp = maxHp(h);
        bugs = []; shots = []; warns = []; arena = null;
        present().forEach((h, i) => { h.x = at ?? 60; h.y = r.h / 2 - 30 + i * 20; h.vx = h.vy = 0; });
        if (at !== null) present().forEach(h => { h.x = Math.max(30, at - 80); });
        Sonido.song(r.song);
        return;
    }

    const who = alive();
    if (room === 3 && !quest.door && who.length) {
        const on = PLATES.filter(([x, y]) => who.some(h => Math.hypot(h.x - x, h.y - y) < 20)).length;
        if (on >= Math.min(4, who.length)) { quest.door = true; shake = 8; Sonido.sfx('boom'); Sonido.sfx('nivel'); }
    }
    if (!who.length) return;
    const atExit = h => h.x > r.w - 44 && Math.abs(h.y - r.h / 2) < 65;
    const atBack = h => h.x < 36 && Math.abs(h.y - r.h / 2) < 65;
    if (room === 4 && quest.step === 'done') { if (who.every(h => Math.hypot(h.x - 380, h.y - 220) < 80)) enter(0, 'start'); }
    else if (exitOpen() && who.every(atExit)) enter(room + 1, 'left');
    else if (room > 0 && !arena && who.every(atBack)) enter(room - 1, 'right');
}

// ---------- red ----------
function sync() {
    const taken = Object.keys(heroes);
    for (const h of list()) send(h, {
        t: 'st', state, hp: state === 'lobby' ? 1 : h.hp / maxHp(h), sp: h.sp, dash: h.dash, taken,
        level: team.level,
        goal: state === 'play' ? goal() : null,
        near: state === 'play' && !!talkTarget(h),
        say: dialog ? [dialog.who, dialog.lines[dialog.i]] : null,
    });
}

function onMessage(conn, d) {
    if (!d || typeof d !== 'object') return;
    let h = list().find(o => o.conn === conn);
    if (d.t === 'hi') {
        const old = list().find(o => o.cid === d.cid);
        if (old) { old.conn = conn; conn.send({ t: 'welcome', clase: old.clase, name: old.name }); }
        else conn.send({ t: 'room', taken: Object.keys(heroes) });
    } else if (d.t === 'pick' && ORDER.includes(d.clase) && !h) {
        if (heroes[d.clase]) return conn.send({ t: 'room', taken: Object.keys(heroes) });
        const n = addHero(d.clase, conn, d.cid, cleanName(d.name)), mate = alive().find(o => o !== n);
        if (state === 'play' && mate) { n.x = mate.x; n.y = mate.y; }
        conn.send({ t: 'welcome', clase: d.clase, name: n.name });
    } else if (h && d.t === 'move') {
        const x = Number(d.x) || 0, y = Number(d.y) || 0, m = Math.max(1, Math.hypot(x, y));
        h.dx = x / m; h.dy = y / m;
    } else if (h && d.t === 'atk') { h.atk = !!d.on; if (h.atk) attack(h); }
    else if (h && d.t === 'dash') dash(h);
    else if (h && d.t === 'heavy') heavy(h);
    else if (h && d.t === 'jump') jump(h);
    else if (h && d.t === 'special') special(h);
    else if (h && d.t === 'talk') talk(h);
    else if (h && d.t === 'start') start();
}

function connect() {
    code = Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(rnd(0, CODE_CHARS.length))]).join('');
    peer = new Peer(PREFIX + code);
    peer.on('open', () => {
        netOk = true;
        qr = qrcode(0, 'M'); qr.addData(new URL('control.html?c=' + code, location.href).href); qr.make();
    });
    peer.on('connection', conn => {
        conn.on('data', d => onMessage(conn, d));
        conn.on('close', () => {
            const h = list().find(o => o.conn === conn);
            if (!h) return;
            h.dx = h.dy = 0; h.atk = false;
            if (state === 'lobby') delete heroes[h.clase];
        });
    });
    peer.on('disconnected', () => setTimeout(() => { if (!peer.destroyed) peer.reconnect(); }, 1500));
    peer.on('error', e => { if (e.type === 'unavailable-id') { peer.destroy(); connect(); } });
}

// ---------- entrada local y ciclo ----------
const langBtn = document.getElementById('lang');
const testBtn = document.getElementById('test');
const setLang = () => { langBtn.textContent = lang === 'es' ? 'English' : 'Español'; document.title = T('title'); };
langBtn.onclick = () => { lang = lang === 'es' ? 'en' : 'es'; try { localStorage.setItem('cv-lang', lang); } catch (e) { /* modo privado */ } setLang(); langBtn.blur(); };
testBtn.onclick = () => { testBtn.blur(); Sonido.init(); startTest(); };

addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    Sonido.init();
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
    if (k === 'm') return Sonido.toggle();
    if (k === 'enter') return start();
    if (k === 't') return startTest();
    if (!test || state !== 'play') return;
    keys.add(k);
    if (e.repeat) return;
    const me = heroes[leader];
    if (ORDER[k - 1] && heroes[ORDER[k - 1]]?.bot) { me.atk = false; me.dx = me.dy = 0; leader = ORDER[k - 1]; }
    else if (k === 'j') attack(me);
    else if (k === 'k') heavy(me);
    else if (k === ' ') jump(me);
    else if (k === 'l' || k === 'shift') dash(me);
    else if (k === 'i') special(me);
    else if (k === 'e') talk(me);
    else if (k === 'n') {                                   // atajo de prueba: saltar de sala
        if (quest.step === 'talk') quest.step = 'go';
        ROOMS[room].fights.forEach((_, i) => { quest.cleared[room + '-' + i] = true; });
        if (room === 3) quest.door = true;
        if (room === 4) { quest.step = 'done'; enter(0, 'start'); } else enter(room + 1, 'left');
    }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
document.getElementById('c').addEventListener('click', () => { Sonido.init(); start(); });

setLang();
if (typeof Peer !== 'undefined') connect();
let last = performance.now();
setInterval(() => {                                        // simula aunque la pestaña esté tapada
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
    last = now; update(dt);
}, 1000 / 60);
setInterval(sync, 120);
