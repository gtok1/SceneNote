# 106. 방금 저장한 핀 보기

작성일: 2026-11-27 KST. 기준은 현재 작업본을 보존한 baseline 복사본이다. 기존 104·105 변경을 포함하며 배포 버전이나 운영 검증을 뜻하지 않는다.
선행 문서: [공통 UI 규칙](00_ui_style_rules.md), [모바일 사용성](19_mobile_usability_spec.md), [화면·핀 계약](11_screen_implementation_spec.md), [핀 UX](09_timeline_pin_ux.md), [사용성 정정](31_usability_review_fixes_spec.md), [탐색 복귀](104_navigation_return_and_draft_fixes_spec.md), [핀 초안 복구](105_pin_draft_recovery_spec.md).

신규 핀의 서버 성공 응답을 받은 뒤 기존 목록으로 돌아오는 동작을 유지한다. 같은 목록의 `방금 저장한 핀 보기`를 사용자가 누르면 성공 응답의 정확한 핀 상세를 연다. 새 핀을 보이게 하는 자동 스크롤·자동 상세 이동·자동 저장은 추가하지 않는다.

## 1. 문제 정의

| ID | 분류 | 확인된 공백·목표 |
| --- | --- | --- |
| F-1 | 코드로 확인한 사용성 공백·승인된 개선 | 생성 성공 뒤 작품/회차 핀 목록으로 이동하지만 저장한 pin ID를 직접 여는 행동은 없다. 장면 순서상 화면 밖에 놓인 새 핀은 다시 찾아야 한다. 목록에 보이지 않아도 명시 CTA로 정확한 핀을 열 수 있어야 한다. |
| F-2 | 확장에 필요한 정확도·소유권 경계 | 늦은 저장 응답·계정 A→B→A·다른 작품/회차·오래된 CTA가 현재 화면의 결과처럼 표시되지 않게 한다. 기존 제품의 정보 노출 결함을 읽기만으로 확정한 것은 아니다. |
| F-3 | 후보1에서 재현한 재조회 공백 | 상세가 일시 null이면 성공 캐시의 staleTime 동안 다시 보기를 눌러도 GET을 하지 않았다. 명시 재선택 때 해당 단건 Query의 null/error만 무효화해 다시 읽고, 데이터 없는 조회 중에는 로딩을 표시한다. |
| N-1 | 보존할 정상 계약 | 생성 성공은 목록 복귀, 편집 성공은 같은 상세, 삭제 성공은 실제 이전 화면/안전 목록이다. 장면 순서·동일 시간 복수 핀·스포일러 가림·105의 같은 생성 ID와 초안 정리를 유지한다. |

수정 전후의 실제 재현·통과 수는 13장의 실행 기록으로 판정한다. 목록에서 핀이 처음 보이지 않는 것과 서버 저장 실패를 같은 상태로 취급하지 않는다.

## 2. 근본 원인과 기준선 코드

baseline `app/pins/new.tsx:27–29`의 성공 처리는 반환된 content/episode로 목록에 dismiss한다. 반환 pin ID를 이어 받는 확인 행동은 없다. `app/content/[id]/pins.tsx:23–25,47–52`는 해당 목록 Query를 표시하고 이미 보이는 행의 pin ID를 상세로 연다. 화면 밖의 새 핀을 여는 별도 출발점은 없다.

목록 정렬을 바꾸거나 첫/마지막 행을 추정해 열면 같은 회차·시간의 다른 핀을 선택할 수 있다. 31번 D-3의 장면 순서와 09번 복수 핀 허용은 정상 계약이다. 새 경로는 이 목록 의미와 분리된 서버 성공 확인용 메모리 상태로 연결한다.

좌표는 수정 전 복사본 기준이다. 새 구현은 savedPinReturn 순수 정책·store·목록 notice·상세의 실제 사용처를 함께 확인한다.

## 3. 재현·수용 시나리오

1. 합성 계정의 영화 또는 실제 회차에 많은 핀을 준비한다. 기존 장면 순서로 새 핀이 첫 화면 밖에 놓일 시간이나 시간 없는 메모를 사용한다.
2. 새 핀을 명시 저장하고 성공 응답의 id/owner/content/episode를 기록한다. 기존 목록으로 돌아오는 동안 추가 저장이나 새 핀으로의 자동 스크롤이 없어야 한다.
3. 목록에 `방금 저장한 핀 보기`가 나타난다. 누르기 전 상세로 이동하지 않고, 누르면 응답 ID의 `/pins/[id]`를 연다.
4. 상세 Query가 정확한 핀·소유자·작품·회차를 확인한 읽기 화면을 표시한 뒤 결과 heading으로 한 번 초점을 옮긴다. 메모 스포일러는 별도 해제 전까지 가린다.
5. 뒤로 같은 목록에 돌아오면 CTA를 다시 선택할 수 있다. 다른 작품/회차·계정·새 생성 진입·무관 경로·런타임 재시작에서는 예전 안내를 유지하지 않는다.
6. 저장 실패/응답 유실·상세 조회 지연/실패·삭제·중복 누름을 별개로 검증한다. CTA와 상세 재조회는 서버 재저장을 만들지 않는다.

## 4. 설계 결정

### D-1. 성공 응답의 식별자만 사용하고 기존 생성 복귀를 유지한다

create의 정상 서버 성공 응답에서 pin ID·owner·content·episode가 현재 생성 문맥과 일치할 때만 receipt를 만든다. 응답 ID를 사용하며 시간·메모·목록 순서·요청 ID로 목적지를 추정하지 않는다. 실패·타임아웃·응답 유실·복구 초안만으로 성공 안내를 만들지 않는다. 105번의 동일 client_request_id 재시도가 나중에 성공하면 그 확인된 응답으로 안내할 수 있다.

