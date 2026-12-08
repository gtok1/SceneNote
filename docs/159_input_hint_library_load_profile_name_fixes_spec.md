# 159. 입력 안내 글자·서재 첫 화면 대기·프로필 닉네임 깜빡임 정정

작성일: 2026-12-07
대상 브랜치 기준: main (`8513f75`) + 미커밋 154~158·"148 후속" 작업트리. 158까지 커밋돼 있어도 내용은 같다.
선행 문서: [공통 UI](00_ui_style_rules.md) UI-5.2, [72 서재 대량 조회](72_library_row_limit_and_redundant_reads_fixes_spec.md) D-1·시그니처 유지, [157 이어보기→회차 목록](157_resume_episode_flow_usage_fixes_spec.md) D-7, [158 인물 이름·작품 상세 순서·카드 표시](158_person_name_detail_order_card_usage_fixes_spec.md) D-8·D-9, [153 같은 일은 한 곳에서](153_implementation_convergence_fixes_spec.md)
챕터: CH0 · 계획: CH0-30 · 계기: 사람 요청(2026-12-07, 158 구현 뒤 로그인한 실제 계정으로 웹 375·1440 3차 점검)

## 1. 문제 정의

| # | 화면 | 사용자가 겪는 증상 |
|---|---|---|
| F-1 | 핀 만들기·핀 수정 | 시간 칸의 안내 글자 `00:00`이 입력한 값과 같은 색이다. 비어 있는데 "0분 0초"를 넣은 것처럼 보인다. 저장 전에 지우려 하거나, 시간을 넣었다고 착각한다 |
| F-2 | 로그인·가입·비밀번호 찾기·재설정, 사진 가져오기 | 같은 문제다. 안내 글자 색이 UI-5.2(`colors.textSubtle`)를 따르지 않는다. 9칸, 6파일이다 |
| F-3 | 서재(실제 계정 685개) | 첫 카드가 4,790ms에 나온다. 서재 행 조회는 2,871ms에 끝나는데, 그 뒤 보조 조회 21건이 7차례에 걸쳐 하나씩 이어진다(약 1,900ms) |
| F-4 | 프로필 | 처음 열면 닉네임 자리에 이메일 앞부분(`gtokk`)이 먼저 보이고 곧 실제 닉네임(`달달깡패`)으로 바뀐다. 아바타 첫 글자도 함께 바뀐다 |
| F-5 | 회차 목록 | 회차 행 버튼의 화면 읽기 이름이 글자를 구분 없이 이어 붙인 `1화2026.08.29 · 68분`이다. 표시(`여기까지 봤어요`·`다음 화`)가 있으면 `1화여기까지 봤어요2026.08.29 · 68분`이 된다 |

## 2. 근본 원인

**F-1·F-2.** `placeholderTextColor`를 주지 않은 입력칸이 있다. RN-web은 이때 안내 글자를 입력 글자색 계열로 그린다.
- `src/components/pins/TimecodeInput.tsx:32`(기본값 `"00:00"`)·`:106`(`placeholder={placeholder}`, 색 없음)
- `app/library/photo-import.tsx:209`
- `app/(auth)/forgot-password.tsx:53`
- `app/(auth)/sign-in.tsx:90`, `:115`
- `app/(auth)/sign-up.tsx:68`, `:91`
- `app/(auth)/reset-password.tsx:68`, `:91`
- 나머지 10파일(`ContentReviewEditor`, `PinComposer`, `ContentSearchBar`, `KoreanNameEditor`, `ProfileHeaderCard`, `ProviderContentLookup`, 서재·핀·인물 탭, 인물 상세)은 이미 `placeholderTextColor={colors.textSubtle}`을 준다. 지키게 하는 검사가 없어서 새 칸마다 빠진다.

**F-3.** `src/utils/batchedQuery.ts:7-28` `readBatchedRows`가 ID 묶음(100개)을 하나씩 기다린다.
- `src/services/library.ts:459-495` `enrichLibraryMetadata`는 후기·시즌·회차 진행·회차 공개일 4종을 `Promise.all`로 함께 부른다.
- 그런데 4종 각각이 685개 ID를 7묶음으로 나눠 앞 묶음이 끝나야 다음 묶음을 보낸다. 요청 28건 중 21건이 7차례 왕복을 기다린다(실측 2,871ms → 4,745ms).
- 72는 "잘리지 않은 성공만 돌려준다"(D-1)와 시그니처 유지(286행)를 정했다. 순서대로 기다리라고 정하지는 않았다.

**F-4.** `app/(tabs)/profile.tsx:163-164`
```ts
const fallbackDisplayName = displayNameFromEmail(user?.email);
const displayName = profile.data?.display_name?.trim() || fallbackDisplayName;
```
프로필 조회(`:126-130`)가 끝나기 전에도 이메일 앞부분을 닉네임으로 그린다. 조회 실패 때 쓰려던 대체 이름이 대기 중에도 쓰인다.

**F-5.** `src/components/content/EpisodeSelector.tsx:151-170` 회차 정보 버튼에 명시 이름이 없다. 웹은 안의 `Text` 글자를 공백 없이 이어 이름을 만든다. 158 D-8이 인물 작품 행에서 고친 것과 같은 원인이다.

## 3. 재현 시나리오

