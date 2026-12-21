'use strict';
// =============================================================
//  에필로그 영상 — 마지막으로 본 엔딩까지의 기록을 30초쯤으로 되돌려 보여 주고,
//  끝에 참여한 캐릭터 이름을 엔딩 크레딧처럼 올린다.
//  기록: 장이 바뀔 때, 둘이 함께 고를 때, 말을 건 등장인물. 엔딩을 보면 이야기별로 저장한다.
// =============================================================
const EPI_KEY = 'yume_epilogue_v1';
const EPI = { log: null, play: null };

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
  const mode = S.mode || 'new', def = ENDINGS[id];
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
  };
  try { localStorage.setItem(EPI_KEY, JSON.stringify(all)); } catch (e) { /* 저장 공간 부족 */ }
}

// 보여 줄 장면 고르기: 장은 모두, 함께 고른 순간은 남는 자리만큼 고르게
function epiPickBeats(beats, max = 9) {
  const ch = beats.filter((b) => b.k === 'ch');
  const picks = beats.filter((b) => b.k === 'pick');
  const room = Math.max(0, max - ch.length);
  const chosen = new Set(ch);
  for (let k = 0; k < Math.min(room, picks.length); k++) chosen.add(picks[Math.floor((k + 0.5) * picks.length / Math.min(room, picks.length))]);
  return beats.filter((b) => chosen.has(b)).slice(0, Math.max(max, ch.length));
}

// 기록의 외모로 도트 캐릭터 만들기
function epiPals(rec, mode) {
  rec.cust.forEach((c, i) => {
    const wear = mode === 'school' ? (c.gender === 'f' ? 'us' : 'uf') : mode === 'idol' ? STAGE_WEAR[c.gender] : WEAR_OF[c.gender];
    PALS['ep' + i] = { k: '#0a0a0e', h: c.hair, s: c.skin || SKIN, e: c.eye, c: c.cloth, p: '#2a2a3a', wear: wear || 'cp', gl: c.glasses || '', gc: c.glassColor || '#2b2321', br: c.bridge || '', gp: c.glassPos || 'eye' };
    clearSpriteCache('ep' + i);
  });
}
const _epiMapCache = {};
function epiMapCanvas(mapId, rec) {
  const key = mapId + rec.at;
  if (_epiMapCache[key]) return _epiMapCache[key];
  const m = MAPS[mapId];
  const c = makeCanvas(20 * TS, 15 * TS), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (m) {
    for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) {
      const ch = (m.rows[y] || '')[x] || '#';
      g.drawImage(getTile(ch, (x * 7 + y * 13) % 3, 0, false), x * TS, y * TS);
    }
    const pos = SCENE_POS[mapId] || [[9, 7, 'down'], [10, 7, 'down']];
    pos.slice(0, 2).forEach((p, i) => g.drawImage(getHumanSprite('ep' + i, p[2] || 'down', rec.cust[i].style), p[0] * TS - HUM_OX, p[1] * TS - HUM_OY));
  }
  _epiMapCache[key] = c;
  return c;
}

