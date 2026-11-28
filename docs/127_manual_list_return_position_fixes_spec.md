# 127. 직접 등록 작품 상세에서 목록 위치 복귀

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~126 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [비공개 직접 등록](117_private_manual_content_registration_spec.md), [목록 실패 복구](126_manual_list_read_recovery_fixes_spec.md), [핀 목록 복귀](107_pin_list_return_position_spec.md).

## 1. 문제 정의
126에서 실제 재현한 직접 등록 목록→상세→헤더 뒤로의 위치 유실을 고친다. 합성90행의 검색 결과에서 ID …126024/Y71/scroll6500으로 출발해도 변경 전125와126은 각각 scroll440/Y6131·516/Y6055로 돌아왔다. 검색은 남지만 같은 작품 근처에서 탐색을 잇지 못한다.

## 2. 근본 원인
ManualRow는 ID만으로 상세에 push하고 ManualContentListScreen은 실제 출발 이력·행 ID·상대 위치를 기록하지 않았다. Stack/FlashList 재배치에서 offset이 바뀌어도 돌아갈 근거가 없다. 일반 useListScrollRestoration은 출발 권한을 구분하지 않고, 행 수가 줄어드는 경우 준비 대기가 끝나지 않을 수 있어 그대로 연결하지 않는다.

## 3. 재현 시나리오
126의 변경 전/후 독립 비교1쌍을 재사용한다. 같은 합성 검색어로 긴 목록 중간 작품을 연 뒤 헤더 뒤로를 누르고 query·stable ID/Y·scrollTop을0~900ms 관찰한 근거다. 이번에 같은 기준선을 반복하지 않는다. 구현 후에는 헤더와 브라우저 Back/Forward·명시 목록 버튼을 구분해 확인한다.

## 4. 설계 결정
### D-1. 실제 행 출발과 정확한 이력만 권한으로 사용한다
manual 전용 메모리 Zustand에 계정·query·원본 sourceEntry·대상 ID·detailEntry·visit/phase·ID/상대 Y snapshot 한 개만 둔다. 행 열기 때만 기록하며, 정확한 상세 entry를 거쳐 같은 sourceEntry로 복귀할 때만 사용한다. 같은 URL의 새 entry·다른 작품·무관한 경로·계정 전환은 무효다. 브라우저 Forward로 검증된 상세 entry를 다시 방문하면 visit을 증가시켜 다음 Back을 구분한다.
### D-2. 준비된 현재 목록에서 같은 ID 주변을 복원한다
107의 순수 resolvePinListAnchor/pinListRestoreOffset·history entry/leaf key 도구와 준비 후 bounded job 패턴을 재사용한다. query를 먼저 적용하고 Query/FlashList onLoad·양수 viewport/content·현재 행 layout을 확인한 뒤 최대24회 보정·연속3회 안정 확인으로 종료한다. 삭제된 행은 예전 ID의 가까운 생존 이웃(next 우선), 모두 없으면 안전한0이다. 웹에서는 완료한 대상 버튼에 preventScroll로 초점을 둔다.
### D-3. 사용자 조작이 진행 중 복원보다 우선한다
검색 변경·drag·웹 wheel/touch/pointer/탐색 키·하단 재조회는 복원 job/예약 RAF를 취소한다. 돌아온 목록에서 새 검색과 실제 scroll snapshot은 다음 검증된 visit의 기준이 된다. 비활성 화면·Query 미준비·옛 query의 scroll을 새 기준으로 쓰지 않는다. 사용자 조작 뒤 이전 job을 다시 적용하지 않는다.
### D-4. 명시 목록 복귀도 출발이 확인된 경우만 원래 entry로 돌아간다
기존 router.replace는 상세 entry를 유지해 source와 달라진다. owner·대상 ID·현재 detailEntry·detail phase가 정확하고 canGoBack이면 명시 목록 버튼·삭제 성공 callback이 router.back을 사용한다. 그 밖에는 기존 replace('/library/manual') 기본값이다. 기존 dirty 이탈 확인·저장/삭제 권한은 그대로다. 헤더의 일반 직접 진입 fallback은 바꾸지 않는다.
### D-5. 저장 수명은 현재 document/앱 메모리에 한정한다
외부 저장·local/sessionStorage·URL query·새 API 쓰기/요청을 추가하지 않는다. 새로고침·새 document/탭·프로세스 재시작에는 복구 권한이 없다. 같은 계정으로 돌아와도 계정 전환 전 권한은 부활하지 않는다.117·124~126의 데이터·초안·명시 저장/조회 계약과 기존 사용자 변경을 보존한다. D-N 변경이 필요하면 멈추고 보고한다.

## 5. 기각한 대안
URL 일치만으로 복원·focus마다 공용 offset 적용·가짜 SavedPinScope 사용·핀 전용 store 수정·원문 query 영속 저장·무한 보정·사용자 조작 뒤 강제 스크롤·목록/캐시 삭제는 기각한다.

