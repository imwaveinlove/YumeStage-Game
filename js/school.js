'use strict';
// =============================================================
//  도시괴담 · 에피소드 1 — 학교괴담 「열세 번째 자리」
//  점심시간에 들은 「7대 불가사의」를 확인하러 야자 뒤 학교에 남은 두 사람.
//  자정에 멈춘 학교에서, 2등에게 지워진 1등 「13번」의 이름을 찾아 준다.
//  흐름: 서장(낮 · 7대 불가사의 → 밤 교실 탈출) → 제1장(2층 · 팔척귀신 · 음악실)
//        → 열세 번째 계단 → 제2장(3층 · 거울 · 거울 속 운동장의 동상 · 교무실 · 방송실) → 제3장(종례, 결말)
// =============================================================

// ---------- 등장인물 ----------
Object.assign(PALS, {
  ghost13: { k: '#0a0a0e', h: '#141418', s: '#dfe6ea', e: '#141418', c: '#3a4a6a', p: '#2a2a3a', wear: 'us', faceless: true },
  soyul:   { k: '#0a0a0e', h: '#1c1a20', s: '#f2e6dc', e: '#3a2a24', c: '#3a4a6a', p: '#2a2a3a', wear: 'us' },
  minji:   { k: '#0a0a0e', h: '#5a3424', s: '#f6e0d0', e: '#2a1a14', c: '#3a4a6a', p: '#2a2a3a', wear: 'us' },
  taeo:    { k: '#0a0a0e', h: '#1a1a22', s: '#e8c8a8', e: '#1a1410', c: '#3a4a6a', p: '#2a2a3a', wear: 'uf' },
  sua:     { k: '#0a0a0e', h: '#2a2028', s: '#f8e8dc', e: '#2a1a20', c: '#3a4a6a', p: '#2a2a3a', wear: 'us', gl: 'round', gc: '#3a3a44' },
});
Object.assign(NPC_COL, {
  '교내 방송': '#9ad0ff', '13번': '#c8d8e8', '한소율': '#e8f0ff', '팔척귀신': '#8a84a8',
  '민지': '#ff9ab8', '태오': '#7ac8ff', '수아': '#b8e08a',
});
// 캐릭터 만들기의 「주변 인물」 탭에서 바꿀 수 있는 친구들
NPC_EDIT.school = [
  { name: '민지', pal: 'minji', style: 'long' },
  { name: '태오', pal: 'taeo', style: 'short55' },
  { name: '수아', pal: 'sua', style: 'back' },
];
Object.assign(NPC_ID_OF, { '13번': 'ghost13', '한소율': 'soyul', '민지': 'minji', '태오': 'taeo', '수아': 'sua' });
Object.assign(ITEM_INFO, {
  tag: ['반쪽 명찰', '「한」 한 글자만 남은 낡은 명찰. 뒷면에 「3-7」이라고 긁혀 있다.'],
  mkey: ['교무실 열쇠', '피아노 의자 속에 있던 열쇠. 「교무실」 꼬리표가 달려 있다.'],
  gkey: ['정문 열쇠', '거울 속 운동장, 이순신 동상의 받침돌에서 떨어진 열쇠. 「현관 정문」.'],
  omr: ['진짜 답안지', '3학년 7반 13번 한소율. 수리영역 만점. 20년 동안 금고에 갇혀 있었다.'],
});
const schoolClues = () => (S ? [S.items.tag, S.flags.scNote, S.items.omr].filter(Boolean).length : 0);
// 자료 수첩: 조사하면서 찾은 기록을 번호대로 적어 둔다 (진상 퍼즐 조각)
const SC_DOCS = {
  roll: '출석부의 빈 13번 칸', tag: '「한」 반쪽 명찰', note: '피아노 의자 속 쪽지', poster: '우수자 게시판의 「커닝」 낙서',
  graffiti: '화장실 셋째 칸의 낙서', banner: '거울 속 운동장의 거꾸로 된 현수막', album: '졸업 앨범의 빈칸과 「미안해」',
  memo: '금고 속 부정행위 처리 기록', tape: '방송실의 출석 테이프',
};
const scDocCount = () => (S && S.flags.scDocs ? S.flags.scDocs.length : 0);
async function scDoc(k) {
  const F = S.flags;
  F.scDocs = F.scDocs || [];
  if (F.scDocs.includes(k)) return;
  F.scDocs.push(k);
  await narr(`【자료 ${F.scDocs.length}/${Object.keys(SC_DOCS).length}】 ${SC_DOCS[k]} — 수첩에 적어 두었다.`);
}

