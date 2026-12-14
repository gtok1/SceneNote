# 166. 165 이후 점검 — 신규 핀 저장의 계정 확인, 연결 상태 읽기 한 곳, 닉네임 입력 초점 테두리

작성일: 2026-12-14
대상 브랜치 기준: `ch0-154-161` `48132d8` + 작업트리(163·12/10·12/11·포스터 재시도 초점·164·165 구현, 모두 미커밋)
선행 문서: [공통 UI](00_ui_style_rules.md) UI-5.4·UI-9, [89 오프라인 저장](89_offline_save_trap_fixes_spec.md), [144 핀 편집](144_pin_detail_editing_recovery_fixes_spec.md), [165](165_online_status_detail_offline_read_rail_first_paint_fixes_spec.md) D-2·D-6, [138 닉네임 폼](138_profile_name_editing_recovery_fixes_spec.md)
챕터: CH0 · 계획: CH0-37 · 계기: 사람 요청(2026-12-14 "개선할점 찾아서 명세서 작성해줘"). H-1은 차단 결함 후보(가이드 5장, 개인정보)

> 2026-12-14에 165 구현과 작업트리 전체를 코드로 대조했다. 전체 테스트 2,513개·타입·린트(경고 0)가 통과했다. 165는 계약대로다.
> 고칠 것은 셋이다. H-1은 발견 목록의 "144 추가 발견(미재현)"을 코드로 따라간 결과다. 생성 모드 핀 저장은 작품 정보 확인을 기다린 뒤 계정을 다시 보지 않는다. 그 사이 다른 계정으로 바뀌면 이전 계정의 초안이 새 계정에 저장될 수 있다. H-2는 165가 "화면은 `useNetworkOnline`으로 읽기만 한다"(docs/08)고 정했지만 화면·폼 네 곳이 아직 `expo-network`를 따로 구독하는 것이다. H-3은 발견 목록의 "138 닉네임 입력 outlineStyle:none"으로, UI-5.4 위반이다.
> 화면은 보지 않았다. 세 항목 모두 STEP 1의 실패 확인으로 재현한다.

## 1. 문제 정의

| ID | 위치 | 증상 |
| --- | --- | --- |
| H-1 | 새 핀 작성 `/pins/new` | A 계정으로 핀을 쓰고 `저장`을 누른다. 작품 정보 확인(최대 15초)을 기다리는 동안 B 계정으로 바뀐다(로그아웃 뒤 B 로그인, 웹 다른 탭에서 계정 전환). 확인이 끝나면 A가 쓴 시간·메모·태그가 **B 계정의 핀으로 저장된다.** B 화면에는 "핀을 저장했어요."가 뜬다. 생성 요청이 A로 나간 뒤 바뀌면 핀은 A에 맞게 저장되지만, B 화면에 같은 안내가 뜬다 |
| H-2 | 작품 상세 진행 카드·서재 진행 수정 창·감상 폼·핀 폼 | 연결 상태를 읽는 곳이 둘이다. 조회는 앱 시작 때 연 `onlineManager`(165), 저장 전 안내는 화면마다 연 `expo-network` 구독이다. 화면 파일 세 곳은 오프라인 판정식을 직접 적었다. 165 T-6 ①은 함수 이름만 봐서 이것을 잡지 못했다. 사용자가 보는 차이는 드물다. 화면 쪽 첫 읽기가 늦게 끝나 새 값을 덮는 경우다(165 E-5가 조회에서만 막은 경우) |
| H-3 | 프로필 닉네임 입력칸(웹) | 키보드로 입력칸에 들어가도 초점 테두리가 없다. 다른 입력칸은 브라우저 기본 테두리가 보인다. UI-5.4는 컨테이너가 초점 표시를 대신할 때만 테두리를 지우게 한다 |

## 2. 근본 원인

### H-1 생성 모드는 계정을 다시 보지 않는다

- `src/components/pins/PinComposer.tsx:112-118`의 `editSaveIsCurrent()`는 첫 줄이 `if (mode !== "edit") return true;`다. 계정 확인(`auth.user?.id === owner`, `!auth.isLoading`)은 편집 모드에만 있다. 144는 편집 모드 수명 검사만 넣고 생성 모드를 그대로 두었다.
- 저장은 `:254-256`에서 `getPinContext`를 기다린 뒤 `editSaveIsCurrent()`를 다시 본다. 생성 모드는 항상 통과하고 `:268-271`의 `createMutation.mutateAsync`로 간다.
- 폼은 계정이 바뀌면 다시 만들어진다(`PinComposer`의 `key`에 계정, `:51-56`). 이전 폼의 `save`는 화면에서 사라진 뒤에도 계속 돈다. TanStack `useMutation`의 `mutateAsync`는 화면이 사라져도 요청을 보낸다.
- `createPin`(`src/services/pins.ts:93-106`)은 그 순간의 세션으로 `save_timeline_pin`을 부른다. 서버 함수는 `auth.uid()`로 행을 만든다(`supabase/migrations/20261116124742_atomic_pin_save.sql:18`). 그래서 B 계정 행이 된다.
- 응답 뒤 `:273-275`도 같은 함수로 확인하므로, 생성 모드는 계정이 바뀌어도 "핀을 저장했어요."를 띄운다. 이동은 `app/pins/new.tsx:47`의 `savedPinAccountCurrent`가 막는다.

### H-2 화면이 `expo-network`를 직접 읽는다

- `useNetworkState()`를 부르는 곳: `app/content/[id].tsx:15·122`, `app/(tabs)/library.tsx:24·170`, `src/components/content/ContentReviewEditor.tsx:2·48`, `src/components/pins/PinComposer.tsx:18·81`.
- 오프라인 판정식을 직접 적은 곳: `app/content/[id].tsx:315`(보러가기 대기)·`:579`(진행 카드), `app/(tabs)/library.tsx:957`(진행 수정 창). 모두 `isNetworkOffline`과 같은 식이다.
- 89는 앱의 `onlineManager`가 검색 탭을 열어야만 바뀌던 때라 폼이 기기 값을 직접 읽게 했다(89 4장). 165 D-2가 그 원인을 없앴다. 165 D-6은 폼 확인을 "바꾸지 않는 것"으로 두었다.
- `useNetworkState`(`node_modules/expo-network/build/Network.js:103-111`)는 첫 값이 `{}`(온라인)이다. 첫 읽기 결과가 바뀜 알림보다 늦게 오면 새 값을 덮는다.
- 165 T-6 ①은 `addNetworkStateListener(`·`getNetworkStateAsync(` 이름만 찾는다. `useNetworkState`는 `node_modules` 안에서 이 둘을 부르므로 걸리지 않았다.

