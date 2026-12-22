'use strict';
// =============================================================
//  에필로그 영상 — 마지막으로 본 엔딩까지의 기록을 음악 한 곡(약 26초)에 맞춰 편집한 짧은 영상.
//  구성: 훅(첫 소절) → 버스트(장면 컷, 소절마다) → 정지(함께 고른 순간) → 피크 → 랜딩(엔딩) → 크레딧
//  원칙: 3초 안에 움직임, 컷은 소절 머리에, 장면마다 다른 카메라 움직임, 멈춘 화면도 3~6% 천천히 다가간다,
//        라벨은 늘 같은 자리(왼쪽 위), 재료는 게임 속 도트와 맵 그대로, 음악은 끝까지.
//  기록: 장이 바뀔 때, 둘이 함께 고를 때, 말을 건 등장인물. 엔딩을 보면 이야기별로 저장한다.
// =============================================================
const EPI_KEY = 'yume_epilogue_v1';
const EPI = { log: null, play: null };
const EPI_MAX = 30;   // 영상 길이 상한(초)

function epiStart() { EPI.log = { beats: [], cast: [] }; }
function epiBeat(b) {
  if (!S || !EPI.log) return;
  b.map = G.mapId; b.night = !!S.night;
  EPI.log.beats.push(b);
}
function epiCast(name) {
  if (!S || !EPI.log || !name || NAMES.includes(name)) return;
  if (!EPI.log.cast.includes(name) && EPI.log.cast.length < 16) EPI.log.cast.push(name);
}
function epiAll() { try { return JSON.parse(localStorage.getItem(EPI_KEY) || '{}'); } catch (e) { return {}; } }
function epiHas(mode) { return !!epiAll()[mode]; }
function epiSave(id, info) {
  if (!S || !EPI.log) return;
  const mode = S.mode, def = ENDINGS[id];
  const all = epiAll();
  all[mode] = {
    at: Date.now(),
    names: [N(0), N(1)],
    // 사진(데이터 URL)은 크기가 커서 빼고 저장
    cust: CUST.map((c) => { const o = Object.assign({}, c); delete o.photo; return o; }),
    beats: EPI.log.beats.slice(-40),
    cast: EPI.log.cast.slice(),
    end: { id, label: def.label, title: def.title(info), cls: def.cls },
    trust: S.trust,
    song: mode === 'idol' && S.idol ? (S.idol.lastSong || '몽환') : null,
    outfit: mode === 'idol' && S.idol ? (S.idol.outfit || []).slice() : null,
    th: mode === 'idol' ? TILE_THEME : '',
    unit: mode === 'idol' && S.idol ? S.idol.unit || '' : '',
  };
  try { localStorage.setItem(EPI_KEY, JSON.stringify(all)); } catch (e) { /* 저장 공간 부족 */ }
}

// 기록의 외모로 도트 캐릭터 만들기
function epiPals(rec, mode) {
  rec.cust.forEach((c, i) => {
    let wear = mode === 'school' ? (c.gender === 'f' ? 'us' : 'uf') : mode === 'idol' ? STAGE_WEAR[c.gender] : WEAR_OF[c.gender];
    let cloth = c.cloth, tr;
    // 꿈의 무대: 마지막 무대에서 입은 의상
    const o = mode === 'idol' && rec.outfit && typeof OUTFITS !== 'undefined' ? OUTFITS[rec.outfit[i]] : null;
    if (o) { const g = c.gender === 'm' ? 'm' : 'f'; wear = o.wear[g]; cloth = o.c; tr = o.tr; }
    PALS['ep' + i] = { k: '#0a0a0e', h: c.hair, s: c.skin || SKIN, e: c.eye, c: cloth, p: '#2a2a3a', wear: wear || 'cp', gl: c.glasses || '', gc: c.glassColor || '#2b2321', br: c.bridge || '', gp: c.glassPos || 'eye', tr };
    clearSpriteCache('ep' + i);
  });
}
// 맵 배경 (사람 없이). 캐릭터는 장면마다 따로 움직인다
const _epiMapCache = {};
function epiMapCanvas(mapId) {
  const th = EPI.play && EPI.play.rec ? EPI.play.rec.th || '' : '';
  const ck = mapId + th;
  if (_epiMapCache[ck]) return _epiMapCache[ck];
  const keep = TILE_THEME; TILE_THEME = th;
  const m = MAPS[mapId];
  const c = makeCanvas(20 * TS, 15 * TS), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) {
    const ch = (m.rows[y] || '')[x] || '#';
    g.drawImage(getTile(ch, (x * 7 + y * 13) % 3, 0, false), x * TS, y * TS);
  }
  _epiMapCache[ck] = c;
  TILE_THEME = keep;
  return c;
}