// ---------- 팔척귀신 ----------
// 사람보다 세 칸쯤 큰, 얼굴 없는 새카만 그림자. 목이 길고 팔이 무릎 아래까지 내려온다.
// (x, y)는 발이 닿는 칸의 왼쪽 위
function drawTall(g, x, y, f) {
  const cx = x + 8, by = y + 15, t = f / 30;
  const R = [];
  const sway = (yy) => Math.round(Math.sin(t * 1.3) * 1.6 * Math.max(0, (by - 8 - yy) / 58));
  R.push([cx - 3, by - 8, 2, 8], [cx + 1, by - 8, 2, 8]);                 // 다리
  for (let yy = by - 46; yy < by - 6; yy++) {                              // 긴 몸
    const w = Math.round(7 + ((yy - (by - 46)) / 40) * 5);
    R.push([cx - Math.floor(w / 2) + sway(yy), yy, w, 1]);
  }
  const sh = sway(by - 47);
  R.push([cx - 6 + sh, by - 48, 12, 3]);                                   // 어깨
  R.push([cx - 1 + sway(by - 52), by - 54, 2, 7]);                         // 긴 목
  const hx = cx - 3 + sway(by - 60) + Math.round(Math.sin(t * 0.7) * 1);  // 고개가 조금씩 꺾인다
  [[1, 4], [0, 6], [0, 6], [0, 6], [0, 6], [0, 6], [0, 6], [0, 6], [1, 4], [2, 2]].forEach(([o, w], k) => R.push([hx + o, by - 64 + k, w, 1]));
  for (const s of [-1, 1]) {                                               // 무릎 아래까지 내려온 팔
    const ax = s < 0 ? cx - 7 + sh : cx + 5 + sh;
    R.push([ax, by - 47, 2, 30]);
    R.push([ax + (s < 0 ? -1 : 1), by - 18, 2, 3]);
    for (let k = 0; k < 3; k++) R.push([ax - 1 + k + (s < 0 ? -1 : 1), by - 15, 1, 5 - (k === 1 ? 0 : 1)]);
  }
  g.save();
  g.globalAlpha = 0.35; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(cx, by, 8, 2.5, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 0.9; g.fillStyle = '#4a4466';
  for (const [rx, ry, w, h] of R) g.fillRect(rx - 1, ry - 1, w + 2, h + 2);
  g.globalAlpha = 1; g.fillStyle = '#050408';
  for (const [rx, ry, w, h] of R) g.fillRect(rx, ry, w, h);
  g.restore();
}
// 거울 속 운동장의 이순신 동상 (받침돌 칸의 왼쪽 위 기준). 경례를 받으면 칼끝을 내린다
function drawStatue(g, x, y, f) {
  const B = '#4e6e5a', D = '#36503f', Hi = '#6e9078';
  const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
  r(x - 4, y, 24, 3, '#b0b0b8'); r(x - 3, y + 3, 22, 12, '#8a8a92'); r(x - 3, y + 14, 22, 1, '#5a5a62');
  r(x + 3, y + 6, 10, 5, '#5a5a62'); r(x + 4, y + 7, 8, 1, '#8a8a92'); r(x + 4, y + 9, 6, 1, '#8a8a92');
  r(x + 2, y - 14, 12, 14, B); r(x + 2, y - 14, 2, 14, D); r(x + 12, y - 14, 2, 14, Hi);   // 두루마기 자락
  r(x + 3, y - 26, 10, 12, B); r(x + 4, y - 24, 8, 1, D); r(x + 4, y - 21, 8, 1, D); r(x + 4, y - 18, 8, 1, D);   // 갑옷
  r(x + 1, y - 27, 14, 3, Hi);
  r(x + 5, y - 33, 6, 7, '#5a7a66'); r(x + 5, y - 28, 6, 2, D);   // 얼굴과 수염
  r(x + 4, y - 36, 8, 3, D); r(x + 3, y - 34, 10, 1, D); r(x + 7, y - 39, 2, 3, D);   // 투구
  if (S && S.flags.scSalute) {
    for (let k = 0; k < 9; k++) r(x + 11 + k, y - 16 + k * 1.5, 2, 2, '#a8c0b0');   // 칼끝이 정문 쪽으로 내려왔다
    r(x + 10, y - 18, 3, 3, D);
  } else {
    r(x + 7, y - 24, 2, 22, '#a8c0b0'); r(x + 7, y - 24, 1, 22, '#c8dccf');
    r(x + 5, y - 27, 6, 2, '#c8a85a'); r(x + 6, y - 26, 4, 3, B);
    const blink = Math.floor(f / 50) % 6 !== 0;
    if (blink) { r(x + 6, y - 31, 1, 1, '#ffe9a6'); r(x + 9, y - 31, 1, 1, '#ffe9a6'); }
  }
}
// 노벨 장면에서 팔척귀신을 세워 둔다 (null이면 숨김)
function tallAt(mapId, x, y) {
  S.flags.scTall = mapId ? mapId : null;
  if (!mapId) return;
  const n = MAPS[mapId].npcs.find((q) => q.id === 'tall');
  n.x = x; n.y = y;
}
const tallNpc = (mapId) => ({ id: 'tall', x: 18, y: 5, draw: drawTall, show: () => S && S.flags.scTall === mapId && G.scene === 'novel' });

// ---------- 타일 ----------
WALK.add('k'); WALK.add('n'); WALK.add('t'); WALK.add('e');
Object.assign(EXTRA_TILES, {
  k: ({ Rc, speck, v }) => {   // 교실 마루
    Rc(0, 0, 16, 16, '#5e4632');
    for (let y = 0; y < 16; y += 4) Rc(0, y, 16, 1, '#4a3626');
    Rc((v * 5) % 16, 1, 1, 3, '#4a3626'); Rc((v * 5 + 8) % 16, 9, 1, 3, '#4a3626');
    speck(5, ['#68503a', '#54402e']);
  },
  n: ({ Rc, speck }) => {   // 복도 (리놀륨)
    Rc(0, 0, 16, 16, '#3e4a46');
    Rc(0, 0, 16, 1, '#34403c'); Rc(0, 0, 1, 16, '#34403c'); Rc(8, 0, 1, 16, '#34403c'); Rc(0, 8, 16, 1, '#34403c');
    speck(8, ['#46524e', '#36423e']);
  },
  t: ({ Rc }) => {   // 화장실 타일
    Rc(0, 0, 16, 16, '#7a8486');
    for (let i = 0; i < 16; i += 4) { Rc(i, 0, 1, 16, '#5e686a'); Rc(0, i, 16, 1, '#5e686a'); }
  },
  e: ({ Rc }) => {   // 계단
    Rc(0, 0, 16, 16, '#3a3a40');
    for (let y = 0; y < 16; y += 4) { Rc(0, y, 16, 3, '#5a5a62'); Rc(0, y + 3, 16, 1, '#26262c'); }
  },
  v: ({ Rc }) => {   // 4층 계단 — 출입 금지 테이프
    Rc(0, 0, 16, 16, '#2a2a30');
    for (let y = 0; y < 16; y += 4) { Rc(0, y, 16, 3, '#44444c'); Rc(0, y + 3, 16, 1, '#1a1a1e'); }
    for (let x = 0; x < 16; x += 4) { Rc(x, 6, 2, 3, '#e8c030'); Rc(x + 2, 6, 2, 3, '#1a1a1a'); }
    Rc(6, 12, 3, 3, '#f0f0e8'); Rc(7, 11, 1, 1, '#f0e080');   // 국화
  },
  h: ({ Rc, wall, v }) => {   // 칠판
    wall();
    Rc(0, 2, 16, 11, '#1f3a2c'); Rc(0, 2, 16, 1, '#6a5030'); Rc(0, 13, 16, 2, '#6a5030');
    Rc(2 + v * 3, 5, 5, 1, '#c8d0c0'); Rc(3, 8, 7 - v, 1, '#a8b0a0'); Rc(9, 10, 3, 1, '#c8d0c0');
  },
  d: ({ Rc }) => {   // 책상과 의자
    Rc(0, 0, 16, 16, '#5e4632');
    Rc(1, 2, 14, 7, '#9a7448'); Rc(1, 2, 14, 1, '#b48a58'); Rc(1, 8, 14, 1, '#6a4e30');
    Rc(2, 9, 1, 3, '#3a3a40'); Rc(13, 9, 1, 3, '#3a3a40');
    Rc(4, 12, 8, 2, '#6a5a48'); Rc(4, 14, 1, 2, '#3a3a40'); Rc(11, 14, 1, 2, '#3a3a40');
    Rc(4, 4, 5, 3, '#e8e4d8'); Rc(5, 5, 3, 1, '#8a8a90');   // 시험지
  },
  j: ({ Rc }) => {   // 교탁
    Rc(0, 0, 16, 16, '#5e4632');
    Rc(1, 3, 14, 12, '#7a5636'); Rc(1, 3, 14, 2, '#9a7448'); Rc(3, 7, 10, 6, '#6a4a2e');
    Rc(4, 1, 6, 3, '#3a5a8a');   // 출석부
  },
  l: ({ Rc }) => {   // 사물함
    Rc(0, 0, 16, 16, '#4a5260');
    Rc(0, 0, 1, 16, '#2e343e'); Rc(8, 0, 1, 16, '#2e343e'); Rc(0, 15, 16, 1, '#2e343e');
    for (let y = 3; y < 8; y += 2) { Rc(2, y, 4, 1, '#353c48'); Rc(10, y, 4, 1, '#353c48'); }
    Rc(6, 10, 1, 2, '#9aa0a8'); Rc(14, 10, 1, 2, '#9aa0a8');
  },
  g: ({ Rc, wall, v }) => {   // 밤 창문
    wall();
    Rc(1, 2, 14, 12, '#141c30'); Rc(1, 2, 14, 1, '#7a7e88'); Rc(1, 13, 14, 1, '#7a7e88');
    Rc(7, 2, 1, 12, '#7a7e88'); Rc(1, 7, 14, 1, '#7a7e88');
    if (v === 1) { Rc(10, 3, 3, 3, '#d8dce8'); Rc(11, 4, 1, 1, '#a8acb8'); }
    else Rc(3 + v, 9, 1, 3, '#2a3450');
  },
  y: ({ Rc, P, wall }) => {   // 벽시계 — 11시 59분에 멈춤
    wall();
    Rc(4, 3, 8, 8, '#e8e4dc'); Rc(3, 4, 10, 6, '#e8e4dc'); Rc(5, 2, 6, 10, '#e8e4dc');
    Rc(7, 3, 1, 4, '#1a1a1a'); P(7, 7, '#1a1a1a'); P(6, 3, '#c82020');
  },
  f: ({ Rc, wall }) => {   // 게시판
    wall();
    Rc(1, 2, 14, 11, '#8a6a3a'); Rc(1, 2, 14, 1, '#6a4a28');
    Rc(2, 4, 5, 6, '#e8e4d8'); Rc(8, 3, 6, 4, '#f0d8d8'); Rc(9, 8, 4, 4, '#d8e8f0');
    Rc(3, 5, 3, 1, '#8a8a90'); Rc(3, 7, 3, 1, '#8a8a90');
  },
  a: ({ Rc, wall }) => {   // 음악가 초상화
    wall();
    Rc(3, 2, 10, 11, '#8a6a30'); Rc(4, 3, 8, 9, '#2a241e');
    Rc(6, 5, 4, 4, '#c8a888'); Rc(5, 4, 6, 2, '#e8e4dc'); Rc(7, 6, 1, 1, '#1a1a1a'); Rc(9, 6, 1, 1, '#1a1a1a');
  },
  p: ({ Rc, v }) => {   // 피아노
    Rc(0, 0, 16, 16, '#5e4632');
    Rc(0, 1, 16, 14, '#121216'); Rc(0, 1, 16, 2, '#2a2a32');
    Rc(0, 9, 16, 4, '#ecebe4');
    for (let x = 1 + v; x < 16; x += 3) Rc(x, 9, 1, 2, '#121216');
  },
  u: ({ Rc, wall }) => {   // 화장실 칸 문
    wall();
    Rc(2, 0, 12, 16, '#5a7a6a'); Rc(2, 0, 12, 1, '#7a9a8a'); Rc(11, 8, 2, 2, '#c8c8c0');
  },
  m: ({ Rc, wall, v }) => {   // 거울
    wall();
    Rc(1, 2, 14, 11, '#8a98a0'); Rc(1, 2, 14, 1, '#c8d0d8');
    Rc(3 + v, 4, 1, 6, '#b8c4cc'); Rc(6 + v, 3, 1, 3, '#b8c4cc');
    Rc(0, 13, 16, 3, '#d8dcdc');   // 세면대
  },
  x: ({ Rc }) => {   // 교무실 책상
    Rc(0, 0, 16, 16, '#3e4a46');
    Rc(0, 2, 16, 10, '#6a6e78'); Rc(0, 2, 16, 1, '#868a94'); Rc(0, 11, 16, 1, '#4a4e58');
    Rc(2, 4, 5, 4, '#e8e4d8'); Rc(9, 3, 5, 3, '#2a2e38'); Rc(10, 4, 3, 1, '#3a6a8a');
  },
  q: ({ Rc }) => {   // 금고
    Rc(0, 0, 16, 16, '#3e4a46');
    Rc(1, 1, 14, 14, '#2e323c'); Rc(1, 1, 14, 1, '#4a4e5a');
    Rc(5, 5, 6, 6, '#8a8e98'); Rc(7, 7, 2, 2, '#1a1a1e'); Rc(12, 6, 1, 4, '#9a9ea8');
  },
  z: ({ Rc, f }) => {   // 방송 장비
    Rc(0, 0, 16, 16, '#3e4a46');
    Rc(1, 3, 14, 11, '#1a1a20'); Rc(1, 3, 14, 1, '#3a3a44');
    Rc(3, 6, 2, 2, f ? '#ff3a3a' : '#5a1a1a'); Rc(7, 6, 2, 2, '#3aff8a'); Rc(3, 10, 10, 1, '#5a5a66');
    Rc(11, 1, 1, 5, '#5a5a66'); Rc(10, 0, 3, 2, '#2a2a32');   // 마이크
  },
});
ANIM_TILES.add('z');
Object.assign(LIGHT_TILES, { g: ['rgba(150,180,255,', 18], z: ['rgba(255,60,60,', 14], y: ['rgba(255,250,230,', 10], m: ['rgba(200,220,255,', 14] });
// 거울 속 운동장 · 방송실 타일
WALK.add('o'); WALK.add('c'); WALK.add('%');
Object.assign(EXTRA_TILES, {
  o: ({ Rc, speck }) => {   // 운동장 흙
    Rc(0, 0, 16, 16, '#6a5e52');
    speck(10, ['#776a5c', '#5c5248', '#82766a']);
  },
  c: ({ Rc, speck }) => {   // 트랙 흰 선
    Rc(0, 0, 16, 16, '#6a5e52'); speck(8, ['#776a5c', '#5c5248']);
    Rc(0, 7, 16, 2, '#c8c4b8');
  },
  '%': ({ Rc, v }) => {   // 물웅덩이: 3층 화장실이 거꾸로 비친다
    Rc(0, 0, 16, 16, '#6a5e52');
    Rc(2, 4, 12, 9, '#22304a'); Rc(1, 6, 14, 5, '#22304a');
    Rc(4, 6, 8, 4, '#6a7a90'); Rc(5, 7, 2, 2, '#9aa8b8'); Rc(9, 7, 2, 2, '#9aa8b8');
    Rc(3 + v, 11, 4, 1, '#c8d8f0');
  },
  '&': ({ Rc }) => {   // 철망 울타리
    Rc(0, 0, 16, 16, '#6a5e52');
    Rc(0, 2, 16, 1, '#5a6066'); Rc(0, 13, 16, 1, '#5a6066');
    for (let x = 0; x < 16; x += 4) { Rc(x, 2, 1, 12, '#7a8088'); Rc(x + 2, 4, 1, 1, '#5a6066'); Rc(x + 1, 8, 1, 1, '#5a6066'); Rc(x + 3, 11, 1, 1, '#5a6066'); }
  },
  s: ({ Rc, v }) => {   // 거울 속 학교 건물 (창문 하나만 불이 켜져 있다)
    Rc(0, 0, 16, 16, '#8a8478'); Rc(0, 15, 16, 1, '#5a564e');
    Rc(2, 3, 5, 8, '#1a2236'); Rc(9, 3, 5, 8, v === 1 ? '#c8d8f0' : '#1a2236');
    Rc(2, 7, 5, 1, '#5a564e'); Rc(9, 7, 5, 1, '#5a564e');
  },
  '^': ({ Rc }) => {   // 닫힌 정문 (너머는 하얗게 비어 있다)
    Rc(0, 0, 16, 16, '#e8ecf0');
    for (let x = 1; x < 16; x += 3) Rc(x, 0, 1, 16, '#4a4e56');
    Rc(0, 3, 16, 1, '#4a4e56'); Rc(0, 12, 16, 1, '#4a4e56');
  },
  '[': ({ Rc }) => {   // 구령대
    Rc(0, 0, 16, 16, '#6a5e52');
    Rc(0, 4, 16, 12, '#a8a49a'); Rc(0, 4, 16, 2, '#c8c4b8'); Rc(0, 15, 16, 1, '#6a665e');
    Rc(2, 8, 12, 1, '#8a867c');
  },
  ']': ({ Rc }) => {   // 철봉
    Rc(0, 0, 16, 16, '#6a5e52');
    Rc(2, 3, 2, 13, '#8a9098'); Rc(12, 3, 2, 13, '#8a9098'); Rc(2, 3, 12, 1, '#b8c0c8');
  },
  '|': ({ Rc }) => {   // 가로등
    Rc(0, 0, 16, 16, '#6a5e52');
    Rc(7, 3, 2, 13, '#4a4e56'); Rc(5, 1, 6, 3, '#4a4e56'); Rc(6, 3, 4, 1, '#fff0c0');
  },
  '@': ({ Rc, wall }) => {   // 방송실 방음벽
    wall();
    Rc(0, 1, 16, 14, '#3a3440');
    for (let y = 2; y < 15; y += 3) for (let x = (y % 2); x < 16; x += 3) Rc(x, y, 1, 1, '#24202a');
  },
});
Object.assign(LIGHT_TILES, { '%': ['rgba(190,210,255,', 16], '|': ['rgba(255,240,190,', 40] });

// ---------- 맵 (20×15) ----------
function scMap(fill) {
  const g = Array.from({ length: 15 }, () => Array(20).fill(fill));
  return {
    rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = c; return this; },
    set(x, y, c) { g[y][x] = c; return this; },
    rows() { return g.map((r) => r.join('')); },
  };
}
const scDay = () => S && S.flags.scDay;
// 2학년 3반 교실
const _cls = scMap('#').rect(1, 1, 18, 11, 'k').rect(1, 12, 18, 1, 'l').rect(6, 0, 8, 1, 'h')
  .set(2, 0, 'y').set(16, 0, 'f').rect(0, 3, 1, 9, 'g').set(9, 2, 'j').set(10, 2, 'j').set(19, 2, 'P').set(19, 10, 'D');
for (const y of [4, 6, 8, 10]) for (const x of [3, 6, 9, 12, 15]) _cls.set(x, y, 'd');
MAPS.sc_class = {
  name: '2학년 3반 교실', indoor: true, rows: _cls.rows(),
  exits: [{ x: 19, y: 10, to: 'sc_hall2', arr: [[3, 4], [4, 4]] }],
  npcs: [   // 점심시간에만 있는 친구들
    { id: 'minji', x: 6, y: 5, spr: 'human', pal: 'minji', style: 'long', show: scDay },
    { id: 'taeo', x: 9, y: 5, spr: 'human', pal: 'taeo', style: 'short55', show: scDay },
    { id: 'sua', x: 11, y: 7, spr: 'human', pal: 'sua', style: 'back', show: scDay },
  ],
  coins: [], items: [],
};
// 2층 복도 (팔척귀신이 걷는다)
const _h2 = scMap(' ').rect(0, 3, 20, 1, '#').rect(0, 4, 20, 4, 'n').rect(0, 8, 20, 1, 'g')
  .set(0, 4, '#').set(0, 7, '#').set(19, 4, '#').set(19, 7, '#').set(0, 5, 'e').set(0, 6, 'e').set(19, 5, 'e').set(19, 6, 'e')
  .set(3, 3, 'D').set(12, 3, 'D').set(7, 3, 'f').set(15, 3, 'y');
MAPS.sc_hall2 = {
  name: '2층 복도', rows: _h2.rows(),
  exits: [
    { x: 3, y: 3, to: 'sc_class', arr: [[18, 10], [17, 10]] },
    { x: 12, y: 3, to: 'sc_music', arr: [[10, 13], [9, 13]] },
    { x: 0, y: 5, to: 'sc_hall3', arr: [[1, 5], [1, 6]] }, { x: 0, y: 6, to: 'sc_hall3', arr: [[1, 5], [1, 6]] },
    { x: 19, y: 5, to: 'sc_lobby', arr: [[9, 1], [10, 1]] }, { x: 19, y: 6, to: 'sc_lobby', arr: [[9, 1], [10, 1]] },
  ],
  npcs: [tallNpc('sc_hall2')], coins: [], items: [], mobs: 1, mobDraw: drawTall, mobName: '팔척귀신',
};
// 음악실
const _mu = scMap('#').rect(1, 1, 18, 13, 'k').rect(8, 0, 4, 1, 'h').set(3, 0, 'a').set(6, 0, 'a').set(13, 0, 'a').set(16, 0, 'a')
  .rect(0, 3, 1, 9, 'g').rect(8, 4, 3, 2, 'p').set(10, 14, 'D');
