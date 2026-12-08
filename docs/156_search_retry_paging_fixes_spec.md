# 156. 검색 화면 재시도 안내·다음 페이지 자동 요청·재시도 버튼 비활성 정정

작성일: 2026-11-30
대상 브랜치 기준: main (`8513f75`) + 미커밋 154·155 작업트리. 154·155가 먼저 커밋돼 있어도 내용은 같다.
선행 문서: [공통 UI](00_ui_style_rules.md), [155 서재 범위 줄·문구 톤·검색 재시도](155_library_display_copy_retry_fixes_spec.md), [153 구현 정리](153_implementation_convergence_fixes_spec.md), [132 검색 화면](132_search_screen_workflow_fixes_spec.md)
챕터: CH0 · 계획: CH0-27 · 계기: 사람 요청(2026-11-30, 155 검증에서 나온 검색 화면 정정 묶음)

## 1. 문제 정의

버튼 ID R-1~R-9는 [155 8장](155_library_display_copy_retry_fixes_spec.md#8-화면-명세) 표의 것을 그대로 쓴다.

| ID | 사용자가 겪는 증상 |
|---|---|
| F-1 | 작품 정보를 다 확인하지 못한 채 검색 결과가 비면 "검색어와 필터는 유지돼요. 다시 시도를 눌러 작품 정보를 확인해 주세요."가 나온다. 바로 위 버튼의 글자는 155부터 "다시 불러오기"라서, 안내대로 "다시 시도"를 찾으면 없다. |
| F-2 | 일반 검색에서 다음 페이지를 불러오지 못하면, 목록 끝으로 다시 내려올 때마다 같은 요청이 저절로 나간다. 그때마다 하단이 "불러오는 중"으로 바뀌어 재시도 버튼이 사라졌다가, 실패하면 다시 생긴다. 키보드로 버튼에 가는 도중 버튼이 사라지기도 한다(155 실행 기록). 같은 화면의 비슷한 작품·추천 목록은 실패 뒤 자동 요청을 멈춘다. |
| F-3 | 활성으로 보이는데 눌러도 요청하지 않는 재시도 버튼이 3개다. "다음 검색 결과"(R-8)는 오프라인에서 누르면 글자가 그대로고, 요청은 연결이 돌아올 때까지 멈춰 있다. "새 추천 12개"(R-3)는 오프라인이거나 다른 추천 작업 중이면 눌러도 아무 일이 없다. "빈 추천 자리"(R-4)는 같은 상황에서 요청 없이 "새 추천을 다시 불러오지 못했어요." 토스트가 뜬다. 155 E-14·M-2는 이때 비활성을 기대했다. |

## 2. 근본 원인

- **F-1**: 155 8장 R-1 행은 버튼 글자와 접근성 이름만 바꿨고, 같은 상황의 빈 상태 설명(`app/search.tsx:1328`)은 목록에 없었다(명세 누락). 155 T-8은 버튼 문구와 똑같은 문자열 전체만 찾는 검사라(`/["'>](?:다시 시도|…)["'<]/`) 문장 속 "다시 시도를"은 걸리지 않았다.
- **F-2**:
  - `onEndReached`(`app/search.tsx:1417-1431`)의 조건은 `focused && online && hasSearchInput && hasSearchQuery && search.hasNextPage && !search.isFetchingNextPage`다. 직전 다음 페이지 요청의 실패(`search.isFetchNextPageError`)를 보지 않는다.
  - FlashList 2.0.2는 목록 끝 근처를 벗어났다가 다시 들어오거나 `data`가 바뀌면 끝 도달을 다시 알린다(`node_modules/@shopify/flash-list/dist/recyclerview/hooks/useBoundDetection.js:62-71`, `:110-115`). 그때마다 실패한 페이지를 다시 요청한다.
  - 같은 화면의 다른 두 목록은 실패 뒤 자동 요청을 막는다. 비슷한 작품은 `loadMoreSimilar`의 `(!retry && similarSearch.isFetchNextPageError)`(`app/search.tsx:460`), 추천은 `shouldAutoLoadNextRecommendationBatch`의 `!input.hasError`(`src/utils/recommendationFeed.ts:56`)다.
  - 일반 검색의 판정은 화면 파일 안에 있어 테스트가 없었다(UI-12.1).
- **F-3**: 155 D-7은 "비활성 조건은 지금 것을 그대로 옮기고 새 조건은 더하지 않는다"였다. 그래서 R-3·R-8에는 비활성 조건이 없고 R-4는 `isRefilling`뿐이다. 세 버튼의 처리기는 다른 조건에서 요청하지 않는다.
  - **R-8**: 검색 조회는 TanStack Query 기본 네트워크 모드다. `src/lib/query.ts:8-21`의 `networkMode: "always"`는 저장 요청에만 있다. 그래서 오프라인에서 `fetchNextPage()`는 요청을 보내지 않고 멈춘다. `isFetchingNextPage`도 거짓이라 버튼 글자가 바뀌지 않는다.
  - **R-3**: `refreshRecommendations`는 `recommendationActionsDisabled`면 바로 끝난다(`app/search.tsx:668-669`). 이 값에는 다른 추천 작업 중(`:767-773`)과 오프라인·화면 밖(`recommendationCanInteract`, `src/utils/searchRecommendationPolicy.ts:8-10`)이 들어 있다.
  - **R-4**: 재시작이 필요하면 R-3과 같은 처리기를 쓴다. 아니면 `retryRecommendationRefill`(`app/search.tsx:758-765`)이 `refill`을 부른다. `refill`은 다음 경우에 요청 없이 "failed"를 돌려주고, 화면은 이것을 실패 토스트로 보여 준다.
    - 현재 상호작용 범위가 아닐 때(`src/hooks/usePersonalizedRecommendations.ts:103`)
    - 다른 추천 요청 중일 때(`:397-407`)
  - 155의 9장 E-14와 10장 M-2는 비활성을 기대해 8장 표와 어긋났다. 155 실행은 8장 표를 따랐다(작업 기록: "다음 검색 결과는 8장대로 활성").

## 3. 재현 시나리오

1. 결과가 두 페이지 이상인 검색어로 검색한다. 첫 페이지가 보인 뒤 개발자 도구에서 `search-content` 요청을 막고 목록 끝까지 내린다.
2. "다음 검색 결과를 불러오지 못했어요."와 버튼이 보이면, 목록을 화면 높이의 절반 이상 올렸다가 끝까지 다시 내리기를 세 번 한다. 내릴 때마다 네트워크 탭에 같은 요청이 늘고, 하단이 "불러오는 중"과 오류를 오간다(F-2).
3. 같은 상태에서 개발자 도구를 오프라인으로 바꾸고 "다시 불러오기"를 누른다. 글자도 요청도 그대로다. 온라인으로 돌리면 그때 요청이 나간다(F-3, R-8).
4. 합성 응답으로 추천 새로고침이나 빈 자리 채우기를 실패시킨 뒤 오프라인으로 바꾸고 R-3·R-4를 누른다. R-3은 아무 일이 없고, R-4는 요청 없이 실패 토스트가 뜬다(F-3).
5. 합성 응답으로 빈 결과와 `country_filter_limited: true`를 돌려준다. 빈 상태 설명은 "다시 시도를 눌러"인데, 위 버튼은 "다시 불러오기"다(F-1).

## 4. 설계 결정

### D-1. 검색 화면의 조건과 문구만 바꾼다 (최우선)
- 다음은 바꾸지 않는다.
  - DB, Edge Function
  - 검색 요청(쿼리 키·페이지 크기·재시도 횟수)과 TanStack 기본값
  - FlashList 설정(`onEndReachedThreshold` 등)
- 재시도 버튼의 `onPress`·`subject`·`restart`·`isFetching`·위치·문구는 155 그대로다. 바뀌는 것은 R-3·R-4·R-8의 `disabled`뿐이다.
- 비슷한 작품·추천 목록의 페이지 요청 판정과 `ReadRetryButton`은 바꾸지 않는다.

### D-2. 일반 검색의 자동 다음 페이지 요청은 실패 뒤 멈춘다
- 판정은 새 순수 함수 `shouldAutoFetchNextSearchPage`(`src/utils/searchScreenState.ts`) 한 곳에 둔다. 화면은 값만 넘긴다.
- 지금 조건을 그대로 옮기고, "직전 다음 페이지 요청이 실패하지 않음"(`!isFetchNextPageError`)을 더한다. 지금 조건은 다음 일곱 가지다.
  - 비슷한 작품 모드가 아님
  - 화면 포커스
  - 온라인
  - 검색어 입력 중
  - 두 글자 이상
  - 다음 페이지 있음
  - 다음 페이지 요청 중이 아님
- 실패 뒤 다시 요청하는 길은 R-8 하나다. R-8로 성공하면 오류 상태가 지워져, 그다음 페이지부터 자동 요청이 돌아온다. 검색어나 필터를 바꾸면 새 조회라 오류 상태가 없다.
- 비슷한 작품(`app/search.tsx:460`)·추천(`src/utils/recommendationFeed.ts:56`)과 같은 원칙이다.

### D-3. 안내 문구에는 화면에 보이는 버튼 이름을 쓴다
- `:1328` 설명의 첫 갈래(`searchFilterLimited`)를 "검색어와 필터는 유지돼요. 다시 불러오기를 눌러 작품 정보를 확인해 주세요."로 바꾼다. 다른 두 갈래와 제목은 그대로다.
- "다시 불러오기"는 R-1이 그리는 글자(`getReadRetryCopy({ subject: "작품 정보", isFetching: false, compact: true }).text`)와 같아야 한다. T-3이 이 값으로 문장을 확인하므로, 버튼 글자가 다시 바뀌면 테스트가 알려 준다.

### D-4. 재시도 버튼은 처리기가 요청하지 않는 조건에서 비활성이다

| ID | 지금 `disabled` | 바꾼 뒤 | 같은 값을 쓰는 곳 |
|---|---|---|---|
| R-8 | 없음 | `!online \|\| !focused` | R-1, D-2 자동 요청 조건 |
| R-3 | 없음 | `recommendationActionsDisabled` | R-2, R-9 |
| R-4 | `personalizedRecommendations.isRefilling` | `recommendationActionsDisabled` | R-2, R-9 |

- 오프라인인 이유는 화면 위 안내(`:1200`, "오프라인이에요. 저장된 결과를 표시하며, 연결 후 다시 시도할 수 있어요.")가 이미 알린다.
- 이로써 검색 화면 재시도 9개가 모두 비활성 조건을 갖고, 155 E-14가 9개 모두에서 성립한다.
- 비활성 표시는 `ReadRetryButton` 그대로다(`aria-disabled`, 투명도 0.5).

> D-N을 바꿔야 한다고 판단되면 그 부분을 구현하지 말고 이유를 보고한다.

## 5. 기각한 대안

- **실패 뒤 일정 시간이 지나면 자동 재시도**: 원인(오프라인·서버 오류)을 모른 채 요청을 반복하고, 버튼이 사라지는 문제가 남는다. 비슷한 작품·추천과 같은 "실패 뒤에는 사람이 다시 요청" 원칙을 따른다.
- **자동 요청 조건에 `search.isFetching`(전체 새로고침 중)도 넣기**: 재현된 결함이 아니다. 새로고침이 끝나도 목록이 끝 도달을 다시 알리지 않으면 다음 페이지가 멈출 수 있다.
- **빈 상태 설명에서 버튼 이름 빼기("위 버튼을 눌러")**: 낭독기 사용자는 "위"가 어디인지 알기 어렵다.
- **빈 상태에 행동 버튼 추가**: 바로 위 R-1과 같은 일을 하는 버튼이 둘이 된다.
- **문장을 `getReadRetryCopy` 결과로 조립**: 을/를을 글자에 맞춰 골라야 하고, 문구를 검색하기 어려워진다. T-3으로 충분하다.
- **R-8을 오프라인에서도 활성으로 두기(지금 동작)**: 누른 순간 아무 표시가 없어 눌렸는지 알 수 없다. 오프라인에서 비활성인 R-1·R-5~R-7과도 다르다.
- **`ReadRetryButton`이 온라인 여부를 직접 읽기**: 공통 부품을 쓰는 다른 13곳의 동작이 바뀐다. 비활성 조건은 지금처럼 화면이 정한다.

## 6. 계약 (타입·판정 순서)

```ts
// src/utils/searchScreenState.ts
/** 직전 다음 페이지 요청이 실패했으면 자동으로 다시 요청하지 않는다. 실패 뒤 요청은 화면의 재시도 버튼만 한다(docs/156 D-2). */
export function shouldAutoFetchNextSearchPage(input: {
  similarityMode: boolean;
  focused: boolean;
  online: boolean;
  hasSearchInput: boolean;
  hasSearchQuery: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
}): boolean;
// 참 ⇔ !similarityMode && focused && online && hasSearchInput && hasSearchQuery
//      && hasNextPage && !isFetchingNextPage && !isFetchNextPageError
```

**화면 연결** (`app/search.tsx`)
- `onEndReached`는 이 함수가 참일 때만 `search.fetchNextPage()`를 부른다. 다른 판정을 화면에 두지 않는다.
- R-8의 `onPress`는 지금처럼 `search.fetchNextPage()`다. 이 함수를 거치지 않는다. 실패 뒤 다시 요청하는 유일한 길이기 때문이다.

## 7. 데이터 모델 / SQL

없음.

## 8. 화면 명세

**바뀌는 곳** (행 번호는 2026-11-30 작업트리 기준)

| 위치 | 지금 | 바꾼 뒤 |
|---|---|---|
| `:80` import | `keywordSearchInputPhase, keywordSearchRetryPlan` | `shouldAutoFetchNextSearchPage`를 더한다 |
| `:1328` 빈 상태 설명의 필터 확인 제한 갈래(`:1326-1332` 블록) | "검색어와 필터는 유지돼요. 다시 시도를 눌러 작품 정보를 확인해 주세요." | "검색어와 필터는 유지돼요. 다시 불러오기를 눌러 작품 정보를 확인해 주세요." |
| `:1283-1289` R-3 | `disabled` 없음 | `disabled={recommendationActionsDisabled}` |
| `:1295-1302` R-4 | `disabled={personalizedRecommendations.isRefilling}` | `disabled={recommendationActionsDisabled}` |
| `:1417-1431` `onEndReached` | 화면 안의 조건 | `shouldAutoFetchNextSearchPage` |
| `:1494-1499` R-8 | `disabled` 없음 | `disabled={!online \|\| !focused}` |

- 하단 표시 순서(요청 중 → 실패 → 끝)와 그 문구, 155의 `retryFooter` 줄바꿈은 그대로다.
- UI 규칙 준수(UI-1~UI-13). 새 스타일은 없다.

## 9. 엣지 케이스

| ID | 상황 | 기대 동작 | 검증 |
|---|---|---|---|
| E-1 | 다음 페이지 실패 뒤 목록을 올렸다가 끝으로 다시 내림 | 자동 요청이 없다. 하단은 실패 문구와 R-8 그대로다 | T-1, T-5②, M-1 |
| E-2 | R-8로 다시 요청해 성공 | 다음 페이지가 붙는다. 그 뒤 끝에 닿으면 그다음 페이지를 자동으로 요청한다 | T-1, T-5③, M-1 |
| E-3 | R-8로 다시 요청했는데 또 실패 | 실패 문구와 R-8로 돌아오고, 자동 요청은 여전히 없다 | T-1, T-5④ |
| E-4 | 실패 뒤 검색어나 필터를 바꿈 | 새 조회라 오류 상태가 없고, 그 조회의 끝에서는 자동 요청이 된다 | T-1, M-1 |
| E-5 | 오프라인 | 자동 요청이 없고(지금과 같음) R-8이 비활성이다. 연결되면 R-8이 활성이 된다 | T-1, T-4, T-5④, M-2 |
| E-6 | 다음 페이지 요청 중이거나 비슷한 작품 모드 | 자동 요청이 없다(지금과 같음) | T-1 |
| E-7 | 필터 확인 제한 + 빈 결과 | 설명이 "…다시 불러오기를 눌러…"이고, 위에 "다시 불러오기" 버튼(접근성 이름 "작품 정보 다시 불러오기")이 있다 | T-3, T-5⑤ |
| E-8 | 추천 새로고침 실패 뒤 오프라인·화면 밖·다른 추천 작업 중 | R-3이 보이는 동안 비활성이다. 조건이 풀리면 활성이다 | T-4, M-3 |
| E-9 | 빈 자리 채우기 실패 뒤 같은 상황 | R-4가 비활성이라, 요청 없는 실패 토스트가 뜨지 않는다 | T-4, M-3 |
| E-10 | 폭 375·글자 1.3배 | R-8 줄과 빈 상태 설명이 잘리지 않는다 | T-5, M-2, M-4 |

## 10. 테스트 표

**모든 행을 테스트나 수동 확인으로 옮긴다. 줄이지 않는다.** 결과 숫자는 작업 기록에 남긴다.

| ID | 위치 | 입력 | 기대 | 수정 전 |
|---|---|---|---|---|
| T-1 | `src/utils/searchScreenState.test.ts` | `shouldAutoFetchNextSearchPage` 9건: 모두 통과하는 기준값 1건과, 한 값씩 바꾼 8건(`similarityMode` 참, `focused` 거짓, `online` 거짓, `hasSearchInput` 거짓, `hasSearchQuery` 거짓, `hasNextPage` 거짓, `isFetchingNextPage` 참, `isFetchNextPageError` 참) | 기준값만 참이고 8건은 거짓이다. 실패 메시지에 바꾼 키 이름을 넣는다 | 실패(함수 없음) |
| T-2 | `scripts/convergenceGuard.test.ts` "156 T-2" | `app/search.tsx`에서 `onEndReached={`부터 `onEndReachedThreshold`까지 | `shouldAutoFetchNextSearchPage(`를 부르고 `isFetchNextPageError: search.isFetchNextPageError`를 넘긴다. `search.hasNextPage &&`가 없다 | 실패 |
| T-3 | 같은 파일 "156 T-3" | `app/search.tsx` 원문, 그리고 `getReadRetryCopy({ subject: "작품 정보", isFetching: false, compact: true }).text` | 원문에 `` `검색어와 필터는 유지돼요. ${글자}를 눌러 작품 정보를 확인해 주세요.` ``가 있고, `다시 시도를 눌러`가 없다 | 실패 |
| T-4 | 같은 파일 "156 T-4" | `app/search.tsx`를 `<ReadRetryButton`으로 나누고, 각 조각을 처음 나오는 `/>`까지 자른 9개 | 9개 모두 `disabled={`가 있다. `subject="다음 검색 결과"`가 든 것은 `disabled={!online \|\| !focused}`, `"새 추천 12개"`·`"빈 추천 자리"`가 든 것은 `disabled={recommendationActionsDisabled}`다 | 실패(R-3·R-8은 없음, R-4는 값이 다름) |
| T-5 | `scripts/qa/searchScreenJourney.cjs` 새 사례(합성 웹) | ① 한 검색어에 첫 페이지 20개와 `hasNextPage: true`, 둘째 페이지 503 ② 실패 표시 뒤 목록을 화면 높이의 절반 이상 올렸다가 끝까지 내리기 3번, 1.5초 대기 ③ 둘째 페이지를 성공(다음 페이지 있음)으로, 셋째 페이지를 503으로 바꾼 뒤 R-8에 초점을 두고 Enter, 이어서 끝까지 내림 ④ 셋째 페이지 실패가 보이면 `context.setOffline(true)` 뒤 `false` ⑤ 다른 검색어에 빈 결과와 `country_filter_limited: true` | ② 둘째 페이지 요청 수가 실패 표시 때와 같고 R-8이 남아 있다 ③ Enter 뒤 둘째 페이지가 붙고, 끝까지 내리면 셋째 페이지를 자동으로 요청한다 ④ 오프라인이면 R-8의 `aria-disabled`가 `"true"`, 복귀하면 `"false"`다 ⑤ 설명 문장과 "작품 정보 다시 불러오기" 버튼이 함께 보인다. 폭 1440에서 ①~⑤, 375에서 ④·⑤를 보고 가로 넘침은 0이다 | ②④⑤ 실패 |
| T-6 | 기존 테스트 | 155 T-5~T-9(T-8의 9개 포함), 153 T-1~T-8, 132 keyword retry, `recommendationFeed`·`readRetry` 테스트, 기존 웹 여정 | 통과 | 통과 |
| M-1 | 실제 웹 8081, 폭 1440 | 3장 1·2번을 한 뒤 R-8에 키보드 초점을 둔다. 요청 막기를 풀고 Enter, 다시 끝까지 내린다. 끝으로 검색어를 바꿔 본다 | 실패 표시 뒤 요청이 늘지 않는다(한 번 시도는 기본 재시도를 포함해 2건). R-8이 사라지지 않고 키보드로 닿는다. Enter 뒤 다음 페이지가 붙고, 끝까지 내리면 그다음 페이지가 자동으로 온다. 바꾼 검색어의 끝에서도 자동 요청이 된다 | 수동 |
| M-2 | 실제 웹, 폭 375 | M-1의 실패 상태에서 개발자 도구를 오프라인 → 온라인으로 | 오프라인이면 R-8이 비활성(투명도 0.5)이고 오프라인 안내가 보인다. 온라인이면 활성이다. 줄이 잘리지 않는다 | 수동 |
| M-3 | 합성 웹 | 추천 새로고침·빈 자리 채우기 실패 뒤 오프라인 전환 | R-3·R-4가 보이는 동안 비활성이고, 요청 없는 실패 토스트가 없다. 저장소 파일은 늘리지 않는다(증거 폴더에서 일회성 확인 가능). 확인하지 못했으면 T-4로 대신했다고 적는다 | 수동 |
| M-4 | 앱 iOS 세로(가능하면) | M-1·M-2 표본, 글자 1.3배 | 웹과 같다. 실행하지 못했으면 이유를 적는다 | 수동 |

**바꾸거나 지우는 기존 assertion**: 없다.

## 11. 변경 파일 목록

| 파일 | 변경 |
|---|---|
| `src/utils/searchScreenState.ts`·`.test.ts` | D-2 함수, T-1 |
| `app/search.tsx` | D-2 연결, D-3 문구, D-4 비활성 3곳 |
| `scripts/convergenceGuard.test.ts` | T-2~T-4 |
| `scripts/qa/searchScreenJourney.cjs` | T-5 사례 |
| `docs/README.md`·`docs/00_work_chapters.md`·`docs/00_ui_style_rules.md`·`docs/development_next_steps.md` | 14장 STEP 5 |

다음 파일은 바꾸지 않는다.
- `src/components/common/ReadRetryButton.tsx`, `src/utils/readRetry.ts`
- `src/utils/recommendationFeed.ts`, `src/hooks/usePersonalizedRecommendations.ts`
- `src/hooks/useContentSearch.ts`, `src/lib/query.ts`
- `supabase/functions/**`

## 12. 범위 밖

- **누른 뒤 재시도 버튼이 "불러오는 중"으로 바뀔 때의 초점 이동**: 155 12장 그대로 유지한다.
- **이 파일의 기존 글꼴 직접 지정**: `hiddenResultsButtonText`("모두 보기"·"필터 적용")와 `resultsHint`·`loadMoreText` 등은 155 전부터 있던 스타일이다. 기존 코드 정리는 별도 결정이다.
- **검색 요청의 동작**: 재시도 횟수·대기 시간, 오프라인에서 멈춘 요청을 연결 뒤 보내는 TanStack 기본 동작.
- **다른 목록과 버튼**: 비슷한 작품·추천 목록의 페이지 요청, `ErrorState`의 "다시 시도" 버튼, 다른 화면의 재시도 버튼.
- **Edge Function 배포**: 155 12장과 같다.
- 작업 중 새로 찾은 것은 작업 기록에 한 줄로만 남기고, 다음 명세를 스스로 만들지 않는다.

## 13. 확실하지 않음

- 실패 뒤 목록이 끝 도달을 다시 알리는 정확한 계기(끝 근처를 벗어났다 들어옴, `data` 교체)는 실행해 보지 않았다. 판정은 T-1·T-2가, 화면 동작은 T-5②·M-1이 고정한다.
- iOS 확인은 실행 환경에 따라 못 할 수 있다. 못 하면 이유를 기록한다.

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase) 리포의 구현 담당이다. 이번 작업은 **정정**이다. 155가 바꾼 검색 화면에서 세 가지를 고친다(F 표는 1장).
- **F-1**: 안내 문구가 화면에 없는 버튼 이름("다시 시도")을 가리킨다.
- **F-2**: 일반 검색의 다음 페이지가 실패한 뒤에도 자동 요청이 반복된다.
- **F-3**: 활성으로 보이지만 눌러도 요청하지 않는 재시도 버튼이 3개다.

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙(UI-4.5·UI-11·UI-12.1·UI-13).
2. `docs/156_search_retry_paging_fixes_spec.md` — 이 명세 전체. D-1~D-4, 8장 표, 9장 E 표, 10장 T 표.
3. `docs/155_library_display_copy_retry_fixes_spec.md` D-7과 8장 R 표 — 버튼 ID R-1~R-9의 출처.
4. `docs/00_work_chapters.md` 4장-6(커밋은 사람이 한다)·4장-8(같은 일은 한 곳에서).
5. `AGENTS.md` — 테스트 규칙. **테스트 파일에서 React Native나 Supabase 모듈을 import하면 실행이 깨진다.**
6. `.agents/skills/scenenote-verify/SKILL.md` — 검증 절차.
7. 핵심 파일:
   - `app/search.tsx`(8장 표의 행, 비교용 `:453-467` `loadMoreSimilar`)
   - `src/utils/searchScreenState.ts`·`.test.ts`
   - `src/utils/recommendationFeed.ts:47-60`(같은 원칙의 추천 판정)
   - `scripts/convergenceGuard.test.ts`(155 T-8)
   - `scripts/qa/searchScreenJourney.cjs`

