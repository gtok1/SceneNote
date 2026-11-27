# SceneNote 배포 전 검증·변경 범위 검토

검증일: 2026-11-26 KST. 시작 HEAD: `2fe1470b2a1c7c20a96b38f5a3cd8f841724505e`.

**판정:** 현재 전체 작업트리의 합성 회귀·자동 검사·격리 웹 빌드는 통과했다. 실제 배포 범위는 혼합 hunk와 조건부 의존성을 선택한 뒤 그 조합으로 다시 검증해야 한다. 제품 동작 수정·stage·commit·push·배포는 하지 않았다.

시작 상태는 tracked 변경61경로, 미추적 코드/테스트/문서27경로, 내용 미확인 첨부2개다. 작성자나 개인 소유권은 추정하지 않았다. 이번 ⑮는 이 보고서와 문서 목차/작업 기록만 남긴다.

## 실제 검증

| 검사 | 결과 |
| --- | --- |
| 전체 npm test | 2,006/2,006, 실패·skip0, 종료0 |
| npm run typecheck | 종료0. 루트 검사는 Edge Functions 전체 타입 검사를 포함하지 않음 |
| npm run lint | 오류0, 기존 EpisodeProgressCard exhaustive-deps 경고1, 종료0 |
| 새 격리 npm run build | 종료0. Node24.22.2·현재 전체 소스·기존 node_modules 사용, 새 설치 없음 |
| 검색 해제·조건/탭·지연 GET·삭제 fallback | 22/22 |
| 검색→시즌2 회차→핀 시간/메모→실패 재시도→새로고침 | 3/3 |
| 시즌/전체·수동·완료/보는 중·핀 보존 | 6/6 |
| 두 작품/회차의 조회·캐시·편집 범위 | 3/3 |
| 핀 시간 오류/지우기/초점·취소·재시도·저장 복원 | 5/5 |
| 검색 조건·회차 초안/상태 확인·실패·복원 | 2/2 |
| 인물 직접 접속/새로고침·앱 내 이동·로딩/없음/실패 | 3/3 |

합계 **headless 44/44, 실패·skip0**. 103번의 엄격한 검색 해제를 다시 통과했고, 102번 통합32행도 **5750→5750px**, `filterClearRestored:true`를 확인했다. 실제 지연 GET gate6개 도착을 확인했다. 합성 API 밖 요청·페이지 오류·실제 API 쓰기는 없었다.

별도 headless Chromium151.0.7922.34를 사용했다. 검색 복원은 S24 360×780 터치 에뮬레이션/데스크톱1440×900, 통합 흐름은320·360·390px 터치 에뮬레이션이다. 나머지 QA의 좁은 폭은 데스크톱 Chromium viewport다. 핀 입력은320·375·390·768·1440, 시즌/작품 범위는360·390·1440, 인물은375·768·1440이다.

사용자 Mac 화면·창·실제 탭·OS 입력·캡처·CUA/Safari/시뮬레이터는 사용하지 않았다. QA6개의 screenshot19개 statement만 임시 복사본에서 제거하고 assertion/fixture/탐색은 유지했다. 전용 headless QA는 원본 그대로 실행했다. AST·원본/복사본 해시를 남겼고 생성 이미지/동영상0이다. clock·visibility·마우스/키보드·터치는 headless renderer 내부 합성 이벤트다.

## A: 배포 소스 후보의 관련 hunk

소스 검토/반영 후보이며 원본 TS·테스트·문서를 정적 호스트에 업로드하라는 목록이 아니다. 로컬 vercel.json은 npm run build와 dist를 선언한다. 실제 배포는 수행하지 않았다.

| 묶음 | 함께 확인할 파일·변경 |
| --- | --- |
| 진행·입력95/96/101 | app/content/[id].tsx, EpisodeProgressCard.tsx, PinComposer.tsx, TimecodeInput.tsx |
| 회차 핀97 | app/content/[id]/pins.tsx, useTimelinePins.ts, services/pins.ts, query.ts의 byEpisode·생성/편집 무효화 hunk, 신규 query.test.ts |
| 인물 첫 렌더98 | app/people/[id].tsx의 useHydrated import·호출·초기 분기 |
| 시즌99·필터 예외102·검색 복원103 | library.tsx의 해당 hunk, 신규 useLibrarySearchReturn.ts, librarySearchReturn.ts/.test.ts |
| 테스트 발견100 | package.json test, 신규 scripts/run-tests.cjs·scripts/testDiscovery.test.ts를 한 묶음으로 유지 |
| 검증·인수인계 | 95~103 명세9개, scripts/qa/7개, 정책/캐시 테스트, 관련 README·목차·작업 기록 절 |

