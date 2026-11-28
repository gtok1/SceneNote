# 143. 홈 이어보기의 조회 상태·복구·상세 왕복 정합성

작성일: 2026-11-28
챕터: CH0 · 계획: CH0-15 · 계기: 사람 요청(홈 이어보기 한 화면)
기준: main e5656fb · 기존21항목·빈 인덱스 보존
선행: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md#scr-003--홈), [12 진도](12_episode_progress_spec.md), [32 홈](32_home_modern_redesign_spec.md), [136 최근 핀](136_home_recent_pins_read_recovery_fixes_spec.md), [142 상태/횟수](142_watch_status_count_recovery_fixes_spec.md), [가이드](00_work_chapters.md).

## 1. 문제 정의
홈 이어보기의 첫 조회·정상 빈 결과·일시 실패·캐시 갱신, 정확한 작품/시즌 진입·상세 복귀·시청 상태 변경 반영을 한 흐름으로 확인한다. 합성 화면에서 재현한 관련 결함만 고친다. 최근 핀136·회차/본 횟수142의 완료 작업은 반복하지 않는다.

## 2. 원인
홈의 빈 상태 조건은 데이터 존재 확인 없이 !isLoading&&!isError을 사용하여, 무캐시 paused를 실제[]처럼 표시했다. cold error의 Retry는 ErrorState 조건부 자식이어서 로딩/성공 때 사라졌다. 캐시 카드와 정확한 항목/시즌 경로는 원래 정상이며 읽기 상태/안내만 최소 보완했다.

## 3. 재현
1. 첫 조회 보류/503와 실제[]를 비교한다.
2. 오류에서 키보드 재시도→조회 보류→성공/재실패·연타, 캐시 카드/캐시[] 갱신 실패의 표시와 초점을 비교한다.
3. 같은 작품의 시즌별 카드·회차/위치 설정/상세 왕복, 완료 반영·실패 복원을 실제 홈 진입점에서 확인한다.

## 4. 설계 결정
- D-1. 기존 watching 필터·정렬·화면 폭별 continueLimit·다음 회차·완료 계산을 유지한다. 카드/진도 모델·서버·DB 정책을 바꾸지 않는다.
- D-2. 미확인/초기 보류·오류·캐시·정상 빈 결과를 구분한다. 실패를 없음으로 표현하지 않으며 읽은 카드는 보존한다.
- D-3. 필요한 읽기 재시도는 기존 library.refetch를 사용하고 진행 중 읽기를 불필요하게 취소/중복하지 않는다. 화면의 명시 조작과 계정 경계를 지키고 늦은 응답으로 초점을 빼앗지 않는다.
- D-4. 정확한 contentId/libraryItemId/실제 season 경로와 기존 상태 mutation의 낙관 반영·실패 복원을 보존한다. 재현하지 않은 경로를 새로 고치지 않는다.
- D-5. 최신 직접 지정143 한 화면만 추가한다. 가이드1~8장·CH0 종료2/4·117/출시·추천 제외 통합 보류 및 기존21항목/인덱스를 유지한다.

## 5. 기각한 대안
항상 전체 새로고침·자동 저장, 카드 정렬/다음 회차 정책 변경, 공용 Query/서비스 전면 수정, 운영 접속·새 DB/기능·관련 없는 최근 핀 변경은 하지 않는다.

## 6. 계약
서버 데이터는 기존 TanStack Query·useLibrary를 재사용한다. 홈 읽기/복구는 사용자 기록 쓰기0이다. 상태 변경 회귀는 기존 상세의 합성 PATCH만 허용하고 API/계산 계약을 바꾸지 않는다.

## 7. 데이터 모델
변경 없음. 실제 계정·데이터·Supabase/공급자·운영/원격·마이그레이션·환경/의존성 변경 없이 합성 fixture만 사용한다.

## 8. 화면
실제 / 홈을 320×640·390×844·1440×900 CSS px의 headless Chromium으로 검사한다. 최근 핀은 정상 합성 상태로 유지하고 이어보기의 상태/조작만 바꾼다. 맥 GUI·창·탭·OS 입력·캡처·기존 서버는 사용하지 않는다.

## 9. 경계
무캐시 최초 읽기/paused/오류, 캐시 행/캐시[], 정상[], 재시도 보류·성공·실패·중복, 실제 시즌/작품 이동과 헤더 뒤로, 완료 반영/rollback, 계정 전환의 늦은 읽기를 구분한다.

