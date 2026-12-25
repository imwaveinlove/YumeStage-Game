// 리버스 엔지니어링을 어렵게 하는 난독화 빌드.
//   - js/ 의 원본을 로드 순서대로 하나로 합쳐 난독화 → dist/app.min.js
//   - dist/index.html 은 그 한 파일만 불러온다. style.css 는 그대로 복사.
// 주의: 브라우저가 실행하려면 결국 코드를 해독하므로, 난독화는 "읽기 어렵게" 만들 뿐
//       완전한 암호화(복원 불가)는 클라이언트 JS에서는 불가능하다.
const fs = require('fs');
const path = require('path');
const JO = require('javascript-obfuscator');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const FILES = ['js/jj-sprite.js', 'js/sprites.js', 'js/story.js', 'js/maps.js', 'js/persona.js', 'js/codes.js', 'js/engine.js', 'js/song-beats.js', 'js/idol.js', 'js/school.js', 'js/fx.js', 'js/illust.js', 'js/epilogue.js', 'js/opening.js'];

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// 로드 순서대로 이어 붙인다 (전역 이름은 그대로 두어야 파일 간 참조가 유지된다)
const src = FILES.map((f) => `/* ${f} */\n` + fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');

const out = JO.obfuscate(src, {
  compact: true,
  renameGlobals: false,          // 전역(say, NAMES, PALS, Story, JJ…)은 보존 — 파일 간 공유
  identifierNamesGenerator: 'hexadecimal',
  stringArray: true,
  stringArrayEncoding: ['base64'],
  stringArrayThreshold: 0.75,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  splitStrings: true,
  splitStringsChunkLength: 8,
  numbersToExpressions: true,
  simplify: true,
  selfDefending: true,
  transformObjectKeys: true,
  unicodeEscapeSequence: false,
  // 캔버스 게임 루프 성능을 위해 무거운 변형은 끈다
  controlFlowFlattening: false,
  deadCodeInjection: false,
}).getObfuscatedCode();

fs.writeFileSync(path.join(DIST, 'app.min.js'), out);
fs.copyFileSync(path.join(ROOT, 'style.css'), path.join(DIST, 'style.css'));
// 갈무리 폰트 (SIL OFL 1.1) 도 함께 복사
fs.mkdirSync(path.join(DIST, 'fonts'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'fonts'))) fs.copyFileSync(path.join(ROOT, 'fonts', f), path.join(DIST, 'fonts', f));
fs.rmSync(path.join(DIST, 'audio'), { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'audio'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'audio'))) fs.copyFileSync(path.join(ROOT, 'audio', f), path.join(DIST, 'audio', f));

// 브라우저가 예전 파일을 붙잡지 않도록, 원본 index.html 의 js·css 주소 끝에 빌드 번호(?v=)를 새로 붙인다.
//  (GitHub Pages 는 원본 index.html 을 그대로 내보낸다)
const VER = Date.now().toString(36);
let rootHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
rootHtml = rootHtml.replace(/(src="js\/[^"?]+\.js|href="style\.css)(\?v=[0-9a-z]+)?"/g, `$1?v=${VER}"`);
fs.writeFileSync(path.join(ROOT, 'index.html'), rootHtml);

// index.html: 여러 개의 <script> 를 한 줄로 교체
let html = rootHtml;
html = html.replace(/<script src="js\/[^"]+"><\/script>\s*/g, '');
html = html.replace('</body>', `<script src="sfx-data.js?v=${VER}"></script>\n<script src="app.min.js?v=${VER}"></script>\n</body>`);
// 효과음 데이터는 큰 문자열이라 난독화하지 않고 그대로 복사
fs.copyFileSync(path.join(ROOT, 'js/sfx-data.js'), path.join(DIST, 'sfx-data.js'));
fs.writeFileSync(path.join(DIST, 'index.html'), html);

const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log('dist/app.min.js', kb(out.length), '(원본', kb(src.length) + ')');
console.log('dist/index.html, dist/style.css 복사 완료');