## B: 선택한 caller에 따른 실제 의존성

| 선택 | 필요한 연결 / 주의 |
| --- | --- |
| 최신 library/content 전체 | 신규 useLibraryRouteParams.ts, libraryFilters.ts 기본값/타입, LibraryFilterBottomSheet의 draft/onReset 계약, 관련 libraryRouteParams.test.ts |
| 현재 회차 화면 | episodes.tsx와 EpisodeSelector.tsx의 listNotice·progress undefined/실패 계약 |
| query/useTimelinePins 전체 | 97 외 기존 single(userId,pinId)도 실림. app/pins/[id].tsx의 usePin(userId,id)·계정별 폼 key와 pinDetailState.test.ts도 필요 |
| 최신 검색 variant/header | 신규 searchHeaderLayout.ts/.test.ts, homeLayout export, recommendationLayout.ts/.test.ts, 두 GalleryCard, LoadingSkeleton, searchRecommendationPolicy.test.ts |
| 최신 검색 필터 caller | ContentSearchBar의 SearchExamples/ReactNode examples, FilterSheet의 applyError, YearSelect의 disabled 계약 hunk. YearSelect 모달 전면 변경까지 필수인 것은 아님 |
| sheetPanel 사용 hunk | theme.ts의 sheetPanel export. 모든 sibling 시트 수정이 필수가 되지는 않음 |

특히 library.tsx·app/content/[id].tsx·useTimelinePins.ts·query.ts·app/search.tsx·YearSelect.tsx·FilterSheet.tsx는 혼합 파일이다. app/search.tsx 등은97 baseline 이후 해시가 같아95~103 후속 신규로 분류하지 않았다. hunk를 줄이거나 조합을 바꾸면 이번에 검증한 전체 작업트리와 달라진다.

## C: 별도 범위의 기존 변경

| 묶음 | 자동 포함하지 않을 기존 변경 |
| --- | --- |
| 인증 | 인증4화면·신규 useAuthFormSubmit.ts/.test.ts. 인증 화면 전체를 포함하면 훅은 필수지만95~103 핵심과 별도 |
| 일반 탭/핀/인물 | people/pins/profile 탭, peopleScreen.ts/.test.ts, pinListUi.ts/.test.ts, PinFilterPanel |
| 감상/공유 | ContentReviewEditor, RatingInput, LibraryShareScreenContent, reviewDraft.test.ts |
| 빠른 보기 credits | 두 QuickViewModal은 최신 검색 variant의 필수 caller 계약이 아님. 새 credits를 선택할 때만 recommendationCast.ts/.test.ts의 quickViewCredits·limit 확장을 함께 포함 |
| 독립 시트 UI | ThemeReductionSheet, RecommendationExclusionSheet, YearSelect의 별도 배치/안전 영역. optional applyError 때문에 모두 포함해야 하는 것은 아님 |
| 운영 지침 | AGENTS·CLAUDE·scenenote-verify 스킬의 기존 최적화는 runtime 묶음과 별도 검토 |

C는 잘못된 변경이나 다른 작성자의 작업으로 판정한 뜻이 아니다. 이번95~103 목적과 별도인 기능/운영 변경이다. 전체 checkout 통과는 C의 모든 인증·공유·추천 UI를 실사용 검증했다는 뜻도 아니다.

## 문서·미확인 자료

README, docs/08·11·28, 목차·기록은 관련/기존 설명이 섞여 해당 절을 검토한다. docs/08의403·1733·1873행에는 실제3인자와 다른2인자 byEpisode 예제가 남아 있다. 실행 결함이 아닌 문서 정확성 보완 항목이며 이번에 원본을 고치지 않았다.

.codex-attachments/의 JPG2개는 내용·소유·용도 미확인이다. 이미지를 열지 않았고 배포 후보에서 제외한다.

## 파일별 전체 인벤토리

시작 시88개 코드/테스트/문서 경로를 빠짐없이 분류했다. 첨부2개는 위의 미확인 묶음이다. 파일 전체 자동선택 지시가 아니며 혼합 hunk·조건부 의존 표와 함께 읽는다.

### A - Core runtime (12)