## 6. 계약
ManualListDeparture의 owner/sourceEntry/targetId/detailEntry/query/snapshot/visit/phase를 manualListRouteTransition·manualListReturnFor·manualListDetailFor로 판정한다. store는 실제 auth/owner를 다시 확인한다. root는 이미 커밋된 경로/entry를 관찰하고 popstate bridge는 router remount 전 전이를 기록한다. hook은 현재 query와 filtered rows를 소유하며 실제 row click의 snapshot만 기억한다. 사용자의 새 query는 이전 anchor를 무효화하고 다음 실제 scroll로 갱신한다.

## 7. 데이터 모델 / SQL
변경 없음. 공개 메타데이터·117 비공개/RLS·생성/시청/삭제 서비스·누적 회차 NULL/0·Query 키/페이지 전체 읽기·124 ACK·125/126 실패 복구는 바꾸지 않는다. 로컬 합성 GET만 사용하며 운영 DB·migration은 실행하지 않는다.

## 8. 화면 명세
시각 배치/문구/스타일은 유지한다. 기존 행의 ‘기록 열기’에 실제 출발 capture와 focus 대상 nativeID를 연결하고 FlashList callbacks에 manual 복원을 연결한다. 입력·목록/실패 하단 버튼은 기존 모습이며 사용자 조작 시 복원 취소만 추가한다. UI-1~UI-13을 따른다.

## 9. 엣지 케이스
| ID | 상황 | 기대·테스트 |
|---|---|---|
| E-1 | 헤더·브라우저 Back/Forward | 검증된 entry/visit·검색·같은 ID/Y·웹 초점 복원. T-2 |
| E-2 | 새 검색/스크롤·복원 중 사용자 입력 | 가장 최근 의도 우선·취소 job 재개0. T-3 |
| E-3 | 대상 삭제·모든 행 없음·조회 지연 | 준비 후 가까운 생존 ID/안전0·무한 대기 없음. T-4 |
| E-4 | cold/direct/reload·다른 entry/무관 경로 | 복원 권한 없음·기본 목록. T-1/T-5 |
| E-5 | A→B→A·늦은 응답 | owner 경계·권한 초기화·타 계정 검색/행 노출0. T-6 |
| E-6 | 명시 목록·삭제 성공·dirty 이탈 | 정확한 상세 출발만 원본 entry, dirty 취소 유지. 실제 삭제 쓰기 범위는 미검증 구분. T-7 |
| E-7 | 캐시 실패·재조회·prepend |126 사용자 수동 읽기/검색/위치 계약 보존·쓰기0. T-8 |

## 10. 테스트 표
모든 행을 실제 결과 또는 미실행 이유와 연결한다. 아래는 계획이고 실제 실행/재사용·후보 버전은13장에 기록한다.
| ID | 방법 | 수용 기준 |
|---|---|---|
| T-1 | pure 전이/권한·기존 기준선 | entry/owner/phase/직접 진입·명시 복귀 조건,126 독립 비교 재사용 |
| T-2 |320/390/1440 CSS px | 각 headerBack과 별도 browserForward→Back의 query/ID/Y·초점 복원 |
| T-3 | 돌아온 뒤 새 query/scroll·public Clock으로 RAF 보류 중 Tab/wheel | 다음 visit은 새 기준·기존 job이 새 조작 덮기0 |
| T-4 | 실제 stale/focus 합성 GET으로 anchor 삭제/모두 빈 결과 | 가까운 생존 이웃·안전0, Query/레이아웃 미준비 시 보정 없음 |
| T-5 | cold 상세·reload 뒤 명시 목록, 무관/새 entry pure 검사 | 과거 query/offset 적용0·새 외부 저장0, UI 없는 동선은 소스 검사로 구분 |
| T-6 | SDK A→B→A 합성 전환 | 다른 계정 노출0·A의 이전 권한 재생0, 실제 Auth/RLS 검증 아님 |
| T-7 | 실제 출발→명시 목록·dirty005 이탈 취소/버림 | 같은 source query/위치 복원·초안 보호·쓰기0. 삭제 성공 callback은 helper 공유/소스 근거와 실제 DELETE 미실행 구분 |
| T-8 |126 캐시 실패·수동 재시도/prepend | 기존 검색/현재 항목·하단 Action·읽기/쓰기 계약 유지 |
| T-9 | 관련 순수/ARIA·타입/린트·격리 export·범위 감사 | 기능 관련 검사만, 원본/인덱스/기존 서버 보존 |

