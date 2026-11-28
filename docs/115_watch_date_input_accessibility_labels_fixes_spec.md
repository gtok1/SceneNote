# 115. 본 시기 월·일 입력 접근성 이름 정정 명세

작성일: 2026-11-27
기준: main `aef3c94`와 기존 111~114 로컬 변경 18경로. 114의 후속 입력 사용성 점검이다.
선행: [공통 UI 규칙](00_ui_style_rules.md) UI-4.4·UI-5, [모바일 사용성](19_mobile_usability_spec.md), [84 입력 이름](84_button_role_and_review_input_label_fixes_spec.md), [92 날짜 저장](92_watch_date_default_save_fixes_spec.md), [114 이탈 보호](114_review_browser_traversal_guard_fixes_spec.md).

## 1. 문제 정의

‘처음 본 시기’와 ‘마지막 본 시기’의 월·일 입력이 웹 접근성 트리에서 각각 ‘월 입력’·‘일 입력’으로 중복된다. 입력 이름으로 탐색할 때 처음/마지막을 구분할 수 없다. 실제 낭독 소리를 재현했다고 주장하지 않는다.

## 2. 근본 원인

`ContentReviewEditor.tsx`의 두 `WatchDateInput`은 서로 다른 부모 label을 받지만, 내부 `DateNumberInput`에는 짧은 월/일 label만 넘겼다. 내부 TextInput은 `${label} 입력`을 사용했다. 화면에 보이는 부모 제목은 입력의 접근성 이름과 연결되지 않았다. 기존 84 가드는 이름의 존재만 검사하므로 중복 여부를 증명하지 않는다.

## 3. 재현 시나리오

1. 합성 계정으로 라이브러리 카드를 눌러 작품 상세의 ‘내 감상’을 연다.
2. Chromium CDP `Accessibility.getFullAXTree`의 무시되지 않은 textbox 이름을 검사한다. 수정 전 월/일 이름이 각각 2개다.
3. 수정 후 처음·마지막×월·일 4개의 이름이 각각 1개인지 검사한다.
4. 연도→월→일→마지막 연도→월→일→오늘의 Tab 순서, 미완성 값·기존 오류 안내를 확인한다.
5. 날짜 순서 오류가 저장을 막고, 연도만 입력한 날짜는 기존 1월 1일 규칙으로 선택한 libraryItem에 저장·복원되는지 합성 요청으로 확인한다.

## 4. 설계 결정

### D-1. 이름에 부모 문맥을 넣고 보이는 월·일은 유지한다

`DateNumberInput`에 필수 `accessibilityLabel: string` prop을 추가하고 상위에서 ‘처음 본 시기 월 입력’, ‘처음 본 시기 일 입력’, ‘마지막 본 시기 월 입력’, ‘마지막 본 시기 일 입력’을 전달한다. 기존 label은 placeholder와 보이는 짧은 월/일에 그대로 사용한다.

### D-2. 입력·날짜·저장 계약은 바꾸지 않는다

숫자 필터·2자리 제한·원문/부분 날짜·빈 연도·년도 범위·날짜 순서/공개일 검증·연도만 있을 때 1월 1일 저장·시즌별 libraryItem 대상·오늘 버튼·힌트·disabled·스타일·114 이탈 보호를 유지한다. SQL·서비스·Query·저장 payload를 바꾸지 않는다.

### D-3. 실제 접근성 트리와 낭독기 검증을 구분한다

합성 headless 웹의 접근성 이름과 키보드 순서만 검증한다. VoiceOver/TalkBack·음성 제어·실기기/OS 키보드를 검증한 것으로 쓰지 않는다. 기존 설계 결정을 변경해야 하면 구현하지 말고 이유를 보고한다.

## 5. 기각한 대안

- 짧은 label 자체를 길게 변경: placeholder와 보이는 UI까지 바뀐다.
- 날짜/저장 로직 추출·새 전역 접근성 검사: 이번 이름 4개의 보완에 불필요하다.
- 화면 텍스트/placeholder만 검사: 실제 접근성 이름의 중복을 확인하지 못한다.

## 6. 계약

상위 `WatchDateInput.label`로 문맥을 만들고, `DateNumberInput.accessibilityLabel`은 TextInput의 같은 속성으로만 전달한다. 저장값·입력 handler·label·스타일과 분리한다. 순수 함수 추가나 상태/저장소 확장은 없다.

## 7. 데이터 모델 / SQL

변경 없음. 운영 데이터·서비스 조회나 쓰기 없음. 합성 UI의 명시 저장 회귀에서만 날짜 PATCH 1회를 허용한다.

## 8. 화면 명세

보이는 이름·자리표시자 ‘월’/‘일’, 공개일/종료일 힌트, 오늘 버튼은 그대로다. 입력의 접근성 이름만 4개로 구분된다. 새 초점 이동·문구·레이아웃·키보드 동작은 추가하지 않는다.

## 9. 엣지 케이스

- 처음/마지막에 같은 숫자가 있어도 이름이 달라야 한다(T-1~T-3).
- 월 `0`, 빈 일처럼 미완성 값도 원문을 유지하고 기존 검증이 동작한다(T-3).
- 처음이 마지막보다 늦으면 저장하지 않는다. 연도만 기록한 값은 기존 기본 월/일로 저장한다(T-4).
- 선택한 시즌의 libraryItem ID를 저장 대상으로 유지하고 새로고침은 재저장하지 않는다(T-4).
- disabled·숫자 필터·힌트·기존 이탈 보호는 원문을 유지한다(T-5).

## 10. 테스트 표

모든 행을 실제 결과 또는 구체적 미실행 이유와 연결한다. 같은 UI 동선을 여러 assertion 수로 부풀리지 않는다.

