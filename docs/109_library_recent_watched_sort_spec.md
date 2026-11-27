# 109. 라이브러리 최근 시청순

작성일: 2026-11-27. 기준: `2fe1470`과 108번 카드 개선이 적용된 로컬 작업트리.
READ FIRST: [공통 UI 규칙](00_ui_style_rules.md), [시즌 등록](17_season_library_tracking_spec.md), [목록 조회](72_library_row_limit_and_redundant_reads_fixes_spec.md), [목록 복귀](104_navigation_return_and_draft_fixes_spec.md), [마지막 회차 카드](108_library_last_watched_episode_spec.md).

## 1. 문제

라이브러리에서 최근에 시청 기록을 남긴 작품부터 찾을 정렬이 없다. 기존 최신순/오래된순은 작품 공개 연월 기준이다.

## 2. 원인

`LibraryFilterState`와 URL parser, 두 필터 UI는 공용 DateSortOrder의 latest/oldest만 허용한다. `filterLibraryItems`는 공개일 정렬만 한다. 108의 last_watched_episode는 회차 연결이나 동률이 미확정이면 null이므로 최근 시각 정렬 키로 재사용할 수 없다.

## 3. 재현

서버 두 번째 페이지에 가장 최근에 체크한 작품을 두고 라이브러리를 연다. 최근 시청순 선택지가 없고 `sort=recently_watched`도 latest로 정규화된다. 수정일/공개일/최대 회차를 시청 시각으로 사용하면 잘못된 순서다.

## 4. 설계 결정

- D-1: 라이브러리 전용 recently_watched를 추가한다. 공용 DateSortOrder와 기존 공개 연월 latest/oldest는 유지한다. 기본값도 latest다.
- D-2: 실제 소유 회차 기록의 `watched_at`(시청 완료 체크 시각)만 사용한다. updated_at/created_at/수동 진행 수정일/등록일/완료 상태에서 만들지 않는다. user_library_items.last_watched_at은 연도만 입력해도1월1일인 DATE이므로 정밀 시청 시각의 fallback으로 쓰지 않는다.
- D-3: `last_watched_event_at`을 회차 라벨과 독립적으로 파생한다. 작품 전체는 유효 시각이 있으면 최신 회차 join이 없어도 시각을 쓸 수 있고, 서로 다른 회차가 동시각이어도 정렬 가능하다. 시즌은 실제 시즌 귀속이 증명되는 기록만 사용하며, 귀속 미확정 후보가 더 최신이면 null이다. 같은 최신 시각의 확정 시즌 기록이 존재하면 그 시각은 확정된다. 관련 후보의 시각이 누락/잘못됐으면 임의로 앞뒤를 추정하지 않는다.
- D-4: 유효한 시각 내림차순, 시각 없음은 아래, 동률과 시각 없음 사이에서는 불변 library_item_id로 결정한다. 시간대와 PostgreSQL 소수 초를 보존하고 입력/수정일 순서에 의존하지 않는다.
- D-5: 서버 전체 라이브러리 페이지→전체 메타데이터 배치→필터·전체 정렬→UI slice 순서를 보존한다. 카드별 요청·새 DB 쓰기·스키마 변경은 없다. URL/탭·계정별 탐색 문맥의 정렬을 함께 복원한다.

## 5. 기각한 대안

회차 객체의 유무를 시각의 유무로 취급하거나, 첫 UI 페이지 안에서만 정렬하거나, 수정일/수동 본 시기의 날짜를 자동 보정해 정렬하지 않는다. 최근 모드를 공용 공개일 정렬 enum에 추가하지 않는다.

## 6. 계약

LibrarySortOrder=DateSortOrder|recently_watched. 기존 sort URL과 snapshot 검증에 새 값을 허용하고 잘못된 값의 latest fallback은 유지한다. LibraryListItem.last_watched_event_at은 실제 범위가 확인된 zoned timestamp 또는 null/미제공이다. 새로운 정렬은 이 필드만 사용한다. 시간대가 없는 날짜/연도·잘못된 달력·시간은 유효 이벤트 시각이 아니다.

## 7. 데이터

108에서 추가한 기존 batch watched_at을 재사용한다. 서비스 SELECT/RPC/RLS/저장 payload/마이그레이션은 변경하지 않는다. 실제 기록 해제 시 row가 삭제되므로 현재 남은 시청 체크 기록 중 최근 시각이며 전체 재시청 이력이나 영상 재생 시각을 추적하는 기능이 아니다. 계정별 Query 키와 기존 mutation invalidation은 유지한다.

## 8. 화면

모바일 적용형 필터 시트와 태블릿/데스크톱 상세 필터에 최근 시청순을 추가한다. 선택 상태와 기존 wrapping을 유지한다. 선택 시 회차 시청 완료 체크 시각 기준, 시각이 없는 작품은 뒤에 표시됨을 설명한다. 새 컴포넌트·색·레이아웃 구간은 만들지 않는다.

## 9. 경계

영화/수동/기존 누적 진도·완료 상태만 있고 실제 시청 이벤트가 없으면 아래에 둔다. 회차 라벨이 불명확해도 실제 시각은 독립적으로 정렬 가능하다. 시즌/계정·동률·잘못된 저장 상태는 D-3~D-4를 따른다. 현재 비활성 공유 기능의 서버 계약은 공개일 정렬만 허용하므로 최근 모드에서는 서버로 보내거나 다른 순서로 바꿔 보내지 않고 지원 안내를 한다. 기존 두 모드의 공유 동작은 유지한다.

