# 112. 핀 목록 재시도 중 웹 키보드 초점 유실 수정 명세

작성일: 2026-11-27
대상 기준: main (`aef3c942dbdf9d30690b6984e9369d04f24b1f40`)와 기존111·107 T-8 로컬8경로 변경
선행 문서: [공통 UI 규칙](00_ui_style_rules.md), [모바일 사용성](19_mobile_usability_spec.md), [핀 목록 복귀](107_pin_list_return_position_spec.md) D-5/D-6·13.5, [첫 오프라인 조회](111_pin_list_offline_recovery_fixes_spec.md).
상태: 합성390px 기준선2건 초점 유실→원본 로컬 수정, 합성 웹18건(신규13·기존5) 확인. 선택19건·타입·린트 통과. 전체 앱 테스트는 이번 사용자 지시에 따라 반복하지 않았다.

## 1. 문제 정의

| ID | 사용자 불편 | 확인 범위 |
| --- | --- | --- |
| F-1 | 캐시 없는 핀 목록 오류의 “다시 시도”를 Tab→Enter로 실행하면 로딩 UI로 교체되며 키보드 초점이 BODY로 사라진다. 성공·재실패 뒤에도 목록 안에서 탐색을 이어가기 어렵다. | 합성 headless390px의 성공/재실패2케이스에서 로딩·종료 모두 BODY, fixture/페이지 오류0. 실기기 결과가 아니다. |

111의 오프라인 첫 조회 안내나107의 상세 왕복 앵커 복원과 다른 문제다. 재실패 버튼 자동 초점이나 임의의 첫 핀 선택은 이번 요구가 아니다.

## 2. 근본 원인

`PinTimelineList.tsx:44-45`는 데이터가 없는 오류의 `ErrorState`를 재시도 중 `LoadingSkeleton`으로 교체한다. `ErrorState.tsx:20`의 기존 버튼 DOM이 없어지며, 현재 화면은 그 전에 논리적 초점 위치를 남기지 않는다. `ContentPinsScreen`의 작품 제목은 조회 상태와 무관하게 유지되므로 이를 동기적인 초점 지점으로 쓸 수 있다. 공통 오류 컴포넌트나 Query 정책의 결함으로 일반화하지 않는다.

## 3. 재현 시나리오

1. 합성 데이터의 회차 핀 목록을 캐시 없이 열고 목록 GET을 실패시킨다. 오류와 “다시 시도”가 표시되는지 확인한다.
2. 실제 Tab으로 재시도 버튼에 도달해 Enter를 누르고, 다음 GET 응답을 보류한다. 로딩 중 activeElement를 기록한다.
3. 보류 응답을 성공 또는 재실패로 끝내고 activeElement를 다시 기록한다. 기준선2건은 두 시점 모두 BODY였다.
4. 수정 뒤에는 기존 작품 제목이 로딩 중과 종료 후의 초점 지점으로 남고, Tab으로 다음 행동·핀·새 재시도에 접근할 수 있어야 한다.
5. 보류 중 다른 곳으로 Tab하거나 이탈·회차/계정을 전환했으면 그 사용자의 새 초점이 늦은 응답 뒤에도 유지돼야 한다.

## 4. 설계 결정

### D-1. 응답 전 동기적으로만 초점을 보존한다

웹에서 **현재 초점이 있는 명시 재시도**이며 활성 Query가 `data===undefined && isError && !isPaused`일 때만, `active.refetch()` 직전에 기존 화면 제목을 `focus({ preventScroll: true })`한다. 응답 뒤의 focus callback·effect·timer·RAF·복구 토큰을 추가하지 않는다. 성공·재실패 모두 제목을 유지하고 재실패 버튼으로 자동 이동하지 않는다.

### D-2. 기존 캐시·오프라인·네이티브 동작을 보존한다

