# 153. 152 취소와 구현 정리 — 다시 불러오기 버튼·초점 유지 공통화

작성일: 2026-11-29
챕터: CH0 · 계획: CH0-24 · 계기: 사람 요청 "개선사항을 수정하면서 방향성이 맞는지를 집중적으로 명세서 작성하고 지금 작성한 명세서 취소 내용도 함께 작성해서"
대상 브랜치 기준: main (`874d7a9`)
선행 문서: [152 (취소)](152_ch0_closeout_spec.md), [00 UI 스타일 규칙](00_ui_style_rules.md) UI-1·4·6·9·12, [00 작업 방향 가이드](00_work_chapters.md)

사람 지시 두 가지가 이 문서의 전제다.
- 커밋은 사람이 한다.
- 개선은 승인 없이 진행한다. 그동안 "사람 요청"으로 기록한 작업은 사람 지시대로 한 것이다.

## 1. 문제 정의

| ID | 증상 |
|----|------|
| F-1 | 152가 사람 지시와 어긋났다. dot이 커밋 8개(R1~R8)를 만들었다. 그중 R8은 진행 중 챕터를 없애고 "범위 밖이면 사람 요청이어도 구현하지 않는다"를 넣어 개선 작업을 막는다 |
| F-2 | "다시 불러오기" 버튼이 13곳에 서로 다르게 구현돼 있다. 이전 데이터를 보여 주는 중 조회가 실패했을 때 다시 요청하는 버튼이다. 화면마다 문구 형식, 불러오는 중 문구, 누르기 막음 여부, 눌림 표시, 모양이 다르다. 라이브러리 탭에는 "갱신실패·재시도"처럼 코드 같은 문구가 그대로 보인다 |
| F-3 | "누른 버튼이 사라질 때 키보드 초점을 옮기는" 코드가 7곳에 복사돼 있다. 복사본마다 `as unknown as HTMLElement` 형변환이 따라 들어갔다 |
| F-4 | 136~149(14건)의 판정 로직이 화면 파일(.tsx) 안에 있어 `npm test`로 지켜지지 않는다(UI-12.1). 이번에는 F-2·F-3에 해당하는 부분만 순수 함수로 옮긴다 |
| F-5 | 앱 안 추천 오류 문구 3곳이 합니다체다(UI-6.5는 해요체) |
| F-6 | QA 스크립트 린트 경고가 2개 있다(미사용 변수, 쓰이지 않는 식) |

## 2. 근본 원인

1. 152를 쓸 때 "dot이 로컬 커밋한다"와 "계획 외 요청은 막는다"를 전제로 했다. 사람 지시(커밋은 사람, 개선은 승인 없이)를 반영하지 않았다.
2. 화면마다 같은 상태(조회 실패 중 이전 데이터 표시)를 따로 다루면서, 공통 부품이 없어 매번 새로 만들었다. UI-9 공용 컴포넌트 표에도, 가이드에도 "같은 일은 한 곳에서"라는 규칙이 없다.
3. 화면 단위로 고치는 과정에서 판정을 `src/utils`로 빼는 단계(UI-12.1)를 건너뛰었다.

## 3. 확인 방법 (수정 전)

1. `git log --oneline 8f46b7d..HEAD`를 실행한다. 152의 커밋 8개가 나온다.
2. `git show --stat 874d7a9`를 실행한다. R8이 AGENTS·작성 패턴·가이드·목차·작업 기록·가드 테스트를 바꾼 것이 보인다.
3. `grep -rnE 'accessibilityLabel="[^"]*다시 불러오기"' app src`를 실행한다. 13줄이 나온다.
4. `grep -rn "contains(document.activeElement)" app src`를 실행한다. `useModalFocus.ts`를 빼고 7곳이 나온다.
5. `'app/(tabs)/library.tsx'` 521행에 "갱신실패·재시도"가 있다.

## 4. 설계 결정

### D-1. 152는 R8만 되돌리고 R1~R7은 유지한다 (최우선)
- R8(`874d7a9`)이 바꾼 파일 5개를 R7(`85fd57f`) 내용으로 되돌린다: `AGENTS.md`, `docs/00_codex_doc_pattern.md`, `docs/00_work_chapters.md`, `docs/development_next_steps.md`, `scripts/chapterWorkflowGuard.test.ts`.
  - 명령은 `git restore --source=85fd57f --worktree -- <5개 파일>`이다.
  - 작업트리만 바꾸고 스테이징·커밋은 하지 않는다.
