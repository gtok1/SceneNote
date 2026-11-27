# 110. 출시 전 정리: 묶음 커밋·작업 기록 정리 실행 지시

작성일: 2026-11-27
대상 브랜치 기준: main (`2fe1470`) + 미커밋 docs/95~109 작업
선행 문서: [배포 전 범위·검증 보고서](predeploy_review_2026-11-26.md), [00 작성 패턴](00_codex_doc_pattern.md)

이 문서는 기능 명세가 아니라 저장소 정리 실행 지시다. 제품 코드의 동작은 바꾸지 않는다.

## 1. 문제 정의

2026-11-27 방향 점검에서 확인한 정리 거리다.

| ID | 현재 상태 | 왜 문제인가 |
|----|-----------|-------------|
| F-1 | 마지막 커밋 `2fe1470`(11-22) 이후 docs/95~109 구현이 모두 커밋되지 않았다. 규모는 다음과 같다. 추적 파일 78개(+2,186/−715줄), 새 코드·테스트 약 3,100줄, QA 스크립트 14개, 명세 15개. 지금은 `npm test` 2,124/2,124·typecheck·lint가 통과한다. | 통과하는 상태를 저장한 지점이 없다. 되돌리기·리뷰·배포 범위 선택이 어렵다. 작업이 쌓일수록 여러 명세가 같은 파일에 더 섞인다(배포 전 보고서의 "혼합 hunk"). |
| F-2 | `docs/development_next_steps.md`에서 docs/104~109 기록 7절(2988행~끝)이 참고용 고정 절("Supabase 프로젝트 연결 순서"~"QA 체크리스트") 아래에 붙었다. 다른 기록은 모두 맨 위부터 최신순이다. | 작업을 재개할 때 맨 위만 보면 최신 작업이 빠진다. 날짜가 있는 제목 80개 중 순서가 어긋난 곳은 이 한 곳뿐이다. |
| F-3 | 문서 목차 상태 칸 5행(95·96·97·98·105)이 가짜 데이터 브라우저 확인을 "검증 완료"로 적는다. | 실제 화면·실기기 확인과 구분되지 않는다. 이 프로젝트는 실제 화면을 본 뒤에만 "검증 완료"를 쓴다. |
| F-4 | `docs/08_frontend_architecture.md`의 `byEpisode` 예제 4곳(386·437·1767·1907행)이 2인자다. 실제는 `byEpisode(userId, contentId, episodeId)`다(`src/lib/query.ts:67-68`, docs/97). | 예제대로 쓰면 회차 핀 캐시 키가 작품 범위를 잃는다. docs/97이 고친 결함이 다시 생긴다. |
| F-5 | `.codex-attachments/`(내용 미확인 폴더 2개)가 미추적으로 남아 있고 `.gitignore`에 없다. | `git add -A` 한 번에 개인 첨부가 커밋될 수 있다. |
| F-6 | 배포·실기기·운영 DB 확인처럼 사람이 할 일이 명세 15개의 13장과 보고서에 흩어져 있다. | 무엇을 해야 출시되는지 한 곳에서 보이지 않는다. |

## 2. 근본 원인

- F-1: 명세마다 "커밋하지 않음"으로 끝났고, 통과한 상태를 묶어 저장하는 단계가 없었다.
- F-2: 00 작성 패턴은 목차 등록만 정하고, 작업 기록을 어디에 추가할지는 정하지 않는다(`docs/00_codex_doc_pattern.md:27-29`). 그래서 일부 작업이 파일 끝에 덧붙였다.
- F-3: 상태 칸 용어가 정의돼 있지 않다(`docs/README.md:17-22`).
- F-4: docs/97은 코드와 테스트만 고쳤다. docs/08 예제는 배포 전 보고서에 "남긴 항목"으로만 적혔다.
- F-5: Codex 앱이 만든 첨부 폴더를 무시 목록에 넣지 않았다.
- F-6: 사람 작업을 모으는 절이 없다.

## 3. 확인 방법

