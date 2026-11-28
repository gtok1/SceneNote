# 130. 직접 등록 폼의 필수 오류와 수정 대상 연결

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~128 변경 보존

챕터: CH0 · 계획: CH0-2 · 계기: 사람 요청(기존 문서의 운영 표식 보완)

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [비공개 직접 등록](117_private_manual_content_registration_spec.md), [오류 편집 원칙](123_review_error_edit_feedback_fixes_spec.md), [최근 결과·다음 후보](128_manual_delete_return_cache_fixes_spec.md).

## 1. 문제 정의
제목을 비우거나 분류를 선택하지 않고 직접 등록하면 global polite 문구만 나오고 초점은 등록 버튼에 남는다. 입력과 오류 설명 연결/invalid 상태·이름 있는 분류 group도 없어 어느 항목을 고칠지 파악하기 어렵다. 기존 입력 보존·명시 선택·쓰기 차단은 정상이며 유지한다.

## 2. 근본 원인
ManualContentNewScreen은 client/server 오류를 같은 string에 두고 폼 아래에서만 표시했다. Field/Action에는 필드별 error ID·description·invalid·focus ref가 없었다. UI의 category 선검사도 기존 canonical validator의 제목→분류→구분 순서를 앞질렀다.

## 3. 재현 시나리오
1. 같은 소스의 기존128 합성 export에서 애니 선택·공백 제목·구분 정보를 입력하고 제출한다.
2. 제목 오류 문구는 있으나 textbox DOM/AX invalid·description이 없고 등록 버튼 초점이 남는지 관찰한다.
3. 제목/구분은 입력하고 분류를 비운 별도 폼에서 group/두 버튼 오류 연결과 초점을 확인한다. 두 경우 모두 RPC0·입력 보존이 정상 대조다.

## 4. 설계 결정
### D-1. 기존 검증 규칙을 field/message와 함께 공유한다
nullable category를 받는 ManualContentDraft와 ManualContentValidationIssue(field:title/category/edition,message)를 추가한다. getManualContentValidationIssue에 기존 조건/문구를 옮기고 validateManualContentInput(ManualContentInput):string|null은 같은 message를 반환한다. 제목 공백→200자→분류→구분80자 순서를 유지한다. UI는 같은 issue.field로 표시/초점을 정하며, 검증 뒤 실제 category만 좁혀 mutation에 전달한다. 임시 애니·자동 분류·원문 정규화는 없다.
### D-2. 오류를 해당 입력과 접근성 트리에 연결한다
Field/Action의 optional validationError(id,message)를 이용해 입력 아래 caption/error 색·테두리와 aria-invalid/aria-describedby·native hint를 연결한다. category는 이름 ‘분류’의 group과 기존 button/pressed 선택을 유지하고 group/두 버튼에 같은 오류 ID를 준다. useId의 폼별 prefix로 ID 충돌을 피하며, 오류가 사라지면 IDREF도 제거한다. 제목은 aria-required로 표시하며 기존 라벨·maxlength·선택 의미는 바꾸지 않는다. 옵션 없는 기존 화면에는 속성/오류 UI가 추가되지 않는다.
### D-3. 명시 제출 후 첫 오류에만 초점을 요청한다
오류 Text가 commit된 뒤 focusTarget effect로 제목/구분 TextInput.focus 또는 첫 분류 버튼에 초점을 요청한다. 웹은 DOM focus, native 분류는 기존 findNodeHandle/AccessibilityInfo 패턴이다. owner/alive·현재 issue 일치를 확인하고 요청을 null로 종료한다. 분류 focus는 선택/제출이 아니며 수정 자체로 초점을 다시 옮기지 않는다. native 하드웨어 키보드/AT 효과는 미검증이다.
### D-4. 오류와 입력·서버 실패의 수명을 구분한다
관련 필드만 편집하면 그 필드의 client issue를 다시 판단해 유효하면 해소한다. 공백처럼 여전히 잘못된 값은 오류를 유지하고 무관한 필드 편집은 지우지 않는다. 다음 명시 제출에서 전체 검증을 다시 한다. server error는 별도 global/polite로 유지하고 입력 편집만으로 지우거나 개별 필드를 invalid로 만들지 않는다. 새로운 제출에서 client 오류가 나오면 그 표시로 전환한다.
### D-5. 저장·취소·계정 정책은 유지한다
입력 raw title/edition·category 명시 선택·200/80 제한·create lock/pending/dirty 이탈·safe 오류·expected_owner·RPC 멱등성·성공 ID 상세 이동은 바꾸지 않는다. client 오류는 RPC0이며 유효한 명시 제출만 기존 create를 호출한다. D-N 변경이 필요하면 멈추고 보고한다.

