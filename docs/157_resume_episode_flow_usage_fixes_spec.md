# 157. 이어보기→회차 목록 흐름·핀 상세·줄거리 실사용 정정

작성일: 2026-12-06
대상 브랜치 기준: main (`8513f75`) + 미커밋 154·155·156 작업트리. 156까지 커밋돼 있어도 내용은 같다.
선행 문서: [공통 UI](00_ui_style_rules.md), [12 회차 진행](12_episode_progress_spec.md) D-4·D-5, [131 회차 목록 화면](131_episode_screen_workflow_fixes_spec.md), [143 홈 이어보기](143_home_continue_watching_recovery_fixes_spec.md), [71 공개 회차 조회](71_meaningless_api_calls_and_usability_fixes_spec.md) D-2, [140 핀 탭 필터](140_pin_tab_filters_workflow_fixes_spec.md), [144 핀 상세](144_pin_detail_editing_recovery_fixes_spec.md)
챕터: CH0 · 계획: CH0-28 · 계기: 사람 요청(2026-12-06, 로그인한 실제 계정으로 웹 375·1440 화면 점검)

## 1. 문제 정의

2026-12-06 실제 계정으로 웹(8081)을 375·1440 폭에서 읽기만 하며 점검했다(저장·변경 버튼은 누르지 않음). 매일 쓰는 흐름인 홈 이어보기 → 회차 목록 → 체크·핀, 핀 → 작품에서 단계가 늘거나 잘못 읽히는 것만 골랐다.

**A. 이어보기 → 회차 목록**

| ID | 사용자가 겪는 증상 |
|---|---|
| F-1 | 홈 이어보기의 "24화" 버튼(26화 중 23화까지 봄)을 누르면 회차 목록이 1화부터 열린다. 375에서 보이는 행은 1~8화이고, 24화까지 약 1,800px(목록 화면 3장)을 내려야 체크나 핀을 할 수 있다. 전체 시즌으로 등록한 작품은 다음 화가 시즌 2에 있어도 시즌 1부터 열린다. |
| F-2 | 머리말은 "23/26화 시청 · 다음 24화"인데 체크 칸 26개가 모두 비어 있다. 직접 설정한 진행이라 회차 체크가 없기 때문이다. 목록만 보면 어디까지 봤는지 알 수 없다. |
| F-3 | 24~26화는 아직 공개 전이다(홈 타일 배지 "12.11 공개"). 그런데 목록에서는 다른 회차와 똑같이 "24화 · 핀 추가"로 보이고 체크·핀도 된다. |
| F-4 | 작품 핀 목록에서 회차 없이 "핀 추가"를 누르면 회차 목록이 `libraryItemId`·`season` 없이 열린다. 시즌 단위로 등록한 작품이면 등록을 찾지 못해 제목이 "에피소드"로 바뀐다. 진행 머리말과 길게 눌러 위치 설정도 사라진다. |
| F-5 | 홈 이어보기 타일에 세 가지 문제가 있다. ① 배지 "새 회차 4"는 오래전에 공개됐지만 안 본 회차까지 센 수라 '새' 회차가 아니다. 라이브러리 카드는 같은 값을 "새 회차 · 지금 볼 4개"로 쓴다. ② 버튼의 ▶ 아이콘은 재생처럼 보이지만 회차 목록을 연다. 작품 상세에서는 같은 ▶가 "넷플릭스에서 보기"(OTT 열기)에 쓰인다. ③ 타일 이름이 "X 상세 보기"뿐이라 배지 내용이 화면 읽기에서 들리지 않는다. |

**B. 목록·상세 표시**

| ID | 사용자가 겪는 증상 |
|---|---|
| F-6 | 라이브러리 "자세히 보기"(목록) 카드는 카드 버튼 안에 "다음: 5화 · 4/8화" 버튼이 들어 있다. 웹 콘솔에 "`<button>` cannot be a descendant of `<button>`"이 뜬다. 카드 버튼에 이름이 없어 화면 읽기가 카드 안 글을 모두 이어 읽는다. 갤러리 카드는 두 버튼이 형제라 문제가 없다. |
| F-7 | 핀 상세의 작품 제목이 글자일 뿐이라 작품 상세로 갈 수 없다. 뒤로 → 라이브러리나 검색 → 작품 찾기를 거쳐야 한다. 제목이 메모와 같은 글꼴이라 구분도 안 된다. 감정이 없는 핀은 "감정 · 없음"이 나온다. |
| F-8 | 제공처가 회차 제목 대신 준 "에피소드 10"이 그대로 나온다. 핀 목록에는 "10화 · 에피소드 10", 회차 목록에는 "10화 에피소드 10"으로 보인다. |
| F-9 | 핀 탭을 열면 핀을 불러오는 동안 "전체 0"·"핀 0개"가 보이고, 알림 영역이 "핀 0개"를 읽는다. 곧 "핀 8개"로 바뀐다. |

**C. 줄거리**

| ID | 사용자가 겪는 증상 |
|---|---|
| F-10 | 작품 상세 줄거리에서 단어가 빠진다. 예: "추방당한 전생 중기사는 게임 지식으로 무쌍한다"는 "―― 그것은 방어에…"로 시작하고, "대대로 의 혈통인", "불리는 로 각성하고", "VR 온라인 게임 와"처럼 고유명사 자리가 비어 있다. TMDB 한국어 원문은 "<중기사>―― 그것은 방어에…"다. |

## 2. 근본 원인

- **F-1**
  - `app/content/[id]/episodes.tsx:56-59`는 `season` 파라미터나 등록의 `season_number`로만 첫 시즌을 고른다. 전체 시즌 등록은 둘 다 없어서 `selectableSeasons[0]`이 된다.
  - 목록의 위치를 정하는 것은 131의 `useEpisodeScreenReturn`(`src/hooks/useEpisodeScreenReturn.ts`)뿐이다. 이 장치는 핀 추가·핀 목록에서 **돌아올 때만** 위치를 복원한다. 처음 열 때의 위치 규칙은 없다.
- **F-2**
  - 체크 칸은 회차 체크 행만 반영한다(`EpisodeSelector.tsx:40`, `:76`).
  - docs/12 D-4에 따라 직접 설정값이 기준이고 체크는 별도 기록이다. 목록에는 직접 설정 위치를 보여 주는 표시가 없고, 머리말(`createProgressSummary`, `EpisodeSelector.tsx:241-249`)도 출처를 말하지 않는다.
- **F-3**
  - 회차 행의 메타는 `air_date`·길이뿐이다(`EpisodeSelector.tsx:147-151`). 이 작품은 2화부터 `air_date`가 비어 있다.
  - 공개 회차 정보(`useEpisodeAvailability`의 `releasedEpisodeNumber`·`upcomingEpisodeNumber`·`nextAirDate`)는 홈·라이브러리 타일과 작품 상세만 쓴다. 회차 목록은 읽지 않는다.
- **F-4**
  - `app/content/[id]/pins.tsx:62`가 `{ id }`만 넘긴다. 이 화면은 `libraryItemId`·`season`을 받지도 않는다(`:23`).
  - 회차 목록의 등록 찾기(`episodes.tsx:47`)는 파라미터가 없으면 `season_number === null`인 행만 찾는다.
- **F-5**
  - 배지 문구가 세 곳에 따로 있다: `src/utils/continueTile.ts:36-40`, `ContentCard.tsx:59-67`, `ContentGalleryCard.tsx:93-104`.
  - 아이콘은 `continueTile.ts`의 `icon: "play"`와 `ContinueWatchingTile.tsx:19`에서 정한다.
  - `PosterTile`은 배지를 포스터 버튼 안에 그린다. 그런데 버튼 이름이 `ContinueWatchingTile.tsx:33`의 `` `${model.title} 상세 보기` ``로 정해져 있어 배지 글이 이름에 들어가지 않는다.
- **F-6**: `ContentCard.tsx:49`의 카드 `Pressable` 안(`:91-108`)에 이어보기 `Pressable`이 있다. [UI-4.3](00_ui_style_rules.md) 위반이다. 카드 `Pressable`에는 `accessibilityLabel`이 없다.
- **F-7**: `app/pins/[id].tsx:114`의 제목은 `Text`(`styles.memo`)다. `:125`는 감정이 없어도 `EMOTION_LABELS["none"]`을 붙인다.
- **F-8**: 회차 제목을 그대로 붙이는 곳이 네 군데다.
  - `src/utils/pinLabels.ts:14`
  - `src/components/pins/PinTimelineItem.tsx:35-36`
  - `src/components/pins/PinShareCard.tsx:72-73`
  - `src/components/content/EpisodeSelector.tsx:145`

  TMDB는 한국어 제목이 없는 회차에 "에피소드 N"을 준다.