for (const [x, y] of [[4, 8], [7, 8], [12, 8], [15, 8], [4, 11], [15, 11]]) _mu.set(x, y, 'd');
MAPS.sc_music = {
  name: '음악실', indoor: true, rows: _mu.rows(),
  exits: [{ x: 10, y: 14, to: 'sc_hall2', arr: [[12, 4], [11, 4]] }],
  npcs: [], coins: [], items: [],
};
// 3층 복도
const _h3 = scMap(' ').rect(0, 3, 20, 1, '#').rect(0, 4, 20, 4, 'n').rect(0, 8, 20, 1, 'g')
  .set(0, 4, '#').set(0, 7, '#').set(19, 4, '#').set(19, 7, '#').set(0, 5, 'e').set(0, 6, 'e').set(19, 5, 'v').set(19, 6, 'v')
  .set(4, 3, 'D').set(11, 3, 'D').set(15, 3, 'D').set(8, 3, 'f');
MAPS.sc_hall3 = {
  name: '3층 복도', rows: _h3.rows(),
  exits: [
    { x: 0, y: 5, to: 'sc_hall2', arr: [[1, 5], [1, 6]] }, { x: 0, y: 6, to: 'sc_hall2', arr: [[1, 5], [1, 6]] },
    { x: 4, y: 3, to: 'sc_toilet', arr: [[4, 13], [5, 13]] },
    { x: 11, y: 3, to: 'sc_office', arr: [[10, 13], [9, 13]] },
    { x: 15, y: 3, to: 'sc_broad', arr: [[10, 13], [9, 13]] },
  ],
  npcs: [tallNpc('sc_hall3')], coins: [], items: [], mobs: 1, mobDraw: drawTall, mobName: '팔척귀신',
};
// 3층 여자화장실
const _to = scMap('#').rect(1, 1, 18, 13, 't').rect(2, 0, 6, 1, 'm').rect(11, 1, 8, 5, '#')
  .set(12, 5, 'u').set(14, 5, 'u').set(16, 5, 'u').set(4, 14, 'D');
MAPS.sc_toilet = {
  name: '3층 여자화장실', indoor: true, rows: _to.rows(),
  exits: [{ x: 4, y: 14, to: 'sc_hall3', arr: [[4, 4], [5, 4]] }],
  npcs: [
    { id: 'ghost13', x: 5, y: 2, spr: 'human', pal: 'ghost13', style: 'part55/long/', script: 'scGhost', show: () => S && S.flags.scMirror },
  ],
  coins: [], items: [],
};
// 교무실 (2등의 저주: 빨간 펜 그림자가 돌아다닌다)
const _of = scMap('#').rect(1, 1, 18, 13, 'n').rect(7, 0, 6, 1, 'h').set(17, 2, 'q').set(16, 0, 'f')
  .rect(5, 5, 4, 2, 'x').rect(11, 5, 4, 2, 'x').rect(5, 9, 4, 2, 'x').rect(11, 9, 4, 2, 'x').rect(18, 6, 1, 5, 'l').set(10, 14, 'D');
MAPS.sc_office = {
  name: '교무실', indoor: true, rows: _of.rows(),
  exits: [{ x: 10, y: 14, to: 'sc_hall3', arr: [[11, 4], [10, 4]] }],
  npcs: [], coins: [], items: [], mobs: 1, mobName: '빨간 펜 그림자',
};
// 방송실
const _br = scMap('#').rect(1, 1, 18, 13, 'n').rect(0, 0, 20, 1, '@').rect(0, 0, 1, 15, '@').rect(19, 0, 1, 15, '@')
  .rect(4, 3, 12, 1, 'z').rect(17, 5, 1, 5, 'l').rect(2, 9, 1, 3, 'l').set(10, 14, 'D');
MAPS.sc_broad = {
  name: '방송실', indoor: true, rows: _br.rows(),
  exits: [{ x: 10, y: 14, to: 'sc_hall3', arr: [[15, 4], [14, 4]] }],
  npcs: [], coins: [], items: [],
};
// 거울 속 운동장: 모든 것이 좌우로 뒤집혀 있다
const _yd = scMap('o').rect(0, 0, 20, 3, 's').rect(0, 3, 1, 12, '&').rect(19, 3, 1, 12, '&').rect(0, 14, 20, 1, '&')
  .rect(13, 4, 4, 1, '[').set(15, 9, ']').set(16, 9, ']').set(2, 4, '|').set(17, 12, '|').set(2, 12, '|')
  .rect(3, 7, 3, 1, 'c').rect(14, 11, 3, 1, 'c').set(4, 11, '%').set(9, 14, '^').set(10, 14, '^');
MAPS.sc_yard = {
  name: '거울 속 운동장', rows: _yd.rows(), dim: 0.42,
  exits: [{ x: 4, y: 11, to: 'sc_toilet', arr: [[3, 2], [4, 2]] }],
  npcs: [{ id: 'statue', x: 9, y: 6, draw: drawStatue }],
  coins: [], items: [],
};
// 1층 현관
const _lo = scMap('#').rect(1, 1, 18, 13, 'n').set(9, 0, 'e').set(10, 0, 'e')
  .rect(2, 3, 4, 1, 'l').rect(2, 6, 4, 1, 'l').rect(14, 3, 4, 1, 'l').rect(14, 6, 4, 1, 'l')
  .set(9, 14, 'P').set(10, 14, 'P').rect(19, 8, 1, 3, 'g');
MAPS.sc_lobby = {
  name: '1층 현관', indoor: true, rows: _lo.rows(),
  exits: [{ x: 9, y: 0, to: 'sc_hall2', arr: [[18, 5], [18, 6]] }, { x: 10, y: 0, to: 'sc_hall2', arr: [[18, 5], [18, 6]] }],
  npcs: [], coins: [], items: [],
};
Object.assign(SCENE_POS, {
  sc_class: [[7, 5, 'up'], [8, 5, 'up']], sc_hall2: [[8, 5, 'down'], [10, 5, 'down']], sc_music: [[9, 7, 'up'], [11, 7, 'up']],
  sc_hall3: [[8, 5, 'down'], [10, 5, 'down']], sc_toilet: [[5, 4, 'up'], [7, 4, 'up']], sc_office: [[9, 12, 'up'], [11, 12, 'up']],
  sc_lobby: [[9, 10, 'down'], [11, 10, 'down']], sc_broad: [[9, 6, 'up'], [11, 6, 'up']], sc_yard: [[9, 9, 'up'], [10, 9, 'up']],
});

// ---------- 교내 방송 ----------
const SC_RULES = [
  '하나. 시험 중에는 자리를 이탈하지 마십시오.',
  '둘. 복도에서 키 큰 그림자를 보면, 고개를 들지 말고 걸으십시오.',
  '셋. 계단은 소리 내어 세지 마십시오.',
  '넷. 누군가 이름을 물으면, 자기 이름을 말하지 마십시오.',
  '다섯. 종이 세 번 울리면, 교실로 돌아오십시오.',
];
// ---------- 이슬비 ----------
// S.flags.scRain: 'rain' = 내리는 중(빗소리), 'frozen' = 시간이 멈춰 빗방울이 허공에 매달림(무음)
// 거울 속 운동장에서는 비가 거꾸로, 위로 내린다
function scRain(v) {
  S.flags.scRain = v;
  if (typeof opRain === 'function') opRain(v === 'rain');
}
const RAIN_SEED = Array.from({ length: 64 }, (_, i) => ((i * 2654435761) >>> 0) / 4294967296);
function drawRainWorld(g, m) {
  if (!S || S.mode !== 'school') return;
  const st = S.flags.scRain, fr = G.frame;
  if (G.mapId === 'sc_yard') {   // 거울 속 운동장: 아래에서 위로
    g.fillStyle = 'rgba(170,190,225,0.32)';
    const W = MW * TS, H = MH * TS;
    for (let i = 0; i < 90; i++) {
      const r = RAIN_SEED[i % 64], q = RAIN_SEED[(i * 7) % 64];
      const x = (r * W + i * 37) % W, y = H - ((q * H + fr * (2.2 + r)) % (H + 20)) + 10;
      g.fillRect(Math.round(x), Math.round(y), 1, 4); g.fillRect(Math.round(x) + 1, Math.round(y) + 4, 1, 2);
    }
    return;
  }
  if (!st) return;
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    if (m.rows[ty][tx] !== 'g') continue;
    const ox = tx * TS + 1, oy = ty * TS + 2, k = (tx * 5 + ty * 11) % 64;
    g.save(); g.beginPath(); g.rect(ox, oy, 14, 12); g.clip();
    if (st === 'rain') {
      g.fillStyle = 'rgba(175,195,230,0.6)';
      for (let j = 0; j < 5; j++) {
        const r = RAIN_SEED[(k + j * 9) % 64];
        const y = oy + ((r * 12 + fr * (0.9 + r * 0.5)) % 16) - 3, x = ox + ((r * 14 + j * 5 + (y - oy) * 0.4) % 14);
        g.fillRect(Math.round(x), Math.round(y), 1, 3);
      }
      const r = RAIN_SEED[(k + 31) % 64], dy = (r * 12 + fr * 0.08) % 14;   // 유리를 타고 천천히 내려가는 물방울
      g.fillStyle = 'rgba(200,215,240,0.55)'; g.fillRect(ox + Math.round(r * 13), oy + Math.round(dy) - 1, 1, 2);
    } else {   // 멈춤: 떨어지다 만 빗방울
      g.fillStyle = 'rgba(215,228,250,0.85)';
      for (let j = 0; j < 6; j++) {
        const r = RAIN_SEED[(k + j * 13) % 64], q = RAIN_SEED[(k + j * 17 + 5) % 64];
        g.fillRect(ox + Math.round(r * 13), oy + Math.round(q * 11), 1, j % 2 ? 1 : 2);
      }
    }
    g.restore();
  }
}
// 그림(삽화) 위로 내리는 가는 비 (화면 좌표)
function drawRainScreen(c) {
  if (!S || S.mode !== 'school' || S.flags.scRain !== 'rain' || !G.illust || G.illust === 'sc_day') return;   // 낮 교실 그림은 창문 안에만 비가 온다
  c.fillStyle = 'rgba(190,205,235,0.28)';
  for (let i = 0; i < 70; i++) {
    const r = RAIN_SEED[i % 64], q = RAIN_SEED[(i * 3 + 7) % 64];
    const y = (q * VH + G.frame * (2 + r)) % (VH + 10) - 5, x = (r * VW + i * 23 - y * 0.25 + VW) % VW;
    c.fillRect(Math.round(x), Math.round(y), 1, 3);
  }
}

async function chime(n = 1) {
  for (let i = 0; i < n; i++) await narr('딩— 동— 댕— 동—');
}

// =============================================================
//  본편
// =============================================================
async function schoolStory() {
  await opening('school');
  scRain('rain');
  await scPrologue(); if (G.pendingEnding) return;
  await scClassroom(); if (G.pendingEnding) return;
  await scChapter1(); if (G.pendingEnding) return;
  await scStairs(); if (G.pendingEnding) return;
  await scChapter2(); if (G.pendingEnding) return;
  await scChapter3();
}

