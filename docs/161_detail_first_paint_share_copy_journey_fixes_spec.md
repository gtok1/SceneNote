# 161. 160 검증 후속 묶음 — 작품 상세 첫 화면 밀림·공유 재사용 문구·실패 여정 정리

작성일: 2026-12-08
대상 브랜치 기준: main (`8513f75`) + 미커밋 154~160 작업트리. 커밋돼 있어도 내용은 같다.
선행 문서: [공통 UI](00_ui_style_rules.md) UI-6.4·UI-9, [160](160_detail_status_poster_person_name_fixes_spec.md) D-2·D-9·D-10, [158](158_person_name_detail_order_card_usage_fixes_spec.md)(작품 상세 섹션 순서), [155](155_library_display_copy_retry_fixes_spec.md)(서재 카드 이름), [117](117_private_manual_content_registration_spec.md)(직접 등록 숨김), [153 같은 일은 한 곳에서](153_implementation_convergence_fixes_spec.md)
챕터: CH0 · 계획: CH0-32 · 계기: 사람 요청(2026-12-08 "160 검증 후 개선사항 명세서 작성")

> 2026-12-08 160 구현을 검증했다. 전체 테스트 2,481개·타입 통과, 린트는 기존 경고 1건이다. 홈 순서, 정상 상태의 다시 불러오기 숨김(홈·프로필·구독 OTT·공유 링크), 포스터 웹 뒤로 가기, 핀 상세 회차 표기는 실제 화면에서 명세대로 동작했다. 이 명세는 그 검증에서 남은 것만 고친다.

## 1. 문제 정의

| # | 화면 | 사용자가 겪는 증상 (2026-12-08 실제 계정 웹, 읽기만) |
|---|---|---|
| F-1 | 검색에서 연 작품 상세, 1440 | `내 목록에 추가` 상태 버튼 묶음이 처음에 y=177에 그려졌다가 약 3.7초 뒤 y=223으로 46px 내려간다. 누르려던 `보고 싶음` 자리에 장르·제작진 글자가 온다. 375에서는 밀리지 않는다 |
| F-2 | 서재에서 연 작품 상세를 새로고침하거나 주소로 바로 열 때 | 내 상태 버튼 묶음과 `에피소드 보기·핀 목록·목록으로` 줄이 375에서 16px(253→269, 375→391), 1440에서 22px(201→223) 내려간다. 160 DoD "버튼 줄이 상태가 뜰 때 움직이지 않는다"가 이 경로에서 남았다(160 작업 기록 M-1 1440 +22px) |
| F-3 | F-2와 같은 새로고침 | 아래 섹션 순서가 한 번 바뀐다. 375에서 처음 y=556에 `보러가기`가 보이다가 서재 조회 뒤 그 자리에 `시청 진행` 카드(회차 빠른 선택·`전부 봤음`)가 끼어들고 `보러가기`는 아래로 간다. 레이아웃 이동 점수는 한 번에 0.50(375)·0.18(1440)이다(0.1 넘으면 '개선 필요') |
| F-4 | 서재 → `라이브러리 공유` | 같은 목록을 다시 공유하면 `같은 목록으로 만든 링크를 다시 썼어요.`가 뜬다. "다시 썼어요"가 '새로 고쳐 썼다'로도 읽힌다. 기존 링크를 찾는 동안에도 `공유 링크를 생성하고 있어요.`라고 한다 |
| F-5 | 기존 웹 여정 | 5개 여정 22건과 구독 OTT 여정 3건이 실패로 남아 있다. "기존 여정 실패(수정 전에도 재현)"가 158·159·160 작업 기록에 연달아 적혔다. 그동안 시즌 등록·시청 횟수·방영 초기 진행·모바일 통합 흐름은 회귀를 잡지 못한다 |

같은 작품을 앱 안에서 열면(홈 이어보기 카드 → 상세, 375) 이동은 0이었다. F-2·F-3은 서재 목록 캐시가 없을 때(웹 새로고침·주소로 열기·앱 첫 화면이 상세일 때) 생긴다.

## 2. 근본 원인

- **F-1·F-2: 상태 버튼 위에 늦게 오는 줄이 있다.**
  - `ContentDetailHero`는 넓은 화면(`poster.width >= 160`, `ContentDetailHero.tsx:16`)에서 상태 버튼·버튼 줄을 글 묶음 안, 장르(`:27`)·제작진(`:28`) 아래에 둔다(`:30`). 좁은 화면은 포스터 옆 글 묶음이 포스터보다 길어질 때만 아래가 밀린다(`:33`).
  - 검색 경로는 장르·제작진을 제공처 상세(`get-content-detail`)에서만 받는다. 주소 파라미터에는 장르가 없고(`[id].tsx:323` `externalResult.genres`는 비어 있음), 제작진은 상세 응답이나 서재 항목에서만 온다(`[id].tsx:454`).
  - 서재 경로는 `contents.crew`(0024 마이그레이션)를 이미 받는다. `getContentById`가 `contents.*`를 읽지만(`src/services/library.ts:165-187`) 돌려줄 때 제작진을 꺼내지 않는다. `Content` 타입에도 칸이 없다(`src/types/content.ts:81-96`). 그래서 새로고침 첫 화면은 저장된 제작진을 두고도 서재 목록이나 제공처 상세가 올 때까지 그 줄을 비운다.
- **F-3: 서재 조회 전에는 '서재에 없음' 순서로 그린다.**
  - `contentDetailSections`(`contentDetailView.ts:57-69`)는 진행·본 횟수·감상·삭제 섹션을 `inLibrary`일 때만 켠다. 화면은 `Boolean(libraryItem)`을 넘긴다(`[id].tsx:536`).
  - 서재 목록(`useLibrary("all")`) 캐시가 없으면 `libraryItem`이 없는 동안 보러가기·줄거리를 먼저 그리고, 조회 뒤 서재 섹션을 그 위에 끼운다.
  - 160 D-2는 같은 대기에서 상태 자리만 고정했다.