## 10. 테스트
| ID | 동선 | 기대 |
|---|---|---|
| T-1 | 첫 읽기 보류/로딩·정상[] | 미확인과 없음 구분·불필요한 요청0 |
| T-2 | cold503→키보드 retry·보류/성공/재실패 | 오류 안내·조작 초점·진행 중 중복 읽기/취소 없음 |
| T-3 | 캐시 카드/[]의 갱신 실패·복구 | 이전 결과 구분·카드/검색 이동 보존·성공 섹션 영향 없음 |
| T-4 | 작품/시즌·회차/위치 설정·상세 복귀 | 정확한 row/시즌·다음화/기존 정책·쓰기0 |
| T-5 | 상세 상태 변경 성공/실패→홈 | watching/완료 즉시 반영·실패 rollback, 계정별 읽기 격리 |
| T-6 | 세 폭·검사·분리 | 핵심 조작/가로 넘침·관련 순수·전체 test/type/lint·격리 export·원본/선별 commit 독립 검사 |

## 11. 변경 범위
초기 제품 범위는 app/(tabs)/index.tsx의 이어보기 읽기/복구다. scripts/qa/homeContinueWatchingJourney.cjs, 이 명세, 가이드·목차·작업 기록의143행/절을 추가한다. Tile/진도 유틸·공유 hooks/services·기존 미커밋 파일은 수정하지 않는다. 재현 후 최소 범위를 확정한다.

## 12. 완료 조건
실제 baseline·의미값 red, T표의 통과/미확인 대응, source/빌드 해시·관련 순수·전체 test/typecheck/lint·격리 export/headless를 확인한다. 승인 변경 전체를 고립 검증할 때만 원본에 충돌 없이 반영하고 후보 blob만 로컬 커밋한다.

## 13. 결과와 한계
### 확인한 문제와 화면 보완
- F-1: 인물 탭에서 library 읽기0인 상태로 오프라인 전환→홈에 진입하면, 미확인 목록을 ‘보는 중인 작품이 없어요’와 검색 CTA로 표시했다. data 존재·초기 pending/paused와 성공[]를 구분하여 확인 전에는 빈 결과로 안내하지 않는다. 이전 export에서 actual empty=true/expectedfalse의 strict red를 보존했다.
- F-2: cold503의 Retry Enter→보류·재실패·성공에서 조건부 버튼이 사라져 초점이 BODY로 갔다. 항상 같은 재조회 버튼과 aria-busy를 유지하고 진행 중 읽기 연타를 막았다. 응답 후 자동 초점 이동은 추가하지 않았다.
- 정상인 캐시 카드는 기존에도 유지됐다. 이번에는 최신 조회 실패 때 이전 결과라는 안내와 cached[]의 설명을 보완했다. 데이터 소실을 고쳤다고 주장하지 않는다.
- 최근 핀의 scope 이름만 homeReadScope로 공유하고 pin/continue pending ref는 분리했다. 최근 핀 JSX·스타일·정렬/filter/limit·세 진입 경로·Tile·다음 회차·완료/시즌 계산은 변경하지 않았다.

### 최종 합성 웹 확인
320×640·390×844·1440×900 CSS px의 창 없는 Chromium에서 최종13고유 동선을 통과했다. 처음13 중11 통과 후, 정확 empty제목을 substring으로 오인한 detector와 fixture batch in 필터 누락을 정정하여 13 전체를 같은 제품 소스/빌드에서 재검한 뒤, 기존 계약의 availability_only 읽기 응답 누락을 보완해 실패한11을 재검했다. 이로써 최종13은 앞선2와 보완11의 통과를 합친 결과다. 앞선2는 유일하게 추가된 읽기 분기를 호출하지 않고 테스트 본문/기존 응답이 같아 재사용했다. 이전 실패와 준비 오류는 별도 보존하며 최종 통과에 섞지 않는다.

| 테스트 | 실제 대응과 결과 |
|---|---|
| T-1 | 세 폭 cold paused의 libraryGET0·false empty0, 재연결 후 읽기·정상[]/cached[] 구분 |
| T-2 | 세 폭 cold503→Enter retry·보류/재실패/성공의 같은 버튼 초점·busy, 연타 중 추가 읽기/취소 없음 |
| T-3 | 세 폭 첫 읽기 보류→캐시503·기존 카드/이전값 안내·수동 회복, cached[] 오류 안내와 성공[] CTA 구분 |
| T-4 | 실제 두 시즌 카드·위치 설정·헤더 복귀에서 정확 content/lid/season·12회 metadata·쓰기0;회차 CTA는 경로 소스/순수 모델 검사로 대응 |
| T-5 | 상세의 합성 완료200 후 홈에서 제거, 503 후 rollback·홈 카드 유지, SDK 계정 전환 늦은 읽기의 타일/진도 분리 |
| T-6 | 최종13 핵심 조작/넘침 검사·관련 순수82, 후보2338/원본2349 test/type/lint·격리 export 통과; 실제commit 별도 worktree 검사 |

