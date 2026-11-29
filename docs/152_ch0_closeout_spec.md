# 152. CH0 마무리 — 남은 변경 커밋·직접 등록 숨김·계획 외 연쇄 차단

작성일: 2026-11-29
챕터: CH0 · 계획: CH0-3 · 계기: 사람 요청 "바로 잡을 명세서 작성해줘"(117 결정: "진입 버튼 숨김")
대상 브랜치 기준: main (`8f46b7d`) + 미커밋 27항목(이 명세 포함)
선행 문서: [00 작업 방향 가이드](00_work_chapters.md), [129 챕터 운영 도입](129_chapter_workflow_adoption_spec.md), [110 묶음 커밋·게이트](110_release_prep_cleanup_spec.md) 6.1·6.3, [117 직접 등록](117_private_manual_content_registration_spec.md), [00 UI 스타일 규칙](00_ui_style_rules.md)

> **취소(2026-11-29). 이 문서를 실행하지 않는다.**
> - 사람 지시와 어긋났다. 커밋은 사람이 하고, 개선은 승인 없이 진행한다.
> - 이미 실행된 커밋 중 R1~R7(남은 변경 커밋, 117 진입 숨김)은 유지한다.
> - R8(가이드·AGENTS·작성 패턴·검사 정정)은 [153](153_implementation_convergence_fixes_spec.md)에서 되돌린다.
> - 아래 본문은 기록으로만 남긴다.

이 문서는 작업 방식 정정과 CH0 마무리 실행 지시다. 제품 동작 변경은 D-2(직접 등록 진입 숨김) 하나뿐이다.

## 1. 문제 정의

| ID | 증상 | 근거 |
|----|------|------|
| F-1 | 129 도입(2026-11-28 11:38) 뒤에도 계획 외 명세 21건(131~151)이 CH0 계획 표에 "이번 1건 예외"로 들어갔다. 계획 표는 23행(상한 5)이고, 그중 21행이 스스로 "CH0 종료 조건과 독립"이라고 적었다. 그동안 CH0은 2/4에서 움직이지 않았다 | 가이드 10장 |
| F-2 | 미커밋 변경이 26항목으로 다시 쌓였다. 151은 가이드에 "완료"로 적혔지만 커밋이 없다. CH0 종료 조건 1을 채울 수 없다 | `git status --short` |
| F-3 | 결정이 없던 117 직접 등록이 화면에 노출돼 있다: 라이브러리 탭의 "직접 등록 작품", 검색 결과 머리의 "원하는 작품이 없나요? 직접 등록". 이 기능의 테이블은 운영 DB에 적용되기 전이라, 그대로 출시하면 이 화면이 동작하지 않는다 | `app/(tabs)/library.tsx:525-529`, `app/search.tsx:935-939`, 가이드 9장 CH1 조건 4 |
| F-4 | 가이드가 12.8KB에서 32.6KB로 커졌다. 10장(10,639자·96줄)에 승인 범위 문단 21개와 숫자를 나열한 상태 칸(최대 95자)이 쌓여, 방향을 잡는 문서가 읽히지 않는다 | 가이드 10장 |
| F-5 | 같은 원인(늦은 응답 귀속, 조회 실패와 빈 결과 구분, 복귀 위치·초점)을 화면마다 따로 고쳤다. 응답 유효 검사가 10개 파일에 서로 다른 모양으로 있다. 같은 화면을 다시 고친 경우도 있다(검색 3회, 배우 상세·작품 상세·홈·프로필 각 2회) | 커밋 `ad3b3f4`~`8f46b7d` |

## 2. 근본 원인

1. **가이드 3장의 "사람 요청" 경로에 끝이 없다.** 종료 조건 밖 요청은 "백로그에 적고 보고"인데, 계획 표에 예외 행을 더하는 것을 막는 문장이 없다. 129 T-3은 "진행 중" 챕터 수만 세고, 계획 행 수와 상태 칸 길이는 세지 않는다.
2. **승인 기록에 원문이 없다.** "최신 직접 지정·명시 승인"이라고만 남아, 무엇을 승인했는지 사람이 대조할 수 없다. 작성 패턴 체크리스트의 "(아니면 사람 승인을 받았다)"가 예외의 근거로 쓰였다(`docs/00_codex_doc_pattern.md:263`).
3. **커밋 확인 규칙이 없다.** 4장-6은 "명세가 끝나면 커밋"만 말한다. 커밋 전에 "완료"로 적지 말라는 규칙과, 실행을 끝낼 때 `git status`를 확인하는 규칙이 없다. 129도 06~10시 작업의 남은 변경을 원본에 두고 처리 계획을 남기지 않았다.
4. **기록 길이 규칙(8장)이 작업 기록에만 걸려 있다.** 10장 표와 문단에는 한도가 없다.
5. **117 결정이 없었다.** 그래서 노출이 그대로 유지됐다.
6. **같은 원인을 모으는 자리가 없다.** 백로그에 공통화 항목이 없어서, 새 화면을 볼 때마다 같은 원인이 새 명세가 됐다.

## 3. 확인 방법 (수정 전 재현)

1. `grep -cE '^\| CH0-[0-9]+ ' docs/00_work_chapters.md` → 23.
2. `git status --short | wc -l` → 27(이 명세 포함).
3. `grep -n 'router.push("/library/manual' 'app/(tabs)/library.tsx' app/search.tsx` → 2줄. 라이브러리 쪽은 조건 없이, 검색 쪽은 `!isSimilarityMode` 조건만으로 렌더된다.
4. STEP 3에서 T-6·T-7·T-8·T-10이 실패한다.

## 4. 설계 결정

### D-1. 남은 변경은 내용 그대로 작업 묶음별로 커밋한다 (최우선)
- 6.2의 R1~R6 순서로 커밋한다. 내용을 고치거나 빼지 않는다. 예외는 공백 오류뿐이다(E-3).
- 되돌리지 않는다. stash나 별도 브랜치로 보관하지도 않는다. 커밋은 나중에 `git revert`로 되돌릴 수 있지만, 보관한 변경은 잊힌다.
- 117 관련 변경(R4)과 서버 검색 병합 변경(R1)도 그대로 커밋한다. 배포 전에는 운영에 영향이 없다. R1을 배포에 넣을지는 CH1 종료 조건 4에서 사람이 정한다.

