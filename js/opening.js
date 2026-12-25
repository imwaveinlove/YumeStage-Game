// =============================================================
//  도입부 (이야기마다 한 번): 한 글자씩 나오는 내레이션 → 이름이 적힌 봉투 → 펼쳐지는 편지
//  → 카드 뒤집기 → 짧은 내레이션 → 본편
//  화면 전체를 덮는 막(#opening)에서 진행한다. 탭·클릭·Enter/Space로 넘기고, 「건너뛰기」로 바로 본편.
// =============================================================
const OP = { el: null, key: null, resolve: null, timers: [], primary: null };

function opTheme(kind) {
  const A = esc(N(0)), B = esc(N(1));   // 이름은 직접 적은 글자라 HTML로 넣기 전에 이스케이프
  if (kind === 'idol') {
    return {
      cls: 'op-idol',
      bg: 'idol',
      before: [
        '12월. 연습실 거울 앞에서 보낸 한 해가 끝나 간다.',
        `${J(A, '과', '와')} ${B}. 데뷔한 지 1년, 아직은 이름보다 <em>「그 둘」</em>로 불리는 팀.`,
        '음악 방송 1위는 없었다. 대신 새벽 연습실 불은 한 번도 먼저 꺼진 적이 없었다.',
        `<span class="dim">${J(B, '은', '는')} 가끔 생각했다. 한 번이라도 좋으니, 둘이 끝까지 서 있는 무대를 보고 싶다고.</span>`,
        '그날 아침, 숙소 우편함에 반짝이는 봉투 하나가 꽂혀 있었다.',
        '보낸 곳은 <em>「드림 어워즈 운영위원회」</em>.',
      ],
      to: `${A} · ${B}`,
      seal: 'star',
      openBtn: '봉투를 연다',
      letterHead: '초 대 장',
      letter: [
        `${A}, ${B} 님께.`,
        '올해의 마지막 밤, 「드림 어워즈」 특별 무대에 두 분을 초대합니다.',
        '예선은 「몽환」, 준결승은 「청량」, 결승은 「카리스마」. 세 번의 무대 끝에 단 한 팀이 「올해의 무대」 트로피를 듭니다.',
      ],
      sign: '드림 어워즈 운영위원회',
      ps: `추신. 출연 카드를 함께 넣었습니다. 팀 이름 칸은 비워 두었어요. <b>두 분이 직접</b> 채워 주세요.`,
      cardBtn: '카드를 꺼낸다',
      flipBtn: '카드를 뒤집는다',
      takeBtn: '무대로 간다',
      cardCap: '참가 번호 7 · 팀 이름 미정',
      after: [
        '카드 뒷면 아래쪽에 작은 글씨가 적혀 있었다. <em>「무대 위에서는 둘이 한 사람처럼.」</em>',
        `${J(A, '이', '가')} 카드를 ${B}에게 내밀었다. ${J(B, '은', '는')} 대답 대신 손바닥을 마주 댔다.`,
        '12월 31일. 시상식장으로 가는 차 안에서, 둘은 한 번도 손을 놓지 않았다.',
      ],
    };
  }
  return {
    cls: 'op-school',
    bg: 'school',
    before: [
      '11월. 사흘째 이슬비가 그치지 않았다.',
      `방과 후 도서실. 도서부인 ${J(A, '은', '는')} 「폐기 예정」 딱지가 붙은 상자를 정리하고 있었다.`,
      '<span class="dim">창문에 빗물이 길게 흘러내렸다. 서고 안쪽은 형광등 하나가 자꾸 깜빡였다.</span>',
      '상자 맨 밑에, 초록 천으로 싼 두꺼운 책이 한 권 있었다.',
      '금박이 반쯤 벗겨진 표지. <em>「2006 졸업 앨범」</em>. 스무 해 전 졸업생들의 앨범이었다.',
    ],
    album: {
      year: '2006',
      openBtn: '앨범을 편다',
      turnBtn: '다음 장을 넘긴다',
      takeBtn: '사이에 끼워진 것을 꺼낸다',
    },
    cardBtn: '사이에 끼워진 것을 꺼낸다',
    flipBtn: '뒤집어 본다',
    takeBtn: '주머니에 넣는다',
    cardCap: '반쪽 명찰 · 3학년 7반 13번',
    after: [
      '대출 카드 뒷면에는 반으로 찢긴 명찰이 테이프로 붙어 있었다. 남은 글자는 <em>「한」</em> 하나.',
      '그 옆에 눌려 마른 붉은 꽃잎 한 장. 스무 해가 지났는데도 색이 바래지 않았다.',
      `다음 날 점심시간, ${J(A, '이', '가')} 앨범 이야기를 꺼내자 ${J(B, '은', '는')} 젓가락을 내려놓았다.`,
      `"…빈칸에 「미안해」? 그거, 우리 학교 7대 불가사의에 나오는 얘기랑 똑같은데."`,
    ],
  };
}

