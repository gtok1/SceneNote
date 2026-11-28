# 107. 핀 목록 상세 왕복 위치·초점 복원

작성일: 2026-11-27 KST. 기준은 기존 104·105·106 변경을 포함한 작업본의 격리 baseline이다. 운영·배포 버전을 뜻하지 않는다.
선행 문서: [공통 UI 규칙](00_ui_style_rules.md), [모바일 사용성](19_mobile_usability_spec.md), [화면·핀 계약](11_screen_implementation_spec.md), [핀 UX](09_timeline_pin_ux.md), [사용성 정정](31_usability_review_fixes_spec.md), [라이브러리 탐색 복귀](104_navigation_return_and_draft_fixes_spec.md), [핀 초안 복구](105_pin_draft_recovery_spec.md), [방금 저장한 핀 보기](106_saved_pin_return_action_spec.md).

작품·회차 핀 목록의 실제 항목에서 상세를 열었다가 돌아오면 같은 핀 주변에서 탐색을 이어 간다. 실제 출발과 복귀 이력이 맞을 때만 현재 목록의 ID·측정 레이아웃을 사용하며, 일반 직접 진입이나 다른 계정·작품·회차에 과거 위치를 강제로 적용하지 않는다.

## 1. 문제 정의

| ID | 분류 | 관찰·사용자 영향 |
| --- | --- | --- |
| F-1 | 합성 웹에서 확인된 결함·P1 | 장문 합성 핀132개가 포함된 가변 높이 회차 목록의 깊은 항목→상세→헤더 뒤로 또는 브라우저 Back/Forward 왕복에서 원래 핀이 보이지 않고 목록이 0px로 돌아간다. 320·390·1440px의 6개 재현에서 목록 위치와 행 초점을 모두 잃어 긴 목록을 다시 탐색해야 했다. |
| N-1 | 보존할 정상 계약 | 장면 순서와 같은 초의 복수 핀, 원래 목록/상세 경로, 스포일러 재가림, 105의 명시 초안 복구와 같은 생성 ID, 106의 성공 응답 ID CTA·상세 heading focus는 유지한다. |
| V-1 | 이번 개선의 방어 경계·별도 검증 필요 | 삭제/재정렬·조회 지연/실패·사용자 스크롤 개입·CTA/직접 진입·다른 owner/work/episode에서 복원이 잘못 적용되지 않아야 한다. 이 모든 경계를 기준선 결함으로 확정한 것은 아니다. |

기준선 6건은 한 가지 사용자 영향 결함의 재현이며 서로 다른 결함 6개로 세지 않는다. 실제 native·운영 결과와 구현 완료 여부는 13장에서 별도로 판정한다.

## 2. 근본 원인과 기준선 코드

수정 전 `app/content/[id]/pins.tsx:65`는 행을 누르면 pin ID만 담아 상세로 push한다. 목록의 현재 행·상대 위치·실제 출발 이력을 별도 보관하지 않는다. 같은 파일 32~34행의 작품/회차 Query 선택과 36행의 스포일러 해제 상태 정리는 정상 계약이다.

수정 전 `src/components/pins/PinTimelineList.tsx:13~20`의 props에는 복원 계약이 없으며 38~55행 FlashList는 ID key·행 렌더만 연결한다. Query가 다시 준비돼도 실제 행 레이아웃에 맞춘 복원·완료 확인·복귀 행 focus의 연결점이 없다. 목록/화면이 재구성되는 관찰 경로에서 기존 scroll이 보존되지 않는 원인을 이 출발·복귀 연결 공백으로 좁힌다. 프레임워크의 모든 unmount/캐시 동작을 일반화하지 않는다.

`src/components/pins/SavedPinNotice.tsx:28~37`의 106 CTA는 검증된 성공 pin ID와 필요한 단건 재조회를 사용한다. 목록 밖 저장 핀으로의 자동 이동 기능이 아니므로 일반 행의 위치 복원 상태와 receipt를 합치지 않는다. 위 좌표는 baseline 복사본 기준이다.

## 3. 재현·수용 시나리오

1. 합성 계정의 한 회차에 장문 합성 핀132개와 기존 합성 핀을 준비한다. 긴/짧은 메모·태그·스포일러로 행 높이를 다르게 하고 동일 시간의 다른 ID도 둔다. 원문·실계정은 사용하지 않는다.
2. 320×640·390×844·1440×900 CSS px에서 목록을 깊게 스크롤한다. 실제 클릭 직전 pin ID, scroll offset, 행의 viewport 상대 Y와 focus를 기록한다.
3. 해당 행의 실제 버튼을 눌러 상세를 열고 정확한 ID를 확인한다. 헤더 `뒤로`로 돌아와 같은 ID·상대 Y·목록 범위·초점을 관찰한다. 기준선은 세 폭 모두 0px이며 원래 행이 보이지 않았다.
4. 별도 케이스에서 브라우저 Back→Forward→Back을 실제로 수행한다. 각 이력의 상세/목록 목적지와 같은 행 복원·사용자 이동 우선을 확인한다. 헤더 결과와 합산 중복하지 않는다.
5. 동일 초의 복수 핀·삭제/삽입·조회 지연·사용자 스크롤·계정/작품/회차 변경·직접 상세 진입을 T-1~T-16에 대응시킨다.
6. 106 CTA와 핀 추가 경로는 현재 목록 위치만 출발 정보로 잡는지 확인한다. 저장 성공 직후 새 핀으로의 자동 scroll이나 추가 저장이 생기면 실패다.

## 4. 설계 결정

### D-1. 작품·회차 핀 목록만 opt-in하고 기존 history를 우선한다

