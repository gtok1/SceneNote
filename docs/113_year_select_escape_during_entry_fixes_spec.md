# 113. 연도 선택 입장 중 Escape 대상 오류 수정 명세

작성일: 2026-11-27
대상 기준: main (`aef3c942dbdf9d30690b6984e9369d04f24b1f40`)와 기존111·107·112 로컬9경로 변경
선행 문서: [공통 UI 규칙](00_ui_style_rules.md), [모바일 사용성](19_mobile_usability_spec.md), [본 시기 기본값 정정](92_watch_date_default_save_fixes_spec.md).
상태: 입장 중 Escape 수정 원본 반영, 모달 관련13동선 확인·선택11건/타입/린트 통과. 별개 브라우저 Back 감상 초안 소실은 수정 전후 재현되는 미해결 항목이며 전체 수동 QA 통과 상태가 아니다.

## 1. 문제 정의

| ID | 사용자 불편 | 확인 경계 |
| --- | --- | --- |
| F-1 | 연도 선택이 화면에 나타난 뒤 입장 애니메이션이 끝나기 전에 Escape를 누르면 단독 창은 닫히지 않거나, 중첩 필터에서는 부모가 대신 닫혀 작성 중인 필터 초안을 잃을 수 있다. | 합성 웹에서 단독 빠른 Escape 실패와 초기 중첩 부모 닫힘을 관찰. 애니메이션 활성화 이후의 감상/중첩 정상2건은 통과한 별도 경로다. 수정 전 결정적 gate2건 실패, 수정 뒤 입장 gate8건 통과로 구분한다. |

월·일 입력 접근성 이름 중복은 별도 후보이며 이번 한 가지 수정에 포함하지 않는다. 감상의 본 시기와 라이브러리 연도 필터를 같은 저장 계약으로 취급하지 않는다.

## 2. 근본 원인

설치된 RN-web `ModalAnimation.js:36-45`는 fade/slide 입장 애니메이션이 끝나야 `onShow`를 호출한다. `Modal/index.js:77-80`은 그때 모달을 active stack에 추가한다. `ModalContent.js:27`의 Escape 처리는 active일 때만 실행된다.

반면 `YearSelect.tsx:68`의 내부 dialog는 입장 시작부터 존재한다. 그래서 단순 `dialog visible`은 SDK 활성화 완료의 증거가 아니다. 단독 자식이 아직 inactive면 Escape를 무시하고, 중첩 자식이 아직 inactive면 부모가 active여서 부모의 `onRequestClose`가 호출될 수 있다. 기존 `useModalFocus`는 visible effect에서 즉시 별도의 논리 stack을 관리하므로 현재 열린 최상위 연도 창을 판정하는 근거를 이미 갖고 있다.

## 3. 재현 시나리오

1. 합성 계정으로 감상의 기존 초안 또는 모바일 라이브러리 필터 초안을 준비한다. 서버 저장/부모 적용은 하지 않는다.
2. 실제 연도 트리거로 YearSelect를 연다. 브라우저의 해당 입장 Animation을 관찰·pause해 active 전 구간을 결정적으로 유지한다. 고정 sleep을 결함 조건으로 삼지 않는다.
3. 내부 연도 dialog의 표시와 SDK 조상 `role=dialog` 부재를 확인하고 Escape를 누른다. 단독은 닫힘, 중첩은 자식만 닫히고 부모·기존 초안이 유지됨이 기대다.
4. 별도 정상 경로는 내부 dialog의 조상 `[aria-modal="true"][role="dialog"]`와2RAF로 `onShow` 이후를 확인하고 Escape/닫기·선택을 검사한다. 준비 전과 준비 후 결과를 구분한다.
5. 자식이 닫힌 뒤 부모의 활성화도 확인하고 부모 Escape를 누른다. 부모의 기존 취소·초점 복귀 계약을 유지해야 한다.

## 4. 설계 결정

### D-1. 현재 열린 논리적 최상위 YearSelect만 Escape를 처리한다

`useModalFocus`가 자신의 symbol과 기존 stack의 마지막 항목을 비교하는 안정된 `isTopModal(): boolean` 조회 callback을 추가로 반환한다. stack push/pop·기존 Tab trap·초점 복귀 코드는 바꾸지 않는다. YearSelect는 `open && Platform.OS === "web"`일 때만 document `keyup` capture listener를 등록한다.

### D-2. 애니메이션 중에도 부모에게 같은 Escape를 전달하지 않는다

