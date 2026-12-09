# 162. 161 검증 후속 묶음 — 작품 상세 제작진·보러가기 대기, 진행 카드 표시, 공유 링크 구별, 서재 검색 안내

작성일: 2026-12-09
대상 브랜치 기준: `ch0-154-161` (`2d74e57`, 작업트리 깨끗함)
선행 문서: [공통 UI](00_ui_style_rules.md) UI-6.4·UI-12.1, [161](161_detail_first_paint_share_copy_journey_fixes_spec.md) D-2·D-3·D-4·10장, [50 제작진 저장](50_content_crew_storage_list_display_spec.md), [12 회차 진행](12_episode_progress_spec.md) D-2·11장 진행 카드, [14 진행 정정](14_codex_prompt_episode_progress_fixes.md)의 `저장 전` 배지, [88 공유 링크 관리](88_library_share_link_management_spec.md)
챕터: CH0 · 계획: CH0-33 · 계기: 사람 요청(2026-12-09 "검증해주고 개선사항 명세서 작성해줘")

> 2026-12-09에 `ch0-154-161`(`2d74e57`)을 다시 검증했다. 전체 테스트 2,485개와 타입 검사를 통과했다. 린트는 기존 경고 1건(`EpisodeProgressCard.tsx:74`)이다.
> 실제 계정 웹(읽기만, 375·1024·1440)에서 161의 서재 조회 중 섹션 스켈레톤과 상태 자리는 명세대로 동작했다. 이 명세는 그 검증에서 남은 것만 고친다.
> 이번에 운영 DB에 0024(`contents.crew`)가 적용돼 있지 않다는 것도 확인했다(2장 F-1).

## 1. 문제 정의

| # | 화면 | 사용자가 겪는 증상 (2026-12-09 실제 계정 웹, 읽기만) |
|---|---|---|
| F-1 | 서재에서 연 작품 상세 | 상세 응답이 온 뒤 제작진 줄이 생기면서 내 상태 버튼과 `에피소드 보기·핀 목록·목록으로` 줄이 밀린다. 1440 `나인 투 식스`는 내 상태 216→238(+22), `에피소드 보기` 264→286이고, 내 상태가 보이고 약 0.3초 뒤에 밀린다. 375 `빌려준 마력은 【리볼빙】으로 강제징수`는 내 상태 292→308(+16)이고, 내 상태가 보이고 약 1.6초 뒤에 밀린다. 375에서 글 묶음이 포스터보다 짧은 작품(`나인 투 식스`)은 밀리지 않는다. 161 E-8은 이것을 "저장된 제작진이 빈 작품만"의 일로 받아들였다. 실제로는 서재 작품 전부가 해당한다 |
| F-2 | 구독 OTT가 있는 계정의 작품 상세 | 아래 섹션이 그려진 뒤에 `넷플릭스에서 보기` 버튼이 끼어들어 `작품 정보 다시 불러오기`와 모든 섹션을 민다. `나인 투 식스` 375는 `시청 진행` 574→630(+56)이고, 섹션이 나오고 약 0.9초 뒤에 밀린다. 1440은 416→464(+48)이고, 약 0.5초 뒤에 밀린다. 밀린 자리 바로 아래에 `전부 봤음`과 회차 버튼이 있다(진행 입력을 바꾸는 버튼). 코드상 `시청 정보 다시 불러오기` 중에도 버튼이 사라졌다가 다시 생긴다(누르지 않아 화면으로는 보지 않았다) |
| F-3 | 작품 상세 `시청 진행` 카드 | 진행을 한 번도 정하지 않은 작품은 아무것도 바꾸지 않았는데 머리에 `저장 전`이 붙는다(`나인 투 식스`, `0 / 12화`). 완료가 아닌 시리즈 중 진행 미설정이 78개다. 코드상 에피소드 체크로 진행이 생긴 작품도 `에피소드 체크 기준` 대신 늘 `저장 전`이 붙고, 바꾼 것이 없어도 `저장`이 켜져 있다(실제 계정에는 그런 작품이 없다) |
| F-4 | 프로필 > 공유 링크 | 링크 18개 중 3쌍(6개)은 제목·작품 수·날짜가 모두 같다(예: `완료 · 전체 작품 공유` / `작품 511개 · 2026.10.02 만듦`). 그래서 어느 링크를 멈추는지 구별할 수 없다. 화면 읽기 도구의 버튼 이름도 `공유 중지, <제목>`뿐이라 같은 제목 4묶음이 같은 이름이다. 넓은 화면(1024)에서는 버튼이 행 오른쪽 끝이 아니라 글 묶음 바로 옆에 있다(오른쪽 끝에서 305px 안쪽) |
| F-5 | 라이브러리 검색창 | 안내 글자는 `작품명, 감독·작가, 출연자 검색`이다. 하지만 `Dandadan 3rd Season` 카드에 보이는 출연자 `하나에 나츠키`를 넣으면 `검색 결과가 없어요`가 나온다. `나인 투 식스` 상세에 보이는 감독 `이형민`도 같다. 운영에 0024가 없어서 서재 작품 685개 모두 제작진 저장값이 없다 |
| F-6 | 회차 목록 머리 | 시즌을 정하기 전에는 머리가 `… · 시즌 선택`이다. 누를 수 없는 머리 글자가 지시문처럼 읽힌다. 시즌을 불러오지 못하면 그대로 남는다 |

## 2. 근본 원인

- **F-1: 161 D-3은 서재 경로가 `contents.crew`(0024)를 이미 받는다고 보았다. 운영 DB에는 0024가 없다.**
  - 증거 1: `getContentById`는 `contents`를 `select("*")`로 읽고 원본 행을 그대로 펼친다(`src/services/library.ts:165-188`). 실제 계정 응답에 `crew_updated_at`이 없다. 이 칸은 0024가 `crew`와 함께 더한다(`supabase/migrations/0024_content_crew.sql:1-3`).
  - 증거 2: [문서 목차](README.md) 50 행의 상태는 "마이그레이션·배포·백필 전"이다. [작업 기록](development_next_steps.md)의 docs/73 절에는 "0023·0024는 적용하지 않았다"가, 공개 메타데이터 DB 재사용 절에는 "crew/name_ko 컬럼 미적용 상태"가 있다. 그 뒤에 적용한 기록은 없다.
  - 그래서 `parseStoredCrew`는 늘 빈 배열을 돌려주고, 서재 목록 685개도 전부 비어 있다. 제작진은 `get-content-detail` 응답이 와야 생긴다(`app/content/[id].tsx:457-458`).
  - 161 D-2는 서재 경로에서 자리를 잡지 않는다(`contentDetailHeroLines`의 `isExternal` 조건, `src/utils/contentDetailView.ts:249`).
  - 넓은 화면에서는 상태 버튼이 글 묶음 안에서 제작진 줄 아래에 있다(`ContentDetailHero.tsx:28-33`). 그래서 늘 밀린다. 좁은 화면은 글 묶음이 포스터보다 길 때만 밀린다.
  - 실제 계정에서 상세 응답 8개를 보았다. 8개 모두 제작진이 있었다. 자리를 잡으면 거의 늘 채워진다.
- **F-2: 보러가기 버튼은 시청 정보 응답 뒤에 정해지는데, 섹션은 그것을 기다리지 않는다.**
  - 시청 정보를 처음 불러오는 중이거나 다시 불러오는 중이면 `watchAction`은 `null`이다(`[id].tsx:542`).
  - 버튼은 히어로 자식 중 버튼 줄과 `작품 정보 다시 불러오기` 사이에 들어간다(`:598-599`). 그 아래가 섹션 묶음이다(`:601`).
  - 161 D-4의 섹션 대기는 서재 조회만 본다(`contentDetailSectionsHeld`, `contentDetailView.ts:255`).
  - 서재 경로는 시즌을 알아야 해서 서재 조회가 끝난 뒤에 시청 정보를 요청한다(`seasonSelectionLoading`, `[id].tsx:182`). 그래서 섹션이 먼저 나오고 버튼이 0.5~0.9초 뒤에 끼어든다.
  - 다시 불러오는 동안에도 이전 응답(`watchProviders.data`)은 남아 있다(`useWatchProviders.ts:47-48`). 그런데 그때도 `null`로 둔다. 그래서 버튼이 사라졌다가 다시 생긴다.
- **F-3: `unchanged`는 수동값이 있을 때만 참이다(`EpisodeProgressCard.tsx:137-139`).**
  - 완료가 아니면 수동값이 있을 때 출처가 `manual`이다(`resolveEpisodeProgress`, `src/utils/episodeProgress.ts:31`). 그래서 미설정과 에피소드 체크 기준 카드는 수동값이 `null`이라 처음부터 `unchanged=false`이고, 머리에 `저장 전`이 붙는다(`:142-150`). `에피소드 체크 기준` 분기에는 닿을 수 없다.
  - 에피소드 체크 기준 카드는 `저장`도 처음부터 켜져 있다(`:141`). 누르면 같은 회차를 수동값으로 바꿔 저장한다.
  - 미설정 카드에서 `저장`이 켜져 있는 것은 12의 설계다.
    - 0은 "아직 안 봄", NULL은 "설정한 적 없음"으로 구분한다(12 D-2).
    - `아직 안 봄`은 입력만 0으로 바꾸고, `저장`을 눌러야 확정한다(12 11장 인터랙션 규칙 5).
    - 잘못된 것은 손대지 않은 카드에 붙는 `저장 전` 글자다. 14는 이 배지를 "저장 전 미리보기가 저장 상태를 주장하지 않게" 하려고 넣었다.
