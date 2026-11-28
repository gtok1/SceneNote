# 123. 감상 입력 수정 뒤 오류 안내 정정

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~122 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [감상 초안](86_review_draft_leave_guard_fixes_spec.md), [날짜 저장](92_watch_date_default_save_fixes_spec.md), [저장 제한시간](93_save_request_deadline_fixes_spec.md), [이탈 보호](114_review_browser_traversal_guard_fixes_spec.md), [전체 비움 안내](121_review_empty_save_feedback_fixes_spec.md), [부분 저장 재시도](122_review_partial_save_retry_fixes_spec.md).

## 1. 문제 정의
날짜 입력을 수정해도 앞선 로컬 검증 오류가 남고, 후기 성공/날짜 실패 뒤 후기를 새로 편집해도 ‘별점과 후기는 저장된 상태예요.’가 남는다. 반대로 서버 실패 원문은 입력 편집만으로 지워서는 안 된다. 이번 범위는 오류 표시가 현재 초안과 확인된 저장 사실을 구분하도록 하는 것이다.

## 2. 근본 원인
기존 `ContentReviewEditor`는 오류를 문자열로 보관하고 다음 제출 시작 때만 비운다. 오류의 발생 단계·관련 날짜 원문·확인된 후기 값이 없어 사용자 편집과 `rebase`/`acceptSaved`를 구분해 표현할 수 없다. 모든 draft 변경을 감지해 오류 전체를 지우면 서버 오류·93의 결과 불확실 안내까지 사라진다.

## 3. 재현 시나리오
1. 합성 라이브러리 카드에서 상세 진입→후기200/날짜503→9점·새 후기/소감·스포일러 true로 편집한다. 저장값과 현재 입력·추가쓰기0·남아 있는 옛 접두어를 대조한다.
2. 마지막 본 시기13월/32일 제출→월 오류→무관한 후기 편집→월07 수정→다시 제출해 일 오류→일08 수정을 각각 확인한다.
3. 후기503의 한글 서버 오류가 날짜 편집 뒤에도 유지되는 정상 대조와 후기1/날짜0·기존 저장값을 확인한다.

## 4. 설계 결정
### D-1. 로컬 날짜 오류는 관련 원문에만 연결한다
오류에 first/last/range 범위와 발생 당시 두 날짜의 raw parts를 담는다. first는 처음 날짜, last는 마지막 날짜, range는 두 날짜가 모두 snapshot과 exact 같을 때만 옛 문구를 표시한다. 관련 값을 바꾸면 옛 문구만 숨기고 원값 복귀 시 재표시한다. 이는 유효 판정이 아니며 다음 명시 제출의 기존 검증을 그대로 실행한다. 새 실시간 검증은 추가하지 않는다.
### D-2. 서버 원문과 확인된 저장 사실·새 입력을 구분한다
persistent 오류의 base message는 편집으로 제거하지 않는다. known savedReview가 있고 현재 후기4필드가 exact 같으면 ‘별점과 후기는 저장된 상태예요. ’, 다르면 ‘앞서 저장한 감상은 남아 있어요. 새로 고친 감상은 아직 저장하지 않았어요. ’ 뒤에 원문을 붙인다. 원값 복귀는 기존 접두어, 날짜만 편집하면 기존 저장 접두어를 유지한다.93의 timeout 원문도 보존한다.
### D-3. 쓰기·검증·dirty·기존 안내를 유지한다
이번 사용자 승인123은122의 오류 표시만 한정해 후속 정정한다.86/114의 기준값·이탈 보호,92 날짜 규칙,93 제한시간/불확실 결과,121 retained 조건/성공 안내,122 저장 순서·후기 재전송 생략은 그대로다. 입력 편집만으로 전체 오류를 초기화하거나 자동 저장/재시도·삭제하지 않는다. 새 명시 제출은 기존처럼 앞선 오류를 초기화하고 검증한다. D-1~D-3 변경이 필요하면 멈추고 보고한다.

## 5. 기각한 대안
모든 onChange나 `useEffect([draft])`에서 오류 삭제, 오류 문구 파싱으로 관련 필드 추정, 입력 수정만으로 서버 성공 추정, 날짜 검증 재설계는 기각한다. 기준값 반영·rollback도 draft를 바꾸므로 사용자 편집이라고 단정하지 않는다.

