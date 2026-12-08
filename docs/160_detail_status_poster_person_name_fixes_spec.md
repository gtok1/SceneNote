# 160. 화면 점검 정정 묶음 — 작품 상세 상태 자리·포스터 확대·인물 한글 이름·홈 첫 화면·공유 링크·핀 회차 표기

작성일: 2026-12-07 (2026-12-08 결정 대기 항목을 합쳐 다시 씀)
대상 브랜치 기준: main (`8513f75`) + 미커밋 154~159·"148 후속"·포스터 확대(2026-12-07 작업 기록) 작업트리. 커밋돼 있어도 내용은 같다.
선행 문서: [공통 UI](00_ui_style_rules.md) UI-6.4·UI-9·UI-10, [146 작품 상세의 라이브러리 추가](146_content_library_add_recovery_fixes_spec.md), [153 같은 일은 한 곳에서](153_implementation_convergence_fixes_spec.md), [38 일본 인물 한글 이름](38_japanese_person_korean_name_spec.md) D-5, [159](159_input_hint_library_load_profile_name_fixes_spec.md) 12·15장, [32 홈](32_home_modern_redesign_spec.md) D-7, [136 홈 최근 핀](136_home_recent_pins_read_recovery_fixes_spec.md) D-1, [143 홈 이어보기](143_home_continue_watching_recovery_fixes_spec.md) F-2, [157](157_resume_episode_flow_usage_fixes_spec.md)·[158](158_person_name_detail_order_card_usage_fixes_spec.md) 12장
챕터: CH0 · 계획: CH0-31 · 계기: 사람 요청(2026-12-07 4차 화면 점검 6건 + 2026-12-08 "결정 대기 항목을 합쳐 개선" 요청)

> F-1~F-6은 2026-12-07 로그인한 실제 계정으로 웹 375·1440을 4차 점검하며 찾았다. F-7~F-11은 157~160 12장에 "사람 결정 대기"로 남겼던 항목이다. 2026-12-08 사람이 이 명세에 합쳐 정하라고 했다. 정한 결과 바꾸지 않기로 한 항목은 D-13에 적는다.

## 1. 문제 정의

| # | 화면 | 사용자가 겪는 증상 |
|---|---|---|
| F-1 | 작품 상세(서재·홈·핀에서 연 작품) | 처음 열면 `에피소드 보기`·`핀 목록`·`목록으로`가 먼저 보이고, 약 1.6초 뒤 상태 버튼 묶음이 그 위에 끼어들며 버튼 줄이 122px 아래로 밀린다(375 실측: 화면 2.7초, 상태 4.3초). `에피소드 보기`를 누르려던 손가락이 `보는 중`·`완료`에 닿아 상태가 바뀔 수 있다. 서재 조회가 실패하면 상태 버튼도, 안내도, 다시 불러오기 버튼도 없다 |
| F-2 | 포스터 확대(AniList 작품) | 확대한 포스터가 흐리다. 230×320 이미지를 화면 크기로 늘린다. TMDB 작품은 원본으로 열려 선명하다 |
| F-3 | 포스터 확대(웹) | AniList 작품은 `저장·공유할 이미지 파일을 불러오지 못했어요.`만 나온다. `다시 불러오기`를 눌러도 같은 실패가 반복된다. Kitsu 작품도 같다. 파일만 실패해도 보이는 이미지가 작은 이미지로 바뀌거나 다시 그려진다 |
| F-4 | 포스터 확대(앱) | 보기만 해도 원본 이미지 파일을 한 번 더 내려받는다. 화면 표시용 다운로드와 별개다 |
| F-5 | 인물 탭 | `한글 이름이 없는 인물 1명은 인물 상세에서 이름을 넣을 수 있어요.`가 누구인지 말하지 않는다. 실제 계정에서 그 인물은 16명 중 14번째 카드였다 |
| F-6 | 인물 탭 ↔ 인물 상세 | 목록 카드는 `長瀬智也`, 같은 인물의 상세는 `長瀬智也(나가세 토모야)`다. 상세를 봐도 목록은 그대로이고, 목록의 자동 채우기는 30일 동안 다시 묻지 않는다 |
| F-7 | 홈(웹 375×812, 실제 계정) | `이어보기` 첫 카드가 y=784에서 시작하는데 하단 탭이 y=750이다. 첫 화면에 이어보기 카드가 하나도 보이지 않는다. 그 위는 최근 핀 3장(y=244·388·532)과 `다시 불러오기` 버튼 2개다. 다음 회차로 가는 가장 잦은 동작이 스크롤 뒤에 있다(1440×900에서는 첫 카드가 y=516에 보인다) |
| F-8 | 홈·프로필·인물 탭·인물 상세·설정(구독 OTT·공유 링크) | 오류가 없어도 `최근 핀 다시 불러오기`·`이어보기 다시 불러오기`·`감상 기록 다시 불러오기`·`좋아하는 인물 다시 불러오기`·`구독 OTT 다시 불러오기`·`공유 링크 다시 불러오기`가 늘 있다(44px 알약). 문제가 생긴 것처럼 보이고, 홈에서는 이어보기를 더 아래로 민다. 서재·작품 상세·회차 카드의 같은 버튼은 오류가 났거나 누른 뒤에만 나온다 |
| F-9 | 라이브러리 공유 | 같은 목록을 다시 공유할 때마다 새 링크가 생긴다. 실제 계정 공유 링크 18개 중 같은 제목이 여럿이라(159 점검) 관리 화면에서 어느 링크를 멈춰야 하는지 알 수 없다 |
| F-10 | 포스터 확대(웹) | 브라우저 뒤로 가기를 누르면 확대 화면이 닫히고 페이지도 앞 화면(예: 서재)으로 간다 |
| F-11 | 핀 상세·핀 작성 ↔ 핀 탭·홈 | 같은 핀이 상세·작성에서는 `시즌 1 · 2화`, 핀 탭·홈 카드에서는 `2화`다. 특별편은 `시즌 0 · 3화` ↔ `특별편 · 3화`이고, 시즌을 모르면 상세에 `시즌 ? · 2화`가 나온다 |

## 2. 근본 원인

**F-1.** `app/content/[id].tsx:563-568`
```tsx
{externalResult || libraryItem ? <>
  {libraryItem || libraryAddReady ? <WatchStatusControl … /> : <Text …>{library.isError ? "…확인하지 못했어요…" : "…확인하고 있어요."}</Text>}
  {showLibraryRecovery ? <ReadRetryButton subject="내 목록" … /> : null}
</> : null}
```
- 서재에서 연 작품은 `externalResult`가 `null`이다. `libraryItem`은 `useLibrary("all")`(`:123`)이 끝나야 생긴다. 그 전에는 이 묶음 전체가 없다.
- 바로 아래 `ContentActionBar`(`:569`)는 `!externalResult`라 처음부터 있다. 상태 묶음이 나중에 위에 끼어들어 버튼 줄을 민다(375: `에피소드 보기` y=253 → 375, 상태 버튼 줄 y=283. 겹치는 14px에서 누르면 상태 버튼이 눌린다).
- 같은 조건에서 서재 조회가 실패하면 `libraryItem`이 끝까지 없어 묶음이 그려지지 않는다. 그 안의 `ReadRetryButton`도 함께 없다.
- 검색에서 연 작품(`externalResult` 있음)은 대기 중 안내 한 줄이 버튼 묶음으로 바뀌며, 두 높이 차이만큼 아래 버튼(바로 보기·작품 정보 다시 불러오기)이 밀린다.

**F-2.** AniList 포스터 주소는 서버가 `coverImage.large`로 저장한다(`supabase/functions/_shared/externalContent.ts:566`, `recommendationProviders.ts:917`, `search-person-content/index.ts:325`). 이 값의 경로는 `/cover/medium/`(약 230px 폭)이다. 같은 파일 이름의 `/cover/large/`(약 460px 폭)가 있다(2026-12-07 확인: `bx1` 230×320 → 460×640). `src/utils/posterSource.ts:2`는 TMDB 주소만 원본으로 바꾼다.

**F-3.** 웹에서 파일 준비는 `fetch`다(`src/utils/posterFileData.ts:35`). 이미지 서버의 응답 헤더가 다르다(2026-12-07 curl·브라우저 확인).

| 서버 | `Origin` 없는 요청(`<img>`) | `Origin` 있는 요청(`fetch`) | 결과 |
|---|---|---|---|
| TVmaze `static.tvmaze.com` | 허용 헤더 `*` | `*` | 항상 읽힌다 |
| AniList `s4.anilist.co` | 허용 헤더 없음, `Vary` 없음 | 요청 출처 허용 | `<img>`로 받은 사본이 브라우저 캐시에 남으면 `fetch`가 그 사본을 써서 실패한다. `cache: "no-store"`면 200 |
| TMDB `image.tmdb.org` | 허용 헤더 없음, `Vary` 없음 | `*` | AniList와 같은 구조. 같은 조건에서 실패할 수 있다(쿼리를 붙인 주소에서 재현) |
| Kitsu `media.kitsu.app` | 없음 | 없음 | 웹에서는 읽을 수 없다 |

- 카드 썸네일이 같은 AniList 주소를 `<img>`로 이미 받아 두므로, 확대 화면의 `fetch`는 처음부터 실패한다.
- `src/components/content/PosterViewer.tsx:86-90`: 파일 실패 때 대체 이미지가 있으면 `onFallback()`으로 **보이는 이미지를 바꾼다.** TMDB는 원본 → w500으로 흐려지고, 대체 이미지도 캐시 사본이라 다시 실패한다.
- `:98-103` `retry`는 이미지와 파일을 함께 다시 읽는다. 파일만 실패해도 이미지가 다시 그려진다. Kitsu는 몇 번을 눌러도 실패한다.

**F-4.** `PosterViewer.tsx:77-96`은 플랫폼과 관계없이 화면을 열자마자 `preparePosterFile`을 부른다. 앱(`src/utils/posterFile.native.ts:21`)은 그 자리에서 원본 바이트를 받아 메모리에 둔다. 화면 표시는 `expo-image`가 따로 받는다. 웹이 미리 준비하는 이유(`navigator.share`는 누른 직후에만 열린다, `posterFile.ts:31`)가 앱에는 없다.

**F-5.** `src/utils/personKoreanName.ts:56-59` `missingKoreanNameNotice`는 개수만 만든다. `app/(tabs)/people.tsx:314`는 그 문장을 글자로만 보인다.

**F-6.**
- 인물 상세(`app/people/[id].tsx:410-416`)는 서버가 돌려준 `name_ko`를 화면에만 쓴다. 좋아하는 인물 행에 반영하지 않는다.
- 목록의 자동 채우기(`src/hooks/usePeople.ts:140-151`)는 서버 결과가 없으면 `{ name_ko: null }`로 `applyResolvedKoreanName`을 불러 `name_ko_checked_at`만 지금으로 바꾼다. 이후 30일(`KOREAN_NAME_RECHECK_DAYS`) 동안 후보에서 빠진다.
- 서버 `supabase/functions/resolve-person-names/index.ts:91-93`은 한 사람 조회가 실패해도 `name_ko: null`을 돌려준다. "찾아봤는데 없다"와 "찾지 못했다"가 같은 응답이다.
- 점검 중 인물 탭을 열었을 때 이 자동 채우기가 실제로 1회 호출되고 2명의 `name_ko_checked_at`이 바뀌었다. 長瀬智也는 그 뒤에도 목록에서 한글 이름이 없었다.
- 목록 표시 `formatPersonName`(`src/utils/japaneseName.ts:32-40`)은 이름에 일본어 표기가 없으면 `name_ko`를 쓰지 않는다. 일본어 표기가 아닌 인물에 `name_ko`를 써도 목록은 바뀌지 않는다.

**F-7.** `app/(tabs)/index.tsx:103-152`(최근 핀 묶음)가 `:154-199`(이어보기 묶음)보다 앞에 있다. 32 D-7은 리디자인 때 순서를 "지금 그대로" 두기로 했고 136 D-1이 이를 이어받았다. 사용 빈도로 정한 순서가 아니다. 375에서 최근 핀 카드는 한 줄에 하나(약 144px)라 3장이 약 430px를 차지한다. 화면 명세(`docs/11` SCR-003)는 "첫 섹션은 최근 핀 또는 보는 중", "핀 없는 경우 보는 중을 우선"이라 이어보기를 먼저 두는 것과 어긋나지 않는다.

**F-8.**
- 늘 그리는 곳: `app/(tabs)/index.tsx:105-107`·`:164-166`, `app/(tabs)/profile.tsx:346`, `app/(tabs)/people.tsx:303`, `app/people/[id].tsx:571`, `app/settings/subscribed-otts.tsx:48`, `app/settings/library-shares.tsx:110`. 143 F-2가 "조건부 버튼이 사라져 초점이 BODY로 간다"를 고치면서 버튼을 늘 두는 쪽을 골랐다.
- 조건부로 그리는 곳: 서재 `app/(tabs)/library.tsx:146-164`(`showReadRecovery`), 작품 상세 `app/content/[id].tsx:247-274`(`showLibraryRecovery`), 회차 카드 `src/components/content/EpisodeProgressCard.tsx:91-108`(`showReadRetry`). "오류가 났거나 이 범위에서 누른 뒤에는 남는다"라서 초점도 지킨다. 같은 일을 화면마다 다르게 한다.
- 화면 명세 SCR-003의 오류 상태도 "성공한 섹션은 유지하고 실패 섹션만 재시도"다.

**F-9.** `src/services/libraryShare.ts:111` `createLibraryShare`는 매번 `create-library-share`를 부르고, 직접 저장 경로(`:201`)도 매번 `insert`한다. 같은 사람의 같은 목록을 찾지 않는다.
- 공유 행은 만든 순간의 `library_item_ids`(요청 순서 그대로)와 `filters`(받은 그대로)를 저장한다(`supabase/functions/create-library-share/index.ts:54-73`, `:105-108`). 받는 쪽은 그 id들의 지금 값을 읽는다(`get-library-share`).
- 그래서 작품·순서·조건이 같으면 새 링크와 기존 링크가 같은 화면을 보여 준다.
- 제목은 서버(`create-library-share/index.ts:99-103`)와 앱(`libraryShare.ts:260`)이 같은 규칙으로 다듬는다.
- 본인 행 읽기는 기존 정책 `library_shares_select_own`(`supabase/migrations/0012_library_shares.sql:23-26`)으로 된다.

**F-10.** `src/components/content/PosterViewer.tsx:32-36`은 웹에서 `popstate`를 받으면 닫기만 한다. 열 때 브라우저 기록 칸을 만들지 않으므로, 뒤로 가기는 앞 화면 기록으로 이동한다. `src/hooks/usePosterViewer.ts`는 상태만 들고 있다.

