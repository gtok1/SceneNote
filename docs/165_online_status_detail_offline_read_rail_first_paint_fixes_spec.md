# 165. 164 검증 후속 — 앱 연결 상태 한 곳에서 알리기, 작품·인물 상세 오프라인 첫 조회, 회차 줄 첫 그림

작성일: 2026-12-11
대상 브랜치 기준: `ch0-154-161` `48132d8` + 작업트리(163·12/10·12/11·포스터 재시도 초점·164 구현, 모두 미커밋)
선행 문서: [공통 UI](00_ui_style_rules.md) UI-6.4, [164](164_choice_rail_offline_read_search_hint_poster_format_fixes_spec.md) D-2·D-3, [12 회차 진행](12_episode_progress_spec.md) 진행 카드 10번, [11 화면](11_screen_implementation_spec.md) SCR-006, [89 오프라인 저장](89_offline_save_trap_fixes_spec.md)
챕터: CH0 · 계획: CH0-36 · 계기: 사람 요청(2026-12-11 "검증하고 개선사항 작성해줘")

> 2026-12-11에 164 구현을 검증했다. 전체 테스트 2,506개·타입·린트(경고 0)가 통과했다. 픽스처 환경 웹 export를 새로 만들어 `seasonProgress`·`episodeScreen`·`searchScreen` 여정 59개를 다시 돌렸고 모두 통과했다.
> 164는 6장 계약과 같다. 375·390px 진행 카드는 저장 회차와 다음 회차(6·7·8화)를 함께 보인다. 회차 화면 오프라인 안내, 자모 제출 안내, 포스터 SVG 거부도 계약대로다. 바뀐 기존 assertion은 T-7 SVG 사례 하나다.
> 고칠 것은 넷이다. 앱(iOS·Android)에서 연결 상태를 조회에 알리는 코드가 검색 화면 안에만 있다(G-1). 작품·인물 상세는 캐시 없는 오프라인 첫 조회를 "찾을 수 없어요"로 그린다(G-2, 작품 상세는 합성 웹에서 재현). 회차 줄은 첫 그림에서 1화부터 보였다가 31ms 뒤 자리로 뛴다(G-3, 164 구현 기록과 이번 재실행이 같다). 시험 파일이 164에서 없앤 이름을 별칭으로 남겼다(G-4).
> 실제 계정 화면은 이번에도 보지 못했다. 로컬 8081이 로그아웃 상태였고(164 M-1 기록과 같음), 로그인은 대신하지 않는다.

## 1. 문제 정의

| ID | 위치 | 증상 |
| --- | --- | --- |
| G-1 | 앱(iOS·Android)의 모든 조회 | 연결 상태를 TanStack Query에 알리는 코드가 검색 화면 훅(`useNetworkOnline`) 안에만 있다. 검색 화면을 연 적이 없으면 오프라인 조회가 멈추지 않고 실패한다. 그래서 164의 연결 안내 대신 "…불러오지 못했어요"가 나오고, 재연결해도 저절로 다시 읽지 않는다. 검색 화면이 오프라인에서 사라지면 마지막 값(오프라인)이 남는다. 그러면 재연결 뒤에도 조회가 멈춘 채 남을 수 있다(13장) |
| G-2 | 작품 상세 `/content/[id]`, 인물 상세 `/people/[id]` | 캐시 없이 오프라인으로 열면 "콘텐츠를 찾을 수 없어요"나 "인물 정보를 찾을 수 없어요"(`뒤로 가기`)가 나온다. 다시 시도가 없다. 있는 작품을 없다고 말한다. 재연결하면 저절로 화면이 바뀐다. UI-6.4(164)가 막은 모양이다 |
| G-3 | 작품 상세 진행 카드 회차·시즌 줄 | 첫 그림에서 1화(시즌 1)부터 화살표 없이 보인다. 31~32ms 뒤 저장 회차 자리로 뛰며 화살표가 나온다. 첫 칩 x: 회차 375px 33→−178, 390px 33→−163, 시즌 390px 33→−591 |
| G-4 | `src/utils/pinListReadState.test.ts:6` | `isUncachedReadPaused as isInitialPinListReadPaused`로 164에서 없앤 이름을 별칭으로 남겼다. 164 T-8 ①은 시험 파일을 보지 않아 통과했다 |

## 2. 근본 원인

### G-1 앱 연결 상태

- TanStack Query v5 `onlineManager`는 `window.addEventListener`가 있을 때만 브라우저 online/offline 이벤트를 듣는다(`node_modules/@tanstack/query-core/build/modern/onlineManager.js:10`, 5.100.8). React Native에는 이 함수가 없다. 그래서 앱은 처음 값 `true`에 머문다.
- 앱의 연결 감지는 `src/hooks/useNetworkOnline.ts:10-19`가 `expo-network`로 `onlineManager.setOnline`을 부르는 것뿐이다. 이 훅은 `app/search.tsx:100`에서만 쓴다(2026-09-10 `5436e2f`부터). 화면이 사라지면 구독을 끊고, 마지막 값은 그대로 남는다.
- 검색 탭은 한 번 열면 탭이 살아 있는 동안 남는다. 그래서 검색 탭을 연 뒤에는 웹과 같다. 앱의 오프라인 동작이 "검색 탭을 열었는지"에 달려 있다.
- 웹은 TanStack 기본 감지가 있어 문제가 없다. 합성 웹 여정은 이 차이를 보지 못한다.
- 감상·핀 폼의 저장 전 오프라인 확인은 `expo-network`의 `useNetworkState`와 `isNetworkOffline`(`src/utils/networkStatus.ts`)을 직접 쓴다(89). 이번 결함과 관계없다. 다만 같은 판정 규칙을 `useNetworkOnline.ts:14`에 한 번 더 적었다.

### G-2 상세 화면 첫 조회