- `docs/README.md`는 되돌리지 않는다. 152행은 "취소", 153행은 이 명세를 쓸 때 이미 반영했다.
- R1~R6은 원래 미커밋 변경을 그대로 담은 커밋이라 유지한다.
- R7(117 진입 숨김)은 사람이 고른 결정이라 유지한다. `scripts/manualContentGate.test.ts`도 함께 유지한다.
- 이미 생긴 커밋을 되돌리거나 고치지 않는다. 커밋 기록을 어떻게 할지는 사람이 정한다.

### D-2. 커밋은 사람이 한다
- 가이드 4장-6을 6.2의 문장으로 바꾼다.
- dot은 `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 끝나면 커밋 묶음 제안(경로 목록과 제목 예시)을 보고한다.

### D-3. "다시 불러오기" 버튼은 공통 컴포넌트 하나로 그린다
- **문구 함수** `src/utils/readRetry.ts`:
  - `getReadRetryCopy({ subject, isFetching, compact })`가 `{ accessibilityLabel, text }`를 돌려준다.
  - `accessibilityLabel`은 항상 `${subject} 다시 불러오기`다.
  - `text`는 `compact`가 아니면 불러오는 중 `${subject} 불러오는 중…`, 그 밖에는 `${subject} 다시 불러오기`다. `compact`면 `불러오는 중…`과 `다시 불러오기`다.
- **컴포넌트** `src/components/common/ReadRetryButton.tsx`:
  - props: `{ subject: string; isFetching: boolean; onPress: (event: GestureResponderEvent) => void; isError?: boolean; compact?: boolean; hint?: string; disableWhileFetching?: boolean; announce?: boolean; style?: StyleProp<ViewStyle> }`
  - `accessibilityRole="button"`. 라벨과 글자는 문구 함수에서 가져온다. `accessibilityHint={hint}`, `aria-busy={isFetching}`.
  - `disableWhileFetching`이면 불러오는 중 `disabled`와 `aria-disabled`를 건다. 기존에 막던 3곳(6.3 표 7·8·12번)만 켠다. 나머지는 지금처럼 누를 수 있게 둔다. 키보드 초점 동작을 보존하기 위해서다.
  - `announce`면 글자 `Text`에 `accessibilityLiveRegion="polite"`를 둔다. 기존에 있던 곳(1번)만 켠다.
  - 모양은 한 가지다(UI-1.3·4.1).
    - 크기와 테두리: `minHeight: 44`, `paddingHorizontal: spacing.md`, `borderRadius: radius.pill`, 테두리 `StyleSheet.hairlineWidth`·`colors.border`.
    - 배경: `colors.surface`, 눌림일 때 `colors.surfaceMuted`. 불러오는 중에는 `opacity: 0.6`.
    - 글자: `typography.label`·`colors.primary`. `isError`면 `colors.warning`. `numberOfLines={1}`.
  - `style`은 바깥 배치(정렬·여백)만 받는다.
- **13곳 교체**: 6.3 표의 자리를 이 컴포넌트로 바꾼다.
  - 각 화면의 표시 조건, onPress 처리(초점 유지 포함), hint, 옆 안내 문구는 그대로 둔다.
  - 쓰지 않게 된 화면별 스타일은 지운다.
- UI-9 공용 컴포넌트 표에 한 행을 더한다(6.2).

### D-4. 초점 유지는 순수 함수 하나로 한다
`src/utils/webFocus.ts`:

```ts
/** 웹에서 container 안에 초점이 있으면 target으로 초점을 옮긴다. 옮겼으면 true. */
export function moveFocusIfInside(container: unknown, target: unknown, activeElement: unknown): boolean
```

- 초점을 옮기는 경우: `container`에 `contains` 함수가 있고, `contains(activeElement)`가 참이고, `target`에 `focus` 함수가 있을 때다. 이때 `target.focus({ preventScroll: true })`를 부르고 true를 돌려준다.
- 그 밖에는 아무것도 하지 않고 false를 돌려준다. 예외를 던지지 않는다.
- 6.4 표의 7곳을 `if (Platform.OS === "web") moveFocusIfInside(<container>, <ref>.current, document.activeElement);` 형태로 바꾼다.
- 각 자리의 `Platform.OS` 확인과 추가 조건(계정·화면 포커스 등)은 그대로 둔다. 이 함수 안에서는 `document`를 직접 읽지 않는다.
- `useModalFocus.ts`는 초점 가두기라는 다른 일을 하므로 바꾸지 않는다.

### D-5. 앱 안 추천 오류 문구를 해요체로 바꾼다
- `app/search.tsx:673`: "새 추천을 불러오지 못했어요. 다시 시도해 주세요."
- `src/hooks/usePersonalizedRecommendations.ts:325` 기본 문구: "새 추천을 불러오지 못했어요"
- 같은 파일 :502 기본 문구: "새 추천 한 작품을 불러오지 못했어요"
- 받는 사람용 공유 화면(`LibraryShareScreenContent`)의 합니다체는 화면 안에서 일관되므로 이번에 바꾸지 않는다(13장).

### D-6. 가이드에 "같은 일은 한 곳에서" 규칙과 방향 점검 보고를 더한다
- 4장에 8번을 추가하고, 8장 보고 형식에 "방향 점검" 줄을 추가한다(6.2의 문장).
- 그 밖의 가이드 규칙은 R7 상태 그대로 둔다.

### D-7. 동작은 문구 3곳 말고는 바꾸지 않는다
- 조회·저장·계정 경계·표시 조건·초점 이동 순서는 그대로다.
- 바뀌는 것은 두 가지다.
  - 버튼 모양 통일: 크기·눌림 표시·경고색
  - 6.3 표의 문구 3곳
- 바꾸면 안 되는 동작이 바뀌어야 한다고 판단되면 구현을 멈추고 보고한다.

## 5. 기각한 대안

| 대안 | 기각 이유 |
|------|----------|
| 152 전체 되돌림(R1~R7 포함) | R1~R6은 원래 변경 그대로라 되돌려도 사람이 같은 커밋을 다시 해야 한다. R7은 사람 결정이다. 커밋 기록 정리는 사람이 원할 때 직접 한다 |
| `ErrorState`에 작은 모양을 더해 재사용 | `ErrorState`는 데이터가 없을 때 영역 전체를 대신하는 상태 표시다(UI-6.4). 이전 데이터를 보여 주는 중의 작은 버튼과 역할이 다르다 |
| 화면별 "응답이 아직 유효한가" 검사 통합 | 화면마다 조건(토큰·수명·기능 스위치)이 달라 합치면 동작이 바뀔 위험이 크다. 백로그로 둔다 |
| 큰 화면 파일 분리(`app/search.tsx` 2,079줄 등) | 이번 범위보다 크다. 백로그로 둔다 |
| 받는 사람 공유 화면 문구 전부 해요체로 | 화면 안에서는 일관되고, 외부 방문자 화면이라 의도한 것일 수 있다 |

## 6. 계약

### 6.1 시작 기록
- 기록할 것:
  - HEAD(`874d7a9`)
  - `git status --short` 원문. 이 명세·152 취소 표시·목차의 미커밋 변경이 있어야 한다.
  - 기준선 `verify.py --only test typecheck lint` 결과
- E-1을 확인한다: R8 뒤에 5개 파일이 따로 바뀌지 않았어야 한다. `git diff 874d7a9 -- <5개 파일>`이 비어 있어야 한다.

### 6.2 문서 정정 (152 취소와 규칙)

1. 되돌림:

```sh
git restore --source=85fd57f --worktree -- AGENTS.md docs/00_codex_doc_pattern.md docs/00_work_chapters.md docs/development_next_steps.md scripts/chapterWorkflowGuard.test.ts
```

2. 되돌린 가이드의 **4장-6** 교체:
   - 전: `6. **명세 하나가 끝나면 그 변경만 로컬 커밋한다**: 커밋 방법은 [docs/110](110_release_prep_cleanup_spec.md) 6.2~6.3(파일 단위 묶음·임시 worktree 검사)을 따른다. push·배포는 사람이 한다.`
   - 후: ``6. **커밋은 사람이 한다**: 명세가 끝나도 커밋하지 않는다. 커밋할 파일 묶음(경로 목록과 제목 예시)을 보고한다. `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 배포도 사람이 한다.``