## 6. 계약
`ReviewSubmitFeedback`는 `{kind:'date',scope:'first'|'last'|'range',message,firstWatchedDate,lastWatchedDate}` 또는 `{kind:'persistent',message,savedReview?:ReviewDraft}`다. `reviewSubmitFeedbackMessage(error:ReviewSubmitFeedback|null,current:ReviewDraft):string|null`은 입력을 변경하지 않고 D-1·D-2대로 표시 문자열만 반환한다.
편집기는 toIsoWatchDate 호출 직전 first/last, 순서 비교 직전 range를 설정해 로컬 catch에 raw snapshot을 담는다. 오프라인·빈 입력·서버 오류는 persistent다.122에서 확인한 부분 성공 때만 `{...baselineRef.current}`를 savedReview로 보관하고 렌더에서 helper를 호출한다. snapshot은 컴포넌트 메모리에만 두며 URL·스토리지·API·로그로 보내지 않는다.

## 7. 데이터 모델 / SQL
변경 없음. 서비스·hook·validation·Query·RPC·RLS·migration·기존 `reviewDraft`는 수정하지 않는다. 오류가 숨겨져도 저장 결과·기준값은 바뀌지 않는다.

## 8. 화면 명세
기존 polite 오류 영역의 표시만 바꾼다. 레이아웃·버튼·입력·초점·스타일은 유지한다.320×640·390×844·1440×900 CSS px는 합성 headless Chromium 표본이며 실제 기기/OS 키보드·낭독기 결과가 아니다. 웹 T별 결과와 iOS/Android 세로·AT 미실행 사유를 별도 보고한다.

## 9. 엣지 케이스
| ID | 상황 | 기대·테스트 연결 |
|---|---|---|
| E-1 | first/last 오류 뒤 관련/무관 날짜·후기 수정 | 관련 raw만 옛 오류를 숨김, 원값 복귀 재표시. T-1·T-4·T-5·T-7 |
| E-2 | range 오류 뒤 한쪽 날짜 변경 | 어느 쪽이든 옛 오류 숨김, 무관 후기 수정은 유지. T-5·T-7 |
| E-3 |13월→14월·동일 값 새 객체·01→1 | 값 exact 비교, 숨김이 새 날짜 유효 판정은 아님. T-4·T-5·T-7 |
| E-4 | 부분 성공 뒤 후기4필드 편집/복귀·날짜만 편집 | 새/기존 저장 사실을 정확히 구분, 원래 날짜 오류 유지. T-2·T-3·T-7 |
| E-5 | 서버503·offline·timeout·소수/스포일러 | base 원문 보존·편집만의 쓰기0·소수 정수화0. T-3·T-6·T-7 |
| E-6 | 기준값 갱신·취소/명시 버림·재시도 | helper 불변,86/114·121/122의 저장/초안/복원 계약 유지. T-2~T-7 |

## 10. 테스트 표
모든 행을 실제 검사 또는 미실행 사유와 연결한다. 예정 후보7동선은 T-2의3폭과 T-3~T-6 각1건이며 T-7은 별도 순수/도구 검사다.
| ID | 입력·방법 | 수용 기준 |
|---|---|---|
| T-1 | 변경 전390px 기준선3건 | 옛 partial 접두어·수정 뒤 로컬 날짜 오류 잔류 재현, 무관 편집/서버 원문 유지 정상 대조·요청/저장값 구분 |
| T-2 | 후보3폭 후기200/날짜503→후기 새 편집·원값 복귀·날짜만 편집 | 정확한 두 접두어·base 유지, 편집 추가쓰기0·실제 저장값 유지·초점/가로 넘침 정상·dirty/이탈 보호 유지 |
| T-3 |390px 부분 성공 뒤 새 후기 입력→명시 재시도 | 새 초안을 저장하지 않았다는 안내, 실제 재시도는 새 후기→날짜 순서·같은 대상·최종 값/새로고침 복원 |
| T-4 |390px 마지막 본 시기 월/일 오류 | 후기/처음 날짜 수정은 유지, 관련 수정은 옛 문구만 숨김. 명시 제출 시 다음 오류 검증·쓰기0, 원값 복귀 재표시 |
| T-5 |390px 처음 날짜·순서 오류 | first/last/range별 관련 범위·raw 비교, 무관 편집 유지·새 실시간 유효 판정0·저장 전 쓰기0 |
| T-6 |390px 후기503 원문→날짜/후기 편집 | 원문 유지·후기1/날짜0·편집 추가쓰기0, 기존 초안/재시도·121/122 경계 보존 |
| T-7 | 순수8개·기존 dirty/이탈·관련 guard/타입/린트·격리 export | scope/raw·후기4필드·원복·offline/timeout 원문·입력/snapshot 불변, 제품 비대상/기존 저장 분기 보존 |
합성 timeout은93 메시지의 표시 보존 검사이며 실제15초 abort나 서버 커밋을 증명하지 않는다. 각 명시 저장·실패/성공·재시도 수, 고유 동선과 단일 실행/재검증을 구분한다.

