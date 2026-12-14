# 164. 163 이후 구현 방향 점검 — 회차 줄 첫 위치, 오프라인 첫 조회 공통화, 검색 제출 안내, 포스터 형식 판별 축소

작성일: 2026-12-11
대상 브랜치 기준: `ch0-154-161` `48132d8` + 작업트리(163 구현, 12/10 시즌 선택·회차 줄·서재 장르, 12/11 검색 제출·오프라인 핀 목록, 포스터 재시도 초점)
선행 문서: [공통 UI](00_ui_style_rules.md) UI-6.4, [12 회차 진행](12_episode_progress_spec.md) 진행 카드 10번, [11 화면](11_screen_implementation_spec.md) SCR-004·SCR-009, [160](160_detail_status_poster_person_name_fixes_spec.md) 포스터·D-9, [163](163_detail_crew_line_pin_return_anchor_recent_journey_fixes_spec.md)
챕터: CH0 · 계획: CH0-35 · 계기: 사람 요청(2026-12-11 "구현의 방향이 맞는지 검증해주고 개선할점 명세서 작성해줘")

> 2026-12-11에 163 구현과 그 뒤 사람 요청 작업을 코드로 대조했다. 대상은 12/10 시즌 선택·회차 줄·서재 장르, 12/11 검색 제출·오프라인 핀 목록, `48132d8` 포스터 형식, 포스터 재시도 초점이다. 전체 테스트 2,502개·타입·린트가 통과했다. 린트 경고는 0이다(기존 `EpisodeProgressCard.tsx:74` 경고가 해소됐다).
> 163은 6장 계약과 같다. 그 뒤 작업도 대체로 같은 방향이다. 공통 함수(`hasComposingHangulJamo`·`moveFocusIfInside`·핀 목록 읽기 상태)를 다시 쓰고, 핀 탭의 조회 분기를 하나로 줄였다.
> 방향에서 벗어난 것은 넷이다. 회차 줄 흔들림을 없애면서 첫 위치에서 다음 회차가 가려졌다(F-1). 오프라인 첫 조회 규칙이 핀 이름 아래 흩어져 회차 화면에서 빠졌다(F-2·F-3). 자모 제출을 막으면서 이유를 알리지 않는다(F-4). 포스터 출처에 없는 SVG를 위해 해석기를 더했다(F-5).
> 실제 계정 화면은 이번에 보지 못했다. 브라우저 패널이 로그아웃 상태였고, 로그인은 대신하지 않는다. 발견은 코드 대조와 스타일 값 계산이다.

## 1. 문제 정의

| ID | 위치 | 증상 |
| --- | --- | --- |
| F-1 | 작품 상세 시청 진행 카드, 휴대폰 폭(375~430px) | 상세에 들어가면 저장한 회차 칩이 줄 오른쪽 끝에 붙고, 다음 회차가 가려진다. 7/12화를 저장했으면 375px에서 5·6·7화가 보이고 8화는 가려진다(계산). 12/10 변경 전에는 6·7·8화였다. 다음 회차를 기록하려면 화살표나 밀기가 한 번 더 든다. 시즌 줄도 같다 |
| F-2 | 회차 목록 화면(`/content/[id]/episodes`), 오프라인 | 시즌을 아직 읽지 않은 채 오프라인이면 `시즌 정보가 없어요`와 "아직 시즌 정보를 찾지 못했거나, 회차 정보가 없는 작품이에요."가 나온다. 작품에 대해 틀린 안내다. 시즌은 읽었지만 고른 시즌의 회차를 처음 읽는 중이면 스켈레톤이 끝나지 않는다. 12/11에 핀 탭에서 고친 결함과 같은 종류다. 홈 이어보기(157)가 바로 이 화면을 연다 |
| F-3 | 오프라인 첫 조회 규칙의 자리 | 같은 조건(`isPaused && data === undefined`)과 문구가 `pinListReadState.ts`에 핀 이름(`isInitialPinListReadPaused`·`PIN_LIST_OFFLINE_MESSAGE`)으로 있다. 홈·서재·작품 상세·핀 탭·작품별 핀이 이 핀 이름을 가져다 쓴다. 핀 상세는 같은 문구를 글자로 다시 적었다. 공통 읽기 복구 모듈(`readRetry.ts`)에도 같은 조건이 따로 있다. 새 화면이 규칙을 찾지 못해 F-2가 남았다 |
| F-4 | 검색, 직전 검색 결과가 있을 때 | 자모가 남은 입력(`다ㄴ`)에서 Enter나 `검색`을 누르면 아무 일도 일어나지 않는다. 안내도 없다. 아래에는 직전 검색(`가나`)의 결과나 결과 없음 안내가 그대로 있다. 12/11 정정으로 잘못된 요청과 기록은 없어졌다. 하지만 누른 결과를 알리지 않는다 |
| F-5 | 포스터 저장·공유 파일 형식 판별 | `48132d8`이 SVG 판별을 더했다. XML 선언·주석·DOCTYPE 내부 구문·UTF-16을 읽는 해석기 약 50줄이다. 포스터 주소는 TMDB·AniList·Kitsu·TVmaze에서만 온다. 이들은 SVG를 주지 않는다. 쓰이지 않는 코드가 유지 비용만 만든다 |

## 2. 근본 원인

**F-1**
- `visibleChoiceOffset`(`src/utils/episodeChoiceRail.ts:8-12`)은 가려진 선택 칩을 "보일 만큼만" 옮긴다. 오른쪽 밖에 있던 칩은 줄 오른쪽 끝에 붙는다.
- 12/10 변경 전 효과는 선택 칩 앞에 칩 하나를 두고 맞췄다(`selectedIndex * itemStride - itemStride`). 그래서 다음 칩이 보였다. 대신 칩을 누를 때마다 줄이 움직였다.
- 12/10 변경은 이 흔들림을 없앴다(이미 다 보이는 칩은 그대로). 맞는 방향이다. 다만 처음 보여 줄 때 다음 칩도 함께 보이게 하는 조건이 빠졌다.
- 진행 카드의 칩은 "N화까지 봄"이다. 다음 회차를 본 사용자가 누를 칩은 대개 N+1이다.
- 계산 근거:
  - 회차 칩 최소 폭은 52px, 간격은 8px다(`EpisodeProgressCard.tsx` `styles.episodeChoice`·`episodeChoices`).
  - 320px의 표시 폭은 158px다(12/10 작업 기록 실측). 줄 밖에 쓰이는 폭 162px를 375px에 적용하면 표시 폭은 약 213px다.
  - 12화 중 7화 저장: 지금은 스크롤 위치가 199px라 5·6·7화가 다 보인다. 12/10 전에는 300px라 6·7·8화였다.
  - 320px에서는 변경 전후 모두 6·7화가 다 보이고 8화는 일부만 보인다.

