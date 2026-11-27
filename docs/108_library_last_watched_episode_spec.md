# 108. 라이브러리 카드의 마지막 시청 시즌·회차

작성일: 2026-11-27. 기준: `2fe1470`과 기존 로컬 변경, 운영 소스 후보 SCNINT-9fb27fdbc5f3 비교.
READ FIRST: [공통 UI 규칙](00_ui_style_rules.md), [시즌 등록](17_season_library_tracking_spec.md), [수동 진도](12_episode_progress_spec.md), [시즌 범위 정정](99_season_progress_completion_suggestion_fixes_spec.md), [목록 복귀](104_navigation_return_and_draft_fixes_spec.md).

## 1. 문제

라이브러리 카드에서 실제 마지막으로 본 시즌·회차를 알기 어렵다. 기존 다음 회차/누적 진도는 시간상 마지막 시청 기록이 아니다.

## 2. 원인

`enrichLibraryMetadata`의 기존 일괄 진행 조회는 `watched_at`을 읽지 않는다. `getLibraryProgressFields`는 최대 누적 회차를 계산하고 두 카드가 계속 보기만 표시한다.

## 3. 재현

같은 작품의 오래된 시즌2·9화와 더 최근 시즌1·2화 시청 기록을 합성 데이터로 둔다. 목록·갤러리 모두 마지막 시즌1·2화가 표시되지 않는다. 최고 시즌/회차를 새 문구로 사용하면 틀린다.

## 4. 설계 결정

- D-1: 실제 `user_episode_progress.watched_at`이 가장 최근인 회차만 사용한다. 최대 회차, 수정 시각, 수동 누적 진도, 완료 상태에서 추정하지 않는다. 같은 시각에 서로 다른 회차면 확정하지 않는다.
- D-2: 기존 배치 조회에 시각 필드만 추가한다. 실제 회차와 해당 작품의 실제 시즌 ID/번호가 연결되고 카드의 등록 범위에 속할 때만 파생한다. AniList 별도 작품의 실제 시즌 번호를 등록상의 시즌명에서 추측하지 않는다.
- D-3: 최신 후보의 시각/연결 정보가 없으면 오래된 회차를 마지막이라고 대신 표시하지 않는다. 수동만·미시청·영화는 기존 UI를 유지한다. 실제 기록이 있으면 완료 배지와도 독립적으로 표시한다.
- D-4: 표시만 추가한다. 기존 누적 진도·다음 회차·수동 포인터·저장·쿼리 키·계정 격리·목록 복귀는 유지한다. 카드별 추가 조회나 쓰기는 만들지 않는다.

## 5. 기각한 대안

최대 시즌/회차를 마지막으로 쓰거나 누적 수치를 시즌으로 역산하지 않는다. 카드별 회차 조회와 별도 마지막 시청 컬럼/마이그레이션도 필요하지 않다.

## 6. 계약

`LibraryListItem.last_watched_episode`는 실제 episode_id·season_number·episode_number·watched_at 또는 null/미제공이다. 수동 포인터의 갱신 시각은 회차 체크 후 동기화에도 바뀌므로 최근 시청 판정에 쓰지 않는다. 문구는 `시즌 1 · 2화까지 시청`, 접근성 이름은 `마지막 시청: 시즌 1 · 2화까지 시청`이다.

## 7. 데이터

기존 소유자 RLS와 사용자별 Query 캐시를 사용한다. 스키마/RPC/RLS/저장 payload 변경 없음. 기존 배치·페이지 처리와 오류 처리를 유지한다.

## 8. 화면

라이브러리 목록·갤러리 카드 안에 보조 문구를 추가한다. 기존 토큰·숫자 고정폭·자동 줄바꿈을 사용하고 새 버튼은 추가하지 않는다. 목록 카드의 가변 본문은 minWidth=0으로 둔다.

## 9. 경계

다른 시즌의 기록은 해당 시즌 카드의 최신 기록이 아니다. 실제 회차 연결 없음, 시각 누락/동률, 다른 작품 연결은 보수적으로 숨긴다. 단일 실제 시즌은 확정 번호를 표시한다. 계정 전환·조회 갱신은 기존 캐시 경로를 사용한다.

## 10. 테스트 표

