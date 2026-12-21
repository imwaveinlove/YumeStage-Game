'use strict';
// =============================================================
//  스토리 — 노벨 파트(텍스트·선택지) + 탐색 파트(1인 조작)
//  say / narr / kaii / choose / joint / explore / scene / chapter 는 engine.js
// =============================================================

const NAMES = ['하진', '서우'];                // 커스터마이징에서 변경됨
const PCOL = ['#ff6a6a', '#6ab4ff']; // 캐릭터 만들기의 「대화 색」으로 바뀐다
const NPC_COL = {
  '홍마마': '#ff4a6a', '아랑': '#e8e8ff', '진 도사': '#ffd870',
  '신문팔이': '#d8d0b8', '마작 괴이': '#5ad88a', '만두 괴이': '#e8c070',
  '얼굴 없는 할머니': '#9ab8e8', '문지기': '#c8c8c8', '우산 쓴 여자': '#ff4040',
  '문 밖의 목소리': '#ff4a6a', '???': '#b07aff',
};
// 화자 이름 → 맵 NPC id (말풍선 표시용)
const NPC_ID_OF = {
  '홍마마': 'hong', '아랑': 'aran', '진 도사': 'doshi', '얼굴 없는 할머니': 'granny',
  '신문팔이': 'paper', '마작 괴이': 'mahjong', '만두 괴이': 'mandu', '문지기': 'gate', '우산 쓴 여자': 'umbrella',
};

const N = (p) => NAMES[p];
function hasBatchim(name) {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return null;
  return code % 28 !== 0;
}
// 조사: J('하진','이','가') → 하진이
function J(name, withB, withoutB) {
  const b = hasBatchim(name);
  if (b === null) return name + withB + '(' + withoutB + ')';
  return name + (b ? withB : withoutB);
}
// 부르는 말: V('서우') → 서우야, V('하진') → 하진아
function V(name) {
  const b = hasBatchim(name);
  if (b === null) return name;
  return name + (b ? '아' : '야');
}

function canUnderstand() { return S.items.charm || S.corr[0] >= 40 || S.corr[1] >= 40; }
function tabletCount() { return ['aran', 'mahjong', 'paper', 'hong'].filter((k) => S.tablets[k]).length; }

// 괴이의 말: 특수문자. 알아들을 수 있으면 번역이 함께 표시
async function kaii(name, sym, trans) {
  if (canUnderstand() && !S.items.charm && !S.flags.corrUnderstood) {
    S.flags.corrUnderstood = true;
    await narr('…이상하다. 기호들이 「말」로 들리기 시작했다.\n침식이 깊어진 탓일까. 좋은 징조는 아닐 것이다.');
  }
  await say(name, sym, { kaii: true, trans: canUnderstand() ? trans : undefined });
}

// 함께 선택 — 같은 답이면 신뢰 상승
async function sync(prompt, opts, agreeTxt, disagreeTxt, up = 5, down = 2) {
  const r = await joint(opts, prompt);
  if (r[0] === r[1]) { addTrust(up); await narr(`${agreeTxt} (신뢰 +${up})`); }
  else { addTrust(-down); await narr(`${disagreeTxt} (신뢰 -${down})`); }
  return r;
}

async function pickLeader(prompt) {
  const [a, b] = await joint([`${J(N(0), '이', '가')} 앞장선다`, `${J(N(1), '이', '가')} 앞장선다`], prompt);
  if (a === b) { addTrust(2); await narr(`${J(N(a), '이', '가')} 앞장서기로 했다. (신뢰 +2)`); return a; }
  const l = Math.random() < 0.5 ? 0 : 1;
  await narr(`의견이 갈렸다. 결국 가위바위보 끝에 ${J(N(l), '이', '가')} 앞장섰다.`);
  return l;
}

const Story = {};

// =============================================================
//  메인 흐름
// =============================================================
async function mainStory() {
  await prologue();
  await chapter1();
  await chapter2();
  await chapter3();
  await chapter4();
}

// -------------------------------------------------------------
//  서장
// -------------------------------------------------------------
async function prologue() {
  const A = N(0), B = N(1);
  scene('room', { night: true });
  await chapter('서장', '길 잃은 밤');
  await narr('……꿈을 꾸었다.\n비에 젖은 네온 골목. 누군가 철문을 두드린다. 쾅. 쾅. 쾅.');
  await say('???', '열어 줘. 여기 사람이 있어. 내 이름을 불러 줘…');
  await narr('문 너머에서는 마작패 섞는 소리와 웃음소리만 들렸다.\n두드리는 소리는 점점 작아지다가, 어느 순간 뚝 끊겼다.');
  await narr(`홍콩 여행 셋째 날 밤.\n${J(A, '과', '와')} ${J(B, '은', '는')} 지도에도 없는 골목으로 들어섰다.`);
  await narr('붉은 네온이 깜빡이고, 어디선가 둘의 이름을 부르는 목소리가 들렸다.');
  await narr('……정신을 차렸을 때, 둘은 낯선 방의 바닥에 쓰러져 있었다.');
  await say(A, pq(0, 'wake') || `${addr(0, 1)}! 괜찮아?`);
  await persona(1, 'shy' === (CUST[1] && CUST[1].persona) ? 'scare' : 'relief');
  await say(B, '으… 응. 여기 어디야?');
  await say(A, '모르겠어. 분명 침사추이 뒷골목이었는데…');
  await narr('곰팡이 핀 벽. 나란히 놓인 침대 두 개. 창밖에서 붉은 빛이 새어 들어온다.');
  await say(B, '문… 안 열려. 밖에서 잠겼어. 손잡이 밑에 번호 자물쇠가 달렸어.');
  await say(A, '갇힌 거야? …일단 방을 뒤져 보자. 뭔가 있을 거야.');
  await narr(`【안내】 ${J(A, '이', '가')} 방 안을 걸어 다니며 조사합니다. 살펴볼 곳을 바라보고 조사 버튼을 누르세요.\n(방향키 또는 WASD 이동 · Enter 또는 F 조사 / 휴대폰: 아래 방향키와 조사 버튼)\n주운 물건은 조사할 때 「소지품을 쓴다」로 사용할 수 있습니다.\n◆ 「함께 선택」에서는 두 사람의 대답을 차례로 고릅니다. 둘의 대답이 같으면 신뢰가 쌓입니다.`);
  await room302();
  if (G.pendingEnding) return;
  await narr('철컥.\n자물쇠가 풀리고, 문이 저절로 안쪽으로 밀려 열렸다.');
  await narr('복도의 등불 아래, 붉은 치파오를 입은 여자가 웃으며 서 있었다.\n…언제부터 거기 있었을까.');
  await say('???', '어머, 혼자 힘으로 나왔네? 302호 새 손님들.');
  const c = await choose(['인사한다', '못 본 척 지나간다'], 0, '어떻게 할까?');
  if (c === 0) {
    S.flags.hongMet = true;
    S.hongAff++;
    await say(A, '아, 안녕하세요…?');
    await say('홍마마', '반가워라. 난 홍마마. 이 성채의 집주인 같은 사람이란다.');
    await say('홍마마', '여긴 흑룡성채(黑龍城寨). 바깥에서 길을 잃은 것들이 흘러드는 곳이지.');
    await say('홍마마', '저녁엔 골목 동쪽 홍월다실로 오렴. 둘이 함께, 꼭.');
    await narr('여자가 돌아서 걸어간다. 복도의 등불 아래… 그림자가 없다.');
  } else {
    await narr('둘은 고개를 숙인 채 여자 옆을 지나쳤다.');
    await say('???', '…어머, 인사도 없이?');
    await say('???', '괜찮아. 어차피 또 만날 테니까. 몇 번이고. 영원히라도.');
    addCorr(0, 5); addCorr(1, 5);
    await narr('목덜미에 차가운 숨결이 닿았다. 돌아보니 복도엔 아무도 없다. (둘 다 침식 +5)');
  }
  await say(B, '…방금 그거, 사람 아니지?');
  await say(A, '여기 있으면 안 될 것 같아. 나가 보자.');
  await say(B, '응. 절대 떨어지지 말자.');
  await narr('【침식】 괴이와 엮이면 침식도가 오릅니다. 100이 되면 괴이가 됩니다.\n40을 넘으면… 괴이의 말이 들리기 시작합니다.');
}