- F-1: `git status --short | wc -l`, `git diff --shortstat HEAD`.
- F-2: 날짜가 있는 `## ` 제목을 위에서 아래로 읽으면, 2822행(2026-05-02) 다음 2988행(2026-11-27)에서 날짜가 커진다.
- F-3: `docs/README.md`의 표 행 중 "합성"과 "검증 완료"를 함께 가진 행 5개.
- F-4: `grep -n "byEpisode" docs/08_frontend_architecture.md`.
- F-5: `grep -n "codex" .gitignore` 결과 없음.
- 커밋을 막을 공백: 지금 `scripts/qa/mobileIntegratedJourney.cjs` 끝에 빈 줄이 있다. 커밋 훅의 `git diff --cached --check`(`.githooks/scenenote-staged-guard.py`)가 이 파일의 커밋을 막는다.

## 4. 설계 결정

### D-1. 지금 작업트리를 내용 그대로 저장한다 (최우선)
- 커밋 전에 두 가지만 한다.
  - `.gitignore`에 `.codex-attachments/`를 더한다.
  - 커밋 훅을 막는 공백(줄 끝 공백, 파일 끝 빈 줄)만 지운다.
- 그다음 작업트리의 트리 해시 S를 기록한다(6.1).
- 묶음 커밋 C1~C5의 마지막 트리는 S와 같아야 한다. 제품 코드·테스트·명세의 내용은 고치지 않는다.
- 첨부 폴더는 열거나 지우지 않는다.

### D-2. 파일 단위 묶음, 각 커밋은 단독으로 검사를 통과한다
- 한 파일 안의 변경 덩어리(hunk)는 나누지 않는다(`git add -p` 금지). 여러 명세가 섞인 파일은 그 파일이 속한 묶음에 통째로 넣는다.
- 코드·테스트·`package.json`이 바뀌는 커밋은 임시 worktree에서 test·typecheck·lint를 통과해야 한다(6.3 게이트).
- 실패하면 코드를 고치지 않는다. 그 묶음을 다음 코드 묶음과 합친다.
- 로컬 커밋까지만 한다.

### D-3. 작업 기록은 맨 위 최신순이다
- docs/104~109 기록 7절을 내용 그대로 맨 위로 옮긴다.
  - 위치: 소개 문단 바로 아래, "## 배포 전 통합 검증·변경 범위 정리 (⑮, 2026-11-26 KST)" 위
  - 순서: 109 → 108 → "성공 저장 핀의 일시적 상세 조회 실패 후속(106·107)" → 107 → 106 → 105 → 104
- 00 작성 패턴의 "필수 후속 작업"에 이 규칙을 적고, `npm test`의 문서 순서 검사(T-1)로 지킨다.

### D-4. 상태 칸 용어를 정한다
- `docs/README.md`의 "요구사항과 설계 문서" 표 위에 용어 한 줄을 둔다(6.5).
- F-3의 5행은 "검증 완료"를 "확인"으로만 바꾼다. 다른 글자와 다른 행은 바꾸지 않는다.

### D-5. docs/08 예제를 실제 3인자 키에 맞춘다
4곳만 고친다(6.5). 설명 문장과 다른 예제는 그대로 둔다.

### D-6. 사람이 할 일을 한 곳에 모은다
- 이번 작업 기록 절에 8장 "출시 전 사람이 할 일"을 그대로 넣는다.
- 다른 명세의 13장 문장은 옮기거나 지우지 않는다.

## 5. 기각한 대안

| 대안 | 기각 이유 |
|------|-----------|
| 한 커밋에 전부 | 테스트 실행기·지침·제품·문서가 섞여 되돌리기와 리뷰가 어렵다 |
| 명세별 커밋(hunk 단위로 나누기) | `library.tsx` 등 혼합 파일을 손으로 나누면 중간 커밋이 검증되지 않은 조합이 된다(배포 전 보고서) |
| 기록을 날짜별 새 파일로 분리 | 다른 문서의 링크와 `rg`로 찾는 방식이 깨진다 |
| `.codex-attachments/` 삭제 | 내용·소유를 모른다. 무시 목록이면 충분하다 |
| push까지 진행 | 사람이 커밋 묶음을 확인한 뒤 결정할 일이다(12장) |