### H-3 닉네임 입력칸의 테두리 제거

- `src/components/profile/ProfileHeaderCard.tsx:207`의 `styles.input`에 `outlineStyle: "none" as never`가 있다(2026-10-02 `b9a67cd`부터). 이 입력칸(`:102-116`)과 편집 영역에는 초점 때 바뀌는 스타일이 없다.
- 이 값이 있는 다른 곳은 `app/_layout.tsx:364` 하단 탭 하나다. 하단 탭은 `navIconFocusRing`(`:376-381`)이 대신 표시한다.

## 3. 재현 시나리오

1. H-1 ①(웹 390, 합성): A로 `/pins/new?contentId=…&episodeId=…`를 연다. 시간·메모를 쓰고 `저장`을 누른다. 저장 때의 작품 정보 요청(`/contents`)을 붙잡는다. B로 계정을 바꾼다(빈 B 폼이 보인다). 요청을 놓는다. `save_timeline_pin`이 B 토큰으로 한 번 나가고 B 화면에 "핀을 저장했어요."가 뜬다.
2. H-1 ②: 같은 화면에서 `저장` 뒤 `save_timeline_pin`(A 토큰) 응답을 붙잡는다. B로 바꾼 뒤 응답을 놓는다. 핀은 A에 저장된다. B 화면에 "핀을 저장했어요."가 뜬다.
3. H-2: 코드 대조만 한다. 웹에서는 두 원천이 같은 브라우저 이벤트를 들어 결과가 같다.
4. H-3(웹 390·1440, 합성): 프로필 → `닉네임 변경`. 입력칸에 초점이 있어도 `getComputedStyle(input).outlineStyle`이 `none`이다.

## 4. 설계 결정

### D-1. DB·서버·마이그레이션·Edge Function을 바꾸지 않는다

앱 코드·시험·문서만 바꾼다. `save_timeline_pin` 계약은 그대로다.

### D-2 (최우선). 핀 저장의 계정 확인은 생성·편집이 같다 (H-1)

- `src/utils/pinSave.ts`에 순수 함수 `pinSaveAccountCurrent`를 둔다. 폼을 연 계정(`owner`)이 비어 있지 않고, 인증 확인 중이 아니고, 지금 로그인 계정과 같을 때만 `true`다.
- `PinComposer`의 `editSaveIsCurrent`를 `saveIsCurrent`로 이름을 바꾼다. 첫 단계에서 두 모드 모두 `pinSaveAccountCurrent`를 본다. 그다음 편집 모드만 지금의 나머지 검사(마운트·화면 초점·편집 식별자·`defaultValues` 일치)를 본다.
- 확인 지점은 지금 네 곳 그대로다. 저장 시작(`:207`), 작품 정보 확인 뒤·생성 요청 전(`:256`), 저장 응답 뒤·안내 전(`:273`), 실패 안내 전(`:277`).
- 계정이 다르면 조용히 멈춘다. 요청·안내·이동을 하지 않는다. 이전 계정의 초안 복구 기록(`recovery.finish()`)도 지우지 않는다.
- 생성 모드에는 계정 외 수명 검사를 더하지 않는다. 같은 계정에서 `저장`을 누르고 화면을 떠나도 지금처럼 저장은 끝까지 간다(144 보존).
- 편집 모드 결과는 지금과 같다. 지금 편집 검사에 이미 같은 계정 조건이 들어 있다.

### D-3. 연결 상태는 `useNetworkOnline` 하나로 읽는다 (H-2)

- 화면·컴포넌트는 `expo-network`를 import하지 않는다. `expo-network`는 `src/lib/onlineStatus.ts`만 쓴다(165 D-2).
- 오프라인 판정식(`isConnected`·`isInternetReachable`)은 `src/utils/networkStatus.ts`의 `isNetworkOffline` 하나다. 화면은 `useNetworkOnline()`의 `online`만 쓴다.
- 감상 폼·핀 폼의 저장 전 확인(89)은 `if (!online)`이다. 문구(`ERROR_COPY.offlineSave`)·순서(오류 지우기 뒤, 검증·저장 잠금 전)·초안 유지는 그대로다.
- 진행 카드(`EpisodeProgressCard`)는 `isOffline` prop을 없애고 안에서 `const isOffline = !useNetworkOnline();`로 읽는다. 쓰는 곳(`:103`·`:119`·`:150`·`:405`)과 문구는 그대로다. 두 부모(작품 상세, 서재 진행 수정 창)는 넘기던 값을 지운다.
- 작품 상세 보러가기 대기 판정은 `offline: !online`이다.
- `useNetworkOnline`·`onlineStatus.ts`·`networkStatus.ts`는 바꾸지 않는다.
- 이 결정은 89 4장 "오프라인 판정은 `useNetworkState()` 값으로 한다"와 165 D-6의 "감상·핀 폼의 저장 전 오프라인 확인(`useNetworkState`·`isNetworkOffline`)" 중 **원천 부분만** 대체한다. 동작은 같다.

### D-4. 닉네임 입력칸은 다른 입력칸과 같은 초점 테두리를 쓴다 (H-3)

- `ProfileHeaderCard.tsx:207`의 `outlineStyle: "none" as never` 한 줄을 지운다. 브라우저 기본 초점 테두리가 나온다.
- 새 초점 스타일·전역 CSS를 만들지 않는다. 앱(iOS·Android)은 이 값을 쓰지 않아 바뀌지 않는다.
- 하단 탭(`app/_layout.tsx:364`)은 대신 표시가 있어 그대로 둔다.

### D-5. 바꾸지 않는 것

- 164·165 결과 전부(회차 줄, 오프라인 첫 조회, 연결 상태 시작, 자모 안내, 포스터).
- 핀 편집의 144 수명 검사, 생성 화면 `onSuccess`의 `savedPinAccountCurrent` 확인(`app/pins/new.tsx:47`).
- 오프라인 안내 문구와 모양(진행 카드 "오프라인에서는 저장할 수 없어요", 폼 "인터넷 연결 후 다시 저장해 주세요.").
- 닉네임 폼의 저장·검증·계정 경계(138).

