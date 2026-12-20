'use strict';
// =============================================================
//  도트 그래픽: 괴이 스프라이트(16x16) · 2등신 캐릭터(20x23) · 타일(절차적 생성)
// =============================================================

const SPR_ROWS = {
  // 신문팔이 괴이 — 신문지로 된 몸, 커다란 눈 하나
  paper: [
    '................',
    '....kkkkkkkk....',
    '...knnlnnlnnk...',
    '...knwwwwwwnk...',
    '...knwweewwnk...',
    '...knwwwwwwnk...',
    '...knnnnnnnnk...',
    '..knlnnlnnlnnk..',
    '..knnnnnnnnnnk..',
    '..knllnnllnnlk..',
    '..knnnnnnnnnnk..',
    '...knnlnnlnnk...',
    '...knnnnnnnnk...',
    '....knnk.knnk...',
    '....kkkk.kkkk...',
    '................',
  ],
  // 마작 괴이 — 몸 없이 손만 있는 마작 테이블
  mahjong: [
    '................',
    '..s..........s..',
    '..ss........ss..',
    '...ss......ss...',
    '.kkkkkkkkkkkkkk.',
    '.kggwwggwwggwgk.',
    '.kggggggggggggk.',
    '.kgwgggeegggwgk.',
    '.kggggggggggggk.',
    '.kggwwggwwggwgk.',
    '.kkkkkkkkkkkkkk.',
    '..kbk......kbk..',
    '..kbk......kbk..',
    '..kbk......kbk..',
    '.ss..........ss.',
    '................',
  ],
  // 만두 괴이 — 찜기 머리
  mandu: [
    '.....w...w......',
    '......w...w.....',
    '....kkkkkkkk....',
    '...kyyyyyyyyk...',
    '...kbbbbbbbbk...',
    '...kyyeyyeyyk...',
    '...kyyyyyyyyk...',
    '...kymmmmmmyk...',
    '...kbbbbbbbbk...',
    '....kccccccck...',
    '...kccccccccck..',
    '...kscccccccsk..',
    '...kccccccccck..',
    '....kpppppppk...',
    '....kpk...kpk...',
    '....kkk...kkk...',
  ],
  // 문지기 — 흰 가면의 검은 형체
  gate: [
    '......kkkk......',
    '.....kwwwwk.....',
    '....kwwwwwwk....',
    '....kwkwwkwk....',
    '....kwwwwwwk....',
    '....kwwrrwwk....',
    '.....kwwwwk.....',
    '....kddddddk....',
    '...kddddddddk...',
    '..kddrddddrddk..',
    '..kddddddddddk..',
    '..kddrddddrddk..',
    '..kddddddddddk..',
    '..kddddddddddk..',
    '..kddddddddddk..',
    '...kkkkkkkkkk...',
  ],
  // 우산 쓴 여자
  umbrella: [
    '................',
    '.....rrrrrr.....',
    '...rrrrrrrrrr...',
    '..rrrrrrrrrrrr..',
    '.rrRrrRrrRrrRrr.',
    '.RRRRRRRRRRRRRR.',
    '.......k........',
    '......hkh.......',
    '.....hhkhh......',
    '.....hhwhh......',
    '....hhwwwhh.....',
    '....hwwwwwh.....',
    '....wwwwwww.....',
    '...wwwwwwwww....',
    '....s.....s.....',
    '................',
  ],
  // 밤의 그림자
  shadow: [
    '................',
    '................',
    '.....dddddd.....',
    '....dddddddd....',
    '...dddddddddd...',
    '...ddwwddwwdd...',
    '...ddwkddwkdd...',
    '...dddddddddd...',
    '...ddddkkdddd...',
    '..dddddddddddd..',
    '..dddddddddddd..',
    '.dddddddddddddd.',
    '.dddddddddddddd.',
    '.d.dd.dd.dd.dd..',
    '................',
    '................',
  ],
};

