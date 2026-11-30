# 심심풀이닷컴

정상적인 게임은 조금 부족한, 엉뚱한 B급 게임 모음 사이트.
게임 목록은 [`games.json`](games.json) 하나로 관리되고, 등록 요청이 승인되면 자동으로 추가돼요.

## 게임 올리는 법

### 1. 게임을 인터넷에 배포하기
브라우저에서 바로 열리는 주소(https://…)가 있어야 해요. Vercel을 추천해요.

```bash
cd 내-게임-폴더
npx vercel deploy --prod
```

> 심심풀이닷컴은 게임을 사이트 안(iframe)에 띄워요. 게임에서 `X-Frame-Options` 로 다른 사이트 안에 뜨는 걸 막지 말아 주세요.

### 2. 게임 폴더 맨 위에 `simsim.json` + 썸네일 넣기

```json
{
  "title": "바스락",
  "description": "가을 길을 걸으며 바삭한 낙엽을 찾아 밟는 1인칭 산책 게임.",
  "author": "만든 사람 이름",
  "category": "황당",
  "emoji": "🍂",
  "thumbnail": "thumbnail.jpg",
  "flags": { "short": false, "zero": true },
  "controls": "WASD 걷기 · 클릭으로 밟기",
  "repo": "https://github.com/simsim-arcade/leaf-walk"
}
```

| 항목 | 설명 |
|---|---|
| `title` | 게임 이름 (40자까지) |
| `description` | 한 줄 소개 (160자까지) |
| `author` | 만든 사람 |
| `category` | `황당` · `뇌정지` · `손가락` · `탈출` · `공포` 중 하나 |
| `emoji` | 썸네일이 없을 때 보일 이모지 |
| `thumbnail` | 썸네일 이미지 경로 (게임 주소 기준). **640×400 (16:10)** 권장 |
| `flags.short` | 3분이면 끝나는 게임이면 `true` → "3분컷" 메뉴 |
| `flags.zero` | 생각 없이 해도 되는 게임이면 `true` → "무지성" 메뉴 |
| `controls` | 조작법 한 줄 |
| `i18n` | (선택) 다른 언어 번역. `en` · `ja` · `zh` · `fr` · `de` 마다 `title` · `description` · `controls` · `author` 를 넣어요. 없는 항목은 한국어로 보여요 |

```json
"i18n": {
  "en": { "title": "Rustle", "description": "A first-person autumn stroll…", "controls": "WASD to walk" },
  "ja": { "title": "カサカサ", "description": "秋の道を歩きながら…" }
}
```

넣은 다음 **다시 배포**해서 `https://내-게임-주소/simsim.json` 이 열리는지 확인해 주세요.

### 3. GitHub에 올리기
`simsim-arcade` 조직에 저장소를 만들어 올려요.

### 4. 등록 요청하기
이 저장소의 **Issues → New issue → 🎮 게임 등록 요청** 양식을 채워서 제출해요.
사장님이 확인하고 `승인` 라벨을 붙이면:

1. GitHub Actions가 게임 주소의 `simsim.json` 을 읽어서 `games.json` 에 추가하고
2. 사이트가 다시 배포되고 (1~2분)
3. 이슈에 결과 댓글이 달리고 닫혀요.

게임 정보를 고치고 싶으면 `simsim.json` 을 고쳐서 다시 배포한 뒤, 같은 방법으로 다시 요청하면 갱신돼요.

## 사이트 구조

| 파일 | 역할 |
|---|---|
| `index.html` · `styles.css` · `app.js` | 사이트 (빌드 없는 정적 파일) |
| `games.json` | 게임 목록. `playUrl` 이 있으면 플레이 가능, 없으면 COMING SOON |
| `i18n.js` | 사이트 문구 번역 (한국어 · English · 日本語 · 中文 · Français · Deutsch). 주소에 `?lang=en` 을 붙이면 그 언어로 열려요 |
| `scripts/register-game.mjs` | 등록 요청 → `games.json` 반영 |
| `.github/ISSUE_TEMPLATE/register-game.yml` | 등록 요청 양식 |
| `.github/workflows/register-game.yml` | `승인` 라벨 → 자동 등록 |

로컬에서 보기: `python3 -m http.server 4173` → http://127.0.0.1:4173

배포: `main` 에 push 하면 Vercel 이 자동으로 https://simsim-puri.vercel.app 에 배포해요. (`승인` 라벨로 봇이 커밋할 때도 마찬가지)