1. 웹 375에서 아무 작품의 회차 → `핀 추가`. 시간 칸이 비어 있는데 `00:00`이 본문 글자색으로 보인다(F-1). 로그아웃 상태의 로그인 화면 이메일·비밀번호 칸도 같다(F-2).
2. 서재 탭을 새로고침한다. 개발자 도구 네트워크에서 `reviews`·`seasons`·`user_episode_progress`·`episodes`의 `in.(…)` 요청이 4개씩 7번 차례로 나간다. 첫 카드는 그 뒤에 나온다(F-3).
3. 프로필 탭을 새로고침한다. 이름 칸이 이메일 앞부분 → 닉네임으로 바뀐다(F-4).
4. 회차 목록에서 `[role=button]` 회차 행의 접근성 이름을 읽는다. `1화2026.08.29 · 68분`(F-5).

## 4. 설계 결정

### D-1. 저장·조회 종류·횟수와 서버는 바꾸지 않는다
- DB·마이그레이션·RLS·Edge Function을 바꾸지 않는다.
- 조회 종류와 요청 수는 그대로다. 바뀌는 것은 요청을 기다리는 순서뿐이다.

### D-2. 안내 글자가 있는 입력칸은 모두 `placeholderTextColor={colors.textSubtle}`이다 (F-1·F-2)
- 2장의 9칸에 더한다. 다른 입력 속성은 바꾸지 않는다.
- `TimecodeInput`의 안내 글자 `00:00`은 그대로다. 흐린 색이면 "형식 안내"로 읽힌다.
- `scripts/convergenceGuard.test.ts`에 검사를 더한다. `app`·`src` 소스의 파일마다 `placeholder=` 개수와 `placeholderTextColor=` 개수가 같아야 한다(T-1). 새 칸이 빠지는 것을 막는다.

### D-3. ID 묶음은 최대 4개를 함께 읽는다 (F-3)
- `readBatchedRows`의 인자와 반환 모양은 그대로다(72 286행 시그니처 변경 금지). 파일 안 상수 `BATCH_CONCURRENCY = 4`를 둔다.
- 한 묶음 안의 쪽 넘김(`from`)은 지금처럼 앞 쪽이 끝나야 다음 쪽을 읽는다.
- 결과 순서는 지금과 같다. 묶음 순서 → 묶음 안의 쪽 순서다. 응답이 늦게 온 묶음도 제자리에 들어간다.
- 실패 처리
  - 어느 묶음이 `error`를 돌려주면 새 묶음을 시작하지 않는다. 이미 보낸 요청이 끝나기를 기다린다. 실패한 묶음 중 **가장 앞 묶음의 오류**로 `{ data: null, error }`를 돌려준다. 일부 성공을 돌려주지 않는다.
  - `readPage`가 예외를 던지면 지금처럼 `readBatchedRows`가 그 예외로 거부된다. 그 뒤에는 새 묶음을 시작하지 않는다. 처리되지 않은 거부를 남기지 않는다.
- 4는 서재 보조 조회 4종이 동시에 부를 때 최대 16건이다. Supabase 요청은 HTTP/2 한 연결이라 브라우저 연결 수 제한에 걸리지 않는다. 공유 서재(`libraryShare.ts:214`)도 같은 함수를 쓰고 같은 이득을 본다.

### D-4. 프로필 조회가 끝나기 전에는 닉네임을 그리지 않는다 (F-4)
- `src/utils/profileStats.ts`에 `resolveProfileDisplayName`을 더한다(6장). 대기 중이면 `null`이다.
- `profile.tsx`는 이 함수 결과를 쓴다. `null`이면 다음과 같다.
  - `ProfileHeaderCard`의 이름 자리에 이름 줄 높이의 `surfaceMuted` 막대(폭 120)를 그린다. 아바타 자리는 같은 크기의 `surfaceMuted` 원이다. 글자는 없다.
  - 막대를 감싼 `View`에 `accessibilityLabel="닉네임을 불러오는 중이에요"`와 `aria-busy`를 단다.
  - `닉네임 변경` 버튼을 숨긴다. 이메일 줄은 그대로 보인다.
  - 취향 카드 공유 버튼은 비활성이다(`shareDisabled`에 조건 추가).
- 조회 실패·로그인 사용자 없음은 지금처럼 이메일 앞부분(`displayNameFromEmail`)이다. 대기만 바뀐다.
- `TasteReportCard`에는 `displayName ?? displayNameFromEmail(user?.email)`을 넘긴다. 공유 버튼이 대기 중에 비활성이라 실제로는 쓰이지 않지만 타입을 바꾸지 않기 위해서다.

### D-5. 회차 행 버튼 이름은 보이는 글자를 `, `로 나눈 것이다 (F-5)
- `src/utils/episodeListView.ts`에 `episodeRowLinkLabel`을 더한다(6장).
- `EpisodeSelector.tsx`는 메타 문자열을 한 번 계산해 `Text`와 이름에 함께 쓴다. 정보 버튼에 `accessibilityLabel={episodeRowLinkLabel(…)}`을 단다.
- 이름 앞부분은 지금 이름과 같은 `N화 제목`이다. 여정의 `/^1화 합성 회차 1/` 같은 앞부분 검색은 그대로 맞는다.
- `accessibilityHint`, 체크 상자·핀 추가 버튼 이름, 메타 줄의 `accessibilityLiveRegion`은 바꾸지 않는다.