**F-11.** `src/utils/pinContext.ts:12` `resolvePinContext`가 `시즌 ${season_number ?? "?"} · ${n}화`를 직접 만든다. 목록·홈·공유 카드는 `src/utils/pinLabels.ts:4` `formatPinEpisodeLabel`(시즌 1 생략, 0은 `특별편`, 시즌 모름은 생략)을 쓴다. 핀 상세(`app/pins/[id].tsx:125`)와 작성(`src/components/pins/PinComposer.tsx:307`)이 앞의 값을 보인다. 157 12장은 "QA 여정 두 개가 상세 문구에 기댄다"는 이유로 맞추기를 미뤘다.

## 3. 재현 시나리오

1. 웹 375에서 서재 → 아무 시리즈 카드 → 상세. 처음 1~2초 동안 `에피소드 보기` 위에 상태 버튼이 없다가 생기며 버튼 줄이 내려간다(F-1). 개발자 도구에서 `user_library_items` 요청을 503으로 막고 새로고침하면 상태 자리에 아무것도 없다.
2. 서재에서 AniList 작품(예: 단다단) 카드의 `… 포스터 확대`. 이미지가 흐리고(`naturalWidth` 230), 아래에 `저장·공유할 이미지 파일을 불러오지 못했어요.`가 나온다. `다시 불러오기`를 눌러도 같다(F-2·F-3).
3. 개발자 도구 콘솔에서 `await fetch("<그 AniList 주소>", { credentials: "omit" })` → `Failed to fetch`. `{ cache: "no-store" }`를 더하면 200(F-3).
4. 인물 탭. 안내 문장을 읽고 해당 인물을 찾으려면 카드를 하나씩 봐야 한다(F-5). 長瀬智也 카드를 열면 `(나가세 토모야)`가 보이고, 뒤로 오면 목록은 그대로다(F-6).
5. 웹 375×812에서 홈. 첫 화면에 이어보기 카드가 없고, 오류가 없는데 `최근 핀 다시 불러오기`·`이어보기 다시 불러오기`가 있다(F-7·F-8). 프로필, 설정 > 구독 OTT·공유 링크도 같다.
6. 서재에서 같은 필터로 `공유`를 두 번 누른다. 프로필 > 공유 링크에 같은 제목 링크가 두 줄 생긴다(F-9). **링크를 만드는 동작이라 실제 계정에서는 하지 않는다. 합성 환경에서 본다.**
7. 웹에서 서재 → 작품 상세 → `… 포스터 확대` → 브라우저 뒤로. 상세가 아니라 서재가 나온다(F-10).
8. 시즌이 하나인 작품의 핀을 연다. 상세는 `시즌 1 · 2화 · 14:32`, 핀 탭 카드는 `2화`다(F-11).

## 4. 설계 결정

### D-1. DB·마이그레이션을 바꾸지 않는다. 서버 변경은 `resolve-person-names` 응답의 실패 표시 하나다
- 새 테이블·칸·RLS·새 Edge Function·이미지 중계 서버를 만들지 않는다.
- 저장은 기존 `applyResolvedKoreanName`(본인 행, `name_ko_source`가 `null`·`kana`·`romaji`일 때만 갱신)만 쓴다.
- 공유 재사용(D-10)은 앱이 기존 읽기 정책으로 본인 링크를 찾는다. `create-library-share`는 바꾸지 않는다.
- `resolve-person-names`는 재배포가 필요하다. 재배포 전에도 앱은 지금처럼 동작한다(E-30).

### D-2. 작품 상세의 상태 자리는 `contentDetailStatusSlot` 하나가 정한다 (F-1)
- `src/utils/contentDetailView.ts`에 판정 함수와 문구 상수를 둔다(6장). `app/content/[id].tsx`는 결과대로 그린다.
- **대기(`loading`)**: 서재 조회가 끝나기 전. 최종 모양과 같은 자리·높이의 `WatchStatusControl`을 비활성으로 그린다.
  - 모델: 서재에서 연 작품은 `createWatchStatusControlModel([], true)`(4개 + 추천·비추천), 검색에서 연 작품은 `createWatchStatusControlModel([], false)`(추가 안내 줄 포함).
  - 제목 자리에 `내 목록 등록 여부를 확인하고 있어요.`(지금 문구)를 보이고 `accessibilityLiveRegion="polite"`.
  - 모든 버튼 `disabled`·`aria-disabled`, 선택 표시 없음. 묶음에 `aria-busy`. 눌러도 저장 요청이 없다.
  - 겉모양은 지금의 `pending`과 같은 흐림(투명도 0.6)이다. 새 색·크기를 만들지 않는다.
- **오류(`error`)**: 지금 검색 경로의 안내 한 줄 + `ReadRetryButton subject="내 목록"`. 서재 경로는 새 문구 `내 상태를 불러오지 못했어요. 다시 불러와 주세요.`를 쓴다. 상태 버튼은 그리지 않는다.
- **버튼(`control`)**, **없음(`none`)**은 지금과 같다.
- 다시 불러오기 버튼은 지금 규칙(`showLibraryRecovery`)을 두 경로에 똑같이 쓴다. 성공 뒤에도 남아 초점을 지킨다(153).
- `focusRef`(추가 실패 뒤 초점 받을 제목)는 지금처럼 `control`이고 서재에 없을 때만 단다.

### D-3. AniList `/cover/medium/` 포스터는 `/cover/large/`로 연다 (F-2)
- `getPosterSource`가 `^https://s\d+\.anilist\.co/file/anilistcdn/media/(anime|manga)/cover/medium/<파일>$`를 `/cover/large/<파일>`로 바꾸고, 원래 주소를 `fallbackUri`로 둔다. TMDB 규칙과 같은 모양이다.
- 큰 이미지가 없거나 실패하면 지금의 `onError` → `onFallback` 경로가 원래 주소로 돌아간다.
- 카드·상세 썸네일 주소와 서버 저장값은 바꾸지 않는다. 확대할 때만 큰 이미지를 받는다.

### D-4. 포스터 파일은 `posterFilePlan`이 정한 때에만 준비하고, 파일 실패는 보이는 이미지를 바꾸지 않는다 (F-3·F-4)
- `src/utils/posterSource.ts`에 `posterFilePlan(platform, uri)`를 둔다(6장).
  - 웹·Kitsu 주소 → `"open-original-only"`: 파일을 요청하지 않는다. 안내 `이 포스터는 브라우저에서 바로 저장·공유할 수 없어요. 원본 이미지를 열어 저장해 주세요.`와 `원본 이미지 열기`만 보인다. `다운로드`·`이미지만 공유`·`다시 불러오기`는 없다(이미지 자체가 실패했을 때만 `다시 불러오기`).
  - 웹·그 밖 → `"after-image"`: 이미지가 화면에 뜬 뒤(`onLoad`) 파일을 준비한다. `navigator.share`를 누른 순간 바로 부르기 위해 미리 준비하는 것은 지금과 같다.
  - 앱 → `"on-action"`: 열 때는 준비하지 않는다. `다운로드`·`이미지만 공유`를 처음 누를 때 준비하고, 같은 화면에서는 다시 쓴다.
- 웹 파일 읽기(`src/utils/posterFile.ts`)는 기본 캐시로 한 번 읽고, 실패하면(중단 제외) `cache: "no-store"`로 한 번만 다시 읽는다. 캐시에 허용 헤더 없는 사본이 있는 서버(AniList·TMDB)를 위한 것이다. 주석: "Image CDNs send CORS headers only to requests with Origin and omit Vary: Origin; an <img> copy in the HTTP cache breaks fetch, so read the network copy once (docs/160 D-4)".
- **파일 실패는 `onFallback`을 부르지 않는다.** 대체 이미지 전환은 이미지 `onError`에서만 한다.
- `다시 불러오기`는 실패한 것만 다시 한다. 이미지가 실패했으면 이미지를(웹은 그 뒤 파일도), 파일만 실패했으면 파일만 다시 읽는다. 파일만 다시 읽을 때 이미지를 다시 그리지 않는다.
- 앱에서 준비가 실패하면 알림 줄에 `fetchPosterImage`의 오류 문구를 보이고 버튼은 그대로 둔다. 다시 누르면 다시 준비한다.

### D-5. 인물 탭 안내 아래에 이름 바로가기를 둔다 (F-5)
- `src/utils/personKoreanName.ts`에 `missingKoreanNamePeople(favorites, limit = 3)`를 더한다(6장). 안내 문장(`missingKoreanNameNotice`)은 그대로다.
- `people.tsx`는 안내 아래에 앞 3명의 이름 버튼을 한 줄(넘치면 줄바꿈)로 둔다. 남은 사람이 있으면 `외 N명`을 글자로 붙인다.
  - 버튼 글자: 카드와 같은 표시 이름(`formatPersonName(person).name`), 한 줄 줄임.
  - 버튼 이름: `${표시 이름} 한글 이름 넣기`. 누르면 카드와 같은 `openPerson(person)`.
  - 글자 버튼 모양(`typography.label`, `colors.primary`), 높이 44 이상. 새 토큰을 만들지 않는다.
- 순서는 안내가 세는 목록(`mergedFavorites`)의 순서다. 분류 필터와 관계없다.

### D-6. 인물 상세가 받은 자동 한글 이름을 좋아하는 인물 행에 한 번 맞춘다 (F-6)
- `shouldSyncFavoriteKoreanName(favorite, detail)`이 참이면 `applyResolvedKoreanName(favorite.id, { name_ko, name_ko_source })`를 조용히 한 번 부르고 `["favorite-people", userId]`를 무효화한다(6장).
- 일본어 표기 인물(`formatPersonName(favorite).readingStatus`가 `missing`·`estimated`)에만 쓴다. 그 밖의 인물은 목록이 `name_ko`를 쓰지 않아 써도 보이는 것이 없고 저장만 는다. 자동 채우기 대상(`selectFavoritesNeedingKoreanName`)과 같은 범위다.
- 훅 `useFavoriteKoreanNameSync(detail, favorites)`를 `src/hooks/usePeople.ts`에 둔다. `app/people/[id].tsx`는 조기 반환보다 위에서 부른다.
- 같은 화면에서 같은 인물은 한 번만 쓴다(성공·실패 무관). 실패는 조용히 넘긴다. 화면 표시는 지금도 `pickKoreanName`이 상세 값을 쓰므로 바뀌지 않는다.
- 직접 입력(`user`)과 제공처 이름(`tmdb`·`alias`)은 건드리지 않는다. 서버 쪽 조건(`name_ko_source is null or in (kana, romaji)`)과 같은 범위다.
- 새 요청을 만들지 않는다. 상세가 이미 받은 값을 쓴다(38의 "백필에 `get-person-detail` 재사용" 기각과 겹치지 않는다).

### D-7. 서버가 "찾지 못했다"고 표시한 사람은 확인 시각을 남기지 않는다 (F-6)
- `resolve-person-names`의 한 사람 `catch`는 `{ …person, name_ko: null, name_ko_source: null, failed: true }`를 돌려준다. 정상 결과에는 `failed`를 넣지 않는다.
- 앱은 `planKoreanNameBackfill(candidates, results)`(6장)로 반영할 행만 고른다. `failed: true`이거나 응답에 없는 사람은 쓰지 않는다. 앱을 다시 열거나 목록 캐시가 지난 뒤 다시 묻는다.
- 쓸 행이 하나도 없으면 좋아하는 인물 목록을 무효화하지 않는다. 바뀐 것이 없는데 다시 읽어 같은 후보를 또 묻지 않게 한다.
- 38 D-5의 "못 찾았으면 `name_ko_checked_at = now`만"을 "서버가 찾아보고 없다고 답했으면"으로 좁힌다.

### D-8. 홈 섹션 순서는 이어보기 → 최근 핀 → 곧 방영 시작이다 (F-7)
- `index.tsx`의 이어보기 묶음(`:154-199`: 제목·전체 보기, 다시 불러오기 자리, 안내·스켈레톤·카드·빈 상태)을 최근 핀 묶음(`:103-152`) 앞으로 통째로 옮긴다. 두 묶음 안의 내용·문구·주소·파라미터는 바꾸지 않는다.
- 32 D-7·136 D-1의 "섹션 순서 유지"만 이 결정으로 바꾼다. 나머지(전체 보기 주소, 카드 파라미터, 최근 3개, 공개 범위, 스포일러 가림)는 그대로다.
- 최근 핀이 없을 때 안내(`이어보기에서 회차를 고르고 시간과 메모를 남기면 여기에 모여요.`)는 바로 위 이어보기를 가리키게 되어 그대로 둔다.

### D-9. 읽기 다시 불러오기 버튼은 복구가 필요할 때 나타나고, 이번 방문에 나타났으면 떠날 때까지 남는다 (F-8)
- 규칙 하나를 `src/utils/readRetry.ts`(순수 함수)와 `src/hooks/useReadRecoveryVisibility.ts`(훅)에 둔다(6장).
  - 복구 필요 = 읽기 오류, 또는 캐시 없이 오프라인 대기(`isPaused && data === undefined`, `isInitialPinListReadPaused`와 같은 뜻).
  - 복구가 필요해지거나 사용자가 누르면 그 범위(사용자 id + 버튼 대상)를 기억한다. 기억한 범위에서는 복구가 끝나도 버튼이 남는다(143 F-2의 초점 보존). 화면을 떠나면(포커스를 잃으면) 잊는다.
- 늘 그리던 7곳(F-8 원인 목록)은 이 훅으로만 버튼을 그린다. 누름 처리는 `keep()`을 먼저 부르고 지금 함수를 그대로 부른다. 문구·모양·비활성 조건·요청 잠금은 바꾸지 않는다.
- 버튼을 감싼 `View`가 버튼과 오류 안내만 담고 있으면 그 `View`도 버튼이 보일 때만 그린다. 빈 여백(예: `styles.pinRead`의 아래 여백)을 남기지 않는다. 오류 안내는 오류일 때만 나오고 오류면 버튼도 보이므로 함께 빠지지 않는다.
- 서재·작품 상세(`내 목록`)·회차 카드는 이미 같은 규칙이라 코드를 옮기지 않는다(12장).
- 작품 상세 `작품 정보 다시 불러오기`, 인물 상세 `인물 정보 다시 불러오기`는 읽기 복구가 아니라 저장된 정보를 제공처에서 새로 받는 수동 갱신이다. 지금처럼 늘 둔다.
- 당겨서 새로고침(`usePullToRefresh`)은 그대로다.