- **F-4: 공유 행이 날짜까지만 보이고, 버튼 이름에 제목만 붙는다.**
  - 행 설명은 날짜까지다(`libraryShareRowMeta`, `src/utils/libraryShareManagement.ts:57-61`, 날짜 형식은 `:41-55`).
  - 버튼 이름에는 제목만 붙는다(`app/settings/library-shares.tsx:146`·`:157`).
  - 넓은 행에서는 글 묶음이 남은 폭을 차지하지 않는다(`details: { flexShrink: 1, … }`, `:193`).
  - 같은 목록을 다시 공유하면 160 D-10부터 기존 링크를 다시 쓴다. 지금 남은 중복 3쌍은 그 전(2026-07-09 두 쌍, 2026-10-02 한 쌍)에 생겼다.
- **F-5: 서재 목록에는 출연진이 없고, 제작진도 비어 있다.**
  - 서재 검색은 제목·별칭·제작진·출연진을 본다(`src/utils/libraryFilters.ts:93-99`). 하지만 서재 목록의 `cast`는 늘 빈 배열이다(`library.ts:141`·`:421`).
  - 카드의 출연자 줄은 카드마다 상세를 따로 불러와 그린다(`ContentCast.tsx:19-22`).
  - 제작진은 F-1과 같은 이유로 비어 있다.
  - 안내 글자는 50에서 정했다(`app/(tabs)/library.tsx:535`). 50은 0024가 적용된다고 보았다.
- **F-6: 머리는 시즌이 없을 때 시즌 선택기의 대체 글자를 쓴다.**
  - 머리는 시즌이 없으면 `시즌 선택`을 쓴다(`app/content/[id]/episodes.tsx:128`). 시즌 선택기의 대체 글자와 같다(`SeasonSelector.tsx:22`).
  - 선택기는 시즌이 하나 이하면 숨지만(`:28`), 머리는 늘 보인다.

## 3. 재현 시나리오

1. 실제 계정 웹 1440에서 시작한다.
   - 서재 카드로 `나인 투 식스` 상세를 연 뒤 새로고침한다.
   - `getBoundingClientRect`로 30ms마다 위치를 읽는다.
   - 제작진 줄이 생길 때 내 상태가 216→238, `에피소드 보기`가 264→286으로 바뀐다(F-1).
   - 375에서는 제목이 긴 `빌려준 마력은 …`에서 292→308이 된다.
2. 같은 새로고침에서 섹션이 나온 뒤 `넷플릭스에서 보기`가 생긴다.
   - `시청 진행` 제목이 416→464(1440), 574→630(375)으로 내려간다(F-2).
   - 이 계정은 구독 OTT를 정해 두었다. 구독 OTT가 없는 계정은 버튼이 없어 밀리지 않는다.
3. 같은 화면의 `시청 진행` 카드 머리에 `저장 전`이 있다. 아무것도 누르지 않은 상태다(F-3).
   - 에피소드 체크 기준인 작품은 실제 계정에 없다. T-4에서 합성 데이터로 확인한다.
4. 프로필 > 공유 링크를 1024로 연다(F-4).
   - 제목·작품 수·날짜가 같은 행이 3쌍 있다.
   - `공유 중지` 버튼의 오른쪽 끝이 행 끝에서 305px 안쪽이다.
5. 라이브러리 검색에 `Dandadan 3rd Season` 카드의 출연자 `하나에 나츠키`, 또는 `나인 투 식스`의 감독 `이형민`을 넣는다. 둘 다 `검색 결과가 없어요`가 나온다(F-5). 검색어는 주소(`q`)에만 남고 저장되지 않는다.
6. 회차 목록을 새로고침하면 머리가 `… · 시즌 선택`에서 `… · 시즌 1`로 바뀐다(F-6).

## 4. 설계 결정

### D-1. DB·서버·마이그레이션을 바꾸지 않는다
- 앱만 바꾼다. Edge Function 재배포가 필요 없다.
- 0024 적용과 백필은 사람이 결정한다(12장). 이 명세의 변경은 0024를 적용한 뒤에도 그대로 맞다.

### D-2. 서재 경로도 상세가 오는 중이면 장르·제작진 자리를 먼저 잡는다 (F-1, 161 D-2를 바꾼다)
- 161 D-2의 "서재 경로는 자리를 잡지 않는다"를 지운다. 두 경로 모두 같은 판정을 쓴다(6장 `contentDetailHeroLines`).
- 자리는 아래를 모두 만족할 때 잡는다.
  - 상세 요청 대상이 있다.
  - 상세가 아직 오지 않았다(데이터·오류 없음).
  - 오프라인 멈춤이 아니다.
  - 그 줄의 내용이 비어 있다. 제작진 내용은 161 D-3 순서(제공처 상세 → 서재 항목 → 저장값)로 찾는다.
- 저장값이 있으면(0024 적용 뒤) 처음부터 `show`이므로 자리를 잡지 않는다.
- 자리 모양과 읽기 도구 숨김은 161 D-2 그대로다.
- 상세가 제작진 없이 오거나 실패하면 자리를 치운다. 161 E-2·E-3과 같고, 받아들인다.
- 좁은 폭에서 제작진이 두 줄이면 한 줄만큼 밀릴 수 있다. 이것도 받아들인다(E-4).

### D-3. 보러가기 버튼이 정해질 때까지 아래 섹션을 기다린다. 기다림은 1.5초를 넘지 않는다 (F-2)
- 버튼이 아직 생길 수 있으면(`contentDetailWatchActionPending`, 6장) 161 D-4의 스켈레톤을 이어서 둔다.
  - 생길 수 있는 때: 온라인이고, 구독 OTT를 처음 조회하는 중이거나, 구독 OTT가 하나 이상이면서 시청 정보를 처음 조회하는 중일 때.
  - 기다리지 않는 때: 구독 OTT가 없을 때(조회 끝), 기능이 꺼졌을 때, 조회 오류일 때, 오프라인일 때.
- 상한은 `CONTENT_DETAIL_WATCH_HOLD_MS = 1500`이다.
  - 서재 대기가 끝난 뒤(서재 대기가 없으면 화면을 연 뒤)부터 잰다. 넘으면 섹션을 그린다.
  - 그 뒤에 버튼이 오면 지금처럼 끼어든다. 받아들인다(E-9).
  - 근거: 실제 측정에서 버튼은 섹션이 나오고 0.5~0.9초 뒤에 왔다. `나인 투 식스`를 3번 새로 열었을 때 시청 정보 요청은 매번 한 번이었고, 응답은 1.45·0.49·0.78초 걸렸다(첫 번째가 가장 느렸다).
- 비용: 구독 OTT가 있는 계정은 시청 정보가 캐시에 없으면 섹션이 그만큼(실측 0.5~1.5초) 늦게 나온다. 서재 목록에서 앱 안으로 연 상세도 같다. 진행 입력 버튼이 밀리는 것보다 기다리는 쪽을 고른다. M-2에서 걸린 시간을 센다.
- 한 번 섹션을 그린 화면은 다시 스켈레톤으로 돌아가지 않는다.
  - 화면 키(`${userId ?? ""}|${params.id}|${params.libraryItemId ?? ""}`)가 같으면 그렇다.
  - 시청 정보 조회 키가 바뀌거나 다시 불러와도 그대로 둔다.
- 섹션을 기다리는 동안 히어로 마지막의 `작품 정보 다시 불러오기`도 같이 기다렸다가 섹션과 함께 그린다. 그러면 버튼이 생겨도 이미 보이던 요소가 움직이지 않는다.
  - 161 D-4의 서재 대기 동안에도 같이 숨긴다. 숨는 시간은 서재 조회에 최대 1.5초를 더한 정도다. 상세 첫 조회 중이면 이 버튼은 어차피 `작품 정보 불러오는 중…`으로 눌리지 않는다.
  - 섹션 안의 `시청 정보 다시 불러오기`도 스켈레톤 동안에는 보이지 않는다(161과 같음).
  - UI-6.4의 "수동 갱신 버튼 상시 표시"는 화면을 다 그린 뒤의 규칙이다. 이 예외는 14장 STEP 8의 UI-6.4 문서 줄로 적는다.
- 서재 경로와 검색 경로 모두 같다.
- `focus=progress`로 연 상세는 섹션을 그린 뒤 지금 규칙대로 진행 카드로 스크롤한다(161 D-4).

### D-4. 다시 불러오는 동안에도 보러가기 버튼을 그대로 둔다 (F-2)
- `watchAction`은 시청 정보를 처음 조회하는 동안에만 `null`이다.
- 다시 불러오는 동안(`isRefreshing`)에는 남아 있는 이전 응답으로 정한다. 새 응답에 구독 제공처가 없으면 그때 사라진다.

### D-5. 진행 카드의 `저장 전`과 `저장`은 처음 값과 비교해서 정한다 (F-3)
- 판정은 `episodeProgressSaveState`(6장) 하나가 한다(UI-12.1). 카드는 그 결과만 쓴다.
- 처음 값은 `createEpisodeProgressDraft(item)`이다(지금의 `initialDraft`).
- 머리 글자
  - 완료 모드: 지금 글자 그대로.
  - 시즌이나 회차가 처음 값과 다르면 `저장 전`.
  - 같으면 출처대로: `manual`은 `직접 설정함`, `episode_progress`는 `에피소드 체크 기준`, `none`은 글자 없음.
- `저장` 버튼
  - 저장 중·사용 불가·오프라인·빈 입력이면 꺼진다(지금 그대로).
  - 처음 값과 같고, 그 값이 이미 서버에 있으면 꺼진다. 수동값이 있거나 출처가 `episode_progress`일 때다.
  - 수동값이 없는 미설정·완료 카드는 처음 값과 같아도 지금처럼 켜 둔다. 미설정에서 0을 저장하면 "아직 안 봄"으로 확정된다(12 D-2, 11장 인터랙션 규칙 5).