// 302호 탈출 — 방 안을 걸어 다니며 조사 (정답 203: 문패 302 + 「문은 방을 거꾸로 기억한다」)
async function room302() {
  const A = N(0), B = N(1);
  const F = S.flags;
  let wrong = 0;
  await explore({
    map: 'room', arr: [[8, 7], [10, 7]], active: 0, dir: 'down', resetCoins: false,
    goal: '방을 걸어 다니며 조사하자 · 문의 자물쇠를 풀어야 한다',
    done: () => F.roomOpen,
    exitRule: (to) => (F.roomOpen ? 'end' : '문이 잠겨 있다. 문 앞에서 조사해 자물쇠를 살펴보자.'),
    spots: [
      {
        name: '침대', at: [[5, 5], [6, 5]],
        look: async () => {
          if (F.bedClue) { await narr('침대 밑 바닥의 글씨.\n「문은 방을 거꾸로 기억한다」'); return; }
          await narr('나란히 놓인 침대 두 개. 시트에 누군가 누웠던 자국이 아직 따뜻하다.');
          await narr('침대 밑은 새카매서 아무것도 보이지 않는다. 뭔가… 긁힌 소리가 났던 것 같은데.');
          if (!F.bedPeek) { F.bedPeek = true; await say(B, '…손 넣어 보기는 싫다. 불빛이라도 있으면 좋을 텐데.'); }
        },
        use: async (id) => {
          if (id !== 'lighter') return false;
          if (F.bedClue) { await narr('이미 글씨를 읽었다.'); return true; }
          F.bedClue = true;
          await narr('라이터를 켜 침대 밑을 비췄다.\n바닥에 손톱으로 긁은 글씨가 빼곡하다.');
          await narr('「문은 방을 거꾸로 기억한다」\n「문은 방을 거꾸로 기억한다」\n「문은 방을 거꾸로 기억한다」');
          await say(A, '…거꾸로?');
          return true;
        },
      },
      {
        name: '탁자', at: [[14, 5], [14, 6]],
        look: async () => {
          if (!S.items.lighter) {
            S.items.lighter = true;
            await narr('삐걱거리는 탁자. 서랍을 열자 낡은 라이터와 구겨진 메모가 나왔다.');
            await narr('【라이터 획득】 「소지품 → 사용한다」로 쓸 수 있다.');
            await narr('메모: 「명패 넷을 옥상에서 태우면 꿈이 깨진다. — 304호」');
            await say(B, '304호…? 우리보다 먼저 여기 갇혔던 사람인가 봐.');
            return;
          }
          await narr('탁자에 칼로 새긴 글씨.\n「월병을 먹지 마. 먹지 마. 먹지 마. 맛있어. 먹지 마.」');
        },
      },
      {
        name: '창문', at: [[7, 4], [8, 4], [9, 4], [10, 4], [11, 4], [12, 4]],
        look: async () => {
          await narr('창밖은 끝도 없이 겹쳐 쌓인 건물의 숲. 하늘이 보이지 않는다.\n간판의 글자는 한자 같지만… 어느 나라 글자도 아니다.');
          if (F.windowTalk) return;
          F.windowTalk = true;
          await say(B, '…여기, 홍콩 맞아?');
          await sync('뭐라고 대답할까?', ['"꿈일 거야."', '"일단 나가고 생각하자."'],
            '둘의 대답이 똑같았다. 조금은 마음이 놓인다.', '대답이 엇갈렸다. 둘 다 말이 없어졌다.');
        },
      },
      {
        name: '상자', at: [[13, 5], [5, 9]],
        look: async () => {
          if (!F.boxOpen) {
            F.boxOpen = true;
            S.coins += 3; updateHUD();
            await narr('구석의 종이 상자. 안에 동전 몇 닢이 굴러다닌다. (동전 +3)');
            await narr('…그리고 얼굴이 지워진 인형 둘. 하나는 빨간 옷, 하나는 파란 옷.');
            await say(A, '……기분 나빠. 덮자.');
            return;
          }
          await narr('얼굴 없는 인형 둘이 나란히 누워 있다. 아까보다… 서로 가까워진 것 같다.');
        },
      },
      {
        name: '벽의 얼룩', at: [[15, 7], [15, 8], [15, 9]],
        look: async () => {
          await narr('벽에 사람 모양의 검은 얼룩이 번져 있다.\n가만히 보고 있으면, 조금씩 키가 자라는 것 같다.');
        },
        use: async (id) => {
          if (id !== 'lighter') return false;
          addCorr(0, 2); addCorr(1, 2);
          await narr('불빛을 비추자 얼룩이 움찔, 물러났다.\n…방금 그건 못 본 걸로 하자. (둘 다 침식 +2)');
          return true;
        },
      },
      {
        name: '문', at: [[9, 10], [10, 10]],
        look: async () => {
          await narr('녹슨 철문. 문패에 「302」. 손잡이 아래에 3자리 번호 자물쇠가 달려 있다.');
          const c = await menu(['번호를 맞춰 본다', '그만둔다'], '자물쇠');
          if (c !== 0) return;
          const code = await dial(3, '3자리 번호를 맞춘다');
          if (code === '203') { F.roomOpen = true; return; }
          wrong++;
          addCorr(0, 3); addCorr(1, 3);
          await narr(`철컥, 철컥. 열리지 않는다.\n대신 문 너머에서 누군가 같은 소리로 손잡이를 흔들었다. (둘 다 침식 +3)`);
          if (wrong >= 2 && !F.bedClue) await say('???', '…침대… 밑…', { kaii: true });
          else if (wrong >= 2 && F.bedClue) await say(B, `「거꾸로 기억한다」… 문에 적힌 숫자를 거꾸로 하면?`);
        },
      },
    ],
  });
}