대상은 `/content/[id]/pins`에서 실제 UI로 핀 상세 또는 해당 문맥의 핀 작성 화면을 여는 왕복이다. 전역 핀 탭·태그·홈·태블릿 상세 패널의 기존 선택 정책은 확대하지 않는다. 헤더는 기존 실제 Back을 사용하고 브라우저 Back/Forward의 목적지를 바꾸지 않는다. 고정 횟수 Back·외부 returnTo·과거 URL만으로 출발을 추정하지 않는다. 직접 핀 상세와 이력 없는 상세의 기존 `/pins` fallback은 유지한다.

104번의 라이브러리 복원과 저장소는 그대로다. 이 핀 목록 복원은 104가 이미 지원했던 것으로 쓰지 않으며, 해당 문서 D-4에서 제외했던 카드 focus 복귀 중 **이번 승인된 핀 목록 경로에 한해** 별도 정책을 추가한다.

### D-2. 현재 계정·목록 문맥과 실제 두 이력이 모두 맞아야 복원한다

목록 문맥은 인증 owner·content ID·활성 episode 필터다. episode가 null인 영화/작품 전체 목록과 특정 episode 목록을 구분한다. 실제 클릭 핀의 owner/content와 지정된 episode가 맞는지 확인한다. 제목·회차 번호·시간이 같은 것을 같은 핀으로 취급하지 않는다.

출발 목록의 history identity와 실제 도착한 상세/작성 identity를 묶고, 그 목록 identity로 되돌아온 경우만 복원한다. 웹은 실제 URL pathname/query와 history.state.id, 앱은 현재 중첩 leaf route key를 사용한다. 동일 URL이라도 다른 이력은 출발 증거가 아니다. 웹의 React pathname 갱신이 실제 history commit보다 먼저 관찰될 수 있으므로, Root의 새 107 관측만 실제 URL 경로 일치까지 최대 12회 RAF 안에서 기다린다. 일치한 actual URL과 그 시점의 history identity만 사용하며 한도·이탈·effect cleanup에는 취소한다. 이 대기는 D-5의 목록 보정 25회 한도와 별개다. 104/106의 기존 retain effect는 바꾸지 않는다. 계정 epoch가 바뀌면 A→B→A도 이전 출발을 재사용하지 않는다. 인증 미확정·다른 문맥·무관 route·잘못된 identity는 안전하게 복원을 포기한다.

### D-3. 문서·스택 수명의 메모리만 쓰고 직접 진입·새로고침은 기본 동작이다

웹 popstate는 React Root 재마운트와 별개인 document 수명의 observer가 실제 커밋된 URL/entry를 관측한다. HMR에서는 delegate만 교체하며 listener를 누적하지 않는다. Root의 12 RAF 관측과 동일한 전이 함수를 사용하므로 중복 관측은 방문 횟수를 늘리지 않는다.

새 상태는 비영속 Zustand 메모리다. sessionStorage·localStorage·DB·인증 저장소·URL token을 사용하지 않는다. 원문 메모·태그·스포일러 해제 상태·초안·인증 토큰을 보관하지 않는다. 브라우저 full reload/새 문서·프로세스 재시작·직접 진입에는 이전 복원 권한이 없다.

실제 같은 목록↔묶인 상세의 Back/Forward는 같은 출발 기록으로 관측하고 실제 재방문마다 한 번 복원한다. 목록에서 사용자가 더 스크롤한 뒤 같은 상세로 Forward했다면 다음 Back에 쓸 위치도 그 최신 목록 탐색에 맞춘다. 다른 owner·작품/회차·무관 화면은 정리하며 오래된 callback이 상태를 되살리지 않는다. 이 상태는 105 초안이나 106 receipt를 만들거나 지우는 권한이 아니다.

### D-4. ID 앵커와 현재 측정값으로 복원하고 사라진 항목은 원래 이웃을 고른다

출발 시 정렬된 ID 목록·앵커 ID·viewport 상대 Y·scroll offset을 잡는다. 일반 행은 누른 pin ID가 앵커다. 106 CTA는 저장 ID를 목적지로 사용하면서 목록 복원 앵커는 당시 첫 가시 행을 잡는다. 핀 추가도 같은 목록의 첫 가시 행을 잡는다. 새 저장 핀이 목록에 없다는 이유로 그 핀의 위치를 만들거나 자동 탐색하지 않는다.

복귀 시 동일 ID가 현재 목록 어디에 있든 그 ID의 현재 레이아웃으로 상대 위치를 계산한다. 삭제됐다면 출발 당시 순서에서 가장 가까운 생존 ID를 선택하고 같은 거리면 다음 항목을 우선한다. 원래 항목이 하나도 없으면 새로 삽입된 핀을 임의 대체하지 않고 목록 맨 위/기존 빈 상태를 사용한다. 현재 범위를 벗어난 offset은 0과 현재 최대 범위 사이로 제한한다. 기존 장면 정렬·필터·복수 핀은 변경하지 않는다.

### D-5. Query·행·레이아웃 준비와 안정 확인 뒤 종료하며 사용자 조작을 우선한다

저장 뒤 목록 복원이 아직 대기 중인데 106 CTA를 빠르게 누르면, 검증된 같은 목록 복원의 예정 snapshot을 이어받는다. 잠깐 표시되는 맨 위 위치로 원점을 덮지 않는다. 사용자가 목록 조작으로 이미 복원을 취소했다면 현재 viewport를 사용한다.

활성 Query가 준비되고 목록 load·viewport/content 크기·앵커의 실제 레이아웃을 확인한 뒤 복원한다. 행 index×추정 높이와 고정 지연으로 완료를 선언하지 않는다. 준비 전에는 완료 처리하지 않고 실제 준비 이벤트에서 재개한다.