- 미설정 카드의 강조 테두리(12 11장 "최초 설정을 유도")는 그대로 둔다.
- 바뀌는 것은 두 가지뿐이다. 손대지 않은 미설정 카드의 `저장 전`이 사라지고, 손대지 않은 체크 기준 카드가 `에피소드 체크 기준`을 보이며 `저장`을 끈다. 수동값이 있는 카드와 완료 카드는 지금과 똑같이 동작한다.

### D-6. 공유 링크 행에 만든 시각을 붙이고, 버튼 이름과 중지 확인에도 쓴다 (F-4)
- 행 설명은 `작품 N개 · YYYY.MM.DD HH:mm 만듦`이다.
  - 시각은 한국 시간(UTC+9 고정, 서머타임 없음)의 24시간제 두 자리(`00`~`23`)다.
  - `Intl`의 `hour12: false`는 엔진에 따라 자정을 `24`로 낼 수 있어 쓰지 않는다.
  - 시각을 읽지 못하면 지금처럼 `작품 N개`만 쓴다.
- 버튼 이름은 `다시 보내기, <제목>, <행 설명>`과 `공유 중지, <제목>, <행 설명>`이다. 보이는 글자(`다시 보내기`·`공유 중지`)는 그대로다.
- 중지 확인 문구는 `「<제목>」(<YYYY.MM.DD HH:mm> 만듦) 링크를 받은 사람은 더 이상 이 목록을 볼 수 없어요. 되돌릴 수 없어요.`이다. 시각을 읽지 못하면 지금 문구를 쓴다. 제목·확인 버튼 글자는 그대로다.
- 넓은 행(`narrow`가 아님)에서는 글 묶음이 남은 폭을 채워 버튼이 오른쪽 끝에 붙는다. `details`에 `flexGrow: 1`을 더한다. `flex: 1`은 쓰지 않는다. 세로로 쌓는 좁은 행에서 높이가 0이 될 수 있다. 좁은 행은 지금 그대로다.
- 분까지 같은 행은 여전히 같게 보인다. 받아들인다(E-24).

### D-7. 서재 검색 안내는 실제로 찾는 범위만 말한다 (F-5)
- 안내 글자는 `librarySearchPlaceholder`(6장)로 정한다.
  - 서재 항목 중 제작진 저장값이 있는 것이 하나라도 있으면 `작품명, 감독·작가 검색`.
  - 없으면 `작품명 검색`. 지금 운영은 이쪽이다.
- `출연자`는 뺀다. 서재 목록은 출연진을 저장하지 않는다.
- 검색 판정(`filterLibraryItems`)은 바꾸지 않는다. 0024를 적용해 저장값이 생기면 감독·작가 검색이 그대로 동작하고, 안내도 따라 바뀐다.
- 50 "검색창 안내 문구는 `작품명, 감독·작가, 출연자 검색`"을 이 규칙으로 바꾼다.

### D-8. 회차 목록 머리는 시즌을 정한 뒤에만 시즌을 붙인다 (F-6)
- `episodeScreenHeading`(6장)을 쓴다. 시즌 번호가 있으면 `<제목> · 시즌 N`, 없으면 `<제목>`이다.
- 제목이 없을 때의 대체값 `에피소드`는 그대로다.
- 시즌 선택기의 `시즌 선택`은 누르는 버튼 안의 글자라서 그대로 둔다.

### D-9. 바꾸지 않는 것
- 161 D-3의 제작진 대체 순서, 161 D-4의 서재 대기 조건.
- 시청 정보 조회(`useWatchProviders`)와 조회 키, 구독 OTT 조회.
- 보러가기 버튼의 모양·위치·글자.
- 서재 검색 판정, 출연진 저장(새 칸이 필요하다, 12장).
- 진행 카드의 레이아웃·빠른 버튼·되돌리기, 미설정 강조 테두리.

> D-N은 바꾸면 안 된다. 바꿔야 한다고 판단되면 구현하지 말고 보고한다.

## 5. 기각한 대안

| 대안 | 기각 이유 |
|---|---|
| 이 명세에서 0024를 적용하고 백필해 제작진 밀림을 없앤다 | 운영 DB 변경·함수 배포·백필 실행이 필요하다. 사람이 결정할 일이다([가이드](00_work_chapters.md) 6장). 적용해도 저장값이 없는 새 작품에는 자리 잡기가 필요하다 |
| 상세를 읽을 때마다 제작진을 저장한다 | manual-v1 정책과 어긋난다("이미 저장한 스냅숏을 읽을 때는 메타데이터를 다시 쓰지 않는다", `get-content-detail/index.ts:99`). 0024가 없으면 저장할 칸도 없다 |
| 보러가기 버튼 자리를 늘 비워 둔다 | 구독 제공처가 없는 작품마다 빈 칸이 생긴다. 버튼이 없을 때 자리를 치우면 반대로 밀린다 |
| 보러가기 버튼을 `에피소드 보기·핀 목록·목록으로` 줄에 넣는다 | 375에서는 둘째 줄에 들어간다. 하지만 제공처 이름이 길면(영어 이름 등) 셋째 줄이 생겨 똑같이 밀린다. 주 행동 버튼이 `목록으로` 옆으로 간다 |
| 늦게 온 버튼은 이번 방문에서 보여 주지 않는다 | 같은 작품인데 열 때마다 버튼이 있다가 없다가 한다 |
| 상한 없이 시청 정보를 기다린다 | 제공처 응답이 느리면 진행 카드와 줄거리가 계속 비어 있다 |
| 미설정 카드의 `저장`을 끈다 | 12의 "0 = 아직 안 봄" 확정 경로가 사라진다. 0을 저장하려면 다른 값을 골랐다가 되돌아와야 한다 |
| 공유 행에 링크 주소의 끝자리를 보인다 | 사람이 구별하기 어렵고, 주소 일부가 화면에 나온다 |
| 같은 공유 행을 하나로 합쳐 보인다 | 실제로는 서로 다른 링크다. 하나를 멈춰도 다른 하나는 열린다 |
| 서재 검색이 카드마다 불러온 출연진(질의 캐시)도 찾는다 | 화면에 그린 카드만 찾게 되어, 스크롤 위치에 따라 결과가 달라진다 |
| 출연진을 서재 목록에 저장한다 | 새 칸과 백필이 필요한 새 DB 작업이다(가이드 6장 멈춤 조건) |

## 6. 계약 (타입·판정 순서)

```ts
// src/utils/contentDetailView.ts — 161 계약을 바꾼다(isExternal 입력 삭제)
/** Hero lines keep their place until the provider detail settles on both routes, so the status buttons below never move (docs/161 D-2, docs/162 D-2). */
export function contentDetailHeroLines(input: {
  hasDetailTarget: boolean;
  detail: { hasData: boolean; isError: boolean; isPaused: boolean };
  genresCount: number;
  crewText: string;
}): { genres: ContentDetailHeroLine; crew: ContentDetailHeroLine };
```
1. `waiting = hasDetailTarget && !detail.hasData && !detail.isError && !detail.isPaused`
2. `genres = genresCount > 0 ? "show" : waiting ? "reserve" : "none"`
3. `crew = crewText.trim() ? "show" : waiting ? "reserve" : "none"`

```ts
export const CONTENT_DETAIL_WATCH_HOLD_MS = 1500;
/** A subscribed watch button may still appear, so the sections below keep waiting (docs/162 D-3). */
export function contentDetailWatchActionPending(input: {
  offline: boolean;              // networkState.isConnected === false || networkState.isInternetReachable === false
  subscriptionsLoading: boolean; // useSubscribedOtts().isLoading
  subscribedCount: number;       // useSubscribedOtts().groups.length
  providersLoading: boolean;     // useWatchProviders().isLoading
}): boolean;
```
1. `offline`이면 `false`
2. `subscriptionsLoading`이면 `true`
3. `subscribedCount > 0 && providersLoading`

```ts
/** While the library read or a possible watch button is pending, the sections below wait as one skeleton; once shown they stay (docs/161 D-4, docs/162 D-3). */
export function contentDetailSectionsHeld(input: {
  slot: ContentDetailStatusSlot;
  libraryPaused: boolean;
  watchActionPending?: boolean; // 기본 false
  watchHoldExpired?: boolean;   // 기본 false
  released?: boolean;           // 기본 false
}): boolean;
```
1. `released`이면 `false`
2. `slot.kind === "loading" && !libraryPaused`이면 `true`
3. `watchActionPending && !watchHoldExpired`

새 칸을 넣지 않고 부르면 161과 같은 결과다. 161 T-2는 그대로 통과해야 한다.

```ts
// src/hooks/useHoldDeadline.ts (새 파일)
/** True once `active` has stayed true for `ms` under the same `resetKey`; stays true until the key changes (docs/162 D-3). */
export function useHoldDeadline(active: boolean, ms: number, resetKey: string): boolean;
```
- `active`가 참이 되면 타이머를 건다. 끝나기 전에 거짓이 되면 타이머를 지운다.
- 타이머가 끝나면 그 키에서는 계속 참을 돌려준다. 키가 바뀌면 다시 거짓부터 시작한다.
- 언마운트할 때 타이머를 지운다.