// -------------------------------------------------------------
//  방탈출 — 304호 창고 (불을 켜고 단서를 모아 셔터 암호 풀기)
//  암호 유도: 병 라벨(빨7 파1 노4 검9) + 물의 양 순서(파>노>빨>검) → 1 4 7 9
// -------------------------------------------------------------
async function room304() {
  const A = N(0), B = N(1);
  const F = S.flags;
  if (!S.items.lighter) S.items.lighter = true;   // 라이터가 없으면 들려 준다
  scene('room', { dusk: true });
  await bang(1);
  await narr('야시장으로 가는 길목. 좁은 계단을 내려서자 등 뒤에서 철문이 쾅 닫혔다.\n문패엔 「304」. ……먼저 갇혔다던 그 방이다.');
  await say(B, '불부터 켜자. 아무것도 안 보여.');
  await persona(0, 'think');
  await narr('【방탈출】 방을 걸어 다니며 조사합니다. 먼저 등잔에 불을 붙이고, 단서를 모아 셔터의 4자리 암호를 푸세요.');
  await explore({
    map: 'room', arr: [[8, 7], [10, 7]], active: 0, dir: 'down', resetCoins: false,
    goal: '등잔에 불을 붙이고 · 셔터의 4자리 암호를 풀어 나가자',
    done: () => F.room304Open,
    exitRule: () => (F.room304Open ? 'end' : '셔터가 내려와 있다. 손잡이 옆 4자리 자물쇠를 풀어야 한다.'),
    spots: [
      {
        name: '등잔', at: [[14, 5], [14, 6]],
        look: async () => {
          if (F.lampLit) { await narr('심지가 타오르며 방을 노랗게 밝힌다.'); return; }
          await narr('벽에 걸린 낡은 기름 등잔. 심지가 아직 마르지 않았다.');
          const c = await menu(['라이터로 불을 붙인다', '그만둔다'], '등잔');
          if (c !== 0) return;
          F.lampLit = true;
          await narr('치익— 심지에 불이 옮겨붙었다.\n어둠이 물러나며, 선반과 벽의 물건들이 드러난다.');
          await persona(1, 'relief');
        },
        use: async (id) => {
          if (id !== 'lighter' || F.lampLit) return false;
          F.lampLit = true;
          await narr('라이터로 등잔에 불을 붙였다. 방이 노랗게 밝아진다.');
          return true;
        },
      },
      {
        name: '선반의 병 네 개', at: [[5, 5], [6, 5]],
        look: async () => {
          if (!F.lampLit) { await narr('너무 어두워 손끝에 유리병이 만져질 뿐이다. 불이 필요하다.'); return; }
          await narr('나란히 놓인 유리병 네 개. 라벨에 숫자가 적혀 있다.\n빨강 「7」 · 파랑 「1」 · 노랑 「4」 · 검정 「9」');
          await narr('담긴 물의 양이 저마다 다르다.\n파랑은 가득, 노랑은 반쯤, 빨강은 바닥에 조금, 검정은 텅 비었다.');
          if (!F.jarSeen) { F.jarSeen = true; await persona(0, 'think'); }
        },
      },
      {
        name: '벽에 붙은 쪽지', at: [[7, 4], [8, 4], [9, 4], [10, 4], [11, 4], [12, 4]],
        look: async () => {
          if (!F.lampLit) { await narr('벽에 종이 한 장이 붙어 있는 것 같지만, 어두워 읽을 수 없다.'); return; }
          F.noteSeen = true;
          await narr('304호 손님이 남긴 쪽지.\n「나가는 번호는 병에 있다.」');
          await narr('「물이 많은 병부터 차례로. 마른 병은 맨 뒤로.」\n「라벨의 숫자를 그 순서로 늘어놓아라.」');
          await say(B, '물이 많은 순서… 파랑, 노랑, 빨강, 검정.');
          await say(A, '라벨대로면… 1, 4, 7, 9.');
        },
      },
      {
        name: '셔터', at: [[9, 10], [10, 10]],
        look: async () => {
          await narr('녹슨 철제 셔터. 손잡이 옆에 4자리 번호 자물쇠가 달려 있다.');
          const c = await menu(['번호를 맞춰 본다', '그만둔다'], '셔터 자물쇠');
          if (c !== 0) return;
          const code = await dial(4, '4자리 번호를 맞춘다');
          if (code === '1479') {
            F.room304Open = true;
            await narr('철컹— 자물쇠가 떨어지고, 셔터가 드르륵 말려 올라갔다.');
            await persona(1, 'solve');
            await persona(0, 'thanks');
            return;
          }
          F.room304Fail = (F.room304Fail || 0) + 1;
          addCorr(0, 2); addCorr(1, 2);
          await narr('삐— 번호가 틀렸다. 셔터 안쪽에서 누군가 긁는 소리가 났다. (둘 다 침식 +2)');
          await persona(0, 'wrong');
          if (F.room304Fail >= 2) {
            if (!F.jarSeen) await say(B, '…선반의 병부터 봐야 할 것 같아. 숫자가 적혀 있었어.');
            else await say(B, '물이 많은 병부터야. 파랑·노랑·빨강·검정 순서로 라벨 숫자를 읽어.');
          }
        },
      },
    ],
  });
  if (G.pendingEnding) return;
  await narr('셔터 너머로 야시장의 붉은 불빛이 쏟아져 들어왔다.');
  await persona(0, 'relief');
}

// -------------------------------------------------------------
//  제1장 — 흑룡가 (탐색: P1)
// -------------------------------------------------------------
const BLOCK1 = {
  room: '지금은 방으로 돌아갈 때가 아니다.',
  teahouse: '찻집 문에 「준비 중」 팻말이 걸려 있다.',
  rooftop: '계단 위가 캄캄하다. 지금은 올라가고 싶지 않다.',
  tunnel: '맨홀 뚜껑이 꿈쩍도 하지 않는다.',
};

async function chapter1() {
  const A = N(0), B = N(1);
  scene('alley', {});
  await chapter('제1장', '흑룡가');
  await narr('302호를 나서자 좁은 골목이 펼쳐졌다. 빨래와 전선이 하늘을 가리고, 홍등은 낮인데도 켜져 있다.');
  await narr('신문 더미가 혼자 바스락거린다. 구석엔 맨발의 아이가, 안쪽엔 노란 도포의 노인이 보인다.');
  await say(B, fillAddr('{o}, {너가} 앞장서. 난 바로 뒤에 붙어 있을게.', 1, 0));
  await narr(`【탐색 파트】 ${J(A, '이', '가')} 직접 걸어 다닙니다. \n${J(B, '은', '는')} 뒤를 따라옵니다.`);
  await explore({
    map: 'alley', arr: [[10, 1], [11, 1]], active: 0,
    goal: '골목의 사람들(?)과 이야기하자 · 서쪽 출구 → 야시장',
    exitRule: (to) => (to === 'market' ? 'end' : BLOCK1[to]),
  });
  if (!S.flags.doshiMet) {
    scene('alley', {});
    await narr('서쪽 시장으로 향하려는데, 등 뒤에서 누군가 불렀다.');
    await say('진 도사', '이보게, 거기 둘! 잠깐 기다리게.');
    await doshiIntro();
  }
}

// -------------------------------------------------------------
//  제2장 — 야시장 (탐색: P2)
// -------------------------------------------------------------
async function chapter2() {
  const A = N(0), B = N(1);
  await room304();
  if (G.pendingEnding) return;
  scene('market', { dusk: true });
  await chapter('제2장', '야시장');
  await narr('해가 기울자 시장에 하나둘 불이 켜졌다.\n좌판 너머의 상인들은… 대부분 사람의 모양을 하고 있지 않았다.');
  await say(B, '…눈 마주치지 마. 그냥 지나가자.');
  await narr('김이 피어오르는 찜기 머리의 괴이가 둘 앞을 막아섰다.');
  await persona(0, 'scare');
  await kaii('만두 괴이', '◉◉ ♨♨♨ ▣! ◇ → 二', '만두! 갓 찐 만두! 처음 온 손님에겐 공짜야!');
  await persona(1, 'kaii');
  await narr('내민 만두에서 이상하게 달큰한 냄새가 난다.');
  await persona(1, 'food');
  const [a, b] = await joint(['받아 먹는다', '거절한다'], '만두를 먹을까?');
  if (a === 0 && b === 0) {
    addCorr(0, 8); addCorr(1, 8); addTrust(3);
    await narr('…맛있다. 무서울 만큼 맛있다. 둘은 말없이 서로를 보았다.\n(둘 다 침식 +8 · 같은 비밀을 나눴다, 신뢰 +3)');
  } else if (a === 0 || b === 0) {
    const e = a === 0 ? 0 : 1;
    await narr(`${N(e)}만 만두를 받아 삼켰다.`);
    await say(N(1 - e), `${addr(1 - e, e)}! 그걸 왜 먹어!`);
    addCorr(e, 8); addTrust(-3);
    await narr(`(${N(e)} 침식 +8, 신뢰 -3)`);
  } else if (a === 1) {
    await kaii('만두 괴이', '▼▼ ◇… ♨', '쳇. 다음엔 너희가 속이 될지도 모르지.');
    addTrust(2);
    await narr('둘은 동시에 고개를 저었다. (신뢰 +2)');
  }
  await narr('그때 얼굴 없는 노파가 손짓했다.');
  await say('얼굴 없는 할머니', '이리 오렴, 사람 아이들. 이걸 먹어. 사람이 먹는 밥이야.');
  addCorr(0, -5); addCorr(1, -5);
  await narr('따뜻한 주먹밥. 평범한 밥 냄새에 눈물이 날 것 같다. (둘 다 침식 -5)');
  await say('얼굴 없는 할머니', '너희 둘, 서로 얼굴 자주 봐 둬. 여기선 얼굴부터 잊어버리거든.');
  await say(A, fillAddr('{o}, 이번엔 {너가} 앞장서 줄래? 나 좀… 어지러워.', 0, 1));
  await say(B, '알았어. 내 뒤에 꼭 붙어.');
  await narr(`【탐색 파트】 ${J(B, '이', '가')} 걸어 다닙니다. ${J(A, '은', '는')} 뒤를 따라옵니다.`);
  await explore({
    map: 'market', arr: [[17, 6], [17, 5]], active: 1, dir: 'left',
    goal: '야시장을 둘러보자 · 동쪽 출구 → 다음으로',
    exitRule: () => 'end',
  });
}

