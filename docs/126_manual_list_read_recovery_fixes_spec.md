# 126. 직접 등록 목록의 조회 실패와 수동 복구

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~125 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [비공개 직접 등록](117_private_manual_content_registration_spec.md), [상세 캐시 복구](125_manual_cached_read_recovery_fixes_spec.md).

## 1. 문제 정의
직접 등록 작품 목록의 캐시가 남은 상태에서 최신 조회가 실패하면 헤더의 안내만 표시되고 수동 재시도가 없다. 긴 목록 중간에서 다른 화면을 거치지 않고 복구할 수 있어야 한다. 검색어·기존 결과·사용자가 현재 보고 있는 위치를 실패 때 지우지 않는다.

## 2. 근본 원인
`ManualContentListScreen`의 ErrorState 재시도는 `list.isError && !list.data`에만 연결되어 있다. 캐시가 있으면 FlashList 헤더에 조건부 Text만 추가된다. 목록은 owner Query의 전체 결과를 현재 query로 필터링하므로 별도 서버 검색 요청이나 오래된 검색어 복원은 필요하지 않다.

## 3. 재현 시나리오
1. 합성 계정으로 직접 등록 목록을 열고 여러 작품에 맞는 검색어를 입력한 뒤 긴 목록 중간으로 이동한다.
2. 설치 Query의 실제 stale/visibility 재조회에503을 반환하고 검색어·기존 행·현재 ID/좌표·재시도 유무를 관찰한다. 가상 시각과 document event는 OS 창 초점이 아니다.
3. 무캐시 첫503의 기존 ErrorState 재시도와 비교한다. 정상인 캐시/검색 유지 동작은 결함으로 분류하지 않는다.

## 4. 설계 결정
### D-1. 캐시가 있는 목록의 복구 조작을 목록 바깥 하단에 유지한다
`list.data !== undefined`일 때 FlashList의 하단 형제 View에 같은 Action을 계속 표시한다. 빈 배열도 유효한 캐시다. 위로 스크롤하거나 화면을 나가지 않고 복구할 수 있도록 헤더의 조건부 실패 Text는 제거한다. 상태는 polite live region과 버튼 이름으로 알린다.
### D-2. 현재 검색과 사용자 조작을 유지한다
현재 owner Query의 `refetch({cancelRefetch:false})`만 호출한다. 읽는 중에는 loading/aria-busy와 `!list.isFetching` guard를 사용하고 native disabled로 초점을 빼지 않는다. 기존 FlashList·안정적인 ID key와 현재 query 필터를 사용하며 앱의 scrollTo/초점 강제 복원·이전 검색 스냅샷·자동 재시도/쓰기는 추가하지 않는다. FlashList 자체의 내부 위치 보정과 앱의 별도 복원 호출을 구분한다.
### D-3. 실패한 최신 조회와 확인된 빈 결과를 구분한다
기존 결과는 남기되 캐시가 빈 배열이거나 현재 검색 결과0인 경우 ‘이전에 불러온 목록’이라는 범위와 최신 조회 실패를 설명한다. 무캐시 첫 오류의 ErrorState·로딩·정상 빈 결과는 기존 계약대로 유지한다.117 계정별 mount/키·소유자 검사·명시 저장·비공개 경계,124/125 상세와 SQL은 변경하지 않는다. D-N 변경이 필요하면 멈추고 보고한다.

## 5. 기각한 대안
캐시 삭제/목록 재마운트·실패 때 전체 로더·헤더로 강제 이동·요청 시작 시 위치를 응답 뒤 강제 적용·읽기 중 native disabled·검색어를 Query key에 추가·공용 ErrorState나 Query 설정 변경은 기각한다. 다른 화면의 저장과 데이터 정책은 이 결함의 해결에 필요하지 않다.

## 6. 계약
버튼 이름은 정상 ‘목록 다시 불러오기’, 조회 중 ‘목록 불러오는 중’, 캐시 재조회 실패 ‘최신 목록 조회 실패 · 다시 시도’다. 동시 클릭은 기존 Query의 pending 요청을 재사용하며 읽기 외 API 쓰기0이다. 응답은 현재 query로 필터링한다. 사용자 스크롤·검색 변경을 요청 당시 상태로 되돌리지 않는다. 삭제된 앵커나 완전히 바뀐 목록에서 예전 항목의 정확한 좌표까지 보장하지 않는다.