> D-N은 바꾸면 안 된다. 바꿔야 한다고 판단되면 구현하지 말고 보고한다.

## 5. 기각한 대안

| 대안 | 기각 이유 |
|---|---|
| 시간 칸 안내 글자를 `예: 14:32`로 바꾼다 | 색만 바꿔도 비어 있음이 보인다. 핀 입력 여정의 문구 검사를 흔들 이유가 없다 |
| 공통 `TextInput` 감싸개를 만든다 | 16파일을 옮기는 리팩터링이다. 검사(T-1) 한 줄로 같은 효과를 낸다 |
| 묶음 크기를 100 → 300으로 키운다 | 묶음 100은 PostgREST URL 길이를 묶어 두려는 값이다(`batchedQuery.ts:6` 주석). 늘리면 요청 URL이 길어진다 |
| 동시 묶음 수를 인자로 받는다 | 72 286행이 시그니처 변경을 금지했다. 호출하는 곳마다 다르게 둘 이유가 없다 |
| 서재 보조 조회를 서버 RPC 하나로 합친다 | 새 DB 함수다. 챕터 멈춤 조건이다 |
| 프로필 대기 중 이메일 이름을 흐리게 보인다 | 다른 이름이 잠깐 보이는 것 자체가 문제다 |
| 닉네임을 로그인 정보(`user_metadata`)에서 먼저 읽는다 | 닉네임 저장 위치가 둘이 되어 어긋날 수 있다 |

## 6. 계약 (타입·판정 순서)

```ts
// src/utils/batchedQuery.ts
const BATCH_CONCURRENCY = 4;
// readBatchedRows 시그니처는 그대로다.
```
- 묶음 `i`의 행은 `results[i]`에 모은 뒤 끝에 `i` 순서로 이어 붙인다.
- 일꾼 4개가 다음 묶음 번호를 하나씩 가져간다. 가져가기 전에 "실패를 봤음" 표시를 확인한다.
- 오류: 실패한 묶음 번호 중 가장 작은 것의 `error`를 돌려준다.

```ts
// src/utils/profileStats.ts
/** Saved nickname, or null while it is still loading; the e-mail name only after a failed or missing read (docs/159 D-4). */
export function resolveProfileDisplayName(input: {
  hasUser: boolean;
  isPending: boolean;
  savedName: string | null | undefined;
  email: string | null | undefined;
}): string | null;
```
1. `savedName`을 다듬은 값이 있으면 그것이다.
2. `hasUser`이고 `isPending`이면 `null`이다.
3. 아니면 `displayNameFromEmail(email)`이다.

`profile.tsx`는 `hasUser: Boolean(user?.id)`, `isPending: profile.isPending`, `savedName: profile.data?.display_name`을 넘긴다.

```ts
// src/utils/episodeListView.ts
/** Spoken name of an episode row: the visible pieces, separated (docs/159 D-5). */
export function episodeRowLinkLabel(input: {
  episodeNumber: number;
  title: string | null;
  watchedThrough: boolean;
  next: boolean;
  meta: string;
}): string;
```
- 순서: `` `${episodeNumber}화${title ? ` ${title}` : ""}` ``, `watchedThrough ? "여기까지 봤어요" : null`, `next ? "다음 화" : null`, `meta || null`. 빈 값을 빼고 `", "`로 잇는다.
- `title`은 화면과 같은 `meaningfulEpisodeTitle` 결과를 넘긴다. `meta`는 화면에 그린 문자열 그대로다(저장 중이면 `시청 기록 저장 중…`).

## 7. 데이터 모델 / SQL

없다. 마이그레이션·RLS·테이블 변경이 없다.

## 8. 화면 명세

UI 규칙 준수(UI-1~UI-13). 화면 고유 값만 적는다.

| 화면 | 위치 | 지금 | 바뀐 뒤 |
|---|---|---|---|
| 핀 만들기·수정 | 시간 칸(비어 있음) | `00:00` 본문 글자색 | `00:00` `textSubtle` |
| 로그인·가입·비밀번호 찾기·재설정, 사진 가져오기 | 입력칸 안내 글자 | 본문 글자색 계열 | `textSubtle` |
| 서재(실제 계정 685개) | 첫 카드 | 4,790ms | 보조 조회가 2차례 왕복. 목표 약 3,500ms 이하(M-2에서 잰 값을 그대로 보고) |
| 프로필 | 처음 연 순간 | 이메일 앞부분 → 닉네임 | 회색 막대·원 → 닉네임. 대기 중 `닉네임 변경` 없음 |
| 회차 목록 | 행 버튼 이름 | `1화2026.08.29 · 68분` | `1화, 2026.08.29 · 68분`. 표시가 있으면 `4화, 여기까지 봤어요, 2026.09.06 · 62분` |

## 9. 엣지 케이스