3. 가이드 **4장 7번 뒤에 8번** 추가:
   - ``8. **같은 일은 한 곳에서**: 이미 공용 부품·함수([UI-9](00_ui_style_rules.md))가 있으면 그것을 쓴다. 같은 판정이나 UI가 두 번째로 필요해지면 화면에 복사하지 말고 `src/utils`(순수 함수와 테스트)나 `src/components/common`으로 뺀다. 판정 로직은 화면 파일에 두지 않는다(UI-12.1).``
4. 가이드 **8장 보고 형식** 코드 블록의 "이번에 끝낸 명세" 줄 다음에 추가:
   - `방향 점검: 공통으로 뺀 것 … / 화면에 새로 복사한 것 0 / 테스트 없이 화면에 둔 판정 0 / 범위 밖 변경 0`
5. 가이드 **10장** 계획 표 끝에 한 행을 추가한다. 설명 문단은 더하지 않는다.
   - `| CH0-24 | [153 152 취소와 구현 정리](153_implementation_convergence_fixes_spec.md) | 사람 요청(152 취소·공통화) | <결과 한 문장> |`
6. **UI 규칙**(`docs/00_ui_style_rules.md`) UI-9 표에 두 행을 추가한다.
   - ``| `ReadRetryButton` | `src/components/common/ReadRetryButton.tsx` | 이전 데이터를 보여 주는 중의 다시 불러오기(높이 44·알약, 문구는 `getReadRetryCopy`) |``
   - ``| `moveFocusIfInside` | `src/utils/webFocus.ts` | 웹에서 누른 버튼이 사라질 때 키보드 초점 옮기기 |``