## 5. 기각한 대안

| 대안 | 기각 이유 |
| --- | --- |
| H-1: 생성 요청에 계정 ID를 실어 서버가 다르면 거부 | `save_timeline_pin` 계약 변경이다(가이드 6장 멈춤 조건). 앱에서 요청 전에 막으면 충분하다 |
| H-1: 계정이 바뀌면 저장의 `AbortSignal`을 끊는다 | 요청이 이미 나갔으면 막지 못한다. 응답 뒤 안내도 따로 막아야 한다. 계정 확인 한 함수로 두 지점을 다 막는다 |
| H-1: 생성 모드에도 화면 초점·마운트 검사를 넣는다 | "저장을 누르고 떠나도 저장된다"는 지금 동작이 바뀐다(144 보존) |
| H-2: 폼은 기기 값을 계속 직접 읽는다 | 89의 이유(앱 `onlineManager`가 검색 탭에 달림)는 165로 없어졌다. 같은 일을 다섯 곳에서 한다 |
| H-2: 진행 카드 prop을 두고 부모가 `!online`을 넘긴다 | 두 부모가 같은 값을 따로 만든다. 카드를 새로 쓰는 곳마다 다시 넘겨야 한다 |
| H-3: 이 입력칸에만 색 테두리 스타일을 만든다 | 다른 입력칸은 브라우저 기본 테두리다. 이 칸만 모양이 달라진다 |

## 6. 계약

### 계정 확인 (`src/utils/pinSave.ts`)

```ts
/** 폼을 연 계정이 지금도 로그인 계정일 때만 핀 저장을 이어 간다 (docs/166 D-2). */
export function pinSaveAccountCurrent(input: {
  owner: string;
  authUserId: string | null | undefined;
  authLoading: boolean;
}): boolean {
  return input.owner !== "" && !input.authLoading && input.authUserId === input.owner;
}
```

### `PinComposer` (`src/components/pins/PinComposer.tsx:112-118`)

```ts
const saveIsCurrent = () => {
  const auth = useAuthStore.getState();
  if (!pinSaveAccountCurrent({ owner, authUserId: auth.user?.id, authLoading: auth.isLoading })) return false;
  if (mode !== "edit") return true;
  return editMounted.current && navigation.isFocused() && currentEditIdentity.current === editIdentity &&
    defaultValues?.id === pinId && defaultValues.user_id === owner &&
    defaultValues.content_id === contentId && defaultValues.episode_id === episodeId;
};
```

- `:207`·`:256`·`:273`·`:277`의 `editSaveIsCurrent()`를 `saveIsCurrent()`로 바꾼다. 다른 줄은 바꾸지 않는다.
- 편집 모드의 판정 결과는 바뀌지 않는다(같은 조건을 순서만 나눴다).

### 연결 상태 읽기

| 파일 | 지금 | 바뀐 뒤 |
| --- | --- | --- |
| `app/content/[id].tsx` | `:15` `useNetworkState` import, `:122` `const networkState = useNetworkState();`, `:315` `offline: networkState.isConnected === false \|\| …`, `:579` `isOffline={…}` | `useNetworkOnline` import(`@/hooks/useNetworkOnline`), `const online = useNetworkOnline();`, `offline: !online`, `isOffline` prop 줄 삭제 |
| `app/(tabs)/library.tsx` | `:24` import, `:170` `const networkState = useNetworkState();`, `:957` `isOffline={…}` | 세 줄 삭제 |
| `src/components/content/EpisodeProgressCard.tsx` | `:38` `isOffline?: boolean;`, `:49` `isOffline = false,` | 두 줄 삭제. 함수 본문 첫 부분에 `const isOffline = !useNetworkOnline();` |
| `src/components/content/ContentReviewEditor.tsx` | `:2` import, `:14` `isNetworkOffline` import, `:48` `const network = useNetworkState();`, `:151` `if (isNetworkOffline(network)) {` | `useNetworkOnline` import, `isNetworkOffline` import 삭제, `const online = useNetworkOnline();`, `if (!online) {` |
| `src/components/pins/PinComposer.tsx` | `:15` `isNetworkOffline` import, `:18` import, `:81` `const network = useNetworkState();`, `:208` `if (isNetworkOffline(network)) {` | `useNetworkOnline` import, `isNetworkOffline` import 삭제, `const online = useNetworkOnline();`, `if (!online) {` |

### 초점 테두리 (`src/components/profile/ProfileHeaderCard.tsx`)

`styles.input`(`:199-209`)에서 `outlineStyle: "none" as never,` 한 줄만 지운다.

## 7. 데이터 모델 / SQL

해당 없음(D-1).

## 8. 화면 명세

| 화면 | 상황 | 지금 | 바뀐 뒤 |
| --- | --- | --- | --- |
| 새 핀 작성 | 작품 정보 확인 중 다른 계정으로 바뀜 | 이전 계정의 핀이 새 계정에 저장, "핀을 저장했어요." | 저장하지 않는다. 새 계정 화면은 아무 안내 없이 그대로 |
| 새 핀 작성 | 생성 요청이 나간 뒤 다른 계정으로 바뀜 | 핀은 이전 계정에 저장, 새 계정 화면에 "핀을 저장했어요." | 핀은 이전 계정에 저장, 새 계정 화면에 안내 없음 |
| 진행 카드·감상·핀 폼 | 오프라인 | 안내·저장 막힘 | 같다(원천만 바뀜) |
| 프로필 닉네임 입력(웹) | 키보드 초점 | 테두리 없음 | 브라우저 기본 초점 테두리 |

## 9. 엣지 케이스

