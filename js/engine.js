'use strict';
// =============================================================
//  엔진 — 구식 핸드폰 화면(세로 3:4)
//  위: 그림(맵 + 2등신 캐릭터)  아래: 텍스트 / 커맨드 메뉴
//  모드: novel(대화) · investigate(조사 커맨드) · explore(1인 이동)
// =============================================================

const TS = 16, MW = 20, MH = 15, VW = 240, VH = 176, SCALE = 3, SPEED = 2;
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
  scene: 'warning', mapId: 'alley', busy: false, frame: 0, trans: null, pendingEnding: null,
  ex: null, exDone: null, chapterTitle: '', chapterWait: null, place: '',
  sceneChars: null, speaker: null, cam: { x: 40, y: 32 }, focus: null,
};

const DEFAULT_CUST = [
  { name: '하진', style: 'short3', hair: '#5a3420', eye: '#8a5a28', cloth: '#d04848' },
  { name: '서우', style: 'long', hair: '#1a1a22', eye: '#2a1a14', cloth: '#4878d0' },
];
let CUST = loadCust();

const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WALK = new Set(['.', ',', '~', 'D', 'E', 'O', 'A', 'R', 'r', 'M']);
// 노벨/조사 파트에서 두 사람이 서 있는 기본 위치
const SCENE_POS = {
  room: [[8, 7, 'down'], [10, 7, 'down']],
  alley: [[9, 3, 'down'], [11, 3, 'down']],
  market: [[8, 6, 'up'], [10, 6, 'up']],
  teahouse: [[10, 7, 'down'], [12, 7, 'down']],
  rooftop: [[9, 7, 'up'], [10, 7, 'up']],
  tunnel: [[13, 7, 'right'], [13, 6, 'right']],
};

function newState() {
  return {
    trust: 50, corr: [0, 0], coins: 5,
    tablets: { aran: false, mahjong: false, paper: false, hong: false },
    items: { shoe: false, charm: false, pass: false, lighter: false },
    flags: {}, night: false, dusk: false, hongAff: 0, hongHostile: false, purified: false, coinsTaken: {},
  };
}
const isNight = () => !!(S && S.night);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NEVER = () => new Promise(() => {});