7. **작업 기록** 맨 위에 "## 152 취소와 구현 정리 (docs/153, 2026-11-29)"를 가이드 8장 형식(다섯 줄 이내)으로 추가한다. 152는 "R8 되돌림, R1~R7 유지"를 한 줄로 적는다.
8. **`docs/README.md`**는 153행 상태 칸만 결과로 바꾼다.

### 6.3 다시 불러오기 버튼 13곳

| # | 자리(`<Pressable` 시작 행) | subject | compact | disableWhileFetching | isError | 문구 변화 |
|---|------|---------|---------|------|---------|-----------|
| 1 | `app/(tabs)/library.tsx:514` | 라이브러리 | 예 | 아니오 | `library.isError` | "갱신실패·재시도" → "다시 불러오기"(경고색). `announce` 켬 |
| 2 | `app/(tabs)/index.tsx:105` | 최근 핀 | 아니오 | 아니오 | — | 없음 |
| 3 | `app/(tabs)/index.tsx:168` | 이어보기 | 아니오 | 아니오 | — | 없음 |
| 4 | `app/(tabs)/profile.tsx:338` | 감상 기록 | 아니오 | 아니오 | — | 없음 |
| 5 | `app/(tabs)/people.tsx:302` | 좋아하는 인물 | 아니오 | 아니오 | — | 없음 |
| 6 | `app/content/[id].tsx:562` | 내 목록 | 아니오 | 아니오 | — | 없음 |
| 7 | `app/content/[id].tsx:573` | 작품 정보 | 아니오 | 예 | — | 없음 |
| 8 | `app/people/[id].tsx:451` | 인물 정보 | 아니오 | 예 | — | "다시 확인하는 중…" → "인물 정보 불러오는 중…" |
| 9 | `app/people/[id].tsx:577` | 감상 기록 | 아니오 | 아니오 | — | 없음 |
| 10 | `app/settings/library-shares.tsx:109` | 공유 링크 | 아니오 | 아니오 | — | 없음 |
| 11 | `app/settings/subscribed-otts.tsx:47` | 구독 OTT | 아니오 | 아니오 | — | 없음 |
| 12 | `src/components/content/WatchProviderList.tsx:160` | 시청 정보 | 예 | 예 | — | 없음 |
| 13 | `src/components/content/EpisodeProgressCard.tsx:232` | 공개 회차 | 예 | 아니오 | `availability.readState.isError` | "다시 시도" → "다시 불러오기"(경고색) |

- 1번의 `accessibilityHint` 두 문장은 `hint`로 그대로 넘긴다.
- 다른 자리에 기존 hint가 있으면 그대로 넘긴다.
- `people/[id].tsx:496`의 "등록 여부 다시 확인"은 다른 일(등록 확인)이라 바꾸지 않는다.

### 6.4 초점 유지 7곳

| # | 자리 | container | target | 그대로 둘 조건 |
|---|------|-----------|--------|----------------|
| 1 | `app/(tabs)/pins.tsx:157-159` | `event.currentTarget` | `filterButtonRef` | `Platform.OS !== "web" \|\| !event` 조기 반환 |
| 2 | `app/(tabs)/pins.tsx:254-255` | `event.currentTarget` | `searchInputRef` | `Platform.OS === "web"` |
| 3 | `app/content/[id].tsx:369-371` | `event.currentTarget` | `additionHeadingRef` | `Platform.OS === "web" && event` |
| 4 | `app/search.tsx:211-213` | `hiddenResultsEmptyRef.current` | `hiddenResultsToggleRef` | `Platform.OS === "web" && focused`, 계정·로딩 조건 |
| 5 | `app/search.tsx:348-349` | `event.currentTarget` | `recommendationHeadingRef` | 조기 반환 조건 |
| 6 | `app/(auth)/sign-in.tsx:56-57` | `event?.currentTarget` | `passwordInputRef` | `Platform.OS === "web"` |
| 7 | `src/components/pins/PinFilterPanel.tsx:52-53` | `event.currentTarget` | `tagTitleRef` | `tagsFetching` 조기 반환, `Platform.OS === "web"` |