준비된 복원은 최대 25회 RAF 보정 안에서 현재 측정 목표와 scroll이 안정된 것을 3회 확인한 뒤 끝낸다. 한도를 넘기면 종료하고 무한 timer/RAF·재조회 루프로 보완하지 않는다. scope/이력/focus가 달라지거나 unmount되면 취소한다. 대기 중 목록의 wheel·touch·pointer·scroll drag나 키보드 탐색 의도가 있으면 과거 작업을 취소해 새 사용자 위치를 덮지 않는다. 준비 실패·조회 오류를 복원 성공으로 위장하지 않는다.

### D-6. 안정된 행 초점만 복귀시키고 스포일러·기존 저장 계약을 유지한다

복원이 안정된 뒤 같은 ID의 실제 행을 찾아 웹은 preventScroll focus, 앱은 실제 native ref의 접근성 API를 사용한다. 한 재방문에서만 처리하며 background refetch나 재렌더가 초점을 반복 탈취하지 않는다. 원래 생존 행이 없으면 새 행을 임의로 focus하지 않는다. 106의 결과 상세 heading focus는 계속 그 CTA의 정확한 receipt에만 적용하고 일반 행/직접 상세에 재사용하지 않는다.

행은 기존 스포일러 gate를 유지하고 목록·상세 이탈 시 해제 상태를 다시 가린다. 위치/초점 복원에 원문을 저장하거나 DOM/접근성 트리에서 노출하지 않는다. 105의 명시 초안 복구·같은 생성 요청 ID·이탈 확인, 편집 성공 같은 상세·삭제 성공 실제 Back/안전 목록, 106의 명시 CTA·known-delete·재조회 정책을 보존한다. 복원/보기/Back 자체의 서버 쓰기는 0이다.

> D-1~D-6 변경이 필요하면 해당 구현을 멈추고 충돌과 선택지를 보고한다.

## 5. 기각한 대안

- URL·content/episode만 같으면 이전 scroll 적용: 직접 진입·새 이력·다른 계정에 오래된 상태가 적용된다.
- offset만 저장하거나 index×고정 높이로 이동: 가변 높이·삭제·삽입·재정렬에서 다른 핀을 보여 준다.
- 106 저장 ID를 찾아 목록을 자동 scroll: 명시 CTA와 기존 목록 위치 계약을 바꾼다.
- 데이터 도착 전 0px 복원을 완료 처리하거나 무한 재시도: 늦은 행을 놓치거나 사용자의 새 조작을 덮는다.
- 초점 복귀를 위해 스포일러 해제 상태/메모를 함께 보관: 원문 비공개와 재진입 재가림 계약에 어긋난다.
- 저장소·공통 history 전체를 새로 교체: 이번 목록 왕복보다 범위가 크고 104·105·106의 수명을 섞는다.

## 6. 계약과 판정 순서

| 타입·연결 | 계약 |
| --- | --- |
| `PinListSnapshot` | 정렬 ID 배열, anchorId 또는 null, relativeY, offset. 원문 없음 |
| `PinListDeparture` | owner/content/episode scope·epoch·sourceEntry·detailEntry·대상 pin ID 또는 create·visit·phase·snapshot |
| `PinListRoute` | 현재 실제 pathname/episode/content와 history identity. 주소만으로 복원 권한 생성 금지 |
| 순수 판정 | `resolvePinListAnchor`, `pinListRestoreOffset`, `pinListRouteTransition`, `pinListHistoryEntry`, `pinListLeafKey` |
| UI opt-in | `usePinListReturn`의 position·capturePin·captureSavedPin·captureCreate. 공유 목록의 미참여 사용처는 기존 동작 |
| 실제 요소 | FlashList ref/준비/scroll 이벤트와 pin ID별 행 nativeID/ref. 원문 없이 정확 ID 연결 |

1. 현재 인증·계정 epoch·목록 scope·실제 출발 history와 화면 focus를 확인한다.
2. UI 출발에서 snapshot을 잡고 실제 상세/작성 history를 묶는다. 단순 URL은 만들지 않는다.
3. 정확한 source history로 복귀한 visit만 복원 job을 준비한다.
4. Query/load/측정값·현재 ID 또는 원래 생존 이웃이 준비됐는지 확인한다.
5. 현재 상대 Y로 범위 제한된 위치를 보정하고 안정 확인 뒤 해당 행 초점을 한 번 처리한다.
6. 사용자 조작·문맥/이력/계정 변화·한도·이탈에는 취소/종료한다. 실패를 숨기지 않는다.

## 7. 데이터 모델 / SQL

DB·RLS·RPC·스키마·Query 키·핀 생성/수정/삭제 payload·서버 정렬을 바꾸지 않는다. 추가 영속 저장소·자동 저장·mutation은 없다. 핀 자체는 기존 owner-scoped Query로 읽는다.

정수 초·영화 episode=null·같은 회차/시간 복수 핀·시간 없는 핀 의미를 보존한다. 목록 앵커는 특정 ID이며 같은 시간의 다른 핀을 병합/삭제/대체하지 않는다. 기존 삭제 캐시 정리와 실패 rollback은 그대로 적용한다.

## 8. 화면 명세

- 작품/회차 핀 목록: 기존 제목·추가·106 안내·목록/오류 UI를 유지한다. 같은 탐색 복귀에서만 ID 주변 위치와 행 초점을 복원한다.
- 핀 상세: 기존 헤더 Back·일반 목록 버튼·스포일러·편집/삭제 UI를 유지한다. 106 CTA의 상세 heading 정책을 일반 행으로 확대하지 않는다.
- 핀 작성: 기존 폼/저장/취소·105 복구 UI를 유지한다. 목록 출발 snapshot을 위해 폼 저장/초안 계약을 바꾸지 않는다.
- 공유 PinTimelineList/Item: 복원 props는 선택 사항이다. 전역 핀 탭·홈·태그·상세 패널은 이 기능을 자동으로 켜지 않는다.

