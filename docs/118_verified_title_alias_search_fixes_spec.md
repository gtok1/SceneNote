# 118. 공식 별칭과 정확한 제공처 ID로 검색 누락 보완

작성일: 2026-11-27 · 기준: main aef3c942 및 기존 로컬 111~117 변경 보존

READ FIRST: [공통 UI](00_ui_style_rules.md), [모바일 입력](19_mobile_usability_spec.md), [검색 띄어쓰기](56_korean_search_spacing_length_fixes_spec.md), [단어 완화](66_korean_search_relaxed_words_fixes_spec.md), [드라마 분류](82_search_drama_filter_fixes_spec.md), [애니 병합](87_search_anime_duplicate_fixes_spec.md), [주소 등록](116_search_provider_lookup_fixes_spec.md), [비공개 등록](117_private_manual_content_registration_spec.md).

## 1. 문제 정의

제공처에 애니가 등록돼 있어도 공식 한국어명이 검색 색인에 없으면 찾지 못한다. 무관한 결과가 2개 있으면 0건 전용 보완으로는 해결되지 않는다. 제공처 주소를 모르는 사용자는 정상 검색과 별개로 직접 등록해야 했다.

## 2. 근본 원인

AniList의 `title`·`synonyms`를 검색/일치 근거로 쓰지만 해당 작품에 한국어 별칭이 없으면 글자·띄어쓰기 보정만으로 영어/원제를 만들 수 없다. 기존 한국어→원제 보정도 TMDB 검색 결과에 의존한다. `content_titles`는 등록 전 신규 검색 경로에서 읽거나 채우지 않는다. 기존 결과 정렬은 날짜만 보므로 정확한 제목보다 무관한 2028년 카드가 먼저 나올 수 있다.

공개 실측의 작품 존재, 제공처 색인, 앱 운영 결과는 구분한다. 운영 검색·키·DB는 조회하지 않았다.

## 3. 재현 시나리오

1. 합성 제공처에서 `탱크체어`를 검색한다. 기존 핸들러는 무관한 카드 2개를 반환하고 애니 209499는 없다.
2. 같은 공식 별칭/ID를 보완한 핸들러는 실제 ANIME/TV·2026·제목이 맞는 209499를 추가한다.
3. 실제 검색 화면에서 해당 카드가 무관한 2028년 작품보다 먼저 보이고, 선택한 제공처/ID로 등록된다.
4. 기존 검색 캐시를 복사한 상태, 별칭의 띄어쓰기·구두점 변경, 조회 실패·재시도와 늦은 이전 검색 응답도 확인한다.

## 4. 설계 결정

### D-1. 공통 정규화와 검증된 공개 데이터만 사용

기존 `compactSearchText`의 NFKC·대소문자·공백·구두점 정규화를 재사용해 **정확한 별칭**만 찾는다. 임의 번역·음역·부분 문자열로 ID를 추정하지 않는다. 작품 문자열의 if/switch 대신 출처·검증일·매체·연도·제공처 제목·ID가 있는 공개 배열로 관리한다. 신뢰 자료를 추가하기 전에는 모르는 제목을 확장하지 않는다.

### D-2. 누락된 정확한 ID만 보완

1페이지의 활성 제공처만 대상으로 최대 2개 identity를 확인한다. primary가 이미 해당 source/ID와 실제 제목·연도·TV 형식을 증명하면 추가 조회 0회다. 아니면 해당 ID를 한 번 직접 조회하고 같은 증거를 검증한다. 무관한 primary 카드가 있어도 누락 판정은 달라지지 않는다. AniList는 `Media(id, type: ANIME)`이며 만화 157808·영화·다른 ID/연도/제목은 차단한다. TVmaze는 실제 Scripted 형식을 요구하고 기존 분류·국가·장르를 추정하지 않는다.

### D-3. 공개 검색 캐시와 실패 경계

