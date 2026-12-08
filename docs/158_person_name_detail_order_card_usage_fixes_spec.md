# 158. 인물 이름·작품 상세 순서·카드 표시 실사용 정정

작성일: 2026-12-06
대상 브랜치 기준: main (`8513f75`) + 미커밋 154·155·156·157 작업트리. 157까지 커밋돼 있어도 내용은 같다.
선행 문서: [공통 UI](00_ui_style_rules.md), [39 작품 상세 배치](39_content_detail_saas_redesign_spec.md) C-6·섹션 순서, [157 이어보기→회차 목록](157_resume_episode_flow_usage_fixes_spec.md) D-4·D-7, [140 핀 탭](140_pin_tab_filters_workflow_fixes_spec.md), [153 같은 일은 한 곳에서](153_implementation_convergence_fixes_spec.md)
챕터: CH0 · 계획: CH0-29 · 계기: 사람 요청(2026-12-06, 157 검증 뒤 로그인한 실제 계정으로 웹 375·1440 2차 점검)

## 1. 문제 정의

| # | 화면 | 사용자가 겪는 증상 |
|---|---|---|
| F-1 | 인물 상세 | 한국 배우 이정은(`tmdb:1572354`)이 `李静恩(이정은)`으로 보인다. 일본 인물용 "한자(한글 읽기)" 형식이 한국 인물에 붙는다. 같은 배우가 작품 상세 출연진에서는 `이정은`이라 화면마다 이름이 다르다 |
| F-2 | 작품 상세(375) | 줄거리가 페이지 3,292px 중 2,363px에 있다(스크롤 영역 높이 748px, 세 화면 아래). 별점·후기·소감·본 시기 입력(내 감상, 약 920px)이 그 위를 막는다. 본 횟수 칸 아래에는 아무것도 바꾸지 않았는데 "저장할 변경사항이 없어요."가 늘 붙어 있다 |
| F-3 | 서재 목록·갤러리 카드, 공유 서재 | "보고 싶음"·"보는 중" 카드 메타 줄에 `시청 0회`가 붙는다(`2027 · 애니 · 시청 0회`). 0회는 정보가 아니라 잡음이고 메타 줄 끝이 잘리는 원인이다 |
| F-4 | 서재 목록·갤러리 카드 | 카드마다 같은 이름의 버튼이 두 개다(`X 상세 보기` 포스터 + `X 상세 보기` 정보). 화면 읽기·Tab 이동에서 카드 하나를 두 번 지난다. 실제 계정 서재 첫 화면에서 8개 이름이 4쌍으로 나온 것을 확인했다 |
| F-5 | 인물 상세 작품 목록 | 본 작품 행에 `봤어요`가 두 번 나온다(본문 배지 + 오른쪽 상태 버튼). 완료 작품은 포스터 체크까지 세 번이다 |
| F-6 | 회차 목록·홈 최근 핀·인물 상세 | 날짜 형식이 화면마다 다르다. 회차 목록은 원본 `2026-09-06`, 같은 목록의 공개 예정은 `26.12.11 공개 예정`. 홈 최근 핀은 `2026. 11. 28`, 핀 탭 같은 핀은 `11월 28일`. 인물 생년월일은 `1970.01.23` |

## 2. 근본 원인

**F-1.** 서버가 일본어 판정에 한자를 포함하고, 국적을 보지 않는다.
- `supabase/functions/get-person-detail/index.ts:610-621` `pickTmdbAlias`는 TMDB 별명에서 `hasJapanese`(`:631-633`, 가나 **와 한자** `㐀-鿿`) 후보를 먼저 고른다. 이정은의 별명 목록에 중국어 표기 `李静恩`이 있어 `original_name`이 된다(`:133`).
- 앱 `src/utils/japaneseName.ts:21-80` `formatPersonName`은 `name`·`original_name` 중 한글 없는 한자·가나 문자열을 일본 이름으로 보고 `${japanese}(${한글})`로 합친다(`:47`, `:58`). 그래서 `李静恩(이정은)`이 된다.
- 한국 배우는 TMDB 별명에 가타카나 표기(`イ・ジョンウン` 등)도 흔하다. 한자만 막아도 가나 별명이 같은 결과를 낸다.
- 인물 상세는 `cache_policy: "manual-v1"` 저장본을 쓴다(`:74-97`). 저장본이 맞으면 `name_ko`만 저장 프로필에서 다시 계산하고(`:88-95`) `original_name`은 예전 값 그대로다.

**F-2.** 섹션 순서와 문구 판정이 원인이다.
- 섹션 순서는 `src/utils/contentDetailView.ts:66-67` `contentDetailSections`가 정한다. 1열은 `progress → watchCount → providers → review → overview → cast → danger`, 2열 본문은 `progress → review → overview → cast`. 39 명세가 정한 순서다(39 51행·C-1~C-5).
- `src/utils/watchCountInput.ts:44-52` `describeWatchCountSaveState`가 `unchanged`에도 문구를 돌려준다. `WatchCountCard.tsx`는 저장 중이 아니면 그 문구를 늘 그린다. 저장 버튼은 이미 비활성이라 문구가 할 일이 없다.

**F-3.** 서재 카드 세 곳이 `createWatchCountLabel(item.watch_count, { includeZero: true })`를 쓴다.
- `src/components/content/ContentCard.tsx:41`
- `src/components/content/ContentGalleryCard.tsx:52`
- `src/components/library/LibraryShareScreenContent.tsx:158`

**F-4.** 157 D-7에서 카드의 버튼 중첩을 풀면서 갤러리 카드 구조(포스터 버튼 + 정보 버튼)를 그대로 따랐다. 두 버튼 모두 이름·역할이 같고 둘 다 Tab 순서에 있다.
- `ContentCard.tsx:51-61`
- `ContentGalleryCard.tsx:64-74`

**F-5.** `app/people/[id].tsx` `CreditRow`가 상태를 두 번 그린다.
- 정보 버튼 안 상태 배지(`:781-788`)
- 상태 버튼 글자(`:816-818`, `statusMeta.label`)

정보 버튼(`:750`)에는 명시 이름이 없다. 그래서 화면 읽기 이름이 배지 글자에서 상태를 얻고 있었다.