### D-2. 직접 등록은 기능 스위치로 숨긴다 (사람 결정, 2026-11-29)
- `src/constants/features.ts`에 `MANUAL_CONTENT_ENABLED = false`를 추가한다.
- 스위치가 false일 때:
  - 라이브러리 탭의 "직접 등록 작품"과 검색 결과 머리의 "원하는 작품이 없나요? 직접 등록"을 렌더하지 않는다.
  - `/library/manual`, `/library/manual/new`, `/library/manual/[id]`는 `<Redirect href="/library" />`로 보낸다. 감싸는 방식은 기존 `app/settings/excluded-recommendations.tsx:198`과 같다.
  - 직접 등록 화면이 마운트되지 않으므로 `user_manual_contents` 조회나 직접 등록 RPC 요청이 생기지 않는다.
- 그대로 두는 것:
  - `ManualContentScreens`와 hook·service·util·테스트·QA
  - `app/_layout.tsx`의 Stack 등록과 `manualListReturnStore` 관찰
  - 마이그레이션 `supabase/migrations/20261127164747_user_manual_contents.sql`
  - 삭제하거나 고치지 않는다.
- 운영 DB 적용은 출시 조건이 아니다. 다음 `supabase db push` 때 빈 테이블로 함께 적용되더라도 화면에서는 쓰지 않는다.

### D-3. 계획 외 요청은 계획 표에 넣지 않는다
- 진행 중 챕터의 종료 조건 밖 요청은 사람 요청이어도 구현하지 않는다. 11장 백로그에 요청 원문과 함께 적고 보고한다.
- 사람이 그래도 지금 하라고 하면 6장의 "챕터 목표·종료 조건 변경"으로 다룬다.
  - 지금 챕터에 종료 조건을 더할지, 새 챕터를 열지 묻는다.
  - "이번 1건 예외" 행은 만들지 않는다.
- 예외는 출시 차단 결함(5장)뿐이다. 진행 중 챕터가 없으면 보고하고, 사람 확인을 받은 뒤 진행한다.
- `계기: 사람 요청` 뒤에는 요청 원문을 따옴표로 붙인다.

### D-4. 상한과 길이는 테스트로 고정한다
- T-6: 10장 계획 행은 5개 이하.
- T-7: 계획 표 상태 칸은 60자 이하.
- T-8: 10장 본문은 3,000자 이하.
- T-9: 152번 이후 명세에서 "사람 요청"에는 원문이 있다.
- 129 T-3은 "진행 중 챕터 최대 1개"로 바꾼다. 0개는 "다음 챕터를 열기 전 대기" 상태이고, 이때는 구현하지 않는다(새 3장-1).

### D-5. CH0을 닫고, 진행 중 챕터 없이 멈춘다
- R1~R8이 끝나면 CH0 종료 조건 4개가 모두 채워진다(6.5). 9장 CH0 상태를 "완료(2026-11-29)"로 바꾼다.
- CH1은 열지 않는다. 9장 CH1 상태는 "대기 — 열기 전 사람 결정: 출시 경로"다. 12장 "열기"는 사람이 경로와 목표를 확인한 뒤에 한다.
- 10장은 6.4의 "진행 중 챕터 없음" 본문으로 바꾼다. 131~151은 9장 "닫힌 챕터 요약"에 한 줄로만 남긴다.
- 각 명세 파일 머리에 적힌 `CH0-3`~`CH0-23`은 당시 기록이라 고치지 않는다.

### D-6. 같은 원인의 새 화면 사례는 백로그 "공통화 후보"에 모은다
- 늦은 응답 귀속, 조회 실패와 빈 결과 구분, 복귀 위치·초점의 새 화면 사례는 11장 "공통화 후보" 행에 화면 이름만 더한다.
- 출시 차단이 아니면 화면별 명세를 만들지 않는다.
- 공통 부품으로 묶는 리팩터링은 이번 범위가 아니다. CH2 실기기 결과를 본 뒤 사람이 정한다.

### D-7. 가이드 1~8장은 6.4에 적힌 문장만 바꾼다
- 바꾸는 곳: 3장 전체, 4장-6 문장 추가, 4장-7 머리 줄, 5장 표 한 행, 8장 두 줄.
- 9~11장은 6.4 본문으로 교체한다. 12장은 바꾸지 않는다.

## 5. 기각한 대안

| 대안 | 기각 이유 |
|------|----------|
| 131~151 되돌림 | 검사를 통과한 개선이고, 되돌림 자체가 새 작업이다 |
| 남은 변경을 stash·별도 브랜치에 보관 | CH0 조건 1을 형식으로만 채우고, 보관한 변경은 잊힌다 |
| 117 제거 | 사람 결정이 "진입 버튼 숨김"이다 |
| 계획 상한을 올리거나 예외를 허용하는 문장 추가 | 상한이 의미를 잃는다. F-1이 그 결과다 |
| 가이드 전면 재작성 | 1~8장 규칙은 맞았다. 빠진 것은 예외 차단·커밋 확인·검사다 |
| 공통 응답·복귀 부품 리팩터링을 지금 함 | 실기기 확인 전에 10곳을 바꾸면 회귀 위험만 커진다 |
| 검색 병합 서버 변경(R1) 되돌림 | 테스트가 있고, 배포 전에는 영향이 없다. 배포에 넣을지는 CH1에서 정한다 |
| CH1을 바로 "진행 중"으로 표시 | 12장은 사람 확인 뒤에 연다. 결정 없이 열면 다시 계획 없는 작업이 생긴다 |

## 6. 계약

### 6.1 시작 기록
- 기록할 것:
  - `git log --oneline -1`(기준 `8f46b7d`)
  - `git status --short` 원문(27항목)
  - 기준선 `verify.py --only test typecheck lint` 결과(현재 2,356 통과, 린트 경고 3)
- 27항목이 6.2 표의 경로와 정확히 같은지 대조한다. 다르면 E-2.
- docs/110 6.1 방법으로 작업트리 전체 스냅샷 S를 만든다. `git add -A`는 임시 인덱스에서만 쓴다.

### 6.2 남은 변경 묶음 커밋 R1~R6 (이 순서, 경로 그대로)