function epiPlay(mode) {
  const rec = epiAll()[mode];
  if (!rec) { toast('아직 기록이 없어요. 이 이야기에서 엔딩을 하나 보면 영상이 생겨요.'); return; }
  epiPals(rec, mode);
  const horror = mode !== 'idol';
  const beats = epiPickBeats(rec.beats);
  const firstMap = (rec.beats.find((b) => MAPS[b.map]) || {}).map;
  const lastMap = (rec.beats.slice().reverse().find((b) => MAPS[b.map]) || {}).map || firstMap;
  // 합계 약 30초: 여는 장면 2.5 + 장면들 약 16 + 엔딩 3.5 + 크레딧 8
  const per = beats.length ? Math.max(1.6, Math.min(3.2, 16 / beats.length)) : 0;
  const slides = [{ k: 'open', dur: 2.5, map: firstMap }]
    .concat(beats.map((b) => Object.assign({ dur: per }, b)))
    .concat([{ k: 'end', dur: 3.5, map: lastMap }, { k: 'credits', dur: 8 }]);
  let t = 0;
  slides.forEach((s) => { s.t0 = t; t += s.dur; });
  EPI.play = { mode, rec, slides, total: t, start: performance.now(), cur: -1, horror, raf: 0 };
  G.scene = 'epilogue';
  const el = $('epi');
  el.className = horror ? 'horror' : 'dream';
  $('top-deco').classList.add('hidden');
  buildCredits(rec, mode);
  $('t-menu').innerHTML = '<div data-k="0" class="sel"><span class="lb">그만 보기</span></div>';
  $('t-head').textContent = '에필로그 영상 재생 중';
  EPI.play.raf = requestAnimationFrame(epiFrame);
}
function epiStop() {
  if (!EPI.play) return;
  cancelAnimationFrame(EPI.play.raf);
  const mode = EPI.play.mode;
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
    `<div class="cr-end">플레이해 주셔서 고마워요</div>`;
}
function epiCaption(s, rec) {
  const st = TD_STORY[EPI.play.mode] || TD_STORY.idol;
  const [n0, n1] = rec.names;
  if (s.k === 'open') return [st[0], st[1], `${J(n0, '과', '와')} ${n1}의 기록`];
  if (s.k === 'ch') return [s.num, s.title, ''];
  if (s.k === 'pick') {
    const sub = s.a === s.b ? `둘 다 「${s.a}」` : `${n0} 「${s.a}」\n${n1} 「${s.b}」`;
    return ['함께 고른 순간', s.prompt || '두 사람의 선택', sub];
  }
  if (s.k === 'end') return [rec.end.label, rec.end.title, `신뢰 ${rec.trust}`];
  return ['', '', ''];
}
function epiFrame(now) {
  const P = EPI.play;
  if (!P) return;
  const el = (now - P.start) / 1000;
  if (el >= P.total) { epiStop(); return; }
  let i = P.slides.findIndex((s) => el < s.t0 + s.dur);
  if (i < 0) i = P.slides.length - 1;
  const s = P.slides[i], lt = (el - s.t0) / s.dur;
  if (i !== P.cur) {
    P.cur = i;
    const cap = $('epi-cap');
    const [k, ttl, sub] = epiCaption(s, P.rec);
    cap.className = 'c-' + s.k + (s.k === 'end' ? ' ' + P.rec.end.cls : '');
    cap.querySelector('.ec-k').textContent = k;
    cap.querySelector('.ec-t').textContent = ttl;
    cap.querySelector('.ec-s').textContent = sub;
    cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
    $('epi-credits').classList.toggle('on', s.k === 'credits');
    if (s.k === 'credits') $('epi-credits').style.setProperty('--dur', s.dur + 's');
    if (P.horror && s.k === 'end' && P.rec.end.cls === 'e-dead') fxThump(0.8);
  }
  drawEpi(s, lt, P);
  $('epi-bar').firstElementChild.style.width = (el / P.total * 100).toFixed(1) + '%';
  P.raf = requestAnimationFrame(epiFrame);
}
function drawEpi(s, lt, P) {
  const c = $('epi-cv'), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  if (s.k === 'credits' || !MAPS[s.map]) return;
  const bg = epiMapCanvas(s.map, P.rec);
  // 천천히 다가가는 카메라 (두 사람을 중심으로)
  const pos = SCENE_POS[s.map] || [[10, 7]];
  const cx = ((pos[0][0] + (pos[1] || pos[0])[0]) / 2 + 0.5) * TS, cy = (pos[0][1] + 0.2) * TS;
  const z = (c.width / (20 * TS)) * (1.35 + 0.25 * lt);
  const vw = c.width / z, vh = c.height / z;
  const sx = clamp(cx - vw / 2, 0, 20 * TS - vw), sy = clamp(cy - vh / 2, 0, 15 * TS - vh);
  g.drawImage(bg, sx, sy, vw, vh, 0, 0, c.width, c.height);
  // 기억처럼 빛바랜 색, 밤이면 어둡게
  g.fillStyle = P.horror ? 'rgba(40,0,12,0.35)' : 'rgba(255,220,240,0.18)';
  g.fillRect(0, 0, c.width, c.height);
  if (s.night) { g.fillStyle = 'rgba(0,0,24,0.4)'; g.fillRect(0, 0, c.width, c.height); }
  if (s.k === 'open' || s.k === 'end') { g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, c.width, c.height); }
  const v = g.createRadialGradient(c.width / 2, c.height / 2, c.height * 0.25, c.width / 2, c.height / 2, c.height * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, P.horror ? 'rgba(0,0,0,0.85)' : 'rgba(60,20,60,0.5)');
  g.fillStyle = v; g.fillRect(0, 0, c.width, c.height);
  // 장면 사이 페이드
  const fade = Math.min(lt * s.dur / 0.35, (1 - lt) * s.dur / 0.35, 1);
  if (fade < 1) { g.fillStyle = `rgba(0,0,0,${1 - Math.max(0, fade)})`; g.fillRect(0, 0, c.width, c.height); }
  // 오래된 필름 같은 잡티
  if (P.horror) {
    g.fillStyle = 'rgba(255,255,255,0.06)';
    for (let k = 0; k < 14; k++) g.fillRect(Math.random() * c.width, Math.random() * c.height, 1, 1 + Math.random() * 3);
  }
}