- 멈춘 첫 조회는 `isLoading: false`, `isError: false`, `data: undefined`다(111·164 사례).
- `app/content/[id].tsx:463-465`는 로딩 → 오류 → `!view`(없음) 순서다. DB 작품의 `view`는 `content.data`로만 만든다(`:332-371`). 그래서 멈춘 첫 조회가 없음으로 간다.
- `app/people/[id].tsx:405-411`도 로딩 → 주소 오류 → 오류 → `!detail.data`(없음) 순서다.
- 164는 회차 화면만 고쳤다(F-2). 홈·서재·핀 탭·작품별 핀·핀 상세·회차 화면·인물 탭·프로필·설정은 이미 연결 안내나 복구 버튼을 그린다. 없음으로 그리는 화면은 이 둘이다.
- 검색 결과에서 연 외부 작품(주소에 `source`·`externalId`)은 주소 값으로 그린다. 이때 `content` 조회는 꺼져 있어(`useContent(undefined)`) 멈추지 않는다. 이번 결함과 관계없다.

### G-3 회차 줄 첫 그림

- `HorizontalChoiceRail`(`EpisodeProgressCard.tsx:425-528`)은 줄·내용 폭을 잰 뒤(`onLayout`·`onContentSizeChange`) 넘치면 화살표를 그린다. 그다음 `useEffect`에서 선택 칩을 재고 `scrollTo`한다(`:460-477`).
- 재기 전 첫 그림은 스크롤 0, 화살표 없음이다. 164 D-2의 위치 계산은 맞다. 자리를 잡기 전 모습이 한 번 그려지는 것이 문제다.
- 164 13장에서 "첫 칩 x 기록만 보고, 고치지 않는다"로 미룬 항목이다.

### G-4 옛 이름

- 164 T-3은 "import만 새 이름(`./readRetry`)으로" 바꾸게 했다. 구현은 가져오는 곳만 바꾸고 이름은 별칭으로 남겼다. 164 T-8 ①은 `src/`·`app/`의 시험 아닌 파일만 본다.

## 3. 재현 시나리오

1. G-2 작품 상세(웹 390, 합성, 재현함): 서재 탭을 연다 → 오프라인 → 서재 카드 → 상세. 본문은 "뒤로 / 작품 상세 / 콘텐츠를 찾을 수 없어요"뿐이다. 오프라인 동안 작품 조회는 0회다. 재연결하고 3초 안에 작품 제목과 진행 카드가 저절로 나온다.
2. G-2 인물 상세: 같은 분기 순서라 코드로 판단했다. 인물 탭 → 오프라인 → 인물 카드 → "인물 정보를 찾을 수 없어요"(T-4 ①로 확인한다).
3. G-3(웹 375·390, 합성, 재현함): 7/12화를 저장한 작품 상세를 연다. 첫 그림에서 1·2·3화가 화살표 없이 보이고, 31ms 뒤 5(일부)·6·7·8화와 화살표가 보인다.
4. G-1(앱, 코드 대조): 앱을 열고 검색 탭을 열지 않는다. 비행기 모드를 켜고 서재에서 처음 여는 작품을 누른다. 재시도 한 번 뒤 "작품 정보를 불러오지 못했어요. 다시 시도해 주세요."가 나온다. 비행기 모드를 꺼도 그대로다. `다시 시도`를 눌러야 보인다.

## 4. 설계 결정

### D-1. DB·서버·마이그레이션·Edge Function을 바꾸지 않는다

앱 코드·시험·문서만 바꾼다.

### D-2. 연결 상태는 앱 시작 때 한 곳에서 조회에 알린다 (G-1)

- `src/lib/onlineStatus.ts`의 `startOnlineStatus()`가 연결 상태를 TanStack `onlineManager`에 알리는 유일한 곳이다. `AppProviders`의 effect에서 한 번 부른다. 정적 내보내기 중에는 effect가 돌지 않는다.
- 앱: `onlineManager.setEventListener`에 `expo-network` 원천을 건다. 처음 상태를 한 번 읽고, 바뀔 때마다 알린다. 화면이 열리고 닫히는 것과 관계없다.
- 웹: 바뀌는 값은 TanStack 기본 감지(브라우저 online/offline)가 그대로 듣는다. 시작할 때 `navigator.onLine`으로 한 번 맞춘다. 지금 검색 화면이 하던 일이다.
- 판정은 기존 `isNetworkOffline` 하나다. `isConnected`나 `isInternetReachable`가 `false`면 오프라인이고, `null`이나 값 없음은 온라인이다(지금과 같다).
- 바뀜 알림이 처음 읽기보다 먼저 오면 처음 읽기 결과는 버린다. 늦게 온 옛 값이 새 값을 덮지 않는다.
- `useNetworkOnline`은 읽기만 한다. `onlineManager`를 구독하고 `setOnline`·`expo-network`를 쓰지 않는다. 첫 값 식(웹 `navigator.onLine`, 앱 `onlineManager.isOnline()`)은 그대로다.
- 조회 방식(`networkMode` 기본 "online")·재시도 기본값·저장(`networkMode: "always"`)은 바꾸지 않는다.
- 결과: 앱도 웹처럼 오프라인 첫 조회가 멈추고 연결 안내를 보인다. 재연결하면 저절로 이어 읽는다.

### D-3. 작품·인물 상세는 캐시 없는 오프라인 첫 조회를 연결 안내로 그린다 (G-2)

- 작품 상세: `content.isError` 분기 바로 뒤, `!view` 앞에 `isUncachedReadPaused(content)` 분기를 둔다. `ScreenStateFrame` 안 `ErrorState`(`READ_OFFLINE_MESSAGE`, 다시 시도 = `content.refetch()`)다. 회차 화면(164)과 같은 모양이다.
- 인물 상세: `detail.isError && !detail.data` 분기 바로 뒤, 마지막 `!detail.data` 앞에 `isUncachedReadPaused(detail)` 분기를 둔다. 모양은 같고, 다시 시도는 `detail.refetch()`다.
  - 강제 새로고침(`refreshPersonInformation`·`detail.refresh`)을 쓰지 않는다. 오프라인에서 요청을 만들지 않고, 재연결하면 원래 조회가 이어진다.
- 순서는 로딩 → (인물) 주소 오류 → 오류 → 오프라인 첫 조회 → 없음 → 데이터다. 기존 분기와 문구는 그대로다.
- 한 번 읽은 상세(캐시 있음)는 오프라인에서도 지금처럼 그린다.

### D-4. 회차·시즌 줄은 자리를 잡은 뒤에 보인다 (G-3)