`event.key === "Escape" && isTopModal()`일 때만 `preventDefault()`·`stopImmediatePropagation()` 후 자기 `setOpen(false)`를 호출한다. 자식으로 초점이 이미 옮겨졌다는 조건을 넣지 않는다. 입장 중 부모 SDK trap 때문에 자식 안으로 초점이 오지 않을 수 있기 때문이다. 다른 key·비최상위·닫힌 YearSelect에는 개입하지 않는다. 동일 capture 옵션으로 listener를 제거한다.

### D-3. 선택·적용·저장·네이티브 계약을 유지한다

연도 선택은 기존대로 `onChange`를 즉시 한 번 호출하고 자기 창을 닫는다. 닫기/overlay/Escape는 `onChange`를 호출하지 않는다. 모바일 라이브러리는 부모 draft에만 반영하고 “적용”에서 commit한다. 데스크톱 연도 필터는 기존 즉시 적용, 감상의 본 시기는 감상 draft에만 반영하고 “감상 저장”으로만 쓴다. 92번의 빈 값·오늘·기존 날짜 정책, 애니메이션, native `onRequestClose`, 공통 스타일과 초기 focus 동작은 유지한다.

> D-1~D-3 변경이 필요하면 멈추고 근거를 보고한다. 기존 사용자 제품 결정을 대체하지 않는다.

## 5. 기각한 대안

- 애니메이션 제거/고정 지연: 기존 화면 동작을 바꾸거나 실행 속도에 의존하므로 제외한다.
- SDK의 onShow/내부 active stack 수정: node_modules·다른 Modal의 정책을 바꾸므로 제외한다.
- keydown에서만 닫기: SDK는 keyup을 받으므로 같은 Escape가 부모까지 갈 수 있다.
- 자식 내부 focus만으로 최상위 판정: 입장 중 부모의 trap과 충돌하므로 제외한다.
- useModalFocus 전체 재설계·초점 예약 추가: 기존 논리 stack의 읽기 조회와 현재 YearSelect의 close만으로 해결한다.

## 6. 계약

1. `useModalFocus(visible)`의 기존 반환값에 안정된 `isTopModal`만 추가한다. getter는 stack을 읽으며 변경하지 않는다.
2. 열린 web YearSelect만 capture 단계의 Escape를 받는다. 논리 top이 아니면 이벤트를 그대로 통과시킨다.
3. 처리한 Escape는 SDK의 document bubble handler로 내려가지 않고 자식만 닫는다. listener cleanup 후 다음 부모 Escape는 기존 SDK가 처리한다.
4. 연도·필터·감상 값의 자동 초기화/적용·저장·API 쓰기를 만들지 않는다.

## 7. 데이터 모델 / SQL

변경 없음. DB·RLS·스키마·마이그레이션과 실제 계정/데이터를 조회하거나 변경하지 않는다.

## 8. 화면 명세

화면·문구·범위·스타일을 추가하지 않는다. 연도 창이 열려 있는 중 Escape는 가장 위의 연도 창만 닫고, 기존 트리거로 복귀하는 초점과 부모 초안을 보존한다. 선택 즉시 부모 draft를 바꾸는 기존 YearSelect의 의미를 “닫기 취소로 이미 선택한 값을 되돌리기”로 바꾸지 않는다. browser Back은 modal `onRequestClose`와 다른 route 이탈이다. 감상 dirty 보호가 browser Back을 실제로 막지 못해 초안이 소실되는 별개 미해결 항목은13.1에 기록한다.

## 9. 엣지 케이스

| ID | 상황 | 기대·검사 |
| --- | --- | --- |
| E-1 | 단독 연도 창의 입장 중 Escape | 열린 자식 닫힘, 값/다른 초안 불변. T-1 |
| E-2 | 부모 필터 위의 입장 중 연도 창, 초점이 부모에 남음 | 자식만 닫히고 부모 draft·적용값 보존. T-2 |
| E-3 | onShow 이후 정상 Escape/닫기/선택 | 기존 값·초점 복귀 유지. T-3·T-4 |
| E-4 | 자식 닫힘 후 부모 Escape·재오픈 | 부모 취소는 기존 applied값 유지, 오래된 capture의 개입0. T-4 |
| E-5 | 다른 key·다른 logical top·닫힌 창 | 선택·Tab·다른 모달 동작 유지. T-5 |
| E-6 | 감상/필터·native 차이 | 각각 draft/apply/save 의미 유지, web listener를 native에 설치하지 않음. T-4·T-6 |

