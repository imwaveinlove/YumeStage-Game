'use strict';
// =============================================================
//  엔진 — 구식 핸드폰 화면(세로 3:4)
//  위: 그림(맵 + 2등신 캐릭터)  아래: 텍스트 / 커맨드 메뉴
//  모드: novel(대화) · investigate(조사 커맨드) · explore(1인 이동)
// =============================================================

const TS = 16, MW = 20, MH = 15, VW = 240, VH = 176, SCALE = 3, SPEED = 2;
// 저장 키 이름은 예전 그대로 둔다 (이미 저장된 엔딩·캐릭터를 잃지 않도록)
const SEEN_KEY = 'kowloon2p_endings_v2';
const CUST_KEY = 'kowloon2p_custom_v2';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const wcv = makeCanvas(MW * TS, MH * TS);      // 월드 전체를 그린 뒤 카메라 영역만 화면에 복사
const wctx = wcv.getContext('2d');
const darkCv = makeCanvas(MW * TS, MH * TS);
const dctx = darkCv.getContext('2d');

let S = null;
let players = [];
let mobs = [];
const G = {
  scene: 'title', nextMode: 'idol', mapId: 'studio', busy: false, frame: 0, trans: null, pendingEnding: null,
  ex: null, exDone: null, chapterTitle: '', chapterWait: null, place: '',
  sceneChars: null, speaker: null, cam: { x: 40, y: 32 }, focus: null,
};

const DEFAULT_CUST = [
  { name: '하진', gender: 'm', tint: '#ff6a6a', style: 'trident/short/', skin: '#ffe3c8', hair: '#5b3a24', eye: '#6b4428', cloth: '#d04848', call: '', persona: 'calm' },
  { name: '서우', gender: 'f', tint: '#6ab4ff', style: 'part55/long/', skin: '#ffe3c8', hair: '#2b2321', eye: '#1f1a1c', cloth: '#4878d0', call: '', persona: 'bright' },
];
let CUST = loadCust();

// -------------------------------------------------------------
//  주변 인물(NPC) 설정: 이름 · 외모(머리 모양, 머리색, 옷 색) · 성격(말투)
//  각 이야기가 NPC_EDIT[mode]에 바꿀 수 있는 인물을 올린다
// -------------------------------------------------------------
const NPC_EDIT = {};
const NPC_KEY = 'yume_npc_v1';
const NPC_STYLES = [['short55', '짧은 머리'], ['short3', '숏컷'], ['back', '넘긴 머리'], ['long', '긴 머리'], ['braid', '땋은 머리'], ['twin', '양갈래']];
const NPC_PERSONAS = [['', '그대로'], ['kind', '다정'], ['cool', '시크'], ['cheer', '발랄'], ['strict', '엄격']];
let NPCC = (() => { try { return JSON.parse(localStorage.getItem(NPC_KEY)) || {}; } catch (e) { return {}; } })();
const saveNpc = () => { try { localStorage.setItem(NPC_KEY, JSON.stringify(NPCC)); } catch (e) { /* */ } };
const curMode = () => (G.scene === 'custom' && !G.overlay ? G.nextMode : (S && S.mode) || G.nextMode);
function npcEdits() { return NPC_EDIT[curMode()] || []; }
function npcEntry(name) { const m = NPCC[curMode()]; return (m && m[name]) || null; }
function npcDisp(name) { const e = npcEntry(name); return e && e.name ? e.name : name; }
// 대사·지문 속 이름도 바뀐 이름으로 (뒤에 붙는 조사도 맞춘다)
const JOSA_PAIR = { 이: ['이', '가'], 가: ['이', '가'], 은: ['은', '는'], 는: ['은', '는'], 을: ['을', '를'], 를: ['을', '를'], 과: ['과', '와'], 와: ['과', '와'] };
function swapName(text, from, to) {
  if (!from || from === to || text.indexOf(from) < 0) return text;
  const re = new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(이|가|은|는|을|를|과|와)?', 'g');
  return text.replace(re, (m, j) => (j ? J(to, JOSA_PAIR[j][0], JOSA_PAIR[j][1]) : to));
}
function npcText(text) {
  if (!text) return text;
  for (const d of npcEdits()) {
    const e = npcEntry(d.name);
    if (!e || !e.name || e.name === d.name) continue;
    text = swapName(text, d.name, e.name);
    if (d.short) text = swapName(text, d.short, e.name.split(' ').pop());
  }
  return text;
}
function npcTone(name, text) {
  const e = npcEntry(name);
  if (!e || !e.persona) return text;
  const h = [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 3 === 0;
  if (e.persona === 'cool') return (h ? '…' : '') + text.replace(/!+/g, '.').replace(/~/g, '');
  if (e.persona === 'cheer') return (h ? '헤헤, ' : '') + text.replace(/\.(\s|$)/g, '!$1');
  if (e.persona === 'kind') return (h ? '음~ ' : '') + text.replace(/!+(\s|$)/g, '~$1');
  if (e.persona === 'strict') return (h ? '자, ' : '') + text.replace(/[~ㅋ]+/g, '');
  return text;
}
// 외모를 팔레트와 맵의 NPC 머리 모양에 적용
function applyNpcCust() {
  for (const mode in NPC_EDIT) for (const d of NPC_EDIT[mode]) {
    const P = PALS[d.pal]; if (!P) continue;
    if (!P._0) P._0 = { h: P.h, c: P.c };
    const e = mode === curMode() ? npcEntry(d.name) : null;
    P.h = (e && e.h) || P._0.h; P.c = (e && e.c) || P._0.c;
    for (const k in MAPS) for (const n of MAPS[k].npcs || []) if (n.pal === d.pal) {
      if (n._style0 === undefined) n._style0 = n.style;
      n.style = (e && e.style) || n._style0;
    }
  }
}

const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WALK = new Set(['.', ',', '~', 'D', 'E', 'O', 'A', 'R', 'r', 'M']);
// 노벨/조사 파트에서 두 사람이 서 있는 기본 위치
const SCENE_POS = {};   // 각 이야기가 자기 맵의 위치를 더한다

function newState() {
  return {
    trust: 50, corr: [0, 0], coins: 5,
    items: {},
    flags: {}, night: false, dusk: false, coinsTaken: {},
  };
}
const isNight = () => !!(S && S.night);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NEVER = () => new Promise(() => {});
const IS_TOUCH = window.matchMedia && matchMedia('(pointer: coarse)').matches;

// -------------------------------------------------------------
//  상태
// -------------------------------------------------------------
function addCorr(i, n) {
  const was = S.corr[i];
  S.corr[i] = clamp(S.corr[i] + n, 0, 100);
  const d = S.corr[i] - was;
  if (d) {
    logPush({ c: `· ${N(i)} 침식 ${d > 0 ? '+' : ''}${d} → ${S.corr[i]}/100` });
    if (G.scene === 'novel' && !G.rhythm) toast(`${N(i)} 침식 ${d > 0 ? '+' : ''}${d} (${S.corr[i]}/100)`);
    const w = document.getElementById('cw' + i);
    if (w) { w.classList.add('show'); clearTimeout(w._t); w._t = setTimeout(() => w.classList.remove('show'), 2200); }
  }
  if (n >= 10 && horrorOn()) shake(n >= 20 ? 2 : 1);
  if (S.corr[i] >= 100) setEnding(S.mode === 'school' ? 'sc_dead' : 'dead', { cause: 'kaii', who: i });
  updateHUD();
}
function addTrust(n) { S.trust = clamp(S.trust + n, 0, 100); updateHUD(); }
function setEnding(id, info = {}) { if (!G.pendingEnding) G.pendingEnding = { id, info }; }

function seenEndings() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}'); } catch (e) { return {}; } }
function markSeen(id) { const s = seenEndings(); s[id] = true; try { localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } catch (e) { /* */ } }
function loadCust() {
  try { const c = JSON.parse(localStorage.getItem(CUST_KEY)); if (c && c.length === 2 && c[0].hair) return c; } catch (e) { /* */ }
  return JSON.parse(JSON.stringify(DEFAULT_CUST));
}
const SKIN = '#ffe3c8';
function mixHex(a, b, t) {
  const p = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, k) => Math.round(v + (y[k] - v) * t).toString(16).padStart(2, '0')).join('');
}
const WEAR_OF = { m: 'cp', f: 'qp' };
const TINT_COLORS = [['빨강', '#ff6a6a'], ['파랑', '#6ab4ff'], ['분홍', '#ff8ac8'], ['보라', '#b48aff'], ['하늘', '#6ae0e8'], ['초록', '#6ad890'], ['노랑', '#ffd060'], ['흰색', '#e8e4f0']];
const GENDERS = [['m', '남'], ['f', '여']];
const STAGE_WEAR = { m: 'jk', f: 'dr' };
// 꿈의 무대에서는 무대 의상(남: 정장, 여: 드레스)
const idolMode = () => (S ? S.mode === 'idol' : G.nextMode === 'idol');
// 도시괴담: 남녀 모두 교복(흰 셔츠 · 회색 바지 · 넥타이)
const schoolMode = () => (S ? S.mode === 'school' : G.nextMode === 'school');
const wearOf = (g) => (schoolMode() ? (g === 'f' ? 'us' : 'uf') : idolMode() ? STAGE_WEAR[g] : WEAR_OF[g]) || 'cp';
function applyCust() {
  for (let i = 0; i < 2; i++) {
    const c = CUST[i];
    c.name = (c.name || '').trim() || DEFAULT_CUST[i].name;
    NAMES[i] = c.name;
    if (c.gender !== 'm' && c.gender !== 'f') c.gender = DEFAULT_CUST[i].gender;
    if (!/^#[0-9a-f]{6}$/i.test(c.tint || '')) c.tint = DEFAULT_CUST[i].tint;
    if (!/^#[0-9a-f]{6}$/i.test(c.skin || '')) c.skin = SKIN;
    if (!PERSONAS[c.persona]) c.persona = DEFAULT_CUST[i].persona;
    if (typeof c.call !== 'string') c.call = '';
    c.call = c.call.slice(0, 6);
    c.style = normHair(c.style);
    if (!GLASSES.some(([v]) => v === c.glasses)) c.glasses = '';
    if (!/^#[0-9a-f]{6}$/i.test(c.glassColor || '')) c.glassColor = '#2b2321';
    if (c.glassPos !== 'head') c.glassPos = 'eye';
    if (c.bridge && !/^#[0-9a-f]{6}$/i.test(c.bridge)) c.bridge = '';
    if (!c.bridge) c.bridge = '';
    PCOL[i] = c.tint;
    document.documentElement.style.setProperty('--pc' + i, c.tint);
    let wear = wearOf(c.gender), cloth = c.cloth;
    const acc = { gl: c.glasses, gc: c.glassColor, br: c.bridge, gp: c.glassPos };
    // 꿈의 무대: 라운드마다 고른 무대 의상
    const o = idolMode() && typeof idolOutfitPal === 'function' ? idolOutfitPal(i) : null;
    if (o) { wear = o.wear; cloth = o.c; if (o.tr) acc.tr = o.tr; }
    PALS['c' + i] = Object.assign({ k: '#0a0a0e', h: c.hair, s: c.skin, e: c.eye, c: cloth, p: '#2a2a3a', wear }, acc);
    PALS['c' + i + 'x'] = Object.assign({ k: '#0a0a0e', h: shade(c.hair, -0.2), s: mixHex(c.skin, '#c8b4bc', 0.5), e: '#ff1a1a', c: shade(cloth, -0.2), p: '#2a2a3a', wear }, acc);
    clearSpriteCache('c' + i);
  }
  if (NAMES[0] === NAMES[1]) { NAMES[1] += '2'; CUST[1].name = NAMES[1]; }
  NAMES.forEach((n, i) => { NPC_COL[n] = PCOL[i]; });
  saveCust();
}

// -------------------------------------------------------------
//  맵
// -------------------------------------------------------------
const curMap = () => MAPS[G.mapId];
function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= MW || y >= MH) return ' ';
  return curMap().rows[y][x] || ' ';
}
function visibleNpcs() { return (curMap().npcs || []).filter((n) => !n.show || n.show()); }
function npcAt(x, y) { return visibleNpcs().find((n) => n.x === x && n.y === y); }
function itemAt(x, y) { return (curMap().items || []).find((it) => it.x === x && it.y === y && it.cond()); }
function exitAt(x, y) { return (curMap().exits || []).find((e) => e.x === x && e.y === y); }
const backOpen = () => !!(G.ex && G.ex.openBack);
function passable(x, y) {
  const ch = tileAt(x, y);
  if (ch === 'K') { if (!backOpen()) return false; }
  else if (!WALK.has(ch)) return false;
  return !npcAt(x, y);
}

function mkPlayer(i) { return { i, x: 0, y: 0, fx: 0, fy: 0, tx: 0, ty: 0, dir: 'down', moving: false, anim: 0, hurtCd: 0 }; }
const leader = () => players[G.ex ? G.ex.active : 0];
const follower = () => (G.ex && !G.ex.solo ? players[1 - G.ex.active] : null);

function enterMap(id, arr) {
  G.mapId = id;
  const order = G.ex ? [G.ex.active, 1 - G.ex.active] : [0, 1];
  order.forEach((pi, k) => {
    const pl = players[pi];
    pl.x = pl.tx = arr[k][0]; pl.y = pl.ty = arr[k][1];
    pl.fx = pl.x * TS; pl.fy = pl.y * TS; pl.moving = false;
  });
  snapCam();
  spawnMobs();
  updateHUD();
}

// 노벨/조사 파트 배경 전환
function scene(mapId, opts = {}) {
  G.illust = null;
  if (G.pendingEnding) return;
  G.mapId = mapId;
  S.night = !!opts.night;
  S.dusk = !!opts.dusk;
  G.sceneChars = (opts.chars || SCENE_POS[mapId]).map((c) => ({ x: c[0], y: c[1], dir: c[2] || 'down' }));
  G.focus = opts.focus || null;
  G.place = opts.place || MAPS[mapId].name;
  mobs = [];
  G.scene = 'novel';
  snapCam();
  updateHUD();
}

function chapter(num, title) {
  if (G.pendingEnding) return NEVER();
  G.chapterTitle = `${num} ${title}`;
  epiBeat({ k: 'ch', num, title });
  updateHUD();
  return new Promise((resolve) => {
    hideDialog();
    const el = $('chapter');
    el.querySelector('.c-num').textContent = num;
    el.querySelector('.c-title').textContent = title;
    el.classList.remove('hidden');
    const done = () => { if (!G.chapterWait) return; G.chapterWait = null; el.classList.add('hidden'); resolve(); };
    G.chapterWait = done;
    setTimeout(done, 2600);
  });
}

// 탐색 파트: 한 사람(active)만 조작, 다른 사람은 뒤따라온다
function explore(cfg) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    hideDialog();
    G.ex = Object.assign({ active: 0, solo: false }, cfg);
    G.exDone = resolve;
    G.scene = 'explore';
    if (cfg.resetCoins !== false) S.coinsTaken = {};
    enterMap(cfg.map, cfg.arr);
    players.forEach((pl) => { pl.dir = cfg.dir || 'down'; });
    dirStack[0].length = 0; dirStack[1].length = 0;
    updateHUD();
  });
}
// 탐색 중 다른 맵으로 순간 이동 (거울 등)
function warp(to, arr) { if (G.ex) G.trans = { t: 0, to, arr, end: false }; }
function finishExplore(v) {
  const r = G.exDone;
  if (!r) return;
  G.exDone = null; G.ex = null; mobs = [];
  G.scene = 'novel';
  G.sceneChars = SCENE_POS[G.mapId].map((c) => ({ x: c[0], y: c[1], dir: c[2] }));
  updateHUD();
  r(v);
}

