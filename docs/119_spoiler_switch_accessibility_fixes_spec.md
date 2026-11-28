# 119. 후기·핀 스포일러 스위치 접근성 정정

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~118 로컬 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [ARIA 상태](75_web_aria_state_fixes_spec.md), [입력 보존](95_progress_draft_and_status_confirmation_fixes_spec.md), [후기 이탈 보호](114_review_browser_traversal_guard_fixes_spec.md), [115 결과](115_watch_date_input_accessibility_labels_fixes_spec.md).

## 1. 문제 정의

후기 편집기의 스포일러 스위치는 시각 문구가 있지만 웹 접근성 이름이 비어 있다. 핀 편집 스위치는 이름·켜짐 상태를 전달하나 키보드 Space로 바뀌지 않는다.115 후속 조사에서 보류했던 문제이며 신작 검색·등록 완료 후 재개한다.

## 2. 근본 원인

`ContentReviewEditor`의 React Native Switch에 accessibilityLabel이 없다. `SpoilerToggle`은 `role=switch`, 이름·aria-checked·onPress만 지정한다. 설치된 react-native-web0.21.2 PressResponder는 Space를 button 태그/역할에만 연결하며 switch 역할의 div에는 연결하지 않는다. Pressable의 사용자 onKeyDown은 내부 키 처리 뒤 호출된다. 기존 `EpisodeProgressCard`의 웹 Space 보완 방식이 재사용 근거다.

## 3. 재현 시나리오

합성 콘텐츠 상세에서 후기 Switch의 AX 이름·checked를 조회하고 Tab/Space로 조작한다. 스포일러로 저장된 핀 상세는 메모가 가려져 있는지 확인한 뒤 편집→Switch에 초점→클릭/Enter/Space를 각각 대조한다. 변경 전 두 제품 파일이 보류 당시와 같은 바이트임을 먼저 확인한다.

## 4. 설계 결정

### D-1. 보이는 문구와 같은 고정 이름

후기 Switch에 `accessibilityLabel="스포일러 포함"`만 추가한다. 이름은 켜짐/꺼짐에 따라 바꾸지 않고 기존 value/disabled/onValueChange를 유지한다. 네이티브 Switch의 checked·키보드 처리를 수동으로 중복하지 않는다.

### D-2. 핀의 웹 Space만 보완

기존 role·aria-checked·onPress는 그대로 둔다. 웹에서 Space만 기본 스크롤을 막고 기존 onToggle로 전달한다. 반복 keydown은 추가 토글하지 않으며 이미 처리된 이벤트·Ctrl/Alt/Meta 조합은 가로채지 않는다. Enter·포인터·네이티브 onPress는 기존 경로를 유지한다. 근거는 [W3C Switch 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)이다.

### D-3. 저장·초안·가림 계약 유지

토글만으로 API 쓰기를 하지 않는다. 미저장 초안의 이탈 취소·명시 버림, 저장 실패 후 입력/flag 보존, 성공한 명시 저장과 새로고침 복원을 유지한다. PinComposer의 formLocked guard·기존 save payload·기본값·저장된 스포일러의 명시적 보기/가림 정책은 변경하지 않는다. 날짜·회차·메모를 변경하지 않는다.

## 5. 기각한 대안

switch 역할을 button으로 바꿔 Space를 얻거나 label을 상태마다 바꾸지 않는다. React Native Switch 전체 교체, 공용 PressResponder 패치, 저장·스포일러 정책 변경과 스타일 정리는 범위 밖이다.

## 6. 계약

후기: 고정 이름+기존 Switch value. 핀: 고정 이름+기존 aria-checked; 웹 Space 단일 keydown당 기존 boolean 반전 한 번. held repeat·keyup은 추가 반전하지 않는다. 기존 pointer/Enter도 단일 전환을 유지한다. 원격 쓰기는 기존 명시 저장만 허용한다.

## 7. 데이터 모델 / SQL

스키마·서비스·Query 키·RPC·migration 변경 없음. 후기 is_spoiler와 핀 p_is_spoiler의 기존 의미·소유권을 유지한다.