- **F-9**: `app/(tabs)/pins.tsx:286`은 `total: allPins.data?.length ?? 0`을, `:105-115`는 아직 없는 데이터를 `[]`로 바꿔 넘긴다. 그래서 첫 조회 전이 "0개"와 구분되지 않는다.
- **F-10**
  - 태그 제거 정규식 `/<[^>]*>/`(또는 `/<[^>]+>/`)이 한국어 꺾쇠 표기 `<중기사>`까지 HTML 태그로 보고 지운다. 같은 정규식이 서버 7곳과 앱 1곳에 복사돼 있다.

    | 위치 | 함수 |
    |---|---|
    | `supabase/functions/_shared/externalContent.ts:19-23` | `cleanText` |
    | `supabase/functions/search-content/adapters/normalize.ts:54-58` | `cleanText` |
    | `supabase/functions/_shared/recommendationProviders.ts:1225-1229` | `cleanText` |
    | `supabase/functions/popular-recommendations/index.ts:680-687` | `cleanText` |
    | `supabase/functions/similar-content/index.ts:814-821` | `clean` |
    | `supabase/functions/search-person-content/index.ts:349-353` | `cleanText` |
    | `supabase/functions/get-person-detail/index.ts:520-529` | `cleanText` |
    | `src/utils/recommendationPresentation.ts:71-75` | `cleanOfficialOverview` |

  - 작품 상세 메타데이터는 `cache_policy: "manual-v1"`로 저장된다(`get-content-detail/index.ts:72-108`). 이미 저장된 줄거리는 "작품 정보 다시 불러오기"(`force_refresh`)나 새 등록 때만 다시 만들어진다.

## 3. 재현 시나리오

1. 실제 웹 375에서 홈 이어보기의 "추방당한 전생 중기사는…" 타일 "24화" 버튼을 누른다. 목록이 1~8화로 열리고(`scrollTop` 0), 체크된 칸이 0개다(F-1·F-2). 끝까지 내리면 24~26화가 "N화 · 핀 추가"로만 보인다(F-3).
2. 같은 홈에서 타일 배지가 "새 회차 2"·"새 회차 3"·"12.11 공개"이다. 타일 버튼의 접근성 이름에 배지 글이 없다(F-5).
3. 라이브러리 → "보는 중" → 자세히 보기로 바꾸면 콘솔에 `<button>` 중첩 오류가 뜬다(F-6).
4. 핀 탭을 연다. 첫 조회 중에 "전체 0 · 핀 0개"가 보인다(F-9). 목록 보기로 바꾸면 "닥터X… 10화 · 에피소드 10"이 보인다(F-8). 그 핀을 열면 제목을 눌러도 아무 일이 없고, "감정 · 없음"이 보인다(F-7).
5. 시즌 단위 등록 작품(예: AniList "3기" 등록)의 작품 상세 → 핀 목록 → (회차 없이) 핀 추가를 누른다. 회차 목록 제목이 "에피소드"이고 진행 머리말이 없다(F-4).
6. "추방당한 전생 중기사는…" 작품 상세의 줄거리 첫 문장이 "―― 그것은"으로 시작한다(F-10).

## 4. 설계 결정

### D-1. 표시·첫 위치·이동 경로만 바꾼다 (최우선)

다음은 바꾸지 않는다.
- 저장 동작: 체크, 길게 눌러 위치 설정, 진행 위치 저장
- 진행 계산: `effective_watched_through`·`next_episode_number`·`progress_source`
- DB, 조회 종류와 횟수, Edge Function 응답 모양

서버 코드 변경은 D-11의 태그 제거 함수 하나뿐이다.

### D-2. 회차 목록은 다음에 볼 회차에서 연다

1. **시즌**: `season` 파라미터가 있으면 지금처럼 그 시즌을 연다. 없고 등록이 전체 시즌(`season_number === null`)이면, 다음 회차가 속한 시즌을 처음 고른다(`initialEpisodeSeasonNumber`, 6장). 정하지 못하면 지금처럼 첫 시즌이다.
2. **위치**: 그 시즌 목록이 처음 준비되면(`ready`, 크기 확정) **다음 회차 바로 위 행**을 목록 맨 위에 둔다. 보통 마지막으로 본 회차라서, 맥락과 다음 화가 함께 보인다. 기준 행이 첫 행이면 움직이지 않는다. 목록 끝이라 그만큼 내릴 수 없으면 최대 스크롤에서 멈춘다.
3. **한 번만**: 위치는 이 화면 진입, 이 시즌 목록에서 한 번만 잡는다.
   - 사용자가 먼저 목록을 스크롤·휠·터치하거나 이동 키를 누르면 하지 않는다.
   - 다시 불러오기나 체크 뒤 목록·진행이 바뀌어도 다시 하지 않는다.
   - 시즌을 바꾸면 목록이 새로 마운트되므로(`key`), 새 시즌에서 다음 회차가 그 시즌에 있을 때 다시 한 번 한다.
4. **복귀가 이긴다**: 핀 추가·핀 목록에서 돌아올 때는 131 복귀 복원이 그대로 동작한다. 첫 위치 작업은 복귀 출발(`capture`)이 생기면 버린다.
5. **초점은 옮기지 않는다**: 복귀와 달리 사용자가 고른 행이 아니다. 화면 읽기·키보드 초점은 그대로 둔다.
6. **같은 장치에서**: `useEpisodeScreenReturn`이 맡는다(가이드 4장-8). 다음은 복귀와 같이 쓴다.
   - 목록 크기 확정 대기, 시도 24회 상한, 같은 위치 3회 확인
   - 웹 휠·터치·포인터·이동 키 중단 규칙
   - 목표 위치는 `pinListRestoreOffset({ ids, anchorId, relativeY: 0, offset: 0 }, …)`로 계산한다.

### D-3. 목록에 진행 위치를 글로 보인다

- 다음 회차 행에 "다음 화" 표시를 붙인다.
- 진행 출처가 직접 설정(`progress_source === "manual"`)이면 그 위치 회차 행에 "여기까지 봤어요" 표시를 붙인다.
- 머리말은 직접 설정일 때 "23/26화 시청 · 직접 설정 · 다음 24화"처럼 출처를 넣는다. 작품 상세의 "직접 설정함"과 같은 뜻이다.
- **체크 칸은 실제 회차 체크만 나타낸다.** 직접 설정 범위를 체크된 것처럼 채우지 않는다(5장).
- 표시는 색만으로 구분하지 않고 글자로 쓴다. 행의 정보 버튼 이름(글 내용)에 함께 들어간다.

### D-4. 공개 전 회차는 글로 구분하고 조작은 막지 않는다

- 데이터는 타일과 같은 `planAiringAvailability` → `useEpisodeAvailability`를 쓴다. 같은 조회 키라 대부분 캐시이고, 새 조회 종류는 없다.
  - 계획이 `remote`이고 계획 시즌이 지금 시즌일 때만 쓴다.
  - `none`·`local`이거나 조회가 실패하면 표시하지 않는다. 목록에 조회 오류 UI를 더하지 않는다. 작품 상세에 재시도가 있다.
- 행 문구는 다음과 같다.
  - `upcomingEpisodeNumber` 행에 유효한 `nextAirDate`가 있으면 `formatUpcomingEpisodeDate` 결과("26.12.11 공개 예정")를 쓴다.
  - `releasedEpisodeNumber`보다 큰 나머지 행은 "공개 전"이다.
  - 공개 문구가 있는 행은 `air_date`를 같이 쓰지 않는다.
- 체크·핀 추가·길게 누르기는 그대로 둔다. 공개일 데이터는 지역·OTT 선공개로 어긋날 수 있다. 기록은 사용자의 것이다(5장).

### D-5. 회차 목록은 어느 경로로 와도 같은 등록을 찾는다

- 등록 찾기를 `findEpisodeScreenLibraryItem`(6장)으로 옮긴다. 순서는 다음과 같다.
  1. `libraryItemId`
  2. `season`
  3. 전체 시즌 행
  4. 그 작품의 등록이 하나뿐이면 그 행
- `app/content/[id]/pins.tsx`는 받은 `libraryItemId`·`season`을 회차 목록으로 넘긴다. 작품 상세 `:568`이 이미 넘기고 있다.

### D-6. 이어보기 배지·아이콘·이름은 한 곳에서 만든다

- 배지 문구는 `airingBadge`(6장) 하나로 만들고 홈 타일·라이브러리 목록·갤러리 카드가 같이 쓴다.
  - 공개된 미시청이 있으면 "지금 볼 N개"다. 오래된 미시청 회차도 세므로 '새'를 쓰지 않는다. 홈 타일 폭 106px(375)에도 들어간다.
  - 다음 공개일은 홈 타일(compact)이 "12.11 공개", 라이브러리가 "26.12.11 공개 예정"이다. 지금과 같다.
  - 접근성 이름은 라이브러리의 지금 문구를 쓴다: "공개된 미시청 회차 N개", "다음 화 26.12.11 공개 예정".