정상 성공 뒤에는 기존 content/episode 핀 목록으로 복귀한다. 영화 성공의 목록 파라미터 생략 동작도 유지한다. 기존 성공 토스트를 유지하고 긴 토스트 콜백을 추가하지 않는다. 09번의 생성 후 목록 복귀를 대체하지 않으며 31번의 편집/삭제 이동을 바꾸지 않는다.

### D-2. 현재 owner·계정 epoch·문맥·최신 token을 검사한다

`SavedPinScope`는 현재 owner·content ID·실제 episode ID(영화는 null)다. ID는 UUID 규칙으로 판정하고 회차 번호·제목으로 같은 기록이라고 추정하지 않는다. 계정 변경을 동기로 관측해 epoch를 바꾸므로 A→B→A도 과거 A의 응답을 현재 결과로 받아들이지 않는다.

신규 생성 성공을 받을 때 현재 scope/owner/epoch와 화면 focus를 다시 확인한다. 오래된 비활성 화면·다른 문맥·다른 계정의 성공 응답은 안내와 잘못된 목록 이동을 만들지 않는다. CTA를 누르는 순간에도 현재 인증·scope·최신 receipt token·화면/실제 route를 다시 확인한다. 주소 파라미터나 오래된 closure만으로 허용하지 않는다.

### D-3. 비영속 메모리이며 허용된 왕복에서만 유지한다

Zustand 메모리만 사용하며 localStorage·sessionStorage·DB·인증 저장소·주소에 receipt를 보관하지 않는다. 브라우저 새로고침/프로세스 재시작에서는 사라진다. 성공 응답이 없는 직접 URL 진입은 CTA를 만들지 않는다.

계정 변경, 새 생성 진입, 다른 작품/회차(전체 회차 전환 포함), 무관 경로에서는 안내를 정리한다. 성공 목록→그 저장 핀 상세→뒤로 같은 목록의 왕복에서는 유지하고 다시 선택할 수 있다. 목록 refetch·loading·오류·응답에 저장 핀이 없는 상태만으로 receipt를 만들거나 지우지 않는다. 웹에서는 실제 URL pathname과 episode query로 현재 경로를 판정해 Back 중 hook params의 지연으로 일찍 지우지 않는다. 네이티브는 현재 router params를 사용한다. 알려진 해당 핀의 삭제 성공은 D-6처럼 정리한다.

### D-4. 사용자 선택만 상세로 이동하며 같은 진입의 중복 push를 막는다

목록 header 영역에 일반 안내와 `방금 저장한 핀 보기`를 둔다. 목록에 해당 행이 없거나 화면 밖이어도 사용할 수 있다. 목록의 Query·정렬·필터·기존 위치 정책을 바꾸지 않고 저장 핀으로의 자동 scroll을 추가하지 않는다. 버튼을 누르기 전 자동 상세 이동/선택은 없다.

동기 ref와 disabled 상태로 빠른 연속 터치/Enter의 상세 push를 한 번으로 제한한다. 같은 목록에 돌아오면 다시 선택할 수 있다. push 자체가 실패하면 잠금을 풀고 기존 오류 피드백으로 수동 재시도를 허용한다. 자동 재저장이나 반복 이동으로 보완하지 않는다.

### D-5. 정확한 읽기 상세가 준비된 뒤 heading에 한 번만 초점을 준다

CTA를 선택한 receipt의 pin ID/owner/content/episode와 상세 Query 데이터가 모두 일치하고 isSuccess=true·isFetching=false·읽기 상태일 때만 heading focus를 준비한다. opened/focusPending과 최신 token을 확인하고 렌더 뒤 실제 초점 직전에도 인증·route·현재 receipt를 다시 확인한 뒤 focus를 acknowledge한다. Query 재렌더·background refetch·늦은 다른 응답이 초점을 반복 탈취하지 않는다.

heading은 nativeID `saved-pin-result-<pinId>`, role header, `방금 저장한 핀 · 작품명` 라벨을 사용하고 웹에서는 tabIndex=-1로 프로그램 초점을 받는다. 안내·접근성 라벨에 메모/스포일러 원문을 넣지 않는다. 기존 상세의 스포일러 해제·명시 편집 전 원문 비공개 계약을 유지한다. 일반 행/직접 주소 진입에는 새 CTA용 focus를 강제하지 않는다.

### D-6. 조회·편집·삭제와 저장 의미를 확대하지 않는다

상세 GET의 loading/error/retry/없음/권한 없는 상태는 기존 UI를 사용한다. 명시 CTA 재선택 시 해당 owner/pin ID 단건 캐시가 null 또는 error이면 그 키만 무효화해 새 GET을 허용한다. 유효한 캐시와 목록 Query는 무효화하지 않고 자동 재조회 루프도 추가하지 않는다. 데이터가 없는 refetch는 skeleton을 표시한다. 응답이 없는 핀을 새로 만들거나 저장 결과를 조작하지 않는다. 편집 저장은 같은 상세에 머물고 삭제 성공은 실제 이전 화면 또는 `/pins`로 돌아간다.

알고 있는 삭제 성공의 pin과 현재 receipt·계정·epoch·최신 token이 모두 맞을 때 그 안내만 정리한다. 삭제 취소/실패나 다른 핀의 결과로 현재 안내를 지우지 않는다. 목록의 빈 응답에 유효 receipt가 있으면 기존 emptyTitle/Description prop으로 단정적인 아직 핀이 없음 문구만 해당 화면에서 보완한다. 목록 Query·캐시·데이터 자체는 바꾸지 않는다.

> D-N 변경이 필요하면 해당 구현을 멈추고 충돌과 선택지를 보고한다.

## 5. 기각한 대안