- **F-4:** 160 6장에서 정한 재사용 문구다. 대기 문구(`library.tsx:449`)는 재사용이 생기기 전 그대로다.
- **F-5: 앞선 결정으로 화면이 바뀌었는데 여정을 맞추지 않았다.**
  - 155: 서재 카드 이름이 `제목` 또는 `제목, 등록 표시`(`createLibraryCardDisplay`, `seasonDisplay.ts:82-88`)로 바뀌었다. 여정은 여전히 `제목 시즌 N 상세 보기`를 찾는다(예: `providerSeasonDetailJourney.cjs:304-306`).
  - 회차 화면 머리는 `제목 · 시즌 N`이다(`app/content/[id]/episodes.tsx:128`). `mobileIntegratedJourney.cjs:381`은 `제목 시즌 2 · 시즌 2`를 기다린다.
  - 117: `MANUAL_CONTENT_ENABLED = false`(`src/constants/features.ts:21`)로 직접 등록 화면이 꺼졌다. `manualCachedReadJourney`가 여는 `/library/manual`은 `/library`로 돌아가고(`app/library/manual/index.tsx:13`), 여정은 그 화면에만 있는 `… 기록 열기` 버튼을 기다린다(`openCachedRecord`).
  - 160 D-9: 정상 상태에서 구독 OTT 다시 불러오기가 없다. `subscribedOttSettingsJourney.cjs:121` 사례는 저장 대기 중 재진입한 정상 화면에서 그 버튼을 누른다. 160 10장의 "누르기 전에 읽기를 503으로 실패시킨다" 규칙은 이 사례에 맞지 않는다. 저장 대기 중에는 컨트롤러가 실제 읽기를 미루므로 실패시킬 읽기가 없다.

## 3. 재현 시나리오

1. 실제 계정 웹 1440. 검색 탭을 열지 않고 작품 상세 주소를 바로 연다: `/content/anilist:1535?source=anilist&externalId=1535&title=데스노트&originalTitle=DEATH%20NOTE&contentType=anime&airYear=2006&episodeCount=37`. 레이아웃 이동 기록(`new PerformanceObserver(...).observe({ type: "layout-shift", buffered: true })`)에서 `내 목록에 추가…` 묶음이 177→223이다(F-1).
2. 실제 계정 웹 375. 홈 이어보기 카드로 서재 작품 상세를 연 뒤 새로고침한다. 같은 기록에서 내 상태 253→269, 버튼 줄 375→391, `보러가기` 자리에 `시청 진행` 카드가 들어오고 값은 0.50이다(F-2·F-3). 1440은 내 상태 201→223, 줄거리 397→857, 값 0.18이다.
3. 같은 작품을 새로고침 없이 홈에서 다시 열면 이동 기록이 비어 있다.
4. 서재에서 같은 필터로 두 번 공유하면 두 번째 피드백이 F-4 문구다(합성 T-19로 확인, 실제 계정은 사람이 한다).
5. `/tmp/scenenote-160/after-*.log`(160 검증 기록)에 F-5 실패가 있다. 다섯 여정은 수정 전 빌드(`before-*.log`)에서도 같은 수로 실패했다. 구독 OTT 3건은 수정 전 기록이 없다. 정상 화면에서 버튼을 기다리는 사례라 160 D-9 뒤에 생긴 실패다.

## 4. 설계 결정

### D-1. DB·서버·마이그레이션을 바꾸지 않는다
- 저장된 `contents.crew`는 `getContentById`가 이미 읽는 값을 꺼내 쓴다. 새 요청·칸·함수가 없다.
- Edge Function 재배포가 필요 없다.

### D-2. 검색 경로의 장르·제작진 줄은 상세가 오기 전에 자리를 먼저 잡는다 (F-1)
- 판정은 `contentDetailHeroLines`(6장) 하나가 한다. 결과는 줄마다 `show`(내용 표시)·`reserve`(자리만)·`none`(없음)이다.
- 자리를 잡는 때: 검색 경로이고, 상세 요청 대상이 있고, 상세가 아직 오지 않았고(데이터 없음·오류 없음), 오프라인 멈춤이 아닐 때. 그리고 그 줄의 내용이 아직 없을 때.
- 서재 경로는 자리를 잡지 않는다. 장르는 `dbContent`, 제작진은 D-3의 저장값이 첫 화면부터 있다.
- 자리 모양:
  - 장르: `GenreBadge`와 같은 크기의 칸 2개. 배경 `colors.surfaceMuted`, 글자는 같은 색이라 보이지 않는다(`GenreBadgeListPlaceholder`).
  - 제작진: `typography.label` 한 줄 높이(18)의 막대. 폭 60%, 배경 `colors.surfaceMuted`, 모서리 `radius.sm`.
  - 둘 다 읽기 도구에서 숨긴다(웹 `aria-hidden`, iOS `accessibilityElementsHidden`, 안드로이드 `importantForAccessibility="no-hide-descendants"`). 새 토큰을 만들지 않는다.
- 상세가 그 줄 없이 오거나 실패하면 자리를 치운다. 한 줄 올라가는 것은 받아들인다(E-2·E-3). 실패면 지금 경고 줄이 나온다.
- 오프라인 멈춤에서는 끝나지 않는 대기 모양을 두지 않으려고 자리를 잡지 않는다.

### D-3. 서재 경로의 제작진은 저장값을 마지막 대체값으로 쓴다 (F-2)
- 순서: 제공처 상세의 제작진(비어 있지 않으면) → 서재 항목의 제작진(비어 있지 않으면) → `dbContent.crew`.
- `getContentById`가 `crew: parseStoredCrew(원본 행의 crew)`를 돌려준다. `Content`에 `crew?: CrewMember[]`를 더한다.
- 셋 다 같은 `contents.crew`에서 오거나(서재 항목·저장값) 같은 제공처에서 새로 받은 값이다. 글자가 바뀌어도 대개 한 줄 그대로다.
- 저장된 제작진이 비어 있으면 상세가 채울 때 한 번 밀린다(E-8, 받아들임).
  - `get-content-detail`은 제공처에서 새로 받을 때만 `contents.crew`에 저장한다(`saveContentCrew`, `supabase/functions/get-content-detail/index.ts:84`).
  - 공유 스냅숏이 아직 새것이면 저장하지 않아 같은 밀림이 남을 수 있다.

### D-4. 서재 조회가 진행 중이면 아래 섹션을 스켈레톤 한 묶음으로 둔다 (F-3)
- 판정은 `contentDetailSectionsHeld`(6장): 상태 자리가 `loading`이고 서재 조회가 오프라인 멈춤이 아닐 때 참이다.
- 참이면 `[id].tsx:585-588`의 섹션 묶음 대신 `LoadingSkeleton accessibilityLabel="작품 상세를 불러오는 중이에요." count={2} variant="content-card"`를 그린다. 조회가 끝나면 최종 순서로 한 번에 그린다.
  - 섹션 묶음은 화면의 마지막 요소다. 스켈레톤이 실제 섹션으로 바뀌어도 그 위의 요소는 움직이지 않는다.
