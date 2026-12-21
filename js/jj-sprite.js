/*! jj-sprite — 찜질방 캐릭터 도트 (단일 파일 번들)
 * 원본: imwaveinlove/jjimjilbang-game  js/sprite.js @ 9330768
 * 만든 시각: 2026-12-21T03:01:11.729Z
 * 이 파일은 sprite-kit/build.js 가 자동으로 만듭니다. 직접 고치지 말고 js/sprite.js 를 고친 뒤 다시 빌드하세요.
 * 사용: <script src="jj-sprite.js"></script> → JJ.makeCharacter({...}), JJ.sprite(ch, {view, face}) */
/* 찜질방 캐릭터 도트를 게임 밖에서 쓸 때 필요한 최소 설정.
   사용 순서: jj-sprite-deps.js → js/sprite.js
   (게임 안에서는 data.js 가 같은 값을 정의하므로 이 파일이 필요 없음) */
window.JJ = window.JJ || {};
(function (J) {
  J.OUTFIT = J.OUTFIT || { m: '#7cc4ee', f: '#f6a2c6', n: '#f59a3c' };
  J.BEIGE = J.BEIGE || { hair: '#c4b6ae', eye: '#a3877a' };
  J.HAIR_OLD = J.HAIR_OLD || { short: 'trident', bob: 'part55', bun: 'tailUp', spiky: 'twoblock' };
  J.clamp = J.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* 옵션 목록 (UI나 랜덤 생성용) */
  J.SPRITE_OPTIONS = {
    hairStyle: ['trident', 'part55', 'part28', 'twoblock', 'slick'],   // 앞머리: 삼지창 / 5:5 / 2:8 / 투블럭 / 깐머리
    hairLen: ['short', 'bob', 'long'],                        // 숏컷 / 단발 / 장발
    hairTie: ['', 'tailUp', 'tailDown', 'tailMini', 'side', 'sideMini', 'braid', 'ponyHi', 'ponyLo'],   // 안 묶음 / 양갈래 업·다운·짧게 / 한쪽·짧게 / 땋은머리
    glasses: ['', 'round', 'square', 'sun'],                   // 안경: 없음 / 동그란 / 네모 / 선글라스 (glassColor 로 테 색)
    eyepatch: ['', 'white', 'black'],                          // 안대: 없음 / 흰색(의료용) / 검은색 — 한쪽 눈
    face: ['o', 'm', 'happy', 'flat', 'hot', 'sad'],          // 눈 뜸(기본)  눈 뜸+ㅇ입  ^_^  -_-  >_<  ㅜ_ㅜ
    view: ['f', 'b', 's'],                                    // 앞 / 뒤 / 옆
    // hairRoot: 아무 색 문자열 — 뿌리 염색 (정수리부터 4~5줄, 양머리 수건을 써도 보임)
    hairBridge: ['', '#ffffff', '#ffd23f', '#ff7aa2', '#5fb8ff', '#b48cff'],   // 브릿지: 앞머리 한 가닥만 이 색 (아무 색 문자열 가능, '' 은 없음)
    swim: [false, true],                                      // 수영복: 양머리 수건을 벗고 여자는 비키니, 남자·선택 안 함은 사각 수영복 (옷 색 그대로)
    gender: ['m', 'f', 'n']                                   // 찜질복 기본색: 하늘 / 분홍 / 주황
  };

  // 게임의 꾸미기 창과 같은 기본 색 (아무 색 문자열도 쓸 수 있음 — 이건 추천 목록)
  J.SPRITE_COLORS = {
    hair: { '#c4b6ae': '연베이지갈색', '#f6f3ee': '흰색', '#dcb990': '연갈색', '#5b3a24': '갈색', '#2b2321': '검정', '#f2a0bf': '분홍', '#f8cbdb': '연분홍', '#6cb35e': '초록', '#7fdcc8': '민트', '#d8443a': '빨강' },
    eye: { '#1f1a1c': '검정', '#f4f4f8': '하양', '#3f7fd9': '파랑', '#f07aa6': '분홍', '#9097a0': '회색', '#e8b62a': '노랑', '#6b4428': '갈색', '#a3877a': '베이지브라운', '#3b2a22': '짙은 갈색' },
    glass: { '#6a4a3a': '갈색', '#2b2321': '검정', '#d4a44a': '금', '#c9ccd2': '은', '#e86a9a': '분홍', '#3f7fd9': '파랑', '#c0392b': '빨강', '#4fae8a': '초록', '#9a6ad8': '보라' }
  };

  /* 캐릭터 기본값 채우기 */
  J.makeCharacter = function (o) {
    o = o || {};
    var ch = {
      id: o.id || 0, gender: o.gender || 'n', skin: o.skin || '#ffe3c8',
      hair: o.hair || J.BEIGE.hair, eyeL: o.eyeL || J.BEIGE.eye, eyeR: o.eyeR, odd: !!o.odd,
      hairStyle: o.hairStyle || 'trident', hairLen: o.hairLen || 'short', hairTie: o.hairTie || '',
      hairRoot: o.hairRoot || '', hairBridge: o.hairBridge || '', cloth: o.cloth, towel: o.towel !== undefined ? !!o.towel : true,
      towelColor: o.towelColor, glasses: o.glasses || '', glassColor: o.glassColor, eyepatch: o.eyepatch || '', state: 'idle', x: 0, y: 0
    };
    return ch;
  };

  /* 캐릭터 한 장을 원하는 배율의 캔버스로 */
  J.spriteCanvas = function (ch, opt, scale) {
    opt = opt || {}; scale = scale || 1;
    var src = J.sprite(ch, opt);
    var cv = document.createElement('canvas');
    cv.width = src.width * scale; cv.height = src.height * scale;
    var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    c.drawImage(src, 0, 0, cv.width, cv.height);
    return cv;
  };
})(window.JJ);

/* 도트 찜질방 — 2등신 캐릭터 도트 (큰 헬멧 머리 + 세로로 긴 눈)
   얼굴은 단순하게: ㅇㅅㅇ (기본) ㅇㅁㅇ (말할 때·놀람) -_- (잠·불만) ^ㅅ^ (신남) >_< (뜨거움) */
