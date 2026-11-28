# 137. 구독 OTT 설정의 조회·선택·저장 복구 정합성

작성일: 2026-11-28
챕터: CH0 · 계획: CH0-9 · 계기: 사람 요청(구독 OTT 설정 한 화면)
기준: main59b3e88 · 기존19항목·빈 인덱스 보존
선행: [공통 UI](00_ui_style_rules.md), [74 구독 OTT](74_subscribed_ott_spec.md), [125 읽기 복구](125_manual_cached_read_recovery_fixes_spec.md), [136 검증 기록](136_home_recent_pins_read_recovery_fixes_spec.md).

## 1. 문제 정의
구독 OTT 설정의 조회·선택·저장·실패 복구·화면 왕복을 하나의 흐름으로 확인한다. 저장 중 새 조회가 선택을 덮어 후속 저장에서 누락시키는 문제와 읽기 재시도 후 초점 유실을 실제 합성 화면에서 재현했다. 저장 실패의 의도된 rollback은 결함으로 바꾸지 않는다.

## 2. 원인
설정 화면은 오류 분기 안의 ErrorState 재시도 버튼을 제거하며 로딩/선택 화면으로 전환한다. 공유 controller는 선택 시 기존 조회만 취소하므로,저장 시작 뒤 새 observer가 시작한 stale 조회는 낙관 선택을 덮을 수 있다. 다음 클릭은 그 덮인 groups로 계산돼 최신 선택 의도까지 지워진다. 두 화면에 별도 쓰기 큐가 생기는 문제가 아니다.

## 3. 재현
1. 프로필→설정에서 구독 조회503 후 기존 Retry를 focus/Enter로 실행해 보류·재실패·성공의 초점을 확인한다.
2. 저장값[netflix]에서 티빙을 선택해 POST[n,t]를 보류하고 fakeMemory는[n]으로 유지한다.가상301초 뒤 프로필/설정을 왕복해 새 GET[n]이 완료되면 티빙이 해제되고,디즈니 선택 후 최종 POST가[n,disney]가 돼 의도를 잃는다.
3. 실패 시 마지막 성공값 복구·직렬 큐·최신 의도1회 추가·이탈 후 ACK는 기존 정상 계약으로 대조한다. 모두 합성 API만 사용한다.

## 4. 설계 결정
- D-1.74 D-5가 우선이다. 조회 오류/로딩의 groups=[]와 다른 소비자의 fallback을 유지한다. 설정은 오류를 명시하고, 실제 성공[]와 구분한다. getProfile select/서버/인증/RLS/제공처 목록을 바꾸지 않는다.
- D-2.74 D-6/D-7을 유지한다. 칩 즉시 반영·직렬 쓰기·최신 선택1회 추가·진행 중 칩 잠금 없음·저장 버튼/이탈 확인 없음·같은 계정의 이탈 후 저장 계속·실패 시 마지막 성공값 rollback/대기 의도 폐기를 보존한다.
- D-3.저장 중 새 읽기와 늦은 읽기가 현재 선택/확정값을 덮지 않게 client controller 범위에서 보호한다. 정상 idle 조회는 새 서버값을 계속 수용한다. 저장된 값을 추정하거나 저장 프로토콜을 바꾸지 않는다.
- D-4.읽기 복구는125 패턴의 같은 버튼/DOM·busy 문구/상태·cancelRefetch:false를 사용한다. owner와 Query 객체 경계를 지키고 기존 공유 쓰기 controller를 화면 blur로 종료하지 않는다.
- D-5.이번 직접 지정137 하나만 추가 승인으로 기록한다. 가이드1~8장·CH0 종료2/4·117/출시 결정은 유지하며 자동 후속 확장 근거로 삼지 않는다.

## 5. 기각
D7 rollback을 임의 초안 보관으로 대체,조회 오류를 성공[]로 감춤,화면별 독립 저장 큐,저장 중 칩 잠금,새 저장/결제 기능·서버/DB 변경,완료한 홈/핀/프로필 작업 반복은 하지 않는다.

## 6. 계약
GET은 현재 owner의 profiles.subscribed_otts와 기존 signal,POST는 기존 normalize된{id,subscribed_otts}/onConflict=id를 사용한다. 쓰기 판정은 nextSubscribedOttWrite를 유지한다. 새 읽기 보호는 서버 읽기/쓰기 정책이 아닌 client 충돌 방지이며,관찰된 HTTP 순서와 최종 fakeMemory/체크 상태로 확인한다. 실제 DB/RLS 증거로 취급하지 않는다.