## 11. 변경 파일 목록
제품5: app/_layout.tsx, src/components/library/ManualContentScreens.tsx, 새 src/hooks/useManualListReturn.ts·src/stores/manualListReturnStore.ts·src/utils/manualListReturn.ts. 새 순수 test·scripts/qa/manualListReturnJourney.cjs와 본 명세·docs/04_architecture.md·08_frontend_architecture.md·README.md·development_next_steps.md를 합해 총12파일이다. 기존 공용 복원·pin/store·서비스·SQL·QA는 수정하지 않는다.

## 12. 범위 밖
다른 목록의 복원·검색 해제 전 위치·직접 등록 제목/진도/삭제 정책·서버 동시 편집·스키마·호스팅/빌드 환경·전역 설정·자동 저장/조회는 바꾸지 않는다. native 초점/실기기·운영 확인을 합성 웹으로 대신 주장하지 않는다.

## 13. 실제 결과·미검증
원본 로컬에 제품5파일과 pure 회귀를 반영했다.126의 기존/후보 위치 유실 비교를 재사용했으며 같은 기준선은 반복하지 않았다. v1 첫3폭 **3/3**에서 headerBack과 browserForward→Back 모두 query/같은 ID/Y·버튼 초점이 복원됐다.320/390은 scroll6500/Y71,1440은 scroll6500/Y287이다.

독립 검토에서 기존 명시 목록/삭제 성공의 router.replace가 상세 entry를 유지해 권한을 잃는 경계를 확인했다. v2는 순수 manualListDetailFor와 auth wrapper를 추가해 정확한 본인 상세에서만 원래 entry로 back하도록 보완했다. 일반 직접 진입은 기존 기본값이며 저장·이탈 확인을 우회하지 않는다.

최종v2 **단일10/10·종료0**이다. 남은7만 선택하려던 QA 정규식이 첫3도 포함해 v2 전체10이 실행됐다. 물리 실행은 v1 3+v2 10=13, 고유10이며 이 선택 오류와 원자료를 분리해 기록했다. 추가 UI 재실행은 하지 않았다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 최초 전이9/9·추가 명시 상세 권한3개를 포함한 최종 pure12/12. owner/entry/phase·동일 URL의 새 entry·무관 경로/다른 대상·메타데이터 불변을 확인.126 기준선1쌍 재사용 |
| T-2 | 최종v2도3폭 headerBack·Forward→Back 모두 query/같은 행 Y·실제 scroll6500·대상 버튼 초점 유지. 가로 넘침/쓰기0 |
| T-3 | 복귀 후 새 query와 실제 scroll을 다음 history visit에도 적용. 별도 public Clock으로 RAF만 보류한 상태에서 positive viewport/가시성을 확인하고 Tab+wheel로 취소한 뒤 옛 위치 점프0. Tab/wheel 독립 실험이나 물리 키보드가 아님 |
| T-4 | 실제 stale/focus GET의 합성 서버 상태 변경으로 삭제된 앵커의 다음 생존 이웃 복원·모든 행 없음의 안전0 확인. 실제 DELETE/운영 삭제는 실행하지 않음 |
| T-5 | cold 직접 상세·full detail reload 뒤 명시 목록은 빈 검색/기본 위치. 새 external storage/URL 파라미터 없음은 소스와 UI로 구분. 앱에 없는 ‘무관 화면→같은 상세 새 entry’ 링크를 만들지 않았고 해당 세부는 pure/소스 검사만 수행 |
| T-6 | 기존 SDK 저장소+SIGNED_IN BroadcastChannel의 A→B→A로 실제 subscriber/Query clear/계정별 mount를 통과. B/A 모두 과거 권한 재생·타 계정 내용/검색 혼입0. 보류한 늦은 A GET은 이번에 새로 실행하지 않았으며126 취소 근거·같은 Query/서비스와 새 owner 초기화 소스로 구분. 실제 Auth/JWT/RLS 증명 아님 |
| T-7 | 실제 출발→상세 dirty005→명시 목록의 버림 취소는005/상세 유지·쓰기0, 명시 버림은 같은 source query/ID/Y 복원. 삭제 성공 callback도 같은 helper를 사용함을 소스로 확인했으나 실제 DELETE 성공 후 복귀는 미실행 |
| T-8 | 복원된 목록에서126 캐시503→명시200+prepend 뒤 query/현재 항목·하단 읽기 계약 보존·쓰기0 |
| T-9 | 최초 관련86/86·v2 변경 helper12/12·최종 타입/린트·v1/v2 격리 export 종료0. 기존 EpisodeProgressCard:71 경고1. 최종 QA 구문/파일 린트0·문서 guard5/5·12파일 범위/diff·HEAD/인덱스/원본-후보558소스 감사 |

서버 상태는 합성90행과 HTTP interception뿐이다. 최종v2의 목록 GET18(20017·5031)·상세 GET16이며 모두 fixture 응답 완료, 취소0이다. API 쓰기·허용되지 않은 외부 요청·fixture/페이지/수화 오류0이며 새 manual 복원용 영속 저장은 없다. 기존 Auth/104 저장소의 원래 동작까지 쓰기0으로 주장하지 않는다. 실제 계정·Supabase·운영 상태는 사용하지 않았고 전체 앱 테스트·117 DB/등록 전체를 반복하지 않았다.