| ID | 방법 | 결과 |
| --- | --- | --- |
| T-1 | 수정 전 실제 AX tree, 390px | 월 입력 2·일 입력 2. 같은 새 회귀가 문맥 이름 없음으로 실패 |
| T-2 | 수정 후 AX tree, 320/390/1440 | 각 문맥 이름이 1개, 기존 중복 이름 없음. 3동선에 포함 |
| T-3 | 같은 3동선의 실제 Tab·placeholder/numeric/maxLength·미완성 입력·검증·힌트·가로 넘침 | 통과. 미완성 월/일 원문 유지·오류 안내 후 쓰기0. 오늘 버튼으로 Tab 이동, 가로 넘침0 |
| T-4 | 날짜 순서 오류→연도만 저장→새로고침, 390px | 별도 1동선 통과. 오류 때 쓰기0, 선택 시즌1의 libraryItem ID로 `2024-01-01`/`2025-01-01` PATCH1회, 새로고침 복원·재저장0. 다른 시즌 화면 전체 재검사는 하지 않음 |
| T-5 | 변경 전후 원문/해시·기존 회귀·타입/린트·격리 export | 이름 전달 변경만 제거하면 시작 편집기 해시와 동일. 선택 Node11/11·문서/접근성 guard33/33·QA 구문/lint·타입/린트·export 종료0, 기존 EpisodeProgressCard 경고1 |
| T-6 | 실제 낭독기·실기기·OS 키보드·Safari/Firefox | 사용자 Mac GUI 접근 금지 및 기기 부재로 미실행. 웹 AX 결과를 대체 근거로 쓰지 않음 |

## 11. 변경 파일 목록

`src/components/content/ContentReviewEditor.tsx`의 label 전달만 변경한다. `scripts/qa/yearSelectDraftJourney.cjs`는 기존 25 case를 보존하고 `^115 ` 4건만 추가한다. 이 명세·문서 목차·최신 작업 기록까지 총 5파일이다. 이름만 바꾼 저위험 수정에 구현을 복제한 단위 테스트는 추가하지 않는다.

## 12. 범위 밖

새 기능·다른 입력의 라벨·날짜/시즌/저장 정책·스키마·환경/신뢰/계정 설정·이전 111~114 기능 변경은 하지 않는다. Mac GUI·기존 서버·운영/원격/배포 상태·외부 API·Git stage/commit/push/배포 금지.

## 13. 실제 근거와 한계

합성 headless Chromium/CDP에서 수정 전 1건 실패를 확인했다. 수정 후 첫 선택4건 중 부분 날짜 저장1건이 통과했고 나머지3건은 QA가 기존 오류 안내를 잘못 예상해 timeout이었다. 실제 기존 문구 ‘처음 본 시기의 월은 1부터 12까지 입력해 주세요.’로 QA를 바로잡고 그3건만 재실행해 통과했다. 제품 바이트와 이미 통과한 저장 case는 바꾸지 않았다. 고유4동선 확인이며 단일4/4 실행이라고 쓰지 않는다.

화면별 AX/키보드·값·날짜 검증이며 실제 낭독기 결과는 아니다. 명시적 합성 날짜 PATCH1회 외 리뷰/핀 쓰기0·비허용 외부 요청/fixture/페이지/수화 오류0. 다른 시즌·영화·전체114 이력 회귀는 이름만 바뀐 바이트 비교와 기존 결과를 유지하며 이번에 다시 실행하지 않았다. 전체 앱 테스트도 반복하지 않았다. 다음 후보는 같은 감상 편집기의 스포일러 Switch가 접근성 이름을 갖는지 실제 AX에서 확인하는 것이다. 아직 확정 결함으로 쓰지 않는다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-date-labels115-k1o6bdcs/evidence`.

## 14. Codex 실행 지시

# ROLE & GOAL
처음/마지막 본 시기 월·일 입력의 접근성 이름만 구분하고 입력·저장 계약을 유지한다.

# READ FIRST
AGENTS.md, 공통 UI 규칙의 UI-4/5, 이 문서 4/9/10장, 84/92/114의 관련 계약, ContentReviewEditor, scenenote-verify를 읽는다.

# STEP 1 — 보존·재현
HEAD·dirty·인덱스와 대상 원문 해시를 기록하고 하위 지침을 확인한다. 실제 라이브러리 카드에서 AX 이름의 중복을 재현한다. 원본 사용 계정/서버/화면을 쓰지 않는다.

# STEP 2 — 최소 변경
D-1의 명시적 이름 prop만 추가한다. D-2의 기존 handler/값/저장/스타일을 변경하지 않는다. 다른 결함은 이번 범위에 섞지 않는다.

# STEP 3 — 표적 검사
합성 export와 headless에서 10장 각 행을 검사하고 실제/미검증을 구분한다. 정상 Node로 관련 검사만 실행한다.

```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/watchDateInput.test.ts src/utils/reviewDraft.test.ts --only test typecheck lint
# 격리 합성 UI 환경변수 4개를 지정한 후 실행한다.
/opt/homebrew/opt/node@24/bin/node --test --test-name-pattern='^115 ' scripts/qa/yearSelectDraftJourney.cjs
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test
git diff --check
```

# STEP 4 — 기록·정리
목차와 소개 아래 최신 기록에 실제 건수·원본 반영·한계·다음 후보를 남긴다. 자신이 띄운 임시 서버만 정리하고 기존 변경/인덱스 보존을 확인한다.

# DEFINITION OF DONE
4개 접근성 이름이 각각 유일하고 Tab/부분 날짜/저장 대상·보조 안내를 보존한다. 실제 낭독 미검증과 합성 PATCH를 구분한다. 이 차수의 5파일 외 변경·운영/원격/GUI·커밋/푸시/배포가 없어야 한다.
