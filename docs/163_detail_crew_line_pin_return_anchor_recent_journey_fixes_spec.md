# 163. 162 검증 후속 묶음 — 작품 상세 제작진 줄 한 줄 고정, 핀 목록 복귀 기준 유지, 최근 시청 여정 정정

작성일: 2026-12-09
대상 브랜치 기준: `ch0-154-161` (162 구현·문서 커밋 뒤, 작업트리 깨끗함)
선행 문서: [공통 UI](00_ui_style_rules.md) UI-6.4, [162](162_detail_watch_hold_progress_share_search_fixes_spec.md) D-2·E-2·E-4, [161](161_detail_first_paint_share_copy_journey_fixes_spec.md) D-2·D-3, [50 제작진 저장](50_content_crew_storage_list_display_spec.md), [107 핀 목록 복귀](107_pin_list_return_position_spec.md), [154 서재 등록 범위](154_library_scope_title_search_fixes_spec.md) D-2, [109 최근 시청순](109_library_recent_watched_sort_spec.md)
챕터: CH0 · 계획: CH0-34 · 계기: 사람 요청(2026-12-09 "검증해주고 개선할점 명세서 작성해줘")

> 2026-12-09에 162 구현(작업트리)을 검증했다. 전체 테스트 2,494개와 타입 검사를 통과했다. 린트는 기존 경고 1건(`EpisodeProgressCard.tsx:74`)이다.
> 실제 계정 웹(읽기만)에서 162의 M-1·M-2·M-3(1024)·M-4·M-5·M-7은 명세대로 동작했다. 구독 OTT 버튼과 섹션은 같은 표본에 함께 나왔고, 공유 링크 18행의 버튼 이름은 모두 달랐다.
> 이 명세는 그 검증에서 남은 세 가지만 고친다. 둘(F-2·F-3)은 162 이전 기준 빌드에서도 실패하던 기존 여정이다.

## 1. 문제 정의

| ID | 위치 | 증상 |
| --- | --- | --- |
| F-1 | 작품 상세 첫 화면, 좁은 폭 | 제작진 줄이 두 줄로 오면 한 줄 자리보다 16px 크다. 상세가 온 뒤(약 1.3초) 상태 자리와 `에피소드 보기` 줄이 16px 내려간다. `빌려준 마력은 【리볼빙】으로 강제징수`를 375px에서 새로고침하면 매번 재현된다. 같은 작품을 넓은 폭(제작진 한 줄)에서 열면 0px다. 162는 이 경우(E-4)를 드문 일로 보고 받아들였다. 하지만 휴대폰 폭의 글 묶음은 약 195px라, 역할이 둘 이상이거나 영문 이름이면 흔히 두 줄이 된다 |
| F-2 | 핀 목록 복귀(웹) | 핀 상세에서 뒤로 → 앞으로 → 뒤로 하면, 스크롤 위치는 같은데 초점이 연 핀이 아니라 첫 보이는 핀으로 간다. 간헐적이다. 기존 여정 `107 candidate deep episode pin return browser-back-forward`가 실행마다 다른 폭(기준 빌드 320px, 162 뒤 390px)에서 실패한다 |
| F-3 | 서재 최근 시청 여정 | `recentwatched112 metadata review refresh versus actual event refresh 1440`이 매번 실패한다. 실제 화면 순서는 맞다. 여정이 카드를 154 이전 제목 규칙으로 찾는다 |

## 2. 근본 원인

**F-1**
- 제작진 글자는 `numberOfLines={2}`(`src/components/content/ContentDetailHero.tsx:29`)이고, 자리(`:46`)는 한 줄 높이다.
- 좁은 배치(`poster.width < 160`)에서는 버튼 줄(`children`)이 포스터 줄 아래에 있다(`:36`). 글 묶음이 포스터보다 길면, 제작진 줄이 늘어난 만큼 버튼 줄이 밀린다.
- 운영 DB에 0024가 없다(162 F-1). 그래서 서재 경로도 제작진을 상세 응답(`get-content-detail`, 실측 1.9초)으로만 받는다. 자리가 글자로 바뀌는 일이 매번 일어난다.
- `createCrewSummary`(`src/utils/contentCrew.ts:21`)는 역할 넷, 역할당 두 명까지 한 줄로 잇는다. 375px 글 묶음 약 195px에는 세 역할(`감독 … · 작가 … · 원작 …`)이 들어가지 않는다.
- 자리 높이는 글자 확대(`fontScale`)를 곱하지 않는다(`:46`). iOS에서 글자를 키우면 한 줄이어도 자리보다 크다.