- 홈 타일 버튼 아이콘은 회차 목록을 여는 두 경우("1화"·"N화") 모두 작품 상세 "에피소드 보기"와 같은 `list-outline`으로 바꾼다. "위치 설정"(깃발)과 "다 봤어요"(체크)는 그대로다.
- 홈 타일의 포스터 버튼 이름은 배지가 있으면 `` `${title}, ${배지 접근성 이름}, 상세 보기` ``, 없으면 지금처럼 `` `${title} 상세 보기` ``다. 모델이 만든다.

### D-7. 라이브러리 목록 카드의 두 버튼은 형제다

`ContentCard`를 `ContentGalleryCard`(`:63-147`)와 같은 구조로 바꾼다.
- 포스터 `Pressable`과 정보 영역 `Pressable`은 둘 다 상세를 열고, 이름은 `` `${accessibilityTitle} 상세 보기` ``다.
- 이어보기 버튼은 그 둘의 형제다.
- 어떤 `Pressable`도 다른 `Pressable` 안에 두지 않는다.
- 겉보기(포스터 왼쪽, 정보 오른쪽, 버튼 위치·크기)는 유지한다.

### D-8. 핀 상세에서 작품으로 한 번에 간다

- 작품 제목을 버튼으로 바꾼다.
  - 눌렀을 때 `router.push({ pathname: "/content/[id]", params: { id: currentPin.content_id } })`
  - 이름 `` `${제목} 상세 보기` ``, 오른쪽 화살표 아이콘, 높이 44 이상
  - 글꼴은 `typography.title`이다. 메모 글꼴과 구분한다.
- 감정이 없거나 `"none"`이면 감정 줄을 그리지 않는다.
- 편집 모드(`PinComposer`)는 바꾸지 않는다.

### D-9. 자리표시 회차 제목은 숨긴다

- `meaningfulEpisodeTitle(title, episodeNumber)`(6장)가 회차 번호와 같은 번호의 자리표시 제목이면 `null`을 준다. 예: "에피소드 10", "Episode 10", "EP.10", "제10화", "10화", "第10話".
- 회차 제목을 그리는 네 곳(2장 F-8)이 모두 이 함수를 거친다.
- 번호가 다르거나 일반 제목이면 그대로 둔다. 자리표시가 아닐 수 있다.

### D-10. 핀 탭의 개수는 첫 조회가 끝난 뒤에만 보인다

- 활성 목록 데이터가 아직 없으면(`activePins === undefined`) 개수를 만들지 않는다.
  - 결과 줄은 글 칸을 남기고 내용만 비운다. 알림 영역은 유지돼 끝난 뒤 "핀 8개"를 읽는다.
  - 감정 칩은 "전체"(숫자 없음) 하나만 둔다.
- 조회가 끝나 0개면 지금처럼 "핀 0개"·"전체 0"이다.

### D-11. 줄거리 꺾쇠 표기는 남기고 실제 HTML 태그만 지운다

- 새 공용 함수 `stripHtmlTags`를 `supabase/functions/_shared/htmlText.ts`에 둔다. 2장 F-10의 8곳이 모두 이것을 쓴다.
  - 앱도 이 파일을 가져온다. 선례: `src/services/library.ts:6`가 `_shared/episodeCache`를 가져온다.
- 지우는 것은 **허용 목록의 HTML 태그**뿐이다.
  - 블록 태그(`p`·`br`·`div`·`li`·`ul`·`ol`·`h1`~`h6`·`hr`·`blockquote`·`pre`)는 공백으로 바꾼다.
  - 인라인 태그(`a`·`b`·`i`·`u`·`s`·`em`·`strong`·`span`·`sup`·`sub`·`small`·`code`·`font`)는 빈 문자열로 바꾼다.
  - 태그 이름은 대소문자를 가리지 않고, 속성·`/`·닫는 태그를 허용한다.
  - 그 밖의 `<…>`(`<중기사>`, `<VR 게임>`, `<Re:Zero>`, `<B급 인생>`)는 그대로 둔다.
- 공백 정리·잘라내기는 지금처럼 각 호출부가 한다.
- 이미 저장된 줄거리는 일괄 갱신하지 않는다. 캐시 버전도 올리지 않는다(5장). "작품 정보 다시 불러오기"나 새 등록 때 고쳐진다.
- 서버 함수 10개 재배포가 필요하다. 배포는 사람이 한다(14장 보고 항목 9).

## 5. 기각한 대안

| 대안 | 기각 이유 |
|---|---|
| 직접 설정 범위(1~23화)의 체크 칸을 채워 보이기 | 체크 칸의 뜻(회차별 기록)이 흐려진다. 누르면 무엇이 바뀌는지 모호해지고 docs/12 D-4·D-5와 충돌한다 |
| 다음 회차 행으로 키보드·화면 읽기 초점 이동 | 사용자가 고른 행이 아니다. 머리말(작품·시즌·진행) 맥락을 건너뛴다 |
| FlashList `initialScrollIndex`로 첫 위치 | 회차·라이브러리 조회 순서에 따라 첫 렌더에 값이 없을 수 있다. 웹 레이아웃 정착은 131 장치가 이미 다룬다. 위치 장치가 두 개가 된다 |
| 공개 전 회차의 체크·핀 비활성 | 공개일 데이터가 지역·선공개로 어긋나면 실제로 본 회차의 기록을 막는다 |
| "새 회차" 문구 유지(라이브러리만 정리) | 같은 값에 문구 두 개가 남는다. '새'는 오래된 미시청 회차에 맞지 않는다 |
| 홈 섹션 순서를 이어보기 → 최근 핀으로 변경 | 375에서 이어보기 제목이 y=681(화면 812)로 접힌 아래에 있다. 하지만 [32 D-7](32_home_modern_redesign_spec.md)·136 D-1의 결정이라 사람 결정이 필요하다(12장) |
| 서버 메타데이터 캐시 버전 올리기(전체 재조회) | 등록 작품 수만큼 제공처 호출이 몰린다. 수동 갱신 정책(`manual-v1`)과 맞지 않는다 |
| HTML 파서 의존성 추가 | 새 의존성은 가이드 6장 멈춤 조건이다. 허용 목록 정규식으로 충분하다 |

## 6. 계약 (타입·판정 순서)

새 파일 `src/utils/episodeListView.ts`(순수 함수, 타입은 `import type`)에 다음 함수를 둔다.

```ts
import type { Episode } from "@/types/content";
import type { LibraryListItem } from "@/types/library";

export type EpisodeListItemSource = Pick<LibraryListItem,
  "season_number" | "season_episode_counts" | "effective_watched_through" |
  "next_episode_number" | "progress_source" | "episode_count">;

/** Season-relative marker numbers for the shown season. The watched marker is manual-only (docs/12 D-4). */
export function episodeListMarkers(item: EpisodeListItemSource | undefined, seasonNumber: number | null):
  { watchedThrough: number | null; next: number | null };

/** Row to place at the list top on first open: the row just above the next episode (docs/157 D-2). */
export function episodeListInitialAnchorId(
  episodes: readonly Pick<Episode, "id" | "episode_number">[], next: number | null): string | null;

export function initialEpisodeSeasonNumber(input: { requestedSeason?: string; item?: EpisodeListItemSource }): number | null;

export function findEpisodeScreenLibraryItem<T extends Pick<LibraryListItem, "content_id" | "library_item_id" | "season_number">>(
  rows: readonly T[] | undefined, input: { contentId: string; libraryItemId?: string; season?: string }): T | undefined;

export function episodeRowAiringLabel(episodeNumber: number,
  availability: { releasedEpisodeNumber: number | null; upcomingEpisodeNumber: number | null; nextAirDate: string | null } | null | undefined): string | null;

/** Moved from EpisodeSelector createProgressSummary; adds the manual source. */
export function episodeListSummary(item: EpisodeListItemSource): string;
```

**`episodeListMarkers` 판정 순서**
1. `item`이 없거나 `progress_source === "none"`이면 둘 다 `null`이다.
2. 기준 번호(offset)를 정한다.
   - 시즌 등록(`season_number !== null`)은 offset 0이다. 화면의 시즌 목록이 그 등록의 시즌 하나라서 시즌 번호를 비교하지 않는다. AniList 후속 기수 포함(`selectLibraryProgressSeasons`).
   - 전체 시즌 등록은 `createSeasonOffsetsByNumber(season_episode_counts).get(seasonNumber)`를 쓴다. 값이 없거나, 이 시즌보다 앞선 시즌 중 `episode_count`가 `null`인 것이 있으면 둘 다 `null`이다(`episodeProgress.ts:123`과 같은 원칙).
3. `rel(n) = n - offset`이다. 범위는 `1 <= rel` 그리고 (`seasonNumber`의 회차 수를 알면) `rel <= 회차 수`다.
4. `next`는 `next_episode_number`가 있고 `rel`이 범위 안이면 `rel(next_episode_number)`, 아니면 `null`이다.
5. `watchedThrough`는 `progress_source === "manual"`이고 `rel(effective_watched_through)`가 범위 안일 때만 그 값이다.