| # | 상황 | 기대 동작 | 확인 |
|---|---|---|---|
| E-1 | ID 0개 | 요청 0, `{ data: [], error: null }`(지금과 같음) | 기존 테스트 |
| E-2 | ID 100개 이하(묶음 1개) | 요청 1개, 결과 같음 | T-2 |
| E-3 | 묶음 7개, 응답이 뒤죽박죽 도착 | 결과는 ID 묶음 순서 | T-2 |
| E-4 | 한 묶음이 여러 쪽 | 그 묶음 안에서는 차례로, 다른 묶음과는 함께 | T-4 |
| E-5 | 두 묶음이 실패, 뒤 묶음이 먼저 실패 | 앞 묶음의 오류. 실패를 본 뒤 새 묶음 시작 없음 | T-3 |
| E-6 | `readPage`가 예외 | 그 예외로 거부, 새 묶음 없음, 처리되지 않은 거부 없음 | T-3 |
| E-7 | 프로필 조회 대기 | 닉네임 자리 막대, 변경 버튼 없음, 공유 비활성 | T-5, T-8 |
| E-8 | 저장 닉네임이 공백뿐 | 이메일 앞부분 | T-5 |
| E-9 | 프로필 조회 실패 | 이메일 앞부분, 변경 버튼 보임(지금과 같음) | T-5, T-8 |
| E-10 | 닉네임 저장 직후(쿼리 갱신) | 막대로 돌아가지 않음(`isPending`은 첫 조회에만 참) | T-8 |
| E-11 | 제목 없는 회차·표시 없음 | `1화, 2026.08.29 · 68분` | T-6 |
| E-12 | 공개일·길이 없음 | `1화` 하나 | T-6 |
| E-13 | 시청 저장 중 | `…, 시청 기록 저장 중…` | T-6 |
| E-14 | 새로 만든 입력칸에 색을 빼먹음 | T-1 실패 | T-1 |

## 10. 테스트 표

모든 행을 테스트로 옮긴다. 줄이지 않는다.

| ID | 파일 | 입력 | 기대 |
|---|---|---|---|
| T-1 | `scripts/convergenceGuard.test.ts` "159 T-1" | `app`·`src`의 `.ts`·`.tsx`(테스트 제외) | 파일마다 `placeholder=` 개수 = `placeholderTextColor=` 개수. 실패하면 파일 이름을 메시지에 넣는다 |
| T-2 | `src/utils/batchedQuery.test.ts` "159 T-2" | ID 628개, `readPage`는 손으로 푸는 지연 응답. 뒤 묶음부터 거꾸로 푼다 | 동시에 대기 중인 호출의 최댓값이 정확히 4. 결과는 `ids`와 같은 순서. 묶음 1개(ID 50개)는 호출 1번 |
| T-3 | 같은 파일 "159 T-3" | ID 7개, `batchSize 1`, 지연 응답. ① 2번 묶음을 오류로 먼저 풀고 마이크로태스크를 비운 뒤 0번을 오류로, 나머지를 정상으로 푼다 ② 1번 묶음에서 `readPage`가 `Error("boom")`을 던진다 | ① `{ data: null, error: 0번 오류 }`, 전체 호출 수 4(오류 뒤 새 묶음 없음) ② `/boom/`으로 거부, 전체 호출 수 4 이하, `unhandledRejection` 0 |
| T-4 | 같은 파일 "159 T-4" | ID `["a","b"]`, `batchSize 1`, `pageSize 2`, a는 3행(2쪽), b는 1행 | 결과 `[1, 2, 3, 4]`. a의 호출 순서 `[0,1]` → `[2,3]`. a의 두 번째 쪽은 첫 쪽이 끝난 뒤에 시작 |
| T-5 | `src/utils/profileStats.test.ts` "159 T-5" | ① 저장 이름 `"달달깡패"`, 대기 중 ② 저장 이름 없음, 사용자 있음, 대기 중 ③ 저장 이름 `"  "`, 대기 끝 ④ 저장 이름 없음, 대기 끝(실패) ⑤ 사용자 없음 | ① `"달달깡패"` ② `null` ③ 이메일 앞부분 ④ 이메일 앞부분 ⑤ `"SceneNote 사용자"`(이메일 없음) |
| T-6 | `src/utils/episodeListView.test.ts` "159 T-6" | ① 1화·제목 없음·표시 없음·`"2026.08.29 · 68분"` ② 4화·`"재회"`·여기까지·다음 화 아님·`"2026.09.06 · 62분"` ③ 2화·다음 화·메타 `""` ④ 3화·`"시청 기록 저장 중…"` | ① `"1화, 2026.08.29 · 68분"` ② `"4화 재회, 여기까지 봤어요, 2026.09.06 · 62분"` ③ `"2화, 다음 화"` ④ `"3화, 시청 기록 저장 중…"` |
| T-7 | `scripts/convergenceGuard.test.ts` "159 T-7" | `app/(tabs)/profile.tsx`, `EpisodeSelector.tsx` | `profile.tsx`에 `resolveProfileDisplayName(`이 있고 `|| fallbackDisplayName`이 없다. `EpisodeSelector.tsx`에 `episodeRowLinkLabel(`이 있다 |
| T-8 | `scripts/qa/profileNameJourney.cjs` 사례 "159 name-pending"(390·1440) | 합성 계정 이메일 `pending-user@…`, 닉네임 `저장된닉네임`. ① 프로필 GET을 1.5초 지연 ② 프로필 GET 503 | ① 지연 동안 화면 글자에 `pending-user`가 없고, `닉네임 변경` 버튼이 없고, `닉네임을 불러오는 중이에요` 이름이 있다. 응답 뒤 `저장된닉네임`과 버튼이 보인다. 닉네임 저장 뒤 막대가 다시 나오지 않는다 ② `pending-user`와 버튼이 보인다. 콘솔·하이드레이션 오류 0 |
| T-9 | `scripts/qa/episodeScreenJourney.cjs` 사례 "159 row-name"(390) | 기존 회차 픽스처(여기까지·다음 화 표시가 있는 목록) | 표시가 있는 행 버튼의 `aria-label`이 `, 여기까지 봤어요, `·`, 다음 화`를 포함하고 `화` 바로 뒤에 숫자 날짜가 붙지 않는다. 기존 `getByRole("button", { name: /^N화 …/ })` 검사 전부 통과 |
| T-10 | `scripts/qa/pinInputJourney.cjs` 사례 "159 placeholder-color"(390) | 빈 시간 칸 | `getComputedStyle(input, "::placeholder").color`가 `rgb(156, 163, 175)` |