- 새 핀의 시간/목록 index를 찾아 자동 이동: 다른 핀 선택이나 기존 위치·정렬 변경을 일으킨다.
- 새 핀을 곧바로 상세로 이동: 기존 생성 후 목록 복귀와 명시 선택을 대체한다.
- localStorage/주소에 성공 결과를 보관: 오래된 결과를 새 성공처럼 재사용할 수 있다.
- 읽기 실패를 저장 재시도로 처리: 조회 실패가 새 쓰기로 바뀐다.
- 메모를 안내에 미리 표시: 스포일러·현재 owner 검증 전 원문 노출 경로가 된다.

## 6. 타입·판정 순서

| 타입/상태 | 계약 |
| --- | --- |
| SavedPinScope | owner·contentId·episodeId 또는 null. 없는/빈 route episode는 기존 의미대로 null로 정규화하되 부정합 ID/배열은 유효 scope로 취급하지 않음 |
| SavedPinReceipt | scope + 서버 pinId·계정 epoch·최신 결과 token·opened·focusPending. 개인 메모나 인증 토큰 없음 |
| SavedPinSession | owner·epoch·serial·receipt. 비영속 메모리이며 owner 변경은 receipt 제거와 epoch 갱신 |
| 성공 확정 | 현재 생성 scope/focus → 동기 인증/epoch → 응답 id/owner/content/episode 일치 → 새 token receipt → 기존 목록 복귀 |
| 명시 열기 | 현재 목록/route → 현재 인증/scope/epoch/latest token → 동기 잠금 → 해당 pinId push |
| 읽기 focus | 명시 opened/focusPending → 정확한 Query pin·읽기 상태·성공/조회 완료 → 렌더 후 현재성 재검사 → heading focus/ack |
| 정리 | owner·새 생성·문맥/무관 route 변화·정확한 알려진 삭제 성공. Query refetch/일시 실패와 구분 |

`rememberSavedPin`·`openSavedPin`·`acknowledgeSavedPinFocus`는 각 단계의 현재성을 확인한다. 메모리 token은 UI 결과의 버전이며 인증 토큰이나 서버 쓰기 권한이 아니다. 목적지는 고정된 내부 `/pins/[id]`와 기존 목록 경로만 사용한다.

## 7. 데이터 모델 / SQL

DB·RLS·RPC·저장 payload·Query 키·기존 mutation/서비스 계약을 바꾸지 않는다. CTA의 추가 동작은 명시 navigation과 기존 상세 읽기뿐이다. 서버 쓰기는 기존 사용자의 명시 저장·편집·삭제에서만 발생한다.

시간은 정수 초, 영화 episode는 null, 같은 회차·시간의 복수 핀을 유지한다. 11번의 핀 캐시 일관성과 31번의 시즌→회차→초→작성시각→id 정렬도 유지한다. 105번 초안·생성 ID·성공 후 정리와 receipt는 별도 상태다.

## 8. 화면 명세

- 신규 핀 저장: 기존 저장/오류/초안 UI와 성공 토스트, 성공 후 목록 복귀 유지.
- 해당 작품/회차 핀 목록: header 아래 일반 안내와 48px 행동 `방금 저장한 핀 보기`. 원문을 미리 보여 주지 않고 목록 loading/error/empty와 독립적으로 현재 receipt 제공.
- 해당 핀 상세: 기존 읽기 UI와 스포일러 gate 유지. D-5 조건에서만 새 heading focus. 기존 편집·삭제·목록 버튼 유지.

UI 규칙 UI-1~UI-13과 19번 모바일 사용성을 적용한다. 새 modal·글로벌 toast 동작·애니메이션·하단 메뉴·정렬 모드를 만들지 않는다.

## 9. 엣지 케이스

| ID | 경계 | 기대·연결 검사 |
| --- | --- | --- |
| E-1 | 긴 목록·시간 없는 핀·동일 시간 여러 핀 | 응답 ID만 연결·정렬/자동 scroll 불변, T-1·T-2 |
| E-2 | 저장503·응답 유실·105 복구·재시도 | 성공 응답 전 CTA 없음·같은 생성 ID/행 수 유지, T-3 |
| E-3 | A→B→A·다른 문맥·늦은 응답 | 예전 안내/이동/메모 표시 금지, T-4·T-5 |
| E-4 | 목록 refetch/loading/empty/error·새 결과 교체 | receipt와 Query 분리·최신 token만 사용, T-6·T-7 |
| E-5 | 연속 누름·Back/재선택·push 실패 | 진입별 push1회·명시 재선택 가능, T-8 |
| E-6 | 상세 loading/조회 실패/없음·늦은 응답 | 기존 UI·정확한 읽기 결과만 focus, T-9 |
| E-7 | 스포일러·직접 주소·비활성 상세 | 원문 숨김·자동 focus 없음, T-10 |
| E-8 | 편집/삭제·다른 핀 삭제 | 기존 이동·정확한 삭제 receipt만 정리, T-11 |
| E-9 | reload·새 생성·무관 route | 오래된 receipt 재생성/복구 금지, T-5·T-12 |
| E-10 | 좁은 화면·키보드·앱 접근성 | 버튼/heading 접근과 실제 기기 검증 분리, T-13·T-14 |

## 10. 테스트·수용 표

모든 행을 자동·합성 headless·수동 또는 구체적인 미실행 이유에 대응시킨다. 행을 줄이지 않는다. 아래는 수용 기준이며 실제 실행 결과는 13장에 기록한다.

