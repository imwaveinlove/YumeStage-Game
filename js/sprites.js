'use strict';
// =============================================================
//  도트 그래픽: 괴이 스프라이트(16x16) · 2등신 캐릭터(22x24) · 타일(절차적 생성)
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
  p1:  { k: '#0a0a0e', h: '#4a2418', s: '#f0c8a0', e: '#1a1a1a', c: '#d04848', p: '#2a2a3a' },
  p1x: { k: '#0a0a0e', h: '#3a1a14', s: '#d0b0b0', e: '#ff1a1a', c: '#a03848', p: '#2a2a3a' },
  p2:  { k: '#0a0a0e', h: '#16161e', s: '#ecc49c', e: '#1a1a1a', c: '#4878d0', p: '#3a3428' },
  p2x: { k: '#0a0a0e', h: '#101018', s: '#c8b0b8', e: '#ff1a1a', c: '#3a58a0', p: '#3a3428' },
  hong:   { k: '#0a0a0e', h: '#050505', s: '#f4e4e4', e: '#900000', c: '#b01020', p: '#8a0c18' },
  aran:   { k: '#2a2a3a', h: '#101010', s: '#e4e8f0', e: '#000000', c: '#ecece8', p: '#d8d8d8' },
  doshi:  { k: '#0a0a0e', h: '#d0d0d0', s: '#d8b088', e: '#2a1a0a', c: '#c89a30', p: '#7a5a1a' },
  granny: { k: '#0a0a0e', h: '#a8a8a8', s: '#c8b8a8', e: '#c8b8a8', c: '#3a5a8a', p: '#2a3a5a' },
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

