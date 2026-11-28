# 122. 감상 부분 저장 실패 안내·재시도 정정

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~121 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [감상 초안](86_review_draft_leave_guard_fixes_spec.md), [날짜 저장](92_watch_date_default_save_fixes_spec.md), [저장 제한시간](93_save_request_deadline_fixes_spec.md), [이탈 보호](114_review_browser_traversal_guard_fixes_spec.md), [전체 비움 안내](121_review_empty_save_feedback_fixes_spec.md).

## 1. 문제 정의
감상과 날짜를 함께 저장할 때 감상은 성공하고 날짜는 실패할 수 있다. 수정 전 공통 오류는 성공한 감상과 확인하지 못한 날짜를 구분하지 않았으며, 그대로 재시도하면 성공한 감상도 다시 upsert했다. 같은 계정/작품 unique 키이므로 행 중복이 아니라 불필요한 재요청 문제다. 합성 후기 입력 화면에서 기준선3경로로 확인했다.

## 2. 근본 원인
`ContentReviewEditor`는 날짜 검증 후 `review → dates` 순서로 await하며 각 성공 뒤 해당 필드만 `acceptSaved`한다. 후기 입력 존재 여부만으로 후기 저장을 결정해 성공한 후기의 재시도도 다시 쓴다. catch는 어느 단계가 실패했는지 구분하지 않는다.86 D-3의 성공한 필드 기준값은 이미 재사용할 수 있다.

## 3. 재현 시나리오
1. 합성 계정의 라이브러리 카드에서 기존 감상·날짜가 있는 상세로 들어가 두 영역을 변경한다.
2. 감상200→날짜503 후 초안·오류·저장값을 확인하고 그대로 재시도해 요청 순서와 횟수를 센다.
3. 감상 실패→날짜 미시도와, 이전 제출의 날짜 성공 뒤 새 제출의 감상 실패를 별도로 대조한다. 한 제출에서 날짜 성공→감상 실패는 현재 고정 순서상 불가능하다.

## 4. 설계 결정
### D-1. 확인된 기준값과 다른 감상만 저장한다
`isReviewContentDirty(current: ReviewDraft, baseline: ReviewDraft): boolean`로 rating·oneLineReview·body·isSpoiler의 기존 exact 비교를 분리한다. `isReviewDraftDirty`는 이 helper 또는 기존 날짜 비교로 같은 동작을 유지한다. 제출은 `hasReviewInput && isReviewContentDirty(draft, baselineRef.current)`일 때만 후기를 쓴다. 공백을 임의 trim 동등 처리하거나 소수 점수를 정수화하지 않는다.
### D-2. 날짜 실패에서 확인된 감상과 원래 오류를 함께 안내한다
try 직전 `savingWatchDates=false`, 날짜 await 직전 true, 성공 직후 false로 둔다. catch에서 `reviewIsSaved=savingWatchDates && hasReviewInput`일 때만 ‘별점과 후기는 저장된 상태예요. ’를 접두어로 붙인다. 이 시점의 감상은 성공 응답을 기준값에 반영했거나 기존 저장 기준값과 같다. 날짜 fallback은 ‘본 시기 저장을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.’이며 `userFacingErrorMessage`가 보존하는 기존 한글93 상세를 그대로 사용한다.
### D-3. 성공 확인·초안·121 경계를 유지한다
후기 실패/응답 불확실 시 기준값을 성공으로 바꾸지 않으며 다음 명시 재시도는 다시 후기를 쓴다. 날짜 실패 후 새로 편집한 후기도 다시 저장한다. 날짜만 dirty이면 이탈 보호는 계속 동작한다.121 `existingReviewRetained`의 `!hasReviewInput` 판정·성공 문구는 그대로이며 `!shouldSaveReview`로 넓히지 않는다.
86·92·121의 이전 쓰기 규정 중 **변경 없는 감상 생략과 부분 실패 안내만** 이번 사용자 승인122로 한정해 후속 정정한다. 날짜 판정·기본값·순서·성공 필드 기준값·93 제한시간/불확실 결과·114 이탈 보호는 유지한다. D-1~D-3 변경이 필요하면 멈추고 보고한다.

## 5. 기각한 대안
병렬/날짜 우선 저장·트랜잭션/RPC·자동 재시도·서버 삭제·성공한 감상 롤백·날짜 실패 시 전체 성공 토스트는 기각한다. mutation의 과거 성공 상태만으로 현재 감상 성공을 추정하지 않는다. 날짜가 저장되지 않았다고 단정해93의 결과 불확실 의미를 지우지 않는다.

