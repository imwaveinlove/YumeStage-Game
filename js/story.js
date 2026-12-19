'use strict';
// =============================================================
//  스토리 / 대화 / 엔딩
//  (say, narr, kaii, choose, joint 등은 engine.js에서 정의)
// =============================================================

const NAMES = ['하진', '서우'];
const PCOL = ['#ff6a6a', '#6ab4ff'];
const NPC_COL = {
  '홍마마': '#ff4a6a', '아랑': '#e8e8ff', '진 도사': '#ffd870',
  '신문팔이': '#d8d0b8', '마작 괴이': '#5ad88a', '만두 괴이': '#e8c070',
  '얼굴 없는 할머니': '#9ab8e8', '문지기': '#c8c8c8', '우산 쓴 여자': '#ff4040',
  '하진': PCOL[0], '서우': PCOL[1], '???': '#b07aff',
};

// 받침에 따라 조사 선택: J('하진','이','가') → '하진이'
function J(name, withB, withoutB) {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  const has = code >= 0 && code <= 11171 && code % 28 !== 0;
  return name + (has ? withB : withoutB);
}
const N = (p) => NAMES[p];

function canUnderstand() {
  return S.items.charm || S.corr[0] >= 40 || S.corr[1] >= 40;
}

// 괴이의 말: 특수문자. 알아들을 수 있으면 번역이 함께 표시된다.
async function kaii(name, sym, trans) {
  if (canUnderstand() && !S.items.charm && !S.flags.corrUnderstood) {
    S.flags.corrUnderstood = true;
    await narr('…이상하다. 기호들이 「말」로 들리기 시작했다.\n침식이 깊어진 탓일까. 좋은 징조는 아닐 것이다.');
  }
  if (canUnderstand()) await say(name, sym, { kaii: true, trans });
  else await say(name, sym, { kaii: true });
}

function tabletCount() {
  return ['aran', 'mahjong', 'paper', 'hong'].filter((k) => S.tablets[k]).length;
}

const Story = {};

// -------------------------------------------------------------
//  프롤로그
// -------------------------------------------------------------
Story.intro = async () => {
  await narr('홍콩 여행 셋째 날 밤.\n하진과 서우는 지도에 없는 골목으로 들어섰다.');
  await narr('붉은 네온이 깜빡이고, 어디선가 둘의 이름을 부르는 목소리가 들렸다.');
  await narr('……정신을 차렸을 때, 둘은 낯선 방의 바닥에 쓰러져 있었다.');
  await say('하진', '서우야… 괜찮아? 여기 어디야?');
  await say('서우', '몰라… 분명 침사추이 뒷골목이었는데.');
  await narr('똑, 똑. 문 밖에서 노크 소리가 들린다.');
  await say('홍마마', '어머, 일어났구나? 302호 새 손님들.');
  await say('홍마마', '여긴 흑룡성채(黑龍城寨). 바깥에서 길을 잃은 것들이 흘러드는 곳이란다.');
  await say('홍마마', '밤에는 함부로 돌아다니지 마렴. 배가 고프면 골목 동쪽, 내 찻집으로 오고. 호호.');
  await narr('발소리도 없이, 목소리가 멀어졌다.');
  await say('서우', '…방금 그 사람, 발소리가 안 났어.');
  await say('하진', '일단 나가 보자. 들어왔으면 나가는 길도 있겠지.');
  await say('서우', '…응. 절대 떨어지지 말자.');
  await narr('【조작】 하진: W A S D 이동 · F 조사/대화\n　　　 서우: 방향키 이동 · Enter 조사/대화');
  await narr('【생존】 잠은 302호 침대에서. 하룻밤마다 식량 2개가 필요하다.\n침식도가 100이 되면 괴이가 되어 버린다.');
  await narr('【둘이서】 중요한 순간엔 두 사람이 각자 선택한다.\n같은 마음을 고르면 신뢰가 쌓이고, 신뢰가 결말을 바꾼다.');
};

// -------------------------------------------------------------
//  302호: 침대 / 탁자 / 창문
// -------------------------------------------------------------
const TALKS = [
  { who: 1, q: '"…우리, 진짜 나갈 수 있을까?"', opts: ['"나갈 수 있어. 같이."', '"…솔직히 모르겠어."'] },
  { who: 0, q: '"만약 나만 괴이가 되면… 날 두고 가."', opts: ['"절대 안 두고 가."', '"…알았어."'] },
  { who: 1, q: '"여기 괴이들 말이야. 다 나쁜 걸까?"', opts: ['"불쌍한 존재들 같아."', '"믿으면 안 돼."'] },
  { who: 0, q: '"나가면 제일 먼저 뭐 하고 싶어?"', opts: ['"뜨끈한 완탕면 먹기."', '"그냥 푹 자기."'] },
  { who: 1, q: '"…손, 잡고 자도 돼?"', opts: ['"응."', '"…이번만이야."'] },
  { who: 0, q: '"홍마마 말, 조금은 솔깃하지 않아? 여기 있으면 이별은 없다잖아."', opts: ['"…그래도 나가야 해."', '"…조금은."'] },
  { who: 1, q: '"내일도, 같이 있자."', opts: ['"당연하지."', '"…응."'] },
];

