# 97. 회차 핀의 작품 범위 정정

작성일: 2026-11-26 KST. 기준: `2fe1470`과 기존 미커밋 변경.
READ FIRST: [공통 UI 규칙](00_ui_style_rules.md), [화면 QA](11_screen_implementation_spec.md)의 SCR-009·011, [핀 UX](09_timeline_pin_ux.md), [핀 정합성](73_project_integrity_fixes_spec.md)의 D-7, [입력 보존](96_input_draft_and_time_controls_fixes_spec.md).

## 1. 문제

작품 A의 핀 주소에 작품 B의 회차 ID가 남으면 A의 제목 아래 B의 핀을 표시한다. 사용자가 보고 있는 작품과 핀의 맥락이 달라진다.

## 2. 원인

`app/content/[id]/pins.tsx`는 회차 핀 훅에 회차 ID만 전달했다. `getPinsByEpisode`의 조회와 `queryKeys.pins.byEpisode`도 작품 ID가 없어 B의 회차 캐시를 A 화면에서 그대로 사용할 수 있었다.

## 3. 재현

검색→B 상세→에피소드 보기→1화 핀을 열어 캐시를 채운다. A 상세에서도 회차 핀을 확인한 뒤, 같은 클라이언트에서 `/content/A/pins?episodeId=B의1화ID`를 연다. A 제목과 B의 메모가 함께 나타난다. 반대 조합도 같다.

## 4. 설계 결정

- D-1: 화면→훅→서비스의 회차 핀 조회에 작품 ID·회차 ID를 필수 인자로 전달한다. `timeline_pins`의 두 열에 동일성 조건을 함께 적용한다. 계정이 없거나 어느 ID가 없으면 자동 조회하지 않는다.
- D-2: 회차 캐시는 계정·작품·회차를 모두 포함한다. 생성·편집 성공의 무효화도 동일한 키를 사용한다. 기존 전체/작품/태그/통계 무효화와 삭제의 전체 핀 처리를 보존한다.
- D-3: 잘못 조합된 작품/회차 주소는 해당 조합의 핀이 없는 상태로 표시한다. 다른 작품으로 자동 전환하거나 회차를 추측하지 않는다. 핀 추가는 기존 `getPinContext`의 작품/회차 확인과 저장 RPC 검증을 유지한다.
- D-4: 동일 회차·동일 시간의 복수 핀, 시간 오름차순·같은 시간의 생성순, 시간 미지정, 메모·태그·스포일러·최근 입력 UI를 보존한다. 저장 형식·데이터를 바꾸지 않는다.

## 5. 기각한 대안

렌더링 후 다른 작품 핀만 숨기면 잘못된 캐시와 조회는 남는다. 모든 회차/핀을 읽어 합치거나 추가 맥락 조회를 반복할 필요도 없다. 현재 저장 계약의 정정을 위해 스키마·백필·권한 변경은 하지 않는다.

## 6. 계약

`getPinsByEpisode(contentId, episodeId)`와 `usePinsByEpisode(contentId, episodeId)`를 사용한다. 캐시 키는 `byEpisode(userId, contentId, episodeId)`다. 유효한 작품·회차의 기존 정렬·매핑·제목 보정과 오류 전달은 유지한다.

## 7. 데이터

SQL·RLS·RPC·설정 변경 없음. 영화 핀은 `episode_id=null`, 시리즈 핀은 저장된 회차를 유지한다. 합성 검증에서만 로컬 메모리 fixture를 편집하고 운영 데이터는 읽거나 쓰지 않는다.

## 8. 화면

작품 상세→회차 선택→핀 목록의 기존 화면을 유지한다. 정상 경로에서는 선택한 작품의 회차와 핀을 표시하고, 불일치 주소에서는 다른 작품의 핀을 표시하지 않는다. 새 경고 UI나 자동 이동은 추가하지 않는다. UI-1~UI-13을 적용한다.

## 9. 경계

같은 회차 번호라도 서로 다른 작품의 ID를 섞지 않는다. 빈 회차·잘못된 주소는 다른 작품 캐시로 보충하지 않는다. 핀 생성·편집·삭제 후 기존 범위의 캐시 갱신을 유지한다.