## 6. 계약

### 6.1 시작 스냅샷 (STEP 1 직후)

```sh
SNAP_INDEX="$(mktemp -u)"
GIT_INDEX_FILE="$SNAP_INDEX" git read-tree HEAD
GIT_INDEX_FILE="$SNAP_INDEX" git add -A
GIT_INDEX_FILE="$SNAP_INDEX" git diff --cached --check   # 출력 0줄이어야 한다
S="$(GIT_INDEX_FILE="$SNAP_INDEX" git write-tree)"
rm -f "$SNAP_INDEX"
```

- `git add -A`는 `.gitignore`를 따른다. 그래서 `.codex-attachments/`는 들어가지 않는다.
- `--check` 출력이 있으면 STEP 1로 돌아가 공백만 고친다.
- S와 `git status --short` 원문을 보고에 남긴다.

### 6.2 묶음 (경로 규칙, 이 순서로)

| 커밋 | 경로 | 제목 예시 | 게이트 |
|------|------|-----------|--------|
| C1 | `package.json`, `scripts/run-tests.cjs`, `scripts/testDiscovery.test.ts` | `test: discover nested test files` | 필요 |
| C2 | `.gitignore`, `AGENTS.md`, `CLAUDE.md`, `.agents/**`, `.claude/**`, `.codex/**`, `.githooks/**` | `chore: update agent guidance and ignore codex attachments` | 불필요 |
| C3a | `app/(auth)/forgot-password.tsx`, `app/(auth)/reset-password.tsx`, `app/(auth)/sign-in.tsx`, `app/(auth)/sign-up.tsx`, `src/hooks/useAuthFormSubmit.ts`, `src/hooks/useAuthFormSubmit.test.ts` | 변경을 읽고 작성 | 필요. 실패하면 C3에 합친다 |
| C3 | 나머지 `app/**`, `src/**`, C1·C4 밖의 `scripts/**` | `feat: improve watch records, pin recovery, and list return` | 필요 |
| C4 | `scripts/qa/**` | `test: add headless QA journeys` | 불필요. `npm test`는 `.test.ts`만 찾는다(`scripts/run-tests.cjs:12-15`) |
| C5 | `docs/**`, `README.md` | `docs: add specs 95-110 and predeploy review` | 불필요 |

- 위 경로 밖의 변경이 있으면 커밋하지 말고 멈추고 보고한다. 예: `supabase/**`, `app.config.ts`, `package-lock.json`, `vercel.json`, `.env*`. 배포 전 보고서 기준으로 DB·Edge·설정 변경은 없어야 한다.
- C1 게이트가 실패하면 C1을 C3에 합친다. 이때 순서는 C2 → C3a → C3(+C1)이다.
- 제목은 저장소 형식(`type: 영어 요약`, 한 줄)을 따른다. 본문에 관련 명세 번호를 적어도 된다.
- 커밋 훅을 건너뛰지 않는다.

### 6.3 커밋 게이트

```sh
W="$(mktemp -d)/wt"
git worktree add --detach "$W" <커밋>
ln -s "$PWD/node_modules" "$W/node_modules"
cp expo-env.d.ts "$W/" 2>/dev/null || true
mkdir -p "$W/.expo" && cp -R .expo/types "$W/.expo/" 2>/dev/null || true
(cd "$W" && python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint)
git worktree remove --force "$W"
```

- worktree는 저장소 밖 임시 폴더에 만든다. 저장소 안에 두면 typecheck(`tsconfig.json`의 `**/*.ts`)가 그 파일까지 읽는다.
- `expo-env.d.ts`와 `.expo/types`는 무시 대상 생성 파일이라 복사한다.
- 통과 기준: 세 검사 종료 0, 실패·skip 0. 기존 `EpisodeProgressCard` exhaustive-deps 경고 1개는 허용한다.

### 6.4 C5 직후 확인

- `git rev-parse HEAD^{tree}`가 S와 같다.
- `git status --short`가 비어 있다(무시 대상 제외).