# 시작 상태 (반드시 유지)
- `git status`, `git log -1`, 154·155가 커밋됐는지를 기록한다. 커밋 전이면 그 변경을 그대로 두고 그 위에서 작업한다. 다른 작업자의 변경을 되돌리지 않는다.
- 기준선을 기록한다. 작성 시점에는 다음과 같았다.
  - `npm test`: 2,393개 통과·0 실패
  - typecheck: 통과
  - lint: 경고 1개(기존 `src/components/content/EpisodeProgressCard.tsx:74`)
- 155 T-5~T-9와 153 T-1~T-8은 끝까지 통과해야 한다.

# 바꾸면 안 되는 설계 결정
- **D-1 (최우선).** 검색 요청·TanStack 기본값·FlashList 설정·Edge Function을 바꾸지 않는다. 버튼의 `onPress`·`subject`·문구도 그대로다. 어기면 155에서 확인한 재시도 동작이 바뀐다.
- **D-2.** R-8의 `onPress`에 자동 요청 판정을 끼우지 않는다. 끼우면 실패 뒤 다시 요청할 길이 없어진다.
- **D-4.** 비활성 조건은 화면이 정한다. `ReadRetryButton`·`getReadRetryCopy`는 바꾸지 않는다.
- 다음은 호출만 하고 **바꾸지 않는다.**
  - `loadMoreSimilar`, `refreshRecommendations`, `retryRecommendationRefill`(`app/search.tsx`)
  - `shouldAutoLoadNextRecommendationBatch`(`src/utils/recommendationFeed.ts`)
  - `usePersonalizedRecommendations`