// -------------------------------------------------------------
//  입력
// -------------------------------------------------------------
const KEYMAP = {
  KeyW: [0, 'up'], KeyS: [0, 'down'], KeyA: [0, 'left'], KeyD: [0, 'right'], KeyF: [0, 'act'], KeyG: [0, 'act'], Space: [0, 'act'],
  ArrowUp: [1, 'up'], ArrowDown: [1, 'down'], ArrowLeft: [1, 'left'], ArrowRight: [1, 'right'],
  Enter: [1, 'act'], NumpadEnter: [1, 'act'], Slash: [1, 'act'], Numpad0: [1, 'act'],
};
const dirStack = [[], []];

document.addEventListener('keydown', (e) => {
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT') return;
  const m = KEYMAP[e.code];
  if (!m) return;
  e.preventDefault();
  if (tag === 'BUTTON') e.target.blur();
  // 조작자는 한 명: 어느 키든 「지금 차례인 캐릭터」에게 간다
  const a = m[1], p = touchPlayer();
  if (a !== 'act') {
    const st = dirStack[p];
    const k = st.indexOf(a); if (k >= 0) st.splice(k, 1);
    st.push(a);
  }
  if (e.repeat) return;
  onPress(p, a);
});
document.addEventListener('keyup', (e) => {
  const m = KEYMAP[e.code];
  if (!m) return;
  for (const st of dirStack) { const k = st.indexOf(m[1]); if (k >= 0) st.splice(k, 1); }
});
window.addEventListener('blur', () => { dirStack[0].length = 0; dirStack[1].length = 0; });
$('panel').addEventListener('click', (e) => {
  if (!dlg || G.overlay) return;
  if (dlg.isSay) { dlg.input(0, 'act'); return; }
  const o = e.target.closest && e.target.closest('.opt[data-k]');
  if (o && dlg.tap) dlg.tap(+o.dataset.k, touchPlayer());
});

// ---------- 터치(모바일): 폰 키패드 / 화면 탭 ----------
// 터치 입력은 「지금 고를 차례인 사람」에게 보낸다. 오른쪽 소프트키로 수동 전환 가능.
let touchManual = null;
function touchPlayer() {
  if (dlg && dlg.joint) {
    if (touchManual != null && !dlg.lock[touchManual]) return touchManual;
    return dlg.lock[0] ? 1 : 0;
  }
  if (dlg && dlg.p != null) return dlg.p;
  if (G.scene === 'explore' && G.ex && !dlg) return G.ex.active;
  return 0;
}
// 폰 키패드는 상황에 맞는 버튼만 보여 준다 (대사: 다음 / 선택지: 안내 / 이동·자물쇠: 방향키)
function keyMode() {
  if (G.overlay) return ['none'];
  if (G.rhythm) return ['rhythm'];
  if (G.scene === 'warning') return ['next', '확인'];
  if (G.scene === 'title' || G.scene === 'epilogue') return ['choice', '메뉴를 눌러 고르세요'];
  if (G.scene === 'custom' || G.scene === 'ending') return ['none'];
  if (G.chapterWait) return ['next', '다음'];
  if (dlg) {
    if (dlg.isSay) return ['next', '다음'];
    if (dlg.dial) return ['move', '결정'];
    if (dlg.wait) return ['choice', '…'];
    if (dlg.joint) return ['choice', `${N(touchPlayer())}의 선택을 고르세요 (${touchPlayer() + 1}/2)`];
    if (dlg.p != null) return ['choice', `${N(dlg.p)}의 선택을 고르세요`];
    return ['choice', '선택지를 눌러 고르세요'];
  }
  if (G.scene === 'explore' && G.ex && !G.busy) return ['move', '조사'];
  return ['none'];
}
let lastKeyMode = '';
function updateKeys() {
  const [mode, label, who] = keyMode();
  const sig = mode + '|' + label + '|' + (who ? touchPlayer() : '');
  if (sig === lastKeyMode) return;
  lastKeyMode = sig;
  const ph = $('phone');
  ph.dataset.mode = mode;
  if (mode === 'move') {
    $('k-act').textContent = label;
    const wm = $('k-who-move');
    if (G.scene === 'explore' && G.ex && !dlg) { wm.textContent = `${N(G.ex.active)} 이동 중`; wm.className = 'k-who-move ' + (G.ex.active ? 'k2' : 'k1'); }
    else { wm.textContent = '▲▼ 숫자, ◀▶ 자리'; wm.className = 'k-who-move'; }
  }
}
function touchPress(a) {
  const p = touchPlayer();
  if (a !== 'act') { const st = dirStack[p]; const k = st.indexOf(a); if (k >= 0) st.splice(k, 1); st.push(a); }
  onPress(p, a);
}
function touchRelease(a) {
  for (const st of dirStack) { const k = st.indexOf(a); if (k >= 0) st.splice(k, 1); }
}
document.querySelectorAll('[data-pad]').forEach((b) => {
  const a = b.dataset.pad;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('on'); touchPress(a); });
  const up = () => { b.classList.remove('on'); touchRelease(a); };
  b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
});
// 화면 탭: 장 카드 넘기기 / 엔딩 넘기기
$('chapter').addEventListener('click', () => { if (G.chapterWait) G.chapterWait(); });
$('ending').addEventListener('click', (e) => { if (G.scene === 'ending' && !E.ready && !e.target.closest('button')) endingInput(0, 'act'); });
$('t-menu').addEventListener('click', (e) => {
  const d = e.target.closest('[data-k]');
  if (d && G.scene === 'epilogue') { epiStop(); return; }
  if (!d || G.scene !== 'title') return;
  T.idx = +d.dataset.k; titleInput(0, 'act');
});
$('t-gallery').addEventListener('click', (e) => { if (G.scene === 'title' && T.gallery && e.target.closest('.g-back')) titleInput(0, 'act'); });
$('warning').addEventListener('click', () => { if (G.scene === 'warning') closeWarning(); });

function onPress(p, a) {
  if (G.overlay === 'log') return logInput(a);
  if (G.overlay) return;
  if (G.rhythm) return G.rhythm.input(p, a);
  if (G.scene === 'warning') { if (a === 'act') closeWarning(); return; }
  if (G.scene === 'title') return titleInput(p, a);
  if (G.scene === 'epilogue') { if (a === 'act') epiStop(); return; }
  if (G.scene === 'custom') return;
  if (G.scene === 'ending') return endingInput(p, a);
  if (G.chapterWait) { if (a === 'act') G.chapterWait(); return; }
  if (dlg) { if (!dlg.isSay && !dlg.wait && typeof sfx === 'function') sfx(a === 'act' ? 'select' : 'cursor'); dlg.input(p, a); return; }
  if (G.scene === 'explore' && !G.busy && !G.trans && a === 'act' && p === G.ex.active) interact(p);
}

// -------------------------------------------------------------
//  텍스트 패널 (대화 / 선택지 / 메뉴 / 자물쇠)
// -------------------------------------------------------------
const D = { box: $('dialog'), name: $('dlg-name'), text: $('dlg-text'), choices: $('dlg-choices'), next: $('dlg-next') };
let dlg = null;
function showDialog() { D.box.classList.remove('hidden'); $('idle').classList.add('hidden'); }
function hideDialog() {
  D.box.classList.add('hidden'); D.choices.innerHTML = ''; dlg = null; G.speaker = null;
  showPortrait(null);
  $('idle').classList.remove('hidden');
  updateIdle();
}
function setSpeaker(name) {
  G.speaker = null;
  const pi = NAMES.indexOf(name);
  if (pi >= 0) G.speaker = { player: pi };
  else if (NPC_ID_OF[name]) G.speaker = { npc: NPC_ID_OF[name] };
  if (pi >= 0) showPortrait(pi);
  else if (NPC_ID_OF[name]) showPortrait({ npc: NPC_ID_OF[name] });
  else showPortrait(null);
}

// 사람 모습의 NPC 정의 (얼굴 표시용)
function humanNpc(id) {
  for (const k in MAPS) for (const n of MAPS[k].npcs || []) if (n.id === id && n.spr === 'human') return n;
  return null;
}
// 노벨식 얼굴: 대화창 안, P1·NPC는 왼쪽 / P2는 오른쪽. 사진이 없으면 도트 얼굴
function drawPixelFace(cv, i, palKey, style) {
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, cv.width, cv.height);
  const pal = palKey || 'c' + i + (S && S.corr[i] >= 50 ? 'x' : '');
  const spr = getHumanSprite(pal, 'down', style || CUST[i].style);
  // 머리와 어깨만 보이게 (가로 24 x 세로 30, 비율 4:5)
  const k = cv.width / 24;
  g.drawImage(spr, 3, 1, 24, 23, 0, 7 * k, 24 * k, 23 * k);
}
// 말하는 사람의 색으로 대화창 테두리를 칠한다
function setSpeakColor(col) {
  const pn = $('panel');
  if (col) { pn.style.setProperty('--spk', col); pn.classList.add('spk'); }
  else { pn.style.removeProperty('--spk'); pn.classList.remove('spk'); }
}
function showPortrait(who) {
  const el = $('dlg-face'), box = D.box;
  setSpeakColor(typeof who === 'number' ? PCOL[who] : null);
  const off = () => { el.classList.add('hidden'); el.classList.remove('in', 'r', 'p0', 'p1', 'npc', 'corrupt'); box.classList.remove('face-l', 'face-r'); };
  if (who === null || who === undefined) return off();
  const img = el.querySelector('img'), cvs = el.querySelector('canvas');
  let right = false, photo = null, key;
  el.classList.remove('p0', 'p1', 'npc', 'corrupt');
  if (typeof who === 'number') {
    photo = CUST[who].photo || null;
    right = who === 1;
    el.classList.add('p' + who);
    el.classList.toggle('corrupt', !!(S && S.corr[who] >= 50));
    key = 'p' + who + (photo ? 'img' : '');
    if (!photo) drawPixelFace(cvs, who);
  } else {
    const n = humanNpc(who.npc);
    if (!n) return off();
    el.classList.add('npc');
    key = 'n' + n.id;
    drawPixelFace(cvs, 0, n.pal, n.style);
  }
  img.classList.toggle('hidden', !photo);
  cvs.classList.toggle('hidden', !!photo);
  if (photo && img.getAttribute('src') !== photo) img.src = photo;
  el.classList.toggle('r', right);
  box.classList.toggle('face-l', !right);
  box.classList.toggle('face-r', right);
  if (el.dataset.key !== key || el.classList.contains('hidden')) {
    el.dataset.key = key;
    el.classList.remove('hidden', 'in');
    void el.offsetWidth;
  }
  el.classList.add('in');
}
function setHead(name, kaii, shown) {
  D.name.textContent = shown || name || '';
  D.name.style.display = name ? '' : 'none';
  D.name.style.color = NPC_COL[name] || '#ffd0dc';
  D.box.classList.toggle('kaii', !!kaii);
  D.box.classList.toggle('narr', !name);
}

// ---------- 이전 대화 기록 ----------
const LOG_MAX = 300;
function logPush(e) { if (!S) return; G.log = G.log || []; G.log.push(e); if (G.log.length > LOG_MAX) G.log.shift(); }
function openLog() {
  if (!S || G.overlay || G.rhythm || G.scene === 'ending') return;
  G.overlay = 'log';
  dirStack[0].length = 0; dirStack[1].length = 0;
  const body = $('log').querySelector('.log-body');
  const L = G.log || [];
  body.innerHTML = L.length ? L.map((e) => {
    if (e.c) return `<div class="lg c">${esc(e.c)}</div>`;
    if (!e.name) return `<div class="lg n">${esc(e.text)}</div>`;
    const col = NAMES.includes(e.name) ? PCOL[NAMES.indexOf(e.name)] : (NPC_COL[e.name] || '#ffd0dc');
    return `<div class="lg"><b style="color:${col}">${esc(e.name)}</b>${esc(e.text)}</div>`;
  }).join('') : '<div class="lg-empty">아직 나눈 대화가 없어요.</div>';
  $('log').classList.remove('hidden');
  body.scrollTop = body.scrollHeight;
  body.focus({ preventScroll: true });
}
function closeLog() {
  if (G.overlay !== 'log') return;
  G.overlay = null;
  $('log').classList.add('hidden');
  updateIdle();
}
function logInput(a) {
  const body = $('log').querySelector('.log-body');
  if (a === 'up') body.scrollTop -= 40;
  else if (a === 'down') body.scrollTop += 40;
  else if (a === 'act' || a === 'back') closeLog();
}

function say(name, text, opt = {}) {
  if (G.pendingEnding) return NEVER();
  epiCast(name);
  text = npcTone(name, npcText(text));
  const shown = npcDisp(name);
  logPush({ name: shown, text: text + (opt.trans ? `\n「${opt.trans}」` : '') });
  return new Promise((resolve) => {
    showDialog();
    setSpeaker(name);
    setHead(name, opt.kaii, shown);
    D.choices.innerHTML = '';
    D.text.innerHTML = '';
    const span = document.createElement('span');
    D.text.appendChild(span);
    D.next.style.visibility = 'hidden';
    D.box.scrollTop = 0;
    let i = 0, done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearInterval(iv);
      span.textContent = text;
      if (opt.trans) {
        const t = document.createElement('div');
        t.className = 'trans';
        t.textContent = '「' + opt.trans + '」';
        D.text.appendChild(t);
      }
      D.next.style.visibility = 'visible';
    };
    const iv = setInterval(() => { i += 1; span.textContent = text.slice(0, i); if (i >= text.length) finish(); }, opt.kaii ? 38 : 22);
    dlg = {
      isSay: true,
      input(p, a) {
        if (a !== 'act') return;
        if (!done) { finish(); return; }
        dlg = null;
        resolve();
      },
    };
  });
}
const narr = (t) => say('', t);

function prepChoices() {
  showDialog();
  D.next.style.visibility = 'hidden';
  G.speaker = null;
}
// 선택지 머리말이 위에 오도록 스크롤 (앞 대사는 위로 밀려도 된다)
const scrollDown = () => { D.box.scrollTop = Math.max(0, D.choices.offsetTop - 6); };

// 선택지 한 줄: 끝의 "(10전)" "(침식 +10)" 같은 대가는 따로 표시
function optBody(o) {
  o = npcText(o);
  const m = /^(.*?)\s*\(([^()]*[0-9+][^()]*)\)\s*$/.exec(o);
  if (!m) return `<span class="txt">${esc(o)}</span>`;
  const kind = /침식/.test(m[2]) ? 'risk' : /전/.test(m[2]) ? 'cost' : 'info';
  return `<span class="txt">${esc(m[1])}</span><span class="tag ${kind}">${esc(m[2])}</span>`;
}
function optRow(o, k, cls, l, r) {
  return `<div data-k="${k}" class="opt ${cls}" role="button"><span class="mk l">${l || ''}</span>${optBody(o)}${r !== undefined ? `<span class="mk r">${r}</span>` : ''}</div>`;
}

// 한 사람이 고르는 선택지
function choose(options, p, prompt) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    prepChoices();
    showPortrait(p);
    let idx = 0;
    const render = () => {
      D.choices.innerHTML =
        `<div class="ch-head"><span class="who p${p}">${esc(N(p))}의 선택</span>${prompt ? `<span class="q">${esc(prompt)}</span>` : ''}</div>` +
        options.map((o, k) => optRow(o, k, (k === idx ? 'sel ' : '') + 'by' + p, k === idx ? '▶' : '')).join('');
      scrollDown();
    };
    render();
    dlg = {
      p,
      tap(k) { idx = k; this.input(p, 'act'); },
      input(pi, a) {
        if (pi !== p) return;
        if (a === 'up') { idx = (idx + options.length - 1) % options.length; render(); }
        else if (a === 'down') { idx = (idx + 1) % options.length; render(); }
        else if (a === 'act') { dlg = null; D.choices.innerHTML = ''; logPush({ c: `▶ ${N(p)}: ${options[idx]}` }); resolve(idx); }
      },
    };
  });
}