**F-2**
- `useSeasons`(`src/hooks/useLibrary.ts:63-70`)는 기본 네트워크 방식이다. 오프라인 첫 조회는 `isPaused: true`·`isLoading: false`·`data: undefined`다. `pinListReadState.test.ts`의 111 사례가 같은 값을 확인한다.
- `app/content/[id]/episodes.tsx:83`은 `seasons.isLoading`일 때만 스켈레톤을 그린다. 멈춘 조회는 `:85`의 빈 시즌 분기로 떨어진다(`selectLibraryProgressSeasons`가 빈 배열을 돌려준다).
- 회차 목록 안내(`:109-110`)는 `episodes.isPending`이면 스켈레톤이다. 멈춘 첫 조회도 `isPending`이라 스켈레톤이 끝나지 않는다.
- 같은 화면의 오류 분기(`:84`, `:111-112`)는 `ErrorState`(다시 시도)를 쓴다.

**F-3**
- `src/utils/pinListReadState.ts:1-6`의 두 이름을 쓰는 곳: `src/utils/contentDetailView.ts:7,121`, `app/(tabs)/index.tsx:29,70,121,160`, `app/(tabs)/library.tsx:79,844`, `app/(tabs)/pins.tsx:36,144,324`, `app/content/[id]/pins.tsx:20,39,80`.
- `app/pins/[id].tsx:79`는 같은 문구 "인터넷 연결을 확인한 뒤 다시 시도해 주세요."를 글자로 적었다.
- `src/utils/readRetry.ts:19-21` `needsReadRecovery`는 `isError || (isPaused && data === undefined)`다. 같은 조건을 따로 적었다.
- 새 화면은 읽기 복구 규칙을 `readRetry.ts`(160 D-9, 153 공통화)에서 찾는다. 오프라인 첫 조회 판정과 문구는 거기에 없다.

**F-4**
- 자모가 남으면 `runSearch`(`app/search.tsx:437`)와 최근 검색 누름(`:473`)이 그냥 돌아온다.
- 안내 "검색어 입력을 마치면 검색할 수 있어요."(`:1317`)는 `keywordSearchInputPhase`(`src/utils/searchScreenState.ts:30-34`)가 `composing`일 때만 나온다. 이 함수는 직전 요청이 두 글자 이상이면 늘 `null`이다.
- 그 조건은 입력하는 동안 안내가 음절마다 깜빡이지 않게 하려는 것이라 맞다. 다만 제출을 막을 때도 같은 조건으로 안내를 숨긴다.
- 여정 `composing-after-completed-search`(`scripts/qa/searchScreenJourney.cjs:117-160`)는 추가 요청 0건과 입력값만 확인한다. 안내는 확인하지 않는다.

**F-5**
- `src/utils/posterFileData.ts`의 SVG 관련 부분:
  - `:15` 확장자 `"image/svg+xml": "svg"`
  - `:28-30` 응답 헤더와 머리말을 함께 보는 판별
  - `:53-101` `hasSvgPreamble`·`svgRootInPrefix`
- 시험은 `src/utils/posterFile.test.ts:48-62`이다.
- 포스터 출처는 콘텐츠 제공처(`ExternalSource`: tmdb·anilist·kitsu·tvmaze·manual)다. 직접 등록(`user_manual_contents`)에는 포스터 열이 없다.
- 48132d8 이전에도 SVG는 받지 않았다(형식 확인 실패).

## 3. 재현 시나리오

1. 계산(F-1). `visibleChoiceOffset(0, 213, 499, 360, 52)`는 199다. 다 보이는 칩은 5·6·7화다(4화는 일부). `8화까지 봄`(420~472px)은 보이는 영역(199~412px) 밖이다.
2. 합성 웹(F-2). 회차 화면 여정의 픽스처로 오프라인(`context.setOffline(true)`)에서 회차 화면을 처음 연다. `시즌 정보가 없어요`가 보인다.
3. 합성 웹(F-4). `composing-after-completed-search`에서 `가나` 검색 뒤 `다ㄴ` 입력, Enter. 결과 없음 안내만 남고 입력 안내는 없다.

## 4. 설계 결정

### D-1. DB·서버·마이그레이션을 바꾸지 않는다
조회 방식(`networkMode`)도 바꾸지 않는다.

### D-2. 선택 칩을 처음 보여 줄 때 다음 칩까지 함께 보인다 (F-1)
- 이미 다 보이는 칩은 움직이지 않는다. 12/10의 "보이는 칩을 누르면 줄 그대로"를 지킨다.
- 가려졌거나 잘린 칩을 보여 줄 때만 다음 칩도 다 보이게 옮긴다. 둘이 한 폭에 들어가지 않으면(글자 확대) 선택 칩을 왼쪽 끝에 맞춘다.
- 다음 칩이 없으면(마지막 회차·시즌) 지금처럼 선택 칩만 보이게 옮긴다.
- 다음 칩 폭은 재지 않는다. 선택 칩 폭과 같다고 보고 간격(`spacing.sm`, 두 줄의 `gap`)을 더한다.
- 시즌 줄과 회차 줄 모두 같은 규칙이다.