// -------------------------------------------------------------
//  서장 — 점심시간의 7대 불가사의
// -------------------------------------------------------------
async function scPrologue() {
  const A = N(0), B = N(1), F = S.flags;
  F.scDay = true;
  scene('sc_class', { chars: [[7, 7, 'up'], [9, 7, 'up']] });
  illust('sc_day');
  await chapter('도시괴담 · 에피소드 1', '학교괴담 — 열세 번째 자리');
  await narr('11월. 기말고사를 일주일 앞둔 점심시간. 창밖엔 나흘째 이슬비가 내린다.\n창가 자리에 도시락과 우유갑이 모였다. 누가 먼저 꺼냈는지 모를 이야기가 시작됐다.');
  illust(null);
  await say('민지', '그거 알아? 우리 학교 7대 불가사의. 일곱 개 다 아는 사람은 졸업 못 한대.');
  await say('태오', '첫째, 팔척귀신. 야자 끝나고 복도에 천장에 머리 닿는 까만 사람이 걸어 다닌대. 얼굴이 없어.');
  await say('수아', '둘째는 방송실. 자정에 아무도 없는 방송실에서 출석 부르는 방송이 나온대. 근데 꼭 한 명을 건너뛴대.');
  await say('민지', '셋째, 음악실 피아노. 혼자 교가를 치다가 첫 소절에서 뚝 끊긴대.');
  await say('태오', '넷째! 운동장 이순신 장군 동상. 자정에 칼을 뽑는데, 경례하면 지켜 준대.');
  await say('수아', '다섯째… 3층 화장실 거울. 자정에 손을 대면 거울 속 다른 곳으로 끌려간대.');
  await say('민지', '여섯째는 「2등의 저주」. 옛날에 2등이 1등을 지워 버렸대. 그 뒤로 이 학교 1등 자리엔 이름이 안 남는대.');
  await say('태오', '그리고 일곱째, 열세 번째 계단. 4층 올라가는 계단을 세면 한 칸이 늘어 있대.');
  await persona(1, 'think');
  await say(B, '…4층? 우리 학교 4층 막혀 있잖아.');
  await say('수아', '그러니까 불가사의지.');
  await say(A, '…어제 도서실에서 본 졸업 앨범도 그랬어. 3학년 7반, 13번 사진 칸만 비어 있었어.');
  await say('민지', '야, 비 오는 날 그런 얘기 하지 마. 비 오는 날엔 걔가 다 듣는대.');
  await narr('창문에 맺힌 빗방울 하나가, 천천히 흘러내렸다.');
  const c = await choose(['"오늘 야자 끝나고 확인해 볼래?"', '"…그런 거 다 지어낸 거야."'], 0, `${A}의 대답`);
  if (c === 0) {
    await say(A, `오늘 야자 끝나고 확인해 볼래? ${J(addr(0, 1), '이랑', '랑')} 나랑.`);
    await say('민지', '헐, 진짜? 나는 빠질래.');
  } else {
    await say(A, '그런 거 다 지어낸 거야. 학교마다 하나씩 있는 얘기잖아.');
    await say('태오', `그럼 확인해 보든가. 오늘 야자 끝나고. 무서우면 말고~`);
  }
  const d = await choose(['"좋아, 가 보자."', '"…딱 한 바퀴만이야."'], 1, `${B}의 대답`);
  await say(B, d === 0 ? '좋아, 가 보자. 일곱 개 다 확인하면 졸업 못 한다며. 반대로 해 보자.' : '…딱 한 바퀴만이야. 수첩에 적으면서 돌자.');
  addTrust(d === 0 ? 4 : 2);
  await say('수아', '…그럼 하나만 약속해. 누가 이름 물어봐도, 절대 대답하지 마.');
  F.scDay = false;
  illust('sc_night');
  await narr('밤 10시. 야간자율학습 종이 울리고, 알록달록한 우산들이 정문으로 빠져나갔다.\n둘은 경비 아저씨의 손전등을 피해, 불 꺼진 2학년 3반으로 숨어들었다.');
  await narr('가는 비에 젖은 운동장. 가로등 아래, 이순신 장군 동상이 정문 쪽을 보고 서 있다.\n…3층 창문 하나만 아직 불이 켜져 있었다. 그리고 4층 창가에, 길쭉한 그림자 하나.');
  illust(null);
}

// -------------------------------------------------------------
//  자정의 교실 (교실 탈출: 답안 4자리 3433)
// -------------------------------------------------------------
async function scClassroom() {
  const A = N(0), B = N(1), F = S.flags;
  scene('sc_class', { dusk: true });
  await narr('책상 밑에 숨어 순찰이 지나가길 기다렸다. 창문을 두드리는 빗소리만 들렸다.\n휴대폰 시계가 11:58에서 11:59로 넘어갔다. …그리고 더는 넘어가지 않았다.');
  scRain('frozen');
  await narr('빗소리가 뚝 끊겼다.\n창밖의 빗방울이, 떨어지던 자리에 그대로 매달려 있었다.');
  await persona(0, 'scare');
  await say(B, '…폰이 멈췄어. 칠판 위 시계도. …비도.');
  await chime(1);
  await say('교내 방송', '…지금부터, 모의고사 1교시를 시작하겠습니다.');
  await say('교내 방송', '응시자는 답안지를 작성하십시오. 시험이 끝날 때까지, 아무도 하교할 수 없습니다.');
  await say('교내 방송', '시험 중 유의 사항을 안내합니다.');
  for (const r of SC_RULES) await say('교내 방송', r);
  await say('교내 방송', '……그럼, 행운을 빕니다. 13번 학생도.');
  await bang(3);
  await narr('교실 앞문이 밖에서 세 번 흔들렸다.\n문틈으로 실내화 한 짝이 보였다가, 사라졌다.');
  await say(B, '방송실… 진짜였어. 13번이 누구였더라.');
  await say(A, '…모르겠어. 생각이 안 나.');
  await persona(0, 'think');
  await narr(`【안내】 ${J(A, '이', '가')} 교실을 걸어 다니며 조사합니다. 살펴볼 곳을 바라보고 조사 버튼을 누르세요.\n【규칙】 교내 방송의 규칙은 복도 게시판에서 다시 볼 수 있습니다. 규칙을 어기면 침식이 오릅니다.`);
  let wrong = 0;
  await explore({
    map: 'sc_class', arr: [[7, 5], [8, 5]], active: 0, dir: 'up', resetCoins: false,
    goal: '교실을 조사하자 · 뒷문 자물쇠에 「답안 4자리」를 넣어야 한다',
    done: () => F.scClassOpen,
    exitRule: () => (F.scClassOpen ? 'end' : '뒷문이 잠겨 있다. 문 앞에서 조사해 자물쇠를 살펴보자.'),
    spots: [
      {
        map: 'sc_class', name: '책상 위 시험지', at: [[3, 4], [6, 4], [9, 4], [12, 4], [15, 4], [3, 6], [6, 6], [9, 6], [12, 6], [15, 6], [3, 8], [6, 8], [9, 8], [12, 8], [15, 8], [3, 10], [6, 10], [9, 10], [12, 10], [15, 10]],
        look: async () => {
          if (F.scPaper) { await narr('모든 책상에 똑같은 시험지가 놓여 있다. 이름 칸만 비어 있다.'); }
          else { F.scPaper = true; await narr('책상마다 똑같은 시험지가 한 장씩 놓여 있다.\n아까까지 쌓여 있던 문제집은 어디에도 없다.'); }
          await narr('【모의고사 1교시 — 영역: 우리 반】\n1. 지금 시계가 가리키는 시각은?\n　① 10:00 ② 11:00 ③ 11:59 ④ 12:00 ⑤ 12:13');
          await narr('2. 우리 반 출석부에서 이름이 없는 번호는?\n　① 3 ② 7 ③ 12 ④ 13 ⑤ 25\n3. 칠판의 「떠든 사람」은 몇 명인가?\n　① 0 ② 1 ③ 2 ④ 3 ⑤ 4');
          await narr('4. 창문에 비친 사람은 몇 명인가?\n　① 1 ② 2 ③ 3 ④ 4 ⑤ 5\n\n※ 답안은 번호로 뒷문에 제출하시오.');
          if (!F.scPaperTalk) { F.scPaperTalk = true; await say(B, '…답을 번호로 내라는 거네. 교실 안에 답이 있나 봐.'); }
        },
      },
      {
        map: 'sc_class', name: '벽시계', at: [[2, 0]],
        look: async () => { await narr('바늘이 11시 59분에서 멈춰 있다.\n건전지를 갈아도 소용없을 것 같은, 그런 멈춤이다. 창밖의 비처럼.'); },
      },
      {
        map: 'sc_class', name: '칠판', at: [[6, 0], [7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0]],
        look: async () => {
          await narr(`점심때 민지가 적어 둔 「7대 불가사의」가 지워져 있다.\n대신 칠판 구석에 분필로 적힌 글씨. 「떠든 사람: ${A}, ${B}」`);
          if (!F.scBoard) { F.scBoard = true; await persona(1, 'scare'); await say(A, '…우리가 언제 떠들었다고.'); }
          await narr('그 아래, 지우개로 몇 번이나 지운 자국 위에 희미하게 남은 숫자. 「13」.');
        },
      },
      {
        map: 'sc_class', name: '교탁의 출석부', at: [[9, 2], [10, 2]],
        look: async () => {
          await narr('교탁 위의 출석부. 1번부터 25번까지 이름이 적혀 있다.');
          await narr('…13번 칸만, 칼로 긁어낸 것처럼 이름이 없다.\n출석 표시는 매일 빠짐없이 찍혀 있는데.');
          if (!F.scRoll) { F.scRoll = true; await persona(0, 'think'); }
          await scDoc('roll');
        },
      },
      {
        map: 'sc_class', name: '창문', at: [[0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 10], [0, 11]],
        look: async () => {
          await narr('까만 유리에 빗방울이 점점이 박혀 있다. 흘러내리지 않는다.\n그 사이로 교실 안이 비친다. 책상들, 꺼진 형광등, 그리고 나란히 선 두 사람.');
          await narr('……그리고 그 뒤 13번 자리에 앉아 있는, 한 사람.\n돌아보면, 아무도 없다.');
          if (!F.scWindow) { F.scWindow = true; shake(2); addCorr(0, 2); addCorr(1, 2); await persona(1, 'scare'); await narr('(둘 다 침식 +2)'); }
        },
      },
      {
        map: 'sc_class', name: '게시판의 시간표', at: [[16, 0]],
        look: async () => { await narr('시간표.\n「7교시 후 — 야간자율학습 (~22:00)」\n누군가 빨간 펜으로 덧붙여 놓았다. 「~∞」'); },
      },
      {
        map: 'sc_class', name: '13번 사물함', at: [[13, 12]],
        look: async () => {
          if (S.items.tag) { await narr('비어 있는 13번 사물함. 안쪽에 손톱자국이 있다.'); return; }
          await narr('사물함 문마다 번호가 붙어 있다. 13번만 이름표가 뜯겨 있다.\n…잠겨 있지 않다. 안쪽에서 먼지 냄새가 훅 끼친다.');
          S.items.tag = true;
          await narr('【반쪽 명찰 획득】 「한」 한 글자만 남은 명찰. 뒷면에 「3-7」이라고 긁혀 있다.');
          await say(B, '3-7…? 우리 반은 2학년 3반인데.');
          updateHUD();
          await scDoc('tag');
        },
      },
      {
        map: 'sc_class', name: '사물함', at: [[1, 12], [2, 12], [3, 12], [4, 12], [5, 12], [6, 12], [7, 12], [8, 12], [9, 12], [10, 12], [11, 12], [12, 12], [14, 12], [15, 12], [16, 12], [17, 12], [18, 12]],
        look: async () => { await narr('번호가 붙은 사물함. 잠겨 있다.\n…13번 사물함만 문이 조금 열려 있다.'); },
      },
      {
        map: 'sc_class', name: '앞문', at: [[19, 2]],
        look: async () => {
          await narr('앞문은 밖에서 의자로 막혀 있다. 아무리 밀어도 꿈쩍하지 않는다.');
          if (!F.scFrontKnock) { F.scFrontKnock = true; await bang(2); await narr('…문 너머에서 똑같이 두 번, 문을 밀었다.'); }
        },
      },
      {
        map: 'sc_class', name: '뒷문 자물쇠', at: [[19, 10]],
        look: async () => {
          await narr('뒷문 손잡이에 4자리 번호 자물쇠. 「답안 제출」이라고 적힌 종이가 붙어 있다.');
          const c = await menu(['답안을 넣어 본다', '그만둔다'], '뒷문 자물쇠');
          if (c !== 0) return;
          const code = await dial(4, '답안 번호 4자리 (1번 문제부터)');
          if (code === '3433') {
            F.scClassOpen = true;
            await narr('철컥. 자물쇠가 떨어졌다.\n스피커에서 짧게, 누군가 웃는 소리가 났다.');
            await persona(1, 'solve');
            return;
          }
          wrong++;
          addCorr(0, 3); addCorr(1, 3);
          await say('교내 방송', '……오답입니다.');
          await narr('(둘 다 침식 +3)');
          await persona(0, 'wrong');
          if (wrong >= 2) await say(B, '문제를 다시 보자. 시계, 출석부, 칠판, 창문… 하나씩 확인하면 돼.');
        },
      },
    ],
  });
}

