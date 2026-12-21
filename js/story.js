'use strict';
// =============================================================
//  이야기 공용 — 이름·조사 처리, 함께 선택, 엔딩 목록 (각 이야기는 idol.js / school.js)
//  say / narr / kaii / choose / joint / explore / scene / chapter 는 engine.js
// =============================================================

const NAMES = ['하진', '서우'];                // 커스터마이징에서 변경됨
const PCOL = ['#ff6a6a', '#6ab4ff']; // 캐릭터 만들기의 「대화 색」으로 바뀐다
const NPC_COL = { '???': '#b07aff' };
// 화자 이름 → 맵 NPC id (말풍선 표시용)
const NPC_ID_OF = {};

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

// 조사 지점의 스크립트 (각 이야기가 채운다)
const Story = {};

// 엔딩: 각 이야기가 Object.assign 으로 채운다
const ENDINGS = {};
const ENDING_NAMES = {};
const ENDING_HINTS = {};