화면 연결(`app/content/[id].tsx`). 훅은 `statusSlot`(`:304-309`) 바로 아래, 이른 반환(`:440`)보다 위에 둔다.
```ts
const holdKey = `${userId ?? ""}|${params.id}|${params.libraryItemId ?? ""}`;
const libraryHeld = contentDetailSectionsHeld({ slot: statusSlot, libraryPaused: library.isPaused });
const watchActionPending = contentDetailWatchActionPending({
  offline: networkState.isConnected === false || networkState.isInternetReachable === false,
  subscriptionsLoading: subscribedOtts.isLoading,
  subscribedCount: subscribedOtts.groups.length,
  providersLoading: watchProviders.isLoading
});
const watchHoldExpired = useHoldDeadline(!libraryHeld && watchActionPending, CONTENT_DETAIL_WATCH_HOLD_MS, holdKey);
const [releasedKey, setReleasedKey] = useState<string | null>(null);
const sectionsHeld = contentDetailSectionsHeld({ slot: statusSlot, libraryPaused: library.isPaused,
  watchActionPending, watchHoldExpired, released: releasedKey === holdKey });
useEffect(() => { if (!sectionsHeld && releasedKey !== holdKey) setReleasedKey(holdKey); }, [sectionsHeld, holdKey, releasedKey]);
```
- 히어로 줄(`:459-469`): `contentDetailHeroLines({ hasDetailTarget, detail, genresCount, crewText })`. `isExternal`을 넘기지 않는다.
- `watchAction`(`:542`): `watchProviders.isLoading ? null : pickSubscribedWatchAction(…)`. `isRefreshing`을 보지 않는다.
- `작품 정보 다시 불러오기`(`:599`): `(params.source || dbDetailSource) && !sectionsHeld`일 때만 그린다.
- 섹션(`:601`): `sectionsHeld ? <LoadingSkeleton …/>(지금 그대로) : <View …>(지금 그대로)`.

```ts
// src/utils/contentDetailView.ts
export interface EpisodeProgressSaveState { statusLabel: string | null; saveDisabled: boolean }
/** The progress card compares the draft with its starting value; an untouched card claims no unsaved change (docs/162 D-5). */
export function episodeProgressSaveState(input: {
  progressSource: EpisodeProgressSource; // item.progress_source
  hasManualValue: boolean; // item.manual_watched_episode_number !== null
  completedMode: boolean;
  initialDraft: { seasonNumber: number | null; episodeNumber: number };
  draft: { seasonNumber: number | null; episodeNumber: number };
  rawEmpty: boolean;  // rawEpisodeNumber === ""
  blocked: boolean;   // isSaving || isUnavailable || isOffline
}): EpisodeProgressSaveState;
```
1. `same = draft.seasonNumber === initialDraft.seasonNumber && draft.episodeNumber === initialDraft.episodeNumber`
2. `statusLabel = completedMode ? EPISODE_PROGRESS_COMPLETED_COPY.modeLabel : !same ? "저장 전" : progressSource === "manual" ? "직접 설정함" : progressSource === "episode_progress" ? "에피소드 체크 기준" : null`
3. `saveDisabled = blocked || rawEmpty || (same && (hasManualValue || progressSource === "episode_progress"))`

카드 연결(`EpisodeProgressCard.tsx:137-150`):
- `unchanged`·`saveDisabled`·`statusLabel` 세 계산을 지운다. 그 자리에서 `episodeProgressSaveState({ progressSource: item.progress_source, hasManualValue: item.manual_watched_episode_number !== null, completedMode, initialDraft, draft: { seasonNumber: selectedSeasonNumber, episodeNumber: draftEpisodeNumber }, rawEmpty: rawEpisodeNumber === "", blocked: disabled || isOffline })`의 결과를 쓴다.
- `disabled`(빠른 버튼에 씀)는 그대로 둔다. `unchanged`를 다른 곳에서도 쓰고 있으면 바꾸지 말고 보고한다.

```ts
// src/utils/libraryShareManagement.ts
export function formatLibraryShareCreatedAt(iso: string): string;   // 그대로 "YYYY.MM.DD"
export function formatLibraryShareCreatedTime(iso: string): string; // 새로: 한국 시간 "HH:mm", 읽지 못하면 ""
export function libraryShareRowMeta(share: Pick<MyLibraryShare, "itemCount" | "createdAt">): string;
// 날짜·시각을 읽으면 `작품 N개 · YYYY.MM.DD HH:mm 만듦`, 아니면 `작품 N개`
export function libraryShareActionLabel(action: string, share: Pick<MyLibraryShare, "title" | "itemCount" | "createdAt">): string;
// `${action}, ${share.title}, ${libraryShareRowMeta(share)}`
export function libraryShareStopConfirm(title: string, createdAt?: string): { title: string; message: string; confirmLabel: string };
// createdAt을 읽으면 message가 `「${title}」(${날짜} ${시각} 만듦) 링크를 받은 사람은 더 이상 이 목록을 볼 수 없어요. 되돌릴 수 없어요.`
```
화면(`library-shares.tsx`):
- `:146`의 이름을 `libraryShareActionLabel(copy.resend, share)`로, `:157`의 이름을 `libraryShareActionLabel(copy.stop, share)`로 바꾼다.
- `stop`(`:83-85`)은 `({ id, title, createdAt })`를 받아 `libraryShareStopConfirm(title, createdAt)`를 쓴다.
- `styles.details`(`:193`)에 `flexGrow: 1`을 더한다.

```ts
// src/utils/libraryFilters.ts
export function librarySearchPlaceholder(items: readonly Pick<LibraryListItem, "crew">[] | undefined): string;
```
1. `items`에 `(item.crew?.length ?? 0) > 0`인 항목이 있으면 `"작품명, 감독·작가 검색"`
2. 아니면 `"작품명 검색"`

`app/(tabs)/library.tsx:535` → `placeholder={librarySearchPlaceholder(library.data)}`

```ts
// src/utils/episodeListView.ts
export function episodeScreenHeading(input: { title: string | null | undefined; seasonNumber: number | null }): string;
```
1. `base = input.title?.trim() || "에피소드"`
2. `seasonNumber === null ? base : \`${base} · 시즌 ${seasonNumber}\``

`app/content/[id]/episodes.tsx:128`의 머리 글자는 `episodeScreenHeading({ title: libraryItem?.title_primary, seasonNumber })`이다. `seasonNumber`는 `:69`에 이미 있다.

## 7. 데이터 모델 / SQL

없다.

## 8. 화면 명세

UI 규칙(UI-1~UI-13)을 따른다. 화면마다 다른 값만 적는다.

| 화면 | 위치 | 지금 | 바뀐 뒤 |
|---|---|---|---|
| 작품 상세(서재 경로) | 제작진 줄 | 상세가 오면 생겨서 상태·버튼 줄이 22px 내려감(1440) | 처음부터 막대 자리가 있고, 상세가 오면 같은 자리에 글자 |
| 작품 상세(구독 OTT 있음) | 히어로 아래 | 섹션이 나오고 0.5~0.9초 뒤 버튼이 끼어듦 | 버튼이 정해질 때까지(최대 1.5초) 스켈레톤. 그 뒤 버튼·`작품 정보 다시 불러오기`·섹션이 한 번에 나옴 |
| 작품 상세 | `시청 진행` 머리 | 손대지 않은 미설정·체크 기준 카드에 `저장 전` | 미설정은 글자 없음(테두리 강조는 그대로), 체크 기준은 `에피소드 체크 기준`. 값을 바꾸면 `저장 전` |
| 작품 상세 | `저장` | 체크 기준 카드도 늘 켜짐 | 체크 기준 카드는 바꿨을 때만 켜짐. 미설정은 지금처럼 켜짐 |
| 공유 링크 | 행 설명 | `작품 511개 · 2026.10.02 만듦` | `작품 511개 · 2026.10.02 21:14 만듦`(예) |
| 공유 링크 | 넓은 행의 버튼 | 제목 바로 옆 | 행 오른쪽 끝 |
| 라이브러리 | 검색 안내 | `작품명, 감독·작가, 출연자 검색` | 지금 운영에서는 `작품명 검색`. 제작진 저장값이 생기면 `작품명, 감독·작가 검색` |
| 회차 목록 | 머리 | `제목 · 시즌 선택` → `제목 · 시즌 1` | `제목` → `제목 · 시즌 1` |

## 9. 엣지 케이스