**`episodeListInitialAnchorId`**
- `next`가 `null`이면 `null`이다.
- `next` 행이 없으면 `null`이다.
- 기준 행 = `next` 행 바로 위 행이다. 기준 행이 첫 행(인덱스 0)이면 `null`이다. 기준 행이 있으면 그 `id`를 준다.

**`initialEpisodeSeasonNumber`**
1. `requestedSeason`이 0 이상의 정수 문자열이면 그 수다.
2. `item.season_number`가 있으면 그 수다.
3. 전체 시즌 등록이고 `progress_source !== "none"`이고 `next_episode_number`가 있으면 `toSeasonRelativeEpisodeNumber(next, season_episode_counts).seasonNumber`다.
4. 그 밖은 `null`이다.

화면은 `selectableSeasons`에서 이 번호를 찾고, 없으면 첫 시즌이다. 지금 `Number(undefined ?? null)`이 0이 되는 강제 변환은 없앤다.

**`findEpisodeScreenLibraryItem`**: 먼저 `content_id`가 같은 행만 남긴다.
1. `libraryItemId`가 있으면 그 행이다. 없으면 `undefined`이고 다음 단계로 넘어가지 않는다.
2. `season`이 있으면 `season_number === Number(season)`인 행이다.
3. `season_number === null`인 행이다.
4. 남은 행이 정확히 하나면 그 행이다.
5. 그 밖은 `undefined`다.

**`episodeRowAiringLabel`**
1. `availability`가 없거나 `releasedEpisodeNumber`가 `null`이면 `null`이다.
2. `episodeNumber <= releasedEpisodeNumber`이면 `null`이다.
3. `episodeNumber === upcomingEpisodeNumber`이고 `nextAirDate`가 `YYYY-MM-DD`이면 `formatUpcomingEpisodeDate(nextAirDate)`다.
4. 그 밖은 `"공개 전"`이다.

**`episodeListSummary`**: 지금 `createProgressSummary`의 세 갈래를 그대로 쓰고, `progress_source === "manual"`이면 시청 부분 뒤에 `" · 직접 설정"`을 넣는다.
- 회차 수를 알 때: `"23/26화 시청 · 직접 설정 · 다음 24화"`, `"26/26화 시청 · 직접 설정 · 모든 화 시청"`
- 회차 수를 모를 때: `"현재 9화까지 시청 · 직접 설정 · 다음 10화"`

**`src/utils/airingAvailability.ts`에 더한다**

```ts
export function airingBadge(
  airing: { availableCount: number; upcomingLabel: string | null },
  options?: { compact?: boolean }
): { tone: "new" | "upcoming"; text: string; accessibilityLabel: string } | null;
```
1. `availableCount > 0`이면 `{ tone: "new", text: "지금 볼 N개", accessibilityLabel: "공개된 미시청 회차 N개" }`다.
2. `upcomingLabel`이 공백이 아니면 `tone: "upcoming"`, `accessibilityLabel: "다음 화 " + upcomingLabel`이다. `text`는 다음과 같다.
   - `compact`이고 `/^\d{2}\.(\d{2})\.(\d{2}) 공개 예정$/`에 맞으면 `"MM.DD 공개"`다(지금 `continueTile.ts:36` 규칙).
   - 그 밖은 `upcomingLabel` 그대로다.
3. 그 밖은 `null`이다.

`ContinueTileModel`은 다음과 같이 바뀐다.
- `badge`는 `{ tone, text }` 모양을 유지한다.
- `cta.icon`은 `"list" | "flag" | "check"`이다.
- `accessibilityLabel: string`을 새로 둔다(D-6).

**새 파일 `src/utils/episodeTitle.ts`**

```ts
export function meaningfulEpisodeTitle(title: string | null | undefined, episodeNumber: number | null | undefined): string | null;
```
1. 앞뒤 공백을 뺀 값이 비면 `null`이다.
2. `episodeNumber`가 1 이상의 정수가 아니면 제목 그대로다.
3. 대소문자를 가리지 않고 아래 꼴이면 `null`이다. 여기서 N은 앞자리 0을 허용한 `episodeNumber`다.
   - `에피소드 N`, `episode N`, `ep N`, `ep. N`(공백 없어도 됨)
   - `제N화`, `N화`, `#N`, `第N話`, `N`
4. 그 밖은 공백을 뺀 제목이다.

**`src/utils/pinListUi.ts` 변경**
- `pinResultSummary(input: { shown: number; total: number | null; filtered: boolean }): string | null`은 `total === null`이면 `null`이다.
- `createEmotionFilterOptions(pins: readonly Pick<TimelinePin, "emotion">[] | null, selected)`는 `pins === null`이면 다음 하나만 준다.

  ```ts
  [{ value: "all", label: "전체", count: null, text: "전체", accessibilityLabel: "전체" }]
  ```

  `PinEmotionOption.count`는 `number | null`이다.

**새 파일 `supabase/functions/_shared/htmlText.ts`**

```ts
/** Removes only allow-listed HTML tags. Korean bracket notation such as <중기사> is text (docs/157 D-11). */
export function stripHtmlTags(value: string): string;
```
- Deno 전용 API를 쓰지 않는다. 앱이 가져오므로 확장자 없는 import로도 동작해야 한다.
- 정규식은 허용 목록 이름 다음에 `(?=[\s/>])`가 오는 태그만 잡는다. 예: `<b>`는 잡고 `<b급>`은 잡지 않는다.

**`useEpisodeScreenReturn` 옵션**

`interface Options`에 `initialAnchorId?: string | null`을 더한다. 동작 계약은 D-2 3~6이다.
- 범위(`scopeKey`)·경로(`route.key`)가 바뀌면 대기 상태로 돌아간다.
- 사용자 입력이나 복귀 출발이 먼저 오면 끝난 것으로 본다.
- 작업이 끝나면 초점 코드를 거치지 않는다.

## 7. 데이터 모델 / SQL

없다. 마이그레이션·RLS·테이블 변경이 없다.

## 8. 화면 명세

UI 규칙 준수(UI-1~UI-13). 화면 고유 값만 적는다.

| 화면 | 위치 | 지금 | 바뀐 뒤 |
|---|---|---|---|
| 회차 목록 | 첫 진입 | 1화가 맨 위, 전체 시즌 등록은 시즌 1 | 다음 회차 시즌, 다음 회차 바로 위 행이 맨 위(D-2) |
| 회차 목록 | 머리말 | `23/26화 시청 · 다음 24화` | 직접 설정이면 `23/26화 시청 · 직접 설정 · 다음 24화` |
| 회차 목록 | 행 제목 줄 | `24화 ` | `24화` + 표시 `다음 화`. 직접 설정 위치 행은 `여기까지 봤어요`. 자리표시 제목은 숨김 |
| 회차 목록 | 행 메타 줄 | `air_date · N분` | 공개 전이면 `26.12.11 공개 예정` 또는 `공개 전`(그 행은 `air_date` 생략). 저장 중 문구가 우선 |
| 홈 이어보기 타일 | 배지 | `새 회차 N` / `MM.DD 공개` | `지금 볼 N개` / `MM.DD 공개` |
| 홈 이어보기 타일 | 버튼 아이콘 | ▶(`play`) | `list-outline`(위치 설정·다 봤어요는 그대로) |
| 홈 이어보기 타일 | 포스터 버튼 이름 | `X 상세 보기` | 배지가 있으면 `X, 공개된 미시청 회차 N개, 상세 보기` |
| 라이브러리 카드(목록·갤러리) | 배지 | `새 회차 · 지금 볼 N개` | `지금 볼 N개`(접근성 이름은 같음) |
| 라이브러리 목록 카드 | 구조 | 카드 버튼 안 이어보기 버튼 | 포스터 버튼·정보 버튼(둘 다 `X 상세 보기`)과 이어보기 버튼이 형제(갤러리 카드와 같음) |
| 핀 상세 | 제목 | 글자(메모 글꼴) | `typography.title` 버튼 + 화살표 → 작품 상세 |
| 핀 상세 | 감정 줄 | `감정 · 없음` | 감정이 없으면 줄 없음 |
| 핀 탭 | 첫 조회 중 | `전체 0` / `핀 0개` | `전체` / (빈 결과 줄) |
| 작품 상세 등 | 줄거리 | `<…>` 고유명사 삭제 | 그대로 표시(배포·갱신 뒤) |

## 9. 엣지 케이스