// -------------------------------------------------------------
//  음악: 아이돌은 마지막 무대의 곡, 괴담은 낮은 심장 박동과 드론을 직접 합성
// -------------------------------------------------------------
function epiMusic(rec, mode) {
  const t0 = performance.now();
  const clock = () => (performance.now() - t0) / 1000;
  if (mode === 'idol' && typeof SONGS !== 'undefined') {
    const sg = SONGS[rec.song] || SONGS.몽환;
    const ep = songEpi(sg);     // 곡에서 가장 신나는 구간 앞 30초
    const a = new Audio(sg.src);
    a.volume = 0.9;
    let playing = false, failed = false, lag = 0;
    a.addEventListener('playing', () => { playing = true; lag = clock() - (a.currentTime - ep.from); });
    const go = () => { try { a.currentTime = ep.from; } catch (e) { /* */ } a.play().catch(() => { failed = true; }); };
    if (a.readyState >= 1) go(); else { a.addEventListener('loadedmetadata', go, { once: true }); a.load(); }
    return {
      bpm: ep.bpm, off: ep.off, dur: ep.dur,
      // 재생이 시작되면 곡의 시간, 아니면(자동 재생 막힘 등) 시계
      now: () => (playing && !a.paused ? Math.max(0, a.currentTime - ep.from) : Math.max(0, clock() - (failed ? 0 : lag))),
      duck: (v) => { a.volume = v; },
      // 영상 끝 2초 동안 줄여서 끝낸다
      tail: (t) => { const k = clamp((ep.dur - t) / 2, 0, 1); if (k < 1) a.volume = 0.9 * k; },
      stop: () => { a.pause(); },
    };
  }
  const bpm = 92, off = 0.35, dur = 30;
  const ac = typeof audioCtx === 'function' ? audioCtx() : null;
  if (!ac) return { bpm, off, dur, now: clock, duck() {}, stop() {} };
  const out = ac.createGain(); out.gain.value = 0.9; out.connect(MASTER);
  const T = ac.currentTime + 0.05, beat = 60 / bpm;
  const nodes = [];
  const env = (node, t, a, peak, d) => { node.gain.setValueAtTime(0.0001, t); node.gain.exponentialRampToValueAtTime(peak, t + a); node.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  // 드론: 낮은 두 음이 천천히 맥놀이한다
  for (const [f, v] of [[55, 0.22], [82.4, 0.12], [55.6, 0.16]]) {
    const o = ac.createOscillator(), gn = ac.createGain(), lp = ac.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 240;
    gn.gain.setValueAtTime(0.0001, T); gn.gain.exponentialRampToValueAtTime(v, T + 1.5);
    gn.gain.setValueAtTime(v, T + dur - 3); gn.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    o.connect(lp).connect(gn).connect(out); o.start(T); o.stop(T + dur + 0.1); nodes.push(o);
  }
  // 박마다 심장 박동(쿵-쿵), 정지 구간에서는 멈춘다
  const quiet = (t) => EPI.play && EPI.play.quiet && EPI.play.quiet.some(([a, b]) => t >= a && t < b);
  for (let k = 0; k * beat + off < dur - 1.5; k++) {
    const tt = off + k * beat;
    if (quiet(tt)) continue;
    for (const [dt, pw] of [[0, 1], [0.18, 0.55]]) {
      const t = T + tt + dt;
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.2);
      env(gn, t, 0.006, 0.8 * pw, 0.28);
      o.connect(gn).connect(out); o.start(t); o.stop(t + 0.35); nodes.push(o);
    }
    if (k % 4 === 0) {   // 소절 머리마다 낡은 학교 종 같은 높은 음
      const t = T + tt, o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'triangle'; o.frequency.value = [659, 587, 523, 494][(k / 4) % 4];
      env(gn, t, 0.01, 0.12, 1.6);
      o.connect(gn).connect(out); o.start(t); o.stop(t + 1.8); nodes.push(o);
    }
  }
  return {
    bpm, off, dur,
    now: () => ac.currentTime - T,
    duck: (v) => { out.gain.setTargetAtTime(0.9 * v, ac.currentTime, 0.05); },
    stop: () => { out.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08); setTimeout(() => { nodes.forEach((o) => { try { o.stop(); } catch (e) { /* 이미 멈춤 */ } }); out.disconnect(); }, 400); },
  };
}

