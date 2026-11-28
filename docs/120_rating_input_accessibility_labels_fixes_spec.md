# 120. 별점 선택기 접근성 이름 정정

작성일: 2026-11-27 · 기준: main aef3c942 및 기존111~119 로컬 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [ARIA 상태](75_web_aria_state_fixes_spec.md), [플랫폼별 선택 상태](76_web_aria_selection_followup_spec.md), [감상 초안](86_review_draft_leave_guard_fixes_spec.md), [브라우저 이탈 보호](114_review_browser_traversal_guard_fixes_spec.md), [스포일러 스위치](119_spoiler_switch_accessibility_fixes_spec.md).

## 1. 문제 정의

작품 상세의 ‘내 감상’ 별점 버튼은 시각적으로 ‘별점’ 아래에 있지만, 웹 접근성 트리의 개별 이름은 `1`~`10`이다. 이름 있는 부모 group도 없어 버튼만 탐색할 때 별점인지, 몇 점 만점인지 알기 어렵다. 선택 상태·키보드·같은 점수 재선택에 의한 해제는 기준선에서 이미 정상이다. 이번 결함은 이름의 문맥 누락 한 가지다.

## 2. 근본 원인

`src/components/form/RatingInput.tsx`의 숫자 Pressable은 `accessibilityRole="button"`, `selectionAriaProps("button", selected, Platform.OS)`와 숫자 Text만 제공한다. 이름을 별도로 지정하지 않아 자식 숫자가 이름이 된다. 제품 사용처는 `src/components/content/ContentReviewEditor.tsx`의 내 감상 한 곳이며 `max`를 생략해 기본10을 사용한다.

`src/utils/selectionAria.ts`는 이미 웹 button에 `aria-pressed`, 네이티브에 기존 `aria-selected`를 제공한다. 기존 `onPress={() => onChange(selected ? null : rating)}`도 유지해야 하므로 역할이나 이벤트 처리가 원인은 아니다.

## 3. 재현 시나리오

1. 합성 계정의 라이브러리 카드에서 작품 상세로 들어가 ‘내 감상’의 별점까지 이동한다.
2. 실제 렌더링의 AX 트리에서 숫자10개 버튼의 이름·role·pressed와 이름 있는 부모 group 유무를 읽는다. 변경 전 이름은 `1`~`10`이다.
3. 같은 버튼에 초점을 둔 채 Space·Enter, 다른 버튼 클릭을 수행한다. 선택·같은 점수 해제·초점은 이미 정상이고 명시 저장 전 쓰기는0임을 대조한다.
4. 수정 후 같은 진입점에서 각 버튼 이름이 `별점 N점, 10점 만점`이며 나머지 동작이 동일한지 확인한다.

## 4. 설계 결정

### D-1. 점수와 만점이 있는 고정 이름만 추가한다

각 Pressable에 ``accessibilityLabel={`별점 ${rating}점, ${max}점 만점`}``을 추가한다. 선택 여부는 이름에 붙이지 않고 기존 상태 속성으로 전달한다. 보이는 숫자는 그대로 둔다. 75 D-4·76 D-6의 라벨 유지 결정은 당시 변경 범위의 결정이다. 이번 사용자 승인에 따른120 D-1이 RatingInput의 접근성 이름만 한정해 후속 정정하며 역할·구조·플랫폼별 선택 상태·스타일은 그대로 유지한다.

### D-2. 선택·해제와 플랫폼별 상태를 유지한다

역할은 button이다. 기존 `selectionAriaProps`, `onPress`, `disabled`, 기본 max10, 배치·터치 영역을 바꾸지 않는다. 웹 Space·Enter·클릭이 이미 정상인 기준선에 새 키보드 handler를 더하지 않는다. 선택된 점수를 다시 누르면 `null`이 되는 기존 계약을 유지한다.

### D-3. 저장·초안·기존 점수를 유지한다

