# 155. 서재 범위 줄·표시 제목 정정, 화면 문구 해요체 통일, 검색 재시도 버튼 공통화

작성일: 2026-11-30
대상 브랜치 기준: main (`8513f75`) + 미커밋 154 작업트리. 154가 먼저 커밋돼 있어도 내용은 같다.
선행 문서: [공통 UI](00_ui_style_rules.md), [154 서재 범위·제목 검색](154_library_scope_title_search_fixes_spec.md), [153 구현 정리](153_implementation_convergence_fixes_spec.md), [87 검색 애니 중복](87_search_anime_duplicate_fixes_spec.md), [17 시즌 추적](17_season_library_tracking_spec.md)
챕터: CH0 · 계획: CH0-26 · 계기: 사람 요청(2026-11-30, 153·154 구현 검토에서 나온 개선 묶음)

## 1. 문제 정의

| ID | 사용자가 겪는 증상 |
|---|---|
| F-1 | 서재의 AniList 1기(12화)가 "작품 전체 · AniList"로 나온다. 같은 서재의 TMDB 전체(36화)도 "작품 전체 · TMDB"라 "작품 전체" 카드가 두 장이 된다. 제목과 숫자가 어긋나기도 한다. "시리즈 2기" 카드에 "시즌 3 · AniList"가 붙고, 제공처 내부 시즌 1로 등록한 "원펀맨 3기"에는 "시즌 1 · AniList"가 붙는다. |
| F-2 | 시즌 이름이 있는 TMDB 시즌 등록은 카드 제목에 시즌이 한 번 더 붙는다. 서비스가 만든 "The Final Season"이 카드에서 "The Final Season 시즌 4"가 되고, 그 아래 줄에도 "시즌 4 · TMDB"가 있다. |
| F-3 | 범위 줄이 모든 드라마·애니 카드에 붙는다. 한 번만 등록한 "더 글로리"에도 "작품 전체 · TMDB" 줄이 생겨 서재 카드가 전부 한 줄씩 길어진다. |
| F-4 | 서재를 열 때마다 `content_titles` 표를 함께 읽지만, 이 표를 채우는 코드가 저장소에 없다. 154 진단에서도 원펀맨 세 작품의 값이 비어 있었다. 이 읽기가 권한이나 관계 오류를 내면 서재 전체가 열리지 않는다. 대체 조회에도 같은 관계가 들어 있다. |
| F-5 | 화면 문구에 해요체와 합니다체가 섞여 있다. 같은 추천 영역에서 "새 추천을 불러오지 못했어요. 다시 시도해 주세요."(`app/search.tsx:675`) 다음에 "새 추천을 다시 불러오지 못했습니다."(`:761`)가 나온다. 2026-11-30 기준 `app/`·`src/` 문자열 207곳(64개 파일)이 합니다체다. |
| F-6 | 검색 화면의 재시도 버튼 9개가 세 가지 모양이다(작은 모서리·빨간 테두리 / 알약·파란 테두리 / 중간 모서리). 다음 페이지 재시도에는 접근성 이름이 없다. 153의 공통 버튼(`ReadRetryButton`)을 쓰지 않는다. |

## 2. 근본 원인

- **F-1**: `createLibraryRegistrationLabel`(`src/utils/seasonDisplay.ts:41-48`)이 모든 제공처의 `season_number`를 범위로 쓴다.
  - AniList·Kitsu 작품 하나는 늘 한 방영 단위(한 시즌·파트·특별편)다.
  - 그 행의 `season_number`는 작품 기수가 아니라 등록 경로에서 온 값이다.
    - 검색 관계 순번(`supabase/functions/search-content/adapters/anilist.ts:403`)
    - 상세에서 고른 제공처 내부 시즌(보통 1)
    - null(관계 없이 직접 찾은 작품)
  - 그래서 null을 "작품 전체"로, 순번을 "시즌 N"으로 읽으면 틀린다.
  - 검색 화면은 87에서 같은 이유로 표시 기수를 `animeReleaseLabel`(`supabase/functions/_shared/searchResultMerge.ts:229`)로 따로 만든다.
- **F-2**: 제목을 두 곳에서 만든다.
  - 서비스(`src/services/library.ts:533`)가 TMDB 시즌 이름까지 써서 표시 제목을 만든다.
  - 카드의 `createLibraryCardDisplay`(`seasonDisplay.ts:53`)가 시즌 이름 없이 한 번 더 만든다. 시즌 이름으로 바뀐 제목에는 시즌 표시가 없으므로 두 번째 호출이 " 시즌 N"을 붙인다.
  - 154의 반복 제거(`seasonDisplay.ts:24-32`)는 두 번 적용돼도 버티려고 넣은 것이다. 근거로 든 "옛 목록 캐시"는 없다. 이 앱은 Query 캐시를 저장하지 않는다(persister 없음).
  - AniList 행도 서비스에서 같은 규칙으로 합성된다. 그래서 제목에 기수 표시가 없으면 등록 번호가 제목에 붙는다("… 시즌 3", 내부 시즌이면 "… 시즌 1").
- **F-3**: 범위 줄을 카드가 행 하나만 보고 정한다. "같은 작품으로 보이는 다른 등록이 있는가"는 목록 전체를 봐야 알 수 있다.
- **F-4**: 154가 `LIBRARY_ITEM_SELECT`·`LIBRARY_ITEM_FALLBACK_SELECT`(`library.ts:80-86`)에 `content_titles(title)`를 넣었다.
  - 이 표는 `supabase/migrations/0001_initial_schema.sql:153`에서 "Phase 2에서 활성화"하기로 하고 만들었고, 그 뒤로 쓰는 코드가 없다.
  - 읽는 곳은 `bulk-register-netflix`·`similar-content`·`scripts/import-netflix-tmdb-bulk.ts`뿐이다.
- **F-5**: UI-6.5에 해요체 규칙은 있지만 막는 검사가 없다. 153은 문구 3곳만 고쳤다.
- **F-6**: 153의 범위는 화면별 "다시 불러오기" 13곳이었고, 검색 화면 하단과 인라인 오류의 재시도는 빠졌다. `ReadRetryButton`에는 비활성 조건(오프라인·화면 밖·다른 추천 작업 중)과 "처음부터 다시 찾기" 문구가 없어서 그대로 옮길 수도 없었다.

## 3. 재현 시나리오

