# 121. 감상 전체 비움 뒤 날짜 저장 안내 정정

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~120 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [감상 초안](86_review_draft_leave_guard_fixes_spec.md), [날짜 저장](92_watch_date_default_save_fixes_spec.md), [저장 제한시간](93_save_request_deadline_fixes_spec.md), [이탈 보호](114_review_browser_traversal_guard_fixes_spec.md), [120의 다음 후보](120_rating_input_accessibility_labels_fixes_spec.md).

## 1. 문제 정의
기존 별점·한줄 후기·소감을 모두 비우고 본 시기만 변경해 저장하면, 코드는 날짜만 저장하고 기존 감상은 유지한다. 그러나 공통 성공 안내는 ‘내 감상을 저장했어요.’여서 감상까지 지워졌다고 오해할 수 있다. 합성 후기 입력 화면390px에서 두 기준선으로 확인한 안내 문제다.

## 2. 근본 원인
수정 전 `ContentReviewEditor.tsx:172~211`은 `hasReviewInput=false`이면 리뷰 저장을 건너뛰고, 날짜가 바뀌었으면 날짜만 저장한 뒤 인자 없는 `onSaved()`를 호출한다. 유일한 부모 `app/content/[id].tsx:430`은 저장 범위와 무관하게 같은 토스트를 표시한다. 입력 전체 비움+날짜 동일은 기존대로 오류·쓰기0이다.

## 3. 재현 시나리오
1. 합성 계정의 라이브러리에서 기존 감상과 본 시기가 있는 작품 상세를 연다.
2. 별점·한줄 후기·소감을 모두 비우고 날짜를 그대로 둔 저장과, 날짜만 바꾼 저장을 각각 확인한다.
3. 요청·응답·성공 안내·빈 초안의 dirty/이탈 확인·새로고침 후 기존 감상을 대조한다. 기존 저장값을 확인했다고 삭제 성공으로 추정하지 않는다.

## 4. 설계 결정
### D-1. 실제 저장 결과를 나타내는 boolean만 전달한다
`onSaved(result: { existingReviewRetained: boolean }): void`로 바꾼다. 이번 제출에서 리뷰를 쓰지 않았고 조회된 기존 리뷰의 rating이 non-null이거나 trim한 한줄 후기/소감이 존재할 때만 true다. 삭제나 새 데이터 정책을 도입하지 않는다.
### D-2. 부모의 성공 문구만 조건부로 구체화한다
true이면 ‘본 시기만 저장했어요. 기존 별점과 후기는 그대로 남아 있어요.’, false이면 기존 ‘내 감상을 저장했어요.’를 사용한다. 개인정보·감상 원문은 callback/토스트에 넣지 않는다.
### D-3. 쓰기·초안·이탈 정책을 유지한다
86 D-1~D-4의 기준값/rebase/부분 성공,92 D-1의 날짜 판정·기본값,93 D-1~D-3의 제한시간/불확실 결과,114 D-1~D-4의 이탈 보호를 바꾸지 않는다. 이 후속 정정은 성공 안내만 다룬다. 날짜 저장 실패 시 성공 callback을 호출하지 않는다.
> D-1~D-3을 바꿔야 하면 구현하지 말고 근거를 보고한다.

## 5. 기각한 대안
전체 비움 자동 삭제·빈 리뷰 upsert·새 삭제 버튼·날짜 저장 차단은 기존 데이터 정책과 쓰기를 바꾼다. 성공 안내에 맞추려고 빈 감상 초안을 초기화하거나 dirty를 해제하는 것도 기각한다.

## 6. 계약
기존 `hasReviewInput`·`hasWatchDateChange`·저장 순서를 유지한다. `existingReviewRetained = !hasReviewInput && (조회된 rating != null || trim한 기존 한줄 후기 존재 || trim한 기존 소감 존재)`로 이번 제출의 결과를 계산한다. 조회된 리뷰 없음/실제 내용 없음이면 false다. 리뷰를 저장한 경우도 false다. 기존 성공 경로에서만 boolean을 전달하며 API payload·요청 수는 바뀌지 않는다.