| ID | 상황 | 기대 | 확인 |
| --- | --- | --- | --- |
| E-1 | 생성, 작품 정보 확인 대기 중 B로 전환 → 확인 끝남 | `save_timeline_pin` 0건(어느 계정도). "핀을 저장했어요." 없음. B 폼은 빈 채로 편집 가능 | T-3 ① |
| E-2 | 생성, 생성 요청(A 토큰)이 나간 뒤 B로 전환 → 응답 | 핀은 A에 저장. B 화면에 "핀을 저장했어요." 없음. 주소 그대로 | T-3 ② |
| E-3 | 생성, 같은 계정 정상 저장 | 안내·이동 그대로 | `pinDraftRecoveryJourney` 기존 사례 |
| E-4 | 생성, 같은 계정에서 `저장` 뒤 화면을 떠남 | 지금처럼 저장 계속(144 보존) | 코드 대조(생성 모드에 초점·마운트 검사 없음), T-2 ③ |
| E-5 | 확인 대기 중 로그아웃(계정 없음) | 멈춤. 요청 없음 | T-1 ③ |
| E-6 | 인증 확인 중(`isLoading`) | 멈춤 | T-1 ⑤ |
| E-7 | 편집 모드 전부(144 사례) | 그대로 | `pinDetailEditJourney` 전체, T-1 |
| E-8 | 진행 카드, 웹 오프라인 | "오프라인에서는 저장할 수 없어요". 재연결하면 사라짐. 쓰기 요청 0 | T-6(보존) |
| E-9 | 핀 폼, 웹 오프라인 `저장` | "인터넷 연결 후 다시 저장해 주세요."·요청 0·초안 유지. 재연결 후 저장 | T-7(보존) |
| E-10 | 감상 폼, 오프라인 `저장` | 89 그대로 | T-5(바뀐 식), `reviewEmptySaveJourney`·`reviewErrorEditJourney`·`reviewPartialSaveJourney` |
| E-11 | 작품 상세 보러가기 대기, 오프라인 | 기다리지 않음(그대로) | 기존 `contentDetailWatchActionPending` 시험, 코드 대조 |
| E-12 | 서재 탭 진행 수정 창, 오프라인 | 카드가 스스로 안내 | 코드 대조(같은 컴포넌트), T-4 ④ |
| E-13 | 앱, 첫 연결 읽기 전 | 온라인 취급(지금 `useNetworkState`의 `{}`와 같음) | 코드 대조, M-3 |
| E-14 | 검색 화면 온라인 판정 | 그대로 | `searchScreenJourney` |
| E-15 | 웹 닉네임 입력칸 초점 | `outline-style`이 `none`이 아니고 `outline-width` > 0 | T-8 |
| E-16 | 하단 탭 초점 링 | 그대로 | T-4 ⑤, 코드 대조 |
| E-17 | 앱(iOS·Android) 닉네임 입력 | 바뀜 없음 | 코드 대조 |
| E-18 | 닉네임 저장·검증·계정 경계(138) | 그대로 | `profileNameJourney` 기존 사례 |

## 10. 테스트 표

모든 행을 테스트로 옮긴다. 줄이지 않는다.

| ID | 위치 | 내용 | 수정 전 |
| --- | --- | --- | --- |
| T-1 | `src/utils/pinSave.test.ts` "166 T-1" | `pinSaveAccountCurrent`: ① `{ owner: "a", authUserId: "a", authLoading: false }` → true ② `authUserId: "b"` → false ③ `authUserId: null`·`undefined` → false ④ `owner: ""`, `authUserId: ""` → false ⑤ `authLoading: true`(같은 계정) → false | import 실패 |
| T-2 | `scripts/convergenceGuard.test.ts` "166 T-2" | `PinComposer.tsx`: ① `editSaveIsCurrent`가 없다 ② `saveIsCurrent` 본문에서 `pinSaveAccountCurrent(`가 `mode !== "edit"`보다 앞이다 ③ `saveIsCurrent` 본문의 `mode !== "edit"` 앞에 `isFocused`·`editMounted`가 없다 ④ `saveIsCurrent()` 호출이 4번이다 | 실패 |
| T-3 | `scripts/qa/pinDraftRecoveryJourney.cjs` "166 create save account switch" | 390. 픽스처에 저장용 작품 정보 요청(`/contents`)과 `save_timeline_pin`을 붙잡는 단계를 더한다(`pinDetailEditJourney.cjs:61`·`:77`·`:84`의 `setContextMode`·`setRPCMode`·`release` 방식). 모든 `save_timeline_pin` 요청은 기존 처리기 assert 전에 단계·토큰과 함께 기록한다. ① A로 `/pins/new` → 시간·메모 → `저장` → `/contents` 붙잡힘 확인 → `switchAccount("B")` → 빈 B 메모 칸 확인 → 놓기 → 2프레임 + 1,000ms 기다림: 이 단계의 `save_timeline_pin` 0건, B 토큰 `save_timeline_pin` 0건, "핀을 저장했어요." 0개, A·B 핀 수 그대로, 주소 `/pins/new` ② A로 `저장` → `save_timeline_pin`(A 토큰) 응답 붙잡힘 → `switchAccount("B")` → 놓기: A 핀 1개 늘어남(메모 일치), "핀을 저장했어요." 0개, 주소 `/pins/new`, B 메모 칸 빈 값·편집 가능 | ①② 실패해야 한다 |
| T-4 | `scripts/convergenceGuard.test.ts` "166 T-4" | `app/`·`src/`(시험 제외)에서 ① `from "expo-network"`가 있는 파일은 `src/lib/onlineStatus.ts` 하나 ② `isInternetReachable`이 있는 파일은 `src/utils/networkStatus.ts` 하나 ③ `useNetworkOnline(`이 `app/search.tsx`, `app/content/[id].tsx`, `src/components/content/EpisodeProgressCard.tsx`, `src/components/content/ContentReviewEditor.tsx`, `src/components/pins/PinComposer.tsx`에 있다 ④ `EpisodeProgressCard.tsx`에 `isOffline?:`가 없고, `app/`의 어느 파일에도 `isOffline=`가 없다 ⑤ `outlineStyle: "none"`이 있는 파일은 `app/_layout.tsx` 하나 | 실패 |
| T-5 | `src/utils/offlineSave.test.ts` "89 T-3" | **바꾸는 기존 assertion.** 두 정규식의 판정식만 바꾼다. 감상 폼: `if\s*\(!online\)\s*\{\s*setSubmitError\(\{\s*kind:\s*"persistent",\s*message:\s*ERROR_COPY\.offlineSave\s*\}\);\s*return;\s*\}`. 핀 폼: `if\s*\(!online\)\s*\{\s*setError\(ERROR_COPY\.offlineSave\);\s*return;\s*\}`. 순서 검사(오류 지우기 뒤·`toIsoWatchDate(` 전·`saveLock.current = true` 전)와 문구 복사본 검사는 그대로 | 구현 전에는 통과, 구현 뒤 바꾸지 않으면 실패 |
| T-6 | `scripts/qa/seasonProgressJourney.cjs` "166 progress card offline notice" | **보존.** 390, 164 T-2의 7/12화 픽스처. 상세(온라인) → `setOffline(true)` → "오프라인에서는 저장할 수 없어요" 보임 → `setOffline(false)` → 안내 사라짐. 쓰기 요청 0 | 통과(보존) |
| T-7 | `scripts/qa/pinDraftRecoveryJourney.cjs` "166 offline pin save guard" | **보존.** 390. A로 `/pins/new` → 시간·메모 → `setOffline(true)` → `저장`: "인터넷 연결 후 다시 저장해 주세요." 보임, `save_timeline_pin` 0건, 메모 그대로 → `setOffline(false)` → `저장`: A 토큰 1건, 저장 완료 | 통과(보존) |
| T-8 | `scripts/qa/profileNameJourney.cjs` "166 nickname focus ring" | 390·1440. 프로필 → `닉네임 변경` → 입력칸에 초점(`document.activeElement`가 입력칸) → `getComputedStyle(input)`의 `outlineStyle`이 `none`이 아니고 `parseFloat(outlineWidth) > 0`. 같은 값을 로그인 화면 이메일 칸에서 재어 보고 함께 기록한다(비교용, assertion은 닉네임 칸만) | 실패해야 한다 |

