# 124. 직접 등록 작품 진도 재조회 정정

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~123 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [필드별 초안 보존](86_review_draft_leave_guard_fixes_spec.md), [비공개 직접 등록](117_private_manual_content_registration_spec.md), [저장 제한시간](93_save_request_deadline_fixes_spec.md).

## 1. 문제 정의
직접 등록 작품 상세는 재조회된 서버 진도와 편집기 상태가 달라질 수 있다. 초기3회차 뒤 같은 화면에서 새 GET이7회차를 반환해도 입력3이 남아, 상태만 바꾼 명시 저장이 최신7을3으로 덮는 문제를 합성 실제 화면 기준선에서 확인했다. 작성 중인 회차 초안은 재조회로 지워지면 안 된다.

## 2. 근본 원인
`ManualContentDetailScreen`은 `owner:id` key로 같은 상세 편집기를 유지한다. `ManualContentEditor`는 item.status/count를 useState 초기값으로만 쓰고 후속 prop 재조회에 동기화하지 않는다. 서비스는 상태·회차를 함께 PATCH한다. 단순 prop 덮어쓰기는 dirty 입력을 잃고, 늦은 GET이 성공 ACK를 덮으면 기준값도 역행할 수 있다.

## 3. 재현 시나리오
1. 합성 계정의 직접 등록 작품 상세에서 상태·누적3회차를 확인한다. fixture 서버 값만7로 바꾼다.
2. 설치 Playwright Clock으로 브라우저 시간을31초 진행하고 합성 document visibilitychange로 실제 stale Query 재조회를 유발한다. 같은 편집기를 유지한 GET7·입력값·추가쓰기0을 확인한다.
3. 상태만 변경해 명시 저장한 PATCH의 회차와 최종 값을 대조한다. 별도 dirty 회차5에서 같은 재조회를 해 초안 보존도 대조한다. 가상 시간/visibility는 실제31초 경과·OS 창 초점·실기기 검증이 아니다.

## 4. 설계 결정
### D-1. 같은 기록의 필드별 원문 초안을 rebase한다
상태/회차 sourceSnapshot을 memo하고 draft 객체·baselineRef/sourceRef를 관리한다. busy 동안 적용을 보류한 source는 busy 종료 후86식 두 단계로 처리한다. 먼저 source와 이전 source/현재 기준값으로 다음 기준값을 계산하고, 이어 현재 draft에서 이전 기준값과 같은 필드만 다음 기준값으로 바꾼다. dirty 필드는 exact 원문을 보존한다. 같은 값 새 객체는 불필요한 dirty를 만들지 않는다.
### D-2. 저장 성공 ACK와 같은 계정·ID 조회 경계를 보호한다
성공 응답 snapshot을 즉시 baselineRef·draft·baseline에 반영한다. update hook onSuccess는 isCurrent 확인→같은 owner:id detail query만 exact cancelQueries await→isCurrent 재확인→ACK row setQueryData→기존 list invalidate 순서다. 이 취소는 늦은 기존 GET이 ACK cache를 덮지 않도록 하는 필수 의존이다. 다른 ID/계정/목록 Query를 광범위하게 취소하지 않는다.
### D-3.117 정책과 명시 쓰기를 보존한다
본인 비공개 기록·계정별 재마운트·중복 보호·누적 회차·NULL/0 구분·0~9999 정수 검증·실패 초안·동기 잠금·이탈 보호를 유지한다. 재조회/rebase는 새 읽기·쓰기나 자동 저장/재시도를 만들지 않는다.117 D-3의 오타 삭제 후 재등록 및§6/SQL의 status/count만 UPDATE 허용 정책과 제목 정정은 명시적으로 충돌하므로, 사용자가 허용한 다른 흐름으로 본 과제를 진행하며 rename/권한/migration을 추가하지 않는다.
이번 정정은 확인한 source와 초안·ACK 동기화에 한정하며 서버 CAS·다중 사용자/기기 동시 편집 충돌 해결이 아니다. D-1~D-3 변경이 필요하면 멈추고 보고한다.

## 5. 기각한 대안
매 prop마다 전체 폼 초기화·dirty 중 모든 source 무시·item 객체 key로 강제 재마운트·제목 수정·조회/저장 자동 반복·SQL 버전 칼럼/낙관적 잠금은 범위 밖이다. 동일한 오래된 source와 새 source를 구분하지 않는 기준값 덮어쓰기도 기각한다.

