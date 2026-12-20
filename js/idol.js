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

// ---------- 맵 ----------
WALK.add('F'); WALK.add('_');
MAPS.studio = {
  name: '대기실 겸 연습실',
  indoor: true,
  rows: [
    '                    ',
    ' ################## ',
    ' #XXXXXXXX#VVVV#=## ',
    ' #FFFFFFFFMMMMMMMQ# ',
    ' #FFFFFFFFMMMMMMMQ# ',
    ' #FFFFFFFFMMMMMMMM# ',
    ' #FFFFFFFFMMMMIMMM# ',
    ' #FFFFFFFFMMMMMMMM# ',
    ' #FFFFFFFFMMMMMMMM# ',
    ' #FFFFFFFFMMMMMbbM# ',
    ' ########DD######## ',
    '                    ',
    '                    ',
    '                    ',
    '                    ',
  ],
  exits: [
    { x: 9, y: 10, to: 'stage', arr: [[8, 7], [11, 7]] },
    { x: 10, y: 10, to: 'stage', arr: [[8, 7], [11, 7]] },
  ],
  npcs: [
    { id: 'coach', x: 4, y: 6, spr: 'human', pal: 'coach', style: 'short55', script: 'idolCoach' },
    { id: 'stylist', x: 12, y: 3, spr: 'human', pal: 'stylist', style: 'braid', script: 'idolStylist' },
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
    { id: 'mc', x: 2, y: 7, spr: 'human', pal: 'mc', style: 'short55', show: () => S && S.idol && S.idol.mc },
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
SCENE_POS.studio = [[8, 7, 'down'], [10, 7, 'down']];
SCENE_POS.stage = [[8, 7, 'down'], [11, 7, 'down']];
Object.assign(LIGHT_TILES, { J: ['rgba(255,240,170,', 30], Z: ['rgba(170,110,255,', 22], V: ['rgba(255,240,190,', 20] });

// ---------- 상태 / 상단 표시 ----------
function idolInit() {
  S.trust = 50;
  S.idol = { round: 0, fans: 300, appeal: 0, talked: {}, unit: '', scores: [], best: 0, onstage: null, mc: false, diff: 'normal', syncRate: 0, solo: false };
}
function idolHUD() {
  const I = S.idol;
  return `<span>호흡<b>${S.trust}</b></span><span>팬<b>${I.fans.toLocaleString()}</b></span><span>${['예선', '준결승', '결승'][Math.min(I.round, 2)]}<b>${Math.min(I.round + 1, 3)}/3</b></span><span class="k1">${esc(N(0))}</span><span class="k2">${esc(N(1))}</span>`;
}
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
const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
let NOISE = null;
function noiseBuf(ac) {
  if (NOISE) return NOISE;
  NOISE = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
  const d = NOISE.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return NOISE;
}
function synthSong(ac, out, song, t0) {
  const spb = 60 / song.bpm;
  const env = (node, t, a, peak, dec) => { node.gain.setValueAtTime(0.0001, t); node.gain.exponentialRampToValueAtTime(peak, t + a); node.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
  const kick = (t) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    env(g, t, 0.003, 0.9, 0.16); o.connect(g).connect(out); o.start(t); o.stop(t + 0.2);
  };
  const noise = (t, hp, peak, dec) => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf(ac); f.type = 'highpass'; f.frequency.value = hp;
    env(g, t, 0.002, peak, dec); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dec + 0.05);
  };
  const tone = (t, hz, type, peak, dec) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = hz; env(g, t, 0.006, peak, dec); o.connect(g).connect(out); o.start(t); o.stop(t + dec + 0.05);
  };
  const bars = song.bars;
  for (let b = 0; b < bars; b++) {
    const [root, q] = song.chords[b % song.chords.length];
    const base = song.key + root;
    const tri = q === 'm' ? [0, 3, 7] : [0, 4, 7];
    const tb = t0 + b * 4 * spb;
    // 화음 패드
    if (b > 0) tri.forEach((iv) => tone(tb, midiHz(base + 48 + iv), 'triangle', 0.035, 4 * spb * 0.95));
    for (let beat = 0; beat < 4; beat++) {
      const t = tb + beat * spb;
      if (b === 0) { noise(t, 6000, 0.12, 0.05); continue; } // 카운트
      if (beat % 2 === 0) kick(t); else noise(t, 1400, 0.32, 0.13);
      noise(t + spb / 2, 7000, 0.07, 0.04);
      tone(t, midiHz(base + 36), 'sawtooth', 0.05, spb * 0.8);
    }
  }
}
function hitBlip(hz, peak) {
  const ac = ACTX; if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'square'; o.frequency.value = hz;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(MASTER); o.start(t); o.stop(t + 0.15);
}