공통 UI 규칙과 모바일 사용성을 적용한다. 새 전환 애니메이션·modal·toast·정렬/필터·명시 저장 이외의 서버 행동을 추가하지 않는다.

## 9. 엣지 케이스

| ID | 상황 | 기대·연결 검사 |
| --- | --- | --- |
| E-1 | 가변 높이·깊은 목록·동일 시간 다른 ID | 정확 ID/상대 Y, T-1~T-3 |
| E-2 | Back→Forward→Back·목록에서 새 스크롤 | 실제 이력·visit/최신 위치, T-2·T-4 |
| E-3 | 삭제/삽입/재정렬·원래 항목 모두 없음 | exact→가까운 원래 생존 ID→안전한 top/empty, T-5·T-6 |
| E-4 | 실제 URL/history commit·Query/레이아웃 지연/오류/empty | 107 Root관측12회·목록보정25회 한도 구분·준비 전 완료 금지, T-7·T-8 |
| E-5 | wheel/touch/drag/키보드·scope 변화 | 낡은 job 취소·지연 점프 없음, T-9·T-10 |
| E-6 | 직접 주소/reload·동일 URL 다른 history·조작 값 | 출발 권한 없이 복원 없음, T-10 |
| E-7 | owner A→B→A·다른 작품/회차·전체 회차 | 과거 기록 미적용, T-11 |
| E-8 | 106 CTA·목록 밖 성공 핀·핀 추가 | 첫 가시 위치 보존·새 핀 자동 scroll 없음, T-12 |
| E-9 | 스포일러·키보드 행 탐색·재조회 | 원문 비공개·행 초점1회, T-3·T-13 |
| E-10 | 104/105/106·공유 목록·native/운영 차이 | 기존 계약/쓰기0·검증 범위 분리, T-14~T-16 |

## 10. 테스트·수용 표

모든 행을 자동/합성 headless/수동 또는 구체적인 미실행 이유에 대응시킨다. 행을 줄이지 않는다. 기준선 재현은 구현 통과로 세지 않으며 아래 대기는 최종 후보의 결과로 갱신한다.

| ID | 수용 기준 | 확인 방법 | 현재 상태 |
| --- | --- | --- | --- |
| T-1 | 3폭 깊은 row→상세→헤더 Back에서 같은 ID·상대 Y 복원. 동일 레이아웃은 오차8 CSS px 이내, 목록 끝 clamp는 T-6에서 별도 판정 | 합성 DOM·실제 버튼/URL·클릭 직전 ID/offset 대조 | 후보8 core 헤더3건 통과, 오차0.4px 미만 |
| T-2 | 3폭 실제 브라우저 Back→Forward→Back도 같은 ID로 복귀, history 목적지 변경/중복 이동 없음 | 실제 history 조작·source/detail identity·visit | 후보8 core 브라우저3건 통과, 첫/반복 복귀 모두 같은 ID·초점 |
| T-3 | 안정 후 정확 행 focus·Tab 탐색 가능, preventScroll·재조회/재렌더 초점 탈취0 | DOM activeElement/행 ID·키보드·순수 identity | core6 행 focus + 별도390px Tab/Shift+Tab1건 통과 |
| T-4 | 복귀 목록에서 새로 스크롤→Forward→Back은 최신 목록 위치를 사용 | 실제 scroll/history·snapshot 비교 | 후보8 edge의 최신 viewport 왕복 통과 |
| T-5 | 현재 ID 재정렬/삽입에도 정확 ID, 삭제 시 원래 순서의 가까운 생존 ID·동률 next 우선 | 순수 표+합성 목록 변경 | 순수15개 중 해당 정책 + UI 삭제·편집 후 prepend/reorder 통과 |
| T-6 | 원래 ID가 모두 사라짐/목록 empty는 top/빈 상태, 짧아진 목록·화면 변경 offset은 현재 범위 안 | 순수 clamp/nearest·합성 DOM | 순수 전체소실/empty/clamp 통과. 전체삭제·리사이즈 복귀 DOM 조합은 미실행 |
| T-7 | React pathname 선행 시 107 Root관측은 actual URL/history 일치까지 최대12 RAF·cleanup취소. Query·행/load/측정 전 완료 금지, 준비 후 실제 행 복원 | history commit/요청/레이아웃 gate·실제 DOM·104/106 retain불변 | debug4/7 원인 분리 후 core6·query gate 통과, SDK 초기화 재개 포함 |
| T-8 | Query 오류·재시도·측정 실패는 기존 오류 UI, 25회 보정 상한·3회 안정 확인/종료·무한 루프0 | 순수 경계+합성 gate·frame/scroll 관찰 | 기존 지연 gate·순수 측정 거부·상한 코드 검토 유지. 추가 캐시 목록 HTTP400→헤더/브라우저 Back→재연결6/6, 같은 ID·초점·상대Y 차이0px. 데이터 없는 오류 복귀·실기기 미확인(13.5) |
| T-9 | 복원 대기 중 사용자 wheel/touch/drag/키보드 새 조작 우선·후속 낡은 점프0 | 합성 이벤트/실제 입력·후속 위치 관찰 | query gate 중 DOM wheel·새 스크롤/지연 취소 통과. touch/drag/키보드 취소 및 OS 제스처 미검증 |
| T-10 | direct/reload·같은 주소 다른 history·missing/잘못된 entry·unrelated route는 과거 복원0 | 순수 route 표+실제 직접 진입 | 순수 route 표·직접 상세의 기본 /pins·다른 문맥의 full-document 진입 통과 |
| T-11 | 계정 A→B→A·다른 work/episode/전체 목록에 이전 앵커·focus 미적용 | 동기 계정/epoch·SDK 합성 계정·실제 문맥 이동 | SDK 계정 순환·다른 작품/회차 직접 진입·순수 경계 통과. 다른 문맥 SPA UI 조합 미실행 |
| T-12 | CTA는 정확 성공 ID, row는 클릭 ID. CTA/핀 추가 출발은 당시 첫 가시 위치, 저장 직후 자동 새핀scroll/추가 쓰기0 | 106 합성 저장장부·목록 밖 핀·취소/Back | 신규 생성/CTA·빠른 pending CTA 2건과 기존106의12건 통과 |
| T-13 | 스포일러 시각/접근성 원문0·이탈 재가림·탐색 상태에 원문/해제 상태0 | DOM/레이블·상태 구조·기존 gate 회귀 | 합성 spoiler DOM·기존106 gate 통과, snapshot ID/좌표만 보관. 실기기 낭독 미검증 |
| T-14 | 104 라이브러리·105 복구/같은 생성 ID·106 receipt/focus/known-delete·기존 편집/삭제·비참여 목록 유지 | 관련 순수/기존 QA의 필요한 회귀·사용처 확인 | 같은 후보8에서 104대표6·105복구14/편집5·106기본12 통과. 공유 미참여 목록은 코드 검토 |
| T-15 | 전체 test/typecheck/lint·격리 export·UI-13.2 통과, 테스트 수/기존 assertion 감소0 | 정상 프로젝트 진입점·변경 diff/도구 | 전체2,071·타입/린트·export exit0. 원본 반영 완료 검사는13.3에 기록 |
| T-16 | 실제 iOS/Android 뒤로·접근성 초점·OS 키보드·Safari/운영 차이를 합성 웹과 구분 | 웹/앱 수동 확인 표·정확한 미실행 이유 | 실제 기기/native/운영 미검증 |