const ANIM_TILES = new Set(['=', '~', 'W', 'G', 'A']);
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
//  2등신 캐릭터 (22x24) — 큰 머리 · 외곽선 · 반짝이는 눈 · 볼터치 · 작은 몸
//  글자: k 외곽선 h 머리 H 머리하이라이트 d 머리그늘 s 피부 S 피부그늘
//        e 눈 E 눈(윗줄) w 눈빛 b 볼터치 m 입 c 옷 C 옷그늘 t 깃 p 바지 o 신발 r 머리끈
// =============================================================
const CHB_W = 22, CHB_H = 24;
function chibiGrid(dir, style) {
  const G = [];
  for (let y = 0; y < CHB_H; y++) G.push(new Array(CHB_W).fill('.'));
  const set = (x, y, c) => { if (x >= 0 && x < CHB_W && y >= 0 && y < CHB_H) G[y][x] = c; };
  const get = (x, y) => (x >= 0 && x < CHB_W && y >= 0 && y < CHB_H ? G[y][x] : '.');
  const hline = (x0, x1, y, c) => { for (let x = x0; x <= x1; x++) set(x, y, c); };
  const vline = (x, y0, y1, c) => { for (let y = y0; y <= y1; y++) set(x, y, c); };
  const side = dir === 'side';

  // ---- 몸 (16~23행) ----
  if (!side) {
    hline(8, 13, 15, 'k');                       // 목 둘레
    hline(9, 12, 16, dir === 'down' ? 't' : 'c'); set(8, 16, 'k'); set(13, 16, 'k');
    for (let y = 16; y <= 20; y++) { set(6, y, 'k'); set(15, y, 'k'); }
    for (let y = 17; y <= 20; y++) hline(7, 14, y, 'c');
    hline(7, 8, 16, 'c'); hline(13, 14, 16, 'c');
    vline(7, 17, 19, 'C'); vline(14, 17, 19, 'C');   // 팔
    set(7, 20, 's'); set(14, 20, 's');               // 손
    if (dir === 'down') { set(10, 17, 'C'); set(11, 17, 'C'); }
    hline(8, 13, 21, 'p'); set(7, 21, 'k'); set(14, 21, 'k');
    hline(8, 9, 22, 'p'); hline(12, 13, 22, 'p'); set(7, 22, 'k'); set(10, 22, 'k'); set(11, 22, 'k'); set(14, 22, 'k');
    hline(7, 10, 23, 'o'); hline(11, 14, 23, 'o');
  } else {
    hline(9, 13, 15, 'k');
    for (let y = 16; y <= 20; y++) { set(8, y, 'k'); set(14, y, 'k'); hline(9, 13, y, 'c'); }
    hline(10, 12, 16, 't');
    vline(11, 17, 19, 'C'); set(11, 20, 's');
    hline(9, 13, 21, 'p'); set(8, 21, 'k'); set(14, 21, 'k');
    hline(9, 10, 22, 'p'); hline(12, 13, 22, 'p'); set(8, 22, 'k'); set(11, 22, 'k'); set(14, 22, 'k');
    hline(8, 11, 23, 'o'); hline(12, 15, 23, 'o');
  }

  // ---- 머리 (0~15행): 버섯 모양의 큰 머리 ----
  const EXT = [[7, 14], [5, 16], [4, 17], [3, 18], [3, 18], [2, 19], [2, 19], [2, 19], [2, 19], [2, 19], [2, 19], [2, 19], [2, 19], [2, 19], [3, 18]];
  EXT.forEach(([l, r], y) => {
    for (let x = l; x <= r; x++) set(x, y, (y === 0 || x === l || x === r) ? 'k' : 'h');
  });
  hline(4, 17, 15, 'k');
  // 하이라이트(광택 고리)
  [[7, 2], [8, 2], [9, 2], [5, 3], [6, 3], [4, 4], [4, 5]].forEach(([x, y]) => set(x, y, 'H'));
  [[13, 3], [14, 4], [15, 5], [16, 6], [16, 7], [6, 6], [7, 7]].forEach(([x, y]) => set(x, y, 'd'));
  if (dir === 'down') {
    // 얼굴
    for (let y = 9; y <= 14; y++) hline(5, 16, y, 's');
    set(5, 14, 'k'); set(16, 14, 'k'); hline(6, 15, 15, 'k');
    vline(4, 9, 14, 'h'); vline(17, 9, 14, 'h'); vline(3, 9, 14, 'd'); vline(18, 9, 14, 'd');
    set(4, 14, 'k'); set(17, 14, 'k');
    // 눈 (3행: 윗눈꺼풀 / 눈빛 / 눈동자)
    for (const ex of [6, 14]) {
      set(ex, 10, 'E'); set(ex + 1, 10, 'E');
      set(ex, 11, 'e'); set(ex + 1, 11, 'w');
      set(ex, 12, 'e'); set(ex + 1, 12, 'e');
    }
    hline(5, 6, 13, 'b'); hline(15, 16, 13, 'b');
    set(10, 13, 'm'); set(11, 13, 'm');
    set(5, 9, 'S'); set(16, 9, 'S');
    // 앞머리
    const bang = {
      short3: ['hhhhhhhhhhhh', 'shhssshhssshhs'.slice(1, 13), '....hh..hh..'],
      short55: ['hhhhhssshhhhh'.slice(0, 12), 'hhhss....ssh'.replace(/\./g, 's') , 'h..........h'],
      back: ['ssssssssssss', 'ssssssssssss', '............'],
      long: ['hhhhhhhhhhhh', 'hhhhhhhhhhhh', 'h..........h'],
      twin: ['hhhhhhhhhhhh', 'hhshhhhhhshh', 'h..........h'],
      braid: ['hhhhhhhhhhhh', 'hhhshhhhshhh', 'h..........h'],
    }[style] || ['hhhhhhhhhhhh', 'hshhshhshhsh', '............'];
    for (let i = 0; i < 3; i++) for (let k = 0; k < 12; k++) {
      const c = bang[i][k];
      if (c !== '.') set(5 + k, 8 + i, c === 'h' && i > 0 ? 'h' : c);
    }
    if (style === 'short3') { hline(5, 16, 8, 'h'); set(10, 8, 'd'); set(11, 8, 'd'); set(7, 8, 'd'); set(14, 8, 'd'); }
    if (style === 'short55') { set(10, 6, 'd'); set(11, 6, 'd'); set(10, 7, 's'); set(11, 7, 's'); set(9, 8, 's'); set(12, 8, 's'); }
    if (style === 'back') {
      hline(8, 13, 6, 's'); hline(6, 15, 7, 's'); set(7, 6, 'd'); set(14, 6, 'd');
      set(5, 8, 'h'); set(16, 8, 'h');
    }
  } else if (dir === 'up') {
    for (let y = 9; y <= 14; y++) hline(3, 18, y, 'h');
    vline(7, 7, 13, 'd'); vline(14, 7, 13, 'd'); vline(10, 10, 14, 'd'); set(11, 5, 'd'); set(11, 6, 'd');
    hline(5, 16, 14, 'd');
    hline(4, 17, 15, 'k');
  } else {
    // 옆모습(오른쪽을 봄)
    for (let y = 9; y <= 14; y++) hline(11, 18, y, 's');
    set(19, 11, 's'); set(19, 12, 'k');                 // 코끝
    set(18, 14, 'k'); hline(11, 17, 15, 'k');
    for (let y = 9; y <= 14; y++) hline(3, 10, y, 'h');
    vline(10, 10, 14, 'd'); set(11, 14, 'k');
    set(15, 10, 'E'); set(16, 10, 'E'); set(15, 11, 'e'); set(16, 11, 'w'); set(15, 12, 'e'); set(16, 12, 'e');
    hline(15, 16, 13, 'b'); set(18, 13, 'm');
    hline(11, 18, 8, 'h');
    if (style === 'short3') { hline(11, 18, 9, 's'); set(12, 9, 'h'); set(14, 9, 'h'); set(17, 9, 'h'); set(14, 10, 'h'); }
    else if (style === 'short55') { set(11, 9, 'h'); set(12, 9, 'h'); set(18, 9, 'h'); set(18, 10, 'h'); }
    else if (style === 'back') { hline(12, 18, 7, 's'); hline(11, 18, 8, 's'); set(13, 6, 's'); set(14, 6, 's'); }
    else { hline(11, 17, 9, 'h'); set(14, 9, 's'); }
  }

  // ---- 스타일별 긴 머리 / 묶음 ----
  if (style === 'long') {
    if (dir === 'down') {
      for (let y = 14; y <= 19; y++) { hline(3, 5, y, 'h'); hline(16, 18, y, 'h'); set(2, y, 'k'); set(19, y, 'k'); set(5, y, 'd'); set(16, y, 'd'); }
      hline(3, 5, 20, 'k'); hline(16, 18, 20, 'k'); set(4, 14, 'h'); set(17, 14, 'h');
    } else if (dir === 'up') {
      for (let y = 14; y <= 20; y++) { hline(3, 18, y, 'h'); set(2, y, 'k'); set(19, y, 'k'); }
      vline(11, 14, 20, 'd'); hline(3, 18, 21, 'k');
    } else {
      for (let y = 14; y <= 20; y++) { hline(3, 9, y, 'h'); set(2, y, 'k'); set(10, y, 'k'); }
      vline(7, 14, 20, 'd'); hline(3, 9, 21, 'k');
    }
  }
  if (style === 'twin') {
    // 양갈래: 머리 양옆에 매단 다발 (자동 외곽선)
    const TAIL = { 7: [2], 8: [1, 2], 9: [1, 2], 10: [1, 2], 11: [1, 2], 12: [1, 2], 13: [1, 2], 14: [1, 2], 15: [1, 2], 16: [1, 2], 17: [1] };
    const sides = dir === 'side' ? [false] : [false, true];
    for (const mir of sides) {
      const X = (x) => (mir ? CHB_W - 1 - x : x);
      const px = [];
      for (const y in TAIL) for (const x of TAIL[y]) { set(X(x), +y, x === 2 && y > 9 ? 'd' : 'h'); px.push([X(x), +y]); }
      for (const [x, y] of px) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (get(x + dx, y + dy) === '.') set(x + dx, y + dy, 'k');
      set(X(2), 8, 'r'); set(X(3), 8, 'r'); set(X(2), 9, 'r');
    }
  }
  if (style === 'braid') {
    const bx = dir === 'down' ? 5 : dir === 'up' ? 10 : 5;
    for (let y = 14; y <= 20; y++) {
      set(bx - 1, y, 'k'); set(bx + 2, y, 'k');
      set(bx, y, y % 2 ? 'h' : 'd'); set(bx + 1, y, y % 2 ? 'd' : 'h');
    }
    set(bx, 21, 'r'); set(bx + 1, 21, 'r'); set(bx, 22, 'h'); set(bx + 1, 22, 'k');
  }
  return G;
}

function chibiPalette(pal) {
  const h = pal.h, e = pal.e;
  return {
    k: shade(h, -0.75), h, H: shade(h, 0.35), d: shade(h, -0.3),
    s: pal.s, S: shade(pal.s, -0.12), e, E: shade(e, -0.6), w: '#ffffff', b: '#f49a9a', m: '#b04848',
    c: pal.c, C: shade(pal.c, -0.25), t: '#f2eee8', p: pal.p, o: '#2a2026', r: shade(pal.c, 0.1),
  };
}
function getHumanSprite(palKey, dir, style) {
  const key = 'H|' + palKey + '|' + dir + '|' + (style || '');
  if (_sprCache[key]) return _sprCache[key];
  const d = dir === 'left' || dir === 'right' ? 'side' : dir;
  const grid = chibiGrid(d, style), pal = chibiPalette(PALS[palKey]), flip = dir === 'left';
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

