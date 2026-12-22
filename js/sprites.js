'use strict';
// =============================================================
//  도트 그래픽: 그림자 스프라이트(16x16) · 2등신 캐릭터(20x23) · 타일(절차적 생성)
// =============================================================

const SPR_ROWS = {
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

const EXTRA_TILES = {};
const ANIM_TILES = new Set(['=', '~', 'W', 'G', 'A', 'Z', 'J', 'U']);
const _tileCache = {};
// 꿈의 무대는 라운드마다 대기실·무대의 분위기가 바뀐다 (같은 맵, 다른 색과 소품)
//  dream: 유메카와 파스텔 · summer: 파란 여름과 과일 · award: 블랙·화이트 연말 시상식
let TILE_THEME = '';
// 관객석 응원봉 색을 덮어쓴다 (null이면 테마 색). 리듬 무대에선 부르는 사람의 대화 색, 이기면 두 사람의 색
let STICK_COLS = null;
const IDOL_TH = {
  dream: { wall: '#fbe9f4', wall2: '#f6dcec', base: '#f1cfe4', hi: '#ffffff', fa: '#fdf8fd', fb: '#efe6fb', fl: '#e6dcf2', star: '#ffd36e', string: '#c9a7d8', bulbs: ['#ffd36e', '#ff9ccf', '#9fd8ff', '#b9f0c8'], bulbOff: '#efe2ea', acc: '#b49be8', acc2: '#cdb9f2' },
  summer: { wall: '#e4f5ff', wall2: '#d2ecfb', base: '#b6e0f5', hi: '#ffffff', fa: '#f6fcff', fb: '#d6f3ee', fl: '#c4e6ea', star: '#ffd23c', string: '#7cc0e0', bulbs: ['#ffd23c', '#ff8a3c', '#7ed957', '#ff5a6a'], bulbOff: '#dbeef6', acc: '#3aa8e0', acc2: '#8fd6f4' },
  award: { wall: '#141418', wall2: '#1b1b21', base: '#0a0a0c', hi: '#3a3a44', fa: '#1a1a1e', fb: '#202026', fl: '#2c2c34', star: '#e8d080', string: '#5a5a66', bulbs: ['#ffffff', '#e8d080', '#ffffff', '#c8c8d0'], bulbOff: '#2a2a30', acc: '#e8e8ee', acc2: '#9a9aa6' },
};
const thOf = (th) => IDOL_TH[th] || IDOL_TH.dream;

function getTile(ch, v, f, st) {
  const th = TILE_THEME;
  const key = ch + v + '_' + f + '_' + (st ? 1 : 0) + th + (ch === 'U' && STICK_COLS ? STICK_COLS.join('') : '');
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
    case 'Z': { // LED 전광판 (파스텔 하늘 + 반짝이는 별)
      if (th === 'summer') {   // 여름 하늘, 구름, 바다 물결, 햇살
        Rc(0, 0, 16, 10, '#7ccff4'); Rc(0, 6, 16, 4, '#9ddcf8'); Rc(0, 10, 16, 6, '#2f9ad6');
        for (let x = 0; x < 16; x += 4) P((x + f * 2 + v) % 16, 11 + (x % 8 ? 1 : 0), '#ffffff');
        Rc((v * 6 + 2) % 12, 2 + v, 5, 2, '#ffffff'); Rc((v * 6 + 3) % 12, 1 + v, 3, 1, '#ffffff');
        if (v === 1) { Rc(11, 1, 4, 4, '#ffd23c'); P(12, 2, '#fff6c0'); if (f) { P(10, 3, '#ffd23c'); P(15, 3, '#ffd23c'); } }
        break;
      }
      if (th === 'award') {    // 검은 전광판, 흰 별빛과 금색 줄
        Rc(0, 0, 16, 16, '#08080a'); Rc(0, 12, 16, 1, '#e8d080'); Rc(0, 14, 16, 1, '#4a4a52');
        for (let k = 0; k < 4; k++) {
          const x = (k * 5 + v * 3 + f) % 15, y = (k * 7 + v * 5) % 10;
          if ((k + f + v) % 3) { P(x, y, k % 2 ? '#e8d080' : '#ffffff'); P(x + 1, y, '#88888f'); P(x, y + 1, '#88888f'); }
        }
        break;
      }
      Rc(0, 0, 16, 8, '#bfe3ff'); Rc(0, 8, 16, 8, '#ffd6ec');
      Rc(0, 6, 16, 4, '#e3dcff');
      const st = ['#ffffff', '#fff3a8', '#ffd0ea'];
      for (let k = 0; k < 4; k++) {
        const x = (k * 5 + v * 3 + f) % 15, y = (k * 7 + v * 5) % 14;
        if ((k + f + v) % 3) { P(x, y, st[k % 3]); P(x + 1, y, st[k % 3]); P(x, y + 1, '#ffffff'); }
      }
      break;
    }
    case '_': // 무대 바닥 (진주빛 광택 + 조명 반사)
      if (th === 'summer') {   // 물빛 바닥
        Rc(0, 0, 16, 16, '#dff4fb'); Rc(0, 0, 16, 1, '#ffffff'); Rc(0, 8, 16, 1, '#c8eaf6');
        Rc(2 + v * 4, 3, 4, 1, '#ffffff'); Rc(9 - v, 11, 4, 1, '#fff6c0');
        if ((f + v) % 3 === 0) P(5 + v * 3, 6, '#ffffff');
        break;
      }
      if (th === 'award') {    // 검은 거울 바닥
        Rc(0, 0, 16, 16, '#141418'); Rc(0, 0, 16, 1, '#2a2a32'); Rc(0, 8, 16, 1, '#1c1c22');
        Rc(2 + v * 4, 3, 5, 1, '#3c3c46'); Rc(9 - v, 11, 4, 1, '#34343e');
        if ((f + v) % 3 === 0) P(5 + v * 3, 6, '#ffffff');
        break;
      }
      Rc(0, 0, 16, 16, '#f3ecfb');
      Rc(0, 0, 16, 1, '#ffffff'); Rc(0, 8, 16, 1, '#e6dcf4');
      Rc(2 + v * 4, 3, 4, 1, '#ffffff'); Rc(9 - v, 11, 4, 1, '#ffe6f3');
      if ((f + v) % 3 === 0) P(5 + v * 3, 6, '#fff6c8');
      break;
    case 'J': // 무대 앞 조명줄
      if (th === 'summer' || th === 'award') {
        const aw = th === 'award';
        Rc(0, 0, 16, 16, aw ? '#26262c' : '#bfe8f8'); Rc(0, 0, 16, 3, aw ? '#3a3a44' : '#ffffff');
        for (let x = 2; x < 16; x += 6) { Rc(x, 4, 3, 3, (x + f) % 4 ? (aw ? '#ffffff' : '#ffd23c') : (aw ? '#e8d080' : '#ff8a3c')); Rc(x, 7, 3, 1, aw ? '#101014' : '#7cc0e0'); }
        Rc(0, 12, 16, 4, aw ? '#060608' : '#1e5a8a');
        break;
      }
      Rc(0, 0, 16, 16, '#d9c8ef');
      Rc(0, 0, 16, 3, '#f7f0ff');
      for (let x = 2; x < 16; x += 6) { Rc(x, 4, 3, 3, (x + f) % 4 ? '#fff0a0' : '#ff8ac8'); Rc(x, 7, 3, 1, '#b8a0d0'); }
      Rc(0, 12, 16, 4, '#4a3a78');
      break;
    case 'U': { // 관객석 (응원봉 은하수)
      const bg = th === 'summer' ? ['#1e5a8a', '#5aa8d8', '#174a74', '#123e62'] : th === 'award' ? ['#0c0c10', '#3a3a44', '#18181e', '#121216'] : ['#3a3170', '#8a7ad0', '#2a2358', '#241e4c'];
      Rc(0, 0, 16, 16, bg[0]);
      P((v * 5 + 3) % 16, 2, bg[1]);
      let cols = th === 'summer' ? ['#ffd23c', '#7ee0ff', '#ff8a3c', '#7ed957'] : th === 'award' ? ['#ffffff', '#e8d080', '#ffffff', '#c8c8d0'] : ['#ff8ac8', '#8ad8ff', '#ffe88a', '#c8a8ff'];
      if (STICK_COLS) cols = [0, 1, 2, 3].map((k) => STICK_COLS[k % STICK_COLS.length]);
      for (let k = 0; k < 3; k++) {
        const hx = 2 + k * 5, hy = 9 + ((k + v) % 2);
        Rc(hx, hy, 3, 3, bg[2]); Rc(hx, hy + 3, 3, 4, bg[3]);
        const up = (k + f + v) % 2;
        Rc(hx + 1, hy - 4 - up, 1, 3, cols[(k + v) % 4]); P(hx + 1, hy - 5 - up, '#ffffff');
      }
      break;
    }
    default:
      // 다른 이야기에서 더한 타일 (school.js 등)
      if (EXTRA_TILES[ch]) EXTRA_TILES[ch]({ g, P, Rc, rnd, v, f, speck, wall, floor, voidT, th, T: thOf(th) });
      else voidT();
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
// 머리 모양은 찜질방 도트(js/jj-sprite.js)와 같은 세 가지 조합: 앞머리 / 길이 / 묶음
//  style 문자열은 '앞머리/길이/묶음' (예: 'part55/bob/tailDown')
const HAIR_BANGS = [['trident', '삼지창'], ['part55', '5:5 가르마'], ['part28', '2:8 가르마'], ['twoblock', '투블럭'], ['slick', '깐머리']];
const HAIR_LENS = [['short', '숏컷'], ['bob', '단발'], ['long', '장발']];
const HAIR_TIES = [['', '안 묶음'], ['tailUp', '양갈래 위'], ['tailDown', '양갈래 아래'], ['tailMini', '짧은 양갈래'], ['side', '옆으로 묶음'], ['sideMini', '짧게 옆으로'], ['braid', '땋은머리'], ['ponyHi', '높은 포니테일'], ['ponyLo', '낮은 포니테일']];
const SKIN_COLORS = [['밝음', '#ffe3c8'], ['분홍', '#ffd8cc'], ['보통', '#f6d0a8'], ['황색', '#eec08e'], ['구릿빛', '#d49a6a'], ['갈색', '#a8704a']];
// 예전 헤어 이름 → 새 조합 (저장된 캐릭터와 NPC 호환)
const OLD_HAIR = { short3: 'trident/short/', short55: 'part55/short/', back: 'slick/short/', long: 'part55/long/', twin: 'trident/bob/tailDown', braid: 'part55/bob/braid' };
function normHair(style) {
  const s = OLD_HAIR[style] || style || 'trident/short/';
  const [b, l, t] = s.split('/');
  const ok = (list, v, d) => (list.some((x) => x[0] === v) ? v : d);
  return ok(HAIR_BANGS, b, 'trident') + '/' + ok(HAIR_LENS, l, 'short') + '/' + ok(HAIR_TIES, t || '', '');
}
function hairParts(style) {
  const [b, l, t] = normHair(style).split('/');
  return { hairStyle: b, hairLen: l, hairTie: t };
}
// 머리·눈 색 프리셋: 도트 키트의 추천 색(JJ.SPRITE_COLORS = { 색: 이름 })을 그대로 쓴다
const _kitColors = (kind, fb) => {
  const m = window.JJ && JJ.SPRITE_COLORS && JJ.SPRITE_COLORS[kind];
  return m ? Object.keys(m).map((hex) => [m[hex], hex]) : fb;
};
const HAIR_COLORS = _kitColors('hair', [['흑발', '#1a1a22'], ['갈색', '#5a3420'], ['금발', '#e0b850'], ['은발', '#c8c8d8'], ['적발', '#b03a2a'], ['청발', '#3a5ab0'], ['분홍', '#e888b0'], ['녹색', '#3a8a5a']]);
const GLASS_COLORS = _kitColors('glass', [['검정', '#2b2321'], ['갈색', '#6a4a3a'], ['금', '#d4a44a'], ['은', '#c9ccd2']]);
// 안경 · 브릿지 (도트 키트 옵션)
const GLASSES = [['', '없음'], ['round', '동그란'], ['square', '네모'], ['sun', '선글라스']];
const BRIDGE_COLORS = [['흰색', '#ffffff'], ['노랑', '#ffd23f'], ['분홍', '#ff7aa2'], ['파랑', '#5fb8ff'], ['보라', '#b48cff']];
const EYE_COLORS = _kitColors('eye', [['흑색', '#2a1a14'], ['갈색', '#8a5a28'], ['청색', '#3a7ae0'], ['녹색', '#3aa060'], ['적색', '#d03030'], ['보라', '#8a4ad0'], ['금색', '#e0b030'], ['회색', '#8a8a9a']]);
const CLOTH_COLORS = [['빨강', '#d04848'], ['파랑', '#4878d0'], ['검정', '#2a2a32'], ['흰색', '#e0e0e8'], ['초록', '#3a8a5a'], ['보라', '#7a4aa0'], ['노랑', '#d8b040'], ['분홍', '#e080a8']];

function shade(hex, f) {
  const n = parseInt(hex.slice(1, 7), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, k = Math.abs(f);
  r = Math.round(r + (t - r) * k); g = Math.round(g + (t - g) * k); b = Math.round(b + (t - b) * k);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// =============================================================
//  2등신 캐릭터 — 머리·얼굴은 찜질방 도트(jj-sprite.js, 수건 없음), 몸은 이 게임의 의상
//  캔버스 30x24, 가운데 x=15, 발끝 = 마지막 줄. 월드에는 (타일x - HUM_OX, 타일y - HUM_OY)에 그린다
// =============================================================
const HUM_W = 30, HUM_H = 24, HUM_OX = 7, HUM_OY = 8;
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
// 여름 무대복 sm: 반팔 티(옷 색, 흰 줄) · 흰 반바지
CHIBI_WEAR.sm = {
  down: ['.....anccna.....', '....annsnnna....', '...agnnsnnnga...', '....annnnnna....', '....assssssa....', '.....asaasa.....', '.....agaaga.....', '.....aoaaoa.....'],
  up:   ['.....annnna.....', '....annnnnna....', '...agnnnnnnga...', '....annnnnna....', '....assssssa....', '.....asaasa.....', '.....agaaga.....', '.....aoaaoa.....'],
  side: ['......anca......', '.....alnnla.....', '.....alnnga.....', '.....annnna.....', '.....assssa.....', '......assa......', '......agga......', '......aooa......'],
};
// 교복 uf: 흰 셔츠 · 회색 바지(남녀 공통) · 넥타이(옷 색 = 넥타이 색)
//  s 셔츠  z 셔츠 그늘  n 넥타이  l 넥타이 그늘  x 바지  q 바지 그늘  g 손  o 신발
CHIBI_WEAR.uf = {
  down: ['.....asnnsa.....', '....assnnssa....', '...aszsnnszsa...', '...agzsllszga...', '....axxxxxxa....', '....axxqqxxa....', '....axxaaxxa....', '.....aoaaoa.....'],
  up:   ['.....assssa.....', '....assssssa....', '...aszsssszsa...', '...agzsssszga...', '....axxxxxxa....', '....axxqqxxa....', '....axxaaxxa....', '.....aoaaoa.....'],
  side: ['......asna......', '.....asnlza.....', '.....asslga.....', '.....asszga.....', '.....axxxqa.....', '.....axxxqa.....', '.....axaxqa.....', '......aooa......'],
};
// 여자 교복 us: 흰 셔츠 · 회색 치마(주름선 없이) · 넥타이
CHIBI_WEAR.us = {
  down: [CHIBI_WEAR.uf.down[0], CHIBI_WEAR.uf.down[1], CHIBI_WEAR.uf.down[2], CHIBI_WEAR.uf.down[3], '....axxxxxxa....', '...aqxxxxxxqa...', '.....agaaga.....', '.....aoaaoa.....'],
  up:   [CHIBI_WEAR.uf.up[0], CHIBI_WEAR.uf.up[1], CHIBI_WEAR.uf.up[2], CHIBI_WEAR.uf.up[3], '....axxxxxxa....', '...aqxxxxxxqa...', '.....agaaga.....', '.....aoaaoa.....'],
  side: [CHIBI_WEAR.uf.side[0], CHIBI_WEAR.uf.side[1], CHIBI_WEAR.uf.side[2], CHIBI_WEAR.uf.side[3], '.....axxxxa.....', '....axxxxxqa....', '......agga......', '......aooa......'],
};
// 찜질방 도트에서 머리로 칠하는 글자 (r 머리끈은 머리 그늘색으로 덮는다)
const JJ_HAIR = { H: 1, s: 1, h: 1, R: 1, G: 1, u: 1, r: 1 };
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
    c: pal.tr || (lum < 70 ? '#d8b860' : shade(c, -0.5)), b: pal.tr || (lum < 70 ? '#d8b860' : shade(c, 0.55)),
    o: '#3a2c2a',
    s: '#f6f6fa', z: '#c9cdd8', x: '#8c8e98', q: '#6a6c76',
  };
  if (pal.faceless) { P.E = P.y = P.w = P.j = P.i = pal.s; }
  return P;
}
const GLASS_LIFT = 4;   // 이마로 올리는 줄 수
function glassesOnHead(withG, noG) {
  const out = noG.map((r) => r.slice());
  for (let y = 0; y < Math.min(16, withG.length); y++) for (let x = 0; x < withG[y].length; x++) {
    if (withG[y][x] === noG[y][x] || !withG[y][x]) continue;
    const ty = y - GLASS_LIFT;
    if (ty >= 0) out[ty][x] = withG[y][x];
  }
  return out;
}
function getHumanSprite(palKey, dir, style) {
  const P = PALS[palKey];
  const hs = normHair(style);
  const key = 'H|' + palKey + '|' + dir + '|' + hs + '|' + (P.wear || 'cp') + '|' + P.h + P.s + P.e + P.c + '|' + (P.gl || '') + (P.gc || '') + (P.br || '') + (P.gp || '') + (P.tr || '');
  if (_sprCache[key]) return _sprCache[key];
  const d = dir === 'left' || dir === 'right' ? 'side' : dir;
  const view = d === 'down' ? 'f' : d === 'up' ? 'b' : 's';
  const ch = JJ.makeCharacter(Object.assign({ hair: P.h, skin: P.s, eyeL: P.e, towel: false, gender: 'n',
    glasses: P.gl || '', glassColor: P.gc || undefined, hairBridge: P.br || '' }, hairParts(hs)));
  // 기본 표정: 키트의 'o' = 눈 뜬 얼굴
  let jg = JJ._grid(ch, { view, face: 'o' });
  // 안경을 이마 위에: 안경 없는 격자에, 안경 칸만 위로 올려 얹는다
  if (P.gl && P.gp === 'head') jg = glassesOnHead(jg, JJ._grid(Object.assign({}, ch, { glasses: '' }), { view, face: 'o' }));
  const JW = jg[0].length, JH = jg.length;
  // 찜질방 도트의 몸 가운데: 앞 16, 뒤 14.5, 옆 13 (옆은 왼쪽을 보므로 뒤집어 오른쪽을 보게)
  let cx = view === 'f' ? 16 : view === 'b' ? 14.5 : 13;
  if (view === 's') { jg = jg.map((r) => r.slice().reverse()); cx = JW - cx; }
  const jp = JJ._palette(ch);
  jp.r = jp.s;
  if (P.k && P.k !== '#0a0a0e' && P.k !== '#000000') jp.O = P.k;
  if (P.faceless) for (const k of ['E', 'e', 'w', 'L', 'l', 'Y', 'Z', 'E2', 'w2', 'L2', 'l2', 'B', 'M', 'm', 'k']) jp[k] = P.s;
  const isHair = (x, y) => y >= 0 && y < JH && x >= 0 && x < JW && JJ_HAIR[jg[y][x]];
  // 아래쪽(16줄~)은 머리카락만 남기고 몸은 지운다
  const low = [];
  for (let y = 16; y < JH; y++) for (let x = 0; x < JW; x++) {
    const k = jg[y][x];
    if (!k) continue;
    if (JJ_HAIR[k] || (k === 'O' && (isHair(x - 1, y) || isHair(x + 1, y) || isHair(x, y - 1) || isHair(x, y + 1)))) low.push([x, y, k]);
  }
  const c = makeCanvas(HUM_W, HUM_H), g = c.getContext('2d');
  const sx = Math.floor(15 - cx);
  const dot = (x, y, col) => { if (!col || x < 0 || x >= HUM_W) return; g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const drawLow = () => low.forEach(([x, y, k]) => dot(x + sx, y, jp[k]));
  const drawWear = () => {
    const wp = chibiPalette(P);
    let rows = (CHIBI_WEAR[P.wear] || CHIBI_WEAR.cp)[d];
    let wx = 7;
    if (view === 'b') { rows = rows.map((r) => r.slice(0, 8) + r[7] + r.slice(8)); wx = 6; }   // 뒷모습은 가운데가 한 칸이라 폭을 맞춘다
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') dot(x + wx, 16 + y, wp[r[x]]); });
  };
  if (view === 'b') { drawWear(); drawLow(); } else { drawLow(); drawWear(); }
  for (let y = 0; y < 16; y++) for (let x = 0; x < JW; x++) { const k = jg[y][x]; if (k) dot(x + sx, y, jp[k] || '#ff00ff'); }
  if (dir === 'left') {
    const f = makeCanvas(HUM_W, HUM_H), fg = f.getContext('2d');
    fg.translate(HUM_W, 0); fg.scale(-1, 1); fg.drawImage(c, 0, 0);
    return (_sprCache[key] = f);
  }
  return (_sprCache[key] = c);
}
function clearSpriteCache(palPrefix) {
  for (const k of Object.keys(_sprCache)) if (k.includes('|' + palPrefix + '|') || k.includes('|' + palPrefix + 'x|')) delete _sprCache[k];
}