## 6. 계약
순서는 날짜 검증→필요한 후기 await/성공 기준값 반영→변경된 날짜 await/성공 기준값 반영→기존 성공 callback이다. 후기 실패는 날짜 미시도다. 날짜 실패는 성공 callback0이며 날짜 dirty를 유지한다. 기존 내용/날짜 그대로의 명시 저장은 추가 후기 쓰기 없이 기존 성공 안내를 유지한다. API payload·row identity·권한·저장 잠금은 바꾸지 않는다.

## 7. 데이터 모델 / SQL
변경 없음. 서비스·hook·validation·Query·RPC·RLS·migration은 보존한다. 후기 전체 비움은 삭제가 아니며 라이브러리 삭제와도 별개다.

## 8. 화면 명세
기존 오류 영역에만 단계별 안내를 반영하고 레이아웃·역할·버튼·초점을 임의 변경하지 않는다.320×640·390×844·1440×900 CSS px는 합성 headless Chromium 표본이다. 웹은 T별 실제 진입점 결과, iOS/Android 세로·AT는 미실행과 이유를 별도로 보고한다.

## 9. 엣지 케이스
| ID | 상황 | 기대·테스트 연결 |
|---|---|---|
| E-1 | 후기200→날짜 실패→그대로 재시도 | 성공한 후기 추가쓰기0, 날짜만 명시 재요청·저장/복원. T-1·T-2 |
| E-2 | 후기 실패/응답 불확실 | 날짜 미시도, 후기 dirty·원래 오류 유지·명시 재시도 가능. T-1·T-3·T-7 |
| E-3 | 부분 성공 뒤 후기 새 편집 | 새 후기와 날짜를 기존 순서로 저장, 소수/공백/스포일러 exact 판정 유지. T-4·T-7 |
| E-4 | 이전 제출 날짜 성공 후 새 후기 실패 | 이전 날짜 유지·새 날짜 요청0; 한 제출의 역순 실패로 표현하지 않음. T-1·T-5 |
| E-5 |121 전체 비움·날짜 변경/실패 | 후기0·기존 retained 안내/오류·빈 초안 dirty 유지. T-6 |
| E-6 | 날짜 timeout·이탈 취소/명시 버림·pending |93 원문·결과 불확실·86/114 보호 보존. T-2·T-3~T-7 |

## 10. 테스트 표
전 행을 실제 결과 또는 미실행 이유에 연결한다. 예정 baseline3건·후보7동선은 실행 전 목표이며 결과 건수로 쓰지 않는다.
| ID | 입력·방법 | 수용 기준 |
|---|---|---|
| T-1 | 수정 전390px 기준선3건 | 후기성공/날짜실패의 공통 오류·재upsert, 후기실패/날짜0, 이전 날짜성공/새 후기실패를 요청 순서·저장값으로 구분 |
| T-2 | 후보3폭 부분 성공→그대로 재시도 | 후기 최초1회·추가0, 날짜만 실패/명시 재시도·성공. 정확한 접두어·날짜 dirty/초안·이탈 경고·저장/새로고침 복원·가로 넘침0.390px 합성 timeout 상세 원문도 유지 |
| T-3 |390px 후기 먼저 실패→명시 재시도 | 실패 때 후기1/날짜0·부분 성공 접두어0, 재시도 후기/날짜 순서·성공한 값·초안/이탈 보호 유지 |
| T-4 |390px 후기성공/날짜실패 뒤 후기 새 편집 | 새 후기 추가1회 후 날짜 재시도, 이전 성공을 근거로 새 입력을 누락하지 않음·정확한 복원 |
| T-5 |390px 이전 날짜 성공→새 후기 실패/재시도 | 변경 없는 후기는 최초 날짜저장에서 생략, 새 후기실패 때 날짜 재요청0·이전 날짜 유지·후기 재시도 가능 |
| T-6 |390px121 전체 비움 회귀 | 후기0·날짜만 명시 저장, retained 안내·실패/초안·취소/버림·새로고침 계약 유지 |
| T-7 | helper 순수3회귀+기존8·타입/린트·diff/격리 export | 날짜만 content=false/full=true, 확인된 후기 기준값 뒤 새 편집 dirty, 미확인 응답 기준값 미반영. 제품 비대상·서비스·121 조건 보존 |
390px 합성 timeout은 이미 만들어 둔93 메시지의 UI 보존 검사다. 실제15초 abort·서버 커밋·Supabase HTTP를 재현한 것으로 보고하지 않는다. 각 실패/성공/재시도 수·수정 후 고유 동선과 단일 실행을 구분한다.