성공한 빈 캐시 `[]`, 캐시 핀, 111의 paused 분기, 로딩/정상 Query, 초점 없는 단순 재시도에는 새 초점 동작을 적용하지 않는다. 제목의 ref·web 전용 `tabIndex=-1`·heading 의미만 추가하며 새 문구·스타일은 만들지 않는다. `document`·HTMLElement 접근은 `Platform.OS === "web"` 안에 둔다. 네이티브에는 DOM 초점이나 새 자동 접근성 초점을 적용하지 않는다.

### D-3. 사용자 조작과 기존107 계약을 우선한다

중간 Tab·다른 초점·이탈·계정/회차 전환 후에는 늦은 응답이 이전 제목을 다시 focus하지 않아야 한다. 이를 비동기 예약 자체를 두지 않는 구조로 보장한다. 107의 D-5/D-6·이력·앵커·Tab 취소 정책과 106/111 계약을 바꾸지 않는다. 초점 조정 자체의 서버 쓰기는0이다.

> D-1~D-3 변경이 필요하면 구현을 멈추고 이유를 보고한다. 기존 사용자 제품 결정을 대체하지 않는다.

## 5. 기각한 대안

- 완료 뒤 재시도 버튼/첫 핀 자동 초점: 사용자 새 탐색을 덮을 비동기 경로가 생기므로 제외한다.
- 재시도 초점 토큰·전역 이벤트·107 복원 job 연동: 동기 제목 초점으로 해결 가능한 범위보다 복잡하고 기존 복원 정책과 섞이므로 제외한다.
- 공통 `ErrorState` 변경이나 오류 UI를 로딩 중 계속 표시: 다른 화면·상태 표현까지 바꾸므로 제외한다.
- `useModalFocus` 전체 재사용: 비모달 목록에 Tab 가두기·이전 초점 복귀가 필요하지 않으므로 제외한다.

## 6. 계약

현재 `src/utils/pinListReadState.ts`에 추가하는 `shouldPreservePinListRetryFocus(query: { data: unknown; isError: boolean; isPaused: boolean }): boolean`은 D-1의 Query 상태만 순수 판정한다. “비paused”는 네트워크 도달성의 증명이 아니다.

화면 handler는 웹 여부·현재 재시도 초점을 확인하고 제목을 동기 focus한 뒤 기존 `active.refetch()`를 호출한다. 본문의 ErrorState/LoadingSkeleton/핀·빈 상태 전환과 재시도 정책은 유지한다. 조건을 만족하지 않아도 기존 refetch 동작은 유지한다. 취소/완료 시 추가 focus·scroll·저장은 없다.

## 7. 데이터 모델 / SQL

변경 없음. 운영 데이터·DB·RLS·스키마·마이그레이션을 조회하거나 변경하지 않는다.

## 8. 화면 명세

작품·회차 핀 목록의 **기존 작품 제목**을 웹에서 프로그램적으로 focus 가능한 heading으로 쓴다. 화면 제목·버튼 문구·위치·색·글자·레이아웃을 바꾸지 않는다. 제목은 일반 Tab 순서에 새 정지점을 추가하지 않고, 현재 재시도 초점이 사라질 때만 논리적 기준점이 된다. 111의 연결 안내와 기존 캐시 목록·저장 성공 안내는 유지한다.

## 9. 엣지 케이스

| ID | 상황 | 기대·검사 |
| --- | --- | --- |
| E-1 | 명시 재시도→보류→성공/재실패 | 제목 초점이 유지되고 BODY로 유실되지 않음. T-1 |
| E-2 | 보류 중 Tab/Shift+Tab·다른 행동 선택 | 완료 뒤 새 초점을 덮지 않음. T-2 |
| E-3 | 보류 중 이탈·회차/계정 전환 | 이전 제목 재초점·낡은 핀 혼입 없음. T-3 |
| E-4 | 캐시핀/빈 배열·paused·정상/로딩 Query | 새 focus 판정 제외, 기존 동작 유지. T-4·T-5 |
| E-5 | 제목 ref 없음·재시도에 초점 없음 | 강제 focus 없이 기존 refetch 유지. T-4·T-6 |
| E-6 | 네이티브·스크린리더 차이 | 웹 전용 가드와 실제 미검증을 구분. T-7 |

