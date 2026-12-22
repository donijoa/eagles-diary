# 🦅 이글스 직관 다꾸 — 한화 이글스 직관 기록장

한화 이글스 직관(직접 관람) 기록을 **수리 스티커 · 달력 · 승률 통계 · 먹거리 · 사진 · 야구 가계부 · 굿즈 컬렉션 · 구장 가이드 · 공유 카드**로 모으는 모바일 우선 PWA 웹앱이에요. (v2.1)

- 손그림 라인아트 **수리(수리) SVG 스티커 8종**과 크림(`#FFF8F0`) · 한화 오렌지(`#FF6B2B`) · 다크 잉크(`#2B2623`) 다꾸 감성
- **2027 KBO 정규시즌 135경기 일정** 연동: 홈 개막 D-day 배지, 달력 경기 마커(홈=오렌지 · 원정=네이비), 1탭 직관 기록 프리필
- **v2.0 추가**: 오늘 쓴 비용 가계부(티켓·먹거리·교통·숙박·굿즈·기타) & 통계 요약, 🎁 굿즈 컬렉션, 함께 간 메이트·착용 유니폼별 승률, 1080×1350 공유 카드·시즌 리캡 PNG, 🏟️ 9개 구장 가이드(대전 인터랙티브 존 지도)
- **v2.1 추가**: 9개 구장 전부 **층·구역별 매장·메뉴·가격 가이드**(383곳) · **⭐ 대표먹거리** 필터(구장별 8곳, 기본 선택) · 매장별 **🌐 주문 ↗** 모바일 주문 바로가기(대전·수원·사직 — 실제 주문 페이지로 연결) · 구장별 **자리어때(myseatcheck.com)** 좌석 시야·먹거리 링크 · 앱 전용 구장은 `📱 앱 설치`로 구분 표기
- **모든 개인 기록과 사진은 100% 내 기기 브라우저에만 저장** (서버 전송 없음 · 깃허브에 올라가지 않음)
- 외부 CDN 없이 단독 동작 · 오프라인에서도 열림 · Android Chrome "홈 화면에 추가" 지원

배포 주소(예정): `https://donijoa.github.io/eagles-diary/`

---

## ✨ 기능

| 탭 | 내용 |
| --- | --- |
| 🏠 **홈** | 수리 인사 카드, **2027 개막 / 다음 경기 D-day 배지**(`개막전 3/20(토) vs LG @잠실(주경기장)`, `대전 홈 개막 3/26(금) vs SSG` — 누르면 달력으로 바로 이동), 한화 이글스 순위(순위·승무패·승률·게임차·최근 5경기·전체 순위표), 최근/오늘/다음 경기 카드(상대·구장·스코어·결과·선발 투수), 예정·최근 경기 목록 |
| 📅 **달력** | 월간 달력에 고른 수리 스티커가 붙음. **2027 시즌 경기일마다 홈(대전)=오렌지 점 · 원정=네이비 점** 표시. 게임 날짜를 누르면 그날 매치 카드 + `＋ 이 경기 직관 기록`으로 상대·구장·홈/원정·날짜가 자동 입력된 기록 폼이 열림. `⚾ 2027 개막 (3월)` · `4월~8월` 퀵 점프 필, 달력 ↔ 목록 보기 전환 |
| 📖 **기록** | 상단 세그먼트로 `📖 직관 기록` / `🎁 굿즈` 전환. 직관 기록: 기록 카드(수리 스티커 스탬프 + 결과 라벨 + 메이트·유니폼·지출 칩), 검색, 결과 필터, 최신순·오래된순 정렬 / 굿즈: 이름·카테고리(유니폼/응원용품/인형·키링/의류/기타)·가격·구매일·메모·사진(IndexedDB)과 컬렉션 가치 합계 |
| 🏟️ **구장** | 9개 KBO 구장 가이드(대전 한화생명 볼파크 HOME 첫 번째). 9개 구장 모두 **인터랙티브 SVG 존 지도**(존 탭 → `내 자리` 핀 → 그 존의 층 필터로 바로 이동) + **층·구역 필터**(첫 칩은 **⭐ 대표먹거리** → 전체 → 1층 1루 …) + 2026 시즌 매장·메뉴·가격(대전 41곳 포함 9개 구장 383곳) + 매장별 **주문 ↗** 버튼(대전·수원·사직은 웹 모바일오더로 바로 주문, 나머지는 주문 페이지가 없어 미표시) + 좌석 등급·교통·리뷰 링크. 상단에 `2026 시즌 기준 · 2027 변경분 추후 업데이트` 배지 + 구장별 모바일오더 안내(잠실은 2027년부터 5년간 잠실 주경기장 대체 사용 예정 안내) |
| 📊 **통계** | 직관 승률 도넛(무승부 제외, KBO 방식), 현재 연속 기록, **시즌 리캡 카드 저장(PNG)**, 홈 vs 원정, **메이트별·유니폼별 승률**, **가계부 요약**(총 지출·경기당 평균·월별·항목별), 구장별·상대팀별 승률, 한화 시즌 승률 비교 |