// 두 사람이 각자 고르는 선택지 → [P1, P2]
function joint(options, prompt) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    prepChoices();
    showPortrait(null);
    const idx = [0, 0], lock = [false, false];
    touchManual = null;
    const render = () => {
      const cur = lock[0] ? 1 : 0;
      // 지금 고르는 사람의 얼굴(사진 또는 도트)을 띄워 누구 차례인지 바로 보이게
      if (!(lock[0] && lock[1])) showPortrait(cur);
      const st = (p) => (lock[p] ? '결정' : p === cur ? '고르는 중' : '다음 차례');
      D.choices.innerHTML =
        `<div class="ch-head"><span class="who both">함께 선택</span>${prompt ? `<span class="q">${esc(prompt)}</span>` : ''}<span class="jst"><span class="k1 ${lock[0] ? 'ok' : ''}">${esc(N(0))} ${st(0)}</span><span class="k2 ${lock[1] ? 'ok' : ''}">${esc(N(1))} ${st(1)}</span></span></div>` +
        options.map((o, k) => {
          const a = idx[0] === k, b = idx[1] === k && (lock[1] || cur === 1);
          return optRow(o, k, (a && b ? 'both' : a ? 'sel by0' : b ? 'sel by1' : ''), a ? (lock[0] ? '✔' : '▶') : '', b ? (lock[1] ? '✔' : '◀') : '');
        }).join('');
      scrollDown();
    };
    render();
    dlg = {
      joint: true, lock,
      tap(k, p) { if (lock[p]) return; idx[p] = k; this.input(p, 'act'); },
      input(p, a) {
        if (lock[p]) return;
        if (a === 'up') idx[p] = (idx[p] + options.length - 1) % options.length;
        else if (a === 'down') idx[p] = (idx[p] + 1) % options.length;
        else if (a === 'act') lock[p] = true;
        render();
        if (lock[0] && lock[1]) {
          dlg = { input() {}, wait: true };
          epiBeat({ k: 'pick', prompt: prompt || '', a: options[idx[0]], b: options[idx[1]] });
          logPush({ c: `◆ ${prompt ? prompt + '\n' : ''}${N(0)}: ${options[idx[0]]} / ${N(1)}: ${options[idx[1]]}` });
          setTimeout(() => { dlg = null; D.choices.innerHTML = ''; resolve([idx[0], idx[1]]); }, 450);
        }
      },
    };
  });
}

// 커맨드 메뉴 — 두 사람 누구나 조작 (상의해서 고르는 화면)
function menu(options, head, text) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    showDialog();
    G.speaker = null; showPortrait(null);
    setHead('', false);
    D.next.style.visibility = 'hidden';
    D.text.textContent = text || '';
    let idx = 0;
    const render = () => {
      D.choices.innerHTML = `<div class="ch-head"><span class="who">${esc(head || '무엇을 할까?')}</span></div>` +
        options.map((o, k) => optRow(o, k, (k === idx ? 'sel ' : '') + 'menu' + (o.startsWith('◀') ? ' dim' : ''), k === idx ? '▶' : '')).join('');
      const sel = D.choices.querySelector('.opt.sel');
      if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    };
    render();
    dlg = {
      menu: true,
      tap(k) { idx = k; this.input(0, 'act'); },
      input(p, a) {
        if (a === 'up') { idx = (idx + options.length - 1) % options.length; render(); }
        else if (a === 'down') { idx = (idx + 1) % options.length; render(); }
        else if (a === 'act') { dlg = null; D.choices.innerHTML = ''; resolve(idx); }
      },
    };
  });
}

// 글자 입력 (팀 이름 등) — Enter 또는 「정하기」로 결정
function askText(head, def, max = 10) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    showDialog();
    G.speaker = null; showPortrait(null);
    setHead('', false);
    D.next.style.visibility = 'hidden';
    D.text.textContent = '';
    D.choices.innerHTML = `<div class="ch-head"><span class="who">${esc(head)}</span></div><div class="ask-row"><input id="ask-in" type="text" maxlength="${max}" autocomplete="off" placeholder="${esc(def)}"><button id="ask-ok" type="button">정하기</button></div>`;
    const inp = $('ask-in');
    const done = () => {
      const v = (inp.value || '').replace(/[<>]/g, '').trim().slice(0, max) || def;
      dlg = null; D.choices.innerHTML = ''; resolve(v);
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); done(); } });
    $('ask-ok').addEventListener('click', done);
    setTimeout(() => inp.focus(), 50);
    dlg = { ask: true, input() {}, submit: done, el: inp };
  });
}

// 번호 자물쇠 — ◀▶ 자리 이동, ▲▼ 숫자 변경, 확인
function dial(n, head) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    showDialog();
    G.speaker = null; showPortrait(null);
    setHead('', false);
    D.next.style.visibility = 'hidden';
    D.text.textContent = '';
    const v = new Array(n).fill(0);
    let pos = 0;
    const render = () => {
      D.choices.innerHTML = `<div class="ch-head">${esc(head)}</div>` +
        `<div class="dial">${v.map((d, k) => `<span class="${k === pos ? 'on' : ''}">${d}</span>`).join('')}</div>` +
        '<div class="ch-head">◀▶ 자리 · ▲▼ 숫자 · 확인 키로 결정</div>';
    };
    render();
    dlg = {
      dial: true,
      input(p, a) {
        if (a === 'left') pos = (pos + n - 1) % n;
        else if (a === 'right') pos = (pos + 1) % n;
        else if (a === 'up') v[pos] = (v[pos] + 1) % 10;
        else if (a === 'down') v[pos] = (v[pos] + 9) % 10;
        else if (a === 'act') { dlg = null; D.choices.innerHTML = ''; resolve(v.join('')); return; }
        render();
      },
    };
  });
}

// -------------------------------------------------------------
//  조사 파트 (커맨드 선택식)
//  def = { spots:[{name, show?, look:async(), use?:async(itemId)->bool}],
//          exits:[{name, show?, go:async()->bool(true면 조사 종료)}], done?:()=>bool }
// -------------------------------------------------------------
const ITEM_INFO = {};   // 각 이야기가 자기 소지품 설명을 더한다
function invList() {
  return Object.keys(ITEM_INFO).filter((k) => S.items[k]);
}
async function investigate(def) {
  G.scene = 'novel';
  while (true) {
    if (G.pendingEnding) return NEVER();
    if (def.done && def.done()) return;
    const c = await menu(['조사한다', '소지품', '이동한다'], `【${G.place}】 무엇을 할까?`);
    if (c === 0) {
      const spots = def.spots.filter((s) => !s.show || s.show());
      const k = await menu(spots.map((s) => s.name).concat('◀ 돌아가기'), '어디를 조사할까?');
      if (k < spots.length) await spots[k].look();
    } else if (c === 1) {
      const inv = invList();
      if (!inv.length) { await narr('가진 물건이 없다.'); continue; }
      const names = inv.map((k) => ITEM_INFO[k][0]);
      const k = await menu(names.concat('◀ 돌아가기'), '소지품');
      if (k >= inv.length) continue;
      const id = inv[k];
      const a = await menu(['살펴본다', '사용한다', '◀ 돌아가기'], names[k]);
      if (a === 0) await narr(ITEM_INFO[id][1]);
      else if (a === 1) {
        const spots = def.spots.filter((s) => !s.show || s.show());
        const t = await menu(spots.map((s) => s.name).concat('◀ 돌아가기'), `${names[k]} — 어디에 사용할까?`);
        if (t < spots.length) {
          const ok = spots[t].use ? await spots[t].use(id) : false;
          if (!ok) await narr('아무 일도 일어나지 않았다.');
        }
      }
    } else {
      const exits = (def.exits || []).filter((e) => !e.show || e.show());
      const k = await menu(exits.map((e) => e.name).concat('◀ 돌아가기'), '어디로 갈까?');
      if (k < exits.length && await exits[k].go()) return;
    }
  }
}

async function runScript(fn, ...args) {
  if (G.busy || typeof fn !== 'function') return;
  G.busy = true;
  try { await fn(...args); }
  catch (e) { console.error(e); }
  finally { if (!G.pendingEnding) hideDialog(); G.busy = false; updateHUD(); }
}

let toastTimer = null;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

// -------------------------------------------------------------
//  탐색: 상호작용 / 이동
// -------------------------------------------------------------
const TILE_ACTS = {};   // 타일 글자 → Story 스크립트 이름 (이야기가 더한다)

// 걸어 다니며 조사하는 곳 (explore cfg.spots: { name, at: [[x,y]...], look, use })
function spotAt(x, y) {
  return ((G.ex && G.ex.spots) || []).find((s) => (!s.map || s.map === G.mapId) && (!s.show || s.show()) && s.at.some(([sx, sy]) => sx === x && sy === y));
}
async function checkSpot(sp) {
  const inv = sp.use ? invList() : [];
  if (!inv.length) return sp.look();
  const c = await menu(['살펴본다', '소지품을 쓴다', '◀ 그만둔다'], sp.name);
  if (c === 0) return sp.look();
  if (c !== 1) return;
  const k = await menu(inv.map((id) => ITEM_INFO[id][0]).concat('◀ 그만둔다'), `${sp.name} — 무엇을 쓸까?`);
  if (k >= inv.length) return;
  const ok = await sp.use(inv[k]);
  if (!ok) await narr('아무 일도 일어나지 않았다.');
}
function interact(p) {
  const pl = players[p];
  if (pl.moving) return;
  const [dx, dy] = DIRV[pl.dir];
  const fx = pl.x + dx, fy = pl.y + dy;
  const sp = spotAt(fx, fy) || spotAt(pl.x, pl.y);
  if (sp) {
    return runScript(checkSpot, sp).then(() => {
      if (G.ex && G.ex.done && G.ex.done() && !G.pendingEnding) finishExplore('done');
    });
  }
  let npc = npcAt(fx, fy);
  if (!npc && 'SC'.includes(tileAt(fx, fy))) npc = npcAt(fx + dx, fy + dy);
  const doneCheck = () => { if (G.ex && G.ex.done && G.ex.done() && !G.pendingEnding) finishExplore('done'); };
  if (npc) return runScript(Story[npc.script], p, npc).then(doneCheck);
  const it = itemAt(fx, fy) || itemAt(pl.x, pl.y);
  if (it) return runScript(Story[it.pick], p).then(doneCheck);
  const fch = tileAt(fx, fy), hch = tileAt(pl.x, pl.y);
  const act = TILE_ACTS[fch];
  if (act && Story[act]) return runScript(Story[act], p);
}

function heldDir(p) { const st = dirStack[p]; return st.length ? st[st.length - 1] : null; }
function stepToward(pl) {
  const tx = pl.tx * TS, ty = pl.ty * TS;
  pl.fx += Math.sign(tx - pl.fx) * Math.min(SPEED, Math.abs(tx - pl.fx));
  pl.fy += Math.sign(ty - pl.fy) * Math.min(SPEED, Math.abs(ty - pl.fy));
  pl.anim++;
  if (pl.fx === tx && pl.fy === ty) { pl.moving = false; pl.x = pl.tx; pl.y = pl.ty; return true; }
  return false;
}
function updateLeader() {
  const pl = leader(), fo = follower();
  if (fo && fo.moving) stepToward(fo);
  if (pl.moving) { if (stepToward(pl)) onStep(pl); return; }
  const dir = heldDir(pl.i);
  if (!dir) return;
  pl.dir = dir;
  const [dx, dy] = DIRV[dir];
  const nx = pl.x + dx, ny = pl.y + dy;
  if (!passable(nx, ny)) return;
  const ex = exitAt(nx, ny);
  if (ex) {
    const rule = G.ex.exitRule ? G.ex.exitRule(ex.to) : 'go';
    if (rule !== 'go' && rule !== 'end') { toast(rule || '지금은 갈 수 없다.'); dirStack[pl.i].length = 0; return; }
  }
  if (fo && !fo.moving && (fo.x !== pl.x || fo.y !== pl.y)) {
    fo.tx = pl.x; fo.ty = pl.y; fo.moving = true;
    fo.dir = fo.tx > fo.x ? 'right' : fo.tx < fo.x ? 'left' : fo.ty > fo.y ? 'down' : 'up';
  }
  pl.moving = true; pl.tx = nx; pl.ty = ny;
}
function onStep(pl) {
  if (G.trans || !G.ex) return;
  const m = curMap();
  const c = (m.coins || []).find((c) => c.x === pl.x && c.y === pl.y);
  if (c) {
    const key = G.mapId + ':' + c.x + ',' + c.y;
    if (!S.coinsTaken[key]) { S.coinsTaken[key] = true; S.coins += c.v; toast(`동전 +${c.v}`); }
  }
  const ex = exitAt(pl.x, pl.y);
  if (ex) {
    const rule = G.ex.exitRule ? G.ex.exitRule(ex.to) : 'go';
    G.trans = { t: 0, to: ex.to, arr: ex.arr, end: rule === 'end' };
    return;
  }
  if (G.ex.onStep) G.ex.onStep(pl);
  updateHUD();
}

function spawnMobs() {
  mobs = [];
  if (!S || !S.night || !G.ex) return;
  const n = curMap().mobs || 0;
  for (let i = 0; i < n; i++) { const m = newMob(); if (m) mobs.push(m); }
}
function mobCanEnter(x, y) { const ch = tileAt(x, y); return WALK.has(ch) && !'DEO'.includes(ch) && !npcAt(x, y); }
function newMob() {
  const pl = leader();
  for (let t = 0; t < 300; t++) {
    const x = 1 + Math.floor(Math.random() * (MW - 2)), y = 1 + Math.floor(Math.random() * (MH - 2));
    if (!mobCanEnter(x, y)) continue;
    if (Math.abs(pl.x - x) + Math.abs(pl.y - y) < 7) continue;
    return { x, y, fx: x * TS, fy: y * TS, tx: x, ty: y, moving: false, cd: 40 + Math.random() * 40 };
  }
  return null;
}
function updateMobs() {
  const target = leader();
  for (const m of mobs) {
    if (m.moving) {
      m.fx += Math.sign(m.tx * TS - m.fx); m.fy += Math.sign(m.ty * TS - m.fy);
      if (m.fx === m.tx * TS && m.fy === m.ty * TS) { m.moving = false; m.x = m.tx; m.y = m.ty; }
      continue;
    }
    if (--m.cd > 0) continue;
    m.cd = 12 + Math.random() * 22;
    let opts = [];
    if (Math.random() < 0.65) {
      if (target.x !== m.x) opts.push([Math.sign(target.x - m.x), 0]);
      if (target.y !== m.y) opts.push([0, Math.sign(target.y - m.y)]);
    }
    if (!opts.length) opts = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const [dx, dy] = opts[Math.floor(Math.random() * opts.length)];
    if (mobCanEnter(m.x + dx, m.y + dy)) { m.moving = true; m.tx = m.x + dx; m.ty = m.y + dy; }
  }
  const party = [leader(), follower()].filter(Boolean);
  for (const m of mobs) for (const pl of party) {
    if (pl.hurtCd > 0) continue;
    if (Math.abs(m.fx - pl.fx) < 10 && Math.abs(m.fy - pl.fy) < 10) {
      party.forEach((q) => { q.hurtCd = 100; });
      addCorr(pl.i, 12);
      toast(`${J(N(pl.i), '이', '가')} ${curMap().mobName || '그림자'}에 닿았다! 침식 +12`);
      const nm = newMob(); if (nm) Object.assign(m, nm);
    }
  }
}

