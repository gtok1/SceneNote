# 111. 핀 목록 첫 오프라인 조회의 빈 상태 오인 수정 명세

작성일: 2026-11-27
대상 기준: main (`aef3c942dbdf9d30690b6984e9369d04f24b1f40`)
선행 문서: [공통 UI 규칙](00_ui_style_rules.md), [모바일 사용성](19_mobile_usability_spec.md), [저장 핀 보기·상세 조회 복구](106_saved_pin_return_action_spec.md), [핀 목록 복귀](107_pin_list_return_position_spec.md).
상태: 원본 로컬에 최소 수정 반영. 합성 headless 고유14동선 확인(신규10·기존4), 실제 Query 계약3건 통과. 전체2,132/2,132·typecheck·lint 종료0(기존 경고1) 확인.

## 1. 문제 정의

| ID | 확인된 사용자 불편 | 범위 |
| --- | --- | --- |
| F-1 | 아직 조회하지 않은 회차 핀 목록을 오프라인에서 열면 실제 핀이 있는데도 “아직 핀이 없어요”를 표시하고 재시도 방법을 제공하지 않는다. | 합성 로컬 headless390px에서 재현. 실제 기기·운영 데이터 결과가 아니다. |

106번에서 수정한 것은 **핀 상세 단건**의 오프라인 보류다. 이 명세는 **작품·회차 핀 목록의 첫 조회**만 보완한다. 107 T-8의 모든 목록 오류·복귀 조합을 검증 완료로 바꾸지 않는다.

## 2. 근본 원인

기준선 `app/content/[id]/pins.tsx:66-75`는 활성 Query의 `isError`·`isLoading`만 목록에 전달한다. 오프라인의 응답 없는 Query는 `isPaused=true`이면서 `isLoading=false`일 수 있다. `PinTimelineList.tsx:44-55`는 오류·로딩이 아니고 핀이 없으면 빈 상태를 그리므로, **응답 없음**을 **성공한 빈 응답**과 혼동한다. 조회/저장 서비스나 서버 응답을 고치는 과제가 아니다.

## 3. 재현 시나리오

1. 합성 계정·작품·회차·기존 핀이 있는 분리된 로컬 웹을 연다. 대상 회차 핀 Query 캐시는 없어야 한다.
2. 온라인에서 회차 선택 화면을 준비한다. 브라우저 context를 오프라인으로 바꾸고 `navigator.onLine=false`·offline event·동일 출처 no-store fetch 거부를 확인한다.
3. 회차 행의 실제 버튼을 눌러 `/content/[id]/pins?episodeId=...`로 간다. “핀 추가” 버튼과 구분한다.
4. 기준선390px은 `online=false`, 빈 안내1·재시도0·연결 안내0·핀 HTTP조회0이다. fixture·페이지·수화 오류와 비허용 외부 요청은0이었다. 기존 핀 조회가 성공한 결과가 아니다.
5. 수정 뒤에는 연결 안내와 재시도가 보이고 빈 상태는 없어야 한다. 오프라인 재시도는 현재 Query 정책을 따르며, 재연결 뒤 올바른 회차의 기존 핀이 표시돼야 한다.

## 4. 설계 결정

### D-1. 데이터가 아직 없고 조회가 보류된 경우만 보완한다

판정은 `query.isPaused && query.data === undefined`다. 성공한 캐시 `[]`와 이미 읽은 핀 배열은 그대로 표시한다. 배열 길이0을 “첫 조회”로 판정하지 않는다.

### D-2. 기존 화면·Query·저장 계약을 유지한다

현재 작품/회차가 선택한 활성 Query만 판정한다. 기존 `ErrorState`·한국어 문구·`active.refetch`를 재사용한다. Query key, enabled, networkMode, retry, cache·세션/계정 격리, 저장·초안·삭제·스포일러 정책은 바꾸지 않는다. 연결 상태 판정만으로 저장 성공을 만들거나 추가 저장하지 않는다.

### D-3. 복원 준비와 UI 접근성을 보존한다