## 8. 화면 명세

후기와 핀의 시각 문구·치수·색·배치는 그대로다. 웹 AX에서 스위치 이름과 checked가 읽히며 키보드 초점을 유지한다. 스포일러 핀 상세는 편집하지 않은 상태와 취소 후 계속 가려진다.320/390/1440 CSS px는 합성 Chromium 검사이며 실기기나 실제 낭독기 결과로 표현하지 않는다.

## 9. 엣지 케이스

켜짐/꺼짐·연속 Space·held repeat·keyup·Enter·클릭·초점/스크롤·기존 true·취소 확인의 계속 작성/명시 버림·저장 실패/재시도·저장 중 잠금을 구분한다. 핀의 시간·메모와 후기 초안·시청 날짜는 토글에 의해 바뀌지 않아야 한다.

## 10. 테스트 표

| ID | 입력/상태 | 수용 기준·검증 |
|---|---|---|
| T-1 | 변경 전 후기/핀390 | 현재 AX 이름/state와 포인터·Enter/Space 대조, 보류 근거 재확인 |
| T-2 | 후기320/390/1440 | 이름 스포일러 포함·true/false, Space·초점·초안 및 명시 저장/새로고침 |
| T-3 | 핀320/390/1440 | 이름·checked 유지, Space/Enter/포인터 단일 토글, held repeat/keyup 중복0·스크롤 방지 |
| T-4 | 핀 상세→편집→이탈 취소/명시 버림 | 시간·메모·flag 초안 유지 또는 기존 저장값 복귀, 쓰기0·기본 가림 |
| T-5 | 후기/핀 저장 실패·재시도 | 입력/flag 유지, 기존 대상/요청 값, 성공 저장 후 복원, 저장 중 변경 guard |
| T-6 | 구조·기존 코드 | 관련 ARIA/문서 guard·typecheck/lint·격리 export·제품 비대상 diff/해시 |

## 11. 영향 범위

제품은 `src/components/content/ContentReviewEditor.tsx`와 `src/components/pins/SpoilerToggle.tsx`만 변경한다. QA는 `scripts/qa/spoilerControlJourney.cjs`이며 기존 후기/핀 합성 fixture를 필요한 범위로 재사용한다. 이 명세·목차·작업 기록을 연결한다. 다른111~118 제품·문서·QA는 보존한다.

## 12. 실행·금지

분리된 headless Chromium·합성 입력과 loopback 임시 포트만 사용한다. Mac GUI/캡처/OS 입력·기존8081/서버·운영/원격/배포 상태·실데이터·Git 인덱스/커밋/푸시/배포 금지. 변경 관련 검사와 필요한 동선만 수행하고 전체 앱 테스트를 반복하지 않는다.

## 13. 결과·남은 한계

115 후속 보류 증거와 현재 두 제품 파일/설치 RN-web 코드가 일치했다. 기존118 빌드390px에서 핀은 이름/state·클릭·Enter가 정상이나 Space 미토글·미세 스크롤을 재현했다. 후기 이름 누락은 라이브러리 시즌 접미사를 반영한 QA 선택자로 보정해 해당1건만 재검증했다. 후기 AX name은 빈 문자열이었고 기본 Space의 checked 전환은 정상이었다. 두 관찰 모두 쓰기0, 제품 변경0이었다.

