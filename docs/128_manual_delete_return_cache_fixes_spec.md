# 128. 직접 등록 삭제 성공 후 목록 캐시 정합성

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~127 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [비공개 직접 등록](117_private_manual_content_registration_spec.md), [상세 진도 재조회](124_manual_progress_refresh_fixes_spec.md), [목록 실패 복구](126_manual_list_read_recovery_fixes_spec.md), [상세→목록 복귀](127_manual_list_return_position_fixes_spec.md).

## 1. 문제 정의
127에서 미검증으로 남긴 실제 삭제 성공 후 목록 복귀를 합성 HTTP로 확인했다. DELETE200으로 본인 작품이 제거돼도 후속 목록 GET503이면 삭제한 카드가 다시 표시되고 그 카드로 초점까지 복귀한다. 추가로 마지막 검색 결과 삭제→검색 해제에서 남은 작품 데이터는 전달되지만 셀이 나타나지 않는 경로도 확인했다.

## 2. 근본 원인
기존 useDeleteManualContent.onSuccess는 상세 refetch:none·목록 invalidate만 했다. 후속 조회 실패는 기존 캐시를 유지하므로 확인된 삭제 ID도 남았고127 복원이 이를 유효한 앵커로 선택했다. 검색 해제의 후속 문제는 남은 데이터/필터 결과/FlashList data가1행인데 셀 DOM이0인 렌더 경로로 좁혔다. 서비스의 본인 삭제·0행 재삭제 성공과 실제 출발/이력 복원 정책은 정상 계약이다.

## 3. 재현 시나리오
1. 합성 본인90행 목록에서 긴 검색어로 scroll6500/Y71의 작품을 열고 ‘작품 삭제’를 명시 확인한다.
2. DELETE200·정확한 대상 ID 반환과 합성 서버90→89를 기록한 뒤 목록 GET503을 반환한다.
3. 같은 검색/원래 목록으로 돌아왔지만 서버에 없는 삭제 ID가 DOM1·Y71·초점 대상으로 남는지 확인한다. 운영 DB나 실제 사용자 기록은 사용하지 않는다.

## 4. 설계 결정
### D-1. 삭제 성공 응답 이후에만 정확한 ID를 제거한다
onSuccess를 async로 바꾸고 현재 계정 확인→동일 owner list Query만 exact cancel/await→현재 계정 재확인→기존 목록 캐시의 같은 owner/ID 제거를 수행한다. 이전 GET이 성공한 삭제를 되돌리지 못하게 한 뒤 기존 invalidate를 실행한다. 실패/불확실한 응답에서는 캐시를 미리 지우지 않는다.
### D-2. 기존 목록 캐시만 수정한다
setQueryData의 updater는 `rows?.filter(row => row.id !== id || row.user_id !== owner)`다. undefined는 undefined로 유지해 새 빈 캐시/Query를 만들지 않는다. 다른 행·다른 계정/Query·기존 순서/값을 바꾸지 않는다.117의 이미 없음0행 성공도 대상 부재가 확인된 응답으로 처리한다.
### D-3. 상세 편집기가 이탈할 때까지 기존 계약을 지킨다
detail cache를 null로 만들지 않는다. 성공 callback이 guard.leave를 실행하기 전에 Editor가 unmount되면 alive 검사 때문에 목록 복귀를 놓치기 때문이다. 기존 detail refetch:none·현재 계정/잠금·명시 삭제 확인·127 returnToList·dirty/진도 저장은 유지한다.
### D-4. 후속 조회 실패는 계속 알린다
확인된 삭제 ID는 제외하되 나머지는 이전 목록이며126 실패 표시/재시도를 유지한다.127의 가까운 생존 이웃·검색0/전체0의 안전한 위치를 사용한다. 새 자동 재시도·API 쓰기·영속 저장·삭제 정책/권한은 추가하지 않는다.
### D-5. 검색0에서 결과가 다시 생길 때만 레이아웃 캐시를 갱신한다
useManualListReturn.onQueryChange의 cancel 뒤/setQuery 전에, 현재 rows가0이고 새 query의 필터 결과가 양수일 때만 기존 FlashListRef.clearLayoutCacheOnUpdate를 호출한다. 설치2.0.2의 ‘다음 렌더 전·effect 밖’ 계약을 따른다. key remount·TextInput 교체·강제 스크롤·초점 이동·API 요청·node_modules/버전 변경은 없다. GET만으로0→양수가 되는 다른 경로까지 해결됐다고 확대하지 않는다. D-N 변경이 필요하면 멈추고 보고한다.

## 5. 기각한 대안
서버 목록 캐시 전체 clear/빈 배열 생성·refetch만 다시 시도·삭제 요청 전에 optimistic 제거·모든 Query 취소·detail 즉시 null·삭제 ID 영구 blacklist·오류 은폐는 기각한다. 같은 owner/id의 확정 부재만 반영한다.