// -------------------------------------------------------------
//  제3장 — 붉은 달의 찻집 (탐색: 잠입, 제한시간)
// -------------------------------------------------------------
async function chapter3() {
  const A = N(0), B = N(1);
  scene('alley', { dusk: true });
  await chapter('제3장', '붉은 달의 찻집');
  if (S.items.shoe) {
    await narr('골목으로 돌아오자, 맨발의 아이가 달려왔다.');
    await say('아랑', '……! 내… 빨간 신발!');
    await narr('아랑이 신발을 품에 꼭 안는다. 창백한 얼굴에 처음으로 웃음이 번졌다.');
    S.items.shoe = false; S.flags.shoeReturned = true; S.tablets.aran = true;
    await say('아랑', '고마워… 이거, 줄게. 내 진짜 이름이야.');
    await narr('【명패 획득】 작은 나무 명패. 서툰 글씨로 「阿蘭」.');
    await say('아랑', '그리고… 홍마마는 뒷방에 자기 이름을 숨겨 놨어.');
    await say('아랑', '혼자선 못 가. 하나가 홍마마를 붙잡고, 하나가 들어가야 해.');
    S.flags.aranTold = true;
  } else if (S.flags.aranPromise) {
    await say('아랑', '……신발.');
    await narr('약속을 지키지 못했다. 아랑은 고개를 떨군 채 그림자 속으로 사라졌다.');
  }
  scene('teahouse', { dusk: true });
  if (!S.flags.hongMet) {
    S.flags.hongMet = true;
    await say('홍마마', '어머, 302호 손님들이구나. 난 홍마마. 이 성채의 집주인 같은 사람이란다.');
  }
  await say('홍마마', '어서 오렴. 홍월다실(紅月茶室)에 온 걸 환영해.');
  await narr('찻집 안은 따뜻하고, 달콤한 향이 감돈다. 손님은 아무도 없다.');
  await say('홍마마', '자, 국화차란다. 피곤했지?');
  const [ta, tb] = await joint(['차를 마신다', '마시지 않는다'], '차를 마실까?');
  const drank = [ta === 0, tb === 0];
  if (drank[0] || drank[1]) {
    S.hongAff++;
    drank.forEach((d, i) => { if (d) addCorr(i, -8); });
    await narr(`${drank[0] && drank[1] ? '둘 다' : J(N(drank[0] ? 0 : 1), '만', '만')} 차를 마셨다. 머릿속의 웅웅거림이 가라앉는다. (마신 사람 침식 -8)`);
  } else {
    await say('홍마마', '어머, 경계심이 많구나. 그런 아이들이 오래가지… 호호.');
  }
  await say('홍마마', '흑룡성채는 좋은 곳이란다. 배고픔도, 늙음도, 이별도 없지.');
  await say('홍마마', '바깥세상은 너희를 금방 잊을 거야. 하지만 여긴 너희를 기억해. 영원히.');
  await say('홍마마', '그러니까… 여기서 살지 않을래? 302호는 이제 너희 방이야.');
  await narr('홍마마가 월병 하나를 반으로 갈라 내밀었다. 단면이 피처럼 붉다.');
  await say('홍마마', '한 입이면 이 성채가 너희 집이 된단다. 둘이 함께, 영원히.');
  const ok = await mooncake();
  if (!ok) return;

  await narr('홍마마가 찻주전자를 데우러 안쪽 주방으로 들어갔다.\n찻집엔 둘만 남았다.');
  if (S.flags.aranTold) await say(B, '…아랑이 말한 방, 분명 이 근처일 거야.');
  await teahouseInvestigate();
  if (G.pendingEnding || S.hongHostile) return;
  await say('홍마마', '밤이 깊으면 방으로 돌아가렴. 밤의 골목은… 위험하니까.');
}

async function teahouseInvestigate() {
  const F = S.flags;
  await investigate({
    done: () => F.teaDone,
    spots: [
      {
        name: '홍마마 (주방)',
        look: async () => {
          await narr('주방 쪽에서 콧노래가 들린다. 같은 소절만 몇 번이고 반복한다.');
          await say('홍마마', '왜 그러니? 차가 모자라니? 금방 갈게, 호호.');
          if (S.hongAff >= 2 && !F.hongTalk) {
            F.hongTalk = true;
            await say('홍마마', '…너희, 둘이 참 사이가 좋구나. 나한테도 그런 사람이 있었는데.');
            await say('홍마마', '이름이 뭐였더라. …생각이 안 나. 이상하지.');
          }
        },
      },
      {
        name: '찻잔',
        look: async () => {
          await narr('다 마신 찻잔 바닥에 무언가 비친다.');
          await narr('찻물 자국이 글씨처럼 번져 있다.\n「돌아가고 싶어」');
        },
      },
      {
        name: '향로',
        look: async () => {
          if (F.incense) { await narr('향은 다 타고 재만 남았다.'); return; }
          F.incense = true;
          addCorr(0, 2); addCorr(1, 2);
          await narr('달콤한 연기가 피어오른다. 숨을 들이쉬자 머릿속이 멍해진다.\n여기 계속 있고 싶어진다. (둘 다 침식 +2)');
        },
      },
      {
        name: '카운터 선반',
        look: async () => {
          if (!F.shelf) {
            F.shelf = true;
            S.coins += 2; updateHUD();
            await narr('주판 옆에 거스름돈이 놓여 있다. (동전 +2)');
          }
          await narr('두꺼운 장부가 펼쳐져 있다.\n「302호 — 두 명. 입주 예정.」\n「304호 — 입주 완료.」');
          await narr('304호 아래에는… 월병 그림이 그려져 있다.');
        },
      },
      {
        name: '붉은 문',
        look: async () => {
          await narr('카운터 너머, 노란 부적이 덕지덕지 붙은 붉은 문.\n틈새로 찬바람이 새어 나온다.');
          const c = await menu(['뒷방을 뒤질 계획을 세운다', '그만둔다'], '붉은 문');
          if (c !== 0) return;
          F.teaDone = true;
          await backroomPlan();
        },
      },
    ],
    exits: [
      { name: '찻집을 나선다', go: async () => { F.teaDone = true; await narr('둘은 찻집을 나설 채비를 했다.'); return true; } },
    ],
  });
}

async function backroomPlan() {
  const A = N(0), B = N(1);
  const [s1, s2] = await joint(['뒷방을 뒤진다', '그만둔다'], '홍마마가 자리를 비운 지금…');
  if (s1 === 0 && s2 === 0) {
    const [w1, w2] = await joint(
      [`${J(A, '이', '가')} 홍마마를 붙잡는다`, `${J(B, '이', '가')} 홍마마를 붙잡는다`],
      '누가 홍마마의 주의를 끌까? (남은 한 명이 몰래 들어간다)');
    let d;
    if (w1 === w2) { d = w1; addTrust(3); await narr('눈빛만으로 역할이 정해졌다. (신뢰 +3)'); }
    else { d = Math.random() < 0.5 ? 0 : 1; await narr(`의견이 갈렸다. 결국 ${J(N(d), '이', '가')} 미끼를 맡았다.`); }
    const s = 1 - d;
    await say(N(d), '저기, 홍마마! 이 찻잎은 어디서 나요? 성채 얘기도 더 해 주세요!');
    await say('홍마마', '어머, 궁금한 게 많구나. 호호, 이리 와 앉아 보렴.');
    await narr(`${J(N(s), '은', '는')} 그 틈에 뒷방 문으로 숨어들었다.\n【잠입】 25초 안에 명패를 찾아 문 밖으로 돌아오자! (${N(s)} 조작)`);
    const res = await explore({
      map: 'teahouse', arr: [[13, 4], [13, 3]], active: s, solo: true, openBack: true, dir: 'right',
      timer: 25 * 60, goal: '뒷방의 명패를 찾아 문 밖(왼쪽)으로 돌아오자',
      exitRule: () => '지금 나가면 들킨다!',
      onStep: (pl) => { if (S.tablets.hong && pl.x <= 13) finishExplore('ok'); },
      onTimeout: () => finishExplore('caught'),
    });
    scene('teahouse', { dusk: true });
    if (res === 'ok') {
      S.flags.stole = true;
      await narr(`${J(N(s), '은', '는')} 아무 일 없다는 듯 자리로 돌아왔다. 품속의 명패가 얼음처럼 차갑다.`);
      await say('홍마마', '…둘이서 무슨 비밀 얘기라도 했니?');
      await narr('홍마마는 웃고 있었다. 늘 그렇듯이. …눈만 빼고.');
    } else {
      await narr('……');
      await say('홍마마', '어디 가니?');
      await narr(`어느새 홍마마가 ${N(s)}의 바로 뒤에 서 있었다. 목이 기이한 각도로 기울어 있다.`);
      if (S.tablets.hong) { S.tablets.hong = false; await narr('손에 쥔 명패를 빼앗겼다.'); }
      await say('홍마마', '손버릇 나쁜 아이는… 집에 둘 수 없겠구나.');
      addCorr(s, 15);
      S.hongHostile = true;
      await narr(`(${N(s)} 침식 +15) 둘은 찻집에서 쫓겨났다.`);
    }
  } else if (s1 !== s2) {
    addTrust(-3);
    await narr('둘의 눈빛이 엇갈렸다. 결국 아무것도 하지 못했다. (신뢰 -3)');
  } else {
    addTrust(2);
    await narr('둘은 조용히 고개를 저었다. 괜히 일을 만들 필요는 없다. (신뢰 +2)');
  }
}