## 11. 변경 파일 목록

| 파일 | 변경 범위 |
| --- | --- |
| `src/utils/pinListReturn.ts`, `src/utils/pinListReturn.test.ts` | ID 앵커/nearest·측정 offset·두 이력/route의 순수 정책·회귀 |
| `src/stores/pinListReturnStore.ts` | 메모리 출발/epoch·현재성·route 전이·snapshot 갱신 |
| `src/hooks/usePinListReturn.ts` | opt-in 출발·준비/유계 보정·취소·행 초점 |
| `app/content/[id]/pins.tsx` | 실제 row/CTA/create 출발과 position 연결·현재 scope 검증 |
| `src/components/pins/PinTimelineList.tsx` | 선택 position/ref·준비/scroll 이벤트·ID별 행 연결 |
| `src/components/pins/PinTimelineItem.tsx` | 선택 nativeID/ref·기존 역할/스포일러 gate 유지 |
| `src/components/pins/SavedPinNotice.tsx` | 명시 성공 핀 열기 직전 현재 목록 snapshot 연결. 106 의미 유지 |
| `app/_layout.tsx` | 현재 실제 pathname/params/history identity 관측 연결 |
| `scripts/qa/pinListReturnJourney.cjs` | 합성 실제 row/history·문맥/삭제/준비/사용자 취소·쓰기 장부 회귀 |
| 이 명세·`docs/README.md`의 107행 | 계약·실측/미검증·실행 지시·색인 |
| `docs/08_frontend_architecture.md`·`docs/development_next_steps.md`의 107 관련 절 | 실제 진입점·검증 증거·남은 작업 |

제품은 위 8파일만 수정한다. 기존 PinComposer·pinSave·105 복구·106 순수 receipt/저장소·단건 상세의 저장/조회 계약·서버·Query 키·정렬 함수는 수정 대상이 아니다. 추가 의존·허용 파일 확대·D-N 충돌이 필요하면 해당 변경을 멈추고 보고한다.

## 12. 범위 밖

전역 핀/태그/홈/태블릿 패널의 새 위치 복구, 새 검색/정렬/필터, 영속·기기 간 복구, full reload 복원, 새 navigation 체계, 전환 애니메이션, 자동 저장/scroll-to-new-pin·스포일러 자동 해제·원문 보관은 추가하지 않는다. 서버·스키마·RLS·RPC·운영 데이터·유료/외부 API·Vercel·배포·Git stage/commit/push·전역/신뢰 설정은 바꾸지 않는다.

기존 사용자 파일·인덱스·서버·실행 프로세스를 보존한다. 사용자 Mac 화면·창·탭·마우스·키보드·캡처·Safari/시뮬레이터를 사용하지 않는다. 분리된 로컬 합성 데이터와 터미널/headless만 사용한다.

## 13. 실제 검증과 남은 불확실성

### 13.1. 수정 전 재현

격리 baseline에서 headless Chromium으로 **6/6 clean reproduction**, 고유 결함1개를 확인했다. 실시간 창·화면 캡처·운영/외부 API를 사용하지 않았다. 기준선 QA exit1은 복원 수용 assertion의 예상 실패이며 fixture/페이지 오류로 인한 실패가 아니다.

| 폭 | 실제 출발 ID | 출발 scroll→복귀 scroll | 출발 상대 Y | 결과 |
| --- | --- | --- | --- | --- |
| 320×640 | 합성 pin084 | 18,469→0px | 319.8px | 헤더·브라우저 왕복 각1: 같은 핀 비가시·초점 미복원 |
| 390×844 | 합성 pin084 | 14,452→0px | 414.4px | 헤더·브라우저 왕복 각1: 같은 핀 비가시·초점 미복원 |
| 1440×900 | 합성 pin085 | 12,951→0px | 309px | 헤더·브라우저 왕복 각1: 같은 핀 비가시·초점 미복원 |