## 7. 데이터 모델
새 스키마·마이그레이션·의존성·storage·결제/외부 서비스 없음. 실계정/운영 데이터는 읽거나 쓰지 않는다.

## 8. 화면
구독 OTT 설정 한 화면의 초기 조회/오류/빈 성공·재시도·체크 상태·저장 상태·뒤로 가기를 다룬다. 공통 UI 규칙을 따르고320/390/1440 CSS px·Enter/Space·44px·가로 넘침을 가능한 범위에서 확인한다. 실제 AT/기기와 구분한다.

## 9. 경계
저장 전 진행 중이던 GET의 기존 취소와 저장 후 새 GET을 구분한다. 새 GET이 ACK 전/후에 돌아오는 경우,연속 toggle/모두 해제·실패/재시도·이탈 후 ACK·계정 변경을 다룬다. 아직 확인하지 못한 별개 문제는 구현하지 않는다.

## 10. 테스트
| ID | 동선 | 실제 결과 |
|---|---|---|
| T-1 | 첫/캐시 조회 실패→Enter 재시도 | 세 폭 cold 실패/보류/재실패/성공에서 같은 Retry DOM·초점 유지,연타 추가 GET0.캐시 실패390 추가1건도 D5대로 명시 오류·칩0/재조회 후[n] 복구·추가쓰기0 |
| T-2 | POST 보류 뒤 stale 재진입·후속 선택 | 세 폭 저장 중 실제 OTT GET0·티빙 선택 유지,디즈니 추가까지[n,t,disney] 정확2POST/최신1회 추가 저장.옛 GET 이후의 선택 소실 경로 차단 |
| T-3 | 실패/연속 선택·직렬 큐·화면 이탈 | 세 폭 D7 마지막 성공값 rollback·대기 의도 폐기/오류토스트,이후 최신 큐 추가1회·같은 계정 이탈 후 ACK 유지.계정별 최대 동시쓰기1 |
| T-4 | 계정A 보류→B·늦은A응답 |390: B 독립 선택/저장,늦은A ACK·대기 의도가 B에 섞이지 않음·A 재진입도 자기 저장값 |
| T-5 | 성공[]·키보드/정상 idle 새 조회 |390: Enter 선택/해제·프로필 미설정 왕복,저장 종료 후 fresh GET의 새 baseline[wavve]를 받아 다음[wavve,disney] 저장 |
| T-6 |3폭·관련/완료 검사 |최종13고유/13실행·가로 넘침0,새 Retry3개 실측152.625×44px.기존 순수33/33·격리 전체2338/type/lint/export 통과.원본/실제commit gate는 증거 별도 |
T-1의 캐시 읽기1건은 기존 테스트 표의 검증 공백을 보완한 것이다.기존12 함수/fixture 전체 prefix를 그대로 보존해 재실행하지 않고 같은 제품 빌드에서 추가1건만 확인했다.

## 11. 변경 파일
기본7파일: app/settings/subscribed-otts.tsx,src/hooks/useSubscribedOtts.ts,scripts/qa/subscribedOttSettingsJourney.cjs,본 명세·가이드·목차1행·작업기록5줄. utils/subscribedOtt와 기존 순수 테스트는 읽어 재사용하되 변경하지 않는다. 공유 훅 소비자는 회귀로 확인하고 서비스/SQL/다른 제품 화면은 바꾸지 않는다.

## 12. 결과
현재HEAD의441개 app/src가136 최종 합성 export와 같음을 확인해 기준선 빌드/검사를 재사용했다.기준선390에서 초기[n]→티빙 POST[n,t] 보류→실제 새 GET[n] 완료→티빙 해제→후속 디즈니 POST[n,disney]로 의도까지 잃는 순서를 재현했다.콜드 Retry Enter 뒤 BODY 초점 유실도 확인했다. D7 rollback·직렬 큐·이탈 ACK는 기존 정상 대조다.옛 빌드의 별도 strict1건은 티빙 checked=false / expected=true에서 직접 종료1이었다.