- 서재 조회 오류면 지금처럼 그린다(서재 밖 섹션만, 160 E-3). 오프라인 멈춤이면 기다리지 않고 지금처럼 그린다.
- 앱 안 이동은 서재 캐시가 있어 처음부터 `control`이다. 바뀌는 것이 없다.
- `focus=progress`로 연 상세는 섹션이 그려진 뒤 지금 규칙(`columnsY`·`progressY` 둘 다 있을 때, `[id].tsx:434-436`)대로 진행 카드로 스크롤한다.

### D-5. 재사용 문구는 "기존 링크"로 말하고, 대기 문구는 "준비"로 바꾼다 (F-4)

| 단계 | 지금(재사용) | 바뀐 뒤 |
|---|---|---|
| `ready` | `같은 목록으로 만든 링크를 다시 썼어요.` | `같은 목록으로 만든 기존 링크를 찾았어요.` |
| `shared` | `같은 목록으로 만든 링크를 다시 썼어요. 공유 앱으로 보낼 준비를 마쳤어요.` | `같은 목록으로 만든 기존 링크를 공유 앱으로 보낼 준비를 마쳤어요.` |
| `copied` | `같은 목록으로 만든 링크를 다시 썼어요. 클립보드에 복사했어요.` | `같은 목록으로 만든 기존 링크를 클립보드에 복사했어요.` |
| `failed` | `같은 목록으로 만든 링크를 찾았지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요.` | `같은 목록으로 만든 기존 링크를 찾았지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요.` |

- 새로 만든 쪽 4개 문구는 그대로다.
- 대기 문구 `공유 링크를 생성하고 있어요.`(`library.tsx:449`)는 `공유 링크를 준비하고 있어요.`로 바꾼다. 상수 `LIBRARY_SHARE_PREPARING_COPY`로 `libraryShareReuse.ts`에 둔다.

### D-6. 실패 여정은 지금 화면 규칙에 맞춰 준비·선택자만 고친다 (F-5)

| 여정 | 실패 사례 | 고치는 것 |
|---|---|---|
| `subscribedOttSettingsJourney` | `pending-write-stale-read-reentry-latest-selection` 320·390·1440 | candidate의 누름 묶음(`retryName` 초점·Enter 뒤 읽기 수·티빙·저장 수 확인)을 지운다. 그 자리에서 확인한다: `구독 OTT 다시 불러오기` 0개, 티빙 체크 유지, 실제 읽기 0, 저장 요청 1 |
| `providerSeasonDetailJourney` | 6건 | 서재 카드 버튼 이름(`:304-306`)을 지금 규칙으로 만든다 |
| `earlyAiringProgressJourney` | 1건 | 같음(`:317`) |
| `watchStatusCountJourney` | 4건 | 같음(`:102`·`:108`) |
| `mobileIntegratedJourney` | 320·360·390 | 기다리는 글자 `제목 시즌 2 · 시즌 2`(`:381`)를 `제목 · 시즌 2`로 |
| `manualCachedReadJourney` | 8건 | `src/constants/features.ts`의 `MANUAL_CONTENT_ENABLED`가 `false`면 모든 사례를 `skip`하고 이유 `117 결정으로 직접 등록이 꺼져 있어요`를 남긴다. `true`면 지금처럼 돈다 |

- 서재 카드 버튼 이름 규칙은 `${제목} 상세 보기`다. 같은 제목의 작품이 서재에 둘 이상이면 `${제목}, ${등록 표시} 상세 보기`가 된다.
  - 등록 표시 예: TMDB·TVmaze는 `시즌 2 · TMDB`·`작품 전체 · TVmaze`, AniList는 `1기 · AniList` 또는 `AniList`, Kitsu는 `Kitsu`.
  - 규칙은 `createLibraryRegistrationLabel`·`withLibraryRegistrationLabels`(`seasonDisplay.ts:42-80`)를 따른다. 여정의 기대 이름은 픽스처 서재 행에 이 규칙을 적용한 글자로 만든다.
- 사례·확인하는 값의 뜻은 바꾸지 않는다. 지우는 사례가 없다.
- 선택자를 고친 뒤 다른 이유로 깨지면(앱 결함으로 보이면) 고치지 말고 그 단계·화면 캡처 경로를 보고한다.

### D-7. 문서
- UI-6.4 첫 하위 줄 끝에 이 명세의 자리 잡기를 더한다.
- UI-6.4 둘째 하위 줄의 수동 갱신 예외에 `시청 정보`를 넣는다. 작품 상세 `시청 정보 다시 불러오기`(`WatchProviderList.tsx:161`)는 마지막 확인 시각과 함께 늘 보이는 수동 갱신이다. 160은 이것을 바꾸지 않았고 규칙 글자에만 빠져 있다.
- SCR-006 상태 줄에 대기 모양을 적는다.

### D-8. 바꾸지 않는 것
- 진행 카드의 자체 스켈레톤(224)과 실제 높이(240~478) 차이: 섹션이 한 번 그려진 뒤의 일이다. 375에서는 첫 화면 밖이다.
- `보러가기` 안의 작은 이동(라프텔 문구 바뀜, 이동 값 0.02~0.03).
- 출연진 섹션이 맨 아래에 늦게 붙는 것: 그 위 요소가 움직이지 않는다.
- 주소의 제목이 제공처 제목으로 바뀌며 줄 수가 달라지는 경우.

> D-N은 바꾸면 안 된다. 바꿔야 한다고 판단되면 구현하지 말고 보고한다.

## 5. 기각한 대안

| 대안 | 기각 이유 |
|---|---|
| 장르·제작진 줄을 상태 버튼 아래로 옮긴다 | 158이 정한 히어로 순서를 바꾼다. 작품을 알아보는 정보가 버튼 아래로 내려간다 |
| 히어로 글 묶음 높이를 늘 두 줄만큼 고정한다 | 장르·제작진이 없는 작품도 빈 칸을 갖는다 |
| 검색 결과의 장르를 주소 파라미터로 넘긴다 | 제작진은 검색 결과에 없어 반만 풀린다. 주소가 길어진다 |
| 서재 섹션마다 스켈레톤을 최종 순서로 미리 그린다 | 스켈레톤과 실제 높이가 달라 아래 섹션이 다시 밀린다 |
| 서재 전체 대신 작품 한 줄만 따로 읽는다 | 새 조회 경로·캐시 키가 생겨 서재 목록과 따로 놀 수 있다(153) |
| 주소의 `libraryItemId`로 "서재에 있음"을 가정해 섹션을 그린다 | 데이터 없이 진행·감상 카드를 그릴 수 없다. 지운 작품이면 틀린다 |
| 오프라인 멈춤에서도 섹션을 기다린다 | 연결될 때까지 아래가 비어 있다 |
| 실패 여정을 지운다 | 시즌 등록·시청 횟수·통합 흐름의 회귀 검사가 사라진다 |
| 직접 등록 여정을 숨김을 풀어 억지로 돌린다 | 117 결정 전이다. 꺼 둔 기능을 검사 대상으로 되살리지 않는다 |
| 구독 OTT 사례에서 저장 전에 읽기를 503으로 실패시켜 버튼을 띄운다 | 재진입하면 남김이 풀리고(160 D-9 "화면을 떠나면 잊는다"), 저장 대기 중에는 실제 읽기가 없어 사례 뜻이 바뀐다 |

