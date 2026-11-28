# 125. 직접 등록 상세의 캐시 재조회 실패 복구

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~124 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [비공개 직접 등록](117_private_manual_content_registration_spec.md), [진도 재조회](124_manual_progress_refresh_fixes_spec.md).

## 1. 문제 정의
캐시가 있는 직접 등록 작품 상세에서 최신 GET이 실패해도 편집기만 표시되어, 마지막으로 조회한 값인지 최신 확인된 값인지 알기 어렵다. 화면 내 수동 재시도도 없다. 기존 캐시·dirty005·초점 보존과 캐시 없는 최초 실패 재시도는 정상이며 유지해야 한다.

## 2. 근본 원인
`ManualContentDetailScreen`은 오류이면서 data가 없을 때만 ErrorState를 렌더한다. data가 있으면 `detail.isRefetchError`와 무관하게 같은 Editor를 표시한다.124의 rebase는 입력/ACK를 보호하지만 최신 조회의 실패 여부를 알리는 UI는 아니다.

## 3. 재현 시나리오
1. 합성 계정·내부 UUID의 상세에서 GET200·누적3을 읽는다. 가상31초/document visibilitychange로 실제 Query 재조회를 유발해503을 반환한다.
2. clean 입력3은 유지되나 경고/수동 재시도가 없음을 확인한다. 별도 dirty005에서도 초점·입력·쓰기0은 정상이나 경고/재시도가 없음을 확인한다.
3. 캐시 없는 첫503은 기존 ErrorState ‘다시 시도’→GET200·입력3으로 복구되는 정상 대조다. 가상 시간/visibility는 OS 창 초점이나 실제31초 대기가 아니다.

## 4. 설계 결정
### D-1. 캐시 실패 사실과 현재 입력 보존만 알린다
부모는 같은 owner:id Editor key를 유지하며 `refreshFailed=detail.isRefetchError`, `refreshing=detail.isFetching`, `onRefresh=()=>void detail.refetch({cancelRefetch:false})`를 전달한다. 메타 note 뒤의 `styles.section` View에 aria-busy를 주고 실패 때만 polite 경고를 표시한다. 문구는 ‘최신 기록을 불러오지 못했어요. 이전에 불러온 값과 작성 중인 입력을 유지하고 있어요.’다. 표시 중인 dirty 값을 모두 저장된 값이라고 설명하지 않는다.
### D-2. 동일한 수동 재조회 Action을 항상 유지한다
실패 여부와 무관하게 같은 Action을 유지한다. 이름은 ‘최신 기록 다시 불러오기’, fetching 중에는 ‘최신 기록 불러오는 중’이다. 읽는 중 native disabled는 초점을 BODY로 빼므로 사용하지 않는다. 수동 화면 내부 Action의 optional `loading`으로 버튼 aria-busy를 전달하고 loading label·handler의 refreshing guard·cancelRefetch:false로 GET 중복을 막는다. 저장/삭제 busy는 native disabled, 동기 lock.current guard를 유지한다. 다른 Action은 loading 미지정(undefined)으로 기존 동작이다. 자동 재시도·저장·강제 초점 이동이나 복원 effect는 추가하지 않는다.
### D-3.124와117의 데이터·화면 경계를 유지한다
124 필드별 rebase·ACK/늦은 GET 보호·owner:id key·계정 경계·명시 쓰기·pending/이탈 보호를 그대로 사용한다. 초기 무캐시 오류·정상 null의 EmptyState·인증/권한·서비스/Query/hook·DB/스키마·동시 수정 정책은 변경하지 않는다. 성공하면 경고만 사라지고 Action은 남는다. 다른 입력으로 이동한 초점을 가져오지 않는다. D-1~D-3 변경이 필요하면 멈추고 보고한다.

## 5. 기각한 대안
캐시 삭제/Editor 재마운트·실패 중 전체 입력 잠금·저장 차단·페이지 강제 reload·실패 때만 재시도 버튼 mount·항상 오류 초기화·새 자동 요청·서버 CAS/삭제 정책 변경은 기각한다. 저장된 캐시와 작성 중인 입력의 사실을 섞지 않는다.