# STEP 1 — 실패하는 테스트부터
1. T-1을 `src/utils/searchScreenState.test.ts`에 "156 T-1 …" 이름으로 더한다.
2. T-2~T-4를 `scripts/convergenceGuard.test.ts`에 "156 T-n …" 이름으로 더한다. T-3은 `../src/utils/readRetry`에서 `getReadRetryCopy`를 가져온다.
3. `npm test`를 돌려 T-1~T-4가 실패하는 것을 눈으로 확인한다.
   - T-1은 함수가 없어서 같은 파일의 132 테스트도 함께 실패로 보일 수 있다. 실패 원인이 `shouldAutoFetchNextSearchPage` 없음인지 확인한다.
   - **실패하지 않는 행이 있으면 시나리오를 잘못 짚은 것이니 멈추고 보고한다.**
4. T-5 사례를 `scripts/qa/searchScreenJourney.cjs`에 더한다.
   - 155에서 쓴 방식(웹 export 뒤 여정 실행)으로, 수정 전 빌드에서 한 번 돌려 ②④⑤의 실패를 기록한다.
   - ②가 수정 전에도 통과하면 올리는 거리와 횟수를 바꿔 다시 해 본다. 그래도 재현되지 않으면 그 결과를 보고 항목에 적고 계속한다. 판정은 T-1·T-2가 고정한다.