## 10. 테스트 표

**모든 행을 실제 검사 또는 구체적인 미실행 이유에 대응한다.** 최초14선택은 모달13통과·브라우저 Back1실패다. 통과13동선의 코드/제품 해시는 보존했고, Back 실패는 별도86 진단으로 유지한다. 전체 파일을 녹색으로 보고하지 않는다.

| ID | 입력/방법 | 수용 기준 | 상태 |
| --- | --- | --- | --- |
| T-1 | 단독 감상 YearSelect의 입장 Animation gate→Escape | SDK active 전 닫힘, 후기·월/일 초안·기존 연도·trigger focus 보존 | 320/375/390/768/1440px5건 통과. 실제 animation pause·activeOuter=false 확인 |
| T-2 | 모바일 필터 draft→연도 입장 pause→Escape | child만 닫힘, 부모 draft·applied year와 focus 보존 | 320/375/390px3건 통과. 비모바일에는 이 시트가 없어 같은 중첩 경로로 세지 않음 |
| T-3 | SDK active 조상+2RAF 뒤 감상 연도 Escape/닫기·헤더 Back 취소 | 입력과 기존 저장값·trigger focus 보존, 쓰기0 | 390/1440px2건 통과 |
| T-4 | 준비된 자식 Escape·선택 Enter→부모 취소/재오픈/적용, 데스크톱 즉시 선택 | 모바일 draft와 applied 값 분리, 부모 Escape·focus 유지 | 모바일320/390px2건·desktop1440px1건 통과 |
| T-5 | 논리 top getter·capture 조건/cleanup·기존 hook | trap/restore·push/pop 원문 불변, 다른 키/비top에 개입 없음 | source 확인·선택/부모두번째Escape의 UI 회귀로 확인. 별도동시 다중year 인위 생성은 미실행 |
| T-6 | web guard·native onRequestClose/실기기·낭독 | native 동작 변경 없음 코드 확인, 실제 미검증 구분 | 원문/native guard 확인. 실제 Android/iOS·OS 키보드/뒤로·보조공학은 GUI/실기기 제한으로 미실행 |
| T-7 | 변경 범위 Node·타입·린트·문서/접근성 guard·diff | 기존 assertion 유지, 각 종료0·기존 경고 구분 | watchDateInput/reviewDraft 11/11, 문서·접근성 guard 33/33 통과. typecheck/lint 종료0, 기존 EpisodeProgressCard 경고1. 대상 QA 구문·lint와 diff 검사 통과 |
| T-8 | dirty 감상+연도 창→브라우저 Back→Forward | 후기·입력 날짜를 경고 없이 잃지 않음 | **미해결 실패**. 수정 전후 각각1건에서 후기→빈값,09/08→저장값05/06. 86 D-4/이력 보호 후속이며 전체 QA 통과로 쓰지 않음 |

입장 gate는 실제 브라우저 Animation에 한정하며 사용자 OS·실제 창/입력·화면 캡처는 사용하지 않는다. 단독 준비 후 close와 입장 중 close를 한 종류의 통과로 섞지 않는다.

## 11. 변경 파일 목록

| 파일 | 범위 |
| --- | --- |
| `src/hooks/useModalFocus.ts` | 기존 stack을 읽는 안정된 isTopModal getter 반환 추가만 |
| `src/components/common/YearSelect.tsx` | 열린 web YearSelect의 최상위 Escape capture와 cleanup |
| `scripts/qa/yearSelectDraftJourney.cjs` | 입장 Animation gate·정상/중첩 초안 회귀와 명시적86 Back/Forward 실패 진단 |
| `docs/113_year_select_escape_during_entry_fixes_spec.md` | 이 계약과 실제 결과 |
| `docs/README.md`, `docs/development_next_steps.md` | 새 목차 행·86번 미해결 상태 표시·소개 아래 최신 기록과 증거 경로 |

## 12. 범위 밖

월·일 입력 접근성 label 중복은 다음 후보로 남긴다. 본 시기 clear-year의 월/일 정책, 저장 payload, Query, 필터 적용/리셋, 정렬·목록 복원, 애니메이션·스타일, native Modal 정책을 바꾸지 않는다. 기존 로컬9경로를 보존하며 Git stage·커밋·push·배포, APK/출시·원격/GitHub/Vercel/운영 조회, 실기기·Mac GUI·기존 서버 조작을 하지 않는다.