## 11. 변경 파일 목록
총7파일: 제품 `src/components/content/ContentReviewEditor.tsx`·`src/utils/reviewSubmitFeedback.ts`, 테스트 `src/utils/reviewSubmitFeedback.test.ts`, QA `scripts/qa/reviewErrorEditJourney.cjs`, 문서 본 명세·`docs/README.md`·`docs/development_next_steps.md`.

## 12. 범위 밖
날짜 검증/저장/삭제/계정 정책·공용 dirty·서비스/SQL·다른 화면 오류·새 저장소·UI 재설계는 바꾸지 않는다. 원본 비대상 변경·인덱스·기존 서버를 보존한다. 운영/실기기/AT 검증을 웹 합성 결과로 대체하지 않는다.

## 13. 실제 결과·미검증
실제 기준선3건을 관찰했다.①후기200/날짜503 뒤 새9점·새 후기/소감·flag true에도 기존 저장 접두어가 남았고 저장값은8점·이전 문구/false였다. 편집 추가쓰기0이었다.②마지막13월/32일 오류에서 무관 후기 편집 시 문구 유지가 정상이었으나 월07 수정 뒤 옛 월 오류, 재제출의 일 오류 뒤 일08 수정에도 옛 일 오류가 남았다.③후기503 한글 서버 원문은 날짜 편집 뒤 정상 유지됐고 후기1/날짜0·저장값도 보존됐다.
원본 editor·신규 helper/test3파일을 드리프트 확인 후 반영했다. 최종 격리 export의 **단일 실행7/7 동선 통과**다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 기준선3/3 관찰. 두 표시 결함과 서버 원문 유지 정상 경로를 분리 |
| T-2 |320/390/1440px 새 후기4필드 편집은 미저장 문구, 정확한 원복은 기존 저장 문구로 전환. 날짜만 편집은 서버 원문/저장 안내 유지. 입력 추가쓰기0·실제 저장값 유지·초점/이탈 취소·문구/저장 버튼 스크롤 접근·가로 넘침0. 명시 버림 reload는 저장값, 명시 저장 뒤 새로고침은 성공값 복원 |
| T-3 | 새 별점/후기/소감/flag를 유지한 명시 재시도에서 새 후기→날짜 저장·같은 대상의 최종 새 값/새로고침 복원 |
| T-4 | last 오류는 후기/first 편집으로 사라지지 않음. 관련raw 수정은 숨김·원값복귀 재표시.14월도 다음 명시 제출에서 차단(API0),07월 뒤 일 검증·08일 수정·정상 명시 저장 구분 |
| T-5 | first 오류는 last 편집으로 유지, range는 두 날짜 의존 범위로 처리. raw 관련 수정/원복·재제출 검증·저장 전 추가쓰기0 |
| T-6 | 한글 서버 오류는 후기/날짜 편집 중 유지·새 초안 보존, 성공 재시도 뒤만 해소. 과거 성공을 새 입력 성공으로 표시하지 않음 |
| T-7 | 순수8/8 및 관련71건·typecheck·lint·격리 export 종료0. 기존 EpisodeProgressCard:71 경고1. 기존 검증·데이터/쓰기·dirty/잠금·121/122 및 비대상 바이트 보존 |

고유7동선의 후기POST9(성공8·합성실패1), 날짜PATCH11(성공7·합성실패4)다. 각기 독립된 명시 저장·실패/재시도를 합친 수이며 입력 편집만의 추가쓰기0이다. timeout 문구를 담은 합성응답2회는 실제15초 abort가 아니다. fixture/페이지/수화/비허용 외부 요청·삭제/핀/관계 쓰기0, UI 전후 제품 소스·정적80파일 불변이다. 합성 저장값/행 ID 관찰은 실제 DB/RLS 증명이 아니다.

