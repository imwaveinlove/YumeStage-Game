'use strict';
// =============================================================
//  도시괴담 · 에피소드 1 — 학교괴담 「열세 번째 자리」
//  자정의 학교에 갇힌 두 사람. 교내 방송이 알려 주는 규칙을 지키며
//  지워진 학생 「13번」의 이름을 찾아 준다.
//  흐름: 서장(교실 탈출) → 제1장(2층 복도·음악실) → 계단 → 제2장(3층 화장실·교무실) → 제3장(종례, 결말 선택)
// =============================================================

// ---------- 등장인물 ----------
Object.assign(PALS, {
  ghost13: { k: '#0a0a0e', h: '#141418', s: '#dfe6ea', e: '#141418', c: '#3a4a6a', p: '#2a2a3a', wear: 'us', faceless: true },
  jaehee:  { k: '#0a0a0e', h: '#1c1a20', s: '#f2e6dc', e: '#3a2a24', c: '#3a4a6a', p: '#2a2a3a', wear: 'us' },
});
Object.assign(NPC_COL, { '교내 방송': '#9ad0ff', '13번': '#c8d8e8', '윤재희': '#e8f0ff', '감독 선생님': '#a8a8b8' });
Object.assign(NPC_ID_OF, { '13번': 'ghost13', '윤재희': 'jaehee' });
Object.assign(ITEM_INFO, {
  tag: ['반쪽 명찰', '「윤」 한 글자만 남은 낡은 명찰. 뒷면에 「3-7」이라고 긁혀 있다.'],
  mkey: ['교무실 열쇠', '피아노 의자 속에 있던 열쇠. 「교무실」 꼬리표가 달려 있다.'],
  gkey: ['정문 열쇠', '교무실 열쇠함에 걸려 있던 열쇠. 「현관 정문」.'],
  flower: ['하얀 국화', '4층 계단 앞에 놓여 있던 국화. 누군가 해마다 새로 갖다 놓는다. 쥐고 있으면 숨이 조금 고르게 쉬어진다.'],
  omr: ['진짜 답안지', '3학년 7반 13번 윤재희. 수리영역 만점. 20년 동안 금고에 갇혀 있었다.'],
});
const schoolClues = () => (S ? [S.items.tag, S.flags.scNote, S.items.omr].filter(Boolean).length : 0);
// 자료 수첩: 조사하면서 찾은 기록을 번호대로 적어 둔다 (진상 퍼즐 조각)
const SC_DOCS = {
  roll: '출석부의 빈 13번 칸', tag: '「윤」 반쪽 명찰', note: '피아노 의자 속 쪽지', poster: '우수자 게시판의 「커닝」 낙서',
  graffiti: '화장실 셋째 칸의 낙서', album: '졸업 앨범의 빈칸', memo: '금고 속 교무 메모',
};
const scDocCount = () => (S && S.flags.scDocs ? S.flags.scDocs.length : 0);
async function scDoc(k) {
  const F = S.flags;
  F.scDocs = F.scDocs || [];
  if (F.scDocs.includes(k)) return;
  F.scDocs.push(k);
  await narr(`【자료 ${F.scDocs.length}/${Object.keys(SC_DOCS).length}】 ${SC_DOCS[k]} — 수첩에 적어 두었다.`);
}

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

// ---------- 맵 (20×15) ----------
function scMap(fill) {
  const g = Array.from({ length: 15 }, () => Array(20).fill(fill));
  return {
    rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = c; return this; },
    set(x, y, c) { g[y][x] = c; return this; },
    rows() { return g.map((r) => r.join('')); },
  };
}
// 2학년 3반 교실
const _cls = scMap('#').rect(1, 1, 18, 11, 'k').rect(1, 12, 18, 1, 'l').rect(6, 0, 8, 1, 'h')
  .set(2, 0, 'y').set(16, 0, 'f').rect(0, 3, 1, 9, 'g').set(9, 2, 'j').set(10, 2, 'j').set(19, 2, 'P').set(19, 10, 'D');
for (const y of [4, 6, 8, 10]) for (const x of [3, 6, 9, 12, 15]) _cls.set(x, y, 'd');
MAPS.sc_class = {
  name: '2학년 3반 교실', indoor: true, rows: _cls.rows(),
  exits: [{ x: 19, y: 10, to: 'sc_hall2', arr: [[3, 4], [4, 4]] }],
  npcs: [], coins: [], items: [],
};
// 2층 복도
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
  npcs: [], coins: [], items: [], mobs: 1,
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
  .set(4, 3, 'D').set(11, 3, 'D').set(8, 3, 'f');