## 11. 변경 파일 목록
총7파일: 제품 `src/components/content/ContentReviewEditor.tsx`·`src/utils/reviewDraft.ts`, 테스트 `src/utils/reviewDraft.test.ts`, QA `scripts/qa/reviewPartialSaveJourney.cjs`, 문서 본 명세·`docs/README.md`·`docs/development_next_steps.md`.

## 12. 범위 밖
삭제/시청/날짜/스포일러/계정 정책·서비스/SQL·새 저장소·서버 오류 계약·앱 UI 재설계는 다루지 않는다. 원본 비대상 변경·인덱스·기존 서버를 보존한다. 실기기/AT·운영 저장은 웹 합성 결과와 구분한다.

## 13. 실제 결과·미검증
기준선3경로를 확인했다.①후기200/날짜503 뒤 동일 payload·같은 합성 행 ID로 후기200을 반복한 뒤 날짜200,②후기503 때 날짜0·초안 보존 뒤 후기200/날짜200,③이전 후기200/날짜200 뒤 새 후기503/재시도200·날짜 추가0이었다. 최초3선택 중2건 통과하고③은 여러 성공 토스트의 QA 선택자만 고쳐 그1건 재검증했다.③의 첫 날짜만 저장할 때도 변경 없는 후기POST1이 있었다. 기준선은 고유3경로(2+1)이며 최종 단일3/3 실행으로 표현하지 않는다.

원본 editor/helper/test3파일에 드리프트 없는 변경만 적용했다. 최종 격리 export의 **단일 실행7/7 동선 통과**다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 위3경로·요청 순서/ID/값으로 실제 부분 성공과 두 제출의 순서를 구분 |
| T-2 |320/390/1440px에서 후기POST1 성공 뒤 날짜 실패/재시도만 수행. 성공 후기 추가POST0·정확한 안내·공백/날짜 초안·이탈 취소·가로 넘침0. 성공 후 reload/헤더 복귀의 불필요 확인0 |
| T-2의390 | 일반503 뒤 합성 timeout 원문을 담은503을 한 번 더 반환. 접두어 뒤93 문구 유지·다음 수동 날짜 재시도만 성공, 후기POST는 여전히1 |
| T-3 | 후기503이면 날짜0·부분 성공 문구0·두 초안/기존 저장값 보존. 재시도 후기200→날짜200·복원 |
| T-4 | 후기200/날짜503 뒤 새 후기 편집→후기503에는 과거 성공 문구0·날짜 추가0·새 초안 유지. 다음 명시 재시도는 새 후기200→날짜200 |
| T-5 | 변경 없는 후기는 최초 날짜 저장에서 생략. 이후 새 후기 실패/재시도는 날짜를 다시 쓰지 않고 이전 날짜 유지 |
| T-6 | 전체 비움은 후기쓰기0. 날짜 실패 시 기존 오류/공백 초안 유지, 재시도 성공 뒤121 retained 안내·기존 감상과 새 날짜 복원. 121의 명시 버림 계약은 이전 결과/비대상 바이트도 재사용 |
| T-7 | 기존8개 순수 테스트 바이트 유지+새3개로11/11·별도 strict 검사0. 관련60건·typecheck·lint·격리 export0, 기존 EpisodeProgressCard:71 경고1 유지 |

고유7동선의 후기POST10(성공7·합성실패3), 날짜PATCH13(성공7·합성실패6, timeout 문구 응답1 포함)이다. 여러 독립 흐름/실패 재시도를 합친 수이며 ‘성공한 동일 후기를 재전송하지 않음’은 T-2의 요청별 근거로 확인했다. fixture/페이지/수화/비허용 외부 요청·삭제/핀/관계 쓰기0, UI 전후 제품 소스·정적80파일 불변이다. 합성 HTTP 저장소의 행1/ID 유지 관찰은 실제 Supabase DB/RLS 검증이 아니다.