async function bedtimeTalk() {
  const t = TALKS[(S.day - 1) % TALKS.length];
  await narr('불을 끄고 나란히 누웠다. 창밖의 네온이 천장을 붉게 물들인다.');
  await say(N(t.who), t.q);
  const [a, b] = await joint(t.opts, '어떻게 대답할까? (둘 다 각자 고른다)');
  if (a < 0) return;
  if (a === b) {
    addTrust(8);
    await narr('둘의 대답이 겹쳤다. 어둠 속에서 피식 웃음이 새어 나왔다. (신뢰 +8)');
    if (a === 1 && (S.day - 1) % TALKS.length === 5) S.hongAff++;
  } else {
    addTrust(-3);
    await narr('엇갈린 대답 뒤로, 어색한 침묵이 흘렀다. (신뢰 -3)');
  }
}

Story.bed = async (p) => {
  await narr('낡은 침대 두 개가 나란히 놓여 있다.');
  const c = await choose(['잠든다 (하루를 마친다)', '아직 아니다'], p);
  if (c !== 0) return;
  await bedtimeTalk();
  await sleepNight(false);
};

async function sleepNight(forced) {
  if (S.food >= 2) {
    S.food -= 2;
    await narr('남은 식량을 나눠 먹었다. (식량 -2)');
  } else if (S.food === 1) {
    S.food = 0;
    addCorr(0, 8); addCorr(1, 8);
    await narr('식량이 하나뿐이라 반씩 나눠 먹었다. 허기가 가시지 않는다. (둘 다 침식 +8)');
  } else {
    addCorr(0, 15); addCorr(1, 15);
    await narr('먹을 것이 없다. 굶주림 속에서 끔찍한 꿈을 꾸었다. (둘 다 침식 +15)');
  }
  if (S.taint > 0) {
    const t = S.taint * 8;
    S.taint = 0;
    addCorr(0, t); addCorr(1, t);
    await narr(`야시장 만두 탓일까. 밤새 속이 뒤틀렸다. (둘 다 침식 +${t})`);
  }
  addCorr(0, 4); addCorr(1, 4);
  if (G.pendingEnding) return;

  S.day++;
  S.time = 0;
  S.purified = false;
  S.coinsTaken = {};
  if (S.day > 7) { setEnding('dead', { cause: 'swallowed' }); return; }
  placeAtBeds();
  saveGame();
  await narr(`— ${S.day}일째 아침 —\n성채의 공기가 조금 더 무겁게 스며든다. (둘 다 침식 +4)`);
  if (S.day === 7) await narr('창밖의 네온이 유난히 붉다.\n왠지… 오늘이 마지막 기회일 것 같은 예감이 든다.');
}

Story.midnight = async () => {
  await narr('자정을 알리는 종이 열세 번 울렸다.');
  await narr('귓가에 수많은 속삭임이 몰려들고… 둘은 그 자리에서 정신을 잃었다. (둘 다 침식 +12)');
  addCorr(0, 12); addCorr(1, 12);
  if (G.pendingEnding) return;
  await sleepNight(true);
};

const MEMOS = [
  '탁자 위에 누군가 남긴 메모가 있다.\n「명패 넷을 옥상에서 태우면 꿈이 깨진다. — 304호」',
  '메모 뒷면에 또 다른 글씨.\n「통행증만 있으면 수로로 나갈 수 있대. 근데 문지기는 마음이 갈라진 둘을 같이 보내주지 않는대.」',
  '구겨진 메모.\n「찻집 뒷방. 혼자서는 열 수 없어. 향로…」 나머지는 번져서 읽을 수 없다.',
  '탁자에 칼로 새긴 글씨.\n「월병을 먹지 마. 먹지 마. 먹지 마. 맛있어. 먹지 마.」',
];
Story.table = async (p, ch, x, y) => {
  if (G.mapId === 'room') {
    S.flags.memo = ((S.flags.memo || 0) % MEMOS.length);
    await narr(MEMOS[S.flags.memo]);
    S.flags.memo++;
  } else {
    await narr('찻잔 두 개가 놓인 탁자. 차는 아직 따뜻한데, 앉아 있던 사람은 없다.');
  }
};

Story.neon = async () => {
  if (G.mapId === 'room') await narr('창문 너머로 붉은 네온이 깜빡인다.\n밖은 끝도 없이 이어진 건물의 숲이다. 하늘이 보이지 않는다.');
  else await narr('네온 간판. 한자처럼 보이지만, 어느 나라 글자도 아니다.');
};

