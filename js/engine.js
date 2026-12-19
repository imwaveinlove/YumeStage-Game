'use strict';
// =============================================================
//  엔진: 입력 / 이동 / 렌더링 / 대화 UI / 시간·생존 시스템
// =============================================================

const TS = 16, MW = 20, MH = 15, SCALE = 3, SPEED = 2;
const DAY_LEN = 360, DUSK = 130, NIGHT = 220;
const SAVE_KEY = 'kowloon2p_save_v1';
const SEEN_KEY = 'kowloon2p_endings_v1';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const darkCv = makeCanvas(MW * TS, MH * TS);
const dctx = darkCv.getContext('2d');

let S = null;          // 게임 상태
let players = [];
let mobs = [];
const G = {
  scene: 'title', mapId: 'alley', busy: false, frame: 0,
  trans: null, pendingEnding: null, plateOn: false, prevPlate: false,
};

const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WALK = new Set(['.', ',', '~', 'D', 'E', 'O', 'A', 'R', 'r', 'M']);

function newState() {
  return {
    day: 1, time: 0, food: 4, coins: 5, trust: 50, corr: [0, 0],
    tablets: { aran: false, mahjong: false, paper: false, hong: false },
    items: { shoe: false, charm: false, pass: false },
    flags: {}, taint: 0, hongAff: 0, coinsTaken: {}, purified: false,
  };
}
const isNight = () => S && S.time >= NIGHT;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// -------------------------------------------------------------
//  상태 변경
// -------------------------------------------------------------
function addCorr(i, n) {
  S.corr[i] = clamp(S.corr[i] + n, 0, 100);
  if (S.corr[i] >= 100) setEnding('dead', { cause: 'kaii', who: i });
  updateHUD();
}
function addTrust(n) { S.trust = clamp(S.trust + n, 0, 100); updateHUD(); }
function setEnding(id, info = {}) { if (!G.pendingEnding) G.pendingEnding = { id, info }; }