**F-2**
- `src/hooks/usePinListReturn.ts:167-173`의 `onScroll`은 복원 작업이 없을 때 오는 스크롤 이벤트마다 `capture()`를 부른다. 인자 없는 `capture`는 첫 보이는 행을 기준으로 잡는다(`:53`).
- 복원 작업은 확인 3회 뒤 `cancel()`로 끝나고 연 핀에 초점을 준다(`:100-103`). 마지막 `scrollToOffset`이 만든 스크롤 이벤트가 그 뒤에 도착하면, 다음 복귀 기준이 연 핀에서 첫 보이는 핀으로 바뀐다.
- 그 상태에서 앞으로 → 뒤로 하면 바뀐 기준으로 복원해 첫 보이는 핀에 초점을 준다. 보이는 행과 위치는 그대로다. 실패 기록에서 scrollTop은 14452 → 14452, 보이는 핀은 082~085로 같았다. 초점만 084가 아니라 082였다.
- 이벤트가 복원 끝 전후 어느 쪽에 오는지는 타이밍에 달려 있다. 그래서 실패하는 폭이 실행마다 다르다.

**F-3**
- 154(`7103b7f`)가 `createLibraryDisplayTitle`(`src/utils/seasonDisplay.ts:31-37`)에서 AniList·Kitsu 행에 시즌을 붙이지 않게 했다. 여정 픽스처는 Kitsu다. 같은 작품의 전체·시즌 1·시즌 2 행 셋이 같은 제목과 같은 범위 표시(`Kitsu`)를 가진다.
- 여정의 `rawDisplayTitle`·`detailLabel`(`scripts/qa/libraryRecentWatched.cjs:83-84`)은 154 이전에 두 번 붙던 제목(`… 시즌 1 · 시즌 1`)과 이름을 기대한다. 그래서 시즌 카드를 찾지 못한다. 같은 제목 카드는 한 행으로 겹쳐, 셋째 카드(`1029`)를 둘째로 본다.
- 실패 시점 본문(`/tmp/scenenote-162/final-libraryRecentWatched/report.json`)의 순서: 1번 `정렬 검증 작품 0000`(2030.12·20화), 2번 `정렬 검증 작품 0000`(2025·10화·`시즌 1 · 6화까지 시청`), 3번 `정렬 검증 작품 1029`. 기대 순서와 같다.

## 3. 재현 시나리오

1. 웹 375px, 실제 계정. 서재 카드 주소로 `빌려준 마력은 …` 상세를 열고 새로고침한다. 30ms 위치 기록에서 제작진 자리(한 줄)가 약 1.3초에 두 줄 글자(높이 36px)로 바뀌고, `에피소드 보기`가 388 → 404px로 내려간다.
2. 합성 웹. `node --test scripts/qa/pinListReturnJourney.cjs`를 여러 번 돌린다. `browser-back-forward` 사례가 가끔 `'107-PIN-082' !== '107-PIN-084'`로 실패한다.
3. 합성 웹. `node --test scripts/qa/libraryRecentWatched.cjs`의 위 사례가 매번 `Actual visible first cards: new actual event changes recent order and remains season scoped`로 실패한다.

## 4. 설계 결정

### D-1. DB·서버·마이그레이션을 바꾸지 않는다
0024 적용·함수 배포·백필은 사람이 정한다(12장).

### D-2. 제작진 줄은 항상 한 줄이다. 좁은 배치에서는 포스터 줄 아래 전체 폭에 둔다 (F-1)
- 제작진 글자는 `numberOfLines={1}`이다. 넘치면 끝을 말줄임한다. 읽기 도구 이름(`crewAccessibilityLabel`)은 지금처럼 전체 제작진이다.
- 좁은 배치(`wide === false`)에서는 제작진 줄과 자리를 글 묶음(`styles.copy`) 밖으로 뺀다.
  - 포스터 줄 바로 아래, 버튼 줄(`children`) 위에 카드 안쪽 전체 폭으로 둔다.
  - 포스터 줄과 제작진 줄은 `gap: spacing.sm` 묶음으로 감싼다. 카드의 `gap`(spacing.md)은 그 묶음과 버튼 줄 사이에만 쓰인다.
  - 375px에서 글 묶음은 약 195px, 카드 안쪽은 약 311px다. 같은 한 줄에 더 많이 보인다.
- 넓은 배치에서는 지금 자리(글 묶음 안, 장르 아래)를 지키고 한 줄로만 바꾼다.
- 자리 높이는 `typography.label.lineHeight * fontScale`이다(`useWindowDimensions`). 폭 60%와 모양은 그대로다.
- 줄 수를 고정하므로 자리와 글자의 높이가 같다. 162 E-4는 사라진다.
- 제작진 없이 상세가 오면 자리를 치우고 한 줄 올라간다. 162 E-2와 같고, 그대로 받아들인다.

### D-3. 스크롤로 다음 복귀 기준을 고칠 때, 기준 핀이 보이는 동안은 바꾸지 않는다 (F-2)
- 새 순수 함수 `pinListScrollAnchorId`(6장)가 기준을 고른다. 지금 기준 핀 행이 목록 보이는 영역과 겹치면 그 핀, 아니면 첫 보이는 핀이다.
- `usePinListReturn.ts`의 `onScroll`은 이 함수가 고른 핀으로 `capture(anchorId)`를 부른다.
- 다른 경로는 바꾸지 않는다: `depart`, 복원 작업(`attempt`), `capturePin`, 저장 핀 복귀.
- 사용자가 스크롤해서 기준 핀이 화면 밖으로 나가면 첫 보이는 핀으로 바뀐다. 지금과 같다.
- 위치(`relativeY`·`offset`)는 지금처럼 스크롤마다 갱신한다. 다음 복귀는 마지막에 보던 위치이고, 초점만 연 핀에 남는다.