| ID | 상황 | 기대 동작 | 검증 |
|---|---|---|---|
| E-1 | 26화 중 직접 23화, 다음 24화(시즌 등록) | 23화 행이 맨 위(또는 최대 스크롤)이고 24화가 보인다. 23화 "여기까지 봤어요", 24화 "다음 화"이다. 체크된 칸은 실제 체크 수와 같다 | T-1, T-2, T-13①, M-1 |
| E-2 | 다음 회차가 1화(0화까지 봄)나 2화 | 움직이지 않는다 | T-2 |
| E-3 | 다 봄·완료(`next` 없음)·진행 없음(`none`) | 움직이지 않고 표시도 없다 | T-1, T-2 |
| E-4 | 전체 시즌 등록, 시즌 1·2 각 12화, 직접 15화까지 봄 | 시즌 2로 열리고 3화 행이 맨 위다. 3화 "여기까지 봤어요", 4화 "다음 화"이다. 시즌 1로 바꾸면 표시와 이동이 없다 | T-1, T-3, T-13⑤ |
| E-5 | 앞 시즌 회차 수를 모르는 전체 시즌 등록 | 표시와 이동이 없고 첫 시즌을 연다(지금과 같다) | T-1, T-3 |
| E-6 | 위치를 잡기 전에 사용자가 휠·터치·키로 스크롤 | 위치를 잡지 않는다 | T-13② |
| E-7 | 위치를 잡은 뒤 맨 위로 올리고, 체크 1개를 하거나 다시 불러오기 | 목록이 다시 움직이지 않는다 | T-13② |
| E-8 | 24화 "핀 추가" → 뒤로 | 131 복귀가 동작한다(떠날 때 위치와 그 행 초점). 첫 위치 작업이 끼어들지 않는다 | T-13③, 131 기존 여정 |
| E-9 | 라이브러리 조회 실패나 미등록 작품 | 표시·이동 없이 지금처럼 목록만 보인다 | T-1, T-4 |
| E-10 | 공개 회차 조회 실패나 `releasedEpisodeNumber` 없음 | 공개 표시 없음, 오류 UI 없음 | T-5 |
| E-11 | 다음 회차가 공개 전 | 같은 행에 "다음 화"와 "26.12.11 공개 예정"이 함께 있고, 체크·핀 추가가 된다 | T-5, T-13①, M-1 |
| E-12 | 작품 핀 목록 → 회차 없이 핀 추가(시즌 등록 1개) | 제목·진행 머리말·길게 누르기가 있다 | T-4, T-13④ |
| E-13 | 같은 작품의 시즌 등록이 2개이고 파라미터가 없음 | 등록을 고르지 않는다(지금과 같다). 작품 상세 → 핀 목록 경로는 파라미터를 넘겨 맞는 등록을 찾는다 | T-4 |
| E-14 | 홈 타일 배지 없음 | 포스터 버튼 이름이 지금처럼 `X 상세 보기`다 | T-8 |
| E-15 | 라이브러리 목록 카드에서 포스터·정보·이어보기를 각각 누름 | 포스터·정보는 상세, 이어보기는 회차 목록(또는 진행 설정)이다. 콘솔에 중첩 오류가 없다 | T-12③, M-4 |
| E-16 | 핀 상세 영화 핀·스포일러 가림 핀 | 제목 버튼은 같게 동작하고, 스포일러 가림은 그대로다 | T-15, M-3 |
| E-17 | "에피소드 9"가 10화 제목인 경우 | 숨기지 않는다 | T-6 |
| E-18 | 핀 탭에서 태그 필터 중 다시 조회 | 이미 데이터가 있으면 개수가 그대로 보인다(첫 조회만 숨김) | T-9, T-16 |
| E-19 | 줄거리에 `<i>Spy x Family</i>'s`·`a<br>b`·`<a href="…">링크</a>` | `Spy x Family's`·`a b`·`링크`이다 | T-10 |
| E-20 | 줄거리에 `1 < 2 > 0`, `<VR 게임>`, `<B급 인생>` | 그대로다 | T-10 |
| E-21 | 폭 375·글자 1.3배 | 회차 행 표시와 홈 배지가 잘리지 않는다. 배지는 한 줄 말줄임을 유지한다 | M-1, M-5 |

## 10. 테스트 표

**모든 행을 테스트나 수동 확인으로 옮긴다. 줄이지 않는다.**

| ID | 위치 | 입력 | 기대 | 수정 전 |
|---|---|---|---|---|
| T-1 | `src/utils/episodeListView.test.ts` | `episodeListMarkers` 8건: ① 시즌 등록 manual 23·next 24·26화 ② 같은 입력 `episode_progress` ③ `none` ④ next 없음·26 manual ⑤ 0화·next 1 ⑥ 전체 시즌 [12,12]·manual 15·next 16, 시즌 2 ⑦ 같은 입력 시즌 1 ⑧ 전체 시즌 [null,12]·시즌 2 | ① `{23,24}` ② `{null,24}` ③ `{null,null}` ④ `{26,null}` ⑤ `{null,1}` ⑥ `{3,4}` ⑦ `{null,null}` ⑧ `{null,null}` | 실패(파일 없음) |
| T-2 | 같은 파일 | `episodeListInitialAnchorId` 5건: next 24/26행, next 1, next 2, next 30(행 없음), next `null` | 23화 `id`, 나머지 `null` | 실패 |
| T-3 | 같은 파일 | `initialEpisodeSeasonNumber` 5건: `"2"`, 시즌 등록 1, 전체 [12,12]·next 16, 전체·next 없음, 전체 `none` | `2`, `1`, `2`, `null`, `null` | 실패 |
| T-4 | 같은 파일 | `findEpisodeScreenLibraryItem` 6건: id 일치, 없는 id, `season` 일치, 전체 행, 시즌 등록 1개뿐, 시즌 등록 2개 | 행, `undefined`, 행, 행, 행, `undefined` | 실패 |
| T-5 | 같은 파일 | `episodeRowAiringLabel`: released 23·upcoming 24·`2026-12-11`에서 23/24/25, `releasedEpisodeNumber` `null`, 날짜 `"12/11"` | `null`/`"26.12.11 공개 예정"`/`"공개 전"`, `null`, 24는 `"공개 전"` | 실패 |
| T-6 | `src/utils/episodeTitle.test.ts` | `meaningfulEpisodeTitle` 15건(6장 3의 꼴 9개 각 1건, `"에피소드 010"`, `"에피소드 9"`(10화), `"각성"`, `"  "`, `null`, 번호 `null`+`"Episode 10"`) | 자리표시는 `null`, `"에피소드 9"`·`"각성"`·번호 없는 `"Episode 10"`은 그대로, 빈 값은 `null` | 실패 |
| T-7 | `src/utils/pinLabels.test.ts` | `formatPinEpisodeLabel(pin({ episode_number: 10, episode_title: "에피소드 10" }))`, `({ season_number: 2, episode_number: 3, episode_title: "Episode 3" })` | `"10화"`, `"시즌 2 · 3화"` | 실패 |
| T-8 | `src/utils/airingAvailability.test.ts`·`continueTile.test.ts` | `airingBadge` 5건(3개, compact 예정, 일반 예정, 없음, 비표준 예정 문구 compact). 타일 모델의 배지·아이콘·`accessibilityLabel`(배지 있음/없음) | 6장 계약대로. 타일 이름 `"제목, 공개된 미시청 회차 3개, 상세 보기"` / `"제목 상세 보기"`, 아이콘 `"list"` | 실패 |
| T-9 | `src/utils/pinListUi.test.ts` | `pinResultSummary({ shown: 0, total: null, filtered: false })`, `createEmotionFilterOptions(null, "all")` | `null`, 6장의 한 항목 | 실패 |
| T-10 | `supabase/functions/_shared/htmlText.test.ts` | `stripHtmlTags` 9건: `<중기사>―― 그것은`, `대대로 <검성>의`, `<VR 게임>`, `<Re:Zero>`, `<B급 인생>`, `a<br>b`·`a<BR />b`, `<i>Spy x Family</i>'s`, `<p>One</p><p>Two</p>`, `<a href="https://x">링크</a>`, `1 < 2 > 0` | 꺾쇠 표기·비교식은 그대로. `a b`(공백 정리 후), `Spy x Family's`, `One Two`, `링크` | 실패(파일 없음) |
| T-11 | `src/utils/recommendationPresentation.test.ts` | `cleanOfficialOverview("<중기사>―― 그것은 방어")`, 기존 `:44` 입력 | 앞은 그대로, 기존 기대값 유지 | 앞 실패 |
| T-12 | `scripts/convergenceGuard.test.ts` "157 T-12" | ① `src/**`·`app/**`·`supabase/functions/**`의 `.ts`·`.tsx`(테스트 제외) 원문 ② 2장 F-10의 8곳 ③ `src/components/content/ContentCard.tsx` ④ F-8의 네 파일 ⑤ `app/content/[id]/episodes.tsx` | ① `htmlText.ts` 밖에 `/<[^>]*>/`·`/<[^>]+>/` 꼴이 없다(작성 시점 8곳) ② 모두 `stripHtmlTags`를 가져온다 ③ `<Pressable`을 열고 닫는 순서로 셌을 때 깊이가 2 이상인 곳이 없다 ④ 모두 `meaningfulEpisodeTitle`을 부른다 ⑤ `findEpisodeScreenLibraryItem(`과 `initialEpisodeSeasonNumber(`을 부르고 `library.data?.find(`가 없다 | 실패 |
| T-13 | `scripts/qa/episodeScreenJourney.cjs` 새 묶음 `position`(합성 웹, 390·1440, 320은 ①만) | 픽스처: 52화 시즌 등록(목록 끝에 걸리지 않게), manual 23, 공개 회차 released 23·upcoming 24·미래 날짜. ① `libraryItemId`로 진입 ② 회차 응답을 늦추고 스켈레톤 중 목록에 휠 / 따로, 위치를 잡은 뒤 맨 위로 올리고 회차 다시 불러오기 ③ 24화 핀 추가 → 뒤로 ④ 시즌 등록 하나인 작품의 핀 목록 → 회차 없이 핀 추가 ⑤ 전체 시즌 등록 [12,12]·manual 15 | ① `scrollTop`이 23화 행 위치와 ±3px이고 24화가 보인다. 23화 "여기까지 봤어요"·24화 "다음 화"·머리말 "직접 설정"·24화 "공개 예정"·25화 이후 "공개 전"이다. `aria-checked="true"` 0개, 작업 전후 `document.activeElement`가 같다 ② 휠을 먼저 쓰면 위치를 잡지 않는다. 다시 불러온 뒤에도 맨 위에 그대로다 ③ 131 기대(위치·초점)와 같다 ④ 제목·머리말이 있다 ⑤ 시즌 2 선택, 3화 행이 맨 위다. 가로 넘침 0 | ①④⑤ 실패 |
| T-14 | `scripts/qa/homeContinueWatchingJourney.cjs` 새 사례 | 미시청 공개 2개 타일, 공개 예정 타일 | 배지 `지금 볼 2개`·`MM.DD 공개`, 포스터 버튼 이름에 배지 접근성 이름이 들어 있다 | 실패 |
| T-15 | `scripts/qa/pinDetailEditJourney.cjs` 새 사례 | 감정 없는 회차 핀 상세 | `"<제목> 상세 보기"` 버튼에 Enter를 누르면 `/content/<id>`로 가고, 뒤로 오면 핀 상세다. "감정 · 없음"이 없다 | 실패 |
| T-16 | `scripts/qa/pinTabFiltersJourney.cjs` 새 사례 | 핀 조회 응답을 1초 늦춤 | 응답 전에 "핀 0개"·"전체 0"이 한 번도 보이지 않고, 응답 뒤 "핀 N개"가 보인다 | 실패 |
| T-17 | 기존 테스트 | 131 `episodeScreenJourney`(all 묶음), 143 `homeContinueWatchingJourney`, 144 `pinDetailEditJourney`, 140 `pinTabFiltersJourney`, `savedPinReturnJourney`·`pinDraftRecoveryJourney`(핀 상세 "시즌 1 · 2화 · 14:32" 유지), 155·156 가드, `copyToneGuard` | 통과 | 통과 |
| M-1 | 실제 웹 8081, 폭 375 | 홈 이어보기 "24화"(작품 "추방당한…") → 회차 목록. 저장 버튼·체크는 누르지 않는다 | 첫 화면에 23·24화가 보인다(이 작품은 26화라 최대 스크롤에서 멈춘다). 24화 "다음 화"·"…공개 예정", 23화 "여기까지 봤어요", 25·26화 "공개 전", 머리말 "직접 설정"이다. 홈 배지는 "지금 볼 N개", 아이콘은 ▶가 아니다 | 수동 |
| M-2 | 실제 웹, 폭 1440 | M-1 + 키보드로 머리말부터 Tab | 초점 순서가 지금과 같고 위치만 다르다 | 수동 |
| M-3 | 실제 웹, 폭 375 | 핀 탭 첫 진입 → 목록 보기 → "닥터X…" 핀 → 제목 | "핀 0개"가 보이지 않고, "10화 · 에피소드 10"이 "10화"다. 제목으로 작품 상세가 열리고 "감정 · 없음"이 없다 | 수동 |
| M-4 | 실제 웹, 폭 375 | 라이브러리 → 보는 중 → 자세히 보기 | 콘솔에 `<button>` 중첩 오류가 없고, 카드 이름이 `X 상세 보기`, 배지 `지금 볼 N개` | 수동 |
| M-5 | 앱 iOS 세로(가능하면) | M-1·M-3 표본, 글자 1.3배 | 웹과 같다. 실행하지 못했으면 이유를 적는다 | 수동 |
| M-6 | 실제 웹, 배포 뒤(사람) | "추방당한…" 작품 상세 → "작품 정보 다시 불러오기" | 줄거리가 "<중기사>―― 그것은"으로 시작한다. dot은 하지 않고 사람 할 일로 보고한다 | 배포 후 |

