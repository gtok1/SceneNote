# SceneNote — 프론트엔드 아키텍처 설계 문서

**버전:** 1.0.0
**작성일:** 2026-05-02
**작성자:** RN Expo UI Architect
**상태:** 확정 (MVP 기준)
**기반 문서:** 01_product_requirements.md, 03_screen_flow.md, 04_architecture.md, 07_edge_functions.md, 09_timeline_pin_ux.md

> **문서 해석:** 번호 절의 라우트·코드 블록은 초기 설계와 구현 예제다. 실제 파일명·API·완료 여부를 보장하지 않는다. 확정 요구사항은 유지하며, 화면 변경 전 [11 화면 구현 명세](11_screen_implementation_spec.md)와 [문서 목차](README.md#요구사항과-설계-문서)의 기능별 명세를 읽는다. 아래 현황은 별도 날짜가 표시된 절을 제외하면 2026-09-26 정적 코드 확인이며 UI 동작 검증 결과가 아니다.

## 현재 구현과 설계 예제의 구분

### 서재의 등록 범위 표시와 제목 검색 (2026-11-30)

서재 조회는 작품의 기본 제목과 원제를 읽는다. 기본·대체 조회 모두 `content_titles` 관계를 제외한다. `withLibrarySearchTitles`는 원제가 일치하는 한국어 기본 제목이 유일하고 공식 제목에 기수 근거가 있을 때 후속기의 검색 이름을 보완한다. 원제 끝 숫자는 공식 기수와 일치할 때만 검색에 쓴다. [154 검색 별칭](154_library_scope_title_search_fixes_spec.md)

이어서 `withLibraryRegistrationLabels`가 원래 제목·원제·검색 별칭의 키를 비교해 비영화 등록 둘 이상이 공유하는 경우에만 범위 줄을 붙인다. AniList는 공식 방영 단위와 제공처를, Kitsu는 제공처를 표시한다. 서비스는 `createLibraryDisplayTitle`로 표시 제목을 한 번 정한 뒤 전체 목록을 Query 캐시에 넣는다. `useLibrary`의 상태 선택과 `filterLibraryItems`의 연도·장르·검색은 그 뒤에 적용한다. 목록·갤러리 카드는 전달받은 제목과 범위 줄을 표시한다. [155 표시 순서](155_library_display_copy_retry_fixes_spec.md)

### 검색 탭의 첫 추천 요청 (2026-11-29)

빈 검색에서 `usePersonalizedRecommendations`는 계정의 검색 조건과 추천 제외 설정이 준비되면 라이브러리 조회와 동시에 첫 페이지를 요청한다. 라이브러리가 먼저 준비되면 응답을 기다리고, 추천이 먼저 도착하면 계정·필터별 쿼리 캐시에 잠시 보관한다. 라이브러리 조회가 완료된 뒤 기등록 작품을 걸러 카드와 개수를 표시하고 12개 묶음 이어 찾기와 카드 조작을 활성화한다. 첫 라이브러리 조회가 실패하면 추천 후보는 숨기고 기존 라이브러리 재시도를 표시한다.

### 애니 검색의 같은 방영 단위 병합 (2026-11-20)

[87](87_search_anime_duplicate_fixes_spec.md)의 `supabase/functions/_shared/searchResultMerge.ts`를 서버 `compactResults`, 앱 페이지 병합, 제목·인물 검색 결과 병합이 공유한다. 같은 제공처의 다른 ID와 서로 다른 명시 시즌은 유지하고, 애니의 제목 표기가 달라도 원제/시즌/파트·연도·방영일·화수 근거가 같은 방영 단위만 합친다. TMDB는 영화/TV 숫자 ID 공간을 구분한다. `equivalent_results`는 검색 표시용 identity이며 DB canonical ID를 변경하지 않는다. 앱은 등가 identity 중 실제로 등록된 정확한 시즌/전체 identity를 대표로 골라 기존 기록과 연결하고, 상태 필터는 다른 정확 등가 등록의 상태도 확인한다. 확인된 애니 영화 등가는 대표 제공처와 무관하게 애니·영화 선택에 모두 남는다. 원제에서 해석한 표시 기수·파트는 등록용 SEQUEL 체인 번호와 분리하며 목록/갤러리 메타 앞에도 표시한다. 새 외부 조회·기록 DB 쓰기는 없으며, 운영 웹 번들/Edge 배포 여부와 실제 화면 검증은 개발 기록에서 별도로 관리한다.

### 검색·추천의 한국 드라마 필터 (2026-11-19)

[82](82_search_drama_filter_fixes_spec.md)에 따라 일반 검색·추천의 앱/서버가 함께 쓰는 `matchesDiscoveryFilters`는 명시 비드라마 TV를 드라마 유형·장르 가지에서 제외한다. 드라마 조건과 KR/JP 중 한쪽 국가를 선택하면 TMDB 원어(`original_language`/단일 `languages`)를 먼저 확인하고, 언어가 없을 때만 가나 원제를 보완 근거로 쓴다. 기존 제작 국가/질의 증거와 교집합하므로 언어로 새 제작 국가를 만들지 않는다. KR·JP 동시 선택·국가만 선택·영화·애니는 기존 국가 OR 의미를 유지한다. `_shared/dramaClassification.ts`의 장르·원제 helper는 81과 공유하되 라이브러리 계약은 유지한다. 일반 TMDB 검색은 원어를 전달하고 추천 장르 매핑은 News·Reality·Talk를 보존한다. 추가 조회·DB 변경은 없으며 앱은 구응답에도 방어적으로 판정한다. 서버 소스 수정은 운영 배포와 구분하며 이번 작업에서는 배포하지 않았다.

### 라이브러리 작품 유형 보정 (2026-11-19)

[81](81_library_content_type_filter_fixes_spec.md)에 따라 `libraryContentCategory`는 저장된 유형에 명시적인 비드라마(리얼리티·토크·뉴스·다큐멘터리·예능) 장르를 보완해 TV 항목을 `other`로 표시한다. `movie`·`anime`는 보존한다. TMDB의 `kdrama` 중 원제에 실제 가나가 있고 한글이 없는 경우는 일본어 원제에 따른 `jdrama` 표시 보정을 적용한다. 이는 국가 판정이 아니라 기존 메타데이터를 이용한 제한적 표시 규칙이며, 모호한 원제는 기존 유형을 유지한다. 필터·카드 라벨·프로필 통계가 같은 함수를 쓰고, 작품의 원본 유형·시청 기록·상태·외부 상세 캐시를 변경하거나 새 API 요청을 만들지 않는다.

### 작품 출연진 확인 후 등록 (2026-11-15)

작품 상세 `CastSection`은 등록 여부와 관계없이 `openCastMember`로 `/people/[id]`를 연다. 출처·인물 ID·분류는 기존 `resolveCastMemberPerson`을 사용한다. 작품 상세의 직접 등록 mutation은 제거했다. 인물 상세에서 공개 프로필·소개·출연작 확인 후 `useAddFavoritePerson`으로 명시적으로 등록하고 기존 좋아하는 인물 Query를 무효화한다. 상세 응답의 분류·한글 이름을 등록에 사용하며, 등록 여부 조회 중/실패·기등록·진행 중에는 중복 등록을 막는다. 공개 메타데이터 저장·수동 갱신 계약은 유지한다.

### 공개 메타데이터 저장과 수동 갱신 (2026-11-15)

[69](69_persistent_public_metadata_cache_fixes_spec.md)에 따라 보러가기는 Jotai에서 TanStack Query로 이관했다. 작품/인물 상세도 `MANUAL_METADATA_QUERY_OPTIONS`로 저장 결과를 재사용하고, 데이터/오류가 있으면 자동 query를 비활성화한다. `getExternalContentDetail` 직접 서비스와 화면 훅은 같은 Query key를 공유하며, 핀 제목 보정도 이 경로를 쓴다. 수동 `refresh`만 force_refresh를 보내고 기존 값은 성공 후 교체한다. 메모리 GC는 24시간이며 앱 재시작/콜드 캐시는 서버 DB를 읽어 외부 호출을 생략한다. 캐시는 사용자 기록과 분리되고 로그아웃 시 기존 Query 정리 흐름을 따른다. 공개 회차의 자동 갱신은 유지한다.

### 방영 중 작품 회차 선택 (2026-10-16)

`EpisodeProgressCard`는 `useEpisodeAvailability`로 실제 시즌의 `released_episodes` 목록을 조회한다. `airing-availability/published-list-v1` 캐시와 `getEpisodeAvailability` → `fetch-episodes` availability_only 계약을 사용한다. AniList streamingEpisodes 또는 공개일이 지난 실제 회차 행의 번호만 선택에 표시하며, 다음 방영 번호에서 역산하거나 번호를 채우지 않는다. 전체 화수와 개인 시청 기록은 별도로 유지한다.

### 개인화 추천의 공개일 순서 (2026-11-15)

검색어가 빈 개인화 추천은 `activeRecommendations`에서 필터와 추가됨 스냅샷을 합친 뒤 `sortRecommendationsByRelease`로 현재까지 받은 후보 전체를 공개일 최신순으로 표시한다([28 §10](28_recommendation_scroll_pagination_fixes_spec.md#10-2026-11-15-사용자-승인--추천-전체-공개일-최신순)). 새 페이지/보충/복원도 같은 정렬을 통과한다. 데이터 캐시·커서·12개 목표는 기존 훅이 관리하고, 추가 스냅샷/비활성 상태·누르기 identity 검증·잠금을 유지한다. 새로 받은 최신작이 앞에 들어오면 기존 표시 위치는 바뀔 수 있다. 일반 제목 검색과 아래 유사 검색의 정렬에는 적용하지 않는다.

[70](70_latest_recommendation_catalog_and_cpu_fixes_spec.md)은 수집 순서도 최신 공개일부터 이어지도록 보완한다. 서비스가 `discovery_mode:latest`를 보내고 응답 확인 전에는 성공으로 처리하지 않는다. Query key의 `latest-catalog-v1`은 이전 인기 보충 목록/커서와 분리된다. 필터·계정별 요청 수명과 12개 목표, 실패 시 기존 목록 보존을 유지한다. 정책 불일치 오류는 포커스/재연결 자동 반복을 막고, invalid cursor에는 별도 `restart`가 null cursor로 처음부터 찾는다. 정상 `refresh`의 다음 12개 동작은 유지하며, 재시작 성공 시에만 목록을 교체한다.

### 유사 작품 검색 페이지 (2026-11-15)

`useSimilarContent`는 `useInfiniteQuery`로 `similar-content`의 불변 공개 후보에서 계정별 미등록 결과를 12개씩 이어 받는다([22 §10](22_search_recommendations_restore_spec.md#10-2026-11-15-사용자-정정--유사도-1차-고정등록-작품-제외)). Query key의 버전은 `similarity-snapshot-v2`이며 **계정·등록 identity 서명**, 기준 출처·유형·ID·시즌, 초점·대상·보조 정렬·수식 조건을 포함한다. 등록 목록 준비 전에는 요청/결과를 막고, 서버와 같은 `similarityLibrary` 순수 함수로 오래된 캐시도 제외한다. 유사도는 항상 1차이고 최신/인기는 동률의 2차 기준이다. `similarContentPagination`이 순서를 보존하며 중복·반복 cursor·구응답을 구별한다. 추가 조회 오류에는 기존 카드를 유지하고, 만료 또는 등록 변경 시 새 첫 페이지부터 찾는다. 재시작은 `fetchInfiniteQuery({pages:1})`로 성공 시에만 교체한다. 일반 제목 검색과 개인화 추천의 페이지 흐름은 별개다.

### 추천 카드 인물 정보 (2026-10-24)

검색 추천의 갤러리·목록 카드는 `RecommendationCast`에서 기존 `useExternalContentDetail` → `get-content-detail`의 cast를 조회한다. 빠른 보기와 같은 상세 Query key·수동 갱신 캐시(docs/69)를 공유하며 추천 배치 응답이나 추가·완료 요청을 기다리게 하지 않는다. `recommendationCastNames`가 API 출연 순서로 정렬하고 공급자+인물 ID 중복·빈 이름을 제거한 뒤 최대 2명을 표시한다. 모든 작품 유형에서 영역을 표시한다. 애니 및 애니메이션 장르 영화는 성우, 나머지 영화·드라마는 출연배우로 표시한다. 영화는 `movie`, 나머지는 `tv`로 상세를 조회해 TMDB의 동번호 영화/TV가 섞이지 않게 한다. 애니메이션 판정은 추천·상세 장르를 함께 사용해 빈 상세 장르가 기존 분류를 지우지 않는다. 응답 인물이 1명뿐이면 1명만 표시하며, 로딩·실패·정보 없음은 해당 카드의 인물 영역에만 안내한다. 추천 응답의 `people`은 제작진도 포함하므로 출연진 대체값으로 사용하지 않는다. 서버·DB 스키마 변경 없음. 추천 카드의 이름은 기존 `formatPersonName` 공용 변환기를 거쳐 한글 이름/읽기를 우선 표시하고, 안전하게 변환할 수 없으면 API 원문을 유지한다. 구 상세 응답에 cast source가 없으면 작품 source를 사용한다. 검색 보기 기본값은 갤러리이며 `scenenote-search-ui` 저장 버전 1 이관 시 기존 목록 기본값도 한 번 갤러리로 전환한 뒤 이후 사용자 선택은 보존한다.

라이브러리 목록·갤러리의 `ContentCard`·`ContentGalleryCard`와 검색의 `RecommendationCast`는 공용 `ContentCast`를 사용한다(2026-10-25). 라이브러리는 보유한 `item.cast`를 우선 표시하고, 비었으면 같은 외부 상세 Query로 보완한다. 수동 등록 작품에는 외부 조회를 하지 않는다. 기존 `useLibraryItemCast`의 확장 기능 플래그 차단을 제거했으며 최대 2명·라벨·한글 표기·상태 안내는 위 검색 계약을 공유한다. 상세 응답을 라이브러리 DB나 UI store에 복제하지 않는다.

### 검색 갤러리 밀도 (2026-11-15)

`app/search.tsx`는 창 너비·글자 배율을 `getSearchGalleryLayout`에 전달한다. 너비 480pt 미만에서는 간결한 카드, 그 이상에서는 본문에 들어가는 만큼 1~3열의 정보 카드를 사용한다. 추천·제목 검색·유사 작품과 갤러리 로딩 표시가 같은 열 수를 사용한다. 추천 카드를 누르면 빠른 보기, 제목 검색 카드를 누르면 작품 상세가 열린다. 두 화면 모두 본문과 추가·완료 버튼을 따로 누를 수 있다. [검색 갤러리 표시 계약](28_recommendation_scroll_pagination_fixes_spec.md#창-크기별-검색-갤러리)

`getSearchHeaderLayout`은 안전 영역을 제외한 가시 높이로 검색 도구를 고정할지 목록 안에서 스크롤할지 정한다. 키보드가 가시 높이만 줄여도 검색 입력과 갤러리의 스크롤 복원 키는 유지된다. 추천·유사 작품 빠른 보기의 `quickViewCredits`는 기존 작품 상세 Query의 출연·제작진과 추천 응답의 참여진 이름을 함께 표시한다.

### 실제 라우트와 탐색 출발점

| 기능 | 실제 파일·심볼 | 초기 설계와의 차이·확인 조건 |
|---|---|---|
| 공통 레이아웃·인증 경계 | `app/_layout.tsx`: `RootLayout`, `AuthRedirect`, `AuthLinkHandler`, `GlobalBottomNav`; `src/providers/AppProviders.tsx`: `AppProviders`; `src/components/common/ScreenHeader.tsx` | Provider가 QueryClient와 Supabase 세션을 연결한다. `(tabs)/_layout.tsx`의 기본 헤더·탭 바는 숨기며 하단 메뉴는 `GlobalBottomNav`가 기능 플래그에 맞춰 표시한다. |
| 이메일 인증 | `app/(auth)/onboarding.tsx`, `sign-in.tsx`, `sign-up.tsx`, `forgot-password.tsx`, `reset-password.tsx`; `src/hooks/useAuth.ts`: `useAuth` | 설계의 `login.tsx`는 없다. 소셜 로그인은 아래 우선순위 표에 있는 계획이며 현재 hook은 이메일 인증·비밀번호 재설정·로그아웃·탈퇴를 구현한다. |
| 홈·라이브러리 | `app/(tabs)/index.tsx`, `app/(tabs)/library.tsx`, `src/hooks/useLibrary.ts` | 라이브러리와 작품 상세는 `useLibraryRouteParams`로 라우터가 한 번 해석한 검색어와 필터를 읽는다. 목록 복귀 파라미터는 `src/utils/libraryRouteParams.ts`에서 구성한다. |
| 검색·추천 | `app/search.tsx`: `SearchScreen`; `app/(tabs)/search.tsx`는 이를 재노출 | 검색 UI 수정 본체는 `app/search.tsx`. 일반 검색은 `useContentSearch`, 추천은 `usePersonalizedRecommendations`, 유사 검색은 `useSimilarContent`이며 각각 다른 캐시/추가 로딩 흐름을 갖는다. |
| 작품 상세·회차·작품 핀 | `app/content/[id].tsx`, `app/content/[id]/episodes.tsx`, `app/content/[id]/pins.tsx` | 설계의 `app/content/[id]/index.tsx`는 없다. 상세는 내부 id와 검색의 `source`/`externalId` 진입을 모두 처리하고 `libraryItemId`/`season`으로 시즌 등록 항목을 구분한다. |
| 전체 핀·작성·상세/편집 | `app/(tabs)/pins.tsx`, `app/pins/new.tsx`, `app/pins/[id].tsx`; `src/components/pins/PinComposer.tsx` | 태그 필터는 기존 핀 화면에서 처리하며 `app/tags/[tagId].tsx`는 없다. `contentId`는 작성 필수, `episodeId` 생략은 null로 전달하되 영화/회차 유효성은 `getPinContext`와 폼 저장 검증까지 확인한다. |
| 프로필·추천 제외 | `app/(tabs)/profile.tsx`, `app/settings/excluded-recommendations.tsx` | 프로필 갱신은 `src/services/profile.ts`, 제외 상태는 `src/hooks/useRecommendationPreferences.ts`에서 추적 |
| 보존된 확장 라우트 | `app/(tabs)/people.tsx`, `app/people/[id].tsx`, `app/library/import.tsx`, `app/library/photo-import.tsx`, `app/share/index.tsx`, `app/share/[id].tsx` | `src/constants/features.ts`의 플래그와 각 파일의 분기를 확인한다. `app/share/[id].tsx`에는 동일한 플래그 guard가 없으므로 전체 확장 경로가 차단됐다고 단정하지 않는다. |

검색의 `ContentSearchBar` 필터 시트는 상단과 추천 헤더에서 공통으로 연다. 유형·장르·제작 국가를 텍스트 칩으로 여러 개 켜고 끄며, 배경·테두리·글자색으로 선택을 구분한다. 시각적인 체크 아이콘은 생략하고 접근성 `checked`는 유지한다. `useSearchFilterPreferences`가 현재 계정의 `profiles.search_filters` 저장에 성공한 뒤 `searchUiStore`에 반영한다. 서버 설정은 계정별 TanStack Query가 소유하고 시트의 미적용 선택은 로컬 draft다. 최초 설정 복원 전에는 제목 검색·추천을 막으며, 계정 전환과 늦은 응답을 구분한다. 선택 조건은 제목 검색과 빈 검색어 추천에 적용하고 유사 검색은 별도 조건을 유지한다. Query key·추천 요청 수명·FlashList key에는 정규화한 배열을 포함해 이전 조건의 페이지와 스크롤 위치를 섞지 않는다. 최근 검색어는 기기 저장소에서 계정별로 분리한다. 연도는 제목 검색과 추천에 함께 적용한다(41 D-9). 추천 요청·캐시·요청 수명·유지 슬롯·목록 key·표시/보충 개수에도 정규화한 연도를 포함하며, 목록 상태와 정렬은 제목 검색 전용이다.

### 제공처 작품 주소로 검색 누락 복구 (116번)

`app/search.tsx`의 제목 검색 결과 머리글은 `ProviderContentLookup`을 별도로 제공한다. 0건뿐 아니라 무관한 결과·일부 실패가 있어도 표시하며 일반 검색 필터와 구분한다. `providerContentLookup.ts`는 허용된 HTTPS AniList 애니·TMDB TV/영화·TVmaze 작품 주소에서 제공처와 숫자 ID만 추출한다. 입력 URL을 직접 호출하지 않고 기존 `getExternalContentDetail`의 공개 메타데이터 Query/인증된 상세 API를 사용한다. 응답의 제공처·ID·유형 일치를 확인한 결과만 기존 `SearchResultItem`·`openResult`·`addResult`에 연결하고 응답에 있는 시즌만 선택한다. 같은 주소의 명시적 실패 재시도는 기존 `forceRefresh` 경로를 사용한다. 계정·원래 검색어 변화/비활성은 진행 중 조회를 무효화하며 입력이나 결과를 새 영구 저장소에 넣지 않는다. 자유 입력 metadata·클라이언트 contents 쓰기·제공처 미등록 작품 생성은 지원하지 않는다. 실제 검증 범위와 남은 한계는 [116번](116_search_provider_lookup_fixes_spec.md)을 따른다.

선택한 시즌으로 작품 상세를 열어 등록하는 경우 `app/content/[id].tsx`는 주소의 `season`을 `result.season_number`에 보존해 `useAddToLibrary`→`addContentToLibrary`의 실제 입력으로 전달한다. 별도 `seasonNumber` mutation 속성은 이 경로가 읽지 않는다. 작품 전체·영화 입력과 제공처/ID/미디어 캐시 구분은 유지한다(116 D-6).

### 라이브러리 출발·복귀 수명 (104번 후속 승인)

`library.tsx`의 실제 작품 카드 이동이 `libraryReturn` 식별자와 현재 조건·목록 앵커를 `librarySearchReturnStore`에 연결한다. 검색 전 원점은 현재 검색 결과의 위치와 별도 보관한다. Zustand가 계정별 UI 세션을 소유하며 웹은 같은 탭의 `sessionStorage`로 상세 새로고침을 견딘다. 감상/핀 초안·인증정보와 서버 응답은 저장하지 않는다.

루트 헤더와 작품 내부 목록 이동은 활성 출발 기록의 계정·작품을 확인한 경우만 고정 `/library`로 복원한다. 실제 history back은 우선하며, 출발 없는 직접 URL·계정 변경·무관한 화면 이탈은 기본 경로로 간다. 복귀 완료와 실제 브라우저 popstate의 재개를 구분해 옛 URL 직접 재생과 정상 앞으로가기→새로고침을 다르게 처리한다. 라이브러리는 인증·주소 조건·보기 동기화 완료 후 목록을 연결하며, 비활성 화면의 callback은 원점/위치를 덮지 않는다. schema·숫자·레이아웃 범위 검증은 순수 `libraryNavigationReturn.ts`, 정책·회귀 근거는 [104번](104_navigation_return_and_draft_fixes_spec.md)을 따른다.

### 웹 핀 초안의 선택 복구 (105번, 2026-11-27)

`PinComposer`의 각 계정·작품·회차·create/edit·편집 핀 인스턴스는 별도 Jotai Provider를 사용한다. 현재 입력과 초기 저장값은 폼에 두고, `pinDraftRecoveryStore`의 Zustand 세션만 웹 `sessionStorage`의 별도 키에 보관한다. `usePinDraftRecovery`는 실제 작품/season/episode 확인과 소유자·편집 baseline·24시간 만료를 검사한 뒤 선택지를 제공한다. season 조회 완료나 같은 핀 재조회는 폼의 수명 키를 바꾸지 않으며, 복구 키가 일치하기 전에는 이전 입력을 새 문맥에 기록하지 않는다.

`이어서 작성`을 눌러야 시간 원문·메모·태그/미확정 태그·감정·스포일러를 현재 폼에 적용한다. 선택 전 보관값은 입력/서버 기록을 덮지 않는다. 생성 초안은 기존 요청 UUID를 연결해 명시 저장 재시도의 중복 방지 계약을 유지한다. 성공·삭제·명시 버림은 보관을 지우고 재생성을 막으며, 실패·단순 unmount는 보존한다. 계정 전환은 전체 초안을 비우고, 보관소 거부는 일반 입력/저장을 막지 않는다. 네이티브 앱·감상·회차 진행 및 104번 탐색 저장소에는 복구 보관을 추가하지 않는다. 상세 계약과 실제 검증 범위는 [105번](105_pin_draft_recovery_spec.md)을 따른다.

### 저장 응답의 핀 ID로 다시 열기 (106번, 2026-11-27)

`NewPinScreen`은 생성 성공 응답의 id/owner/content/episode를 현재 폼·인증 epoch와 대조한 뒤 `savedPinReturnStore`에 메모리 receipt만 남기고 기존 컨텍스트 목록으로 돌아간다. 목록 행·시간·작성 시각으로 새 핀을 추정하지 않는다. `ContentPinsScreen`의 `SavedPinNotice`는 목록 Query의 loading/누락과 별개로 명시 버튼을 제공한다. 계정·새 생성·다른 문맥/무관 경로는 receipt를 정리하며, 같은 목록과 해당 상세의 왕복에서는 유지한다. 브라우저 새로고침 뒤에는 이 UI receipt를 복구하지 않는다.

선택 시 현재 URL/owner/scope/epoch/token과 동기 클릭 잠금을 확인해 정확한 단건 상세로 한 번 이동한다. 그 단건의 이전 null/error 캐시만 명시 선택에서 무효화할 수 있으며 목록 캐시·정렬·필터는 바꾸지 않는다. 상세는 실제 GET 데이터의 네 식별자가 맞고 조회가 끝났을 때만 스포일러 원문 없는 heading으로 한 번 초점을 옮긴다. 알려진 해당 핀의 삭제 성공은 receipt도 정리한다. 자동 scroll·자동 저장·105번 초안/UUID 정책 변경은 없다. 계약·검증·남은 플랫폼 범위는 [106번](106_saved_pin_return_action_spec.md)을 따른다.

### 작품·회차 핀 목록 복귀 (107번, 2026-11-27)

`ContentPinsScreen`만 `usePinListReturn`과 `PinTimelineList.position`에 참여한다. `pinListReturnStore`는 계정 epoch·작품/회차 필터·실제 출발/상세 history identity에 ID 앵커와 상대 위치를 묶어 문서/스택 수명의 메모리에 보관한다. Root는 웹 URL commit을 기다려 관측하고, 문서 수명의 popstate delegate가 빠른 Back/Forward와 Root 재마운트 때도 실제 entry를 관측한다. 직접 접속/full reload에는 복원 권한이 없다.

복귀는 활성 Query·FlashList load/치수·현재 ID 레이아웃이 준비된 뒤 제한된 RAF 보정과 안정 확인을 거친다. 삭제된 앵커는 원래 순서의 가까운 생존 ID, 없으면 안전한 top/empty를 사용한다. 사용자 조작·계정/문맥 변경은 대기를 취소한다. row/106 CTA/핀 추가는 같은 목록의 출발 위치만 보존하며 저장/초안·스포일러·공유 목록의 동작은 유지한다. 계약·실측·플랫폼 한계는 [107번](107_pin_list_return_position_spec.md)을 따른다.

### 핀 목록의 상세 왕복 위치·초점 (107번, 2026-11-27)

`ContentPinsScreen`만 `usePinListReturn`으로 참여한다. 행 선택은 정확한 핀 ID를, 핀 추가/106 CTA는 당시 목록 viewport를 `pinListReturnStore`의 메모리에 남긴다. owner epoch·작품/회차·출발/도착 history identity가 모두 맞는 실제 왕복만 복원하며 URL이나 새로고침에서 출발을 추정하지 않는다. Root는 웹 history commit을 기다려 관측하고, document 수명의 popstate observer는 빠른 Forward/Back 중 상세 방문을 놓치지 않는다.

목록 Query와 FlashList 측정이 준비된 뒤 현재 ID의 상대 위치를 보정하고 실제 행에 초점을 돌린다. 삭제된 앵커는 기존 순서의 가까운 생존 ID, 모두 없으면 기본 목록을 사용한다. 사용자 조작은 대기 작업을 취소한다. 저장·초안·정렬·스포일러 공개 상태와 비참여 공통 목록은 유지한다. 플랫폼별 증거와 한계는 [107번](107_pin_list_return_position_spec.md)을 따른다.

### 공통 헤더·본문 프레임 (2026-10-03)

[공통 UI 규칙](00_ui_style_rules.md)을 적용한 현재 코드다. 루트 Stack과 인증 Stack의 `header` 슬롯은 `ScreenHeader`를 사용한다. `StackBackButton`과 화면별 한국어 제목을 같은 가운데 프레임에 놓고 상단 inset은 헤더가 처리한다. navigator가 헤더 높이를 측정하므로 `KeyboardScreen`·`PinComposer`·작품 상세의 `useHeaderHeight()` 키보드 offset을 유지한다.

`ScreenHeader`·`KeyboardScreen`·`ScreenStateFrame`은 좌우 여백을 각각 `Math.max(gutter, insets.left/right)` 기준으로 맞춘다. `ScreenStateFrame`은 상태 컴포넌트가 가진 16pt 여백만 빼서 중복을 보정한다.

| 화면 | 헤더·본문의 최대 외곽 폭 | 제목·여백 책임 |
|---|---|---|
| 탭·작품/인물 상세·에피소드·작품 핀·공유·가져오기·추천 제외 | `HOME_CONTENT_MAX_WIDTH` 1200 | `getHomeLayout(width)`의 gutter(600 미만 16, 이상 24). 탭은 본문 제목과 상단 inset을 처리하고, Stack 본문은 헤더가 처리한 상단 inset을 다시 더하지 않는다. |
| 핀 상세·작성/편집·인증 폼 | `FORM_CONTENT_MAX_WIDTH` 720 (`src/constants/layout.ts`) | 헤더·본문·핀 저장 footer에 같은 폭과 gutter를 적용한다. footer는 레이아웃 흐름 안에서 하단 inset을 처리한다. |
| 온보딩 | `ONBOARDING_CONTENT_MAX_WIDTH` 560 (`src/constants/layout.ts`) | 인증 헤더와 `KeyboardScreen`에 같은 폭을 전달한다. |

검색 본체는 탭과 독립 Stack 경로에서 재사용된다. `useSegments()`로 탭 여부를 확인해 본문 제목·상단 inset을 탭에서만 추가하고, 독립 경로는 루트 헤더를 쓴다. 기존 카드·선택기의 자체 여백은 바깥 프레임에서 보정해 제목·컨트롤·목록의 시작선을 맞춘다. 작품·인물·핀 상세 등의 초기 로딩·오류·빈 상태는 `ScreenStateFrame`이 같은 최대 폭 안에 놓으며, 상태 컴포넌트의 자체 16pt 여백을 중복하지 않는다. 실제 웹·앱 검증은 [작업 재개 기록](development_next_steps.md#헤더본문-정렬-2026-10-03-미커밋-작업)에서 확인한다.

핀 상세의 `Stack.Screen`은 읽기/편집 상태에 따라 헤더 제목을 "핀 상세"/"핀 편집"으로 바꾼다. `PinComposer` 본문 첫 줄은 작품·회차 맥락과 취소 행동을 표시하며 화면 제목을 반복하지 않는다. 작품 핀 화면도 `episodeId`에 따라 헤더를 "작품 핀"/"에피소드 핀"으로 구분하고 본문에는 작품명을 표시한다.

[97](97_episode_pin_content_scope_fixes_spec.md)의 회차 핀 조회는 `app/content/[id]/pins.tsx` → `usePinsByEpisode(contentId, episodeId)` → `getPinsByEpisode(contentId, episodeId)`에서 두 ID를 함께 전달하고 `timeline_pins.content_id`·`episode_id`를 함께 필터링한다. 캐시와 생성·편집 후 무효화는 계정·작품·회차를 모두 포함한다. 잘못된 작품/회차 조합은 다른 작품의 캐시로 채우지 않으며 기존 핀 추가 맥락 검증·저장 RPC·복수 핀·정렬은 유지한다.

가져오기·사진 가져오기·추천 제외 화면도 Stack 헤더의 화면 제목을 본문에서 반복하지 않고 목적 설명·"제외 목록"을 표시한다. 공유 본문 제목은 사용자가 설정한 `share.title`을 보존하며 값이 없을 때만 "공유 목록"으로 표시한다. 기능 플래그로 숨겨진 화면과 인증/공유 화면의 실제 UI 확인 범위는 구조 구현과 별도로 기록한다.

### 실제 상태 소유권

2026-10-20 보완: `AppProviders`는 `authSessionSync`로 초기 세션 조회·시간 초과와 최신 인증 이벤트의 순서를 구분한다. 2초 뒤 로딩을 해제해도 늦게 도착한 초기 세션을 반영하며, 이후 인증 이벤트가 있으면 오래된 초기 응답을 무시한다. 계정 변경·자동 로그아웃도 Query 캐시를 비운다.

2026-11-16 보완([73](73_project_integrity_fixes_spec.md)): `authStore`의 Zustand 저장소는 session·user·초기 loading을 영속화/복원하지 않는다. 예전 저장값도 병합에서 무시한다. 세션과 로딩은 SDK 초기 조회/이벤트가 결정하므로 늦은 기기 저장소 복원이 최신 계정을 덮지 않는다.

검색·라이브러리의 목록 복귀 위치는 `src/stores/listScrollStore.ts`의 세션 전용 Zustand 상태가 소유한다. 계정·검색어·필터·정렬·보기/열 수별로 마지막 offset과 표시 개수를 최대 20개 문맥까지 보관한다. `useListScrollRestoration`은 화면 활성화·목록 레이아웃 준비 후 복원하고, 비활성 화면의 0 offset 이벤트와 복원 스크롤을 사용자 탐색으로 기록하지 않는다. 라이브러리는 저장된 표시 개수까지 먼저 펼치며 새 조건은 0부터 시작한다. 서버 응답·검색 페이지는 기존 Query 캐시를 사용하며 스크롤 상태를 디스크나 DB에 저장하지 않는다.

| 상태 | 현재 소유 위치 | 변경 시 주의사항 |
|---|---|---|
| 서버 응답·query key | `src/lib/query.ts`: `queryClient`, `queryKeys`; `src/hooks/` | 설계의 `lib/queryKeys.ts`, `hooks/queries/`, `hooks/mutations/` 구조는 현재 없다. 일부 key는 hook/화면에 직접 선언되므로 키 변경 전 사용처도 검색한다. |
| 인증·전역 UI | `src/stores/authStore.ts`: `useAuthStore`; `src/stores/appUIStore.ts`: `useAppUIStore` | `AppProviders`의 세션 초기화와 `useAuth`의 로그아웃/탈퇴 성공 시 `queryClient.clear()`를 함께 검토한다. |
| 검색·라이브러리·추천 UI | `src/stores/searchUiStore.ts`, `searchHistoryStore.ts`, `libraryUiStore.ts`, `recommendationUiStore.ts` | 서버 응답을 새로운 UI store에 복제하지 않는다. 필터/정렬/검색 기록과 응답 캐시를 구분한다. |
| 핀 작성 | `src/atoms/pinFormAtom.ts`: `pinFormDraftAtom`; `PinComposer`의 로컬 상태·`createPinSchema` | 현재 PinComposer는 Jotai draft + Zod 검증을 사용한다. 아래 RHF 예제는 이 컴포넌트의 실제 구현이 아니다. |
| 스포일러 | `src/atoms/spoilerAtom.ts`: `revealedSpoilerPinIdsAtom`; 핀 상세는 `isSpoilerRevealed` 로컬 상태 | 전체 핀/작품 핀/홈과 상세의 초기화 범위가 다르므로 사용자 전환·화면 이탈 시 실제 초기화 코드를 확인한다. |
| 시청처 캐시 | `src/hooks/useWatchProviders.ts` → TanStack Query; `get-watch-providers` → DB | docs/69의 수동 갱신 캐시다. 서버 상태를 Jotai·Zustand에 복제하지 않는다. |

### 캐시와 mutation의 현재 동작

라이브러리 진행은 `src/services/library.ts`가 콘텐츠별 조회 결과를 `src/utils/libraryProgress.ts`의 `getLibraryProgressFields`로 매핑한다. 시즌 항목은 해당 시즌의 화수·체크·상대 진행, 작품 전체는 전체 범위를 사용한다. `episodeProgress.ts`의 공통 resolver와 수동 캐시 갱신 helper가 조회·상태 변경·직접 설정을 일치시키며, 수동 절대 회차는 보존한다. 상세 입력·에피소드 선택·방영 안내도 같은 범위를 따른다([17 §11](17_season_library_tracking_spec.md)).

[71 D-10](71_meaningless_api_calls_and_usability_fixes_spec.md)의 읽기 모델은 기존 `hasKnownEpisodeCount`로 시즌 화수의 유효 범위를 공유한다. `getLibraryProgressFields`의 시즌 값/전체 합산과 `getSeasons` 반환 복사본은0 등 미정 값을null로 다뤄 공개된1화 입력의 상한이0으로 되돌아가지 않게 한다. 공급자 원문·DB·사용자 기록/시즌 ID·완료 resolver는 변경하지 않고, 공개 회차 수를 확정 총화수로 채우지 않는다.

[108번 카드 표시](108_library_last_watched_episode_spec.md)는 같은 진행 배치 조회에 `watched_at`을 포함한다. `getLibraryProgressFields`가 실제 시즌/회차 연결과 등록 범위로 `last_watched_episode`를 별도 파생하고, 두 카드가 `createLastWatchedEpisodeLabel`로 표시한다. 최대 누적 진도·수동 포인터·다음 회차와 독립적이며, 최신 정보가 미확정이면 추정하지 않는다. 기존 사용자별 Query 키·갱신 경로를 유지하고 카드별 추가 조회/쓰기는 만들지 않는다.

[109번 최근 시청순](109_library_recent_watched_sort_spec.md)은 같은 배치 결과에서 `last_watched_event_at`을 회차 라벨과 독립 파생한다. `librarySort.ts`가 유효 시각·시간대·소수 초와 동률의 불변 library item ID를 비교하고, `filterLibraryItems`가 검색/유형/장르/연도 필터의 전체 결과를 정렬한다. 서비스의 모든 페이지와 batch가 완료된 뒤 정렬하며 `visibleItems.slice`는 그 다음이다. URL/snapshot parser는 라이브러리 전용 `recently_watched`를 허용한다. 공용 `DateSortOrder`·기본 공개일 정렬·Query/쓰기/저장소 설정은 유지한다.

라이브러리 목록은 계정별 `library.byStatus(userId, "all")` 단일 캐시를 공유한다. `useLibrary(status)`는 `select`로 상태만 걸러 추가 조회 없이 전환하며 상태의 낙관적 변경은 해당 탭에 즉시 반영한다([72 D-4](72_library_row_limit_and_redundant_reads_fixes_spec.md#d-4-라이브러리-캐시는-전체-하나만-둔다-f-3)). 실패 복구는 [73 D-4](73_project_integrity_fixes_spec.md#d-4-캐시-복구는-실패한-항목필드의-소유권을-확인한다)에 따라 실패한 항목·필드만 비교하고 같은 항목의 최신 변경과 다른 성공을 보존한다. 오류가 난 계정의 대기 변경이 모두 끝나면 활성 DB 조회로 재조정하며 로그아웃으로 지운 캐시는 다시 만들지 않는다.

회차/진행 목록은 `readAllRows`로 안정 정렬해 읽는다. 알려진 총 화수는 1..N 완전성을 검사하며, 미정 작품은 전체 동기화 시각과 `published_episode_numbers`를 함께 확인한다. 기존 episode ID는 보존하고 실제 공개 번호만 화면에 전달한다. 공유는 선택한 `library_item_ids`를 서버로 보내 시즌·순서를 보존한다. 웹은 현재 origin, 네이티브는 `app.config.ts.extra.publicWebOrigin`의 HTTPS 주소와 RN Share를 사용하며 주소 미설정/구서버 계약에는 명확한 오류를 표시한다.

시청처 캐시는 출처·작품 ID뿐 아니라 선택 시즌·제목/원제·방영일/연도·계약 버전도 구분한다. 화면 포커스 복귀 때 1시간 TTL을 확인하며 같은 포커스 안에서는 요청별 자동 조회를 한 번만 시도한다. 구서버/요청 범위 불일치 응답은 TTL과 관계없이 다음 포커스에서 다시 조회하며 실제 데이터 미확인과 다른 안내를 표시한다. AniList TV의 원제에 명시된 기수는 DB의 가상 시즌 1보다 우선한다. 시즌 문맥의 구서버/시리즈 응답은 확정 제공처에서 제외하며, 실패 뒤에는 사용자가 재시도한다. AniList 극장판은 영화 매칭을 지원하기 전까지 기존 TV 캐시와 원격 조회를 사용하지 않는다. 범위 계약은 [54 §15~16](54_anime_sequel_watch_providers_fixes_spec.md#15-2026-10-20-후속-정정--선택한-시즌의-제공처만-표시)를 따른다.

프로필의 ‘공유 링크’는 `app/settings/library-shares.tsx`에서 열린다. `useLibraryShares.ts`는 본인 링크를 사용자별로 캐시하고, 공유를 중지하면 삭제된 링크의 공개 캐시를 제거하고 최신 100개를 다시 조회한다. [공유 링크 관리 명세](88_library_share_link_management_spec.md)

웹 정적 내보내기 시 루트 레이아웃이 아이콘 폰트를 등록한다. 라이브러리·핀 작성·공개 공유·작품 상세와 [인물 상세](98_person_detail_hydration_fixes_spec.md)는 `useHydrated`로 첫 렌더를 정적 HTML과 맞춘 뒤 실제 화면 폭이나 URL 검색 매개변수를 적용한다. 인물 상세는 최초 로딩을 파라미터 없음 판정보다 먼저 적용하며, 준비 이후 기존 없음·조회 오류·갱신 실패 상태를 구분한다.

`src/lib/query.ts`의 조회 기본값은 `retry: 1`, `staleTime: 30_000`, `gcTime: 5 * 60_000`이다. 저장은 `retry: 0`, `networkMode: "always"`로 실행한다. 감상·핀 폼은 기기에서 오프라인을 확인하면 저장 요청 전에 안내하고 초안을 유지한다([오프라인 저장 명세](89_offline_save_trap_fixes_spec.md)). 연결 상태는 앱 시작 때 `src/lib/onlineStatus.ts` 한 곳에서 TanStack `onlineManager`에 알린다. 앱은 `expo-network`를, 웹은 브라우저 online/offline 이벤트를 쓴다. 화면은 `useNetworkOnline`으로 읽기만 한다(docs/165). 감상·핀 폼과 진행 카드의 저장 전 오프라인 안내도 이 값을 쓴다(docs/166).

| 변경 | 현재 캐시 처리 | 회귀 범위 |
|---|---|---|
| 라이브러리 추가 | `useLibrary.ts`의 `useAddToLibrary`가 사용자 `library.all` prefix와 `profile.stats` 무효화. 검색 화면의 목록 재조회 디바운스는 유지 | 검색 카드·시즌 상세·라이브러리 목록·통계 |
| 상태·횟수·수동 위치·삭제 | `useLibrary.ts`가 낙관적 변경 전후와 항목별 작업 세대를 기록해 조건부 복구. 오류 후 계정의 대기 변경 종료 시 활성 조회로 재조정; 성공 시 주로 `refetchType: "inactive"`. 단건/다건 상태 변경과 삭제는 `profile.stats`도 무효화 | 최신 변경·다른 항목 성공·성공한 삭제 보존과 계정 격리. 회차 체크는 `useToggleEpisodeProgress`의 별도 progress/library 무효화 확인 |
| 핀 생성·수정 | 본문·태그는 `save_timeline_pin` RPC 한 번으로 저장하고 생성은 안정 UUID로 재시도한다. `useTimelinePins.ts`의 핀·태그·통계 무효화 계약은 유지 | 같은 id·같은 입력은 한 핀, 다른 입력은 충돌. 편집 저장은 상세에 머문다. |
| 핀 삭제 | `useDeletePin`의 낙관적 삭제·실패 복구·무효화를 유지하며 상세가 마지막 로드한 핀을 편집기에 보존한다 | 삭제 성공은 목록으로 이동하고 이미 없는 핀에도 목록 이동 행동을 제공한다([73 D-8](73_project_integrity_fixes_spec.md#d-8-핀-저장삭제-후-화면-이동을-분리한다)). 실제 플랫폼별 화면 확인은 별도다. |
| 추천 제외·피드 | `useRecommendationPreferences.ts`가 선호 캐시와 `["recommendations", userId]`를 무효화; `usePersonalizedRecommendations.ts`가 취소·보충·피드 상태 관리 | [28 스크롤 추가 로딩](28_recommendation_scroll_pagination_fixes_spec.md), [30 보충·카드 행동](30_recommendation_fill_and_action_consistency_fixes_spec.md), query identity에 영향을 주는 필터·사용자 변경 |

개인화 추천 Query key는 계정·작품 유형·정규화한 제외 설정과 포함 장르/제작 국가 signature를 포함한다. 화면 재진입·포커스·재연결은 최초 페이지를 자동 재조회하지 않으며, 재시도는 캐시의 유효 커서에서 이어간다. 명시적인 새 추천은 별도 동작이다. 추천 묶음의 표시 수는 등록·제외·중복을 뺀 후보와 현재 문맥의 추가/완료 보존 슬롯을 합쳐 센다. 스크롤 및 추가/완료 성공 그룹은 최신 표시 수 + 12를 목표로 하는 공통 묶음 로딩을 사용한다([47 §15](47_recommendation_batch_topup_spec.md#15-2026-10-05-후속-정정-추가완료-성공-후에도-다음-12개-묶음)). 성공 그룹은 800ms 예약으로 모으고, 진행 중 요청이 끝난 뒤 합친다. 표시할 때는 위 공개일 최신순을 적용한다. 부족분 이어 찾기는 같은 목표와 요청 6회·45초·무진전 3회 한도를 사용한다.

인물 한글 이름을 수동 입력에서 자동으로 되돌리면 `useSetFavoriteKoreanName`이 해당 사용자의 `favorite-korean-names` 캐시를 먼저 stale로 표시한다(`refetchType: "none"`). 이후 좋아하는 인물 목록을 갱신해 최신 후보로 자동 보정을 재실행한다. 같은 후보 signature의 무한 staleTime 캐시가 복원을 막지 않도록 하며, 직접 이름을 입력할 때는 자동 보정 캐시를 무효화하지 않는다.

일반 검색은 `useInfiniteQuery`와 `src/utils/searchPagination.ts`: `mergeSearchPages`를 사용한다. 핀 목록 조회는 현재 `useQuery`이며 cursor 기반 페이지네이션 구현 완료로 표시하지 않는다. `src/utils/pinRow.ts`가 시즌 정보와 `content_type`을 매핑하고, `pinLocalization.ts`는 영화에 `movie`, 나머지에 `tv` 상세 조회를 사용해 제목을 보강한다. 작품별 핀은 `sortPinsByScene`으로 시즌·회차·시간 순서를 맞춘다. 공유 타입·정렬·시간값 처리 수정 시 `src/types/pins.ts`, `src/utils/timecode.ts`, `src/utils/validation.ts`, `src/components/pins/`, 핀 서비스와 관련 순수 함수 테스트까지 영향 범위를 추적한다.

---

## 목차

1. [Expo Router 화면 구조](#1-expo-router-화면-구조)
2. [상태 관리 구조](#2-상태-관리-구조)
3. [재사용 컴포넌트 구조](#3-재사용-컴포넌트-구조)
4. [TimecodeInput UX 구현](#4-timecodeinput-ux-구현)
5. [PinComposer 구현](#5-pincomposer-구현)
6. [동일 시간대 여러 핀 UI 처리](#6-동일-시간대-여러-핀-ui-처리)
7. [스포일러 핀 UI 처리](#7-스포일러-핀-ui-처리)
8. [TanStack Query Hook 예시](#8-tanstack-query-hook-예시)
9. [에러/로딩/빈 상태 처리 패턴](#9-에러로딩빈-상태-처리-패턴)
10. [영화 핀 처리 (episodeId = null)](#10-영화-핀-처리-episodeid--null)
11. [성능 최적화 방침](#11-성능-최적화-방침)
12. [디자인 토큰 (MVP 최소 정의)](#12-디자인-토큰-mvp-최소-정의)
13. [개발 우선순위 (P0~P3)](#13-개발-우선순위-p0p3)

---

## 1. Expo Router 화면 구조

### 1.1 전체 라우트 트리

초기 화면 설계 트리다. 실제 파일을 찾을 때는 위 현황 표를 사용하며, 이 트리에 없는 파일을 새로 만들거나 기존 라우트를 이동하는 근거로 사용하지 않는다.

```
app/
  _layout.tsx                  — Root layout: Supabase Auth 세션 초기화, authStore 연결
  (auth)/
    _layout.tsx                — 인증 전용 Stack navigator
    onboarding.tsx             — SCR-001: 온보딩 슬라이드
    login.tsx                  — SCR-002: 로그인 / 회원가입 탭 전환
  (tabs)/
    _layout.tsx                — Bottom tab navigator (홈 / 검색 / My Page)
    index.tsx                  — SCR-003: 홈 / 라이브러리
    search.tsx                 — SCR-004 + SCR-005: 검색 + 결과 (단일 화면 상태 전환)
    profile.tsx                — SCR-014: My Page
  content/
    [id]/
      index.tsx                — SCR-006 + SCR-008: 콘텐츠 상세 / 시청 중 상세
      episodes.tsx             — SCR-009: 시즌/에피소드 선택 + 진행률 체크
      pins.tsx                 — SCR-011: 콘텐츠별 핀 타임라인 (작품 단위)
  pins/
    [id].tsx                   — SCR-010: 핀 상세 / 편집
    new.tsx                    — SCR-010: 핀 생성 (contentId, episodeId를 search param으로 수신)
  tags/
    [tagId].tsx                — SCR-013: 태그별 핀 목록
```

**라우팅 파라미터 컨벤션:**

```typescript
// app/content/[id]/index.tsx
// useLocalSearchParams<{ id: string }>()
// id = contents.id (UUID)

// app/pins/[id].tsx
// useLocalSearchParams<{ id: string }>()
// id = timeline_pins.id (UUID)

// app/pins/new.tsx
// useLocalSearchParams<{ contentId: string; episodeId?: string }>()
// episodeId 없을 경우 영화 핀으로 처리

// app/tags/[tagId].tsx
// useLocalSearchParams<{ tagId: string }>()
```

---

### 1.2 각 라우트 상세 정의

#### `app/(auth)/onboarding.tsx` — SCR-001

- **화면 목적:** 신규 사용자에게 앱의 핵심 가치(감상 기록 + 타임라인 핀)를 소개하고 회원가입/로그인으로 유도
- **필요한 데이터:** 없음 (정적 화면)
- **주요 컴포넌트:** `OnboardingSlide`, `SocialLoginButton`, 텍스트 링크
- **로딩/에러/빈 상태:** 해당 없음
- **MVP 포함 여부:** Yes (P0)

#### `app/(auth)/login.tsx` — SCR-002

- **화면 목적:** 이메일/소셜 로그인 및 회원가입
- **필요한 데이터:** 없음 (Supabase Auth 직접 호출)
- **주요 컴포넌트:** React Hook Form + Zod 기반 이메일/비밀번호 폼, `SocialLoginButton`
- **로딩/에러/빈 상태:** 제출 중 버튼 로딩 스피너, 인라인 필드 오류 메시지
- **MVP 포함 여부:** Yes (P0)

#### `app/(tabs)/index.tsx` — SCR-003

- **화면 목적:** 사용자 라이브러리 목록을 감상 상태 탭으로 필터링하여 표시
- **필요한 데이터:** `useLibrary(userId, statusFilter)` — TanStack Query
- **주요 컴포넌트:** `ContentCard` (FlashList), `WatchStatusBadge`, `EmptyState`, `LoadingSkeleton`
- **로딩/에러/빈 상태:**
  - 로딩: `LoadingSkeleton` (카드 3개 플레이스홀더)
  - 빈 상태: "작품을 검색해서 추가해보세요" + 검색 탭 이동 버튼
  - 에러: `ErrorState` + 재시도 버튼
- **MVP 포함 여부:** Yes (P0)

#### `app/(tabs)/search.tsx` — SCR-004 + SCR-005

- **화면 목적:** 외부 API를 통한 콘텐츠 검색 및 결과 목록 표시 (단일 화면 내 상태 전환)
- **필요한 데이터:** `useSearchContent(query, mediaType, page)` — TanStack Query (enabled: query.length > 0)
- **주요 컴포넌트:** `ContentSearchBar`, `SearchResultItem` (FlashList), `WatchStatusBadge`, `EmptyState`, `LoadingSkeleton`
- **로딩/에러/빈 상태:**
  - 검색 전: 안내 문구 (최근 검색어는 P2)
  - 로딩: `LoadingSkeleton` (결과 카드 5개)
  - 결과 없음: `EmptyState` "검색어를 바꿔보세요"
  - 에러: `ErrorState` + 재시도 버튼 + partial 실패 안내 배너
- **MVP 포함 여부:** Yes (P0)

#### `app/(tabs)/profile.tsx` — SCR-014

- **화면 목적:** 사용자 프로필, 감상 통계, 태그 목록 접근, 로그아웃
- **필요한 데이터:** `useProfile(userId)`, `useLibraryStats(userId)` — TanStack Query
- **주요 컴포넌트:** 통계 카드, 메뉴 목록, 로그아웃/탈퇴 버튼
- **로딩/에러/빈 상태:** 통계 로드 실패 시 각 수치 "--" 표시
- **MVP 포함 여부:** Yes (P1)

#### `app/content/[id]/index.tsx` — SCR-006 + SCR-008

- **화면 목적:** 검색 결과에서 선택한 콘텐츠 상세 정보 표시 + 라이브러리 추가 CTA. 이미 라이브러리에 있는 경우 시청 중 상세 뷰로 전환
- **필요한 데이터:**
  - `useContentDetail(apiSource, externalId)` — Edge Function EF-002 호출
  - `useLibraryStatus(userId, externalId, apiSource)` — TanStack Query
- **주요 컴포넌트:** 포스터 이미지 (`expo-image`), `WatchStatusBadge`, 핀 요약 (`PinTimelineItem` 3개), 라이브러리 추가 바텀 시트
- **로딩/에러/빈 상태:**
  - 포스터 없음: 플레이스홀더 이미지
  - 줄거리 없음: "줄거리 정보가 없습니다"
  - 에러: `ErrorState`
- **MVP 포함 여부:** Yes (P0)

#### `app/content/[id]/episodes.tsx` — SCR-009

- **화면 목적:** 시즌 탭 전환, 에피소드 진행률 체크, 에피소드별 핀 추가 진입
- **필요한 데이터:**
  - `useSeasons(contentId)` — Supabase 직접 쿼리
  - `useEpisodes(contentId, seasonId)` — Edge Function EF-004 호출 (lazy)
  - `useEpisodeProgress(userId, contentId)` — Supabase 직접 쿼리
- **주요 컴포넌트:** `SeasonSelector`, `EpisodeSelector` (FlashList), `WatchStatusBadge`, `EmptyState`
- **로딩/에러/빈 상태:**
  - 에피소드 로딩: `LoadingSkeleton` (행 5개)
  - 에러: `ErrorState` + 재시도 버튼
  - 단일 시즌: `SeasonSelector` 탭 미표시
- **MVP 포함 여부:** Yes (P0)

#### `app/content/[id]/pins.tsx` — SCR-011 (작품 단위)

- **화면 목적:** 특정 작품의 전체 핀 타임라인 목록 (에피소드 필터 + 태그 필터 포함)
- **필요한 데이터:**
  - `usePins(contentId, null)` — 작품 전체 핀
  - `useTags(userId)` — 태그 필터 칩용
- **주요 컴포넌트:** `PinTimelineList`, `PinTimelineItem`, `TagChip` (수평 스크롤), `SpoilerToggle`, FAB
- **로딩/에러/빈 상태:**
  - 빈 상태: "아직 핀이 없어요. 에피소드에서 첫 핀을 남겨보세요!" + FAB 강조
  - 에러: `ErrorState` + 재시도
- **MVP 포함 여부:** Yes (P0)

#### `app/pins/[id].tsx` — SCR-010 (편집)

- **화면 목적:** 기존 핀 상세 보기 및 편집, 삭제
- 로그인한 사용자가 확인되면 `usePin(userId, pinId)`로 핀을 조회한다. 상세 캐시는 계정별로 분리하며 계정 전환 시 편집 상태도 초기화한다.
- **주요 컴포넌트:** `PinComposer` (편집 모드), `TimecodeInput`
- **MVP 포함 여부:** Yes (P1)

#### `app/pins/new.tsx` — SCR-010 (생성)

- **화면 목적:** 새 핀 생성. `contentId`, `episodeId` (optional) search param 수신
- **필요한 데이터:** `useEpisode(episodeId)` (duration 검증용)
- **주요 컴포넌트:** `PinComposer` (생성 모드), `TimecodeInput`
- **MVP 포함 여부:** Yes (P0)

#### `app/tags/[tagId].tsx` — SCR-013

- **화면 목적:** 특정 태그가 달린 핀 목록 (여러 작품 포함)
- **필요한 데이터:** `usePinsByTag(userId, tagId)` — Supabase 직접 쿼리
- **주요 컴포넌트:** `PinTimelineList`, `PinTimelineItem`, `TagChip` 수평 스크롤
- **MVP 포함 여부:** Yes (P1/P2)

---

## 2. 상태 관리 구조

### 2.1 TanStack Query v5 설계

#### Query Key 컨벤션

초기 설계의 key 예제다. 현재 구현은 `src/lib/query.ts`와 위 캐시 표를 기준으로 추적하되, 변경하려는 동작이 후속 화면 명세를 충족하는지 별도로 확인한다.

```typescript
// lib/queryKeys.ts
export const queryKeys = {
  library: {
    all: (userId: string) => ['library', userId] as const,
    byStatus: (userId: string, status: WatchStatus | 'all') =>
      ['library', userId, 'status', status] as const,
  },
  content: {
    detail: (apiSource: string, externalId: string) =>
      ['content', 'detail', apiSource, externalId] as const,
    libraryStatus: (userId: string, externalId: string, apiSource: string) =>
      ['content', 'library-status', userId, externalId, apiSource] as const,
    seasons: (contentId: string) =>
      ['content', contentId, 'seasons'] as const,
    episodes: (contentId: string, seasonId: string) =>
      ['content', contentId, 'season', seasonId, 'episodes'] as const,
  },
  pins: {
    byContent: (userId: string, contentId: string) =>
      ['pins', userId, 'content', contentId] as const,
    byEpisode: (userId: string, contentId: string, episodeId: string) =>
      ['pins', userId, 'episode', contentId, episodeId] as const,
    byTag: (userId: string, tagId: string) =>
      ['pins', userId, 'tag', tagId] as const,
    single: (pinId: string) =>
      ['pins', 'single', pinId] as const,
  },
  tags: {
    all: (userId: string) => ['tags', userId] as const,
  },
  search: {
    results: (query: string, mediaType: string, page: number) =>
      ['search', query, mediaType, page] as const,
  },
  profile: {
    stats: (userId: string) => ['profile', userId, 'stats'] as const,
  },
  progress: {
    byContent: (userId: string, contentId: string) =>
      ['progress', userId, 'content', contentId] as const,
  },
} as const;
```

#### Stale Time 권고값

| 데이터 | staleTime | gcTime | 이유 |
|--------|-----------|--------|------|
| 검색 결과 | 5분 | 10분 | 외부 API 캐시 TTL 1시간 내에서 충분 |
| 콘텐츠 상세 | 10분 | 30분 | 메타데이터 변경 빈도 낮음 |
| 에피소드 목록 | 10분 | 30분 | DB가 캐시 역할 (fetch-episodes lazy) |
| 라이브러리 목록 | 1분 | 5분 | 사용자 데이터, 빠른 반영 필요 |
| 핀 목록 | 30초 | 2분 | 자주 생성/수정됨 |
| 태그 목록 | 2분 | 10분 | 비교적 안정적 |
| 에피소드 진행률 | 30초 | 2분 | 체크박스 토글 후 즉시 반영 |
| My Page 통계 | 5분 | 15분 | 실시간성 낮음 |

#### 캐시 무효화 전략 — 핀 생성/수정/삭제

```typescript
// hooks/mutations/useCreatePin.ts 에서 onSuccess 처리
const invalidatePinCaches = (
  queryClient: QueryClient,
  userId: string,
  contentId: string,
  episodeId: string | null,
  tagIds: string[]
) => {
  // 에피소드별 핀 목록 (가장 빈번한 뷰)
  if (episodeId) {
    queryClient.invalidateQueries({
      queryKey: queryKeys.pins.byEpisode(userId, contentId, episodeId),
    });
  }
  // 작품별 핀 목록
  queryClient.invalidateQueries({
    queryKey: queryKeys.pins.byContent(userId, contentId),
  });
  // 태그별 핀 목록 (태그가 달린 경우)
  tagIds.forEach((tagId) => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.pins.byTag(userId, tagId),
    });
  });
  // 태그 목록 (핀 수 변화)
  queryClient.invalidateQueries({
    queryKey: queryKeys.tags.all(userId),
  });
};
```

#### Optimistic Update 적용 대상 (04_architecture.md 결정 사항)

| 작업 | Optimistic Update | 방법 |
|------|-------------------|------|
| 에피소드 진행률 체크/언체크 | Yes | `setQueryData`로 진행률 즉시 업데이트, 실패 시 `onError`에서 롤백 |
| 핀 삭제 | Yes | 목록에서 즉시 제거, 실패 시 롤백 |
| 감상 상태 변경 | Yes | `WatchStatusBadge` 즉시 변경 |
| 핀 생성 | No (MVP) | 서버 UUID 필요. 로딩 인디케이터로 처리 |
| 라이브러리 추가 | No (MVP) | Edge Function 경유, 로딩 스피너 처리 |

---

### 2.2 Zustand 전역 스토어

```typescript
// store/authStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session, User } from '@supabase/supabase-js';

interface AuthStore {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      session: null,
      user: null,
      isLoading: true,
      setSession: (session) =>
        set({ session, user: session?.user ?? null }),
      setLoading: (isLoading) => set({ isLoading }),
      reset: () => set({ session: null, user: null, isLoading: false }),
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => AsyncStorage),
      // session 토큰만 persist — user 객체는 세션에서 파생
      partialize: (state) => ({ session: state.session }),
    }
  )
);
```

```typescript
// store/appUIStore.ts
import { create } from 'zustand';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppUIStore {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useAppUIStore = create<AppUIStore>((set) => ({
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: Date.now().toString() }],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
```

**Zustand 사용 원칙:**
- `authStore`: 세션, 유저 정보, 로딩 상태 — 앱 전역에서 접근 필요
- `appUIStore`: 토스트 메시지 큐 — 어느 화면에서든 토스트 발생 가능
- persist: authStore만 AsyncStorage 영속화. appUIStore는 인메모리만.

---

### 2.3 Jotai 화면별 원자 상태

```typescript
// atoms/pinFormAtoms.ts
import { atom } from 'jotai';

export interface PinFormDraft {
  timecodeInput: string;        // UI 표시용 문자열 "14:32"
  timestamp_seconds: number | null;  // DB 저장용 정수
  memo: string;
  tagInputText: string;         // 현재 입력 중인 태그 텍스트
  selectedTagNames: string[];   // 확정된 태그 이름 목록
  emotion: EmotionType | null;
  is_spoiler: boolean;
}

const initialPinFormDraft: PinFormDraft = {
  timecodeInput: '',
  timestamp_seconds: null,
  memo: '',
  tagInputText: '',
  selectedTagNames: [],
  emotion: null,
  is_spoiler: false,
};

export const pinFormDraftAtom = atom<PinFormDraft>(initialPinFormDraft);
export const resetPinFormAtom = atom(null, (get, set) => {
  set(pinFormDraftAtom, initialPinFormDraft);
});

// atoms/pinFilterAtoms.ts
import { atom } from 'jotai';

export const selectedEpisodeFilterAtom = atom<string | null>(null);
export const selectedTagFilterIdsAtom = atom<string[]>([]);

// 파생 원자: 두 필터 모두 초기화
export const resetPinFiltersAtom = atom(null, (get, set) => {
  set(selectedEpisodeFilterAtom, null);
  set(selectedTagFilterIdsAtom, []);
});

// atoms/spoilerAtoms.ts
import { atom } from 'jotai';

// 세션 내 블러 해제된 핀 ID Set (화면 이탈 후 재진입 시 초기화)
export const revealedSpoilerPinIdsAtom = atom<Set<string>>(new Set());

// atoms/libraryAtoms.ts
import { atom } from 'jotai';
import type { WatchStatus } from '../types';

export const libraryStatusFilterAtom = atom<WatchStatus | 'all'>('all');

// atoms/episodeAtoms.ts
import { atom } from 'jotai';

export const selectedSeasonIdAtom = atom<string | null>(null);
export const selectedEpisodeIdAtom = atom<string | null>(null);
```

---

### 2.4 서버 상태와 UI 상태 경계 요약

```
서버 상태 (TanStack Query)             UI 상태 (Zustand / Jotai)
─────────────────────────             ─────────────────────────────
핀 목록 데이터                          핀 목록 필터 (episodeFilterAtom, tagFilterIdsAtom)
라이브러리 데이터                        라이브러리 탭 필터 (libraryStatusFilterAtom)
에피소드 목록                           시즌 탭 선택 (selectedSeasonIdAtom)
태그 목록 (DB)                         핀 편집 폼 입력값 (pinFormDraftAtom)
검색 결과                              검색어 입력 상태 (로컬 useState)
콘텐츠 상세 메타데이터                   스포일러 블러 해제 세트 (revealedSpoilerPinIdsAtom)
에피소드 진행률                         토스트 메시지 큐 (appUIStore)
My Page 통계                           인증 세션 / 유저 (authStore — Zustand persist)
```

---

## 3. 재사용 컴포넌트 구조

### 3.1 디렉터리 구조

```
components/
  content/
    ContentCard.tsx
    SearchResultItem.tsx
    ContentSearchBar.tsx
    WatchStatusBadge.tsx
  episode/
    SeasonSelector.tsx
    EpisodeSelector.tsx
    EpisodeRow.tsx
  pin/
    PinComposer.tsx
    PinTimelineList.tsx
    PinTimelineItem.tsx
    TimecodeInput.tsx
    EmotionSelector.tsx
    TagInput.tsx
    TagChip.tsx
    SpoilerToggle.tsx
  common/
    EmptyState.tsx
    ErrorState.tsx
    LoadingSkeleton.tsx
    BottomSheet.tsx
```

---

### 3.2 콘텐츠 관련 컴포넌트

```typescript
// components/content/ContentCard.tsx

import type { UserLibraryItem } from '../../types';

interface ContentCardProps {
  content: UserLibraryItem;
  onPress: () => void;
  // 리렌더링 최적화: React.memo + onPress는 useCallback으로 전달
}

// UserLibraryItem 타입
interface UserLibraryItem {
  library_item_id: string;
  status: WatchStatus;
  added_at: string;
  content_id: string;
  title_primary: string;
  poster_url: string | null;
  content_type: 'anime' | 'kdrama' | 'jdrama' | 'movie' | 'other';
  air_year: number | null;
  pin_count: number;
}

// WatchStatus — DB enum과 동기
type WatchStatus = 'wishlist' | 'watching' | 'completed' | 'dropped';
```

```typescript
// components/content/SearchResultItem.tsx

import type { ContentSearchResult } from '../../types';

interface SearchResultItemProps {
  result: ContentSearchResult;
  isInLibrary: boolean;                          // 이미 라이브러리에 있는지 여부
  currentStatus?: WatchStatus;                    // 라이브러리에 있을 때 현재 감상 상태
  onAddToLibrary: (result: ContentSearchResult) => void;
  onPress: (result: ContentSearchResult) => void;
}

// ContentSearchResult — 07_edge_functions.md EF-001 응답 타입과 동일
interface ContentSearchResult {
  external_source: 'tmdb' | 'anilist' | 'kitsu' | 'tvmaze';
  external_id: string;
  content_type: 'anime' | 'kdrama' | 'jdrama' | 'movie' | 'other';
  title_primary: string;
  title_original: string | null;
  poster_url: string | null;
  overview: string | null;
  air_year: number | null;
  has_seasons: boolean;
  episode_count: number | null;
}
```

```typescript
// components/content/ContentSearchBar.tsx

interface ContentSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  onClear?: () => void;
  mediaTypeFilter: 'all' | 'anime' | 'drama' | 'movie';
  onMediaTypeChange: (type: 'all' | 'anime' | 'drama' | 'movie') => void;
  autoFocus?: boolean;
}
```

```typescript
// components/content/WatchStatusBadge.tsx

interface WatchStatusBadgeProps {
  status: WatchStatus;
  size?: 'sm' | 'md';
  // accessibilityLabel은 내부에서 status에 따라 자동 생성
}

// 표시 텍스트 매핑
const STATUS_LABEL: Record<WatchStatus, string> = {
  wishlist: '보고 싶음',
  watching: '보는 중',
  completed: '완료',
  dropped: '드랍',
};
```

---

### 3.3 에피소드/시즌 관련 컴포넌트

```typescript
// components/episode/SeasonSelector.tsx

interface Season {
  id: string;
  season_number: number;
  title: string | null;
  episode_count: number | null;
}

interface SeasonSelectorProps {
  seasons: Season[];
  selectedSeasonId: string | null;
  onSelect: (seasonId: string) => void;
  // 단일 시즌이면 이 컴포넌트 자체를 렌더링하지 않음 (부모에서 조건부)
}
```

```typescript
// components/episode/EpisodeSelector.tsx

interface Episode {
  id: string;
  episode_number: number;
  title: string | null;
  air_date: string | null;
  duration_seconds: number | null;
}

interface UserEpisodeProgress {
  episode_id: string;
  watched_at: string;
}

interface EpisodeSelectorProps {
  episodes: Episode[];
  selectedEpisodeId: string | null;
  onSelect: (episodeId: string) => void;
  progress: Record<string, UserEpisodeProgress>;  // key: episode_id
  onToggleProgress: (episodeId: string, contentId: string) => void;
  onAddPin: (episodeId: string) => void;
  pinCounts: Record<string, number>;              // key: episode_id, value: 핀 수
}
// 200+ 에피소드: FlashList 사용, estimatedItemSize={64}
```

---

### 3.4 핀 관련 컴포넌트

```typescript
// components/pin/TimecodeInput.tsx

interface TimecodeInputProps {
  value: string;                           // 표시용 문자열 "14:32" 또는 "1:23:45"
  onChangeSeconds: (seconds: number | null) => void;  // 정수 초로 변환하여 부모에 전달
  maxSeconds?: number | null;              // 에피소드 duration_seconds (초과 경고용)
  placeholder?: string;                    // 기본값: "00:00"
  hasError?: boolean;                      // 외부 에러 상태
  errorMessage?: string;
}
```

```typescript
// components/pin/PinComposer.tsx

interface PinComposerProps {
  contentId: string;
  episodeId: string | null;               // 영화는 null
  episodeDurationSeconds?: number | null; // 타임스탬프 초과 검증용
  defaultValues?: Partial<PinFormValues>; // 편집 모드: 기존 핀 데이터
  mode: 'create' | 'edit';
  pinId?: string;                         // 편집 모드 전용
  onSuccess: (pin: TimelinePin) => void;
  onCancel: () => void;
  onDelete?: () => void;                  // 편집 모드 전용
}
```

```typescript
// components/pin/PinTimelineList.tsx

interface PinTimelineListProps {
  pins: TimelinePin[];
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
  spoilerRevealedIds: Set<string>;        // Jotai revealedSpoilerPinIdsAtom
  onPinPress: (pin: TimelinePin) => void;
  onPinLongPress?: (pin: TimelinePin) => void;
  onRevealSpoiler: (pinId: string) => void;
  ListHeaderComponent?: React.ReactElement;
  onEndReached?: () => void;              // 무한 스크롤 (작품 단위 핀 목록)
}
// FlashList 사용, estimatedItemSize={120}
```

```typescript
// components/pin/PinTimelineItem.tsx

interface TimelinePin {
  id: string;
  content_id: string;
  episode_id: string | null;
  timestamp_seconds: number | null;
  memo: string | null;
  emotion: EmotionType | null;
  is_spoiler: boolean;
  created_at: string;
  tags: Array<{ id: string; name: string }>;
}

interface PinTimelineItemProps {
  pin: TimelinePin;
  isSpoilerRevealed: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  onRevealSpoiler: () => void;
}
// React.memo 적용 필수 (FlashList 아이템)
```

```typescript
// components/pin/TagChip.tsx

interface Tag {
  id: string;
  name: string;
}

interface TagChipProps {
  tag: Tag;
  selected?: boolean;                     // 필터 선택 상태
  onPress?: () => void;
  onRemove?: () => void;                  // 핀 편집 중 태그 제거
  size?: 'sm' | 'md';
}
// React.memo 적용 필수
```

```typescript
// components/pin/SpoilerToggle.tsx

interface SpoilerToggleProps {
  isSpoiler: boolean;
  onToggle: (value: boolean) => void;
  // 핀 편집 폼 내 토글 스위치
}
```

```typescript
// components/pin/EmotionSelector.tsx

type EmotionType =
  | 'moved'      // 감동 😭
  | 'excited'    // 설렘 🥰
  | 'nervous'    // 긴장 😰
  | 'surprised'  // 놀람 😮
  | 'happy'      // 즐거움 😄
  | 'sad'        // 슬픔 😢
  | 'angry'      // 분노 😤
  | 'scared'     // 공포 😱
  | 'empathy'    // 공감 🥺
  | 'best';      // 최고 🔥

interface EmotionSelectorProps {
  selected: EmotionType | null;
  onSelect: (emotion: EmotionType | null) => void;
  // 이미 선택된 감정 탭 시 null로 해제
}
// 수평 스크롤 FlatList (아이템 10개 — FlatList로 충분)
```

---

### 3.5 공통 상태 컴포넌트

```typescript
// components/common/EmptyState.tsx

interface EmptyStateProps {
  icon?: string;                          // expo/vector-icons 이름 또는 이모지
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

// 화면별 사용 예시:
// <EmptyState title="아직 핀이 없어요" description="에피소드에서 첫 핀을 남겨보세요!" />
// <EmptyState title="검색 결과가 없어요" description="다른 키워드로 검색해 보세요" />
// <EmptyState title="라이브러리가 비어있어요" actionLabel="작품 검색하기" onAction={...} />
```

```typescript
// components/common/ErrorState.tsx

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  fullScreen?: boolean;                   // 전체 화면 에러 vs 인라인 에러
}
```

```typescript
// components/common/LoadingSkeleton.tsx

type SkeletonVariant = 'content-card' | 'search-result' | 'pin-item' | 'episode-row';

interface LoadingSkeletonProps {
  variant: SkeletonVariant;
  count?: number;                         // 기본값: 3
}
// [선택 검토 필요] expo-linear-gradient 또는 react-native-skeleton-placeholder 사용 여부
// MVP에서는 단순 회색 사각형 플레이스홀더로 대체 가능
```

---

## 4. TimecodeInput UX 구현

### 4.1 시간값 변환 유틸리티 (공유)

```typescript
// lib/timecodeUtils.ts

/**
 * 문자열 타임코드를 정수 초로 변환
 * "14:32" → 872
 * "1:23:45" → 5025
 * 유효하지 않은 입력 → null
 */
export function parseTimecodeToSeconds(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(':').map((p) => parseInt(p, 10));
  if (parts.some((p) => isNaN(p) || p < 0)) return null;

  if (parts.length === 2) {
    const [m, s] = parts;
    if (s >= 60) return null;
    return m * 60 + s;
  }
  if (parts.length === 3) {
    const [h, m, s] = parts;
    if (m >= 60 || s >= 60) return null;
    return h * 3600 + m * 60 + s;
  }
  return null;
}

/**
 * 정수 초를 표시용 문자열로 변환
 * 872 → "14:32"
 * 5025 → "1:23:45"
 */
export function formatSecondsToTimecode(seconds: number): string {
  if (seconds < 0) return '00:00';
  if (seconds >= 3600) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * 숫자만 입력 시 자동 포맷 (blur 시 적용)
 * "1432"    → "14:32"
 * "132345"  → "1:23:45"
 * "532"     → "05:32"
 * "30"      → "00:30"
 */
export function autoFormatTimecodeInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';

  // 콜론이 이미 있는 경우: 그대로 반환 (사용자가 직접 입력)
  if (raw.includes(':')) return raw;

  if (digits.length <= 2) {
    return `00:${digits.padStart(2, '0')}`;
  }
  if (digits.length <= 4) {
    const m = digits.slice(0, digits.length - 2).padStart(2, '0');
    const s = digits.slice(-2);
    return `${m}:${s}`;
  }
  if (digits.length <= 6) {
    const h = digits.slice(0, digits.length - 4);
    const m = digits.slice(-4, -2).padStart(2, '0');
    const s = digits.slice(-2);
    return `${h}:${m}:${s}`;
  }
  // 7자리 이상: 앞 자리를 HH로
  const h = digits.slice(0, digits.length - 4);
  const m = digits.slice(-4, -2).padStart(2, '0');
  const s = digits.slice(-2);
  return `${h}:${m}:${s}`;
}
```

### 4.2 TimecodeInput 컴포넌트 구현

```typescript
// components/pin/TimecodeInput.tsx

import React, { useCallback, useState } from 'react';
import { TextInput, View, Text, StyleSheet } from 'react-native';
import {
  parseTimecodeToSeconds,
  autoFormatTimecodeInput,
  formatSecondsToTimecode,
} from '../../lib/timecodeUtils';
import { tokens } from '../../lib/designTokens';

interface TimecodeInputProps {
  value: string;
  onChangeSeconds: (seconds: number | null) => void;
  maxSeconds?: number | null;
  placeholder?: string;
  hasError?: boolean;
  errorMessage?: string;
}

export const TimecodeInput = React.memo<TimecodeInputProps>(
  ({
    value,
    onChangeSeconds,
    maxSeconds,
    placeholder = '00:00',
    hasError,
    errorMessage,
  }) => {
    const [localValue, setLocalValue] = useState(value);
    const [overflowWarning, setOverflowWarning] = useState<string | null>(null);

    const handleChangeText = useCallback((text: string) => {
      // 숫자와 콜론만 허용
      const filtered = text.replace(/[^0-9:]/g, '');
      setLocalValue(filtered);
      setOverflowWarning(null);

      // 입력 중: 콜론이 있고 유효한 형식이면 실시간으로 seconds 계산하여 부모에 전달
      const seconds = parseTimecodeToSeconds(filtered);
      onChangeSeconds(seconds);
    }, [onChangeSeconds]);

    const handleBlur = useCallback(() => {
      // blur 시: 자동 포맷 적용
      const formatted = autoFormatTimecodeInput(localValue);
      setLocalValue(formatted);

      const seconds = parseTimecodeToSeconds(formatted);
      onChangeSeconds(seconds);

      // 에피소드 길이 초과 경고 (soft warning — hard block은 저장 시 Zod refine에서)
      if (seconds !== null && maxSeconds !== null && maxSeconds !== undefined && seconds > maxSeconds) {
        setOverflowWarning(
          `입력한 시간(${formatted})이 에피소드 길이(${formatSecondsToTimecode(maxSeconds)})를 초과합니다.`
        );
      }
    }, [localValue, onChangeSeconds, maxSeconds]);

    const showError = hasError || !!overflowWarning;
    const displayError = errorMessage ?? overflowWarning;

    return (
      <View>
        <TextInput
          style={[
            styles.input,
            showError && styles.inputError,
          ]}
          value={localValue}
          onChangeText={handleChangeText}
          onBlur={handleBlur}
          keyboardType="numeric"
          placeholder={placeholder}
          placeholderTextColor={tokens.colors.textTertiary}
          maxLength={8} // "HH:MM:SS"
          returnKeyType="done"
          accessibilityLabel="타임코드 입력"
          accessibilityHint="시간:분:초 형식으로 입력하세요 (예: 14:32 또는 1:23:45)"
          accessibilityRole="text"
        />
        {showError && displayError ? (
          <Text style={styles.errorText} accessibilityRole="alert">
            {displayError}
          </Text>
        ) : null}
      </View>
    );
  }
);

TimecodeInput.displayName = 'TimecodeInput';

const styles = StyleSheet.create({
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radii.sm,
    paddingHorizontal: tokens.spacing[3],
    fontSize: tokens.fontSizes.md,
    color: tokens.colors.textPrimary,
    fontVariant: ['tabular-nums'], // 숫자 너비 고정
  },
  inputError: {
    borderColor: tokens.colors.error,
  },
  errorText: {
    marginTop: tokens.spacing[1],
    fontSize: tokens.fontSizes.sm,
    color: tokens.colors.error,
  },
});
```

### 4.3 5가지 시나리오별 동작

| 시나리오 | 입력 | 동작 |
|----------|------|------|
| MM:SS 입력 | "12:30" | blur 시 그대로 유지, seconds = 750 |
| HH:MM:SS 입력 | "1:02:30" | blur 시 그대로 유지, seconds = 3750 |
| 타임코드 0:00 | "0:00" 또는 빈 값 | seconds = 0 (onChangeSeconds(0)), 유효한 핀 |
| 에피소드 정보 없음 | 어떤 값이든 | maxSeconds = null → 초과 경고 없음, 저장 허용 |
| 메모만 작성 (타임코드 없음) | 빈 값 | onChangeSeconds(null), 메모가 있으면 저장 허용 |

---

## 5. PinComposer 구현

### 5.1 Zod 스키마 및 타입

```typescript
// lib/schemas/pinSchema.ts

import { z } from 'zod';

export const emotionValues = [
  'moved', 'excited', 'nervous', 'surprised', 'happy',
  'sad', 'angry', 'scared', 'empathy', 'best',
] as const;

export type EmotionType = typeof emotionValues[number];

export const pinSchema = z.object({
  // UI 입력용 — DB에는 저장하지 않음
  timecodeInput: z.string().optional(),

  // DB 저장용 — 정수 초
  timestamp_seconds: z.number().int().min(0).nullable(),

  memo: z.string().max(500, '메모는 500자 이하로 입력해 주세요').nullable(),

  // 태그 이름 목록 (태그 find-or-create는 저장 시 처리)
  tagNames: z.array(z.string().max(20)).max(10, '태그는 최대 10개까지 입력할 수 있어요'),

  emotion: z.enum(emotionValues).nullable(),

  is_spoiler: z.boolean().default(false),
}).refine(
  (data) => data.timestamp_seconds !== null || (data.memo !== null && data.memo.trim().length > 0),
  {
    message: '타임코드 또는 메모 중 하나는 입력해야 합니다',
    path: ['timecodeInput'],
  }
);

export type PinFormValues = z.infer<typeof pinSchema>;
```

### 5.2 PinComposer 컴포넌트 구현

```typescript
// components/pin/PinComposer.tsx

import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { pinSchema, type PinFormValues, type EmotionType } from '../../lib/schemas/pinSchema';
import { TimecodeInput } from './TimecodeInput';
import { EmotionSelector } from './EmotionSelector';
import { TagInput } from './TagInput';
import { SpoilerToggle } from './SpoilerToggle';
import { useCreatePin } from '../../hooks/mutations/useCreatePin';
import { useUpdatePin } from '../../hooks/mutations/useUpdatePin';
import { useDeletePin } from '../../hooks/mutations/useDeletePin';
import { formatSecondsToTimecode } from '../../lib/timecodeUtils';
import { tokens } from '../../lib/designTokens';
import type { TimelinePin } from '../../types';

interface PinComposerProps {
  contentId: string;
  episodeId: string | null;
  episodeDurationSeconds?: number | null;
  defaultValues?: Partial<PinFormValues>;
  mode: 'create' | 'edit';
  pinId?: string;
  onSuccess: (pin: TimelinePin) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

export function PinComposer({
  contentId,
  episodeId,
  episodeDurationSeconds,
  defaultValues,
  mode,
  pinId,
  onSuccess,
  onCancel,
  onDelete,
}: PinComposerProps) {
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<PinFormValues>({
    resolver: zodResolver(pinSchema),
    defaultValues: {
      timecodeInput: defaultValues?.timecodeInput ?? '',
      timestamp_seconds: defaultValues?.timestamp_seconds ?? null,
      memo: defaultValues?.memo ?? '',
      tagNames: defaultValues?.tagNames ?? [],
      emotion: defaultValues?.emotion ?? null,
      is_spoiler: defaultValues?.is_spoiler ?? false,
    },
  });

  const createPinMutation = useCreatePin();
  const updatePinMutation = useUpdatePin();
  const deletePinMutation = useDeletePin();

  // 뒤로 가기 시 변경 사항 경고
  const handleCancel = useCallback(() => {
    if (isDirty) {
      Alert.alert(
        '저장되지 않은 내용',
        '저장되지 않은 내용이 있습니다. 나가시겠습니까?',
        [
          { text: '취소', style: 'cancel' },
          { text: '나가기', style: 'destructive', onPress: onCancel },
        ]
      );
    } else {
      onCancel();
    }
  }, [isDirty, onCancel]);

  const onSubmit = useCallback(
    async (data: PinFormValues) => {
      const payload = {
        content_id: contentId,
        episode_id: episodeId,
        timestamp_seconds: data.timestamp_seconds,
        memo: data.memo?.trim() || null,
        tagNames: data.tagNames,
        emotion: data.emotion,
        is_spoiler: data.is_spoiler,
      };

      if (mode === 'create') {
        createPinMutation.mutate(payload, {
          onSuccess: (pin) => onSuccess(pin),
        });
      } else if (mode === 'edit' && pinId) {
        updatePinMutation.mutate(
          { pinId, ...payload },
          { onSuccess: (pin) => onSuccess(pin) }
        );
      }
    },
    [contentId, episodeId, mode, pinId, createPinMutation, updatePinMutation, onSuccess]
  );

  const handleDelete = useCallback(() => {
    if (!pinId) return;
    Alert.alert('핀 삭제', '이 핀을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          deletePinMutation.mutate(pinId, {
            onSuccess: () => onDelete?.(),
          });
        },
      },
    ]);
  }, [pinId, deletePinMutation, onDelete]);

  const isSubmitting =
    createPinMutation.isPending || updatePinMutation.isPending;

  return (
    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      {/* 타임코드 입력 */}
      <View style={styles.field}>
        <Text style={styles.label}>타임코드</Text>
        <Controller
          control={control}
          name="timecodeInput"
          render={({ field: { value } }) => (
            <TimecodeInput
              value={value ?? ''}
              onChangeSeconds={(seconds) => {
                setValue('timestamp_seconds', seconds, { shouldDirty: true });
                // 표시용 문자열도 동기
                if (seconds !== null) {
                  setValue('timecodeInput', formatSecondsToTimecode(seconds));
                }
              }}
              maxSeconds={episodeDurationSeconds}
              placeholder="00:00"
              hasError={!!errors.timecodeInput}
              errorMessage={errors.timecodeInput?.message}
            />
          )}
        />
      </View>

      {/* 메모 입력 */}
      <View style={styles.field}>
        <Text style={styles.label}>메모 (선택)</Text>
        <Controller
          control={control}
          name="memo"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.memoInput, errors.memo && styles.inputError]}
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="이 장면에 대한 메모를 남겨보세요"
              placeholderTextColor={tokens.colors.textTertiary}
              multiline
              maxLength={500}
              returnKeyType="default"
              accessibilityLabel="메모 입력"
              accessibilityHint="최대 500자까지 입력할 수 있습니다"
            />
          )}
        />
        {errors.memo && (
          <Text style={styles.errorText}>{errors.memo.message}</Text>
        )}
      </View>

      {/* 태그 입력 */}
      <View style={styles.field}>
        <Text style={styles.label}>태그 (선택, 최대 10개)</Text>
        <Controller
          control={control}
          name="tagNames"
          render={({ field: { value, onChange } }) => (
            <TagInput
              tags={value}
              onChangeTags={onChange}
              maxTags={10}
              hasError={!!errors.tagNames}
              errorMessage={errors.tagNames?.message}
            />
          )}
        />
      </View>

      {/* 감정 선택 */}
      <View style={styles.field}>
        <Text style={styles.label}>감정 (선택)</Text>
        <Controller
          control={control}
          name="emotion"
          render={({ field: { value, onChange } }) => (
            <EmotionSelector selected={value} onSelect={onChange} />
          )}
        />
      </View>

      {/* 스포일러 토글 */}
      <View style={[styles.field, styles.row]}>
        <Text style={styles.label}>스포일러 포함</Text>
        <Controller
          control={control}
          name="is_spoiler"
          render={({ field: { value, onChange } }) => (
            <SpoilerToggle isSpoiler={value} onToggle={onChange} />
          )}
        />
      </View>

      {/* 전체 폼 에러 (refine 메시지) */}
      {errors.timecodeInput && (
        <Text style={styles.errorText} accessibilityRole="alert">
          {errors.timecodeInput.message}
        </Text>
      )}

      {/* 액션 버튼 */}
      <TouchableOpacity
        style={[styles.saveButton, isSubmitting && styles.buttonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
        accessibilityLabel="핀 저장"
        accessibilityRole="button"
        accessibilityState={{ disabled: isSubmitting }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.saveButtonText}>
          {isSubmitting ? '저장 중...' : mode === 'create' ? '핀 저장' : '수정 완료'}
        </Text>
      </TouchableOpacity>

      {mode === 'edit' && pinId && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          disabled={deletePinMutation.isPending}
          accessibilityLabel="핀 삭제"
          accessibilityRole="button"
        >
          <Text style={styles.deleteButtonText}>핀 삭제</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={handleCancel}
        accessibilityLabel="취소"
        accessibilityRole="button"
      >
        <Text style={styles.cancelButtonText}>취소</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: tokens.colors.background },
  content: { padding: tokens.spacing[4], paddingBottom: tokens.spacing[8] },
  field: { marginBottom: tokens.spacing[4] },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: {
    fontSize: tokens.fontSizes.sm,
    color: tokens.colors.textSecondary,
    marginBottom: tokens.spacing[2],
  },
  memoInput: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radii.sm,
    padding: tokens.spacing[3],
    fontSize: tokens.fontSizes.md,
    color: tokens.colors.textPrimary,
    textAlignVertical: 'top',
  },
  inputError: { borderColor: tokens.colors.error },
  errorText: {
    marginTop: tokens.spacing[1],
    fontSize: tokens.fontSizes.sm,
    color: tokens.colors.error,
  },
  saveButton: {
    backgroundColor: tokens.colors.primary,
    borderRadius: tokens.radii.md,
    paddingVertical: tokens.spacing[3],
    alignItems: 'center',
    marginTop: tokens.spacing[4],
    minHeight: 44,
  },
  buttonDisabled: { opacity: 0.6 },
  saveButtonText: {
    fontSize: tokens.fontSizes.md,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  deleteButton: {
    borderRadius: tokens.radii.md,
    paddingVertical: tokens.spacing[3],
    alignItems: 'center',
    marginTop: tokens.spacing[2],
    minHeight: 44,
  },
  deleteButtonText: {
    fontSize: tokens.fontSizes.md,
    color: tokens.colors.error,
  },
  cancelButton: {
    paddingVertical: tokens.spacing[3],
    alignItems: 'center',
    minHeight: 44,
  },
  cancelButtonText: {
    fontSize: tokens.fontSizes.md,
    color: tokens.colors.textSecondary,
  },
});
```

---

## 6. 동일 시간대 여러 핀 UI 처리

### 6.1 기본 원칙

- 동일 `timestamp_seconds`를 가진 핀은 경고 없이 허용하며 목록에 나란히 나열한다.
- `timestamp_seconds ASC NULLS LAST, created_at ASC` 정렬로 동일 시간대 핀은 생성 순서대로 배치된다.
- 그룹핑 UI는 MVP에서 구현하지 않는다.

### 6.2 목록 표시 예시

```
[핀 목록 — 14:32에 핀 2개]

 ● 14:32
   "리바이가 등장하는 첫 장면"
   [명장면] [액션]  😮

 ● 14:32                  ← 동일 타임스탬프, 구분선 없이 연속 나열
   "BGM이 너무 잘 어울림"
   [음악]  ❤️

 ● 23:15
   ...
```

### 6.3 FlashList 성능 (20개+ 핀)

```typescript
// components/pin/PinTimelineList.tsx (핵심 부분)

import { FlashList } from '@shopify/flash-list';
import type { TimelinePin } from '../../types';

// FlashList 설정
<FlashList
  data={pins}
  renderItem={({ item }) => (
    <PinTimelineItem
      pin={item}
      isSpoilerRevealed={spoilerRevealedIds.has(item.id)}
      onPress={() => onPinPress(item)}
      onLongPress={onPinLongPress ? () => onPinLongPress(item) : undefined}
      onRevealSpoiler={() => onRevealSpoiler(item.id)}
    />
  )}
  keyExtractor={(item) => item.id}    // 안정적인 UUID 사용, 배열 인덱스 금지
  estimatedItemSize={120}             // 핀 카드 예상 높이
  ListHeaderComponent={ListHeaderComponent}
  ListEmptyComponent={
    <EmptyState
      title="아직 핀이 없어요"
      description="에피소드에서 첫 핀을 남겨보세요!"
    />
  }
  onEndReached={onEndReached}
  onEndReachedThreshold={0.3}
/>
```

---

## 7. 스포일러 핀 UI 처리

### 7.1 핀 카드에서의 블러 처리

```typescript
// components/pin/PinTimelineItem.tsx (핵심 부분)

export const PinTimelineItem = React.memo<PinTimelineItemProps>(
  ({ pin, isSpoilerRevealed, onPress, onLongPress, onRevealSpoiler }) => {
    const showMemo = !pin.is_spoiler || isSpoilerRevealed;

    return (
      <TouchableOpacity
        onPress={onPress}
        onLongPress={onLongPress}
        accessibilityLabel={
          pin.is_spoiler && !isSpoilerRevealed
            ? `스포일러 핀. ${pin.timestamp_seconds !== null ? formatSecondsToTimecode(pin.timestamp_seconds) : '시간 미지정'}. 탭하여 편집`
            : `핀. ${pin.timestamp_seconds !== null ? formatSecondsToTimecode(pin.timestamp_seconds) : '시간 미지정'}. ${pin.memo ?? ''}`
        }
        accessibilityRole="button"
        activeOpacity={0.7}
      >
        {/* 타임스탬프 + 감정 행 */}
        <View style={styles.header}>
          <Text style={styles.timestamp}>
            {pin.timestamp_seconds !== null
              ? formatSecondsToTimecode(pin.timestamp_seconds)
              : '시간 미지정'}
          </Text>
          {pin.emotion && (
            <Text style={styles.emotion}>{EMOTION_EMOJI[pin.emotion]}</Text>
          )}
          {pin.is_spoiler && (
            <Text style={styles.spoilerBadge}>스포일러</Text>
          )}
        </View>

        {/* 메모 영역 — 스포일러 블러 처리 */}
        {pin.memo && (
          <View style={styles.memoContainer}>
            {showMemo ? (
              <Text style={styles.memo} numberOfLines={3}>
                {pin.memo}
              </Text>
            ) : (
              <View style={styles.blurContainer}>
                {/* [선택 검토 필요] expo-blur 또는 단순 회색 오버레이 */}
                <View style={styles.blurOverlay} />
                <TouchableOpacity
                  onPress={onRevealSpoiler}
                  style={styles.revealButton}
                  accessibilityLabel="스포일러 내용 보기"
                  accessibilityRole="button"
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.revealButtonText}>보기</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* 태그 칩 */}
        {pin.tags.length > 0 && (
          <View style={styles.tags}>
            {pin.tags.slice(0, 5).map((tag) => (
              <TagChip key={tag.id} tag={tag} size="sm" />
            ))}
            {pin.tags.length > 5 && (
              <Text style={styles.moreTags}>+{pin.tags.length - 5}</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  }
);
```

### 7.2 스포일러 블러 상태 관리

```typescript
// 스포일러 해제: 화면 내 세션 유지 (Jotai atom)
// 화면 이탈(unmount) 시 자동 초기화됨

// app/content/[id]/pins.tsx 또는 해당 화면에서 사용
import { useAtom } from 'jotai';
import { revealedSpoilerPinIdsAtom } from '../../atoms/spoilerAtoms';

const [revealedIds, setRevealedIds] = useAtom(revealedSpoilerPinIdsAtom);

const handleRevealSpoiler = useCallback((pinId: string) => {
  setRevealedIds((prev) => new Set([...prev, pinId]));
}, [setRevealedIds]);

// 화면 unmount 시 초기화 (useEffect cleanup)
useEffect(() => {
  return () => {
    setRevealedIds(new Set());
  };
}, [setRevealedIds]);
```

---

## 8. TanStack Query Hook 예시

### 8.1 `usePins` — 핀 목록 조회

```typescript
// hooks/queries/usePins.ts

import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { queryKeys } from '../../lib/queryKeys';
import { useAuthStore } from '../../store/authStore';
import type { TimelinePin } from '../../types';

interface UsePinsOptions {
  contentId: string;
  episodeId: string | null;  // null = 작품 전체 핀 (영화 포함)
  tagId?: string | null;     // 태그 필터
}

export function usePins({ contentId, episodeId, tagId }: UsePinsOptions) {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id ?? '';

  const queryKey = episodeId
    ? queryKeys.pins.byEpisode(userId, contentId, episodeId)
    : queryKeys.pins.byContent(userId, contentId);

  return useQuery({
    queryKey,
    queryFn: async (): Promise<TimelinePin[]> => {
      let query = supabase
        .from('timeline_pins')
        .select(`
          id,
          content_id,
          episode_id,
          timestamp_seconds,
          memo,
          emotion,
          is_spoiler,
          created_at,
          updated_at,
          timeline_pin_tags (
            tags ( id, name )
          )
        `)
        .eq('user_id', userId)
        .order('timestamp_seconds', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: true });

      if (episodeId) {
        query = query.eq('episode_id', episodeId);
      } else {
        // 작품 전체 핀 (영화 포함)
        query = query.eq('content_id', contentId);
      }

      const { data, error } = await query;
      if (error) throw error;

      // timeline_pin_tags → tags 중첩 구조 정규화
      return (data ?? []).map((pin) => ({
        ...pin,
        tags: pin.timeline_pin_tags
          .flatMap((tpt: { tags: { id: string; name: string } | null }) =>
            tpt.tags ? [tpt.tags] : []
          ),
      }));
    },
    enabled: !!userId && !!contentId,
    staleTime: 30_000,
    gcTime: 120_000,
  });
}
```

### 8.2 `useCreatePin` — 핀 생성 (Optimistic Update 없음, MVP)

```typescript
// hooks/mutations/useCreatePin.ts

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { queryKeys } from '../../lib/queryKeys';
import { useAuthStore } from '../../store/authStore';
import { useAppUIStore } from '../../store/appUIStore';
import type { TimelinePin } from '../../types';

interface CreatePinInput {
  content_id: string;
  episode_id: string | null;
  timestamp_seconds: number | null;
  memo: string | null;
  tagNames: string[];
  emotion: string | null;
  is_spoiler: boolean;
}

export function useCreatePin() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const addToast = useAppUIStore((s) => s.addToast);

  return useMutation({
    mutationFn: async (input: CreatePinInput): Promise<TimelinePin> => {
      const userId = user?.id;
      if (!userId) throw new Error('로그인이 필요합니다');

      // 1. 태그 find-or-create
      const tagIds: string[] = [];
      for (const name of input.tagNames) {
        const { data: existingTag } = await supabase
          .from('tags')
          .select('id')
          .eq('user_id', userId)
          .eq('name', name.trim())
          .maybeSingle();

        if (existingTag) {
          tagIds.push(existingTag.id);
        } else {
          const { data: newTag, error: tagError } = await supabase
            .from('tags')
            .insert({ user_id: userId, name: name.trim() })
            .select('id')
            .single();
          if (tagError) throw tagError;
          tagIds.push(newTag.id);
        }
      }

      // 2. 핀 생성
      const { data: pin, error: pinError } = await supabase
        .from('timeline_pins')
        .insert({
          user_id: userId,
          content_id: input.content_id,
          episode_id: input.episode_id,
          timestamp_seconds: input.timestamp_seconds,
          memo: input.memo,
          emotion: input.emotion,
          is_spoiler: input.is_spoiler,
        })
        .select('id, content_id, episode_id, timestamp_seconds, memo, emotion, is_spoiler, created_at, updated_at')
        .single();

      if (pinError) throw pinError;

      // 3. 태그 연결 (timeline_pin_tags)
      if (tagIds.length > 0) {
        const { error: tagLinkError } = await supabase
          .from('timeline_pin_tags')
          .insert(tagIds.map((tagId) => ({ pin_id: pin.id, tag_id: tagId })));
        if (tagLinkError) throw tagLinkError;
      }

      return { ...pin, tags: input.tagNames.map((name, i) => ({ id: tagIds[i], name })) };
    },

    onSuccess: (pin) => {
      const userId = user?.id ?? '';
      // 캐시 무효화
      if (pin.episode_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.pins.byEpisode(userId, pin.content_id, pin.episode_id),
        });
      }
      queryClient.invalidateQueries({
        queryKey: queryKeys.pins.byContent(userId, pin.content_id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tags.all(userId),
      });
      addToast({ message: '핀을 저장했습니다', type: 'success' });
    },

    onError: (error) => {
      addToast({ message: '저장에 실패했습니다. 다시 시도해 주세요.', type: 'error' });
      console.error('createPin error:', error);
    },
  });
}
```

### 8.3 `useLibrary` — 라이브러리 목록

```typescript
// hooks/queries/useLibrary.ts

import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { queryKeys } from '../../lib/queryKeys';
import { useAuthStore } from '../../store/authStore';
import type { UserLibraryItem, WatchStatus } from '../../types';

export function useLibrary(statusFilter: WatchStatus | 'all' = 'all') {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id ?? '';

  return useQuery({
    queryKey: queryKeys.library.byStatus(userId, statusFilter),
    queryFn: async (): Promise<UserLibraryItem[]> => {
      let query = supabase
        .from('user_library_items')
        .select(`
          id,
          status,
          added_at,
          updated_at,
          contents!inner (
            id,
            title_primary,
            poster_url,
            content_type,
            air_year
          )
        `)
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;

      // pin_count는 별도 조회 후 merge (또는 DB View 활용)
      const contentIds = (data ?? []).map((item) => (item.contents as { id: string }).id);
      const { data: pinCounts } = await supabase
        .from('timeline_pins')
        .select('content_id')
        .eq('user_id', userId)
        .in('content_id', contentIds);

      const pinCountMap: Record<string, number> = {};
      (pinCounts ?? []).forEach((p) => {
        pinCountMap[p.content_id] = (pinCountMap[p.content_id] ?? 0) + 1;
      });

      return (data ?? []).map((item) => {
        const content = item.contents as {
          id: string;
          title_primary: string;
          poster_url: string | null;
          content_type: string;
          air_year: number | null;
        };
        return {
          library_item_id: item.id,
          status: item.status as WatchStatus,
          added_at: item.added_at,
          updated_at: item.updated_at,
          content_id: content.id,
          title_primary: content.title_primary,
          poster_url: content.poster_url,
          content_type: content.content_type,
          air_year: content.air_year,
          pin_count: pinCountMap[content.id] ?? 0,
        };
      });
    },
    enabled: !!userId,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
```

### 8.4 `useSearchContent` — 콘텐츠 검색 (Edge Function 호출)

```typescript
// hooks/queries/useSearchContent.ts

import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { queryKeys } from '../../lib/queryKeys';
import type { ContentSearchResult } from '../../types';

type MediaTypeFilter = 'all' | 'anime' | 'drama' | 'movie';

interface SearchResponse {
  results: ContentSearchResult[];
  total: number;
  page: number;
  has_next: boolean;
  from_cache: boolean;
  partial: boolean;
}

export function useSearchContent(query: string, mediaType: MediaTypeFilter = 'all') {
  return useInfiniteQuery({
    queryKey: queryKeys.search.results(query, mediaType, 1),
    queryFn: async ({ pageParam = 1 }): Promise<SearchResponse> => {
      const { data, error } = await supabase.functions.invoke('search-content', {
        body: { query, media_type: mediaType, page: pageParam },
      });
      if (error) throw error;
      return data as SearchResponse;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.has_next ? lastPage.page + 1 : undefined,
    enabled: query.trim().length > 0,
    staleTime: 300_000,
    gcTime: 600_000,
  });
}
```

---

## 9. 에러/로딩/빈 상태 처리 패턴

### 9.1 화면별 스켈레톤 정의

```typescript
// components/common/LoadingSkeleton.tsx

// content-card: 라이브러리 목록 아이템 스켈레톤
// - 포스터 사각형 (60×80) + 텍스트 라인 2개 + 배지 사각형

// search-result: 검색 결과 아이템 스켈레톤
// - 포스터 사각형 (50×70) + 텍스트 라인 3개 + 출처 배지

// pin-item: 핀 목록 아이템 스켈레톤
// - 타임스탬프 라인 + 메모 라인 2개 + 태그 칩 2개

// episode-row: 에피소드 행 스켈레톤
// - 체크박스 + 에피소드 번호/제목 라인 + 런타임 라인
```

### 9.2 전체 처리 패턴 — 화면 레벨

```typescript
// 표준 패턴 (모든 데이터 조회 화면에서 사용)

const { data, isLoading, isError, refetch } = usePins({ contentId, episodeId: null });

if (isLoading) {
  return <LoadingSkeleton variant="pin-item" count={5} />;
}

if (isError) {
  return (
    <ErrorState
      message="핀 목록을 불러오지 못했습니다"
      onRetry={refetch}
      fullScreen
    />
  );
}

if (!data || data.length === 0) {
  return (
    <EmptyState
      title="아직 핀이 없어요"
      description="에피소드에서 첫 핀을 남겨보세요!"
      actionLabel="에피소드로 이동"
      onAction={() => router.push(`/content/${contentId}/episodes`)}
    />
  );
}

return (
  <PinTimelineList
    pins={data}
    isLoading={false}
    hasError={false}
    onRetry={refetch}
    spoilerRevealedIds={revealedIds}
    onPinPress={handlePinPress}
    onRevealSpoiler={handleRevealSpoiler}
  />
);
```

### 9.3 오프라인 상태 처리

```typescript
// TanStack Query의 networkMode 설정
// lib/queryClient.ts

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'offlineFirst', // 캐시 데이터 우선 반환 후 백그라운드 갱신
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
    },
    mutations: {
      networkMode: 'always', // 연결 상태에 관계없이 mutation 실행
      retry: 1,
    },
  },
});
// MVP: 오프라인 완전 지원은 Phase 2. 현재는 캐시된 데이터 표시 + 오류 토스트.
```

---

## 10. 영화 핀 처리 (episodeId = null)

### 10.1 PinComposer에서의 처리

```typescript
// app/pins/new.tsx
// search params: { contentId, episodeId? }

const { contentId, episodeId } = useLocalSearchParams<{
  contentId: string;
  episodeId?: string;
}>();

// episodeId가 없거나 "undefined" 문자열인 경우 null로 처리
const resolvedEpisodeId = episodeId && episodeId !== 'undefined' ? episodeId : null;

// episodeDurationSeconds도 episodeId가 있을 때만 조회
const { data: episode } = useQuery({
  queryKey: ['episode', resolvedEpisodeId],
  queryFn: () =>
    supabase
      .from('episodes')
      .select('duration_seconds')
      .eq('id', resolvedEpisodeId!)
      .single()
      .then(({ data }) => data),
  enabled: !!resolvedEpisodeId,
});

<PinComposer
  contentId={contentId}
  episodeId={resolvedEpisodeId}               // null이면 영화 핀
  episodeDurationSeconds={episode?.duration_seconds ?? null}
  mode="create"
  onSuccess={...}
  onCancel={...}
/>
// PinComposer 내부에서 episodeId가 null이면 에피소드 컨텍스트 표시 없음
```

### 10.2 usePins에서 영화 핀 조회

```typescript
// episodeId = null → content_id 기반 조회 (episode_id IS NULL 조건 포함)

if (episodeId === null) {
  query = query
    .eq('content_id', contentId)
    .is('episode_id', null);  // 영화 핀만
}
// 시리즈의 작품 전체 핀 조회(에피소드 구분 없이)는 episodeId를 undefined로 구분
```

### 10.3 영화 콘텐츠 UI 조건부 렌더링

```typescript
// app/content/[id]/index.tsx

const isMovie = content?.content_type === 'movie';

// 에피소드 버튼 미표시
{!isMovie && (
  <TouchableOpacity onPress={() => router.push(`/content/${contentId}/episodes`)}>
    <Text>에피소드 목록</Text>
  </TouchableOpacity>
)}

// 영화는 콘텐츠 상세에서 직접 핀 추가
{isMovie && (
  <TouchableOpacity
    onPress={() => router.push({ pathname: '/pins/new', params: { contentId } })}
  >
    <Text>핀 추가</Text>
  </TouchableOpacity>
)}
```

---

## 11. 성능 최적화 방침

### 11.1 FlashList vs FlatList 선택 기준

| 컴포넌트 | 사용 리스트 | estimatedItemSize | 이유 |
|----------|------------|-------------------|------|
| FlashList | 핀 목록 (PinTimelineList) | 120 | 핀이 20개+, 스크롤 성능 중요 |
| FlashList | 라이브러리 목록 | 88 | 100개+ 가능 |
| FlashList | 검색 결과 | 80 | 무한 스크롤 |
| FlashList | 에피소드 목록 | 64 | 200+ 에피소드 가능 |
| FlatList | 감정 선택 (EmotionSelector) | — | 10개, 수평 고정 크기 |
| FlatList | 태그 칩 수평 스크롤 | — | 소규모, 간단한 레이아웃 |

### 11.2 React.memo 적용 대상

```typescript
// FlashList/FlatList 아이템 컴포넌트: 필수
export const PinTimelineItem = React.memo<PinTimelineItemProps>(...);
export const ContentCard = React.memo<ContentCardProps>(...);
export const SearchResultItem = React.memo<SearchResultItemProps>(...);
export const TagChip = React.memo<TagChipProps>(...);
export const EpisodeRow = React.memo<EpisodeRowProps>(...);
```

### 11.3 useMemo / useCallback 적용 원칙

```typescript
// 이벤트 핸들러가 자식 컴포넌트에 전달될 때: useCallback
const handlePinPress = useCallback((pin: TimelinePin) => {
  router.push(`/pins/${pin.id}`);
}, [router]);

// 파생 데이터 (필터링, 정렬): useMemo
const filteredPins = useMemo(() => {
  if (selectedTagIds.length === 0) return pins;
  return pins.filter((pin) =>
    pin.tags.some((tag) => selectedTagIds.includes(tag.id))
  );
}, [pins, selectedTagIds]);
```

### 11.4 이미지 로딩

```typescript
// expo-image 사용 (FlatList/FlashList 아이템 내 포스터)
import { Image } from 'expo-image';

<Image
  source={{ uri: posterUrl ?? undefined }}
  placeholder={POSTER_BLURHASH}  // 블러해시 플레이스홀더
  contentFit="cover"
  transition={200}
  style={styles.poster}
  accessibilityLabel={`${title} 포스터`}
/>
```

### 11.5 폼 리렌더링 최소화

```typescript
// Controller를 필드별로 분리하여 전체 폼 watch 방지
// 나쁜 예: const formValues = watch();  — 모든 필드 변경마다 전체 리렌더
// 좋은 예:
<Controller
  control={control}
  name="memo"           // 해당 필드만 구독
  render={({ field }) => <TextInput {...field} />}
/>
```

---

## 12. 디자인 토큰 (MVP 최소 정의)

```typescript
// lib/designTokens.ts

export const tokens = {
  colors: {
    primary: '#5B4FF5',          // 포인트 컬러 (보라)
    background: '#FFFFFF',
    surface: '#F8F8FB',          // 카드 배경
    border: '#E5E5EA',
    textPrimary: '#1A1A1E',
    textSecondary: '#6E6E7A',
    textTertiary: '#AEAEB8',
    error: '#FF3B30',
    success: '#34C759',
    spoilerOverlay: '#2C2C2E',
  },
  spacing: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
  },
  fontSizes: {
    sm: 13,
    md: 15,
    lg: 17,
    xl: 22,
  },
  fontWeights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  radii: {
    sm: 8,
    md: 12,
    lg: 16,
    full: 9999,
  },
} as const;
```

**터치 타겟 원칙:** 모든 터치 가능한 요소는 `minHeight: 44`를 보장한다. 아이콘 버튼은 `hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}`를 추가한다.

---

## 13. 개발 우선순위 (P0~P3)

아래 표는 초기 계획이며 완료 체크리스트가 아니다. 현재 제공 범위는 `src/constants/features.ts`, 각 화면 분기 및 후속 기능 명세로 확인한다. 미사용 라우트·소셜 로그인·cursor 페이지네이션 등을 이 표만으로 구현 완료라 기록하지 않는다.

### P0 — 앱이 존재하기 위한 최소 조건

| 화면/컴포넌트 | 설명 |
|--------------|------|
| `app/(auth)/login.tsx` | 이메일 로그인/회원가입 |
| `app/(tabs)/index.tsx` | 라이브러리 목록 |
| `app/(tabs)/search.tsx` | 콘텐츠 검색 |
| `app/content/[id]/index.tsx` | 콘텐츠 상세 + 라이브러리 추가 |
| `app/content/[id]/episodes.tsx` | 에피소드 선택 |
| `app/pins/new.tsx` | 핀 생성 |
| `app/content/[id]/pins.tsx` | 핀 목록 |
| `TimecodeInput` | 타임코드 입력 |
| `PinComposer` (create mode) | 핀 생성 폼 |
| `PinTimelineList` + `PinTimelineItem` | 핀 목록 |
| `useCreatePin` | 핀 생성 mutation |
| `usePins` | 핀 목록 query |
| `useLibrary` | 라이브러리 query |
| `useSearchContent` | 검색 query |
| `authStore` (Zustand) | 세션 관리 |

### P1 — MVP 핵심 가치 구현에 필수

| 화면/컴포넌트 | 설명 |
|--------------|------|
| `app/pins/[id].tsx` | 핀 편집 |
| `app/(tabs)/profile.tsx` | My Page |
| `PinComposer` (edit mode) | 핀 편집 폼 |
| `EmotionSelector` | 감정 선택 |
| `TagInput` + `TagChip` | 태그 입력/표시 |
| `SpoilerToggle` + 블러 처리 | 스포일러 UI |
| `WatchStatusBadge` | 감상 상태 배지 |
| `SeasonSelector` + `EpisodeSelector` | 에피소드/시즌 선택 |
| `useUpdatePin`, `useDeletePin` | 핀 수정/삭제 |
| 에피소드 진행률 Optimistic Update | 체크박스 즉시 반영 |
| `revealedSpoilerPinIdsAtom` (Jotai) | 스포일러 해제 상태 |
| Apple/Google 소셜 로그인 | 인증 |

### P2 — MVP 품질을 높이는 기능

| 화면/컴포넌트 | 설명 |
|--------------|------|
| `app/tags/[tagId].tsx` | 태그별 핀 목록 |
| 라이브러리 정렬 옵션 | 추가일/이름/활동순 |
| 검색 최근 검색어 | 로컬 AsyncStorage 저장 |
| `LoadingSkeleton` 세분화 | 화면별 정확한 스켈레톤 |
| 태그 자동완성 (기존 태그 제안) | 태그 입력 UX 개선 |
| My Page 통계 상세화 | 감상 통계 카드 |

### P3 — 이후 Phase

| 기능 | 설명 |
|------|------|
| 진행바형 타임라인 | 에피소드 런타임 기반 시각화 |
| 태그 이름 수정/삭제 | 태그 관리 화면 |
| 핀 Export | CSV/PDF 내보내기 |
| 오프라인 모드 | 캐시 기반 완전 오프라인 지원 |
| Highlight Reel | 명장면 모음 (소셜 요소) |
| 다크 모드 | 테마 전환 |

---

## 부록: 미결정 사항 (FE 관련)

| 번호 | 사항 | 현재 방향 | 결정 필요 시점 |
|------|------|-----------|---------------|
| FE-TBD-001 | 타임스탬프 입력 중 실시간 콜론 자동 삽입 여부 | blur 시 자동 포맷 (입력 중 삽입 미수행) | TimecodeInput 구현 시 |
| FE-TBD-002 | 스포일러 블러 구현 방법 | expo-blur vs 단순 오버레이 | [선택 검토 필요] expo-blur 현재 Expo SDK 호환성 확인 필요 |
| FE-TBD-003 | 태그 구분자 스페이스 허용 여부 | Enter/쉼표만 허용 (스페이스 미허용) | TagInput 구현 시 |
| FE-TBD-004 | 검색 화면과 라이브러리 화면 탭 구조 (분리 vs 통합) | 현재 분리 (탭 2개) | 라우터 설계 시 |
| FE-TBD-005 | 핀 목록 페이지네이션 방식 | cursor 기반 (useInfiniteQuery) | 작품 단위 핀 목록 구현 시 |
| FE-TBD-006 | `expo-image` vs React Native Image | expo-image 사용 (blurhash 지원) | 이미지 컴포넌트 구현 시 |
| FE-TBD-007 | Bottom Tab FAB 위치 (핀 추가 FAB) | 핀 목록 화면 우하단 고정 | 탭 레이아웃 확정 시 |
| FE-TBD-008 | 에피소드 진행률 Optimistic Update 롤백 UX | 실패 시 토스트 + 체크 원복 | 에피소드 화면 구현 시 |

### 비공개 직접 등록 경로 (117)
`app/search.tsx` → `/library/manual/new`, 라이브러리 → `/library/manual` → `/library/manual/[id]`. `ManualContentScreens` → `useManualContents` → `services/manualContents` → 별도 `user_manual_contents`/invoker RPC를 사용한다. Query 키는 `manual-contents, owner, list|detail, id`이며 공개 `useContent`/LibraryListItem을 재사용하지 않는다. 계정별 화면 재마운트·세션 검사·RPC expected_owner 검사로 늦은 응답과 세션 교체를 구분한다. 직접 등록 상세의 새로고침은 로컬 vercel.json의 UUID 한정 rewrite를 사용하며 new 경로는 제외한다. 기존 검색·공개 작품·목록 복귀의 데이터 계약은 유지한다. [117 계약과 검증 범위](117_private_manual_content_registration_spec.md).

### 직접 등록 목록의 위치 복귀 (127)

`ManualContentScreens`의 실제 행 열기 → `useManualListReturn.captureOpen` → 메모리 `manualListReturnStore`에 owner/query/sourceEntry·detailEntry/visit·ID/상대 Y를 연결한다. root의 커밋된 경로 관찰과 popstate bridge가 같은 상세/원래 목록 entry의 왕복만 구분한다. hook은 현재 query를 먼저 적용하고 Query·FlashList 측정 준비 뒤107의 ID/이웃·offset 순수 helper로 bounded 복원한다. 사용자 입력/스크롤·재조회는 job을 취소하고 새 query/위치를 다음 검증된 visit의 기준으로 삼는다. 명시 목록·삭제 성공은 검증된 detail 출발이 있을 때만 back, 나머지는 기존 기본 목록이다. 새로고침·계정 전환에는 복원 권한이 없고 외부/영속 저장·API 쓰기/공용 핀 store 변경은 없다. [127 결과·미검증](127_manual_list_return_position_fixes_spec.md).

`useDeleteManualContent`의 성공 처리는 현재 계정 확인→정확한 owner list Query cancel/await→계정 재확인→기존 캐시의 확인된 owner/id 제거→기존 detail refetch:none/list invalidate 순서다. undefined는 새 Query/빈 캐시를 만들지 않고, 상세 Editor는 guard.leave가 실행될 때까지 유지한다. API/SQL·127 복원 hook/store는 변경하지 않는다. [128 실제 합성 DELETE/후속 실패 결과](128_manual_delete_return_cache_fixes_spec.md).

삭제 후 필터 결과0에서 검색을 해제할 때 데이터는 남았지만 셀이 나타나지 않는 경로는, useManualListReturn.onQueryChange의 empty→positive 조건에서만 FlashList의 공식 clearLayoutCacheOnUpdate를 다음 렌더 전에 호출한다. TextInput/목록을 remount하거나 강제 스크롤·추가 조회하지 않는다. 이 효과를 GET 기반의 모든 empty 전환으로 확대하지 않는다. [128 D-5·재현 결과](128_manual_delete_return_cache_fixes_spec.md).

### 공식 별칭·정확 제목 검색 (118)

`useContentSearch`의 query/filter/page 키 끝에 `verified-title-alias-v1`을 더해 이전 응답 계약과 분리한다. Edge는 `verifiedTitleAliasData` → `verifiedTitleAliases` → `verifiedTitleAliasResolution`/`verifiedTitleAliasLookup`으로 공개 ID를 보완한다. `app/search.tsx`는 기존 필터/등록 identity를 유지한 결과에 `prioritizeExactSearchTitles`를 적용한다. 표시 중인 requestQuery의 정확한 제목·확인 별칭 그룹이 먼저, 각 그룹 안에서는 선택한 날짜순이다. 늦은 검색 취소·주소 등록·개인 직접 등록은 기존 경로를 사용한다. [118](118_verified_title_alias_search_fixes_spec.md).