| ID | 경로·수용 기준 | 확인 방법 |
| --- | --- | --- |
| T-1 | 목록 밖에 놓인 새 핀 저장→기존 목록, 누르기 전 상세 이동0·자동 scroll0, CTA는 실제 응답 ID를 엶 | 긴 합성 목록·저장/버튼·URL/행 ID·scroll 관찰 |
| T-2 | 영화 null·실 episode·동일 회차/시간 복수 핀·시간 없음 모두 정확한 새 ID, 기존 장면 순서/필터 유지 | 순수 Scope/ID + 서로 다른 합성 핀 |
| T-3 | 실패/응답 유실/복구만으로 CTA0, 같은 ID의 명시 재시도 성공 뒤 안내·레코드1개 | 105 합성 장부·응답 유실·저장 횟수 |
| T-4 | 저장 중 A→B→A·epoch 변화·인증 미확정·비활성 화면의 늦은 성공은 안내/잘못된 이동0 | 동기 store 전이 + SDK 합성 계정 전환·지연 응답 |
| T-5 | 다른 작품/회차/전체회차·새 생성·무관 route·reload·조작 URL은 예전 CTA를 만들지 않음 | route/scope 순수 표 + 실제 화면/직접 주소 |
| T-6 | 목록 loading/error/empty/결과에 pin 없음과 현재 성공 안내는 독립. 오류/빈 응답을 성공 목록으로 위장하지 않음 | 목록 요청 게이트·가짜 응답·문구/기존 retry |
| T-7 | 새 결과가 바뀌면 오래된 token/closure/상세 응답으로 현재 안내/focus를 소비하지 않음 | 순수 최신성/epoch + 늦은 Query |
| T-8 | 빠른 2회 tap/Enter는 push1회·추가 쓰기0. Back 후 재선택 가능. push 실패는 수동 재시도 | 실제 입력·history/route 수·요청 장부 |
| T-9 | query id/owner/content/episode·isSuccess/!isFetching·읽기 상태일 때만 heading focus1회. 실패/없음/권한 없음은 기존 UI | 지연/오류/삭제 응답·activeElement/접근성 대상·추가 쓰기0 |
| T-10 | CTA/heading label에 메모0, 스포일러 해제 전 원문0. 일반 행/직접 주소·비활성 화면·반복 refetch는 CTA용 focus 탈취0 | DOM/접근성 레이블·기존 spoiler 회귀 |
| T-11 | 편집 저장은 같은 상세, 삭제 성공은 기존 복귀와 정확한 receipt 정리. 취소/실패·다른 핀 삭제는 현재 안내 유지 | 실제 편집/삭제 성공·실패·Back |
| T-12 | 같은 목록→해당 상세→Back은 CTA 유지·재선택 가능. 전역/다른 회차/새 생성·runtime 재시작은 정리 | 실제 왕복/뒤로 + 순수 route 수명 |
| T-13 | 320×640·390×844·1440×900 CTA 클릭·Tab/Enter·Back 접근 가능, 가로 넘침/예외0 | headless Chromium·DOM/초점·hit target |
| T-14 | 실제 iOS/Android·Safari·OS 키보드/화면 읽기와 웹 결과 분리. 기존104 탐색/105 입력 유지 | 환경별 수동 결과 또는 미실행 이유 |
| T-15 | 신규 순수 회귀·전체 test/typecheck/lint·격리 export·UI-13.2 통과, 기존 테스트 감소0 | 프로젝트 검증 절차 |

## 11. 변경 파일 목록

아래 파일과 해당 문서 절만 구현·검증 범위다. 기존 사용자 변경을 다시 읽고 필요한 구간만 수정한다.

| 파일 | 변경 |
| --- | --- |
| `src/utils/savedPinReturn.ts`, `src/utils/savedPinReturn.test.ts` | Scope/Receipt/Session·ID/owner/epoch/token/route 순수 정책과 회귀 |
| `src/stores/savedPinReturnStore.ts` | 비영속 메모리·동기 계정 전이·확인/열기/focus ack |
| `src/components/pins/SavedPinNotice.tsx` | 목록 안내·명시 CTA·중복 열기 잠금 |
| `app/pins/new.tsx` | 생성 진입의 이전 안내 정리, 현재 성공 검증→publish→기존 목록 복귀 |
| `app/content/[id]/pins.tsx` | notice·receipt 범위 빈 결과 문구 연결. 목록 Query 불변 |
| `app/pins/[id].tsx` | 정확한 읽기 heading focus·정확한 삭제 성공 정리. 기존 이동 유지 |
| `app/_layout.tsx` | 기존 route 관측에 receipt 유지/정리 경계 호출 |
| `scripts/qa/savedPinReturnJourney.cjs` | 합성 실제 저장→목록→상세·키보드/접근성 대상·소유권/지연/실패 경계 |
| 이 명세, `docs/README.md`, `docs/08_frontend_architecture.md`, `docs/development_next_steps.md` 해당 절 | 계약·경로·실행 결과·인수인계 |

PinComposer·pinSave·105 복구 저장소, 서버/스키마/RLS·Query 키·핀 정렬/서비스는 수정 대상이 아니다. 추가 의존 또는 D-N 변경이 필요하면 해당 변경을 멈추고 이유를 보고한다.

## 12. 범위 밖

자동 저장/scroll/상세 이동·필터 해제/새 정렬·추정 ID 선택·메모 미리보기·스포일러 자동 해제·새 modal·기기/탭 간 receipt 복구·105 정책 확대는 하지 않는다. DB·RPC·권한·secret·외부/유료 API·Vercel·배포·Git stage/commit/push·전역/신뢰 설정은 바꾸지 않는다.

기존 사용자 작업·인덱스·서버를 보존한다. 사용자 Mac의 화면·창·탭·OS 입력·캡처·Safari/시뮬레이터에 접근하지 않는다. 로컬 합성 데이터와 분리된 터미널/headless만 사용하며 기존 서버를 중단하거나 다른 포트로 우회하지 않는다.

## 13. 검증 상태와 남은 불확실성

### 13.1 기준선·후보와 수정 전후