1. 원펀맨을 4개로 등록한 계정으로 일반 서재를 목록·갤러리로 본다: TMDB 63926 전체, TMDB 63926 시즌 2, AniList 21087, AniList 153800(영문 "One-Punch Man Season 3", 시즌 3). 21087이 "작품 전체 · AniList"로 나온다(F-1).
2. 한 번만 등록한 드라마 카드에 범위 줄이 붙어 있다(F-3).
3. 시즌 이름이 있는 TMDB 시즌 등록이 있으면 카드 제목 끝에 " 시즌 N"이 한 번 더 붙어 있다(F-2). 그런 등록이 없으면 T-2 순수 테스트로 재현한다.
4. `rg -n "content_titles" src`를 실행하면 읽는 코드만 나온다. 웹 개발자 도구의 서재 조회 요청에 `content_titles`가 들어 있다(F-4).
5. 검색 탭에서 추천 새로고침을 성공·실패시키면 토스트 말투가 서로 다르다(F-5).
6. 검색 결과를 연 상태에서 네트워크를 끊고 다음 페이지를 불러오면, 재시도 버튼의 모양과 접근성 이름이 버튼마다 다르다(F-6).

## 4. 설계 결정

### D-1. 화면 표시와 검사만 바꾼다 (최우선)
- DB 쓰기·기록 병합·행 삭제·등록 범위나 ID 변경·외부 API·마이그레이션·Edge Function 변경·배포가 없다.
- 154의 검색 별칭 판정(`withLibrarySearchTitles`)과 87의 검색 병합은 바꾸지 않는다.
- 카드 수·정렬·필터·검색 결과·상세 이동 대상은 그대로다.

### D-2. 표시 제목은 서비스에서 한 번만 만든다
- 표시 제목은 `enrichLibraryMetadata`만 만든다. 카드는 `item.title_primary`를 그대로 쓴다.
- 규칙은 새 `createLibraryDisplayTitle(item, seasonName)`에 둔다.
  - **AniList·Kitsu**: 저장된 제목이 그 방영 단위의 이름이다. `season_number`가 있어도 합성하지 않는다.
  - **TMDB·TVmaze·직접 등록**: 17 D-5와 154의 `createSeasonDisplayTitle`을 유지한다. 뜻 있는 시즌 이름이 있으면 그 이름을 쓴다. 없으면 제목에 시즌·파트·특별편 표시가 없을 때만 "제목 시즌 N"을 만든다.
- 이제 두 번 적용하는 일이 없으므로 `seasonDisplay.ts:24-32`의 반복 제거와 그 주석을 지운다. 34-37행의 "이미 표시가 있으면 붙이지 않는다"는 남긴다.

### D-3. 같은 작품으로 보이는 등록이 서재에 2개 이상일 때만 범위 줄을 보인다
- 판정은 서비스가 전체 목록에서 한 번 한다. 154 D-4와 같은 자리, 즉 상태 선택 전이다.
- 새 `withLibraryRegistrationLabels(items)`가 각 행에 `registration_label: string | null`을 붙인다.
- "같은 작품으로 보인다"는 영화가 아닌 두 행이 **제목 키**를 하나 이상 공유한다는 뜻이다.
  - 제목 키는 행의 원래 `title_primary`·`title_original`·`search_titles`(154가 붙인 검색 별칭)마다 `normalizeTitleForMatch(parseAnimeTitle(제목).base)`로 만든다.
  - 2자 이상인 값만 쓴다.
- 결과는 이렇다.
  - 같은 작품의 전체 등록과 시즌 등록은 제목이 같아서 저절로 묶인다.
  - 영문으로 저장된 3기는 154 별칭("원펀맨")을 통해 한글 형제와 묶인다.
- 상태 필터 때문에 같은 묶음의 다른 카드가 화면에 없어도 범위 줄은 보인다. 기준이 전체 서재이기 때문이다.
- 표시 전용이다. 이 묶음으로 행을 합치거나 정렬·필터·검색·개수를 바꾸지 않는다.

### D-4. 범위 줄에는 제목과 어긋나지 않는 값만 쓴다

| 등록 | 범위 줄 |
|---|---|
| 영화(`content_type` movie) | 없음 |
| AniList | `animeReleaseLabel`의 공식 방영 단위(검색 카드와 같은 "3기"·"3기 파트 2") + ` · AniList`. 단위가 없으면 `AniList`만 |
| Kitsu | `Kitsu` |
| TMDB·TVmaze·직접 등록 | `작품 전체 · 제공처`(season_number null) 또는 `시즌 N · 제공처` |

- AniList·Kitsu에는 저장된 `season_number`도 "작품 전체"도 쓰지 않는다. 87·154 D-2와 같은 원칙이다. 공식 단위는 행의 원래 제목과 원제만으로 계산하고, 검색 별칭은 넘기지 않는다.
- 제공처 이름은 새 `formatProviderName(source)`(`src/utils/providerName.ts`) 한 곳에서 만든다(가이드 4장-8). `src/utils/recommendationPresentation.ts:255-261`의 `buildSourceLabel`도 이 함수를 쓴다.
- 검색 카드의 대문자 제공처 배지는 바꾸지 않는다.

원펀맨 실제 등록 4개 기준 기대 화면:

| 등록 | 카드 제목 | 범위 줄 |
|---|---|---|
| TMDB 63926 전체 | 원펀맨 | 작품 전체 · TMDB |
| TMDB 63926 시즌 2 | 서비스 제목 그대로 | 시즌 2 · TMDB |
| AniList 21087 (season null) | 저장된 제목 | AniList |
| AniList 153800 (season 3) | One-Punch Man Season 3 | 3기 · AniList |
| 한 번만 등록한 더 글로리 | 더 글로리 | 없음 |

### D-5. `content_titles` 읽기를 뺀다
- 두 select 문자열에서 `,content_titles(title)`를 지운다. `RawContentWithGenres.content_titles`(`library.ts:49`)와 `search_titles` 매핑 두 곳(`:135`, `:415`)도 지운다.
- `withLibrarySearchTitles`는 바꾸지 않는다. 입력에 `search_titles`가 있으면 계속 합친다.
- 별칭을 모아 저장하는 서버 작업은 새 데이터 수집이라 범위 밖이다. 백로그 후보로 보고만 한다.

