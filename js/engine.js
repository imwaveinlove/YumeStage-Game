'use strict';
// =============================================================
//  엔진: 노벨 모드 / 탐색 모드(1인 조작 + 동행자) / 커스터마이징 / 대화 UI
// =============================================================

const TS = 16, MW = 20, MH = 15, SCALE = 3, SPEED = 2;
const SEEN_KEY = 'kowloon2p_endings_v2';
const CUST_KEY = 'kowloon2p_custom_v1';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const darkCv = makeCanvas(MW * TS, MH * TS);
const dctx = darkCv.getContext('2d');

let S = null;
let players = [];
let mobs = [];
const G = {
  scene: 'title', mapId: 'alley', busy: false, frame: 0, trans: null, pendingEnding: null,
  ex: null, exDone: null, pt: { npc: null, speaker: null }, chapterTitle: '', chapterWait: null,
};

const DEFAULT_CUST = [
  { name: '하진', style: 'short3', hair: '#5a3420', eye: '#8a5a28', cloth: '#d04848' },
  { name: '서우', style: 'long', hair: '#1a1a22', eye: '#2a1a14', cloth: '#4878d0' },
];
let CUST = loadCust();

const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WALK = new Set(['.', ',', '~', 'D', 'E', 'O', 'A', 'R', 'r', 'M']);

