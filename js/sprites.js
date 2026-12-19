'use strict';
// =============================================================
//  도트 그래픽: 스프라이트(16x16 문자열 픽셀아트) + 타일(절차적 생성)
// =============================================================

const SPR_ROWS = {
  hum_down: [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '...khhhhhhhhk...',
    '...khhhhhhhhk...',
    '...khsssssshk...',
    '...kssessessk...',
    '...kssssssssk...',
    '....kssssssk....',
    '...kcccccccck...',
    '..ksccccccccsk..',
    '..ksccccccccsk..',
    '...kcccccccck...',
    '...kppppppppk...',
    '...kppk..kppk...',
    '...kkkk..kkkk...',
  ],
  hum_up: [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '...khhhhhhhhk...',
    '...khhhhhhhhk...',
    '...khhhhhhhhk...',
    '...khhhhhhhhk...',
    '...kshhhhhhsk...',
    '....kssssssk....',
    '...kcccccccck...',
    '..ksccccccccsk..',
    '..ksccccccccsk..',
    '...kcccccccck...',
    '...kppppppppk...',
    '...kppk..kppk...',
    '...kkkk..kkkk...',
  ],
  hum_side: [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '...khhhhhhhhk...',
    '...khhhhhhhhk...',
    '...khhhhssssk...',
    '...khhhsssesk...',
    '...khhssssssk...',
    '....kssssssk....',
    '....kccccccck...',
    '....kcccsccck...',
    '....kcccsccck...',
    '....kccccccck...',
    '....kpppppppk...',
    '....kppk.kppk...',
    '....kkkk.kkkk...',
  ],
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

// 맵 스프라이트(16x16)에 헤어스타일 반영
function styleRows(dir, style) {
  const base = SPR_ROWS[dir === 'up' ? 'hum_up' : dir === 'down' ? 'hum_down' : 'hum_side'].map((r) => r.split(''));
  const set = (x, y, ch) => { if (x >= 0 && x < 16 && y >= 0 && y < 16) base[y][x] = ch; };
  const col = (x, y0, y1, ch) => { for (let y = y0; y <= y1; y++) set(x, y, ch); };
  if (!style) return base;
  if (dir === 'down') {
    const inner = { short3: 'hhshhshh', short55: 'hhhsshhh', back: 'hssssssh', long: 'hhhhhhhh', twin: 'hhhhhhhh', braid: 'hhhhhhhh' }[style];
    for (let i = 0; i < 8; i++) set(4 + i, 5, inner[i]);
    if (style === 'back') { const r4 = 'hhsssshh'; for (let i = 0; i < 8; i++) set(4 + i, 4, r4[i]); }
    if (style === 'long') { col(3, 6, 11, 'h'); col(12, 6, 11, 'h'); col(2, 6, 11, 'k'); col(13, 6, 11, 'k'); }
    if (style === 'twin') { col(1, 5, 10, 'h'); col(2, 5, 10, 'h'); col(13, 5, 10, 'h'); col(14, 5, 10, 'h'); col(0, 5, 10, 'k'); col(15, 5, 10, 'k'); set(2, 4, 'c'); set(13, 4, 'c'); }
    if (style === 'braid') { for (let y = 8; y <= 13; y++) { set(12, y, y % 2 ? 'h' : 'k'); set(13, y, 'h'); } set(13, 14, 'c'); }
  } else if (dir === 'up') {
    if (style === 'long') { for (let y = 8; y <= 11; y++) for (let x = 4; x <= 11; x++) set(x, y, 'h'); col(3, 6, 11, 'h'); col(12, 6, 11, 'h'); }
    if (style === 'twin') { col(1, 5, 10, 'h'); col(2, 5, 10, 'h'); col(13, 5, 10, 'h'); col(14, 5, 10, 'h'); col(0, 5, 10, 'k'); col(15, 5, 10, 'k'); set(2, 4, 'c'); set(13, 4, 'c'); }
    if (style === 'braid') { for (let y = 8; y <= 13; y++) { set(7, y, 'h'); set(8, y, y % 2 ? 'h' : 'k'); } set(7, 14, 'c'); }
  } else {
    if (style === 'back') { set(10, 4, 's'); set(11, 4, 's'); }
    if (style === 'short3') { set(9, 5, 'h'); set(11, 5, 'h'); }
    if (style === 'long') { col(4, 8, 11, 'h'); col(3, 8, 11, 'k'); }
    if (style === 'twin') { col(2, 5, 10, 'h'); col(3, 5, 10, 'h'); col(1, 5, 10, 'k'); set(3, 4, 'c'); }
    if (style === 'braid') { for (let y = 8; y <= 13; y++) set(4, y, y % 2 ? 'h' : 'k'); set(4, 14, 'c'); }
  }
  return base;
}

function getHumanSprite(palKey, dir, style) {
  const key = 'H|' + palKey + '|' + dir + '|' + (style || '');
  if (_sprCache[key]) return _sprCache[key];
  const rows = styleRows(dir, style), pal = PALS[palKey], flip = dir === 'left';
  const c = makeCanvas(16, 16), g = c.getContext('2d');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const ch = rows[y][x];
    if (!ch || ch === '.' || !pal[ch]) continue;
    g.fillStyle = pal[ch];
    g.fillRect(flip ? 15 - x : x, y, 1, 1);
  }
  return (_sprCache[key] = c);
}
function clearSpriteCache(palPrefix) {
  for (const k of Object.keys(_sprCache)) if (k.includes('|' + palPrefix + '|') || k.includes('|' + palPrefix + 'x|')) delete _sprCache[k];
}