| Path | Status / scope note |
| --- | --- |
| `app/(tabs)/library.tsx` | tracked modified / 이전 route/filter UI와99/102/103 혼합; 전체선택시B library 의존 필요 |
| `app/content/[id].tsx` | tracked modified / 95 hydration/status와이전route params caller 혼합 |
| `app/content/[id]/pins.tsx` | tracked modified |
| `app/people/[id].tsx` | tracked modified |
| `src/components/content/EpisodeProgressCard.tsx` | tracked modified |
| `src/components/pins/PinComposer.tsx` | tracked modified |
| `src/components/pins/TimecodeInput.tsx` | tracked modified |
| `src/hooks/useTimelinePins.ts` | tracked modified / 97 byEpisode 외 기존 single/cache 무효화 포함 |
| `src/lib/query.ts` | tracked modified / 97 byEpisode 외 기존 single(userId,pinId) 포함 |
| `src/services/pins.ts` | tracked modified |
| `src/hooks/useLibrarySearchReturn.ts` | **untracked - include when selected** |
| `src/utils/librarySearchReturn.ts` | **untracked - include when selected** |

### A - Verification and specifications (21)

| Path | Status / scope note |
| --- | --- |
| `docs/100_recursive_test_discovery_fixes_spec.md` | **untracked - include when selected** |
| `docs/101_mobile_input_focus_feedback_fixes_spec.md` | **untracked - include when selected** |
| `docs/102_mobile_library_filter_layout_fixes_spec.md` | **untracked - include when selected** |
| `docs/103_library_search_return_fixes_spec.md` | **untracked - include when selected** |
| `docs/95_progress_draft_and_status_confirmation_fixes_spec.md` | **untracked - include when selected** |
| `docs/96_input_draft_and_time_controls_fixes_spec.md` | **untracked - include when selected** |
| `docs/97_episode_pin_content_scope_fixes_spec.md` | **untracked - include when selected** |
| `docs/98_person_detail_hydration_fixes_spec.md` | **untracked - include when selected** |
| `docs/99_season_progress_completion_suggestion_fixes_spec.md` | **untracked - include when selected** |
| `scripts/qa/librarySearchReturnJourney.cjs` | **untracked - include when selected** |
| `scripts/qa/mobileIntegratedJourney.cjs` | **untracked - include when selected** |
| `scripts/qa/personHydrationJourney.cjs` | **untracked - include when selected** |
| `scripts/qa/pinInputJourney.cjs` | **untracked - include when selected** |
| `scripts/qa/pinScopeJourney.cjs` | **untracked - include when selected** |
| `scripts/qa/searchProgressJourney.cjs` | **untracked - include when selected** |
| `scripts/qa/seasonProgressJourney.cjs` | **untracked - include when selected** |
| `package.json` | tracked modified |
| `scripts/run-tests.cjs` | **untracked - include when selected** |
| `scripts/testDiscovery.test.ts` | **untracked - include when selected** |
| `src/lib/query.test.ts` | **untracked - include when selected** |
| `src/utils/librarySearchReturn.test.ts` | **untracked - include when selected** |

### B - Conditional dependencies (22)

| Path | Status / scope note |
| --- | --- |
| `src/hooks/useLibraryRouteParams.ts` | **untracked - include when selected** |
| `src/utils/libraryFilters.ts` | tracked modified |
| `src/components/library/LibraryFilterBottomSheet.tsx` | tracked modified |
| `src/utils/libraryRouteParams.test.ts` | tracked modified |
| `app/content/[id]/episodes.tsx` | tracked modified |
| `src/components/content/EpisodeSelector.tsx` | tracked modified |
| `app/pins/[id].tsx` | tracked modified |
| `src/utils/pinDetailState.test.ts` | tracked modified |
| `app/search.tsx` | tracked modified / 기존header/variant/filter재시도 공유UI; 95~103후속 신규로분류하지않음 |
| `src/utils/searchHeaderLayout.ts` | **untracked - include when selected** |
| `src/utils/searchHeaderLayout.test.ts` | **untracked - include when selected** |
| `src/utils/homeLayout.ts` | tracked modified |
| `src/utils/recommendationLayout.ts` | tracked modified |
| `src/utils/recommendationLayout.test.ts` | tracked modified |
| `src/utils/searchRecommendationPolicy.test.ts` | tracked modified |
| `src/components/content/ContentSearchBar.tsx` | tracked modified |
| `src/components/common/LoadingSkeleton.tsx` | tracked modified |
| `src/components/content/PersonalizedRecommendationGalleryCard.tsx` | tracked modified |
| `src/components/content/SearchResultGalleryCard.tsx` | tracked modified |
| `src/components/common/FilterSheet.tsx` | tracked modified / applyError 계약hunk와sheet스타일 구분 |
| `src/components/common/YearSelect.tsx` | tracked modified / disabled 계약hunk와독립 모달/안전영역 변경 구분 |
| `src/constants/theme.ts` | tracked modified |