## 7. 데이터 모델 / SQL
변경 없음.117 migration·인가·owner/id·페이지 전체 읽기·제목/구분 정책·누적 회차 NULL/0·서비스·hook 바이트를 보존한다. 실제 DB/RLS나 운영 상태를 조회하지 않는다.

## 8. 화면 명세
기존 목록·검색 입력·등록 진입을 유지한다. 하단 복구 영역은 공통 간격 토큰과 safe-area inset을 사용한다. 캐시 실패/검색0에서는 ‘이전에 불러온 목록에서 검색 결과가 없어요’, 캐시 빈 배열에서는 ‘이전에 불러온 목록이 비어 있어요’와 재조회 안내를 표시한다. UI-1~UI-13을 따른다.

## 9. 엣지 케이스
| ID | 상황 | 기대·대응 |
|---|---|---|
| E-1 | 깊은 검색 결과에서503 | 결과/검색 유지·하단 재시도 접근·현재 위치 관찰. T-1/T-2 |
| E-2 | 조회 중 연타·재실패·키보드 | GET 중복0·동일 버튼/초점·재시도 유지. T-2/T-3 |
| E-3 | 응답 전 사용자 스크롤/검색 변경 | 가장 최근 조작 유지·옛 검색/위치 적용0. T-4 |
| E-4 | 새 행 추가·앵커 삭제 | 남은 ID는 설치 목록 보정 사용·삭제는 안전한 목록, 강제 옛 앵커 없음. T-4 |
| E-5 | 무캐시 오류·캐시[]·필터0 | 서버 실패와 확인된 없음 구분·수동 복구·입력 유지. T-1/T-5 |
| E-6 | 상세 왕복·계정/늦은 응답 | 기존 탐색/owner 격리 유지·인증 근거 한계 구분. T-6 |

## 10. 테스트 표
모든 행을 실제 결과 또는 미실행 사유에 대응한다. 아래는 계획이며 실제 고유 동선·실행/재검증 건수는13장에 기록한다.
| ID | 방법 | 수용 기준 |
|---|---|---|
| T-1 | 같은 소스 기준선 cached503/무캐시 오류 대조 | 실제 실패·정상 유지·누락된 복구 조작을 분리 |
| T-2 |320/390/1440 CSS px 깊은 목록에서 실패→수동 성공 | 검색·기존 행·현재 ID/위치 유지·하단44px 접근·가로 넘침0·쓰기0 |
| T-3 | held GET·연타·재실패·Enter | pending GET1·busy 전달·버튼 초점/새 입력 초점 유지·다음 수동 복구 가능 |
| T-4 | held 응답 전 새 스크롤/검색·삽입/삭제 | 현재 query와 현재 조작 우선·오래된 복원 강제0 |
| T-5 | 무캐시503→200·캐시[]/필터0의503→200 | 기존 최초 복구 보존·오래된 빈 캐시와 확인된 빈 결과 구분 |
| T-6 | 상세 왕복·owner 변경/늦은 응답 | 기존 데이터/탐색 경계 보존, 새 UI/소스 확인·117 근거 재사용을 구분 |
| T-7 | 관련 검사·격리 export·범위 감사 | manual9 등 관련58건·타입/린트·QA 구문·diff·소스/인덱스 보존 |
웹은 합성 headless Chromium 표본이다. iOS/Android 앱의 키보드·inset·낭독기·Safari는 미검증 이유를 별도 기록한다. pure 구현을 복제하는 새 테스트는 만들지 않는다.

## 11. 변경 파일 목록
총5파일: `src/components/library/ManualContentScreens.tsx`, `scripts/qa/manualListReadRecoveryJourney.cjs`, 본 명세, `docs/README.md`, `docs/development_next_steps.md`.

## 12. 범위 밖
다른 화면의 입력/조회·후기/핀·등록·진도/삭제·권한/공개·스키마·Query 설정·페이지네이션·동시 서버 편집은 변경하지 않는다. 기존 변경·인덱스·기존 서버를 보존한다. 정상 동선을 반복하거나 새 기능을 추측해 추가하지 않는다.

## 13. 실제 결과·미검증
기준선390px **2/2**를 먼저 관찰했다. 합성90행의 긴 검색어로 깊은 목록을 본 뒤 실제 stale/visibility GET503에서도 검색어와 ID …126024의 Y71은 유지됐다. 헤더242→270과 scroll6500→6528은 FlashList 내부 보정으로 상쇄됐다. 다만 경고는 viewport 밖 헤더에 있고 수동 retry는0이었다. 기존 focus200+prepend도 같은 Y를 유지했으며 수동 복구로 세지 않았다. 무캐시503→기존 ErrorState retry→200/90행은 정상 대조다.