- `episodeChoiceRail.ts`에 줄 단계 판정 `choiceRailPlacement`(순수 함수)와 대기 상한 `CHOICE_RAIL_REVEAL_FALLBACK_MS = 400`을 둔다.
- `HorizontalChoiceRail`은 처음 보일 때까지 줄 전체(화살표 포함)를 `opacity: 0`으로 둔다. 자리(폭·높이)는 그대로 차지한다. 그래서 아래 내용이 움직이지 않는다.
- 단계가 `fits`(한 줄에 들어감)면 바로 보인다. `place`(넘치고 화살표까지 자리 잡음)면 164 D-2 위치로 스크롤한 뒤 보인다.
  - 선택이 없으면 0 위치에서 보인다.
  - 선택 칩 폭을 재지 못하면(0 이하) 그 자리에서 보인다.
- 400ms가 지나면 단계와 관계없이 보인다. 줄이 계속 숨는 일은 없다.
- 한 번 보인 줄은 같은 줄 인스턴스에서 다시 숨기지 않는다. 시즌·저장 회차·창 폭이 바뀌면 164 규칙대로 움직인다.
- 숨긴 동안 `aria-hidden`·`accessibilityElementsHidden`을 쓰지 않는다. 400ms 이하이고, 초점을 받을 수 있는 버튼을 숨김 영역에 두지 않는다.
- 164 D-2의 위치 계산, 화살표, 이동 폭, 폭 판정(`overflow`)은 그대로다.

### D-5. 시험 파일의 옛 이름을 없앤다 (G-4)

`pinListReadState.test.ts`는 `isUncachedReadPaused`를 별칭 없이 가져와 그 이름으로 쓴다. assertion은 그대로다.

### D-6. 바꾸지 않는 것

- 164 결과 전부: 회차 화면 오프라인 안내, `readRetry.ts`의 판정·문구, 자모 제출 안내, 포스터 형식.
- 감상·핀 폼의 저장 전 오프라인 확인(`useNetworkState`·`isNetworkOffline`, 89).
- 오프라인 안내 모양 차이(서재·홈은 한 줄 글, 나머지는 `ErrorState`, 164 12장).
- 검색 화면의 온라인 판정 사용(`online`)과 오프라인 제출 0건 규칙.

## 5. 기각한 대안

| 대안 | 기각 이유 |
| --- | --- |
| 화면마다 `useNetworkOnline`을 부른다 | 같은 일을 여러 곳에서 한다. 그 화면이 없으면 다시 끊긴다 |
| 조회 기본값을 `networkMode: "always"`로 바꿔 멈춤을 없앤다 | 111·164의 "멈춘 첫 조회 → 연결 안내 → 재연결 자동" 흐름을 버린다. 오프라인에서 헛요청과 재시도 오류가 생긴다 |
| 작품 상세가 오프라인일 때 서재 목록 캐시로 작품을 그린다 | 새 동작이다(12장) |
| 회차 줄 첫 위치를 `contentOffset`으로 준다 | 웹(react-native-web)이 지원하지 않는다 |
| 화살표 자리를 처음부터 비워 둔다 | 한 줄에 들어갈 때도 줄이 좁아진다. 164 폭 판정이 바뀐다 |
| 첫 그림 흔들림을 그대로 둔다 | 작품 상세는 자주 여는 화면이다. 들어갈 때마다 1화부터 보였다가 바뀐다 |

## 6. 계약

### 연결 상태 (`src/utils/networkStatus.ts`, `src/lib/onlineStatus.ts`, `src/hooks/useNetworkOnline.ts`, `src/providers/AppProviders.tsx`)

```ts
// src/utils/networkStatus.ts — 기존 NetworkStatusLike·isNetworkOffline은 그대로 두고 아래를 더한다
export interface NetworkStatusSource {
  read(): Promise<NetworkStatusLike | null | undefined>;
  subscribe(listener: (state: NetworkStatusLike) => void): () => void;
}

/** onlineManager.setEventListener에 넘길 설정 함수를 만든다 (docs/165 D-2). */
export function createNetworkStatusListener(source: NetworkStatusSource) {
  return (setOnline: (online: boolean) => void): (() => void) => {
    let active = true;
    let changed = false;
    const stop = source.subscribe(state => {
      if (!active) return;
      changed = true;
      setOnline(!isNetworkOffline(state));
    });
    void source.read().then(state => {
      if (active && !changed) setOnline(!isNetworkOffline(state));
    }, () => undefined);
    return () => { active = false; stop(); };
  };
}
```

```ts
// src/lib/onlineStatus.ts (새 파일)
import { onlineManager } from "@tanstack/react-query";
import * as Network from "expo-network";
import { Platform } from "react-native";

import { createNetworkStatusListener } from "@/utils/networkStatus";

/** 연결 상태를 TanStack Query에 알리는 유일한 곳. AppProviders effect에서 한 번 부른다 (docs/165 D-2). */
export function startOnlineStatus(): () => void {
  if (Platform.OS === "web") {
    if (typeof navigator !== "undefined") onlineManager.setOnline(navigator.onLine);
    return () => undefined;
  }
  onlineManager.setEventListener(createNetworkStatusListener({
    read: () => Network.getNetworkStateAsync(),
    subscribe: listener => {
      const subscription = Network.addNetworkStateListener(listener);
      return () => subscription.remove();
    }
  }));
  return () => onlineManager.setEventListener(() => undefined);
}
```

```ts
// src/hooks/useNetworkOnline.ts — 읽기만 한다
export function useNetworkOnline() {
  const [online, setOnline] = useState(() => Platform.OS === "web" && typeof navigator !== "undefined" ? navigator.onLine : onlineManager.isOnline());
  useEffect(() => onlineManager.subscribe(setOnline), []);
  return online;
}
```

```tsx
// src/providers/AppProviders.tsx — 인증 effect와 따로 하나 더
useEffect(() => startOnlineStatus(), []);
```

- 타입이 맞지 않으면(예: `Network.NetworkState`와 `NetworkStatusLike`) 원천 쪽에서 맞춘다. 판정 함수를 새로 만들지 않는다.

### 상세 화면 (`app/content/[id].tsx`, `app/people/[id].tsx`)