### 6.5 QA 스크립트
- 6.3 표의 문구 3곳을 찾는 QA가 있으면 그 줄만 바꾼다.
- 린트 경고 2개를 고친다.
  - `scripts/qa/libraryShareSettingsJourney.cjs:94`의 미사용 `shareTitle2`
  - `scripts/qa/profileNameJourney.cjs:87`의 쓰이지 않는 식
- 여정이 확인하는 내용은 바꾸지 않는다.

## 7. 데이터 모델 / SQL

변경 없음.

## 8. 화면 명세

| 화면 | 변경 |
|------|------|
| 6.3 표의 13곳 | 다시 불러오기 버튼이 같은 모양(높이 44, 알약, 얇은 테두리, 실패 시 경고색)으로 바뀐다. 문구는 3곳만 바뀐다 |
| 추천 실패 알림 | 해요체 |

나머지 배치·문구·순서는 그대로다. 화면 규칙은 [00 UI 스타일 규칙](00_ui_style_rules.md)을 따른다.

## 9. 엣지 케이스

| # | 상황 | 기대 동작 |
|---|------|-----------|
| E-1 | R8 뒤에 되돌릴 5개 파일이 따로 바뀌어 있음(`git diff 874d7a9 -- <파일>`이 비어 있지 않음) | 되돌리지 않고 차이를 보고하고 멈춘다 |
| E-2 | 불러오는 중에 다시 누름(막지 않는 자리) | 지금처럼 onPress가 불린다. 화면 처리 그대로 |
| E-3 | 불러오는 중에 누름(막는 자리 7·8·12번) | 반응하지 않는다. `aria-disabled`가 걸린다 |
| E-4 | 웹에서 키보드로 눌러 버튼이 사라짐 | 기존 초점 이동이 그대로다(onPress 안의 `moveFocusIfInside`) |
| E-5 | 앱(네이티브) | `moveFocusIfInside`를 부르지 않는다(Platform 확인 유지). `document` 참조가 없다 |
| E-6 | 320px 좁은 화면 | 글자는 한 줄 말줄임이고, 버튼이 옆 요소를 밀어내지 않는다 |
| E-7 | `isError`이면서 `compact` | "다시 불러오기"를 경고색으로 보여 주고, 이유는 hint로 전한다 |
| E-8 | 한 화면에 버튼 2개(2·3번, 6·7번) | 각각 따로 동작한다 |
| E-9 | `container`·`target`이 null이거나 함수가 없음 | `moveFocusIfInside`가 false를 돌려주고 예외가 없다 |

## 10. 테스트 표

모든 행을 테스트나 확인으로 옮긴다. 줄이지 않는다.

| ID | 위치 | 입력 | 기대 |
|----|------|------|------|
| T-1 | `src/utils/readRetry.test.ts` | subject "최근 핀", 불러오는 중 아님 | 라벨과 글자 모두 "최근 핀 다시 불러오기" |
| T-2 | 같은 파일 | 불러오는 중 | 글자 "최근 핀 불러오는 중…", 라벨은 그대로 |
| T-3 | 같은 파일 | `compact`, 불러오는 중 아님 / 불러오는 중 | 글자 "다시 불러오기" / "불러오는 중…", 라벨은 "최근 핀 다시 불러오기" |
| T-4 | `src/utils/webFocus.test.ts` | `contains`가 참, `target.focus` 있음 | `focus({ preventScroll: true })` 1회, true |
| T-5 | 같은 파일 | `contains`가 거짓 | `focus` 호출 0, false |
| T-6 | 같은 파일 | `container`가 null이거나 `contains` 없음 | false, 예외 없음 |
| T-7 | 같은 파일 | `target`이 null이거나 `focus` 없음 | false, 예외 없음 |
| T-8 | `scripts/convergenceGuard.test.ts` | `app`·`src`의 테스트 아닌 `.ts`/`.tsx` | `accessibilityLabel="…다시 불러오기"` 리터럴 0개. `contains(document.activeElement)`는 `src/hooks/useModalFocus.ts`에만 있음 |
| T-9 | 기존 가드 | 129 T-1~T-5, 110 T-1~T-5, 152 T-10 | 그대로 통과 |
| G-1 | 검사 | 전체 test·typecheck·lint | 종료 0. 린트 경고는 기존 `EpisodeProgressCard` 1개만 |
| Q-1 | 기존 QA 여정 재실행 | 6.3·6.4 자리에 닿는 여정(아래) | 모두 통과 |
| M-1 | 웹(합성 계정) | 13곳 중 문구가 바뀐 1·8·13번, 막는 자리 7·12번, 나머지에서 1곳 이상 | 모양·문구·눌림·키보드 초점이 9장 기대와 같다 |
| M-2 | 앱(iOS 세로) | M-1 | 기기나 시뮬레이터가 없으면 "미확인"으로 보고한다. 합성 웹으로 대신하지 않는다 |