### D-10. 같은 목록을 다시 공유하면 기존 링크를 다시 쓴다 (F-9)
- `createLibraryShare`는 `libraryItemIds`가 있을 때 먼저 본인 링크를 한 번 찾는다. `library_shares`에서 `owner_user_id = 본인`, `title = 다듬은 제목`, `item_count = 작품 수`, `created_at` 내림차순 20개를 읽는다. 고르기는 `pickReusableLibraryShare`(6장)가 한다.
- 고른 링크가 있으면 만들기 요청(`create-library-share`·직접 `insert`)을 하지 않고 그 링크를 `reused: true`로 돌려준다. 없으면 지금처럼 만든다(`reused: false`).
- 찾기 요청이 실패하면 조용히 만들기로 넘어간다. 공유를 막지 않는다. 로그인 사용자를 모르면 찾지 않는다.
- 같다는 기준: 작품 목록(`library_item_ids`, 순서까지), 조건(`LibraryShareFilters` 7개 값), 제목, 만료되지 않음. 조건이 같아도 작품이 바뀌었으면 새 링크다(159 12장의 "공유 의미가 바뀐다"는 걱정은 이 기준으로 풀린다).
- 화면 문구는 `libraryShareResultMessage`(6장)가 정한다. 새로 만든 경우의 문구는 지금과 같다. 재사용이면 관리 목록을 무효화하지 않는다(새 행이 없다).
- 이미 있는 중복 링크는 지우지 않는다. 이미 보낸 링크가 끊긴다. 사람이 관리 화면에서 멈춘다.
- 옛 방식(`contentIds`만) 공유는 재사용하지 않는다.

### D-11. 포스터 확대는 웹에서 브라우저 기록 한 칸을 갖는다 (F-10)
- `usePosterViewer`가 기록을 맡는다(6장). `PosterViewer`의 `popstate` 효과(`:32-36`)는 지운다. `PosterViewer`는 `onClose`만 부른다.
- 열 때(웹): 지금 기록 상태를 그대로 복사해(`{ ...history.state }`, 라우터 `id` 포함) 같은 주소로 한 칸 쌓는다. 라우터는 같은 `id`라 같은 화면으로 본다.
- 브라우저 뒤로: 확대만 닫는다. 페이지는 그대로다.
- 닫기·Esc: 아직 그 칸 위에 있으면(`history.state.id`가 연 때와 같음) `history.back()`으로 그 칸을 치우고 닫는다. 닫은 뒤 뒤로 가기 한 번이 지금처럼 앞 화면으로 간다.
- 화면 이동·포커스 잃음으로 닫힐 때는 기록을 건드리지 않는다. 이동을 되돌리지 않기 위해서다.
- 앱은 기록 호출이 없다. 안드로이드 뒤로는 지금처럼 `onRequestClose`다.
- 다른 겹침 화면 11곳(서재 필터 시트·진행 편집, 검색 필터 시트, 연도 선택, 추천·비슷한 작품 빠른 보기, 추천 제외, 테마 줄이기, 인물 상태 메뉴, 취향 카드 미리보기)은 바꾸지 않는다.
  - 서재 필터 적용은 주소를 바꾸고(`library.tsx:386` `router.setParams`), 빠른 보기의 `상세 보기`는 화면을 옮긴다(`search.tsx:1667`).
  - 그 위에 기록 칸이 있으면 뒤로 가기가 적용·이동을 되돌린다.
  - "전체 화면 보기만 기록 칸을 갖는다"를 UI-10에 적는다.

### D-12. 핀 회차 표기는 `formatPinEpisodeLabel` 하나로 만든다 (F-11)
- `resolvePinContext`의 회차 라벨을 `formatPinEpisodeLabel`로 만든다(6장). 영화(`영화`)와 오류 처리는 그대로다.
- 결과: 시즌 1 `2화`, 시즌 2 `시즌 2 · 2화`, 특별편 `특별편 · 3화`, 시즌 모름 `2화`.
- 서재 카드의 `시즌 1 · 2화까지 시청`(`src/utils/lastWatchedEpisode.ts:9`)은 핀 표기가 아니라 바꾸지 않는다(12장).

### D-13. 결정 대기 항목 중 바꾸지 않는 것
- **서재 카드마다 출연진을 따로 부르기**(159 12장): 그대로 둔다.
  - 각 요청은 서버 저장본(`external_search_cache`, `get-content-detail`)을 읽는다. 카드는 출연 줄 높이를 미리 잡아(`ContentCast.tsx:36`·`:39`) 화면이 밀리지 않는다.
  - 묶어 읽으려면 그 저장 표가 앱 읽기를 막고 있어(RLS 켜짐, 허용 정책 없음) 새 서버 함수나 `contents` 칸이 필요하다. 효과(출연 줄이 따로 채워짐)에 비해 멈춤 조건이 크다.
  - CH1에서 운영 호출 수를 본 뒤 다시 본다.
- **`favorite_people` 저장 이름**(158 12장): 일괄로 고치지 않는다. 실제 계정에서 관찰된 것은 일본 인물뿐이고 D-5~D-7이 그 길을 고친다. 한국·영어 표기 행이 관찰되면 그때 사람이 정한다.
- **포스터 밖 겹침 화면의 웹 뒤로 가기**: D-11.
- **"다시 불러오기" 상시 노출**(143 F-2) → D-9, **홈 순서**(32 D-7) → D-8, **핀 시즌 표기**(157 12장) → D-12, **공유 링크 중복**(159 12장) → D-10으로 정했다.

> D-N은 바꾸면 안 된다. 바꿔야 한다고 판단되면 구현하지 말고 보고한다.

## 5. 기각한 대안

| 대안 | 기각 이유 |
|---|---|
| 상태 자리에 빈 공간(높이만)을 둔다 | 무엇을 기다리는지 보이지 않는다. 같은 모양의 비활성 버튼이 자리와 뜻을 함께 알린다 |
| 서재 조회가 끝날 때까지 `ContentActionBar`도 숨긴다 | 회차·핀으로 바로 가는 사람을 1~2초 더 기다리게 한다 |
| 상태 자리를 버튼 줄 아래로 옮긴다 | 39·158이 정한 섹션 순서를 바꾼다. 버튼 줄 아래 요소(바로 보기·작품 정보 다시 불러오기)가 대신 밀린다 |
| 웹 파일을 항상 `cache: "no-store"`로 읽는다 | TVmaze처럼 캐시가 맞는 서버도 매번 두 번 받는다. 실패 때 한 번만 다시 읽어도 결과가 같다 |
| 이미지를 Supabase Edge Function으로 중계한다 | 새 서버 함수와 트래픽 비용이다. 챕터 멈춤 조건이다 |
| AniList 확대 이미지를 서버 저장값(`coverImage.extraLarge`)으로 바꾼다 | 서버 3곳과 저장된 행 전부를 바꿔야 한다. 썸네일까지 커진다 |
| Kitsu도 일단 `fetch`해 보고 실패하면 안내한다 | 열 때마다 실패할 요청을 보내고 콘솔 오류를 남긴다. Kitsu는 허용 헤더를 전혀 주지 않는다 |
| 앱에서 `expo-image` 캐시 파일을 그대로 저장한다 | 캐시 경로 API가 플랫폼마다 다르고 이 환경에서 확인할 수 없다 |
| 인물 탭 안내를 눌러 "한글 이름 없음"만 거르는 필터를 만든다 | 새 필터 상태와 빈 화면 문구가 생긴다. 실제 계정은 1명이다. 바로가기 3개로 충분하다 |
| 인물 상세에서 바로 한글 이름 입력창을 연다 | 상세의 기존 `한글 이름 넣기` 버튼이 같은 일을 한다. 들어가자마자 입력창이 열리면 이름을 확인하러 들어온 사람에게 방해된다 |
| 자동 채우기의 30일 재확인을 줄인다 | 실패와 "없음"이 섞인 채로 요청만 늘어난다. 실패를 구분하는 것(D-7)이 원인이다 |
| 홈에서 최근 핀을 접거나 가로로 줄인다 | 새 UI 상태가 생긴다. 순서만 바꿔도 375 첫 화면에 이어보기가 들어온다 |
| 다시 불러오기를 작은 아이콘으로 줄여 늘 둔다 | 정상일 때도 "다시 받을 것이 있다"는 신호가 남는다. 같은 일을 하는 서재·작품 상세·회차 카드와 다르다 |
| 다시 불러오기를 오류 때도 없앤다 | 실패한 섹션을 복구할 수단이 없어진다(SCR-003 "실패 섹션만 재시도") |
| 같은 필터면 기존 공유 링크를 쓴다 | 그사이 작품이 바뀌었으면 다른 목록을 보여 준다(159 12장) |
| `create-library-share` 서버에서 같은 링크를 찾는다 | 재배포가 필요하고 직접 저장 경로에도 같은 일을 또 둬야 한다. 앱 한 곳에서 두 경로를 다 덮는다 |
| 이미 있는 중복 공유 링크를 자동으로 지운다 | 이미 보낸 링크가 끊긴다 |
| 포스터 확대를 라우트(`/poster?uri=…`)로 만든다 | 새 화면이고, 주소에 외부 이미지 주소가 드러나며, 새로고침하면 확대만 홀로 남는다 |
| 모든 겹침 화면에 기록 칸을 둔다 | 필터 적용(`router.setParams`)·빠른 보기 이동을 뒤로 가기가 되돌린다. 화면마다 닫기·이동 순서를 바꿔야 한다 |
| 핀 목록에도 `시즌 1`을 붙인다 | 시즌이 하나인 작품이 대부분이라 목록이 길어진다. 목록 표기는 32 D-10·31 U-3이 정한 기준이다 |
| 출연진을 새 Edge Function으로 묶어 읽거나 `contents`에 출연진 칸을 둔다 | 멈춤 조건(새 서버·DB)에 비해 효과가 작다(D-13) |

## 6. 계약 (타입·판정 순서)

```ts
// src/utils/contentDetailView.ts
export const CONTENT_DETAIL_STATUS_COPY = {
  loading: "내 목록 등록 여부를 확인하고 있어요.",
  externalError: "내 목록 등록 여부를 확인하지 못했어요. 다시 불러온 뒤 추가해 주세요.",
  libraryError: "내 상태를 불러오지 못했어요. 다시 불러와 주세요."
} as const;
export type ContentDetailStatusSlot =
  | { kind: "control"; inLibrary: boolean }
  | { kind: "loading"; inLibrary: boolean }   // 최종 모양 예상: 서재 경로 true, 검색 경로 false
  | { kind: "error"; message: string }
  | { kind: "none" };
/** Which status UI the content hero shows; same place and height while the library read is pending (docs/160 D-2). */
export function contentDetailStatusSlot(input: {
  isExternal: boolean;
  hasLibraryItem: boolean;
  libraryLoaded: boolean;   // library.data !== undefined
  libraryError: boolean;    // library.isError
}): ContentDetailStatusSlot;
```
1. `hasLibraryItem` → `{ kind: "control", inLibrary: true }`
2. `libraryError` → `{ kind: "error", message: isExternal ? externalError : libraryError }`
3. `!libraryLoaded` → `{ kind: "loading", inLibrary: !isExternal }`
4. `isExternal` → `{ kind: "control", inLibrary: false }`
5. 아니면 `{ kind: "none" }`

화면 연결: `control`·`loading`은 `WatchStatusControl`, `error`는 안내 한 줄(색 `colors.warning`). `ReadRetryButton subject="내 목록"`은 `kind !== "none" && showLibraryRecovery`일 때. `WatchStatusControl`에 선택 속성 `loading?: boolean`을 더한다. 참이면 제목 자리에 `CONTENT_DETAIL_STATUS_COPY.loading`, 모든 버튼 비활성, 묶음 `aria-busy`.

```ts
// src/utils/posterSource.ts
export type PosterSource = { title: string; uri: string; fallbackUri?: string };
export function getPosterSource(title: string, uri: string): PosterSource; // 지금 TMDB 규칙 + D-3
export type PosterFilePlan = "after-image" | "on-action" | "open-original-only";
/** When the viewer prepares a file for download/share (docs/160 D-4). */
export function posterFilePlan(platform: "web" | "native", uri: string): PosterFilePlan;
```
- `getPosterSource`: TMDB 규칙을 먼저 본다. 아니면 AniList 정규식 `/^(https:\/\/s\d+\.anilist\.co\/file\/anilistcdn\/media\/(?:anime|manga)\/cover\/)medium(\/[^/?#]+)$/`이 맞을 때 `{ title, uri: "$1large$2", fallbackUri: uri }`. 둘 다 아니면 `{ title, uri }`(`fallbackUri` 키 없음).
- `posterFilePlan`: ① `native` → `"on-action"` ② `uri`가 `/^https:\/\/media\.kitsu\.(?:app|io)\//i` → `"open-original-only"` ③ 아니면 `"after-image"`.

```ts
// src/utils/posterFileData.ts — 4번째 인자만 더한다
export async function fetchPosterImage(uri: string, title: string, signal?: AbortSignal, cache?: "no-store");
// src/utils/posterFile.ts(웹) — preparePosterFile 시그니처는 그대로. 안에서 기본 → 실패 시 "no-store" 한 번
// src/utils/posterFile.native.ts — 바꾸지 않는다
```

`PosterViewer.tsx` `PosterContent` 상태:
- `fileState: "idle" | "loading" | "ready" | "error"`. `after-image`는 `imageState === "ready"`가 되면 `loading`으로 시작한다. `on-action`은 누를 때 `loading`, 끝나면 `ready`(실패면 `idle` + 알림). `open-original-only`는 늘 `idle`이다.
- 버튼 비활성: 이미지가 `ready`가 아니거나 `busy`이거나, `after-image`에서 `fileState !== "ready"`일 때.
- 상태 줄: 알림 > (`after-image`·`error`) `저장·공유할 이미지 파일을 불러오지 못했어요.` > (`loading`) `이미지 파일을 준비하고 있어요.` > (`open-original-only`) D-4 안내.

```ts
// src/hooks/usePosterViewer.ts
/** Web: an open poster owns one same-URL history entry (router id copied), so Back closes only the viewer (docs/160 D-11). */
export function usePosterViewer(): {
  poster: PosterViewerImage | null;
  openPoster: (poster: PosterViewerImage) => void;
  closePoster: () => void;   // 닫기 버튼·Esc(PosterViewer의 onClose)
};
```
1. `openPoster`(웹): 이미 칸을 가진 상태가 아니면 `const id = window.history.state?.id`를 기억하고 `window.history.pushState({ ...window.history.state }, "", window.location.href)`. 기억 `{ id, owned: true }`(`useRef`). 그다음 `poster`를 설정한다. 앱은 설정만 한다.
2. 포스터가 열린 동안(웹) `popstate` → `owned = false`, `poster = null`. `history` 호출 없음.
3. `closePoster`: 웹이고 `owned`이고 `window.history.state?.id === 기억한 id`면 `owned = false` 후 `window.history.back()`. 그다음 `poster = null`.
4. 포커스를 잃을 때(`useFocusEffect` 정리)·언마운트: `poster = null`, `owned = false`. `history` 호출 없음. 지금의 `useFocusEffect(() => closePoster)`를 이 닫기로 바꾼다.