MAPS.sc_hall3 = {
  name: '3층 복도', rows: _h3.rows(),
  exits: [
    { x: 0, y: 5, to: 'sc_hall2', arr: [[1, 5], [1, 6]] }, { x: 0, y: 6, to: 'sc_hall2', arr: [[1, 5], [1, 6]] },
    { x: 4, y: 3, to: 'sc_toilet', arr: [[4, 13], [5, 13]] },
    { x: 11, y: 3, to: 'sc_office', arr: [[10, 13], [9, 13]] },
  ],
  npcs: [], coins: [], items: [], mobs: 1,
};
// 3층 여자화장실
const _to = scMap('#').rect(1, 1, 18, 13, 't').rect(2, 0, 6, 1, 'm').rect(11, 1, 8, 5, '#')
  .set(12, 5, 'u').set(14, 5, 'u').set(16, 5, 'u').set(4, 14, 'D');
MAPS.sc_toilet = {
  name: '3층 여자화장실', indoor: true, rows: _to.rows(),
  exits: [{ x: 4, y: 14, to: 'sc_hall3', arr: [[4, 4], [5, 4]] }],
  npcs: [
    { id: 'ghost13', x: 5, y: 2, spr: 'human', pal: 'ghost13', style: 'part55/long/', script: 'scGhost', show: () => S && S.flags.scMirror && !S.flags.scNamed },
  ],
  coins: [], items: [],
};
// 교무실
const _of = scMap('#').rect(1, 1, 18, 13, 'n').rect(7, 0, 6, 1, 'h').rect(1, 1, 3, 1, 'z').set(17, 2, 'q').set(16, 0, 'f')
  .rect(5, 5, 4, 2, 'x').rect(11, 5, 4, 2, 'x').rect(5, 9, 4, 2, 'x').rect(11, 9, 4, 2, 'x').rect(18, 6, 1, 5, 'l').set(10, 14, 'D');
MAPS.sc_office = {
  name: '교무실', indoor: true, rows: _of.rows(),
  exits: [{ x: 10, y: 14, to: 'sc_hall3', arr: [[11, 4], [10, 4]] }],
  npcs: [], coins: [], items: [], mobs: 1,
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
  sc_lobby: [[9, 10, 'down'], [11, 10, 'down']],
});

// ---------- 교내 방송 ----------
const SC_RULES = [
  '하나. 시험 중에는 자리를 이탈하지 마십시오.',
  '둘. 복도에서 실내화 소리가 들리면, 멈추지 말고 걸으십시오.',
  '셋. 계단은 소리 내어 세지 마십시오.',
  '넷. 누군가 이름을 물으면, 자기 이름을 말하지 마십시오.',
  '다섯. 종이 세 번 울리면, 교실로 돌아오십시오.',
];
async function chime(n = 1) {
  for (let i = 0; i < n; i++) await narr('딩— 동— 댕— 동—');
}

// =============================================================
//  본편
// =============================================================
async function schoolStory() {
  await scPrologue(); if (G.pendingEnding) return;
  await scChapter1(); if (G.pendingEnding) return;
  await scStairs(); if (G.pendingEnding) return;
  await scChapter2(); if (G.pendingEnding) return;
  await scChapter3();
}