### D-4. 서재 카드에 행 식별자를 달고, 최근 시청 여정은 그것으로 카드를 찾는다 (F-3)
- `ContentCard.tsx:62`·`ContentGalleryCard.tsx:81`의 `상세 보기` 누름 영역에 `` testID={`library-card-${item.id}`} ``를 단다. 보이는 것과 읽기 도구 이름은 바꾸지 않는다.
- `libraryRecentWatched.cjs`의 `visibleRows`와 `openCard`는 제목·이름 대신 `data-testid`로 행을 찾는다.
- 다른 assertion과 기대 순서는 바꾸지 않는다.
- 같은 작품의 여러 등록이 AniList·Kitsu에서 같은 제목·같은 범위 표시로 보이는 것은 154 D-2 그대로 둔다(12장).

### D-5. 바꾸지 않는 것
- 162의 서재 대기, 보러가기 대기, 섹션 순서, 진행 카드, 공유 링크, 검색 안내, 회차 머리.
- 제작진 내용 순서(161 D-3), `createCrewSummary`, 서재 카드의 제작진 줄(이미 한 줄).
- 핀 목록 복귀의 기준 대체(`resolvePinListAnchor`), 위치 계산(`pinListRestoreOffset`), 초점 주는 방식.
- 회차 목록 복귀(`useEpisodeScreenReturn.ts:201-205`)의 같은 모양 갱신(12장).

## 5. 기각한 대안

| 대안 | 기각 이유 |
| --- | --- |
| 좁은 배치에서 자리를 두 줄로 잡기 | 한 줄이나 빈 제작진이 오면 16~36px 위로 올라간다. 밀리는 방향만 바뀐다 |
| 글 묶음 안에서 한 줄 말줄임 | 375px 글 묶음 약 195px라 둘째 역할부터 대부분 잘린다. 전체 폭이면 같은 한 줄에 더 많이 보인다 |
| 제작진 줄을 눌러 펼치기 | 잘렸는지 알려면 글자 배치 정보가 필요한데, 웹에서는 받을 수 없다. 새 조작도 생긴다. 전체 제작진은 읽기 도구 이름에 있다 |
| 0024 적용만 기다리기 | 사람 결정 대기 중이다. 검색 경로는 0024 뒤에도 상세 응답으로만 제작진을 받는다 |
| 핀 복귀: 사용자 입력 뒤의 스크롤만 반영 | 입력 판별(휠·터치·키·스크롤바 끌기)이 플랫폼마다 다르다. "보이는가"는 순수 함수 하나로 정해진다 |
| 핀 복귀: 복원 뒤 일정 시간 스크롤 무시 | 시간 값에 기대는 판정이라 간헐 실패가 남는다 |
| 최근 시청 여정: 픽스처를 TMDB로 바꾸기 | 표시 규칙이 바뀔 때마다 다시 깨진다. 행 식별자는 표시와 무관하다 |

## 6. 계약

### 핀 복귀 기준 (`src/utils/pinListReturn.ts`)
```ts
/**
 * 스크롤로 다음 복귀 기준을 갱신할 때의 기준 핀(docs/163 D-3).
 * 지금 기준 핀 행이 목록 보이는 영역과 겹치면 유지하고, 아니면 첫 보이는 핀을 쓴다.
 */
export function pinListScrollAnchorId(input: {
  currentAnchorId: string | null;     // departure.snapshot.anchorId. 지금 목록에 없으면 null
  currentAnchorTop: number | null;    // 목록 보이는 영역 위쪽에서 잰 행 위쪽(px). 레이아웃이 없으면 null
  currentAnchorHeight: number | null; // 행 높이(px). 레이아웃이 없으면 null
  viewportHeight: number;             // 목록 보이는 영역 높이(px)
  firstVisibleId: string | null;      // 첫 보이는 핀
}): string | null;
```
판정 순서:
1. `currentAnchorId`가 null이면 `firstVisibleId`.
2. top·height가 null이거나, top·height·viewportHeight 중 유한하지 않은 값이 있거나, height ≤ 0이거나 viewportHeight ≤ 0이면 `firstVisibleId`.
3. 겹침 = min(viewportHeight, top + height) − max(0, top). 겹침 > 0이면 `currentAnchorId`.
4. 그 밖은 `firstVisibleId`.