```ts
// src/utils/personKoreanName.ts
export function missingKoreanNamePeople<T extends FavoritePerson>(favorites: readonly T[], limit?: number): { people: T[]; rest: number };
```
- `formatPersonName(favorite).readingStatus === "missing"`인 사람을 입력 순서대로. 앞 `limit`(기본 3)명이 `people`, 나머지 수가 `rest`.

```ts
export function shouldSyncFavoriteKoreanName(
  favorite: Pick<FavoritePerson, "source" | "name" | "original_name" | "name_ko" | "name_ko_source"> | null | undefined,
  detail: Pick<PersonDetail, "name_ko" | "name_ko_source"> | null | undefined
): boolean;
```
1. `favorite`나 `detail`이 없으면 거짓
2. `formatPersonName(favorite).readingStatus`가 `missing`·`estimated`가 아니면 거짓
3. `favorite.name_ko_source`가 `null`·`undefined`·`"kana"`·`"romaji"`가 아니면 거짓
4. `detail.name_ko`를 다듬어 비었거나 `detail.name_ko_source === "user"`면 거짓
5. `favorite.name_ko === detail.name_ko`이고 `favorite.name_ko_source === (detail.name_ko_source ?? null)`이면 거짓
6. 아니면 참

```ts
export type ResolvedKoreanNameResult = ResolvedKoreanName & { failed?: true }; // src/services/people.ts의 응답 타입
export function planKoreanNameBackfill(
  candidates: readonly FavoritePerson[],
  results: readonly ResolvedKoreanNameResult[]
): { id: string; resolved: Pick<ResolvedKoreanName, "name_ko" | "name_ko_source"> }[];
```
- 후보 순서대로. `personKey`로 결과를 찾는다. 결과가 없거나 `failed === true`면 뺀다. 있으면 `{ id: favorite.id, resolved: { name_ko, name_ko_source } }`.
- `usePeople.ts`의 자동 채우기는 이 목록만 `applyResolvedKoreanName`에 넘긴다. 목록이 비면 무효화하지 않는다(D-7). 비지 않으면 지금처럼 무효화한다.
- 순수 함수라 `personKey`를 `@/utils/peopleScreen`에서 가져온다. `ResolvedKoreanName` 타입은 `import type`이다.

```ts
// src/utils/readRetry.ts — getReadRetryCopy 옆에 더한다
/** A read needs a visible recovery control only after an error or an uncached offline pause (docs/160 D-9). */
export function needsReadRecovery(query: { isError: boolean; isPaused: boolean; data: unknown }): boolean;
export function readRecoveryVisible(input: { needsRecovery: boolean; stickyScope: string | null; scopeKey: string | null }): boolean;
// src/hooks/useReadRecoveryVisibility.ts
export function useReadRecoveryVisibility(needsRecovery: boolean, scopeKey: string | null): { visible: boolean; keep: () => void };
```
1. `needsReadRecovery`: `isError`면 참. 아니면 `isPaused && data === undefined`.
2. `readRecoveryVisible`: `needsRecovery`면 참. 아니면 `scopeKey !== null && stickyScope === scopeKey`.
3. 훅: `needsRecovery`이고 `scopeKey`가 있으면 `stickyScope = scopeKey`(효과). `keep()`도 같은 일을 한다. 화면이 포커스를 잃으면(`useFocusEffect` 정리) `stickyScope = null`.
4. `scopeKey` = `` `${로그인 사용자 id}:${버튼 subject}` ``. 로그인 사용자를 모르면 `null`.

7곳 연결:

| 화면 | 줄 | `needsRecovery` | 누름(`keep()` 다음) |
|---|---|---|---|
| 홈 이어보기 | `index.tsx:164-166` | `needsReadRecovery(library)` | `retryContinueWatching` |
| 홈 최근 핀 | `index.tsx:105-107` | `needsReadRecovery(pins)` | `retryRecentPins` |
| 프로필 감상 기록 | `profile.tsx:346` | `needsReadRecovery(library) \|\| needsReadRecovery(stats)` | `refreshSummary` |
| 인물 탭 좋아하는 인물 | `people.tsx:303` | `needsReadRecovery(favorites)` | `retryFavorites` |
| 인물 상세 감상 기록 | `people/[id].tsx:571` | `needsReadRecovery(library)` | `retryLibraryRead` |
| 구독 OTT | `subscribed-otts.tsx:48` | `needsReadRecovery(subscribedOtts)` | `subscribedOtts.refetch` |
| 공유 링크 | `library-shares.tsx:110` | `needsReadRecovery(shares)` | `refreshShares` |

- 7곳 모두 버튼을 감싼 `View`가 버튼과(있으면) 오류 안내만 담는다.
  - 감싼 `View`: `styles.pinRead`(홈 둘), `summaryRead`(프로필), `favoriteRead`(인물 탭), `metadataRefresh`(인물 상세), `readActions`(구독 OTT), `actions`(공유 링크).
  - 그 `View`를 여는 줄의 조건에 `X.visible`을 더한다. 예: `{X.visible ? <View style={styles.pinRead}>`, `{owner && X.visible ? <View style={styles.favoriteRead}>`.
  - 안의 오류 안내 조건은 그대로 둔다. 오류면 `visible`도 참이라 안내가 함께 빠지지 않는다.
  - 버튼 줄의 `onPress`는 `() => { X.keep(); 지금 처리(); }`로 바꾼다.
  - T-15는 버튼 줄을 포함해 위로 처음 만나는 `<View` 줄에 `visible ?`가 있는지 본다.
- 사용자 id는 화면에 이미 있는 값을 쓴다.
  - 홈: `owner`(`index.tsx:33`)
  - 프로필: `summaryOwner`(`profile.tsx:81`). `"anonymous"`로 채우는 `userId`(`:126`)는 쓰지 않는다
  - 인물 탭: `owner`
  - 인물 상세: `owner`(`people/[id].tsx:115`)
  - 공유 링크: `userId`(`library-shares.tsx:39`). 값이 없으면 `null`로 본다
  - 구독 OTT: 화면에 값이 없으므로 `useAuthStore(state => state.user?.id ?? null)`을 더한다

```ts
// src/utils/libraryShareReuse.ts (새 파일, 순수)
export const LIBRARY_SHARE_FILTER_KEYS = ["statusFilter", "contentTypeFilter", "genreFilter", "ratingFilter", "searchQuery", "year", "sortOrder"] as const;
export type LibraryShareReuseCandidate = {
  id: string; title: string; item_count: number; created_at: string;
  filters: unknown; library_item_ids: string[] | null; expires_at: string | null;
};
/** Sharing the same ordered items with the same filters shows the same page, so reuse the owner's link (docs/160 D-10). */
export function pickReusableLibraryShare(
  candidates: readonly LibraryShareReuseCandidate[],
  input: { title: string; filters: LibraryShareFilters; libraryItemIds: readonly string[] },
  now: Date
): LibraryShareReuseCandidate | null;
export type LibraryShareResultStage = "ready" | "shared" | "copied" | "failed";
export function libraryShareResultMessage(stage: LibraryShareResultStage, reused: boolean): string;
```
`pickReusableLibraryShare` 판정(모두 맞는 후보만):
1. `candidate.title === input.title`(부르는 쪽이 `normalizeShareTitle`로 다듬어 넘긴다)
2. `candidate.item_count === input.libraryItemIds.length`
3. `candidate.library_item_ids`가 배열이고 길이·각 자리 값이 `input.libraryItemIds`와 같다
4. `candidate.filters`가 배열이 아닌 객체이고, `LIBRARY_SHARE_FILTER_KEYS` 각 키에서 `String(candidate.filters[key] ?? "") === String(input.filters[key] ?? "")`. 다른 키가 더 있어도 보지 않는다
5. `candidate.expires_at`이 `null`이거나 `Date.parse(expires_at) > now.getTime()`
6. 맞는 후보가 여럿이면 `created_at`이 가장 늦은 것(같으면 입력 순서상 앞). 없으면 `null`

`libraryShareResultMessage` 문구(새로 만든 쪽은 지금 `library.tsx:465·471·473·474·483` 글자 그대로):

| 단계 | 새로 만듦(`reused: false`) | 기존 링크(`reused: true`) |
|---|---|---|
| `ready`(만든 직후·전달 결과 없음) | `공유 링크를 생성했어요.` | `같은 목록으로 만든 링크를 다시 썼어요.` |
| `shared` | `공유 앱으로 보낼 준비를 마쳤어요.` | `같은 목록으로 만든 링크를 다시 썼어요. 공유 앱으로 보낼 준비를 마쳤어요.` |
| `copied` | `공유 링크를 생성하고 클립보드에 복사했어요.` | `같은 목록으로 만든 링크를 다시 썼어요. 클립보드에 복사했어요.` |
| `failed`(전달 실패) | `공유 링크를 만들었지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요.` | `같은 목록으로 만든 링크를 찾았지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요.` |

```ts
// src/types/libraryShare.ts
export interface CreatedLibraryShare extends LibraryShareSummary { reused: boolean }
// src/services/libraryShare.ts
export async function createLibraryShare(params: CreateLibraryShareInput): Promise<CreatedLibraryShare>;
```
- 찾기에는 중복을 뺀 목록(`libraryShare.ts:112`의 지역 변수 `libraryItemIds`)을 쓴다. 두 저장 경로 모두 이 목록을 `library_item_ids`로, 그 길이를 `item_count`로 저장한다(`create-library-share/index.ts:72-73`, `libraryShare.ts:233-234`).
- 이 목록이 있으면(`null`이 아니면): `getSessionUserId()` → 사용자가 있으면 찾기 요청 `supabase.from("library_shares").select("id,title,item_count,created_at,filters,library_item_ids,expires_at").eq("owner_user_id", userId).eq("title", normalizeShareTitle(params.title)).eq("item_count", libraryItemIds.length).order("created_at", { ascending: false }).limit(20)`.
- 찾기 요청이나 `getSessionUserId()`가 오류면 후보 없음으로 보고 넘어간다.
- 고른 후보가 있으면 `{ id, title, itemCount: item_count, createdAt: created_at, reused: true }`를 돌려준다.
- 없으면 지금 경로(함수 → 직접 저장)로 만들고 `reused: false`.
- `app/(tabs)/library.tsx`
  - `.then`의 관리 목록 무효화(`:458`)는 `!created.reused`일 때만 한다.
  - 문구는 `libraryShareResultMessage(단계, share.reused)`로 만든다. `:465`는 `ready`, `:469-474`는 전달 결과(`LibraryShareDeliveryResult` = `shared`·`copied`·`ready`, `libraryShare.ts:57`)를 그대로 단계로, `:483`은 `failed`.

```ts
// src/utils/pinContext.ts — label만 바뀐다. ./pinLabels에서 가져온다(순수 함수끼리)
label: formatPinEpisodeLabel(
  { season_number: episode.seasons?.season_number ?? null, episode_number: episode.episode_number, episode_title: null },
  { includeTitle: false }
) ?? `${episode.episode_number}화`,
```

## 7. 데이터 모델 / SQL

없다. 마이그레이션·RLS·테이블 변경이 없다. `resolve-person-names` 응답에 선택 필드 `failed`가 생긴다. 공유 재사용은 기존 칸·정책으로 읽기만 한다.

## 8. 화면 명세

UI 규칙 준수(UI-1~UI-13). 화면 고유 값만 적는다.

| 화면 | 위치 | 지금 | 바뀐 뒤 |
|---|---|---|---|
| 작품 상세(서재 경로) | 히어로 상태 자리, 조회 중 | 없음 → 나중에 끼어듦 | 흐린 상태 버튼 6개 + 제목 `내 목록 등록 여부를 확인하고 있어요.` 조회 뒤 같은 자리에서 활성. 아래 버튼 줄 이동 0 |
| 작품 상세(서재 경로) | 조회 실패 | 없음 | `내 상태를 불러오지 못했어요. 다시 불러와 주세요.` + `내 목록 다시 불러오기` |
| 작품 상세(검색 경로) | 조회 중 | 안내 한 줄 | 흐린 상태 버튼 4개 + 추가 안내 줄, 제목은 확인 중 문구 |
| 포스터 확대(AniList) | 이미지 | 230px 폭 | 460px 폭(없으면 230px) |
| 포스터 확대(웹, AniList·TMDB) | 아래 버튼 | 실패 안내·`다시 불러오기` 반복 | 이미지가 뜬 뒤 `다운로드`·`이미지만 공유` 활성 |
| 포스터 확대(웹, Kitsu) | 아래 버튼 | 실패 안내·`다시 불러오기` 반복 | D-4 안내 + `원본 이미지 열기` |
| 포스터 확대(앱) | 열 때 | 파일 바로 받기 | 누를 때 받기, `이미지 파일을 준비하고 있어요.` |
| 포스터 확대(웹) | 브라우저 뒤로 | 확대 닫힘 + 앞 화면 | 확대만 닫힘 |
| 인물 탭 | 안내 아래 | 문장만 | `長瀬智也` 같은 이름 버튼 최대 3개 + `외 N명` |
| 인물 상세 → 인물 탭 | 목록 카드 이름 | 상세와 다름 | 상세를 본 뒤 목록도 같은 이름(자동 표기면 `자동` 안내 유지) |
| 홈 | 섹션 순서 | 최근 핀 → 이어보기 → 곧 방영 시작 | 이어보기 → 최근 핀 → 곧 방영 시작. 375×812에서 이어보기 첫 카드가 하단 탭 위 |
| 홈·프로필·인물 탭·인물 상세·구독 OTT·공유 링크 | 다시 불러오기 | 늘 보임 | 오류·캐시 없는 오프라인일 때 나타나고 이번 방문 동안 남음 |
| 라이브러리 공유 | 같은 목록 재공유 | 새 링크 | 기존 링크, `같은 목록으로 만든 링크를 다시 썼어요. …` |
| 핀 상세·핀 작성 | 회차 표기 | `시즌 1 · 2화` | `2화`(핀 탭·홈과 같음) |

## 9. 엣지 케이스