브라우저 Forward 후 다시 Back도 0px였다. saveRequests·fixtureErrors·pageErrors·externalAttempts는 각 케이스0이며 하네스가 위치를 복원하지 않았다. 실행 종료는1,7.72초다. 근거는 격리 작업 폴더 `evidence/baseline-summary.json`, `evidence/baseline-ui/pin-list-return107-report.json`, `evidence/baseline-ui-status.json`이며 QA SHA256은 `08fdf59e88c2ef230dc583c3ad06ad671ec7f29a1c7a59b642a499b64e5faa18`이다.

### 13.2. 구현 후보와 범위별 상태

최종 제품 후보는 **SCN107-5b795c312e72**, 격리 폴더의 `candidate8`/`candidate8-web`이다. 제품8파일은 source와 같은 바이트이며 `evidence/candidate8-manifest.json`에 각각 SHA256을 남겼다. debug4에서는 React pathname이 실제 history commit보다 앞서 관측되는 시점을 확인해 107 Root 관측만 최대12 RAF 기다리도록 했다. debug7에서는 두 번째 Back의 새 목록에서 AppProviders가 같은 SDK 세션을 재확인하는 동안 job이 무효로 취소됨을 확인했다. 후보8은 인증 미확정 시 job을 대기하고 인증 확정 후 재개한다. 실제 계정·epoch 변경과 사용자의 명시 취소는 계속 차단한다.

후보8의 신규 QA **14/14**(core6+edge8), 별도390px Tab/Shift+Tab **1/1**, 기존104 대표6·105 복구14/편집5·106 기본12의 **37/37**, 합계 headless **52/52**가 exit0이다. 기본/반복 복귀의 같은 ID·초점과 상대 위치 오차0.4px 미만을 확인했다. 가변 높이 목록의 측정된 전체 scrollTop이 달라지는 것은 같은 ID의 viewport 상대 Y로 판정했다. 신규14건의 명시적 합성 save RPC4·DELETE1 외 탐색/복원 자체 쓰기는0이며 운영·비허용 외부 요청·fixture/페이지/수화 오류는0이다.

근거 폴더는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinreturn107-tu0ss441`이다. `evidence/candidate8-ui-final-summary.json`, `candidate8-{core,edge}-ui-*`, `final-regressions-status.json`, `final-*-ui/`에 실행 명령·종료·측정·요청 장부를 구분했다. 영구 QA SHA256은 `9ca45eb0ff5c65c6d1b9a3773ca487c970ad962c58b49a689c89dcdce708cc45`이며 두 실행 보존본과 같다. 별도 키보드 실행본 SHA256은 `cd315578785a392649d41c59ccdcec5e8b87118ccc426e312b41da1e139f58a0`이다.

| 환경/층 | 현재 상태 | 필요한 근거 |
| --- | --- | --- |
| 순수 정책/타입·lint·전체 tests/export | 신규15 포함2,071/2,071·타입/린트·export exit0 | 기존 EpisodeProgressCard:71 경고1개 보존 |
| 합성 웹 Chromium151.0.7922.34 320×640·390×844·1440×900 | 기준선6실패→최종52/52 통과 | 실제 클릭/Back/Forward·행 ID/상대 Y/초점·준비/취소·쓰기 장부 |
| 실제 Safari·OS 키보드/스크린 리더 | 미검증 | 실제 환경·초점/제스처 차이 |
| 앱 iOS 세로 | 미검증 | 시스템/헤더 Back·Safe Area·접근성 API·글자1.3배 |
| 앱 Android | 미검증 | 시스템 Back·접근성 API·제스처/OS 키보드 |
| 운영 DB/RLS·호스팅·실계정 | 미접속·미검증 | 이번 로컬 검증으로 운영 검증을 대체하지 않음 |

순수 identity/offset 판정이 DOM의 실제 행 표시·초점 성공을 증명하지 않으며 합성 DOM은 native 접근성·실기기 동작을 증명하지 않는다. 104·105·106의 과거 통과 수를 이번 복원 통과로 다시 합산하지 않는다.

T-6의 전체삭제/리사이즈, T-8의 목록 조회 실패→복귀 재시도, T-9의 touch/drag/키보드 취소, T-11의 다른 문맥 SPA 조합은 이번 headless 사례에 포함되지 않았다. 해당 순수 정책·이벤트 가드·기존 UI를 확인한 범위와 구분하며 실제 환경에서 확인할 후속 항목이다. 기존 서버와 맥 GUI·화면 캡처를 사용하지 않았고 운영·외부 API·Git stage/commit/push·배포는 수행하지 않았다.

### 13.3. 원본 반영 완료 검사

반영 직전 전체 파일/HEAD/인덱스 해시를 대조한 뒤 이 명세의14파일(기존8·신규6)만 적용했다. 비대상 기존762파일·HEAD·인덱스/cached diff는 그대로다. 제품8파일은 후보8과 동일하고 이번 변경도 source와 대조했다. `evidence/application.json`, `change-manifest.json`, `final-audit.json`에 파일별 해시·전후 줄/바이트와 보존 결과를 남겼다.

반영 후 원본의 정상 진입점으로 전체 **2,071/2,071**, typecheck, lint가 모두 exit0이다. 실행은 `python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`이며 로그는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-iucun15c/`다. 기존 `EpisodeProgressCard.tsx:71` lint 경고1개를 보존했다. 같은 제품8파일의 격리 export·headless52개 근거를 재사용하며 문서 마감만으로 다시 빌드하지 않았다. 자체8081 테스트 프로세스는 모두 종료했다.

### 13.4. 단건 상세 조회 장애와 목록 복귀 후속 (2026-11-27)