### D-3. 오프라인 첫 조회 판정과 문구는 `readRetry.ts` 한 곳에 둔다. 회차 화면에 적용한다 (F-2·F-3)
- `readRetry.ts`에 `READ_OFFLINE_MESSAGE`와 `isUncachedReadPaused`를 둔다. `needsReadRecovery`는 `isUncachedReadPaused`를 쓴다.
- `pinListReadState.ts`의 `PIN_LIST_OFFLINE_MESSAGE`·`isInitialPinListReadPaused`는 지운다. 쓰는 곳은 새 이름으로 바꾼다. 조건·문구·화면 모양은 바꾸지 않는다.
- 핀 상세의 글자 문구도 `READ_OFFLINE_MESSAGE`로 바꾼다.
- 회차 화면:
  - 시즌 첫 조회가 오프라인으로 멈추면 빈 시즌 안내 대신 `ErrorState`(연결 문구, 다시 시도)를 그린다. 같은 화면 시즌 오류 분기와 같은 모양이다.
  - 회차 첫 조회가 멈추면 목록 자리 스켈레톤 대신 같은 `ErrorState`를 그린다.
  - 재연결하면 TanStack Query가 멈춘 조회를 다시 시작해 자동으로 그린다.

### D-4. 자모 때문에 제출을 막으면 입력 안내를 보인다 (F-4)
- Enter·`검색`·최근 검색 누름이 자모 때문에 막히면 막힌 입력값을 기억한다. 입력값이 그대로인 동안 "검색어 입력을 마치면 검색할 수 있어요."를 보인다.
- 입력이 바뀌면 안내는 저절로 사라진다(비교만 하고 지우지 않는다).
- 입력 단계(`keywordSearchInputPhase`)와 결과 없음 안내의 조건은 바꾸지 않는다. 직전 결과·결과 없음 안내는 지금처럼 남는다.
- 요청 0건·기록 0건(12/11)은 그대로다.

### D-5. 포스터 파일 형식 판별에서 SVG를 뺀다 (F-5)
- SVG 확장자, 헤더+머리말 판별, `hasSvgPreamble`·`svgRootInPrefix`를 지운다. 헤더는 SVG 판별에만 쓰였으므로 `posterMimeType`의 `header` 인자와 호출부 인자도 지운다.
- 실제 바이트 우선 판별(JPEG·PNG·GIF·WebP·BMP·TIFF·AVIF), HTML 응답 거부, 오류 문구는 그대로다.

### D-6. 바꾸지 않는 것
- 163 구현 전부.
- 12/10 회차 줄: 화살표 숨김·양 끝 비활성·폭 맞춤 이동(`choicePageOffset`), 보이는 칩 누름 시 줄 고정. 시즌 다시 누름 시 입력 유지. 서재 장르 해제.
- 12/11: 자모 제출의 요청·기록 0건, 핀 탭 오프라인 안내.
- 포스터: 공유 파일 재사용, 폴더 고르는 중 닫으면 취소, 다시 불러오기 초점.

## 5. 기각한 대안

| 대안 | 기각 이유 |
| --- | --- |
| 12/10 전처럼 선택 칩을 늘 둘째 자리에 맞춘다 | 칩을 누를 때마다 줄이 움직인다(12/10이 없앤 흔들림) |
| 선택 칩을 가운데에 맞춘다 | 같은 이유로 누를 때 움직인다 |
| 다음 칩을 ref로 따로 잰다 | 측정이 두 번(비동기)으로 늘어난다. 칩 최소 폭이 같아 어림으로 충분하다. 다음 칩이 더 넓으면 일부만 보이는 것은 받아들인다(E-7) |
| 회차 화면만 고치고 이름은 그대로 둔다 | 다음 화면이 또 핀 이름을 찾지 못한다(F-3) |
| `useSeasons`에 `networkMode: "always"` | 오프라인이면 오류로 끝나 재연결 자동 재개가 없다. 다른 읽기와 방식이 달라진다 |
| 오프라인 안내 모양을 전부 `ErrorState`로 통일 | 서재·홈은 영역 안 한 줄이 자리에 맞는다. 이번 결함과 관계없다 |
| 자모가 있으면 늘 입력 안내를 보인다 | 웹 입력기에서 음절마다 안내가 깜빡인다 |
| 자모를 떼고 검색한다 | 사용자의 뜻을 짐작한다 |
| SVG 판별을 남긴다 | 출처가 주지 않는 형식이다. 해석기 유지 비용만 남는다 |

## 6. 계약

### 회차 줄 위치 (`src/utils/episodeChoiceRail.ts`)

```ts
/** Keep a fully visible selection still. Otherwise reveal it and, when it fits, the following choice (docs/164 D-2). */
export function visibleChoiceOffset(
  offset: number, viewport: number, end: number, left: number, width: number, lookahead = 0
): number;
```

1. `right = left + width`, `clamp(x) = Math.max(0, Math.min(end, x))`.
2. `left >= offset && right <= offset + viewport`이면 `clamp(offset)`(지금과 같다).
3. `left < offset`이면 `clamp(left)`.
4. `ahead`는 `lookahead`가 유한하고 0보다 크면 그 값, 아니면 0이다. `want = right + ahead`.
5. `want - left > viewport`이면 `clamp(left)`, 아니면 `clamp(want - viewport)`.

기존 사례 넷(`episodeChoiceRail.test.ts:13-18`)은 바꾸지 않고 통과해야 한다.

### 줄 연결 (`src/components/content/EpisodeProgressCard.tsx`)
- `HorizontalChoiceRail`에 `hasNextChoice: boolean`을 더한다.
- `measureLayout` 콜백(`:463-467`)에서 `const lookahead = hasNextChoice ? width + spacing.sm : 0;`을 구해 `visibleChoiceOffset(offset, viewport, end, left, width, lookahead)`를 부른다. 효과 의존성(`:470`)에 `hasNextChoice`를 더한다.
- 시즌 줄(`:236-243`): 선택 시즌의 `seasons` 안 위치가 0 이상이고 마지막이 아니면 `true`.
- 회차 줄(`:271-278`): `choiceMode.numbers.indexOf(draftEpisodeNumber)`가 0 이상이고 마지막이 아니면 `true`.
- 다른 줄(화살표·이동·폭 판정)은 바꾸지 않는다.