| # | 상황 | 기대 동작 | 확인 |
|---|---|---|---|
| E-1 | 서재 경로, 상세가 제작진을 줌(1440) | 자리를 먼저 잡고, 같은 자리에 글자가 들어옴. 내 상태 y 차이 ≤ 1px | T-1, T-9 ①, M-1 |
| E-2 | 서재 경로, 상세에 제작진 없음 | 자리를 치움(한 줄 올라감, 받아들임) | T-1, T-9 ② |
| E-3 | 서재 경로, 상세 실패 / 오프라인 멈춤 | 실패면 자리를 치우고 지금 경고 줄을 보임. 멈춤이면 처음부터 자리 없음 | T-1, T-9 ③ |
| E-4 | 좁은 폭, 제작진이 두 줄, 글 묶음이 포스터보다 김 | 한 줄만큼 밀림(받아들임) | M-1 |
| E-5 | 서재 경로, 저장된 제작진 있음(0024 적용 뒤) | 처음부터 글자, 자리 없음 | T-1 |
| E-6 | 직접 등록 작품(상세 요청 대상 없음) | 자리 없음 | T-1 |
| E-7 | 구독 OTT 있음, 시청 정보가 1.5초 안에 옴 | 스켈레톤 다음에 버튼·`작품 정보 다시 불러오기`·섹션이 함께 나옴. 이미 보이던 요소의 이동 0 | T-2, T-3, T-10 ①, M-2 |
| E-8 | 구독 OTT 있음, 받은 시청 정보에 구독 제공처 없음 | 스켈레톤 다음에 버튼 없이 섹션 | T-2, T-10 ② |
| E-9 | 구독 OTT 있음, 시청 정보가 1.5초 넘게 안 옴 | 1.5초에 섹션을 그림. 버튼이 나중에 오면 끼어듦(받아들임) | T-3, T-10 ③ |
| E-10 | 구독 OTT 없음(조회 끝) / 기능 꺼짐 | 기다리지 않음(지금과 같음) | T-2, 161 여정 |
| E-11 | 구독 OTT 첫 조회 중 / 조회 오류 | 첫 조회 중이면 기다림(상한 적용). 오류면 기다리지 않음 | T-2 |
| E-12 | 오프라인 | 시청 정보 때문에 기다리지 않음 | T-2 |
| E-13 | 섹션을 그린 뒤 시청 정보 조회 키가 바뀜 / 다시 불러옴 | 스켈레톤으로 돌아가지 않음. 다시 불러오는 동안 버튼 유지 | T-3, T-8, T-10 ④ |
| E-14 | 같은 화면에서 다른 작품으로 이동(화면 키 바뀜) | 대기·상한·"한 번 그림"을 새로 시작 | T-3, 기존 여정 |
| E-15 | 섹션 대기 중의 `작품 정보 다시 불러오기` | 보이지 않다가 섹션과 함께 나옴 | T-8, T-10 ① |
| E-16 | 진행 미설정, 손대지 않음 | 글자 없음, 테두리 강조, `저장` 켜짐 | T-4, M-5 |
| E-17 | 미설정에서 `아직 안 봄`(이미 0) | 글자 없음, `저장` 켜짐. 누르면 0 저장 | T-4 |
| E-18 | 미설정에서 3화로 바꿈 | `저장 전`, `저장` 켜짐 | T-4 |
| E-19 | 체크 기준, 손대지 않음 / 바꿈 | `에피소드 체크 기준`과 `저장` 꺼짐 / `저장 전`과 켜짐 | T-4 |
| E-20 | 수동값 있음 | 지금과 같음(같으면 `직접 설정함`·꺼짐, 다르면 `저장 전`·켜짐) | T-4 |
| E-21 | 완료 모드(수동값 있음 / 없음) | 지금 글자. `저장`은 처음 값과 같을 때 꺼짐 / 켜짐(둘 다 지금과 같음) | T-4 |
| E-22 | 저장 중·사용 불가·오프라인·빈 입력 | `저장` 꺼짐 | T-4 |
| E-23 | 공유 행 시각(자정 넘김 포함) / 읽지 못하는 값 | `2026-11-19T15:30:00Z` → `2026.11.20 00:30` / `작품 N개` | T-5 |
| E-24 | 분까지 같은 두 행 | 행 글자와 버튼 이름이 같게 남음(받아들임) | 12장 |
| E-25 | 넓은 행 / 좁은 행 | 넓으면 버튼이 오른쪽 끝, 좁으면 지금처럼 아래 줄 | M-3 |
| E-26 | 중지 확인 | 시각을 읽으면 문구에 시각, 읽지 못하면 지금 문구 | T-5 |
| E-27 | 서재 검색 안내 | 제작진 저장값 0개 → `작품명 검색`, 1개 이상 → `작품명, 감독·작가 검색`, 목록 없음(불러오는 중) → `작품명 검색` | T-6, M-4 |
| E-28 | 회차 머리 | 시즌 있음 → `제목 · 시즌 N`, 없음 → `제목`, 제목 없음 → `에피소드` | T-7, M-7 |
| E-29 | 라프텔 구독, 애니 상세 | 시청 정보 첫 조회가 끝날 때까지 기다린 뒤 `라프텔에서 찾기`가 섹션과 함께 나옴(제공처 응답과 무관한 버튼, `pickSubscribedWatchAction`) | T-2 |

## 10. 테스트 표

모든 행을 테스트로 옮긴다. 줄이지 않는다.

| ID | 파일 | 입력 | 기대 |
|---|---|---|---|
| T-1 | `src/utils/contentDetailView.test.ts` "162 T-1" | `contentDetailHeroLines` 기준 입력 ①: 대상 있음, 데이터·오류·멈춤 없음, 장르 0, 제작진 `""`. 나머지는 ①에서 하나씩 바꾼다: ② 장르 2·제작진 `감독 A` ③ 데이터 있음 ④ 오류 ⑤ 멈춤 ⑥ 대상 없음 ⑦ 제작진 `"  "` ⑧ 장르 1 ⑨ 제작진 `감독 A`(서재 저장값이 있을 때와 같은 입력) | ① `reserve/reserve` ② `show/show` ③~⑥ `none/none` ⑦ `reserve/reserve` ⑧ `show/reserve` ⑨ `reserve/show` |
| T-2 | 같은 파일 "162 T-2" | `contentDetailWatchActionPending`: 오프라인 × 구독 첫 조회 × 구독 수(0·2) × 시청 정보 첫 조회의 16조합 | 결과가 `!offline && (subscriptionsLoading \|\| (subscribedCount > 0 && providersLoading))`와 같다. `CONTENT_DETAIL_WATCH_HOLD_MS === 1500` |
| T-3 | 같은 파일 "162 T-3" | `contentDetailSectionsHeld`: 상태 자리 4종(`loading`·`control`·`error`·`none`) × 멈춤 × 버튼 대기 × 상한 지남 × 한 번 그림의 64조합. 새 칸을 넣지 않은 8조합 | 64조합 모두 `!released && ((slot loading && !paused) \|\| (pending && !expired))`와 같다. 새 칸을 넣지 않은 8조합은 161 T-2와 같다 |
| T-4 | 같은 파일 "162 T-4" | `episodeProgressSaveState`. 처음 값은 시즌 1·0화(미설정), 1·5화(체크 기준·수동) 같은 식으로 둔다: ① none·수동값 없음, 그대로 ② none, 3화 ③ none, 그대로·빈 입력 ④ episode_progress·수동값 없음, 5화 그대로 ⑤ episode_progress, 6화 ⑥ manual·수동값 있음, 그대로 ⑦ manual, 회차 다름 ⑧ manual, 시즌만 다름(1→2) ⑨ 완료 모드·completed·수동값 있음, 그대로 ⑩ 완료 모드·completed·수동값 없음, 그대로 ⑪ none, 3화·blocked | ① `null`·켜짐 ② `저장 전`·켜짐 ③ `null`·꺼짐 ④ `에피소드 체크 기준`·꺼짐 ⑤ `저장 전`·켜짐 ⑥ `직접 설정함`·꺼짐 ⑦ `저장 전`·켜짐 ⑧ `저장 전`·켜짐 ⑨ 완료 글자(`EPISODE_PROGRESS_COMPLETED_COPY.modeLabel`)·꺼짐 ⑩ 완료 글자·켜짐 ⑪ `저장 전`·꺼짐. 지금 카드와 결과가 다른 행은 ①의 글자와 ④뿐이다 |
| T-5 | `src/utils/libraryShareManagement.test.ts` "162 T-5" | `formatLibraryShareCreatedTime`: `2026-11-19T15:30:00.000Z`, `2026-11-19T14:59:00.000Z`, `bad`. `libraryShareRowMeta`: 12개·`2026-11-19T15:30:00.000Z`. `libraryShareActionLabel("공유 중지", { title: "완료 · 전체 작품 공유", itemCount: 511, createdAt: "2026-10-02T12:14:00.000Z" })`. `libraryShareStopConfirm("완료한 한국 드라마", "2026-11-19T15:30:00.000Z")`와 `(…, "bad")` | `00:30`, `23:59`, `""`. `작품 12개 · 2026.11.20 00:30 만듦`. `공유 중지, 완료 · 전체 작품 공유, 작품 511개 · 2026.10.02 21:14 만듦`. 메시지 `「완료한 한국 드라마」(2026.11.20 00:30 만듦) 링크를 받은 사람은 더 이상 이 목록을 볼 수 없어요. 되돌릴 수 없어요.` / `bad`는 지금 메시지 `「완료한 한국 드라마」 링크를 받은 사람은 더 이상 이 목록을 볼 수 없어요. 되돌릴 수 없어요.`(88 T-4와 같음). 제목 `공유를 멈출까요?`·확인 버튼 `공유 중지`는 둘 다 그대로 |
| T-6 | `src/utils/libraryFilters.test.ts` "162 T-6" | `librarySearchPlaceholder`: `undefined`, `[]`, `[{ crew: [] }, {}]`, `[{ crew: [] }, { crew: [감독 한 명] }]` | 앞의 셋은 `작품명 검색`, 마지막은 `작품명, 감독·작가 검색` |
| T-7 | `src/utils/episodeListView.test.ts` "162 T-7" | `episodeScreenHeading`: (`나인 투 식스`, 1), (`나인 투 식스`, null), (`undefined`, null), (`"  "`, 2) | `나인 투 식스 · 시즌 1`, `나인 투 식스`, `에피소드`, `에피소드 · 시즌 2` |
| T-8 | `scripts/convergenceGuard.test.ts` "162 T-8" | `app/content/[id].tsx`, `src/hooks/useHoldDeadline.ts`, `EpisodeProgressCard.tsx`, `app/settings/library-shares.tsx`, `app/(tabs)/library.tsx`, `app/content/[id]/episodes.tsx` | `[id].tsx`: `contentDetailWatchActionPending(`·`useHoldDeadline(`·`CONTENT_DETAIL_WATCH_HOLD_MS`·`released:`가 있다. `contentDetailHeroLines({`부터 첫 `});`까지의 호출 묶음에 `isExternal`이 없다. `const watchAction` 줄에 `isRefreshing`이 없다. `subject="작품 정보"`가 있는 줄에 `sectionsHeld`가 있다. 훅 파일: `setTimeout(`·`clearTimeout(`이 있다. 카드: `episodeProgressSaveState(`가 있고 `const unchanged`가 없다. 공유 화면: `libraryShareActionLabel(copy.resend`·`libraryShareActionLabel(copy.stop`이 있고, `libraryShareStopConfirm(`에 인자가 둘이다. `${copy.stop}, ${share.title}`가 없다. `details` 스타일에 `flexGrow: 1`이 있다. 서재: `librarySearchPlaceholder(`가 있고 `출연자 검색`이 없다. 회차: `episodeScreenHeading(`이 있고 `"시즌 선택"`이 없다 |
| T-9 | `scripts/qa/contentLibraryAddJourney.cjs` "162 db-crew-reserve"(390·1440) | 서재 경로 주소(`/content/<series>?libraryItemId=…&season=1`)로 바로 연다. 행은 161 `db-cold-sections`처럼 `libraryRow(series, "completed", uid, 1)`로 만들고, `row.contents.crew = []`, `storedDetail: { crew: [] }`로 저장 제작진을 비운다(운영 0024 미적용과 같은 결과). 서재 조회는 보류하지 않는다. 상세 응답을 보류한다. ① 응답 `crew`가 161 제작진 픽스처 ② `crew: []` ③ 503. 161처럼 `observeHero: true`와 `observeAfter161`로 이동을 기록한다 | 보류 중: `detail-crew-placeholder`가 있고 `aria-hidden="true"`(2.5초 안). 풀어 준 뒤 ① `감독 합성 감독`, 자리 0, `완료` 버튼 y 차이 ≤ 1px, 출처에 상태 묶음·히어로가 든 이동 0 ② 자리 0, `감독 합성 감독` 0 ③ 자리 0, `작품 정보를 새로 불러오지 못해 저장된 정보로 표시하고 있어요.`. 셋 다 페이지 오류 0 |
| T-10 | 같은 파일 "162 watch-hold"(390·1440) | T-9와 같은 서재 경로. 픽스처 프로필 `subscribed_otts: ["netflix"]`. 시청 정보 응답을 보류한다. 응답에 `provider_scope: "season"`(요청 시즌이 있을 때)과 아래 "넷플릭스 픽스처"를 넣는다. ① 보류 → 풀기 ② 구독 제공처 없는 응답(`providers` 전부 빈 배열)으로 보류 → 풀기 ③ 보류한 채로 기다린 뒤 풀기 ④ ① 뒤에 `시청 정보 다시 불러오기`를 누르고, 다시 부른 응답을 보류 → 풀기 | ① 보류 중: 스켈레톤(`작품 상세를 불러오는 중이에요.`)이 있고 `시청 진행`·`보러가기` 제목 0, `작품 정보 다시 불러오기` 0, `넷플릭스에서 보기` 0. 풀기 전에 페이지 안에서 매 프레임(`requestAnimationFrame`) `시청 진행` 제목의 유무·y와 링크 유무를 기록한다. 풀어 준 뒤: `시청 진행`이 처음 보인 프레임에 링크 `넷플릭스에서 보기`가 이미 있다. 그 뒤 `시청 진행` y 변화 ≤ 1px. 스켈레톤 0, 섹션이 최종 순서, `작품 정보 다시 불러오기` 1 ② 풀어 준 뒤 스켈레톤 0, 섹션 있음, 링크 0 ③ 보류가 시작되고 1.0~3.0초 안에 스켈레톤이 사라지고 섹션이 나온다(걸린 시간을 보고서에 적는다). 그때 링크 0. 풀어 준 뒤 링크 1, 페이지 오류 0 ④ 다시 부르는 응답이 보류된 동안 링크 1, 풀어 준 뒤에도 1 |
| T-11 | 11장 "영향 여정" 전부 | 수정 후 전체 실행 | 모두 통과. `libraryShareSettingsJourney`는 아래 "바꾸는 기존 assertion"의 이름 규칙으로 통과 |