// =============================================================
//  리듬 무대 (조작자 한 명)
//  방향키 또는 A S W D (◀ ▼ ▲ ▶) / 휴대폰: 아래 버튼 4개
//  화살표 색은 지금 부르는 사람의 파트, 금색은 둘이 함께 부르는 「듀엣」 파트
// =============================================================
const SONGS = [
  { title: '첫 번째 별', bpm: 108, bars: 17, density: 0.55, key: 60, seed: 11, chords: [[0, ''], [7, ''], [9, 'm'], [5, '']] },
  { title: '거울 속 너에게', bpm: 120, bars: 17, density: 0.62, key: 57, seed: 23, chords: [[0, 'm'], [8, ''], [3, ''], [10, '']] },
  { title: '꿈의 무대', bpm: 132, bars: 19, density: 0.7, key: 62, seed: 37, chords: [[0, ''], [9, 'm'], [5, ''], [7, '']] },
];
const LANE_OF = { left: 0, down: 1, up: 2, right: 3 };
const LANE_DIR = ['left', 'down', 'up', 'right'];
const TRAVEL = 1.5, HIT_Y = 152, LANE_X = 70, LANE_W = 25;

// 2마디씩 파트가 바뀐다: 하진 → 서우 → … / 4마디마다 첫 박은 듀엣
function partOf(bar) { return Math.floor((bar - 1) / 2) % 2; }
function makeChart(song, easy) {
  const rnd = seeded(song.seed * 101 + (easy ? 7 : 0));
  const step = 60 / song.bpm / 2;
  const notes = [];
  let duet = 0;
  const lead = 4 * 60 / song.bpm; // 첫 마디는 카운트
  let lastLane = -1;
  for (let s = 8; s < song.bars * 8; s++) {
    const bar = Math.floor(s / 8), pos = s % 8, t = s * step;
    const last = bar === song.bars - 1;
    if (last && pos > 0) continue;
    let lane = Math.floor(rnd() * 4);
    if (lane === lastLane && rnd() < 0.5) lane = (lane + 1 + Math.floor(rnd() * 3)) % 4;
    if ((pos === 0 && bar % 4 === 0) || last) {
      duet++; notes.push({ part: 2, lane, t }); lastLane = lane; continue;
    }
    const pr = song.density * (easy ? 0.55 : 1) * (pos % 2 === 0 ? 1 : 0.4);
    if (rnd() < pr) { notes.push({ part: partOf(bar), lane, t }); lastLane = lane; }
  }
  return { notes, lead, duet, end: song.bars * 8 * step + 1.2 };
}