## 10. 테스트 표

| ID | 입력 | 기대 |
| --- | --- | --- |
| T-1 | 합성 Query 캐시의 같은 계정·작품/다른 회차, 같은 회차/다른 작품, 다른 계정 | 서로 다른 캐시. 특정 조합 무효화가 이웃 캐시를 오염하지 않음 |
| T-2 | Chrome 360·390·1440px, 검색→B 상세→회차→핀→뒤로→A 상세→회차→핀 | 선택 회차의 content·season 조회, 주소·헤더·핀 모두 현재 작품과 일치 |
| T-3 | 같은 클라이언트에서 B 캐시 후 A/B회차, A 캐시 후 B/A회차 주소 | 다른 작품의 핀0건. 유효 조합으로 복귀하면 올바른 기존 핀 복원 |
| T-4 | A 1화에 같은872초 핀2개와 시간 미지정 핀, 다른 회차 핀 | 3개 모두 유지, 시간·생성순 유지, 다른 회차 핀은 섞이지 않음 |
| T-5 | A 핀의 메모만 편집 후 목록 복귀 | 목록에 수정 메모 반영, 872초·핀ID 유지, 다른 기존 핀 전부 불변. 회차 핀 요청에는 두 ID 포함 |
| T-6 | 기존 `pinInputJourney.cjs`, `searchProgressJourney.cjs` | 최근 시간 지우기·실패/재시도·취소·초점 및 회차 초안/복원 회귀 통과 |
| N-1 | iOS·Android·Safari 및 실제 DB | 가능한 환경에서 별도 확인. 로컬 합성 웹 결과와 구분해 보고 |

모든 행을 검증 결과 또는 미실행 이유에 대응시킨다.

## 11. 변경 파일

`app/content/[id]/pins.tsx`, `src/hooks/useTimelinePins.ts`, `src/services/pins.ts`, `src/lib/query.ts`, `src/lib/query.test.ts`, `scripts/qa/pinScopeJourney.cjs`, 08 아키텍처의 핀 경로·문서 목차·작업 기록과 이 명세.

## 12. 범위 밖

일반 핀 탭·배우 탐색·추천·인증·다른 사용자 기록·스키마/설정·데이터 복구·운영 확인·커밋/push/배포는 제외한다. RPC를 거치지 않은 과거 불일치 행의 복구도 포함하지 않는다.

## 13. 확실하지 않음·검증 환경

초기 DDL은 작품/회차의 개별 FK이며, 현 RPC와 폼이 소유 작품을 확인한다. 이번 수정은 기존 저장값을 읽는 범위를 좁히며 과거 비정상 행의 무결성이나 실제 RLS를 증명하지 않는다. [Supabase eq 문서](https://supabase.com/docs/reference/javascript/eq)와 변경 요약을 확인했고 API 버전·의존성은 바꾸지 않는다.

브라우저 검사는 95번 13장의 기존 Playwright·Chrome과 `SCENENOTE_UI_WEB_ROOT`·`SCENENOTE_UI_ARTIFACTS`를 사용한다. 합성 공개 API 값으로 임시 소스 복사본을 export하고 8081 자체 서버에서만 실행한다. 기존 서버가 있으면 종료하지 않는다. 세 QA 파일은 같은 포트를 사용하므로 순서대로 실행한다.

## 14. Codex 실행 지시

기존 dirty 상태와 READ FIRST를 확인하고 D-1~D-4·11장 파일만 적용한다. `scenenote-verify`로 `src/lib/query.test.ts`를 먼저 검증한 뒤 완료 시 `npm test`·`npm run typecheck`·`npm run lint`를 실행한다. 합성 export에서 `node --test scripts/qa/pinScopeJourney.cjs`, 기존 두 QA 파일을 순서대로 실행해 10장 전부를 대응시킨다. UI-13.2 토큰·Alert 검사0줄과 웹/앱 결과를 구분해 보고한다. 현재 사용자 변경·실행 서버를 보존하고 운영 접근·설정/스키마 변경·커밋·push·배포하지 않는다.
