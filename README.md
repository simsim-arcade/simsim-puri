# 심심풀이닷컴

심심할 때 몰래 들어와서 한 판 하고 나가는 B급 게임 모음 사이트예요.
정상적인 게임은 조금 부족하고, 쓸데없이 진지한 게임은 많아요.

**▶ https://simsim-puri.vercel.app** · 회원가입 없이 바로 할 수 있어요.

사이트는 한국어, English, 日本語, 中文, Français, Deutsch로 볼 수 있어요. 주소 뒤에 `?lang=ja`처럼 붙이면 그 언어로 바로 열려요.

## 지금 있는 게임

<!-- games:start -->
| | 게임 | |
|---|---|---|
| <img src="https://simsim-pigeon-recon.vercel.app/thumbnail.jpg" width="180"> | **[비둘기 수색대](https://simsim-pigeon-recon.vercel.app/)** | 광장에 모이를 뿌려 비둘기 떼를 부르고, 한 마리씩 잡아 얼굴을 마주 보며 수배 물건을 문 범인 비둘기를 찾아요. 너무 몰리면 "아악!" 소리질러 정리. |
| <img src="https://simsim-dog-brush.vercel.app/thumbnail.jpg" width="180"> | **[보송보송 빗질](https://simsim-dog-brush.vercel.app/)** | 보리(골든 리트리버)·장군(셰퍼드)·누룽지(황구) 중 하나를 골라 엉킨 털을 결 따라 빗어 주는 1인칭 힐링 게임. 빗에 엉긴 털은 손으로 쭉 당겨 떼어 내요. |
| <img src="https://simsim-bird-feeder.vercel.app/thumbnail.jpg" width="180"> | **[모이 한 줌](https://simsim-bird-feeder.vercel.app/)** | 숲이 보이는 베란다 난간에 그릇을 놓고 모이와 물을 담아 두면, 새가 날아와 콕콕 쪼아 먹고 가요. 사각사각 ASMR 힐링. |
| <img src="https://simsim-leaf-walk.vercel.app/thumbnail.jpg" width="180"> | **[바스락](https://simsim-leaf-walk.vercel.app/)** | 가을 길을 걸으며 바삭한 낙엽을 찾아 밟는 1인칭 산책 게임. 점수도 끝도 없어요. |
| <img src="https://slam-signal-festival.vercel.app/thumbnail.jpg" width="180"> | **[SLAM SIGNAL](https://slam-signal-festival.vercel.app/)** | 록 페스티벌의 깃발러가 되어 박자에 맞춰 깃발을 들고 관객 슬램을 지휘하는 리듬 게임. |
<!-- games:end -->

## 내 게임도 올리고 싶다면

이상한 게임일수록 반가워요. 방법은 두 가지예요.

**메일로 보내기 (제일 쉬워요)**
사이트에서 **내 게임 올리기** 버튼을 누르면 메일 양식이 열려요. 게임 주소랑 한 줄 소개만 적어서 보내 주시면 사장님이 보고 올려 드려요.

**GitHub로 직접 요청하기**
게임을 이미 배포해 두셨다면 아래 순서대로 하면 거의 자동으로 올라가요.

### 1. 게임을 인터넷에 배포하기

브라우저에서 바로 열리는 `https://` 주소가 있어야 해요. Vercel이 편해요.

```bash
cd 내-게임-폴더
npx vercel deploy --prod
```

> 게임은 사이트 안(iframe)에 띄워져요. `X-Frame-Options`로 다른 사이트 안에 뜨는 걸 막아 두지 말아 주세요.

### 2. 게임 폴더 맨 위에 `simsim.json`이랑 썸네일 넣기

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
  "i18n": {
    "en": { "title": "Rustle", "description": "A first-person autumn stroll…", "controls": "WASD to walk" }
  }
}
```

| 항목 | 설명 |
|---|---|
| `title` | 게임 이름 (40자까지) |
| `description` | 한 줄 소개 (160자까지) |
| `author` | 만든 사람 |
| `category` | `황당` · `뇌정지` · `손가락` · `탈출` · `공포` 중 하나 |
| `emoji` | 썸네일이 없을 때 대신 보일 이모지 |
| `thumbnail` | 썸네일 경로 (게임 주소 기준). **640×400 (16:10)** 이 제일 예쁘게 나와요 |
| `flags.short` | 3분 안에 끝나는 게임이면 `true` → "3분컷"에 나와요 |
| `flags.zero` | 생각 없이 해도 되는 게임이면 `true` → "무지성"에 나와요 |
| `controls` | 조작법 한 줄 |
| `i18n` | (선택) 다른 언어 번역. `en` · `ja` · `zh` · `fr` · `de`마다 `title` · `description` · `controls` · `author`를 넣을 수 있어요. 빠진 건 한국어로 보여요 |

넣고 나서 **다시 배포**한 다음, `https://내-게임-주소/simsim.json`이 열리는지 확인해 주세요.

### 3. 등록 요청하기

이 저장소에서 **Issues → New issue → 🎮 게임 등록 요청** 양식을 채워 주세요.
사장님이 보고 `승인` 라벨을 붙이면 나머지는 알아서 돌아가요.

1. GitHub Actions가 게임 주소의 `simsim.json`을 읽어서 `games.json`에 넣고
2. 사이트가 다시 배포되고 (1~2분)
3. README의 "지금 있는 게임" 표도 같이 바뀌고
4. 이슈에 결과 댓글이 달리고 닫혀요.

게임 정보를 바꾸고 싶으면 `simsim.json`을 고쳐서 다시 배포하고, 같은 방법으로 한 번 더 요청하면 돼요.

## 사이트 구조 (만지는 사람용)

빌드 과정 없는 정적 사이트예요.

| 파일 | 하는 일 |
|---|---|
| `index.html` · `styles.css` · `app.js` | 사이트 화면 |
| `i18n.js` | 사이트 문구 번역 |
| `games.json` | 게임 목록. `playUrl`이 있으면 플레이 가능, 없으면 COMING SOON |
| `api/plays.js` | 게임별 플레이 수 (Vercel 함수 + Neon) |
| `scripts/register-game.mjs` | 등록 요청 → `games.json` 반영 |
| `scripts/update-readme.mjs` | `games.json` → README "지금 있는 게임" 표 (최신순, 등록할 때 자동) |
| `.github/ISSUE_TEMPLATE/register-game.yml` | 등록 요청 양식 |
| `.github/workflows/register-game.yml` | `승인` 라벨 → 자동 등록 |

로컬에서 보기: `python3 -m http.server 4173` → http://127.0.0.1:4173

`main`에 push하면 Vercel이 https://simsim-puri.vercel.app 에 자동으로 배포해요. 봇이 `승인` 라벨로 커밋할 때도 똑같아요.