## 6. 계약
Editor에 `refreshFailed:boolean`, `refreshing:boolean`, `onRefresh:()=>void`만 추가한다. 재시도는 기존 상세 GET만 호출하고 쓰기0이다. 성공한 data는124의 clean 필드만 갱신하고 dirty raw/상태를 보존한다. 재실패는 캐시/초안·경고/다음 수동 재시도를 유지한다. 성공 null은 기존 없음 분기이며 네트워크 오류와 구분한다. Query networkMode=always·retry=false와 SDK GET retry(false)는 그대로다.

## 7. 데이터 모델 / SQL
변경 없음.117의 비공개 테이블·owner/ID·상태/누적 회차·NULL/0·제목 정책과 기존 migration/권한/RLS 바이트를 보존한다. 실제 DB·운영 migration 확인이나 적용은 하지 않는다.

## 8. 화면 명세
기존 메타 note와 상태 입력 사이에 작은 경고/재조회 section만 추가한다. 저장·취소·삭제·필드 스타일/초점은 유지한다.320×640·390×844·1440×900 CSS px의 합성 headless Chromium 결과와 iOS/Android 세로·AT 미실행 사유를 구분한다.

## 9. 엣지 케이스
| ID | 상황 | 기대·테스트 연결 |
|---|---|---|
| E-1 | clean/dirty 캐시 뒤503 | 경고·같은 화면 재시도, 캐시/dirty005·초점/쓰기0 유지. T-1·T-2 |
| E-2 | 재시도 pending·연타·재실패/성공 | 읽는 중 label/aria-busy·동기 guard로 GET 중복0·초점 유지·경고/재시도 복구. 쓰기 busy만 disabled. T-2·T-3 |
| E-3 | clean 성공 GET7→상태만 저장 |124대로 회차7 반영·명시 PATCH7·자동쓰기0. T-5 |
| E-4 | 무캐시503·성공 null | 기존 ErrorState 재시도/EmptyState 유지, 캐시 경고와 혼동하지 않음. T-1·T-4·T-7 |
| E-5 | save/delete busy·늦은 조회·계정/ID 변경 | 수동 재조회 잠금·ACK/다른 계정 오염0·기존 이탈 보호. T-6·T-7 |
| E-6 | 오프라인·사용자 다른 입력 초점 | paused 갇힘/강제 초점 이동 없음, 기존 네트워크 정책 보존. T-2·T-3·T-7 |

## 10. 테스트 표
모든 행을 실제 결과 또는 미실행 사유와 연결한다. 후보 UI 약8~9동선은 계획이며 최종 담당자가 실제 선택/고유 동선·재검증을 기록한다.
| ID | 입력·방법 | 수용 기준 |
|---|---|---|
| T-1 | 변경 전390px 기준선3건 | clean/dirty 캐시 실패의 무안내 재현·쓰기0, noCache ErrorState 정상 재시도 대조 |
| T-2 | 후보3폭 dirty005→캐시 실패→수동 성공 | 정확한 경고·GET만 실행,005/상태/초점·124 clean 필드 유지, 성공 후 경고만 제거·Action 유지·가로 넘침0 |
| T-3 |390px hold/연타·반복 실패·키보드·오프라인 표본 | 중복 GET0·쓰기0, loading/aria-busy와 재시도 가능 상태 구분. 버튼/다른 입력의 초점 강제 이동0·서버 실패/빈 결과 구분 |
| T-4 |390px 캐시 없는 최초503→기존 다시 시도 | 기존 ErrorState 경로에서200·입력3 복원, 새로운 캐시 편집기로 대체하지 않음 |
| T-5 |390px clean 캐시 실패→수동 GET7→상태 저장/새로고침 |124 재조회7·PATCH7·같은 ID, 추가 자동쓰기0·복원 |
| T-6 | save/delete pending 재조회 guard·늦은 GET/ACK | 동기 lock/disabled로 새 수동 GET0,124 ACK·초안·기존 작업/잠금 유지 |
| T-7 | clean null·계정/ID 전환 및 관련 검사 | 기존 없음 분기·계정 key/권한 분리·늦은 응답 오염0. 가능한 UI와 소스/기존117·124 근거를 구분 |
새 pure 테스트로 구현을 복제하지 않는다. 기존 manual9·브라우저 guard10·deadline6·ARIA/docs33의 관련58건과 타입/린트·격리 export·diff/해시를 확인하고 재사용한 근거를 명시한다. 합성 HTTP/가상 시각은 실제 DB/RLS·OS 초점 검증이 아니다.