| ID | 입력 | 기대/검증 |
| --- | --- | --- |
| T-1 | 과거 S2E9→최근 S1E2, 시간대·배열 순서·수정 시각 차이 | 시청 시각 기준 S1E2, 기존 최대/다음 진도 불변; 순수 회귀 |
| T-2 | 실제 회차 없음·최신 연결/시각 없음·다른 회차 동시각·수동만·미시청·영화 | 새 문구 없음, 기존 동작 보존; 순수/헤드리스 |
| T-3 | 작품 전체·시즌별 등록·AniList 실제 단일 시즌·완료 | 등록 범위·실제 번호·완료 상태 보존; 순수/헤드리스 |
| T-4 | 목록·갤러리, 320×640·390×844·768×1024·1440×900 | 문구·접근성 이름·넘침·클릭 가능 여부; 헤드리스 |
| T-5 | 시청 기록 변경 뒤 갱신·다른 계정·상세 왕복 | 새 실제 기록 반영·다른 계정 노출 없음·기존 목록 복귀; 헤드리스 |
| T-6 | 복수 카드 초기 조회/전환 | 동일 배치 쿼리 수·watched_at 포함, 표시/탐색만의 쓰기0; 요청 기록 |
| T-7 | 완료 검사 | npm test·typecheck·lint·격리 합성 웹 export·원본/후보 해시 보존 |
| N-1 | 실제 iOS/Android/Safari·운영 DB/RLS·실기기 글자 확대 | 이번 headless 합성 검증 범위 밖, 미검증으로 보고 |

표의 모든 행을 실행 결과 또는 구체적 미실행 사유에 대응시킨다.

## 11. 변경 파일

`src/services/library.ts`, `src/types/library.ts`, `src/utils/libraryProgress.ts`, `src/utils/libraryProgress.test.ts`, `src/utils/lastWatchedEpisode.ts`, `src/utils/lastWatchedEpisode.test.ts`, `src/components/content/ContentCard.tsx`, `src/components/content/ContentGalleryCard.tsx`, `scripts/qa/libraryLastWatched.cjs`, 이 명세·문서 목차·08 데이터 흐름·11 화면 계약·작업 기록. 기존 테스트의 view helper는 사용하는 3필드만 받도록 타입을 좁힌다.

## 12. 범위 밖

시청 이력 테이블 신설·추정 이관·회차 체크/수동 저장 동작 변경·다른 카드나 홈 개편·기존 통합 후보 덮어쓰기·운영 접근·커밋·푸시·배포는 제외한다.

## 13. 검증 환경과 한계

별도 합성 환경과 static export·headless Chromium만 사용한다. 사용자 GUI/입력/캡처·기존 서버는 접근하지 않는다. 병행 프로젝트와 충돌하지 않도록 QA 서버는 loopback의 OS 할당 임시 포트를 쓰고 자기 서버만 닫는다. 하네스를 임시 verification 폴더에 복사하고 `SCENENOTE_PLAYWRIGHT_MODULE`, `SCENENOTE_CHROMIUM_EXECUTABLE`, `SCENENOTE_UI_WEB_ROOT`, `SCENENOTE_QA_VERCEL_CONFIG`, `SCENENOTE_UI_ARTIFACTS`를 해당 격리 경로로 지정해 `node --test libraryLastWatched.cjs`를 실행한다. 산출물은 합성 공개 환경값으로 만들고 실제 계정/키를 사용하지 않는다. 실제 Supabase·실사용 데이터의 정확성을 모의 API로 증명하지 않는다. 핀 커밋 후 응답 유실 실검증은 서비스 시작 전 중단했으며 이 기능 검증과 별개다.

## 14. Codex 실행 지시

ROLE & GOAL: D-1~D-4에 따라 실제 마지막 시청 회차를 표시하는 승인된 UI 추가를 구현한다. READ FIRST와 AGENTS.md, 11장의 파일을 먼저 확인한다. STEP1 기존 상태·후보 해시와 실패 재현을 기록한다. STEP2 격리 복사본에 11장 범위만 수정하고 10장 전체를 검증한다. STEP3 원본 대상 파일의 시작 해시를 대조한 뒤 충돌 없이 반영한다. 명령은 `npm test`, `npm run typecheck`, `npm run lint`, 합성 환경의 `npm run build`와 QA 하네스다. DoD는 실제 시각 기준·추정 금지·쿼리/쓰기 증가0·테스트 감소0·파일/인덱스/기존 변경 보존·미검증 구분이다. 결과에 변경 파일·수정 전후·검증 건수·원본 반영 여부·남은 제약을 보고한다. 운영/GUI·스테이징·커밋·푸시·배포 금지. 문제가 확정되지 않은 범위는 확장하지 않는다.