### 6.5 정리 커밋 C6 (`docs: reorder work log and clarify status labels`)

1. **작업 기록 이동(D-3)**:
   - "## 탐색 복귀와 검색 전 목록 위치 (docs/104, 2026-11-27)"부터 파일 끝까지 7절을 D-3 순서로 맨 위에 옮긴다.
   - 각 절의 제목과 본문은 한 글자도 바꾸지 않는다. 절 사이 빈 줄 개수만 다른 절과 맞춘다.
2. **이번 작업 기록 추가**: "## 출시 전 정리·묶음 커밋 (docs/110, 2026-11-27)" 절을 맨 위(109 위)에 추가한다. 내용은 8장을 따른다.
3. **`docs/README.md`**:
   - 19행 문단과 21행 표 머리 사이에 다음 한 줄을 넣는다(앞뒤 빈 줄).
     `상태 칸 용어: **코드 검사 통과**(npm test·typecheck·lint) · **합성 웹 확인**(가짜 데이터로 브라우저 확인) · **실제 화면 확인**(실제 계정으로 웹·기기 확인) · **운영 반영**(배포 완료). 합성 데이터 확인에는 "검증 완료"를 쓰지 않는다.`
   - 95·96·97·98·105행 상태 칸의 "검증 완료"를 "확인"으로 바꾼다.
   - 110행 상태 칸을 결과로 바꾼다. 예: "로컬 커밋 C1~C6 완료, push·배포 전".
4. **`docs/08_frontend_architecture.md` 4곳**:

   | 행 | 지금 | 바꾼 뒤 |
   |----|------|---------|
   | 386-387 | `byEpisode: (userId: string, episodeId: string) =>` / `['pins', userId, 'episode', episodeId] as const,` | `byEpisode: (userId: string, contentId: string, episodeId: string) =>` / `['pins', userId, 'episode', contentId, episodeId] as const,` |
   | 437 | `queryKeys.pins.byEpisode(userId, episodeId)` | `queryKeys.pins.byEpisode(userId, contentId, episodeId)` |
   | 1767 | `queryKeys.pins.byEpisode(userId, episodeId)` | `queryKeys.pins.byEpisode(userId, contentId, episodeId)` |
   | 1907 | `queryKeys.pins.byEpisode(userId, pin.episode_id)` | `queryKeys.pins.byEpisode(userId, pin.content_id, pin.episode_id)` |

   437·1767의 예제 함수는 이미 `contentId`를 인자로 받는다.
5. **`docs/00_codex_doc_pattern.md` 29행 다음에 두 문단 추가**:
   - `작업 기록은 [development_next_steps](development_next_steps.md)의 소개 문단 바로 아래에 최신 날짜가 위로 오게 추가한다. 참고용 고정 절(Supabase 연결 순서·QA 체크리스트 등) 아래에 덧붙이지 않는다. \`npm test\`의 문서 순서 검사가 이를 확인한다.`
   - `목차 상태 칸은 [문서 목차](README.md#요구사항과-설계-문서)의 상태 용어를 쓴다. 실행 장부(후보 ID·SHA·임시 경로 목록)는 기록 본문에 길게 쓰지 않고 증거 폴더 경로 한 줄로 남긴다.`
6. **새 테스트** `scripts/docsMaintenanceGuard.test.ts`(10장).

## 7. 데이터 모델 / SQL

해당 없음. DB·Edge Function·앱 설정을 바꾸지 않는다.

## 8. 작업 기록에 넣을 내용

이번 기록 절에는 다음을 넣는다.
- 시작 HEAD와 `git status` 항목 수
- 스냅샷 S와 C5 트리의 일치 여부
- 커밋 표(해시·제목·파일 수·게이트 결과·합친 묶음)
- C6 변경 요약
- `npm test` 전후 개수
- 아래 목록. 목록은 그대로 넣는다.