처음 조회가 보류된 동안 목록을 준비 완료로 보지 않는다. 기존107의 ID·이력·측정 준비·유계 복원·사용자 조작 우선 계약은 유지한다. 새 안내는 한 데이터 영역에서 빈/로딩 안내와 중복하지 않는다. 기존 오류 컴포넌트·토큰·44px 이상 재시도 버튼을 쓰고, UI-4.7의 동적 안내 및 키보드 접근을 해당 분기에서 확인한다. 전역 스타일을 바꾸지 않는다.

> D-1~D-3을 바꿔야 하면 구현을 멈추고 근거를 보고한다. 106/107의 설계 결정은 대체하지 않는다.

## 5. 기각한 대안

- `pins.length===0`으로 오프라인 안내: 이미 성공한 빈 캐시를 덮으므로 제외한다.
- `navigator.onLine`이나 전역 네트워크 설정으로 화면을 제어: Query의 실제 보류 상태·네이티브 경계를 우회하므로 제외한다.
- 강제 네트워크 요청·무한 재시도·자동 새로고침: 기존 Query 정책과 사용자의 명시 재시도를 바꾸므로 제외한다.
- 공통 목록·전역 핀·저장 서비스 개편: 확인한 한 화면의 원인보다 범위가 크므로 제외한다.

## 6. 계약

```ts
isInitialPinListReadPaused(query: { data: unknown; isPaused: boolean }): boolean
```

1. Query가 보류되고 `data===undefined`일 때만 기존 `ErrorState`에 “인터넷 연결을 확인한 뒤 다시 시도해 주세요.”와 “다시 시도”를 표시한다.
2. 재시도는 현재 `active.refetch()`만 호출한다. 오프라인에서 HTTP를 억지로 발생시키거나 새 Query를 만들지 않는다.
3. 그 밖에는 기존 목록의 로딩·오류·빈 결과·데이터 판정과 저장 성공 안내를 그대로 쓴다.
4. 신규 목록 조회·재시도·연결 복구 자체의 RPC/INSERT/UPDATE/DELETE는0이다. 기존 상세 회귀 fixture가 수행하는 명시 합성 저장과 구분한다.

## 7. 데이터 모델 / SQL

변경 없음. 실제 데이터·스키마·RLS·마이그레이션에 접근하지 않는다.

## 8. 화면 명세

`ContentPinsScreen`의 목록 본문에만 분기를 추가한다. 헤더 이전·작품 제목·핀 추가·저장한 핀 보기의 위치와 의미는 유지한다. `PinTimelineList`, 기존 `ErrorState`, theme 토큰과 레이아웃은 변경하지 않는다. 직접 진입, 회차 행에서의 앱 내 이동과 영화의 작품 핀 목록에서 같은 원칙을 적용한다.

## 9. 엣지 케이스

| ID | 상황 | 기대·대응 |
| --- | --- | --- |
| E-1 | 오프라인 첫 조회, `data=undefined` | 연결 안내·재시도, 거짓 빈 상태0. T-1·T-2·T-9 |
| E-2 | 오프라인에서 재시도·재연결 | 기존 보류 정책 유지, 재연결 뒤 정확한 scope의 핀 표시. T-1·T-9 |
| E-3 | 이미 받은 핀/성공한 빈 캐시 | 각각 기존 핀/빈 상태 유지. T-3·T-4·T-9 |
| E-4 | 온라인 조회 실패 | 기존 오류·수동 재시도 유지. T-5 |
| E-5 | 오프라인 중 다른 회차로 이동 | 이전 회차 핀 노출 없음, 해당 Query만 복구. T-6 |
| E-6 | 기존 상세 조회 복구·깊은 목록 복귀 | 기존 기능 유지, 목록 복원 준비 조기 완료 없음. T-7·T-8 |
| E-7 | 작은/넓은 화면·키보드 접근 | 안내·버튼 잘림/겹침 없음, 실제 재시도 가능. T-1·T-2 |

## 10. 테스트 표