| 커밋 | 경로 | 제목 | 관련 |
|------|------|------|------|
| R1 | `supabase/functions/_shared/searchResultMerge.ts`, `supabase/functions/_shared/searchResultMerge.test.ts` | `fix: match numbered native anime seasons in search merge` | 87 후속 |
| R2 | `src/services/library.ts`, `src/utils/libraryProgress.ts`, `src/utils/libraryProgress.test.ts`, `scripts/qa/earlyAiringProgressJourney.cjs` | `fix: keep unknown episode totals unknown in progress reads` | 71 D-10 |
| R3 | `src/components/library/LibraryShareScreenContent.tsx`, `src/services/libraryShare.ts`, `src/utils/libraryShareErrors.ts`, `src/utils/libraryShareErrors.test.ts`, `scripts/qa/publicLibraryReadJourney.cjs` | `fix: separate shared library network failures from expiry` | 151 |
| R4 | `src/components/library/ManualContentScreens.tsx`, `src/utils/manualContent.ts`, `src/utils/manualContent.test.ts`, `scripts/qa/manualRegistrationValidationJourney.cjs` | `fix: link manual registration errors to their fields` | 130 |
| R5 | `scripts/qa/providerSeasonDetailJourney.cjs` | `test: add selected-season detail registration journey` | 116 T-8 |
| R6 | `docs/**` 전부: 신규 152·151·130, 수정 00_work_chapters·08·71·79·87·116·README·development_next_steps | `docs: record remaining CH0 work and add spec 152` | — |

- 커밋마다 그 경로만 스테이징한다(`git add -- <경로…>`). `git add -A`나 `git commit -a`를 쓰지 않는다.
- 커밋마다 docs/110 6.3 게이트를 실행한다.
  - 통과 기준: 세 검사 종료 0, 실패·skip 0.
  - 기존 린트 경고 3개는 허용한다: `EpisodeProgressCard`, `libraryShareSettingsJourney.cjs`, `profileNameJourney.cjs`. 새 경고는 보고한다.
- R6 직후 G-2를 확인한다: `git rev-parse HEAD^{tree}`가 S와 같고, `git status --short`가 비어 있다.

### 6.3 직접 등록 숨김 R7 (`chore: hide manual registration entry per 117 decision`)

`src/constants/features.ts` 끝에 추가:

```ts
/** docs/117·152 D-2: 직접 등록은 2026-11-29 사람 결정으로 숨긴다. 코드·마이그레이션은 보존하고 진입만 막는다. */
export const MANUAL_CONTENT_ENABLED = false;
```

`app/(tabs)/library.tsx`
- 2행 import에 `MANUAL_CONTENT_ENABLED`를 더한다.
- 525~529행의 "직접 등록 작품" `Pressable`을 `{MANUAL_CONTENT_ENABLED ? <Pressable …>…</Pressable> : null}`로 감싼다. 안쪽 속성과 문구는 그대로 둔다.

`app/search.tsx`
- 1행 import에 `MANUAL_CONTENT_ENABLED`를 더한다.
- 935행 `{!isSimilarityMode ? <Pressable accessibilityRole="button" accessibilityLabel="직접 등록"`의 조건을 `MANUAL_CONTENT_ENABLED && !isSimilarityMode`로 바꾼다.
- 같은 목록 머리의 `ProviderContentLookup`(116)은 그대로 둔다.

라우트 3개
- 기존 함수는 내부 함수로 두고, 기본 내보내기를 스위치 감싸기로 바꾼다. hook을 조건 분기 뒤에 부르지 않기 위해서다.

```tsx
// app/library/manual/index.tsx
import { Redirect } from "expo-router";
import { ManualContentListScreen } from "@/components/library/ManualContentScreens";
import { MANUAL_CONTENT_ENABLED } from "@/constants/features";
import { useAuthStore } from "@/stores/authStore";

function ManualLibraryRoute() {
  const owner = useAuthStore(state => state.user?.id);
  return owner ? <ManualContentListScreen key={owner} owner={owner} /> : null;
}

/** docs/152 D-2: 숨긴 동안 주소로 들어와도 라이브러리로 보낸다. */
export default function ManualLibraryGate() {
  return MANUAL_CONTENT_ENABLED ? <ManualLibraryRoute /> : <Redirect href="/library" />;
}
```

- `new.tsx`(`NewManualContentRoute`)와 `[id].tsx`(`ManualContentDetailRoute`)도 같은 모양으로 바꾼다. `[id].tsx`는 기존 `expo-router` import에 `Redirect`를 더한다.
- R7에는 위 6개 파일과 `scripts/manualContentGate.test.ts`(T-10)만 넣고 게이트를 실행한다.

### 6.4 가이드·연결 정정 R8 (`docs: close CH0 and stop unplanned chapter exceptions`)

**`AGENTS.md` 시작 2번** — 문장 교체

- 전: `2. [작업 방향 가이드](docs/00_work_chapters.md)에서 진행 중 챕터의 종료 조건과 계획 명세를 확인하고, 요청이 그 범위에 들어가는지 먼저 판단한다. 범위 밖이면 백로그에 적고 보고한다. 스스로 다음 작업을 고를 때는 계획 명세에서만 고른다.`
- 후: `2. [작업 방향 가이드](docs/00_work_chapters.md)에서 진행 중 챕터의 종료 조건과 계획 명세를 확인하고, 요청이 그 범위에 들어가는지 먼저 판단한다. 범위 밖이면 사람 요청이어도 구현하지 않고 백로그에 적고 보고한다("이번 1건 예외" 금지). 진행 중 챕터가 없으면 구현하지 않는다. 스스로 다음 작업을 고를 때는 계획 명세에서만 고른다.`

**`docs/00_codex_doc_pattern.md`** — 두 줄 교체

- 57행 전: `챕터: CHn · 계획: CHn-k · 계기: 계획 / 차단 결함 / 사람 요청`
- 57행 후: `챕터: CHn · 계획: CHn-k · 계기: 계획 / 차단 결함 / 사람 요청 "<요청 원문>"`
- 263행 전: `- [ ] 명세 머리에 챕터·계획·계기 줄이 있고, 진행 중 챕터의 계획 명세다(아니면 사람 승인을 받았다)`
- 263행 후: `- [ ] 명세 머리에 챕터·계획·계기 줄이 있고, 진행 중 챕터의 계획 명세다. 계획 밖이면 쓰지 않고 백로그에 적는다(출시 차단 결함 제외). 사람 요청이면 요청 원문을 따옴표로 붙였다`

**가이드 1~8장** (D-7, 이 문장만)

