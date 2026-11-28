# 150. 작품 상세의 시즌 선택·공개 회차 읽기 복구

작성일: 2026-11-28
챕터: CH0 · 계획: CH0-22 · 계기: 사람 요청(작품 상세 시즌 선택과 읽기 전환)
기준: main d212341 · 기존20항목·빈 인덱스 보존
선행: [공통 UI](00_ui_style_rules.md), [모바일](19_mobile_usability_spec.md), [수동 진도](12_episode_progress_spec.md), [시즌 등록](17_season_library_tracking_spec.md), [정확도/읽기](71_meaningless_api_calls_and_usability_fixes_spec.md), [시즌 범위](99_season_progress_completion_suggestion_fixes_spec.md), [회차 화면](131_episode_screen_workflow_fixes_spec.md), [상태/횟수](142_watch_status_count_recovery_fixes_spec.md), [가이드](00_work_chapters.md).

## 1. 문제 정의
작품 상세의 기존 시즌 선택에서 현재 선택에 맞는 공개 회차를 읽고,준비/실패·성공 빈 정보·수동 재시도를 구분하는지 확인한다.다른 시즌의 늦은 응답과 저장된 기록이 초안 표시를 잘못 바꾸는지 대조한다.재현된 클라이언트 읽기/표시만 수정한다.

## 2. 원인 후보
상세의 EpisodeProgressCard 시즌 버튼은 저장 전 진도 초안이며 등록 시즌을 바꾸는 탐색 UI가 아니다.공개 회차는 useEpisodeAvailability가 user/content/실제 season.id 키로 읽고 placeholder를 사용하지 않는다.그러나 상위 useSeasons의 오류/대기는 하위 Query에 전달되지 않고,공개 회차가 있으면 episodeChoiceInfoText가 갱신 오류보다 정상 회차 문구를 먼저 선택한다.재시도도 manual mode 오류에만 있어 실제 화면 재현이 필요하다.

## 3. 재현 시나리오
1.두 시즌의 같은 회차 번호/서로 다른 합성 기록이 있는 작품 전체 등록 상세를 연다.초안 시즌 선택·공개 회차 읽기의 실제 ID와 표시를 대조한다.
2.library의 batch 시즌 메타데이터는 성공하되 상세의 직접 시즌 조회를 보류/503으로 두어 ‘화수 정보 없음’과 구분하는지 관찰한다.
3.S1/S2 공개 회차 응답 순서를 바꾸고,캐시가 있는 현재 시즌의 실제 주기 재조회503 후 안내·수동 재시도를 확인한다.가상 브라우저 시계를 사용한 경우 실제 경과 시간과 구분한다.

## 4. 설계 결정
- D-1.12의 저장 전 초안 선택과17/99의 등록 범위를 유지한다.상세 제목·‘에피소드 보기’는 실제 등록 행/시즌을 기준으로 하며 초안 시즌과 다르다는 이유로 정책을 바꾸지 않는다.
- D-2.실제 season.id를 확인하기 전 availability 호출을 만들지 않는다.조회 미확인·실패·오프라인 대기와 성공 빈 정보를 구분한다.회차/시즌을 추정 생성하지 않는다.
- D-3.현재 시즌의 캐시가 있으면 유지하면서 갱신 실패와 기존 수동 재시도를 제공한다.다른 시즌 응답을 현재 초안에 적용하거나 읽기/복귀로 저장하지 않는다.
- D-4.재시도는 현재 계정/작품/초안 시즌의 필요한 읽기만 실행하며 중복 조작·초점 공백을 방지한다.공용 Query 키·TTL/주기·기존 자동 재시도·서버 호출 계약은 보존한다.
- D-5.이번1건만 계획에 추가한다.기존21개 완료·가이드1~8장·CH0 종료2/4·117/출시/추천 제외 결정·기존20항목/인덱스·기존 서버/GUI를 보존한다.

## 5. 기각한 대안
새 시즌 탐색 selector,초안 선택만으로 등록/상태 변경,회차 목록131 또는 상태/횟수142의 전체 재검증,새 API/DB/시즌 정책·QueryClient 상태 주입·타이밍 기준 완화는 하지 않는다.