### D-6. 화면 문구를 해요체로 바꾸고 검사로 막는다
- **대상**: `app/`·`src/`의 테스트가 아닌 `.ts`·`.tsx` 파일에 있는 문자열, 템플릿 조각, JSX 텍스트. `console.*` 호출 인자와 주석은 제외한다.
- **판정**: ㅂ받침 글자 다음에 "니다"나 "니까"가 오면 합니다체로 본다. 습니다·입니다·됩니다·합니다·갑니다·옵니다·줍니다 등이 해당한다. "십시오"도 합니다체다.
- **바꾸는 법**: 끝맺음만 바꾸고 뜻과 구두점은 유지한다(8장 표). 어색해서 단어까지 바꾼 문구는 보고한다.
- **예외**: 예외 목록은 두지 않는다. 바꾸면 안 된다고 판단한 문구가 있으면 바꾸지 말고 이유를 보고한다.
- **같이 바꿀 것**:
  - 그 문구를 비교하는 코드가 있으면 함께 바꾼다. 작성 시점에는 찾지 못했다.
  - 테스트 파일에서는 바꾼 문구를 기대값으로 쓰는 assertion만 같은 새 문구로 고친다.
- **바꾸지 않는 것**:
  - 테스트 입력 데이터(예: `src/utils/recommendationPresentation.test.ts:114`의 줄거리 예시).
  - Edge Function이 보내는 문구. 배포가 필요해 범위 밖이다.
- **검사**: 새 `scripts/copyToneGuard.test.ts`가 TypeScript 파서로 같은 범위를 읽어 0곳인지 확인한다.

### D-7. 검색 화면의 재시도는 `ReadRetryButton` 하나로 그린다
- **`getReadRetryCopy`에 `restart?: boolean`을 더한다.**

  | 경우 | 행동 문구 | 진행 중 문구 |
  |---|---|---|
  | `restart` | "처음부터 다시 찾기" | "다시 찾는 중…" |
  | 그 외 | "다시 불러오기" | "불러오는 중…" |

  접근성 이름은 `{subject} {행동 문구}`다.
- **`ReadRetryButton`에 `restart?: boolean`과 `disabled?: boolean`을 더한다.** 실제 비활성은 `disabled || (disableWhileFetching && isFetching)`이고, 비활성이면 투명도 0.5다.
- **검색 화면 9곳(8장 표 R-1~R-9)을 `compact`로 바꾼다.** 비활성 조건과 `onPress` 처리기는 지금 것을 그대로 옮기고, 새 비활성 조건은 더하지 않는다.
- **재시도가 아닌 버튼은 `ReadRetryButton`을 쓰지 않는다.**
  - "비슷한 작품 12개 더 보기"와 "일반 검색으로 보기"가 여기에 해당한다.
  - 옮기고 나면 `inlineRetryButton`·`inlineRetryText`(`app/search.tsx:2020-2032`)는 "일반 검색으로 보기"만 쓴다. 이름을 `inlineActionButton`·`inlineActionText`로 바꾼다.
  - 모양은 UI-1.3 알약과 토큰(`radius.pill`·`typography.label`·`colors.primary`·`colors.border`)으로 맞춘다.

> D-N을 바꿔야 한다고 판단되면 그 부분을 구현하지 말고 이유를 보고한다.

## 5. 기각한 대안

- **범위 줄을 모든 카드에 유지(154 방식)**: 한 번만 등록한 작품에서는 이 줄이 알려 주는 것이 없고, 서재 카드만 전부 길어진다.
- **AniList 저장 번호를 제목 기수와 같을 때만 표시**: 같을 때 보이는 값이 결국 제목 기수다. `animeReleaseLabel` 하나로 충분하고, 비교 코드만 늘어난다.
- **AniList의 기수 없는 제목을 "1기"로 표시**: 근거 없는 추정이라 154 D-2·87과 충돌한다.
- **`content_id`로만 묶기**: 제공처가 다른 같은 작품(TMDB 원펀맨과 AniList 원펀맨)을 묶지 못한다.
- **카드에서 묶음 계산**: 카드는 행 하나만 안다. 목록 전체를 넘기면 렌더할 때마다 다시 계산한다.
- **`content_titles`를 채우는 서버 작업 추가**: 새 데이터 수집이고 배포가 필요하다(가이드 6장).
- **`content_titles` 읽기 유지**: 값이 없는데도 서재 첫 조회가 그 표의 권한에 묶인다.
- **검색 재시도용 새 부품**: 153 부품에 prop 두 개를 더하면 된다.
- **정규식으로 줄 단위 톤 검사**: 주석과 `console`에서 오탐이 난다. 파서로 문자열만 본다.

## 6. 계약 (타입·판정 순서)

```ts
// src/utils/providerName.ts (새 파일)
export function formatProviderName(source: ExternalSource): string;
// tmdb "TMDB" · anilist "AniList" · kitsu "Kitsu" · tvmaze "TVmaze" · manual "직접 등록"

// src/types/library.ts — LibraryListItem에 추가
/** 표시 전용. 서비스가 상태 선택 전 전체 목록에서 붙인다. 없으면 범위 줄을 그리지 않는다. */
registration_label?: string | null;

// src/utils/seasonDisplay.ts
export function createSeasonDisplayTitle(baseTitle: string, seasonNumber: number | null | undefined, seasonName: string | null | undefined): string; // 시그니처 유지, 반복 제거만
export function createLibraryDisplayTitle(item: Pick<LibraryListItem, "title_primary" | "season_number" | "source_api">, seasonName: string | null | undefined): string;
export function createLibraryRegistrationLabel(item: Pick<LibraryListItem, "content_type" | "source_api" | "season_number" | "title_primary" | "title_original">): string | null;
export function withLibraryRegistrationLabels<T extends Pick<LibraryListItem, "content_type" | "source_api" | "season_number" | "title_primary" | "title_original" | "search_titles">>(items: readonly T[]): (T & { registration_label: string | null })[];
export function createLibraryCardDisplay(item: Pick<LibraryListItem, "title_primary" | "registration_label">): { title: string; registrationLabel: string | null; accessibilityTitle: string };
// title = item.title_primary · registrationLabel = item.registration_label ?? null
// accessibilityTitle = registrationLabel ? `${title}, ${registrationLabel}` : title

// src/utils/readRetry.ts
export function getReadRetryCopy(input: { subject: string; isFetching: boolean; compact?: boolean; restart?: boolean }): { accessibilityLabel: string; text: string };
```

**서재 판정 순서** (`enrichLibraryMetadata`)
1. `withLibrarySearchTitles(items)`를 적용한다(154 그대로).
2. `withLibraryRegistrationLabels(...)`를 적용한다. 원래 제목 기준이고, 전체 목록을 본다.
3. 행마다 `title_primary: createLibraryDisplayTitle(item, matchedSeason?.title ?? null)`로 제목을 만든다. 나머지 필드는 지금과 같다.
4. 그다음 `useLibrary` 상태 선택과 `filterLibraryItems`가 지금처럼 돈다.