# STEP 2 — 자동 요청 판정 (D-2)
1. `src/utils/searchScreenState.ts`에 6장 계약대로 `shouldAutoFetchNextSearchPage`를 만들고, 6장 주석을 단다.
2. `app/search.tsx` `:80` import에 이 함수를 더하고, `:1417-1431`을 바꾼다.

   교체 전:
   ```tsx
   onEndReached={() => {
     if (isSimilarityMode) {
       return;
     }
     if (
       focused && online &&
       hasSearchInput &&
       hasSearchQuery &&
       search.hasNextPage &&
       !search.isFetchingNextPage
     ) {
       void search.fetchNextPage();
       return;
     }
   }}
   ```

   교체 후:
   ```tsx
   onEndReached={() => {
     if (shouldAutoFetchNextSearchPage({
       similarityMode: isSimilarityMode, focused, online, hasSearchInput, hasSearchQuery,
       hasNextPage: search.hasNextPage, isFetchingNextPage: search.isFetchingNextPage,
       isFetchNextPageError: search.isFetchNextPageError
     })) void search.fetchNextPage();
   }}
   ```
3. T-1·T-2가 통과하는지 확인한다.

# STEP 3 — 버튼 비활성과 문구 (D-3·D-4)
1. 8장 표대로 R-3·R-4·R-8의 `disabled`를 바꾼다. 다른 prop은 건드리지 않는다.
2. `:1328`의 첫 갈래 문구를 D-3대로 바꾼다.
3. T-3·T-4와 155 T-8이 통과하는지 확인한다.