| # | 상황 | 기대 동작 | 확인 |
|---|---|---|---|
| E-1 | 서재 경로, 서재에 있음 | 대기(6개 흐림) → 버튼. 아래 버튼 줄 y 차이 ≤ 1px | T-1, T-8, M-1 |
| E-2 | 서재 경로, 서재에 없음(지운 작품의 핀에서 진입) | 대기 → `none`. 버튼 줄이 한 번 올라간다(드묾, 받아들임) | T-1 |
| E-3 | 서재 경로, 첫 조회 실패 | 서재 경로 오류 문구 + 다시 불러오기. 상태 버튼 없음 | T-1, T-8 |
| E-4 | 서재 경로, 이전 데이터에 작품 있음 + 재조회 실패 | 지금처럼 버튼 + 다시 불러오기 | T-1 |
| E-5 | 검색 경로, 조회 중 | 대기(4개 흐림 + 추가 안내). 눌러도 추가 요청 0 | T-1, T-8(바꾼 assertion) |
| E-6 | 검색 경로, 조회 실패 | 지금 문구 + 다시 불러오기(지금과 같음) | 기존 여정 |
| E-7 | 검색 경로, 이미 서재에 있음 | 대기(추가 모양) → 버튼(서재 모양). 한 줄 이내 이동(받아들임) | T-1 |
| E-8 | 대기 중 다시 불러오기를 누른 뒤 성공 | 다시 불러오기 버튼이 남고 초점 유지(153) | 기존 여정 |
| E-9 | 웹 TMDB·TVmaze | 이미지 `onLoad` 뒤 파일 준비, 버튼 활성 | T-7 |
| E-10 | 웹 AniList, 첫 읽기 실패 | `no-store`로 한 번 더 읽어 성공. 이미지는 그대로 | T-7 |
| E-11 | 웹 AniList `/cover/large/` 없음(404) | 원래 주소로 전환, 그 주소로 파일 준비 | T-7 |
| E-12 | 웹 Kitsu | 파일 요청 0, D-4 안내, `원본 이미지 열기`만 | T-7 |
| E-13 | 웹 파일이 두 번 다 실패 | 실패 안내 + `다시 불러오기`(파일만) + `원본 이미지 열기`. 보이는 이미지 주소 그대로 | T-5, T-7 |
| E-14 | 이미지 자체 실패, 대체 없음 | `포스터를 불러오지 못했어요.` + `다시 불러오기`(이미지) + `원본 이미지 열기` | T-7 |
| E-15 | 앱, 보기만 하고 닫음 | 파일 요청 0 | T-4, M-4 |
| E-16 | 앱, 다운로드 뒤 공유 | 파일 준비 1번, 두 동작이 같은 파일 사용 | M-4 |
| E-17 | 준비 중 닫음 | 요청 중단, 상태 갱신 없음(지금 정리 코드 유지) | T-7 |
| E-18 | 한글 이름 없는 인물 0명 | 안내·버튼 없음 | T-6 |
| E-19 | 1~3명 | 이름 버튼 전부, `외` 없음 | T-6, T-11 |
| E-20 | 4명 이상 | 3명 + `외 N명` | T-6, T-11 |
| E-21 | 바로가기 → 상세에 자동 이름 | 좋아하는 인물 행 갱신 1번, 목록으로 오면 이름 표시·안내 수 감소 | T-12, M-3 |
| E-22 | 저장 출처 `user` | 갱신 0 | T-9, T-12 |
| E-23 | 저장 출처 `tmdb`·`alias` | 갱신 0 | T-9 |
| E-24 | 상세 `name_ko` 없음·빈칸 | 갱신 0 | T-9, T-12 |
| E-25 | 상세 조회 실패 | 갱신 0 | T-12 |
| E-26 | 같은 값이 이미 저장됨, 다시 열기 | 갱신 0 | T-9, T-12 |
| E-27 | 좋아하는 인물이 아님 | 갱신 0 | T-9 |
| E-28 | 자동 채우기, 한 사람 `failed: true` | 그 사람은 갱신 0, 다른 사람은 반영 | T-10, T-13 |
| E-29 | 자동 채우기, 응답에서 빠진 사람 | 갱신 0 | T-10 |
| E-30 | 재배포 전 서버(`failed` 없음) | 지금처럼 `null`이면 확인 시각만 남김 | T-10 |
| E-31 | 상세의 갱신 요청 실패 | 조용히 넘김, 같은 화면에서 다시 시도 없음 | T-12 |
| E-32 | 인물 상세, 일본어 표기가 아닌 좋아하는 인물(`Lee Jung-eun` 등) | 갱신 0 | T-9 |
| E-33 | 홈(375), 보는 중 작품 있음 | 이어보기 첫 카드가 하단 탭 위에 보임 | T-16, M-6 |
| E-34 | 홈, 보는 중 0개 | 이어보기 빈 상태가 맨 위, 그 아래 최근 핀 | T-16 |
| E-35 | 홈, 핀 0개 | 이어보기 아래에 빈 핀 안내(문구 그대로) | 기존 여정 |
| E-36 | 7곳, 읽기 정상 | 다시 불러오기 0개 | T-14, T-15, T-16, M-6 |
| E-37 | 첫 읽기 오류 | 버튼이 나타남(지금 문구·모양) | T-14, T-16 |
| E-38 | 캐시 없이 오프라인 대기 | 버튼이 나타남 | T-14 |
| E-39 | 오류 → 누름 → 성공 | 버튼이 남고 초점 유지(143 F-2) | T-16, 기존 여정 |
| E-40 | 오류 → 다른 경로로 저절로 회복 | 버튼이 남음(이번 방문) | T-14 |
| E-41 | 화면을 떠났다가 정상으로 돌아옴 | 버튼 없음 | T-16 |
| E-42 | 계정이 바뀜 | 이전 계정의 남김이 풀림 | T-14 |
| E-43 | 작품 정보·인물 정보 다시 불러오기 | 지금처럼 늘 있음 | T-15 |
| E-44 | 같은 작품·순서·조건의 기존 링크 | 재사용, 만들기 요청 0, 재사용 문구 | T-17, T-18, T-19 |
| E-45 | 순서·검색어·필터가 다름 | 새 링크 | T-17, T-19 |
| E-46 | 같은 링크가 만료됨 | 새 링크 | T-17 |
| E-47 | 찾기 요청 실패 | 새 링크 만들기를 그대로 진행 | T-19 |
| E-48 | 옛 링크(`library_item_ids` 없음) | 재사용 안 함 | T-17 |
| E-49 | 같은 링크가 둘 이상 | 가장 최근 것 | T-17 |
| E-50 | 재사용 뒤 전달 실패 | 재사용 실패 문구 + 링크 표시 | T-18 |
| E-51 | 포스터(웹) 열고 브라우저 뒤로 | 확대만 닫힘, 같은 화면·같은 위치 | T-20, M-8 |
| E-52 | 닫기·Esc 뒤 브라우저 뒤로 | 앞 화면으로 한 번에 | T-20 |
| E-53 | 포스터(앱) | 기록 호출 없음, 안드로이드 뒤로는 닫기 | T-21, M-4 |
| E-54 | 핀 시즌 1·2·0·모름 | `2화`·`시즌 2 · 3화`·`특별편 · 3화`·`2화` | T-22 |
| E-55 | 영화 핀 | `영화` 그대로 | T-22(기존 줄) |

## 10. 테스트 표

모든 행을 테스트로 옮긴다. 줄이지 않는다.

| ID | 파일 | 입력 | 기대 |
|---|---|---|---|
| T-1 | `src/utils/contentDetailView.test.ts` "160 T-1" | `isExternal`×`hasLibraryItem`×`libraryLoaded`×`libraryError` 16조합 | 6장 1~5 순서 그대로. 특히 (서재 경로, 없음, 미완료, 오류 아님) → `loading, inLibrary true`; (검색, 없음, 미완료) → `loading, inLibrary false`; (서재 경로, 없음, 오류) → `error, libraryError 문구`; (서재 경로, 있음, 오류) → `control, true`; (서재 경로, 없음, 완료) → `none` |
| T-2 | `scripts/convergenceGuard.test.ts` "160 T-2" | `app/content/[id].tsx`, `WatchStatusControl.tsx` | `[id].tsx`에 `contentDetailStatusSlot(`이 있고 `내 목록 등록 여부를` 글자가 없다. `WatchStatusControl.tsx`에 `aria-busy`가 있다 |
| T-3 | `src/utils/posterSource.test.ts` "160 T-3" | ① `https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1-CXtrrkMpJ8Zq.png` ② 같은 꼴 `manga` ③ `/cover/large/` ④ `/cover/small/` ⑤ `/media/anime/banner/…` ⑥ ①에 `?v=1` | ①② `{ title, uri: …/cover/large/…, fallbackUri: 입력 }` ③~⑥ `{ title, uri: 입력 }`(`fallbackUri` 키 없음). 기존 두 테스트 그대로 통과 |
| T-4 | 같은 파일 "160 T-4" | (`native`, TMDB·Kitsu) (`web`, TMDB 원본·AniList large·TVmaze·`media.kitsu.app`·`media.kitsu.io`·`https://media.kitsu.app.example.com/x.jpg`) | 앱 둘 `on-action`. 웹 Kitsu 둘 `open-original-only`, 나머지 `after-image` |
| T-5 | `scripts/convergenceGuard.test.ts` "160 T-5" | `PosterViewer.tsx`, `posterFile.ts` | `PosterViewer.tsx`에 `posterFilePlan(`이 있고, `onFallback\s*(\?\.)?\(`가 있는 줄은 모두 `onError`를 포함한다. `posterFile.ts`에 `"no-store"`가 있다 |
| T-6 | `src/utils/personKoreanName.test.ts` "160 T-6" | ① 8명 중 `missing` 5명(사이에 `estimated`·`user`·`provided` 섞음) ② `missing` 1명 ③ 0명 ④ ①에 `limit 1` | ① 앞 3명(입력 순서), `rest 2` ② 1명, `rest 0` ③ `[]`, `0` ④ 1명, `rest 4` |
| T-7 | `scripts/qa/libraryNavigationJourney.cjs` "160 poster-hosts"(390·1440) | 카드 포스터를 사례마다 바꾼다. 페이지 `fetch`를 초기화 스크립트로 감싸 주소·`init.cache`·그 순간 같은 주소 `<img>`의 `complete && naturalWidth > 0`을 기록한다. 경로 응답은 `resourceType()`으로 이미지·fetch를 나눈다. ① AniList medium(앞 fetch 1번은 허용 헤더 없이, 다음은 `*`) ② AniList large 404 ③ Kitsu(허용 헤더 없음) ④ TMDB 원본 fetch 항상 503 | ① 확대 이미지 `src`가 `/cover/large/`, fetch 기록 `[기본, "no-store"]`, 둘 다 이미지가 뜬 뒤, `이미지 다운로드` 파일 바이트 = 응답 ② `src`가 medium, 파일도 medium ③ Kitsu fetch 0, D-4 안내, `원본 이미지 열기` 링크, `이미지 다운로드`·`이미지만 공유`·`다시 불러오기` 없음 ④ 실패 안내, 이미지 `src`가 원본 그대로(w500으로 안 바뀜), `다시 불러오기`를 누르면 fetch만 늘고 이미지 요청은 늘지 않는다. 콘솔 오류는 ①의 첫 fetch 허용 헤더 오류와 ④의 503만 허용하고 그 밖은 0, 페이지 오류 0 |
| T-8 | `scripts/qa/contentLibraryAddJourney.cjs` "160 db-route-status-slot"(기본 폭 전부) | 서재 행 1개(`works[0]`, `completed`)·서재 조회 보류. `base + "/content/" + content_id`로 바로 연다. ① 보류 동안 ② 풀어 준 뒤 ③ 새 사례: 첫 조회 503 → `내 목록 다시 불러오기` | ① `완료` 버튼이 있고 `aria-disabled="true"`, 묶음 `aria-busy="true"`, 확인 중 문구, 추가·상태 저장 요청 0 ② `완료` `aria-pressed="true"`, `aria-busy` 없음, 이름이 `핀 목록`으로 시작하는 버튼의 y 차이 ≤ 1px(①과 비교) ③ 서재 경로 오류 문구, 상태 버튼 0, 다시 불러오기 뒤 `완료` 눌림 상태, 다시 불러오기 버튼에 초점 유지 |
| T-9 | `src/utils/personKoreanName.test.ts` "160 T-9" | ⑨를 뺀 좋아하는 인물은 `source: "tmdb"`, `name`·`original_name` `長瀬智也`. ① 저장 `null`/상세 `나가세 토모야`·`romaji` ② 저장 `kana` 다른 값 ③ 저장 `user` ④ 저장 `tmdb` ⑤ 상세 `name_ko` `"  "` ⑥ 같은 값·같은 출처 ⑦ 좋아하는 인물 없음 ⑧ 상세 출처 `user` ⑨ `name` `Lee Jung-eun`·`original_name` `이정은`, 저장 `null`, 상세 `이정은`·`tmdb` | ①② 참, ③~⑨ 거짓 |
| T-10 | 같은 파일 "160 T-10" + `scripts/convergenceGuard.test.ts` "160 T-10" | 후보 A·B·C. 결과 ① A 이름, B `failed: true`, C 없음 ② A `name_ko: null`(`failed` 없음) ③ 빈 배열 | ① A만 ② A(`name_ko: null`)만 ③ `[]`. 서버 파일 `resolve-person-names/index.ts`의 `resolvePerson` `catch` 반환에 `failed: true`가 있고, `try` 반환에는 없다 |
| T-11 | `scripts/qa/peopleTabJourney.cjs` "160 missing-name-link"(390·1440) | 좋아하는 인물 7명 중 일본어 원어 이름만 있고 `name_ko`가 없는 5명(`readingStatus` `missing`). 확인 시각은 30일 안이라 자동 채우기 대상이 아니다 | 안내 문장 그대로, 이름 버튼 3개(이름 `X 한글 이름 넣기`, 목록 순서), `외 2명`. 첫 버튼 → `/people/tmdb:…`, 뒤로 오면 목록 그대로. `resolve-person-names` 요청 0 |
| T-12 | `scripts/qa/personScreenJourney.cjs` "160 detail-name-sync"(390) | 좋아하는 인물(일본어 원어 이름 `長瀬智也`, 저장 `name_ko` 없음, 출처 `null`), 상세 응답 `name_ko: "합성 표기"`, `kana` | `favorite_people` 갱신 요청 1건(본문 `name_ko`·`name_ko_source`·`name_ko_checked_at`, 조건 `id`와 `or=(name_ko_source.is.null,…)`). 다시 열면 0건. 같은 사례를 출처 `user`·상세 `name_ko: null`·상세 503·갱신 503으로 바꾸면 갱신 0건(갱신 503은 1건 시도 후 재시도 0), 오류 토스트 0 |
| T-13 | `scripts/qa/peopleTabJourney.cjs` "160 backfill-failed"(390) | 확인 시각 없는 일본 인물 2명. 서버 응답은 늘 A `name_ko: "합성 이름"`·`kana`, B `failed: true` | 갱신 요청은 A 1건뿐. A 카드에 이름 표시. A 반영 뒤 후보가 B만으로 바뀌어 B를 한 번 더 물을 수 있다(요청 최대 2건). 그 뒤 2초 동안 요청·갱신 0. 새로고침하면 B만 다시 묻고 갱신 0 |
| T-14 | `src/utils/readRetry.test.ts` "160 T-14" | `needsReadRecovery` ① 오류·데이터 있음 ② 오프라인 대기·데이터 없음 ③ 오프라인 대기·데이터 있음 ④ 정상 로딩·데이터 없음 ⑤ 오류·대기. `readRecoveryVisible` ⑥ 필요 ⑦ 불필요·같은 범위 남김 ⑧ 불필요·다른 계정 범위 남김 ⑨ 불필요·남김 없음 ⑩ 범위 `null`·남김 없음 ⑪ 필요·범위 `null` | ①② 참, ③④ 거짓, ⑤ 참, ⑥⑦ 참, ⑧⑨⑩ 거짓, ⑪ 참 |
| T-15 | `scripts/convergenceGuard.test.ts` "160 T-15" | 6장 7곳 파일, `app/content/[id].tsx`, `app/people/[id].tsx` | `<ReadRetryButton subject="최근 핀"`·`"이어보기"`(index.tsx), `"감상 기록"`(profile.tsx·people/[id].tsx), `"좋아하는 인물"`, `"구독 OTT"`, `"공유 링크"`가 있는 줄이 파일마다 1개 이상 있다. 각 줄을 포함해 위로 처음 만나는 `<View` 줄에 `visible ?`가 있고, 버튼 줄에 `keep()`가 있다. 6개 파일에 `useReadRecoveryVisibility(`가 있다. `subject="작품 정보"`·`subject="인물 정보"` 줄에는 `keep()`가 없다. `index.tsx`에서 `title="이어보기"` 줄이 `title="최근 핀"` 줄보다 앞이다 |
| T-16 | `scripts/qa/homeRecentPinsJourney.cjs` "160 home-order-retry"(390×844·1440×900) | ① 정상 읽기 ② 핀 첫 읽기 503 ③ `최근 핀 다시 불러오기` Enter(보류) → 성공 ④ 핀 탭으로 갔다가 홈으로 | ① 제목 y: 이어보기 < 최근 핀 < 곧 방영 시작. 두 다시 불러오기 모두 0개. 첫 이어보기 카드 top < 하단 탭 top ② `최근 핀 다시 불러오기` 1개, `이어보기 다시 불러오기` 0개 ③ 성공 뒤 같은 버튼이 남고 초점 유지, `aria-busy` 없음 ④ 다시 0개. 콘솔 오류는 503만, 페이지 오류 0 |
| T-17 | `src/utils/libraryShareReuse.test.ts` "160 T-17" | 입력: 제목 `보는 중 · 애니메이션 공유`, 조건 7개, 작품 `[a,b,c]`, 지금 `2026-12-08T00:00:00Z`. 후보 ① 같음 ② 순서 `[a,c,b]` ③ `searchQuery` `"x"` ④ 만료 `2026-12-01` / `2027-01-01` ⑤ `library_item_ids` `null` ⑥ 같은 것 둘(`created_at` 12-01·12-05) ⑦ 저장 조건에 다른 키(`viewMode`)가 더 있음 ⑧ 저장 조건이 배열·`null` ⑨ 제목 다름 ⑩ `item_count` 다름 | ① 그 후보 ② `null` ③ `null` ④ 앞 `null`, 뒤 그 후보 ⑤ `null` ⑥ 12-05 ⑦ 그 후보 ⑧ `null` ⑨ `null` ⑩ `null` |
| T-18 | 같은 파일 "160 T-18" | `libraryShareResultMessage` 4단계 × 새로·재사용 | 6장 문구 표와 같다. 새로 만든 4개는 지금 `library.tsx:465·471·473·483` 글자와 같다 |
| T-19 | `scripts/qa/libraryShareSettingsJourney.cjs` "160 share-reuse"(390) | 서재에서 `라이브러리 공유`(390의 아이콘 버튼). 초기화 스크립트로 `navigator.share`를 없애고 클립보드 쓰기를 성공으로 바꾼다. 찾기 요청(`GET /library_shares`, `select`에 `library_item_ids` 포함)을 사례마다 바꾼다. ① 같은 후보 ② 순서가 다른 후보 ③ 찾기 503 | ① `create-library-share`·`library_shares` POST 0, 피드백 `같은 목록으로 만든 링크를 다시 썼어요. 클립보드에 복사했어요.`, 피드백 링크의 id가 후보 id, 관리 목록 재조회 0 ② 만들기 1번, 피드백 `공유 링크를 생성하고 클립보드에 복사했어요.` ③ 만들기 1번(공유가 막히지 않음). 페이지 오류 0 |
| T-20 | `scripts/qa/libraryNavigationJourney.cjs` "160 poster-back"(390·1440) | ① `/library` → 카드 → 작품 상세 → `… 포스터 확대` → 브라우저 뒤로 → 다시 뒤로 ② 상세 → 확대 → `닫기` → 뒤로 ③ 상세 → 확대 → Esc → 뒤로 ④ 서재 카드에서 확대 → 뒤로 ⑤ 서재에서 `보는 중` 필터 → 카드 → 상세 → `목록으로` → 같은 카드 포스터 확대 → 뒤로 | ① 첫 뒤로: 확대 없음, 주소 `/content/…`, 상세 제목 보임. 두 번째: `/library` ②③ 뒤로 한 번에 `/library` ④ 확대 없음, 주소 `/library`, 같은 카드 top 차이 ≤ 1px ⑤ 확대 없음, 주소(`libraryReturn` 포함)·`보는 중` 필터·카드 위치 그대로(서재 복귀 기록이 화면을 바꾸지 않음). 콘솔·페이지 오류 0 |
| T-21 | `scripts/convergenceGuard.test.ts` "160 T-21" | `app/**`·`src/**`(테스트 제외), `PosterViewer.tsx`, `usePosterViewer.ts` | `pushState(`는 `src/hooks/usePosterViewer.ts`에만 있다. `PosterViewer.tsx`에 `popstate`가 없다. `usePosterViewer.ts`에 `history.back()`이 있다 |
| T-22 | `src/utils/mobileInput.test.ts` "160 T-22" | `resolvePinContext` ① 시즌 1·2화 ② 시즌 2·3화 ③ 시즌 0·3화 ④ `seasons: null`·2화 | ① `2화` ② `시즌 2 · 3화` ③ `특별편 · 3화` ④ `2화`. 기존 줄(`:48` 시즌 2, `:54` 영화)은 그대로 통과 |