**출시 전 사람이 할 일**
1. **출시 경로 결정.**
   - 앱이면 EAS를 설정하고 내부 테스트 빌드(TestFlight·Play 내부 테스트)를 만든다.
   - 웹이면 Vercel을 연결하고 정식 주소를 정한다.
   - 정식 HTTPS 주소를 `app.config.ts`의 `publicWebOrigin`에 넣으면 앱 공유 버튼이 다시 나타난다(docs/90).
   - 저장소에는 `eas.json`, EAS projectId, Vercel 연결이 없다.
2. **Edge Function 재배포.**
   - 2026-11-27 `npm run edge:drift` 기준으로 16개 모두 운영보다 코드가 새롭다. 최근 배포는 2026-11-16이다.
   - `delete-account`는 한 번도 배포되지 않아 회원 탈퇴가 실패한다. 앱 안 계정 삭제는 앱스토어·플레이 심사 요건이다.
   - 배포 뒤 공유 링크의 스포일러 가림(docs/91)을 비로그인 창에서 확인한다.
3. **실기기 확인.**
   - 이 Mac에는 Xcode가 없다(Command Line Tools만). 11-26 기록 기준으로 연결된 Android 기기도 없다.
   - Android 폰의 Expo Go나 Xcode 설치 뒤, docs/95~109의 "실기기 미확인" 항목을 한 번에 확인한다. 대상은 키보드, 안전 영역, 큰 글자, 핀 저장 흐름이다.
   - 핀 초안 복구(docs/105)는 웹 전용이다.
4. **운영 DB 확인(대시보드, 읽기만).**
   - `library_shares`의 `library_shares_delete_own`·`library_shares_select_own` 정책(docs/90)
   - `reviews.is_spoiler` 컬럼(docs/91)
5. **데이터 정리 여부 결정.**
   - 방영일과 같은 날짜로 저장된 본 시기(docs/92 D-5)
   - `#`가 붙은 기존 태그(docs/94)
6. **다음 작업 제안.** 출시 경로가 정해질 때까지 새 개선 명세를 늘리지 않는다. 그 뒤에는 실제 사용에서 겪은 불편만 고른다.

## 9. 엣지 케이스

| # | 상황 | 기대 동작 |
|---|------|-----------|
| E-1 | 시작할 때 `git status`가 이 명세 작성 시점(126항목)과 다름 | 6.2 경로 규칙대로 분류한다. 규칙 밖 경로가 있으면 멈추고 보고한다 |
| E-2 | C1 게이트 실패 | C1을 C3에 합친다(코드 수정 금지) |
| E-3 | C3a 게이트 실패 | C3a를 C3에 합친다 |
| E-4 | C3 게이트 실패 | 예상 밖이다(지금 작업트리는 통과). 추가 커밋을 멈추고, 지금까지의 커밋과 실패 출력을 보고한다. 작업트리 파일과 커밋은 그대로 둔다 |
| E-5 | 6.1의 `--check`에 공백 오류가 여러 파일에서 나옴 | 줄 끝 공백·파일 끝 빈 줄만 고친다. 고친 파일과 줄을 보고한다 |
| E-6 | `.codex-attachments/` 밖에 미추적 대용량·바이너리 파일이 있음 | 커밋하지 말고 멈추고 보고한다 |
| E-7 | 이동할 기록 절이 7개가 아님(그 사이 새 기록 추가) | 같은 규칙(날짜 내림차순)으로 옮기고 보고한다. T-1이 통과해야 한다 |
| E-8 | 작업 중 다른 세션이 파일을 바꿔 C5 트리가 S와 다름 | 멈추고 차이 경로를 보고한다 |
| E-9 | `.expo/types`나 `expo-env.d.ts`가 없음 | 복사 없이 게이트를 실행한다. typecheck가 실패하면 보고한다 |

## 10. 테스트 표

새 파일 `scripts/docsMaintenanceGuard.test.ts`를 만든다. `node:test`, `node:assert/strict`, `node:fs`, `node:path`만 쓴다.

