'use strict';
// =============================================================
//  호러 연출 — 쾅 하고 흔들리는 화면, 번지는 핏자국
//  공포 이야기(구룡이문, 도시괴담)에서만 쓴다. 움직임 줄이기 설정이면 약하게.
// =============================================================
const FX_CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const horrorOn = () => !!S && (S.mode === 'school' || !S.mode);

// 낮고 둔한 타격음 (문을 두드리는 소리)
function fxThump(power = 1) {
  const ac = typeof audioCtx === 'function' ? audioCtx() : null;
  if (!ac) return;
  const t = ac.currentTime + 0.01;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.22);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9 * power, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.connect(g).connect(MASTER); o.start(t); o.stop(t + 0.4);
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), ng = ac.createGain();
  n.buffer = noiseBuf(ac); f.type = 'lowpass'; f.frequency.value = 900;
  ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.5 * power, t + 0.004); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  n.connect(f).connect(ng).connect(MASTER); n.start(t); n.stop(t + 0.15);
}

// 화면 흔들기 (power 1~3)
function shake(power = 1) {
  const ph = $('phone');
  if (!ph) return;
  ph.style.setProperty('--sh', (FX_CALM ? 1 : 2 + power * 3) + 'px');
  ph.classList.remove('fx-shake'); void ph.offsetWidth; ph.classList.add('fx-shake');
  clearTimeout(shake.t); shake.t = setTimeout(() => ph.classList.remove('fx-shake'), 360);
}

// 쾅쾅쾅: times번 두드리고, 글자를 화면에 찍는다. 끝나면 resolve
function bang(times = 3, word = '쾅') {
  const layer = $('fx-bang');
  return new Promise((resolve) => {
    let k = 0;
    const hit = () => {
      if (k >= times) { setTimeout(resolve, 260); return; }
      k++;
      shake(3);
      fxThump(1);
      if (layer) {
        layer.classList.remove('flash'); void layer.offsetWidth; layer.classList.add('flash');
        if (word) {
          const w = document.createElement('b');
          w.textContent = word + '!';
          w.style.left = (18 + Math.random() * 54) + '%';
          w.style.top = (18 + Math.random() * 50) + '%';
          w.style.setProperty('--rot', (Math.random() * 24 - 12) + 'deg');
          w.style.fontSize = (1 + k * 0.35) * 2.4 + 'em';
          layer.appendChild(w);
          setTimeout(() => w.remove(), 1300);
        }
      }
      setTimeout(hit, FX_CALM ? 520 : 380);
    };
    hit();
  });
}

// 핏자국: 몇 군데 튀고, 아래로 흘러내린 뒤 서서히 마른다
const BLOOD = { drops: [], raf: 0, t0: 0, fadeT: null };
function blood(amount = 1) {
  const cvb = $('fx-blood');
  if (!cvb) return;
  const W = cvb.width, H = cvb.height;
  const n = 1 + amount * 2;
  for (let s = 0; s < n; s++) {
    const cx = W * (0.08 + Math.random() * 0.84), cy = H * (0.05 + Math.random() * 0.6), r = 10 + Math.random() * 16 * amount;
    const blob = { x: cx, y: cy, r, dots: [], drips: [] };
    for (let i = 0; i < 10 + amount * 6; i++) {
      const a = Math.random() * Math.PI * 2, d = r * (1 + Math.random() * 2.4);
      blob.dots.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 1 + Math.random() * r * 0.22]);
    }
    for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) {
      blob.drips.push({ x: cx + (Math.random() - 0.5) * r * 1.4, w: 2 + Math.random() * 3, len: 30 + Math.random() * 120, sp: 0.6 + Math.random() * 1.2 });
    }
    BLOOD.drops.push(blob);
  }
  BLOOD.t0 = performance.now();
  cvb.classList.remove('dry'); cvb.classList.add('on');
  clearTimeout(BLOOD.fadeT);
  BLOOD.fadeT = setTimeout(() => {
    cvb.classList.add('dry');
    BLOOD.fadeT = setTimeout(() => { BLOOD.drops = []; cvb.classList.remove('on', 'dry'); cvb.getContext('2d').clearRect(0, 0, W, H); }, 1600);
  }, 3600);
  if (!BLOOD.raf) BLOOD.raf = requestAnimationFrame(drawBlood);
}
function drawBlood(now) {
  const cvb = $('fx-blood'), g = cvb.getContext('2d');
  const t = Math.min(1, (now - BLOOD.t0) / 1800);
  g.clearRect(0, 0, cvb.width, cvb.height);
  for (const b of BLOOD.drops) {
    g.fillStyle = '#5a0008';
    g.beginPath(); g.ellipse(b.x + 1, b.y + 2, b.r, b.r * 0.85, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8a0010';
    g.beginPath(); g.ellipse(b.x, b.y, b.r, b.r * 0.85, 0.3, 0, Math.PI * 2); g.fill();
    for (const [x, y, r] of b.dots) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    for (const d of b.drips) {
      const len = d.len * Math.min(1, t * d.sp + 0.1);
      g.fillRect(d.x - d.w / 2, b.y, d.w, len);
      g.beginPath(); g.arc(d.x, b.y + len, d.w * 0.9, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#c0182888';
    g.beginPath(); g.ellipse(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.35, b.r * 0.2, -0.5, 0, Math.PI * 2); g.fill();
  }
  BLOOD.raf = (BLOOD.drops.length && t < 1) ? requestAnimationFrame(drawBlood) : 0;
}