**바꾸는 기존 assertion** (이 줄들만)

| 위치 | 지금 | 바뀐 뒤 | 이유 |
|---|---|---|---|
| `scripts/qa/contentLibraryAddJourney.cjs:84` 첫 `assert.equal(await button(f.page,"보는 중").count(),0)` | `보는 중` 버튼 0개 | `보는 중` 버튼 1개이고 `aria-disabled="true"`. 그 줄 뒤 두 검사(`내 목록에 추가` 0개, 확인 중 문구)는 그대로 | D-2로 대기 중에도 비활성 버튼이 그려진다. "누를 수 있는 추가 버튼이 없다"는 뜻은 같다 |
| `scripts/qa/savedPinReturnJourney.cjs:286` | `visibleText(p, "시즌 1 · 2화 · 14:32")` | `visibleText(p, "2화 · 14:32")` | D-12 |
| `scripts/qa/pinDraftRecoveryJourney.cjs:311` | `visibleText(p, "시즌 1 · 2화 · 14:32")` | `visibleText(p, "2화 · 14:32")` | D-12 |
| `scripts/qa/episodeScreenJourney.cjs:309` | `` new RegExp(`시즌 1 · ${n}화`) `` | `` new RegExp(` · ${n}화$`) `` | D-12(작성 화면은 `제목 · n화`) |

**대기 표시와 기존 여정**: 상태 버튼이 대기 중에도 보이므로, 기존 여정이 `waitFor()` 직후 상태를 **읽기만** 하면 대기 값을 읽을 수 있다. 그런 줄이 깨지면 읽기 전에 묶음의 `aria-busy`가 풀리기를 기다리는 한 줄만 더한다. 확인하는 값은 바꾸지 않는다. 바꾼 위치를 모두 보고한다. 누르는 동작(`click`)은 Playwright가 비활성이 풀리기를 기다리므로 고치지 않는다.

**홈 순서·다시 불러오기와 기존 여정**
- 홈 순서를 전제로 한 줄(최근 핀 제목이 이어보기보다 위, 최근 핀 로딩 때 이어보기 제목이 밀리는 정도 등)은 새 순서에 맞게 그 줄만 고친다.
- 오류 없는 상태에서 다시 불러오기를 누르던 사례(예: `homeRecentPinsJourney.cjs` "account-boundary-held-read-a-b-a"의 A·B 누름)는 그 누름 직전에 해당 읽기를 한 번 503으로 실패시켜 버튼이 나타난 뒤 같은 동작을 한다. 확인하는 값(초점·요청 수·계정 경계·보류)은 바꾸지 않는다.
- 대상 여정: `homeRecentPinsJourney`, `homeContinueWatchingJourney`, `profileSummaryJourney`, `peopleTabJourney`, `personScreenJourney`, `personLibraryReturnJourney`, `subscribedOttSettingsJourney`, `libraryShareSettingsJourney`. 바꾼 사례와 줄을 모두 보고한다.

**수동 확인** (실제 계정은 읽기만 한다. 저장·상태 변경·"다시 불러오기"·공유 만들기/중지·다시 보내기·포스터 다운로드/공유·구독 OTT 체크를 누르지 않는다. 검색 탭·인물 탭·인물 상세는 실제 계정으로 열지 않는다. 인물 탭은 자동 채우기가, 인물 상세는 D-6이 저장을 한다)

| ID | 환경 | 확인 |
|---|---|---|
| M-1 | 웹 375·1440, 실제 계정 | 서재 카드 → 상세 새로고침 3번. `에피소드 보기` y가 상태가 뜨기 전후 같은지(`getBoundingClientRect`) |
| M-2 | 웹 375·1440, 실제 계정 | AniList 작품(단다단 등) 포스터 확대: `naturalWidth` 약 460, 이미지가 뜬 뒤 `다운로드`·`이미지만 공유` 활성(누르지 않음). TMDB 작품은 지금과 같음 |
| M-3 | 웹 375, 사람이 실제 계정으로 | 인물 탭 바로가기 → 상세 → 뒤로. 목록 이름이 상세와 같아지는지. **저장이 일어나므로 사람이 한다.** 구현 담당은 T-11·T-12 합성 결과로 대신한다 |
| M-4 | iOS 세로·글자 확대 | 포스터 확대를 열고 닫기만 했을 때 파일 요청 없음, 다운로드·공유 첫 누름에 준비 문구. 작품 상세 대기 표시. 홈 순서와 정상일 때 다시 불러오기 없음, 핀 상세 회차 표기. 못 하면 이유를 기록한다 |
| M-5 | 재배포 뒤, 사람 | `resolve-person-names`에 없는 id를 섞어 보내 그 사람만 `failed: true`인지 |
| M-6 | 웹 375×812·1440×900, 실제 계정 | 홈 제목 순서, 375에서 첫 이어보기 카드 top과 하단 탭 top, 다시 불러오기 0개. 프로필, 설정 > 구독 OTT·공유 링크도 다시 불러오기 0개 |
| M-7 | 웹, 사람이 실제 계정으로 | 서재에서 같은 필터로 공유 두 번. 두 번째 문구가 재사용 문구이고 관리 화면 링크가 하나만 늘었는지. **처음 한 번은 링크를 만들므로 사람이 한다** |
| M-8 | 웹 375, 실제 계정 | 서재 → 작품 상세 → 포스터 확대 → 브라우저 뒤로(상세 유지) → 뒤로(서재) |

## 11. 변경 파일 목록

| 파일 | 변경 |
|---|---|
| `src/utils/contentDetailView.ts`, `.test.ts` | `contentDetailStatusSlot`·`CONTENT_DETAIL_STATUS_COPY`, T-1 |
| `src/components/content/WatchStatusControl.tsx` | `loading` 속성 |
| `app/content/[id].tsx` | D-2 |
| `src/utils/posterSource.ts`, `.test.ts` | D-3·`posterFilePlan`, T-3·T-4 |
| `src/utils/posterFileData.ts` | `cache` 인자 |
| `src/utils/posterFile.ts` | 실패 시 `no-store` 한 번 |
| `src/components/content/PosterViewer.tsx` | D-4, `popstate` 효과 삭제(D-11) |
| `src/hooks/usePosterViewer.ts` | D-11 기록 칸 |
| `src/utils/personKoreanName.ts`, `.test.ts` | `missingKoreanNamePeople`·`shouldSyncFavoriteKoreanName`·`planKoreanNameBackfill`, T-6·T-9·T-10 |
| `app/(tabs)/people.tsx` | D-5, D-9 |
| `src/hooks/usePeople.ts` | `useFavoriteKoreanNameSync`, 자동 채우기에 `planKoreanNameBackfill` |
| `app/people/[id].tsx` | 훅 호출 한 줄, D-9 |
| `src/services/people.ts` | `ResolvedKoreanNameResult` 타입, `resolvePersonNames` 반환 타입 |
| `supabase/functions/resolve-person-names/index.ts` | D-7 `failed: true` |
| `app/(tabs)/index.tsx` | D-8 순서, D-9 |
| `app/(tabs)/profile.tsx`, `app/settings/subscribed-otts.tsx`, `app/settings/library-shares.tsx` | D-9 |
| `src/utils/readRetry.ts`, `.test.ts` | `needsReadRecovery`·`readRecoveryVisible`, T-14 |
| `src/hooks/useReadRecoveryVisibility.ts` (새 파일) | D-9 훅 |
| `src/utils/libraryShareReuse.ts`, `.test.ts` (새 파일) | `pickReusableLibraryShare`·`libraryShareResultMessage`, T-17·T-18 |
| `src/types/libraryShare.ts` | `CreatedLibraryShare` |
| `src/services/libraryShare.ts` | D-10 찾기·재사용 |
| `app/(tabs)/library.tsx` | 공유 무효화 조건·문구(D-10) |
| `src/utils/pinContext.ts` | D-12 |
| `src/utils/mobileInput.test.ts` | T-22 |
| `scripts/convergenceGuard.test.ts` | T-2·T-5·T-10(서버)·T-15·T-21 |
| `scripts/qa/libraryNavigationJourney.cjs` | T-7·T-20 |
| `scripts/qa/contentLibraryAddJourney.cjs` | T-8, 바꾸는 assertion |
| `scripts/qa/peopleTabJourney.cjs` | T-11·T-13 |
| `scripts/qa/personScreenJourney.cjs` | T-12 |
| `scripts/qa/homeRecentPinsJourney.cjs` | T-16 |
| `scripts/qa/libraryShareSettingsJourney.cjs` | T-19 |
| `scripts/qa/savedPinReturnJourney.cjs`, `pinDraftRecoveryJourney.cjs`, `episodeScreenJourney.cjs` | 바꾸는 assertion(D-12) |
| `docs/README.md`, `docs/00_work_chapters.md`, `docs/00_ui_style_rules.md`, `docs/11_screen_implementation_spec.md`, `docs/development_next_steps.md` | 14장 STEP 9 |