**바꾸는 기존 assertion:** T-5(89 T-3)의 두 정규식뿐이다. 다른 기존 assertion을 바꿔야 하면 고치기 전에 멈추고 보고한다. (검증 뒤 15장 S-1에서 94 T-6의 찾는 문자열 하나를 더했다.)

**영향 여정:** 전부 수정 후 통과해야 한다.
- 핀 저장: `pinDraftRecoveryJourney`, `pinDetailEditJourney`, `pinInputJourney`, `savedPinReturnJourney`, `pinScopeJourney`
- 연결 상태: `seasonProgressJourney`, `earlyAiringProgressJourney`, `searchProgressJourney`, `libraryNavigationJourney`, `contentLibraryAddJourney`, `reviewEmptySaveJourney`, `reviewErrorEditJourney`, `reviewPartialSaveJourney`, `searchScreenJourney`
- 초점 테두리: `profileNameJourney`, `profileSummaryJourney`

**수동 확인**

실제 계정에서는 읽기만 한다. 핀 `저장`, 닉네임 `저장`, 상태·진행·본 횟수 버튼을 누르지 않는다. 검색 탭·인물 탭·인물 상세는 열지 않는다.

| ID | 환경 | 확인 |
| --- | --- | --- |
| M-1 | 웹 390, 합성 | T-3 ①②를 눈으로 본다. B 화면에 안내가 뜨지 않고 빈 폼이 그대로다 |
| M-2 | 웹 1440, 합성(실제 계정이면 `닉네임 변경`만 누르고 `취소`) | 프로필에서 Tab으로 `닉네임 변경` → 입력칸. 테두리가 로그인 화면 입력칸과 같은 모양으로 보인다 |
| M-3 | iOS 시뮬레이터 또는 실기(사람) | 비행기 모드(시뮬레이터는 Mac 네트워크 끄기)에서 작품 상세 진행 카드 안내, 새 핀 `저장`의 연결 안내. 연결 복구 뒤 안내가 사라진다 |

## 11. 변경 파일 목록

| 파일 | 변경 |
| --- | --- |
| `src/utils/pinSave.ts`, `src/utils/pinSave.test.ts` | D-2 판정, T-1 |
| `src/components/pins/PinComposer.tsx` | D-2 `saveIsCurrent`, D-3 `online` |
| `src/components/content/ContentReviewEditor.tsx` | D-3 `online` |
| `src/components/content/EpisodeProgressCard.tsx` | D-3 prop 제거·안에서 읽기 |
| `app/content/[id].tsx`, `app/(tabs)/library.tsx` | D-3 |
| `src/components/profile/ProfileHeaderCard.tsx` | D-4 한 줄 삭제 |
| `src/utils/offlineSave.test.ts` | T-5 |
| `scripts/convergenceGuard.test.ts` | T-2, T-4 |
| `scripts/qa/pinDraftRecoveryJourney.cjs`, `seasonProgressJourney.cjs`, `profileNameJourney.cjs` | T-3, T-7, T-6, T-8 |
| `docs/00_ui_style_rules.md`, `docs/08_frontend_architecture.md` | 규칙 문장 |
| `docs/README.md`, `docs/00_work_chapters.md`, `docs/development_next_steps.md` | 상태·작업 기록 |

## 12. 범위 밖

- 감상 폼의 두 번째 저장(본 시기)이 첫 저장 뒤 계정 전환을 만나는 경우. 행 ID로 쓰므로 RLS가 막고 실패로 끝난다(데이터가 다른 계정으로 가지 않는다). 이번에 바꾸지 않는다.
- 생성 모드의 화면 이탈 뒤 저장 계속(144 보존).
- 앱으로 돌아올 때 다시 읽기(`focusManager`의 앱 상태 연결, 165 12장 그대로).
- 오프라인 안내 모양·문구 통일(164 12장 그대로).
- 장르 선택 유지 규칙 네 곳(164 12장 그대로).
- 다른 입력칸의 초점 표시 모양 바꾸기.

## 13. 확실하지 않음

- H-1은 코드로 판단했다. 이전 폼의 `save`가 화면에서 사라진 뒤에도 `mutateAsync`가 요청을 보내는지는 TanStack 5.100.8 `MutationObserver.mutate`로 판단했다. T-3 ①이 수정 전에 실패하지 않으면 멈추고 보고한다.
- 실제 사용에서 15초 안에 계정이 바뀌는 경우는 드물다(공용 기기, 웹 다른 탭). 그래도 결과가 다른 계정에 남는 개인정보 문제라 이번에 넣는다.
- H-3의 테두리 모양은 브라우저마다 다르다(Chrome `auto`). 앱 화면 검증은 웹 Chrome 기준이다.

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote(Expo·React Native Web·Supabase) 저장소에서 165 이후 점검으로 찾은 결함을 고친다. 정정 작업이다.
- A. 새 핀 저장이 기다리는 동안 계정이 바뀌면 저장·안내하지 않는다(D-2, 최우선)
- B. 연결 상태를 `useNetworkOnline` 하나로 읽는다(D-3)
- C. 닉네임 입력칸의 초점 테두리를 되살린다(D-4)

1장 H-1~H-3 표가 고칠 증상이다.