| ID | 이름 | 내용 | C6 수정 전 |
|----|------|------|-------------|
| T-1 | `110 T-1: work log records stay newest first` | `docs/development_next_steps.md`에서 날짜(`YYYY-MM-DD`, 제목의 첫 번째 날짜)가 있는 `## ` 제목을 위에서 아래로 읽으면 날짜가 커지지 않는다(같은 날짜는 허용). 첫 번째 `## ` 제목의 날짜가 파일 안의 가장 최근 날짜와 같다 | 실패(2988행) |
| T-2 | `110 T-2: index status cells do not call synthetic checks complete` | `docs/README.md`에서 `| [`로 시작하는 표 행 중 "합성"과 "검증 완료"를 함께 가진 행이 0개다. 6.5-3의 용어 문장이 있다 | 실패(5행) |
| T-3 | `110 T-3: architecture examples use the scoped episode pin key` | docs/08에 다음이 없다: `byEpisode: (userId: string, episodeId: string)`, `pins.byEpisode(userId, episodeId)`, `pins.byEpisode(userId, pin.episode_id)`. 다음이 있다: `byEpisode: (userId: string, contentId: string, episodeId: string)`, `['pins', userId, 'episode', contentId, episodeId]` | 실패 |
| T-4 | `110 T-4: codex attachments are ignored` | `.gitignore`에 `.codex-attachments/` 줄이 있다 | 통과(STEP 1에서 이미 추가. 실패 확인 대상 아님) |
| T-5 | `110 T-5: the doc pattern says where work records go` | `docs/00_codex_doc_pattern.md`에 "소개 문단 바로 아래에 최신 날짜가 위로 오게 추가한다"가 있다 | 실패 |
| 보존 | 기존 전체 | 시작 기준선(예상 2,124개)이 그대로 통과한다 | 통과 |

## 11. 변경 파일 목록

| 파일 | 변경 | 커밋 |
|------|------|------|
| `.gitignore` | `.codex-attachments/` 한 줄 | C2 |
| `scripts/qa/mobileIntegratedJourney.cjs` | 파일 끝 빈 줄만 삭제 | C4 |
| 그 밖의 기존 미커밋 변경 | 내용 변경 없이 커밋만 | C1~C5 |
| `docs/development_next_steps.md` | 7절 이동, 이번 기록 추가 | C6 |
| `docs/README.md` | 용어 한 줄, 5행 상태 칸, 110행 상태 | C6 |
| `docs/08_frontend_architecture.md` | `byEpisode` 예제 4곳 | C6 |
| `docs/00_codex_doc_pattern.md` | 두 문단 추가 | C6 |
| `scripts/docsMaintenanceGuard.test.ts` | 신규 T-1~T-5 | C6 |

## 12. 범위 밖

- push, 태그, PR, 배포(Edge·웹·앱), 운영 DB 조회·쓰기
- 제품 코드·테스트 내용 수정, 린트 경고 정리, 리팩터링
- 다른 명세 13장의 문장 수정·이동, 기존 기록 본문 수정
- `.codex-attachments/` 열기·삭제
- 출시 경로 결정(사람이 한다, 8장)

## 13. 확실하지 않음 — 실행하며 확인

- C1(테스트 실행기)만 먼저 넣은 트리가 통과하는지. 새 실행기는 하위 폴더의 테스트까지 찾는다(`scripts/run-tests.cjs:12-15`). HEAD 코드에서 그 테스트가 통과하는지는 확인하지 않았다. 게이트가 판정한다(E-2).
- C3a(인증)만 먼저 넣은 트리가 통과하는지. 인증 화면이 C3의 공통 컴포넌트 변경에 기대면 실패할 수 있다(E-3).
- C2의 `.agents` 변경이 지침만 바꾸는지. 배포 전 보고서는 이를 "운영 지침 최적화"로 분류했다.

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase 감상 기록 앱) 리포의 저장소 정리 담당이다.
- 마지막 커밋 `2fe1470` 이후 쌓인 미커밋 작업(docs/95~109)을 **내용 변경 없이** 파일 단위 묶음 커밋으로 저장한다.
- 각 코드 커밋은 단독으로 test·typecheck·lint를 통과해야 한다.
- 그다음 작업 기록 순서, 목차 상태 용어, docs/08 예제를 정리한다.
- 로컬 커밋까지가 범위다. 정리 작업이며 제품 동작을 바꾸지 않는다.