## 12. 범위 밖

- **포스터 밖 겹침 화면 11곳의 웹 뒤로 가기.** D-11.
- **서재·작품 상세(`내 목록`)·회차 카드의 복구 버튼 코드를 새 훅으로 옮기기.** 이미 같은 규칙이다. 옮기면 세 화면 여정을 다시 맞춰야 한다.
- **이미 있는 중복 공유 링크 정리**, **`create-library-share` 서버에서 찾기.** D-10, 5장.
- **서재 카드의 `시즌 1 · 2화까지 시청`**(`lastWatchedEpisode.ts:9`). 핀 표기가 아니다.
- **서재 카드마다 출연진 부르기**, **`favorite_people` 저장 이름 일괄 정리.** D-13.
- **서버 저장 포스터 주소 자체를 큰 이미지로 바꾸기**, **썸네일 화질.** 5장.
- **長瀬智也 자동 채우기가 `null`이 된 정확한 원인.** 13장. D-6·D-7이 결과를 고친다.
- **서재 행 조회 자체 시간**(159 12장, 2,871ms). DB 조회 계획 작업이다.
- 158 12장의 나머지(출연진 역할명 영어, 목록으로 버튼, 갤러리 밀도, URL의 `libraryOwner`, `YY.MM.DD`)는 그대로 범위 밖이다.
- 작업 중 새로 찾은 것은 작업 기록에 한 줄로만 남기고, 다음 명세를 스스로 만들지 않는다.

## 13. 확실하지 않음

- 이미지 서버 헤더는 2026-12-07 관찰값이다. AniList가 `Vary: Origin`을 붙이면 첫 읽기가 성공하고, `no-store` 재시도는 쓰이지 않을 뿐 해가 없다. Kitsu가 허용 헤더를 주기 시작하면 `posterFilePlan`의 Kitsu 줄만 지우면 된다.
- TMDB는 같은 헤더 구조인데 원본 주소에서는 `<img>` 뒤 `fetch`가 성공했다(쿼리를 붙인 주소에서는 실패). 이미지 형식 협상으로 캐시 사본이 달라지는 것으로 보인다. D-4의 재시도가 두 경우를 모두 덮는다.
- `/cover/large/`가 모든 AniList 이미지에 있는지는 표본(`bx1`, 단다단)만 봤다. 없으면 E-11 경로로 지금 화질이 된다.
- 長瀬智也의 `null`은 자동 채우기가 TMDB 저장본을 30일 기준으로 다시 받다 실패한 것으로 추정한다(상세는 다시 받지 않고 저장본을 쓴다, `personProviderStore.ts:112-113`). 확인하지 않았다. M-5와 D-7 뒤 다음 목록 열기에서 다시 묻는지로 확인한다.
- 앱(iOS·Android) 동작은 이 환경에서 확인할 수 없다. M-4로 사람이 확인한다.
- Playwright의 경로 가로채기는 HTTP 캐시를 끈다. T-7 ①은 캐시 사본 대신 "첫 fetch는 허용 헤더 없음"으로 같은 실패를 흉내 낸다.
- 홈 순서의 효과는 좁은 화면에서 크다. 1440×900에서는 지금도 첫 이어보기 카드가 보인다.
- D-9 뒤에는 읽기가 오류 없이 멈춰 있으면 버튼이 없다. 지금도 진행 중에 누르면 같은 요청을 기다릴 뿐이라 달라지는 것은 없다. 읽기 시간 제한은 이 명세 범위가 아니다.
- 공유 재사용: 같은 링크를 여러 사람에게 보내면 한 번 멈출 때 모두 멈춘다. 관리 화면 설명(`공유를 멈추면 그 링크는 바로 열리지 않아요.`)이 이미 링크 단위로 말한다. 찾기 요청 한 번이 더해져 웹 `navigator.share`의 사용자 활성 시간이 지나면 지금처럼 클립보드 복사로 넘어간다.
- 포스터 기록 칸은 React Navigation이 `history.state.id`로 기록 칸을 찾는 동작에 기댄다(`node_modules/@react-navigation/native/src/createMemoryHistory.tsx:31-44`, `useLinking.tsx:195-220`). 같은 `id`를 복사한 칸으로 돌아오면 기록해 둔 같은 상태로 다시 맞춘다(`resetRoot`, 화면 변화 없음). 라우터를 올릴 때 T-20으로 확인한다.
- 확대 중에 코드가 화면을 옮기거나(로그아웃 등) 확대 중 새로고침하면 빈 기록 칸 하나가 남아 뒤로 한 번이 헛돈다. 닫기 버튼으로 닫은 뒤 브라우저 앞으로 가기도 같은 화면의 그 칸으로 한 번 간다(화면 변화 없음). 드물어 받아들인다.
- 포스터 칸에서 뒤로 갈 때도 복귀 기록 세 곳(`librarySearchReturnStore.ts:101`, `pinListReturnStore.ts:63`, `manualListReturnStore.ts:63`)의 `popstate` 감시가 돈다. 화면에는 영향이 없다고 본다.
  - 핀 목록·직접 등록 목록의 복귀 기록은 작품 상세·서재에 도착할 때 이미 지워진다(`app/_layout.tsx:117-136`가 경로 변화마다 본다).
  - 서재 복귀 기록은 `activeToken`을 비우지만, 서재 화면은 도착할 때 계산한 값을 쓴다(`library.tsx:99-101` `useMemo`).
  - T-20 ⑤로 확인한다.

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase) 리포의 구현 담당이다. 이번 작업은 **정정**이다. 실제 사용 화면 4차 점검의 6건과, 사람이 이 명세에 합친 결정 대기 5건(F 표는 1장)을 고친다. DB는 바꾸지 않는다. 서버는 `resolve-person-names` 응답 표시 하나만 바꾼다(배포는 사람이 한다).
- **A. 작품 상세 상태 자리**: F-1
- **B. 포스터 확대**: F-2 큰 이미지, F-3 웹 파일 읽기, F-4 앱 준비 시점, F-10 웹 뒤로 가기
- **C. 인물 한글 이름**: F-5 바로가기, F-6 상세 → 목록 맞춤과 실패 구분
- **D. 홈 첫 화면·다시 불러오기**: F-7 순서, F-8 노출 규칙
- **E. 공유 링크**: F-9 같은 목록 재사용
- **F. 핀 회차 표기**: F-11

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙(UI-4·UI-6.4·UI-9·UI-10·UI-13).
2. `docs/160_detail_status_poster_person_name_fixes_spec.md` — 이 명세 전체. D-1~D-13, 6장 계약, 9장 E 표, 10장 T 표·바꾸는 assertion·"대기 표시와 기존 여정"·"홈 순서·다시 불러오기와 기존 여정".
3. `docs/146_content_library_add_recovery_fixes_spec.md` — 작품 상세 추가 흐름의 확인 전 추가 금지와 다시 불러오기.
4. `docs/153_implementation_convergence_fixes_spec.md` — `ReadRetryButton`과 초점 유지.
5. `docs/143_home_continue_watching_recovery_fixes_spec.md` F-2 — D-9가 지켜야 하는 초점 보존 조건.
6. `docs/38_japanese_person_korean_name_spec.md` D-5 — 자동 채우기 대상·반영 규칙.
7. `docs/32_home_modern_redesign_spec.md` D-7, `docs/136_home_recent_pins_read_recovery_fixes_spec.md` D-1 — D-8이 바꾸는 것은 순서뿐이다.
8. `docs/00_work_chapters.md` 4장-6(커밋은 사람이 한다)·4장-8(같은 일은 한 곳에서).
9. `AGENTS.md` — 테스트 규칙. **테스트 파일에서 React Native나 Supabase 모듈을 import하면 실행이 깨진다.**
10. `.agents/skills/scenenote-verify/SKILL.md` — 검증 절차.
11. 핵심 파일: 2장 원인의 좌표 전부.

# 시작 상태 (반드시 유지)
- `git status`, `git log -1`, 154~159·"148 후속"·포스터 확대가 커밋됐는지를 기록한다. 커밋 전이면 그 변경을 그대로 두고 그 위에서 작업한다. 다른 작업자의 변경을 되돌리지 않는다.
- 기준선을 기록한다. 159 정정 검증 기준으로는 다음과 같았다.
  - `npm test`: 2,443개 통과·0 실패
  - typecheck: 통과
  - lint: 경고 1개(기존 `src/components/content/EpisodeProgressCard.tsx:74`)
- 작품 상세 추가·상태 변경, 서재 이동·복귀, 포스터 확대(158 poster viewer 사례), 인물 탭·인물 상세, 홈 최근 핀·이어보기, 프로필 요약, 구독 OTT·공유 링크 설정, 핀 상세·작성 여정은 끝까지 통과해야 한다.

# 바꾸면 안 되는 설계 결정
- **D-2 (최우선).** 서재 조회가 끝나기 전에는 어떤 상태 버튼도 눌리면 안 된다(추가·상태 저장 요청 0). 대기 표시는 최종 모양과 같은 자리·높이다. 어기면 146의 "확인 전 추가 금지"가 무너지거나 버튼 줄이 다시 밀린다.
- **D-4.** 파일 준비 실패는 보이는 이미지를 바꾸지 않는다. 대체 이미지 전환은 이미지 `onError`에서만 한다. 웹은 이미지가 뜬 뒤 준비하고 누르는 순간 `navigator.share`를 바로 부른다(누른 뒤 파일을 받기 시작하면 공유 창이 막힌다).
- **D-6·D-7.** 직접 입력(`user`)·제공처 이름(`tmdb`·`alias`)을 덮지 않는다. 일본어 표기 인물에만 맞춘다. 실패(`failed: true`)는 확인 시각을 남기지 않는다. 재배포 전 서버에서도 지금처럼 동작한다.
- **D-9.** 한 번 나타난 다시 불러오기는 이번 방문 동안 사라지지 않는다(143 F-2 초점 보존). `작품 정보`·`인물 정보` 다시 불러오기는 늘 둔다.
- **D-10.** 작품 목록(순서까지)·조건·제목이 모두 같고 만료되지 않은 링크만 재사용한다. 찾기 실패는 공유를 막지 않는다. 기존 공유 행을 지우거나 고치지 않는다.
- **D-11.** 기록 칸은 포스터 확대만 갖는다. 화면 이동·포커스 잃음으로 닫힐 때 `history.back()`을 부르지 않는다. 다른 겹침 화면은 바꾸지 않는다.
- D-1. DB·마이그레이션·RLS·새 Edge Function을 만들지 않는다. `create-library-share`는 바꾸지 않는다.
- 다음은 호출만 하고 바꾸지 않는다: `createWatchStatusControlModel`, `ReadRetryButton`, `getReadRetryCopy`, `useModalFocus`, `posterFile.native.ts`, `applyResolvedKoreanName`, `selectFavoritesNeedingKoreanName`, `missingKoreanNameNotice`, `pickKoreanName`, `formatPersonName`, `formatPinEpisodeLabel`, `isInitialPinListReadPaused`, `shareLibraryUrl`.

# STEP 1 — 실패하는 테스트부터
1. T-1~T-6, T-9, T-10, T-14, T-15, T-17, T-18, T-21, T-22를 해당 파일에 "160 T-n …" 이름으로 더한다.
2. `npm test`를 돌려 새 행이 실패하는 것을 눈으로 확인한다. **실패하지 않는 행이 있으면 시나리오를 잘못 짚은 것이니 멈추고 보고한다.** 새 함수가 아직 없어 생기는 import 실패도 실패로 기록한다. 다음은 지금도 통과하는 보존 행이다. 그대로 보고하고 멈추지 않는다: T-3 ③~⑥, T-22 ②.
3. T-7·T-8·T-11~T-13·T-16·T-19·T-20 사례와 10장 "바꾸는 기존 assertion" 4줄을 더한다. 158·159에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 한 번 돌려 실패를 기록한다.

# STEP 2 — A. 작품 상세 상태 자리 (D-2)
1. `contentDetailView.ts`에 6장의 상수·타입·`contentDetailStatusSlot`을 더한다.
2. `WatchStatusControl.tsx`에 `loading?: boolean`을 더한다. 참이면 제목 자리 문구, 모든 버튼 `disabled`·`aria-disabled`, 바깥 `View`에 `aria-busy`, 제목에 `accessibilityLiveRegion="polite"`. 겉모양은 `pending`과 같은 흐림이다.
3. `app/content/[id].tsx:563-568`을 슬롯 결과로 바꾼다. `libraryAddReady`(`:273`)는 지우지 않는다. 추가 처리의 방어 조건(`:370`)이 계속 쓴다. 화면 분기에서만 쓰지 않는다. `showLibraryRecovery`·`retryLibraryRead`는 그대로 쓴다. 문구는 상수에서만 가져온다.
4. T-1·T-2가 통과하는지 확인한다.