// -------------------------------------------------------------
//  제1장 — 자정의 복도 (팔척귀신 · 음악실 피아노: 미 솔 도 라)
// -------------------------------------------------------------
const SC_NOTES = ['도', '레', '미', '파', '솔', '라', '시'];
async function scChapter1() {
  const A = N(0), B = N(1), F = S.flags;
  scene('sc_hall2', { night: true });
  await chapter('제1장', '자정의 복도');
  tallAt('sc_hall2', 15, 5);
  await narr('등 뒤에서 교실 문이 저절로 닫혔다.\n복도 바닥에 젖은 실내화 자국이 한 줄, 3층 계단 쪽으로 이어져 있다. 비는 멈췄는데, 자국은 아직 마르지 않았다.');
  await narr('복도 끝, 비상구 표시등 아래에 무언가 서 있다.');
  shake(1);
  await narr('천장에 머리가 닿을 만큼 길쭉한 몸. 무릎 아래까지 늘어진 팔.\n얼굴이 있어야 할 자리가, 그냥 까맣다.');
  await say(B, '…팔척귀신.');
  await narr('규칙 둘 — 복도에서 키 큰 그림자를 보면, 고개를 들지 말고 걸을 것.');
  const [a, b] = await joint(['고개를 숙이고 걷는다', '얼굴을 똑바로 올려다본다', '눈을 감고 서로 소매를 붙잡는다', '꺼진 휴대폰 화면에 비춰 본다 (침식 +4)'], '팔척귀신이 고개를 숙여 이쪽을 내려다본다');
  for (const i of [0, 1]) {
    const v = i === 0 ? a : b;
    if (v === 1) {
      addCorr(i, 8);
      await narr(`${J(N(i), '이', '가')} 고개를 들었다. 눈도 코도 입도 없는 얼굴이, 바로 코앞까지 내려와 있었다. (${N(i)} 침식 +8)`);
    } else if (v === 3) {
      addCorr(i, 4);
      S.flags.scTallTag = true;
      await narr(`${J(N(i), '이', '가')} 검은 화면을 비스듬히 들었다. 얼굴은 비치지 않았다.
대신 그것의 가슴께, 낡은 명찰 하나. 「도…」 거기까지 읽고 화면이 지직 꺼졌다. (${N(i)} 침식 +4)`);
    }
  }
  if (a === 2 && b === 2) { addTrust(4); await narr('눈을 감은 채, 서로의 소매만 꼭 쥐고 걸었다. 길고 차가운 바람이 둘 사이를 비켜 지나갔다. (신뢰 +4)'); }
  else if ((a === 2 && b === 0) || (a === 0 && b === 2)) { addTrust(3); await narr('한 명은 바닥을 보고, 한 명은 눈을 감고 그 소매를 잡았다. 앞사람의 발소리만 따라 걸었다. (신뢰 +3)'); }
  else if (a === 0 && b === 0) { addTrust(2); await narr('둘은 바닥의 타일만 세며 걸었다. 그림자가 머리 위로 천천히 지나갔다. (신뢰 +2)'); }
  else if ((a === 2) !== (b === 2) && (a === 1 || b === 1)) { await narr('눈을 감은 쪽은, 소매를 잡은 손이 덜덜 떨리는 걸 느꼈다. 무엇을 봤는지는 묻지 않기로 했다.'); }
  tallAt(null);
  await narr('정신을 차리자 그림자는 사라져 있었다.\n대신 어디선가 피아노 소리. 같은 소절이 몇 번이고 끊겼다가 다시 시작된다.');
  await say(B, '…셋째, 음악실 피아노야.');
  await persona(0, 'scare');
  await say(B, fillAddr('이번엔 내가 앞장설게. {o}, 바로 뒤에 붙어.', 1, 0));
  await narr(`【탐색】 ${J(B, '이', '가')} 걸어 다닙니다. 복도를 걷는 팔척귀신에게 닿으면 침식이 오릅니다.`);
  await explore({
    map: 'sc_hall2', arr: [[3, 4], [4, 4]], active: 1, dir: 'right', resetCoins: false,
    goal: '피아노 소리를 따라 음악실로 · 3층 계단(복도 왼쪽 끝)',
    exitRule: (to) => {
      if (to === 'sc_hall3') return F.scPiano ? 'end' : '…피아노 소리가 아직 멈추지 않았다. 음악실부터 가 보자.';
      if (to === 'sc_lobby') return '1층으로 내려가는 계단에 방화 셔터가 내려와 있다.';
      return 'go';
    },
    spots: SC_SPOTS_COMMON.concat([
      {
        map: 'sc_music', name: '피아노', at: [[8, 4], [9, 4], [10, 4], [8, 5], [9, 5], [10, 5]],
        look: async () => {
          if (F.scPiano) { await narr('피아노 뚜껑이 닫혀 있다. 건반 위에 먼지가 하나도 없다.'); return; }
          await narr('…가까이 다가가자 피아노 소리가 뚝 그쳤다.\n건반 위에 아무도 없다. 보면대에 연필로 적힌 글씨.');
          await narr('「교가 첫 소절을 쳐 주세요. 반주를 끝까지 못 했어요.」');
          const c = await menu(['건반을 눌러 본다', '그만둔다'], '피아노');
          if (c !== 0) return;
          const seq = [];
          for (let k = 0; k < 4; k++) {
            const n = await menu(SC_NOTES, `건반 ${k + 1}/4 — ${seq.length ? seq.join(' ') : '…'}`);
            seq.push(SC_NOTES[n]);
          }
          if (seq.join('') === '미솔도라') {
            F.scPiano = true; F.scNote = true;
            S.items.mkey = true;
            await narr(`♪ ${seq.join(' ')} ——\n마지막 음이 울리자, 아무도 앉지 않은 의자에서 누군가 일어서는 기척이 났다.`);
            await narr('피아노 의자 뚜껑이 저절로 열렸다. 안에는 열쇠 하나와 접힌 쪽지.');
            await narr('【교무실 열쇠 획득】\n쪽지: 「3-7 소율에게. 교가 반주 고마워. 다음 조회 때도 부탁해! — 반 친구들」');
            await say(B, '소율… 3학년 7반.');
            await persona(0, 'solve');
            updateHUD();
            await scDoc('note');
            return;
          }
          addCorr(0, 4); addCorr(1, 4);
          shake(1);
          await narr(`♪ ${seq.join(' ')} ……\n어긋난 화음이 울리자, 초상화들의 눈이 일제히 이쪽을 보았다. (둘 다 침식 +4)`);
          await persona(1, 'wrong');
        },
      },
      {
        map: 'sc_music', name: '칠판의 악보', at: [[8, 0], [9, 0], [10, 0], [11, 0]],
        look: async () => {
          await narr('칠판에 오선과 음표가 그려져 있다. 「교가 — 첫 소절」');
          await narr('음표 네 개의 자리:\n「첫째 줄 · 둘째 줄 · 셋째 칸 · 둘째 칸」\n…음표 머리 위치만 남고, 계이름은 지워져 있다.');
        },
      },
      {
        map: 'sc_music', name: '책상 위 음악 교과서', at: [[4, 8], [7, 8], [12, 8], [15, 8], [4, 11], [15, 11]],
        look: async () => {
          await narr('펼쳐진 음악 교과서. 낙서 사이로 밑줄 친 부분.');
          await narr('「높은음자리표에서\n　줄(아래부터): 미 · 솔 · 시 · 레 · 파\n　칸(아래부터): 파 · 라 · 도 · 미」');
          if (!F.scBook) { F.scBook = true; await persona(1, 'think'); }
        },
      },
      {
        map: 'sc_music', name: '음악가 초상화', at: [[3, 0], [6, 0], [13, 0], [16, 0]],
        look: async () => {
          await narr('음악가 초상화. 눈동자가… 아까와 다른 곳을 보고 있는 것 같다.');
          if (!F.scPortrait) { F.scPortrait = true; addCorr(0, 1); addCorr(1, 1); await persona(0, 'scare'); }
        },
      },
    ]),
  });
}

// 두 층 복도에 공통으로 있는 것
const SC_SPOTS_COMMON = [
  {
    map: 'sc_hall2', name: '복도 게시판', at: [[7, 3]],
    look: async () => {
      await narr('게시판에 「시험 중 유의 사항」이 붙어 있다.\n' + SC_RULES.join('\n'));
      await narr('그 옆, 신문부가 만든 낡은 포스터. 「우리 학교 7대 불가사의」\n팔척귀신 · 방송실 · 음악실 피아노 · 이순신 동상 · 3층 거울 · 2등의 저주 · 열세 번째 계단\n…점심때 들은 그대로다.');
    },
  },
  {
    map: 'sc_hall2', name: '복도 시계', at: [[15, 3]],
    look: async () => { await narr('복도 시계도 11시 59분. 학교 전체가 1분 앞에서 멈춰 있다.\n창밖에는 허공에 멈춘 빗줄기가, 가로등 불빛을 받아 바늘처럼 반짝인다.'); },
  },
  {
    map: 'sc_hall3', name: '3층 게시판', at: [[8, 3]],
    look: async () => {
      await narr('「2005학년도 11월 전국 모의고사 — 성적 우수자」\n1등 칸의 이름 위에 누군가 매직으로 덧쓴 글씨. 「커닝」');
      await narr('바로 옆에 「정정」 도장. 2등이던 이름이 1등 칸으로 옮겨 적혀 있다. 「3-7 도진혁」\n…그 아래 작게 연필 글씨. 「아니야」');
      await scDoc('poster');
    },
  },
  {
    map: 'sc_hall3', name: '4층 계단', at: [[19, 5], [19, 6]],
    look: async () => {
      await narr('4층으로 올라가는 계단. 노란 출입 금지 테이프가 몇 겹이나 감겨 있다.');
      await narr('계단 첫 칸에 하얀 국화 한 송이. 꺾은 지 얼마 안 된 것처럼 싱싱하다.\n…20년 전에 닫힌 계단인데, 누가 해마다 갖다 놓는 걸까.');
      if (!S.flags.scFlower) { S.flags.scFlower = true; await persona(1, 'worry'); }
    },
  },
];

// 열세 번째 계단: 규칙 셋 — 소리 내어 세지 말 것. 계단을 오르면 그날의 꿈을 본다
async function scStairs() {
  const A = N(0), B = N(1);
  scene('sc_hall2', { night: true });
  await narr('3층으로 올라가는 계단. 발밑이 보이지 않을 만큼 어둡다.\n…하나, 둘. 저도 모르게 입속으로 세고 싶어진다.');
  const [a, b] = await joint(['소리 내어 계단을 센다', '입을 다물고 오른다', '상대 손바닥에 손가락으로 숫자를 쓴다', '열셋부터 거꾸로 센다 (침식 +4)'], '규칙 셋 — 계단은 소리 내어 세지 말 것');
  const quiet = (v) => v === 1 || v === 2;
  for (const i of [0, 1]) {
    if ((i === 0 ? a : b) !== 3) continue;
    addCorr(i, 4);
    await narr(`「열셋, 열둘, 열하나…」 ${J(N(i), '이', '가')} 거꾸로 세기 시작하자, 뒤에서 따라 세던 목소리가 멈칫했다.\n키득. 누군가 웃었다. 「…반칙.」 (${N(i)} 침식 +4)`);
  }
  if (a === 2 && b === 2) {
    addTrust(5); addCorr(0, -3); addCorr(1, -3);
    await narr('서로의 손바닥에 하나, 둘, 셋… 손가락으로 숫자를 적으며 올랐다.\n열둘 다음 칸에서 둘은 동시에 발을 크게 벌려, 열세 번째 계단을 건너뛰었다. (신뢰 +5, 둘 다 침식 -3)');
  } else if (quiet(a) && quiet(b)) {
    addTrust(3);
    await narr('둘은 서로의 손을 꼭 쥐고 말없이 올랐다.\n뒤에서 누군가 대신 세는 소리가 들렸다. 「…열둘. 열셋.」 (신뢰 +3)');
  } else if (a !== 0 && b !== 0) {
    await narr('세는 소리가 엉켜서, 계단이 몇 칸이었는지 아무도 모르게 되었다. 그게 오히려 다행이었다.');
  } else {
    for (const i of [0, 1]) {
      if ((i === 0 ? a : b) !== 0) continue;
      shake(2); fxThump(0.8);
      addCorr(i, 12);
      await narr(`「…열, 열하나, 열둘—」\n${J(N(i), '이', '가')} 센 열세 번째 계단은, 있을 리 없는 계단이었다.\n차가운 손이 발목을 붙잡았다가 놓았다. (${N(i)} 침식 +12)`);
    }
    if (a !== b) addTrust(-2);
    await persona(a === 0 ? 1 : 0, 'worry');
  }
  if (G.pendingEnding) return;
  // 일곱째 불가사의: 열세 번째 계단 위에서 본 그날
  illust('sc_dream');
  scRain('rain');
  await narr('열세 번째 칸에 발이 닿는 순간, 눈앞이 하얗게 번졌다. 빗소리가 들렸다.\n비가 오는 11월. 젖은 실내화가 4층 계단을 오른다. 한 칸, 또 한 칸.');
  await say('???', '내가 안 했어. …정말로, 내가 안 했어.');
  await narr('손에 쥔 답안지가 빗물에 번진다. 아래층 계단참에서 남학생 하나가 올려다보고 있었다.\n그 애는 무언가 말하려다가, 입을 다물고 돌아섰다.');
  await say('???', '……억울해.');
  illust(null);
  scRain('frozen');
  await narr('…정신을 차리자, 둘은 3층 계단참에 서 있었다. 빗소리는 다시 끊겨 있었다.\n앞머리 끝이 축축했다. 꿈속의 비에 젖은 것처럼.');
}

