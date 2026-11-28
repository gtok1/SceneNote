# 116. 제목 검색 누락의 제공처 주소 등록 경로 정정

작성일: 2026-11-27
기준: main `aef3c94`와 기존111~115 로컬19경로. 스포일러 점검은 별도 근거에 보존하고 사용자 최신 요청을 우선한다.
선행: [공통 UI 규칙](00_ui_style_rules.md), [검색 화면 기준](11_screen_implementation_spec.md), [모바일 사용성](19_mobile_usability_spec.md), [35 검색 누락](35_search_completeness_and_deploy_drift_spec.md), [55](55_korean_search_spacing_fallback_spec.md)·[56](56_korean_search_spacing_length_fixes_spec.md)·[62](62_anime_search_all_seasons_fixes_spec.md)·[66](66_korean_search_relaxed_words_fixes_spec.md)·[67](67_anilist_season_card_leak_fixes_spec.md), [69 메타데이터 캐시](69_persistent_public_metadata_cache_fixes_spec.md), [82 드라마 분류](82_search_drama_filter_fixes_spec.md), [87 제공처 병합](87_search_anime_duplicate_fixes_spec.md).

## 1. 문제 정의

공식 방영작이 존재하고 제공처에도 등록돼 있어도 한글 별칭·띄어쓰기·원제 차이로 작품 검색이 누락될 수 있다. 무관한 결과가 2개 나와도 사용자는 기대 작품을 등록할 다음 경로가 없다. 기존 `manual` source 값은 자유 입력 등록 UI가 있다는 뜻이 아니며 현재 클라이언트/서버 계약은 제공처 ID를 요구한다.

이번 범위는 특정 작품·한국어 별칭을 하드코딩하지 않고, 확인된 제공처 작품 주소를 기존 상세·등록·라이브러리 기록 경로에 연결하는 것이다. 미확인 제목/분류/방영일을 만들어 넣지 않는다.

## 2. 근본 원인과 실측 경계

현재 진입은 `app/(tabs)/search.tsx`→`app/search.tsx`→`useContentSearch`→`contentSearch.ts`→`search-content`다. 공백·구두점 변형은 있지만 한글→원제 연결은 TMDB의 한글명·원제·Animation 장르 증거에 의존한다. AniList에 없는 한글 synonym을 일반 규칙으로 만들어낼 수 없다. 공급자 선택의 기본 소스는 TMDB/AniList이며 Kitsu/TVmaze 자동 검색은 기존 환경 분기다. 실제 운영 설정은 조회하지 않았다.

AniList 검색은 `type: ANIME`이며 미방영/status/year 자체를 사전 배제하지 않는다. 필터 때문에 숨긴 결과는 기존 표시/해제 경로를 유지한다. 부분 공급자 오류는 병합·안내하며 같은 검색어 Enter/검색으로 재조회할 수 있다. 결과 개수만으로 정답을 판정하지 않는다. 짧은 제목의 양방향 포함이 fallback을 억제할 수 있는 코드 후보는 별도이며 실제 사용자 카드2개의 원문이 없어 이번 원인으로 단정하거나 정규화 계약을 바꾸지 않는다.

## 3. 공식 존재·공개 공급자·앱 검증을 분리한다

공개 API는 계정/키 없이 2026-11-27 16:04~16:07 UTC에 읽었다. 아래는 그때의 실제 응답이며 앱 계정/운영 검색 결과가 아니다.