**`withLibraryRegistrationLabels`**
- 입력 배열과 객체를 바꾸지 않는다. 행 수·순서·ID·제목·`season_number`·`search_titles`도 그대로다.
- 제목 키는 행마다 중복을 없앤다.
- 어떤 키를 가진 행이 2개 이상이면, 그 키를 가진 행 모두에 `createLibraryRegistrationLabel(item)`을 붙인다. 나머지 행은 null이다.

**`createLibraryRegistrationLabel` 판정 순서**
1. 영화면 null을 돌려준다.
2. anilist면 `animeReleaseLabel({ external_source: "anilist", content_type, title_primary, title_original })`를 계산한다. 값이 있으면 `값 · AniList`, 없으면 `AniList`다.
3. kitsu면 `Kitsu`다.
4. 그 밖에는 `(season_number == null ? "작품 전체" : "시즌 N") · formatProviderName(source_api)`이다.

## 7. 데이터 모델 / SQL

없음. 조회 관계를 하나 빼기만 하고 쓰기는 없다.

## 8. 화면 명세

**서재(목록·갤러리)**
- 카드 코드(`ContentCard.tsx`·`ContentGalleryCard.tsx`)는 바꾸지 않는다. 바뀌는 것은 `createLibraryCardDisplay`의 계약뿐이다.
- 범위 줄의 스타일과 위치는 154와 같다(메타 줄 아래 `typography.micro`). 범위 줄을 붙일지와 그 내용은 D-3·D-4가 정한다.

**검색 화면 재시도 버튼** (모두 `compact`. 화면 글자는 `getReadRetryCopy`의 짧은 문구)

| ID | 현재 위치 | 상황 | subject | restart | isFetching | disabled(지금 조건 그대로) | 접근성 이름 |
|---|---|---|---|---|---|---|---|
| R-1 | `:1021-1031` | 일부 작품 정보 미확인 | 작품 정보 | 아니오 | `search.isFetching` + `disableWhileFetching` | `!online \|\| !focused` | "검색어와 필터를 유지하고 작품 정보 다시 조회" → "작품 정보 다시 불러오기". `hint="검색어와 필터는 그대로 유지돼요"` |
| R-2 | `:776-779` (`renderRecommendationRestart`, `:773-781`) | 추천 재시작 필요 | 최신 추천 | 예 | `isRefreshing` | `recommendationActionsDisabled` | "최신 추천 처음부터 다시 찾기"(그대로) |
| R-3 | `:1279-1286` 새로고침 오류 | 새 추천 12개 실패 | 재시작이면 최신 추천, 아니면 새 추천 12개 | `recommendationRestartRequired` | `isRefreshing` | 없음 | "새 추천 12개 다시 시도" → "새 추천 12개 다시 불러오기" |
| R-4 | `:1292-1300` 빈 자리 오류 | 빈 추천 1개 실패 | 재시작이면 최신 추천, 아니면 빈 추천 자리 | `recommendationRestartRequired` | 재시작이면 `isRefreshing`, 아니면 `isRefilling` | `isRefilling` | "빈 추천 자리 다시 채우기" → "빈 추천 자리 다시 불러오기" |
| R-5 | `:1443-1445` | 비슷한 작품 재시작·추가 불가 | 비슷한 작품 | `similarSearch.restartRequired` | `similarSearch.isFetching` | `!focused \|\| !online \|\| !user` | 없음 → "비슷한 작품 처음부터 다시 찾기" 또는 "비슷한 작품 다시 불러오기" |
| R-6 | `:1450-1452` | 비슷한 작품 새로 찾기 실패 | 비슷한 작품 | 아니오 | `similarSearch.isFetching` | 같음 | 없음 → "비슷한 작품 다시 불러오기" |
| R-7 | `:1457-1459` | 다음 비슷한 작품 실패 | 다음 비슷한 작품 | 아니오 | `similarSearch.isFetchingNextPage` | 같음 | "다음 비슷한 작품 다시 시도" → "다음 비슷한 작품 다시 불러오기" |
| R-8 | `:1479-1481` | 다음 검색 결과 실패 | 다음 검색 결과 | 아니오 | `search.isFetchingNextPage` | 없음 | 없음 → "다음 검색 결과 다시 불러오기". 바로 위 문구(`:1478`)는 "다음 검색 결과를 불러오지 못했어요."로 바꾼다 |
| R-9 | `:1510-1514` | 다음 추천 실패 | 재시작이면 최신 추천, 아니면 다음 추천 | `recommendationRestartRequired` | 재시작이면 `isRefreshing`, 아니면 `isLoadingMore` | `recommendationActionsDisabled` | "다음 추천 다시 시도" → "다음 추천 다시 불러오기" |

- 버튼이 놓이는 자리는 지금과 같다(줄 안의 `inlineError`, 하단의 `loadMoreFooter`·`similarFooter`). 정렬이 어긋나면 `style`로만 맞춘다.
- 다음 셋은 `ReadRetryButton`이 아니다. 이 중 "일반 검색으로 보기"만 D-7대로 스타일 이름과 모양을 바꾼다.
  - "비슷한 작품 12개 더 보기"(`:1462`)
  - 필터 버튼(`recommendationFilterButton`)
  - "일반 검색으로 보기"(`:1111`)

**합니다체 → 해요체 바꾸기 예**

| 합니다체 | 해요체 |
|---|---|
| 없습니다 / 있습니다 / 않습니다 | 없어요 / 있어요 / 않아요 |
| 했습니다 / 못했습니다 / 초과했습니다 | 했어요 / 못했어요 / 초과했어요 |
| 됩니다 / 되었습니다 / 표시됩니다 / 삭제됩니다 | 돼요 / 됐어요 / 표시돼요 / 삭제돼요 |
| 합니다 / 필요합니다 / 시작합니다 / 이어야 합니다 | 해요 / 필요해요 / 시작해요 / 이어야 해요 |
| 입니다 (받침 있음 / 없음) | 이에요 / 예요 — "핀이에요", "중이에요", "필수예요", "12화예요" |
| 남깁니다 / 이어갑니다 / 찾습니다 / 줄입니다 | 남겨요 / 이어가요 / 찾아요 / 줄여요 |
| 불러옵니다 / 가져옵니다 / 보여줍니다 | 불러와요 / 가져와요 / 보여 줘요 |
| 걸립니다 / 사라집니다 / 채워집니다 | 걸려요 / 사라져요 / 채워져요 |
| 하십시오 | 해 주세요 |