(function (J) {
  'use strict';


  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgb2hex(r, g, b) {
    return '#' + [r, g, b].map(function (v) { v = Math.round(J.clamp(v, 0, 255)); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }
  J.shade = function (hex, amt) {
    var c = hex2rgb(hex), t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    return rgb2hex(c[0] + (t - c[0]) * p, c[1] + (t - c[1]) * p, c[2] + (t - c[2]) * p);
  };
  J.mix = function (a, b, p) {
    var x = hex2rgb(a), y = hex2rgb(b);
    return rgb2hex(x[0] + (y[0] - x[0]) * p, x[1] + (y[1] - x[1]) * p, x[2] + (y[2] - x[2]) * p);
  };

  // ── 레퍼런스 도트 그대로 (사용자 제공 시트에서 한 칸씩 옮김) ──
  // O 외곽선, T 수건, g 수건 회색선, p 수건 점, t 수건 그림자, H 머리, s 머리 그림자, S 피부, B 볼터치,
  // E 눈(진한 부분), w 눈 반짝, L 눈동자색, l 연한 눈동자색, C 옷, c 옷 그림자, K 하트·깃, D 옷단
  function sym(rows, dropLast) {   // 왼쪽 절반 → 좌우 대칭 전체
    return rows.map(function (r) { var h = dropLast ? r.slice(0, -1) : r; return r + h.split('').reverse().join(''); });
  }
  var BODY_F = ['......OScKK', '......OScCK', '.......OCCC', '.......DDDD', '........OSO', '........OOO'];
  var REF = {
    front_m: { ax: 11, rows: sym([
      '.......OOOO', '.....OOTTTT', '...OOOTTTTT', '..OTTOtTTss', '.OTTTTOssHH', '.OTpTTOHHHH', '.OTTTTOHHHH', '.OTTTOHHsHH',
      '..OOOHHHsHH', '.OHHHHHsSHH', '.OHHHHHsSss', '.OOsHHsEESS', '...OssOwESS', '...OHsSlLSS', '....OOOBSSS', '.......OOOO',
      '.......ccKC'].concat(BODY_F)) },
    front_f: { ax: 11, rows: sym([
      '.......OOOO', '.....OOTTTT', '...OOOTTTTT', '..OTTOtTTss', '.OTTTTOssHH', '.OTpTTOHHHH', '.OTTTTOHHHH', '.OTTTOHHsHH',
      '..OOOHHHsHH', '.OHHsHHsSHH', '.OHHsHHsSss', 'OHHHOHsEESS', 'OHHHOsOwESS', 'OsHHOsSlLSS', '.OsHsOOBSSS', '..OsO..OOOO',
      '...O...ccKC'].concat(BODY_F)) },
    back_m: { ax: 9.5, rows: sym([
      '......OOOO', '....OOTTTT', '...OTTTTTT', '.OOgTsssss', '.OTTgHHHHH', 'OTTTgHHHHH', 'OTTTgHHHHH', 'OTTTgHHHHH',
      '.OTgHHHHHH', '.OOHHHHHHH', '.OHHHHHHHH', '..OHHHHHHH', '...OHHHHHH', '...OHHHHHH', '....Osssss', '.....OOCKK',
      '.....OcCCC', '....OScCCC', '....OScCCC', '.....OcCCC', '......DDDD', '......OSOO', '......OOOO'], true) },
    back_f: { ax: 10.5, rows: sym([
      '......OOOOO', '....OOTTTTT', '...OTTTTTTT', '..OTTgTssss', '.OTTTgHHHHH', '.OTTTgHHHHH', '.OTTTgHHHHH', '..OTTgHHHHH',
      '.OHOOHHHHHH', '.OHHsHHHHHH', 'OHHHsHHHHHH', 'OHHHOHHHHHH', 'OHHHOHHHHHH', 'OHHHOHHHHHH', '.OHHHOOOOHH', '..OsO....OO',
      '...O...OCKK', '......OScCC', '......OScCC', '.......Occc', '.......DCCC', '.......OSO.', '.......OOO.'], true) },
    side_m: { ax: 8, rows: [
      '.....OOOOOOOO...', '...OTTTTTTTTTO..', '.OOTTTTTTTTTTO..', '.OsssssssTTgggO.', '.OHHHHHsssOTTTO.', 'OTTHHHHHHsTTTTTO',
      'OTTHHHHHHsTTpTTO', 'OHHsHHHHHsTTTTTO', 'OHHsHHsHHHOTTTO.', 'OHHsHHsHHHHOOOO.', '.OHSEESsSsHHHHO.', '..OSwESSsSOHHO..',
      '..OSSESSSSOHHO..', '...OSLSSSSOOO...', '....OOOOOO......', '......OCCO......', '.....OCcccO.....', '.....OCCSSO.....',
      '.....OCCSSO.....', '.....OCCCCO.....', '......DDDD......', '......OSSO......', '......OOOO......'] },
    side_f: { ax: 7, rows: [
      '.....OOOOOO.....', '....OTTTTTTO....', '..OTTTTTTTTTO...', '.OsssssTTTggggO.', '.OHHHHHsssgTTTO.', 'OTTHHHHHHsTTTTTO',
      'OTTHHHHHHsTTpTTO', 'OHHsHHsHHsTTTTTO', 'OHHsHHsHHHOTTTO.', 'OHHssHsHHHHOOOO.', '.OHSEEsHHHHHHHO.', '..OSwEHHHHOHHO..',
      '..OSSLSHHHOHHO..', '..OSSSSHHHOOO...', '...OSSSHHOOO....', '....OOOssO......', '....OCCccO......', '....OCCCSO......',
      '....OCCCSO......', '....OCCCCO......', '....ODDDDO......', '.....OSSO.......', '.....OOOO.......'] }
  };
  // 수건을 벗었을 때의 둥근 머리 윗부분 (행 → [시작, 끝])
  var DOME = {
    front: { 3: [7, 14], 4: [5, 16], 5: [4, 17], 6: [3, 18], 7: [2, 19], 8: [2, 19] },
    back_m: { 3: [6, 12], 4: [4, 14], 5: [3, 15], 6: [2, 16], 7: [2, 16], 8: [2, 16] },
    back_f: { 1: [7, 13], 2: [5, 15], 3: [4, 16], 4: [3, 17], 5: [3, 17], 6: [3, 17], 7: [3, 17], 8: [3, 17] },
    side: { 3: [5, 11], 4: [3, 13], 5: [2, 14], 6: [1, 14], 7: [1, 14], 8: [1, 13] }
  };
  var TOWEL = { T: 1, t: 1, g: 1, p: 1 };
  var BODY = { C: 1, c: 1, K: 1, D: 1, Q: 1, S: 1 };

  // 머리 = 기본(앞머리) + 장발 여부 + 묶음(양갈래 업/다운·한쪽묶음·땋은머리 중 하나)
  J.hairOf = function (ch) {
    var base = ch.hairStyle || 'trident', tie = ch.hairTie || '';
    var len = ch.hairLen || (ch.hairLong ? 'long' : 'short');
    var old = { long: 1, tailUp: 1, tailDown: 1, braid: 1, side: 1 };
    if (old[base]) { if (base === 'long') len = 'long'; else tie = tie || base; base = 'trident'; }
    return { base: base, len: len, long: len === 'long', tie: tie };
  };
  var PAD = 5;   // 묶은 머리가 들어갈 좌우 여백
  function refKey(ch, view) {
    return (view === 'f' ? 'front' : view === 'b' ? 'back' : 'side') + '_m';
  }
  // 묶은 머리 모양: 행마다 머리 가장자리에서 바깥쪽으로 [시작, 끝] 칸
  var TAIL = {
    down: [[0, 1], [0, 2], [1, 2], [1, 3], [1, 3], [1, 3], [1, 3], [1, 3], [1, 2], [1, 2], [0, 1], [0, 1]],
    up: [[0, 1], [0, 2], [1, 3], [1, 3], [1, 3], [1, 3], [1, 3], [1, 3], [1, 2], [1, 2], [0, 1], [0, 0]],
    mini: [[0, 1], [0, 2], [1, 2], [1, 2], [1, 2], [0, 1], [0, 0]],   // 작고 짧은 묶음
    ponyHi: [[0, 1], [0, 2], [1, 3], [1, 3], [2, 3], [2, 3], [2, 3], [1, 3], [1, 2], [1, 2], [1, 1]],   // 높이 묶은 꼬리 (옆모습)
    ponyLo: [[0, 1], [0, 1], [0, 2], [0, 2], [1, 2], [1, 2], [1, 2], [1, 1], [1, 1]],                // 낮게 묶은 꼬리 (옆모습)
    peek: [[0, 1], [0, 1], [0, 2], [0, 2], [1, 2], [1, 2], [1, 1], [1, 1]]                             // 앞에서 머리 뒤로 살짝 보이는 꼬리
  };
  // 뒷모습 포니테일: 가운데 기준 [왼쪽, 오른쪽] 칸
  var PONY_BACK = {
    hi: [[-1, 1], [-1, 1], [-2, 1], [-2, 2], [-2, 2], [-2, 2], [-2, 2], [-1, 2], [-1, 1], [-1, 1], [0, 1], [0, 0]],
    lo: [[-1, 1], [-1, 1], [-2, 1], [-2, 2], [-2, 2], [-1, 2], [-1, 1], [-1, 1], [0, 1], [0, 0]]
  };
  function grid(ch, f) {
    var view = f.view || 'f';
    var hr = J.hairOf(ch), hs = hr.base, tie = hr.tie;
    var pony = tie === 'ponyHi' || tie === 'ponyLo';   // 하나로 묶으면 뒤·옆에서는 머리가 꼬리로 모임
    var key = refKey(ch, view);
    var ref = REF[key];
    var g = ref.rows.map(function (r) { return r.split('').map(function (v) { return v === '.' ? null : v; }); });
    var H = g.length, W = g[0].length, x, y;
    function get(x, y) { return x >= 0 && x < W && y >= 0 && y < H ? g[y][x] : null; }
    function set(x, y, v) { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = v; }
    function outlineRows(y0, y1) {
      var add = [];
      for (var yy = y0; yy <= y1; yy++) for (var xx = 0; xx < W; xx++) {
        if (g[yy][xx]) continue;
        var nb = [get(xx - 1, yy), get(xx + 1, yy), get(xx, yy - 1), get(xx, yy + 1)];
        if (nb.some(function (v) { return v && v !== 'O' && v !== 'Q'; })) add.push([xx, yy]);   // 외곽선 바깥에 또 외곽선을 긋지 않음
      }
      add.forEach(function (p) { g[p[1]][p[0]] = 'O'; });
    }
    function behind(x, y, v) { if (!get(x, y)) set(x, y, v); }
    // 수건 없음: 수건을 지우고 둥근 머리 윗부분을 채움
    if (!ch.towel) {
      for (y = 0; y <= 9; y++) for (x = 0; x < W; x++) {
        var v0 = g[y][x];
        if (v0 && (TOWEL[v0] || v0 === 'O')) g[y][x] = null;
      }
      var dome = DOME[view === 'f' ? 'front' : view === 'b' ? key : 'side'];
      // 수건 밑에 있던 머리 중 둥근 머리 밖으로 삐져나온 윗부분은 지움 (머리가 위로 커지지 않게)
      for (y = 0; y <= 5; y++) for (x = 0; x < W; x++) if (g[y][x] && (!dome[y] || x < dome[y][0] || x > dome[y][1])) g[y][x] = null;
      Object.keys(dome).forEach(function (k) { for (x = dome[k][0]; x <= dome[k][1]; x++) if (!g[+k][x]) g[+k][x] = 'H'; });
      var mid = Math.floor(W / 2);
      if (view !== 'b') { set(mid - 3, 4, 'h'); set(mid - 2, 4, 'h'); set(mid - 4, 5, 'h'); set(mid - 3, 5, 'h'); }
      else { set(mid - 2, 4, 'h'); set(mid - 1, 4, 'h'); set(mid - 3, 5, 'h'); }
      outlineRows(0, 10);
    }

    // 헤어스타일 변형 (레퍼런스 위에 조금만 더함)
    if (view === 'f') {
      if (hs === 'part55') { set(10, 8, 's'); set(11, 8, 's'); set(10, 9, 'S'); set(11, 9, 'S'); set(10, 10, 'S'); set(11, 10, 'S'); }
      if (hs === 'part28') { set(13, 8, 's'); set(13, 9, 'S'); set(13, 10, 'S'); set(12, 10, 's'); set(9, 10, 'H'); set(10, 10, 'H'); set(8, 9, 'H'); set(8, 10, 's'); }
      if (hs === 'twoblock') for (y = 9; y <= 13; y++) for (x = 0; x < W; x++) if ((x <= 5 || x >= 16) && (g[y][x] === 'H' || g[y][x] === 's')) g[y][x] = 'u';
      if (hs === 'trident') { set(10, 11, 's'); set(11, 11, 's'); }   // 삼지창 가운데 끝: 눈과 눈 사이 두 칸
      if (hr.len !== 'short') {   // 단발·장발: 정수리에서 곧게 이어지는 생머리
        var bot = hr.long ? 20 : 14, top = ch.towel ? 9 : 6;
        for (y = top; y <= bot; y++) for (x = 2; x <= 5; x++) [x, W - 1 - x].forEach(function (xx) {
          var v = g[y][xx];
          if (!v || v === 'O' || v === 's') g[y][xx] = y === bot ? 's' : (xx === 5 || xx === W - 6) && y >= 14 ? 's' : 'H';
        });
        for (y = 10; y <= 12; y++) { set(3, y, 'h'); set(W - 4, y, 'h'); }
        outlineRows(top - 1, bot + 1);
      }
      if (tie === 'braid') {
        for (y = 14; y <= 20; y++) { set(17, y, y % 2 ? 'H' : 's'); set(18, y, y % 2 ? 's' : 'H'); }
        set(17, 21, 's'); set(18, 21, 's');
        for (y = 14; y <= 21; y++) { behind(16, y, 'O'); behind(19, y, 'O'); } set(17, 22, 'O'); set(18, 22, 'O');
      }
    } else if (view === 'b') {
      if (hs === 'twoblock') for (y = 11; y <= 14; y++) for (x = 0; x < W; x++) if (g[y][x] === 'H' || g[y][x] === 's') g[y][x] = 'u';
      if (hr.len !== 'short' && !pony) {
        var bb = hr.long ? 19 : 14;
        for (y = 9; y <= bb; y++) for (x = 2; x <= W - 3; x++) {
          g[y][x] = y === bb ? 's' : (y >= 12 && (x === 5 || x === 9 || x === 13)) ? 's' : 'H';
        }
        outlineRows(8, bb + 1);
      }
      if (tie === 'braid') {
        for (y = 14; y <= 20; y++) { set(2, y, y % 2 ? 'H' : 's'); set(3, y, y % 2 ? 's' : 'H'); }
        set(2, 21, 's'); set(3, 21, 's'); outlineRows(14, 22);
      }
    } else {
      if (hs === 'twoblock') for (y = 10; y <= 13; y++) for (x = 10; x < W; x++) if (g[y][x] === 'H' || g[y][x] === 's') g[y][x] = 'u';
      if (hr.len !== 'short' && !pony) {
        var sb = hr.long ? 19 : 14;
        for (y = 10; y <= sb; y++) for (x = y >= 15 ? 11 : 10; x <= 13; x++) {
          var sv = g[y][x];
          if (!sv || sv === 'O' || sv === 's') g[y][x] = y === sb ? 's' : x === 12 && y >= 12 ? 's' : 'H';
        }
        outlineRows(9, sb + 1);
      }
      if (tie === 'braid') { for (y = 13; y <= 20; y++) { behind(11, y, y % 2 ? 'H' : 's'); behind(12, y, y % 2 ? 's' : 'H'); } set(11, 21, 's'); set(12, 21, 's'); outlineRows(13, 22); }
    }

    // 표정: 레퍼런스 눈(ㅇㅅㅇ)을 기본으로, 상황에 따라 바꿈
    var face = f.face || 'o', eyeBoxes = [];
    if (view !== 'b') {
      var cells = [];
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) if ('EwLl'.indexOf(g[y][x]) >= 0 && g[y][x]) cells.push([x, y]);
      var groups = [];
      cells.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (p) {
        var gr = groups[groups.length - 1];
        if (gr && p[0] - gr.x1 <= 1) { gr.x1 = Math.max(gr.x1, p[0]); gr.y0 = Math.min(gr.y0, p[1]); gr.y1 = Math.max(gr.y1, p[1]); gr.c.push(p); }
        else groups.push({ x0: p[0], x1: p[0], y0: p[1], y1: p[1], c: [p] });
      });
      eyeBoxes = groups.map(function (gr) { return { x0: gr.x0, x1: gr.x1, y0: gr.y0 }; });   // 안경 자리
      // 눈: 눈 뜬 모습 (기본, 레퍼런스 눈 그대로) · ^_^ (웃음) · -_- (졸림·깜빡) · >_< (뜨거움) · ㅜ_ㅜ (속상함)
      if (face === 'o' || face === 'm') {   // 눈 뜬 모습: 레퍼런스 눈을 2줄(속눈썹 + 눈동자)로 짧게
        groups.forEach(function (gr) {
          if (gr.y1 - gr.y0 < 2) return;
          gr.c.forEach(function (p) { if (p[1] === gr.y0 + 1) g[p[1]][p[0]] = 'S'; });   // 가운데 줄(하이라이트)을 빼고
          gr.c.forEach(function (p) { if (p[1] === gr.y1) { g[gr.y0 + 1][p[0]] = g[p[1]][p[0]]; g[p[1]][p[0]] = 'S'; } });   // 눈동자 색 줄을 한 칸 위로
        });
        groups = [];
      }
      groups.forEach(function (gr, i) {
        gr.c.forEach(function (p) { g[p[1]][p[0]] = 'S'; });
        var x0 = gr.x0, y0 = gr.y0, left = view === 's' || i === 0;
        if (face === 'flat') { set(x0, y0 + 1, 'e'); set(x0 + 1, y0 + 1, 'e'); }
        else if (face === 'happy') {
          var a = view === 's' ? x0 - 1 : left ? x0 : x0 - 1;   // ^ (진하게)
          set(a, y0 + 1, 'e'); set(a + 1, y0, 'e'); set(a + 2, y0 + 1, 'e');
        } else if (face === 'hot') {
          if (left) { set(x0, y0, 'e'); set(x0 + 1, y0 + 1, 'e'); set(x0, y0 + 2, 'e'); }
          else { set(x0 + 1, y0, 'e'); set(x0, y0 + 1, 'e'); set(x0 + 1, y0 + 2, 'e'); }
        } else if (face === 'sad') {
          var b = left && view !== 's' ? x0 - 1 : view === 's' ? x0 - 1 : x0;
          set(b, y0 + 1, 'e'); set(b + 1, y0 + 1, 'e'); set(b + 2, y0 + 1, 'e');
          set(b + 1, y0 + 2, 'Y'); set(b + 1, y0 + 3, 'Y');
        } else {   // ^ 기본 눈 (가운데 꼭대기는 눈동자 색)
          var c0 = view === 's' ? x0 - 1 : left ? x0 : x0 - 1;
          set(c0, y0 + 1, 'e'); set(c0 + 1, y0, 'e'); set(c0 + 2, y0 + 1, 'e');
        }
      });
      // 눈 양옆에서 머리와 이어지던 한 칸을 지움
      if (view === 'f') { set(6, 11, 'S'); set(15, 11, 'S'); set(6, 12, 'S'); set(15, 12, 'S'); }
      if (view === 'f') {
        if (face === 'm') { set(10, 13, 'M'); set(11, 13, 'M'); set(9, 14, 'M'); set(10, 14, 'k'); set(11, 14, 'k'); set(12, 14, 'M'); }   // ㅇ (안쪽 분홍)
        else { set(10, 14, 'm'); set(11, 14, 'm'); }   // _
      }
    }

    // 수영복: 윗옷을 벗고(피부) 남자는 사각 수영복, 여자는 비키니 (색은 찜질방 옷 색 → 팔레트에서 D = 옷 색)
    if (f.swim) {
      var rowsB = [];
      for (y = 14; y < H; y++) if (g[y].some(function (v) { return v === 'C' || v === 'c' || v === 'K'; })) rowsB.push(y);
      var girl = ch.gender === 'f';
      rowsB.forEach(function (yy, i) {
        var keep = girl ? (i === 2 || (rowsB.length < 4 && i === 1)) : i === rowsB.length - 1;   // 비키니 윗단 / 수영복 허리
        for (x = 0; x < W; x++) {
          var bv = g[yy][x];
          if (bv === 'C' || bv === 'c' || bv === 'K') g[yy][x] = keep ? 'D' : 'S';
        }
        if (keep && girl && view === 'f') { set(10, yy, 'S'); set(11, yy, 'S'); }   // 비키니 가운데는 살짝 비움
        if (keep && girl && view !== 'b') {   // 어깨끈: 비키니 윗단 양 끝에서 어깨까지 한 줄
          var ds = []; for (x = 0; x < W; x++) if (g[yy][x] === 'D') ds.push(x);
          var straps = !ds.length ? [] : view === 'f' ? [ds[0], ds[ds.length - 1]] : [ds[0] + 1];
          straps.forEach(function (sx) { for (var uy = yy - 1; uy >= yy - 3 && g[uy][sx] === 'S'; uy--) g[uy][sx] = 'D'; });
        }
      });
    }

    // 옷 둘레 외곽선은 옷 색에 맞춘 진한 색 (레퍼런스처럼)
    for (y = 15; y <= 20; y++) for (x = 0; x < W; x++) {
      if (g[y][x] !== 'O') continue;
      var nb = [get(x - 1, y), get(x + 1, y), get(x, y + 1), get(x, y - 1)];
      if (nb.some(function (v) { return v === 'C' || v === 'c' || v === 'K' || v === 'D'; })) g[y][x] = 'Q';
    }

    // 앉기: 다리를 앞으로
    if (f.sit && view === 'f') {
      g[20] = '......ODDDDDDDDO......'.split('');
      g[21] = '....OSSOOOOOOOOSSO....'.split('');
      g[22] = '.....OO........OO.....'.split('');
      [20, 21, 22].forEach(function (yy) { g[yy] = g[yy].map(function (v) { return v === '.' ? null : v; }); });
    } else if (f.frame === 1) {   // 걷기: 한쪽 발을 듦
      for (x = 0; x < ref.ax; x++) { if (g[21][x] === 'S') g[21][x] = 'O'; g[22][x] = null; }
    }

    // 머리 폭 줄이기: 머리 양옆에서 한 칸씩 뺌 (옆모습은 뒤통수 한 칸)
    g = g.map(function (r) {
      r = r.slice();
      if (view === 's') { r.splice(12, 1); r.push(null); }
      else { r.splice(W - 3, 1); r.push(null); r.splice(2, 1); r.unshift(null); }
      return r;
    });
    // 숏컷은 머리 부분(위 15줄)을 양옆 한 칸씩 더 줄임
    // 단발도 양옆으로 한 칸씩 줄임 (머리카락이 내려오는 15줄까지 + 끝 외곽선 줄)
    if (hr.len === 'short' || hr.len === 'bob') g = g.map(function (r, yy) {
      if (yy > (hr.len === 'bob' ? 15 : 14)) return r;
      r = r.slice();
      if (view === 's') { r.splice(11, 1); r.push(null); }
      else { r.splice(W - 5, 1); r.push(null); r.splice(4, 1); r.unshift(null); }
      return r;
    });
    if (hr.len === 'short' || hr.len === 'bob') outlineRows(0, 13);   // 줄이면서 생긴 머리 모서리 빈 외곽선 메우기

    // 옆모습: 뒤통수가 볼록했다가 안으로 꺾이지 않게, 머리 뒤쪽 선을 일직선으로 내림 (얼굴은 왼쪽을 봄)
    if (view === 's' && !ch.towel) {
      var HAIR = { H: 1, s: 1, h: 1, u: 1, R: 1 };
      var lastHair = function (yy) { for (var xx = g[yy].length - 1; xx >= 0; xx--) if (HAIR[g[yy][xx]]) return xx; return -1; };
      var edge = -1, yy2, xx2;
      for (yy2 = 4; yy2 <= 7; yy2++) edge = Math.max(edge, lastHair(yy2));   // 가장 넓은 뒤통수 폭
      var bot = 4;
      for (yy2 = 4; yy2 < g.length - 3; yy2++) if (lastHair(yy2) >= edge - 2) bot = yy2;   // 뒤 머리가 내려오는 마지막 줄
      for (yy2 = 5; yy2 <= bot; yy2++) {
        var lh = lastHair(yy2);
        if (lh < 0 || lh >= edge) continue;
        var fillC = g[yy2][lh] === 's' && yy2 === bot ? 's' : 'H';
        for (xx2 = lh + 1; xx2 <= edge; xx2++) g[yy2][xx2] = fillC;
        g[yy2][edge + 1] = 'O';
      }
      for (xx2 = 0; xx2 <= edge + 1; xx2++) if (HAIR[g[bot][xx2]] && !g[bot + 1][xx2]) g[bot + 1][xx2] = 'O';
    }

    // 좌우 여백 (묶은 머리 자리)
    g = g.map(function (r) { var e = []; for (var k = 0; k < PAD; k++) e.push(null); return e.concat(r).concat(e); });
    W = g[0].length;
    // 묶은 머리: 머리 옆에서 자연스럽게 부풀었다가 끝이 안쪽으로 모이게
    function tail(t0, dir, shape) {
      var row = g[t0], ex = -1;
      for (var xx = 0; xx < W; xx++) if (row[xx]) { ex = xx; if (dir < 0) break; }
      if (ex < 0) return;
      var mine = [];
      shape.forEach(function (sp, i) {
        var yy = t0 + i;
        if (yy >= H) return;
        for (var d = sp[0]; d <= sp[1]; d++) {
          var tx = ex + dir * d, cur = get(tx, yy);
          // 몸과 겹치는 곳은 그리지 않음 (몸 뒤로 숨김) + 몸 바로 옆 한 칸은 비움
          if (yy >= 14 && (BODY[cur] || BODY[get(tx - dir, yy)] || BODY[get(tx - dir * 2, yy)])) continue;
          var v = d === sp[0] && i >= 2 ? 's' : (d === sp[1] - 1 && i >= 2 && i <= 4) ? 'h' : i === shape.length - 1 ? 's' : 'H';
          set(tx, yy, v); mine.push([tx, yy]);
        }
        // 장발 위로 묶은 머리가 겹치면 안쪽에 선을 그어 구분
        var inn = ex + dir * (sp[0] - 1), iv = get(inn, yy);
        if (i >= 2 && (iv === 'H' || iv === 's' || iv === 'h')) set(inn, yy, 'O');
      });
      // 외곽선은 묶은 머리 둘레에만 (몸과의 틈은 비워 둠)
      var add = [];
      mine.forEach(function (c) {
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) {
          var nx = c[0] + o[0], ny = c[1] + o[1];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H || g[ny][nx]) return;
          var beyond = get(nx + o[0], ny + o[1]);
          if (o[0] && (beyond === 'O' || beyond === 'Q')) return;   // 바로 옆이 이미 외곽선이면 두껍게 겹치지 않게 비움
          add.push([nx, ny]);
        });
      });
      add.forEach(function (c) { g[c[1]][c[0]] = 'O'; });
    }
    // 옆모습: 이마가 앞으로 불룩 튀어나오지 않게, 뒤통수처럼 일직선으로 떨어지게 다듬기
    if (view === 's') {
      var lead = function (yy) { for (var q = 0; q < W; q++) if (g[yy][q]) return q; return -1; };
      var xa = lead(10);
      if (xa > 0) for (y = 5; y <= 9; y++) {
        var L = lead(y);
        if (L < 0 || L >= xa) continue;
        for (x = L; x < xa; x++) g[y][x] = null;
        g[y][xa] = 'O';
      }
    }
    // 깐머리(슬릭백): 앞머리를 걷어 이마를 드러냄
    if (hs === 'slick') {
      var HAIRC = { H: 1, s: 1, h: 1, u: 1 };
      if (view === 'f') {
        var cx2 = (W - 1) / 2;
        for (y = 8; y <= 10; y++) for (x = 0; x < W; x++) {
          var lim = y === 8 ? 3.5 : 4.5;
          if (Math.abs(x - cx2) <= lim && HAIRC[g[y][x]]) g[y][x] = 'S';
        }
        [-3.5, -1.5, 1.5, 3.5].forEach(function (o) { var xx = Math.round(cx2 + o); if (HAIRC[get(xx, 6)]) set(xx, 6, 's'); if (HAIRC[get(xx, 7)]) set(xx, 7, 's'); });
      } else if (view === 's') {
        var fx = -1;
        for (x = 0; x < W; x++) if (get(x, 9)) { fx = x; break; }   // 얼굴 앞쪽 외곽선
        for (y = 8; y <= 10; y++) for (x = fx + 1; x <= fx + 4; x++) if (HAIRC[get(x, y)] && !(y === 8 && x === fx + 1)) set(x, y, 'S');
        for (x = fx + 3; x <= fx + 9; x += 3) if (HAIRC[get(x, 6)]) set(x, 6, 's');
      }
    }
    // 하나로 묶기 (포니테일): 뒷모습은 가운데로 늘어뜨리고, 옆·앞은 뒤로 살짝 보이게
    function ponyBack(y0, spans) {
      var cx = Math.floor(W / 2), mine = {}, list = [];
      spans.forEach(function (sp, i) {
        var yy = y0 + i;
        for (var d = sp[0]; d <= sp[1]; d++) {
          var v = d === sp[0] ? 's' : (d === sp[1] - 1 && i >= 2 && i <= 6) ? 'h' : i === spans.length - 1 ? 's' : 'H';
          if (i === 0) v = 's';
          set(cx + d, yy, v); mine[(cx + d) + ',' + yy] = 1; list.push([cx + d, yy]);
        }
      });
      list.forEach(function (c) {
        [[1, 0], [-1, 0], [0, 1]].forEach(function (o) {
          var nx = c[0] + o[0], ny = c[1] + o[1];
          if (mine[nx + ',' + ny] || nx < 0 || nx >= W || ny >= H) return;
          set(nx, ny, 'O');
        });
      });
    }
    if (pony) {
      var hi = tie === 'ponyHi', more = hr.len === 'long' ? 3 : hr.len === 'bob' ? 1 : 0;
      function longer(arr, at) { var a = arr.slice(); for (var k = 0; k < more; k++) a.splice(at, 0, arr[at]); return a; }   // 머리가 길수록 꼬리도 길게
      if (view === 'b') ponyBack(hi ? (ch.towel ? 9 : 4) : 11, longer(hi ? PONY_BACK.hi : PONY_BACK.lo, 5));
      else if (view === 's') tail(hi ? (ch.towel ? 8 : 4) : 10, 1, longer(hi ? TAIL.ponyHi : TAIL.ponyLo, 5));
      else tail(hi ? 7 : 11, 1, TAIL.peek);
    }
    if (tie === 'tailDown' || tie === 'tailUp') {
      var t0 = tie === 'tailUp' ? 6 : 10, shp = tie === 'tailUp' ? TAIL.up : TAIL.down;
      if (view === 's') tail(t0, 1, shp);
      else { tail(t0, -1, shp); tail(t0, 1, shp); }
    } else if (tie === 'tailMini') {
      if (view === 's') tail(8, 1, TAIL.mini);
      else { tail(8, -1, TAIL.mini); tail(8, 1, TAIL.mini); }
    } else if (tie === 'side' || tie === 'sideMini') {
      tail(8, view === 'f' ? 1 : view === 'b' ? -1 : 1, tie === 'side' ? TAIL.down : TAIL.mini);
    }
    // 안경: round 동그란 / square 네모 / sun 선글라스  (V 테, X 선글라스 알, v 반짝)
    var gl = ch.glasses;
    if (gl && view !== 'b') {
      var OK = { S: 1, B: 1, s: 1, H: 1, h: 1, u: 1, Y: 1, O: 1, R: 1, G: 1 };
      var gset = function (xx, yy, v) { var cur = get(xx, yy); if (cur && (OK[cur] || v === 'X' || v === 'v')) set(xx, yy, v); };
      // 눈 자리(2줄)를 테가 한 칸 바깥에서 빙 둘러쌈: 끊김 없는 닫힌 테 + 앞모습은 콧등으로 이어 줌
      var round = gl === 'round';
      var lens = function (b) {
        var L = b.x0 - 1, Rr = b.x1 + 1, T = b.y0 - 1, Bt = b.y0 + 2, xx, yy;
        for (xx = L; xx <= Rr; xx++) {
          if (round && (xx === L || xx === Rr)) continue;
          gset(xx, T, 'V'); gset(xx, Bt, 'V');
          if (view !== 'f' && /^[ELlwe]/.test(get(xx, Bt) || '')) set(xx, Bt, 'V');   // 옆모습 눈꼬리 한 칸은 테 아래로
        }
        for (yy = T + 1; yy < Bt; yy++) { gset(L, yy, 'V'); gset(Rr, yy, 'V'); }
        if (gl === 'sun') { for (yy = T + 1; yy < Bt; yy++) for (xx = L + 1; xx < Rr; xx++) gset(xx, yy, 'X'); gset(L + 1, T + 1, 'v'); }
        return { L: L, R: Rr, T: T };
      };
      var boxes = eyeBoxes.map(function (b) { return { x0: b.x0 + PAD, x1: b.x1 + PAD, y0: b.y0 }; }).sort(function (a, b) { return a.x0 - b.x0; });
      if (!boxes.length) boxes = view === 'f' ? [{ x0: 12, x1: 13, y0: 11 }, { x0: 18, x1: 19, y0: 11 }] : [{ x0: 9, x1: 10, y0: 10 }];
      var fr = boxes.map(lens);
      if (view === 'f' && fr.length >= 2) { for (var bx = fr[0].R + 1; bx < fr[1].L; bx++) gset(bx, fr[0].T + 1, 'V'); }
      else if (view !== 'f') { for (var ax = fr[0].R + 1; ax <= fr[0].R + 4; ax++) gset(ax, fr[0].T + 1, 'V'); }
    }
    // 안대: white 흰색(의료용) / black 검은색  (P 안대, q 안대 그림자, j 끈) — 앞모습은 캐릭터의 왼쪽 눈(보는 쪽 오른쪽)
    var ep = ch.eyepatch;
    if (ep && view !== 'b') {
      var OK2 = { S: 1, B: 1, s: 1, H: 1, h: 1, u: 1, Y: 1, O: 1, R: 1, G: 1, V: 1, X: 1, v: 1, E: 1, w: 1, L: 1, l: 1 };
      var FACE = { S: 1, B: 1, u: 1, E: 1, w: 1, L: 1, l: 1, Z: 1, e: 1, V: 1, X: 1, v: 1, k: 1 };
      var pset = function (xx, yy, v, hairOk) { var cur = get(xx, yy); if (cur && (FACE[cur] || (hairOk && OK2[cur] && cur !== 'O'))) set(xx, yy, v); };
      var sset = function (xx, yy) { var cur = get(xx, yy); if (cur && OK2[cur] && 'EwLlO'.indexOf(cur) < 0) set(xx, yy, 'j'); };
      if (view === 'f') {
        var ex = Math.round((W - 1) / 2) + 1, px, py;
        for (px = ex; px <= ex + 2; px++) { pset(px, 10, 'P', true); pset(px, 13, 'q'); }
        for (py = 11; py <= 12; py++) for (px = ex - 1; px <= ex + 3; px++) pset(px, py, 'P', true);
        pset(ex + 2, 12, 'q', true); pset(ex + 3, 12, 'q', true);
        sset(ex - 1, 10); sset(ex - 2, 9); sset(ex - 3, 8); sset(ex - 4, 7); sset(ex - 5, 6);   // 끈: 이마를 비스듬히 가로질러
        sset(ex + 4, 10); sset(ex + 5, 9); sset(ex + 6, 9);
      } else {
        for (var sx2 = 8; sx2 <= 11; sx2++) { pset(sx2, 10, 'P'); pset(sx2, 11, 'P'); }
        pset(8, 12, 'q'); pset(9, 12, 'q'); pset(10, 12, 'q'); pset(11, 11, 'q');
        sset(12, 10); sset(13, 9); sset(14, 9); sset(15, 9);
      }
    }
    // 뿌리 염색: 보이는 머리의 맨 윗줄부터 4줄 + 다음 줄은 한 칸씩 (양머리 수건을 써도 수건 사이로 보임)
    if (ch.hairRoot) {
      var RT = { H: 'R', u: 'R', s: 'n', h: 'G' }, rTop = -1;
      for (y = 0; y < Math.min(g.length, 12) && rTop < 0; y++) for (x = 0; x < W; x++) if (RT[g[y][x]]) { rTop = y; break; }
      if (rTop >= 0) for (y = rTop; y <= rTop + 4 && y < g.length; y++) for (x = 0; x < W; x++) {
        if (!RT[g[y][x]]) continue;
        if (y === rTop + 4 && (x + y) % 2) continue;   // 끝줄은 들쭉날쭉하게 번진 느낌
        g[y][x] = RT[g[y][x]];
      }
    }
    // 브릿지: 앞머리 한 가닥만 다른 색 (머리 칸만 칠함)
    if (ch.hairBridge) {
      var HB = { H: 1, s: 1, h: 1, u: 1, R: 1, G: 1, n: 1 };
      var bx = -1, by;
      if (view === 'f') bx = Math.round((W - 1) / 2) - 3;
      else if (view === 'b') bx = Math.round((W - 1) / 2) - 2;
      else { for (by = 0; by < W && bx < 0; by++) if (HB[g[6][by]]) bx = by + 1; }   // 옆모습: 이마 쪽 앞머리
      if (bx >= 0) {
        var started = false;
        for (by = 0; by < H; by++) {
          var bv = g[by][bx];
          if (HB[bv]) { g[by][bx] = bv === 's' || bv === 'n' ? 'a' : 'A'; started = true; }
          else if (started && bv !== 'O') break;
        }
      }
    }
    return g;
  }

  function palette(ch) {
    var cloth = ch.cloth || J.OUTFIT[ch.gender] || J.OUTFIT.n;
    var towel = ch.towelColor || '#fdfbfa';
    var eyeL = ch.eyeL || J.BEIGE.eye;
    var eyeR = ch.odd ? (ch.eyeR || eyeL) : eyeL;
    var hair = ch.hair, O = '#4f3d3f';
    return {
      O: O, T: towel, t: J.shade(towel, -0.1), g: J.mix(O, towel, 0.62), p: J.mix(towel, '#c9c0d0', 0.4),
      H: hair, s: J.mix(hair, '#5a3a40', 0.24), h: J.mix(hair, '#ffffff', 0.35), u: J.mix(hair, ch.skin, 0.5), r: '#e84a6a',
      S: ch.skin, B: J.mix(ch.skin, '#ff8aa0', 0.3),
      E: J.mix(eyeL, '#140c12', 0.75), w: '#fbfbff', L: eyeL, l: eyeL,
      E2: J.mix(eyeR, '#140c12', 0.75), w2: '#fbfbff', L2: eyeR, l2: eyeR,
      e: J.mix(eyeL, '#2a1520', 0.45), e2: J.mix(eyeR, '#2a1520', 0.45),   // 감은 눈 · 웃는 눈(^_^ -_- >_<) 선: 눈 색이 비치게
      M: '#9a4848', m: '#d27a7a', Y: '#7fc5ee', Z: '#2a1c1c', k: '#ff9fb4',
      P: ch.eyepatch === 'black' ? '#26222a' : '#f6f3ec', q: ch.eyepatch === 'black' ? '#141016' : '#d9d2c4', j: ch.eyepatch === 'black' ? '#141016' : '#c9bca8',
      V: ch.glassColor || '#6a4a3a', X: J.mix(ch.glassColor || '#6a4a3a', '#141018', 0.7), v: '#ffffff',
      R: ch.hairRoot || hair, G: J.mix(ch.hairRoot || hair, '#ffffff', 0.3), n: J.mix(ch.hairRoot || hair, '#3a2028', 0.28),
      A: ch.hairBridge || hair, a: J.mix(ch.hairBridge || hair, '#5a3a40', 0.2),
      C: cloth, c: J.shade(cloth, -0.3), K: J.mix(cloth, '#ffffff', 0.88), D: J.shade(cloth, -0.5), Q: J.mix(J.shade(cloth, -0.7), O, 0.5)
    };
  }

  function render(ch, f) {
    var g = grid(ch, f), pal = palette(ch);
    if (f.swim) { pal = Object.assign({}, pal); pal.D = pal.C; }
    var H = g.length, W = g[0].length;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var front = (f.view || 'f') === 'f';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var k = g[y][x];
      if (!k) continue;
      if (front && x >= W / 2 && 'EwLle'.indexOf(k) >= 0) k = k + '2';   // 오드아이: 오른쪽 눈
      c.fillStyle = pal[k] || '#ff00ff';
      c.fillRect(f.flip ? W - 1 - x : x, y, 1, 1);
    }
    var ax = REF[refKey(ch, f.view || 'f')].ax + PAD;
    cv.ax = f.flip ? W - ax : ax;
    if (f.lie) {
      var lc = document.createElement('canvas');
      lc.width = H; lc.height = W;
      var l = lc.getContext('2d');
      l.translate(0, W);
      l.rotate(-Math.PI / 2);
      l.drawImage(cv, 0, 0);
      lc.ax = H / 2;
      return lc;
    }
    return cv;
  }

  J._grid = function (ch, f) { return grid(ch, f); };
  J._palette = function (ch) { return palette(ch); };   // 글자 → 색 (도트 키트에서 사용)
  J.sprite = function (ch, f) {
    if (!ch.spr) ch.spr = {};
    if (f.swim && ch.towel) { ch = Object.create(ch); ch.towel = false; }   // 수영장에서는 양모자를 벗음
    var key = (ch.glasses || '') + (ch.eyepatch || '') + (ch.hairBridge || '') + (f.swim ? 'w' : '') + (f.lie ? 'l' : '') + (f.sit ? 's' : '') + (f.frame || 0) + (f.face || 'o') + (f.view || 'f') + (f.flip ? 'x' : '');
    if (!ch.spr[key]) ch.spr[key] = render(ch, f);
    return ch.spr[key];
  };

  var HAPPY = { slide: 1, ballpit: 1, penguin: 1, snowman: 1, soak: 1, eat: 1, massage: 1, towel: 1, swim: 1, seesaw: 1, mat: 1 };
  J.faceOf = function (ch, t) {
    var acting = ch.state === 'act';
    if (acting && ch.act === 'sleep') return 'flat';
    if (ch.state === 'drag') return 'm';
    if (ch.state === 'talk' && ch.speaking) return ((t * 5) | 0) % 2 ? 'm' : 'o';
    if (ch.complaint) return 'sad';
    if (acting && (ch.act === 'sweat' || ch.act === 'bake')) return 'hot';
    if (acting && ch.act === 'chill') return 'm';
    if (acting && HAPPY[ch.act]) return 'happy';
    if (((t * 0.9 + ch.id * 0.77) % 3.6) < 0.14) return 'flat';   // 눈 깜빡
    return 'o';
  };

  function poseOf(ch) { return ch.state === 'walk' ? 'walk' : ch.state === 'drag' ? 'drag' : (ch.pose || 'stand'); }

  // 튜브 고리 (front = 몸 앞쪽 아래 절반만)
  function tubeRing(c, x, y, col, front) {
    var rows = [[-3, 6], [-2, 9], [-1, 10], [0, 10], [1, 10], [2, 9], [3, 6]];
    rows.forEach(function (q) {
      if (front && q[0] < 0) return;
      c.fillStyle = '#4f3d3f'; c.fillRect(x - q[1] - 1, y + q[0], q[1] * 2 + 3, 1);
      c.fillStyle = col; c.fillRect(x - q[1], y + q[0], q[1] * 2 + 1, 1);
      if (Math.abs(q[0]) <= 1 && !front) { c.fillStyle = '#4f3d3f'; c.fillRect(x - q[1] + 4, y + q[0], q[1] * 2 - 7, 1); }
    });
    if (front) { c.fillStyle = '#ffffff'; c.fillRect(x - 7, y + 1, 2, 1); c.fillRect(x + 5, y + 2, 2, 1); }
  }

  /* 월드에 캐릭터 그리기 (x,y = 발 위치). 스프라이트 22x23 (방향별 폭 다름), 누우면 23x22 */
  J.SWIM_ROOMS = { pool: 1, river: 1, wslide: 1 };   // 수영복으로 갈아입는 곳
  J.drawChar = function (c, ch, t, selected) {
    var x = Math.round(ch.x), y = Math.round(ch.y);
    var pose = poseOf(ch), face = J.faceOf(ch, t);
    var frame = pose === 'walk' ? (((t * 7) + ch.id) | 0) % 2 : 0;
    var img, swim = !!J.SWIM_ROOMS[J.roomAt ? J.roomAt(ch.x, ch.y) : ''];
    function spr(o) { o.swim = swim; return J.sprite(ch, o); }
    if (ch.act === 'chill' && ch.state === 'act') x += ((t * 20) | 0) % 2;

    if (pose === 'lie') {
      img = spr({ lie: true, face: face });
      c.fillStyle = 'rgba(40,20,10,0.2)';
      c.fillRect(x - 11, y + 4, 22, 2);
      c.drawImage(img, x - 12, y - 11 - PAD);
    } else if (pose === 'swim' || pose === 'pit') {
      img = spr({ face: face });
      var bob = Math.round(Math.sin(t * 3 + ch.id) * 1);
      c.drawImage(img, 0, 0, img.width, 17, Math.round(x - img.ax), y - 15 + bob, img.width, 17);
      if (pose === 'swim') {
        c.fillStyle = 'rgba(255,255,255,0.8)';
        c.fillRect(x - 11, y + 1 + bob, 4, 1); c.fillRect(x - 2, y + 2 + bob, 4, 1); c.fillRect(x + 7, y + 1 + bob, 4, 1);
      } else {
        var cols = ['#f05a5a', '#ffd23f', '#4aa3df', '#6cc070', '#f59a3c'];
        for (var bi = 0; bi < 6; bi++) { c.fillStyle = cols[(bi + ch.id) % 5]; c.fillRect(x - 10 + bi * 3, y + 1 + (bi % 2), 3, 2); }
      }
    } else if (pose === 'tube') {   // 튜브에 쏙 끼어 둥둥 (워터 슬라이드 2인 튜브는 튜브를 따로 그림)
      img = spr({ face: face });
      var tb = Math.round(Math.sin(t * 2.4 + ch.id) * 1), shared = ch.act === 'wslide';
      var tc = ['#ff7aa2', '#ffd23f', '#b48cff', '#7ed27a', '#ffb44a'][ch.id % 5];
      if (!shared) { tubeRing(c, x, y + tb, tc, false); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(x - 12, y + 3 + tb, 3, 1); c.fillRect(x + 10, y + 3 + tb, 3, 1); }
      c.drawImage(img, 0, 0, img.width, 17, Math.round(x - img.ax), y - 16 + tb, img.width, 17);
      if (!shared) tubeRing(c, x, y + tb, tc, true);
    } else if (pose === 'sit') {
      img = spr({ sit: true, face: face });
      var sb = (ch.act === 'seesaw' && ch.state === 'act') ? Math.round(Math.sin(t * 4 + ch.id * 2) * 2) : 0;
      c.fillStyle = 'rgba(40,20,10,0.2)';
      c.fillRect(x - 8, y - 1, 16, 2);
      c.drawImage(img, Math.round(x - img.ax), y - 21 + sb);
    } else if (pose === 'pc') {   // PC 앞 의자에 앉은 뒷모습 (의자 등받이가 몸을 가림)
      img = spr({ view: 'b', face: face });
      var tap = ((t * 6 + ch.id) | 0) % 2;
      c.drawImage(img, 0, 0, img.width, 18, Math.round(x - img.ax), y - 20 - tap * 0, img.width, 18);
      c.fillStyle = '#2a2230'; c.fillRect(x - 6, y - 9, 12, 7); c.fillRect(x - 1, y - 2, 2, 2); c.fillRect(x - 4, y, 8, 1);
      c.fillStyle = '#c0392b'; c.fillRect(x - 5, y - 8, 10, 5);
      c.fillStyle = '#e25b4b'; c.fillRect(x - 5, y - 8, 10, 1); c.fillRect(x - 2, y - 6, 4, 2);
      if (tap) { c.fillStyle = '#ffe2a8'; c.fillRect(x - 9, y - 13, 2, 1); c.fillRect(x + 7, y - 13, 2, 1); }
    } else if (pose === 'arcade') {   // 오락기 앞에 선 뒷모습
      img = spr({ view: 'b', face: face });
      var bounce = ((t * 4 + ch.id) | 0) % 2;
      c.fillStyle = 'rgba(40,20,10,0.2)';
      c.fillRect(x - 6, y - 1, 12, 2);
      c.drawImage(img, Math.round(x - img.ax), y - 22 - bounce);
    } else if (pose === 'drag') {
      img = spr({ face: face });
      c.fillStyle = 'rgba(40,20,10,0.28)';
      c.fillRect(x - 5, y - 1, 10, 2);
      c.drawImage(img, Math.round(x - img.ax), y - 28 + Math.round(Math.sin(t * 10) * 1));
    } else {
      var dir = pose === 'walk' ? (ch.dir || 'f') : 'f';
      img = spr({ frame: frame, face: face, view: dir === 'l' || dir === 'r' ? 's' : dir, flip: dir === 'r' });
      var hop = pose === 'play' ? Math.round(Math.abs(Math.sin(t * 5 + ch.id)) * 3) : 0;
      c.fillStyle = 'rgba(40,20,10,0.2)';
      c.fillRect(x - 6, y - 1, 12, 2);
      c.drawImage(img, Math.round(x - img.ax), y - 22 - (frame ? 1 : 0) - hop);
    }

    // 손에 든 간식
    var held = ch.act === 'snack' ? (ch.id % 2 ? 'egg' : 'sikhye') : ch.item;
    if (held && ch.state === 'act' && (ch.act === 'eat' || ch.act === 'snack')) {
      var ix = x + 6, iy = y - 9;
      if (held === 'egg') { c.fillStyle = '#4a2c2a'; c.fillRect(ix - 1, iy - 1, 5, 5); c.fillStyle = '#b98b5e'; c.fillRect(ix, iy, 3, 3); c.fillStyle = '#d9b088'; c.fillRect(ix, iy, 1, 1); }
      else if (held === 'sikhye') { c.fillStyle = '#4a2c2a'; c.fillRect(ix - 1, iy - 2, 5, 6); c.fillStyle = '#f4efe0'; c.fillRect(ix, iy - 1, 3, 4); c.fillStyle = '#d9a24a'; c.fillRect(ix, iy - 1, 3, 1); }
      else { c.fillStyle = '#4a2c2a'; c.fillRect(ix - 1, iy - 2, 6, 6); c.fillStyle = '#ffffff'; c.fillRect(ix, iy - 1, 4, 4); c.fillStyle = '#d6453b'; c.fillRect(ix, iy, 4, 1); }
    }
    // 땀방울
    if ((ch.act === 'sweat' || ch.act === 'bake') && ch.state === 'act') {
      var d = ((t * 6 + ch.id) | 0) % 5;
      c.fillStyle = '#5fc4ff';
      if (pose === 'lie') c.fillRect(x - 14, y - 7 + d, 1, 2);
      else { c.fillRect(x - 11, y - 19 + d, 1, 2); c.fillRect(x + 10, y - 16 + ((d + 2) % 5), 1, 2); }
    }
    // 선택 표시 (머리 위 노란 화살표)
    if (selected) {
      var hy = J.headY(ch) - 6 + Math.round(Math.sin(t * 6) * 1);
      var hx = J.headX(ch);
      c.fillStyle = '#4a2c2a'; c.fillRect(hx - 3, hy - 1, 7, 1); c.fillRect(hx - 3, hy - 1, 1, 2); c.fillRect(hx + 3, hy - 1, 1, 2);
      c.fillStyle = '#ffd23f';
      c.fillRect(hx - 2, hy, 5, 1); c.fillRect(hx - 1, hy + 1, 3, 1); c.fillRect(hx, hy + 2, 1, 1);
    }
  };

  /* 머리 꼭대기 (말풍선 기준점) */
  J.headY = function (ch) {
    var pose = poseOf(ch);
    if (pose === 'lie') return ch.y - 11;
    if (pose === 'swim' || pose === 'pit' || pose === 'tube') return ch.y - 16;
    if (pose === 'sit') return ch.y - 21;
    if (pose === 'pc') return ch.y - 20;
    if (pose === 'drag') return ch.y - 28;
    return ch.y - 22;
  };
  J.headX = function (ch) {
    return poseOf(ch) === 'lie' ? ch.x - 6 : ch.x;
  };
  /* 클릭 판정 상자 */
  J.charBox = function (ch) {
    var pose = poseOf(ch);
    if (pose === 'lie') return { x: ch.x - 12, y: ch.y - 11, w: 23, h: 17 };
    if (pose === 'swim' || pose === 'pit' || pose === 'tube') return { x: ch.x - 11, y: ch.y - 16, w: 22, h: 19 };
    if (pose === 'drag') return { x: ch.x - 11, y: ch.y - 28, w: 22, h: 28 };
    return { x: ch.x - 11, y: ch.y - 22, w: 22, h: 23 };
  };

  /* 확대 초상화 */
  J.drawPortrait = function (canvas, ch, scale, t, face) {
    var c = canvas.getContext('2d');
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.imageSmoothingEnabled = false;
    var f = face || (t !== undefined && ((t * 0.9) % 3.6) < 0.14 ? 'flat' : 'o');
    var img = J.sprite(ch, { face: f });
    var w = img.width * scale, h = img.height * scale;
    c.drawImage(img, Math.round((canvas.width - w) / 2), Math.round((canvas.height - h) / 2), w, h);
  };
})(window.JJ);

