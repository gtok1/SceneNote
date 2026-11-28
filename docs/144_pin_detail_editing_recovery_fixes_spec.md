# 144. 핀 상세 메모·태그 편집의 저장·취소·응답 정합성

작성일: 2026-11-28
챕터: CH0 · 계획: CH0-16 · 계기: 사람 요청(기존 핀 상세 편집 한 화면)
기준: main 96b5766 · 기존21항목·빈 인덱스 보존
선행: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [105 초안](105_pin_draft_recovery_spec.md), [106 저장 후 보기](106_saved_pin_return_action_spec.md), [107 목록 복귀](107_pin_list_return_position_spec.md), [119 스포일러](119_spoiler_switch_accessibility_fixes_spec.md), [가이드](00_work_chapters.md).

## 1. 문제 정의
기존 핀의 편집 시작·메모/태그 초안·취소·모의 저장 실패/재시도·다른 핀/화면으로 이동 후 응답을 한 흐름으로 확인한다. 신규 핀 초안·생성 응답 유실·오프라인 상세 조회의 완료 과제는 반복하지 않고 재현된 관련 결함만 고친다.

## 2. 원인
편집 성공 훅이 반환된 pin을 단건 캐시에 반영하지 않고 무효화만 했다. Composer는 Context/RPC await 뒤에도 현재 편집 수명·계정을 확인하지 않아 옛 작업의 후속 요청·전역 토스트가 이어졌다. Provider 키의 초안 격리와 원자 태그 저장은 이미 정상 방어이며 변경하지 않는다.

## 3. 재현
1. M0/T0 핀을 M1/T1로 편집하고 RPC200 뒤 단건GET 보류/503에서 상세와 재편집 값·저장 횟수를 비교한다.
2. context 확인 또는 이미 보낸 RPC 응답을 보류한 뒤 합성 SDK 계정 전환/실제 화면 이동에서 후속 요청·토스트·다른 핀의 입력을 확인한다.
3. 기본 dirty 취소/버림·503 재시도·태그 미완성 입력·같은 시간 다른 핀·편집 진입/복귀를 대조한다.

## 4. 설계 결정
- D-1. 메모/태그는 기존 save_timeline_pin 단일 RPC와 exact pin ID·owner/content/episode 계약을 유지한다. 태그 제약·공개 범위·스포일러·시간/감정·신규 생성 UUID/멱등성을 변경하지 않는다.
- D-2. 확인된 편집 성공 응답은 해당 핀에서 읽을 수 있어야 한다. 지연/실패한 이전 읽기가 새 메모/태그처럼 보이거나 재편집을 옛 값으로 시작하지 않게 최소 보완한다. 새 DB/CAS·서버 정책은 만들지 않는다.
- D-3. 계정/폼 수명이 바뀐 이전 작업이 새 저장을 시작하거나 다른 화면의 초점·알림·폼 종료를 바꾸지 않게 한다. 이미 보낸 요청의 서버 취소/원자성을 보장한다고 주장하지 않는다.
- D-4. initialDraft·105 명시 복구/이탈 확인·저장 실패 입력 유지·119 기본 스포일러 가림을 보존한다. 읽은 태그 후보가 초안을 덮는다고 추정하지 않는다.
- D-5. 최신 직접 지정144 한 화면만 추가한다. 가이드1~8장·CH0 종료2/4·117/출시·추천 제외 통합 보류와 기존21항목/인덱스를 유지한다.

## 5. 기각한 대안
폼/태그 정책 재설계, 자동 저장/자동 복원, 태그 다중 쓰기 fallback·RPC/스키마/RLS 변경, 이전 생성 응답 유실 검증 재개·운영 접속은 하지 않는다.

## 6. 계약
정상 편집은 기존 payload로 저장하고 취소/버림/탐색은 사용자 기록 쓰기0이다. 성공 ACK와 최신 재조회·캐시 보조 메타데이터를 구분한다. 후속 읽기 실패를 저장 실패로 바꾸거나 성공을 가장하지 않는다.

## 7. 데이터 모델
변경 없음. 실제 데이터/계정·운영/공급자·원격·유료 API·환경/의존성·마이그레이션은 사용/변경하지 않는다.

## 8. 화면
실제 /pins/[id]→핀 편집을 320×640·390×844·1440×900 CSS px의 headless Chromium에서 확인한다. 합성 기존 핀/태그만 사용하고 맥 GUI·창·탭·OS 입력·캡처·기존 서버는 사용하지 않는다.

## 9. 경계
기존 핀/다른 핀·같은 초 여러 핀·계정, 정상/미완성 태그와 취소, RPC503/200 및 후속GET 지연/실패, preflight/응답 중 화면 수명 변경을 구분한다. 새 기능·데이터 정책을 도입하지 않는다.