- 마침표가 없는 제목이나 버튼 문구도 같은 방식으로 바꾼다(예: "핀을 찾을 수 없습니다" → "핀을 찾을 수 없어요").
- "~해 주세요"는 그대로 둔다.

## 9. 엣지 케이스

| ID | 상황 | 기대 동작 | 검증 |
|---|---|---|---|
| E-1 | AniList 첫 시즌(제목에 기수 없음, season null) | `AniList`만 보인다. "작품 전체"는 없다 | T-1, T-3 |
| E-2 | AniList 제목의 기수와 저장 번호가 다름("시리즈 2기"/3, "원펀맨 3기"/1) | 제목 기수만 보인다(`2기`·`3기`) | T-1 |
| E-3 | AniList 파트 | `3기 파트 2 · AniList`. 검색 카드와 같은 함수다 | T-1 |
| E-4 | Kitsu 등록 | `Kitsu` | T-1 |
| E-5 | 시즌 이름이 있는 TMDB 시즌 등록 | 카드 제목이 서비스 제목과 같다. 범위 줄은 `시즌 N · TMDB` | T-2 |
| E-6 | 기수 없는 AniList 제목 + 저장 번호 | 제목에 " 시즌 N"을 붙이지 않는다 | T-2 |
| E-7 | 같은 작품 등록이 1개 | 범위 줄 없음 | T-3 |
| E-8 | 같은 제목의 영화 1개와 시리즈 1개 | 둘 다 범위 줄 없음. 영화는 묶음에서 빠진다 | T-4 |
| E-9 | 서로 다른 작품이 같은 제목 | 둘 다 범위 줄이 보인다(비슷해 보이는 카드 구분) | T-4 |
| E-10 | 영문으로 저장된 후속기 + 한글 형제 | 154 별칭으로 묶인다. 별칭이 없으면 묶이지 않는다 | T-3, T-4 |
| E-11 | 상태 필터 때문에 묶음의 다른 카드가 화면에 없음 | 범위 줄은 그대로 보인다(전체 서재 기준) | T-3, M-1 |
| E-12 | 등록 하나를 삭제한 직후 | 남은 카드의 범위 줄은 다음 서재 조회 때 맞춰진다. 삭제가 캐시에 반영되는 동안 잠시 남을 수 있다 | M-1(관찰만, 삭제는 실행하지 않음) |
| E-13 | `content_titles` 제거 후 서재 검색 | "원펀맨"으로 영문 3기가 계속 검색된다(154 형제 별칭) | T-10 |
| E-14 | 오프라인·화면 밖·다른 추천 작업 중에 재시도 | 버튼이 비활성(`aria-disabled`)이고, 눌러도 요청이 나가지 않는다 | T-7, M-2 |
| E-15 | 재시작이 필요한 추천·비슷한 작품 | "처음부터 다시 찾기" 문구와 접근성 이름 | T-7, T-8 |
| E-16 | `console` 문구·주석·테스트 입력 데이터 | 톤 검사에서 빠지고, 바꾸지 않는다 | T-9 |
| E-17 | 해요체로 바꾼 한 줄 문구·버튼 | 잘리지 않는다 | M-3 |

## 10. 테스트 표

**모든 행을 테스트나 수동 확인으로 옮긴다. 줄이지 않는다.** 결과 숫자는 작업 기록에 남긴다.

| ID | 위치 | 입력 | 기대 | 수정 전 |
|---|---|---|---|---|
| T-1 | `src/utils/seasonDisplay.test.ts` | `createLibraryRegistrationLabel` 11건: TMDB null·2, TVmaze null, 직접 등록 1, AniList("One-Punch Man Season 3"·"ワンパンマン３"·3), AniList("원펀맨"·"ワンパンマン"·null), AniList("시리즈 2기"·null·3), AniList("원펀맨 3기"·null·1), AniList("One Punch Man Season 3 Part 2"·null·3), Kitsu 2, 영화(TMDB·AniList·직접 등록) | 순서대로 `작품 전체 · TMDB`, `시즌 2 · TMDB`, `작품 전체 · TVmaze`, `시즌 1 · 직접 등록`, `3기 · AniList`, `AniList`, `2기 · AniList`, `3기 · AniList`, `3기 파트 2 · AniList`, `Kitsu`, null | 실패(AniList 4건) |
| T-2 | 같은 파일 | `createLibraryDisplayTitle` 결과를 `createLibraryCardDisplay`에 넣는다. 입력 8건: TMDB("어떤 작품", 2, "별의 계승자"), TMDB("진격의 거인", 4, "The Final Season"), TMDB("VIVANT", 2, "시즌 2"), TMDB("원펀맨 2기", 2, null), TMDB("원펀맨", null, null), AniList("Kaguya-sama: Love is War - Ultra Romantic", 3), AniList("Series", 1), Kitsu("Series", 2) | 두 함수 모두 순서대로 "별의 계승자", "The Final Season", "VIVANT 시즌 2", "원펀맨 2기", "원펀맨"이고, AniList·Kitsu 3건은 원래 제목 그대로 | 실패(함수 없음. 현재 카드는 " 시즌 N"을 다시 붙인다) |
| T-3 | 같은 파일 | `withLibraryRegistrationLabels(withLibrarySearchTitles(rows))`. rows는 8행: 원펀맨 4행(3장 1번) + 더 글로리(kdrama TMDB) + 기생충(영화 TMDB) + "시리즈 2기"(AniList 3) + "시리즈"(AniList null) | 순서대로 `작품 전체 · TMDB`, `시즌 2 · TMDB`, `AniList`, `3기 · AniList`, null, null, `2기 · AniList`, `AniList`. 행 수·순서·ID·제목·season_number가 그대로고, 입력도 바뀌지 않는다 | 실패(함수 없음) |
| T-4 | 같은 파일 | 경계 4건: ① 같은 제목의 영화+시리즈 1개씩 ② 서로 다른 작품 "킹덤"(kdrama TMDB, anime AniList) ③ 1자 제목 두 행 ④ T-3 행들을 `search_titles` 없이 계산 | ① null·null ② 둘 다 범위 줄 ③ null·null ④ 153800만 null이 되고 나머지는 T-3과 같다 | 실패(함수 없음) |
| T-5 | `scripts/convergenceGuard.test.ts` | `src/services/library.ts`와 `app`·`src`의 테스트가 아닌 파일 | `content_titles` 0개. `createSeasonDisplayTitle(`·`createLibraryDisplayTitle(`는 `src/utils/seasonDisplay.ts`·`src/services/library.ts`에만 있다 | 실패 |
| T-6 | `src/utils/providerName.test.ts` + 같은 가드 | 제공처 5개, 그리고 `app`·`src`의 테스트가 아닌 파일에서 문자열 `"TVmaze"` | 6장 값. `"TVmaze"`는 `src/utils/providerName.ts`에만 있다 | 실패(파일 없음) |
| T-7 | `src/utils/readRetry.test.ts` | restart × compact/full × 대기/진행 4건 + 153 T-1~T-3 | compact는 `{ accessibilityLabel: "최신 추천 처음부터 다시 찾기", text: "처음부터 다시 찾기" }`, 진행 중이면 text가 "다시 찾는 중…". full은 "최신 추천 처음부터 다시 찾기"와 "최신 추천 다시 찾는 중…". 153 사례는 그대로 | 실패 |
| T-8 | `scripts/convergenceGuard.test.ts` | `app/search.tsx` 원문 | `<ReadRetryButton`이 9개다. `/["'>](?:다시 시도\|다시 찾기\|처음부터 다시 찾기\|1개 다시 불러오기)["'<]/`에 걸리는 곳과 `styles.inlineRetryButton`이 0개다 | 실패 |
| T-9 | `scripts/copyToneGuard.test.ts` | ① 판정 함수 표: "저장합니다"·"없습니다."·"남깁니다"·"표시됩니다"·"핀입니까?"·"확인하십시오"는 참, "저장해요"·"없어요."·"남겨요"·"없으니까"·"다시 시도해 주세요"는 거짓 ② D-6 범위 스캔 | ① 표 그대로 ② 0곳. 실패하면 메시지에 `파일:행: 문구` 목록을 모두 넣는다 | ②가 실패(207곳) |
| T-10 | 기존 테스트 | 154 T1~T7(`librarySearchTitles`·`libraryFilters`), 153 T-1~T-8, 기대 문구만 해요체로 고친 기존 테스트(예: `src/utils/continueTile.test.ts:29,58`) | 통과 | 통과 |
| M-1 | 실제 웹 8081, 폭 1440·375 | 서재 목록·갤러리에서 원펀맨 4장과 단독 카드를 보고, 상태 필터를 바꿔 본다 | D-4 기대 표대로 나온다. 단독 카드에는 범위 줄이 없고, 긴 제목이 잘리지 않는다 | 수동 |
| M-2 | 실제 웹 | 검색 화면에서 개발자 도구로 네트워크를 끊고 다음 검색 결과·다음 추천을 불러온다. 재시도 버튼의 모양, Tab/Enter 동작, 비활성을 본다 | 모두 같은 알약 모양이다. 접근성 이름은 8장 표와 같고, 오프라인이면 비활성이다 | 수동 |
| M-3 | 실제 웹 | 문구 표본: 온보딩, 검색 토스트, 서재 빈 상태, 공유 안내 | 해요체이고 잘리지 않는다 | 수동 |
| M-4 | iOS 세로(가능하면) | M-1~M-3 표본, 글자 1.3배 | 웹과 같다. 실행하지 못했으면 이유를 적는다 | 수동 |

