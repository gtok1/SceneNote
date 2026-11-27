# 95. 시청 진행 입력 보존·상태 변경 확인

작성일: 2026-11-23. 기준: `main`의 `2fe1470`과 기존 미커밋 변경.
선행: [공통 UI 규칙](00_ui_style_rules.md), [진행 위치](12_episode_progress_spec.md), [후속 정정](14_codex_prompt_episode_progress_fixes.md), [완료 모드](48_content_detail_completed_progress_fixes_spec.md), [회차 선택](63_episode_progress_count_choices_fixes_spec.md).

## 1. 문제

- F-1: 상세에서 저장 전 4화를 선택한 뒤 화면 폭이 바뀌면 저장된 1화로 돌아간다.
- F-2: 보고 싶은 작품에 진행을 저장하면 사용자 확인 없이 보는 중으로 바뀐다.
- F-1의 회차 라디오는 웹 Space 키로 선택되지 않는 문제도 재현했다.
- F-3: 검색에서 연 외부 작품 주소를 정적 웹에서 새로고침하면 React hydration 오류(#418)가 발생한다. 기록은 복원되지만 첫 화면 DOM이 교체된다.

## 2. 원인

상세가 렌더마다 새 `progressLibraryItem` 객체를 만든다. 진행 카드가 `[item]`으로 만든 초기 객체를 effect 의존성으로 사용해 같은 값의 재렌더도 입력을 초기화했다. 상세의 `mark_watching` 분기는 라이브러리와 달리 바로 `toggleStatus`를 호출했다.

정적 `[id].html`에는 외부 작품의 쿼리 정보가 없어 skeleton을 렌더한다. 브라우저의 첫 렌더는 `source/externalId`와 제목으로 상세를 바로 표시해 다른 DOM을 만든다. `vercel.json`의 외부 작품 주소 rewrite에서도 같은 조건이다.

## 3. 재현

합성 계정의 12화 시리즈·저장 위치 1화에서 4화를 선택한 뒤 375→390px로 바꾼다. 보고 싶음 상태에서는 2화를 선택해 저장하고 상태 쓰기를 센다. 수정 전에는 선택이 사라지고 확인 없는 상태 쓰기가 각각 발생했다.

## 4. 설계 결정

- D-1: 입력 초기화는 라이브러리 항목 ID, 저장값에서 계산한 시즌·회차 또는 완료 모드가 바뀔 때 한다. 객체 identity만 바뀐 재렌더는 저장 전 선택을 덮지 않는다. 완료에서 돌아오면 docs/48 E-2대로 저장된 위치를 복원한다.
- D-2: 진행 저장과 시청 상태 변경은 별개다. 보는 중 전환도 기존 라이브러리와 같은 액션 토스트를 누른 뒤 수행한다. 완료 제안과 완료 계산 계약은 유지한다.
- D-3: 웹 라디오 Space만 보완하며 기존 Enter·터치 경로는 유지한다. 카드 문구·숫자는 기존 typography 토큰으로 연결한다.
- D-4: 기존 `useHydrated`로 정적 HTML과 첫 브라우저 렌더를 같은 skeleton으로 맞춘다. 이후 탐색·네이티브의 준비 상태, 콘텐츠 조회 오류와 쓰기 계약은 유지한다.

## 5. 기각한 대안

부모 객체를 강제로 메모하거나 재렌더를 차단하면 정상 메타데이터 갱신까지 묶인다. 입력할 때마다 저장하거나 자동으로 시청 상태를 바꾸는 방식은 기존 계약을 위반한다.

## 6. 계약

회차·시즌·0화의 의미, 저장 요청 형식과 권한은 바꾸지 않는다. 부모 재렌더/Space 선택은 쓰기를 만들지 않는다. 진행 저장 성공 뒤 상태 변경 요청은 토스트 행동 전 0건, 행동 후 1건이다.

## 7. 데이터

SQL·서버·서비스·Query 키 변경 없음.

## 8. 화면

작품 상세의 시청 진행 카드·상태 제안 토스트와 정적 웹 첫 렌더를 수정한다. 선택 중인 회차가 유지되고, 보는 중 제안에는 `보는 중으로 변경` 행동을 둔다. UI-1~UI-13을 적용한다.

## 9. 경계

완료 상태의 입력 숨김과 전체 화수 계산을 보존한다. 저장값이 실제로 달라지거나 다른 항목으로 바뀌면 새 초기값을 적용한다. 실계정 대신 합성 계정·대체 API로 검증한다.

## 10. 테스트 표

모든 행을 검증하고 미실행은 이유를 기록한다.

| ID | 입력 | 기대 |
| --- | --- | --- |
| T-1 | 375px에서 4화 선택 후390px | 4화 유지, 쓰기0건 |
| T-2 | 360·375·390·768·1440px, 회차 Space·포커스 | 선택·포커스 유지, 가로 넘침 없음 |
| T-3 | 보고 싶음 작품에서2화 저장 | 진행 저장만 수행, 제안 행동 전 상태 쓰기0건·Enter 확인 후1건 |
| T-4 | 저장 후 새로고침 | 저장된2화와 보는 중 상태 유지, 추가 쓰기 없음 |
| T-5 | 완료 상태12화 | 회차 입력 숨김, 진행12, 자동 쓰기 없음 |
| T-6 | 저장1화·미저장4화에서 완료→보는 중 | 저장된1화 복원, 진행 저장0건 |
| T-7 | 360·390px 검색→외부 상세, 미저장4화·리사이즈·되돌리기 취소·뒤로/재진입 | 검색어 유지, 초안은 리사이즈 중 유지. 취소 쓰기0건, 재진입은 저장1화 복원 |
| T-8 | 2화 저장 후 상태 제안 닫기→재진입, 3화 저장·상태 확인→새로고침 | 2화와 보고 싶음 유지. 확인 뒤3화·보는 중 복원, 추가 쓰기0건·React 오류0건 |
| N-1 | iOS·Android 세로·글자1.3배 | 입력/키보드·터치·안전 영역 확인. 실행 환경 없으면 미검증 명시 |

## 11. 변경 파일

`src/components/content/EpisodeProgressCard.tsx`, `app/content/[id].tsx`, `scripts/qa/searchProgressJourney.cjs`, 이 명세·문서 목차·해당 작업 기록.

## 12. 범위 밖

기존 라이브러리·검색 필터의 다른 세션 수정, API·권한·실사용자 데이터, 배포와 상태 의미 변경.
분·초는 장면 핀의 `timestamp_seconds`이며 회차 진행과 별도다. 이번 통합 검증은 회차 경로를 사용한다.

## 13. 별도 검증

합성 API 결과는 원격 저장 성공을 대신하지 않는다. 네이티브 키보드·화면 읽기 결과를 웹 결과로 대체하지 않는다.

`scripts/qa/searchProgressJourney.cjs`는 `node:test`로 T-7·T-8을 확인하는 별도 브라우저 검사다. 기존 Playwright 모듈과 Chrome 실행파일을 사용하며 자동 설치하지 않는다. `SCENENOTE_UI_WEB_ROOT`에는 합성 공개 API 값으로 만든 정적 export 경로를 준다.

```sh
qa_web_dir="$(mktemp -d -t scenenote-ui-web)"
EXPO_PUBLIC_SUPABASE_URL=https://fixture.invalid \
EXPO_PUBLIC_SUPABASE_ANON_KEY=fixture-public-key \
EXPO_NO_TELEMETRY=1 npm run build -- --output-dir "$qa_web_dir"
SCENENOTE_UI_WEB_ROOT="$qa_web_dir" \
SCENENOTE_PLAYWRIGHT_MODULE="<기존 playwright 모듈 경로>" \
SCENENOTE_CHROMIUM_EXECUTABLE="<기존 Chrome 실행파일>" \
node --test scripts/qa/searchProgressJourney.cjs
```

이 Mac에서는 README대로 Node 24를 선택한다. 검사는 자체 8081 서버를 열고 끝에 닫는다. 8081이 사용 중이면 실패하며 기존 서버를 중지하지 않는다. 합성 API 밖의 요청은 차단하고 결과·화면은 별도 임시 폴더에 저장한다(`SCENENOTE_UI_ARTIFACTS`로 지정 가능). `npm test`·Git/Codex 훅에는 연결하지 않았으며 위 명령으로 명시적으로 실행한다.

## 14. Codex 실행 지시

공통 UI 규칙과 선행 명세를 읽고 기존 dirty 변경을 보존한다. F-1~F-3을 합성 계정에서 먼저 재현하고 D-1~D-4만 적용한다. 위 변경 파일에 한정하며10장 표 전부를 검증한다. T-7·T-8은 개발 서버 결과와 구분해 정적 export·rewrite 조건에서 검사한다. 기존 전체 테스트·typecheck·lint와 웹 export를 실행하고 UI-13.2 금지 패턴0줄을 확인한다. 웹/앱의 완료·미실행, 전후 선택 상태와 상태 쓰기 수, 변경 파일을 보고한다. 커밋·push·배포·원격 계정/DB 변경은 하지 않는다.