// -------------------------------------------------------------
//  서장 — 끝나지 않는 야자 (교실 탈출: 답안 4자리 3433)
// -------------------------------------------------------------
async function scPrologue() {
  const A = N(0), B = N(1), F = S.flags;
  scene('sc_class', { dusk: true });
  await chapter('도시괴담 · 에피소드 1', '학교괴담 — 열세 번째 자리');
  await narr('……꿈을 꾸었다.\n비가 오는 11월. 젖은 실내화가 계단을 오른다. 한 칸, 또 한 칸.');
  await say('???', '내가 안 했어. …정말로, 내가 안 했어.');
  await narr('손에 쥔 답안지가 빗물에 번진다. 아래층에서 웃음소리가 올라왔다가, 끊겼다.\n계단 끝까지 아무도 따라오지 않았다. 아무도 그 애의 이름을 부르지 않았다.');
  await say('???', '……억울해.');
  await narr('야간자율학습. 문제집 위로 고개가 자꾸만 떨어졌다.\n……눈을 떴을 때, 교실의 형광등은 모두 꺼져 있었다.');
  await persona(0, 'wake');
  await persona(1, 'scare');
  await say(B, '…몇 시야? 다들 어디 갔어?');
  await narr('칠판 위 시계는 11시 59분. 초침이 움직이지 않는다.\n복도 쪽 창문 너머는, 비상구 표시등만 초록색으로 번져 있다.');
  await chime(1);
  await say('교내 방송', '…지금부터, 모의고사 1교시를 시작하겠습니다.');
  await say('교내 방송', '응시자는 답안지를 작성하십시오. 시험이 끝날 때까지, 아무도 하교할 수 없습니다.');
  await say('교내 방송', '시험 중 유의 사항을 안내합니다.');
  for (const r of SC_RULES) await say('교내 방송', r);
  await say('교내 방송', '……그럼, 행운을 빕니다. 13번 학생도.');
  await bang(3);
  await narr('쾅, 쾅, 쾅.\n누군가 교실 앞문을 밖에서 두드렸다. 문틈으로 실내화 한 짝이 보였다가, 사라졌다.');
  await say(B, '13번…? 우리 반 13번이 누구였더라.');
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
          else { F.scPaper = true; await narr('책상마다 똑같은 시험지가 한 장씩 놓여 있다.\n아까까지 풀던 문제집은 어디에도 없다.'); }
          await narr('【모의고사 1교시 — 영역: 우리 반】\n1. 지금 시계가 가리키는 시각은?\n　① 10:00 ② 11:00 ③ 11:59 ④ 12:00 ⑤ 12:13');
          await narr('2. 우리 반 출석부에서 이름이 없는 번호는?\n　① 3 ② 7 ③ 12 ④ 13 ⑤ 25\n3. 칠판의 「떠든 사람」은 몇 명인가?\n　① 0 ② 1 ③ 2 ④ 3 ⑤ 4');
          await narr('4. 창문에 비친 사람은 몇 명인가?\n　① 1 ② 2 ③ 3 ④ 4 ⑤ 5\n\n※ 답안은 번호로 뒷문에 제출하시오.');
          if (!F.scPaperTalk) { F.scPaperTalk = true; await say(B, '…답을 번호로 내라는 거네. 교실 안에 답이 있나 봐.'); }
        },
      },
      {
        map: 'sc_class', name: '벽시계', at: [[2, 0]],
        look: async () => { await narr('바늘이 11시 59분에서 멈춰 있다.\n건전지를 갈아도 소용없을 것 같은, 그런 멈춤이다.'); },
      },
      {
        map: 'sc_class', name: '칠판', at: [[6, 0], [7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0]],
        look: async () => {
          await narr(`칠판 구석에 분필로 적힌 글씨.\n「떠든 사람: ${A}, ${B}」`);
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
          await narr('까만 창문에 교실 안이 비친다.\n책상들, 꺼진 형광등, 그리고 나란히 선 두 사람.');
          await narr('……그리고 그 뒤 13번 자리에 앉아 있는, 한 사람.\n돌아보면, 아무도 없다.');
          if (!F.scWindow) { F.scWindow = true; blood(1); shake(2); addCorr(0, 2); addCorr(1, 2); await persona(1, 'scare'); await narr('(둘 다 침식 +2)'); }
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
          await narr('【반쪽 명찰 획득】 「윤」 한 글자만 남은 명찰. 뒷면에 「3-7」이라고 긁혀 있다.');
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
          if (!S.flags.scFrontKnock) { S.flags.scFrontKnock = true; await bang(2); await narr('…문 너머에서 똑같이 두 번, 문을 밀었다.'); }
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
//  제1장 — 자정의 복도 (2층 · 음악실 피아노: 미 솔 도 라)
// -------------------------------------------------------------
const SC_NOTES = ['도', '레', '미', '파', '솔', '라', '시'];
async function scChapter1() {
  const A = N(0), B = N(1), F = S.flags;
  scene('sc_hall2', { night: true });
  await chapter('제1장', '자정의 복도');
  await bang(2);
  await narr('등 뒤에서 교실 문이 저절로 닫혔다.\n복도는 끝이 보이지 않을 만큼 길었다.\n그때, 어디선가 피아노 소리가 들려왔다. 같은 소절이 몇 번이고 끊겼다가 다시 시작된다.');
  await say(B, '…음악실 쪽이야.');
  await persona(0, 'scare');
  await narr('멀리서 실내화 끄는 소리. 탁, 탁, 탁.\n규칙 둘 — 실내화 소리가 들리면, 멈추지 말고 걸을 것.');
  await say(B, fillAddr('이번엔 내가 앞장설게. {o}, 바로 뒤에 붙어.', 1, 0));
  await narr(`【탐색】 ${J(B, '이', '가')} 걸어 다닙니다. 복도의 검은 그림자(실내화 소리)에 닿으면 침식이 오릅니다.`);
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
            await narr('【교무실 열쇠 획득】\n쪽지: 「3-7 재희에게. 교가 반주 고마워. 다음 조회 때도 부탁해! — 반 친구들」');
            await say(B, '재희… 3학년 7반.');
            await persona(0, 'solve');
            updateHUD();
            await scDoc('note');
            return;
          }
          addCorr(0, 4); addCorr(1, 4);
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
      await narr('그 옆, 신문부가 만든 낡은 포스터. 「우리 학교 7대 괴담」\n…대부분 찢겨 나가고 셋만 남았다.\n「음악실의 반주」 「열세 번째 계단」 「3층 화장실 셋째 칸」');
    },
  },
  {
    map: 'sc_hall2', name: '복도 시계', at: [[15, 3]],
    look: async () => { await narr('복도 시계도 11시 59분. 학교 전체가 1분 앞에서 멈춰 있다.'); },
  },
  {
    map: 'sc_hall3', name: '3층 게시판', at: [[8, 3]],
    look: async () => {
      await narr('「2005학년도 11월 전국 모의고사 — 성적 우수자」\n1등 칸의 이름 위에 누군가 매직으로 덧쓴 글씨. 「커닝」');
      await narr('그 아래 작게 연필 글씨. 「아니야」');
      await scDoc('poster');
    },
  },
  {
    map: 'sc_hall3', name: '4층 계단', at: [[19, 5], [19, 6]],
    look: async () => {
      await narr('4층으로 올라가는 계단. 노란 출입 금지 테이프가 몇 겹이나 감겨 있다.');
      if (S.items.flower) { await narr('계단 첫 칸, 국화가 놓여 있던 자리에 물기만 남아 있다.'); return; }
      await narr('계단 첫 칸에 하얀 국화 한 송이. 꺾은 지 얼마 안 된 것처럼 싱싱하다.\n…20년 전에 닫힌 계단인데.');
      if (!S.flags.scFlower) { S.flags.scFlower = true; await persona(1, 'worry'); }
      const c = await menu(['국화를 집어 든다', '그대로 둔다'], '4층 계단');
      if (c !== 0) return;
      S.items.flower = true;
      updateHUD();
      await narr('【하얀 국화 획득】 줄기가 차갑다. 그런데 쥐고 있으니 이상하게 숨이 고르게 쉬어진다.');
      await narr('테이프 너머 어두운 계단 위에서, 쉰 목소리가 내려왔다.');
      await say('???', '…그 꽃, 버리지 마라. 그 선생은 아직 교무실에 있어.');
      await narr('올려다보자 계단참에 손전등 불빛이 잠깐 비쳤다가 꺼졌다. 발소리는 들리지 않았다.');
      await say(N(0), '…방금 누구야? 사람… 맞아?');
    },
  },
];