기존 query 캐시 바깥에서 보완해 옛 한국어 0건/무관 결과 캐시가 있어도 동작한다. 별도 키는 매체·ID·제목·별칭·출처·검증일 전부의 fingerprint를 포함한다. 검증된 공개 SearchResult만 1시간 보관하며 빈 값·오류·모순 응답은 저장하지 않는다. cache read/write는 최대 500ms, upstream은 기존 요청 deadline 안 최대 5초다. 알 수 없는 캐시 필드·개인 기록은 거절한다.

공급자별 보완 실패는 일반 페이지가 성공했더라도 `failedSources/partial`에 반영한다. 성공한 primary는 버리지 않는다. `cached`에도 실제 추가 lookup을 반영한다. client 검색 키에는 새 응답 계약 버전을 붙이고 기존 query/filter/page 구분과 명시 새로고침을 유지한다. 기존 서버 `SEARCH_CACHE_VERSION`과 일반 캐시 키는 보존한다.

### D-4. 표시·필터·정확한 등록 보존

확인한 별칭은 해당 ID의 `match_titles`에만 보완한다. provider 표시 제목·canonical ID·시즌을 덮지 않는다. 82의 분류/국가·장르 필터와 87의 방영 단위 병합을 그대로 통과한다. 동명 구작/신작은 다른 ID·연도로 보존한다. 같은 제목이라는 이유로 병합하지 않는다.

일반 키워드 검색은 제목/확인된 별칭의 **정확 일치 그룹 우선**, 각 그룹 안에서 사용자가 선택한 날짜 정렬을 유지한다. 화면 안내도 이를 설명한다. 비일치끼리의 순서, 사용자 필터, 숨긴 결과는 유지한다. 주소 등록·117의 비공개 직접 등록과 계정별 저장 보호는 보존한다.

### D-5. 선행 결정과 관계

55/56/66의 기존 질의·fallback·매칭을 약화하지 않는다. 66의 ‘이미 등록된 DB 별칭만으로 신규 검색 해결’ 기각은 유지한다. 사용자 승인에 따라 별도 공개 검증 데이터로 보완한다. D-4는 이번 검색 정확도 요청에 한해 기존 날짜만의 결과 순서를 후속 정정한다. 117 private 데이터는 이 배열이나 공용 캐시에 넣지 않는다. Phase2 제공처 활성 정책은 변경하지 않는다.

## 5. 기각한 대안

| 대안 | 이유 |
|---|---|
| 모든 한글을 기계 번역/음역 | 확인되지 않은 제목과 다른 작품을 합칠 위험 |
| 탱크체어 문자열 전용 분기 | 신작·다른 장르·공식 별칭 갱신에 재사용할 수 없음 |
| 한국어 검색 성공으로 가정한 고정 카드 | 실제 ID/매체/연도/제목·최신 제공처 응답 검증이 없음 |
| 모든 소스에 번역 질의 반복 | 호출 수·지연 증가, 비활성 소스 정책 우회 |
| 기존 표제·필터·공개 DB 구조 완화 | 잘못된 분류·등록·타 계정 데이터 노출을 유발 |

## 6. 타입·판정 계약

`VerifiedTitleAlias={source,externalId,media:anime-tv|drama-tv,year,providerTitles,aliases,evidence,verifiedAt}`.

정확 compact 별칭 → 활성 소스/1페이지/최대 2개 → primary identity 검증 → 유효 cache → 실제 ID 조회/검증 → match_titles 추가 → 기존 병합·필터 → 정확 제목 그룹과 날짜 정렬. 알려지지 않은 별칭은 기존 검색을 그대로 사용한다. 조회가 실패해도 미등록이라고 확정하지 않는다.

## 7. 데이터 모델 / SQL

스키마·migration 변경 없음. 기존 service-role 전용 `external_search_cache`의 분리된 양성 검색 namespace만 사용한다. 콘텐츠/시즌/회차·사용자 라이브러리에 검색 결과를 저장하지 않는다. 실제 환경에는 적용하지 않았다.