// -------------------------------------------------------------
//  타임라인: 모든 컷은 소절 머리에서 바뀐다
// -------------------------------------------------------------
function epiTimeline(rec, mus) {
  const bar = 240 / mus.bpm;
  const nb = Math.max(8, Math.floor((mus.dur - mus.off) / bar));
  const chs = rec.beats.filter((b) => b.k === 'ch' && MAPS[b.map]);
  const picks = rec.beats.filter((b) => b.k === 'pick');
  const pick = picks.find((p) => p.a !== p.b) || picks[picks.length - 1] || null;
  const credits = 2, land = 2, peak = nb >= 12 ? 3 : 2, stop = pick ? 1 : 0;
  const burstBars = Math.max(1, nb - 1 - credits - land - peak - stop);
  // 장면 컷: 장 기록을 고르게 골라 소절 수만큼
  let cuts = chs.length ? chs : rec.beats.filter((b) => MAPS[b.map]).slice(0, 1);
  if (cuts.length > burstBars) cuts = Array.from({ length: burstBars }, (_, k) => cuts[Math.floor((k + 0.5) * cuts.length / burstBars)]);
  const lastMap = (rec.beats.slice().reverse().find((b) => MAPS[b.map]) || {}).map || (cuts[0] && cuts[0].map);
  const shots = [];
  let b = 0;
  const add = (o, bars) => { shots.push(Object.assign(o, { t0: b === 0 ? 0 : mus.off + b * bar, t1: mus.off + (b + bars) * bar })); b += bars; };
  add({ k: 'hook' }, 1);
  const per = burstBars / Math.max(1, cuts.length);
  cuts.forEach((c, k) => add(Object.assign({}, c, { k: 'burst', n: k }), Math.round(per * (k + 1)) - Math.round(per * k)));
  if (pick) add(Object.assign({}, pick, { k: 'stop' }), stop);
  add({ k: 'peak', map: lastMap }, peak);
  add({ k: 'land', map: rec.song && MAPS.stage ? 'stage' : lastMap }, land);
  shots.push({ k: 'credits', t0: mus.off + b * bar, t1: mus.dur + 0.4 });
  // 컷 시작 시각을 앞 컷 끝에 이어 붙인다
  for (let k = 1; k < shots.length; k++) shots[k].t0 = shots[k - 1].t1;
  return { shots, bar, beat: bar / 4, quiet: shots.filter((s) => s.k === 'stop').map((s) => [s.t0, s.t1]) };
}