## 7. 데이터 모델 / SQL
변경 없음. review service/hook/validation·RLS·RPC·migration을 변경하지 않는다. 현재 명시적 후기 삭제 UI/service는 없으며 라이브러리 삭제는 `user_library_items` 삭제로 별점·후기 삭제와 별개다.

## 8. 화면 명세
토스트 문구 외 표시·버튼·색·레이아웃·접근성·저장 오류 안내를 유지한다. 날짜만 저장한 뒤에도 지워 둔 감상 초안은 dirty이며 기존 이탈 확인이 유지된다. 새로고침은 저장된 기존 감상을 다시 표시한다. 이 동작을 새 자동 복구/삭제 기능으로 설명하지 않는다.

## 9. 엣지 케이스
| ID | 상황 | 기대·대응 |
|---|---|---|
| E-1 | 기존 감상 전체 비움·날짜 동일/변경 | 동일은 기존 오류0쓰기, 변경은 날짜만1회·정확한 안내. T-1·T-2 |
| E-2 | 빈 초안의 이탈 취소/명시 버림·새로고침 | 취소는 초안, 버림/재진입은 저장값; dirty를 임의 해제하지 않음. T-2·T-6 |
| E-3 | 조회된 리뷰 없음 또는 실제 내용 없음·날짜만 변경 | false·기존 안내·날짜만 저장, 잘못된 기존 감상 경고 없음. T-3 |
| E-4 | 일부 감상 내용은 남겨 저장 | 기존 리뷰 저장·false·기존 안내, 부분 필드 비움도 기존대로 반영. T-4 |
| E-5 | 날짜503/시간초과·재시도 | 실패 성공안내0·초안 유지·결과 불확실 문구 보존, 성공 뒤 정확한 안내. T-5 |
| E-6 | 새 날짜/후기·스포일러·기존 소수 점수 | 추정/정수화/원문 노출0, pending·중복 저장 잠금 유지. T-3~T-6·비대상 바이트 대조 |

## 10. 테스트 표
모든 행을 실제 결과 또는 미실행 이유와 연결한다. UI는 합성 HTTP 응답·headless Chromium이며 실제 DB 저장 증명이 아니다.
| ID | 입력·방법 | 수용 기준 |
|---|---|---|
| T-1 | 수정 전390px 기준선2건: 기존 감상 전체 비움, 날짜 동일/변경 | 동일은 오류·쓰기0; 변경은 review0/date1·기존 공통 성공 안내·기존 감상 유지 확인 |
| T-2 | 후보320×640·390×844·1440×900, 전체 비움+날짜 저장 | true의 정확한 문구·review0/date1, 빈 초안/이탈 경고 유지, 새로고침 후 기존 감상·날짜 복원, 가로 넘침0 |
| T-3 | 최초 감상 없음·내용 없는 기존 리뷰, 날짜만 저장 | false·기존 문구·review0/date1, 기존 감상 유지 안내 없음 |
| T-4 | 일부 필드 비움·나머지 감상 유지 후 저장 | review1·false·기존 문구, null/trim·소수 점수 등 기존 값·저장/복원 유지 |
| T-5 | 전체 비움+날짜 변경,503→명시 재시도 | 실패 시 성공안내0·쓰기 대상/초안 보존, 성공 후 정확한 문구·추가 review 쓰기0; 시간초과는 소스/기존93 근거와 구분 |
| T-6 | 이탈 취소·명시 버림·정상 후기 저장 및 기존 보호 | 취소는 초안·쓰기0, 버림은 저장값, 정상 저장은 기존 안내; pending/dirty/실패 경로 비대상 diff·표적 guard·타입/린트·격리 export |

## 11. 변경 파일 목록
제품은 `src/components/content/ContentReviewEditor.tsx`의 결과 전달과 `app/content/[id].tsx`의 유일한 callback 문구만 변경한다. 신규 `scripts/qa/reviewEmptySaveJourney.cjs`와 본 명세·목차·작업 기록을 연결한다.