### 훅 연결 (`src/hooks/usePinListReturn.ts` `onScroll`)
```ts
onScroll: () => {
  if (job.current) return;
  const now = current.current, list = listRef.current;
  const departure = currentPinListReturn(now.scope, sourceEntry());
  if (!departure || !now.focused || !list) return;
  const anchorId = departure.snapshot.anchorId;
  const index = anchorId ? now.pins.findIndex(pin => pin.id === anchorId) : -1;
  const layout = index >= 0 ? list.getLayout(index) : undefined;
  const offset = Math.max(0, list.getAbsoluteLastScrollOffset());
  const keep = pinListScrollAnchorId({
    currentAnchorId: index >= 0 ? anchorId : null,
    currentAnchorTop: layout ? layout.y + list.getFirstItemOffset() - offset : null,
    currentAnchorHeight: layout ? layout.height : null,
    viewportHeight: dimensions.current.viewport,
    firstVisibleId: now.pins[list.getFirstVisibleIndex()]?.id ?? null
  });
  const snapshot = capture(keep ?? undefined);
  if (snapshot) updatePinListSnapshot(departure, snapshot);
}
```
- `capture`의 기존 계산(`:50-58`)은 바꾸지 않는다. `keep`이 null이면 지금처럼 첫 보이는 행을 쓴다.

### 히어로 배치 (`src/components/content/ContentDetailHero.tsx`)
```tsx
const { fontScale } = useWindowDimensions();
const crew = crewLine
  ? <Text accessibilityLabel={crewAccessibilityLabel} numberOfLines={1} style={[typography.label, styles.muted]}>{crewLine}</Text>
  : crewPlaceholder
    ? <View testID="detail-crew-placeholder" style={[styles.crewPlaceholder, { height: typography.label.lineHeight * fontScale }]}
        aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
    : null;
// 카드: header(gap spacing.sm) = [row, 좁은 배치면 crew] → 좁은 배치면 children
// row 안 copy: title → originalTitle → meta → genres → (넓은 배치면 crew) → warning → (넓은 배치면 children)
```
- `styles.crewPlaceholder`에서 `height`를 빼고 위 인라인 높이를 쓴다.
- 경고 줄(`warning`)은 두 배치 모두 글 묶음 안에 둔다.

### 서재 카드 (`ContentCard.tsx`, `ContentGalleryCard.tsx`)
```tsx
<Pressable testID={`library-card-${item.id}`} accessibilityLabel={`${accessibilityTitle} 상세 보기`} … />
```

## 7. 데이터 모델 / SQL

없음.

## 8. 화면 명세

| 화면 | 위치 | 지금 | 바뀐 뒤 |
| --- | --- | --- | --- |
| 작품 상세, 좁은 배치 | 제작진 줄 | 글 묶음 안(포스터 옆), 최대 두 줄. 상세가 오면 자리보다 커질 수 있다 | 포스터 줄 아래 전체 폭 한 줄(말줄임). 자리와 같은 자리·같은 높이 |
| 작품 상세, 넓은 배치 | 제작진 줄 | 글 묶음 안, 최대 두 줄 | 같은 자리, 한 줄 |
| 작품 상세 | 제작진 자리 높이 | 글자 확대를 무시 | 글자 확대 반영 |
| 핀 목록(웹) | 뒤로 → 앞으로 → 뒤로 뒤 초점 | 가끔 첫 보이는 핀 | 연 핀(보이는 동안) |
| 서재 카드 | 누름 영역 | — | `data-testid="library-card-<행 id>"`(화면에 보이지 않음) |

## 9. 엣지 케이스

| ID | 상황 | 기대 | 확인 |
| --- | --- | --- | --- |
| E-1 | 좁은 폭, 짧은 제작진(한 줄) | 자리와 같은 자리에 글자. 상태 자리·버튼 줄 y 차이 ≤ 1px | T-4 ①, M-1 |
| E-2 | 좁은 폭, 긴 제작진(지금 두 줄) | 한 줄 말줄임. y 차이 ≤ 1px. 읽기 도구 이름은 전체 | T-4 ②, M-1 |
| E-3 | 넓은 폭, 긴 제작진 | 글 묶음 안 한 줄 말줄임. y 차이 ≤ 1px | T-4 ②, M-2 |
| E-4 | 상세에 제작진 없음 | 자리를 치움(한 줄 올라감, 162 E-2 그대로) | 162 T-9 ② |
| E-5 | 상세 실패 / 오프라인 멈춤 | 162 E-3 그대로. 경고 줄은 글 묶음 안 | 162 T-9 ③ |
| E-6 | 저장 제작진 있음(0024 적용 뒤) | 처음부터 글자, 자리 없음. 배치는 D-2 | 162 T-1 |
| E-7 | 직접 등록 작품(상세 요청 대상 없음) | 자리·제작진 줄 없음 | 162 T-1 |
| E-8 | iOS 글자 확대 | 자리 높이가 한 줄 글자와 같다 | M-4 |
| E-9 | 검색 경로 상세 | 같은 배치·한 줄. 밀림 없음 | T-4 ③ |
| E-10 | 핀 복귀 뒤 사용자 입력 없는 스크롤 이벤트, 연 핀이 보임 | 기준 유지. 다음 복귀 초점은 연 핀 | T-1 ①②, T-2 |
| E-11 | 복귀 뒤 사용자가 스크롤, 연 핀이 여전히 일부 보임 | 기준 유지, 위치는 새 위치 | T-1 ② |
| E-12 | 복귀 뒤 사용자가 스크롤해 연 핀이 위·아래로 사라짐 | 첫 보이는 핀으로 바뀜(지금과 같음) | T-1 ③④ |
| E-13 | 기준 핀이 목록에서 없어짐(상세에서 삭제) | 스크롤 갱신은 첫 보이는 핀. 복원은 `resolvePinListAnchor` 대체 그대로 | T-1 ⑤, 107 기존 사례 |
| E-14 | 기준 없음(`anchorId` null, 만들기 복귀 등) | 첫 보이는 핀 | T-1 ⑥ |
| E-15 | 레이아웃·크기 값이 비정상 | 첫 보이는 핀 | T-1 ⑦⑧ |
| E-16 | 앱(iOS) 핀 목록 | 같은 판정. 초점은 `setAccessibilityFocus` 그대로 | M-4 |
| E-17 | 서재 카드 식별자 | 목록·갤러리 둘 다, 행마다 다른 값. 이름·보이는 것 그대로 | T-5, T-6 |
| E-18 | AniList·Kitsu 같은 작품의 여러 등록 | 표시는 154 그대로. 여정은 식별자로 구별 | T-5 |