## 6. 계약
`ManualProgressDraft={status:ManualWatchStatus,count:string}`. `createManualProgressSnapshot(item:Pick<ManualContent,'status'|'watched_episode_count'>):ManualProgressDraft`는 NULL→빈 문자열,0→'0',정수→String이다. `rebaseManualProgressDraft(current,previousBaseline,nextBaseline)`는 각 필드가 이전 기준값과 exact 같으면 다음 기준값, 다르면 현재 값을 반환하며 입력을 변경하지 않는다.
두 단계는 `nextBaseline=rebase(sourceSnapshot,previousSource,baselineRef.current)`, `nextDraft=rebase(currentDraft,previousBaseline,nextBaseline)`다. 저장 성공은 서버 ACK로 기준값을 확정한다. `003`·공백·미완성/invalid 입력은 명시 저장 전 보존하며 기존 파서와 저장 응답만 정상화한다. owner:id가 다르면 기존 새 화면/Query 경계를 사용한다.

## 7. 데이터 모델 / SQL
변경 없음. 기존 `user_manual_contents`의 상태·누적 회차만 다룬다. 서비스 payload·RLS/컬럼 권한·117 migration 바이트를 보존하고 기존 SQL/RLS 검증 근거를 재사용한다. 운영 migration·실제 DB 적용 여부는 조회하지 않으며 운영 동작으로 주장하지 않는다.

## 8. 화면 명세
기존 상세의 상태 버튼·누적 회차·저장/취소·목록 복귀와 스타일을 유지한다. 깨끗한 필드만 새 조회 값으로 바뀌고 dirty 원문과 초점은 유지한다.320×640·390×844·1440×900 CSS px의 합성 headless Chromium과 iOS/Android 세로·AT 미실행을 구분해 보고한다.

## 9. 엣지 케이스
| ID | 상황 | 기대·테스트 연결 |
|---|---|---|
| E-1 | 깨끗한3→실제 GET7→상태만 저장 | 입력/기준값7, PATCH7·의도한 상태1회, 재조회 자동쓰기0. T-1·T-2 |
| E-2 | 상태 또는 회차 한쪽 dirty·raw003/invalid | dirty 원문 유지·깨끗한 다른 필드 갱신·기존 검증 유지. T-1·T-3·T-7 |
| E-3 | NULL↔0·빈 칸·같은 값 새 객체 | 의미·표시 구분, 불필요한 dirty/쓰기0. T-3·T-7 |
| E-4 | busy 중 source·ACK 뒤 늦은 GET | 성공 기준값 역행0·busy 종료 뒤 보류 source 처리·좁은 취소. T-4·T-5·T-7 |
| E-5 | 다른 ID/계정·이탈/삭제·실패 | 기존 범위·초안/guard·늦은 응답 분리 유지. T-6·T-7 및117 기존 근거 |

## 10. 테스트 표
모든 행을 실제 결과 또는 미실행 이유와 연결한다. 기준선2건·후보 UI 약8동선은 계획이며 최종 수는 실제 결과로 갱신한다.
| ID | 입력·방법 | 수용 기준 |
|---|---|---|
| T-1 | 변경 전390px clean/dirty 기준선2건 | 실제 Query stale/focus GET7 뒤 clean 입력3·상태 PATCH3 후보 재현, dirty5 보존·자동쓰기0 정상 대조 |
| T-2 | 후보3폭 clean 재조회·상태 저장·새로고침 | GET7→입력7·clean, 상태만 명시 저장1회도 회차7, 저장값/복원·가로 넘침·초점 정상 |
| T-3 | 한쪽 dirty/raw·NULL/0 재조회 | dirty 입력·깨끗한 필드·빈/0 의미·명시 저장/실패·취소/이탈 보존 |
| T-4 | 저장 pending 중 새 source→응답 성공/실패 | pending 종료 뒤 올바른 rebase, ACK 기준값/초안 보존·실패 입력 유지·추가 자동쓰기0 |
| T-5 | 같은 detail GET을 ACK 뒤 도착시키는 합성 지연 | exact 취소로 ACK cache/화면 역행0, 성공 row·회차 유지·다른 Query 보존 |
| T-6 | ID/계정 전환·늦은 응답 | 기존 key/재마운트·isCurrent 전후 재검사로 cache/탐색 혼입0. 가능한 UI와 소스/기존117 검사를 구분 |
| T-7 | 기존4+새5 순수·관련 타입/린트·격리 export·diff/해시 | snapshot·field rebase·raw·NULL/0·ACK/lagging source·입력 불변, 기존 서비스/파서/SQL 바이트 보존 |
Query 재조회는 실제 브라우저/SDK 경로를 쓰되 계정·행·HTTP·시각 진행은 합성이다. 직접 Query cache 주입을 사용자 진입점 검증으로 대신하지 않는다. 조회/명시 PATCH·의도한 실패/재시도·취소 수와 검사 환경을 분리한다.