library GET의 SDK×Query 자동 재시도 예산은 기존 계약을 유지했다. 실패 단계의8회는 사용자 연타8회가 아니며 UI 재시도1회와 구분한다. 홈 읽기/복구는 사용자 기록 쓰기0, 상태 회귀만 합성 PATCH이며 실제 DB/Auth/RLS 결과가 아니다. 외부·페이지/fixture/hydration 오류·가로 넘침은 최종 실행에서0이었다.

### 범위·재현·보존
제품은 app/(tabs)/index.tsx 한 파일(HEAD356줄/14248B→391줄/16337B)이다. QA는 scripts/qa/homeContinueWatchingJourney.cjs이며 나머지는 이 명세와 가이드/목차/작업 기록의143행·절이다. 총6파일만 선별하고 기존21항목/빈 인덱스·117/출시·추천 제외 통합 보류를 유지한다.
candidate 모드의 QA는 SCENENOTE_UI_SOURCE_MANIFEST(상대 소스 경로→SHA256 JSON), SCENENOTE_UI_WEB_ROOT(export), SCENENOTE_UI_ARTIFACTS와 실행할 headless Playwright/Chromium 경로를 명시한다. 최종441소스·정적80파일 해시와 각 실행 전후441소스/42 HTML·JS·CSS를 대조했다.
검사는 scenenote-verify/Node24의 선택82·완료 test/typecheck/lint, 격리 npm run build -- --clear --max-workers 2, 명세의 별도 headless QA다. QA fixture 정정 뒤 해당 파일 구문/린트를 추가 확인하고 원본/실제commit에서는 전체 검사를 실행한다.

증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-continue143-wsd84zto/evidence. final-ui-proof.json, candidate-full-checks.json, root-full-checks.json, candidate-build.json, ownQA의 최종 집계/명령·준비 오류, commit.json, commit-worktree-checks.json, final-audit.json에 실제 결과를 보존한다. 원본에 승인 범위만 적용하고 검증된 후보 blob만 로컬 커밋하며 push/배포하지 않는다.

### 남은 한계와 다음 독립 후보
실기기 iOS/Android·Safari·OS 키보드·실제 읽기 기기·회차 CTA 실화면 왕복·전체 Tab순서/전 조작부44px 전수, 실제 DB/RLS/Auth·공급자/운영·다중탭은 미검증이다. 웹 검사는 원본과 분리한 합성 환경의 export이고 운영 반영이 아니다. 맥 GUI/화면 캡처·기존 서버·설정/원격을 사용하거나 바꾸지 않았다. 다음 독립 후보는 핀 상세의 기존 메모 편집·취소·저장 실패 흐름이며 이번에 새 계획이나 제품 변경을 시작하지 않았다.


## 14. Codex 실행 지시
### READ FIRST / GOAL
공통 UI·가이드143 직접 요청·11 SCR-003·12/32·136/142 범위와 실제 Home/Tile/Query·시즌 라우트를 읽는다. 이어보기 한 화면의 합성 재현 문제만 최소 수정한다.
### STEP
1. HEAD/status·기존21해시·인덱스·하위 지침을 확인하고 archive 후보를 분리한다.
2. 현재441소스와 일치하는 이전 export만 baseline에 재사용한다. 실제 홈에서 관찰/의미값 red를 남기고 fixture 준비 오류와 제품 결함을 구분한다.
3. 11장 최소 범위만 후보에서 수정한다. 빈 상태·재시도·캐시를 구분하며 카드/시즌/상태 계약을 유지한다.
4. T표·관련 순수와 완료 test/typecheck/lint·격리 export·headless를 확인한다. scenenote-verify/Node24를 사용하며 통과 검사 재실행은 새 변경/실패 때만 한다.
5. 검증된 구간만 원본에 반영하고 범위 한정 로컬 커밋, 실제 commit 임시 worktree 검사와 own 자원 정리를 한다.
### DoD
전후 실제 홈 진입·읽기/왕복/상태 회귀·쓰기 수·동결 소스/빌드·기존21/인덱스/GUI/기존 서버 보존·선별 commit 검사.
### 보고 항목
가이드8장 진행표→화면 효과/전후→T표/표적·완료 검사→변경 파일/commit/원본 보존→미검증/결정·다음 독립 후보 순서로 보고한다.
### 금지
실제 DB/공급자/계정·운영/배포 상태·외부 호출·맥 GUI/캡처·기존 서버 조작·push/배포·마이그레이션·새 정책/기능·무관한 변경 금지.