// ---------- 소리: 종이 바스락 (노이즈를 대역 통과시켜 쓸어내림) ----------
function opPaper(pitch = 1) {
  const ac = typeof audioCtx === 'function' ? audioCtx() : null;
  if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime, len = 0.45;
  const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.35);
  const src = ac.createBufferSource(); src.buffer = buf;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(2600 * pitch, t); bp.frequency.exponentialRampToValueAtTime(5200 * pitch, t + len);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(bp).connect(g).connect(ac.destination); src.start(t); src.stop(t + len + 0.02);
}

// ---------- 소리: 이슬비 (학교괴담 도입부 동안만. 배경음악을 끄면 나지 않는다) ----------
function opRain(on) {
  const ac = typeof audioCtx === 'function' ? audioCtx() : null;
  if (!ac) return;
  if (!on) { if (OP.rain) { const r = OP.rain; OP.rain = null; try { r.g.gain.setTargetAtTime(0, ac.currentTime, 0.3); setTimeout(() => r.src.stop(), 1500); } catch (e) {} } return; }
  if (OP.rain || (typeof bgmOn !== 'undefined' && !bgmOn)) return;
  const len = 3, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.002 ? 3 : 1);   // 가끔 굵은 빗방울
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
  const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.05, ac.currentTime, 1.2);
  src.connect(hp).connect(lp).connect(g).connect(ac.destination); src.start();
  OP.rain = { src, g };
}

// ---------- 배경: 꿈의 무대는 별빛과 내려오는 반짝이, 학교괴담은 먼지와 깜빡이는 형광등 ----------
function opBg(cv, kind) {
  const x = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const fit = () => { const r = cv.getBoundingClientRect(); cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr); };
  fit(); window.addEventListener('resize', fit);
  const R = seeded(kind === 'idol' ? 77 : 13);
  const P = [];
  for (let i = 0; i < (kind === 'idol' ? 90 : 70); i++) P.push({ x: R(), y: R(), r: R() * 1.2 + 0.4, s: R() * 0.5 + 0.2, d: R() * 6.28, c: R() });
  let alive = true;
  function draw(ts) {
    if (!alive || !cv.isConnected) { window.removeEventListener('resize', fit); return; }
    const t = ts / 1000, W = cv.width, H = cv.height;
    const g = x.createLinearGradient(0, 0, 0, H);
    if (kind === 'idol') { g.addColorStop(0, '#140d33'); g.addColorStop(0.6, '#2c1752'); g.addColorStop(1, '#4a1f5e'); }
    else { g.addColorStop(0, '#08080a'); g.addColorStop(0.7, '#0b0b0d'); g.addColorStop(1, '#121014'); }
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (kind === 'idol') {
      // 멀리서 흔들리는 조명 두 줄기
      for (let k = 0; k < 2; k++) {
        const a = Math.sin(t * 0.4 + k * 2) * 0.35 + (k ? 0.25 : -0.25);
        x.save(); x.translate(W * (k ? 0.82 : 0.18), H * 1.02); x.rotate(a);
        const lg = x.createLinearGradient(0, 0, 0, -H);
        lg.addColorStop(0, 'rgba(255,170,220,0.16)'); lg.addColorStop(1, 'rgba(255,170,220,0)');
        x.fillStyle = lg; x.beginPath(); x.moveTo(-8 * dpr, 0); x.lineTo(8 * dpr, 0); x.lineTo(70 * dpr, -H); x.lineTo(-70 * dpr, -H); x.fill(); x.restore();
      }
      for (const p of P) {
        p.y += p.s * 0.0009; if (p.y > 1.02) { p.y = -0.02; p.x = R(); }
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + p.d);
        x.fillStyle = p.c < 0.33 ? `rgba(255,214,110,${0.4 + tw * 0.6})` : p.c < 0.66 ? `rgba(255,150,210,${0.35 + tw * 0.6})` : `rgba(255,255,255,${0.3 + tw * 0.7})`;
        const s = Math.max(1, Math.round(p.r * dpr * (p.c > 0.8 ? 1.8 : 1)));
        const px = Math.round((p.x + Math.sin(t * 0.6 + p.d) * 0.01) * W), py = Math.round(p.y * H);
        x.fillRect(px, py, s, s);
        if (p.c > 0.85 && tw > 0.7) { x.fillRect(px - s * 2, py, s, s); x.fillRect(px + s * 2, py, s, s); x.fillRect(px, py - s * 2, s, s); x.fillRect(px, py + s * 2, s, s); }
      }
    } else {
      // 형광등 한 줄: 가끔 깜빡인다
      const fl = (Math.sin(t * 13) > 0.97 || (t % 7) < 0.12) ? 0.02 : 0.07;
      x.fillStyle = `rgba(220,230,255,${fl})`; x.fillRect(W * 0.2, H * 0.08, W * 0.6, 3 * dpr);
      const fg = x.createLinearGradient(0, H * 0.08, 0, H * 0.5);
      fg.addColorStop(0, `rgba(200,210,235,${fl * 0.8})`); fg.addColorStop(1, 'rgba(200,210,235,0)');
      x.fillStyle = fg; x.fillRect(W * 0.1, H * 0.08, W * 0.8, H * 0.42);
      // 창밖 이슬비: 가늘고 비스듬한 빗줄기
      x.strokeStyle = 'rgba(190,200,220,0.13)'; x.lineWidth = Math.max(1, dpr * 0.7);
      x.beginPath();
      for (let k = 0; k < 70; k++) {
        const rx = ((k * 97.13 + t * 40) % 1) , ry = ((k * 53.7 + t * (0.9 + (k % 5) * 0.12)) % 1);
        const px = rx * W * 1.2 - W * 0.1, py = ry * H;
        x.moveTo(px, py); x.lineTo(px - 4 * dpr, py + 18 * dpr);
      }
      x.stroke();
      for (const p of P) {
        p.y += p.s * 0.00025; p.x += Math.sin(t * 0.3 + p.d) * 0.00012; if (p.y > 1.02) { p.y = -0.02; p.x = R(); }
        x.fillStyle = `rgba(234,230,220,${0.08 + p.c * 0.22})`;
        const s = Math.max(1, Math.round(p.r * dpr));
        x.fillRect(Math.round(p.x * W), Math.round(p.y * H), s, s);
      }
    }
    const v = x.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.2, W / 2, H * 0.42, Math.max(W, H) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, kind === 'idol' ? 'rgba(10,4,24,0.7)' : 'rgba(0,0,0,0.85)');
    x.fillStyle = v; x.fillRect(0, 0, W, H);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return () => { alive = false; };
}