## 11. 변경 파일 목록
총8파일: 제품 `src/components/library/ManualContentScreens.tsx`·`src/hooks/useManualContents.ts`·`src/utils/manualContent.ts`, 테스트 `src/utils/manualContent.test.ts`, QA `scripts/qa/manualProgressRefreshJourney.cjs`, 문서 본 명세·`docs/README.md`·`docs/development_next_steps.md`.

## 12. 범위 밖
제목/분류/구분 정보 정정·공개 metadata·외부 ID/시즌/회차 생성·새 API/읽기/쓰기·SQL/CAS·다른 화면 정책·UI 재설계는 다루지 않는다. 원본 비대상 변경·인덱스·기존 서버를 보존하고 실기기/AT·운영을 합성 결과로 대체하지 않는다.

## 13. 실제 결과·미검증
격리 helper/test는 기존 유틸 전체와 기존4개 테스트 바이트를 보존하고 새5개를 추가했다. Node24 선택9/9·종료0이며 NULL/0·clean3→7·한쪽 dirty/raw·ACK와 변하지 않은 lagging source의 두 단계 계약을 확인했다. 늦은 GET 취소·busy·실제 UI는 순수 검사로 증명하지 않는다.
실제 headless 기준선2/2를 확인했다. clean 초기3→가상 clock31초/document visibility→실제 detail GET7 응답 사본에도 입력3·변경 없음이 유지됐고, 상태 completed만 저장한 PATCHcount3으로 합성 서버7을3으로 덮었다. dirty5는 같은 GET7 뒤에도5를 보존했고 PATCH0으로 정상 대조했다. 실제 OS 초점·DB 결과가 아니다.
원본 Screen/hook/utility/test4파일을 드리프트 확인 후 반영했고 격리554소스와 일치를 확인했다. 최종 합성 export·관련58건·typecheck·lint 종료0이며 기존 EpisodeProgressCard:71 경고1만 있다. 전체 앱 테스트는 사용자 지시에 따라 반복하지 않았다.

후보 **고유8동선 통과**다. 최초8선택 중4건 통과했고 clean3폭의 목록 중복 DOM 선택자와 busy503의 기존 서비스 안전 문구 기대값만 보정해 해당4건을4/4 재검증했다. 제품·정적80파일은 동일하며 최종 단일8/8 실행으로 쓰지 않는다. 시작 전 SQL이 웹 소스 후보에 포함됐다는 점검 가정은 원본 migration의 시작 SHA 불변 비교로 바로잡았다. SQL은 복사/실행하지 않았고 이 준비 단계에서 브라우저도 시작하지 않았다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 기준선2/2로 GET7/입력3→PATCH3 덮어쓰기와 dirty5 유지 정상 대조 확인 |
| T-2 |320/390/1440px GET7→입력7·clean, 상태만 바꾼 PATCH도7 유지·성공1회. 목록의 같은 제목/구분 검색·새로고침·입력 초점/가로 넘침 확인. 신규 등록·기존117 등록/검색 전체를 반복하지 않음 |
| T-3 | dirty raw005는 유지하고 clean 상태만 새 값 반영, 명시 저장 뒤5로 정상화. NULL→0 clean 반영, dirty 빈 칸은 새7에도 유지하고 명시 저장은NULL·복원 |
| T-4 | PATCH pending 중 GET의 새 source는 보류,503 뒤 clean 상태는 새 값·dirty9는 유지. 수동 재시도1회 성공·새로고침 후9/완료·추가 자동쓰기0 |
| T-5 | 실제 같은 detail HTTP GET의 ERR_ABORTED 확인 뒤 ACK9 cache/입력/clean 기준값 유지. 옛 GET 응답 전달을 ACK 뒤 시도해도 역행0·새로고침9. 다른 키의 좁은 취소 범위는 소스 근거이며 기존 목록 invalidate의 취소와 혼동하지 않음 |
| T-6 | 한 ID의005 초안 이탈 취소/명시 버림→다른 기존 ID20/보고 싶음→원 ID3/보는 중 복귀, 혼입/쓰기0. 새 계정 전환 UI는 반복하지 않고117 근거·불변 owner:id key·await 전후 isCurrent로 구분 |
| T-7 | 기존 utility/4테스트 바이트+새5회귀의9/9·관련58건/타입/린트·최종 export·경로/해시/링크/추가 diff 확인 |