```tsx
// app/content/[id].tsx:463-466
if (!hydrated || content.isLoading) return <ScreenStateFrame><LoadingSkeleton /></ScreenStateFrame>;
if (content.isError) return <ScreenStateFrame><ErrorState message={userFacingErrorMessage(content.error, ERROR_COPY.contentLoad)} onRetry={() => content.refetch()} /></ScreenStateFrame>;
if (isUncachedReadPaused(content)) return <ScreenStateFrame><ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => content.refetch()} /></ScreenStateFrame>;
if (!view) return <ScreenStateFrame><EmptyState title="콘텐츠를 찾을 수 없어요" /></ScreenStateFrame>;
```

```tsx
// app/people/[id].tsx:405-412 — 새 줄은 하나다
if (!hydrated || detail.isLoading) return …;                  // 그대로
if (!parsed.source || !parsed.externalId || !parsed.category) // 그대로
if (detail.isError && !detail.data) return …;                 // 그대로
if (isUncachedReadPaused(detail)) return <ScreenStateFrame><ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => detail.refetch()} /></ScreenStateFrame>;
if (!detail.data) return …;                                   // 그대로("인물 정보를 찾을 수 없어요")
```

- 판정·문구는 `@/utils/readRetry`에서 가져온다. 문구를 글자로 적지 않는다(164 T-8 ②).

### 줄 보이기 (`src/utils/episodeChoiceRail.ts`, `EpisodeProgressCard.tsx`)

```ts
// src/utils/episodeChoiceRail.ts — 기존 함수는 그대로 두고 더한다
export const CHOICE_RAIL_REVEAL_FALLBACK_MS = 400;
export type ChoiceRailPlacement = "measuring" | "fits" | "place";

/** 회차·시즌 줄을 보여도 되는 단계 (docs/165 D-4). 폭은 onLayout·onContentSizeChange 값이다. */
export function choiceRailPlacement(railWidth: number, viewport: number, contentWidth: number): ChoiceRailPlacement {
  if (!(railWidth > 0) || !(contentWidth > 0)) return "measuring";
  if (contentWidth <= railWidth + 1) return "fits"; // 컴포넌트 overflow 판정과 같은 경계
  if (!(viewport > 0) || viewport >= railWidth - 1) return "measuring"; // 화살표가 아직 자리를 잡지 않았다
  return "place";
}
```

`HorizontalChoiceRail`:
- `revealed` 상태(처음 `false`)를 둔다. `true`가 되면 다시 `false`로 바꾸지 않는다.
- 기존 위치 effect에서 `revealed`가 `false`일 때 단계별로 처리한다.
  - `fits`: `revealed = true`.
  - `place`, 선택 칩 있음: 기존대로 재고 필요하면 `scrollTo`한다. 같은 콜백에서 `revealed = true`. 폭이 0 이하면 스크롤 없이 `revealed = true`.
  - `place`, 선택 칩 없음: `scrollTo({ x: 0 })` 뒤 `revealed = true`.
  - `measuring`: 기다린다.
- `revealed`가 `false`인 동안 `CHOICE_RAIL_REVEAL_FALLBACK_MS` 타이머를 둔다. 끝나면 `revealed = true`다. 보이거나 화면이 사라지면 타이머를 지운다.
- 바깥 `View`(`styles.choiceRail`)에 `!revealed`일 때만 `opacity: 0` 스타일을 더한다. `StyleSheet`의 이름 있는 스타일로 둔다.
- 위치 계산(`visibleChoiceOffset`·`choicePageOffset`)·화살표·`overflow` 식은 바꾸지 않는다.

## 7. 데이터 모델 / SQL

해당 없음(D-1).

## 8. 화면 명세

| 화면 | 상황 | 지금 | 바뀐 뒤 |
| --- | --- | --- | --- |
| 작품 상세 | 캐시 없음·오프라인 | "콘텐츠를 찾을 수 없어요"(버튼 없음) | 연결 안내와 `다시 시도`. 재연결하면 저절로 작품 |
| 인물 상세 | 캐시 없음·오프라인 | "인물 정보를 찾을 수 없어요"·`뒤로 가기` | 연결 안내와 `다시 시도`. 재연결하면 저절로 인물 |
| 작품 상세 진행 카드 | 처음 들어감 | 1화부터 보였다가 31ms 뒤 저장 회차 자리로 뜀 | 줄 자리가 잠깐 비어 있다가 저장 회차 자리에서 바로 보임 |
| 앱 전체 | 검색 탭을 연 적 없이 오프라인 | 일반 오류. 재연결해도 그대로 | 웹과 같은 연결 안내. 재연결하면 저절로 |

## 9. 엣지 케이스