## 6. 계약
기존 상세의 EpisodeProgressCard 시즌/회차 선택과 읽기 안내·Retry를 사용한다.시즌 ID가 미확정이면 상위 메타데이터 읽기부터 복구하고 실제 시즌이 확인된 후 기존 Query가 읽게 한다.실제 성공 빈 정보에서는 직접 입력을 유지한다.기록·초안·완료 계산·‘에피소드 보기’의 등록 범위는 바꾸지 않는다.

## 7. 데이터 모델
변경 없음.합성 계정/작품·시즌/회차/진도와 로컬 요청 대체만 사용한다.운영/공급자·DB·키·마이그레이션은 접근하거나 변경하지 않는다.

## 8. 화면
320×640·390×844·1440×900 CSS px의 격리 headless Chromium.기존 토큰·버튼·빠른 회차 선택/직접 입력을 유지한다.맥 GUI·창·OS 입력·캡처·기존 서버는 사용하지 않는다.

## 9. 경계
상위 시즌 metadata pending/error/success-empty와 하위 availability pending/error/cached-success를 구분한다.실제 season.id·S1/S2 늦은 응답·같은 회차 번호·빠른 전환·키보드·수동 Retry·이탈/복귀를 필요한 범위만 확인한다.미검증 경계는 결과에 남긴다.

## 10. 테스트
| ID | 동선 | 기대 |
|---|---|---|
| T-1 | 시즌 metadata 보류/503→수동 Retry | 미확인을 정보 없음으로 표시하지 않음·실제 season.id 확인 전 하위 호출0·복구 후 정상 회차 |
| T-2 | S1/S2 빠른 선택·늦은 응답 | 현재 선택/공개 회차·저장 전 입력 일치,다른 시즌 혼입/쓰기0 |
| T-3 | 현재 시즌 공개 회차 cache→주기 재조회503→Retry | 기존 회차/초안 유지·실패 안내·현재 ID 수동 복구·중복 조작 보호 |
| T-4 | 실제 빈 정보·확정 총화수·이탈/복귀·키보드 | 기존 직접 입력/번호 선택·등록 scope·초안/초점 정책 보존 |
| T-5 | 세 폭·검사·분리 보존 | 핵심 조작과 넘침·관련 순수 테스트·완료 검사·독립 commit 검사 |

## 11. 변경 범위
후보는 src/components/content/EpisodeProgressCard.tsx와 src/hooks/useAiringAvailability.ts의 읽기 상태/재시도 연결,필요한 src/utils/contentDetailView.ts 및 기존 순수 테스트다.실제 재현 전 제품 수정은 하지 않는다.공유 사용처는 확인하며 app/content/[id].tsx의 상태/횟수·저장·라우팅/서비스/서버/DB는 초기 제외한다.scripts/qa/seasonReadTransitionJourney.cjs·본 명세·가이드/목차/작업 기록의150행·절을 추가한다.

## 12. 완료와 범위 밖
10장 전 행을 자동/미검증에 대응하고 재현된 최소 제품 변경만 원본에 반영한다.제품 변경이 있을 때 관련 테스트와 완료 npm test/typecheck/lint·격리 export/headless를 확인하고 완료 변경만 로컬 커밋·실제commit 별도 worktree 검사한다.같은 소스/범위의 통과 검사는 재사용한다.새 기능·시즌 정책·상태/횟수쓰기·핀 저장·회차 목록 전체 동선은 범위 밖이다.

## 13. 결과와 미검증
### 기존 계약과 실제 재현
상세의 시즌 버튼은12의 저장 전 시청 위치 초안이다.작품 제목과 ‘에피소드 보기’는17/99의 실제 등록 범위를 따르고 초안 선택으로 등록 시즌을 바꾸지 않는다.이번에는 기존 상세의 공개 회차 읽기에 한정했으며 회차 목록131·상태/횟수142·핀 저장을 재실행하거나 정책을 바꾸지 않았다.
- F-1.라이브러리 batch 시즌 정보는 성공했지만 상세의 별도 시즌 GET이 보류/503인 동안 ‘아직 화수 정보가 없어요’로 표시됐다.실제 season.id가 미확정이므로 하위 availability 호출0은 정상이나,조회 실패 뒤에도 Retry가 없었다.
- F-2.현재 시즌의 공개 회차[1,3] 캐시는 남았지만 주기 재조회503 뒤에도 정상 공개 회차 문구만 보이고 Retry가 없었다.반면 S1 보류→S2[1,2]→늦은 S1 응답이 S2에 섞이지 않는 기존 Query 분리는 정상이었다.
- 기존 화면에서 대기 안내의 false-empty와 캐시 실패 안내를 각각 의미 단언으로 실패시킨 red를 남겼다.제품 수정은 두 읽기/표시 공백만 다뤘다.