// 월병 — 둘 다 먹으면 메리배드엔딩. false 반환 시 진행 중단
async function mooncake() {
  await persona(0, 'food');
  const [a, b] = await joint(['월병을 먹는다', '먹지 않는다'], '월병을 먹을까?');
  if (a === 0 && b === 0) {
    await narr('둘은 눈을 마주쳤다. 그리고 동시에, 월병을 베어 물었다.');
    setEnding('merry');
    return false;
  }
  if (a === 0 || b === 0) {
    const e = a === 0 ? 0 : 1;
    await narr(`${N(e)}만 월병을 베어 물었다.`);
    await say('홍마마', '어머나. 반쪽만 먹으면, 반쪽만 집이 되는 거란다… 호호호.');
    addCorr(e, 30); addTrust(-10);
    await narr(`(${N(e)} 침식 +30, 신뢰 -10)`);
    return true;
  }
  await say('홍마마', '아쉬워라. 마음이 바뀌면 언제든 오렴. 월병은 식지 않으니까.');
  return true;
}

// -------------------------------------------------------------
//  제4장 — 마지막 밤 (탐색: 자유, 결말 선택)
// -------------------------------------------------------------
async function chapter4() {
  const A = N(0), B = N(1);
  scene('room', { night: true });
  await chapter('제4장', '마지막 밤');
  await narr('302호. 창밖의 네온이 천장을 붉게 물들인다.\n…몸이 무겁다. 이대로 잠들면 다시는 깨어나지 못할 것 같다.');
  await say(B, '진 도사가 그랬지. 오늘 밤 안에 끝내야 한다고.');
  await say(A, '…응.');
  await say(B, '있잖아. 만약 나만 괴이가 되면… 날 두고 가.');
  await sync('어떻게 대답할까?', ['"절대 안 두고 가."', '"…알았어."'],
    '둘의 대답이 겹쳤다. 어둠 속에서 피식 웃음이 새어 나왔다.', '엇갈린 대답 뒤로 어색한 침묵이 흘렀다.', 8, 3);
  await personaPair('night', 'night', 0);
  await narr(`[현재] 명패 ${tabletCount()}/4 · 통행증 ${S.items.pass ? '있음' : '없음'} · 신뢰 ${S.trust}`);
  await narr('갈 수 있는 길은 셋.\n옥상 사당에서 명패를 태우거나, 지하 수로의 문지기에게 가거나, 홍월다실의 월병을 받아들이거나.');
  await kwHide();
  if (G.pendingEnding) return;
  await narr('밤의 골목엔 그림자 괴이가 돌아다닌다. 닿으면 침식이 오른다.');
  const leader = await pickLeader('마지막 밤, 누가 앞장설까?');
  await explore({
    map: 'alley', arr: [[10, 1], [11, 1]], active: leader, resetCoins: true,
    goal: '옥상(동쪽 계단) / 지하 수로(맨홀) / 찻집(동쪽 문) 중 길을 고르자',
    exitRule: (to) => (to === 'market' ? '시장은 셔터가 내려져 있다.' : 'go'),
  });
}

// 마지막 밤의 숨기: 문 앞을 지나가는 거대한 그림자 (귀이부가 있으면 들킨 척 지나간다)
async function kwHide() {
  const A = N(0), B = N(1);
  await narr('그때, 복도 끝에서 철문이 하나씩 열리는 소리가 났다. 끼익. 끼익. 끼익.\n302호 문 아래 틈으로 붉은빛이 스며든다.');
  await say(B, '불 꺼! …숨자.');
  const c = await choose(['침대 밑으로 들어간다', '문 옆 벽에 바짝 붙는다', '창문 밖 난간으로 나간다'], 0, '어디로 숨을까?');
  await narr(['둘은 먼지 쌓인 침대 밑으로 몸을 밀어 넣었다.', '둘은 문 옆 벽에 등을 붙이고 숨을 멈췄다.', '둘은 창문을 넘어 녹슨 난간에 매달렸다. 아래는 까마득하다.'][c]);
  await narr('문이 저절로 한 뼘 열렸다. 천장에 닿을 만큼 커다란 그림자가 방 안을 들여다본다.\n수십 개의 명패가 그림자의 몸에서 딸그락거린다.');
  shake(1);
  if (S.items.charm) {
    await narr('주머니 속 귀이부가 뜨거워졌다. 그림자에게서 낮은 웅얼거림이 들린다.');
    await say('그림자', '…이 방은 비었군. 귀가 열린 자는, 데려가지 않는다.', { kaii: true });
    addTrust(3);
    await narr('문이 다시 닫혔다. 끼익 소리가 복도 반대편으로 멀어져 갔다. (신뢰 +3)');
    return;
  }
  await bang(2);
  if (c === 2) {
    addCorr(0, 6); addCorr(1, 6);
    await narr('그림자는 방을 한 바퀴 훑고 나갔다. 하지만 난간을 붙든 손이 얼어붙어, 한참 동안 놓이지 않았다. (둘 다 침식 +6)');
  } else {
    addCorr(0, 12); addCorr(1, 12);
    await narr('그림자의 손가락이 둘의 발목을 하나씩 짚고 지나갔다. 숫자를 세듯이. (둘 다 침식 +12)');
  }
  if (G.pendingEnding) return;
  await say(A, '…귀이부라도 있었으면.');
}

// =============================================================
//  탐색 파트 상호작용
// =============================================================

// ---------- 302호 ----------
Story.bed = async (p) => {
  await narr('나란히 놓인 침대 두 개. 눕고 싶은 유혹이 밀려온다.');
  const [a, b] = await joint(['잠든다', '깨어 있는다'], '잠들까? (오늘 밤 잠들면…)');
  if (a === 0 && b === 0) { setEnding('dead', { cause: 'swallowed' }); return; }
  if (a !== b) { await narr('한 사람이 다른 사람의 소매를 붙잡았다. "…안 돼. 일어나."'); return; }
  await narr('둘은 서로의 뺨을 두드리며 잠을 쫓았다.');
};

const MEMOS = [
  '탁자 위의 메모.\n「명패 넷을 옥상에서 태우면 꿈이 깨진다. — 304호」',
  '메모 뒷면.\n「문지기는 마음이 갈라진 둘을 같이 보내주지 않는대.」',
  '탁자에 칼로 새긴 글씨.\n「월병을 먹지 마. 먹지 마. 먹지 마. 맛있어. 먹지 마.」',
];
Story.table = async () => {
  if (G.mapId === 'room') {
    S.flags.memo = (S.flags.memo || 0) % MEMOS.length;
    await narr(MEMOS[S.flags.memo]);
    S.flags.memo++;
  } else await narr('찻잔 두 개가 놓인 탁자. 차는 아직 따뜻한데, 앉아 있던 사람은 없다.');
};
Story.neon = async () => {
  if (G.mapId === 'room') await narr('창밖으로 붉은 네온이 깜빡인다. 하늘이 보이지 않는다.');
  else await narr('네온 간판. 한자처럼 보이지만, 어느 나라 글자도 아니다.');
};