## 6. 계약
useDeleteManualContent의 mutationFn/서비스/키는 그대로이며 성공 처리에서만 owner list의 이전 GET을 취소하고 정확한 캐시 항목을 제거한다. 계정 전환/화면 이탈 뒤에는 반영하지 않는다. setQueryData undefined가 Query build 전에 반환되는 설치 TanStack Query 동작을 소스로 확인했다. 기존 manual setData가 cancellation rollback 기준도 갱신하는 계약을 사용한다.

## 7. 데이터 모델 / SQL
변경 없음.117 본인 소유권/RLS·최소 grants·0행 재삭제·누적 회차 NULL/0을 보존한다. 새 합성 fixture는 DELETE를 특정 actor/owner/id에만 허용하고 POST/PATCH/RPC 등 다른 쓰기는 차단한다. 이는 실제 DB/Auth/JWT/RLS·SQL 삭제 검증이 아니다.

## 8. 화면 명세
새 조작부/문구/스타일은 없다. 명시 삭제한 카드가 후속 조회 실패에도 남지 않으며 같은 검색의 가까운 생존 이웃 또는 목록 첫 안내 근처로 돌아온다. 검색0·전체0·무캐시 최초 오류를 구분하고 초점/현재 위치의 관찰 결과를 기록한다. UI-1~UI-13을 따른다.

## 9. 엣지 케이스
| ID | 상황 | 기대·테스트 |
|---|---|---|
| E-1 | DELETE200 뒤 list503 | 확인된 삭제 ID0·다른 행/검색 유지·이웃 복귀·126 재시도. T-1/T-2 |
| E-2 | 마지막 행·필터0→검색 해제·전체0·DELETE[] | 다음/이전 이웃 또는 안전한0, 남은 카드 표시·입력 초점·0행 성공 유지. T-3 |
| E-3 | 삭제 확인 취소·503·중복 클릭/재시도 | 취소 쓰기0·실패 입력/캐시 유지·동시 DELETE 중복0. T-4 |
| E-4 | DELETE ACK 앞의 보류된 옛 GET | exact owner list 취소·옛 응답 재등장0·다른 값 보존. T-5 |
| E-5 | cold 직접 상세·목록 cache undefined | 새 empty cache 없이 실제 최초 GET/기존 오류 분기. T-6 |
| E-6 | pending DELETE A→B·늦은 A 응답 | B 기록/탐색/캐시 유지·현재 계정 재확인. T-6 |

## 10. 테스트 표
모든 행을 실제 결과 또는 미실행 이유와 연결한다. 후보 수는 계획이며 실제 선택/실행·재검증은13장에 기록한다.
| ID | 방법 | 수용 기준 |
|---|---|---|
| T-1 | 동일127-v2 export·합성 삭제 기준선 | 성공 ACK/서버 제거와 UI 삭제 ID 재등장 분리·비대상 보존 |
| T-2 |320/390/1440 CSS px 후보 | DELETE200→list503→이웃 복귀/같은 query·수동200, 삭제 ID0·다른 행/값 보존 |
| T-3 | 끝 항목·필터 마지막→검색 해제·전체0·이미 없음 | 생존 이전 이웃/안전0, 남은 행 표시·같은 입력/초점·추가GET0·검색/전체 없음 구분·기존0행 성공 |
| T-4 | 확인 취소·삭제 실패·005 초안·동시 클릭/재시도 | 취소 요청0·실패 캐시/입력 불변·명시 재시도만 성공 |
| T-5 | 옛 listGET 보류→DELETE ACK→후속 조회 | 취소 상태와 응답 시도 구분·삭제 ID 재등장0·다른 기록 보존 |
| T-6 | 무캐시 cold 상세 삭제/GET503·SDK A→B | 초기 ErrorState 유지·가짜 빈 캐시0·늦은 A 완료의 B 혼입0 |
| T-7 | 관련 검사·격리 export·범위 감사 | manual9/return12/deadline6/browser10/docs5의42건·타입/린트·QA 구문/파일 린트·동일 소스/인덱스 보존 |

## 11. 변경 파일 목록
총8파일: src/hooks/useManualContents.ts, src/hooks/useManualListReturn.ts의 D-5 한 줄, 새 scripts/qa/manualDeleteReturnJourney.cjs, 본 명세, docs/04_architecture.md·08_frontend_architecture.md·README.md·development_next_steps.md. 서비스·SQL·화면/store·기존 QA·공용 Query 설정은 수정하지 않는다.

