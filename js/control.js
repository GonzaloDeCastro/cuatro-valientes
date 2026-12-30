// Control del celular: elegir personaje, moverse y usar el poder.
'use strict';

const app = document.getElementById('app');
const langBtn = document.getElementById('lang');
let lang = savedLang();
const T = k => TEXT[lang][k];

let code = (new URLSearchParams(location.search).get('c') || '').toUpperCase();
let cid;
try { cid = sessionStorage.getItem('cv-cid'); } catch (e) { /* modo privado */ }
cid = cid || Math.random().toString(36).slice(2);
try { sessionStorage.setItem('cv-cid', cid); } catch (e) { /* modo privado */ }

let heroName = '';
try { heroName = localStorage.getItem('cv-name') || ''; } catch (e) { /* modo privado */ }
let peer = null, conn = null, screen = code ? 'connecting' : 'code', clase = null, taken = [], st = null, error = '';

const send = m => { if (conn && conn.open) conn.send(m); };

function connect() {
    if (!peer) {
        peer = new Peer();
        peer.on('open', open);
        peer.on('disconnected', () => { if (!peer.destroyed) peer.reconnect(); });
        peer.on('error', e => {
            if (e.type !== 'peer-unavailable') return;
            error = 'nofind'; screen = 'code'; render();
        });
    } else open();
}

function open() {
    const c = conn = peer.connect(PREFIX + code, { reliable: true });
    c.on('open', () => { error = ''; send({ t: 'hi', cid }); });
    c.on('data', onMessage);
    c.on('close', () => {
        if (c !== conn) return;
        error = 'lost'; screen = 'connecting'; render();
        setTimeout(open, 1500);
    });
}

function onMessage(d) {
    if (d.t === 'room') { taken = d.taken; screen = 'pick'; render(); }
    else if (d.t === 'welcome') { clase = d.clase; heroName = d.name || heroName; screen = 'play'; render(); }
    else if (d.t === 'buzz') { if (navigator.vibrate) navigator.vibrate(d.ms); }
    else if (d.t === 'st' && screen === 'play') { st = d; refresh(); }
}

function el(tag, text, parent = app) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    parent.appendChild(e);
    return e;
}

function render() {
    langBtn.textContent = lang === 'es' ? 'English' : 'Español';
    app.textContent = '';
    if (error) el('p', T(error));
    if (screen === 'code') {
        el('h2', T('code'));
        const input = el('input');
        input.maxLength = 4; input.value = code;
        el('button', T('join')).onclick = () => {
            code = input.value.trim().toUpperCase();
            if (code.length !== 4) return;
            screen = 'connecting'; error = ''; render(); connect();
        };
    } else if (screen === 'connecting') el('h2', T('connecting'));
    else if (screen === 'pick') {
        const input = el('input');
        input.id = 'name'; input.maxLength = NAME_MAX; input.value = heroName; input.placeholder = T('yourName');
        input.oninput = () => { heroName = input.value; try { localStorage.setItem('cv-name', heroName); } catch (e) { /* modo privado */ } };
        el('h2', T('pick'));
        for (const c of ORDER) {
            const used = taken.includes(c);
            const b = el('button', `${CLASSES[c].icon} ${T(c)}${used ? ` (${T('taken')})` : ''}`);
            b.className = 'clase'; b.disabled = used; b.style.background = CLASSES[c].color;
            el('small', T('d_' + c), b);
            const face = el('img', '', b); face.src = `img/${c}.png`; face.alt = '';
            b.onclick = () => send({ t: 'pick', clase: c, cid, name: cleanName(heroName) });
        }
    } else renderPad();
}