## 10. 테스트 표

**모든 행을 실제 검사 또는 구체적인 미실행 이유에 대응한다.** UI18건과 선택 Node19건은 서로 다른 검사다.

| ID | 입력/방법 | 수용 기준 | 상태 |
| --- | --- | --- | --- |
| T-1 | 실제 Tab→Enter, 응답 보류 뒤 성공/재실패,320/375/390/768/1440px | 로딩·종료 모두 기존 제목 focus, BODY 유실0·scrollY 불변, 재실패 후 Tab 재접근·재시도 성공 | 5폭×2결과10건 통과. 성공 뒤 다음Tab은 기존 핀 추가 버튼, 재실패 뒤Tab→Enter로 실제 재조회 성공 |
| T-2 | 보류 중 Tab으로 다른 행동에 이동 후 성공/재실패 | 사용자가 고른 초점 유지, 이전 제목으로 늦은 이동0 | 390px2건 통과. Shift+Tab은 별도 UI 미실행, 응답후focus 코드 없음 확인과 구분 |
| T-3 | 보류 중 헤더 이탈→다른 회차→새 초점→이전/현재 응답 해제 | 현재 회차·초점 유지, 이전 핀 혼입/늦은 초점0 | 390px1건 통과. 계정 전환 UI는 이번 미실행, 기존 Query키/인증 코드 불변 확인 |
| T-4 | 실제 QueryObserver: 무캐시 error, 캐시핀/[], paused, pending/success | 무캐시 error·비paused만 true, 기존111 계약 유지 | pinListReadState4건+기존pinListReturn15건=선택19/19 통과 |
| T-5 | 111 첫 paused390px·캐시핀/[]와107 cached-error 헤더/브라우저 복귀390px | 기존 안내·캐시·ID/위치/초점 계약 유지 | 기존5건 통과, 핀 저장0. 다른 폭/동선의 앞선 결과와 구분 |
| T-6 | 현재 재시도 초점 소유 여부/ref null 및 코드 범위 | 조건 밖에는 기존 refetch 유지, 완료 callback·timer·초점 가두기·공통 UI 변경0 | 정적 확인. ref 제거/초점 없는 이벤트를 인위적으로 만든 DOM 실험은 미실행 |
| T-7 | 네이티브 가드·실기기/OS 키보드/보조공학 | DOM/heading props web 한정, 실제 미검증 구분 | web 분기 코드 확인. 실제 iOS/Android·TalkBack/VoiceOver·OS 키보드는 GUI/기기 조작 금지로 미실행 |
| T-8 | 변경 범위 선택 검사·타입·린트·문서/접근성 guard·diff | 기존 assertion 보존, 각 종료0·skip/fail0, 기존 경고 구분 | 선택19/19·typecheck/lint 종료0, 기존 EpisodeProgressCard 경고1 유지. 대상 QA lint 종료0, 문서·접근성 guard33/33 통과 |

합성 웹 키보드·DOM focus를 OS 키보드나 실제 TalkBack/VoiceOver 결과로 보고하지 않는다. 코드 범위 확인과 실행한 UI 케이스를 구분한다.

## 11. 변경 파일 목록

| 파일 | 이번 범위 |
| --- | --- |
| `app/content/[id]/pins.tsx` | 기존 제목 ref·web heading/Tab 속성과 동기 재시도 handler |
| `src/utils/pinListReadState.ts`, `src/utils/pinListReadState.test.ts` | 기존111 판정 보존, 재시도 초점의 상태 조건과 관련 회귀 추가 |
| `scripts/qa/pinReadRecoveryJourney.cjs` | 합성 실제 키보드·지연 응답·초점 보존 검증, 기존111/107 QA 보존 |
| `docs/112_pin_list_retry_keyboard_focus_fixes_spec.md` | 이 계약과 실제 결과 |
| `docs/README.md`, `docs/development_next_steps.md` | 목차 한 행·소개 문단 아래 최신 기록·증거 폴더 한 줄 |