## 10. 테스트 표

| ID | 위치 | 내용 | 수정 전 |
| --- | --- | --- | --- |
| T-1 | `src/utils/pinListReturn.test.ts` "163 T-1" | `pinListScrollAnchorId`. 보이는 영역 높이 600 기준: ① 기준 행 top 100·height 98 → 기준 ② top −50·height 98(일부 보임) → 기준 ③ top −98·height 98(위로 사라짐, 겹침 0) → 첫 보이는 핀 ④ top 600·height 98(아래) → 첫 보이는 핀 ⑤ 기준 id 있음·top null(목록에 없음) → 첫 보이는 핀 ⑥ 기준 id null → 첫 보이는 핀 ⑦ top NaN 또는 viewport 0 → 첫 보이는 핀 ⑧ height 0 → 첫 보이는 핀 ⑨ 첫 보이는 핀도 null이면 null | 함수가 없어 실패 |
| T-2 | `scripts/qa/pinListReturnJourney.cjs` "163 history return keeps opened pin after non-user scroll" | 기존 깊은 핀 사례와 같은 준비(320·390·768). 핀 상세 → 브라우저 뒤로 → 초점이 연 핀인지 확인 → 목록 스크롤 노드의 `scrollTop`을 1px 내렸다가 되돌린다(사용자 입력 없음) → 앞으로 → 뒤로 → 연 핀이 보이고 초점이 연 핀 | 첫 보이는 핀에 초점이 가서 실패해야 한다 |
| T-3 | `scripts/qa/pinListReturnJourney.cjs` 기존 `browser-back-forward` 사례 | 같은 파일을 5번 연속 실행한다. 이 사례의 실패 0 | 간헐 실패(기록만) |
| T-4 | `scripts/qa/contentLibraryAddJourney.cjs` "163 crew-line" | 162 `db-crew-reserve` 사례와 같은 방식(상세 응답 보류 → 풀기). 390·1440. ① 짧은 제작진 `crew161` ② 긴 제작진 `crew163Long`(감독·작가·원작·크리에이터 각 두 명, 한국어·영문 섞음) ③ 검색 경로로 ②. 각각: 상태 버튼 y 차이 ≤ 1px, 제작진 글자 높이 ≤ 한 줄 + 1px, 읽기 도구 이름은 전체 제작진. 390은 제작진 줄 위쪽이 포스터 아래쪽 이상, 1440은 제작진 줄 왼쪽이 포스터 오른쪽 이상 | 390 ②③은 +16px·두 줄로 실패해야 한다. 나머지는 보존 행 |
| T-5 | `scripts/qa/libraryRecentWatched.cjs` | `visibleRows`·`openCard`를 `data-testid="library-card-<행 id>"`로 찾게 바꾼다. 파일 전체 7/7 통과. `metadata review refresh versus actual event refresh 1440`의 기대 `[rowFor(0), rowFor(0,1)]`는 그대로 | 위 사례 실패(기준 빌드와 같음) |
| T-6 | `scripts/convergenceGuard.test.ts` "163 T-6" | `ContentDetailHero.tsx`: 제작진 `Text`에 `numberOfLines={1}`, `numberOfLines={2}` 없음, `fontScale`을 쓰는 자리 높이. `usePinListReturn.ts`: `onScroll` 안에 `pinListScrollAnchorId(`. `ContentCard.tsx`·`ContentGalleryCard.tsx`: `` testID={`library-card-${item.id}`} ``. `libraryRecentWatched.cjs`: `library-card-`를 쓰고 `rawDisplayTitle(r)`로 행을 찾지 않음 | 실패 |

**바꾸는 기존 assertion:** 없다. 기존 여정에 제작진 줄이 글 묶음 안에 있거나 두 줄이라고 가정한 assertion이 있으면 고치기 전에 멈추고 보고한다.