## 10. 테스트
| ID | 동선 | 기대 |
|---|---|---|
| T-1 | RPC200 뒤 단건GET 보류/503·재편집 | 확인된 M1/T1 유지·정확 pin/owner/metadata·추가쓰기0 |
| T-2 | context/RPC 보류 중 계정·다른 핀/화면 | 늦은 새쓰기/알림·입력/폼 종료 오염 없음 |
| T-3 | 메모/태그 초안·취소 거절/버림 | 입력·기존 저장값 보존, 취소/이동 쓰기0 |
| T-4 | 503→명시 재시도·중복 클릭 | 입력/태그/동일 ID 유지·성공 전 실패 안내·중복 저장 차단 |
| T-5 | 정상 편집·스포일러·같은 초 다른 핀 | 기존 저장/가림/태그 정책과 대상 격리 유지 |
| T-6 | 세 폭·검사·범위 | 핵심 조작/넘침·관련 순수·전체 test/type/lint·격리 export·원본/선별 commit 독립 검사 |

## 11. 변경 범위
초기 후보는 src/hooks/useTimelinePins.ts의 편집 성공 연결과 src/components/pins/PinComposer.tsx의 편집 응답 수명이다. 필요 시 재현된 상세 연결만 app/pins/[id].tsx에 한정한다. scripts/qa/pinDetailEditJourney.cjs, 이 명세와 가이드/목차/작업 기록의144행·절을 추가한다. 재현 전 제품 변경은 하지 않는다. 최종 최소 범위는 결과에 기록한다.

## 12. 완료 조건
실제 baseline·의미값 red·T표의 통과/미검증 대응, 소스/빌드 해시·관련 순수·완료 test/typecheck/lint·격리 export/headless를 확인한다. 완료 변경 전체를 고립 검증할 때만 원본에 반영하고 그 후보 blob만 로컬 커밋한다.

## 13. 결과와 한계
### 확인한 문제와 보완
- F-1: 기존 핀 M0/T0→M1/T1의 RPC200은 성공했지만 실제로 실행된 단건GET이 보류/503이면 상세와 재편집이 M0/T0였다. 재조회 누락이 아니라 확정 응답의 캐시 반영 공백이었다. actual 새메모0/expected1의 이전 export 의미값 red도 보존했다.
- F-2: A의 저장 전 Context 대기→SDK B→B 본인 핀 편집→옛 Context 완료에서 옛 A pin을 B bearer로 저장하려 했다. 합성 RLS403으로 거절했고 실제 RLS 시험이 아니다. 최종 편집은 현재 폼/계정이 아니면 후속 RPC를 시작하지 않아 해당 요청0이었다.
- F-3: A의 RPC200 commit/응답 보류→B 편집→A응답에서 B 초안/폼은 원래도 유지됐으나 A의 성공 토스트1개가 나타났다. 현재 편집의 수명·계정·화면을 확인하여 새 화면의 늦은 토스트를 막았다. B 입력 소실을 고쳤다고 주장하지 않는다.
- 편집 훅은 요청 시작의 exact Query·owner/id·content/episode·updated_at 기준을 캡처하고 cancel 전후 같은 대상/버전일 때만 기존 메타데이터와 확정 pin을 병합한다. 없는/다른/새 Query·다른 버전·null을 임의 복원하지 않는다. 후속 성공 GET/null은 기존처럼 권위를 가진다. 이 추가 경계는 코드 검토이며 모두를 UI 재현했다고 확대하지 않는다.
- 취소/실패 입력, 태그 원자 저장과 공개 범위·정수 초·스포일러, 생성 UUID/105 복구를 유지했다. Composer의 새 수명 확인은 edit에만 적용하고 생성 경로는 보존했다. JSX·스타일·PinDetail·서비스/SQL은 변경하지 않았다.

### 최종 합성 웹 확인
같은 제품 소스·QA·정적 export에서320×640·390×844·1440×900 CSS px의13고유/13실행 동선이 모두 통과했다(core3903+나머지10). 후보 재실행/제품 추가 수정은 없었다. baseline3분기·의도한 strict red1·파일 경로 준비 실패1(UI0)은 별도 기록으로 구분했다.

| 테스트 | 실제 대응과 결과 |
|---|---|
| T-1 | 세 폭 RPC200→단건GET held/503→상세·재편집 M1/T1, 정확 ID/content/episode/time·추가쓰기0 |
| T-2 | Context 대기/이미 보낸 RPC 대기의 SDK B 전환→본인 핀 편집: 옛 RPC시도0·옛 토스트0·B 초안/폼 유지 |
| T-3 | 세 폭 메모·미완성 태그 입력 후 취소 거절/명시 버림: 입력/기존값·쓰기0·재진입 보존 |
| T-4 | 세 폭503→같은 ID·payload 명시 재시도200, held 연타중 추가 RPC0·새로고침 복원 |
| T-5 | 같은 시간의 제어 핀·다른 계정 기록 보존, 스포일러 저장/새로고침 가림, 메모/태그 명시 비움·기존 시간 유지 |
| T-6 | 핵심 조작/가로 넘침0·순수42·후보2338/원본2349 test/typecheck/lint·격리 export 통과, 실제commit 별도 worktree 검사 |