## 10. 테스트 표

| ID | 입력 | 기대/방법 |
| --- | --- | --- |
| T-1 | 실제 시각 역순, 시간대, microseconds, epoch0, 동률/누락, 편집일·입력 순서만 변경 | 순수 정렬은 시각/불변 ID 기준, 입력 불변 |
| T-2 | whole/시즌별·unknown join·동시각 다른 회차·unknown 최신/동률·시각 누락·영화·DATE only | 시각과 확정 회차 분리·추정 없음, 기존108 문구 회귀 |
| T-3 | 최근 모드 URL/snapshot·잘못된 값·검색/유형/장르/연도/상태·기존 공개일 정렬 | 순수 계약/기존 테스트, 기본값 유지 |
| T-4 | 320×640·390×844·768×1024·1440×900, 목록·갤러리 | 실제 옵션 선택·모바일 취소/적용·설명·줄바꿈/선택/클릭·넘침0 |
| T-5 | 1000행 초과·두 번째 서버 페이지에 가장 최근 작품 | 두 서버 페이지/전체 batch 후 첫 UI 항목이 실제 최신; UI slice 전 전체 정렬 |
| T-6 | 검색/필터·다른 정렬 전환·상세 헤더/브라우저 Back/Forward·새로고침 | 새 sort URL/문맥 복원, 새 정렬에 낡은 검색 원점 강제 없음 |
| T-7 | 기록 수정만/실제 시청 갱신·계정 전환과 늦은 이전 응답 | 편집만으로 순위 변화0, 실제 이벤트 시각 반영·계정 격리 |
| T-8 | 실제 query 기록·기존 저장/108 문구·필수 검사 | 카드별 추가 요청/표시 쓰기0; npm test·typecheck·lint·격리 export, diff/원본 보존 |
| N-1 | iOS/Android/Safari·실기기·운영 DB/RLS·호스팅 | 이번 headless 합성과 구분해 미검증으로 보고 |

표의 모든 행을 자동/수동 결과 또는 미실행 이유에 대응시킨다.

## 11. 변경 파일

`src/utils/librarySort.ts`, `src/utils/librarySort.test.ts`, `src/utils/libraryProgress.ts`, `src/utils/libraryFilters.ts`, `src/utils/libraryRouteParams.ts`, `src/types/library.ts`, `app/(tabs)/library.tsx`, `src/components/library/LibraryFilterBottomSheet.tsx`, `scripts/qa/libraryRecentWatched.cjs`, 이 명세·문서 목차·08 데이터 흐름·11 화면 계약·작업 기록.

## 12. 범위 밖

기존 시청 이벤트 신설/이관·미상 시각 추정·모든 시청 이력 보관·기본 정렬/공개일 의미 변경·공유 서버 기능 확장·핀 테스트 재개·운영 접근·커밋·푸시·배포·Mac GUI는 제외한다.

## 13. 검증 환경과 한계

기존 Node24·headless Chromium과 합성 raw PostgREST 응답·격리 export만 사용한다. 실제 계산된 정렬 키는 fixture에 주입하지 않는다. `SCENENOTE_PLAYWRIGHT_MODULE`, `SCENENOTE_CHROMIUM_EXECUTABLE`, `SCENENOTE_UI_WEB_ROOT`, `SCENENOTE_QA_VERCEL_CONFIG`, `SCENENOTE_UI_ARTIFACTS`를 해당 격리 경로로 지정해 `node --test scripts/qa/libraryRecentWatched.cjs`를 실행한다. 산출물은 합성 public 설정이며 테스트 결과는 저장소 밖에 둔다. QA는 loopback OS 임시 포트로 병행 서버와 분리하고 자신이 시작한 서버/브라우저만 닫는다. 실제 운영 시각/기기/클라이언트 시계 정확성을 보증하지 않는다. 이전 SCNINT 후보와 원본의 비대상 변경은 보존한다.

## 14. Codex 실행 지시

ROLE & GOAL: D-1~D-5에 따라 최근 시청순을 추가한다. READ FIRST와 AGENTS.md, 11장의 파일을 확인한다. STEP1 작업 경로/HEAD/dirty·기존 last-card 기능과 원본 해시, 잘못된 새 URL fallback/없는 선택지의 기준선을 기록한다. STEP2 격리 소스에 최소 구현과 순수 회귀를 추가하고 10장 전체를 실제 진입점에서 검증한다. STEP3 대상 원본 해시를 다시 확인한 뒤 충돌 없는 승인 범위만 로컬 반영한다. 명령은 npm test·npm run typecheck·npm run lint, 합성 공개 환경값의 npm run build와 headless QA다. DoD는 전체 정렬·실제 이벤트/회차 분리·수정일 무관·시즌/계정 경계·기존 순서/복귀 보존·요청/쓰기 증가0·비대상/인덱스 보존이다. 결과에 파일·실패/통과·실제 앱 검사·제약·원본 반영을 보고한다. 운영/키/스키마/설정·Mac 화면·기존 서버·Git stage/commit/push·배포는 금지한다.