**영향 여정:** `contentLibraryAddJourney`, `pinListReturnJourney`, `libraryRecentWatched`, `savedPinReturnJourney`, `pinReadRecoveryJourney`, `libraryNavigationJourney`, `libraryStatusReturnJourney`, `providerSeasonDetailJourney`. 전부 수정 후 통과해야 한다.

**수동 확인**

실제 계정에서는 읽기만 한다.
- 상태·진행·본 횟수·`저장`·빠른 버튼·회차 칩·체크를 누르지 않는다.
- `작품/인물/시청 정보 다시 불러오기`, 공유 만들기·중지·다시 보내기, 포스터 저장·공유, 구독 OTT 체크, 출연 카드를 누르지 않는다.
- 검색 탭과 추천 목록, 인물 탭·인물 상세는 열지 않는다(열면 기록이 쌓인다). 검색 경로 상세는 주소로 바로 연다.

| ID | 환경 | 확인 |
| --- | --- | --- |
| M-1 | 웹 375, 실제 계정 | `빌려준 마력은 …`, `나인 투 식스`를 서재 카드 주소로 열고 새로고침을 3번 한다. 첫 표본부터 30ms 위치 기록으로 상태 자리(대기 버튼 포함)와 `에피소드 보기`의 y 차이 0을 적는다. 제작진 줄이 포스터 아래 한 줄인지, 잘렸는지 적는다 |
| M-2 | 웹 1440, 실제 계정 | 같은 두 작품. 제작진 줄이 글 묶음 안 한 줄이고 y 차이 0 |
| M-3 | 웹 390, 합성(또는 핀이 많은 실제 작품) | 핀 목록 → 핀 상세 → 뒤로 → 앞으로 → 뒤로를 5번. 매번 연 핀에 초점 |
| M-4 | iOS 시뮬레이터 또는 실기(사람) | 작품 상세 세로 화면에서 제작진 줄이 포스터 아래 한 줄. 글자 크게에서 자리와 글자 높이가 같다. VoiceOver가 전체 제작진을 읽는다. 핀 목록 복귀가 지금처럼 동작한다 |

## 11. 변경 파일 목록

| 파일 | 변경 |
| --- | --- |
| `src/components/content/ContentDetailHero.tsx` | D-2 배치·한 줄·자리 높이 |
| `src/utils/pinListReturn.ts` | `pinListScrollAnchorId` |
| `src/utils/pinListReturn.test.ts` | T-1 |
| `src/hooks/usePinListReturn.ts` | `onScroll` 연결(6장) |
| `src/components/content/ContentCard.tsx` | `testID` |
| `src/components/content/ContentGalleryCard.tsx` | `testID` |
| `scripts/convergenceGuard.test.ts` | T-6 |
| `scripts/qa/contentLibraryAddJourney.cjs` | T-4 |
| `scripts/qa/pinListReturnJourney.cjs` | T-2 |
| `scripts/qa/libraryRecentWatched.cjs` | T-5 |
| `docs/00_ui_style_rules.md` | UI-6.4 한 문장 |
| `docs/README.md`, `docs/00_work_chapters.md`, `docs/development_next_steps.md` | 상태·작업 기록 |

## 12. 범위 밖

- 0024 적용·`get-content-detail`·`add-to-library` 배포·`backfill-content-crew` 실행(사람 결정). 적용하면 서재 경로는 처음부터 저장 제작진으로 그려 자리 자체가 없어진다(162 E-5).
- 제작진 없이 상세가 올 때 한 줄 올라가는 것(162 E-2).
- 회차 목록 복귀의 같은 모양 갱신(`useEpisodeScreenReturn.ts:201-205`). 이번 검증에서 재현 근거가 없다.
- AniList·Kitsu 같은 작품의 여러 등록 카드를 구별하는 표시(154 D-2). 실제 서재에서는 시즌마다 다른 작품이라 드물다.
- 작품 상세를 새로고침·링크로 열면 섹션이 약 3.3초 뒤에 나온다. 서재 전체 조회와 보강 두 차례(약 1.0~2.6초) 뒤에 시청 정보(0.53초)가 이어서 끝나야 해서다. 조회 구조를 바꾸는 일이라 이번에 다루지 않는다. 앱 안에서 카드로 열면 162 실측 0.6~0.9초다.
- iOS 확인(M-4, 사람).

## 13. 확실하지 않음

- 휴대폰 폭에서 두 줄 제작진이 얼마나 흔한지는 표본 둘(하나 재현)만 봤다. D-2는 줄 수를 고정하므로 빈도와 관계없이 밀림을 없앤다.
- F-2 원인은 코드와 실패 기록(위치 같음, 초점만 다름)으로 추정했다. T-2가 수정 전에 실패하지 않으면 멈추고 보고한다.
- `scrollTop`을 바꿨을 때 RN-web 목록이 `onScroll`을 부르는지는 T-2 수정 전 결과로 확인한다.
- 전체 폭 한 줄에 실제 작품의 제작진이 다 들어가는지는 M-1에서 적는다.