function rhythm(song) {
  return new Promise((resolve) => {
    hideDialog();
    const easy = S.idol.diff === 'easy';
    const win = easy ? { perfect: 0.085, good: 0.17 } : { perfect: 0.06, good: 0.13 };
    const ch = makeChart(song, easy);
    const ac = audioCtx();
    const useAudio = !!(ac && ac.state === 'running');
    const startDelay = 0.6;
    let t0Audio = 0, out = null;
    if (useAudio) {
      out = ac.createGain(); out.gain.value = 1; out.connect(MASTER);
      t0Audio = ac.currentTime + startDelay;
      synthSong(ac, out, song, t0Audio);
    }
    const t0Perf = performance.now() / 1000 + startDelay;
    const now = () => (useAudio ? ac.currentTime - t0Audio : performance.now() / 1000 - t0Perf);
    // 파트별 기록 (0: P1 파트, 1: P2 파트, 2: 듀엣)
    const R = { perfect: 0, good: 0, miss: 0, combo: 0, maxCombo: 0, last: null, lastT: -9, flash: [-9, -9, -9, -9], part: [0, 0, 0].map(() => ({ hit: 0, total: 0 })) };
    ch.notes.forEach((n) => R.part[n.part].total++);
    let duetFlash = -9;
    const judge = (n, j, t) => {
      n.j = j;
      if (j === 'miss') { R.miss++; R.combo = 0; } else { R[j]++; R.combo++; R.maxCombo = Math.max(R.maxCombo, R.combo); R.part[n.part].hit++; }
      R.last = j; R.lastT = t;
      if (n.part === 2 && j !== 'miss') { duetFlash = t; hitBlip(1320, 0.1); }
    };
    const idle = $('idle');
    $('place').classList.add('hidden');
    idle.innerHTML = `<span class="goal">♪ ${esc(song.title)}</span>\n${IS_TOUCH ? '아래 버튼 4개' : '방향키 또는 A S W D'}로, 화살표가 선에 닿을 때 누르세요.\n<span class="k1">${esc(N(0))}</span> 파트 · <span class="k2">${esc(N(1))}</span> 파트 · <span class="duet">금색은 둘의 듀엣</span>`;
    let done = false;
    G.rhythm = {
      input(p, a) {
        if (done || !(a in LANE_OF)) return;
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
        hitBlip(midiHz(song.key + 12 + [0, 4, 7, 12][lane] + (best.part === 1 ? 7 : 0)), j === 'perfect' ? 0.1 : 0.06);
      },
      update() {
        if (done) return;
        const t = now();
        for (const n of ch.notes) if (!n.j && t - n.t > win.good) judge(n, 'miss', t);
        if (t >= ch.end) finish();
      },
      draw(c) { drawRhythm(c, now(), song, ch, R, duetFlash); },
      notes: ch.notes, now,
    };
    function finish() {
      done = true;
      if (out) { const t = ac.currentTime; out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + 0.6); setTimeout(() => out.disconnect(), 900); }
      const total = ch.notes.length;
      const pts = R.perfect * 3 + R.good * 2;
      const res = {
        acc: total ? pts / (total * 3) : 0,
        perfect: R.perfect, good: R.good, miss: R.miss, maxCombo: R.maxCombo,
        part: R.part.map((x) => (x.total ? x.hit / x.total : 0)),
        syncHit: R.part[2].hit, syncTotal: R.part[2].total,
      };
      setTimeout(() => { G.rhythm = null; idle.innerHTML = ''; updateHUD(); resolve(res); }, 700);
    }
  });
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
  c.fillStyle = 'rgba(8,4,14,0.25)'; c.fillRect(0, 0, VW, VH);
  c.fillStyle = 'rgba(8,4,14,0.6)'; c.fillRect(LANE_X - 4, 12, LANE_W * 4 + 8, VH - 12);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const stepBar = 60 / song.bpm * 4;
  const bar = Math.max(1, Math.floor(T / stepBar));
  const nowPart = bar % 4 === 0 ? 2 : partOf(bar);
  const partCol = nowPart === 2 ? '#ffe066' : PCOL[nowPart];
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
  c.font = '7px Galmuri11, monospace'; c.fillStyle = '#e8dcf0';
  c.fillText(`♪ ${song.title}`, VW / 2, 9);
  if (T < ch.lead) {
    const n = Math.ceil((ch.lead - T) / (ch.lead / 4));
    c.font = '20px Galmuri11, monospace'; c.fillStyle = '#fff';
    c.fillText(T < 0 ? 'READY' : n >= 1 && n <= 3 ? String(n) : 'GO!', VW / 2, 80);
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
const CONCEPTS = ['청량', '카리스마', '몽환'];
const ROUNDS = [
  {
    name: '예선', theme: '첫인상', rival: 'petals', rivalName: '페탈스', best: '청량', bad: '몽환', rivalBase: 60,
    rivalA: '페탈스 봄이', rivalB: '페탈스 하랑',
  },
  {
    name: '준결승', theme: '반전', rival: 'moon', rivalName: '블랙문', best: '몽환', bad: '카리스마', rivalBase: 72,
    rivalA: '블랙문 렌', rivalB: '블랙문 시안',
  },
  {
    name: '결승', theme: '꿈', rival: 'astra', rivalName: '아스트라', best: '우리다운 무대', bad: '카리스마', rivalBase: 83,
    rivalA: '아스트라 노엘', rivalB: '아스트라 세라',
  },
];

// ---------- 대기실 사람들 ----------
Story.idolCoach = async (p) => {
  const I = S.idol, k = 'coach' + I.round;
  if (I.talked[k]) { await say('도 코치', '연습한 대로만 해. 손끝까지, 박자 끝까지.'); return; }
  I.talked[k] = true;
  const hints = [
    '예선 주제는 「첫인상」이야. 처음 보는 관객에게 밝은 에너지만큼 강한 건 없지.',
    '준결승 주제는 「반전」. 상대가 세게 나오면, 우린 꿈처럼 부드럽게 가는 거야. 같은 무기로 맞붙으면 비교당해.',
    '결승 주제는 「꿈」. …솔직히 말해 줄까? 남의 옷을 입은 무대로는 아스트라를 못 이겨. 너희다운 걸 보여 줘.',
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
    '오늘 무대 조명이 엄청 밝대. 반짝이는 색이 잘 받을 거야.',
    '블랙문은 오늘도 올블랙이래. 걔네 옆에 서면 검은색은 묻혀.',
    '결승은 의상도 콘셉트도 자유래. 둘이 처음 만났을 때 생각해 봐. 그게 제일 예쁜 옷이야.',
  ];
  await say('스타일리스트 미나', lines[I.round]);
  addAppeal(3);
  await narr(`미나가 ${N(p)}의 머리를 매만지고 반짝이 핀을 꽂아 주었다. (어필 +3)`);
};
Story.idolRival = async (p) => {
  const I = S.idol, R = ROUNDS[I.round], k = 'rival' + I.round;
  if (I.talked[k]) { await say(R.rivalA, '무대에서 보자.'); return; }
  I.talked[k] = true;
  if (I.round === 0) {
    await say(R.rivalA, '안녕! 우리 다음 순서 팀이지? 우린 페탈스야. 오늘 콘셉트는 상큼 발랄!');
    await say(R.rivalA, '근데 너희 둘, 진짜 친해 보인다. 무대에서도 그게 보이면 좋겠다!');
    const c = await choose(['"우리도 질 생각 없어!"', '"같이 좋은 무대 만들자."'], p);
    if (c === 0) { addFans(80); await narr('패기 넘치는 한마디가 대기실 카메라에 잡혔다. (팬 +80)'); }
    else { addTrust(2); await say(R.rivalA, '응! 우리 둘 다 올라가면 좋겠다.'); await narr('(호흡 +2)'); }
  } else if (I.round === 1) {
    await say(R.rivalA, '…너희가 페탈스를 이긴 팀이야? 귀엽긴 하네.');
    await say(R.rivalA, '우린 언제나처럼 카리스마로 간다. 무대를 찍어 누르는 게 우리 방식이거든.');
    const c = await choose(['"우리도 카리스마로 맞불 놓을 거야."', '"…그럼 우린 다르게 갈게."'], p);
    if (c === 0) { await say(R.rivalA, '흥, 기대할게.'); }
    else { addAppeal(2); await say(R.rivalA, '……피하는 건가? 아니면, 머리를 쓰는 건가.'); await narr('(어필 +2)'); }
  } else {
    await say(R.rivalA, '결승까지 왔구나. 지난 시즌, 우리도 너희처럼 둘이었어. 지금도 둘이고.');
    await say(R.rivalA, '하나만 알려 줄게. 마지막 무대에선 기술보다 둘이 서로를 얼마나 믿는지가 보여.');
    if (S.trust < 60) await say(R.rivalA, '…지금의 너희는 아직, 서로를 다 보여 주진 않은 것 같은데.');
    else await say(R.rivalA, '너희는… 무서운 상대네.');
  }
};
const STUDIO_SPOTS = [
  {
    name: '전신 거울', at: [[2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2]],
    look: async () => {
      const I = S.idol, k = 'mirror' + I.round;
      if (I.talked[k]) { await narr('거울 속 두 사람이 무대 의상을 입고 서 있다.'); return; }
      I.talked[k] = true;
      await narr('거울 앞에 둘이 나란히 섰다. 무대 의상이 아직 어색하다.');
      const r = await joint(['"오늘 멋있다."', '"긴장돼…"'], '거울 속 서로에게 한마디');
      if (r[0] === r[1]) { addTrust(4); await narr(r[0] === 0 ? '동시에 같은 말을 해 버렸다. 둘 다 웃음이 터졌다. (호흡 +4)' : '둘 다 떨고 있었다. 그게 오히려 위로가 됐다. (호흡 +4)'); }
      else { addTrust(1); await narr('한 명은 웃고 한 명은 떨었다. 그래도 손은 꼭 잡았다. (호흡 +1)'); }
    },
  },
  {
    name: '화장대', at: [[11, 2], [13, 2], [14, 2]],
    look: async () => { await narr('전구가 둘러싼 거울. 대기실 모니터에서 앞 팀 무대 소리가 들린다.'); },
  },
  {
    name: '스피커', at: [[14, 6]],
    look: async () => {
      const I = S.idol, k = 'spk' + I.round;
      await narr(`스피커에서 오늘 부를 곡 「${SONGS[I.round].title}」의 반주가 흘러나온다.`);
      if (I.talked[k]) return;
      I.talked[k] = true;
      addAppeal(2);
      await narr('박자를 몸에 새겼다. (어필 +2)');
    },
  },
  {
    name: '소파', at: [[17, 3], [17, 4]],
    look: async () => {
      const I = S.idol, k = 'sofa' + I.round;
      if (I.talked[k]) { await narr('푹신한 소파. 지금 앉으면 일어나기 싫어질 것 같다.'); return; }
      I.talked[k] = true;
      addTrust(2);
      await narr('잠깐 나란히 앉아 물을 나눠 마셨다. (호흡 +2)');
    },
  },
];

// =============================================================
//  본편
// =============================================================
async function idolStory() {
  idolInit();
  const A = N(0), B = N(1);
  scene('stage', { dusk: true });
  await chapter('오프닝', '꿈의 무대');
  S.idol.mc = true;
  await narr('조명이 하나둘 켜지고, 관객석의 응원봉이 파도처럼 일렁인다.');
  await say('MC 하루', '여러분, 안녕하세요! 듀오 서바이벌 「드림 스테이지」, 지금 시작합니다!');
  await say('MC 하루', '오늘 밤, 단 한 팀만이 우승 트로피를 들어 올립니다. 예선, 준결승, 그리고 결승!');
  await narr(`무대 뒤편. ${J(A, '과', '와')} ${J(B, '은', '는')} 서로의 손이 차갑다는 걸 알아차렸다.`);
  await say(A, `${addr(0, 1)}, 떨려?`);
  await say(B, fillAddr('…조금. {너는}?', 1, 0));
  await say(A, '나도. 그래도 둘이니까 괜찮아.');
  await narr('【안내】 라운드마다 대기실에서 준비하고, 두 사람의 의견을 각각 골라 콘셉트를 정한 뒤 무대에 섭니다.\n무대는 리듬 게임입니다. 화살표가 선에 닿을 때 같은 방향 버튼을 누르세요.\n화살표 색은 그 소절을 부르는 사람, 금색은 둘이 함께 부르는 듀엣입니다.');
  const d = await menu(['보통', '쉬움 (화살표가 적고 판정이 넉넉해요)'], '리듬 난이도');
  S.idol.diff = d === 1 ? 'easy' : 'normal';
  // 유닛 이름
  const names = ['루미너스', '트윈하트', '네온문'];
  const r = await joint(names, '우리 팀 이름은?');
  if (r[0] === r[1]) { S.idol.unit = names[r[0]]; addTrust(5); await narr(`둘이 동시에 같은 이름을 외쳤다. 「${S.idol.unit}」! (호흡 +5)`); }
  else {
    S.idol.unit = names[Math.random() < 0.5 ? r[0] : r[1]];
    await narr(`이름이 갈렸다. 결국 동전 던지기로 「${S.idol.unit}」가 되었다.`);
  }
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
  I.appeal = 0; I.onstage = null; I.mc = false;
  if (k === 2 && I.preAppeal) addAppeal(I.preAppeal); // 결승 전날 밤 연습
  scene('studio', {});
  await chapter(`제${k + 1}라운드`, `${R.name} — 주제 「${R.theme}」`);
  const lead = k === 1 ? 1 : 0;
  await narr(`대기실. 상대는 「${R.rivalName}」. 무대까지 남은 시간은 조금뿐이다.`);
  await narr(`【준비】 ${J(N(lead), '이', '가')} 대기실을 돌아다닙니다. 코치, 스타일리스트, 상대 팀과 이야기하면 힌트와 어필 점수를 얻습니다.\n준비가 끝나면 아래 문으로 나가 무대에 섭니다.`);
  await explore({
    map: 'studio', arr: [[9, 9], [10, 9]], active: lead, dir: 'up', resetCoins: false,
    goal: `무대 준비 · 이야기하고 둘러보기 · 아래 문 → 무대`,
    spots: STUDIO_SPOTS,
    exitRule: (to) => (to === 'stage' ? 'end' : '지금은 갈 수 없다.'),
  });
  // 콘셉트
  scene('stage', { dusk: true, chars: [[15, 7, 'left'], [17, 7, 'left']], focus: [10, 6] });
  const opts = CONCEPTS.slice();
  if (k === 2 && S.trust >= 60) opts.push('우리다운 무대');
  const c = await joint(opts, `무대 직전, 콘셉트를 정하자 (주제 「${R.theme}」)`);
  let concept;
  if (c[0] === c[1]) { concept = opts[c[0]]; addTrust(5); await narr(`눈빛만으로 통했다. 「${concept}」로 간다. (호흡 +5)`); }
  else {
    concept = opts[c[lead]];
    addTrust(-6);
    await narr(`의견이 갈렸다. 시간이 없어 ${N(lead)}의 뜻대로 「${concept}」로 정했다. 어딘가 찜찜하다. (호흡 -6)`);
  }
  const cBonus = concept === R.best ? 15 : concept === R.bad ? 3 : 8;
  // 상대 팀 무대
  I.mc = true; I.onstage = R.rival;
  await say('MC 하루', `먼저, 「${R.rivalName}」의 무대입니다!`);
  const rivalScore = R.rivalBase + Math.floor(Math.random() * 5) - 2;
  const rivalLines = [
    ['분홍빛 조명 아래 두 사람이 깡충깡충 뛰어오른다. 관객석이 금세 웃음으로 가득 찼다.', '마지막 손하트에 환호가 터졌다.'],
    ['조명이 꺼지고, 붉은 빛 한 줄기. 블랙문의 군무가 무대를 짓누른다.', '숨 막히는 엔딩 포즈. 관객석이 잠시 조용해졌다가, 폭발했다.'],
    ['하얀 조명 속, 아스트라가 천천히 손을 맞잡는다. 한 치의 흔들림도 없다.', '지난 시즌 준우승 팀다운 완벽한 무대. 심사위원들이 고개를 끄덕인다.'],
  ][k];
  for (const l of rivalLines) await narr(l);
  await persona(1, 'nervous');
  await say('MC 하루', `「${R.rivalName}」의 점수는… ${rivalScore}점!`);
  // 우리 무대
  I.onstage = null;
  scene('stage', { dusk: true });
  I.mc = true;
  await say('MC 하루', `이어서 「${I.unit}」! 곡은 「${SONGS[k].title}」, 콘셉트는 「${concept}」입니다!`);
  await say(A, pq(0, 'idolStart') || `${addr(0, 1)}, 가자.`);
  await say(B, pq(1, 'idolStart') || '응. 끝까지 같이.');
  I.mc = false;
  const res = await rhythm(SONGS[k]);
  I.mc = true;
  const perf = Math.round(res.acc * 70);
  const appeal = Math.min(15, I.appeal);
  const score = Math.min(100, perf + cBonus + appeal);
  I.scores.push(score); I.best = Math.max(I.best, score);
  const syncRate = res.syncTotal ? res.syncHit / res.syncTotal : 0;
  I.syncRate = syncRate;
  if (syncRate >= 0.7) { addTrust(4); }
  else if (syncRate < 0.3) { addTrust(-3); }
  addFans(Math.round(score * 12 + res.syncHit * 40));
  const pc = (v) => Math.round(v * 100) + '%';
  await narr(`【무대 결과】 PERFECT ${res.perfect} · GOOD ${res.good} · MISS ${res.miss} · 최대 콤보 ${res.maxCombo}\n${N(0)} 파트 ${pc(res.part[0])} · ${N(1)} 파트 ${pc(res.part[1])}\n듀엣 ${res.syncHit}/${res.syncTotal}${syncRate >= 0.7 ? ' (호흡 +4)' : syncRate < 0.3 ? ' (호흡 -3)' : ''}`);
  await narr(`퍼포먼스 ${perf} + 콘셉트 ${cBonus} + 어필 ${appeal} = ${score}점`);
  if (syncRate >= 0.5) await persona(0, 'cheer');
  const conceptTalk = concept === R.best ? '오늘 주제를 정확하게 꿰뚫은 콘셉트였어요.' : concept === R.bad ? '콘셉트가 주제와는 조금 어긋났네요.' : '콘셉트는 무난했어요.';
  await say('MC 하루', `심사평입니다. "${conceptTalk}"`);
  await say('MC 하루', `「${I.unit}」의 점수는… ${score}점!`);
  const win = score > rivalScore || (score === rivalScore && S.trust >= 50);
  if (!win) {
    await narr(`${rivalScore} 대 ${score}. 「${R.rivalName}」의 이름이 불렸다.`);
    await say(B, pq(1, 'lose') || '…미안. 내가 좀 더 잘했으면.');
    await say(A, pq(0, 'lose') || '아니야. 우리 둘 다 최선을 다했어.');
    setEnding(k === 2 ? 'idol_runner' : 'idol_out', { round: k, score, rival: R.rivalName });
    return false;
  }
  await say('MC 하루', `${score} 대 ${rivalScore}! 다음 라운드 진출 팀은… 「${I.unit}」!`);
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
  scene('stage', { dusk: true });
  await say('MC 하루', '예선 통과 축하해요! 잠깐 인터뷰할게요. 두 분은 어떤 사이예요?');
  const opts = ['"오래된 친구예요."', '"서로의 라이벌이에요."', '"…비밀이에요."'];
  const r = await joint(opts, 'MC의 질문에 대답하자');
  if (r[0] === r[1]) {
    addTrust(5); addFans(200);
    await narr(`둘이 동시에 똑같이 대답했다. 관객석에서 "꺄아!" 하는 소리가 터졌다. (호흡 +5, 팬 +200)`);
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
  const r = await joint(['밤새 연습한다', '같이 쉬면서 이야기한다'], '결승 전날 밤, 무엇을 할까?');
  if (r[0] === r[1] && r[0] === 0) {
    addTrust(3); S.idol.preAppeal = 6;
    await narr('새벽까지 거울 앞에서 동선을 맞췄다. 몸은 무겁지만 손발은 딱 맞는다. (호흡 +3, 결승 어필 +6)');
  } else if (r[0] === r[1]) {
    addTrust(8);
    await narr('편의점 컵라면을 나눠 먹으며, 처음 오디션 보던 날 이야기를 했다.\n' + (S.idol.solo ? '명함 이야기도 나왔다. 오래 이야기한 끝에, 둘은 다시 웃었다. (호흡 +8)' : '내일이 기다려졌다. (호흡 +8)'));
    if (S.idol.solo) { addTrust(6); S.idol.solo = false; await narr('(오해가 풀렸다. 호흡 +6)'); }
  } else {
    addTrust(-4);
    await narr(`${J(A, '은', '는')} ${r[0] === 0 ? '연습실로' : '숙소로'}, ${J(B, '은', '는')} ${r[1] === 0 ? '연습실로' : '숙소로'} 향했다. 결승 전날 밤, 둘은 따로 보냈다. (호흡 -4)`);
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