## 12. 범위 밖
새 삭제 기능·확인/저장/권한 정책·스키마·공유/공개 기록·동시 서버 편집·일반 상세/라이브러리 리팩터링·운영/네이티브 검증은 포함하지 않는다. 실제 사용자 기록과 기존 작업/인덱스/서버를 보존한다. 이번 결함을 확인했으므로 별개 UX 변경은 추가하지 않는다.

## 13. 실제 결과·미검증
실제 기준선1/1·종료0으로 결함을 재현했다. 같은 export가 원본558소스와 일치함을 확인하고 새 빌드 없이 재사용했다. 합성 DELETE200·대상1행 ACK·서버90→89인데 list503 뒤 삭제 ID가 DOM1/Y71/scroll6500·초점 대상으로 남았다. 다른89행/다른 계정은 보존됐다.
기준선 준비 실패2건은 제품 동선 전에 발생했다. 복사된 candidate-only guard와 잘못 치환된 loopback 주소를 바로잡았으며 브라우저/DELETE 실행 전 원자료를 분리했다. 실제 기준선은 baseline-observed에 있고 이 준비 실패를 제품 재현이나 통과로 세지 않는다.
삭제 cache hook1파일 후보는 첫3폭3/3·나머지5/6으로 고유9중8통과였다. 남은1건은 DELETE[]200 뒤 필터 마지막0에서 검색을 해제하면 A25 셀이 나타나지 않았다. 같은 실패1건을 좁혀 재검증해0/1을 보존했다. 별도 읽기 전용 진단은 양 fiber 분기의 FlashList props.data1·공유 ref.current의 items/rows1(A25), query='', ready/focused=true인데 DOM0임을 관찰했다. 활성 fiber 분기 자체는 독립 확정하지 않았으며 진단 Node 종료0을 기능 통과로 세지 않았다. viewport1px 변경도 셀을 만들지 못했다. 정확한 upstream 내부 원인을 확정한 것은 아니다.

별도 layout trial은 D-5의 공식 API 한 줄만 다르게 빌드해 실패1건을 **1/1·종료0**으로 해결했다. 검색 해제 시 input DOM/초점 유지·추가GET0, 남은 A25 표시와 이어서 명시 합성 삭제→전체0까지 통과했다. 원본에 시험한 동일 한 줄을 반영한 뒤558소스 바이트가 성공한 trial과 일치함을 확인해 새 빌드를 반복하지 않았다. 최종은 **고유9동선 통과(8+1)** 이며 단일9/9 실행이라고 부르지 않는다. 다른8건은 새 줄이 실행되지 않는 경로라 반복하지 않았다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 실제 기준선1건에서 성공 삭제의 cache 재등장·초점을 확인. 준비 실패2와 분리 |
| T-2 |320/390은 다음 ID …128025/Y71,1440은 …128029/Y287에 같은 source entry/query로 복귀. DELETE ACK 뒤 DOM 삭제 ID0, 후속503·수동200/89행에서도 재등장0·다른 기록 보존 |
| T-3 | 끝 결과 삭제는 이전 생존 이웃 정상. DELETE[]로 이미 없는 필터 마지막을 제거하고 검색 해제 후 남은 A25 표시·입력/초점 유지·추가GET0. A25 명시 삭제 뒤 전체0. 필터/전체 빈 목록의 BODY 초점은 관찰값이며 제목/AT 초점까지 정상이라고 주장하지 않음 |
| T-4 | 확인 취소 DELETE0·503 뒤005/상세/서버 행 유지, busy 중 중복 click/Enter 추가DELETE0·명시 재시도200만 삭제/이웃 복귀 |
| T-5 | DELETE ACK 전에 시작한 옛 owner list GET의 예상 net::ERR_ABORTED 확인. 늦은 응답 시도 뒤 삭제 ID 재등장0·후속503에서도 이웃 유지 |
| T-6 | cold 상세 삭제 뒤 첫 목록503은 기존 ErrorState이며 가짜 빈 cache 없음. held A DELETE 뒤 SDK B 전환·늦은 A 완료는 B 기록/query/탐색 불변. 실제 Auth/JWT/RLS 증명 아님 |
| T-7 | 최초 관련42/42·D-5 반영 후 관련21/21·최종 타입/린트·두 격리 export 종료0. 기존 EpisodeProgressCard:71 경고1. 최종 QA 구문/파일 린트0·문서 guard5/5·8파일 범위/기존81파일·HEAD/인덱스·정확한 trial558소스 일치 감사 |

최종 고유 코호트의 합성 DELETE11(20010·의도된5031, 이미 없음[] 성공1)·fixture 실제 제거9이며, list GET 시도22 중 완료21/예상 취소1·detail GET11이다. 실제 사용자·운영 삭제·그 밖 API 쓰기/비허용 외부·fixture/페이지/수화 오류는0이다. Query/훅/React 상태를 주입하지 않았고 진단의 fiber 접근도 읽기만 했다. 전체 앱 테스트·117 DB/RLS 전체·127 통과 전체는 반복하지 않았다.