**넷플릭스 픽스처**(T-10): `{ provider_id: 8, provider_name: "넷플릭스", logo_url: null, service_type: "flatrate", service_type_label: "정액제", display_priority: 1, link: "https://www.netflix.com/search?q=synthetic" }`를 `flatrate`에 둔다.
- id 8은 `KR_OTT_PROVIDERS`의 `netflix` 묶음이다(`supabase/functions/_shared/watchProviders.ts:23`).
- 버튼 글자는 `넷플릭스에서 보기`다(`pickSubscribedWatchAction`).
- 시즌이 있는 서재 작품은 응답이 `lookup_version: 2`, `requested_season_number`가 요청과 같고 `provider_scope: "season"`이어야 보인다(`canDisplayWatchProviderAvailability`, `src/utils/watchProviderLookup.ts:51-59`). 기본 응답(`:64`)은 `provider_scope: null`이라 그대로는 버튼이 생기지 않는다.
- 픽스처의 기본 응답과 프로필(`subscribed_otts: []`)은 다른 사례를 위해 바꾸지 않는다. `subscribedOtts162`·`providers162` 같은 사례별 선택 값으로만 넣는다.

**픽스처 보류**
- 기존 `hold` 도우미는 15초가 지나면 픽스처 오류를 남긴다. ③은 15초 전에 풀어 준다.
- ④의 다시 부르기는 요청 본문의 `force_refresh: true`로 구별해 보류한다(`src/services/watchProviders.ts:39`).
- TMDB 시리즈의 서재 경로는 서재 조회가 끝난 뒤 시청 정보를 요청한다(`seasonSelectionLoading`). 그래서 T-10은 서재 조회를 보류하지 않는다. 대기 상한도 그때부터 잰다.
- 상세 응답의 제목·원제·방영일은 서재 행과 같게 둔다. 다르면 시청 정보 조회 키가 바뀌어 요청이 한 번 더 온다(12장). 사례마다 시청 정보 요청 수를 보고서에 적는다.

**바꾸는 기존 assertion** (이 줄들만)

| 위치 | 지금 | 바뀐 뒤 | 이유 |
|---|---|---|---|
| `src/utils/contentDetailView.test.ts` "161 T-1"의 `waiting`과 ⑥ 행 | `isExternal: true`, `[{ isExternal: false }, "none", "none"]` | `isExternal`을 지우고 ⑥ 행도 지운다. 같은 입력의 서재 경로 기대(`reserve`)는 162 T-1 ①이 확인한다 | D-2(경로 구분 삭제) |
| `src/utils/libraryShareManagement.test.ts` "88 T-2" 첫 줄 | `작품 12개 · 2026.11.20 만듦` | `작품 12개 · 2026.11.20 00:30 만듦` | D-6 |
| `scripts/qa/libraryShareSettingsJourney.cjs:133` `stopButton` | 이름 `공유 중지, <제목>`(정확히 일치) | D-6 이름 `공유 중지, <제목>, 작품 N개 · <날짜> <시각> 만듦`. 픽스처 행의 제목·작품 수·`created_at`(한국 시간)으로 만들어 정확히 일치시킨다 | D-6 |

**섹션 대기와 기존 여정**
- 서재 캐시 없이 상세를 바로 여는 기존 여정은 섹션과 `작품 정보 다시 불러오기`가 대기 뒤에 나온다.
- 그것을 바로 **읽기만** 하는 줄이 깨지면, 읽기 전에 스켈레톤이 사라지기를 기다리는 한 줄만 더한다. 확인하는 값은 바꾸지 않는다.
- 바꾼 위치를 모두 보고한다. 구독 OTT가 빈 배열인 픽스처에서는 시청 정보 대기가 생기지 않는다.

**수동 확인**
- 실제 계정은 읽기만 한다.
- 누르지 않는 것: 저장·상태 변경·진행 `저장`·빠른 버튼, "다시 불러오기"(작품·시청·인물 정보), 공유 만들기·중지·다시 보내기, 포스터 다운로드·공유, 구독 OTT 체크, 출연진 카드.
- 열지 않는 것: 검색 탭·인물 탭·인물 상세.

| ID | 환경 | 확인 |
|---|---|---|
| M-1 | 웹 375·1440, 실제 계정 | 서재 카드로 상세를 열고 새로고침을 3번 한다(`나인 투 식스`, `빌려준 마력은 …`). 30ms 위치 기록에서 내 상태·`에피소드 보기` y 변화 0(E-4는 예외로 적는다). 제작진 자리가 보인 시간을 적는다 |
| M-2 | 웹 375·1440, 실제 계정 | 같은 새로고침에서 `시청 진행` y가 처음 나타난 값에서 바뀌지 않는다. `넷플릭스에서 보기`가 섹션과 같은 때 나온다. 연 뒤 섹션이 나온 시각과 상한에 걸린 횟수를 적는다. 서재 탭에서 카드를 눌러 앱 안으로 연 상세도 3번 열어, 섹션이 나오기까지 걸린 시간을 적는다(D-3 비용) |
| M-3 | 웹 1024·1440·375, 실제 계정 | 공유 링크 행에 시각이 있다. 넓은 폭에서는 버튼이 오른쪽 끝, 375에서는 아래 줄이다. 같은 행 3쌍이 시각으로 구별되는지 적는다. 버튼은 누르지 않는다 |
| M-4 | 웹, 실제 계정 | 라이브러리 검색 안내가 `작품명 검색`이다. 검색어는 넣지 않아도 된다 |
| M-5 | 웹 375, 실제 계정 | 진행 미설정 작품(`나인 투 식스`)의 진행 카드에 `저장 전`이 없다. 테두리 강조가 있고 `저장`이 켜져 있다(누르지 않는다) |
| M-6 | iOS 세로·글자 확대 | 서재·검색에서 연 상세의 첫 화면, 진행 카드, 공유 링크 행. 못 하면 이유를 적는다 |
| M-7 | 웹, 실제 계정 | 회차 목록을 새로고침하면 머리가 `제목`에서 `제목 · 시즌 N`으로 바뀐다. `시즌 선택`이 보이지 않는다 |

## 11. 변경 파일 목록