| ID | 상황 | 기대 | 확인 |
| --- | --- | --- | --- |
| E-1 | 앱, 검색 탭을 연 적 없이 오프라인 첫 조회 | 멈춤(요청 0)·연결 안내. 재연결하면 저절로 | T-1 ④, M-3 |
| E-2 | 앱, 검색 화면을 오프라인에서 열고 닫은 뒤 재연결 | 조회가 이어진다(멈춘 채 남지 않음) | T-1 ②④, M-3 |
| E-3 | 상태 판정 | `isConnected`·`isInternetReachable` 중 하나라도 `false`면 오프라인, `null`·값 없음은 온라인 | T-1 ① |
| E-4 | 처음 읽기 실패 | 값 그대로, 예외 없음 | T-1 ③ |
| E-5 | 바뀜 알림이 처음 읽기보다 먼저 옴 | 알림 값 유지(늦은 처음 읽기 무시) | T-1 ⑤ |
| E-6 | 끊은 뒤 오는 알림·처음 읽기 | 무시. 원천 구독 해제 1번 | T-1 ② |
| E-7 | 개발 중 effect 두 번 실행 | 원천 구독이 하나만 남음 | T-1 ②, 코드 대조 |
| E-8 | 웹 | TanStack 기본 감지 그대로, 시작 값 `navigator.onLine` | 영향 여정(오프라인 사례) |
| E-9 | 웹 정적 내보내기 | effect가 돌지 않아 아무것도 하지 않음 | STEP 6 export 성공 |
| E-10 | 검색 화면 온라인 판정 | 그대로(오프라인 제출 요청 0건) | `searchScreenJourney` |
| E-11 | 감상·핀 폼 저장 전 오프라인 안내 | 그대로 | 기존 `offlineSave.test.ts` |
| E-12 | 작품 상세 캐시 없음·오프라인 | 연결 안내·`다시 시도`. "콘텐츠를 찾을 수 없어요" 없음 | T-3 ① |
| E-13 | 그 화면에서 `다시 시도`(아직 오프라인) | 추가 요청 0, 안내 그대로 | T-3 ① |
| E-14 | 재연결 | 누르지 않아도 작품이 보임 | T-3 ① |
| E-15 | 한 번 읽은 작품을 오프라인으로 다시 열기 | 캐시로 그대로, 안내 없음 | T-3 ② |
| E-16 | 온라인, 없는 작품 ID | "콘텐츠를 찾을 수 없어요" 그대로 | T-6 ⑤(분기 순서), 코드 대조 |
| E-17 | 검색 결과에서 연 외부 작품, 오프라인 | 주소 값으로 그대로(`content` 조회 꺼짐) | 코드 대조 |
| E-18 | 인물 상세 캐시 없음·오프라인 | 연결 안내·`다시 시도`(일반 조회). 요청 0 | T-4 ① |
| E-19 | 인물 상세 재연결 | 누르지 않아도 인물이 보임 | T-4 ① |
| E-20 | 인물 상세 주소 매개변수 없음 | "인물 정보를 찾을 수 없어요" 그대로(오프라인 분기보다 먼저) | T-6 ⑥ |
| E-21 | 줄이 한 폭에 들어감 | 재자마자 보임, 스크롤 없음 | T-2 ②③, T-5 ③ |
| E-22 | 화살표가 자리 잡기 전 | 기다림 | T-2 ④ |
| E-23 | 저장 회차 없음(선택 없음) | 0 위치로 보임 | 영향 여정(`searchProgressJourney`·`earlyAiringProgressJourney`), 코드 대조 |
| E-24 | 선택 칩 폭 0, 또는 400ms 안에 자리를 못 잡음 | 그 자리에서 보임. 계속 숨지 않음 | T-6 ⑦, 코드 대조 |
| E-25 | 보인 뒤 시즌 바꾸기·되돌아오기 | 다시 숨지 않음. 164 규칙대로 움직임 | T-5 ⑤ |
| E-26 | 숨긴 동안 줄 아래 `다음에 볼 화` 위치 | 그대로 | T-5 ④ |
| E-27 | 저장 중(`disabled`) | 숨김과 관계없음 | 영향 여정 |
| E-28 | 111 사례(핀 첫 조회 멈춤·재개) | assertion 그대로 통과 | T-6 ⑧, `npm test` |

## 10. 테스트 표

| ID | 위치 | 내용 | 수정 전 |
| --- | --- | --- | --- |
| T-1 | `src/utils/networkStatus.test.ts`(새 파일) "165 T-1" | 가짜 원천으로 `createNetworkStatusListener`를 시험한다. ① 처음 읽기 `{ isConnected: false }` → `false`. 알림 `{ isConnected: true, isInternetReachable: null }` → `true`, `{ isConnected: true, isInternetReachable: false }` → `false` ② 끊은 뒤 알림·늦게 끝난 처음 읽기는 무시. 원천 구독 해제 1번 ③ 처음 읽기 거부 → 호출 없음·예외 없음 ④ 실제 `onlineManager.setEventListener`와 `QueryClient`·`QueryObserver`(111 시험 방식): 원천이 오프라인 → 첫 조회 `isPaused`·요청 0 → 원천이 온라인을 알림 → 조회가 1번 이어져 데이터 도착. 화면·훅은 쓰지 않는다. 끝나면 `setEventListener(() => undefined)`·`setOnline(true)`로 되돌린다 ⑤ 알림이 처음 읽기보다 먼저 오면 알림 값 유지 | import 실패 |
| T-2 | `src/utils/episodeChoiceRail.test.ts` "165 T-2" | `choiceRailPlacement`: ① `(0, 0, 0)` → measuring ② `(320, 320, 300)` → fits ③ `(320, 320, 321)` → fits ④ `(320, 320, 700)` → measuring ⑤ `(320, 224, 700)` → place ⑥ `(320, 0, 700)` → measuring ⑦ `(NaN, 224, 700)`·`(320, 224, NaN)` → measuring. `CHOICE_RAIL_REVEAL_FALLBACK_MS` = 400 | import 실패 |
| T-3 | `scripts/qa/episodeScreenJourney.cjs` "165 content detail offline first read" | 390. ① 서재 탭(온라인) → 오프라인 → 서재 카드: `/content/<id>`에서 연결 문구와 `다시 시도`가 보이고 `콘텐츠를 찾을 수 없어요`는 없다 → `다시 시도`(아직 오프라인): 추가 요청 0 → 재연결: 누르지 않고 작품 제목이 보임 ② ① 뒤 뒤로 → 오프라인 → 같은 카드: 제목이 보이고 연결 문구 없음. 저장 요청 0 | ① 실패해야 한다 |
| T-4 | `scripts/qa/peopleTabJourney.cjs` "165 person detail offline first read" | 390. ① 인물 탭(온라인, 기존 즐겨찾기 `rows` 픽스처) → 오프라인 → 즐겨찾기 카드로 처음 여는 인물 상세: 연결 문구와 `다시 시도`가 보이고 `인물 정보를 찾을 수 없어요`는 없다 → `다시 시도`(아직 오프라인): `get-person-detail` 요청 0 → 재연결: 누르지 않고 인물 이름이 보임 | ① 실패해야 한다 |
| T-5 | `scripts/qa/seasonProgressJourney.cjs` "165 rail first paint" | 164 T-2 픽스처를 쓴다. 이동 전에 `page.addInitScript`로 프레임마다(`requestAnimationFrame`) 세 값을 적는다: 첫 칩(`1화까지 봄`·`시즌 1`)의 x, 첫 칩부터 문서까지 `opacity`를 곱한 값, 줄 아래 `다음에 볼 화` 줄의 y. ① 회차 375·390(7/12화 저장), 시즌 390(20개, 저장 12): 곱한 opacity가 0.01보다 큰 모든 기록의 x가 마지막 x와 ±1px ② ①의 각 경우 첫 칩이 생긴 뒤 1,000ms 안에 보임 ③ 7/12화 픽스처의 시즌 줄(시즌 2개, 한 줄): 처음 보인 기록부터 x가 그대로, 1,000ms 안에 보임 ④ 회차 375·390: 첫 기록과 마지막 기록의 `다음에 볼 화` y가 ±1px ⑤ 보인 뒤 `시즌 2`를 눌렀다 `시즌 1`로 돌아옴: 그 뒤 회차 줄 기록에 opacity 0.01 이하가 없다. 164 T-2 ③ 규칙도 그대로다. 164 T-2 assertion은 바꾸지 않는다 | ① 실패해야 한다 |
| T-6 | `scripts/convergenceGuard.test.ts` "165 T-6" | ① `src/`·`app/`(시험 제외)에서 `onlineManager.setOnline(`·`onlineManager.setEventListener(`·`addNetworkStateListener(`·`getNetworkStateAsync(`가 `src/lib/onlineStatus.ts`에만 있다 ② `src/hooks/useNetworkOnline.ts`에 `expo-network`·`isConnected`가 없다 ③ `src/providers/AppProviders.tsx`에 `startOnlineStatus(` ④ `src/lib/onlineStatus.ts`에 `createNetworkStatusListener(`가 있고 `isConnected`가 없다 ⑤ `app/content/[id].tsx`에서 `isUncachedReadPaused(content)`가 `콘텐츠를 찾을 수 없어요`보다 앞 ⑥ `app/people/[id].tsx`에서 `isUncachedReadPaused(detail)`가 `!parsed.source`보다 뒤, 마지막 `인물 정보를 찾을 수 없어요`보다 앞 ⑦ `EpisodeProgressCard.tsx`에 `choiceRailPlacement(`·`CHOICE_RAIL_REVEAL_FALLBACK_MS`가 있고 `aria-hidden`·`accessibilityElementsHidden`이 없다 ⑧ `src/`의 `.test.ts`에도 `isInitialPinListReadPaused`·`PIN_LIST_OFFLINE_MESSAGE`가 없다 | 실패 |