### 수정
기존 availability Query의 data·키·옵션·30분 주기와 홈의 공개 회차 계산은 그대로 두고 별도 readState/retryRead를 연결했다.현재 실제 season.id가 없을 때 필요한 상위 metadata 읽기의 pending/error를 표시하고 Retry는 해당 GET부터 수행한다.현재 시즌 ID가 확인되면 기존 enabled 경로로 공개 회차를 읽으며,옛 disabled Query를 재조회하지 않는다.캐시 회차가 있는 갱신 실패는 기존 회차/입력과 함께 실패 안내를 표시한다.
Retry는 현재 계정/실제 서재 행/작품/논리 시즌·화면 수명에 묶고 즉시 연속 조작을 막는다.실패 뒤 같은 버튼을 성공까지 유지하여 응답 후 강제 focus 없이 초점을 보존한다.복구 중 총 화수가 확정돼 count 모드가 된 경우에도 같은 metadata Query 관찰을 이어 유지해 버튼의 다음 명시 조작이 실제 GET으로 동작한다.처음부터 정상 count/완료 모드는 기존 추가 공개회차 조회0을 유지한다.네 번째 선택적 scopeId는 복구 수명 분리에만 사용하고 Query 키/서버 payload에는 넣지 않았다.오프라인/paused에서는 새 수동 잠금·재조회를 시작하지 않는다.

### 테스트 대응
같은441소스/80산출물의 격리 headless Chromium에서320×640·390×844·1440×900 CSS px의 최종9고유를 통과했다.핵심8건 뒤 실제로 기록이 다른 같은1화의 키보드·서재 왕복1건을 추가했고,기존8개 fixture/본문이 새 QA의 정확한 byte prefix임을 확인해8건을 재실행하지 않았다.추가 동선의 카드 선택자 준비 실패와 lint cwd 준비 정정은 별도 기록했다.

| 테스트 | 실제 대응 |
|---|---|
| T-1 | 세 폭 metadata 보류/503에서 확인중/오류 구분·하위POST0.현재S2에서 명시Retry GET1→실제S2 ID의 availability POST1,연속 Enter 추가0·같은 버튼 초점 유지 |
| T-2 | 세 폭 S1 held→S2[1,2]→late S1[1,3]의 현재 선택/회차 격리.추가390에서S1의1화 기록1개·S2의같은1화미시청을 별도 ID로 두고 Enter 시즌 선택·Space 회차 선택·서재/상세 Back 왕복 후 저장된 S1/1 유지·쓰기0 |
| T-3 | 세 폭 현재S1 캐시의 주기503에서 오류·기존[1,3]·저장 전3화 보존.명시Retry 같은sid1 POST1,연타 추가0·같은 버튼 초점/초안 유지 |
| T-4 |390 성공 released[]는 기존 직접 입력1과 정상 빈 정보 유지.다른390의metadata Retry에서총12화확정→1~12번호/기존1화 선택·같은 버튼/초점 유지·availability POST0;다음 Enter는 metadata GET1로 실제 동작 |
| T-5 |50 DOM 가로 넘침 표본 최대0px·6개 Retry bounds/center hit/44px 통과.순수 회귀3개 추가(기존 테스트 보존),후보2341/원본2352 test·type/lint·격리 export 통과.실제commit worktree 결과는 증거 기록 |

