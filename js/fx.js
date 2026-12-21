'use strict';
// =============================================================
//  괴담 연출 — 화면 떨림과 둔한 타격음만 쓴다 (글자·피 효과 없음)
//  도시괴담에서만 쓴다. 움직임 줄이기 설정이면 약하게.
// =============================================================
const FX_CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const horrorOn = () => !!S && S.mode === 'school';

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

// 문 두드림: 글자 없이 화면만 흔들고 둔한 소리를 낸다. 끝나면 resolve
function bang(times = 3) {
  return new Promise((resolve) => {
    let k = 0;
    const hit = () => {
      if (k >= times) { setTimeout(resolve, 260); return; }
      k++; shake(2); fxThump(0.9);
      setTimeout(hit, FX_CALM ? 520 : 380);
    };
    hit();
  });
}