106번13.5의 후속은 성공 저장 핀의 **상세 단건 조회**503·네트워크 실패/paused 상태에서 수동 재시도와 원래 목록 복귀를 점검한다. 목록 Query 오류→복귀 조합인 T-8의 미검증을 대신 통과로 바꾸지 않는다. 데이터 없는 paused 상세의 안내만 보완하며 이 문서의 ID/이력·계정/회차·레이아웃·스포일러 정책과 복원 훅/저장소는 수정하지 않는다.

관련 실제 결과는 같은 후속의 QA 장부와106번13.5에 구분한다. 실패/보류 읽기 중 헤더 뒤로, 기존 깊은 목록의 위치와 초점, 이후 늦은 응답이 새 계정/회차·현재 초점을 오염시키지 않는지를 검증한다. 원본 반영과 미검증 범위도 해당 후속 기록을 따른다.

SCN106R-68542b683dcf에서 신규 후속15건 중 깊은 목록 복귀1건과 늦은 계정/회차 응답2건이 통과했다. 원래 ID·목록 위치/초점이 유지되고 측정 상대 위치 차이는0px였다. 기존107 core6건도 같은 후보에서 재실행해 통과했다. 복원 훅/저장소·공유 목록·저장 서비스는 수정하지 않았다. T-8의 **목록 조회** 실패 복귀 조합과 실기기 미검증은 그대로이며 이번 **상세 조회** 결과와 혼동하지 않는다.

### 13.5. 캐시 목록 조회 실패 후 복귀·재연결 확인 (2026-11-27)

111번 로컬 변경7파일을 보존한 후속 점검이다. 시작 HEAD `aef3c94`, staged0이며 제품 코드와 기존 합성 웹 export의 SHA256이 같아 새 빌드를 반복하지 않았다. 제품·Query·저장·캐시·스포일러 코드는 이번에 수정하지 않았다.

단순히 상세에서31초/5분을 진행하고 Back한 초기 실험은 실패한 목록 GET이 발생하지 않아 오류 조건에 도달하지 못했다. 이 실행의 timeout을 제품 결함으로 세지 않았다. 브라우저 내부의 clock+visibility 이벤트로 stale 재조회를 유도하고 **실제 합성 목록 HTTP400 응답**이 도착한 것을 확인한 뒤 복귀를 관찰했다. QA 정리 중 새 함수의 중복 변수명으로 난 문법 오류도 제품 결함과 분리했고, 변수명만 정정한 뒤 정상 QA 진입점에서 검증했다.

`pinReadRecoveryJourney.cjs`의 `^107 .*list query failure`6개가 **6/6 통과·종료0·skip0**다. 320/390/1440 CSS px 각각의 헤더 Back·브라우저 Back에서 캐시 핀과 오류 안내가 공존해도 원래 ID·행 초점·상대Y를 유지했다. 이어 실제 headless context를 offline→online으로 바꿔 재조회200과 오류 안내 제거를 확인했다. 오류 중/성공 후의 상대Y 차이는 모두 **0px**, 핀 저장 요청0·fixture/페이지/수화 오류·비허용 외부 요청0이다. 이전 결과와 중복 합산하지 않는 새6동선이다.

T-8 전체를 통과로 바꾸지는 않는다. 이 결과는 **캐시가 있는 목록의 terminal400·복귀·재연결**이다. 실제 서비스의503·데이터 없는 오류/수동 재시도 복귀·측정 실패·Tab 취소·iOS/Android·보조공학·OS 네트워크는 별도다. 해당 상세 흐름에서5분 시계 진행만으로는 무캐시 상태를 관측하지 못해 캐시를 강제로 지우거나 정상 사용자 경로로 위장하지 않았다.111의 첫 보류 안내/정상 빈 캐시 처리와 기존 복귀 동작은 제품 바이트 불변 및 앞선 검증 범위를 재사용한다.