## 5. 기각한 대안
가짜 category로 기존 validator 호출·모든 필드 invalid·메시지를 입력 라벨에 덧붙임·오류 때 전체 폼 remount·입력 편집마다 focus/등록·server 실패 때 초안 초기화·원문 trim 저장은 기각한다.

## 6. 계약
ManualContentInput/기존 서비스 validator 시그니처는 그대로다. helper의 첫 issue 순서와 문구를 공유하고 UI null category guard를 유지한다. 같은 필드 issue만 관련 편집으로 갱신하며 global server error는 field metadata와 분리한다. 설명 Text/IDREF는 같이 생성·제거하고 submit focus 요청은 처리 후 종료한다.

## 7. 데이터 모델 / SQL
변경 없음. 생성 RPC·별도 비공개 테이블·RLS·중복 identity·제목/구분 정책·누적 시청 기록은 그대로다. fixture는 합성 create_user_manual_content만 expected_owner/category/title/edition을 확인해 허용하고 그 밖 쓰기를 차단한다. 실제 DB/Auth/JWT/RLS 증명이 아니다.

## 8. 화면 명세
작품 제목·분류·구분 정보의 기존 위치/라벨/44px 조작을 유지한다. 알려진 오류만 해당 입력 아래 또는 분류 선택 아래에 표시하며 기존 테두리의 색만 token으로 바꾼다. shared Field/Action의 새 옵션은 이 폼에만 전달한다. UI-1~UI-13을 따른다.

## 9. 엣지 케이스
| ID | 상황 | 기대·테스트 |
|---|---|---|
| E-1 | 제목 공백·분류 미선택 | 첫 오류 field/AX 설명·초점, 입력 보존·RPC0. T-1/T-2/T-3 |
| E-2 | 동시 누락·단계 수정 | 제목 우선→수정 재제출 때 분류, focus가 category를 자동 선택하지 않음. T-3 |
| E-3 | 관련/무관 필드 편집·공백 유지 | 관련 issue만 해소/갱신·무관 issue/새 입력 초점 보존, 다음 submit 재검증. T-4 |
| E-4 | held503·중복 click/Enter·명시 retry | pending 잠금·초안 유지·global 서버 오류/필드 invalid 분리·최종1행. T-5 |
| E-5 | raw200/80·잘못된 enum·Unicode | UI 제한·순수 메타데이터/동일 문구·원문 mutation 입력 보존. T-6 |
| E-6 | 이전 공용 Field/Action·owner/취소 | 미지정 옵션은 기존 동작·이탈 보호·late focus owner 검사. T-7 |

## 10. 테스트 표
모든 행을 실제 결과 또는 미실행 이유에 대응한다. 후보 건수는 계획이며 실제 실행은13장에 기록한다.
| ID | 방법 | 수용 기준 |
|---|---|---|
| T-1 | 기존128 export 합성 기준선2 | 제목/분류의 오류 연결·focus 누락 확인, 입력/선택 보존·RPC0 |
| T-2 |320/390/1440 CSS px 제목 오류→수정 | inline ID↔description·DOM/AX invalid·textbox 초점·유효 수정 해소/입력 보존→RPC1/정확ID 상세 |
| T-3 | 분류 누락·동시 누락·키보드 선택 | named group/각 버튼 설명·첫 버튼 focus/자동 선택0·제목 먼저·명시 선택/등록1 |
| T-4 | 무관 구분 편집·관련 제목 수정/Enter | 기존 issue/사용자 초점 유지·유효해소·입력 손실/자동쓰기0 |
| T-5 | RPC503·held 중복·재제출 | 같은 raw 초안·global error/field metadata 분리·중복 request0·명시 retry만1행 |
| T-6 | UI200/80·순수 validator parity | 실제 추가 키입력 제한·RPC raw 보존, UI로 못 만드는 edition81 등은 강제 state 주입 없이 순수 검사 |
| T-7 | pure/ARIA·타입/린트·격리 export·범위 | 기존9+새6=15 및 관련76건·타입/린트·QA/문서·같은 소스/비대상·인덱스 보존 |