## 13. 실제 근거와 미검증

준비를 기다린 감상/중첩 Escape2건은 정상이며 단독 YearSelect의 선택·닫기/Escape 복귀는 2026-11-23 기록에도 있다. 이번 F-1은 그 정상 경로가 아닌 입장 중 target/active 불일치다. 내부 dialog만 visible일 때의 실패와 onShow 이후 결과를 구분한다. 기준선의 입력 label 중복3번째 진단은 이 수정의 red/green 수나 완료 수로 합산하지 않는다.

원본 제품2파일과 격리 export의 소스 SHA256이 같다. 후보의 최초14선택 중 **모달13동선 통과**, 브라우저 Back 취소 가정1건은 확인 창이 없어 실패했다. 뒤이어 Back→Forward에서 실제 초안 소실을 관찰했고, 이를 더 직접적인86 진단으로 명명해 실패 assertion을 유지했다. 검증된13개 모달 case의 코드와 제품 바이트는 바꾸지 않아 성공 결과를 재사용했다. 모달 통과13과 별개 실패를 합쳐 전체14/14라고 쓰지 않는다.

입장 gate8건, 정상 감상/헤더 Back 취소2건, 모바일 부모 취소/적용2건, desktop 즉시 선택1건에서 초안·적용값·초점을 확인했다. 사용자 기록 쓰기0·fixture/페이지/수화 오류/비허용 외부 요청0이다. 브라우저 내부 Animation.pause는 입장 구간만 고정하며 animationend/onShow를 임의 발화하지 않는다. 사용자 Mac 화면/창/OS 입력·캡처·기존 서버·운영/원격을 사용하지 않았다.

선택 Node 11/11, 문서·접근성 guard 33/33, 대상 QA 구문·lint와 diff 검사를 통과했다. 타입/린트 종료0이며 기존 EpisodeProgressCard:71 경고1을 유지했고 전체 앱 검사는 반복하지 않았다. 월·일 label 중복은 별도 DOM 진단에서 각각2개임을 확인했지만 이번 값/저장 의미를 추측해 수정하지 않았다. native Back·실기기·OS 키보드·실제 보조공학·운영 저장은 미검증이다.

### 13.1. 미해결: 브라우저 Back/Forward의 감상 초안 소실

**후속:** 아래는 113 차수의 미해결 기록이다. [114번](114_review_browser_traversal_guard_fixes_spec.md)에서 기존 확인 정책 아래 취소 가능한 같은 문서 브라우저 이동을 보완하고 320/390/1440px의 취소·버리기/Forward를 확인했다. 미지원·비취소 경로까지 해결됐다는 뜻은 아니다.

실제 라이브러리 카드→작품 상세에서 후기와 처음 본 시기 월/일을 바꾸고 연도 창을 연다. browser Back은 확인 창 없이 라이브러리로 가고 Forward로 같은 상세를 다시 열면 후기 초안은빈값,09/08은서버fixture의05/06으로돌아왔다. fixture/페이지 오류0이며 Esc 수정 **전/후 빌드 각각1건 모두 실패**다. 새 Esc 코드가 만든 회귀로 보지 않는다.

[86번 D-4](86_review_draft_leave_guard_fixes_spec.md)는 `PinComposer`의 `usePreventRemove`·`leaving`·`confirmDiscard`·`beforeunload` 패턴을 그대로 쓰도록 정한다. 현재 편집기는 그 패턴을 구현하고 있어 누락 한 줄로 보완할 지점을 확인하지 못했다. 새 popstate/history 보정이나 임시 draft 저장은86 D-4와104 이력 계약의 별도 설계 범위이므로 이번 최소 모달 수정에 임의 추가하지 않았다. 86번의 D-N 변경 시 보고 조건을 유지한다.