확정된 별개 사용자 차단 문제도 없어 제품 수정을 억지로 추가하지 않았다. 오류 재시도까지의 Tab 이동은 D-5의 사용자 조작 우선 정책과 연결되므로 임의로 복원 우선으로 바꾸지 않는다. 이번 추가물은 기존 QA6동선과 이 절/T-8 상태·목차·최신 작업 기록뿐이다. 범위가 QA/문서라 전체 앱 검사를 반복하지 않고 Node 구문·대상 lint·문서 guard·diff/보존을 검사한다. Mac GUI·기존 서버·운영/원격 조회·commit/push/배포는 하지 않았다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinreturn112-kb8cg4i2/evidence`.

## 14. Codex 실행 지시

### ROLE & GOAL

작품·회차 핀 목록의 실제 row→상세→Back/Forward에서 같은 핀 주변 탐색을 복원한다. 정확 ID·현재 owner/epoch/scope·두 실제 이력·측정 준비·사용자 조작 우선을 지키고 104·105·106의 저장/초안/보안/접근성 계약을 보존한다.

### READ FIRST

1. `docs/00_ui_style_rules.md` — 공통 UI·접근성·검증 기준.
2. 이 명세 전체와 `AGENTS.md`, README 실행/변경 종류별 검증 조건.
3. `docs/19_mobile_usability_spec.md`, `docs/11_screen_implementation_spec.md` SCR-010B/SCR-011·스포일러·Query/삭제 계약.
4. `docs/09_timeline_pin_ux.md`, `docs/31_usability_review_fixes_spec.md` D-2/D-3·편집/삭제/장면 순서.
5. `docs/104_navigation_return_and_draft_fixes_spec.md`, `docs/105_pin_draft_recovery_spec.md`, `docs/106_saved_pin_return_action_spec.md`, 11장 코드/회귀·관련 하위 지침.

### 바꾸면 안 되는 설계 결정

D-1~D-6을 유지한다. ContentPins만 opt-in·현재 계정/문맥·실제 두 이력·비영속 상태·exact/nearest·준비 뒤 유계 복원·사용자 우선·원문 비공개가 핵심이다. 106 저장 ID CTA와 일반 row의 위치/초점은 별도다. 저장/초안/삭제/정렬 계약이 충돌하면 해당 구현을 멈추고 이유를 보고한다.

### STEP 1 — 실제 기준선과 경계를 고정

기존 변경/인덱스/서버를 보존하고 기준선6건의 실제 클릭 ID·상대 Y·history·추가 쓰기0를 대조한다. 같은 결함과 미검증 경계를 구분한다. T-1~T-16을 줄이지 않고 검증 계획에 대응시킨다.

### STEP 2 — ID·실제 이력·현재성을 순수 판정으로 고정

exact/원래 nearest·clamp·web entry/native leaf key·source/detail 전이·epoch/문맥 취소를 검증한다. 순수 테스트는 node:test·node:assert/strict만 쓰며 RN/Expo/Supabase 런타임을 import하지 않는다. 새 영속 저장소/URL 권한을 만들지 않는다.

### STEP 3 — 준비·유계 보정·사용자 취소와 실제 행 focus

실제 UI 출발에서만 snapshot을 잡고 107 Root 관측은 실제 URL/history commit 일치를 최대12 RAF 안에서 확인한다. FlashList ref/준비/측정/scroll과 연결한다. Query·행 준비 전 완료 처리하지 않는다. 25회/3회 안정 확인·cancel/cleanup·새 사용자 조작 우선과 실제 exact 행 focus를 연결한다. CTA/create는 당시 목록의 첫 가시 위치만 유지하며 새 핀 자동 scroll은 추가하지 않는다.

### STEP 4 — 실제 진입점 회귀와 종료

대표 3폭에서 헤더·브라우저 Back/Forward·가변 높이·동초 ID·삭제/지연/사용자 취소·계정/직접 진입을 확인한다. 105/106과 비참여 공유 목록의 회귀를 필요한 범위로 실행한다. 최종 후보가 실패하면 원인·증거·미검증을 남기고 완료를 주장하지 않는다.

### 검증 명령

`.agents/skills/scenenote-verify/SKILL.md`와 README의 정상 Node 실행 조건을 적용한다.

```sh
npm test
npm run typecheck
npm run lint
```

합성 공개 설정의 격리 export와 `scripts/qa/pinListReturnJourney.cjs`를 사용한 headless 실진입점 검사를 별도로 기록한다. 8081은 자기 격리 서버만 순차 사용하며 기존 서버가 있으면 중단하지 않고 차단을 보고한다. 이미 통과한 같은 검사를 변경 근거 없이 반복하지 않는다.

### DEFINITION OF DONE

- [ ] D-1~D-6·E-1~E-10·T-1~T-16에 실제 결과 또는 구체적인 미실행 이유가 있다.
- [ ] 같은 실제 pin ID·상대 Y·안정 후 행 focus와 history 목적지를 실제 UI에서 확인했다.
- [ ] owner/epoch/문맥/direct·nearest·준비/상한·사용자 취소 경계를 확인했다.
- [ ] 104/105/106·스포일러·기존 정렬/편집/삭제·비참여 목록 보존과 추가 서버 쓰기0를 확인했다.
- [ ] 전체 test/typecheck/lint·격리 export와 관련 회귀가 통과하고 기존 assertion/테스트 수를 줄이지 않았다.
- [ ] UI-13.2 토큰·`Alert` 검사 0줄을 변경분과 기존 코드로 구분해 확인했다.
- [ ] 웹·앱 수동 확인 표를 보고했다. 실기기/native/운영 미실행을 구분했다.
- [ ] 최종 후보/변경 파일/해시·종료 코드·근거·남은 위험과 사용자 작업 보존을 보고했다.

### 변경 파일 범위

제품은 `src/utils/pinListReturn.ts`, `src/stores/pinListReturnStore.ts`, `src/hooks/usePinListReturn.ts`, `app/content/[id]/pins.tsx`, `src/components/pins/PinTimelineList.tsx`, `src/components/pins/PinTimelineItem.tsx`, `src/components/pins/SavedPinNotice.tsx`, `app/_layout.tsx` 8개다. 검증은 `src/utils/pinListReturn.test.ts`, `scripts/qa/pinListReturnJourney.cjs`, 문서는 `docs/107_pin_list_return_position_spec.md`·`docs/README.md`의 107행·`docs/08_frontend_architecture.md`와 `docs/development_next_steps.md`의 107 관련 절만 허용한다. 추가 의존/파일 확대·계약 변경은 구현하지 말고 보고한다.

### 보고 항목

1. 바뀐 목록/행/복귀 경로, 실제 변경 파일과 기존 사용자 작업 보존.
2. 기준선과 최종 후보의 ID·상대 Y·history/focus·검사 건수/종료 코드·추가 쓰기0 근거.
3. T-1~T-16 대응표와 순수/DOM/native·합성/실제·로컬/운영 차이, 미검증 이유.
4. 실패·남은 위험·추가 의존/설계 충돌과 멈춘 범위.

### 금지사항

원본 사용자 변경/인덱스·기존 서버·화면을 건드리지 않는다. GUI/캡처·운영/유료 API·실데이터·Vercel·배포·Git stage/commit/push·전역/신뢰 설정 변경은 금지한다. 자동 저장·새 핀 자동 scroll·원문/해제 상태 보관·영속/URL 복원 권한·정렬/필터/초안 계약 확대를 하지 않는다. 테스트 행 삭제·기대값 완화·고정 지연/무한 재시도로 실패 숨기기·무관 리팩터링을 하지 않는다.