// -------------------------------------------------------------
//  메인 루프
// -------------------------------------------------------------
function update() {
  if (G.pendingEnding && !dlg && !G.chapterWait) { showEnding(); return; }
  if (G.trans) {
    G.trans.t++;
    if (G.trans.t === 14) {
      if (G.trans.end) finishExplore(G.trans.to);
      else enterMap(G.trans.to, G.trans.arr);
    }
    if (G.trans.t >= 28) G.trans = null;
    return;
  }
  players.forEach((pl) => { if (pl.hurtCd > 0) pl.hurtCd--; });
  if (G.scene !== 'explore' || G.busy) return;
  if (G.ex.timer != null) {
    G.ex.timer--;
    if (G.frame % 10 === 0) updateIdle();
    if (G.ex.timer <= 0) { const f = G.ex.onTimeout; G.ex.timer = null; if (f) f(); return; }
  }
  updateLeader();
  updateMobs();
}
function loop() {
  G.frame++;
  if ((G.scene === 'novel' || G.scene === 'explore') && !G.overlay) update();
  if (G.rhythm && !G.overlay) G.rhythm.update();
  $('btn-look').classList.toggle('hidden', !S || !!G.overlay || !!G.rhythm || !(G.scene === 'novel' || G.scene === 'explore'));
  $('btn-log').classList.toggle('hidden', !S || !!G.overlay || !!G.rhythm || !(G.scene === 'novel' || G.scene === 'explore'));
  $('btn-bgm').classList.toggle('hidden', !S || !!G.overlay || !!(G.rhythm && G.rhythm.pause) || !(G.scene === 'novel' || G.scene === 'explore'));   // 리듬 게임 중에는 일시정지 메뉴 안에 있다
  $('btn-bgm').classList.toggle('rh', !!G.rhythm);   // 달리기 중에는 왼쪽 아래로
  $('btn-pause').classList.toggle('hidden', !G.rhythm || !G.rhythm.pause || !!G.overlay);
  $('btn-home').classList.toggle('hidden', !S || !!G.overlay || !!G.rhythm || !(G.scene === 'novel' || G.scene === 'explore'));   // 리듬·달리기 중에는 음악과 박자가 어긋나지 않게 숨긴다
  render();
  updateKeys();
  syncScreens();
  requestAnimationFrame(loop);
}

// -------------------------------------------------------------
//  카메라
// -------------------------------------------------------------
function camTarget() {
  let x, y;
  if (G.scene === 'explore' && G.ex && players.length) { const pl = leader(); x = pl.fx + 8; y = pl.fy + 8; }
  else if (G.focus) { x = G.focus[0] * TS + 8; y = G.focus[1] * TS + 8; }
  else if (G.sceneChars && S) {
    x = (G.sceneChars[0].x + G.sceneChars[1].x) / 2 * TS + 8;
    y = (G.sceneChars[0].y + G.sceneChars[1].y) / 2 * TS + 8 - 16;
  } else { x = MW * TS / 2; y = MH * TS / 2; }
  return [clamp(Math.round(x - VW / 2), 0, MW * TS - VW), clamp(Math.round(y - VH / 2), 0, MH * TS - VH)];
}
function snapCam() { const [x, y] = camTarget(); G.cam.x = x; G.cam.y = y; }
function moveCam() {
  const [x, y] = camTarget();
  G.cam.x += (x - G.cam.x) * 0.2; G.cam.y += (y - G.cam.y) * 0.2;
  if (Math.abs(x - G.cam.x) < 0.5) G.cam.x = x;
  if (Math.abs(y - G.cam.y) < 0.5) G.cam.y = y;
}

// -------------------------------------------------------------
//  렌더링
// -------------------------------------------------------------
function darkness() {
  const m = curMap();
  let a = S.night ? 0.72 : S.dusk ? 0.32 : 0.05;
  if (S.mode === 'idol') a = 0;
  if (m.indoor) a *= 0.55;
  if (m.dark) a = Math.max(a, 0.6);
  if (m.dim != null && a > m.dim) a = m.dim;
  return a;
}

function render() {
  const g = wctx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = false;
  const m = curMap();
  const f = Math.floor(G.frame / 24) % 2;
  const exploring = !!(G.ex && players.length);

  for (let y = 0; y < MH; y++) {
    const row = m.rows[y];
    for (let x = 0; x < MW; x++) {
      const ch = row[x] || ' ';
      g.drawImage(getTile(ch, (x * 7 + y * 13) % 3, ANIM_TILES.has(ch) ? f : 0, ch === 'K' ? backOpen() : false), x * TS, y * TS);
    }
  }
  const bob = Math.round(Math.sin(G.frame / 12) * 1.5);
  if (exploring) {
    for (const c of m.coins || []) if (!S.coinsTaken[G.mapId + ':' + c.x + ',' + c.y]) g.drawImage(getItemIcon('coin'), c.x * TS, c.y * TS + bob);
    for (const it of m.items || []) {
      if (!it.cond()) continue;
      g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(G.frame / 20));
      g.fillStyle = '#ffe08a'; g.fillRect(it.x * TS + 6, it.y * TS + 14, 4, 1);
      g.globalAlpha = 1;
      g.drawImage(getItemIcon(it.icon), it.x * TS, it.y * TS - 2 + bob);
    }
  }

  const ents = [];
  const bubbles = [];
  if (S) {
    for (const n of visibleNpcs()) {
      const oy = n.float ? Math.round(Math.sin(G.frame / 18 + n.x) * 1.5) : 0;
      ents.push({ y: n.y * TS, draw: () => { if (n.draw) n.draw(g, n.x * TS, n.y * TS, G.frame); else if (n.spr === 'human') g.drawImage(getHumanSprite(n.pal, 'down', n.style), n.x * TS - HUM_OX, n.y * TS - HUM_OY); else g.drawImage(getSprite(n.spr, n.pal, false), n.x * TS, n.y * TS - 2 + oy); } });
      if (G.speaker && G.speaker.npc === n.id) bubbles.push([n.x * TS + 8, n.y * TS - (n.spr === 'human' ? 9 : 4)]);
    }
    if (exploring) {
      const party = [leader(), follower()].filter(Boolean);
      for (const pl of party) {
        ents.push({ y: pl.fy + (pl === leader() ? 0.5 : 0), draw: () => drawChibi(g, pl.i, pl.fx, pl.fy, pl.dir, pl.moving ? pl.anim : 0, pl.hurtCd, pl === leader()) });
        if (G.speaker && G.speaker.player === pl.i) bubbles.push([pl.fx + 8, pl.fy - 8]);
      }
    } else if (G.sceneChars) {
      G.sceneChars.forEach((c, i) => {
        ents.push({ y: c.y * TS, draw: () => (G.dance ? drawDancer(g, i, c.x * TS, c.y * TS) : drawChibi(g, i, c.x * TS, c.y * TS, c.dir, 0, 0, false)) });
        if (G.speaker && G.speaker.player === i) bubbles.push([c.x * TS + 8, c.y * TS - 8]);
      });
    }
    for (const mb of mobs) ents.push({ y: mb.fy, draw: () => {
      if (m.mobDraw) { m.mobDraw(g, mb.fx, mb.fy, G.frame); return; }
      g.globalAlpha = 0.75 + 0.25 * Math.sin(G.frame / 6);
      g.drawImage(getSprite('shadow', 'shadow', false), mb.fx, mb.fy - 2 + Math.round(Math.sin(G.frame / 8) * 2));
      g.globalAlpha = 1;
    } });
  }
  ents.sort((a, b) => a.y - b.y).forEach((e) => e.draw());
  if (S) drawDarkness(g, m, exploring);
  if (S && typeof drawRainWorld === 'function') drawRainWorld(g, m);
  bubbles.forEach(([x, y]) => drawBubble(g, x, y));
  if (exploring && G.ex.spots && !G.busy) drawSpotMarks(g);

  // 카메라 영역만 화면으로
  moveCam();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(wcv, Math.round(G.cam.x), Math.round(G.cam.y), VW, VH, 0, 0, VW * SCALE, VH * SCALE);
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  if (S && G.illust && ILLUST[G.illust]) { ctx.save(); ILLUST[G.illust](ctx, G.frame / 60); ctx.restore(); if (typeof drawRainScreen === 'function') drawRainScreen(ctx); }
  if (S) drawCorruptionFx();
  if (S && G.overlayDraw) G.overlayDraw(ctx);
  if (G.rhythm) G.rhythm.draw(ctx);
  if (!S) { ctx.fillStyle = 'rgba(6,2,16,0.55)'; ctx.fillRect(0, 0, VW, VH); }
  if (G.trans) {
    const t = G.trans.t;
    ctx.fillStyle = `rgba(0,0,0,${t < 14 ? t / 14 : (28 - t) / 14})`;
    ctx.fillRect(0, 0, VW, VH);
  }
}

// 조사할 수 있는 곳: 은은한 반짝임, 바라보고 있으면 「?」
function drawSpotMarks(g) {
  const pl = leader();
  const [dx, dy] = DIRV[pl.dir];
  const face = pl.moving ? null : spotAt(pl.x + dx, pl.y + dy) || spotAt(pl.x, pl.y);
  for (const sp of G.ex.spots) {
    if (sp.show && !sp.show()) continue;
    const [x, y] = sp.at[0];
    if (sp === face) continue;
    const a = 0.25 + 0.35 * Math.abs(Math.sin(G.frame / 26 + x));
    g.fillStyle = `rgba(255,236,170,${a})`;
    g.fillRect(x * TS + 7, y * TS + 3, 2, 2);
  }
  if (face) {
    const [x, y] = [pl.x + dx, pl.y + dy];
    const bx = x * TS + 4, by = y * TS - 6 + (Math.floor(G.frame / 20) % 2);
    g.fillStyle = '#140a12'; g.fillRect(bx - 1, by - 1, 10, 10);
    g.fillStyle = '#ffe08a'; g.fillRect(bx, by, 8, 8);
    g.fillStyle = '#140a12';
    g.fillRect(bx + 2, by + 1, 4, 1); g.fillRect(bx + 5, by + 2, 1, 2); g.fillRect(bx + 3, by + 4, 2, 1); g.fillRect(bx + 3, by + 6, 2, 1);
  }
}

// 2등신 캐릭터
function drawChibi(g, i, x, y, dir, anim, hurt, mark) {
  const pal = 'c' + i + (S && S.corr[i] >= 50 ? 'x' : '');
  const img = getHumanSprite(pal, dir, CUST[i].style);
  let ox = 0, oy = 0;
  if (anim && Math.floor(anim / 4) % 2) oy = -1;
  if (S && S.corr[i] >= 75 && Math.random() < 0.08) ox = Math.random() < 0.5 ? -1 : 1;
  if (hurt > 0 && Math.floor(hurt / 4) % 2) g.globalAlpha = 0.4;
  g.drawImage(img, Math.round(x) - HUM_OX + ox, Math.round(y) - HUM_OY + oy);
  g.globalAlpha = 1;
  if (mark) {
    g.fillStyle = PCOL[i];
    const mx = Math.round(x) + 7, my = Math.round(y) - 11 + (Math.floor(G.frame / 20) % 2);
    g.fillRect(mx - 1, my, 3, 1); g.fillRect(mx, my + 1, 1, 1);
  }
}
// 리듬 무대에서 춤추는 두 사람. 박은 곡의 실제 박(G.dance.beat)에 맞추고, 라운드 테마마다 춤이 다르다
//  dream(몽환): 둥실 떠오르며 천천히 흔들리고, 두 마디마다 한 바퀴
//  summer(청량): 박마다 통통 점프, 좌우로 스텝을 밟고, 마디 끝에 높이 뛴다
//  award(카리스마): 3박은 멈춘 포즈, 4박째에 각을 잡아 꺾는다. 마디마다 옆으로 미끄러진다
const DANCE_DIRS = ['down', 'left', 'down', 'right'];
// 도입부 그림을 켠다 (다음 scene() 에서 꺼진다)
function illust(key) { G.illust = key; }
function drawDancer(g, i, x, y) {
  const b = Math.max(0, G.dance.beat ? G.dance.beat() : G.dance.now() * G.dance.bpm / 60);
  const ph = b % 1, beat = Math.floor(b), barBeat = beat % 4, st = G.dance.style || 'dream';
  const mirror = (d) => (i === 1 ? (d === 'left' ? 'right' : d === 'right' ? 'left' : d) : d);
  let dir = 'down', lift = 0, dx = 0, tilt = 0, sx = 1, sy = 1;
  if (st === 'summer') {
    lift = Math.round(Math.sin(Math.PI * ph) * (barBeat === 3 ? 8 : 4));
    dx = Math.round(Math.sin(Math.PI * b / 2) * 3) * (i ? -1 : 1);
    dir = mirror(['left', 'down', 'right', 'down'][Math.floor(b / 2) % 4]);
    if (ph < 0.1) { sx = 1.15; sy = 0.86; }
    tilt = (beat % 2 ? 1 : -1) * (i ? -1 : 1) * 0.08;
  } else if (st === 'award') {
    const hit = barBeat === 3;
    const pose = Math.floor(b / 4) % 4;
    dir = mirror(['down', 'left', 'down', 'right'][pose]);
    if (hit) { const k = Math.min(1, ph * 4); tilt = (i ? -1 : 1) * (pose % 2 ? 0.28 : -0.28) * k; dir = mirror(ph < 0.5 ? 'right' : 'down'); }
    else tilt = (i ? -1 : 1) * (pose % 2 ? 0.06 : -0.06);
    dx = Math.round(((Math.floor(b / 4) % 2) * 2 - 1) * 3) * (i ? -1 : 1);
    if (ph < 0.08) { sx = 1.1; sy = 0.92; }
    lift = hit && ph < 0.3 ? 1 : 0;
  } else {
    lift = Math.round(2 + Math.sin(Math.PI * b / 4) * 3 + Math.sin(Math.PI * ph) * 1.5);
    tilt = Math.sin(Math.PI * b / 2) * 0.12 * (i ? -1 : 1);
    dir = mirror(DANCE_DIRS[Math.floor(b / 2) % 4]);
    if (beat % 8 === 0 && ph < 0.6) dir = ['down', 'right', 'up', 'left'][Math.floor(ph * 6.7) % 4];
  }
  const img = getHumanSprite('c' + i, dir, CUST[i].style);
  const fx = Math.round(x) + 8 + dx, fy = Math.round(y) + img.height - HUM_OY;
  g.fillStyle = st === 'award' ? 'rgba(0,0,0,0.35)' : st === 'summer' ? 'rgba(20,80,130,0.2)' : 'rgba(80,40,120,0.18)';
  g.fillRect(fx - 6 + Math.min(3, lift >> 1), fy - 1, 12 - Math.min(6, lift), 2);
  g.save();
  g.translate(fx, fy - lift);
  g.rotate(tilt);
  g.scale(sx, sy);
  g.drawImage(img, -8 - HUM_OX, -img.height);
  g.restore();
  // 몽환은 발밑에 반짝이, 청량은 물방울, 카리스마는 4박째 흰 잔상
  const t = G.frame;
  if (st === 'dream') { g.fillStyle = (t >> 3) % 2 ? '#fff6c8' : '#ffd0ea'; g.fillRect(fx - 7 + ((t >> 2) + i * 5) % 14, fy - 3 - lift - ((t >> 1) % 10), 1, 1); }
  else if (st === 'summer' && ph < 0.25) { g.fillStyle = '#bfefff'; g.fillRect(fx - 8, fy - 2, 1, 1); g.fillRect(fx + 7, fy - 3, 1, 1); }
  else if (st === 'award' && barBeat === 3 && ph < 0.4) { g.globalAlpha = 0.35 * (1 - ph / 0.4); g.drawImage(img, fx - 8 - HUM_OX - (i ? -4 : 4), fy - img.height); g.globalAlpha = 1; }
}
// 말풍선 (…)
function drawBubble(g, cx, by) {
  const x = Math.round(cx - 7), y = Math.round(by - 9) + (Math.floor(G.frame / 30) % 2 ? 0 : -1);
  g.fillStyle = '#140a12'; g.fillRect(x - 1, y - 1, 16, 9);
  g.fillStyle = '#f4f0f8'; g.fillRect(x, y, 14, 7);
  g.fillRect(x + 5, y + 7, 3, 1); g.fillRect(x + 6, y + 8, 1, 1);
  g.fillStyle = '#140a12';
  const n = 1 + (Math.floor(G.frame / 12) % 3);
  for (let k = 0; k < n; k++) g.fillRect(x + 3 + k * 3, y + 3, 2, 2);
}