**바꾸는 기존 assertion** (이 줄만, 의미를 바꾸는 이유는 D-3: 다른 묶음끼리는 호출 순서가 섞인다)

| 위치 | 지금 | 바뀐 뒤 |
|---|---|---|
| `src/utils/batchedQuery.test.ts` "reads additional pages and resets pagination for each ID batch"의 `assert.deepEqual(calls, …)` | `[[["a"], 0, 1], [["a"], 2, 3], [["b"], 0, 1]]` | 묶음별로 나눠 비교: a는 `[[0, 1], [2, 3]]`, b는 `[[0, 1]]`. 결과 `[1, 2, 3, 4]` 검사는 그대로 |

같은 파일의 다른 테스트(628개 분할 `[100×6, 28]`, 일부 성공 금지, 빈 입력·중복 제거, 크기 검증)는 바뀌지 않는다. 628개 분할 테스트의 `batches` 배열은 호출 순서이므로 지금 순서(묶음 번호 순)로 호출이 시작되는 한 그대로 통과한다. 바뀌면 멈추고 보고한다.

**수동 확인** (실제 계정은 읽기만 한다. 저장·상태 변경·"다시 불러오기"·공유 만들기/중지를 누르지 않는다)

| ID | 환경 | 확인 |
|---|---|---|
| M-1 | 웹 375 | 핀 추가 화면 시간 칸 안내 글자 색, 로그아웃 없이 볼 수 있는 화면만(로그인 화면은 합성 웹 결과로 대신) |
| M-2 | 웹 1440, 실제 계정 | 서재 새로고침 3번의 첫 카드 시각(`performance` 기준, 새로고침마다 전체 다시 읽기). 보조 조회 요청이 2차례로 묶이는지 네트워크 시각으로 확인 |
| M-3 | 웹 375·1440 | 프로필 새로고침: 이메일 앞부분이 보이지 않음 |
| M-4 | 웹 375 | 회차 목록 행 이름(`read_page` 또는 접근성 트리) |
| M-5 | iOS 세로·글자 확대 | M-1·M-3·M-4. 못 하면 이유를 기록한다 |

## 11. 변경 파일 목록

| 파일 | 변경 |
|---|---|
| `src/components/pins/TimecodeInput.tsx` | D-2 |
| `app/library/photo-import.tsx` | D-2 |
| `app/(auth)/forgot-password.tsx`, `sign-in.tsx`, `sign-up.tsx`, `reset-password.tsx` | D-2 |
| `src/utils/batchedQuery.ts`, `.test.ts` | D-3, T-2~T-4, 바꾸는 assertion 1곳 |
| `src/utils/profileStats.ts`, `.test.ts` | `resolveProfileDisplayName`, T-5 |
| `app/(tabs)/profile.tsx` | D-4 |
| `src/components/profile/ProfileHeaderCard.tsx` | `displayName: string \| null`, 대기 표시 |
| `src/utils/episodeListView.ts`, `.test.ts` | `episodeRowLinkLabel`, T-6 |
| `src/components/content/EpisodeSelector.tsx` | D-5 |
| `scripts/convergenceGuard.test.ts` | T-1, T-7 |
| `scripts/qa/profileNameJourney.cjs` | T-8 |
| `scripts/qa/episodeScreenJourney.cjs` | T-9 |
| `scripts/qa/pinInputJourney.cjs` | T-10 |
| `docs/README.md`, `docs/00_work_chapters.md`, `docs/00_ui_style_rules.md`, `docs/development_next_steps.md` | 14장 STEP 5 |

## 12. 범위 밖

- **서재 행 조회 자체(2,871ms).** `user_library_items` 한 번의 응답 시간이다. 조회 계획·색인 점검은 DB 작업이다. 이번에 줄이는 것은 그 뒤 보조 조회 대기뿐이다.
- **서재 카드마다 출연진을 따로 부르는 것.** `ContentCast`가 출연진이 빈 카드마다 `get-content-detail`을 부른다(서재 첫 화면 8건). 서재 행에 출연진을 넣으려면 DB·조회 변경이 필요하다. 사람이 결정한다.
- **공유 링크 중복.** 실제 계정의 공유 링크 18개 중 같은 조건이 여럿이다. 공유는 만든 순간의 작품 목록을 저장(`libraryShare.ts:234`)하므로 "같은 조건이면 기존 링크 재사용"은 공유 의미를 바꾼다. 재사용할지, 만들 때 같은 조건 링크를 알려줄지는 사람이 결정한다.
- **"다시 불러오기" 상시 노출(143 F-2), 홈 섹션 순서(32 D-7), 핀 시즌 표기 규칙, `favorite_people` 저장 이름.** 158 12장과 같다.