86의 기준값 비교·필드별 rebase·성공 응답 반영과114의 이탈 취소/명시 버림을 그대로 사용한다. 저장 실패 후 초안과119의 스포일러/날짜 보존 계약도 유지한다. 이름·선택·취소만으로 저장하지 않는다. 기존 소수 점수4.5를 반올림하거나 정수 버튼에 강제로 선택시키지 않으며, 메모만 바꿔 저장해도4.5를 보존한다. `null`과0을 혼동하거나 기본 점수를 만들지 않는다.

> D-1~D-3을 바꿔야 하면 해당 구현을 멈추고 근거를 보고한다.

## 5. 기각한 대안

- radio/radiogroup 전환: 같은 점수 재선택으로 null 해제하는 기존 계약과 키보드 동작을 바꾼다.
- 이름에 선택/미선택을 매번 붙이기: 기존 pressed 상태와 중복되며 이름이 바뀐다.
- 별점 공용 상태 함수·PressResponder 패치: 이미 정상인 상태·키보드 경로에 영향을 준다.
- 정수 점수 정규화·새 해제 버튼·전체 빈 감상 삭제 정책 변경: 이름 정정 범위를 넘는다.

## 6. 계약

기존 `RatingInputProps={value:number|null,onChange:(value:number|null)=>void,disabled?:boolean,max?:number}` 시그니처를 유지한다.

1. `rating=index+1`, `selected=value===rating`은 기존대로 계산한다.
2. 이름은 `별점 ${rating}점, ${max}점 만점`이며 선택 전후에 동일하다.
3. 플랫폼별 상태는 기존 `selectionAriaProps("button", selected, Platform.OS)`가 만든다.
4. 기존 onPress에서 선택하지 않은 값은 rating, 같은 값 재선택은 null을 전달한다.
5. API 쓰기는 기존 ‘감상 저장’만 수행한다. 실패 후 명시 재시도를 구분하며 새로고침 자체는 쓰지 않는다.

## 7. 데이터 모델 / SQL

변경 없음. reviews.rating의 기존 nullable·0.5~10 검증, 후기/날짜 서비스·Query 키·소유권을 유지한다. migration·RPC·환경 설정을 추가하지 않는다.

## 8. 화면 명세

내 감상의 별점10개 숫자·선택 스타일·줄바꿈·최소44 영역은 유지한다. 웹 AX에서 이름·button·pressed를 함께 확인하고 실제 Tab/Space/Enter/포인터로 조작한다.320×640,390×844,1440×900 CSS px는 합성 headless Chromium 기준이며 OS 키보드나 실제 낭독기 검증이 아니다.

| 플랫폼 | 확인 범위·보고 방식 |
|---|---|
| 웹 | 위3폭의 실제 앱 진입점·AX·키보드·포인터·초점·가로 넘침을 T-1~T-6에 대응시킨다. |
| iOS 세로 | 실제 기기/VoiceOver 검증은 이번 환경에서 미실행이며 이유를 보고한다. 웹 결과로 대체하지 않는다. |
| Android 세로 | 실제 기기/TalkBack·OS 키보드는 미실행이며 이유를 보고한다. 웹 결과로 대체하지 않는다. |

## 9. 엣지 케이스

| ID | 상황 | 기대·테스트 연결 |
|---|---|---|
| E-1 | null·서로 다른 점수·같은 점수 재선택 | 이름은 고정, 정확한 pressed 전환·null 해제·쓰기0. T-1·T-2 |
| E-2 | Space·Enter·클릭·다음 Tab·좁은 화면 | 기존 단일 선택/해제·초점·숫자 표시 유지, 가로 넘침0. T-2 |
| E-3 | 저장된 정수7 변경 후 이탈 취소/명시 버림 | 취소는 초안 유지, 버림 후 재진입은 저장값7, 명시 저장 성공 후 새 기준값·복원. T-3 |
| E-4 | 저장된 소수4.5에서 메모만 변경 | 정수 선택을 만들거나 반올림하지 않고4.5 그대로 저장·복원. T-4 |
| E-5 |503 실패 후 명시 재시도 | 점수·메모 초안 유지, 최초503/재시도200을 별도로 세며 성공 후 복원. T-5 |
| E-6 | 저장된7 재선택 해제 후 기존 메모와 저장 | payload.rating=null, 메모 유지, 새로고침 후 null·추가쓰기0. 전체 빈 감상 삭제와 구분. T-6 |
| E-7 | 조회/저장 중 pending | 기존 disabled 전달·저장 잠금 코드는 보존한다. T-2~T-6의 소스 대조; 지연 중 UI를 별도 검사하지 않으면 미검증으로 남긴다. |

