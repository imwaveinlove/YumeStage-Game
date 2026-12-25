'use strict';
// =============================================================
//  도입부 그림 — 상황을 설명하는 내레이션 동안 위 화면 전체에 깔리는 배경 그림
//  illust('키') 로 켜고, 다음 scene() 이 끄는다. 240 x 176 도트 좌표로 그린다 (t = 초)
// =============================================================

const ILLUST = {};
const IL_FONT = 'Galmuri11, "Apple SD Gothic Neo", monospace';
function ilRect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function ilBands(g, y0, y1, cols) {
  const h = (y1 - y0) / cols.length;
  cols.forEach((c, k) => ilRect(g, 0, y0 + k * h, VW, Math.ceil(h) + 1, c));
}
// 도트 별 (십자 모양)
function ilStar(g, x, y, c, big) {
  ilRect(g, x, y, 1, 1, '#ffffff');
  ilRect(g, x - 1, y, 1, 1, c); ilRect(g, x + 1, y, 1, 1, c); ilRect(g, x, y - 1, 1, 1, c); ilRect(g, x, y + 1, 1, 1, c);
  if (big) { ilRect(g, x - 2, y, 1, 1, c); ilRect(g, x + 2, y, 1, 1, c); ilRect(g, x, y - 2, 1, 1, c); ilRect(g, x, y + 2, 1, 1, c); }
}
// 두 사람의 도트 캐릭터를 크게 (실제 캐릭터 그림을 그대로 쓴다)
function ilChar(g, i, dir, x, y, s) {
  const img = getHumanSprite('c' + i, dir, CUST[i].style);
  g.imageSmoothingEnabled = false;
  g.drawImage(img, Math.round(x), Math.round(y), img.width * s, img.height * s);
}

