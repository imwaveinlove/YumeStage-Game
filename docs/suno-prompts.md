# 꿈의 무대 · Suno 프롬프트 (가사 없는 연주곡)

「꿈의 무대」 리듬 배틀에 쓰는 세 곡을 Suno로 다시 만들 때 쓰는 프롬프트입니다.
곡마다 버전 3가지가 있습니다.

- **A 무대판**: 게임 속 리듬 배틀에 그대로 쓰는 버전. 박이 또렷하고 30~40초 안에 클라이맥스가 옵니다.
- **B 결승판**: 같은 곡을 더 크고 화려하게. 결승 무대, 에필로그 영상용.
- **C 대기실판**: 같은 분위기를 힘을 빼고. 대기실 탐색, 타이틀, 엔딩 화면 배경용.

프롬프트 형식은 [awesome-suno-prompts](https://github.com/imwaveinlove/awesome-suno-prompts)를 따랐습니다.
스타일 칸에 장르 → 악기 → 구조 → BPM·Key 순서로 적고, 특정 가수나 곡 이름은 쓰지 않았습니다.

## 공통 설정

| 항목 | 값 | 이유 |
|---|---|---|
| 모드 | Custom, **Instrumental 켬** | 가사 없이 연주곡만 |
| Lyrics 칸 | 아래 각 곡의 「구조 태그」만 붙여 넣기 | 가사 대신 구간 태그로 흐름을 잡는다 |
| Variety | 0 | 적은 태그를 Suno가 바꾸지 않게 |
| Style Influence | 75~85 | 프롬프트를 꽤 엄격하게 따르게 |
| Weirdness | 20 안팎 | 리듬게임용은 박이 흔들리면 안 된다 |
| Exclude Styles | `vocals, singing, lyrics, rap, spoken word, choir, vocal chops, humming` | 사람 목소리 차단 |

게임에 넣을 때는 박이 시작되는 지점부터 36초를 잘라 쓰고, 끝 2.6초는 페이드아웃합니다
(지금 `audio/` 파일들이 이 방식입니다). 곡을 바꾸면 `js/idol.js`의 `SONGS`에서 `bpm`, `off`(첫 마디 시작 초), `dur`를 새 곡에 맞춰 고칩니다.

---

## 1. 카리스마 「Digital Rebellion」 (130 BPM)

어둡고 단단한 일렉트로닉 댄스. 베이스가 끌고 가고, 신스 리드가 칼처럼 끊어 칩니다.

### A 무대판
```
Instrumental K-pop dance track, dark charismatic girl crush concept,
punchy four-on-the-floor kick, distorted reese bass, sharp sawtooth synth lead stabs,
metallic snare with gated reverb, hi-hat 16ths, brass hits on downbeats,
clear 4-bar phrases for choreography, short 4-bar intro then straight into the drop,
no vocals, tight polished production, BPM: 130, Key: F Minor
```
구조 태그
```
[Instrumental]
[Intro]
[Build]
[Drop]
[Break]
[Final Drop]
[Outro]
```
**에너지:** 높음 (8/10) · **쓰임:** 리듬 배틀 카리스마 콘셉트

### B 결승판
```
Instrumental K-pop performance anthem, cinematic dark electro-pop,
orchestral strings ostinato over industrial drums, huge supersaw stacks,
taiko-like low toms in the build, snare roll riser, half-time breakdown then full-power drop,
brass and synth lead in unison on the final chorus, stadium reverb,
award-show stage intro feel, no vocals, BPM: 130, Key: F Minor
```
구조 태그
```
[Instrumental]
[Cinematic Intro]
[Build: snare roll]
[Drop]
[Half-time Break]
[Final Drop: brass + synth unison]
[Big Ending]
```
**에너지:** 최고 (10/10) · **쓰임:** 결승 무대, 에필로그 영상 클라이맥스

### C 대기실판
```
Instrumental dark minimal electronic, late-night rehearsal room mood,
muted kick, filtered reese bass, sparse plucked synth arpeggio,
soft clap on 2 and 4, low-pass sweep that slowly opens, tape hiss,
calm but tense, loopable, no vocals, BPM: 130, Key: F Minor
```
구조 태그
```
[Instrumental]
[Intro: filtered]
[Groove]
[Filter Open]
[Groove]
[Loop End]
```
**에너지:** 낮음 (4/10) · **쓰임:** 대기실 BGM, 콘셉트 고르는 화면

---

## 2. 청량 「Summer Bounce」 (125 BPM)

여름 햇살 같은 밝은 팝. 기타 커팅과 통통 튀는 베이스, 휘슬 같은 신스.

### A 무대판
```
Instrumental K-pop summer dance pop, fresh and bright concept,
funky clean electric guitar cutting, bouncy slap-style synth bass,
four-on-the-floor kick with tropical marimba plucks, hand claps and shaker,
whistle-like synth lead hook, steel drum accents, clear 4-bar phrases,
short intro then the hook within 8 bars, no vocals, BPM: 125, Key: F# Major
```
구조 태그
```
[Instrumental]
[Intro]
[Hook]
[Verse Groove]
[Pre-Hook: riser]
[Hook]
[Outro]
```
**에너지:** 높음 (8/10) · **쓰임:** 리듬 배틀 청량 콘셉트

### B 결승판
```
Instrumental festival K-pop summer anthem, big sunlit chorus energy,
layered disco strings, brass section stabs, funky guitar and piano house chords,
sidechained supersaw pads, snare roll into a key change for the last hook,
crowd-clap breakdown, confetti-moment drop, no vocals, BPM: 125, Key: F# Major
```
구조 태그
```
[Instrumental]
[Intro: piano chords]
[Hook]
[Clap Breakdown]
[Build]
[Key Change]
[Final Hook]
[Big Ending]
```
**에너지:** 최고 (9/10) · **쓰임:** 결승 무대, 엔딩 화면

### C 대기실판
```
Instrumental chill summer pop, lazy afternoon by the window,
soft nylon guitar, warm Rhodes chords, light bossa-inspired percussion,
gentle marimba melody, round sub bass, vinyl crackle,
sunny and relaxed, loopable, no vocals, BPM: 125, Key: F# Major
```
구조 태그
```
[Instrumental]
[Intro]
[Groove]
[Melody]
[Groove]
[Loop End]
```
**에너지:** 낮음 (3/10) · **쓰임:** 대기실 BGM, 타이틀 화면

---

## 3. 몽환 「Celestial Arpeggios」 (147 BPM)

별빛처럼 반짝이는 아르페지오. 빠른 템포지만 소리는 부드럽고 공기 같습니다.

### A 무대판
```
Instrumental dreamy K-pop dance track, celestial fantasy concept,
fast glittering synth arpeggios in 16ths, airy pad layers, music box bells,
crisp breakbeat-inspired drums with soft kick, deep round bass,
shimmering reverb tails, clear 4-bar phrases on the downbeat,
short intro then main arpeggio hook, no vocals, BPM: 147, Key: B Major
```
구조 태그
```
[Instrumental]
[Intro: music box]
[Arpeggio Hook]
[Breakbeat Groove]
[Build]
[Arpeggio Hook]
[Outro]
```
**에너지:** 중상 (7/10) · **쓰임:** 리듬 배틀 몽환 콘셉트

### B 결승판
```
Instrumental cinematic dream-pop dance epic, starry night sky stage,
cascading harp and synth arpeggios, swelling string pads, choir-like synth pad (no human voice),
drum and bass inspired fast drums in the drop, deep sub bass,
slow ethereal breakdown with piano, then a soaring final hook with glockenspiel,
no vocals, BPM: 147, Key: B Major
```
구조 태그
```
[Instrumental]
[Ethereal Intro]
[Arpeggio Hook]
[Fast Drop]
[Piano Breakdown]
[Soaring Final Hook]
[Fade Ending]
```
**에너지:** 높음 (9/10) · **쓰임:** 결승 무대, 에필로그 영상

### C 대기실판
```
Instrumental ambient dream music, quiet starry dressing room,
slow evolving pads, gentle music box arpeggio, soft celesta,
very light half-time beat, warm low drone, wide reverb,
floating and calm, loopable, no vocals, BPM: 147 (half-time feel), Key: B Major
```
구조 태그
```
[Instrumental]
[Intro: pads]
[Music Box]
[Half-time Beat]
[Music Box]
[Loop End]
```
**에너지:** 낮음 (2/10) · **쓰임:** 대기실 BGM, 엔딩 수집 화면

---

## 잘 안 될 때

| 증상 | 고치는 법 |
|---|---|
| 목소리가 섞여 나온다 | Instrumental을 다시 확인하고, Exclude Styles에 `vocals`를 맨 앞에 둔다 |
| 박이 흐릿해서 노트와 안 맞는다 | 스타일 앞부분에 `punchy four-on-the-floor kick, clear downbeat`를 넣고 Weirdness를 낮춘다 |
| 인트로가 너무 길다 | 구조 태그에서 `[Intro]`를 빼고 첫 줄을 `[Hook]`나 `[Drop]`으로 시작한다 |
| 프롬프트와 다른 장르가 나온다 | Variety가 0인지 확인한다 |
| BPM이 다르게 나온다 | 스타일 끝의 `BPM: ...`을 지우지 말고, 생성 뒤 박 분석으로 실제 BPM을 다시 잰다 |