## 13. 확실하지 않음

- 서재 첫 카드 목표(약 3,500ms)는 실측 왕복 7차례 → 2차례로 계산한 값이다. Supabase가 동시 요청을 어떻게 처리하는지에 따라 달라진다. 목표에 못 미쳐도 실패로 보지 않고 잰 값을 보고한다. 지금보다 느려지면 멈추고 보고한다.
- RN-web이 `placeholderTextColor`를 `::placeholder` 규칙으로 그리는지 실행으로 확인하지 않았다. T-10이 고정한다. 다른 방식이면 T-10의 확인 방법만 바꾸고 이유를 보고한다(기대 색은 바꾸지 않는다).
- T-8의 "닉네임 저장 뒤 막대가 다시 나오지 않음"은 TanStack Query v5의 `isPending`이 데이터가 있으면 거짓이라는 데 기댄다. 다르면 보고한다.

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase) 리포의 구현 담당이다. 이번 작업은 **정정**이다. 158 구현 뒤 실제 사용 화면 3차 점검에서 나온 5건(F 표는 1장)을 고친다. 앱만 바꾼다. 서버·DB는 바꾸지 않는다.
- **A. 입력 안내 글자**: F-1 핀 시간 칸, F-2 나머지 8칸 + 검사
- **B. 서재 첫 화면**: F-3 묶음 조회 동시 실행
- **C. 표시 정리**: F-4 프로필 닉네임 깜빡임, F-5 회차 행 이름

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙(UI-5.2·UI-9·UI-13).
2. `docs/159_input_hint_library_load_profile_name_fixes_spec.md` — 이 명세 전체. D-1~D-5, 6장 계약, 9장 E 표, 10장 T 표·바꾸는 assertion.
3. `docs/72_library_row_limit_and_redundant_reads_fixes_spec.md` D-1·286행 — 잘리지 않은 성공만, `readBatchedRows` 시그니처 변경 금지.
4. `docs/158_person_name_detail_order_card_usage_fixes_spec.md` D-8 — 명시 이름을 다는 같은 방식.
5. `docs/00_work_chapters.md` 4장-6(커밋은 사람이 한다)·4장-8(같은 일은 한 곳에서).
6. `AGENTS.md` — 테스트 규칙. **테스트 파일에서 React Native나 Supabase 모듈을 import하면 실행이 깨진다.**
7. `.agents/skills/scenenote-verify/SKILL.md` — 검증 절차.
8. 핵심 파일: 2장 원인의 좌표 전부.

# 시작 상태 (반드시 유지)
- `git status`, `git log -1`, 154~158·"148 후속"이 커밋됐는지를 기록한다. 커밋 전이면 그 변경을 그대로 두고 그 위에서 작업한다. 다른 작업자의 변경을 되돌리지 않는다.
- 기준선을 기록한다. "148 후속" 기록 기준으로는 다음과 같았다.
  - `npm test`: 2,430개 통과·0 실패
  - typecheck: 통과
  - lint: 경고 1개(기존 `src/components/content/EpisodeProgressCard.tsx:74`)
- 서재 이동·상태 복귀, 공유 서재, 회차 목록, 핀 입력, 프로필 닉네임 여정은 끝까지 통과해야 한다.

# 바꾸면 안 되는 설계 결정
- **D-1 (최우선).** DB·마이그레이션·Edge Function·조회 종류와 요청 수를 바꾸지 않는다. 어기면 72 이후의 서재 대량 조회 검증이 무너진다.
- **D-3.** `readBatchedRows`의 인자·반환 모양을 바꾸지 않는다. 결과 순서는 묶음 순서다. 실패하면 일부 성공을 돌려주지 않는다. 한 묶음 안의 쪽은 차례로 읽는다.
- **D-4.** 조회 실패와 로그인 사용자 없음의 대체 이름은 지금과 같다. 대기 중만 바뀐다.
- **D-5.** 회차 행 이름의 앞부분은 `N화 제목`이다. 체크 상자·핀 추가 버튼 이름, `accessibilityHint`는 바꾸지 않는다.
- 다음은 호출만 하고 바꾸지 않는다: `readAllRows`, `enrichLibraryMetadata`, `displayNameFromEmail`, `meaningfulEpisodeTitle`, `formatCalendarDate`.

# STEP 1 — 실패하는 테스트부터
1. T-1~T-7을 해당 파일에 "159 T-n …" 이름으로 더한다. 10장 "바꾸는 기존 assertion" 한 곳도 이때 바꾼다.
2. `npm test`를 돌려 새 행이 실패하는 것을 눈으로 확인한다. **실패하지 않는 행이 있으면 시나리오를 잘못 짚은 것이니 멈추고 보고한다.** 새 함수가 아직 없어 생기는 import 실패도 실패로 기록한다. T-4는 지금 구현에서도 통과할 수 있다(쪽 순서는 지금도 지킨다). 통과하면 그대로 보고하고 멈추지 않는다.
3. T-8~T-10 사례를 더한다. 158에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 한 번 돌려 실패를 기록한다.

# STEP 2 — 입력 안내 글자 (D-2)
1. 2장 F-1·F-2의 9칸에 `placeholderTextColor={colors.textSubtle}`을 더한다. 파일에 `colors` import가 없으면 `@/constants/theme`에서 가져온다.
2. T-1·T-10이 통과하는지 확인한다.