function newState() {
  return {
    trust: 50, corr: [0, 0], coins: 5,
    tablets: { aran: false, mahjong: false, paper: false, hong: false },
    items: { shoe: false, charm: false, pass: false },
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
  try { const c = JSON.parse(localStorage.getItem(CUST_KEY)); if (c && c.length === 2) return c; } catch (e) { /* */ }
  return JSON.parse(JSON.stringify(DEFAULT_CUST));
}

// 커스터마이징 적용: 이름, 팔레트, 초상화
function applyCust() {
  for (let i = 0; i < 2; i++) {
    const c = CUST[i];
    const nm = (c.name || '').trim() || DEFAULT_CUST[i].name;
    c.name = nm;
    NAMES[i] = nm;
    NPC_COL[nm] = PCOL[i];
    PORTRAIT_OF[nm] = 'p' + i;
    PALS['c' + i] = { k: '#0a0a0e', h: c.hair, s: '#f0c8a0', e: c.eye, c: c.cloth, p: '#2a2a3a' };
    PALS['c' + i + 'x'] = { k: '#0a0a0e', h: shade(c.hair, -0.2), s: '#d0b0b0', e: '#ff1a1a', c: shade(c.cloth, -0.2), p: '#2a2a3a' };
    clearSpriteCache('c' + i);
  }
  if (NAMES[0] === NAMES[1]) { NAMES[1] = NAMES[1] + '2'; CUST[1].name = NAMES[1]; NPC_COL[NAMES[1]] = PCOL[1]; PORTRAIT_OF[NAMES[1]] = 'p1'; }
  try { localStorage.setItem(CUST_KEY, JSON.stringify(CUST)); } catch (e) { /* */ }
}
function playerCfg(i) {
  const c = CUST[i];
  const corrupted = S && S.corr[i] >= 50;
  return { style: c.style, hair: c.hair, eye: corrupted ? '#ff1a1a' : c.eye, cloth: c.cloth, skin: corrupted ? '#e0c0b8' : '#f0c8a0' };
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
  spawnMobs();
  updateHUD();
}

// 노벨 파트 배경 전환
function scene(mapId, opts = {}) {
  if (G.pendingEnding) return;
  G.mapId = mapId;
  S.night = !!opts.night;
  S.dusk = !!opts.dusk;
  G.pt.npc = null; G.pt.speaker = null;
  mobs = [];
  G.scene = 'novel';
  updateHUD();
}

// 장 제목 카드
function chapter(num, title) {
  if (G.pendingEnding) return NEVER();
  G.chapterTitle = `${num} · ${title}`;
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

// 탐색 파트: 한 사람(active)이 조작, 다른 사람은 따라온다
function explore(cfg) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    hideDialog();
    G.ex = Object.assign({ active: 0, solo: false }, cfg);
    G.exDone = resolve;
    G.scene = 'explore';
    G.pt.npc = null; G.pt.speaker = null;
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
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON')) {
    if (e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault();
    else return;
  }
  const m = KEYMAP[e.code];
  if (!m) return;
  e.preventDefault();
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
$('dialog').addEventListener('click', () => { if (dlg && dlg.isSay) dlg.input(0, 'act'); });

function onPress(p, a) {
  if (G.scene === 'title') return titleInput(p, a);
  if (G.scene === 'custom') return;
  if (G.scene === 'ending') return endingInput(p, a);
  if (G.chapterWait) { if (a === 'act') G.chapterWait(); return; }
  if (dlg) { dlg.input(p, a); return; }
  if (G.scene === 'explore' && !G.busy && !G.trans && a === 'act' && p === G.ex.active) interact(p);
}

// -------------------------------------------------------------
//  대화 UI
// -------------------------------------------------------------
const D = {
  box: $('dialog'), name: $('dlg-name'), text: $('dlg-text'), choices: $('dlg-choices'), next: $('dlg-next'),
};
let dlg = null;
function showDialog() { D.box.classList.remove('hidden'); }
function hideDialog() { D.box.classList.add('hidden'); D.choices.innerHTML = ''; dlg = null; G.pt.speaker = null; }

function say(name, text, opt = {}) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    showDialog();
    const pk = PORTRAIT_OF[name] || null;
    G.pt.speaker = pk;
    if (pk && pk !== 'p0' && pk !== 'p1') G.pt.npc = pk;
    D.choices.innerHTML = '';
    D.name.textContent = name;
    D.name.style.display = name ? '' : 'none';
    D.name.style.color = NPC_COL[name] || '#ffd0dc';
    D.box.classList.toggle('kaii', !!opt.kaii);
    D.box.classList.toggle('narr', !name);
    D.text.innerHTML = '';
    const span = document.createElement('span');
    D.text.appendChild(span);
    D.next.style.visibility = 'hidden';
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

function choose(options, p, prompt) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    showDialog();
    D.next.style.visibility = 'hidden';
    let idx = 0;
    const render = () => {
      D.choices.innerHTML =
        `<div class="ch-head" style="color:${PCOL[p]}">▶ ${esc(N(p))}의 선택${prompt ? ' — ' + esc(prompt) : ''}  (${p === 0 ? 'W/S · F' : '↑/↓ · Enter'})</div>` +
        options.map((o, k) =>
          `<div class="opt ${k === idx ? 'sel' : ''}" data-k="${k}"><span class="${p === 0 ? 'c1' : 'c2'}">${k === idx ? '▶' : ''}</span><span class="txt">${esc(o)}</span></div>`
        ).join('');
    };
    render();
    dlg = {
      input(pi, a) {
        if (pi !== p) return;
        if (a === 'up') { idx = (idx + options.length - 1) % options.length; render(); }
        else if (a === 'down') { idx = (idx + 1) % options.length; render(); }
        else if (a === 'act') { dlg = null; D.choices.innerHTML = ''; resolve(idx); }
      },
    };
  });
}