**바꾸는 기존 assertion:** 없다. 기존 assertion을 바꿔야 하면 고치기 전에 멈추고 보고한다.

**영향 여정:** 전부 수정 후 통과해야 한다.
- 연결 상태: `searchScreenJourney`, `pinTabFiltersJourney`, `pinReadRecoveryJourney`, `homeContinueWatchingJourney`, `homeRecentPinsJourney`, `episodeScreenJourney`, `yearSelectDraftJourney`
- 상세 화면: `contentLibraryAddJourney`, `libraryNavigationJourney`, `personScreenJourney`, `personHydrationJourney`, `peopleTabJourney`
- 회차 줄: `seasonProgressJourney`, `earlyAiringProgressJourney`, `searchProgressJourney`, `providerSeasonDetailJourney`, `seasonReadTransitionJourney`, `mobileIntegratedJourney`, `providerLookupJourney`

**수동 확인**

실제 계정에서는 읽기만 한다.
- 상태·진행·본 횟수·`저장`·빠른 버튼·회차 칩·체크·회차 줄 화살표를 누르지 않는다.
- `작품/인물/시청 정보 다시 불러오기`, 공유 만들기·중지·다시 보내기, 포스터 저장·공유, 구독 OTT 체크, 출연 카드를 누르지 않는다.
- 검색 탭과 추천 목록, 인물 탭·인물 상세는 열지 않는다(열면 기록이 쌓인다). 인물 상세는 합성으로만 본다.

| ID | 환경 | 확인 |
| --- | --- | --- |
| M-1 | 웹 390, 합성 | T-3 ①·T-4 ①을 눈으로 본다. 문구, `다시 시도`, 재연결 뒤 자동 표시 |
| M-2 | 웹 375, 실제 계정(쓸 수 없으면 합성) | 저장 회차가 줄 뒤쪽인 작품을 서재 카드 주소로 연다. 아무것도 누르지 않는다. 1화부터 보였다가 바뀌는 모습이 없고, 저장 회차와 다음 회차가 보인다 |
| M-3 | iOS 시뮬레이터 또는 실기(사람) | ① 앱을 새로 열고 검색 탭을 열지 않는다 → 서재 탭 → 비행기 모드(시뮬레이터는 Mac 네트워크 끄기) → 처음 여는 작품: 연결 안내 → 연결 복구: 누르지 않아도 작품 ② 검색 탭을 열었다 다른 탭으로 → 연결 끊었다 복구 → 처음 여는 다른 작품: 바로 보임 ③ 진행 카드 첫 그림(글자 크게 포함) |

## 11. 변경 파일 목록

| 파일 | 변경 |
| --- | --- |
| `src/utils/networkStatus.ts`, `src/utils/networkStatus.test.ts`(새 파일) | D-2 원천 연결, T-1 |
| `src/lib/onlineStatus.ts`(새 파일) | D-2 시작 함수 |
| `src/hooks/useNetworkOnline.ts` | 읽기만 |
| `src/providers/AppProviders.tsx` | 시작 effect |
| `app/content/[id].tsx`, `app/people/[id].tsx` | D-3 분기 하나씩 |
| `src/utils/episodeChoiceRail.ts`, `episodeChoiceRail.test.ts` | D-4 판정, T-2 |
| `src/components/content/EpisodeProgressCard.tsx` | 줄 보이기 |
| `src/utils/pinListReadState.test.ts` | D-5 |
| `scripts/convergenceGuard.test.ts` | T-6 |
| `scripts/qa/episodeScreenJourney.cjs`, `peopleTabJourney.cjs`, `seasonProgressJourney.cjs` | T-3, T-4, T-5 |
| `docs/08_frontend_architecture.md`, `docs/11_screen_implementation_spec.md`, `docs/12_episode_progress_spec.md` | 규칙 문장 |
| `docs/README.md`, `docs/00_work_chapters.md`, `docs/development_next_steps.md` | 상태·작업 기록 |

## 12. 범위 밖