제품 변경은 목록 화면 한 함수에만 반영했다. 캐시가 있으면 하단 형제 Action을 계속 유지하고, 실패/조회 중/정상 이름과 polite·busy를 전달한다. 캐시[]와 실패 뒤 검색0도 이전 조회 범위를 설명한다. 기존 검색·stable ID/FlashList·Query/hook/서비스·상세 입력/ACK·SQL은 보존했다. 별도 스크롤/초점 복원이나 새 API 쓰기는 없다.

후보 최초9개 중7개 통과·2개 실패였다.1440 실패는 QA wheel의 X250이 중앙 목록 밖을 가리킨 준비 오류로, 실제 입력/스크롤 영역의 중앙 좌표로 고친 뒤 그1건만 통과했다. 따라서 수동 복구 등 **고유8동선 통과(최초7+보정1)** 이며 최종 단일9/9 실행이라고 부르지 않는다. 나머지 상세 왕복1건은 아래처럼 실제 미해결로 분리했다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 기준선2/2: 캐시/검색/항목 위치는 정상, 깊은 화면의 안내·수동 복구 누락 확인. 무캐시 기존 복구 정상 |
| T-2 |320/390/1440px 깊은 목록503→명시200+prepend 뒤 같은 ID/Y·검색 유지. 하단 버튼44px 이상·가로 넘침/목록 가림0, 같은 BUTTON/초점 유지·header 높이 불변 |
| T-3 | held GET에서 click3회·Enter/추가 click도 GET1, native disabled=false·aria-busy=true, 재실패 뒤 다음 명시 성공·같은 버튼 초점 유지. 모든 쓰기0 |
| T-4 | 조회 중 실제 wheel 스크롤 후 더 최근 검색어 ‘작품 07’로 변경·입력 초점 유지. 응답 뒤 현재 검색의070~079 결과/현재 앵커를 유지. 스크롤만 바꾼 뒤 응답·앵커 삭제/완전 재정렬 표본은 미실행이며 앱의 옛 상태 강제 적용 코드0을 소스로 확인 |
| T-5 | 캐시[]도 하단 복구를 제공하고 실패한 빈 캐시·검색0과 정상200 검색0을 구분. noCache503에서는 기존 retry만 보이며200 후 하단 Action이 생김 |
| T-6 계정 | A 수동 GET 보류→기존 SDK 저장소+SIGNED_IN BroadcastChannel→실제 앱 subscriber/Query clear/계정별 mount→B 목록·빈 검색. A GET의 예상 net::ERR_ABORTED 후 늦은 응답 시도에서도 A 제목/검색/pending/실패 혼입0. 실제 Auth/JWT/RLS 증명은 아님 |
| T-6 상세 왕복 | 검색은 유지되나 목록 위치 유실 **실패**. 후보의 보정 재검증과0~900ms 표본에서도 지속. toolbar/실패 조작 없는 독립 왕복을 변경 전125 export·후보126에서 각1회 비교해 둘 다 재현: scroll6500/Y71→기존440/Y6131, 후보516/Y6055. 이번 변경에서 새로 생긴 회귀라는 근거는 없으며 별도 수정 없이 다음 우선 과제로 남김 |
| T-7 | 관련58/58·타입/린트·격리 export 종료0, 기존 EpisodeProgressCard:71 경고1. 최종 QA 구문/파일 린트0·문서 guard5/5·diff/해시 감사. 문서 guard 최초4/5는 작업 기록 삽입이 소개문의 rg 예제에 들어간 문제로, 기존 바이트를 보존해 실제 첫 heading 앞에 옮겨5/5로 보정 |

통과8동선의 목록 GET 시도는24건이다. fixture 전달 완료23건(20015·5038)과 SDK 계정 전환의 예상 A GET 취소1건을 구분하며 쓰기0이다. 시도 당시 설정된200을 취소된 요청의 실제 응답으로 세지 않는다. 상세 왕복·독립 비교의 읽기는 별도 원자료다.

독립 왕복 진단2건의 exit0은 관찰 완료이지 위치 복귀 통과가 아니다. 원자료는 최초 실패·보정·변경 전/후 진단을 분리 보존한다. Query/DOM을 직접 주입하거나 기대를 완화해 왕복을 통과시키지 않았다. 계정·목록 GET과 명시 재조회 외 쓰기0, 허용되지 않은 외부 요청·fixture/페이지/수화 오류0인지를 개별 실행 기록에서 확인한다.