수정은 후기 이름1줄과 핀 웹 Space 처리만 적용했다.320/390/1440 CSS px 후보 **고유8동선**을 확인했다. 최초8선택7통과 후 핀 재시도 대기가 편집 중 표시를 저장 결과로 먼저 읽던 QA 경쟁만 고쳐 해당1건 재검증 통과했다. 후보80파일·제품2파일·설정은 같은 해시이며, 최종 단일8/8 실행으로 표현하지 않는다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 변경 전 핀1건+후기 보정1건으로 두 결함 재현, 현재 제품/보류 소스 동일 확인 |
| T-2 | 후기3폭 이름 스포일러 포함·checked 양방향, Space/클릭·초점·스크롤·이탈 취소 후 초안, 명시 REST upsert1회와 새로고침 |
| T-3/T-4 | 핀3폭 Space/Enter/포인터 단일 전환, held repeat/keyup·Ctrl+Space 추가 토글0, 초점·스크롤 유지, 취소의 계속 작성/버림과 시간·메모·기존 true 가림 보존. 재편집 후 명시 RPC1회·새로고침/수동 보기 |
| T-5 | 후기/핀503→명시 재시도200 각1건. 초안·flag·같은 pin ID 유지. 기존 pending/formLocked 분기는 소스 바이트로 보존 확인했으며 별도 장시간 지연 중 모든 입력 조합은 미실행 |
| T-6 | ARIA/이름/문서 guard33건·typecheck·lint·격리 합성 export·최종 경로/diff 검사 통과. 기존 EpisodeProgressCard:71 경고1만 유지 |

통과한 고유 시나리오 기준 후기 POST5회(성공4·의도한503 1), 핀 RPC5회(성공4·의도한503 1)다. 토글/취소만의 쓰기0, 날짜·추가 관계 쓰기0, fixture/페이지/수화/비허용 외부 요청0. PinComposer·서비스·RPC·초안 저장소·스포일러 가림 컴포넌트는 수정하지 않았다.119가 보완하지 않은 111~118 검사와 전체 앱 테스트는 반복하지 않았다.

재현: `SCENENOTE_SPOILER_MODE=baseline|candidate`와 격리 `SCENENOTE_UI_WEB_ROOT`, `SCENENOTE_UI_ROUTE_CONFIG`, 별도 `SCENENOTE_UI_ARTIFACTS`, 설치 Playwright/Chromium 경로를 지정해 `node --test scripts/qa/spoilerControlJourney.cjs`를 실행한다. baseline은 수정 전 합성 export가 필요하다. 증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-spoiler119-qv_ryslj/evidence`의 baseline·baseline-review-corrected·candidate·candidate-pin-retry-corrected·ui-summary.json·product-source.json.

AX 트리는 실제 낭독기·VoiceOver/TalkBack 검증을 대신하지 않는다. 실제 운영 저장/Auth/JWT/RLS·실기기/iOS/Android·Safari·OS 키보드는 미검증이다. 운영/원격/배포 상태·Mac GUI/캡처·기존8081/서버·Git 인덱스/커밋/푸시/배포는 건드리지 않았다.

다음 별개 후보는 별점 숫자 버튼이 AX에서 별점 문맥과 선택값을 충분히 구분하는지 확인하는 것이다. `src/components/form/RatingInput.tsx` 소스만 읽었으며 아직 확정 결함으로 보지 않는다.

## 14. Codex 실행 지시

READ FIRST: AGENTS.md, docs/00_ui_style_rules.md, 본문 D-1~D-3, docs/75·95·114·115. 현재 dirty/index/서버를 확인하고 기존 변경을 보존한다. scenenote-verify를 적용한다.

1. 보류 증거와 현재 코드를 대조하고 실제 화면에서 T-1을 재현한다. 정상이라면 불필요한 수정 없이 근거를 남긴다.
2. 확인된 이름/웹 Space만 최소 수정한다. 역할·checked·초안/저장/가림·기존 스타일을 바꾸지 않는다.
3. T-2~T-6을 실제 결과/미실행 사유와 연결한다. 합성 export와 설치 Playwright/Chromium 경로를 지정해 `node --test scripts/qa/spoilerControlJourney.cjs`를 실행한다. baseline/candidate 선택은 QA의 환경변수를 확인한다.
4. 관련 guard·타입·린트·격리 build와 diff를 확인한다. 동일 범위의 통과한 검증은 불필요하게 반복하지 않는다. 운영/GUI/커밋/푸시/배포 금지.
5. 변경 위치·재현 전후·검증 수/환경·실제 저장이 아닌 합성 범위·남은 한계와 다음 후보를 한국어로 보고한다.