# STEP 4 — 전체 확인
1. 아래 검증 명령을 돌린다.
2. 수정 후 웹 export로 T-5와 기존 웹 여정을 돌린다.
3. M-1~M-4를 확인한다(UI-13.3~13.5).

# STEP 5 — 문서
- `docs/README.md`
  - 156 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다.
  - 155 행 끝에 "R-3·R-4·R-8 비활성과 필터 확인 제한 빈 상태 문구는 [156](156_search_retry_paging_fixes_spec.md)이 보완"을 더한다.
- `docs/00_work_chapters.md` 10장 표에 한 행을 더한다: `| CH0-27 | [156 검색 재시도 안내·다음 페이지 자동 요청](156_search_retry_paging_fixes_spec.md) | 사람 요청(2026-11-30 155 검증의 검색 화면 정정) | <결과> |`
- `docs/00_ui_style_rules.md`
  - UI-9 `ReadRetryButton` 행 끝에 "`disabled`에는 처리기가 요청하지 않는 조건(오프라인·화면 밖·다른 작업 중)을 넣는다(docs/156)"를 더한다.
  - UI-11에 한 줄을 더한다: "**UI-11.4** 목록 끝의 자동 다음 페이지 요청은 직전 요청이 실패하면 멈추고, 화면의 재시도 버튼으로만 다시 요청한다(검색 `shouldAutoFetchNextSearchPage`, 추천 `shouldAutoLoadNextRecommendationBatch`, docs/156)."
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내).
- 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-10 전부. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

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
- `app/search.tsx`에서 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 재사용한다.