| 파일 | 변경 |
|---|---|
| `src/utils/contentDetailView.ts` | `contentDetailHeroLines`(경로 구분 삭제), `contentDetailWatchActionPending`, `CONTENT_DETAIL_WATCH_HOLD_MS`, `contentDetailSectionsHeld`(새 칸), `episodeProgressSaveState` |
| `src/utils/contentDetailView.test.ts` | T-1~T-4, 161 T-1 정정 |
| `src/hooks/useHoldDeadline.ts` | 새 파일 |
| `app/content/[id].tsx` | 히어로 줄 호출, 버튼 대기·상한·한 번 그림, 다시 불러오기 버튼 대기, 다시 불러오는 동안 버튼 유지 |
| `src/components/content/EpisodeProgressCard.tsx` | `episodeProgressSaveState` 사용 |
| `src/utils/libraryShareManagement.ts`·`.test.ts` | 시각·버튼 이름·중지 확인, T-5, 88 T-2 정정 |
| `app/settings/library-shares.tsx` | 버튼 이름, 중지 확인 인자, `details` 폭 |
| `src/utils/libraryFilters.ts`·`.test.ts` | `librarySearchPlaceholder`, T-6 |
| `app/(tabs)/library.tsx` | 검색 안내 |
| `src/utils/episodeListView.ts`·`.test.ts` | `episodeScreenHeading`, T-7 |
| `app/content/[id]/episodes.tsx` | 머리 글자 |
| `scripts/convergenceGuard.test.ts` | T-8 |
| `scripts/qa/contentLibraryAddJourney.cjs` | T-9, T-10, 사례별 픽스처 선택 값 |
| `scripts/qa/libraryShareSettingsJourney.cjs` | `stopButton` 이름 규칙 |
| 문서 5개 | 14장 STEP 8 |

**영향 여정**(T-11): `contentLibraryAddJourney`(전체), `libraryStatusReturnJourney`, `personLibraryReturnJourney`, `homeContinueWatchingJourney`, `seasonProgressJourney`, `libraryNavigationJourney`, `libraryShareSettingsJourney`, `episodeScreenJourney`, `libraryLastWatched`, `savedPinReturnJourney`, `pinDraftRecoveryJourney`, `providerSeasonDetailJourney`, `earlyAiringProgressJourney`, `watchStatusCountJourney`, `mobileIntegratedJourney`, `subscribedOttSettingsJourney`, `searchProgressJourney`, `libraryRecentWatched`, `seasonReadTransitionJourney`, `pinListReturnJourney`, `pinReadRecoveryJourney`.
- 지금 픽스처에서 구독 OTT가 비어 있지 않은 여정은 `subscribedOttSettingsJourney`·`profileNameJourney`뿐이고, 둘 다 작품 상세를 열지 않는다. 그래서 보러가기 대기(D-3)는 T-10만 확인한다.
- `searchProgressJourney`는 바꾼 진행 카드에서 `저장 전`을 기다린다(바꾼 값이라 D-5 뒤에도 그대로다).

## 12. 범위 밖

- **0024 적용·함수 배포·백필**(50의 남은 사람 할 일): 0024 적용, `get-content-detail`·`add-to-library` 배포, `backfill-content-crew` 실행.
  - 하면 서재 카드의 제작진 줄, 감독·작가 검색이 살아난다. 작품 상세도 첫 화면부터 제작진을 그린다.
  - 운영 DB 변경이라 사람이 정한다. 이 명세의 판정은 적용 전후 모두 맞다.
- **출연진 검색**: 서재 목록에 출연진을 저장해야 한다. 새 칸과 백필이 필요한 멈춤 조건이다.
- **중복 공유 링크 정리**: 이미 생긴 중복 링크를 멈출지는 사람이 판단한다. 화면은 구별만 돕고, 자동으로 합치거나 지우지 않는다(E-24).
- **줄거리 문장 붙음**: 이번 표본(상세 8개)에서 재현되지 않아 넣지 않았다.
- **조회 키가 바뀌어 다시 조회하는 경우**: 상세 응답 뒤 제목·날짜가 달라지면 시청 정보를 한 번 더 조회한다. 그러면 버튼이 잠깐 사라졌다 다시 생길 수 있다. 이번에 `나인 투 식스`를 3번 새로 열었을 때는 매번 한 번이었다(13장).
- **160·161의 남은 사람 할 일**: `resolve-person-names` 재배포, 160 M-3·M-4·M-5·M-7, 161 M-4·M-5는 각 행에 그대로 둔다.

## 13. 확실하지 않음

- 운영 DB의 0024 미적용은 `select("*")` 응답의 칸과 문서 기록으로 판단했다. 카탈로그를 직접 조회하지는 않았다. 구현은 저장값이 있든 없든 맞게 동작한다.
- 시청 정보 응답 시간은 실제 계정의 TMDB 작품 한 개(`나인 투 식스`)에서만 쟀다. 섹션 뒤 버튼까지 0.5~0.9초, 새로 연 3번의 응답은 1.45·0.49·0.78초였다. 첫 응답이 1.45초로 상한에 가까웠다. AniList·Kitsu·TVmaze는 재지 않았다. 상한 1.5초를 넘는 비율은 M-2에서 센다.
- 조회 키가 바뀌는 재조회가 얼마나 자주 생기는지(12장 다섯째 줄). 이번 3번은 매번 한 번이었다.
- iOS에서 대기 화면과 자리 모양이 어떻게 보이는지(M-6).
- 진행 출처가 `episode_progress`인 작품은 실제 계정에 없다. T-4와 합성 데이터로만 확인한다.

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote(Expo·React Native Web·Supabase) 저장소에서 161 검증 뒤 남은 것을 고친다. 정정 작업이다.
- A. 작품 상세 첫 화면: 서재 경로 제작진 자리, 보러가기 버튼 대기(상한 1.5초), 다시 불러오는 동안 버튼 유지
- B. 진행 카드의 `저장 전`·`저장` 판정
- C. 공유 링크 행의 만든 시각·버튼 이름·넓은 행 정렬
- D. 서재 검색 안내, 회차 목록 머리

1장 F-1~F-6 표가 고칠 증상이다.

# READ FIRST
1. `docs/00_ui_style_rules.md`: 웹·앱 공통 UI 규칙. 토큰·44pt·`Alert` 금지·검증 절차는 이 문서를 따른다.
2. 이 명세서 1~13장 전부.
3. `docs/161_detail_first_paint_share_copy_journey_fixes_spec.md`: D-2·D-3·D-4, 6장, 10장 T-5·T-6(여정 작성 방식).
4. `docs/12_episode_progress_spec.md`: D-2, 11장 진행 카드 상태 표와 인터랙션 규칙 4·5.
5. `app/content/[id].tsx`: `:120-129`, `:171-183`, `:304-309`, `:440`, `:457-469`, `:540-546`, `:578-610`.
6. `src/utils/contentDetailView.ts`: `:173-195`, `:238-257`. `src/components/content/EpisodeProgressCard.tsx`: `:56-60`, `:120-150`.
7. 공유 화면: `src/utils/libraryShareManagement.ts`, `app/settings/library-shares.tsx`, `scripts/qa/libraryShareSettingsJourney.cjs:127-136`.
8. 검색 안내·회차 머리: `src/utils/libraryFilters.ts:75-105`, `app/(tabs)/library.tsx:528-540`, `app/content/[id]/episodes.tsx:60-70`·`:128`.
9. 여정과 시청 정보 조건: `scripts/qa/contentLibraryAddJourney.cjs:40-90`·`:150-266`, `src/hooks/useWatchProviders.ts`, `src/hooks/useSubscribedOtts.ts:112-175`, `src/utils/subscribedOtt.ts:82-106`, `src/utils/watchProviderDisplay.ts:39-46`, `src/utils/watchProviderLookup.ts:51-81`.

# 시작 상태 (반드시 유지)
- 기준 브랜치 `ch0-154-161`(`2d74e57`). 시작할 때 HEAD와 작업트리를 기록한다.
- 시작할 때 통과 수를 기록한다(2026-12-09 기준 2,485). 린트 경고는 기존 1건(`EpisodeProgressCard.tsx:74`)이다.
- 161의 상태 자리, 검색 경로 자리 잡기, 서재 대기 스켈레톤, 제작진 대체 순서는 그대로 둔다.
- 구독 OTT가 없는 계정의 작품 상세는 섹션 순서와 섹션이 나오는 시점(서재 대기 뒤)이 지금과 같아야 한다. 예외는 서재 경로의 장르·제작진 자리(D-2)와, 서재 대기 동안 `작품 정보 다시 불러오기`를 숨기는 것(D-3)뿐이다.

# 바꾸면 안 되는 설계 결정
D-1~D-9(4장). 특히 아래를 지킨다.
- 버튼 대기의 상한은 1.5초다. 한 번 그린 섹션은 같은 화면 키에서 스켈레톤으로 돌아가지 않는다(D-3).
- 수동값이 없는 미설정·완료 카드는 처음 값 그대로여도 `저장`을 켜 둔다(D-5, 12의 "0 = 아직 안 봄").
- 서재 검색 판정은 바꾸지 않는다. 안내 글자만 바꾼다(D-7).
- DB·서버·Edge Function을 바꾸지 않는다(D-1).

# STEP 1 — 실패하는 테스트부터
1. T-1~T-8을 해당 파일에 "162 T-n …" 이름으로 더한다. 10장 "바꾸는 기존 assertion" 중 `contentDetailView.test.ts`·`libraryShareManagement.test.ts` 두 줄도 바꾼다.
2. `npm test`로 새 행이 실패하는 것을 눈으로 확인한다.
   - 새 함수가 없어서 생기는 import 실패도 실패로 기록한다.
   - T-3의 "새 칸을 넣지 않은 8조합"은 수정 전에도 통과하는 보존 행이다. 그렇게 표시한다.
   - **보존 행 말고 실패하지 않는 행이 있으면 멈추고 보고한다.**