# STEP 3 — 묶음 조회 (D-3)
1. `batchedQuery.ts`의 `readBatchedRows`를 6장대로 바꾼다. 일꾼 4개, 묶음별 결과 칸, 실패 표시, 가장 앞 실패 묶음의 오류. 함수 위 주석에 "batches run 4 at a time; result order and all-or-nothing are unchanged (docs/159 D-3)"을 더한다.
2. `readAllRows`는 건드리지 않는다.
3. T-2~T-4와 기존 `batchedQuery`·`library`·`libraryShare` 테스트가 통과하는지 확인한다.

# STEP 4 — 프로필·회차 행 (D-4·D-5)
1. `profileStats.ts`에 `resolveProfileDisplayName`을 더한다. `profile.tsx:163-164`를 이 함수로 바꾸고 `shareDisabled`에 `displayName === null`을 더한다.
2. `ProfileHeaderCard.tsx`의 `displayName`을 `string | null`로 바꾸고 D-4의 대기 표시를 그린다. 색·크기는 UI 규칙 토큰만 쓴다.
3. `episodeListView.ts`에 `episodeRowLinkLabel`을 더한다. `EpisodeSelector.tsx`에서 메타 문자열을 한 번 계산해 `Text`와 이름에 쓴다.
4. T-5~T-7이 통과하는지 확인한다.

# STEP 5 — 전체 확인과 문서
1. 아래 검증 명령을 돌린다. 수정 후 웹 export로 T-8~T-10과 영향 여정을 돌린다: `libraryNavigationJourney`, `libraryStatusReturnJourney`, `libraryLastWatched`, `publicLibraryReadJourney`, `libraryShareSettingsJourney`, `episodeScreenJourney`, `pinScopeJourney`, `pinReadRecoveryJourney`, `savedPinReturnJourney`, `seasonProgressJourney`, `pinInputJourney`, `pinDraftRecoveryJourney`, `profileNameJourney`, `profileSummaryJourney`, `signInFormJourney`.
2. M-1~M-5를 확인한다(UI-13.3~13.5).
   - 실제 계정 화면은 읽기만 한다. 저장·상태 변경·"다시 불러오기"·공유 만들기/중지를 누르지 않는다.
   - 검색 탭(추천 목록)은 열지 않는다.
   - 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다. M-2만은 실제 계정 값이 필요하다. 못 재면 "사람이 할 일"에 넣는다.