- 앱으로 돌아올 때 다시 읽기(`focusManager`의 앱 상태 연결). 앱은 지금 돌아와도 다시 읽지 않는다. 요청이 늘어나는 새 동작이라 이번에 넣지 않는다.
- 작품 상세 오프라인에서 서재 목록 캐시의 작품 정보로 화면 그리기(SCR-006 "캐시 상세만 읽기"의 확장).
- 오프라인 안내 모양 통일과 장르 유지 규칙 네 곳(164 12장 그대로).
- 0024 적용·`get-content-detail`·`add-to-library` 배포·`backfill-content-crew` 실행(사람 결정).
- iOS 확인(M-3, 사람).

## 13. 확실하지 않음

- G-1 앱 동작은 코드와 TanStack 소스로 판단했다. 앱에서 보지 않았다. M-3에서 사람이 확인한다.
- 홈·서재·프로필 빈 상태 버튼의 `router.push("/search")`가 검색 탭을 여는지 쌓인 화면을 여는지 확인하지 않았다. 쌓인 화면이면 오프라인에서 닫을 때 마지막 값(오프라인)이 남는다. 어느 쪽이든 D-2 뒤에는 같다.
- 인물 상세(G-2)는 작품 상세와 같은 분기 순서로 판단했다. T-4 ①이 수정 전에 실패하지 않으면 멈추고 보고한다.
- 400ms는 정한 값이다. 웹에서 잰 자리잡기는 31~32ms였고, 앱은 재지 않았다. 느린 기기에서 400ms를 넘기면 그 자리에서 보였다가 한 번 움직인다(지금과 같은 모습).

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote(Expo·React Native Web·Supabase) 저장소에서 164 검증 뒤 남은 결함을 고친다. 정정 작업이다.
- A. 앱 연결 상태: 앱 시작 때 한 곳에서 TanStack에 알린다(D-2)
- B. 작품·인물 상세: 캐시 없는 오프라인 첫 조회를 연결 안내로(D-3)
- C. 진행 카드 회차·시즌 줄: 자리를 잡은 뒤에 보인다(D-4)
- D. 시험 파일의 옛 이름 별칭 제거(D-5)

1장 G-1~G-4 표가 고칠 증상이다.

# READ FIRST
1. `docs/00_ui_style_rules.md`: 웹·앱 공통 UI 규칙. 토큰·44pt·`Alert` 금지·검증 절차는 이 문서를 따른다.
2. 이 명세서 1~13장 전부.
3. `docs/164_choice_rail_offline_read_search_hint_poster_format_fixes_spec.md` 4장 D-2·D-3, 6장 "회차 줄 위치"·"읽기 복구".
4. A: `src/hooks/useNetworkOnline.ts`, `src/utils/networkStatus.ts`, `src/utils/offlineSave.test.ts`(판정 시험), `src/providers/AppProviders.tsx`, `src/utils/pinListReadState.test.ts`(TanStack 멈춤·재개 시험 작성 방식), `app/search.tsx:95-105`.
5. B: `app/content/[id].tsx:120-140`·`:285-380`·`:455-470`, `app/people/[id].tsx:125-140`·`:395-415`, `src/hooks/usePeople.ts:45-76`, `scripts/qa/episodeScreenJourney.cjs:452-524`(164 오프라인 여정), `scripts/qa/peopleTabJourney.cjs:80-160`.
6. C: `src/utils/episodeChoiceRail.ts`·`.test.ts`, `src/components/content/EpisodeProgressCard.tsx:425-528`·`:560-595`, `scripts/qa/seasonProgressJourney.cjs`의 "164 rail entry" 사례.
7. D: `src/utils/pinListReadState.test.ts`.

# 시작 상태 (반드시 유지)
- 기준 브랜치 `ch0-154-161`. 시작할 때 HEAD와 작업트리(163·12/10·12/11·포스터·164 변경의 커밋 여부)를 기록한다.
- 시작할 때 통과 수를 기록한다(2026-12-11 기준 2,506). 린트 경고는 0이다.
- 164 결과는 4장 D-6대로 그대로 둔다.

# 바꾸면 안 되는 설계 결정
D-1~D-6(4장). 특히 아래를 지킨다.
- 조회 `networkMode`·재시도 기본값·저장 `networkMode: "always"`는 그대로다(D-2).
- 연결 판정은 `isNetworkOffline` 하나다. 새 판정을 만들지 않는다(D-2).
- `useNetworkOnline`의 첫 값 식과 검색 화면의 온라인 판정 사용은 그대로다(D-2).
- 상세 화면의 기존 분기(로딩·주소 오류·오류·없음)와 문구는 그대로다. 오프라인 분기 하나만 더한다. 인물 상세 다시 시도에 강제 새로고침을 쓰지 않는다(D-3).
- 164 D-2 위치 계산·화살표·이동 폭·폭 판정은 그대로다. 한 번 보인 줄은 다시 숨기지 않는다(D-4).
- DB·서버·Edge Function을 바꾸지 않는다(D-1).

# STEP 1 — 실패하는 테스트부터
1. T-1·T-2·T-6을 해당 파일에 "165 T-n …" 이름으로 더한다.
2. `npm test`로 새 행이 실패하는 것을 눈으로 확인한다. 새 이름이 없어서 생기는 import 실패도 실패로 기록한다.
3. T-3·T-4·T-5 사례를 더한다. 164에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 돌리고 결과를 기록한다.
   - T-3 ①, T-4 ①, T-5 ①은 반드시 실패해야 한다. 실패하지 않으면 멈추고 보고한다.

# STEP 2 — A. 연결 상태 (D-2)
1. `src/utils/networkStatus.ts`에 6장 "연결 상태"의 원천 형식과 `createNetworkStatusListener`를 더한다.
2. `src/lib/onlineStatus.ts`를 만들고 `startOnlineStatus`를 둔다.
3. `AppProviders`에서 effect로 한 번 부른다.
4. `useNetworkOnline`을 읽기만 하게 바꾼다.
5. T-1·T-6 ①~④와 `searchScreenJourney`의 오프라인 사례가 통과하는지 확인한다.

# STEP 3 — B. 상세 화면 오프라인 첫 조회 (D-3)
1. `app/content/[id].tsx`·`app/people/[id].tsx`에 6장 "상세 화면"의 분기를 넣는다.
2. T-3·T-4·T-6 ⑤⑥과 영향 여정 중 상세 화면 여정이 통과하는지 확인한다.