const LIGHT_TILES = { L: ['rgba(255,60,40,', 30], '=': ['rgba(255,60,160,', 26], G: ['rgba(255,250,200,', 34], A: ['rgba(255,30,30,', 16], R: ['rgba(255,200,100,', 18], H: ['rgba(255,80,40,', 14] };
function drawDarkness(g, m, exploring) {
  const a = darkness();
  if (a <= 0.01) return;
  const W = MW * TS, H = MH * TS;
  dctx.globalCompositeOperation = 'source-over';
  dctx.clearRect(0, 0, W, H);
  dctx.fillStyle = `rgba(6,2,16,${a})`;
  dctx.fillRect(0, 0, W, H);
  dctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => {
    const gr = dctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = gr; dctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const flick = 1 + Math.sin(G.frame / 7) * 0.05;
  const lights = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const L = LIGHT_TILES[m.rows[y][x]];
    if (L) { lights.push([x * TS + 8, y * TS + 8, L]); hole(x * TS + 8, y * TS + 8, L[1] * flick); }
  }
  if (exploring) { const pl = leader(); hole(pl.fx + 8, pl.fy + 6, 50 * flick); }
  else if (G.sceneChars) G.sceneChars.forEach((c) => hole(c.x * TS + 8, c.y * TS + 6, 40 * flick));
  g.drawImage(darkCv, 0, 0);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, L] of lights) {
    const r = L[1] * 0.8;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, L[0] + (0.22 * a + 0.04) + ')'); gr.addColorStop(1, L[0] + '0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = 'source-over';
}
function drawCorruptionFx() {
  if (G.scene !== 'explore' && G.scene !== 'novel') return;
  const mx = Math.max(S.corr[0], S.corr[1]);
  if (mx < 50) return;
  const k = (mx - 50) / 50;
  const gr = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.35, VW / 2, VH / 2, VH * 0.85);
  gr.addColorStop(0, 'rgba(120,0,30,0)');
  gr.addColorStop(1, `rgba(120,0,30,${0.25 + 0.35 * k})`);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  if (Math.random() < 0.05 + k * 0.15) {
    ctx.fillStyle = `rgba(255,30,80,${0.08 + 0.12 * k})`;
    ctx.fillRect(0, Math.floor(Math.random() * VH), VW, 1 + Math.floor(Math.random() * 3));
  }
}

// -------------------------------------------------------------
//  상태 표시줄 / 대기 패널
// -------------------------------------------------------------
function updateHUD() {
  const inGame = !!(S && (G.scene === 'novel' || G.scene === 'explore'));
  const idol = !!(S && S.mode === 'idol');
  const school = !!(S && S.mode === 'school');
  $('hud').classList.toggle('hidden', !inGame || idol);
  $('hud-idol').classList.toggle('hidden', !inGame || !idol);
  const brand = idol ? 'YUME STAGE' : school ? '學校怪談' : '꿈길 이야기';
  $('st-ch').textContent = inGame ? G.chapterTitle || brand : brand;
  $('place').textContent = inGame ? (G.scene === 'explore' ? MAPS[G.mapId].name : G.place) : '';
  $('place').classList.toggle('hidden', !inGame);
  if (!inGame) return;
  if (idol) { $('hud-idol').innerHTML = idolHUD(); updateIdle(); return; }
  $('hud-trust').textContent = S.trust;
  $('hud-coin').textContent = S.coins;
  $('hud-coin-w').classList.toggle('hidden', school);
  $('hud-tab-l').textContent = '단서';
  $('hud-tab').textContent = schoolClues() + '/3';
  $('hud-trust-w').dataset.tip = `신뢰 ${S.trust}`;
  for (let i = 0; i < 2; i++) {
    $('cn' + i).textContent = N(i);
    $('cb' + i).style.width = S.corr[i] + '%';
    const c = S.corr[i];
    $('cw' + i).dataset.tip = `${N(i)} 침식 ${c} / 100\n${c >= 100 ? '삼켜짐' : c >= 75 ? '위험: 곧 삼켜진다' : c >= 50 ? '경고: 모습이 흐려진다' : c >= 25 ? '주의' : '안전'}`;
    $('cw' + i).setAttribute('aria-label', `${N(i)} 침식 ${c} / 100`);
  }
  updateIdle();
}
function updateIdle() {
  const el = $('idle');
  if (!S || G.scene !== 'explore' || !G.ex) { el.innerHTML = ''; return; }
  const a = G.ex.active;
  let h = '';
  if (G.ex.timer != null) h += `<span class="timer">⏱ 남은 시간 ${Math.ceil(G.ex.timer / 60)}초</span>\n`;
  h += `<span class="goal">목표: ${esc(G.ex.goal || '')}</span>\n\n`;
  h += `<span class="${a === 0 ? 'k1' : 'k2'}">▶ ${esc(N(a))} 이동 중</span>\n${IS_TOUCH ? '아래 방향키로 이동, 조사 버튼으로 조사/대화' : '방향키(또는 WASD) 이동 · Enter(또는 F, Space) 조사/대화'}`;
  if (!G.ex.solo) h += `\n${esc(J(N(1 - a), '이', '가'))} 뒤를 따라온다.`;
  el.innerHTML = h;
}

// -------------------------------------------------------------
//  주의 문구 / 타이틀
// -------------------------------------------------------------
// 이야기에 들어갈 때, 그 이야기에 주의할 요소가 있으면 그때 알린다 (꿈의 무대는 공포 요소가 없어 바로 캐릭터 만들기로)
const NOTICES = {
  school: { mood: 'horror', body: `이 이야기에는 <b>공포 요소</b>가 있습니다.<br><br>
    · 학교를 배경으로 한 귀신과 괴담<br>
    · 따돌림, 누명, 죽음을 떠올리게 하는 표현<br>
    · 갑자기 나타나는 소리와 어두운 화면 연출<br><br>
    공포 표현에 민감하신 분은<br>플레이에 주의해 주세요.<br><br>
    본 작품은 픽션이며 실제 학교·인물·단체와 관계없습니다.` },
};
function openNotice(mode) {
  G.nextMode = mode;
  const n = NOTICES[mode];
  $('title').classList.add('hidden');
  if (!n) return openCustom();
  $('w-body').innerHTML = n.body;
  const w = $('warning');
  w.classList.remove('hidden', 'horror', 'dream');
  w.classList.add(n.mood);
  G.scene = 'warning';
}
function closeWarning() {
  $('warning').classList.add('hidden');
  openCustom();
}
// 위 화면 로고 / 페이지 분위기: 시작 화면은 유메카와, 괴담은 어둡게
const TD_STORY = {
  idol: ['라이벌과 겨루는 아이돌 배틀', '꿈의 무대', 'YUME STAGE'],
  school: ['한국 도시괴담 · 에피소드 1', '학교괴담', '열세 번째 자리'],
};
let lastScreenSig = '';
function syncScreens() {
  const pre = G.scene === 'title' || G.scene === 'warning' || G.scene === 'custom';
  const mode = G.scene === 'title' || G.scene === 'epilogue' ? (T.stage || (T.items[T.idx] || [])[1]) : (S ? S.mode : G.nextMode);
  const horror = (G.scene === 'warning' || G.scene === 'custom' || T.stage || (S && G.scene !== 'title')) && mode === 'school';
  const sig = [G.scene, pre, mode, horror, T.gallery, T.stage, devColor].join('|');
  if (sig === lastScreenSig) return;
  lastScreenSig = sig;
  const ph = $('phone');
  ph.dataset.scene = G.scene;
  ph.dataset.mood = horror ? 'horror' : 'dream';
  document.body.classList.toggle('dream', !horror);
  document.body.classList.toggle('horror', horror);
  $('top-deco').classList.toggle('hidden', !pre);
  const el = $('top-deco');
  const sub = el.querySelector('.td-sub'), name = el.querySelector('.td-name'), pick = $('td-pick');
  if (G.scene === 'title' && !T.stage) {
    sub.textContent = '두 사람이 함께 꾸는';
    name.textContent = '꿈길 이야기';
    const desc = { idol: '라이벌 팀과 겨루는 아이돌 배틀', school: '자정의 학교에 갇힌 두 사람', subway: '🔒 막차가 끊긴 뒤의 지하철 (준비 중)', park: '🔒 문 닫은 놀이공원 (준비 중)', device: `게임기 색 바꾸기 · 지금은 ${devColor === 'black' ? '검은색' : '흰색'}` };
    pick.textContent = desc[mode] || '';
  } else {
    const t = TD_STORY[mode] || TD_STORY.idol;
    sub.textContent = t[0]; name.textContent = t[1]; pick.textContent = t[2];
  }
  el.classList.toggle('horror', horror);
}
// 타이틀: 먼저 이야기를 고르고, 그 이야기 안에서 시작 / 엔딩 수집 / 에필로그 영상을 고른다
const T = { idx: 0, items: [], gallery: false, stage: null };
const STAGES = [['꿈의 무대', 'idol', '아이돌 배틀'], ['도시괴담 · 학교괴담', 'school', '공포 탐색', 'code'],
  ['도시괴담 · 지하철괴담', 'subway', '준비 중', true], ['도시괴담 · 놀이공원괴담', 'park', '준비 중', true]];