## 6. 계약 (타입·판정 순서)

```ts
// src/utils/contentDetailView.ts
export type ContentDetailHeroLine = "show" | "reserve" | "none";
/** Search-route hero lines keep their place until the provider detail settles, so the status buttons below never move (docs/161 D-2). */
export function contentDetailHeroLines(input: {
  isExternal: boolean;        // [id].tsx의 Boolean(externalResult)
  hasDetailTarget: boolean;   // 상세 요청 대상(source·externalId)이 둘 다 있다
  detail: { hasData: boolean; isError: boolean; isPaused: boolean };
  genresCount: number;        // createDisplayGenreNames(view.genres).length
  crewText: string;           // crew.text
}): { genres: ContentDetailHeroLine; crew: ContentDetailHeroLine };
```
1. `waiting = isExternal && hasDetailTarget && !detail.hasData && !detail.isError && !detail.isPaused`
2. `genres = genresCount > 0 ? "show" : waiting ? "reserve" : "none"`
3. `crew = crewText.trim() ? "show" : waiting ? "reserve" : "none"`

```ts
/** While the library read is in flight, the sections below wait as one skeleton and then appear in their final order (docs/161 D-4). */
export function contentDetailSectionsHeld(input: { slot: ContentDetailStatusSlot; libraryPaused: boolean }): boolean;
```
1. `slot.kind === "loading" && !libraryPaused`

화면 연결(`app/content/[id].tsx`):
- `hasDetailTarget = Boolean((params.source ?? dbDetailSource) && (params.externalId ?? dbContent?.source_id))`. `useExternalContentDetail`의 인자(`:133-137`)와 같은 값이다.
- `detail = { hasData: externalDetail.data !== undefined, isError: externalDetail.isError, isPaused: externalDetail.isPaused }`
- 제작진(`:454`): `createCrewSummary(externalDetail.data?.content.crew?.length ? externalDetail.data.content.crew : libraryItem?.crew?.length ? libraryItem.crew : dbContent?.crew)`
- 히어로(`:562-568`)에 `genresPlaceholder={heroLines.genres === "reserve"}`·`crewPlaceholder={heroLines.crew === "reserve"}`를 넘긴다.
- 섹션(`:585-588`): `contentDetailSectionsHeld({ slot: statusSlot, libraryPaused: library.isPaused })`가 참이면 D-4의 스켈레톤, 아니면 지금 묶음 그대로.

`ContentDetailHero.tsx`:
- 선택 속성 `genresPlaceholder?: boolean`, `crewPlaceholder?: boolean`을 더한다.
- `:27` → `{genresPlaceholder ? <GenreBadgeListPlaceholder /> : genres.length ? <GenreBadgeList … /> : null}`
- `:28` → 제작진이 있으면 지금 `Text`. 없고 `crewPlaceholder`면 D-2 막대 `View`.

`src/components/GenreBadge.tsx`:
```tsx
/** Same size as one badge row while genres are still loading (docs/161 D-2). */
export function GenreBadgeListPlaceholder(): JSX.Element; // styles.list 안에 styles.badge 칸 2개, 글자 "장르"를 배경색과 같은 색으로
```

`src/services/library.ts` `getContentById`(`:181-186`):
- 반환 객체에 `crew: parseStoredCrew(content.crew)`를 더한다. 지금은 `...content`로 파싱하지 않은 원본 `crew`가 그대로 섞여 나간다. 파싱한 값으로 덮는다.
- 원본 행 타입 `RawContentWithGenres`(`:46-49`)는 `Content & { crew?: unknown; … }`다. `Content`에 `crew`가 생기면 원본 값까지 `CrewMember[]`로 읽힌다. `Omit<Content, "crew"> & { crew?: unknown; … }`로 바꾼다.
- `parseStoredCrew`는 이미 같은 파일 `:10`에서 가져온다.

`src/utils/libraryShareReuse.ts`:
```ts
export const LIBRARY_SHARE_PREPARING_COPY = "공유 링크를 준비하고 있어요.";
// reusedMessages는 D-5 표의 "바뀐 뒤" 글자
```
`app/(tabs)/library.tsx:449`는 `LIBRARY_SHARE_PREPARING_COPY`를 쓴다.

## 7. 데이터 모델 / SQL

없다. `contents.crew`(0024)를 읽기만 한다.

## 8. 화면 명세

UI 규칙 준수(UI-1~UI-13). 화면 고유 값만 적는다.

| 화면 | 위치 | 지금 | 바뀐 뒤 |
|---|---|---|---|
| 작품 상세(검색 경로) | 히어로 장르·제작진 줄 | 상세가 오면 생김 → 상태 버튼 46px 아래로(1440) | 처음부터 회색 장르 칸 2개·제작진 막대. 상세가 오면 같은 자리에 글자. 상태 버튼 이동 0 |
| 작품 상세(서재 경로, 새로고침) | 제작진 줄 | 서재·상세가 온 뒤 생김 | 저장된 제작진이 첫 화면부터 |
| 작품 상세(서재 경로, 새로고침) | 아래 섹션 | 보러가기·줄거리 먼저 → 서재 섹션이 위로 끼어듦 | 카드 모양 스켈레톤 2개 → 조회 뒤 최종 순서로 한 번에 |
| 라이브러리 공유 | 피드백 | `…링크를 다시 썼어요. …` | D-5 표 |
| 라이브러리 공유 | 대기 문구 | `공유 링크를 생성하고 있어요.` | `공유 링크를 준비하고 있어요.` |

## 9. 엣지 케이스