// -------------------------------------------------------------
//  아랑 (골목의 맨발 소녀 — 사람 말을 띄엄띄엄 한다)
// -------------------------------------------------------------
Story.aran = async (p) => {
  if (S.tablets.aran) {
    if (isNight()) {
      await say('아랑', '밤에는… 우산 언니가 옥상에 와.');
      await say('아랑', '부르면… 절대 뒤돌아보면 안 돼.');
    } else {
      await say('아랑', '내 이름… 태워 주면, 나도 집에 갈 수 있어?');
      await say('아랑', '마작 아저씨는… 밤이 되면 「北」만 기다려. 비밀이야.');
    }
    return;
  }
  if (S.items.shoe) {
    await say('아랑', '……!');
    await say('아랑', '내… 빨간 신발!');
    await narr('아랑이 신발을 품에 꼭 안는다. 창백한 얼굴에 처음으로 웃음이 번졌다.');
    S.items.shoe = false;
    S.flags.shoeReturned = true;
    S.tablets.aran = true;
    await say('아랑', '고마워… 이거, 줄게.');
    await narr('【명패 획득】 작은 나무 명패. 서툰 글씨로 「阿蘭」이라 새겨져 있다.');
    await say('아랑', '내 진짜 이름이야. 옥상에서 태워 주면… 나도 꿈에서 깰 수 있대.');
    await say('아랑', '그리고 비밀 하나. 시장의 마작 아저씨는, 밤이 되면 꼭 「北」만 기다려.');
    S.flags.northHint = true;
    return;
  }
  if (!S.flags.aranMet) {
    S.flags.aranMet = true;
    await narr('하얀 원피스를 입은 여자아이가 골목 구석에 서 있다. 맨발이다.');
    await say('아랑', '……신발.');
    await say('아랑', '내 빨간 신발… 잃어버렸어. 시장… 상자 뒤에….');
    await say('아랑', '무서워서… 못 가. 상자 뒤엔… 뭔가 있어.');
    const c = await choose(['"우리가 찾아 줄게."', '"…미안, 우리도 바빠."'], p);
    if (c === 0) {
      await say('아랑', '…정말? …약속.');
      await narr(`아랑이 ${N(p)}의 새끼손가락을 잡았다. 얼음장처럼 차갑다.`);
    } else if (c === 1) {
      await say('아랑', '……응. 다들 그래.');
    }
    return;
  }
  await say('아랑', '신발… 시장… 상자 뒤에….');
};

Story.pickShoe = async (p) => {
  await narr('상자 틈에 작고 빨간 구두 한 짝이 끼어 있다.');
  const c = await choose(['줍는다', '그냥 둔다'], p);
  if (c !== 0) return;
  S.items.shoe = true;
  await narr('【빨간 구두 획득】' + (S.flags.aranMet ? ' 아랑의 신발이다.' : ' 아이의 신발 같다.'));
  await narr(`…상자 틈 사이로, 무언가가 ${N(p)}를 보고 있었던 것 같다. (${N(p)} 침식 +5)`);
  addCorr(p, 5);
};

// -------------------------------------------------------------
//  신문팔이 괴이 (특수문자로만 말한다)
// -------------------------------------------------------------
const NEWS = [
  ['「302호 신입 둘, 아직 사람 냄새가 남아 있음」', '삽화: 침대 두 개가 그려져 있다.'],
  ['「지하 수로 문지기, 통행증 없는 자는 돌려보내」 — 통행증은 본지 가판대에서 판매 중.', '삽화: 맨홀과 가면 쓴 형체.'],
  ['「홍월다실 뒷방의 비밀: 한 사람이 향로를 밟고 있으면 문이 열린다는 소문」', '삽화: 향로를 밟은 사람과, 열린 문으로 들어가는 또 한 사람.'],
  ['「옥상 사당의 쌍원(雙圓) — 두 사람이 원에 서야 불이 붙는다」', '삽화: 붉은 원 두 개 위에 선 두 사람.'],
  ['「밤 그림자에 닿으면 침식이 빨라진다 — 진 도사의 정화를 받을 것」', '삽화: 검은 덩어리와 노란 옷의 노인.'],
];

Story.paper = async (p) => {
  await kaii('신문팔이', '▤▤! ◈◇◈ ※※ ¤¤¤¤!!', '신문! 신문이요! 성채일보! 오늘도 누군가 사라졌대!');
  const c = await choose(['신문을 산다 (1전)', '통행증에 대해 묻는다', '명패에 대해 묻는다', '떠난다'], p);
  if (c === 0) {
    if (S.coins < 1) { await kaii('신문팔이', '✕¤✕', '돈 없으면 저리 가.'); return; }
    S.coins -= 1;
    const n = NEWS[Math.floor(Math.random() * NEWS.length)];
    if (canUnderstand()) await narr('신문을 펼쳤다. 기호들이 문장으로 읽힌다.\n' + n[0]);
    else await narr('신문을 펼쳤다. 온통 기호뿐이라 읽을 수가 없다…\n' + n[1]);
  } else if (c === 1) {
    if (S.items.pass) {
      await kaii('신문팔이', '◎◎. ◇◇ ▲ 一', '이미 갖고 있잖아. 한 장이면 충분해… 마음이 하나라면.');
      return;
    }
    await kaii('신문팔이', '◎¤◎ ▲▲▲ 十二 ◇… ◈ 二 ≠ 一', '통행증? 있지. 열두 닢. 근데 알아 둬. 마음이 갈라진 둘은 한 장으로 같이 못 나가.');
    const b = await choose(['산다 (12전)', '안 산다'], p);
    if (b !== 0) return;
    if (S.coins < 12) { await kaii('신문팔이', '✕✕ ¤¤… ▼▼', '돈이 모자라잖아. 킥킥.'); return; }
    S.coins -= 12;
    S.items.pass = true;
    await narr('【통행증 획득】 누렇게 바랜 종이. 「出」 한 글자가 붉게 찍혀 있다.');
  } else if (c === 2) {
    if (S.tablets.paper) {
      await kaii('신문팔이', '…… ◇', '…내 이름은 이미 너희 손에 있어. 조용히 불러 줘.');
      return;
    }
    await kaii('신문팔이', '◈? ▤▤ ◇◇◇ ?? ∴∴ ◎', '내 명패? 수수께끼를 맞히면 주지.');
    await kaii('신문팔이', '◈ ≡ ◎◎◎… ◇ ✕ ◎ —— ▼ ※ ◇!', '「나는 이름이 있지만 아무도 부르지 않는다. 내 이름을 부르는 순간, 나는 깨진다.」 …나는 뭘까?');
    const und = canUnderstand();
    if (!und) await narr('(…무슨 말인지 하나도 모르겠다. 감으로 골라야 한다.)');
    const opts = und ? ['침묵', '그림자', '이름', '거울'] : ['◆◇', '▲△', '●○', '■□'];
    const a = await choose(opts, p);
    if (a === 0) {
      await kaii('신문팔이', '……!! ◎◎◎◎', '……정답. 쉿.');
      await narr('신문팔이의 몸에서 종이 한 장이 떨어져 나와, 나무 명패로 변했다.');
      S.tablets.paper = true;
      await narr('【명패 획득】 「默」 — 침묵.');
    } else if (a > 0) {
      await kaii('신문팔이', '▼▼▼ ※※※ (킥킥킥킥)', '틀렸어! 틀렸어! 킥킥킥!');
      addCorr(p, 10);
      await narr(`웃음소리가 ${N(p)}의 머릿속을 긁는다. (${N(p)} 침식 +10)`);
    }
  }
};