// 게임기 색: 흰색 / 검은색 (localStorage에 기억)
const DEV_KEY = 'yume_device_v1';
let devColor = (() => { try { return localStorage.getItem(DEV_KEY) === 'black' ? 'black' : 'white'; } catch (e) { return 'white'; } })();
function applyDevColor() { document.body.classList.toggle('dev-black', devColor === 'black'); }
function toggleDevColor() {
  devColor = devColor === 'black' ? 'white' : 'black';
  try { localStorage.setItem(DEV_KEY, devColor); } catch (e) { /* 저장 불가: 이번 판만 */ }
  applyDevColor();
}
applyDevColor();
// 배경음악 켜기/끄기 (localStorage에 기억). 끄면 곡을 음소거만 한다(리듬 게임 박자는 곡 시간에 맞춰 그대로 흐른다).
//  효과음은 그대로 난다
const BGM_KEY = 'yume_bgm_v1';
let bgmOn = (() => { try { return localStorage.getItem(BGM_KEY) !== 'off'; } catch (e) { return true; } })();
function applyBgm() {
  // songAudio 는 idol.js 에 있다. 빌드본은 한 파일로 합쳐져 아직 선언 전이면 접근 자체가 오류라 try 로 감싼다
  try { for (const k in songAudio) songAudio[k].muted = !bgmOn; } catch (e) { /* 아직 곡을 만들기 전 */ }
  // 학교괴담의 빗소리도 배경음악과 같이 켜고 끈다
  try { if (!bgmOn) opRain(false); else if (S && S.mode === 'school' && (S.flags.scRain === 'rain' || OP.el)) opRain(true); } catch (e) { /* */ }
  const b = $('btn-bgm');
  if (b) { b.textContent = bgmOn ? '♪ 켬' : '♪ 끔'; b.setAttribute('aria-pressed', String(bgmOn)); b.classList.toggle('off', !bgmOn); }
}
function toggleBgm() {
  bgmOn = !bgmOn;
  try { localStorage.setItem(BGM_KEY, bgmOn ? 'on' : 'off'); } catch (e) { /* 저장 불가: 이번 판만 */ }
  applyBgm();
  toast(bgmOn ? '배경음악을 켰어요.' : '배경음악을 껐어요. 효과음은 그대로 나요.');
}
// 잠금: true = 준비 중, 'code' = 입장 코드를 넣으면 열린다 (js/codes.js)
const UNLOCK_KEY = 'yume_unlock_v2';   // 코드를 바꾸면 숫자를 올려 예전 코드로 연 브라우저도 다시 잠근다
let unlocked = (() => { try { return JSON.parse(localStorage.getItem(UNLOCK_KEY)) || []; } catch (e) { return []; } })();
const stageLock = (k) => (STAGES.find((st) => st[1] === k) || [])[3];
const stageLocked = (k) => { const l = stageLock(k); return l === 'code' ? !unlocked.includes(k) : !!l; };
// SHA-256 (file:// 에서도 되도록 직접 계산)
function sha256hex(str) {
  const b = unescape(encodeURIComponent(str)), K = [], H = [];
  const isP = (n) => { for (let f = 2; f * f <= n; f++) if (n % f === 0) return false; return true; };
  for (let n = 2, c = 0; c < 64; n++) if (isP(n)) { if (c < 8) H[c] = (Math.pow(n, 1 / 2) * 4294967296) | 0; K[c++] = (Math.pow(n, 1 / 3) * 4294967296) | 0; }
  const w = [], bits = b.length * 8;
  for (let i = 0; i < b.length; i++) w[i >> 2] |= b.charCodeAt(i) << ((3 - i % 4) * 8);
  w[bits >> 5] |= 0x80 << (24 - bits % 32);
  w[(((bits + 64) >> 9) << 4) + 15] = bits;
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  const nb = ((((bits + 64) >> 9) << 4) + 16);
  for (let j = 0; j < nb; j += 16) {
    const W = []; for (let i = 0; i < 16; i++) W[i] = w[j + i] | 0;   // 빈 칸(undefined)도 0으로
    let [a, bb, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      if (i >= 16) { const x = W[i - 15], y = W[i - 2]; W[i] = (W[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + W[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0; }
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    [a, bb, c, d, e, f, g, h].forEach((v, k) => { H[k] = (H[k] + v) | 0; });
  }
  return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
// 코드를 확인해 맞으면 그 코드가 여는 이야기를 열고 기억한다. 열린 이야기 목록을 돌려준다
function tryCode(code) {
  const h = sha256hex('yume:' + String(code).replace(/\s+/g, '').toUpperCase());
  const hit = (typeof STAGE_CODES !== 'undefined' ? STAGE_CODES : []).filter((c) => c.h === h);
  const opened = [];
  hit.forEach((c) => c.stages.forEach((k) => { if (!unlocked.includes(k)) { unlocked.push(k); opened.push(k); } }));
  if (opened.length) { try { localStorage.setItem(UNLOCK_KEY, JSON.stringify(unlocked)); } catch (e) { /* 이번 판만 */ } }
  return hit.length ? hit.flatMap((c) => c.stages) : null;
}
// 입장 코드 창. want: 열려는 이야기(없으면 아무 코드나)
let codeWant = null;
function openCode(want) {
  codeWant = want || null;
  const st = STAGES.find((x) => x[1] === want);
  $('code-q').textContent = st ? `「${st[0]}」 입장 코드` : '입장 코드';
  $('code-msg').textContent = '';
  $('code-in').value = '';
  $('codebox').classList.remove('hidden');
  G.overlay = 'code';
  setTimeout(() => $('code-in').focus(), 30);
}
function closeCode() { $('codebox').classList.add('hidden'); if (G.overlay === 'code') G.overlay = null; }
function submitCode() {
  const v = $('code-in').value.trim();
  if (!v) { $('code-msg').textContent = '코드를 적어 주세요.'; return; }
  const got = tryCode(v);
  if (!got || (codeWant && !got.includes(codeWant))) {
    $('code-msg').textContent = '맞지 않는 코드예요.'; $('code-in').select();
    const b = $('codebox').querySelector('.code-box'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    return;
  }
  closeCode();
  const names = got.map((k) => (STAGES.find((x) => x[1] === k) || [k])[0]).join(', ');
  toast(`${names} 열렸어요.`);
  if (codeWant) { G.nextMode = codeWant; setTitleStage(codeWant); } else renderTitle();
}
const stageOrder = (m) => (m === 'school' ? SCHOOL_ENDING_ORDER : IDOL_ENDING_ORDER);
function buildTitle(stage) {
  S = null;
  G.mapId = 'studio'; G.ex = null; G.exDone = null; G.sceneChars = null; G.focus = null;
  players = []; mobs = [];
  applyCust();
  T.gallery = false;
  setTitleStage(stage || null);
  hideDialog();
  updateHUD();
}
function setTitleStage(stage) {
  T.stage = stage;
  if (!stage) {
    T.items = STAGES.map(([name, k, tag]) => [`${stageLocked(k) ? '🔒 ' : ''}${name}<small>${tag}</small>`, k]);
    T.items.push(['게임기 색', 'device'], ['배경음악', 'bgm']);
    T.idx = Math.max(0, STAGES.findIndex((st) => st[1] === G.nextMode));
  } else {
    T.items = [['시작하기', 'start'], ['엔딩 수집', 'gallery'], ['에필로그 영상', 'epi'], ['배경음악', 'bgm'], ['◀ 다른 이야기 고르기', 'back']];
    T.idx = 0;
  }
  renderTitle();
}
function renderTitle() {
  const seen = seenEndings();
  const st = STAGES.find((x) => x[1] === T.stage);
  $('t-head').textContent = st ? st[0] : '이야기를 고르세요';
  $('t-menu').classList.toggle('hidden', T.gallery);
  $('t-gallery').classList.toggle('hidden', !T.gallery);
  const cnt = (m) => stageOrder(m).filter((k) => seen[k]).length;
  $('t-menu').innerHTML = T.items.map((it, k) => {
    let label = `<span class="lb">${it[0]}</span>`;
    if (it[1] === 'device') label += `<em>${devColor === 'black' ? '◆ 검은색' : '◇ 흰색'}</em>`;
    else if (it[1] === 'bgm') label += `<em>${bgmOn ? '♪ 켬' : '♪ 끔'}</em>`;
    else if (it[1] === 'code') label += '<em>코드 넣기</em>';
    else if (!T.stage && stageLocked(it[1])) label += stageLock(it[1]) === 'code' ? '<em>코드 필요</em>' : '<em>잠김</em>';
    else if (!T.stage) label += `<em>엔딩 ${cnt(it[1])}/${stageOrder(it[1]).length}</em>`;
    else if (it[1] === 'gallery') label += `<em>${cnt(T.stage)}/${stageOrder(T.stage).length}</em>`;
    else if (it[1] === 'epi' && !epiHas(T.stage)) label += '<em>기록 없음</em>';
    return `<div data-k="${k}" class="${k === T.idx ? 'sel' : ''}${it[1] === 'back' || it[1] === 'device' || it[1] === 'bgm' || it[1] === 'code' ? ' back' : ''}${!T.stage && stageLocked(it[1]) ? ' lock' : ''}">${label}</div>`;
  }).join('');
  if (T.gallery && T.stage) {
    const rows = stageOrder(T.stage).map((k) => seen[k] ? `<div class="row">★ ${ENDING_NAMES[k]}</div>` : `<div class="row lock">☆ ？？？<br><span>힌트: ${ENDING_HINTS[k]}</span></div>`).join('');
    $('t-gallery').innerHTML = `<h3>엔딩 수집 ${cnt(T.stage)}/${stageOrder(T.stage).length}</h3><div class="g-list">${rows}</div><button class="g-back" type="button">◀ 돌아가기</button>`;
    $('t-gallery').querySelector('.g-list').scrollTop = 0;
  }
}
function titleInput(p, a) {
  if (T.gallery) {
    const list = $('t-gallery').querySelector('.g-list');
    if (a === 'up' && list) list.scrollTop -= 48;
    else if (a === 'down' && list) list.scrollTop += 48;
    else if (a === 'act' || a === 'back') { T.gallery = false; renderTitle(); }
    return;
  }
  if (a === 'back') { if (T.stage) setTitleStage(null); return; }
  if (a === 'up') T.idx = (T.idx + T.items.length - 1) % T.items.length;
  else if (a === 'down') T.idx = (T.idx + 1) % T.items.length;
  else if (a === 'act') {
    const k = T.items[T.idx][1];
    if (k === 'device') { toggleDevColor(); renderTitle(); return; }
    if (k === 'bgm') { toggleBgm(); renderTitle(); return; }
    if (k === 'code') return openCode(null);
    if (!T.stage && stageLocked(k)) { if (stageLock(k) === 'code') return openCode(k); toast('아직 준비 중인 에피소드예요.'); return; }
    if (!T.stage) { G.nextMode = k; setTitleStage(k); return; }
    if (k === 'start') return openNotice(T.stage);
    if (k === 'gallery') T.gallery = true;
    else if (k === 'epi') return epiPlay(T.stage);
    else if (k === 'back') return setTitleStage(null);
  }
  renderTitle();
}

// -------------------------------------------------------------
//  캐릭터 만들기 (이름 · 헤어스타일 · 머리/눈/옷 색 자유 지정)
// -------------------------------------------------------------
let ccTab = 0;
function openCustom() {
  G.scene = 'custom';
  $('title').classList.add('hidden');
  $('custom').classList.remove('hidden');
  ccTab = 0;
  buildCustom();
}
document.querySelectorAll('#custom .tab').forEach((t) => t.addEventListener('click', () => { ccTab = +t.dataset.p; buildCustom(); }));
function tabLabel(i) { return i === 2 ? '주변 인물' : `P${i + 1} · ${CUST[i].name || '이름 없음'}`; }
function buildCustom() {
  document.querySelectorAll('#custom .tab').forEach((t) => {
    t.classList.toggle('on', +t.dataset.p === ccTab);
    t.textContent = tabLabel(+t.dataset.p);
  });
  if (ccTab === 2) { buildNpcTab(); return; }
  const i = ccTab, c = CUST[i];
  const body = $('cc-body');
  if (!c.skin) c.skin = SKIN;
  c.style = normHair(c.style);
  const hp = c.style.split('/');
  const other = (CUST[1 - i].name || '').trim() || DEFAULT_CUST[1 - i].name;
  const hairRow = (label, n, list) => `
    <div class="cc-row"><div class="cc-lbl">${label}</div>
    <div class="cc-styles c3">${list.map(([v, t]) => `<button class="st ${hp[n] === v ? 'on' : ''}" data-k="hair-part" data-n="${n}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
  const colorRow = (label, key, presets) => `
    <div class="cc-row"><div class="cc-lbl">${label}</div>
    <div class="cc-sw">${presets.map(([nm, hex]) => `<button class="sw ${c[key].toLowerCase() === hex.toLowerCase() ? 'on' : ''}" data-k="${key}" data-v="${hex}" title="${nm}" style="background:${hex}"></button>`).join('')}
      <label class="picker" title="직접 고르기"><input type="color" data-k="${key}" value="${c[key]}"><span>직접</span></label></div></div>`;
  if (!c.glassColor) c.glassColor = '#2b2321';
  if (c.bridge === undefined) c.bridge = '';
  // 브릿지: 앞머리 한 가닥 색 ('' = 없음)
  const bridgeRow = () => `
    <div class="cc-row"><div class="cc-lbl">브릿지</div>
    <div class="cc-sw"><button class="sw none ${!c.bridge ? 'on' : ''}" data-k="bridge" data-v="" title="없음">✕</button>${BRIDGE_COLORS.map(([nm, hex]) => `<button class="sw ${(c.bridge || '').toLowerCase() === hex ? 'on' : ''}" data-k="bridge" data-v="${hex}" title="${nm}" style="background:${hex}"></button>`).join('')}
      <label class="picker" title="직접 고르기"><input type="color" data-k="bridge" value="${c.bridge || '#ffffff'}"><span>직접</span></label></div></div>`;
  const npcTip = npcEdits().length ? `<p class="cc-note npc-tip">「주변 인물」 탭에서 ${npcEdits().map((d) => esc(npcDisp(d.name))).join(', ')}의 이름·외모·성격도 바꿀 수 있어요.</p>` : '';
  body.innerHTML = npcTip + `
    <div class="cc-top">
      <div class="cc-prev"><canvas width="30" height="24"></canvas></div>
      <div class="cc-photo">
        ${c.photo ? `<img src="${c.photo}" alt="${esc(c.name)}의 얼굴 사진">` : '<span class="cc-nophoto">사진 없음<br>도트 얼굴로 나와요</span>'}
      </div>
      <div class="cc-side">
        <label class="cc-name">이름 <input type="text" maxlength="6" value="${esc(c.name)}"></label>
        <div class="cc-pbtns">
          <button class="pb" data-photo="add">${c.photo ? '사진 바꾸기' : '사진 추가'}</button>
          ${c.photoSrc ? '<button class="pb" data-photo="adjust">위치 조정</button>' : ''}
          ${c.photo ? '<button class="pb ghost" data-photo="del">사진 삭제</button>' : ''}
        </div>
      </div>
    </div>
    <div class="cc-row"><div class="cc-lbl">성별</div>
    <div class="cc-styles">${GENDERS.map(([v, t]) => `<button class="st ${c.gender === v ? 'on' : ''}" data-k="gender" data-v="${v}">${schoolMode() ? (v === 'm' ? '남 · 교복' : '여 · 교복') : idolMode() ? (v === 'm' ? '남 · 무대 정장' : '여 · 무대 드레스') : t}</button>`).join('')}</div></div>
    ${hairRow('앞머리', 0, HAIR_BANGS)}
    ${hairRow('길이', 1, HAIR_LENS)}
    ${hairRow('묶음', 2, HAIR_TIES)}
    ${colorRow('피부색', 'skin', SKIN_COLORS)}
    ${colorRow('머리색', 'hair', HAIR_COLORS)}
    ${colorRow('눈 색', 'eye', EYE_COLORS)}
    ${bridgeRow()}
    <div class="cc-row"><div class="cc-lbl">안경</div>
    <div class="cc-styles c4">${GLASSES.map(([v, t]) => `<button class="st ${(c.glasses || '') === v ? 'on' : ''}" data-k="glasses" data-v="${v}">${t}</button>`).join('')}</div></div>
    ${c.glasses ? `<div class="cc-row"><div class="cc-lbl">안경 위치</div>
    <div class="cc-styles">${[['eye', '눈에 쓰기'], ['head', '이마 위에 얹기']].map(([v, t]) => `<button class="st ${(c.glassPos || 'eye') === v ? 'on' : ''}" data-k="glassPos" data-v="${v}">${t}</button>`).join('')}</div></div>` : ''}
    ${c.glasses ? colorRow('안경테 색', 'glassColor', GLASS_COLORS) : ''}
    ${colorRow(schoolMode() ? '넥타이 색' : '옷 색', 'cloth', CLOTH_COLORS)}
    ${colorRow('대화 색', 'tint', TINT_COLORS)}
    <p class="cc-note">대화창 테두리와 이름, 선택 표시에 쓰이는 색이에요.</p>
    <div class="cc-row"><div class="cc-lbl">성격</div>
    <div class="cc-styles c3">${PERSONA_LIST.map(([v, t]) => `<button class="st ${c.persona === v ? 'on' : ''}" data-k="persona" data-v="${v}">${t}</button>`).join('')}</div></div>
    <div class="cc-row"><div class="cc-lbl">${esc(other)} 부를 때</div>
    <div class="cc-styles c4">${CALL_PRESETS.map(([v, t]) => `<button class="st ${(c.call || '') === v ? 'on' : ''}" data-k="call" data-v="${v}">${t}</button>`).join('')}</div></div>
    <label class="cc-call">직접 호칭 <input type="text" class="call-input" maxlength="6" placeholder="${esc(V(other))}" value="${esc(c.call || '')}"></label>
    <p class="cc-note">성격과 호칭에 따라 대사가 달라져요. 호칭은 ${esc(josa(c.name || N(i), '가'))} ${esc(josa(other, '를'))} 부르는 말이에요. 「이름」이면 ${esc(V(other))}처럼 부르고, 「오빠·언니」 같은 호칭이면 대사 속 '너'도 그 호칭으로 바뀌어요.</p>`;
  body.querySelector('.cc-name input').addEventListener('input', (e) => {
    c.name = e.target.value;
    document.querySelector(`#custom .tab[data-p="${i}"]`).textContent = tabLabel(i);
  });
  body.querySelectorAll('[data-photo]').forEach((b) => b.addEventListener('click', () => {
    const act = b.dataset.photo;
    if (act === 'add') { $('photo-file').value = ''; $('photo-file').click(); }
    else if (act === 'adjust') openCrop(i);
    else if (act === 'del') { delete c.photo; delete c.photoSrc; delete c.crop; saveCust(); buildCustom(); }
  }));
  body.querySelectorAll('button[data-k]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.k === 'hair-part') {
      const parts = normHair(c.style).split('/');
      parts[+b.dataset.n] = b.dataset.v;
      c.style = parts.join('/');
    } else c[b.dataset.k] = b.dataset.v;
    buildCustom();
  }));
  const callInp = body.querySelector('.call-input');
  if (callInp) callInp.addEventListener('input', (e) => {
    c.call = e.target.value.slice(0, 6);
    body.querySelectorAll('button[data-k="call"]').forEach((b) => b.classList.toggle('on', (c.call || '') === b.dataset.v));
  });
  body.querySelectorAll('input[type=color]').forEach((inp) => inp.addEventListener('input', () => {
    c[inp.dataset.k] = inp.value;
    body.querySelectorAll(`button.sw[data-k="${inp.dataset.k}"]`).forEach((b) => b.classList.remove('on'));
    drawCustPreview(i);
  }));
  drawCustPreview(i);
}
// 주변 인물 탭: 인물마다 미리보기 + 이름 + 머리 모양 + 머리색 + 옷 색 + 성격
function buildNpcTab() {
  const body = $('cc-body'), list = npcEdits(), mode = curMode();
  if (!NPCC[mode]) NPCC[mode] = {};
  const M = NPCC[mode];
  applyNpcCust();
  if (!list.length) { body.innerHTML = '<p class="cc-note">이 이야기에는 바꿀 수 있는 주변 인물이 없어요.</p>'; return; }
  body.innerHTML = '<p class="cc-note">이야기에 나오는 주변 인물을 내 마음대로 바꿀 수 있어요. 그대로 두면 원래 모습으로 나와요.</p>' + list.map((d, k) => {
    const e = M[d.name] || {}, P = PALS[d.pal];
    const sw = (key, presets, cur) => presets.map(([nm, hex]) => `<button class="sw ${String(cur).toLowerCase() === hex.toLowerCase() ? 'on' : ''}" data-n="${k}" data-k="${key}" data-v="${hex}" title="${nm}" style="background:${hex}"></button>`).join('');
    return `<div class="npc-card" data-n="${k}">
      <div class="npc-top"><canvas class="npc-prev" width="30" height="24"></canvas>
        <label class="cc-name">이름 <input type="text" maxlength="8" data-n="${k}" placeholder="${esc(d.name)}" value="${esc(e.name || '')}"></label>
        <button class="pb ghost" data-reset="${k}">원래대로</button></div>
      <div class="cc-row"><div class="cc-lbl">머리 모양</div><div class="cc-styles c3">${NPC_STYLES.map(([v, t]) => `<button class="st ${(e.style || d.style) === v ? 'on' : ''}" data-n="${k}" data-k="style" data-v="${v}">${t}</button>`).join('')}</div></div>
      <div class="cc-row"><div class="cc-lbl">머리색</div><div class="cc-sw">${sw('h', HAIR_COLORS, P.h)}</div></div>
      <div class="cc-row"><div class="cc-lbl">옷 색</div><div class="cc-sw">${sw('c', CLOTH_COLORS, P.c)}</div></div>
      <div class="cc-row"><div class="cc-lbl">성격</div><div class="cc-styles c5">${NPC_PERSONAS.map(([v, t]) => `<button class="st ${(e.persona || '') === v ? 'on' : ''}" data-n="${k}" data-k="persona" data-v="${v}">${t}</button>`).join('')}</div></div>
    </div>`;
  }).join('') + '<p class="cc-note">성격은 말투에 묻어나요. 시크하면 느낌표가 마침표로, 발랄하면 마침표가 느낌표로 바뀌는 식이에요.</p>';
  const draw = () => body.querySelectorAll('.npc-card').forEach((card) => {
    const d = list[+card.dataset.n], cv = card.querySelector('canvas'), g = cv.getContext('2d');
    const img = getHumanSprite(d.pal, 'down', (M[d.name] && M[d.name].style) || d.style);
    cv.width = img.width; cv.height = img.height; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0);
  });
  draw();
  const set = (k, key, v) => { const d = list[k]; M[d.name] = Object.assign({}, M[d.name], { [key]: v }); saveNpc(); };
  body.querySelectorAll('button[data-k]').forEach((b) => b.addEventListener('click', () => { set(+b.dataset.n, b.dataset.k, b.dataset.v); buildNpcTab(); }));
  body.querySelectorAll('input[data-n]').forEach((inp) => inp.addEventListener('input', () => set(+inp.dataset.n, 'name', inp.value.trim().slice(0, 8))));
  body.querySelectorAll('[data-reset]').forEach((b) => b.addEventListener('click', () => { delete M[list[+b.dataset.reset].name]; saveNpc(); buildNpcTab(); }));
}
function drawCustPreview(i) {
  if (/^#[0-9a-f]{6}$/i.test(CUST[i].tint || '')) document.documentElement.style.setProperty('--pc' + i, CUST[i].tint);
  const c = CUST[i];
  PALS['prev' + i] = { k: '#0a0a0e', h: c.hair, s: c.skin || SKIN, e: c.eye, c: c.cloth, p: '#2a2a3a', wear: wearOf(c.gender), gl: c.glasses || '', gc: c.glassColor || '#2b2321', br: c.bridge || '', gp: c.glassPos || 'eye' };
  clearSpriteCache('prev' + i);
  const g = document.querySelector('#cc-body .cc-prev canvas').getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, HUM_W, HUM_H);
  g.drawImage(getHumanSprite('prev' + i, 'down', c.style), 0, 0);
}
function saveCust() {
  try { localStorage.setItem(CUST_KEY, JSON.stringify(CUST)); }
  catch (e) {
    // 저장 공간이 부족하면 원본 사진은 빼고 잘린 얼굴만 저장
    try { localStorage.setItem(CUST_KEY, JSON.stringify(CUST.map((c) => Object.assign({}, c, { photoSrc: undefined })))); } catch (e2) { /* */ }
  }
}

// ---------- 사진 추가 / 위치 조정 ----------
const CROP_W = 320, CROP_H = 400;
const CR = { i: 0, img: null, cx: 0.5, cy: 0.5, s: 1, ptrs: new Map(), pinch: null };
$('photo-file').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    const im = new Image();
    im.onload = () => {
      // 원본은 긴 변 1000px로 줄여 보관 (나중에 위치를 다시 조정할 수 있게)
      const k = Math.min(1, 1000 / Math.max(im.width, im.height));
      const c = makeCanvas(Math.round(im.width * k), Math.round(im.height * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      CUST[ccTab].photoSrc = c.toDataURL('image/jpeg', 0.85);
      CUST[ccTab].crop = null;
      openCrop(ccTab);
    };
    im.onerror = () => toast('이 파일은 사진으로 열 수 없어요. JPG나 PNG를 골라 주세요.');
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
});
function openCrop(i) {
  const c = CUST[i];
  if (!c.photoSrc) return;
  CR.i = i;
  const im = new Image();
  im.onload = () => {
    CR.img = im;
    const cr = c.crop || { cx: 0.5, cy: 0.4, s: 1 };
    CR.cx = cr.cx; CR.cy = cr.cy; CR.s = cr.s;
    $('crop-img').src = im.src;
    $('crop-title').textContent = `${c.name || ('P' + (i + 1))}의 얼굴이 틀 안에 오도록 맞춰 주세요`;
    $('crop').classList.remove('hidden');
    $('crop-zoom').value = CR.s;
    requestAnimationFrame(layoutCrop);
  };
  im.src = c.photoSrc;
}
function cropGeom() {
  const fr = $('crop-frame').getBoundingClientRect();
  const iw = CR.img.width, ih = CR.img.height;
  const sc = Math.max(fr.width / iw, fr.height / ih) * CR.s;
  return { fw: fr.width, fh: fr.height, iw, ih, sc };
}
function clampCrop(gm) {
  const hx = gm.fw / (2 * gm.iw * gm.sc), hy = gm.fh / (2 * gm.ih * gm.sc);
  CR.cx = clamp(CR.cx, hx, 1 - hx); CR.cy = clamp(CR.cy, hy, 1 - hy);
}
function layoutCrop() {
  if (!CR.img) return;
  const gm = cropGeom();
  clampCrop(gm);
  const el = $('crop-img');
  el.style.width = gm.iw * gm.sc + 'px';
  el.style.height = gm.ih * gm.sc + 'px';
  el.style.left = gm.fw / 2 - CR.cx * gm.iw * gm.sc + 'px';
  el.style.top = gm.fh / 2 - CR.cy * gm.ih * gm.sc + 'px';
}
const cropFrame = $('crop-frame');
cropFrame.addEventListener('pointerdown', (e) => {
  cropFrame.setPointerCapture(e.pointerId);
  CR.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (CR.ptrs.size === 2) { const [a, b] = [...CR.ptrs.values()]; CR.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: CR.s }; }
});
cropFrame.addEventListener('pointermove', (e) => {
  if (!CR.ptrs.has(e.pointerId) || !CR.img) return;
  const prev = CR.ptrs.get(e.pointerId);
  CR.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  const gm = cropGeom();
  if (CR.ptrs.size === 2 && CR.pinch) {
    const [a, b] = [...CR.ptrs.values()];
    CR.s = clamp(CR.pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / CR.pinch.d, 1, 4);
    $('crop-zoom').value = CR.s;
  } else if (CR.ptrs.size === 1) {
    CR.cx -= (e.clientX - prev[0]) / (gm.iw * gm.sc);
    CR.cy -= (e.clientY - prev[1]) / (gm.ih * gm.sc);
  }
  layoutCrop();
});
const endPtr = (e) => { CR.ptrs.delete(e.pointerId); if (CR.ptrs.size < 2) CR.pinch = null; };
cropFrame.addEventListener('pointerup', endPtr);
cropFrame.addEventListener('pointercancel', endPtr);
cropFrame.addEventListener('wheel', (e) => {
  e.preventDefault();
  CR.s = clamp(CR.s * (e.deltaY < 0 ? 1.08 : 1 / 1.08), 1, 4);
  $('crop-zoom').value = CR.s;
  layoutCrop();
}, { passive: false });
$('crop-zoom').addEventListener('input', (e) => { CR.s = +e.target.value; layoutCrop(); });
window.addEventListener('resize', () => { if (!$('crop').classList.contains('hidden')) layoutCrop(); });
$('crop-cancel').addEventListener('click', () => {
  $('crop').classList.add('hidden');
  if (!CUST[CR.i].photo) { delete CUST[CR.i].photoSrc; delete CUST[CR.i].crop; }
  buildCustom();
});
$('crop-ok').addEventListener('click', () => {
  const gm = cropGeom();
  clampCrop(gm);
  const sw = gm.fw / gm.sc, sh = gm.fh / gm.sc;
  const out = makeCanvas(CROP_W, CROP_H);
  const og = out.getContext('2d');
  og.imageSmoothingQuality = 'high';
  og.drawImage(CR.img, CR.cx * gm.iw - sw / 2, CR.cy * gm.ih - sh / 2, sw, sh, 0, 0, CROP_W, CROP_H);
  const c = CUST[CR.i];
  c.photo = out.toDataURL('image/jpeg', 0.88);
  c.crop = { cx: CR.cx, cy: CR.cy, s: CR.s };
  saveCust();
  $('crop').classList.add('hidden');
  buildCustom();
});
$('cc-start').addEventListener('click', () => {
  if (G.overlay === 'custom') return closeLook();
  applyCust();
  $('custom').classList.add('hidden');
  startGame();
});
// 게임 도중 외모 바꾸기: 진행을 멈추고 캐릭터 만들기 화면을 연다
function openLook() {
  if (!S || G.overlay || G.rhythm || G.scene === 'ending' || G.trans) return;
  G.overlay = 'custom';
  dirStack[0].length = 0; dirStack[1].length = 0;
  const el = $('custom');
  el.classList.add('ingame');
  el.classList.remove('hidden');
  $('cc-start').textContent = '게임으로 돌아가기 ▶';
  ccTab = 0;
  buildCustom();
}
function closeLook() {
  applyCust();
  G.overlay = null;
  const el = $('custom');
  el.classList.add('hidden'); el.classList.remove('ingame');
  $('cc-start').textContent = '시작 ▶';
  if (G.speaker && G.speaker.player != null) showPortrait(G.speaker.player);
  updateHUD(); updateIdle();
}
$('btn-look').addEventListener('click', openLook);
$('btn-log').addEventListener('click', openLog);

// -------------------------------------------------------------
//  타이틀로 돌아가기: 확인을 받은 뒤, 진행 중인 이야기(대기 중인 대사·타이머·음악)를
//  깨끗이 끝내려고 페이지를 다시 연다. 다시 열면 그 이야기의 메뉴가 바로 뜬다.
//  엔딩 수집·캐릭터 꾸미기·주변 인물은 localStorage에 있어 그대로 남는다
// -------------------------------------------------------------
let quitPrev = null;
function openQuit() {
  if (!S || (G.overlay && G.overlay !== 'quit') || G.rhythm || G.scene === 'ending') return;
  quitPrev = G.overlay; G.overlay = 'quit';
  $('quit').classList.remove('hidden');
  quitSel(1);
}
function closeQuit() {
  $('quit').classList.add('hidden');
  G.overlay = quitPrev; quitPrev = null;
}
function quitSel(i) {
  ['quit-yes', 'quit-no'].forEach((id, k) => $(id).classList.toggle('sel', k === i));
  $('quit').dataset.sel = i;
}
function doQuit() {
  const mode = S ? S.mode : '';
  if (typeof stopRoom === 'function') { try { stopRoom(); } catch (e) {} }
  location.replace(location.pathname + (mode ? '?title=' + mode : ''));
}
$('btn-home').addEventListener('click', openQuit);
$('btn-pause').addEventListener('click', (e) => { e.currentTarget.blur(); if (G.rhythm && G.rhythm.pause) G.rhythm.pause(); });
$('rpause').addEventListener('click', (e) => { if (e.target === $('rpause') && G.rhythm) G.rhythm.resume(); });
// 리듬 게임: Esc·P·Backspace 로 일시정지, 일시정지 중에는 메뉴를 조작
window.addEventListener('keydown', (e) => {
  if (!G.rhythm || !G.rhythm.pause || (e.target && e.target.tagName === 'INPUT')) return;
  if (G.overlay === 'pause') { e.stopImmediatePropagation(); e.preventDefault(); rmKey(e.code); return; }
  if (!G.overlay && ['Escape', 'KeyP', 'Backspace'].includes(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); G.rhythm.pause(); }
}, true);
// 다른 창으로 가면 리듬 게임을 멈춘다
document.addEventListener('visibilitychange', () => { if (document.hidden && G.rhythm && G.rhythm.pause && !G.overlay) G.rhythm.pause(); });
$('code-ok').addEventListener('click', submitCode);
$('code-no').addEventListener('click', closeCode);
$('code-in').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submitCode(); }
  else if (e.key === 'Escape') { e.preventDefault(); closeCode(); }
});
window.addEventListener('keydown', (e) => {
  if (G.overlay !== 'code' || (e.target && e.target.tagName === 'INPUT')) return;
  e.stopImmediatePropagation();
  if (e.code === 'Escape') closeCode();
}, true);
$('btn-bgm').addEventListener('click', (e) => { toggleBgm(); e.currentTarget.blur(); });
applyBgm();
$('quit-yes').addEventListener('click', doQuit);
$('quit-no').addEventListener('click', closeQuit);
$('quit').addEventListener('click', (e) => { if (e.target === $('quit')) closeQuit(); });
window.addEventListener('keydown', (e) => {
  if (G.overlay !== 'quit') return;
  e.stopImmediatePropagation(); e.preventDefault();
  const sel = +$('quit').dataset.sel;
  if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS', 'Tab'].includes(e.code)) quitSel(1 - sel);
  else if (['Enter', 'NumpadEnter', 'Space', 'KeyF', 'KeyG', 'Slash'].includes(e.code)) { if (sel === 0) doQuit(); else closeQuit(); }
  else if (e.code === 'Escape' || e.code === 'Backspace') closeQuit();
}, true);
// 상태 표시줄의 신뢰·침식: 누르면 수치를 3초 보여 준다 (터치 기기용)
['hud-trust-w', 'cw0', 'cw1'].forEach((id) => $(id).addEventListener('click', () => {
  const el = $(id); el.classList.add('show');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 3000);
}));
$('log-close').addEventListener('click', closeLog);
document.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  if (e.code === 'KeyL' || e.code === 'Backspace') {
    if (G.overlay === 'log') { closeLog(); e.preventDefault(); }
    else if (S && !G.overlay && (G.scene === 'novel' || G.scene === 'explore')) { openLog(); e.preventDefault(); }
  }
});
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Escape' || (e.target && e.target.tagName === 'INPUT')) return;
  if (G.scene === 'title') { titleInput(0, 'back'); return; }
  if (G.scene === 'epilogue') { epiStop(); return; }
  if (G.overlay === 'log') { closeLog(); return; }
  if (G.overlay === 'custom' && $('crop').classList.contains('hidden')) closeLook();
  else if (!G.overlay) openLook();
});
$('cc-back').addEventListener('click', () => {
  $('custom').classList.add('hidden');
  $('title').classList.remove('hidden');
  G.scene = 'title';
  buildTitle(G.nextMode);
});