## 14. Codex 실행 지시

# ROLE & GOAL
SceneNote(Expo·React Native Web·Supabase) 저장소에서 162 검증 뒤 남은 것을 고친다. 정정 작업이다.
- A. 작품 상세 제작진 줄: 항상 한 줄, 좁은 배치는 포스터 줄 아래 전체 폭, 자리 높이에 글자 확대 반영(D-2)
- B. 핀 목록 복귀: 스크롤 갱신이 보이는 기준 핀을 바꾸지 않게(D-3)
- C. 서재 최근 시청 여정: 카드를 행 식별자로 찾기(D-4)

1장 F-1~F-3 표가 고칠 증상이다.

# READ FIRST
1. `docs/00_ui_style_rules.md`: 웹·앱 공통 UI 규칙. 토큰·44pt·`Alert` 금지·검증 절차는 이 문서를 따른다.
2. 이 명세서 1~13장 전부.
3. `docs/162_detail_watch_hold_progress_share_search_fixes_spec.md`: D-2, 9장 E-1~E-6, 10장 T-9(여정 작성 방식).
4. `src/components/content/ContentDetailHero.tsx` 전체, `app/content/[id].tsx:479-490`·`:596-604`(제작진 내용과 히어로 props).
5. 핀 복귀: `src/hooks/usePinListReturn.ts:45-112`·`:155-180`, `src/utils/pinListReturn.ts:1-50`, `src/stores/pinListReturnStore.ts:42-47`, `scripts/qa/pinListReturnJourney.cjs:300-350`.
6. 서재 카드·여정: `src/components/content/ContentCard.tsx:55-70`, `src/components/content/ContentGalleryCard.tsx:75-90`, `scripts/qa/libraryRecentWatched.cjs:76-90`·`:150-185`·`:245-265`.
7. 제작진 여정: `scripts/qa/contentLibraryAddJourney.cjs:150-160`·`:270-312`.

# 시작 상태 (반드시 유지)
- 기준 브랜치 `ch0-154-161`(162 구현·문서 커밋 뒤). 시작할 때 HEAD와 작업트리를 기록한다.
- 시작할 때 통과 수를 기록한다(2026-12-09 기준 2,494). 린트 경고는 기존 1건(`EpisodeProgressCard.tsx:74`)이다.
- 162의 서재 대기·보러가기 대기·섹션 순서·진행 카드·공유 링크·검색 안내·회차 머리는 그대로 둔다.
- 기존 여정 실패는 `libraryRecentWatched` 1건(T-5 대상)과 `pinListReturnJourney`의 간헐 1건(T-2·T-3 대상)뿐이다. 시작할 때 두 여정을 한 번씩 돌려 기록한다.

# 바꾸면 안 되는 설계 결정
D-1~D-5(4장). 특히 아래를 지킨다.
- 제작진 내용과 읽기 도구 이름은 바꾸지 않는다. 줄 수와 놓는 자리만 바꾼다(D-2).
- 핀 복귀의 `depart`·복원 작업·저장 핀 경로는 바꾸지 않는다. `onScroll` 한 곳만 바꾼다(D-3).
- 서재 카드의 보이는 것과 이름은 바꾸지 않는다. `testID`만 단다(D-4).
- DB·서버·Edge Function을 바꾸지 않는다(D-1).

# STEP 1 — 실패하는 테스트부터
1. T-1·T-6을 해당 파일에 "163 T-n …" 이름으로 더한다.
2. `npm test`로 새 행이 실패하는 것을 눈으로 확인한다. 새 함수가 없어서 생기는 import 실패도 실패로 기록한다.
3. T-2·T-4 사례를 더한다. 162에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 돌리고 결과를 기록한다.
   - T-2는 반드시 실패해야 한다(초점이 첫 보이는 핀). 실패하지 않으면 멈추고 보고한다.
   - T-4는 390 ②③이 실패해야 한다. 나머지는 보존 행으로 표시한다.
4. T-5는 `libraryRecentWatched.cjs`를 고치기 전의 실패 출력을 기록한다.

# STEP 2 — A. 제작진 줄 (D-2)
1. `ContentDetailHero.tsx`를 6장 "히어로 배치"대로 바꾼다.
2. T-4·T-6(해당 부분)이 통과하는지 확인한다.

# STEP 3 — B. 핀 복귀 기준 (D-3)
1. `pinListReturn.ts`에 `pinListScrollAnchorId`를 둔다(6장).
2. `usePinListReturn.ts`의 `onScroll`을 6장 "훅 연결"대로 바꾼다. 다른 줄은 건드리지 않는다.
3. T-1·T-2·T-6(해당 부분)이 통과하는지 확인한다. T-3을 돌린다.

# STEP 4 — C. 서재 카드 식별자와 여정 (D-4)
1. 두 카드의 `상세 보기` 누름 영역에 `testID`를 단다.
2. `libraryRecentWatched.cjs`의 `visibleRows`·`openCard`를 `data-testid`로 바꾼다. 다른 assertion은 그대로 둔다.
3. T-5·T-6이 통과하는지 확인한다.