// ---------- 꿈의 무대: 연말 시상식장 ----------
ILLUST.idol_arena = (g, t) => {
  ilBands(g, 0, 96, ['#3a2a6e', '#4a2f7e', '#5c358a', '#743d96', '#8c46a0', '#a8549e']);
  // 대형 LED 화면
  ilRect(g, 52, 10, 136, 52, '#1e1540');
  ilRect(g, 54, 12, 132, 48, '#bfe3ff'); ilRect(g, 54, 36, 132, 24, '#ffd6ec'); ilRect(g, 54, 30, 132, 8, '#e3dcff');
  for (let k = 0; k < 14; k++) {
    const x = 58 + ((k * 37) % 124), y = 15 + ((k * 23) % 40);
    if ((Math.floor(t * 3) + k) % 3) ilStar(g, x, y, k % 2 ? '#fff3a8' : '#ffb0dc');
  }
  g.font = `10px ${IL_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#b48cff'; g.fillText('DREAM AWARDS', 121, 32); g.fillStyle = '#ffffff'; g.fillText('DREAM AWARDS', 120, 31);
  g.font = `7px ${IL_FONT}`; g.fillStyle = '#7a5ab8'; g.fillText('2026 · 올해의 무대', 120, 47);
  // 조명 기둥과 휩쓰는 빛줄기
  g.save();
  [[20, '#ffe9a6'], [80, '#ffb0dc'], [160, '#9fd8ff'], [220, '#ffffff']].forEach(([x, c], k) => {
    const a = Math.sin(t * 0.9 + k * 1.7) * 0.45;
    g.globalAlpha = 0.16;
    g.fillStyle = c;
    g.beginPath(); g.moveTo(x, 0);
    g.lineTo(x + Math.sin(a) * 200 - 18, 150); g.lineTo(x + Math.sin(a) * 200 + 18, 150); g.closePath(); g.fill();
  });
  g.restore();
  // 무대 (진주빛) + 가운데 런웨이
  ilRect(g, 24, 86, 192, 4, '#ffffff');
  ilRect(g, 20, 90, 200, 20, '#efe6fb'); ilRect(g, 20, 90, 200, 2, '#ffffff');
  for (let x = 26; x < 216; x += 12) ilRect(g, x, 104, 6, 2, (Math.floor(t * 4) + x) % 3 ? '#fff0a0' : '#ff8ac8');
  ilRect(g, 104, 110, 32, 14, '#efe6fb'); ilRect(g, 104, 110, 32, 1, '#ffffff');
  // 객석: 응원봉의 파도
  ilRect(g, 0, 110, VW, 66, '#2a2358');
  const cols = ['#ff8ac8', '#8ad8ff', '#ffe88a', '#c8a8ff'];
  for (let row = 0; row < 5; row++) {
    for (let x = (row % 2) * 4 + 2; x < VW; x += 8) {
      if (row < 2 && x > 98 && x < 142) continue;
      const by = 122 + row * 11;
      const wave = Math.round(Math.sin(t * 4 - x / 18 + row) * 3);
      ilRect(g, x - 2, by, 5, 5, '#1c1744');
      ilRect(g, x, by - 6 + wave, 1, 5, cols[(x / 8 + row) % 4 | 0]);
      ilRect(g, x, by - 7 + wave, 1, 1, '#ffffff');
    }
  }
  // 꽃가루
  for (let k = 0; k < 36; k++) {
    const x = (k * 53 + Math.sin(t + k) * 6) % VW, y = ((k * 31) + t * (18 + (k % 5) * 4)) % 120;
    ilRect(g, x, y, k % 3 ? 2 : 1, k % 2 ? 1 : 2, ['#ffffff', '#ffd36e', '#ff9ccf', '#9fd8ff'][k % 4]);
  }
};

// ---------- 꿈의 무대: 무대 뒤, 빛을 바라보는 두 사람 ----------
ILLUST.idol_backstage = (g, t) => {
  ilRect(g, 0, 0, VW, VH, '#5a3a78');
  // 무대 쪽 빛 (가운데 열린 막 사이)
  const gl = g.createRadialGradient(120, 70, 4, 120, 70, 110);
  gl.addColorStop(0, '#fffbe8'); gl.addColorStop(0.35, '#ffd9ef'); gl.addColorStop(1, 'rgba(255,200,230,0)');
  g.fillStyle = gl; g.fillRect(0, 0, VW, VH);
  // 양쪽 막 (분홍 벨벳 주름)
  for (let x = 0; x < 78; x += 6) { ilRect(g, x, 0, 6, 150, x % 12 ? '#d85a9a' : '#c24a88'); ilRect(g, x + 4, 0, 1, 150, '#e886b8'); }
  for (let x = 162; x < VW; x += 6) { ilRect(g, x, 0, 6, 150, x % 12 ? '#d85a9a' : '#c24a88'); ilRect(g, x + 4, 0, 1, 150, '#e886b8'); }
  ilRect(g, 0, 0, VW, 10, '#b03c7a'); for (let x = 0; x < VW; x += 8) ilRect(g, x, 10, 8, 3, x % 16 ? '#b03c7a' : '#9a3068');
  // 바닥과 무대 테이프
  ilRect(g, 0, 150, VW, 26, '#3a2a52'); ilRect(g, 0, 150, VW, 1, '#8a6ab0');
  ilRect(g, 96, 160, 10, 2, '#ffe066'); ilRect(g, 134, 160, 10, 2, '#ffe066');
  // 빛 속의 먼지
  for (let k = 0; k < 24; k++) {
    const x = 84 + ((k * 29) % 72) + Math.sin(t * 0.7 + k) * 3, y = 20 + ((k * 17 + t * 6) % 120);
    ilRect(g, x, y, 1, 1, k % 3 ? '#ffffff' : '#ffe9a6');
  }
  // 두 사람 (뒷모습, 손을 잡고 빛을 향해)
  const s = 3, w = 30 * s;
  ilChar(g, 0, 'up', 120 - w + 22, 150 - 24 * s + 2, s);
  ilChar(g, 1, 'up', 120 - 22, 150 - 24 * s + 2, s);
  ilRect(g, 116, 150 - 30, 8, 3, '#ffe3c8');
  // 「곧 무대에 오릅니다」 큐 사인
  const on = Math.floor(t * 2) % 2;
  ilRect(g, 92, 20, 56, 12, on ? '#ff4a8a' : '#a83868'); ilRect(g, 92, 20, 56, 1, '#ffffff');
  g.font = `7px ${IL_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
  g.fillText('ON STAGE', 120, 26);
};

// ---------- 학교괴담: 점심시간, 햇살 드는 교실 ----------
ILLUST.sc_day = (g, t) => {
  ilRect(g, 0, 0, VW, VH, '#e4dccb');
  // 창문 (나흘째 이슬비: 잿빛 하늘, 젖은 플라타너스, 유리를 타고 내리는 빗물)
  ilRect(g, 8, 10, 96, 70, '#7a6048');
  for (let k = 0; k < 2; k++) {
    const x = 12 + k * 46;
    ilRect(g, x, 14, 42, 62, '#9aa4b2'); ilRect(g, x, 46, 42, 30, '#aab2be');
    const cx = x + ((t * 1.5 + k * 20) % 50) - 8;
    ilRect(g, cx, 20, 18, 5, '#c4c8d0'); ilRect(g, cx + 4, 17, 9, 3, '#c4c8d0');
    ilRect(g, x, 60, 42, 16, '#4f7a58'); ilRect(g, x + 6, 54, 12, 8, '#5a8662'); ilRect(g, x + 26, 56, 10, 6, '#466e50');
    g.save(); g.beginPath(); g.rect(x, 14, 42, 62); g.clip();
    for (let i = 0; i < 14; i++) {   // 가는 빗줄기
      const r = ((i * 2654435761) >>> 0) / 4294967296, y = 14 + ((r * 62 + t * 60 * (0.9 + r * 0.4)) % 70) - 6;
      ilRect(g, x + Math.round((r * 40 + i * 3) % 41), Math.round(y), 1, 4, 'rgba(230,236,246,0.55)');
    }
    for (let i = 0; i < 4; i++) {    // 유리에 맺혀 흐르는 물방울
      const r = (((i + k * 4) * 40503) % 997) / 997, y = 16 + ((r * 50 + t * 3) % 58);
      ilRect(g, x + 3 + Math.round(r * 36), Math.round(y), 1, 2, '#e8eef8'); ilRect(g, x + 3 + Math.round(r * 36), Math.round(y) - 4, 1, 4, 'rgba(232,238,248,0.35)');
    }
    g.restore();
  }
  // 흐린 날의 잿빛 빛
  g.save(); g.globalAlpha = 0.1; g.fillStyle = '#8a94a8'; g.fillRect(0, 0, VW, VH); g.restore();
  // 칠판: 7대 불가사의 낙서
  ilRect(g, 116, 10, 118, 64, '#8a6a48'); ilRect(g, 120, 14, 110, 56, '#2f5a46');
  g.font = `7px ${IL_FONT}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#eef6ea';
  g.fillText('★ 우리 학교 7대 불가사의 ★', 124, 17);
  ['① 팔척귀신', '② 방송실', '③ 음악실', '④ 이순신 동상', '⑤ 3층 거울', '⑥ 2등의 저주', '⑦ 열세 번째 계단'].forEach((l, k) => {
    g.fillStyle = k === Math.floor(t * 1.5) % 7 ? '#ffe9a6' : '#cfe6d8';
    g.fillText(l, 123 + (k % 2) * 50, 28 + Math.floor(k / 2) * 10);
  });
  // 책상 줄
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 20 + c * 56 + r * 4, y = 96 + r * 26;
    ilRect(g, x, y, 34, 10, '#c89a64'); ilRect(g, x, y, 34, 2, '#e0b47e'); ilRect(g, x + 4, y + 10, 2, 10, '#7a5a3a'); ilRect(g, x + 28, y + 10, 2, 10, '#7a5a3a');
  }
  // 도시락과 우유
  ilRect(g, 84, 92, 10, 6, '#ff9ccf'); ilRect(g, 98, 91, 5, 7, '#ffffff'); ilRect(g, 98, 91, 5, 2, '#6ab4ff');
};

// ---------- 학교괴담: 야자가 끝난 밤의 학교 ----------
ILLUST.sc_night = (g, t) => {
  ilBands(g, 0, 120, ['#0c0e18', '#10131f', '#141826', '#181d2e', '#1c2236']);
  // 별도 달도 없는 비 오는 밤: 낮게 깔린 구름
  for (let k = 0; k < 6; k++) { const cx = ((k * 53 + t * 2) % (VW + 60)) - 40; ilRect(g, cx, 6 + (k % 3) * 7, 46, 6, '#1e2332'); ilRect(g, cx + 8, 3 + (k % 3) * 7, 26, 4, '#1e2332'); }
  // 학교 건물 (4층)
  ilRect(g, 20, 34, 200, 92, '#2a2e40'); ilRect(g, 20, 34, 200, 3, '#3a3e54');
  ilRect(g, 104, 22, 32, 14, '#2a2e40'); ilRect(g, 112, 25, 16, 9, '#c8c4b0'); ilRect(g, 119, 27, 1, 4, '#2a2e40'); ilRect(g, 119, 27, 4, 1, '#2a2e40');
  for (let fl = 0; fl < 4; fl++) for (let c = 0; c < 10; c++) {
    const x = 28 + c * 19, y = 42 + fl * 21;
    let col = '#141828';
    if (fl === 1 && c === 2) col = (Math.floor(t * 6) % 7) ? '#f4e8a8' : '#8a8460';   // 3층 한 칸만 깜빡이는 불
    if (fl === 0 && c === 7) col = '#3a5a8a';
    ilRect(g, x, y, 12, 13, col); ilRect(g, x + 5, y, 1, 13, '#2a2e40');
  }
  // 4층 창 하나에 서 있는 긴 그림자
  if (Math.floor(t / 3) % 2) { ilRect(g, 165, 43, 4, 11, '#000000'); ilRect(g, 166, 41, 2, 2, '#000000'); }
  // 운동장과 이순신 동상
  ilRect(g, 0, 126, VW, 50, '#3a3428'); ilRect(g, 0, 126, VW, 2, '#4a4434');
  ilRect(g, 30, 132, 20, 26, '#4a4a52'); ilRect(g, 26, 156, 28, 6, '#5a5a62');
  ilRect(g, 36, 112, 8, 20, '#22262e'); ilRect(g, 37, 106, 6, 6, '#22262e'); ilRect(g, 35, 105, 10, 2, '#22262e');
  ilRect(g, 44, 114, 2, 18, '#8a9098'); ilRect(g, 43, 113, 4, 2, '#22262e');
  // 정문 쇠문
  for (let x = 170; x < 236; x += 5) ilRect(g, x, 140, 2, 24, '#5a5a66');
  ilRect(g, 168, 140, 70, 2, '#6a6a78');
};

// ---------- 학교괴담: 꿈 — 비 오는 11월의 계단 ----------
ILLUST.sc_dream = (g, t) => {
  ilRect(g, 0, 0, VW, VH, '#1c2230');
  // 계단 (오른쪽 위로)
  for (let k = 0; k < 12; k++) {
    const x = 20 + k * 16, y = 150 - k * 11;
    ilRect(g, x, y, 220 - x, 11, k % 2 ? '#3a4254' : '#343c4e'); ilRect(g, x, y, 220 - x, 1, '#58627a');
  }
  // 창 너머 비
  ilRect(g, 24, 14, 70, 60, '#0e121c'); ilRect(g, 58, 14, 2, 60, '#2a3040'); ilRect(g, 24, 43, 70, 2, '#2a3040');
  for (let k = 0; k < 40; k++) { const x = 24 + ((k * 17) % 70), y = 14 + ((k * 23 + t * 120) % 60); ilRect(g, x, y, 1, 4, '#5a6a8a'); }
  // 젖은 실내화 자국
  for (let k = 0; k < 6; k++) { const x = 40 + k * 26, y = 146 - k * 18; ilRect(g, x, y, 4, 2, '#6a7a96'); ilRect(g, x + 6, y - 4, 4, 2, '#6a7a96'); }
  // 계단 끝, 흐릿한 학생의 뒷모습
  g.save(); g.globalAlpha = 0.55 + Math.sin(t * 2) * 0.1;
  ilRect(g, 196, 20, 12, 24, '#2a3a5a'); ilRect(g, 197, 10, 10, 11, '#0a0a0e'); ilRect(g, 196, 18, 12, 12, '#0a0a0e');
  ilRect(g, 192, 30, 6, 3, '#e8e4dc');
  g.restore();
  // 전체에 빗물 번짐
  g.save(); g.globalAlpha = 0.12; ilRect(g, 0, 0, VW, VH, '#6a8ab8'); g.restore();
};