// -------------------------------------------------------------
//  제2장 — 3층 (거울 · 거울 속 운동장 · 교무실 금고 3713 · 방송실)
// -------------------------------------------------------------
async function scChapter2() {
  const A = N(0), F = S.flags;
  scene('sc_hall3', { night: true });
  await chapter('제2장', '3층');
  await narr('3층 복도. 2층보다 공기가 차갑다.\n학교 전체에서 빗소리가 끊겼는데, 화장실 쪽에서만 물 떨어지는 소리가 규칙적으로 들린다. 방송실 문틈으로 빨간 불빛이 샌다.');
  await say(A, fillAddr('교무실 열쇠도 있으니까… 소율이라는 사람에 대해 알아보자. {o}, 이번엔 내가 앞장설게.', 0, 1));
  await persona(1, 'agree');
  await explore({
    map: 'sc_hall3', arr: [[1, 5], [1, 6]], active: 0, dir: 'right', resetCoins: false,
    goal: '3층을 조사하자 · 교무실의 금고 · 화장실 거울 너머 · 방송실',
    done: () => F.scSafe && F.scStatue,
    exitRule: (to) => {
      if (to === 'sc_office') return S.items.mkey ? 'go' : '교무실 문이 잠겨 있다.';
      if (to === 'sc_hall2') return '아직 아래로 내려갈 이유가 없다. 3층에서 할 일이 남았다.';
      return 'go';
    },
    spots: SC_SPOTS_COMMON.concat(SC_SPOTS_3F),
  });
}