### 읽기 복구 (`src/utils/readRetry.ts`)

```ts
export const READ_OFFLINE_MESSAGE = "인터넷 연결을 확인한 뒤 다시 시도해 주세요.";

/** A first read paused offline has no answer yet. It is not an empty result (docs/164 D-3). */
export function isUncachedReadPaused(query: { isPaused: boolean; data: unknown }): boolean {
  return query.isPaused && query.data === undefined;
}

export function needsReadRecovery(query: { isError: boolean; isPaused: boolean; data: unknown }): boolean {
  return query.isError || isUncachedReadPaused(query);
}
```

- `src/utils/pinListReadState.ts`에는 `shouldPreservePinListRetryFocus`만 남긴다.
- 이름만 바꾸는 곳: `contentDetailView.ts`, `app/(tabs)/index.tsx`, `app/(tabs)/library.tsx`, `app/(tabs)/pins.tsx`, `app/content/[id]/pins.tsx`. 조건식·문구·화면 모양은 그대로다.
- `app/pins/[id].tsx:79`: 글자 문구를 `READ_OFFLINE_MESSAGE`로. 조건(`pin.isPaused && !currentPin`)은 그대로다.

### 회차 화면 (`app/content/[id]/episodes.tsx`)

```tsx
if (seasons.isLoading) return /* 지금 그대로 */;
if (seasons.isError) return /* 지금 그대로 */;
if (isUncachedReadPaused(seasons)) {
  return <ScreenStateFrame><ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => seasons.refetch()} /></ScreenStateFrame>;
}
if (!selectableSeasons.length) return /* 지금 그대로 */;
// …
let listNotice = null;
if (isUncachedReadPaused(episodes)) {
  listNotice = <ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => retryRead(episodes)} />;
} else if (episodes.isPending) {
  /* 지금 그대로 */
} // 이하 그대로
```

### 검색 제출 안내 (`src/utils/searchScreenState.ts`, `app/search.tsx`)

```ts
/** A submit refused for unfinished jamo explains itself until the input changes (docs/164 D-4). */
export function isComposingSubmitBlocked(rawQuery: string, blockedQuery: string | null): boolean {
  const raw = rawQuery.trim();
  return blockedQuery !== null && blockedQuery.trim() === raw && raw.length >= 2 && hasComposingHangulJamo(raw);
}
```

- `app/search.tsx`:
  - `const [blockedComposingQuery, setBlockedComposingQuery] = useState<string | null>(null);`를 둔다.
  - `runSearch`(`:437`): 기존 조건에서 자모 검사만 떼어 낸다. 다른 조건을 통과한 뒤 자모가 있으면 `setBlockedComposingQuery(value)` 하고 돌아온다.
  - 최근 검색 누름(`:473`): 자모가 있으면 `setBlockedComposingQuery(historyQuery)` 하고 돌아온다.
  - 안내 자리(`:1315-1318`):
    - 보이는 조건은 `keywordInputPhase || composingSubmitBlocked`다.
    - 문구는 `keywordInputPhase === "composing" || composingSubmitBlocked`이면 지금의 "검색어 입력을 마치면 검색할 수 있어요."다. 아니면 "검색을 준비하고 있어요."다.
    - `composingSubmitBlocked = isComposingSubmitBlocked(query, blockedComposingQuery)`.
  - `keywordSearchInputPhase`와 `keywordEmptyReady`는 바꾸지 않는다.

### 포스터 형식 (`src/utils/posterFileData.ts`)
- `extensions`에서 `"image/svg+xml"` 줄을 지운다.
- `posterMimeType(bytes: Uint8Array)`로 바꾼다. `:28-30`, `hasSvgPreamble`, `svgRootInPrefix`를 지운다.
- 호출부(`:116`)는 `posterMimeType(new Uint8Array(buffer))`다.
- 나머지 판별 순서와 오류 문구는 그대로다.

## 7. 데이터 모델 / SQL

없음.

## 8. 화면 명세

| 화면 | 위치 | 지금 | 바뀐 뒤 |
| --- | --- | --- | --- |
| 작품 상세 진행 카드, 좁은 폭 | 회차 줄 첫 위치 | 저장 회차가 오른쪽 끝, 다음 회차 가려짐 | 저장 회차와 다음 회차가 함께 다 보임 |
| 같은 카드 | 시즌 줄 첫 위치 | 저장 시즌이 오른쪽 끝 | 저장 시즌과 다음 시즌 |
| 같은 카드 | 이미 보이는 칩 누름 | 줄 그대로 | 그대로 |
| 회차 목록, 오프라인·시즌 처음 읽기 | 화면 | `시즌 정보가 없어요` | 연결 안내와 `다시 시도`. 재연결하면 자동 표시 |
| 회차 목록, 오프라인·회차 처음 읽기 | 목록 자리 | 끝나지 않는 스켈레톤 | 연결 안내와 `다시 시도` |
| 검색, 직전 결과 있음 | 자모 남은 입력에서 Enter·`검색` | 반응 없음 | "검색어 입력을 마치면 검색할 수 있어요." 직전 결과는 그대로 |
| 포스터 확대 | SVG 응답 | (출처에 없음) | 형식 확인 실패 안내(48132d8 이전과 같음) |

## 9. 엣지 케이스

