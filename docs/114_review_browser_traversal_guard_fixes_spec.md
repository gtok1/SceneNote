# 114. 브라우저 이력 이동의 미저장 감상 보호 정정 명세

작성일: 2026-11-27
대상 기준: main `aef3c942dbdf9d30690b6984e9369d04f24b1f40`와 기존 111~113 로컬 변경
선행 문서: [공통 UI 규칙](00_ui_style_rules.md), [모바일 사용성](19_mobile_usability_spec.md), [86 감상 이탈 보호](86_review_draft_leave_guard_fixes_spec.md), [104 탐색 복귀](104_navigation_return_and_draft_fixes_spec.md), [113의 미해결 초안 소실](113_year_select_escape_during_entry_fixes_spec.md#131-미해결-브라우저-backforward의-감상-초안-소실).
상태: 검증한 제품 2파일과 순수 테스트를 원본 로컬에 반영했다. 합성 웹 고유 25동선을 확인했다(최종 선택 24/25 + 같은 제품 소스에서 이력 fixture를 바로잡은 1/1). 이전 113의 실패를 통과로 소급하지 않는다. 전체 앱 검사는 반복하지 않았다.

## 1. 문제 정의

F-1: 라이브러리 카드→작품 상세에서 후기·시청 날짜를 수정한 뒤 브라우저 Back→Forward로 왕복하면 확인 없이 후기 초안이 비고 날짜가 저장값으로 돌아온다. 113에서 수정 전후 모두 재현한 문제다. 기존 의도인 ‘저장하지 않은 변경을 버릴지 묻기’를 브라우저의 지원되는 문서 내부 이력 이동에도 적용한다.

## 2. 근본 원인

`ContentReviewEditor`는 86 D-4의 `usePreventRemove`·`leaving`·`confirmDiscard`·`beforeunload`를 이미 구현한다. 설치 Expo Router의 `build/fork/useLinking.js`는 browser popstate에서 저장된 상태를 `resetRoot(record.state)`로 반영한다. core `resetRoot` 자체는 RESET action을 dispatch하므로 ‘모든 RESET은 guard를 무시한다’고 단정하지 않는다. 중첩 상태 복원에는 `useNavigationBuilder`의 하위 router 직접 반영 경로도 있어, 실제 browser Back에서 편집기가 교체되면서 기존 보호가 발화하지 않는 경계를 확인했다.

Navigation API의 `navigate`는 일부 같은 문서 traversal을 router 반영 전에 취소할 수 있다. 실제 설치 headless Chromium에서 `navigationType=traverse`, `destination.sameDocument=true`, `cancelable=true`와 취소 후 동일 entry ID·주소·입력 유지가 관찰됐다. API 미지원과 `cancelable=false`를 이 근거에 포함하지 않는다.

## 3. 재현 시나리오

1. 합성 계정·작품으로 실제 라이브러리 카드를 눌러 작품 상세를 연다.
2. 후기·별점·소감·스포일러와 저장된 날짜와 다른 월/일을 입력한다. 취소 경로에는 미완성 월·빈 일 원문도 포함한다. 아직 저장하지 않는다.
3. 브라우저 Back에서 기존 버리기 확인을 취소한다. 같은 주소·history entry·후기·날짜가 유지돼야 한다.
4. 별도 합성 탭의 같은 동선에서 Back하여 버리기를 승인한다. 실제 이전 화면으로 한 번 이동한다.
5. Forward로 상세에 돌아오면 명시적으로 버린 초안이 복구되지 않고 저장된 값이 표시돼야 한다.
6. 정상 감상 저장, 저장 중 traversal, 저장 실패 후 재시도와 같은 검증을 구분한다.

## 4. 설계 결정

### D-1. 기존 버리기 정책을 지원되는 웹 traversal에 연결한다

86 D-4의 기존 확인 문구·함수와 104 D-4의 제거/유지 이동 구분을 유지한다. 웹의 `navigate` event가 취소 가능하고 같은 문서의 `traverse`일 때만 보완한다. 자동 저장·임시 복구·새 확인 문구를 도입하지 않는다. 이 문서는 86 D-4의 의도를 구현하는 지원 경계 보완이며 기존 보안·제품 정책을 대체하지 않는다.

### D-2. 현재 감상 화면과 실제 브라우저 출발 주소가 모두 일치해야 한다

dirty 또는 saving이고 leaving이 아닌 web 편집기에만 listener를 둔다. `navigation.isFocused()`와 해당 route의 `params.id`에서 구한 작품 상세 pathname이 실제 현재 pathname과 일치해야 한다. 부모 screen focus가 child header 복귀보다 먼저 바뀌는 경계에서 배경 감상이 다른 화면의 이동을 가로막지 않게 한다.

### D-3. 취소만 원래 traversal을 막고 승인은 원래 이동을 사용한다

저장 중/동기 saveLock이 있으면 확인 없이 취소한다. dirty이면 기존 `confirmDiscard`의 동기 web 응답을 사용한다. 취소는 원래 event의 `preventDefault()`만 호출하고, 승인은 원래 traversal을 그대로 진행한다. 추가 dispatch·고정 `history.go()`·history entry 생성/재작성은 하지 않는다. listener cleanup은 자기 listener만 제거한다.

### D-4. 기존 화면·저장·네이티브 보호와 경계를 유지한다

push·replace·reload·hash 이동·같은 pathname/search·다른 origin/document·비초점 화면에는 새 handler가 개입하지 않는다. 기존 header `usePreventRemove`·`leaving` 및 `beforeunload`는 유지한다. 계정별 Query와 기존 계정 변경 시 캐시 정리를 대체하지 않으며 후기·날짜·인증정보를 URL/history.state/스토리지에 넣지 않는다. Native에는 새 listener를 설치하지 않는다.

> D-1~D-4 변경이 필요하면 해당 구현을 멈추고 근거를 보고한다. 미지원 경로를 보호한다고 주장하지 않는다.

## 5. 기각한 대안

- 자동 저장·AsyncStorage/sessionStorage 초안 복구: 기존 86의 기각 정책과 범위를 바꾸므로 제외한다.
- popstate에서 `preventDefault()`만 호출: 실제 URL 변경 이후이며 취소를 보장하지 않는다.
- 고정 forward/go·sentinel history: 다중 점프·Forward·다른 탐색의 이력을 바꾸므로 제외한다.
- node_modules/router 전역 패치: 다른 화면과 설치 의존성을 바꾸므로 제외한다.
- 모든 이동에 confirm: 화면이 남는 push·탭 정책을 위반하므로 제외한다.

## 6. 계약

`guardReviewBrowserTraversal(target: EventTarget | undefined, options: { currentUrl: () => string; isFocused: () => boolean; confirmLeave: () => boolean }): () => void`

1. `cancelable`·traverse·sameDocument·비hash·focused 조건을 모두 만족하지 않으면 반환한다.
2. 현재/목적 URL 파싱 실패, origin 불일치, pathname/search 동일이면 개입하지 않는다.
3. `confirmLeave()`가 false인 경우에만 원래 event를 취소한다. 함수는 입력 내용이나 목적 주소를 저장하지 않는다.
4. target 미지원 시 아무 대체 history 기법도 설치하지 않고 무해한 cleanup을 반환한다.

## 7. 데이터 모델 / SQL

변경 없음. DB·RLS·스키마·저장 API·요청 payload와 계정 인증 정책을 변경하지 않는다. 운영 데이터·서비스를 조회하지 않는다.

## 8. 화면 명세

기존 작품 상세의 감상 입력과 버리기 확인을 그대로 사용한다. 취소하면 같은 입력을 계속 작성한다. 명시적 버리기 후 Forward 재진입은 저장값을 표시한다. 새 버튼·스타일·애니메이션·복구 안내·자동 초점 정책을 추가하지 않는다. 연도 창의 Esc 및 부모 필터 계약은 113을 유지한다.

## 9. 엣지 케이스

| ID | 상황 | 기대·검사 |
| --- | --- | --- |
| E-1 | dirty 상태 Back 취소/승인 후 Forward | 취소 시 entry·주소·원문 입력 유지, 승인 1회 이동·저장값 표시. T-1·T-2 |
| E-2 | 저장 중·실패 후 재시도 | 진행 중 확인 없이 차단, 실패 초안 유지, 정상 재시도 후 clean. T-3 |
| E-3 | push·탭·child header 복귀·다른 화면 | 배경 감상이 가로막지 않으며 기존 정책 유지. T-4 |
| E-4 | 계정 교체·같은 작품 | 이전 계정 초안/가드가 새 계정 UI를 오염시키지 않음. T-5 |
| E-5 | 미지원·비cancelable·다른 document/origin | 보완 미적용을 명시하고 기존 보호 유지. T-6 |
| E-6 | hash·동일 주소·잘못된 URL·cleanup | 새 확인/이동 없음, 자기 listener만 정리. T-7 |
| E-7 | 새로고침·닫기·storage 접근 | 기존 beforeunload 유지, 후기 저장/URL 노출 없음. T-8 |

## 10. 테스트 표

**모든 행을 실제 검사 또는 구체적인 미실행 이유에 대응한다. 총합은 최종 실행 후에만 기록한다.**

| ID | 방법 | 수용 기준 | 현재 근거 |
| --- | --- | --- | --- |
| T-1 | 실제 카드 진입→dirty→Back 취소, 320/390/1440 | 확인 1회, 같은 entry ID·URL·후기/날짜 유지, 쓰기 0 | 최종 후보 320/390/1440 각 1건, 합계 3건 통과 |
| T-2 | 같은 폭에서 Back 승인→Forward | 확인 1회, 실제 이전 화면 이동 1회, 재진입 저장값·초안 복원 없음 | 최종 후보 320/390/1440 각 1건, 합계 3건 통과 |
| T-3 | 보류 저장→traverse, 503→재시도→clean 이동 | 저장 중 확인 0·이탈 차단, 실패 입력 유지, 저장 호출/최종 값 일치 | 최종 후보 390px 1건 통과. 보류 503 뒤 초안 유지·명시 재시도 성공, review POST 2회·날짜 PATCH 1회 |
| T-4 | 일반 push·tab·child header 복귀 및 header 취소/버림 | 화면 유지 이동에 새 확인 없음, 기존 보호 유지 | 초기 child header 불필요 확인 1건을 source pathname 조건으로 보완한 후 실제 push→header 복귀 1건 통과. 113의 header 취소 2건 통과. 실탭 전환은 미실행, push/replace는 순수 검사로 별도 확인 |
| T-5 | 실제 합성 auth 계정 A→B 같은 작품 | 이전 내용/초안/가드 미노출, 계정별 저장값 | 최종 후보 390px A→같은 작품을 가진 B 전환 1건 통과. B 후기 빈값·이전 가드 없음 |
| T-6 | Node EventTarget의 미지원/비cancelable/push/replace/reload/비초점/다른 document/origin | 기존 경로 유지, 미지원 보호로 과장 없음 | 순수 guard 10/10의 해당 경계 통과. 미지원 API의 직접 진입→헤더 취소/승인도 실제 1건 통과 |
| T-7 | URL 파싱·hash·같은 주소·query 범위·cleanup | 판정/cleanup 계약, 다른 listener 보존 | 순수 guard 10/10의 해당 경계 통과. 합성 hash 이력으로 준비한 같은 문서의 2칸 Back 취소 1건 통과 |
| T-8 | beforeunload·스토리지/URL/history.state·새 쓰기 계수 | 기존 경고 유지, 내용 저장/노출 0, 명시 save 외 쓰기 0 | 최종 후보 390px 1건 통과. 실제 beforeunload 1회·새로고침 후 저장값, 후기 초안 문자열이 URL/history.state/localStorage/sessionStorage/Navigation entry state에 없음, 리뷰·날짜 쓰기 0 |
| T-9 | 113 Esc·필터/초점 및 타입·린트·관련 Node 검사 | 기존 동작/검사 보존 | 113의 13건 모두 통과. 선택 Node 21/21·문서/접근성 guard 33/33·QA 구문/lint 통과. 타입/린트 종료0, 기존 EpisodeProgressCard 경고1. 전체 앱 검사 반복하지 않음 |
| T-10 | native·실기기·Safari/Firefox·OS/보조공학 | 실제와 headless 범위 분리 | GUI/실기기 제한으로 미실행 |

명시적 합성 save 회귀는 실패/재시도의 review POST 2회와 날짜 PATCH 1회를 별도로 센다. 내비게이션·확인·취소·보완 자체는 저장 요청 0이다. 원격 저장 검증으로 표현하지 않는다.

## 11. 변경 파일 목록

| 파일 | 범위 |
| --- | --- |
| `src/components/content/ContentReviewEditor.tsx` | 현재 route·초점·dirty/saving 범위의 web traversal 연결 |
| `src/utils/reviewBrowserTraversalGuard.ts` | 순수 EventTarget 판정/cleanup, history·스토리지 쓰기 없음 |
| `src/utils/reviewBrowserTraversalGuard.test.ts` | 경계·취소/승인·cleanup 표적 회귀 |
| `scripts/qa/yearSelectDraftJourney.cjs` | 기존 113의 13건 보존, 기존 86 실패 진단을 실제 취소 보호로 연결하고 이탈/저장/계정 경계 12건 확인 |
| `docs/114_review_browser_traversal_guard_fixes_spec.md` | 이 계약·실제 결과 |
| `docs/86_review_draft_leave_guard_fixes_spec.md`, `docs/113_year_select_escape_during_entry_fixes_spec.md` | 관련 미해결 기록의 후속 연결만. 과거 결과를 덮지 않음 |
| `docs/README.md`, `docs/development_next_steps.md` | 목차·소개 아래 최신 기록·증거 경로 |

이 차수는 위 9파일만 변경하며 기존 13개 dirty 경로 중 QA·113·목차·작업 기록의 의도한 후속 구간만 갱신한다. 다른 기존 변경은 해시로 보존한다.

## 12. 범위 밖

입력/저장 검증·자동 저장/임시 복구·계정 정책·전역 navigator/router·SQL/서비스/요청 payload·UI 모양을 바꾸지 않는다. Git stage/commit/push, 원격·운영/DB·배포 상태 조회·Vercel/배포·외부 API와 Mac GUI/기존 서버 조작을 하지 않는다.

## 13. 실제 근거와 한계

수정 전 동일한 86 회귀 1건은 확인 창 없이 라이브러리로 이탈하여 실패했다. 수정 전후 제품 소스는 별도 후보에서 비교했다. 최초 프로토타입에서는 child header 복귀의 조기 focus 경계에서 불필요한 확인이 재현되어 현재 route의 실제 출발 pathname까지 일치하도록 보완했다. 최종 제품은 이 두 파일만 원본에 반영했고 제품 SHA가 격리 export 소스와 같다.

최종 선택 25건 중 24건이 통과했다. 남은 1건은 tab 버튼이 history를 replace하는 fixture 때문에 2칸 Back이 다른 문서까지 넘어가 기존 beforeunload가 뜬 준비 오류였다. hash로 실제 같은 문서 이력 항목을 만든 뒤 그 1건만 다시 실행해 통과했다. 제품 소스 및 나머지 24개 case는 변경하지 않았다. 고유 25동선 확인이며 단일 25/25 실행이라고 쓰지 않는다. 배경 화면·URL/이력/초안 보존과 명시 저장 외 쓰기 0, 비허용 외부 요청·fixture/페이지/수화 오류 0을 확인했다.

격리 export와 원본 선택 Node 21/21·타입/린트가 통과했다. 후보 타입 검사 초기에 복사하지 않은 생성 타입 때문에 4개 오류가 있었고, 원본의 비민감 생성 타입 `expo-env.d.ts`·`.expo/types/router.d.ts`만 후보에 복사한 뒤 종료0을 확인했다. 설정·제품 코드를 우회 수정하지 않았다. 전체 앱 테스트는 최신 사용자 지시에 따라 반복하지 않았다.

[WHATWG HTML의 Navigation API](https://html.spec.whatwg.org/dev/nav-history-apis.html)는 navigate event의 취소 가능성과 origin/user involvement 등의 조건을 구분한다. 같은 문서라도 반복 traversal·사용자 동작·origin에 따라 `cancelable=false`인 경로가 있을 수 있다. 이 보완은 실제 event의 cancelable 조건을 확인하며 우회하지 않는다. 미지원·비cancelable·다른 document에는 새 보호를 보장하지 않고 기존 usePreventRemove/beforeunload만 유지한다. 실제 Safari/Firefox·Android/iOS·native Back·실기기·OS 키보드/보조공학은 미검증이다. trailing slash 직접 주소·실탭 전환·dirty 상태의 Forward 단독 이동은 이번 실제 화면 표본에 포함하지 않았다. 일반 Forward의 버린 초안 미복원은 3개 폭에서 확인했으며 이를 모든 브라우저 경계로 확대하지 않는다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-reviewback114-lq82niww/evidence`.

## 14. Codex 실행 지시

# ROLE & GOAL
113 §13.1의 브라우저 Back→Forward 초안 소실을 86 D-4의 기존 확인 정책 아래 최소 보완한다. 4장 결정을 지키고 미지원 보호를 과장하지 않는다.

# READ FIRST
1. `AGENTS.md`·[공통 UI 규칙](00_ui_style_rules.md)·[모바일 사용성](19_mobile_usability_spec.md)의 입력·이탈·접근성 절.
2. 이 문서 4·6·9·10장과 86 D-1~D-6, 104 D-4, 113 §13.1.
3. `ContentReviewEditor`·`confirmDiscard`·새 guard와 테스트·실제 설치 Expo Router linking 경로.
4. `.agents/skills/scenenote-verify/SKILL.md`.

# STEP 1 — 보존과 격리 재현
HEAD·dirty·인덱스·하위 지침과 기존 변경 해시를 기록한다. 같은 로컬 합성 entry에서 수정 전 소실과 지원 navigate event 조건을 확인한다. 서버/화면/계정을 재사용하지 않는다.

# STEP 2 — 최소 연결
11장 범위만 바꾸고 6장 순수 판정과 현재 route/focus/dirty/saving 계약을 지킨다. child header 복귀의 조기 parent focus 경계를 포함한다. 기존 usePreventRemove/leaving/beforeunload·submit 흐름은 보존한다.

# STEP 3 — 표적 검증
10장 모든 행을 실제 결과/미실행 이유로 대응한다. 실제 카드 entry의 취소/승인·정확한 횟수·entry/URL·원문 입력·저장 실패와 명시 저장·계정·원상유지 이동을 확인한다. UI는 320/390/1440 CSS px의 headless 합성 환경에서 실행한다.

```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/reviewBrowserTraversalGuard.test.ts src/utils/reviewDraft.test.ts src/utils/watchDateInput.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/yearSelectDraftJourney.cjs
# SCENENOTE_UI_WEB_ROOT/SCENENOTE_UI_ARTIFACTS/SCENENOTE_PLAYWRIGHT_MODULE/
# SCENENOTE_CHROMIUM_EXECUTABLE을 격리 합성 환경에 지정한다.
/opt/homebrew/opt/node@24/bin/node --test --test-name-pattern='^(86|114) ' scripts/qa/yearSelectDraftJourney.cjs
# 113의 기존 Esc/필터 회귀는 전체 파일을 선택한 최종 25건 실행에 포함됐다.
git diff --check
```

전체 앱 검사를 반복하지 않는다. 저장 호출을 내비게이션 쓰기와 분리하고 외부 요청/원격 저장을 사용하지 않는다.

# STEP 4 — 원본 반영과 기록
격리 소스와 승인 범위를 대조하고 충돌 없는 대상만 원본 로컬에 반영한다. 문서 목차와 최신 작업 기록에 실제 범위·결과·남은 한계·증거 경로를 남긴다. 과거 실패 기록은 후속 링크로 연결한다. HEAD·인덱스·기존 변경 보존 및 자기 임시 서비스만 종료했음을 확인한다.

# DEFINITION OF DONE
- 지원되는 같은 문서 traversal의 취소는 입력·entry·주소를 보존하고 버리기 승인은 원래 이동을 한 번만 진행한다.
- 저장 중 차단·실패/재시도·계정·child/header·push/tab·기존 beforeunload 및 113 회귀를 구분한다.
- storage/history.state/URL에 입력 내용 저장 0, 자동/API 쓰기 0, 명시 합성 save 호출은 별도 기록한다.
- 10장 전 행의 결과·미검증, 원본 반영 여부·정확한 파일 범위·인덱스 보존을 보고한다.

# 변경 파일·보고 항목·금지사항
11장 최종 확정 파일 외에는 변경하지 않는다. 전후 재현, 실제 통과 수·실패/한계·환경·원본 적용·보존·다음 중복 없는 후보를 짧게 보고한다. 운영/원격/비밀·GUI·기존 서버·커밋/푸시/배포는 금지한다.