// ---------------- 초상화 (32x32 도트, 노벨 파트용) ----------------
const _ptCache = {};
function buildPortrait(cfg) {
  const W = 32, grid = new Array(W * W).fill(null);
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < W) grid[y * W + x] = c; };
  const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < W ? grid[y * W + x] : null);
  const ell = (x, y, cx, cy, rx, ry) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
  const st = cfg.style || 'short3';
  const H = cfg.hair, Hd = shade(H, -0.3), Hl = shade(H, 0.35);
  const SK = cfg.skin || '#f0c8a0', SKd = shade(SK, -0.15);
  const C = cfg.cloth, Cd = shade(C, -0.3);
  const E = cfg.eye, Ed = shade(E, -0.35);

  // 1) 뒷머리
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    let on;
    if (st === 'long') on = (ell(x, y, 16, 15, 10, 10.5) && y <= 21) || (y >= 15 && y <= 30 && ((x >= 5 && x <= 9) || (x >= 22 && x <= 26)));
    else if (st === 'twin') on = (ell(x, y, 16, 14.5, 9.5, 9) && y <= 20) || ell(x, y, 4.5, 21.5, 3.2, 8) || ell(x, y, 27.5, 21.5, 3.2, 8);
    else if (st === 'braid') {
      on = ell(x, y, 16, 14.5, 9.5, 9) && y <= 20;
      for (let k = 0; k < 4 && !on; k++) if (ell(x, y, 24.5, 19 + k * 3, 2.4, 2)) on = true;
    } else on = ell(x, y, 16, 14.5, 9.2, 9) && y <= 19;
    if (on) put(x, y, y > 22 ? Hd : H);
  }
  if (st === 'braid') for (let k = 0; k < 4; k++) put(23, 19 + k * 3, Hd);
  // 2) 몸 / 목
  for (let y = 24; y < W; y++) {
    const half = Math.min(15.5, 5.5 + (y - 24) * 1.7);
    for (let x = 0; x < W; x++) { const d = Math.abs(x + 0.5 - 16); if (d <= half) put(x, y, d > half - 2 ? Cd : C); }
  }
  for (let y = 21; y <= 24; y++) for (let x = 13; x <= 18; x++) put(x, y, SKd);
  [[24, 13, 18], [25, 14, 17], [26, 15, 16]].forEach(([y, a, b]) => { for (let x = a; x <= b; x++) put(x, y, SKd); });
  if (st === 'twin') { put(4, 13, C); put(5, 13, C); put(26, 13, C); put(27, 13, C); }
  if (st === 'braid') { put(24, 29, C); put(25, 29, C); }
  // 3) 얼굴
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (ell(x, y, 16, 15.5, 7, 7.8)) put(x, y, SK);
  put(8, 16, SK); put(8, 17, SK); put(23, 16, SK); put(23, 17, SK);
  if (!cfg.faceless) {
    for (let x = 11; x <= 13; x++) put(x, 13, Hd);
    for (let x = 18; x <= 20; x++) put(x, 13, Hd);
    const lash = '#1a0e14';
    for (const ex of [11, 18]) {
      put(ex, 15, lash); put(ex + 1, 15, lash); put(ex + 2, 15, lash);
      put(ex === 11 ? 10 : 21, 15, lash);
      put(ex, 16, '#ffffff'); put(ex + 1, 16, E); put(ex + 2, 16, E);
      put(ex, 17, Ed); put(ex + 1, 17, Ed); put(ex + 2, 17, Ed);
    }
    put(16, 18, SKd);
    const M = cfg.mouth || '#b05a60';
    put(15, 20, M); put(16, 20, M);
    put(11, 19, '#f2a8a8'); put(20, 19, '#f2a8a8');
  } else put(16, 18, SKd);
  if (cfg.beard) for (let y = 19; y <= 24; y++) for (let x = 12; x <= 19; x++) if (ell(x, y, 16, 21.5, 3.8, 3)) put(x, y, '#dcdcdc');
  // 4) 앞머리
  const bottom = (x) => {
    let b;
    if (st === 'short3') { b = 10; for (const c of [11, 16, 20]) b = Math.max(b, Math.floor(14.5 - Math.abs(x - c) * 2)); }
    else if (st === 'short55') b = Math.min(15, 9 + Math.floor(Math.abs(x + 0.5 - 16) * 0.85));
    else if (st === 'back') b = (x <= 9 || x >= 22) ? 11 : 8;
    else { b = 12; if (x === 12 || x === 19) b = 13; if (x === 15 || x === 16) b = 11; }
    if (x >= 10 && x <= 21) b = Math.min(b, 14);
    return b;
  };
  const side = { short3: 18, short55: 19, back: 14, long: 23, twin: 19, braid: 19 }[st];
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    if (ell(x, y, 16, 13.2, 8.8, 7.6) && y <= bottom(x)) put(x, y, H);
    if ((x === 8 || x === 9 || x === 22 || x === 23) && y >= 11 && y <= side) put(x, y, y > side - 2 ? Hd : H);
  }
  const hl = (x, y) => { if (at(x, y) === H) put(x, y, Hl); };
  hl(12, 7); hl(13, 7); hl(14, 7); hl(11, 8); hl(19, 8); hl(20, 9);
  if (st === 'short55') { put(15, 6, Hd); put(15, 7, Hd); put(16, 8, Hd); }
  if (st === 'back') { for (const x of [11, 14, 17, 20]) { put(x, 6, Hd); put(x, 7, Hd); } }
  // 5) 외곽선
  const out = grid.slice();
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    if (at(x, y)) continue;
    if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) out[y * W + x] = '#140a12';
  }
  const c = makeCanvas(W, W), g = c.getContext('2d');
  for (let i = 0; i < out.length; i++) if (out[i]) { g.fillStyle = out[i]; g.fillRect(i % W, (i / W) | 0, 1, 1); }
  return c;
}
function getPortrait(cfg, dim) {
  const key = JSON.stringify(cfg) + (dim ? '|d' : '');
  if (_ptCache[key]) return _ptCache[key];
  let c = buildPortrait(cfg);
  if (dim) {
    const d = makeCanvas(32, 32), g = d.getContext('2d');
    g.drawImage(c, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(6,2,14,0.55)';
    g.fillRect(0, 0, 32, 32);
    c = d;
  }
  return (_ptCache[key] = c);
}

// NPC 초상화 정의 (사람형은 cfg, 괴이는 스프라이트 확대)
const NPC_PT = {
  hong:   { cfg: { style: 'long', hair: '#0a0a0a', eye: '#c01010', cloth: '#b01020', skin: '#f4e4e4', mouth: '#d01030' } },
  aran:   { cfg: { style: 'long', hair: '#101010', eye: '#000000', cloth: '#ececea', skin: '#e4e8f0', mouth: '#8a8a9a' } },
  doshi:  { cfg: { style: 'back', hair: '#d0d0d0', eye: '#2a1a0a', cloth: '#c89a30', skin: '#d8b088', beard: true } },
  granny: { cfg: { style: 'back', hair: '#a8a8a8', eye: '#000', cloth: '#3a5a8a', skin: '#c8b8a8', faceless: true } },
  paper:    { spr: 'paper', pal: 'paper' },
  mahjong:  { spr: 'mahjong', pal: 'mahjong' },
  mandu:    { spr: 'mandu', pal: 'mandu' },
  gate:     { spr: 'gate', pal: 'gate' },
  umbrella: { spr: 'umbrella', pal: 'umbrella' },
};