| 플랫폼 | 실제 확인 / 한계 |
|---|---|
| 웹320×640·390×844·1440×900 | 별도 정적 export·합성 HTTP·터치/viewport 에뮬레이션 headless Chromium. 사용자 입력/버튼·초점·항목 ID/Y를 DOM으로 측정, Mac GUI/화면 캡처/OS 입력 없음 |
| 웹375/768·Safari/실제 낭독기 | 이번 좁은 표본에는 포함하지 않음. 기존117의4폭 근거를 이번 변경의 새 통과로 세지 않음 |
| iOS/Android 세로 | 실기기·네이티브 키보드·inset·글자 확대·VoiceOver/TalkBack 미검증. GUI/기기 사용 제한으로 실행하지 않음 |

실제 Supabase/Auth/RLS·물리 네트워크·장시간 무응답·운영 저장은 미검증이다.117 SQL/인가 근거는 재사용하며 새 DB 검증으로 주장하지 않는다. 전체 앱 테스트는 최신 관련 검사 우선 지시에 따라 반복하지 않았다. 원본 비대상 변경·인덱스·기존 서버·운영/원격/배포 상태·stage/commit/push/배포는 건드리지 않았다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-list126-qpgleadq/evidence`. baseline·candidate·보정·return-compare-baseline/candidate·product-source.json·verification.json·최종 범위 기록을 포함하며 임시 폴더는 영구 보존물이 아니다. 다음 우선 후보는 위에서 실제 재현한 직접 등록 상세→목록의 위치 복귀다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
직접 등록 목록의 확인된 캐시 실패 복구만 보완한다. `docs/00_ui_style_rules.md`, AGENTS.md, 본문 D/E/T 전부와117·125,19·11의 관련 절, 실제 Screen/hook/서비스·설치 FlashList를 먼저 읽는다.
### 시작·STEP·불변 조건
1. `pwd`, `git rev-parse --show-toplevel`, `git status --short`, HEAD/인덱스/기존 변경 해시·하위 지침을 확인한다.
2. 같은 소스의 실제 앱 진입점에서 T-1을 먼저 증명한다. 정상인 검색/캐시 유지나 기존 최초 재시도는 보존한다.
3. D-1~D-3의 목록 UI만 수정한다. 별도 복사본·합성 데이터/설정과 headless에서 T-2~T-6을 확인하고 승인 범위만 충돌 없이 원본에 반영한다.
4. T-7 검사 후5파일 diff와 원본/후보/인덱스 해시를 확인하고13장·목차·최신 작업 기록에 실제 결과를 남긴다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/manualContent.test.ts src/utils/reviewBrowserTraversalGuard.test.ts src/utils/saveDeadline.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/manualListReadRecoveryJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/manualListReadRecoveryJourney.cjs
git diff --check
```
QA에는 baseline/candidate mode·격리 export·같은 후보 rewrite·별도 증거 경로와 설치 브라우저를 지정한다. `npm run build -- --clear`는 `.env` 없는 별도 소스 복사본·합성 공개 설정에서만 실행한다. 관련 검사 우선이라는 최신 요청에 따라 전체 앱 테스트는 반복하지 않는다.
### DEFINITION OF DONE
- [ ] T-1~T-7 관찰·정상/결함·실행/재사용/미실행·GET/쓰기/초점/위치를 구분했다.
- [ ] 현재 검색/사용자 스크롤·캐시[]·owner·명시 쓰기·기존 상세 입력과 데이터 계약을 보존했다.
- [ ] UI-13.2 토큰·`Alert` 추가 위반0줄, 웹·앱 수동 확인 표·미실행 사유를 보고했다.
- [ ] 지정5파일 범위·기존 변경/인덱스·기존 서버 보존을 확인했다.
### 허용 파일 / 보고 / 금지
허용은11장5파일뿐이다. 보고 순서는①실제 변경/원본 반영②기준선/후보 T별 실제 결과③명령/건수/종료/증거/재사용④검색/위치/초점·읽기/쓰기·계정 범위⑤웹/iOS/Android 미검증·남은 문제/다음 근거 있는 후보다.
금지: 실패 은폐·캐시/입력 삭제·이전 위치 강제·자동 쓰기/재시도·범위 밖 리팩터링·정책/스키마 변경·운영/원격/배포 상태 조회·실데이터/외부 API·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포·설정/신뢰/계정 변경. 순수 테스트는 RN/Expo/Supabase runtime을 import하지 않는다.