**모든 행을 실제 검사 또는 구체적인 미실행 이유에 대응한다.** UI 결과는 같은 제품 소스의 선택14건 중13통과와 영화 locator 수정 뒤 해당1건 통과를 합친 고유14건이다. 단일 실행14/14로 표기하지 않는다.

| ID | 입력/방법 | 수용 기준 | 실제 결과 |
| --- | --- | --- | --- |
| T-1 | 캐시 없는 회차 화면→실제 offline→회차 행→핀 목록→재시도→재연결 | 연결 안내/재시도1, 거짓 빈 상태0, offline 핀 조회/쓰기0, 재연결 후 해당 핀 표시. 버튼 최소44px·viewport 범위, 가로 넘침 없음·키보드 실행 | 5폭5건 통과. 실제context offline·no-store fetch 실패·Enter2회·최소44px·가로 넘침0·live region 속성 확인 |
| T-2 | 영화의 캐시 없는 작품 핀 목록을 offline으로 열기 | episode 없는 영화 문맥 유지, T-1과 같은 안내·복구 | headless1건 통과 |
| T-3 | 이미 읽은 핀 배열에서 offline 재조회 | 기존 핀 유지, 새 첫조회 안내로 덮지 않음. 스포일러 컴포넌트·atom은 변경 없음(별도 스포일러 UI 재실행과 구분) | headless1건 통과 |
| T-4 | 성공한 빈 배열 캐시에서 offline 재조회 | 기존 빈 상태 유지, 연결 안내로 대체하지 않음 | headless1건 통과 |
| T-5 | 온라인 목록 조회 실패 뒤 수동 재시도 | 기존 오류 UI→성공 핀 표시, 추가 저장0 | headless1건 통과 |
| T-6 | offline 상태에서 캐시 없는 다른 회차 목록으로 이동 | 현재 회차 안내·복구, 이전 회차 핀 혼입0 | headless1건 통과 |
| T-7 | 기존106 상세 offline 복구 | 기존 상세 안내/재시도·정확한 핀 ID·저장 보호 유지 | 기존 headless320/390/1440px3건 통과 |
| T-8 | 기존107 깊은 회차 목록→상세→복귀 | 같은 핀 주변 위치·초점 유지. 스포일러 구현은 비대상 코드 불변 확인과 구분 | 기존 headless390px1건 통과 |
| T-9 | 실제 QueryObserver의 첫 offline 조회·명시 refetch·재연결, 캐시핀/[] | 첫 보류 판정 정확, offline 요청0, 정상 재연결 및 캐시 유지 | 실제 QueryObserver3건 통과(선택 실행) |
| T-10 | 관련 선택 검사 후 완료 시 정상 전체 테스트·타입·린트 | 기존 assertion 유지, fail/skip0·각 종료0, 기존 경고는 구분 | 정상 전체1회: 2,132/2,132·타입/린트 종료0, fail/skip/cancel0, 기존 경고1 |
| T-11 | iOS/Android 실기기·OS 키보드·TalkBack/VoiceOver | 실제 native 상태·낭독·버튼 접근 확인 | 미실행: 사용자 Mac GUI·실기기 조작 금지, 합성 웹/속성 검사를 실제 낭독 결과로 확대하지 않음 |

신규 UI10건+기존 회귀4건=고유14건 통과다. 순수/Query 계약3건과 UI 건수를 합쳐 같은 종류의 통과 수로 쓰지 않는다. iOS/Android·실기기 키보드·원격 DB/응답은 미검증이다.

## 11. 변경 파일 목록

| 파일 | 범위 |
| --- | --- |
| `app/content/[id]/pins.tsx` | 초기 보류 안내와 복원 준비 guard |
| `src/utils/pinListReadState.ts` | 단일 판정·한국어 문구 |
| `src/utils/pinListReadState.test.ts` | 실제 QueryObserver 계약3건, RN/Supabase runtime import 없음 |
| `scripts/qa/pinReadRecoveryJourney.cjs` | 기존 합성 fixture에111 특화10건을 추가하고 기존 상세/복귀4건을 선택 재사용 |
| `docs/111_pin_list_offline_recovery_fixes_spec.md` | 이 후속 계약·실제 결과 |
| `docs/README.md`, `docs/development_next_steps.md` | 목차 한 행·소개 문단 바로 아래 최신 기록. 증거 폴더 한 줄 |