function joint(options, prompt) {
  if (G.pendingEnding) return NEVER();
  return new Promise((resolve) => {
    showDialog();
    D.next.style.visibility = 'hidden';
    const idx = [0, 0], lock = [false, false];
    const render = () => {
      const st = (p) => (lock[p] ? '✔ 결정' : '고르는 중…');
      D.choices.innerHTML =
        `<div class="ch-head">◆ 함께 선택${prompt ? ' — ' + esc(prompt) : ''}<br>` +
        `<span class="k1">${esc(N(0))} [W/S · F] ${st(0)}</span>　<span class="k2">${esc(N(1))} [↑/↓ · Enter] ${st(1)}</span></div>` +
        options.map((o, k) => {
          const a = idx[0] === k, b = idx[1] === k;
          const cls = a && b ? 'both' : (a || b ? 'sel' : '');
          return `<div class="opt ${cls}"><span class="c1">${a ? (lock[0] ? '✔' : '▶') : ''}</span><span class="txt">${esc(o)}</span><span class="c2">${b ? (lock[1] ? '✔' : '◀') : ''}</span></div>`;
        }).join('');
    };
    render();
    dlg = {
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
    if (G.frame % 10 === 0) updateHUD();
    if (G.ex.timer <= 0) { const f = G.ex.onTimeout; G.ex.timer = null; if (f) f(); return; }
  }
  updateLeader();
  updateMobs();
}

function loop() {
  G.frame++;
  if (G.scene === 'novel' || G.scene === 'explore') update();
  render();
  requestAnimationFrame(loop);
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
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const m = curMap();
  const f = Math.floor(G.frame / 24) % 2;
  const exploring = G.scene === 'explore' || (G.scene === 'ending' && G.ex);

  for (let y = 0; y < MH; y++) {
    const row = m.rows[y];
    for (let x = 0; x < MW; x++) {
      const ch = row[x] || ' ';
      const v = (x * 7 + y * 13) % 3;
      ctx.drawImage(getTile(ch, v, ANIM_TILES.has(ch) ? f : 0, ch === 'K' ? backOpen() : false), x * TS, y * TS);
    }
  }

  const bob = Math.round(Math.sin(G.frame / 12) * 1.5);
  if (exploring) {
    for (const c of m.coins || []) if (!S.coinsTaken[G.mapId + ':' + c.x + ',' + c.y]) ctx.drawImage(getItemIcon('coin'), c.x * TS, c.y * TS + bob);
    for (const it of m.items || []) {
      if (!it.cond()) continue;
      ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(G.frame / 20));
      ctx.fillStyle = '#ffe08a';
      ctx.fillRect(it.x * TS + 6, it.y * TS + 14, 4, 1);
      ctx.globalAlpha = 1;
      ctx.drawImage(getItemIcon(it.icon), it.x * TS, it.y * TS - 2 + bob);
    }
  }

  const ents = [];
  for (const n of visibleNpcs()) {
    ents.push({ y: n.y * TS, draw: () => {
      const img = n.spr === 'human' ? getHumanSprite(n.pal, 'down', n.style) : getSprite(n.spr, n.pal, false);
      const oy = n.float || n.spr === 'umbrella' || n.spr === 'gate' ? Math.round(Math.sin(G.frame / 18 + n.x) * 1.5) : 0;
      ctx.drawImage(img, n.x * TS, n.y * TS - 2 + oy);
    } });
  }
  if (exploring && G.ex) {
    const party = [leader(), follower()].filter(Boolean);
    for (const pl of party) ents.push({ y: pl.fy + (pl === leader() ? 0.5 : 0), draw: () => drawPlayer(pl, pl === leader()) });
    for (const mb of mobs) ents.push({ y: mb.fy, draw: () => {
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(G.frame / 6);
      ctx.drawImage(getSprite('shadow', 'shadow', false), mb.fx, mb.fy - 2 + Math.round(Math.sin(G.frame / 8) * 2));
      ctx.globalAlpha = 1;
    } });
  }
  ents.sort((a, b) => a.y - b.y).forEach((e) => e.draw());

  if (S) {
    drawDarkness(m, exploring);
    drawCorruptionFx();
  }
  if (G.scene === 'novel') {
    ctx.fillStyle = 'rgba(4,2,10,0.38)';
    ctx.fillRect(0, 0, MW * TS, MH * TS);
    drawPortraits(true);
  } else if (G.scene === 'explore' && dlg) {
    drawPortraits(false);
  }
  if (G.trans) {
    const t = G.trans.t;
    ctx.fillStyle = `rgba(0,0,0,${t < 14 ? t / 14 : (28 - t) / 14})`;
    ctx.fillRect(0, 0, MW * TS, MH * TS);
  }
}

// 초상화: 왼쪽 P1, 오른쪽 P2, 가운데 NPC
const PT_SLOT = { p0: 6, p1: 218, npc: 112 };
const PT_Y = 70;
function drawPortraitKey(key, x, dim) {
  const bobY = PT_Y + (dim ? 3 : 0);
  if (key === 'p0' || key === 'p1') {
    ctx.drawImage(getPortrait(playerCfg(+key[1]), dim), x, bobY, 96, 96);
    return;
  }
  const def = NPC_PT[key];
  if (!def) return;
  if (def.cfg) ctx.drawImage(getPortrait(def.cfg, dim), x, bobY, 96, 96);
  else {
    ctx.globalAlpha = dim ? 0.5 : 1;
    const fl = Math.round(Math.sin(G.frame / 15) * 2);
    ctx.drawImage(getSprite(def.spr, def.pal, false), x + 8, bobY + 6 + fl, 80, 80);
    ctx.globalAlpha = 1;
  }
}
function drawPortraits(all) {
  const sp = G.pt.speaker;
  if (all) {
    if (G.pt.npc) drawPortraitKey(G.pt.npc, PT_SLOT.npc, sp !== G.pt.npc);
    drawPortraitKey('p0', PT_SLOT.p0, sp !== 'p0');
    drawPortraitKey('p1', PT_SLOT.p1, sp !== 'p1');
  } else if (sp) {
    drawPortraitKey(sp, sp === 'p0' ? PT_SLOT.p0 : sp === 'p1' ? PT_SLOT.p1 : PT_SLOT.npc, false);
  }
}

function drawPlayer(pl, isLeader) {
  const pal = 'c' + pl.i + (S.corr[pl.i] >= 50 ? 'x' : '');
  const img = getHumanSprite(pal, pl.dir, CUST[pl.i].style);
  let ox = 0, oy = 0;
  if (pl.moving && Math.floor(pl.anim / 4) % 2) oy = -1;
  if (S.corr[pl.i] >= 75 && Math.random() < 0.08) ox = Math.random() < 0.5 ? -1 : 1;
  if (pl.hurtCd > 0 && Math.floor(pl.hurtCd / 4) % 2) ctx.globalAlpha = 0.4;
  ctx.drawImage(img, Math.round(pl.fx) + ox, Math.round(pl.fy) - 3 + oy);
  ctx.globalAlpha = 1;
  if (isLeader) {
    ctx.fillStyle = PCOL[pl.i];
    const mx = Math.round(pl.fx) + 7, my = Math.round(pl.fy) - 7 + (Math.floor(G.frame / 20) % 2);
    ctx.fillRect(mx - 1, my, 3, 1);
    ctx.fillRect(mx, my + 1, 1, 1);
  }
}

const LIGHT_TILES = { L: ['rgba(255,60,40,', 30], '=': ['rgba(255,60,160,', 26], G: ['rgba(255,250,200,', 34], A: ['rgba(255,30,30,', 16], R: ['rgba(255,200,100,', 18], H: ['rgba(255,80,40,', 14] };
function drawDarkness(m, exploring) {
  const a = darkness();
  if (a <= 0.01) return;
  const W = MW * TS, H = MH * TS;
  dctx.globalCompositeOperation = 'source-over';
  dctx.clearRect(0, 0, W, H);
  dctx.fillStyle = `rgba(6,2,16,${a})`;
  dctx.fillRect(0, 0, W, H);
  dctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => {
    const g = dctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g; dctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const flick = 1 + Math.sin(G.frame / 7) * 0.05;
  const lights = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const L = LIGHT_TILES[m.rows[y][x]];
    if (L) { lights.push([x * TS + 8, y * TS + 8, L]); hole(x * TS + 8, y * TS + 8, L[1] * flick); }
  }
  if (exploring && G.ex) { const pl = leader(); hole(pl.fx + 8, pl.fy + 6, 50 * flick); }
  ctx.drawImage(darkCv, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, L] of lights) {
    const r = L[1] * 0.8;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, L[0] + (0.22 * a + 0.04) + ')'); g.addColorStop(1, L[0] + '0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalCompositeOperation = 'source-over';
}

function drawCorruptionFx() {
  if (G.scene !== 'explore' && G.scene !== 'novel') return;
  const mx = Math.max(S.corr[0], S.corr[1]);
  if (mx < 50) return;
  const k = (mx - 50) / 50;
  const W = MW * TS, H = MH * TS;
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.8);
  g.addColorStop(0, 'rgba(120,0,30,0)');
  g.addColorStop(1, `rgba(120,0,30,${0.25 + 0.35 * k})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (Math.random() < 0.05 + k * 0.15) {
    ctx.fillStyle = `rgba(255,30,80,${0.08 + 0.12 * k})`;
    ctx.fillRect(0, Math.floor(Math.random() * H), W, 1 + Math.floor(Math.random() * 3));
  }
}

// -------------------------------------------------------------
//  HUD
// -------------------------------------------------------------
function updateHUD() {
  if (!S || (G.scene !== 'novel' && G.scene !== 'explore')) return;
  $('hud-day').textContent = G.chapterTitle;
  $('hud-time').textContent = G.scene === 'explore' ? `▶ ${N(G.ex.active)} 탐색 중` : '';
  $('hud-coin').textContent = S.coins;
  $('hud-trust').textContent = '♥' + S.trust;
  $('hud-tab').textContent = tabletCount() + '/4';
  const it = [];
  if (S.items.shoe) it.push('빨간구두');
  if (S.items.charm) it.push('귀이부');
  if (S.items.pass) it.push('통행증');
  $('hud-items').textContent = it.join(' · ');
  for (let i = 0; i < 2; i++) {
    $('cn' + i).textContent = N(i);
    $('cb' + i).style.width = S.corr[i] + '%';
    $('cv' + i).textContent = S.corr[i];
  }
  const ob = $('objective');
  if (G.scene === 'explore' && G.ex) {
    let t = '목표: ' + G.ex.goal;
    if (G.ex.timer != null) t = `⏱ ${Math.ceil(G.ex.timer / 60)}초 — ` + t;
    ob.textContent = t;
    ob.classList.remove('hidden');
    ob.classList.toggle('urgent', G.ex.timer != null);
  } else ob.classList.add('hidden');
}

// -------------------------------------------------------------
//  타이틀
// -------------------------------------------------------------
const T = { idx: 0, items: [], gallery: false };
function buildTitle() {
  S = null;
  G.mapId = 'alley'; G.ex = null; G.exDone = null;
  players = []; mobs = [];
  T.items = [['새 게임 (캐릭터 만들기)', 'new'], ['엔딩 목록', 'gallery']];
  T.idx = 0; T.gallery = false;
  renderTitle();
}
function renderTitle() {
  const seen = seenEndings();
  const cnt = ENDING_ORDER.filter((k) => seen[k]).length;
  $('t-menu').classList.toggle('hidden', T.gallery);
  $('t-gallery').classList.toggle('hidden', !T.gallery);
  $('t-menu').innerHTML = T.items.map((it, k) => `<div class="${k === T.idx ? 'sel' : ''}">${it[0]}${it[1] === 'gallery' ? ` (${cnt}/5)` : ''}</div>`).join('');
  $('t-gallery').innerHTML = '<h3>엔딩 목록</h3>' +
    ENDING_ORDER.map((k) => seen[k]
      ? `<div class="row">★ ${ENDING_NAMES[k]}</div>`
      : `<div class="row lock">☆ ？？？ — 힌트: ${ENDING_HINTS[k]}</div>`).join('') +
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
//  캐릭터 커스터마이징
// -------------------------------------------------------------
function openCustom() {
  G.scene = 'custom';
  $('title').classList.add('hidden');
  $('custom').classList.remove('hidden');
  buildCustom();
}
function buildCustom() {
  const wrap = $('cc-cols');
  wrap.innerHTML = '';
  for (let i = 0; i < 2; i++) {
    const c = CUST[i];
    const col = document.createElement('div');
    col.className = 'cc p' + (i + 1);
    const sw = (arr, key) => arr.map(([nm, hex]) =>
      `<button class="sw ${c[key] === hex ? 'on' : ''}" data-k="${key}" data-v="${hex}" title="${nm}" style="background:${hex}"></button>`).join('');
    col.innerHTML = `
      <div class="cc-head">${i === 0 ? 'P1 · W A S D / F' : 'P2 · 방향키 / Enter'}</div>
      <div class="cc-prev"><canvas class="cc-pt" width="32" height="32"></canvas><canvas class="cc-sp" width="64" height="16"></canvas></div>
      <label class="cc-name">이름 <input type="text" maxlength="6" value="${esc(c.name)}"></label>
      <div class="cc-lbl">헤어스타일</div>
      <div class="cc-styles">${HAIR_STYLES.map((h) => `<button class="st ${c.style === h.id ? 'on' : ''}" data-k="style" data-v="${h.id}">${h.name}</button>`).join('')}</div>
      <div class="cc-lbl">머리색</div><div class="cc-sw">${sw(HAIR_COLORS, 'hair')}</div>
      <div class="cc-lbl">눈 색</div><div class="cc-sw">${sw(EYE_COLORS, 'eye')}</div>
      <div class="cc-lbl">옷 색</div><div class="cc-sw">${sw(CLOTH_COLORS, 'cloth')}</div>`;
    col.querySelector('input').addEventListener('input', (e) => { c.name = e.target.value; });
    col.querySelectorAll('button[data-k]').forEach((b) => b.addEventListener('click', () => {
      c[b.dataset.k] = b.dataset.v;
      col.querySelectorAll(`button[data-k="${b.dataset.k}"]`).forEach((x) => x.classList.toggle('on', x === b));
      drawCustPreview(i, col);
    }));
    wrap.appendChild(col);
    drawCustPreview(i, col);
  }
}
function drawCustPreview(i, col) {
  const c = CUST[i];
  const pt = col.querySelector('.cc-pt').getContext('2d');
  pt.clearRect(0, 0, 32, 32);
  pt.drawImage(getPortrait({ style: c.style, hair: c.hair, eye: c.eye, cloth: c.cloth }), 0, 0);
  PALS['prev' + i] = { k: '#0a0a0e', h: c.hair, s: '#f0c8a0', e: c.eye, c: c.cloth, p: '#2a2a3a' };
  clearSpriteCache('prev' + i);
  const sp = col.querySelector('.cc-sp').getContext('2d');
  sp.clearRect(0, 0, 64, 16);
  ['down', 'left', 'up', 'right'].forEach((d, k) => sp.drawImage(getHumanSprite('prev' + i, d, c.style), k * 16, 0));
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
  $('hud').classList.remove('hidden');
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
  $('objective').classList.add('hidden');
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
  $('hud').classList.add('hidden');
  $('title').classList.remove('hidden');
  G.scene = 'title';
  G.busy = false;
  buildTitle();
}

// -------------------------------------------------------------
//  화면 크기
// -------------------------------------------------------------
function fit() {
  const w = Math.min(960, window.innerWidth - 16, (window.innerHeight - 90) * 4 / 3);
  document.documentElement.style.setProperty('--stage-w', w + 'px');
  document.documentElement.style.setProperty('--u', (w / 100) + 'px');
}
window.addEventListener('resize', fit);
fit();
applyCust();
buildTitle();
requestAnimationFrame(loop);