Story.stall = async () => {
  await narr('신문 가판대. 쌓인 신문의 글자가 전부 기묘한 기호다.');
};

// -------------------------------------------------------------
//  진 도사 (사람. 30년째 갇혀 있다)
// -------------------------------------------------------------
Story.doshi = async (p) => {
  if (!S.flags.doshiMet) {
    S.flags.doshiMet = true;
    await narr('누런 도포를 입은 노인이 쪼그려 앉아 부적을 접고 있다.');
    await say('진 도사', '허, 자네들도 「길 잃은 자」로군. 나는 진(陳)가일세. 여기 갇힌 지 서른 해가 넘었지.');
    await say('진 도사', '이 성채는 괴이들의 꿈이야. 꿈의 기둥은 넷. 그들의 「진짜 이름」이 새겨진 명패가 있지.');
    await say('진 도사', '명패 넷을 옥상 사당에서 태우면 꿈이 깨지고, 괴이들도 모두 사라진다네.');
    await say('진 도사', '다만 불은 두 사람이 함께 지펴야 해. 서로를 믿지 못하면… 불길은 둘 중 하나를 삼키지.');
    await say('진 도사', '그게 무섭다면 지하 수로의 문지기에게 통행증을 보이게. 성채는 남겠지만 자네들은 나갈 수 있어.');
    await say('진 도사', '아니면… 홍마마 말대로 여기 눌러앉든가. 허허.');
  }
  const c = await choose(['정화를 부탁한다 (3전, 하루 1번)', '명패 이야기', '"영감님은 왜 안 나가세요?"', '떠난다'], p);
  if (c === 0) {
    if (S.purified) { await say('진 도사', '오늘은 더 못 해. 내 기운도 한계가 있네.'); return; }
    if (S.coins < 3) { await say('진 도사', '향 살 돈은 있어야지. 세 닢일세.'); return; }
    S.coins -= 3;
    S.purified = true;
    addCorr(0, -15); addCorr(1, -15);
    await narr('도사가 부적을 태워 둘의 이마에 재를 찍었다. 머릿속이 맑아진다. (둘 다 침식 -15)');
  } else if (c === 1) {
    const hints = [];
    if (!S.tablets.aran) hints.push('· 골목의 맨발 아이 — 잃어버린 걸 찾아 주게.');
    if (!S.tablets.mahjong) hints.push('· 시장의 마작판 — 두 사람이 같은 바람을 맞혀야 하지.');
    if (!S.tablets.paper) hints.push('· 신문팔이 — 녀석의 수수께끼를 풀게. 말을 알아들어야겠지만.');
    if (!S.tablets.hong) hints.push('· 홍마마의 뒷방 — 혼자선 못 들어가. 하나가 문을 열고, 하나가 들어가야지.');
    await say('진 도사', `모은 명패는 ${tabletCount()}개로군.`);
    if (hints.length) await say('진 도사', hints.join('\n'));
    else await say('진 도사', '넷 다 모았군…! 이제 옥상으로 가게. 두 원에 나란히 서서, 같은 마음으로 불을 지피게.');
    if (!S.items.charm) await say('진 도사', '괴이의 말을 알아듣고 싶다면 옥상에 귀이부(鬼耳符)가 있네. 대가는 따르지만.');
    if (S.trust < 60) await say('진 도사', '…그리고 자네들, 아직 서로를 온전히 믿진 못하는 얼굴이야. 그대로 불을 지피면 위험해.');
  } else if (c === 2) {
    await say('진 도사', '……나와 함께 온 친구가 있었지.');
    await say('진 도사', '우린 문 앞에서 서로를 믿지 못했어. 문은 하나만 통과시켰고… 남은 게 나야.');
    await say('진 도사', '자네들은 서로 손을 놓지 말게.');
  }
};