// ---------- 아랑 ----------
Story.aran = async (p) => {
  if (S.tablets.aran) {
    await say('아랑', '고마워… 내 이름, 꼭 태워 줘.');
    await say('아랑', '그리고 옥상의 우산 언니가 부르면… 절대 뒤돌아보면 안 돼.');
    return;
  }
  if (!S.flags.aranMet) {
    S.flags.aranMet = true;
    await narr('하얀 원피스를 입은 여자아이가 골목 구석에 서 있다. 맨발이다.');
    await say('아랑', '……신발.');
    await say('아랑', '내 빨간 신발… 잃어버렸어. 시장… 상자 뒤에….');
    await say('아랑', '무서워서… 못 가.');
    const c = await choose(['"우리가 찾아 줄게."', '"…미안, 우리도 바빠."'], p);
    if (c === 0) {
      S.flags.aranPromise = true;
      await say('아랑', '…정말? …약속.');
      await narr(`아랑이 ${N(p)}의 새끼손가락을 잡았다. 얼음장처럼 차갑다.`);
      await say('아랑', '그리고… 마작 아저씨는 「北」을 제일 좋아해. 비밀이야.');
      S.flags.northHint = true;
    } else if (c === 1) {
      await say('아랑', '……응. 다들 그래.');
    }
    return;
  }
  if (S.night) await say('아랑', '…신발, 끝내 못 찾았구나.');
  else await say('아랑', '신발… 시장… 상자 뒤에….');
};

Story.pickShoe = async (p) => {
  await narr('쌓인 상자 틈에 작고 빨간 구두 한 짝이 끼어 있다.');
  const c = await choose(['줍는다', '그냥 둔다'], p);
  if (c !== 0) return;
  S.items.shoe = true;
  addCorr(p, 5);
  await narr('【빨간 구두 획득】' + (S.flags.aranMet ? ' 아랑의 신발이다.' : ' 아이의 신발 같다.'));
  await narr(`…상자 틈 사이로, 무언가가 ${N(p)}를 보고 있었던 것 같다. (${N(p)} 침식 +5)`);
};