## 12. 범위 밖
삭제 API/버튼·저장 차단·자동 저장/복구·dirty 해제·스키마·SQL/RLS·서비스·Query·라이브러리 삭제 범위를 바꾸지 않는다. 원본 비대상 변경·Git 인덱스·기존 서버와 사용자 화면을 보존한다. 실기기/AT·운영/원격·GUI·외부 API 접근은 금지한다.

## 13. 실제 결과·미검증
기준선390px 2/2 관찰 통과: 전체 비움+날짜 동일은 기존 오류·쓰기0·초안 유지, 전체 비움+날짜 변경은 review0/date1·공통 성공 안내·빈 초안 유지였다. 두 경로의 명시적 합성 초안 버림·새로고침 후 기존7점/후기/소감은 복원됐고, 날짜는 실제로 저장한 후자만 갱신됐다. 감상 삭제 버튼0·목록 삭제 버튼1이며 목록 삭제는 누르지 않았다.

두 제품 파일에 결과 boolean과 조건부 문구만 로컬 반영했다. 최초 후보 **7/7** 통과 뒤 T-2의 실제 reload 검사를 보강해 해당3폭 **3/3**을 추가 확인했다. 최종 QA 파일의 단일 전체7건 재실행은 하지 않았으며 고유7동선과 보강3실행을 구분한다. 같은 제품 소스와 export80파일에서 검사했다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 수정 전2건 재현, 전체 비움이 삭제가 아님과 날짜만 저장되는 경로 확인 |
| T-2 |320/390/1440px 정확한 새 안내·웹 AX alert·가로 넘침0. review0/date1, 이탈 취소는 공백 초안 유지, 명시 버림→재진입→실제 새로고침은 기존 감상+새 날짜 복원·추가쓰기0 |
| T-3 | 감상 없음/전부null인 기존 행 각각1건. 날짜만 저장·기존 일반 안내, 기존 감상 유지 문구를 잘못 표시하지 않음·새로고침 복원 |
| T-4 |4.5점을 남기고 후기·소감만 공백으로 저장1건. review POST1·문자 필드null·4.5 그대로·기존 일반 안내·새로고침 복원, 날짜쓰기0 |
| T-5 | 날짜503→명시 재시도200 1건. 실패 때 성공 안내0·날짜/공백 초안 유지, 기존 감상/원래 날짜 보존. 성공 뒤만 새 안내·같은libraryItem에 날짜 저장·review쓰기0 |
| T-6 | T-2의 취소/버림 및 T-4의 정상 저장과 관련 순수/보호/ARIA/문서51건·typecheck·lint·격리 export 종료0. 기존 EpisodeProgressCard:71 경고1 유지 |

고유7동선 기준 후기POST1(성공1), 날짜PATCH7(성공6·의도한503 1)이며 삭제·핀·추가 관계 쓰기0이다. 새로고침 보강3건은 독립 fixture의 날짜PATCH각1회이며 고유 집계에 중복하지 않는다. fixture/페이지/수화/비허용 외부 요청0, UI 전후 제품 소스·export80파일 불변이다. 일반화된 낭독기 동작이나 실제 DB 저장으로 표현하지 않는다.