**바꾸는 기존 assertion** (이 외에는 바꾸지 않는다)
- `src/utils/continueTile.test.ts:27`, `:67`: `"play"` → `"list"`
- `src/utils/continueTile.test.ts:36`: `"새 회차 3"` → `"지금 볼 3개"`
- `src/utils/continueTile.test.ts:51`: `"새 회차 2"` → `"지금 볼 2개"`

## 11. 변경 파일 목록

| 파일 | 변경 |
|---|---|
| `src/utils/episodeListView.ts`·`.test.ts` (새 파일) | 6장 함수, T-1~T-5 |
| `src/utils/episodeTitle.ts`·`.test.ts` (새 파일) | D-9, T-6 |
| `supabase/functions/_shared/htmlText.ts`·`.test.ts` (새 파일) | D-11, T-10 |
| `src/hooks/useEpisodeScreenReturn.ts` | D-2 첫 위치 작업 |
| `app/content/[id]/episodes.tsx` | D-2 시즌·기준 행, D-4 공개 회차 연결, D-5 |
| `src/components/content/EpisodeSelector.tsx` | D-3·D-4 행 표시, D-9, 머리말을 `episodeListSummary`로 |
| `app/content/[id]/pins.tsx` | D-5 파라미터 전달 |
| `src/utils/airingAvailability.ts`·`.test.ts` | `airingBadge`, T-8 |
| `src/utils/continueTile.ts`·`.test.ts` | D-6, T-8, 10장 assertion 변경 |
| `src/components/home/ContinueWatchingTile.tsx` | 아이콘 표, 포스터 버튼 이름 |
| `src/components/content/ContentCard.tsx` | D-6 배지, D-7 구조 |
| `src/components/content/ContentGalleryCard.tsx` | D-6 배지 |
| `app/pins/[id].tsx` | D-8 |
| `src/utils/pinLabels.ts`·`.test.ts`, `src/components/pins/PinTimelineItem.tsx`, `src/components/pins/PinShareCard.tsx` | D-9, T-7 |
| `src/utils/pinListUi.ts`·`.test.ts`, `app/(tabs)/pins.tsx` | D-10, T-9 |
| 2장 F-10의 서버 7개 파일과 `src/utils/recommendationPresentation.ts`·`.test.ts` | D-11, T-11 |
| `scripts/convergenceGuard.test.ts` | T-12 |
| `scripts/qa/episodeScreenJourney.cjs`, `homeContinueWatchingJourney.cjs`, `pinDetailEditJourney.cjs`, `pinTabFiltersJourney.cjs` | T-13~T-16 |
| `docs/README.md`·`docs/00_work_chapters.md`·`docs/00_ui_style_rules.md`·`docs/development_next_steps.md` | 14장 STEP 7 |

다음 파일은 바꾸지 않는다.
- `src/utils/episodeProgress.ts`, `src/hooks/useLibrary.ts`, `src/hooks/useAiringAvailability.ts`, `src/services/**`
- `src/components/home/PosterTile.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/library.tsx`
- `src/utils/pinContext.ts`, `src/components/pins/PinComposer.tsx`
- `supabase/migrations/**`, `get-content-detail`의 캐시 정책

## 12. 범위 밖

- **홈 섹션 순서**(이어보기를 최근 핀 위로)는 32 D-7·136 D-1의 결정이다. 바꾸려면 사람이 정한다.
- **홈·작품 상세의 상시 "다시 불러오기"**: 143 F-2의 초점 보존 결정이다.
- **핀 라벨의 시즌 표기 규칙**: 상세·작성 화면은 "시즌 1 · 10화"(`pinContext.ts:12`), 목록은 "10화"(`pinLabels.ts`)다. QA 여정 두 개가 상세 문구에 기대고 있어 이번에 맞추지 않는다.
- **회차 라벨 조립 중복**: `PinTimelineItem`·`PinShareCard`의 회차 라벨 조립 중복은 이번에 제목 거르기만 넣는다.
- 라이브러리 카드 밀도(375에서 갤러리 2개), URL의 `libraryOwner`, "시청 0회" 표시, 회차 목록 `air_date` 형식("2026-07-03"), 프로필 첫 표시의 닉네임 깜빡임.
- **이미 저장된 줄거리**: 일괄 갱신, 캐시 버전 변경, 서버 함수 배포는 하지 않는다.
- 작업 중 새로 찾은 것은 작업 기록에 한 줄로만 남기고, 다음 명세를 스스로 만들지 않는다.

