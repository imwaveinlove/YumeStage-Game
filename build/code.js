// 입장 코드 바꾸기:  npm run code -- <코드> <이야기...>
//   예) npm run code -- RAIN2006 school       → 학교괴담을 여는 코드를 RAIN2006 으로
//       npm run code -- PREVIEW subway park   → 지하철·놀이공원을 여는 코드를 하나 더(같은 이야기 목록이면 교체)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [code, ...stages] = process.argv.slice(2);
if (!code || !stages.length) { console.log('사용법: npm run code -- <코드> <이야기...>  (이야기: idol school subway park)'); process.exit(1); }
const norm = code.replace(/\s+/g, '').toUpperCase();
const h = crypto.createHash('sha256').update('yume:' + norm).digest('hex');
const file = path.join(__dirname, '..', 'js', 'codes.js');
let src = fs.readFileSync(file, 'utf8');
const list = JSON.parse(src.match(/const STAGE_CODES = (\[[\s\S]*?\]);/)[1].replace(/(\w+):/g, '"$1":').replace(/'/g, '"').replace(/,\s*([\]}])/g, '$1'));
const key = stages.slice().sort().join(',');
const kept = list.filter((c) => c.stages.slice().sort().join(',') !== key);
kept.push({ h, stages });
const body = kept.map((c) => `  { h: '${c.h}', stages: [${c.stages.map((s) => `'${s}'`).join(', ')}] },`).join('\n');
src = src.replace(/const STAGE_CODES = \[[\s\S]*?\];/, `const STAGE_CODES = [\n${body}\n];`);
fs.writeFileSync(file, src);
console.log(`코드 「${norm}」 → ${stages.join(', ')} 저장했습니다. npm run build 후 커밋하세요.`);