제품의 이번 차이만 제거하면 편집기는 시작 해시, 부모는 HEAD 바이트와 같다. 서비스·검증·Query·계정·이탈·저장 순서·오류·잠금 경로는 변경하지 않았다. 격리 소스552파일이 원본과 일치하고 최종 build의 합성 URL/새 문구를 확인했다. 제품 복사 전 잘못 실행된 사전 export는 검증 후보로 세지 않고 별도 로그로 보존했다. 전체 앱 테스트는 사용자 지시에 따라 반복하지 않았다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-review121-2p8352ar/evidence`의 baseline·candidate·candidate-refresh·product-source.json·verification.json·최종 범위 기록. 임시 증거 폴더는 영구 보존물이 아니다.

시간초과15초·장시간 pending의 모든 입력 조합은 새 UI 실행 없이 기존93의 구현/검사 근거와 원문 보존으로 구분했다. 후기만 명시 삭제하는 경로는 현재 없으며 이번에 추가하지 않았다. 다음 독립 후보는 감상과 날짜를 함께 저장할 때 한쪽만 성공한 결과의 안내다. 이번에는 재현하지 않은 후보이며 삭제 정책과 섞지 않는다.
웹 AX/모의 저장은 실제 VoiceOver/TalkBack·iOS/Android·Safari·OS 키보드·Supabase/Auth/JWT/RLS·운영 저장 검증이 아니다. 웹은 T-1~T-6, iOS/Android 세로·AT는 이번 환경에서 미실행과 이유를 별도로 보고한다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
감상과 날짜의 기존 정책을 보존하며 실제 저장 범위에 맞는 성공 안내만 정정한다. 먼저 `docs/00_ui_style_rules.md`, `AGENTS.md`, 본문 D/E/T 전부와86·92·93·114·120의 관련 절, 두 제품 파일·기존 서비스/validation을 읽는다. UI 규칙은 복제하지 않고 따른다.
### 시작·불변 조건·STEP
1. `pwd`, `git rev-parse --show-toplevel`, `git status --short`·HEAD/인덱스/관련 해시와 하위 지침을 확인한다. 원본 비대상 변경·기존 서버를 보존한다.
2. 같은 소스의 기준선2건을 실제 앱 진입점에서 확인한다. 정상이라면 억지로 고치지 않는다. 실제 오해가 확인되면 D-1 boolean과 D-2 문구만 적용하며 D-3 분기는 바꾸지 않는다.
3. 별도 합성 export·설정과 headless/loopback QA로 T-2~T-6을 검사한다. 원본 `.env`·실제 키·운영 데이터는 복사하지 않는다. QA 신규 경로는11장 이름을 사용하고 baseline/candidate 모드와 증거 경로를 명시한다.
4. `scenenote-verify`로 영향 범위 검사·타입·린트를 실행하고 관련 diff/비대상 해시를 확인한다. 같은 제품의 통과한 기존 검사·전체 앱 테스트는 무의미하게 반복하지 않는다. 미실행 이유를 남긴다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/reviewDraft.test.ts src/utils/reviewBrowserTraversalGuard.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/reviewEmptySaveJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/reviewEmptySaveJourney.cjs
git diff --check
```
QA 실행 전 신규 QA가 정의한 baseline/candidate·합성 export·동일 후보 rewrite·분리 증거 경로·설치 Playwright/Chromium을 지정한다. export의 `npm run build`는 `.env` 없는 격리 복사본·합성 설정에서만 실행하고 실제 산출물의 URL을 확인한다. 일반 `npm test`/typecheck/lint와 이번 선택 검사·재사용 근거를 구분해 보고한다.
### DEFINITION OF DONE
- [ ] 기준선과 T-1~T-6 결과/미실행이 연결됐고 제품 변경은 두 파일의 결과 전달·문구뿐이다.
- [ ] 날짜/리뷰 쓰기·값·dirty·취소/오류·기존 저장/복원 계약을 보존했다.
- [ ] 표적 검사·타입/린트·격리 export·경로/diff/해시를 확인하고 UI-13.2 토큰·`Alert` 위반은 의도한 추가 diff에서0이다.
- [ ] 웹·iOS·Android 수동 확인 표를 보고했고 실기기/AT/운영 미검증과 원본/인덱스/서버 보존을 명시했다.
### 허용 파일 / 보고 / 금지사항
허용 파일은11장의 제품2·신규 QA·본 명세·`docs/README.md`·`docs/development_next_steps.md`뿐이다.
보고 순서: ① 변경/적용·비대상 보존 ② 기준선2건과 T별 실제 결과 ③ 명령·검사 수/종료·재사용·증거 경로 ④ 합성 쓰기/조회·실패/재시도·초안 ⑤ 플랫폼별 미검증·D-N 충돌·남은 정책 결정. 복붙 재개 프롬프트는 본 명세14장을 가리킨다.
금지: 삭제/저장/dirty 정책 변경·범위 밖 리팩터링·기대값 완화·실데이터/외부 API·운영/원격/배포 상태·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포·migration·계정/신뢰/전역 설정 변경. 순수 테스트는 RN/Expo/Supabase 런타임을 import하지 않는다.