3. 문서를 고친다.
   - `docs/README.md`: 159 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
   - `docs/00_work_chapters.md` 10장 표, CH0-29 아래에 한 행을 더한다: `| CH0-30 | [159 입력 안내 글자·서재 첫 화면·프로필 닉네임](159_input_hint_library_load_profile_name_fixes_spec.md) | 사람 요청(2026-12-07 158 뒤 3차 화면 점검) | <결과> |`
   - `docs/00_ui_style_rules.md`: UI-5.2 끝에 "`scripts/convergenceGuard.test.ts` 159 T-1이 검사한다."를 더한다. UI-9 표에 두 행을 더한다: "`resolveProfileDisplayName` — 프로필 닉네임, 대기 중 `null`(docs/159)", "`episodeRowLinkLabel` — 회차 행 이름(docs/159)".
   - `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내). M-2 측정값을 넣는다.
   - 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-14 전부. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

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
- `npm test`에서 기존 테스트가 하나도 깨지지 않아야 한다(기준선은 시작할 때 기록한 수, 10장의 바꾸는 assertion 제외).
- 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 재사용한다.

# DEFINITION OF DONE
- [ ] T-1~T-3, T-5~T-7이 수정 전에 실패했고 수정 후 통과한다(실패 출력 보고). T-4는 전후 결과를 보고한다
- [ ] T-8~T-10이 수정 후 통과한다(수정 전 결과 보고)
- [ ] STEP 5의 영향 여정과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다
- [ ] typecheck가 통과하고 lint 새 경고가 0개다
- [ ] 안내 글자가 있는 모든 입력칸에 `placeholderTextColor`가 있다(T-1)
- [ ] 서재 보조 조회가 묶음 4개씩 함께 나가고 결과 순서·실패 처리가 그대로다(T-2~T-4, M-2)
- [ ] 프로필 대기 중 이메일 앞부분이 보이지 않는다(T-8, M-3)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 웹·앱 수동 확인 표(M-1~M-5)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/components/pins/TimecodeInput.tsx
app/library/photo-import.tsx
app/(auth)/forgot-password.tsx
app/(auth)/sign-in.tsx
app/(auth)/sign-up.tsx
app/(auth)/reset-password.tsx
src/utils/batchedQuery.ts
src/utils/batchedQuery.test.ts
src/utils/profileStats.ts
src/utils/profileStats.test.ts
app/(tabs)/profile.tsx
src/components/profile/ProfileHeaderCard.tsx
src/utils/episodeListView.ts
src/utils/episodeListView.test.ts
src/components/content/EpisodeSelector.tsx
scripts/convergenceGuard.test.ts
scripts/qa/profileNameJourney.cjs
scripts/qa/episodeScreenJourney.cjs
scripts/qa/pinInputJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/development_next_steps.md
```
다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 154~158·"148 후속" 커밋 여부, 기준선 통과 수
2. STEP 1 실패 출력: T-1~T-7 행마다 한 줄, T-8~T-10 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint` 결과
4. T-8~T-10과 영향 여정의 수정 후 결과
5. UI-13.2 검사 결과
6. 수동 확인 표(웹 375·1440 / iOS)와 E-1~E-14 대응. M-2는 새로고침 3번의 첫 카드 시각과 보조 조회 왕복 차례 수
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안: 경로 목록과 제목 예시. A(입력 안내 글자·검사), B(묶음 조회), C(프로필·회차 행)로 나눈다. 154~158·"148 후속"이 커밋 전이면 겹치는 파일을 적는다. 커밋은 하지 않는다.
9. 사람이 할 일: 서버 재배포 없음. M-2를 못 쟀으면 그 확인

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다. 이번 작업은 배포할 것이 없다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.**
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.

## 15. 구현 뒤 정정 (2026-12-07)

1차 구현 보고에서 나온 두 가지를 바로잡는다. 1~14장의 다른 결정은 그대로다.

### 15-1. T-1 검사 규칙이 틀렸다 (명세 오류)
- 1~14장의 T-1은 "파일마다 `placeholder=` 개수 = `placeholderTextColor=` 개수"였다. 다음 두 파일이 정상인데도 실패한다.
  - `src/components/common/PasswordInput.tsx:23`은 기본색을 먼저 주고 안내 문구는 `{...inputProps}`로 받는다.
  - `src/components/library/ManualContentScreens.tsx:55`도 안내 문구를 펼친 속성으로 받는다.
- 같은 검사는 색 값을 보지 않아, UI-5.2와 다른 `colors.textMuted` 5칸을 놓친다.
  - `app/(tabs)/library.tsx:537`
  - `app/people/[id].tsx:594`
  - `src/components/content/ContentReviewEditor.tsx:277`, `:292`, `:442`
- **바뀐 T-1**: 파일마다 `placeholder=` 개수 ≤ `placeholderTextColor=` 개수다. 그리고 모든 `placeholderTextColor=` 값이 `{colors.textSubtle}`이다. 실패 메시지에 파일 이름과 이유(개수·색)를 넣는다.
- **바뀐 D-2 범위**: 위 5칸을 `colors.textSubtle`로 바꾼다. `PasswordInput`·`ManualContentScreens`는 바꾸지 않는다.

### 15-2. 지금 기준과 어긋난 기존 여정 두 개
- `scripts/qa/libraryLastWatched.cjs` 5건은 155 이전의 서재 카드 이름을 기대한다.
- `scripts/qa/seasonProgressJourney.cjs` 3건은 157 이전의 "첫 시즌 자동 선택"을 기대한다.
- 159 수정 전후 같은 지점에서 실패했다. 159 때문이 아니라 155·157 때 갱신이 빠진 것이다.
- 1차 보고의 저장소 밖 보충 검사(현재 카드 이름, 검사할 시즌을 명시)와 같은 방식으로 저장소의 두 파일을 고친다. 데이터와 검사 의미(무엇을 확인하는지)는 바꾸지 않는다. 찾는 이름과 시즌 선택 단계만 지금 화면에 맞춘다.

### 15-3. 실행 지시 (보충)
1. **T-1부터 고친다.** `scripts/convergenceGuard.test.ts` "159 T-1"을 15-1의 규칙으로 바꾼다. `npm test`로 5칸(`textMuted`) 때문에 실패하는 것을 먼저 확인한다.
2. 15-1의 5칸을 `colors.textSubtle`로 바꾼다. 다른 속성은 건드리지 않는다.
3. 15-2의 두 여정을 고친다. 바꾼 줄마다 "현재 기준(155 카드 이름 / 157 시즌 선택)" 주석을 단다. 고친 뒤 두 여정 전체가 통과해야 한다.
4. 검증 명령(14장)을 다시 돌린다. 기대: 2,438개 전부 통과, typecheck 통과, lint 기존 경고 1개.
5. 웹 375에서 서재 검색칸, 인물 상세 작품 검색칸, 작품 상세 후기 입력칸의 안내 글자 색이 `rgb(156, 163, 175)`인지 본다. 저장·상태 변경은 누르지 않는다.
6. 문서를 고친다.
   - `docs/README.md` 159 행 상태
   - `docs/00_work_chapters.md` CH0-30 행 결과
   - `docs/development_next_steps.md` 159 기록에 한 줄을 더한다
   - 이 명세 본문은 바꾸지 않는다

**허용 파일 추가** (14장 목록에 더한다)
```
app/(tabs)/library.tsx
app/people/[id].tsx
src/components/content/ContentReviewEditor.tsx
scripts/qa/libraryLastWatched.cjs
scripts/qa/seasonProgressJourney.cjs
```

**보고**
- T-1이 바뀐 규칙에서 수정 전에 실패한 출력
- `npm test`, typecheck, lint 결과
- 두 여정의 수정 전후 결과와 바꾼 줄 수
- 5칸의 실제 색
- 커밋 묶음: 14장 A에 5칸과 T-1을 더한다. 여정 두 개는 D(`test: 155·157 기준으로 서재·시즌 여정 갱신`)로 따로 둔다. 커밋은 하지 않는다.

금지사항은 14장과 같다.