# READ FIRST
1. `docs/00_ui_style_rules.md`: 웹·앱 공통 UI 규칙. UI-5.4(초점 테두리)·UI-9(공용 부품)·UI-13(검증)을 따른다.
2. 이 명세서 1~13장 전부.
3. `AGENTS.md`: 시험 규칙. 시험 파일에서 React Native·Supabase 모듈을 import하면 실행이 깨진다.
4. A: `src/components/pins/PinComposer.tsx:45-150`·`:200-285`, `src/utils/pinSave.ts`·`.test.ts`, `app/pins/new.tsx:30-60`, `src/stores/savedPinReturnStore.ts:21-31`, `docs/144_pin_detail_editing_recovery_fixes_spec.md`의 수명 검사 결정, `scripts/qa/pinDetailEditJourney.cjs:53-104`(붙잡기·계정 전환 방식), `scripts/qa/pinDraftRecoveryJourney.cjs:95-232`·`:410-430`.
5. B: `docs/165_online_status_detail_offline_read_rail_first_paint_fixes_spec.md` 4장 D-2·D-6, `docs/89_offline_save_trap_fixes_spec.md` 4장, `src/hooks/useNetworkOnline.ts`, `src/lib/onlineStatus.ts`, `src/utils/offlineSave.test.ts`, 6장 "연결 상태 읽기" 표의 파일과 줄.
6. C: `src/components/profile/ProfileHeaderCard.tsx:95-125`·`:195-210`, `app/_layout.tsx:355-385`, `scripts/qa/profileNameJourney.cjs:100-125`.

# 시작 상태 (반드시 유지)
- 기준 브랜치 `ch0-154-161`. 시작할 때 HEAD와 작업트리(163·12/10·12/11·포스터·164·165 변경의 커밋 여부)를 기록한다.
- 시작할 때 통과 수를 기록한다(2026-12-14 기준 2,513). 린트 경고는 0이다.
- 164·165 결과는 4장 D-5대로 그대로 둔다.

# 바꾸면 안 되는 설계 결정
D-1~D-5(4장). 특히 아래를 지킨다.
- **D-2 (최우선).** 계정 확인은 생성·편집 모두 `pinSaveAccountCurrent` 하나다. 계정이 다르면 요청·안내·이동·초안 기록 삭제를 하지 않는다. 생성 모드에 계정 외 수명 검사(화면 초점·마운트)를 넣지 않는다. 어기면 이전 계정 초안이 새 계정에 저장되거나(H-1 재발), "저장 뒤 떠나기"가 깨진다.
- 편집 모드의 판정 결과를 바꾸지 않는다. 144 여정이 모두 그대로 통과해야 한다.
- 연결 판정은 `isNetworkOffline` 하나, 화면은 `useNetworkOnline()`만 쓴다. `useNetworkOnline`·`onlineStatus.ts`·`networkStatus.ts`를 바꾸지 않는다(D-3).
- 오프라인 안내 문구·위치·순서는 그대로다(D-3).
- 초점 테두리는 한 줄 삭제뿐이다. 새 스타일·전역 CSS를 만들지 않는다(D-4).
- DB·서버·Edge Function·`save_timeline_pin` 계약을 바꾸지 않는다(D-1).

# STEP 1 — 실패하는 테스트부터
1. T-1·T-2·T-4를 해당 파일에 "166 T-n …" 이름으로 더한다.
2. `npm test`로 새 행이 실패하는 것을 눈으로 확인한다. 새 이름이 없어서 생기는 import 실패도 실패로 기록한다.
3. T-3·T-6·T-7·T-8 사례를 더한다. 164·165에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 돌리고 결과를 기록한다.
   - T-3 ①②, T-8은 반드시 실패해야 한다. 실패하지 않으면 멈추고 보고한다.
   - T-6·T-7은 수정 전에도 통과해야 한다(보존). 실패하면 멈추고 보고한다.
4. T-5는 아직 바꾸지 않는다(STEP 3에서 구현과 함께 바꾼다).

# STEP 2 — A. 핀 저장 계정 확인 (D-2)
1. `src/utils/pinSave.ts`에 6장 `pinSaveAccountCurrent`를 더한다.
2. `PinComposer.tsx:112-118`을 6장 `saveIsCurrent`로 바꾸고, 네 호출(`:207`·`:256`·`:273`·`:277`)의 이름만 바꾼다.
3. T-1·T-2·T-3과 `pinDetailEditJourney` 전체가 통과하는지 확인한다.

# STEP 3 — B. 연결 상태 읽기 (D-3)
1. 6장 "연결 상태 읽기" 표대로 다섯 파일을 바꾼다.
2. `offlineSave.test.ts`의 89 T-3 두 정규식을 10장 T-5대로 바꾼다. 다른 줄은 바꾸지 않는다.
3. T-4 ①~④, T-5, T-6, T-7과 영향 여정 중 연결 상태 여정이 통과하는지 확인한다.

# STEP 4 — C. 초점 테두리 (D-4)
1. `ProfileHeaderCard.tsx:207`의 `outlineStyle: "none" as never,` 한 줄을 지운다.
2. T-4 ⑤, T-8과 `profileNameJourney`·`profileSummaryJourney`가 통과하는지 확인한다.

# STEP 5 — 전체 확인
1. 아래 검증 명령을 돌린다.
2. 웹 export로 T-3·T-6·T-7·T-8과 10장 "영향 여정"을 돈다.
3. M-1·M-2를 확인한다(UI-13.3~13.5). 실제 계정은 10장 "수동 확인" 머리의 금지 목록을 지킨다. 쓸 수 없으면 합성 웹으로 대신했다고 적는다.

# STEP 6 — 문서
- `docs/README.md`: 166 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
- `docs/00_work_chapters.md`
  - 10장 표에서 CH0-36 아래에 한 행을 더한다: `| CH0-37 | [166 신규 핀 저장 계정 확인·연결 상태 읽기·닉네임 초점 테두리](166_pin_create_account_guard_online_source_nickname_focus_fixes_spec.md) | 사람 요청(2026-12-14 165 이후 점검) | <결과>. CH0 종료 조건 2/4 유지 |`
  - 발견 목록의 "144 추가 발견(미재현)" 줄과 "138 닉네임 입력은 …" 줄 끝에 각각 `→ 166에서 처리(<결과>)`를 붙인다. 줄을 지우지 않는다.