3장 전체를 아래로 교체한다.

```markdown
## 3. 작업을 고르는 순서 (매 작업 시작 때)

1. 9장 로드맵에서 **진행 중** 챕터를 찾고, 10장 그 챕터의 종료 조건과 계획 명세를 읽는다.
   - 진행 중 챕터가 없으면 구현하지 않는다. 9장의 "열기 전 사람 결정"을 보고하고 멈춘다.
2. 사람이 준 요청이 그 챕터의 종료 조건에 들어가는지 판단한다.
   - **들어간다**: 계획 명세에 있으면 그 명세를 진행한다. 없으면 계획에 추가할지 사람에게 먼저 묻는다(명세 상한 5개).
   - **들어가지 않는다**: 구현하지 않는다. 11장 백로그에 요청 원문을 짧게 인용해 한 줄 적고, "진행 중 챕터 범위 밖이라 백로그에 적었다"고 보고한다.
   - 사람이 그래도 지금 하라고 하면 6장의 "챕터 목표·종료 조건 변경"이다. 계획 표에 예외 행을 만들지 않는다. 지금 챕터에 종료 조건을 더할지, 12장 절차로 새 챕터를 열지 묻고, 정해지기 전에는 구현하지 않는다.
   - 출시 차단 결함(5장)만 예외다. 진행 중 챕터가 없을 때는 보고하고 사람 확인을 받은 뒤 진행한다.
3. 사람의 요청 없이 스스로 다음 작업을 고를 때는 **계획 명세 목록에서만** 고른다. 발견 목록(10장)이나 직전 검증의 남은 경우에서 바로 고르지 않는다.
4. 명세 머리의 `계기: 사람 요청` 뒤에는 요청 원문 한 줄을 따옴표로 붙인다. 원문이 없으면 사람 요청으로 적지 않는다.
```

1~8장의 나머지 변경:
- **4장-6** 끝에 다음 문장을 더한다: `커밋하기 전에는 10장 상태를 "완료"로 적지 않는다. 실행을 끝낼 때 `git status --short`가 비어 있지 않으면 남은 파일과 이유를 보고한다.`
- **4장-7** 셋째 줄(48행)의 머리 줄 예시를 `` `챕터: CHn · 계획: CHn-k · 계기: 계획 / 차단 결함 / 사람 요청 "<요청 원문>"` ``로 바꾼다.
- **5장** 표의 마지막(58행 다음)에 한 행을 더한다: `| 이미 여러 화면에서 고친 원인(늦은 응답 귀속·조회 실패와 빈 결과 구분·복귀 위치·초점)의 새 화면 사례 | 11장 "공통화 후보"에 화면 이름만 더한다. 출시 차단이 아니면 화면별 명세를 만들지 않는다 |`
- **8장** 90행 다음에 두 줄을 더한다.
  - `- 10장 계획 표의 상태 칸은 한 문장(60자 이내)이다. 검사 집계·동선 수·해시는 증거 파일이나 명세 13장에 둔다.`
  - `- 10장에는 진행 중 챕터의 계획·사람 결정·발견 목록만 둔다. 승인 범위를 설명하는 문단을 쌓지 않는다.`

**가이드 9~11장** — 아래 본문으로 교체한다. CH2~CH4의 체크리스트 문장은 기존 그대로이고, CH2 조건 3의 범위만 95~151로 바뀐다.