113 차수에서는 `yearSelectDraftJourney.cjs`의 `^86 ` 진단을 실패 상태로 유지했고 전체 파일을 통과라고 쓰지 않았다. 114 후속은 해당 경로를 실제 버리기 확인 취소 후 초안 보존을 검사하도록 연결하고 수정 전 실패·후 통과를 확인했다. `^113 `은 여전히 Escape 범위13건만 선택하므로 그 통과를 browser Back 보호로 확대하면 안 된다. 현재 지원 범위와 미검증은 114를 읽는다. 월/일 접근성 이름 보완은 다음 별도 후보다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-yearinput113-l7kn3bw3`.

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote 웹에서 입장 중인 YearSelect의 Escape가 무시되거나 부모 필터를 닫는 F-1 한 가지를 최소 수정한다. 기존 모달 stack의 논리 top을 조회하고 자식만 닫으며 선택/저장/애니메이션 계약을 유지한다.

# READ FIRST
1. 이113명세의 D-1~D-3·9장·10장.
2. `AGENTS.md`, `docs/00_ui_style_rules.md`, `docs/19_mobile_usability_spec.md`의 관련 모달·접근성 기준.
3. `docs/92_watch_date_default_save_fixes_spec.md` D-1~D-5와 당시 정상 검증 기록.
4. `src/hooks/useModalFocus.ts`, `src/components/common/YearSelect.tsx`, `LibraryFilterBottomSheet`와 `ContentReviewEditor`의 현재 draft 계약.
5. `.agents/skills/scenenote-verify/SKILL.md`.

# 시작 상태·바꾸면 안 되는 결정
HEAD·dirty·인덱스·하위 지침과 기존9경로를 확인·보존한다. 지난 검사를 새 실행으로 간주하지 않는다. D-1의 getter는 읽기만 하고 trap·restore·stack 변이를 바꾸지 않는다. D-2의 handler는 web/open/top의 Escape만 처리한다. D-3의 선택/저장·native 계약을 유지한다.

# STEP 1 — 준비 전/후 재현 분리
합성 로컬 headless에서 실제 모달 진입 후 Animation을 결정적으로 pause하고 현재 SDK active 전/후를 기록한다. ready 검사는 내부 dialog 조상 active role+2RAF로 하며 고정 sleep이나 임의 onShow 호출을 쓰지 않는다. 입력 label 진단·하네스 timeout을 F-1의 완료 수에 섞지 않는다.

# STEP 2 — 최소 수정
11장의 제품2파일에 stable isTopModal getter와 YearSelect keyup capture/cleanup만 추가한다. document bubble의 부모 handler가 같은 Escape를 받지 않게 하고 다른 키·비top은 그대로 둔다. 기존 close/선택/초점 코드와 애니메이션·스타일은 수정하지 않는다.

# STEP 3 — 범위 검증
10장 전 행을 실제 결과 또는 미실행 이유에 연결한다. 새 QA 예정명은 실제 파일/선택 패턴과 대조하고 이번 Escape 범위만 실행한다. 기존 단독 정상과 입장 중·중첩 상태를 따로 기록하며 관련 검사부터 실행한다.

```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/watchDateInput.test.ts src/utils/reviewDraft.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --test --test-name-pattern='^113 ' scripts/qa/yearSelectDraftJourney.cjs
# 113 차수에는 실패한 진단. 현재는 114의 취소 보호 후속 테스트이며 과거 결과와 구분한다.
/opt/homebrew/opt/node@24/bin/node --test --test-name-pattern='^86 ' scripts/qa/yearSelectDraftJourney.cjs
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test
git diff --check
```

사용자 최신 지시의 관련 범위를 지키고 전체 앱 검사를 근거 없이 반복하지 않는다. 화면·실기기·원격 검증으로 확대하지 않는다.

# STEP 4 — 결과와 정리
명세·목차·최신 기록에 실제 변경·전후·미검증과 증거 폴더 한 줄을 남긴다. 자신이 띄운 임시 서비스만 정리하고 HEAD·인덱스·기존 변경 보존과 최종 diff를 확인한다.

# DEFINITION OF DONE
- 입장 중 Escape가 현재 YearSelect만 닫고 중첩 부모 draft를 유지한다.
- 준비 후 Escape·닫기·선택·부모 재닫기와 기존 focus/Tab·적용·저장을 보존한다.
- 새 서버 쓰기0, 관련 검사와10장 전 행의 실제 결과/미실행 이유를 기록한다.
- 11장 범위·원본 반영·제약을 보고하고 기존 작업·HEAD·인덱스·서버·화면을 보존한다.

# 변경 파일·보고 항목·금지사항
변경 파일은11장뿐이다. 수정 파일, 준비 전/후와 단독/중첩 재현, 실제 검사 수·종료 상태·미검증 및 다음 후보를 짧게 보고한다. 12장의 금지 범위를 지키며 기대값 완화·임의 이벤트로 가짜 성공을 만들지 않는다.