| # | 상황 | 기대 동작 | 확인 |
|---|---|---|---|
| E-1 | 검색 경로, 상세가 장르·제작진을 줌(1440) | 자리 → 같은 자리에 글자. `보고 싶음` y 차이 ≤ 1px | T-1, T-5 ①, M-2 |
| E-2 | 검색 경로, 상세에 제작진 없음 | 제작진 자리를 치움(한 줄 올라감, 받아들임) | T-1, T-5 ② |
| E-3 | 검색 경로, 상세 실패 | 자리를 치우고 지금 경고 줄 | T-1, T-5 ③ |
| E-4 | 검색 경로, 오프라인 멈춤 | 자리를 잡지 않음 | T-1 |
| E-5 | 검색 경로, 이미 서재에 있고 캐시 있음 | 서재 항목 제작진을 바로 표시(`show`) | T-1 |
| E-6 | 검색 경로 375 | 같은 규칙, 지금처럼 이동 0 | T-5(390) |
| E-7 | 서재 경로 새로고침, 저장된 제작진 있음 | 첫 화면부터 제작진 줄. 내 상태·버튼 줄 이동 0 | T-3, T-6 ①②, M-1 |
| E-8 | 서재 경로, 저장된 제작진이 비어 있는 작품 | 상세가 채울 때 한 번 밀림(받아들임). 제공처에서 새로 받아 저장한 뒤로는 첫 화면에 있음 | 12장 |
| E-9 | 서재 경로 새로고침, 서재 조회 중 | 아래 섹션 대신 스켈레톤. 조회 뒤 최종 순서로 한 번에 | T-2, T-6 ①②, M-1 |
| E-10 | 서재 조회 실패 | 서재 밖 섹션 + 160 오류 안내·다시 불러오기 | T-2, T-6 ③ |
| E-11 | 서재 조회 오프라인 멈춤 | 기다리지 않고 지금처럼 그림 | T-2 |
| E-12 | 앱 안 이동(캐시 있음) | 처음부터 `control`, 지금과 같음 | T-2, 기존 여정, M-3 |
| E-13 | `focus=progress`로 연 상세를 새로고침 | 섹션이 그려진 뒤 진행 카드로 스크롤·강조 | 기존 여정(STEP 6 목록) |
| E-14 | 서재 경로, 서재에 없음(지운 작품의 핀에서 진입) | 스켈레톤 → 서재 밖 섹션 | T-2 |
| E-15 | 재사용 4단계 | D-5 문구 | T-4 |
| E-16 | 새로 만든 4단계 | 지금 문구 그대로 | T-4 |
| E-17 | 공유 대기 | `공유 링크를 준비하고 있어요.` | T-4 |
| E-18 | 구독 OTT 저장 대기 중 재진입(정상) | 다시 불러오기 0개, 티빙 유지, 실제 읽기 0, 저장 1 | T-8 |
| E-19 | 서재 카드 이름, 같은 제목 둘 이상 / 하나 | `제목, 등록 표시 상세 보기` / `제목 상세 보기` | T-8 |
| E-20 | 직접 등록 꺼짐 / 켜짐 | 8건 건너뜀(이유 출력) / 지금처럼 실행 | T-8 |
| E-21 | 회차 화면 머리 | `제목 · 시즌 2` | T-8 |

## 10. 테스트 표

모든 행을 테스트로 옮긴다. 줄이지 않는다.

| ID | 파일 | 입력 | 기대 |
|---|---|---|---|
| T-1 | `src/utils/contentDetailView.test.ts` "161 T-1" | `contentDetailHeroLines` 기준 입력 ①: 검색, 대상 있음, 데이터·오류·멈춤 없음, 장르 0, 제작진 `""`. ② ①에 장르 2·제작진 `감독 A` ③ ①에 데이터 있음 ④ ①에 오류 ⑤ ①에 멈춤 ⑥ ①에서 `isExternal false` ⑦ ①에서 대상 없음 ⑧ ①에 제작진 `"  "` ⑨ ①에 장르 1 | ① `reserve/reserve` ② `show/show` ③~⑦ `none/none` ⑧ 제작진 `reserve` ⑨ `show/reserve` |
| T-2 | 같은 파일 "161 T-2" | `contentDetailSectionsHeld` 상태 자리 4종(`loading`·`control`·`error`·`none`) × 멈춤 참·거짓 | `loading`·멈춤 거짓만 참, 나머지 7개 거짓 |
| T-3 | `scripts/convergenceGuard.test.ts` "161 T-3" | `app/content/[id].tsx`, `ContentDetailHero.tsx`, `GenreBadge.tsx`, `src/services/library.ts`, `src/types/content.ts` | `[id].tsx`에 `contentDetailHeroLines(`·`contentDetailSectionsHeld(`·`dbContent?.crew`가 있다. 히어로에 `genresPlaceholder`·`crewPlaceholder`·`GenreBadgeListPlaceholder`가 있다. `GenreBadge.tsx`의 자리 함수에 `aria-hidden`과 `accessibilityElementsHidden`이 있다. `getContentById` 본문에 `crew: parseStoredCrew(`가 있다. `Content`에 `crew?: CrewMember[]`가 있다 |
| T-4 | `src/utils/libraryShareReuse.test.ts` "161 T-4" | `LIBRARY_SHARE_PREPARING_COPY`, `libraryShareResultMessage` 4단계 × 새로·재사용, `app/(tabs)/library.tsx` | 상수 값이 `공유 링크를 준비하고 있어요.`. 재사용 4개는 D-5 "바뀐 뒤", 새로 4개는 지금 글자. `library.tsx`에 `공유 링크를 생성하고 있어요`가 없고 `LIBRARY_SHARE_PREPARING_COPY`가 있다 |
| T-5 | `scripts/qa/contentLibraryAddJourney.cjs` "161 external-hero-lines"(390·1440) | 검색 경로 주소로 상세를 연다. `get-content-detail` 응답을 보류한다. 응답의 `genres`는 `["Drama","Thriller"]`, `crew`는 아래 "제작진 픽스처" 한 명. 초기화 스크립트로 `layout-shift`를 기록한다. ② 응답 `crew: []` ③ 응답 503 | ① 보류 중: 장르 자리 칸 2개와 제작진 막대가 있고 `aria-hidden="true"`. 풀어 준 뒤: 장르 배지 2개·`감독 합성 감독` 줄이 있고, `보고 싶음` y 차이 ≤ 1px. 풀어 준 뒤 기록된 이동 중 출처에 상태 묶음이 든 것 0 ② 제작진 줄·막대 0개, 페이지 오류 0 ③ 자리 0개, 지금 경고 문구, 페이지 오류 0 |
| T-6 | 같은 파일 "161 db-cold-sections"(390·1440) | 서재 경로 주소(`/content/<id>?libraryItemId=…`)로 바로 연다. 픽스처 `contents.crew`는 아래 "제작진 픽스처" 한 명. 서재 조회를 보류한다. ③ 서재 첫 조회 503 | ① 보류 중: `감독 합성 감독` 줄이 있다. `작품 상세를 불러오는 중이에요.` 스켈레톤이 있고 `보러가기`·`줄거리` 제목 0개 ② 풀어 준 뒤: 스켈레톤 0, 섹션이 최종 순서(390은 `contentDetailSections` 한 열 순서)로 있다. 이름이 `핀 목록`으로 시작하는 버튼 y가 ①과 차이 ≤ 1px. 풀어 준 뒤 기록된 이동 중 출처에 히어로·상태 묶음·버튼 줄이 든 것 0 ③ 스켈레톤 0, `보러가기`·`줄거리` 있음, 160 서재 경로 오류 문구와 `내 목록 다시 불러오기` |
| T-7 | `scripts/qa/libraryShareSettingsJourney.cjs` "160 share-reuse" ①(바꾸는 assertion) | 같은 후보 재사용 | 피드백 `같은 목록으로 만든 기존 링크를 클립보드에 복사했어요.` |
| T-8 | D-6 표의 6개 여정 | 수정 후 전체 실행 | `providerSeasonDetailJourney` 7/7, `earlyAiringProgressJourney` 5/5, `watchStatusCountJourney` 15/15, `mobileIntegratedJourney` 3/3, `subscribedOttSettingsJourney` 13/13 통과. `manualCachedReadJourney`는 8건 모두 건너뜀(이유 출력), 실패 0 |