## 8. 공개 근거·화면

| 검증 데이터 | 확인한 범위와 경계 |
|---|---|
| 탱크체어 → AniList 209499 | [Prime 한국어](https://www.primevideo.com/-/ko/detail/0GK0BMN85HBF6Y7LZHOQBGXO6C), [PPI](https://www.ppi.co.jp/works/tank-chair/?l=j), [애니 ID](https://anilist.co/anime/209499). ANIME/TV와 원작 만화 157808 분리 |
| 마법기사 레이어스 2026 → 178868 | [제작사 한국어](https://e-h-pro.co.jp/kr/works/), [신작 ID](https://anilist.co/anime/178868). 이 한국어 근거를 1994년판에 전이하지 않음 |
| 레이어스 1994 → 435 | [TMS](https://www.tms-e.co.jp/alltitles/1990s/080101.html), [구작 ID](https://anilist.co/anime/435). 확인된 영문/원제만 사용 |
| 100일의 거짓말 → TVmaze 90249 | [CJ ENM](https://tvn.tving.com/ko/featured-contents/100%EC%9D%BC%EC%9D%98-%EA%B1%B0%EC%A7%93%EB%A7%90/), [제공처](https://api.tvmaze.com/shows/90249). Phase2 활성일 때만 보완 |
| kiDnap GAME → TVmaze 93090 | [Fuji](https://www.fujitv.co.jp/company/news/261003.html), [제공처](https://www.tvmaze.com/shows/93090/kidnap-game). 원제/영문만, 한국어명은 미확인·생성하지 않음 |

`波うららかに、めおと日和`는 공식 존재와 한국어 별칭 미확인을 구분하며 이번 검증 데이터에는 넣지 않았다. 신규 공개 공식 페이지/무키 API 9건은 HTTP 200, 기존 R116 검색 실측 3개는 재사용했다. 실제 운영 검색과 동일한 결과라고 주장하지 않는다.

화면 변경은 검색 결과 우선순위와 안내 한 줄이다. 기존 44px 조작부·등록·주소/직접 입력 UI는 유지한다. 정렬은 표시 중인 `requestQuery`에만 연결하고 다른 검색의 응답이나 상태를 재사용하지 않는다.

## 9. 엣지 케이스

무관한 일부 결과, 옛 빈 캐시, 공급자 부분 실패, timeout/abort, 잘못된 매체·ID·연도·제목, 알 수 없는 캐시 필드, 동명 신구작, 비활성 소스, 2페이지, alias 변경, 영어/원제 성공 시 추가 호출 0, 취소된 이전 검색과 등록 요청을 구분한다. 모든 소스에 없거나 공식 별칭을 모르는 작품은 116/117 경로를 유지한다.

## 10. 테스트 표

| ID | 입력 | 수용 기준·확인 방법 |
|---|---|---|
| T-1 | 탱크체어·탱크 체어·Tank Chair·원제 | 정확 ANIME/TV209499, 무관 결과가 있어도 보완, 표적 pure/실제 handler VM/UI |
| T-2 | 무관한 2028년 카드와 정확 2026년 카드 | 정확 일치가 앞, 다른 그룹 및 각 그룹 날짜순 보존, UI 4폭 |
| T-3 | 이전 원문 cache를 새 handler에 복사·따뜻한 반복 | ID lookup1로 보정 후 전체 제공처0, key fingerprint 변경·양성만 cache |
| T-4 | 영어/원제가 primary에서 이미 성공 | 추가 ID lookup0, 표시 metadata 변경0 |
| T-5 | Manga157808/movie/다른ID·연도·제목·불명 cache필드 | 새 결과/alias/음성 cache 없음, primary 보존, 실제 handler·pure |
| T-6 | 503/404/GraphQL 오류·취소·budget·cache 장애 | 실패/없음 구분, partial·cached 정확, 명시 재시도 회복, 실제 handler·transport·resolution |
| T-7 | 동명 435/178868·드라마 90249/93090 | ID별 보존·등록, 국적/한국어 추정0, phase2 off 추가조회0/on 조건부 경로 |
| T-8 | 국가/유형/장르 필터·등록 identity | 82·87 유지, 조건 밖 결과는 기존 숨김, 실제 handler·기존 회귀 |
| T-9 | 이전 검색 응답 지연 | 새 검색 결과에 늦은 이전 ID가 나타나지 않음, headless |
| T-10 | 정확 카드 → 등록·주소/비공개 등록 | 정확 source/ID1회 쓰기, 116/117 진입·취소 보존, headless |
| T-11 | 코드·Edge·문서 검사 | 선택 pure·전체 npm test·typecheck/lint·격리 export·가능한 Deno check, 범위별 결과 기록 |

## 11. 영향 범위

`search-content/index.ts`에 별도 보완 stage/cache를 연결한다. `verifiedTitleAliasData/verifiedTitleAliases/verifiedTitleAliasLookup/verifiedTitleAliasResolution`과 관련 pure 테스트, `src/utils/searchExactTitleMatches`와 테스트, `src/lib/query.ts`, `app/search.tsx`를 변경한다. 실제 handler VM harness·handler QA·headless QA는 `scripts/qa/verifiedAliasSearch*.cjs`다. 관련 04/08·목차·작업 기록만 연결한다. 기존 사용자 변경과 116/117 바이트는 승인된 검색 파일의 추가 변경 외 보존한다.

## 12. 실행·금지

합성 계정·공개 metadata fixture·격리 VM/headless·loopback 임시 포트만 사용한다. 사용자 Mac GUI/캡처·8081/기존 프로세스·운영 데이터/API·원격/배포 상태·Git 인덱스/커밋/푸시/배포·운영 migration은 금지한다. 공개 공식 카탈로그 조회와 합성 provider 호출 수를 구분한다.

## 13. 결과·미검증

핸들러 고유26시나리오를 확인했다(최초25선택23통과, fixture/기대 계약 정정 후 해당2개와 baseline 비교1개 통과). 합성 동일 제공처 기준 old cold 호출24→new cold16, 옛 cache 복사 시 정확ID 보완1회·다음 같은 검색 warm0회였다. 실제 서비스 시간/호출 절감률은 측정하지 않았다.

최초 화면 검증은 고유12동선이었다(최초11통과, 인물 검색 fixture의 필수 people 배열 누락을 정정하고 실패1건만 재검증). 320/390/768/1440 CSS px의 정확 카드 우선·등록, 영어/원제·동명·부분 장애·MANGA 차단·늦은 응답, 주소/개인 등록 진입·취소가 통과했다. 기본 소스 정책11건은 TVmaze/Kitsu 호출0, 합성 Phase2 활성1건에서 KR90249·JP93090을 각각 기존 other 분류로 등록했다. 이 최초 검증의 등록 요청은 총6회, 외부 브라우저 요청·fixture/페이지/provider 예외0이다. 아래13.1에서 누락된 연결3건만 추가해 화면 고유15동선이 됐으며, 단일15/15 또는26/26 실행으로 과장하지 않는다.

표적 회귀257건, 전체 npm test2,241건·typecheck·lint(기존 EpisodeProgressCard 경고1)·격리 합성 export 통과. 공식 임시 Deno2.5.6/TS5.9.2로 새 handler의 기본 check와 기존 deno.lock(Supabase2.112.3) frozen check 모두 종료0이며 lock 바이트는 보존했다. 호스트 Deno 설치·설정 변경 없이 임시 binary/cache만 사용했다. T-1~T-11의 구체적인 명령·단계별 증거는 작업 기록118절과 증거 폴더를 따른다.

VM은 실제 소스 handler/adapters를 실행하지만 인증·캐시·제공처는 합성이다. Supabase Auth/JWT/PostgREST/RLS·실제 Edge 배포/runtime·운영 검색·실기기·Safari/OS 키보드는 검증하지 않았다. 공식 데이터에 없는 한국어 번역/음역은 계속 기존 검색 또는 직접 등록이 필요하다. TVmaze 비활성 환경은 해당 보완을 사용하지 않는다.

### 13.1. 다섯 등록 분기의 마지막 통합 확인 (2026-11-27)

공개 카탈로그의 공식명·ID는 8장과 기존 공개 실측을 재사용했다. 이번 추가 실행에서는 같은118 제품의 격리 정적 빌드·실제 소스 handler VM·합성 API만 사용했으며, 실제 계정·DB·원격 제공처·운영/배포 상태에 접근하지 않았다. 표의 통과는 **로컬 모의 사용 동선**을 뜻한다.

| 분기·공식명 | 입력·공개 제공처 ID | 로컬 제품에서 확인한 등록 경로·결과 | 지원 조건·아직 보장하지 않는 입력·우회 |
|---|---|---|---|
| 탱크체어 — `TANK CHAIR-탱크체어-` / AniList 표제 `TANK CHAIR` | `탱크체어`, `탱크 체어` → AniList **209499**, ANIME/TV·2026. `TankChair`·`TANK CHAIR-戦車椅子-`도 기존118 확인 | **I-1 신규,390px:** 정확한 한글 결과→등록1회→라이브러리 해당 카드→직접 입력2화 PATCH1회→새로고침2 복원. 시즌은NULL, 시즌/회차 행 쓰기0 | 만화157808은 제외. 이 추가 검증은 **시즌·총회차 미확정 시 수동 시청 위치**이며 실제 episode ID 체크가 아니다. 미확인 번역·음역/카타카나는 자동 보완을 보장하지 않으며 주소 조회 또는 직접 등록 가능 |
| 한국 드라마 — `100일의 거짓말` / `100 Days of Deception` | `100일의거짓말` → TVmaze **90249** | **R-2 기존118 재사용,390px:** 합성 Phase2 활성 환경에서 정확한 카드→등록1회, 기존 other 분류 보존 | Phase2 비활성이면 TVmaze 별칭 보완·호출0. TMDB의 실제 운영 검색 성공 여부는 미확인. 미발견 시 TVmaze90249 주소로 찾기(116) 또는 비공개 직접 등록(117) |
| 일본 드라마 — `kiDnap GAME` | `kiDnap GAME` → TVmaze **93090** | **R-3 기존118 재사용,390px:** 같은 합성 Phase2 활성 동선에서 정확 ID 등록1회, 기존 other 분류 보존 | 공식 한국어명·음역 별칭은 미확인이라 생성하지 않았다. 원제/영문 또는 TVmaze93090 주소·비공개 직접 등록 사용. Phase2 조건과 실제 운영 플래그는 별개이며 조회하지 않음 |
| 동명 신구작 — `Magic Knight Rayearth` | `Magic Knight Rayearth` → AniList **435(1994)** / **178868(2026)** | **I-4 신규,1440px:** 두 작품 각각 등록1회→서로 다른 library/content UUID·1994/2026의 별도2행→라이브러리 새로고침 재조회 | 한국어 `마법기사 레이어스`의 검증 별칭은2026년판에만 적용. 구작에 임의 전이하지 않으며 구작은 영문/원제 또는 AniList435 주소 사용. 같은 제목으로 합치지 않음 |
| 제공처 없는 신작 — 공식명이 없는 **합성 사용자 입력 작품** | `아직 제공처에 없는 합성 드라마`, 구분 `2027년판 합성`; 외부ID 없음, 내부UUID만 사용 | **I-5 신규,390px:** 실제 handler의 활성 소스 전부0건→직접 등록→드라마·제목·구분 입력→private RPC1회→보는 중·누적2회차 PATCH1회→새로고침·라이브러리의 직접 등록 작품 검색→같은2 복원. 일반 add-to-library0 | 공용 제공처 검색에 새 작품을 올리는 기능이 아니다. **라이브러리→직접 등록 작품**에서 다시 찾는다. 외부ID·시즌·실제회차는 만들지 않음. 실환경의117 migration 적용 여부는 별도 확인 필요(이번 조회·적용 없음) |

검증 범위와 재사용 근거:

- I-1/I-4/I-5만 새로 실행해 **3/3 통과, 종료0**. 기존12건·전체 앱 테스트·제품 빌드는 반복하지 않았다. 제품 수정0이며 후보의 웹80파일·Edge entry/설정·관련8소스 해시는 실행 전후 불변·원본과 일치한다.
- R-2/R-3은 `explicit synthetic phase two registers Korean and Japanese drama identities without relabeling`의 기존 성공 증거다. 한국·일본 드라마의 회차 저장·새로고침까지 이번에 확인했다고 주장하지 않는다.
- I-1은 사용자 직접 입력한 `manual_watched_episode_number=2`, `manual_watched_season_number=NULL`을 검증했다. I-5의 `watched_episode_count=2`는 별도 비공개 모델의 **누적 수**이며 실제 마지막 시즌/회차와 같은 의미가 아니다.
- 사용자별 private SQL 권한/RLS는 변경하지 않았으며117의 PGlite PG17/18 각34건 근거를 재사용했다. 이번 UI mock은 RLS·실제 Supabase 저장 증명이 아니다. 제작국·장르 증거가 부족하거나 사용자가 필터로 제외하면 기존 숨김 정책을 유지한다.
- 새 통합 실행의 외부 브라우저 요청·fixture/예상 밖 provider 오류0. 운영 적용 여부, Supabase 실제 계정/저장, 실기기·Safari/OS 키보드는 계속 미검증이다.

재현 파일은 `scripts/qa/verifiedAliasSearchJourney.cjs`의 `integrated ...` 세 케이스다. `--test-name-pattern='118 integrated'`로 선택한다. 새 증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-search-alias118-evralkv6/evidence/integrated-five-branches/{command.json,node-test.log,summary.json,verified-alias118-report.json,source-sha256.json,dist-sha256.json}`. 재사용 증거: 같은 evidence의 `ui-first/verified-alias118-report.json`, `ui-summary.json` 및8장의 공개 카탈로그 근거.

## 14. Codex 실행 지시

READ FIRST: AGENTS.md, docs/00_ui_style_rules.md, 본문 D-1~D-5와116/117. 기존 작업 트리·인덱스·서버를 확인하고 `scenenote-verify` 적용.

1. 현재 구현·공개 근거·결과부터 읽고 중복 구현하지 않는다. 공식 출처/ID/매체를 검증하지 않은 별칭은 추가하지 않는다.
2. 기존 primary/fallback·source 활성·82/87·116/117을 보존한다. private 입력을 공용 데이터/캐시에 넣지 않는다.
3. T-1~T-11을 자동/수동 결과 또는 미실행 사유에 대응시킨다. 실제 소스 handler VM은 `node --test scripts/qa/verifiedAliasSearchHandler.cjs`, UI는 합성 `SCENENOTE_UI_WEB_ROOT`·별도 artefacts·설치 Playwright/Chromium으로 `node --test scripts/qa/verifiedAliasSearchJourney.cjs`를 실행한다.
4. 변경 관련 표적 검사부터 하고 완료 검사·격리 build/Edge check를 필요한 범위만 실행한다. GUI·원격/운영·커밋/푸시/배포는 하지 않는다.
5. 사용자 영향, 실제 파일·테스트 수, 공개 실측/합성/미검증, 추가 호출 수와 배포 전 필요한 별도 적용을 한국어로 보고한다.