function startGame() {
  S = newState();
  players = [mkPlayer(0), mkPlayer(1)];
  epiStart();
  G.log = [];
  TILE_THEME = ''; STICK_COLS = null;
  applyNpcCust();
  G.pendingEnding = null; G.trans = null; G.busy = false; G.ex = null; G.exDone = null; G.chapterWait = null; G.rhythm = null; G.overlayDraw = null; G.live = null;
  if (G.nextMode === 'idol') {
    S.mode = 'idol';
    applyCust();
    G.chapterTitle = '';
    G.scene = 'novel';
    idolStory().catch((e) => console.error(e));
    return;
  }
  if (G.nextMode === 'school') {
    S.mode = 'school';
    applyCust();
    G.chapterTitle = '';
    G.scene = 'novel';
    schoolStory().catch((e) => console.error(e));
  }
}

// -------------------------------------------------------------
//  엔딩
// -------------------------------------------------------------
const E = { ready: false, timer: null, id: null, info: null, shot: null, url: null, blob: null };
const END_COLORS = { 'e-true': '#ffe08a', 'e-happy': '#8ae8ff', 'e-merry': '#ff9ac8', 'e-lone': '#c0c0d4', 'e-dead': '#ff3a3a' };
function showEnding() {
  if (typeof stopRoom === 'function') stopRoom();
  if (typeof opRain === 'function') opRain(false);
  const { id, info } = G.pendingEnding;
  G.pendingEnding = null;
  // 엔딩 직전 장면을 사진처럼 보관
  E.shot = makeCanvas(cv.width, cv.height);
  E.shot.getContext('2d').drawImage(cv, 0, 0);
  E.id = id; E.info = info;
  E.stats = { trust: S.trust, corr: S.corr.slice() };
  E.mode = S.mode;
  E.fates = (ENDINGS[id].fates ? ENDINGS[id].fates(info) : [['', ''], ['', '']]);
  G.scene = 'ending';
  hideDialog();
  updateHUD();
  markSeen(id);
  epiSave(id, info);
  const def = ENDINGS[id];
  if (def.cls === 'e-dead' && horrorOn()) bang(1);
  const el = $('ending');
  el.className = def.cls;
  el.querySelector('.e-label').textContent = def.label;
  el.querySelector('.e-title').textContent = def.title(info);
  const lines = def.lines(info);
  el.querySelector('.e-body').innerHTML = lines.map((l, k) => `<p style="animation-delay:${0.6 + k * 1.4}s">${esc(l)}</p>`).join('');
  const t = 0.6 + lines.length * 1.4;
  el.querySelector('.e-fates').innerHTML = E.fates.map((f, i) =>
    `<div class="fate f${i}" style="animation-delay:${t}s"><b>${esc(N(i))}</b><em>${esc(f[0])}</em><span>${esc(f[1])}</span></div>`).join('');
  const foot = el.querySelector('.e-foot');
  foot.classList.remove('show');
  E.ready = false;
  clearTimeout(E.timer);
  E.timer = setTimeout(() => { E.ready = true; foot.classList.add('show'); }, (t + 1) * 1000);
}
function endingInput(p, a) {
  if (a !== 'act') return;
  if (!$('shot').classList.contains('hidden')) return;
  const el = $('ending');
  if (!E.ready) {
    el.querySelectorAll('.e-body p, .fate').forEach((pp) => { pp.style.animationDelay = '0s'; });
    E.ready = true; clearTimeout(E.timer);
    el.querySelector('.e-foot').classList.add('show');
    return;
  }
  backToTitle();
}
function backToTitle() {
  $('ending').className = 'hidden';
  $('title').classList.remove('hidden');
  G.scene = 'title';
  G.busy = false;
  buildTitle(S ? S.mode : null);
}
$('e-title').addEventListener('click', backToTitle);
$('e-save').addEventListener('click', async () => {
  const btn = $('e-save');
  btn.disabled = true; btn.textContent = '만드는 중…';
  try {
    const card = await makeEndingCard();
    const blob = await new Promise((r) => card.toBlob(r, 'image/png'));
    if (E.url) URL.revokeObjectURL(E.url);
    E.blob = blob; E.url = URL.createObjectURL(blob);
    E.dataUrl = card.toDataURL('image/png');
    $('shot-img').src = E.url;
    const file = new File([blob], endingFileName(), { type: 'image/png' });
    $('shot-share').classList.toggle('hidden', !(navigator.canShare && navigator.canShare({ files: [file] })));
    $('shot').classList.remove('hidden');
  } catch (e) { console.error(e); toast('이미지를 만들지 못했어요. 다시 눌러 주세요.'); }
  btn.disabled = false; btn.textContent = '엔딩 이미지 만들기';
});
function endingFileName() {
  const d = new Date();
  const ds = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `${E.mode === 'idol' ? 'yume-stage' : E.mode === 'school' ? 'urban-school' : 'yume'}_${ENDINGS[E.id].label.replace(/\s+/g, '-').toLowerCase()}_${ds}.png`;
}
$('shot-dl').addEventListener('click', () => {
  const a = document.createElement('a');
  // file://로 열었을 때도 파일 이름이 붙도록 data URL 사용
  a.href = location.protocol === 'file:' ? E.dataUrl : E.url; a.download = endingFileName();
  document.body.appendChild(a); a.click(); a.remove();
});
$('shot-share').addEventListener('click', async () => {
  try { await navigator.share({ files: [new File([E.blob], endingFileName(), { type: 'image/png' })], title: '꿈길 이야기 엔딩' }); }
  catch (e) { /* 사용자가 공유를 취소함 */ }
});
$('shot').addEventListener('click', (e) => { if (e.target.id === 'shot' || e.target.id === 'shot-close') $('shot').classList.add('hidden'); });