// -------------------------------------------------------------
//  야시장: 만두 괴이 / 얼굴 없는 할머니 / 마작 괴이
// -------------------------------------------------------------
Story.mandu = async (p) => {
  await kaii('만두 괴이', '◉◉ ♨♨♨ ▣! 一 ¤ → 二 ◇', '만두! 따끈한 만두! 한 닢에 두 개! …속은 묻지 마.');
  const c = await choose(['산다 (1전, 식량 +2)', '"속에 뭐가 들었어요?"', '떠난다'], p);
  if (c === 0) {
    if (S.coins < 1) { await kaii('만두 괴이', '✕ ♨', '돈 없으면 너를 넣어 버린다.'); return; }
    S.coins -= 1; S.food += 2; S.taint++;
    await narr('김이 모락모락 나는 만두 두 개를 받았다. 이상하게 달큰한 냄새가 난다. (식량 +2)');
  } else if (c === 1) {
    await kaii('만두 괴이', '♨… ◇◇◇ ◎ ▼▼', '길 잃은 것들은… 아주 맛있지.');
    if (canUnderstand()) { addCorr(p, 3); await narr(`…들어 버렸다. (${N(p)} 침식 +3)`); }
  }
};

Story.granny = async (p) => {
  await narr('얼굴이 있어야 할 자리가 매끈한 노파가, 김 나는 밥솥 앞에 앉아 있다.');
  await say('얼굴 없는 할머니', '흰 쌀밥 먹고 가. 두 닢이야. 사람이 먹는 밥은 이제 나밖에 안 팔아.');
  const c = await choose(['산다 (2전, 식량 +1)', '"할머니도 사람이었어요?"', '떠난다'], p);
  if (c === 0) {
    if (S.coins < 2) { await say('얼굴 없는 할머니', '모자라구나… 오늘은 그냥 냄새나 맡고 가.'); return; }
    S.coins -= 2; S.food += 1;
    await narr('따뜻한 주먹밥을 받았다. 평범한 밥 냄새에 눈물이 날 것 같다. (식량 +1)');
  } else if (c === 1) {
    await say('얼굴 없는 할머니', '…글쎄. 얼굴을 잃어버린 지 오래라 기억이 안 나.');
    await say('얼굴 없는 할머니', '너희 둘, 서로 얼굴 자주 봐 둬. 여기선 얼굴부터 잊어버리거든.');
  }
};

Story.mahjong = async (p) => {
  await kaii('마작 괴이', '▦▦ ◇◇ 三¤ ◎? ≡≡ 二 → ◈', '한 판 할 텐가? 판돈은 세 닢. 둘이서 같은 바람을 맞히면… 특별한 걸 주지.');
  if (!S.flags.mjMet) {
    S.flags.mjMet = true;
    await narr('테이블 위의 네 개의 손이 패를 섞는다. 몸은 없다. 손만 있다.');
  }
  const c = await choose(['한 판 한다 (3전)', '떠난다'], p);
  if (c !== 0) return;
  if (S.coins < 3) { await kaii('마작 괴이', '✕✕ ¤', '판돈도 없이 앉지 마라.'); return; }
  S.coins -= 3;
  await narr('손들이 패 하나를 엎어 놓았다. 이번 판의 바람은 무엇일까?');
  const win = isNight() ? 3 : Math.floor(Math.random() * 4);
  const [a, b] = await joint(['東 (동)', '南 (남)', '西 (서)', '北 (북)'], '이번 판의 바람은? (둘이 각자 고른다)');
  if (a < 0) return;
  await narr(`패가 뒤집혔다 — 「${'東南西北'[win]}」.`);
  const ha = a === win, hb = b === win;
  if (ha && hb) {
    addTrust(3);
    if (!S.tablets.mahjong) {
      S.tablets.mahjong = true;
      S.coins += 6;
      await kaii('마작 괴이', '◎◎◎!! ▦▦▦ → ◈', '둘 다 맞혔군! 약속대로 주지… 내 이름을.');
      await narr('【명패 획득】 「四手」 — 네 개의 손. (동전 +6, 신뢰 +3)');
    } else {
      S.coins += 8;
      await narr('둘 다 맞혔다! 손들이 박수를 친다. (동전 +8, 신뢰 +3)');
    }
  } else if (ha || hb) {
    S.coins += 6;
    await narr(`${J(N(ha ? 0 : 1), '이', '가')} 맞혔다! (동전 +6)`);
    await kaii('마작 괴이', '◇… 一 ≠ 二', '한 사람만 맞혀선 특별한 건 못 주지.');
  } else {
    await narr('둘 다 틀렸다. 손들이 동전을 쓸어 갔다.');
    if (a === b) { addTrust(1); await narr('…그래도 둘은 같은 패를 골랐다. (신뢰 +1)'); }
  }
};