최종 모의 RPC12회(2009/5033)는 모두 기존 pin ID의 p_is_create=false였다. 생성/잘못된 소유자 RPC0·실제 DB/외부 호출0, fixture/page/hydration 오류0, 자체 browser/context/listener 정리 완료다. 정상 RPC와 실패/재시도·읽기·취소를 구분했으며 실제 DB 원자 저장/RLS 검증으로 표현하지 않는다.

### 범위·검사·보존
제품2파일: src/hooks/useTimelinePins.ts(145줄/4998B→178줄/7038B), src/components/pins/PinComposer.tsx(592줄/24654B→612줄/25662B). 사용처는 기존 PinComposer의 useUpdatePin 한 곳이다. 훅의 다른 생성/삭제/읽기 구간과 Composer JSX/styles·payload/UUID/복구 경로는 보존했다.
QA는 scripts/qa/pinDetailEditJourney.cjs, 문서는 이 명세·가이드/목차/작업 기록의144행/절이다. 총7파일만 선별하며 app/pins/[id].tsx를 비롯한 다른 제품 파일과 기존21항목/빈 인덱스는 보존했다.
검사는 scenenote-verify/Node24의 선택42·완료 test/typecheck/lint, 격리 npm run build -- --clear --max-workers 2, 별도 headless QA다.441소스·정적80파일과 실행 전후441소스/42 HTML·JS·CSS 해시가 일치했다. QA는 명시 SCENENOTE_UI_SOURCE_MANIFEST(상대 소스 경로→SHA256 JSON), SCENENOTE_UI_WEB_ROOT(export), SCENENOTE_UI_ARTIFACTS와 headless Playwright/Chromium 경로를 받는다.
증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinedit144-ivi0gd7i/evidence. final-ui-proof.json, ownQA/final-aggregate.json 및 명령/물리 장부, candidate-full-checks.json, root-full-checks.json, candidate-build.json, commit.json, commit-worktree-checks.json, final-audit.json에 실제 결과를 보존한다. 로컬 커밋만 하며 push/배포하지 않는다.

### 남은 한계와 다음 후보
실기기 iOS/Android·Safari·OS 키보드·읽기 기기·전체 Tab순서·모든44px 전수, 실제 DB/RLS/Auth·RPC 물리 HTTP 중단·SDK 세션 전환과 쓰기의 원자성은 미검증이다. Query 조회 취소는 늦은 캐시 반영을 막는 것이며 물리 네트워크 요청 중단까지 보장하지 않는다. 새 Query/새 버전/성공 null·계정 왕복의 cache 보호는 코드 검토이며 별도 UI 전수 시험을 주장하지 않는다. 맥 GUI/캡처·기존 서버/설정·운영/원격은 사용하거나 바꾸지 않았다.
117/출시·추천 제외 통합 보류를 유지했다. 이번에 보존한 신규 핀 작성 모드의 Context 대기 중 계정 전환은 별도 미재현 검증 후보로 가이드 발견 목록에 남겼다. 기존 초안 격리·생성 응답 유실 검증과 구분하며 새 계획이나 생성 동작 변경은 하지 않았다.


## 14. Codex 실행 지시
### READ FIRST / GOAL
공통 UI·가이드144 직접 요청·105~107/119 편집 계약·현재 PinDetail/Composer/Query/RPC/태그 코드를 읽는다. 기존 핀 편집 한 화면의 재현된 관련 결함만 최소 수정한다.
### STEP
1. HEAD/status·기존21해시·인덱스·하위 지침을 확인하고 archive 후보를 분리한다.
2.441소스가 같은 이전 export만 baseline에 재사용한다. 실제 편집 진입에서 관찰/의미값 red를 남기고 fixture 준비 오류와 제품 결함을 구분한다.
3.11장 최소 범위만 후보에서 고친다. 확정 ACK/진행 중 읽기/최신 owner·pin·폼 수명을 구분하고 공용 hook 사용처를 확인한다.
4.T표·관련 순수와 완료 test/typecheck/lint·격리 export·headless를 확인한다. scenenote-verify/Node24를 쓰고 통과 검사는 새 변경/실패가 있을 때만 재실행한다.
5.충돌 없는 승인 구간만 원본에 적용하고 범위 한정 로컬 커밋·실제 commit 임시 worktree 검사 후 own 자원만 정리한다.
### DoD
실제 전후 편집·ACK/조회·실패/취소/경계·쓰기 수·동결 source/빌드·기존21/인덱스/맥 GUI/서버 보존·선별 commit 검사.
### 보고 항목
가이드8장 진행표→화면 효과/전후→T표/표적·완료 검사→변경 파일/commit/원본 보존→미검증/결정·다음 독립 후보 순서로 보고한다.
### 금지
실제 DB/운영/공급자·배포 상태·외부 호출·맥 GUI/캡처·기존 서버 조작·push/배포·마이그레이션·새 정책/기능·무관한 변경 금지.