// ---------- 엔딩 카드 (1080 x 1620 PNG) ----------
const CARD_FONT = '"Galmuri11", "Galmuri9", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
function wrapText(g, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const ch of para) {
      if (g.measureText(line + ch).width > maxW && line) {
        // 단어 중간에서 끊기지 않도록 마지막 공백에서 줄바꿈
        const sp = line.lastIndexOf(' ');
        if (sp > 0 && line.length - sp < 8) { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; }
        else { out.push(line); line = ch; }
      } else line += ch;
    }
    out.push(line);
  }
  return out;
}
function loadImg(src) {
  return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}
async function makeEndingCard() {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const W = 1080, H = 1620;
  const c = makeCanvas(W, H), g = c.getContext('2d');
  const def = ENDINGS[E.id];
  const accent = END_COLORS[def.cls] || '#ff2a6a';
  const cardInfo = def.card ? def.card(E.info) : null;
  // 배경: 밤의 성채 + 벽돌 무늬
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#12081a'); bg.addColorStop(1, def.cls === 'e-dead' ? '#2a0408' : '#07040b');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.imageSmoothingEnabled = false;
  g.globalAlpha = 0.18;
  for (let y = 0; y < 300; y += 64) for (let x = 0; x < W; x += 64) g.drawImage(getTile((cardInfo && cardInfo.tile) || '#', (x + y) % 3, 0, false), x, y, 64, 64);
  g.globalAlpha = 1;
  const fade = g.createLinearGradient(0, 120, 0, 320);
  fade.addColorStop(0, 'rgba(18,8,26,0)'); fade.addColorStop(1, 'rgba(18,8,26,1)');
  g.fillStyle = fade; g.fillRect(0, 120, W, 200);

  g.textBaseline = 'alphabetic';
  // 간판
  g.font = `40px ${CARD_FONT}`;
  g.fillStyle = '#ff4a7a'; g.shadowColor = '#ff2a6a'; g.shadowBlur = 18;
  g.fillText(cardInfo.brand, 60, 96);
  g.shadowBlur = 0;
  g.font = `26px ${CARD_FONT}`; g.fillStyle = '#9a8aa8'; g.textAlign = 'right';
  const d = new Date();
  g.fillText(`${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}`, W - 60, 92);
  g.textAlign = 'left';
  // 엔딩 이름
  g.font = `34px ${CARD_FONT}`; g.fillStyle = accent;
  g.fillText(def.label.split('').join(' '), 60, 182);
  g.font = `96px ${CARD_FONT}`; g.fillStyle = '#fff6f0'; g.shadowColor = accent; g.shadowBlur = 28;
  g.fillText(def.title(E.info), 56, 290);
  g.shadowBlur = 0;

  // 마지막 장면 (사진처럼)
  const sx = 60, sy = 330, sw = 960, sh = Math.round(960 * cv.height / cv.width);
  g.fillStyle = '#000'; g.fillRect(sx - 8, sy - 8, sw + 16, sh + 16);
  g.drawImage(E.shot, sx, sy, sw, sh);
  g.strokeStyle = accent; g.lineWidth = 3; g.strokeRect(sx - 8, sy - 8, sw + 16, sh + 16);

  // 두 사람의 명패
  const py = sy + sh + 52, pw = 468, ph = H - py - 120;
  for (let i = 0; i < 2; i++) {
    const px = 60 + i * (pw + 24);
    await drawPlaque(g, px, py, pw, ph, i, E.fates[i]);
  }
  // 하단 기록
  g.font = `26px ${CARD_FONT}`; g.fillStyle = '#a898b8';
  const st = E.stats;
  cardInfo.stats.forEach((t, k) => g.fillText(t, 60 + k * 230, H - 56));
  g.textAlign = 'right'; g.fillStyle = '#6a5a78';
  g.fillText(cardInfo.footer, W - 60, H - 56);
  g.textAlign = 'left';
  return c;
}
// 나무 명패 한 장: 얼굴 + 이름 + 붉은 도장(결말) + 결말 글
async function drawPlaque(g, x, y, w, h, i, fate) {
  const wood = g.createLinearGradient(x, y, x + w, y + h);
  wood.addColorStop(0, '#8a5a30'); wood.addColorStop(1, '#5e3a1c');
  g.fillStyle = '#2a160a'; g.fillRect(x - 6, y - 6, w + 12, h + 12);
  g.fillStyle = wood; g.fillRect(x, y, w, h);
  // 나뭇결
  g.strokeStyle = 'rgba(40,20,8,0.28)'; g.lineWidth = 2;
  for (let k = 0; k < 9; k++) {
    g.beginPath();
    const yy = y + 30 + k * (h - 40) / 9;
    g.moveTo(x + 10, yy);
    g.bezierCurveTo(x + w * 0.3, yy - 8, x + w * 0.6, yy + 10, x + w - 10, yy - 2);
    g.stroke();
  }
  // 못
  g.fillStyle = '#2a160a';
  [[x + 18, y + 18], [x + w - 18, y + 18]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 6, 0, Math.PI * 2); g.fill(); });
  // 얼굴
  const fx = x + 28, fy = y + 40, fw = 150, fh = 188;
  g.fillStyle = '#1a0e08'; g.fillRect(fx - 5, fy - 5, fw + 10, fh + 10);
  const photo = CUST[i].photo ? await loadImg(CUST[i].photo) : null;
  if (photo) { g.imageSmoothingEnabled = true; g.drawImage(photo, fx, fy, fw, fh); g.imageSmoothingEnabled = false; }
  else {
    g.fillStyle = '#efe2c8'; g.fillRect(fx, fy, fw, fh);
    const fc = makeCanvas(20, 25); drawPixelFace(fc, i);
    g.drawImage(fc, fx, fy, fw, fh);
  }
  if (E.id === 'dead' || E.id === 'merry') { g.fillStyle = 'rgba(120,0,20,0.28)'; g.fillRect(fx, fy, fw, fh); }
  g.fillStyle = PCOL[i]; g.fillRect(fx - 5, fy + fh + 5, fw + 10, 8);
  // 이름 (세로쓰기 느낌으로 크게)
  const nx = fx + fw + 26;
  g.font = `46px ${CARD_FONT}`; g.fillStyle = '#fff2d8';
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 4;
  g.fillText(N(i), nx, fy + 46);
  g.shadowBlur = 0;
  g.font = `22px ${CARD_FONT}`; g.fillStyle = '#e8c89a';
  g.fillText(`P${i + 1}`, nx, fy + 82);
  // 붉은 도장
  if (fate[0]) {
    g.font = `30px ${CARD_FONT}`;
    const tw = g.measureText(fate[0]).width;
    const bx = nx, by = fy + 108, bw = Math.min(tw + 32, x + w - 24 - nx), bh = 58;
    g.save();
    g.translate(bx + bw / 2, by + bh / 2); g.rotate(-0.05);
    g.fillStyle = '#b8202c'; g.fillRect(-bw / 2, -bh / 2, bw, bh);
    g.strokeStyle = '#ffd8c8'; g.lineWidth = 2; g.strokeRect(-bw / 2 + 5, -bh / 2 + 5, bw - 10, bh - 10);
    g.fillStyle = '#fff4ec'; g.textAlign = 'center';
    g.fillText(fate[0], 0, 11);
    g.restore();
    g.textAlign = 'left';
  }
  // 결말 글
  g.font = `26px ${CARD_FONT}`; g.fillStyle = '#fff2d8';
  const lines = wrapText(g, fate[1], w - 56);
  let ty = fy + fh + 58;
  for (const ln of lines.slice(0, Math.floor((y + h - 20 - ty) / 38) + 1)) { g.fillText(ln, x + 28, ty); ty += 38; }
}

// -------------------------------------------------------------
//  화면 크기 (세로형 핸드폰)
// -------------------------------------------------------------
function fit() {
  // 닌텐도 DS처럼 위(그림)·아래(글) 두 화면. 위 화면 높이는 폭으로 정해지고, 아래 화면은 남는 높이를 쓴다
  const vw = window.innerWidth, vh = window.innerHeight;
  const narrow = vw < 600;
  const TOP = 0.82;   // 위 화면(상태줄 + 그림) 높이 / 폭
  let w, keysH, botH, gap;
  if (narrow) {
    keysH = Math.max(140, Math.min(210, vh * 0.24));
    gap = 8;
    const chrome = 46;   // 껍데기 여백 + 경첩
    w = Math.min(vw - 16, (vh - keysH - gap - chrome) / (TOP + 0.48));
    w = Math.max(200, w);
    botH = Math.max(w * 0.48, vh - chrome - keysH - gap - w * TOP - 12);
  } else {
    w = Math.min(440, (vw - 60) / 1.1, (vh - 110) / (TOP + 0.55 + 0.34));
    w = Math.max(200, w);
    keysH = w * 0.34; gap = w * 0.024;
    botH = w * 0.55;
  }
  const r = document.documentElement.style;
  r.setProperty('--stage-w', w + 'px');
  r.setProperty('--u', (w / 100) + 'px');
  r.setProperty('--keys-h', keysH + 'px');
  r.setProperty('--keys-gap', gap + 'px');
  r.setProperty('--bot-h', botH + 'px');
  document.body.classList.toggle('narrow', narrow);
}
window.addEventListener('resize', fit);
fit();
applyCust();
// idol.js(엔딩 목록 등)까지 읽은 뒤 타이틀을 만든다
document.addEventListener('DOMContentLoaded', () => {
  // 캔버스 글자(리듬 게임, 엔딩 카드)도 갈무리로 그리도록 미리 불러 둔다
  if (document.fonts && document.fonts.load) ['16px Galmuri11', 'bold 16px Galmuri11', '16px Galmuri9'].forEach((f) => document.fonts.load(f).catch(() => {}));
  // 게임 중 「타이틀」로 나왔으면 그 이야기의 메뉴(시작 / 엔딩 수집 / 에필로그 영상)를 바로 연다
  const back = new URLSearchParams(location.search).get('title');
  const ok = back && STAGES.some((st) => st[1] === back) && !stageLocked(back);
  if (back) history.replaceState(null, '', location.pathname);
  if (ok) G.nextMode = back;
  buildTitle(ok ? back : undefined); requestAnimationFrame(loop);
});