// -------------------------------------------------------------
//  홍마마 (사람 말을 하는 괴이 — 성채의 주인)
// -------------------------------------------------------------
Story.hong = async (p) => {
  if (S.tablets.hong) {
    await say('홍마마', '……');
    await say('홍마마', '내 이름을 가져갔구나. 착한 아이들인 줄 알았는데.');
    await narr('홍마마의 목이 기이한 각도로 꺾였다. 찻집의 등불이 한꺼번에 붉어진다. (둘 다 침식 +6)');
    addCorr(0, 6); addCorr(1, 6);
    return;
  }
  if (!S.flags.hongMet) {
    S.flags.hongMet = true;
    await say('홍마마', '어서 오렴, 302호. 홍월다실(紅月茶室)에 온 걸 환영해.');
    await narr('붉은 치파오를 입은 여자가 웃는다. 그 미소가, 너무 오래 유지된다.');
  }
  const c = await choose(['차를 마신다', '이 성채에 대해 묻는다', '"저 뒷방은 뭐예요?"', '"…여기서 계속 살면 안 될까요?"', '떠난다'], p);
  if (c === 0) {
    if (S.flags.teaDay === S.day) { await say('홍마마', '오늘은 이미 마셨잖니. 욕심은 독이란다, 호호.'); return; }
    S.flags.teaDay = S.day;
    S.hongAff++;
    addCorr(0, -6); addCorr(1, -6);
    await say('홍마마', '자, 국화차란다. 천천히 마시렴.');
    await narr('따뜻하고 달콤하다. 머릿속의 웅웅거림이 잦아든다. (둘 다 침식 -6)');
    if (S.hongAff >= 3) await say('홍마마', '너희, 점점 이곳이 편해지는 얼굴이구나. 좋아, 아주 좋아.');
  } else if (c === 1) {
    await say('홍마마', '흑룡성채는 좋은 곳이란다. 배고픔도, 늙음도, 이별도 없지.');
    await say('홍마마', '바깥세상은 너희를 금방 잊을 거야. 하지만 여긴 너희를 기억해. 영원히.');
    await say('홍마마', '둘이서 온 아이들은 특히 예뻐. 서로 놓지만 않으면, 쓸쓸할 일이 없거든.');
  } else if (c === 2) {
    await say('홍마마', '어머, 눈치가 빠르네.');
    await say('홍마마', '저긴 내 소중한 걸 모셔 둔 방이야. 열리지 않는 문이란다… 혼자서는, 말이지.');
    await narr('홍마마의 시선이 찰나, 입구 구석의 향로를 스쳤다.');
  } else if (c === 3) {
    await say('홍마마', '어머… 정말?');
    await say('홍마마', '그럼 이 월병을 나눠 먹으렴. 한 입이면 이 성채가 너희 집이 된단다.');
    await say('홍마마', '영원히. 둘이 함께.');
    await narr('홍마마가 내민 월병은 보름달처럼 둥글고, 한가운데가 붉게 비쳐 보인다.');
    const [a, b] = await joint(['월병을 먹는다', '먹지 않는다'], '월병을 먹을까?');
    if (a < 0) return;
    if (a === 0 && b === 0) {
      await narr('둘은 눈을 마주쳤다. 그리고 동시에, 월병을 베어 물었다.');
      setEnding('merry');
      return;
    }
    if (a === 0 || b === 0) {
      const e = a === 0 ? 0 : 1;
      await narr(`${N(e)}만 월병을 베어 물었다.`);
      await say('홍마마', '어머나. 반쪽만 먹으면, 반쪽만 집이 되는 거란다… 호호호.');
      addCorr(e, 35); addTrust(-15);
      await narr(`(${N(e)} 침식 +35, 신뢰 -15)`);
      return;
    }
    await say('홍마마', '아쉬워라. 마음이 바뀌면 언제든 오렴. 월병은 식지 않으니까.');
  }
};

Story.burner = async (p) => {
  await narr('청동 향로. 위에 올라서니 바닥 아래에서 무언가 맞물리는 소리가 난다.\n밟고 있는 동안만, 어딘가의 문이 열리는 것 같다.');
};

Story.backdoor = async (p) => {
  await narr('노란 부적이 붙은 붉은 문. 꿈쩍도 하지 않는다.');
  if (S.flags.hongMet) await narr('…홍마마의 말이 떠오른다. 「혼자서는」 열리지 않는 문.');
};

Story.shrine = async () => {
  if (S.tablets.hong) await narr('위패단. 「紅月」이 놓여 있던 자리만 비어 있다.');
  else await narr('붉은 위패단. 무언가를 모셔 둔 자리 앞에 명패 하나가 놓여 있다.');
};

Story.pickHongTablet = async (p) => {
  await narr('위패단 앞의 명패를 집어 들었다. 「紅月」.');
  S.tablets.hong = true;
  await narr('【명패 획득】 「紅月」 — 붉은 달.');
  await narr('그 순간, 찻집 쪽에서 찻잔이 산산이 깨지는 소리가 났다.');
  await say('홍마마', '……누구니?');
  addCorr(p, 10);
  await narr(`등 뒤로 차가운 시선이 꽂힌다. (${N(p)} 침식 +10)`);
};

// -------------------------------------------------------------
//  옥상: 귀이부 / 우산 쓴 여자 / 제단
// -------------------------------------------------------------
Story.pickCharm = async (p) => {
  await narr('바닥에 노란 부적 한 장이 떨어져 있다. 붉은 글씨가 꿈틀거리는 것 같다.');
  const c = await choose(['줍는다', '그냥 둔다'], p);
  if (c !== 0) return;
  S.items.charm = true;
  addCorr(p, 10);
  await narr('【귀이부(鬼耳符) 획득】 이제 괴이의 말을 알아들을 수 있다.');
  await narr(`부적을 쥐자 귓가로 수백 개의 속삭임이 밀려든다. (${N(p)} 침식 +10)`);
};