// -------------------------------------------------------------
//  상태
// -------------------------------------------------------------
function addCorr(i, n) {
  S.corr[i] = clamp(S.corr[i] + n, 0, 100);
  if (S.corr[i] >= 100) setEnding('dead', { cause: 'kaii', who: i });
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
function applyCust() {
  for (let i = 0; i < 2; i++) {
    const c = CUST[i];
    c.name = (c.name || '').trim() || DEFAULT_CUST[i].name;
    NAMES[i] = c.name;
    PALS['c' + i] = { k: '#0a0a0e', h: c.hair, s: '#f0c8a0', e: c.eye, c: c.cloth, p: '#2a2a3a' };
    PALS['c' + i + 'x'] = { k: '#0a0a0e', h: shade(c.hair, -0.2), s: '#d0b0b0', e: '#ff1a1a', c: shade(c.cloth, -0.2), p: '#2a2a3a' };
    clearSpriteCache('c' + i);
  }
  if (NAMES[0] === NAMES[1]) { NAMES[1] += '2'; CUST[1].name = NAMES[1]; }
  NAMES.forEach((n, i) => { NPC_COL[n] = PCOL[i]; });
  try { localStorage.setItem(CUST_KEY, JSON.stringify(CUST)); } catch (e) { /* */ }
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
  const [p, a] = m;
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
  const st = dirStack[m[0]];
  const k = st.indexOf(m[1]); if (k >= 0) st.splice(k, 1);
});
window.addEventListener('blur', () => { dirStack[0].length = 0; dirStack[1].length = 0; });
$('panel').addEventListener('click', (e) => {
  if (!dlg) return;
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
function updateTouchLabel() {
  const el = $('sk-who');
  const who = (dlg && dlg.joint) ? touchPlayer() : null;
  const t = who == null ? '메뉴' : `P${who + 1} 조작`;
  if (el.textContent !== t) { el.textContent = t; el.className = 'softkey' + (who == null ? '' : who === 0 ? ' k1' : ' k2'); }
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
$('sk-who').addEventListener('click', () => {
  if (dlg && dlg.joint) touchManual = touchPlayer() === 0 ? 1 : 0;
});
// 화면 탭: 장 카드 넘기기 / 엔딩 넘기기
$('chapter').addEventListener('click', () => { if (G.chapterWait) G.chapterWait(); });
$('ending').addEventListener('click', () => { if (G.scene === 'ending') endingInput(0, 'act'); });
$('t-menu').addEventListener('click', (e) => {
  const d = e.target.closest('[data-k]');
  if (!d || G.scene !== 'title') return;
  T.idx = +d.dataset.k; titleInput(0, 'act');
});
$('t-gallery').addEventListener('click', () => { if (G.scene === 'title' && T.gallery) titleInput(0, 'act'); });
$('warning').addEventListener('click', () => { if (G.scene === 'warning') closeWarning(); });

function onPress(p, a) {
  if (G.scene === 'warning') { if (a === 'act') closeWarning(); return; }
  if (G.scene === 'title') return titleInput(p, a);
  if (G.scene === 'custom') return;
  if (G.scene === 'ending') return endingInput(p, a);
  if (G.chapterWait) { if (a === 'act') G.chapterWait(); return; }
  if (dlg) { dlg.input(p, a); return; }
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
  $('idle').classList.remove('hidden');
  updateIdle();
}
function setSpeaker(name) {
  G.speaker = null;
  const pi = NAMES.indexOf(name);
  if (pi >= 0) G.speaker = { player: pi };
  else if (NPC_ID_OF[name]) G.speaker = { npc: NPC_ID_OF[name] };
}
function setHead(name, kaii) {
  D.name.textContent = name || '';
  D.name.style.display = name ? '' : 'none';
  D.name.style.color = NPC_COL[name] || '#ffd0dc';
  D.box.classList.toggle('kaii', !!kaii);
  D.box.classList.toggle('narr', !name);
}

function say(name, text, opt = {}) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    showDialog();
    setSpeaker(name);
    setHead(name, opt.kaii);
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
const scrollDown = () => { D.box.scrollTop = D.box.scrollHeight; };

// 한 사람이 고르는 선택지
function choose(options, p, prompt) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    prepChoices();
    let idx = 0;
    const render = () => {
      D.choices.innerHTML =
        `<div class="ch-head" style="color:${PCOL[p]}">▶ ${esc(N(p))}의 선택${prompt ? ' — ' + esc(prompt) : ''}</div>` +
        options.map((o, k) => `<div data-k="${k}" class="opt ${k === idx ? 'sel' : ''}"><span class="${p === 0 ? 'c1' : 'c2'}">${k === idx ? '▶' : ''}</span><span class="txt">${esc(o)}</span></div>`).join('');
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
        else if (a === 'act') { dlg = null; D.choices.innerHTML = ''; resolve(idx); }
      },
    };
  });
}