// ---------- 그림 (SVG) ----------
const opCorners = () => '<i class="op-ck a"></i><i class="op-ck b"></i><i class="op-ck c"></i><i class="op-ck d"></i>';
function opSeal(kind) {
  const half = (side) => {
    const clip = side === 'l' ? 'M0 0H26V52H0Z' : 'M26 0H52V52H26Z';
    const mark = kind === 'star'
      ? '<path d="M26 12l4 9 10 1-7.5 6.5 2.5 10L26 33l-9 5.5 2.5-10L12 22l10-1z" fill="var(--op-ink)" opacity=".9"/>'
      : '<path d="M26 13l11 4v9c0 7-5 11-11 14-6-3-11-7-11-14v-9z" fill="none" stroke="var(--op-ink)" stroke-width="2.4"/><text x="26" y="31" text-anchor="middle" font-size="9" fill="var(--op-ink)" font-family="Galmuri11,monospace">13</text>';
    return `<div class="op-hf ${side}"><svg viewBox="0 0 52 52"><defs><clipPath id="op-sc${side}"><path d="${clip}"/></clipPath></defs><g clip-path="url(#op-sc${side})">
      <circle cx="26" cy="26" r="23" fill="var(--op-seal)"/><circle cx="26" cy="26" r="18.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>${mark}</g></svg></div>`;
  };
  return `<div class="op-seal">${half('l')}${half('r')}</div>`;
}
function opEnvelope(to, seal) {
  const back = `<svg viewBox="0 0 300 200"><rect x="1" y="1" width="298" height="198" fill="var(--op-env2)" stroke="var(--op-line)" stroke-width="2"/></svg>`;
  const front = `<svg viewBox="0 0 300 200"><path d="M1 199V62L150 132 299 62V199Z" fill="var(--op-env)" stroke="var(--op-line)" stroke-width="2"/>
    <path d="M14 186V82M286 186V82" stroke="var(--op-acc)" stroke-width="1" opacity=".55"/></svg>`;
  const flap = `<svg viewBox="0 0 300 110" class="fr"><path d="M1 1H299L150 108Z" fill="var(--op-env)" stroke="var(--op-line)" stroke-width="2"/>
    ${Array.from({ length: 9 }, (_, k) => `<path d="M150 104L${30 + k * 30} 3" stroke="var(--op-acc)" stroke-width=".7" opacity=".35"/>`).join('')}</svg>
    <svg viewBox="0 0 300 110" class="bk"><path d="M1 1H299L150 108Z" fill="var(--op-env2)" stroke="var(--op-line)" stroke-width="2"/></svg>`;
  return `<div class="op-ebk">${back}</div>
    <div class="op-efr">${front}<div class="op-eaddr">${to}</div></div>
    <div class="op-efl"><div class="op-flap">${flap}</div>${opSeal(seal)}</div>`;
}
// 학교괴담 카드: 앞은 도서 대출 카드(마지막 줄 이름이 긁혀 있다), 뒤는 테이프로 붙인 반쪽 명찰과 마른 꽃잎
function opLoanCard() {
  const rows = [['06.03', '3-2', '김○○'], ['11.11', '졸업', '도○○'], ['26.11', '2-3', '']];
  let lines = '';
  for (let k = 0; k < 9; k++) lines += `<rect x="12" y="${62 + k * 12}" width="96" height="1" fill="#6a6458"/>`;
  const txt = rows.map((r, k) => `<text x="16" y="${71 + k * 12}" font-size="7" fill="#3a352c" font-family="Galmuri11,monospace">${r[0]}  ${r[1]}  ${r[2]}</text>`).join('');
  return `<svg viewBox="0 0 120 200"><rect x="1" y="1" width="118" height="198" fill="#d9d0bc" stroke="#e9e5db" stroke-width="2"/>
    <rect x="8" y="10" width="104" height="38" fill="none" stroke="#6a6458" stroke-width="1"/>
    <text x="60" y="24" text-anchor="middle" font-size="8" fill="#3a352c" font-family="Galmuri11,monospace">도서 대출 카드</text>
    <text x="60" y="39" text-anchor="middle" font-size="7" fill="#5a5448" font-family="Galmuri11,monospace">2006 졸업 앨범 · 서고</text>
    <text x="16" y="58" font-size="6" fill="#6a6458" font-family="Galmuri11,monospace">날짜   반    이름</text>${lines}${txt}
    <rect x="68" y="88" width="34" height="6" fill="#bfb5a0"/><rect x="70" y="90" width="30" height="1" fill="#8a8272"/><rect x="72" y="92" width="22" height="1" fill="#8a8272"/>
    <circle cx="88" cy="160" r="15" fill="none" stroke="#a8201f" stroke-width="2" opacity=".75"/>
    <text x="88" y="158" text-anchor="middle" font-size="6" fill="#a8201f" font-family="Galmuri11,monospace" opacity=".8">폐기</text>
    <text x="88" y="166" text-anchor="middle" font-size="5" fill="#a8201f" font-family="Galmuri11,monospace" opacity=".8">예정</text></svg>`;
}
function opNameTag() {
  return `<svg viewBox="0 0 120 200"><rect x="1" y="1" width="118" height="198" fill="#cfc6b2" stroke="#e9e5db" stroke-width="2"/>
    <rect x="22" y="58" width="76" height="12" fill="#efe8d0" opacity=".7" transform="rotate(-4 60 64)"/>
    <path d="M24 70H72L66 76L72 82L64 88L70 94H24Z" fill="#1d2a4a"/>
    <rect x="24" y="70" width="44" height="3" fill="#2c3d66"/>
    <text x="42" y="88" text-anchor="middle" font-size="15" fill="#f0ece0" font-family="Galmuri11,monospace">한</text>
    <rect x="18" y="92" width="64" height="11" fill="#efe8d0" opacity=".7" transform="rotate(5 50 97)"/>
    <path d="M78 128c6-10 18-10 20 0c-2 8-12 12-20 0z" fill="#b0262a"/><path d="M80 128c4-4 12-4 16 0" stroke="#e05050" stroke-width="1" fill="none"/>
    <path d="M88 136v18" stroke="#6a5a3a" stroke-width="1"/>
    <text x="60" y="182" text-anchor="middle" font-size="7" fill="#5a5448" font-family="Galmuri11,monospace">3학년 7반 13번</text></svg>`;
}
function opCardBack(kind) {
  if (kind === 'school') return opLoanCard();
  const motif = kind === 'idol'
    ? '<path d="M60 74l8 17 19 2-14 12 4 19-17-10-17 10 4-19-14-12 19-2z" fill="none" stroke="var(--op-acc)" stroke-width="2"/>'
    : '<path d="M60 76l22 8v18c0 14-10 22-22 28-12-6-22-14-22-28V84z" fill="none" stroke="var(--op-acc)" stroke-width="2"/>';
  let dots = '';
  for (let y = 22; y < 190; y += 14) for (let x = 16; x < 110; x += 14) dots += `<rect x="${x}" y="${y}" width="2" height="2" fill="var(--op-line)" opacity=".25"/>`;
  return `<svg viewBox="0 0 120 200"><rect x="1" y="1" width="118" height="198" fill="var(--op-card)" stroke="var(--op-line)" stroke-width="2"/>
    <rect x="6" y="6" width="108" height="188" fill="none" stroke="var(--op-acc)" stroke-width="1" opacity=".8"/>${dots}
    <rect x="34" y="62" width="52" height="76" fill="var(--op-card)"/>${motif}</svg>`;
}
function opCardFace(kind) {
  if (kind === 'school') return opNameTag();
  if (kind === 'idol') {
    // 트로피와 두 개의 별
    const px = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
    const G = 'var(--op-acc2)', P = 'var(--op-acc)', W = '#fff';
    const art = px(44, 70, 32, 6, G) + px(46, 76, 28, 14, G) + px(50, 90, 20, 8, G) + px(56, 98, 8, 12, G) + px(48, 110, 24, 6, G) + px(44, 116, 32, 8, G)
      + px(38, 74, 6, 4, G) + px(36, 78, 4, 8, G) + px(38, 86, 6, 4, G) + px(76, 74, 6, 4, G) + px(80, 78, 4, 8, G) + px(76, 86, 6, 4, G)
      + px(52, 78, 4, 8, W) + px(54, 120, 12, 2, '#a0782a')
      + px(24, 52, 4, 12, P) + px(20, 56, 12, 4, P) + px(92, 58, 4, 12, '#9ad0ff') + px(88, 62, 12, 4, '#9ad0ff')
      + px(30, 132, 60, 2, P) + px(40, 140, 40, 2, P);
    return `<svg viewBox="0 0 120 200"><rect x="1" y="1" width="118" height="198" fill="var(--op-card)" stroke="var(--op-line)" stroke-width="2"/>
      <rect x="6" y="6" width="108" height="188" fill="none" stroke="var(--op-acc)" stroke-width="1"/>
      <text x="60" y="26" text-anchor="middle" font-size="11" fill="#fff" font-family="Galmuri11,monospace" letter-spacing="2">No. 7</text>${art}
      <text x="60" y="160" text-anchor="middle" font-size="8" fill="var(--op-acc2)" font-family="Galmuri11,monospace">팀 이름  ________</text>
      <rect x="12" y="170" width="96" height="18" fill="var(--op-card)" stroke="#fff" stroke-width="1.5"/>
      <text x="60" y="183" text-anchor="middle" font-size="9" fill="#fff" font-family="Galmuri11,monospace" letter-spacing="1.5">DREAM AWARDS</text></svg>`;
  }
  // 학교괴담: 빈 책상과 의자, 뒤에 길쭉한 그림자
  const px = (x, y, w, h, c, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`;
  const B = 'var(--op-ink)';
  const art = px(70, 40, 10, 88, '#000', 0.9) + px(68, 38, 14, 10, '#000', 0.9)
    + px(30, 96, 56, 6, B) + px(34, 102, 4, 28, B) + px(78, 102, 4, 28, B) + px(36, 106, 44, 2, B, 0.4)
    + px(88, 104, 4, 26, B) + px(84, 108, 16, 4, B) + px(98, 90, 4, 40, B)
    + px(46, 90, 22, 6, '#e9e5db', 0.85) + px(48, 92, 4, 1, '#000') + px(54, 92, 10, 1, '#000');
  return `<svg viewBox="0 0 120 200"><rect x="1" y="1" width="118" height="198" fill="var(--op-card)" stroke="var(--op-line)" stroke-width="2"/>
    <rect x="6" y="6" width="108" height="188" fill="none" stroke="var(--op-acc)" stroke-width="1"/>
    <text x="60" y="26" text-anchor="middle" font-size="13" fill="#e9e5db" font-family="Georgia,serif" letter-spacing="3">XIII</text>${art}
    <text x="60" y="152" text-anchor="middle" font-size="8" fill="#a39c90" font-family="Galmuri11,monospace">이름 ______</text>
    <rect x="12" y="170" width="96" height="18" fill="var(--op-card)" stroke="#e9e5db" stroke-width="1.5"/>
    <text x="60" y="183" text-anchor="middle" font-size="9" fill="#e9e5db" font-family="Georgia,serif" letter-spacing="1.5">THE 13TH SEAT</text></svg>`;
}

// ---------- 진행 ----------
function opAt(ms, fn) { OP.timers.push(setTimeout(fn, ms)); }
function opClear() { OP.timers.forEach(clearTimeout); OP.timers = []; }
function opStage(html) {
  const st = OP.el.querySelector('.op-stage');
  st.innerHTML = html;
  return st;
}
function opButton(label, fn) {
  const b = OP.el.querySelector('.op-btn');
  b.textContent = label; b.classList.add('on');
  OP.primary = () => { if (!b.classList.contains('on')) return; b.classList.remove('on'); fn(); };
  b.onclick = (e) => { e.stopPropagation(); OP.primary(); };
}
function opHideButton() { OP.el.querySelector('.op-btn').classList.remove('on'); OP.primary = null; }

// 한 글자씩 나오는 내레이션. 탭하면 지금 줄을 다 보여 주고, 다 나온 뒤 탭하면 다음 줄
function opNarrate(lines) {
  return new Promise((done) => {
    const st = opStage(`<div class="op-nar"><div class="op-nbox">${opCorners()}<div class="op-ntext"></div><span class="op-nhint">▸</span></div></div>`);
    const tx = st.querySelector('.op-ntext'), ht = st.querySelector('.op-nhint');
    let i = 0, typing = false, timer = null;
    const partial = (html, n) => {
      let out = '', c = 0, k = 0;
      while (k < html.length && c < n) {
        if (html[k] === '<') { const j = html.indexOf('>', k); out += html.slice(k, j + 1); k = j + 1; continue; }
        out += html[k]; k++; c++;
      }
      const open = [], re = /<(\/?)([a-z]+)[^>]*>/g; let m;
      while ((m = re.exec(out))) { if (m[1]) open.pop(); else open.push(m[2]); }
      for (let q = open.length - 1; q >= 0; q--) out += `</${open[q]}>`;
      return out;
    };
    const type = (html) => {
      typing = true; ht.classList.remove('on'); tx.innerHTML = '';
      const plain = html.replace(/<[^>]+>/g, '').length;
      let n = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        n++;
        if (n >= plain) { clearInterval(timer); tx.innerHTML = html; typing = false; ht.classList.add('on'); return; }
        tx.innerHTML = partial(html, n);
      }, 32);
      OP.timers.push(timer);
    };
    const next = () => {
      if (typing) { clearInterval(timer); tx.innerHTML = lines[i - 1]; typing = false; ht.classList.add('on'); return; }
      if (i >= lines.length) { OP.primary = null; st.onclick = null; done(); return; }
      type(lines[i]); i++;
    };
    OP.primary = next;
    st.onclick = next;
    next();
  });
}

// 봉투가 열리고 편지가 올라와 펼쳐진다
function opLetter(T) {
  return new Promise((done) => {
    const body = `<div class="op-lbody"><div class="op-ih">${T.letterHead}</div>${T.letter.map((p) => `<p>${p}</p>`).join('')}
      <div class="op-sign">${esc(T.sign)}</div><div class="op-ps">${T.ps}</div></div>`;
    const frame = `<div class="op-cfrm">${opCorners()}</div>`;
    const st = opStage(`<div class="op-lstage">${opEnvelope(T.to, T.seal)}
      <div class="op-pwrap"><div class="op-paper fold">
        <div class="op-phalf op-pbot">${frame}${body}</div>
        <div class="op-phalf op-ptop"><div class="op-pface fr">${frame}${body}</div><div class="op-pface bk"></div></div>
        <div class="op-crease"></div>
      </div></div></div>`);
    const ebk = st.querySelector('.op-ebk'), efr = st.querySelector('.op-efr'), efl = st.querySelector('.op-efl');
    const pw = st.querySelector('.op-pwrap'), pp = st.querySelector('.op-paper');
    const er = ebk.getBoundingClientRect(), pr = pw.getBoundingClientRect();
    const S = (er.width * 0.8) / pr.width, qh = pr.height * S / 4, rise = er.height * 0.7;
    const set = (ty, sc, rot = 0) => { pw.style.transform = `translate(-50%,-50%) translateY(${ty}px) rotate(${rot}deg) scale(${sc})`; };
    pw.style.transition = 'none'; set(-qh + er.height * 0.05, S); pw.getBoundingClientRect();
    const finish = () => { opButton(T.cardBtn, done); };
    const skip = () => {
      opClear();
      [ebk, efr, efl].forEach((e) => e.classList.add('open', 'gone')); efl.classList.add('back');
      pw.classList.add('up'); pp.classList.remove('fold'); pp.classList.add('show');
      pw.style.transition = 'transform .45s'; set(0, 1);
      finish();
    };
    const run = () => {
      opPaper();
      [ebk, efr, efl].forEach((e) => e.classList.add('open'));
      OP.primary = skip;                                    // 연출 중에 누르면 바로 다 펼친다
      opAt(520, () => efl.classList.add('back'));
      opAt(960, () => { pw.style.transition = 'transform 1.35s cubic-bezier(.3,0,.2,1)'; set(-qh - rise, S, -1.2); });
      opAt(2400, () => { [ebk, efr, efl].forEach((e) => e.classList.add('gone')); pw.classList.add('up'); });
      opAt(3150, () => { opPaper(1.08); pp.classList.remove('fold'); });
      opAt(3200, () => { pw.style.transition = 'transform 1s cubic-bezier(.4,0,.2,1)'; set(-rise, S, -1.2); });
      opAt(4300, () => { pw.style.transition = 'transform 1.1s cubic-bezier(.38,0,.18,1)'; set(0, 1); });
      opAt(4950, () => { pp.classList.add('show'); if (T.cls === 'op-idol' && typeof sfx === 'function') sfx('sparkle', 0.6); });
      opAt(5450, finish);
    };
    opButton(T.openBtn, run);
  });
}

// 학교괴담: 졸업 앨범을 펴고 한 장 넘긴다
function opAlbum(T) {
  return new Promise((done) => {
    const L = T.album;
    // 3학년 7반 단체 사진 칸 (4×4). 13번 칸만 비어 있다
    let grid = '';
    for (let k = 0; k < 16; k++) {
      const x = 14 + (k % 4) * 44, y = 44 + Math.floor(k / 4) * 50;
      if (k === 12) {
        grid += `<rect x="${x}" y="${y}" width="36" height="40" fill="#e7e1d1" stroke="#8a8272" stroke-dasharray="2 2"/><text x="${x + 18}" y="${y + 47}" text-anchor="middle" font-size="5.5" fill="#8a8272" font-family="Galmuri11,monospace">13 ▒▒▒</text>`;
      } else {
        const hair = ['#2a2420', '#3a2c22', '#1c1a1a'][k % 3];
        grid += `<rect x="${x}" y="${y}" width="36" height="40" fill="#b9b2a2"/><rect x="${x + 11}" y="${y + 8}" width="14" height="14" fill="#d8c6aa"/><rect x="${x + 10}" y="${y + 5}" width="16" height="6" fill="${hair}"/><rect x="${x + 6}" y="${y + 24}" width="24" height="16" fill="#3a4258"/><text x="${x + 18}" y="${y + 47}" text-anchor="middle" font-size="5.5" fill="#5a5448" font-family="Galmuri11,monospace">${k + 1}</text>`;
      }
    }
    const pageA = `<svg viewBox="0 0 200 260"><rect width="200" height="260" fill="#eee8d8"/><text x="100" y="26" text-anchor="middle" font-size="9" fill="#3a352c" font-family="Galmuri11,monospace">3학년 7반</text>${grid}</svg>`;
    const pageAback = `<svg viewBox="0 0 200 260"><rect width="200" height="260" fill="#e9e2cf"/>
      <path d="M0 0H200V260H0Z" fill="url(#op-stain)" opacity=".5"/><defs><radialGradient id="op-stain" cx=".7" cy=".3" r=".6"><stop offset="0" stop-color="#cbbf9e"/><stop offset="1" stop-color="#e9e2cf" stop-opacity="0"/></radialGradient></defs>
      <text x="100" y="140" text-anchor="middle" font-size="9" fill="#6a645a" font-family="Galmuri11,monospace" opacity=".8">미안해</text></svg>`;
    const pageB = `<svg viewBox="0 0 200 260"><rect width="200" height="260" fill="#eee8d8"/><text x="100" y="26" text-anchor="middle" font-size="9" fill="#3a352c" font-family="Galmuri11,monospace">3학년 8반</text>
      ${Array.from({ length: 16 }, (_, k) => `<rect x="${14 + (k % 4) * 44}" y="${44 + Math.floor(k / 4) * 50}" width="36" height="40" fill="#c4bdad"/>`).join('')}</svg>`;
    const inside = `<svg viewBox="0 0 200 260"><rect width="200" height="260" fill="#25352a"/><rect x="10" y="10" width="180" height="240" fill="#e9e2cf"/>
      <text x="100" y="110" text-anchor="middle" font-size="11" fill="#3a352c" font-family="Galmuri11,monospace">졸업을 축하합니다</text>
      <text x="100" y="128" text-anchor="middle" font-size="7" fill="#6a645a" font-family="Galmuri11,monospace">2006. 2.</text>
      <circle cx="150" cy="210" r="16" fill="none" stroke="#a8201f" stroke-width="2" opacity=".7"/><text x="150" y="213" text-anchor="middle" font-size="7" fill="#a8201f" font-family="Galmuri11,monospace" opacity=".75">폐기</text></svg>`;
    const cover = `<svg viewBox="0 0 200 260"><rect width="200" height="260" fill="#2b4231"/><rect x="8" y="8" width="184" height="244" fill="none" stroke="#c9a85a" stroke-width="1.5" opacity=".7"/>
      <rect x="0" y="0" width="10" height="260" fill="#1f3024"/>
      <text x="100" y="112" text-anchor="middle" font-size="22" fill="#c9a85a" font-family="Georgia,serif" opacity=".85">${L.year}</text>
      <text x="100" y="136" text-anchor="middle" font-size="10" fill="#c9a85a" font-family="Galmuri11,monospace" opacity=".7">졸 업 앨 범</text>
      <rect x="60" y="150" width="34" height="3" fill="#2b4231"/><rect x="120" y="96" width="30" height="4" fill="#2b4231"/></svg>`;
    const st = opStage(`<div class="op-book"><div class="op-bpage base">${pageB}</div>
      <div class="op-leaf a"><div class="f">${pageA}</div><div class="b">${pageAback}</div></div>
      <div class="op-leaf cover"><div class="f">${cover}</div><div class="b">${inside}</div></div></div>`);
    const book = st.querySelector('.op-book'), cov = st.querySelector('.op-leaf.cover'), la = st.querySelector('.op-leaf.a');
    const toEnd = () => { book.classList.add('open'); cov.classList.add('turn'); la.classList.add('turn'); opButton(L.takeBtn, done); };
    opButton(L.openBtn, () => {
      opPaper(0.7); book.classList.add('open'); cov.classList.add('turn');
      OP.primary = () => { opClear(); toEnd(); };
      opAt(1300, () => opButton(L.turnBtn, () => {
        opPaper(1); la.classList.add('turn');
        OP.primary = () => { opClear(); toEnd(); };
        opAt(1200, () => opButton(L.takeBtn, done));
      }));
    });
  });
}

// 카드 한 장을 뒤집는다
function opCard(T, kind) {
  return new Promise((done) => {
    const st = opStage(`<div class="op-cen"><div class="op-tarot op-fadein"><div class="op-tflip">
      <div>${opCardBack(kind)}</div><div class="bk">${opCardFace(kind)}</div></div></div>
      <div class="op-tcap">${esc(T.cardCap)}</div></div>`);
    const tf = st.querySelector('.op-tflip'), tc = st.querySelector('.op-tcap');
    opButton(T.flipBtn, () => {
      tf.classList.add('on'); opPaper(1.3);
      if (kind === 'idol' && typeof sfx === 'function') opAt(450, () => sfx('sparkle', 0.8));
      opAt(800, () => { tc.classList.add('on'); opButton(T.takeBtn, done); });
    });
  });
}

function opClose() {
  opClear();
  if (!(typeof S !== 'undefined' && S && S.mode === 'school')) opRain(false);   // 학교괴담은 본편에서도 비가 이어진다
  window.removeEventListener('keydown', OP.key, true);
  const el = OP.el; OP.el = null; OP.primary = null;
  if (!el) return;
  el.classList.add('out');
  setTimeout(() => el.remove(), 700);
  const r = OP.resolve; OP.resolve = null;
  if (r) r();
}

// kind: 'idol' | 'school'. 본편을 시작하기 전에 await 한다
function opening(kind) {
  return new Promise(async (resolve) => {
    const T = opTheme(kind);
    const el = document.createElement('div');
    el.id = 'opening'; el.className = T.cls;
    el.innerHTML = `<canvas class="op-bg"></canvas><div class="op-stage"></div>
      <button class="op-btn"></button><button class="op-home">◂ 타이틀</button><button class="op-skip">건너뛰기 ▸▸</button>`;
    document.body.appendChild(el);
    OP.el = el; OP.resolve = resolve;
    opBg(el.querySelector('.op-bg'), T.bg);
    if (kind === 'school') opRain(true);
    el.querySelector('.op-skip').onclick = (e) => { e.stopPropagation(); opClose(); };
    el.querySelector('.op-home').onclick = (e) => { e.stopPropagation(); doQuit(); };   // 아직 진행한 것이 없어 확인 없이 나간다
    OP.key = (e) => {
      if (!OP.el) return;
      e.stopImmediatePropagation();
      if (['Enter', 'NumpadEnter', 'Space', 'KeyF', 'KeyG', 'KeyZ', 'Slash', 'ArrowRight', 'ArrowDown'].includes(e.code)) {
        e.preventDefault(); if (OP.primary) OP.primary();
      } else if (e.code === 'Escape') { e.preventDefault(); opClose(); }
    };
    window.addEventListener('keydown', OP.key, true);
    const alive = () => OP.el === el;
    await opNarrate(T.before); if (!alive()) return;
    if (T.album) await opAlbum(T); else await opLetter(T);
    if (!alive()) return;
    await opCard(T, kind); if (!alive()) return;
    await opNarrate(T.after); if (!alive()) return;
    opClose();
  });
}