기준 HEAD는 `2fe1470b2a1c7c20a96b38f5a3cd8f841724505e`이며 기존 사용자 미커밋 작업을 포함한다. 별도 baseline/source/candidate 디렉터리를 사용했다. 현재 기준선의 app/src/assets와 package/config401파일이 이전105번 최종 컴파일 소스와 같음을 확인해 그 합성 export를 baseline에만 재사용했다(`evidence/baseline-web-provenance.json`).

수정 전 320·390·1440px에서 실제 새 핀 저장200 각1회→같은 회차·같은 초의 다른 ID는 표시하되 새 응답 ID만 목록에서 빠진 상태로 검증했다. **3/3에서 안내 없음**을 재현했고 요구 assertion만 실패했다(exit1,3.08초). fixture/페이지/비허용 외부 요청 오류는0이다.

후보1의 새 기능 경로는 통과했으나, 임시 null 상세→실제 헤더 Back→같은 CTA 재선택에서 새 GET을 하지 않는 F-3를 별도로 재현했다. 후보2에서 명시 재선택의 해당 단건 null/error 키만 무효화하고 데이터 없는 refetch를 로딩으로 처리했다. 마지막 후보3은 native heading을 접근성 대상으로 명시한 한 줄까지 포함한다. **SCN106-a935a02e9b37**은 이7제품 파일의 해시 식별자이며 커밋/배포 ID가 아니다. 웹은 tabindex=-1 heading, native는 accessible=true 대상으로 같은 의미를 구현한다.

Node24.22.2·headless Chromium151.0.7922.34·별도127.0.0.1:8081 정적 서빙·합성 `https://fixture.invalid`만 사용한다. dotenv/온라인 Expo/텔레메트리를 끄고 가짜 공개 설정으로 빌드했으며, 실제 키·계정·DB/API·Vercel·Mac GUI/OS 입력/캡처·기존 서버를 사용하지 않았다. 후보3 격리 export는 exit0/25.57초다.

최종 후보3에서 새 흐름12개+다른 작품/삭제2개, 105복구14개+편집5개+104대표복귀6개의 **39/39**가 모두 통과했다(각 그룹 exit0). 104전부21개를 이번에 반복한 것으로 세지 않는다. 같은 최종 후보에서 기존 편집5개도 전체 실행했으며 과거3+1+1 증거와 구분한다. 새 기능 검증의 저장 RPC는15회(실패/명시 재시도 포함), 명시DELETE는1회이고 보기/Back/재조회가 기록 쓰기를 추가하지 않았다. 비허용 외부 요청·fixture/미처리 페이지 예외·hydration 오류는0이다.

검증한13파일(기존7·신규6)을 원본 로컬에 반영했다. 제품7파일은 최종 후보와 같은 바이트이며 비대상 기존757파일·HEAD·Git 인덱스/cached diff를 보존했다. 반영 후 원본 정상 진입점에서 **npm test2,056/2,056**, typecheck/lint 모두 exit0이다. 기존 EpisodeProgressCard.tsx:71 effect dependency 경고1개만 보존했고 새 lint 오류는 없다. 적용 파일/해시는 `evidence/original-application.json`, 실제 원본 실행은 `original-final-verify.log`로 구분한다. 커밋·푸시·배포하지 않았다.

### 13.2 수용 표 대응

| 행 | 실제 검증과 범위 |
| --- | --- |
| T-1 | 대표3폭에서 새 응답 ID를 목록에서 의도적으로 누락·동초 다른 ID 존재. 명시 CTA로 정확한 ID 상세·메모 확인. 새 scrollTo/목록 탐색 호출 없음 |
| T-2 | 같은 초·다른 ID/created_at과 독립인 순수 검사, 실제 영화 memo-only/null시간/null회차 저장→정확 ID 상세 통과. 정렬/Query 필터 코드 보존 |
| T-3 | 첫503 CTA0→같은 UUID 명시 재시도, 105응답유실/복구 회귀와 최종1행. 복구/조회 자체가 저장을 만들지 않음 |
| T-4 | 실제 SDK B bearer GET·A→B→A old action0, 보류 A저장200 응답을 B전환 뒤 해제해도 B화면 이동/CTA0. 순수 epoch도 확인 |
| T-5 | 실제 회차2→회차1·다른 작품 SPA 왕복에서 이전 CTA0, document marker로 hardreload 대체 금지. 순수 ID/배열/외부경로·owner/epoch/token 부정합 거절 |
| T-6 | 390px 목록 GET을 보류한 중에도 CTA 사용. 빈 목록의 아직 저장 안 됨 단정 문구 대신 별도 안내를 사용하며 정확한 핀 단건은 목록과 독립 |
| T-7 | 최신 receipt token 교체·옛 ticket/늦은 응답 거절은 순수14개와 실제 account/route 경계. 메모·시간·정렬은 receipt에 없음 |
| T-8 | 1440 연속 활성의 history 증가≤1·추가 저장0, 실제 Back 같은 목록에서 재사용. router.push 자체 throw 분기는 코드 처리이며 별도 강제 주입하지 않음 |
| T-9 | 상세 null 안전 상태·terminal400 후 명시200 재시도·정확 ID, 임시 null 캐시 뒤 CTA 재선택의 새 GET/실제 메모/초점 확인. SDK503의 최종 오류 상태는 이번 검사에서 미검증 |
| T-10 | 새 스포일러 핀은 CTA/heading에 메모0, 상세 gate가 원문을 가린 채 정확 heading focus. 명시 보기 뒤만 메모 표시. hardreload는 일반 상세로 조회되고 receipt/특별heading 자동 복원 없음 |
| T-11 | 성공 ID 상세→편집→명시DELETE1→실제 Back 같은 회차 CTA0·핀 제거. 기존105 편집5개 재실행. 삭제 취소/실패가 receipt를 지우지 않는 새 분기는 콜백 검토이며 별도 강제 DELETE실패 UI는 미실행 |
| T-12 | 같은 목록/상세/Back 재사용과 다른 work/episode/owner·runtime reload 정리 구분. 새 생성은 focus/route 정리와 ticket 정책 검사 |
| T-13 | 320×640·390×844·1440×900 CSS px에서 CTA48px/수평 범위/가로 넘침·Tab/Enter·actual activeElement 및 실제 정확 pin data. OS 키보드 검증 아님 |
| T-14 | 기존104 대표6·105복구14/편집5 headless 회귀. 실제 iOS/Android·Safari·VoiceOver/TalkBack·native 키보드는 기기/GUI 이용 금지로 미실행 |
| T-15 | 새 순수14개 포함 전체2,056개·typecheck/lint·격리 export, 역할/라벨/금지 API guard. 원본 진입점 결과는 아래 최종 확인과 구분 |