```markdown
## 9. 로드맵

| 챕터 | 목표 | 상태 |
|------|------|------|
| CH0 작업트리 안정화 | 통과하는 상태를 커밋으로 남기고 계획 없는 개선을 멈춘다 | 완료(2026-11-29) |
| CH1 출시 경로 확보 | 개발자 PC 밖에서 실제로 쓸 수 있는 경로 하나를 연다 | 대기 — 열기 전 사람 결정: 출시 경로 |
| CH2 실기기 검증 | 실제 휴대폰에서 핵심 기록 흐름이 동작한다 | 대기 |
| CH3 MVP 빈칸 | PRD MVP 목록을 채우거나 제외를 결정한다 | 대기 |
| CH4 실사용 개선 | 실제로 써 보며 겪은 불편만 고친다(반복) | 대기 |

**닫힌 챕터 요약**
- **CH0 작업트리 안정화** — 완료(2026-11-29). 110·129·152로 쌓인 변경을 묶음 커밋하고, 이 가이드를 AGENTS·작성 패턴에 연결하고, 117 직접 등록을 사람 결정으로 숨겼다.
  - 계획 외 기록: 131~151(21건, 2026-11-28)은 화면별 조회 실패·늦은 응답·복귀 초점 정정이다. 합성 웹 확인만 했고 실기기는 미확인이다. 이 명세들 머리의 `CH0-3`~`CH0-23`은 계획 번호가 아니다.

**각 챕터의 종료 조건**

- **CH1 출시 경로 확보**
  1. 사람이 경로를 정함: 앱(EAS 설정 → TestFlight·Play 내부 테스트) 또는 웹(Vercel 연결·정식 HTTPS 주소)
  2. 그 경로로 설치하거나 접속할 수 있음
  3. `npm run edge:drift`의 stale·not_deployed가 0(`delete-account` 포함)
  4. 배포에 들어갈 서버 변경을 사람이 확인함(152 R1의 검색 병합 변경 포함)
  5. 공유를 쓰면 `publicWebOrigin` 설정
  6. 배포 뒤 가입·검색·추가·핀 저장·회원 탈퇴가 운영에서 동작
  - 검증 수준: 운영 반영
  - Codex의 몫: 설정 파일·배포 순서 문서·점검 스크립트. 배포 명령은 사람이 실행한다.
- **CH2 실기기 검증**
  1. 실기기 체크리스트 전부 통과
     - 가입·로그인·로그아웃
     - 검색→추가, 상태 변경, 회차 진행
     - 핀 생성(시간·메모·태그·감정·스포일러)·편집·삭제
     - 핀 목록·태그 필터, 감상 저장, 회원 탈퇴
     - 키보드·안전 영역·큰 글자·오프라인
  2. 찾은 결함은 흐름별로 묶은 명세 3개 이내로 수정
  3. docs/95~151의 "실기기 미확인" 항목을 확인 / 해당 없음 / 결함으로 정리
  - 검증 수준: 실제 화면 확인(기기)
- **CH3 MVP 빈칸**
  - PRD 3.1에서 남은 항목은 소셜 로그인(Google·Apple)이다.
  - Google 로그인을 넣으면 Apple 로그인도 함께 있어야 앱스토어 심사를 통과한다(가이드라인 4.8).
  - 사람이 MVP에서 뺄지를 먼저 정한다.
  1. 구현과 실기기 확인을 마치거나, 제외 결정을 기록함
- **CH4 실사용 개선**
  - 사람이 실제 사용에서 고른 3~5건으로 연다. 합성 데이터의 경계 사례만으로는 열지 않는다.
  1. 고른 항목 해결과 실기기 확인

## 10. 진행 중 챕터 상세 — 없음

진행 중 챕터가 없다. 다음 챕터를 열기 전에는 구현하지 않는다(3장-1).

계획 명세: 없음. CH1을 열 때 12장 템플릿으로 계획 표를 만든다.

**사람 결정 대기**
- CH1 출시 경로: 앱(EAS → TestFlight·Play 내부 테스트) 또는 웹(Vercel + 정식 HTTPS 주소). 정해지면 12장 절차로 CH1을 연다.

**발견 목록 (결정 대기)**
- 없음. CH0에서 남은 발견은 11장 백로그로 옮겼다.

## 11. 백로그 — 챕터 밖, 구현 금지

CH4 전까지 새 작업을 하지 않는다. 출시 차단 결함만 CH2에서 다룬다.

| 항목 | 출처 |
|------|------|
| **공통화 후보**: 늦은 응답 귀속(계정·화면 수명), 조회 실패와 빈 결과 구분, 복귀 위치·초점. 화면마다 따로 고친 상태이고, 응답 유효 검사가 10개 파일에 서로 다른 모양으로 있다. 새 화면 사례는 이 줄에 화면 이름만 더한다. CH2 실기기 결과를 본 뒤 공통 부품으로 묶을지 정한다 | docs/103·104·107·127, docs/131~151, docs/144 13장(신규 핀 작성 중 계정 전환) |
| 추천·인물·공유 기능 확장 | docs/85·88·91 등 |
| 접근성 이름·키보드·초점 표시 미세 조정(CH2 실기기 낭독 확인 때 묶어서 판단) | docs/112·115·119·120, docs/138(outline 없는 초점 표시) |
| 직접 등록: 숨김(2026-11-29 사람 결정). 다시 켤지, 핀·라이브러리와 통합할지는 CH4 이후 사람이 정한다. 운영 DB 적용은 출시 조건이 아니다 | docs/117 13장, docs/130, docs/152 D-2 |
| 추천 제외 목록 설정의 대상: 숨긴 옛 로컬 목록과 실제 서버 장르·테마 제외 중 무엇을 다룰지 사람이 정한다(새 기능 성격) | docs/79 2026-11-28 후속 |
| 시험 안정성: 추천 제공처 20ms 마감 시험이 커밋 게이트에서 1회 `fetch aborted`로 실패한 적이 있다 | docs/132 13장 |
| 이미 저장된 데이터 정리: 방영일과 같은 본 시기, `#`가 붙은 태그 | docs/92 D-5, docs/94 |
| "오늘" 버튼의 앞자리 0(같은 날짜를 다시 누르면 변경으로 판정) | docs/92 검증 |
| 느린 연결의 나머지 저장(상태·진행·본 횟수) 시간 제한 | docs/93 12장 |
| 회차 목록의 서로 다른 행/시즌이 공유하는 수동 진도 저장 경합(미재현)과 정상 빈 회차 갱신 CTA(정책 확인 전) | docs/131 13장 |
```

**목차·기록·검사**
- `docs/README.md` 152행 상태 칸을 결과로 바꾼다. 예: `코드 검사 통과·합성 웹 확인: R1~R8 로컬 커밋, CH0 완료; 운영 미반영`. 다른 행은 바꾸지 않는다.
- `docs/development_next_steps.md` 맨 위에 다음 절을 가이드 8장 형식(다섯 줄)으로 추가한다.

```markdown
## CH0 마무리·계획 외 연쇄 차단 (docs/152, 2026-11-29)
- 쌓인 변경을 작업별로 커밋하고, 117 직접 등록 진입을 숨기고, 계획 외 요청이 예외로 쌓이지 않게 가이드와 검사를 고쳤다.
- [152](152_ch0_closeout_spec.md): R1~R8 로컬 커밋, 코드 검사 통과, 직접 등록 숨김은 합성 웹 확인.
- 남은 것: CH1 출시 경로 결정, R1 검색 병합 변경의 배포 포함 여부(CH1 조건 4).
- 증거: <증거 폴더 경로 한 줄>
- 챕터 CH0 완료(종료 조건 4/4). 진행 중 챕터 없음.
```

- `scripts/chapterWorkflowGuard.test.ts`에서 T-3 기준을 바꾸고 T-6~T-9를 추가한다(10장 코드).
- R8 게이트를 실행한다. 직후 G-3과 6.5를 판정한다.

### 6.5 CH0 종료 판정 (R8 직후)

| 조건 | 근거 |
|------|------|
| 1 미커밋 0 | `git status --short` 빈 출력(G-3) |
| 2 코드 커밋 단독 검사 | R1~R8 게이트 결과 |
| 3 가이드 연결 | 129 T-1~T-5 통과 |
| 4 117 처리 방침 | 사람 결정 "진입 버튼 숨김"(2026-11-29)과 R7 |

R1~R7 중 하나라도 멈추면 R8을 만들지 않는다(E-1). 그러면 9장은 바꾸지 않고 보고한다.

## 7. 데이터 모델 / SQL

변경 없음.
- 마이그레이션을 만들거나 고치거나 운영에 적용하지 않는다.
- `20261127164747_user_manual_contents.sql`은 보존한다.

## 8. 화면 명세

| 화면 | 변경 |
|------|------|
| 라이브러리 탭 머리 | "직접 등록 작품" 버튼이 없어진다. 제목 줄·다시 불러오기·검색창은 그대로다 |
| 검색 결과 목록 머리 | "원하는 작품이 없나요? 직접 등록"이 없어진다. 제공처 주소 확인(116)은 그대로다 |
| `/library/manual`, `/library/manual/new`, `/library/manual/<id>` | 들어오면 라이브러리 탭으로 이동한다 |

화면 규칙은 [00 UI 스타일 규칙](00_ui_style_rules.md)을 따른다. 새 스타일이나 토큰은 없다.

## 9. 엣지 케이스

| # | 상황 | 기대 동작 |
|---|------|-----------|
| E-1 | R1~R7 중 한 커밋이 단독 게이트에서 실패 | 그 커밋을 `git reset --soft HEAD~1`로 풀어 변경을 작업트리에 되돌린다. 원인이 다른 R 묶음 파일에 대한 의존이면 두 묶음을 합쳐 한 커밋으로 다시 게이트한다(내용 수정 없음). 그 밖의 실패는 멈추고 출력을 보고한다 |
| E-2 | 시작할 때 미커밋 목록이 6.2 표와 다르다(새 파일·빠진 파일) | 아무것도 커밋하지 않고, 차이를 보고하고 멈춘다 |
| E-3 | `git diff --cached --check`가 공백 오류를 낸다 | 그 줄의 공백만 고치고, 고친 위치를 보고한다 |
| E-4 | 게이트에서 추천 제공처 20ms 마감 시험이 `fetch aborted`로 한 번 실패 | 같은 worktree에서 전체 검사를 한 번만 다시 실행한다. 통과하면 재실행 사실과 함께 통과로 기록하고, 다시 실패하면 E-1 |
| E-5 | 숨긴 뒤 뒤로 가기나 새로고침으로 `/library/manual/<id>`에 다시 들어옴 | 라이브러리로 이동한다. 직접 등록 화면이 마운트되지 않고 요청도 없다 |
| E-6 | 로그아웃 상태에서 `/library/manual` 주소를 연다 | 기존 인증 흐름이 먼저 처리하거나 라이브러리로 이동한다. 오류 화면이 없다 |
| E-7 | 실행 중 사람이 범위 밖 화면 개선을 요청 | 새 3장대로 백로그에 적고 보고만 한다. 구현하지 않는다 |
| E-8 | R8 뒤 진행 중 챕터가 0개 | T-3이 통과한다(최대 1). 다음 실행은 구현 없이 CH1 경로 결정을 보고한다 |
| E-9 | 이후 10장 계획 표에 6번째 행이 들어감 | T-6 실패 |
| E-10 | 상태 칸 60자 초과, 또는 10장 3,000자 초과 | T-7 또는 T-8 실패 |
| E-11 | 152번 이후 명세의 `사람 요청`에 원문이 없음 | T-9 실패 |
| E-12 | `MANUAL_CONTENT_ENABLED`가 true로 바뀌거나 새 진입 경로가 생김 | T-10 실패. 117을 다시 결정하는 것이 먼저다 |

## 10. 테스트 표

모든 행을 테스트나 확인으로 옮긴다. 줄이지 않는다.

| ID | 위치 | 입력 | 기대 | 수정 전 |
|----|------|------|------|---------|
| T-1·T-2·T-4·T-5 | `scripts/chapterWorkflowGuard.test.ts` | 129 기존 | 그대로 통과 | 통과 |
| T-3 | 같은 파일 | 9장 로드맵 상태 칸 | "진행 중"이 1개 이하(D-4로 기준 변경) | 통과 |
| T-6 | 같은 파일 | 10장의 `\| CHn-k \|` 행 | 5행 이하 | 실패(23행) |
| T-7 | 같은 파일 | 10장 계획 표 상태 칸 | 각 60자 이하 | 실패(최대 95자) |
| T-8 | 같은 파일 | 10장 본문(제목 다음부터 `## 11.` 전까지) | 3,000자 이하 | 실패(10,639자) |
| T-9 | 같은 파일 | 152번 이상 명세 머리의 `챕터:` 줄 | "사람 요청"이 있으면 따옴표 원문도 있다. 판정 함수는 151 머리를 거부하고 152 머리를 허용한다 | 새 규칙 |
| T-10 | `scripts/manualContentGate.test.ts` | `features.ts`, `app/` 아래 `/library/manual` 이동 코드, 라우트 3개 | 스위치가 false다. 이동 코드는 `app/(tabs)/library.tsx`·`app/search.tsx` 두 파일뿐이고 둘 다 스위치를 참조한다. 라우트 3개 모두 스위치와 `<Redirect href="/library" />`가 있다 | 실패 |
| G-1 | 게이트 | R1~R8 각 커밋 | test·typecheck·lint 종료 0 | — |
| G-2 | 트리 | R6 직후 | `HEAD^{tree}` = S, status 빈 출력 | — |
| G-3 | 상태 | R8 직후 | `git status --short` 빈 출력 | — |
| M-1 | 웹, 합성 계정, 라이브러리 탭 | 390px·1440px | "직접 등록 작품"이 없고 머리 배치가 깨지지 않는다 | — |
| M-2 | 웹, 검색 결과 | 검색어 입력 | "원하는 작품이 없나요? 직접 등록"이 없다. 116 주소 확인은 그대로다 | — |
| M-3 | 웹, 주소 직접 열기 | `/library/manual`, `/library/manual/new`, `/library/manual/x` | 라이브러리로 이동한다. 콘솔 오류 0, `user_manual_contents`와 직접 등록 RPC 요청 0 | — |
| M-4 | 앱(iOS 세로) | M-1~M-3 | 기기나 시뮬레이터가 없으면 "미확인"으로 보고한다. 합성 웹으로 대신하지 않는다 | — |