function epiPlay(mode) {
  const rec = epiAll()[mode];
  if (!rec) { toast('아직 기록이 없어요. 이 이야기에서 엔딩을 하나 보면 영상이 생겨요.'); return; }
  epiPals(rec, mode);
  const horror = mode !== 'idol';
  EPI.play = { mode, rec, horror, raf: 0, cur: -1, quiet: [] };
  // 괴담 합성음은 정지 구간을 알아야 하므로 타임라인을 먼저 짠다
  const probe = mode === 'idol' ? songEpi(SONGS[rec.song] || SONGS.몽환) : { bpm: 92, off: 0.35, dur: 30 };
  const tl = epiTimeline(rec, probe);
  EPI.play.quiet = tl.quiet;
  EPI.play.tl = tl;
  EPI.play.mus = epiMusic(rec, mode);
  EPI.play.total = probe.dur;
  G.scene = 'epilogue';
  const el = $('epi');
  el.className = horror ? 'horror' : 'dream';
  $('top-deco').classList.add('hidden');
  $('epi-cap').className = '';
  buildCredits(rec, mode);
  $('t-menu').innerHTML = '<div data-k="0" class="sel"><span class="lb">그만 보기</span></div>';
  $('t-head').textContent = '에필로그 영상 재생 중';
  EPI.play.raf = requestAnimationFrame(epiFrame);
}
function epiStop() {
  if (!EPI.play) return;
  cancelAnimationFrame(EPI.play.raf);
  const mode = EPI.play.mode;
  if (EPI.play.mus) EPI.play.mus.stop();
  EPI.play = null;
  $('epi').className = 'hidden';
  $('epi-credits').classList.remove('on');
  G.scene = 'title';
  lastScreenSig = '';
  setTitleStage(mode);
}
function buildCredits(rec, mode) {
  const st = TD_STORY[mode] || TD_STORY.idol;
  const blk = (head, names) => `<div class="cr-h">${esc(head)}</div>` + names.map((n) => `<div class="cr-n">${esc(n)}</div>`).join('');
  $('epi-credits').querySelector('.cr-roll').innerHTML =
    `<div class="cr-title">${esc(st[1])}</div><div class="cr-sub">${esc(st[2])}</div>` +
    blk('주인공', rec.names) +
    (rec.cast.length ? blk('함께한 이들', rec.cast) : '') +
    blk('마지막 엔딩', [`${rec.end.label}  ${rec.end.title}`]) +
    (rec.song && SONGS[rec.song] ? blk('음악', [SONGS[rec.song].title]) : '') +
    `<div class="cr-end">플레이해 주셔서 고마워요</div>`;
}

function epiFrame() {
  const P = EPI.play;
  if (!P) return;
  const t = P.mus.now();
  if (t >= P.total) { epiStop(); return; }
  if (P.mus.tail) P.mus.tail(t);
  const shots = P.tl.shots;
  let i = shots.findIndex((s) => t < s.t1);
  if (i < 0) i = shots.length - 1;
  const s = shots[i];
  if (i !== P.cur) {
    P.cur = i;
    const cr = $('epi-credits');
    cr.classList.toggle('on', s.k === 'credits');
    if (s.k === 'credits') cr.style.setProperty('--dur', Math.max(3, s.t1 - s.t0) + 's');
    P.mus.duck(s.k === 'stop' ? 0.4 : 1);
    if (P.horror && (s.k === 'peak' || s.k === 'hook')) fxThump(0.5);
  }
  drawEpi(s, t, P);
  $('epi-bar').firstElementChild.style.width = (t / P.total * 100).toFixed(1) + '%';
  P.raf = requestAnimationFrame(epiFrame);
}

// -------------------------------------------------------------
//  그리기
// -------------------------------------------------------------
const EW = 480, EH = 352;
const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const easeIO = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));
function epiFont(px, bold) { return `${bold ? '700 ' : ''}${px}px Galmuri11, "Apple SD Gothic Neo", sans-serif`; }
function epiText(g, s, x, y, px, col, o = {}) {
  g.font = epiFont(px, o.bold);
  g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  if (o.shadow) { g.fillStyle = o.shadow; g.fillText(s, x + 2, y + 2); }
  g.fillStyle = col; g.fillText(s, x, y);
}
// 고정 라벨: 언제나 왼쪽 위 같은 자리
function epiLabel(g, P, k, title) {
  const acc = P.horror ? '#ff5a7a' : '#ff6fae';
  g.font = epiFont(11, true);
  const w = Math.max(40, g.measureText(k).width + 14);
  g.fillStyle = acc; g.fillRect(16, 16, w, 18);
  epiText(g, k, 23, 29, 11, '#fff', { bold: true });
  if (title) epiText(g, title, 16, 56, 18, '#fff', { bold: true, shadow: 'rgba(0,0,0,.6)' });
}
// 맵을 카메라로 비춘다 (cx, cy: 맵 픽셀, z: 화면 배율, rot: 기울기)
function epiCam(g, mapId, cx, cy, z, rot, draw) {
  g.save();
  g.translate(EW / 2, EH / 2); g.rotate(rot || 0); g.scale(z, z); g.translate(-cx, -cy);
  g.drawImage(epiMapCanvas(mapId), 0, 0);
  if (draw) draw(g);
  g.restore();
}
function epiSprite(g, P, i, dir, x, y, s = 1) {
  const spr = getHumanSprite('ep' + i, dir, P.rec.cust[i].style);
  g.drawImage(spr, Math.round(x - HUM_OX * s), Math.round(y - HUM_OY * s), spr.width * s, spr.height * s);
}
function epiGrade(g, P, night) {
  if (P.horror) {
    g.fillStyle = night ? 'rgba(6,4,22,.5)' : 'rgba(10,6,24,.32)'; g.fillRect(0, 0, EW, EH);
  } else {
    g.fillStyle = 'rgba(255,214,236,.16)'; g.fillRect(0, 0, EW, EH);
  }
  const v = g.createRadialGradient(EW / 2, EH / 2, EH * 0.3, EW / 2, EH / 2, EH * 0.85);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, P.horror ? 'rgba(0,0,0,.8)' : 'rgba(90,30,90,.35)');
  g.fillStyle = v; g.fillRect(0, 0, EW, EH);
}