- `docs/00_ui_style_rules.md` UI-9 표의 `moveFocusIfInside` 행 아래에 한 행을 더한다: `| \`useNetworkOnline\` | \`src/hooks/useNetworkOnline.ts\` | 연결 상태 읽기(조회 안내·저장 전 안내 공통). 원천은 \`src/lib/onlineStatus.ts\` 하나이고, 화면은 \`expo-network\`를 직접 쓰지 않는다(docs/165·166) |`
- `docs/08_frontend_architecture.md` 177줄 끝("…읽기만 한다(docs/165).") 뒤에 넣는다: "감상·핀 폼과 진행 카드의 저장 전 오프라인 안내도 이 값을 쓴다(docs/166)."
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내). T-3 수정 전·후, T-8 수정 전·후 값, M-3 대기를 넣는다.
- 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-18 전부 처리한다. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

# 검증 명령
순서대로 전부 통과해야 한다.
```
npm test
npm run typecheck
npm run lint
```
기본 node가 깨져 있으면 검증 스킬의 Node 24 옵션을 쓴다.
```
PATH=/opt/homebrew/opt/node@24/bin:$PATH python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```
- `npm test`에서 기존 테스트가 하나도 깨지면 안 된다(기준선은 시작할 때 기록한 수).
- 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 다시 쓴다.

# DEFINITION OF DONE
- [ ] T-1·T-2·T-4가 수정 전에 실패했고 수정 후 통과한다. 실패 출력을 보고했다
- [ ] T-3 ①②, T-8이 수정 전에 실패했고 수정 후 통과한다
- [ ] T-6·T-7이 수정 전·후 모두 통과한다
- [ ] 바꾼 기존 assertion은 T-5(89 T-3)의 두 정규식뿐이다
- [ ] 영향 여정과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다
- [ ] typecheck 통과, lint 경고 0개
- [ ] 계정이 바뀐 뒤 이전 폼이 `save_timeline_pin`을 보내거나 "핀을 저장했어요."를 띄우지 않는다(T-3)
- [ ] `expo-network`를 import하는 곳이 `src/lib/onlineStatus.ts` 하나다(T-4 ①)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 수동 확인 표(M-1~M-3)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/pinSave.ts
src/utils/pinSave.test.ts
src/components/pins/PinComposer.tsx
src/components/content/ContentReviewEditor.tsx
src/components/content/EpisodeProgressCard.tsx
app/content/[id].tsx
app/(tabs)/library.tsx
src/components/profile/ProfileHeaderCard.tsx
src/utils/offlineSave.test.ts
scripts/convergenceGuard.test.ts
scripts/qa/pinDraftRecoveryJourney.cjs
scripts/qa/seasonProgressJourney.cjs
scripts/qa/profileNameJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/08_frontend_architecture.md
docs/development_next_steps.md
```
영향 여정이 깨지면 고치기 전에 이유를 보고한다. 다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 작업트리(163·12/10·12/11·포스터·164·165 변경의 커밋 여부), 기준선 통과 수
2. STEP 1 실패 출력: T-1·T-2·T-4 행마다 한 줄, T-3 ①②·T-8의 수정 전 결과, T-6·T-7의 수정 전 통과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint`
4. T-3·T-6·T-7·T-8과 영향 여정의 수정 후 결과. T-3 ①의 수정 전 B 토큰 요청 수, T-8의 수정 전·후 `outlineStyle`·`outlineWidth`
5. UI-13.2 검사 결과
6. 수동 확인 표(M-1~M-3)와 E-1~E-18 대응
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안. 커밋은 하지 않는다.
   - A: 핀 저장 계정 확인(D-2)과 T-1·T-2·T-3
   - B: 연결 상태 읽기(D-3)와 T-4 ①~④·T-5·T-6·T-7
   - C: 초점 테두리(D-4)와 T-4 ⑤·T-8
   - 문서
   - 여러 묶음이 함께 바꾸는 파일(`PinComposer.tsx`·`convergenceGuard.test.ts`·`pinDraftRecoveryJourney.cjs`)을 적는다
9. 사람이 할 일
   - M-3(iOS), 165 M-3, 164 M-4(iOS)·M-1(실제 계정).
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

## 15. 검증 후 보완 (2026-12-14)

> 166 구현을 검증했다. D-2~D-4는 계약대로 들어갔다. dot이 남긴 수정 전 사본과 비교하면 제품 파일 변경은 7개이고 모두 11장 목록 안이다. 범위 밖 변경은 없다.
> 타입 검사와 린트(경고 0)는 통과했다. 합성 웹 결과도 기대대로다.
> - T-3 ①②: 수정 전에는 B 계정 저장 요청 1건, B 화면 성공 안내 1회가 나왔다. 수정 후 둘 다 0이다.
> - T-6·T-7: 수정 전후 모두 통과했다.
> - T-8: `none 1px`가 `auto 1px`로 바뀌었다.
> - 영향 여정 16종: 260/260 통과.
>
> 남은 것은 `npm test` 2,515/2,516의 실패 1건이다. 이 명세가 바꾸는 기존 assertion 하나를 빠뜨렸기 때문이다. dot은 10장 규칙대로 고치지 않고 멈춰 보고했다.
> 실제 계정 웹은 8081이 로그아웃 상태라 보지 못했다(로그인은 대신하지 않는다). iOS M-3도 아직 확인 전이다.
> 같은 흐름·같은 원인(D-3)의 보완이라 새 번호를 쓰지 않는다(작성 패턴 번호 규칙, 가이드 4장-4).

### 15.1 남은 것

| ID | 어디 | 무엇 | 원인 |
|----|------|------|------|
| S-1 | `src/utils/pinTagInput.test.ts:95` "94 T-6" | 이 시험은 저장할 때 아직 칩이 되지 않은 태그를 검증 전에 합치는지 순서로 확인한다. 오프라인 확인 위치를 `save.indexOf("isNetworkOffline(")`로 찾는다. D-3이 이 식을 `if (!online)`으로 바꿔 값이 −1이 되었다. 그래서 "expected tag merge between offline and time checks"로 실패한다 | 10장의 "바꾸는 기존 assertion"을 89 T-3 정규식(`isNetworkOffline\(network\)`)으로만 찾았다. 함수 이름 `isNetworkOffline(`로는 시험·여정 전체를 찾지 않았다 |
| S-2 | `docs/README.md` 166 행, `docs/00_work_chapters.md` CH0-37 행 | 상태 칸이 "코드 검사 94 T-6 실패"다 | S-1 뒤에 갱신한다 |
| S-3 | `docs/00_work_chapters.md` 발견 목록 첫 줄 "160 실제 웹 1440px …22px" | 이 줄에 처리 표시가 없다. 실제로는 162 F-1·E-1·T-9가 처리했고, 166 실행에서도 `162 db-crew-reserve` 6건과 `163 crew-line` 2건이 통과했다 | 162 문서 단계가 이 줄을 갱신하지 않았다 |
| S-4 | `docs/08_frontend_architecture.md:177` | `[오프라인 저장 명세](…)` 링크 바로 뒤에 마침표 없이 165 문장이 붙어 한 문장처럼 읽힌다 | 165 STEP의 "177줄 끝에 넣는다" |