## 11. 변경 파일 목록
총5파일: `src/components/library/ManualContentScreens.tsx`, `scripts/qa/manualCachedReadJourney.cjs`, 본 명세, `docs/README.md`, `docs/development_next_steps.md`. 새 helper·스키마·기존 hook/서비스/124 유틸은 수정하지 않는다.

## 12. 범위 밖
저장/삭제/제목/계정/인증 정책·초안 저장소·API/DB·공용 오류/UI·자동 새로고침·동시편집 해결·기존 Query 설정은 바꾸지 않는다. 원본 비대상 변경·인덱스·기존 서버를 보존하고 운영/실기기/AT를 합성 결과로 대체하지 않는다.

## 13. 실제 결과·미검증
실제 기준선3/3을 관찰했다.①cache GET200·count3 뒤 가상31초/visibility의 실제503에도 입력3·clean이 유지됐지만 경고/수동 retry는 없었다.②dirty005와 초점·쓰기0도 보존됐지만 같은 안내가 없었다.③noCache503은 기존 ErrorState ‘다시 시도’→2003으로 정상 복구됐다.
원본 제품1파일을 드리프트 확인 후 반영하고 후보554소스와 일치를 확인했다. 최초 UI8건 중6통과·320/1440의 키보드 초점2건 실패였다. 추가 진단2건에서도 Enter 전 BUTTON→로딩 직후 BODY→성공 후 BODY이며 같은 버튼 DOM이 유지됨을 확인했다. 설치 RN-web은 button role을 native BUTTON으로 만들고 disabled 전환으로 초점을 잃었다.

D-2대로 읽는 중에는 aria-busy/label/guard로 처리하고 native disabled는 쓰기 busy에만 사용하도록 제품1파일 안에서 보완했다. 최종v2 export의 **단일 관련8/8 동선 통과**다. v1 6/8·진단0/2와 최종v2 8/8은 별도 원자료로 보존하고 혼합하지 않았다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 기준선3/3: cached clean/dirty 무안내·retry 없음, noCache 기존 복구 정상 대조 |
| T-2 |320/390/1440px dirty005·경고/polite·실제 조회 재시도와124 필드별 반영 유지.320/1440은 Enter 전·loading·success 모두 같은 BUTTON/tabIndex0 초점,390은 사용자가 옮긴 INPUT 초점을 유지. 경고만 해소·버튼 유지·44px/가로 넘침0 |
| T-3 | loading aria-busy=true/nativeDisabled=false에서 Enter·포인터 연타도 held GET1, 쓰기0. 재실패 뒤 다음 수동 성공으로 복구·초안 유지. navigator.onLine+브라우저 event만 합성해 paused에 갇히지 않음 확인(물리 네트워크 제어 아님) |
| T-4 | 처음 캐시 없는503의 기존 ErrorState→다시 시도200·기록3 유지. 초기 오류 화면의 별도 키보드 초점 개선은 이번 범위 밖 |
| T-5 | clean 캐시 실패→수동 GET7→상태만 PATCH7·같은 ID/새로고침, 회차 덮기 방지 회귀 |
| T-6 | 저장 중 disabled/동기 lock로 새 수동 읽기0. 늦은 manual GET의 ERR_ABORTED 뒤 ACK11·초안·기준값 유지 |
| T-7 | clean 성공null은 기존 없음 화면으로 구분. 새 계정 전환 UI는 미실행이며 기존 owner:id key·get owner filter·117/124 근거를 재사용. 관련58·최종v2 ARIA28 재검사/타입/린트·격리 export·diff/해시 확인 |

최종v2 상세 GET25·목록 GET16, 명시 PATCH3(회차7 상태변경1·busy/ACK 회귀2)이며 조회/편집만의 쓰기·등록RPC·삭제/핀/기타 쓰기0이다. fixture/페이지/수화/비허용 외부 요청0, UI 전후 제품 소스·정적80파일 불변이다. 사용자 재시도는 기존 GET이며 query/hook/서비스/124 rebase·SQL/RLS 바이트는 바꾸지 않았다.