// 계단: 규칙 셋 — 소리 내어 세지 말 것
async function scStairs() {
  const A = N(0), B = N(1), F = S.flags;
  scene('sc_hall2', { night: true });
  await narr('3층으로 올라가는 계단. 발밑이 보이지 않을 만큼 어둡다.\n…하나, 둘. 저도 모르게 입속으로 세고 싶어진다.');
  const [a, b] = await joint(['소리 내어 계단을 센다', '입을 다물고 오른다'], '규칙 셋 — 계단은 소리 내어 세지 말 것');
  if (a === 1 && b === 1) {
    addTrust(3);
    await narr('둘은 서로의 손을 꼭 쥐고 말없이 올랐다.\n뒤에서 누군가 대신 세는 소리가 들렸다. 「…열둘. 열셋.」 (신뢰 +3)');
    return;
  }
  for (const i of [0, 1]) {
    if ((i === 0 ? a : b) !== 0) continue;
    await bang(1, '쿵');
    addCorr(i, 12);
    await narr(`「…열, 열하나, 열둘—」\n${J(N(i), '이', '가')} 센 열세 번째 계단은, 있을 리 없는 계단이었다.\n차가운 손이 발목을 붙잡았다가 놓았다. (${N(i)} 침식 +12)`);
  }
  if (a !== b) addTrust(-2);
  await persona(a === 0 ? 1 : 0, 'worry');
}