## 12. 범위 밖

APK·출시 경로·배포 점검, 원격/운영 조회, GitHub/Vercel, 운영 데이터·외부 API, 커밋·푸시·배포, 기존 서버·Mac GUI 조작을 하지 않는다. 전역 핀·다른 목록·저장/초안·Query 정책·공통 스타일 및 기존 사용자 결정을 변경하지 않는다.

## 13. 실제 근거와 미검증

390px 기준선에서 실제 offline 첫 진입의 거짓 빈 상태1·재시도0·연결 안내0·핀 GET0을 확인해 실패 종료1로 남겼다. 최초 localhost listen EPERM은 샌드박스 환경 차단이었으며 승인된 headless 실행으로 분리했다.

최종 제품3파일은 격리 후보와 원본이 같은 SHA256이다. 같은 후보에서 신규10개·기존 상세 offline3개/깊은 복귀1개를 선택해13/14가 통과했다. 영화1건은 아이콘 포함 접근성 이름을 exact locator가 찾지 못한 하네스 실패였다. 버튼이 화면에 있고 fixture/페이지/수화 오류0임을 확인한 뒤 버튼 선택만 고쳐 해당1/1 통과를 확인했다. 기준 assertion과 제품 코드는 바꾸지 않았고, 이미 통과한13건은 반복하지 않았다. 고유14동선 확인이며 한 번에14/14인 실행으로 보고하지 않는다.

신규 목록10동선은 핀 저장 요청0이며, 기존 회귀4동선의 명시 합성 저장4회와 구분한다. 모든 최종 고유 동선의 fixture·페이지·수화 오류/비허용 외부 요청0이다. 실제context.setOffline·navigator.onLine·no-store fetch 실패를 확인했으며 OS 네트워크나 실제 기기를 조작한 결과가 아니다. 캐시 핀/[]는 웹 왕복과 staleTime0의 실제 QueryObserver로 각각 확인했다. 새 polite live-region 속성과 키보드 Enter는 확인했지만 실제 보조공학 낭독은 미확인이다.

UI용 격리 export는 처음 공유 Metro 캐시에서 경로28개가 있어도 `No routes found`로 실패했다. 제품 수정 없이 새 TMPDIR와 `npm run build -- --clear`로 종료0을 확인했다. APK·출시·배포를 검사한 것이 아니다. 원본/인덱스·기존 서버·운영/원격/GitHub/Vercel·Mac GUI는 변경하지 않았다. 계정 전환과107 T-8의 모든 목록 실패/재복귀 조합은 이번 UI 검사로 확대하지 않는다.

전체 마감 검사: 원본 정상 진입점에서 `scenenote-verify --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`를 한 번 실행해 **2,132/2,132**, 타입·린트 종료0, fail/skip/cancel0을 확인했다. 기존 EpisodeProgressCard:71 exhaustive-deps 경고1만 유지했다. 기존2,129+신규3이며 기존 assertion 변경0이다. 제품/QA 소스는 이후 수정하지 않았다. 최종 문서의 결과 문구만 갱신한 뒤 문서 순서·상태 검사5건을 표적으로 확인한다.