### 직관 기록 항목
- 날짜, 상대 팀(KBO 9개 구단), 구장(대전 한화생명 볼파크 기본 + KBO 9개 구장 + 기타), 홈/원정
- 한화 선발 · 상대 선발, 좌석(구역·열·번)
- 스코어(한화 : 상대) → 승/패/무/예정 **자동 판정** (스코어를 비우면 '예정')
- **🎀 수리 스티커팩**: 8종 중 하나를 골라 카드에 스탬프처럼 붙임. 기본은 `결과에 맞게 자동` — 승=`suri-win`, 패=`suri-loss`, 무/예정=`suri-home`
- 야구장 먹거리 태그(치킨·핫도그·피자 등 12종 + 직접 입력)와 먹거리 메모
- **👥 함께 간 사람(메이트)**: `혼관`·`가족`·`친구`·`연인` 칩(여러 명 선택) + 직접 입력(예: `어머님`)
- **👕 착용 유니폼**: `홈`·`원정`·`오렌지`·`검정/어센틱`·`스페셜`·`사복` + 직접 입력 + 굿즈 컬렉션의 `유니폼` 아이템 자동 반영
- **💸 오늘 쓴 비용(선택, 접기/펼치기)**: 티켓 · 먹거리 · 교통·주차 · 숙박 · 유니폼·굿즈 · 기타 → 합계 자동 계산
- 자유 메모, **사진 첨부**(최대 폭 960px · JPEG 0.78 압축 → IndexedDB)
- **🎟️ 공유 카드 저장**: 상세 시트에서 1080×1350 티켓 다이어리 PNG(`eagles-YYYY-MM-DD.png`) 저장 + Web Share API 지원 기기에서는 공유 시트로 보내기

### 설정 · 백업 (⚙️)
- JSON 내보내기: **사진 포함 전체 백업** 또는 **기록만(가벼움)** — v2부터 `goods`(굿즈 컬렉션)와 굿즈 사진까지 포함
- JSON 가져오기: 기존 기록 유지 + 새 기록·굿즈만 병합(사진도 복원)
- 홈 화면에 추가(설치 프롬프트) · 마지막 백업 시각 표시 · 전체 삭제(2단계 확인)

---

## 📁 파일 구조