## 13. 확실하지 않음

- FlashList 웹에서 첫 위치가 복귀와 같은 확인 루프로 안정되는지는 아직 실행해 보지 않았다. T-13①②가 고정한다. 24회 안에 확정되지 않으면 그 수치를 보고한다.
- AniList·TVmaze·Kitsu 줄거리에 허용 목록 밖 HTML 태그가 있는지 전수 확인하지 않았다. T-10 뒤 `supabase/functions` 테스트 픽스처에서 남는 태그가 보이면 보고한다(목록을 넓히지 말고 보고만).
- iOS 확인은 실행 환경에 따라 못 할 수 있다. 못 하면 이유를 기록한다.

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase) 리포의 구현 담당이다. 이번 작업은 **정정**이다. 실제 사용 화면 점검에서 나온 10개(F 표는 1장)를 고친다.
- **A. 이어보기 → 회차 목록**: F-1 첫 위치, F-2 진행 표시, F-3 공개 전 표시, F-4 등록 찾기, F-5 홈 타일 배지·아이콘·이름
- **B. 목록·상세 표시**: F-6 라이브러리 목록 카드 버튼 중첩, F-7 핀 상세 → 작품, F-8 자리표시 회차 제목, F-9 핀 탭 첫 조회 개수
- **C. 줄거리**: F-10 꺾쇠 표기 삭제

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙(UI-4.3·UI-9·UI-12.1·UI-13).
2. `docs/157_resume_episode_flow_usage_fixes_spec.md` — 이 명세 전체. D-1~D-11, 6장 계약, 9장 E 표, 10장 T 표.
3. `docs/12_episode_progress_spec.md` D-4·D-5 — 직접 설정과 체크의 관계.
4. `docs/131_episode_screen_workflow_fixes_spec.md` — 회차 목록 복귀 위치·초점(바꾸지 않는 동작).
5. `docs/00_work_chapters.md` 4장-6(커밋은 사람이 한다)·4장-8(같은 일은 한 곳에서).
6. `AGENTS.md` — 테스트 규칙. **테스트 파일에서 React Native나 Supabase 모듈을 import하면 실행이 깨진다.**
7. `.agents/skills/scenenote-verify/SKILL.md` — 검증 절차.
8. 핵심 파일:
   - `app/content/[id]/episodes.tsx`(`:47`, `:56-59`, `:61-65`, `:114-183`)
   - `src/hooks/useEpisodeScreenReturn.ts`(`:16` 옵션, `:89-119` 시도 루프, `:121` 범위 초기화, `:151-167` 웹 입력 중단, `:175-190` 목록 이벤트)
   - `src/components/content/EpisodeSelector.tsx`
   - `src/utils/continueTile.ts`, `src/components/home/ContinueWatchingTile.tsx`
   - `src/components/content/ContentCard.tsx`, `ContentGalleryCard.tsx`(`:63-147` 형제 구조 기준)
   - `app/pins/[id].tsx:110-131`
   - `src/utils/pinListUi.ts:141-195`, `app/(tabs)/pins.tsx:104-116`, `:284-287`
   - 2장 F-10 표의 8곳

# 시작 상태 (반드시 유지)
- `git status`, `git log -1`, 154·155·156이 커밋됐는지를 기록한다. 커밋 전이면 그 변경을 그대로 두고 그 위에서 작업한다. 다른 작업자의 변경을 되돌리지 않는다.
- 기준선을 기록한다. 156 작업 기록 기준으로는 다음과 같았다.
  - `npm test`: 2,397개 통과·0 실패
  - typecheck: 통과
  - lint: 경고 1개(기존 `src/components/content/EpisodeProgressCard.tsx:74`)
- 131 회차 목록 복귀(위치·초점), 143 홈 이어보기, 144 핀 상세 편집, 140 핀 탭 필터 여정은 끝까지 통과해야 한다.

# 바꾸면 안 되는 설계 결정
- **D-1 (최우선).** 저장 동작·진행 계산·DB·조회 종류와 횟수·Edge Function 응답 모양을 바꾸지 않는다. 서버는 태그 제거 함수만 바꾼다. 어기면 docs/12의 진행 규칙과 131~156에서 확인한 저장·조회 동작이 흔들린다.
- **D-2.** 첫 위치는 `useEpisodeScreenReturn` 안에서만 잡는다. `initialScrollIndex`나 화면 파일의 별도 `scrollTo`를 쓰지 않는다. 다음을 지킨다.
  - 복귀 출발이 있으면 첫 위치를 버린다.
  - 사용자 입력이 먼저면 하지 않는다.
  - 초점은 옮기지 않는다.
  - 한 범위에서 한 번만 한다.
- **D-3.** 직접 설정 범위의 체크 칸을 채우지 않는다. `aria-checked`는 회차 체크 행만 반영한다.
- **D-4.** 공개 전 회차의 체크·핀 추가·길게 누르기를 막지 않는다. 회차 목록에 공개 회차 조회 오류 UI를 더하지 않는다.
- **D-11.** 허용 목록 밖의 `<…>`는 지우지 않는다. 이미 저장된 줄거리를 고치는 스크립트·마이그레이션·캐시 버전 변경을 만들지 않는다.
- 다음은 호출만 하고 **바꾸지 않는다.**
  - `planAiringAvailability`, `formatUpcomingEpisodeDate`, `useEpisodeAvailability`
  - `toSeasonRelativeEpisodeNumber`, `createSeasonOffsetsByNumber`, `selectLibraryProgressSeasons`
  - `pinListRestoreOffset`
  - `PosterTile`

# STEP 1 — 실패하는 테스트부터
1. T-1~T-6을 새 테스트 파일에, T-7~T-9·T-11을 기존 테스트 파일에, T-10을 `supabase/functions/_shared/htmlText.test.ts`에 "157 T-n …" 이름으로 더한다. 10장 "바꾸는 기존 assertion" 네 줄도 이때 바꾼다.
2. T-12를 `scripts/convergenceGuard.test.ts`에 "157 T-12 …"로 더한다.
3. `npm test`를 돌려 T-1~T-12가 실패하는 것을 눈으로 확인한다(T-11은 꺾쇠 입력 행). **실패하지 않는 행이 있으면 시나리오를 잘못 짚은 것이니 멈추고 보고한다.**
4. T-13~T-16 사례를 각 여정에 더한다. 131·143에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 한 번 돌려 실패를 기록한다. T-13②가 수정 전에도 통과하는 것은 정상이다(위치를 잡지 않으므로). ①④⑤의 실패를 기록한다.

# STEP 2 — 순수 함수 (6장)
1. `src/utils/episodeListView.ts`, `src/utils/episodeTitle.ts`, `supabase/functions/_shared/htmlText.ts`를 6장 계약대로 만든다. 각 함수에 6장의 한 줄 주석을 단다.
2. `airingBadge`를 `src/utils/airingAvailability.ts`에 더한다.
3. `pinResultSummary`·`createEmotionFilterOptions`를 6장대로 바꾼다.
4. T-1~T-11이 통과하는지 확인한다.

# STEP 3 — 회차 목록 (D-2~D-5, D-9)
1. `episodes.tsx`
   - `:47`을 `findEpisodeScreenLibraryItem`으로 바꾼다.
   - `:56-59`의 첫 시즌 선택을 `initialEpisodeSeasonNumber`로 바꾼다. 유효한 선택이 있으면 바꾸지 않는 지금 조건은 유지한다.
   - `episodeListMarkers`로 표시 번호를, `episodeListInitialAnchorId`로 기준 행을 구해 `useEpisodeScreenReturn({ …, initialAnchorId })`와 `EpisodeSelector`에 넘긴다.
   - `planAiringAvailability(libraryItem, koreaToday())`가 `remote`이고 시즌이 같을 때만 `useEpisodeAvailability(id, 그 시즌)`을 켜고, 결과를 `EpisodeSelector`에 넘긴다.
2. `useEpisodeScreenReturn.ts`: D-2·6장 계약대로 첫 위치 작업을 더한다.
   - 기존 복귀 작업과 같은 `attempt`·확인 루프를 쓰되, 작업 종류로 갈라 초점 코드를 건너뛴다.
   - 웹 입력 중단 리스너와 `onScrollBeginDrag`는 대기 중인 첫 위치도 끝낸다.
3. `EpisodeSelector.tsx`
   - 머리말을 `episodeListSummary`로 바꾸고, 파일 끝 `createProgressSummary`는 지운다.
   - 행 제목에 `meaningfulEpisodeTitle`, 표시 "다음 화"·"여기까지 봤어요"를 넣는다.
   - 메타를 8장 표대로 바꾼다. 새 prop은 `markers`·`airingLabel` 계산에 필요한 최소한으로 둔다.