재실행 시 `SCENENOTE_UI_WEB_ROOT`는 합성 공개 설정으로 만든 격리 export, `SCENENOTE_UI_ARTIFACTS`는 별도 결과 폴더로 지정한다. `SCENENOTE_PLAYWRIGHT_MODULE`·`SCENENOTE_CHROMIUM_EXECUTABLE`은 이미 설치된 모듈/창 없는 실행 파일을 쓰며 새 다운로드나 GUI를 사용하지 않는다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinlist111-ns5livpj`.

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote의 F-1, 오프라인 첫 핀 목록 조회를 빈 결과로 오인하는 불편 한 건을 최소 수정한다. 기존 캐시·저장·이동 계약을 보존하고 로컬 실제 진입점에서 확인한다.

# READ FIRST
1. 이111명세의 D-1~D-3·9장·10장.
2. `AGENTS.md`, `docs/00_ui_style_rules.md`(UI 규칙), `docs/19_mobile_usability_spec.md`의 관련 입력·접근성 기준.
3. `docs/106_saved_pin_return_action_spec.md`13.5, `docs/107_pin_list_return_position_spec.md`D-1~D-6·T-8.
4. `app/content/[id]/pins.tsx`, `src/components/pins/PinTimelineList.tsx`, `src/hooks/usePinListReturn.ts`와 실제 QA.
5. `.agents/skills/scenenote-verify/SKILL.md`의 선택·완료 검사.

# 시작 상태와 바꾸면 안 되는 결정
HEAD/dirty/하위 지침과 원본 변경을 확인·보존한다. 초기 기준은 `aef3c94`이며 이전2129건 통과 기록은 이번 실행 결과와 구분한다. D-1을 최우선으로 유지하고 기존 캐시[]·핀과106/107 계약·저장·Query 정책을 바꾸지 않는다.

# STEP 1 — 기준선 재현
합성 정적 export와 별도 headless만 사용해3장의 첫 offline 목록을 실제 회차 행으로 재현한다. 거짓 빈 안내·재시도 부재와 네트워크/fixture 오류를 구분해 기록한다. 사용 중인8081 서버는 종료하거나 다른 포트로 우회하지 않는다.

# STEP 2 — 최소 수정
11장 제품3파일에만 판정·기존 오류 안내·ready guard를 구현한다. 캐시/성공한 빈 응답은 기존 흐름을 유지한다. 공통 UI/저장 서비스를 수정하지 않는다. 후보 실험 뒤 원본 반영 전 변경 중복과 사용자 파일을 다시 대조한다.

# STEP 3 — 표적 검증과 완료 검사
10장 T-1~T-11 전부를 실제 결과 또는 구체적인 미실행 이유에 연결한다. QA는 합성 origin·기존 설치 Playwright/Chromium·별도 출력 폴더를 환경변수로 명시하고 창·캡처를 사용하지 않는다.

```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/pinListReadState.test.ts --only test
/opt/homebrew/opt/node@24/bin/node --test --test-name-pattern='^111 |offline saved detail offers recovery instead of silent pause|deep episode list restores after detail read error and retry' scripts/qa/pinReadRecoveryJourney.cjs
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
git diff --check
```

QA는111의10건과 T-7·T-8의 기존4건만 이름으로 선택한다. 선택하지 않은 기존 케이스는 이번 표의 미실행/실패와 구분한다. 전체 검사는 완료 시 한 번 수행하고 변화 없는 통과 범위를 반복하지 않는다.

# STEP 4 — 기록·정리
목차와 최신순 작업 기록에 실제 결과·미검증·원본 반영 여부와 증거 폴더 한 줄을 남긴다. 자신이 띄운 임시 서비스만 정리하고 최종 diff·HEAD·인덱스·상태를 확인한다.

# DEFINITION OF DONE
- F-1의 실패 전/후와 현재 scope의 정확한 핀 복구가 증명된다.
- 캐시핀/[]·기존 상세/목록 복귀·스포일러 및 저장 계약을 유지한다.
- 새 조회/재시도 자체 쓰기0, 관련 검사와10장 모든 행의 결과·미실행 이유가 있다.
- 11장 파일 범위·원본 반영·미검증을 보고하고 사용자 변경·기존 서버·HEAD·인덱스를 보존한다.

# 변경 파일·보고 항목·금지사항
변경 파일은11장뿐이다. 완료 시 수정 파일, 재현 전후, 실제 검사 건수/종료 상태·실제 진입점, 미검증과 다음 가치 있는 후보를 짧게 보고한다. 12장의 금지 범위를 준수한다. 배포 상태/원격을 확인하거나 제품 결정을 대신 내리지 않고, 테스트 기대값 완화·무한 대기·가짜 성공으로 실패를 숨기지 않는다.