| ID | 상황 | 기대 | 확인 |
| --- | --- | --- | --- |
| E-1 | 저장 회차가 처음부터 다 보임(앞쪽 회차) | 움직이지 않음 | T-1 ②, T-2 |
| E-2 | 저장 회차가 마지막 회차 | 다음이 없어 지금처럼 오른쪽 끝 | T-1 ③ |
| E-3 | 저장 0화(선택 칩 없음) | 처음 위치(지금과 같음) | 기존 여정 |
| E-4 | 글자 확대로 칩 둘이 한 폭에 안 들어감 | 선택 칩을 왼쪽 끝에 | T-1 ④ |
| E-5 | 줄 끝 근처 | `end`에서 자름 | T-1 ⑤ |
| E-6 | `lookahead`가 NaN·음수 | 0으로 봄 | T-1 ⑥ |
| E-7 | 다음 칩이 선택 칩보다 넓음(시즌 번호 자릿수) | 다음 칩이 일부만 보일 수 있음. 받아들인다 | M-1 |
| E-8 | 화살표·밀기로 옮긴 뒤 보이는 칩을 누름 | 줄 그대로(지금과 같음) | 기존 480 여정 |
| E-9 | 다른 시즌을 고름 | 새 회차 줄에도 같은 규칙 | T-2 ③ |
| E-10 | 넓은 폭(넘치지 않음) | 화살표 없음·이동 없음(지금과 같음) | 기존 여정 |
| E-11 | 왼쪽 밖에 가려진 칩 | 선택 칩을 왼쪽 끝에(지금과 같음) | T-1 ⑦ |
| E-12 | 회차 화면, 시즌 첫 조회 오프라인 | 연결 안내·다시 시도. 재연결하면 시즌·회차 자동 | T-4 ① |
| E-13 | 오프라인 안내에서 다시 시도(아직 오프라인) | 안내 그대로, 추가 요청 0 | T-4 ① |
| E-14 | 시즌·회차를 읽은 뒤 오프라인 | 캐시 표시 그대로 | T-4 ② |
| E-15 | 시즌은 있고 고른 시즌의 회차 첫 조회 오프라인 | 목록 자리에 연결 안내(스켈레톤 아님) | T-4 ③ |
| E-16 | 온라인, 실제로 시즌이 없는 작품 | 지금처럼 `시즌 정보가 없어요` | T-4 ④ |
| E-17 | 홈·서재·작품 상세·핀 탭·작품별 핀·핀 상세의 오프라인 안내 | 문구·모양 그대로(이름만 바뀜) | T-3, 영향 여정 |
| E-18 | 검색: 자모 남은 채 Enter·`검색` | 안내. 요청 0건·기록 0건 그대로 | T-5 ①, T-6 |
| E-19 | 검색: 안내 뒤 한 글자 더 입력 | 안내 사라짐, 완성하면 검색 | T-5 ③, T-6 |
| E-20 | 검색: 최근 검색에서 자모 남은 검색어 누름 | 입력란에 채우고 안내 | T-6 |
| E-21 | 검색: 직전 요청 없이 자모 입력 | 지금처럼 입력 단계 안내 | 기존 132 사례 |
| E-22 | 검색: 한 글자 자모 | 지금처럼 두 글자 안내. 제출 안내는 없음 | T-5 ⑤ |
| E-23 | 포스터: JPEG·PNG·GIF·WebP·BMP·TIFF·AVIF | 판별 그대로 | 기존 시험 |
| E-24 | 포스터: 이미지 헤더의 HTML 오류 페이지 | 거부 그대로 | 기존 시험 |
| E-25 | 포스터: `image/svg+xml` SVG 본문 | 형식 확인 실패 | T-7 |

## 10. 테스트 표

| ID | 위치 | 내용 | 수정 전 |
| --- | --- | --- | --- |
| T-1 | `src/utils/episodeChoiceRail.test.ts` "164 T-1" | `visibleChoiceOffset` 여섯째 인자. ① `(0, 213, 499, 360, 52, 60)` → 259 ② `(199, 213, 499, 360, 52, 60)` → 199(다 보이면 그대로) ③ `(0, 213, 499, 660, 52, 0)` → 499 ④ `(0, 158, 900, 360, 104, 112)` → 360 ⑤ `(0, 213, 240, 360, 52, 60)` → 240 ⑥ `(0, 213, 499, 360, 52, NaN)`·`(…, -10)` → 199 ⑦ `(300, 213, 499, 240, 52, 60)` → 240 | ①④⑤ 실패 |
| T-2 | `scripts/qa/seasonProgressJourney.cjs` "164 rail entry shows the saved and next choice" | 375·390. ① 수동 저장 7/12화: 진입 뒤 `7화까지 봄`·`8화까지 봄` 두 칩이 줄 보이는 영역 안(±1px) ② 기존 20개 시즌 픽스처(저장 시즌 12), 390: `시즌 12`·`시즌 13` 둘 다 보임 ③ ①에서 시즌을 바꿨다 돌아옴: 같은 규칙. 처음 그릴 때부터 30ms 간격으로 첫 칩의 x를 적어 보고한다(13장) | ①② 다음 칩이 가려져 실패해야 한다 |
| T-3 | `src/utils/readRetry.test.ts` "164 T-3" | `isUncachedReadPaused`: (멈춤·undefined) true, (멈춤·[]) false, (안 멈춤·undefined) false. `READ_OFFLINE_MESSAGE` 값. 기존 "160 T-14" 표 그대로 통과. `pinListReadState.test.ts` 111 사례는 import만 새 이름(`./readRetry`)으로 바꾸고 assertion은 그대로 | import 실패 |
| T-4 | `scripts/qa/episodeScreenJourney.cjs` "164 offline first read" | 390. ① 시즌 첫 조회를 오프라인으로 연다: `시즌 정보가 없어요` 없음, 연결 문구와 `다시 시도`가 보임 → `다시 시도`(아직 오프라인): 추가 요청 0 → 재연결: 시즌 머리와 회차가 자동으로 보임 ② 온라인에서 읽은 뒤 오프라인으로 다시 들어옴: 캐시 표시 ③ 시즌만 읽고 다른 시즌 회차를 오프라인에서 처음 고름: 목록 자리에 연결 문구(스켈레톤 없음) → 재연결: 회차 ④ 온라인, 시즌 0개 작품: `시즌 정보가 없어요` | ①③ 실패해야 한다 |
| T-5 | `src/utils/searchScreenState.test.ts` "164 T-5" | `isComposingSubmitBlocked`: ① `("다ㄴ", "다ㄴ")` true ② `("  다ㄴ ", "다ㄴ")` true ③ `("다나", "다ㄴ")` false ④ `("다ㄴ", null)` false ⑤ `("ㄴ", "ㄴ")` false ⑥ `("다나", "다나")` false. 기존 `keywordSearchInputPhase` 사례 그대로 | import 실패 |
| T-6 | `scripts/qa/searchScreenJourney.cjs` `composing-after-completed-search` | 기존 assertion은 그대로 두고 더한다. Enter·`검색` 뒤 "검색어 입력을 마치면 검색할 수 있어요."가 보임. `다나` 입력 뒤 안내가 없음. 최근 검색 `예ㅈ` 누른 뒤 Enter에서 안내가 보임 | 첫 확인에서 실패해야 한다 |
| T-7 | `src/utils/posterFile.test.ts` | "recognizes the SVG root …"(`:48-62`)을 "164 T-7 rejects SVG posters"로 바꾼다. 같은 SVG 본문 셋(UTF-8·UTF-16 LE·BE)을 `image/svg+xml`로 주면 `/이미지 파일 형식/`으로 거부. HTML 거부 셋(`:58-61`)은 그대로 둔다 | 수용해서 실패 |
| T-8 | `scripts/convergenceGuard.test.ts` "164 T-8" | ① `src/`·`app/`(테스트 제외)에 `PIN_LIST_OFFLINE_MESSAGE`·`isInitialPinListReadPaused`가 없다 ② `app/` 아래 `.tsx`에 글자 "인터넷 연결을 확인한 뒤 다시 시도해 주세요."가 없다 ③ `episodes.tsx`에 `isUncachedReadPaused(seasons)`·`isUncachedReadPaused(episodes)` ④ `EpisodeProgressCard.tsx`에 `hasNextChoice=` 두 번 이상, `visibleChoiceOffset(offset, viewport, end, left, width, lookahead)` ⑤ `posterFileData.ts`에 `svg`(대소문자 무시)가 없다 ⑥ `app/search.tsx`에 `isComposingSubmitBlocked(` | 실패 |

