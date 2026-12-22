# 🦅 이글스 직관 다꾸 — 한화 이글스 직관 기록장

한화 이글스 직관(직접 관람) 기록을 **수리 스티커 · 달력 · 승률 통계 · 먹거리 · 사진**으로 모으는 모바일 우선 PWA 웹앱이에요.

- 손그림 라인아트 **수리(수리) SVG 스티커 8종**과 크림(`#FFF8F0`) · 한화 오렌지(`#FF6B2B`) · 다크 잉크(`#2B2623`) 다꾸 감성
- **2027 KBO 정규시즌 135경기 일정** 연동: 홈 개막 D-day 배지, 달력 경기 마커(홈=오렌지 · 원정=네이비), 1탭 직관 기록 프리필
- **모든 개인 기록과 사진은 100% 내 기기 브라우저에만 저장** (서버 전송 없음 · 깃허브에 올라가지 않음)
- 외부 CDN 없이 단독 동작 · 오프라인에서도 열림 · Android Chrome "홈 화면에 추가" 지원

배포 주소(예정): `https://donijoa.github.io/eagles-diary/`

---

## ✨ 기능

| 탭 | 내용 |
| --- | --- |
| 🏠 **홈** | 수리 인사 카드, **2027 개막 / 다음 경기 D-day 배지**(`개막전 3/20(토) vs LG @잠실(주경기장)`, `대전 홈 개막 3/26(금) vs SSG` — 누르면 달력으로 바로 이동), 한화 이글스 순위(순위·승무패·승률·게임차·최근 5경기·전체 순위표), 최근/오늘/다음 경기 카드(상대·구장·스코어·결과·선발 투수), 예정·최근 경기 목록 |
| 📅 **직관 달력** | 월간 달력에 고른 수리 스티커가 붙음. **2027 시즌 경기일마다 홈(대전)=오렌지 점 · 원정=네이비 점** 표시. 게임 날짜를 누르면 그날 매치 카드 + `＋ 이 경기 직관 기록`으로 상대·구장·홈/원정·날짜가 자동 입력된 기록 폼이 열림. `⚾ 2027 개막 (3월)` · `4월~8월` 퀵 점프 필, 달력 ↔ 목록 보기 전환 |
| 📖 **기록장** | 기록 카드(수리 스티커 스탬프 + 결과 라벨), 검색(상대·구장·선발·먹거리·메모), 결과 필터(전체/승/무/패/예정), 최신순·오래된순 정렬 |
| 📊 **승률·통계** | 직관 승률 도넛(무승부 제외, KBO 방식), 현재 연속 기록(연승/연패), 홈 vs 원정, 구장별·상대팀별 승률, 한화 시즌 승률 비교 |

### 직관 기록 항목
- 날짜, 상대 팀(KBO 9개 구단), 구장(대전 한화생명 볼파크 기본 + KBO 9개 구장 + 기타), 홈/원정
- 한화 선발 · 상대 선발, 좌석(구역·열·번)
- 스코어(한화 : 상대) → 승/패/무/예정 **자동 판정** (스코어를 비우면 '예정')
- **🎀 수리 스티커팩**: 8종 중 하나를 골라 카드에 스탬프처럼 붙임. 기본은 `결과에 맞게 자동` — 승=`suri-win`, 패=`suri-loss`, 무/예정=`suri-home`. 스코어를 바꾸면 자동 선택도 따라 바뀌고, 직접 고르면 그 스티커로 고정돼요
- 야구장 먹거리 태그(치킨·핫도그·피자 등 12종 + 직접 입력)와 먹거리 메모(치맥 수리 이모티콘)
- 자유 메모
- **사진 첨부**: 갤러리/카메라에서 여러 장 선택 → 캔버스로 최대 폭 960px · JPEG 품질 0.78 압축 → **IndexedDB**에 저장 → 카드 썸네일 · 전체 화면 라이트박스

### 설정 · 백업 (⚙️)
- JSON 내보내기: **사진 포함 전체 백업** 또는 **기록만(가벼움)**
- JSON 가져오기: 기존 기록 유지 + 새 기록만 병합
- 홈 화면에 추가(설치 프롬프트) · 마지막 백업 시각 표시 · 전체 삭제(2단계 확인)

---

## 📁 파일 구조