const SC_SPOTS_3F = [
  {
    map: 'sc_toilet', name: '거울', at: [[2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    look: async () => {
      const F = S.flags, p = G.ex ? G.ex.active : 0;
      if (F.scMirror) {
        await narr('거울 표면이 물처럼 출렁인다. 그 너머로 가로등이 켜진 운동장이 보인다.\n…글자도, 건물도, 전부 좌우가 뒤집혀 있다.');
        const c = await menu(['거울 속으로 손을 뻗는다', '그만둔다'], '다섯째 불가사의 — 3층 거울');
        if (c !== 0) return;
        await narr('손끝이 차가운 물에 잠기는 느낌. 몸이 앞으로 쏟아졌다.');
        shake(1);
        warp('sc_yard', [[5, 10], [6, 10]]);
        if (!F.scYardRain) { F.scYardRain = true; setTimeout(() => toast('거울 속 운동장에는 비가 아래에서 위로 내린다.'), 900); }
        return;
      }
      F.scMirror = true;
      await narr('금이 간 거울. 두 사람의 얼굴이 비친다.\n…그리고 그 사이로, 교복을 입은 긴 머리의 학생이 천천히 고개를 든다.');
      shake(2); fxThump(0.7);
      await persona(1 - p, 'kaii');
      await say('13번', '…너, 이름이 뭐야?', { kaii: true });
      await narr('규칙 넷 — 누군가 이름을 물으면, 자기 이름을 말하지 말 것.');
      const c = await choose(['자기 이름을 말한다', '"너는 누구야?" 하고 되묻는다', '대답하지 않는다'], p, '거울 속 학생이 묻는다');
      if (c === 0) {
        addCorr(p, 25);
        await say(N(p), `…${N(p)}.`);
        await narr(`거울 속 ${N(p)}의 입이, ${N(p)}보다 먼저 웃었다.\n「${N(p)}. ${N(p)}. ${N(p)}.」 이름이 하나씩 벗겨져 나가는 느낌. (${N(p)} 침식 +25)`);
        if (G.pendingEnding) return;
        await say('13번', '좋겠다. 이름이 있어서.', { kaii: true });
      } else if (c === 1) {
        addTrust(2);
        await say('13번', '……나?', { kaii: true });
        await say('13번', '나는 13번. …이름은, 기억이 안 나. 다들 나를 지웠거든.', { kaii: true });
        await say('13번', '교무실 금고. 거기 내 진짜 답안지가 있어. 아무도 안 꺼내 줬어. 20년 동안.', { kaii: true });
        F.scGhostHint = true;
      } else {
        await narr('입술을 꾹 다물었다. 거울 속 학생이 고개를 갸웃했다.');
        await say('13번', '…대답 안 하는구나. 착하네. 그때 다들 그렇게 조용했어.', { kaii: true });
      }
      await say('13번', '거울 너머 운동장에, 장군님이 계셔. 그분은 아직도 정문을 지키고 있어.', { kaii: true });
      await narr('물방울 소리가 멈췄다. 거울 앞에, 그 학생이 그대로 서 있다.\n…거울 표면이 물처럼 일렁이기 시작했다.');
    },
  },
  {
    map: 'sc_toilet', name: '셋째 칸', at: [[16, 5]],
    look: async () => {
      await narr('셋째 칸 문 안쪽이 낙서로 빼곡하다. 오래된 볼펜 자국.');
      await narr('「3-7 13번 커닝해서 1등 했대」\n「소율이? 피아노 치는 애?」\n「답안지 걷던 애가 바꿔치기하는 거 내가 봤어. 근데 아무도 안 믿어 줌」');
      await narr('「2005. 11. 모의고사 다음 날 — 4층 계단」\n그 뒤로는 아무것도 적혀 있지 않다.');
      if (!S.flags.scGraffiti) { S.flags.scGraffiti = true; await persona(0, 'worry'); await say(N(1), '…3학년 7반 13번. 소율.'); }
      await scDoc('graffiti');
    },
  },
  {
    map: 'sc_toilet', name: '첫째 칸', at: [[12, 5]],
    look: async () => { await narr('첫째 칸. 문이 안에서 잠겨 있다. 노크하자… 안에서 똑같이 노크가 돌아왔다.'); },
  },
  {
    map: 'sc_toilet', name: '둘째 칸', at: [[14, 5]],
    look: async () => { await narr('둘째 칸. 변기 위에 젖은 실내화 한 켤레가 가지런히 놓여 있다.'); },
  },
  // ---- 거울 속 운동장 (넷째 불가사의: 이순신 동상) ----
  {
    map: 'sc_yard', name: '이순신 장군 동상', at: [[9, 6]],
    look: async () => {
      const F = S.flags, p = G.ex ? G.ex.active : 0;
      if (F.scSalute) { await narr('동상의 칼끝이 정문 쪽을 가리키고 있다. 받침돌이 따뜻하다.'); return; }
      if (!F.scStatue) {
        F.scStatue = true;
        await narr('운동장 한가운데의 이순신 장군 동상.\n자정의 종소리 대신 쇠 긁히는 소리가 나더니, 동상이 칼을 천천히 들어 올렸다.');
        shake(1);
        await narr('청동 눈동자에 희미한 불빛이 고였다. 칼끝이 이쪽을 향한다.');
      }
      const c = await choose(['차렷 자세로 경례한다', '이름을 대고 인사한다', '뒷걸음질 친다'], p, '넷째 불가사의 — 칼을 든 동상');
      if (c === 0) {
        const [a, b] = await joint(['함께 경례한다', '…망설인다', '상대 경례 자세부터 고쳐 준다', '동상 받침돌의 먼지를 털어 준다'], '둘이 같이 경례할까?');
        const fix = (a === 2 && b === 0) || (a === 0 && b === 2);
        if (a === 3 || b === 3) {
          await narr(`${J(N(a === 3 ? 0 : 1), '이', '가')} 소매로 받침돌의 먼지를 털었다. 새겨진 글씨가 드러났다.\n「必死則生 必生則死」 …그리고 그 아래, 누군가 손톱으로 긁은 작은 글씨. 「소율아 미안」`);
          const first = !S.flags.scStatueNote; S.flags.scStatueNote = true;
          if (a === 3 && b === 3) { if (first) addTrust(2); await narr('둘은 말없이 받침돌을 끝까지 닦았다. 동상의 칼이, 아주 조금 내려온 것 같았다. (신뢰 +2)'); }
          return;
        }
        if (a === 2 && b === 2) { addTrust(1); await narr('둘이 서로의 팔꿈치 각도를 고쳐 주다가 웃음이 터졌다. 동상은 아무 말이 없다. …제대로 다시 해 보자. (신뢰 +1)'); return; }
        if ((a === 0 && b === 0) || fix) {
          F.scSalute = true; S.items.gkey = true;
          if (fix) await narr(`${J(N(a === 2 ? 0 : 1), '이', '가')} 상대의 손끝을 눈썹 높이로 올려 주고, 나란히 섰다.`);
          addTrust(fix ? 4 : 3);
          await narr('「충성!」 두 사람의 목소리가 텅 빈 운동장에 울렸다.\n동상의 칼끝이 천천히 내려가, 정문 쪽을 가리켰다.');
          await narr(`받침돌 틈에서 무언가 떨어졌다. 「현관 정문」 꼬리표가 달린 열쇠.\n【정문 열쇠 획득】 쥐고 있으니 가슴 한쪽이 단단해진다. (신뢰 +${fix ? 4 : 3})`);
          await say(N(1), '…지켜 준다는 거, 진짜였나 봐.');
          updateHUD();
          return;
        }
        await narr('경례가 반 박자 어긋났다. 동상은 칼을 거두지 않았다. …다시 해 보자.');
        return;
      }
      if (c === 1) {
        addCorr(p, 10);
        await narr(`「${N(p)}입니다.」 …말을 끝내기도 전에 동상의 칼이 땅을 내리쳤다.\n규칙 넷을 잊었다. 이 학교에서 이름은 함부로 주는 게 아니다. (${N(p)} 침식 +10)`);
        return;
      }
      await narr('한 걸음 물러나자, 동상의 고개가 그만큼 따라 돌아왔다.');
    },
  },
  {
    map: 'sc_yard', name: '거꾸로 된 현수막', at: [[6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [11, 2], [12, 2], [13, 2]],
    look: async () => {
      await narr('건물에 걸린 현수막. 글자가 전부 좌우로 뒤집혀 있다.\n「혁진도 7-3 등1 사고의모 국전 축」');
      await narr('…거꾸로 읽으면 「축 전국모의고사 1등 3-7 도진혁」.\n그 위에 누군가 손톱으로 긁은 자국. 「2등」.');
      await scDoc('banner');
    },
  },
  {
    map: 'sc_yard', name: '구령대', at: [[13, 4], [14, 4], [15, 4], [16, 4]],
    look: async () => { await narr('구령대. 마이크 스탠드만 덩그러니 서 있다.\n…조회 시간에 교가 반주를 치던 피아노 자리가, 비어 있다.'); },
  },
  {
    map: 'sc_yard', name: '철봉', at: [[15, 9], [16, 9]],
    look: async () => { await narr('녹슨 철봉. 낮은 쪽 봉에 실내화 주머니 하나가 걸려 있다. 이름표 자리는 비어 있다.'); },
  },
  {
    map: 'sc_yard', name: '정문', at: [[9, 14], [10, 14]],
    look: async () => { await narr('거울 속 정문 너머는 하얗게 비어 있다. 아무것도 없다.\n…진짜 정문은, 진짜 학교 1층 현관에 있다.'); },
  },
  // ---- 교무실 (여섯째 불가사의: 2등의 저주) ----
  {
    map: 'sc_office', name: '교무실 칠판', at: [[7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [12, 0]],
    look: async () => {
      await narr('교무실 칠판. 20년 전 날짜가 그대로 남아 있다. 「2005. 11. 모의고사 감독 배정」');
      await narr('「※ 수험번호 = 학년 · 반 · 번호 (4자리)\n　예) 2학년 3반 5번 → 2305」\n「※ 답안지는 각 반 걷는 당번이 교무실로 가져올 것」');
    },
  },
  {
    map: 'sc_office', name: '금고', at: [[17, 2]],
    look: async () => {
      const F = S.flags;
      if (F.scSafe) { await narr('열린 금고. 안은 비었다.'); return; }
      await narr('낡은 철제 금고. 다이얼 옆에 견출지가 붙어 있다.\n「부정행위 답안지 보관 — 수험번호로 잠금」');
      const c = await menu(['수험번호를 맞춰 본다', '그만둔다'], '금고');
      if (c !== 0) return;
      const code = await dial(4, '수험번호 4자리');
      if (code === '3713') {
        F.scSafe = true;
        S.items.omr = true;
        await narr('철컥— 금고 문이 열렸다. 안에는 누렇게 바랜 답안지 두 장과 서류 한 장.');
        await narr('한 장: 「3학년 7반 13번 한소율 — 수리영역 100점」 단정한 글씨.\n다른 한 장: 같은 이름, 0점. 하지만 이름 칸의 글씨체가 전혀 다르다. 꾹꾹 눌러쓴, 남자애 글씨.');
        await narr('서류: 「부정행위 제보자 — 3-7 도진혁 (답안지 걷는 당번). 한소율 부정행위 처리, 성적 정정.」\n…답안지를 바꿔치기한 건 2등이었다. 그리고 1등이 지워졌다.');
        await narr('【진짜 답안지 획득】 「한소율」. 13번의 이름을 찾았다.');
        await personaPair('worry', 'think', 1);
        updateHUD();
        await scDoc('memo');
        return;
      }
      addCorr(0, 3); addCorr(1, 3);
      shake(2); fxThump(0.6);
      await narr('다이얼이 헛돈다. 등 뒤의 의자 하나가 삐걱, 이쪽으로 돌아앉았다. (둘 다 침식 +3)');
      await persona(0, 'wrong');
    },
  },
  {
    map: 'sc_office', name: '졸업 앨범', at: [[18, 6], [18, 7], [18, 8], [18, 9], [18, 10]],
    look: async () => {
      await narr('책장에 졸업 앨범이 연도별로 꽂혀 있다. 「2006년 졸업」 앨범의 3학년 7반 페이지.');
      await narr('12번과 14번 사이, 사진 한 칸이 비어 있다. 이름 칸에는 수정액 자국.\n…긁어 보면 「한」의 받침이 살짝 비친다.');
      await narr('바로 옆, 「도진혁」의 사진. 그 위에 볼펜으로 몇 번이나 눌러쓴 글씨. 「미안해」\n…본인이 쓴 것 같은 글씨체다.');
      await scDoc('album');
    },
  },
  {
    map: 'sc_office', name: '선생님 책상', at: [[5, 5], [6, 5], [7, 5], [8, 5], [11, 5], [12, 5], [13, 5], [14, 5], [5, 9], [6, 9], [7, 9], [8, 9], [11, 9], [12, 9], [13, 9], [14, 9], [5, 6], [6, 6], [7, 6], [8, 6], [11, 6], [12, 6], [13, 6], [14, 6], [5, 10], [6, 10], [7, 10], [8, 10], [11, 10], [12, 10], [13, 10], [14, 10]],
    look: async () => { await narr('채점하다 만 시험지 더미. 빨간 펜으로 같은 글자가 끝없이 적혀 있다.\n「1등 1등 1등 1등 1등」'); },
  },
  // ---- 방송실 (둘째 불가사의) ----
  {
    map: 'sc_broad', name: '방송 장비', at: [[4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [15, 3]],
    look: async () => {
      if (S.flags.scFinal) return scBroadcast();
      await narr('교내 방송 장비. 빨간 불이 깜빡인다. 마이크 스위치는 켜져 있는데, 의자는 비어 있다.\n…아까의 방송은, 아무도 없는 이 방에서 나갔다.');
      if (!S.flags.scMic) { S.flags.scMic = true; await say(N(1), '마이크가 켜져 있어. …여기서 부르면, 학교 전체에 들리겠다.'); }
    },
  },
  {
    map: 'sc_broad', name: '카세트 데크', at: [[17, 5], [17, 6], [17, 7], [17, 8], [17, 9]],
    look: async () => {
      await narr('선반 위의 카세트 데크가 혼자 돌아가고 있다. 테이프 라벨: 「2005. 11. 조회 — 3학년 7반 출석」');
      await narr('「…11번. 12번. ……14번. 15번.」\n13번에서, 테이프가 한 번 늘어지듯 끊긴다. 몇 번을 되감아도 똑같다.');
      await scDoc('tape');
    },
  },
  {
    map: 'sc_broad', name: '방송실 창', at: [[2, 9], [2, 10], [2, 11]],
    look: async () => { await narr('방송실 유리창 너머로 운동장이 보인다. 동상은 정문을 지키듯 그대로 서 있다.\n…거울 속 운동장에서는, 정문 반대쪽을 보고 있었는데.'); },
  },
];

// -------------------------------------------------------------
//  제3장 — 종례 (팔척귀신에게서 숨기 → 결말 선택)
// -------------------------------------------------------------
async function scChapter3() {
  const A = N(0), B = N(1), F = S.flags;
  scene('sc_hall3', { night: true });
  await chapter('제3장', '종례');
  await chime(3);
  await bang(3);
  await narr('학교의 모든 교실 문이 한꺼번에 닫혔다.\n유리창에 매달려 있던 빗방울 사이로, 창문마다 손바닥 자국이 번졌다. 안쪽이 아니라, 바깥쪽에서.');
  await say('교내 방송', '종례 시간입니다. 모든 학생은 교실로 돌아오십시오.');
  await say('교내 방송', '……출석을 부르겠습니다. 1번. 2번. 3번……');
  await narr('출석 부르는 소리가 13번 앞에서 멈췄다. 그리고 다시 처음부터.\n복도 끝에서, 천장을 긁는 소리가 다가온다.');
  await scHide();
  if (G.pendingEnding) return;
  await say(B, '규칙 다섯… 종이 세 번 울리면 교실로 돌아오라고 했지.');
  await sync('어떻게 할까?', ['"끝까지 같이 가자."', '"…일단 살고 보자."'],
    '둘의 대답이 겹쳤다. 맞잡은 손에 힘이 들어갔다.', '엇갈린 대답. 손끝이 잠깐 떨어졌다가, 다시 닿았다.', 6, 3);
  await personaPair('night', 'night', 1);
  F.scFinal = true;
  await narr(`[현재] 단서 ${schoolClues()}/3 · 자료 ${scDocCount()}/${Object.keys(SC_DOCS).length} · 정문 열쇠 ${S.items.gkey ? '있음' : '없음'} · 신뢰 ${S.trust}`);
  await narr('갈 수 있는 곳은 셋.\n방송실 마이크로 13번의 이름을 부르거나, 1층 현관 정문으로 나가거나, 교실로 돌아가 시험지에 이름을 적거나.');
  const leader = await pickLeader('마지막으로, 누가 앞장설까?');
  await explore({
    map: 'sc_hall3', arr: [[8, 5], [9, 5]], active: leader, resetCoins: false,
    goal: '방송실 마이크 / 1층 현관 정문 / 교실의 시험지 — 결말을 고르자',
    exitRule: () => 'go',
    spots: SC_SPOTS_COMMON.concat(SC_SPOTS_3F, [
      {
        map: 'sc_class', name: '책상 위 시험지', at: [[3, 4], [6, 4], [9, 4], [12, 4], [15, 4], [3, 6], [6, 6], [9, 6], [12, 6], [15, 6], [3, 8], [6, 8], [9, 8], [12, 8], [15, 8], [3, 10], [6, 10], [9, 10], [12, 10], [15, 10]],
        look: scExamSheet,
      },
      {
        map: 'sc_class', name: '교탁의 출석부', at: [[9, 2], [10, 2]],
        look: async () => { await narr('출석부의 13번 칸. 비어 있다. …이름을 적어 넣을 수 있을 것처럼.'); },
      },
      {
        map: 'sc_lobby', name: '현관 정문', at: [[9, 14], [10, 14]],
        look: scFrontDoor,
      },
      {
        map: 'sc_lobby', name: '경비실 창문', at: [[19, 8], [19, 9], [19, 10]],
        look: async () => { await narr('경비실 창문 너머, 텔레비전이 지지직거린다. 화면 속 날짜는 「2005. 11. 24」.'); },
      },
      {
        map: 'sc_lobby', name: '신발장', at: [[2, 3], [3, 3], [4, 3], [5, 3], [2, 6], [3, 6], [4, 6], [5, 6], [14, 3], [15, 3], [16, 3], [17, 3], [14, 6], [15, 6], [16, 6], [17, 6]],
        look: async () => { await narr('신발장. 모든 칸에 실내화가 들어 있다. …한 칸만, 실내화 대신 젖은 운동화가 남아 있다.\n20년째 마르지 않은 것처럼. 이름표 자리에는 「3-7」.'); },
      },
    ]),
  });
}

// 숨기: 팔척귀신의 순찰 (동상에게 경례했으면 지나간다)
async function scHide() {
  const B = N(1);
  tallAt('sc_hall3', 15, 5);
  await narr('복도 끝에 팔척귀신이 서 있다. 아까보다 더 커졌다. 머리가 천장에 닿아 꺾여 있다.');
  await say(B, '숨어야 해. 빨리!');
  const c = await choose(['청소 도구함에 함께 숨는다', '빈 교실 교탁 밑으로 들어간다', '고개를 숙이고 복도에 서 있는다'], 0, '어디에 숨을까?');
  if (c === 2) await narr('둘은 숨을 참고, 바닥만 내려다보며 복도 한가운데에 섰다.');
  else await narr(c === 0 ? '좁은 도구함 안, 대걸레 냄새 사이로 서로의 숨소리가 들린다.' : '교탁 밑. 무릎을 끌어안고, 서로의 손목을 붙잡았다.');
  tallAt('sc_hall3', 13, 5);
  shake(1);
  await narr('문틈으로 보였다. 긴 팔이 바닥에 끌린다. 걸음마다 키가 조금씩 더 자란다.\n남을 밟고 올라설 때마다 자라는 키. 이 학교의 여섯째 불가사의.');
  await say('팔척귀신', '……1등. 1등. 내가. 1등.', { kaii: true });
  tallAt('sc_hall3', 10, 5);
  if (S.flags.scSalute) {
    await narr('그림자가 바로 앞에서 멈췄다. 그때 운동장 쪽에서, 쇠와 쇠가 부딪치는 소리.\n…동상이 칼을 내리친 소리였다. 팔척귀신이 움찔하더니, 뒷걸음질로 멀어졌다.');
    tallAt(null);
    addTrust(3);
    await narr('천장을 긁는 소리가 계단 아래로 사라졌다. 주머니 속 정문 열쇠가 따뜻했다. (신뢰 +3)');
    await personaPair('relief', 'relief', 0);
    return;
  }
  await bang(2);
  if (c === 2) {
    addCorr(0, 15); addCorr(1, 15);
    await narr('얼굴 없는 머리가 둘 사이로 천천히 내려왔다. 숨결도 없는데, 차가웠다.\n「…너희는. 몇 등이야.」 (둘 다 침식 +15)');
  } else if (c === 0) {
    addCorr(0, 8); addCorr(1, 8);
    await narr('도구함 문이 덜컹, 한 번 흔들렸다. 긴 손가락이 틈으로 들어와 허공을 더듬고 나갔다. (둘 다 침식 +8)');
  } else {
    addCorr(1, 12);
    await narr(`교탁 위로 긴 팔이 내려와, 출석부를 탁 펼쳤다. 「…${B}. 결석.」\n이름이 불린 순간 ${J(B, '이', '가')} 숨을 삼켰다. (${B} 침식 +12)`);
  }
  tallAt(null);
  if (G.pendingEnding) return;
  await narr('천장을 긁는 소리가 멀어졌다. …동상이 지켜 준다는 이야기, 확인해 볼 걸 그랬다.');
  await persona(0, 'worry');
}

// 결말 1: 방송실 — 13번의 이름을 부른다
async function scBroadcast() {
  const p = G.ex ? G.ex.active : 0;
  if (!S.items.omr) {
    await narr('마이크 앞에 섰다. …하지만 부를 이름을 모른다.\n13번이라고 부르는 건, 그 애를 또 한 번 지우는 일 같았다.');
    return;
  }
  await narr('방송 장비의 스위치를 올렸다. 학교 전체의 스피커가 숨을 죽였다.');
  const names = ['한소율', '윤소율', '소율', '13번'];
  const c = await choose(names, p, '출석을 부르자 — 13번의 이름은?');
  if (c !== 0) {
    addCorr(0, 15); addCorr(1, 15);
    shake(2);
    await narr(`「…${names[c]}.」\n스피커에서 긁는 소리가 터져 나왔다. 그건 그 애의 이름이 아니었다. (둘 다 침식 +15)`);
    return;
  }
  const [a, b] = await joint(['같이 이름을 부른다', '…목소리가 나오지 않는다', '셋을 세고 숨을 맞춘 뒤 부른다', '「미안해」를 먼저 전한다'], '둘이 함께, 그 이름을 부를까?');
  if (a === 3 || b === 3) {
    await narr(`${J(N(a === 3 ? 0 : 1), '이', '가')} 마이크에 대고 작게 말했다. 「…미안해. 늦게 와서.」\n스피커 너머에서, 누군가 훌쩍이는 소리가 났다.`);
    const first = !S.flags.scSorry; S.flags.scSorry = true;
    if (a === 3 && b === 3) { if (first) addTrust(6); await narr(`두 사람의 사과가 겹쳤다. 방송실의 공기가 조금 따뜻해졌다. 이제, 이름을 부를 차례다.${first ? ' (신뢰 +6)' : ''}`); }
    else { if (first) addTrust(2); await narr(`${first ? '(신뢰 +2) ' : ''}…이름은 아직 부르지 못했다.`); }
    return;
  }
  const sync = a === 2 && b === 2;
  const together = (a === 0 || a === 2) && (b === 0 || b === 2);
  if (together) {
    if (sync) await narr('「하나, 둘, 셋.」 둘은 같은 박자에 숨을 들이마셨다.');
    const need = sync ? 52 : a === b ? 60 : 68;   // 숨을 맞추면 조금 더 쉽게, 박자가 엇갈리면 더 어렵게
    if (S.trust >= need) { await narr('「3학년 7반 13번, 한소율.」\n두 목소리가 정확히 겹쳤다.'); setEnding('sc_true'); }
    else {
      const left = S.corr[0] >= S.corr[1] ? 0 : 1;
      await narr('「3학년 7반 13번, 한소율.」\n…두 목소리가 반 박자 어긋났다. 이름 하나를 부르는 데, 이름 하나가 대신 필요했다.');
      setEnding('sc_lone', { left, how: 'call' });
    }
    return;
  }
  if (a === 1 && b === 1) { await narr('둘 다 입을 열지 못했다. 마이크에서 누군가의 숨소리만 흘러나왔다.'); return; }
  const h = a === 1 ? 0 : 1;
  addTrust(-6); addCorr(h, 10);
  await narr(`${J(N(1 - h), '이', '가')} 혼자 이름을 불렀다. 스피커가 한 사람 몫의 목소리만 받아들이고 꺼졌다.\n(${N(h)} 침식 +10, 신뢰 -6)`);
}
// 결말 2: 1층 현관 정문
async function scFrontDoor() {
  if (!S.items.gkey) { await narr('유리문에 쇠사슬과 자물쇠. 정문 열쇠가 있어야 한다.\n…열쇠는 정문을 지키는 사람이 갖고 있지 않을까.'); return; }
  await narr('정문 열쇠를 꽂자, 자물쇠가 힘없이 풀렸다. 유리문 너머로 운동장의 가로등과, 동상의 등이 보인다.\n그 사이를 허공에 멈춘 빗줄기가 촘촘히 채우고 있다.');
  if (S.items.omr) await say(N(1), '…소율이 이름, 이대로 두고 가도 될까.');
  const [a, b] = await joint(['함께 나간다', '아직 남는다', '돌아서서 학교에 꾸벅 인사하고 나간다', '운동장의 동상에게 경례하고 나간다'], '학교를 나갈까?');
  const out = (v) => v !== 1;
  if (out(a) && out(b)) {
    const bow = a === 2 && b === 2, sal = a === 3 && b === 3;
    if (bow) await narr('둘은 문턱 앞에서 돌아서서, 깜깜한 복도를 향해 꾸벅 고개를 숙였다. 「…다녀가겠습니다.」');
    if (sal) { await narr(F.scSalute ? '둘이 운동장을 향해 경례하자, 가로등 아래 동상이 칼끝을 들어 답했다.' : '둘이 운동장을 향해 경례했다. 동상은 등을 돌린 채였다.'); }
    const need = bow || (sal && F.scSalute) ? 35 : 40;
    if (S.trust >= need) { await narr('둘은 동시에 문턱을 넘었다.'); setEnding('sc_happy'); }
    else {
      const left = S.corr[0] >= S.corr[1] ? 0 : 1;
      await narr('문턱을 넘는 순간, 등 뒤에서 출석 부르는 소리. 「…13번.」\n한 사람의 발이 멈췄다.');
      setEnding('sc_lone', { left, how: 'door' });
    }
    return;
  }
  if (a === 1 && b === 1) { await narr('둘은 문을 다시 닫았다. 아직 할 일이 남은 것 같다.'); return; }
  addTrust(-5);
  await narr('한 사람은 문을 밀고, 한 사람은 손을 잡아끌었다. 유리문이 다시 닫혔다. (신뢰 -5)');
}
// 결말 3: 교실의 시험지 — 이름을 적는다
async function scExamSheet() {
  await narr('13번 자리의 책상. 시험지의 이름 칸이 비어 있다.\n「이름을 적으면 하교할 수 있습니다.」 연필이 저절로 굴러와 멈췄다.');
  const opts = ['이름을 적는다', '적지 않는다', '연필을 부러뜨린다 (침식 +6)'];
  if (S.items.omr) opts.push('「한소율」이라고 적는다');
  const [a, b] = await joint(opts, '시험지에 이름을 적을까?');
  if (a === 0 && b === 0) { await narr('둘은 나란히 앉아, 같은 시험지에 이름을 적었다.'); setEnding('sc_merry'); return; }
  if (a === 3 || b === 3) {
    if (a === 3 && b === 3) {
      if (!S.flags.scExamName) addTrust(4);
      S.flags.scExamName = true;
      await narr('둘은 이름 칸에 또박또박 적었다. 「한소율」.\n연필이 혼자 움직여 아래에 덧붙였다. 「…방송으로. 다들 듣게.」 (신뢰 +4)');
    } else await narr('한 사람이 「한」 자를 쓰다 멈췄다. 이름 칸이 연필 자국을 천천히 삼켰다. 둘이 같이 써야 할 것 같다.');
    return;
  }
  if (a === 2 || b === 2) {
    for (const i of [0, 1]) if ((i === 0 ? a : b) === 2) addCorr(i, 6);
    await narr(`뚝. 연필이 부러지자 교실의 모든 책상에서 연필 굴러가는 소리가 났다.\n새 연필이 또 하나, 이름 칸 앞에 멈췄다.${a === 2 && b === 2 ? '' : ' 다른 한 사람은 손을 거둬들였다.'}`);
    return;
  }
  if (a === 1 && b === 1) { await narr('둘은 연필을 내려놓았다. 시험지가 바스락, 혼자 뒤집혔다.'); return; }
  const w = a === 0 ? 0 : 1;
  addCorr(w, 20); addTrust(-5);
  await narr(`${J(N(w), '이', '가')} 이름의 첫 글자를 적는 순간, ${J(N(1 - w), '이', '가')} 손목을 붙잡았다.\n(${N(w)} 침식 +20, 신뢰 -5)`);
}

// 거울 앞에 남은 13번
Story.scGhost = async () => {
  if (S.items.omr) {
    await say('13번', '……그거. 내 답안지?', { kaii: true });
    await narr('긴 머리 사이로, 처음으로 얼굴이 조금 보였다. 울고 있었다.');
    await say('13번', '방송실에서… 불러 줄래? 다들 듣게. 한 번만.', { kaii: true });
    return;
  }
  if (S.flags.scGhostHint) { await say('13번', '교무실 금고… 수험번호… 나는 3학년 7반이었어.', { kaii: true }); return; }
  await say('13번', '…거울 너머. 장군님한테 가 봐.', { kaii: true });
};

// =============================================================
//  엔딩
// =============================================================
const SCHOOL_ENDING_ORDER = ['sc_true', 'sc_happy', 'sc_merry', 'sc_lone', 'sc_dead'];
const schoolCard = () => ({
  brand: '學校怪談', tile: 'k',
  stats: [`신뢰 ${S.trust}`, `단서 ${schoolClues()}/3`],
  footer: '도시괴담 · 학교괴담',
});
Object.assign(ENDINGS, {
  sc_true: {
    cls: 'e-true', label: 'TRUE END', title: () => '졸업',
    lines: () => [
      '「3학년 7반 13번, 한소율.」 두 사람의 목소리가 학교 구석구석까지 울렸다.',
      '출석부의 13번 칸에, 번지듯 이름이 떠올랐다. 시계가 째깍, 자정을 넘었다.',
      '허공에 멈춰 있던 빗방울이 일제히 떨어졌다. 학교 가득, 빗소리가 돌아왔다.',
      '복도 끝의 팔척귀신이 무너지듯 작아졌다. 남은 건 교복 차림의 남학생 하나. 「…미안해. 미안해, 소율아.」',
      '그 옆에 긴 머리의 학생이 서 있었다. 이번엔 얼굴이 보였다. 「이제 됐어. 나 먼저 하교할게.」',
      '그 애가 서 있던 자리에, 마른 붉은 꽃잎 하나가 떨어져 있었다. 앨범 속에 끼워져 있던 것과 같은.',
      '피아노가 교가의 마지막 소절까지 울리고 멎었다. 운동장의 동상이 칼을 거두었다.',
      `새벽녘, 비가 그쳤다. 경비 아저씨가 정문을 열었을 때 ${J(N(0), '과', '와')} ${J(N(1), '은', '는')} 현관에 나란히 앉아 있었다.`,
      '— 그해 졸업 앨범의 빈칸이, 이제는 비어 있지 않다.',
    ],
    fates: () => [0, 1].map((i) => S.corr[i] >= 40
      ? ['하교', '무사히 돌아왔다. 다만 가끔, 텅 빈 음악실에서 교가 반주가 들린다. 무섭지는 않다.']
      : ['하교', `무사히 돌아왔다. 다음 날 ${J(N(1 - i), '과', '와')} 4층 계단에 국화 두 송이를 놓았다.`]),
    card: schoolCard,
  },
  sc_happy: {
    cls: 'e-happy', label: 'HAPPY END', title: () => '하교',
    lines: () => [
      '정문을 나서자 차가운 빗방울이 얼굴에 떨어졌다. 비가, 다시 내리고 있었다. 동상 앞을 지날 때, 둘은 한 번 더 경례했다.',
      '뒤돌아본 학교는 불 하나 없이 캄캄했다. …3층 창문 하나만 빼고.',
      '다음 날, 민지와 태오와 수아는 아무도 둘이 학교에 남았던 걸 기억하지 못했다.',
      '대신 불가사의가 하나 늘었다. 「자정이 되면, 13번 자리에 누가 앉아 있대.」',
      '— 그 애의 이름은, 아직 아무도 부르지 않았다.',
    ],
    fates: () => [0, 1].map((i) => S.corr[i] >= 40
      ? ['탈출', '살아서 나왔다. 하지만 출석 부를 때마다, 13번에서 숨이 막힌다.']
      : ['탈출', `살아서 나왔다. ${J(N(1 - i), '과', '와')} 다시는 불가사의를 확인하지 않기로 했다.`]),
    card: schoolCard,
  },
  sc_merry: {
    cls: 'e-merry', label: 'MERRY BAD END', title: () => '영원한 야자',
    lines: () => [
      '이름을 적자, 시험지가 따뜻해졌다. 형광등이 하나둘 켜졌다.',
      '교실엔 반 아이들이 모두 앉아 있었다. 13번 자리에도, 14번 자리에도.',
      `${J(N(0), '과', '와')} ${J(N(1), '은', '는')} 옆자리에 앉아 문제를 풀었다. 시계는 11시 59분.`,
      '시험은 끝나지 않는다. 하교 종도 울리지 않는다. 창밖의 빗방울도, 끝내 떨어지지 않는다.',
      '그래도 괜찮았다. 고개를 돌리면, 언제나 옆에 있었으니까.',
    ],
    fates: () => [
      ['13번', `13번 자리의 학생이 되었다. 쉬는 시간마다 ${N(1)}에게 쪽지를 넘긴다.`],
      ['14번', `14번 자리의 학생이 되었다. 시험지 귀퉁이에 ${N(0)}의 이름을 몰래 적는다.`],
    ],
    card: schoolCard,
  },
  sc_lone: {
    cls: 'e-lone', label: 'BAD END', title: () => '빈자리',
    lines: (info) => {
      const L = N(info.left), W = N(1 - info.left);
      return [
        info.how === 'call' ? '이름은 불렸다. 하지만 목소리 하나가 비어 있었다.' : '정문은 한 사람만 내보냈다.',
        `${J(W, '은', '는')} 이슬비 내리는 새벽 운동장에, 우산도 없이 혼자 서 있었다. 돌아본 학교는 조용했다.`,
        `다음 날, 출석부를 펼친 담임이 고개를 갸웃했다. 「13번… 이름이 왜 비어 있지?」`,
        `반 아이들 누구도 ${J(L, '을', '를')} 기억하지 못했다. ${W}만 빼고.`,
        `— 자정의 교실, 13번 자리에는 이제 ${J(L, '이', '가')} 앉아 있다.`,
      ];
    },
    fates: (info) => [0, 1].map((i) => (i === info.left
      ? ['13번', '지워진 학생이 되었다. 자정마다 교가 반주를 들으며, 누군가 이름을 불러 주길 기다린다.']
      : ['홀로 하교', `혼자 돌아왔다. 매일 밤 야자가 끝나도 교실에 남아, ${N(info.left)}의 자리를 지킨다.`])),
    card: schoolCard,
  },
  sc_dead: {
    cls: 'e-dead', label: 'GAME OVER', title: () => '지워진 이름',
    lines: (info) => {
      const W = info.who != null ? N(info.who) : '', O = info.who != null ? N(1 - info.who) : '';
      return [
        `${W}의 이름이, 입 밖으로 한 글자씩 새어 나갔다.`,
        `「…누구더라?」 ${J(O, '이', '가')} 그렇게 말한 순간, ${J(W, '은', '는')} 웃었다. 거울 속 그 애처럼.`,
        '출석부에 빈칸이 하나 더 늘었다.',
        '— 학교는 오늘도, 조용히 이름을 지운다.',
      ];
    },
    fates: (info) => [0, 1].map((i) => (i === info.who
      ? ['지워짐', '이름을 잃었다. 3층 화장실 거울 속에서, 지나가는 학생에게 이름을 묻는다.']
      : ['남겨짐', `살아남았지만, 옆자리에 누가 앉아 있었는지 떠올리지 못한다.`])),
    card: schoolCard,
  },
});
Object.assign(ENDING_NAMES, {
  sc_true: 'TRUE END — 졸업', sc_happy: 'HAPPY END — 하교', sc_merry: 'MERRY BAD END — 영원한 야자',
  sc_lone: 'BAD END — 빈자리', sc_dead: 'GAME OVER — 지워진 이름',
});
Object.assign(ENDING_HINTS, {
  sc_true: '진짜 이름을, 두 목소리로.', sc_happy: '장군님께 받은 열쇠로, 함께 문턱을 넘자.', sc_merry: '비어 있는 이름 칸.',
  sc_lone: '어긋난 목소리, 어긋난 발걸음.', sc_dead: '이름을 함부로 주지 마.',
});