## 11. 변경 파일 목록
총7파일: src/components/library/ManualContentScreens.tsx, src/utils/manualContent.ts·manualContent.test.ts, 새 scripts/qa/manualRegistrationValidationJourney.cjs, 본 명세, docs/README.md·development_next_steps.md. route·서비스·hook/store·SQL·공용 Query/기존 QA는 수정하지 않는다. 경로/서버 데이터 흐름 변경이 없어04/08은 유지한다.

## 12. 범위 밖
새 등록 경로·자동 선택/저장·메타데이터/정규화 정책·스키마/권한·별개 화면 오류 처리·전역 설정/스타일·실기기/운영 검증은 하지 않는다. existing dirty/staged·서버·Mac GUI를 보존한다.

## 13. 실제 결과·미검증
실제 기준선2/2·종료0: 제목 공백 또는 분류 미선택 오류는 global polite만 있고 DOM/AX invalid/description·named group 연결이 없으며 등록 버튼 초점이 남았다. raw 입력/선택은 보존되고 RPC/그 밖 쓰기·외부/fixture/page 오류0, 기존80dist 불변이었다.
helper/기존 validator의 규칙을 공유하고 관련15/15·전체 관련76/76을 확인했다. 최초 typecheck는 exactOptionalPropertyTypes 조건부 undefined props3건으로 실패했고, optional prop 선언2줄에 undefined를 명시한 뒤 최종 타입/린트 종료0을 확인했다. runtime 변경 없이 후보를 다시 export해 source558 일치를 확보했으며 첫 export는 UI 검증에 쓰지 않았다. 기존 EpisodeProgressCard:71 경고1을 유지했다.
최종 동일 후보에서 **고유8동선 통과(첫3폭3/3+나머지5/5)** 이다. 단일8건 실행이라고 부르지 않으며 이미 통과한3건은 반복하지 않았다. 새 helper tests는 기존9개 바이트를 보존하고 새6개만 추가했다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 기준선2건에서 missing description/invalid/group·초점 누락, 입력/분류 보존·RPC0을 구분 |
| T-2 |320/390/1440px 공백 제출 뒤 inline ID와 aria-describedby 일치·DOM/Chrome AX invalid=true/오류 description·textbox focused=true. 유효 수정 시 오류/IDREF 해소·raw 입력/분류 보존→각 RPC1/row1/정확ID 상세 진입 |
| T-3 | named ‘분류’ group/두 버튼 invalid·같은 error description. 첫 애니 버튼 focus지만 selected=false·RPC0, Space/Tab/Enter로 명시 선택. 동시 누락은 제목 먼저→수정 재제출 때 분류로 이동 |
| T-4 | 무관 구분 편집으로 제목 오류/새 입력 초점이 지워지지 않음. 관련 유효 수정은 error/IDREF 해소·focus 강제0, 명시 Enter 등록1 |
| T-5 | held 요청 동안 중복 click/Enter 추가RPC0. 의도503 후 raw 초안 유지·global 서버 문구/필드 invalid 분리, 편집만으로 오류/내용 초기화0·명시 retry200 후1행 |
| T-6 | UI title200/edition80은 추가 키입력을 차단하고 RPC에 raw 원문을 보존. UI가 막는 edition81·unknown enum·Unicode 경계는 강제 state 주입 없이 순수 메타데이터/기존 validator parity로 검증 |
| T-7 | 관련76/76·최종 타입/린트·격리 export0(기존 EpisodeProgressCard:71 경고1). 공유 Action/Field의 optional 미지정 동작·owner/alive·기존 이탈 보호는 소스/관련 guard·117 근거를 구분. 새 계정 교체 UI/기존 삭제·복귀 전체는 반복하지 않음 |

최종8동선의 합성 RPC9(2008·의도5031)·생성8행으로 각case의 성공 기록은1행이다. 정상7건은 각1RPC, 실패/명시 retry case만2시도다. 그 밖 API 쓰기·비허용 외부·fixture/페이지/수화 오류0이며 실제 DB나 사용자 작품은 등록하지 않았다. 실제 앱 진입/폼/키보드 동작과 Chrome AX를 관찰했고 Query/훅/React 상태를 주입하지 않았다.

| 플랫폼 | 실제 확인 / 한계 |
|---|---|
| 웹320×640·390×844·1440×900 | 별도 합성 정적 export·loopback127.0.0.1 port0·headless Chromium, DOM/Chrome AX invalid/description/group/focused와 키 입력/등록 확인 |
| 웹375/768·Safari·실제 낭독기 | 이번 표본에는 없음. Chrome AX를 실제 VoiceOver/TalkBack 발화로 주장하지 않음 |
| iOS/Android 세로 | 실제 키보드/inset·글자 확대·native focus/AT 효과 미실행. GUI/기기 사용 제한으로 확인하지 못함 |