| ID | 정리 대상 |
|----|-----------|
| F-1 | 2,124개 테스트가 통과하는 미커밋 작업이 저장되지 않음 |
| F-2 | 작업 기록 docs/104~109 7절이 파일 끝에 붙음 |
| F-3 | 목차 5행이 합성 확인을 "검증 완료"로 표기 |
| F-4 | docs/08 `byEpisode` 예제 4곳이 옛 2인자 |
| F-5 | `.codex-attachments/`가 무시 목록에 없음 |
| F-6 | 사람이 할 일이 흩어져 있음 |

# READ FIRST
1. `docs/110_release_prep_cleanup_spec.md` — 이 문서. D-1~D-6, 6장 계약(스냅샷·묶음·게이트·정리 내용), 8장 기록 내용, 9장 E-1~E-9, 10장 테스트 표.
2. `docs/predeploy_review_2026-11-26.md` — 혼합 파일과 묶음 근거.
3. `AGENTS.md` — 공통 규칙. 테스트 파일에서 React Native·expo·Supabase 모듈을 import하지 않는다.
4. `.githooks/scenenote-staged-guard.py`, `scripts/run-tests.cjs` — 커밋 훅과 테스트 발견 범위.

# 시작 상태 (반드시 유지)
- HEAD `2fe1470`. `npm test` 2,124/2,124, typecheck·lint 통과(기존 경고 1개). 시작할 때 실제 값을 다시 기록한다.
- 미커밋 변경의 내용은 모두 보존한다(D-1).

# 바꾸면 안 되는 설계 결정
- **D-1 (최우선).** C1~C5의 마지막 트리는 STEP 2의 스냅샷 S와 같아야 한다. 허용되는 수정은 `.gitignore` 한 줄과 커밋 훅을 막는 공백뿐이다. 어기면 검증된 작업트리와 다른 것을 저장하게 된다.
- **D-2.** 파일 단위로만 나눈다(`git add -p` 금지). 코드 커밋은 6.3 게이트를 통과해야 한다. 실패하면 코드를 고치지 말고 다음 코드 묶음과 합친다.
- **D-3~D-5.** 기록은 맨 위 최신순, 상태 용어 한 줄과 5행 "확인", docs/08은 4곳만 고친다. 다른 문장은 바꾸지 않는다.
- **D-6.** 8장 "출시 전 사람이 할 일"을 그대로 넣는다.

# STEP 0 — 시작 기록
- HEAD와 `git status --short` 원문을 기록한다.
- 다음으로 기준선을 기록한다. `python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`
- `.codex-attachments/` 안은 열지 않는다.

# STEP 1 — 무시 목록과 공백
- `.gitignore` 끝에 `.codex-attachments/`를 한 줄 추가한다.
- 6.1의 임시 인덱스로 `git diff --cached --check`를 실행한다. 나온 곳의 공백만 고친다(예상: `scripts/qa/mobileIntegratedJourney.cjs` 끝 빈 줄).

# STEP 2 — 스냅샷
6.1대로 S를 기록한다. `--check` 출력은 0줄이어야 한다.

# STEP 3 — 묶음 커밋 C1~C5
- 6.2 순서와 경로 규칙대로 커밋한다.
- C1·C3a·C3 직후마다 6.3 게이트를 실행한다. 실패 처리는 9장 E-2~E-4를 따른다.
- C5 뒤에 6.4를 확인한다. S와 다르면 멈추고 보고한다(E-8).

# STEP 4 — 실패하는 테스트부터
- `scripts/docsMaintenanceGuard.test.ts`에 10장 T-1~T-5를 쓴다.
- 전체 테스트를 실행해 T-1·T-2·T-3·T-5가 실패하고 T-4가 통과하는 것을 눈으로 확인한다.
- 다르게 나오면 멈추고 보고한다.