Story.umbrella = async (p) => {
  if (S.flags.umbrellaDone) {
    await say('우산 쓴 여자', '……');
    await say('우산 쓴 여자', '불은, 둘의 마음이 같을 때만 깨끗하게 타.');
    return;
  }
  await narr('빨간 우산을 쓴 여자가 등을 보인 채 서 있다. 비는 내리지 않는데.');
  await say('우산 쓴 여자', '……');
  await say('우산 쓴 여자', `${N(p)}…. 네 뒤에, 누가 있어.`);
  await say('우산 쓴 여자', '봐 봐. 뒤를 돌아봐.');
  const c = await choose(['뒤돌아본다', '돌아보지 않는다'], p);
  if (c === 0) { setEnding('dead', { cause: 'umbrella', who: p }); return; }
  if (c < 0) return;
  await narr(`${J(N(p), '은', '는')} 앞만 보았다. 등 뒤의 숨결이 천천히 멀어진다.`);
  await say('우산 쓴 여자', '…착하구나.');
  await say('우산 쓴 여자', '상으로 알려 줄게. 명패를 태울 때, 하나라도 망설이면 불은 망설인 쪽을 먹어.');
  await say('우산 쓴 여자', '그리고… 서로를 덜 믿으면, 불은 더 약한 쪽을 먹지.');
  S.coins += 3;
  S.flags.umbrellaDone = true;
  await narr('여자의 발치에 동전이 굴러왔다. (동전 +3)');
};

Story.statue = async () => {
  await narr('이끼 낀 석상. 얼굴이 깎여 나가 누구를 모신 것인지 알 수 없다.\n앞에 놓인 제단에는 붉은 원 두 개가 그려져 있다.');
};

Story.altar = async (p) => {
  const onA = players.filter((pl) => tileAt(pl.x, pl.y) === 'A');
  const same = players[0].x === players[1].x && players[0].y === players[1].y;
  const n = tabletCount();
  if (onA.length < 2 || same) {
    await narr('바닥에 붉은 원 두 개가 그려진 제단.\n원마다 한 사람씩 서야 할 것 같다.' + `  (명패 ${n}/4)`);
    return;
  }
  if (n < 4) {
    await narr(`두 사람이 원 위에 서자 향로가 미세하게 떨렸다.\n하지만 태울 이름이 부족하다. (명패 ${n}/4)`);
    return;
  }
  await narr('네 개의 명패를 제단에 올렸다.\n阿蘭, 四手, 默, 紅月 — 향로에 불씨를 대자, 성채 전체가 숨을 죽였다.');
  await say('홍마마', '그만둬…! 여기가 너희 집이야! 배고픔도, 이별도 없는 곳이라고!');
  await say('???', '◈◈◈ ◇◇◇ ※※※ !!!!', { kaii: true, trans: canUnderstand() ? '태우지 마 태우지 마 태우지 마' : undefined });
  await narr('골목 곳곳에서 괴이들의 비명이 터져 나온다.');
  const [a, b] = await joint(['불을 지핀다', '…멈춘다'], '불을 지필까? (둘의 마음이 같아야 한다)');
  if (a < 0) return;
  if (a === 0 && b === 0) {
    if (S.trust >= 60) {
      await narr('두 사람의 손이 동시에 향로에 닿았다.');
      setEnding('true');
    } else {
      const v = S.corr[0] >= S.corr[1] ? 0 : 1;
      await narr('불은 붙었다. 하지만 맞잡은 두 손 사이엔, 보이지 않는 틈이 있었다.');
      setEnding('dead', { cause: 'ritual', who: v });
    }
    return;
  }
  if (a === 1 && b === 1) {
    await narr('둘은 손을 거두었다. 아직은… 때가 아니다.');
    return;
  }
  const h = a === 1 ? 0 : 1;
  await narr(`${N(h)}의 손이 떨렸다. 불길이 일렁이며 ${N(h)} 쪽으로 혀를 날름거리고는, 꺼졌다.`);
  addCorr(h, 15); addTrust(-10);
  await narr(`(${N(h)} 침식 +15, 신뢰 -10)`);
};

// -------------------------------------------------------------
//  지하 수로: 문지기
// -------------------------------------------------------------
Story.gatekeeper = async (p) => {
  await kaii('문지기', '▓▓ ◇ ⌘?', '…통행증.');
  if (!S.items.pass) {
    await kaii('문지기', '✕✕. ◇◇◇◇ ▼', '없으면 돌아가라. 여긴 산 것들의 길이다.');
    return;
  }
  await narr('통행증을 내밀자, 가면 아래에서 낮은 웃음이 새어 나왔다.');
  await kaii('문지기', '◎. 二? 一?', '종이는 한 장. 둘인가, 하나인가.');
  const [a, b] = await joint(['함께 나간다', '아직 남는다'], '성채를 떠날까?');
  if (a < 0) return;
  if (a === 0 && b === 0) {
    if (S.trust >= 40) {
      await narr('문지기가 천천히 옆으로 비켜섰다.');
      setEnding('happy');
    } else {
      const left = S.corr[0] >= S.corr[1] ? 0 : 1;
      await kaii('문지기', '◇… 二 ≠ 一. ─ 一.', '마음이 둘로 갈라져 있군. 그렇다면… 하나만.');
      setEnding('lone', { left });
    }
    return;
  }
  if (a === 1 && b === 1) { await kaii('문지기', '◇.', '…돌아가라. 문은 기다린다.'); return; }
  addTrust(-5);
  await kaii('문지기', '◇… ≠ ≠', '마음이 갈라져 있군.');
  await narr('(신뢰 -5)');
};

Story.gateBars = async () => {
  await narr('녹슨 철창 너머로 희미한 빛이 새어 들어온다. 바깥의 냄새가 난다.');
};

Story.water = async () => {
  await narr('검은 물이 흐른다. 수면 아래에서 무언가가 이쪽을 올려다보고 있다.');
};