function drawEpi(s, t, P) {
  const c = $('epi-cv'), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const lt = clamp((t - s.t0) / Math.max(0.01, s.t1 - s.t0), 0, 1);
  const beatF = Math.max(0, t - P.mus.off) / P.tl.beat;          // 몇 번째 박인가
  const ph = beatF % 1, kick = Math.exp(-ph * 6);                   // 박 머리에서 튀는 값
  const sinceCut = t - s.t0;
  g.fillStyle = P.horror ? '#05040a' : '#2a1640'; g.fillRect(0, 0, EW, EH);
  const fn = EPI_SHOTS[s.k];
  if (fn) fn(g, s, P, { t, lt, beatF, ph, kick, sinceCut });
  // 컷 머리의 번쩍임 (괴담은 어둡게 끊기고 살짝 흔들린다)
  if (sinceCut < 0.08 && s.k !== 'hook') {
    g.fillStyle = P.horror ? 'rgba(0,0,0,.9)' : 'rgba(255,255,255,.75)'; g.fillRect(0, 0, EW, EH);
  }
  if (P.horror) {   // 오래된 필름 잡티
    g.fillStyle = 'rgba(255,255,255,.05)';
    for (let k = 0; k < 10; k++) g.fillRect(Math.random() * EW, Math.random() * EH, 1, 1 + Math.random() * 3);
  }
}