격리554소스와 원본 일치·합성 URL/새 문구·과거 loopback 주소 부재를 확인했다. 이번 편집기의 오류 관련 변경만 제거하면 시작 원문과 같으며 기존 `reviewDraft`·검증·서비스·121/122 쓰기 분기는 그대로다. 전체 앱 테스트는 사용자 지시에 따라 반복하지 않았다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-error123-gghlorld/evidence`의 baseline·candidate·ui-summary.json·product-source.json·verification.json·최종 범위 기록. 임시 폴더는 영구 보존물이 아니다.

실제15초 abort·DB/Auth/JWT/RLS·운영 저장·iOS/Android·Safari·OS 키보드·VoiceOver/TalkBack은 미검증이다. Mac GUI·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 ‘빈 감상 입력’ 안내 뒤 내용을 채웠을 때 문구가 현재 상태를 따르는지다. 해당 persistent 분기는 이번 범위에서 유지했으며 실제 화면은 아직 확인하지 않았다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
오류 발생 당시 사실과 현재 입력을 구분하는 표시 정정만 한다. `docs/00_ui_style_rules.md`, AGENTS.md, 본문 D/E/T 전부와86·92·93·114·121·122 관련 절,11장의 제품/테스트 및 기존 저장 흐름을 먼저 읽는다. UI 공통 지침은 복제하지 않고 따른다.
### 시작·STEP·불변 조건
1. `pwd`, `git rev-parse --show-toplevel`, `git status --short`·HEAD/인덱스/기존 해시·하위 지침을 확인하고 사용자 변경/기존 서버를 보존한다.
2. 같은 소스의 T-1 근거를 재사용하거나 실제 진입점에서 재현한다. 두 결함과 정상 서버 오류 유지 대조를 구분한다.
3. D-1~D-3 모델·snapshot·render helper만 적용한다. 기존 검증/쓰기/dirty·121/122를 변경하지 않는다. 원본 반영 전 격리 실험·드리프트를 확인한다.
4. 별도 합성 export·loopback/headless에서 T-2~T-7을 검사한다. 실제 키/`.env`를 복사하지 않고 관련 없는 서버/화면을 이용하지 않는다. fixture 오류·제품 결함과 재검증을 구분한다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/reviewSubmitFeedback.test.ts src/utils/reviewDraft.test.ts src/utils/watchDateInput.test.ts src/utils/reviewBrowserTraversalGuard.test.ts src/utils/saveDeadline.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/reviewErrorEditJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/reviewErrorEditJourney.cjs
git diff --check
```
QA에는 실제 baseline/candidate 선택·합성 export·동일 후보 rewrite·분리 증거 경로·설치 Playwright/Chromium을 지정한다. `npm run build`는 `.env` 없는 격리 복사본·합성 설정에서만 실행한다. 일반 `npm test`/typecheck/lint와 선택 검사·기존 결과 재사용을 구분하며 같은 변경의 전체 검사를 무의미하게 반복하지 않는다.
### DEFINITION OF DONE
- [ ] T-1~T-7의 실제 결과/미실행·값·쓰기·초안·문구가 연결되고 관련/무관 편집과 정상 대조를 구분했다.
- [ ] 표시는 새 입력을 저장/검증 성공으로 오해시키지 않으며93 원문·121/122·dirty/이탈·snapshot 불변을 보존했다.
- [ ] 지정7파일·비대상 해시·표적 검사/격리 export를 확인했고 UI-13.2 토큰/`Alert` 위반은 추가 diff에서0, 웹/iOS/Android 확인 표와 미검증을 보고했다.
### 허용 파일 / 보고 / 금지
허용은11장의7파일이다. 보고 순서는①변경/원본 반영·보존②baseline3건과 T별 결과③명령/건수/종료/재사용/증거④합성 저장/실패/편집·snapshot 범위⑤플랫폼별 미검증·D-N 충돌/남은 작업이다. 다음 후보는 실제 확인 뒤 결정한다.
금지: 오류 전체 삭제·새 실시간 검증/자동 쓰기·정책/범위 밖 정리·기대값 완화·실데이터/외부 API·운영/원격/배포 상태·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포·migration·계정/신뢰/전역 설정 변경. 순수 테스트는 RN/Expo/Supabase runtime을 import하지 않는다.