# DEFINITION OF DONE
- [ ] T-1~T-4가 수정 전에 실패했고 수정 후 통과한다(실패 출력 보고)
- [ ] T-5가 수정 후 통과한다(수정 전 ②④⑤ 결과 보고)
- [ ] T-6과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다
- [ ] typecheck가 통과하고 lint 새 경고가 0개다
- [ ] `app/search.tsx`의 재시도 9개가 모두 `disabled` 조건을 갖고, R-3·R-4·R-8 값이 8장 표와 같다
- [ ] 실제 웹에서 다음 페이지 실패 뒤 요청이 늘지 않고, R-8이 오프라인에서 비활성이다(M-1·M-2)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 웹·앱 수동 확인 표(M-1~M-4)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/searchScreenState.ts
src/utils/searchScreenState.test.ts
app/search.tsx
scripts/convergenceGuard.test.ts
scripts/qa/searchScreenJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/development_next_steps.md
```
다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 154·155 커밋 여부, 기준선 통과 수
2. STEP 1 실패 출력: T-1~T-4 행마다 한 줄, T-5 수정 전 ②④⑤ 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint` 결과
4. T-5 수정 후 결과와 기존 웹 여정 결과
5. UI-13.2 검사 결과
6. 수동 확인 표(웹 1440·375 / iOS)와 E-1~E-10 대응
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안: 경로 목록과 제목 예시.
   - 154·155가 아직 커밋 전이면 `app/search.tsx`·`scripts/convergenceGuard.test.ts`·`scripts/qa/searchScreenJourney.cjs`가 155와 겹친다. 155의 검색 묶음과 합쳐 제안한다.
   - 커밋은 하지 않는다.
9. 사람이 할 일. 앱 코드만 바꾸므로 배포할 것이 없다.

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다. 배포는 사람이 한다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.**
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.