## 10. 테스트 표

모든 행을 실제 검사 또는 명시적인 미실행 사유에 대응시킨다. 기대값을 약화하거나 정상 경로를 이름 결함으로 바꾸지 않는다.

| ID | 입력·방법 | 수용 기준 |
|---|---|---|
| T-1 | 수정 전390px 실제 AX·키보드 대조 | 숫자 이름1~10·이름 있는 부모 group 없음 재현. pressed·Space/Enter/클릭·null·초점은 정상, 쓰기0. E-1 |
| T-2 | 수정 후320/390/1440px의 null 시작 | 정확한10개 문맥 이름·button·pressed, 숫자 표시 불변. Space/Enter/클릭 선택과 같은 점수 해제·Tab/초점·가로 넘침0·명시 저장 전 쓰기0. E-1·E-2·E-7 |
| T-3 | 기존 정수7→변경→이탈 취소/명시 버림→명시 저장 | 계속 작성 시 점수/메모 유지, 버림 후 기존7 복귀, 성공 응답과 새로고침은 저장값. 이탈/취소 쓰기0, 저장 횟수·대상 기록. E-3·E-7 |
| T-4 | 기존4.5·메모만 변경→저장·새로고침 | 기존4.5 표시·payload·복원 유지, 임의 정수 선택/반올림0. E-4·E-7 |
| T-5 | 점수/메모 입력→저장503→명시 재시도200 | 실패 후 입력/pressed·초점 조작 가능 상태 유지, 두 요청 값·동일 작품 확인, 성공 뒤 새로고침 추가쓰기0. E-5·E-7 |
| T-6 | 기존7+메모→같은7 재선택→명시 저장 | null·‘별점 없음’·메모 보존, payload.rating=null, 저장1회·새로고침 후 동일. E-6·E-7 |

공통 검증은 관련 순수/ARIA/문서 guard·QA 구문·typecheck·lint·격리 합성 export와 제품 한 줄 diff/비대상 해시를 포함한다. UI-13.2 토큰·`Alert` 금지 패턴은 의도한 추가 diff에서0이어야 한다. UI 쓰기는 합성 HTTP 기록이며 실제 DB 저장이라고 보고하지 않는다.

## 11. 변경 파일 목록

| 파일 | 허용 변경 |
|---|---|
| `src/components/form/RatingInput.tsx` | 각 숫자 버튼에 D-1 이름 prop 한 줄만 추가 |
| `scripts/qa/ratingInputJourney.cjs` | 기존 합성 후기 fixture 재사용, T-1~T-6의 실제 진입점·AX·값·쓰기·복원 검증 |
| `docs/120_rating_input_accessibility_labels_fixes_spec.md` | 계약·테스트·실제 결과 |
| `docs/README.md`, `docs/development_next_steps.md` | 담당 통합 작업자가 목차·최신 기록에 연결 |

ContentReviewEditor·selectionAria·서비스·111~119의 기존 변경은 보존한다.

## 12. 범위 밖

별점 UI 재설계·새 그룹/버튼·역할·스타일·소수 점수 선택 기능·전체 빈 감상 삭제·날짜/스포일러/이탈/계정 정책을 바꾸지 않는다. 실제 기기·Safari·보조공학·운영 Supabase 검증을 수행했다고 주장하지 않는다. 기존 서버·Mac GUI/캡처·OS 입력·운영/원격/배포 상태·외부 API·실데이터·계정/신뢰 설정·Git 인덱스/커밋/푸시·배포 접근은 금지한다.

## 13. 실제 결과·미검증