**바꾸거나 지우는 기존 assertion**
D-2·D-4로 계약이 바뀐 것만 해당한다. 이 밖의 기존 assertion은 바꾸지 않는다.
- `seasonDisplay.test.ts:30-38`의 "removes a duplicated generated suffix…" 사례를 지운다. 반복 제거를 없앴으므로 T-2가 대신한다.
- 같은 파일 `:44`의 `"Series Season 3 Part 2 시즌 3"` 줄과 `:49`의 `"시리즈 2기 시즌 3"` 줄을 같은 이유로 지운다.
- 같은 파일 `:59`의 AniList null 기대값을 `"작품 전체 · AniList"`에서 `"AniList"`로 바꾼다.
- 같은 파일 `:69-76`의 카드 접근성 이름 사례를 새 계약(`registration_label`을 입력으로 받음)에 맞춘다.

## 11. 변경 파일 목록

| 파일 | 변경 |
|---|---|
| `src/utils/providerName.ts`·`.test.ts` | 새 파일(D-4) |
| `src/utils/seasonDisplay.ts`·`.test.ts` | D-2~D-4, 10장의 기존 assertion 정리 |
| `src/utils/recommendationPresentation.ts` | `buildSourceLabel`이 `formatProviderName`을 쓴다 |
| `src/types/library.ts` | `registration_label?` 추가 |
| `src/services/library.ts` | D-2 합성 함수 교체, D-3 호출 추가, D-5 관계 제거 |
| `src/utils/readRetry.ts`·`.test.ts`, `src/components/common/ReadRetryButton.tsx` | D-7 prop 두 개 |
| `app/search.tsx` | R-1~R-9, 스타일 이름·모양, `:1478` 문구, D-6 문구 |
| `scripts/convergenceGuard.test.ts` | T-5, T-6 가드, T-8 |
| `scripts/copyToneGuard.test.ts` | 새 파일(T-9) |
| D-6 대상 파일 | T-9 첫 실행이 보고한 파일만(2026-11-30 기준 64개) |
| 바꾼 문구를 기대값으로 쓰는 기존 테스트 | 기대 문구만 |
| `docs/README.md`·`docs/00_work_chapters.md`·`docs/04_architecture.md`·`docs/08_frontend_architecture.md`·`docs/00_ui_style_rules.md`·`docs/development_next_steps.md` | 14장 STEP 5 |

`ContentCard.tsx`·`ContentGalleryCard.tsx`·`librarySearchTitles.ts`·`libraryFilters.ts`·`supabase/functions/**`는 바꾸지 않는다.

## 12. 범위 밖

- **Edge Function 배포**: 추천 첫 카드가 11.8초 걸리는 주원인이다. 운영 `personalized-recommendations`(v26)가 로컬보다 오래됐다. 배포는 사람이 정한다.
- **서버 쪽 작업**: `content_titles`를 채우는 수집·저장, 서버 문구의 해요체 변경.
- **이전 명세의 판정**: 154 검색 별칭 판정, 87 검색 병합, 등록·진행 계산.
- **이번에 손대지 않는 버튼·배지**: 검색 카드의 대문자 제공처 배지, 필터 버튼 모양, "더 보기" 버튼, `ErrorState`의 "다시 시도" 버튼, 다른 화면의 재시도 버튼.
- **재시도 버튼이 사라질 때의 초점 이동**: 지금 동작을 유지한다.
- **기존 코드 정리**: `ContentCard`의 기존 글꼴 직접 지정 18줄, 호출처가 없는 `getLibraryStatusByExternalId`. 이 함수에서는 D-5 매핑만 지운다.
- 작업 중 새로 찾은 것은 작업 기록에 한 줄로만 남기고, 다음 명세를 스스로 만들지 않는다.