// ---------- 신문팔이 (특수문자) ----------
const NEWS = [
  ['「홍월다실 뒷방의 비밀 — 주인이 한눈을 팔 때만 문이 열린다」', '삽화: 찻집 주인과 이야기하는 사람, 그리고 몰래 문으로 들어가는 또 한 사람.'],
  ['「지하 수로 문지기, 통행증 없는 자는 돌려보내」 — 통행증은 본지 가판대에서 판매 중', '삽화: 맨홀과 가면 쓴 형체.'],
  ['「옥상 사당의 쌍원(雙圓) — 같은 마음의 둘만이 불을 지필 수 있다」', '삽화: 붉은 원 두 개 위에 선 두 사람.'],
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
    if (S.items.pass) { await kaii('신문팔이', '◎◎. ◇◇ ▲ 一', '이미 갖고 있잖아. 한 장이면 충분해… 마음이 하나라면.'); return; }
    await kaii('신문팔이', '◎¤◎ ▲▲▲ 十 ◇… ◈ 二 ≠ 一', '통행증? 있지. 열 닢. 근데 알아 둬. 마음이 갈라진 둘은 한 장으로 같이 못 나가.');
    const b = await choose(['산다 (10전)', '안 산다'], p);
    if (b !== 0) return;
    if (S.coins < 10) { await kaii('신문팔이', '✕✕ ¤¤… ▼▼', '돈이 모자라잖아. 킥킥.'); return; }
    S.coins -= 10;
    S.items.pass = true;
    await narr('【통행증 획득】 누렇게 바랜 종이. 「出」 한 글자가 붉게 찍혀 있다.');
  } else if (c === 2) {
    if (S.tablets.paper) { await kaii('신문팔이', '…… ◇', '…내 이름은 이미 너희 손에 있어. 조용히 불러 줘.'); return; }
    await kaii('신문팔이', '◈? ▤▤ ◇◇◇ ?? ∴∴ ◎', '내 명패? 수수께끼를 맞히면 주지.');
    await kaii('신문팔이', '◈ ≡ ◎◎◎… ◇ ✕ ◎ —— ▼ ※ ◇!', '「나는 이름이 있지만 아무도 부르지 않는다. 내 이름을 부르는 순간, 나는 깨진다.」 …나는 뭘까?');
    const und = canUnderstand();
    if (!und) await narr('(…무슨 말인지 하나도 모르겠다. 감으로 골라야 한다.)');
    const a = await choose(und ? ['침묵', '그림자', '이름', '거울'] : ['◆◇', '▲△', '●○', '■□'], p);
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
Story.stall = async () => { await narr('신문 가판대. 쌓인 신문의 글자가 전부 기묘한 기호다.'); };

// ---------- 진 도사 ----------
async function doshiIntro() {
  S.flags.doshiMet = true;
  await say('진 도사', '허, 자네들도 「길 잃은 자」로군. 나는 진(陳)가일세. 여기 갇힌 지 서른 해가 넘었지.');
  await say('진 도사', '이 성채는 괴이들의 꿈이야. 꿈의 기둥은 넷. 그들의 「진짜 이름」이 새겨진 명패가 있지.');
  await say('진 도사', '명패 넷을 옥상 사당에서 태우면 꿈이 깨지고, 괴이들도 모두 사라진다네.');
  await say('진 도사', '다만 불은 두 사람이 같은 마음으로 지펴야 해. 서로를 믿지 못하면… 불길은 하나를 삼키지.');
  await say('진 도사', '그게 무섭다면 지하 수로의 문지기에게 통행증을 보이게. 성채는 남겠지만, 자네들은 나갈 수 있어.');
  await say('진 도사', '그리고 명심하게. 이 꿈속에서 「잠」이 들면 끝이야. 오늘 밤 안에 결판을 내.');
}
Story.doshi = async (p) => {
  if (!S.flags.doshiMet) {
    await narr('누런 도포를 입은 노인이 쪼그려 앉아 부적을 접고 있다.');
    await doshiIntro();
  }
  const opts = ['명패 이야기', '"영감님은 왜 안 나가세요?"'];
  if (!S.items.charm) opts.push('귀이부(鬼耳符)에 대해 묻는다');
  if (S.night) opts.push('정화를 부탁한다 (3전)');
  opts.push('떠난다');
  const c = await choose(opts, p);
  const sel = opts[c];
  if (!sel) return;
  if (sel === '명패 이야기') {
    const hints = [];
    if (!S.tablets.aran) hints.push('· 골목의 맨발 아이 — 잃어버린 걸 찾아 주게.');
    if (!S.tablets.mahjong) hints.push('· 시장의 마작판 — 두 사람이 같은 바람을 맞혀야 하지.');
    if (!S.tablets.paper) hints.push('· 신문팔이 — 녀석의 수수께끼를 풀게. 말을 알아들어야겠지만.');
    if (!S.tablets.hong) hints.push('· 홍마마 — 뒷방에 숨겼다더군. 하나가 붙잡고, 하나가 들어가야지.');
    await say('진 도사', `모은 명패는 ${tabletCount()}개로군.`);
    if (hints.length) await say('진 도사', hints.join('\n'));
    else await say('진 도사', '넷 다 모았군…! 옥상으로 가게. 같은 마음으로 불을 지피게.');
    if (S.trust < 60) await say('진 도사', '…자네들, 아직 서로를 온전히 믿진 못하는 얼굴이야. 그대로 불을 지피면 위험해.');
  } else if (sel.startsWith('"영감님')) {
    await say('진 도사', '……나와 함께 온 친구가 있었지.');
    await say('진 도사', '우린 문 앞에서 서로를 믿지 못했어. 문은 하나만 통과시켰고… 남은 게 나야.');
    await say('진 도사', '자네들은 서로 손을 놓지 말게.');
  } else if (sel.startsWith('귀이부')) {
    await say('진 도사', '괴이의 말을 알아듣게 해 주는 부적이네. 다만 귀가 열리면… 저쪽도 자네를 알아보지.');
    const b = await choose(['받는다 (침식 +10)', '사양한다'], p);
    if (b === 0) {
      S.items.charm = true;
      addCorr(p, 10);
      await narr(`【귀이부 획득】 귓가로 수백 개의 속삭임이 밀려든다. (${N(p)} 침식 +10)`);
    }
  } else if (sel.startsWith('정화')) {
    if (S.purified) { await say('진 도사', '한 번이면 족해. 내 기운도 한계가 있네.'); return; }
    if (S.coins < 3) { await say('진 도사', '향 살 돈은 있어야지. 세 닢일세.'); return; }
    S.coins -= 3; S.purified = true;
    addCorr(0, -15); addCorr(1, -15);
    await narr('도사가 부적을 태워 둘의 이마에 재를 찍었다. 머릿속이 맑아진다. (둘 다 침식 -15)');
  }
};

// ---------- 야시장 ----------
Story.mandu = async (p) => {
  await kaii('만두 괴이', '◉◉ ♨♨♨ ▣! 一 ¤', '만두 더 먹을래? 이번엔 한 닢.');
  const c = await choose(['"속에 뭐가 들었어요?"', '떠난다'], p);
  if (c === 0) {
    await kaii('만두 괴이', '♨… ◇◇◇ ◎ ▼▼', '길 잃은 것들은… 아주 맛있지.');
    if (canUnderstand()) { addCorr(p, 3); await narr(`…들어 버렸다. (${N(p)} 침식 +3)`); }
  }
};
Story.granny = async (p) => {
  await say('얼굴 없는 할머니', '저 상자 더미 뒤엔 가지 마. 뭔가 숨어 있어. …아이 신발 같은 게 굴러가는 걸 봤지만.');
  await say('얼굴 없는 할머니', '마작판 손들은 둘이 같은 바람을 맞히면 좋아한단다.');
};
Story.mahjong = async (p) => {
  await kaii('마작 괴이', '▦▦ ◇◇ 三¤ ◎? ≡≡ 二 → ◈', '한 판 할 텐가? 판돈은 세 닢. 둘이서 같은 바람을 맞히면… 특별한 걸 주지.');
  if (!S.flags.mjMet) { S.flags.mjMet = true; await narr('테이블 위의 네 개의 손이 패를 섞는다. 몸은 없다. 손만 있다.'); }
  const c = await choose(['한 판 한다 (3전)', '떠난다'], p);
  if (c !== 0) return;
  if (S.coins < 3) { await kaii('마작 괴이', '✕✕ ¤', '판돈도 없이 앉지 마라.'); return; }
  S.coins -= 3;
  await narr('손들이 패 하나를 엎어 놓았다. 뒤에 있던 동료도 몸을 숙여 들여다본다.');
  const win = Math.random() < 0.6 ? 3 : Math.floor(Math.random() * 4);
  const [a, b] = await joint(['東 (동)', '南 (남)', '西 (서)', '北 (북)'], '이번 판의 바람은? (두 사람이 각자 고른다)');
  if (a < 0) return;
  await narr(`패가 뒤집혔다 — 「${'東南西北'[win]}」.`);
  const ha = a === win, hb = b === win;
  if (ha && hb) {
    addTrust(3);
    if (!S.tablets.mahjong) {
      S.tablets.mahjong = true; S.coins += 6;
      await kaii('마작 괴이', '◎◎◎!! ▦▦▦ → ◈', '둘 다 맞혔군! 약속대로 주지… 내 이름을.');
      await narr('【명패 획득】 「四手」 — 네 개의 손. (동전 +6, 신뢰 +3)');
    } else { S.coins += 8; await narr('둘 다 맞혔다! 손들이 박수를 친다. (동전 +8, 신뢰 +3)'); }
  } else if (ha || hb) {
    S.coins += 6;
    await narr(`${J(N(ha ? 0 : 1), '이', '가')} 맞혔다! (동전 +6)`);
    await kaii('마작 괴이', '◇… 一 ≠ 二', '한 사람만 맞혀선 특별한 건 못 주지.');
  } else {
    await narr('둘 다 틀렸다. 손들이 동전을 쓸어 갔다.');
  }
};

// ---------- 찻집 ----------
Story.hong = async (p) => {
  if (S.hongHostile || S.flags.stole) {
    await say('홍마마', S.flags.stole ? '…내 이름을 가져간 게 너희였구나. 착한 아이들인 줄 알았는데.' : '…또 왔니, 손버릇 나쁜 아이들.');
    await narr('홍마마의 목이 기이한 각도로 꺾였다. 찻집의 등불이 한꺼번에 붉어진다. (둘 다 침식 +15)');
    addCorr(0, 15); addCorr(1, 15);
    S.hongHostile = true;
    await narr('정신을 차려 보니, 둘은 골목 바닥에 내동댕이쳐져 있었다.');
    enterMap('alley', [[18, 5], [18, 6]]);
    return;
  }
  await say('홍마마', '어머, 돌아왔구나. 결심이 섰니?');
  await say('홍마마', '월병은 아직 따뜻하단다. 둘이 함께, 영원히.');
  await mooncake();
};
Story.backdoor = async () => { await narr('노란 부적이 붙은 붉은 문. 꿈쩍도 하지 않는다.'); };
Story.burner = async () => { await narr('청동 향로. 가느다란 향 연기가 뒷방 쪽으로 빨려 들어간다.'); };
Story.shrine = async () => {
  if (S.tablets.hong) await narr('위패단. 「紅月」이 놓여 있던 자리만 비어 있다.');
  else await narr('붉은 위패단. 무언가를 모셔 둔 자리 앞에 명패 하나가 놓여 있다.');
};
Story.pickHongTablet = async (p) => {
  await narr('위패단 앞의 명패를 집어 들었다. 「紅月」.');
  S.tablets.hong = true;
  addCorr(p, 5);
  await narr(`【명패 획득】 「紅月」 — 붉은 달. 손끝이 타는 듯 뜨겁다. (${N(p)} 침식 +5)\n…서둘러 돌아가자!`);
};

// ---------- 옥상 ----------
Story.pickCharm = async (p) => {
  await narr('바닥에 노란 부적 한 장이 떨어져 있다. 붉은 글씨가 꿈틀거리는 것 같다.');
  const c = await choose(['줍는다 (침식 +10)', '그냥 둔다'], p);
  if (c !== 0) return;
  S.items.charm = true;
  addCorr(p, 10);
  await narr(`【귀이부 획득】 이제 괴이의 말을 알아들을 수 있다. (${N(p)} 침식 +10)`);
};
Story.umbrella = async (p) => {
  if (S.flags.umbrellaDone) {
    await say('우산 쓴 여자', '……불은, 둘의 마음이 같을 때만 깨끗하게 타.');
    return;
  }
  await narr('빨간 우산을 쓴 여자가 등을 보인 채 서 있다. 비는 내리지 않는데.');
  await say('우산 쓴 여자', `${N(p)}…. 네 뒤에, 누가 있어.`);
  await say('우산 쓴 여자', '봐 봐. 뒤를 돌아봐.');
  const c = await choose(['뒤돌아본다', '돌아보지 않는다'], p);
  if (c === 0) { setEnding('dead', { cause: 'umbrella', who: p }); return; }
  if (c < 0) return;
  await narr(`${J(N(p), '은', '는')} 앞만 보았다. 등 뒤의 숨결이 천천히 멀어진다.`);
  await say('우산 쓴 여자', '…착하구나. 상으로 알려 줄게.');
  await say('우산 쓴 여자', '명패를 태울 때 하나라도 망설이면, 불은 망설인 쪽을 먹어.');
  await say('우산 쓴 여자', '서로를 덜 믿어도… 불은 더 약한 쪽을 먹지.');
  S.coins += 3; S.flags.umbrellaDone = true;
  await narr('여자의 발치에서 동전이 굴러왔다. (동전 +3)');
};
Story.statue = async () => {
  await narr('얼굴이 깎여 나간 석상. 앞의 바닥에 붉은 원 두 개가 그려져 있다.');
};
Story.altar = async () => {
  const n = tabletCount();
  if (n < 4) {
    await narr(`붉은 원 두 개가 그려진 제단. 둘이 원 위에 서자 향로가 미세하게 떨렸다.\n하지만 태울 이름이 부족하다. (명패 ${n}/4)`);
    return;
  }
  await narr('둘은 각자 붉은 원 위에 섰다. 네 개의 명패를 제단에 올린다.\n阿蘭, 四手, 默, 紅月 — 향로에 불씨를 대자, 성채 전체가 숨을 죽였다.');
  await say('홍마마', '그만둬…! 여기가 너희 집이야! 배고픔도, 이별도 없는 곳이라고!');
  await say('???', '◈◈◈ ◇◇◇ ※※※ !!!!', { kaii: true, trans: canUnderstand() ? '태우지 마 태우지 마 태우지 마' : undefined });
  await bang(3);
  blood(2);
  await narr('골목 곳곳에서 괴이들의 비명이 터져 나온다.');
  const [a, b] = await joint(['불을 지핀다', '…멈춘다'], '불을 지필까? (둘의 마음이 같아야 한다)');
  if (a < 0) return;
  if (a === 0 && b === 0) {
    if (S.trust >= 60) { await narr('두 사람의 손이 동시에 향로에 닿았다.'); setEnding('true'); }
    else {
      const v = S.corr[0] >= S.corr[1] ? 0 : 1;
      await narr('불은 붙었다. 하지만 맞잡은 두 손 사이엔, 보이지 않는 틈이 있었다.');
      setEnding('dead', { cause: 'ritual', who: v });
    }
    return;
  }
  if (a === 1 && b === 1) { await narr('둘은 손을 거두었다. 아직은… 때가 아니다.'); return; }
  const h = a === 1 ? 0 : 1;
  await narr(`${N(h)}의 손이 떨렸다. 불길이 ${N(h)} 쪽으로 혀를 날름거리고는, 꺼졌다.`);
  addCorr(h, 15); addTrust(-10);
  await narr(`(${N(h)} 침식 +15, 신뢰 -10)`);
};

// ---------- 지하 수로 ----------
Story.gatekeeper = async () => {
  await kaii('문지기', '▓▓ ◇ ⌘?', '…통행증.');
  if (!S.items.pass) { await kaii('문지기', '✕✕. ◇◇◇◇ ▼', '없으면 돌아가라. 여긴 산 것들의 길이다.'); return; }
  await narr('통행증을 내밀자, 가면 아래에서 낮은 웃음이 새어 나왔다.');
  await kaii('문지기', '◎. 二? 一?', '종이는 한 장. 둘인가, 하나인가.');
  const [a, b] = await joint(['함께 나간다', '아직 남는다'], '성채를 떠날까?');
  if (a < 0) return;
  if (a === 0 && b === 0) {
    if (S.trust >= 40) { await narr('문지기가 천천히 옆으로 비켜섰다.'); setEnding('happy'); }
    else {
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
Story.gateBars = async () => { await narr('녹슨 철창 너머로 희미한 빛이 새어 들어온다. 바깥의 냄새가 난다.'); };
Story.water = async () => { await narr('검은 물이 흐른다. 수면 아래에서 무언가가 이쪽을 올려다보고 있다.'); };

// =============================================================
//  엔딩
// =============================================================
const ENDING_ORDER = ['true', 'happy', 'merry', 'lone', 'dead'];
const ENDINGS = {
  true: {
    cls: 'e-true', label: 'TRUE END', title: () => '깨어난 꿈',
    lines: () => [
      '네 개의 이름이 불길 속에서 하나씩 불렸다. 阿蘭, 四手, 默, 紅月.',
      '골목의 네온이 하나둘 꺼지고, 괴이들은 웃는 얼굴로, 혹은 우는 얼굴로 재가 되어 흩어졌다.',
      '빨간 구두를 신은 아랑이 손을 흔들었다. 진 도사가 삼십 년 만에 하늘을 올려다보았다.',
      `눈을 떴을 때, ${J(N(0), '과', '와')} ${J(N(1), '은', '는')} 침사추이의 새벽 골목에 서 있었다.`,
      '맞잡은 손은, 끝까지 놓지 않았다.',
      '— 흑룡성채는 이제 어디에도 없다.',
    ],
    fates: () => [0, 1].map((i) => S.corr[i] >= 40
      ? ['귀환', '현실로 돌아왔다. 그래도 가끔, 꿈속에서 괴이들의 말이 또렷하게 들린다.']
      : ['귀환', '현실로 돌아왔다. 새벽 골목의 차가운 공기를 오래도록 기억했다.']),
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
    fates: () => [0, 1].map((i) => S.corr[i] >= 40
      ? ['탈출', '살아서 나왔다. 하지만 붉은 네온 아래에선 그림자가 한 박자 늦게 따라온다.']
      : ['탈출', `살아서 나왔다. ${J(N(1 - i), '과', '와')} 매년 그날 새벽, 같은 골목 앞에서 만난다.`]),
  },
  merry: {
    cls: 'e-merry', label: 'MERRY BAD END', title: () => '영원한 302호',
    lines: () => [
      '월병은 달았다. 아주, 아주 달았다.',
      `배고픔도 두려움도 사라졌다. ${J(N(0), '과', '와')} ${J(N(1), '은', '는')} 302호의 새 주민이 되었다.`,
      '길 잃은 여행자가 골목에 들어오면, 둘은 웃으며 인사한다.',
      '「어서 와. 여긴 좋은 곳이야. 배고픔도, 이별도 없거든.」',
      '둘의 얼굴이 조금씩 흐려져 간다는 것만 빼면 — 행복한 나날이었다.',
    ],
    fates: () => [
      ['302호 주민', `홍월다실에서 차를 따른다. ${N(1)}의 이름은 아직 기억한다. 아마도.`],
      ['302호 주민', `골목 입구에서 길 잃은 사람을 기다린다. ${J(N(0), '이', '가')} 옆에 있으니 괜찮다.`],
    ],
  },
  lone: {
    cls: 'e-lone', label: 'BAD END', title: () => '남겨진 사람',
    lines: (info) => {
      const L = N(info.left), W = N(1 - info.left);
      return [
        '문은 하나만 통과시켰다.',
        `${J(W, '은', '는')} 수로를 빠져나와 새벽의 홍콩에 섰다. 돌아봤지만, 맨홀은 이미 닫혀 있었다.`,
        `${J(L, '을', '를')} 부르는 목소리가 오래도록 골목에 메아리쳤다.`,
        `……삼십 년 후. 흑룡성채의 늙은 도사가 된 ${J(L, '은', '는')}, 새로 흘러든 두 사람에게 말한다.`,
        '「자네들은… 서로 손을 놓지 말게.」',
      ];
    },
    fates: (info) => [0, 1].map((i) => (i === info.left
      ? ['남겨짐', '문 너머에 남았다. 삼십 년 뒤, 성채의 늙은 도사가 되어 길 잃은 사람들을 돕는다.']
      : ['홀로 귀환', `혼자 돌아왔다. 밤마다 침사추이 뒷골목을 헤매며 ${N(info.left)}의 이름을 부른다.`])),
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
        '둘은 나란히 누워 눈을 감았다.',
        '아침은 오지 않았다. 창밖의 네온만이 영원히 깜빡인다.',
        `${J(N(0), '과', '와')} ${J(N(1), '은', '는')}, 흑룡성채의 벽 속 얼룩이 되었다.`,
      ];
    },
    fates: (info) => {
      const w = info.who;
      if (info.cause === 'kaii') return [0, 1].map((i) => (i === w
        ? ['괴이화', '사람의 말을 잃었다. 지금도 골목 어딘가에서 기호로 된 노래를 부른다.']
        : ['삼켜짐', `${N(w)}의 손을 끝까지 놓지 않았다. 그래서 함께 성채의 일부가 되었다.`]));
      if (info.cause === 'umbrella') return [0, 1].map((i) => (i === w
        ? ['실종', '뒤를 돌아본 순간 사라졌다. 옥상에는 빨간 우산 하나만 남았다.']
        : ['남겨짐', `혼자 남았다. 비 오는 밤이면 빨간 우산 아래에서 ${N(w)}의 목소리가 들린다.`]));
      if (info.cause === 'ritual') return [0, 1].map((i) => (i === w
        ? ['소멸', '불길에 삼켜졌다. 이름조차 남지 않아, 아무도 기억하지 못한다.']
        : ['생존', '살아남았지만, 누구를 잃었는지 끝내 떠올리지 못한다.']));
      return [['벽 속 얼룩', '302호 벽에 번진 얼룩이 되었다. 옆의 얼룩과 손을 맞잡은 모양으로.'],
        ['벽 속 얼룩', '302호 벽에 번진 얼룩이 되었다. 새 손님이 오면 아주 조금 움직인다.']];
    },
  },
};
const ENDING_NAMES = {
  true: 'TRUE END — 깨어난 꿈', happy: 'HAPPY END — 새벽의 빛', merry: 'MERRY BAD END — 영원한 302호',
  lone: 'BAD END — 남겨진 사람', dead: 'GAME OVER — 괴이화 / 사망',
};
const ENDING_HINTS = {
  true: '명패 넷, 그리고 깊은 신뢰.', happy: '통행증과 함께, 문 앞에서.', merry: '붉은 달이 내미는 달콤한 것.',
  lone: '문은 갈라진 마음을 알아본다.', dead: '침식, 뒤돌아봄, 망설임, 혹은 잠.',
};