const PALS = {
  p1:  { k: '#0a0a0e', h: '#4a2418', s: '#ffe3c8', e: '#1a1a1a', c: '#d04848', p: '#2a2a3a' },
  p1x: { k: '#0a0a0e', h: '#3a1a14', s: '#d0b0b0', e: '#ff1a1a', c: '#a03848', p: '#2a2a3a' },
  p2:  { k: '#0a0a0e', h: '#16161e', s: '#ffe3c8', e: '#1a1a1a', c: '#4878d0', p: '#3a3428' },
  p2x: { k: '#0a0a0e', h: '#101018', s: '#c8b0b8', e: '#ff1a1a', c: '#3a58a0', p: '#3a3428' },
  hong:   { k: '#0a0a0e', h: '#050505', s: '#f8ece8', e: '#900000', c: '#b01020', p: '#8a0c18', wear: 'qp' },
  aran:   { k: '#2a2a3a', h: '#101010', s: '#eef0f6', e: '#000000', c: '#ecece8', p: '#d8d8d8', wear: 'qp' },
  doshi:  { k: '#0a0a0e', h: '#d0d0d0', s: '#f6d6b6', e: '#2a1a0a', c: '#c89a30', p: '#7a5a1a' },
  granny: { k: '#0a0a0e', h: '#a8a8a8', s: '#f0dcc8', e: '#f0dcc8', c: '#3a5a8a', p: '#2a3a5a', wear: 'qp', faceless: true },
  paper:   { k: '#1a1410', n: '#d8d0b8', l: '#5a5448', w: '#f0ece0', e: '#c01010' },
  mahjong: { k: '#0a0a0a', g: '#1e6a3a', w: '#f0ead8', e: '#e01010', s: '#e8d8c8', b: '#5a3a1a' },
  mandu:   { k: '#1a120a', w: 'rgba(255,255,255,0.6)', y: '#d8b870', b: '#8a6a30', e: '#1a1a1a', m: '#7a1010', c: '#6a4a8a', s: '#c8a888', p: '#3a2a4a' },
  gate:    { k: '#000000', w: '#e8e8e8', r: '#c01818', d: '#141018' },
  umbrella:{ r: '#c81818', R: '#801010', k: '#2a0a0a', h: '#0a0a0a', w: '#e8e8f0', s: '#d8d0d0' },
  shadow:  { d: '#0a0610', w: '#f0f0f0', k: '#ff2040' },
};

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

const _sprCache = {};
function getSprite(rowsKey, palKey, flip) {
  const key = rowsKey + '|' + palKey + '|' + (flip ? 1 : 0);
  if (_sprCache[key]) return _sprCache[key];
  const rows = SPR_ROWS[rowsKey], pal = PALS[palKey];
  const c = makeCanvas(16, 16), g = c.getContext('2d');
  for (let y = 0; y < 16; y++) {
    const r = rows[y] || '';
    for (let x = 0; x < 16; x++) {
      const ch = r[x];
      if (!ch || ch === '.') continue;
      const col = pal[ch];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(flip ? 15 - x : x, y, 1, 1);
    }
  }
  return (_sprCache[key] = c);
}