// 두 사람이 각자 고르는 선택지 → [P1, P2]
function joint(options, prompt) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    prepChoices();
    const idx = [0, 0], lock = [false, false];
    touchManual = null;
    const render = () => {
      const st = (p) => (lock[p] ? '✔' : '…');
      D.choices.innerHTML =
        `<div class="ch-head">◆ 함께 선택${prompt ? ' — ' + esc(prompt) : ''}<br><span class="k1">${esc(N(0))}${st(0)}</span> <span class="k2">${esc(N(1))}${st(1)}</span></div>` +
        options.map((o, k) => {
          const a = idx[0] === k, b = idx[1] === k;
          return `<div data-k="${k}" class="opt ${a && b ? 'both' : a || b ? 'sel' : ''}"><span class="c1">${a ? (lock[0] ? '✔' : '▶') : ''}</span><span class="txt">${esc(o)}</span><span class="c2">${b ? (lock[1] ? '✔' : '◀') : ''}</span></div>`;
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
    G.speaker = null;
    setHead('', false);
    D.next.style.visibility = 'hidden';
    D.text.textContent = text || '';
    let idx = 0;
    const render = () => {
      D.choices.innerHTML = `<div class="ch-head">${esc(head || '무엇을 할까?')}</div>` +
        options.map((o, k) => `<div data-k="${k}" class="opt ${k === idx ? 'sel' : ''} ${o.startsWith('◀') ? 'dim' : ''}"><span class="cm">${k === idx ? '▶' : ''}</span><span class="txt">${esc(o)}</span></div>`).join('');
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

// 번호 자물쇠 — ◀▶ 자리 이동, ▲▼ 숫자 변경, 확인
function dial(n, head) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    showDialog();
    G.speaker = null;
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
const ITEM_INFO = {
  lighter: ['라이터', '서랍에서 찾은 낡은 라이터. 기름은 조금 남아 있다.'],
  shoe: ['빨간 구두', '아이의 작은 빨간 구두 한 짝.'],
  charm: ['귀이부', '괴이의 말을 알아듣게 해 주는 노란 부적.'],
  pass: ['통행증', '「出」 한 글자가 붉게 찍힌 누런 종이.'],
};
function invList() {
  const l = Object.keys(ITEM_INFO).filter((k) => S.items[k]);
  if (tabletCount()) l.push('tablets');
  return l;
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
      const names = inv.map((k) => (k === 'tablets' ? `명패 (${tabletCount()}/4)` : ITEM_INFO[k][0]));
      const k = await menu(names.concat('◀ 돌아가기'), '소지품');
      if (k >= inv.length) continue;
      const id = inv[k];
      const a = await menu(['살펴본다', '사용한다', '◀ 돌아가기'], names[k]);
      if (a === 0) await narr(id === 'tablets' ? '괴이들의 진짜 이름이 새겨진 나무 명패.' : ITEM_INFO[id][1]);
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
const TILE_ACTS = { B: 'bed', T: 'table', H: 'shrine', K: 'backdoor', G: 'gateBars', '=': 'neon', S: 'stall', W: 'water', R: 'burner' };

function interact(p) {
  const pl = players[p];
  if (pl.moving) return;
  const [dx, dy] = DIRV[pl.dir];
  const fx = pl.x + dx, fy = pl.y + dy;
  let npc = npcAt(fx, fy);
  if (!npc && 'SC'.includes(tileAt(fx, fy))) npc = npcAt(fx + dx, fy + dy);
  if (npc) return runScript(Story[npc.script], p, npc);
  const it = itemAt(fx, fy) || itemAt(pl.x, pl.y);
  if (it) return runScript(Story[it.pick], p);
  const fch = tileAt(fx, fy), hch = tileAt(pl.x, pl.y);
  if (hch === 'A' || fch === 'A') return runScript(Story.altar, p);
  if (fch === 'H' && G.mapId === 'rooftop') return runScript(Story.statue, p);
  if (fch === 'S' && G.mapId !== 'alley') return;
  if (fch === 'K' && backOpen()) return;
  const act = TILE_ACTS[fch] || (hch === 'R' ? 'burner' : null);
  if (act) return runScript(Story[act], p);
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
      toast(`${J(N(pl.i), '이', '가')} 그림자에 닿았다! 침식 +12`);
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
  if (G.scene === 'novel' || G.scene === 'explore') update();
  render();
  updateTouchLabel();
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
  if (m.indoor) a *= 0.55;
  if (m.dark) a = Math.max(a, 0.6);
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
      const oy = n.float || n.spr === 'umbrella' || n.spr === 'gate' ? Math.round(Math.sin(G.frame / 18 + n.x) * 1.5) : 0;
      ents.push({ y: n.y * TS, draw: () => g.drawImage(n.spr === 'human' ? getHumanSprite(n.pal, 'down', n.style) : getSprite(n.spr, n.pal, false), n.x * TS, n.y * TS - 2 + oy) });
      if (G.speaker && G.speaker.npc === n.id) bubbles.push([n.x * TS + 8, n.y * TS - 4]);
    }
    if (exploring) {
      const party = [leader(), follower()].filter(Boolean);
      for (const pl of party) {
        ents.push({ y: pl.fy + (pl === leader() ? 0.5 : 0), draw: () => drawChibi(g, pl.i, pl.fx, pl.fy, pl.dir, pl.moving ? pl.anim : 0, pl.hurtCd, pl === leader()) });
        if (G.speaker && G.speaker.player === pl.i) bubbles.push([pl.fx + 8, pl.fy - 5]);
      }
    } else if (G.sceneChars) {
      G.sceneChars.forEach((c, i) => {
        ents.push({ y: c.y * TS, draw: () => drawChibi(g, i, c.x * TS, c.y * TS, c.dir, 0, 0, false) });
        if (G.speaker && G.speaker.player === i) bubbles.push([c.x * TS + 8, c.y * TS - 5]);
      });
    }
    for (const mb of mobs) ents.push({ y: mb.fy, draw: () => {
      g.globalAlpha = 0.75 + 0.25 * Math.sin(G.frame / 6);
      g.drawImage(getSprite('shadow', 'shadow', false), mb.fx, mb.fy - 2 + Math.round(Math.sin(G.frame / 8) * 2));
      g.globalAlpha = 1;
    } });
  }
  ents.sort((a, b) => a.y - b.y).forEach((e) => e.draw());
  if (S) drawDarkness(g, m, exploring);
  bubbles.forEach(([x, y]) => drawBubble(g, x, y));

  // 카메라 영역만 화면으로
  moveCam();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(wcv, Math.round(G.cam.x), Math.round(G.cam.y), VW, VH, 0, 0, VW * SCALE, VH * SCALE);
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  if (S) drawCorruptionFx();
  if (!S) { ctx.fillStyle = 'rgba(6,2,16,0.55)'; ctx.fillRect(0, 0, VW, VH); }
  if (G.trans) {
    const t = G.trans.t;
    ctx.fillStyle = `rgba(0,0,0,${t < 14 ? t / 14 : (28 - t) / 14})`;
    ctx.fillRect(0, 0, VW, VH);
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
  g.drawImage(img, Math.round(x) + ox, Math.round(y) - 3 + oy);
  g.globalAlpha = 1;
  if (mark) {
    g.fillStyle = PCOL[i];
    const mx = Math.round(x) + 7, my = Math.round(y) - 7 + (Math.floor(G.frame / 20) % 2);
    g.fillRect(mx - 1, my, 3, 1); g.fillRect(mx, my + 1, 1, 1);
  }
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
  $('hud').classList.toggle('hidden', !inGame);
  $('st-ch').textContent = inGame ? G.chapterTitle || '九龍異聞' : '九龍異聞';
  $('place').textContent = inGame ? (G.scene === 'explore' ? MAPS[G.mapId].name : G.place) : '';
  $('place').classList.toggle('hidden', !inGame);
  if (!inGame) return;
  $('hud-trust').textContent = S.trust;
  $('hud-coin').textContent = S.coins;
  $('hud-tab').textContent = tabletCount() + '/4';
  for (let i = 0; i < 2; i++) {
    $('cn' + i).textContent = N(i);
    $('cb' + i).style.width = S.corr[i] + '%';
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
  h += `<span class="${a === 0 ? 'k1' : 'k2'}">▶ ${esc(N(a))} 조작 중</span>\n${a === 0 ? 'W A S D 이동 · F 조사/대화' : '방향키 이동 · Enter 조사/대화'}`;
  if (!G.ex.solo) h += `\n${esc(J(N(1 - a), '이', '가'))} 뒤를 따라온다.`;
  el.innerHTML = h;
}

// -------------------------------------------------------------
//  주의 문구 / 타이틀
// -------------------------------------------------------------
function closeWarning() {
  $('warning').classList.add('hidden');
  $('title').classList.remove('hidden');
  G.scene = 'title';
  buildTitle();
}
const T = { idx: 0, items: [], gallery: false };
function buildTitle() {
  S = null;
  G.mapId = 'alley'; G.ex = null; G.exDone = null; G.sceneChars = null; G.focus = null;
  players = []; mobs = [];
  T.items = [['새 게임', 'new'], ['엔딩 목록', 'gallery']];
  T.idx = 0; T.gallery = false;
  hideDialog();
  updateHUD();
  renderTitle();
}
function renderTitle() {
  const seen = seenEndings();
  const cnt = ENDING_ORDER.filter((k) => seen[k]).length;
  $('t-menu').classList.toggle('hidden', T.gallery);
  $('t-gallery').classList.toggle('hidden', !T.gallery);
  $('t-menu').innerHTML = T.items.map((it, k) => `<div data-k="${k}" class="${k === T.idx ? 'sel' : ''}">${it[0]}${it[1] === 'gallery' ? ` (${cnt}/${ENDING_ORDER.length})` : ''}</div>`).join('');
  $('t-gallery').innerHTML = '<h3>엔딩 목록</h3>' +
    ENDING_ORDER.map((k) => seen[k] ? `<div class="row">★ ${ENDING_NAMES[k]}</div>` : `<div class="row lock">☆ ？？？<br>　힌트: ${ENDING_HINTS[k]}</div>`).join('') +
    '<div class="hint">F / Enter — 돌아가기</div>';
}
function titleInput(p, a) {
  if (T.gallery) { if (a === 'act') { T.gallery = false; renderTitle(); } return; }
  if (a === 'up') T.idx = (T.idx + T.items.length - 1) % T.items.length;
  else if (a === 'down') T.idx = (T.idx + 1) % T.items.length;
  else if (a === 'act') {
    if (T.items[T.idx][1] === 'gallery') T.gallery = true;
    else return openCustom();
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
function tabLabel(i) { return `P${i + 1} · ${CUST[i].name || '이름 없음'}`; }
function buildCustom() {
  document.querySelectorAll('#custom .tab').forEach((t) => {
    t.classList.toggle('on', +t.dataset.p === ccTab);
    t.textContent = tabLabel(+t.dataset.p);
  });
  const i = ccTab, c = CUST[i];
  const body = $('cc-body');
  const colorRow = (label, key, presets) => `
    <div class="cc-row"><div class="cc-lbl">${label}</div>
    <div class="cc-sw">${presets.map(([nm, hex]) => `<button class="sw ${c[key].toLowerCase() === hex.toLowerCase() ? 'on' : ''}" data-k="${key}" data-v="${hex}" title="${nm}" style="background:${hex}"></button>`).join('')}
      <label class="picker" title="직접 고르기"><input type="color" data-k="${key}" value="${c[key]}"><span>직접</span></label></div></div>`;
  body.innerHTML = `
    <div class="cc-top">
      <div class="cc-prev"><canvas width="68" height="18"></canvas></div>
      <div class="cc-side">
        <label class="cc-name">이름 <input type="text" maxlength="6" value="${esc(c.name)}"></label>
        <div class="cc-keys">${i === 0 ? '<span class="k1">P1</span> W A S D · F' : '<span class="k2">P2</span> 방향키 · Enter'}</div>
      </div>
    </div>
    <div class="cc-row"><div class="cc-lbl">헤어</div>
    <div class="cc-styles">${HAIR_STYLES.map((h) => `<button class="st ${c.style === h.id ? 'on' : ''}" data-k="style" data-v="${h.id}">${h.name}</button>`).join('')}</div></div>
    ${colorRow('머리색', 'hair', HAIR_COLORS)}
    ${colorRow('눈 색', 'eye', EYE_COLORS)}
    ${colorRow('옷 색', 'cloth', CLOTH_COLORS)}`;
  body.querySelector('.cc-name input').addEventListener('input', (e) => {
    c.name = e.target.value;
    document.querySelector(`#custom .tab[data-p="${i}"]`).textContent = tabLabel(i);
  });
  body.querySelectorAll('button[data-k]').forEach((b) => b.addEventListener('click', () => {
    c[b.dataset.k] = b.dataset.v;
    buildCustom();
  }));
  body.querySelectorAll('input[type=color]').forEach((inp) => inp.addEventListener('input', () => {
    c[inp.dataset.k] = inp.value;
    body.querySelectorAll(`button.sw[data-k="${inp.dataset.k}"]`).forEach((b) => b.classList.remove('on'));
    drawCustPreview(i);
  }));
  drawCustPreview(i);
}
function drawCustPreview(i) {
  const c = CUST[i];
  PALS['prev' + i] = { k: '#0a0a0e', h: c.hair, s: '#f0c8a0', e: c.eye, c: c.cloth, p: '#2a2a3a' };
  clearSpriteCache('prev' + i);
  const g = document.querySelector('#cc-body canvas').getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, 68, 18);
  ['down', 'left', 'up', 'right'].forEach((d, k) => g.drawImage(getHumanSprite('prev' + i, d, c.style), k * 17, 1));
}
$('cc-start').addEventListener('click', () => {
  applyCust();
  $('custom').classList.add('hidden');
  startGame();
});
$('cc-back').addEventListener('click', () => {
  $('custom').classList.add('hidden');
  $('title').classList.remove('hidden');
  G.scene = 'title';
  buildTitle();
});

function startGame() {
  S = newState();
  players = [mkPlayer(0), mkPlayer(1)];
  G.pendingEnding = null; G.trans = null; G.busy = false; G.ex = null; G.exDone = null; G.chapterWait = null;
  G.chapterTitle = '';
  G.scene = 'novel';
  mainStory().catch((e) => console.error(e));
}

// -------------------------------------------------------------
//  엔딩
// -------------------------------------------------------------
const E = { ready: false, timer: null };
function showEnding() {
  const { id, info } = G.pendingEnding;
  G.pendingEnding = null;
  G.scene = 'ending';
  hideDialog();
  updateHUD();
  markSeen(id);
  const def = ENDINGS[id];
  const el = $('ending');
  el.className = def.cls;
  el.querySelector('.e-label').textContent = def.label;
  el.querySelector('.e-title').textContent = def.title(info);
  const lines = def.lines(info);
  el.querySelector('.e-body').innerHTML = lines.map((l, k) => `<p style="animation-delay:${0.6 + k * 1.4}s">${esc(l)}</p>`).join('');
  const foot = el.querySelector('.e-foot');
  foot.classList.remove('show');
  E.ready = false;
  clearTimeout(E.timer);
  E.timer = setTimeout(() => { E.ready = true; foot.classList.add('show'); }, (0.6 + lines.length * 1.4) * 1000);
}
function endingInput(p, a) {
  if (a !== 'act') return;
  const el = $('ending');
  if (!E.ready) {
    el.querySelectorAll('.e-body p').forEach((pp) => { pp.style.animationDelay = '0s'; });
    E.ready = true; clearTimeout(E.timer);
    el.querySelector('.e-foot').classList.add('show');
    return;
  }
  el.className = 'hidden';
  $('title').classList.remove('hidden');
  G.scene = 'title';
  G.busy = false;
  buildTitle();
}

// -------------------------------------------------------------
//  화면 크기 (세로형 핸드폰)
// -------------------------------------------------------------
function fit() {
  const narrow = window.innerWidth < 600;
  const byH = (window.innerHeight - (narrow ? 34 : 60)) / 1.7;   // 폰 전체 높이 ≈ 화면폭 × 1.7 (화면 3:4 + 스피커 + 키패드)
  const w = Math.max(200, Math.min(480, (window.innerWidth - (narrow ? 12 : 60)) / 1.08, byH));
  document.documentElement.style.setProperty('--stage-w', w + 'px');
  document.documentElement.style.setProperty('--u', (w / 100) + 'px');
}
window.addEventListener('resize', fit);
fit();
applyCust();
requestAnimationFrame(loop);