Q-1 대상 여정(있는 것만 실행한다):
- `libraryStatusReturnJourney`, `homeRecentPinsJourney`, `homeContinueWatchingJourney`
- `profileSummaryJourney`, `peopleTabJourney`, `contentLibraryAddJourney`
- `personScreenJourney`, `personLibraryReturnJourney`
- `libraryShareSettingsJourney`, `subscribedOttSettingsJourney`, `seasonReadTransitionJourney`
- `pinTabFiltersJourney`, `searchHiddenFilterJourney`, `recommendationReadRecoveryJourney`, `signInFormJourney`

7·12번처럼 여정이 없는 자리는 M-1에서 직접 본다.

T-8 예시:

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const sources = ["app", "src"].flatMap(dir => (fs.readdirSync(path.join(root, dir), { recursive: true }) as string[])
  .filter(file => /\.(ts|tsx)$/.test(file) && !/\.test\.ts$/.test(file)).map(file => path.join(dir, file)));
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
test("153 T-8: read retry buttons and focus moves live in one place", () => {
  const retryLiterals = sources.filter(file => /accessibilityLabel="[^"]*다시 불러오기"/.test(read(file)));
  assert.deepEqual(retryLiterals, []);
  const focusCopies = sources.filter(file => read(file).includes("contains(document.activeElement)")).sort();
  assert.deepEqual(focusCopies, ["src/hooks/useModalFocus.ts"]);
});
```

## 11. 변경 파일 목록

| 파일 | 변경 |
|------|------|
| `AGENTS.md`, `docs/00_codex_doc_pattern.md`, `scripts/chapterWorkflowGuard.test.ts` | R7 내용으로 되돌림 |
| `docs/00_work_chapters.md` | R7 내용으로 되돌린 뒤 4장-6 교체, 4장-8 추가, 8장 한 줄, 10장 한 행 |
| `docs/development_next_steps.md` | R7 내용으로 되돌린 뒤 153 기록 추가 |
| `docs/00_ui_style_rules.md` | UI-9 표 두 행 |
| `docs/README.md` | 153행 상태 칸 |
| `src/utils/readRetry.ts`·`.test.ts`, `src/components/common/ReadRetryButton.tsx` | 새 파일 |
| `src/utils/webFocus.ts`·`.test.ts`, `scripts/convergenceGuard.test.ts` | 새 파일 |
| 6.3 표의 10개 파일(버튼 13개) | 버튼 교체, 쓰지 않게 된 스타일 삭제 |
| 6.4 표의 5개 파일(`pins.tsx`, `content/[id].tsx`, `search.tsx`, `sign-in.tsx`, `PinFilterPanel.tsx`) | 초점 유지 교체 |
| `app/search.tsx`, `src/hooks/usePersonalizedRecommendations.ts` | D-5 문구 |
| `scripts/qa/libraryShareSettingsJourney.cjs`, `scripts/qa/profileNameJourney.cjs`, 6.5에 해당하는 QA | 6.5 |

## 12. 범위 밖

- 이미 생긴 커밋 되돌리기·수정(사람이 정한다)
- 117 직접 등록 다시 켜기, 마이그레이션, 서버 동작
- 화면별 "응답이 아직 유효한가" 검사 통합, 큰 화면 파일 분리(백로그)
- 받는 사람 공유 화면 문구(13장)
- 6.3·6.4 밖의 버튼·초점 코드, 그 밖의 리팩터링

## 13. 확실하지 않음

- **받는 사람 공유 화면의 합니다체.** 의도인지 사람에게 확인할 일이다. 앱 안은 해요체다.
- **6.3 표 7·12번 자리의 QA 여정.** 있는지 확실하지 않다. 없으면 M-1에서 직접 본다.
- **앱(iOS)에서 바뀐 버튼 모양.** 기기나 시뮬레이터가 없으면 미확인으로 남는다.

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase 감상 기록 앱) 리포의 구현 담당이다.
- 152를 취소한다. R8만 되돌리고 R1~R7은 그대로 둔다.
- 같은 일을 하는 코드를 한 곳으로 모은다. 대상은 "다시 불러오기" 버튼 13곳과 초점 유지 7곳이다.
- 문구 3곳과 린트 경고 2개를 정리한다.

정정 작업이며, 문구 3곳 외의 동작은 바꾸지 않는다. **커밋은 사람이 한다.**

| ID | 정정 대상 |
|----|-----------|
| F-1~F-6 | 1장 표 |

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙. 특히 UI-1·4·6·9·12.
2. `docs/153_implementation_convergence_fixes_spec.md` — 이 문서. D-1~D-7, 6장 계약과 표, 9장 E-1~E-9, 10장 테스트 표.
3. `AGENTS.md` — 테스트 규칙. **테스트 파일에서 React Native나 Supabase 모듈을 import하면 실행이 깨진다.**
4. `docs/00_work_chapters.md` — 6.2에서 고칠 가이드.
5. 6.3·6.4 표의 파일들.

# 시작 상태 (반드시 유지)
- HEAD `874d7a9`. 기존 테스트가 모두 통과한다.
- R1~R7 커밋과 `scripts/manualContentGate.test.ts`(117 숨김 검사)를 유지한다.

# 바꾸면 안 되는 설계 결정
- **D-1 (최우선).** R8의 5개 파일만 `85fd57f` 내용으로 되돌린다. 이미 있는 커밋은 건드리지 않는다.
- **D-2.** 커밋·스테이징·reset·rebase·stash·push를 하지 않는다.
- **D-3·D-4.** 공통 컴포넌트와 함수의 동작은 명세대로다. 각 자리의 표시 조건, onPress 처리, Platform 확인, 추가 조건은 그대로 둔다.
- **D-7.** 6.3 표의 문구 3곳과 버튼 모양 통일 외에는 동작을 바꾸지 않는다.

# STEP 0 — 시작 기록
6.1을 수행한다. E-1에 해당하면 멈추고 보고한다.

# STEP 1 — 152 취소와 규칙
6.2를 적용한다. 지정한 문장 외에는 바꾸지 않는다. 전체 테스트가 통과하는지 확인한다.

# STEP 2 — 실패하는 테스트부터
- 10장 T-1~T-8을 쓴다.
- 전체 테스트를 실행해 결과를 눈으로 확인한다.
  - T-1~T-7은 모듈이 아직 없어 실패한다.
  - T-8은 리터럴 13개와 복사본 7곳 때문에 실패한다.
- 다르게 나오면 멈추고 보고한다.

# STEP 3 — 공통 함수와 컴포넌트
`readRetry.ts`, `ReadRetryButton.tsx`, `webFocus.ts`를 D-3·D-4대로 만든다. T-1~T-7이 통과한다.

# STEP 4 — 자리 교체
6.3의 13곳과 6.4의 7곳을 바꾼다. T-8과 전체 검사가 통과한다.

# STEP 5 — 문구와 QA
D-5와 6.5를 적용한다.

# STEP 6 — 검증
- 검증 명령을 실행한다.
- Q-1의 여정을 기존 방식(합성 계정·합성 응답)으로 다시 실행한다.
- M-1·M-2를 확인한다. 개발 서버를 띄우면 8081만 쓴다. 실계정·운영 접근은 하지 않는다.

# STEP 7 — 보고하고 멈춤
보고 항목 순서대로 보고한다. 커밋하지 않는다.

# 엣지 케이스 (전부 처리, 9장)
9장 표 E-1~E-9 전부.

# 검증 명령
순서대로 전부 통과해야 한다.
```
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```
`npm test`·`npm run typecheck`·`npm run lint`와 같다. 테스트 수는 다음과 같아야 한다.
- STEP 1 뒤 기준선 = 시작 수 − 4(152 T-6~T-9 제거)
- 끝 = STEP 1 뒤 기준선 + 신규 8개 이상, 실패 0

# DEFINITION OF DONE
- [ ] R8의 5개 파일이 `85fd57f` 내용으로 돌아갔고, 6.2의 문장 외에는 차이가 없다
- [ ] T-1~T-8이 수정 전에 실패하는 것을 확인했고, 수정 후 모두 통과한다. 129·110·152 T-10 가드도 통과한다
- [ ] 기존 테스트 개수가 4개(152 T-6~T-9) 외에는 줄지 않았고, assertion을 완화하지 않았다
- [ ] "다시 불러오기" 버튼은 `ReadRetryButton` 하나로, 초점 유지는 `moveFocusIfInside` 하나로 모였다(T-8)
- [ ] 문구 변화는 6.3 표의 3곳과 D-5뿐이다
- [ ] 린트 경고가 기존 `EpisodeProgressCard` 1개만 남았다
- [ ] UI-13.2 토큰·`Alert` 검사 0줄, 웹·앱 수동 확인 표를 보고했다
- [ ] Q-1 여정이 통과했다(없는 여정은 보고)
- [ ] 커밋·스테이징·push·배포·마이그레이션을 하지 않았다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
AGENTS.md                                   (되돌림만)
docs/00_codex_doc_pattern.md                (되돌림만)
scripts/chapterWorkflowGuard.test.ts        (되돌림만)
docs/00_work_chapters.md                    (되돌림 + 6.2의 2~5)
docs/development_next_steps.md              (되돌림 + 153 기록)
docs/00_ui_style_rules.md                   (UI-9 표 두 행)
docs/README.md                              (153행 상태 칸)
src/utils/readRetry.ts, src/utils/readRetry.test.ts          (새 파일)
src/components/common/ReadRetryButton.tsx                    (새 파일)
src/utils/webFocus.ts, src/utils/webFocus.test.ts            (새 파일)
scripts/convergenceGuard.test.ts                             (새 파일)
app/(tabs)/library.tsx
app/(tabs)/index.tsx
app/(tabs)/profile.tsx
app/(tabs)/people.tsx
app/(tabs)/pins.tsx
app/(auth)/sign-in.tsx
app/content/[id].tsx
app/people/[id].tsx
app/search.tsx
app/settings/library-shares.tsx
app/settings/subscribed-otts.tsx
src/components/content/WatchProviderList.tsx
src/components/content/EpisodeProgressCard.tsx
src/components/pins/PinFilterPanel.tsx
src/hooks/usePersonalizedRecommendations.ts  (D-5 문구만)
scripts/qa/libraryShareSettingsJourney.cjs
scripts/qa/profileNameJourney.cjs
scripts/qa/<6.5의 바뀐 문구를 찾는 여정>   (그 줄만)
```

