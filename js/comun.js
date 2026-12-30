// Datos compartidos entre la pantalla grande (juego.js) y los celulares (control.js).
'use strict';

const PREFIX = 'cuatro-valientes-';          // id de la sala en el servidor de PeerJS
const CODE_CHARS = 'ACDEFHJKMNPRTUVWXY';     // sin letras que se confunden
const ORDER = ['guerrero', 'mago', 'curandero', 'arquero'];

const CLASSES = {
    guerrero:  { icon: '⚔️', color: '#e0443c', hp: 180, speed: 92,  range: 36,  cd: 0.28, dmg: 20 },
    mago:      { icon: '🔮', color: '#3f7ae0', hp: 95,  speed: 86,  range: 190, cd: 0.55, dmg: 24 },
    curandero: { icon: '✨', color: '#38b8b0', hp: 115, speed: 90,  range: 170, cd: 0.42, dmg: 14 },
    arquero:   { icon: '🏹', color: '#4a9a34', hp: 105, speed: 102, range: 250, cd: 0.32, dmg: 16 },
};

const NAME_MAX = 12;
const cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);

const TEXT = {
    es: {
        title: 'Los 4 Valientes',
        guerrero: 'Guerrero', mago: 'Mago', curandero: 'Sanador', arquero: 'Arquero',
        d_guerrero: 'Aguanta mucho. Golpea con la espada. Poder: torbellino.',
        d_mago: 'Lanza bolas de fuego. Poder: gran explosión.',
        d_curandero: 'Cura a los que están cerca. Poder: cura y levanta a todos.',
        d_arquero: 'Dispara flechas de lejos. Poder: lluvia de flechas.',
        scan: 'Escaneá el QR con el celular', code: 'Código', free: 'libre',
        start: 'EMPEZAR', again: 'JUGAR DE NUEVO', press: 'o apretá Enter',
        test: 'Probar con teclado (tecla T)',
        keys: 'Mover: flechas o WASD · Golpe: J · Fuerte: K · Saltar: Espacio · Esquivar: L · Poder: I · Hablar: E · Héroe: 1-4 · Sala: N · Sonido: M',
        win: '¡Misión cumplida!', winSub: 'La luz volvió a Villa Candil',
        revive: 'Quedate al lado de un caído para levantarlo', fell: 'Cayeron todos. ¡A intentarlo de nuevo!',
        together: 'Vayan todos juntos a la salida', plates: 'Cada uno párese en una baldosa',
        yourName: 'Nombre de tu personaje',
        pick: 'Elegí tu personaje', taken: 'ocupado', join: 'Entrar', connecting: 'Conectando…',
        dodge: 'ESQUIVAR', level: 'Nivel', levelup: '¡Subieron de nivel!', ambush: '¡Emboscada!', clear: '¡Zona despejada!', boss: 'El Rey Bicho',
        attack: 'GOLPE', heavy: 'FUERTE', jump: 'SALTAR', special: 'PODER', talk: 'HABLAR', next: 'SEGUIR',
        down: '¡Caíste! Esperá que te levanten.', wait: 'Cuando estén todos, toquen EMPEZAR.',
        nofind: 'No encuentro la sala. Revisá el código.', lost: 'Se cortó. Reconectando…',
        local: 'Para jugar con celulares, abrí esta página desde la red, no desde localhost.',
        nonet: 'Sin conexión. Reintentando…',
        r_pueblo: 'Villa Candil', r_bosque: 'Bosque Susurrante', r_cueva: 'Cueva de los Ecos', r_baldosas: 'Sala de las Baldosas', r_trono: 'Trono del Rey Bicho',
        rosa: 'Doña Rosa', bruno: 'Bruno el herrero', lila: 'Lila', fantasma: 'El fantasma', michi: 'Michi',
        g_talk: 'Misión: hablen con Doña Rosa', g_bosque: 'Misión: crucen el bosque hacia la cueva', g_llave: 'Misión: derroten a los bichos de la cueva',
        g_baldosas: 'Misión: abran la puerta del trono', g_rey: 'Misión: venzan al Rey Bicho y recuperen el Farol',
        g_volver: 'Misión: lleven el Farol a Doña Rosa', g_michi: 'Extra: encuentren a Michi, el gato de Lila',
        rosa1: '¡Héroes, qué suerte que llegaron! El Rey Bicho robó el Farol del pueblo.',
        rosa2: 'Sin su luz, los bichos salen de noche. Su cueva está pasando el bosque.',
        rosa3: 'Vayan juntos y traigan el Farol. ¡El camino del este ya está abierto!',
        rosa4: 'El bosque queda al este. Vayan todos juntos.',
        rosa5: '¡El Farol! Villa Candil vuelve a brillar gracias a ustedes. ¡Vivan los 4 valientes!',
        bruno1: 'Antes de salir: si ayudan a Lila, les afilo las armas.',
        bruno2: '¡Encontraron al gato! Trato hecho: ahora sus golpes son más fuertes.',
        bruno3: 'Ya les afilé las armas. ¡Úsenlas bien!',
        lila1: 'Mi gato Michi se escapó al bosque. ¿Me ayudan a buscarlo?',
        lila2: '¡Michi! ¡Gracias, gracias!',
        lila3: 'Michi ya no se va a escapar más.',
        michi1: '¡Miau! (Michi los sigue)',
        fantasma1: 'Uuuh… hace cien años que nadie pasa por acá.',
        fantasma2: 'La puerta del trono solo se abre si pisan las baldosas todos a la vez.',
    },
    en: {
        title: 'The Brave Four',
        guerrero: 'Warrior', mago: 'Wizard', curandero: 'Healer', arquero: 'Archer',
        d_guerrero: 'Very tough. Swings a sword. Power: whirlwind.',
        d_mago: 'Throws fireballs. Power: big blast.',
        d_curandero: 'Heals nearby friends. Power: heals and revives everyone.',
        d_arquero: 'Shoots arrows from far away. Power: rain of arrows.',
        scan: 'Scan the QR code with your phone', code: 'Code', free: 'free',
        start: 'START', again: 'PLAY AGAIN', press: 'or press Enter',
        test: 'Try with keyboard (T key)',
        keys: 'Move: arrows or WASD · Hit: J · Strong: K · Jump: Space · Dodge: L · Power: I · Talk: E · Hero: 1-4 · Room: N · Sound: M',
        win: 'Quest complete!', winSub: 'The light is back in Lantern Town',
        revive: 'Stand next to a fallen friend to revive them', fell: 'Everyone fell. Try again!',
        together: 'Go to the exit all together', plates: 'Each of you stand on a tile',
        yourName: 'Your hero’s name',
        pick: 'Choose your hero', taken: 'taken', join: 'Join', connecting: 'Connecting…',
        dodge: 'DODGE', level: 'Level', levelup: 'Level up!', ambush: 'Ambush!', clear: 'Area cleared!', boss: 'The Bug King',
        attack: 'HIT', heavy: 'STRONG', jump: 'JUMP', special: 'POWER', talk: 'TALK', next: 'NEXT',
        down: 'You are down! Wait for a friend.', wait: 'When everyone is in, tap START.',
        nofind: 'Room not found. Check the code.', lost: 'Disconnected. Reconnecting…',
        local: 'To play with phones, open this page from the network, not from localhost.',
        nonet: 'No connection. Retrying…',
        r_pueblo: 'Lantern Town', r_bosque: 'Whispering Woods', r_cueva: 'Echo Cave', r_baldosas: 'Tile Chamber', r_trono: 'Bug King’s Throne',
        rosa: 'Mayor Rose', bruno: 'Bruno the smith', lila: 'Lily', fantasma: 'The ghost', michi: 'Michi',
        g_talk: 'Quest: talk to Mayor Rose', g_bosque: 'Quest: cross the woods to the cave', g_llave: 'Quest: beat the bugs in the cave',
        g_baldosas: 'Quest: open the throne door', g_rey: 'Quest: beat the Bug King and get the Lantern back',
        g_volver: 'Quest: bring the Lantern to Mayor Rose', g_michi: 'Side quest: find Michi, Lily’s cat',
        rosa1: 'Heroes, you made it! The Bug King stole our town Lantern.',
        rosa2: 'Without its light, bugs come out at night. His cave is past the woods.',
        rosa3: 'Go together and bring back the Lantern. The east road is open!',
        rosa4: 'The woods are to the east. Go all together.',
        rosa5: 'The Lantern! Lantern Town shines again thanks to you. Long live the Brave Four!',
        bruno1: 'Before you go: help Lily and I will sharpen your weapons.',
        bruno2: 'You found the cat! A deal is a deal: you now hit harder.',
        bruno3: 'Your weapons are sharp already. Use them well!',
        lila1: 'My cat Michi ran into the woods. Will you help me find him?',
        lila2: 'Michi! Thank you, thank you!',
        lila3: 'Michi won’t run away again.',
        michi1: 'Meow! (Michi follows you)',
        fantasma1: 'Oooh… nobody has come this way in a hundred years.',
        fantasma2: 'The throne door only opens if you all step on the tiles at once.',
    },
};

function savedLang() {
    try { const l = localStorage.getItem('cv-lang'); if (TEXT[l]) return l; } catch (e) { /* modo privado */ }
    return (navigator.language || 'es').startsWith('en') ? 'en' : 'es';
}