기준선390px 실제 AX에서 이름은 `1`~`10`이며 이름 있는 group은 없었다. pressed와 기존 Space/Enter/클릭·같은 점수 null 해제·초점·쓰기0은 정상임을 확인했다. 소스만으로 상태·키보드 결함을 추정하지 않았다.

원본 RatingInput에 이름 한 줄을 적용했다. 최종 합성 export를 사용하는 단일 실행에서 **7/7 동선 통과**했다. 관련 선택49건·typecheck·lint는 종료0이며 기존 EpisodeProgressCard:71 경고1만 있다. 전체 앱 테스트는 반복하지 않았다.

| 테스트 표 대응 | 실제 결과 |
|---|---|
| T-1 | 수정 전390px 관찰1건 통과. AX 숫자 이름1~10·이름 있는 group 없음, 상태/키보드/초점/쓰기0 정상 |
| T-2 |320/390/1440px 3건 통과. 정확한10개 이름·pressed·숫자 표시, Space/Enter/클릭·동일 점수 null·Tab/초점·44px 이상 영역·가로 넘침0. 저장 쓰기0 |
| T-3 |390px 기존7점→변경→이탈 취소로 초안 유지, 명시 버림 후7점, 이후8점 명시 저장1회·새로고침 복원 |
| T-4 |1440px 기존4.5점의 메모만 수정, payload/저장/새로고침에서4.5 유지. 정수 버튼 강제 선택0 |
| T-5 |390px 합성503 후7점·메모 유지, 수동 재시도200 후 복원. 요청2회·성공1회, 같은 계정/작품과 값 확인 |
| T-6 |390px 저장된7점 재선택으로 null, 기존 메모와 명시 저장1회. 새로고침 후 ‘별점 없음’·null·메모 유지 |

후기 REST 쓰기는 전체5회(성공4·의도한503 1)이며 날짜·핀RPC·추가 관계 쓰기0이다. 선택/해제·취소·새로고침 자체의 쓰기0, fixture/페이지/수화/외부 요청 오류0이다. 기존 pending/disabled 경로는 소스가 동일하며 장시간 지연 중 모든 입력 조합은 별도 실행하지 않았다.

격리 소스 복사의 공유/adapter 의존 누락2건은 복사 범위만 보완했다. 이후 이전 합성 URL의 Metro 환경 캐시가 남아 로그인 준비 단계에서5건이 막힌 실행은 중단130으로 별도 보존했다. 작업별 TMPDIR 안에서 `--clear` export 종료0·실제 번들의 fixture.invalid1파일/이전 loopback0파일을 확인한 뒤 최종7건을 실행했다. 이 환경 준비 오류를 제품 결함이나 통과한 UI 검사로 세지 않는다.