function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
}
function loadSave() {
  try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
}
function seenEndings() {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}'); } catch (e) { return {}; }
}
function markSeen(id) {
  const s = seenEndings(); s[id] = true;
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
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
function passable(x, y) {
  const ch = tileAt(x, y);
  if (ch === 'K') { if (!G.plateOn) return false; }
  else if (!WALK.has(ch)) return false;
  return !npcAt(x, y);
}

function mkPlayer(i, x, y) {
  return { i, x, y, fx: x * TS, fy: y * TS, tx: x, ty: y, dir: 'down', moving: false, anim: 0, hurtCd: 0 };
}

function enterMap(id, arr) {
  G.mapId = id;
  players.forEach((pl, i) => {
    pl.x = pl.tx = arr[i][0]; pl.y = pl.ty = arr[i][1];
    pl.fx = pl.x * TS; pl.fy = pl.y * TS; pl.moving = false;
  });
  spawnMobs();
  updateHUD();
}

function placeAtBeds() {
  enterMap('room', [[5, 6], [6, 6]]);
  players.forEach((pl) => { pl.dir = 'down'; });
}

// -------------------------------------------------------------
//  입력
// -------------------------------------------------------------
const KEYMAP = {
  KeyW: [0, 'up'], KeyS: [0, 'down'], KeyA: [0, 'left'], KeyD: [0, 'right'], KeyF: [0, 'act'], KeyG: [0, 'act'],
  ArrowUp: [1, 'up'], ArrowDown: [1, 'down'], ArrowLeft: [1, 'left'], ArrowRight: [1, 'right'],
  Enter: [1, 'act'], NumpadEnter: [1, 'act'], Slash: [1, 'act'], Numpad0: [1, 'act'],
};
const dirStack = [[], []];

document.addEventListener('keydown', (e) => {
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

function onPress(p, a) {
  if (G.scene === 'title') return titleInput(p, a);
  if (G.scene === 'ending') return endingInput(p, a);
  if (dlg) { dlg.input(p, a); return; }
  if (G.scene === 'game' && !G.busy && !G.trans && a === 'act') interact(p);
}

// -------------------------------------------------------------
//  대화 UI (Promise 기반)
// -------------------------------------------------------------
const D = {
  box: document.getElementById('dialog'),
  name: document.getElementById('dlg-name'),
  text: document.getElementById('dlg-text'),
  choices: document.getElementById('dlg-choices'),
  next: document.getElementById('dlg-next'),
};
let dlg = null;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function showDialog() { D.box.classList.remove('hidden'); }
function hideDialog() { D.box.classList.add('hidden'); D.choices.innerHTML = ''; dlg = null; }

function say(name, text, opt = {}) {
  if (G.pendingEnding) return Promise.resolve();
  return new Promise((resolve) => {
    showDialog();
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
    const iv = setInterval(() => {
      i += 1;
      span.textContent = text.slice(0, i);
      if (i >= text.length) finish();
    }, opt.kaii ? 40 : 24);
    dlg = {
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

// 한 사람이 고르는 선택지
function choose(options, p, prompt) {
  if (G.pendingEnding) return Promise.resolve(-1);
  return new Promise((resolve) => {
    showDialog();
    D.next.style.visibility = 'hidden';
    let idx = 0;
    const render = () => {
      D.choices.innerHTML =
        `<div class="ch-head" style="color:${PCOL[p]}">▶ ${N(p)}의 선택${prompt ? ' — ' + esc(prompt) : ''}  (${p === 0 ? 'W/S · F' : '↑/↓ · Enter'})</div>` +
        options.map((o, k) =>
          `<div class="opt ${k === idx ? 'sel' : ''}"><span class="${p === 0 ? 'c1' : 'c2'}">${k === idx ? '▶' : ''}</span><span class="txt">${esc(o)}</span></div>`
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

// 두 사람이 각자 고르는 선택지 — [하진의 선택, 서우의 선택]
function joint(options, prompt) {
  if (G.pendingEnding) return Promise.resolve([-1, -1]);
  return new Promise((resolve) => {
    showDialog();
    D.next.style.visibility = 'hidden';
    const idx = [0, 0], lock = [false, false];
    const render = () => {
      const st = (p) => (lock[p] ? '✔ 결정' : '고르는 중…');
      D.choices.innerHTML =
        `<div class="ch-head">◆ 함께 선택${prompt ? ' — ' + esc(prompt) : ''}<br>` +
        `<span class="k1">하진 [W/S · F] ${st(0)}</span>　<span class="k2">서우 [↑/↓ · Enter] ${st(1)}</span></div>` +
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
          setTimeout(() => { dlg = null; D.choices.innerHTML = ''; resolve([idx[0], idx[1]]); }, 450);
          dlg = { input() {} };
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
  finally { hideDialog(); G.busy = false; updateHUD(); }
}

let toastTimer = null;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// -------------------------------------------------------------
//  상호작용
// -------------------------------------------------------------
const TILE_ACTS = {
  B: 'bed', T: 'table', H: 'shrine', K: 'backdoor', G: 'gateBars', '=': 'neon', S: 'stall', W: 'water',
};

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
  if (hch === 'A') return runScript(Story.altar, p);
  if (hch === 'R') return runScript(Story.burner, p);
  if (fch === 'H' && G.mapId === 'rooftop') return runScript(Story.statue, p);
  if (fch === 'S' && G.mapId !== 'alley') return;
  if (fch === 'K' && G.plateOn) return;
  const act = TILE_ACTS[fch];
  if (act) return runScript(Story[act], p, fch, fx, fy);
}

// -------------------------------------------------------------
//  이동 / 시간 / 괴이
// -------------------------------------------------------------
function heldDir(p) { const st = dirStack[p]; return st.length ? st[st.length - 1] : null; }

function updatePlayer(pl) {
  if (pl.moving) {
    const tx = pl.tx * TS, ty = pl.ty * TS;
    pl.fx += Math.sign(tx - pl.fx) * Math.min(SPEED, Math.abs(tx - pl.fx));
    pl.fy += Math.sign(ty - pl.fy) * Math.min(SPEED, Math.abs(ty - pl.fy));
    pl.anim++;
    if (pl.fx === tx && pl.fy === ty) {
      pl.moving = false; pl.x = pl.tx; pl.y = pl.ty;
      onStep(pl);
    }
    return;
  }
  const dir = heldDir(pl.i);
  if (!dir) return;
  pl.dir = dir;
  const [dx, dy] = DIRV[dir];
  if (passable(pl.x + dx, pl.y + dy)) { pl.moving = true; pl.tx = pl.x + dx; pl.ty = pl.y + dy; }
}

function onStep(pl) {
  if (G.trans) return;
  S.time++;
  const m = curMap();
  const c = (m.coins || []).find((c) => c.x === pl.x && c.y === pl.y);
  if (c) {
    const key = G.mapId + ':' + c.x + ',' + c.y;
    if (!S.coinsTaken[key]) { S.coinsTaken[key] = true; S.coins += c.v; toast(`${N(pl.i)}: 동전 +${c.v}`); }
  }
  const ex = (m.exits || []).find((e) => e.x === pl.x && e.y === pl.y);
  if (ex) { G.trans = { t: 0, to: ex.to, arr: ex.arr }; updateHUD(); return; }
  if (S.time === DUSK) toast('해가 기울기 시작했다…');
  if (S.time === NIGHT) { toast('밤이 찾아왔다. 괴이들이 거리로 나온다…'); spawnMobs(); }
  if (S.time >= DAY_LEN && !G.busy) runScript(Story.midnight);
  updateHUD();
}

function spawnMobs() {
  mobs = [];
  if (!S || !isNight()) return;
  const n = curMap().mobs || 0;
  for (let i = 0; i < n; i++) { const m = newMob(); if (m) mobs.push(m); }
}
function mobCanEnter(x, y) {
  const ch = tileAt(x, y);
  return WALK.has(ch) && !'DEO'.includes(ch) && !npcAt(x, y);
}
function newMob() {
  for (let t = 0; t < 300; t++) {
    const x = 1 + Math.floor(Math.random() * (MW - 2)), y = 1 + Math.floor(Math.random() * (MH - 2));
    if (!mobCanEnter(x, y)) continue;
    if (players.some((pl) => Math.abs(pl.x - x) + Math.abs(pl.y - y) < 7)) continue;
    return { x, y, fx: x * TS, fy: y * TS, tx: x, ty: y, moving: false, cd: 30 + Math.random() * 40 };
  }
  return null;
}
function updateMobs() {
  for (const m of mobs) {
    if (m.moving) {
      const tx = m.tx * TS, ty = m.ty * TS;
      m.fx += Math.sign(tx - m.fx); m.fy += Math.sign(ty - m.fy);
      if (m.fx === tx && m.fy === ty) { m.moving = false; m.x = m.tx; m.y = m.ty; }
      continue;
    }
    if (--m.cd > 0) continue;
    m.cd = 10 + Math.random() * 22;
    let target = players[0];
    if (Math.abs(players[1].x - m.x) + Math.abs(players[1].y - m.y) < Math.abs(players[0].x - m.x) + Math.abs(players[0].y - m.y)) target = players[1];
    let opts = [];
    if (Math.random() < 0.7) {
      if (target.x !== m.x) opts.push([Math.sign(target.x - m.x), 0]);
      if (target.y !== m.y) opts.push([0, Math.sign(target.y - m.y)]);
    }
    if (!opts.length) opts = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const [dx, dy] = opts[Math.floor(Math.random() * opts.length)];
    if (mobCanEnter(m.x + dx, m.y + dy)) { m.moving = true; m.tx = m.x + dx; m.ty = m.y + dy; }
  }
  // 충돌
  for (const m of mobs) {
    for (const pl of players) {
      if (pl.hurtCd > 0) continue;
      if (Math.abs(m.fx - pl.fx) < 10 && Math.abs(m.fy - pl.fy) < 10) {
        pl.hurtCd = 100;
        addCorr(pl.i, 12);
        toast(`${J(N(pl.i), '이', '가')} 그림자에 닿았다! 침식 +12`);
        const nm = newMob();
        if (nm) Object.assign(m, nm);
      }
    }
  }
}

// -------------------------------------------------------------
//  메인 루프
// -------------------------------------------------------------
function update() {
  if (G.trans) {
    G.trans.t++;
    if (G.trans.t === 14) enterMap(G.trans.to, G.trans.arr);
    if (G.trans.t >= 28) G.trans = null;
    return;
  }
  if (G.pendingEnding && !G.busy) { showEnding(); return; }
  G.plateOn = players.some((pl) => tileAt(pl.x, pl.y) === 'R');
  if (G.plateOn && !G.prevPlate && G.mapId === 'teahouse') toast('철컥 — 어딘가의 문이 열리는 소리가 났다.');
  G.prevPlate = G.plateOn;
  players.forEach((pl) => { if (pl.hurtCd > 0) pl.hurtCd--; });
  if (G.busy) return;
  players.forEach(updatePlayer);
  updateMobs();
}

function loop() {
  G.frame++;
  if (G.scene === 'game') update();
  render();
  requestAnimationFrame(loop);
}

// -------------------------------------------------------------
//  렌더링
// -------------------------------------------------------------
function darkness() {
  const m = curMap(), t = S.time;
  let a;
  if (t < DUSK) a = 0.05;
  else if (t < NIGHT) a = 0.05 + ((t - DUSK) / (NIGHT - DUSK)) * 0.4;
  else a = 0.45 + Math.min(1, (t - NIGHT) / 90) * 0.33;
  if (m.indoor) a *= 0.55;
  if (m.dark) a = Math.max(a, 0.6);
  return a;
}

function render() {
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const m = curMap();
  const f = Math.floor(G.frame / 24) % 2;

  // 타일
  for (let y = 0; y < MH; y++) {
    const row = m.rows[y];
    for (let x = 0; x < MW; x++) {
      const ch = row[x] || ' ';
      const v = (x * 7 + y * 13) % 3;
      let st = false;
      if (ch === 'K') st = G.plateOn;
      if (ch === 'R') st = players.some((pl) => pl.x === x && pl.y === y);
      ctx.drawImage(getTile(ch, v, ANIM_TILES.has(ch) ? f : 0, st), x * TS, y * TS);
    }
  }

  // 동전 / 아이템
  const bob = Math.round(Math.sin(G.frame / 12) * 1.5);
  if (G.scene !== 'title') {
    for (const c of m.coins || []) {
      if (!S.coinsTaken[G.mapId + ':' + c.x + ',' + c.y]) ctx.drawImage(getItemIcon('coin'), c.x * TS, c.y * TS + bob);
    }
    for (const it of m.items || []) {
      if (!it.cond()) continue;
      ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(G.frame / 20));
      ctx.fillStyle = '#ffe08a';
      ctx.fillRect(it.x * TS + 6, it.y * TS + 14, 4, 1);
      ctx.globalAlpha = 1;
      ctx.drawImage(getItemIcon(it.icon), it.x * TS, it.y * TS - 2 + bob);
    }
  }

  // 캐릭터 (y 정렬)
  const ents = [];
  for (const n of visibleNpcs()) {
    ents.push({ y: n.y * TS, draw: () => {
      const img = n.spr === 'human' ? getHumanSprite(n.pal, 'down') : getSprite(n.spr, n.pal, false);
      const oy = n.float || n.spr === 'umbrella' || n.spr === 'gate' ? Math.round(Math.sin(G.frame / 18 + n.x) * 1.5) : 0;
      ctx.drawImage(img, n.x * TS, n.y * TS - 2 + oy);
    } });
  }
  if (G.scene !== 'title') {
    for (const pl of players) {
      ents.push({ y: pl.fy + 0.5, draw: () => drawPlayer(pl) });
    }
    for (const mb of mobs) {
      ents.push({ y: mb.fy, draw: () => {
        ctx.globalAlpha = 0.75 + 0.25 * Math.sin(G.frame / 6);
        ctx.drawImage(getSprite('shadow', 'shadow', false), mb.fx, mb.fy - 2 + Math.round(Math.sin(G.frame / 8) * 2));
        ctx.globalAlpha = 1;
      } });
    }
  }
  ents.sort((a, b) => a.y - b.y).forEach((e) => e.draw());

  drawDarkness(m, f);
  drawCorruptionFx();

  // 맵 전환 페이드
  if (G.trans) {
    const t = G.trans.t;
    ctx.fillStyle = `rgba(0,0,0,${t < 14 ? t / 14 : (28 - t) / 14})`;
    ctx.fillRect(0, 0, MW * TS, MH * TS);
  }
}

function drawPlayer(pl) {
  const pal = (pl.i === 0 ? 'p1' : 'p2') + (S.corr[pl.i] >= 50 ? 'x' : '');
  const img = getHumanSprite(pal, pl.dir);
  let ox = 0, oy = 0;
  if (pl.moving && Math.floor(pl.anim / 4) % 2) oy = -1;
  if (S.corr[pl.i] >= 75 && Math.random() < 0.08) ox = Math.random() < 0.5 ? -1 : 1;
  if (pl.hurtCd > 0 && Math.floor(pl.hurtCd / 4) % 2) ctx.globalAlpha = 0.4;
  if (S.corr[pl.i] >= 50) {
    ctx.fillStyle = `rgba(160,20,80,${0.15 + 0.1 * Math.sin(G.frame / 10)})`;
    ctx.fillRect(pl.fx + 2, pl.fy + 12, 12, 4);
  }
  ctx.drawImage(img, Math.round(pl.fx) + ox, Math.round(pl.fy) - 3 + oy);
  ctx.globalAlpha = 1;
  // 머리 위 표식
  ctx.fillStyle = PCOL[pl.i];
  const mx = Math.round(pl.fx) + 7, my = Math.round(pl.fy) - 6 + (Math.floor(G.frame / 20) % 2);
  ctx.fillRect(mx - 1, my, 3, 1);
  ctx.fillRect(mx, my + 1, 1, 1);
}

const LIGHT_TILES = { L: ['rgba(255,60,40,', 30], '=': ['rgba(255,60,160,', 26], G: ['rgba(255,250,200,', 34], A: ['rgba(255,30,30,', 16], R: ['rgba(255,200,100,', 18], H: ['rgba(255,80,40,', 14] };

function drawDarkness(m) {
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
  if (G.scene !== 'title') for (const pl of players) hole(pl.fx + 8, pl.fy + 6, 46 * flick);
  ctx.drawImage(darkCv, 0, 0);
  // 색 조명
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
  if (G.scene !== 'game') return;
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
    const y = Math.floor(Math.random() * H);
    ctx.fillRect(0, y, W, 1 + Math.floor(Math.random() * 3));
  }
}

// -------------------------------------------------------------
//  HUD
// -------------------------------------------------------------
const $ = (id) => document.getElementById(id);
function updateHUD() {
  if (!S || G.scene !== 'game') return;
  $('hud-day').textContent = `${S.day}일째 · ${curMap().name}`;
  $('hud-time').textContent = S.time < DUSK ? '☀ 낮' : S.time < NIGHT ? '◐ 해질녘' : '☾ 밤';
  $('hud-food').textContent = S.food;
  $('hud-coin').textContent = S.coins;
  $('hud-trust').textContent = '♥' + S.trust;
  $('hud-tab').textContent = tabletCount() + '/4';
  const it = [];
  if (S.items.shoe) it.push('빨간구두');
  if (S.items.charm) it.push('귀이부');
  if (S.items.pass) it.push('통행증');
  $('hud-items').textContent = it.join(' · ');
  for (let i = 0; i < 2; i++) {
    $('cb' + i).style.width = S.corr[i] + '%';
    $('cv' + i).textContent = S.corr[i];
  }
}

// -------------------------------------------------------------
//  타이틀 / 엔딩
// -------------------------------------------------------------
const T = { idx: 0, items: [], gallery: false };
function buildTitle() {
  S = newState(); S.time = NIGHT + 90;   // 타이틀 배경용 (밤의 골목)
  G.mapId = 'alley';
  players = []; mobs = [];
  T.items = [['처음부터', 'new']];
  if (loadSave()) T.items.push(['이어하기', 'continue']);
  T.items.push(['엔딩 목록', 'gallery']);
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
    const id = T.items[T.idx][1];
    if (id === 'gallery') T.gallery = true;
    else return startGame(id === 'continue');
  }
  renderTitle();
}

function startGame(cont) {
  S = cont ? Object.assign(newState(), loadSave()) : newState();
  players = [mkPlayer(0, 8, 7), mkPlayer(1, 11, 7)];
  G.pendingEnding = null; G.trans = null; G.busy = false;
  G.scene = 'game';
  $('title').classList.add('hidden');
  $('hud').classList.remove('hidden');
  if (cont) {
    placeAtBeds();
    runScript(async () => { await narr(`— ${S.day}일째 아침 —\n302호의 침대에서 눈을 떴다.`); });
  } else {
    enterMap('room', [[8, 7], [11, 7]]);
    runScript(Story.intro);
  }
  updateHUD();
}

const E = { lines: 0, ready: false, timer: null };
function showEnding() {
  const { id, info } = G.pendingEnding;
  G.pendingEnding = null;
  G.scene = 'ending';
  hideDialog();
  markSeen(id);
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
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

buildTitle();
requestAnimationFrame(loop);