**바꾸는 기존 assertion:** T-7의 SVG 수용 사례 하나뿐이다(D-5). 다른 기존 assertion을 바꿔야 하면 고치기 전에 멈추고 보고한다.

**영향 여정:** `seasonProgressJourney`, `episodeScreenJourney`, `searchScreenJourney`, `pinTabFiltersJourney`, `pinReadRecoveryJourney`, `homeContinueWatchingJourney`, `homeRecentPinsJourney`, `libraryNavigationJourney`, `providerSeasonDetailJourney`, `seasonReadTransitionJourney`. 전부 수정 후 통과해야 한다.

**수동 확인**

실제 계정에서는 읽기만 한다.
- 상태·진행·본 횟수·`저장`·빠른 버튼·회차 칩·체크·회차 줄 화살표를 누르지 않는다.
- `작품/인물/시청 정보 다시 불러오기`, 공유 만들기·중지·다시 보내기, 포스터 저장·공유, 구독 OTT 체크, 출연 카드를 누르지 않는다.
- 검색 탭과 추천 목록, 인물 탭·인물 상세는 열지 않는다(열면 기록이 쌓인다).

| ID | 환경 | 확인 |
| --- | --- | --- |
| M-1 | 웹 375, 실제 계정 | 저장 회차가 줄 가운데 뒤쪽인 작품을 서재 카드 주소로 연다. 아무것도 누르지 않고 진입 직후 다 보이는 칩 번호를 적는다. 저장 회차와 다음 회차가 둘 다 보여야 한다 |
| M-2 | 웹 390, 합성 | T-4 ①을 눈으로 본다. 문구, `다시 시도`, 재연결 뒤 자동 표시 |
| M-3 | 웹 390, 합성 | T-6을 눈으로 본다. 안내 위치와 직전 결과 유지 |
| M-4 | iOS 시뮬레이터 또는 실기(사람) | 진행 카드 첫 위치(글자 크게 포함). 비행기 모드로 회차 화면 처음 열기 |

## 11. 변경 파일 목록

| 파일 | 변경 |
| --- | --- |
| `src/utils/episodeChoiceRail.ts`, `.test.ts` | D-2, T-1 |
| `src/components/content/EpisodeProgressCard.tsx` | `hasNextChoice` 연결 |
| `src/utils/readRetry.ts`, `readRetry.test.ts` | D-3, T-3 |
| `src/utils/pinListReadState.ts`, `pinListReadState.test.ts` | 두 이름 제거, import 변경 |
| `src/utils/contentDetailView.ts` | 새 이름 |
| `app/(tabs)/index.tsx`, `app/(tabs)/library.tsx`, `app/(tabs)/pins.tsx`, `app/content/[id]/pins.tsx`, `app/pins/[id].tsx` | 새 이름·문구 상수 |
| `app/content/[id]/episodes.tsx` | 오프라인 첫 조회 분기 둘 |
| `src/utils/searchScreenState.ts`, `searchScreenState.test.ts` | D-4, T-5 |
| `app/search.tsx` | 막힌 제출 기억·안내 |
| `src/utils/posterFileData.ts`, `src/utils/posterFile.test.ts` | D-5, T-7 |
| `scripts/convergenceGuard.test.ts` | T-8 |
| `scripts/qa/seasonProgressJourney.cjs`, `episodeScreenJourney.cjs`, `searchScreenJourney.cjs` | T-2, T-4, T-6 |
| `docs/00_ui_style_rules.md`, `docs/11_screen_implementation_spec.md`, `docs/12_episode_progress_spec.md` | 규칙 문장 |
| `docs/README.md`, `docs/00_work_chapters.md`, `docs/development_next_steps.md` | 상태·작업 기록 |

## 12. 범위 밖

- 장르를 고른 채 그 장르 작품이 사라져도 선택지에 남기는 규칙이 네 곳에 따로 있다: `createPinGenreOptions`, `ContentSearchBar.tsx:182`, `library.tsx:195`, `LibraryFilterBottomSheet.tsx:51`. 지금은 네 화면 결과가 같아 이번에 합치지 않는다. 장르 필터를 새로 만들 때 함수 하나로 모은다.
- 오프라인 안내 모양 통일(서재·홈은 한 줄 글, 핀·회차는 `ErrorState`). 자리 성격이 다르다.
- `src/utils/authErrorMessage.ts:36`의 같은 문구. 로그인 오류 문구라 그대로 둔다.
- 0024 적용·`get-content-detail`·`add-to-library` 배포·`backfill-content-crew` 실행(사람 결정).
- iOS 확인(M-4, 사람).