// -------------------------------------------------------------
//  제2장 — 3층 (화장실 거울 · 교무실 금고 3713)
// -------------------------------------------------------------
async function scChapter2() {
  const A = N(0), B = N(1), F = S.flags;
  scene('sc_hall3', { night: true });
  await chapter('제2장', '3층');
  await narr('계단을 다 오르는 순간, 눈앞이 하얗게 번졌다. ……또 꿈이다.');
  await narr('형광등이 켜진 교무실. 빨간 펜을 쥔 어른의 손이 두 장의 답안지를 나란히 놓는다.\n한 장의 이름 칸을 지우고, 다른 이름을 적는다. 익숙한 손놀림이다.');
  await say('감독 선생님', '1등은 바뀌면 안 돼. 그 집 아이는 피아노나 치면 되잖아.');
  await narr('문틈으로 그걸 본 학생이 있었다. 하지만 다음 날 아무 말도 하지 않았다.\n…정신을 차리자, 둘은 3층 계단참에 서 있었다.');
  await narr('3층 복도. 2층보다 공기가 차갑다.\n화장실 쪽에서 물 떨어지는 소리가 규칙적으로 들린다.');
  await say(A, fillAddr('교무실 열쇠도 있으니까… 재희라는 사람에 대해 알아보자. {o}, 이번엔 내가 앞장설게.', 0, 1));
  await persona(1, 'agree');
  await explore({
    map: 'sc_hall3', arr: [[1, 5], [1, 6]], active: 0, dir: 'right', resetCoins: false,
    goal: '3층을 조사하자 · 교무실의 금고 · 화장실 셋째 칸',
    done: () => F.scSafe,
    exitRule: (to) => {
      if (to === 'sc_office') return S.items.mkey ? 'go' : '교무실 문이 잠겨 있다.';
      if (to === 'sc_hall2') return S.items.gkey ? 'end' : '아직 아래로 내려갈 이유가 없다. (교무실에 정문 열쇠가 있을지도)';
      return 'go';
    },
    spots: SC_SPOTS_COMMON.concat(SC_SPOTS_3F),
  });
}

