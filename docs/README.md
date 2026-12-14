# SceneNote 문서 안내

문서는 **요구사항**, **코드 현황**, **당시 작업·검증 기록**을 구분해서 읽는다. 파일 존재나 체크리스트만으로 구현·배포 완료를 판단하지 않는다. 최초 실행은 [루트 README](../README.md), 공통 작업 규칙은 [AGENTS.md](../AGENTS.md)가 기준이다.

## 목적에 따라 시작하기

| 목적 | 읽을 문서 | 다음으로 확인할 근거 |
|------|-----------|--------------------|
| 다음 작업 고르기·챕터 진행 | [00 작업 방향 가이드](00_work_chapters.md) | 진행 중 챕터의 종료 조건·계획 명세·백로그. 범위 밖 요청과 새로 찾은 문제는 발견 목록·백로그로 |
| 프로젝트 파악·실행 | [README](../README.md), [04 아키텍처](04_architecture.md) | `package.json`, `app/_layout.tsx`, `src/providers/AppProviders.tsx` |
| 화면·기능 수정 | [11 화면 기준](11_screen_implementation_spec.md), 아래 해당 기능 명세, [08 프론트엔드](08_frontend_architecture.md) | 명세의 D-N·테스트 표와 해당 라우트/훅/서비스 |
| 결함 수정 | 해당 후속 fixes 명세, [변경 종류별 검증](../README.md#변경-종류별-검증) | 재현 경로, 기존 순수 함수 테스트, 캐시·공통 모듈 사용처 |
| DB·외부 API 수정 | [05 ERD/RLS](05_erd_rls.md), [07 Edge Functions](07_edge_functions.md), [04 현황](04_architecture.md) | `supabase/migrations/`, `supabase/functions/`, `src/types/database.ts` |
| 작업 재개·출시 판단 | [development_next_steps](development_next_steps.md) | 마지막 실제 검증의 날짜·리비전·플랫폼·미실행 사유 |
| 새 명세·작업 지시 작성 | [00 작성 패턴](00_codex_doc_pattern.md) | 14장 실행 지시를 포함한 명세 파일과 응답 본문의 짧은 프롬프트. 아래 표에 링크와 적용 조건 등록 |
| 화면·컴포넌트·UI 명세 | [00 UI 스타일 규칙](00_ui_style_rules.md) (웹·앱 공통, AI 작업용) | 토큰·레이아웃 함수·`Alert` 금지·검증 절차·완료 체크리스트 |

## 요구사항과 설계 문서

설계 결정은 코드와 다르다고 임의로 삭제하지 않는다. 같은 기능에 후속 명세가 있으면 그 문서가 명시적으로 수정한 항목을 적용하고 기존 나머지 계약은 유지한다. 해결 근거가 없는 충돌은 [다음 작업](development_next_steps.md)에 남긴다. 마지막 열은 각 문서를 점검한 시점의 기록이다. 작업을 재개할 때는 해당 기능의 최신 기록과 현재 코드를 대조한다.

상태 칸 용어: **코드 검사 통과**(npm test·typecheck·lint) · **합성 웹 확인**(가짜 데이터로 브라우저 확인) · **실제 화면 확인**(실제 계정으로 웹·기기 확인) · **운영 반영**(배포 완료). 합성 데이터 확인에는 "검증 완료"를 쓰지 않는다.

| 문서 | 역할·적용 조건 | 당시 점검 상태 |
|------|---------------|-----------|
| [01 제품 요구사항](01_product_requirements.md), [02 유저 스토리](02_user_stories.md), [03 화면 흐름](03_screen_flow.md) | 초기 MVP 목표·요구사항. 현재 노출 기능 목록은 루트 README 확인 | 유지: 후속 명세와 함께 읽기 |
| [04 시스템 아키텍처](04_architecture.md), [08 프론트엔드 아키텍처](08_frontend_architecture.md) | 상단은 실제 경로·흐름, 기존 본문은 설계 원칙·예제 | 보완: 현황과 설계 구분 |
| [05 ERD/RLS](05_erd_rls.md), [06 초기 SQL](06_backend_schema.sql), [07 Edge Functions](07_edge_functions.md) | 초기 데이터·보안·API 계약. 현재 마이그레이션 전부를 대체하지 않음 | 유지: SQL 적용은 별도 작업 |
| [09 핀 UX](09_timeline_pin_ux.md), [10 MVP 통합 계획](10_mvp_integration_plan.md) | 초기 통합 결정과 핀 불변 조건. 과거 일정은 현재 일정이 아님 | 유지 |
| [11 화면 구현 기준](11_screen_implementation_spec.md) | 화면 수정의 공통 UX·QA 기준 | 유지 |
| [12 진행 위치](12_episode_progress_spec.md), [13 구현 지시](13_codex_prompt_episode_progress.md), [14 결함 수정](14_codex_prompt_episode_progress_fixes.md) | 시청 위치·완료 상태·이어보기 | 유지 |
| [15 시즌 검색](15_season_search_spec.md), [16 구현 지시](16_codex_prompt_season_search.md) | 한국어 시즌 표현, AniList/TMDB 차이 | 유지 |
| [17 시즌별 라이브러리](17_season_library_tracking_spec.md), [18 구현 지시](18_codex_prompt_season_library_tracking.md) | 시즌 등록·조회와 데이터 모델 | 유지 |
| [19 모바일 사용성](19_mobile_usability_spec.md), [20 구현 지시](20_codex_prompt_mobile_usability.md) | 좁은 화면·키보드·터치·접근성 | 유지 |
| [22 추천 복구](22_search_recommendations_restore_spec.md), [23 구현 지시](23_codex_prompt_search_recommendations_restore.md) | 검색 추천 탭·요청·오류 복구 | 유지 |
| [26 추천·시즌 조회 수정](26_recommendation_and_season_lookup_fixes_spec.md) | 제공처 복구 보고·시즌 라이브러리 조회 폴백 | 유지 |
| [27 추천 테마 제외](27_excluded_relationship_themes_spec.md) | 서버·클라이언트 테마 필터 계약 | 유지 |
| [28 추천 스크롤 회귀](28_recommendation_scroll_pagination_fixes_spec.md), [29 구현 지시](29_codex_prompt_recommendation_scroll_pagination_fixes.md), [30 추천 보충·행동 일관성](30_recommendation_fill_and_action_consistency_fixes_spec.md) | 추천 추가 로딩·12개 보충·카드 행동 | 유지: 30의 후속 수정 함께 확인 |
| [31 사용성 결함](31_usability_review_fixes_spec.md) | 핀 열기·삭제 확인·시즌/회차 정렬 등 U-1~U-11 | 요구사항 유지: U-1~U-3 코드 미충족 확인, 전체 완료 아님 |
| [32 홈 모던 개편](32_home_modern_redesign_spec.md) | 1단계: 디자인 토큰·홈 레이아웃·포스터 타일·하단 탭 스타일. 다른 화면은 2단계 | 신규: 미구현 |
| [33 국내 OTT 시청 가능 우선](33_kr_ott_availability_spec.md) | 추천 후보를 국내 OTT 제공작으로 한정, 상대 순위 라벨 제거, 보러가기 광고형·해외 제공 안내·AniList 조회 | 신규: 미구현 |
| [34 검색 시즌·인물 복원](34_search_seasons_and_people_restore_spec.md) | 시즌 카드 합쳐짐 정정, 배우·성우 검색·좋아하는 인물·인물 탭 복원. 11·19의 인물 제외를 인물 기능에 한해 대체 | 신규: 미구현 |
| [35 검색 누락·배포 불일치](35_search_completeness_and_deploy_drift_spec.md) | 배포 불일치 점검 도구, 저장 필터의 숨김 결과 표시, 애니 오분류, 시즌 카드 시리즈명, 검색 골든셋 | 신규: 미구현 |
| [36 인물 탭 SaaS 개편](36_people_tab_saas_redesign_spec.md) | 32의 토큰·격자 구간으로 인물 탭 재구성, 공용 인물 카드, 빼기 되돌리기, 분류 세그먼트, 검색 디바운스 | 신규: 미구현 |
| [37 프로필 대시보드 개편](37_profile_dashboard_redesign_spec.md) | 32·36의 토큰·격자로 프로필 재구성, 해외 드라마·올해 본 작품 집계 정정, 연도 그래프 미상 묶음 제외, 장르 TOP 5, 계정 행·웹 탈퇴 확인 | 신규: 미구현 |
| [38 일본 인물 한글 이름](38_japanese_person_korean_name_spec.md) | 한글 이름 출처 우선순위·관용 표기 변환·저장 칸(0023)·기존 좋아하는 인물 백필·직접 입력 | 신규: 미구현 |
| [39 작품 상세 SaaS 개편](39_content_detail_saas_redesign_spec.md) | 히어로 + 2열 배치, 상태 세그먼트, 삭제 확인(31 U-2)·상태 위치(31 U-5), 한국어 메타, 웹 피드백 토스트 | 신규: 미구현 |
| [40 작품 상세 삭제 영역 정정](40_content_detail_delete_zone_fixes_spec.md) | 39의 삭제 버튼을 "목록 관리" 카드 + 빨간 테두리 버튼으로, 설명·실패 문구 | 신규: 미구현 |
| [41 추천 취향 보충 레인](41_taste_fill_recommendations_spec.md) | 빈 추천 원인 실측, 최신 레인 뒤 취향·필터·국내 OTT 보충, 결합 커서 | 신규: 미구현 |
| [42 추천 추가 지연 개선](42_recommendation_add_latency_spec.md) | 카드 단위 잠금·즉시 토스트·일괄 보충·라이브러리 재조회 디바운스·서버 빠른 경로/병렬/응답 뒤 작업 | 신규: 미구현 |
| [43 추천 추가 오입력 방지](43_recommendation_add_misclick_fixes_spec.md) | 클릭한 카드 위치 유지·identity 검증·동기 중복 잠금·자동 보충 경쟁 방지 | 구현 및 격리 웹 검사, 실제 계정·네이티브 미검증 |
| [44 핀 탭 SaaS 개편](44_pins_tab_saas_redesign_spec.md) | 감정 개수 칩·접히는 필터 카드·포스터 카드·960 미리보기 패널, 좁은 화면 카드 → 상세, 31 U-1·U-7 흡수 | 구현·커밋(`c6a0e7e`, `pinListUi` 테스트 통과 확인). 수동 확인 기록 없음 |
| [45 추천 연도 필터 배포 어긋남](45_recommendation_year_filter_deploy_skew_fixes_spec.md) | 연도 선택 시 빈 추천 원인 실측(운영 v20 연도 미지원), 재배포 + `applied_filters` 감지·전용 빈 상태 | 구현, `personalized-recommendations` v21 배포(2026-10-05 11:30). 웹 M-1은 사용자 캡처로 2025년 추천 표시 확인, iOS(M-3) 남음 |
| [46 추천 카드 완료 버튼](46_recommendation_complete_action_spec.md) | 추천 카드·빠른 보기에 "완료"(바로 완료 등록), "추가"는 그대로, 상태별 문구·잠금 공유 | 구현(코드 확인), 수동 미검증 |
| [47 추천 추가 묶음 12개 채우기](47_recommendation_batch_topup_spec.md) | 스크롤 묶음 목표(보이는 개수+12)까지 자동 이어 찾기, 스크롤 판정 목표 기준, 원인 분해 개발 기록 | 신규: 미구현 |
| [48 작품 상세 완료·진행 정정](48_content_detail_completed_progress_fixes_spec.md) | 완료면 모든 화 시청으로 계산, 진행 카드 완료 모드, 웹 `Alert` 확인 정정 | 신규: 미구현 |
| [49 제작진 표시 1단계](49_content_crew_display_spec.md) | 감독·작가·원작 매핑, 작품 상세·빠른 보기 표시(`get-content-detail` 재배포 필요), 목록은 2단계 | 구현(코드 확인), 재배포 전 |
| [50 제작진 2단계 저장·목록 표시](50_content_crew_storage_list_display_spec.md) | DB 저장(0024)·백필 스크립트·라이브러리/핀/공유 표시·검색 | 구현(코드 확인), 마이그레이션·배포·백필 전 |
| [51 추천 영화↔드라마 같은 작품 제외](51_recommendation_cross_type_library_match_fixes_spec.md) | 라이브러리 영화 항목과 추천 TV 항목 같은 작품 판정, 앱·서버 공유 함수 | 구현, `personalized-recommendations` v22 배포(2026-10-10). 수동 확인 남음 |
| [52 추천 첫 묶음 채우기](52_recommendation_first_batch_fill_spec.md) | 취향 보충 미리 받기·준비 조회 병렬화·진단 값, 이어 찾기 중 빈자리 스켈레톤 | 구현, `personalized-recommendations` v22 배포(2026-10-10 17:43). 로그인 수동 확인(M-1~M-3) 남음 |
| [53 이어 찾기 스켈레톤 정렬](53_recommendation_topup_skeleton_alignment_fixes_spec.md) | 스켈레톤을 첫 로딩과 같은 감싸기로 실제 카드 열에 맞춤 | 신규: 미구현 |
| [54 애니 후속 시즌 보러가기·라프텔 찾아보기](54_anime_sequel_watch_providers_fixes_spec.md) | **15~16장 후속 정정:** 선택 시즌 검증, 시리즈 대체 금지·캐시 분리, 템빨의 선공개/TV 방영일 차이 보정·구응답 재조회. 라프텔은 검색 링크로만 | get-watch-providers v5 배포·템빨 및 3기 실응답 확인(2026-10-20). 추천 함수 배포는 별도, 자세한 검증은 development_next_steps 참조 |
| [55 붙여 쓴 한국어 검색어 띄어쓰기 보정](55_korean_search_spacing_fallback_spec.md) | 1단계에 맞는 결과가 없을 때만 TMDB 2단계 띄어쓰기 질의, 골든 띄어쓰기 사례 7개 | 구현(`npm test` 1125/1126, 골든 19/19), `search-content` v27 배포(2026-10-11 22:53). 로그인 수동 확인(M-1~M-4) 남음 |
| [56 붙여 쓴 검색어 글자 수 조건 제거](56_korean_search_spacing_length_fixes_spec.md) | 짧은 검색어("너말고")도 공백 뺀 제목 기준으로 2단계 보정, 입력 중 자모 제외 | 구현·커밋(`bfcc3fd`). `search-content` 재배포 전(운영 v27은 docs/55까지) |
| [57 하단 탭 상태 표시 정리](57_bottom_nav_state_style_fixes_spec.md) | 호버·선택·키보드 포커스를 아이콘 알약 하나로 통일, 클릭 후 테두리 제거, 하단 여백 | 구현(코드 확인, 클라이언트만). 웹·앱 수동 확인 남음 |
| [58 배우·성우 판정 정정](58_person_category_classification_fixes_spec.md) | TMDB 출연작 비율로 양방향 판정, 앱 추측 삭제, 등록 직후 확인, 출연진 출처 | 구현(`npm test` 1162/1163), `get-person-detail` v11 배포(2026-10-13 20:15). 출연진 출처는 `get-content-detail` 배포(docs/50 순서) 후 반영. 수동 확인 M-1~M-5 남음 |
| [59 좋아하는 인물 판정 동기화](59_favorite_person_category_sync_spec.md) | 인물 탭을 열 때 서버 판정(`classify-people`)으로 저장된 배우·성우를 맞춤 | 구현(`npm test` 1166/1167), `classify-people` v1 배포(2026-10-13 20:45, 무인증 401 확인). 로그인 수동 확인 M-1~M-3 남음 |
| [60 핀 탭 맥락 패널·작품별 묶음·시즌 표기](60_pins_tab_context_and_grouping_fixes_spec.md) | 패널 "이 작품의 핀" 타임라인·작품 보기·핀 추가, 작품별 머리글 묶음, 카드 상대 날짜, `PIN_SELECT` 시즌 임베드(운영 구문 200 확인) | 구현(미커밋). 2026-10-15 검증: `npm test` 1199/1200(무관 기존 실패 1), typecheck·lint 통과, 토큰 검사 0줄. 사용자 캡처로 웹 패널 타임라인·상대 날짜·시즌 표기("시즌 3 · 86화") 확인. 작품별 묶음·375·iOS 수동 확인 남음 |
| [61 핀 탭 갤러리 보기](61_pins_gallery_view_spec.md) | 포스터 격자 갤러리를 기본으로(라이브러리 갤러리와 같은 틀·열), 목록 전환·기기 저장, 작품별 장면 카드, 목록 패널 간격 | 구현(미커밋, 2026-10-15 Claude 직접). `npm test` 1221/1222(무관 기존 실패 1), typecheck·lint 통과, 토큰 검사 0줄, 웹 번들 빌드 확인. 로그인 화면 수동 확인 M-1~M-5 남음 |
| [62 애니 검색 후속 시즌 누락](62_anime_search_all_seasons_fixes_spec.md) | AniList 시즌 펼치기 2기→전체(최대 8기), 붙여 쓴 검색어의 AniList 3단계 | 신규: 미구현. 구현 후 `search-content` 재배포 필요 |
| [63 회차 선택 API 화수 우선](63_episode_progress_count_choices_fixes_spec.md) | 화수가 있으면 1~화수 버튼, 없을 때만 공개 목록·직접 입력 | 신규: 미구현(앱만, 배포 불필요) |
| [64 추천 호출 비용 검증·정정](64_recommendation_invocation_cost_fixes_spec.md) | 호출 수 집계, 노출 기록 합치기, 이어 찾기 예산 확대, 자동 호출 상한 | 구현(`npm test` 1349/1349, 새 테스트 13개), `personalized-recommendations` v23 배포(2026-10-24 20:03, 무인증 401 확인). 로그인 측정 M-1~M-3 남음 |
| [65 검색 디바운스·요청 제한 시간](65_search_debounce_and_request_timeout_fixes_spec.md) | 검색 탭 300ms 디바운스·자모 제외·즉시 검색, 추천·검색 호출 제한 시간 여유 | 신규: 미구현(앱만, 배포 불필요) |
| [66 공식 제목·TMDB 번역 제목 차이 검색 보정](66_korean_search_relaxed_words_fixes_spec.md) | "추방당한 치트" 0건 원인 실측(TMDB 단어 AND, 판정 허점), 앞 단계에 맞는 제목이 없을 때만 TMDB 4단계 단어 완화 질의·단어 덮기 거르기, 골든 6개 | 신규: 미구현. 구현 후 `search-content` 재배포 필요 |
| [67 무관한 AniList 시즌 카드 누수](67_anilist_season_card_leak_fixes_spec.md) | 1기가 걸러진 무관한 작품의 "…2기" 카드가 남는 문제, 펼친 시즌은 기본 작품 판정을 따름(시즌 검색은 유지), 2단계 판정 막힘 해소, 캐시 버전 상향 | 신규: 미구현. 구현 후 `search-content` 재배포 필요(docs/66과 함께 가능) |
| [68 로그인 전 화면 사용성·오류 원문 노출 QA](68_auth_usability_and_error_copy_qa_2026-11-15.md) | 온보딩 로그인 링크·이전, 인증 오류 한국어화, 비밀번호 보기, 화면 24곳 서버 영문 오류 문구 교체 | 구현: T-1~T-17·24곳 연결, 로그인 전 웹 확인. 실제 인증 실패·로그인 후 오프라인·iOS 수동 확인 남음. 앱만 변경, 서버 배포 불필요. 증거는 development_next_steps 참조 |
| [69 공개 메타데이터 영속 재사용](69_persistent_public_metadata_cache_fixes_spec.md) | 보러가기·작품/인물 상세 DB 저장·수동 갱신, 공유 인물 프로필·핀/등록 캐시 공유, 전체 API 흐름 점검 | 구현·검증/운영 적용 여부는 development_next_steps 참조. DB 스키마·RLS 변경 없음 |
| [70 최신 추천 수집·CPU 오류 정정](70_latest_recommendation_catalog_and_cpu_fixes_spec.md) | 최신모드와 all-year 인기fill 분리, 날짜순 stream cursor·CPU 반복 계산 정정, 새 앱 정책/재시작 | 구현·검증·운영 적용 여부는 development_next_steps 참조 |
| [71 의미 없는 API 호출 차단·편의성 정정](71_meaningless_api_calls_and_usability_fixes_spec.md) | 공개 회차 조회/재시도 정책·미정 진행 막대, 후속0화 읽기 정규화로 공개1화 기록 복구 | 기존 공개8화/저장7화 확인·잔여 M-2~M-4/M-6 일부·네이티브 미확인. 후속 합성 웹 고유5동선(1+4)·관련150/타입/린트/export 통과, 실제 DB/공급자·실기기 미검증. 배포 없음 |
| [72 라이브러리 1000행 잘림·중복 조회 정정](72_library_row_limit_and_redundant_reads_fixes_spec.md) | 라이브러리·핀 끝까지 읽기, 저장 전 인증 왕복 제거, 라이브러리 단일 캐시, 회차 방영일 조회 축소 | 앱 구현·자동 검사 통과. 웹/앱 M-1~M-8 화면 미확인, 배포 없음([검증 기록](development_next_steps.md#라이브러리-1000행-잘림중복-조회-docs72-2026-11-16)) |
| [73 프로젝트 정합성 결함 11건 보완](73_project_integrity_fixes_spec.md) | TMDB 식별자·인증 복원·쓰기/복구·회차 완전성·목록/추천 입력·시즌 공유·원자적 핀 저장/이동 | 코드·자동 검사 완료, 사용자 승인 후 운영 DB 3개·함수 7개 반영 완료. 웹/iOS/Android 화면 미확인, 공개 웹 origin 미설정([검증 기록](development_next_steps.md#프로젝트-정합성-보완-docs73-2026-11-16)) |
| [74 내 구독 OTT로 바로 보러 가기](74_subscribed_ott_spec.md) | 구독 OTT 계정 저장·설정 화면, 보러가기 내 OTT 우선·표시, 작품 상세 히어로 시청 버튼(라프텔은 찾기). 키노라이츠와의 사용자 작업 단계 비교에서 편의성 기준을 넘은 것만 | 구현·자동 검사 통과. 운영 DB·로컬 웹8081 반영, 웹 화면 검증 완료(iOS·M-8 미확인). Edge 배포 불필요([검증 기록](development_next_steps.md#내-구독-ott-docs74-2026-11-17)) |
| [75 웹 접근성 상태 aria-* 정정](75_web_aria_state_fixes_spec.md) | 웹에서 칩·탭·체크박스·펼침 상태가 화면 낭독기에 전달되지 않는 결함(`accessibilityState` 미출력) 정정, 정적 검사·UI 규칙 개정 | 구현·웹 화면 확인(2026-11-18), iOS 미확인. 후속 76 |
| [76 웹 접근성 선택 상태 후속 정정](76_web_aria_selection_followup_spec.md) | 버튼·라디오의 허용되지 않는 `aria-selected` 제거(플랫폼별 `selectionAriaProps`), 검사기 중첩 JSX 빈틈, `TagChip` | 구현·웹 화면 확인(2026-11-18), iOS 미확인. 후속 77 |
| [77 출연진 카드 선택 상태 정정](77_cast_card_selection_state_fix_spec.md) | 이동 버튼인 출연진 카드의 선택 상태 속성 제거(웹 `aria-pressed`·앱 `aria-selected`), UI-4.4 이동 버튼 문장 | 구현·웹 화면 확인(2026-11-18), iOS 미확인 |
| [78 웹 Alert 정리·미사용 추천 섹션 제거](78_web_alert_and_dead_code_cleanup_spec.md) | 웹에서 무동작인 `Alert.alert` 13곳을 토스트·`confirmDestructive`로 교체, `alertUsageGuard` 허용 목록 테스트, 미사용 `PopularRecommendationSection`·훅 삭제, 코드 밖 보완 항목(iOS 확인·커밋) | 구현·웹 일부 확인(2026-11-19), `clearExclusions` 결함 발견, iOS 미확인 |
| [79 추천 제외 전체 해제 정정](79_recommendation_exclusion_clear_fix_spec.md) | `clearExclusions`가 `set`을 부르지 않아 "전체 해제"가 웹·앱 모두 무동작 → 액션을 순수 모듈로 옮겨 테스트, 한 곳 수정 | 구현·웹 화면 확인(2026-11-19), iOS 미확인 |
| [80 인기 추천 잔여 코드·해제 버튼 이름](80_popular_recommendation_leftovers_and_exclusion_label_spec.md) | 앱에서 쓰지 않는 인기 추천 클라이언트 서비스·랭킹 복사본·쿼리 키 삭제(서버 함수 유지), 제외 목록 해제 버튼에 작품 제목 이름 | 구현·웹 화면 확인(2026-11-19), iOS 미확인 |
| [81 라이브러리 작품 유형 필터 정정](81_library_content_type_filter_fixes_spec.md) | 예능·일본어 원제 작품의 한국 드라마 혼입을 공통 표시 분류에서 보정, 영화·애니·전체 보존, 카드 라벨·프로필 통계 일치 | 요구 계약: 실행·검증 결과는 development_next_steps 확인 |
| [82 검색·추천 드라마 필터 정정](82_search_drama_filter_fixes_spec.md) | 드라마 문맥의 예능·일본 드라마 혼입 방어, 원어/원제와 제작 국가 증거 교집합, 앱 구응답 방어·81 호환 | 요구 계약: 실행·검증 및 운영 배포 상태는 development_next_steps 확인 |
| [83 쓰지 않는 상태 파일 삭제](83_unused_state_files_cleanup_spec.md) | 아무도 불러오지 않는 store 2개·atom 2개 삭제, 현재 안내 문서의 미사용 경고 정리(동작 변화 없음) | 구현, 화면 미확인 |
| [84 버튼 역할·후기 입력칸 이름](84_button_role_and_review_input_label_fixes_spec.md) | 낭독기에 버튼으로 알려지지 않던 13곳에 역할, 후기 입력칸 2개에 이름, `Pressable`·`TextInput`을 검사하는 `a11yRoleLabelGuard` | 구현, 화면 미확인 |
| [85 최신 추천 첫 묶음 지연 정정](85_latest_recommendation_first_batch_latency_fixes_spec.md) | 최신 모드 첫 요청 탐색 예산을 이어 찾기와 같게(짧은 첫 응답·최대 6회 재호출 원인), 등록 작품 판정 라이브러리 색인(결과 동일). `latest_first` 예산은 64 D-3의 최신 첫 요청만 대체 | 구현·코드 검사 통과, 화면 미확인. 서버 반영은 재배포 대기 |
| [86 감상 작성 중 이탈 보호](86_review_draft_leave_guard_fixes_spec.md) | 저장 안 한 감상이 뒤로가기·새로고침에 경고 없이 사라지는 문제와 늦게 온 기본값이 고친 본 시기를 덮는 문제 정정(`reviewDraft`, `confirmDiscard`) | 구현·코드 검사 통과, 화면 미확인 후속: 브라우저 이탈 소실 재현(113)·취소 가능한 웹 이력 보호 보완(114), 미지원/실기기 미확인 |
| [87 애니 검색 제공처 중복 정정](87_search_anime_duplicate_fixes_spec.md) | 같은 방영 단위의 AniList·TMDB 검색 카드 병합, 등가 그룹·분할 방영·movie/tv ID 보호, 정확 등록 상태·애니 영화 필터 유지, 제목·메타 기수 복원 | 요구 계약: 실행·검증 및 운영 배포 상태는 development_next_steps 확인 |
| [88 공유 링크 관리·중지](88_library_share_link_management_spec.md) | 만료 없이 영구 공개되던 라이브러리 공유 링크를 프로필에서 보고 링크별로 다시 보내거나 공유 중지(공유 링크 행 삭제에 기존 RLS 적용), 공유 성공 안내에 공개 범위 한 줄 | 구현·웹 M-1~M-3(합성 계정)·격리 RLS 확인. 운영 RLS·iOS M-4 미확인. [검증 기록](development_next_steps.md#공유-링크-관리중지-docs88-2026-11-20) |
| [89 오프라인 저장 갇힘 정정](89_offline_save_trap_fixes_spec.md) | 오프라인에서 감상 저장이 "저장 중"에 멈추고 뒤로가기가 막히던 문제와 모든 저장의 오프라인 일시정지 정정(`networkMode`, `isNetworkOffline`, `ERROR_COPY.offlineSave`) | 구현·웹 M-1~M-3(합성 계정)·코드 검사 통과. iOS M-4 미확인. [검증 기록](development_next_steps.md#오프라인-저장-갇힘-정정-docs89-2026-11-20) |
| [90 앱 공유 진입점·중지 확인](90_native_share_availability_and_stop_check_fixes_spec.md) | 웹 주소(`publicWebOrigin`)가 없는 앱에서 항상 실패하던 라이브러리 공유 버튼·다시 보내기를 숨기고 공유 중지는 유지, 공유 중지가 실제로 지웠는지 확인 조회로 판정 | 구현·전체 검사·합성 계정 웹 M-1~M-2 통과. iOS·Android 합성 렌더 통과, 기기·운영 정책 미확인. [검증 기록](development_next_steps.md#앱-공유-진입점과-중지-확인-docs90-2026-11-20) |
| [91 공유 링크 스포일러 후기 가리기](91_shared_review_spoiler_fixes_spec.md) | "스포일러 포함"으로 저장한 한줄 후기가 공유 링크 받는 사람에게 그대로 보이던 문제: `get-library-share`가 `review_is_spoiler`를 함께 보내고(계약 v2 유지) 공유 카드가 핀처럼 "스포일러 포함 · 보기"로 가림 | 구현·전체 검사·Edge 검증·로컬 웹 M-1~M-2 통과. iOS 합성 렌더 통과, 기기·운영 반영 미확인. [검증 기록](development_next_steps.md#공유-링크에서-스포일러-후기-가리기-docs91-2026-11-22) |
| [92 본 시기 기본값 저장 정정](92_watch_date_default_save_fixes_spec.md) | "내 감상"에서 별점만 저장해도 공개일·마지막 방영일이 본 시기로 저장되어 프로필 "올해 본 작품"·연도별 통계가 방영 연도로 세던 문제: 기록 없는 본 시기는 빈 칸, 마지막 본 시기 "오늘" 버튼, 빈 연도 "기록 안 함" | 구현·전체 검사·로컬 웹 M-1~M-3 통과. iOS 합성 렌더 통과, 기기 키보드 미확인. [검증 기록](development_next_steps.md#본-시기-기본값-저장-정정-docs92-2026-11-22) |
| [93 저장 응답 지연 시간 제한](93_save_request_deadline_fixes_spec.md) | 응답이 오지 않으면 감상·핀 저장이 "저장 중"에 멈추고 뒤로가기가 막히던 문제: 저장 서비스(감상·본 시기·핀 저장·삭제, 핀 저장 전 확인)에 15초 abort 제한 `runWithSaveDeadline`, 조회·Edge 호출은 제외 | 구현·웹 M-1~M-2(합성 계정)·전체 검사 통과. iOS M-3 미확인. [검증 기록](development_next_steps.md#감상핀-저장-요청-시간-제한-docs93-2026-11-22) |
| [94 핀 태그 입력 보완](94_pin_tag_input_fixes_spec.md) | 핀 작성·편집에서 "추가" 없이 저장하면 입력 중 태그가 버려지던 오류, "#"·쉼표 처리, 이미 쓴 태그 후보 칩, 연속 입력 키보드·저장 오류 낭독 | 구현·웹 M-1~M-2(합성 계정)·전체 검사 통과. iOS M-3 미확인. [검증 기록](development_next_steps.md#핀-태그-입력-보완-docs94-2026-11-22) |
| [95 진행 입력 보존·상태 확인](95_progress_draft_and_status_confirmation_fixes_spec.md) | 미저장 회차 보존·웹 Space 선택·상태 확인, 검색→회차 저장·외부 상세 재진입 정정 | 구현·합성 정적 웹 통합 확인. 네이티브·운영 저장 미확인 |
| [96 회차 초안·시간 입력](96_input_draft_and_time_controls_fixes_spec.md) | 저장 실패 초안 보존·재시도, 시간 지우기·메모로 다음 입력·실패 안내 노출 | 구현·합성 웹 확인. 실제 앱 키보드·운영 저장 미확인 |
| [97 회차 핀 작품 범위](97_episode_pin_content_scope_fixes_spec.md) | 회차 핀 조회·캐시·생성/편집 무효화에 작품 ID 포함, 다른 작품 회차의 핀 혼입 차단 | 구현·합성 웹3폭 확인. 실제 앱·운영 DB 미확인 |
| [98 인물 상세 첫 렌더](98_person_detail_hydration_fixes_spec.md) | 배우 링크 직접 접속·새로고침 #418 정정, 기존 로딩/없음/실패 상태 보존 | 구현·합성 정적 웹3폭 확인. 실제 기기·운영 호스팅 미확인 |
| [99 시즌 진도 완료 제안](99_season_progress_completion_suggestion_fixes_spec.md) | 라이브러리 모달의 시즌 부분 진도를 작품 전체 절대 회차로 비교하던 완료 제안 정정 | 구현·합성 웹6개 검사 완료. 실제 기기·운영 기록 미확인 |
| [100 재귀 테스트 탐색](100_recursive_test_discovery_fixes_spec.md) | npm test의 깊은 테스트 누락·파일 배치별 scripts 루트 누락 방지, 명시 파일 탐색 실행 | 구현·격리 실패/제거 후 정상 진입 검증 완료. Node20/22·Windows 미확인 |
| [101 모바일 입력 실패 안내 보존](101_mobile_input_focus_feedback_fixes_spec.md) | 시간 값이 같은 초점 이동에서 핀 저장 실패 안내가 사라지던 문제 정정, 낮은 화면의 입력·재시도 점검 | 구현·합성 Chromium 7개 검사 통과. 실제 Safari·iOS 키보드 미확인 |
| [102 모바일 라이브러리 필터 예외](102_mobile_library_filter_layout_fixes_spec.md) | 검색·필터 범위에 맞춘 목록 수명, Galaxy 터치 에뮬레이션의 검색→회차→핀 저장·재조회 | 구현·모바일 통합3개/데스크톱2개 통과. 조건 해제 뒤 깊은 스크롤 복원은 기존 미해결, 실제 Galaxy 미확인 |
| [103 라이브러리 검색 해제 복원](103_library_search_return_fixes_spec.md) | 검색 전 작품·위치 동결, 같은 조건의 검색 해제 복원·지연 취소·삭제 fallback | 102번 잔여 위치 문제 정정. headless 모바일/데스크톱22개·정책24개 통과, 실제 기기·OS 키보드 미확인 |
| [104 탐색 복귀 조건·검색 전 위치](104_navigation_return_and_draft_fixes_spec.md) | 같은 탭의 실제 라이브러리 출발·상세 새로고침 복귀, 직접/다른 계정 분리, 복합 history 후 검색 전 원점 | 로컬 구현·핵심21+추가3·핀3·기존 목록22·전체2,028건 통과. 실기기·운영 미검증 |
| [105 핀 초안 선택 복구](105_pin_draft_recovery_spec.md) | 웹 같은 탭의 핀 초안 명시 복구/버리기, owner·작품·실시즌/회차·편집 기준 격리, 같은 생성 ID 재시도 | 구현·합성 웹 확인. 저장소 거부와 중복 재시도 확인, 실제 기기·운영 미검증 |
| [106 방금 저장한 핀 보기](106_saved_pin_return_action_spec.md) | 신규 저장 성공의 정확한 핀을 목록 CTA로 명시 열기, owner/epoch·문맥·상세 focus | 구현·합성 웹 검증. 13.5에503/오프라인 조회 복구 후속, 실제 기기·운영 미검증 |
| [107 핀 목록 상세 왕복 위치·초점](107_pin_list_return_position_spec.md) | 실제 핀 목록 출발·상세/작성 왕복의 ID/위치·행 초점, 문맥·history 격리 | 기준선6실패→합성 웹52건·전체2,071건 통과. 실기기·운영 및 일부 조합 미검증 추가: 캐시 목록 조회 실패 복귀·재연결6건 합성 웹 확인(13.5) |
| [108 카드의 마지막 시청 시즌·회차](108_library_last_watched_episode_spec.md) | 실제 회차의 watched_at 기준 최근 시청 표시, 기존 배치/시즌 범위·누적 진도 보존, 미확정 추정 금지 | 로컬 구현·합성 headless 4폭 검증. 운영·실기기 미검증 |
| [109 라이브러리 최근 시청순](109_library_recent_watched_sort_spec.md) | 실제 회차 체크 시각을 독립 파생해 전체 목록 정렬, 기존 공개일 정렬·필터·복귀 보존 | 로컬 구현·합성 4폭 검증. 운영·실기기 미검증 |
| [110 출시 전 정리·묶음 커밋](110_release_prep_cleanup_spec.md) | 미커밋 docs/95~109를 내용 변경 없이 파일 단위 묶음 커밋(코드 커밋마다 임시 worktree 검사), 작업 기록 맨 위 최신순·목차 상태 용어·docs/08 `byEpisode` 예제·`.codex-attachments/` 무시, 출시 전 사람이 할 일 모음 | 로컬 커밋 C1~C6 완료, 코드 검사 통과, push·배포 전 |
| [111 핀 목록 첫 오프라인 조회](111_pin_list_offline_recovery_fixes_spec.md) | 응답 없는 paused 조회를 빈 핀 목록과 구분, 연결 안내·기존 재시도, 캐시 핀/빈 배열 보존 | 로컬 구현·합성 웹 고유14동선 확인, 실제 Query3건 통과. 코드 검사 통과(2,132건), 실기기·OS 키보드 미확인 |
| [112 핀 목록 키보드 재시도 초점](112_pin_list_retry_keyboard_focus_fixes_spec.md) | 캐시 없는 오류의 Tab→Enter 재시도 전 제목으로 동기 초점 보존, 지연 응답의 초점 탈취 방지·캐시/paused 분기 유지 | 로컬 구현·합성 웹18건 확인·선택19건과 타입/린트 통과. 전체 앱 테스트 미재실행, 실기기·보조공학 미확인 |
| [113 연도 창 입장 중 Esc](113_year_select_escape_during_entry_fixes_spec.md) | 연도 모달 입장 중 Esc를 논리 최상위에서 처리, 중첩 부모 초안·기존 적용/초점 보존 | 로컬 수정·합성 웹 모달13건 확인·선택11건/타입/린트 통과. 당시 브라우저 Back 초안 소실은 13.1에 기록, 지원 범위 후속은 114 참조 |
| [114 브라우저 이력의 감상 초안 보호](114_review_browser_traversal_guard_fixes_spec.md) | 취소 가능한 같은 문서 Back/Forward에서 기존 버리기 확인 재사용, 초안·entry 보존·저장 중 차단, 이력/스토리지 쓰기 없음 | 로컬 반영·합성 웹 고유25동선 확인(24+1 재검사), 선택21건/타입/린트 통과. 미지원·비취소·실기기 미검증 |
| [115 본 시기 월·일 입력 이름](115_watch_date_input_accessibility_labels_fixes_spec.md) | 처음/마지막 본 시기의 월·일 입력에 문맥별 접근성 이름, 짧은 표시·입력·날짜 저장 유지 | 로컬 반영·합성 웹 고유4동선 확인(1+3 재검사), 선택11건/타입/린트 통과. 실제 낭독기·실기기 미검증 |
| [116 검색 누락의 작품 주소 등록](116_search_provider_lookup_fixes_spec.md) | 제공처 URL의 정확한 ID·시즌을 기존 등록/기록에 연결, 계정별 늦은 응답 차단·상세를 거친 선택 시즌 전달 | 로컬 반영·기존 합성 웹20동선, 상세시즌 후속 고유7동선(1+6)·관련102/타입/린트/export 통과. 공개 카탈로그 실측은 기존 근거, 운영/실기기 미검증 |
| [117 제공처 없는 비공개 직접 등록](117_private_manual_content_registration_spec.md) | 제목·애니/드라마·구분 정보로 본인 전용 작품 등록, 별도 라이브러리 검색·누적 시청 기록, RLS·중복/계정 보호 | 로컬 반영·PG17/18 각각 SQL/RLS34건, 합성 웹 고유15동선·전체2,162건 확인. 운영 migration·Auth/PostgREST·실기기 미검증 |
| [118 공식 별칭·정확 ID 검색 보완](118_verified_title_alias_search_fixes_spec.md) | 한글 신작 누락에 공개 근거/ID 검증, 양성 별도 cache·정확 제목 우선·동명 신구작/출처 정책 보존 | 로컬 반영·handler 고유26·UI 고유15(추가 통합3)·Deno frozen check 확인. 13.1에 다섯 등록 분기 표, 운영·실기기 미검증 |
| [119 스포일러 스위치 이름·웹 Space](119_spoiler_switch_accessibility_fixes_spec.md) | 후기 스위치 이름 누락·핀 Space 미동작 정정, checked·초안·저장·기본 가림 보존 | 로컬 반영·웹 AX/키보드 고유8동선(7+1)·관련33건/타입/린트/export 통과. 실제 낭독기·실기기·운영 미검증 |
| [120 별점 선택기 접근성 이름](120_rating_input_accessibility_labels_fixes_spec.md) | 별점 숫자에 점수·만점 문맥 추가, pressed·키보드·미선택·기존 소수 점수·저장/취소 유지 | 로컬 반영·합성 웹7/7·관련49건/타입/린트/export 통과. 실제 낭독기·실기기·운영 미검증 |
| [121 전체 감상 비움의 날짜 저장 안내](121_review_empty_save_feedback_fixes_spec.md) | 기존 감상을 비운 채 날짜만 저장했을 때 보존 사실을 정확히 알림, 쓰기·삭제·초안 정책 유지 | 로컬 반영·합성 웹 고유7동선+새로고침 보강3건·관련51건/타입/린트/export 통과. 실기기·운영 미검증 |
| [122 감상 부분 실패·재시도](122_review_partial_save_retry_fixes_spec.md) | 성공한 후기 재전송 생략·날짜 실패 안내, 새 편집/불확실 응답·121 초안/전체 비움 계약 유지 | 로컬 반영·합성 웹7/7·관련60건/타입/린트/export 통과. 실제15초 abort·실기기·운영 미검증 |
| [123 입력 수정 뒤 오류 안내](123_review_error_edit_feedback_fixes_spec.md) | 관련 날짜 수정 시 옛 오류만 숨김·재검증 유지, 새 미저장 후기/기존 저장 사실·서버 원문 구분 | 로컬 반영·합성 웹7/7·관련71건/타입/린트/export 통과. 실기기·운영·실제15초 abort 미검증 |
| [124 직접 등록 기록 재조회](124_manual_progress_refresh_fixes_spec.md) | 새 회차를 예전 입력으로 덮던 문제 정정, dirty 원문/NULL0·ACK·계정/ID 보호·제목 정책 유지 | 로컬 반영·합성 웹 고유8동선(4+4)·관련58건/타입/린트/export 통과. 실제 DB·동시편집·실기기 미검증 |
| [125 직접 등록 상세 캐시 실패 복구](125_manual_cached_read_recovery_fixes_spec.md) | 최신 조회 실패 경고·같은 화면 수동 읽기·중복 GET 방지·초안/키보드 초점·124 기록 보호 | 로컬 반영·최종v2 합성 웹8/8·관련58건/ARIA28 재검사·타입/린트/export 통과. 실제 DB·계정 전환·실기기 미검증 |
| [126 직접 등록 목록 실패 복구](126_manual_list_read_recovery_fixes_spec.md) | 깊은 검색 목록 하단 수동 재조회·실패/빈 캐시 구분·검색/현재 항목/키보드 초점 보존 | 로컬 반영·합성 웹 고유8동선(7+1)·관련58건/타입/린트/export 통과. 기존 상세 왕복 위치 유실 별도 재현·미해결, 실기기/DB 미검증 |
| [127 직접 등록 상세→목록 위치 복귀](127_manual_list_return_position_fixes_spec.md) | 실제 행 출발/owner/history에 묶인 검색·ID/상대 위치 복원, 사용자 조작 우선·직접 진입 기본값·명시 목록 복귀 | 로컬 반영·코드 검사 통과(관련86·최종 helper12/타입/린트/export)·최종v2 합성 웹 확인10/10. 실기기/실제 DB·삭제 성공 복귀 미검증 |
| [128 직접 등록 삭제 후 캐시·검색 해제](128_manual_delete_return_cache_fixes_spec.md) | 삭제 ACK 후 본인 ID만 캐시 반영·옛 조회 취소,0건 검색 해제의 셀 재표시·이웃 복귀/실패·계정 보호 | 로컬 반영·합성 웹 확인 고유9동선(8+1)·관련42/후속21·타입/린트/export 통과. 실제 DB/삭제·실기기 미검증 |
| [129 챕터 운영 도입·CH0 마무리](129_chapter_workflow_adoption_spec.md) | 직전 검증의 남은 경우가 다음 명세가 되던 연쇄(111~128)를 멈추고 [작업 방향 가이드](00_work_chapters.md)를 `AGENTS.md`·작성 패턴에 연결, 111~128 변경을 내용 그대로 묶음 커밋 | 코드 검사 통과: 선별92파일 K1~K5 로컬 보존·운영 연결. CH0 2/4,117·후속 변경 정리 결정 대기; 운영 미반영 |
| [130 직접 등록 필수 오류 연결](130_manual_registration_validation_fixes_spec.md) | 누락한 제목·분류의 입력별 안내/접근성 설명·제출 후 수정 초점, 입력 보존·명시 재시도 | 로컬 반영·합성 웹 고유8동선(3+5)·관련76건/타입/린트/export 통과. 실제 DB·실기기·낭독기 미검증 |
| [131 회차 목록 화면의 기록·복귀·조회 복구](131_episode_screen_workflow_fixes_spec.md) | 조회→시청 체크→핀 왕복→실패 복구를 한 화면으로 검증하고 재현된 관련 결함만 정정 | 로컬 반영·코드 검사·합성 웹17고유동선 통과(320/390/1440). 저장 중복·조회 실패 보호/목록 위치·초점 복귀, 실기기·실DB 미검증 |
| [132 작품 검색 화면의 입력·결과·복귀 정합성](132_search_screen_workflow_fixes_spec.md) | 입력·분류·결과 선택·오류 복구·공개 상세 왕복을 한 화면으로 점검, 재현된 관련 결함만 정정 | 로컬 반영·코드 검사·합성 웹14고유동선 통과(320/390/1440). 초기 조합/대기·현재 입력 Retry·카드 초점 복귀, 실기기·실DB 미검증 |
| [133 배우 상세의 작품 구분·서재 상태·저장 복구](133_person_screen_workflow_fixes_spec.md) | 작품 조회·상세 왕복·빠른 추가/실패 복구를 한 화면으로 점검 | 로컬 반영·코드 검사·합성 웹12개선동선+정상왕복1 확인(320/390/1440). 서재 오류/재조회·행별 저장/undo·TMDB 영화TV 분리,실기기·실DB 미검증 |
| [134 인물 탭의 즐겨찾기 조회·저장 복구와 계정 경계](134_people_tab_workflow_fixes_spec.md) | 검색·분류·즐겨찾기·상세 왕복·저장/복구를 한 화면으로 점검 | 로컬 반영·코드 검사·합성 웹12동선 통과(320/390/1440). 캐시/ACK·조회/저장복구·옛계정Undo 보호,실기기·실Auth/RLS 미검증 |
| [135 프로필 감상 기록 요약의 조회 실패·미집계 표시와 복구](135_profile_summary_read_recovery_fixes_spec.md) | 정상/캐시·초기오류/재시도·계정/상세 왕복에서 실제 집계와 미확인 구분 | 코드 검사 통과·합성 웹 확인(12동선),실기기/실DB 미확인 |
| [136 홈 최근 핀 영역의 조회 상태와 재시도 복구](136_home_recent_pins_read_recovery_fixes_spec.md) | 최초/paused·오류·캐시 갱신·빈 결과·상세 왕복을 한 화면으로 확인 | 코드 검사 통과·합성 웹 확인(최종12동선),실기기/실DB 미확인 |
| [137 구독 OTT 설정의 조회·선택·저장 복구 정합성](137_subscribed_ott_settings_recovery_fixes_spec.md) | 조회·선택·직렬 저장·읽기/쓰기 실패·화면 이탈을 함께 확인 | 코드 검사 통과·합성 웹 확인(13동선),실기기/실DB 미확인 |
| [138 닉네임 폼의 초안·응답·계정 경계 복구](138_profile_name_editing_recovery_fixes_spec.md) | 진입·검증·저장 실패/재시도·늦은 응답·계정/재진입을 함께 확인 | 코드 검사 통과·합성 웹 확인(12동선),실기기/실DB 미확인 |
| [139 서재 공유 관리의 조회·확정 중지·복구 정합성](139_library_share_settings_recovery_fixes_spec.md) | 실제 공유 관리의 조회·확정 중지/실패 복구·왕복을 함께 확인 | 코드 검사 통과·합성 웹 확인(12동선),실기기/실DB 미확인 |
| [140 핀 탭 필터의 계정 경계·조작·조회 복구](140_pin_tab_filters_workflow_fixes_spec.md) | 필터 열기·즉시 적용/초기화·접기·상세 왕복/조회 복구를 함께 확인 | 코드 검사 통과·합성 웹 확인(12동선),실기기/실DB 미확인 |
| [141 로그인 입력의 검증 안내·제출 초점·실패 복구](141_sign_in_form_recovery_fixes_spec.md) | 이메일/암호 검증·모의 실패/재시도·이탈 경계와 초점을 함께 확인 | 코드 검사 통과·합성 웹 확인(12동선),실인증/실기기 미확인 |
| [142 작품 상세 시청 상태·본 횟수의 저장·복구](142_watch_status_count_recovery_fixes_spec.md) | 작품 상세 시청 상태·본 횟수의 저장·복구 정합성 | 코드 검사 통과·합성 웹 확인(15동선),실기기/DB 미확인 |
| [143 홈 이어보기의 조회·복구·상세 왕복](143_home_continue_watching_recovery_fixes_spec.md) | 첫 조회/캐시·재시도·정확한 시즌/상태 복귀 | 코드 검사 통과·합성 웹 확인(13동선),실기기/DB 미확인 |
| [144 핀 상세 메모·태그 편집의 저장·응답 정합성](144_pin_detail_editing_recovery_fixes_spec.md) | 기존 핀 초안/취소·저장·재시도·지연 응답 경계 | 코드 검사 통과·합성 웹 확인(13동선),실기기/DB 미확인 |
| [145 추천 목록의 조회·오류 복구](145_recommendation_read_recovery_fixes_spec.md) | 추천 첫 조회/빈/실패·캐시 갱신·키보드 재시도·늦은 응답의 화면 정합성 | 코드 검사 통과·합성 웹 확인(13동선);실기기/실서비스 미확인 |
| [146 작품 상세의 라이브러리 추가](146_content_library_add_recovery_fixes_spec.md) | 미등록 추가의 조회/저장 복구·작품/계정/응답 경계 | 코드 검사 통과·합성 웹 확인(최종13동선);실기기/실서비스 미확인 |
| [147 배우의 저장 상태·작품 왕복](147_person_library_status_return_fixes_spec.md) | wishlist/완료 요약 구분·추가/조회 후 배우 복귀 | 코드 검사 통과·합성 웹 확인(13동선);실기기/실서비스 미확인 |
| [148 일반 서재 상태 필터·복귀](148_library_status_return_recovery_fixes_spec.md) | 상태 변경 후 목록 복귀·조회 오류/재시도·실제 빈 목록 구분 | 코드 검사 통과·합성 웹 확인(13동선);실기기/실서비스 미확인 |
| [149 검색 결과의 유형 필터·숨김 해제](149_search_hidden_filter_recovery_fixes_spec.md) | 응답에 있는 신작의 숨김 안내·기존 해제/재적용과 정확한 상세 진입 | 코드 검사 통과·합성 웹 확인(8동선);실기기/실서비스 미확인 |
| [150 작품 상세 시즌 선택·공개 회차 읽기](150_content_season_read_recovery_fixes_spec.md) | 기존 시즌 초안의 회차 읽기·조회 미확인/실패와 수동 복구 | 코드 검사 통과·합성 웹 확인(9동선);실기기/실서비스 미확인 |
| [151 받은 공유 서재 읽기 복구](151_public_library_read_recovery_fixes_spec.md) | 수신자의 통신 실패/만료 구분·기존 읽기 재시도 | 코드 검사 통과·합성 웹 확인(10동선);실기기/실서비스 미확인 |
| [152 CH0 마무리·계획 외 연쇄 차단](152_ch0_closeout_spec.md) | 취소(2026-11-29). 커밋 R1~R7(남은 변경 커밋·117 진입 숨김)은 유지하고, R8(가이드·AGENTS·작성 패턴·검사 정정)은 153에서 되돌린다. 117 진입 숨김의 근거로만 읽는다 | 취소: R1~R7 유지, R8 되돌림 예정(153) |
| [153 152 취소와 구현 정리](153_implementation_convergence_fixes_spec.md) | 152의 R8을 되돌리고 커밋 주체를 사람으로 고친다. 화면마다 따로 만든 "다시 불러오기" 버튼 13곳과 초점 유지 코드 7곳을 공통 부품 하나로 모은다. 같은 상태의 재시도 버튼이나 초점 유지를 새로 만들 때 읽는다 | 공통화 완료·전체 검사·합성 웹 통과; 앱(iOS) 미확인, 사용자 커밋 대기 |
| [154 서재 등록 범위·시즌 제목·검색](154_library_scope_title_search_fixes_spec.md) | 일반 서재의 전체/시즌·제공처 구분, 중복 시즌 제목 제거, 공식 별칭·검증된 애니 형제 이름을 검색에만 보완할 때 읽는다 | 코드 검사 통과·실제 화면 확인(웹375/768/1440); iOS·Android/운영 배포 미실행. 범위 줄 표시와 `content_titles` 읽기는 [155](155_library_display_copy_retry_fixes_spec.md)가 대체 |
| [155 서재 범위 줄·문구 톤·검색 재시도](155_library_display_copy_retry_fixes_spec.md) | 서재 카드의 범위 줄(같은 작품 등록이 2개 이상일 때만, AniList는 공식 기수만)·표시 제목 한 번 합성·`content_titles` 읽기 제거, 화면 문구 해요체 통일과 검사, 검색 화면 재시도 버튼 공통화. 154 D-2의 범위 메타 규칙과 D-3의 `content_titles` 읽기를 대체한다. 서재 카드 범위 줄·문구 말투·검색 재시도 버튼을 고칠 때 읽는다 | 코드 검사 통과 · 실제 화면 확인(웹 서재 375·1440) · 합성 웹 확인(검색 재시도·문구) · iOS 미확인. R-3·R-4·R-8 비활성과 필터 확인 제한 빈 상태 문구는 [156](156_search_retry_paging_fixes_spec.md)이 보완 |
| [156 검색 재시도 안내·다음 페이지 자동 요청](156_search_retry_paging_fixes_spec.md) | 일반 검색의 다음 페이지가 실패하면 자동 요청을 멈추고 재시도 버튼으로만 다시 요청한다. 재시도 버튼은 처리기가 요청하지 않는 조건(오프라인·화면 밖·다른 추천 작업 중)에서 비활성이고, 필터 확인 제한 빈 상태 안내는 화면의 버튼 이름을 쓴다. 155 8장 R-3·R-4·R-8의 비활성 열과 `app/search.tsx` 빈 상태 문구를 대체한다. 검색 화면의 페이지 요청이나 재시도 버튼을 고칠 때 읽는다 | 코드 검사 통과 · 실제 화면 확인(웹 1440·375) · 합성 웹 확인(R-3·R-4). 재연결 직후 페이지 요청 1건 관찰, iOS 미확인 |
| [157 이어보기→회차 목록·핀 상세·줄거리](157_resume_episode_flow_usage_fixes_spec.md) | 실사용 화면 점검 묶음. 회차 목록을 다음 회차 바로 위 행에서 열고(131 복귀 장치 재사용, 초점 이동 없음), 직접 설정 위치·다음 화·공개 전을 글로 보인다. 홈 타일·서재 카드의 공개 회차 배지를 `airingBadge` 하나로, 서재 목록 카드의 버튼 중첩 해소, 핀 상세 → 작품 이동, 자리표시 회차 제목 숨김, 핀 탭 첫 조회 개수 숨김, 줄거리 꺾쇠 표기 보존(`stripHtmlTags`). 회차 목록 첫 위치·진행 표시, 이어보기 배지, 외부 줄거리 정리를 고칠 때 읽는다 | 코드 검사 통과 · 실제 화면 확인(웹 375·1440) · 합성 웹 확인. iOS 미확인, 서버 배포·줄거리 갱신 확인 대기 |
| [158 인물 이름·작품 상세 순서·카드 표시](158_person_name_detail_order_card_usage_fixes_spec.md) | 157 검증 뒤 실사용 화면 2차 점검 묶음. 한국 인물에 일본식 `한자(한글)` 이름이 붙지 않게 원어 이름을 국적 근거로 고르고(`pickTmdbOriginalName`, 저장본도 다시 고름), 작품 상세에서 줄거리를 내 감상 입력 앞에 둔다(39의 섹션 순서 51행·C-1~C-5를 대체). 바꾼 게 없을 때 본 횟수 문구, 서재 카드 `시청 0회`, 카드당 두 번 읽히는 상세 버튼, 인물 작품 행의 상태 두 번을 정리하고, 날짜를 `formatCalendarDate`·`formatPinRelativeDate`로 모은다. 인물 이름 표기, 작품 상세 섹션 순서, 서재 카드 메타·접근성, 회차·핀 날짜 표기를 고칠 때 읽는다 | 코드 검사 통과 · 실제 웹 375·1440 확인. 기존 웹 여정 6건은 작업 기록 참조. iOS와 서버 배포 뒤 이름 확인 대기 |
| [159 입력 안내 글자·서재 첫 화면·프로필 닉네임](159_input_hint_library_load_profile_name_fixes_spec.md) | 158 뒤 실사용 화면 3차 점검 묶음. 안내 글자 색이 빠진 입력칸 9곳(핀 시간 `00:00` 포함)에 `placeholderTextColor`를 주고 파일별 검사를 더한다. 서재 보조 조회의 ID 묶음을 4개씩 함께 읽어(`readBatchedRows`, 결과 순서·전부 아니면 실패 유지) 첫 화면 대기를 줄이고, 프로필 조회 대기 중 이메일 앞부분이 닉네임처럼 보이지 않게 하며(`resolveProfileDisplayName`), 회차 행 버튼 이름을 `, `로 나눈다(`episodeRowLinkLabel`). 입력칸 안내 글자, 묶음 조회 동시성, 프로필 이름 대기 표시, 회차 행 접근성을 고칠 때 읽는다 | 코드 검사 통과(2,438개) · 합성 웹 확인(서재·시즌 여정 14/14) · 실제 화면 확인(375px 입력 안내 5곳, 서재 첫 카드 중앙값 3,690→1,856ms). iOS 세로·글자 확대 확인 대기 |
| [160 작품 상세 상태 자리·포스터·인물 이름·홈 첫 화면·공유 링크·핀 표기](160_detail_status_poster_person_name_fixes_spec.md) | 159 정정·포스터 확대 뒤 실사용 화면 4차 점검 묶음에, 157~159 12장의 사람 결정 대기 항목을 합쳐 정했다. 작품 상세 상태 버튼이 서재 조회 뒤에 끼어들어 버튼 줄을 밀던 것을 같은 자리의 비활성 대기 모양으로 바꾸고(`contentDetailStatusSlot`, 서재 경로 조회 실패 안내·재시도 추가), AniList 포스터를 큰 이미지로 열며, 웹 파일 읽기가 캐시 사본 때문에 실패하던 것을 한 번 다시 읽어 고치고(Kitsu는 원본 열기만), 앱은 누를 때 파일을 준비한다(`posterFilePlan`). 웹 포스터 확대는 브라우저 기록 한 칸을 가져 뒤로 가기가 확대만 닫는다(`usePosterViewer`, 다른 겹침 화면은 그대로). 인물 탭 안내에 이름 바로가기를 두고, 인물 상세의 자동 한글 이름을 일본어 표기 인물의 목록 행에 맞추며, 서버 조회 실패는 확인 시각을 남기지 않는다. 홈은 이어보기 → 최근 핀 순서로 바꾸고(32 D-7·136 D-1의 순서만 대체), 늘 보이던 읽기 다시 불러오기 7곳은 오류·캐시 없는 오프라인일 때 나타나 이번 방문 동안 남게 한다(`useReadRecoveryVisibility`, 143 F-2 상시 노출 대체). 같은 작품·순서·조건·제목의 공유 링크는 새로 만들지 않고 다시 쓰며(`pickReusableLibraryShare`, 기존 중복은 그대로), 핀 상세·작성의 회차 표기를 `formatPinEpisodeLabel`로 맞춘다(157 12장 대체). 서재 카드별 출연진 조회·`favorite_people` 이름 일괄 정리는 바꾸지 않기로 했다(D-13). 작품 상세 상태 자리, 포스터 확대·저장·공유·뒤로 가기, 인물 한글 이름 자동 채우기, 홈 섹션 순서, 읽기 다시 불러오기 노출, 라이브러리 공유 링크, 핀 회차 표기를 고칠 때 읽는다 | 코드 검사 통과 · 합성 웹과 실제 화면 일부 확인. 기존 여정 실패와 `resolve-person-names` 재배포 및 iOS 확인 대기 |
| [161 작품 상세 첫 화면·공유 문구·실패 여정](161_detail_first_paint_share_copy_journey_fixes_spec.md) | 160 검증 뒤 남은 것 묶음. 검색에서 연 작품 상세의 장르·제작진 줄이 상세 응답 뒤에 끼어들어 상태 버튼을 밀던 것을 자리 먼저 잡기로 바꾸고(`contentDetailHeroLines`, `GenreBadgeListPlaceholder`), 서재 경로는 저장된 제작진을 첫 화면부터 쓰며(`getContentById`의 `crew`), 서재 조회가 끝나기 전에는 아래 섹션을 스켈레톤 한 묶음으로 둔다(`contentDetailSectionsHeld`). 공유 재사용 문구를 "기존 링크"로, 대기 문구를 "준비"로 바꾸고, 155 카드 이름·회차 화면 머리·117 직접 등록 숨김·160 D-9를 따라가지 못한 기존 웹 여정 6개를 정리한다. 작품 상세 첫 화면 밀림, 공유 피드백 문구, 해당 여정을 고칠 때 읽는다 | 코드 검사 통과 · 합성 웹 확인 · 실제 화면 일부 확인. iOS·실제 계정 공유 확인 대기 |
| [162 작품 상세 제작진·보러가기 대기·진행 카드·공유 구별·검색 안내](162_detail_watch_hold_progress_share_search_fixes_spec.md) | 161 검증 뒤 남은 것 묶음. 운영 DB에 0024가 없어 서재 경로의 제작진 줄이 상세 응답 뒤에 생기며 상태 버튼을 밀던 것을, 서재 경로도 자리 먼저 잡기로 바꾼다(161 D-2의 경로 구분 삭제). 구독 OTT 보러가기 버튼이 섹션 뒤에 끼어들지 않게 섹션을 최대 1.5초 기다리고(`contentDetailWatchActionPending`, `useHoldDeadline`), 다시 불러오는 동안에도 버튼을 둔다. 손대지 않은 진행 카드의 `저장 전`을 없애고(`episodeProgressSaveState`), 공유 링크 행·버튼 이름·중지 확인에 만든 시각을 붙인다(88 행 설명을 바꾼다). 서재 검색 안내를 실제 검색 범위로 줄이고(50 안내 문구를 바꾼다), 회차 목록 머리의 `시즌 선택`을 없앤다 | 코드 검사 통과 · 실제 웹 확인 · 기존 웹 여정 실패 2건 · iOS 실기 확인 대기 |
| [163 작품 상세 제작진 줄·핀 복귀 기준·최근 시청 여정](163_detail_crew_line_pin_return_anchor_recent_journey_fixes_spec.md) | 162 검증 뒤 남은 것 묶음. 좁은 폭에서 제작진이 두 줄로 오면 한 줄 자리보다 커져 상태 자리·버튼 줄이 16px 밀리던 것을, 제작진 줄을 항상 한 줄로 고정하고 좁은 배치에서는 포스터 줄 아래 전체 폭에 두어 없앤다(자리 높이에 글자 확대 반영). 핀 목록 복귀 뒤 스크롤 이벤트가 다음 복귀 기준을 첫 보이는 핀으로 덮어써 뒤로·앞으로·뒤로에서 초점이 어긋나던 것을, 기준 핀이 보이는 동안은 유지하게 고친다(`pinListScrollAnchorId`). 154 제목 규칙 뒤 카드를 찾지 못하던 최근 시청 여정은 서재 카드 행 식별자(`library-card-<행 id>`)로 찾는다 | 코드 검사 통과 · 실제 웹 375·1440 확인 · 합성 웹 영향 여정 202/202 통과 · iOS 확인 대기 |
| [164 회차 줄 첫 위치·오프라인 첫 조회·검색 제출 안내·포스터 형식](164_choice_rail_offline_read_search_hint_poster_format_fixes_spec.md) | 163 이후 구현 방향 점검 묶음. 12/10에 회차 줄 흔들림을 없애면서 휴대폰 폭에서 저장 회차가 줄 끝에 붙어 다음 회차가 가려지던 것을, 처음 보여 줄 때 다음 칩까지 보이게 한다(보이는 칩은 그대로). 오프라인 첫 조회 판정·문구를 핀 이름에서 `readRetry.ts`(`isUncachedReadPaused`·`READ_OFFLINE_MESSAGE`)로 옮기고, 회차 화면이 오프라인에서 `시즌 정보가 없어요`·끝나지 않는 스켈레톤을 보이던 것을 연결 안내로 바꾼다. 자모 때문에 막힌 검색 제출에 입력 안내를 보이고, 포스터 출처에 없는 SVG 판별(해석기 약 50줄)을 지운다 | 코드 검사 통과 · 합성 웹 확인(영향 여정 238/238) · 실제 계정·iOS 확인 대기 |
| [165 앱 연결 상태·상세 오프라인 첫 조회·회차 줄 첫 그림](165_online_status_detail_offline_read_rail_first_paint_fixes_spec.md) | 164 검증 후속 묶음. 앱(iOS·Android)에서 연결 상태를 조회에 알리는 코드가 검색 화면 훅 안에만 있었다. 그래서 검색 탭을 연 적이 없으면 오프라인 조회가 연결 안내 대신 일반 오류로 끝나고, 재연결해도 다시 읽지 않았다. 앱 시작 때 한 곳(`src/lib/onlineStatus.ts`)에서 TanStack `onlineManager`에 알리게 한다. 작품·인물 상세가 캐시 없는 오프라인 첫 조회를 "찾을 수 없어요"로 그리던 것을 연결 안내·다시 시도로 바꾼다. 진행 카드 회차·시즌 줄이 첫 그림에서 1화부터 보였다가 자리로 뛰던 것을, 자리를 잡은 뒤에 보이게 한다(최대 400ms). 시험 파일의 옛 이름 별칭을 지운다 | 코드 검사 통과 · 합성 웹 확인(T-3~T-5 통과, 연도 선택 여정 29/29 재검증) · 실제 화면 확인(웹 M-2) · iOS 확인 대기 |
| [166 신규 핀 저장 계정 확인·연결 상태 읽기·닉네임 초점 테두리](166_pin_create_account_guard_online_source_nickname_focus_fixes_spec.md) | 165 이후 점검 묶음. 새 핀 저장이 작품 정보 확인을 기다리는 동안 다른 계정으로 바뀌면 이전 계정의 초안이 새 계정 핀으로 저장되던 것을, 생성·편집 모두 같은 계정 확인(`pinSaveAccountCurrent`)으로 막는다(144 생성 모드 미재현 후보, 차단 결함 후보). 진행 카드·서재 진행 수정 창·감상·핀 폼이 `expo-network`를 따로 구독하고 화면 세 곳이 오프라인 판정식을 복사하던 것을 `useNetworkOnline` 하나로 읽게 한다(89 4장·165 D-6의 원천 부분 대체, 동작 같음). 프로필 닉네임 입력칸이 웹 초점 테두리를 지우던 것(UI-5.4)을 되살린다 | 코드 검사 통과 · 합성 웹 확인(16개 여정 260/260, M-1·M-2) · iOS M-3 확인 대기 |
| [장르 통계 설계](superpowers/specs/2026-05-03-genre-stats-design.md) | 장르 통계 설계 배경 | 참고: 현재 구현은 `src/hooks/useGenreStats.ts` 등과 대조 |

## 기록·과거 실행 지시

| 문서 | 역할과 주의 |
|------|------------|
| [implementation_notes](implementation_notes.md) | 2026-05-02 구현 기록. 당시 미구현·배포 상태를 현재 사실로 재사용하지 않음 |
| [development_next_steps](development_next_steps.md) | 명세·날짜별 검증 증거와 남은 작업. 명세 번호나 기능명으로 해당 절을 찾는다 |
| [배포 전 범위·검증 검토](predeploy_review_2026-11-26.md) | 2026-11-26, 전체 작업트리44개 합성 흐름·자동 검사·격리 빌드, 혼합 hunk/조건부 의존·별도 범위·미확인 자료 |
| [21 모바일 QA](21_mobile_usability_qa_2026-09-09.md) | 2026-09-09 검증 범위와 로그인 이후 미검증 한계를 포함한 기록 |
| [24 추천 복구 QA](24_search_recommendations_restore_qa_2026-09-10.md), [25 추천 503 QA](25_recommendation_503_fix_qa_2026-09-10.md) | 날짜별 기록. 25는 24 이후 후속 QA이며 현재 서버의 보증이 아님 |
| [초기 Codex 프롬프트](codex_prompt.md), [설계 준수 수정 프롬프트](codex_implementation_prompt.md) | 참고 전용·중복 지시. 초기화/설치/과거 결함 단계를 통째로 재실행하지 않음 |
| [7월 로드맵](../migrations/7월/00_7월_개선_로드맵_개요.md)과 연결된 01~08 | 당시 기능 계획·요구사항. `migrations/7월/`은 Markdown 로드맵이며 DB 적용 파일은 `supabase/migrations/`에 있음. 제품 방향 관계는 판단 보류 |

## AI 지침과 스킬

- [AGENTS.md](../AGENTS.md): 공통 규칙과 작업별 읽기 경로. [CLAUDE.md](../CLAUDE.md): 같은 규칙을 참조하는 Claude용 안내.
- [Claude 역할 정의](../.claude/agents/)에 역할별 지침을 두고 [Codex 역할 설정](../.codex/agents/)에서 같은 파일을 읽는다. `.claude/agent-memory/`는 역할별 과거 작업 기록이다.
- [Codex orchestrate](../.agents/skills/orchestrate/SKILL.md): 역할 산출물 통합의 진입점. [공통 절차](../.claude/skills/orchestrate/SKILL.md)를 참조한다. 일반 코드 수정·문서 점검에 강제 적용하지 않는다.
- [scenenote-verify](../.agents/skills/scenenote-verify/SKILL.md): 작업 중 기능별 선택 테스트와 완료 검사, 짧은 출력·개별 로그. [Claude 진입점](../.claude/skills/scenenote-verify/SKILL.md)은 같은 절차를 참조한다. 커밋 전 경로 검사 설치·상태 확인은 [README](../README.md#실행빌드검증-명령)를 따른다. 검증·작업 재개 증거는 development_next_steps에서 관리한다.

Codex 지침은 실행 시 구성되므로 편집 즉시 현재 세션에 재적용된다고 가정하지 않는다. 같은 위치의 override, 작업 디렉터리, 실제 로드한 지침 경로를 새 세션에서 확인한다. 저장소 스킬은 `.agents/skills` 아래에서 발견된다. 근거: [공식 AGENTS 안내](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [공식 스킬 안내](https://learn.chatgpt.com/docs/build-skills).