## 12. 범위 밖

공통 ErrorState/PinTimelineList·Query/저장/초안·107 복원 훅·전역 스타일·네이티브 focus를 바꾸지 않는다. APK·출시·배포 상태, GitHub/Vercel·외부 서비스·운영 DB를 조회하지 않고, Git stage·커밋·푸시·배포·마이그레이션·Mac GUI·기존 서버 조작을 하지 않는다. 기존111·107 T-8의 로컬 변경8경로를 보존한다.

## 13. 실제 근거와 미검증

기준선390px의 성공·재실패2건 모두 실제 Tab→Enter 뒤 보류 GET 중과 종료 후 `document.activeElement===document.body`였다. 같은 제품의 다른 오류·fixture·페이지 오류는0으로 분리했다. 수정 후 현재 제목으로 요청 전에만 이동하며 응답 후 초점 예약을 추가하지 않았다.

원본 제품3파일과 격리 합성 export 소스의 SHA256을 대조한 뒤 정상 QA 진입점에서 **18/18·종료0·skip0**을 확인했다. 신규13건(5폭의 성공/재실패10·중간Tab2·이탈/회차전환1), 기존111/107 회귀5건이다. 로딩·종료 제목 focus, 스크롤 불변, 재실패 후Tab 재접근·정상 재조회, 사용자가 선택한 다른 버튼/새 회차의 초점 유지와 핀 혼입0을 확인했다. 모든18건의 핀 저장 요청·fixture/페이지/수화 오류·비허용 외부 요청0이다. 실제 사용자 Mac 화면·창·탭·OS 입력·캡처는 사용하지 않았다.

`scenenote-verify --tests src/utils/pinListReadState.test.ts src/utils/pinListReturn.test.ts --only test typecheck lint`의 **선택19/19**, 타입·린트 종료0을 확인했다. 기존 EpisodeProgressCard:71 exhaustive-deps 경고1은 유지했다. 최종 문서·접근성 guard33/33와 대상 QA lint 종료0도 확인했다. 사용자 최신 지시의 변경 범위 우선에 따라 전체 앱 테스트는 재실행하지 않았고 직전2,132건 기록을 이번 전체 통과로 쓰지 않는다. UI용 격리 export는 합성 공개 환경값·offline/telemetry off·별도 TMPDIR에서 종료0이다.

기존111 offline·캐시와107 사용자 조작/복원 규칙은 유지한다. 실제 네이티브·OS 키보드·보조공학 낭독·계정 전환 UI·Shift+Tab·ref 제거 실험과 무캐시 복귀 job의 모든 조합은 미검증이다. 이번 결과를 cached-error-header 완료 초점이나 모든 화면의 재시도 개선으로 확대하지 않는다. 원본에는7파일 범위만 반영하며 기존107문서/111명세와 기존 작업 기록·HEAD·인덱스·사용자 변경을 보존한다.

