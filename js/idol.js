'use strict';
// =============================================================
//  꿈의 무대 (YUME STAGE) — 둘이 한 팀으로 아이돌 서바이벌 배틀
//  예선 → 준결승 → 결승. 라운드마다 대기실 준비(탐색) → 콘셉트(함께 선택)
//  → 상대 팀 무대 → 우리 무대(리듬, 조작자 한 명) → 점수 비교
// =============================================================

// ---------- 등장인물 팔레트 ----------
Object.assign(PALS, {
  mc:      { k: '#0a0a0e', h: '#e8c050', s: '#ffe3c8', e: '#5a3a20', c: '#e8e4f0', p: '#2a2a3a', wear: 'jk' },
  coach:   { k: '#0a0a0e', h: '#2a2a32', s: '#f6d6b6', e: '#2a1a14', c: '#3a8a5a', p: '#2a2a3a', wear: 'cp' },
  stylist: { k: '#0a0a0e', h: '#e888b0', s: '#ffe3c8', e: '#8a4ad0', c: '#2a2a32', p: '#2a2a3a', wear: 'dr' },
  petal1:  { k: '#0a0a0e', h: '#f0a0c0', s: '#ffe3c8', e: '#d04878', c: '#ffb0d0', p: '#2a2a3a', wear: 'dr' },
  petal2:  { k: '#0a0a0e', h: '#f8e0a0', s: '#ffe3c8', e: '#3aa060', c: '#ffd0e0', p: '#2a2a3a', wear: 'dr' },
  moon1:   { k: '#0a0a0e', h: '#1a1a22', s: '#ffe3c8', e: '#d03030', c: '#22202a', p: '#2a2a3a', wear: 'jk' },
  moon2:   { k: '#0a0a0e', h: '#c8c8d8', s: '#ffe3c8', e: '#6a5ad0', c: '#2a2630', p: '#2a2a3a', wear: 'jk' },
  astra1:  { k: '#0a0a0e', h: '#f0f0f8', s: '#ffe3c8', e: '#3a7ae0', c: '#f0ece0', p: '#2a2a3a', wear: 'jk' },
  astra2:  { k: '#0a0a0e', h: '#e0b850', s: '#ffe3c8', e: '#e0b030', c: '#f4e8c0', p: '#2a2a3a', wear: 'dr' },
});
Object.assign(NPC_COL, {
  'MC 하루': '#ffe08a', '도 코치': '#8ae0a8', '스타일리스트 미나': '#ff9ad0',
  '페탈스 봄이': '#ffb0d0', '페탈스 하랑': '#ffe0a0', '블랙문 렌': '#ff7a7a', '블랙문 시안': '#b8a8ff',
  '아스트라 노엘': '#a8d0ff', '아스트라 세라': '#ffe08a',
});
Object.assign(NPC_ID_OF, {
  'MC 하루': 'mc', '도 코치': 'coach', '스타일리스트 미나': 'stylist',
  '페탈스 봄이': 'petal1', '페탈스 하랑': 'petal2', '블랙문 렌': 'moon1', '블랙문 시안': 'moon2',
  '아스트라 노엘': 'astra1', '아스트라 세라': 'astra2',
});

// 캐릭터 만들기의 「주변 인물」 탭에서 바꿀 수 있는 사람들
NPC_EDIT.idol = [
  { name: 'MC 하루', short: '하루', pal: 'mc', style: 'short55' },
  { name: '도 코치', pal: 'coach', style: 'short55' },
  { name: '스타일리스트 미나', short: '미나', pal: 'stylist', style: 'braid' },
];

// ---------- 맵 ----------
// 대기실: 연말 시상식 「드림 어워즈」 백스테이지. 파스텔 벽, 별 전구, 전구 거울, 꽃다발
WALK.add('F'); WALK.add('_'); WALK.add('3'); WALK.add('4'); WALK.add('!');
Object.assign(EXTRA_TILES, {
  1: ({ Rc, P, v, th, T }) => {   // 벽 (줄무늬 + 작은 장식)
    Rc(0, 0, 16, 16, T.wall);
    for (let x = 0; x < 16; x += 4) Rc(x, 0, 2, 16, T.wall2);
    Rc(0, 13, 16, 3, T.base); Rc(0, 13, 16, 1, T.hi);
    if (th === 'award') Rc(0, 11, 16, 1, '#6a5c30');
    if (v !== 1) return;
    if (th === 'summer') { Rc(6, 4, 4, 4, '#ffd23c'); P(7, 5, '#fff6c0'); P(8, 6, '#fff6c0'); P(7, 6, '#ffffff'); }   // 레몬 조각
    else if (th === 'award') { P(7, 4, T.star); P(6, 5, T.star); P(8, 5, T.star); P(7, 6, T.star); P(7, 5, '#ffffff'); }
    else { P(7, 5, '#ffd36e'); P(6, 6, '#ffd36e'); P(8, 6, '#ffd36e'); P(7, 7, '#ffd36e'); P(7, 6, '#fff6c8'); }
  },
  2: ({ Rc, P, f, T }) => {   // 전구 줄이 걸린 벽
    Rc(0, 0, 16, 16, T.wall);
    for (let x = 0; x < 16; x += 4) Rc(x, 0, 2, 16, T.wall2);
    Rc(0, 13, 16, 3, T.base); Rc(0, 13, 16, 1, T.hi);
    for (let x = 0; x < 16; x++) P(x, 3 + Math.round(Math.sin(x / 2.5) * 1.5), T.string);
    [2, 7, 12].forEach((x, k) => {
      const on = (f + k) % 2 === 0;
      const y = 5 + Math.round(Math.sin(x / 2.5) * 1.5);
      Rc(x, y, 2, 2, on ? T.bulbs[k % 4] : T.bulbOff);
      if (on) { P(x - 1, y, '#ffffff'); P(x + 2, y + 1, '#ffffff'); }
    });
  },
  3: ({ Rc, P, v, th, T }) => {   // 바닥
    if (th === 'award') {   // 검은 대리석
      Rc(0, 0, 16, 16, '#18181c'); Rc(0, 0, 8, 8, '#1f1f25'); Rc(8, 8, 8, 8, '#1f1f25');
      Rc(0, 15, 16, 1, '#2e2e36'); Rc(15, 0, 1, 16, '#2e2e36');
      if (v === 1) { P(3, 5, '#3a3a44'); P(4, 6, '#3a3a44'); P(5, 6, '#3a3a44'); }
      if (v === 2) { P(3, 3, '#ffffff'); P(11, 11, '#8a8a94'); }
      return;
    }
    Rc(0, 0, 16, 16, T.fa); Rc(0, 0, 8, 8, T.fb); Rc(8, 8, 8, 8, T.fb);
    Rc(0, 15, 16, 1, T.fl);
    if (v === 2) { Rc(3, 3, 1, 1, '#ffffff'); Rc(11, 11, 1, 1, '#ffffff'); }
  },
  4: ({ Rc, P, th }) => {   // 무대로 가는 카펫
    const c = th === 'summer' ? ['#3aa8e0', '#5cbcec', '#2c96d0', '#fff3a0'] : th === 'award' ? ['#e8e8ec', '#ffffff', '#d4d4da', '#d8c070'] : ['#f48fb8', '#f7a6c8', '#ee80ad', '#ffd4e6'];
    Rc(0, 0, 16, 16, c[0]);
    Rc(0, 0, 16, 1, c[1]); Rc(0, 8, 16, 1, c[2]);
    P(4, 4, c[3]); P(12, 12, c[3]);
  },
  5: ({ Rc, P, f, th, T }) => {   // 전구 화장대 거울
    const fr = th === 'award' ? '#2a2a30' : '#ffffff', glass = th === 'award' ? '#8a909c' : th === 'summer' ? '#c8f0ff' : '#d7eefc';
    Rc(0, 0, 16, 16, T.wall);
    Rc(1, 1, 14, 12, fr); Rc(3, 3, 10, 8, glass); Rc(4, 4, 3, 1, '#ffffff'); Rc(4, 5, 1, 2, '#ffffff');
    const bOn = th === 'award' ? '#ffffff' : th === 'summer' ? '#ffd23c' : '#ffe9a6', bOff = th === 'award' ? '#c8c8d0' : '#fff6d6';
    for (const [x, y] of [[1, 1], [6, 1], [11, 1], [14, 1], [1, 6], [14, 6], [1, 11], [14, 11]]) Rc(x, y, 1, 1, f % 2 ? bOn : bOff);
    Rc(0, 13, 16, 3, T.base);
    if (th === 'summer') { Rc(2, 12, 3, 2, '#ff8a3c'); Rc(9, 12, 2, 2, '#7ed957'); P(12, 12, '#ffd23c'); }
    else if (th === 'award') { Rc(2, 12, 3, 2, '#f0f0f4'); Rc(9, 12, 2, 2, T.star); P(12, 12, '#ffffff'); }
    else { Rc(2, 12, 4, 2, '#ff9ccf'); Rc(9, 12, 2, 2, '#b49be8'); P(12, 12, '#ffd36e'); }
  },
  6: ({ Rc, P, th, T }) => {   // 응원 꽃다발 / 과일 바구니 / 흰 백합
    Rc(0, 0, 16, 16, T.fa); Rc(0, 0, 8, 8, T.fb); Rc(8, 8, 8, 8, T.fb);
    if (th === 'summer') {
      Rc(2, 9, 12, 5, '#c8945a'); Rc(2, 9, 12, 1, '#e0b07a'); Rc(3, 11, 10, 1, '#a8784a');
      Rc(3, 5, 6, 4, '#ff5a6a'); Rc(3, 8, 6, 1, '#7ed957'); P(5, 6, '#1a1a1a'); P(7, 7, '#1a1a1a');   // 수박
      Rc(9, 5, 4, 4, '#ff8a3c'); P(10, 6, '#ffc890');                                               // 오렌지
      Rc(7, 2, 3, 3, '#ffd23c'); P(8, 3, '#fff6c0');                                                 // 레몬
      Rc(11, 2, 2, 2, '#9a5ad0'); Rc(12, 3, 2, 2, '#7a3ab0');                                        // 포도
      return;
    }
    if (th === 'award') {
      Rc(5, 9, 6, 6, '#0a0a0c'); Rc(5, 9, 6, 1, '#3a3a44'); Rc(5, 12, 6, 1, T.star);
      Rc(7, 4, 1, 5, '#6a8a6a'); Rc(9, 3, 1, 6, '#6a8a6a');
      [[4, 2], [8, 1], [11, 3], [6, 5]].forEach(([x, y]) => { Rc(x, y, 3, 3, '#f4f4f8'); P(x + 1, y + 1, T.star); });
      return;
    }
    Rc(7, 9, 2, 6, '#7fbf8a'); Rc(5, 13, 6, 2, '#c9a7d8');
    const fl = [[4, 3, '#ff9ccf'], [8, 2, '#ffd36e'], [11, 4, '#9fd8ff'], [6, 6, '#ffffff'], [10, 7, '#ff9ccf'], [3, 7, '#b9f0c8']];
    fl.forEach(([x, y, c]) => { Rc(x, y, 3, 3, c); P(x + 1, y + 1, '#fff6c8'); });
    Rc(4, 10, 8, 2, '#ffffff'); P(6, 10, '#f48fb8'); P(9, 10, '#f48fb8');
  },
  7: ({ Rc, P, v, th, T }) => {   // 무대 의상 행거
    Rc(0, 0, 16, 16, T.wall); Rc(0, 13, 16, 3, T.base);
    Rc(0, 2, 16, 1, th === 'award' ? '#8a8a94' : '#b8a6c8');
    const set = th === 'summer' ? [['#3aa8e0', '#ffd23c'], ['#ff8a3c', '#ffffff'], ['#7ed957', '#5cbcec']] : th === 'award' ? [['#0a0a0c', '#f0f0f4'], ['#f0f0f4', '#0a0a0c'], ['#1a1a1e', '#d8c070']] : [['#b49be8', '#ffd36e'], ['#ff9ccf', '#ffffff'], ['#9fd8ff', '#ffd36e']];
    const [a, b] = set[v];
    Rc(2, 3, 5, 9, a); Rc(9, 3, 5, 9, b);
    const sp = th === 'award' ? '#8a8a94' : '#ffffff';
    P(3, 5, sp); P(5, 8, sp); P(10, 6, sp); P(12, 9, sp);
  },
  8: ({ Rc, th, T }) => {   // 소파
    const c = th === 'summer' ? ['#ffd96a', '#f0c040', '#ffe9a0', '#ff8a3c'] : th === 'award' ? ['#202026', '#16161a', '#2c2c34', '#f0f0f4'] : ['#a8e6cf', '#8ed8bb', '#c4f0de', '#ffd0e4'];
    Rc(0, 0, 16, 16, T.fa);
    Rc(1, 2, 14, 12, c[0]); Rc(1, 2, 3, 12, c[1]); Rc(4, 4, 10, 8, c[2]); Rc(6, 6, 4, 3, c[3]);
  },
  9: ({ Rc, P, v, th, T }) => {   // 「드림 어워즈」 포스터
    Rc(0, 0, 16, 16, T.wall); Rc(0, 13, 16, 3, T.base);
    if (th === 'summer') {
      Rc(1, 1, 14, 12, '#2f9ad6'); Rc(2, 2, 12, 6, '#7ccff4'); Rc(2, 8, 12, 4, '#3aa8e0');
      if (v !== 1) { Rc(9, 3, 3, 3, '#ffd23c'); Rc(3, 9, 8, 1, '#ffffff'); } else { Rc(4, 4, 8, 1, '#ffffff'); Rc(4, 6, 6, 1, '#ffffff'); P(12, 10, '#ffd23c'); }
      return;
    }
    if (th === 'award') {
      Rc(1, 1, 14, 12, '#e8d080'); Rc(2, 2, 12, 10, '#0a0a0c');
      if (v !== 1) { Rc(7, 3, 2, 5, T.star); Rc(5, 4, 6, 2, T.star); Rc(6, 9, 4, 2, '#ffffff'); }
      else { Rc(4, 4, 8, 1, '#ffffff'); Rc(4, 6, 6, 1, '#8a8a94'); Rc(4, 8, 8, 1, '#ffffff'); P(12, 10, T.star); }
      return;
    }
    Rc(1, 1, 14, 12, '#b49be8'); Rc(2, 2, 12, 10, '#cdb9f2');
    if (v !== 1) { Rc(7, 3, 2, 6, '#ffd36e'); Rc(5, 4, 6, 2, '#ffd36e'); Rc(6, 9, 4, 2, '#ffe9a6'); }
    else { Rc(4, 4, 8, 1, '#ffffff'); Rc(4, 6, 6, 1, '#ffffff'); Rc(4, 8, 8, 1, '#ffffff'); P(12, 10, '#ffd36e'); }
  },
  '+': ({ Rc, P, f, th, T }) => {   // 무대 모니터 (앞 팀 무대 중계)
    const sc = th === 'summer' ? ['#3aa8e0', '#5cc8f0'] : th === 'award' ? ['#1a1a1e', '#3a3a44'] : ['#7a5ab8', '#b06ab8'];
    Rc(0, 0, 16, 16, T.wall); Rc(0, 13, 16, 3, T.base);
    Rc(1, 2, 14, 10, '#4a4560'); Rc(2, 3, 12, 8, sc[f % 2]);
    Rc(2, 9, 12, 2, '#3a3050'); Rc(5 + (f % 3), 5, 2, 4, '#ffffff'); Rc(9 - (f % 2), 6, 2, 3, th === 'award' ? '#e8d080' : '#ffe9a6');
    P(3, 4, T.bulbs[0]); P(12, 4, T.bulbs[1]);
  },
  '*': ({ Rc, P, th, T }) => {   // 풍선 다발 (여름엔 과일 풍선, 시상식엔 흑백 금 풍선)
    Rc(0, 0, 16, 16, T.fa); Rc(0, 0, 8, 8, T.fb); Rc(8, 8, 8, 8, T.fb);
    const c = th === 'summer' ? ['#ff5a6a', '#ff8a3c', '#ffd23c'] : th === 'award' ? ['#0a0a0c', '#f4f4f8', '#d8c070'] : ['#ff9ccf', '#9fd8ff', '#ffd36e'];
    Rc(2, 1, 5, 6, c[0]); Rc(8, 0, 5, 6, c[1]); Rc(5, 5, 5, 6, c[2]);
    if (th === 'summer') { Rc(2, 6, 5, 1, '#7ed957'); P(3, 3, '#1a1a1a'); P(5, 4, '#1a1a1a'); P(10, 2, '#ffc890'); P(7, 7, '#fff6c0'); }
    else { P(3, 2, th === 'award' ? '#5a5a66' : '#ffffff'); P(9, 1, '#ffffff'); P(6, 6, '#ffffff'); }
    Rc(7, 11, 1, 5, T.string);
  },
  $: ({ Rc, P, th, T }) => {   // 간식 테이블
    Rc(0, 0, 16, 16, T.fa);
    const cloth = th === 'award' ? '#f4f4f8' : '#ffffff';
    Rc(0, 6, 16, 8, cloth); Rc(0, 13, 16, 1, T.fl); Rc(0, 6, 16, 1, th === 'summer' ? '#8fd6f4' : th === 'award' ? T.star : '#ffd0e4');
    if (th === 'summer') {   // 수박 조각과 오렌지 주스
      [[1, 0], [9, 1]].forEach(([x]) => { Rc(x, 3, 5, 2, '#ff5a6a'); Rc(x, 5, 5, 1, '#7ed957'); P(x + 1, 3, '#1a1a1a'); P(x + 3, 4, '#1a1a1a'); });
      Rc(6, 2, 3, 4, '#ff8a3c'); Rc(6, 2, 3, 1, '#ffffff'); P(8, 1, '#7ed957');
      return;
    }
    if (th === 'award') {    // 탄산수 잔과 흑백 마카롱
      [2, 7, 12].forEach((x, k) => { Rc(x, 1, 2, 4, '#e8e4c0'); Rc(x, 1, 2, 1, '#ffffff'); P(x, 5, '#c8c8d0'); });
      Rc(4, 4, 2, 2, '#0a0a0c'); Rc(9, 4, 2, 2, '#ffffff'); P(10, 4, '#c8c8d0');
      return;
    }
    [[2, '#ff9ccf'], [7, '#b9f0c8'], [12, '#9fd8ff']].forEach(([x, c]) => { Rc(x, 4, 3, 3, c); Rc(x, 7, 3, 2, '#e8b88a'); P(x + 1, 3, '#f4425a'); });
  },
  '!': ({ Rc, P, f, th }) => {   // 무대로 나가는 문 (반짝이 커튼)
    const c = th === 'summer' ? ['#3aa8e0', '#8fd6f4', '#ffd23c'] : th === 'award' ? ['#0a0a0c', '#2a2a30', '#e8d080'] : ['#b49be8', '#cdb9f2', '#ffd36e'];
    Rc(0, 0, 16, 16, c[0]);
    for (let x = 0; x < 16; x += 3) Rc(x, 0, 1, 16, c[1]);
    P((f * 5) % 16, 4, '#ffffff'); P((f * 7 + 8) % 16, 10, th === 'award' ? c[2] : '#ffe9a6');
    Rc(0, 0, 16, 2, c[2]);
  },
});
Object.assign(LIGHT_TILES, { 5: ['rgba(255,236,170,', 16], 2: ['rgba(255,220,240,', 14] });
MAPS.studio = {
  name: '드림 어워즈 대기실',
  indoor: true, bright: true,
  rows: [
    '12121212121212121212',
    '15555119+9991+777711',
    '1*333333334433333381',
    '13333333334433333381',
    '13333333334433333381',
    '13333333334433333331',
    '1$333333334433333331',
    '1$333333334433333331',
    '13333333334433333331',
    '13333333334433333331',
    '13333333334433333331',
    '16333333334433333361',
    '13333333334433333331',
    '13333333334433333331',
    '111111111!!111111111',
  ],
  exits: [
    { x: 9, y: 14, to: 'stage', arr: [[8, 7], [11, 7]] },
    { x: 10, y: 14, to: 'stage', arr: [[8, 7], [11, 7]] },
  ],
  npcs: [
    { id: 'coach', x: 5, y: 6, spr: 'human', pal: 'coach', style: 'short55', script: 'idolCoach' },
    { id: 'stylist', x: 3, y: 2, spr: 'human', pal: 'stylist', style: 'braid', script: 'idolStylist' },
    { id: 'petal1', x: 15, y: 7, spr: 'human', pal: 'petal1', style: 'twin', script: 'idolRival', show: () => S && S.idol && S.idol.round === 0 && G.mapId === 'studio' },
    { id: 'moon1', x: 15, y: 7, spr: 'human', pal: 'moon1', style: 'short3', script: 'idolRival', show: () => S && S.idol && S.idol.round === 1 && G.mapId === 'studio' },
    { id: 'astra1', x: 15, y: 7, spr: 'human', pal: 'astra1', style: 'back', script: 'idolRival', show: () => S && S.idol && S.idol.round === 2 && G.mapId === 'studio' },
  ],
  coins: [],
  items: [],
};
MAPS.stage = {
  name: '드림 스테이지 메인 무대',
  rows: [
    '####################',
    '#ZZZZZZZZZZZZZZZZZZ#',
    '#ZZZZZZZZZZZZZZZZZZ#',
    'I__________________I',
    'I__________________I',
    '____________________',
    '____________________',
    '____________________',
    '____________________',
    'JJJJJJJJJJJJJJJJJJJJ',
    'UUUUUUUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUUUUUUUU',
  ],
  exits: [],
  npcs: [
    { id: 'mc', x: 4, y: 7, spr: 'human', pal: 'mc', style: 'short55', show: () => S && S.idol && S.idol.mc },
    { id: 'petal1', x: 8, y: 6, spr: 'human', pal: 'petal1', style: 'twin', show: () => S && S.idol && S.idol.onstage === 'petals' && G.mapId === 'stage' },
    { id: 'petal2', x: 11, y: 6, spr: 'human', pal: 'petal2', style: 'long', show: () => S && S.idol && S.idol.onstage === 'petals' && G.mapId === 'stage' },
    { id: 'moon1', x: 8, y: 6, spr: 'human', pal: 'moon1', style: 'short3', show: () => S && S.idol && S.idol.onstage === 'moon' && G.mapId === 'stage' },
    { id: 'moon2', x: 11, y: 6, spr: 'human', pal: 'moon2', style: 'short55', show: () => S && S.idol && S.idol.onstage === 'moon' && G.mapId === 'stage' },
    { id: 'astra1', x: 8, y: 6, spr: 'human', pal: 'astra1', style: 'back', show: () => S && S.idol && S.idol.onstage === 'astra' && G.mapId === 'stage' },
    { id: 'astra2', x: 11, y: 6, spr: 'human', pal: 'astra2', style: 'long', show: () => S && S.idol && S.idol.onstage === 'astra' && G.mapId === 'stage' },
  ],
  coins: [],
  items: [],
};
SCENE_POS.studio = [[9, 9, 'down'], [10, 9, 'down']];
SCENE_POS.stage = [[8, 7, 'down'], [11, 7, 'down']];
Object.assign(LIGHT_TILES, { J: ['rgba(255,240,170,', 30], Z: ['rgba(170,110,255,', 22], V: ['rgba(255,240,190,', 20] });