## 13. 확실하지 않음

- F-1의 375px 표시 폭 213px는 320px 실측(158px)에서 줄 밖 폭을 옮겨 계산했다. T-2 ①이 수정 전에 실패하지 않으면 멈추고 보고한다.
- 화살표는 폭을 잰 뒤에 나타난다. 첫 그림에서 칩이 화살표 폭만큼 옆으로 움직이는지는 보지 못했다. T-2에서 첫 칩 x 기록만 보고한다. 고치지 않는다.
- F-2는 코드와 111 사례(멈춘 첫 조회의 `isLoading: false`)로 판단했다. T-4 ①③이 수정 전에 실패하지 않으면 멈추고 보고한다.
- 실제 입력기에서 자모가 남은 채 제출되는 빈도는 모른다(받침이 될 수 없는 자음 뒤 등). 안내 한 줄이라 빈도와 관계없이 넣는다.

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote(Expo·React Native Web·Supabase) 저장소에서 163 이후 작업의 방향을 바로잡는다. 정정 작업이다.
- A. 진행 카드 회차·시즌 줄: 처음 보여 줄 때 다음 칩까지(D-2)
- B. 오프라인 첫 조회: `readRetry.ts` 한 곳으로 모으고 회차 화면에 적용(D-3)
- C. 검색: 자모 때문에 막힌 제출에 입력 안내(D-4)
- D. 포스터 형식 판별: SVG 제거(D-5)

1장 F-1~F-5 표가 고칠 증상이다.

# READ FIRST
1. `docs/00_ui_style_rules.md`: 웹·앱 공통 UI 규칙. 토큰·44pt·`Alert` 금지·검증 절차는 이 문서를 따른다.
2. 이 명세서 1~13장 전부.
3. `docs/12_episode_progress_spec.md` 진행 카드 8~10번, `docs/11_screen_implementation_spec.md` SCR-004 인수 기준 6번·SCR-009.
4. A: `src/utils/episodeChoiceRail.ts`·`.test.ts`, `src/components/content/EpisodeProgressCard.tsx:230-300`·`:421-530`, `scripts/qa/seasonProgressJourney.cjs`의 12/10 회차 줄 사례.
5. B: `src/utils/readRetry.ts`, `src/utils/pinListReadState.ts`·`.test.ts`, `app/content/[id]/episodes.tsx:40-125`, 2장 F-3의 사용처, `scripts/qa/pinTabFiltersJourney.cjs`의 `uncached-tag-offline-…`(오프라인 여정 작성 방식).
6. C: `app/search.tsx:430-480`·`:1310-1320`, `src/utils/searchScreenState.ts:27-34`, `scripts/qa/searchScreenJourney.cjs:117-160`.
7. D: `src/utils/posterFileData.ts` 전체, `src/utils/posterFile.test.ts`.

# 시작 상태 (반드시 유지)
- 기준 브랜치 `ch0-154-161`. 시작할 때 HEAD와 작업트리(163·12/10·12/11 변경의 커밋 여부)를 기록한다.
- 시작할 때 통과 수를 기록한다(2026-12-11 기준 2,502). 린트 경고는 0이다.
- 163, 12/10, 12/11, 포스터 변경은 4장 D-6대로 그대로 둔다.

# 바꾸면 안 되는 설계 결정
D-1~D-6(4장). 특히 아래를 지킨다.
- 이미 다 보이는 칩은 움직이지 않는다. 화살표·이동 폭·폭 판정은 바꾸지 않는다(D-2).
- 오프라인 판정 조건·문구·기존 화면 모양은 바꾸지 않는다. 이름과 자리만 옮긴다. 조회 방식(`networkMode`)은 바꾸지 않는다(D-3).
- `keywordSearchInputPhase`·`keywordEmptyReady`·요청 0건·기록 0건은 그대로다(D-4).
- SVG 외 형식 판별과 오류 문구는 그대로다(D-5).
- DB·서버·Edge Function을 바꾸지 않는다(D-1).

# STEP 1 — 실패하는 테스트부터
1. T-1·T-3·T-5·T-7·T-8을 해당 파일에 "164 T-n …" 이름으로 더하거나 바꾼다.
2. `npm test`로 새 행이 실패하는 것을 눈으로 확인한다. 새 이름이 없어서 생기는 import 실패도 실패로 기록한다.
3. T-2·T-4·T-6 사례를 더한다. 163에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 돌리고 결과를 기록한다.
   - T-2 ①②, T-4 ①③, T-6 첫 확인은 반드시 실패해야 한다. 실패하지 않으면 멈추고 보고한다.

# STEP 2 — A. 회차·시즌 줄 (D-2)
1. `visibleChoiceOffset`을 6장 계약대로 바꾼다.
2. `HorizontalChoiceRail`에 `hasNextChoice`를 더하고 두 줄에서 넘긴다(6장 "줄 연결").
3. T-1·T-2·T-8 ④와 기존 회차 줄 여정이 통과하는지 확인한다.

# STEP 3 — B. 오프라인 첫 조회 (D-3)
1. `readRetry.ts`에 6장 "읽기 복구"를 둔다. `pinListReadState.ts`에서 두 이름을 지운다.
2. 2장 F-3의 사용처와 `app/pins/[id].tsx:79`를 새 이름으로 바꾼다.
3. `episodes.tsx`에 6장 "회차 화면"의 두 분기를 넣는다.
4. T-3·T-4·T-8 ①②③과 영향 여정 중 오프라인 사례(`pinTabFiltersJourney`·`pinReadRecoveryJourney`·홈 두 여정)가 통과하는지 확인한다.

# STEP 4 — C. 검색 제출 안내 (D-4)
1. `isComposingSubmitBlocked`를 둔다.
2. `app/search.tsx`를 6장 "검색 제출 안내"대로 바꾼다.
3. T-5·T-6·T-8 ⑥이 통과하는지 확인한다.