**제작진 픽스처**(T-5·T-6 공통): `[{ id: 9001, name: "합성 감독", original_name: null, role: "director", job: "Director", profile_url: null }]`. `parseStoredCrew`(`supabase/functions/_shared/contentCrew.ts:41`)는 숫자 `id`·이름·역할이 없는 행을 버린다. 화면 글자는 `감독 합성 감독`이다(`createCrewSummary`).

**바꾸는 기존 assertion** (이 줄들만)

| 위치 | 지금 | 바뀐 뒤 | 이유 |
|---|---|---|---|
| `src/utils/libraryShareReuse.test.ts:38-42` 재사용 칸 4개 | `…링크를 다시 썼어요…`, `…링크를 찾았지만…` | D-5 "바뀐 뒤" | D-5 |
| `scripts/qa/libraryShareSettingsJourney.cjs:179` 재사용 문구 | `같은 목록으로 만든 링크를 다시 썼어요. 클립보드에 복사했어요.` | `같은 목록으로 만든 기존 링크를 클립보드에 복사했어요.` | D-5 |
| `scripts/qa/subscribedOttSettingsJourney.cjs:121` 사례의 candidate 누름 묶음 | 다시 불러오기 Enter 뒤 읽기 수·티빙·저장 수 | 다시 불러오기 0개·티빙 유지·실제 읽기 0·저장 1 | D-6 |
| `providerSeasonDetailJourney`·`earlyAiringProgressJourney`·`watchStatusCountJourney`의 서재 카드 이름 | `제목 시즌 N 상세 보기` | D-6 카드 이름 규칙 | D-6 |
| `scripts/qa/mobileIntegratedJourney.cjs:381` | `제목 시즌 2 · 시즌 2` | `제목 · 시즌 2` | D-6 |
| `scripts/qa/manualCachedReadJourney.cjs` 사례 정의 | 늘 실행 | 플래그가 `false`면 건너뜀 | D-6 |

**섹션 대기와 기존 여정**: 서재 캐시 없이 상세를 바로 여는 기존 여정은 아래 섹션이 서재 조회 뒤에 나온다. 그 섹션을 바로 **읽기만** 하는 줄이 깨지면, 읽기 전에 스켈레톤(`작품 상세를 불러오는 중이에요.`)이 사라지기를 기다리는 한 줄만 더한다. 확인하는 값은 바꾸지 않는다. 바꾼 위치를 모두 보고한다.

**수동 확인** (실제 계정은 읽기만 한다. 저장·상태 변경·"다시 불러오기"·공유 만들기/중지·다시 보내기·포스터 다운로드/공유·구독 OTT 체크를 누르지 않는다. 검색 탭·인물 탭·인물 상세는 실제 계정으로 열지 않는다)

| ID | 환경 | 확인 |
|---|---|---|
| M-1 | 웹 375·1440, 실제 계정 | 서재 카드 → 작품 상세 → 새로고침 3번. 매번 `layout-shift` 기록(buffered)에서 출처에 내 상태 묶음·버튼 줄이 든 이동 0. `보러가기`가 먼저 보였다가 밀리는 일 없음. 새로고침마다 이동 값 합을 적는다 |
| M-2 | 웹 1440·375, 실제 계정 | 검색 탭을 열지 않고 3장 1번 주소를 연다. `보고 싶음` y 차이 ≤ 1px. 자리가 보인 시간을 적는다 |
| M-3 | 웹 375, 실제 계정 | 홈 이어보기 카드 → 작품 상세(앱 안 이동). 이동 0, 스켈레톤 안 보임 |
| M-4 | iOS 세로·글자 확대 | 서재·검색에서 연 작품 상세의 첫 화면이 밀리지 않는지, 스켈레톤·자리 모양. 못 하면 이유를 적는다 |
| M-5 | 웹, 사람이 실제 계정으로 | 같은 필터로 두 번 공유해 두 번째 문구가 `같은 목록으로 만든 기존 링크를 …`인지(160 M-7과 함께). **처음 한 번은 링크를 만들므로 사람이 한다** |

## 11. 변경 파일 목록

| 파일 | 변경 |
|---|---|
| `src/utils/contentDetailView.ts` | `contentDetailHeroLines`, `contentDetailSectionsHeld`, 타입 |
| `src/utils/contentDetailView.test.ts` | T-1, T-2 |
| `src/components/content/ContentDetailHero.tsx` | 장르·제작진 자리 속성 |
| `src/components/GenreBadge.tsx` | `GenreBadgeListPlaceholder` |
| `app/content/[id].tsx` | 제작진 대체값, 자리 판정 연결, 섹션 대기 |
| `src/services/library.ts` | `getContentById`의 `crew` |
| `src/types/content.ts` | `Content.crew?` |
| `src/utils/libraryShareReuse.ts`·`.test.ts` | D-5 문구·대기 상수, T-4 |
| `app/(tabs)/library.tsx` | 대기 문구 상수 |
| `scripts/convergenceGuard.test.ts` | T-3 |
| `scripts/qa/contentLibraryAddJourney.cjs` | T-5, T-6 |
| `scripts/qa/libraryShareSettingsJourney.cjs` | T-7 |
| D-6 표의 6개 여정 | T-8 |
| 문서 5개 | 14장 STEP 7 |