| 대표 | 공식 존재 근거 | 공개 공급자 실측 | 앱 검증 |
| --- | --- | --- | --- |
| 탱크체어 | [제작사](https://www.ppi.co.jp/works/tank-chair/?l=j), [방송정보](https://www.tankchair-anime.com/onair.php): TV 애니 2026-10-04 시작. [한국어 배급](https://www.primevideo.com/-/ko/detail/0GK0BMN85HBF6Y7LZHOQBGXO6C)은 `TANK CHAIR-탱크체어-` | AniList ANIME209499·TVmaze94519·Kitsu50640에 색인. 영문/한자 원제 성공, 한글/카타카나 다수0. Kitsu ‘탱크 체어’는 무관한2018 special41851만 반환. 원작만화157808과 구분 | 합성 앱 320/390/1440 검색→주소→시즌1 등록→라이브러리 재조회→2화 저장→reload 복원 통과. 운영 미접속 |
| 100일의 거짓말 | [CJ ENM](https://tvn.tving.com/ko/featured-contents/100%EC%9D%BC%EC%9D%98-%EA%B1%B0%EC%A7%93%EB%A7%90/)의 드라마 | TVmaze90249는 영어/띄어쓴 한글 성공, 붙여쓴 한글0. 공식10/9·TVmaze10/10 날짜 차이는 출처별 유지 | 합성 0/부분/오류 검색 뒤 등록3건 및 별도 라이브러리 재조회→진도 저장/reload1건 통과. 실제 공급자 상세/운영 저장 미검증 |
| 마법기사 레이어스 신·구작 | [신작 제작사](https://e-h-pro.co.jp/kr/works/) 2026-10-07, [구작 제작사](https://www.tms-e.co.jp/alltitles/1990s/080101.html) 1994-10-17 | AniList 영문/원문은 구작435와 신작178868을 모두 반환. 한글0. 제목만으로 합치면 안 됨 | 합성 앱에서435/178868의 원래ID·연도를 보존하여2개로 등록. 실제 사용자 기록 미접근 |

TMDB 무키 조회는401이므로 색인 유무를 모른다. 처음 Kitsu406은 probe Accept 헤더 문제이며 JSON:API Accept로 정정한200 결과만 사용한다. `kiDnap GAME`/`波うららかに、めおと日和`는 [후지TV 공식](https://www.fujitv.co.jp/company/news/261003.html)에 존재하지만 공급자/앱 표본으로 확대하지 않았다. [うたおや 공식](https://www.ntv.co.jp/utaoya/articles/62117zy351tg5mu7h0jt.html)은1월 시작 발표 제목을 확인했으나 본문 추출이 제한돼 날짜·공급자 결과를 추정하지 않는다.

## 4. 설계 결정

### D-1. 제공처 주소는 ID 추출에만 쓴다

HTTPS exact AniList `/anime/ID[/slug]`, TMDB `/(tv|movie)/ID[-slug]`, TVmaze `/shows/ID[/slug]`만 허용한다. 표준443과 선택 slug/query/hash는 파싱하되 identity에는 제공처·양의 안전 정수 ID·TMDB namespace만 사용한다. 자격정보·비기본 포트·유사/외부 host·manga/person·추가 경로·경로 순회·제어문자는 거절한다. 입력 URL을 fetch하지 않는다.

### D-2. 응답 검증과 기존 서버 계약을 유지한다

기존 인증된 `get-content-detail`과 공개 메타데이터 Query를 사용한다. 응답 source/ID가 요청과 정확히 일치하며 유효한 제목/유형/메타데이터인 경우만 카드로 낸다. AniList는 ANIME 제한, TMDB movie/TV와 TVmaze 비영화 계약을 유지한다. DB fallback이 대표 제공처 identity를 돌려주면 임의로 연결하지 않고 실패·명시 재조회로 처리한다. 기존 add-to-library·중복·시즌/전체 의미와 RLS를 그대로 사용한다.

### D-3. 검색 결과 수와 별개의 명시적 복구 경로다

일반 제목 검색의0건/무관한2건/부분실패/오류에서도 주소 입력 진입을 제공한다. 일반 검색 필터를 바꾸지 않고 주소 확인 결과에 필터를 적용하지 않는다고 알린다. 상세 title·원제·연도·제공처와 응답의 실제 시즌을 사용한다. 단일 시즌은 해당 시즌으로, 복수 시즌은 작품 전체/실제 시즌 선택으로 기존 등록에 연결한다. 없는 시즌·연도·공개일을 만들지 않는다.

### D-4. 요청 수명·계정·중복·재시도를 보호한다

원래 검색어/계정 key로 초기화하고, 비활성/해제·주소 변경은 진행 중 조회 generation을 무효화한다. 같은 identity의 실패 후 사용자가 다시 확인할 때만 기존 forceRefresh 경로를 사용한다. 추가는 라이브러리 준비·온라인/현재 화면·기존 pending/등록 상태에 따른 잠금을 유지한다. 등록 요청은 명시 버튼에서만 한다. A 등록 응답 보류→B 전환에서 A의 늦은 성공이 B의 등록 표시를 잠그는 결함을 실제 재현했다. `searchAdditionScope`는 계정마다 새 객체를 발급하고 성공/오류/종료 callback을 현재 세대와 대조한다. 계정 변경 시 pending도 해제한다. 원래 A의 합성 요청은 A에만 저장되고 B는 별도 명시 요청으로 자신의 행을 등록하는 회귀를 통과했다.

### D-5. 부족한 형식 정보와 미등록 작품을 꾸미지 않는다

AniList 상세의 기존 응답은 MOVIE에도 content_type=anime이며 anime_format이 없을 수 있다. 실제 제공된 format만 보존하고 has_seasons로 MOVIE/TV를 만들어내거나 영화 필터를 바꾸지 않는다. 모든 제공처에 없는 작품의 자유 제목 등록은 현재 계약상 지원하지 않는다. 새 서버 검증·중복/소유권·공개 contents 범위 결정이 필요한 별도 과제다.

### D-6. 선택한 시즌을 상세 등록의 실제 입력에 보존한다 (후속 점검)

주소 확인 또는 검색 카드에서 선택해 상세 주소로 넘긴 시즌은 등록 요청의 `result.season_number`에 전달한다. `useAddToLibrary`와 서비스가 읽지 않는 별도 `seasonNumber` 속성에 두지 않는다. 전체 작품·영화는 기존 무시즌 입력을 유지한다. 이는17의 선택 시즌 등록 계약을 복구하는 범위이며 ID·캐시 키·기등록 판정·등록 정책을 바꾸지 않는다. 상세 응답의 작품 전체 메타데이터를 시즌 메타데이터로 추정해 덮지 않는다.

## 5. 기각한 대안

탱크체어 ID/번역 하드코딩, 일반 음역 추측, 만화/애니 구분 해제, TVmaze other를 드라마로 강제 분류, 제공처 자동검색 phase2 기본 활성화, 클라이언트 contents.insert, 제목만 같은 신구작 병합은 제외한다. 기존 alias/fallback 조건을 근거 없이 느슨하게 바꾸지 않는다.

## 6. 계약

`parseProviderContentReference(input): ProviderContentReference | null`, `providerContentLookupResult(reference, detail: unknown): SearchResult | null`은 네트워크/저장 없는 순수 함수다. 날짜·형식·등가 identity는 실제 응답만 보존하며 최상위 season_number는 생성하지 않는다. `ProviderContentLookup`은 검증된 결과와 제공된 시즌을 기존 검색 카드/등록 동작에 전달한다. 입력/결과를 새 영구 저장소나 URL에 저장하지 않는다.

## 7. 데이터 모델 / SQL

변경 없음. 기존 제공처 ID 상세→등록 API만 사용한다. 이번 실행의 서비스는 모두 별도 loopback 정적 서버·합성 인증/API이며 운영 DB/API/키·프로젝트 상태 조회·마이그레이션·유료 호출을 사용하지 않는다.

## 8. 화면 명세

검색 결과 머리글에 ‘작품 주소로 찾기’를 둔다. 펼치면 작품 주소 입력·주소 확인·오류 후 재확인, 주소에서 확인한 작품과 실제 시즌 선택을 제공한다. 기존 `SearchResultItem`의 상세/보고 싶음/완료 버튼을 재사용한다. 휴대폰에서 폼과 카드는 목록 안에서 스크롤되고 버튼/입력 높이는44 이상이다. 새 자동 등록·외부 브라우저 이동은 없다.

## 9. 엣지 케이스

0/2결과·부분/전체 오류, 한국어/원제/구두점·ID 주소, 만화/잘못된 URL·없는 ID, TMDB동번호TV/영화, 동명 신구작, 실제 연도/회차 없음, 조회/등록 실패와 같은주소 재시도, 중복 클릭·기등록 시즌/전체, 늦은 조회/등록·계정/검색어/비활성 전환을 표적 검사한다.

## 10. 테스트 표

모든 행을 실제 결과 또는 미실행 이유로 연결한다. 공개 공급자 실제조회와 로컬 합성 UI는 합산하지 않는다.

| ID | 범위 | 결과 |
| --- | --- | --- |
| T-1 | 순수 URL/identity/타입/metadata·신구ID | 신규15건 포함 선택43/43 통과. manga/외부주소/네임스페이스/부족한 날짜·형식 정보 보존 |
| T-2 | 320/390/1440 실제 검색→주소→등록→라이브러리→기록→reload | 합성 애니3건 통과. 각 최초 등록1회·선택 libraryItem/시즌에2화 PATCH1회·reload 추가쓰기0. 별도 한국 드라마390px1건도 동일 핵심 경로 통과 |
| T-3 | 0/무관한2/partial/error 노출·영화TV·애니/드라마/신구작/미방영 metadata | 고유20 UI 표본에 포함해 통과. 실제 제공처에 모두 미등록인 작품은 자유 등록 불가. AniList MOVIE 별도 UI는 미실행, 실제format 보존만 순수 검사 |
| T-4 | invalid/manga/없는ID·503명시재시도·변경/이탈/계정의 늦은 응답 | 각 합성 표본 통과. 잘못된 주소 요청0, 없는ID/identity 불일치 등록0, 동일ID retry에 force_refresh, 이전 조회 UI오염0 |
| T-5 | 기등록·중복클릭·추가 실패·계정 전환 중 등록 응답 | 중복클릭1요청·실패 후 명시 재시도 통과. A→B 늦은 등록의 UI오염은 수정 전 실패→scope 보완 후 통과. 실제 DB 유일성/RLS 재검증과 구분 |
| T-6 | 기존 등록/필터·타입/린트·격리 build·문서/접근성 guard·보존 diff | 선택43/43·타입/린트·격리 export 종료0, 기존 EpisodeProgressCard 경고1. 문서/접근성 guard33/33·QA 구문/lint·diff 종료0. 전체 앱 검사 미반복 |
| T-7 | 실제 iOS/Android·Safari/Firefox·OS 키보드/보조공학·운영 상세/등록 | 허용된 합성 headless 범위 밖으로 미실행. 공개 카탈로그 읽기와 운영 API/DB 검증을 혼동하지 않음 |
| T-8 | 기존 시즌/동명 구작이 있는 서재에서 주소·검색→선택 시즌 상세→등록→서재/새로고침 | 수정 전 시즌2가 작품 전체로 등록됨을 재현했다. 동일 수정 후보의 고유7동선(1+6)에서 정확한 작품 ID·media_type·season_number, 기존 행 보존·새 시즌 별도 행·가시 카드 재진입/reload를 확인했다. 전체/영화·이전 응답·실패 재시도와 실제 DB 미검증은13.1에 구분한다. |

## 11. 변경 파일 목록

`app/search.tsx`, `src/components/content/ProviderContentLookup.tsx`, `src/utils/providerContentLookup.ts`·`.test.ts`, `scripts/qa/providerLookupJourney.cjs`, 이 명세·docs/08·목차·최신 작업 기록이 범위다. 기존111~115 제품·QA·기록은 보존한다. 직접 의존 수정은 실제 재현된 `addResult`의 계정별 callback/pending 경계뿐이다. 제품3·순수 테스트1·새 QA1·문서4로 총9파일이다.

후속 T-8은 `app/content/[id].tsx`, 새 `scripts/qa/providerSeasonDetailJourney.cjs`, 본 명세·docs/08·목차·최신 작업 기록의6파일로 한정한다. 원래116 변경 범위와 이번 후속 변경을 합산하지 않는다. 실제 재현 전에는 제품을 수정하지 않는다.

## 12. 범위 밖

운영/원격/배포 상태·실사용 데이터/계정·키·클라이언트 직접 DB쓰기·새 manual source 정책·SQL/스키마·공급자 활성 설정·Git 인덱스/커밋/푸시/배포·사용자 Mac GUI/기존 서버 조작 금지. 이전 스포일러 점검 근거와 기존 변경을 삭제하거나 덮지 않는다.

## 13. 실제 결과·한계

확인한 제품3파일(검색 연결/계정 세대, 주소 UI, 순수 parser/identity)을 원본 로컬에 반영했다. 새 순수 테스트·QA와116/08/목차/최신 기록까지9파일이며 배포하지 않았다. 처음 이전 빌드의 실제 검색 표본은 무관한2개 카드 이후 주소 진입 버튼이 없어 실패했다. 신규 후보에서는 등록 요청까지 성공한 뒤 합성 시즌 제목이 실제 AniList의 null과 달라 목록 제목을 바꾼 준비 오류를 바로잡았다.

계정 A 등록의 응답이 B 전환 뒤 도착하면 B의 등록 표시를 잠그는 결함은 제품 문제로 구분해 수정했다. 그 최종 제품의19선택에서16건이 통과했고 나머지3건은 합성 PostgREST가 `limit=1`/maybeSingle 계약을 무시해 작품 상세 조회를 실패시킨 준비 오류였다. fixture에limit를 반영한 뒤 제품을 바꾸지 않고3건만 재실행해 통과했다. 별도 드라마의 라이브러리 재조회·기록/reload1건을 추가해 고유20동선을 확인했다. 단일20/20 실행이라고 쓰지 않는다. 등록/진도 쓰기는 모두 명시적 합성 UI 조작이며 운영 요청·비허용 외부 요청·fixture/페이지/수화 오류0이다.

공개 공급자 조회는 실제 무키 읽기이며 UI의 날짜·회차·계정·등록 응답은 별도 합성 fixture다. 공급자 존재 사실만으로 앱 검색·저장 성공을 추정하지 않는다. 실제 운영 검색의2개 카드 원문은 확보하지 않았으므로 그 출처/내부 원인을 단정하지 않는다. 주소 복구는 확인된 제공처 ID가 있을 때의 경로이며 한글 synonym 자체를 추가하지 않았다. 모든 공급자에 없는 작품은 등록할 수 없다. 자유 등록은 공유 contents에 사용자 입력을 공개할지/소유권·중복을 어떻게 관리할지 서버 정책이 필요하므로 별도 과제로 남긴다.

기존 AniList MOVIE 상세의 format 누락, 대표 제공처 identity를 돌려주는 DB fallback의 엄격 검증 실패는 지원 경계다. 실제 metadata 응답을 변조하거나 임의등가로 연결하지 않았다. Kitsu slug 주소·구형실제API응답·실기기/보조공학/실제DB·Edge 운영 배포는 미검증이다. 다음 우선 후보는 보류했던 후기 스위치 이름 및 핀 스위치 Space 키 동작을 해당 실제 근거에서 이어 확인하는 것이다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-searchcoverage116-y4lwrqke/evidence`. 보류한 스포일러 점검: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-spoiler-label116-4d_7vygc/evidence/PAUSED.md`.

### 13.1. 상세를 거친 선택 시즌 등록 후속 (2026-11-27)

기존116/118에서 카드 직접 등록·동명 작품·늦은 상세를 각각 검사한 근거는 재사용하고, 기존 서재가 있는 상태에서 시즌 상세를 거쳐 등록하는 누락 동선을 추가했다. 별도 명세나 등록 정책은 만들지 않았다.

390px의 실제 검색→작품 주소→합성 TMDB TV `993132`(2026)→시즌2 선택→`season=2` 상세→‘보고 싶음’에서 등록 요청에 시즌이 없고 새 행이NULL/작품 전체로 생성되는 결함을 확인했다. source/ID/media는 맞으며 기존 신작 시즌1과 동명 구작 `993131`(2010)의 행은 보존됐다. 첫 실행은 일반 서재 GET에 user_id 필터를 잘못 요구한 fixture 가정으로 종료 검사에 실패했다. 실제 서비스의 RLS 의존 조회와 맞게 합성 응답을 정정한 기준선1건은 관찰 통과·종료0이며 원자료를 분리했다. 이는 실제 RLS 검증이 아니다.

`app/content/[id].tsx`의 무시되던 sibling `seasonNumber`를 제거하고 선택 값을 `result.season_number`로 전달하는 한 줄만 수정했다. 작품 ID·서비스/훅·상세/서재 캐시 키·기등록 판단·기존 계정과 상태 계약은 그대로다. 이 한 줄을 역으로 적용하면 작업 전 파일과 바이트가 일치한다.

관련 순수 계약102건·최종 타입/린트·격리 export는 통과했다. 기존 EpisodeProgressCard:71 경고1은 유지했다. 순수 파일은 바뀌지 않아 같은102건은 반복하지 않았다. 후보는558소스와 원본이 일치하며 dotenv/Git/SQL 없이 합성 공개 설정만 넣은80파일 정적 빌드다. 운영 배포 산출물이 아니다.

T-8은 같은 후보의 **고유7동선(320px 1건+나머지6건)** 을 통과했고 이미 통과한 동선은 반복하지 않았다. 주소 선택320/390/1440px, 검색 시즌2 카드, 구작의 늦은 상세 뒤 신작 선택, 미등록 전체TV/영화,503 뒤 명시 재시도를 포함한다. 각 저장 뒤 같은 앱 서재의 가시 카드로 정확한 contentId/libraryItemId/season 상세를 열고 새로고침 후 같은 상태를 확인했다. 기존 동명 구작과 시즌1 행은 바이트대로 보존됐다. 같은 숫자 movie/tv·새 계정 전환은 이번 신규 UI 표본에 포함하지 않았다.

합성 등록 요청9회 중 성공8·의도5031이며 저장8행이다(전체TV/영화 동선만 서로 다른2행). 실패 재시도 동선 외에는 각 명시 등록1회이며 자동 재등록은 없었다. 그 밖 쓰기·비허용 외부·fixture/페이지/수화 오류0이다. 초기 후보 QA의 아이콘 포함 버튼 이름·제목/연도의 DOM 위치·공백 없이 이어지는Text와 기존 시즌의 기본 표시 가정은 실제 DOM/AX 확인 후 QA만 정정했다. 숨겨진 검색 화면은 선택하지 않았고 제품/동일 빌드는 추가 수정하지 않았다. 실패·진단·최종 실행 집계는 증거 파일에 분리한다.

기존116/118 전체·별칭/공급자 검색 실측·운영 DB/Auth/RLS·실기기/Safari/낭독기는 반복하거나 확인했다고 주장하지 않는다. Chrome DOM/키보드와 합성 HTTP 검증은 실제 기기나 공급자·DB 검증이 아니다. 임의 URL의 존재하지 않는 시즌까지 소속을 보증하는 새 정책은 이번 범위 밖이다. 원본 기존 변경·Git 인덱스·기존 서버·Mac GUI를 보존했으며 커밋·푸시·배포·운영 접근은 하지 않았다.

실행·버전·요청/행·해시와 실패/교정 원자료: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-provider-season-nhno55uy/evidence`. 임시 경로는 영구 보존물이 아니다.

## 14. Codex 실행 지시

# ROLE & GOAL
공식 존재/제공처 색인/앱 검색을 구분하고, 확인된 제공처 주소를 기존 등록·기록 흐름에 연결한다. 4장 결정을 유지한다.

# READ FIRST
AGENTS.md, 공통 UI 규칙·모바일 사용성의 입력/초점/44px, 이 문서와17/35/55/56/62/66/67/69/82/87 관련 계약, 실제 검색/등록 진입점 및 scenenote-verify를 읽는다.

# STEP 1 — 보존·증거
HEAD·dirty·인덱스·하위 지침을 확인하고 해시를 기록한다. 공개 무키/무계정 공급자 조회만 허용하고403/401/오류를 미등록으로 오판하지 않는다. 운영 상태/DB를 조회하지 않는다.

# STEP 2 — 최소 구현
11장 범위에서 URL/identity를 검증하고 기존 상세 Query·카드·등록/중복/시즌 계약에 연결한다. 임의 metadata/카테고리·별칭·활성 소스 정책을 추가하지 않는다. 계정·검색어·비활성·늦은 응답을 구분한다.

# STEP 3 — 실제 진입점 표적 검사
10장 전 행을 실제 결과/미실행에 연결한다. 합성 headless에서 정상·실패·재시도·중복·최초 등록 후 다시 찾기/기록 복원을 검사하고 공개 실측과 구분한다. 환경변수는 합성 공개 설정만 격리 export에 넣는다. 이전25/4동선과 전체 앱 검사를 근거 없이 반복하지 않는다.

# STEP 4 — 상세 시즌 전달 후속
T-8은 같은 소스의 기존 export에서 실제 잘못된 요청/행을 먼저 확인한 뒤 D-6의 입력 전달만 수정한다. 새 QA는 별도 loopback port0과 합성 API를 쓰고, 허용한 명시 등록 POST 외의 쓰기는 차단한다. 이전116/118 표본 전체를 다시 돌리거나 기존 QA·서비스·SQL을 고치지 않는다. 늦은 응답·기존 서재·동명 ID와 전체/영화·실패 재시도의 실제 결과 및 미실행을 구분한다.

# 검증 명령
```sh
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/providerContentLookup.test.ts src/utils/searchResultActions.test.ts src/utils/searchResultVisibility.test.ts src/utils/mergeSearchResults.test.ts --only test typecheck lint
# SCENENOTE_UI_WEB_ROOT/SCENENOTE_UI_ARTIFACTS/SCENENOTE_PLAYWRIGHT_MODULE/
# SCENENOTE_CHROMIUM_EXECUTABLE은 격리 합성 환경으로 지정한다.
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/providerLookupJourney.cjs
# 후속 T-8은 준비된 합성 export에 SCENENOTE_PROVIDER_SEASON_MODE=baseline 또는 candidate를 명시한다.
/opt/homebrew/opt/node@24/bin/node --test scripts/qa/providerSeasonDetailJourney.cjs
python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests scripts/a11yRoleLabelGuard.test.ts scripts/a11yAriaStateGuard.test.ts scripts/docsMaintenanceGuard.test.ts --only test
git diff --check
```

# STEP 4 — 마감
목차·docs/08·최신 기록에 실제 범위·통과/실패·남은 미등록 한계·스포일러 보류 위치·다음 후보를 남긴다. 원본/인덱스/기존 서버 보존과 자기 임시 서비스 정리 후 보고한다.

# DEFINITION OF DONE
공식 존재와 공급자·앱 결과를 구분하고, 지원되는 제공처 주소의 확인→기존 등록→라이브러리 재조회/기록을 실제 합성 진입점에서 증명한다. 미지원/미검증은 숨기지 않고 자유 입력 등록 완료로 과장하지 않는다. 제품·테스트·문서 범위와 검사 명령/건수/한계를 보고한다.