제품 diff는 이름1줄이며, 그 줄을 제거하면 HEAD의 RatingInput 바이트와 같다. 격리 복사한552소스 파일도 원본과 같다. 최종 UI 실행 전후 RatingInput·정적 export80파일은 불변이다. 기존61변경 중 목차/작업 기록 외59파일을 보존하며 HEAD·Git 인덱스를 유지한다. 의도한 추가 diff의 토큰/Alert 금지 패턴0과 문서 링크·순서·공백을 확인한다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-rating120-iiht6lsk/evidence`의 baseline·candidate/interrupted-summary.json·candidate-clear·verification.json·product-source.json·최종 범위 기록. UI 최종 명령은 candidate-clear/command.json, 관련 검사 로그는 verification.json이 가리키는 폴더에 있다. 임시 폴더는 영구 보존물이 아니다.

웹 AX는 실제 VoiceOver/TalkBack 결과가 아니다. iOS/Android 실기기·Safari·OS 키보드·운영 저장/Auth/JWT/RLS는 미검증이다. UI fixture는 합성 후기·계정·HTTP 응답을 사용한다. 소스 바이트 대조와 재사용한 이전 검사, 이번에 실제 실행한 검사를 구분한다.

다음 별개 후보는 후기 전체를 비웠을 때의 안내/삭제 동선이다. 현재 빈 감상 저장 거부 계약과 사용자 삭제 의도를 먼저 확인할 정책 검토 후보이며 확정 결함이 아니다. 이번 작업에서 삭제 정책·서비스를 바꾸지 않는다.

## 14. Codex 실행 지시

### ROLE & GOAL

SceneNote 작품 상세 ‘내 감상’의 별점 버튼 문맥 누락만 정정한다. 새 별점 기능이 아니라 확인된 접근성 이름 정정이다. 정상인 pressed·키보드·null 해제·저장/취소를 보존한다.

### READ FIRST

1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙.
2. `AGENTS.md`, 본 명세 D-1~D-3·E-1~E-7·T-1~T-6 및 `docs/19_mobile_usability_spec.md`의 관련 입력/검증 절.
3. `docs/11_screen_implementation_spec.md` SCR-008,75·76의 상태/역할 계약,86의 초안 기준값,114의 이탈 보호,119의 스포일러 보존 결과.
4. `src/components/form/RatingInput.tsx`, `src/utils/selectionAria.ts`, `src/components/content/ContentReviewEditor.tsx`, `src/utils/reviewDraft.ts`, `scripts/qa/ratingInputJourney.cjs`.

### 시작 상태와 바꾸면 안 되는 결정

`pwd`, `git rev-parse --show-toplevel`, `git status --short`와 HEAD·인덱스·기존 변경 해시를 기록한다. 하위 지침과 기존 서버를 읽기 전용으로 확인하고 보존한다. D-1~D-3을 적용하며 버튼 역할·선택 상태 함수·onPress·disabled·기존 점수·감상 저장/취소 정책은 바꾸지 않는다. 이미 이름 한 줄이 반영됐다면 중복 추가하지 않는다. 제품 변경 후 검사에는 `scenenote-verify`를 적용한다.

### STEP

1. 수정 전 합성 export에서 T-1을 실제 앱 진입점으로 확인한다. 기존 기준선 증거가 같은 소스이면 재사용한다. 이름 문제와 정상 동작을 구분한다.
2. RatingInput 숫자 Pressable에 ``accessibilityLabel={`별점 ${rating}점, ${max}점 만점`}`` 한 줄만 추가한다. 이름만 바뀌었는지 diff를 확인한다.
3. `.env`·실제 키 없는 별도 소스 복사본에서 합성 설정으로 export한다. 기존8081·서버·사용자 화면을 이용하지 않고 QA 자체 loopback 서버와 headless Chromium만 사용한다.
4. T-2~T-6을 실제 진입점에서 확인하고 쓰기·대상·값·복원·미검증을 기록한다. fixture 오류는 제품 결함과 분리하며, 제품/산출물이 같으면 실패한 케이스만 재검증하고 단일 전체 통과로 과장하지 않는다.
5. 관련 검사와 최종 diff·비대상 해시를 확인하고13장·색인·작업 기록을 담당 범위에서 정리한다. 동일 변경에서 이미 통과한 검사는 근거를 재사용하고 전체 테스트를 무의미하게 반복하지 않는다.

### 검증 명령

아래 QA 경로 변수는 각 수정 전/후 합성 export·해당 후보 설정·분리된 증거 디렉터리의 실제 절대 경로로 지정한다. 설치된 Playwright/Chromium이 기본 탐색되지 않을 때만 `SCENENOTE_PLAYWRIGHT_MODULE`, `SCENENOTE_CHROMIUM_EXECUTABLE`을 지정한다. 기존 서버를 시작·종료하지 않는다.

```sh
SCENENOTE_RATING_MODE=baseline SCENENOTE_UI_WEB_ROOT="<수정 전 합성 export>" SCENENOTE_UI_ROUTE_CONFIG="<동일 후보 vercel.json>" SCENENOTE_UI_ARTIFACTS="<기준선 증거 디렉터리>" /opt/homebrew/opt/node@24/bin/node --test scripts/qa/ratingInputJourney.cjs
SCENENOTE_RATING_MODE=candidate SCENENOTE_UI_WEB_ROOT="<수정 후 합성 export>" SCENENOTE_UI_ROUTE_CONFIG="<동일 후보 vercel.json>" SCENENOTE_UI_ARTIFACTS="<후보 증거 디렉터리>" /opt/homebrew/opt/node@24/bin/node --test scripts/qa/ratingInputJourney.cjs
/opt/homebrew/opt/node@24/bin/node --check scripts/qa/ratingInputJourney.cjs
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/selectionAria.test.ts src/utils/reviewDraft.test.ts scripts/a11yAriaStateGuard.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test typecheck lint
git diff --check
```

합성 export는 `.env` 없는 격리 복사본에서 아래처럼 실행한다. `TMPDIR`는 새로 만든 작업별 폴더로 지정한다. 합성 주소를 바꿨다면 `--clear`와 번들 문자열 확인으로 이전 환경 캐시를 구분한다.

```sh
PATH=/opt/homebrew/opt/node@24/bin:$PATH TMPDIR="<작업별 임시 폴더>" EXPO_NO_DOTENV=1 EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 CI=1 EXPO_PUBLIC_SUPABASE_URL=https://fixture.invalid EXPO_PUBLIC_SUPABASE_ANON_KEY=synthetic-public-anon npm run build -- --clear
```

일반 완료 명령은 `npm test`, `npm run typecheck`, `npm run lint`다. 이번 작업은 사용자 지시에 따라 영향 범위 검사만 실행하며 전체 앱 검사는 반복하지 않는다. 실제 운영 키·주소를 사용하지 않는다.

### DEFINITION OF DONE

- [ ] T-1의 이름 문제와 이미 정상인 상태/키보드/쓰기0 근거를 확보했다.
- [ ] T-2~T-6 전부를 실제 결과 또는 미실행 이유와 연결했다.
- [ ] 제품 diff는 이름 한 줄이며 비대상 코드·기존 변경·인덱스·서버를 보존했다.
- [ ] 관련 검사·격리 합성 export 결과와 경고·실패/보정 재실행 수를 보고했다.
- [ ] UI-13.2 토큰·`Alert` 검사0줄이다(의도한 추가 diff 기준).
- [ ] 웹·앱 수동 확인 표를 보고했고 실기기/AT 미검증을 구분했다.
- [ ] 자동 저장·임의 점수/정수화·운영 접근·커밋/푸시/배포0이다.

### 변경해야 할 파일

`src/components/form/RatingInput.tsx`, `scripts/qa/ratingInputJourney.cjs`, 본 명세, `docs/README.md`, `docs/development_next_steps.md`만 허용한다. 다른 파일 수정이 필요하면 범위와 이유를 먼저 보고한다.

### 보고 항목

1. 변경 파일·제품 한 줄 diff·원본 반영 여부 및 비대상/인덱스 보존 근거.
2. 기준선 AX 이름·정상 pressed/키보드/null/초점과 수정 후 T-1~T-6 대응 결과.
3. 실제 검사 명령·선택/통과/실패·재실행 건수·종료 상태·증거 경로; 단일 실행/고유 동선과 재사용한 기존 전체 테스트를 구분.
4. 합성 저장 요청의 값·대상·실패/성공·횟수와 취소/선택/새로고침 추가쓰기0.
5. 웹·iOS·Android/AT·실운영의 완료/미검증, 남은 제한 및 D-N 충돌 여부.
6. 다음 후보는 후기 전체 비우기의 안내/삭제 정책 확인 한 가지로 제한한다. 미확정 상태임을 밝히며 이번에 바꾸지 않는다.

### 금지사항

역할/라디오 그룹·키보드/선택 이벤트·공용 함수·스타일·후기/날짜/스포일러/계정/삭제 정책을 바꾸지 않는다. RN·Expo·Supabase 런타임을 순수 테스트에서 import하지 않는다. 기대값 완화·임의 이벤트로 가짜 통과를 만들지 않는다. 실제 키/데이터·외부 API·운영/원격/배포 상태·Mac GUI/캡처/OS 입력·기존 서버·Git stage/commit/push·배포·migration·설정 변경을 금지한다.
