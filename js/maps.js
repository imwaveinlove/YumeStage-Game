'use strict';
// =============================================================
//  맵 데이터 (20 x 15 타일)
//  ' ' 허공  # 벽  P 배관벽  Y 실외기  = 네온간판  L 홍등
//  . 바닥  , 거리  ~ 물웅덩이  D 출입구  E 계단  O 맨홀
//  B 침대  T 탁자  b 나무상자  S 노점매대  C 카운터  M 나무바닥
//  R 향로(발판)  K 뒷방문  H 위패단  r 옥상바닥  A 제단 원
//  w 철망  G 철창(출구)  W 수로 물
// =============================================================

const MAPS = {
  room: {
    name: '흑룡성채 302호',
    indoor: true,
    rows: [
      '                    ',
      '                    ',
      '                    ',
      '    ############    ',
      '    #=###Y####P#    ',
      '    #BB......bT#    ',
      '    #.........T#    ',
      '    #..........#    ',
      '    #....~.....#    ',
      '    #b.........#    ',
      '    #####DD#####    ',
      '                    ',
      '                    ',
      '                    ',
      '                    ',
    ],
    exits: [
      { x: 9, y: 10, to: 'alley', arr: [[10, 1], [11, 1]] },
      { x: 10, y: 10, to: 'alley', arr: [[10, 1], [11, 1]] },
    ],
    npcs: [],
    coins: [],
    items: [],
  },

  alley: {
    name: '흑룡가 골목',
    rows: [
      '##=####Y##DD##=##P##',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,L,,,,,,,,,,,,,,L,#',
      '#,,,,~,,,,,,,,,,,,,E',
      '#,,,,,,,,,,,,,,,,,,#',
      'D,,,,,,,,bb,,,,,,,,D',
      'D,,,,,,,,bb,,,,,,,,D',
      '#,,,,,,,,,,,,,,~,,,#',
      '#,,S,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,L,,,,,,,,,,,,,,L,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,O,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '####=######P####=###',
    ],
    exits: [
      { x: 10, y: 0, to: 'room', arr: [[9, 9], [10, 9]] },
      { x: 11, y: 0, to: 'room', arr: [[9, 9], [10, 9]] },
      { x: 0, y: 5, to: 'market', arr: [[18, 5], [18, 6]] },
      { x: 0, y: 6, to: 'market', arr: [[18, 5], [18, 6]] },
      { x: 19, y: 5, to: 'teahouse', arr: [[1, 5], [1, 6]] },
      { x: 19, y: 6, to: 'teahouse', arr: [[1, 5], [1, 6]] },
      { x: 19, y: 3, to: 'rooftop', arr: [[2, 12], [2, 11]] },
      { x: 10, y: 12, to: 'tunnel', arr: [[2, 7], [2, 6]] },
    ],
    npcs: [
      { id: 'aran', x: 7, y: 3, spr: 'human', pal: 'aran', style: 'long', script: 'aran' },
      { id: 'paper', x: 4, y: 8, spr: 'paper', pal: 'paper', script: 'paper', float: true },
      { id: 'doshi', x: 16, y: 11, spr: 'human', pal: 'doshi', style: 'back', script: 'doshi' },
    ],
    coins: [{ x: 2, y: 12, v: 2 }, { x: 17, y: 1, v: 1 }, { x: 14, y: 7, v: 1 }],
    items: [],
    mobs: 2,
  },

  market: {
    name: '야시장',
    rows: [
      '###=####L####=####L#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,SSS,,,,SSS,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,D',
      '#,,,,,,,,,,,,,,,,,,D',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,bbb,,,#',
      '#,,,,,,,,,,,,b,,,,,#',
      '#,,,,,,,,,,,,b,,,,,#',
      '#,,,,~,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '####=#####P######=##',
    ],
    exits: [
      { x: 19, y: 5, to: 'alley', arr: [[1, 5], [1, 6]] },
      { x: 19, y: 6, to: 'alley', arr: [[1, 5], [1, 6]] },
    ],
    npcs: [
      { id: 'mandu', x: 3, y: 3, spr: 'mandu', pal: 'mandu', script: 'mandu' },
      { id: 'granny', x: 10, y: 3, spr: 'human', pal: 'granny', style: 'back', script: 'granny' },
      { id: 'mahjong', x: 5, y: 8, spr: 'mahjong', pal: 'mahjong', script: 'mahjong' },
    ],
    coins: [{ x: 17, y: 13, v: 2 }, { x: 1, y: 1, v: 1 }, { x: 8, y: 12, v: 1 }],
    items: [
      { id: 'shoe', x: 14, y: 10, icon: 'shoe', pick: 'pickShoe', cond: () => !S.items.shoe && !S.flags.shoeReturned },
    ],
    mobs: 2,
  },

  teahouse: {
    name: '홍월다실(紅月茶室)',
    indoor: true,
    rows: [
      '####################',
      '#=####L#####L##==###',
      '#MMMMMMMMMMMMM#MMMM#',
      '#MTMMTMMMMMMMM#MMHM#',
      '#MMMMMMMMMMMMMKMMMM#',
      'DMMMMMMMMMMMMM#MMMM#',
      'DMMMMMMMMMMMMM#MMMM#',
      '#MTMMTMMMMMMMM######',
      '#MMMMMMMMMMMMMMMMMM#',
      '#MMMMMMMMCCCCCMMMMM#',
      '#RMMMMMMMMMMMMMMMMM#',
      '####################',
      '                    ',
      '                    ',
      '                    ',
    ],
    exits: [
      { x: 0, y: 5, to: 'alley', arr: [[18, 5], [18, 6]] },
      { x: 0, y: 6, to: 'alley', arr: [[18, 5], [18, 6]] },
    ],
    npcs: [
      { id: 'hong', x: 11, y: 10, spr: 'human', pal: 'hong', style: 'long', script: 'hong' },
    ],
    coins: [{ x: 18, y: 2, v: 2 }, { x: 3, y: 8, v: 1 }],
    items: [
      { id: 'hongTablet', x: 17, y: 4, icon: 'tablet', pick: 'pickHongTablet', cond: () => !S.tablets.hong && G.ex && G.ex.openBack },
    ],
  },

  rooftop: {
    name: '옥상 사당',
    rows: [
      'wwwwwwwwwwwwwwwwwwww',
      'wrrrrrrrrrrrrrrrrrrw',
      'wrrrrrrrrHHrrrrrrrrw',
      'wrrrrrrrrrrrrrrrrrrw',
      'wrrrrrrrArrArrrrrrrw',
      'wrrrrrrrrrrrrrrrrrrw',
      'wrrYrrrrrrrrrrrrrYrw',
      'wrrrrrrrrrrrrrrrrrrw',
      'wrrrrrrrrrrrrrrrrrrw',
      'wrrrrbrrrrrrrrrrrrrw',
      'wrrrrrrrrrrrrrrLrrrw',
      'wrrrrrrrrrrrrrrrrrrw',
      'wErrrrrrrrrrrrrrrrrw',
      'wrrrrrrrrrrrrrrrrrrw',
      'wwwwwwwwwwwwwwwwwwww',
    ],
    exits: [
      { x: 1, y: 12, to: 'alley', arr: [[18, 3], [18, 4]] },
    ],
    npcs: [
      { id: 'umbrella', x: 15, y: 8, spr: 'umbrella', pal: 'umbrella', script: 'umbrella', show: () => isNight() },
    ],
    coins: [{ x: 18, y: 13, v: 2 }, { x: 3, y: 1, v: 1 }],
    items: [
      { id: 'charm', x: 16, y: 3, icon: 'charm', pick: 'pickCharm', cond: () => !S.items.charm },
    ],
  },

  tunnel: {
    name: '지하 수로',
    dark: true,
    rows: [
      '                    ',
      '                    ',
      'PPPPPPPPPPPPPPPPPPPP',
      'PWWWWWWWWWWWWWWWWWWP',
      'PWWWWWWWWWWWWWWWWWWP',
      'P..........~.....PPP',
      'P.................GP',
      'PO................GP',
      'P.................GP',
      'P......~..........PP',
      'PWWWWWWWWWWWWWWWWWWP',
      'PWWWWWWWWWWWWWWWWWWP',
      'PPPPPPPPPPPPPPPPPPPP',
      '                    ',
      '                    ',
    ],
    exits: [
      { x: 1, y: 7, to: 'alley', arr: [[10, 11], [11, 11]] },
    ],
    npcs: [
      { id: 'gate', x: 17, y: 7, spr: 'gate', pal: 'gate', script: 'gatekeeper' },
    ],
    coins: [{ x: 12, y: 6, v: 2 }, { x: 15, y: 9, v: 1 }],
    items: [],
    mobs: 1,
  },
};

// 맵 크기 검증 (개발용)
for (const [id, m] of Object.entries(MAPS)) {
  if (m.rows.length !== 15) console.warn('map rows', id, m.rows.length);
  m.rows.forEach((r, i) => { if (r.length !== 20) console.warn('map width', id, i, r.length); });
}