# STEP 3 — B. 포스터 (D-3·D-4·D-11)
1. `posterSource.ts`: AniList 규칙과 `posterFilePlan`(6장). `PosterSource` 타입을 내보내고 `PosterViewer`의 `PosterViewerImage`는 그 타입을 쓴다.
2. `posterFileData.ts`: `fetchPosterImage`에 4번째 인자 `cache`. 값이 있을 때만 `fetch` 옵션에 넣는다.
3. `posterFile.ts`: 기본으로 읽고, 중단이 아닌 실패면 `"no-store"`로 한 번 더. D-4 주석을 단다. 두 번째도 실패하면 그 오류를 던진다.
4. `PosterViewer.tsx`: 6장 `PosterContent` 상태대로 바꾼다. 파일 `catch`에서 `onFallback`을 지운다. `다시 불러오기`는 실패한 것만 다시 한다. `open-original-only`는 D-4 안내와 `원본 이미지 열기`만 둔다. 앱 `on-action`은 첫 누름에 준비하고(중복 누름 잠금 유지) 닫히면 중단·정리한다. `:32-36` `popstate` 효과를 지운다.
5. `usePosterViewer.ts`: 6장 1~4. 주석: "Web: the open viewer owns one same-URL history entry with the router id copied, so Back closes only the viewer. Close via UI pops that entry; navigation and blur never touch history (docs/160 D-11)."
6. T-3~T-5·T-21이 통과하는지 확인한다.

# STEP 4 — C. 인물 한글 이름 (D-5~D-7)
1. `personKoreanName.ts`에 6장의 세 함수를 더한다. `shouldSyncFavoriteKoreanName`은 6장 2번(일본어 표기만)을 포함한다.
2. `people.tsx`: 안내 아래 바로가기(D-5). 화면 판정은 함수 결과만 쓴다.
3. `usePeople.ts`: 자동 채우기를 `planKoreanNameBackfill` 결과로만 반영한다. `useFavoriteKoreanNameSync`를 더한다(같은 화면·같은 인물 한 번, 실패 조용히, 사용자 없으면 아무것도 안 함).
4. `app/people/[id].tsx`: 조기 반환보다 위에서 `useFavoriteKoreanNameSync(detail.data, favorites.data)`를 부른다.
5. `services/people.ts`: 6장 타입. `resolve-person-names/index.ts`: `catch` 반환에 `failed: true`.
6. T-6·T-9·T-10이 통과하는지 확인한다.

# STEP 5 — D. 홈 첫 화면·다시 불러오기 (D-8·D-9)
1. `readRetry.ts`에 `needsReadRecovery`·`readRecoveryVisible`을 더한다. `getReadRetryCopy`는 바꾸지 않는다.
2. `src/hooks/useReadRecoveryVisibility.ts`를 만든다(6장 3번). 주석: "A read recovery control appears only when recovery is needed and stays for this visit once shown or pressed, so focus is never dropped (docs/160 D-9, docs/143 F-2)."
3. 6장 7곳 연결 표대로 바꾼다. 누름은 `keep()` 다음 지금 처리. 버튼만(또는 버튼과 오류 안내만) 담은 `View`는 버튼이 보일 때만 그린다.
4. `index.tsx`: 이어보기 묶음(`:154-199`)을 최근 핀 묶음(`:103-152`) 앞으로 통째로 옮긴다. 묶음 안은 바꾸지 않는다.
5. T-14·T-15가 통과하는지 확인한다.

# STEP 6 — E. 공유 링크 (D-10)
1. `src/utils/libraryShareReuse.ts`에 6장의 상수·타입·두 함수를 둔다. `LibraryShareFilters`는 `import type`.
2. `src/types/libraryShare.ts`에 `CreatedLibraryShare`를 더한다.
3. `src/services/libraryShare.ts`: `createLibraryShare`에 찾기·재사용(6장). 주석: "The same ordered items with the same filters show the same page, so reuse the owner's link instead of creating a duplicate; a failed lookup never blocks sharing (docs/160 D-10)." `normalizeShareTitle`을 찾기에도 쓴다.
4. `app/(tabs)/library.tsx`: 무효화(`:458`)는 새로 만들었을 때만. 문구(`:465`·`:469-474`·`:483`)는 `libraryShareResultMessage`로.
5. T-17·T-18이 통과하는지 확인한다.

# STEP 7 — F. 핀 회차 표기 (D-12)
1. `pinContext.ts:12`를 6장대로 바꾼다. `./pinLabels`에서 `formatPinEpisodeLabel`을 가져온다.
2. 10장 "바꾸는 기존 assertion"의 핀 표기 3줄을 바꾼다.
3. T-22가 통과하는지 확인한다.

# STEP 8 — 전체 확인
1. 아래 검증 명령을 돌린다. 수정 후 웹 export로 T-7·T-8·T-11~T-13·T-16·T-19·T-20과 영향 여정을 돌린다: `contentLibraryAddJourney`, `libraryStatusReturnJourney`, `personLibraryReturnJourney`, `providerSeasonDetailJourney`, `earlyAiringProgressJourney`, `manualCachedReadJourney`, `watchStatusCountJourney`, `homeContinueWatchingJourney`, `homeRecentPinsJourney`, `libraryNavigationJourney`, `seasonProgressJourney`, `peopleTabJourney`, `personScreenJourney`, `personHydrationJourney`, `profileSummaryJourney`, `subscribedOttSettingsJourney`, `libraryShareSettingsJourney`, `savedPinReturnJourney`, `pinDraftRecoveryJourney`, `episodeScreenJourney`, `mobileIntegratedJourney`.
   - 깨지는 줄은 10장 "대기 표시와 기존 여정"·"홈 순서·다시 불러오기와 기존 여정"대로만 고친다.
2. `npx --yes deno check --no-lock --no-config supabase/functions/resolve-person-names/index.ts`를 돌린다(저장소 기록과 같은 방식, 이 Mac에는 전역 `deno`가 없다). 배포하지 않는다.
3. M-1·M-2·M-4·M-6·M-8을 확인한다(UI-13.3~13.5).
   - 실제 계정 화면은 읽기만 한다. 10장 "수동 확인" 머리의 금지 목록을 지킨다.
   - 검색 탭·인물 탭·인물 상세는 실제 계정으로 열지 않는다. M-3·M-5·M-7은 "사람이 할 일"에 넣는다.
   - 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다.

# STEP 9 — 문서
- `docs/README.md`: 160 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
- `docs/00_work_chapters.md` 10장 표, CH0-30 아래에 한 행을 더한다: `| CH0-31 | [160 작품 상세·포스터·인물 이름·홈·공유·핀 표기](160_detail_status_poster_person_name_fixes_spec.md) | 사람 요청(2026-12-07 4차 화면 점검 + 2026-12-08 결정 대기 합침) | <결과>. CH0 종료 조건 2/4 유지 |`
- `docs/00_ui_style_rules.md`
  - UI-6.4 끝에 두 줄:
    - "버튼처럼 누를 수 있는 것이 늦게 오는 데이터에 달려 있으면, 같은 자리·같은 높이의 비활성 대기 모양을 먼저 그린다. 뒤늦게 끼어들면 아래 버튼이 밀려 다른 버튼이 눌린다(`contentDetailStatusSlot`, docs/160)."
    - "읽기 다시 불러오기는 복구가 필요할 때(오류, 캐시 없는 오프라인) 나타나고, 이번 방문에 나타났거나 눌렸으면 떠날 때까지 남긴다(`useReadRecoveryVisibility`, docs/160). 정상 상태에 늘 두지 않는다. 작품·인물 정보의 수동 갱신 버튼은 예외다."
  - UI-9 표에 행을 더한다: "`contentDetailStatusSlot` — 작품 상세 상태 자리(docs/160)", "`PosterViewer`, `PosterThumbnail`, `usePosterViewer` — 포스터 확대 보기·다운로드·공유·웹 뒤로 가기. 원본 주소는 `getPosterSource`, 파일 준비 시점은 `posterFilePlan`(docs/160)", "`missingKoreanNamePeople` — 한글 이름 없는 인물 바로가기(docs/160)", "`useReadRecoveryVisibility`, `needsReadRecovery` — 읽기 다시 불러오기 노출(docs/160)", "`formatPinEpisodeLabel` — 핀 회차 표기, 목록·상세·작성 공통(docs/160)".
  - UI-10에 한 줄: "UI-10.4 전체 화면 보기(포스터 확대)만 웹에서 브라우저 기록 한 칸을 갖는다(`usePosterViewer`). 시트·빠른 보기·메뉴는 갖지 않는다. 안의 적용·이동이 주소를 바꾸므로 뒤로 가기가 그것을 되돌린다(docs/160 D-11)."
- `docs/11_screen_implementation_spec.md`
  - SCR-003(홈) 레이아웃 줄 끝에: "섹션 순서는 이어보기 → 최근 핀 → 곧 방영 시작. 다시 불러오기는 실패한 섹션에만 보인다(docs/160)."
  - SCR-003L 포스터 문단 끝에: "AniList는 큰 이미지로 열고, Kitsu는 웹에서 원본 이미지 열기만 둔다. 앱은 다운로드·공유를 누를 때 파일을 준비한다. 웹 뒤로 가기는 확대만 닫는다(docs/160)."
- `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내). M-1 y 차이, M-2 `naturalWidth`, M-6 첫 이어보기 카드 top을 넣는다.
- 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-55 전부. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

# 검증 명령
순서대로 전부 통과해야 한다.
```
npm test
npm run typecheck
npm run lint
```
이 Mac은 기본 node가 깨져 있으므로 검증 스킬의 Node 24 옵션을 쓴다.
```
PATH=/opt/homebrew/opt/node@24/bin:$PATH python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```
- `npm test`에서 기존 테스트가 하나도 깨지지 않아야 한다(기준선은 시작할 때 기록한 수).
- 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 재사용한다.

# DEFINITION OF DONE
- [ ] T-1, T-2, T-3 ①②, T-4~T-6, T-9, T-10, T-14, T-15, T-17, T-18, T-21, T-22 ①③④가 수정 전에 실패했고 수정 후 통과한다(실패 출력 보고)
- [ ] T-7·T-8·T-11~T-13·T-16·T-19·T-20이 수정 후 통과한다(수정 전 결과 보고)
- [ ] STEP 8 영향 여정과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다. 10장 두 규칙으로 고친 여정 줄을 모두 보고했다
- [ ] typecheck가 통과하고 lint 새 경고가 0개다. `resolve-person-names` Deno 검사가 통과한다
- [ ] 서재에서 연 작품의 버튼 줄이 상태가 뜰 때 움직이지 않는다(T-8, M-1)
- [ ] 웹 AniList 포스터가 큰 이미지로 열리고 다운로드·공유가 된다. Kitsu는 원본 열기만 있다(T-7, M-2)
- [ ] 파일 실패가 보이는 이미지를 바꾸지 않는다(T-5, T-7 ④)
- [ ] 웹 포스터 확대에서 브라우저 뒤로가 확대만 닫는다(T-20, M-8)
- [ ] 홈 375 첫 화면에 이어보기 카드가 보이고, 정상일 때 7곳에 다시 불러오기가 없다(T-15, T-16, M-6)
- [ ] 같은 목록 재공유가 새 링크를 만들지 않는다(T-17, T-19)
- [ ] 핀 상세·작성 회차 표기가 핀 탭·홈과 같다(T-22, 바꾼 assertion 3줄)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 웹·앱 수동 확인 표(M-1~M-8)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
src/utils/contentDetailView.ts
src/utils/contentDetailView.test.ts
src/components/content/WatchStatusControl.tsx
app/content/[id].tsx
src/utils/posterSource.ts
src/utils/posterSource.test.ts
src/utils/posterFileData.ts
src/utils/posterFile.ts
src/components/content/PosterViewer.tsx
src/hooks/usePosterViewer.ts
src/utils/personKoreanName.ts
src/utils/personKoreanName.test.ts
app/(tabs)/people.tsx
src/hooks/usePeople.ts
app/people/[id].tsx
src/services/people.ts
supabase/functions/resolve-person-names/index.ts
app/(tabs)/index.tsx
app/(tabs)/profile.tsx
app/settings/subscribed-otts.tsx
app/settings/library-shares.tsx
src/utils/readRetry.ts
src/utils/readRetry.test.ts
src/hooks/useReadRecoveryVisibility.ts
src/utils/libraryShareReuse.ts
src/utils/libraryShareReuse.test.ts
src/types/libraryShare.ts
src/services/libraryShare.ts
app/(tabs)/library.tsx
src/utils/pinContext.ts
src/utils/mobileInput.test.ts
scripts/convergenceGuard.test.ts
scripts/qa/libraryNavigationJourney.cjs
scripts/qa/contentLibraryAddJourney.cjs
scripts/qa/peopleTabJourney.cjs
scripts/qa/personScreenJourney.cjs
scripts/qa/homeRecentPinsJourney.cjs
scripts/qa/libraryShareSettingsJourney.cjs
scripts/qa/savedPinReturnJourney.cjs
scripts/qa/pinDraftRecoveryJourney.cjs
scripts/qa/episodeScreenJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/11_screen_implementation_spec.md
docs/development_next_steps.md
```
STEP 8 영향 여정 파일은 10장 두 규칙("대기 표시와 기존 여정", "홈 순서·다시 불러오기와 기존 여정")의 범위에서만 고칠 수 있다. 다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 154~159·"148 후속"·포스터 확대 커밋 여부, 기준선 통과 수
2. STEP 1 실패 출력: T-1~T-6·T-9·T-10·T-14·T-15·T-17·T-18·T-21·T-22 행마다 한 줄, T-7·T-8·T-11~T-13·T-16·T-19·T-20 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint`, Deno 검사 결과
4. T-7·T-8·T-11~T-13·T-16·T-19·T-20과 영향 여정의 수정 후 결과, 10장 두 규칙으로 고친 여정 사례·줄 목록
5. UI-13.2 검사 결과
6. 수동 확인 표(웹 375·1440 / iOS)와 E-1~E-55 대응. M-1은 새로고침 3번의 y 차이, M-2는 `naturalWidth`와 버튼 활성까지 걸린 시간, M-6은 375의 첫 이어보기 카드 top과 하단 탭 top
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안: 경로 목록과 제목 예시. A(작품 상세 상태 자리), B(포스터: 화질·파일·뒤로 가기), C(인물 한글 이름·서버), D(홈 순서·다시 불러오기), E(공유 링크 재사용), F(핀 회차 표기)로 나눈다. 154~159·포스터 확대가 커밋 전이면 겹치는 파일을 적는다. 커밋은 하지 않는다.
9. 사람이 할 일: `resolve-person-names` 재배포, M-3(실제 계정 인물 탭 → 상세 → 목록), M-4(iOS), M-5(재배포 뒤 실패 표시 확인), M-7(실제 계정 공유 재사용)

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다. `resolve-person-names` 재배포는 사람이 한다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.** 10장의 바꾸는 assertion 4줄과 두 규칙("대기 표시와 기존 여정"의 대기 한 줄, "홈 순서·다시 불러오기와 기존 여정"의 순서 줄·실패 준비 줄)만 예외다.
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.