# STEP 5 — 문서 정리와 C6
- 6.5의 1~5를 적용한다.
- 기록 이동 뒤 확인: 이동 전후로 기존 줄을 정렬한 해시가 같아야 한다(새 docs/110 기록 줄 제외).
- 전체 검사를 통과한 뒤 C6으로 커밋하고 6.3 게이트를 실행한다.

# STEP 6 — 최종 확인
- `git log --oneline 2fe1470..HEAD`를 확인한다.
- `git status --short`가 비어 있어야 한다(무시 대상 제외).
- 검증 명령 세 개가 통과해야 한다.

# 엣지 케이스 (전부 처리, 9장)
9장 표 E-1~E-9 전부.

# 검증 명령
순서대로 전부 통과해야 한다.
```
npm test
npm run typecheck
npm run lint
```
`npm test`는 기존 테스트가 하나도 깨지지 않아야 한다(기준선: STEP 0 값, 예상 2,124개 + C6 신규 5개). Node 24는 `scenenote-verify`의 `--node-bin` 방식을 쓴다.

# DEFINITION OF DONE
- [ ] C5 트리 = 스냅샷 S이고, 그 사이 내용 변경은 `.gitignore` 한 줄과 공백뿐이다.
- [ ] C1·C3a·C3·C6(합쳐졌으면 합친 커밋)이 각각 임시 worktree에서 test·typecheck·lint를 통과했다.
- [ ] T-1·T-2·T-3·T-5가 C6 수정 전에 실패하는 것을 확인했고, 수정 후 T-1~T-5가 모두 통과한다.
- [ ] 기존 테스트 개수가 줄지 않았고, 기존 assertion을 바꾸지 않았다.
- [ ] `git status --short`가 비어 있고(무시 대상 제외), push·배포를 하지 않았다.
- [ ] 작업 기록 맨 위에 docs/110 절과 8장 목록이 있다.

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
.gitignore
scripts/qa/mobileIntegratedJourney.cjs   (파일 끝 빈 줄만)
scripts/docsMaintenanceGuard.test.ts
docs/development_next_steps.md
docs/README.md
docs/08_frontend_architecture.md
docs/00_codex_doc_pattern.md
```
STEP 1에서 `--check`가 다른 파일의 공백을 가리키면 그 공백만 추가로 고친다(E-5). 나머지 미커밋 파일은 내용 변경 없이 커밋만 한다.

# 보고 항목
1. 시작 상태(HEAD, `git status` 항목 수, `npm test` 기준선)
2. STEP 1에서 고친 공백(파일·줄)
3. 스냅샷 S와 C5 트리 일치 결과
4. 커밋 표(해시·제목·파일 수·게이트 결과·합친 묶음)
5. STEP 4 실패 테스트의 실제 출력
6. 최종 `npm test`·typecheck·lint 결과(before / after)
7. 9장 엣지 케이스 중 실제로 생긴 것
8. D-1~D-6 중 문제라고 본 항목(바꾸지 말고 보고만)
9. 사람이 할 일(8장 목록 + 새로 발견한 것)

# 금지사항
- 배포 명령(`npx supabase functions deploy`, vercel, EAS 등)을 실행하지 않는다. 배포는 사람이 한다.
- push·태그·PR을 만들지 않는다. 로컬 커밋까지가 이번 범위다.
- 기존 커밋(`2fe1470`과 그 이전)을 고치지 않는다(amend·rebase 금지). `git reset --hard`, `git clean`, `git checkout -- .`처럼 작업트리를 지우는 명령을 쓰지 않는다.
- 커밋 훅을 건너뛰지 않는다(`--no-verify` 금지). `git add -p`로 파일을 나누지 않는다.
- DB 마이그레이션·Edge Function·앱 설정 파일을 만들거나 바꾸지 않는다.
- 테스트 표의 행을 임의로 줄이지 않는다. **테스트를 통과시키려고 assertion을 완화하지 않는다.**
- 제품 코드 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 의존성을 추가·변경하지 않는다.
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다.
- `.codex-attachments/`를 열거나 지우거나 커밋하지 않는다.
