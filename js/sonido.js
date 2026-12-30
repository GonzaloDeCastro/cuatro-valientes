// Efectos y música generados por código con WebAudio (sin archivos).
'use strict';

const Sonido = (() => {
    let ac = null, out = null, noiseBuf = null, mute = false, theme = null, beat = 0, next = 0;
    const last = {};

    function init() {
        if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        setInterval(music, 50);
    }
    function env(node, t, dur, vol) {
        const g = ac.createGain();
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        node.connect(g); g.connect(out); node.start(t); node.stop(t + dur);
    }
    function tone(f, to, dur, type = 'square', vol = 0.15, delay = 0) {
        const t = ac.currentTime + delay, o = ac.createOscillator();
        o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
        env(o, t, dur, vol);
    }
    function noise(dur, vol, freq, delay = 0) {
        const s = ac.createBufferSource(), f = ac.createBiquadFilter();
        s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq; s.connect(f);
        const t = ac.currentTime + delay, g = ac.createGain();
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        f.connect(g); g.connect(out); s.start(t); s.stop(t + dur);
    }

    const SFX = {
        espada: () => noise(0.12, 0.25, 2500),
        fuego: () => { noise(0.2, 0.2, 900); tone(220, 110, 0.15, 'sawtooth', 0.08); },
        luz: () => tone(880, 1320, 0.1, 'sine', 0.12),
        flecha: () => tone(900, 300, 0.07, 'triangle', 0.14),
        golpe: () => { tone(160, 60, 0.09, 'square', 0.14); noise(0.06, 0.2, 1500); },
        muerte: () => { tone(300, 50, 0.22, 'sawtooth', 0.12); noise(0.2, 0.18, 800); },
        dano: () => tone(200, 80, 0.2, 'sawtooth', 0.18),
        boom: () => { noise(0.5, 0.5, 600); tone(90, 30, 0.45, 'sine', 0.35); },
        salto: () => noise(0.15, 0.15, 4000),
        moneda: () => { tone(988, 988, 0.06, 'square', 0.08); tone(1319, 1319, 0.1, 'square', 0.08, 0.06); },
        cura: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.15, 'sine', 0.14, i * 0.07)),
        nivel: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'square', 0.1, i * 0.09)),
        aviso: () => [330, 330].forEach((f, i) => tone(f, f * 0.9, 0.14, 'sawtooth', 0.14, i * 0.18)),
        rugido: () => { tone(140, 45, 0.9, 'sawtooth', 0.3); noise(0.8, 0.3, 500); },
        hablar: () => tone(520, 560, 0.05, 'triangle', 0.12),
    };

    function sfx(name) {
        if (!ac || mute) return;
        const now = performance.now();
        if (now - (last[name] || 0) < 45) return;
        last[name] = now; SFX[name]();
    }

    // música: un bajo y una melodía simple por ambiente
    const SONGS = {
        calma:  { step: 0.34, bass: [131, 131, 175, 196], lead: [523, 0, 659, 0, 784, 659, 0, 587, 523, 0, 440, 0, 494, 587, 0, 0] },
        bosque: { step: 0.26, bass: [110, 110, 87, 98], lead: [440, 0, 0, 523, 0, 494, 440, 0, 392, 0, 0, 330, 0, 392, 0, 0] },
        pelea:  { step: 0.15, bass: [110, 110, 131, 98], lead: [440, 440, 523, 440, 587, 523, 440, 392, 440, 440, 659, 587, 523, 494, 440, 392] },
    };
    function music() {
        const s = SONGS[theme];
        if (!s || mute || ac.state !== 'running') return;
        if (next < ac.currentTime) next = ac.currentTime;
        while (next < ac.currentTime + 0.12) {
            const delay = next - ac.currentTime, f = s.lead[beat % 16];
            if (f) tone(f, f, s.step * 0.9, 'triangle', 0.07, delay);
            if (beat % 2 === 0) { const b = s.bass[Math.floor(beat / 4) % 4]; tone(b, b, s.step * 1.6, 'square', 0.045, delay); }
            if (theme === 'pelea' && beat % 4 === 2) noise(0.07, 0.12, 3000, delay);
            beat++; next += s.step;
        }
    }

    return { init, sfx, song: t => { theme = t; }, toggle: () => (mute = !mute) };
})();