// ---------------- 타일 ----------------
function seeded(seed) {
  let s = (seed % 2147483647) || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const ANIM_TILES = new Set(['=', '~', 'W', 'G', 'A', 'Z', 'J', 'U']);
const _tileCache = {};

function getTile(ch, v, f, st) {
  const key = ch + v + '_' + f + '_' + (st ? 1 : 0);
  if (_tileCache[key]) return _tileCache[key];
  const c = makeCanvas(16, 16), g = c.getContext('2d');
  const rnd = seeded(ch.charCodeAt(0) * 31 + v * 977 + 7);
  const P = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const Rc = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const speck = (n, cols) => {
    for (let i = 0; i < n; i++) P(Math.floor(rnd() * 16), Math.floor(rnd() * 16), cols[Math.floor(rnd() * cols.length)]);
  };
  const wall = () => {
    Rc(0, 0, 16, 16, '#2b2a36');
    for (let y = 3; y < 16; y += 4) {
      Rc(0, y, 16, 1, '#1d1c26');
      const off = (((y / 4) | 0) % 2) * 4;
      for (let x = off; x < 16; x += 8) Rc(x, y - 3, 1, 3, '#1d1c26');
    }
    Rc(0, 0, 16, 1, '#3c3b4a');
    speck(10, ['#24232e', '#33323f', '#2a3a30']);
    if (v === 1) Rc(3 + Math.floor(rnd() * 8), 6, 2, 7, '#20271f');
  };
  const floor = () => {
    Rc(0, 0, 16, 16, '#4a3f38');
    Rc(0, 0, 16, 1, '#3a302a'); Rc(0, 8, 16, 1, '#3a302a');
    Rc(0, 0, 1, 16, '#3a302a'); Rc(8, 0, 1, 16, '#3a302a');
    speck(8, ['#54483f', '#40362f']);
    if (v === 2) Rc(10, 10, 3, 2, '#3a3028');
  };
  const street = () => {
    Rc(0, 0, 16, 16, '#25232b');
    speck(14, ['#2e2c35', '#1d1b22', '#34323b']);
    if (v === 1) { P(3, 5, '#18161c'); P(4, 6, '#18161c'); P(5, 6, '#18161c'); P(6, 7, '#18161c'); P(7, 7, '#18161c'); }
  };
  const wood = () => {
    Rc(0, 0, 16, 16, '#5a3a26');
    for (let y = 0; y < 16; y += 4) Rc(0, y, 16, 1, '#46301f');
    Rc((v * 5) % 16, 1, 1, 3, '#46301f');
    Rc((v * 5 + 8) % 16, 5, 1, 3, '#46301f');
    Rc((v * 3 + 4) % 16, 9, 1, 3, '#46301f');
    Rc((v * 7 + 2) % 16, 13, 1, 3, '#46301f');
    speck(5, ['#644230']);
  };
  const roof = () => {
    Rc(0, 0, 16, 16, '#4a4a52');
    Rc(0, 15, 16, 1, '#3d3d45'); Rc(15, 0, 1, 16, '#3d3d45');
    speck(10, ['#55555d', '#404048', '#5a5048']);
  };
  const voidT = () => Rc(0, 0, 16, 16, '#060509');

  switch (ch) {
    case ' ': voidT(); break;
    case '#': wall(); break;
    case 'P':
      wall();
      Rc(5, 0, 5, 16, '#47525c'); Rc(6, 0, 1, 16, '#6a7782'); Rc(9, 0, 1, 16, '#2f373e');
      Rc(4, 4, 7, 2, '#56616b'); Rc(4, 11, 7, 2, '#56616b'); P(7, 14, '#2a5a6a');
      break;
    case 'Y':
      wall();
      Rc(2, 3, 12, 9, '#8a8f96'); Rc(2, 3, 12, 1, '#a8adb4');
      for (let y = 5; y < 11; y += 2) Rc(3, y, 10, 1, '#5a5f66');
      Rc(2, 12, 12, 1, '#4a4e54'); P(4, 13, '#3a6a8a'); P(4, 15, '#3a6a8a');
      break;
    case '=': {
      wall();
      Rc(1, 2, 14, 11, '#100816');
      const on = !(f === 1 && v === 2);
      const col = v === 1 ? '#3cf0ff' : '#ff3c8e';
      const c2 = on ? col : '#4a2040';
      Rc(1, 2, 14, 1, c2); Rc(1, 12, 14, 1, c2); Rc(1, 2, 1, 11, c2); Rc(14, 2, 1, 11, c2);
      if (v === 0) { Rc(4, 4, 8, 1, c2); Rc(7, 4, 1, 7, c2); Rc(4, 7, 8, 1, c2); Rc(5, 10, 6, 1, c2); P(4, 9, c2); P(11, 9, c2); }
      else if (v === 1) { Rc(4, 4, 1, 7, c2); Rc(11, 4, 1, 7, c2); Rc(4, 7, 8, 1, c2); Rc(6, 4, 4, 1, c2); Rc(6, 10, 4, 1, c2); }
      else { Rc(5, 4, 6, 1, c2); Rc(5, 4, 1, 6, c2); Rc(10, 4, 1, 6, c2); Rc(5, 9, 6, 1, c2); Rc(7, 6, 2, 2, c2); }
      break;
    }
    case 'L':
      Rc(0, 0, 16, 16, '#1a1418');
      Rc(7, 0, 2, 2, '#2a2a2a'); Rc(5, 2, 6, 1, '#e8b030');
      Rc(3, 3, 10, 9, '#c82020'); Rc(2, 5, 12, 5, '#c82020');
      Rc(4, 4, 2, 6, '#ff6a4a'); Rc(3, 7, 10, 1, '#901010');
      Rc(5, 12, 6, 1, '#e8b030'); Rc(7, 13, 2, 3, '#e8b030');
      break;
    case '.': floor(); break;
    case ',': street(); break;
    case '~':
      street();
      Rc(3, 5, 10, 6, '#22324a'); Rc(2, 6, 12, 4, '#22324a');
      Rc(5, 7, 3, 1, f ? '#ff5aa0' : '#5ae0ff'); P(10, 8, '#3a4a6a');
      break;
    case 'D':
      Rc(0, 0, 16, 16, '#0b090e');
      Rc(0, 0, 2, 16, '#4a3a2c'); Rc(14, 0, 2, 16, '#4a3a2c'); Rc(0, 0, 16, 2, '#4a3a2c');
      Rc(5, 8, 6, 1, '#4a3a50'); Rc(6, 7, 4, 1, '#4a3a50'); Rc(7, 6, 2, 1, '#4a3a50');
      break;
    case 'E':
      Rc(0, 0, 16, 16, '#2a2a30');
      for (let y = 0; y < 16; y += 4) { Rc(0, y, 16, 2, '#6a6a72'); Rc(0, y + 2, 16, 2, '#3a3a42'); }
      break;
    case 'O':
      street();
      Rc(3, 3, 10, 10, '#3a3a3e'); Rc(2, 5, 12, 6, '#3a3a3e'); Rc(5, 2, 6, 12, '#3a3a3e');
      for (let i = 4; i < 12; i += 2) Rc(i, 4, 1, 8, '#26262a');
      break;
    case 'B':
      floor();
      Rc(1, 1, 14, 14, '#5a3a22');
      Rc(2, 2, 12, 4, '#e0d8c8');
      Rc(2, 6, 12, 8, v % 2 ? '#6a4a6a' : '#4a5a7a');
      Rc(2, 6, 12, 1, '#d8d0c0'); Rc(2, 13, 12, 1, '#3a2a3a');
      break;
    case 'T':
      floor();
      Rc(1, 3, 14, 8, '#7a5230'); Rc(1, 3, 14, 1, '#9a6a40'); Rc(1, 10, 14, 1, '#5a3a20');
      Rc(2, 11, 2, 4, '#4a3018'); Rc(12, 11, 2, 4, '#4a3018');
      if (v !== 0) { Rc(4, 5, 5, 3, '#d8d0c0'); P(5, 6, '#333'); P(7, 6, '#333'); Rc(10, 5, 2, 3, '#c8c8c8'); }
      break;
    case 'b':
      street();
      Rc(1, 2, 14, 13, '#8a6a3a'); Rc(1, 2, 14, 1, '#a8844a');
      Rc(1, 14, 14, 1, '#5a4422'); Rc(1, 6, 14, 1, '#5a4422'); Rc(1, 10, 14, 1, '#5a4422');
      Rc(1, 2, 1, 13, '#5a4422'); Rc(14, 2, 1, 13, '#5a4422');
      break;
    case 'S':
      street();
      Rc(0, 4, 16, 11, '#6a4428'); Rc(0, 4, 16, 1, '#8a5a34');
      for (let x = 0; x < 16; x += 4) { Rc(x, 1, 2, 4, '#c82828'); Rc(x + 2, 1, 2, 4, '#e8e0d0'); }
      Rc(0, 14, 16, 1, '#3a2414'); Rc(3, 7, 3, 3, '#d8c890'); Rc(9, 8, 4, 2, '#a8c8a0');
      break;
    case 'C':
      wood();
      Rc(0, 2, 16, 13, '#3e2216'); Rc(0, 2, 16, 2, '#c89a40'); Rc(0, 13, 16, 1, '#c89a40');
      Rc(3, 6, 10, 1, '#5a3424');
      if (v === 1) { Rc(6, 4, 4, 3, '#e8e0d0'); Rc(7, 3, 2, 1, '#c8c0b0'); }
      break;
    case 'M': wood(); break;
    case 'R': {
      wood();
      const base = st ? '#c8a040' : '#8a6a2a';
      Rc(3, 4, 10, 10, base); Rc(2, 6, 12, 6, base);
      Rc(4, 5, 8, 8, st ? '#ffd870' : '#6a4e1e');
      Rc(6, 1, 1, 5, '#c84040'); Rc(9, 2, 1, 4, '#c84040');
      if (st) { P(6, 0, '#ffe0a0'); P(9, 1, '#ffe0a0'); }
      break;
    }
    case 'K':
      if (st) {
        Rc(0, 0, 16, 16, '#0a0608');
        Rc(0, 0, 2, 16, '#3a1a12'); Rc(14, 0, 2, 16, '#3a1a12');
      } else {
        wall();
        Rc(2, 1, 12, 15, '#3a1a12');
        Rc(3, 2, 4, 6, '#4a2418'); Rc(9, 2, 4, 6, '#4a2418');
        Rc(3, 9, 4, 6, '#4a2418'); Rc(9, 9, 4, 6, '#4a2418');
        Rc(6, 3, 4, 9, '#e8d040'); Rc(7, 4, 2, 1, '#c01010'); Rc(7, 6, 2, 4, '#c01010');
      }
      break;
    case 'H':
      wood();
      Rc(1, 4, 14, 11, '#7a1414'); Rc(1, 4, 14, 2, '#c89a40');
      Rc(5, 1, 6, 7, '#c89a40'); Rc(6, 2, 4, 5, '#2a0a0a'); Rc(3, 10, 10, 1, '#c89a40');
      break;
    case 'r': roof(); break;
    case 'A': {
      roof();
      const c1 = f ? '#ff3030' : '#b01818';
      for (let a = 0; a < 40; a++) {
        const t = (a / 40) * Math.PI * 2;
        P(Math.round(7.5 + Math.cos(t) * 6.5), Math.round(7.5 + Math.sin(t) * 6.5), c1);
      }
      Rc(7, 4, 2, 8, c1); Rc(4, 7, 8, 2, c1);
      break;
    }
    case 'w':
      voidT();
      for (let k = 0; k < 16; k++) {
        for (let s = 0; s < 16; s += 4) { P(k, (k + s) % 16, '#4a545e'); P(k, (32 - k + s) % 16, '#3a444e'); }
      }
      Rc(0, 0, 16, 1, '#6a747e');
      break;
    case 'G':
      Rc(0, 0, 16, 16, f ? '#f0ecc8' : '#d8d4b0');
      for (let x = 1; x < 16; x += 4) Rc(x, 0, 2, 16, '#2a2a30');
      Rc(0, 3, 16, 2, '#2a2a30'); Rc(0, 12, 16, 2, '#2a2a30');
      break;
    case 'W': {
      Rc(0, 0, 16, 16, '#0c252e');
      const o = f * 3;
      for (let y = 2; y < 16; y += 5) {
        Rc((o + y * 3) % 12, y, 5, 1, '#1d4a55');
        Rc((o + y * 3 + 9) % 13, y + 2, 3, 1, '#163c46');
      }
      break;
    }
    // ---- 꿈의 무대 ----
    case 'F': { // 연습실 바닥 (밝은 마루 + 테이프)
      Rc(0, 0, 16, 16, '#b88a5a');
      for (let y = 0; y < 16; y += 4) Rc(0, y, 16, 1, '#a07448');
      Rc((v * 5) % 16, 1, 1, 3, '#a07448'); Rc((v * 5 + 8) % 16, 9, 1, 3, '#a07448');
      speck(4, ['#c89a68']);
      if (v === 1) Rc(0, 7, 16, 1, '#e8d050');
      break;
    }
    case 'X': // 전신 거울 벽
      wall();
      Rc(1, 1, 14, 15, '#6a7a90'); Rc(2, 2, 12, 14, '#9ab0c8');
      Rc(3, 3, 2, 8, '#d8e8f8'); Rc(6, 3, 1, 4, '#c8d8e8');
      break;
    case 'V': // 화장대 (전구 거울)
      wall();
      Rc(2, 1, 12, 9, '#f0e0b0'); Rc(3, 2, 10, 7, '#8aa0b8'); Rc(4, 3, 2, 4, '#c8d8e8');
      for (let x = 2; x < 14; x += 3) P(x, 1, '#fff8c0');
      Rc(0, 10, 16, 6, '#3a2a3a'); Rc(0, 10, 16, 1, '#5a4a5a'); P(4, 12, '#e86a9a'); P(10, 12, '#6ac8e8');
      break;
    case 'Q': // 소파
      Rc(0, 0, 16, 16, '#5a3f38');
      Rc(1, 3, 14, 12, '#6a2a4a'); Rc(1, 3, 14, 3, '#8a3a62'); Rc(2, 7, 12, 1, '#541f3a');
      break;
    case 'I': // 스피커
      Rc(0, 0, 16, 16, '#141018');
      Rc(2, 1, 12, 14, '#24202a'); Rc(2, 1, 12, 1, '#3a3442');
      Rc(5, 3, 6, 4, '#0a080c'); Rc(6, 4, 4, 2, '#3a3442');
      Rc(4, 8, 8, 6, '#0a080c'); Rc(6, 10, 4, 2, '#3a3442');
      break;
    case 'Z': { // LED 전광판
      Rc(0, 0, 16, 16, '#0a0614');
      const hue = ['#ff4a9a', '#8a5aff', '#4ad8ff', '#ffd84a'];
      for (let y = 1; y < 16; y += 2) for (let x = 1; x < 16; x += 2) {
        const on = ((x + y * 3 + f * 5 + v * 7) % 9) < 4;
        P(x, y, on ? hue[(x + y + f) % 4] : '#1a1028');
      }
      break;
    }
    case '_': // 무대 바닥 (검은 광택)
      Rc(0, 0, 16, 16, '#18141e');
      Rc(0, 0, 16, 1, '#221c2a'); Rc(0, 8, 16, 1, '#100c14');
      Rc(2 + v * 4, 3, 3, 1, '#2e2838'); Rc(9 - v, 11, 4, 1, '#2a2434');
      break;
    case 'J': // 무대 앞 조명줄
      Rc(0, 0, 16, 16, '#0e0a12');
      Rc(0, 0, 16, 3, '#2a2232');
      for (let x = 2; x < 16; x += 6) { Rc(x, 4, 3, 3, (x + f) % 4 ? '#fff0a0' : '#ff8ac8'); Rc(x, 7, 3, 1, '#5a4a30'); }
      Rc(0, 12, 16, 4, '#07050a');
      break;
    case 'U': { // 관객석 (응원봉)
      Rc(0, 0, 16, 16, '#07050a');
      const cols = ['#ff6ab0', '#6ac8ff', '#ffe06a', '#b48aff'];
      for (let k = 0; k < 3; k++) {
        const hx = 2 + k * 5, hy = 9 + ((k + v) % 2);
        Rc(hx, hy, 3, 3, '#1a1420'); Rc(hx, hy + 3, 3, 4, '#141018');
        const up = (k + f + v) % 2;
        Rc(hx + 1, hy - 4 - up, 1, 3, cols[(k + v) % 4]);
      }
      break;
    }
    default: voidT();
  }
  return (_tileCache[key] = c);
}

// ---------------- 아이템 아이콘 ----------------
const _itemCache = {};
function getItemIcon(id) {
  if (_itemCache[id]) return _itemCache[id];
  const c = makeCanvas(16, 16), g = c.getContext('2d');
  const Rc = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (id === 'coin') {
    Rc(5, 4, 6, 8, '#8a5a10'); Rc(4, 5, 8, 6, '#8a5a10');
    Rc(5, 5, 6, 6, '#e8b838'); Rc(6, 4, 4, 1, '#e8b838'); Rc(6, 11, 4, 1, '#e8b838');
    Rc(6, 5, 2, 1, '#fff0a0');
    Rc(7, 7, 2, 2, '#25232b');
  } else if (id === 'shoe') {
    Rc(4, 7, 4, 4, '#c81818'); Rc(4, 10, 9, 3, '#c81818');
    Rc(5, 8, 2, 1, '#ff6060'); Rc(4, 13, 9, 1, '#5a0808'); Rc(11, 10, 2, 1, '#ff6060');
  } else if (id === 'tablet') {
    Rc(5, 2, 6, 12, '#c89a40'); Rc(6, 3, 4, 10, '#7a4a20');
    Rc(7, 5, 2, 1, '#e8c060'); Rc(7, 7, 2, 1, '#e8c060'); Rc(7, 9, 2, 1, '#e8c060');
    Rc(4, 13, 8, 2, '#5a3010');
  } else if (id === 'charm') {
    Rc(5, 2, 6, 12, '#e8d050'); Rc(5, 2, 6, 1, '#fff080');
    Rc(7, 4, 2, 1, '#c01010'); Rc(6, 6, 4, 1, '#c01010'); Rc(7, 7, 1, 4, '#c01010'); Rc(8, 9, 2, 1, '#c01010');
  }
  return (_itemCache[id] = c);
}

// =============================================================
//  캐릭터 커스터마이징: 헤어스타일 / 색상 / 초상화
// =============================================================
const HAIR_STYLES = [
  { id: 'short3', name: '숏컷 · 삼지창 앞머리' },
  { id: 'short55', name: '숏컷 · 5:5 가르마' },
  { id: 'back', name: '깐머리' },
  { id: 'long', name: '장발' },
  { id: 'twin', name: '양갈래' },
  { id: 'braid', name: '땋은머리' },
];
const HAIR_COLORS = [['흑발', '#1a1a22'], ['갈색', '#5a3420'], ['금발', '#e0b850'], ['은발', '#c8c8d8'], ['적발', '#b03a2a'], ['청발', '#3a5ab0'], ['분홍', '#e888b0'], ['녹색', '#3a8a5a']];
const EYE_COLORS = [['흑색', '#2a1a14'], ['갈색', '#8a5a28'], ['청색', '#3a7ae0'], ['녹색', '#3aa060'], ['적색', '#d03030'], ['보라', '#8a4ad0'], ['금색', '#e0b030'], ['회색', '#8a8a9a']];
const CLOTH_COLORS = [['빨강', '#d04848'], ['파랑', '#4878d0'], ['검정', '#2a2a32'], ['흰색', '#e0e0e8'], ['초록', '#3a8a5a'], ['보라', '#7a4aa0'], ['노랑', '#d8b040'], ['분홍', '#e080a8']];

function shade(hex, f) {
  const n = parseInt(hex.slice(1, 7), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, k = Math.abs(f);
  r = Math.round(r + (t - r) * k); g = Math.round(g + (t - g) * k); b = Math.round(b + (t - b) * k);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// =============================================================
//  2등신 캐릭터 (20x23) — 큰 머리, 머리결 음영, 눈빛, 볼터치, 한 톤 의상
//  a 외곽선  e 머리  d 머리그늘  H 머리광택  g 피부  i 볼터치  j 입
//  E 눈(윗줄)  y 눈동자  w 눈빛  (의상 색은 CHIBI_WEAR 참고)
// =============================================================
const CHB_W = 20, CHB_H = 23;
// 머리 (0~14행) — 위 3행은 비워 둔다
const CHIBI_HEAD = {
  down: [
    '................',
    '................',
    '................',
    '.....aaaaaa.....',
    '...aaeeeeeeaa...',
    '..aeeHHeeeeeea..',
    '..aeHeeeeeeeea..',
    '.aeHeeeeeeeeeea.',
    '.aeeedeeeedeeea.',
    'aeeedgeeeegdeeea',
    'aeeedgddddgdeeea',
    'adegEEgddgEEgeda',
    '.adgywggggywgda.',
    '.adggggggggggda.',
    '..aaiggjjggiaa..',
  ],
  up: [
    '................',
    '................',
    '................',
    '.....aaaaaa.....',
    '...aaeeeeeeaa...',
    '..aeeHHeeeeeea..',
    '..aeHeeeeeeeea..',
    '.aeHeeeeeeeeeea.',
    '.aeeeeeeeeeeeea.',
    'aeeeedeeeedeeeea',
    'aeeeedeeeedeeeea',
    'adeeedeeeedeeeda',
    '.adeeeeeeeeeeda.',
    '.adddddddddddda.',
    '..aaaaaaaaaaaa..',
  ],
  side: [
    '................',
    '................',
    '................',
    '.....aaaaaa.....',
    '...aaeeeeHHaa...',
    '..aeeeeeeeeHea..',
    '.aeeeeeeeeeeeea.',
    'aeeeeeeeedeedeea',
    'aeeeeeeedeedeeea',
    'aeeeeeedgdggdgga',
    'aeeeeeedggEEggga',
    'aeeeeeedggywggga',
    '.aeeeedgggiigja.',
    '..adddaggggggaa.',
    '....aaaaaaaa....',
  ],
};
// 의상 (15~22행): cp 창파오(남), qp 치파오(여)
//  n 옷  l 옷그늘  c 깃·섶 테두리  b 매듭단추  g 손·다리  o 신발
const CHIBI_WEAR = {
  cp: {
    down: ['.....alccla.....', '....alnnbnla....', '...anlnnbnlna...', '...aglnnnnlga...', '....alnnbnla....', '....alnnnnla....', '....aaaaaaaa....', '.....aoaaoa.....'],
    up:   ['.....alnnla.....', '....alnnnnla....', '...anlnnnnlna...', '...aglnnnnlga...', '....alnnnnla....', '....alnnnnla....', '....aaaaaaaa....', '.....aoaaoa.....'],
    side: ['......acca......', '.....alnbla.....', '.....alnnga.....', '.....alnnga.....', '.....alnnla.....', '.....alnnla.....', '.....aaaaaa.....', '......aooa......'],
  },
  qp: {
    down: ['.....alccla.....', '....annnccna....', '...anlnnncnla...', '...agannnnaga...', '.....annbna.....', '....alnnnnga....', '.....agaaga.....', '.....aoaaoa.....'],
    up:   ['.....alnnla.....', '....annnnnna....', '...anlnnnnlna...', '...agannnnaga...', '.....annnna.....', '....alnnnnla....', '.....agaaga.....', '.....aoaaoa.....'],
    side: ['......acca......', '.....ancnla.....', '.....alnnga.....', '.....alnnga.....', '......anna......', '.....alnnga.....', '......agga......', '......aooa......'],
  },
};
// 무대 의상: jk 정장(남), dr 드레스(여)
CHIBI_WEAR.jk = {
  down: ['.....anwwna.....', '....alwccwla....', '...anlwccwlna...', '...agnlwwlnga...', '....annnnnna....', '.....aooooa.....', '.....aoaaoa.....', '.....aaaaaa.....'],
  up:   ['.....annnna.....', '....annnnnna....', '...anlnnnnlna...', '...agnnnnnnga...', '....annnnnna....', '.....aooooa.....', '.....aoaaoa.....', '.....aaaaaa.....'],
  side: ['......anwa......', '.....alnwla.....', '.....alnnga.....', '.....alnnga.....', '.....annnna.....', '......aooa......', '......aooa......', '......aaaa......'],
};
CHIBI_WEAR.dr = {
  down: ['.....agbbga.....', '....agnnnnga....', '...agannnnaga...', '....alnbbnla....', '...alnnnnnnla...', '..abbbbbbbbbba..', '.....agaaga.....', '.....aoaaoa.....'],
  up:   ['.....agnnga.....', '....agnnnnga....', '...agannnnaga...', '....alnnnnla....', '...alnnnnnnla...', '..abbbbbbbbbba..', '.....agaaga.....', '.....aoaaoa.....'],
  side: ['......agba......', '.....agnnla.....', '.....agnnga.....', '.....alnnla.....', '....alnnnnla....', '....abbbbbba....', '......agga......', '......aooa......'],
};
// 앞머리 (9~10행, 앞모습) 스타일별
const CHIBI_BANGS = {
  short3: ['aeeedeeeeeedeeea', 'aeeegdgddgdgeeea'],
  short55: ['aeeeeggggggeeeea', 'aeeedggggggdeeea'],
  back: ['aeedggggggggdeea', 'aeedggggggggdeea'],
};
function chibiGrid(dir, style, wear) {
  const OX = 2;
  const G = [];
  for (let y = 0; y < CHB_H; y++) G.push(new Array(CHB_W).fill('.'));
  const set = (x, y, c) => { if (x >= 0 && x < CHB_W && y >= 0 && y < CHB_H) G[y][x] = c; };
  const get = (x, y) => (x >= 0 && x < CHB_W && y >= 0 && y < CHB_H ? G[y][x] : '.');
  const put = (rows) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') set(x + OX, y, r[x]); });
  const base = CHIBI_HEAD[dir].concat((CHIBI_WEAR[wear] || CHIBI_WEAR.cp)[dir]);
  if (dir === 'down' && CHIBI_BANGS[style]) { base[9] = CHIBI_BANGS[style][0]; base[10] = CHIBI_BANGS[style][1]; }
  if (dir === 'down' && style === 'short55') { base[7] = '.aeeeeeddeeeeea.'; base[8] = '.aeeeeeggeeeeea.'; }
  if (dir === 'down' && style === 'back') { base[7] = '.aeeddddddddeea.'; base[8] = '.aedggggggggdea.'; }
  if (dir === 'side' && style === 'back') { base[7] = 'aeeeeeeeddddddda'; base[8] = 'aeeeeeedggggggga'; base[9] = 'aeeeeeedggggggga'; }
  if (dir === 'side' && style === 'short3') { base[9] = 'aeeeeeedgdgdgdga'; }
  put(base);
  // 자동 외곽선: 지정한 칸들을 칠하고 빈 이웃을 외곽선으로
  const blob = (px, c) => {
    for (const [x, y, cc] of px) set(x, y, cc || c);
    for (const [x, y] of px) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (get(x + dx, y + dy) === '.') set(x + dx, y + dy, 'a');
  };
  if (style === 'long') {
    const px = [];
    if (dir === 'down') {
      for (let y = 11; y <= 19; y++) { px.push([2, y, 'e'], [3, y, 'd'], [16, y, 'd'], [17, y, 'e']); }
      blob(px);
    } else if (dir === 'up') {
      for (let y = 12; y <= 19; y++) for (let x = 3; x <= 16; x++) px.push([x, y, (x === 9 || x === 10) && y > 13 ? 'd' : 'e']);
      blob(px); for (let x = 4; x <= 15; x++) set(x, 20, x % 3 ? 'a' : get(x, 20));
    } else {
      for (let y = 12; y <= 19; y++) for (let x = 2; x <= 6; x++) px.push([x, y, x === 6 ? 'd' : 'e']);
      blob(px);
    }
  }
  if (style === 'twin') {
    const tail = (mir) => {
      const X = (x) => (mir ? CHB_W - 1 - x : x);
      const px = [];
      for (let y = 8; y <= 17; y++) {
        px.push([X(1), y, y > 10 ? 'd' : 'e'], [X(2), y, 'e']);
        if (y >= 9 && y <= 16) px.push([X(0), y, 'e']);
      }
      blob(px);
    };
    tail(false);
    if (dir !== 'side') tail(true);
  }
  if (style === 'braid') {
    const bx = dir === 'down' ? 4 : dir === 'up' ? 9 : 4;
    const px = [];
    for (let y = 13; y <= 20; y++) { px.push([bx, y, y % 2 ? 'e' : 'd'], [bx + 1, y, y % 2 ? 'd' : 'e']); }
    blob(px);
  }
  return G;
}

function chibiPalette(pal) {
  const h = pal.h, c = pal.c;
  const n = parseInt(c.slice(1, 7), 16), lum = 0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
  const P = {
    a: pal.k && pal.k !== '#0a0a0e' && pal.k !== '#000000' ? pal.k : '#4f3d3f',
    e: h, d: shade(h, -0.2), H: shade(h, 0.35),
    g: pal.s, i: '#ffc8bc', j: '#d27a7a',
    E: shade(pal.e, -0.55), y: pal.e, w: '#ffffff',
    n: c, l: shade(c, -0.22),
    // 어두운 옷은 밝은 테두리, 밝은 옷은 어두운 테두리
    c: lum < 70 ? '#d8b860' : shade(c, -0.5), b: lum < 70 ? '#d8b860' : shade(c, 0.55),
    o: '#3a2c2a',
  };
  if (pal.faceless) { P.E = P.y = P.w = P.j = P.i = pal.s; }
  return P;
}
function getHumanSprite(palKey, dir, style) {
  const P = PALS[palKey];
  const key = 'H|' + palKey + '|' + dir + '|' + (style || '') + '|' + (P.wear || 'cp');
  if (_sprCache[key]) return _sprCache[key];
  const d = dir === 'left' || dir === 'right' ? 'side' : dir;
  const grid = chibiGrid(d, style, P.wear), pal = chibiPalette(P), flip = dir === 'left';
  const c = makeCanvas(CHB_W, CHB_H), g = c.getContext('2d');
  for (let y = 0; y < CHB_H; y++) for (let x = 0; x < CHB_W; x++) {
    const ch = grid[y][x];
    if (ch === '.' || !pal[ch]) continue;
    g.fillStyle = pal[ch];
    g.fillRect(flip ? CHB_W - 1 - x : x, y, 1, 1);
  }
  return (_sprCache[key] = c);
}
function clearSpriteCache(palPrefix) {
  for (const k of Object.keys(_sprCache)) if (k.includes('|' + palPrefix + '|') || k.includes('|' + palPrefix + 'x|')) delete _sprCache[k];
}