// ---------- 상태 / 상단 표시 ----------
function idolInit() {
  preloadSongs(); sfxPreload();
  S.trust = 50;
  S.idol = { round: 0, fans: 300, appeal: 0, talked: {}, unit: '', scores: [], best: 0, onstage: null, mc: false, diff: 'normal', syncRate: 0, solo: false, outfit: [null, null], outfitMatch: 0 };
  TILE_THEME = 'dream';
}
function idolHUD() {
  const I = S.idol;
  return `<span>호흡<b>${S.trust}</b></span><span>팬<b>${I.fans.toLocaleString()}</b></span><span>${['예선', '준결승', '결승'][Math.min(I.round, 2)]}<b>${Math.min(I.round + 1, 3)}/3</b></span><span class="k1">${esc(N(0))}</span><span class="k2">${esc(N(1))}</span>`;
}
// 팬 투표: 팬 1,000명마다 무대 점수 +1 (최대 +5)
function fanVoteOf(f) { return Math.min(5, Math.floor(f / 1000)); }
function addFans(n) { S.idol.fans = Math.max(0, S.idol.fans + n); updateHUD(); }
function addAppeal(n) { S.idol.appeal = Math.min(15, S.idol.appeal + n); }

// =============================================================
//  소리: 간단한 신스 (비트 + 화음 + 멜로디)
// =============================================================
let ACTX = null, MASTER = null;
function audioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ACTX) {
    try { ACTX = new AC(); MASTER = ACTX.createGain(); MASTER.gain.value = 0.32; MASTER.connect(ACTX.destination); } catch (e) { ACTX = null; return null; }
  }
  if (ACTX.state === 'suspended') ACTX.resume();
  return ACTX;
}
['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { if (ACTX && ACTX.state === 'suspended') ACTX.resume(); }, true));
// ---------- 효과음 (sfx-kit, CC0) ----------
//  SFX_DATA의 mp3를 처음 쓸 때 풀어 둔다. 아이돌 이야기에서만 울린다
const SFX_BUF = {}, SFX_VOL = { tap: 0.55, applause: 0.7, clap: 0.7, cursor: 0.35, select: 0.5, step: 0.5, chat: 0.55, countup: 0.5, riser: 0.6, sting: 0.7 };
let SFX_OUT = null;
function sfxLoad(name) {
  const ac = audioCtx();
  if (!ac || SFX_BUF[name] || typeof SFX_DATA === 'undefined' || !SFX_DATA[name]) return;
  SFX_BUF[name] = 'loading';
  const bin = atob(SFX_DATA[name]), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  ac.decodeAudioData(u.buffer, (b) => { SFX_BUF[name] = b; }, () => { delete SFX_BUF[name]; });
}
function sfxPreload() { if (typeof SFX_DATA !== 'undefined') for (const k in SFX_DATA) sfxLoad(k); }
function sfx(name, vol = 1) {
  if (!S || S.mode !== 'idol') return;
  const ac = audioCtx();
  if (!ac) return;
  const b = SFX_BUF[name];
  if (!b) { sfxLoad(name); return; }
  if (b === 'loading' || ac.state !== 'running') return;
  if (!SFX_OUT) { SFX_OUT = ac.createGain(); SFX_OUT.gain.value = 0.9; SFX_OUT.connect(ac.destination); }
  const src = ac.createBufferSource(), g = ac.createGain();
  g.gain.value = (SFX_VOL[name] || 0.6) * vol;
  src.buffer = b; src.connect(g).connect(SFX_OUT); src.start();
}
// 노트 타격음: 리듬 게임에서 흔히 쓰는 소리 몇 가지를 직접 합성한다. 고른 것은 기억한다
const HIT_KEY = 'yume_hit_v1';
const HIT_SOUNDS = [['clap', '클랩'], ['wood', '우드블록'], ['drum', '드럼'], ['tamb', '탬버린'], ['off', '끄기']];
let hitKind = (() => { try { const v = localStorage.getItem(HIT_KEY); return HIT_SOUNDS.some((h) => h[0] === v) ? v : 'clap'; } catch (e) { return 'clap'; } })();
function setHitKind(k) { hitKind = k; try { localStorage.setItem(HIT_KEY, k); } catch (e) { /* 이번 판만 */ } }
function hitOut(ac) { if (!SFX_OUT) { SFX_OUT = ac.createGain(); SFX_OUT.gain.value = 0.9; SFX_OUT.connect(ac.destination); } return SFX_OUT; }
// 노이즈 한 줌을 필터에 통과시켜 짧게 울린다
function hitNoise(ac, at, type, f, q, peak, dec) {
  const t = ac.currentTime + at;
  const src = ac.createBufferSource(); src.buffer = noiseBuf(ac);
  const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  src.connect(fl).connect(g).connect(hitOut(ac)); src.start(t, Math.random() * 0.3); src.stop(t + dec + 0.02);
}
function hitTone(ac, at, type, f0, f1, peak, dec) {
  const t = ac.currentTime + at;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dec * 0.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  o.connect(g).connect(hitOut(ac)); o.start(t); o.stop(t + dec + 0.02);
}
function hitSound(vol = 1, lane = 0, kind = hitKind) {
  if (kind === 'off') return;
  if (kind === 'tamb') return tambourine(vol, lane);
  const ac = audioCtx(); if (!ac || ac.state !== 'running') return;
  if (kind === 'clap') {             // 손뼉: 짧은 노이즈 세 번 + 짧은 울림
    [0, 0.009, 0.019].forEach((d) => hitNoise(ac, d, 'bandpass', 1150, 1.6, 0.9 * vol, 0.03));
    hitNoise(ac, 0.026, 'bandpass', 1150, 1.2, 0.55 * vol, 0.13);
  } else if (kind === 'wood') {      // 우드블록 「똑」: 레인마다 높이가 조금씩 다르다
    const f = [1250, 1400, 1600, 1800][lane % 4] || 2000;
    hitTone(ac, 0, 'sine', f * 1.15, f, 0.75 * vol, 0.07);
    hitNoise(ac, 0, 'bandpass', f * 2, 6, 0.25 * vol, 0.02);
  } else if (kind === 'drum') {      // 작은 북 「탁」: 몸통 울림 + 스네어 줄 소리
    hitTone(ac, 0, 'triangle', 260, 170, 0.7 * vol, 0.09);
    hitNoise(ac, 0, 'highpass', 1800, 0.7, 0.6 * vol, 0.11);
  }
}
// 노트를 맞힐 때: 탬버린 (짧은 가죽 소리 + 쇳조각 징글 세 번). 레인마다 징글 높이가 조금씩 다르다
function tambourine(vol = 1, lane = 0) {
  const ac = audioCtx(); if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime, nb = noiseBuf(ac);
  if (!SFX_OUT) { SFX_OUT = ac.createGain(); SFX_OUT.gain.value = 0.9; SFX_OUT.connect(ac.destination); }
  const burst = (at, f, q, peak, dec) => {
    const src = ac.createBufferSource(); src.buffer = nb;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(peak * vol, t + at + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + at + dec);
    src.connect(bp).connect(g).connect(SFX_OUT);
    src.start(t + at, Math.random() * 0.3); src.stop(t + at + dec + 0.02);
  };
  burst(0, 1800, 1.2, 0.35, 0.05);                       // 손바닥이 가죽을 치는 소리
  const up = 1 + lane * 0.04;
  [[0.002, 6800], [0.016, 8300], [0.031, 10200]].forEach(([at, f], k) => burst(at, f * up, 9, 0.9 - k * 0.2, 0.13 + k * 0.03));   // 징글
}
let NOISE = null;
function noiseBuf(ac) {
  if (NOISE) return NOISE;
  NOISE = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
  const d = NOISE.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return NOISE;
}

// =============================================================
//  리듬 무대 (조작자 한 명)
//  방향키 또는 A S W D (◀ ▼ ▲ ▶) / 휴대폰: 아래 버튼 4개
//  화살표 색은 지금 부르는 사람의 파트, 금색은 둘이 함께 부르는 「듀엣」 파트
// =============================================================
// 무대 곡: 라운드마다 테마가 정해져 있고(몽환 → 청량 → 카리스마), 곡은 자르지 않고 처음부터 끝까지 쓴다
// 박 위치는 곡마다 박자 분석(huashu-motion om beats)으로 읽은 목록(js/song-beats.js)을 그대로 쓴다
//  room: 그 라운드 대기실에서 흐르는 곡 · epiAt: 에필로그 영상이 시작될 마디(가장 신나는 구간 직전)
const SONGS = {
  몽환: { title: 'Music Box Arpeggio', src: 'audio/stage1-music-box-arpeggio.mp3', room: 'audio/room1-starry-night-arpeggios.mp3', roomTitle: 'Starry Night Arpeggios', data: SONG_BEATS.dream, rate: 1.95, s16: 0.9, tailE: 0.15, key: 66, eighths: true, seed: 37, epiAt: 7.4, dance: 'dream' },
  청량: { title: 'Summer Sunburst', src: 'audio/stage2-summer-sunburst.mp3', room: 'audio/room2-summer-sunburst.mp3', roomTitle: 'Summer Sunburst', data: SONG_BEATS.summer, rate: 2.7, key: 61, eighths: true, seed: 11, epiAt: 18.2, dance: 'summer' },
  카리스마: { title: 'Final Drop', src: 'audio/stage3-final-drop.mp3', room: 'audio/room3-final-drop.mp3', roomTitle: 'Final Drop', data: SONG_BEATS.award, rate: 2.5, key: 65, eighths: true, seed: 23, epiAt: 95.2, dance: 'award' },
};
for (const k in SONGS) { const sg = SONGS[k]; sg.bpm = sg.data.bpm; sg.dur = sg.data.dur; }
// 에필로그에 쓸 30초 구간: epiAt에 가장 가까운 마디의 한 마디 앞에서 시작
function songEpi(sg) {
  const bars = sg.data.bars.map((b) => b[0]);
  let i = 1;
  for (let k = 1; k < bars.length; k++) if (Math.abs(bars[k] - sg.epiAt) < Math.abs(bars[i] - sg.epiAt)) i = k;
  const from = bars[i - 1];
  return { from, off: bars[i] - from, bpm: sg.bpm, dur: Math.min(sg.dur - from, 30) };
}
const songAudio = {};
function songEl(src) {
  if (songAudio[src]) return songAudio[src];
  try { const a = new Audio(src); a.preload = 'auto'; a.muted = !bgmOn; songAudio[src] = a; return a; } catch (e) { return null; }
}
function preloadSongs() { for (const k in SONGS) { songEl(SONGS[k].src); songEl(SONGS[k].room); } }
// 라운드 음악: 라운드가 시작되면 그 라운드 곡(room)을 계속 반복한다. 리듬 무대 동안만 무대곡으로 바뀌고,
//  무대가 끝나면 멈췄던 자리에서 다시 이어진다
let roomBgm = null;
function playRoom(sg) {
  const a = sg ? songEl(sg.room) : null;
  if (roomBgm && roomBgm !== a) { stopRoom(); }
  if (!a) return;
  clearInterval(a._fade);
  const fresh = roomBgm !== a && a._song !== sg.room;
  roomBgm = a; a._song = sg.room; a.loop = true;
  if (fresh) { try { a.currentTime = 0; } catch (e) { /* */ } }
  let v = a.paused ? 0 : a.volume;
  a.volume = v;
  if (a.paused) a.play().catch(() => {});
  a._fade = setInterval(() => { v = Math.min(0.42, v + 0.04); a.volume = v; if (v >= 0.42) clearInterval(a._fade); }, 60);
}
function stopRoom(keep) {
  const a = roomBgm; roomBgm = null;
  if (!a) return;
  if (!keep) a._song = null;     // keep: 무대가 끝나면 이어서 튼다
  clearInterval(a._fade);
  let v = a.volume;
  a._fade = setInterval(() => { v -= 0.06; if (v <= 0) { clearInterval(a._fade); a.pause(); } else a.volume = v; }, 60);
}
const LANE_OF = { left: 0, down: 1, up: 2, right: 3 };
const LANE_DIR = ['left', 'down', 'up', 'right'];
const TRAVEL = 1.5, HIT_Y = 152, LANE_X = 70, LANE_W = 25;

// 2마디씩 파트가 바뀐다: 하진 → 서우 → … / 4마디마다 첫 박은 듀엣
function partOf(bar) { return Math.floor((bar - 1) / 2) % 2; }
// 정렬된 목록에서 t 이하인 마지막 칸
function idxAt(arr, t, get = (x) => x) {
  let lo = 0, hi = arr.length - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (get(arr[m]) <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r;
}
// 지금이 몇 번째 박인지 (소수점까지). 춤이 곡의 실제 박에 맞는다
function beatPos(data, t) {
  const B = data.beats, i = idxAt(B, t);
  if (i < 0) return (t - B[0]) / (60 / data.bpm);
  if (i >= B.length - 1) return i + (t - B[i]) / (60 / data.bpm);
  return i + (t - B[i]) / (B[i + 1] - B[i]);
}
// 화살표 배치: 16분음표 자리마다 잰 「소리가 새로 터지는 세기」(song-beats.js slots)가 큰 곳부터 고른다
//  → 드럼·건반이 실제로 울리는 순간에 화살표가 온다. 낮은 소리는 왼쪽, 높은 소리는 오른쪽 레인으로 기운다
function makeChart(song, easy) {
  const rnd = seeded(song.seed * 101 + (easy ? 7 : 0));
  const D = song.data, bars = D.bars;
  const barAt = (t) => Math.max(0, idxAt(bars, t, (b) => b[0]));
  let first = 1;
  while (first < bars.length - 1 && (bars[first][0] < 1.6 || bars[first][1] < 0.05)) first++;
  const lead = bars[first][0];
  let lastBar = bars.length - 1;
  while (lastBar > first && bars[lastBar][1] < (song.tailE || 0.3)) lastBar--;
  const lastT = bars[lastBar][0];
  const gap = easy ? 0.26 : 0.15;
  // 후보: 박 > 8분 > 16분 순으로 가산점, 조용한 마디는 감점
  const cand = D.slots.filter((x) => x[0] >= lead - 0.02 && x[0] <= lastT + 0.02).map((x) => {
    const e = bars[barAt(x[0] + 0.02)][1];
    const sc = x[1] / 99 + (x[3] === 0 ? 0.28 : x[3] === 2 ? 0.12 : 0) + 0.35 * e + rnd() * 0.05;
    return { t: x[0], band: x[2], q: x[3], sc };
  });
  const target = Math.round((lastT - lead) * song.rate * (easy ? 0.5 : 1));
  // 듀엣: 4마디마다 센 마디의 첫 박 + 마지막 박
  const duetT = new Set();
  for (let bar = first; bar <= lastBar; bar++) if (((bar - first + 1) % 4 === 0 && bars[bar][1] >= 0.3) || bar === lastBar) duetT.add(bars[bar][0].toFixed(3));
  const picked = [];
  const taken = (t) => picked.some((n) => Math.abs(n.t - t) < gap - 0.001);
  for (const c of cand) if (duetT.has(c.t.toFixed(3))) { c.duet = true; picked.push(c); }
  for (const c of cand.slice().sort((x, y) => y.sc - x.sc)) {
    if (picked.length >= target) break;
    if (c.duet || taken(c.t)) continue;
    if (!easy && c.q % 2 === 1 && c.sc < (song.s16 || 0.95)) continue;   // 16분 엇박은 정말 센 소리만
    if (easy && c.q !== 0 && c.sc < 0.9) continue;
    picked.push(c);
  }
  picked.sort((x, y) => x.t - y.t);
  const notes = [];
  let lastLane = -1, rep = 0, duet = 0;
  const BAND_LANES = [[0, 1], [1, 2], [2, 3]];
  for (const c of picked) {
    const pair = BAND_LANES[c.band] || [0, 3];
    let lane = rnd() < 0.8 ? pair[Math.floor(rnd() * 2)] : Math.floor(rnd() * 4);
    if (lane === lastLane && ++rep >= 2) { lane = (lane + 1 + Math.floor(rnd() * 3)) % 4; rep = 0; } else if (lane !== lastLane) rep = 0;
    lastLane = lane;
    const rel = barAt(c.t + 0.02) - first + 1;
    if (c.duet) duet++;
    notes.push({ part: c.duet ? 2 : partOf(rel), lane, t: c.t });
  }
  const nowPart = (t) => { const bar = barAt(t); const rel = bar - first + 1; return rel >= 1 && rel % 4 === 0 ? 2 : partOf(Math.max(1, rel)); };
  return { notes, lead, duet, end: song.dur - 0.15, nowPart };
}

function rhythm(song) {
  return new Promise((resolve) => {
    hideDialog();
    const easy = S.idol.diff === 'easy';
    const win = easy ? { perfect: 0.085, good: 0.17 } : { perfect: 0.06, good: 0.13 };
    const ch = makeChart(song, easy);
    audioCtx();                      // 판정음(블립)용
    const startDelay = 0.8;
    let tPerf0 = performance.now() / 1000 + startDelay;
    let paused = false, pauseT = 0, pausePerf = 0;
    // 곡: <audio>로 튼다 (파일을 직접 열어도 재생됨). 재생이 막히면 시계만으로 진행
    const roomSong = roomBgm ? Object.values(SONGS).find((x) => songEl(x.room) === roomBgm) : null;
    stopRoom(true);
    let au = songEl(song.src);
    if (!au) { try { au = new Audio(song.src); au.muted = !bgmOn; } catch (e) { au = null; } }
    let playing = false;
    if (au) {
      au.pause(); au.volume = 0.85;
      try { au.currentTime = 0; } catch (e) { /* 아직 못 읽음 */ }
    }
    let playGen = 0;
    const startPlay = (delay) => {
      if (!au) return;
      const g = ++playGen;
      setTimeout(() => { if (!done && !paused && g === playGen) au.play().then(() => { playing = true; }).catch(() => {}); }, delay * 1000);
    };
    startPlay(startDelay);
    const now = () => (paused ? pauseT : playing && !au.paused ? au.currentTime : performance.now() / 1000 - tPerf0);
    // 파트별 기록 (0: P1 파트, 1: P2 파트, 2: 듀엣)
    const R = { perfect: 0, good: 0, miss: 0, combo: 0, maxCombo: 0, last: null, lastT: -9, flash: [-9, -9, -9, -9], part: [0, 0, 0].map(() => ({ hit: 0, total: 0 })) };
    ch.notes.forEach((n) => R.part[n.part].total++);
    let duetFlash = -9;
    const judge = (n, j, t) => {
      n.j = j;
      if (j === 'miss') { R.miss++; R.combo = 0; } else { R[j]++; R.combo++; R.maxCombo = Math.max(R.maxCombo, R.combo); R.part[n.part].hit++; }
      R.last = j; R.lastT = t;
      if (n.part === 2 && j !== 'miss') { duetFlash = t; hitSound(1.2, 4); }
      if (j !== 'miss' && R.combo > 0 && R.combo % 10 === 0) cutIn(n.part === 2 ? 2 : n.part, `${R.combo} COMBO!`);
    };
    const idle = $('idle');
    $('place').classList.add('hidden');
    idle.innerHTML = `<span class="goal">♪ ${esc(song.title)}</span>\n${IS_TOUCH ? '아래 버튼 4개' : '방향키 또는 A S W D'}로, 화살표가 선에 닿을 때 누르세요.\n<span class="k1">${esc(N(0))}</span> 파트 · <span class="k2">${esc(N(1))}</span> 파트 · <span class="duet">금색은 둘의 듀엣</span>\n콤보 10마다 둘의 컷인이 나와요. ${IS_TOUCH ? '왼쪽 아래 「Ⅱ」' : 'Esc 또는 P'}로 잠깐 멈추고, 처음부터 다시 하거나 타격음을 바꿀 수 있어요.`;
    let done = false;
    G.dance = { beat: () => beatPos(song.data, Math.max(0, now())), style: song.dance || 'dream', now };
    const keepChars = G.sceneChars;
    G.sceneChars = [{ x: 3.5, y: 7, dir: 'down' }, { x: 15.5, y: 7, dir: 'down' }];
    // 일시정지: 곡과 시계를 멈춘다. 다시 시작하면 멈춘 자리에서 이어진다
    const pause = () => {
      if (done || paused) return;
      pauseT = now(); pausePerf = performance.now() / 1000; paused = true; playGen++;
      if (au && !au.paused) au.pause();
      rhythmMenu(true);
    };
    const resume = () => {
      if (!paused) return;
      paused = false;
      tPerf0 += performance.now() / 1000 - pausePerf;
      rhythmMenu(false);
      if (au) {
        if (pauseT >= 0) { try { au.currentTime = pauseT; } catch (e) { /* */ } au.play().then(() => { playing = true; }).catch(() => {}); }
        else startPlay(-pauseT);
      }
    };
    // 처음부터 다시: 판정과 점수를 지우고 곡을 처음부터
    const restart = () => {
      paused = false; rhythmMenu(false);
      ch.notes.forEach((n) => { n.j = null; });
      Object.assign(R, { perfect: 0, good: 0, miss: 0, combo: 0, maxCombo: 0, last: null, lastT: -9, flash: [-9, -9, -9, -9] });
      R.part.forEach((x) => { x.hit = 0; });
      duetFlash = -9; ch._cd = null;
      playing = false;
      if (au) { au.pause(); try { au.currentTime = 0; } catch (e) { /* */ } }
      tPerf0 = performance.now() / 1000 + startDelay;
      startPlay(startDelay);
    };
    G.rhythm = {
      pause, resume, restart, isPaused: () => paused,
      input(p, a) {
        if (done || paused || !(a in LANE_OF)) return;
        const lane = LANE_OF[a], t = now();
        R.flash[lane] = t;
        let best = null;
        for (const n of ch.notes) {
          if (n.lane !== lane || n.j) continue;
          if (n.t - t > win.good) break;
          const dt = Math.abs(n.t - t);
          if (dt <= win.good && (!best || dt < Math.abs(best.t - t))) best = n;
        }
        if (!best) return;
        const j = Math.abs(best.t - t) <= win.perfect ? 'perfect' : 'good';
        judge(best, j, t);
        hitSound(j === 'perfect' ? 1 : 0.65, lane);
      },
      update() {
        if (done || paused) return;
        const t = now();
        for (const n of ch.notes) if (!n.j && t - n.t > win.good) judge(n, 'miss', t);
        if (t >= ch.end) finish();
      },
      draw(c) { drawRhythm(c, now(), song, ch, R, duetFlash); },
      notes: ch.notes, now,
    };
    function finish() {
      done = true; rhythmMenu(false);
      if (au) au.pause();
      const total = ch.notes.length;
      const pts = R.perfect * 3 + R.good * 2;
      const res = {
        acc: total ? pts / (total * 3) : 0,
        perfect: R.perfect, good: R.good, miss: R.miss, maxCombo: R.maxCombo,
        part: R.part.map((x) => (x.total ? x.hit / x.total : 0)),
        syncHit: R.part[2].hit, syncTotal: R.part[2].total,
      };
      if (res.acc >= 0.8) cutIn(2, res.acc >= 0.95 ? 'PERFECT STAGE!' : 'GREAT STAGE!');
      if (roomSong) setTimeout(() => playRoom(roomSong), 900);
      setTimeout(() => { G.rhythm = null; G.dance = null; STICK_COLS = null; G.sceneChars = keepChars; idle.innerHTML = ''; updateHUD(); resolve(res); }, res.acc >= 0.8 ? 1700 : 700);
    }
  });
}

// 리듬 게임 일시정지 메뉴 (위 화면을 덮는다)
let rmSel = 0;
function rhythmMenu(on) {
  const el = $('rpause');
  if (!el) return;
  el.classList.toggle('hidden', !on);
  if (on) { G.overlay = 'pause'; rmSel = 0; rmRender(); }
  else if (G.overlay === 'pause') G.overlay = null;
}
function rmItems() {
  return [['resume', '▶ 계속하기'], ['restart', '↺ 처음부터 다시'], ['hit', `타격음 ◀ ${(HIT_SOUNDS.find((h) => h[0] === hitKind) || HIT_SOUNDS[0])[1]} ▶`], ['bgm', `배경음악 ${bgmOn ? '♪ 켬' : '♪ 끔'}`]];
}
function rmRender() {
  const el = $('rpause');
  el.querySelector('.rp-list').innerHTML = rmItems().map(([k, l], i) => `<button type="button" data-k="${k}" class="${i === rmSel ? 'sel' : ''}">${l}</button>`).join('');
  el.querySelectorAll('.rp-list button').forEach((b, i) => { b.onclick = (e) => { e.stopPropagation(); rmSel = i; rmDo(b.dataset.k, 1); }; });
}
function rmDo(k, dir) {
  const R = G.rhythm; if (!R) return;
  if (k === 'resume') R.resume();
  else if (k === 'restart') R.restart();
  else if (k === 'hit') {
    const i = HIT_SOUNDS.findIndex((h) => h[0] === hitKind);
    setHitKind(HIT_SOUNDS[(i + dir + HIT_SOUNDS.length) % HIT_SOUNDS.length][0]);
    hitSound(1, 1); rmRender();
  } else if (k === 'bgm') { toggleBgm(); rmRender(); }
}
function rmKey(code) {
  const items = rmItems();
  if (['ArrowUp', 'KeyW'].includes(code)) { rmSel = (rmSel + items.length - 1) % items.length; rmRender(); }
  else if (['ArrowDown', 'KeyS', 'Tab'].includes(code)) { rmSel = (rmSel + 1) % items.length; rmRender(); }
  else if (['ArrowLeft', 'KeyA'].includes(code) && items[rmSel][0] === 'hit') rmDo('hit', -1);
  else if (['ArrowRight', 'KeyD'].includes(code) && items[rmSel][0] === 'hit') rmDo('hit', 1);
  else if (['Enter', 'NumpadEnter', 'Space', 'KeyF', 'KeyG', 'Slash'].includes(code)) rmDo(items[rmSel][0], 1);
  else if (['Escape', 'KeyP', 'Backspace'].includes(code)) G.rhythm && G.rhythm.resume();
}

// 컷인: 콤보가 잘 이어지면 그 소절을 부르는 사람의 얼굴이 옆에서 미끄러져 들어온다 (듀엣이면 둘 다)
function cutIn(part, label) {
  let el = $('cutin');
  if (!el) { el = document.createElement('div'); el.id = 'cutin'; el.setAttribute('aria-hidden', 'true'); $('view').appendChild(el); }
  const who = part === 2 ? [0, 1] : [part];
  // "20 COMBO!" → 작은 숫자 + 큰 COMBO
  const m = /^(\d+)\s*(.*)$/.exec(label);
  const wordHtml = m ? `<small>${esc(m[1])}</small>${esc(m[2].replace(/!$/, ''))}` : esc(label.replace(/!$/, ''));
  el.innerHTML = who.map((i) => `<div class="ci ${i ? 'r' : 'l'}" style="--c:${PCOL[i]}"><div class="ci-face">${CUST[i].photo ? `<img src="${CUST[i].photo}" alt="">` : '<canvas width="24" height="30"></canvas>'}</div><div class="ci-name">${esc(N(i))}</div><div class="ci-word">${wordHtml}</div></div>`).join('');
  el.querySelectorAll('.ci').forEach((d, k) => { const c = d.querySelector('canvas'); if (c) drawPixelFace(c, who[k]); });
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(cutIn.t); cutIn.t = setTimeout(() => el.classList.remove('on'), 1400);
}
function drawArrow(c, cx, cy, dir, fill, stroke, s = 1) {
  const ang = { up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[dir];
  c.save(); c.translate(cx, cy); c.rotate(ang); c.scale(s, s);
  c.beginPath();
  c.moveTo(0, -6); c.lineTo(6, 0); c.lineTo(2.2, 0); c.lineTo(2.2, 6); c.lineTo(-2.2, 6); c.lineTo(-2.2, 0); c.lineTo(-6, 0); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = 1; c.strokeStyle = stroke; c.stroke(); }
  c.restore();
}
function drawRhythm(c, T, song, ch, R, duetFlash) {
  // 무대가 보이도록 레인 바깥은 옅게
  c.fillStyle = 'rgba(70,40,110,0.1)'; c.fillRect(0, 0, VW, VH);
  c.fillStyle = 'rgba(40,24,70,0.62)'; c.fillRect(LANE_X - 4, 12, LANE_W * 4 + 8, VH - 12);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const nowPart = T < ch.lead ? -1 : ch.nowPart(T);
  // 관객석 응원봉: 지금 부르는 사람의 색으로 (듀엣이면 두 사람 색이 섞인다)
  const want = nowPart < 0 ? null : nowPart === 2 ? [PCOL[0], PCOL[1]] : [PCOL[nowPart], '#ffffff', PCOL[nowPart]];
  if (String(want) !== String(STICK_COLS)) STICK_COLS = want;
  const partCol = nowPart === 2 ? '#ffe066' : nowPart < 0 ? '#ffffff' : PCOL[nowPart];
  c.fillStyle = 'rgba(255,255,255,0.04)';
  for (let l = 0; l < 4; l += 2) c.fillRect(LANE_X + l * LANE_W, 12, LANE_W, VH - 12);
  c.fillStyle = partCol; c.globalAlpha = 0.6; c.fillRect(LANE_X, HIT_Y + 8, LANE_W * 4, 1); c.globalAlpha = 1;
  for (let l = 0; l < 4; l++) {
    const fl = Math.max(0, 1 - (T - R.flash[l]) / 0.15);
    if (fl > 0) { c.fillStyle = '#ffffff'; c.globalAlpha = 0.18 * fl; c.fillRect(LANE_X + l * LANE_W, HIT_Y - 30, LANE_W, 40); c.globalAlpha = 1; }
    drawArrow(c, LANE_X + l * LANE_W + LANE_W / 2, HIT_Y, LANE_DIR[l], fl > 0 ? '#ffffff' : null, '#d8cce4', 1.15);
  }
  for (const n of ch.notes) {
    if (n.j && n.j !== 'miss') continue;
    const dt = n.t - T;
    if (dt > TRAVEL || dt < -0.25) continue;
    const y = HIT_Y - (dt / TRAVEL) * (HIT_Y - 14);
    const cx = LANE_X + n.lane * LANE_W + LANE_W / 2;
    if (n.j === 'miss') c.globalAlpha = 0.3;
    if (n.part === 2) drawArrow(c, cx, y, LANE_DIR[n.lane], '#ffe066', '#ffffff', 1.3);
    else drawArrow(c, cx, y, LANE_DIR[n.lane], PCOL[n.part], '#140a18', 1.12);
    c.globalAlpha = 1;
  }
  // 좌우: 지금 부르는 사람 표시
  c.font = '8px Galmuri11, "Apple SD Gothic Neo", monospace';
  for (let p = 0; p < 2; p++) {
    const x = p === 0 ? 34 : 206, on = nowPart === p || nowPart === 2;
    c.globalAlpha = on ? 1 : 0.35;
    c.fillStyle = PCOL[p]; c.fillText(N(p), x, 26);
    if (on) { c.fillStyle = '#fff'; c.fillText('♪', x, 38 + (Math.floor(T * 4) % 2)); }
    c.globalAlpha = 1;
  }
  if (nowPart === 2) { c.fillStyle = '#ffe066'; c.fillText('DUET', VW / 2, 22); }
  const age = T - R.lastT;
  if (R.last && age < 0.6) {
    c.globalAlpha = 1 - age / 0.6;
    c.fillStyle = R.last === 'perfect' ? '#ffe066' : R.last === 'good' ? '#9af0c0' : '#ff6a8a';
    c.font = '10px Galmuri11, monospace';
    c.fillText(R.last === 'perfect' ? 'PERFECT' : R.last === 'good' ? 'GOOD' : 'MISS', VW / 2, HIT_Y - 40 - age * 10);
    c.globalAlpha = 1;
  }
  if (R.combo >= 5) { c.font = '8px Galmuri11, monospace'; c.fillStyle = '#fff'; c.fillText(`${R.combo} COMBO`, VW / 2, HIT_Y - 56); }
  // 위쪽 진행 막대 + 곡 이름
  const prog = clamp(T / ch.end, 0, 1);
  c.fillStyle = '#2a2034'; c.fillRect(0, 0, VW, 3);
  c.fillStyle = '#ff6ab0'; c.fillRect(0, 0, VW * prog, 3);
  c.fillStyle = 'rgba(40,24,70,0.62)'; c.fillRect(0, 3, VW, 10);
  c.font = '7px Galmuri11, monospace'; c.fillStyle = '#ffffff';
  c.fillText(`♪ ${song.title}`, VW / 2, 9);
  // 남은 시간 (m:ss)
  const left = Math.max(0, Math.ceil(song.dur - Math.max(0, T)));
  c.textAlign = 'right'; c.fillStyle = left <= 10 ? '#ffe066' : '#ffffff';
  c.fillText(`남은 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, VW - 4, 9);
  c.textAlign = 'center';
  if (T < ch.lead + 0.4) {
    const n = Math.ceil((ch.lead - T) / (60 / song.bpm));
    c.font = '20px Galmuri11, monospace'; c.fillStyle = '#fff';
    const cd = T >= ch.lead ? 'GO!' : n >= 1 && n <= 3 ? String(n) : 'READY';
    c.fillText(cd, VW / 2, 80);
    if (cd !== ch._cd) { ch._cd = cd; if (cd === 'GO!') sfx('go'); else if (cd !== 'READY') sfx('count'); }
  }
  const sa = T - duetFlash;
  if (sa < 0.5) {
    c.globalAlpha = 1 - sa / 0.5; c.font = '12px Galmuri11, monospace'; c.fillStyle = '#ffe066';
    c.fillText('HARMONY!', VW / 2, 70 - sa * 16); c.globalAlpha = 1;
  }
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
}
// 휴대폰 리듬 버튼 4개 — 여러 손가락 동시 입력
document.querySelectorAll('[data-rp]').forEach((b) => {
  const a = b.dataset.rp;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('on'); if (G.rhythm) G.rhythm.input(0, a); });
  const up = () => b.classList.remove('on');
  b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
});
// =============================================================
//  라운드 데이터
// =============================================================
// 라운드마다 테마가 정해져 있다: 예선 몽환 → 준결승 청량 → 결승 카리스마
//  th: 대기실·무대 타일 분위기 (sprites.js IDOL_TH)
const ROUNDS = [
  {
    name: '예선', concept: '몽환', th: 'dream', mood: '별빛 꿈속 같은 파스텔', rival: 'petals', rivalName: '페탈스', rivalBase: 60,
    rivalA: '페탈스 봄이', rivalB: '페탈스 하랑',
  },
  {
    name: '준결승', concept: '청량', th: 'summer', mood: '파란 하늘과 과일 향 여름', rival: 'moon', rivalName: '블랙문', rivalBase: 72,
    rivalA: '블랙문 렌', rivalB: '블랙문 시안',
  },
  {
    name: '결승', concept: '카리스마', th: 'award', mood: '흑백의 연말 시상식', rival: 'astra', rivalName: '아스트라', rivalBase: 83,
    rivalA: '아스트라 노엘', rivalB: '아스트라 세라',
  },
];
// 무대 의상: 라운드 테마와 같은 옷을 입으면 점수가 오른다
const OUTFITS = {
  몽환: { name: { f: '별가루 파스텔 드레스', m: '은하수 파스텔 수트' }, wear: { f: 'dr', m: 'jk' }, c: '#c4b0f2', look: '연보라 천 위로 별가루가 반짝인다' },
  청량: { name: { f: '레몬소다 반팔 세트', m: '레몬소다 반팔 세트' }, wear: { f: 'sm', m: 'sm' }, c: '#3cb8ee', look: '하늘색 반팔에 흰 반바지, 레몬 모양 핀' },
  카리스마: { name: { f: '블랙 시퀸 롱드레스', m: '블랙 턱시도' }, wear: { f: 'dr', m: 'jk' }, c: '#141418', tr: '#f0f0f4', look: '새까만 옷에 흰 선 하나, 조명을 받으면 은빛으로 빛난다' },
  연습: { name: { f: '연습복 그대로', m: '연습복 그대로' }, wear: { f: 'sm', m: 'sm' }, c: '#8a8a96', look: '땀에 젖은 회색 연습복. 제일 편하긴 하다' },
};
const OUTFIT_ORDER = ['청량', '카리스마', '몽환', '연습'];
function idolOutfitPal(i) {
  const k = S && S.idol && S.idol.outfit && S.idol.outfit[i];
  const o = k && OUTFITS[k];
  if (!o) return null;
  const g = CUST[i].gender === 'm' ? 'm' : 'f';
  return { wear: o.wear[g], c: o.c, tr: o.tr };
}
// 라운드 시작 전: 두 사람이 각자 무대 의상을 고른다
async function pickOutfits(R) {
  const I = S.idol;
  await say('스타일리스트 미나', `이번 무대 테마는 「${R.concept}」! ${R.mood} 느낌이래. 옷 골라, 옷!`);
  const pick = [null, null];
  for (const i of [0, 1]) {
    const g = CUST[i].gender === 'm' ? 'm' : 'f';
    const c = await choose(OUTFIT_ORDER.map((k) => OUTFITS[k].name[g]), i, `무대 의상 (테마 「${R.concept}」)`);
    pick[i] = OUTFIT_ORDER[c];
    I.outfit[i] = pick[i];
    applyCust(); sfx('fabric');
    await narr(`${J(N(i), '이', '가')} 「${OUTFITS[pick[i]].name[g]}」을 입었다. ${OUTFITS[pick[i]].look}.`);
  }
  const match = pick.filter((k) => k === R.concept).length;
  I.outfitMatch = match;
  if (match === 2) await say('스타일리스트 미나', '완벽해! 둘이 서 있기만 해도 테마가 보여.');
  else if (match === 1) await say('스타일리스트 미나', `음… ${N(pick[0] === R.concept ? 1 : 0)} 쪽은 오늘 테마랑 조금 어긋나는데. 뭐, 시간이 없어!`);
  else await say('스타일리스트 미나', '…진심이야? 오늘 테마는 「' + R.concept + '」라니까. 이제 갈아입을 시간 없어!');
  if (pick[0] === pick[1]) { addTrust(2); await narr('둘이 똑같은 옷을 골랐다. 거울 앞에서 서로를 보고 웃음이 터졌다. (호흡 +2)'); }
  return 3 + 6 * match;
}

// ---------- 대기실 사람들 ----------
Story.idolCoach = async (p) => {
  const I = S.idol, k = 'coach' + I.round;
  if (I.talked[k]) { await say('도 코치', '연습한 대로만 해. 손끝까지, 박자 끝까지.'); return; }
  I.talked[k] = true;
  const hints = [
    '몽환은 발끝이 땅에 안 닿는 것처럼 춤춰야 해. 둥실, 둥실. 오르골 소리에 몸을 맡겨.',
    '청량은 점프야! 박마다 통통 튀어. 여름 바다에 뛰어드는 기분으로.',
    '카리스마는 멈춤이 반이야. 세 박은 꾹 참았다가, 네 번째 박에 확 꺾어.',
  ];
  await say('도 코치', hints[I.round]);
  const c = await choose(['한 번 더 맞춰 봐요 (어필 +5)', '괜찮아요, 쉴게요'], p, '도 코치가 박자를 세어 준다');
  if (c === 0) { addAppeal(5); await narr(`둘은 거울 앞에서 동선을 다시 맞췄다. 발끝이 한 박자도 어긋나지 않는다. (어필 +5)`); }
  else { addTrust(2); await narr('둘은 나란히 앉아 숨을 골랐다. (호흡 +2)'); }
};
Story.idolStylist = async (p) => {
  const I = S.idol, k = 'style' + I.round;
  if (I.talked[k]) { await say('스타일리스트 미나', '옷깃 만지지 마! 다 망가져!'); return; }
  I.talked[k] = true;
  const lines = [
    '오늘 조명은 연보라랑 분홍이래. 반짝이 메이크업이 둥둥 떠 보일 거야.',
    '여름엔 땀이 문제야. 물 많이 마시고, 웃을 때 이 보이게 활짝!',
    '흑백 무대는 표정이 다 보여. 웃지 마. 눈빛으로만 말해.',
  ];
  await say('스타일리스트 미나', lines[I.round]);
  addAppeal(3);
  await narr(`미나가 ${N(p)}의 머리를 매만지고 ${['별 모양 핀', '레몬 모양 핀', '은색 귀걸이'][I.round]}을 달아 주었다. (어필 +3)`);
};
Story.idolRival = async (p) => {
  const I = S.idol, R = ROUNDS[I.round], k = 'rival' + I.round;
  if (I.talked[k]) { await say(R.rivalA, '무대에서 보자.'); return; }
  I.talked[k] = true;
  if (I.round === 0) {
    await say(R.rivalA, '안녕! 우리 다음 순서 팀이지? 우린 페탈스야. 몽환 테마라니, 꽃잎이 흩날리는 꿈으로 갈 거야!');
    await say(R.rivalA, '근데 너희 둘, 진짜 친해 보인다. 무대에서도 그게 보이면 좋겠다!');
    const c = await choose(['"우리도 질 생각 없어!"', '"같이 좋은 무대 만들자."'], p);
    if (c === 0) { addFans(80); await narr('패기 넘치는 한마디가 대기실 카메라에 잡혔다. (팬 +80)'); }
    else { addTrust(2); await say(R.rivalA, '응! 우리 둘 다 올라가면 좋겠다.'); await narr('(호흡 +2)'); }
  } else if (I.round === 1) {
    await say(R.rivalA, '…너희가 페탈스를 이긴 팀이야? 청량이라니, 우리한텐 안 어울리는 테마지.');
    await say(R.rivalA, '그래도 우린 우리 식으로 간다. 시원한 게 아니라, 서늘하게.');
    const c = await choose(['"우리는 제대로 시원하게 갈게."', '"…그 서늘함, 멋있다."'], p);
    if (c === 0) { addAppeal(2); await say(R.rivalA, '흥, 기대할게.'); await narr('(어필 +2)'); }
    else { addTrust(1); await say(R.rivalA, '……칭찬은 무대 끝나고 해.'); await narr('(호흡 +1)'); }
  } else {
    await say(R.rivalA, '결승까지 왔구나. 지난 시즌, 우리도 너희처럼 둘이었어. 지금도 둘이고.');
    await say(R.rivalA, '하나만 알려 줄게. 마지막 무대에선 기술보다 둘이 서로를 얼마나 믿는지가 보여.');
    if (S.trust < 60) await say(R.rivalA, '…지금의 너희는 아직, 서로를 다 보여 주진 않은 것 같은데.');
    else await say(R.rivalA, '너희는… 무서운 상대네.');
  }
};
const STUDIO_SPOTS = [
  {
    name: '전구 화장대 거울', at: [[1, 1], [2, 1], [3, 1], [4, 1]],
    look: async () => {
      const I = S.idol, k = 'mirror' + I.round;
      if (I.talked[k]) { await narr('전구 거울 속에서 무대 의상을 입은 두 사람이 웃고 있다.'); return; }
      I.talked[k] = true;
      await narr('전구가 빙 둘러 켜진 거울 앞에 둘이 나란히 앉았다. 반짝이 메이크업이 조명에 반짝인다.');
      const r = await joint(['"오늘 진짜 예쁘다."', '"심장 터질 것 같아!"', '"앗, 이에 립스틱 묻었어."', '말없이 엄지를 척 올린다'], '거울 속 서로에게 한마디');
      const has = (v) => r[0] === v || r[1] === v;
      if (r[0] === r[1]) {
        addTrust(4);
        await narr([
          '동시에 같은 말을 해 버렸다. 둘 다 웃음이 터졌다. (호흡 +4)',
          '둘 다 두근거리고 있었다. 그게 오히려 힘이 됐다. (호흡 +4)',
          '서로의 이를 가리키며 동시에 외쳤다. …둘 다 진짜로 묻어 있었다. 거울 앞에서 한참 웃었다. (호흡 +4)',
          '거울 속 엄지 두 개가 나란히 올라갔다. 말이 필요 없었다. (호흡 +4)',
        ][r[0]]);
      } else if (has(2)) {
        addTrust(2); addAppeal(1);
        await narr('「진짜?」 화들짝 놀라 거울에 얼굴을 들이밀었다. …농담이었다. 덕분에 어깨의 힘이 쭉 빠졌다. (호흡 +2, 어필 +1)');
      } else if (has(3)) {
        addTrust(2);
        await narr('대답 대신 올라온 엄지 하나. 그걸로 충분했다. (호흡 +2)');
      } else { addTrust(1); await narr('한 명은 웃고 한 명은 두근거렸다. 거울 속에서 새끼손가락을 걸었다. (호흡 +1)'); }
    },
  },
  {
    name: '무대 모니터', at: [[8, 1], [13, 1]],
    look: async () => {
      const I = S.idol, k = 'spk' + I.round;
      await narr(`모니터 속 시상식 무대. 객석을 가득 채운 응원봉이 ${['은하수처럼', '파도처럼', '별빛처럼'][S.idol.round]} 흔들린다.\n스피커에서 오늘 무대 반주가 작게 흘러나온다.`);
      if (I.talked[k]) return;
      I.talked[k] = true;
      addAppeal(2);
      await narr('박자를 몸에 새겼다. (어필 +2)');
    },
  },
  {
    name: '「드림 어워즈」 포스터', at: [[9, 1], [10, 1], [11, 1]],
    look: async () => { await narr('「2026 드림 어워즈 · 올해의 무대」\n연말 시상식의 마지막 순서, 신인 듀오 서바이벌 무대. 우승 팀은 오늘 밤 데뷔 무대를 선다.'); },
  },
  {
    name: '의상 행거', at: [[14, 1], [15, 1], [16, 1], [17, 1]],
    look: async () => { await narr(['별가루 드레스, 리본 재킷, 별 모양 귀걸이. 조명을 받으면 무지개색으로 빛나는 옷들.', '하늘색 반팔, 레몬 무늬 셔츠, 수박색 반바지. 옷걸이마다 여름 냄새가 난다.', '검은 턱시도, 흰 셔츠, 은빛 시퀸 드레스. 흑백만으로 이렇게 화려할 수 있다니.'][S.idol.round]); },
  },
  {
    name: '소파', at: [[18, 2], [18, 3], [18, 4]],
    look: async () => {
      const I = S.idol, k = 'sofa' + I.round;
      if (I.talked[k]) { await narr('푹신한 소파. 지금 앉으면 일어나기 싫어질 것 같다.'); return; }
      I.talked[k] = true;
      addTrust(2);
      await narr(`잠깐 나란히 앉아 ${['딸기우유', '레몬에이드', '따뜻한 보리차'][S.idol.round]}를 나눠 마셨다. (호흡 +2)`);
    },
  },
  {
    name: '간식 테이블', at: [[1, 6], [1, 7]],
    look: async () => { await narr(['팬들이 보낸 컵케이크가 가득하다. 크림 위에 둘의 이름이 하트와 함께 적혀 있다.', '수박 조각과 오렌지 주스. 「여름 무대 화이팅!」 쪽지가 붙어 있다.', '탄산수 잔과 흑백 마카롱. 「올해의 무대는 너희 거야」 카드가 놓여 있다.'][S.idol.round]); },
  },
  {
    name: '응원 꽃다발', at: [[1, 11], [18, 11]],
    look: async () => {
      const I = S.idol, k = 'flower' + I.round;
      await narr('「첫 무대 축하해! 끝까지 응원할게」 리본에 적힌 손글씨.');
      if (I.talked[k]) return;
      I.talked[k] = true;
      addFans(30);
      await narr('꽃다발 앞에서 찍은 사진을 올리자 응원 댓글이 달렸다. (팬 +30)');
    },
  },
];

// =============================================================
//  무대 전 이벤트: 예선은 팬들과 만나는 개인 방송, 준결승은 아이돌 운동회 육상 대회,
//  결승만 대기실에서 준비하고 무대에 오른다
// =============================================================
WALK.add('0'); WALK.add('{'); WALK.add('-'); WALK.add(':');
Object.assign(EXTRA_TILES, {
  0: ({ Rc, P, v, T }) => {   // 방송 스튜디오 바닥: 하트 무늬 러그
    Rc(0, 0, 16, 16, T.fa); Rc(0, 0, 8, 8, T.fb); Rc(8, 8, 8, 8, T.fb);
    if (v === 1) { const c = '#ffc4de'; P(3, 4, c); P(5, 4, c); Rc(3, 5, 3, 1, c); P(4, 6, c); }
    if (v === 2) { P(11, 11, '#ffffff'); P(4, 12, '#ffe9a6'); }
  },
  '<': ({ Rc, P, f, T }) => {   // 채팅창이 흐르는 모니터
    Rc(0, 0, 16, 16, T.wall); Rc(0, 13, 16, 3, T.base);
    Rc(1, 1, 14, 11, '#4a4560'); Rc(2, 2, 12, 9, '#1c1a2a');
    const cols = ['#ff9ccf', '#9fd8ff', '#ffd36e', '#b9f0c8', '#ffffff'];
    for (let k = 0; k < 4; k++) { const y = 3 + k * 2; Rc(3, y, 2, 1, cols[(k + f) % 5]); Rc(6, y, 3 + ((k * 3 + f) % 5), 1, '#c8c0dc'); }
  },
  '>': ({ Rc, P, f, T }) => {   // 「ON AIR」 네온
    Rc(0, 0, 16, 16, T.wall); Rc(0, 13, 16, 3, T.base);
    Rc(1, 3, 14, 7, '#2a1a2e'); const on = f % 2 ? '#ff4a7a' : '#ff8ab0';
    Rc(2, 4, 12, 1, on); Rc(2, 8, 12, 1, on); Rc(2, 4, 1, 5, on); Rc(13, 4, 1, 5, on);
    for (const x of [4, 6, 9, 11]) Rc(x, 6, 1, 1, '#ffffff');
  },
  N: ({ Rc, P, T }) => {   // 링 조명
    Rc(0, 0, 16, 16, T.fa); Rc(0, 0, 8, 8, T.fb); Rc(8, 8, 8, 8, T.fb);
    Rc(4, 1, 8, 1, '#ffffff'); Rc(4, 8, 8, 1, '#ffffff'); Rc(3, 2, 1, 6, '#ffffff'); Rc(12, 2, 1, 6, '#ffffff');
    Rc(4, 2, 8, 6, 'rgba(255,250,220,0.55)'); Rc(7, 9, 2, 5, '#8a8aa0'); Rc(5, 14, 6, 1, '#6a6a80');
  },
  i: ({ Rc, P, f, T }) => {   // 삼각대 위 카메라
    Rc(0, 0, 16, 16, T.fa); Rc(0, 0, 8, 8, T.fb); Rc(8, 8, 8, 8, T.fb);
    Rc(4, 2, 9, 6, '#2a2a34'); Rc(2, 3, 3, 4, '#3a3a48'); P(3, 4, '#9fd8ff'); Rc(10, 3, 2, 2, f % 2 ? '#ff3a5a' : '#801a2a');
    Rc(7, 8, 2, 4, '#6a6a80'); P(5, 13, '#6a6a80'); P(6, 12, '#6a6a80'); P(10, 12, '#6a6a80'); P(11, 13, '#6a6a80');
  },
  '(': ({ Rc, P, v, T }) => {   // 인형 선반
    Rc(0, 0, 16, 16, T.wall); Rc(0, 13, 16, 3, T.base);
    Rc(0, 10, 16, 2, '#e8c8a8'); Rc(0, 12, 16, 1, '#c8a888');
    const c = [['#ffd0e0', '#ff9ccf'], ['#d8ccff', '#b49be8'], ['#fff0b0', '#ffd36e']][v % 3];
    Rc(2, 5, 5, 5, c[0]); Rc(2, 4, 2, 2, c[0]); Rc(5, 4, 2, 2, c[0]); P(3, 7, '#2a2a34'); P(5, 7, '#2a2a34'); P(4, 8, c[1]);
    Rc(9, 6, 5, 4, c[1]); Rc(10, 4, 3, 3, c[1]); P(10, 5, '#2a2a34'); P(12, 5, '#2a2a34');
  },
  '{': ({ Rc, P, v }) => {   // 육상 트랙
    Rc(0, 0, 16, 16, '#e0704a'); Rc(0, 15, 16, 1, '#ffffff');
    if (v === 1) { P(4, 5, '#c85a38'); P(11, 9, '#c85a38'); }
    if (v === 2) { P(8, 3, '#f08a62'); P(2, 11, '#f08a62'); }
  },
  '-': ({ Rc, P, v }) => {   // 잔디
    Rc(0, 0, 16, 16, v % 2 ? '#7ccf5a' : '#6cc04c');
    P(3, 4, '#9ae070'); P(10, 9, '#9ae070'); P(13, 2, '#5aa83c');
  },
  ':': ({ Rc }) => {   // 결승선 (체크무늬)
    Rc(0, 0, 16, 16, '#e0704a'); Rc(0, 15, 16, 1, '#ffffff');
    for (let y = 0; y < 16; y += 4) { Rc(5, y, 3, 2, '#ffffff'); Rc(8, y + 2, 3, 2, '#ffffff'); Rc(5, y + 2, 3, 2, '#1a1a1a'); Rc(8, y, 3, 2, '#1a1a1a'); }
  },
  ';': ({ Rc, P }) => {   // 관중석 난간
    Rc(0, 0, 16, 16, '#3aa8e0'); Rc(0, 2, 16, 2, '#ffffff'); Rc(0, 9, 16, 2, '#ffffff');
    for (let x = 1; x < 16; x += 5) Rc(x, 2, 1, 12, '#ffffff');
    Rc(0, 14, 16, 2, '#2c86b8');
  },
});
Object.assign(LIGHT_TILES, { N: ['rgba(255,250,220,', 26], '>': ['rgba(255,90,140,', 18] });
const rowsOK = (rows) => { rows.forEach((r) => { if (r.length !== 20) console.error('map row', r); }); return rows; };
MAPS.bcast = {
  name: '꿈빛 라이브 방송 스튜디오',
  indoor: true, bright: true,
  rows: rowsOK([
    '12121212>>2121212121',
    '1<<<<1(((9+9(((17771',
    '1*000000000000000081',
    '10000000000000000081',
    '10000000000000000001',
    '1$00000N0000N0000001',
    '1$000000000000000001',
    '10000000000000000001',
    '10000000000000000001',
    '1000000000ii00000001',
    '10000000000000000001',
    '16000000000000000061',
    '10000000000000000001',
    '10000000000000000001',
    '111111111!!111111111',
  ]),
  exits: [
    { x: 9, y: 14, to: 'stage', arr: [[8, 7], [11, 7]] },
    { x: 10, y: 14, to: 'stage', arr: [[8, 7], [11, 7]] },
  ],
  npcs: [
    { id: 'coach', x: 15, y: 9, spr: 'human', pal: 'coach', style: 'short55', script: 'idolCoach' },
    { id: 'stylist', x: 16, y: 6, spr: 'human', pal: 'stylist', style: 'braid', script: 'idolStylist' },
    { id: 'petal1', x: 4, y: 9, spr: 'human', pal: 'petal1', style: 'twin', script: 'idolRival', show: () => S && S.idol && S.idol.round === 0 && G.mapId === 'bcast' && !S.idol.live },
  ],
  coins: [], items: [],
};
MAPS.track = {
  name: '드림 스포츠 페스티벌 운동장',
  rows: rowsOK([
    'ZZZZZZZZZZZZZZZZZZZZ',
    'UUUUUUUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUUUUUUUU',
    ';;;;;;;;;;;;;;;;;;;;',
    '{{{{{{{{{{{{{{{{{:{{',
    '{{{{{{{{{{{{{{{{{:{{',
    '{{{{{{{{{{{{{{{{{:{{',
    '{{{{{{{{{{{{{{{{{:{{',
    '--------------------',
    '--------------------',
    '--------------------',
    '--------------------',
    '--------------------',
    '--------------------',
    '--------------------',
  ]),
  exits: [],
  npcs: [
    { id: 'mc', x: 4, y: 9, spr: 'human', pal: 'mc', style: 'short55', show: () => S && S.idol && S.idol.mc && G.mapId === 'track' },
    { id: 'coach', x: 6, y: 10, spr: 'human', pal: 'coach', style: 'short55' },
    { id: 'stylist', x: 13, y: 10, spr: 'human', pal: 'stylist', style: 'braid' },
    { id: 'moon1', x: 15, y: 9, spr: 'human', pal: 'moon1', style: 'short3' },
    { id: 'moon2', x: 16, y: 9, spr: 'human', pal: 'moon2', style: 'short55' },
  ],
  coins: [], items: [],
};
SCENE_POS.bcast = [[9, 3, 'down'], [10, 3, 'down']];
SCENE_POS.track = [[9, 9, 'down'], [10, 9, 'down']];

// ---------- 라이브 채팅 (방송 화면 오른쪽에 흐른다) ----------
const FAN_NICK = ['별사탕', '꿈나무', '새벽세시', '응원봉장인', '레몬젤리', '오르골', '보라구름', '1호팬', '덕질은인생', '퇴근길', '구름빵', '말랑콩'];
const CHAT_POOL = ['ㅋㅋㅋㅋㅋ', '귀여워ㅠㅠ', '방송 켜진 거 실화?', '오늘 의상 뭐 입어요?', '꿈빛 라이브 최고', '목소리 너무 좋아', '손하트 해 주세요!', '본방 사수합니다', '우리 팀 우승 가자', '둘이 케미 미쳤다', '화면 밝기 최고', '첫 방송 축하해요!'];
function liveStart() {
  G.live = { lines: [], viewers: 120, gifts: 0, next: G.frame + 40, hearts: [] };
  S.idol.live = true;
  G.overlayDraw = drawLive;
  sfx('shutter'); sfx('sparkle', 0.6);
}
function liveStop() { G.live = null; G.overlayDraw = null; if (S && S.idol) S.idol.live = false; }
function chat(lines) {   // 정해진 반응을 채팅창에 올린다
  if (!G.live) return;
  for (const l of lines) G.live.lines.push({ who: l[0], text: l[1], col: l[2] || '#ffd0e4' });
  G.live.lines = G.live.lines.slice(-14);
  sfx('chat');
}
function liveBoost(v, gifts = 0) { if (G.live) { G.live.viewers += v; G.live.gifts += gifts; for (let k = 0; k < 6; k++) G.live.hearts.push({ x: 150 + Math.random() * 80, y: 150, t: G.frame + k * 6 }); } }
function drawLive(c) {
  const L = G.live; if (!L) return;
  if (G.frame >= L.next) {
    L.next = G.frame + 50 + Math.floor(Math.random() * 60);
    L.lines.push({ who: FAN_NICK[Math.floor(Math.random() * FAN_NICK.length)], text: CHAT_POOL[Math.floor(Math.random() * CHAT_POOL.length)], col: ['#ff9ccf', '#9fd8ff', '#ffd36e', '#b9f0c8'][Math.floor(Math.random() * 4)] });
    L.lines = L.lines.slice(-14);
    L.viewers += Math.floor(Math.random() * 40);
  }
  const X = 150, W = 88;
  c.fillStyle = 'rgba(20,14,36,0.72)'; c.fillRect(X, 24, W, VH - 28);   // 위의 「기록」「외모」 버튼 아래부터
  c.fillStyle = '#ff3a6a'; c.fillRect(X + 3, 27, 22, 9);
  c.font = '7px Galmuri11, monospace'; c.textBaseline = 'top'; c.textAlign = 'left';
  c.fillStyle = '#ffffff'; c.fillText('LIVE', X + 6, 28);
  c.fillStyle = '#e8dcf0'; c.fillText(`시청 ${L.viewers.toLocaleString()}`, X + 28, 28);
  c.fillStyle = '#ffd36e'; c.fillText(`꿈사탕 ${L.gifts}`, X + 4, 39);
  // 아래에서 위로 쌓이는 채팅
  let y = VH - 12;
  for (let k = L.lines.length - 1; k >= 0 && y > 54; k--) {
    const l = L.lines[k];
    const words = [...l.text];
    const rows = []; let cur = '';
    const nickW = c.measureText(l.who + ' ').width;
    for (const ch of words) { const lim = rows.length ? W - 8 : W - 8 - nickW; if (c.measureText(cur + ch).width > lim) { rows.push(cur); cur = ''; } cur += ch; }
    rows.push(cur);
    y -= rows.length * 9;
    c.fillStyle = l.col; c.fillText(l.who, X + 4, y);
    c.fillStyle = '#ffffff';
    rows.forEach((r, i) => c.fillText(r, i ? X + 4 : X + 4 + nickW, y + i * 9));
    y -= 2;
  }
  // 하트가 떠오른다
  L.hearts = L.hearts.filter((h) => G.frame - h.t < 70);
  for (const h of L.hearts) {
    const a = G.frame - h.t; if (a < 0) continue;
    c.globalAlpha = 1 - a / 70; c.fillStyle = '#ff6a9a';
    const hx = h.x + Math.sin(a / 8) * 4, hy = h.y - a;
    c.fillRect(hx, hy, 2, 2); c.fillRect(hx + 3, hy, 2, 2); c.fillRect(hx, hy + 1, 5, 2); c.fillRect(hx + 1, hy + 3, 3, 1); c.fillRect(hx + 2, hy + 4, 1, 1);
    c.globalAlpha = 1;
  }
  c.textBaseline = 'alphabetic';
}

const BCAST_SPOTS = [
  {
    name: '채팅 모니터', at: [[1, 1], [2, 1], [3, 1], [4, 1]],
    look: async () => {
      const I = S.idol;
      await narr('대기 화면인데도 채팅이 올라오고 있다. 「방송 언제 켜요?」 「오늘 의상 궁금해!」');
      if (I.talked.chatmon) return;
      I.talked.chatmon = true; addAppeal(2);
      await narr('팬들이 궁금해하는 걸 미리 메모해 두었다. (어필 +2)');
    },
  },
  {
    name: '방송 카메라', at: [[10, 9], [11, 9]],
    look: async () => {
      const I = S.idol;
      await narr('빨간 녹화 불이 깜빡인다. 렌즈 속에 둘의 모습이 작게 비친다.');
      if (I.talked.cam) return;
      I.talked.cam = true; addTrust(2);
      await narr('렌즈를 보며 같이 손하트 연습을 했다. 둘 다 각도가 엉망이라 웃음이 터졌다. (호흡 +2)');
    },
  },
  {
    name: '링 조명', at: [[7, 5], [12, 5]],
    look: async () => { await narr('동그란 조명이 얼굴을 하얗게 비춘다. 별가루 메이크업이 한층 반짝인다.'); },
  },
  {
    name: '「ON AIR」 네온', at: [[8, 0], [9, 0]],
    look: async () => { await narr('분홍 네온 「ON AIR」. 아래 문으로 나가면 방송 부스, 방송이 시작된다.'); },
  },
  {
    name: '인형 선반', at: [[6, 1], [7, 1], [8, 1], [12, 1], [13, 1], [14, 1]],
    look: async () => {
      const I = S.idol;
      await narr('팬들이 보낸 인형이 줄지어 앉아 있다. 둘을 닮은 인형 한 쌍도 있다.');
      if (I.talked.plush) return;
      I.talked.plush = true; addFans(40);
      await narr('인형 한 쌍을 들고 찍은 사진에 「똑같아!」 댓글이 줄줄이 달렸다. (팬 +40)');
    },
  },
  {
    name: '의상 행거', at: [[16, 1], [17, 1], [18, 1]],
    look: async () => { await narr('별가루 드레스, 리본 재킷, 별 모양 귀걸이. 조명을 받으면 무지개색으로 빛나는 옷들.'); },
  },
  {
    name: '간식 테이블', at: [[1, 5], [1, 6]],
    look: async () => { await narr('팬들이 보낸 컵케이크가 가득하다. 크림 위에 둘의 이름이 하트와 함께 적혀 있다.'); },
  },
  {
    name: '응원 꽃다발', at: [[1, 11], [18, 11]],
    look: async () => {
      const I = S.idol;
      await narr('「첫 방송 축하해! 끝까지 응원할게」 리본에 적힌 손글씨.');
      if (I.talked.flower0) return;
      I.talked.flower0 = true; addFans(30);
      await narr('꽃다발 사진을 올리자 응원 댓글이 달렸다. (팬 +30)');
    },
  },
  { name: '소파', at: [[18, 2], [18, 3]], look: async () => { await narr('방송 때 앉을 분홍 소파. 쿠션에 별이 수놓아져 있다.'); } },
];

// 예선 전: 팬들과 만나는 개인 방송 「꿈빛 라이브」
async function liveShow() {
  const I = S.idol, A = N(0), B = N(1), U = I.unit;
  // 두 사람은 화면 가운데 (오른쪽 채팅창에 가리지 않게 살짝 왼쪽)
  scene('bcast', { chars: [[9, 7, 'down'], [10, 7, 'down']], focus: [10.4, 7] });
  liveStart();
  await narr('「ON AIR」 불이 들어왔다. 화면 오른쪽으로 채팅이 쏟아지기 시작한다.');
  chat([['1호팬', '켜졌다!!!', '#ffd36e'], ['별사탕', `${U} 첫 방송 ㅠㅠ`, '#ff9ccf']]);
  // ① 오프닝 인사 (함께 선택)
  const g = await joint([`"안녕하세요, 「${U}」입니다!"`, '카메라에 얼굴을 바짝 들이댄다', '손하트를 날린다', '"…어, 이거 켜진 거야?"'], '첫인사');
  const GREET = [
    [['오르골', '정석 인사 좋아요'], ['꿈나무', '목소리 떨리는 거 귀여워']],
    [['새벽세시', '얼굴이 화면을 꽉 채움ㅋㅋㅋ'], ['구름빵', '모공까지 보여요(칭찬)']],
    [['레몬젤리', '손하트 받았다!!'], ['보라구름', '심장 아파']],
    [['말랑콩', '켜졌어요ㅋㅋㅋㅋ'], ['퇴근길', '첫 방송 레전드 예약']],
  ];
  chat(GREET[g[0]].concat(g[1] !== g[0] ? GREET[g[1]] : []));
  if (g[0] === g[1]) { addTrust(3); addFans(120); liveBoost(300, 20); await narr(`둘이 똑같이 움직였다. 채팅창이 「ㅋㅋㅋ」로 가득 찼다. (호흡 +3, 팬 +120)`); }
  else { addFans(80); liveBoost(180, 8); await narr('한 명은 인사, 한 명은 딴짓. 엇박자 오프닝에 채팅창이 웃음바다가 됐다. (팬 +80)'); }
  // ② 시청자 미션 (한 사람이 고른다)
  await say('도 코치', '(카메라 뒤에서 스케치북을 든다) 「시청자 미션 하나 골라!」');
  chat([['응원봉장인', '미션! 미션!'], ['1호팬', '안무 미리보기 해 주세요', '#ffd36e'], ['꿈나무', '서로 칭찬 릴레이!!'], ['오르골', '사연 읽어 주세요']]);
  const m = await choose(['몽환 안무 미리보기 (어필 +5)', '서로 칭찬 릴레이 10초 (호흡 +4)', '팬 사연 읽어 주기 (팬 +250)', '오르골 반주 맞히기 퀴즈 (팬 +120, 어필 +2)'], 1, '채팅에서 올라온 미션');
  if (m === 0) {
    addAppeal(5); liveBoost(400, 30); sfx('sparkle');
    await narr('소파에서 일어나 후렴 동작을 살짝 보여 주었다. 발끝이 둥실 떠오르는 동작. (어필 +5)');
    chat([['보라구름', '헐 이 안무 뭐야'], ['레몬젤리', '무대 꼭 본다']]);
  } else if (m === 1) {
    addTrust(4); liveBoost(350, 25);
    await say(A, fillAddr('{너는} 웃을 때 눈이 없어져. …그게 좋아.', 0, 1));
    await say(B, fillAddr('{너는} 긴장하면 귀가 빨개져. 지금도 빨개.', 1, 0));
    await narr('10초가 이렇게 길 줄이야. 둘 다 얼굴이 빨개졌다. (호흡 +4)');
    chat([['구름빵', '이게 무슨 방송이야 (최고)'], ['새벽세시', '귀 빨간 거 맞음ㅋㅋ']]);
  } else if (m === 2) {
    addFans(250); liveBoost(300, 40);
    await narr('「오디션에서 떨어진 날, 두 분 영상 보고 다시 연습했어요.」\n사연을 읽다가 목이 메었다. 채팅창이 조용해졌다가, 하트로 가득 찼다. (팬 +250)');
    chat([['오르골', '제 사연이에요ㅠㅠ'], ['말랑콩', '같이 울었다']]);
  } else {
    addFans(120); addAppeal(2); liveBoost(280, 15);
    await narr('오르골 반주 다섯 마디만 듣고 곡 제목 맞히기. 둘 다 한 번에 맞혔다. (팬 +120, 어필 +2)');
    chat([['응원봉장인', '절대음감이야?'], ['퇴근길', '예선 곡도 오르골이래요']]);
  }
  // ③ 돌발 질문 (함께 선택)
  chat([['꿈나무', '질문! 둘 중에 누가 더 잠꾸러기예요?']]);
  const q = await joint([A, B, '둘 다', '"비밀이에요."'], '채팅 질문: 누가 더 잠꾸러기?');
  if (q[0] === q[1]) {
    addTrust(3); addFans(150); liveBoost(300, 20);
    await narr(`동시에 같은 대답. ${q[0] < 2 ? `${J(N(q[0]), '이', '가')} 억울한 얼굴로 손을 들었다.` : '채팅창이 「역시」로 도배됐다.'} (호흡 +3, 팬 +150)`);
  } else {
    addFans(100); liveBoost(150, 10);
    await narr('서로 다른 대답에 작은 말다툼이 시작됐다. 시청자 수가 오히려 늘었다. (팬 +100)');
  }
  chat([['1호팬', '예선 무대 응원할게요!!', '#ffd36e'], ['페탈스 봄이', '우리도 보고 있어~ 무대에서 봐!', '#ffb0d0']]);
  const L = G.live;
  addFans(Math.round(L.viewers / 10) + L.gifts * 2);
  sfx('fanfare');
  await narr(`방송 종료. 최고 시청자 ${L.viewers.toLocaleString()}명, 받은 꿈사탕 ${L.gifts}개. (팬 +${Math.round(L.viewers / 10) + L.gifts * 2})`);
  liveStop();
}

// ---------- 준결승 전: 아이돌 운동회 「레몬 로드 이어달리기」 (조작자 한 명) ----------
//  화면 안쪽(지평선)으로 뻗은 길을 달린다. ◀ ▶ 로 좌우로 움직여 콘을 피하고, ▲ 로 점프해 웅덩이와 허들을 넘는다.
//  레몬을 먹으면 팬이 늘고, 부딪히면 넘어져 느려진다. 반을 달리면 바통이 다음 사람에게 넘어간다
const DASH_RIVALS = [
  { name: '아스트라', col: '#a8d0ff', time: 25.5 },
  { name: '블랙문', col: '#ff7a7a', time: 27.0 },
  { name: '페탈스', col: '#ffb0d0', time: 29.5 },
];
const DASH_LEN = 1200, DASH_VMAX = 56, DASH_VIEW = 260;
function dashCourse() {
  const rnd = seeded(4242 + Math.floor(Math.random() * 1000));
  const objs = [];
  let d = 70;
  while (d < DASH_LEN - 40) {
    const r = rnd();
    if (Math.abs(d - DASH_LEN / 2) < 50) { d += 50; continue; }    // 바통 구간은 비워 둔다
    if (r < 0.16) objs.push({ d, k: 'hurdle', x: 0 });
    else if (r < 0.5) objs.push({ d, k: 'cone', x: [-0.62, 0, 0.62][Math.floor(rnd() * 3)] });
    else if (r < 0.72) objs.push({ d, k: 'puddle', x: [-0.5, 0.5][Math.floor(rnd() * 2)] });
    else {   // 레몬 줄
      const x = [-0.62, 0, 0.62][Math.floor(rnd() * 3)];
      for (let k = 0; k < 3; k++) objs.push({ d: d + k * 9, k: 'lemon', x });
    }
    if (rnd() < 0.3) { const x = [-0.62, 0.62][Math.floor(rnd() * 2)]; objs.push({ d: d + 4, k: 'cone', x }); }
    d += 38 + rnd() * 34;
  }
  return objs;
}
function relayRace() {
  return new Promise((resolve) => {
    hideDialog();
    const GO = 3.0, t0 = performance.now() / 1000;
    const now = () => performance.now() / 1000 - t0 - GO;
    const me = { dist: 0, vel: 0, x: 0, tx: 0, jumpT: -9, fallT: -9, leg: 0, lemons: 0, hits: 0, fin: null, passT: -9 };
    const objs = dashCourse();
    const rivals = DASH_RIVALS.map((r) => ({ ...r, time: r.time + (Math.random() * 1.2 - 0.6) }));
    let done = false, msg = '', msgT = -9, lastT = 0;
    sfx('racego');
    $('place').classList.add('hidden');
    $('idle').innerHTML = `<span class="goal">🍋 레몬 로드 이어달리기 1200m</span>\n${IS_TOUCH ? '◀ ▶ 버튼' : '◀ ▶ (또는 A D)'}로 좌우로 움직여 콘을 피하고, ${IS_TOUCH ? '▲ 버튼' : '▲ (또는 W)'}으로 점프해 웅덩이와 허들을 넘으세요.\n레몬을 먹으면 팬이 늘어요. 600m에서 ${N(0)}가 ${N(1)}에게 바통을 넘깁니다.`;
    const air = (t) => t - me.jumpT < 0.62;
    G.rhythm = {
      relay: true, me, objs,
      input(p, a) {
        const t = now();
        if (done || t < 0) return;
        if (a === 'left') me.tx = Math.max(-0.62, me.tx - 0.62);
        else if (a === 'right') me.tx = Math.min(0.62, me.tx + 0.62);
        else if ((a === 'up' || a === 'act') && !air(t) && t - me.fallT > 0.5) { me.jumpT = t; sfx('step', 0.8); }
      },
      update() {
        if (done) return;
        const t = now(); if (t < 0) { lastT = 0; return; }
        const dt = Math.min(0.05, t - lastT); lastT = t;
        me.x += (me.tx - me.x) * Math.min(1, dt * 14);
        const down = t - me.fallT < 0.7;
        me.vel = down ? Math.max(8, me.vel - 60 * dt) : Math.min(DASH_VMAX, me.vel + 34 * dt);
        const prev = me.dist;
        me.dist += me.vel * dt;
        if (me.leg === 0 && me.dist >= DASH_LEN / 2) { me.leg = 1; me.passT = t; msg = '바통 터치!'; msgT = t; sfx('sparkle'); }
        // 발밑을 지나는 물건과 부딪혔는지
        for (const o of objs) {
          if (o.done || o.d > me.dist + 6 || o.d <= prev + 6 - 0.01) continue;   // 발밑(6m 앞에 그려진다)을 지날 때
          o.done = true;
          const same = o.k === 'hurdle' || Math.abs(o.x - me.x) < (o.k === 'puddle' ? 0.36 : 0.3);
          if (!same) continue;
          if (o.k === 'lemon') { me.lemons++; o.got = true; sfx('chat', 0.5); continue; }
          if (air(t) || down) continue;
          me.hits++; me.fallT = t; me.vel *= 0.3; msg = o.k === 'hurdle' ? '허들에 걸렸다!' : o.k === 'puddle' ? '첨벙!' : '콘에 부딪혔다!'; msgT = t; sfx('fail', 0.5);
        }
        if (me.dist >= DASH_LEN) {
          me.fin = t; done = true;
          const rank = rivals.filter((r) => r.time < me.fin).length + 1;
          msg = `${rank}위!`; msgT = t;
          sfx(rank === 1 ? 'fanfare' : 'clap');
          setTimeout(() => { G.rhythm = null; $('idle').innerHTML = ''; updateHUD(); resolve({ rank, time: me.fin, lemons: me.lemons, hits: me.hits, rivals }); }, 1800);
        }
      },
      draw(c) { drawDash(c, now(), me, objs, rivals, msg, msgT); },
    };
  });
}
function drawDash(c, t, me, objs, rivals, msg, msgT) {
  const HZ = 58, BOT = VH, CX = VW / 2;
  // 하늘, 바다, 해
  c.fillStyle = '#7ccff4'; c.fillRect(0, 0, VW, HZ);
  c.fillStyle = '#ffd23c'; c.fillRect(200, 27, 12, 12); c.fillStyle = '#fff6c0'; c.fillRect(203, 30, 3, 3);
  for (const [cx, cy] of [[24, 36], [62, 42], [170, 40]]) { c.fillStyle = '#ffffff'; c.fillRect(cx - 10, cy, 22, 4); c.fillRect(cx - 4, cy - 3, 12, 3); }
  c.fillStyle = '#2f9ad6'; c.fillRect(0, HZ - 10, VW, 10);
  c.fillStyle = '#ffffff'; for (let x = (t * 8) % 12 | 0; x < VW; x += 12) c.fillRect(x, HZ - 6, 4, 1);
  // 모래사장
  c.fillStyle = '#f4dca0'; c.fillRect(0, HZ, VW, BOT - HZ);
  const sc = (dz) => 1 / (1 + dz / 22);               // 앞으로의 거리 → 크기
  const yOf = (dz) => HZ + (BOT - HZ) * sc(dz);
  const half = (dz) => 112 * sc(dz);
  // 길 (줄무늬가 지나가며 속도가 느껴지게)
  for (let y = BOT - 1; y >= HZ; y--) {
    const s = (y - HZ) / (BOT - HZ); if (s <= 0.001) continue;
    const dz = 22 * (1 / s - 1), w = 112 * s;
    const band = Math.floor((me.dist + dz) / 14) % 2;
    c.fillStyle = band ? '#e0704a' : '#d46440'; c.fillRect(CX - w, y, w * 2, 1);
    c.fillStyle = '#ffffff'; c.fillRect(CX - w, y, Math.max(1, w * 0.05), 1); c.fillRect(CX + w - Math.max(1, w * 0.05), y, Math.max(1, w * 0.05), 1);
    if (band) { c.fillStyle = '#f6b89a'; c.fillRect(CX - w * 0.34, y, Math.max(1, w * 0.02), 1); c.fillRect(CX + w * 0.34, y, Math.max(1, w * 0.02), 1); }
    if (Math.floor((me.dist + dz) / 40) % 2 && s > 0.05) { c.fillStyle = '#ffffff'; c.fillRect(CX - w - w * 0.25, y, w * 0.08, 1); c.fillStyle = '#ff8a3c'; c.fillRect(CX + w + w * 0.17, y, w * 0.08, 1); }   // 길가 깃발
  }
  // 결승선과 바통 구역
  for (const [d, col] of [[DASH_LEN / 2, '#ffe066'], [DASH_LEN, '#ffffff']]) {
    const dz = d - me.dist; if (dz < 0 || dz > DASH_VIEW) continue;
    const y = yOf(dz), w = half(dz);
    c.fillStyle = col; c.fillRect(CX - w, y - Math.max(1, 3 * sc(dz)), w * 2, Math.max(1, 3 * sc(dz)));
  }
  // 물건 (멀리 있는 것부터)
  const vis = objs.filter((o) => !o.got && o.d - me.dist > -2 && o.d - me.dist < DASH_VIEW).sort((a, b) => b.d - a.d);
  for (const o of vis) {
    const dz = Math.max(0, o.d - me.dist), s = sc(dz), y = yOf(dz), x = CX + o.x * half(dz);
    const u = Math.max(1, 14 * s);
    if (o.k === 'cone') { c.fillStyle = '#ff8a3c'; c.fillRect(x - u * 0.15, y - u * 1.1, u * 0.3, u * 0.4); c.fillRect(x - u * 0.3, y - u * 0.7, u * 0.6, u * 0.4); c.fillStyle = '#ffffff'; c.fillRect(x - u * 0.28, y - u * 0.72, u * 0.56, u * 0.12); c.fillStyle = '#ff8a3c'; c.fillRect(x - u * 0.45, y - u * 0.3, u * 0.9, u * 0.3); }
    else if (o.k === 'puddle') { c.fillStyle = '#3aa8e0'; c.fillRect(x - u * 0.9, y - u * 0.22, u * 1.8, u * 0.22); c.fillStyle = '#8fd6f4'; c.fillRect(x - u * 0.5, y - u * 0.2, u * 0.4, u * 0.06); }
    else if (o.k === 'hurdle') { const w = half(dz); c.fillStyle = '#ffffff'; c.fillRect(CX - w * 0.9, y - u * 0.9, w * 1.8, u * 0.22); c.fillStyle = '#ff5a6a'; for (let k = 0; k < 6; k++) c.fillRect(CX - w * 0.9 + k * w * 0.32, y - u * 0.9, w * 0.14, u * 0.22); c.fillStyle = '#e8e8ec'; c.fillRect(CX - w * 0.9, y - u * 0.9, Math.max(1, u * 0.1), u * 0.9); c.fillRect(CX + w * 0.9 - Math.max(1, u * 0.1), y - u * 0.9, Math.max(1, u * 0.1), u * 0.9); }
    else { const b = Math.sin(t * 6 + o.d) * u * 0.1; c.fillStyle = '#ffd23c'; c.fillRect(x - u * 0.32, y - u * 0.9 + b, u * 0.64, u * 0.5); c.fillStyle = '#fff6c0'; c.fillRect(x - u * 0.16, y - u * 0.82 + b, u * 0.14, u * 0.14); c.fillStyle = '#7ed957'; c.fillRect(x, y - u * 1.02 + b, u * 0.16, u * 0.12); }
  }
  // 달리는 사람 (뒷모습)
  const who = me.leg === 0 ? 0 : 1;
  const ja = t - me.jumpT, jump = ja < 0.62 ? Math.sin(Math.PI * ja / 0.62) * 22 : 0;
  const down = t - me.fallT < 0.7;
  const img = getHumanSprite('c' + who, down ? (Math.floor(t * 10) % 2 ? 'left' : 'right') : 'up', CUST[who].style);
  const px = CX + me.x * 112 * sc(6), py = yOf(6);
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(px - 7 + jump / 6, py - 2, 14 - jump / 3, 3);
  const bob = me.vel > 5 && !jump ? (Math.floor(t * 12) % 2) : 0;
  c.save(); c.translate(Math.round(px), Math.round(py - jump - bob));
  if (down) c.rotate(Math.sin(t * 30) * 0.2);
  c.drawImage(img, -Math.round(img.width / 2), -img.height); c.restore();
  if (me.leg === 1 && t - me.passT < 1.5) { const p0 = getHumanSprite('c0', 'down', CUST[0].style); c.globalAlpha = 1 - (t - me.passT) / 1.5; c.drawImage(p0, Math.round(px - 40), Math.round(py - p0.height)); c.globalAlpha = 1; }
  // 위쪽: 진행 막대 (우리와 상대 팀)
  c.fillStyle = 'rgba(18,62,98,0.75)'; c.fillRect(0, 0, VW, 22);
  c.font = '7px Galmuri11, monospace'; c.textBaseline = 'middle'; c.textAlign = 'left';
  const bx = 52, bw = 150;
  c.fillStyle = '#ffffff'; c.fillRect(bx, 11, bw, 1); c.fillStyle = '#ffe066'; c.fillRect(bx + bw / 2, 8, 1, 7);
  const tt = Math.max(0, t);
  rivals.forEach((r, k) => { const f = Math.min(1, tt / r.time); c.fillStyle = r.col; c.fillRect(bx + bw * f - 1, 6 + k * 2, 3, 2); });
  c.fillStyle = PCOL[who]; c.fillRect(bx + bw * Math.min(1, me.dist / DASH_LEN) - 2, 12, 5, 5);
  c.fillStyle = '#ffffff'; c.fillText(`${Math.round(me.dist)}m`, 4, 8); c.fillText(`${tt.toFixed(1)}초`, 4, 17);
  c.fillStyle = '#ffd23c'; c.fillText(`🍋${me.lemons}`, 208, 11);
  c.textAlign = 'center'; c.fillStyle = PCOL[who]; c.fillText(`${N(who)} 달리는 중`, VW / 2, 30);
  if (t < 0) { c.font = '20px Galmuri11, monospace'; c.fillStyle = '#ffffff'; c.fillText(String(Math.ceil(-t)), VW / 2, 90); }
  else if (t < 0.6) { c.font = '20px Galmuri11, monospace'; c.fillStyle = '#ffe066'; c.fillText('GO!', VW / 2, 90); }
  if (msg && t - msgT < 1.2) { c.globalAlpha = 1 - (t - msgT) / 1.2; c.font = '12px Galmuri11, monospace'; c.fillStyle = '#ffffff'; c.strokeStyle = '#123e62'; c.lineWidth = 2; c.strokeText(msg, VW / 2, 74); c.fillText(msg, VW / 2, 74); c.globalAlpha = 1; }
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
}

// 준결승 전: 아이돌 운동회 「드림 스포츠 페스티벌」
async function sportsDay() {
  const I = S.idol, A = N(0), B = N(1);
  I.mc = true;
  scene('track', { focus: [9.5, 5] });
  illust(null);
  sfx('applause', 0.7);
  await say('MC 하루', '여기는 「드림 스포츠 페스티벌」! 준결승 전에 몸 좀 풀어 볼까요? 오늘 순위는 무대 어필 점수로 이어집니다!');
  I.mc = false;
  await Story.idolCoach(0);
  await Story.idolStylist(1);
  await Story.idolRival(0);
  await say('MC 하루', '첫 종목, 「레몬 로드 이어달리기」! 해변 길 1200미터를 둘이 반씩 달립니다. 콘은 피하고, 웅덩이와 허들은 뛰어넘으세요!');
  const r = await relayRace();
  const AP = [10, 7, 4, 2][r.rank - 1], FN = [400, 250, 150, 80][r.rank - 1] + r.lemons * 10;
  addAppeal(AP); addFans(FN);
  await narr(`이어달리기 ${r.rank}위 · ${r.time.toFixed(1)}초 · 레몬 ${r.lemons}개 · 넘어짐 ${r.hits}번 (어필 +${AP}, 팬 +${FN})`);
  if (r.rank === 1) { sfx('popper'); await say('MC 하루', `1위는 「${I.unit}」! 아스트라를 제쳤어요!`); }
  else await say(B, r.hits <= 1 ? `${addr(1, 0)}, 바통 넘겨받을 때 진짜 든든했어.` : '모래가 왜 이렇게 미끄러워…');
  // 2인 3각 (함께 선택)
  await say('MC 하루', '마지막 종목은 2인 3각! 발목을 묶고, 출발 구령을 맞춰 주세요!');
  const k = await joint(['"하나, 둘!"', '"안쪽 발부터!"', '"왼발, 오른발!"', '말없이 눈빛만'], '2인 3각 출발 구령');
  if (k[0] === k[1]) {
    addAppeal(5); addTrust(3); addFans(200); sfx('fanfare');
    await narr('한 사람처럼 발이 맞았다. 결승선까지 한 번도 흔들리지 않았다. (어필 +5, 호흡 +3, 팬 +200)');
  } else {
    addTrust(-1); addFans(150); sfx('fail', 0.7);
    await narr('세 걸음 만에 나란히 넘어졌다. 잔디에 누워 한참 웃었다.\n…그 장면이 영상으로 퍼져 조회수가 폭발했다. (호흡 -1, 팬 +150)');
  }
  sfx('applause', 0.6);
  await narr('운동회가 끝났다. 땀을 닦고, 이제 준결승 무대로.');
}

// =============================================================
//  본편
// =============================================================
async function idolStory() {
  idolInit();
  const A = N(0), B = N(1);
  scene('stage', { bright: true });
  playRoom(SONGS.몽환);
  await opening('idol');
  await chapter('오프닝', '꿈의 무대');
  S.idol.mc = true;
  illust('idol_arena');
  await narr('12월의 마지막 밤. 한 해를 빛낸 무대만 오를 수 있다는 「드림 어워즈」 시상식장.');
  await narr('조명이 하나둘 켜지고, 관객석의 응원봉이 파도처럼 일렁인다.');
  sfx('applause', 0.7);
  await say('MC 하루', '여러분, 안녕하세요! 연말 「드림 어워즈」 특별 무대, 지금 시작합니다!');
  await say('MC 하루', '오늘 밤, 단 한 팀만이 「올해의 무대」 트로피를 들어 올립니다. 예선, 준결승, 그리고 결승!');
  illust('idol_backstage');
  await narr(`무대 뒤편. ${J(A, '과', '와')} ${J(B, '은', '는')} 서로의 손이 차갑다는 걸 알아차렸다.`);
  await say(A, `${addr(0, 1)}, 떨려?`);
  await say(B, fillAddr('…조금. {너는}?', 1, 0));
  await say(A, '나도. 그래도 둘이니까 괜찮아.');
  illust(null);
  await narr(`【팬 수】 방송, 운동회, 무대에서 팬이 늘어납니다. 무대 점수를 매길 때 팬 1,000명마다 「팬 투표」 +1점이 붙어요 (최대 +5). 지금 팬 ${S.idol.fans.toLocaleString()}명.`);
  const d = await menu(['보통', '쉬움 (화살표가 적고 판정이 넉넉해요)'], '리듬 난이도');
  S.idol.diff = d === 1 ? 'easy' : 'normal';
  // 유닛 이름
  const names = ['루미너스', '트윈하트', '네온문', '드림캔디'];
  const r = await menu([...names, '직접 짓기'], '우리 팀 이름은?', '참가 신청서의 팀 이름 칸이 비어 있다.');
  S.idol.unit = r < names.length ? names[r] : await askText('팀 이름을 적어 주세요 (10자까지)', '루미너스', 10);
  addTrust(3);
  await narr(`신청서에 또박또박 적었다. 「${S.idol.unit}」. 둘이 소리 내어 읽어 보고 마주 웃었다. (호흡 +3)`);
  await say('MC 하루', `참가 번호 7번, 「${S.idol.unit}」! 무대 준비해 주세요!`);
  for (let k = 0; k < 3; k++) {
    S.idol.round = k;
    updateHUD();
    const res = await idolRound(k);
    if (G.pendingEnding) return;
    if (!res) return;
  }
}

async function idolRound(k) {
  const I = S.idol, R = ROUNDS[k], A = N(0), B = N(1);
  I.appeal = 0; I.onstage = null; I.mc = false; STICK_COLS = null;
  if (k === 2 && I.preAppeal) addAppeal(I.preAppeal); // 결승 전날 밤 연습
  const song = SONGS[R.concept];
  TILE_THEME = R.th;
  const venue = ['bcast', 'track', 'studio'][k];
  scene(venue, {});
  playRoom(song);
  await chapter(`제${k + 1}라운드`, `${R.name} — 테마 「${R.concept}」`);
  await narr([
    '예선 전, 팬들과 만나는 개인 방송 「꿈빛 라이브」. 별 전구와 인형, 분홍 네온 「ON AIR」. 상대는 「페탈스」.',
    '준결승 전날은 아이돌 운동회 「드림 스포츠 페스티벌」. 파란 하늘 아래 트랙이 반짝인다. 상대는 「블랙문」.',
    '마지막은 대기실에서. 흑백으로 바뀐 방, 검은 대리석 바닥, 하얀 백합, 금색 줄 하나. 상대는 「아스트라」.',
  ][k]);
  const oBonus = await pickOutfits(R);
  if (k === 0) {
    await explore({
      map: 'bcast', arr: [[9, 12], [10, 12]], active: 0, dir: 'up', resetCoins: false,
      goal: '방송 준비 · 이야기하고 둘러보기 · 아래 문 → 방송 시작',
      spots: BCAST_SPOTS,
      exitRule: (to) => (to === 'stage' ? 'end' : '지금은 갈 수 없다.'),
    });
    await liveShow();
  } else if (k === 1) {
    await sportsDay();
  } else {
    await explore({
      map: 'studio', arr: [[9, 12], [10, 12]], active: 1, dir: 'up', resetCoins: false,
      goal: '무대 준비 · 이야기하고 둘러보기 · 아래 문 → 무대',
      spots: STUDIO_SPOTS,
      exitRule: (to) => (to === 'stage' ? 'end' : '지금은 갈 수 없다.'),
    });
  }
  // 무대 직전 구호
  scene('stage', { bright: true, chars: [[15, 7, 'left'], [17, 7, 'left']], focus: [10, 6] });
  const c = await joint(['"하나, 둘, 셋, 꿈!"', '말없이 주먹을 맞댄다', '"틀려도 웃기!"', '"끝나고 떡볶이!"'], '무대 직전, 우리 팀 구호는?');
  if (c[0] === c[1]) { addTrust(5); await narr(`둘의 구호가 겹쳤다. 무대 뒤 스태프까지 따라 웃었다. (호흡 +5)`); }
  else if ((c[0] === 2 && c[1] === 3) || (c[0] === 3 && c[1] === 2)) { addTrust(3); await narr('「틀려도 웃고, 끝나면 떡볶이!」 엉뚱하게 이어진 구호에 어깨가 풀렸다. (호흡 +3)'); }
  else { addTrust(-2); await narr('구호가 엇갈렸다. 서로를 한 번 보고, 어색하게 웃었다. (호흡 -2)'); }
  const concept = R.concept;
  // 상대 팀 무대
  I.mc = true; I.onstage = R.rival;
  sfx('applause', 0.6);
  await say('MC 하루', `먼저, 「${R.rivalName}」의 무대입니다!`);
  const rivalScore = R.rivalBase + Math.floor(Math.random() * 5) - 2;
  const rivalLines = [
    ['분홍빛 조명 아래 두 사람이 깡충깡충 뛰어오른다. 관객석이 금세 웃음으로 가득 찼다.', '마지막 손하트에 환호가 터졌다.'],
    ['조명이 꺼지고, 붉은 빛 한 줄기. 블랙문의 군무가 무대를 짓누른다.', '숨 막히는 엔딩 포즈. 관객석이 잠시 조용해졌다가, 폭발했다.'],
    ['하얀 조명 속, 아스트라가 천천히 손을 맞잡는다. 한 치의 흔들림도 없다.', '지난 시즌 준우승 팀다운 완벽한 무대. 심사위원들이 고개를 끄덕인다.'],
  ][k];
  for (const l of rivalLines) await narr(l);
  sfx('clap');
  await persona(1, 'nervous');
  await say('MC 하루', `「${R.rivalName}」의 점수는… ${rivalScore}점!`);
  // 우리 무대
  I.onstage = null;
  scene('stage', { bright: true });
  I.mc = true;
  I.lastSong = concept;
  sfx('riser'); setTimeout(() => sfx('sting'), 1900);
  await say('MC 하루', `이어서 「${I.unit}」! 곡은 「${song.title}」, 테마는 「${concept}」입니다!`);
  await say(A, pq(0, 'idolStart') || `${addr(0, 1)}, 가자.`);
  await say(B, pq(1, 'idolStart') || '응. 끝까지 같이.');
  I.mc = false;
  const res = await rhythm(song);
  I.mc = true;
  sfx('applause');
  const perf = Math.round(res.acc * 70);
  const appeal = Math.min(15, I.appeal);
  const fanVote = fanVoteOf(I.fans);
  const score = Math.min(100, perf + oBonus + appeal + fanVote);
  I.scores.push(score); I.best = Math.max(I.best, score);
  const syncRate = res.syncTotal ? res.syncHit / res.syncTotal : 0;
  I.syncRate = syncRate;
  if (syncRate >= 0.7) { addTrust(4); }
  else if (syncRate < 0.3) { addTrust(-3); }
  addFans(Math.round(score * 12 + res.syncHit * 40));
  const pc = (v) => Math.round(v * 100) + '%';
  await narr(`【무대 결과】 PERFECT ${res.perfect} · GOOD ${res.good} · MISS ${res.miss} · 최대 콤보 ${res.maxCombo}\n${N(0)} 파트 ${pc(res.part[0])} · ${N(1)} 파트 ${pc(res.part[1])}\n듀엣 ${res.syncHit}/${res.syncTotal}${syncRate >= 0.7 ? ' (호흡 +4)' : syncRate < 0.3 ? ' (호흡 -3)' : ''}`);
  sfx('countup');
  await narr(`퍼포먼스 ${perf} + 의상 ${oBonus} + 어필 ${appeal} + 팬 투표 ${fanVote} = ${score}점`);
  if (syncRate >= 0.5) await persona(0, 'cheer');
  const conceptTalk = I.outfitMatch === 2 ? `의상까지 완벽한 「${concept}」 무대였어요.` : I.outfitMatch === 1 ? '한 사람의 의상이 테마와 조금 어긋났네요.' : `「${concept}」 테마인데, 의상이 전혀 다른 이야기를 하고 있었어요.`;
  await say('MC 하루', `심사평입니다. "${conceptTalk}"`);
  await say('MC 하루', `「${I.unit}」의 점수는… ${score}점!`);
  const win = score > rivalScore || (score === rivalScore && S.trust >= 50);
  if (!win) {
    sfx('fail');
    await narr(`${rivalScore} 대 ${score}. 「${R.rivalName}」의 이름이 불렸다.`);
    await say(B, pq(1, 'lose') || '…미안. 내가 좀 더 잘했으면.');
    await say(A, pq(0, 'lose') || '아니야. 우리 둘 다 최선을 다했어.');
    setEnding(k === 2 ? 'idol_runner' : 'idol_out', { round: k, score, rival: R.rivalName });
    return false;
  }
  sfx('fanfare'); setTimeout(() => sfx('popper'), 300);
  await say('MC 하루', `${score} 대 ${rivalScore}! ${k === 2 ? '올해의 무대' : '다음 라운드 진출'} 팀은… 「${I.unit}」!`);
  STICK_COLS = [PCOL[0], PCOL[1]];
  await narr('관객석의 응원봉이 일제히 둘의 색으로 바뀌었다.');
  await personaPair('win', 'win', 0);
  if (k === 0) await afterRound1();
  else if (k === 1) await afterRound2();
  else {
    setEnding(S.trust >= 70 ? 'idol_true' : 'idol_win', { score });
    return false;
  }
  if (S.trust <= 20) { setEnding('idol_split', {}); return false; }
  return true;
}

// 예선 뒤: 인터뷰
async function afterRound1() {
  const A = N(0), B = N(1);
  scene('stage', { bright: true });
  await say('MC 하루', '예선 통과 축하해요! 잠깐 인터뷰할게요. 두 분은 어떤 사이예요?');
  const opts = ['"오래된 친구예요."', '"서로의 라이벌이에요."', '"…비밀이에요."', '"서로의 1호 팬이에요!"'];
  const r = await joint(opts, 'MC의 질문에 대답하자');
  const pair = (x, y) => (r[0] === x && r[1] === y) || (r[0] === y && r[1] === x);
  if (r[0] === r[1]) {
    const T = [[5, 200, '관객석에서 "꺄아!" 하는 소리가 터졌다.'], [3, 300, '객석이 술렁였다. "라이벌인데 같은 팀이래!"'], [2, 260, '「비밀」이라는 말에 화면 아래 댓글창이 폭주했다.'], [6, 220, '서로를 가리키며 외친 대답에 관객석이 응원봉을 두 번 흔들었다.']][r[0]];
    addTrust(T[0]); addFans(T[1]);
    await narr(`둘이 동시에 똑같이 대답했다. ${T[2]} (호흡 +${T[0]}, 팬 +${T[1]})`);
  } else if (pair(0, 1)) {
    addTrust(3); addFans(280);
    await narr('「오래된 친구」와 「라이벌」. MC가 정리했다. "친구이자 라이벌! 최고의 조합이네요!" (호흡 +3, 팬 +280)');
  } else if (pair(2, 3)) {
    addTrust(2); addFans(240);
    await narr('한 명은 비밀이라며 입을 막고, 한 명은 1호 팬이라고 외쳤다. "다 말했는데요?" MC의 한마디에 객석이 뒤집어졌다. (호흡 +2, 팬 +240)');
  } else {
    addFans(120);
    await narr(`${J(A, '은', '는')} ${opts[r[0]]}, ${J(B, '은', '는')} ${opts[r[1]]}\n엇갈린 대답에 관객석이 웃음바다가 됐다. (팬 +120)`);
    await say(B, '…우리 나중에 얘기 좀 해.');
  }
}

// 준결승 뒤: 솔로 제안과 결승 전날 밤
async function afterRound2() {
  const A = N(0), B = N(1);
  const pick = S.idol.scores[1] >= S.idol.scores[0] ? 1 : 0;
  scene('studio', {});
  await chapter('막간', '결승 전날 밤');
  await narr(`대기실 복도. 낯선 정장 차림의 남자가 ${J(N(pick), '을', '를')} 불러 세웠다.`);
  await say('???', `${N(pick)} 씨죠? 솔직히 말할게요. 솔로로 데뷔할 생각 없어요? 지금 바로 계약할 수 있어요.`);
  const c = await choose(['"저는 둘이서 할 거예요."', '"…생각해 볼게요."'], pick, '솔로 데뷔 제안');
  if (c === 0) {
    addTrust(8);
    await narr(`단호한 대답. 복도 끝에서 그 말을 들은 ${J(N(1 - pick), '이', '가')} 몰래 웃었다. (호흡 +8)`);
  } else {
    addTrust(-15);
    S.idol.solo = true;
    await narr(`명함을 받아 드는 모습을, ${J(N(1 - pick), '이', '가')} 복도 끝에서 보고 말았다. (호흡 -15)`);
    await say(N(1 - pick), '…그거, 받은 거야?');
    await say(N(pick), '아, 아니 이건…');
  }
  const r = await joint(['밤새 연습한다', '같이 쉬면서 이야기한다', '몰래 숙소를 빠져나가 야식 원정', '각자 가족에게 전화한다'], '결승 전날 밤, 무엇을 할까?');
  const pair = (x, y) => (r[0] === x && r[1] === y) || (r[0] === y && r[1] === x);
  const WHERE = ['연습실로', '숙소로', '편의점으로', '복도 끝 비상구로'];
  if (r[0] === 2 && r[1] === 2) {
    addTrust(6); S.idol.preAppeal = 2;
    await narr('모자를 푹 눌러쓰고 편의점까지 뛰었다. 떡볶이 컵 두 개, 바나나우유 두 개.\n매니저한테 들킬 뻔한 것까지 합쳐서, 오늘 밤은 오래 기억에 남을 것 같다. (호흡 +6, 결승 어필 +2)');
    if (S.idol.solo) { addTrust(4); S.idol.solo = false; await narr('돌아오는 길, 명함 이야기를 털어놓았다. 웃으며 고개를 저었다. (오해가 풀렸다. 호흡 +4)'); }
  } else if (r[0] === 3 && r[1] === 3) {
    addTrust(4); S.idol.preAppeal = 3;
    await narr('복도 양 끝에서 각자 전화를 걸었다. "내일 꼭 봐." 같은 말이 양쪽에서 들렸다.\n전화를 끊고 돌아보니, 둘 다 눈가가 빨갰다. (호흡 +4, 결승 어필 +3)');
  } else if (pair(0, 2)) {
    addTrust(4); S.idol.preAppeal = 4;
    await narr('연습하다 배가 고파서, 결국 둘이 같이 야식을 사 왔다. 컵라면을 후루룩 먹고 다시 거울 앞에 섰다. (호흡 +4, 결승 어필 +4)');
  } else if (pair(1, 3)) {
    addTrust(5);
    await narr('이야기하다가 한 사람의 휴대폰이 울렸다. 집이었다. 스피커폰으로 둘이 같이 인사를 했다. (호흡 +5)');
  } else if (r[0] === r[1] && r[0] === 0) {
    addTrust(3); S.idol.preAppeal = 6;
    await narr('새벽까지 거울 앞에서 동선을 맞췄다. 몸은 무겁지만 손발은 딱 맞는다. (호흡 +3, 결승 어필 +6)');
  } else if (r[0] === r[1]) {
    addTrust(8);
    await narr('편의점 컵라면을 나눠 먹으며, 처음 오디션 보던 날 이야기를 했다.\n' + (S.idol.solo ? '명함 이야기도 나왔다. 오래 이야기한 끝에, 둘은 다시 웃었다. (호흡 +8)' : '내일이 기다려졌다. (호흡 +8)'));
    if (S.idol.solo) { addTrust(6); S.idol.solo = false; await narr('(오해가 풀렸다. 호흡 +6)'); }
  } else {
    addTrust(-4);
    await narr(`${J(A, '은', '는')} ${WHERE[r[0]]}, ${J(B, '은', '는')} ${WHERE[r[1]]} 향했다. 결승 전날 밤, 둘은 따로 보냈다. (호흡 -4)`);
  }
}

// =============================================================
//  엔딩
// =============================================================
const IDOL_ENDING_ORDER = ['idol_true', 'idol_win', 'idol_runner', 'idol_out', 'idol_split'];
const idolCard = () => ({
  brand: 'YUME STAGE', tile: 'U',
  stats: [`호흡 ${S.trust}`, `팬 ${S.idol.fans.toLocaleString()}`, `최고 ${S.idol.best}점`],
  footer: '꿈의 무대, 둘이서 정상까지',
});
Object.assign(ENDINGS, {
  idol_true: {
    cls: 'e-true', label: 'TRUE END', title: () => '둘이라서, 꿈의 무대',
    lines: () => [
      `우승 트로피가 ${J(N(0), '과', '와')} ${N(1)}, 두 사람의 손에 함께 들렸다.`,
      `「${S.idol.unit}」의 이름이 전광판 가득 빛난다.`,
      '아스트라의 두 사람이 다가와 말없이 박수를 쳤다.',
      '데뷔 쇼케이스는 한 달 뒤. 그날도, 그다음 무대도, 둘이서.',
      '— 꿈의 무대는 끝이 아니라 시작이었다.',
    ],
    fates: () => [0, 1].map((i) => ['데뷔', `「${S.idol.unit}」로 데뷔했다. 인터뷰마다 "${N(1 - i)} 없이는 무대에 안 서요"라고 말한다.`]),
    card: idolCard,
  },
  idol_win: {
    cls: 'e-happy', label: 'HAPPY END', title: () => '우승',
    lines: () => [
      `꽃가루가 쏟아지고, 「${S.idol.unit}」가 우승을 차지했다.`,
      '트로피는 무거웠고, 환호는 귀가 먹먹할 만큼 컸다.',
      '그런데 시상식 내내, 둘은 서로를 잘 쳐다보지 못했다.',
      '이긴 건 맞는데, 어딘가 한 박자가 비어 있는 기분.',
      '— 다음 무대에선, 그 한 박자를 채울 수 있을까.',
    ],
    fates: () => [0, 1].map((i) => ['우승', i === 0 ? '우승 팀으로 데뷔했다. 무대 위에선 완벽하지만, 무대 아래에선 아직 말수가 적다.' : '우승 팀으로 데뷔했다. 언젠가 꼭 하고 싶은 말이 하나 있다.']),
    card: idolCard,
  },
  idol_runner: {
    cls: 'e-merry', label: 'RUNNER-UP', title: () => '준우승의 밤',
    lines: (info) => [
      `${info.score || ''}점. 우승까지 단 몇 점이 모자랐다.`,
      '아스트라의 이름이 불리는 순간, 둘은 서로의 손을 더 꽉 잡았다.',
      '무대에서 내려오는 길, 관객석에서 둘의 팀 이름을 외치는 소리가 들렸다.',
      '준우승 팀에게 데뷔 제안이 두 곳에서 왔다.',
      '— 우승은 못 했지만, 둘의 무대를 기억하는 사람이 생겼다.',
    ],
    fates: () => [0, 1].map((i) => ['준우승', i === 0 ? `준우승 팀으로 데뷔를 준비한다. 결승 영상을 매일 밤 다시 본다.` : `준우승 팀으로 데뷔를 준비한다. ${J(N(0), '과', '와')} 내년 결승에서의 복수를 약속했다.`]),
    card: idolCard,
  },
  idol_out: {
    cls: 'e-lone', label: 'BAD END', title: (info) => `${['예선', '준결승'][info.round || 0]} 탈락`,
    lines: (info) => [
      `「${info.rival || ''}」의 이름이 불렸다.`,
      '조명이 꺼진 무대 뒤에서, 둘은 한참을 말없이 앉아 있었다.',
      '아직 보여 주지 못한 무대가 너무 많았다.',
      '— 다음 시즌 모집 공고가 뜨면, 그때는.',
    ],
    fates: () => [0, 1].map((i) => ['탈락', i === 0 ? '연습생으로 돌아갔다. 연습실 거울 앞에 둘의 사진을 붙여 두었다.' : '연습생으로 돌아갔다. 다음 시즌 지원서에 둘의 이름을 나란히 적었다.']),
    card: idolCard,
  },
  idol_split: {
    cls: 'e-dead', label: 'GAME OVER', title: () => '해체',
    lines: () => [
      '엇갈린 대답, 엇갈린 발걸음, 엇갈린 박자.',
      '결승을 앞두고, 둘은 각자의 길을 가기로 했다.',
      `「${S.idol.unit}」의 이름은 대진표에서 조용히 지워졌다.`,
      '— 둘이서 하는 무대는, 둘의 마음이 맞아야 시작된다.',
    ],
    fates: () => [0, 1].map((i) => (S.idol.solo && i === (S.idol.scores[1] >= S.idol.scores[0] ? 1 : 0)
      ? ['솔로', '솔로 계약서에 사인했다. 첫 무대 날, 객석에서 익숙한 얼굴을 찾았다.']
      : ['해체', `혼자 연습실에 남았다. ${N(1 - i)}의 동선 자리가 텅 비어 있다.`])),
    card: idolCard,
  },
});
Object.assign(ENDING_NAMES, {
  idol_true: 'TRUE END — 둘이라서, 꿈의 무대', idol_win: 'HAPPY END — 우승', idol_runner: 'RUNNER-UP — 준우승의 밤',
  idol_out: 'BAD END — 탈락', idol_split: 'GAME OVER — 해체',
});
Object.assign(ENDING_HINTS, {
  idol_true: '우승, 그리고 깊은 호흡.', idol_win: '이겼지만 한 박자가 비었다.', idol_runner: '마지막 한 걸음.',
  idol_out: '주제를 읽고, 박자를 맞추자.', idol_split: '엇갈린 마음이 쌓이면.',
});