관련58건과 최종 변경에 영향받는 ARIA28 재검사·최종 typecheck/lint·export는 종료0, 기존 EpisodeProgressCard:71 경고1이다. pure 로직 변경이 없어 기존 manual9 등은 재사용하고 새 구현 복제 테스트는 만들지 않았다. 전체 앱 테스트는 사용자 지시에 따라 반복하지 않았다. 이번 표시/Action 변경만 제거하면 편집기 파일이 시작 원문과 같고, loading 미지정인 기존 Action의 동작은 유지된다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-cached125-qnwg6nkb/evidence`의 baseline·candidate·focus-diagnostic·before-focus-fix·candidate-v2·ui-final-summary.json·product-source.json·verification.json·최종 범위 기록. 임시 폴더는 영구 보존물이 아니다.

실제 DB/Auth/JWT/RLS·운영 저장·계정 전환 UI·실기기/AT·Safari·OS 초점/키보드·물리 네트워크/장시간 무응답은 미검증이다. 정상null은 기존 없음 정책을 유지했고 사라진 기록의 초안 복구를 새로 도입하지 않았다. Mac GUI·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 캐시가 있는 직접 등록 목록에서 검색어·보던 위치를 유지하는 수동 복구 경로다. 이번에는 해당 목록 실패 흐름을 재현하지 않았다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
캐시가 있는 상세의 최신 조회 실패를 알리고 같은 화면에서 수동 복구한다. `docs/00_ui_style_rules.md`, AGENTS.md, 본문 D/E/T 전부와117·124·모바일 관련 절,11장의 제품 및 기존 Query 경계를 먼저 읽는다. UI 공통 지침은 복제하지 않고 따른다.
### 시작·STEP·불변 조건
1. `pwd`, `git rev-parse --show-toplevel`, `git status --short`·HEAD/인덱스/기존 해시·하위 지침을 확인하고 사용자 변경·기존 서버를 보존한다.
2. T-1의 같은 소스 기준선을 재사용하거나 실제 앱 진입점에서 재현한다. 정상 캐시/dirty·초기 실패 경로를 결함으로 바꾸지 않는다.
3. D-1 flags/callback·D-2 항상 같은 Action/guard·D-3 기존 정책만 적용한다. product diff는1파일, hook/DB/124 rebase는 보존한다.
4. 별도 합성 export·loopback/headless에서 T-2~T-7을 확인한다. 실제 키/`.env`는 복사하지 않는다. fixture/제품 문제와 단일 실행/고유 동선·실패 보정 재검증을 구분한다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/manualContent.test.ts src/utils/reviewBrowserTraversalGuard.test.ts src/utils/saveDeadline.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/manualCachedReadJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/manualCachedReadJourney.cjs
git diff --check
```
QA에는 실제 baseline/candidate·합성 export·동일 후보 rewrite·분리 증거 경로·설치 Playwright/Chromium을 지정한다. `npm run build`는 `.env` 없는 격리 복사본·합성 설정에서만 실행한다. 일반 `npm test`/typecheck/lint와 선택58건·기존 SQL/UI 근거 재사용을 구분하고 같은 변경의 전체 검사를 무의미하게 반복하지 않는다.
### DEFINITION OF DONE
- [ ] T-1~T-7 실제 결과/미실행·GET/쓰기·캐시/초안/최신 확인의 의미를 구분했다.
- [ ] 경고/Action·조회 pending/재시도·초점·owner:id·124 rebase/ACK·초기 오류/없음 계약을 유지했다.
- [ ] 지정5파일·비대상/인덱스 보존·관련 검사/격리 export를 확인했다. UI-13.2 토큰/`Alert` 위반은 추가 diff에서0, 웹/iOS/Android 확인 표·미검증을 보고했다.
### 허용 파일 / 보고 / 금지
허용은11장의5파일이다. 보고 순서는①변경/원본 반영·보존②기준선3과 T별 결과③명령/건수/종료/재사용/증거④합성 cache/GET/쓰기·초안/초점/계정 범위⑤플랫폼별 미검증·D-N 충돌/남은 작업이다. 다음 후보는 실제 확인 후 정한다.
금지: 캐시/dirty 강제 삭제·자동 쓰기/재시도·정책/스키마/범위 밖 정리·기대값 완화·실데이터/외부 API·운영/원격/배포 상태·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포·migration·계정/신뢰/전역 설정 변경. 순수 테스트는 RN/Expo/Supabase runtime을 import하지 않는다.
