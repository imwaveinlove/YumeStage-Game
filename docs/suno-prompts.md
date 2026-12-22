# 꿈길 이야기 · Suno 프롬프트 (가사 없는 연주곡)

- [꿈의 무대](#1-카리스마-digital-rebellion-130-bpm): 무대곡 3곡, 곡마다 3가지 버전
- [학교괴담 「열세 번째 자리」](#학교괴담-열세-번째-자리): 장면별 배경음 8곡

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

### 지금 게임에 들어간 곡

| 라운드 | 테마 | 대기실 (`audio/room*.mp3`) | 리듬 무대 (`audio/stage*.mp3`) |
|---|---|---|---|
| 예선 | 몽환 | Starry Night Arpeggios | Music Box Arpeggio |
| 준결승 | 청량 | Summer Sunburst (대기실판) | Summer Sunburst |
| 결승 | 카리스마 | Final Drop (대기실판) | Final Drop |

리듬 무대곡은 자르지 않고 처음부터 끝까지 씁니다. 곡을 바꾸면 박자 분석을 다시 해서 `js/song-beats.js`를 새로 만듭니다.

```
bash bin/om beats audio/stage1-music-box-arpeggio.mp3 --json
```

결과의 `beats`(박 위치)와 `map.bars`(마디 시작과 에너지)를 옮기면, 화살표가 실제 박에 맞춰 나오고 조용한 마디에는 적게, 신나는 마디에는 많이 나옵니다.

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

---

## 학교괴담 「열세 번째 자리」

밤 11시 59분에 멈춘 학교. 무서운 소리로 깜짝 놀라게 하는 대신, 조용히 조여 오는 불안을 노립니다
(게임의 괴담 연출이 화면 떨림만 쓰는 것과 같은 원칙). 모두 가사 없는 연주곡입니다.

공통 설정은 위와 같고, Exclude Styles에 공포 효과음을 더합니다.

| 항목 | 값 |
|---|---|
| Exclude Styles | `vocals, singing, lyrics, rap, choir, screaming, jump scare, gore, distorted metal, trap drums` |
| Weirdness | 35~45 (조금 낯설어도 괜찮다) |

### ① 점심시간 — 7대 불가사의 이야기 (낮)
```
Instrumental lo-fi school afternoon, warm Korean high school lunch break,
soft upright piano, brushed snare, pizzicato strings, light glockenspiel,
cheerful but one note in the melody is slightly off-key every few bars,
nostalgic and cozy with a faint unease, loopable, no vocals, BPM: 88, Key: G Major
```
구조 태그
```
[Instrumental]
[Intro: piano]
[Main]
[Off-key Bar]
[Main]
[Loop End]
```
**쓰임:** 프롤로그 낮 장면, 친구들 대화

### ② 자정의 교실 (야자가 끝난 뒤)
```
Instrumental dark ambient, empty classroom at midnight, buzzing fluorescent light hum,
slow analog clock ticking as rhythm, low cello drone, sparse detuned piano notes,
chalk-like scraping textures far in the background, cold reverb,
quiet tension that never resolves, loopable, no vocals, BPM: 60, Key: D Minor
```
구조 태그
```
[Instrumental]
[Intro: clock ticking]
[Drone]
[Piano Fragments]
[Drone]
[Loop End]
```
**쓰임:** 교실 탐색, 출석부와 사물함 퍼즐

### ③ 팔척귀신이 걷는 복도
```
Instrumental horror ambient, long school hallway at night,
very slow heavy footsteps as the pulse (one step every two beats),
sub bass swell, bowed metal and glass harmonics, breathy low flute,
sound slowly getting closer and taller, no sudden hits, no vocals, BPM: 52, Key: C# Minor
```
구조 태그
```
[Instrumental]
[Intro: distant steps]
[Approach]
[Pass Overhead]
[Fade Away]
```
**쓰임:** 복도 탐색, 팔척귀신 등장, 제3장 숨기 장면

### ④ 음악실 — 끊기는 피아노
```
Instrumental eerie solo piano, old school music room, slightly out-of-tune upright piano,
a simple school-anthem-like melody that stops mid-phrase and restarts,
long silences between phrases, room tone and creaking wood,
fragile and lonely, no vocals, BPM: 72, Key: A Minor
```
구조 태그
```
[Instrumental]
[Melody]
[Stop]
[Melody: restart]
[Stop]
[Melody: one note further]
[End]
```
**쓰임:** 음악실 피아노 퍼즐 (미·솔·도·라)

### ⑤ 거울 속 운동장
```
Instrumental reversed dream ambient, school playground inside a mirror,
reversed piano and reversed cymbal swells, underwater low-pass filter,
distant children's playground echo turned into soft pads (no voices),
slow wobbling tape, floating and wrong, loopable, no vocals, BPM: 66, Key: F# Minor
```
구조 태그
```
[Instrumental]
[Intro: reversed swell]
[Floating]
[Underwater]
[Floating]
[Loop End]
```
**쓰임:** 거울 속 운동장, 이순신 장군 동상, 거꾸로 된 현수막

### ⑥ 열세 번째 계단 (그날의 꿈)
```
Instrumental melancholic rain ambient, stairwell on a rainy evening,
soft rain texture, music box melody slowed down, warm felt piano chords,
low strings that rise one step at a time like climbing stairs,
sad and tender rather than scary, no vocals, BPM: 70, Key: E Minor
```
구조 태그
```
[Instrumental]
[Intro: rain]
[Music Box]
[Rising Strings]
[Hold]
[Fade]
```
**쓰임:** 계단 장면, 그날의 꿈, 진상이 드러나는 자료

### ⑦ 방송실 — 이름을 부르는 순간 (TRUE END)
```
Instrumental emotional cinematic piano and strings, school broadcast room at dawn,
old PA speaker crackle fading into clean warm sound,
gentle piano theme that finally completes the melody the music room never finished,
strings swell, glockenspiel like the first light, hopeful release, no vocals, BPM: 76, Key: A Major
```
구조 태그
```
[Instrumental]
[Intro: speaker crackle]
[Piano Theme]
[Strings Swell]
[Completed Melody]
[Soft Ending]
```
**쓰임:** 방송실 결말, TRUE END 「졸업」, 엔딩 크레딧

### ⑧ 타이틀 — 11시 59분
```
Instrumental minimal horror title theme, school clock frozen at 11:59,
single repeating bell-like synth note, ticking clock that skips a beat,
deep soft drone, faint detuned piano chord every eight bars,
calm, cold, inviting curiosity, loopable, no vocals, BPM: 60, Key: B Minor
```
구조 태그
```
[Instrumental]
[Intro: bell]
[Clock]
[Piano Chord]
[Clock]
[Loop End]
```
**쓰임:** 학교괴담 타이틀, 에피소드 메뉴, 에필로그 영상 배경