const SC_SPOTS_3F = [
  {
    map: 'sc_toilet', name: '거울', at: [[2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    look: async () => {
      const F = S.flags;
      if (F.scMirror) { await narr(F.scNamed ? '거울에는 두 사람만 비친다.' : '거울 속, 긴 머리의 학생이 고개를 숙이고 서 있다. 돌아보면… 바로 뒤에 있다.'); return; }
      F.scMirror = true;
      const p = G.ex ? G.ex.active : 0;
      await narr('금이 간 거울. 두 사람의 얼굴이 비친다.\n…그리고 그 사이로, 교복을 입은 긴 머리의 학생이 천천히 고개를 든다.');
      await bang(1, '쨍');
      blood(1);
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
      await narr('물방울 소리가 멈췄다. 거울 앞에, 그 학생이 그대로 서 있다.');
    },
  },
  {
    map: 'sc_toilet', name: '셋째 칸', at: [[16, 5]],
    look: async () => {
      await narr('셋째 칸 문 안쪽이 낙서로 빼곡하다. 오래된 볼펜 자국.');
      await narr('「3-7 13번 커닝해서 1등 했대」\n「재희 걔? 피아노 치는 애?」\n「선생님이 답안지 바꾸는 거 내가 봤어. 근데 아무도 안 믿어 줌」');
      await narr('「2005. 11. 모의고사 다음 날 — 4층 계단」\n그 뒤로는 아무것도 적혀 있지 않다.');
      if (!S.flags.scGraffiti) { S.flags.scGraffiti = true; await persona(0, 'worry'); await say(N(1), '…3학년 7반 13번. 재희.'); }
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
  {
    map: 'sc_office', name: '교무실 칠판', at: [[7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [12, 0]],
    look: async () => {
      await narr('교무실 칠판. 20년 전 날짜가 그대로 남아 있다. 「2005. 11. 모의고사 감독 배정」');
      await narr('「※ 수험번호 = 학년 · 반 · 번호 (4자리)\n　예) 2학년 3반 5번 → 2305」');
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
        await narr('철컥— 금고 문이 열렸다. 안에는 누렇게 바랜 답안지 두 장과 메모 한 장.');
        await narr('한 장: 「3학년 7반 13번 윤재희 — 수리영역 100점」 단정한 글씨.\n다른 한 장: 같은 이름, 0점. 하지만 이름 칸의 글씨체가 전혀 다르다.');
        await narr('메모: 「1등은 바뀌면 안 된다. 윤재희 부정행위 처리. 생활기록부 정정.」\n…누군가 답안지를 바꿔치기했다. 그리고 재희를 지웠다.');
        await narr('【진짜 답안지 획득】 「윤재희」. 13번의 이름을 찾았다.');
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
    map: 'sc_office', name: '열쇠함', at: [[16, 0]],
    look: async () => {
      if (S.items.gkey) { await narr('열쇠함. 「현관 정문」 고리가 비어 있다.'); return; }
      await narr('벽의 열쇠함. 대부분 비었지만, 「현관 정문」 열쇠 하나가 걸려 있다.');
      const c = await menu(['정문 열쇠를 챙긴다', '그만둔다'], '열쇠함');
      if (c !== 0) return;
      S.items.gkey = true;
      await narr('【정문 열쇠 획득】 1층 현관의 정문을 열 수 있을 것 같다.');
    },
  },
  {
    map: 'sc_office', name: '졸업 앨범', at: [[18, 6], [18, 7], [18, 8], [18, 9], [18, 10]],
    look: async () => {
      await narr('책장에 졸업 앨범이 연도별로 꽂혀 있다. 「2006년 졸업」 앨범의 3학년 7반 페이지.');
      await narr('12번과 14번 사이, 사진 한 칸이 비어 있다. 이름 칸에는 수정액 자국.\n…긁어 보면 「윤」의 받침이 살짝 비친다.');
      await scDoc('album');
    },
  },
  {
    map: 'sc_office', name: '선생님 책상', at: [[5, 5], [6, 5], [7, 5], [8, 5], [11, 5], [12, 5], [13, 5], [14, 5], [5, 9], [6, 9], [7, 9], [8, 9], [11, 9], [12, 9], [13, 9], [14, 9], [5, 6], [6, 6], [7, 6], [8, 6], [11, 6], [12, 6], [13, 6], [14, 6], [5, 10], [6, 10], [7, 10], [8, 10], [11, 10], [12, 10], [13, 10], [14, 10]],
    look: async () => { await narr('채점하다 만 시험지 더미. 빨간 펜이 아직 따뜻하다.\n…방금 전까지 누가 여기 앉아 있었다.'); },
  },
  {
    map: 'sc_office', name: '방송 장비', at: [[1, 1], [2, 1], [3, 1]],
    look: async () => {
      if (S.flags.scFinal) return scBroadcast();
      await narr('교내 방송 장비. 빨간 불이 깜빡인다. 마이크 스위치는 켜져 있다.\n…지금 학교에 울리는 방송은, 여기서 나가는 게 아니다.');
    },
  },
];

// -------------------------------------------------------------
//  제3장 — 종례 (결말 선택)
// -------------------------------------------------------------
async function scChapter3() {
  const A = N(0), B = N(1), F = S.flags;
  scene('sc_hall3', { night: true });
  await chapter('제3장', '종례');
  await chime(3);
  await bang(3);
  await narr('쾅! 쾅! 쾅!\n학교의 모든 교실 문이 한꺼번에 닫혔다. 창문마다 손바닥 자국이 번졌다.');
  blood(2);
  await say('교내 방송', '종례 시간입니다. 모든 학생은 교실로 돌아오십시오.');
  await say('교내 방송', '……출석을 부르겠습니다. 1번. 2번. 3번……');
  await narr('출석 부르는 소리가 13번 앞에서 멈췄다. 그리고 다시 처음부터.\n복도 끝에서, 실내화 소리가 하나 더 늘었다.');
  await scHide();
  if (G.pendingEnding) return;
  await say(B, '규칙 다섯… 종이 세 번 울리면 교실로 돌아오라고 했지.');
  await sync('어떻게 할까?', ['"끝까지 같이 가자."', '"…일단 살고 보자."'],
    '둘의 대답이 겹쳤다. 맞잡은 손에 힘이 들어갔다.', '엇갈린 대답. 손끝이 잠깐 떨어졌다가, 다시 닿았다.', 6, 3);
  await personaPair('night', 'night', 1);
  F.scFinal = true;
  await narr(`[현재] 단서 ${schoolClues()}/3 · 자료 ${scDocCount()}/${Object.keys(SC_DOCS).length} · 정문 열쇠 ${S.items.gkey ? '있음' : '없음'} · 신뢰 ${S.trust}`);
  await narr('갈 수 있는 곳은 셋.\n교무실 방송 장비로 13번의 이름을 부르거나, 1층 현관 정문으로 나가거나, 교실로 돌아가 시험지에 이름을 적거나.');
  const leader = await pickLeader('마지막으로, 누가 앞장설까?');
  await explore({
    map: 'sc_hall3', arr: [[8, 5], [9, 5]], active: leader, resetCoins: false,
    goal: '교무실 방송 / 1층 현관 정문 / 교실의 시험지 — 결말을 고르자',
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
        look: async () => { await narr('신발장. 모든 칸에 실내화가 들어 있다. …한 칸만, 실내화 대신 운동화가 남아 있다.'); },
      },
    ]),
  });
}

// 숨기: 감독 선생님의 순찰 (국화를 가졌으면 지나간다)
async function scHide() {
  const A = N(0), B = N(1);
  await narr('또각. 또각. 또각.\n실내화가 아니다. 구두 소리. 교무실 쪽에서 무언가 다가온다.');
  await say(B, '숨어야 해. 빨리!');
  const c = await choose(['청소 도구함에 함께 숨는다', '빈 교실 교탁 밑으로 들어간다', '복도에 그대로 서 있는다'], 0, '어디에 숨을까?');
  if (c === 2) {
    await narr('둘은 숨을 참고 복도 한가운데에 섰다.');
  } else {
    await narr(c === 0 ? '좁은 도구함 안, 대걸레 냄새 사이로 서로의 숨소리가 들린다.' : '교탁 밑. 무릎을 끌어안고, 서로의 손목을 붙잡았다.');
  }
  await narr('문틈으로 보였다. 천장에 머리가 닿을 만큼 길쭉한 그림자.\n출석부를 끼고, 빨간 펜을 쥔 채, 고개를 이쪽저쪽으로 꺾으며 걷는다.');
  await say('감독 선생님', '……1등은. 바뀌면. 안 돼.');
  shake(1);
  if (S.items.flower) {
    await narr('그림자가 바로 앞에서 멈췄다. 킁, 하고 냄새를 맡는 소리.\n…국화 냄새. 그림자는 무언가에 덴 것처럼 몸을 움찔하더니, 뒷걸음질로 멀어졌다.');
    await say('감독 선생님', '……그 꽃. 치워. 치우라고 했잖아.', { kaii: true });
    addTrust(3);
    await narr('구두 소리가 계단 아래로 사라졌다. 손 안의 국화 잎이 한 장 떨어졌다. (신뢰 +3)');
    await personaPair('relief', 'relief', 0);
    return;
  }
  await bang(2);
  if (c === 2) {
    addCorr(0, 15); addCorr(1, 15);
    await narr('그림자의 고개가 직각으로 꺾여 둘을 내려다보았다.\n빨간 펜이 이마를 긋고 지나갔다. 「…오답.」 (둘 다 침식 +15)');
  } else if (c === 0) {
    addCorr(0, 8); addCorr(1, 8);
    await narr('도구함 문이 덜컹, 한 번 흔들렸다. 빨간 펜 끝이 틈으로 들어와 허공을 긁고 나갔다. (둘 다 침식 +8)');
  } else {
    addCorr(1, 12);
    await narr(`교탁 위로 출석부가 탁, 놓였다. 「…${B}. 결석.」\n이름이 불린 순간 ${J(B, '이', '가')} 숨을 삼켰다. (${B} 침식 +12)`);
  }
  if (G.pendingEnding) return;
  await narr('구두 소리가 멀어졌다. …국화라도 있었다면 달랐을까.');
  await persona(0, 'worry');
}

// 결말 1: 교무실 방송 — 13번의 이름을 부른다
async function scBroadcast() {
  const F = S.flags, p = G.ex ? G.ex.active : 0;
  if (!S.items.omr) {
    await narr('마이크 앞에 섰다. …하지만 부를 이름을 모른다.\n13번이라고 부르는 건, 그 애를 또 한 번 지우는 일 같았다.');
    return;
  }
  await narr('방송 장비의 스위치를 올렸다. 학교 전체의 스피커가 숨을 죽였다.');
  const names = ['윤재희', '한재희', '재희', '13번'];
  const c = await choose(names, p, '출석을 부르자 — 13번의 이름은?');
  if (c !== 0) {
    addCorr(0, 15); addCorr(1, 15);
    await narr(`「…${names[c]}.」\n스피커에서 긁는 소리가 터져 나왔다. 그건 그 애의 이름이 아니었다. (둘 다 침식 +15)`);
    return;
  }
  const [a, b] = await joint(['같이 이름을 부른다', '…목소리가 나오지 않는다'], '둘이 함께, 그 이름을 부를까?');
  if (a === 0 && b === 0) {
    if (S.trust >= 60) { await narr('「3학년 7반 13번, 윤재희.」\n두 목소리가 정확히 겹쳤다.'); setEnding('sc_true'); }
    else {
      const left = S.corr[0] >= S.corr[1] ? 0 : 1;
      await narr('「3학년 7반 13번, 윤재희.」\n…두 목소리가 반 박자 어긋났다. 이름 하나를 부르는 데, 이름 하나가 대신 필요했다.');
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
  if (!S.items.gkey) { await narr('유리문에 쇠사슬과 자물쇠. 정문 열쇠가 있어야 한다. (교무실 열쇠함)'); return; }
  await narr('정문 열쇠를 꽂자, 자물쇠가 힘없이 풀렸다. 유리문 너머로 운동장의 가로등이 보인다.');
  if (S.items.omr) await say(N(1), '…재희 이름, 이대로 두고 가도 될까.');
  const [a, b] = await joint(['함께 나간다', '아직 남는다'], '학교를 나갈까?');
  if (a === 0 && b === 0) {
    if (S.trust >= 40) { await narr('둘은 동시에 문턱을 넘었다.'); setEnding('sc_happy'); }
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
  const [a, b] = await joint(['이름을 적는다', '적지 않는다'], '시험지에 이름을 적을까?');
  if (a === 0 && b === 0) { await narr('둘은 나란히 앉아, 같은 시험지에 이름을 적었다.'); setEnding('sc_merry'); return; }
  if (a === 1 && b === 1) { await narr('둘은 연필을 내려놓았다. 시험지가 바스락, 혼자 뒤집혔다.'); return; }
  const w = a === 0 ? 0 : 1;
  addCorr(w, 20); addTrust(-5);
  await narr(`${J(N(w), '이', '가')} 이름의 첫 글자를 적는 순간, ${J(N(1 - w), '이', '가')} 손목을 붙잡았다.\n(${N(w)} 침식 +20, 신뢰 -5)`);
}

// 거울 앞에 남은 13번
Story.scGhost = async (p) => {
  if (S.items.omr) {
    await say('13번', '……그거. 내 답안지?', { kaii: true });
    await narr('긴 머리 사이로, 처음으로 얼굴이 조금 보였다. 울고 있었다.');
    await say('13번', '방송실에서… 불러 줄래? 다들 듣게. 한 번만.', { kaii: true });
    return;
  }
  await say('13번', S.flags.scGhostHint ? '교무실 금고… 수험번호… 나는 3학년 7반이었어.' : '…', { kaii: true });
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
      '「3학년 7반 13번, 윤재희.」 두 사람의 목소리가 학교 구석구석까지 울렸다.',
      '출석부의 13번 칸에, 번지듯 이름이 떠올랐다. 시계가 째깍, 자정을 넘었다.',
      '복도 끝에 교복 차림의 학생이 서 있었다. 이번엔 얼굴이 보였다. 웃고 있었다.',
      '「고마워. 이제 하교할게.」 피아노가 교가의 마지막 소절까지 울리고 멎었다.',
      '교무실 쪽에서 빨간 펜이 툭, 부러지는 소리가 났다. 구두 소리는 다시 들리지 않았다.',
      `새벽, 경비 아저씨가 정문을 열었을 때 ${J(N(0), '과', '와')} ${J(N(1), '은', '는')} 현관에 나란히 앉아 있었다.`,
      '— 그해 졸업 앨범의 빈칸이, 이제는 비어 있지 않다.',
    ],
    fates: () => [0, 1].map((i) => S.corr[i] >= 40
      ? ['하교', '무사히 돌아왔다. 다만 가끔, 텅 빈 음악실에서 교가 반주가 들린다. 무섭지는 않다.']
      : ['하교', `무사히 돌아왔다. 다음 날 ${J(N(1 - i), '과', '와')} 4층 계단에 새 국화를 놓았다.`]),
    card: schoolCard,
  },
  sc_happy: {
    cls: 'e-happy', label: 'HAPPY END', title: () => '하교',
    lines: () => [
      '정문을 나서자 차가운 밤공기가 폐 깊숙이 들어왔다.',
      '뒤돌아본 학교는 불 하나 없이 캄캄했다. …3층 창문 하나만 빼고.',
      '다음 날, 반 아이들은 아무도 야자 시간에 둘이 사라졌던 걸 기억하지 못했다.',
      '대신 학교 괴담이 하나 늘었다. 「자정이 되면, 13번 자리에 누가 앉아 있대.」',
      '— 그 애의 이름은, 아직 아무도 모른다.',
    ],
    fates: () => [0, 1].map((i) => S.corr[i] >= 40
      ? ['탈출', '살아서 나왔다. 하지만 출석 부를 때마다, 13번에서 숨이 막힌다.']
      : ['탈출', `살아서 나왔다. ${J(N(1 - i), '과', '와')} 다시는 야자 시간에 졸지 않기로 했다.`]),
    card: schoolCard,
  },
  sc_merry: {
    cls: 'e-merry', label: 'MERRY BAD END', title: () => '영원한 야자',
    lines: () => [
      '이름을 적자, 시험지가 따뜻해졌다. 형광등이 하나둘 켜졌다.',
      '교실엔 반 아이들이 모두 앉아 있었다. 13번 자리에도, 14번 자리에도.',
      `${J(N(0), '과', '와')} ${J(N(1), '은', '는')} 옆자리에 앉아 문제를 풀었다. 시계는 11시 59분.`,
      '시험은 끝나지 않는다. 하교 종도 울리지 않는다.',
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
        `${J(W, '은', '는')} 새벽의 운동장에 혼자 서 있었다. 돌아본 학교는 조용했다.`,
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
  sc_true: '진짜 이름을, 두 목소리로.', sc_happy: '정문 열쇠와 함께, 문턱을 넘자.', sc_merry: '비어 있는 이름 칸.',
  sc_lone: '어긋난 목소리, 어긋난 발걸음.', sc_dead: '이름을 함부로 주지 마.',
});
