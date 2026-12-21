'use strict';
// =============================================================
//  맵 데이터 (20 x 15 타일). 각 이야기(idol.js, school.js)가 MAPS 에 자기 맵을 더한다.
// =============================================================

const MAPS = {};

// 맵 크기 검증 (개발용)
for (const [id, m] of Object.entries(MAPS)) {
  if (m.rows.length !== 15) console.warn('map rows', id, m.rows.length);
  m.rows.forEach((r, i) => { if (r.length !== 20) console.warn('map width', id, i, r.length); });
}