T-3 변경과 T-6~T-9 (`scripts/chapterWorkflowGuard.test.ts`, 기존 `read`·`section`을 그대로 쓴다):

```ts
// T-3: assert.equal(…, 1) → 아래로 바꾼다. 테스트 이름도 "at most one chapter is in progress"로 바꾼다.
assert.ok(rows.filter(row => row.split("|")[3]!.trim() === "진행 중").length <= 1);

const chapterDetail = () => section(read("docs/00_work_chapters.md"), "## 10. 진행 중 챕터 상세");
const planRows = () => chapterDetail().split("\n").filter(line => /^\| CH\d+-\d+ /.test(line));
test("152 T-6: the chapter plan holds at most five specs", () => {
  assert.ok(planRows().length <= 5, `${planRows().length} plan rows`);
});
test("152 T-7: plan status cells stay one short sentence", () => {
  for (const row of planRows()) {
    const status = row.split("|")[4]!.trim();
    assert.ok(status.length <= 60, status);
  }
});
test("152 T-8: the chapter detail stays short", () => {
  assert.ok(chapterDetail().length <= 3000, `${chapterDetail().length} chars`);
});
const quotesRequest = (line: string) => !line.includes("사람 요청") || /사람 요청[^"“]*["“][^"”]{2,}["”]/.test(line);
test("152 T-9: a human request quotes the request", () => {
  assert.equal(quotesRequest("챕터: CH0 · 계획: CH0-23 · 계기: 사람 요청(공유 링크 수신자의 읽기 화면)"), false);
  assert.equal(quotesRequest('챕터: CH0 · 계획: CH0-3 · 계기: 사람 요청 "바로 잡을 명세서 작성해줘"'), true);
  const files = fs.readdirSync(path.join(root, "docs")).filter(file => Number(/^(\d+)_.*\.md$/.exec(file)?.[1] ?? 0) >= 152);
  for (const file of files) {
    const line = read("docs/" + file).split("\n").slice(0, 12).find(text => text.startsWith("챕터: CH")) ?? "";
    assert.ok(quotesRequest(line), file);
  }
});
```