실제 Supabase/Auth/JWT/RLS·SQL RPC·운영 반영·다중 연결 동시성은 미검증이다.117 DB/등록 전체·이전 화면 전체·전체 앱 테스트는 반복하지 않았다. source558과80dist·서비스/SQL/기존 QA·원본 비대상/인덱스/서버를 보존한다. Mac GUI/캡처·운영/원격/배포 상태·stage/commit/push/배포는 사용하지 않았다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-register129-ai66ozs2/evidence`. baseline·candidate-first-three/edges·type 보정 전 소스/로그·product-source.json·verification.json·최종 범위 기록을 분리한다. 임시 폴더는 영구 보존물이 아니다. 마무리 중 별도129 챕터 운영 문서와 가이드가 추가되어 그 파일과 목차 행을 보존하고 본 문서만130으로 구분했다. 제목→분류→구분 정보의 키보드 이동 순서는 미확정 후보이며 이번 구현 범위 밖이다. 별도 다음 작업은 시작하지 않았다.

## 14. Codex 실행 지시
### ROLE & GOAL / READ FIRST
직접 등록 필수 오류의 표시/설명/수정 초점만 개선한다. `docs/00_ui_style_rules.md`, AGENTS.md, 본문 D/E/T 전부·117·관련123·실제 shared Field/Action/NewScreen·validator·기존 TimecodeInput/useModalFocus 패턴을 먼저 읽는다.
### 시작·STEP·불변 조건
1. pwd/root/status·HEAD/인덱스/기존 변경 해시·하위 지침과 기존 검증 근거를 확인한다.
2. T-1 실제 합성 form에서 실패를 먼저 관찰하고 입력/쓰기 차단 정상 계약은 보존한다. 같은 source export를 초기 재현에 재사용한다.
3. 순수 field/message와 기존 string validator의 규칙을 공유한 뒤 D-2~D-5의 optional UI/submit focus를 적용한다. 기존 helper/서비스 정책을 바꾸지 않는다.
4. 별도 합성 export·headless/port0에서 T-2~T-6을 확인하고 승인 범위만 원본에 반영한다. T-7·7파일 diff/비대상/인덱스 보존을 확인해13장·목차·최신 작업 기록에 실제 결과를 남긴다.
### 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/manualContent.test.ts src/utils/manualListReturn.test.ts src/utils/saveDeadline.test.ts src/utils/reviewBrowserTraversalGuard.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/manualRegistrationValidationJourney.cjs
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/manualRegistrationValidationJourney.cjs
git diff --check
```
QA에는 baseline/candidate mode·합성 export/같은 rewrite·증거 경로·설치된 Playwright/Chromium을 지정한다. `npm run build -- --clear`는 .env 없는 별도 복사본/합성 공개 설정에서만 실행한다. 변경에 영향받지 않는 기존 검사 근거를 재사용하고 전체 앱 테스트/원격 smoke는 반복하지 않는다.
### DEFINITION OF DONE
- [ ] T-1~T-7 실측/재사용/미실행·DOM/AX/실제 AT·RPC 시도/생성 행을 구분했다.
- [ ] 검증 규칙/raw/명시 category·입력/owner/잠금을 보존하고 관련 오류만 갱신하며 submit 외에는 초점을 요청하지 않는다.
- [ ] UI-13.2 토큰/Alert 추가 위반0줄·웹/iOS/Android 확인 표와 미확인 이유를 보고했다.
- [ ] 지정7파일·기존 변경/인덱스/서버를 보존했다.
### 허용 파일 / 보고 / 금지
허용은11장7파일뿐이다. 보고 순서는①변경/원본 반영②기준선과 T별 결과③명령/건수/종료/증거④field/AX/focus·raw 입력/명시 RPC/행/owner⑤플랫폼 한계/다음 후보다.
금지: 자동 선택/등록·가짜 category·원문 초기화/정규화·무관 필드 오류 지우기·새 정책/스키마·실데이터/외부 API·운영/원격/배포 상태 조회·Mac GUI/캡처/OS 입력·기존 서버 조작·Git stage/commit/push·배포/migration·설정/신뢰/계정 변경. 순수 테스트는 RN/Expo/Supabase runtime을 import하지 않는다.