## 12. 범위 밖

- E-8 저장된 제작진이 빈 작품의 밀림: 저장값이 없으면 미리 알 방법이 없다. 상세가 제공처에서 새로 받아 저장하면 사라진다. 스냅숏이 새것일 때도 저장하게 하려면 서버 동작이 바뀐다.
- 제작진 이름의 일본어 표기(`球野たかひろ` 등): 한글 이름을 붙이려면 인물 이름 조회를 제작진까지 넓혀야 한다. 서버 동작이 바뀌는 멈춤 조건이라 이 묶음에 넣지 않는다.
- 51개 웹 여정 전체 점검: 이번에는 실패가 기록된 6개와 STEP 6 영향 여정만 돈다.
- 160의 남은 사람 할 일(`resolve-person-names` 재배포, 160 M-3·M-5·M-7, iOS)은 160 행에 그대로 둔다.

## 13. 확실하지 않음

- Kitsu·TVmaze 상세가 제작진을 주지 않는 비율을 재지 않았다. 그 작품은 자리를 잡았다가 한 줄 올라간다(E-2). M-2는 AniList만 쟀다.
- 레이아웃 이동 기록(Layout Instability API)은 Chromium 웹에서만 된다. iOS는 눈으로 본다(M-4).
- 실제 계정의 검색 탭은 추천 노출을 기록하므로 열지 않았다. 검색 경로는 상세 주소를 직접 열어 재현했다. 같은 화면 파일·같은 판정을 쓴다.
- `subscribedOttSettingsJourney` 사례의 원래 확인(저장 대기 중 수동 읽기가 실제 요청을 만들지 않음)은 정상 화면에서 다시 할 수 없다. 저장 대기 중 읽기를 미루는 것은 같은 사례의 "재진입 뒤 실제 읽기 0" 확인이 계속 지킨다.

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote(Expo·React Native Web·Supabase) 저장소에서 160 검증 뒤 남은 것을 고친다.
- A. 작품 상세 첫 화면: 검색 경로 히어로 줄의 자리 잡기, 서재 경로의 저장 제작진, 서재 조회 중 섹션 대기
- B. 공유 재사용 문구와 대기 문구
- C. 실패로 남은 기존 웹 여정 정리

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙. 토큰·44pt·`Alert` 금지·검증 절차는 이 문서를 따른다.
2. 이 명세서 1~13장 전부
3. `docs/160_detail_status_poster_person_name_fixes_spec.md` D-2·D-9·D-10, 6장 `contentDetailStatusSlot`·`libraryShareResultMessage`
4. `app/content/[id].tsx` `:121-137`·`:301-306`·`:323`·`:342`·`:434-436`·`:454`·`:536`·`:562-588`
5. `src/components/content/ContentDetailHero.tsx`, `src/components/GenreBadge.tsx`, `src/services/library.ts:165-187`, `src/types/content.ts:81-96`
6. `src/utils/seasonDisplay.ts:42-88`, `app/content/[id]/episodes.tsx:128`, `src/constants/features.ts:21`
7. `/tmp/scenenote-160/after-*.log`·`before-*.log`(160 검증 기록, 있으면)

# 시작 상태 (반드시 유지)
- 154~160 변경은 미커밋일 수 있다. 되돌리거나 덮어쓰지 않는다.
- 160의 상태 자리(`contentDetailStatusSlot`)·다시 불러오기 노출·포스터 기록·공유 재사용 판정은 그대로 둔다.
- 앱 안 이동(서재 캐시 있음)에서 작품 상세의 지금 모양·순서·초점 동작을 바꾸지 않는다.

# 바꾸면 안 되는 설계 결정
D-1~D-8(4장). 특히
- 서재 경로는 자리를 잡지 않는다. 저장값을 쓴다(D-2·D-3).
- 섹션 대기는 상태 자리가 `loading`이고 오프라인 멈춤이 아닐 때만이다(D-4).
- 여정은 준비·선택자만 고친다. 사례를 지우지 않는다(D-6).

# STEP 1 — 실패하는 테스트부터
1. T-1~T-4를 해당 파일에 "161 T-n …" 이름으로 더한다. 10장 "바꾸는 기존 assertion" 중 `libraryShareReuse.test.ts:38-42`의 재사용 칸도 바꾼다.
2. `npm test`로 새 행이 실패하는 것을 눈으로 확인한다. 새 함수가 없어 생기는 import 실패도 실패로 기록한다. 보존 행은 없다. **실패하지 않는 행이 있으면 멈추고 보고한다.**
3. T-5·T-6 사례와 T-7 줄을 더한다. 160에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 한 번 돌려 결과를 기록한다. D-6 여정 6개도 수정 전 결과를 기록한다(160 기록과 같으면 그 경로를 적어도 된다).

# STEP 2 — A. 히어로 줄 자리와 저장 제작진 (D-2·D-3)
1. `contentDetailView.ts`에 `ContentDetailHeroLine`·`contentDetailHeroLines`를 둔다(6장).
2. `GenreBadge.tsx`에 `GenreBadgeListPlaceholder`, `ContentDetailHero.tsx`에 `genresPlaceholder`·`crewPlaceholder`를 더한다. 읽기 도구 숨김 세 속성을 모두 준다.
3. `src/types/content.ts` `Content`에 `crew?: CrewMember[]`, `getContentById` 반환에 `crew: parseStoredCrew(…)`.
4. `[id].tsx`: 제작진 대체 순서(`:454`), `hasDetailTarget`·`heroLines` 계산, 히어로 속성 연결.
5. T-1·T-3(해당 부분)이 통과하는지 확인한다.

# STEP 3 — A. 섹션 대기 (D-4)
1. `contentDetailSectionsHeld`를 둔다(6장). 주석은 6장 문구.
2. `[id].tsx:585-588`을 6장대로 감싼다. `onLayout`(`setColumnsY`)은 섹션 묶음에 그대로 둔다.
3. T-2·T-3이 통과하는지 확인한다.

# STEP 4 — B. 공유 문구 (D-5)
1. `libraryShareReuse.ts`의 재사용 문구 4개를 D-5로 바꾸고 `LIBRARY_SHARE_PREPARING_COPY`를 더한다.
2. `library.tsx:449`가 상수를 쓴다.
3. T-4가 통과하는지 확인한다.