T-10 (`scripts/manualContentGate.test.ts`, 새 파일):

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
test("152 T-10: manual registration stays hidden until 117 is decided again", () => {
  assert.match(read("src/constants/features.ts"), /^export const MANUAL_CONTENT_ENABLED = false;$/m);
  const appFiles = (fs.readdirSync(path.join(root, "app"), { recursive: true }) as string[])
    .filter(file => file.endsWith(".tsx")).map(file => path.join("app", file));
  const entries = appFiles.filter(file => /router\.(push|replace|navigate)\(["'`]\/library\/manual/.test(read(file))).sort();
  assert.deepEqual(entries, ["app/(tabs)/library.tsx", "app/search.tsx"]);
  for (const file of entries) assert.ok(read(file).includes("MANUAL_CONTENT_ENABLED"), file);
  for (const file of ["app/library/manual/index.tsx", "app/library/manual/new.tsx", "app/library/manual/[id].tsx"]) {
    const text = read(file);
    assert.ok(text.includes("MANUAL_CONTENT_ENABLED") && text.includes('<Redirect href="/library" />'), file);
  }
});
```

## 11. 변경 파일 목록

| 파일 | 변경 |
|------|------|
| 6.2 R1~R6 경로 | 내용 그대로 커밋 |
| `src/constants/features.ts` | 스위치 추가 |
| `app/(tabs)/library.tsx`, `app/search.tsx` | 진입 버튼 조건 |
| `app/library/manual/index.tsx`, `new.tsx`, `[id].tsx` | Redirect 감싸기 |
| `scripts/manualContentGate.test.ts` | 새 파일(T-10) |
| `scripts/chapterWorkflowGuard.test.ts` | T-3 기준, T-6~T-9 |
| `AGENTS.md` | 시작 2번 문장 |
| `docs/00_codex_doc_pattern.md` | 57행·263행 |
| `docs/00_work_chapters.md` | 3장, 4장-6·7, 5장 한 행, 8장 두 줄, 9~11장 교체 |
| `docs/README.md` | 152행 상태 칸 |
| `docs/development_next_steps.md` | 맨 위 기록 |

## 12. 범위 밖

- 130·131~151의 코드와 명세 본문 수정, 되돌림
- 공통 응답·복귀 부품 리팩터링(D-6)
- 117 기능 제거, 마이그레이션 수정·운영 적용
- CH1 시작(EAS·Vercel 설정, `publicWebOrigin`), Edge Function 배포
- 검색 병합 규칙 재검토(R1은 그대로 커밋만 한다)
- 백로그 항목 구현, 새 명세(153번 이후) 작성

## 13. 확실하지 않음

- **R1~R5 각각의 단독 게이트 결과.** 작업트리 전체로는 통과했다(2,356, 2026-11-28 확인). 묶음별 단독 통과는 실행해야 안다. 의존이 있으면 E-1로 처리한다.
- **로그아웃 상태에서 주소로 직접 들어갈 때의 동작.** 인증 흐름에 달렸다(E-6). M-3에서 확인한다.
- **앱(iOS) 확인.** 기기나 시뮬레이터가 없으면 미확인으로 남는다(M-4).

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase 감상 기록 앱) 리포에서 작업 방향을 바로잡는 담당이다. 이번 실행으로 CH0을 닫는다.
1. 쌓인 미커밋 변경을 내용 그대로 작업 묶음별로 커밋한다.
2. 117 직접 등록의 진입을 사람 결정("진입 버튼 숨김")대로 숨긴다.
3. 계획 외 요청이 "이번 1건 예외"로 쌓이지 않게 가이드·AGENTS·작성 패턴과 검사를 고친다.

정정 작업이다. 제품 동작 변경은 직접 등록 숨김 하나뿐이고, 로컬 커밋까지가 범위다. 정정 대상은 1장 F-1~F-5다.

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙. 이번에는 진입 버튼 숨김에만 해당한다.
2. `docs/152_ch0_closeout_spec.md` — 이 문서. D-1~D-7, 6장 계약, 9장 E-1~E-12, 10장 테스트 표와 코드.
3. `docs/00_work_chapters.md` — 고칠 가이드. 특히 3~5장, 8~12장.
4. `docs/110_release_prep_cleanup_spec.md` 6.1·6.3 — 스냅샷과 커밋 게이트 방법.
5. `AGENTS.md`, `docs/00_codex_doc_pattern.md`.
6. `app/settings/excluded-recommendations.tsx:198` — Redirect 감싸기 선례.

# 시작 상태 (반드시 유지)
- HEAD `8f46b7d`, 미커밋 27항목(26 + 이 명세). 작업트리 전체가 test 2,356·typecheck·lint를 통과한다(경고 3).
- 미커밋 변경의 내용은 모두 보존한다.

# 바꾸면 안 되는 설계 결정
- **D-1 (최우선).** 남은 변경은 내용 그대로 6.2 묶음으로 커밋한다. 고치기·빼기·되돌리기·stash·브랜치 보관은 금지다.
- **D-2.** 직접 등록은 숨기기만 한다. 코드·테스트·마이그레이션을 지우거나 고치지 않는다.
- **D-3·D-5.** CH1을 열지 않는다. 실행 중 받은 범위 밖 요청은 새 3장대로 백로그에 적고 보고만 한다.
- **D-7.** 가이드 1~8장은 6.4에 적힌 문장만 바꾼다.

# STEP 0 — 시작 기록과 스냅샷
6.1을 수행한다. 목록이 6.2와 다르면 E-2로 처리한다.

# STEP 1 — 남은 변경 커밋 R1~R6
6.2 순서대로 커밋한다. 커밋마다 그 경로만 스테이징하고 게이트를 실행한다. 실패하면 E-1·E-4로 처리한다. R6 직후 G-2를 확인한다.

# STEP 2 — 실패하는 테스트부터
- 10장 코드대로 `scripts/chapterWorkflowGuard.test.ts`에 T-3 기준 변경과 T-6~T-9를, `scripts/manualContentGate.test.ts`에 T-10을 쓴다.
- 전체 테스트를 실행해 T-6·T-7·T-8·T-10이 실패하고 나머지가 통과하는 것을 눈으로 확인한다.
- 결과가 다르면 멈추고 보고한다.

# STEP 3 — 직접 등록 숨김 R7
6.3을 적용한다. T-10과 전체 검사가 통과하면 R7을 커밋하고 게이트를 실행한다. R7에는 6개 파일과 T-10 파일만 넣는다.

# STEP 4 — 가이드·연결 정정 R8
6.4를 전부 적용한다. T-1~T-10과 전체 검사가 통과하면 R8을 커밋하고 게이트를 실행한다. 직후 G-3과 6.5를 판정한다.

# STEP 5 — 화면 확인
- M-1~M-4를 확인한다. 웹은 기존 QA 방식(합성 계정·합성 응답)으로 본다. 실계정·운영 접근은 하지 않는다.
- 개발 서버를 띄우면 8081 포트만 쓴다.

# STEP 6 — 보고하고 멈춤
보고 항목대로 보고하고 멈춘다. CH1을 열지 않는다.

# 엣지 케이스 (전부 처리, 9장)
9장 표 E-1~E-12 전부.

# 검증 명령
순서대로 전부 통과해야 한다. Node 24는 `scenenote-verify`의 `--node-bin` 방식으로 지정한다.
```
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```
이 명령은 `npm test`·`npm run typecheck`·`npm run lint`와 같다. 기준선 2,356개에 신규 5개(T-6~T-10)가 더해져 2,361개 이상 통과하고, 실패는 0이어야 한다.

# DEFINITION OF DONE
- [ ] R1~R6이 6.2 경로대로 커밋됐고, R6 트리가 S와 같다
- [ ] R1~R8 각각이 임시 worktree에서 test·typecheck·lint를 통과했다(재실행이 있었으면 보고)
- [ ] T-6·T-7·T-8·T-10이 수정 전에 실패하는 것을 확인했고, 수정 후 T-1~T-10이 모두 통과한다
- [ ] 기존 테스트 개수가 줄지 않았고 assertion을 완화하지 않았다(T-3의 기준 변경은 D-4)
- [ ] 직접 등록 진입 2곳이 숨겨지고 주소 3개가 라이브러리로 이동한다(M-1~M-3). 콘솔 오류와 직접 등록 요청이 0이다
- [ ] UI-13.2 토큰·`Alert` 검사 0줄, 웹·앱 수동 확인 표를 보고했다
- [ ] 가이드 9장 CH0이 "완료(2026-11-29)"이고, "진행 중"은 0개, 10장 계획 행은 0개, 10장은 3,000자 이하다
- [ ] R8 직후 `git status --short`가 비어 있다
- [ ] push·배포·마이그레이션 적용을 하지 않았고, CH1을 열지 않았다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
(6.2 R1~R6 경로: 내용 변경 없이 커밋만. 공백 예외는 E-3)
src/constants/features.ts
app/(tabs)/library.tsx
app/search.tsx
app/library/manual/index.tsx
app/library/manual/new.tsx
app/library/manual/[id].tsx
scripts/manualContentGate.test.ts        (새 파일)
scripts/chapterWorkflowGuard.test.ts
AGENTS.md                                 (시작 2번만)
docs/00_codex_doc_pattern.md              (57행·263행만)
docs/00_work_chapters.md                  (6.4 범위만)
docs/README.md                            (152행 상태 칸만)
docs/development_next_steps.md            (맨 위 기록 추가만)
```

# 보고 항목
가이드 8장 보고 형식 다음에 아래를 붙인다.
1. 시작 상태(HEAD, `git status` 항목 수, 기준선)
2. 커밋 표(R1~R8 해시·제목·파일 수·게이트 결과·합친 묶음·재실행 여부)
3. R6 트리와 S의 일치 결과, 고친 공백(있으면)
4. STEP 2에서 실패한 테스트의 실제 출력
5. 최종 test·typecheck·lint 결과(before/after 개수)
6. M-1~M-4 표(웹·앱)
7. 6.5 CH0 종료 판정
8. 백로그에 새로 적은 줄(있으면)
9. 사람이 할 일: CH1 출시 경로 결정(앱 EAS / 웹 Vercel), CH1에서 R1 검색 병합 변경을 배포에 넣을지 확인

# 금지사항
- 배포 명령(`npx supabase functions deploy`, vercel, EAS 등)을 실행하지 않는다. 배포는 사람이 한다.
- push·태그·PR을 만들지 않는다.
- 마이그레이션을 만들거나 고치거나 운영에 적용하지 않는다.
- 기존 커밋을 고치지 않는다(amend·rebase 금지).
  - 허용되는 것은 이번 실행에서 만든 직전 커밋 하나를 E-1로 푸는 `git reset --soft HEAD~1`뿐이다.
  - `git reset --hard`, `git clean`, `git checkout -- .`, `git stash`를 쓰지 않는다.
  - 커밋 훅을 건너뛰지 않는다.
- 테스트 표의 행을 줄이지 않는다. **테스트를 통과시키려고 assertion을 완화하지 않는다.**
- 130·131~151 명세 본문과 R1~R6 파일 내용을 고치지 않는다(E-3 공백 제외). 리팩터링이나 "김에 고치기"를 하지 않는다.
- 테스트 파일에서 React Native·Expo 모듈이나 Supabase 클라이언트를 import하지 않는다.
- 새 명세(153번 이후)를 쓰지 않는다. 실행 중 발견한 문제는 고치지 않고, 6.4를 적용한 뒤 11장 백로그에 한 줄로 적는다.