const EPI_SHOTS = {
  // 훅: 첫 화면부터 두 사람이 양쪽에서 달려와 부딪히고, 제목이 박자마다 박힌다
  hook(g, s, P, x) {
    const { t, kick } = x;
    const st = TD_STORY[P.mode] || TD_STORY.idol;
    const bg = g.createLinearGradient(0, 0, 0, EH);
    if (P.horror) { bg.addColorStop(0, '#0a0814'); bg.addColorStop(1, '#1a0a1c'); } else { bg.addColorStop(0, '#ff9ccf'); bg.addColorStop(1, '#8a7aff'); }
    g.fillStyle = bg; g.fillRect(0, 0, EW, EH);
    // 배경의 큰 글자 (천천히 흐른다)
    g.save(); g.globalAlpha = P.horror ? 0.08 : 0.14;
    epiText(g, P.horror ? '學校怪談' : 'YUME STAGE', EW / 2 - t * 14, EH * 0.62, 92, '#fff', { align: 'center', bold: true });
    g.restore();
    const hit = P.mus.off;   // 첫 박에 정면으로 부딪힌다
    const k = easeOut(t / Math.max(0.4, hit));
    const s8 = 6 + kick * 0.6;
    epiSprite(g, P, 0, 'right', -80 + (EW / 2 - 52 + 80) * k, EH * 0.78, s8);
    epiSprite(g, P, 1, 'left', EW + 80 - (EW / 2 - 44 + 80 + 52) * k + 52, EH * 0.78, s8);
    if (t >= hit && t < hit + 0.1) { g.fillStyle = P.horror ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.8)'; g.fillRect(0, 0, EW, EH); }
    // 제목: 박마다 한 단어씩
    const words = P.mode === 'idol' ? ['꿈의', '무대', P.rec.unit ? `「${P.rec.unit}」` : ''] : ['열세', '번째', '자리'];
    const nb = Math.floor(Math.max(0, t - hit) / P.tl.beat) + (t >= hit ? 1 : 0);
    const ws = words.filter(Boolean);
    g.font = epiFont(36, true);
    const gap = 14, wid = ws.map((w) => g.measureText(w).width);
    let wx = EW / 2 - (wid.reduce((q, v) => q + v, 0) + gap * (ws.length - 1)) / 2;
    ws.forEach((w, i) => {
      const cxw = wx + wid[i] / 2; wx += wid[i] + gap;
      if (i >= nb) return;
      const age = t - hit - i * P.tl.beat, sc = 1 + Math.max(0, 0.6 - age * 4);
      g.save(); g.translate(cxw, 112); g.scale(sc, sc);
      epiText(g, w, 0, 0, 36, P.horror && i === ws.length - 1 ? '#ff5a7a' : '#fff', { align: 'center', bold: true, shadow: P.horror ? '#000' : 'rgba(120,20,90,.55)' });
      g.restore();
    });
    epiText(g, `${J(P.rec.names[0], '과', '와')} ${P.rec.names[1]}의 기록`, EW / 2, 150, 11, 'rgba(255,255,255,.8)', { align: 'center' });
  },
  // 버스트: 지나온 장. 컷마다 카메라 움직임을 바꾼다
  burst(g, s, P, x) {
    const { lt, kick } = x;
    const pos = SCENE_POS[s.map] || [[9, 7, 'down'], [10, 7, 'down']];
    const cx = ((pos[0][0] + (pos[1] || pos[0])[0]) / 2 + 0.5) * TS, cy = (pos[0][1] + 0.2) * TS;
    const mv = s.n % 4;
    let z, ox = 0, rot = 0;
    if (mv === 0) z = 2.4 + 0.6 * easeIO(lt);                         // 다가가기
    else if (mv === 1) { z = 2.8 * (1 + 0.05 * lt); ox = -140 * (1 - easeOut(lt * 4)); }   // 휙 패닝
    else if (mv === 2) z = 4.2 - 2.0 * easeOut(lt);                    // 가까이서 멀어지기
    else { z = 2.7 * (1 + 0.05 * lt); rot = -0.09 + 0.13 * easeIO(lt); }   // 기울기
    z *= 1 + (P.horror ? 0 : kick * 0.015);
    epiCam(g, s.map, cx + ox, cy, z, rot, (gg) => {
      pos.slice(0, 2).forEach((p, i) => epiSprite(gg, P, i, p[2] || 'down', p[0] * TS, p[1] * TS));
      if (P.horror && (s.map === 'sc_hall2' || s.map === 'sc_hall3') && typeof drawTall === 'function') drawTall(gg, 16 * TS, 5 * TS, x.t * 60);
    });
    epiGrade(g, P, s.night);
    if (P.horror && Math.random() < 0.04) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, EW, EH); }
    epiLabel(g, P, s.num || '', s.title || '');
  },
  // 정지: 함께 고른 순간. 화면을 둘로 나누고, 같은 답이면 하나로 붙는다
  stop(g, s, P, x) {
    const { lt } = x;
    const z = 2.2 * (1 + 0.05 * lt);
    if (MAPS[s.map]) epiCam(g, s.map, 10 * TS, 7 * TS, z, 0);
    g.fillStyle = 'rgba(14,12,24,.72)'; g.fillRect(0, 0, EW, EH);
    const same = s.a === s.b;
    const gap = same ? 60 * (1 - easeOut((lt - 0.45) * 3)) : 60;
    const col = (i) => getComputedStyle(document.documentElement).getPropertyValue(i ? '--pc1' : '--pc0').trim() || (i ? '#6ab4ff' : '#ff6a6a');
    [0, 1].forEach((i) => {
      const side = i ? 1 : -1, cxs = EW / 2 + side * (70 + gap);
      g.fillStyle = col(i); g.globalAlpha = 0.18; g.fillRect(i ? EW / 2 + gap / 2 : 0, 0, EW / 2 - gap / 2, EH); g.globalAlpha = 1;
      epiSprite(g, P, i, i ? 'left' : 'right', cxs - 75, EH * 0.5, 5 + 0.2 * lt);
      if (!same || lt < 0.55) epiText(g, `「${i ? s.b : s.a}」`, cxs, EH * 0.8, 13, '#fff', { align: 'center', bold: true, shadow: '#000' });
    });
    if (same && lt >= 0.55) epiText(g, `둘 다 「${s.a}」`, EW / 2, EH * 0.84, 15, '#ffe9a6', { align: 'center', bold: true, shadow: '#000' });
    epiLabel(g, P, '함께 고른 순간', (s.prompt || '').slice(0, 22));
  },
  peak(g, s, P, x) { (P.horror ? epiPeakHorror : epiPeakIdol)(g, s, P, x); },
  // 랜딩: 엔딩 이름이 두 박에 걸쳐 내려앉는다
  land(g, s, P, x) {
    const { lt, t } = x;
    const map = MAPS[s.map] ? s.map : null;
    const pos = (map && SCENE_POS[map]) || [[9, 7], [10, 7]];
    if (map) epiCam(g, map, ((pos[0][0] + (pos[1] || pos[0])[0]) / 2 + 0.5) * TS, pos[0][1] * TS, 2.0 * (1.06 - 0.06 * easeIO(lt)), 0, (gg) => {
      pos.slice(0, 2).forEach((p, i) => epiSprite(gg, P, i, 'down', p[0] * TS, p[1] * TS));
    });
    epiGrade(g, P, P.horror);
    const by = EH * 0.6;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, by, EW, 96);
    const e = P.rec.end, b = P.tl.beat;
    const a1 = easeOut((t - s.t0) / (b * 0.8)), a2 = easeOut((t - s.t0 - b) / (b * 0.8));
    const acc = e.cls === 'e-true' ? '#ffe08a' : e.cls === 'e-dead' ? '#ff5a7a' : P.horror ? '#c8d0ff' : '#ff9ccf';
    g.globalAlpha = a1; epiText(g, e.label, EW / 2, by + 32 - 10 * (1 - a1), 14, acc, { align: 'center', bold: true }); g.globalAlpha = 1;
    if (t - s.t0 >= b) { g.globalAlpha = a2; const sc = 1 + 0.4 * (1 - a2); g.save(); g.translate(EW / 2, by + 72); g.scale(sc, sc); epiText(g, e.title, 0, 0, 30, '#fff', { align: 'center', bold: true, shadow: '#000' }); g.restore(); g.globalAlpha = 1; }
    epiLabel(g, P, P.mode === 'idol' ? `호흡 ${P.rec.trust}` : `신뢰 ${P.rec.trust}`, '');
  },
  // 크레딧: 글자는 DOM으로 올라가고, 뒤에서 빛 알갱이가 떠오른다
  credits(g, s, P, x) {
    const { t } = x;
    for (let k = 0; k < 40; k++) {
      const px = (k * 97 % EW), py = EH - ((t * 18 + k * 53) % (EH + 20));
      g.fillStyle = P.horror ? 'rgba(200,210,255,.25)' : ['rgba(255,180,220,.6)', 'rgba(180,220,255,.6)', 'rgba(255,240,180,.6)'][k % 3];
      g.fillRect(px, py, 2, 2);
    }
  },
};
// 피크(아이돌): 무대 위 두 사람이 박자에 맞춰 춤추고, 소절마다 큰 글자가 터진다
function epiPeakIdol(g, s, P, x) {
  const { t, beatF, ph, kick, lt } = x;
  const map = MAPS.stage ? 'stage' : s.map;
  const z = 2.3 * (1 + 0.04 * lt + kick * 0.03);
  epiCam(g, map, 10 * TS, 6.5 * TS, z, 0, (gg) => {
    const beat = Math.floor(beatF);
    [[8, 7], [11, 7]].forEach(([tx, ty], i) => {
      const dirs = ['down', i ? 'left' : 'right', 'down', i ? 'right' : 'left'];
      const dir = (beat % 4 === 0 && ph < 0.5) ? ['down', 'left', 'up', 'right'][Math.floor(ph * 8) % 4] : dirs[Math.floor(beat / 2) % 4];
      epiSprite(gg, P, i, dir, tx * TS, ty * TS - Math.round(Math.sin(Math.PI * ph) * 4));
    });
  });
  // 조명 빔
  g.save(); g.globalCompositeOperation = 'multiply';
  for (let k = 0; k < 4; k++) {
    const a = Math.sin(t * 1.4 + k * 1.7) * 0.5, x0 = 60 + k * 120;
    g.fillStyle = ['rgba(255,150,210,.5)', 'rgba(150,210,255,.5)', 'rgba(255,230,150,.5)', 'rgba(200,160,255,.5)'][k];
    g.beginPath(); g.moveTo(x0, -10); g.lineTo(x0 + Math.sin(a) * 300 - 40, EH); g.lineTo(x0 + Math.sin(a) * 300 + 40, EH); g.closePath(); g.fill();
  }
  g.restore();
  // 꽃가루
  for (let k = 0; k < 36; k++) {
    const px = (k * 131 + t * 30 * (1 + k % 3)) % EW, py = (k * 71 + t * 60 * (1 + k % 2)) % EH;
    g.fillStyle = ['#ff9ccf', '#9fe0ff', '#ffe9a6', '#c8a8ff'][k % 4]; g.fillRect(px, py, 3, 2);
  }
  const words = ['GREAT', 'STAGE', P.rec.unit || 'DREAM'];
  const bi = Math.min(words.length - 1, Math.floor((t - s.t0) / P.tl.bar));
  const age = (t - s.t0) - bi * P.tl.bar, sc = 1 + Math.max(0, 0.5 - age * 3);
  g.save(); g.translate(EW / 2, EH * 0.3); g.scale(sc, sc);
  g.font = epiFont(40, true); g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#fff'; g.lineJoin = 'round';
  g.strokeText(words[bi], 0, 0);
  epiText(g, words[bi], 0, 0, 40, '#ff3f9a', { align: 'center', bold: true });
  g.restore();
  epiLabel(g, P, '결승 무대', (SONGS[P.rec.song] || SONGS.몽환).title);
}
// 피크(괴담): 팔척귀신이 박마다 한 걸음씩 다가오고, 마지막 소절에 이름이 불린다
function epiPeakHorror(g, s, P, x) {
  const { t, beatF, ph, lt } = x;
  const step = Math.min(8, Math.floor((t - s.t0) / P.tl.beat));
  const near = 16 - step * 0.8;
  const z = 2.6 * (1 + 0.06 * lt);
  epiCam(g, 'sc_hall3', 11 * TS, 5 * TS, z, 0, (gg) => {
    epiSprite(gg, P, 0, 'right', 7 * TS, 6 * TS);
    epiSprite(gg, P, 1, 'right', 8 * TS, 5 * TS);
    const shrink = P.rec.end.id === 'sc_true' && (t - s.t0) > P.tl.bar * 2;
    gg.save();
    if (shrink) { const k = 1 - 0.6 * easeOut((t - s.t0 - P.tl.bar * 2) / P.tl.bar); gg.translate(near * TS + 8, 5 * TS + 15); gg.scale(1, k); gg.translate(-(near * TS + 8), -(5 * TS + 15)); }
    drawTall(gg, near * TS, 5 * TS, t * 60);
    gg.restore();
  });
  epiGrade(g, P, true);
  // 형광등이 깜빡이듯 (박의 뒤쪽에서 어두워진다)
  if (ph > 0.55 && ph < 0.7 && Math.floor(beatF) % 2) { g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, 0, EW, EH); }
  const lines = ['3학년 7반 13번,', P.rec.end.id === 'sc_true' || P.rec.end.id === 'sc_lone' ? '한소율.' : '……'];
  const since = t - s.t0 - P.tl.bar;
  if (since > 0) {
    const n = Math.floor(since / (P.tl.beat / 3));
    const full = lines.join(' ');
    epiText(g, full.slice(0, n), EW / 2, EH * 0.82, 18, '#fff', { align: 'center', bold: true, shadow: '#000' });
  }
  epiLabel(g, P, '종례', '여섯째 불가사의');
}