3. T-9·T-10 사례와 사례별 픽스처 선택 값을 더한다. 161에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 한 번 돌리고 결과를 기록한다.

# STEP 2 — A. 히어로 줄 자리 (D-2)
1. `contentDetailHeroLines`에서 `isExternal` 입력과 조건을 지운다(6장). 주석은 6장 문구로 바꾼다.
2. `[id].tsx:459-469` 호출에서 `isExternal`을 뺀다.
3. T-1이 통과하는지 확인한다.

# STEP 3 — A. 보러가기 대기 (D-3·D-4)
1. `contentDetailView.ts`에 `CONTENT_DETAIL_WATCH_HOLD_MS`, `contentDetailWatchActionPending`을 둔다. `contentDetailSectionsHeld`에 새 칸 셋을 둔다(6장).
2. `src/hooks/useHoldDeadline.ts`를 만든다(6장).
3. `[id].tsx`에 6장 "화면 연결"을 그대로 넣는다.
   - 훅 위치: `statusSlot` 아래, 이른 반환 위.
   - `watchAction`에서 `isRefreshing`을 뺀다.
   - `작품 정보 다시 불러오기`와 섹션이 `sectionsHeld`를 쓰게 한다.
4. T-2·T-3·T-8(해당 부분)이 통과하는지 확인한다.

# STEP 4 — B. 진행 카드 (D-5)
1. `contentDetailView.ts`에 `episodeProgressSaveState`를 둔다(6장).
2. `EpisodeProgressCard.tsx:137-150`을 6장 "카드 연결"대로 바꾼다. 다른 줄은 건드리지 않는다. 기존 린트 경고(`:74`)도 고치지 않는다.
3. T-4·T-8(해당 부분)이 통과하는지 확인한다.

# STEP 5 — C. 공유 링크 (D-6)
1. `libraryShareManagement.ts`에 `formatLibraryShareCreatedTime`·`libraryShareActionLabel`을 더하고, `libraryShareRowMeta`·`libraryShareStopConfirm`을 6장대로 바꾼다. 시각은 UTC+9 고정 계산으로 만든다.
2. `library-shares.tsx`의 버튼 이름, `stop` 인자, `details` 스타일을 바꾼다.
3. `libraryShareSettingsJourney.cjs:133`의 `stopButton`을 10장 규칙으로 바꾼다.
4. T-5·T-8(해당 부분)이 통과하는지 확인한다.

# STEP 6 — D. 검색 안내·회차 머리 (D-7·D-8)
1. `librarySearchPlaceholder`를 `libraryFilters.ts`에, `episodeScreenHeading`을 `episodeListView.ts`에 둔다.
2. `library.tsx:535`와 `episodes.tsx:128`이 두 함수를 쓰게 한다.
3. T-6·T-7·T-8이 통과하는지 확인한다.

# STEP 7 — 전체 확인
1. 아래 검증 명령을 돌린다.
2. 웹 export로 T-9·T-10과 11장 "영향 여정"을 돈다. 깨지는 줄은 10장 "섹션 대기와 기존 여정"의 범위에서만 고친다.
3. M-1~M-7을 확인한다(UI-13.3~13.5).
   - 실제 계정은 10장 "수동 확인" 머리의 금지 목록을 지킨다.
   - 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다.

# STEP 8 — 문서
- `docs/README.md`: 162 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
- `docs/00_work_chapters.md`: 10장 표에서 CH0-32 아래에 한 행을 더한다.
  `| CH0-33 | [162 작품 상세 제작진·보러가기 대기·진행 카드·공유 구별·검색 안내](162_detail_watch_hold_progress_share_search_fixes_spec.md) | 사람 요청(2026-12-09 161 검증 후속) | <결과>. CH0 종료 조건 2/4 유지 |`
- `docs/00_ui_style_rules.md`
  - UI-6.4 첫 하위 줄의 마지막 문장을 다음으로 바꾼다: "작품 상세의 장르·제작진 줄처럼 버튼 위에 늦게 오는 줄은 자리를 먼저 잡는다. 서재 조회나 구독 OTT 보러가기 버튼이 정해지기 전(최대 1.5초)에는 아래 섹션을 스켈레톤 한 묶음으로 두고, 한 번 그린 섹션은 되돌리지 않는다(`contentDetailHeroLines`·`contentDetailSectionsHeld`·`contentDetailWatchActionPending`, docs/161·162)."
  - UI-6.4 둘째 하위 줄 끝에 다음을 더한다: "작품 상세 첫 화면에서 섹션을 기다리는 동안에는 `작품 정보 다시 불러오기`도 섹션과 함께 나온다(docs/162)."
  - UI-9 표의 161 행 첫 칸에 `contentDetailWatchActionPending`, `useHoldDeadline`을 더한다. 설명은 "작품 상세 첫 화면 자리 잡기·섹션 대기(docs/161·162)"로 한다. `useHoldDeadline`의 경로 `src/hooks/useHoldDeadline.ts`도 둘째 칸에 더한다.
- `docs/11_screen_implementation_spec.md` SCR-006 상태 줄: "검색 경로의 장르·제작진 줄은 상세가 오기 전에 자리를 잡는다(docs/160·161)."를 다음으로 바꾼다: "장르·제작진 줄은 상세가 오기 전에 자리를 잡고, 구독 OTT 보러가기 버튼이 정해질 때까지(최대 1.5초) 아래 섹션을 기다린다(docs/160·161·162)."
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내). M-1 이동, M-2의 섹션 시각과 상한에 걸린 횟수, T-10 ③에서 걸린 시간, T-11 결과를 넣는다.
- 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-29 전부 처리한다. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

# 검증 명령
순서대로 전부 통과해야 한다.
```
npm test
npm run typecheck
npm run lint
```
이 Mac은 기본 node가 깨져 있다. 검증 스킬의 Node 24 옵션을 쓴다.
```
PATH=/opt/homebrew/opt/node@24/bin:$PATH python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```
- `npm test`에서 기존 테스트가 하나도 깨지면 안 된다(기준선은 시작할 때 기록한 수).
- 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 다시 쓴다.

# DEFINITION OF DONE
- [ ] T-1~T-8이 수정 전에 실패했고(보존 행 제외) 수정 후 통과한다. 실패 출력을 보고했다
- [ ] T-9·T-10이 수정 후 통과한다. 수정 전 결과를 보고했다
- [ ] T-11 영향 여정과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다. "섹션 대기와 기존 여정"으로 고친 줄을 모두 보고했다
- [ ] typecheck 통과, lint 새 경고 0개
- [ ] 서재 작품 상세를 새로고침해도 내 상태·버튼 줄이 제작진 때문에 움직이지 않는다(T-9, M-1)
- [ ] 구독 OTT가 있으면 보러가기 버튼이 섹션과 함께 나오고, 이미 보이던 요소가 움직이지 않는다. 1.5초를 넘기지 않는다(T-10, M-2)
- [ ] 손대지 않은 미설정·체크 기준 진행 카드에 `저장 전`이 없다(T-4, M-5)
- [ ] 공유 링크 행·버튼 이름·중지 확인에 만든 시각이 있고, 넓은 행의 버튼이 오른쪽 끝이다(T-5, M-3)
- [ ] 서재 검색 안내와 회차 머리가 D-7·D-8과 같다(T-6, T-7, M-4, M-7)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 웹·앱 수동 확인 표(M-1~M-7)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/contentDetailView.ts
src/utils/contentDetailView.test.ts
src/hooks/useHoldDeadline.ts
app/content/[id].tsx
src/components/content/EpisodeProgressCard.tsx
src/utils/libraryShareManagement.ts
src/utils/libraryShareManagement.test.ts
app/settings/library-shares.tsx
src/utils/libraryFilters.ts
src/utils/libraryFilters.test.ts
app/(tabs)/library.tsx
src/utils/episodeListView.ts
src/utils/episodeListView.test.ts
app/content/[id]/episodes.tsx
scripts/convergenceGuard.test.ts
scripts/qa/contentLibraryAddJourney.cjs
scripts/qa/libraryShareSettingsJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/11_screen_implementation_spec.md
docs/development_next_steps.md
```
11장 "영향 여정" 파일은 10장 "섹션 대기와 기존 여정"의 범위에서만 고칠 수 있다. 다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 작업트리, 기준선 통과 수
2. STEP 1 실패 출력: T-1~T-8 행마다 한 줄(보존 행 표시), T-9·T-10의 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint`
4. T-9~T-11의 수정 후 결과. T-10 ③에서 걸린 시간. "섹션 대기와 기존 여정"으로 고친 사례·줄 목록
5. UI-13.2 검사 결과
6. 수동 확인 표(웹 375·1024·1440 / iOS)와 E-1~E-29 대응. M-1은 새로고침마다 내 상태·버튼 줄 y 차이, M-2는 섹션이 나온 시각과 상한에 걸린 횟수
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안. 커밋은 하지 않는다.
   - A: 작품 상세 첫 화면(D-2~D-4)과 T-9·T-10
   - B: 진행 카드(D-5)
   - C: 공유 링크(D-6)와 여정 이름 규칙
   - D: 검색 안내·회차 머리(D-7·D-8)
   - 문서
   - 여러 묶음이 함께 바꾸는 파일(`contentDetailView.ts`·`.test.ts`, `convergenceGuard.test.ts`)을 적는다
9. 사람이 할 일
   - M-6(iOS).
   - 0024 적용·`get-content-detail`·`add-to-library` 배포·`backfill-content-crew` 실행 결정(12장).
   - 160·161에서 남은 일: `resolve-person-names` 재배포, 160 M-3·M-4·M-5·M-7, 161 M-4·M-5.

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.**
  - 예외는 10장 "바꾸는 기존 assertion" 표와 "섹션 대기와 기존 여정"의 대기 한 줄뿐이다.
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.