첫 상세503 하네스는 SDK GET 자체 retry와 TanStack retry를 누락해10초를 초과했다. 서비스/재시도 정책은 바꾸지 않고 terminal400→명시200으로 오류 상태를 확인했다. SPA 검사의 아이콘 포함 이름·동일 제목2개 locator 문제와 최초 null 검사에서 안전 목록 fallback을 선택한 하네스 문제도 제품 결함과 분리해 보존했다. F-3는 실제 헤더 Back 뒤 새 GET0을 assertion으로 확인한 제품 후보 결함이다.

### 13.3 재실행과 증거

전체 검사는 `python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`, 순수 정책은 `--tests src/utils/savedPinReturn.test.ts --only test`다. 브라우저 QA는 합성 export를 `SCENENOTE_UI_WEB_ROOT`, 설치된 Playwright/Chromium을 `SCENENOTE_PLAYWRIGHT_MODULE`/`SCENENOTE_CHROMIUM_EXECUTABLE`에 지정해 `node --test scripts/qa/savedPinReturnJourney.cjs`를 순차 실행한다. 실제 프로젝트 설정이나 운영 URL을 테스트 설정으로 바꾸지 않는다.

증거 루트: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-saved106-juyc7a56`. `evidence/candidate3-identity.json`/`candidate3-build-status.json`/`candidate3-browser-status.json`과 각 JSON 장부를 확인한다. baseline·중간 후보·최종 후보와 단순 설정/실제 실행을 구분한다. 미리보기나 운영 배포는 하지 않았다.

### 13.4 남은 범위

실제 운영 저장/RLS/호스팅·외부 API·실기기·native 접근성·OS 키보드는 미검증이다. 이번 QA는 분리된 headless 컨텍스트와 합성 응답으로 UI 동작을 확인한 것이다. receipt는 같은 실행의 짧은 UI 상태이며 브라우저 새로고침·프로세스 재시작 뒤 복구하지 않는다. 핀 자체는 상세 GET으로 다시 읽으며, 이전105의 별도 초안 복구/UUID 정책은 보존한다. 프레임워크가 throw 없이 navigation을 무시하는 상황·삭제 실패 강제 주입·동일 문맥 재진입 뒤 보류 성공 콜백의 모든 조합은 별도 미검증이다.

### 13.5 일시적 상세 조회 실패 후속 점검 (2026-11-27)

이 절은 13.2 T-9의 과거503 미검증 기록에 후속 근거를 추가한다. 기존 저장·조회 재시도 정책과 D-1~D-6을 변경하지 않는다. 합성 저장200을 받은 핀의 `방금 저장한 핀 보기` 이후만 확인하며 조회·복귀가 저장 RPC를 다시 만들면 실패다.

격리 기준선의390px에서 Retry-After 없는503은 설치 SDK의3회 재시도와 Query retry1을 모두 소진해 GET8회·약15.548초 뒤 오류/`다시 시도`를 정상 표시했다. 명시 재시도의9번째 GET200은 같은 핀 ID를 읽고 저장 RPC/레코드는1개였다. 따라서 이 경로에는 제품 수정을 추가하지 않았다. 15초는 기본 backoff를 사용한 해당 합성 측정이며 서버 응답 시간·Retry-After에 따른 모든 환경의 최소 시간이 아니다.

완전한 브라우저 오프라인은 별개였다. navigator.onLine=false·offline event와 모의하지 않은 같은 출처의 no-store fetch 실패를 확인한 후 CTA를 눌렀다. GET0인 정상 Query pause 중120RAF 동안 skeleton만 있고 복구 안내/재시도는0이었다. 재연결 후 같은 핀200·저장 RPC1개를 확인해 저장 유실과 분리했다. 이 불편만 `app/pins/[id].tsx`의 데이터 없는 `isPaused` 분기로 보완했다. `인터넷 연결을 확인한 뒤 다시 시도해 주세요.`와 기존 ErrorState 재시도를 표시하며 헤더 뒤로·기존 캐시/편집·Query 정책·저장/초안 계약을 유지한다.

404 상태만으로 핀 삭제를 단정하지 않는다. 설치 SDK는404 오류 객체를 실패로, 빈404/배열404를 성공/빈 데이터로 호환 처리하며 정상200의 빈 응답도 null이다. 제품은 기존 오류/없음 분기를 유지하고 후속 QA에서 응답 형태와 상태를 함께 기록한다. 실제 운영 DB의 존재/권한을 이 합성 결과로 추정하지 않는다.

최종 제품 후보는 **SCN106R-68542b683dcf**의 `candidate1`/`candidate1-web`이다. 제품 변경은 `app/pins/[id].tsx`에 추가한 paused 안내1줄뿐이며 SHA256은 `68542b683dcf541cc42ad2f43b1d89e3660a11295324f1099fdc0fcc807feca3`이다. 기존 retry·getPin/Query·저장/초안·107 복원 코드는 바꾸지 않았다. 같은 후보에서 신규 고유15개와 기존106 기본12·107 core6·105 편집5의23개, 합계 headless **38/38**이 통과했다. 선행390px 후보2건은 진단용이며 최종15건에 중복 합산하지 않았다.

| 후속 항목 | 실제 결과 |
| --- | --- |
| 503 320/390/1440px | GET8회 실패 뒤 오류/재시도, 명시9번째 GET200은 같은 ID. 실제 SDK 기본 backoff로 약15.53초이며 GET과 저장을 구분 |
| 격리 브라우저 offline 3폭 | 실제 navigator/event·no-store fetch 거부. 조회0·안내/재시도1·skeleton0·없음0, 오프라인 재시도 추가 조회/쓰기0, 재연결 후 같은 핀 복원 |
| 온라인 transport 실패390px | navigator는online인 채 route.abort로 TypeError를 모의. GET8회 소진·오류와 없음 구분 후 같은 ID 수동200, 약15.52초 |
| 404 JSON 오류/404 빈 본문/200[] | 각1건. 오류 객체는 오류·재시도, 빈 응답은 없음 상태. 실패를 저장 실패로 바꾸지 않음 |
| 늦은 응답과 SDK 계정/회차 전환 | 각1건. 같은 문서의 실제 버튼 탐색/SDK 전환 뒤 늦은 이전 읽기200은 현재 화면/heading focus를 오염시키지 않음 |
| 스포일러·지연 읽기 | 1건. 실패·재시도/지연 중 원문과 label 노출0, 명시 해제 전 가림 유지 |
| 이미 읽은 상세의 offline | 1건. 기존 메모·편집 입력을 유지하며 추가 GET0. paused 안내로 기존 데이터/폼을 덮지 않음 |
| 깊은 회차 목록 복귀 | 1건. 조회 오류·수동 재시도/이탈 뒤 같은 ID의 위치/초점 복원, 측정 상대 위치 차이0px |

신규15건 각각 저장 RPC1회/레코드1개이며 재시도·복귀는 기록 쓰기를 추가하지 않았다. 운영·비허용 외부 요청·fixture/미처리 페이지/수화 오류는0이다. 원본 반영 전 순수 관련34·타입/린트도 exit0, 격리 export는 exit0이다.

원본 로컬에는6파일(제품1·신규 QA1·문서4)만 반영했고 비대상 기존771파일·HEAD·Git 인덱스/cached diff를 보존했다. 반영 후 정상 `npm test`의2,071/2,071·typecheck·lint는 모두 exit0이며 기존 EpisodeProgressCard:71 경고1개만 유지했다. 실행은 `python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`, 로그는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-_2cj4v78/`다. 파일별 전후 줄/바이트·SHA와 보존 결과는 `evidence/change-manifest.json`, `application.json`, `final-audit.json`에 기록했다. 제품은 후보1과 같은 바이트이며 문서 마감만으로 export/38건을 다시 반복하지 않았다. 자체8081 테스트 서버는 모두 종료했다.