# STEP 4 — C. 회차·시즌 줄 첫 그림 (D-4)
1. `episodeChoiceRail.ts`에 `choiceRailPlacement`·`CHOICE_RAIL_REVEAL_FALLBACK_MS`를 둔다.
2. `HorizontalChoiceRail`을 6장 "줄 보이기"대로 바꾼다.
3. T-2·T-5·T-6 ⑦과 164 T-2, 기존 회차 줄 여정이 통과하는지 확인한다.

# STEP 5 — D. 옛 이름 (D-5)
1. `pinListReadState.test.ts`의 별칭을 없애고 `isUncachedReadPaused`를 그 이름으로 쓴다. assertion은 그대로다.
2. T-6 ⑧이 통과하는지 확인한다.

# STEP 6 — 전체 확인
1. 아래 검증 명령을 돌린다.
2. 웹 export로 T-3·T-4·T-5와 10장 "영향 여정"을 돈다.
3. M-1·M-2를 확인한다(UI-13.3~13.5).
   - 실제 계정은 10장 "수동 확인" 머리의 금지 목록을 지킨다.
   - 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다.

# STEP 7 — 문서
- `docs/README.md`: 165 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
- `docs/00_work_chapters.md`: 10장 표에서 CH0-35 아래에 한 행을 더한다.
  `| CH0-36 | [165 앱 연결 상태·상세 오프라인 첫 조회·회차 줄 첫 그림](165_online_status_detail_offline_read_rail_first_paint_fixes_spec.md) | 사람 요청(2026-12-11 164 검증 후속) | <결과>. CH0 종료 조건 2/4 유지 |`
- `docs/08_frontend_architecture.md`: `src/lib/query.ts`의 조회 기본값 문단(177줄) 끝에 넣는다: "연결 상태는 앱 시작 때 `src/lib/onlineStatus.ts` 한 곳에서 TanStack `onlineManager`에 알린다. 앱은 `expo-network`를, 웹은 브라우저 online/offline 이벤트를 쓴다. 화면은 `useNetworkOnline`으로 읽기만 한다(docs/165)."
- `docs/11_screen_implementation_spec.md` SCR-006 인수 기준 끝에 5번을 더한다: "캐시 없이 오프라인으로 처음 열면 `콘텐츠를 찾을 수 없어요` 대신 연결 안내와 다시 시도를 보인다. 재연결하면 자동으로 불러온다(docs/165)."
- `docs/12_episode_progress_spec.md` 진행 카드 10번 끝("화살표와 스와이프는 보기 위치만 바꾼다." 뒤)에 넣는다: "처음 보일 때는 이 위치를 잡은 뒤에 보인다. 자리를 잡기 전 모습(0 위치·화살표 없음)은 그리지 않는다(docs/165)."
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내). T-5 수정 전·후 첫 보인 기록, T-3·T-4 결과, M-3 대기를 넣는다.
- 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-28 전부 처리한다. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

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
- [ ] T-1·T-2·T-6이 수정 전에 실패했고 수정 후 통과한다. 실패 출력을 보고했다
- [ ] T-3 ①, T-4 ①, T-5 ①이 수정 전에 실패했고 수정 후 통과한다
- [ ] 영향 여정과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다
- [ ] typecheck 통과, lint 경고 0개
- [ ] 연결 상태를 조회에 알리는 곳이 `src/lib/onlineStatus.ts` 하나다(T-6 ①)
- [ ] 작품·인물 상세를 캐시 없이 오프라인으로 열면 연결 안내가 나오고, 재연결하면 저절로 보인다(T-3, T-4)
- [ ] 진행 카드에 들어갈 때 줄이 자리를 잡기 전 모습을 그리지 않는다(T-5)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 수동 확인 표(M-1~M-3)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/networkStatus.ts
src/utils/networkStatus.test.ts
src/lib/onlineStatus.ts
src/hooks/useNetworkOnline.ts
src/providers/AppProviders.tsx
app/content/[id].tsx
app/people/[id].tsx
src/utils/episodeChoiceRail.ts
src/utils/episodeChoiceRail.test.ts
src/components/content/EpisodeProgressCard.tsx
src/utils/pinListReadState.test.ts
scripts/convergenceGuard.test.ts
scripts/qa/episodeScreenJourney.cjs
scripts/qa/peopleTabJourney.cjs
scripts/qa/seasonProgressJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/08_frontend_architecture.md
docs/11_screen_implementation_spec.md
docs/12_episode_progress_spec.md
docs/development_next_steps.md
```
영향 여정이 깨지면 고치기 전에 이유를 보고한다. 다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 작업트리(163·12/10·12/11·포스터·164 변경의 커밋 여부), 기준선 통과 수
2. STEP 1 실패 출력: T-1·T-2·T-6 행마다 한 줄, T-3·T-4·T-5의 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint`
4. T-3·T-4·T-5와 영향 여정의 수정 후 결과. T-5의 수정 전·후 첫 보인 기록(시각, x)
5. UI-13.2 검사 결과
6. 수동 확인 표(M-1~M-3)와 E-1~E-28 대응
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안. 커밋은 하지 않는다.
   - A: 연결 상태(D-2)와 T-1
   - B: 상세 오프라인 첫 조회(D-3)와 T-3·T-4
   - C: 회차·시즌 줄 첫 그림(D-4)과 T-2·T-5
   - D: 옛 이름(D-5)
   - 문서
   - 여러 묶음이 함께 바꾸는 파일(`convergenceGuard.test.ts`)을 적는다
9. 사람이 할 일
   - M-3(iOS), 164 M-4(iOS)·M-1(실제 계정).
   - 0024 적용·`get-content-detail`·`add-to-library` 배포·`backfill-content-crew` 실행 결정.
   - 160~163에서 남은 일: `resolve-person-names` 재배포, 160 M-3·M-4·M-5·M-7, 161 M-4·M-5, 162 M-6, 163 M-4.

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.**
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.
  - T-1은 `src/lib/onlineStatus.ts`를 import하지 않는다(`expo-network`·`react-native`를 가져온다).