공유 controller의 현재 pending 선택을 읽을 수 있게 하고,저장 중 새 읽기는 실제 HTTP를 보류해 낙관값을 유지한다. ACK/실패는 해당 조회를 취소한 뒤 owner/Query 객체를 재확인하고 기존 큐·rollback을 처리한다. 정상 idle GET·D5 groups/isReady fallback·서비스 payload·nextSubscribedOttWrite는 그대로다.설정의 Retry는 분기 밖 같은 버튼과 cancelRefetch:false로 초점/중복 읽기를 보호한다.

같은 동결 제품 소스/번들에서13고유/13실행 동선이 통과했다.기존12 QA prefix와 완료 결과를 유지하고 캐시 읽기1건만 별도로 추가했다.정확히 허용된 합성 profiles POST20회(200×17·의도된503×3)가 있었으며,추가 캐시 조회는 쓰기0이다.미허용 쓰기/외부 요청 시도·fixture/page/hydration 오류·가로 넘침0,source441/정적42자산은 전후 동일하다.실제 DB 쓰기나 RLS 검증으로 해석하지 않는다.

기존 관련 순수33/33과 격리 전체2338/type/lint/export가 통과했다.원본 및 실제 코드commit worktree 결과·파일/범위 검사는 증거에 별도로 기록한다.준비 단계 중복 선언 구문 오류는 실행 전 수정해 UI 시도0이며 최종13 분모에 섞지 않았다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-otts137-xf8z3lux/evidence`의 `ownQA/final-aggregate-13.json`, `ownQA/physical-run-ledger-13.json`, `ownQA/cached13-append-proof.json`, `final-ui-proof.json`, 전체 검사·범위·커밋 기록.

## 13. 미검증
| 범위 | 확인 수준 |
|---|---|
| 웹 Chromium320/390/1440 | 합성 headless13동선.프로필→설정/헤더 이전·Enter만 실제 확인 |
| iOS/Android 실기기·Safari·OS키보드·AT | 미검증.사용자 맥 GUI/기기를 사용하지 않았음 |
| 실제 Auth/DB/RLS·원자적SDK경계 | 미검증.합성 계정·fakeMemory·HTTP 순서의 화면 격리만 확인 |
| 모든 Tab/Space 순서·전 조작부 겹침 | 전수 확인하지 않음.새 Retry 실측과 표의 지연/이탈 표본만 확인 |

117/출시 결정과 이전 화면의 미검증은 유지한다.결제·제공처 실제 접속·서버/DB 동작은 변경하거나 조회하지 않았다.다음 독립 후보는 기존 닉네임 변경 폼의 검증/저장 실패 복구이며 아직 재현하지 않았다.

## 14. Codex 실행 지시
### READ FIRST / GOAL
공통 UI 규칙·가이드의137 직접 지정·74 D5~7/저장/오류 계약·설정/공유hook/service·관련 순수 테스트를 읽는다. 설정 화면의 재현된 읽기/쓰기 충돌과 복구만 고친다.
### STEP
1.HEAD/status·19해시·인덱스를 기록하고 별도 archive를 만든다. 기존 검증 재사용은 소스 일치로 증명한다.
2.실제 모의 진입점에서 실패와 정상 rollback 대조를 먼저 기록한다. 준비 오류/새 결함/정상을 구분한다.
3.11장7파일 안에서 최소 수정한다. D5~7·서버·쓰기 형식/직렬 정책은 변경하지 않는다.
4.10장 표와 관련 순수 검사를 확인한다. 완료에 npm test/typecheck/lint·격리 export·headless를 실행한다. Node 장애는 verify.py --node-bin /opt/homebrew/opt/node@24/bin을 사용하고 전역 설정은 바꾸지 않는다.
5.선별 전체가 검증되면 원본 로컬에 적용하고 그7파일 후보 blob만 커밋한다. 실제 코드commit의 별도 worktree에서 검사하고 own자원만 정리한다.
### DoD
실제 baseline 결함→수정 후 통과·D5/D6/D7 대조·UI-13.2 신규 토큰/Alert 위반0·웹/앱 미검증 구분·기존19/인덱스/서버 보존·선별 코드commit 독립 검사.
### 보고 항목
가이드8장 진행표→실제 화면 변화/재현 전후→T표/실제 검사→파일/커밋·기존 변경 보존→미검증/기존 결정·다음 독립 화면 후보 순서로 보고한다.
### 금지
운영/실DB/외부 제공처·결제·맥 GUI·기존 서버·원격/배포 상태 조회·push·배포·운영 마이그레이션·다른 작업 혼입 금지. 재현되지 않은 기능 확장과 검사 기준 완화는 하지 않는다.
