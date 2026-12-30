// Mapas, bichos y personajes de la aventura. Las medidas están en píxeles del dibujo (la cámara los agranda).
'use strict';

const BUGS = {
    baba:       { art: 'slime',      r: 9,  hp: 42,   speed: 36, dmg: 8,  xp: 2,  ai: 'hop',    goo: '#6ad050' },
    murcielago: { art: 'murcielago', r: 8,  hp: 28,   speed: 68, dmg: 6,  xp: 2,  ai: 'swoop',  goo: '#a060d0' },
    lobo:       { art: 'lobo',       r: 11, hp: 60,   speed: 48, dmg: 12, xp: 4,  ai: 'charge', goo: '#a8acc0' },
    hongo:      { art: 'hongo',      r: 10, hp: 60,   speed: 20, dmg: 8,  xp: 4,  ai: 'spit',   goo: '#d8ff8a' },
    esqueleto:  { art: 'esqueleto',  r: 10, hp: 70,   speed: 40, dmg: 10, xp: 4,  ai: 'walk',   goo: '#e8e4d0' },
    escarabajo: { art: 'escarabajo', r: 12, hp: 120,  speed: 32, dmg: 14, xp: 6,  ai: 'charge', goo: '#40c0c0' },
    golem:      { art: 'golem',      r: 17, hp: 340,  speed: 24, dmg: 20, xp: 15, ai: 'slam',   goo: '#9a96a8' },
    dragon:     { art: 'dragon',     r: 30, hp: 3400, speed: 30, dmg: 20, xp: 50, ai: 'boss',   goo: '#e04030' },
};

// fights: emboscadas. Cuando alguien pasa x = at, se cierra el paso hasta ganar todas las tandas
const ROOMS = [
    { id: 'pueblo', w: 760, h: 420, floor: 'bosque', song: 'calma', fights: [],
      npcs: [{ id: 'rosa', x: 380, y: 130 }, { id: 'bruno', x: 190, y: 310 }, { id: 'lila', x: 570, y: 315 }],
      houses: [[110, 110], [250, 90], [520, 90], [650, 120], [80, 370]], decor: 14 },
    { id: 'bosque', w: 1500, h: 460, floor: 'bosque', song: 'bosque',
      fights: [
          { at: 420, waves: [['baba', 'baba', 'baba', 'baba'], ['murcielago', 'murcielago', 'baba', 'baba']] },
          { at: 980, waves: [['lobo', 'lobo', 'baba', 'baba'], ['hongo', 'hongo', 'lobo', 'murcielago', 'murcielago']] },
      ],
      npcs: [{ id: 'michi', x: 1340, y: 90 }], decor: 70, barrels: 8 },
    { id: 'cueva', w: 1500, h: 440, floor: 'cueva', song: 'bosque',
      fights: [
          { at: 400, waves: [['esqueleto', 'esqueleto', 'murcielago', 'murcielago'], ['escarabajo', 'escarabajo', 'murcielago', 'murcielago']] },
          { at: 1000, waves: [['hongo', 'hongo', 'esqueleto', 'esqueleto'], ['golem', 'murcielago', 'murcielago']] },
      ],
      npcs: [], decor: 45, barrels: 10 },
    { id: 'baldosas', w: 700, h: 420, floor: 'cueva', song: 'calma', fights: [], npcs: [{ id: 'fantasma', x: 350, y: 150 }], decor: 8, barrels: 6 },
    { id: 'trono', w: 760, h: 440, floor: 'trono', song: 'bosque', fights: [{ at: 230, waves: [['dragon']] }], npcs: [], decor: 10, barrels: 4 },
];

const PLATES = [[220, 190], [480, 190], [220, 330], [480, 330]];