4. `app/content/[id]/pins.tsx`: `libraryItemId`·`season`을 받아 `:62`의 회차 목록 이동에 넘긴다.
5. T-12⑤, T-13이 통과하는지 확인한다.

# STEP 4 — 홈 타일·라이브러리 카드 (D-6·D-7)
1. `continueTile.ts`
   - 배지를 `airingBadge(…, { compact: true })`로 만든다.
   - 아이콘 `"play"`를 `"list"`로, 모델에 `accessibilityLabel`을 더한다.
2. `ContinueWatchingTile.tsx`
   - `ctaIcons`를 `{ list: "list-outline", flag: "flag-outline", check: "checkmark" }`로 바꾼다.
   - 포스터 버튼 이름에 `model.accessibilityLabel`을 쓴다.
3. `ContentCard.tsx`·`ContentGalleryCard.tsx`: 배지를 `airingBadge(…)`로 그린다. 문구·접근성 이름은 함수 결과를 쓰고, 스타일은 `tone`으로 고른다.
4. `ContentCard.tsx`: D-7대로 상세 버튼과 이어보기 버튼을 형제로 바꾼다. `event.stopPropagation()`이 필요 없어지면 지운다. 겉보기 차이는 0이어야 한다. 수정 전·후 375·1440 캡처를 증거 폴더에 둔다.
5. T-8, T-12③, T-14가 통과하는지 확인한다.

# STEP 5 — 핀 상세·핀 탭·회차 제목 (D-8~D-10)
1. `app/pins/[id].tsx`: D-8. 새 스타일은 토큰으로 쓴다. 저장 직후 머리말(`savedHeading`)과 스포일러 가림은 그대로 둔다.
2. `pinLabels.ts`·`PinTimelineItem.tsx`·`PinShareCard.tsx`: 회차 제목을 `meaningfulEpisodeTitle(title, episode_number)`로 거른다. 다른 조립 규칙은 그대로다.
3. `app/(tabs)/pins.tsx`
   - `activePins === undefined`이면 `createEmotionFilterOptions(null, …)`를 쓴다.
   - `pinResultSummary`의 `total`은 `allPins.data?.length ?? null`이다.
   - 결과 `Text`는 그대로 두고 내용만 `?? ""`로 비운다.
4. T-7, T-9, T-15, T-16이 통과하는지 확인한다.

# STEP 6 — 줄거리 태그 (D-11)
1. 2장 F-10의 서버 7곳에서 태그 정규식을 `stripHtmlTags`로 바꾼다. 같은 파일의 공백 정리·마크다운 정리(`get-person-detail`)는 그대로 둔다.
   - 함수는 `import { stripHtmlTags } from "<상대경로>/_shared/htmlText.ts";`로 가져온다. 같은 폴더의 다른 `_shared` import 형식을 따른다.
2. `cleanOfficialOverview`도 `stripHtmlTags`를 쓴다. `<br>` 전처리 줄은 함수가 대신하므로 지운다.
3. `deno check`를 쓸 수 있으면 바꾼 함수의 진입 파일을 검사한다. 못 쓰면 이유를 보고한다.
4. T-10~T-12①②가 통과하는지 확인한다.

# STEP 7 — 전체 확인과 문서
1. 아래 검증 명령을 돌린다. 수정 후 웹 export로 T-13~T-17 여정을 돌린다.
2. M-1~M-5를 확인한다(UI-13.3~13.5).
   - 실제 계정 화면은 읽기만 한다. 체크·저장·상태 변경을 누르지 않는다.
   - 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다.
3. 문서를 고친다.
   - `docs/README.md`: 157 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다.
   - `docs/00_work_chapters.md` 10장 표에 한 행을 더한다: `| CH0-28 | [157 이어보기→회차 목록·핀 상세·줄거리](157_resume_episode_flow_usage_fixes_spec.md) | 사람 요청(2026-12-06 실사용 화면 점검) | <결과> |`
   - `docs/00_ui_style_rules.md`
     - UI-9 표에 두 행을 더한다: "`airingBadge` — 공개 회차 배지 문구·접근성 이름(docs/157)", "`stripHtmlTags` — 외부 줄거리의 HTML 태그 제거, 꺾쇠 표기 보존(docs/157)".
     - UI-11에 한 줄을 더한다: "**UI-11.5** 목록을 여는 첫 위치는 기존 복귀 위치 장치가 맡고, 키보드·화면 읽기 초점은 옮기지 않는다(회차 목록, docs/157)."
   - `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내).
   - 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-21 전부. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

# 검증 명령
순서대로 전부 통과해야 한다.
```
npm test
npm run typecheck
npm run lint
```
이 Mac은 기본 node가 깨져 있으므로 검증 스킬의 Node 24 옵션을 쓴다.
```
PATH=/opt/homebrew/opt/node@24/bin:$PATH python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```
- `npm test`에서 기존 테스트가 하나도 깨지지 않아야 한다(기준선은 시작할 때 기록한 수, 10장의 바꾸는 assertion 네 줄 제외).
- 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 재사용한다.

# DEFINITION OF DONE
- [ ] T-1~T-12가 수정 전에 실패했고 수정 후 통과한다(실패 출력 보고)
- [ ] T-13~T-16이 수정 후 통과한다(수정 전 결과 보고)
- [ ] T-17과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다
- [ ] typecheck가 통과하고 lint 새 경고가 0개다
- [ ] 회차 목록이 다음 회차 바로 위 행에서 열리고, 복귀·초점·사용자 스크롤을 침범하지 않는다(T-13, M-1·M-2)
- [ ] 체크 칸은 실제 체크만 나타내고, 직접 설정 위치·다음 화·공개 전이 글로 보인다
- [ ] `ContentCard`에 `Pressable` 중첩이 없고 겉보기 차이가 없다(캡처)
- [ ] `htmlText.ts` 밖에 태그 정규식이 없다(T-12①)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 웹·앱 수동 확인 표(M-1~M-5)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/episodeListView.ts
src/utils/episodeListView.test.ts
src/utils/episodeTitle.ts
src/utils/episodeTitle.test.ts
supabase/functions/_shared/htmlText.ts
supabase/functions/_shared/htmlText.test.ts
src/hooks/useEpisodeScreenReturn.ts
app/content/[id]/episodes.tsx
app/content/[id]/pins.tsx
src/components/content/EpisodeSelector.tsx
src/utils/airingAvailability.ts
src/utils/airingAvailability.test.ts
src/utils/continueTile.ts
src/utils/continueTile.test.ts
src/components/home/ContinueWatchingTile.tsx
src/components/content/ContentCard.tsx
src/components/content/ContentGalleryCard.tsx
app/pins/[id].tsx
src/utils/pinLabels.ts
src/utils/pinLabels.test.ts
src/components/pins/PinTimelineItem.tsx
src/components/pins/PinShareCard.tsx
src/utils/pinListUi.ts
src/utils/pinListUi.test.ts
app/(tabs)/pins.tsx
src/utils/recommendationPresentation.ts
src/utils/recommendationPresentation.test.ts
supabase/functions/_shared/externalContent.ts
supabase/functions/search-content/adapters/normalize.ts
supabase/functions/_shared/recommendationProviders.ts
supabase/functions/popular-recommendations/index.ts
supabase/functions/similar-content/index.ts
supabase/functions/search-person-content/index.ts
supabase/functions/get-person-detail/index.ts
scripts/convergenceGuard.test.ts
scripts/qa/episodeScreenJourney.cjs
scripts/qa/homeContinueWatchingJourney.cjs
scripts/qa/pinDetailEditJourney.cjs
scripts/qa/pinTabFiltersJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/development_next_steps.md
```
다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 154·155·156 커밋 여부, 기준선 통과 수
2. STEP 1 실패 출력: T-1~T-12 행마다 한 줄, T-13~T-16 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint` 결과
4. T-13~T-17 수정 후 결과(첫 위치 확정까지 걸린 시도 횟수 포함)
5. UI-13.2 검사 결과, `ContentCard` 수정 전·후 캡처 경로
6. 수동 확인 표(웹 375·1440 / iOS)와 E-1~E-21 대응
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안: 경로 목록과 제목 예시. A(회차 목록·홈·라이브러리 카드), B(핀 상세·핀 탭·회차 제목), C(줄거리 서버·앱)로 나눈다. 154~156이 커밋 전이면 겹치는 파일을 적는다. 커밋은 하지 않는다.
9. 사람이 할 일
   - 서버 함수 10개 재배포: `add-to-library`, `bulk-register-netflix`, `fetch-episodes`, `get-content-detail`, `search-content`, `personalized-recommendations`, `popular-recommendations`, `similar-content`, `search-person-content`, `get-person-detail`
   - 배포 뒤 M-6

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다. 배포는 사람이 한다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.**
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.