### 15.2 결정

- **S-1:** 94 T-6에서 찾는 문자열만 `"if (!online)"`로 바꾼다.
  - 순서 assertion(`offline >= 0 && offline < merge && merge < time`), 메시지, 다른 줄은 그대로 둔다.
  - `if (!online)`은 `save` 안에 한 번만 있다. 위치는 99 < 262 < 644로 순서 조건을 만족한다(현재 `PinComposer.tsx`로 계산).
  - 이 식은 T-5(89 T-3)의 정규식과 같다.
  - 오프라인 확인을 지우면 값이 −1이 되어 다시 실패한다. 그래서 검사를 약하게 하는 변경이 아니다.
  - 이로써 166이 바꾸는 기존 assertion은 T-5와 94 T-6 두 개다.
- **S-2:** 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 그대로 둔다.
- **S-3:** 그 줄 끝에 `→ 162에서 처리(F-1·T-9, 166 실행에서 db-crew-reserve 6건 통과)`를 붙인다. 줄은 지우지 않는다.
- **S-4:** `…초안을 유지한다. [오프라인 저장 명세](89_offline_save_trap_fixes_spec.md) 연결 상태는…`을 `…초안을 유지한다([오프라인 저장 명세](89_offline_save_trap_fixes_spec.md)). 연결 상태는…`으로 바꾼다. 다른 글자는 바꾸지 않는다.
- **바꾸지 않는 것:**
  - 제품 코드는 바꾸지 않는다.
  - 합성 웹 여정은 다시 돌리지 않는다. 바뀌는 것이 시험 파일 한 줄과 문서뿐이기 때문이다.
- **커밋 묶음:** S-1은 14장 보고 항목 8의 B 묶음(연결 상태 읽기)에 넣는다. B를 단독으로 커밋해도 `npm test`가 통과해야 한다(CH0 종료 조건 2).

### 15.3 실행 지시

# ROLE & GOAL
SceneNote 저장소의 시험·문서 담당이다. 166의 남은 시험 실패 1건과 문서 상태 3곳을 15.2대로 고친다. 제품 코드는 고치지 않는다.

# READ FIRST
1. 이 명세 15장 전체와 10장 T-5, 4장 D-3.
2. `src/utils/pinTagInput.test.ts:92-102`("94 T-6"), `src/components/pins/PinComposer.tsx`의 `const save = async`부터 `const remove =`까지.
3. `docs/00_work_chapters.md` 10장 표의 CH0-37 행과 발견 목록, `docs/README.md` 166 행, `docs/08_frontend_architecture.md:177`.

# STEP 1 — 기준선
1. `git status`와 `npm test` 결과를 기록한다.
2. 실패가 94 T-6 한 건(2,515/2,516)이 아니면 고치지 말고 멈춰 보고한다.

# STEP 2 — S-1
`src/utils/pinTagInput.test.ts:95`의 `save.indexOf("isNetworkOffline(")`을 `save.indexOf("if (!online)")`로 바꾼다. 이 파일의 다른 줄은 바꾸지 않는다.

# STEP 3 — 검사
1. `npm test`, `npm run typecheck`, `npm run lint`를 순서대로 실행한다.
2. 테스트는 2,516/2,516 통과여야 하고, 린트 경고는 0이어야 한다.
3. 기본 node가 깨져 있으면 아래 명령을 쓴다.
```
PATH=/opt/homebrew/opt/node@24/bin:$PATH python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```

# STEP 4 — 문서
- S-2: `docs/README.md` 166 행과 `docs/00_work_chapters.md` CH0-37 행의 상태 칸.
- S-3: 발견 목록의 "160 실제 웹 1440px …" 줄.
- S-4: `docs/08_frontend_architecture.md:177`.
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내). 94 T-6 수정 전·후 결과와 테스트 통과 수를 넣는다. 남은 것은 iOS M-3이다.
- 15장을 뺀 이 명세 본문은 바꾸지 않는다.

# DEFINITION OF DONE
- [ ] 94 T-6이 수정 전에 실패했고 수정 후 통과한다.
- [ ] `npm test` 2,516/2,516, `npm run typecheck` 통과, `npm run lint` 경고 0. 테스트 수가 줄지 않았다.
- [ ] `src/` 안에서 바뀐 줄은 `pinTagInput.test.ts`의 한 줄뿐이다. 제품 코드 변경은 0이다.
- [ ] S-2~S-4와 작업 기록이 반영됐다.

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/pinTagInput.test.ts
docs/README.md
docs/00_work_chapters.md
docs/08_frontend_architecture.md
docs/development_next_steps.md
```

# 보고 항목
1. 시작 상태: HEAD, 기준선 통과 수, 실패 목록.
2. 94 T-6의 수정 전·후 결과.
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint`.
4. 작업트리 전체의 커밋 순서 제안. 커밋은 하지 않는다.
   - 대상은 163, 12/10·12/11 사람 요청, 포스터 재시도 초점, 164, 165, 166이다.
   - 묶음마다 경로 목록과 제목 예시를 적는다.
   - 여러 묶음이 함께 바꾸는 파일을 적는다.
   - S-1이 166 B 묶음에 들어갔는지 적는다.
5. 사람이 할 일:
   - 166 M-3, 165 M-3, 164 M-4(iOS)·M-1(실제 계정).
   - 14장 보고 항목 9의 나머지.

# 금지사항
- 배포 명령을 실행하지 않는다. DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다.** 94 T-6의 순서 조건과 메시지는 그대로 둔다.
- 제품 코드, 다른 시험, 여정 파일을 바꾸지 않는다. 다른 파일이 필요하면 고치기 전에 이유를 보고한다.