### C - Separate existing changes (27)

| Path | Status / scope note |
| --- | --- |
| `.agents/skills/scenenote-verify/SKILL.md` | tracked modified |
| `AGENTS.md` | tracked modified |
| `CLAUDE.md` | tracked modified |
| `app/(auth)/forgot-password.tsx` | tracked modified |
| `app/(auth)/reset-password.tsx` | tracked modified |
| `app/(auth)/sign-in.tsx` | tracked modified |
| `app/(auth)/sign-up.tsx` | tracked modified |
| `src/hooks/useAuthFormSubmit.ts` | **untracked - include when selected** |
| `src/hooks/useAuthFormSubmit.test.ts` | **untracked - include when selected** |
| `app/(tabs)/people.tsx` | tracked modified |
| `app/(tabs)/pins.tsx` | tracked modified |
| `app/(tabs)/profile.tsx` | tracked modified |
| `src/utils/peopleScreen.ts` | tracked modified |
| `src/utils/peopleScreen.test.ts` | tracked modified |
| `src/utils/pinListUi.ts` | tracked modified |
| `src/utils/pinListUi.test.ts` | tracked modified |
| `src/components/pins/PinFilterPanel.tsx` | tracked modified |
| `src/components/content/ContentReviewEditor.tsx` | tracked modified |
| `src/components/form/RatingInput.tsx` | tracked modified |
| `src/components/library/LibraryShareScreenContent.tsx` | tracked modified |
| `src/utils/reviewDraft.test.ts` | tracked modified |
| `src/components/content/RecommendationQuickViewModal.tsx` | tracked modified |
| `src/components/content/SimilarContentQuickViewModal.tsx` | tracked modified |
| `src/components/content/ThemeReductionSheet.tsx` | tracked modified |
| `src/components/content/RecommendationExclusionSheet.tsx` | tracked modified |
| `src/utils/recommendationCast.ts` | tracked modified |
| `src/utils/recommendationCast.test.ts` | tracked modified |

### M - Document sections (6)

| Path | Status / scope note |
| --- | --- |
| `README.md` | tracked modified |
| `docs/08_frontend_architecture.md` | tracked modified |
| `docs/11_screen_implementation_spec.md` | tracked modified |
| `docs/28_recommendation_scroll_pagination_fixes_spec.md` | tracked modified |
| `docs/README.md` | tracked modified |
| `docs/development_next_steps.md` | tracked modified |


## 배포 전 남은 확인

1. A의 포함 hunk와 B의 실제 의존을 고정하고 C 포함 여부를 분리한다. 미추적 runtime 모듈·runner를 누락하지 않는다.
2. 그 선별 조합을 별도 임시 checkout에서 다시 검증한다. **이번에는 전체 dirty checkout만 검증했고 선별 조합을 재구성하지 않았다.**
3. 실제 호스팅의 install/build Node·공개 환경값·정적 rewrite를 별도 확인한다. 로컬 GitHub workflow 파일은 없고 원격 설정은 읽지 않았다. 이번에는 새 npm install을 하지 않았다.
4. 운영의 기존 save_timeline_pin/RPC·RLS·실제 저장/복원·서버 저장 후 응답 유실의 중복 방지는 미검증이다. 합성503은 저장 전 실패다. DB/Edge/lockfile/Vercel/app 설정 diff는 없어 새 서버 배포가 필요하다는 근거는 없다.
5. 실제 기기·OS 키보드/IME·안전 영역·큰 글자·낭독은 미검증이다. 기존 린트 경고1과 docs/08 예제도 별도 정리한다.

## 검증 증거와 보존

임시 scenenote-predeploy-7vynaoej의 scope-inventory.json, source-hashes-before.json, index-before.bin, no-capture-adapters.json, qa-summary.json, QA별 log/JSON, build.log. 자동 로그는 scenenote-verify-g2v24lrv/{test,typecheck,lint}.log다.

검증 전697파일과 Git index를 대조했다. 보고서 작성 후에는 이 파일·목차·작업 기록만 허용 변경으로 확인한다. 제품·원본 QA·사용자 변경·기존 서버·신뢰/계정/전역 설정은 변경하지 않았다. 운영·유료 API·stage·commit·push·배포는 수행하지 않았다.