# STEP 5 — D. 포스터 형식 (D-5)
1. `posterFileData.ts`를 6장 "포스터 형식"대로 바꾼다.
2. T-7·T-8 ⑤와 기존 포스터 시험, `libraryNavigationJourney`의 포스터 사례가 통과하는지 확인한다.

# STEP 6 — 전체 확인
1. 아래 검증 명령을 돌린다.
2. 웹 export로 T-2·T-4·T-6과 10장 "영향 여정"을 돈다.
3. M-1~M-3을 확인한다(UI-13.3~13.5).
   - 실제 계정은 10장 "수동 확인" 머리의 금지 목록을 지킨다.
   - 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다.

# STEP 7 — 문서
- `docs/README.md`: 164 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
- `docs/00_work_chapters.md`: 10장 표에서 CH0-34 아래에 한 행을 더한다.
  `| CH0-35 | [164 회차 줄 첫 위치·오프라인 첫 조회·검색 제출 안내·포스터 형식](164_choice_rail_offline_read_search_hint_poster_format_fixes_spec.md) | 사람 요청(2026-12-11 163 이후 방향 점검) | <결과>. CH0 종료 조건 2/4 유지 |`
- `docs/00_ui_style_rules.md` UI-6.4 첫 문단에서 "**오류와 빈 상태를 같이 그리지 않는다**(`docs/31` U-10)." 바로 뒤에 넣는다: "캐시 없이 오프라인으로 멈춘 첫 조회(`isUncachedReadPaused`)는 빈 결과로 그리지 않고 연결 안내(`READ_OFFLINE_MESSAGE`, `src/utils/readRetry.ts`)를 쓴다(docs/164)."
- `docs/12_episode_progress_spec.md` 진행 카드 10번에서 "선택한 버튼이 잘리면 보일 만큼만 스크롤한다."를 바꾼다: "선택한 버튼이 이미 다 보이면 움직이지 않는다. 가려졌거나 잘렸으면 다음 버튼까지 다 보이게 스크롤한다. 다음 버튼이 없거나 둘이 한 폭에 들어가지 않으면 선택한 버튼만 보이게 한다(docs/164)."
- `docs/11_screen_implementation_spec.md`:
  - SCR-004 인수 기준 6번 끝에 넣는다: "막은 제출에는 ‘검색어 입력을 마치면 검색할 수 있어요.’를 입력이 바뀔 때까지 보인다(docs/164)."
  - SCR-009 인수 기준 끝에 7번을 더한다: "시즌이나 고른 시즌의 회차를 처음 읽는 중 오프라인이면 빈 안내나 끝나지 않는 스켈레톤 대신 연결 안내와 다시 시도를 보인다. 재연결하면 자동으로 불러온다(docs/164)."
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내). T-2 ①② 수정 전·후, T-4 결과, 첫 칩 x 기록 요약을 넣는다.
- 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-25 전부 처리한다. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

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
- [ ] T-1·T-3·T-5·T-7·T-8이 수정 전에 실패했고 수정 후 통과한다. 실패 출력을 보고했다
- [ ] T-2 ①②, T-4 ①③, T-6 첫 확인이 수정 전에 실패했고 수정 후 통과한다
- [ ] 영향 여정과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다
- [ ] typecheck 통과, lint 경고 0개
- [ ] 375px 진행 카드에서 저장 회차와 다음 회차가 함께 보인다(T-2, M-1)
- [ ] 회차 화면을 오프라인으로 처음 열면 연결 안내가 나오고, 재연결하면 자동으로 보인다(T-4)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 수동 확인 표(M-1~M-3)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/episodeChoiceRail.ts
src/utils/episodeChoiceRail.test.ts
src/components/content/EpisodeProgressCard.tsx
src/utils/readRetry.ts
src/utils/readRetry.test.ts
src/utils/pinListReadState.ts
src/utils/pinListReadState.test.ts
src/utils/contentDetailView.ts
app/(tabs)/index.tsx
app/(tabs)/library.tsx
app/(tabs)/pins.tsx
app/content/[id]/pins.tsx
app/pins/[id].tsx
app/content/[id]/episodes.tsx
src/utils/searchScreenState.ts
src/utils/searchScreenState.test.ts
app/search.tsx
src/utils/posterFileData.ts
src/utils/posterFile.test.ts
scripts/convergenceGuard.test.ts
scripts/qa/seasonProgressJourney.cjs
scripts/qa/episodeScreenJourney.cjs
scripts/qa/searchScreenJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/11_screen_implementation_spec.md
docs/12_episode_progress_spec.md
docs/development_next_steps.md
```
영향 여정이 깨지면 고치기 전에 이유를 보고한다. 다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 작업트리(163·12/10·12/11 변경의 커밋 여부), 기준선 통과 수
2. STEP 1 실패 출력: T-1·T-3·T-5·T-7·T-8 행마다 한 줄, T-2·T-4·T-6의 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint`
4. T-2·T-4·T-6과 영향 여정의 수정 후 결과. T-2 첫 칩 x 기록
5. UI-13.2 검사 결과
6. 수동 확인 표(M-1~M-3)와 E-1~E-25 대응
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안. 커밋은 하지 않는다.
   - A: 회차·시즌 줄(D-2)과 T-1·T-2
   - B: 오프라인 첫 조회(D-3)와 T-3·T-4
   - C: 검색 제출 안내(D-4)와 T-5·T-6
   - D: 포스터 형식(D-5)과 T-7
   - 문서
   - 여러 묶음이 함께 바꾸는 파일(`convergenceGuard.test.ts`)을 적는다
9. 사람이 할 일
   - M-4(iOS).
   - 0024 적용·`get-content-detail`·`add-to-library` 배포·`backfill-content-crew` 실행 결정.
   - 160~163에서 남은 일: `resolve-person-names` 재배포, 160 M-3·M-4·M-5·M-7, 161 M-4·M-5, 162 M-6, 163 M-4.

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.**
  - 예외는 T-7의 SVG 수용 사례를 거부로 바꾸는 것뿐이다.
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.