| 플랫폼 | 실제 확인 / 한계 |
|---|---|
| 웹320×640·390×844·1440×900 | 별도 정적 export/loopback port0·합성 계정·headless Chromium. 터치/viewport 에뮬레이션과 DOM ID/Y/scrollTop·버튼 초점 확인 |
| 웹375/768·Safari·실제 낭독기 | 이번 표본에 없음. 이전117 결과를 이번 코드의 새 통과로 세지 않음 |
| iOS/Android 세로 | 실기기·네이티브 키보드/inset·글자 확대·VoiceOver/TalkBack 미실행. GUI/기기 사용 제한으로 확인하지 못했으며 웹 preventScroll 초점을 native 증명으로 주장하지 않음 |

미검증: 실제 DB/Auth/RLS·운영 데이터/쓰기·실제 삭제 후 복귀·물리 네트워크·무관한 경로의 실제 SPA 새 상세 링크. 다음 가치 있는 검증 후보는 이번에 callback을 공유한 명시 삭제 성공 뒤 이웃 복귀를 별도 합성 환경에서 확인하는 것이다. 새로운 삭제 정책·자동 삭제는 제안하지 않는다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-return127-nfi04wo3/evidence`. v1 first-three·v2 단일10·각 후보 소스558/정적80 해시·명령·기존126 재사용·verification.json·최종 범위 기록을 보존하며 임시 폴더는 영구 보존물이 아니다. Mac GUI/캡처·기존 서버·원격/운영/배포 상태·Git stage/commit/push/배포를 사용하지 않았다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
126에서 확정한 직접 등록 상세→목록 위치 유실만 수정한다. `docs/00_ui_style_rules.md`, AGENTS.md, 본문 D/E/T 전부와117·126·107, 실제 manual 화면/새 helper/store/hook·root 관찰·기존 pin 순수 geometry를 먼저 읽는다.
### 시작·STEP·불변 조건
1. pwd/root/status/HEAD·인덱스/기존 변경 해시·하위 지침을 확인한다.126 실제 기준선과 중복 구현을 먼저 검토한다.
2. T-1 pure 회귀를 먼저 검증하고 D-1~D-5의 실제 출발·계정·history·사용자 취소 경계를 적용한다. 새 저장소/공용 도구 정책은 늘리지 않는다.
3. 별도 소스/합성 설정 export·port0/headless에서 T-2~T-8을 표적 검증한다. 버전별 근거를 분리하고 불필요한 전체 재실행을 피한다.
4. T-9 검사·12파일 diff/비대상/원본·후보/인덱스 보존을 확인하고13장·목차·04/08·최신 작업 기록에 실제 결과를 남긴다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/manualListReturn.test.ts src/utils/pinListReturn.test.ts src/utils/listScrollPosition.test.ts src/utils/manualContent.test.ts src/utils/reviewBrowserTraversalGuard.test.ts src/utils/saveDeadline.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/manualListReturnJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/manualListReturnJourney.cjs
git diff --check
```
QA에는 후보 export/같은 rewrite·증거 경로·설치된 Playwright/Chromium·test-name-pattern을 지정한다. `npm run build -- --clear`는 .env 없는 별도 복사본/합성 공개 설정에서만 실행한다. 후속 수정은 영향받는 검사만 재실행하고 전체 앱 테스트는 반복하지 않는다.
### DEFINITION OF DONE
- [ ] T-1~T-9 실측/재사용/미실행·후보 차이·읽기/쓰기·이력/초점을 구분했다.
- [ ] 실제 출발·같은 owner/entry·query 선적용·layout 준비·사용자 우선·안전한 기본값을 지켰다.
- [ ] UI-13.2 토큰/Alert 추가 위반0줄, 웹/iOS/Android 확인 표와 미실행 이유를 보고했다.
- [ ] 12파일 범위·기존 변경/인덱스/서버를 보존했다.
### 허용 파일 / 보고 / 금지
허용은11장의12파일뿐이다. 보고 순서는①변경/원본 반영②기준선 재사용과 T별 결과③실행 건수/종료/증거/버전 차이④query/위치/초점/owner/직접 진입과 읽기/쓰기⑤플랫폼별 한계/남은 문제/다음 후보다.
금지: 과거 위치 강제·URL만으로 복원·외부/영속 저장·자동 쓰기/재시도·범위 밖 수정·실데이터/외부 API·운영/원격/배포 상태 조회·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포/migration·설정/신뢰/계정 변경. 순수 테스트는 RN/Expo/Supabase runtime을 import하지 않는다.