```
eagles-diary/
├── index.html                 # 앱 셸 (5개 탭, 편집/상세/굿즈/설정 시트, 라이트박스)
├── styles.css                 # 크림·브라운·오렌지 다꾸 스타일 (모바일 우선)
├── app.js                     # 앱 로직 전체 (외부 라이브러리 0)
├── manifest.json              # PWA 매니페스트 (상대 경로)
├── sw.js                      # 서비스 워커 (정적 셸 캐시 + games network-first)
├── data/
│   ├── games.json             # 팀 순위 · 경기 정보 (Pickle이 자동 업데이트)
│   ├── schedule-2027.json     # 2027 KBO 정규시즌 한화 이글스 135경기 일정
│   └── stadiums.json          # 9개 KBO 구장 가이드 (9개 구장 층·구역별 매장 383곳 + 대표먹거리·주문 링크, 2026 시즌 기준)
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

> 서비스 워커가 정적 파일을 캐시하므로, 앱을 수정한 뒤에는 `sw.js`의 `VERSION` 값을 올려 주세요(현재 `eagles-diary-v2.1.0`).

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

### `data/stadiums.json` — 구장 가이드 (2026 시즌 기준, schemaVersion 2)

- 9개 KBO 구장의 좌석 존·층·구역별 매장(383곳)·메뉴·가격·주문 링크·시야 링크를 담아요. 서비스 워커가 precache하고 `localStorage`(`eagles-diary.stadiums-cache.v1`)에도 캐시해요.
- `badge`: 화면 상단에 항상 보여 주는 안내 문구(현재 `2026 시즌 기준 · 2027 변경분 추후 업데이트`).
- 9개 구장 공통 구조: `floors`(첫 칩 `featured` = `⭐ 대표먹거리`, 그다음 `all` = `전체`, 이후 층·구역), `zones`(SVG 존 지도 — `floor`로 그 존의 층 필터를 연결), `stores`(매장별 `name`·`floor`·`loc`·`menu[{name, price}]`·`moreMenus`·`note`·`orderUrl`·`featured`·`featuredRank`·`featuredNote`), `seatTiers`, `links`.
- 구장별 `seatViewUrl`·`foodUrl`(자리어때 `myseatcheck.com` 좌석 시야·먹거리 페이지), `orderUrl`·`orderName`(웹 모바일오더가 확인된 대전=테이블페이(OKPOS) · 수원=KT 엔오더(norder) · 사직=아임오더(imorder)만), `priceAsOf`, `qrOrder`(구장별 모바일오더 안내 문구).
- 매장별 `orderUrl`은 2026 시즌에 실제로 주문 링크가 확인된 매장에만 들어 있어요(대전 28·수원 38·사직 27곳). 나머지 구장은 확인된 웹 주문 페이지가 없어 비워 두고, 전용 앱이 있는 구장만 `links`에 `📱 앱 설치`로 표시해요.
- 2027 시즌 매장·가격·좌석이 바뀌면 이 파일만 갱신하고 `badge` 문구를 바꾸면 돼요.

---

## 🔒 개인정보 보호 (내 기기에만 저장)

| 데이터 | 저장 위치 | 키 / 스토어 |
| --- | --- | --- |
| 직관 기록(텍스트·스티커·메이트·유니폼·비용) | `localStorage` | `eagles-diary.entries.v1` |
| 굿즈 컬렉션(이름·카테고리·가격·구매일·메모) | `localStorage` | `eagles-diary.goods.v1` |
| 사진(압축 JPEG dataURL · 직관 사진 + 굿즈 사진) | `IndexedDB` | DB `eagles-diary-db` · 스토어 `photos` |
| 경기 정보 오프라인 캐시 | `localStorage` | `eagles-diary.games-cache.v1` |
| 2027 일정 캐시 | `localStorage` | `eagles-diary.schedule-2027-cache.v1` |
| 구장 가이드 캐시 | `localStorage` | `eagles-diary.stadiums-cache.v1` |
| 설정(달력 보기 방식·마지막 백업) | `localStorage` | `eagles-diary.prefs.v1` |

- 어떤 기록·사진도 네트워크로 전송되지 않아요. 저장소에는 코드와 공개 데이터(`games.json`·`schedule-2027.json`·`stadiums.json`)만 들어갑니다.
- 공유 카드·시즌 리캡 PNG는 브라우저 캔버스에서 기기 안에서만 그려지고, 저장/공유는 사용자가 버튼을 누를 때만 일어나요.
- 구장 가이드의 매장·메뉴·가격은 2026 시즌 기준이며 화면에 `2026 시즌 기준 · 2027 변경분 추후 업데이트` 배지로 표시돼요. 외부 링크(자리어때·모바일오더·앱 스토어)를 누를 때만 새 창으로 그 사이트를 열 뿐, 앱이 개인 기록을 외부로 보내지는 않아요.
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