# STEP 5 — C. 여정 정리 (D-6)
1. D-6 표대로 6개 여정을 고친다. 카드 이름은 D-6 규칙의 글자로 만든다.
2. `manualCachedReadJourney`는 `src/constants/features.ts`의 글자에서 `MANUAL_CONTENT_ENABLED` 값을 읽어 건너뜀을 정한다(TS를 불러오지 않는다).
3. 고친 뒤 다른 이유로 깨지면 고치지 말고 단계·화면 캡처 경로를 보고한다.

# STEP 6 — 전체 확인
1. 아래 검증 명령을 돌린다.
2. 웹 export로 T-5~T-8과 영향 여정을 돈다: `contentLibraryAddJourney`, `libraryStatusReturnJourney`, `personLibraryReturnJourney`, `homeContinueWatchingJourney`, `seasonProgressJourney`, `libraryNavigationJourney`, `libraryShareSettingsJourney`, `episodeScreenJourney`, `savedPinReturnJourney`, `pinDraftRecoveryJourney`와 D-6 여정 6개.
   - 깨지는 줄은 10장 "섹션 대기와 기존 여정"대로만 고친다.
3. M-1~M-4를 확인한다(UI-13.3~13.5). 실제 계정은 10장 "수동 확인" 머리의 금지 목록을 지킨다. 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다.

# STEP 7 — 문서
- `docs/README.md`: 161 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
- `docs/00_work_chapters.md` 10장 표, CH0-31 아래에 한 행: `| CH0-32 | [161 작품 상세 첫 화면·공유 문구·실패 여정](161_detail_first_paint_share_copy_journey_fixes_spec.md) | 사람 요청(2026-12-08 160 검증 후속) | <결과>. CH0 종료 조건 2/4 유지 |`
- `docs/00_ui_style_rules.md`
  - UI-6.4 첫 하위 줄 끝에: "검색에서 연 작품 상세의 장르·제작진 줄처럼 버튼 위에 늦게 오는 줄은 자리를 먼저 잡고, 서재 조회가 끝나기 전에는 아래 섹션을 스켈레톤 한 묶음으로 둔다(`contentDetailHeroLines`·`contentDetailSectionsHeld`, docs/161)."
  - UI-6.4 둘째 하위 줄의 "작품·인물 정보의 수동 갱신 버튼"을 "작품·인물·시청 정보의 수동 갱신 버튼"으로.
  - UI-9 표에 행: "`contentDetailHeroLines`, `contentDetailSectionsHeld`, `GenreBadgeListPlaceholder` — 작품 상세 첫 화면 자리 잡기(docs/161)".
- `docs/11_screen_implementation_spec.md` SCR-006 상태 줄 끝에: "서재 조회 중에는 상태 자리를 비활성 버튼으로, 아래 섹션을 스켈레톤으로 두고, 검색 경로의 장르·제작진 줄은 상세가 오기 전에 자리를 잡는다(docs/160·161)."
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록(가이드 8장 형식, 다섯 줄 이내). M-1 이동 값, M-2 y 차이, T-8 결과를 넣는다.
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
- `npm test`에서 기존 테스트가 하나도 깨지지 않아야 한다(기준선은 시작할 때 기록한 수).
- 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 재사용한다.

# DEFINITION OF DONE
- [ ] T-1~T-4가 수정 전에 실패했고 수정 후 통과한다(실패 출력 보고)
- [ ] T-5·T-6이 수정 후 통과한다(수정 전 결과 보고)
- [ ] T-8: D-6 여정 6개가 10장 기대대로 통과·건너뜀이고 실패 0이다
- [ ] STEP 6 영향 여정과 기존 테스트가 모두 통과하고 전체 테스트 수가 기준선보다 줄지 않았다. "섹션 대기와 기존 여정"으로 고친 줄을 모두 보고했다
- [ ] typecheck 통과, lint 새 경고 0개
- [ ] 검색에서 연 작품 상세(1440)의 상태 버튼이 상세가 와도 움직이지 않는다(T-5, M-2)
- [ ] 서재 작품 상세를 새로고침해도 내 상태·버튼 줄이 움직이지 않고 아래 섹션이 한 번에 나온다(T-6, M-1)
- [ ] 공유 재사용·대기 문구가 D-5와 같다(T-4, T-7)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 웹·앱 수동 확인 표(M-1~M-5)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/contentDetailView.ts
src/utils/contentDetailView.test.ts
src/components/content/ContentDetailHero.tsx
src/components/GenreBadge.tsx
app/content/[id].tsx
src/services/library.ts
src/types/content.ts
src/utils/libraryShareReuse.ts
src/utils/libraryShareReuse.test.ts
app/(tabs)/library.tsx
scripts/convergenceGuard.test.ts
scripts/qa/contentLibraryAddJourney.cjs
scripts/qa/libraryShareSettingsJourney.cjs
scripts/qa/subscribedOttSettingsJourney.cjs
scripts/qa/providerSeasonDetailJourney.cjs
scripts/qa/earlyAiringProgressJourney.cjs
scripts/qa/watchStatusCountJourney.cjs
scripts/qa/mobileIntegratedJourney.cjs
scripts/qa/manualCachedReadJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/11_screen_implementation_spec.md
docs/development_next_steps.md
```
STEP 6 영향 여정 파일은 10장 "섹션 대기와 기존 여정"의 범위에서만 고칠 수 있다. 다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 154~160 커밋 여부, 기준선 통과 수
2. STEP 1 실패 출력: T-1~T-4 행마다 한 줄, T-5·T-6과 D-6 여정 6개의 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint`
4. T-5~T-8과 영향 여정의 수정 후 결과, "섹션 대기와 기존 여정"으로 고친 사례·줄 목록, D-6 여정에서 고친 줄 목록
5. UI-13.2 검사 결과
6. 수동 확인 표(웹 375·1440 / iOS)와 E-1~E-21 대응. M-1은 새로고침마다 이동 값 합과 버튼 줄 y 차이, M-2는 `보고 싶음` y 차이와 자리가 보인 시간
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안: A(작품 상세 첫 화면), B(공유 문구), C(여정 정리)와 문서. 160과 겹치는 파일(`app/content/[id].tsx`, `contentDetailView.ts`, `libraryShareReuse.ts`, `library.tsx`, `convergenceGuard.test.ts`, 여정)을 적는다. 커밋은 하지 않는다
9. 사람이 할 일: M-4(iOS), M-5(실제 계정 공유 문구), 160에서 남은 일(`resolve-person-names` 재배포, 160 M-3·M-5·M-7)

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.** 10장 "바꾸는 기존 assertion" 표와 "섹션 대기와 기존 여정"의 대기 한 줄만 예외다.
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