function renderPad() {
    el('h2', heroName ? `${cleanName(heroName)} · ${T(clase)}` : T(clase)).style.color = CLASSES[clase].color;
    const me = el('img'); me.id = 'me'; me.src = `img/${clase}.png`; me.alt = '';
    el('div').id = 'hp'; el('i', '', document.getElementById('hp'));
    el('small').id = 'goal';
    el('p').id = 'msg';
    const start = el('button'); start.id = 'start'; start.style.background = '#3a9a4a';
    start.onclick = () => send({ t: 'start' });
    const pad = el('div'); pad.id = 'pad';
    const knob = el('div', '', pad); knob.id = 'knob';
    const box = el('div'); box.id = 'actions';
    const button = (id, down) => { const e = el('button', '', box); e.id = id; e.onpointerdown = down; return e; };
    const attack = button('attack', e => { attack.setPointerCapture(e.pointerId); send({ t: 'atk', on: true }); });
    attack.onpointerup = attack.onpointercancel = () => send({ t: 'atk', on: false });
    button('heavy', () => send({ t: 'heavy' }));
    button('jump', () => send({ t: 'jump' }));
    button('dodge', () => send({ t: 'dash' }));
    button('special', () => send({ t: 'special' })).style.background = CLASSES[clase].color;
    button('talk', () => send({ t: 'talk' }));

    let finger = null, lastSent = 0;
    const move = e => {
        if (e.pointerId !== finger) return;
        const r = pad.getBoundingClientRect(), R = r.width / 2;
        let x = (e.clientX - r.left - R) / (R * 0.6), y = (e.clientY - r.top - R) / (R * 0.6);
        const m = Math.max(1, Math.hypot(x, y)); x /= m; y /= m;
        knob.style.transform = `translate(${x * 80}%, ${y * 80}%)`;
        if (performance.now() - lastSent > 40) { lastSent = performance.now(); send({ t: 'move', x, y }); }
    };
    const stop = e => {
        if (e.pointerId !== finger) return;
        finger = null; knob.style.transform = ''; send({ t: 'move', x: 0, y: 0 });
    };
    pad.onpointerdown = e => { finger = e.pointerId; pad.setPointerCapture(finger); lastSent = 0; move(e); };
    pad.onpointermove = move;
    pad.onpointerup = pad.onpointercancel = stop;
    refresh();
}

function refresh() {
    const state = st ? st.state : 'lobby';
    const hp = st ? st.hp : 1, cool = st ? Math.ceil(st.sp) : 0;
    const said = st && st.say;
    document.querySelector('#hp i').style.width = `${Math.max(0, hp) * 100}%`;
    document.getElementById('goal').textContent = st && st.goal ? `${T('level')} ${st.level} · ${T(st.goal)}` : '';
    document.getElementById('msg').textContent = state === 'lobby' ? T('wait') : state === 'win' ? T('win')
        : said ? `${T(said[0])}: ${T(said[1])}` : hp <= 0 ? T('down') : '';
    const start = document.getElementById('start');
    start.style.display = state === 'play' ? 'none' : '';
    start.textContent = T(state === 'lobby' ? 'start' : 'again');
    const playing = state === 'play' && hp > 0;
    const attack = document.getElementById('attack');
    attack.disabled = !playing; attack.textContent = `${CLASSES[clase].icon} ${T('attack')}`;
    const heavy = document.getElementById('heavy'), jump = document.getElementById('jump');
    heavy.disabled = jump.disabled = !playing; heavy.textContent = `💥 ${T('heavy')}`; jump.textContent = `⬆ ${T('jump')}`;
    const sp = document.getElementById('special');
    sp.disabled = !playing || cool > 0;
    sp.textContent = cool > 0 ? `${T('special')} ${cool}` : T('special');
    const dodge = document.getElementById('dodge');
    dodge.disabled = !playing || st.dash > 0.1; dodge.textContent = `💨 ${T('dodge')}`;
    const talk = document.getElementById('talk');
    talk.disabled = !playing || !(said || st.near);
    talk.textContent = `💬 ${T(said ? 'next' : 'talk')}`;
    talk.style.display = talk.disabled ? 'none' : '';
    sp.style.gridColumn = talk.disabled ? '1 / -1' : '';
}

langBtn.onclick = () => {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('cv-lang', lang); } catch (e) { /* modo privado */ }
    render();
};

render();
if (code) connect();