```
eagles-diary/
├── index.html                 # 앱 셸 (4개 탭, 편집/상세/설정 시트, 라이트박스)
├── styles.css                 # 크림·브라운·오렌지 다꾸 스타일 (모바일 우선)
├── app.js                     # 앱 로직 전체 (외부 라이브러리 0)
├── manifest.json              # PWA 매니페스트 (상대 경로)
├── sw.js                      # 서비스 워커 (정적 셸 캐시 + games/schedule network-first)
├── data/
│   ├── games.json             # 팀 순위 · 경기 정보 (Pickle이 자동 업데이트)
│   └── schedule-2027.json     # 2027 KBO 정규시즌 한화 이글스 135경기 일정
├── icons/                     # 수리 라인아트 아이콘 (scripts/make_icons.py로 생성)
│   ├── icon-192.png           # any 192
│   ├── icon-512.png           # any 512
│   ├── icon-maskable-512.png  # maskable 512
│   ├── apple-touch-icon.png   # 180
│   └── favicon-32.png
├── assets/
│   └── svg/                   # 손그림 라인아트 수리 SVG 스티커 8종
│       ├── suri-home.svg      # 기본 수리 (모자 + 오렌지·네이비 목도리) — 홈 히어로·헤더·빈 상태
│       ├── suri-win.svg       # 승리 요정 수리 (날개 + 오렌지 하트) — 승리 스탬프
│       ├── suri-loss.svg      # 우천 수리 (오렌지 우비) — 패배 스탬프
│       ├── suri-chimaek.svg   # 치맥 수리 — 야구장 먹거리 섹션
│       ├── suri-bread.svg     # 식빵 수리
│       ├── suri-catcher.svg   # 포수 59 수리
│       ├── suri-tiger.svg     # 백호 수리
│       └── suri-cheerleader.svg # 치어리더 수리
└── scripts/
    └── make_icons.py          # Pillow로 수리 아이콘(192/512/마스커블/애플/파비콘) 생성
```

모든 리소스 경로는 상대 경로(`./...`)라서 GitHub Pages 하위 경로 `https://donijoa.github.io/eagles-diary/`에서 그대로 동작해요.

---

## 🚀 GitHub Pages 배포

1. `eagles-diary/` 폴더 내용을 저장소 `donijoa/eagles-diary`의 `main` 브랜치 루트에 올리기
2. GitHub 저장소 → **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)`** 선택 후 저장
3. 1~2분 뒤 `https://donijoa.github.io/eagles-diary/` 접속 → Android Chrome 메뉴 `⋮ → 홈 화면에 추가`(또는 앱 설치)

> 서비스 워커가 정적 파일을 캐시하므로, 앱을 수정한 뒤에는 `sw.js`의 `VERSION` 값을 올려 주세요(현재 `eagles-diary-v1.2.0`).

---

## 📊 데이터 파일

### `data/games.json` — 순위 · 경기 정보 (Pickle 자동 업데이트용)

`app.js`는 `./data/games.json?ts=…`로 **network-first** 요청(5분 이상 지나고 탭에 돌아오면 자동 새로고침, 홈의 🔄 버튼으로 수동 새로고침)하고, 오프라인이면 캐시, 그것도 없으면 내장 샘플을 보여줘요. **아래 필드만 맞추면 나머지 디자인은 자동으로 반영**돼요.

```json
{
  "schemaVersion": 1,
  "updatedAt": "2026-12-23T09:00:00+09:00",
  "source": "sample",
  "isSample": true,
  "season": 2026,
  "seasonLabel": "2026 시즌 최종 · 샘플",
  "phase": "offseason",
  "phaseText": "비시즌",
  "note": "KBO 비시즌이라 2026 시즌 샘플 데이터를 보여주고 있어요...",
  "standings": {
    "rank": 3, "team": "한화 이글스",
    "wins": 78, "draws": 5, "losses": 61,
    "winRate": 0.561, "gamesBehind": 4.0,
    "recent5": ["W", "L", "W", "D", "W"],
    "streak": "1연승",
    "table": [
      { "rank": 1, "team": "LG 트윈스", "wins": 83, "draws": 3, "losses": 58, "winRate": 0.589, "gamesBehind": 0.0 }
    ]
  },
  "featuredGame": {
    "id": "sample-2026-10-05", "date": "2026-10-05", "time": "18:30",
    "opponent": "두산 베어스", "stadium": "대전 한화생명 볼파크", "homeAway": "home",
    "status": "final", "hanwhaScore": 6, "oppScore": 4, "result": "승",
    "hanwhaPitcher": "류현진", "oppPitcher": "곽빈", "note": "2026 정규시즌 최종전 (샘플)"
  },
  "games": [ /* featuredGame과 같은 형태의 경기 배열 */ ]
}
```