## 13. 확실하지 않음

- 운영 계정에 AniList 내부 시즌 1 등록이 실제로 있는지는 확인하지 않았다. 그 경우는 T-1·T-2가 고정한다.
- 해요체로 바꾸면서 단어까지 바꾼 문구는 뜻이 달라지지 않았는지 사람이 볼 수 있도록 보고 목록에 남긴다.
- iOS·Android 확인은 실행 환경에 따라 못 할 수 있다. 못 하면 이유를 기록한다.

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase) 리포의 구현 담당이다. 이번 작업은 **정정**이다. 154(아직 커밋 전일 수 있음)의 서재 표시를 바로잡고(F-1~F-4), 화면 문구를 해요체로 통일하고(F-5), 검색 화면 재시도 버튼을 153 공통 부품으로 모은다(F-6). F 표는 1장에 있다.

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙(UI-1.3·UI-4.1·UI-6.5·UI-9·UI-12.1·UI-13).
2. `docs/155_library_display_copy_retry_fixes_spec.md` — 이 명세 전체. D-1~D-7, 8장 R 표, 9장 E 표, 10장 T 표.
3. `docs/154_library_scope_title_search_fixes_spec.md` D-1~D-4, `docs/153_implementation_convergence_fixes_spec.md`(ReadRetryButton), `docs/87_search_anime_duplicate_fixes_spec.md`(표시 기수 원칙).
4. `docs/00_work_chapters.md` 4장-6(커밋은 사람이 한다)·4장-8(같은 일은 한 곳에서).
5. `AGENTS.md` — 테스트 규칙. **테스트 파일에서 React Native나 Supabase 모듈을 import하면 실행이 깨진다.**
6. `.agents/skills/scenenote-verify/SKILL.md` — 검증 절차.
7. 핵심 파일:
   - `src/utils/seasonDisplay.ts`
   - `src/services/library.ts:80-140`, `:462-545`
   - `supabase/functions/_shared/searchResultMerge.ts:215-236`
   - `src/utils/readRetry.ts`
   - `src/components/common/ReadRetryButton.tsx`
   - `app/search.tsx`(8장 표의 행)

# 시작 상태 (반드시 유지)
- `git status`, `git log -1`, 154가 커밋됐는지를 기록한다. 154가 아직 커밋 전이면 그 변경을 그대로 두고 그 위에서 작업한다. 다른 작업자의 변경을 되돌리지 않는다.
- 기준선을 기록한다. 작성 시점에는 `npm test` 2,383개 통과·0 실패, typecheck 통과, lint 경고 1개(기존 `src/components/content/EpisodeProgressCard.tsx:74`)였다.
- 154 T1~T7과 153 T-1~T-8은 끝까지 통과해야 한다.

# 바꾸면 안 되는 설계 결정
- **D-1 (최우선).** DB 쓰기·병합·삭제·등록 범위 변경·외부 API·Edge Function 변경을 하지 않는다. 어기면 사용자 기록이 섞인다.
- **D-4.** AniList·Kitsu 범위 줄에 저장된 `season_number`나 "작품 전체"를 쓰지 않는다. 어기면 F-1이 다시 생긴다.
- **D-2.** 카드에서 제목을 다시 합성하지 않는다. 어기면 F-2가 다시 생긴다.
- **D-3.** 범위 줄은 상태 선택 전에 전체 목록에서만 판정한다.
- `withLibrarySearchTitles`·`parseAnimeTitle`·`animeReleaseLabel`·`normalizeTitleForMatch`는 호출만 하고 **바꾸지 않는다.**
- `ContentCard.tsx`·`ContentGalleryCard.tsx`는 **바꾸지 않는다.**
- 기존 `ReadRetryButton` 13곳의 동작과 문구는 그대로 둔다. 새 prop은 모두 선택값이다.

# STEP 1 — 실패하는 테스트부터
1. T-1~T-9를 10장 표대로 쓴다.
   - T-5, T-6의 가드 부분, T-8은 `scripts/convergenceGuard.test.ts`에 "155 T-n" 이름으로 추가한다.
   - T-9는 새 `scripts/copyToneGuard.test.ts`에 둔다.
2. 10장 "바꾸거나 지우는 기존 assertion"을 적용한다. 그 밖의 기존 assertion은 건드리지 않는다.
3. `copyToneGuard`를 다음과 같이 구현한다.
   - `import ts from "typescript"`로 가져와 `ts.createSourceFile`을 만든다. `.tsx` 파일이면 `ScriptKind.TSX`를 쓴다.
   - `StringLiteral`·`NoSubstitutionTemplateLiteral`·`TemplateHead`/`Middle`/`Tail`·`JsxText`를 검사하고, `console.*` 호출 아래는 건너뛴다.
   - 판정: `/([가-힣])니(?:다|까)/u`에 걸린 앞 글자의 받침이 ㅂ(`(code - 0xAC00) % 28 === 17`)이면 합니다체다. `십시오`도 합니다체다.
   - 대상은 `app`·`src`의 `.ts`·`.tsx` 중 이름에 `.test.`가 없는 파일이다.
4. `npm test`를 돌려 T-1~T-9가 실패하는 것을 눈으로 확인한다. T-9 ②는 약 207곳이 나와야 한다. **실패하지 않는 행이 있으면 시나리오를 잘못 짚은 것이니 멈추고 보고한다.**

# STEP 2 — 서재 표시 (D-2~D-5)
1. `src/utils/providerName.ts`에 `formatProviderName`을 만든다. `seasonDisplay.ts`의 제공처 객체와 `recommendationPresentation.ts:255-261` `buildSourceLabel`의 본문을 이 함수로 바꾼다. `buildSourceLabel`이 돌려주는 값은 그대로다.
2. `seasonDisplay.ts`를 고친다.
   - 24-32행의 반복 제거와 그 주석을 지운다.
   - `createLibraryDisplayTitle`·`withLibraryRegistrationLabels`를 6장 계약대로 만든다.
   - `createLibraryRegistrationLabel`을 6장 판정 순서대로 바꾼다.
   - `createLibraryCardDisplay`가 `registration_label`을 읽게 한다.