# 보고 항목
1. 시작 상태(HEAD, `git status`, 기준선)
2. 152 취소 결과: 되돌린 5개 파일과 6.2 문장 적용 결과, 남겨 둔 R1~R7
3. STEP 2 실패 테스트의 실제 출력
4. 최종 test·typecheck·lint 결과(before/after 개수)
5. **방향 점검표** — 시작과 끝을 비교한다.

   | 지표 | 시작 | 끝 |
   |------|------|----|
   | "다시 불러오기" 버튼 구현 갈래 | 13 | 1 |
   | 초점 유지 코드 사본 | 7 | 1 |
   | `as unknown as HTMLElement`(app·src, 테스트 제외) | 19 | |
   | 앱 안 합니다체 추천 오류 문구 | 3 | 0 |
   | 린트 경고 | 3 | 1 |
   | 화면에 새로 복사한 판정·UI | — | 0 |
   | 새 기능·새 테이블·서버 동작 변경 | — | 0 |

6. 13곳·7곳 교체 표(자리별 결과, 문구 변화)
7. Q-1 여정 결과, M-1·M-2 표(웹·앱)
8. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
9. **커밋 묶음 제안**(사람이 커밋할 때 쓸 경로 목록과 제목 예시). 예:
   - `docs: cancel spec 152 workflow changes`
   - `refactor: share read retry button and focus move helpers`
   - `fix: use friendly tone for recommendation errors`
10. 사람이 할 일: 커밋, 받는 사람 공유 화면 문구의 의도 확인(13장)

# 금지사항
- 커밋·스테이징(`git add`)·`git reset`·`git rebase`·`git stash`·`git push`를 하지 않는다. 커밋은 사람이 한다. 허용되는 git 쓰기는 6.2의 `git restore --worktree` 한 번뿐이다.
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다. 배포는 사람이 한다.
- 마이그레이션을 만들거나 적용하지 않는다.
- 테스트 표의 행을 줄이지 않는다. **테스트를 통과시키려고 assertion을 완화하지 않는다.** 구현을 고친다. 예외는 152 T-6~T-9 제거(D-1)와 6.3 문구 변화에 따른 기대값 갱신뿐이다.
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 6.3·6.4 밖의 자리는 바꾸지 않는다.
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입만 `import type`으로 가져온다.