주기 갱신은 해당 브라우저 page.clock의31분 fastForward로 기존 interval을 실행했다.실제31분 경과·실기기 백그라운드 검증이 아니다.시즌 GET503의8회는 기존 Query retry:1과 설치 PostgREST 읽기 재시도의 조합이며 설정을 바꾸지 않았다([공식 읽기 재시도 계약](https://supabase.com/changelog/45071-automatic-postgrest-retries-for-transient-errors), [invoke 문서](https://supabase.com/docs/reference/javascript/functions-invoke)).설치 SDK/문서 확인은 sdk-doc-contract.json에 남겼고 실제 Supabase 서비스에는 연결하지 않았다.
최종 모의 요청158개는 읽기 계약만 사용했다.상태/횟수·수동 진도·체크·핀 등 사용자 기록 쓰기0,실제 공급자/DB·fixture/page/hydration/cancellation 오류0,본인 브라우저/loopback은 정리했다.

### 범위·보존·증거
제품3파일·기존 순수 테스트1파일 변경은 다음과 같다.
- src/utils/contentDetailView.ts: 203줄/10835B → 209줄/11163B
- src/utils/contentDetailView.test.ts: 257줄/20286B → 282줄/22571B
- src/components/content/EpisodeProgressCard.tsx: 612줄/23107B → 640줄/25296B
- src/hooks/useAiringAvailability.ts: 45줄/2347B → 71줄/4070B
QA scripts/qa/seasonReadTransitionJourney.cjs,본 명세와 가이드/목차/작업 기록의150행·절까지 총9파일만 선별한다.기존20항목·혼합 문서 구간·빈 인덱스·기존21개 완료·CH0 종료2/4·117/출시/추천 제외 결정을 보존한다.원래 Query 본문·홈 조회 함수·Card styles와 초안/저장/reset 함수·기존 순수 테스트 prefix는 바이트 대조했다.서비스/서버/DB·등록 라우트·저장 payload는 바꾸지 않았다.
완료 검사는 scenenote-verify/Node24로 실행했고 기존 린트 경고3개는 유지됐다.441소스·전체80산출물·각 UI 실행 전후42 HTML/JS/CSS와 QA 버전을 대조했다.원본 전체가 아닌 선별 후보의 합성 빌드/UI를 검증했으며 합성 설정/산출물은 배포 대상이 아니다.
증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-seasonread150-zv7h394w/evidence (baseline-proof.json,final-ui-proof.json,source-review.json,retained-screen-contracts.json,ownQA/physical-execution-ledger.json,완료 검사·scope/commit/worktree/final-audit 기록).

### 미검증
실기기/Safari·네이티브 키보드/낭독기·실계정/Auth/DB/RLS·운영/실제 공급자·모든 연속 실패/전환 조합은 미검증이다.오프라인/paused는 순수 표시 회귀와 source guard를 확인했으며 실제 브라우저 네트워크 단절·재연결은 실행하지 않았다.공유 서재 진행 모달은 사용처/코드만 검토하고 UI 재실행은 하지 않았다.상세의 에피소드 이동은 기존 등록 scope 코드/진입 params를 보존한 것이며 실제 회차 목록 내부 동선·시즌별 등록 행 전환을 새로 검증한 결과로 확대하지 않는다.새 독립 결함이나 다음 계획을 만들지 않았다.

## 14. Codex 실행 지시
- ROLE & GOAL:작품 상세의 기존 시즌 초안 선택과 공개 회차 읽기/복구 한 화면을 보완한다.
- READ FIRST:가이드·공통 UI·모바일·12/17/71/99/131/142 및 실제 상세/관련 훅·Query/QA를 읽는다.
- STEP 1:HEAD/status/index·하위 지침·기존20항목을 기록하고 clean archive 후보와149 export의441소스 일치를 확인한다.기존 초안/등록 범위를 먼저 구분한다.
- STEP 2:10장 합성 실제 상세 기준선·실제 ID/요청/초안을 먼저 관찰한다.공통 오류/목록 혼입을 추정하지 않는다.별도 episodes 화면으로 범위를 바꾸지 않는다.
- STEP 3:재현된11장 client 읽기/표시만 최소 수정한다.저장/시즌/서버/DB 결정을 바꿔야 하면 구현하지 않고 보고한다.
- STEP 4:10장 전 행·세 폭·현재 scope/요청/쓰기/초점을 대응하고 scenenote-verify/Node24의 관련 검사 및 완료 test/typecheck/lint·격리 웹 build/headless를 실행한다.
- STEP 5:검증한 변경만 원본에 반영하고150 문서 구간을 갱신한다.정상 훅으로 해당 blob만 로컬 커밋하고 실제commit의 전용 임시 worktree를 검사·정리한다.
- DoD:10장 대응·의도한 diff·기존20항목/인덱스·서버/GUI·CH0/결정 보존.
- 보고 항목:가이드8장 진행표→실제 화면 변화/정상 계약→검증/미검증→경로·commit·기존 변경 보존→다음 계획(임의 생성 없음).
- 금지:GUI/캡처·기존 서버·운영/제공자·push/배포/상태 확인·마이그레이션·새 기능·시즌/저장/서버/DB 정책·무관한 변경.