**F-6.** 같은 일을 여러 곳에서 다르게 한다.
- 회차 목록 메타 `src/components/content/EpisodeSelector.tsx:166`이 `episode.air_date`를 그대로 쓴다.
- 공개 예정은 `src/utils/episodeListView.ts:67-73`이 홈·서재용 `formatUpcomingEpisodeDate`(`YY.MM.DD`)를 빌려 쓴다.
- 홈 최근 핀 `src/components/pins/RecentPinCard.tsx:67`은 파일 안 복제본 `formatPinDate`(`:73-81`)를 쓴다. 핀 탭은 `src/utils/pinListUi.ts:113-123` `formatPinRelativeDate`(`오늘`·`어제`·`N일 전`·`M월 D일`)를 쓴다.
- 인물 상세 생년월일은 `app/people/[id].tsx:996-1001` 파일 안 `formatDate`다.

## 3. 재현 시나리오

1. 웹 375에서 로그인한 계정으로 `닥터X: 하얀 마피아의 시대` 상세 → 출연 `이정은` → 인물 상세. 제목이 `李静恩(이정은)`이다(F-1).
2. 같은 작품 상세에서 스크롤 영역을 위에서부터 본다. 내 감상 입력 묶음 뒤 2,363px에서야 `줄거리`가 나온다. 본 횟수 칸 아래 "저장할 변경사항이 없어요."가 보인다(F-2).
3. 서재 → 갤러리 보기. `보고 싶음` 카드 메타 줄에 `시청 0회`(F-3).
4. 같은 화면에서 `[aria-label$="상세 보기"]`를 세면 카드 수의 두 배다(F-4).
5. 2의 인물 상세 → 작품 활동 → `닥터X` 행: 본문 `봤어요` + 버튼 `봤어요`(F-5).
6. 홈 이어보기 `포핸즈 5화` → 회차 목록 `4화 2026-09-06`. 홈 최근 핀 `2026. 11. 28` ↔ 핀 탭 `11월 28일`(F-6).

## 4. 설계 결정

### D-1. 저장·조회 동작은 바꾸지 않는다
- DB·마이그레이션·RLS·조회 종류와 횟수는 그대로다.
- 서버는 `get-person-detail`의 원어 이름 선택만 바꾼다. 응답 모양(`PersonDetail` 필드)은 그대로다.
- `favorite_people` 저장 행은 고치지 않는다(12장).

### D-2. 일본어 표기 별명은 일본 인물일 때만 원어 이름이 된다 (F-1)
- `isJapaneseTmdbPerson(profile)`을 `supabase/functions/_shared/personNames.ts`에 둔다. 판정 순서는 6장이다.
- 출생지가 있으면 출생지로 정한다. 출생지가 없을 때만 출연작의 원제 문자와 TV 제작 국가를 센다.
- 일본 인물이 아니면 가나·한자 별명을 모두 건너뛰고 라틴 별명을 쓴다. 가나 별명도 막는 이유는 2장 F-1 셋째 항목이다.
- 일본 인물이면 지금처럼 별명 순서상 첫 일본어 표기를 고른다. 일본 인물의 표시는 지금과 같다.
- 중국·대만·홍콩 출생 인물도 일본 인물이 아니다. 지금의 `周星驰(주성치)` 형식은 `주성치` + 보조 라틴 표기로 바뀐다. "한자(한글 읽기)"는 일본 인물 읽기를 위해 만든 형식이라 이것이 맞다.
- 앱 `formatPersonName`은 바꾸지 않는다. 서버가 넘기는 `original_name`이 바르면 앱 표시도 바르다.

### D-3. 저장본이 맞아도 원어 이름은 저장 프로필에서 다시 고른다 (F-1)
- `get-person-detail/index.ts:88-95`의 저장본 경로는 이미 저장 프로필을 읽어 `name_ko`를 다시 계산한다. 같은 자리에서 `original_name`도 `pickTmdbOriginalName`으로 다시 고른다.
- 외부 요청은 늘지 않는다. 배포만 하면 "인물 정보 다시 불러오기" 없이 이정은이 바로 고쳐진다.

### D-4. 줄거리를 내 감상 입력 앞에 둔다 (F-2, 39 섹션 순서 대체)
- 1열: `progress → watchCount → providers → overview → review → cast → danger`
- 2열 본문: `progress → overview → review → cast`. 옆 열은 그대로다.
- 줄거리 카드는 4줄 + 더보기라 짧다. 375에서 줄거리가 내 감상 높이(약 920px)만큼 올라온다.
- 상태·진행·보러가기 같은 "지금 할 일" 섹션은 그대로 위에 둔다.
- 이 결정은 39 명세 51행과 C-1~C-3·C-5의 순서를 대체한다. 39의 다른 결정은 그대로다.

### D-5. 바꾼 게 없으면 본 횟수 문구를 그리지 않는다 (F-2)
- `describeWatchCountSaveState({ kind: "unchanged" })`는 `null`이다.
- 완료 최소 횟수 안내(`below-completed-minimum`)는 그대로다. 저장 버튼 비활성 조건도 그대로다.

### D-6. 서재 카드는 본 횟수가 1회 이상일 때만 보인다 (F-3)
- 2장 F-3의 세 곳에서 `includeZero: true`를 뺀다.
- `createLibraryWatchStateLabel`(`contentMetaDisplay.ts:31-40`, 시즌 등록 표시)은 바꾸지 않는다.