# STEP 5 — 전체 확인
1. 아래 검증 명령을 돌린다.
2. 웹 export로 T-2~T-5와 10장 "영향 여정"을 돈다.
3. M-1~M-3을 확인한다(UI-13.3~13.5).
   - 실제 계정은 10장 "수동 확인" 머리의 금지 목록을 지킨다.
   - 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다.

# STEP 6 — 문서
- `docs/README.md`: 163 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
- `docs/00_work_chapters.md`: 10장 표에서 CH0-33 아래에 한 행을 더한다.
  `| CH0-34 | [163 작품 상세 제작진 줄·핀 복귀 기준·최근 시청 여정](163_detail_crew_line_pin_return_anchor_recent_journey_fixes_spec.md) | 사람 요청(2026-12-09 162 검증 후속) | <결과>. CH0 종료 조건 2/4 유지 |`
- `docs/00_ui_style_rules.md` UI-6.4 첫 하위 줄에서 "작품 상세의 장르·제작진 줄처럼 버튼 위에 늦게 오는 줄은 자리를 먼저 잡는다." 바로 뒤에 다음 문장을 넣는다: "늦게 오는 줄은 줄 수를 고정해 자리와 높이를 맞춘다. 작품 상세 제작진 줄은 한 줄(말줄임)이고, 버튼이 포스터 아래로 내려가는 좁은 배치에서는 포스터 줄 아래 전체 폭에 둔다(docs/163)."
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내). M-1 y 차이와 잘림 여부, T-2 수정 전 결과, T-3 5회 결과, T-5 결과를 넣는다.
- 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-18 전부 처리한다. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

# 검증 명령
순서대로 전부 통과해야 한다.
```
npm test
npm run typecheck
npm run lint
```
이 Mac은 기본 node가 깨져 있다. 검증 스킬의 Node 24 옵션을 쓴다.
```
PATH=/opt/homebrew/opt/node@24/bin:$PATH python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```
- `npm test`에서 기존 테스트가 하나도 깨지면 안 된다(기준선은 시작할 때 기록한 수).
- 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 다시 쓴다.

# DEFINITION OF DONE
- [ ] T-1·T-6이 수정 전에 실패했고 수정 후 통과한다. 실패 출력을 보고했다
- [ ] T-2가 수정 전에 실패했고(초점이 첫 보이는 핀) 수정 후 통과한다
- [ ] T-3 5회 연속 실행에서 `browser-back-forward` 실패 0
- [ ] T-4 390 ②③이 수정 전에 실패했고, 모든 행이 수정 후 통과한다
- [ ] T-5 `libraryRecentWatched` 7/7 통과
- [ ] 영향 여정과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다
- [ ] typecheck 통과, lint 새 경고 0개
- [ ] 좁은 폭 실제 작품에서 제작진 때문에 상태 자리·버튼 줄이 움직이지 않는다(M-1)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 수동 확인 표(M-1~M-3)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/components/content/ContentDetailHero.tsx
src/utils/pinListReturn.ts
src/utils/pinListReturn.test.ts
src/hooks/usePinListReturn.ts
src/components/content/ContentCard.tsx
src/components/content/ContentGalleryCard.tsx
scripts/convergenceGuard.test.ts
scripts/qa/contentLibraryAddJourney.cjs
scripts/qa/pinListReturnJourney.cjs
scripts/qa/libraryRecentWatched.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/development_next_steps.md
```
영향 여정이 깨지면 고치기 전에 이유를 보고한다. 다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 작업트리, 기준선 통과 수, 두 기존 여정의 시작 결과
2. STEP 1 실패 출력: T-1·T-6 행마다 한 줄, T-2·T-4·T-5의 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint`
4. T-2~T-5와 영향 여정의 수정 후 결과. T-3 5회 결과
5. UI-13.2 검사 결과
6. 수동 확인 표(M-1~M-3)와 E-1~E-18 대응. M-1은 새로고침마다 상태 자리·버튼 줄 y 차이와 제작진 잘림 여부
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안. 커밋은 하지 않는다.
   - A: 제작진 줄(D-2)과 T-4
   - B: 핀 복귀 기준(D-3)과 T-1·T-2
   - C: 서재 카드 식별자·최근 시청 여정(D-4)과 T-5
   - 문서
   - 여러 묶음이 함께 바꾸는 파일(`convergenceGuard.test.ts`)을 적는다
9. 사람이 할 일
   - M-4(iOS).
   - 0024 적용·`get-content-detail`·`add-to-library` 배포·`backfill-content-crew` 실행 결정(12장).
   - 160·161·162에서 남은 일: `resolve-person-names` 재배포, 160 M-3·M-4·M-5·M-7, 161 M-4·M-5, 162 M-6.

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.**
  - 예외는 T-5의 카드 찾기 방식 변경뿐이다. 기대 순서는 바꾸지 않는다.
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.