// -------------------------------------------------------------
//  엔딩
// -------------------------------------------------------------
const ENDING_ORDER = ['true', 'happy', 'merry', 'lone', 'dead'];
const ENDINGS = {
  true: {
    cls: 'e-true', label: 'TRUE END', title: () => '깨어난 꿈',
    lines: () => [
      '네 개의 이름이 불길 속에서 하나씩 불렸다. 阿蘭, 四手, 默, 紅月.',
      '골목의 네온이 하나둘 꺼지고, 괴이들은 웃는 얼굴로, 혹은 우는 얼굴로 재가 되어 흩어졌다.',
      '빨간 구두를 신은 아랑이 손을 흔들었다. 진 도사가 삼십 년 만에 하늘을 올려다보았다.',
      '눈을 떴을 때, 하진과 서우는 침사추이의 새벽 골목에 서 있었다.',
      '맞잡은 손은, 끝까지 놓지 않았다.',
      '— 흑룡성채는 이제 어디에도 없다.',
    ],
  },
  happy: {
    cls: 'e-happy', label: 'HAPPY END', title: () => '새벽의 빛',
    lines: () => [
      '끝없는 수로를 걸어, 둘은 희미한 빛을 향해 나아갔다.',
      '맨홀 뚜껑을 밀어 올리자, 새벽의 홍콩이 쏟아져 들어왔다.',
      '지나가는 사람들의 발소리가 들린다. 살아 있는 소리.',
      '가끔 붉은 네온을 보면 그 골목이 떠오른다.',
      '그곳엔 아직도, 누군가 남아 있을 것이다.',
    ],
  },
  merry: {
    cls: 'e-merry', label: 'MERRY BAD END', title: () => '영원한 302호',
    lines: () => [
      '월병은 달았다. 아주, 아주 달았다.',
      '배고픔도 두려움도 사라졌다. 하진과 서우는 302호의 새 주민이 되었다.',
      '길 잃은 여행자가 골목에 들어오면, 둘은 웃으며 인사한다.',
      '「어서 와. 여긴 좋은 곳이야. 배고픔도, 이별도 없거든.」',
      '둘의 얼굴이 조금씩 흐려져 간다는 것만 빼면 — 행복한 나날이었다.',
    ],
  },
  lone: {
    cls: 'e-lone', label: 'BAD END', title: () => '남겨진 사람',
    lines: (info) => {
      const L = N(info.left), V = N(1 - info.left);
      return [
        '문은 하나만 통과시켰다.',
        `${J(V, '은', '는')} 수로를 빠져나와 새벽의 홍콩에 섰다. 돌아봤지만, 맨홀은 이미 닫혀 있었다.`,
        `${J(L, '을', '를')} 부르는 목소리가 오래도록 골목에 메아리쳤다.`,
        `……삼십 년 후. 흑룡성채의 늙은 도사가 된 ${J(L, '은', '는')}, 새로 흘러든 두 사람에게 말한다.`,
        '「자네들은… 서로 손을 놓지 말게.」',
      ];
    },
  },
  dead: {
    cls: 'e-dead', label: 'GAME OVER',
    title: (info) => ({ kaii: '괴이화', umbrella: '뒤돌아본 자', ritual: '삼켜진 불', swallowed: '끝나지 않는 밤' }[info.cause] || '사망'),
    lines: (info) => {
      const W = info.who != null ? N(info.who) : '', O = info.who != null ? N(1 - info.who) : '';
      if (info.cause === 'kaii') return [
        `${W}의 눈동자가 검게 물들었다.`,
        '입에서 흘러나오는 말은, 더 이상 사람의 말이 아니었다.',
        '「◈◇◈… ※※… ◎◎◎……」',
        `${J(O, '은', '는')} ${W}의 손을 끝내 놓지 못했고, 성채는 둘을 함께 삼켰다.`,
      ];
      if (info.cause === 'umbrella') return [
        `${J(W, '은', '는')} 뒤를 돌아보았다.`,
        '그곳에는 우산 속의 얼굴이 있었다. …얼굴이 없는 얼굴이.',
        `다음 날 아침, 옥상에는 빨간 우산 하나와 울고 있는 ${O}만이 남아 있었다.`,
      ];
      if (info.cause === 'ritual') return [
        '불길은 망설임을 알아챘다.',
        `${W}의 몸이 불꽃에 휘감겼다. 비명은 성채의 웃음소리에 묻혔다.`,
        `재가 된 명패와 함께, ${W}의 이름도 꿈속으로 사라졌다.`,
      ];
      return [
        '여덟 번째 아침은 오지 않았다.',
        '창밖의 네온만이 영원히 깜빡인다.',
        '하진과 서우는, 흑룡성채의 벽 속 얼룩이 되었다.',
      ];
    },
  },
};
const ENDING_NAMES = {
  true: 'TRUE END — 깨어난 꿈', happy: 'HAPPY END — 새벽의 빛', merry: 'MERRY BAD END — 영원한 302호',
  lone: 'BAD END — 남겨진 사람', dead: 'GAME OVER — 괴이화 / 사망',
};
const ENDING_HINTS = {
  true: '명패 넷, 그리고 깊은 신뢰.', happy: '통행증과 함께, 문 앞에서.', merry: '붉은 달이 내미는 달콤한 것.',
  lone: '문은 갈라진 마음을 알아본다.', dead: '침식, 뒤돌아봄, 혹은 망설임.',
};