QA 실행에는 `SCENENOTE_UI_WEB_ROOT`(합성 export), `SCENENOTE_UI_ARTIFACTS`(별도 출력), `SCENENOTE_PLAYWRIGHT_MODULE`·`SCENENOTE_CHROMIUM_EXECUTABLE`(기존 설치 모듈/창 없는 실행 파일)을 지정한다. 실제 DB·키·외부 API는 사용하지 않는다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinretryfocus112-5eig7bir`.

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote 웹의 F-1, 캐시 없는 오류 목록에서 명시 재시도를 할 때의 키보드 초점 유실을 최소 수정한다. 기존 제목에 동기적으로 초점을 두며 완료 후 자동 focus를 만들지 않는다.

# READ FIRST
1. 이112명세의 D-1~D-3·9장·10장.
2. `AGENTS.md`, `docs/00_ui_style_rules.md`, `docs/19_mobile_usability_spec.md`의 관련 접근성 기준.
3. `docs/107_pin_list_return_position_spec.md` D-5/D-6·13.5, `docs/111_pin_list_offline_recovery_fixes_spec.md`.
4. `app/content/[id]/pins.tsx`, `src/components/pins/PinTimelineList.tsx`, `src/components/common/ErrorState.tsx`, `src/utils/pinListReadState.ts`와 관련 QA.
5. `.agents/skills/scenenote-verify/SKILL.md`.

# 시작 상태·바꾸면 안 되는 결정
HEAD·dirty·인덱스·하위 지침과 직전111/107 변경을 확인·보존한다. 기존 통과2,132건·이전 UI 결과는 새 실행과 구분한다. D-1의 동기 focus만 허용하고 완료 callback/예약·107 job·공통 UI·Query 정책·native 동작을 바꾸지 않는다.

# STEP 1 — 기준선
합성 데이터·격리 headless에서 실제 Tab→Enter와 보류 GET으로 로딩·성공/재실패의 activeElement를 기록한다. locator/fixture/환경 실패와 제품 재현을 구분한다. 기존 서버가 있으면 종료하거나 포트를 바꿔 우회하지 않는다.

# STEP 2 — 최소 수정
11장의 제품3경로 안에서 현재 재시도 초점을 기존 제목으로 동기 이동한 뒤 기존 refetch를 호출한다. 캐시/paused/native 가드와 web 한정 heading 속성을 유지한다. 새 문구·스타일·비동기 focus·저장을 추가하지 않는다.

# STEP 3 — 선택 검증과 완료 검사
10장 모든 행을 실제 결과 또는 구체적인 미실행 이유에 연결한다. QA는 이미 설치된 headless 도구·합성 공개 설정의 별도 export·임시 출력만 사용한다. 사용자 최신 지시에 따라 관련 선택 검사·타입·린트를 우선하고 전체 앱 검사를 반복하지 않는다. 실제 실행 범위를 구분해 보고한다.

```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/pinListReadState.test.ts src/utils/pinListReturn.test.ts --only test typecheck lint
/opt/homebrew/opt/node@24/bin/node --test --test-name-pattern='^112 ' scripts/qa/pinReadRecoveryJourney.cjs
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests scripts/docsMaintenanceGuard.test.ts scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts --only test
git diff --check
```

새 QA 명칭·실제 선택 패턴을 일치시키고 기존111/107의 필요한 회귀만 선택한다. 변화 없는 통과 범위를 반복하거나 기존 기대값을 완화하지 않는다.

# STEP 4 — 기록과 정리
명세·목차·최신 기록에 실제 검사와 미검증·원본 반영 여부·증거 폴더 한 줄을 남긴다. 자신의 임시 서비스만 종료하고 HEAD·인덱스·변경 범위 보존을 확인한다.

# DEFINITION OF DONE
- 실제 키보드 재시도 중 BODY 초점 유실이 사라지고 종료 뒤 탐색을 이어갈 수 있다.
- 중간 Tab/이탈·scope 변경 뒤 늦은 응답이 초점을 덮지 않는다.
- 캐시/111paused/native 및107D-5/D-6를 보존하고 새 서버 쓰기0이다.
- 관련 검사와10장 전 행의 결과/미실행 이유, 최종 diff·원본 반영·제약을 보고한다.

# 변경 파일·보고 항목·금지사항
변경 파일은11장뿐이다. 수정 파일, 기준선/최종 focus, 실제 검사 수·종료 상태, 미검증과 다음 가치 있는 후보를 짧게 보고한다. 12장의 금지 범위를 지키며 기존 사용자 변경·HEAD·인덱스·기존 서버와 사용자 화면을 보존한다.