| 플랫폼 | 실제 확인 / 한계 |
|---|---|
| 웹320×640·390×844·1440×900 | 별도 합성 정적 export·loopback127.0.0.1 port0·headless Chromium. 실제 앱 확인/삭제/복귀·DOM/ID/Y·초점 측정 |
| 웹375/768·Safari·실제 낭독기 | 이번 표본에는 없음. 초기/오류/빈 결과의 BODY 초점을 AT 완전 검증으로 주장하지 않음 |
| iOS/Android 세로 | 실기기·키보드/inset·글자 확대·VoiceOver/TalkBack 미실행. GUI/기기 사용 제한으로 실행하지 않음 |

실제 Supabase/Auth/JWT/RLS·SQL DELETE·원격/운영·동시 실사용은 미검증이다. API가 없는 별도 저장소/설정은 추가하지 않았으며 기존 작업·인덱스/서버·Mac GUI·stage/commit/push/배포를 건드리지 않았다. 다음 후보는 직접 등록의 필수값 오류가 모바일에서 해당 입력/분류로 쉽게 연결되는지 실제 확인하는 것이며 아직 UI 결함으로 확정하지 않았다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-delete128-scwz79qp/evidence`. baseline-observed·candidate-first-three/edges·zero 진단/읽기 진단·layout-trial-zero·final-source.json·verification.json·최종 범위 기록을 분리 보존한다. 임시 경로는 영구 보존물이 아니다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
127 미검증 삭제 후 복귀 중 확인된 캐시 재등장만 고친다. `docs/00_ui_style_rules.md`, AGENTS.md, 본문 D/E/T 전부와117·124·126·127 및 실제 hook/서비스·설치 Query cancel/setData 계약을 먼저 읽는다.
### 시작·STEP·불변 조건
1. pwd/root/status/HEAD·인덱스/기존 변경 해시·하위 지침과 기존 검증 근거를 확인한다.
2. T-1 실제 합성 진입점에서 성공 삭제/후속 실패/다른 행을 분리한다. 같은 소스의 이전 빌드를 재사용하고 준비 실패는 따로 남긴다.
3. D-1~D-5 순서로 owner list와 확인된 empty→positive 레이아웃만 수정한다. 상세 Editor·0행 성공·실패/계정 경계·127 복귀는 유지한다.
4. 별도 합성 export·headless/port0에서 T-2~T-6을 확인하고 승인 범위만 원본에 반영한다. T-7·8파일 diff/비대상/인덱스 보존 후13장·목차·04/08·최신 기록에 실제 결과를 남긴다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/manualContent.test.ts src/utils/manualListReturn.test.ts src/utils/saveDeadline.test.ts src/utils/reviewBrowserTraversalGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/manualDeleteReturnJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/manualDeleteReturnJourney.cjs
git diff --check
```
QA에는 baseline/candidate mode·합성 export/같은 rewrite·증거 경로·기존 Playwright/Chromium을 지정한다. `npm run build -- --clear`는 .env 없는 별도 복사본/합성 공개 설정에서만 실행한다. 전체 앱 테스트·원격 smoke는 반복하지 않는다.
### DEFINITION OF DONE
- [ ] T-1~T-7의 실제/재사용/미실행·준비 실패/제품 실패·GET/허용 합성 DELETE/그 밖 쓰기를 구분했다.
- [ ] 성공 ACK 뒤에만 본인 ID를 제거하고 cache undefined·다른 기록·계정·상세 Editor·실패 입력을 보존했다.
- [ ] UI-13.2 토큰/Alert 추가 위반0줄·웹/iOS/Android 확인 표·실기기 미실행 이유를 보고했다.
- [ ] 지정8파일·기존 변경/인덱스/서버 보존을 확인했다.
### 허용 파일 / 보고 / 금지
허용은11장8파일뿐이다. 보고 순서는①변경/원본 반영②기준선/후보 T별 결과③명령/건수/종료/증거④확정 삭제/조회실패/초안/다른 행/owner·합성 쓰기⑤웹/iOS/Android 한계·남은 문제/다음 후보다.
금지: 실제 사용자/운영 기록 삭제·운영/원격/배포 상태 조회·실데이터/외부 API·새 삭제 정책/스키마·전역 cache clear·가짜 empty cache·오류 은폐·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포/migration·설정/신뢰/계정 변경. 합성 DELETE 외 다른 쓰기는 fixture에서 차단하고 순수 테스트는 RN/Expo/Supabase runtime을 import하지 않는다.