### D-7. 카드의 포스터 버튼은 누를 수만 있고 화면 읽기·Tab에서는 빠진다 (F-4)
> 2026-12-07 사용자 요청으로 포스터는 독립된 확대 버튼으로 바뀌었다. 작품 정보 영역이 ‘상세 보기’를 담당한다. 현재 동작은 [라이브러리 화면 명세](11_screen_implementation_spec.md#scr-003l--라이브러리)를 따른다.

- `ContentCard`·`ContentGalleryCard`의 포스터 `Pressable`은 `onPress`를 유지한다. 대신 다음을 단다.
  - `accessible={false}`, `focusable={false}`
  - `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`, `aria-hidden`
  - `accessibilityRole`·`accessibilityLabel`은 지운다.
- 정보 버튼(`X 상세 보기`)이 카드의 유일한 상세 이동 이름이 된다.
- 이어보기 버튼, 157 D-7의 형제 구조, 겉보기는 그대로다. 마우스·터치로 포스터를 누르면 지금처럼 상세로 간다.
- 같은 방식의 장식 숨김은 `src/components/pins/PinListCard.tsx:39` 등에 있다.

### D-8. 인물 작품 행의 상태는 버튼 한 곳에서 보인다 (F-5)
- 본문 배지(`:781-788`)와 그 전용 스타일(`statusBadge`, `statusBadgeText`)을 지운다.
- 상태 버튼의 글자·아이콘·메뉴, 포스터 체크는 그대로다.
- 정보 버튼(`:750`)에 `personCreditLinkLabel`로 만든 명시 이름을 단다. 상태가 있으면 상태 이름을 끝에 붙인다. 화면 읽기에서 상태 정보가 사라지지 않게 하기 위해서다.
- 상태 버튼의 접근성 이름 `${title} 감상 상태 (추가|변경|확인 필요)`는 바꾸지 않는다. 인물 여정이 이 이름으로 버튼을 찾는다.

### D-9. 날짜 하나는 `YYYY.MM.DD`, 핀 날짜는 핀 탭 규칙 하나로 (F-6)
- `src/utils/contentMetaDisplay.ts`에 `formatCalendarDate`를 더한다(6장).
- 회차 목록 메타의 공개일과 인물 생년월일이 이 함수를 쓴다. 인물 파일의 `formatDate`는 지운다.
- `episodeRowAiringLabel`의 공개 예정 날짜도 이 함수로 만든다(`2026.12.11 공개 예정`). 같은 목록 안에서 날짜 형식이 하나가 된다.
- 홈·서재 배지용 `formatUpcomingEpisodeDate`와 `airingBadge`는 바꾸지 않는다.
- 홈 최근 핀은 `formatPinRelativeDate`를 쓰고 파일 안 복제본을 지운다. 핀 탭과 같은 핀이 같은 날짜로 보인다.
- `pinListUi.formatPinDate`(핀 상세의 "저장일")는 그대로다.

> D-N은 바꾸면 안 된다. 바꿔야 한다고 판단되면 구현하지 말고 보고한다.

## 5. 기각한 대안

| 대안 | 기각 이유 |
|---|---|
| 앱 `formatPersonName`에서 한국 이름 모양(공백 없는 한글 2~4자)으로 일본 인물을 가른다 | 띄어쓰기 없는 일본 인명 표기·외자 이름에서 틀린다. 국적 근거는 서버의 출생지·출연작에만 있다 |
| `favorite_people`의 `original_name`을 일괄 고친다 | DB 쓰기·백필이다. D-1 밖이다. 상세 화면은 D-3으로 바로 고쳐진다 |
| 내 감상을 접힌 상태로 시작한다 | 입력이 한 번 더 필요해진다. 순서만 바꿔도 줄거리가 올라온다 |
| 줄거리를 히어로 안으로 | 39에서 히어로 높이 문제로 기각했다 |
| 카드 포스터 버튼을 지운다 | 큰 포스터를 누르는 습관이 끊긴다. 누르기는 그대로 두고 이름만 하나로 줄인다 |
| 인물 행의 상태 버튼 글자를 "변경"으로 바꾸고 배지를 남긴다 | 인물 여정의 버튼 글자 검사(`봤어요`·`보는 중` 등 12곳)를 모두 바꿔야 한다. 드롭다운은 현재 값을 보이는 것이 일반적이다 |
| `formatUpcomingEpisodeDate`를 `YYYY.MM.DD`로 바꾼다 | 홈 배지 축약(`MM.DD 공개`)의 정규식과 157 검사가 함께 흔들린다. 회차 목록 한 곳만 바꾼다 |

## 6. 계약 (타입·판정 순서)

```ts
// supabase/functions/_shared/personNames.ts
type TmdbJapaneseSignal = Pick<TmdbPersonProviderProfile, "place_of_birth" | "combined_credits">;
/** Japanese-script aliases are native names only for Japanese people (docs/158 D-2). */
export function isJapaneseTmdbPerson(profile: TmdbJapaneseSignal): boolean;
export function pickTmdbOriginalName(
  displayName: string,
  profile: Pick<TmdbPersonProviderProfile, "also_known_as"> & TmdbJapaneseSignal
): string | null;
```

**`isJapaneseTmdbPerson`**
1. `place_of_birth`를 다듬은 값이 비어 있지 않으면, `/japan|日本/i`가 맞을 때만 `true`다. 다른 출생지는 `false`다.
2. 출생지가 없으면 `combined_credits.cast`를 센다. 행마다 한 번만 센다.
   - 일본: `origin_country`에 `"JP"`가 있거나 `original_title ?? original_name`에 가나(`぀-ヿ`)가 있다.
   - 한국: `origin_country`에 `"KR"`이 있거나 원제에 한글이 있다.
   - 둘 다 아니면 세지 않는다.
3. 일본 > 한국이면 `true`, 아니면(같음·0 포함) `false`다.

**`pickTmdbOriginalName`**
1. 후보는 `also_known_as`를 다듬어 빈 값과 `displayName`과 같은 값을 뺀 목록이다.
2. 일본 인물이면 일본어 표기(가나·한자) 후보 중 첫째를 돌려준다.
3. 아니면(또는 일본어 표기 후보가 없으면) 라틴 문자 후보 중 첫째를 돌려준다.
4. 없으면 `null`이다.
5. 일본어 표기·라틴 판정은 `personNames.ts`가 이미 import하는 `_shared/japaneseReading.ts`의 `hasJapaneseScript`·`hasLatin`을 쓴다. `get-person-detail`의 사본 `hasJapanese`(`:631-633`)·`hasLatin`(`:623-625`)은 지우고, 같은 파일의 다른 사용처(`:554-555` AniList 경로)는 `japaneseReading.ts`의 두 함수를 import해 쓴다. 문자 범위는 같다(가나 `぀-ヿ`, 한자 `㐀-鿿`, 라틴 `[A-Za-z]`).
6. 가나 판정(`isJapaneseTmdbPerson` 2단계)은 `/[぀-ヿ]/`이다. 같은 범위의 기존 함수가 `japaneseReading.ts`에 있으면 그것을 쓴다.

**`get-person-detail/index.ts`**
- `:133` → `original_name: pickTmdbOriginalName(displayName, detail)`
- `:88-95` 저장본 경로 → `person = { ...person, original_name: pickTmdbOriginalName(person.name, profile), category: …, name_ko: …, name_ko_source: … }`
- `pickTmdbAlias`(`:610-621`)는 지운다.

```ts
// src/utils/contentMetaDisplay.ts
/** "YYYY-MM-DD" only → "YYYY.MM.DD"; anything else → null (docs/158 D-9). */
export function formatCalendarDate(value: string | null | undefined): string | null;
```
- `/^(\d{4})-(\d{2})-(\d{2})$/`만 받는다. 달 01~12, 일 01~31이 아니면 `null`이다.

```ts
// src/utils/personCredits.ts
/** Name of the credit link; status is spoken here because the row shows no status badge (docs/158 D-8). */
export function personCreditLinkLabel(input: {
  title: string; originalTitle: string | null; meta: string | null; role: string | null; statusLabel: string | null;
}): string;
```
- 순서는 `title`, `originalTitle`(제목과 다를 때만), `meta`, `role ? "역할 " + role : null`, `statusLabel`이다. 빈 값을 빼고 `", "`로 잇는다.
- `statusLabel`은 화면의 `getStatusMeta(status).label`을 넘긴다(상태가 없으면 `null`).

**`episodeRowAiringLabel`**: 공개 예정 문자열은 `` `${formatCalendarDate(nextAirDate)} 공개 예정` ``이다. `formatCalendarDate`가 `null`이면 `"공개 전"`이다. 다른 판정은 그대로다.

**`contentDetailSections`**: D-4 순서. `enabled` 판정은 그대로다.

**`describeWatchCountSaveState`**: `unchanged` → `null`. 나머지는 그대로다.

## 7. 데이터 모델 / SQL

없다. 마이그레이션·RLS·테이블 변경이 없다.

## 8. 화면 명세

UI 규칙 준수(UI-1~UI-13). 화면 고유 값만 적는다.

| 화면 | 위치 | 지금 | 바뀐 뒤 |
|---|---|---|---|
| 인물 상세(한국 인물) | 이름 | `李静恩(이정은)` | `이정은`(보조 라틴 표기가 있으면 그 줄) |
| 인물 상세(일본 인물) | 이름 | `堺雅人(사카이 마사토)` | 그대로 |
| 작품 상세 1열 | 섹션 순서 | …보러가기 → 내 감상 → 줄거리 → 출연… | …보러가기 → 줄거리 → 내 감상 → 출연… |
| 작품 상세 2열 | 본문 순서 | 시청 진행 → 내 감상 → 줄거리 → 출연 | 시청 진행 → 줄거리 → 내 감상 → 출연 |
| 작품 상세 | 본 횟수 아래 | "저장할 변경사항이 없어요." | 없음(완료 최소 안내는 그대로) |
| 서재 카드·공유 서재 | 메타 줄 | `… · 시청 0회` | 0회면 없음, 1회 이상은 `시청 N회` |
| 서재 목록·갤러리 카드 | 접근성 | 버튼 `X 상세 보기` ×2 | 정보 버튼 하나. 포스터는 누르면 이동, Tab·화면 읽기에서는 빠짐 |
| 인물 상세 작품 행 | 상태 | 본문 배지 + 버튼 | 버튼만(포스터 체크 유지). 정보 버튼 이름 끝에 상태 |
| 회차 목록 | 메타 | `2026-09-06 · 62분`, `26.12.11 공개 예정` | `2026.09.06 · 62분`, `2026.12.11 공개 예정` |
| 홈 최근 핀 | 날짜 | `2026. 11. 28` | 핀 탭과 같음(`오늘`·`어제`·`N일 전`·`11월 28일`·다른 해는 `2025. 05. 03`) |

## 9. 엣지 케이스

| # | 상황 | 기대 동작 | 확인 |
|---|---|---|---|
| E-1 | 한국 출생, 별명에 한자·가나·라틴 | 라틴 별명 | T-1 |
| E-2 | 일본 출생, 별명 한자 먼저 | 한자 별명(지금과 같음) | T-2 |
| E-3 | 출생지 없음, 일본 원제·JP 작품이 많음 | 일본어 표기 별명 | T-3 |
| E-4 | 출생지 없음, 한국 작품이 많거나 같음 | 라틴 별명 | T-3 |
| E-5 | 중국 출생 | 라틴 별명 | T-4 |
| E-6 | 별명 없음·라틴 없음 | `null` | T-5 |
| E-7 | 저장본 적중(`from_cache: true`) | 저장 프로필로 원어 이름을 다시 고름, 외부 요청 0 | T-6, M-1 |
| E-8 | 저장 프로필이 없음 | 저장본 값 그대로(지금과 같음) | T-6 |
| E-9 | 미등록 작품 상세 | 섹션 `providers → overview → cast`(지금과 같음) | T-7 |
| E-10 | 영화(진행 없음) | 2열 본문 `overview → review` | T-7 |
| E-11 | 완료 작품 본 횟수 0 입력 | 최소 안내 그대로 | T-8 |
| E-12 | 본 횟수 1 이상 | `시청 N회` 그대로 | T-9 |
| E-13 | 포스터 클릭(마우스·터치) | 상세로 이동 | T-14, M-3 |
| E-14 | Tab으로 서재 카드 이동 | 카드마다 상세 버튼 한 번, 이어보기 버튼이 있으면 그다음 | T-14, M-3 |
| E-15 | 인물 작품 상태 없음·확인 필요·저장 중 | 정보 버튼 이름에 상태 없음, 버튼 글자 그대로 | T-11 |
| E-16 | `air_date` 없음·`2026-09`·`2026-13-01` | 메타에서 날짜 생략 | T-10 |
| E-17 | 공개 예정 날짜 형식이 잘못됨 | `공개 전` | T-12 |
| E-18 | 오늘·어제 저장한 핀 | 홈과 핀 탭 모두 `오늘`·`어제` | T-13 |

## 10. 테스트 표

모든 행을 테스트로 옮긴다. 줄이지 않는다.

| ID | 파일 | 입력 | 기대 |
|---|---|---|---|
| T-1 | `supabase/functions/_shared/personNames.test.ts` | `displayName "이정은"`, 출생지 `"Seoul, South Korea"`, 별명 `["李静恩", "イ・ジョンウン", "Lee Jung-eun"]` | `pickTmdbOriginalName` = `"Lee Jung-eun"`, `isJapaneseTmdbPerson` = `false` |
| T-2 | 같은 파일 | 출생지 `"Osaka, Japan"`, 별명 `["堺雅人", "さかい まさと", "Masato Sakai"]` | `"堺雅人"`. 출생지 `"日本・宮崎県"`도 `true` |
| T-3 | 같은 파일 | 출생지 `null`. ① 원제 가나 2개 + `origin_country ["JP"]` 1개 + 한국 1개 ② 한국 2개 + 일본 2개 ③ 출연작 0 | ① `true`, 별명 `["中村悠一", "Yuichi Nakamura"]` → `"中村悠一"` ② `false` ③ `false` |
| T-4 | 같은 파일 | 출생지 `"Hong Kong"`, 별명 `["周星驰", "Stephen Chow"]` | `"Stephen Chow"` |
| T-5 | 같은 파일 | 별명 `[]`, `[" ", "이정은"]`(표시 이름과 같음), `["李静恩"]`(한국 출생) | 모두 `null` |
| T-6 | `scripts/convergenceGuard.test.ts` "158 T-6" | `get-person-detail/index.ts` 소스 | `pickTmdbAlias`·`function hasJapanese`·`function hasLatin`이 없다. `pickTmdbOriginalName(`이 2번(`:133` 자리, 저장본 경로) 나온다. 저장본 경로 블록에 `original_name:`이 있다 |
| T-7 | `src/utils/contentDetailView.test.ts` | C-1~C-5 입력 | 10장 아래 "바꾸는 기존 assertion" 표의 기대값 |
| T-8 | `src/utils/watchCountInput.test.ts` | `describeWatchCountSaveState({ kind: "unchanged" })`, `({ kind: "below-completed-minimum", minimum: 1 })`, `({ kind: "savable", value: 2 })` | `null`, `"완료한 작품은 최소 1회예요. 0회로 두려면 완료 상태를 먼저 해제하세요."`, `null` |
| T-9 | `scripts/convergenceGuard.test.ts` "158 T-9" | `ContentCard.tsx`·`ContentGalleryCard.tsx`·`LibraryShareScreenContent.tsx` | `includeZero` 문자열이 없다 |
| T-10 | `src/utils/contentMetaDisplay.test.ts` | `"2026-09-06"`, `"1970-01-23"`, `"2026-09"`, `"2026-13-01"`, `"2026-09-32"`, `"2026-09-06T00:00:00Z"`, `""`, `null`, `undefined` | `"2026.09.06"`, `"1970.01.23"`, 나머지 `null` |
| T-11 | `src/utils/personCredits.test.ts` | ① 제목·원제 다름·메타·역할·`"봤어요"` ② 원제 = 제목, 역할 `null`, 상태 `null` | ① `"닥터X, Doctor X, 2026.10 · 한국 드라마, 역할 Jeong Hee-sook, 봤어요"` ② `"닥터X, 2026.10 · 한국 드라마"` |
| T-12 | `src/utils/episodeListView.test.ts` | 157 airing 픽스처, 24화 / `nextAirDate "2026-12-32"` | `"2026.12.11 공개 예정"` / `"공개 전"` |
| T-13 | `scripts/convergenceGuard.test.ts` "158 T-13" | `RecentPinCard.tsx`, `app/people/[id].tsx` | 둘 다 `function formatPinDate`·`function formatDate`가 없다. `RecentPinCard.tsx`는 `formatPinRelativeDate`를 import한다. `app/people/[id].tsx`에 `styles.statusBadge`가 없고 `personCreditLinkLabel(`이 있다 |
| T-14 | `scripts/qa/libraryNavigationJourney.cjs` 사례 "158 card-single-detail-name"(기존 프로필 폭 전부) | 합성 서재 3개(이어보기 버튼 1개 포함), 목록·갤러리 보기 | 카드당 `상세 보기` 이름 1개. Tab 순서가 카드1 상세 → 카드1 이어보기 → 카드2 상세…. 포스터 클릭으로 상세 이동. 콘솔·하이드레이션 오류 0 |
| T-15 | `scripts/qa/personScreenJourney.cjs` 사례 "158 single-status"(390) | 완료 1·미추가 1 | 완료 행 텍스트에 `봤어요`가 버튼 안에만 1번. 정보 버튼 `aria-label`이 `, 봤어요`로 끝남. 기존 상태 버튼 검사 전부 통과 |

**바꾸는 기존 assertion** (이 줄만, 의미를 바꾸는 이유는 D-4·D-9)

| 위치 | 지금 | 바뀐 뒤 |
|---|---|---|
| `src/utils/contentDetailView.test.ts:24` C-1 | `main: ["progress", "review", "overview", "cast"]` | `["progress", "overview", "review", "cast"]` |
| `:25` C-2 | `["progress", "watchCount", "providers", "review", "overview", "cast", "danger"]` | `["progress", "watchCount", "providers", "overview", "review", "cast", "danger"]` |
| `:26` C-3 | `main: ["review", "overview"]` | `["overview", "review"]` |
| `:31` C-5 | `main: ["progress", "review", "overview"]` | `["progress", "overview", "review"]` |
| `src/utils/episodeListView.test.ts:72` | `"26.12.11 공개 예정"` | `"2026.12.11 공개 예정"` |
| `scripts/qa/episodeScreenJourney.cjs:515` | `/26\.12\.11 공개 예정/` | `/2026\.12\.11 공개 예정/` |

`contentDetailView.test.ts:28-29`(미등록 C-4)는 바뀌지 않는다. 바뀌면 멈추고 보고한다.

**수동 확인** (실제 계정은 읽기만 한다. 저장·상태 변경·"다시 불러오기"를 누르지 않는다)

| ID | 환경 | 확인 |
|---|---|---|
| M-1 | 배포 뒤 웹 375(사람) | 이정은 인물 상세 이름 `이정은`, 일본 성우 한 명은 `한자(한글)` 그대로 |
| M-2 | 웹 375·1440 | 작품 상세 섹션 순서(8장), 본 횟수 아래 문구 없음 |
| M-3 | 웹 375·1440 | 서재 목록·갤러리 Tab 이동, 포스터 클릭, `시청 0회` 없음 |
| M-4 | 웹 375 | 인물 상세 작품 행 상태 한 번, 회차 목록 날짜, 홈 최근 핀 날짜 = 핀 탭 |
| M-5 | iOS 세로·글자 확대 | M-2~M-4. 못 하면 이유를 기록한다 |

## 11. 변경 파일 목록

| 파일 | 변경 |
|---|---|
| `supabase/functions/_shared/personNames.ts` | `isJapaneseTmdbPerson`, `pickTmdbOriginalName` |
| `supabase/functions/_shared/personNames.test.ts` | T-1~T-5 |
| `supabase/functions/get-person-detail/index.ts` | `:133`, `:88-95`, `:610-633` 정리(6장) |
| `src/utils/contentDetailView.ts` | D-4 순서 |
| `src/utils/contentDetailView.test.ts` | 바꾸는 assertion 4줄 |
| `src/utils/watchCountInput.ts`, `.test.ts` | D-5, T-8 |
| `src/components/content/ContentCard.tsx` | D-6, D-7 |
| `src/components/content/ContentGalleryCard.tsx` | D-6, D-7 |
| `src/components/library/LibraryShareScreenContent.tsx` | D-6 |
| `src/utils/contentMetaDisplay.ts`, `.test.ts` | `formatCalendarDate`, T-10 |
| `src/utils/personCredits.ts`, `.test.ts` | `personCreditLinkLabel`, T-11 |
| `app/people/[id].tsx` | D-8, `formatDate` → `formatCalendarDate` |
| `src/components/content/EpisodeSelector.tsx` | 메타 날짜 |
| `src/utils/episodeListView.ts`, `.test.ts` | 공개 예정 날짜, T-12 |
| `src/components/pins/RecentPinCard.tsx` | `formatPinRelativeDate` |
| `scripts/convergenceGuard.test.ts` | T-6, T-9, T-13 |
| `scripts/qa/libraryNavigationJourney.cjs` | T-14 |
| `scripts/qa/personScreenJourney.cjs` | T-15 |
| `scripts/qa/episodeScreenJourney.cjs` | `:515` 한 줄 |
| `docs/README.md`, `docs/00_work_chapters.md`, `docs/00_ui_style_rules.md`, `docs/development_next_steps.md` | 14장 STEP 6 |

## 12. 범위 밖

- **`favorite_people`에 이미 저장된 원어 이름.** 인물 탭 목록은 저장 행을 쓴다. 한국 인물을 예전에 등록했다면 그 행은 그대로다. 고치려면 DB 쓰기가 필요하다. 사람이 결정한다. 실제 계정 첫 화면 16명 중 보인 한자 표기는 일본 인물뿐이었다.
- **`tmdbKoreanNameInput`의 `nativeName`(`personNames.ts:30-34`)** 판정. 이정은의 `name_ko`는 바르게 나온다. 바꾸지 않는다.
- **출연진 역할명이 영어로 나오는 문제**(`Jeong Hee-sook`, `Lunch Lady`). TMDB 출연 정보의 언어 한계다.
- **"다시 불러오기" 버튼을 늘 보이게 할지**(143 F-2)와 **홈 섹션 순서**(32 D-7). 사람 결정 대기다.
- **핀 상세·작품 상세의 "목록으로".** 작품 상세는 서재로 가고(뒤로와 다름), 핀 상세는 바로 들어왔을 때 핀 탭으로 간다. 동작이 겹치지 않는다.
- **핀 시즌 표기 규칙**(상세 `시즌 1 · 10화` ↔ 목록 `10화`). 157 12장과 같다.
- **서재 갤러리 밀도, URL의 `libraryOwner`, 홈·서재 배지의 `YY.MM.DD`.**

## 13. 확실하지 않음

- 출생지 문자열은 TMDB 입력이라 표기가 다양하다(`Tokyo, Japan`, `日本・東京都`, `Japan`). 일본은 `/japan|日本/i` 하나로 잡는다. 출생지가 `Korea`인데 일본 활동이 주인 재일 인물은 일본 인물이 아니게 된다. 이 경우는 사람이 인물 상세에서 한글 이름을 넣는 기존 경로로 다룬다.
- `focusable={false}`가 RN-web 0.x에서 `tabIndex="-1"`이 되는지 실행으로 확인하지 않았다. T-14가 고정한다. 안 되면 웹에서만 `tabIndex: -1`을 넘기는 방식(`PinFilterPanel.tsx:79`의 `Platform.OS === "web"` 분기)을 쓰고 보고한다.
- iOS VoiceOver에서 숨긴 포스터가 정말 건너뛰어지는지는 M-5에서 본다.

## 14. Codex 실행 지시

# ROLE & GOAL
너는 SceneNote(React Native + Expo + Supabase) 리포의 구현 담당이다. 이번 작업은 **정정**이다. 157 검증 뒤 실제 사용 화면 2차 점검에서 나온 6건(F 표는 1장)을 고친다.
- **A. 인물**: F-1 한국 인물 한자 이름(서버), F-5 작품 행 상태 두 번
- **B. 작품 상세·서재 카드**: F-2 줄거리 순서·본 횟수 문구, F-3 `시청 0회`, F-4 상세 버튼 이름 두 번
- **C. 날짜**: F-6 회차 목록·홈 최근 핀·생년월일

# READ FIRST
1. `docs/00_ui_style_rules.md` — 웹·앱 공통 UI 규칙(UI-4·UI-9·UI-12·UI-13).
2. `docs/158_person_name_detail_order_card_usage_fixes_spec.md` — 이 명세 전체. D-1~D-9, 6장 계약, 9장 E 표, 10장 T 표·바꾸는 assertion.
3. `docs/39_content_detail_saas_redesign_spec.md` 51행·C-1~C-5 — D-4가 대체하는 순서.
4. `docs/157_resume_episode_flow_usage_fixes_spec.md` D-7·D-9 — 카드 형제 구조, 회차 목록 표시(바꾸지 않는 부분).
5. `docs/00_work_chapters.md` 4장-6(커밋은 사람이 한다)·4장-8(같은 일은 한 곳에서).
6. `AGENTS.md` — 테스트 규칙. **테스트 파일에서 React Native나 Supabase 모듈을 import하면 실행이 깨진다.**
7. `.agents/skills/scenenote-verify/SKILL.md` — 검증 절차.
8. 핵심 파일: 2장 원인의 좌표 전부.

# 시작 상태 (반드시 유지)
- `git status`, `git log -1`, 154~157이 커밋됐는지를 기록한다. 커밋 전이면 그 변경을 그대로 두고 그 위에서 작업한다. 다른 작업자의 변경을 되돌리지 않는다.
- 기준선을 기록한다. 157 검증 기준으로는 다음과 같았다.
  - `npm test`: 2,415개 통과·0 실패
  - typecheck: 통과
  - lint: 경고 1개(기존 `src/components/content/EpisodeProgressCard.tsx:74`)
- 157 회차 목록·홈 이어보기, 144 핀 상세, 인물 화면, 서재 이동·상태 복귀, 감상 저장 여정은 끝까지 통과해야 한다.

# 바꾸면 안 되는 설계 결정
- **D-1 (최우선).** DB·마이그레이션·조회 종류와 횟수·`PersonDetail` 응답 모양을 바꾸지 않는다. `favorite_people` 행을 고치는 코드·스크립트를 만들지 않는다. 어기면 사용자 기록과 저장본 규칙이 흔들린다.
- **D-2·D-3.** 일본어 표기 별명(가나·한자)은 `isJapaneseTmdbPerson`이 참일 때만 원어 이름이 된다. 앱 `formatPersonName`(`src/utils/japaneseName.ts`)은 바꾸지 않는다. 저장본 경로는 외부 요청 없이 저장 프로필로만 다시 고른다.
- **D-7.** 카드 포스터는 누르면 상세로 간다. 화면 읽기·Tab에서만 빠진다. 157 D-7의 형제 구조와 겉보기를 바꾸지 않는다.
- **D-8.** 인물 상태 버튼의 접근성 이름·글자·메뉴는 바꾸지 않는다. 인물 여정이 이 이름과 글자로 버튼을 찾는다.
- **D-9.** `formatUpcomingEpisodeDate`, `airingBadge`, `pinListUi.formatPinDate`는 바꾸지 않는다.
- 다음은 호출만 하고 바꾸지 않는다: `createWatchCountLabel`, `createLibraryWatchStateLabel`, `formatPinRelativeDate`, `resolveKoreanName`, `tmdbKoreanNameInput`, `readSavedTmdbPersonProfile`.

# STEP 1 — 실패하는 테스트부터
1. T-1~T-5, T-8, T-10~T-12를 해당 테스트 파일에 "158 T-n …" 이름으로 더한다. T-6·T-9·T-13은 `scripts/convergenceGuard.test.ts`에 더한다. 10장 "바꾸는 기존 assertion" 다섯 줄(`.test.ts` 4곳 + `episodeListView.test.ts:72`)도 이때 바꾼다.
2. `npm test`를 돌려 새 행과 바꾼 assertion이 실패하는 것을 눈으로 확인한다. **실패하지 않는 행이 있으면 시나리오를 잘못 짚은 것이니 멈추고 보고한다.** 새 함수가 아직 없어 생기는 import 실패도 실패로 기록한다.
3. T-14·T-15 사례와 `episodeScreenJourney.cjs:515` 변경을 더한다. 157에서 쓴 방식(픽스처 환경 웹 export 뒤 여정 실행)으로 수정 전 빌드에서 한 번 돌려 실패를 기록한다.

# STEP 2 — 인물 이름 (D-2·D-3, 서버)
1. `personNames.ts`에 6장 계약대로 두 함수를 만든다. 문자 판정은 `japaneseReading.ts`의 기존 함수를 쓴다. 각 함수에 6장의 한 줄 주석을 단다.
2. `get-person-detail/index.ts`
   - `:133`을 `pickTmdbOriginalName(displayName, detail)`로 바꾼다.
   - `:88-95` 저장본 경로에 `original_name`을 더한다.
   - `pickTmdbAlias`(`:610-621`)와 사본 `hasLatin`(`:623-625`)·`hasJapanese`(`:631-633`)를 지운다. `:554-555` AniList 경로는 `japaneseReading.ts`의 `hasLatin`·`hasJapaneseScript`를 import해 쓴다. 동작은 바꾸지 않는다.
3. `deno check supabase/functions/get-person-detail/index.ts`를 쓸 수 있으면 돌린다. 못 쓰면 이유를 보고한다.
4. T-1~T-6이 통과하는지 확인한다.

# STEP 3 — 작품 상세·서재 카드 (D-4~D-7)
1. `contentDetailView.ts:66`의 두 배열을 D-4 순서로 바꾼다.
2. `watchCountInput.ts`에서 `unchanged`의 반환을 `null`로 바꾼다. `WatchCountCard.tsx`는 바꾸지 않는다(이미 `null`이면 그리지 않는다).
3. 2장 F-3의 세 줄에서 `{ includeZero: true }`를 뺀다.
4. `ContentCard.tsx:51-61`, `ContentGalleryCard.tsx:64-74`의 포스터 `Pressable`을 D-7대로 바꾼다.
5. T-7~T-9가 통과하는지 확인한다.

# STEP 4 — 인물 작품 행 (D-8)
1. `personCredits.ts`에 `personCreditLinkLabel`을 만든다.
2. `app/people/[id].tsx` `CreditRow`
   - `:781-788` 배지를 지운다.
   - `:750` 정보 버튼에 `accessibilityLabel={personCreditLinkLabel({ … statusLabel: status ? statusMeta.label : null })}`을 단다. `meta`는 `:774`와 같은 문자열을 쓴다.
   - 이제 아무도 쓰지 않는 `statusBadge`·`statusBadgeText` 스타일만 지운다. `badgeStyle`은 메뉴(`:896`)가 쓰므로 둔다.
3. T-11, T-13의 인물 부분이 통과하는지 확인한다.

# STEP 5 — 날짜 (D-9)
1. `contentMetaDisplay.ts`에 `formatCalendarDate`를 더한다.
2. `EpisodeSelector.tsx:166`을 `airingLabel ?? formatCalendarDate(episode.air_date)`로 바꾼다.
3. `episodeListView.ts:67-73`의 공개 예정 문자열을 6장대로 바꾼다. 쓰지 않게 된 `formatUpcomingEpisodeDate` import는 지운다.
4. `app/people/[id].tsx`: `formatDate(person.birthday)`를 `formatCalendarDate(person.birthday)`로 바꾸고, 파일 안 `formatDate`(`:996-1001`)를 지운다.
5. `RecentPinCard.tsx:67`을 `formatPinRelativeDate(pin.created_at)`로 바꾸고, 파일 안 `formatPinDate`(`:73-81`)를 지운다.
6. T-10, T-12, T-13이 통과하는지 확인한다.

# STEP 6 — 전체 확인과 문서
1. 아래 검증 명령을 돌린다. 수정 후 웹 export로 T-14·T-15와 영향 여정을 돌린다: `episodeScreenJourney`, `homeContinueWatchingJourney`, `libraryNavigationJourney`, `libraryStatusReturnJourney`, `personScreenJourney`, `personLibraryReturnJourney`, `peopleTabJourney`, `reviewPartialSaveJourney`, `reviewErrorEditJourney`, `watchStatusCountJourney`, `publicLibraryReadJourney`.
2. M-2~M-5를 확인한다(UI-13.3~13.5). M-1은 배포 뒤 사람이 한다.
   - 실제 계정 화면은 읽기만 한다. 저장·상태 변경·"다시 불러오기"를 누르지 않는다.
   - 검색 탭(추천 목록)은 열지 않는다.
   - 실제 계정을 쓸 수 없으면 합성 웹 결과로 대신했다고 적는다.
3. 문서를 고친다.
   - `docs/README.md`: 158 행의 상태 칸을 결과에 맞는 상태 용어로 바꾼다. 다른 칸은 바꾸지 않는다.
   - `docs/00_work_chapters.md` 10장 표, CH0-28 아래에 한 행을 더한다: `| CH0-29 | [158 인물 이름·작품 상세 순서·카드 표시](158_person_name_detail_order_card_usage_fixes_spec.md) | 사람 요청(2026-12-06 157 검증 뒤 2차 화면 점검) | <결과> |`
   - `docs/00_ui_style_rules.md` UI-9 표에 두 행을 더한다: "`formatCalendarDate` — 하루 단위 날짜 `YYYY.MM.DD`(docs/158)", "`personCreditLinkLabel` — 인물 작품 행 이름(docs/158)". UI-4에 한 줄을 더한다: "**UI-4.4** 같은 곳으로 가는 버튼이 한 카드에 둘이면 하나만 화면 읽기·Tab에 남기고 나머지는 누르기만 된다(서재 카드, docs/158)."
   - `docs/development_next_steps.md`: 소개 문단 바로 아래 맨 위에 작업 기록을 쓴다(가이드 8장 형식, 다섯 줄 이내).
   - 이 명세 본문은 바꾸지 않는다.

# 엣지 케이스 (전부 처리, 명세서 9장)
E-1~E-18 전부. 보고할 때 각 E를 어느 T 또는 M에서 확인했는지 적는다.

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
- `npm test`에서 기존 테스트가 하나도 깨지지 않아야 한다(기준선은 시작할 때 기록한 수, 10장의 바꾸는 assertion 제외).
- 이번에 바꾼 줄에 UI-13.2 토큰·`Alert`·`accessibilityState` 검사를 돌린다.
- Expo 웹은 8081만 쓴다. 이미 떠 있으면 그 서버를 재사용한다.

# DEFINITION OF DONE
- [ ] T-1~T-13이 수정 전에 실패했고 수정 후 통과한다(실패 출력 보고)
- [ ] T-14·T-15가 수정 후 통과한다(수정 전 결과 보고)
- [ ] STEP 6의 영향 여정과 기존 테스트가 모두 통과하고, 전체 테스트 수가 기준선보다 줄지 않았다
- [ ] typecheck가 통과하고 lint 새 경고가 0개다
- [ ] `get-person-detail`에 일본어 판정 사본이 없고, 저장본 경로도 원어 이름을 다시 고른다(T-6)
- [ ] 서재 카드당 상세 버튼 이름이 하나이고 포스터 클릭은 그대로다(T-14, M-3)
- [ ] 같은 일의 파일 안 사본(`formatPinDate`·`formatDate`)이 없다(T-13)
- [ ] UI-13.2 토큰·`Alert` 검사 0줄(이번에 바꾼 줄)
- [ ] 웹·앱 수동 확인 표(M-2~M-5)를 보고했다

# 변경해야 할 파일 (이 외 파일 수정 금지)
```
supabase/functions/_shared/personNames.ts
supabase/functions/_shared/personNames.test.ts
supabase/functions/get-person-detail/index.ts
src/utils/contentDetailView.ts
src/utils/contentDetailView.test.ts
src/utils/watchCountInput.ts
src/utils/watchCountInput.test.ts
src/components/content/ContentCard.tsx
src/components/content/ContentGalleryCard.tsx
src/components/library/LibraryShareScreenContent.tsx
src/utils/contentMetaDisplay.ts
src/utils/contentMetaDisplay.test.ts
src/utils/personCredits.ts
src/utils/personCredits.test.ts
app/people/[id].tsx
src/components/content/EpisodeSelector.tsx
src/utils/episodeListView.ts
src/utils/episodeListView.test.ts
src/components/pins/RecentPinCard.tsx
scripts/convergenceGuard.test.ts
scripts/qa/libraryNavigationJourney.cjs
scripts/qa/personScreenJourney.cjs
scripts/qa/episodeScreenJourney.cjs
docs/README.md
docs/00_work_chapters.md
docs/00_ui_style_rules.md
docs/development_next_steps.md
```
다른 파일이 필요하면 고치기 전에 이유를 보고한다.

# 보고 항목
1. 시작 상태: HEAD, 154~157 커밋 여부, 기준선 통과 수
2. STEP 1 실패 출력: T-1~T-13 행마다 한 줄, T-14·T-15 수정 전 결과
3. `npm test` 통과 수(전/후), `npm run typecheck`, `npm run lint` 결과, `deno check` 결과
4. T-14·T-15와 영향 여정의 수정 후 결과
5. UI-13.2 검사 결과
6. 수동 확인 표(웹 375·1440 / iOS)와 E-1~E-18 대응
7. D-N 중 문제가 있다고 판단한 항목(바꾸지 말고 보고만)
8. 커밋 묶음 제안: 경로 목록과 제목 예시. A(인물 이름 서버·인물 작품 행), B(작품 상세 순서·본 횟수·서재 카드), C(날짜)로 나눈다. 154~157이 커밋 전이면 겹치는 파일을 적는다. 커밋은 하지 않는다.
9. 사람이 할 일
   - 서버 함수 1개 재배포: `get-person-detail`
   - 배포 뒤 M-1

# 금지사항
- 배포 명령(`npx supabase functions deploy` 등)을 실행하지 않는다. 배포는 사람이 한다.
- DB 마이그레이션 파일을 만들지 않는다.
- `git add`·`commit`·`reset`·`rebase`·`stash`·`push`를 하지 않는다. 커밋은 사람이 한다.
- 테스트 표의 행을 임의로 줄이지 않는다.
- **테스트를 통과시키려고 assertion을 완화하지 않는다. 구현을 고친다.**
- 리팩터링·포맷팅·"김에 고치기"를 하지 않는다. 명시된 변경만 한다(12장).
- 테스트 파일에서 React Native 모듈(`react-native`, `expo-*`)이나 Supabase 클라이언트를 import하지 않는다. 타입은 `import type`으로만 가져온다.