근거 루트는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-read108-1zctk21f`다. `evidence/baseline-priority-ui-*`, `candidate1-core-new-ui-*`, `candidate1-edge-ui-*`, `regressions-status.json`, `candidate1-manifest.json`에 baseline·후보·실행 하네스 버전·장부를 나눴다. 신규 수동 QA는 `scripts/qa/pinReadRecoveryJourney.cjs`이며 정상 npm test의 순수 테스트 건수와 별도다. 핵심503 당시 Retry-After는 브라우저 CORS에서 노출되지 않아3폭 모두 기본 backoff를 소진했다. 최종 하네스의 명시 즉시503 fixture는 해당 헤더를 노출하며 후속 spoiler 사례에서 약1.39초로 확인했다. 측정 조건이 다른 시간을 같은 성능 수치로 비교하지 않는다.

최종 QA SHA256은 `b1cfc3e8eb702948422d5838ed53bac9700aa1c80036ef7d0a76ce7ce40d141d`(581줄·46,544바이트)이며 후속5건 실행본과 같다. 핵심10건 실행본에는 후속 case/helper가 없어 `evidence/final-qa-from-core.diff`와 별도 실행 SHA로 보존했다. `evidence/candidate1-final-ui-summary.json`에 신규15건과 fixture 버전을 정리했다. 기존23건은 별도 `regressions-status.json` 근거를 사용한다.

실제 Safari/iOS/Android·OS 네트워크/키보드 전환·운영 DB/RLS/호스팅, 다른 작품 SPA, 새 QA의 직접 핀 주소 조회 실패는 미검증이다. route.abort는 실제 AbortSignal 취소와 구분하며, 이탈한 GET 자체의 즉시 취소를 보장하도록 서비스 정책을 바꾼 것은 아니다. 현재 화면/초점 오염 방지를 확인한 범위다. 맥 GUI·캡처·기존 서버·운영/외부 서비스·Git stage/commit/push·배포를 사용하지 않았다.

## 14. Codex 실행 지시

### ROLE & GOAL

신규 핀 저장 후 사용자가 정확한 저장 핀을 명시적으로 열 수 있게 한다. 성공 응답만 현재 문맥의 메모리 receipt로 만들고 기존 목록 복귀·편집/삭제·105 입력을 유지한다. 운영과 분리된 로컬 복사본에서 구현·검증한다.

### READ FIRST

1. `docs/00_ui_style_rules.md` — 공통 UI·입력·접근성·검증 규칙.
2. 이 명세 전체와 `AGENTS.md`, README의 실행 조건/변경 종류별 검증.
3. `docs/19_mobile_usability_spec.md`, `docs/11_screen_implementation_spec.md` SCR-010A/B·SCR-011·캐시/스포일러.
4. `docs/09_timeline_pin_ux.md`, `docs/31_usability_review_fixes_spec.md` 생성·정렬·편집/삭제 이동.
5. `docs/104_navigation_return_and_draft_fixes_spec.md`, `docs/105_pin_draft_recovery_spec.md`, 11장 현재 코드/기존 회귀와 하위 AGENTS/override.

### 바꾸면 안 되는 설계 결정

D-1~D-6과 9장 경계 전부를 유지한다. 성공 pin ID·동기 owner/epoch·현재 scope/latest token·명시 CTA·비영속 수명·조회 완료 후 focus가 핵심이다. 기존 생성 목록 복귀·편집 같은 상세·삭제 안전 복귀·정렬·스포일러·105 같은 ID/초안 정리는 바꾸지 않는다.

### STEP 1 — 기준선과 신규 경계를 고정

경로·HEAD·dirty·하위 지침과 기존 서버를 확인하고 보존한다. F-1의 목록 밖 새 핀을 합성 데이터로 재현하고 T-1~T-15에 대응시킨다. F-2는 재현 근거 없는 정보 노출 결함으로 확대하지 않으며 실패 경로를 검증한다. F-3의 임시 null→Back→명시 재선택은 같은 핀 ID를 새로 읽는지 확인한다. 순수 검사는 node:test·node:assert/strict만 쓰고 RN/Expo/Supabase 런타임을 import하지 않는다.

### STEP 2 — 현재 성공 결과의 순수 정책과 메모리 수명

ID/owner/계정 epoch/문맥/latest token과 route 유지/정리를 먼저 검증한다. 늦은 응답과 A→B→A가 새 결과를 만들지 않게 한다. 비영속 계정 observer와 UI receipt를 연결하고 URL/초안/디스크로 복원하지 않는다.

### STEP 3 — 성공 복귀·명시 CTA·상세 focus

신규 생성의 현재 성공 응답만 publish하고 기존 목록으로 dismiss한다. notice는 Query와 분리하고 동기 잠금·실패 후 재시도를 제공한다. 정확한 읽기 Query가 준비된 뒤 현재성 재검사·focus/ack를 한 번 수행한다. 메모·스포일러를 새 라벨에 넣지 않으며 정확한 삭제 성공만 해당 안내를 정리한다.

### STEP 4 — 실제 진입점 회귀와 종료

T-1~T-15 전부를 합성 저장/읽기·키보드·route 경계와 기존104/105 회귀에 대응시킨다. 추가 자동 쓰기/scroll이 없는지 요청 장부를 대조한다. 웹/앱·합성/실제·전체/선택 검사를 구분해 명세/작업 기록의 해당 절에 남긴다.

### 검증 명령

기능 변경에는 `.agents/skills/scenenote-verify/SKILL.md`와 README의 정상 Node 경로를 적용한다.

```sh
npm test
npm run typecheck
npm run lint
```

격리 소스에 합성 공개 설정만 넣어 export와 headless QA를 실행하며 원본 .env는 읽거나 복사하지 않는다. 8081 점유 시 기존 서버를 중단하지 말고 검사 차단으로 기록한다. 통과한 같은 검사를 근거 없이 반복하지 않고 전체 검사는 필요한 완료 지점에 수행한다.

### DEFINITION OF DONE

- [ ] D-1~D-6과 T-1~T-15에 결과 또는 구체적인 미실행 이유가 있다.
- [ ] 성공 응답의 정확한 pin ID/owner/content/episode, 현재 epoch/token·늦은 응답 차단을 확인했다.
- [ ] CTA 이전 자동 이동/scroll0·추가 서버 쓰기0·진입별 push1회를 확인했다.
- [ ] 정확한 읽기 heading focus1회·스포일러 비공개·기존 편집/삭제·104/105 회귀를 확인했다.
- [ ] 전체 test/typecheck/lint·격리 export가 통과하고 기존 테스트를 줄이지 않았다.
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(기존 패턴과 변경 구분)을 확인했다.
- [ ] 웹·앱 수동 확인 표를 보고했다. 실제 기기 미실행을 숨기지 않았다.
- [ ] 원본 사용자 파일·인덱스·서버·화면·운영 환경을 보존하고 의도한 diff만 확인했다.

### 변경 파일 범위

제품 파일은 `src/utils/savedPinReturn.ts`, `src/stores/savedPinReturnStore.ts`, `src/components/pins/SavedPinNotice.tsx`, `app/pins/new.tsx`, `app/content/[id]/pins.tsx`, `app/pins/[id].tsx`, `app/_layout.tsx` 7개만 허용한다. 검증 파일은 `src/utils/savedPinReturn.test.ts`, `scripts/qa/savedPinReturnJourney.cjs`다. 문서는 `docs/106_saved_pin_return_action_spec.md`, `docs/README.md`의 106행, `docs/08_frontend_architecture.md`와 `docs/development_next_steps.md`의 해당 절만 허용한다. 추가 의존·D-N/기존 저장 계약 변경이 필요하면 그 변경을 멈추고 이유를 보고한다.

### 보고 항목

1. 바뀐 화면과 생성→목록→명시 상세/Back, 변경 파일과 기존 작업 보존.
2. T-1~T-15 결과·건수/종료 코드·정확 ID/epoch/route·추가 쓰기/중복 push·focus 근거.
3. 합성/실제·웹/iOS/Android·로컬/원격 차이, 미검증 이유와 남은 위험.
4. 범위 밖 의존·설계 충돌이 있으면 구현하지 않은 이유.

### 금지사항

자동 저장/scroll/상세 이동·추정 ID 이동·스포일러 자동 공개·오래된 결과 재활성화·원문/비밀의 receipt 보관을 추가하지 않는다. 운영/유료 API·실데이터·배포·Git stage/commit/push·전역/신뢰 설정·사용자 GUI/캡처·기존 서버 중단은 금지한다. 테스트 행 삭제·기대값 완화·실패 숨기기·범위 밖 리팩터링을 하지 않는다.