3. `src/types/library.ts`에 `registration_label?: string | null`을 6장 주석과 함께 더한다.
4. `src/services/library.ts`를 고친다.
   - 80-86행 select 두 개에서 `,content_titles(title)`를 지운다. 49행 타입 필드와 135·415행의 `search_titles` 매핑도 지운다.
   - 522-533행을 6장 "서재 판정 순서"대로 바꾼다: `withLibraryRegistrationLabels(withLibrarySearchTitles(items)).map(...)`, 그리고 `title_primary: createLibraryDisplayTitle(item, matchedSeason?.title ?? null)`.
   - 그 자리 주석: `// Labels and aliases use raw titles of the full list, before display titles and status selection (docs/155 D-3).`
5. T-1~T-6과 T-10이 통과하는지 확인한다.

# STEP 3 — 검색 재시도 버튼 (D-7)
1. `getReadRetryCopy`에 `restart`를, `ReadRetryButton`에 `restart`·`disabled`를 더한다. 비활성 스타일은 `opacity: 0.5`다. `exactOptionalPropertyTypes`가 켜져 있으니 선택 prop은 값이 있을 때만 넘긴다.
2. `app/search.tsx`의 R-1~R-9를 8장 표대로 `<ReadRetryButton compact … />`로 바꾸고, R-8 바로 위 문구도 바꾼다.
3. `inlineRetryButton`·`inlineRetryText`를 `inlineActionButton`·`inlineActionText`로 이름을 바꾸고 D-7 스타일로 맞춘다. 이 스타일은 `:1111` 한 곳만 쓴다. 쓰이지 않게 된 스타일이 있으면 지운다.
4. T-7과 T-8이 통과하는지 확인한다.

# STEP 4 — 문구 톤 (D-6)
1. T-9 ②가 낸 실패 목록(파일·행·문구)을 보고용으로 기록한다.
2. 8장 표대로 끝맺음을 바꾼다. 바꾸기 전에 각 문구를 `rg -F`로 찾아, 그 문구를 비교하는 코드나 기대값으로 쓰는 테스트가 있으면 함께 바꾼다.
3. 테스트 입력 데이터, `console` 문구, 주석은 바꾸지 않는다.
4. T-9가 0곳이고 전체 테스트가 통과하는지 확인한다.

# STEP 5 — 문서
- `docs/README.md`
  - 155 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다.
  - 154 행 끝에 "범위 줄 표시와 `content_titles` 읽기는 155가 대체"를 한 줄 더한다.
- `docs/00_work_chapters.md` 10장 표에 한 행을 더한다: `| CH0-26 | [155 서재 범위 줄·문구 톤·검색 재시도](155_library_display_copy_retry_fixes_spec.md) | 사람 요청(2026-11-30 153·154 검토 개선 묶음) | <결과> |`
- `docs/04_architecture.md`의 154 행과 `docs/08_frontend_architecture.md`의 154 문단을 고친다.
  - `content_titles` 읽기를 지웠다.
  - 같은 작품 등록이 2개 이상이면 `withLibraryRegistrationLabels`가 범위 줄을 붙인다.
  - 표시 제목은 서비스 한 곳에서 만든다.
- `docs/00_ui_style_rules.md`
  - UI-6.5 끝에 한 문장을 더한다: "합니다체(ㅂ니다·십시오)는 `npm test`의 `copyToneGuard`가 `app/`·`src/` 문자열에서 막는다(docs/155)."
  - UI-9 `ReadRetryButton` 행에 "처음부터 다시 찾기(`restart`)·비활성(`disabled`)"을 더하고, `formatProviderName` 행(`src/utils/providerName.ts`, 제공처 표시 이름)을 새로 만든다.
- `docs/development_next_steps.md`에 작업 기록을 소개 문단 바로 아래, 맨 위에 쓴다.
- 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-17 전부. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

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
- 새로 만들거나 바꾼 스타일(`ReadRetryButton.tsx`, `search.tsx`의 `inlineActionButton`·`inlineActionText`)에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 재사용한다.

# DEFINITION OF DONE
- [ ] T-1~T-9가 수정 전에 실패했고 수정 후 통과한다(실패 출력 보고)
- [ ] T-10과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다(지운 사례는 10장 목록뿐)
- [ ] typecheck가 통과하고 lint 새 경고가 0개다
- [ ] `copyToneGuard`가 0곳이고 예외 목록이 없다(예외가 필요했다면 바꾸지 않고 보고했다)
- [ ] `app/search.tsx`의 재시도 9곳이 `ReadRetryButton`이고, 접근성 이름이 8장 표와 같다
- [ ] 실제 웹에서 원펀맨 4장이 D-4 기대 표대로 나오고, 단독 카드에는 범위 줄이 없고, 154 검색이 그대로 된다
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(새로 만들거나 바꾼 스타일)
- [ ] 웹·앱 수동 확인 표(M-1~M-4)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/providerName.ts (새 파일)
src/utils/providerName.test.ts (새 파일)
src/utils/seasonDisplay.ts
src/utils/seasonDisplay.test.ts
src/utils/recommendationPresentation.ts
src/types/library.ts
src/services/library.ts
src/utils/readRetry.ts
src/utils/readRetry.test.ts
src/components/common/ReadRetryButton.tsx
app/search.tsx
scripts/convergenceGuard.test.ts
scripts/copyToneGuard.test.ts (새 파일)
D-6 대상: T-9 첫 실행이 보고한 파일, 그리고 바꾼 문구를 기대값으로 쓰는 기존 테스트 파일
docs/README.md
docs/00_work_chapters.md
docs/04_architecture.md
docs/08_frontend_architecture.md
docs/00_ui_style_rules.md
docs/development_next_steps.md
```
다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 154 커밋 여부, 기준선 통과 수
2. STEP 1 실패 출력: T-1~T-9 행마다 한 줄, T-9는 곳 수
3. 바꾸거나 지운 기존 assertion(10장 목록과 대조)
4. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint` 결과
5. 문구: 바꾼 파일 수와 곳 수, 끝맺음 말고 단어까지 바꾼 문구 목록, 바꾸지 않은 예외와 그 이유
6. UI-13.2 검사 결과
7. 수동 확인 표(웹 1440·375 / iOS)와 E-1~E-17 대응
8. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
9. 커밋 묶음 제안: 경로 목록과 제목 예시.
   - 154가 아직 커밋 전이면 154와 155의 서재 표시 변경을 한 묶음으로 제안한다.
   - 파일이 겹치는 묶음은 합쳐서 제안한다.
   - 커밋은 하지 않는다.
10. 사람이 할 일. 이번 변경은 앱 코드만이라 배포할 것이 없다. 기존 Edge Function 배포는 별도 결정이다.

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다. 배포는 사람이 한다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.** 기존 assertion은 10장 목록에 있는 것만 바꾼다.
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다. 톤 검사의 `typescript` import는 허용한다.