후기4필드 exact 비교 외의 전체 dirty 계약·기존8테스트·121 callback·서비스/저장 순서·오류/잠금·계정 정책을 보존했다. 격리552소스는 원본과 같으며 합성 URL과 새 문구가 최종 bundle에 있는지 확인했다. 제품과 테스트의 이번 차이를 제거하면 기존 원문과 같다. 전체 앱 테스트는 사용자 지시에 따라 반복하지 않았다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-partial122-m_bhl1yu/evidence`의 baseline·baseline-third-corrected·candidate·ui-summary.json·product-source.json·verification.json·최종 범위 기록. 임시 폴더는 영구 보존물이 아니다.

실제15초 abort·운영 DB/Auth/JWT/RLS·iOS/Android·Safari·OS 키보드·VoiceOver/TalkBack은 미검증이다.93의 타이머는 짧은 제어 시간의 순수 테스트로 확인했고 UI에는 같은 한글 문구만 합성 주입했다. Mac GUI·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 입력 수정 후 앞선 오류 안내가 현재 초안과 혼동되지 않게 갱신되는지이며, 이번에는 재현하지 않았다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
부분 성공한 감상을 그대로 재전송하지 않고 실패 단계의 실제 상태를 알린다. `docs/00_ui_style_rules.md`, AGENTS.md, 본문 D/E/T 전부와86·92·93·114·121 관련 절,11장의 제품/테스트·기존 서비스 경로를 먼저 읽는다. UI 공통 규칙은 복제하지 않고 따른다.
### 시작 상태·STEP·불변 조건
1. `pwd`, `git rev-parse --show-toplevel`, `git status --short`·HEAD/인덱스/기존 변경 해시·하위 지침을 확인한다. 기존 서버와 사용자 작업을 보존하고 격리 소스에서 먼저 재현한다.
2. T-1의 서로 다른3경로를 실제 앱 진입점에서 확인한다. baseline과 후보 산출물·소스 해시를 구분하고 정상 계약을 결함으로 바꾸지 않는다.
3. D-1 helper와 편집기 최소 분기·D-2 안내만 적용하고 D-3·121을 보존한다. 충돌 없는 승인 범위만 원본에 반영하며 현재 원본 반영 여부를 기록한다.
4. `.env`·실제 키 없는 분리 복사본과 합성 설정으로 export해 T-2~T-7을 headless/loopback에서 검사한다. 준비 오류와 제품 결함을 나누고 동일 제품의 실패 케이스만 보정 재실행할 수 있다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/reviewDraft.test.ts src/utils/reviewBrowserTraversalGuard.test.ts src/utils/saveDeadline.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/reviewPartialSaveJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/reviewPartialSaveJourney.cjs
git diff --check
```
QA에는 구현이 정의한 baseline/candidate 선택·합성 export·동일 후보 rewrite·분리된 증거 경로와 설치된 Playwright/Chromium을 지정한다. `npm run build`는 `.env` 없는 격리 복사본·합성 설정에서만 실행한다. 일반 `npm test`/typecheck/lint와 이번 선택 검사·기존 결과 재사용을 구분하고 같은 변경의 전체 검사를 무의미하게 반복하지 않는다.
### DEFINITION OF DONE
- [ ] T-1~T-7 결과/미실행·순서·값·대상·요청 횟수를 명시했고 성공 확인된 내용의 추가 쓰기만 생략했다.
- [ ]93 원문·86/114의 dirty/이탈·121 조건·서비스/권한/기존 변경을 보존하고 지정7파일만 변경했다.
- [ ] 관련 검사·격리 export·diff/해시를 확인했고 UI-13.2 토큰/`Alert` 위반은 추가 diff에서0이며 웹/iOS/Android 확인 표와 미검증을 보고했다.
### 허용 파일 / 보고 / 금지
허용 파일은11장의7파일뿐이다. 보고 순서는①변경/원본 반영·보존②baseline3건과 T별 결과③명령/건수/종료/재사용/증거④합성 저장 순서/실패/재시도·불확실 범위⑤플랫폼별 미검증·D-N 충돌/남은 작업이다. 다음 후보는 실제 확인 후 정하고 추측 목록을 늘리지 않는다.
금지: 기대값 완화·범위 밖 정리·실데이터/외부 API·운영/원격/배포 상태·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포·migration·계정/신뢰/전역 설정 변경. 순수 테스트는 RN/Expo/Supabase runtime을 import하지 않는다.