**필드 규칙**
- `updatedAt`: ISO 8601 타임스탬프. 홈 상단 "최신 정보 · N월 N일 HH:MM 기준"과 카드 하단 스탬프에 표시.
- `isSample`: `true`면 홈에 비시즌/샘플 안내 배너가 뜨고, `false`로 바꾸면 사라져요. 실제 데이터를 넣을 때 `source`도 `"pickle"` 등으로 변경.
- `seasonLabel`: 순위 카드의 노란 칩 문구(예: `"2027 시즌"`).
- `standings.recent5`: **오래된 → 최신 순** 5개, 각 `"W"`/`"L"`/`"D"`. 마지막 원소가 가장 최근 경기.
- `standings.table`: 10개 구단 전체 순위(선택). 있으면 "전체 순위 보기"가 열림.
- `games[]`:
  - `id`(필수), `date`(`YYYY-MM-DD`), `time`(`"18:30"` 또는 `""`)
  - `opponent`: `LG 트윈스`, `두산 베어스`, `SSG 랜더스`, `롯데 자이언츠`, `삼성 라이온즈`, `KIA 타이거즈`, `NC 다이노스`, `KT 위즈`, `키움 히어로즈` 중 하나
  - `stadium`: `대전 한화생명 볼파크`, `잠실야구장`, `인천 SSG랜더스필드`, `사직야구장`, `대구 삼성라이온즈파크`, `광주-기아 챔피언스 필드`, `창원 NC파크`, `수원 KT위즈파크`, `고척스카이돔` 중 하나
  - `homeAway`: `"home"` | `"away"`, `status`: `"final"` | `"scheduled"`
  - `hanwhaScore` / `oppScore`: 숫자 또는 `null`, `result`: `"승"` | `"패"` | `"무"` | `"예정"` (스코어가 있으면 자동 판정)
  - `hanwhaPitcher` / `oppPitcher`: 이름 또는 `"미정"`, `note`: 선택
- `featuredGame`: 오늘 경기가 `games`에 있으면 그 경기가, 없으면 `featuredGame`이 홈 큰 카드에 표시.

### `data/schedule-2027.json` — 2027 정규시즌 일정 (135경기)

KBO 2027 정규시즌 발표 일정(2026-12-18) 기준: `opening_day: 2027-03-20`(원정 LG · 잠실), `home_opening_day: 2027-03-26`(홈 SSG · 대전), 홈 69 · 원정 66 · 추후 확정 9, 올스타전 2027-07-03.

```json
{
  "season": 2027,
  "opening_day": "2027-03-20",
  "home_opening_day": "2027-03-26",
  "games": [
    { "date": "2027-03-20", "dow": "토", "home_away": "원정", "opponent": "LG", "stadium": "잠실(주경기장)", "note": "개막전" },
    { "date": "2027-03-26", "dow": "금", "home_away": "홈", "opponent": "SSG", "stadium": "대전 한화생명 볼파크", "note": "홈 개막전" }
  ]
}
```

- 앱이 `opponent` 약칭(LG·KT·SSG·롯데·삼성·두산·키움·NC·KIA)과 `stadium` 표기를 기록 폼의 구단·구장 이름으로 자동 변환해요(예: `잠실(주경기장)` → `잠실야구장`).
- 오프라인에서도 보이도록 서비스 워커가 `./data/schedule-2027.json`을 precache하고, 앱은 `localStorage`(`eagles-diary.schedule-2027-cache.v1`)에도 캐시해요.
- 일정이 바뀌면 `schedule-2027.json`만 갱신하면 달력 마커·D-day·퀵 점프에 자동 반영돼요.

---

## 🔒 개인정보 보호 (내 기기에만 저장)

| 데이터 | 저장 위치 | 키 / 스토어 |
| --- | --- | --- |
| 직관 기록(텍스트·스티커 선택) | `localStorage` | `eagles-diary.entries.v1` |
| 사진(압축 JPEG dataURL) | `IndexedDB` | DB `eagles-diary-db` · 스토어 `photos` |
| 경기 정보 오프라인 캐시 | `localStorage` | `eagles-diary.games-cache.v1` |
| 2027 일정 캐시 | `localStorage` | `eagles-diary.schedule-2027-cache.v1` |
| 설정(달력 보기 방식·마지막 백업) | `localStorage` | `eagles-diary.prefs.v1` |

- 어떤 기록·사진도 네트워크로 전송되지 않아요. 저장소에는 코드와 공개 데이터(`games.json`·`schedule-2027.json`)만 들어갑니다.
- 브라우저 데이터를 지우거나 폰을 바꾸면 기록이 사라지니, 가끔 ⚙️ → **백업 내보내기**로 JSON 파일을 보관해 주세요.
- 사진은 기기에서 최대 폭 960px · JPEG 0.78 품질로 압축된 뒤 저장돼요(원본 해상도는 보존되지 않음).

---

## 🛠 개발 메모

- 빌드 도구 없음. `eagles-diary/` 폴더를 정적 서버로 열면 끝:
  ```bash
  cd eagles-diary && python3 -m http.server 8080
  # http://localhost:8080
  ```
- 아이콘 재생성(수리 라인아트 아이콘 — Pillow로 직접 그림):
  ```bash
  python3 scripts/make_icons.py   # icons/*.png 갱신
  ```
- 서비스 워커 등록은 HTTPS 또는 `localhost`/`127.0.0.1`에서만 동작해요(GitHub Pages는 HTTPS라 OK).
- 브라우저 지원: Android Chrome 최신, Safari iOS 15+, 데스크톱 Chrome/Edge/Firefox. ES2017 문법만 사용.