고유8동선 PATCH8(성공7·의도한503 1), 실제 전체12실행은 PATCH12(성공10·503 2)로 독립 fixture 재검증 수를 분리한다. 재조회/입력만의 자동쓰기·등록RPC·삭제·핀·관계 쓰기0이다. fixture/페이지/수화/비허용 외부 요청0, UI 전후 제품 소스·80파일dist 불변이다. GET/가상 시각/합성 PATCH·행 ID 관찰은 실제 DB/RLS·동시편집 충돌 해결 증명이 아니다.

이번 Screen/hook 차이를 제거하면 시작 원문과 같고 utility/기존4테스트는 기존 바이트를 prefix로 그대로 보존한다.117 제목 정정 정책·서비스 payload·SQL/RLS 권한·기록 소유권을 변경하지 않았다. SQL 원본 SHA 불변·이전117 SQL 근거만 재사용하며 운영 적용은 조회하지 않았다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-manual124-ec6ts4m9/evidence`의 baseline·candidate·candidate-corrected·ui-final-summary.json·candidate/migration-unchanged.json·product-source.json·verification.json·최종 범위 기록. 임시 폴더는 영구 보존물이 아니다.

실제 Supabase/PostgREST/Auth·운영 데이터/마이그레이션·서버 CAS·실기기/AT·OS 초점/키보드·Safari는 미검증이다. Mac GUI·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 캐시가 있는 직접 등록 상세에서 최신 조회가 실패했을 때 오래된 값임을 알 수 있는지다. 소스 후보이며 이번에는 화면에서 재현하지 않았다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
직접 등록 진도의 clean 필드만 재조회 값으로 맞추고 dirty/ACK를 보호한다. `docs/00_ui_style_rules.md`, AGENTS.md, 본문 D/E/T 전부와86·93·117 D-1~D-4/§6·기존 SQL,11장의 제품/테스트를 먼저 읽는다.117 제목 정책과 충돌하는 rename은 구현하지 않는다.
### 시작·STEP·불변 조건
1. `pwd`, `git rev-parse --show-toplevel`, `git status --short`·HEAD/인덱스/기존 해시·하위 지침을 확인한다. 사용자 변경·기존 서버를 보존한다.
2. 격리 소스의 실제 화면에서 T-1 두 경로를 구분한다. 같은 소스의 기존 근거는 재사용하고 dirty 보존 정상 동작을 결함으로 바꾸지 않는다.
3. D-1 helper/두 단계 rebase와 D-2 ACK/query 취소를 함께 적용한다. pending·owner/ID·서비스 payload·117의 NULL/0·명시 저장/취소를 보존한다. 기준선 확인과 드리프트 점검 후 대상만 원본 반영한다.
4. 합성 설정의 별도 export·loopback/headless로 T-2~T-7을 확인한다. 실제 키/`.env`를 복사하지 않는다. 준비 오류/제품 결함과 단일 실행/재검증을 구분한다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/manualContent.test.ts src/utils/reviewBrowserTraversalGuard.test.ts src/utils/saveDeadline.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/manualProgressRefreshJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/manualProgressRefreshJourney.cjs
git diff --check
```
QA에는 실제 baseline/candidate 선택·합성 export·후보 rewrite·분리 증거 경로·설치 Playwright/Chromium을 지정한다. `npm run build`는 `.env` 없는 격리 복사본·합성 설정에서만 실행한다. 일반 `npm test`/typecheck/lint와 선택 검사·기존 결과/SQL 근거 재사용을 구분하며 같은 변경의 전체 검사를 무의미하게 반복하지 않는다.
### DEFINITION OF DONE
- [ ] T-1~T-7 실제 결과/미실행·조회/쓰기·값·대상·source/ACK 순서를 명시했다.
- [ ] clean/dirty/raw·NULL/0·busy/ACK·owner/ID·기존 초안/이탈/실패 정책을 유지하고 제목·서비스/SQL을 바꾸지 않았다.
- [ ] 지정8파일·비대상/인덱스 보존·표적 검사/격리 export를 확인했다. UI-13.2 토큰/`Alert` 위반은 추가 diff에서0이며 웹/iOS/Android 확인 표와 미검증을 보고했다.
### 허용 파일 / 보고 / 금지
허용은11장의8파일이다. 보고 순서는①변경/원본 반영·보존②기준선2와 T별 결과③명령/건수/종료/재사용/증거④합성 stale/focus·GET/PATCH·busy/ACK 범위⑤플랫폼별 미검증·D-N 충돌/남은 작업이다.
금지: rename/권한/서버 CAS·자동 쓰기/재시도·광범위 Query 취소·기대값 완화·범위 밖 정리·실데이터/외부 API·운영/원격/배포 상태·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포·migration·계정/신뢰/전역 설정 변경. 순수 테스트는 RN/Expo/Supabase runtime을 import하지 않는다.
