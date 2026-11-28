# SceneNote Development Next Steps

검사 선택은 [변경 종류별 검증](../README.md#변경-종류별-검증)을 따른다. 작업 기록은 저장소 루트에서 `rg -n "^## .*docs/86" docs/development_next_steps.md`처럼 명세 번호나 기능명으로 찾는다.




## 작품 상세의 시즌 선택·공개 회차 읽기 복구 (docs/150, 2026-11-28)
- 작품 상세에서 시즌 조회 실패를 화수 없음으로 보이던 안내와 캐시 회차 갱신 실패의 수동 복구를 보완했다.
- [150](150_content_season_read_recovery_fixes_spec.md): 합성9동선·후보2341/원본2352 test/type/lint·격리 export 통과;실제commit 검사는 증거에 기록한다.
- 초안/등록 범위·저장·기존20항목/인덱스·117/출시/추천 제외 결정을 유지하며 가상31분은 실기기 경과 확인과 구분한다.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-seasonread150-zv7h394w/evidence.
- CH0 종료2/4 유지;실기기/실DB·공유 서재 모달/실네트워크 재연결 미확인,새 후속 계획은 만들지 않았다.

## 검색 결과의 유형 필터·숨김 안내와 해제 동선 (docs/149, 2026-11-28)
- 검색의 ‘필터 없이 보기’ 후 기존 토글에 초점을 유지해 숨김 작품 탐색을 이어가도록 보완했다.
- [149](149_search_hidden_filter_recovery_fixes_spec.md): 합성8동선·후보2338/원본2349 test/type/lint·격리 export 통과;실제commit 검사는 증거에 기록한다.
- 148의320px 일본드라마+상태 복귀 보충1건도 통과;기존 분류/필터·20항목/인덱스·117/출시/추천 제외 결정 유지.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-searchfilters149-0n5o5g18/evidence.
- CH0 종료2/4 유지;실기기/실DB·낭독기 미확인,새 후속 계획은 만들지 않았다.

## 일반 서재의 상태 필터·작품 복귀와 조회 복구 (docs/148, 2026-11-28)
- 일반 서재 갱신 실패의 목록 밀림과 재시도 초점 유실,상세 새로고침 뒤 오류 복귀의 위치 소모를 보완했다.
- [148](148_library_status_return_recovery_fixes_spec.md): 합성13동선·후보2338/원본2349 test/type/lint·격리 export 통과;실제commit 검사는 증거에 기록한다.
- 상태 필터/검색·기존 복원/집계·기존20항목과 인덱스·117/출시/추천 제외 결정을 보존한다.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-libraryflow148-qss1mgoc/evidence.
- CH0 종료2/4 유지;실기기/실DB·paused 오프라인은 미확인,새 후속 계획은 만들지 않았다.

## 배우 상세의 서재 상태·감상 요약과 작품 왕복 (docs/147, 2026-11-28)
- 등록 ACK 뒤 서재 GET 전 같은 작품의 상태변경/제거가 실제 행 ID를 쓰도록 연결하고 실패 복구를 보완했다.
- [147](147_person_library_status_return_fixes_spec.md): 합성13동선·후보2338/원본2349 test/type/lint·격리 export 통과;실제commit 검사는 증거에 기록한다.
- wishlist는본작품수불변이정상;집계/JSX/공용hook/서버·기존20항목/인덱스·117/출시/추천 제외 결정을 보존한다.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-actorstate147-85r91kfq/evidence.
- 챕터 CH0 종료2/4 유지;실기기/실DB·동시외부쓰기선형성 미확인,새 후속 계획은 만들지 않았다.

## 작품 상세의 라이브러리 추가·실패 복구와 화면 경계 (docs/146, 2026-11-28)
- 서재 미확인/실패를 미등록과 구분하고 옛 등록 응답의 이동/알림·키보드 재시도를 한 화면으로 보완했다.
- [146](146_content_library_add_recovery_fixes_spec.md): 최종 합성13동선·후보2338/원본2349 test/type/lint·격리 export 통과;실제commit 검사는 증거에 기록한다.
- 116 필수시즌1줄만 함께 선별하고 나머지20항목/인덱스·142/등록 정책·117/출시/추천 제외 결정을 보존한다.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-libraryadd146-29q2f1hf/evidence.
- 챕터 CH0 종료2/4 유지;실기기/실서비스·Tab순서 미확인,새 후속 계획은 만들지 않았다.

## 추천 목록의 조회·오류 복구와 탐색 유지 (docs/145, 2026-11-28)
- 추천 첫 실패를 성공0개와 구분하고 명시 재시도 초점·옛 추천의 늦은 알림을 한 화면으로 보완했다.
- [145](145_recommendation_read_recovery_fixes_spec.md): 최종 합성13동선·후보2338/원본2349 test/type/lint·격리 export 통과;실제commit 검사는 증거에 기록한다.
- 실기기/실서비스·Tab순서·필터Apply 미확인;기존21항목/인덱스·추천/제외/저장 정책·117/출시 결정을 보존한다.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-recommendations145-79qqejlq/evidence.
- 챕터 CH0 종료2/4 유지;새 독립 결함·후속 계획은 확정하지 않았고 기존 발견/결정은 그대로다.

## 핀 상세 메모·태그 편집의 저장·취소·응답 정합성 (docs/144, 2026-11-28)
- 기존 편집의 확정 응답을 정확 캐시에 반영하고 옛 편집의 후속 요청/알림을 막아 취소·재시도와 함께 보완했다.
- [144](144_pin_detail_editing_recovery_fixes_spec.md): 합성13동선·순수42·후보2338/원본2349 test/type/lint·격리 export 통과,실제commit 검사는 증거에 기록한다.
- 실기기/실DB·SDK/서버 원자성 미확인;기존21항목/인덱스·생성/복구/태그 정책·117/출시 결정을 보존한다.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinedit144-ivi0gd7i/evidence.
- 챕터 CH0 종료2/4 유지;신규 작성의 Context 대기·계정 전환은 미재현 후속 후보이며 새 계획은 만들지 않았다.

## 홈 이어보기의 조회 상태·복구·상세 왕복 정합성 (docs/143, 2026-11-28)
- 미확인/빈 목록·오류/캐시 표시와 키보드 재시도를 한 화면으로 보완하고 기존 시즌·상태 왕복을 확인했다.
- [143](143_home_continue_watching_recovery_fixes_spec.md): 최종 합성13동선·후보2338/원본2349 test/type/lint·격리 export 통과;실제commit 검사는 증거에 기록한다.
- 실기기/실DB 미확인;최근핀·계산 정책·기존21항목/인덱스·117/출시 결정은 보존한다.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-continue143-wsd84zto/evidence.
- 챕터 CH0 종료2/4 유지;다음 독립 후보는 핀 상세 메모 편집·취소/저장 실패이며 새 계획은 만들지 않았다.

## 작품 상세 시청 상태·본 횟수의 저장·복구 정합성 (docs/142, 2026-11-28)
- 실패 후 숫자 초안과 상태/횟수 저장, 재진입 중 잠금을 한 화면 묶음으로 보완했다.
- [142](142_watch_status_count_recovery_fixes_spec.md): 최종 합성15동선·후보2338/원본2349 test/type/lint·격리 export 통과, 실제 commit 검사는 증거에 기록한다.
- 실기기/실DB·다른 탭 직렬화는 미확인;117/출시·기존21항목/인덱스와 시즌 전달 변경을 보존한다.
- 증거: /private/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-watch142-rmoe12lw/evidence.
- 챕터 CH0 종료2/4 유지;다음 독립 후보는 홈 이어보기이며 새 계획은 만들지 않았다.

## 로그인 입력의 검증 안내·제출 초점·실패 복구 (docs/141, 2026-11-28)

로그인 필드 오류의 설명 연결, 제출/실패 초점 유실과새 입력에 옛 실패가 남는 문제를 한 화면에서 고쳤다.인증·스키마·통합 오류·중복 잠금·가림·성공 이동은 유지했다.
코드 검사·합성 웹 확인:같은 빌드12고유동선·관련 순수12·격리전체2338/type/lint/export 통과.모의400만 사용했고 PW/해시·본문/헤더·토큰·원본 오류를 수집하지 않았다.원본·실제commit 검사는 증거에 분리했다.
남은 것:실로그인/세션·메일·실기기/Safari/AT·실제 비밀번호 판정은 미검증.저장 시도 관찰은 제한된 보조 근거다.117/출시·추천 통합 보류 유지.다음 독립 후보는 작품 상세 상태/본 횟수 조작이며 미재현이다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-signin141-55hx9nls/evidence`.
CH0 종료 조건2/4·CH0-13 완료.6파일만 선별 반영/로컬커밋하며 기존21항목(원래19+앞선 점검 문서)·빈인덱스·기존 서버/맥 GUI를 보존한다.실Auth·메일·push·배포는 하지 않는다.

## 핀 탭 필터의 계정 경계·조작·조회 복구 (docs/140, 2026-11-28)

계정 전환 뒤 옛 검색/태그 조건 잔존과태그Retry·검색 지우기/초기화/전체 보기의 키보드 초점 유실을 핀 탭 한 화면에서 고쳤다.분류/정렬·즉시 적용·초기화 범위·기기 보기 저장은 유지했다.
코드 검사·합성 웹 확인:같은 빌드12고유동선·관련 순수114·격리전체2338/type/lint/export 통과.390핀 상세 왕복·캐시/빈 태그·숨은 응답을 확인했고 원본·실제commit 검사는 증거에 분리했다.
남은 것:실기기/Safari/AT·실Auth/DB/RLS·전 조작부hit 영역·다중페이지/핀GET503·연타 부하·desktop상세/스포일러 토글은 미검증.117/출시·추천 통합 보류 유지.다음 독립 후보는 로그인 입력 화면이며 미재현이다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinfilters140-5zurvgxa/evidence`.
CH0 종료 조건2/4·CH0-12 완료.7파일만 선별 반영/로컬커밋하며 기존21항목(원래19+앞선 점검 문서)·빈인덱스·기존 서버/맥 GUI를 보존한다.운영·API쓰기·push·배포는 하지 않는다.

## 서재 공유 관리의 조회·확정 중지·복구 (docs/139, 2026-11-28)

공유 관리의 최신 조회 실패가 캐시 목록을 숨기던 문제와Retry 전환의 키보드 초점 유실을 한 화면에서 고쳤다.권한·공개 정보·토큰·서비스·기존 중지 확인 계약은 유지했다.
코드 검사·합성 웹 확인:같은 빌드12고유동선·조작부38표본·관련 순수19·격리전체2338/type/lint/export 통과.모의DELETE만 사용했고 원본·실제commit worktree 결과와 준비 오류는 증거에 분리했다.
남은 것:실기기/Safari/AT·실Auth/DB/RLS·공개 수신/실제 중지 효과·중지 후 키보드 초점은 미검증.117/출시·추천 제외 통합 보류 유지.다음 독립 후보는 핀 탭 필터이며 미재현이다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-shares139-giq6q3co/evidence`.
CH0 종료 조건2/4·CH0-11 완료.6파일만 선별 반영/로컬커밋하며 기존21항목(원래19+앞선 점검 문서)·빈인덱스·기존 서버/맥 GUI를 보존한다.운영·실제 발급/전달·push·배포는 하지 않는다.

## 닉네임 폼의 초안·응답·계정 경계 복구 (docs/138, 2026-11-28)

계정 전환의 초안·늦은 응답 오염, 저장 중 새 입력 유실과 옛 조회의 확정 이름 덮어쓰기를 닉네임 폼 한 화면에서 고쳤다.규칙·서비스·통계·OTT 계약은 유지했다.
코드 검사·합성 웹 확인:같은 빌드12고유동선·격리전체2338/type/lint/export 통과.탭 이력 가정 오류1건은 보존하고 해당 시험만 보완했으며 원본·실제commit 검사는 증거에 분리했다.
남은 것:실기기/Safari/AT·실Auth/DB/RLS·시각focus ring/전체 터치 영역은 미검증.117/출시 결정 유지.다음 독립 후보는 추천 제외 목록 설정이며 아직 재현하지 않았다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-name138-39j32y5e/evidence`.
CH0 종료 조건2/4 유지·CH0-10 완료.7파일만 선별 반영/로컬커밋하며 기존19항목·빈인덱스·서버/맥 GUI를 보존한다.운영·실계정·push·배포는 하지 않는다.

## 구독 OTT 설정의 조회·선택·저장 복구 (docs/137, 2026-11-28)

구독 저장 중 재진입 조회가 선택과 다음 저장을 덮는 문제와Retry 초점 유실을 고쳤다.기존 fallback·직렬 즉시 저장·실패 rollback·이탈 후 ACK 계약은 유지했다.
코드 검사·합성 웹 확인:같은 제품 빌드13고유동선·기존 순수33/33·격리전체2338/type/lint/export 통과.합성 POST20회(17성공/3의도된실패)와 원본·실제commit gate 결과를 증거에 구분했다.
남은 것:실기기/Safari/AT·실Auth/DB/RLS·전체 키보드 순서는 미검증.117/출시 결정 유지.다음 독립 후보는 닉네임 변경 폼이며 아직 재현하지 않았다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-otts137-xf8z3lux/evidence`.
CH0 종료 조건2/4 유지·CH0-9 완료.7파일만 선별 반영/로컬커밋하며 기존19항목·빈인덱스·서버/맥 GUI를 보존한다.운영·결제·실제 공급자·push·배포는 하지 않는다.

## 홈 최근 핀의 조회 상태·키보드 재시도 복구 (docs/136, 2026-11-28)

홈의 첫 오프라인 읽기를 빈 핀으로 오인하는 안내와Retry 초점 유실을 고치고,초기 로딩을 기존 그리드/정적 웹 준비 상태에 맞췄다.핀 서비스·정렬/공개 범위와 다른 위젯 동작은 유지했다.
코드 검사·합성 웹 확인:최종v3 같은 빌드12고유동선·기존helper4·격리전체2338/type/lint/export 통과.이전 후보/진단 실패와 원본·실제커밋 worktree 결과는 증거에 분리했다.
남은 것:실기기/Safari/AT·실Auth/RLS·브라우저이력·전 조작부는 미검증.모바일 로딩/정상 높이 차이는 남긴다.다음 독립 후보는 구독OTT 설정이며117/출시 결정은 그대로다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-home136-3t5o3r08/evidence`.
CH0 종료 조건2/4 유지·CH0-8 완료.6파일만 원본 반영/로컬커밋하며 기존19항목·빈인덱스·기존 서버/맥 GUI를 보존한다.운영·실제 공급자·push·배포는 하지 않는다.

## 프로필 감상 기록 요약의 조회 실패·미집계 복구 (docs/135, 2026-11-28)

프로필에서 조회 실패가 핀0으로 보이거나 캐시 통계가 최신처럼 보이는 문제를 함께 재현하고,출처별 안내와 수동 재조회를 보완했다.수치 정의·서버·인증·저장은 그대로다.
코드 검사·합성 웹 확인:320/390/1440px 같은 빌드12고유동선·순수계약18·격리전체2338/type/lint/export 통과.원본 검사·실제 커밋 worktree 결과는 증거에 별도로 기록한다.
남은 것:실기기·Safari·AT·실Auth/RLS·원자적SDK경계는 미검증.117/출시 결정 유지.다음 독립 후보는 홈 최근 핀 조회 실패 후 이어보기/재시도 초점이며 아직 재현하지 않았다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-profile135-c7nuw0dy/evidence`.
CH0 종료 조건2/4 유지·이번 직접지정 CH0-7 완료.9파일만 선별 반영/로컬커밋하며 혼합getSeasons·기존19항목·빈인덱스·서버/GUI를 보존한다.운영·실제 공급자·push·배포는 하지 않는다.

## 인물 탭의 즐겨찾기 조회·저장 복구와 계정 경계 (docs/134, 2026-11-28)

인물 탭의 캐시 목록 소실·저장성공후재등록 표시·계정전환후옛되돌리기의잘못된등록을 함께 재현하고,확정응답/소유권·조회복구를 화면 안에서 보완했다.
코드 검사·합성 웹 확인:320/390/1440px 같은 후보12동선 통과,격리 전체2320/type/lint/export 통과. 원본·실제 커밋 worktree 검사와 기준선/후보 증거는 폴더에 기록한다.
남은 것:실기기·Safari·AT·실Auth/RLS·다중탭/진행요청계정변경은 미검증. 상세왕복 BODY초점은 기존 한계이고117/출시 결정은 그대로다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-people134-2llvz6jz/evidence`.
CH0 종료 조건2/4 유지·이번 직접지정 CH0-6 완료. 승인9파일만 로컬 반영/커밋하며 기존19항목·빈 스테이징·서버/GUI를 보존하고 운영·외부 공급자·push·배포는 하지 않았다.

## 배우 상세의 작품 구분·서재 조회·저장 복구 (docs/133, 2026-11-28)

배우 상세 한 화면에서 서재 오류를 미등록으로 오인하는 안내,연속 추가의 잠금 고착,동일 TMDB 숫자의 영화/TV 누락·상태 혼선을 고쳤다. 기존 행의 삭제형 추가undo와 undo실패 후 확정 상태도 보호했다.
코드 검사·합성 웹 확인:320/390/1440px 같은 후보12개선동선과 정상 왕복1대조,격리 전체2311/type/lint/export 통과. 원본 검사·실제 커밋 worktree 게이트와 실패/재실행 이력은 증거에 기록한다.
남은 것:실기기·Safari·낭독기·실DB/RLS·공급자·계정/인물전환 UI는 미검증. 정상 페이지/위치 왕복은 유지하며 BODY 초점 관찰은 별도 후보로 남겼다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-person133-a5fu3smu/evidence`.
CH0 종료 조건2/4 유지·CH0-5 완료. 승인된8파일만 로컬 반영·커밋하고 기존19항목·인덱스·서버와117/출시 결정을 보존했다. 운영·실제 공급자·push·배포는 하지 않았다.

## 작품 검색의 입력·결과·상세 복귀 (docs/132, 2026-11-28)

검색 한 화면의 초기 조합/요청 대기를 실제0건과 구분하고, 오류 뒤 바뀐 입력으로 재시도하며, 공개 상세에서 돌아온 원래 카드의 키보드 초점을 보완했다.
코드 검사·합성 웹 확인:320/390/1440px 같은 v2 빌드14고유동선, 전체2300/타입/린트/export 통과. 원본 검사와 실제 커밋 worktree 게이트는 증거에 따로 기록한다.
남은 것:실기기·Safari·낭독기·실DB/RLS/공급자 및 웹 계정 전환·직접/Forward UI·44px 전수는 미검증. 다른 화면·131 실제 시즌 전환은 섞지 않았다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-search132-tnawb78d/evidence`.
CH0 종료 조건2/4 유지·CH0-4 완료. 기존19항목·스테이징·서버와117/출시 결정을 보존하며 승인 화면13파일만 로컬 커밋하고 운영·외부 API·push·배포는 하지 않는다.

## 회차 목록의 기록·왕복·오류 복구 (docs/131, 2026-11-28)

회차 목록 한 화면의 저장·핀 왕복·조회 복구를 묶어 실제 재현했고, 해당 행 저장 중 보호·성공 후 조회 실패 보호·출발 회차/초점 복귀·안정된 재시도 초점을 반영했다.
코드 검사 통과·합성 웹 확인:320/390/1440px 고유17동선(실행18·중복1), 격리 전체2282/타입/린트/export 통과. 실제 커밋 게이트와 원본 검사 결과는 증거에 기록한다.
남은 것:실기기·Safari·낭독기·실DB/RLS·실제 핀 저장 및 실제 계정/시즌 전환·직접/Forward UI는 미검증이다. 다른 행 수동 포인터 경합과 빈 회차 갱신 CTA는 미재현/정책 후보로만 남겼다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-episodes131-r490c6j0/evidence`.
CH0 종료 조건2/4 유지·CH0-3 화면 계획 완료. 기존19항목·스테이징·서버를 보존하며 승인 화면만 로컬 커밋하고 운영 접근·push·배포는 하지 않았다.

## 챕터 운영 도입·CH0 마무리 (docs/129, 2026-11-28)

111~128의 선별92파일을 K1~K4에 보존하고 가이드·작성 패턴 연결을 K5로 묶었다.89 T-3은 정확한 오류 객체와 기존 순서를 유지한 표현 검사만 정정했다.
코드 검사 통과: 코드 커밋별 임시 worktree 게이트와 신규5가드를 확인했다. 선별 S=K4이며 공백만 정리하고 기존 제품 동작·후속 변경·스테이징을 보존했다.
남은 것: 전체 미커밋 정리와117 처리·CH1 경로는 결정 대기다. 회차 목록 한 화면의 후속 후보는 읽기 전용으로 묶었으며 새 계획·제품 변경은 시작하지 않았다.
증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-ch0-execute-2yz1b0a_/evidence`.
CH0 종료 조건2/4·CH0-2 완료. 로컬 커밋만 수행하며 push·배포·운영 접근은 하지 않았다.

## 직접 등록 삭제 성공 후 캐시·검색 해제 (docs/128, 2026-11-27)

127의 미검증 삭제 성공 복귀를 실제 앱의 합성 DELETE로 확인했다. 같은 소스558의127-v2 export를 초기 재현에 재사용했고 새 빌드는 하지 않았다. 준비 실패2건(candidate-only guard·복사 중 loopback 치환)은 브라우저/DELETE 전이며 별도 원자료다. 실제 기준선1건은 DELETE200/정확ID ACK·서버90→89인데 list503 뒤 삭제 카드가 DOM1/Y71/scroll6500과 초점으로 남는 결함을 재현했다.

useDeleteManualContent.onSuccess에서 exact owner list cancel/await→계정 재확인→기존 캐시의 확인된 owner/id만 제거→기존 invalidate 순서로 수정했다. undefined는 새 빈 캐시를 만들지 않고 다른 행·계정·순서/값을 보존한다. 상세 cache를 null로 만들지 않아 기존 Editor alive/guard.leave·127 source 복귀를 유지했다. API/SQL·권한·0행 재삭제·실패 입력·기존 Query 키/설정은 그대로다.

후보 첫3폭3/3·나머지5/6으로8통과 후, DELETE[]+필터 마지막0→검색 해제에서 남은A25가 보이지 않는1건이 남았다. 실패1건 재검증0/1과 별도 읽기 진단을 분리했다. 양 fiber 분기 props.data1·공유 ref.current items/rows1/빈 query·ready/focused인데 DOM0,1px resize도 무효였다. 활성분기 독립확정·정확한 upstream 내부 원인을 주장하지 않으며 진단 Node0을 기능 통과로 세지 않았다.

설치 FlashList의 공식 before-render 계약에 따라 query 변경의 empty→positive일 때만 clearLayoutCacheOnUpdate를 호출하는1줄을 별도 trial에 추가했다. 실패1건 **1/1**로 input DOM/초점 유지·추가 GET0·남은A25 표시와 이어 전체0까지 통과해 동일1줄을 원본에 반영했다. 원본558소스는 성공 trial과 바이트 일치하며 remount/강제scroll·API/영속 저장·의존성/설정 변경은 없다. GET만으로0→양수가 되는 다른 경로까지 해결했다고 확대하지 않는다.

최종 **고유9동선 통과(8+1)** 이며 단일9/9 실행이 아니다.3폭 삭제 ACK→목록503/수동200에도 삭제ID0·같은 source/query·이웃Y71/287·초점, 끝 항목 이전 이웃,0행 성공/필터0/전체0·검색 해제, 확인 취소/503005 보존·busy 중복/명시 재시도, 옛 owner GET net::ERR_ABORTED 뒤 재등장0, cold noCache503의 기존 ErrorState, held A DELETE 뒤 SDK B 전환/늦은 A 완료의 B 보존을 확인했다. 빈 목록 BODY 초점은 관찰값이며 AT/제목 초점 완전 검증이 아니다.

최종 코호트의 합성 DELETE11(20010·의도5031/[]성공1)·fixture 제거9, listGET시도22=완료21+예상취소1·detailGET11이다. 다른 API 쓰기·비허용 외부·fixture/페이지/수화 오류0이며 실제 사용자/운영 기록은 삭제하지 않았다. SDK/HTTP 합성 검증과 실제 DB/Auth/JWT/RLS를 구분한다. 최초 관련42/42·후속21/21·최종 타입/린트·기본/공식API trial 격리 export0(기존 EpisodeProgressCard:71 경고1), 최종 QA 구문/파일 lint0·문서 guard5/5·8파일 범위 감사를 확인했다. 전체 앱 테스트·117 DB/등록 전체·127 전체는 반복하지 않았다.

제품 hook2·새QA1·명세/04/08/목차/이 기록5의 **8파일** 범위다. 기존87변경 중 비대상81·HEAD/인덱스·기존 서버와 old QA/SQL을 보존하고 새 기록/흐름 설명만 덧붙였다. 원자료·버전/실측/해시·최종 검사는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-delete128-scwz79qp/evidence`에 분리한다.

실기기/iOS·Android 키보드/inset·글자 확대·실제 낭독기·Safari·375/768 새 표본·실제 DB/RLS/SQL DELETE·운영/동시 실사용은 미검증이다. Mac GUI/캡처·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 읽기 후보는 직접 등록의 필수값 오류와 해당 입력/분류 연결이며 실제 모바일 UI 결함으로 아직 확정하지 않았다. 이번에는 확인한 삭제 흐름 외 별개 UX를 구현하지 않았다.

## 직접 등록 상세→목록 위치 복귀 (docs/127, 2026-11-27)

126의 실제 독립 비교1쌍을 재사용해 같은 기준선은 반복하지 않았다. 기존125/126에서 검색은 남지만 scroll6500/Y71→각440/Y6131·516/Y6055로 위치가 유실됐던 문제다. 실제 행 열기에서만 owner/query/sourceEntry·정확한 detailEntry/visit·ID/상대 Y를 manual 전용 메모리 한 건에 기록했다. 공용 핀/목록 store를 바꾸지 않고107의 순수 ID/이웃·offset·history helper와 준비 후 bounded 복원 패턴을 재사용했다. 새 URL 파라미터·외부/영속 저장·API 쓰기는 없다.

v1 첫3폭3/3에서 헤더/브라우저 Forward→Back의 원래 query/같은 ID/Y·버튼 초점을 확인했다. 독립 검토로 기존 명시 목록/삭제 성공의 replace가 상세 entry를 유지해 복원 권한을 잃는 경계를 찾아, v2에서 정확한 owner/대상/detailEntry·detail phase만 원래 entry로 back하고 나머지는 기존 기본 목록으로 가도록 보완했다. dirty 이탈 확인·진도/삭제 서비스·DB 권한은 보존했다.

최종v2 **단일10/10·종료0**이다. 남은7만 고르려던 QA 정규식이 첫3도 포함해 실제 v1 3+v2 10=13실행·고유10이 됐으며 추가 재실행은 하지 않았다.3폭 headerBack/Forward→Back의 query·ID/Y·scroll6500·초점, 복귀 후 새 검색/scroll의 다음 visit 반영, RAF 보류 중 Tab+wheel 결합 취소, 합성 GET으로 삭제된 앵커의 이웃/모두 빈 목록0, cold 직접 진입·reload 기본값, SDK A→B→A 권한 초기화,126 실패 재시도/prepend, 명시 목록 dirty005 버림 취소/확인·source 복원을 확인했다. Tab/wheel을 독립 검증이나 네이티브 키보드로 표현하지 않는다.

최종v2 목록 GET18(20017·5031)·상세 GET16 모두 fixture 완료이며 취소0, API 쓰기·비허용 외부·fixture/페이지/수화 오류0이다. 계정 전환은 실제 SDK subscriber/Query clear 경로지만 합성 계정·intercepted HTTP이며 실제 Auth/JWT/RLS 증명이 아니다. 늦은 A GET은126 취소/같은 Query·서비스·새 owner 초기화 소스 근거를 재사용했고 이번 신규 보류 응답은 없다. 복원용 새 영속 저장은 없으나 기존 Auth/104 storage 동작을 전체 쓰기0으로 세지 않는다. 최초 관련86/86·v2 helper12/12·최종 타입/린트·v1/v2 격리 export0(기존 EpisodeProgressCard:71 경고1)이며 기존 순수/ARIA 근거를 재사용했다. 전체 앱 테스트·117 DB/등록 전체는 반복하지 않았다.

제품5·pure test1·새QA1·명세/04/08/목차/이 기록5의 **12파일** 범위다. 기존81변경 중 비대상75·HEAD/인덱스·기존 서버를 보존하고 원본과 최종 후보558소스·정적80파일 불변, 최종 QA 구문/파일 린트0·문서 guard5/5·diff 감사를 확인했다. 기존04/08/목차/작업 기록은 새 절/행만 추가하며 공통 도구·기존 QA·SQL은 보존했다.

실기기/iOS·Android의 키보드/inset·글자 확대·실제 낭독기·Safari·375/768 새 표본·실제 DB/Auth/RLS/운영 저장은 미검증이다. 직접 등록 상세의 명시 목록과 같은 helper를 쓰는 삭제 성공 callback은 소스로 확인했으나 실제 DELETE 후 복귀는 실행하지 않았다. 무관 화면→같은 상세의 SPA 새 entry는 UI 링크가 없어 pure/소스 근거만 있다. 다음 후보는 별도 합성 환경의 명시 삭제 성공 뒤 생존 이웃 복귀 확인이다. Mac GUI/캡처·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 명령·버전·실측/해시 증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-return127-nfi04wo3/evidence`.

## 직접 등록 목록 실패·하단 수동 복구 (docs/126, 2026-11-27)

125의 다음 후보를390px 기준선2/2로 확인했다. 합성90행·긴 검색어·깊은 목록에서 stale/visibility GET503 후 검색어와 stable ID …126024의 Y71은 유지됐다. header242→270/scroll6500→6528은 기존 FlashList MVCP의 정상 보정이다. 그러나 경고는 viewport 밖 헤더에 있고 retry0이었다. 이후 기존 focus200+prepend도 위치를 유지했으며 수동 복구로 세지 않았다. 무캐시 최초503→기존 retry200은 정상 대조다.

목록 화면 한 함수에만 캐시가 있을 때 항상 남는 하단 재조회 Action을 추가했다. 실패·읽는 중·정상 이름/polite·busy, handler guard와cancelRefetch:false를 사용하며 native disabled·앱의 별도 scrollTo/초점 복원은 추가하지 않았다. cached[]도 유효하게 다루고 실패한 빈 캐시/검색0은 이전 목록임을 안내한다. 현재 query·ID key/FlashList·owner별 mount·서비스/Query·117 SQL·124/125 상세 입력/ACK·명시 저장은 보존했다.

후보 최초9개 중7통과·2실패다.1440의 목록 밖 wheel좌표 준비 오류만 고쳐 해당1건을 통과시켰다. 수동 복구 등 **고유8동선 통과(7+1)** 이며 단일9/9 실행이 아니다.320/390/1440의 깊은 목록503→수동200+prepend에서 같은 검색/ID/Y·버튼44px/넘침/가림0·키보드 초점, held GET 연타1요청/재실패·다음 성공, 조회 중 wheel 뒤 새 검색/입력 초점·현재 결과 위치, cached[]/검색0·무캐시 구분, SDK A→B 전환/예상 A GET ERR_ABORTED 뒤 늦은 응답 오염0을 확인했다. 실제 로그인·JWT/RLS·DB 증명이 아니다.

별도 상세 왕복1건은 검색은 남지만 위치 복귀 실패이며 보정 재검증·0~900ms 표본에도 남았다. toolbar/실패 조작 없는 동일 독립 왕복1쌍에서 변경 전125와후보126 모두 scroll6500/Y71→각440/Y6131·516/Y6055로 재현돼 기존 별도 결함으로 분리했다. 진단 exit0은 관찰 완료이지 복귀 통과가 아니다. 이번 범위에서 복귀 코드를 바꾸지 않았고, 이 문제가 다음 우선 후보다.

관련58/58·타입/린트·격리 export0(기존 EpisodeProgressCard:71 경고1),554소스 원본 일치·80파일dist 불변을 확인했다. 최종 QA 구문/파일 린트0·문서 guard5/5·5파일 범위/기존79변경 중 비대상76·HEAD/인덱스 보존을 확인했다. 문서 guard 최초4/5는 새 절 삽입이 소개문의 rg 예제에 들어간 원인을 고쳐 기존 원문 보존 후5/5로 재검증했다. 통과8동선의 목록 GET 시도24 중 fixture 완료23(20015·5038)과 예상 계정 전환 취소1을 구분하며 쓰기0이다. 제품1·새QA1·명세/목차/이 기록3만 대상이며 새로운 pure 구현 복제 테스트·전체 앱 검사 반복은 하지 않았다.

실기기/iOS·Android 키보드/inset·글자 확대·실제 낭독기·Safari·375/768 새 표본·물리 네트워크·실제 Supabase/Auth/RLS·운영 저장은 미검증이다. scroll만 변경 후 응답·삭제된 앵커/완전 재정렬 표본도 이번엔 실행하지 않았다. Mac GUI/캡처·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 원자료/명령/해시 증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-list126-qpgleadq/evidence`.

## 직접 등록 상세 캐시 실패·수동 복구 (docs/125, 2026-11-27)

124의 다음 후보를390px 기준선3/3으로 확인했다. 캐시200·회차3 뒤 실제 stale Query GET503이면 clean3 또는 dirty005·초점·쓰기0은 유지되지만 실패 안내/재시도0이었다. 최초 무캐시503의 기존 ErrorState→명시200은 정상 대조다. 이를 위해 캐시/편집기를 지우지 않고 현재 owner:id Query의 실패/진행 flags와 cancelRefetch:false 수동 GET만 연결했다. 경고는 이전 값과 작성 중 입력을 구분하고, 성공하면 경고만 사라지며 동일 Action을 유지한다.

최초 UI8선택6통과·320/1440 키보드 초점2실패였다. 진단2건은 동일 버튼 DOM이라도 native disabled 전환 때 BUTTON→BODY가 되는 것을 확인했다. 제품1파일 내부 Action에 optional loading/aria-busy를 전달하고 읽는 중에는 로딩 label·handler guard·Query 요청 재사용으로 중복을 막았다. 저장/삭제 busy의 native disabled·동기 lock는 그대로다. 강제 focus/복원 effect는 추가하지 않았다.

최종v2 단일 **8/8** 통과:3폭의 dirty005·경고/polite·필드 보존·44px/넘침0,320/1440의 loading/success 버튼 초점·390의 사용자가 옮긴 입력 초점, 연타 held GET1·반복503/명시200·쓰기0, 최초 오류/성공null 구분,clean GET7→PATCH7, busy 읽기 차단·늦은 GET ERR_ABORTED/ACK11 회귀를 확인했다. 최종 상세GET25·목록GET16·명시PATCH3(정상 상태변경1/기존 ACK 회귀2), 조회/편집만의 쓰기·등록/삭제/핀/기타 쓰기0·fixture/페이지/수화/비허용 외부 요청0이다. offline은 navigator.onLine와 event만 합성했고 물리 네트워크는 변경하지 않았다.

관련58건·최종 ARIA28 재검사/타입/린트/export0(기존 EpisodeProgressCard:71 경고1),554소스 원본 일치·최종UI 전후80파일dist 불변이다. v1/진단/v2 원자료를 분리했고 기존 순수 로직은 재사용했으며 전체 앱 테스트는 반복하지 않았다. 제품1·새QA1·명세/목차/이 기록3의 **5파일** 범위로, 기존77변경 중 편집기/목차/기록 외74파일·HEAD/인덱스를 보존했다. 이번 차이를 제거해 시작 편집기 원문도 확인했다.124 rebase·owner/id·query/hook·서비스·파서/SQL·쓰기/이탈 정책은 유지했다.

실제 Supabase/Auth/RLS·계정 전환 UI·실기기/실제 낭독기·Safari·OS 초점/키보드·물리 네트워크/장시간 무응답은 미검증이다. 성공null은 기존 없음 정책이며 새 초안 복구를 만들지 않았다. Mac GUI/캡처·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 캐시가 있는 직접 등록 목록의 검색어/보던 위치를 유지하는 수동 복구이며 아직 해당 실패 흐름을 확인하지 않았다. 증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-cached125-qnwg6nkb/evidence`.

## 직접 등록 진도 재조회·기록 보존 (docs/124, 2026-11-27)

제목/구분 정정은117 D-3의 삭제 후 재등록 및status/count만 UPDATE 권한과 명시적으로 충돌하므로 정책·rename·migration을 바꾸지 않았다. 사용자 허용 범위 안에서 직접 등록 신작의 기록 흐름으로 전환했다. 기준선390px2건에서 실제 stale Query GET7인데 clean 입력3이 남아 상태만 저장한 PATCH3이 합성7을3으로 덮는 문제를 재현했다. dirty5는 같은GET7 뒤에도 유지되는 정상 대조다. Clock31초/document visibilitychange로 설치 Query의 실제 재조회를 유발했으며 Query 캐시/훅 직접 주입·실제OS 창 초점이 아니다.

source/draft/baseline의 필드별 exact rebase로 clean 상태·회차만 갱신하고 raw 입력은 보존한다. busy 중 source는 종료 후 처리하고 성공 ACK는 즉시 기준값으로 확정한다. 같은 owner:id detail만 ACK cache 반영 전에 취소하고 await 뒤 현재 계정을 다시 확인해 늦은 GET 역행을 막는다. 다른 Query의 광범위 취소·서비스/SQL·누적 회차/NULL0·중복/소유권/이탈·명시 저장 정책은 변경하지 않았다.

후보 최초8선택4통과 뒤 목록 중복 DOM과 기존 서비스 오류 문구에 대한 QA 기대만 보정해 실패4건만4/4 재검증했다. 고유 **8동선(4+4)** 이며 최종 단일8/8 실행이 아니다.320/390/1440px GET7→입력7/clean→상태 PATCH7·목록 제목/구분 검색·새로고침, raw005/clean상태·NULL/0/blank 의도, pending GET 뒤503 후 clean상태갱신/dirty9보존·수동 재시도, 같은GET 실제 ERR_ABORTED/ACK9 보호·옛 응답 시도 뒤 역행0, 두 ID의 초안 이탈 취소/명시 버림·혼입0을 확인했다.

고유8건 PATCH8(성공7/합성503 1), 실제12실행 PATCH12(성공10/503 2)는 독립 fixture 재검증 수를 분리했다. 재조회/입력 자동쓰기·등록RPC·삭제/핀/관계 쓰기0, fixture/페이지/수화/비허용 외부 요청0·제품/정적80파일 불변이다. 시작 전 migration이 웹 후보에 있다는 사전 점검 가정은 원본 SHA 불변으로 바로잡았고 SQL은 복사/실행하지 않았다.

기존 utility/4테스트 원문+새5회귀9/9, 관련58건·typecheck/lint·격리 export0(기존 EpisodeProgressCard:71 경고1)·554소스 원본 일치다. 제품3·순수테스트1·새QA1·명세/목차/이 기록3의 **8파일** 범위며 기존75변경 중 대상6파일 외69파일·HEAD/인덱스를 보존했다. 대상 Screen/hook 차이를 제거한 원문 및 utility/4테스트 prefix도 확인했다. 전체 앱 테스트·117 등록/SQL 전체는 반복하지 않았다.

실제 Supabase/RLS/Auth·운영 migration·서버 CAS/동시편집·실기기/AT·OS 초점/키보드·Safari는 미검증이다. Mac GUI/캡처·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 캐시가 있는 직접 등록 상세의 최신 조회 실패/오래된 값 안내이며 아직 화면에서 확인하지 않았다. 증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-manual124-ec6ts4m9/evidence`.

## 입력 수정 뒤 감상 오류 안내 (docs/123, 2026-11-27)

122의 다음 후보를390px 기준선3건으로 확인했다. 후기200/날짜503 뒤 새9점·후기/소감·flag를 편집해도 ‘저장된 상태’가 남았지만 저장값은8점/직전 텍스트/false였다.13월/32일 오류는 무관 후기 편집에서 유지되는 것이 정상이었으나 월07/일08로 고쳐도 이전 문구가 다음 저장 전까지 남았다. 한글 서버 오류가 날짜 편집 뒤 유지되는 정상 경로도 대조했다. 편집만의 추가쓰기0이다.

오류를 날짜 scope/raw snapshot과 persistent 원문/확인된 감상 snapshot으로 구분하는 순수 helper를 연결했다. 관련 날짜가 바뀌면 옛 로컬 오류만 숨기며 유효 판정·자동 저장은 하지 않는다. 무관 편집/다른 날짜는 오류 유지, 원값 복귀는 재표시다. 새 후기4필드가 확인된 snapshot과 다르면 앞선 저장 사실과 새 수정 미저장을 함께 알린다. 원래 서버/오프라인·93 원문은 입력 편집으로 지우지 않는다. 모든 setDraft를 감지하는 초기화 effect·새 저장소·새 검증 규칙은 없고121/122의 쓰기·dirty/이탈/잠금은 유지했다.

최종 단일 실행 **7/7** 통과:320/390/1440px의 새 편집/정확 원복·날짜만 편집·서버 원문·초점/이탈 취소·명시 버림 reload/명시 저장 복원·문구/버튼 스크롤 접근·가로 넘침0, 새 후기 유지 재시도·최종 값 복원을 확인했다. last/first/range의 관련/무관 raw범위를 구분했고14월은 숨김 뒤 명시 재제출에도 계속 차단(API0)됐다. 서버 오류는 입력 후 유지되고 성공 재시도 뒤만 해소됐다. 후기POST9(성공8/합성실패1), 날짜PATCH11(성공7/합성실패4), 입력만의 추가쓰기·삭제/핀/관계 쓰기0이다. timeout 문구 합성2회는 실제15초 abort로 세지 않았다.

순수8/8·관련71건·typecheck/lint/격리 export0(기존 EpisodeProgressCard:71 경고1),554소스 원본일치·UI 전후80파일dist 불변·fixture/페이지/수화/비허용 외부 요청0이다. 전체 앱 테스트는 반복하지 않았다. 제품2·새순수테스트1·새QA1·명세/목차/이 기록3의 **7파일** 범위며 기존71변경 중 대상 편집기/목차/기록 외68파일·HEAD/인덱스를 보존했다. 이번 오류 변경만 제거해 기존 편집기 원문과 같은지도 확인했다.

실제 DB/Auth/JWT/RLS·실기기/실제 낭독기·Safari·OS 키보드·실제15초 abort는 미검증이다. Mac GUI/캡처·기존 서버·원격/운영/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 빈 감상 안내 후 내용을 입력했을 때의 문구 갱신이며 아직 화면에서 확인하지 않았다. 증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-error123-gghlorld/evidence`.

## 감상 부분 저장 실패·재시도 (docs/122, 2026-11-27)

121의 다음 후보를 합성 화면390px에서 확인했다. 실제 한 제출은 후기→날짜 고정이다. 후기200/날짜503 뒤 재시도는 같은 payload·ID의 후기를 또 POST하고 날짜200, 후기503은 날짜0 뒤 정상 재시도였다. 이전 날짜성공 뒤 새 후기실패는 별도 제출이며 기존 날짜 추가쓰기0이다. 최초3건 중2건 통과,③의 다중 토스트 대기만 보정해1건 재검증했다(고유3경로2+1). 합성 행은1개였고 행중복이 아닌 추가upsert 요청 문제다.

후기4필드 exact dirty를 순수 helper로 분리해 확인된 기준값과 다를 때만 후기 저장한다. 전체 dirty의 날짜 비교·공백 원문·소수 점수·성공 응답 반영은 그대로다. 날짜 실패 단계에서 현재 후기가 저장된 것이 확인되면 ‘별점과 후기는 저장된 상태예요.’와 본 시기 오류를 표시한다.93의 불확실/시간초과 원문과121의 !hasReviewInput retained 조건은 보존했다. 후기 실패/불확실 응답은 성공으로 보지 않으며 재시도 전 새 편집은 다시 저장한다.

최종 후보 단일 실행 **7/7** 통과:320/390/1440px 부분 성공→날짜 재시도에서 후기총1·추가0, 초안/이탈 취소·복원·성공 후 reload/헤더 불필요 확인0·가로 넘침0이다.390에는 같은93 timeout 문구를 담은 합성503을 한 번 추가해 원문 보존을 확인했으며 실제15초 abort는 아니다. 후기먼저 실패/date0, 부분 성공 뒤 새후기503에 과거 성공 안내0/새 초안 보존→재저장, 이전 날짜성공 뒤 후기실패/재시도에서 날짜 추가0,121 전체 비움/날짜실패·재시도/retained 안내도 통과했다.

7동선 후기POST10(성공7/합성실패3), 날짜PATCH13(성공7/합성실패6)이며 삭제·핀·관계 쓰기0이다. 개별 정상 재시도의 중복POST0과 전체 독립 흐름 집계를 구분했다. fixture/페이지/수화/비허용 외부 요청0·제품/정적80파일 불변,552소스 원본일치를 확인했다. 기존8순수 테스트 원문+새3개11/11·관련60건·typecheck/lint/격리 export0(기존 EpisodeProgressCard:71 경고1), 전체 앱 테스트는 반복하지 않았다.

제품2·기존 순수 테스트1·새QA1·명세/목차/이 기록3의 **7파일** 범위다. 기존67변경 중 편집기/목차/기록 외64파일·HEAD/인덱스를 보존하고 대상 파일도 이번 차이를 제거해 이전 원문을 확인했다. 실제 Supabase DB/RLS/Auth·실기기/AT·Safari·OS 키보드·실제15초 abort는 미검증이다. Mac GUI/캡처·기존 서버·운영/원격/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 입력 수정 후 이전 오류 안내의 문맥 갱신이며 아직 재현하지 않았다. 증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-partial122-m_bhl1yu/evidence`.

## 전체 감상 비움 뒤 날짜 저장 안내 (docs/121, 2026-11-27)

120의 다음 후보를 합성 후기 화면390px 2건으로 확인했다. 기존7점·후기·소감을 모두 비우면 날짜 동일은 오류/쓰기0이지만, 날짜도 변경하면 후기POST0·날짜PATCH1 뒤 ‘내 감상을 저장했어요.’가 표시됐다. 빈 초안은 남고 새로고침 때 기존 감상이 돌아와 삭제가 된 것으로 오해할 수 있었다. 명시 감상 삭제 버튼은 없고 목록 삭제는 별개이며 누르지 않았다.

편집기의 기존 성공 callback에 기존 감상 유지 boolean만 전달하고 부모가 true일 때 ‘본 시기만 저장했어요. 기존 별점과 후기는 그대로 남아 있어요.’를 표시한다. false는 기존 문구다. 삭제·빈 감상 저장·날짜 저장을 차단하거나 자동 초기화하지 않았고, 원래 요청/검증·dirty·취소·오류·Query·계정 범위를 유지했다. 이번 차이를 제거하면 기존 편집기 해시와 부모 HEAD 바이트가 정확히 복원된다.

최초 후보7/7 통과 후3폭의 실제 reload 수용 기준을 보강해 해당3건만3/3 재검증했다. 고유 **7동선**이며 최종 파일의 단일 전체7/7 실행으로 쓰지 않는다.320/390/1440px에서 새 안내의 웹 AX alert/넘침0·날짜1회/후기0·이탈 취소/명시 버림·기존 감상+새 날짜 복원을 확인했다. 감상 없음/내용 없는 기존 행은 일반 안내,4.5점을 남긴 부분 비움은 후기1회/null문자/소수 보존, 날짜503은 성공 안내0·초안 유지→수동 재시도 성공 후 정확한 안내였다. 고유7건의 후기POST1성공·날짜PATCH7(성공6/의도한503 1), 삭제·핀·추가 관계 쓰기0이다. 보강3실행은 독립 fixture 날짜각1회이며 고유 집계와 분리했다.

관련51건·typecheck·lint·최종 격리 export 종료0(기존 EpisodeProgressCard:71 경고1). 제품 복사 전 사전 export는 후보 검증에서 제외하고 최종552소스의 원본 일치·합성 URL/새 문구·UI 전후80파일dist 불변을 확인했다. 최종 문서·QA 구문/린트·링크·diff·HEAD/인덱스·비대상 변경을 확인했다. 전체 앱 테스트는 반복하지 않았다.

제품2·새QA1·명세/목차/이 기록3의 **6파일** 범위다. 기존64변경 중 대상 편집기/목차/기록 외61파일을 보존하며 대상 파일의 기존 내용도 이번 차이만 제거해 동일함을 확인했다. 실기기/실제 낭독기·Safari·OS 키보드·운영 Auth/DB/RLS·새15초 시간초과와 장시간 pending 전체 입력 조합은 미검증이다. Mac GUI/캡처·기존 서버·운영/원격/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 감상+날짜의 부분 성공 안내이며 아직 재현하지 않았다. 증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-review121-2p8352ar/evidence`.

## 별점 선택기 접근성 이름 (docs/120, 2026-11-27)

119의 다음 후보를 실제 후기 입력 화면에서 확인했다. 수정 전390px AX 이름은 숫자1~10뿐이고 이름 있는 group도 없었다. pressed·Space/Enter/클릭·같은 점수 null 해제·초점·쓰기0은 이미 정상이었다. RatingInput에 `별점 N점, max점 만점` 이름 prop1줄만 추가했다. 이 줄을 제거하면 HEAD 원문과 같으며 ContentReviewEditor·선택 상태 함수·onPress·disabled·스타일·저장 정책은 바꾸지 않았다.

최종 격리 export의 단일 실행에서 **7/7** 통과했다.320/390/1440px의 AX 이름/pressed·키보드/포인터·null·Tab/초점·44px 영역·가로 넘침0,390px의 기존7점 이탈 취소/명시 버림→8점 저장·복원,1440px의4.5점 메모만 수정 후 값 보존,390px의503→초안 유지→수동 재시도와 null+메모 저장/복원을 확인했다. 선택/해제·취소·새로고침 자체 쓰기0이며 후기 REST 총5회(성공4·의도한503 1), 날짜·핀RPC·추가 관계 쓰기0, fixture/페이지/수화/외부 오류0이다.

격리 소스 복사의 공유/adapter 의존 누락2건은 복사 범위를 보완했다. 이후 이전 합성 URL이 Metro 캐시에 남아 /onboarding에서 막힌5건의 실행을130으로 중단·정리하고, 작업별 TMPDIR의 `--clear` export0과 실제 번들 fixture.invalid1파일/이전 loopback0파일을 확인한 뒤 최종7건을 실행했다. 환경 준비 실패와 제품 결함을 구분했다. 관련49건·typecheck·lint·최종 합성 export 종료0, 기존 EpisodeProgressCard:71 경고1이며 전체 앱 테스트는 반복하지 않았다.

제품1·새QA1·명세/목차/이 기록3의 **5파일** 범위다. 기존61변경 중 목차/기록 외59파일·HEAD·인덱스를 보존했다. UI 전후 제품 소스·export80파일 불변, 원본과 격리 복사본552소스 동일을 확인했다. 실제 낭독기·iOS/Android·Safari·OS 키보드·운영 Auth/DB/RLS와 장시간 pending의 모든 입력 조합은 미검증이다. Mac GUI/캡처·기존 서버·운영/원격/배포 상태·stage/commit/push/배포는 사용하지 않았다.

다음 독립 후보는 후기 전체 비우기의 안내·삭제 동선이다. 현재 빈 감상 저장 거부 계약과 사용자 삭제 의도를 먼저 확인할 정책 검토 후보이며 확정 결함이 아니다. 이번에는 수정하지 않았다. 증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-rating120-iiht6lsk/evidence`.

## 스포일러 스위치 이름·웹 Space (docs/119, 2026-11-27)

신작 검색 때문에 보류했던115 후속을 재개했다. 현재 후기/핀 소스가 보류 당시와 같음을 확인하고 기존118 합성 빌드에서 후기 AX 이름 빈값·핀 이름/checked 정상이나 Space 미토글(클릭/Enter 정상·미세 스크롤)을 재현했다. 후기 baseline은 시즌 접미사를 놓친 QA 선택자만 보정해1건 재검증했다. 두 관찰의 저장 쓰기0이며 제품 결함과 QA locator 실패를 구분했다.

제품2파일만 최소 수정했다. ContentReviewEditor에 고정 accessibilityLabel 한 줄을 추가하고 SpoilerToggle에 웹 Space 처리(스크롤 방지·repeat/이미 처리된 이벤트/조합키 방어)를 넣었다. 역할·checked·onPress·보이는 문구/스타일·기존 날짜/초안/저장/가림 계약을 유지하며 PinComposer의 formLocked guard·서비스/RPC는 수정하지 않았다. 기존114/115 사용자 변경도 이름 한 줄 외 바이트 동일하다.

320/390/1440 CSS px에서 headless Chromium/CDP AX 고유8동선 확인. 최초7통과 뒤 핀 재시도에서 textarea/편집 표시를 저장 성공으로 먼저 읽던 QA 대기만 RPC완료·편집 종료로 정정해 실패1건만 같은 후보에서 통과했다. 단일8/8 실행은 아니다. 후기 이름/checked·Space/pointer·초안/명시 REST저장·새로고침, 핀 Space/Enter/pointer/repeat/CtrlSpace·초점/스크롤·취소버림·명시RPC·기본 가림/수동 보기를 확인했다. 실패 두 경로503→명시재시도200은 입력/선택flag·같은pinID를 유지했다. 통과 고유 시나리오 집계 reviewPOST5·pinRPC5(각 성공4+합성실패1), 날짜/추가관계쓰기0·fixture/수화/페이지/비허용 외부0이다. 실제 낭독기/VoiceOver/TalkBack·실기기/iOS/Android·Safari/OS키보드·실DB/Auth/JWT/RLS는 미검증이다.

관련 guard33건·typecheck/lint·격리 합성 export 종료0(기존 EpisodeProgressCard:71 경고1). 변경은 제품2·QA1·119/목차/기록3의6파일이며 전체 앱 테스트는 사용자 범위대로 반복하지 않았다. 기존111~118 비대상 파일·HEAD/인덱스·기존8081/프로세스·Mac GUI/캡처·운영/원격/배포 상태를 보존하고 커밋/푸시/배포0이다. 검증 브라우저와 임시 loopback 서버는 종료했다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-spoiler119-qv_ryslj/evidence`; 실행은119 14장과 `scripts/qa/spoilerControlJourney.cjs`. 다음 별개 후보는 `src/components/form/RatingInput.tsx` 숫자 버튼의 별점 문맥/선택값 AX 확인이며 아직 소스 후보로만 기록한다.

## 공식 별칭과 정확한 제공처 ID 검색 (docs/118, 2026-11-27)

`탱크체어` 한글 질의가 무관한 결과만 반환하던 경로를 고쳤다. 공식 별칭·제공처 ID·실제 ANIME/TV·연도·제목이 일치할 때만 primary 뒤에서 누락된 ID를 보완한다. 문자열 분기 대신 공개 검증 데이터 5행을 사용하며 한국어 별칭 근거는 탱크체어/100일의 거짓말/레이어스2026 세 종류다. 레이어스1994·kiDnap GAME에는 확인하지 못한 한국어명을 전이/생성하지 않았다. 표제·시즌·국적·canonical ID·Phase2 활성 정책과 82/87을 유지했다.

공식 페이지/무키 제공처 상세 9건은 HTTP200, 기존116 검색 실측3개는 재사용했다. 실제 운영 검색·플래그·계정·키·DB는 조회하지 않았다. 제공처가 공통 한국어 별칭을 색인하지 않은 범위만 검증 데이터로 보완하며 임의 번역/음역으로 모든 신작을 찾는 기능은 아니다. 검증 데이터의 공식 URL/검증일은 소스 배열과118 명세에 남겼다.

보완은 1페이지·활성 소스·최대2 ID만, primary가 이미 정확하면 추가0회다. 별도 양성 검색 cache는 전체 identity/제목/별칭/출처 fingerprint·1시간 TTL·공개 필드 allowlist를 적용한다. 옛 원문 cache가 있어도 보완하고 실패/빈 값은 저장하지 않는다. 일반 페이지가 성공해도 정확ID 조회 실패는 partial로 남긴다. 클라이언트 검색키 버전을 구분하고, 정확한 제목/확인된 별칭 그룹을 먼저 보이되 각 그룹 날짜순·필터·숨긴 결과를 유지했다. 사용자 private 입력은 읽거나 공용 cache에 넣지 않는다.

실제 source handler/adapters를 VM에서 실행한 고유26시나리오를 확인했다(최초25선택23통과, fixture/기대 계약 정정 뒤 해당2개+baseline1개 통과). 같은 합성 제공처에서 이전 cold는 무관2개·공급자24회, 수정 cold는 정확209499 포함3개·16회였다. 원문 cache를 이전하면 ID lookup1회로 보정하고 다음 같은 검색은 공급자0회였다. 이는 합성 호출 수이며 실서비스 시간/비용 절감률이 아니다. 만화157808·movie·다른ID/연도/제목·알 수 없는cache필드·실패/재시도·계정 데이터 불혼입·source off/on·KR/JP/동명·필터를 확인했다.

실제 웹 진입점 headless 고유12동선은 최초11통과, 인물 검색 mock의 people 배열만 복구해 실패1건 재검증 통과했다. 320/390/768/1440 CSS px에서 정확209499/TV/2026이 무관한2028 앞, 각각 등록1회다. 영어/원제·435/178868 분리·MANGA 거부·늦은q 응답·부분 안내·주소/개인 등록 진입취소를 확인했다. 기본 Phase2 비활성11동선은 TVmaze/Kitsu 호출0이며, 합성 opt-in1동선에서 KR90249/JP93090 각각 등록1회·기존 other 분류 보존을 확인했다. 총 등록6회·브라우저 외부시도/fixture/provider/페이지 예외0. 단일 최종12/12·26/26 실행은 아니다. 기존117의 개인 등록 전체 쓰기/RLS 동선은 반복하지 않고 코드 바이트 보존과 진입/취소·순수 회귀를 사용했다.

검사: 표적257건·전체 npm test2,241/2,241, typecheck/lint 종료0(기존 EpisodeProgressCard:71 경고1), 합성 격리 export 종료0. 공식 임시 Deno2.5.6/TS5.9.2 기본 및 frozen deno.lock(Supabase2.112.3) check0, lock 해시 불변이다. Deno binary SHA256도 공식 asset과 대조했고 호스트 설치/설정 변경은 없다. VM은 합성 auth/cache/provider이며 실제 Supabase Auth/JWT/PostgREST/RLS·배포 Edge/runtime·운영 검색·실기기/Safari/OS 키보드는 미검증이다. 실제 반영에는 사용자가 웹과 search-content를 함께 배포해야 한다. 새 SQL/migration은 없다.

제품/테스트/문서20파일 범위이며 기존43 dirty 중 비대상38파일·기존116/117 구현·인덱스·HEAD·lockfile/의존성을 보존했다. 사용자 GUI/캡처·기존8081/프로세스·운영/원격/배포 상태·Git stage/커밋/푸시/배포0. 독립 읽기 검토에서 추가 차단 결함을 찾지 못했다. 스포일러 보류 과제는 재개하지 않았다.

마지막 통합 확인은118 13.1의 다섯 분기 표에 모았다. 기존118은 탱크체어 등록·레이어스 카드 분리·private 진입취소까지만 확인했으므로 누락3건만 추가해3/3 통과했다. 탱크체어 한글검색→209499 등록1회→시즌 미확정 직접입력2화 PATCH1회·새로고침, 레이어스435/178868 각각 등록·별도 라이브러리 재조회, 검색0건→private 드라마 등록RPC1·누적2 PATCH1·새로고침/목록 재검색을 확인했다. 한국/일본 드라마 등록은 기존 합성 Phase2 성공 증거를 재사용했다. 제품 수정·재빌드·기존12건/전체 앱 테스트 반복0, 외부/fixture/provider 예외0이며 웹80파일·entry/설정·제품 소스 불변이다. 총 화면 고유15건은 단일 실행이 아니다. 회차 수동 입력과 실제 episode 행, private 누적 수를 구분하고 미지원 음역·Phase2 조건·117 실환경 migration 확인 필요를 표에 명시했다. 실제 운영/계정/DB·배포 상태는 확인하지 않았다. 이 후속 변경은 QA1·118/목차/이 기록3의4파일뿐이다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-search-alias118-evralkv6/evidence` 및 `deno-check/summary.json`; 마지막3건은 `evidence/integrated-five-branches`. 공개 원본은 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-alias118-6nr3vl9w/seed-review.json`. 재검증은118 13.1/14장과 `scripts/qa/verifiedAliasSearchHandler.cjs`/`verifiedAliasSearchJourney.cjs`를 사용한다.

## 제공처 없는 비공개 직접 등록 (docs/117, 2026-11-27)

검색의 직접 등록 → 제목·애니/드라마·선택 구분 정보 → 계정 전용 상세 → 시청 상태·누적 회차 → 라이브러리 ‘직접 등록 작품’에서 검색·새로고침 복원을 구현했다. 제공처 ID/국적/시즌/회차 메타데이터는 추정하지 않는다. 같은 제목·분류·구분 정보는 기존 ID를 열고 기록을 덮지 않으며, 동명 신구작은 명시 구분 정보로 나눈다. 일반 라이브러리의 공유·통계·기존 필터 목록에는 합치지 않는 최소 비공개 경로다.

추가 `user_manual_contents`는 공개 contents와 참조를 공유하지 않는다. RLS·컬럼별 최소 권한·invoker RPC의 expected_owner 검사로 다른 계정/익명/소유자 위조/계정 교체를 차단했다. 로컬 PGlite0.5.16 PostgreSQL18.6 및 프로젝트 major17에 맞춘 PGlite0.3.6 PostgreSQL17.5에서 각각 실제 SQL 역할·ACL·RLS **34/34**를 검증한 SQL 바이트를 추가 migration으로 보존했다. 운영 migration·Supabase Auth/JWT/PostgREST·다중 연결 동시성 및 전체 migration 체인·기존 계정 삭제 전체 흐름은 미검증이다. auth.uid와 선행 auth.users/watch_status는 합성 fixture다. 운영 적용/호스팅/배포는 하지 않았다.

320/390/768/1440 CSS px에서 합성 headless Chromium만 사용했다. 최초13선택 중6건 통과, 실패7건은 두 합성 검색 카드의 기존 상세 prefetch fixture 누락이었다. 정확한 두 ID·TV 요청만 응답하도록 QA를 정정하고 동일 제품 산출물에서 실패7건만 재검증해 고유 **13동선**을 확인했다(단일13/13 실행 아님). 정상4폭은 등록RPC1·진도PATCH1·새로고침 추가쓰기0, 취소/Back은 쓰기0, 실패 후 초안·중복 클릭·동명 판본·타 계정 ID 및 늦은 응답 분리를 확인했다.

추가 경계2건도 기존 빌드에서 재현했다. 삭제가 반영된 뒤 첫 응답만503이면 재삭제0행을 계속 오류 처리하던 분기를, owner/RLS 필터가 있는 오류 없는0~1행 완료로 수정했다. 오프라인 첫 조회가 paused일 때 빈 목록으로 보이던 경로는 private Query networkMode=always·retry=false와 설치된 PostgREST SDK2.105.1 GET .retry(false)로 명시 재시도만 사용한다. SDK 자체503 재시도(1+2+4초)가 남는 근거는 전체 request 기록과 실제 설치 소스에서 확인했다. 최종 변경 관련5건 중 삭제·정상320·기존삭제·타계정4건 통과, SDK 보완 후 남은 오프라인1건 통과(전체 목록GET2·쓰기0). 앞선13건과 합쳐 **고유15동선**이며 최종 단일15/15 실행은 아니다.

새 상세 URL의 refresh에 필요한 로컬 vercel.json UUID 한정 rewrite1개를 추가했다. new 경로와 기존7규칙은 보존했다. 공식 cleanUrls/regex 지침을 확인했고, QA 서버가 후보 설정을 직접 읽도록 바꾼 뒤320px 등록·상세 새로고침·진도 복원이 통과했다. 이 결과는 제한된 로컬 모델이며 실제 Vercel 접속·플랫폼 검증은 하지 않았다.

검사: 표적 순수/ARIA/문서37건 통과(초기 타입 인자 오인1건은 타입 별칭으로 해결), 전체 `npm test` **2,162/2,162**, typecheck·lint 종료0(기존 EpisodeProgressCard:71 경고1), 격리 합성 정적 export 종료0. 실제 기기·Safari·OS 키보드는 미검증이다. 최종 범위는 새라우트3·화면/훅/서비스/순수로직/타입6·진입점3·SQL1·QA2·문서5·로컬경로설정1로 **21파일**이다. 기존 dirty22파일과116 검색의 기존 코드, HEAD·인덱스를 보존했다. 사용자 맥 GUI/캡처·기존8081/다른 프로세스·운영/원격·커밋/푸시/배포 사용0. 외부 요청/fixture/수화 오류가 없는 통과 결과만 집계했다.

증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-manual117-ff0rfniy/evidence` 및 `db-proof/provenance.json`. 재검증 진입점은 `scripts/qa/manualContentJourney.cjs`, `scripts/qa/manualContentRls.mjs`; API모의 UI와 실제 SQL/RLS를 구분한다. 한글 음역·번역 별칭은116의 별도 잔여 과제로 남겼다. 스포일러 점검의 보류 기록은 유지하며 이번에는 재개하지 않았다.

## 검색 누락의 제공처 주소 등록 경로 (docs/116, 2026-11-27)

사용자 최우선 탱크체어·신작 등록 요청에 따라 스포일러 점검 근거를 보존하고 전환했다. 기존111~115의 로컬19경로, HEAD `aef3c94`, 인덱스를 보존했다. 공식 방영 정보와 무키 공개 API에서 탱크체어는 AniList209499·Kitsu50640·TVmaze94519에 등록돼 있으나 한글/카타카나 질의는0건 또는 무관한 결과였다. 100일의 거짓말의 띄어쓰기 차이와 레이어스1994/2026의 별도 ID도 확인했다. TMDB401은 색인 미확인이다. 실제 운영 검색의2카드 원문·설정은 조회하지 않았다.

검색0건·무관한2건·부분/전체 오류에서도 ‘작품 주소로 찾기’를 제공했다. 허용된 HTTPS AniList 애니·TMDB TV/영화·TVmaze 주소에서 제공처와 숫자ID만 추출하고 입력URL을 호출하지 않는다. 기존 상세 Query/API의 source·ID·유형이 일치한 응답만 카드로 내며, 제공된 시즌만 선택한다. 기존 카드·등록·중복 계약을 사용하고 일반 검색 필터와 별도 결과임을 알린다. 잘못된 주소·manga·다른identity·없는ID는 등록하지 않으며, 같은 주소의 명시 재시도는 forceRefresh를 사용한다. 자유 metadata·별칭·카테고리·날짜를 추정하거나 서버/SQL/소스 활성 정책을 바꾸지 않았다.

A 등록 보류→B 전환에서 A의 늦은 응답이 B의 작품을 기등록처럼 잠그는 결함을 재현했다. `searchAdditionScope`로 계정 세대를 구분하고 성공·오류·종료 callback을 검사하며, 계정 변경 시 pending을 초기화했다. 보완 후 A의 합성 요청은 A행에만 저장되고 B는 별도 명시 요청으로 자신의 행을 등록하는 회귀가 통과했다.

최종19선택에서16건이 통과했다. 나머지3건은 실제 AniList와 달랐던 합성 시즌 제목과 PostgREST의 limit=1/maybeSingle 계약을 바로잡은 뒤 같은 최종 제품에서3/3 통과했다. 한국 드라마390px 기록 복원1건을 추가해 고유 **20동선**을 확인했으며 단일20/20 실행은 아니다. 320/390/1440px의 애니 및390px 드라마에서 주소 확인→등록1회→라이브러리 재조회→선택한 libraryItem/시즌의2화 PATCH1회→reload 추가쓰기0을 확인했다. 오류·원문/신구ID·TMDB TV/movie·날짜 미정·재시도·중복·주소/계정/q/blur의 늦은 응답도 확인했다. 합성 등록17회(의도적 실패·재시도 포함), 진도 PATCH4회이며 운영 요청·비허용 외부 요청·fixture/페이지/수화 오류0이다.

선택 Node **43/43**, 문서·접근성 guard **33/33**, QA 구문/lint·타입/린트·격리 export·diff 종료0. 기존 EpisodeProgressCard 경고1만 유지했다. 제품3·순수 테스트1·새QA1·116/08/목차/이 기록4로 **9파일**만 변경했다. 기존111~115 제품/QA와 스포일러 미적용 상태를 보존했고 전체 앱 테스트는 반복하지 않았다.

모든 제공처에 없는 작품의 자유 등록은 현재 계약 밖이다. 공유 contents의 사용자 입력·소유권·중복 서버 정책이 필요하다. AniList MOVIE 상세format 누락, 대표identity DB fallback의 엄격 거절, Kitsu 주소, 실제 DB/RLS·운영 endpoint·실기기/Native/Safari/Firefox/OS 키보드/보조공학은 남은 한계다. Mac GUI·기존 서버·운영/원격/배포 상태·stage/commit/push/배포는 사용하지 않았다. 다음은 보류한 후기 스위치 이름과 핀 Space 문제를 해당 근거에서 이어가는 것이다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-searchcoverage116-y4lwrqke/evidence`. 스포일러 보류 근거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-spoiler-label116-4d_7vygc/evidence/PAUSED.md`.

## 본 시기 월·일 입력 접근성 이름 (docs/115, 2026-11-27)

기존111~114의 로컬18경로·HEAD `aef3c94`·인덱스를 보존한 후속이다. 실제 라이브러리 카드→작품 상세의 Chromium AX tree에서 ‘월 입력’2개·‘일 입력’2개를 확인했고 새 회귀1건이 문맥 이름 없음으로 실패했다. DateNumberInput의 필수 accessibilityLabel만 별도로 전달하여 처음/마지막×월/일의 이름4개를 구분했다. 짧은 placeholder/보이는 월·일, handler·값·숫자필터·2자리·힌트·오늘·스타일·114 이탈 보호는 그대로다.

같은 제품 소스에서 고유 **4동선**을 확인했다. 첫 선택4건 중 날짜 저장1건 통과 후, 기존 오류 안내를 QA가 잘못 예상한3건의 문구만 바로잡아3/3 통과했다. 단일4/4 실행이라고 쓰지 않는다. 320/390/1440px의 실제 AX 이름 유일성·Tab 순서·미완성 값·기존 오류/보조 안내·가로 넘침0,390px의 날짜 순서 차단→연도만 저장→새로고침을 확인했다. 선택 시즌1 libraryItem에 `2024-01-01`/`2025-01-01` PATCH1회이고 재저장·리뷰/핀 쓰기0, 비허용 외부 요청·fixture/페이지/수화 오류0이다. 다른 시즌·영화의 전체 회귀는 이번에 반복하지 않고 저장 코드 원문을 보존했다.

선택 Node **11/11**, 문서·접근성 guard **33/33**, QA 구문/lint·타입/린트·격리 export·diff 종료0(기존 EpisodeProgressCard 경고1). 제품1파일·기존 QA와115명세·목차·이 기록 **5파일**만 바꿨으며 이름 변경을 제거하면 시작 편집기 해시와 같고 이전25 case를 보존했다. 전체 앱 검사는 반복하지 않았다.

실제 VoiceOver/TalkBack·음성 제어·iOS/Android·OS 키보드·Safari/Firefox는 미검증이다. headless AX 트리와 DOM 키보드 입력 결과이며 사용자 Mac 화면/창/입력/캡처·기존 서버·운영/원격 조회·stage/commit/push/배포는 사용하지 않았다. 다음 독립 후보는 스포일러 Switch가 보이는 ‘스포일러 포함’과 연결된 접근성 이름을 갖는지 실제 AX로 확인하는 것이다. 소스상 이름 누락 후보이며 아직 실제 결함으로 확정하지 않는다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-date-labels115-k1o6bdcs/evidence`.

## 브라우저 이력 이동의 감상 초안 보호 (docs/114, 2026-11-27)

기존111~113의 로컬13경로·HEAD `aef3c94`·인덱스를 보존한 후속이다. 같은 86 회귀는 수정 전 확인 창 없이 라이브러리로 이동해 실패했다. 실제 headless Chromium의 취소 가능한 same-document traverse를 URL 변경 전에 막을 수 있음을 확인했고, 현재 감상 화면의 dirty/saving 범위에서 기존 `confirmDiscard`만 재사용했다. 취소는 원래 event만 막고 승인은 원래 이동을 진행한다. 자동/임시 저장·history/URL/state 재작성·원격 쓰기를 추가하지 않았다.

최초 후보의 child header 복귀에서 부모 focus가 먼저 바뀌어 불필요한 확인이 재현되어 실제 route pathname도 출발 주소와 일치하도록 보완했다. 최종 선택25건 중24건 통과 후, 다중 Back fixture가 tab의 replace 이력을 오인해 다른 문서로 넘어간1건만 같은 문서 hash 이력으로 바로잡아1/1 통과했다. 고유 **25동선**(기존 Esc13·감상 이탈12) 확인이며 단일25/25 실행이라고 쓰지 않는다. 320/390/1440px의 취소 시 원문6필드·같은 entry, 버리기/Forward의 저장값, 저장 중 차단·503/재시도, 계정 A→B 같은 작품, child push/header·미지원 API의 직접 진입 헤더·beforeunload·스토리지 비노출을 확인했다.

내비게이션/확인 자체의 리뷰·날짜·핀 쓰기0, 비허용 외부 요청·fixture/페이지/수화 오류0이다. 명시적 합성 저장 회귀만 review POST2회·날짜 PATCH1회이며 운영 요청과 구분한다. 선택 Node **21/21**, 문서·접근성 guard **33/33**, QA 구문/lint·타입/린트 종료0(기존 EpisodeProgressCard 경고1), 격리 export 통과. 후보 타입 검사는 누락된 비민감 생성 타입을 복사해 환경 오류4건을 해소했고 제품·설정을 우회 수정하지 않았다. 전체 앱 검사는 반복하지 않았다.

제품2파일·순수 테스트·기존 QA와114/86/113명세·목차·이 기록 **9파일**만 반영했다. 최신 제품 소스와 격리 export의 소스 해시가 같다. 기존 D-4의 버리기·push 정책과 계정별 데이터 계약은 유지한다. Native/실기기·Safari/Firefox·OS 입력/보조공학·실탭 전환·dirty Forward 단독·trailing slash는 미검증이다. 미지원/비cancelable/다른 문서 이동은 새 보호를 보장하지 않고 기존 guard/beforeunload만 유지한다. 다음 중복 없는 후보는 처음/마지막 본 시기 월·일 입력의 중복 접근성 이름 구분이다. Mac GUI·기존 서버·운영/원격 조회·stage/commit/push/배포는 하지 않았다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-reviewback114-lq82niww/evidence`.

## 연도 선택 입장 중 Esc와 초안 보존 (docs/113, 2026-11-27)

기존111·107·112의 로컬9경로와 HEAD `aef3c94`·인덱스를 보존한 후속이다. 준비 후 정상 닫기와 달리250ms 입장 중 Esc는 단독 연도 창을 무시하거나 중첩 부모 필터를 닫았다. 실제 Animation.pause로 고정한 수정 전390px2건 모두 실패했다. 기존 논리 modal stack의 읽기 getter만 노출하고 열린 web YearSelect가 top일 때만 keyup capture에서 닫아 부모로 같은 Esc가 내려가지 않게 했다. 선택·저장·애니메이션·native onRequestClose·기존 trap/restore는 그대로다.

후보14선택 중 **모달13동선 통과**, browser Back 취소1건은 확인 창 부재로 실패했다. 단독 입장5폭·모바일 중첩3폭·정상 감상2폭·부모 취소/적용2폭·desktop 즉시 적용1건에서 입력 초안·적용값·트리거 초점과 사용자 기록 쓰기0을 확인했다. 선택 Node **11/11**, 문서·접근성 guard **33/33**, 대상 QA 구문·lint와 diff 검사 통과. 타입/린트 종료0, 기존 EpisodeProgressCard 경고1 유지다. 전체 앱 검사는 반복하지 않았다.

브라우저 Back→Forward는 별도로 수정 전후 각각 확인해 후기→빈값·편집 날짜09/08→저장값05/06의 **초안 소실 미해결**을 확정했다. 기존86 D-4의usePreventRemove/beforeunload 패턴은 구현돼 있어 새 history 보정/임시 저장 정책을 이번 Esc 수정에 임의 추가하지 않았다. 새 QA의86 실패 진단을 유지하고 전체 파일을 통과로 표시하지 않는다. 최우선 후속은 [113의13.1](113_year_select_escape_during_entry_fixes_spec.md)에 기록한 이 보호 경계다. 월/일 입력의 접근성 이름 중복은 다음 낮은 후보이며 이번에 바꾸지 않았다.

제품2파일·새 QA와113명세·목차·이 기록6파일만 변경했다. 실제기기·native Back·OS 키보드·보조공학은 미검증이고 Mac GUI·기존 서버·운영/원격 조회·stage/commit/push/배포는 사용하지 않았다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-yearinput113-l7kn3bw3/evidence`.

## 핀 목록 키보드 재시도 초점 보존 (docs/112, 2026-11-27)

기존111·107 T-8의 로컬8경로와 HEAD `aef3c94`·인덱스를 보존한 후속이다. 합성390px에서 캐시 없는 목록 오류→실제 Tab/Enter→보류 요청→성공/재실패2건 모두 로딩과 종료의 초점이 BODY로 유실되는 것을 재현했다. 기존 목록 제목을 web의 tabIndex=-1 heading으로 두고, 현재 재시도에 초점이 있으며 data undefined/isError/비paused인 명시 재시도 직전에만 preventScroll focus한다. 완료 focus 예약·timer·107 job 수정·새 문구/스타일·저장은 추가하지 않았다.

원본과 같은 제품 소스의 격리 UI에서 **18/18 통과**(신규13·기존5),320/375/390/768/1440px의 성공/재실패·Tab 재접근·중간 사용자 Tab·이탈/회차 전환과111 paused/캐시·107 왕복을 확인했다. 사용자가 선택한 초점과 새 회차 초점 유지, 스크롤 불변·핀 혼입0·핀 저장0·비허용 외부 요청/fixture/페이지/수화 오류0이다. 선택 Node **19/19**·타입/린트 종료0, 기존 EpisodeProgressCard 경고1 유지다. 문서·접근성 guard **33/33**, 대상 QA lint도 종료0이다. 최신 사용자 지시에 따라 전체 앱 검사는 반복하지 않고 직전2,132건 기록과 구분했다.

이번 범위는 제품 화면·판정/테스트·기존 QA와 [112번 명세](112_pin_list_retry_keyboard_focus_fixes_spec.md)·목차·이 기록7파일이다. 공통 ErrorState/PinTimelineList·Query/저장/107 복원 정책·native 동작은 유지했다. 실제 기기·OS 키보드·보조공학 낭독·계정 전환 UI·Shift+Tab은 미검증이다. Mac GUI·기존 서버·운영/원격 조회·stage/commit/push/배포는 하지 않았다. 다음 독립 후보는 핀 외 라이브러리/시청 기록의 키보드 입력 완료·취소 흐름이며, 아직 결함으로 확정하지 않는다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinretryfocus112-5eig7bir/evidence`.

## 캐시 핀 목록 조회 실패 후 복귀 확인 (docs/107 T-8, 2026-11-27)

사용자 연속 개선 요청에 따라111번 변경7파일과 인덱스를 보존하고107 T-8의 실제 목록 조회 실패 복귀를 확인했다. 시작 HEAD `aef3c94`이며 제품3파일이 직전 합성 export와 같아 빌드를 재사용했다. 단순 Back 실험에는 실패 GET이 없었으므로 timeout을 제품 결함으로 세지 않았고, 실제 stale 목록400 응답을 확인하는 visibility gate로 분리했다.

132개 가변 높이 핀의 깊은 행→상세→목록 조회 실패→헤더/브라우저 Back→재연결을320/390/1440px에서 **6/6 통과**했다. 오류 중/재조회200 뒤 모두 같은 ID·행 초점, 상대Y 차이0px·핀 저장0, 비허용 외부 요청·fixture/페이지/수화 오류0이다. 제품 결함이 재현되지 않아 코드는 유지하고 기존 QA에6개 회귀만 추가했다. 앞선111 제품·캐시·일반 복귀·첫 offline 빈 상태 계약은 바꾸지 않았다.

107명세 T-8/13.5와 목차·이 기록에 범위를 남긴다. 무캐시 오류 뒤 수동 재시도 복귀·실제503·OS 키보드/실기기는 미검증이다. 5분 시계 진행만으로 무캐시를 만들었다고 주장하거나 캐시를 강제 삭제하지 않았다. Tab은 기존 D-5의 사용자 탐색 우선 정책을 유지한다. QA/문서만 바뀌어 전체 앱 검사는 반복하지 않고 관련 검사만 수행한다. 기존 사용자 변경·HEAD·인덱스·서버·Mac GUI와 원격/운영은 보존했으며 stage·commit·push·배포하지 않았다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinreturn112-kb8cg4i2/evidence`.

## 핀 목록의 첫 오프라인 조회 안내 (docs/111, 2026-11-27)

새 사용자 승인에 따라 APK·출시·배포 점검을 제외하고 실제 사용 불편 한 건을 수정했다. 시작 HEAD `aef3c94`, 작업트리·인덱스는 깨끗했다. 합성390px에서 온라인 회차 화면→실제 브라우저 offline→회차 행→핀 목록으로 진입하면 기존 핀이 있어도 ‘아직 핀이 없어요’1개·재시도0·연결 안내0·핀 GET0을 확인했다. 106의 상세 단건 복구와 다른 목록 첫 조회 문제다.

`data===undefined && isPaused`에서만 기존 ErrorState의 연결 안내·active.refetch와 polite 영역을 보여 준다. 조회가 보류된 동안107 복원을 준비 완료로 보지 않는다. 캐시핀/성공한 빈 배열, Query키/정책, 저장·초안·공통 UI·스포일러는 그대로다. 제품3파일과 기존 QA, [111번 명세](111_pin_list_offline_recovery_fixes_spec.md)·목차·이 기록만 변경했다.

같은 제품 소스의 headless 선택14건 중13건 통과 뒤 영화 버튼의 아이콘 포함 이름 locator를 정정하고 해당1/1을 통과했다. 고유14동선(신규10·기존4) 확인이며 단일14/14 실행이 아니다. 320/375/390/768/1440px, 첫조회·offline Enter 재시도·재연결·영화·캐시핀/[]·온라인 오류·회차 전환과 기존 상세/깊은 목록 복귀를 확인했다. 신규10동선 저장0, 기존 회귀의 명시 합성 저장4회이며 비허용 외부 요청·fixture·페이지·수화 오류0이다. QueryObserver3건과 기존 pinListReturn 선택 검사도 통과했다. 원본 정상 진입점의 전체 마감 검사는 한 번 실행해 **2,132/2,132**, 타입·린트 종료0, fail/skip/cancel0을 확인했고 기존 EpisodeProgressCard:71 경고1만 유지했다. 이후 제품·QA 소스는 바꾸지 않았다.

격리 웹 export는 새 TMPDIR와 clear에서 통과했다. 사용자 화면·기기·기존 서버·운영·원격 조회·GitHub/Vercel·stage·커밋·push·배포는 하지 않았다. 실제 iOS/Android·OS 키보드·보조공학 낭독·계정 전환 UI는 미검증이다. 다음 독립 후보는107 T-8 중 목록 자체 조회 실패 후 상세에서 돌아올 때 위치·초점 복원이 유지되는지이며, 아직 결함으로 확정하지 않는다.

증거 폴더: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-pinlist111-ns5livpj/evidence`.

## 출시 전 정리·묶음 커밋 (docs/110, 2026-11-27)

시작 HEAD는 `2fe1470b2a1c7c20a96b38f5a3cd8f841724505e`, `git status --short`는127항목(인덱스0)이다. 명세 작성 시126항목과 달랐지만 허용 경로로 전부 분류했다. 첨부 폴더는 열지 않았고, `.gitignore` 한 줄과 `mobileIntegratedJourney.cjs:611`의 파일 끝 빈 줄1개만 고친 뒤 스냅샷을 고정했다.

스냅샷 S와 C5(`8a61ab9e065fea233ea232569f291535b4b0ba19`) 트리는 모두 `e9e71320c4a5e5470dd7c6f20dc3eefa9bc8fa14`로 일치한다. C5 직후 작업트리·인덱스는 비어 있었다. C1~C5는140경로를 중복·누락 없이 파일 단위로 보존했다. 커밋 훅은 건너뛰지 않았다.

| 묶음 | 커밋 | 제목 | 파일 수 | 실제 검사 | 합친 묶음 |
| --- | --- | --- | --- | --- | --- |
| C1 | `6b9442e918c5` | test: discover nested test files | 3 | 임시 worktree: 1,966/1,966, 타입·린트 종료0 | 없음 |
| C2 | `3e311ea6bc1b` | chore: update agent guidance and ignore codex attachments | 4 | 불필요(명세 6.2) | 없음 |
| C3a | `91d17bf20073` | fix: prevent duplicate authentication form submissions | 6 | 임시 worktree: 1,967/1,967, 타입·린트 종료0 | 없음 |
| C3 | `1dcc7b1bb2f4` | feat: improve watch records, pin recovery, and list return | 90 | 임시 worktree: 2,124/2,124, 타입·린트 종료0 | 없음 |
| C4 | `cce2c3355c52` | test: add headless QA journeys | 14 | 불필요(명세 6.2) | 없음 |
| C5 | `8a61ab9e065f` | docs: add specs 95-110 and predeploy review | 23 | 불필요(명세 6.2) | 없음 |
| C6 | 본 커밋(최종 SHA는 증거·최종 보고) | docs: reorder work log and clarify status labels | 5 | 커밋 전2,129/2,129·타입·린트 종료0, 커밋 후 임시 worktree 결과는 증거에 기록 | 없음 |

C6는 기존 기록7절을109→108→상세 조회 실패 후속→107→106→105→104 순으로 옮기고, 목차 용어·5행의 상태·110행 결과, docs/08의4곳, 작성 패턴의2문단 및 문서 회귀 테스트5개만 정리한다. 이동 전후 기존 줄의 정렬 해시가 같고 각 절 본문은 그대로다(이 새 절 제외).

기준선은 `npm test` **2,124/2,124**, 타입·린트 종료0이다. 새5개를 먼저 추가한 STEP4는 **2,125/2,129**, T-1·T-2·T-3·T-5만 실패하고 T-4는 통과했다(종료1, skip0). C6 정리 후 커밋 전 검사는 **2,129/2,129**, 타입·린트 종료0, fail·skip·cancel0이다. 커밋 후 임시 worktree 게이트의 실제 SHA와 결과는 증거·최종 보고에 별도로 기록한다. 기존 EpisodeProgressCard exhaustive-deps 경고1개는 보존한다.

C1 사전 실험에서 의존성 심볼릭 링크까지 임시 인덱스에 잡힌 계산 오류를 발견해, 임시 worktree의 트리 계산만 명시 경로로 정정했다. 원본에는 그 링크를 stage하거나 커밋하지 않았고 S는 변하지 않았다. C1 메시지 파일 누락으로 실패한 커밋 시도1회도 기록했으며, 동일한 정상 훅을 거친 다음 시도만 실제 커밋을 만들었다. E-2·E-3 합침, E-4 실패, E-6 대용량/바이너리, E-7 추가 절, E-8 트리 불일치, E-9 생성 타입 누락은 발생하지 않았다.

로컬 커밋과 터미널 검사만 수행했다. 이 정리는 새 웹 빌드·실기기·운영 DB·Edge·호스팅의 재검증이 아니며, 사용자 Mac GUI·기존 서버·운영 서비스·push·태그·PR·배포를 사용하지 않았다. D-1~D-6의 변경이나 계약 충돌은 없다. 아래 사람 작업은 명세8장 원문이며 원격 현황을 이번 작업에서 재조회한 결과는 아니다.

증거 폴더: `/Users/youngilkim/SceneNote-candidates/SCN110-release-prep-e9e71320c4a5-20261127T124816Z`.

**출시 전 사람이 할 일**
1. **출시 경로 결정.**
   - 앱이면 EAS를 설정하고 내부 테스트 빌드(TestFlight·Play 내부 테스트)를 만든다.
   - 웹이면 Vercel을 연결하고 정식 주소를 정한다.
   - 정식 HTTPS 주소를 `app.config.ts`의 `publicWebOrigin`에 넣으면 앱 공유 버튼이 다시 나타난다(docs/90).
   - 저장소에는 `eas.json`, EAS projectId, Vercel 연결이 없다.
2. **Edge Function 재배포.**
   - 2026-11-27 `npm run edge:drift` 기준으로 16개 모두 운영보다 코드가 새롭다. 최근 배포는 2026-11-16이다.
   - `delete-account`는 한 번도 배포되지 않아 회원 탈퇴가 실패한다. 앱 안 계정 삭제는 앱스토어·플레이 심사 요건이다.
   - 배포 뒤 공유 링크의 스포일러 가림(docs/91)을 비로그인 창에서 확인한다.
3. **실기기 확인.**
   - 이 Mac에는 Xcode가 없다(Command Line Tools만). 11-26 기록 기준으로 연결된 Android 기기도 없다.
   - Android 폰의 Expo Go나 Xcode 설치 뒤, docs/95~109의 "실기기 미확인" 항목을 한 번에 확인한다. 대상은 키보드, 안전 영역, 큰 글자, 핀 저장 흐름이다.
   - 핀 초안 복구(docs/105)는 웹 전용이다.
4. **운영 DB 확인(대시보드, 읽기만).**
   - `library_shares`의 `library_shares_delete_own`·`library_shares_select_own` 정책(docs/90)
   - `reviews.is_spoiler` 컬럼(docs/91)
5. **데이터 정리 여부 결정.**
   - 방영일과 같은 날짜로 저장된 본 시기(docs/92 D-5)
   - `#`가 붙은 기존 태그(docs/94)
6. **다음 작업 제안.** 출시 경로가 정해질 때까지 새 개선 명세를 늘리지 않는다. 그 뒤에는 실제 사용에서 겪은 불편만 고른다.

## 라이브러리 최근 시청순 (docs/109, 2026-11-27)

사용자 승인으로 108번 카드 개선 위에 **최근 시청순**을 추가했다. 모바일 필터 시트와 태블릿/데스크톱 상세 필터에 표시하고, 선택하면 회차 시청 완료 체크 시각 기준이며 시각이 없는 작품은 뒤에 표시한다는 안내를 제공한다. 기존 최신순/오래된순의 공개 연월 의미와 기본값 latest는 유지한다.

정렬 키는 기존 batch가 이미 읽던 `user_episode_progress.watched_at`에서 별도 파생한 `last_watched_event_at`이다. `last_watched_episode`의 확정 여부와 분리해 whole-work의 실제 시각은 유효하지만 회차 join/동률 때문에 문구를 확정할 수 없는 경우도 정렬한다. 시즌은 실제 소유 범위가 확인된 기록만 쓴다. 미확정 시즌 후보가 더 최신이면 시각도 추정하지 않지만, 정확히 같은 최신 시각의 확정 시즌 기록이 있으면 그 시각은 확인된다. 입력 순서와 다른 작품의 시즌 연결에 의존하지 않도록 보완했다. 관련 후보의 시각 누락/잘못된 값은 대체하지 않는다.

공용 DateSortOrder/contentSort는 수정하지 않았다. 비교는 시간대와 PostgreSQL microseconds를 보존하고, 시각 내림차순→시각 없음→불변 library_item_id 순이다. 수정일·등록일·수동 진도 변경·완료 상태·연도만 입력해도1/1이 되는 `last_watched_at` DATE를 시청 시각으로 만들지 않는다. 기존 저장·Query 키/배치·계정·회차 카드 문구를 유지하고 새 서비스 SELECT/RPC/SQL/RLS/설정이나 쓰기를 추가하지 않았다. 현재 비활성인 공유의 서버 타입은 기존 두 모드뿐이라 새 모드는 서버로 잘못 보내거나 자동 변환하지 않고 지원 안내로 막는다. 기존 두 모드의 공유는 보존했다.

| 검증 | 실제 결과 |
| --- | --- |
| 수정 전 | 원본 URL parser는 recently_watched를 latest로 반환해 기대 검사 exit1. 기존108 합성 export의390px 실제 필터 dialog에는 최신/오래된순만 있고 최근 시청순 버튼0, baseline390-01 exit1. 이미 raw1032행의 두 페이지와1030작품/11batch를 소비한 상태에서 재현했으며 fixture/페이지/하이드레이션/합성 밖 오류0. |
| 순수 T-1~T-3 | 새 librarySort.test.ts **31/31**. 시간대·1µs·epoch0·달력/날짜만/invalid·시각 없음·동률의 ID/입력순서/수정일 독립성·whole/season/AniList·unknownjoin/시각·1100행 전체 정렬→slice·검색/필터·URL·계정별 snapshot. 첫 실행29/31에서 시즌 동률 unknown-first의 시각/null 변화와 다른 작품의 시즌 귀속2건을 재현한 뒤 격리 최소 수정, 최종31/31. 기존 lastWatchedEpisode.test.ts도 수정 없이22/22·기존 파일 해시 동일. |
| 실제 4폭 T-4~T-5 | 최종 원본 `node --test scripts/qa/libraryRecentWatched.cjs` **7/7, exit0**(37.77초). 기존 headless Chromium151.0.7922.34, 320×640·390×844·768×1024·1440×900. 각 폭의 실제 필터에서 최근/최신/오래된순 선택, 모바일 취소→재열기→적용,320px 키보드 Enter, 목록/갤러리·검색·상태·유형 조합·문구/선택 상태·가로 넘침0. OS 키보드/실기기 검증은 아니다. |
| 전체 페이지 정렬 T-5 | 각4폭에서 서버 library range0의1000행에는 최신 작품이 없고 range1000의32행에 있었다. 전체1032행·1030고유작품을 소비한 뒤 최근순 선택 직후 실제 첫 카드가 후반 최신 작품1029. 기존100-ID batch11건(100×10+30), ID합집합1030·중복/누락0, 전체progress GET11=11batch·개별 eq/no-in GET0. 이후 UI slice하는 현재 파이프라인을 보존했다. |
| 복귀·필터 T-6 | 새 sort의 URL/검색어와 실제 상세 헤더 이전·브라우저 Back/Forward·상세 새로고침 후 복귀를 확인. 검색 중 정렬 변경 뒤 해제 시 새 정렬의 결과를 유지하고 이전 정렬의 검색 원점을 강제하지 않았다. 모든 기존 깊은 목록 픽셀 복원·직접 진입 조합을 전면 재검증한 것은 아니다. |
| 편집·시청·계정 T-7 | 합성 raw updated_at·리뷰·본 시기 DATE만 바꾼 뒤 reload에서는 최근 순위 불변. raw watched_at 새 이벤트 뒤 reload에서는 실제 새 순위로 변경하고 시즌 범위를 유지했다. 실제 DB mutation/롤백 즉시 갱신을 검증했다고 주장하지 않는다. SDK B세션 뒤 실제 B authorized GET을 관찰하고 늦은 A응답에도 이전 계정 작품/순위가 다시 노출되지 않았다. |
| 버튼 보완 T-4 | 첫 후보7건 중4통과·3실패는 같은 desktop sort target 높이 미달이었다. 768px에서 최근칩90.015625×35px를 진단한 뒤 sortButton 전용 min44만 적용(일반 필터 불변). 최종768/1440 최근90.015625×44px, 기존 최신/오래된순도44px. 모바일 recent89.90625×44px·overflow0. 수정 후 실패3건3/3와 원본 최종7/7을 별도로 보존했다. |
| 요청·쓰기 T-8 | 모든 최종7건의 writes/realBackendRequests/blocked/fixtureErrors/pageErrors/hydration 각각0. 계산된 last_watched_event_at/회차 객체를 fixture나 app cache에 주입하지 않고 실제 클라이언트 서비스가 raw watched_at을 소비했다. 카드별 추가 요청·새 표시/정렬 쓰기0, 서버/운영에 요청하지 않았다. |
| 원본 필수 검사 T-8 | `verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: **2,124/2,124**(직전2,093+31), 타입·린트 exit0. 기존 EpisodeProgressCard.tsx:71 exhaustive-deps 경고1만 보존. 최종 합성 public env·offline/no-dotenv/no-telemetry·별도 HOME/TMPDIR의 격리 Expo export exit0. 실제 운영 산출물/배포/네이티브 빌드 검증은 아니다. |
| 원본 반영·N-1 | 제품7·단위 테스트1·QA1·문서5의14경로만 시작 해시를 확인해 충돌 없이 원본 로컬에 반영했다. 원본 인덱스/HEAD·비대상 변경·기존108 카드·서버/SCNINT 보존 후보를 지켰다. 실iOS/Android/Safari·낭독기/OS 입력/글자 확대·운영 DB/RLS/실제 사용 기록·호스팅·공유 숨김 UI는 미검증이다. |

증거는 임시 `scenenote-recentwatch112-e7mug439/{original-baseline.json,applied-source.json,logs/,verification/}`에 보존했다. 원본 QA와 최종 실행본 SHA256은 `70a76c8f847f7b0280b15bd8cce82f6e6cb27190eb64e3b8342eefc66609b6d7`, 최종 실행은 `verification/final-original/report.json`, `logs/final-original-ui-result.json`이다. 격리 빌드 소스와 반영한 제품/단위 테스트의 바이트 일치를 확인하고 합성 빌드·데이터·환경 파일을 제품 소스나 기존 후보에 복사하지 않았다.

Mac 화면·창·탭·마우스/키보드·캡처/CUA, 운영 Supabase/DB/외부 API·유료 호출·호스트/계정 설정·기존 서버와 병행 프로젝트 리소스에 접근하거나 변경하지 않았다. QA는 자신이 만든 loopback port0 서버와 headless 브라우저만 종료했다. 이전 핀 저장 재시도 실험은 재개하지 않았고 stage/commit/push/배포0이다.

## 라이브러리 카드의 마지막 시청 시즌·회차 (docs/108, 2026-11-27)

사용자 승인으로 목록·갤러리에 `시즌 1 · 2화까지 시청`을 추가했다. 최고 번호나 누적 진도가 아니라 실제 `user_episode_progress.watched_at`이 가장 최근인 현재 회차 기록을 사용한다. 회차와 해당 작품의 실제 시즌 연결이 확정될 때만 표시하며, 최신 연결/시각 미확정·서로 다른 회차의 시각 동률·영화·시청 기록 없음·수동만 있는 누적 기록은 추정하지 않는다. 시즌별 등록 범위와 AniList 실제 시즌 번호를 유지하고, 완료 상태가 시청 기록을 만들어 내지 않는다. 수동 포인터의 갱신 시각은 회차 체크 후 동기화에도 바뀌므로 최신 시청 시각으로 사용하지 않았다. 기존 시청 이력 테이블을 신설하거나 운영 기록을 해석·이관하지 않았다.

기존 진행 배치 SELECT에 `watched_at`만 추가하고 `last_watched_episode`를 별도로 파생한다. 기존 누적 최대·다음 회차·수동 진도·상태·쓰기 payload·Query 키는 그대로다. 두 카드에는 줄바꿈 가능한 기존 micro 토큰과 숫자 고정폭, `마지막 시청: …` 접근성 이름을 사용했다. 전체 라이브러리 라우트나 복귀 훅은 수정하지 않았다. `ContentCard`의 compact=true는 현재 제품 진입점이 없어 별도 화면 검증을 했다고 주장하지 않는다.

| 검증 | 실제 결과 |
| --- | --- |
| 수정 전 | 보존 SCNINT의 실제390px 라이브러리 카드에서 기존 다음20화·19/20화는 표시되나 새 마지막 시청 라벨은0. 기존 배치2건의 watched_at projection=false, 기대 라벨 검사 exit1. 원본 순수 매핑도 expected S1E2 대신 undefined로 실패했다. 가상 목록 준비 locator/ESM 로더의 초기 하네스 오류는 제품 실패와 분리했다. |
| 순수 회귀 | 새 `lastWatchedEpisode.test.ts` 22/22. 역순 시즌·시간대·동률·최신 미확정·누락 시각·다른 작품/시즌·실제 단일 시즌·영화/수동/완료·입력 불변·기존 최대/개수/다음 진도. 격리 구현 중 최신 unknown season ID를 무조건 타 시즌으로 제외해 옛 회차를 표시하던 경계가21/22에서 발견돼 최소 수정 후22/22. 기존 테스트 view helper는 표시용3필드만 받도록 타입을 좁혔다. |
| 실제 UI 기본7건 | 합성 raw PostgREST 응답을 사용한 headless Chromium151.0.7922.34에서7/7, exit0. 320×640·390×844·768×1024·1440×900 각각 목록/갤러리, 총80개 표시/미표시 관찰. 실제 label·접근성 이름·자동 줄바꿈·가로 넘침0·카드 클릭을 확인했다. 계산된 last_watched_episode를 fixture로 주입하지 않았고 실제 SELECT에 watched_at이 있을 때만 원시 시각을 응답했다. |
| 갱신·계정·복귀 | 새 합성 시청 기록 이후 새로고침→마지막4화 반영→실제 작품 상세→헤더 이전에서 같은 검색어/보기·카드 유지. SDK 이벤트로 B계정 전환 뒤 B의 실제 합성 batch GET을 관찰하고 늦게 반환한 A응답에도 A회차 노출0. 긴 목록의 모든 픽셀 복원 조합을 이번에 재실행한 것은 아니다. |
| 실제 회차 체크 추가1건 | 같은 빌드에서 실제 카드의 계속 보기→회차 화면의6화 체크→기존 synthetic upsert1회→라이브러리 batch2 재조회→헤더 이전으로 마지막 시즌1·6화 반영. 최초 진입 후 문서 탐색/새로고침0, 기존 최대19/20 보존. 기본7의 표시/탐색 쓰기0과 기존 기록 기능의 합성 쓰기1을 구분한다. 고유 UI 검증 총8건. 실제 DB/RLS가 아닌 메모리 fixture이다. |
| 조회·쓰기 | 고유 작품109개는 기존100-ID 한도에 따른 batch2건을 사용했다. 검색/보기 전환으로 추가 진행 조회0·카드별 새 쿼리0. 기본7의 쓰기/합성 밖 요청/fixture 오류/페이지 오류/하이드레이션 오류 각각0. 추가1건도 운영 요청0·새 표시 때문에 추가된 쓰기0이며 명시 회차 체크만1회. |
| 원본 필수 검사 | `verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: npm test **2,093/2,093**(기존2,071+22)·타입·린트 exit0. 기존 EpisodeProgressCard.tsx:71 exhaustive-deps 경고1만 유지. 격리 합성 env·별도 HOME/TMPDIR·offline/no-dotenv/no-telemetry의 최종 Expo web export exit0. 실제 배포용 산출물이나 실기기 빌드가 아니다. |
| 원본 반영 | 시작 파일 해시를 다시 확인한 뒤 제품6·단위 테스트2개만 충돌 없이 원본 로컬에 반영. QA 하네스1·108 명세·목차·08 데이터 흐름·11 화면 계약·이 기록을 별도 추가/보완했다. 기존 변경을 되돌리거나 Git stage하지 않았다. SCNINT 보존 소스325개는 수정하지 않았다. |
| 미검증 | 실제 iOS/Android·Safari·OS 키보드/글자 확대·낭독기·운영 DB/RLS·실데이터·실제 호스팅/배포·시청 체크 후 원격 저장의 원자성. 실제 시청 영상/전체 재시청 이력을 추적하는 기능은 아니다. |

이번 검증은 별도 loopback 임시 포트(port0)와 headless context로 진행했다. 사용자 Mac 화면·창·탭·OS 입력·캡처/CUA와 기존 서버/프로세스, 병행 Underbar 리소스에 접근하거나 종료하지 않았다. QA가 만든 서버/브라우저만 종료했다. 운영 Supabase·외부 API·유료 호출·설치/호스트 설정 변경·커밋·푸시·배포는0이다.

이전 핀 커밋 후 응답 유실 실검증은 사용자 우선순위 변경으로 **DB 실험 전 중단**했다. SCNINT-9fb27fdbc5f3 product325개가 manifest와 일치하고 원자 RPC/RLS/마이그레이션 계약은 읽기로 확인했으나 실제 Supabase/DB/Auth/RPC 호출·새 서비스·다운로드·실험 브라우저는0이다. 기본 CLI wrapper의 Node26 의존성 오류와 Docker/socket 부재를 확인했고 호스트를 바꾸지 않았다. 따라서 실제 커밋 확인·응답 유실·동일 UUID 재시도·최종 행 수/핀 링크는 여전히 미검증이며 이번 카드 합성 검증으로 대신하지 않는다.

재현 근거는 임시 `scenenote-lastwatched111-0izho5ck/`의 `original-baseline.json`, `applied-source.json`, `previous-real-db-status.json`, `logs/`, `verification/`에 있다. 새 제품/테스트와 계약은 원본 저장소에 남았고 `scripts/qa/libraryLastWatched.cjs`를 사용해 동일 합성 시나리오를 다시 실행할 수 있다. 생성 로그/합성 빌드는 제품 소스나 기존 SCNINT 후보에 복사하지 않았다.

최종 원본 QA 진입점도 `node --test scripts/qa/libraryLastWatched.cjs`로 동일 격리 빌드에 대해 **8/8, exit0**을 확인했다. 영구 경로의 산출물 경계와 새 하네스 린트(`__dirname` 환경 선언·동등한 HEAD 응답 분기·미사용 변수 제거) 반영 후의 확인이다. 최초 기본 sandbox 실행은 loopback listen EPERM으로 setup에서 중단됐으며 제품 실패로 세지 않았다. 승인된 loopback/headless 범위의 실행 권한으로 재실행해 통과했다. 최종 증거는 `verification/final-root-permitted/report.json`, `logs/final-root-permitted-ui-result.json`, `final-scope-audit.json`이다. 최종 변경은14경로(제품6·단위 테스트2·QA1·문서5)이고 시작 해시 대비 비대상 변경0·HEAD/인덱스 불변·보존 후보325파일 불변을 확인했다. 새 Markdown 링크5개·명세14절·QA 구문/대상 린트·diff 검사를 확인했다.


## 성공 저장 핀의 일시적 상세 조회 실패 후속 (docs/106·107, 2026-11-27)

기준선390px에서 전체503 GET8회 소진 후 오류/수동 재시도는 정상이며 같은 ID의9번째200과 저장1회를 확인했다. 반면 격리 브라우저 실제 offline에서는 GET0인 Query pause를 skeleton으로 표시하고 재시도 안내가 없어120RAF 관측에서 불편이 재현됐다. 저장 유실이 아님은 재연결 후 같은 핀을 읽어 구분했다. 제품 수정은 app/pins/[id].tsx의 데이터 없는 isPaused 안내1줄뿐이다. 기존 저장·조회 재시도·캐시/편집·106 receipt·107 목록 복원 정책을 바꾸지 않았다.

최종 SCN106R-68542b683dcf에서 신규 고유15(핵심10·후속5)와 기존106 기본12·107 core6·105 편집5의23, 합계 headless38/38이 통과했다. 신규 각case 저장 RPC/레코드1개이며 재조회·복귀가 쓰기를 늘리지 않았다. 320/390/1440의503/오프라인, 온라인 transport 실패,404 오류/빈 응답, SDK 계정·회차 SPA 뒤 늦은 읽기, 스포일러, cached offline 편집과 깊은 목록 위치/초점 복귀를 확인했다. 관련 순수34·타입/린트·격리 export는 exit0이고 영구 수동 QA는 scripts/qa/pinReadRecoveryJourney.cjs다. 후보·실행 SHA·하네스 조건·장부는 docs/106의13.5, 상세 실패와 목록 Query 실패의 구분은 docs/107의13.4를 따른다.

원본 완료:6파일(제품1줄·신규 QA1·문서4)만 반영했고 비대상 기존771파일·HEAD·인덱스/cached diff를 보존했다. 원본 제품은 후보1과 동일하며 전체2,071/2,071·typecheck·lint가 모두 exit0이다. 기존 EpisodeProgressCard:71 경고1개를 유지했고 로그는 scenenote-verify-_2cj4v78에 있다. 자체8081은 종료했고 문서·해시·diff 공백을 확인했다.

실기기/Safari·OS 연결/키보드·운영 DB/RLS/호스팅·다른 작품 SPA·직접 주소의 조회 실패는 이번 추가 QA에서 미검증이다. GET의 즉시 취소 정책을 새로 구현한 것이 아니며 현재 화면/초점 오염 방지를 검증한 범위다. 사용자 맥 GUI/캡처·기존 서버·운영/외부 서비스·Git stage/commit/push·배포는 사용하지 않았다.


## 핀 목록 상세 왕복 위치·초점 (docs/107, 2026-11-27)

가변 높이의 긴 회차 핀 목록에서 상세를 열고 돌아오면 320·390·1440px 모두 원래 핀이 사라지고 scroll0으로 돌아가는 고유 결함1개를6경로에서 재현했다. ContentPins만 opt-in하여 owner epoch·작품/회차·실제 출발/상세 history identity에 ID/상대 위치를 묶었다. 삭제 시 원래 순서의 가까운 생존 ID, 모두 없으면 안전한 기본 목록을 사용한다. 데이터와 레이아웃 준비 뒤 보정·행 초점을 완료하며 사용자 조작은 이전 job을 취소한다. 105 초안/생성 UUID·106 성공 receipt·저장 서비스/Query 키·스키마·스포일러 공개 정책은 유지했다.

중간 후보에서 실제 history commit보다 React 경로 통지가 앞서는 관찰 누락과, 반복 Forward/Back의 새 Root에서 SDK 인증 재확인이 job을 취소하는 원인을 구분했다. 107 Root 관측의 bounded 대기/document popstate bridge, 같은 세션 인증 대기 후 재개로 해결했다. 실제 계정/epoch 변경과 명시 사용자 취소 후에는 과거 복원을 재생성하지 않는다.

최종 SCN107-5b795c312e72의 신규 headless14·별도 키보드1·기존104대표6/105복구14·편집5/106기본12 합계52건이 통과했다. 세 폭의 기본/반복 복귀는 같은 ID·행 초점과 상대 위치 오차0.4px 미만이며, 삭제·prepend/재정렬·지연 중 wheel 취소·최신 수동 viewport·신규 저장/빠른 CTA·SDK 계정 순환·직접 진입을 구분했다. 순수 신규15 포함 전체2,071·타입/린트·격리 export는 exit0, 기존 EpisodeProgressCard:71 경고1개는 보존했다. 영구 QA는 scripts/qa/pinListReturnJourney.cjs이며 후보·SHA·명령·테스트별 장부와 원본 반영 검사는 docs/107의13장을 따른다.

실제 Safari/iOS/Android·OS 키보드/낭독·운영 DB/호스팅은 미검증이다. 전체삭제/리사이즈·목록 조회 실패 복귀 재시도·touch/drag/키보드 취소·다른 작품/회차 SPA 조합은 이번 웹 사례에 없으며 순수/코드 근거와 구분했다. 맥 GUI·화면 캡처·기존 서버·운영·유료 API·Git stage/commit/push·배포를 사용하지 않았다.

원본 완료:14파일(기존8·신규6)만 반영했고 비대상 기존762파일·HEAD·인덱스/cached diff는 보존했다. 제품8파일은 최종 후보8과 같은 바이트다. 반영 후 원본의 npm test2,071/2,071·typecheck·lint가 모두 exit0이며 로그는 scenenote-verify-iucun15c에 있다. 문서 경로/색인·diff 공백과 자체8081 종료를 확인했다.

## 방금 저장한 핀 보기 (docs/106, 2026-11-27)

원본 완료: 이번13파일(기존7·신규6)만 반영했고 비대상 기존757파일·HEAD·인덱스/cached diff는 보존했다. 최종 후보3 제품7파일과 원본은 같은 바이트다. 반영 후 원본 정상 npm test2,056/2,056·typecheck·lint가 모두 exit0이며, 후보3에서도 새 흐름14·기존 회귀25의합계39건을 전부 재검증했다. 생성/복구/보기의 기록 쓰기를 분리한 근거와 미검증 범위는 docs/106의13장을 따른다.

생성 성공 응답의 pin ID·owner·content·episode를 현재 폼/인증 epoch와 대조하고 기존 컨텍스트 목록으로 돌아간다. 목록 상단의 명시 버튼은 새 행이 없거나 조회 중이어도 그 ID의 상세를 연다. 시간·정렬로 추측하거나 자동 스크롤/재저장하지 않는다. 메모리 receipt는 계정·새 생성·다른 문맥/무관 경로에서 정리하고 같은 목록/상세/Back에서는 유지한다. 실제 단건 데이터와 일치한 뒤만 heading에 초점을 준다.

후보1에서 임시 null 상세의 캐시 때문에 재선택이 GET을 하지 않는 것을 재현해, 명시 재선택 때 해당 null/error 단건만 무효화하고 데이터 없는 refetch를 로딩으로 표시하도록 보완했다. 원래 105 복구·생성 UUID·핀 저장 서비스/Query key·스키마는 보존했다.

최종 후보 SCN106-a935a02e9b37의 신규 12개·다른 작품/삭제 2개와 기존 105 복구 14개/편집 5개·104 대표 복귀 6개의 합계 39건이 통과했다. 대표 320·390·1440 CSS px, 실제 SDK 계정 순환·늦은 이전 계정 응답·조회 실패 재시도·영화 시간 없음·스포일러 가림과 키보드 초점을 확인했다. 후보 export는 exit0이며 신규 순수 14개를 포함한 전체 2,056개·타입·린트 완료 결과와 원본 반영은 docs/106의13장에 구분한다. 영구 수동 QA는 scripts/qa/savedPinReturnJourney.cjs다.

실제 Safari·iOS/Android·VoiceOver/TalkBack·OS 키보드·운영 DB/RLS/API·호스팅은 미검증이다. SDK GET503의 최종 오류 대기는 하네스 시간을 초과해 terminal400→명시200으로 조회 실패를 확인했으며 같은 실환경 결과로 간주하지 않는다. Mac 화면/OS 입력/캡처·기존 서버·인덱스·원격은 보존했고 커밋·푸시·배포하지 않았다.

## 웹 핀 초안 선택 복구 (docs/105, 2026-11-27)

105번 후속 승인으로 웹 같은 탭의 미저장 핀 초안을 sessionStorage에 best effort 보관하고 `이어서 작성`을 눌러야 원문을 반영한다. owner·작품·실제 season/episode·create/edit·편집 pin/baseline을 분리하며 자동 서버 저장은 없다. Provider 수명과 비동기 복구 scope를 분리해 계정/회차 전환과 조회 갱신의 atom 초기화 경쟁을 막았다. 저장/삭제 성공·명시 버림은 보관을 정리하고, 실패 뒤 현재 입력과 같은 생성 UUID를 유지한다. 쓰기 거부 때문에 버린 초안이 부활하는 것을 합성 브라우저에서 재현해 key 삭제 fallback을 추가했다. 쓰기·삭제 모두 거부되면 메모리만 정리 가능한 한계가 있다.

수정 전 3폭 초안 유실 재현 뒤 최종 SCN105-1cb31fc9aae2에서 복구/실패·응답유실/계정·저장소/선택 UI14건, 독립 edit5건(3+1+1 실행), 영화/실회차 분리2건·편집 pending 잠금1건을 확인했다. 기존104 탐색21건과 핀 저장·이탈3건도 동일 후보에서 통과했다. 전체 순수2,042건·타입·린트·합성 export exit0이며 기존 EpisodeProgressCard 경고1개는 보존했다. 영구 QA는 scripts/qa/pinDraftRecoveryJourney.cjs다. 파일 범위·수용 행별 근거·원본 완료 확인은 docs/105의13장을 따른다.

실제 Safari·iOS/Android·OS 키보드·운영 DB/API·호스팅은 미검증이다. 사용자 Mac GUI/캡처·기존 서버·원본 환경 설정을 사용하지 않았고, Git stage/commit/push·Vercel·배포는 하지 않았다. 탭 복제/브라우저 세션 복원과 다중 시즌 화면 왕복은 이번 실제 브라우저 검증에서 제외했으며 순수 identity 검사와 구분한다.

원본 로컬 완료 확인: 이번16파일(기존10·신규6)만 반영하고 비대상 기존748파일·HEAD·Git 인덱스를 보존했다. 반영 후 원본 정상 npm test2,042/2,042·typecheck·lint가 모두 exit0이다. 마지막 편집 pending의 save/delete 잠금까지 포함한 브라우저 검증은 새 기능22·기존 회귀24의합계46건이며 edit5건은3+1+1의독립실행근거다. 제품8파일은 격리 최종 후보와 같은 바이트이고 실제 배포는 하지 않았다.

## 탐색 복귀와 검색 전 목록 위치 (docs/104, 2026-11-27)

사용자 후속 승인으로 같은 탭 라이브러리→작품 상세→새로고침→헤더 복귀의 q/필터/가시 항목을 복원했다. 출발 token·계정·작품·활성 탐색을 확인하고 출발 없는 직접 주소·무관한 화면을 거친 옛 주소·다른 계정은 기본 라이브러리로 보낸다. 현재 검색 결과 위치와 검색 전 원점은 별도로 보존한다. 인증·주소·보기 동기화 전 FlashList 복원 경쟁을 막고, 실제 history 이벤트는 루트 화면 재생성에 제거되지 않는 문서 수명 관찰자로 처리한다. 기존 초안·핀 API/서비스/Query 키와 103번 무효화/취소는 보존했다.

합성 headless Chromium: 핵심 320·390·1440px 21/21, 추가390px 상태·계정 경계3/3, 핀 저장503→동일UUID재시도·reload·이탈취소/버림3/3, 기존103번 FlashList22/22 통과. 새 순수 회귀22건 포함 전체2,028/2,028(수정 전2,006), typecheck/lint/export exit0. 기존 EpisodeProgressCard effect 경고1건은 별도다. 새 QA는 scripts/qa/libraryNavigationJourney.cjs에 보존했고 이식 후 두 핵심 경로6건도 통과했다. 원본 14파일(기존10·추가4)에 검증한 바이트만 반영했고 인덱스/HEAD와 비대상 기존744파일이 동일함을 확인했다. 원본 정상 진입점의 전체2,028건·타입·린트도 exit0이다.

실제 Safari·iOS/Android·OS 키보드·운영 저장/호스팅은 미검증이다. 전면 sessionStorage 차단의 앱 기동은 합성 환경에서 막혀 caller를 확정하지 못했으며, 새 navigation key의 접근 거부 처리 통과와 구분한다. 운영/외부 API·DB·Git stage/commit/push·배포·사용자 화면 접근·기존 서버 재시작은 수행하지 않았다. 계약·파일별 범위·검사 대응과 임시 근거 위치는 docs/104의13.1절을 따른다.



## 배포 전 통합 검증·변경 범위 정리 (⑮, 2026-11-26 KST)

제품 동작을 새로 수정하지 않는 승인 범위로 점검했다. 시작 HEAD `2fe1470`, tracked 변경61경로·미추적 코드/테스트/문서27경로·내용 미확인 첨부2개를 확인하고 소스697파일과 Git index를 기록했다. 이번 작성물은 [배포 전 범위·검증 보고서](predeploy_review_2026-11-26.md)와 목차/이 기록뿐이다. 제품·원본 QA·Git index·사용자 변경은 보존했다.

- 전체 `python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: **2,006/2,006**, 타입·린트 각 종료0. 기존 EpisodeProgressCard exhaustive-deps 경고1 보존, 오류0.
- 현재 전체 소스를 별도 복사하고 공개 환경값은 `https://fixture.invalid`/합성 키만 지정했다. offline/telemetry off·정상 Node24.22.2에서 **정상 npm run build 진입점**을 실행해 종료0. 기존 node_modules를 사용했으며 새 설치/원격 호스팅 설정은 검증하지 않았다.
- 검색 해제22, 검색→시즌/회차→핀 저장3, 시즌/전체·완료/핀6, 작품/회차 핀 범위3, 핀 시간/취소/재시도5, 검색·회차 초안/상태2, 인물 첫 렌더3의 **총44/44 통과, 실패·skip0**. 32행 통합의 검색 해제도5750→5750px, filterClearRestored=true. 실제 지연 library GET gate6개 도착 확인.
- 사용자 Mac 화면·창·실제 탭·OS 입력·캡처·CUA/Safari/시뮬레이터는 사용하지 않았다. 기존 QA6개의 screenshot19개 statement만 임시 복사본에서 AST로 제외하고 기능 assertion은 유지했다. 전용 headless QA는 원본 그대로 실행했다. 생성 이미지/영상0, 원본 QA 변경0. 모든 입력/clock/visibility와 DOM 점검은 별도 headless Chromium151 안에서만 수행했다. 실제 기기·OS 키보드·운영 DB/RPC/RLS·서버 저장 후 응답 유실은 미검증이다.
- 파일별88경로 인벤토리: A 핵심12·검증/명세21, 선택한 caller에 따른 B 의존22, C 별도 기존 기능/운영27, M 문서6. 첨부2개는 열지 않고 제외 권고. 작성자나 소유권은 추정하지 않았다.
- **남은 배포 조건:** library/search/query/pin/YearSelect 등의 혼합 hunk와 B 의존 범위를 고정하고 선별 조합을 다시 검증해야 한다. 현재 전체 작업트리 통과를 선택 조합의 통과로 간주하지 않는다. 인증·프로필·일반 핀·빠른 보기/별도 시트 변경은 자동 포함하지 않는다. docs/08의 낡은2인자 byEpisode 예제3곳은 문서 정확성 항목으로 남겼다. DB/Edge/lockfile/Vercel/app 설정 diff는 없다.

증거는 임시 `scenenote-predeploy-7vynaoej/{scope-inventory.json,qa-summary.json,no-capture-adapters.json,build.log}`와 QA별 JSON/log다. 자동 검사 로그는 `scenenote-verify-g2v24lrv/`. QA 자체8081 서버는 각 종료 훅에서 닫혔고 기존 서버를 재시작하지 않았다. stage·commit·push·배포·운영 읽기/쓰기·유료 API·전역/계정/신뢰 설정 변경은 하지 않았다.

## 라이브러리 검색 해제의 이전 작품·위치 복원 (docs/103, 2026-11-26 KST)

승인된 ⑬ 작업으로102번의 잔여 복원을 수정했다. `docs/11` SCR-003L AC3·AC5의 원래 스크롤 맥락·검색란 초점 유지 계약을 적용했다. 시작 HEAD `2fe1470`, 기존 dirty와703파일 해시를 기록했다. 사용자 Netflix 시청 보호 지시 이후 Mac 화면·창·실제 브라우저 탭·OS 마우스/키보드·스크린샷·CUA/Safari/시뮬레이터에 접근하지 않았다. 모든 브라우저 검증은 별도 `chromium.launch({headless:true})`·새 context의 합성 입력/DOM/JSON이며, clock·visibility 이벤트도 그 renderer 안에만 적용했다.

검색 전 빈 목록 범위를 최초 검색 때 한 번 동결한다. 계정·상태·유형·장르·평점·연도·정렬·보기·레이아웃과 offset/표시 개수/첫 가시 library item ID를 보관하고, 같은 범위의 연속 검색/결과 스크롤은 이를 덮지 않는다. 같은 범위에서 검색을 비우면 데이터·새 레이아웃·필요한 표시 개수를 기다려 현재 앵커 위치로 복원한다. 삭제된 앵커는 가까운 남은 행, 빈 목록은0으로 제한한다. 다른 조건·전역 탭의 후보는 폐기하지만 일반 탭의 기존 목록 메모리와 상세 왕복은 보존한다.

지연 중 사용자 직접 스크롤·새 검색·이탈은 전용/기본 복원을 중단하고 실제 위치를 저장한다. 한 번 중간 모바일 검사에서 사용자700px→응답 후 이전3600px로 늦게 점프하는 것을 재현했다. 새 목록 onLoad 이후의 listener만 기다리지 않고, component 수명 동안 document capture의 wheel/touchstart를 관찰하되 **현재 library focus·pending·현재 목록 DOM 안**일 때만 취소하도록 보완했다. 다른 화면이나 OS 입력을 관찰하는 listener가 아니다.

| 103 검증 | 실제 결과 |
| --- | --- |
| 수정 전 / T-2 | 같은 합성48행의 실제 지우기 버튼,360px. 원래 작품32·3950px·상대Y74 복원을 기대했지만8초 안에 복원되지 않아 종료1. 기존102의5750→41 관측과 별개로 현재 진입점에서 다시 증명했다. |
| T-1~T-2 / 기본 입력 | 최종22개 중 모바일360·데스크톱1440의 각4개: 실제 지우기 버튼, Ctrl/Meta+A→Backspace, 검색어→공백만 입력, 연속A/B 검색·결과 스크롤. 같은 작품 ID/이름·목록 viewport 상대Y(허용72px)·입력 초점·유효 offset 확인. 다음 검색 세션은 새 위치를 원본으로 사용했다. |
| T-3 / 범위·탭 | 각 플랫폼 정렬·유형·상태 변경과 전역 핀 탭 왕복4개씩 통과. 날짜가 다른 fixture로 실제 순서를 바꾸고 새 결과에 옛 깊은 위치를 적용하지 않았다. 탭 복귀의 일반 스크롤 메모리는 검색 원본 폐기와 별도로 보존·안정성을 확인했다. 장르/계정/보기·레이아웃 범위의 전환 정책은 순수 상태/코드 검토로 대응하며 이 UI 케이스를 모두 별도로 실행한 것은 아니다. |
| T-4~T-5 / 실제 지연·삭제 | 각 플랫폼3개씩, 총6개에서 stale61초의 브라우저 내부 clock/visibility 이벤트 후 **실제 library GET gate 도착** 확인. 요청 도착 전후를 구분해 보류→검색 해제→응답 해제 후 원래 작품 복원. 사용자 스크롤 취소와 가시 작품 삭제 뒤 유효 범위/focus·다음 검색의 복원까지 확인. skip/미검증 전환0. |
| T-5 / 늦은 점프 회귀 | 사용자 위치700px를 응답 후와250ms 후에도 유지. 최종22개 통과 뒤 listener 취소 범위를 현재 DOM 안으로 더 한정했고, 해당 모바일/데스크톱2개를 다시 실행해 **2/2 통과**. 이전 목록 세대 callback은 새 위치 저장에 사용하지 않는다. |
| T-6 / 최종 웹 | `librarySearchReturnJourney.cjs` **22/22 통과, fail0·skip0·종료0**. 기존 headless Chromium151.0.7922.34, Galaxy S24 UA/터치360×780(maxTouchPoints1/coarse=true), 데스크톱1440×900(coarse=false). 모바일 기본3950→3950px, 데스크톱1677→1677px와 같은 작품의 상대Y 유지. synthetic wheel이며 실제 Android swipe/OS 키보드는 아니다. API 쓰기·페이지 오류·합성 밖 요청 각각0. |
| T-1~T-5 / 순수 정책 | `librarySearchReturn.test.ts` **24/24**. 최초 동결/복사·연속 검색·조건 불일치·한 번 소비, 데이터/측정/페이지 대기, 이동한 앵커의 추가 표시, 삭제된 anchor ID의 이웃 시작·빈/짧은 목록·within/범위 제한. UI의 가시 작품 삭제 검사와 순수 resolver의 실제 anchor 부재 분기를 구분한다. |
| T-7 / 필수 검사 | `verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: **2,006/2,006**·타입·린트 통과. 기존1,982+새24이며 자동 발견 파일161개. 취소 DOM 범위의 마지막 한 줄 뒤 타입·린트를 다시 통과했다. 기존 EpisodeProgressCard exhaustive-deps 경고1 보존, 새 경고/오류0. |
| T-7 / 빌드·보존 | 합성 공개 환경값·offline/telemetry off의 격리 Expo export 종료0, 최종 product 파일과 격리 소스 일치. 새 CJS 구문·대상 린트·diff/문서14절/링크 검사 통과. 새 UI-13.2 위반0, library 전체의 기존 패턴24줄은 동일. 공통 복원 훅/store·Query/서비스·의존성·기존 핀/회차/배우/102 변경은 시작 해시와 동일. |
| N-1 / 미검증 | 실제 Galaxy/iOS/Android·OS 키보드/IME·안전 영역·큰 글자·낭독·실제 touch swipe·운영 계정/DB/RLS/호스팅은 미검증. 빈 목록 fallback은 순수 정책으로 확인했으며 UI의 전체 행 삭제를 실행한 것은 아니다. 사용자 화면을 이용한 대체 검사는 하지 않았다. |

변경은 `app/(tabs)/library.tsx`의 라이브러리 연결, 신규 `src/hooks/useLibrarySearchReturn.ts`, `src/utils/librarySearchReturn.ts`와24개 순수 테스트, 신규 전용 QA·103번 명세/목차/이 기록이다. library는1,207줄/45,450바이트→1,235줄/46,762바이트. 신규 hook214줄/8,588바이트, 정책103줄/4,122바이트, 테스트238줄/10,915바이트다. 기존 공통 훅을 전면 변경하거나 입력란을 remount/blur하지 않았다. Node24.22.2는 해당 프로세스에서만 선택했다.

실행은103번13장 환경변수와 `node --test scripts/qa/librarySearchReturnJourney.cjs`다. 증거는 시스템 임시 폴더 `scenenote-library-search-return-13a21n9t`의 `before/library-search-return-report.json`, `after-boundaries/`(모바일 취소 실패), `final/library-search-return-report.json`(22개), `final-cancel-scope/`(최종2개), `build.log`·시작 해시다. 전체 test/typecheck/lint 로그는 `scenenote-verify-5guq96n2/`, 마지막 타입/린트는 `scenenote-verify-3xspdnj8/`다. 각 QA 자체8081 서버는 종료했고 기존 서버를 재시작하지 않았다. 운영 읽기/쓰기·유료 API·사용자/전역/신뢰 설정·커밋·push·배포는 하지 않았다.

## 갤럭시 Chrome 통합 흐름·라이브러리 필터 예외 정정 (docs/102, 2026-11-26 KST)

승인된 ⑪ 통합 점검으로 검색→작품 상세→시즌 2 회차 저장→해당 회차의 장면 핀 시간/메모 저장→새로고침→회차·핀 재조회를 같은 브라우저/합성 계정에서 확인했다. HEAD `2fe1470`과 기존 dirty 상태, 시작 소스 700파일을 기록했다. `adb devices -l` 정상 종료0에서 연결 기기0이므로 실기기를 사용하지 않았다. 처음 sandbox의 ADB listener EPERM은 기기 없음과 구분했고, 허용된 조회에서 실제 연결 목록을 확인했다.

확정한 제품 결함은 라이브러리의 필터 축소 중 발생한 `index out of bounds, not enough layouts`다. 320·360px에서 먼저 관측했고 최종 수정 전390px의 library-filter 단계에서 스택을 확보했다. 정적 번들의 각 위치를 설치된 FlashList 코드와 대조해 이전 셀의 지연 onLayout→validateItemSize→getLayout이 줄어든 배열 범위 밖 index를 참조함을 확인했다. 공통 스크롤 훅을 원인으로 추정해 바꾸지 않았다.

`app/(tabs)/library.tsx`의 `key={viewMode}`만 `key={scrollScope}`로 바꿨다. 계정·검색/필터·보기·페이지 크기·글자 배율은 기존 스크롤 저장 범위와 같고, 추가 표시 개수·일반 데이터 재조회는 key에 없다. 입력과 필터 상태는 목록 밖 부모에 유지한다. 격리 수정·빌드·브라우저 확인 후 원본 파일이 시작 해시와 같은지 재대조해 한 줄만 적용했다. 파일은 1,207줄/45,447바이트→1,207줄/45,450바이트다.

| 102 검증 | 실제 결과 |
| --- | --- |
| T-1 / 실제 환경 | macOS의 headless Chromium **151.0.7922.34**. Playwright Galaxy S9+ 프리셋320×658·S24 프리셋360×780·S24 폭 변경390×844, isMobile/hasTouch·각 프리셋 UA/DPR 사용. 실측 innerWidth가 지정 폭과 같고 maxTouchPoints=1·coarse pointer=true. Android OS나 Galaxy 하드웨어는 아니다. |
| T-2 / 검색·회차 | `mobileIntegratedJourney.cjs` 최종 **3/3 통과**, 종료0. 긴 한국어 검색어, 애니·액션·한국 조건 적용·저장 후 시즌 2 상세 진입. 진행 첫503은 저장1/초안2 유지·실패 문구 표시, 토스트 닫기 후 재시도해 정확한 등록 ID·(2,2) 저장. 각 폭 PATCH2회이며 실제 값은 동일하고 갱신 시각은 새 시각이다. |
| T-3 / 같은 세션의 회차 핀 | 시즌 2의2화 버튼→정확한 contentId/episodeId와 상단 맥락. 1432→14:32·메모 입력, 높이340에서 첫503의 초안·실패 안내·취소 거절 유지. 재시도 성공 응답을 gate로 보류해 RPC 도착/disabled를 확인한 뒤 같은 위치를 두 번 터치. 각 폭 RPC2회(첫 실패·재시도), 같은 핀ID·최종 생성1개·872초·메모. 기존 시즌1/다른 작품 핀은 불변이다. |
| T-4 / 실제 재조회 | 핀 새로고침 뒤 정확한 작품+회차 조건의 새 조회 응답·핀1개/14:32 확인. 헤더 뒤로는 스택이 없을 때 기존 계약대로 라이브러리. 라이브러리에서 상세를 다시 열고 새로고침해2/3화·2화 선택 복원과 새 library GET 확인. 마지막 이동까지 추가 저장0, 페이지 오류·합성 밖 요청 각각0. |
| T-5 / 좁은 입력·조건 | 주요 버튼은 `.tap()`과 실제 touchscreen 좌표로 조작, 경계·중심 hit-test·44px 확인. 라이브러리의 검색어 빠른 입력/삭제3회 뒤 포커스 유지, 애니/액션 필터→상세 왕복과 library 새로고침에서 검색어·URL 조건 유지. 검색 화면 재진입의 저장된 세 조건도 확인. 가로 넘침0. 선택한 조건·긴 제목/검색어를 확인했으며 모든 레이블의 전체 표시를 보장하는 결과는 아니다. |
| T-6 / 긴 목록 상세 왕복 | 360px의 별도 합성32행에서 스크롤·추가 표시 후 깊이 **5750px→상세→5750px** 복원. 이후 조건 해제 관측은 아래 기존 미해결로 분리한다. 스크롤 입력은 합성 wheel이며 실제 Android swipe가 아니다. |
| T-7 / 데스크톱 | 기존 `seasonProgressJourney.cjs`에서1440px 두 케이스 **2/2 통과**, 종료0. 라이브러리의 시즌/전체·수동/완료 전환·회차·기존 복수 핀과 키보드 Enter 경로 유지. 375/768px 라이브러리는 이번에 별도 실행하지 않았다. |
| T-7 / 자동 검사·빌드 | 정상 Node24.22.2로 `verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: **1,982/1,982**, 타입·린트 통과, 각 종료0. 기존 EpisodeProgressCard exhaustive-deps 경고1은 보존(린트 오류0). 한 줄 수정의 격리 Expo export 종료0, root 적용 파일과 격리 소스 일치. |
| T-7 / 보존·형식 | 새 CJS 구문/린트, diff 공백·102번14절/상대 링크 통과. 새 제품 변경 줄의 UI-13.2 위반0, 파일 전체 기존 패턴24줄은 전후 동일. 기존 회차·핀·입력·배우·시즌·테스트 탐색, 의존성·스킬/훅은 시작 해시와 동일. 독립 읽기 검토에서도 한 줄 범위와 저장/복원 검사의 추가 확정 결함을 찾지 못했다. |
| N-1 / 미검증 | 실제 Galaxy Chrome·Samsung Internet·Android/iOS 키보드·IME·주소창/visual viewport·안전 영역·큰 글자·TalkBack/VoiceOver·운영 DB/RPC/RLS/호스팅 미검증. 첫503은 저장 전 실패이며 서버 저장 뒤 응답 유실/재시도의 실제 서버 중복 방지는 이번 결과로 증명하지 않는다. |

**기존 미해결:** 긴 라이브러리에서 검색어를 입력했다가 지우면 이전 깊은 위치로 복원되지 않았다. 수정 전에도 **5750→41px**, 수정 후에도 **5750→41px**로 관측했다. 상세 왕복은 양쪽 모두5750px였다. `filterClearRestored:false`와 `knownBaselineLimitations`로 보고서에 남겼으며 T-6 전체 통과나 이번 수정으로 해결했다고 표시하지 않는다. 기록·검색 조건 자체는 보존된다. 공통 복원 훅/범위 정책에 영향을 주는 추가 변경은 이번 한 줄 예외 정정에 섞지 않았다.

실행은 102번13장의 환경변수로 `node --test scripts/qa/mobileIntegratedJourney.cjs`, 데스크톱은 `node --test --test-name-pattern=1440$ scripts/qa/seasonProgressJourney.cjs`를 순서대로 사용했다. 처음의 accessible name 장식 문자·누락된 인물/추천 합성 응답·갱신 시각 동일 가정·응답/모달 완료 전 검사·고정 뒤로 횟수는 QA 자체 문제로 정정했고 제품 결함과 분리했다. 실패·pending 검사를 통과시키려고 제품 오류를 숨기지 않았다. viewport 캡처를 사용해 full-page 캡처 중 화면 재조정과 종료 애니메이션이 섞이지 않도록 했다.

증거는 시스템 임시 폴더 `scenenote-galaxy-journey-rcpvr9i8`의 `final-clean/report.json`(수정 전390px 예외 스택), `before-long/report.json`(수정 전 예외·기존 스크롤 한계), `after-final/report.json`·`search/pins/pin-failure/library-*.png`, `desktop/season-progress-report.json`, `build.log`·시작 해시다. 360px 검색 조건·라이브러리 정상 화면을 직접 확인했다. 전체 로그는 `scenenote-verify-cgeh4rp3/{test,typecheck,lint}.log`. 각 자체8081 서버는 종료 훅에서 닫혔다. 실제 사용자/운영 데이터·유료 API·기존 개발 서버·신뢰/전역/계정 설정·커밋·push·배포는 건드리지 않았다.

## 모바일 입력 점검·초점 이동 시 실패 안내 보존 (docs/101, 2026-11-26 KST)

승인된 모바일 Safari 회차·장면 핀 입력 점검이다. HEAD `2fe1470`과 기존 dirty 상태를 확인하고 시작 소스 685파일의 해시를 남겼다. 실제 iOS/Safari 입력 검증은 완료하지 못했다. 아래 Chromium 결과는 공통 웹의 합성 경로이며 네이티브 키보드·Safari 통과를 뜻하지 않는다.

확정 결함 한 건을 고쳤다. 핀 저장 503 뒤 시간 `14:32`를 수정하지 않고 시간→메모로 초점만 옮겨도 실패 안내가 사라졌다. `TimecodeInput.normalize`가 같은 값도 `onChangeText`로 알려 부모의 저장 오류를 지웠기 때문이다. 정규화 결과가 실제 값과 다를 때만 알리도록 한 줄을 바꿨다. 초 단위 계산·로컬 유효성 검사·실제 편집/지우기·저장/취소는 유지한다. 제품 파일은 175줄/5,090바이트→175줄/5,116바이트다.

| 101 테스트/환경 | 실제 결과 |
| --- | --- |
| T-1 / 실제 iOS 경로 | Xcode·Simulator 앱이 없고 `xcrun --find simctl` 종료72. 개발 경로는 CommandLineTools. 연결한 실기기나 iOS Safari는 사용하지 못했다. |
| T-1 / Safari 데스크톱 | Safari와 safaridriver가 설치돼 있고 드라이버 표시는 Safari 27.2(22625.2.8.11.9). CUA `getApp`은 약50초 뒤 시간 초과·커널 재설정. 승인 카드 알림만 도착했고 승인 완료/실제 UI 조작 결과는 확인하지 못했다. 이 접근은 보류했으며 다른 방법으로 우회하거나 원격 자동화 설정을 바꾸지 않았다. 데스크톱 모바일 뷰도 미검증이다. |
| T-1 / 대체 엔진 | 설치된 Playwright WebKit 실행 경로 `webkit-2336/pw_run.sh` 없음. 브라우저를 설치하지 않고 기존 headless Chromium **151.0.7922.34**로 실행했다. 좁은 데스크톱 layout viewport이며 모바일 UA·터치·소프트 키보드를 흉내 내지 않았다. |
| 수정 전 / T-3 | 입력 관련 소스가 시작 상태와 같은 이전 합성 export에서 최종 핀 QA의375px 한 건을 실행. 초점 왕복 후 실패 문구 기대1·실제0으로 실패, 종료1. 낮은 화면의 잘못된 시간·메모·버튼 검사는 이 실패 지점 전까지 통과했다. |
| T-2~T-4 / 핀 | `pinInputJourney.cjs` 320·375·390·768·1440px **5/5 통과**, 종료0. 높이400/300·폭 변경·844×390 가로에서 `12:3x` 원문·메모 유지, 인라인 오류 경계·저장/취소 경계와 hit-test 확인. 503 뒤 초점 왕복·높이300에서 실패 안내 유지, 취소 거절 후 초안 유지, 같은 생성ID로 재시도. 872초 저장·새로고침, 편집 취소,90초·시간 미지정 저장의 기존 흐름도 통과했다. |
| T-5~T-6 / 회차 | `searchProgressJourney.cjs` 360·390px **2/2 통과**, 종료0. 검색→상세→미저장4화에서 높이400/300·폭 변경·초점 이동 후 유지, 저장/되돌리기 접근·쓰기0. 저장3화/초안5화의503에서 기존 저장3과 초안5 유지. 기존 오류 토스트의 닫기를 Enter로 실행한 뒤 저장 버튼에 접근·재시도해5화 저장/새로고침 복원. 완료→보는 중도 저장5화 복원. 토스트가 열린 동안 저장 버튼이 항상 가리지 않았다고 주장하지 않는다. |
| T-7 / 필수 검사·빌드 | `python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: **1,982/1,982**·타입·린트 통과, 각 종료0. 기존 `EpisodeProgressCard` exhaustive-deps 경고1은 보존(오류0). 합성 공개 환경값의 격리 복사본에서 Expo 웹 export 종료0. 종료 지연 안내는 있었으나 정적 산출물과 후속 브라우저 실행을 확인했다. |
| T-7 / UI·보존 | 수정 제품의 UI-13.2 토큰·Alert·accessibilityState 패턴0줄. 두 QA 구문·대상 린트·diff 공백, 명세14절/링크 검사 통과. 제품 변경은 blur 한 줄뿐이며 기존 회차·핀 범위·배우·시즌·테스트 탐색과 lockfile·스킬/훅은 시작 해시와 동일하다. 독립 읽기 검토에서도 확정 회귀를 찾지 못했다. |
| N-1 / 남은 실제 검증 | Safari/iOS 소프트 키보드, 주소창·visual viewport만 줄어드는 상황, 키보드 가림, safe area, 한국어 IME·터치·VoiceOver/TalkBack·큰 글자·Android·운영 저장은 미검증. viewport 크기 변경이나 Playwright focus를 해당 실기기 동작으로 간주하지 않는다. |

두 QA는 95·96번13장의 환경변수로 `node --test scripts/qa/pinInputJourney.cjs`, `node --test scripts/qa/searchProgressJourney.cjs`를 순서대로 실행했다. 합성 `https://fixture.invalid`와 로컬 메모리만 쓰고 페이지 오류·합성 밖 요청은 각각0이다. 각 검사의 자체8081 서버는 종료 훅에서 닫혔다. 추가 인라인 오류 검사 때 기본 sandbox의 listen EPERM은 제품 실패와 구분했으며, 허용된 동일 로컬 검사에서 최종5개가 통과했다. 실제 브라우저의 가시 경계와 버튼 중심 hit-test를 측정했지만 OS 키보드는 만들지 않았다. Chrome/회차 제품에 추정 키보드 보정 코드를 추가하지 않았다.

증거: 시스템 임시 폴더 `scenenote-mobile-input-aerj6nnd`의 `before-final.log`, `after-pin/pin-input-report.json`·`pin-input-*.png`, `after-progress/report.json`·`failed-save-draft-*.png`, `build.log`, 시작 소스 해시. 375px 핀 실패 안내/저장/취소와360px 회차 재시도 화면도 직접 확인했다. 전체 로그는 `scenenote-verify-topqwsrn/{test,typecheck,lint}.log`다. 정상 Node24.22.2는 해당 프로세스에서만 사용했고 전역/계정/신뢰 설정·운영 데이터·유료 API·기존 서버·커밋·push·배포는 건드리지 않았다.

## npm test 재귀 테스트 누락 방지 (docs/100, 2026-11-26 KST)

승인된 테스트 탐색 점검으로 정상 `npm test`의 파일 배치별 누락을 격리 재현했다. 시작 HEAD `2fe1470`과 기존 dirty 상태·제품/테스트 해시를 보존했다. 기존 파일159개(src99·scripts15·Functions45)는 모두 실행되지만, 셸이 먼저 확장하는 인용되지 않은 `**` 때문에 새로 더 깊은 파일은 누락됐다. scripts에 하위 폴더 테스트가 생기면 루트15파일이 빠지는 현상도 재현했다.

`package.json`의 test만 `node scripts/run-tests.cjs`로 바꿨다. 작은 실행기는 기존 세 루트의 정규 `.test.ts`를 재귀 탐색·정렬·중복 제거해 같은 Node의 `--import tsx --test`에 배열로 전달한다. Node21+ glob·새 의존성·셸 설정에 의존하지 않는다. 빈 발견/누락 루트/실행 오류는 실패하고 종료 코드·신호를 전달한다. 정상 출력은 기존 리포터를 그대로 쓰며 파일 목록을 추가 출력하지 않는다. 탐색 회귀는 `scripts/testDiscovery.test.ts` 1파일/3개이며 제품 기대값을 바꾸지 않았다.

| 정상 npm test 실행 조건 | 디스크/실행 파일 | 테스트 결과 | 종료 코드 |
| --- | --- | --- | --- |
| 수정 전 현재 파일 | 159/159, 누락·중복0 | 1,979 통과 | 0 |
| 수정 전 깊은 src 합성 실패1개 추가 | 160/159, 실패 파일 미실행 | 기존1,979만 통과 | 0: 누락 재현 |
| 수정 전 scripts 하위 통과 프로브도 추가 | 161/145, 기존 scripts15파일과 깊은 실패 누락 | 1,892만 통과 | 0: 기존 파일 누락 재현 |
| 수정 후 같은 프로브2개+새 회귀 파일 | 162/162, 누락·중복0 | 1,984 중1,983 통과·의도적 실패1 | 1: 실패 전파 확인 |
| 프로브 제거 후 임시 복사본 | 160/160, 누락·중복0 | 1,982 전부 통과 | 0 |
| 프로브 없는 실제 작업 저장소 | 영구 파일160개, 위 복사본과 코드 동일 | 1,982 전부 통과·타입·린트 통과 | 각0 |

파일 실행 여부는 테스트 워커(`NODE_TEST_CONTEXT=child-v8`)의 실제 argv를 임시 preload로 비공개 JSONL에 기록해 별도 파일 인벤토리와 대조했다. `/var`·`/private/var` 별칭을 정규화했고 부모 실행 프로세스는 중복으로 세지 않았다. 이 추적은 제품·영구 실행기에는 들어 있지 않다. 깊은 실패 프로브는 `src/utils/__discovery_probe__/deep/intentional.test.ts`, scripts 프로브는 `scripts/__discovery_probe__/discovered.test.ts`이며 원본에는 만들지 않고 임시 복사본에서만 생성·제거했다.

추가로 빈 합성 프로젝트의 실제 npm test가 명확한 오류와 종료1을 반환했고, 선택 옵션·TAP 리포터 전달은 합성 통과/실패 두 케이스 중 통과만 선택해 종료0을 확인했다. 정상 전체 출력은 기준2,309줄→2,312줄로 새 회귀 테스트3줄만 증가했으며 자체 진행 요약/파일 목록 덤프는 없다. 정상 실행기 오류 문구도 출력되지 않았다.

최종 원본 검증: `python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint` 통과. `EpisodeProgressCard.tsx`의 기존 exhaustive-deps 경고1개는 직전 검사 로그와 같고 이 작업에서 보존했다(린트 오류0). 새 CJS의 Node 전역 선언 오류만 해당 실행기에서 고쳤다. 타입·구문·형식·diff 공백·100번14절/상대 링크, 원본 제품/lockfile/스킬·훅 보존을 확인했다. 검증 도구는 이미 전체 검사에 npm test, 선택 검사에 명시 파일을 쓰므로 수정하지 않았다.

실행 환경은 정상 Node24.22.2를 각 프로세스 PATH에만 적용했다. 기본 Node 시작 오류·전역 설정·의존성·설치 상태는 바꾸지 않았다. Node20/22는 설치돼 있지 않아 실제 실행하지 않았고 Windows·실제 중단 신호 전달도 미검증이다. 제품·운영 DB가 바뀌지 않아 웹/앱 빌드·브라우저·원격 검사는 반복하지 않았다. 독립 읽기 검토에서도 재귀/정렬/고유 목록·실패/신호 처리·옵션 전달의 확정 결함을 찾지 못했다.

증거: 시스템 임시 폴더 `scenenote-test-discovery-kbajibw9`의 `before-baseline-summary.json`, `before-baseline-files.json`, `before-deep-summary.json`, `before-scripts-summary.json`, `after-failing-summary.json`, `after-clean-summary.json`, 각 `.log`/워커 trace·인벤토리와 `empty-discovery.log`, `option-forwarding-summary.json`. 원본 최종 로그는 `scenenote-verify-j3mahihv/{test,typecheck,lint}.log`다. 제품 UI·실데이터·커밋·push·배포·설정은 건드리지 않았다.

## 시즌 부분 진도의 완료 제안 정정 (docs/99, 2026-11-26 KST)

승인된 시즌별 시청 진도 점검을 진행했다. HEAD `2fe1470`과 기존 미커밋 상태를 먼저 확인했다. 시즌1 `10/10`·시즌2 `3/10`·작품 전체 `13/20`의 조회·표시 분리는 docs/17 11절과 기존 HEAD에 이미 구현돼 있었고 관련119개 검사와 실제 화면에서 정상임을 확인했다.

재현한 결함은 라이브러리 모달의 저장 후 완료 제안 한 곳이다. 시즌2 미설정→3화 입력→저장 때 `(2,3)`은 정상 저장하지만 기존 `saveProgress`가 절대13화와 시즌 총10화를 비교해 잘못된 완료 제안을 띄웠다. 360px 실제 모달 경로에서 완료 행동1개로 재현했다. `app/(tabs)/library.tsx`의 해당 성공 콜백을 상세 화면이 이미 쓰는 `progressDraftWatchedThrough(item, progress)`로 바꿨다. 제품 변경은 import 교체와 이 계산 한 곳뿐이며 저장 payload·서비스·공통 계산·스키마는 바꾸지 않았다.

| 검증 | 실제 결과 |
| --- | --- |
| 99 T-1 / 기존 합성 계약 | `libraryProgress.test.ts`, `episodeProgress.test.ts`, `contentDetailView.test.ts`, `scripts/libraryProgressIntegration.test.ts` 119/119 통과. 시즌/전체·수동·완료·미상 시즌/귀속 보수 처리의 기존 계약 유지. |
| T-2 / Chrome 360·390·1440px | 라이브러리 각 행에서 상세를 열어 시즌1 10/10·시즌2 3/10·전체13/20 확인. 이 표시 분리는 수정 전360px에서도 통과했다. 작품 전체 헤더와 시즌 진도 분모를 혼동해 바꾸지 않았다. |
| T-3 / 수동 저장·완료 왕복 | 시즌2 4화 저장→완료10/10→보는 중4/10→저장 응답 확정 뒤 새로고침4/10. 저장된 `(2,4)` 유지, 시즌1·전체 행은 원본과 동일. |
| T-4 / 시즌 전환 | 전체 작품 회차 화면에서 시즌1↔2, 가상 목록을 끝까지 읽어 시즌1 체크10개·시즌2 체크3개 확인. 전환 phase의 쓰기0, 실제 체크 데이터 전부 불변. |
| T-5 / 핀·메모·입력 | 시즌2 1화의 같은872초 핀2개 표시→편집14:32·메모→시간 지우기→취소. 메모 입력 유지, 취소 후 기존 핀·정수 초·메모·회차 원본 동일, 해당 phase 쓰기0. |
| T-6·T-7 / 변경한 라이브러리 모달 | 미설정→3화 저장에서 완료 안내/행동0, watching·3/10 저장/새로고침 복원. 다시 직접 위치를 초기화해 같은 모달의10화 저장→올바른 완료 제안 명시 수락. 전체 작품은 기존 체크 기준10/20 유지. 다른 행·체크·핀 불변. |
| 최종 UI 검사 | `seasonProgressJourney.cjs`의 두 흐름×세 폭 6/6 통과. 첫 흐름 쓰기3회(부분 위치·완료·보는 중), 둘째4회(부분 위치·초기화·최종 위치·명시 완료)는 합성 시즌2 행에만 적용. 페이지 오류·합성 밖 요청0. |
| 필수 검사·빌드·보존 | Node24 `verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: 1,979/1,979·타입·린트 통과. 격리 Expo export 종료0. UI-13.2 변경 줄 위반0, 파일 전체 기존 직접 스타일 패턴24줄은 전후 동일하게 보존. 구문·형식·diff 공백·99번14절/상대 링크 검사 통과. 시작 소스 해시로 기존 핀·입력·배우 변경과 범위 밖 소스 불변 확인. |
| N-1 / 미검증·데이터 결정 | 실기기 iOS·Android·Safari/WebKit·낭독·운영 데이터/RLS는 미검증. 기존 NULL 등록의 시즌 귀속은 추정/배분하지 않았다. 과거 잘못된 완료 제안을 사용자가 수락했는지 저장값만으로 판정할 수 없어 기존 완료 상태를 자동 복구하지 않았다. 운영 기록 조회·이관·정책 변경은 하지 않았다. |

검사는 기존 Playwright·Chrome, 합성 `https://fixture.invalid`, 자체8081 정적 서버를 사용했고 각 실행 뒤 서버를 닫았다. 최종 명령은 99번13~14장 환경변수의 `node --test scripts/qa/seasonProgressJourney.cjs`다. 초기 fixture의 `in(...)` 조회 조건 해석을 바로잡았고, 가상 목록의 현재 DOM 개수를 전체 개수로 세거나 낙관적 표시만 보고 저장 중 새로고침하지 않도록 검사 방식을 보완했다. 이후 최종6개를 통과했다. 제품에서 이 대기/목록 동작을 우회한 변경은 없다.

증거: 시스템 임시 폴더 `scenenote-season-progress-kpgeltei`의 `before-filter-corrected/season-progress-report.json`, `before-scope/season-progress-report.json`, `after-settled/season-progress-report.json`, `partial-save-*.png`, `pin-preserved-*.png`, `build.log`, 시작 소스 해시. 관련119개 로그는 `scenenote-verify-pwxt9psy/test.log`, 전체 로그는 `scenenote-verify-6u1lcayz/{test,typecheck,lint}.log`다. 독립 읽기 검토에서도 기존 등록 범위 계약에 맞는 최소 수정이며 임의 데이터 배분이 없음을 확인했다. 실데이터·커밋·push·배포·설정 변경은 하지 않았다.

## 배우 상세 직접 접속·새로고침 첫 렌더 정정 (docs/98, 2026-11-26 KST)

승인된 후속 작업으로 배우 상세의 React #418을 재현하고 수정했다. HEAD `2fe1470`과 기존 미커밋 변경을 먼저 확인했다. 제품 변경은 `app/people/[id].tsx`의 `useHydrated` import·호출·초기 분기 세 곳뿐이다. 이 파일은 1,283줄/48,163바이트→1,285줄/48,261바이트이며 핀97·입력96·Query·공통 훅·스타일·설정·저장 코드는 바꾸지 않았다.

실제 people rewrite와 같은 정적 HTML에서 서버는 URL의 category가 없어 ‘인물 없음’을 반환하고 브라우저는 유효 파라미터의 skeleton을 만들어 첫 DOM이 달랐다. 기존 `useHydrated`를 재사용하고 `!hydrated || detail.isLoading`을 파라미터 없음 검사 앞으로 옮겼다. export의 실제 `/people/[id].html`도 수정 전 없음 마커 있음/로딩 없음→수정 후 없음 마커 없음/로딩 있음으로 대조했다. 준비 이후의 유효성·오류·정상 본문 분기는 보존한다.

| 검증 | 실제 결과 |
| --- | --- |
| 변경 전 / 98 T-1 | 현재 배우 파일·공통 의존성이 동일한 이전 합성 export에서 최종 QA를 375px로 실행. 직접 접속과 새로고침 각각 React #418 1건, 정상 본문은 뒤늦게 표시됐지만 회귀 검사는 실패. |
| T-1 / Chrome 375·768·1440px | 수정한 격리 export의 `personHydrationJourney.cjs` 3/3 통과. 직접 링크·새로고침 HTTP200, 정상 배우·출연작, 페이지 오류·hydration console 경고0. 375·1440px 정상 화면도 직접 확인. |
| T-2 / 실제 앱 내 버튼 | 작품 상세의 출연 배우 버튼→인물 상세→출연작 버튼→뒤로를 Enter로 실행. 정확한 인물ID·actor 분류와 본문 복원. 등록·기록 쓰기 요청0. |
| T-3·T-4 / 상태 구분 | 합성 응답을 보류하면 로딩만 표시하고 해제 후 본문 표시. category 없는 링크는 무한 로딩 없이 인물 없음·인물 상세 요청0. 정상 `credits:[]`는 인물 본문과 작품 활동 없음. |
| T-5 / 실패와 재시도 | 최초503은 빈 상태로 숨기지 않고 기존 오류·다시 시도 표시. 재시도는 force_refresh=true로 정상 복구. 기존 정보가 있는 상태의 갱신503은 본문·출연작을 남기고 실패 안내 표시. 오류 화면도 직접 확인. |
| T-6·T-7 | 명시 application/json의 null 응답은 오류·재시도이며 인물 없음 아님. AniList voice_actor 직접 링크는 성우 본문·분류 유지. 모든 너비에서 합성 호스트 밖 요청0·페이지 오류0. |
| 필수 검사·빌드 | Node24 `verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: 1,979/1,979·타입·린트 통과. 합성 공개 API 값의 임시 소스 복사본에서 Expo export 종료0. Expo 종료 안내는 있었으나 export 파일과 후속 정적 검사를 확인했다. |
| UI·변경 보존 | UI-13.2 변경 줄 위반0. 파일 전체의 기존 토큰/직접 스타일 패턴40줄은 전후 동일하게 보존했으며 전체0으로 보고하지 않는다. 새 QA 구문·형식·diff 공백·98번14절/상대 링크 검사 통과. 시작 시 소스 해시로 기존 핀/입력 및 범위 밖 소스 불변 확인. |
| N-1 / 미검증 | iOS·Android 실기기·Safari/WebKit·OS 키보드·낭독·운영 호스팅·실계정·실제 외부 제공처/DB는 미검증. 웹 앱 내 탐색 결과를 네이티브 실측으로 간주하지 않는다. |

기존 Playwright·Chrome, 8081 자체 서버와 합성 `https://fixture.invalid`만 사용했고 검사 뒤 서버를 닫았다. 최종 명령은 98번 13~14장 환경변수의 `node --test scripts/qa/personHydrationJourney.cjs`다. 중간 QA의 범위 밖 ‘정확히2회’ 요청수 가정과 null 합성 응답의 Content-Type을 정정했다. 이후 동일한 최종 스크립트로 수정 전 #418 실패와 수정 후 전체 통과를 대조했다. 조회 수나 속도 절감은 주장하지 않는다. 기존 핀/입력 UI 검사를 불필요하게 반복하지 않고 이번 소스 해시 보존과 해당 전체 검사 결과를 확인했다.

증거는 시스템 임시 폴더 `scenenote-person-hydration-0iev8yku`의 `before-final/person-hydration-report.json`, `after-final/person-hydration-report.json`, `direct-*.png`, `failure-state-*.png`, `build.log`, 시작 소스 해시에 있다. 전체 검사 로그는 `scenenote-verify-vrdfj60m/{test,typecheck,lint}.log`다. 독립 읽기 검토에서도 초기/후속 분기와 hooks 순서의 회귀 위험을 찾지 못했다. 실데이터·커밋·push·배포·사용자/전역 설정 변경은 하지 않았다.

## 회차 핀의 작품 범위 정정 (docs/97, 2026-11-26 KST)

승인된 장면 핀 정확도 작업으로, 작품 A 제목 아래 다른 작품 B의 회차 핀이 표시되는 결함을 수정했다. HEAD `2fe1470`과 기존 미커밋 상태를 먼저 확인했다. 제품 수정은 `app/content/[id]/pins.tsx`, `src/hooks/useTimelinePins.ts`, `src/services/pins.ts`, `src/lib/query.ts` 네 파일이며 기존 변경 위에 필요한 부분만 적용했다.

회차 핀 조회의 화면·훅·서비스에 작품 ID와 회차 ID를 함께 전달하고 두 열을 동시에 필터링한다. 계정·작품·회차를 캐시 키에 모두 포함하고 생성·편집의 회차 캐시 무효화 두 곳도 맞췄다. 삭제·전체 핀·작품 핀 무효화, 시간·생성일 정렬, 핀 ID 구분, 기존 폼·RPC는 유지한다. 잘못된 작품/회차 조합은 빈 목록으로 표시하며 자동으로 다른 작품을 열거나 기록을 이동하지 않는다.

| 검증 | 실제 결과 |
| --- | --- |
| 97 T-1 / 합성 캐시 | `src/lib/query.test.ts`의 QueryClient 격리·선택 무효화 2개. 수정 전 두 검사 실패→수정 후2/2 통과. React Native·Supabase 런타임 import 없음. |
| 변경 전 사용자 경로 | 핀 경로 네 파일이 수정 전 현재 소스와 같은 기존 합성 export에서 검색→B 상세→1화 핀→뒤로→A 상세→1화 핀을 열었다. B 캐시 뒤 A/B회차 주소를 같은 클라이언트에 주입하자 A 헤더 아래 B 메모가 남아 360px 회귀 검사가 실패했다. 초기 버튼 선택자 실패는 실제 재현 결과와 구분했다. |
| 97 T-2·T-3 / Chrome 360·390·1440px | 최종 export의 `pinScopeJourney.cjs` 3/3 통과. 실제 검색→두 작품 상세→회차1/2→핀 버튼 경로의 ID가 일치. 캐시를 채운 뒤 양방향의 잘못된 작품/회차 링크는 다른 작품 핀0건, 유효 조합 복귀는 기존 핀 복원. 잘못된 링크는 브라우저 history/popstate로 주입한 추가 결함 경로이며 정상 UI가 이 링크를 만든다는 뜻은 아님. |
| 97 T-4·T-5 | A 1화의 872초 핀2개와 시간 미지정 핀을 순서·ID·메모 그대로 표시, 다른 회차 핀 제외. 메모만 편집 후 목록에 반영하고 872초·ID 유지. 기존 나머지 합성 핀5개는 동일했다. 각 너비의 회차 핀 조회7건 모두 작품·회차 조건을 포함했고 회차 선택 조회도 작품 범위를 포함했다. 페이지 오류·합성 호스트 밖 요청0건. |
| 97 T-6 / 최근 입력 UI | 동일 최종 export에서 `pinInputJourney.cjs` 320·375·390·768·1440px 5/5, `searchProgressJourney.cjs` 360·390px 2/2 통과. 시간 지우기·다음 초점·실패 입력 보존·재시도·취소·저장/새로고침·영화 회차 없음과 회차 초안·완료 왕복을 재확인했다. |
| 필수 검사·시각·보존 | Node24 `verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: 1,979/1,979·타입·린트 통과. 격리 Expo export 종료0. 360px 불일치 빈 목록과 1440px 복수 핀 화면을 직접 확인. 대상 화면 UI-13.2 패턴0줄, 구문·공백·명세14절/상대 링크 통과. 시작 시 소스 해시와 대조해 기존 입력3컴포넌트·테마 등 범위 밖 추적 소스를 보존했다. |
| 97 N-1 / 미검증 | iOS·Android·Safari/WebKit·실제 키보드·낭독과 운영 DB/RPC/RLS는 미검증. 초기 DDL은 개별 FK이므로 RPC를 거치지 않은 과거 불일치 행의 무결성·복구까지 증명하지 않는다. 운영·다른 사용자 기록은 읽거나 쓰지 않았다. |

브라우저 명령은 97번 13~14장 환경변수로 `node --test scripts/qa/pinScopeJourney.cjs`, `pinInputJourney.cjs`, `searchProgressJourney.cjs`를 순서대로 실행했다. 기존 Playwright·Chrome과 8081 자체 서버를 사용했고 서버는 각 검사 종료 시 닫혔다. 합성 `https://fixture.invalid` 응답과 로컬 메모리만 사용했다. 첫 격리 빌드의 `_shared` 소스 복사 누락은 임시 복사본에서 보완한 뒤 정상 export했다. Expo 종료 안내는 있었으나 종료0과 정적 브라우저 실행을 확인했다. 사용자 설정·스키마·서버는 바꾸지 않았다.

증거: 시스템 임시 폴더 `scenenote-pin-scope-one421k1`의 `before-selector-corrected/pin-scope-report.json`, `after/pin-scope-report.json`, `input-regression/pin-input-report.json`, `progress-regression/report.json`, 각 PNG와 `build-complete.log`. 전체 검사 로그는 `scenenote-verify-qchadt12/{test,typecheck,lint}.log`, 초기/선택 캐시 검사는 `scenenote-verify-0jvrxjvy`·`scenenote-verify-a6lygeno`에 있다. 독립 읽기 검토에서도 네 파일의 인자·키·무효화 전달 누락을 찾지 못했다. 커밋·push·배포하지 않았다.

## 회차 초안·시간 입력 편의 보완 (docs/96, 2026-11-25 KST)

새 사용자 요청 ‘사용자가 입력하기 좋은 UI인지 체크하고 보완해줘’에 따라 핵심 기록 입력을 확인했다. 기준은 `2fe1470`과 기존 미커밋 변경이다. 이번 변경은 제품 3파일, 브라우저 검사 2파일과 96번 명세·목차·이 기록이며 이전 인증·검색·라이브러리·상세 변경은 보존했다.

- `EpisodeProgressCard`: 저장 3화에서 5화 저장에 실패하면 입력까지 3화로 돌아가는 문제를 재현했다. 실제 저장 기준과 낙관적 임시값을 구분해 저장값은 롤백하면서 로컬 5화 초안·재시도는 유지한다. 성공·항목·완료 모드 전환은 기준값으로 동기화한다.
- `TimecodeInput`·`PinComposer`: 44×44px ‘시간 지우기’를 추가했다. 시간과 시간 오류만 비우고 시간란에 포커스를 두며 메모는 남긴다. Enter/다음 이벤트는 메모로 이동하며 자동 저장하지 않는다. 기존 숫자 해석·원문 오류·정수 초 저장 계약을 유지하고 저장 중 지우기를 비활성화한다. 수정한 핀 폼 글꼴은 기존 typography 토큰으로 통일했다.
- `PinComposer`: 320px 실패 화면에서 오류가 스크롤 하단에 가려지는 문제를 가시 경계 검사로 재현했다. 일반 오류를 저장 버튼 바로 위 footer로 옮겼다. 시간 형식 오류는 시간 입력 옆에 유지했다.

| 검증 | 실제 결과 |
| --- | --- |
| 96 T-1·T-2 / Chrome 360·390px | `searchProgressJourney.cjs` 2/2 통과. 실패 시 저장3·초안5·재시도 활성, 성공5·새로고침 복원, 미저장6→완료→보는 중은 저장5 복원·추가 진행 쓰기0. 검색/뒤로·Space·기존 상태 확인도 통과. |
| 96 T-3~T-7 / Chrome 320·375·390·768·1440px | `pinInputJourney.cjs` 5/5 통과. 잘못된 시간 지우기·메모/초점 보존, Enter→메모·쓰기0, 실패 초안 보존·같은 핀ID 재시도, 872초·90초·명시적 시간 삭제(null) 저장/새로고침, 취소 시 기존 저장값 보존. 오류와 저장 버튼 모두 화면 안, 지우기44×44·가로 넘침0. |
| 변경 전 재현 | 기존 합성 export에서 회차 실패 초안 검사가 360·390px 두 번 실패했고, 기존 시간 UI는 320px에서 지우기 부재로 실패했다. 중간 빌드의 저장 실패 가시 경계도 320px에서 실패했다. 위 최종 검사는 모두 통과했다. |
| 최종 코드 검사 | Node24 `verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`: 테스트1,971/1,971·타입·린트 통과. UI-13.2 토큰/Alert/기존 accessibilityState 패턴0줄, 두 CJS 구문·diff 공백·96번 14절/상대 링크 검사 통과. |
| 합성 웹 빌드·시각 확인 | 최종 임시 checkout의 3개 제품 파일이 현재 원본과 일치. Expo 정적 export 완료, 320·1440px 실패 화면과 360px 회차 초안 화면 직접 확인. 페이지 오류·합성 호스트 밖 요청0건. 자체8081 서버는 각 검사 뒤 닫혔다. |
| 실제 앱 / 96 N-1 | iOS·Android 소프트 키보드(특히 iOS 숫자 키보드의 다음), 안전 영역·글자1.3배·화면 읽기·네이티브 확인 창은 미검증. 웹 Enter 결과를 실기기 결과로 간주하지 않는다. Safari/WebKit·운영 DB/RPC/RLS·응답 유실은 미검증. |

앱 검사 명령은 `.agents/skills/scenenote-verify/SKILL.md`, 브라우저 명령은 96번 13장을 따른다. 기존 Playwright·Chrome을 사용했고 합성 `https://fixture.invalid` 외 원격을 차단했다. 시간/회차 데이터는 로컬 메모리 fixture에만 기록했다. 첫 임시 export는 ‘No routes found’로 실패했고, 같은 격리 소스의 정리된 프로세스 환경과 Metro `--clear`로 빌드를 완료했다. 사용자·전역 설정은 바꾸지 않았다. Expo의 ‘Something prevented Expo from exiting’ 안내가 있었으나 export 파일 생성·후속 정적 검사는 완료됐다.

증거는 시스템 임시 폴더 `scenenote-input-ui-hif6u_56`의 `after-progress/report.json`, `after-time-final/pin-input-report.json`, `failed-save-draft-*.png`, `pin-input-*.png`, `build-final.log`다. 최종 전체 검사 로그는 `scenenote-verify-1vurxij7/{test,typecheck,lint}.log`에 있다. 원격 접근·실데이터·커밋·push·배포는 하지 않았다. 남은 우선 확인은 96 N-1의 실제 앱 입력/오류 가시성이다.

## 배우 탐색 후속 한 건: 긴 목록 중간 위치 복귀 (2026-11-23)

추가 승인 범위에 따라 합성 출연작 23개 중 2/3페이지의 17번째 작품을 열고 뒤로 돌아오는 한 흐름만 Chrome 320·390px에서 확인했다. 스크롤과 초점을 모두 잃어 처음부터 다시 탐색해야 하는 문제는 재현되지 않았다. 자동 행 포커스 부재만으로 변경하지 말라는 지시에 따라 제품·테스트 코드는 수정하지 않고 이 근거만 추가했다.

| 폭 | 열기 전 스크롤 | 복귀 스크롤 | Tab 뒤 스크롤 | 행·페이지 |
| --- | --- | --- | --- | --- |
| 320px | 2,098px | 2,098px | 2,098px | 17번째 행 y=64~160px, 2/3페이지 유지 |
| 390px | 2,023px | 2,023px | 2,023px | 17번째 행 y=64~160px, 2/3페이지 유지 |

복귀 직후 초점은 BODY였으며 선택했던 행으로 자동 복원되지는 않았다. 첫 Tab은 브라우저 영역, 두 번째 Tab은 화면의 ‘뒤로’ 버튼에 도달했다. 이때도 17번째 행과 스크롤은 그대로라 화면 위치와 초점을 함께 잃은 상황은 아니었다. 설치된 웹 Stack은 기존 경로를 같은 key로 유지하고 비활성 화면만 숨긴다는 로컬 소스도 독립 검토했으며, 위 수치는 실제 ScrollView 요소에서 측정했다.

임시 `node --test` **2/2 통과**, 두 보고서의 페이지·스크롤 유지 값을 별도로 확인했다. 페이지 오류·쓰기·운영 호스트 접근은 0건이다. 증거는 시스템 임시 폴더 `scenenote-cast-position-2e4k4u9t`의 `position.cjs`, `results/report.json`, `before-*.png`, `returned-*.png`에 있다. 기존 합성 정적 export와 자체 8081 서버를 사용하고 검사 뒤 서버를 종료했다. 제품 변경이 없어 앞 차수 앱 검사 결과를 재사용했다.

실기기·Safari/WebKit·화면 읽기, 다른 높이·글자 확대와 인물 주소 새로고침은 미검증이다. 운영·설정·기존 변경을 건드리지 않고 커밋·push·배포하지 않았다. 이 후속 확인을 마치고 예약·다음 날 재개 없이 새 사용자 지시를 기다린다.

## 추가 승인: 배우 목록→인물→작품 선택 검증 (2026-11-23)

새 사용자 지시로 오늘 배우 흐름 검사만 재개했다. 실제 시작 시각은 22:43 KST였다. Chrome 320·390px에서 합성 영화의 긴 배우 이름·배역과 긴 출연작 제목으로 작품 상세→배우 상세→작품 선택→뒤로를 확인했다. 사용자 차단 문제는 재현되지 않아 제품·서비스·회귀 코드 수정은 없으며 이 기록만 추가했다.

| 확인한 화면·상태 | 실제 결과 |
| --- | --- |
| 작품 상세의 출연 배우 | 등록하지 않은 배우도 인물 상세로 열리고 자동 등록·쓰기 없음. 긴 이름 버튼 경계가 뷰포트 안에 있었으며 헤더 이름은 줄바꿈됐다. 배우 없는 합성 영화에서는 기존 계약대로 출연진 섹션을 숨김. |
| 배우 상세→작품 | 긴 제목의 작품 본문 버튼이 뷰포트 안에 있고 Enter로 정확한 TMDB 작품 ID를 열었음. 뒤로 돌아오면 ‘작품 활동 검색’의 `마지막 계절`과 해당 결과 유지. 등록 상태 버튼은 누르지 않음. |
| 작품 목록 없음 | 정상 `credits: []`에는 ‘작품 활동 정보가 없습니다’를 표시하고 다른 배우의 작품을 섞어 표시하지 않음. |
| 최초 조회 실패 | 합성 503은 빈 작품 목록으로 표시하지 않고 ‘다시 시도’를 제공. Enter 재시도 요청의 `force_refresh:true`를 확인하고 작품 목록 복구. |
| 기존 정보의 갱신 실패 | 재조회에 503을 주어도 기존 배우 본문·작품 목록을 유지하고 ‘새 정보를 확인하지 못했어요. 기존 정보를 표시해요.’ 안내를 표시. |
| 뒤로와 초점 | 선택했던 작품 행으로 자동 초점 복원은 없음. 첫 Tab은 브라우저 영역(`document.hasFocus=false`)으로 이동하고 두 번째 Tab은 화면 안의 ‘뒤로’ 버튼에 도달(`hasFocus=true`, 숨김 아님). 이어서 키보드로 검색어 지우기·재조회·왕복 가능. 자동 행 복원을 새 계약으로 추가하지 않음. |

별도 임시 `node --test` 검사 **2/2 통과**, 페이지 오류·쓰기 요청·운영 호스트 요청은 0건이다. `within()`은 긴 배우·작품 버튼 경계를 검사했다. 배우 상세 상단과 초점 화면도 PNG로 확인했으며 화면 전체의 모든 텍스트에 대한 가로 넘침 자동 검사를 주장하지 않는다. 독립 읽기 검토에서 합성 응답이 판정을 무의미하게 만드는 확정 문제는 찾지 못했다.

시스템 임시 폴더 `scenenote-cast-journey-ny2j6lxn`의 `cast.cjs`, `results/report.json`, `person-*.png`, `credits-focus-*.png`, `focus-*.json`이 근거다. 정적 export(entry `98399d40b35291ac34e415ac50bdccb9`)와 기존 Playwright·Chrome을 재사용하고 자체 8081 서버를 종료했다. 초기 초점 관찰 화면은 `harness-focus-before-trace-*.png`로 구분했다. 제품 변경이 없어 앞 차수의 테스트 1,970개·타입·린트·빌드 통과 결과를 재사용했다.

실기기·Safari/WebKit·소프트 키보드·화면 읽기, 인물 주소 직접 새로고침, 대량 출연작 페이지와 상태 등록 변경, 실제 제공처·원격 저장은 미검증이다. 기존 미커밋 작업을 보존하고 커밋·push·배포하지 않았다. 이번 확인을 마치고 추가 작업·예약·다음 날 재개 없이 새 사용자 지시를 기다린다.

## 오늘 마감: 좁은 라이브러리·상세 왕복 확인 (2026-11-23)

오늘 마지막 점검으로 Chrome 320·360px에서 긴 한국어 제목·장르와 `아주 긴 한국어 검색어 %25 /2026? #장면`을 사용했다. 합성 영화 4개에 영화·완료·장르·오래된순을 실제 시트에서 선택하고 다음 흐름을 확인했다. 오늘 변경에 따른 사용자 차단 결함은 재현되지 않아 제품 코드 수정은 없으며 이 기록만 추가했다.

| 확인 | 두 너비에서의 실제 결과 |
| --- | --- |
| 상세 왕복·새로고침 | 카드에서 상세를 열고 헤더 뒤로·‘목록으로’로 돌아와도 검색어 원문과 유형·상태·장르·정렬이 유지됐다. 라이브러리 새로고침도 같았다. `%25`가 `%`로 바뀌지 않았다. |
| 검색어만 지우기 | 영화·완료·장르·정렬을 유지하고 같은 조건의 다른 영화가 표시됐다. 입력 포커스 복귀, 보는 중·다른 장르 작품은 계속 제외됐다. |
| 시트 취소·적용 | ‘선택 초기화’ 뒤에도 시트를 유지했다. 닫으면 기존 조건이 유지되고, 적용하면 검색어를 남기고 시트 조건만 초기화됐다. 두 경우 모두 필터 버튼에 포커스가 돌아왔다. |
| 전체 초기화·키보드 | 검색어·전체 필터를 초기화해 모든 합성 작품을 다시 표시했다. Enter로 검색·적용·왕복·지우기를 조작했다. 검색 제출과 상세 복귀에서는 입력 자동 포커스가 없었다. |
| 폭·레이블 | 선택한 긴 장르 버튼은 x=16·너비216px, 오른쪽232px였다. 필터·지우기·카드 조작 영역은 각 뷰포트 안에 있었고 문서 가로 넘침은 없었다. 긴 제목은 기존 말줄임을 사용하며 전체 제목으로 상세를 열었다. |

로컬 `node --test` **2/2 통과**, 페이지 오류·쓰기 요청·운영 호스트 접근 모두 0건이다. 기존 합성 정적 export(entry `98399d40b35291ac34e415ac50bdccb9`)를 사용했고 임시 자체 8081 서버는 자동 종료됐다. 증거는 시스템 임시 폴더 `scenenote-library-final-upnmk15j/library.cjs`, `results/report.json`, `sheet-*.png`, `filtered-*.png`에 있다. 초기 선택자 조정 화면은 `harness-selector-before-correction-*.png`로 구분했다.

Playwright가 찾는 WebKit 실행파일이 없고 캐시에도 WebKit이 없어 교차 검사는 미실행이다. 브라우저 설치·환경 설정은 바꾸지 않았다. 실제 Safari·iOS·Android와 소프트 키보드, 장거리 목록 스크롤 복원·글자 확대·화면 읽기·운영 데이터는 이번 검사 범위 밖이다. 임의 길이의 모든 장르 레이블까지 보장하는 결과도 아니다.

제품 변경이 없어 기존 앱 테스트 1,970개·타입·린트·빌드 통과 결과를 재사용했다. 기존 변경을 보존하고 커밋·push·배포하지 않았다. 사용자 지시에 따라 이 확인을 끝으로 오늘 추가 작업을 시작하지 않으며 다음 날에도 새 사용자 지시 전에는 재개하지 않는다.

## 분·초 장면 핀 저장·실패·취소 통합 검증 (2026-11-23)

회차 진행과 별개인 장면 핀의 `timestamp_seconds` 경로를 Chrome 360·390px에서 합성 영화·시리즈로 확인했다. 제품 결함은 재현되지 않아 이번 차수의 제품·서비스·테스트 코드 수정은 없다. 기존 변경을 보존하고 이 검증 기록만 추가했다.

| 관련 검사 | 두 너비에서 확인한 결과 |
| --- | --- |
| docs/19 MU-08·09 | `12:60`, `12:3x`, `::`, `1:60:00`은 원문·인라인 오류를 유지하고 RPC 0건. |
| MU-10·15 | 영화 `1432`→`14:32`→872초로 저장, 영화 `episode_id=null`. 목록에서 핀을 열고 새로고침해 영화·14:32·메모 복원. 편집 `90`→`01:30`→90초도 저장·새로고침 복원. |
| MU-12(생성 경계) | 길이 3600초인 1화에서 `1:00:01`은 RPC 없이 차단. `1:00:00`은 3600초·해당 1화 ID로 저장, 새로고침 후 시즌 1·1화·1:00:00 복원. |
| MU-15·18 | 영화 생성 RPC에 503을 주면 14:32·메모와 기존 핀 2개를 유지. 재시도는 같은 핀 ID로 한 개만 생성. 편집 실패는 입력한 01:30·메모를 유지하고 기존 저장 872초를 바꾸지 않음. |
| MU-17(웹) | 편집·생성 취소에서 계속 작성하면 시간·메모 유지. 버리면 기존 저장값 유지·새 핀 생성 없음. dirty 생성 폼의 헤더 뒤로에서 취소해도 10:05·메모가 유지됨. Enter로 저장·취소·뒤로 실행. |
| 작품·회차 분리 | 새 영화 핀은 해당 영화·회차 없음, 새 시리즈 핀은 해당 작품의 1화에 연결. 1화 목록에 2화·영화 핀이 섞이지 않음. 기존 영화 23초와 2화 34초·메모를 보존. |

각 너비의 예상 저장 RPC는 5회(성공 3회·합성 503 실패 2회)였고 최종 핀은 기존 2개+새 2개였다. 페이지 오류와 합성 호스트 밖의 요청은 모두 0건이다. RPC는 로컬 메모리 객체만 갱신했고 운영 DB·실계정에는 접속하거나 기록하지 않았다. 이 결과가 실제 Postgres RPC·RLS·원자성이나 서버에서 저장된 뒤 응답만 실패하는 상황의 검증을 뜻하지 않는다.

검사는 이미 확인한 합성 정적 export(entry `98399d40b35291ac34e415ac50bdccb9`)를 재사용했다. 별도 임시 폴더 `scenenote-pin-time-journey-rtdjc2zv`의 `pins.cjs`를 Node 24의 `node --test`로 실행해 **2/2** 통과했다. 기존 Playwright·Chrome 경로, `SCENENOTE_UI_WEB_ROOT`와 `SCENENOTE_UI_ARTIFACTS`를 지정했으며 자체 8081 서버는 검사 종료 시 닫혔다. `results/report.json`, `restored-movie-*.png`, `restored-episode-*.png`가 근거다. 테스트 대기 조건을 조정한 초기 화면은 `harness-wait-before-correction-*.png`로 구분했다.

제품 변경이 없어 앞 차수의 앱 테스트 **1,970/1,970**·타입·린트·빌드 결과를 재사용했다. 이 차수에서는 해당 전체 검사를 반복하지 않았다. iOS·Android 실기기·소프트 키보드·글자 확대·화면 읽기, 운영 호스팅·원격 저장, 편집 시 최신 길이 경계와 응답 유실 재시도는 이번 검사 범위 밖이다. 커밋·push·배포는 하지 않았다.

## 검색→진행 저장→재진입 통합 검증 (docs/95 후속, 2026-11-23)

직전 기록의 미검증 항목이었던 검색→상세→회차 진행 저장→재진입을 합성 계정·대체 API로 확인했다. 분·초는 별도 장면 핀 기록이므로 이번에는 현재 지원하는 회차 진행 경로를 사용했다. 검색이 여는 `anilist:950096` 외부 주소와 UUID 라이브러리 행을 연결하고, API 밖의 네트워크는 차단했다. 원격·실계정에는 접근하거나 기록하지 않았다.

새로 확인한 결함은 정적 웹 외부 상세의 새로고침 때 발생하는 React hydration 오류(#418)다. `vercel.json`과 같은 `/content/:id`→`[id].html` 조건에서, 서버의 skeleton과 브라우저 쿼리 제목으로 만든 첫 DOM이 달랐다. 기록 손실은 재현되지 않았다. `app/content/[id].tsx`의 기존 로딩 분기에 `useHydrated`를 연결하는 세 곳의 최소 수정으로 첫 화면을 일치시켰다. 독립 검토에서 이후 탐색·네이티브의 준비 상태와 조회 오류 처리가 유지됨을 확인했다.

| 통합 경계(360·390px 각각) | 실제 결과 |
| --- | --- |
| 검색→외부 상세 | 검색 입력·결과 열기를 Enter로 실행, 올바른 라이브러리의 저장 1화 표시 |
| 저장 전·취소·뒤로 | Space로 4화 선택 후 리사이즈해도 유지. 되돌리기 확인 취소는 쓰기 0건. 뒤로 간 검색어 유지, 다시 열면 저장 1화 복원 |
| 상태 제안 거절 | 2화 저장 뒤 제안을 닫아도 보고 싶음 유지, 다시 열면 저장 2화 복원 |
| 상태 확인·새로고침 | 3화 저장 후 Enter 확인 때만 상태 쓰기 1건. 다시 열기·전체 새로고침 뒤 3화와 보는 중 복원, 추가 쓰기 0건 |
| 회귀 전후 | 수정 전 두 너비 모두 저장값은 복원됐지만 reload 시 #418로 검사 2건 실패. 수정 후 2/2 통과, 페이지 오류 0건·외부 호스트 요청 0건 |

별도 회귀 검사 `scripts/qa/searchProgressJourney.cjs`는 기존 Playwright와 Chrome, 합성 정적 export를 받아 자체 8081 서버를 열고 종료한다. 다른 서버가 이미 사용 중이면 실패하며 종료하지 않는다. `npm test`·CI·Git/Codex 훅에 자동 연결하지 않았다. 재실행 명령은 [95번 명세 13장](95_progress_draft_and_status_confirmation_fixes_spec.md#13-별도-검증)에 있다.

최종 앱 검사 명령은 기존 Node 24 검증기의 `--only test typecheck lint`이며 **1,970/1,970**, 타입·린트 모두 통과했다. 새 브라우저 회귀 2건은 위 결과와 별도로 통과했다. 기존 T-1~T-6도 최종 빌드의 360·375·390·768·1440px에서 초안·키보드·상태 확인·완료 왕복을 다시 확인했다. 합성 공개 API 값의 Expo 정적 export도 성공했다(exit 0, entry `98399d40b35291ac34e415ac50bdccb9`). 두 UI 파일의 UI-13.2 금지 패턴은 0줄이다. 상세 파일의 기존 미커밋 변경은 이번 담당 변경만 역적용한 SHA-256으로 보존을 확인했다.

증거는 시스템 임시 폴더 `scenenote-search-progress-journey-ow0g7bur`의 `standalone-before/report.json`·`page-errors-*.json`, `standalone-after/report.json`·검색/복원 PNG에 있다. 기본 앱 검사 로그는 `scenenote-verify-nyeyn2p6/summary.json`이다. 초기 UUID만 지원하던 임시 서버의 경로 누락과 개발 서버의 입력 재마운트 문제는 정적 export 대조 검사로 대체했으며 제품 결함과 구분한다.

iOS·Android 실기기/시뮬레이터, 실제 키보드·터치·화면 읽기·글자 확대, 운영 호스팅과 원격 저장은 미검증이다. 영화 분·초 핀 경로는 이번 회차 통합 결과에 포함하지 않는다. 기존 변경·서버를 보존하고 커밋·push·배포하지 않았다. 다음 실용 항목은 네이티브 회차 기록과 별도 장면 핀의 분·초 기록 동선이다.

## 상세 진행 입력 보존·상태 변경 확인 (docs/95, 2026-11-23)

[95번 명세](95_progress_draft_and_status_confirmation_fixes_spec.md)를 적용했다. 시작은 `main`의 `2fe1470`과 기존 미커밋 작업이었다. 기존 라이브러리·검색·인증·핀 수정과 사용자 데이터는 보존했다. 이번 제품 변경은 `EpisodeProgressCard`와 상세의 `mark_watching` 성공 분기뿐이다.

합성 계정과 대체 API를 사용하는 실제 Chrome에서 수정 전 두 결함을 확인했다. 375px에서 미저장 4화를 고른 뒤 390px로 바꾸면 저장된 1화로 돌아갔고, 보고 싶음 상태에 진행을 저장하면 확인 없이 상태 쓰기 1건이 발생했다. 같은 저장값의 부모 재렌더에서는 초안을 유지하고, 항목·저장 위치·완료 모드가 달라질 때 초기화한다. 완료 왕복은 독립 검토에서 추가 재현한 경계를 보완해 기존 docs/48 E-2의 저장 위치 복원을 지켰다. 웹 회차 라디오는 Space 선택을 지원하고 카드 글자는 기존 typography 토큰을 사용한다.

| 명세 검사 | 최종 실제 결과 |
| --- | --- |
| T-1·T-2 | Chrome 360·375·390·768·1440px에서 리사이즈 후 선택 유지, 쓰기 0건. Space 선택·포커스 유지와 가로 넘침 없음. 전후 화면을 육안 확인했다. |
| T-3 | 보고 싶음에서 2화를 저장하면 진행만 저장. 상태 쓰기는 제안 행동 전 0건, Enter 확인 후 1건. |
| T-4 | 새로고침 후 합성 API에 저장된 2화·보는 중 상태가 표시되고 추가 쓰기 없음. |
| T-5 | 완료 상태는 12/12·입력 숨김, 자동 쓰기 0건. |
| T-6 | 저장 1화·미저장 4화에서 완료→보는 중 왕복 후 저장된 1화 복원. 사용자 상태 요청 2건·진행 저장 0건. |
| N-1 | iOS 시뮬레이터와 연결된 Android 기기·에뮬레이터가 없어 미실행. 실제 터치·키보드·글자 1.3배·안전 영역·화면 읽기는 미검증. |

기존 라이브러리·검색 수정도 360·390·1440px에서 표적 확인했다. 검색어만 지우기·포커스, 필터 초기화 후 취소/적용, 선택 상태와 빈 목록 안내가 유지됐다. 검색 필터의 저장 실패 안내·Enter 재시도·선택 유지·닫힌 뒤 포커스 복귀가 통과했고 저장 중 연도 선택은 잠겼다. 새 제품 변경은 추가하지 않았다.

최종 명령 `python3 .agents/skills/scenenote-verify/scripts/verify.py --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint`가 테스트 **1,970/1,970**(skip 0), 타입·린트 모두 통과했다. 합성 공개 API 값으로 `npm run build -- --output-dir <임시 폴더>/after-final-web`도 성공했다(exit 0, 웹 entry `fc43091ed98d820f17f01e15f965990b`). 수정한 두 UI 파일의 UI-13.2 금지 패턴은 0줄이다. 원격 API·실계정의 저장과 작품 검색→회차/분 기록의 전체 연결 흐름은 이번 결과에 포함하지 않는다.

로컬 증거: 시스템 임시 폴더 `scenenote-mobile-progress-mk1sn5mg`의 `qa.cjs`, `before-report.json`, `after-report.json`, 전후 PNG, `library.cjs`, `search.cjs`, `search-filter-360.png`. 검사 로그는 `scenenote-verify-ngli_gw6/summary.json`과 각 검사 로그에 있다. 임시 8081 서버는 이번 검증용으로만 열고 종료했으며, 커밋·push·배포는 하지 않았다.

다음 사용자 검증 우선순위는 iOS·Android에서 회차 입력·완료 왕복과 글자 확대를 확인하는 일, 합성 검색 결과 선택부터 회차·분 기록 저장까지 이어서 확인하는 일이다.

## 테스트 파일 이동 시 발견 누락 점검 보류 (2026-11-23)

UI 우선 지시 전에 읽기 전용·격리 검사에서 기존 `npm test`의 셸 glob 결함을 재현했다. 같은 단계의 다른 테스트가 남아 있는 상태에서 실패 테스트를 `src/utils/nested/`로 옮기면 셸이 얕은 파일만 펼쳐 실패 테스트를 누락하고 종료가 1→0으로 바뀐다. 증거는 임시 폴더 `scenenote-test-move-proof-xxo121g8/report.json`이다. 현재 checkout은 셸 확장과 Node 24의 남은 glob 처리를 함께 확인해 테스트 파일 157/157개가 포함됨을 확인했다(`scenenote-mobile-progress-mk1sn5mg/discovery.cjs`).

`--plan`은 사용자가 고른 검사 계획의 미리보기이며 변경 파일 자동 분류기가 아니다. `package.json`·선택기·훅은 이번 차수에서 수정하지 않았다. 후속 최소 보완 후보는 지원 최소 Node 버전에서도 동작하는 명시적 재귀 `.test.ts` 수집기이며, 중첩 이동·혼합 변경의 격리 회귀 검사가 필요하다. 단순 glob 인용만으로 해결하면 Node 20 호환성 문제가 남는다.

## 검색·필터와 회차 선택 사용성 후속 점검 (2026-11-23)

직전 점검의 로컬 수정이 있는 상태에서 시작했다. 기준선은 전체 테스트 1,969개 통과였다. 합성 계정과 대체 API를 연결한 Expo 웹에서 다음 동작을 확인했다.

| 화면 | 재현한 불편 | 수정 후 확인 |
| --- | --- | --- |
| 라이브러리 | 검색어만 지우는 버튼이 없었다. 모바일 필터의 ‘초기화’를 누르면 시트가 곧바로 닫히고 그 밖에서 입력한 검색어까지 사라졌다. | 완료·영화 조건에서 ‘검색어 지우기’와 ‘검색어 없이 보기’는 두 조건을 유지하고 입력란에 포커스를 돌려준다. 시트의 ‘선택 초기화’ 후 닫으면 원래 조건을 유지하고, 적용하면 검색어만 남는다. 정렬만 바꾼 빈 목록에서는 첫 작품을 추가하는 버튼을 확인했다. Chrome 320·375·768·1440px 통과. |
| 작품 검색 필터 | 스크롤 끝에서 적용에 실패하면 작은 화면에서 오류가 화면 위로 벗어났고, 저장 중에도 연도 선택창이 열렸다. | 오류와 재시도를 하단에 표시한다. 320×568·844×390·1440×900에서 선택한 영화·정렬을 유지한 채 Enter만으로 재시도했고, 성공·취소 뒤 필터 버튼에 포커스가 돌아왔다. |
| 핀 목록 | 태그에 표시된 `#눈물`을 복사하면 결과가 없었다. 태그 조회 지연과 오류도 빈 목록으로 보였다. 320px에서는 ‘작품별’ 오른쪽을 누르면 갤러리가 선택됐다. | 같은 데이터에서 `#눈물`은 태그가 붙은 1건, `눈물`은 제목까지 포함한 2건을 찾았다. 지연·오류·실제 빈 태그를 구분하고 키보드 재시도도 통과했다. 320px에서 버튼이 겹치지 않고 375·1440px에서는 한 줄을 유지한다. 세 너비에서 핀 탭 URL 직접 진입·새로고침 때 렌더링 오류가 없었다. |
| 회차 선택 | 시청 기록 조회에 실패해도 1화가 ‘미시청’으로 표시되어 잘못된 상태로 쓰기 요청이 나갔다. 회차가 없는 시즌은 본문이 비었다. | 최초 조회가 지연되거나 실패하면 완료 체크를 숨기고 핀 열기·추가를 유지한다. 실패 후 시청 기록만 재조회해 기존 1화 완료 표시를 복구했다. 저장 실패 안내와 재시도, 빈 시즌 안내 및 시즌 왕복을 320·375·768·1440px에서 확인했다. |

최종 `npm test` **1,970/1,970**과 타입 검사·린트·Expo 웹 빌드가 통과했다. iOS 시뮬레이터 도구와 실행할 Android 기기·에뮬레이터가 없어 네이티브 키보드·터치·화면 읽기는 미검증이다.

## 주요 화면 사용성 점검 (2026-11-23)

시작 기준은 `main`의 `2fe1470`과 전체 테스트 1,963개 통과였다. 로컬 Expo 웹에서 합성 계정과 대체 API로 조회 실패, 응답 지연, 계정 전환을 재현하고 수정 후 같은 경로를 확인했다.

| 사용자 동선 | 수정 후 확인한 동작 |
| --- | --- |
| 작품 상세 → 내 감상 | 기존 감상 조회가 실패하면 재시도를 제공하고 쓰기 요청은 0건이다. 조회를 복구한 뒤 별점만 저장해도 한줄 후기·본문·스포일러 표시가 보존된다. 저장 중에는 별점과 처음·마지막 본 연도를 잠근다. 기존 감상이 없는 작품에 첫 후기를 쓰는 흐름도 통과했다. |
| 핀 주소 직접 열기·편집 | 세션 복원 후 핀 상세가 표시된다. 편집 도중 계정을 전환하면 이전 계정의 메모가 닫힌다. 로그아웃 상태에서는 핀 조회 없이 온보딩으로 이동한다. 작품 핀 목록에서 생성·태그 입력·편집·삭제도 확인했다. |
| 작품·인물 검색 | 정상 조회 결과가 0건일 때와 검색 장애를 구분한다. 작품과 인물 중 한쪽만 실패하면 이미 받은 결과를 유지하고 실패한 쪽만 재시도한다. 인물 탭은 선택한 배우·성우 분류의 제공처 상태를 반영한다. |
| 라이브러리 검색·작품 상세 왕복 | `%25` 직접 입력과 `%25 /2026? #tag` 붙여넣기에서 검색어가 유지된다. URL을 새 탭에서 열고 작품 상세의 ‘목록으로’를 눌러도 같은 검색어와 결과가 보인다. |
| 인증·프로필 | 로그인·가입·비밀번호 재설정 메일 발송·새 비밀번호 저장에서 Enter를 두 번 눌러도 각 요청은 1건이다. 실패 뒤 재시도와 로그아웃 실패 안내를 확인했다. 프로필 조회 응답이 늦게 도착해도 입력한 닉네임이나 직접 지운 빈칸이 보존된다. |
| 연도 선택·공개 공유 링크 | 세 가지 창 크기에서 연도 목록이 화면 안에 표시됐다. 선택과 닫기 버튼, Escape로 닫은 뒤 포커스 복귀를 확인했다. 로그아웃 상태에서 공유 링크 조회가 일시 실패한 뒤 ‘다시 시도’를 누르면 같은 주소에서 목록이 열린다. |

Chrome 320·375·1440px에서 하단 메뉴 여섯 개를 모두 눌러 이동과 현재 탭 표시를 확인했다. 320px에서 각 메뉴의 누르기 영역은 52×56px였고 가로 넘침은 없었다. 연도 선택은 375×812, 844×390, 1440×900에서 확인했다. 최종 `npm test`는 **1,969/1,969** 통과했고 타입 검사·린트·Expo 웹 빌드도 통과했다. iOS 시뮬레이터와 연결된 Android 기기·에뮬레이터가 없어 네이티브 터치·키보드·화면 읽기는 미검증이다.

## 핀 태그 입력 보완 (docs/94, 2026-11-22)

[94번 명세](94_pin_tag_input_fixes_spec.md)에 따라 핀 작성과 편집에서 ‘추가’를 누르지 않은 태그도 저장한다. 추가·Enter·후보 선택·저장이 같은 함수로 앞의 `#`, 두 종류의 쉼표, 줄바꿈, 중복을 처리한다. 길이·개수 제한을 넘으면 입력을 보존하고 태그 칸으로 포커스를 돌린다. ‘내 태그’는 기존 `useTags()` 결과에서 최대 8개를 보여 준다.

시작 시점은 `main`의 `0ca4651`, `git status --short` 112개 항목, Node 24의 `npm test` **1,957/1,957**이었다. STEP 1에서 기존 1,957개는 통과했고 새 6개가 모두 실패했다.

| 테스트 | 구현 전 실제 출력 |
| --- | --- |
| 94 T-1~T-4 | `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/Users/youngilkim/SceneNote/src/utils/pinTagInput'` |
| 94 T-5 | `AssertionError [ERR_ASSERTION]: missing addTagsFromInput(` |
| 94 T-6 | `AssertionError [ERR_ASSERTION]: expected tag merge between offline and time checks` |

STEP 2에서 순수 함수 테스트 4개가 통과했다. 최종 검사에서 관련 테스트 48개와 전체 **1,963/1,963**(skip 0), 타입·린트·웹 QA용 정적 빌드가 통과했다. 변경한 UI 줄의 UI-13.2 위반은 0건이다.

| 확인 | 관찰 결과 |
| --- | --- |
| M-1 · 웹 1440px | 합성 계정에서 `#액션, 감동，여운`을 입력하고 바로 저장하자 상세에 태그 3개가 표시됐다. 편집에서 입력한 `###감정선`도 저장됐다. 21자·9+2개 입력은 태그 칸에 포커스가 남고 사전 조회와 쓰기가 각각 0건이었다. 구분자·중복만 입력해도 기존 태그를 저장할 수 있었다. 기존 `#보관`이 보존됐고 검증 핀 2개를 삭제해 남은 핀은 0개였다. |
| M-2 · 웹 375px | 기존 태그 12개 중 최근 8개가 44px 이상 높이로 줄바꿈됐고 가로 넘침은 없었다. `액션, 감`에서 Tab·Enter로 ‘감정선’을 선택하면 `액션, `이 남았다. Enter로 연속 입력할 때 포커스가 유지됐다. 태그 10개, 빈 결과, 조회 대기·오류에서는 후보를 숨겼다. 저장 중 후보 클릭을 차단하고 후보 그룹에 비활성 상태를 표시했으며, 저장 오류의 `aria-live="polite"`를 확인했다. |
| M-3 · iOS 세로 | Xcode·시뮬레이터·기기 실행 도구가 없어 미실행이다. 설치된 RN 0.81.5 iOS·Android 소스에서 `submitBehavior="submit"`이 제출 시 포커스를 유지하는 경로를 확인했다. 실제 키보드의 자동 대문자와 후보·저장 버튼 가림은 기기 확인이 필요하다. |

375px Chrome에서 합성 태그 3,012개를 한 번 조회한 뒤 입력 10개를 바꾸자 후보 갱신을 7~14ms 안에 확인했다. Node 24에서는 합성 태그 5,000개로 순수 함수의 정렬 시간을 측정했다. 30회 실행의 중앙값은 빈 입력 13.97ms, ‘감정’ 7.57ms, ‘장면42’ 0.44ms였다. 기존 `getTags`는 이름순으로 한 번 조회하며 저장소의 로컬 API 설정은 응답당 1,000행이다. 그 한도가 적용되는 환경에서는 수신한 범위에서만 후보를 고른다. D-3대로 기존 조회를 사용한다.

운영 반영은 웹 재빌드·배포와 앱 클라이언트 업데이트가 필요하다. 기존 `#`·쉼표가 든 태그의 일괄 정리는 별도 결정 사항이다. 로컬 증거는 시스템 임시 폴더의 `scenenote-verify-zpftq285`(기준선), `scenenote-verify-ysmqg7m1`(STEP 1), `scenenote-verify-8te6fdy6`(최종), `scenenote94-opy1__us`(웹·SDK·성능 검사)에 있다.

## 감상·핀 저장 요청 시간 제한 (docs/93, 2026-11-22)

[93번 명세](93_save_request_deadline_fixes_spec.md)에 따라 감상, 본 시기, 핀 생성·수정·삭제에 요청당 15초 제한을 적용했다. 핀 저장 전 작품·회차 확인도 한 번의 15초 안에 끝난다. 제한에 도달하면 요청을 취소하고 기존 오류 자리에 “응답이 늦어 저장 결과를 확인하지 못했어요. 연결을 확인한 뒤 다시 저장해 주세요.”를 표시한다. 사용자가 같은 폼에서 같은 핀을 다시 저장하면 첫 요청의 ID를 쓴다.

시작은 `main`의 `0ca4651`, `git status --short` 105개 항목이었다. 기본 Node의 공유 라이브러리 로드 오류로 저장소 지침의 Node 24를 사용했다. 기준선은 **1,951/1,951**이었다. STEP 1에서 기존 1,951개는 통과했고 새 6개가 모두 실패했다.

| 테스트 | 구현 전 실제 출력 |
| --- | --- |
| 93 T-1~T-4, T-6 | `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/Users/youngilkim/SceneNote/src/utils/saveDeadline'` |
| 93 T-5 | `AssertionError [ERR_ASSERTION]: saveContentReview missing deadline` |

STEP 2에서 순수 함수 테스트 5개가 통과했다. 서비스와 핀 작성 화면 연결 후 관련 테스트 33개(86·89·92·93, 핀 저장·상세)와 전체 **1,957/1,957**(skip 0), 타입·린트 및 웹 QA용 정적 빌드가 통과했다. UI-13.2에서 변경 줄 위반은 0건이었다. `PinComposer` 파일 전체에는 작업 전부터 글자 크기·굵기를 직접 지정한 11줄이 있었다.

| 확인 | 지연 조건과 관찰 결과 |
| --- | --- |
| M-1 · 웹 1440px | 로컬 합성 API가 감상 POST와 본 시기 PATCH 응답을 각각 보류했다. Chrome은 요청을 14.988초·14.998초에 취소했다. 두 경우 모두 한국어 문구가 나오고 버튼과 입력이 풀렸다. 헤더 뒤로는 저장 중에 차단됐고 시간 초과 뒤에는 초안 폐기 확인이 떴다. 재시도와 검증 데이터 원복까지 확인했다. 감상 성공 뒤 날짜 저장만 지연된 경우에는 별점·후기를 유지했고, 날짜 초안만 되돌리면 확인 없이 나갈 수 있었다. |
| M-2 · 웹 375px | 핀 저장 전 조회 응답을 보류하자 약 15.43초 뒤 오류 문구가 표시됐고 저장 RPC는 0회였다. 이탈 확인에서 취소하면 메모가 남았고, 버리기를 승인하면 핀 목록으로 이동했다. 첫 RPC에서 합성 핀을 저장한 뒤 응답만 보류했을 때 약 15.42초 뒤 다시 저장할 수 있었고, 같은 ID·본문으로 재시도해 핀 1개만 남았다. 핀 목록에서 편집으로 들어가 삭제 응답을 보류하자 약 15.44초 뒤에도 편집 화면과 삭제 버튼이 유지됐다. 다시 삭제한 뒤 검증용 핀은 0개였다. |
| M-3 · iOS 세로 | 이 Mac에는 Xcode와 시뮬레이터·기기 도구가 없어 미실행이다. 설치된 React Native 0.81.5 소스에서 fetch 취소 신호가 iOS의 URLSession과 Android의 OkHttp 요청 취소로 전달되는 경로를 확인했다. 기기별 네트워크 기본 제한과 실제 연결 종료 시각은 미측정이다. |

실제 서비스와 로컬 HTTP 서버로도 확인했다. 세션을 보류한 감상 저장·핀 생성·수정은 모두 15.002초에 종료됐다. 뒤늦게 세션을 풀자 세 요청 모두 이미 취소된 신호를 받았고 서버에 도달한 쓰기는 0건이었다. 늦게 거부된 Promise의 미처리 오류도 0건이었다. 핀 저장 전 확인은 작품과 회차 조회에 같은 신호를 전달했고, 상세 화면에서는 두 조회 모두 신호 없이 15초 뒤에도 성공했다.

운영 반영에는 웹 재빌드·배포와 앱 클라이언트 업데이트가 필요하다. 서버 배포·마이그레이션은 필요 없다. 로컬 로그는 시스템 임시 폴더의 `scenenote-verify-b_6hlh9v`(기준선), `scenenote-verify-uea_nz6f`(STEP 1), `scenenote-verify-jtbe9rff`(전체), `scenenote93-tpv6sf0d`(웹·서비스·기기 환경 검증)에 있다.

## 본 시기 기본값 저장 정정 (docs/92, 2026-11-22)

[92번 명세](92_watch_date_default_save_fixes_spec.md)에 따라 ‘내 감상’의 처음·마지막 본 시기는 사용자가 기록한 날짜만 표시한다. 공개일·마지막 방영일은 입력 범위와 안내에 쓴다. 원천 스냅샷과 저장 직후 모두 빈 날짜를 유지하므로 별점·후기만 저장하면 날짜 쓰기는 발생하지 않는다. ‘오늘’은 마지막 본 시기 초안에 기기 현지 날짜를 넣는다.

시작은 `main`의 `0ca4651`, `git status --short` 101개 항목이었다. 기준선은 **1,948/1,948**이었다. 테스트만 추가한 STEP 1에서 기존 1,948개가 통과하고 새 3개가 아래와 같이 실패했다.

| 테스트 | 구현 전 실제 출력 |
| --- | --- |
| 92 T-1 · today fills the local date | `ERR_MODULE_NOT_FOUND` · `src/utils/watchDateInput` |
| 92 T-2 · the editor no longer pre-fills watch dates | `AssertionError [ERR_ASSERTION]: missing firstFallback: null` |
| 92 T-3 · empty year label is configurable and filters keep theirs | `AssertionError [ERR_ASSERTION]: missing default emptyLabel` |

STEP 2의 T-1은 서울·로스앤젤레스 시간대 모두 통과했다. YearSelect와 편집기 연결 후 86·89·92번 관련 테스트 13개와 전체 **1,951/1,951**(skip 0), 타입·린트, 웹 QA용 정적 빌드가 통과했다. 변경한 UI 줄의 UI-13.2 위반은 0건이었다. 파일 전체에 있던 직접 지정 스타일 25줄(편집기 18, YearSelect 7)은 이전과 같았다.

| 확인 | 관찰 결과 |
| --- | --- |
| M-1 · 웹 1440px | 합성 계정에서 2013년 작품의 두 날짜가 ‘기록 안 함’과 빈 월·일로 열렸고, 그대로 나가면 경고가 없었다. 별점 6→8→6 저장에서 리뷰 HTTP 200, 날짜 PATCH 0회였다. 새로고침 후 두 날짜는 null이었다. |
| M-2 · 웹 375px | 서울 11월 22일·UTC 11월 21일에 ‘오늘’은 마지막 본 시기만 11월 22일로 채웠다. 저장 전 쓰기 0건, 이탈 확인 취소 후 초안 유지, 저장 후 `first_watched_at: null`·`last_watched_at: "2026-11-22"`를 확인했다. 프로필 ‘2026년에 본 작품’은 0→1, ‘기록 안 함’으로 지워 저장하면 1→0이었다. 버튼은 48.5×44px, 가로 넘침은 없었다. 미래 공개 작품은 기존 검증 문구와 함께 쓰기 0건이었다. |
| M-3 · 웹 1440px | 라이브러리·검색 필터 모두 빈 연도 버튼과 목록 첫 항목이 ‘전체 연도’였다. |
| M-4 · iOS 세로 | Xcode·시뮬레이터가 없어 기기 키보드 가림은 미확인이다. 375pt 합성 렌더에서 실제 편집기로 별점만 저장 시 날짜 쓰기 0회, 현지 연도 경계의 ‘오늘’, 저장 중 버튼 비활성, 기존 날짜 보존, 처음 본 연도만 입력 시 1월 1일·마지막 null을 확인했다. |

설계 결정은 그대로 적용했다. D-3의 ‘오늘’은 월·일을 앞자리 0 없이 채우고, 86번의 이탈 보호는 초안 문자열을 비교한다. 이미 저장된 오늘 날짜가 `01/05`일 때 다시 ‘오늘’을 누르면 `1/5`가 되어 같은 날에도 미저장 변경으로 판정되는 경우를 순수 함수로 확인했다. 이 경우 날짜 저장 판정은 같은 ISO 날짜로 처리한다.

운영 반영은 웹 재빌드·배포가 필요하다. 기존 방영일과 같은 본 시기에는 직접 입력한 값도 있을 수 있으므로 과거 데이터 정리는 별도 판단 사항이다. 로컬 증거는 시스템 임시 폴더의 `scenenote-verify-3zejhrle`(기준선), `scenenote-verify-ibxuq_9e`(STEP 1), `scenenote-verify-kkmtfnme`(전체), `scenenote92.KXPgTUcJpu`(웹·iOS 합성 검증)에 있다.

## 공유 링크에서 스포일러 후기 가리기 (docs/91, 2026-11-22)

[91번 명세](91_shared_review_spoiler_fixes_spec.md)에 따라 공유 링크를 받은 사람에게 스포일러 한줄 후기를 기본으로 가린다. 별점은 그대로 보이고, 작품 이름이 붙은 ‘스포일러 포함 · 보기’ 버튼을 누르면 그 카드만 기존 10자 미리보기로 펼쳐진다. 후기 내용이 없거나 공백이면 버튼이 생기지 않는다.

작업 시작 시점은 `main`의 `0ca4651`, `git status --short` 97개 항목이었다. 기존 테스트 1,944개가 모두 통과했다. STEP 1에서는 이 테스트들이 계속 통과하고 새 테스트 4개만 실패했다.

| 테스트 | 구현 전 실제 출력 |
| --- | --- |
| 91 T-1 · spoiler one-liners stay hidden until revealed | `ERR_MODULE_NOT_FOUND` · `src/utils/sharedReviewDisplay` |
| 91 T-2 · the share function sends the spoiler flag without a contract bump | `AssertionError [ERR_ASSERTION]: review query omits is_spoiler` |
| 91 T-3 · shared cards use the spoiler view | `AssertionError [ERR_ASSERTION]: shared cards bypass the spoiler view` |
| 91 T-4 · reveal copy matches pins | `ERR_MODULE_NOT_FOUND` · `src/utils/sharedReviewDisplay` |

STEP 2에서 순수 함수와 문구를 추가해 T-1·T-4가, STEP 3에서 기존 후기 조회에 `is_spoiler`를 추가해 T-2가, STEP 4에서 공유 응답 타입과 카드를 연결해 T-3가 통과했다. 서버 응답은 `library-share-v2`이며 원문과 별점에 `review_is_spoiler`만 더한다. 기존 응답에 필드가 없으면 종전 문구를 표시한다.

변경한 Edge 함수는 Deno 2.9.6의 `deno check --no-lock --no-config`를 통과했다. 실제 핸들러와 Supabase JS 클라이언트에 합성 DB 응답을 주고 같은 링크를 세 번 열어 소유자·작품 필터, 원문과 별점, 누락 후기와 null 플래그, 저장 후 양방향 플래그 변경을 확인했다. 검사는 네트워크 권한 없이 실행했다.

| 확인 | 결과 |
| --- | --- |
| M-1 · 웹 1440·375px | 합성 계정으로 검증용 후기를 저장하고 공유 링크를 만들었다. Chrome 비로그인 창에서 펼치기 전 후기 본문은 DOM·접근성 트리 양쪽에 없었다. 별점이 있는 카드는 별점과 버튼, 없는 카드는 버튼만 보였다. Tab·Enter로 선택한 카드만 펼쳐졌고 새로고침하면 모두 다시 가려졌다. 두 폭에서 버튼 높이 44px, 카드 밖 넘침 0건, 직접 열기 React 418 오류 0건이었다. 검사 뒤 검증용 후기를 복원하고 링크를 삭제했다. |
| M-2 · 웹 1440px | 링크 생성 후 앱에서 스포일러를 끄고 같은 URL을 다시 열어 후기가 바로 표시되는 것을 확인했다. 다시 켜고 새로고침하면 가려졌다. |
| M-3 · iOS 세로 | Xcode와 iOS 시뮬레이터가 없어 기기 실행은 미확인이다. 375pt iOS 합성 렌더에서 실제 공유 카드 5개로 제목별 펼치기, 별점 유무, 공백 후기, 이전 서버 응답, 화면을 다시 마운트했을 때 가림을 확인했다. |

전체 테스트 **1,948/1,948**(skip 0), 타입·린트, 웹 정적 빌드(37개 라우트)가 통과했다. 변경한 UI 줄의 UI-13.2 위반은 0건이다. 기존 파일 전체의 직접 지정 스타일 20줄은 작업 전후 같았다. 시스템 임시 폴더의 `scenenote-verify-qir432vc`(기준선), `scenenote-verify-o5lmlr45`(STEP 1), `scenenote-verify-235hdyj1`(전체 검사), `scenenote91.yA6ge2xL7i`(웹·Edge·iOS 합성 검증)에 로그가 있다.

운영 반영 전 `reviews.is_spoiler` 컬럼을 확인하고, `get-library-share` 재배포와 웹 재빌드·배포 후 비로그인 창에서 확인한다. 기존 서버나 기존 웹 중 한쪽만 사용하면 종전처럼 후기가 표시된다.

## 앱 공유 진입점과 중지 확인 (docs/90, 2026-11-20)

[90번 명세](90_native_share_availability_and_stop_check_fixes_spec.md)의 D-1~D-5를 적용했다. 웹 주소가 없는 앱은 새 링크를 만들거나 다시 보내는 버튼을 숨긴다. 본인 링크가 있으면 프로필에서 관리 화면을 열고 중지할 수 있다. 웹의 공유 가능 여부는 정적 HTML과 브라우저에서 같은 설정으로 판정한다.

시작 상태는 `main`의 `0ca4651`, `git status --short` 94개 항목이었다. 기존 작업을 포함한 테스트 1,939개가 모두 통과했다. STEP 1에서 5개를 추가하자 기존 1,939개가 통과하고 다음 5개만 실패했다.

| 테스트 | 구현 전 실제 출력 |
| --- | --- |
| 90 T-1 · share links need a usable origin | `shareUrl.canBuildLibraryShareUrl is not a function` |
| 90 T-2 · stopping reports only a real deletion | `management.resolveLibraryShareStop is not a function` |
| 90 T-3 · app-only copy is fixed | `+ undefined` (기대값은 앱 전용 문구 객체) |
| 90 T-4 · the profile entry shows only when there is something to do | `management.shouldShowLibrarySharesEntry is not a function` |
| 90 T-5 · entry points and stop check are wired | `share buttons must check the configured origin`, `2 !== 0` |

STEP 2에서 T-1~T-4가 통과했다. 서비스와 화면을 연결한 뒤 `npm test` **1,944/1,944**(skip 0), 타입·린트, 웹 정적 빌드가 통과했다. Expo는 37개 정적 라우트를 내보낸 뒤 종료 지연 안내를 출력했고 종료 코드는 0이었다. 이 산출물로 웹 QA를 실행했다. 변경한 UI 줄의 UI-13.2 토큰·Alert 위반은 0건이다. 전체 파일 검사에서 기존 토큰 표기 36줄(라이브러리 25·프로필 11)은 작업 전후 같았다.

메모리 PostgreSQL에 0012 마이그레이션을 적용해 삭제 정책이 빠지면 본인 DELETE는 0행이고 같은 ID와 소유자로 조회하면 1행인 것을 재현했다. 정책이 있을 때 첫 삭제는 1행, 같은 링크를 다시 삭제하면 삭제와 확인 조회가 모두 0행이었다.

| 확인 | 결과 |
| --- | --- |
| M-1 · Chrome 1440·375 | 합성 계정으로 `/library` 직접 열기, 공유 버튼, 프로필 행, 다시 보내기와 클립보드 URL을 확인했다. 정적 HTML에도 공유 버튼이 있고 React 418은 0건이었다. |
| M-2 · Chrome 1440 | 로컬 대체 API에서 만든 검증 링크(`40000000…`)를 중지했다. 1행 삭제 후 추가 조회 없이 성공 토스트와 빈 목록이 나타났고 비로그인 창 새로고침은 404였다. 삭제가 0행이면 본인 확인 조회는 1회였다. 행이 남거나 조회가 실패하면 실패 토스트와 목록 행이 유지됐고 공개 링크도 열렸다. 다른 기기에서 이미 삭제한 경우에는 성공했다. |
| M-3 · iOS 세로 | Xcode·시뮬레이터 부재로 기기 실행은 미확인이다. iOS 플랫폼값으로 실제 화면 JSX를 합성 렌더해 주소 미설정·설정, 링크 수 로딩·0개·1개, 중지 후 빈 상태를 확인했다. |
| M-4 · Android 세로 | 연결 기기와 에뮬레이터가 없어 기기 실행은 미확인이다. Android 플랫폼값에서도 M-3와 같은 합성 렌더 검사를 통과했다. |

D-4의 0행 확인은 본인 행을 조회할 수 있다는 전제가 있다. 운영에서 `library_shares_delete_own`과 `library_shares_select_own`이 모두 행을 숨기면, 클라이언트는 이미 삭제된 링크와 구별할 수 없다. 운영 정책은 대시보드에서 확인할 항목이다. 정식 HTTPS 공유 웹을 배포하고 `publicWebOrigin`을 설정해 앱을 다시 빌드하면 보내기 버튼이 나타난다. 운영 웹에는 이 변경분으로 빌드한 산출물을 배포해야 한다.

로컬 증거는 시스템 임시 폴더의 `scenenote-verify-0rznseb4`(기준선), `scenenote-verify-bz160gh_`(STEP 1), `scenenote-verify-z2g3fgsj`(전체 검사), `scenenote90.CyHNVAPBtS`(시작 상태, 웹 빌드, 브라우저·네이티브 합성 렌더·격리 DB 로그)에 있다.

## 공유 링크 관리·중지 (docs/88, 2026-11-20)

[88번 명세](88_library_share_link_management_spec.md)의 D-1~D-7을 구현했다. 프로필의 ‘공유 링크’에서 최근 100개를 다시 보내거나 개별 중지할 수 있다. 라이브러리의 공유 성공 안내에는 공개 범위와 중지 경로가 표시된다.

- **변경 파일**. `types/libraryShare.ts`에 관리 행 타입, `services/libraryShare.ts`에 본인 목록 조회·삭제, `lib/query.ts`에 사용자별 키, `hooks/useLibraryShares.ts`에 행별 삭제 상태와 캐시 처리를 추가했다(모두 `src/` 아래). `utils/libraryShareManagement.ts`에 한국 시간 날짜·요약·문구를 두고 같은 이름의 테스트 파일을 추가했다. 화면은 `app/settings/library-shares.tsx`, 스택은 `app/_layout.tsx`, 진입점은 프로필 탭·`AccountSection`·라이브러리 탭이다.
- **테스트 우선**. 88 T-1 한국 날짜, T-2 작품 수·생성일, T-3 프로필 개수, T-4 제목이 포함된 중지 확인, T-5 입력을 보존하는 행 제거, T-7 안내 문구·조회 제한은 구현 전 `ERR_MODULE_NOT_FOUND`였다. T-6 화면 연결의 첫 실패는 `missing settings route`였다. 구현 후 T-1~T-7 모두 통과했다.
- **88·89 공통 검사**. Node 24에서 시작 기준선 1,928/1,928 → 테스트만 추가한 전체 실행 1,928개 통과·신규 11개 실패 → 구현 후 **1,939/1,939 통과**, skip 0. 최종 `npm run typecheck`, `npm run lint` 모두 exit 0. 두 작업이 추가한 UI 줄의 UI-13.2 위반 0건. 웹 정적 빌드와 iOS·Android 번들 export가 성공했다.

| 검증 | 관찰 결과 |
| --- | --- |
| M-1 · 웹 1440 | 합성 계정·로컬 대체 API를 사용한 Chrome에서 링크 생성, 공개 안내, 프로필 요약 1개, 관리 목록과 비로그인 창의 공개 내용을 확인했다. 같은 링크로 다시 보내기, 중지 취소 후 행 유지, 중지 성공 후 빈 상태·토스트, 비로그인 창 새로고침 후 404 안내까지 확인했다. 검증용 링크 ID 앞 8자 `40000000`. |
| M-2 · 웹 375 | 두 버튼이 44×44 이상이고 가로 넘침 없이 Tab으로 이동했다. 복사 후 클립보드 URL과 토스트, 삭제 실패 시 행 유지·오류 토스트, 빈 상태에서 라이브러리 이동을 확인했다. |
| M-3 · 웹 768 | 헤더와 본문 시작선이 일치하고 행동 버튼이 패널 오른쪽 끝으로 밀리지 않았다. |
| M-4 · iOS 세로 | 시뮬레이터 실행 환경이 없어 실기기·시뮬레이터 동작은 미확인이다. 안전 영역, 글자 확대, 네이티브 중지 확인 창과 공유 시트가 남았다. |

가상 링크 102개로 동시 삭제와 실패, 계정 전환, 늦게 끝난 조회 뒤 목록 보충을 검사했다. 기존 `0012_library_shares.sql`을 메모리 PostgreSQL(PGlite)에 적용해 본인 행만 조회, 본인 삭제 1행, 같은 ID 재삭제 0행, 다른 계정의 행 보존을 확인했다. 운영 RLS 적용은 미확인이다. 앱의 `publicWebOrigin`은 현재 `null`이다. 네이티브 재공유를 검증하려면 정식 HTTPS 주소를 설정한 클라이언트 빌드가 필요하다.

두 작업의 로컬 증거는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/` 아래에 있다. 전체 검사 로그는 `scenenote-verify-20w8d6mn`(기준선), `scenenote-verify-8wd2oocj`(수정 전), `scenenote-verify-xwl3p9ah`(수정 후)이며, `scenenote-88-89-qa.Vqhutwa6h9`에 `shares.json`·`offline.json`, 격리 SQL 검사, 빌드 로그가 있다.

## 오프라인 저장 갇힘 정정 (docs/89, 2026-11-20)

[89번 명세](89_offline_save_trap_fixes_spec.md)의 D-1~D-4를 구현했다. 기기에서 오프라인이 확인되면 감상·핀 작성이 저장 요청 전에 안내하고 입력을 보존한다. 기기 판정과 Query의 연결 상태가 어긋나도 저장은 실행되어 성공 또는 실패로 끝난다. 조회 정책과 86번의 이탈 보호 계약을 유지했다.

| 테스트 | 구현 전 첫 실패 | 구현 후 |
| --- | --- | --- |
| T-1 · 기기의 확실한 오프라인 신호 | `ERR_MODULE_NOT_FOUND` (`networkStatus`) | 통과 |
| T-2 · 오프라인에서 저장 일시정지 방지 | `Error: still pending` (300ms) | 성공·실패 mutation 모두 일시정지 없이 종료 |
| T-3 · 감상·핀 저장 전 검사 순서 | `Missing offline guard after clearing the error` | 통과 |
| T-4 · 공통 오류 문구 | `undefined`와 기대 문구 불일치 | 통과 |

89번 코드의 추가/삭제 줄은 `src/lib/query.ts` +3/−1(저장 기본값), `src/utils/networkStatus.ts` +8/−0, `src/utils/errorCopy.ts` +1/−0, `ContentReviewEditor.tsx` +7/−0, `PinComposer.tsx` +6/−1, `src/utils/offlineSave.test.ts` +86/−0, `src/utils/errorCopy.test.ts` +3/−2다. 68 T-15가 오류 문구 전체를 20개로 고정하던 계약은 89번 명세에 정정했다. 기존 20개 문구의 정확한 값과 객체 전체 일치 검사를 유지하고 `offlineSave`를 21번째 기대값에 포함했다. 86 T-1~T-6도 통과했다. 전체 검사 결과와 로그 위치는 바로 위 88번 기록에 있다.

| 검증 | 관찰 결과 |
| --- | --- |
| M-1 · 웹 1440 | 로컬 대체 API와 합성 계정으로 Chrome을 오프라인 전환했다. 감상 저장 안내, 저장 POST 0건, 입력과 버튼 활성 상태를 확인했다. 이탈 확인을 취소하면 초안이 남고 재연결해 저장하면 토스트가 나온 뒤 확인 없이 이동했다. |
| M-2 · 웹 375 | 핀 저장 전 동일한 오프라인 문구가 나타났고 POST·PATCH는 0건이었다. |
| M-3 · 웹 1440 | 오프라인 상태 변경 요청에서 기존 실패 토스트가 나타났고 화면을 계속 사용할 수 있었다. |
| M-4 · iOS 세로 | 기기 환경이 없어 비행기 모드에서의 감지 시점·스와이프 뒤로 확인은 미실행이다. Android 번들도 생성했으며 기기 실행은 미확인이다. |

느린 연결에서 요청 자체가 오래 걸리는 경우와 다른 저장 화면의 오류 처리 전수 점검은 89번 범위 밖에 있다. 실제 단말의 약한 Wi-Fi·비행기 모드와 재연결을 후속 확인한다. 릴리스에는 앱 변경분만 반영하면 되며 DB·Edge 변경은 없다.

## 웹에서 라이브러리·핀 작성·공유 주소 직접 열기 (2026-11-20)

기존 웹 빌드의 `/library`를 Chrome에서 직접 열면 375·768·1440px 모두 React 오류 418로 화면을 다시 그렸다. 정적 HTML과 브라우저에서 아이콘 글꼴의 로드 여부가 달랐고, 넓은 화면에서 처음 그리는 도구 모음도 달랐다. 루트에서 SDK 54에 맞는 `expo-font`로 Ionicons를 등록하고, 라이브러리와 공통 헤더가 정적 HTML을 먼저 사용한 뒤 화면 폭을 적용하도록 수정했다.

핀 작성의 작품 ID와 공유 링크 ID는 웹 주소에서 읽는다. 정적 HTML에는 이 값이 없어 정상 링크에도 ID 누락 문구가 들어가던 문제를 바로잡았다. 공개 공유 HTML은 로딩 안내를 표시하고, 브라우저가 ID를 확인한 후 조회하거나 오류를 표시한다. 앱 내 이동은 주소 매개변수를 즉시 사용한다.

이전 빌드와 같은 세 화면 폭에서 라이브러리 첫 진입, 필터·검색어가 있는 주소, ID가 있거나 없는 핀 작성, ID가 없거나 잘못된 공개 공유 주소를 확인했다. 합성 계정과 비로그인 창에서 유효한 공유 링크를 열고 중지한 뒤 새로고침하는 동작도 확인했다. 최종 실행에서 이 경로들의 React 오류 418은 0건이었다. 위 임시 폴더의 `hydration-final.log`, `deep-final.log`, `shares-final.log`, `offline-final.log`에 결과가 있다. 기능 수정과 웹 보완을 합친 전체 테스트 1,939개·타입·린트는 `scenenote-verify-0bip55g2`에서 통과했고, 웹·iOS·Android export도 성공했다.

## AI 작업 지침과 Cursor 정리 (2026-11-20)

공통 지침에서 반복하던 76개 명세 경로를 문서 목차로 통합했다. Codex와 Claude의 역할 4개·스킬 2개는 각각 같은 원본을 참조한다. Cursor 전용 검증 프롬프트 1개를 폐기했고, 당시 작업 기록은 보존했다.

검증 CLI 격리 테스트 31개, Git 훅 격리 테스트 24개, 안내 문서를 참조하는 83번 회귀 테스트 4개가 통과했다. 훅 설치 상태는 active였다. 역할 설정과 스킬 참조 경로를 검사하고, 공통 지침에서 오프라인 저장 명세와 선행 감상 이탈 보호 명세까지 찾아갈 수 있음을 확인했다. 이번 작업의 검증 범위는 문서와 개발 도구다.

## 감상 작성 중 이탈 보호 (docs/86, 2026-11-20)

상태: **구현·코드 검사 통과, 화면 미확인.** [86](86_review_draft_leave_guard_fixes_spec.md) 전체와 14장 STEP 1→2→3→4를 따랐다. D-1~D-6 변경 없음. 시작 경로와 git 루트 `/Users/youngilkim/SceneNote`, 실제 기준선은 **1,922개 통과**였다. 시작 git 상태·원문/해시는 `/tmp/scenenote-86-start-{status.txt,snapshot.json}`에 기록했다. 시작 때 존재한 docs/84·85·87 및 공유 링크 관련 명세·다른 세션의 검색 변경을 보존했다. `scenenote-verify`와 해당 명령에만 적용한 Node 24를 사용했다. 브라우저·시청 앱·개발 서버·사용자 감상·운영 DB·Edge·secret·배포·의존성·커밋/푸시는 조작하지 않았다.

### 1. STEP 1 실패 출력

새 `src/utils/reviewDraft.test.ts`만 먼저 쓴 뒤 전체 테스트를 실행해 **T-1~T-6이 모두 실패**했다. T-1~T-5는 없는 모듈을 각 테스트 안에서 동적으로 import해 각각 실패했고, T-6은 기존 편집기에 이탈 보호 연결이 없어 실패했다. 아래는 실제 출력의 각 테스트 첫 두 줄이다.

```text
✖ 86 T-1: an untouched draft is not dirty (7.56275ms)
  Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/Users/youngilkim/SceneNote/src/utils/reviewDraft' imported from /Users/youngilkim/SceneNote/src/utils/reviewDraft.test.ts
✖ 86 T-2: every field change makes the draft dirty (1.849125ms)
  Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/Users/youngilkim/SceneNote/src/utils/reviewDraft' imported from /Users/youngilkim/SceneNote/src/utils/reviewDraft.test.ts
✖ 86 T-3: rebasing keeps user edits and refreshes untouched fields (7.355875ms)
  Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/Users/youngilkim/SceneNote/src/utils/reviewDraft' imported from /Users/youngilkim/SceneNote/src/utils/reviewDraft.test.ts
✖ 86 T-4: snapshot uses saved values, then fallbacks (4.396167ms)
  Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/Users/youngilkim/SceneNote/src/utils/reviewDraft' imported from /Users/youngilkim/SceneNote/src/utils/reviewDraft.test.ts
✖ 86 T-5: a saved snapshot stays clean after the server catches up (4.026583ms)
  Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/Users/youngilkim/SceneNote/src/utils/reviewDraft' imported from /Users/youngilkim/SceneNote/src/utils/reviewDraft.test.ts
✖ 86 T-6: the review editor wires the leave guard (4.093292ms)
  AssertionError [ERR_ASSERTION]: Missing usePreventRemove(
```

STEP 1 전체 **1,928개 중 1,922개 통과·6개 실패**, skip 0. 원본 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ymdlq6un/test.log`, 전문 `/tmp/scenenote-86-step1-proof.json`. 예상과 다른 실패는 없었다. 단언을 완화하지 않았다.

### 2. npm test before / after

| 단계 | 전체 | 통과 | 실패 |
|------|------|------|------|
| 실제 시작 기준선 | 1,922 | 1,922 | 0 |
| STEP 1 테스트 우선 | 1,928 | 1,922 | 6(T-1~T-6) |
| STEP 2 순수 함수(해당 파일만) | 6 | 5 | 1(T-6) |
| 최종 전체 | 1,928 | 1,928 | 0 |

기존 테스트 파일·assertion 변경 0, 삭제 테스트 0, 신규 6개, 최종 skip 0. 로그 상위 경로는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/`다. 기준선 `scenenote-verify-clkssoxt/test.log`, STEP 2 `scenenote-verify-ow1xaom7/test.log`, 최종 `scenenote-verify-z1o3y10l/test.log`. `/tmp/scenenote-86-baseline.json`에도 기준선을 남겼다.

### 3. typecheck / lint

최종 전체 테스트 → `npm run typecheck` → `npm run lint`를 순서대로 실행해 모두 **exit 0·오류 0·경고 0**이었다. `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-z1o3y10l/{test.log,typecheck.log,lint.log,summary.json}`. 개발 중 새 T-6의 DOM/Node URL 타입 차이(TS2769)는 `fileURLToPath(new URL(...).href)`로 읽기 경로만 보정했고 검사 대상·단언은 유지했다. `git diff --check` 통과. UI-13.2 토큰·Alert·accessibilityState 검사는 수정 줄 기준 0줄이다.

### 4. 추가 테스트 ID와 이름

모두 `src/utils/reviewDraft.test.ts`에 있다. Node 모듈과 순수 `reviewDraft`만 사용하며 RN·Expo·Supabase 클라이언트를 가져오지 않는다.

| ID | 이름 |
|----|------|
| T-1 | 86 T-1: an untouched draft is not dirty |
| T-2 | 86 T-2: every field change makes the draft dirty |
| T-3 | 86 T-3: rebasing keeps user edits and refreshes untouched fields |
| T-4 | 86 T-4: snapshot uses saved values, then fallbacks |
| T-5 | 86 T-5: a saved snapshot stays clean after the server catches up |
| T-6 | 86 T-6: the review editor wires the leave guard |

T-1은 날짜 객체 참조가 달라도 값이 같으면 변경 없음, T-2는 6필드 각각과 후기 끝 공백, T-3은 편집 보존·늦은 기본값·같은 값 재조회, T-4는 저장값/기본값/빈값 및 기존 파서 동작, T-5는 저장 후 catch-up clean, T-6은 실제 편집기의 guard 연결을 검사한다. E-1~E-9의 순수 판정·소스 연결을 대응하고 실제 플랫폼 동작은 아래 수동 표로 구분했다.

### 5. 편집기 diff 요약

- `src/utils/reviewDraft.ts` 신규: 기존 날짜 타입·빈 날짜·파서를 동작 그대로 옮겼다. 원천 스냅샷, 문자열 원문·날짜 연/월/일 값에 따른 변경 판정, 필드별 rebase를 제공한다.
- `ContentReviewEditor.tsx` **이번 작업 시작 원문 대비 +96/-49줄**: 입력 6개를 draft/baseline으로 합치고 원천 4리뷰값·2날짜·2기본값의 memo 스냅샷을 만들었다. 처음 보이는 기본값도 기준에 포함하므로 열기만 해서는 dirty가 아니다.
- 원천 변경은 편집한 필드를 보존한다. 날짜 저장 훅의 낙관적 props 변경과 실패 rollback이 입력을 지우지 않도록 전체 저장 구간에는 원천 반영을 보류한다. 각 await 성공 직후 리뷰 4필드 또는 날짜 2필드만 draft/baseline에 확정한다.
- 저장 응답보다 query/props 관측이 늦는 경우도 보완했다. 직전 원천과 같은 스냅샷은 건너뛰고, 실제 원천값이 바뀐 필드만 다음 기준에 반영해 저장 성공한 다른 필드를 오래된 원천값으로 덮지 않는다. 사용자 draft는 그 다음 기준과 필드별로 다시 맞춘다.
- PinComposer와 같은 `usePreventRemove`·`confirmDiscard`·leaving/leaveAction·웹 beforeunload 패턴을 쓴다. 저장 전체를 saveLock/submitting으로 보호하고 확인 뒤 ref를 비워 한 번만 dispatch한다. push·탭 전환을 가로채는 별도 코드는 추가하지 않았다.
- 기존 검증 블록, 리뷰→본 시기 저장 인수·순서, 오류 문구, 날짜 기본값 계산·검증 함수, 하위 날짜 입력·스타일 원문은 동일하다. 렌더 구조·문구는 유지하고 draft 연결만 바꿨다. 기존 docs/84의 "한줄 후기"·"소감" 라벨과 named setter 연결도 그대로다. 해당 접근성 가드 및 기존 전체 테스트 assertion을 보존했다.

독립 원문 검토 `/tmp/scenenote-86-review-static-review.json`, 최종 범위 증거 `/tmp/scenenote-86-scope-proof.json`. 문서는 이번 기록 추가와 목차 86행 상태만 수정했다.

추가로 실제 편집기를 메모리에서 bundle하고 navigation·mutation·web 이벤트·React hook을 모의한 저장소 밖 probe **8군이 전부 통과**했다. 미변경 기본값, 늦은 날짜, 취소/확정 한 번 이동, beforeunload 등록/해제, 리뷰 성공+날짜 실패/rollback·저장 중 이탈 차단, 전체 성공 후 catch-up, 리뷰 query 관측 지연, 리뷰만 먼저/날짜 props 나중 반영을 확인했다. 초기 보조 검사에서는 저장 성공한 소감이 구 query에 덮이는 경우(actual 빈 문자열 / expected "늦은 리뷰 응답")를 재현했고 위 원천 반영 보강 뒤 통과했다. `/tmp/scenenote-86-review-hook-probe-summary.json`, 실행기 `/tmp/scenenote-86-review-hook-probe.cjs`, 로그 `/tmp/scenenote-86-review-hook-probe.log`. 이 보조 검사는 저장소 테스트 수에 합산하지 않았고 실제 브라우저·네이티브 QA를 대신하지 않는다.

### 6. M-1~M-4 수동 확인

| ID | 플랫폼 | 결과/미실행 사유 |
|----|--------|------------------|
| M-1 | 웹 1440 | 미실행. 브라우저·시청 화면을 조작하지 않는 사용자 요청을 유지했다. 헤더 뒤로/내 목록/에피소드 왕복/삭제 뒤 확인은 실제 화면 미확인이다. 취소·확정 로직은 위 mock probe 범위다. |
| M-2 | 웹 375 | 미실행. 같은 이유로 실제 새로고침·닫기 경고는 미확인이다. beforeunload 연결만 mock에서 확인했다. |
| M-3 | 웹 1440 | 미실행. 실제 감상 저장을 하지 않았다. 성공 직후 clean과 늦은 원천은 mock에서만 확인했다. |
| M-4 | iOS 세로 | 미실행. 기기·시뮬레이터를 실행하지 않았다. 스와이프 뒤로·네이티브 확인창·키보드는 미확인이다. |

Android 실제 뒤로가기 역시 미실행이다. 웹·앱 수동 검증 완료로 표시하지 않았다.

### 7. D-1~D-6 문제 판단

변경이 필요한 설계 결정은 없었다. 초기 표시값 기준, 필드별 원천 반영, 성공한 부분만 저장 확정, 기존 confirmDiscard/이탈 패턴, 순수 판정, 검증·저장 규칙/화면 보존을 지켰다. 저장 중 원천 보류와 지연된 원천의 필드별 반영은 D-2·D-3을 실제 mutation의 낙관 갱신/관측 순서에서도 지키기 위한 구현이다.

### 8. 사람이 할 후속 작업

테스트용 작품에서 M-1~M-4를 확인한다. 실제 사용자 감상은 바꾸지 않는다. 웹 브라우저 뒤로/헤더·내 목록에서 취소/확정, 변경 없는 이탈·저장 성공 후 이탈, 웹 새로고침 경고, 에피소드 왕복 입력 유지, iOS 스와이프/키보드를 확인하고 Android 뒤로도 별도 확인한다. 서버·DB 변경이나 배포는 필요 없다.

## 애니 검색 제공처 간 중복·방영 단위 구분 (docs/87, 2026-11-20)

- 사용자 무직전생 검색 화면의 2026년 3기가 AniList/TMDB 두 장인 원인을 공개 검색 캐시 SELECT로 확인했다. AniList `178789`는 원제 `無職転生Ⅲ ～異世界行ったら本気だす～`, 2026-07-04, 14화이고 TMDB `94664` 시즌 3은 2026-07-03, 14화다. 기존 문자열 완전 일치가 기본 한국어 제목/III/시즌 3 차이를 놓쳤다. 반면 2027년 AniList `217434`는 3기 파트 2, 2023년 `146065`·2024년 `166873`는 2기의 분할 단위다. TMDB 시즌 2 전체 24화와 같은 카드로 합치지 않는다.
- 새 순수 `searchResultMerge`를 서버 compactResults·앱 페이지 병합·제목/인물 결과 병합이 공유한다. 다른 제공처의 같은 방영 단위만 합치고, 같은 제공처 다른 ID·서로 다른 raw 시즌·특별편·분할 범위·연도/날짜/화수 충돌은 보존한다. 표시 기수는 원제의 명확한 표기에서 복원하며 SEQUEL 체인/저장 시즌은 바꾸지 않는다. 로마자 고유명 X를 10기로 읽지 않고, 모호한 여러 시즌 별칭은 병합 근거로 쓰지 않는다. 등가 그룹 전체에도 ID/시즌 충돌 보호를 적용한다. 같은 TMDB 숫자의 movie/tv는 정확 병합·필터 annotation·UI 키·라이브러리 맵에서 분리했다.
- `equivalent_results`는 검색 표시 메타데이터다. 기존 정확한 시즌/전체 등록이 있는 제공처를 앱 대표로 선택해 상태·행동을 유지하며, 다른 등가 등록의 요청 상태도 정확 namespace/시즌으로 확인한다. 확인된 AniList MOVIE/TMDB Animation 영화의 같은 단위는 대표 변경 후에도 애니/영화 필터를 모두 통과한다. 정상 등록값·DB canonical ID는 변경하지 않는다. 공식 제목·anime_format만 기존 요청에 함께 전달하고 `SEARCH_CACHE_VERSION=ko-v17-anime-release`로 분리했다. 새 외부 조회 경로는 없다.
- 공개 캐시 **888행·461개 검색어·4,142개 결과**(만료된 캐시 포함) 전체를 스냅샷으로 받아 전후 공용 함수를 오프라인 실행했다. 34개 검색어에서 개수가 달랐으며 중복 제거와 기존 오병합 복원을 모두 포함한다. 병합 결과의 등가 그룹 514개에 동일 제공처 다른 identity/명시 시즌 충돌이 없는지 검사했다. 무직전생은 2026년 3기만 2→1, 파트 2·특별편·범위 다른 시즌을 유지했다. 원본 10개를 합친 최종 9개는 1기 전체 23화와 11/12화 분할의 기존 오병합도 복원한 결과다. 증빙 `/tmp/scenenote-search-duplicate-audit-{before,after,summary}.json`. 이는 조회 가능한 캐시 범위의 검사이며 외부 카탈로그 전체 보장은 아니다.
- 테스트를 먼저 추가해 shared 초기 8개 중 5개 실패(`/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-01ei15ky/test.log`), client pagination 신규 2개 실패(`scenenote-verify-fqn2xunj/test.log`, 같은 상위 경로)를 확인했다. 추가 리뷰에서 등가 그룹 경유 충돌·X/모호 별칭·영화 필터·등가 등록 상태·반복 표시 순서·모바일/영문 기수 라벨을 각각 red→green으로 확인했다. 관련 red 로그는 `qydj0isy`, `ggeho8yv`, `c34kqiev`, `h3baewmu`, `4ybclglz`, `_qyuzjb3`, `ei7bci2a`의 `scenenote-verify-*/test.log`다. 기존 assertion을 줄이지 않았으며 최초에는 전체 기준선을 별도 실행하지 않고 기존 관련 150개 통과를 확인했다(`scenenote-verify-lfjwbvl_/test.log`).
- 최종 `scenenote-verify` + 명령 한정 Node 24로 **1922/1922**, typecheck·lint 모두 exit 0. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-dvi2btr9/{test.log,typecheck.log,lint.log,summary.json}`. T-1~T-8은 shared 16개·discovery 영화 필터·기존 normalizer, client pagination/merge/등록/visibility/title/policy 회귀에 대응한다. 순수 shared 2개 strict TypeScript 검사와 search-content/search-person-content 로컬 의존성 esbuild 번들 검사 통과(메모리만, remote/npm external). Deno가 없어 실제 Deno 실행/원격 Edge smoke는 미실행. `search:golden`은 TMDB만 검사하며 추가 외부 호출을 발생시켜 이번에는 실행하지 않았다. diff·문서 링크/14장·변경 UI 토큰/Alert/aria 위반 0줄 검사 통과.
- M-1/M-2 로그인 웹 8081: 일반 `무직전생` 검색에서 2026년 3기 한 장·2027년 3기 파트 2 별도·2023년 실제 2기 표시·기존 3기 등록됨/버튼 비활성 유지 확인. 1440/768/375의 갤러리와 768 목록을 확인했다. 375에서 긴 제목의 끝 기수가 잘리는 것을 발견해 두 카드의 메타 앞에 순수 release label을 보충했고, 3기/3기 파트 2 및 영문 제목의 2기 파트 2가 보인다. 768 가로 overflow 없음. 증빙 `/tmp/scenenote-mushoku-deduplicated-{1440,768,375}.jpg`. 현재 구 운영 서버 응답은 이전에 병합해 버린 1기 전체를 앱에서 되살릴 수 없어 라이브 화면은 8개이며, raw 캐시를 새 서버 코드로 합친 9개와 구분한다.
- M-1 중 실제 시즌 검색어/인물 검색·모든 상태 필터·모두 보기 재조작과 실제 TMDB 시즌 단독 등록/애니 영화 카드의 수동 조합은 미실행(자동 회귀로 확인). 무직전생은 마지막 페이지가 없어 추가 페이지 혼입은 자동 테스트로 확인했다. M-3 iOS/Android 실기기·1.3배 글자는 실행 환경 없이 미확인이다. 스타일/접근성 변경은 없고 메타 텍스트 앞에 라벨만 추가했다. 브라우저 뷰포트·검색어·원래 갤러리 선택을 복원했고 계정의 필터는 변경하지 않았다. 검색으로 최근 검색어/일반 Edge 캐시는 갱신될 수 있으나 등록/삭제 행동은 누르지 않았다.
- 시작 시 8081 listener가 없어 지정 포트로 로컬 서버를 시작했다. 사용자 기록·스키마·RLS·secret·의존성·커밋/푸시·운영 배포는 변경하지 않았다. 운영 사이트 반영에는 **웹 번들 및 search-content 재배포**가 필요하다. 공유 helper를 쓰는 다른 Edge 번들(예: search-person-content)의 동시 반영 여부도 배포 시 확인해야 하며 이번 작업에서는 어떤 Edge도 배포하지 않았다. 정보 부족으로 확증하지 못한 중복 후보와 분할/전체의 실제 범위가 다른 카드는 의도적으로 남긴다.

## 최신 추천 첫 묶음 지연 정정 (docs/85, 2026-11-20)

상태: **구현·코드 검사 통과, 운영 배포 대기·화면 미확인.** [85](85_latest_recommendation_first_batch_latency_fixes_spec.md) 전체와 14장 STEP 0~6을 따랐다. D-1~D-6 변경 없음. 시작 경로와 git 루트는 `/Users/youngilkim/SceneNote`, 실제 기준선은 **1,876개 통과**였다. 시작 git 상태·파일 원문/해시는 `/tmp/scenenote-85-start-{status.txt,snapshot.json}`에 남겼고, 기존 docs/84 미커밋 작업과 사용자가 작성한 docs/85·AGENTS·목차 연결을 보존했다. `scenenote-verify`와 해당 명령에만 적용한 Node 24를 사용했다. 브라우저·시청 앱·개발 서버·사용자 기록·운영 DB·secret·배포·의존성·커밋/푸시는 조작하지 않았다.

### 1. STEP 1 실패 테스트의 실제 출력

구현 소스를 바꾸기 전에 T-1~T-9를 모두 썼다. **T-1·T-4·T-5·T-6·T-8·T-9만 실패**, 보존 T-2·T-3·T-7은 통과했다. 아래는 실제 출력에서 스택과 중복 진단 필드를 생략한 내용이다. 전체 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-g865c5_k/test.log`, 실패 전문 `/tmp/scenenote-85-step1-proof.json`.

```text
✖ 85 T-1: latest first requests use the continuation-size scan budget (11.49425ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    {
  +   keywordLookups: 16,
  +   label: 'first',
  +   maxMonths: 3,
  +   maxRounds: 3,
  +   scanMs: 1000
  -   keywordLookups: 32,
  -   label: 'latest_first',
  -   maxMonths: 6,
  -   maxRounds: 6,
  -   scanMs: 4000
    }
✖ 85 T-4: the handler passes the discovery mode to the scan budget (2.01825ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  + actual - expected

  + 'constbudget=recommendationScanBudget({hasCursor:Boolean(validated.value.cursor)});'
  - 'constbudget=recommendationScanBudget({hasCursor:Boolean(validated.value.cursor),discoveryMode:validated.value.discoveryMode});'
✖ 85 T-5: a latest first request crosses into the previous month within one request (19.722916ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  2 !== 12
✖ 85 T-6: same-work title keys normalize, drop short titles and deduplicate (0.121583ms)
  TypeError [Error]: workMatching.recommendationSameWorkTitleKeys is not a function
✖ 85 T-8: the library index is reused per array reference (0.125167ms)
  TypeError [Error]: visibility.getRecommendationLibraryIndex is not a function
✖ 85 T-9: same-work candidates come only from matching titles (1.009584ms)
  TypeError [Error]: visibility.getRecommendationLibraryIndex is not a function
```

STEP 1은 **1,885개 중 1,879개 통과·6개 실패**였다. T-5의 mixed 비교(2개·scanBudgetReached·hasMore)는 통과한 뒤 최신도 2개라 마지막 단언에서 실패했다. T-6·T-8·T-9는 없는 함수를 각 테스트 안에서 호출해 개별 TypeError로 실패했으며 테스트 모듈 로드 실패로 대체하지 않았다. 테스트를 통과시키려 assertion을 완화하지 않았다.

### 2. npm test before / after

| 단계 | 전체 | 통과 | 실패 |
|------|------|------|------|
| 시작 기준선 | 1,876 | 1,876 | 0 |
| STEP 1 테스트 우선 | 1,885 | 1,879 | 6(T-1·T-4·T-5·T-6·T-8·T-9) |
| 최종 전체 | 1,885 | 1,885 | 0 |

기존 테스트 삭제 0, 기존 assertion 변경 0, 추가 테스트 9개, 최종 skip 0. 모든 로그 경로의 상위 폴더는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/`다.

- 기준선: `scenenote-verify-_nau2bax/test.log`, `/tmp/scenenote-85-baseline.json`.
- STEP 2 예산·핸들러: `scenenote-verify-w7c7g_9k/test.log`에서 해당 두 테스트 파일 전체와 T-1~T-5 통과.
- STEP 3 제목 키: `scenenote-verify-nsuv5rju/test.log`에서 engine 테스트 전체와 T-6 통과.
- STEP 4 색인: `scenenote-verify-c6zb7oke/test.log`에서 visibility 테스트 전체와 T-7~T-9 통과.
- 최종: `scenenote-verify-zk2lei5h/test.log`. SB-1·SB-2, LC 전체(LC-5 포함), V-1·V-2·parity·Y-5, 기존 같은 작품 판정 assertion을 보존한 채 통과했다.

### 3. npm run typecheck / npm run lint

최종 전체 테스트 → typecheck → lint 순서로 실행해 모두 **exit 0·오류 0·경고 0**이었다. `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-zk2lei5h/{typecheck.log,lint.log,summary.json}`. `git diff --check`도 통과했다.

앱 검사에서 제외되는 서버 부분은 변경한 공용 `recommendationTasteFill.ts`·`recommendationEngine.ts`를 기존 TypeScript로 별도 strict 검사했다(`--noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution bundler --allowImportingTsExtensions`), exit 0. 로그 `/tmp/scenenote-85-shared-typecheck.log`. 기존 esbuild로 실제 handler의 로컬 의존성을 메모리에서 bundle해 경고 0으로 통과했다(`/tmp/scenenote-85-handler-bundle.json`, remote/npm import external). Deno 실행 파일이 없어 실제 Deno 검사·Edge 런타임 실행은 미실행이다. 순수 테스트·TypeScript·bundle이 운영 요청 검증을 대신한다고 표시하지 않는다.

### 4. 추가 테스트 ID와 이름

| ID | 이름 | 파일 |
|----|------|------|
| T-1 | 85 T-1: latest first requests use the continuation-size scan budget | `supabase/functions/_shared/recommendationTasteFill.test.ts` |
| T-2 | 85 T-2: latest continuations keep the continuation budget | `supabase/functions/_shared/recommendationTasteFill.test.ts` |
| T-3 | 85 T-3: mixed and unspecified first requests keep the one-second budget | `supabase/functions/_shared/recommendationTasteFill.test.ts` |
| T-4 | 85 T-4: the handler passes the discovery mode to the scan budget | `supabase/functions/personalized-recommendations/latestFirstBudget.test.ts` |
| T-5 | 85 T-5: a latest first request crosses into the previous month within one request | `supabase/functions/personalized-recommendations/latestFirstBudget.test.ts` |
| T-6 | 85 T-6: same-work title keys normalize, drop short titles and deduplicate | `supabase/functions/_shared/recommendationEngine.test.ts` |
| T-7 | 85 T-7: indexed registration matches the full library scan | `src/utils/recommendationVisibility.test.ts` |
| T-8 | 85 T-8: the library index is reused per array reference | `src/utils/recommendationVisibility.test.ts` |
| T-9 | 85 T-9: same-work candidates come only from matching titles | `src/utils/recommendationVisibility.test.ts` |

RN·Expo·Supabase 클라이언트는 import하지 않았다. T-5는 실제 catalog와 budget만 런타임 import하고 handler를 import하지 않는다. T-7은 라이브러리 6개·후보 13개 전부를 기존 fullScan과 비교하고 참 7개/거짓 6개 및 빈 배열을 따로 단언한다. T-9는 무관 제목 2,000개를 후보에서 제외하고 같은 제목 2개만 남기는 것을 확인한다. E-1~E-15는 명세의 테스트 대응 그대로 처리했다.

### 5. 구현 소스 diff 요약

| 파일 | 추가/삭제 줄 | 내용 |
|------|-------------|------|
| `supabase/functions/personalized-recommendations/index.ts` | +1/-1 | budget 호출에 `discoveryMode: validated.value.discoveryMode` 전달 한 줄만 변경 |
| `supabase/functions/_shared/recommendationTasteFill.ts` | +7/-5 | latest 첫 요청만 4,000ms·32·6·6, 진단 `latest_first`. cursor 우선, mixed·모드 생략 first 보존 |
| `supabase/functions/_shared/recommendationEngine.ts` | +12/-9 | 기존 정규화 그대로 제목 키 helper 공유, 같은 작품 판정의 두 Set만 교체 |
| `src/utils/recommendationVisibility.ts` | +43/-11 | 배열 참조별 WeakMap 색인, 비수동 외부 키 Set, 제목별 버킷과 중복 없는 후보, 기존 matcher 최종 판정 |

원문 비교로 handler가 지정 한 줄 교체만 적용한 결과와 같고, `isSameRecommendationWork`의 `if (!intersects...)`부터 판정 끝까지 그대로임을 확인했다. visibility의 나머지 내보내기 함수 본문도 동일하다. catalog 소스·전체 테스트, `app/search.tsx`, 추천 훅·feed·호출 집계·앱 서비스, 화면·문구·시간/횟수 한도는 시작 해시와 같다. 기존 세 테스트 파일은 import 추가와 새 테스트만 있고 기존 assertion 원문은 보존했다. 범위 증거 `/tmp/scenenote-85-scope-proof.json`.

독립 읽기 전용 최종 검토도 D-1~D-6 충돌을 찾지 못했다. 저장소 밖 `/tmp/scenenote-85-index-parity-probe.ts`의 추가 320조합도 기존 전체 훑기와 전부 일치했다(등록 302/미등록 18). 양 제목 동시 일치의 후보 중복 제거와 수동 항목 ID만 같은 경우도 확인했다. 이 보조 측정은 저장소 테스트 수에 합산하지 않았다.

### 6. M-1~M-4 및 로컬 계산 전·후

| ID | 결과/미실행 사유 |
|----|------------------|
| M-1 웹 8081 수정 전 | 미실행. 브라우저·시청 화면을 조작하지 않는 기존 사용자 요청을 유지했다. 로그인된 화면·운영 요청 수와 시각은 측정하지 않았다. |
| M-2 웹 배포 뒤 | **배포 대기.** 서버를 배포하지 않아 `latest_first` 운영 진단·요청 수·첫/12번째 카드 시각·elapsedMs는 미확인이다. |
| M-3 로컬 Node | 실행. 아래 합성 데이터 전·후 측정. |
| M-4 iOS 세로 | 미실행. 네이티브 개발 빌드·기기를 실행하지 않았다. 스크롤 체감과 Metro 요청 수는 미확인이다. |

M-3은 **Node v24.22.2, 라이브러리 671개(각각 다른 제목), 추천 12/24/36개**, 제목이 겹치지 않는 합성 데이터다. 같은 `/tmp/scenenote-85-benchmark.ts`를 수정 전·후에 실행했다. 각 크기 5회 워밍업 뒤 **20회 평균(ms)**이며, 같은 라이브러리 배열 참조를 재사용했다.

| 추천 수 | 명세 2.2-3 수정 전 참고(ms) | 이번 동일 데이터 수정 전(ms) | 이번 수정 후(ms) |
|---------|--------------------------|-----------------------------|------------------|
| 12개 | 21.3 | 13.216 | 0.028 |
| 24개 | 42.5 | 26.182 | 0.052 |
| 36개 | 63.7 | 39.009 | 0.054 |

이번 측정의 최초 36개 호출은 **45.271 → 3.098ms**였다(수정 후는 색인 생성 포함). 명세 수치는 다른 합성 데이터의 참고값이며 이번 전·후 비교는 같은 스크립트의 두 열이다. 제목 불일치 후보가 많은 경우의 앱 로컬 계산 개선이며, 네트워크·휴대폰·실제 계정의 전체 체감 시간을 뜻하지 않는다. 측정 원본 `/tmp/scenenote-85-benchmark-{before,after}.json`.

### 7. 설계 결정 문제 판단

D-1~D-6에서 변경이 필요한 항목은 없었다. 최신 첫 요청만 기존 continuation 크기 예산을 쓰며, 다른 요청 한도·정렬/헤드 검증·같은 작품 결과·화면·문구·응답 필드는 유지했다. 진단 label만 명세대로 추가했다. 실제 첫 응답 12개 근접·호출 감소(U-1), 앱 제한 여유(U-4)는 아직 관측하지 못했다.

### 8. 사람이 해야 할 후속 작업

1. [docs/82](82_search_drama_filter_fixes_spec.md)와 아래 82 실행 기록을 먼저 확인하고 `personalized-recommendations`를 재배포한다. 현재 HEAD에는 82의 공용 드라마 필터 변경도 들어 있어 함께 반영된다. 이번 세션은 배포하지 않았다.
2. 배포 뒤 같은 계정·필터로 M-2를 확인한다. `scan_budget: latest_first`, count·요청 수, total_ms·catalog_ms·keyword_lookups_used·cache_hits/cache_reads, 첫/12번째 카드 시각과 elapsedMs를 남긴다. 14초에 가까우면 D-2 한도를 바꾸지 말고 보고한다.
3. catalog_ms가 계속 4초 가까이 남고 키워드 조회가 많으면 U-3에 따라 헤드 검증 방식의 별도 후속 명세 여부를 판단한다. 이번에는 병렬화하지 않았다.
4. iOS 개발 빌드에서 M-4를 확인한다. DB 변경은 필요 없다.

## 버튼 역할·후기 입력칸 이름 정정 (docs/84, 2026-11-20)

상태: **구현·코드 검사 통과, 화면 미확인.** [84](84_button_role_and_review_input_label_fixes_spec.md) 전체와 14장 STEP 1→2→3→4를 따랐다. D-1~D-4 변경 없음. 시작 경로와 git 루트는 `/Users/youngilkim/SceneNote`였고, 기존 변경은 `AGENTS.md`·`docs/README.md` 수정과 미추적 docs/84뿐이었다. `/tmp/scenenote-84-start-status.txt`·`/tmp/scenenote-84-start-snapshot.json`에 상태와 원문·해시를 기록했다. 기존 변경을 보존했고, Node 24를 해당 명령에만 적용한 `scenenote-verify`로 검사했다. 브라우저·시청 앱·서버·사용자 기록·DB·Edge·secret·의존성·커밋/푸시는 조작하지 않았다.

### 1. STEP 1 실제 실패 출력(T-1~T-5)

새 `scripts/a11yRoleLabelGuard.test.ts`만 먼저 작성한 뒤 실행했다. **T-1~T-5만 실패**했고 T-6은 통과했다. 아래는 실제 출력에서 스택·시간·중복 actual 필드를 생략한 내용이다. 전체 로그는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-1roisgx3/test.log`, 실패 전문은 `/tmp/scenenote-84-step1-proof.json`에 있다.

```text
✖ 84 T-1: every pressable has a role or is hidden from accessibility
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  + [
  +   'app/people/[id].tsx:761',
  +   'src/components/content/EpisodeProgressCard.tsx:326',
  +   'src/components/content/EpisodeProgressCard.tsx:330',
  +   'src/components/content/EpisodeProgressCard.tsx:334',
  +   'src/components/content/PersonalizedRecommendationListItem.tsx:45',
  +   'src/components/content/PersonalizedRecommendationListItem.tsx:87',
  +   'src/components/content/PersonalizedRecommendationListItem.tsx:88',
  +   'src/components/content/PersonalizedRecommendationListItem.tsx:101',
  +   'src/components/content/RecommendationExclusionSheet.tsx:76',
  +   'src/components/content/SimilarContentQuickViewModal.tsx:19',
  +   'src/components/content/ThemeReductionSheet.tsx:38',
  +   'src/components/library/LibraryFilterBottomSheet.tsx:80',
  +   'src/components/library/LibraryFilterBottomSheet.tsx:92'
  + ]
  - []
✖ 84 T-2: episode progress quick buttons keep their handlers
  AssertionError [ERR_ASSERTION]: onPress={() => changeDraft(0)}
✖ 84 T-3: personalized recommendation actions keep their labels
  AssertionError [ERR_ASSERTION]: accessibilityLabel={`${result.title_primary} 관심 없음`}
✖ 84 T-4: every text input has an accessible name
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  + [
  +   'src/components/content/ContentReviewEditor.tsx:158',
  +   'src/components/content/ContentReviewEditor.tsx:171'
  + ]
  - []
✖ 84 T-5: review inputs are named after their visible headings
  AssertionError [ERR_ASSERTION]: 한줄 후기
```

T-1의 13곳과 T-4의 2곳은 명세 1장·2장과 정확히 일치했다. 독립 읽기 전용 검토에서도 같은 결과였다. STEP 2에서 역할만 더했을 때 T-4·T-5만 남아 실패했다. 테스트 단언·가드 범위를 완화하지 않았고 허용 목록도 없다.

### 2. npm test before / STEP 1 / STEP 2 / after

| 단계 | 전체 | 통과 | 실패 |
|------|------|------|------|
| 시작 기준선 | 1,870 | 1,870 | 0 |
| STEP 1 테스트 추가 | 1,876 | 1,871 | 5(T-1~T-5) |
| STEP 2 역할 13곳 추가 | 1,876 | 1,874 | 2(T-4·T-5) |
| STEP 3 이름 2곳 추가 후 최종 | 1,876 | 1,876 | 0 |

로그 경로는 모두 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/` 아래다. 기준선 `scenenote-verify-_dtrb4ca/test.log`, STEP 1 `scenenote-verify-1roisgx3/test.log`, STEP 2 `scenenote-verify-d1o4cl85/test.log`, 최종 `scenenote-verify-_5iwmfh2/test.log`. 새 테스트 6개, 기존 테스트 파일·단언 변경 0, 삭제 테스트 0, 최종 skip 0이다. 기준선·중간 증거는 `/tmp/scenenote-84-{baseline,step1-proof,step2-proof}.json`에 있다.

### 3. npm run typecheck / npm run lint

최종 전체 테스트 다음에 순서대로 실행해 모두 **exit 0·오류 0·경고 0**이었다. `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-_5iwmfh2/{typecheck.log,lint.log,summary.json}`. `git diff --check`도 통과했다. UI-13.2의 토큰·Alert·accessibilityState 검사는 이번 변경 줄 기준 위반 0줄이다. 기존 한 줄 파일의 스타일을 다시 정리하지 않았다.

### 4. 추가 테스트 ID와 이름

모두 `scripts/a11yRoleLabelGuard.test.ts`에 있다. 지정된 Node 모듈과 순수 `findJsxOpeningTags`만 import하며 RN·Expo·Supabase 런타임을 가져오지 않는다.

| ID | 이름 |
|----|------|
| T-1 | 84 T-1: every pressable has a role or is hidden from accessibility |
| T-2 | 84 T-2: episode progress quick buttons keep their handlers |
| T-3 | 84 T-3: personalized recommendation actions keep their labels |
| T-4 | 84 T-4: every text input has an accessible name |
| T-5 | 84 T-5: review inputs are named after their visible headings |
| T-6 | 84 T-6: guard ignores type arguments and spread inputs |

app·src의 모든 TSX를 정렬해 `ownText`로 검사한다. 버튼은 역할 또는 `accessible={false}`, 입력은 이름 또는 펼침이 있어야 한다. 타입 인자·PasswordInput 펼침·FilterSheet의 기존 접근성 숨김은 명세 규칙 그대로 처리한다. E-1~E-8은 이 검사·핸들러/라벨 보존 검사·아래 원문 비교로 대응했고, 플랫폼 낭독·실제 닫힘은 수동 확인으로 남긴다.

### 5. 소스 파일 diff 요약

| 파일 | 추가/삭제 줄 | 추가 속성 |
|------|-------------|-----------|
| `src/components/content/EpisodeProgressCard.tsx` | +3/-2 | button 역할 3개 |
| `src/components/content/PersonalizedRecommendationListItem.tsx` | +4/-3 | button 역할 4개 |
| `src/components/library/LibraryFilterBottomSheet.tsx` | +2/-1 | button 역할 2개 |
| `src/components/content/RecommendationExclusionSheet.tsx` | +1/-0 | button 역할 1개 |
| `src/components/content/ThemeReductionSheet.tsx` | +1/-0 | button 역할 1개 |
| `src/components/content/SimilarContentQuickViewModal.tsx` | +1/-1 | button 역할 1개 |
| `app/people/[id].tsx` | +1/-0 | button 역할 1개 |
| `src/components/content/ContentReviewEditor.tsx` | +2/-0 | 이름 "한줄 후기"·"소감" |

시작 원문과 비교해 **역할 13속성·입력 이름 2속성을 제외하면 8파일 모두 동일**함을 확인했다. 기존 이름·onPress·disabled·aria-*·ref·스타일·자식·placeholder는 그대로다. `FilterSheet.tsx`·`scripts/a11yAriaStateGuard.ts`·기존 테스트도 시작 해시와 동일하다. 범위 증거 `/tmp/scenenote-84-scope-proof.json`. 문서는 UI-13.2 지정 문장, 현재 기록, 목차 84행 상태만 바꿨다.

### 6. 수동 확인 M-1~M-4

| ID | 플랫폼 | 결과/미실행 사유 |
|----|--------|------------------|
| M-1 | 웹 1440 | 미실행. 브라우저·시청 화면을 조작하지 않는 사용자 요청을 유지했다. 소스 역할·입력 이름만 검사했다. 저장/상태 변경 버튼을 누르지 않았다. |
| M-2 | 웹 1440 | 미실행. 같은 이유로 개인화 추천 목록의 실제 DOM은 확인하지 않았다. |
| M-3 | 웹 375 | 미실행. 같은 이유로 필터 시트의 실제 역할·배경 닫힘은 확인하지 않았다. |
| M-4 | iOS 세로 | 미실행. VoiceOver·시뮬레이터를 실행하지 않았고 버튼·입력 낭독과 배경 탐색 순서는 미확인이다. |

Android 기기 낭독도 미실행이다. 화면·플랫폼 동작 검증 완료로 표시하지 않았다.

### 7. 설계 결정 문제 판단

D-1~D-4 중 변경이 필요한 항목은 없었다. 태그별 역할 한 속성 추가, 보이는 제목과 같은 입력 이름, 허용 목록 없는 저장소 전체 가드, 기존 파서 불변을 모두 지켰다.

### 8. 사람이 해야 할 후속 작업

M-1~M-4에서 DOM 속성·VoiceOver 낭독·배경 탐색 순서와 닫힘을 확인한다. 속성 확인 중 저장·상태 변경 버튼은 누르지 않는다. 앱 Android 낭독도 별도 확인한다. DB 변경·Edge 배포는 필요 없다.

## 쓰지 않는 상태 파일 삭제 (docs/83, 2026-11-19)

상태: **구현·코드 검사 통과, 화면 미확인.** [83](83_unused_state_files_cleanup_spec.md) 전체와 14장 STEP 1→2→3→4를 따랐다. D-1~D-4 변경 없음. 시작 경로 `/Users/youngilkim/SceneNote`의 git 상태·원문은 `/tmp/scenenote-83-start-{status.txt,snapshot.json}`에 기록했고, 실제 테스트 기준선은 **N=1,866**이다. `scenenote-verify`와 명령에만 적용한 Node 24를 사용했다. 기존 docs/74~82 작업을 보존했다. 브라우저·시청 앱·개발 서버·사용자 저장값·DB/Edge/secret·의존성·커밋/푸시는 조작하지 않았다.

### 1. STEP 1 실제 실패 출력(요약)

새 `scripts/unusedStateFilesCleanup.test.ts`만 먼저 작성한 뒤 전체 테스트를 실행했다. **1,870개 중 1,867개 통과·3개 실패**였고 실패는 정확히 T-1/T-2/T-4, 보호 테스트 T-3은 통과했다. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-9vxh5zej/test.log`, 전체 실제 출력 `/tmp/scenenote-83-step1-proof.json`.

```text
✖ 83 T-1: unused state files are removed (2.531209ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
✖ 83 T-2: no source references the removed state files (27.910625ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
✖ 83 T-4: current guidance docs no longer name the removed files (2.828417ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
```

- T-1: 삭제 대상 4파일의 existsSync가 실제 true·기대 false였다.
- T-2: 네 정의 파일 자체에서 경로·내보내기 문자열이 검출돼 실제 참조 목록이 비어 있지 않았다.
- T-4: 현재 안내 docs/08·docs/04·AGENTS에 이전 파일명이 남아 실제 참조 목록이 비어 있지 않았다.

STEP 2에서 네 파일을 지운 뒤 **1,869개 통과·T-4만 실패**했고 typecheck도 통과했다. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-3r10oma5/test.log`, `/tmp/scenenote-83-step2-proof.json`. STEP 3에서 문서 문장만 정리한 뒤 네 테스트가 모두 통과했다. 단언·검사 범위는 완화하지 않았다.

### 2. npm test before N / STEP 1 / STEP 2 / after

| 단계 | 전체 | 통과 | 실패 |
|------|------|------|------|
| 실제 시작 기준선 N | 1,866 | 1,866 | 0 |
| STEP 1 테스트 추가 | 1,870 | 1,867 | 3(T-1·T-2·T-4) |
| STEP 2 4파일 삭제 | 1,870 | 1,869 | 1(T-4) |
| STEP 3 문서 정리 후 최종 | 1,870 | 1,870 | 0 |

기준선 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-4z6_dl27/test.log`; 최종 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ic46csv2/test.log`. 새 테스트 4개, 기존 테스트 파일/단언 변경 0, 삭제된 테스트 0, 최종 skip 0이다. 다른 작업으로 작성 시점의 수와 달라질 수 있어 실제 N을 먼저 기록했고 이번 N은 명세 작성 시점과 같은 1,866이었다.

### 3. typecheck / lint 결과와 보호 범위

- 최종 `npm run typecheck`, `npm run lint` 모두 **exit 0·오류 0·경고 0**. `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ic46csv2/{typecheck.log,lint.log,summary.json}`.
- STEP 2 typecheck도 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-3r10oma5/typecheck.log`에서 통과했다.
- 남길 상태 10파일·package.json/package-lock.json·과거 프롬프트/명세 4문서의 **보호 16파일 SHA-256이 시작 때와 동일**하다. `/tmp/scenenote-83-protected-hashes.json`.
- 삭제는 명세 6.1의 네 파일뿐이다. app/src/scripts에서 신규 guard 자신을 제외한 7문자열 참조가 0개이며, 최초 점검에서는 supabase에서도 사용처가 없었다. 사용 중인 폼·스포일러 atom과 다른 store는 그대로다.
- 독립 읽기 전용 검토에서 문서 3곳 전체가 지정 변경만 적용한 기대 원문과 일치하고 AGENTS의 83번 작업 표 행도 동일함을 확인했다. `git diff --check` 통과. 화면·상태 동작 코드·패키지·서버 코드는 바꾸지 않았다.

### 4. 추가 테스트 ID와 이름

모두 `scripts/unusedStateFilesCleanup.test.ts`에 있다. 순수 Node 모듈만 import하고 RN/Expo/Supabase를 가져오지 않는다.

| ID | 이름 |
|----|------|
| T-1 | 83 T-1: unused state files are removed |
| T-2 | 83 T-2: no source references the removed state files |
| T-3 | 83 T-3: state files in use are kept |
| T-4 | 83 T-4: current guidance docs no longer name the removed files |

T-2는 app/src/scripts의 TS/TSX 전체에서 자기 파일만 제외해 명세의 7문자열을 검사한다. T-3은 atoms 2개+stores 8개의 존재를 보호하고, T-4는 현재 안내 3문서의 4파일명 부재를 검사한다.

### 5. 현재 안내 문서 3곳의 diff

**`docs/08_frontend_architecture.md`**

```diff
--- before/docs/08_frontend_architecture.md
+++ after/docs/08_frontend_architecture.md
@@ -98,8 +98,7 @@
 | 검색·라이브러리·추천 UI | `src/stores/searchUiStore.ts`, `searchHistoryStore.ts`, `libraryUiStore.ts`, `recommendationUiStore.ts` | 서버 응답을 새로운 UI store에 복제하지 않는다. 필터/정렬/검색 기록과 응답 캐시를 구분한다. |
 | 핀 작성 | `src/atoms/pinFormAtom.ts`: `pinFormDraftAtom`; `PinComposer`의 로컬 상태·`createPinSchema` | 현재 PinComposer는 Jotai draft + Zod 검증을 사용한다. 아래 RHF 예제는 이 컴포넌트의 실제 구현이 아니다. |
 | 스포일러 | `src/atoms/spoilerAtom.ts`: `revealedSpoilerPinIdsAtom`; 핀 상세는 `isSpoilerRevealed` 로컬 상태 | 전체 핀/작품 핀/홈과 상세의 초기화 범위가 다르므로 사용자 전환·화면 이탈 시 실제 초기화 코드를 확인한다. |
-| 시청처 캐시 | `src/hooks/useWatchProviders.ts` → TanStack Query; `get-watch-providers` → DB | docs/69의 수동 갱신 캐시다. `watchProvidersAtom.ts`는 이전 미사용 파일이며 서버 상태 저장에 사용하지 않는다. |
-| 정의만 남은 상태 | `src/stores/pinComposerStore.ts`, `episodeSelectionStore.ts`, `src/atoms/tagFilterAtom.ts` | 점검 시 `app/`·`src/` 사용처 검색에서 import를 찾지 못했다. 실제 작성 폼·회차 선택의 상태 원천으로 오인하지 말고, 제거/재사용은 별도 변경으로 검토한다. |
+| 시청처 캐시 | `src/hooks/useWatchProviders.ts` → TanStack Query; `get-watch-providers` → DB | docs/69의 수동 갱신 캐시다. 서버 상태를 Jotai·Zustand에 복제하지 않는다. |

 ### 캐시와 mutation의 현재 동작

```

**`docs/04_architecture.md`**

```diff
--- before/docs/04_architecture.md
+++ after/docs/04_architecture.md
@@ -25,7 +25,7 @@
 | 앱 진입·인증 | `app/_layout.tsx`: `RootLayout`, `AuthRedirect`, `AuthLinkHandler`; `src/providers/AppProviders.tsx`: `AppProviders` | 인증 링크 처리 `src/utils/authLinks.ts`, 세션 초기화, 비밀번호 재설정·공유 경로의 리다이렉트 예외 |
 | 화면·공통 UI | `app/`, `src/components/`; 실제 검색 본체는 `app/search.tsx`: `SearchScreen`; 공통 Stack 헤더는 `src/components/common/ScreenHeader.tsx` | `(tabs)` 화면, 상세/핀 라우트, 공통 디자인 값 `src/constants/theme.ts`, 본문 폭 `src/utils/homeLayout.ts`·`src/constants/layout.ts` |
 | 서버 상태·요청 | `src/hooks/` → `src/services/` → `src/lib/supabase.ts`; `src/lib/query.ts`: `queryClient`, `queryKeys` | 캐시 키와 mutation 후 갱신, 사용자 전환 시 캐시 정리, 서버 응답 타입 `src/types/` |
-| UI·폼 상태 | `src/stores/`의 Zustand와 `src/atoms/`의 Jotai를 함께 사용 | 실제 사용처는 08 현황 표 참조. `watchProvidersAtom`은 이전 미사용 파일이며 현재 보러가기는 TanStack Query와 DB 저장 경로다(docs/69). |
+| UI·폼 상태 | `src/stores/`의 Zustand와 `src/atoms/`의 Jotai를 함께 사용 | 실제 사용처는 08 현황 표 참조. 보러가기는 TanStack Query와 DB 저장 경로다(docs/69). |
 | 외부 콘텐츠 호출 | `supabase/functions/*/index.ts`; `_shared/externalContent.ts`; `search-content/adapters/` | `search-content/adapters/types.ts`, `_shared/types.ts`, 클라이언트 `src/types/content.ts` 및 응답 변환 서비스 |
 | DB·권한 | `supabase/migrations/`의 순서별 SQL, `src/types/database.ts` | 후속 migration까지 읽어 최종 제약 확인. 로컬 파일 존재만으로 원격 적용을 단정하지 않는다. |

```

**`AGENTS.md`**

```diff
--- before/AGENTS.md
+++ after/AGENTS.md
@@ -159,7 +159,7 @@

 - TypeScript 타입을 명확히 작성한다.
 - 서버 데이터는 TanStack Query, UI 상태는 Zustand로 관리한다.
-- 기존 Jotai 기반 폼·스포일러 상태는 관련 작업 없이 이관하지 않는다. `watchProvidersAtom`은 이전 구현의 미사용 파일이며, 보러가기 서버 응답은 docs/69의 TanStack Query·DB 저장 경로를 쓴다. Jotai로 새 서버 캐시를 만들지 않는다.
+- 기존 Jotai 기반 폼·스포일러 상태는 관련 작업 없이 이관하지 않는다. 보러가기 서버 응답은 docs/69의 TanStack Query·DB 저장 경로를 쓴다. Jotai로 새 서버 캐시를 만들지 않는다.
 - 기존 구조·명명·UI 동작을 우선하고 무관한 리팩터링이나 중복 유틸을 섞지 않는다. 오류를 숨기는 임시 우회로 완료 처리하지 않는다.
 - 불확실한 외부 API 동작은 TODO와 문서에 남긴다.
 - 큰 리팩터링보다 설계 문서에 맞는 작은 구현 단위를 선호한다.
```

AGENTS의 83 작업 표 행이나 다른 규칙은 고치지 않았다. docs/08의 지정 표 두 줄 외 과거 예제 본문도 그대로다.

삭제 파일은 다음 네 개다. 원문은 시작 snapshot에 보존했다.

- `src/stores/pinComposerStore.ts`
- `src/stores/episodeSelectionStore.ts`
- `src/atoms/watchProvidersAtom.ts`
- `src/atoms/tagFilterAtom.ts`

`docs/codex_prompt.md`, `docs/codex_implementation_prompt.md`, `docs/cursor_verification_prompt.md`, `docs/11_screen_implementation_spec.md`는 전혀 변경하지 않았다. docs/README 83번 상태는 **구현, 화면 미확인**으로 갱신했다.

### 6. 수동 확인 M-1·M-2

| ID | 플랫폼 | 결과·미실행 사유 |
|----|--------|------------------|
| M-1 | 웹 8081 | **미실행.** 브라우저·로그인 세션·개발 서버를 조작하지 않았다. 사용처 부재와 전체 테스트/타입 검사는 확인했지만 실제 홈·핀·상세/회차 선택·핀 작성의 열림 및 콘솔 오류는 미확인이다. 저장 버튼이나 사용자 기록은 건드리지 않았다. |
| M-2 | iOS 세로 | **미실행.** 기기·시뮬레이터를 실행하지 않았다. 같은 화면이 실제로 열리는지는 미확인이다. |

Android 실제 화면 확인도 미실행이다. `EXTENDED_FEATURES_ENABLED`를 포함한 기존 기능 플래그와 상태 저장값을 바꾸지 않았으며 사용자 시청 환경을 보존했다.

### 7. D-1~D-4 문제 여부

**변경 필요사항·충돌 없음.** D-1의 삭제 4파일 한정·남길 10상태/패키지 불변, D-2의 문서 지정 문장만 정리, D-3의 과거 프롬프트/명세 불변, D-4의 순수 fs 검사를 준수했다. 변경은 명세의 10파일뿐이다(삭제 4개·새 테스트 1개·문서 5개). Jotai↔Zustand 이관이나 전수 export 정리는 하지 않았다.

### 8. 사람이 할 후속 작업

웹 8081과 iOS에서 M-1/M-2의 홈·핀 목록·작품 상세(회차 선택)·핀 작성 화면을 열고 콘솔 오류를 확인한다. **저장 버튼은 누르지 않는다.** 서버가 이미 실행 중이면 재사용하고 예전 번들이 의심될 때만 8081에서 재시작한다. 이번에는 서버를 조작하지 않았다. DB migration·배포는 필요 없고 실행하지 않았으며 커밋·푸시도 하지 않았다.


## 검색·추천 한국 드라마 필터 혼입 정정 (docs/82, 2026-11-19)

- 검색의 한국 드라마 조건은 유형 `drama` + 국가 `KR`이며, 공용 `discoveryMediaType`이 예능을 TV 드라마로 보고 국가 OR가 한일 공동 제작을 양쪽에 허용하던 것이 원인이다. 일반 검색은 TMDB 원어를 버리고 추천 장르 매핑은 News·Reality·Talk를 버렸다. 공통 `discoveryFilters`에서 명시 비드라마 TV를 드라마 유형/장르 가지에서 제외하고, 드라마 문맥에서 한일 중 한쪽만 선택하면 원어(없으면 가나 원제)와 기존 국가 증거를 교집합한다. 국가를 새로 만들지 않는다. 영화·애니·국가만 조건·KR/JP 동시 선택·다른 장르 OR는 보존했다. 새 `dramaClassification`의 장르/원제 helper를 81에서도 재사용하며 81의 결과는 유지했다.
- T-1~T-3은 `discoveryFilters.test.ts`의 신규 6개 테스트, T-4는 `searchResultVisibility.test.ts`의 신규 3개, T-5는 TMDB 원어 전달/추천 장르 맵 각각 1개, T-6은 81의 라이브러리/통계 전체 사례로 대응했다. 총 신규 11개이며 기존 assertion을 줄이지 않았다. 초기 소유 테스트 37개 중 32 통과·5 실패(분류·지역·앱 방어): `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-uk3s15zr/test.log`. 전달/매핑 2개도 구현 전 실패: 같은 임시 상위 폴더의 `scenenote-verify-xfmrh446/test.log`. 첫 구현에서 기존 TMDB 복수 국가 OR 1개가 실패해 기존 assertion을 유지하고 KR/JP 동시선택 보호를 구현했다. 관련 115/115 통과(`scenenote-verify-c5orvzee/test.log`), 추가 동시선택 assertion까지 소유 37/37 통과(`scenenote-verify-e2t3kv9h/test.log`).
- `scenenote-verify` + 명령 한정 Node 24로 전체 **1866/1866**, typecheck·lint 모두 exit 0. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-f90rwffs/{test.log,typecheck.log,lint.log,summary.json}`. 순수 공유 모듈 3개(`dramaClassification`·`discoveryFilters`·`recommendationProviderFilters`)의 strict TypeScript 검사 통과. 설치된 esbuild로 `search-content/index.ts`·`personalized-recommendations/index.ts`의 로컬 의존성 bundle을 메모리에서 검사해 모두 통과(원격/npm import는 external). Deno가 없어 실제 Deno 검사·Edge 실행은 미실행이며 앱 타입 검사/번들 검사가 이를 대신한다고 보지 않는다. diff 공백 검사 통과.
- M-1 실제 로그인 웹 8081에서 유형 드라마+한국의 가스인간 3개 숨김/카드 없음, 일본 단독 조건의 가스인간 표시, 한국 조건의 나 혼자 산다 1개 숨김을 확인했다. 각각 모두 보기로 원래 카드를 확인한 뒤 필터를 재적용했다. 정상 한국 드라마 도깨비(2016, 공유·김고은)는 유지됐다. 유형 전체+장르 드라마+한국에서도 로맨틱 어나니머스(코미디·드라마)가 숨겨지는 것을 확인했다. 증빙 `/tmp/scenenote-search-kr-drama-fixed.jpg`, `/tmp/scenenote-search-variety-filter-fixed.jpg`. 기존 8081 서버를 재사용했다.
- M-2 빈 검색어 추천을 유형 드라마+장르 드라마+한국에서 열어 최종 표시 수 **12개**, 실제 카드 12개 일치와 유일무이 로맨스·너에게 다이브·날아올라라 나비·공감세포 등 표시를 확인했다. 예능·일본 드라마 카드 혼입은 관찰되지 않았다. 증빙 `/tmp/scenenote-search-drama-recommendations-fixed.jpg`. 구응답에서 제거된 후보를 보충 목표에 세지 않는 경로는 `recommendationVisibility`·추천 훅의 공통 필터 사용처 및 기존 전체 자동 테스트로 확인했으며, 운영 서버에 인위적인 혼입 후보를 주입하지는 않았다. 검증 뒤 필터는 원래의 모든 유형·모든 장르·일본+한국·내 목록 전체·전체 연도·최신순으로 복원했고 검색어를 비웠다. 검색 실행으로 최근 검색어는 갱신됐으며 라이브러리/좋아하는 인물 등록 버튼은 누르지 않았다.
- UI 스타일·접근성·Alert 변경은 0줄이다. M-3의 375/768/1440별 수동 조작 전체와 M-4 iOS/Android 실기기는 실행하지 않았다(로컬 웹 데스크톱에서 로직 확인, 네이티브 실행 환경 없음). 영화·애니·국가만·복수 장르/국가의 보호는 자동 테스트로 확인했다. 공개 메타데이터가 모호하거나 잘못된 모든 작품의 분류를 보장하지 않는다.
- 앱 공통 판정은 구응답에도 적용된다. 서버 후보 수집·원어/장르 전달 소스를 운영에 반영하려면 별도 `search-content`·`personalized-recommendations` 배포가 필요하다. 이번 작업에서 운영 배포·DB·마이그레이션·개인 기록·secret·의존성·커밋/푸시는 변경하지 않았다. 구 서버/영속 캐시에 비드라마 근거 자체가 없으면 앱이 복원할 수 없다는 한계가 있다.

## 라이브러리 한국 드라마 필터 혼입 정정 (docs/81, 2026-11-19)

- 사용자 신고와 실제 8081에서 `한국 드라마 + 완료` 303개에 가스인간이 포함됨을 재현했다. 공개 콘텐츠 메타데이터 SELECT에서 `가스인간/ガス人間`, `로맨틱 어나니머스/匿名の恋人たち`, `K-연하남 주의보/韓ドラみたいな彼と私`가 `kdrama`로 저장되고, 나 혼자 산다 등 예능도 Reality·Talk인데 `kdrama`임을 확인했다. 원인은 국가 KR 우선의 서버 분류와 저장 유형을 그대로 믿던 앱 분류다. 국가·원어 필드는 현재 라이브러리 데이터에 없고 기존 콘텐츠 빠른 등록 경로도 과거 유형을 유지한다.
- `src/utils/libraryFilters.ts`의 공용 `libraryContentCategory`만 보정했다. 영화·애니 보존 → 명시 비드라마 장르의 TV는 기타 → TMDB kdrama의 일본어 원제(실제 가나, 한글 없음)는 일본 드라마 → 기존 유형/해외 드라마 규칙 순서다. 이 분류를 쓰는 카드 라벨·프로필 통계도 함께 일치한다. 원제·출처 누락/모호함·한글 포함/한자만·수동 항목은 기존 지역 유형을 보존하고 번역 제목이나 출연자 이름으로 국적을 추측하지 않는다. 전체 목록·시청 기록은 유지한다. 국가 provenance를 추가하는 작업은 이 범위 밖이며 원제 기반 규칙은 한일 합작을 일본 드라마로 표시할 수 있다.
- 기존 테스트를 유지하고 `libraryFilters.test.ts`·`profileStats.test.ts`에 신규 6개 추가. 초기 회귀 5개 추가 시 관련 28개 중 25 통과·3 실패(일본 원제/비드라마/통계), 수정 후 결합 필터 회귀 포함 29/29 통과. 상태·검색 공백·장르 OR·평점·연도 조합도 확인했다. red 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ctq582vg/test.log`; green `scenenote-verify-qeb6fhok/test.log`(같은 임시 상위 경로).
- `scenenote-verify`와 명령 한정 Node 24로 전체 **1855/1855**, typecheck·lint 통과(exit 0). 최종 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-n42kg7cq/{test.log,typecheck.log,lint.log,summary.json}`. diff 공백 검사 통과. 공유 함수 사용처(라이브러리 필터·목록/갤러리 라벨·프로필 통계)를 검색하고 자동 회귀로 검사했다.
- 실제 로그인 웹: 가스인간 검색 후 한국 드라마에서 빈 결과, 일본 드라마에서 `일본 드라마` 카드/완료 상태 유지 확인. 나 혼자 산다도 한국에서 빈 결과, 기타에서 `기타`·리얼리티 카드 유지 확인. 검색어를 비우고 원래 한국 드라마+완료+갤러리로 복원했으며 결과 267개. 증빙 `/tmp/scenenote-library-jdrama-fixed.jpg`, `/tmp/scenenote-library-variety-fixed.jpg`. 기존 8081 listener가 없어 지정 명령으로 같은 포트 서버를 시작했다. 사용자 감상 기록·DB·Edge 배포·secret·의존성·커밋/푸시 변경 없음.
- 이번 변경은 순수 분류 로직이며 화면 스타일/접근성 속성은 수정하지 않았다. 수동 웹 확인은 데스크톱이며 iOS/Android 실기기·큰 글자·폭별 UI 재검증·실제 프로필 패널 수동 확인은 실행하지 않았다. 로맨틱 어나니머스·K-연하남 주의보는 저장 메타데이터와 자동 회귀로 확인했고 실제 해당 카드 수동 확인은 별도로 남는다. 문서81의 수동 표에 대응한다.

## 인기 추천 잔여 코드 삭제·제외 해제 버튼 이름 (docs/80, 2026-11-19)

상태: **구현·웹 화면 확인(2026-11-19, Claude), iOS 미확인.** [80](80_popular_recommendation_leftovers_and_exclusion_label_spec.md) 전체와 14장 STEP 1→2→3→4를 따랐다. D-1~D-5 변경 없음. 기존 미커밋 작업을 명세의 삭제 대상 외 보존했다. 시작 git 상태·원문은 `/tmp/scenenote-80-start-{status.txt,snapshot.json}`, 보호할 서버 파일은 `/tmp/scenenote-80-server-hashes.json`에 기록했다. `scenenote-verify`와 명령에만 적용한 Node 24로 검증했다. 브라우저·시청 앱·개발 서버·계정 저장값·DB/Edge/secret·의존성·커밋/푸시는 조작하지 않았다. smoke 스크립트는 실행하지 않았다.

### 웹 실제 화면 확인 (2026-11-19, Claude)

- 코드 검사: `npm test` 1,855개 통과(docs/80 목표 1,849개 + 같은 날 docs/81의 6개), `typecheck`·`lint` 통과. 지운 3개 파일 없음, `app`·`src`·`scripts`의 남은 참조는 80 가드 테스트 자신뿐, `supabase/functions/` diff 0줄, 새 타입 파일은 `import type`만 가진다.
- 이미 떠 있던 8081 서버(Codex가 시작)를 그대로 썼다. `EXTENDED_FEATURES_ENABLED`를 잠시 `true`로 바꿔 확인했고 확인 후 `false`로 되돌렸다. 검증용 항목 2개를 `localStorage`에 넣었다가 지웠다(원래 값은 비어 있었다).

| ID | 결과 |
|----|------|
| M-1 | ✓ 해제 버튼 `aria-label`이 "검증용 작품 B 제외 해제"·"검증용 작품 A 제외 해제"로 서로 다르다. "전체 해제"는 `aria-label` 없이 글자 그대로 |
| M-2 | ✓ A의 해제를 누르면 "1개", 저장 keys `["test:v80b"]`. 홈·검색·프로필이 정상으로 열리고 콘솔 오류 0건 |
| M-3 | 미실행(iOS) |

### 1. STEP 1 실제 실패 출력(요약)

새 테스트 8개만 먼저 썼다. **1,853개 중 1,847개 통과·6개 실패**이며 실패는 정확히 T-1~T-5·T-7이었다. 보호 테스트 T-6·T-8은 통과했다. 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-58ypfzgu/test.log`, 전체 실패 출력 `/tmp/scenenote-80-step1-proof.json`.

실제 실패 이름과 오류 첫 줄:

```text
✖ 80 T-1: unused client popular recommendation files are removed (3.874292ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
✖ 80 T-2: no source references the removed client popular code (46.213833ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
✖ 80 T-3: popular recommendation types live in a type-only module (0.231125ms)
  AssertionError [ERR_ASSERTION]: Popular recommendation type module must exist
✖ 80 T-4: the smoke script imports the response type from the types module (6.279959ms)
  AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value:
✖ 80 T-5: the unused popular query key is removed (0.28725ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
✖ 80 T-7: each exclusion remove button names the title (9.617625ms)
  AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value:
```

- T-1: 삭제 대상 3파일이 존재해 실제 true·기대 false.
- T-2: 기존 guard의 services 문자열, smoke 타입 import와 서비스 내부 실행 코드 참조가 남아 실제 목록이 비어 있지 않음.
- T-3: 새 타입 모듈이 아직 없으므로 존재 assertion 실패.
- T-4: smoke가 여전히 services 경로를 가져오므로 새 types import assertion 실패.
- T-5: query 파일에 기존 `"popular"`가 있으므로 실제 true·기대 false.
- T-7: 대상 버튼은 정확히 1개지만 지정 accessibilityLabel이 아직 없어 assertion 실패.

STEP 2에서는 타입/참조를 옮기고 3파일·쿼리 키를 지운 뒤 **1,848개 통과·T-7만 실패**, typecheck도 통과했다. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-7k9laqtg/test.log`, `/tmp/scenenote-80-step2-proof.json`. STEP 3에서 라벨 한 줄을 더한 뒤 8개가 모두 통과했다. 단언 완화는 없었다.

### 2. npm test before / STEP 1 / STEP 2 / after

| 단계 | 전체 | 통과 | 실패 |
|------|------|------|------|
| 실제 시작 기준선 | 1,845 | 1,845 | 0 |
| STEP 1 테스트 추가 | 1,853 | 1,847 | 6 |
| STEP 2 클라이언트 정리 | 1,849 | 1,848 | 1(T-7) |
| STEP 3 수정 후 최종 | 1,849 | 1,849 | 0 |

시작 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-6wxfkshf/test.log`; 최종 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ycy7e6yf/test.log`. 최종 skip 0. 새 테스트는 8개이며 삭제한 기존 테스트는 `src/utils/popularRanking.test.ts`의 아래 4개뿐이다. 랭킹 구현은 서버 복사본과 byte-identical이었고, 같은 4개 테스트가 서버 파일에서 계속 실행된다(테스트 파일은 import의 .ts 확장자와 describe 이름만 다름).

- `keeps last month's most popular work above this month's weakest work`
- `boosts a recent release above an older work with the same popularity`
- `keeps December releases eligible across the January boundary`
- `allows year-only rows when their year overlaps the rolling window`

기존 테스트의 나머지 변경은 docs/80 D-3이 명시한 78 T-4의 타입 경로 문자열 한 곳뿐이다.

### 3. typecheck / lint 결과와 서버 보존

- 최종 `npm run typecheck`, `npm run lint` 모두 **exit 0·오류 0·경고 0**. `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ycy7e6yf/{typecheck.log,lint.log,summary.json}`. STEP 2 typecheck도 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-7k9laqtg/typecheck.log`에서 통과했다.
- `supabase/functions/` 전체 **108파일의 경로 집합과 SHA-256이 시작 때와 동일**하다. 추가·삭제·수정 0이며 해당 경로 git diff도 0줄이다. 서버 함수와 서버 랭킹/테스트는 그대로다.
- 새 타입 파일은 원래 타입 선언 3개를 글자 그대로 옮겼고 `import type { SearchResult } from "./content";` 외 import나 실행 코드가 없다. `/tmp/scenenote-80-type-contract.txt`, `-preservation-proof.json`.
- UI-13.2 이번 변경 줄의 토큰·Alert 위반 0줄. 화면은 라벨 한 줄만 추가돼 역할·클릭·스타일·보이는 글자·전체 해제 버튼은 원문 그대로다. `git diff --check` 통과.
- 추가 독립 읽기 전용 검토에서도 타입 원문·지정 수정·서버 파일 보존을 확인했다. 웹 빌드·원격 smoke·배포·DB 명령은 실행하지 않았다.

### 4. 추가 테스트 ID와 이름

모두 순수 Node 모듈을 쓰고, 화면 검사는 기존 findJsxOpeningTags 함수로 ownText만 읽는다. 테스트에서 RN·Supabase·TSX를 import하지 않는다.

| ID | 이름 | 파일 |
|----|------|------|
| T-1 | 80 T-1: unused client popular recommendation files are removed | `scripts/popularRecommendationsCleanup.test.ts` |
| T-2 | 80 T-2: no source references the removed client popular code | `scripts/popularRecommendationsCleanup.test.ts` |
| T-3 | 80 T-3: popular recommendation types live in a type-only module | `scripts/popularRecommendationsCleanup.test.ts` |
| T-4 | 80 T-4: the smoke script imports the response type from the types module | `scripts/popularRecommendationsCleanup.test.ts` |
| T-5 | 80 T-5: the unused popular query key is removed | `scripts/popularRecommendationsCleanup.test.ts` |
| T-6 | 80 T-6: server popular recommendation code is kept | `scripts/popularRecommendationsCleanup.test.ts` |
| T-7 | 80 T-7: each exclusion remove button names the title | `scripts/excludedRecommendationsA11y.test.ts` |
| T-8 | 80 T-8: exclusion remove button keeps role and handler | `scripts/excludedRecommendationsA11y.test.ts` |

T-2는 app/src/scripts의 모든 TS/TSX를 검사하되 자기 파일만 제외한다. T-6은 서버 보호 검사다. T-7/T-8의 대상 태그는 removeExclusion(item.key)를 포함하는 Pressable 정확히 1개다.

### 5. 지정된 4파일의 diff / 삭제·타입 이동

**`src/lib/query.ts`**

```diff
--- before/src/lib/query.ts
+++ after/src/lib/query.ts
@@ -29,7 +29,6 @@
       ["search", "similar", "similarity-snapshot-v2", userId, librarySignature, anchorKey, focus, mediaType, sort, filters] as const
   },
   recommendations: {
-    popular: (userId: string) => ["recommendations", userId, "popular", "ko-title-v2"] as const,
     personalized: (userId: string, mediaType: MediaTypeFilter, exclusionSignature = "[[],[]]", discoverySignature = "[[],[],[]]") =>
       [
         ...createRecommendationFeedKey(userId, mediaType, exclusionSignature, discoverySignature),
```

**`scripts/smoke-edge-functions.ts`**

```diff
--- before/scripts/smoke-edge-functions.ts
+++ after/scripts/smoke-edge-functions.ts
@@ -6,7 +6,7 @@
 import { createClient, type SupabaseClient } from "@supabase/supabase-js";

 import type { SearchContentResponse } from "../src/types/content";
-import type { PopularRecommendationsResponse } from "../src/services/popularRecommendations";
+import type { PopularRecommendationsResponse } from "../src/types/popularRecommendations";
 import type { Database } from "../src/types/database";

 loadEnvFile(".env");
```

**`scripts/alertUsageGuard.test.ts`**

```diff
--- before/scripts/alertUsageGuard.test.ts
+++ after/scripts/alertUsageGuard.test.ts
@@ -58,5 +58,5 @@
       return /PopularRecommendationSection|usePopularRecommendations/.test(source) ? [file] : [];
     });
   assert.deepEqual(references, []);
-  assert.ok(readFileSync(join(root, "scripts/smoke-edge-functions.ts"), "utf8").includes("services/popularRecommendations"));
+  assert.ok(readFileSync(join(root, "scripts/smoke-edge-functions.ts"), "utf8").includes("types/popularRecommendations"));
 });
```

**`app/settings/excluded-recommendations.tsx`**

```diff
--- before/app/settings/excluded-recommendations.tsx
+++ after/app/settings/excluded-recommendations.tsx
@@ -64,6 +64,7 @@
                 </Text>
               </View>
               <Pressable
+                accessibilityLabel={`${item.title} 제외 해제`}
                 accessibilityRole="button"
                 onPress={() => removeExclusion(item.key)}
                 style={styles.removeButton}
```

- 새 파일: `src/types/popularRecommendations.ts`. RecommendationCategory·PopularRecommendation·PopularRecommendationsResponse의 필드는 변경하지 않았다.
- 삭제: `src/services/popularRecommendations.ts`, `src/utils/popularRanking.ts`, `src/utils/popularRanking.test.ts`. 삭제 전 원문은 시작 snapshot에 보존했다.
- **docs/78 D-7(서비스 보존)은 docs/80이 대체한다.** 과거 명세 본문은 고치지 않았다. 78 T-4의 이름·다른 단언·허용 목록은 그대로다.
- smoke의 popular-recommendations 호출과 다른 점검 코드는 그대로다. 기존 캐시 저장값을 지우는 코드도 추가하지 않았다.
- docs/README의 80번 상태는 **구현, 화면 미확인**으로 갱신했다. 이번 범위는 명세의 12파일(삭제 3개 포함)뿐이다.

### 6. 수동 확인 M-1~M-3 / 기능 플래그

| ID | 플랫폼 | 결과·미실행 사유 |
|----|--------|------------------|
| M-1 | 웹 8081 | **미실행.** 브라우저·실제 저장값을 조작하지 않았다. 소스상 라벨 형식과 전체 해제 원문은 확인했지만 실제 aria-label 속성과 화면 낭독은 미확인이다. |
| M-2 | 웹 8081 | **미실행.** 실제 항목 삭제·화면 탐색·콘솔 확인을 실행하지 않았다. onPress와 화면 원형 보존, 전체 테스트/타입 검사는 통과했지만 실제 탐색은 미확인이다. |
| M-3 | iOS 세로 | **미실행.** 기기·시뮬레이터·VoiceOver를 실행하지 않았다. 실제 “<제목> 제외 해제, 버튼” 낭독은 미확인이다. |

`EXTENDED_FEATURES_ENABLED`는 **true로 바꾼 적 없이 false 그대로**다. 되돌릴 변경이 없으며 해당 파일 원문은 동일하다. Android 실제 확인도 미실행이다. 사용자 시청 환경을 보존했고 개발 서버를 재시작하지 않았다.

### 7. D-1~D-5 문제 여부

**변경 필요사항·충돌 없음.** D-1의 서버 불변·smoke 호출 유지, D-2의 타입 원문 이전, D-3의 기존 guard 문자열 한 곳 변경, D-4의 지정 라벨과 다른 화면 코드 보존, D-5의 순수 소스 검사를 준수했다. 타입 단언·패키지·런타임 설정 변경은 없다. docs/76~79의 기존 변경도 이번 명세가 지정한 삭제/경로 갱신 외 보존했다.

### 8. 사람이 할 후속 작업 (Edge Function 존폐·iOS)

- 실제 항목을 건드리지 않는 검증용 환경에서 서로 다른 제목 2개로 M-1/M-2를 확인한다. 기존 사용자 항목이 있으면 삭제하지 말고 미실행으로 남긴다. 확장 플래그를 임시 true로 바꾼다면 8081 서버를 재시작하고, 확인 후 검증 항목을 지우고 false로 복구한다.
- iOS VoiceOver로 M-3의 작품별 버튼 이름을 확인한다.
- **popular-recommendations Edge Function과 smoke 점검의 존폐는 사람이 판단한다.** 이번에는 둘 다 보존했고 배포하지 않았다.
- 로컬 제외 목록 화면을 유지할지 서버 설정 화면으로 전환할지는 docs/79의 제품 판단으로 남는다. 같은 제목 항목에 구분 정보를 덧붙이는 일도 범위 밖이다.
- 기존 AsyncStorage 인기 추천 캐시 키는 읽는 코드가 제거됐으므로 그대로 두며 별도 정리 코드는 넣지 않았다. DB migration·Edge 배포·커밋·푸시는 실행하지 않았다.


## 추천 제외 전체 해제 정정 (docs/79, 2026-11-19)

상태: **구현·코드 검사 통과, 웹 화면 확인(2026-11-19, 아래 "웹 실제 화면 확인"). iOS M-3 미확인.** [79](79_recommendation_exclusion_clear_fix_spec.md) 전체와 14장 STEP 1→2→3을 따랐다. D-1~D-5 변경 없음. 시작 경로·git 상태와 기존 미커밋 원문은 `/tmp/scenenote-79-start-{status.txt,snapshot.json}`에 기록했다. `scenenote-verify` 스킬과 명령에만 적용한 Node 24를 사용했다. docs/76~78을 다시 구현하지 않았으며 기존 변경을 보존했다. 브라우저·시청 앱·개발 서버·계정 저장값·DB/Edge/secret·의존성·커밋/푸시는 조작하지 않았다.

### 1. STEP 1 T-1·T-2 실제 실패

액션 3개와 타입을 순수 모듈로 옮기고 시간만 주입 가능하게 바꿨다. 이때 **clearExclusions는 원래처럼 객체만 반환하고 set을 호출하지 않는 결함을 그대로 유지**했다. 스토어에 모듈을 연결하고 테스트 6개를 쓴 뒤 전체 검사를 실행했다.

**1,843개 통과·T-1/T-2만 실패**, T-3~T-6은 통과했다. T-1은 a·b 항목이 그대로 남았고, T-2는 set 호출이 기대 1회 대신 실제 **0회**였다. 모듈이 없는 오류가 아닌 실제 결함의 실패다. 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-z0732tk0/test.log`, 원본 `/tmp/scenenote-79-red-proof.json`. 수정 전 추출 모듈·스토어는 `/tmp/scenenote-79-step1-{actions,store}.ts`에 보존했다.

```text
✖ 79 T-1: clearExclusions empties exclusions and keys (2.602791ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

  + [
  +   {
  +     excludedAt: '2026-11-19T00:00:00.000Z',
  +     key: 'a',
  +     title: '작품 a'
  +   },
  +   {
  +     excludedAt: '2026-11-19T00:00:00.000Z',
  +     key: 'b',
  +     title: '작품 b'
  +   }
  + ]
  - []

      at TestContext.<anonymous> (/Users/youngilkim/SceneNote/src/utils/recommendationExclusionActions.test.ts:35:10)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.start (node:internal/test_runner/test:1262:17)
      at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: [ { key: 'a', title: '작품 a', excludedAt: '2026-11-19T00:00:00.000Z' }, { key: 'b', title: '작품 b', excludedAt: '2026-11-19T00:00:00.000Z' } ],
    expected: [],
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```

```text
✖ 79 T-2: clearExclusions updates the store exactly once (0.252209ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  0 !== 1

      at TestContext.<anonymous> (/Users/youngilkim/SceneNote/src/utils/recommendationExclusionActions.test.ts:42:10)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: 0,
    expected: 1,
    operator: 'strictEqual',
    diff: 'simple'
  }
```

STEP 2에서는 순수 모듈의 clearExclusions 한 곳만 `set({ excludedRecommendations: [], excludedRecommendationKeys: [] })`로 바꿨다. STEP 1 이후 테스트와 스토어 파일은 다시 고치지 않았다.

### 2. npm test before / STEP 1 / after

| 단계 | 통과 | 실패 |
|------|------|------|
| 실제 시작 기준선 | 1,839 | 0 |
| STEP 1 결함 보존 추출 | 1,843 | 2(T-1·T-2) |
| STEP 2 수정 후 최종 | 1,845 | 0 |

- 기존 테스트·단언 변경 0, 신규 6개, 최종 skip 0.
- 시작 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-560jlcus/test.log`.
- STEP 1 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-z0732tk0/test.log`.
- 최종 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-yxugyyuo/test.log`.

### 3. typecheck / lint 결과

- `npm run typecheck`, `npm run lint` 모두 **exit 0·오류 0·경고 0**. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-yxugyyuo/{typecheck.log,lint.log,summary.json}`.
- 순수 모듈은 import가 0개다. RN·AsyncStorage·zustand 런타임/타입을 가져오지 않고 필요한 타입을 직접 정의했다. 테스트는 Node의 it/assert와 순수 모듈만 import한다.
- UI-13.2의 이번 변경 줄 기준 토큰·Alert 위반 0줄. `git diff --check` 통과. 웹 빌드·서버 재시작·원격 검증은 실행하지 않았다.
- 원문 비교 및 독립 읽기 전용 검토에서 추가/개별 해제 본문은 들여쓰기와 `new Date()`→`now()` 외에 동일함을 확인했다. 저장 키·version 2·persist options·migrate/normalize 전체와 canUsePersistentStorage/noopStorage는 byte-identical이다. `/tmp/scenenote-79-preservation-proof.json`.

### 4. 추가 테스트 ID와 이름

모두 `src/utils/recommendationExclusionActions.test.ts`에 있다.

| ID | 이름 |
|----|------|
| T-1 | 79 T-1: clearExclusions empties exclusions and keys |
| T-2 | 79 T-2: clearExclusions updates the store exactly once |
| T-3 | 79 T-3: excludeRecommendation appends with default title, injected time and synced keys |
| T-4 | 79 T-4: excludeRecommendation ignores a duplicate key |
| T-5 | 79 T-5: removeExclusion removes only the given key and keeps order |
| T-6 | 79 T-6: clearExclusions on an empty state stays empty |

가짜 set은 calls에 먼저 기록하고, 함수 updater면 현재 상태에 적용한 반환값을, 객체면 그 값을 얕게 병합한다. 시각은 `2026-11-19T00:00:00.000Z`로 고정한다. 테스트가 실제 계정·저장소를 읽거나 쓰지는 않는다.

### 5. recommendationUiStore.ts diff

기존 액션 본문과 RecommendationExclusion 타입은 새 순수 모듈로 옮겼다. 스토어는 default now를 쓰도록 set만 넘기며, RecommendationExclusion 타입을 기존 경로에서 계속 재내보낸다. 상태는 기존 slice/actions와 같은 모양이다.

```diff
--- before/src/stores/recommendationUiStore.ts
+++ after/src/stores/recommendationUiStore.ts
@@ -3,19 +3,16 @@
 import { create } from "zustand";
 import { createJSONStorage, persist } from "zustand/middleware";

-export interface RecommendationExclusion {
-  key: string;
-  title: string;
-  excludedAt: string;
-}
+import {
+  createRecommendationExclusionActions,
+  type RecommendationExclusion,
+  type RecommendationExclusionActions,
+  type RecommendationExclusionSlice
+} from "@/utils/recommendationExclusionActions";

-interface RecommendationUiState {
-  excludedRecommendations: RecommendationExclusion[];
-  excludedRecommendationKeys: string[];
-  excludeRecommendation: (key: string, title?: string) => void;
-  removeExclusion: (key: string) => void;
-  clearExclusions: () => void;
-}
+export type { RecommendationExclusion } from "@/utils/recommendationExclusionActions";
+
+type RecommendationUiState = RecommendationExclusionSlice & RecommendationExclusionActions;

 const canUsePersistentStorage = Platform.OS !== "web" || typeof window !== "undefined";
 const noopStorage = {
@@ -29,36 +26,7 @@
     (set) => ({
       excludedRecommendations: [],
       excludedRecommendationKeys: [],
-      excludeRecommendation: (key, title = "제목 없는 작품") =>
-        set((state) => {
-          if (state.excludedRecommendations.some((item) => item.key === key)) return {};
-
-          const excludedRecommendations = [
-            ...state.excludedRecommendations,
-            {
-              key,
-              title,
-              excludedAt: new Date().toISOString()
-            }
-          ];
-
-          return {
-            excludedRecommendations,
-            excludedRecommendationKeys: excludedRecommendations.map((item) => item.key)
-          };
-        }),
-      removeExclusion: (key) =>
-        set((state) => {
-          const excludedRecommendations = state.excludedRecommendations.filter((item) => item.key !== key);
-          return {
-            excludedRecommendations,
-            excludedRecommendationKeys: excludedRecommendations.map((item) => item.key)
-          };
-        }),
-      clearExclusions: () => ({
-        excludedRecommendations: [],
-        excludedRecommendationKeys: []
-      })
+      ...createRecommendationExclusionActions(set)
     }),
     {
       name: "scenenote-recommendation-ui",
```

전체 diff는 `/tmp/scenenote-79-store.diff`에도 있다. 순수 모듈의 STEP 1→2 차이는 clearExclusions 한 곳뿐이다. 저장 키/버전/마이그레이션/스토리지 가드·정규화·화면 원문은 변경하지 않았다.

### 6. 수동 확인 M-1~M-3 / 기능 플래그

| ID | 플랫폼 | 결과·미실행 사유 |
|----|--------|------------------|
| M-1 | 웹 8081 | **미실행.** 브라우저·실제 localStorage 항목을 조작하지 않았다. 메모리 가짜 set에서 두 배열이 비는 것은 확인했지만 실제 빈 상태/프로필 개수·새로고침 뒤 저장 유지는 미확인이다. |
| M-2 | 웹 8081 | **미실행.** 실제 항목 삭제나 확인/취소를 실행하지 않았다. 순수 모듈의 개별 해제·순서·keys 동기화는 통과했지만 화면 확인은 하지 않았다. |
| M-3 | iOS 세로 | **미실행.** 기기·시뮬레이터·AsyncStorage를 조작하지 않았다. 실제 앱 재실행 후 저장 유지 여부는 미확인이다. |

`EXTENDED_FEATURES_ENABLED`는 **true로 바꾸지 않았고 false 그대로**다. 되돌릴 변경이 없으며 화면/feature flag 원문도 그대로다. Android 실제 확인도 미실행이다. 사용자 시청 환경을 보존했다.

### 7. D-1~D-5 문제 여부

**변경 필요사항·충돌 없음.** D-1의 RN 없는 액션 모듈, D-2의 결함 보존 추출 후 수정 순서, D-3의 상태/저장 스키마·타입 재내보내기, D-4의 선택적 시간 주입 및 default now, D-5의 화면 불변을 준수했다. 수정은 명세의 5파일에 한정한다. 기존 docs/76~78과 다른 스토어·서버 추천 제외 설정을 건드리지 않았다.

### 8. 사람이 할 후속 작업 (13장 포함)

- 검증용 항목만 있는 환경에서 M-1/M-2를 확인한다. 기존 사용자 실제 항목이 있으면 전체 해제로 지우지 말고 미실행으로 남긴다. 확장 플래그를 잠시 true로 바꾼다면 8081 서버를 재시작한 뒤 확인하고, 종료 후 false로 복구한다. 이번 세션은 서버/플래그를 변경하지 않았다.
- iOS에서 같은 동작과 앱 재실행 후 AsyncStorage의 빈 목록 유지를 확인한다(M-3).
- 현재 로컬 excludeRecommendation 호출부는 없고 이 화면은 예전 저장 항목만 다룬다. 확장 기능을 열 때 로컬 제외 목록 화면을 유지할지 서버 recommendationPreferences 화면으로 바꿀지는 제품 판단이 필요하다(13장).
- DB migration·Edge 배포는 이번 변경에 필요 없고 실행하지 않았다. 커밋·푸시도 하지 않았다.


### 웹 실제 화면 확인 (Claude, 2026-11-19)

재실행 결과: `npm test` 1,845개 통과(79 T-1~T-6 포함), typecheck·lint 통과. 순수 모듈에 RN·AsyncStorage·zustand import가 없고, 스토어 diff는 인터페이스 이동·타입 재내보내기·액션 펼치기뿐이다(저장 키·버전·마이그레이션은 그대로). 로컬에서 `EXTENDED_FEATURES_ENABLED`를 잠시 `true`로 바꾸고 8081을 재시작해 확인한 뒤 `false`로 되돌렸다. 검증용 항목 3개를 `localStorage`에 넣어 확인하고 키를 지웠다(원래 값 `null`, 사용자 데이터 없음).

| ID | 결과 |
|----|------|
| M-1 | ✓ "전체 해제" → 확인 시 "0개"와 빈 상태가 보이고, 저장값이 `{"excludedRecommendations":[],"excludedRecommendationKeys":[]}`가 된다. 새로고침 뒤에도 0개다 |
| M-2 | ✓ 3개 중 B의 개별 "해제"를 누르면 A·C만 남는다(keys `["test:a79","test:c79"]`). 전체 해제를 취소하면 2개가 유지된다. 빈 목록에서 전체 해제를 누르면 확인 창이 뜨지 않는다(E-2) |
| M-3 | 미실행(iOS) |

참고(별도 개선 후보): 개별 "해제" 버튼은 모두 접근성 이름이 "해제"뿐이라, 화면 낭독기로는 어느 작품의 버튼인지 구분할 수 없다. 확장 기능을 켤 때 `accessibilityLabel={`${item.title} 제외 해제`}` 같은 라벨이 필요하다. 13장의 제품 판단(로컬 목록 화면 유지 여부)과 함께 정한다.

## 웹 Alert 정리·미사용 추천 섹션 제거 (docs/78, 2026-11-19)

상태: **구현·코드 검사 통과, 웹 화면 일부 확인(2026-11-19, 아래 "웹 실제 화면 확인"). 별도 결함 1건 발견(`clearExclusions`). iOS M-5 미확인.** 정정된 [78](78_web_alert_and_dead_code_cleanup_spec.md) 14장과 10장 T-4를 적용했다. D-1~D-7 변경 없음. 명세가 지정한 두 미사용 파일 삭제 외에는 docs/74~77과 사용자의 기존 미커밋 작업을 보존했다. 작업 시작/재개 상태는 `/tmp/scenenote-78-start-{status.txt,snapshot.json}`, `/tmp/scenenote-78-resume-{status.txt,snapshot.json}`에 기록했다. `scenenote-verify`와 명령에만 적용한 Node 24로 검증했다. 브라우저·시청 앱·개발 서버·운영 DB/Edge/secret·의존성·커밋/푸시는 조작하지 않았다.

### 1. STEP 1 T-1·T-3 실제 실패 / 단계별 검증

사용자 정정(2026-11-19)대로 기존 테스트의 **T-4 필터에 REMOVED_FILES 두 경로만 추가**했다. T-1의 허용 목록 3곳, 검사식, 기존 단언은 바꾸지 않았다. 정정 후 전체 테스트는 **1,839개 중 1,837개 통과·T-1/T-3만 실패**, T-2/T-4는 통과했다. T-1 실제 값은 15회·8파일이다. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-950wpcgx/test.log`, 원본 `/tmp/scenenote-78-corrected-step1-proof.json`.

T-1 실제 출력:

```text
✖ 78 T-1: Alert.alert appears only in the documented allowlist (18.970542ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    [
      [
        'app/(tabs)/pins.tsx',
  +     2
  +   ],
  +   [
  +     'app/(tabs)/profile.tsx',
        1
      ],
      [
  +     'app/library/import.tsx',
  +     4
  +   ],
  +   [
  +     'app/library/photo-import.tsx',
  +     4
  +   ],
  +   [
  +     'app/settings/excluded-recommendations.tsx',
  +     1
  +   ],
  +   [
  +     'src/components/content/PopularRecommendationSection.tsx',
  +     1
  +   ],
  +   [
        'src/utils/confirmDestructive.ts',
        1
      ],
      [
        'src/utils/confirmDiscard.ts',

      at TestContext.<anonymous> (/Users/youngilkim/SceneNote/scripts/alertUsageGuard.test.ts:33:10)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.start (node:internal/test_runner/test:1262:17)
      at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: [ [ 'app/(tabs)/pins.tsx', 2 ], [ 'app/(tabs)/profile.tsx', 1 ], [ 'app/library/import.tsx', 4 ], [ 'app/library/photo-import.tsx', 4 ], [ 'app/settings/excluded-recommendations.tsx', 1 ], [ 'src/components/content/PopularRecommendationSection.tsx', 1 ], [ 'src/utils/confirmDestructive.ts', 1 ], [ 'src/utils/confirmDiscard.ts', 1 ] ],
    expected: [ [ 'app/(tabs)/pins.tsx', 1 ], [ 'src/utils/confirmDestructive.ts', 1 ], [ 'src/utils/confirmDiscard.ts', 1 ] ],
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```

T-3 실제 출력:

```text
✖ 78 T-3: the unused popular recommendation section and hook are removed (0.367167ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    [
      [
        'src/components/content/PopularRecommendationSection.tsx',
  +     true
  -     false
      ],
      [
        'src/hooks/usePopularRecommendations.ts',
  +     true
  -     false
      ]
    ]

      at TestContext.<anonymous> (/Users/youngilkim/SceneNote/scripts/alertUsageGuard.test.ts:47:10)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: [ [ 'src/components/content/PopularRecommendationSection.tsx', true ], [ 'src/hooks/usePopularRecommendations.ts', true ] ],
    expected: [ [ 'src/components/content/PopularRecommendationSection.tsx', false ], [ 'src/hooks/usePopularRecommendations.ts', false ] ],
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```

STEP 2의 5개 화면 교체 뒤에도 **1,837개 통과·T-1/T-3 실패**였으며, T-1에는 허용 목록 외 `src/components/content/PopularRecommendationSection.tsx`의 1회만 남았다. 정정된 기대와 같다. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-z5zud10h/test.log`, `/tmp/scenenote-78-step2-proof.json` 및 `-step2-alerts.json`.

STEP 3에서 컴포넌트와 전용 훅을 삭제한 뒤 T-1~T-4가 모두 통과했다.

### 2. npm test before / after

- 실제 시작 기준선 **1,835/1,835 → 최종 1,839/1,839**, 신규 4개·실패/skip 0. 기존 테스트 파일·단언은 변경하지 않았다. 이번 새 guard 파일의 T-4 제외 목록만 정정 지시대로 바꿨다.
- 시작 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-rhyhdn_8/test.log`.
- 최종 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ws0xfy3_/test.log`.
- 허용된 `Alert.alert`는 `app/(tabs)/pins.tsx`, `src/utils/confirmDestructive.ts`, `src/utils/confirmDiscard.ts` 각 1회로 **총 3회**다. 처음 15회에서 12회가 제거됐다(화면 호출부 11회 교체/삭제와 미사용 컴포넌트 1회 삭제).

### 3. typecheck / lint 결과와 원문 보존

- `npm run typecheck`, `npm run lint` 모두 **exit 0·오류 0·경고 0**. `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ws0xfy3_/{typecheck.log,lint.log,summary.json}`.
- 별도 읽기 전용 검증은 resume snapshot에 6.2의 지정 교체를 적용한 기대 AST와 현재 5개 화면의 본문 AST가 동일함을 확인했다. 허용된 import 추가/제거 및 새 `addToast` selector 3개도 각각 검사했다. 인라인 오류 상태·스타일·role·기타 콜백·hasItems·console.error·스포일러 3지선다·기존 플랫폼 분기가 보존됐다. `/tmp/scenenote-78-preservation-audit{.cjs,-report.json}`.
- UI-13.2 **이번에 추가·변경한 화면 줄의 토큰/Alert 위반 0줄**. 5개 화면의 기존 토큰 위반 74줄은 범위 밖으로 보존했다. `/tmp/scenenote-78-ui-added-lines.json`, `-preexisting-tokens.json`.
- `git diff --check` 통과. 웹 빌드·개발 서버·화면 검증은 이번에 실행하지 않았다.

### 4. 추가 테스트 ID와 이름

모두 `scripts/alertUsageGuard.test.ts`에 있고 순수 Node 모듈만 import한다.

| ID | 이름 |
|----|------|
| T-1 | 78 T-1: Alert.alert appears only in the documented allowlist |
| T-2 | 78 T-2: the pins Alert is reachable only after the web early return |
| T-3 | 78 T-3: the unused popular recommendation section and hook are removed |
| T-4 | 78 T-4: no source file references the removed section or hook while the smoke type import remains |

T-1은 app/src의 비테스트 TS/TSX에서 문서의 정규식으로 위치별 호출 수까지 비교하고, T-2는 sharePin 내부 웹 조기 반환 뒤에 Alert가 있는지 확인한다. T-3은 삭제 대상 두 파일의 부재, T-4는 그 두 파일과 자기 테스트를 제외한 외부 참조 0개 및 smoke 타입 import 보존을 확인한다. 허용 목록을 늘리지 않았다.

### 5. 6.2 표 각 행의 교체 결과 / 삭제 파일

| 원래 위치 | 현재 위치 또는 삭제 지점 | 결과 |
|-----------|--------------------------|------|
| `app/(tabs)/pins.tsx:137` | `app/(tabs)/pins.tsx:140` | 공유 오류를 지정 fallback의 error 토스트로 교체. console.error·앱 전용 가드·3지선다 유지 |
| `app/(tabs)/profile.tsx:193` | `app/(tabs)/profile.tsx:191 뒤에서 삭제` | 중복 Alert와 Alert import만 삭제. 기존 shareFeedback 인라인 오류 보존 |
| `app/settings/excluded-recommendations.tsx:28` | `app/settings/excluded-recommendations.tsx:29` | hasItems 가드 후 confirmDestructive. 전체 해제/추천 제외 목록을 모두 비울까요?/해제/clearExclusions 그대로 |
| `app/library/import.tsx:87` | `app/library/import.tsx:89 인라인 상태 뒤 Alert 삭제` | 중복 Alert만 삭제. setParseError 인라인 상태 보존 |
| `app/library/import.tsx:93` | `app/library/import.tsx:95` | 엑셀 미선택 본문 그대로 info 토스트 |
| `app/library/import.tsx:107` | `app/library/import.tsx:109` | 검사/등록에 따라 지정한 한국어 fallback을 쓰는 error 토스트 |
| `app/library/import.tsx:114` | `app/library/import.tsx:116` | Dry-run 안내 본문 그대로 info 토스트 |
| `app/library/photo-import.tsx:97` | `app/library/photo-import.tsx:99 인라인 상태 뒤 Alert 삭제` | 중복 Alert만 삭제. setErrorMessage 인라인 상태 보존 |
| `app/library/photo-import.tsx:122` | `app/library/photo-import.tsx:124` | 검색 결과 미선택 본문 그대로 info 토스트 |
| `app/library/photo-import.tsx:130` | `app/library/photo-import.tsx:132` | 기존 등록 완료 본문의 success 토스트 + 라이브러리 보기 액션(router.replace) |
| `app/library/photo-import.tsx:135` | `app/library/photo-import.tsx:134` | 지정 한국어 fallback을 쓰는 error 토스트 |

- 삭제: `src/components/content/PopularRecommendationSection.tsx`, `src/hooks/usePopularRecommendations.ts`. 삭제 전 원문은 시작/재개 snapshot에 보존돼 있다.
- 유지: `src/services/popularRecommendations.ts`, `scripts/smoke-edge-functions.ts`의 타입 import, `src/lib/query.ts`, `supabase/functions/popular-recommendations/`와 기타 Edge/DB 경로.
- 관련 외부 참조는 새 guard 테스트 말고 0개다. 교체된 토스트 오류는 6.2의 한국어 fallback을 정확히 사용하고, 기존 한국어 안내 본문은 그대로다. D-2가 지정한 인라인 오류 표현식도 그대로다.
- UI-13.2에 명세 11장 문장 하나만 추가했고, docs/README 78번 상태는 **구현, 화면 미확인**으로 갱신했다. 자세한 위치는 `/tmp/scenenote-78-{app-report,import-report}.json`.

### 6. 수동 확인 M-1~M-5 / 기능 플래그

| ID | 플랫폼 | 결과·미실행 사유 |
|----|--------|------------------|
| M-1 | 웹 8081 | **미실행.** 브라우저·로그인 세션을 조작하지 않았다. hasItems 가드와 confirmDestructive 인자는 소스로 확인했으나 실제 확인/취소와 목록 변경은 미확인이다. |
| M-2 | 웹 8081 | **미실행.** 파일 선택·잘못된 엑셀 입력을 실행하지 않았다. info 토스트와 읽기 오류의 인라인 상태 보존은 소스로 확인했으나 실제 표시 횟수는 미확인이다. |
| M-3 | 웹 8081 | **미실행.** 사진 선택·등록으로 사용자 기록을 바꾸지 않았다. 성공 토스트의 액션/경로는 확인했지만 실제 표시 시간과 클릭 이동은 미확인이다. |
| M-4 | 웹 8081 | **미실행.** 실제 공유 실패를 만들거나 브라우저를 조작하지 않았다. 기존 인라인 상태만 남았지만 실제 표시 확인은 하지 않았다. |
| M-5 | iOS 세로 | **미실행.** 기기·시뮬레이터·네이티브 확인 창·공유를 실행하지 않았다. 3지선다 원문 보존과 전체 정적 검사는 통과했으나 실제 낭독/클릭/표시는 미확인이다. |

`EXTENDED_FEATURES_ENABLED`는 **한 번도 true로 바꾸지 않았고 false 그대로다**. 되돌릴 변경이 없으며 기능 플래그 파일 원문도 동일하다. Android 실제 확인도 미실행이다. 사용자 시청 환경을 보존했다.

### 7. D-1~D-7 문제 여부

**변경 필요사항·충돌 없음.** D-1의 공용 토스트/확인 경로, D-2의 인라인 오류 원문 보존, D-3의 6.2 토스트 오류 변환, D-4의 본문 유지, D-5의 앱 3지선다, D-6의 3곳 허용 목록, D-7의 서비스/Edge/query key 보존을 지켰다. 새 플랫폼 분기나 화면 직접 window.confirm은 만들지 않았다. 변경은 명세 11장의 11파일(삭제 2개 포함)에 한정한다.

### 8. 사람이 할 후속 작업 (12.1 포함)

- 로그인된 웹에서 로컬 확장 플래그를 잠시 켜 M-1~M-3을 확인한 뒤 반드시 false로 복구한다. M-3은 3.5초 토스트 안의 “라이브러리 보기” 액션도 확인한다. M-4 공유 실패의 인라인 표시도 확인한다.
- iOS에서 이 명세 M-5와 docs/74 M-11·M-12, docs/75 M-6·M-7, docs/76 M-5, docs/77 M-3을 함께 확인한다. docs/74 M-8은 웹도 미실행으로 남아 있다.
- docs/74~78의 기존 미커밋 변경을 작업 단위로 나눠 검토·커밋한다(이번 세션은 커밋/푸시하지 않음).
- 실제 화면 확인 전 필요하면 사람 담당자가 기존 8081 서버를 확인하고 같은 포트로 재시작한다. 이번 작업에서는 서버를 조작하지 않았다.
- DB migration·Edge 배포는 이번 변경에 필요 없고 실행하지 않았다.

### 웹 실제 화면 확인 (Claude, 2026-11-19)

재실행 결과: `npm test` 1,839개 통과(78 T-1~T-4 포함), typecheck·lint 통과. `Alert.alert`는 허용 목록 3곳(`pins.tsx:149`, `confirmDiscard.ts:7`, `confirmDestructive.ts:18`)뿐이고 삭제 대상 두 파일은 없다. 6.2 표의 교체는 모두 명세대로다. 로컬에서 `EXTENDED_FEATURES_ENABLED`를 잠시 `true`로 바꾸고 8081을 재시작해 확인한 뒤 `false`로 되돌렸다.

| ID | 결과 |
|----|------|
| M-1 | 확인 창 ✓, 해제 ✗(별도 결함). 빈 목록일 때 `localStorage`에 검증용 항목 1개를 넣어 확인했다(확인 후 키 삭제, 원래 `null`). "전체 해제"를 누르면 `window.confirm("전체 해제\n\n추천 제외 목록을 모두 비울까요?")`가 호출된다. 취소하면 목록이 유지된다 ✓. **확인해도 목록이 비워지지 않는다** ✗ |
| M-2 | 부분. "Dry-run 확인"·"등록 확인"은 파일이 없거나 검사 전이면 `disabled`라 안내 토스트 2개는 화면에서 도달하지 않는 방어 코드다. 잘못된 파일의 `ErrorPanel` 단독 표시는 파일 업로드를 하지 않아 미확인 |
| M-3 | 미실행. 등록 버튼은 선택 전 `disabled`. 등록 성공 토스트는 운영 DB에 실제로 라이브러리를 추가해야 해서 실행하지 않았다 |
| M-4 | 미실행(공유 실패를 만들 수 없음) |
| M-5 | 미실행(iOS) |

**발견한 결함(docs/78 이전부터 있음):** `src/stores/recommendationUiStore.ts:58`의 `clearExclusions: () => ({ excludedRecommendations: [], excludedRecommendationKeys: [] })`는 `set()`을 호출하지 않고 객체만 반환한다. 그래서 "전체 해제"는 웹·앱 모두 아무것도 지우지 않는다. 예전 앱 `Alert` 경로도 같은 콜백이었다. `clearExclusions: () => set({ excludedRecommendations: [], excludedRecommendationKeys: [] })`로 고쳐야 한다. 확장 기능이 꺼져 있어 지금 사용자에게는 보이지 않는다.


## 출연진 카드 선택 상태 정정 (docs/77, 2026-11-18)

상태: **구현·코드 검사 통과, 웹 화면 확인(2026-11-18, 아래 "웹 실제 화면 확인"). iOS M-3 미확인.** [77](77_cast_card_selection_state_fix_spec.md) 전체와 14장 STEP 1→2→3→4를 따랐다. 기존 docs/74·75·76 및 사용자 문서의 미커밋 변경을 보존했다. 시작 root `/Users/youngilkim/SceneNote`, `main` `519ddc7`; git 상태와 원문은 `/tmp/scenenote-77-start-{status.txt,snapshot.json}`에 기록했다. `scenenote-verify` 스킬과 명령에만 적용한 Node 24를 사용했다. docs/76 구현을 다시 수행하거나 helper·guard를 수정하지 않았다.

### 1. STEP 1 T-2 실제 실패

새 `scripts/castSectionA11y.test.ts`만 먼저 추가한 뒤 전체 `npm test`를 실행했다. **1,835개 중 1,834개 통과·T-2만 실패**, T-1·T-3은 통과했다. 검사나 단언을 완화하지 않았다. 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-frrsx3pq/test.log`. `/tmp/scenenote-77-red-proof.json`에 원본 출력을 보존했다.

```text
✖ 77 T-2: cast card exposes no selection or toggle state on any platform (2.225083ms)
  AssertionError [ERR_ASSERTION]: Cast card must not include selectionAriaProps

  true !== false

      at TestContext.<anonymous> (/Users/youngilkim/SceneNote/scripts/castSectionA11y.test.ts:21:12)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: true,
    expected: false,
    operator: 'strictEqual',
    diff: 'simple'
  }
```

### 2. npm test before / after

- 시작 **1,832/1,832 → 최종 1,835/1,835**, 신규 3개·실패/skip 0. 기존 테스트 파일·단언 변경 0.
- 시작 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-5vny3lml/test.log`.
- 최종 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-978rk2tt/test.log`.
- `77 T-1~T-3`, `75 T-16` 및 기존 docs/76 테스트 모두 통과했다. 다른 선택 칩 호출부는 시작 원문 그대로다.

### 3. typecheck / lint 결과

- `npm run typecheck`, `npm run lint` 모두 **exit 0·오류 0·경고 0**. 로그 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-978rk2tt/{typecheck.log,lint.log,summary.json}`.
- UI-13.2 토큰·Alert grep은 이번에 바뀐 카드 줄 기준 **0줄**, CastSection 파일 전체도 **0줄**이다. 타입 단언·의존성·설정 변경 없음.
- `git diff --check` 통과. 원문과 정확히 지정된 세 삭제만 대조했고, 별도 읽기 전용 검토에서도 일치를 확인했다. `/tmp/scenenote-77-scope-proof.json`.

### 4. 추가 테스트 ID와 이름

모두 `scripts/castSectionA11y.test.ts`에 있다. `node:test`·`node:assert/strict`·`node:fs`·`node:url`과 기존 guard의 순수 함수만 import한다. 테스트에서 RN/Expo/Supabase 모듈을 import하지 않는다.

| ID | 이름 |
|----|------|
| T-1 | 77 T-1: cast section has exactly one person-detail card opening tag |
| T-2 | 77 T-2: cast card exposes no selection or toggle state on any platform |
| T-3 | 77 T-3: cast card keeps its button role, registered label and open handler |

T-1은 인물 상세 카드 태그 1개, T-2는 카드 `ownText`의 금지 상태 문자열 5개와 파일 전체 helper 문자열 0회, T-3은 기존 button role·등록됨 라벨·이동 handler를 검사한다.

### 5. CastSection.tsx diff

스프레드와 더 쓰지 않는 `Platform`·helper import만 제거했다. 카드 줄의 나머지 문자와 `key`·role·라벨·onPress·style, 등록 배경·배지·8명 제한은 원문 그대로다. `plain`으로 대체하지 않았다.

```diff
--- before/src/components/content/CastSection.tsx
+++ after/src/components/content/CastSection.tsx
@@ -1,16 +1,15 @@
-import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
+import { Pressable, StyleSheet, Text, View } from "react-native";
 import { DashboardPanel } from "@/components/profile/DashboardPanel";
 import { PersonAvatar } from "@/components/people/PersonAvatar";
 import { colors, radius, spacing, typography } from "@/constants/theme";
 import type { CastMember } from "@/types/content";
 import { resolveCastMemberPerson } from "@/utils/peopleScreen";
-import { selectionAriaProps } from "@/utils/selectionAria";
 interface CastSectionProps { cast: CastMember[]; isAnime: boolean; favoriteKeys: ReadonlySet<string>; columns: 1 | 2; onOpen: (member: CastMember) => void }
 export function CastSection({ cast, isAnime, favoriteKeys, columns, onOpen }: CastSectionProps) {
   return <DashboardPanel title={isAnime ? "성우" : "출연 배우"} subtitle="누르면 인물 정보를 확인하고 좋아하는 인물로 등록할 수 있어요.">
     <View style={styles.grid}>{cast.slice(0, 8).map(member => {
       const registered = favoriteKeys.has(resolveCastMemberPerson(member, isAnime).key);
-      return <Pressable key={`${member.id}:${member.character ?? ""}`} accessibilityRole="button" {...selectionAriaProps("button", registered, Platform.OS)} accessibilityLabel={`${member.name} 인물 상세 보기${registered ? ", 등록됨" : ""}`} onPress={() => onOpen(member)} style={[styles.item, { width: columns === 2 ? "48.5%" : "100%", backgroundColor: registered ? colors.primarySoft : colors.surfaceMuted }]}>
+      return <Pressable key={`${member.id}:${member.character ?? ""}`} accessibilityRole="button" accessibilityLabel={`${member.name} 인물 상세 보기${registered ? ", 등록됨" : ""}`} onPress={() => onOpen(member)} style={[styles.item, { width: columns === 2 ? "48.5%" : "100%", backgroundColor: registered ? colors.primarySoft : colors.surfaceMuted }]}>
         <PersonAvatar name={member.name} profileUrl={member.profile_url} size={40} />
         <View style={styles.copy}>
           <View style={styles.nameRow}><Text numberOfLines={1} style={styles.name}>{member.name}</Text>{registered ? <Text style={styles.badge}>등록됨</Text> : null}</View>
```

전체 diff는 `/tmp/scenenote-77-cast.diff`에도 보존했다. UI-4.4에는 명세 8.1 문장만 지정 위치에 추가했다. `docs/README.md`의 77번 상태는 **구현, 화면 미확인**으로 갱신했다.

### 6. 수동 확인 M-1~M-3

| ID | 플랫폼 | 결과·사유 |
|----|--------|-----------|
| M-1 | 웹 8081 | **미실행.** 브라우저·로그인 세션을 조작하지 않았다. 순수 소스 검사에서 상태 속성 없음과 등록 라벨 보존을 확인했지만 실제 페이지 DOM·배지는 미확인이다. |
| M-2 | 웹 8081 | **미실행.** 브라우저 클릭·이동을 실행하지 않았다. 다른 칩 원문 및 카드 onPress는 그대로이며 전체 정적 검사는 통과했지만 실제 탐색은 미확인이다. |
| M-3 | iOS 세로 | **미실행.** 기기·시뮬레이터·VoiceOver를 실행하지 않았다. 등록된 카드에 선택 상태를 주는 코드는 제거했으나 실제 낭독은 미확인이다. |

Android 실제 낭독도 실행하지 않았다. 사용자 시청 환경을 보존했고 브라우저·시청 앱·개발 서버는 열거나 종료하지 않았다.

### 7. D-1~D-4 문제 여부

**변경 필요사항·충돌 없음.** D-1의 플랫폼 공통 상태 제거, D-2의 나머지 원문 보존, D-3의 helper/guard 불변, D-4의 지정 문장 추가를 지켰다. 변경 범위는 명세의 5파일뿐이고 기존 다른 작업을 되돌리지 않았다.

### 8. 사람이 할 후속 작업

로그인된 웹에서 등록/미등록 카드의 pressed·selected가 모두 없고 등록 라벨·배지는 유지되는지(M-1), 다른 칩 상태와 인물 상세 이동이 같은지(M-2), iOS VoiceOver에서 “선택됨” 없이 기존 등록 라벨과 버튼 역할을 읽는지(M-3) 확인해야 한다. DB·Edge 변경/배포는 필요 없고 실행하지 않았다. 커밋·푸시도 하지 않았다.

### 웹 실제 화면 확인 (Claude, 2026-11-18)

재실행 결과: `npm test` 1,835개 통과(77 T-1~T-3 포함), typecheck·lint 통과. 실행 중이던 8081 서버가 변경 전 번들을 계속 내보내고 있어(새로고침 후에도 `selectionAriaProps` 호출이 남아 있었음), 서버를 재시작한 뒤 확인했다.

| ID | 결과 |
|----|------|
| M-1 | ✓ 작품 상세 `/content/e24a00dc-…`에서 출연진 카드 8개 모두 `role=button`이고 `aria-pressed`·`aria-selected`가 없다. 등록된 카드의 라벨 "오세영 인물 상세 보기, 등록됨"과 "등록됨" 배지·배경색이 유지된다 |
| M-2 | ✓ 같은 화면의 다른 칩은 `aria-pressed`를 유지한다(시청 상태 "보고 싶음", OTT "정액제" true). 등록 카드를 누르면 `/people/tmdb:2339725`로 이동한다. 콘솔 오류 0. tab이 아닌 요소의 `aria-selected` 0 |
| M-3 | 미실행(iOS) |



## 웹 접근성 선택 상태 후속 정정 (docs/76, 2026-11-18)

상태: **코드 검사 통과, 웹 화면 확인(2026-11-18, 아래 "웹 실제 화면 확인"). iOS M-5 미확인.** [76](76_web_aria_selection_followup_spec.md) 전체와 14장 STEP 1→2→3→4→5를 따라 구현했다. D-1~D-6 변경 없음. 시작 경로 `/Users/youngilkim/SceneNote`, `main` `519ddc7`과 docs/74·75 및 사용자 문서의 기존 미커밋 변경을 `/tmp/scenenote-76-start-{status.txt,snapshot.json}`에 기록했다. `scenenote-verify` 스킬과 명령에만 적용한 Node 24를 사용했다. 브라우저·시청 앱·개발 서버·운영 DB·Edge·secret·의존성·커밋/푸시는 조작하지 않았다.

### 1. STEP 1 및 STEP 3의 실제 실패

먼저 신규 테스트 14개를 작성하고, docs/75 테스트를 명세 10장 허용 범위로만 변경했다. 함수·검사기·화면은 아직 고치지 않은 상태에서 전체 `npm test`를 실행했다.

- STEP 1 실제 결과: 테스트 1,825개 중 1,811개 통과·14개 실패. 순수 함수가 아직 없어 아래 모듈 오류로 T-1~T-8은 **개별 등록/실행 전에 테스트 파일 전체가 실패**했다. 이를 T-1~T-8이 각각 실행된 실패라고 세지 않는다. T-9~T-11은 각각 실제 실패했고, T-13 및 변경된 docs/75의 구규칙 테스트도 예상대로 실패했다.
- STEP 1 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-j0wd8a00/test.log`. `/tmp/scenenote-76-step1-proof.json`에 실패 이름과 합계를 보존했다.

```text
Error: Cannot find module './selectionAria'
Require stack:
- /Users/youngilkim/SceneNote/src/utils/selectionAria.test.ts
code: 'MODULE_NOT_FOUND'
✖ src/utils/selectionAria.test.ts

✖ 76 T-9: nested opening tags retain source order and do not leak into parent ownText
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  1 !== 3
✖ 76 T-10: nested tags with arrow functions and object braces keep their exact endpoints
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  1 !== 3
✖ 76 T-11: a nested selected button reports R-2 on its own source line
  +     line: 1,
  -     line: 2,
  +     snippet: '<FlashList ListHeaderComponent={<View>'
```

T-11 원본 diff의 정확한 두 줄:

```text
  +     snippet: '<FlashList ListHeaderComponent={<View>'
  -     snippet: '<Pressable accessibilityRole="button" aria-selected={s}>'
```

STEP 2에서 순수 함수만 구현한 뒤 T-1~T-8 **8/8 통과**: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-xh9xvahs/test.log`.

STEP 3에서 중첩 JSX와 `ownText`, R-1/R-2를 구현한 뒤 전체 `npm test`는 **1,832개 중 1,831개 통과·T-16만 실패**, 새 R-2가 정확히 **34건**이었다. T-9~T-14와 허용한 docs/75 기대값 변경도 이때 통과했다. 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-7_z3d0pv/test.log`, 근거 `/tmp/scenenote-76-step3-proof.json`.

실제 T-16 실패 건수와 앞 10개 위치:

```text
AssertionError [ERR_ASSERTION]: ARIA state violations: 34
app/(tabs)/library.tsx:432 R-2 <Pressable
app/(tabs)/library.tsx:481 R-2 <Pressable
app/(tabs)/library.tsx:514 R-2 <Pressable
app/(tabs)/library.tsx:585 R-2 <Pressable
app/(tabs)/library.tsx:640 R-2 <Pressable
app/(tabs)/library.tsx:652 R-2 <Pressable
app/_layout.tsx:199 R-2 <Pressable
app/library/photo-import.tsx:236 R-2 <Pressable
app/library/photo-import.tsx:270 R-2 <Pressable
app/people/[id].tsx:792 R-2 <Pressable
```

### 2. npm test before / after

- 기준선 **1,818/1,818 → 최종 1,832/1,832**, 신규 14개·실패/skip 0. 기존 테스트 수를 줄이지 않았다.
- 기준선 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-hq25a_e3/test.log`.
- 최종 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ea20kxsm/test.log`.
- 최종 T-16 R-1/R-2 위반 0. `accessibilityState`는 app/src 전체 0줄을 유지하고, selectionAria 유틸/테스트를 제외한 직접 `aria-selected`는 `app/people/[id].tsx:535`의 `tab` 1줄뿐이다.

### 3. typecheck / lint 결과와 별도 검증

- `npm run typecheck`, `npm run lint` 모두 **exit 0·오류 0·경고 0**. `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ea20kxsm/{typecheck.log,lint.log,summary.json}`. 속성 타입 단언·any·의존성 변경·검사 완화를 추가하지 않았다.
- 별도 TypeScript AST 비교는 23개 화면/컴포넌트의 34개 선택 값과 역할 인자, 하단 탭 current 예외, 동적 TagChip·조건부 PinListCard를 대조했다. 기존 role/label/hint/liveRegion/다른 ARIA/구조/스타일/콜백은 동일하다. `/tmp/scenenote-76-ast-{verify.cjs,report.json}`.
- 실제 설치 RN-web + ReactDOMServer 격리 검사 **25개 통과**. 실제 SegmentedControl·SeasonSelector·TagChip의 DOM, 선택 true/false, `radio`의 checked, `tab`의 selected, 현재 페이지 예외, 기존 disabled/busy를 확인했다. 외부 fetch 0·브라우저 프로세스 0. 아이콘만 모의 처리했고 화면 이벤트·화면 배치·실제 낭독을 검사한 것은 아니다. `/tmp/scenenote-76-dom-ssr-{fixture.mjs,report.json}`.
- 독립 정적 검토에서도 실제 검색 FlashList 안 role 28개가 개별 추출되고 부모 `ownText`에는 role이 섞이지 않음을 확인했다. 라이브러리·핀의 prop 안 JSX도 별도 추출한다. episodes의 50줄 태그는 prop 안 JSX가 없고 중괄호·화살표를 지나 정상 종결한다.
- `git diff --check` 통과. 빌드·배포·서버 재시작은 이번에 실행하지 않았다.

### 4. 신규 테스트 ID와 이름 / docs/75 기대 변경

| ID | 실제 이름 | 파일 |
|----|-----------|------|
| T-1 | 76 T-1: web buttons expose true and false pressed states | `src/utils/selectionAria.test.ts` |
| T-2 | 76 T-2: iOS and Android buttons preserve true and false selected states | `src/utils/selectionAria.test.ts` |
| T-3 | 76 T-3: current web buttons omit selection and pressed states | `src/utils/selectionAria.test.ts` |
| T-4 | 76 T-4: web radios expose checked state only | `src/utils/selectionAria.test.ts` |
| T-5 | 76 T-5: plain elements omit web state and preserve native selected state | `src/utils/selectionAria.test.ts` |
| T-6 | 76 T-6: macOS and Windows follow the non-web selection contract | `src/utils/selectionAria.test.ts` |
| T-7 | 76 T-7: native radios preserve false selected and checked states | `src/utils/selectionAria.test.ts` |
| T-8 | 76 T-8: current native buttons preserve selected state | `src/utils/selectionAria.test.ts` |
| T-9 | 76 T-9: nested opening tags retain source order and do not leak into parent ownText | `scripts/a11yAriaStateGuard.test.ts` |
| T-10 | 76 T-10: nested tags with arrow functions and object braces keep their exact endpoints | `scripts/a11yAriaStateGuard.test.ts` |
| T-11 | 76 T-11: a nested selected button reports R-2 on its own source line | `scripts/a11yAriaStateGuard.test.ts` |
| T-12 | 76 T-12: a literal tab role may keep direct selected state | `scripts/a11yAriaStateGuard.test.ts` |
| T-13 | 76 T-13: selected state is rejected for buttons, roleless views and dynamic roles | `scripts/a11yAriaStateGuard.test.ts` |
| T-14 | 76 T-14: selection helper spreads and existing disabled state have no violation | `scripts/a11yAriaStateGuard.test.ts` |

기존 테스트 변경은 다음 9개뿐이며, 허용 목록과 독립 대조했다.

- `75 T-1~T-4`: 결과에 `ownText === text` 기대 필드만 추가.
- `75 T-8~T-10`: 기대를 R-2 1건으로 강화하고 이름 끝에 ` (docs/76: R-2 replaced)` 추가.
- `75 T-11`: 라디오 두 입력 모두 R-2 1건으로 강화.
- `75 T-14`: 동적 role의 직접 selected를 R-2 1건으로 강화.
- `75 T-5/6/7/12/13/15/16`과 기존 preamble/저장소 읽기 방식은 그대로. T-16 뒤 신규 테스트 구분용 빈 줄 외 변경 없음. 다른 기존 테스트 파일은 변경하지 않았다.

### 5. 교체 34곳 / Platform import 추가

| 파일:실제 줄 | role 인자·예외 |
|-------------|----------------|
| `app/_layout.tsx:203` | `"button"` · current: true |
| `app/search.tsx:695` | `"button"` |
| `app/search.tsx:896` | `"button"` |
| `app/search.tsx:916` | `"button"` |
| `app/(tabs)/library.tsx:436` | `"button"` |
| `app/(tabs)/library.tsx:483` | `"button"` |
| `app/(tabs)/library.tsx:515` | `"button"` |
| `app/(tabs)/library.tsx:585` | `"button"` |
| `app/(tabs)/library.tsx:639` | `"button"` |
| `app/(tabs)/library.tsx:650` | `"button"` |
| `app/library/photo-import.tsx:239` | `"button"` |
| `app/library/photo-import.tsx:272` | `"button"` |
| `app/people/[id].tsx:797` | `"button"` |
| `src/components/common/GenreFilterChips.tsx:71` | `"button"` |
| `src/components/common/SegmentedControl.tsx:28` | `"button"` |
| `src/components/common/YearSelect.tsx:62` | `"button"` |
| `src/components/content/CastSection.tsx:13` | `"button"` |
| `src/components/content/ContentSearchBar.tsx:377` | `"button"` |
| `src/components/content/ContentSearchBar.tsx:404` | `"button"` |
| `src/components/content/EpisodeProgressCard.tsx:219` | `"button"` |
| `src/components/content/EpisodeProgressCard.tsx:254` | `"radio"` |
| `src/components/content/PopularRecommendationSection.tsx:168` | `"button"` |
| `src/components/content/SeasonSelector.tsx:79` | `"button"` |
| `src/components/content/WatchProviderList.tsx:89` | `"button"` |
| `src/components/content/WatchStatusControl.tsx:14` | `"button"` |
| `src/components/content/WatchStatusControl.tsx:20` | `"button"` |
| `src/components/library/LibraryFilterBottomSheet.tsx:234` | `"button"` |
| `src/components/library/LibraryStatusFilter.tsx:63` | `"button"` |
| `src/components/pins/PinComposer.tsx:305` | `"button"` |
| `src/components/pins/PinDetailPanel.tsx:116` | `"plain"` |
| `src/components/pins/PinFilterPanel.tsx:21` | `"button"` |
| `src/components/pins/PinListCard.tsx:31` | `"button"` · 조건부 스프레드 |
| `src/components/pins/PinViewToggle.tsx:24` | `"button"` |
| `src/components/pins/TagChip.tsx:22` | `onPress ? "button" : "plain"` |

`Platform`을 기존 react-native import에 추가한 파일은 18개다. 나머지 5개 파일은 기존 import를 재사용했다. helper import는 23개 파일에 추가했다.

- `app/people/[id].tsx`
- `src/components/common/GenreFilterChips.tsx`
- `src/components/common/SegmentedControl.tsx`
- `src/components/common/YearSelect.tsx`
- `src/components/content/CastSection.tsx`
- `src/components/content/ContentSearchBar.tsx`
- `src/components/content/EpisodeProgressCard.tsx`
- `src/components/content/PopularRecommendationSection.tsx`
- `src/components/content/SeasonSelector.tsx`
- `src/components/content/WatchProviderList.tsx`
- `src/components/content/WatchStatusControl.tsx`
- `src/components/library/LibraryFilterBottomSheet.tsx`
- `src/components/library/LibraryStatusFilter.tsx`
- `src/components/pins/PinDetailPanel.tsx`
- `src/components/pins/PinFilterPanel.tsx`
- `src/components/pins/PinListCard.tsx`
- `src/components/pins/PinViewToggle.tsx`
- `src/components/pins/TagChip.tsx`

`ContentSearchBar`의 checkbox 속성 사이 빈 줄 하나(F-4)만 제거했다. checkbox/switch의 기존 checked, disabled/busy/expanded/current는 그대로다. TagChip의 `onPress ? "button" : undefined` role도 그대로 유지했다. `/tmp/scenenote-76-{app-report,shared-report,content-report,ast-report}.json`에 상세 근거가 있다.

### 6. 설계 결정 / UI 규칙 / 미충족 완료 조건

- **D-1~D-6의 변경 필요사항 또는 충돌 없음.** non-web에서 기존 selected와 라디오 checked를 유지하고, web만 역할별 속성을 반환한다. 함수는 RN을 import하지 않는다. 중첩 태그는 각각 자기 `ownText`로 판정한다.
- `docs/00_ui_style_rules.md` UI-4.4의 지정 문장 하나만 명세 8.2 그대로 바꿨다. 다른 규칙·AGENTS·문서 목차·명세 74/75/76은 시작 내용 그대로다.
- **전체 파일 UI-13.2 grep 0줄 조건은 미충족이다.** 시작 때부터 이번 대상 23개 화면/컴포넌트에 토큰 위반 212줄과 `Alert.alert` 5줄, 합계 **217줄**이 있었고 수정 후에도 같다. 기존 스타일/Alert 동작은 AST 비교로 동일함을 확인했다. 새 스타일/Alert 변경은 0이며 D-6 및 범위 밖 금지에 따라 기존 항목을 고치지 않았다. 기존 인라인 스타일과 같은 줄의 선택 속성이 바뀐 경우는 줄 diff에 잡힐 수 있으나 스타일 자체는 그대로다. `/tmp/scenenote-76-{preexisting-ui,scope-report}.json`.
- 변경 범위는 명세 11장의 총 29파일(새 2개·기존 27개)뿐이다. 관련 검사기 테스트 외 기존 테스트, DB/Edge, 서비스/훅, 사용자 기록은 변경하지 않았다. 기존 docs/74·75 및 사용자 변경을 보존했다.

### 7. 수동 확인 M-1~M-5 / 사람이 할 후속 작업

| ID | 플랫폼 | 결과·사유와 자동 근거의 한계 |
|----|--------|------------------------------|
| M-1 | 웹 | **미실행.** 로그인 화면·브라우저를 조작하지 않았다. 정적 검사 0 및 실제 일부 컴포넌트 DOM에서 금지 selected 0은 확인했지만 `/library`·`/search`·`/pins`·상세 전체 페이지는 미확인이다. |
| M-2 | 웹 | **미실행.** 실제 클릭 이벤트를 실행하지 않았다. 실제 칩의 true/false 제어 속성별 DOM 스냅샷은 통과했으며 실제 이벤트 전환·낭독은 미확인이다. |
| M-3 | 웹 | **미실행.** 실제 하단 탭·회차 라디오를 조작하지 않았다. 호출부 AST current 예외·기존 current 식 보존과 RN-web DOM의 current/checked는 확인했지만 페이지 탐색은 미확인이다. |
| M-4 | 웹 375·1440 | **미실행.** 시청 환경을 보존하려고 브라우저를 열지 않았다. AST상 스타일·구조는 같지만 실제 배치 비교는 미확인이다. |
| M-5 | iOS 세로 | **미실행.** 기기·시뮬레이터·VoiceOver/Inspector를 실행하지 않았다. 순수 함수의 non-web 계약과 설치 RN의 selected/checked 병합 근거는 확인했지만 실제 낭독은 미확인이다. |

사람이 로그인된 웹에서 M-1~M-4와 iOS에서 M-5를 확인해야 한다. Android 실제 낭독도 미실행이다. 기존 토큰/Alert를 정리하는 작업은 이번의 스타일·동작 보존 범위와 별개다. 운영 DB/Edge 변경이나 배포는 필요 없고 실행하지 않았다.

### 웹 실제 화면 확인 (Claude, 2026-11-18)

로그인된 웹 8081(내장 브라우저, 폭 775px)에서 확인했다. 재실행 결과: `npm test` 1,832 통과, typecheck·lint 통과, `app`·`src`의 직접 `aria-selected`는 `app/people/[id].tsx:535`(tab) 1곳뿐.

| ID | 결과 |
|----|------|
| M-1 | ✓ `/library`(이전 22건)·`/search`·`/pins`·작품 상세·인물 상세 모두 tab/option 외 `aria-selected` 0. 콘솔 오류 0 |
| M-2 | ✓ 라이브러리 "보는 중" 클릭 시 `aria-pressed` 전체 true→false, 보는 중 false→true |
| M-3 | ✓ 사이드 내비 현재 항목 `aria-current="page"`, `aria-pressed`·`aria-selected` 없음. 회차 라디오 12개 `aria-checked="false"` 출력(운영 DB 진행 저장을 피하려고 눌러 바꾸지는 않음). 인물 상세 탭(전체·봤어요·내 작품)은 `aria-selected` 유지 |
| M-4 | 부분 ✓ 775px에서 라이브러리 모양 이상 없음. 375·1440 비교는 미실행(변경이 속성만이라 스타일 영향 없음) |
| M-5 | 미실행(iOS) |

후속 검토 1건: 출연진 카드(`CastSection`)는 누르면 인물 상세로 이동하는 버튼인데, 등록된 인물이면 `aria-pressed="true"`가 붙어 웹 낭독기가 "전환 버튼, 눌림"으로 읽는다. 누를 때 등록이 바뀌지 않으므로 전환 버튼이 아니다. 라벨에 이미 ", 등록됨"이 있으니 `plain`(웹 속성 없음)이 맞다. 명세 76이 이 곳을 button으로 지정했기 때문에 생긴 문제이고, 구현은 명세대로 됐다.


## 웹 접근성 상태 aria-* 정정 (docs/75, 2026-11-18)

- 상태: **코드 검사 통과, 화면 미확인.** [75](75_web_aria_state_fixes_spec.md) 14장의 STEP1→속성 변환→웹 의미 보충→UI 규칙→검증 순서로 진행했다. 시작 root는 `/Users/youngilkim/SceneNote`, `main` `519ddc7`+docs/74 미커밋 변경이다. `/tmp/scenenote-75-start-{snapshot.json,status.txt}`로 시작 소스/사용자 문서를 보존했다. `scenenote-verify`와 Node24를 명령에만 적용했다. 브라우저·기기·서버·운영 DB/Edge/secret·의존성·커밋/푸시는 변경하지 않았다.
- D-1~D-6은 유지했다. 45개 파일의 R-1 **100개 줄**을 모두 정정했다. 실제 상태 객체는101개(한 줄에2개인 `SimilarContentQuickViewModal` 포함), 상태 키 항목139개다. 기존 키의 값은 그대로 유지하고 선택 버튼에 pressed25곳, 라디오에 checked1곳만 보충했다. 재발 검사는 `scripts/a11yAriaStateGuard.ts`·`.test.ts` 두 새 파일에 있다.

### 1. STEP 1 T-16 실제 실패

- 시작 `npm test` **1802/1802**: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ssonz6av/{test.log,summary.json}`.
- 검사기와 T-1~T-16만 먼저 작성한 전체 실행은 **1818개 중1817 통과·1 실패**. T-1~T-15와 기존1802개는 통과하고 **T-16만 R-1 정확히100건**, R-2/R-3은0이었다. 명세의100건과 같음을 확인한 뒤 화면을 수정했다. 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-cutk_80t/{test.log,summary.json}`, 건수/목록 보존 `/tmp/scenenote-75-red-proof.json`.

실제 실패 출력(건수와 앞10개 위치):

```text
  AssertionError [ERR_ASSERTION]: ARIA state violations: 100
  app/(auth)/forgot-password.tsx:70 R-1 accessibilityState={{ disabled: formState.isSubmitting || requestPasswordReset.isPending, busy: formState.isSubmitting |
  app/(auth)/reset-password.tsx:100 R-1 accessibilityState={{ disabled: formState.isSubmitting || updatePassword.isPending, busy: formState.isSubmitting || upda
  app/(auth)/sign-in.tsx:91 R-1 accessibilityState={{ disabled: formState.isSubmitting || signIn.isPending, busy: formState.isSubmitting || signIn.isPen
  app/(auth)/sign-up.tsx:109 R-1 accessibilityState={{ disabled: formState.isSubmitting || signUp.isPending, busy: formState.isSubmitting || signUp.isPen
  app/(tabs)/library.tsx:435 R-1 accessibilityState={{ selected }}
  app/(tabs)/library.tsx:447 R-1 accessibilityState={{ expanded: showFilters }}
  app/(tabs)/library.tsx:483 R-1 accessibilityState={{ selected }}
  app/(tabs)/library.tsx:515 R-1 accessibilityState={{ selected }}
  app/(tabs)/library.tsx:532 R-1 accessibilityState={{ expanded: showFilters }}
  app/(tabs)/library.tsx:585 R-1 accessibilityState={{ selected }}
```

### 2. npm test before / after

- **1802/1802 →1818/1818**, 신규16개·실패0·skip0. 기존 테스트 파일/단언 변경0. 최종 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-q06pwehg/test.log`.
- `grep -rn "accessibilityState" app src` **출력0줄**(일치 없음 exit1). T-16의 최종 R-1/R-2/R-3 위반0.
- 별도 AST 검증은 실제45파일의101상태 그룹·139키 값이 정확히 이동했는지, 기존 중복8키가 같은 값인지, JSX 구조/역할/라벨/hint/liveRegion/스타일/로직이 유지됐는지 검사해 통과했다. 신규 pressed25/checked1과 조건 스프레드도 검증했다. `/tmp/scenenote-75-ast-{verify.cjs,verify.log,report.json}`. 처음 작성한 ad-hoc 비교기의 중첩 JSX 속성 정규화/SourceFile 경계를 고친 뒤 실행했으며 앱이나 기존 단언을 변경한 것은 아니다.

### 3. typecheck / lint / build

- 최종 `npm run typecheck`, `npm run lint` **exit0·오류0·경고0**. `scenenote-verify-q06pwehg/{typecheck.log,lint.log,summary.json}`.
- 첫 타입 검사에서는 새 ARIA 속성 오류가 아니라 Node `readdirSync`의 `string|Buffer` 추론4건이 나왔다. T-16의 옵션에 기존 기본값과 같은 **`encoding: "utf8"`**을 명시해 문자열 overload를 선택했다. 타입 단언·any·검사 완화는 추가하지 않았다. 최종 테스트/타입/린트를 다시 통과했다. 최초 로그 `scenenote-verify-2erf4qdt/typecheck.log`.
- 웹 `npm run build` export **exit0**: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-2erf4qdt/build.log`. 이후 앱 코드는 바꾸지 않았고 T-16의 encoding 명시와 문서만 정정했다.
- 설치된 실제 RN-web0.21.2 + ReactDOMServer 격리 검증 **27개 통과**. 실제 설정·SegmentedControl·SeasonSelector·LoadingSkeleton의 DOM을 직렬화해 checkbox10개와 true/false, selected+pressed, expanded=false, busy/disabled, current-page 예외, undefined 생략을 확인했다. 기존 grouped state의 웹 DOM 누락도 재현했다. 훅/라우터/아이콘/safearea 경계만 모의로 치환했고 네트워크·브라우저0이다. 실제 이벤트 전환·낭독·시각 QA와는 구분한다. `/tmp/scenenote-75-dom-ssr-{fixture.mjs,final.log,report.json}`. 최종 소스 해시 일치.

### 4. 추가 테스트 ID와 이름

모두 `scripts/a11yAriaStateGuard.test.ts`에 있다. 검사기는 RN/Supabase 모듈을 가져오지 않는 순수 문자열 함수, 저장소 테스트는 node:fs만 읽는다.

| ID | 실제 이름 |
|----|-----------|
| T-1 | 75 T-1: finds an opening tag and its first line |
| T-2 | 75 T-2: arrow functions and comparisons inside braces do not end a tag |
| T-3 | 75 T-3: quoted and template text may contain greater-than characters |
| T-4 | 75 T-4: skips comparisons and closing tags while keeping multiline start lines |
| T-5 | 75 T-5: reports the source line of multiline accessibilityState |
| T-6 | 75 T-6: finds object keys and comments outside JSX once per source line |
| T-7 | 75 T-7: selected buttons need a pressed or current attribute |
| T-8 | 75 T-8: a selected button with pressed state has no violation |
| T-9 | 75 T-9: conditional spread state names satisfy the button guard |
| T-10 | 75 T-10: aria-current exempts the selected button from pressed state |
| T-11 | 75 T-11: selected radios require matching checked state |
| T-12 | 75 T-12: selected tabs already have the intended web state |
| T-13 | 75 T-13: recognizes single-quoted role attributes |
| T-14 | 75 T-14: dynamic roles are not guessed by the static guard |
| T-15 | 75 T-15: diagnostics retain the file and trim snippets to at most 120 characters |
| T-16 | 75 T-16: app and src have no obsolete or incomplete ARIA state props |

### 5. 보충 위치 / E-9 / E-2

신규 `aria-pressed`25곳과 `aria-checked`1곳의 실제 속성 줄이다. 기존 값 표현식과 동일하며 역할·라벨은 바꾸지 않았다.

| 속성 | 위치 |
|------|------|
| `aria-pressed` | `app/(tabs)/library.tsx:484` |
| `aria-pressed` | `app/(tabs)/library.tsx:517` |
| `aria-pressed` | `app/(tabs)/library.tsx:588` |
| `aria-pressed` | `app/(tabs)/library.tsx:643` |
| `aria-pressed` | `app/(tabs)/library.tsx:655` |
| `aria-pressed` | `app/library/photo-import.tsx:239` |
| `aria-pressed` | `app/library/photo-import.tsx:273` |
| `aria-pressed` | `app/people/[id].tsx:796` |
| `aria-pressed` | `app/search.tsx:695` |
| `aria-pressed` | `src/components/common/GenreFilterChips.tsx:70` |
| `aria-pressed` | `src/components/common/SegmentedControl.tsx:27` |
| `aria-pressed` | `src/components/common/YearSelect.tsx:61` |
| `aria-pressed` | `src/components/content/CastSection.tsx:12` |
| `aria-pressed` | `src/components/content/ContentSearchBar.tsx:377` |
| `aria-pressed` | `src/components/content/ContentSearchBar.tsx:404` |
| `aria-pressed` | `src/components/content/EpisodeProgressCard.tsx:217` |
| `aria-pressed` | `src/components/content/PopularRecommendationSection.tsx:167` |
| `aria-pressed` | `src/components/content/SeasonSelector.tsx:78` |
| `aria-pressed` | `src/components/content/WatchProviderList.tsx:88` |
| `aria-pressed` | `src/components/content/WatchStatusControl.tsx:13` |
| `aria-pressed` | `src/components/content/WatchStatusControl.tsx:19` |
| `aria-pressed` | `src/components/pins/PinComposer.tsx:304` |
| `aria-pressed` | `src/components/pins/PinFilterPanel.tsx:20` |
| `aria-pressed` | `src/components/pins/PinListCard.tsx:30` (기존 조건 스프레드 안) |
| `aria-pressed` | `src/components/pins/PinViewToggle.tsx:23` |
| `aria-checked` | `src/components/content/EpisodeProgressCard.tsx:252` |

- **E-9 1곳:** `src/components/pins/TagChip.tsx:20`의 `accessibilityRole={onPress ? "button" : undefined}`를 그대로 유지했다. selected/disabled는 D-2로 옮겼지만, 역할을 추측해 pressed를 보충하지 않았다. 동적 `Container`와 `onPress={disabled ? undefined : onPress}`의 기존 동작도 보존했다. 이 분기의 실제 웹 역할/비활성·선택 낭독은 수동 확인 대상이다.
- **E-2 충돌0:** 같은 의미의 기존 ARIA가 있던8키를 대조해 모두 동일했다. 인증4개 화면의 busy, LoadingSkeleton busy, ContentSearchBar checked/disabled, RecommendationExclusionSheet checked는 기존 속성만 유지하고 중복 추가하지 않았다. 값 불일치로 중단한 곳은 없다.
- 기존 pressed5곳(`app/search.tsx`2, `app/(tabs)/library.tsx`1, LibraryFilterBottomSheet1, LibraryStatusFilter1)과 하단 탭의 current-page1곳은 그대로다. radio는 selected를 유지하면서 checked만 보충했다.
- 전체 근거: `/tmp/scenenote-75-{inventory,app-report,shared-report,content-report,positions,ast-report}.json`.

### 6. 설계 결정과 UI 규칙 / 완료 조건의 한계

- **D-1~D-6 변경 또는 변경 필요사항 없음.** `docs/00_ui_style_rules.md`의 UI-4.4·4.7·13.2·15 해당4문장을 명세8.1 그대로 반영했다(명세의 Markdown 중첩 코드 이스케이프를 해제한 문장과 일치). 다른 규칙/과거 명세는 바꾸지 않았다.
- **명세 DoD의 전체파일 UI-13.2 결과0줄 조건은 미충족이다.** 시작 시 대상45파일에 이미 색·글꼴320줄과 `Alert.alert`7줄, 합계327줄이 있었다. 이후에도 **320/7로 동일**, 이번 추가 위반은0이며 해당 기존 줄의 내용도 바꾸지 않았다. D-4의 스타일·문구·동작 변경 금지와 범위 밖 “김에 고치기” 금지를 지키기 위해 기존 위반을 정리하지 않았다. 이 결과를 전체 검사0이라고 보고하지 않는다.
- 기존 Alert7곳: `app/(tabs)/pins.tsx`2, `app/library/photo-import.tsx`4, `src/components/content/PopularRecommendationSection.tsx`1. 기존 토큰/Alert 목록과 추가줄 검사 `/tmp/scenenote-75-{preexisting-ui,ui-scope-report}.json`.
- 소스 수정은 명세11장의45파일, 새 검사기2파일, 문서2파일뿐이다. 기존 docs/74 작업과 사용자의 AGENTS/목차/명세75는 보존했다. 기존 테스트 파일 변경0, DB/Edge/의존성 변경0. `git diff --check` 통과.

### 7. 수동 확인 M-1~M-7 / 후속 작업

| ID | 플랫폼 | 실행 여부·사유 / 별도 근거 |
|----|--------|----------------------------|
| M-1 | 웹 | **미실행.** 사용자 브라우저·로그인 세션을 조작하지 않았다. 실제 설정 컴포넌트 SSR은 체크박스10개와 선택 true/false를 확인했으나 로그인된 실제 페이지/클릭은 미확인이다. |
| M-2 | 웹 | **미실행.** 브라우저를 열지 않았다. 실제 SegmentedControl SSR의 selected+pressed, 전체 저장소 정적 R-2/R-3 위반0을 확인했지만 /search 이벤트 전환은 미확인이다. |
| M-3 | 웹 | **미실행.** 현재 탭/시즌을 실제 조작하지 않았다. current 예외 소스 보존·SSR current만 출력·SeasonSelector 초기 expanded=false는 확인했으나 펼침 이벤트는 미확인이다. |
| M-4 | 웹 | **미실행.** 브라우저 클릭을 하지 않았다. 실제 스켈레톤 busy와 RN-web disabled/busy DOM, tabIndex=-1은 SSR 확인. 실제 눌림 차단은 미확인이다. |
| M-5 | 웹375·1440 | **미실행.** 화면을 열지 않아 실제 배치/시각 비교를 하지 않았다. 45파일 AST의 스타일·레이아웃·라벨·구조 원형은 확인했다. |
| M-6 | iOS 세로 | **미실행.** 시뮬레이터·VoiceOver·Inspector를 실행하지 않았다. 설치 RN Pressable/View의 ARIA→기존 상태 병합 코드와139개 기존 키의 표현식 동치는 확인했지만 실제 낭독은 미확인이다. |
| M-7 | iOS 세로 | **미실행.** 기기·Inspector를 실행하지 않았다. disabled prop을 그대로 보존했지만 실제 “흐리게 표시됨” 낭독·터치 차단은 미확인이다. |

Android 실기기/낭독도 미실행이다. 로그인된 웹에서 M-1~M-5, iOS에서 M-6~M-7과 E-9의 동적 TagChip을 사람이 확인해야 한다. 기존 토큰/Alert를0으로 만드는 작업에는 이번 D-4와 별개 범위 결정이 필요하다. DB migration·Edge 배포는 필요 없고 실행하지 않았다. 이번 세션에서 브라우저·시청 앱·개발 서버를 열거나 종료하지 않았다.

### 웹 실제 화면 확인 (Claude, 2026-11-18)

로그인된 앱 내 브라우저, 로컬 8081(운영 Supabase)에서 DOM 속성으로 확인했다. 시험 중 바꾼 구독 값은 원래(미설정)로 되돌렸다.

| ID | 결과 | 확인 내용 |
|----|------|-----------|
| M-1 | **통과** | `/settings/subscribed-otts` checkbox 10개 모두 `aria-checked`. 넷플릭스 클릭 시 `"true"`, 다시 클릭 시 `"false"` |
| M-2 | **통과(단서)** | `/search` 보기 전환 "갤러리" `aria-selected="true"`+`aria-pressed="true"`. `/search`에서 `[role=button][aria-selected]:not([aria-pressed]):not([aria-current])` 0개. 단 `/library`에서는 하단 탭의 현재가 아닌 5개(`aria-current` 없음, `aria-selected="false"`)가 이 조회에 걸린다 — 명세 E-4 예외의 의도된 결과이며 결함 아님 |
| M-3 | **통과** | 하단 탭 현재 "라이브러리로 이동" `aria-current="page"`+`aria-selected="true"`, `aria-pressed` 없음. 라이브러리 "필터" `aria-expanded` `false→true` |
| M-4 | **통과(속성)** | `/search`에 `aria-busy` 4개·`aria-disabled="true"` 1개 출력. 비활성 버튼 터치 차단은 기존 `disabled` 속성 유지로 변화 없음 |
| M-5 | 미실행 | 속성만 바뀌어 배치 영향은 없다고 보고 시각 비교는 하지 않음 |
| M-6·M-7 | 미실행 | iOS 시뮬레이터 미실행 |

콘솔 경고·오류 0건. 보완 후보: ① `role="button"`의 `aria-selected`는 ARIA 규격상 허용되지 않는 속성이다(`/library` 22개, axe `aria-allowed-attr` 대상). 낭독기는 무시하고 `aria-pressed`가 상태를 전달하므로 동작 문제는 없다(명세 D-3의 앱 동일성 결정에 따른 결과). ② E-9 `TagChip`은 `onPress`+`selected`로 쓰면 웹에 `aria-pressed`가 없다. 현재 사용처 3곳(`app/pins/[id].tsx:75`, `PinTimelineItem.tsx:70`, `PinComposer.tsx:280`)은 모두 `onPress`·`selected`를 넘기지 않아 실제 영향은 없다. ③ `ContentSearchBar.tsx:68` JSX 속성 사이 빈 줄, 여러 파일에서 `aria-*` 여러 개를 한 줄에 둔 서식 불일치(동작 무관).

## 내 구독 OTT (docs/74, 2026-11-17)

- 상태: **구현·자동 검사 통과. 사용자 승인 후 운영 DB 적용·로컬 웹8081 반영 완료, 웹 화면 검증 완료(11절, 2026-11-18). iOS·Android·M-8 미확인.** [74](74_subscribed_ott_spec.md) 전체와 D-1~D-12를 따라 프로필의 구독 설정, 보러가기 우선 표시/초기 탭, 작품 상세 히어로의 시청 행동만 구현했다. 확인된 구독 제공처가 없을 때 애니의 라프텔은 “찾기”로만 연결한다. 검색·추천·홈·시청 제공처 조회 정책·Edge는 그대로다. 구현 검증 중에는 브라우저·앱·Expo 서버를 실행하거나 조작하지 않았다. 후속 “적용되게 전체 적용해줘” 요청으로 아래 운영 migration과 로컬 서버를 반영했다. 사용자 구독 값·감상 기록·secret·Edge·커밋/푸시는 변경하지 않았다.
- 시작: root `/Users/youngilkim/SceneNote`, `main` `519ddc7`. 시작 변경은 사용자 편집 `AGENTS.md`·`docs/README.md`와 미추적 명세74였다. `/tmp/scenenote-74-start-{snapshot.json,status.txt}`로 시작 상태를 기록하고 해당 변경을 보존했다. `scenenote-verify`와 Node24를 사용했으며 의존성·전역 런타임/환경 파일은 변경하지 않았다.

### 1. STEP 1 실제 실패 출력

- 기준선 **1769/1769**: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-z460h6q0/{test.log,summary.json}`.
- 테스트만 먼저 작성한 전체 실행은 **1802개 중1769 통과·33 실패**였다. 신규 T-1~T-33 모두 모듈 없음으로 각각 실패했고 기존 테스트는 전부 통과했다. 각 테스트 본문에서 dynamic import하여 파일 전체 실패 1개로 축약하지 않았다. `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-tmg4az2w/{test.log,summary.json}`, `/tmp/scenenote-74-red-coverage.json`.

대표 실제 출력(세 테스트 모두 `ERR_MODULE_NOT_FOUND`):

```text
✖ 74 T-1: non-array saved values normalize to an empty subscription
✖ 74 T-16: an actionable subscribed provider supplies the existing link and Korean label
✖ 74 T-32: rapid choices coalesce into the first save and one latest-value save
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/Users/youngilkim/SceneNote/src/utils/subscribedOtt' imported from /Users/youngilkim/SceneNote/src/utils/subscribedOtt.test.ts
```

### 2. 테스트 before / after

- **1769/1769 →1802/1802**, 신규33·실패0·skip0. 기존 테스트 파일 변경0. 명세의 모든 다중 입력·안정 정렬/새 배열·연속3토글 저장2회 사례를 포함했다.
- 최종 전체 검사 로그: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ze72fwti/test.log`, 같은 폴더 `summary.json`.
- 추가 격리 실행(테스트 개수에 합산하지 않음): 실제 service/hook + 설치 QueryCore **60개**, 실제 설정/계정 행/WatchNowButton 렌더 **30개**, 실제 WatchProviderList **44개** 통과. 다중 observer의 단일 저장 큐·마지막 값 병합, 첫/둘째 저장 실패 rollback·한국어 토스트, 세션 대기 중/응답 뒤 계정 변경·cache.clear 방어, 조회 실패 시 캐시가 있어도 groups[], 플래그false/로그아웃 조회·명시refetch·저장0을 확인했다. 원본/현재 WatchProviderList의 기본 속성 **8상태**는 스타일·텍스트·접근성을 포함한 렌더 결과가 동일했다. 각 fixture는 React/RN/SDK 경계를 모의로 격리했고 네트워크0이다. 실제 화면·실기기·운영 저장 증거가 아니다.
- 증거: `/tmp/scenenote-74-{storage,ui,watchproviders}-report.json` 및 같은 이름의 `*-fixture.mjs`/로그. 보고서의 소스 해시가 최종 파일과 일치한다.

### 3. 타입·린트·빌드 / SQL

- 전체 `npm run lint`와 웹 `npm run build` **exit0**. 위 `ze72fwti` 폴더의 `lint.log`, `build.log`. 웹 export는 성공했고 기존 Expo 강제 종료 안내가 있었으며 브라우저/서버를 띄우지 않았다.
- 최초 `typecheck`는 새 설정 경로가 기존 `.expo/types/router.d.ts`에 없어 TS2345 두 건으로 실패했다. 설치된 Expo Router의 실제 `regenerateDeclarations`를 서버 없이 실행해 생성 타입만 갱신했다. 앱에 캐스트/타입 우회를 추가하지 않았다. 이후 `npm run typecheck` **exit0**: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-pngo4f0f/{typecheck.log,summary.json}`. `.expo`는 생성 산출물이며 추적 구현 파일을 추가하지 않았다.
- SQL은 CLI2.75의 `migration new profile_subscribed_otts`로 만든 새 파일을 명세의 `20261117062800_profile_subscribed_otts.sql` 이름에 맞춘 뒤 7장 전문을 그대로 기록했다. **구현 검증 시에는 운영 적용하지 않았고, 이후 사용자 승인으로 아래 9절에서 적용했다.** 임시 PGlite PostgreSQL에서 운영과 같은0001~0022+정합성3개 기반으로 새 SQL **20개** 검증 통과: 기존 프로필/이름/검색필터 보존, 기존/신규 계정 빈 기본값, 소유자 조회/upsert, 타인 쓰기 거절, anon 비공개, 기존 RLS/정책 불변, 20개 허용/21개 거절/null 거절, 미래 키 DB 허용. 실제 Supabase/PostgREST를 대신하지 않는다. `/tmp/scenenote-74-sql-{fixture.mjs,fixture.log,report.json}`.

### 4. 추가 테스트 ID와 이름

이름은 `src/utils/subscribedOtt.test.ts`의 실제 이름이다.

| ID | 이름 |
|----|------|
| T-1 | 74 T-1: non-array saved values normalize to an empty subscription |
| T-2 | 74 T-2: saved values are trimmed, lowercased, deduplicated and validated |
| T-3 | 74 T-3: subscriptions use the catalog order with Laftel last |
| T-4 | 74 T-4: the ten service groups retain their names, order and matching contract |
| T-5 | 74 T-5: toggling adds or removes a known group and ignores unknown groups |
| T-6 | 74 T-6: provider ids resolve advertising variants and reject unknown ids |
| T-7 | 74 T-7: subscribed services match flatrate and free provider variants |
| T-8 | 74 T-8: rental and purchase do not count as subscribed availability |
| T-9 | 74 T-9: subscription sorting is stable within both groups and does not mutate input |
| T-10 | 74 T-10: rental and unset subscriptions preserve order in a fresh array |
| T-11 | 74 T-11: a subscribed free provider wins over unrelated flatrate providers |
| T-12 | 74 T-12: a subscribed flatrate provider wins over a subscribed free provider |
| T-13 | 74 T-13: unavailable subscriptions retain the existing rental fallback |
| T-14 | 74 T-14: a rental listing cannot select a subscribed provider tab |
| T-15 | 74 T-15: no providers or no subscriptions produce no watch action |
| T-16 | 74 T-16: an actionable subscribed provider supplies the existing link and Korean label |
| T-17 | 74 T-17: missing or malformed links skip candidates and allow a later free service |
| T-18 | 74 T-18: a Disney home link is labeled as opening the service |
| T-19 | 74 T-19: subscribed rental providers do not produce a watch action |
| T-20 | 74 T-20: unavailable matchable subscriptions get a qualified availability note |
| T-21 | 74 T-21: Laftel-only, unset and empty provider results do not assert unavailability |
| T-22 | 74 T-22: an empty subscription summary says unset |
| T-23 | 74 T-23: summaries use catalog order and count services after the first two |
| T-24 | 74 T-24: the summary includes the unmatchable Laftel subscription |
| T-25 | 74 T-25: Laftel uses only the separate search action |
| T-26 | 74 T-26: confirmed subscribed availability wins over Laftel search |
| T-27 | 74 T-27: a Laftel action needs both the subscription and a nonempty anime search URL |
| T-28 | 74 T-28: unrelated providers do not suppress the subscribed Laftel search |
| T-29 | 74 T-29: a pending save prevents another write |
| T-30 | 74 T-30: normalized equal saved and desired sets need no write |
| T-31 | 74 T-31: a changed desired set writes only normalized known groups |
| T-32 | 74 T-32: rapid choices coalesce into the first save and one latest-value save |
| T-33 | 74 T-33: save states use fixed Korean status text |

### 5. UI-13.2와 범위 확인

- 명세의 네 파일 대상 색·글꼴 grep **출력0줄**(일치 없음 exit1), `Alert.alert` grep **출력0줄**. 작품 상세·프로필은 시작 snapshot 대비 추가 줄만 검사해 위반0.
- 명세의 `git status --short supabase/functions app/search.tsx "app/(tabs)/index.tsx" src/components/home src/utils/recommendationPresentation.ts src/utils/watchProviderDisplay.ts src/utils/watchProviderLookup.ts src/hooks/useWatchProviders.ts src/services/profile.ts`는 **출력0줄**. `getProfile` 파일·기존 테스트 파일은 시작 SHA와 같다. `/tmp/scenenote-74-source-audit.json`.
- `git diff --check` 통과. 허용 파일만 구현했고 AGENTS의 사용자 편집은 추가로 고치지 않았다. 프로필 통계 select에 새 칼럼을 넣지 않았다. 새 migration은 명세7장과 전문 일치한다.

### 6. 수동 확인 M-1~M-12

아래는 구현 검증 당시의 결과다. 이후 DB 적용과 로컬 서버 반영을 마쳐도 로그인된 화면·실기기 수동 검증은 실행하지 않았으며, 아래 미실행 상태는 유지한다.

| ID | 플랫폼 | 실행 상태·사유 / 보완 근거 |
|----|--------|---------------------------|
| M-1 | 웹1440 | **화면 미실행.** 운영 migration 미적용, 브라우저/로그인 조작 안 함. 설정 렌더·10칩·직렬 저장은 격리 확인, 실제 저장 유지 미확인. |
| M-2 | 웹1440 | **화면 미실행.** 운영 migration 미적용, 브라우저 안 함. 제공처/링크 선택과 실제 카드 우선 표시 검증, 히어로 클릭/새 탭은 미확인. |
| M-3 | 웹1440 | **화면 미실행.** 운영 migration 미적용. 내 OTT 없음 문구·카드 렌더를 격리 확인, 실제 작품 화면 미확인. |
| M-4 | 웹1440 | **화면 미실행.** 운영 migration 미적용. 기존 시즌 응답 guard와 Laftel-only fallback 유지·렌더 확인, 실제 시즌/라프텔 이동 미확인. |
| M-5 | 웹375 | **화면 미실행.** 브라우저 안 함. 375/768/1440 설정 컨테이너·안전 여백·44터치 스타일은 격리 확인, 실제 넘침/히어로 스크롤 양 미측정. |
| M-6 | 웹1440 | **화면 미실행.** 브라우저 안 함. 새 칼럼 없음·조회 오류의 groups[]와 설정 고정 오류/재시도를 격리 확인, 기존 getProfile 소스 동일. 실제 화면은 미확인. |
| M-7 | 웹1440 | **화면 미실행.** 브라우저/운영 기록 변경 안 함. 첫/둘째 저장 실패에 lastSaved 복구·토스트1회·대기 폐기를 실제 훅 fixture 확인, 실제 오프라인 전환 미확인. |
| M-8 | 웹1440 | **화면 미실행.** 실제 로그아웃/계정 변경 안 함. 세션 대기·cache.clear/이전 응답·다중 observer 계정 격리는 실제 훅/service fixture 확인. |
| M-9 | 웹1440 | **화면 미실행.** 운영 migration 미적용. 준비된 빈 구독의 등록 안내·설정 이동 callback만 카드 fixture 확인. |
| M-10 | 웹1440 | **코드 검사 통과, 화면 미실행.** 검색·추천·홈 파일 변경0, 실제 화면은 브라우저를 열지 않아 미확인. |
| M-11 | iOS 세로 | **미실행.** 실기기/시뮬레이터 실행 안 함, migration 미적용. 실제 홈 인디케이터·글자1.3배·OTT 유니버설 링크 미확인. |
| M-12 | iOS 세로 | **미실행.** 실기기/시뮬레이터 실행 안 함, migration 미적용. 애니에만 Laftel 검색 주소를 전달하는 연결은 코드 확인, 실제 OS 이동 미확인. |

Android 실기기/에뮬레이터도 미실행이며 공유 코드의 타입·스타일/접근성 계약만 확인했다. 수동 시각 검증을 완료로 표시하지 않는다.

### 7. 설계 결정

D-1~D-12 변경 또는 변경 필요사항 **없음**. 저장은 QueryClient+계정+현재 Query 객체별 공유 controller로 직렬화하며 판단은 `nextSubscribedOttWrite`를 사용한다. SDK 세션은 실제 인증을, UI의 시작 계정은 쓰기 문맥 확인만 맡는다. 라프텔은 matchable=false와 찾기 문구를 유지한다. D-8에 따라 첫 조회뿐 아니라 수동 제공처 갱신 중에도 히어로 버튼을 숨긴다.

### 8. 후속 작업 상태

1. 사용자 “적용되게 전체 적용해줘” 승인 후 **운영 DB migration 적용 완료**. 실제 버전 `20261117062800`으로 이번 새 로컬 파일명을 맞췄으며 SQL 전문/SHA256은 변하지 않았다. 0023·0024는 적용하지 않았다.
2. 실제 로그인된 화면 M-1~M-12·Android의 안전 영역·확대·OS 링크 확인은 남아 있다. 브라우저와 시청 앱은 조작하지 않았다.
3. **Edge Function 재배포 불필요, 실행0회.** 로컬 Expo 웹은 아래 9절처럼8081에 반영했다. 별도 운영 웹 호스팅·네이티브 스토어/EAS 연결 설정은 이 저장소에서 확인되지 않아 새 배포 대상을 임의로 만들지 않았다.

### 9. 운영 적용·로컬 앱 반영 (2026-11-17)

- 현재 연결 프로젝트 `pstkeooflscvtaxxrwdf`와 후보 소스/SQL 해시를 확인한 뒤 Supabase 플러그인으로 **`profile_subscribed_otts` 한 개만** 적용했다. 적용 전 칼럼/제약은 없었고 기존 이력은0001~0022+정합성3개였다. 도구가 기록한 운영 버전은 **20261117062800**(KST15:28)이다. 승인 SQL과 운영 `schema_migrations.statements`가 전문 일치한다. SHA256 `693de644dac6d3c0eaf4e49bb8671a901a2cb81cb57edef702745dad53fc5aee`.
- 읽기 전용 운영 사후 검사 **11개 전부 통과**: 이력1개/SQL일치/text[]/NOT NULL/빈 배열 기본값/20개 제한/제약 validated/RLS 켜짐/기존 owner 정책3개 불변/Edge15개 버전·JWT·번들 불변/보안 advisor 전후 동일. 기존 보안 advisor 항목과 링크는 [73 운영 기록](#운영-반영-완료와-남은-설정)에 있다. 새 권한·함수·트리거·secret은 만들지 않았다.
- 실제 PostgREST에 anon 공개 키로 `profiles?select=subscribed_otts&limit=0`를 요청해 **HTTP200·반환 사용자행0**을 확인했다. 새 칼럼이 Data API에 반영됐다는 확인이며 실제 계정의 읽기/저장 성공 검증은 아니다. 사용자 구독/감상/핀 값을 임의로 변경하지 않았다.
- 프런트엔드 대상 확인: `.vercel/project.json`, `.openai/hosting.json`, `eas.json`, GitHub 배포 workflow, EAS projectId가 없었고, 정식 웹 주소도 확인되지 않았다. 기존 실행 경로는 `.vscode/tasks.json`의 로컬 Expo8081이다. 시작 전8081 LISTEN은 없었다.
- 설치된 Expo CLI→better-opn 코드에서 `BROWSER=none`이 브라우저 실행을 건너뛰는 것을 먼저 확인했다. **`PATH=/opt/homebrew/opt/node@24/bin:$PATH BROWSER=none EXPO_NO_TELEMETRY=1 npm run web -- --port 8081 --localhost --clear`**로 로컬 앱 서버만 시작해 계속 실행 중이다. 다른 포트·브라우저·시청 창은 열거나 닫지 않았다. 기존 의존성 버전 안내는 실행 로그에 남았고 이번에 업그레이드하지 않았다.
- headless HTTP 검증: `/status`는 packager running, `/settings/subscribed-otts` **200**, 해당 페이지가 참조하는 현재 앱 번들 **200**. 번들에 “구독 중인 OTT”, `subscribed_otts`, “라프텔에서 찾기”, “구독 OTT 등록”이 포함됐다. JS를 브라우저에서 실행한 화면 확인은 아니다. 실제 사용하는 탭을 새로고침한 뒤 **프로필 → 구독 중인 OTT**에서 설정하면 된다.
- 증거: `/tmp/scenenote-74-{deployment-report,schema-before,schema-after,advisors-before,advisors-after,api-schema-check,live-web}.json`. 코드/SQL 내용은 기존 전체1802개·타입·린트·웹 export·격리 검증 이후 바꾸지 않았으며 이번에는 migration 이름과 적용 기록만 정렬했다. 새 서버는 Node24로 실행하고 전역 설정/환경 파일을 수정하지 않았다.

### 10. 후속 리뷰 — useCallback 의존성 경고 정정 (2026-11-17)

- 리뷰에서 지적한 `src/hooks/useSubscribedOtts.ts:140` 경고를 실제 린트로 재현했다: `React Hook useCallback has a missing dependency: 'query'`(**오류0·경고1**). `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-9_umkab9/lint.log`.
- Query 결과 객체에서 바인딩된 `refetch`를 `refetchQuery`로 분리하고 callback 본문/의존성이 같은 함수 참조를 쓰게 했다. 설치된 QueryObserver의 바인딩 구현을 확인했으며 `enabled` 방어·계정별 키·저장 큐·D-1~D-12는 그대로다. 코드 변경은 이 훅의 해당3줄뿐이고 기존 테스트·화면·서비스·DB·Edge는 변경하지 않았다.
- `scenenote-verify` 재검사: **테스트1802/1802, 타입 통과, 린트 오류0·경고0**. 로그와 실제 명령: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-ej4y27bc/{test.log,typecheck.log,lint.log,summary.json}`. 실제 저장 훅/서비스+QueryCore 격리 검증 **60개**도 다시 통과했다(`/tmp/scenenote-74-storage-report.json`, `scenenote-74-storage-lint-followup.log`). 외부 요청0, `git diff --check` 통과.
- 로그인 뒤 화면 M-1~M-12·iOS/Android 실기기는 **여전히 미확인**이다. 이번 후속 작업에서 브라우저·시청 창·서버를 조작하지 않았고 계정에 대신 로그인하거나 기록을 바꾸지 않았다. 이전 웹 export 성공과 실제 화면 검증을 구분한다. (→ 웹 분은 11절에서 확인)

### 11. 웹 실제 화면 검증 (2026-11-18)

사용자가 Claude 앱 내 브라우저 창에서 직접 로그인한 계정으로, 로컬 8081(운영 Supabase 연결)에서 확인했다. 폭은 창 기본 775px과 모바일 375px이다(1440 미측정). 시험 중 바꾼 구독 값은 끝에 **원래 상태(미설정)로 되돌렸다**.

| ID | 결과 | 확인 내용 |
|----|------|-----------|
| M-1 | **통과** | 프로필 "구독 중인 OTT, 미설정" → 설정 화면, 칩 10개. 넷플릭스·티빙 연속 클릭 후 "저장했어요.", 뒤로 가면 "넷플릭스 · 티빙", 새로고침 후 유지 |
| M-2 | **통과** | 오징어 게임 시즌 2: 진입 후 약 2.5초 동안 버튼 없음 → "넷플릭스에서 보기". 누르면 `window.open(넷플릭스 검색 주소, "_blank", "noopener")`. 보러가기 정액제 넷플릭스 + "내 OTT" |
| M-3 | **통과** | 무빙(디즈니+만): 히어로 버튼 없음, "구독 중인 OTT에서는 아직 제공 정보를 찾지 못했어요." |
| M-4 | **통과(라프텔 분)** | 라프텔만 구독, 진격의 거인 시즌 3: 히어로 "라프텔에서 찾기" → `laftel.net/search?keyword=진격의 거인 3기`. 시즌 제공 정보 미확인 작품으로 다른 시즌 제공처 버튼이 생기지 않는지는 별도 작품으로 확인 못 함 |
| M-5 | **통과** | 375: 칩 줄바꿈·넘침 없음, "넷플릭스에서 보기" 하단 403px(스크롤 없이 보임), `scrollWidth` 375. 제공처 이름 줄임표 상황은 재현 작품 없음 |
| M-6 | **해당 없음** | 운영 migration이 이미 적용돼 "적용 전" 상태를 만들 수 없음 |
| M-7 | **통과** | 프로필 쓰기 요청만 실패시키도록 fetch를 가로채고(오프라인 대용) 쿠팡플레이 클릭: 칩 원복, 상태 줄과 오류 토스트 "구독 OTT를 저장하지 못했어요. 잠시 후 다시 시도해 주세요." |
| M-8 | **미실행** | 두 번째 계정 없음 |
| M-9 | **통과** | 구독 전부 해제 후 무빙: 등록 안내 + "구독 OTT 등록" → `/settings/subscribed-otts` |
| M-10 | **부분** | 검색 결과·추천 로딩 화면이 기존과 같게 동작. 홈 이어보기는 보지 않음 |
| M-11 | **미실행** | iOS 시뮬레이터 미실행 |
| M-12 | **웹으로 대체 확인** | 라프텔만 구독 시 애니(진격의 거인)에만 "라프텔에서 찾기", 비애니(무빙)는 버튼 없음. iOS OS 이동은 미확인 |

- 확인 중 발견(이번 기능 결함 아님, 앱 전체 기존 문제): 웹에서 `accessibilityState={{ checked }}`/`{{ selected }}`가 `aria-checked`·`aria-selected`로 출력되지 않는다(react-native-web 0.21, 화면 전체에서 해당 속성 0개). 화면 낭독기가 칩·탭의 선택 상태를 읽지 못한다.
- 콘솔에 400 응답 2건이 기록됐으나 설정·상세·검색 화면을 다시 열어 재현되지 않았고 요청 주소는 특정하지 못했다.

## 프로젝트 정합성 보완 (docs/73, 2026-11-16)

- 상태: **결함 11건 코드 보완·자동 검사 완료. 사용자 승인 후 운영 migration 3개·함수 7개 반영 완료, 실제 웹/iOS/Android 화면 미확인.** 사용자의 “문제점 보완해줘”에 따라 [73](73_project_integrity_fixes_spec.md)을 구현했다. 브라우저·시청 앱·Expo 서버를 열거나 조작하지 않았고 실제 계정의 감상/핀/공유 기록도 검증용으로 쓰지 않았다. 기존 docs/71·72 변경을 보존했으며 커밋/푸시는 하지 않았다.
- 시작 경로/root는 `/Users/youngilkim/SceneNote`. `git status`와 소스 snapshot을 `/tmp/scenenote-integrity-start-status.txt`, `scenenote-integrity-start.json`에 보관했다. 시작 전체 검사는 **1690개 중1689 통과·1 실패**로 기존 공급자 timeout 테스트의 20ms 경계가 병렬 부하에서 실패했다. 해당 기존 파일은 격리 **54/54** 통과했고 단언/시간 제한을 바꾸지 않았다. 최종 전체 검사는 **1769/1769, 신규79개**, 실패/skip0이다.

| 결함 | 보완 |
|------|------|
| F-1 외부 ID 충돌 | TMDB movie/tv namespace를 DB unique·조회·upsert·일괄 등록 CLI/Edge에 적용. 종류 미상 숫자 ID만으로 기존 작품을 골라 상태를 바꾸지 않는다. 원시 ID·기존 UUID·감상 기록을 보존하고 반대 종류의 상세로 폴백하지 않는다. |
| F-2 인증 복원 | Zustand의 예전 session/user/loading 저장값은 무시하고 SDK의 최신 인증 이벤트/초기 조회를 따른다. |
| F-3 부분 회차 캐시 | 알려진 총 화수의 1..N 누락을 검사해 보충한다. 미정은 실제 공개 번호 배열+전체 동기화 시각을 30분 재사용한다. 기존 episode ID와 숨은 미래/레거시 행을 보존한다. |
| F-4 저장 0행 | 상태·직접 진행·시청일과 구스키마 폴백이 적용 id를 반환받아 0행이면 실패 처리한다. |
| F-5 동시 변경 복구 | 실패한 항목/필드와 작업 세대를 확인해 복구하고, 같은 항목의 더 최신 변경·다른 항목 성공·성공한 삭제를 보존한다. 오류 계정의 대기 쓰기가 끝난 뒤 활성 DB 조회로 재조정한다. |
| F-6 회차/체크 잘림 | 안정 정렬 pagination으로 끝까지 읽고 중간 오류/안전 상한은 부분 성공으로 반환하지 않는다. |
| F-7 추천 입력 잘림 | 서버의 라이브러리·피드백 입력을 페이지 단위로 끝까지 읽는다. |
| F-8 시즌 공유 | 선택한 library_item_ids의 순서·시즌·상태·화수를 보존하며 타인 등록은 거절한다. 기존 링크도 결정적으로 해석하고 삭제된 선택을 다른 시즌으로 대체하지 않는다. |
| F-9 네이티브 공유 | 공개 HTTPS origin+RN Share를 사용하고 취소는 정상 처리한다. 주소가 없으면 상대 URL 대신 안내 오류를 표시한다. |
| F-10 핀 상세 이동 | 편집 저장은 상세에 머물고 낙관적 삭제 중 폼을 유지해 삭제 성공 후 목록으로 이동한다. 이미 없는 핀도 목록 이동을 제공한다. |
| F-11 핀/태그 부분 저장 | SECURITY INVOKER RPC 한 트랜잭션으로 저장한다. 폼의 안정 UUID를 재사용해 중복 생성을 막고 같은 ID/다른 입력은 충돌로 거절한다. 실패 시 본문·태그 모두 rollback한다. |

- 선행 실패: 인증/복구16개, 공유15개, 핀14개, 공용 서버/핸들러 회귀와 UPDATE0행4개를 실제 red로 확인했다. 대표 출력은 `delayed storage must not replace the latest SDK account`（actual `old-account` / expected `new-account`）, `Cannot find module '…/libraryRollback'`, `selectSharedLibraryRows is not a function`, `Cannot find module '…/libraryWrite'`이다. 최종 경계 검토에서 추가한 일괄 등록6개도 actual `movie-123` / expected `tv-123`로 전부 실패한 뒤 수정했으며, 실제 Edge의 media_hint=tv가 movie를 선택하는 재현도 red→green으로 확인했다. 로그는 `/tmp/scenenote-integrity-{auth-rollback,share,write,server,import-id,bulk-handler-id}-red.log`와 핀 전용 red 기록에 보관했다. helper 미존재로 실패한 순수 테스트와 실제 기존 코드에서 재현한 서비스/핸들러 오류는 구분한다.
- 최종 검사: `npm test` **1769/1769**, `npm run typecheck`, `npm run lint` 모두 exit0. 웹 `npm run build` export 성공(exit0, 기존 Expo 종료 안내 있음). Edge 진입점 **16개 Deno strict/cached-only 검사 exit0**, 외부 네트워크 없이 확인했다. `/tmp/scenenote-integrity-final-{tests,typecheck,lint}.log`, `scenenote-integrity-build.log`, `scenenote-integrity-deno-all16.log`. 사용 Node24는 명령 PATH에만 지정했고 프로젝트 의존성/환경 파일은 바꾸지 않았다.
- 실제 코드 격리 검증: 라이브러리 서비스(0행/구스키마/1500행/부분·완전·미정 회차/중간 오류/상한), 인증 hydration, 메타데이터/추천 핸들러를 테스트 러너에서 실행했다. 별도 fixture는 실제 useLibrary/QueryCore mutation **20개**, 공유 handler/service **55개**, 핀 service **23개**·detail **12개** 검증 통과. 모의 경계의 외부 요청은0이며 실제 운영 요청 감소량이나 실기기 동작 확인은 아니다. `/tmp/scenenote-integrity-{library-mutation,share}-report.json`, `scenenote-pin-{atomic-service,detail}-report.json`의 소스 해시와 최종 파일이 일치한다.
- SQL: 프로젝트 의존성에 추가하지 않은 임시 **PGlite0.5.16 PostgreSQL**에서 기존 migration0001~0024+신규3개 **48개** 검증 통과. 읽기 전용 운영 목록 확인 결과는0001~0022라서 **0001~0022+신규3개** 조합도 별도로 **48개** 검증 통과했다. 0023·0024는 그 검증에서 명시적으로 제외했다. 기존 FK/UUID, 동번호 movie/tv 공존·변경 차단, RPC ACL/RLS·누락 로그인/타인·멱등성/충돌·태그 트리거 실패 원자 rollback, 새 공유 타인/빈 배열 거절·기존 링크 호환을 실제 SQL로 실행했다. 이는 hosted Supabase/PostgREST 검증을 대체하지 않는다. `/tmp/scenenote-integrity-sql/{report.json,report-base22.json,validate.mjs,validate-base22.mjs}`.
- UI 정적 검사: 이번에 추가한 화면/컴포넌트 코드에는 새 `Alert.alert`·색상/간격 토큰 위반을 추가하지 않았다. 기존 파일 전체의 과거 위반을 이번에 해결한 것으로 보고하지 않는다. docs/71·72의 D-1~D-9/D-1~D-5 동작 변경 없음. 새73의 D-1~D-8도 유지한다.

| 수동 확인 | 플랫폼 | 상태·이유 |
|-----------|--------|-----------|
| M-1 | 웹1440·375 | **미실행.** 사용자 시청을 방해하지 않도록 브라우저를 열지 않았다. 실제 로그인·동시 저장·시즌 공유·핀 이동은 미확인. |
| M-2 | iOS 세로 | **미실행.** 실기기/시뮬레이터를 실행하지 않았다. 공개 웹 origin 설정과 OS 공유 시트·취소·저장/삭제 확인 필요. |
| M-3 | Android | **미실행.** 에뮬레이터/기기를 실행하지 않았다. 공개 웹 origin 설정과 OS 공유 시트·취소·저장/삭제 확인 필요. |

### 운영 반영 완료와 남은 설정

사용자가 **“위 DB 3개·함수 7개 운영 반영”**을 승인한 뒤 2026-11-16 21:47~21:48 KST에 연결 프로젝트 `pstkeooflscvtaxxrwdf`에 반영했다. 적용 직전 후보 소스 해시·프로젝트·운영 함수 버전/번들 해시와 migration0001~0022를 다시 비교해 변경 없음을 확인했다. 승인된 DB→함수 순서로 실행했으며 secret·다른 함수·무관한 0023/0024는 변경하지 않았다.

| DB migration | 운영 이력 버전 | 원본 준비 파일 버전 |
|--------------|----------------|-------------------|
| metadata_identity_scope | 20261116124736 | 20261116114112 |
| atomic_pin_save | 20261116124742 | 20261116114134 |
| season_scoped_library_shares | 20261116124751 | 20261116114158 |

- Supabase 플러그인이 운영 적용 시 생성한 이력 버전에 맞춰 **이번에 새로 만든 로컬 SQL 3개의 파일명만 정렬**했다. 운영 `schema_migrations.statements`와 승인 SQL 전문이 일치하고 SHA256도 변하지 않았다. 향후 중복 적용을 막기 위한 정렬이며 기존0001~0024 파일은 고치지 않았다. 현재 로컬 파일은 `20261116124736_metadata_identity_scope.sql`, `20261116124742_atomic_pin_save.sql`, `20261116124751_season_scoped_library_shares.sql`이다.
- 다음 **7개만** 배포했으며 전부 **ACTIVE·verify_jwt=true**다. 다른 함수8개의 버전/번들 해시/JWT는 불변이다. 내려받은 실행 소스 **80개(함수별 중복 포함)**가 후보 전문과 정확히 일치했다. 타입 전용 `types.ts` 및 그 타입 의존 `contentCrew.ts` 7개만 번들에서 제거됐다.

| 함수 | 운영 버전 변경 |
|------|----------------|
| get-content-detail | 17 → 18 |
| add-to-library | 20 → 21 |
| fetch-episodes | 11 → 12 |
| bulk-register-netflix | 5 → 6 |
| personalized-recommendations | 25 → 26 |
| create-library-share | 3 → 4 |
| get-library-share | 3 → 4 |

- 운영 catalog 읽기 전용 검증 **34/34 통과**: 새 컬럼5·unique2·CHECK4·함수2·트리거1·RLS5·정책15. RPC/트리거 본문 MD5·인수/반환 타입·SECURITY INVOKER·빈 search_path가 승인 SQL과 일치한다. `save_timeline_pin`은 PUBLIC/anon 실행 불가, authenticated 실행 가능이다. 실제 사용자 행을 읽거나 쓰지 않았다.
- 최초 사후 probe는 trigger helper에도 anon 실행 불가를 요구해 **33/34**였다. 승인 SQL은 trigger helper의 PUBLIC 권한만 거두고, Supabase 기본 권한은 anon/authenticated에도 EXECUTE를 부여했다. 이 함수는 `RETURNS trigger`이고 직접 RPC로 호출하는 함수가 아니므로, 최종 probe는 SQL 계약에 맞춰 반환 타입·연결 트리거·INVOKER·본문·PUBLIC 권한을 검사하고 anon 금지 단언은 호출 가능한 핀 RPC에 유지했다. 구현·기존 회귀 단언을 바꾸거나 추가 운영 DDL을 실행하지 않았다. 최초/최종 결과를 모두 보관했다.
- 보안 advisor는 적용 전후 **동일**했다. 기존 service-role 전용 캐시2개의 정책 없음은 [RLS 안내](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy), 기존3함수의 [search_path](https://supabase.com/docs/guides/database/database-linter?lint=0011_function_search_path_mutable), `pg_trgm`의 [public 확장](https://supabase.com/docs/guides/database/database-linter?lint=0014_extension_in_public), `get_genre_stats`/`handle_new_user`의 [anon](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable)·[authenticated](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable) DEFINER 실행, [유출 비밀번호 보호 미설정](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)이다. 이번 승인 범위의 새 finding은 없다. 기존 항목은 이번에 설정을 변경하지 않았다.
- 증거: `/tmp/scenenote-integrity-deployment-report.json`(버전/소스/SQL 비교), `scenenote-integrity-{catalog-initial,catalog-final,migrations,functions-before,functions-after,advisors-before,advisors-after}.json`, `scenenote-integrity-postdeploy-readonly.sql`·`scenenote-integrity-postdeploy-readonly-meta.json`. 배포 전 원본7개는 `scenenote-integrity-backup-<name>.json`, 후보·의존성·SHA는 `scenenote-integrity-candidate-<name>.json`·`scenenote-integrity-candidates-manifest.json`에 보관했다.
- 새 클라이언트는 준비된 DB/서버를 사용한다. 이번 승인에는 프런트엔드 호스팅 배포·네이티브 빌드가 포함되지 않아 수행하지 않았다. 브라우저/실기기·실제 로그인 HTTP와 사용자 기록 저장 검증도 하지 않았다. 위 수동 M-1~M-3은 그대로 남는다.
- `app.config.ts.extra.publicWebOrigin`은 **null**이다. 정식 공개 웹 주소 답변 전까지 임의 도메인·localhost를 설정하지 않는다. 이 설정 전 네이티브 공유는 사용 불가 안내를 표시한다.
- 과거 TMDB 충돌로 이미 잘못 저장됐을 가능성이 있는 데이터는 추정 복구하지 않았다. 별도 읽기 전용 진단과 사용자 확인이 필요하다.

## 라이브러리 1000행 잘림·중복 조회 (docs/72, 2026-11-16)

- 상태: **앱 구현·자동 검사 통과, 실제 화면 미확인.** [72](72_library_row_limit_and_redundant_reads_fixes_spec.md) 14장 순서대로 STEP 0→실패 테스트→구현→검사를 진행했다. 시작 `pwd`·git root는 `/Users/youngilkim/SceneNote`, 기준선 **1668/1668**. `git status`와 기존 작업 파일 SHA를 `/tmp/scenenote-72-start-{status.txt,sha.json}`에 보관해 docs/71과 사용자의 명세·문서 변경을 보존했다. 명세 허용 파일 외에는 사용자 추가 승인을 받은 `scripts/libraryProgressIntegration.test.ts`의 가짜 React export 한 줄만 고쳤다. 브라우저·앱·서버를 열지 않았고 실제 계정 기록·DB·RLS·Edge·전역 Query 설정·secret·배포·마이그레이션·커밋/푸시 변경 없음.
- STEP 0: `normalizeWatchStatuses`는 `wishlist`, `watching`, `completed`, `recommended`, `not_recommended`, `dropped` 6종을 각각 그대로 보존한다(폐기 상태 배열 비어 있음, 실제 순수 함수 실행 확인). `0001_initial_schema.sql:353~359`의 연결 칼럼은 **`pin_id`**, 복합 PK `(pin_id, tag_id)`이며 후속 이름 변경은 없다. 전제 불일치 없음. `/tmp/scenenote-72-step0.log`.
- 구현: `readAllRows`가 1000행씩 끝까지 읽고 원시 페이지 길이로 종료를 판정하며 첫 id를 보존한다. 오류·50쪽 안전 상한에서는 부분 목록을 성공으로 반환하지 않는다. 라이브러리는 `updated_at desc,id asc`, 전체 핀은 `created_at desc,id asc`, 태그 핀은 `pin_id asc`로 안정 정렬한다. 선택 칼럼이 없는 구 스키마는 본 조회의 행을 버리고 폴백을 0쪽부터 다시 읽는다. 저장7곳은 `getSessionUserId`를 공유해 로컬 세션을 읽고 기존 로그인 문구·조용한 인물 보정 반환·공유의 오류 우선·소유자 필드를 유지한다. 회차 방영일은 명세의 빈 날짜 조건에 해당하는 콘텐츠만 조회하며 docs/71의 AniList 종료일 null 보존을 유지했다.
- D-1~D-5 변경 또는 변경 필요사항 없음. D-4의 즉시 빠짐은 명세에 명시된 의도된 변경이다. `useLibrary`만 계정별 전체 캐시+`useCallback` select로 바꾸었으며 mutation·snapshot·무효화 코드는 시작 SHA와 동일하다. 실제 QueryCore fixture로 즉시 빠짐·완료 탭 표시·실패 복구·계정 격리를 확인했다. 서버 필터를 쓰는 `getLibraryItems(status)` 및 공유의 `getLibraryItems("all")` 호출도 보존했다.
- STEP 1 실제 red: **1690개 중1669 통과·21 실패**, 정확히 신규 **T-1~T-21 전부 실패**, **T-22만 처음부터 통과**했다. 실제 출력: `TypeError [Error]: batchedQuery.readAllRows is not a function`, `TypeError [Error]: libraryFilters.filterLibraryItemsByStatus is not a function`, `Cannot find module '…/src/utils/sessionUser'`, `Cannot find module '…/src/utils/libraryAirDates'`. `/tmp/scenenote-72-red.log`, `scenenote-72-red-coverage.json`. 원래 `batchedQuery.test.ts`·`libraryFilters.test.ts`의 모든 줄·단언을 보존했다.
- 최종 검사: **1668/1668 →1690/1690**(신규22), 이어 `npm run typecheck`, `npm run lint` exit0. 기존 Node24.22.2를 명령에만 지정했으며 tsx 로컬 IPC가 sandbox에서 막히는 환경은 이전 작업과 같은 허용된 검사 권한으로 실행했다. 첫 구현 검사에서 기존 통합 테스트의 가짜 React에 `useCallback`이 없어 번들 실패했고, 사용자 승인 후 export 한 줄만 추가했다(기존 단언·시나리오·테스트 수 불변). 연결 select 문자열의 SDK 추론 타입은 서비스의 기존 raw-row 경계에서 명시해 타입 오류도 정정한 뒤 전체 검사를 순서대로 다시 실행했다. `/tmp/scenenote-72-{baseline,red,tests,typecheck,lint}.log`.
- 추가 검사3줄: `auth.getUser` **0줄**, 훅의 `getLibraryItems("all")` **1줄**. 보호 경로 `git status --short supabase src/lib app src/components`는 시작부터 있던 docs/71의 화면·컴포넌트8파일을 그대로 출력하므로 빈 출력이라고 보고하지 않는다. **232개 보호 파일의 시작 SHA 대비 변경0·신규0**을 확인했다(`/tmp/scenenote-72-protected-check.json`). `git diff --check` 통과. `readBatchedRows`·`QueryPage` 및 범위 밖 핀 조회2종도 원형 유지.
- 실제 코드 격리 실행: 라이브러리 서비스61개(0/1000/2500행·중복·구스키마 재시작·중간 오류·50쪽 상한·방영일 대상 및 표시·회차 저장), 실제 핀 서비스+설치 PostgREST builder33개, 실제 훅/QueryCore와 기존 mutation50개, 세션7caller+설치 AuthClient54개 검증 통과. 유효 세션은 fetch0, 만료 세션은 모의 refresh1·`/user`0, 상태6종 전환 추가 조회0, 실패 복구를 확인했다. SDK `.range`의 실제 요청은 Range 헤더 대신 **`offset`/`limit`**이며 0부터 양 끝 포함 범위다. 모든 fetch는 메모리 응답 또는 차단이며 외부 요청0, 실제 운영 감소량/저장 성공의 증거가 아니다. `/tmp/scenenote-72-library-service-report.json`, `/tmp/scenenote-72-pins-fixture/report.json`, `/tmp/scenenote-72-library-cache-report.json`, `/tmp/scenenote-72-sessions-GklNmB/report.json`.

| 수동 ID | 플랫폼 | 확인 상태·사유 |
|---------|--------|----------------|
| M-1 | 웹1440 | **코드 검사 통과, 화면 미확인.** 사용자의 시청을 방해하지 않도록 브라우저를 열지 않았다. 실제 계정 목록 수·순서·Network는 미측정. 모의 서비스의2500행·페이지별 정렬/범위는 확인. |
| M-2 | 웹1440 | **코드 검사 통과, 화면 미확인.** 실제 탭 조작 없음. QueryCore의 단일 캐시·6종 상태 전환 추가 조회0은 격리 확인. |
| M-3 | 웹1440 | **코드 검사 통과, 화면 미확인.** 사용자 계정의 상태를 임의로 바꾸지 않았다. 실제 mutation callback의 즉시 빠짐·실패 snapshot 복구는 격리 확인. |
| M-4 | 웹1440 | **코드 검사 통과, 화면 미확인.** 실제 회차/핀/감상/태그/인물을 저장하지 않았다. 서비스7곳의 소유자 필드·로그인 없음·로컬 세션/갱신은 격리 확인. |
| M-5 | 웹1440 | **코드 검사 통과, 화면 미확인.** 실제 요청·응답 행 수 미측정. 빈 날짜 대상만 조회·대상0이면 episodes0·AniList 종료일 보존은 실제 서비스 fixture 확인. |
| M-6 | 웹375 | **코드 검사 통과, 화면 미확인.** 전체·태그 핀 pagination과 null join은 실제 PostgREST/서비스 fixture 확인, 실제 계정·375화면은 미실행. |
| M-7 | 앱iOS 세로 | **코드 검사 통과, 화면 미확인.** 실기기/시뮬레이터를 실행하지 않았으며 실제 저장·당김 동작 미확인. Android도 실제 화면 미확인. |
| M-8 | 웹1440 | **코드 검사 통과, 화면 미확인.** 실제 로그아웃·다른 탭 저장을 실행하지 않았다. 세션 없음/빈 id/오류의 기존 한국어 안내 및 조용한 반환은 격리 확인. |

- 후속 작업은 실제 계정에서 M-1~M-8의 목록·Network·저장·다중 탭·네이티브 동작 확인이다. **이번 작업의 배포는 없다.**

<details>
<summary>추가 테스트 ID와 실제 이름(22개)</summary>

| ID | 파일 | 이름(`72 T-N:` 뒤) |
|----|------|-------------------|
| T-1 | batchedQuery | reads an empty result once using the default inclusive range |
| T-2 | batchedQuery | reads an empty terminal page after exactly one thousand rows |
| T-3 | batchedQuery | reads all two thousand five hundred rows in input order |
| T-4 | batchedQuery | discards earlier rows when the second page fails |
| T-5 | batchedQuery | keeps the first row per id while paginating by raw page size |
| T-6 | batchedQuery | preserves every row whose key is null, undefined, or empty |
| T-7 | batchedQuery | returns an error instead of a truncated list at the page ceiling |
| T-8 | batchedQuery | rejects invalid page sizes and maximum page counts |
| T-9 | sessionUser | missing sessions, users, or user ids do not identify a user |
| T-10 | sessionUser | a stored session returns its nonempty user id |
| T-11 | libraryFilters | all-status selection preserves the original array reference |
| T-12 | libraryFilters | status selection includes an item with multiple matching statuses |
| T-13 | libraryFilters | all six status filters preserve matching items and their original order |
| T-14 | libraryFilters | status selection returns an empty array for empty or unmatched lists |
| T-15 | libraryAirDates | a TMDB work without an air date needs episode air dates |
| T-16 | libraryAirDates | a TMDB work without an end date needs episode air dates |
| T-17 | libraryAirDates | a TMDB work with both dates skips episode air dates |
| T-18 | libraryAirDates | an AniList work with an air date never infers its missing end date |
| T-19 | libraryAirDates | an AniList work without an air date needs episode air dates |
| T-20 | libraryAirDates | episode air-date targets deduplicate season registrations in first-seen order |
| T-21 | libraryAirDates | complete-date and empty lists have no episode air-date targets |
| T-22 | batchedQuery | preserves the empty-id batch fast path without making a query |

</details>

- docs/71 재검증(2026-11-16): `npm test` 1668/1668, `typecheck`, `lint` 통과, 변경분이 D-1~D-9와 일치. 로그인 뒤 화면은 확인하지 못했다(M-2~M-4, M-7·M-8 미확인 그대로).

## 의미 없는 API 호출 차단·편의성 (docs/71, 2026-11-16)

- 상태: **앱 구현·자동 검사 통과, 수동 확인 일부 남음.** [71](71_meaningless_api_calls_and_usability_fixes_spec.md) 14장 순서대로 테스트를 먼저 썼다. D-1~D-9는 변경하지 않았다. 최종 교차 점검에서 D-3의 데이터 전제 위반을 발견해 보고했고, 사용자가 `src/services/library.ts` 한 파일을 추가 허용한 뒤 보정했다. Edge·DB·전역 Query 기본값은 그대로이며 배포·마이그레이션·커밋/푸시 없음. 시작 시 `pwd`·git root는 `/Users/youngilkim/SceneNote`; 기존 변경은 `AGENTS.md`, `docs/README.md`, `docs/development_next_steps.md`와 미추적 명세71이었다. 해당 변경을 보존하고 명세 허용 파일과 추가 승인 파일만 수정했다.
- 구현: `needsReleasedEpisodeLookup`에 1~200화 판정을 모아 상세의 불필요한 공개 회차 조회를 막는다. 카드 조회는 Kitsu 제외·완결 AniList만 앱 확정·나머지 서버 조회로 나누며, 총 화수 미정 작품은 30분 갱신을 유지한다. 전 회차 공개가 확인된 시즌만 주기 재조회를 멈춘다. 지정 7개 Edge 조회의 자동 재시도·창 복귀·재연결 재조회를 끄고 기존 `MANUAL_METADATA_QUERY_OPTIONS`를 보존했다. 홈·라이브러리·핀의 네이티브 당겨서 새로고침은 DB 조회만 실행하며 중복 당김·실패·언마운트를 처리한다. 라이브러리 최초 실패 시 오류와 빈 상태가 동시에 나타나지 않게 했다.
- 화면: 지정된 개발 용어 5곳을 교체하고, 총 화수 미정 단일 시즌은 실제 공개 회차를 분모로 진행 막대를 표시한다. 저장9/공개7은 요약9·막대7, 다중 시즌은 누적 단위를 보존한다. 숫자 입력 중 공개 목록이 도착해도 NaN을 표시하지 않는다. RN-web이 `accessibilityValue`를 DOM으로 전달하지 않는 것을 실제 화면에서 확인해 표준 `aria-valuemin/max/now`도 함께 지정했다.
- 추가 승인 보정: 기존 `enrichLibraryMetadata`는 종료일이 null이면 최근 회차의 방영일로 채웠다. 새 완결 판정에 이 값을 넣으면 총12화가 알려진 방영 중 AniList가 공개7화만 있어도 `local released12`로 고정된다. 실제 서비스→조회 계획 경로로 red를 먼저 재현한 뒤, AniList만 원본 종료일(null 포함)을 보존하도록 한 곳을 고쳤다. 진행 AniList는 remote, 실제 완결일이 있는 AniList는 local12, TMDB·TVmaze는 기존 날짜 보완 유지의4분기를 실제 변경 소스로 확인했다(외부 요청0). `/tmp/scenenote-docs71-anilist-enddate-{before-after,actual-after}.json`. 명세 D-2~D-4를 바꾼 것이 아니라 입력값의 출처 전제를 보장한 보정이다.
- STEP 1 실제 red: 전체 1668개 중 1633 통과·35 실패. 신규 **T-1~T-33 전부 실패**, **T-34만 처음부터 통과**했고, 지정 문구를 바꾼 기존 테스트 2개도 실패했다(변경 단언 3개). 실제 출력은 `TypeError [Error]: choiceContract.needsReleasedEpisodeLookup is not a function`, `actual: 'API 공개 회차 3개 · 최근 3화 · 총 화수 미정' / expected: '공개된 회차 3개 · 최근 3화 · 총 화수 미정'`, T-33 `actual: undefined / expected: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false }`. `/tmp/scenenote-71-{red,focused-red}.log`, `scenenote-71-red-coverage.json`에 기록했다.
- 최종 검사: 시작 **1634/1634** → 최종 **1668/1668**(신규34, 기존 개수·보존 단언 유지), 이어서 `npm run typecheck`, `npm run lint`, `npm run build` 모두 exit0. 기본 Node의 dylib 문제를 피해 기존 Node24.22.2를 명령에만 지정했고, `npm test`의 tsx IPC가 sandbox EPERM으로 막힌 뒤 허용된 검사 권한으로 실제 명령을 실행했다. 웹 export는 `dist` 생성 후 Expo의 종료 지연 안내가 있었지만 exit0이었다. `/tmp/scenenote-71-{baseline,tests,typecheck,lint,build}.log`.
- 추가 검사 4줄: `EDGE_LIST_QUERY_OPTIONS` 13줄(정의1+import6+사용6), 대상 3파일의 API는 기존 주석1줄만/사용자 문구0, 검색의 `외부 API` 0줄, `git status --short supabase` 빈 출력. `src/lib/query.ts` diff와 공백 오류도 없음. **수정한 UI 줄의 원문 색·숫자 폰트·Alert 호출은0**이다. 파일 전체 검사에는 HEAD부터 존재하던100줄(라이브러리25·핀2·검색37·진행카드16·공유20)이 남아 있어 전체0이라고 보고하지 않는다. 신규 일치0을 HEAD와 대조했으며, 이번 명세의 무관한 스타일/Alert 정리 금지에 따라 보존했다(`/tmp/scenenote-71-ui-token-check.json`).
- 격리 실행: 실제 훅+QueryObserver 공개 회차49개, 실제 목록 훅+QueryCore/pull72개, 실제3탭 TSX/pull92개, 진행 카드 React82개와 실제 RN-web DOM18개 검증 통과. 알려진 화수 조회 비활성·미정 공개7→8 갱신 시 저장선택7 유지·자동 저장0·settled 주기 중단·검색3쪽 focus/reconnect0·수동 재조회·실패1회·스피너/동시잠금·DB만 갱신·오류 시 기존 목록 보존을 확인했다. 이 fixture는 원격 호출·실기기 제스처의 증거가 아니다. `/tmp/scenenote-docs71-airing-observer-FR06hB/report.json`, `/tmp/scenenote-docs71-{hooks,screens}-report.json`, `/tmp/scenenote-71-progress-qa/result.json`, `/tmp/scenenote-71-progress-rnweb-qa/result.json`.

| 수동 ID | 플랫폼 | 실제 확인 / 미확인 사유 |
|---------|--------|------------------------|
| M-1 | 웹1440 | 기존 로그인 세션의 템빨(총12화) 상세 진입·새로고침 후 공개 회차 queryFn 추가 실행0, 1~12화 버튼·저장7 유지 확인. 임시 DEV 관측으로 호출 진입을 확인했으며 raw Network 건수는 별도 미수집. 관측 코드는 제거하고 원본 SHA 일치 확인. |
| M-2 | 웹1440 | **코드 검사 통과, 화면 미확인.** 완결 AniList 조건을 확정한 계정 카드로 실측하지 않았다. local 경로·남은7 표시·서버/시즌 조회 비활성은 실제 훅 fixture로 확인. |
| M-3 | 웹1440 | 검색 `사랑` 1·2·3쪽 호출까지 확인. **코드 검사 통과, 6분 후 창 복귀 화면 미확인.** 사용자가 넷플릭스 시청 중 검증 창 종료를 요청해 대기 검증을 중단하고 탭을 닫았다. 가상 시간 QueryCore의 stale3쪽 focus/reconnect 추가0·기존 데이터 보존은 별도 확인. |
| M-4 | 웹1440 | **코드 검사 통과, 차단 후 실제 화면 미확인.** 브라우저 요청 차단은 실행하지 않았다. 실제 QueryObserver fixture의 실패1회·수동 재시도는 확인. |
| M-5 | 웹375 | 전생 귀족3기: 실제 공개1~8화, `7 / 공개 8화`, `공개된 회차 8개 · 최근 8화 · 총 화수 미정`, 저장된7화 파란 선택·저장 비활성 유지. 막대88%, DOM ARIA min0/max8/now7. 문서폭375=화면폭375, API 문구 없음. `/tmp/scenenote-71-web-qa/progress-375.jpg`. |
| M-6 | 웹375 | 검색 실제 부분 실패의 지정 안내 문구 확인. 인물 탭 부분 실패·에피소드 빈 상태는 **코드 검사 통과, 화면 미확인**(해당 상태를 실제 계정에서 만들지 않음). |
| M-7 | 앱iOS 세로 | **코드 검사 통과, 화면 미확인.** `xcrun simctl` 실행 도구 없음. 네이티브 props·중복/실패/언마운트·태그 핀 분기·기존 데이터 유지는 React 격리 실행으로 확인했으며 실기기 당김 동작은 별도 확인 필요. Android도 실제 화면 미확인. |
| M-8 | 앱iOS 세로 | **코드 검사 통과, 화면 미확인.** 실기기/시뮬레이터 환경 부재로 글자1.3배·안전 영역·실제 폰트 잘림을 확인하지 못함. |

- 브라우저 QA는 대신 로그인하지 않고 기존 Chrome 세션을 사용했으며 감상·상태·등록·진행 저장 버튼은 누르지 않았다. 새 회차가 늘어도 저장된7화가 그대로임을 확인했다. viewport 복원 후 검증용3탭을 모두 닫았고, 이번 검증을 위해 시작한8081 Expo 프로세스(PID3369, 실행 명령 확인)만 종료했다. Safari·넷플릭스 탭은 직접 조작하지 않았지만 사용자가 시청 화면 꺼짐을 보고해 브라우저 검증을 종료했고 이후 재접속하지 않았다. Safari 실동작은 미확인이다. 원시 관측은 `/tmp/scenenote-71-web-qa/manual-results.json`이며 임시 관측 로그는 제품 코드에 남기지 않았다.
- 후속 작업: M-2~M-4, M-6 남은 상태, 실제 iOS/Android M-7~M-8만 확인한다. 기존 UI 토큰/Alert100줄의 전체 정리는 별도 범위다. **이번 작업의 배포는 없다.**

<details>
<summary>추가한 테스트 ID와 실제 이름(34개)</summary>

| ID | 파일 | 실제 테스트 이름 |
|----|------|------------------|
| T-1 | contentDetailView | known season and total counts do not need a released-episode lookup |
| T-2 | contentDetailView | unknown season and total counts need a released-episode lookup |
| T-3 | contentDetailView | counts above the choice limit still need released episodes |
| T-4 | contentDetailView | zero, fractional and negative counts need released episodes |
| T-5 | contentDetailView | the nullish fallback and the one-to-two-hundred boundaries avoid lookup |
| T-6 | contentDetailView | the lookup predicate and count choice mode always use the same eligibility |
| T-7 | contentDetailView | unknown-total released copy uses user-facing wording |
| T-8 | contentDetailView | released copy with a known large total omits the unknown-total hint |
| T-9 | contentDetailView | manual-entry copy explains the missing count without developer terminology |
| T-10 | contentDetailView | a known total keeps the existing progress summary and denominator |
| T-11 | contentDetailView | a single unknown-total season uses its latest published episode |
| T-12 | contentDetailView | no watched episodes produces an empty published-episode bar |
| T-13 | contentDetailView | multi-season cumulative progress does not use a season-local denominator |
| T-14 | contentDetailView | manual mode without published episodes keeps its unbounded summary |
| T-15 | contentDetailView | saved progress beyond the published frontier does not overflow the bar |
| T-16 | airingAvailability | skips completed works, movies, and unset progress |
| T-17 | airingAvailability | skips Kitsu availability requests |
| T-18 | airingAvailability | resolves completed AniList seasons locally with all episodes released |
| T-19 | airingAvailability | treats the AniList completion date as local on the same KST day |
| T-20 | airingAvailability | remotely checks AniList seasons with a future completion date |
| T-21 | airingAvailability | remotely checks ongoing AniList seasons without a completion date |
| T-22 | airingAvailability | remotely checks completed AniList seasons whose episode count is unknown |
| T-23 | airingAvailability | remotely checks AniList seasons with a malformed completion date |
| T-24 | airingAvailability | never infers TMDB or TVmaze completion from a past end date |
| T-25 | airingAvailability | remotely checks legacy items without a source API |
| T-26 | airingAvailability | shows seven unwatched released episodes from the local completed-season result |
| T-27 | airingAvailability | settles a known season when every episode is released and no next date remains |
| T-28 | airingAvailability | keeps refreshing when a known season still has unreleased episodes |
| T-29 | airingAvailability | never settles a season with an unknown final episode count |
| T-30 | airingAvailability | keeps refreshing when a next airing date remains |
| T-31 | airingAvailability | does not settle without an availability response or a released episode number |
| T-32 | airingAvailability | uses the KST calendar date across the UTC midnight boundary |
| T-33 | metadataQuery | Edge 목록 조회는 자동 재시도·창 복귀·재연결 재조회를 하지 않는다 |
| T-34 | metadataQuery | 보존: 공개 메타데이터의 기존 수동 갱신 정책을 유지한다 |

</details>

## 작품 상세 출연진 확인 후 등록 (2026-11-15)

- 사용자 요청으로 `CastSection`은 모든 배우·성우를 누르면 인물 상세로만 이동한다. 작품 상세의 직접 등록 callback/mutation과 전체 카드 pending 잠금을 제거하고 안내·접근성 라벨을 수정했다. 인물 상세 이름 옆에 `좋아하는 인물에 등록` 버튼을 추가했다. 서버 상세의 분류·이름·한글 표기·출연작을 기존 등록 훅에 전달하며, 등록 여부 조회·실패·기등록·진행 중 차단과 동기 중복 잠금을 적용했다. 조회 실패 시 재확인, 등록 실패 시 한국어 토스트로 재시도 가능하다. 검색 칩·인물 탭 등록 동작은 유지한다.
- Node 기본 실행기가 simdjson dylib 누락으로 시작되지 않아 기존 설치 Node 24.22.2를 명령에만 지정했다. typecheck·lint·diff 검사 통과. `npm test`는 sandbox의 tsx IPC listen EPERM으로 시작하지 못해 동일 파일 범위를 `node --import tsx --test`로 실행했다. 전체 1633/1634 통과, 추천 제공처 deadline 20ms 타이밍 테스트 1개 실패(변경 영역 밖); 해당 파일 독립 재실행 통과. 관련 peopleScreen/personCredits/personKoreanName/contentDetailView 테스트 88/88 통과. 새 순수 로직 없이 기존 상세 이동·등록 훅을 연결한 UI 변경으로 테스트 파일을 추가하지 않았다.
- 기존 8081 서버·로그인 세션에서 실제 작품 `보스의 노골적 취향`: 미등록 성훈을 눌러 프로필·소개·출연작·활성 등록 버튼 표시, 뒤로 돌아와 성훈은 여전히 미등록임을 확인했다. 기존 등록 오세영은 상세에서 `등록됨` 비활성 버튼 확인. 웹 375/768/1440에서 가로 넘침 없고 375에서 버튼·프로필 확인. viewport 복원. 증빙 `/tmp/scenenote-person-preview.jpg`.
- 사용자 좋아하는 인물 기록을 임의로 추가하지 않아 신규 버튼의 실제 DB 저장·실패·연속 누르기 및 성우 실사례는 미검증(기존 훅·출처/분류 순수 회귀로 정적/자동 확인). iOS/Android 실기기·글자 1.3배·스크린리더는 환경 부재로 미검증이다. Supabase 스키마·Edge 변경/배포·커밋/푸시 없음. 기존 다른 세션 변경은 보존했다.

## 펼친 폴더블 세로 화면의 검색 갤러리

### 태블릿 가로·세로와 분할 창 검증

- 로컬 정적 웹의 합성 작품으로 Chrome 창 29종(너비 320~1440 CSS px)에서 추천·제목 검색과 두 화면의 로딩 카드를 확인했다. 모든 크기에서 로딩과 실제 카드의 열과 너비가 일치했고 가로 넘침은 없었다. 카드 행동의 최소 터치 영역은 44×44px였다. macOS WKWebView에서도 7개 크기의 추천 카드와 줄거리를 확인했다. [창 크기별 검색 갤러리 기준](28_recommendation_scroll_pagination_fixes_spec.md#창-크기별-검색-갤러리)
- 599×900 분할 창은 줄거리가 있는 1열, 884×1012와 884×650은 모두 카드 너비 410px의 2열, 1280×800은 3열이다. 960×720에서 제목 영역은 171px에서 318px로 넓어졌다. 1.3배와 2배를 포함한 글자 배율별 열 수는 순수 함수 테스트로 확인했다.
- 844×240에서 ‘최근·예시’를 열었을 때 결과 목록 높이가 0px에서 115px로 늘었고 마지막 카드까지 스크롤할 수 있었다. 884×1012에서 키보드로 보이는 높이만 580px로 줄인 경우에도 마지막 카드 버튼을 보이는 영역 안에 표시했다. 검색 결과가 뜬 뒤 768×1024에서 1024×768로 회전했을 때 입력 포커스와 검색어가 유지됐다. 360×240과 844×240에서 필터 적용, 추천 제외 설정과 테마 줄이기의 마지막 항목까지 터치할 수 있었다.
- 검색 탭·독립 검색 경로의 정적 페이지 진입과 독립 검색 새로고침에서 초기 렌더링 오류가 없었다. 전체 테스트 1977개, 타입 검사, 린트, 정적 웹 export가 통과했다. 실제 Fold·Android 태블릿·iPad에서의 회전과 시스템 키보드는 미확인이다.

### 키보드·접은 화면·빠른 보기 후속 검증

- 로컬 Chrome에서 884×1012 세로 창의 검색 입력에 포커스를 두고 키보드가 보이는 상황을 재현했다. 가시 높이만 580px로 줄이면 이전 버전은 2열에서 4열로 바뀌고 줄거리가 사라졌다. 수정 후 추천·제목 검색 모두 입력 포커스, 2열, 줄거리, 같은 카드와 스크롤 위치 260px를 유지했다. 창 자체를 884×580으로 줄이는 분할 창 검사에서는 4열로 전환됐다.
- 360px 창의 추천 제목 너비는 66px에서 138px로 늘었다. 합성 작품 12개 중 두 줄을 넘는 제목은 5개에서 1개로 줄었다. 375px에서는 2개에서 0개로 줄었다. 360px에서 ‘추가 중’·‘기록 중’ 문구가 잘리지 않았고 버튼 높이는 44px였다. 320×355에서 빠른 보기의 마지막 행동까지 스크롤할 수 있었다.
- 감독·성우 두 명·역할 미상 참여자가 섞인 합성 응답으로 추천과 유사 작품의 빠른 보기를 열어 중복 없이 해당 역할로 표시되는지 확인했다. 전체 테스트 1976개, 타입 검사, 린트, 정적 웹 export 통과. Android 실기기와 iOS 시뮬레이터는 연결되지 않아 실제 키보드와 네이티브 화면은 미확인이다.

### 최초 적용 검증

- 884×1012 CSS px에서 추천 4열, 카드 너비 201px, 제목 영역 111px였던 화면을 합성 작품으로 재현했다. 수정 후 같은 창에서 2열, 카드 418px, 제목 영역 288px로 측정했다. 96×144 포스터와 20px 제목, 카드 폭을 쓰는 줄거리와 추천 이유를 확인했다. [검색 갤러리 명세](28_recommendation_scroll_pagination_fixes_spec.md#펼친-폴더블-세로-화면)
- 로컬 정적 웹의 검색 탭에서 동일 세션을 리사이즈해 추천·제목 검색을 확인했다. 674×772는 1열, 768×880·884×1012·966×1105는 2열이다. 390×844 휴대폰, 1105×966 가로, 1440×900 데스크톱을 포함한 7개 크기에서 가로 넘침이 없었고 카드 버튼은 높이 44px 이상이었다. 추천 빠른 보기 열기·닫기도 확인했다.
- 레이아웃·검색 정책 등 관련 테스트 27개와 전체 테스트 1971개가 통과했다. 타입 검사·린트·웹 export도 통과했다. 1.3배 글자에 따른 열 수는 순수 함수로 검증했다. Fold 실기기와 네이티브 화면은 연결된 Android 기기와 iOS 시뮬레이터가 없어 미확인이다.

## 웹 갤러리 6개 비교·작품 정보 확대 (2026-11-15)

- 앞선 12개 동시 보기 후 포스터와 정보가 작다는 사용자 피드백으로 넓은 웹을3열·2행 비교 구성으로 바꿨다. `getSearchGalleryLayout`이 공용960구간과 글자 배율로 정보형 표시를 정하고, 이전 열 함수는 좁은 웹·앱에서 그대로 사용한다. 추천/제목 검색 포스터96×144(기존 대비 면적2.25배), 출연진2명·줄거리·장르를 표시하고 추천에는 OTT·추천 이유도 표시한다. 추천 버튼은 한44pt 행으로 묶고, 실제 정보가 없는 항목은 기존 상태 안내를 유지한다. 조회·보충의12개 묶음은 유지한다. 표시 계약은 [28 후속 요청](28_recommendation_scroll_pagination_fixes_spec.md#웹-정보형-갤러리-후속-요청-2026-11-15).
- 실제 Chrome8081 기본1496×759에서 첫6개가3열·2행으로 표시된다. 카드373×255px, 첫 행164~419, 둘째 행427~682로 하단 탭690px 위에 전부 보인다. 포스터96×144, 카드 내44pt 미달 행동0건. 웹960도3열·카드293px·가로 넘침0·44pt 미달0,375는 기존2열·문서 폭375px을 확인했다. 제목 검색 “진격의 거인”의 큰 포스터·성우·줄거리·장르도 확인했다. QA 검색어와 viewport를 원래 상태로 복원한다. 증빙 `/tmp/scenenote-search-gallery-six-info-desktop.jpg`.
- 기존1630개에 반응형 회귀4개를 추가해 최종1634/1634, typecheck·lint·diff 검사 통과. 새 함수 테스트4개는 구현 전 missing function으로 실패했고, 기존 열 함수 테스트는 유지했다. 웹/앱 분리,960/1280구간,1.3배 글자·잘못된 폭/배율을 검사한다. 카드·스켈레톤의 원문 색/폰트 숫자/Alert 검사0줄. iOS/Android 실기기·네이티브1.3배 글자 수동 검증은 실행 환경이 없어 미실행이다.

## 검색 갤러리 12개 동시 보기 (2026-11-15)

- 사용자 요청으로 검색 갤러리의 검색 제목·입력, 보기 전환·필터 요약, 추천 제목·행동을 압축하고 최근 검색어·예시는 기본 접힘으로 바꿨다. 추천/제목 검색 카드에 64×96 포스터와 메타데이터를 나란히 두고 배우·성우 최대 2명, 44pt 행동 버튼을 유지한다. 추천 줄거리·장르·이유는 기존 빠른 보기에서 확인한다. 배치 수집·등록·identity 잠금에는 변경이 없다. [28 후속 변경](28_recommendation_scroll_pagination_fixes_spec.md#갤러리-밀도-후속-변경-2026-11-15), [08 화면 구성](08_frontend_architecture.md#검색-갤러리-밀도-2026-11-15).
- 실제 Chrome 8081, 기본 화면 1496×759에서 6열·2행의 카드 12개가 추가·완료 버튼까지 보인다. 카드 높이243px, 첫 행 y168~411, 둘째 행 y427~670, 하단 탭 시작 y690(홈 버튼 y697). 1440×900도 12개 전체 노출을 확인했다. 375·768에서는 각각2·3열이며 문서 폭과 화면 폭이 같고, 375의 추천 행동 버튼 높이는 전부44px 이상이었다. 최근·예시 펼침/접힘, 실제 “진격의 거인” 제목 검색 갤러리의 성우·출처·행동 표시와 빠른 보기의 줄거리·장르·추천 이유 노출을 확인했다. 입력값은 빈 검색으로, 임시 viewport는 원래 크기로 복원했다. 증빙 `/tmp/scenenote-search-gallery-12-desktop.jpg`, `/tmp/scenenote-search-gallery-mobile.jpg`.
- 기준선·수정 후 `npm test`1630/1630, 전체 typecheck·lint·diff 검사 통과. 카드·공용 스켈레톤의 원문 색/폰트 숫자/Alert 검사0줄. 레이아웃/표시만 변경해 새 순수 함수 테스트는 추가하지 않았다. tsx IPC 소켓이 sandbox에서 EPERM으로 막혀 허용된 테스트 실행으로 검증했다. 기존8081 서버를 재사용했다. 실기기 iOS/Android·1.3배 글자 검증은 환경이 없어 미실행이며 `xcrun simctl`도 없다. 운영 배포·서버/DB 변경은 이번 작업에 포함하지 않았다.

## 최신 추천 수집 순서·546 CPU 오류 (2026-11-15)

- 사용자 신고: 빈 검색·국가 JP/KR에서 24개 안에 1981년 작품이 나오고 다음 요청 HTTP546. [70 명세](70_latest_recommendation_catalog_and_cpu_fixes_spec.md)에 최신 수집 계약과 보존/대체 범위를 기록했다. 기존 전체 표시 정렬만으로는 최근 월이 남았는데 전 기간 인기 취향 보충을 하는 서버 정책을 고치지 못했다. 실제 v23의 17:58~17:59 KST 546 세 건은 CPUTime 종료(2092/2260/2098ms)였다. 증거 `/tmp/scenenote-latest-feed-production-cpu-before.json`.
- 서버: 명시적 `discovery_mode:latest`에서만 인기 취향 보충/선조회 0회. 현재 공개일부터 월별 공급자·내부 native/keyword/genre 질의를 실제 공개일 순으로 병합하고, 각 page/raw offset과 미반환 후보를 `lc1`에 보존한다. 계정·조건 scope와 페이지 fingerprint로 구커서/조건 변경/검사 중인 페이지 변경은409로 구별한다. 키워드 미확인 head와 공급자 실패는 건너뛰거나 소진 처리하지 않는다. 공급자 base page의 OR lane은 10분 DB 캐시·진행 중 요청을 공유한다. 이미 넘긴 과거 페이지/월 전체를 재조회하지 않는 snapshot 한계는 명세13장에 적었다. 기존 mixed 모드와 등록/국내 OTT/테마 제외는 유지한다.
- CPU: 라이브러리 context를 요청당 한 번 준비하고 프로필·여러 scan round·순위·이유가 재사용한다. 후보 신호도 한 번 계산한다. 원본과 무작위120조합의 프로필/순위/묶음 **360개 깊은 비교 일치**, 로컬 Deno 100후보/660라이브러리 전체계산 **460.859→28.981ms**, 5000개 **8406.693→180.796ms**. 운영 지연 보장이 아닌 로컬 비교다. context 회귀는 660개/3round의 feature읽기가 준비 후4620회 그대로 유지됨을 확인했다(원본23100회). 증거 `scenenote-recommendation-cpu-audit-6aoakzfn/comparison-report.json`, `scenenote-catalog-context-regression-clpmvbw9/report.json`(시스템 임시 폴더 아래).
- 앱: latest 요청/응답 확인과 `latest-catalog-v1` Query namespace. 구 정책 응답은 자동 반복을 막고, invalid cursor는 null cursor의 “처음부터 다시 찾기”로 복구한다. 정상 새 추천12개는 기존 다음 묶음 동작이다. 실패 시 기존 카드/추가됨 snapshot을 보존하고 오류와 “모두 확인” 문구의 동시 노출을 막았다. 546은 고정 한국어 처리 오류로 표시한다. 시간/키워드 확인 보류는 테마 확인 안내로 표시하며 `failed_sources`가 있을 때만 제공처 실패 문구를 표시한다.
- 검사: 기존 dirty 상태·pwd·git root와 **1580/1580** 기준선(`/tmp/scenenote-recent-feed-baseline.log`) → 최종 **1630/1630**(신규50), 타입·린트·웹 export·Edge16개 Deno check·추가 UI 줄의 Alert/색상원문0·diff 공백 검사 통과. 신규 최신 catalog25·provider4·CPU4·legacy context1·앱 정책/복구/완료16행을 추가했고 핵심 회귀 선행red 기록을 보존했다. `/tmp/scenenote-latest-{tests,typecheck,lint,build}.log`, `scenenote-latest-deno.json`. 실제 앱 서비스/Query fixture42개는 12→24→36·실패기존36보존·재시작성공교체·구정책자동반복0·계정/필터 격리를 원격0회로 확인했다(`/tmp/scenenote-latest-client-harness-report.json`).
- 실제 핸들러 fixture **99개 검증**: 실제 Deno handler/인증 requireUser/최신 catalog/엔진을 실행하고 DB·provider 경계만 fixture로 대체했다. 인증401·JP/KR OR·12→24→36 전체 날짜순·tastefill/선조회0·660행 context요청당1회·구cursor/계정/조건409·유형/장르 OR6조합·partial/keyword보류 재개·노출기록 소유자/12상한/실패 경계를 확인했다. 최종 v25 후보의 JSONB 중첩 키 재배열·구 fingerprint 정책 거절까지 포함했고 소스 SHA4개 일치를 확인했다. 실제 네트워크0회이며 운영 성공 검증과 구분한다. `/tmp/scenenote-latest-handler-x5f43V/report.json`. 별도 실제 provider/module의 메모리 cold 재개도 fixture DB 캐시를 읽어 HTTP0회를 확인했다(`scenenote-latest-cold-cache-review-i49fsom9/report.json`).
- 웹375 사전 검증: 기존 로그인 화면에서 구정책 오류와 보존 snapshot2개가 있어도 완료 문구가 나타나지 않으며 문서 폭375px=화면 폭375px. 실측41.5px였던 공용 ErrorState 재시도 버튼을44px로 고치고 확인했다. `/tmp/scenenote-latest-before-deploy-mobile.jpg`. 실기기 iOS/Android·큰글자·스크린리더는 환경이 없어 미실행이다.
- 운영 반영: 앱 URL/CLI 연결 프로젝트 `pstkeooflscvtaxxrwdf` 일치 확인, 사용자 단일 함수 승인 후 `personalized-recommendations`만 **v23→v24→v25 ACTIVE·verify_jwt=true**로 반영했다. 원본/함수 목록 `/tmp/scenenote-latest-personalized-production-before.json`, 최종 후보22파일(runtime20)/SHA `/tmp/scenenote-latest-deploy-{candidate,sha}.json`. 내려받은 runtime20개 실행 코드가 후보와 모두 같고 다른 운영 함수14개 버전/상태/JWT 불변·무인증 POST401을 확인했다. `/tmp/scenenote-latest-{deployment-verification,deployed-source-verification}.json`. DB 스키마·RLS·secret·등록/감상/진행/핀 기록은 바꾸지 않았으며 정상 추천 조회의 공개 캐시·노출 기록 저장은 기존대로 실행됐다.
- 운영 중 추가 결함 정정: v24의 첫12개 뒤84초 후 추가 요청에서409를 실제 재현했다. PostgreSQL JSONB가 `external_ids`/themes의 중첩 객체 키 순서를 바꾸는 것을 페이지 변경으로 오인했다. v24 원본20소스+키 순서를 재배열하는 DB fixture에서 red를 재현한 뒤, 객체 키만 재귀 정렬한 canonical JSON 해시로 고쳤다(배열 순서/값 변경은 여전히409). `fingerprintPolicy:jsonb-canonical-v1`을 추가해 v24 cursor는 명시 재시작하고 공급자 캐시 버전은 유지해 외부 재조회 비용을 늘리지 않았다. 신규3회귀 red→green, 전체1630 재검증·변경 핸들러 Deno 재검증 통과. `/tmp/scenenote-latest-jsonb-{red,policy-red,green,deno}.log`, `scenenote-latest-cold-cache-review-i49fsom9/report-jsonb-{v24-red,fixed-green}.json`, 운영 DB 키 순서 증거 `/tmp/scenenote-latest-jsonb-proof.json`.
- 운영 웹 최종 확인: 기존 로그인 계정·JP/KR·제외3개로 별도 검증 탭에서 v25 **12→24→36**. 가상화된 행을 위치 순서로 따라 읽어36개 전체 **2026.11→2026.07 내림차순**을 확인했다(`/tmp/scenenote-latest-ui-observations.json`). 첫 묶음은7+5, 후속은11+1·3+9개를 bounded continuation으로 채웠으며 각 응답의 tastefill/선조회0·등록작품 숨김·기존 DB cache hit를 확인했다. 요청마다 즉시12개 응답을 보장한 것은 아니다. 기존 사용자 화면도 새 추천 행동으로 이전 정책 오류가 사라지고2026.11 작품7개와 아래 스크롤 이어 찾기 안내로 복구됐다. 등록/완료 버튼은 누르지 않았다.
- 운영 로그/플랫폼: 18:48~18:55 KST 관측에서 v25 CPU34~243ms·종료원인EarlyDrop,546/409없음(`/tmp/scenenote-latest-v25-production-logs.json`); 브라우저 실제응답 `/tmp/scenenote-latest-v25-browser-responses.json`. 네트워크/공급자 상황에 따라 응답은 수 초 걸릴 수 있으며 로컬 CPU 비교나 이 관측이 모든 향후 요청의 지연 보장은 아니다. 웹375/768/1440에서 문서 폭=화면 폭·44px 갱신 버튼·날짜 순서를 확인했다. `/tmp/scenenote-latest-deployed-{desktop,tablet,mobile}.jpg`는36개 QA 화면, 최종 안내 정리 후 실제 사용자 화면 `/tmp/scenenote-latest-user-recovered-desktop.jpg`. QA 탭/viewport는 정리했고 기존 로그인·검색/필터를 보존했다. iOS/Android 실기기·큰 글자·스크린리더 검증은 환경이 없어 남는다. 커밋/푸시는 요청하지 않아 수행하지 않았다.

## 공개 메타데이터 DB 재사용·수동 갱신 (2026-11-15)

- 사용자 요청: 보러가기와 “한 번 저장해두면 계속 사용 가능한” 전체 API 결과를 점검해 DB 재사용하도록 보완. [69 명세](69_persistent_public_metadata_cache_fixes_spec.md)에 16개 Edge 경로·DB CRUD/Auth 분류와 후속 계약을 기록했다. docs/54의 1시간/Jotai 정책·docs/11의 상세 10분은 이 공개 메타데이터 범위에서 대체하며 시즌 정확성·동적 공개 회차·사용자 기록 갱신은 보존한다.
- 저장: `persistentMetadataCache`가 기존 service-role 전용 `external_search_cache`를 namespace/version별로 읽고 정상 결과를 `expires_at:'infinity'`로 저장한다. OTT·작품 상세(cast/crew/줄거리/시즌)·인물 상세가 대상이다. 정상 empty/미확인도 재사용한다. DB read 실패를 외부 호출로 우회하지 않고, 외부/저장 실패와 잘못된 응답은 정상 empty로 저장하지 않는다. 명시 `force_refresh:true`에서만 갱신한다. 같은 isolate의 진행 중 호출만 공유하며 글로벌 최초 1회 보장은 아니다.
- 공유: 작품 상세·추천 출연진·빠른 보기·핀 현지화 직접 서비스가 같은 앱 Query를 사용하고 신규 등록/bulk도 직전 상세 snapshot을 재사용한다. 등록된 작품의 필수 contents mirror가 성공한 뒤 공유 cache를 저장하며 cache hit 때 메타데이터 쓰기·회차 선조회는 0회다. 인물은 분류/이름 해석/검색 보정/상세가 같은 TMDB raw 프로필을 공유하고, AniList 단건 이름도 저장한다. 자동 이름/분류/검색 보정의 프로필은 30일 뒤 필요할 때 재확인한다.
- 앱: Jotai 보러가기 캐시를 TanStack Query로 이관, 공개 상세 캐시 Infinity stale/24시간 GC. 데이터/오류가 있으면 자동 query를 비활성화해 mount/focus/reconnect/넓은 invalidate도 재요청하지 않는다. 정상 제공처에도 44px 다시 불러오기·마지막 확인 시각, 갱신 중/실패에는 기존 데이터 유지. 작품/인물 정보에도 수동 갱신을 제공한다. 메모리 hit는 Edge 0회, 앱 재시작/GC 뒤 첫 호출은 인증된 Edge→DB 1회·외부 0회다. 기기 영속 저장이나 전체 카탈로그 사전 수집을 구현한 것은 아니다.
- 교차 검토 보완: 미등록 때 받은 content_id 없는 앱 캐시도 최신 라이브러리 source/ID·영화/TV·시즌으로 등록/삭제를 반영한다(MCACHE-1~2). 인물 첫 실패의 재시도도 force로 복구한다. TMDB 직접 OTT cache의 tmdb_id/season 불일치는 거절하며 AniList의 검증된 다른 시즌 번호 매핑은 유지한다. AniList 필수 출연작 페이지의 GraphQL 오류/누락은 부분 성공으로 영구 저장하지 않는다. 나이는 저장 생일/사망일에서 계산하고, 저장 raw 프로필이 갱신되면 인물 상세 cache hit도 분류/한글 이름만 DB peek로 다시 계산한다(외부 0회).
- 기준선/검사: 작업 시작 pwd·git root·기존 dirty 상태 확인, `npm test` **1529/1529** → 최종 **1580/1580**(신규 51개). 공용 helper 15·콘텐츠 9·공유 인물 프로필 15·인물 snapshot/나이 5·watch 정책 5·등록 반영 2개다. 캐시/강제 갱신·중첩 검증·30일 경계·오류 보존·등록 반영은 선행 red를 확인했고 DB adapter 부가 2개는 구현 후 검증이다. 기존 TTL 기대 2개만 사용자 수동 갱신 계약에 맞게 변경했고 시즌/공개 회차 회귀는 보존했다. 타입·린트·웹 export·Edge **16개 Deno check**·추가 UI 줄 토큰/Alert 0줄·diff 검사 통과. Node 24.22.2 사용. 로그 `/tmp/scenenote-api-cache-{baseline,tests,typecheck,lint,build}.log`, `scenenote-api-cache-deno.json`, `scenenote-api-cache-final-deno.log`.
- 실제 코드 fixture(네트워크 0회): watch handler **18개 시나리오**, content handler **31개 검증**, person handler **18개 시나리오**, 공유 profile 4개 handler **15개 시나리오**. 실제 Query/서비스 경계는 watch **39개**, person **35개**, content service **17개**·hook **13개** 검증. fixture DB/API만 대체했으며 실제 운영 성공 검증과 구분한다. 증거: `/tmp/scenenote-{watch,person}-client-harness-report.json`, 임시 폴더 `scenenote-watch-persistent-handler-vr3pwoy7/report.json`, `scenenote-content-cache-handler-18me00mz/{report,service-report,hook-report}.json`, `scenenote-person-cache-handler-t6awv9st/report.json`, `scenenote-person-provider-handler-0mwbh7va/report.json`(모두 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/` 아래). 각 red/green 로그는 해당 이름의 `/tmp/scenenote-*` 파일에 보존했다.
- 웹 M-1/M-2: 기존 Expo 8081 재사용, 실제 WatchProviderList에 고정 공개 fixture만 넣은 격리 화면에서 375/768/1440px의 갱신 중·실패 후 기존 제공처 유지, 시즌 표기·마지막 확인 시각·44px 버튼·진행 중 비활성·가로 넘침 없음을 확인했다. 증빙 `/tmp/scenenote-metadata-cache-{refreshing-mobile,failed-mobile,failed-desktop}.jpg`. 임시 QA route·탭·viewport는 제거/원복했다. 운영 DB 재사용을 브라우저에서 확인한 증거는 아니다. M-3 iOS/Android 실기기·큰 글자·스크린리더와 실제 계정의 강제 갱신은 미실행이다.
- 원격 읽기 전용 확인: 연결 프로젝트 `pstkeooflscvtaxxrwdf` 일치, 기존 cache unique key·RLS enabled·클라이언트 read policy 없음·infinity timestamp 지원을 실제 SQL로 확인했다. 스키마/RLS/secret/감상·진행·핀 기록은 변경하지 않았다. 기존 crew/name_ko 컬럼 미적용 상태도 확인했으며 기존 best-effort/미적용 fallback은 보존한다. 이번 공개 snapshot 저장에는 이 컬럼들이 필요하지 않다.
- **운영 반영 완료(사용자 8개 함수 승인 후)**: `get-watch-providers` v5→v6, `get-content-detail` v16→v17, `get-person-detail` v11→v12, `add-to-library` v19→v20, `bulk-register-netflix` v4→v5, `classify-people` v1→v2, `resolve-person-names` 신규 v1, `search-person-content` v7→v8이며 모두 ACTIVE·verify_jwt=true다. 나머지 운영 함수 7개 버전/상태/JWT는 불변이다. 배포 후 내려받은 8개 함수의 실행 의존 소스 74개(함수 간 중복 포함)는 검증한 후보와 실행 코드 SHA가 모두 같고 타입 전용 의존 13개는 정상 제거됐다. 무인증 POST는 대상 8개 모두401이다. 증거 `/tmp/scenenote-metadata-{deployment-verification,deployed-source-verification,unauthenticated}.json`. 대상 8개는 `get-watch-providers`, `get-content-detail`, `get-person-detail`, `add-to-library`, `bulk-register-netflix`, `classify-people`, `resolve-person-names`, `search-person-content`다. 기존 버전은 각각 v5/v16/v11/v19/v4/v1/미배포/v7이며, `resolve-person-names`는 기존 앱 호출 경로가 있지만 운영에 없어 신규 배포 대상이다. 운영 함수 7개 소스 백업과 미존재 결과 `/tmp/scenenote-metadata-deploy-backups.json`, 검증한 후보와 파일 SHA `/tmp/scenenote-metadata-deploy-{candidate,sha}.json`을 준비했다. 사용자 승인에 따라 위 8개만 적용했으며 다른 함수·DB schema·secret은 포함하지 않았다. 각 함수는 해당 공용 의존 소스를 함께 묶으므로 기존 미배포된 제작진/오류 정제 등 의존 코드도 검토 대상이다.


- 운영 실제 로그인 웹 확인: 사용자가 신고한 메리 베리 러브(TMDB305551)를 별도 QA 탭에서 열어 작품 상세/OTT `from_cache:false`와 DB 영속 행 생성, 완전히 새로운 탭에서 두 응답 모두 `from_cache:true`·같은 마지막 확인 시각을 확인했다. 에피소드 화면→상세 복귀에도 추가 metadata 요청은 없었다. 시청 정보 다시 불러오기를 한 번 누르면 기존 디즈니+를 유지한 채 요청1회가 완료되고 `from_cache:false`·새 확인 시각으로 바뀌었다. 지창욱(TMDB1253391) 인물 상세도 최초 저장 후 새 탭에서 `from_cache:true`, 58개 출연작·저장 생일로 계산한39세를 표시했다. 실제 DB의 OTT/작품/raw인물/인물상세4행 모두infinity다. 증거 `/tmp/scenenote-metadata-live-{cache-proof,db-proof}.json`, 화면 `/tmp/scenenote-metadata-deployed-{desktop,person-mobile}.jpg`.
- 운영 검증 범위: 실제 로그인 상세의 데스크톱·인물375px(44px갱신·가로넘침없음)을 확인했다. 앱 내 기존 감상·진행·핀/좋아하는 인물 등록 버튼은 누르지 않았고 실제 등록/bulk쓰기검증은 하지 않았다. 공개metadata cache/contents mirror는 정상조회에서 갱신됐다. 임시 앱 진단 로그·QA 탭·viewport는 제거/원복했다. iOS/Android 실기기·큰 글자·스크린리더 및 실제 장애 주입은 미실행이며 실패/재시도는 위 격리 검증으로 구분한다.

## 검색 초기 추천 전체 공개일 최신순 정정 (2026-11-15)

- 사용자 캡처는 검색어가 빈 “내 취향 최신 추천”이다. 최신 카탈로그·전 기간 취향 보충·후속 응답을 합치는 표시 단계가 날짜를 정렬하지 않아 실제 12개가 `2025.01 → … → 1992.03 → 2026.10` 순으로 나왔다. 기존 위치 보존/뒤에 붙이기 계약을 설명하고 사용자가 **“전체 최신순으로 변경”**을 승인했다. [28 §10](28_recommendation_scroll_pagination_fixes_spec.md#10-2026-11-15-사용자-승인--추천-전체-공개일-최신순)·[43 §6](43_recommendation_add_misclick_fixes_spec.md#6-2026-11-15-전체-최신순-승인-후-표시-위치)에 한정 대체 결정을 기록했다.
- 구현: 최종 `activeRecommendations`에서 필터·추가됨 스냅샷을 합친 뒤 현재까지 받은 후보 전체에 `sortRecommendationsByRelease`를 적용한다. 첫 응답·다음 12개·보충·복원에 공개일 내림차순을 공통 적용하며, 유효한 연도로 폴백하고 미상은 마지막이다. 동률은 기존 순서, 배열·작품 identity·추가됨 비활성·누르기 identity 검증·동기 잠금은 보존한다. 새로 받은 최신작이 앞에 들어오면 기존 카드 위치는 바뀔 수 있다. 안내 문구도 공개일 최신순임을 명시했다. 일반 제목 검색과 유사 작품의 정렬은 별개다.
- 기준선/검사: 시작 경로·`git status --short`와 기존 변경을 확인했고 전체 테스트 **1517/1517**을 기록했다(`/tmp/scenenote-feed-order-baseline.log`). 신규 정렬 회귀 12개를 먼저 실패시킨 뒤 구현했고 최종 **1529/1529**, 기존 추가 안전장치와 결합한 관련 검사 **44/44**, 타입·린트·웹 export·diff 공백 검사 통과. 로그 `/tmp/scenenote-feed-order-{tests,typecheck,lint,build}.log`. 기존 Node 26 의존성 문제로 설치된 Node 24.22.2를 사용했다. 기존 테스트는 변경하지 않았다.
- 실제 로그인 Chrome 웹 8081: 같은 캐시 12개에서 뒤쪽 2026.10 작품들이 앞으로 이동해 `2026.10 → 2025.01 → … → 1992.03`이 됐다. 별도 QA 탭의 정상 추천 요청 후 하단 스크롤 **12→24**를 실행하고 DOM 원본 순서 대신 카드 좌표순으로 24개 전체의 날짜 내림차순을 확인했다(`2026.11 → 2026.10 → 2019.10 → … → 1981.04`). 375/768/1440px에서 가로 넘침이 없고 375px의 2열 격자에서도 최신순을 확인했다. 증빙 `/tmp/scenenote-feed-order-{desktop,mobile}.jpg`. 임시 진단 로그·QA 탭·viewport 설정을 정리했다.
- 서버/제한: 배포된 `personalized-recommendations` v23의 관련 소스 19개가 로컬과 일치함을 읽기 전용으로 대조했다. 이번 변경은 앱 표시 단계여서 서버 배포·DB 스키마·secret 변경이 없다. 정상 추천 조회에 따른 기존 노출 기록 저장은 실행됐고 감상·진행·핀 기록은 변경하지 않았다. 전체 외부 카탈로그가 아닌 현재까지 받은 후보의 정렬이다. iOS/Android 실기기·큰 글자·스크린리더·실제 작품 추가 성공/실패 행동은 이번에 실행하지 않았다. 추가 위치 변경에 따른 identity/잠금은 순수 회귀로 검증했다.

## 유사도 우선 고정·등록 작품 제외 후속 정정 (2026-11-15)

- 사용자 정정: 유사도는 필수이며 최신/인기는 함께 선택 가능해야 한다. 선택 질문에 “더 비슷한 작품 우선, 비슷한 정도가 같으면 최신순”으로 답했다. [22 §10](22_search_recommendations_restore_spec.md#10-2026-11-15-사용자-정정--유사도-1차-고정등록-작품-제외)이 아래 v4 작업의 독립 정렬 계약을 대체한다. 유사도 1차 고정·같은 유사도의 최신/인기 2차 선택, 고정 배지·분리된 초점 UI를 적용했다.
- 등록 제외: `similarityLibrary`가 외부 ID·제목 별칭/종류·연도·시즌을 대조한다. 서버는 사용자 JWT/RLS·명시적 owner 조건으로 라이브러리를 행 상한과 관계없이 끝까지 읽고, 등록 제외 뒤 페이지/총개수를 계산한다. 목록 실패는 명시적 오류다. 앱은 계정·등록 identity별 캐시 분리, 목록 준비 전 차단, 같은 순수 함수의 캐시 재검사, 등록 성공 후 즉시 목록 재조회를 적용한다. 일반 검색/개인화 추천의 기존 동작은 보존했다.
- 공개 스냅샷은 제외 전 후보만 저장하고 개인별 제외는 요청 메모리에서 적용한다. 사용자·등록 서명을 응답 cursor에 묶어 다른 계정/등록 변경의 재사용을 409로 막는다. 내부 v2와 구 앱의 v1 응답 호환을 함께 제공하며 기존 sc1은 재시작 가능한 오류다. DB 스키마·secret·사용자 기록 변경 없음.
- TDD/검사: 직전 작업 최종은 1488/1488이었다. 이번 시작 전체 검사 실행은 병렬로 추가한 신규 helper의 미구현 테스트와 겹쳐 1490/1491(신규 모듈 없음)이었고, 새 parser/UI 기대도 수정 전 실패를 확인했다. 최종 **1517/1517**(신규 29개), 타입·린트·웹 export·Deno 실제 핸들러·diff 검사 통과. Node 24.22.2 사용. 로그 `/tmp/scenenote-similar-followup-{baseline,client-red,client-tests,tests,typecheck,lint,build,deno}.log`. 훅/서비스·실제 QueryClient/InfiniteQueryObserver **124개 확인·14개 시나리오·네트워크 0회**(`/tmp/scenenote-similar-followup-hook-hqLGlR/report.md`), 실제 핸들러+경계 fixture **102개 확인**(`/tmp/scenenote-similar-followup-handler-o0Fatb/report.json`): 계정/등록 변경 취소·대규모 목록·출처 별칭·라이브러리 실패·개인별 총개수·공개 캐시 보존·구 앱 호환.
- 운영에서 발견한 CPU 제한과 정정: 중간 v5는 실제 계정 호출에서 HTTP 546이 났고 로그에 `Shutdown / CPUTime`이 확인됐다. 최초 매처가 후보×등록 목록을 반복 정규화했다. ID/제목 색인을 한 번 구성하는 방식으로 교체해 대규모 회귀의 identity 읽기 752,400→8,000을 확인했다. 공개 후보 125개·합성 목록 1,000/5,000건의 로컬 CPU 비교는 5,395→13.9ms / 26,767→81.8ms였다(`/tmp/scenenote-similar-cpu-bench-{cafxlc,p2GC0D}/report.json`). 운영 응답 시간 보장이 아닌 원인 분리 측정이다. 임시 앱 진단 로그는 제거했다.
- 배포: 앞서 승인한 `similar-content` 한 함수의 후속 수정으로 **v4→v5→v6**, 최종 **v6 ACTIVE·verify_jwt=true**. 다른 운영 함수 13개의 버전·상태·JWT 불변, 내려받은 7개 의존 소스의 실행 코드 SHA가 후보와 모두 일치했다. 백업은 `/tmp/scenenote-similar-deployed-v4`, 최종 후보/SHA `/tmp/scenenote-similar-followup-{candidate,sha}.json`, 최종 배포 증거 `/tmp/scenenote-similar-followup-deploy-verification.json`.
- v6 실제 로그인 웹: 길티 크라운의 공개 후보 **142개 → 현재 계정 미등록 136개**. 신고된 등록 코드 기아스 카드가 사라졌고, 최신 보조 정렬에서 **12→24→…→132→136** 마지막 페이지·더 보기 제거·종료 안내까지 실행했다. 인기 보조 정렬도 12/136으로 계정 제외가 유지됐다. 공개 스냅샷의 142개를 읽기 전용 집계해 두 정렬 모두 유사도 1차, 동률에만 날짜/인기 내림차순인 것을 확인했다. 공개 캐시에 사용자 ID가 없고 136개 개인 결과를 저장하지 않았음도 대조했다. 웹 375/768/1440은 가로 넘침 없음·두 정렬 버튼 44px·선택 상태 전달을 확인했다. 증빙 `/tmp/scenenote-similar-followup-{latest-desktop,popular-desktop,mobile}.jpg`. QA 탭·viewport를 정리했고, 사용자가 이동한 기존 작품 상세 탭은 조작하지 않았다.
- 마무리: `search:golden` **29/29**, v6 무인증 POST **401**을 확인했다(`/tmp/scenenote-similar-followup-golden.log`, `scenenote-similar-followup-final-unauthorized.json`). `edge:drift`는 미커밋 파일·다른 함수의 기존 오래된 배포 때문에 종료 1이며 v6는 위 실행 코드 SHA 대조로 일치를 확인했다(`/tmp/scenenote-similar-followup-drift.log`).
- 미검증: iOS/Android 실기기·큰 글자·스크린리더·실제 등록/삭제 성공 행동은 이번에 변경/실행하지 않았다. 등록 변경/실패/취소는 격리 Query/핸들러로 확인했다. 다른 함수의 기존 drift는 이번 범위 밖이며 배포하지 않는다. 아래 v4의 전역 최신순/142개 검증은 당시 기록으로 보존하며 현재 정렬 의미·계정별 총개수와 구분한다.

## 유사 작품 12개 종료·정렬 보완 (2026-11-15)

- 신고: “길티 크라운 같은 결의 애니”의 유사 검색이 12개에서 끝남. 서버가 정렬 결과를 12개로 자르고 `has_more:false`로 고정했고 앱의 단일 Query·목록에도 이어 찾기가 없었다. 캡처의 유사도순 선택은 기존 parser 기본값과 같으며 최신순 버튼은 별도 요청을 정상 보냈다. 기본 정렬은 임의 변경하지 않았다.
- 구현: [22 §9](22_search_recommendations_restore_spec.md#9-2026-11-15-후속-보완--유사-작품-이어-찾기와-정렬)의 공개 결과 스냅샷과 12개 cursor 페이지, 제한된 인기·최근 공개 후보 병렬 수집, 공급자 부분 실패 처리를 추가했다. 전체 후보를 먼저 정렬해 페이지 경계의 최신순을 유지한다. 가용 신호 정규화는 유지하면서 가중 공통 근거로 유사도순을 비교하고, 중복 정보·한국어 제목을 합치며 기준 작품 자체와 근거 없는 후보를 제외한다. 캐시는 기존 service-role 전용 테이블·15분 TTL이고 만료된 전용 스냅샷만 제한 시간 안에 정리한다. DB 스키마·사용자 기록 변경 없음.
- 앱: 무한 Query·중복/반복 cursor 차단, 스크롤/명시적 더 보기, 표시/전체 개수·선택 정렬, 오류 재시도·만료 재시작을 연결했다. 다음 페이지나 새로 찾기 실패 시 기존 카드는 보존한다. 출처·영화/TV 유형·시즌·정렬·초점·조건별 캐시를 분리한다. 구서버의 12개 결과를 “전부”로 표시하지 않고 추가 조회 불가를 안내한다. 기존 auth 오류 문구 수정 등 다른 작업 변경을 보존했다.
- 자동 검사: 시작 `git status`의 기존 변경을 확인했고 전체 기준선 **1454/1454**, 최종 **1488/1488** 통과(새 앱 페이지 9개·서버 페이지 10개·엔진 회귀 15개). 타입·린트·웹 export·실제 Edge Deno check·diff 공백 검사 통과. `search:golden` **29/29**. 로그 `/tmp/scenenote-similar-{baseline,final-tests,final-typecheck,final-lint,final-build,final-deno,search-golden}.log`. Node 26 실행 파일은 simdjson 의존성 문제로 사용할 수 없어 기존 설치 Node 24.22.2로 실행했다.
- 실제 훅·서비스와 QueryClient/InfiniteQueryObserver 격리 실행: **70개 검증**, 네트워크 0회. 12→24→25·날짜 경계·중복 요청 1회·실패/재시도·만료 재시작·새 스냅샷 첫 페이지 교체·실패 시 기존 25개 유지·키 분리·취소를 확인했다(`/tmp/scenenote-similar-hook-u4ZPhY/report.md`). 실제 핸들러는 인증/DB/외부 API fixture로 **54개 검증**: 12/12/1·전역 최신순·후속 페이지 외부 호출 0회·scope/만료 409·캐시 실패 503·잘못된 입력 400·실제 빈 결과와 전체 실패 구별·부분 응답 보존·캐시 정리 범위/주기(`/tmp/scenenote-similar-handler-CZXBQ3/report.json`). 운영 인증·DB 실행을 대신하는 검사는 아니다.
- 실제 공개 AniList 10793 조회: 추천 25개 + 인기/최근 공개 발견 각 50개, 1,554ms(해당 실행 한 번). 엔진 적용 후 **95개**, 페이지 12×7+11, 전 페이지 날짜 내림차순을 확인했다. TMDB를 합친 운영 최종 수나 응답 시간 보장은 아니다. 증빙 `/tmp/scenenote-similar-anilist-public-probe.json`.
- 실제 로그인 Chrome 8081의 구서버 응답: 최신순 버튼 선택과 URL/날짜 내림차순·새 표시 문구·구응답 추가 조회 불가를 확인했다. 웹 375/768/1440에서 문서 폭=화면 폭이며 정렬 버튼 높이 44px·웹 `aria-pressed` 선택 상태를 확인했다. 사용자 작품 등록·상태 변경 없이 검증했다. iOS/Android 실기기·큰 글자·스크린리더는 환경이 없어 미실행이다.
- 배포(사용자 단일 함수 승인 후): 앱 설정·연결 프로젝트 일치와 승인 후보 4개 소스의 동일성을 재확인하고 Supabase 플러그인으로 `similar-content`만 **v3 → v4 ACTIVE·verify_jwt=true**로 배포했다. 다른 운영 함수 13개의 버전·상태·JWT 설정 불변, 무인증 POST 401을 확인했다. 내려받은 4개 소스는 서식·주석을 제외한 실행 코드 SHA가 후보와 모두 같았다. DB 스키마·secret·사용자 기록은 변경하지 않았다. 백업 `/tmp/scenenote-similar-production-v3`, 후보/SHA `/tmp/scenenote-similar-deploy-{candidate,sha256}.json`, 배포 증거 `/tmp/scenenote-similar-deployment-verification.json`, 소스 대조 `/tmp/scenenote-similar-deployed-source-verification.json`.
- 배포 후 실제 로그인 웹: 길티 크라운 기준 **142개** 응답과 최신순 **12 → 24(더 보기 Enter) → 36(아래 스크롤)**을 확인했다. 버튼으로 이동할 때 레이아웃 변화가 연속 추가 로딩을 일으키지 않도록 자동 호출은 목록 끝 근처의 실제 아래 방향 스크롤에서만 실행한다. 새로 찾기 실패도 별도 한국어 재시도를 제공한다. 최신순의 공개 캐시 스냅샷을 읽기 전용 집계해 **142개·식별자 중복 0·기준 작품 재등장 0·전체 날짜 내림차순**을 확인했다(2026-10-04~1972-12-03). 유사도순 전환 후 첫 페이지는 달링 인 더 프랑키스·코드 기아스·사이코패스 등의 공통 근거가 많은 작품이 앞섰으며, 기존 사용자의 검색 탭에도 12/142개와 더 보기가 표시됐다. 375/768/1440에서 가로 넘침 없음·정렬 버튼 44px·선택 상태 전달을 재확인했다. 증빙 `/tmp/scenenote-similar-deployed-{latest-desktop,mood-desktop,mobile}.jpg`. QA 탭/viewport를 정리했고 사용자 탭·검색 문맥·등록 기록은 유지했다. 네이티브 실기기·큰 글자·스크린리더 검증은 남는다.
- `npm run edge:drift`는 배포 후에도 종료 1로 16개 함수의 기존 미커밋/오래된 배포/미배포 상태를 보고했다(`/tmp/scenenote-similar-edge-drift-final.log`). `similar-content`는 v4로 확인되지만 미커밋 파일 때문에 `uncommitted`이며, 위 실행 코드 대조로 배포 일치를 별도 확인했다. 나머지 함수는 이번 범위 밖이므로 배포하지 않았다.

## AniList 방영 일정을 공개 회차로 사용 (2026-11-15)

- 사용자 신고: "전생 귀족, 감정 스킬로 성공하다 3기"(AniList 185756) 작품 상세의 시청 진행이 회차 버튼 대신 숫자 입력으로 나온다. 실측(2026-11-15): `episodes=null`, `streamingEpisodes=[]`, `nextAiringEpisode={8화}`, `airingSchedule` 12행(1~12화 방영 시각). 화수·스트리밍 목록은 비어 있지만 회차별 방영 일정은 API에 있었고 앱이 쓰지 않았다.
- 변경: `fetch-episodes`의 `availability_only` AniList 분기가 `airingSchedule(notYetAired: false)`의 방영이 끝난 행을 공개 회차로 쓰고 스트리밍 목록(제목·링크)과 회차 번호로 합친다(`publishedAiringScheduleEpisodes`, `mergePublishedEpisodes`). 25행을 넘으면 `Page.airingSchedules`로 200행까지 이어 받고, 그보다 길거나 실패하면 일정을 쓰지 않는다. 2026-10-16 결정("추정 수치를 넣지 않는다")은 유지한다 — `nextAiringEpisode`로 계산하지 않고 API에 번호·방영 시각이 있는 행만 쓰며 빈 번호를 채우지 않는다. 클라이언트·DB 변경 없음(기존 "공개 회차" 버튼 모드를 그대로 쓴다).
- 코드 검사: `npm test` 1454/1454(신규 AS-1~AS-5), typecheck·lint 통과, `fetch-episodes` 번들 통과. 변경한 함수를 실제 AniList에 실행: 185756 → 1~7화(방영일 포함)·다음 8화 2026-11-15, 16498(완결) → 기존과 같은 스트리밍 25행, 21(원피스) → 스트리밍 69행 + 일정 58행, 최신 1180화.
- 배포(사용자 요청, 2026-11-15): 앱 설정과 CLI 연결 프로젝트 일치 확인 후 `fetch-episodes`만 `--use-api`로 배포. 운영 **v11 ACTIVE, verify_jwt=true**. 다른 함수·DB·secret 변경 없음. CLI 3.1.0은 `supabase/config.toml`의 `[inbucket]`을 거부해(`CliConfigRemovedKeyError`) `supabase@2.116.0`으로 배포했다. 설정 파일은 바꾸지 않았다.
- 배포 후 화면 확인(2026-11-15 오전 KST, 8화 방영 전): 기존 로그인 세션의 웹 8081에서 전생 귀족 3기 상세를 별도 탭으로 열어 **1~7화 버튼**, "API 공개 회차 7개 · 최근 7화 · 총 화수 미정", **저장된 7화의 파란 선택 표시**를 확인했다. 요약은 "7화까지 시청 · 직접 설정함", 저장 버튼은 비활성이며 숫자 입력·진행 막대는 없다. 1440px·375px의 문서 폭은 각 화면 폭과 같고 모바일에서도 회차 버튼 7개가 유지된다. 저장·상태 변경·로그인 대행·재배포 없이 확인했고 임시 탭·viewport를 정리했다. 증빙 `/tmp/scenenote185756-v11-{desktop,mobile}.png`.
- 공식 AniList와 신규 공개 회차 함수도 같은 시각의 1~7화를 확인했다. API상 8화 방영 시각은 오늘 23:30 KST이며 총 화수는 여전히 null이다(`/tmp/scenenote185756-airing-20261115.json`). 공개 회차 수는 조회 시각에 따라 달라진다. 실제 8화 방영 후 갱신과 iOS/Android 실기기 동작은 미검증이다. 이번 확인에서는 코드·테스트를 바꾸지 않고 이 항목의 검증 기록만 갱신했다.
- 자동 갱신·선택 유지 후속 검증: 공식 일정 표본의 8화 시각 전 1ms에는 1~7화, 정각/후 1ms에는 1~8화(9화 이상 없음)를 실제 서버 순수 함수로 확인했다(3/3, `/tmp/scenenote185756-airing-boundary-20261115.json`). 미래 시각을 모사한 검사이며 실제 방영 후 API 응답 검증과 구분한다.
- 실제 `useEpisodeAvailability` 옵션과 설치된 TanStack QueryObserver로 30분 타이머를 진행시켰다(36개 확인, 네트워크 0). 같은 observer에서 29:59.999까지 데이터 7개/조회 1회, 30:00에 재조회 2회/데이터 8개로 변경되고 query key/hash는 유지됐다. 정책은 활성 화면의 **30분 간격**이며 공개 시각에 맞춘 즉시 조회는 아니다. 신선한 캐시로 재진입하면 기존 7개를 잠시 유지할 수 있고, 백그라운드·비활성 상태에서는 지연될 수 있다. 이는 mock 포커스/시간·응답을 사용한 Query 실행 검증으로 네이티브 앱 수명 주기 확인은 아니다. 결과 `/tmp/scenenote-airing-refresh-aEtt4t/report.json`.
- 실제 React 19.1.0/ReactDOM·`EpisodeProgressCard`·내부 회차 레일·순수 함수를 메모리 DOM에서 실행해 **7개→8개 갱신 뒤 7화 선택·저장 비활성·onSave 0회**를 확인했다(28/28, `/tmp/scenenote-episode-card-qa/result.json`). 합성 항목의 저장값 7은 변하지 않고 요약 7화·다음 회차 8화를 유지한다. RN host/layout과 Query/service/auth는 경계 fixture이며 실제 Expo UI·서버·개인 기록을 바꾸지 않았다. 로컬 HTML 브라우저 실행은 URL 정책이 막아 중단하고, 브라우저 없이 기존 jsdom을 사용하는 메모리 단위 실행으로 검증했다. 신규 설치 없음.
- 사용자의 "8화 공개되면 확인" 요청에 따라 이 채팅의 **2026-11-15 23:35 KST 단발 후속 확인**을 설정했다(automation 8). 실제 공개 목록·7화 선택을 읽기 전용으로 확인하되, 새 탭/새로고침 검증과 자동 타이머 직접 관측은 구분한다. 기존 사용자 저장값을 변경하지 않으며 로그인 세션이 없으면 대신 로그인하지 않는다.
- **공개 후 단발 확인(2026-11-15 23:36~23:40 KST)**: 공식 AniList를1회 조회했다(HTTP200). 원본 일정12행 중 조회 시각까지 방영 시각이 지난 회차는 **1~8화**, 8화는오늘23:30 KST, 총 화수는null·다음9화는11월22일23:30 KST다. 실제 `publishedAiringScheduleEpisodes`에 이 신규 응답/조회 시각을 넣어1~8화만 반환됨을 확인했다. 국내 OTT별 공개 확정이나 실제 Edge/30분 자동 타이머를 관측한 결과는 아니다. 지정 라이브러리 행을 읽기 전용 DB 조회해 **저장값7화 유지**, 진행 저장 시각2026-11-15 11:20:57 KST를 확인했다. 기존 로그인 브라우저의 라이브러리에도7화/다음8화가 표시됐으나 이 화면은 기존 렌더다. 별도 탭의 지정 상세 URL은 **localhost:8081 ERR_CONNECTION_REFUSED**였고8081 listen 프로세스도 없어, 실제1~8화 버튼·안내 문구·7화 선택 표시는 확인하지 못했다. 서버 시작/재시작·코드·배포·진행 저장·상태 변경·대신 로그인은 수행하지 않았다. 확인하려면 사용자가8081 웹 서버를 다시 실행해야 한다. QA 탭은 닫았고 기존 탭/필터·입력을 보존했으며 viewport는 바꾸지 않았다. 공식 원본 `/tmp/scenenote185756-postair-official-20261115.json`, 검증 범위 `/tmp/scenenote185756-postair-verification-20261115.json`. 문서 해당 항목만 갱신하고 경로·diff를 검사했다. 단발 후속 확인을 종료하고 automation8을 삭제했다.

## 로그인 전 사용성·오류 문구 정정 (docs/68, 2026-11-15)

- 적용 지침은 루트 `AGENTS.md`(하위/override 없음), 명세 68 전체·14장, 공통 UI 규칙·11장 인증 기준이다. 기존 진행률/검색 등의 미커밋 변경은 보존했다. `authErrorMessage`·`onboarding`·`errorCopy`와 순수 테스트를 추가하고, 인증 훅의 오류 6분기에서 코드 우선 한국어 변환을 적용했다. 세션 없는 비밀번호 설정 안내·계정 삭제·성공 이동·인증 메일 흐름은 유지한다. 온보딩 모든 장에 로그인 링크, 둘째 장부터 이전 버튼을 제공한다. `PasswordInput`은 각 칸의 보기 상태·44×44 버튼·폼 ref·화면 이탈 숨김을 제공하고 네 주 버튼에 눌림/disabled/busy(웹 `aria-busy` 포함)를 적용했다. 기존 16px 입력은 유지한다. `userFacingErrorMessage`와 `ErrorState`는 변경하지 않았다.
- F-6은 명세의 9개 파일 **24곳·20개 ERROR_COPY 키**만 교체했다. AST로 키·중복 개수·호출 위치를 확인했다. 표 밖인 `app/search.tsx:957,1154`의 `personalizedRecommendations.loadMoreError`는 훅의 `toErrorMessage`가 영문 원문을 유지할 수 있어 후속 보완이 필요하다(이번 요청대로 보고만 함). 명세의 범위 밖인 import/photo-import·핀/프로필 이미지 공유·미사용 PopularRecommendationSection의 원문 경로도 보존했다. `ContentReviewEditor`의 날짜 검증 catch는 한국어 전용 예외로 보존했다.
- 검사 순서: 최초 기본 Node 26은 Homebrew `libsimdjson.33.dylib` 부재로 실행 실패(종료 134). 설치된 **Node 24.22.2**를 PATH 앞에 둬 설정 변경 없이 기준선을 실행했다. 기준선 `npm test` **1432/1432** → STEP 1 테스트 3파일 추가 후 **1432 통과·3파일 실패**(`Cannot find module './authErrorMessage'`, `'./errorCopy'`, `'./onboarding'`) → 구현 후 **1449/1449**. T-1~T-17은 정확히 17개 it이며 기존 테스트는 수정·제거하지 않았다. typecheck·lint·diff 검사 통과. 신규 PasswordInput 금지 스타일/Alert 검색 0줄, 지정 화면 오류 검색은 인증 오류 4줄·fieldState 7줄만 남는다. 로그 `/tmp/scenenote68-{baseline,red,focused-green,final-test,final-typecheck,final-lint,token-check,error-check}.log`, 시작 상태 `/tmp/scenenote68-start-status.txt`.
- 실제 `useAuth`를 격리 번들로 실행해 6개 오류 분기의 알려진/알 수 없는 코드, session 없음, 가입 반환값·redirect, 로그아웃·삭제 흐름 보존 **22/22**를 확인했다. 외부 경계는 모사·네트워크 0회·실계정 0개이므로 실제 인증 성공/실패 및 React 렌더 검증과 구분한다. 하네스·결과 `/tmp/scenenote-auth-hook-harness.cjs`, `/tmp/scenenote-auth-hook-harness-report.json`.
- 웹은 기존 8081 PID 89389가 이전 소스를 제공해 해당 프로세스만 확인 후 같은 포트로 재기동했다(`/tmp/scenenote68-expo.log`). 기존 로그인 세션을 변경하지 않도록 별도 탭의 127.0.0.1:8081에서 로그인 전 화면을 확인했다. 계정 로그인·가입·메일 전송·비밀번호 변경을 실행하지 않았다. 임시 탭·viewport를 정리했고 서버/DB 배포·사용자 기록 변경은 없다.

| 수동 ID | 결과 | 증거·남은 범위 |
|---|---|---|
| M-1 웹 1440 | 통과 | 세 장의 로그인 링크, 둘째/마지막 장 이전, 마지막 계정 만들기→가입 이동, 1/3~3/3 접근성 표시 확인. 중앙 560px 컨테이너·화면 안 버튼. `/tmp/scenenote68-ui/onboarding-1440.png` |
| M-2 웹 375 | 부분 확인 | 온보딩·로그인·가입·메일 요청·복구 세션 없는 설정 안내 화면의 가로 폭 375 및 버튼 노출 확인. 마지막 장 버튼 높이 52.5/48/48, 하단 788<812. 768 온보딩도 넘침 없음. 유효한 복구 세션의 새 비밀번호 폼은 미확인(대신 로그인/복구하지 않음) |
| M-3 웹 375 | 확인 범위 통과 | 로그인/가입 보기·숨기기, 이메일 Enter→비밀번호(ref), 비밀번호 Tab→보기→제출, Enter→한국어 필드 검증, 보기 버튼 44×44, 검증 실패 후 시험값/보기 상태 유지. 실제 서버 실패와 복구 폼 두 칸은 미확인. 시험값은 합성이며 화면 캡처로 유지 확인. `/tmp/scenenote68-ui/sign-in-validation-retained-375.png`, `sign-up-validation-375.png` |
| M-4 웹 실제 로그인 실패 | 미확인 | 실제 계정으로 로그인하지 않았다. 오류 변환은 순수 테스트와 격리 훅 실행, pending 스타일/상태는 정적 검사로만 확인 |
| M-5 웹 로그인 후 오프라인 | 미확인 | 실제 계정으로 대신 로그인하거나 사용자 세션을 오프라인으로 전환하지 않았다. 24곳 연결·한국어 통과/영문 대체는 자동 검사로 확인, 화면별 실제 재시도는 남음 |
| M-6 iOS 세로 | 미확인 | `xcrun --find simctl` 실패(도구 없음), 연결 실기기 없음. 안전 영역·가상 키보드·글자 1.3배·실패 상태 유지 실기기 확인 필요 |

- D-1~D-6 변경 없음. 구현은 완료됐고 실제 계정의 M-4·M-5, 복구 세션 폼과 iOS M-6 확인은 남긴다. Edge Function·DB 변경이나 서버 배포가 필요한 작업은 아니다.

## 시즌별 진행 범위 일치 (2026-10-26)

- 사용자 승인에 따라 [17 §11](17_season_library_tracking_spec.md)·[48](48_content_detail_completed_progress_fixes_spec.md)의 진행 범위를 확정했다. 각 10화인 시즌1 10화+시즌2 3화의 경우 시즌 항목은 `10/10`·`3/10`, 작품 전체는 `13/20`이다. 서비스 매핑·수동/상태 캐시·상세 입력·완료 제안·에피소드 선택·방영 안내를 같은 범위로 연결했다.
- 수동 저장값과 기존 NULL 등록은 유지한다. 시즌2 첫 회차 체크 해제가 시즌1 마지막 회차 포인터를 저장하던 경계와 기존 null 시즌 수동값의 동기화를 보정했다. 선택 시즌 메타데이터/화수 누락 시 다른 시즌 값을 대입하지 않으며 AniList 표시 기수와 실제 단일 시즌 구분을 보존한다. DB 마이그레이션·운영 데이터 변경·서버 조작·배포·설치·커밋은 하지 않았다.
- 자동 검증: 기준선 **1355/1355** → 최종 `npm test` **1378/1378**(신규 회귀 23개), `npm run typecheck`, `npm run lint` 통과. 최초 `npm test`는 sandbox의 tsx IPC 제한으로 시작하지 못했고, 기준선은 같은 파일을 `node --import tsx --test`로 실행했다. 최종 npm 명령은 승인된 실행 환경에서 통과했다. 로그 `/tmp/scenenote-season-progress-final-{tests,typecheck,lint}.log`.
- 연결 검증: 실제 서비스 `getLibraryItems`와 실제 mutation의 낙관적 갱신/실패 복구 코드를 합성 Supabase 경계 및 QueryClient로 실행했다. 최초 조회, 두 목록 캐시, 모의 저장/재조회, 완료→보는 중, 실패 롤백, 직접 설정 초기화, 다른 등록행 보존을 확인했다. 네트워크 0회이며 실제 Supabase/RLS·실제 React 화면 실행을 의미하지 않는다. 이 검증은 `scripts/libraryProgressIntegration.test.ts`에 보존해 기존 `npm test`에 자동 포함된다. 설치된 `tsx` 기준으로 esbuild를 찾으며 새 의존성은 추가하지 않는다. 자식 프로세스에서 네트워크를 차단하고 합성 데이터만 사용하며 임시 번들은 항상 정리한다. 전체 1378개 검증 뒤 추가한 통합 시나리오 1개는 별도로 1/1 통과했다(7개 연결 확인). 결과 `/tmp/scenenote-progress-persisted-integration.log`.
- 웹 375/768/1440과 iOS/Android 실제 화면은 이번에 조작하지 않았다. 운영 계정 저장·완료/해제·재조회, 기기별 입력·접근성 확인이 남는다. UI 스타일 추가/변경 없이 기존 컴포넌트를 사용했으며 `EpisodeProgressCard`의 기존 토큰 직접값 16줄은 범위 밖으로 유지했다.


## 라이브러리 성우·출연배우 2명 표시 (2026-10-25)

- 검색 추천과 같은 표시를 요청받아 라이브러리 `ContentCard`·`ContentGalleryCard`의 확장 기능 플래그에 묶인 출연진 표시를 공용 `ContentCast`로 교체했다. 검색의 `RecommendationCast`도 이를 재사용한다. 기존 이름 정렬·중복 제거·한글 변환·애니메이션 영화 성우 판정을 공유한다. 출연진이 있으면 저장값을 사용하고 없으면 빠른 보기와 같은 상세 Query 캐시(10분)를 사용한다. 영화/TV 조회 구분, 로딩·실패·정보 없음 안내를 유지하며 수동 작품은 외부 조회하지 않는다. 사용처가 사라진 `useLibraryItemCast`는 제거했다.
- 전체 `npm test` **1349/1349**, typecheck·lint·diff 검사 통과. 공용 순수 함수의 기존 테스트로 출연 순서·2명 제한·빈 이름/중복 제거·한글 변환·영화 조회·성우 분류를 검증했다. 서버·DB·사용자 감상 기록 변경 및 배포 없음.
- 실제 로그인한 8081 웹에서 갤러리·자세히 보기 모두 단다단 3기 성우 ‘하나에 나츠키 · 와카야마 시온’, 100일의 거짓말 배우 ‘김유정 · 진영’, 영화 개인적인 택시 배우 2명 표시를 확인했다. 갤러리 375/768/1440 및 자세히 375에서 이름 표시와 가로 넘침 없음을 확인했다. 보기·viewport 복원, 증빙 `/tmp/scenenote-library-cast-{desktop,mobile}.png`. iOS/Android 실기기·큰 글자, 수동 작품·강제 조회 실패 상태는 실제 환경에서 미검증이다. 외부 API 조회를 기존 상세 경로로 실행해 확인했으며 인증 정보를 추출하지 않았다.

## 검색 추천 카드 성우·출연배우 표시 (2026-10-24)

- 영화 누락 정정: 표시 대상을 모든 콘텐츠 유형으로 넓히고, 영화 조회를 TV 고정에서 `movie`로 수정했다. 갤러리·목록 모두 영화 출연진 최대 2명을 표시하며 애니메이션 영화는 정규화한 추천/상세 장르로 성우를 구분한다. cast가 없을 때도 영역을 유지하고 정보 없음 안내를 표시한다. 배우 이름·추정 데이터를 추가하지 않는다.
- 검증: 기준선 1334/1334 → 전체 1336/1336, typecheck·lint 통과. 기존 movie 제외 기대값을 새 요구인 출연배우 표시로 정정했고 영화/TV 조회 경로·애니메이션 영화 장르별 회귀 2개를 추가했다. 실제 로그인 8081 웹 갤러리와 목록에서 ‘두잉 라이프’, ‘인생, 사랑하다’, ‘텐징’ 출연진 2명을 확인했다. 375/768/1440px 문서 가로 넘침 없음. 증빙 `/tmp/scenenote-movie-cast-desktop.png`. 애니메이션 영화 라벨은 자동 테스트로 검증했고 실작품 수동 사례는 이번 추천 묶음에 없어 미검증이다. 네이티브 실기기 검증 환경 부재는 동일하며 서버·DB·사용자 감상 기록 변경과 배포 없음.


- 후속 요청: 검색 기본 보기를 갤러리로 바꾸고 기존 저장 버전 0도 한 번 갤러리로 이관한다(이후 선택은 저장). 성우 이름은 공용 `formatPersonName`을 재사용해 API 로마자 읽기의 한글 표기를 우선 표시하며 원문만 있거나 변환 불가면 원문을 보존한다. 구 서버 cast에 source가 없는 경우 작품 source를 적용한다. 이름 하드코딩·추가 API 요청·서버 변경 없음.
- 후속 검증: 이름 회귀 4개(한글 변환/기존 한글 우선/변환 불가/구 source 누락), 전체 1334/1334·typecheck·lint 통과. 실제 로그인 웹에서 첫 진입 갤러리 선택과 ‘카쿠마 아이 · 미키 시니치로’, ‘코시미즈 아미 · 스자키 아야’ 표시를 확인했다(자동 음역은 공식 한글 표기와 다를 수 있음). 375px 문서 넘침 없음. 증빙 `/tmp/scenenote-cast-korean-gallery.png`. 네이티브 검증 환경 부재는 동일하다.


- 사용자 요청으로 추천 갤러리·목록 제목 아래에 애니 성우, 드라마 출연배우를 API 출연 순서로 최대 2명 표시한다. 공통 `RecommendationCast`가 빠른 보기의 상세 조회·캐시를 재사용하고, 순수 함수가 빈 이름·인물 중복을 제거한다. 조회가 늦거나 실패해도 추천·추가·완료 동작은 대기시키지 않는다. API가 1명만 주면 1명만 표시하며 임의 이름을 채우지 않는다.
- 기준선 테스트 1326/1326 → 변경 후 1330/1330, typecheck·lint 통과. 새 테스트는 유형별 라벨, API 출연 순서/원본 보존, 빈 이름·중복 성우, 공급자 identity·정보 부족을 검증한다. 실제 로그인 웹 8081에서 갤러리·목록의 성우 2명과 드라마 ‘당신이 잠든 사이에’의 ‘수지 · 이종석’을 확인했다. 375/768/1440px 문서 가로 넘침 없음. 첫 추천 조회의 운영 546 오류는 재시도 후 정상 응답했으며 이 작업에서 서버 수정·배포는 하지 않았다. 증빙 `/tmp/scenenote-recommendation-cast-desktop.png`, `/tmp/scenenote-recommendation-cast-mobile.png`.
- iOS/Android 실기기·큰 글자·스크린리더는 실행 환경 부재로 미검증이다(`simctl` 없음). 사용자 감상 기록은 변경하지 않았다. 인물 이름은 기존 상세 API의 이름을 사용하므로 공급자에 따라 일본어 원문일 수 있다.

## 템빨 넷플릭스 누락 정정 (2026-10-20)

- 사용자가 실제 넷플릭스 제공 작품의 누락을 신고했다. AniList 212888의 선공개일(2026-09-27)과 TMDB 324502 시즌 1의 TV 방영일(2026-10-02)이 달을 넘기면서 직전 같은 월 판정이 실패했다. 정확한 시즌 1 API에는 Netflix·Watcha·TVING이 있으며 [넷플릭스 공식 페이지](https://www.netflix.com/kr/title/82948047)도 에피소드 3개를 표시했다. 운영 v4는 `lookup_version` 없는 `scope:content`를 반환해 앱에서 차단되는 별도 배포 불일치도 실제 로그인 웹 응답으로 확인했다. 증빙 `/tmp/scenenote-temppal-production-before.json`.
- [54 §16](54_anime_sequel_watch_providers_fixes_spec.md#16-2026-10-20-후속-정정--템빨-누락과-구서버-캐시)에 따라 같은 시즌 번호·연도를 유지하면서 날짜 차이 7일 이내로 보정한다. 다른 기수·인접 연도·합쳐진 1기 추정은 금지한다. 구계약 캐시는 1시간을 기다리지 않고 다음 포커스당 1회 재조회하고, 정상 v2 미확인 캐시는 TTL을 유지한다. 구응답 때문에 조회하지 못하는 안내를 실제 데이터 미확인과 구별했다.
- 회귀 검증: 서버 새 회귀 수정 전 83/88 → 수정 후 88/88. 최종 전체 **1326/1326**, typecheck·lint·웹 export(종료 0, Expo 종료 강제 정리 안내 포함)·Deno get-watch-providers 검사·diff 검사 통과. 로그 `/tmp/scenenote-temppal-final-{tests,typecheck,lint,build}.log`. 실제 TMDB와 수정 helper 재검증에서 `/tv/324502/season/1/watch/providers`만 조회해 시즌 1 제공처를 얻었다(`/tmp/scenenote-overgeared-season-fixed.jsonl`).
- 실제 핸들러 fixture 23/23 통과(템빨 5일 차이 성공·8일 차이 거절·앞선 3기 오매칭 차단 포함). 인증과 외부 fetch는 모사이며 운영 앱과 분리한 검사다. 결과 `/tmp/scenenote-watch-providers-handler-validation.json`. 단일 함수 격리 배포 후보 `/tmp/scenenote-ott-deploy-candidate`와 SHA manifest·롤백 안내를 준비했다(`/tmp/scenenote-ott-deployment-readiness.md`).
- 사용자 단독 함수 배포 승인 후 `get-watch-providers`만 격리 후보에서 배포했다. 직전 CLI 연결 프로젝트·앱 대상 일치와 운영 v4, 후보 11개 파일의 SHA 일치를 재확인했다. 배포 후 **v5 ACTIVE·verify_jwt=true**, 다른 13개 함수의 버전·상태·설정 불변, 무인증 POST 401을 확인했다. 내려받은 v5의 정규화 실행 코드 SHA는 승인 후보와 같다. DB·secret·사용자 기록 변경 없음. 운영 백업 `/tmp/scenenote-ott-production-backup`, 배포 로그 `/tmp/scenenote-ott-deploy.log`, 검증 `/tmp/scenenote-ott-deployment-verification.json`.
- 배포 후 실제 로그인 웹: 템빨은 `lookup_version:2`, 요청 시즌 1·`scope:season`·TMDB 시즌 1로 **넷플릭스·티빙·왓챠**가 표시됐다. 데스크톱 1440px·모바일 375px에서 확인했고 모바일 문서 폭 375로 가로 넘침이 없다. 사용자가 기존에 열어둔 탭에도 세 제공처가 표시되는 것을 확인했다. 전생 귀족 3기는 요청 시즌 3·`scope:null`·빈 제공처로 확인돼 이전 시즌 넷플릭스가 섞이지 않는다. 임시 진단 코드를 제거하고 QA 탭·viewport를 정리했다. 증빙 `/tmp/scenenote-temppal-deployed-{desktop,mobile}.png`, `/tmp/scenenote-temppal-deployed-response.json`, `/tmp/scenenote-season3-deployed-response.json`.
- iOS/Android 실기기·큰 글자·스크린리더는 실행 환경이 없어 미검증이다. 서버 응답의 운영 확인과 네이티브 화면 검증은 구분한다. 추천 배지 변경의 `personalized-recommendations` 배포는 이번 승인 범위에 포함되지 않아 남아 있다.

## 작품의 선택 시즌 기준 OTT 정정 (2026-10-20)

- 사용자 신고 작품은 AniList 185756의 3기다. 기존 시리즈 전체 제공처를 3기 화면에 보여주던 동작을 [54의 후속 계약 §15](54_anime_sequel_watch_providers_fixes_spec.md#15-2026-10-20-후속-정정--선택한-시즌의-제공처만-표시)으로 대체했다. AniList는 원제 기수·방영일로 TMDB 시즌을 검증하고, TMDB 명시 시즌은 시즌 제공처 API만 조회한다. 시즌이 없거나 모호하면 미확인이며 시리즈 제공처로 채우지 않는다. 정확한 시즌의 200 응답은 국내 정보가 비어도 해당 시즌의 해외 정보만 보존하고, 404와 구별한다.
- 앱은 버전 2·선택 시즌 일치가 확인된 응답만 표시하고 구서버의 시리즈 응답도 차단한다. “시즌 3 기준”·미확인 안내·재시도를 추가했으며, 캐시는 시즌·제목·방영일별로 분리한다. 라프텔 검색에도 기수를 넣는다. 추천의 시리즈 ID만으로 붙던 AniList/명시 시즌 OTT 배지는 보류하며 후보 개수·순서·필터는 유지한다.
- 실데이터: TMDB 237150은 시즌 1(2024-04-07, 29화)만 반환해 새 helper는 3기 제공처를 조회하지 않고 미확인으로 처리했다. 대조 작품 전슬 4기는 `/tv/82684/season/4/watch/providers`에서 KR 왓챠·티빙을 반환했다. [넷플릭스 공식 페이지](https://www.netflix.com/kr/title/81769856)의 시즌 2개 표시는 3기 제공 근거가 아니다. 라프텔 공식 검색의 3기(47318)에 1화 재생하기 링크가 있음을 확인했지만, 이 수동 확인을 앱의 자동 제공처 데이터로 하드코딩하지 않았다. 로그 `/tmp/scenenote-ott-probe.jsonl`, `/tmp/scenenote-ott-live-check.jsonl`.
- 실제 로그인 웹 8081: 신고된 상세의 375·1440px에서 시리즈의 넷플릭스 등 목록이 사라지고 시즌 3 미확인 안내가 표시됨을 확인했다. 문서 폭은 화면 폭과 같고 재시도 버튼은 높이 44px다. 다시 확인하기 뒤에도 잘못된 제공처가 없으며 라프텔에서 3기 찾아보기는 해당 검색 결과를 연다. 증빙 `/tmp/scenenote-season-ott-{desktop,mobile}.png`. 기존 서버를 재사용하고 검증용 탭·viewport 설정을 정리했으며 감상 기록을 변경하지 않았다.
- 실제 핸들러를 인증 모사·외부 fetch fixture로 실행한 21/21 사례가 통과했다(선택 시즌 URL, 합쳐진 시즌 차단, 같은 연도 후속기, 200 해외/빈 응답과 404 구별, 입력 400·공급자 오류 503). 이 검사는 운영 인증·배포 검증이 아니다. 결과 `/tmp/scenenote-watch-providers-handler-validation.json`.
- 최종 자동 검사: `npm test` **1316/1316**, typecheck·lint·웹 build(export)·Edge 16개 Deno check·diff 공백 검사 통과. 로그 `/tmp/scenenote-season-ott-{tests,typecheck,lint,build}.log`, `/tmp/scenenote-watch-season-deno.log`. 웹 export는 종료 코드 0이며 export 뒤 Expo의 종료 강제 정리 안내가 남았다. 리뷰 후 AniList 극장판의 TV 오입력·구서버 캐시 차단, 네이티브 스택의 포커스 복귀 시 TTL 재검사도 보완했다. 네이티브 포커스 동작은 코드/정적 검사까지이며 실기기 실행 증거와 구분한다.
- 운영 배포·DB·secret 변경은 하지 않았다. 클라이언트는 구응답의 오표시를 막지만 새 시즌 조회에는 `get-watch-providers`, 추천 배지에는 `personalized-recommendations` 재배포가 필요하다. iOS/Android 실기기·큰 글자·스크린리더와 새 서버 배포 후 실제 앱의 성공 제공처 표시는 실행 환경/배포 범위 밖이어서 미검증이다. 제목에 기수 표식이 없는 AniList 후속작, TMDB가 여러 기수를 한 시즌으로 합친 작품, AniList 극장판은 자동 제공처가 미확인으로 남을 수 있다.

## 모바일·웹 사용성 중심 코드 점검 (2026-10-20)

- 검색 입력에 44pt 이상 지우기 버튼·포커스 유지를 추가하고 자동 대문자/자동 교정을 끈다. 검색 목록은 키보드가 열린 상태에서 행동을 누를 수 있게 하고 스크롤 시 키보드를 닫는다. 검색 추가 실패·라이브러리 진행 저장/상태 제안·핀 저장/삭제 오류를 기존 한국어 토스트 흐름으로 맞췄다. 핀 삭제는 공통 확인, 저장 중 태그 변경 차단을 적용했다. 토스트 행동/닫기 버튼은 최소 44×44pt로 보완했다. 라이브러리 목록·갤러리의 `anime` 등 내부 코드는 기존 분류 규칙의 한국어 표시명을 사용한다.
- 기록 변경 뒤 오래된 값이 남던 경로를 보완했다. 라이브러리 추가/상태 변경/삭제와 핀 생성/수정은 프로필 통계도 무효화한다. 인물 한글 이름을 자동으로 되돌릴 때 기존 자동 보정 캐시도 stale 처리한다. 초기 인증 조회가 늦거나 최신 인증 이벤트와 순서가 뒤바뀌어 세션을 잃는 문제를 고치고 계정 변경/자동 로그아웃 때 Query 캐시를 비운다. 현재 데이터 흐름은 [08](08_frontend_architecture.md)에 반영했다.
- 영화 핀의 제목 보강이 TV 상세를 조회하던 문제를 고치고 작품 핀을 시즌→회차→시간순으로 정렬한다. 추천 취향 보충은 아직 조회하지 못한 질의도 커서에 남겨 시간 제한/일부 실패를 목록 끝으로 오인하지 않게 했다. Edge JSON 본문·검색 인자 검증, 에피소드 조회의 관계 응답 정규화와 기존 Deno 타입 오류도 수정했다.
- 자동 검증: 시작 전체 테스트 1253/1254, 최종 `npm test` **1284/1284**, `npm run typecheck`, `npm run lint`(오류·경고 0), `npm run build`(웹 export), Edge Function **16개 Deno check**, `git diff --check` 통과. 기존 실패 1건은 docs/33의 “최근 공개작” 계약을 여전히 “최신”으로 검사하던 기대 문구를 정정했으며 추천 순서/모드 검증은 유지한다. 새 회귀는 인증 순서 7개·JSON 검증 12개·취향 보충 커서 3개·핀 제목 보강 5개·에피소드 관계 응답 3개다. 로그는 `/tmp/scenenote-audit-final2-{test,typecheck,lint,build}.log`, `/tmp/scenenote-audit-deno-fixed.log`. 인물 자동 이름 복원은 실제 mutation 콜백과 격리 QueryClient/QueryObserver로 재조회 1→2회도 확인했다.
- 실제 로그인 Chrome 웹(8081): 검색 320/375/768/1440px에서 가로 넘침 없음, 지우기 버튼 44×48px·입력 포커스 유지, 320px 필터 시트의 적용/취소 노출·취소 후 포커스 복귀를 확인했다. 375px 라이브러리의 2열 갤러리·6개 탭·한국어 유형, 에피소드→핀 작성 맥락을 확인했다. 잘못된 시간 `12:3x`는 원문과 오류를 유지하고 저장을 막았으며, 입력을 비우고 취소해 기록은 저장하지 않았다. 격리된 실제 ToastViewport의 320/375px 행동·닫기·44pt 영역도 실행 확인했다(증빙 `/tmp/scenenote-audit-ui/toast-375.png`). 임시 QA 파일/탭은 제거했다. 오래된 번들을 내주던 기존 Expo 프로세스만 확인해 같은 8081 포트로 재기동했다.
- 미검증: iOS/Android 실기기·가상 키보드·VoiceOver/TalkBack·큰 글자, 실제 계정의 저장/삭제 성공 및 강제 네트워크 실패, 운영 Edge 응답. `simctl` 실행 도구/연결 기기가 없어 네이티브 검증은 남긴다. DB·secret·운영 배포와 감상/핀 기록 변경은 하지 않았다. 서버 수정의 운영 반영에는 해당 Edge Function 재배포가 필요하다.
- 당시 남긴 진행 범위 충돌(전체 시즌 분자/선택 시즌 분모, `13/10`)은 사용자 승인 후 2026-10-26 상단 기록과 docs/17 §11에 따라 해소했다. 아래의 10월 20일 검증 결과는 당시 범위로 보존한다.

## 라이브러리 공백 무시 검색 (2026-10-16)

- 사용자 캡처의 `감정스킬로`가 `감정 스킬로`에 일치하지 않던 원인은 `filterLibraryItems`의 공백 포함 문자열 비교였다. 기존 검색에 각 필드·검색어의 공백 제거 비교를 추가했다. 제목·원제·제작진·출연진에 적용하고 다른 필터·정렬은 유지한다. 목록·갤러리와 웹·네이티브는 같은 순수 필터를 사용한다.
- 관련 테스트 16/16 통과. 새 사례 8개 중 6개가 수정 전 실패했고 수정 후 모두 통과했다(붙여 쓰기·임의 띄어쓰기·짧은 검색어·탭/전각 공백·원제/인물·필터 유지·필드 경계). typecheck 통과, lint 오류 0/기존 `batchedQuery.test.ts` 경고 1, diff 검사 통과.
- 실제 로그인 웹·iOS·Android 화면 수동 검증은 이번 작업에서 실행하지 않았다(순수 필터 실행으로 검증). 서버·DB 변경 및 배포 없음. 기존 다른 작업의 변경은 보존했다.

## 회차 선택을 실제 공개 에피소드 목록으로 전환 (2026-10-16)

- 사용자 후속 요청으로 앞선 nextAiringEpisode 기반 공개 회차 추정을 교체했다. 회차 선택은 fetch-episodes availability_only의 `released_episodes` 행만 사용한다. AniList는 streamingEpisodes의 제목에 명시된 번호와 HTTP(S) 링크, TMDB/TVmaze는 실제 에피소드 목록의 공개일이 지난 행을 쓴다. 다음 방영 정보는 예정일 안내에만 남기며 공개 회차 계산에는 사용하지 않는다. 빈 목록에 총 화수나 추정 수치를 넣지 않는다.
- 선택 번호는 API 목록 그대로이며 [1,3]이면 2를 생성하지 않는다. 이전 전체 화수/공개 최댓값 기반 선택 수 테스트는 새 요구에 맞춰 명시 번호 테스트로 변경했다. 기존 테스트 기준선 1233/1234에서 최종 1235/1236, 기존 추천 엔진 실패 1건 유지. 스트리밍 목록 정규화·날짜 필터 새 회귀 2개는 구현 전 실패, 후 통과. typecheck 통과, lint 오류 0/기존 batchedQuery.test.ts 경고 1, Edge 전체 번들 문법·diff 검사 통과.
- 실제 API 검증: AniList 185756은 streamingEpisodes=[] 반환. 운영 상세도 source=anilist_streaming, episodes=[]를 받아 목록 부재 안내와 직접 입력을 표시한다. 이 작품의 라프텔 공개 3화를 API로 확보한 것은 아니며 임의 대체하지 않았다. AniList 16498의 실제 streamingEpisodes 25행은 25개 번호 모두 변환됨 확인(HTTP 링크 포함). 로그 `/tmp/scenenote-released-list-{before,red,after,typecheck,lint}.log`, 표본 `/tmp/scenenote-published-list-sample.json`, 화면 `/tmp/scenenote-published-list-empty.png`.
- 사용자 배포 요청이 이어지는 범위에서 fetch-episodes만 배포했다. 최종 v10 ACTIVE, verify_jwt=true 확인. DB·사용자 기록 변경 없음. 임시 로컬 응답 진단 코드 제거. iOS/Android 실기기·API 목록 제공 작품의 네이티브 선택 동작은 환경 부재로 미검증. 실제 OTT별 제공 회차와 AniList 스트리밍 링크 목록의 지역 차이는 남는다.

## 총 화수 미정 작품의 회차 선택 복구 (2026-10-16)

- 사용자 신고는 0이라는 시청 값이 아니라 1·2·3화 빠른 선택 영역 누락이었다. `EpisodeProgressCard`가 총 화수 null이면 선택 영역을 숨기고 공개 회차를 조회하지 않았다. AniList 3기는 별도 콘텐츠인데 등록 표시 기수 3과 실제 시즌 행 1이 달라 조회가 연결되지 않는 문제도 확인했다.
- 기존 공개 회차 훅을 `useEpisodeAvailability`로 재사용하도록 분리하고, 실제 시즌을 골라 조회한 공개 회차로 빠른 선택을 표시한다. 총 화수 미정 표시·기존 입력 상한·진행 분모·완료 판정·개인 시청 기록은 유지한다. 조회 중/없음/실패 안내와 재시도 추가.
- 자동: 시작 1231/1232, 최종 1233/1234 통과, 기존 추천 엔진 실패 1건만 유지. 공개 회차 선택 수 회귀는 구현 전 실패·후 통과, 독립 AniList 후속기의 실제 시즌 선택 회귀 추가. typecheck·lint·diff 검사 통과. 로그 `/tmp/scenenote-airing-choices-{before,red,after,typecheck,lint}.log`.
- 실제 8081 작품 상세: 운영 API가 공개 3화를 반환하고 현재 3화까지 공개 안내 및 1·2·3화 radio 표시. 3화 선택 시 입력 3 반영을 확인한 뒤 입력을 0으로 복원했으며 저장하지 않았다. 375·768 폭에서 문서 폭이 화면 폭과 같음 확인, 1440 화면 증빙 `/tmp/scenenote-airing-choices-fixed.png`. viewport 복원. 임시 진단 로그 제거. 서버·DB 배포 불필요(기존 API 정상). iOS/Android 실기기·큰 글자는 실행 환경 부재로 미검증.

## 검색 종료 문구 정렬 (2026-10-16)

- 검색 결과 끝의 `모든 결과를 확인했습니다.`만 Text로 직접 렌더링돼 FlashList의 확장 여백 끝에 붙던 문제를 수정했다. `app/search.tsx`에서 기존 `loadMoreFooter`로 감싸 중앙 정렬·64pt 최소 높이·상하 여백을 재사용하고, 문구는 typography.caption·textMuted·줄바꿈 가능한 스타일로 표시한다. 추천 스켈레톤·공용 꼬리말 스타일·검색 동작은 변경하지 않았다.
- 웹 8081 실제 검색에서 1440·768·375 폭의 중앙 정렬 확인. 375·768 문서 폭은 각각 화면 폭과 같고 가로 넘침 없음, 중앙 오차 0px. 768 갤러리에서도 중앙 정렬과 꼬리말 높이 64 확인. 보기 모드와 viewport 복원. 증빙 `/tmp/scenenote-search-footer-fixed.png`.
- npm test 1231/1232(기존 추천 엔진 실패 1개), typecheck·lint 통과. 새 단위 테스트는 스타일 감싸기 변경이라 추가하지 않았다. iOS/Android 실기기와 큰 글자 검증은 실행 환경 부재로 미검증이다. 서버 배포·DB 변경 없음.

## 애니 검색 전체 시즌 운영 배포 (2026-10-16)

- 사용자 배포 요청에 따라 앱 설정과 CLI 연결 프로젝트 일치를 확인하고 `search-content`만 `--use-api`로 배포했다. 운영 **v28 ACTIVE, verify_jwt=true** 확인. docs/62의 2~8기 펼치기 및 AniList 후속 조회와 커밋된 docs/56의 짧은 검색어 보정이 함께 반영됐다. 다른 함수·DB·secret 변경 없음.
- 구현 검사: `npm test` 1231/1232(기존 추천 엔진 실패 1개), typecheck·lint·esbuild·diff 검사 통과, TMDB 골든 전후 23/23. AS-1~AS-3·AF-1~AF-7은 구현 전 전부 실패, 구현 후 전부 통과. 기존 1·2단계와 공용 조회 헬퍼 및 기존 테스트 보존 확인.
- 실제 8081 웹, 기존 로그인 세션 사용: `감정스킬로`에서 AniList 1기·2기·3기 세 카드와 3기 제목 확인. 응답 word_split_fallback=true, anime_follow_up=true, 재조회 cached=true. 전체 제목은 같은 세 카드와 두 플래그 false. `너말고`는 `너 말고 다른 연애` 포함 2개, word split만 true. `오징어게임`은 기존 시즌 결과와 두 플래그 false. 네 응답 모두 failedSources=[] 확인. 카드 추가·완료와 로그인 대행 없음.
- 증빙: `/tmp/scenenote62-deployed-seasons.png`, `/tmp/scenenote62-deploy-responses.json`, `/tmp/scenenote62-deployed-functions.json`, `/tmp/scenenote62-deploy-drift.log`. 플래그 확인용 임시 로컬 진단 코드는 원래 파일과 바이트 단위로 동일하게 복원. 기존 서버 재시작 없음.
- iOS M-4는 simctl 도구가 없어 미검증. edge:drift는 미커밋 코드 때문에 배포 후에도 search-content uncommitted로 표시하며 v28 배포 성공과 구분한다. 다른 함수들의 배포 불일치는 이번 범위 밖이다.

## 검색 추천의 라이브러리 조회 오류 정정 (2026-10-10)

- 검색 화면의 추천 영역에서 `라이브러리 정보를 불러오지 못해 취향을 분석할 수 없습니다`를 재현했다. 임시 오류 진단으로 시즌 조회의 `Bad Request`, 작품 ID 628개를 확인했다. `getLibraryItems`의 메타데이터 보강에서 전체 UUID를 한 `.in()` URL로 요청하던 것을 100개 ID씩 분할하여 요청 길이를 줄였다. 진단 코드는 제거했다.
- 감상·시즌·시청 진행·방영일 4개 조회에 `readBatchedRows`를 적용했다. 각 묶음은 ID 정렬과 1000행 페이지 조회로 결과 누락을 방지하고, 후속 묶음 실패 시 부분 성공으로 처리하지 않는다. 추천 필터·개인 기록·D-N·서버 및 DB 계약 변경 없음.
- 자동: 시작 경로·git 상태와 `npm test` 기준선 확인(1068/1069). 수정 후 1073/1074, 기존 추천 엔진 `uses latest-popular fallback ordering with an empty library` 1건만 실패. 새 5개 테스트는 628개 ID 분할·추가 페이지·후속 실패·빈 입력/중복·잘못된 크기를 확인한다. typecheck·lint·diff 공백 검사 통과. 로그 `/tmp/scenenote-library-error-{before,after,typecheck,lint}.log`.
- 실제 웹: 기존 8081 검색 화면의 동일한 2025년·애니/드라마·일본/한국 필터에서 오류 문구 제거, 추천 12개 표시와 새 추천 버튼 활성 확인. 증빙 `/tmp/scenenote-search-library-recovered.png`. 서버 재시작·배포·계정 기록 저장 없음. iOS/Android 실기기는 실행 환경이 없어 미검증이며, 실제 계정의 작품 완료 저장은 이번 조회 검증에 포함하지 않았다.

## 추천 캐시 카드 완료 무반응 정정 (2026-10-10)

- 실제 8081 검색 화면에서 라이브러리 조회 오류와 기존 추천 카드가 함께 표시되고, `모텔 캘리포니아 완료` 클릭이 반응 없이 끝나는 상황을 재현했다. 추천 요청이 비활성화되면 `removeOptimistically`가 null을 반환하여 저장 이전에 종료하는 것이 원인이다.
- `usePersonalizedRecommendations`의 캐시 제거·복원 조건을 요청 활성 조건과 분리했다. 현재 계정·추천 캐시 identity·마운트 범위를 확인하며 요청·자동 보충의 활성 조건은 유지한다. 캐시에서 카드를 찾지 못할 때 안내 토스트를 추가했다. [46 명세](46_recommendation_complete_action_spec.md#10-캐시-카드-완료-무반응-정정-2026-10-10)의 D-N 변경 없음.
- 자동: 시작 `git status --short`로 기존 변경 확인. 기준선 `npm test` 1066/1067, 수정 후 1068/1069. 새 회귀 2개는 구현 전 실패·구현 후 통과하며 기존 추천 엔진 `uses latest-popular fallback ordering with an empty library` 1건만 실패한다. typecheck·lint 통과. 로그 `/tmp/scenenote-complete-{before,red,after,typecheck,lint}.log`.
- 격리 웹: 실제 추천 훅과 모의 계정·캐시를 사용하여 활성→라이브러리 실패(요청 비활성) 전환 뒤 완료 경로 진입·캐시 제거, 저장 실패 복원을 확인했다. 서버 저장은 모사이며 실제 계정의 완료 저장 성공은 확인하지 않았다. 증빙 `/tmp/scenenote-completion-qa/result.png`. 임시 public QA 파일은 제거했고 기존 8081 서버 재시작·배포·DB 변경 없음.
- 미검증: 실제 계정 저장 성공, iOS/Android 실기기, 계정·필터 전환의 UI 연속 동작. 조회 장애와 네이티브 실행 환경 제약으로 남긴다. 계정·필터·언마운트 차단은 순수 함수 테스트로 확인했다.

## 검색·라이브러리 상세 복귀 스크롤 유지 (2026-10-03)

- `useListScrollRestoration` + 세션 전용 `listScrollStore`를 검색·라이브러리 FlashList에 연결했다. 계정·검색 조건·정렬·보기별 offset/표시 개수 분리, 레이아웃·페이지 준비 후 복원, 비활성 화면/복원 이벤트 제외를 적용한다. 라이브러리 복귀 시 첫 묶음으로 표시 개수를 줄이던 효과를 저장된 개수 복원으로 바꿨다. 새 조건은 처음부터 시작한다. 서버·API·DB·저장 필터 계약은 변경하지 않았다.
- 자동: 복원 대기·페이지 준비·짧아진 목록 clamp·새 검색 0 offset 순수 테스트 4개 추가. 전체 `npm test` 888/889, 기존 추천 엔진 `uses latest-popular fallback ordering with an empty library` 1건 실패. typecheck·최종 전체 lint·웹 build·diff 공백 검사 통과. 동시 작업의 임시 `public/__codex_misclick_qa.js` 때문에 중간 전체 lint는 실패했으며 해당 작업의 정리 후 재실행은 통과했다. 로그 `/tmp/scenenote-scroll-{tests,typecheck,lint,focused-lint,build}.log`.
- 웹: 기존 8081 서버의 별도 로그인 세션 탭에서 라이브러리 아래쪽 카드 → 상세 → 뒤로 후 같은 카드/확장된 표시 개수 유지 확인. 검색 `사랑`의 필터 밖 결과 모두 보기에서 아래쪽 작품 → 상세 → 뒤로 복귀 offset 1234→1235px 확인, `건담` 새 검색은 0px 확인. 그림 증빙 `/Users/youngilkim/.codex/visualizations/2026/10/03/01a0ff70-82c7-7311-ad18-bb54cca11cfb/scroll-restore/library-return.jpg`.
- 미검증: iOS/Android 실기기 제스처·큰 글자, 브라우저 새로고침(세션 메모리 보존 대상 아님), 오래된 Query 페이지가 GC된 뒤 복귀, 모든 추천·유사 검색/계정 전환 조합. 네이티브 실행 환경이 없어 플랫폼 동작 확인은 남긴다. 서버 재시작·배포·개인 감상 기록 변경 없음.

## 추천 추가 오입력 방지 (2026-10-03, 미커밋)

사용자가 의도하지 않은 모노노케 등록을 보고했다. [43 명세](43_recommendation_add_misclick_fixes_spec.md)에 따라 추가한 카드의 표시 인덱스를 유지하고 `추가 중`/`추가됨`으로 비활성화한다. 보충은 뒤에 붙이고, 추가 진행·800ms 예약 대기에는 기존 자동 보충을 보류한다. 갤러리/목록의 press 시작 identity 검증·동기 중복 잠금·작품 제목 포함 토스트·FlashList 완료 키 갱신을 추가했다. 당시 클릭/요청 로그는 없어 모노노케의 실제 등록 경위는 미확정이며 사용자 기록·DB·서버 배포를 변경하지 않았다.

- 자동 검사: MC-1~MC-9는 구현 전 신규 export 없음으로 실패, 구현 후 모두 통과. 시작 전체 테스트 875/876, 최종 888/889(이번 추가 9개, 동시에 다른 작업의 목록 스크롤 테스트 4개가 추가됨). 실패는 기존 추천 엔진 `uses latest-popular fallback ordering with an empty library` 1건이다. typecheck·lint·diff 공백 검사 통과. 로그 `/tmp/scenenote-misclick-{baseline,red,after,lint}.log`.
- 격리 웹: 실제 추천 갤러리/목록 카드와 순수 유틸을 사용하고 외부 저장 없이 지연을 모사했다. 768px 갤러리 A 더블클릭 → 시험 요청 A 1회, 모노노케 B 버튼 좌표 (285,576.875) 불변. 375px 목록 C 더블클릭 → C 1회만 추가. 1440px 컨테이너 선택 후 A/C는 `추가됨`·비활성, B는 활성, 보충은 끝에 유지. 임시 public QA 파일·시험 탭 정리, 기존 8081 서버 재시작 없음.
- 미검증: 로그인된 실제 Expo 화면의 전체 훅/서버 지연·실패 복원·키보드·계정 전환, 실제 viewport 375/768/1440, iOS/Android 세로·글자 1.3배·셀 재사용. 실제 계정 기록을 추가하지 않고 컴포넌트 격리 검사만 했다. 기존 Chrome 탭은 다른 작업이 사용 중이어서 조작하지 않았다. 42의 서버 지연 개선과 41의 취향 레인 재배포는 별도 후속 작업이다.


작성일: 2026-05-02

## 작품 상세 Disney+ 연결 오류 정정 (2026-10-03)

- 원인: `createProviderLink`가 만든 `https://www.disneyplus.com/search?q=...`이 없는 페이지로 연결됨. 한국어 검색 경로 역시 오류 페이지였고, 해당 페이지의 공식 홈 링크는 `/ko-kr`으로 정상 연결됨을 Chrome에서 확인했다.
- 서버 링크 생성과 클라이언트 클릭이 공유하는 `_shared/watchProviderLinks.ts`를 추가했다. 기존 서버 응답·캐시의 Disney 검색 URL만 홈으로 교정하며 실제 작품 주소와 다른 OTT 주소는 유지한다. `WatchProviderList`에 홈에서 작품명을 검색하라는 안내와 링크 열기 실패 한국어 토스트를 추가했다. 분류·정렬·카드 스타일·사용자 감상 기록은 변경하지 않았다.
- 검사: `npm test` 수정 전 842/843, 수정 후 846/847. 추가 회귀 4개 통과, 기존 추천 엔진 `uses latest-popular fallback ordering with an empty library` 1건만 실패. typecheck, lint, 웹 build(export), `npx --no-install deno check supabase/functions/get-watch-providers/index.ts`, diff 공백 검사 통과. 로그: `/tmp/scenenote-ott-{before,after,typecheck,lint,build,deno}.log`.
- 웹: 기존 8081 서버에서 메이드 인 코리아의 Disney Plus 버튼 → 정상 한국어 홈을 확인했다. 375 폭에서 안내 줄바꿈과 가로 넘침 없음(문서 폭 375)을 확인하고 viewport를 복원했다. iOS/Android 실기기·큰 글자, Disney 로그인 이후 작품 검색·재생, 다른 OTT의 실제 사이트 연결 및 강제 링크 열기 실패는 미검증이다. 기기/시뮬레이터와 OTT 로그인 없이 가능한 범위만 확인했다.
- 배포·DB 변경 없음. 클라이언트 교정은 이전 Edge 응답에도 적용된다. 운영 웹·앱에는 클라이언트 릴리스가 필요하며 서버에서 새 주소를 내려주려면 `get-watch-providers` 재배포가 필요하다.

## 라이브러리 기본 갤러리·카드 높이 정렬 (2026-10-03)

사용자 첨부 화면은 Underbar가 아닌 SceneNote 라이브러리와 일치해 이 저장소에서 수정했다. 기존 미커밋 변경은 보존했다.

- `src/stores/libraryUiStore.ts`: 기본 갤러리, 저장 설정 version 1로 이전 설정을 갤러리로 한 번 이관. 이후 사용자가 고른 상세/갤러리 보기는 기존 방식으로 저장한다. URL의 명시적 보기 선택은 유지한다.
- `src/components/content/ContentGalleryCard.tsx`, `app/(tabs)/library.tsx`: 정보 영역의 자연 높이(여백 포함)를 측정해 현재 폭·글자 배율에서 관측한 최대값을 모든 갤러리 카드의 최소 높이에 적용한다. 창 폭·글자 배율 변경 시 재측정하며 새로 렌더되는 더 큰 카드도 반영한다. 제목 두 줄 공간, 포스터 2:3, 기존 장르/상태 배지와 회차 이동 계약을 유지하고 이어보기 버튼의 중첩 Pressable을 제거했다. 기존 토큰·AppImage를 재사용하며 API/DB 변경은 없다.
- 실제 검사: `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check` 통과. `npm test`는 843개 중 842개 통과, 미변경 추천 엔진의 `uses latest-popular fallback ordering with an empty library` 1건 실패(추천 이유에 `최신`을 기대). 해당 테스트 파일 단독 실행에서도 재현됐으며 추천 엔진/테스트는 HEAD와 동일하다. 관련 라이브러리 반응형·URL·이어보기 테스트 24개 통과. 로그는 `/tmp/scenenote-gallery-{test,focused,existing-failure,typecheck,lint,build}.log`.
- 기존 8081 서버의 로그인된 Chrome에서 375·768·1440 및 기본 데스크톱 폭을 확인했다. 375의 카드 높이 438.25, 768의 445, 기본 데스크톱의 약 461로 각 폭에서 같은 행의 하단선이 일치했고 카드 좌우가 콘텐츠 범위 안에 있다. 회차 버튼 → 에피소드 목록 이동, URL 보기 파라미터 없는 `/library` 진입의 갤러리 선택을 확인했다. viewport 임시 설정을 해제했다. 서버 재시작·배포·개인 기록 변경은 하지 않았다.
- 미검증: iOS/Android 실기기·시뮬레이터, 시스템 글자 1.3배·스크린리더, 저장 설정 이관의 모든 기기 조합. Web build는 Native 동작 검증이 아니다. 각 기기에서 갤러리 기본 진입·큰 글자·긴 장르/상태 배지·회차 버튼·스크롤을 확인하고 기존 추천 테스트 실패는 별도 후속 작업으로 조사한다.

## 현재 작업 재개 기준 (2026-09-26)

코드 대조 기준: `main`, `198a064`의 작업 트리. 이번 작업은 Markdown 문서만 점검·보완했다. 아래의 **코드 확인**은 정적 조사 결과이며 실행·배포·실기기 검증 완료를 의미하지 않는다. 초기 5월 기록은 뒤에 별도로 보존한다.

| 영역 | 확인한 상태 | 근거·다음 확인 |
|------|-------------|----------------|
| 앱 구조·핵심 기능 | Expo Router, 인증, 검색/추천, 라이브러리, 진행률, 핀 CRUD 코드 존재 | [README](../README.md), [04](04_architecture.md), [08](08_frontend_architecture.md)에서 기능별 진입점 확인 |
| 5월 이후 기능 | 비밀번호 재설정, 리뷰, 라이브러리 제거, 회원 탈퇴, 공유 코드 존재 | `src/hooks/useAuth.ts`, `src/services/reviews.ts`, `src/services/library.ts`의 `deleteLibraryItem`, `src/services/account.ts`, `src/services/libraryShare.ts` |
| 기능 노출 | `EXTENDED_FEATURES_ENABLED=false`, `SEARCH_RECOMMENDATIONS_ENABLED=true`, `PEOPLE_FEATURES_ENABLED=true`, `SHARE_FEATURES_ENABLED=true`(2026-10-02, 라이브러리 공유·`/share`만) | `src/constants/features.ts`. 코드 존재와 노출은 다르다. 공개 공유 링크는 만료 미설정·발급 목록/회수 UI 없음(docs/11 선행 조건 미구현). 리뷰는 별도 검토 필요 |
| DB·서버 | `supabase/migrations/0001`~`0021` SQL, npm 배포 목록 14개 함수 존재 | 파일 존재만 확인. 원격 migration 적용·함수 버전·secret 설정은 이번에 조회하지 않음 |
| 문서 정비 | 실행 안내·목차·현행 코드 지도·과거 기록 구분, 공통 AI 규칙 보완 | 이번 검증은 경로/링크/스크립트와 diff 정적 점검. 앱 테스트·빌드·서버·DB 작업 없음 |

이번 문서 검증 결과: 변경 Markdown 18개에서 상대 링크·앵커 193건과 추가된 npm 스크립트명 14종을 로컬 검사해 오류가 없었다. 코드 경로는 실재 경로와 명시적인 부재 예제를 구분해 대조했다. `git diff --check`, 변경 범위·원문 보존 확인, 추가 문구의 비밀값 패턴 검사도 통과했다. 기존 Python 스킬 검증기는 `PyYAML` 미설치로 실행되지 않아 저장소에 이미 설치된 Node `yaml`로 두 스킬 및 네 에이전트의 frontmatter를 파싱하고 스킬 메타데이터·미완성 표식을 대신 검사했다. 의존성은 설치·변경하지 않았다. 실제 스킬 선택·새 세션 지침 로딩 및 앱 동작은 별도 확인 대상이다.

### 일본 드라마 원작 검색 복구 (2026-09-29)

`결혼 못하는` 검색에서 TMDB의 2006년 일본 원작(`13372`, 시즌 1)이 누락되고 2019년 후속작(같은 TMDB id, 시즌 2)만 표시됐다. TMDB 응답과 원격 검색 캐시에는 두 시즌이 모두 있었으나 배포된 `search-content` v25의 `compactResults`가 `source:id`만으로 합쳤다. 저장소의 시즌별 키(`source:id:season_number`)와 기존 T-1~T-5 회귀 테스트는 이미 이 결함을 수정한 상태였다.

- 사용자 승인 후 앱과 CLI의 프로젝트 ref `pstkeooflscvtaxxrwdf`를 대조하고 `search-content` 함수 하나만 배포했다. 원격 **v26 ACTIVE, verify_jwt=true** 확인. DB·secret·다른 함수는 변경하지 않았다.
- `normalize.test.ts` 20/20 통과, `deno check supabase/functions/search-content/index.ts` 통과. 변경 전 원격 코드와 현재 저장소의 차이는 `adapters/normalize.ts`의 시즌 병합 로직이었다.
- 8081 웹 서버를 복구하고 로그인된 Chrome에서 새로고침 후 같은 검색어를 실행했다. 2019년 일본 후속작, 2009년 한국 리메이크, **2006년 일본 원작(12화)** 카드가 각각 표시됐다. 증빙 화면: `/tmp/scenenote-search-2006-verified.png`. iOS·Android 실기기와 다른 검색어 전체는 이번에 재검증하지 않았다.

### Edge Function 배포 동기화 (docs/35)

- `supabase/functions/`를 바꾼 작업은 끝에 `npm run edge:drift`를 실행해 결과 표를 보고한다. `stale`·`not_deployed`·`uncommitted`가 있으면 재배포 대상 목록을 사람에게 넘긴다. 도구는 읽기 전용이며 배포하지 않는다.
- 검색 관련 변경은 `npm run search:golden`으로 12개 기준 작품을 다시 확인한다. 새 누락 사례는 `scripts/searchGolden.ts`의 `SEARCH_GOLDEN_CASES`에 추가한다.
- 2026-09-29 실측: 13개 중 11개 함수가 코드보다 오래된 배포, `delete-account` 미배포([35 2절](35_search_completeness_and_deploy_drift_spec.md#2-배포-불일치-실측-2026-09-29-kst)). 이번 구현에서 `search-content`는 미커밋 변경으로 표시되며 배포하지 않았다.
- 구현 검증: K-1은 수정 전 `anime ≠ jdrama`로 실패, 수정 후 검색 관련 93/93 통과. 전체 `npm test`는 시작 675/676에서 41개 테스트 추가 후 716/717이며, 기존 `uses latest-popular fallback ordering with an empty library` 1건은 이번 허용 파일 밖의 추천 테스트 실패로 남았다. `npm run typecheck`, `npm run lint`, `npm run build`(웹 export), `deno check supabase/functions/search-content/index.ts`, `git diff --check`는 통과했다. `npm run search:golden`은 실제 TMDB 조회 12/12, `npm run edge:drift`는 `search-content`의 미커밋 변경 등 재배포 대상 13개를 보고하고 종료 코드 1을 반환했다. 토큰 누락은 네트워크 호출 전 종료 코드 2를 확인했다.
- 8081 Chrome 웹에서 `결혼 못하는`에 2024년 필터를 적용하면 숨김 3개·"모두 보기"가 표시되고 세 카드를 열람할 수 있었다. 검증 뒤 계정 필터를 전체로 복원했다. 새 서버 계약과 국가 필터를 포함한 운영 동작은 `search-content` 재배포 전에는 웹에서 확인할 수 없고, iOS·Android 실기기는 이번에 실행하지 않았다.

### 추천 필터·API 재사용 후속 수정 (2026-09-26, 미커밋 작업)

이번 사용자 요청은 제외 안내만 반복하는 빈 추천과 API 낭비 수정이다. 기존 문서 정비·홈 개편 변경은 보존했다. [30 후속 범위](30_recommendation_fill_and_action_consistency_fixes_spec.md#6-2026-09-26-후속-요청-조회-전-필터와-재사용)에 따라 조회 전 계정 필터, 공개 메타데이터 영속 캐시, 미확인 후보 커서 재개, 필터별 Query key·커서 재시도를 구현했다. DB migration·secret 변경은 없다.

- 원격 `personalized-recommendations` v14를 별도 임시 디렉터리에 내려받아 비교: 로컬의 키워드 보강 및 최종 계정 제외 판정 연결이 빠져 있었다. 현재 앱과 CLI 연결 대상이 같은 프로젝트임을 확인한 뒤 이 함수만 배포했다. 최종 원격 v16 `ACTIVE`, `verify_jwt=true` 확인. 다른 13개 함수는 배포하지 않았다.
- 수정 범위: `app/search.tsx`, `usePersonalizedRecommendations.ts`, query key·추천 Feed/Preferences/Visibility 유틸, 서버 Catalog/Providers/Themes 및 새 Cache/ProviderFilters 모듈, 해당 회귀 테스트.
- 최종 자동 검증: `npm test` **537/537**, `npm run typecheck`, `npm run lint`, `npx --yes deno check supabase/functions/personalized-recommendations/index.ts`, `git diff --check` 통과. 자동 보충 잠금 해제 경합을 수정했고, 제공처 장애·복구 및 캐시를 사용하는 다음 페이지의 후보 누락 회귀 테스트를 포함했다. 테스트 로그: `/tmp/scenenote-recommendation-tests.log`.
- 웹 실행 확인: 기존 8081 서버·로그인 계정과 제외 설정 3개를 유지했다. 자동 보충으로 **4→9→12개**, 실제 하단 스크롤 후 **24개**(서로 다른 카드 접근성 이름 24개)를 확인했다. 홈→검색 복귀 때 12개 캐시가 유지됐고 추천 응답 로그 추가가 없었다. 최종 v16 배포·브라우저 새로고침 후에도 **7→12개 자동 보충**, 로딩 종료·새 추천 버튼 활성·추천 오류 로그 없음 확인. 마지막 응답은 5,368ms + 2,694ms였으며 첫 콜드 응답은 8,793ms였다. 환경별 성능 보장이나 실제 청구 비용 감소 실측으로 일반화하지 않는다.
- API 비용 검증은 fetch mock으로 진행했다. 인스턴스 교체 후 캐시 재사용, 캐시 적중 시 외부 호출 0회, 실패/빈 키워드 TTL, 한 요청의 새 키워드 조회 최대16회, 첫8개 제외 뒤 뒤쪽12개 검증을 포함한다. 현재 추천 경로에 LLM 호출은 없다.

수용 검증 대응: RFC-01~05·07과 RSP-01~08·10의 순수 계약은 전체 테스트에 포함된다. 필터·자동 보충·스크롤·화면 복귀는 위의 인증된 Chrome 웹 실행으로 확인했다. RFC-06/RSP-09의 데스크톱 아이콘 동일 노출은 화면으로 확인했지만 이번 변경에 카드 JSX 수정은 없다. 320/360/390/430 및 큰 글자·iOS/Android 접근성, 다른 실제 계정 전환, 실제 공급자 강제 장애/네트워크 차단은 이번에 재실행하지 않았다. 계정 필터 분리·장애·기한·취소는 자동 테스트로 검사하며 수동 플랫폼 검증을 대신하지 않는다.

### 원하는 장르·제작 국가 필터 (2026-09-27, 미커밋 작업)

사용자 요청에 따라 [22 후속 계약](22_search_recommendations_restore_spec.md#7-2026-09-27-후속-요청--원하는-장르제작-국가)의 선택 필터를 구현했다. `ContentSearchBar`의 적용/취소 시트와 `app/search.tsx`의 적용 요약·추천 진입 버튼을 연결하고, 검색/추천 hook·service·query key 및 서버의 공유 `discoveryFilters` 판정에 같은 장르 AND 제작 국가 조건을 전달한다. 계정별 추천 제외가 우선하며 원하는 조건을 맞추기 위해 제외를 완화하지 않는다. 기존 홈·문서 변경은 보존했고 DB migration·secret 변경은 없다.

- 공급자 조회 전에 지원하는 장르·제작국 조건을 적용하고 조건별 추천 캐시·커서를 분리했다. 일반 제목 검색은 원본 페이지 캐시를 재사용한 뒤 필터를 적용한다. 영화 제작국은 상세 메타데이터, TMDB TV의 로맨스·공포·스릴러는 정확히 일치하는 공급자 키워드로 확인하며 언어나 줄거리로 추정하지 않는다. 새 메타데이터 조회는 한 제목 검색에서 합산 8건·3초 이내이고 정상/실패 캐시를 재사용한다.
- 자동 검증: `npm test` **567/567**, `npm run typecheck`, `npm run lint`, `npx --yes deno check supabase/functions/personalized-recommendations/index.ts supabase/functions/search-content/index.ts`, `git diff --check` 통과. 로그: `/tmp/scenenote-positive-tests.log`. 장르 별칭·교집합·국가 미확인·계정 제외 우선, 조건별 캐시/커서 격리, 제공처 요청 조건·조회 예산 회귀를 포함한다.
- 앱과 CLI의 프로젝트 일치를 확인하고 두 함수만 배포했다. 원격 `search-content` **v24**, `personalized-recommendations` **v17**, 모두 `ACTIVE`, `verify_jwt=true` 확인. 다른 함수·DB는 배포하지 않았다.
- 인증된 Chrome 웹(8081): `코미디 · 일본`을 선택하고 취소하면 적용값이 바뀌지 않으며 추천 응답 추가 **0건**. 적용하면 요약이 표시되고 기존 제외 3개를 유지한 채 자동 보충으로 **12개**가 표시됐다. 최초 응답과 6회 보충 합산 약21.5초, 첫 3개는 약9초에 도착했다. 요청당 약2.3~3.8초였고 추천 오류/시간 초과는 없었다. 모든 조건에서 같은 속도나 12개 충족을 보장한다는 뜻은 아니다.
- 같은 조건의 `은혼` 제목 검색에서 영화·일본 TV 결과를 확인했다. 일부 공급자 결과가 없다는 기존 partial 안내도 표시됐으므로 전체 공급자 정상 응답으로 기록하지 않는다. 검색어를 지우면 해당 조건의 추천 12개 캐시로 복귀했다. 검증 후 선택 조건을 전체로 되돌렸다.
- 반응형 웹 390×844·320×568에서 시트·적용/초기화 버튼(48px)이 화면 안에 표시되고, 320px에서 가로 넘침이 없음을 확인했다. 증빙: `/tmp/scenenote-positive-filters/desktop.png`, `/tmp/scenenote-positive-filters/mobile-sheet.png`. 웹 실물 확인은 일본+코미디에 한정하며 다른 국가·장르/미확인 메타데이터·장애 조합은 자동 테스트로 확인했다. iOS/Android 실기기·VoiceOver·큰 글자·오프라인·실제 계정 전환은 실행하지 않았다. 기존 홈 카드의 중첩 button 콘솔 오류는 이번 필터 수정 범위 밖에 남아 있다.

### 다중 선택·계정 저장과 텍스트 토글 (2026-09-27, 미커밋 작업)

[22 §8](22_search_recommendations_restore_spec.md#8-2026-09-27-후속-요청--다중-선택과-계정별-저장)에 따라 유형·장르·제작 국가를 복수 선택한다. 같은 그룹은 OR, 그룹 간은 AND이며 계정 제외가 우선한다. 후속 사용자 요청으로 네모/체크 아이콘을 제거하고 텍스트 칩의 배경·테두리·글자색으로 켜짐/꺼짐을 표시한다. 접근성 `checked`는 네이티브와 웹 모두 유지한다.

- `ContentSearchBar`의 임시 선택을 `useSearchFilterPreferences` → 서비스 → `profiles.search_filters`에 저장하고, 성공한 값만 화면에 적용한다. 저장 전에 조회 완료를 기다리고, 취소/실패/계정 전환/늦은 응답을 분리했다. 최근 검색어는 기기 내 계정별로 분리하며 과거 미귀속 검색어는 삭제 없이 숨긴다.
- 검색·추천 hook/service와 공유 `discoveryFilters`, 두 Edge 핸들러, TMDB/AniList 조회가 배열 조건을 전달한다. 선택 순서와 중복에 무관한 캐시·커서, 조회 조건 근거와 실제 메타데이터의 구분, 제한된 요청 예산을 검증했다. 조합 수에 비례해 모든 국가×장르를 개별 호출하지 않는다.
- `npm test` **591/591**, 전체 typecheck/lint, 두 핸들러 Deno check, diff 검사 통과. 로그는 `/tmp/scenenote-multi-full-test.log`, `/tmp/scenenote-multi-typecheck.log`, `/tmp/scenenote-multi-lint.log`, `/tmp/scenenote-multi-deno.log`. 마지막 체크 아이콘 제거 후 대상 lint·전체 typecheck도 통과했다. 저장 정규화·실패 시 기존값 유지·중복 저장·늦은 응답·A→B→A·검색어 계정 분리는 순수 테스트로 검증했다.
- 원격 migration 목록 일치와 dry-run의 0022 단독 변경을 확인한 뒤 **0022_profile_search_filters.sql 적용 완료**. 기존 본인 프로필 RLS를 재사용한다. 앱과 동일한 프로젝트에 `search-content` **v25**, `personalized-recommendations` **v18**을 배포했고 두 함수 `ACTIVE`, `verify_jwt=true`와 migration 0001~0022 일치를 확인했다. 다른 함수·secret 변경은 없다.
- 인증된 Chrome 웹 8081에서 애니+드라마 / 미스터리+코미디 / 한국+일본을 저장하고 **전체 페이지 새로고침 후 여섯 선택 복원**을 확인했다. 추가로 공포·미국을 고른 뒤 취소하면 기존 여섯 선택만 유지됐다. 초기화 적용은 전체로 저장됐다. 마지막 아이콘 제거 후 여섯 항목의 독립 토글과 접근성 checked 상태, 아이콘 없는 텍스트를 확인했다. 검증용 임시 선택은 취소하고 저장 조건은 검증 전 전체로 복원했다.
- 390×844와 320×568 웹에서 줄바꿈·시트 스크롤과 고정 적용 버튼(48px)을 확인했다. 320px에서 시트 clientWidth/scrollWidth 모두320, 적용 버튼 하단544로 화면 내부다. 최종 증빙: `/tmp/scenenote-multi-filters/desktop-toggle.png`, `/tmp/scenenote-multi-filters/mobile-toggle.png`. 아이콘 제거 전 저장 복원 증빙은 `desktop-restored.png`다.
- 한 실제 계정의 저장/복원을 확인했으며 다른 계정·다른 기기·오프라인 실패·iOS/Android 실기기·VoiceOver/TalkBack·큰 글자는 미실행이다. 원격 정책 카탈로그 조회는 Management API의 `database_read` 권한 부족(403)으로 실행하지 못했으므로 두 실제 계정의 RLS 격리 확인을 완료로 간주하지 않는다. 이번 웹 검증은 필터/저장/반응형에 한정하며 SRR-03~06·09~16·19~22의 전체 수동 흐름을 재실행하지 않았다.

### 애니·일본 필터 503 복구 (2026-09-27, 미커밋 작업)

직전 다중 선택 구현에서 AniList에 사용하지 않는 `countryOfOrigin_in: null`까지 전달해 추천이 실패했다. 사용자와 동일한 `애니 / 모든 장르 / 일본`, 계정 제외3개 상태의 Chrome 로그에서 HTTP503 `ALL_PROVIDERS_FAILED`(1,721ms)를 확인했다. 익명 AniList 진단 총4회에서 기존 쿼리 HTTP500, 해당 인자만 생략한 쿼리 HTTP200(18개), 실제 복수 국가 배열 쿼리 HTTP200을 확인했다. nullable 스키마만으로 실제 resolver의 null 처리를 보장할 수 없었고 기존 응답 모킹은 이 차이를 잡지 못했다.

- `recommendationProviders.ts`: 미선택 장르·국가·제외 조건은 GraphQL 인자와 변수 모두 생략한다. 장르 OR 별칭·국가 다중 선택·50개 후보 예산을 보존했다. AniList 페이지 캐시만 `recommendation-provider-anilist-v4`로 분리해 기존 실패 캐시를 재사용하지 않으며 TMDB·한국어 제목 캐시는 유지했다. UI·저장된 필터·DB는 변경하지 않았다.
- `recommendationProviders.test.ts`: 단일 국가/전체/여러 국가, 단일/복수 장르, 애니메이션 전체 장르 의미, 오래된 실패 캐시를 포함한 회귀7개 추가. 실제 null-list HTTP500을 모킹해 수정 전7개 실패, 수정 후 관련47개 통과를 확인했다. 전체 `npm test` **598/598**, `npm run typecheck`, `npm run lint`, 두 관련 핸들러 Deno check, `git diff --check` 통과. 전체 로그: `/tmp/scenenote-anime-503-tests.log`.
- 해당 코드 경로를 실행하는 `personalized-recommendations`만 배포해 **v19 ACTIVE, verify_jwt=true**를 확인했다. 기존 `search-content`의 공유 모듈 사용은 변경되지 않은 키워드 helper에 한정되어 재배포하지 않았다.
- 인증된 Chrome 웹8081에서 사용자 필터·제외3개를 유지한 채 재시도1회. 초기 응답0개(6.646초) 후 자동 보충1개(2.967초),11개(4.472초)로 **약14.1초에 12개 표시**를 확인했다. 세 응답 모두 partial=false, failedSources=[]였고 이후 새 추천 오류 로그는0개였다. 증빙: `/tmp/scenenote-anime-503/recovered.png`. 다른 계정·조건의 동일 응답시간이나12개 보장을 의미하지 않는다.
- 전체/복수 국가 등의 요청 조합과 실패/복구 계약은 자동 테스트로 확인했고 실제 UI는 신고한 단일 조건을 검증했다. iOS/Android 실기기·강제 오프라인·공급자 장애 주입은 재실행하지 않았다. 라이브러리·시즌·카드 편집 등 이번 수정과 무관한 수동 QA는 이전 기록을 새 실행으로 간주하지 않는다.

### 일본 인물 한글 이름 (docs/38)

- 배포 순서: ① `supabase/migrations/0023_favorite_people_korean_name.sql` 적용 → ② `search-person-content`, `get-person-detail`, `resolve-person-names` 배포 → ③ `npm run edge:drift` 확인.
- ① 전에도 좋아하는 인물 등록은 동작한다(PGRST204 재시도). ② 전에는 새 필드가 오지 않아 표시가 지금과 같다.
- 배포 후 수동 확인: docs/38 10장 M-1~M-7.

### 헤더·본문 정렬 (2026-10-03, 미커밋 작업)

- 루트·인증 Stack에 공통 `ScreenHeader`를 적용하고 화면별 한국어 제목과 본문 최대 폭을 맞췄다. 탭의 기본 헤더는 숨기고 검색·라이브러리에 본문 제목을 추가했다. 검색·라이브러리·핀 및 상세/보조 화면은 1200 가운데 프레임과 `getHomeLayout` gutter를 사용하며, 핀 상세·폼·인증은 720, 온보딩은 560으로 제한한다. `KeyboardScreen`, 핀 저장 footer, `ScreenStateFrame`도 해당 본문 폭을 공유한다. 구조 설명은 [04](04_architecture.md)·[08](08_frontend_architecture.md#공통-헤더본문-프레임-2026-10-03)에 있다.
- 실행 검사: `npm test` **840개 중 839개 통과**. `supabase/functions/_shared/recommendationEngine.test.ts`의 `uses latest-popular fallback ordering with an empty library` 1건은 작업 전부터 존재한 실패다. 마지막 UI 변경 뒤 `npm run typecheck`, `npm run lint`, `npm run build`(웹 정적 export·`dist` 생성) 최종 실행은 모두 종료 코드 0이며 `git diff --check`도 통과했다. UI 프레임 변경은 순수 함수 테스트만으로 화면 동작을 보장하지 않는다.

| 플랫폼·범위 | 확인한 결과 | 남은 확인·이유 |
|---|---|---|
| Chrome 웹 8081, 폭 375·1440 | 여섯 탭(홈·검색·라이브러리·핀·인물·프로필), 인물 상세, 핀 상세/편집의 헤더·본문 표시 확인 | 해당 화면의 다른 폭은 이번에 확인하지 않았다. |
| Chrome 웹 8081, 목록 보기 | 검색·라이브러리의 리스트/갤러리 보기 1440, 라이브러리 갤러리 375 확인 | 검색 갤러리 375 등 나머지 조합은 별도 확인 필요. |
| Chrome 웹 8081, 작품 상세 | 폭 375·768·1440의 헤더·본문 정렬 확인 | 실제 저장·삭제 흐름의 재검증을 뜻하지 않는다. |
| Chrome 웹 8081, 에피소드 목록 | 폭 375·768 표시 확인 | 다른 폭은 이번에 확인하지 않았다. |
| Chrome 웹 8081, 핀 추가 375 | 작품·회차 맥락과 저장 footer의 정렬, 미변경 취소 후 복귀 확인 | 실제 핀 저장은 실행하지 않았다. |
| Chrome 웹 8081, 작품 핀 목록 375·1440 | 네비게이션 제목 "작품 핀"·본문 작품명·빈 상태 정렬 확인 | 핀이 있는 목록과 에피소드별 핀 진입 전체를 재검증한 것은 아니다. |
| 가져오기·사진 가져오기·이전 추천 제외 목록 | 코드 프레임·웹 빌드만 확인 | `EXTENDED_FEATURES_ENABLED=false`이므로 실제 화면 진입·조작은 확인하지 않았다. |
| 유효 공유 링크·로그아웃 상태의 인증 화면 | 실제 UI 미확인 | 사용자 기록·로그인 세션을 변경하지 않는 범위에서 QA했다. 별도 환경에서 확인 필요. |
| iOS·Android | 실행하지 않음 | `xcrun simctl`을 사용할 수 없어 네이티브 안전 영역·키보드·글자 크기 1.3배를 확인하지 못했다. 시뮬레이터 또는 실기기에서 별도 검증 필요. |

이번 웹 QA에서는 사용자 기록의 저장·삭제와 로그인 세션 변경을 실행하지 않았다. 코드·빌드 확인을 실제 화면 조작이나 네이티브 검증 완료로 간주하지 않는다.

### 먼저 처리할 미완료·충돌

| 중요도 | 상태 | 항목과 근거 | 다음 작업 |
|--------|------|-------------|-----------|
| P0 | 명세 미충족·코드 확인 | [31 U-1](31_usability_review_fixes_spec.md): `app/(tabs)/pins.tsx`의 모바일 카드/타임라인 선택이 `setSelectedPinId`만 수행 | 명세 D-2의 데스크톱 선택 동작을 유지하며 모바일 열기 수정·검증 |
| P0 | 코드 구현 확인·실제 삭제 검증 남음 | [31 U-2](31_usability_review_fixes_spec.md)·[39](39_content_detail_saas_redesign_spec.md): `app/content/[id].tsx`가 `confirmDestructive`로 확인 후 `removeFromLibrary` 호출 | 실제 삭제 성공·관련 기록 제거 범위·실패 피드백·이동을 별도 테스트 기록으로 재검증 |
| P0 | 명세 미충족·코드 확인 | [31 U-3](31_usability_review_fixes_spec.md): `src/services/pins.ts`의 `getPinsByContent`는 초→작성 시각 정렬이며 `PIN_SELECT`에 시즌 정보 없음 | D-3·D-4의 시즌→회차→초 정렬과 표기 적용. U-4~U-11도 구현·테스트 표 전체를 별도 대조 |
| 높음 | 보안 원칙과 구현 관계 판단 필요 | `supabase/functions/add-to-library/index.ts`가 `requireUser` 후 관리자 클라이언트로 사용자 기록 저장. [04](04_architecture.md)의 RLS 경유 원칙과 차이 | 인증 검증·소유권 지정·RLS 우회 범위를 검토하고 계약을 결정. 취약점이 입증됐다는 뜻은 아님 |
| 높음 | 환경 구성 개선 필요 | `.env.example`, `backend:serve`, `scripts/backfill-content-air-date.ts`, `scripts/smoke-edge-functions.ts`가 앱/서버 변수 및 관리자 키 사용을 섞음 | AGENTS의 서버 secret 경계 유지. 별도 작업에서 서버/관리용 환경 분리; 앱용 env에 관리자 키를 추가하는 우회 금지 |
| 중간 | 요구사항 관계 판단 필요 | [7월 제품 컨셉](../migrations/7월/00_7월_개선_로드맵_개요.md)은 공유/소통 중심, 초기 문서는 핀 중심. [11](11_screen_implementation_spec.md)의 확장 범위 제외와 현재 리뷰·공개 공유 경로도 대조 필요 | 기존 기능을 삭제·축소하지 말고 다음 기능의 범위를 결정할 때 사용자 요구와 연결 |
| 중간 | 설계 대조 필요 | `app/search.tsx`의 `mergeSearchResults`/`isSameWorkResult`가 서로 다른 출처의 결과 병합; `watchProvidersAtom`은 서버 응답 캐시 | 출처 선택 계약 및 TanStack Query 원칙과 차이를 [04](04_architecture.md)·[08](08_frontend_architecture.md)에서 검토. 이번에 이관하지 않음 |
| 중간 | 실행 구성 불일치 | `.run/Backend Functions Deploy.run.xml`은 4개, `package.json`의 `backend:deploy`는 14개 함수 배포 | 별도 설정 변경 시 IDE 실행 구성 동기화. 문서 점검을 이유로 배포하지 않음 |
| 출시 전 | 환경 미검증 | 인증 메일·딥링크, 두 사용자 RLS, 원격 DB/Edge·외부 API, 웹/iOS/Android E2E | 대상·테스트 계정·플랫폼을 정한 통합 QA 필요. 과거 성공 로그로 대체하지 않음 |

### AI 로컬 검증 스킬·커밋 훅 (2026-11-16)

- 범위: `.agents/skills/scenenote-verify/`, Claude 참조 진입점, `.githooks/`와 README/문서 목차. 후속 독립 검토에서 AGENTS/CLAUDE에 검증 스킬 경로도 연결했다. 기존 앱·서버·SQL 미커밋 변경은 보존했다. 기능별 선택 테스트는 작업 중 반복용이며 완료 시 AGENTS/명세가 요구하는 전체 검사를 줄이지 않는다.
- 실행 도구: `--tests`로 정확한 파일 선택, `--only`로 검사 선택, `--plan`으로 실행 전 확인. `--node-bin DIR`은 선택한 Node/npm을 해당 실행과 자식 프로세스에만 적용한다. 기본 Node가 실패하는 이 Mac에서는 `/opt/homebrew/opt/node@24/bin`을 선택한다. 자동 런타임 재시도·전역 PATH 변경은 하지 않는다. 인수 없이 전체 검사를 시작하지 않으며 결과는 검사별 한 줄, 로그·요약은 권한 700 폴더/600 파일로 임시 저장한다. 요약에는 실제 명령·런타임 경로도 남긴다.
- 격리 검증: 초기 CLI 13개·훅/설치기 18개를 후속 독립 검토에서 26개·24개로 확대했고, 런타임 선택 보완 후 최신은 **31개·24개 통과**다. 기존 신호/시간 제한·로그 실패·부분 staging 검사에 더해 정상 런타임을 명시해 고장 난 기본 Node를 피하는 실행, 공백 포함 경로·미리보기·npm 필요 여부·잘못된 실행 파일 차단·부모 PATH 보존을 확인했다. 회귀 입력은 수정 전 실패를 재현했다. 새 에이전트는 스킬 이름을 직접 지정하지 않은 요청에서도 AGENTS 경로를 따라 선택 검사 `--plan`을 실행했다. 이는 지침에 따른 선택 검증이며 앱의 자동 발견 검증과 구분한다.
- 실제 확인: `python3 .githooks/install.py --check`는 기존 설치를 **active**로 확인했다. `verify.py --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/pinCache.test.ts` 한 실행에서 순수 테스트 1개·앱 typecheck·lint가 모두 통과했다. Node 24.22.2의 정확한 실행 경로와 결과는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-verify-tdw9etcf/summary.json`에 남겼다. 기본 Node의 simdjson 누락은 남아 있으며 전역 환경은 변경하지 않았다.
- 실패 보고: 취소는 130/143과 `CANCELLED`, 로그/실행 환경 실패는 2를 반환한다. 검사 전 실패는 `NOT RUN`, 일부 실행 후 실패는 `INCOMPLETE`로 구분하며 이미 출력한 PASS/FAIL을 보존한다. 중도 실패·취소에는 `summary.json`이 없을 수 있다.
- 한계: 훅은 파일명/경로 기준으로 내용의 비밀값을 전수검사하지 않으며 예제 환경 파일은 허용한다. 공백 검사는 Git whitespace·attributes 설정을 따른다. 공통 Git 훅이 적용되는 linked worktree에 guard 파일이 없으면 커밋이 실패한다. 현재 프로젝트의 실제 커밋·push·배포는 수행하지 않았다. 공식 Python 스킬 검증기는 PyYAML 부재로 실행되지 않아 기존 Node `yaml`로 두 진입점 메타데이터를 대체 검사했다. Python 구문·추가 링크/앵커·diff도 확인했다. 앱 기능을 수정하지 않아 전체 앱 테스트·빌드·웹/iOS/Android QA는 실행하지 않았다. POSIX 이외 자손 프로세스 정리·SIGKILL·실제 시간/토큰 절감률은 검증 범위 밖이다. Codex 앱의 스킬 자동 발견은 미확인이다. 앞선 읽기 전용 app-server 확인은 기본 SQLite 위치 쓰기 제한으로 시작에 실패했고, 임시 SQLite/log 경로를 사용한 재시도도 초기화 응답이 20초 내 오지 않았다(모델 호출·지속 설정 변경 없음). 증거: `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-skill-discovery-ovwixkj6/report.json`.

### AI 운영 지침 중복 정리 (2026-11-23)

- 기준: `main`의 `2fe1470b2a1c7c20a96b38f5a3cd8f841724505e`. 기존 앱·문서 미커밋 변경을 보존했다. 루트 AGENTS가 프로젝트 지침이며 하위/동일 위치 override는 없었다. 사용자 `.codex/AGENTS.md`와 `.codex/config.toml`은 읽기만 했고 공통 모델 지침을 프로젝트에 복제하지 않았다.
- 변경: AGENTS의 README·목차 읽기를 해당 절로 제한하고, CLAUDE 역할표는 기존 역할 정의로 연결했다. `scenenote-verify`에는 선택/전체 검사 명령과 분기만 남기고 옵션·로그·실패 상태·훅 한계는 README의 전용 절로 모았다. 기능 완료의 전체 검사·명세 테스트 표와 Edge Deno 검사는 유지했다. 검증 CLI·Git 훅·에이전트 설정 코드는 변경하지 않았다.
- 실행: CLI 표적 테스트 4개(무인수 실행 차단, 명령 미리보기, `--node-bin` 미리보기, 원격/restart 명령 거부) 통과. `python3 .githooks/test_staged_guard.py` 24개 통과. `install.py --check`는 active, 현재 체크아웃의 `git hook run pre-commit`은 exit 0/무출력이며 커밋은 만들지 않았다. 스킬은 파일을 직접 읽고 `--plan`을 실행했다. 설치 상태·수동 실행·임시 저장소의 자동 커밋 근거를 실제 작업의 자동 이벤트와 구분했다.
- 설정 출처: 프로젝트 `.codex/config.toml`·CI workflow·npm lifecycle 훅은 없었다. Git은 `core.hooksPath` 설정 없이 기본 `.git/hooks/pre-commit`을 쓴다. 프로젝트 Claude local 설정은 permissions만 있으며 hooks는 없었다. 사용자 Codex 설정에는 hooks/notify 키가 있으므로 전역 훅이 없다고 단정하지 않는다. Codex 동기 이벤트·앱 스킬 자동 발견은 관측하지 않았다.
- 한계: 앱/서버 기능과 운영 코드를 바꾸지 않아 앱 전체 테스트·typecheck·lint·빌드·플랫폼 QA를 반복하지 않았다. 계정·신뢰·전역 설정, 실행 중 서버, 커밋·push·배포는 변경하지 않았다. 모델 비교와 시간·토큰 절감률 측정은 수행하지 않았다.

### 스킬 실사용·Codex 훅 적용 범위 확인 (2026-11-23)

- 기준: `main`의 `2fe1470b…`, Codex CLI `0.144.1`. 기존 체크아웃·dirty 변경·서버·모델·계정·신뢰 설정을 보존했다. 운영 코드와 스킬 본문은 바꾸지 않았다.
- 현재 스킬: 기존 로그인된 앱에서 읽기 전용 작업 `SceneNote 선택 검증 준비`를 생성했다. 사용자 요청에 스킬명을 넣지 않았는데 에이전트가 프로젝트 검증 절차를 선택했고, 현재 축약 `SKILL.md`를 읽은 명령이 exit 0이었다. 이어 `--node-bin`·`--only test`·`--plan`으로 pinCache 단일 테스트 명령을 출력하고 종료 0을 확인했다. 본문 접근과 자발적 절차 선택은 확인했지만 앱의 별도 스킬 디스패치/로드 이벤트를 관측한 것은 아니다. 실제 테스트·설치·파일 쓰기는 요청하거나 실행하지 않았다. 기존 제품 작업 3건에서도 이름을 강제하지 않은 요청 뒤 본문 접근과 검증기 실행을 확인했으나 이는 축약 전 본문의 과거 근거다.
- Codex 훅: 확인한 프로젝트·상위·사용자·플러그인 로컬 출처에는 SceneNote 전용 훅이 **미설치/미설정**이며 적용 matcher·개별 훅 신뢰 기록도 없었다. 프로젝트 `trust_level=trusted`와 hooks 기능 활성화는 개별 훅 설치·신뢰의 증거가 아니다. 관리형/클라우드/현재 세션만의 추가 계층은 파일 검사로 확정하지 않았다. 기존 daemon 버전 조회는 제어 소켓 부재로 실패했고 서버를 시작하지 않았다. `hook/started`·`hook/completed`의 같은 `run.id`·동기 executionMode 쌍을 관측하지 못했으므로 Codex 동기 훅 실실행은 미검증이다.
- Git 훅은 별도로 `install.py --check`의 active와 `git hook run pre-commit`의 exit 0/무출력을 확인했다. 이는 설치 상태와 수동 호출이며 이번 실제 커밋 이벤트가 아니다. 새 모델 비교·전체 검사·커밋·push·배포·설정/권한 변경은 하지 않았다. 비밀값·원본 요청/로그를 제외한 turn/item 근거와 명령 결과는 `/var/folders/zd/0crxd_2n6hg9wg11kn9b04jw0000gn/T/scenenote-live-selection-proof-7rtus26z/report.json`에 남겼다.

### 변경 종류별 검증

[README의 검증표](../README.md#변경-종류별-검증)에서 변경 범위에 맞는 검사를 선택한다.

### 일반 검사와 구분할 명령

[README의 실행 명령과 부작용](../README.md#실행빌드검증-명령)에서 서버·원격 작업의 목적과 대상 환경을 확인한다.

### 인수인계 기록 방법

작업이 끝나면 이 문서의 관련 현재 상태만 갱신한다. 원문 QA 기록을 현재 결과로 덮어쓰거나 여러 파일에 동일 로그를 복사하지 않는다.

- **기준:** 날짜, 리비전/미커밋 변경 여부, 변경 파일과 기능 범위.
- **완료:** 코드 확인인지, 검사 실행인지, 사용자 동작 확인인지 구분해 근거를 남김.
- **검증:** 실행 명령, 결과, 적용 플랫폼/계정 역할; 미실행 이유와 남은 테스트 ID. 비밀값·메일·사용자 데이터는 제외.
- **다음 작업:** 미해결 증상·재현 조건·관련 명세/심볼, 원격 적용 필요 여부. 담당자·승인·날짜를 추측해 쓰지 않음.

작업 재개 시 [문서 목차](README.md#요구사항과-설계-문서)에서 명세를 고르고, 이 문서에서 해당 번호나 기능명으로 가장 최근 검증 기록을 찾는다.

## 2026-05-02 후속 작업 기록 (참고 전용)

> 이 아래는 당시 연결·배포·검증 및 후속 계획을 보존한 기록이다. “완료”, “현재”, “미구현”, 취약점 개수, 서버 기동 상태는 **2026-05-02 당시 표현**이며 지금의 상태가 아니다. 명령을 일괄 재실행하지 않는다. 실행 선행조건은 현재 README와 위 검증 기준을 따른다. 아래 앱/서버 env 혼용 예시는 현재 설정 안내로 사용하지 않는다.

## 다음 개발자가 바로 이어서 할 일

1. 원격 DB에는 `0001_initial_schema.sql` 적용 완료. 이후 schema 변경은 새 migration 파일로 추가한다.
2. `search-content`, `add-to-library`, `get-content-detail`, `fetch-episodes` 배포 완료. 인증된 사용자로 호출 테스트한다.
3. Supabase generated type은 `src/types/database.ts`에 반영했고 `src/lib/supabase.ts`에 제네릭도 연결했다. schema 변경 후에는 다시 생성한다.
4. 검색 → 라이브러리 추가 → 에피소드 로드 → 핀 생성 E2E를 실제 Supabase 프로젝트에서 검증한다.
5. 앱 아이콘/splash, 비밀번호 재설정, 라이브러리 제거 플로우를 후속 구현한다.

## Supabase 프로젝트 연결 순서

1. Supabase Dashboard에서 새 프로젝트 생성.
2. Project Settings > API에서 Project URL과 anon public key 확인.
3. 로컬에 `.env` 또는 `.env.local` 생성:

```bash
EXPO_PUBLIC_SUPABASE_URL=your-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

4. service role key는 Expo 앱에 넣지 말고 Edge Function secret으로만 설정.

현재 `.env`에 `SUPABASE_URL`, `SUPABASE_ANON_KEY`만 있다면 Expo 앱용으로 아래 두 줄도 같은 public 값으로 추가해야 한다:

```bash
EXPO_PUBLIC_SUPABASE_URL=your-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## 환경변수 설정 방법

Expo 앱:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Supabase Edge Function secrets:

```bash
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
supabase secrets set TMDB_API_KEY=your-tmdb-api-key
supabase secrets set ANILIST_API_URL=https://graphql.anilist.co
supabase secrets set KITSU_API_URL=https://kitsu.io/api/edge
supabase secrets set TVMAZE_API_URL=https://api.tvmaze.com
```

인증된 Edge Function smoke test용 선택값:

```bash
SCENENOTE_TEST_EMAIL=qa@example.com
SCENENOTE_TEST_PASSWORD=qa-password
```

## Migration 적용 방법

```bash
supabase link --project-ref your-project-ref
supabase db push --dry-run
supabase db push
```

또는 Supabase SQL Editor에서 `supabase/migrations/0001_initial_schema.sql` 내용을 실행한다.

주의: 이전 Supabase 프로젝트에는 로컬에 없는 migration 이력이 있었다. 현재는 새 SceneNote 프로젝트에 연결되어 `0001` 적용이 완료됐다. 나중에 다른 프로젝트로 바꿀 때 `db push --dry-run`이 원격 migration 누락을 보고하면 바로 push하지 말고 먼저 reconcile한다:

```bash
supabase migration list
supabase db pull
```

## Edge Function 배포 방법

```bash
supabase functions deploy search-content
supabase functions deploy add-to-library
supabase functions deploy get-content-detail
supabase functions deploy fetch-episodes
```

배포는 완료됐고 `TMDB_API_KEY`도 Supabase Edge Function secret으로 설정 완료했다. 키를 교체해야 할 때는 아래 명령을 다시 실행한다:

```bash
supabase secrets set TMDB_API_KEY=your-tmdb-key
```

## 앱 실행 방법

```bash
npm install
npm run start
npm run web
```

현재 Expo web dev server는 `http://localhost:8081`에서 기동 확인됐다. 브라우저 확인이 목적이면 `npm run web -- --port 8081 --localhost`를 사용한다.

Cursor에서는 Command Palette > `Tasks: Run Task`에서 아래 작업을 실행할 수 있다:

- `Frontend: Expo Web`
- `Frontend: Expo Native`
- `Backend: Supabase Functions Serve`
- `Backend: Supabase Functions Deploy`
- `Quality: Typecheck Lint Test`

JetBrains 계열 IDE에서는 루트의 `.run/` 아래 실행 구성을 사용할 수 있다.

검증 명령어:

```bash
npm run typecheck
npm run lint
npm test
npx expo config --type public
npm run smoke:edge -- "Inception" movie
```

`smoke:edge`는 `.env` 또는 `.env.local`의 Supabase public 값과 `SCENENOTE_TEST_EMAIL`/`SCENENOTE_TEST_PASSWORD`로 로그인한 뒤 `search-content`를 호출한다. 실제 사용자 비밀번호 대신 전용 테스트 계정을 사용한다.

## QA 체크리스트

- 이메일 회원가입/로그인 후 세션 유지 확인.
- 인증 전 탭 화면 접근 차단 확인.
- `search-content`가 TMDB/AniList 결과를 반환하고 partial 실패를 표시하는지 확인.
- 라이브러리 추가 Edge Function 중복 추가 방지 확인.
- 시즌/에피소드 lazy load 후 진행률 체크/해제 확인.
- 핀 생성 시 `timestamp_seconds >= 0` 검증 확인.
- 타임스탬프와 메모가 모두 비어 있으면 저장 차단 확인.
- 동일 에피소드/동일 시간대 복수 핀 허용 확인.
- 스포일러 핀이 기본 가림 처리되고 보기 버튼으로 해제되는지 확인.
- 다른 사용자 데이터 접근이 RLS로 차단되는지 실제 계정 2개로 검증.
- 영화 핀은 `episode_id = NULL`로 저장되는지 확인.
- npm audit에 남은 moderate 취약점은 Expo SDK 호환성을 깨지 않는 업데이트 경로가 나올 때 재검토한다.
- 한글 메타데이터 QA: TMDB 검색 결과가 한국어 제목/개요로 표시되는지 확인한다. AniList/Kitsu는 TMDB 한국어 fallback을 시도하지만, TVmaze는 한국어 지원이 제한적이므로 영어가 섞일 수 있다.
- 기존에 영어로 저장된 콘텐츠가 있으면 관리용 메타데이터 refresh 기능을 추가하거나 해당 콘텐츠를 재동기화한다.


### 2026-10-04 추천 연도 필터 정정 (41 D-9)

- 원인: 검색 요약에 연도는 표시됐지만 추천 요청/발견 필터에는 전달되지 않아 월별 최신 레인과 기간 무제한 취향 레인이 다른 연도 작품을 반환했다.
- 수정: 공유 필터의 연도 판정·캐시 identity, 검색 화면/추천 훅의 연도 전달·표시/보충 검사·카드 유지 문맥, 서버 요청 검증, 선택 연도 월별 범위, 취향 제공처 공개일 범위·캐시 분리, 필터 시트 안내. 제목 검색의 연도 숨김 사유는 보존했다.
- Y-1~Y-5가 수정 전 실제 실패했고 수정 후 통과했다. Y-6은 모의 제공처 요청·영속 캐시 분리를 추가 검증한다. 관련 115개 테스트 전부 통과. 전체 기준선 951개 중 950개 통과; 수정 후 957개 중 956개 통과. 기존 `recommendationEngine.test.ts`의 `uses latest-popular fallback ordering with an empty library` 1개 실패는 기준선과 같다.
- `npm run typecheck`, `npm run lint`, `git diff --check` 통과. Edge handler는 esbuild로 구문/번들 검사했다(Deno 실행·원격 인증/RLS 확인을 대신하지 않음).
- 41의 YM-1 웹과 YM-2 iOS/Android 실제 로그인 동작은 미실행(이번 실행에서 인증된 앱/실기기 접근 없음). 운영 배포/DB 변경 없음. 사람이 `personalized-recommendations` 재배포 후 해당 수동 행을 검증해야 한다. 앱은 구 배포본 응답도 연도로 숨기지만 선택 연도의 후보를 충분히 수집하려면 서버 배포가 필요하다.


### 2026-10-05 추천 묶음 화면 개수 재정정 (47 §14)

- 로그인한 실제 검색 화면: 화면 51개/훅 48개. 추가됨 보존 슬롯 3개를 보충 개수에서 빼고 있어 격자의 마지막 줄이 어긋났다. 화면 슬롯의 고유 개수를 보충·스크롤에 공통 적용했다. 보존 슬롯 위치·등록/제외 정책은 유지한다.
- 커서가 진전한 빈 응답을 즉시 오류로 처리하던 분기를 제거해 기존 무진전 3회·6회·45초 한도로 이어 찾는다. 요청 시작 목표를 캡처해 첫 요청 로그의 이전 목표 문제도 수정했다.
- 기존 테스트 989/990 → 993/994(기존 recommendationEngine 실패 1개 동일). 신규 표시 슬롯 테스트 3개는 구현 전 실패/후 통과, 기존 한도 보존 테스트 1개 추가. 관련 30개 통과. typecheck·lint·diff 검사 통과.
- 기존 8081 프로세스가 없어 캐시를 비운 같은 포트 서버를 시작한 뒤 실제 브라우저 재로드. 웹 1440에서 새 코드의 로그: 12→24(target24), 빈 응답24→24(target36) 이후 자동24→36(target36). 빈 응답 직후 수동 재시도 없이 보충됨을 확인했다.
- 사용자 라이브러리 기록을 임의로 추가/삭제하지 않았다. 실제 등록 후 슬롯 유지 흐름과 네이티브 QA는 남아 있으며 순수 회귀 테스트로만 검사했다. 서버·DB·배포·커밋 없음.

### 2026-10-05 추가·완료 후 다음 추천 12개 (47 §15)

- 성공 후 예약 보충의 `computeRefillLimit(표시 수, 12)` 경로를 공통 `loadNextBatch`로 연결했다. 최신 캐시 표시 수 + 12를 목표로 하고, 짧은 응답은 같은 목표까지 이어 찾는다. 연속 성공은 기존 800ms trailing 예약 한 번으로 모으며 진행 중 조회가 끝날 때까지 예약을 유지한다.
- 예약 당시 scope 검사, 새 묶음 시작 전 요청 잠금 검사, 첫 요청부터 6회·45초 탐색 예산 적용, 이전 조회 오류/무진전 카운터 초기화를 추가했다. 스크롤도 추가 진행·예약 대기를 로딩 상태로 보아 중복 묶음 시작을 막는다. 변경: `usePersonalizedRecommendations.ts`, 검색 화면의 스크롤 판정, AddFlow 회귀 테스트, 47 §15와 08의 추천 흐름.
- 관련 순수 조합 테스트 **62/62** 통과(신규 AB-1~AB-6 포함). 전체 기준선 **993/994** → 수정 후 **999/1000**; 기존 `recommendationEngine.test.ts`의 `uses latest-popular fallback ordering with an empty library` 1개 실패만 동일. typecheck·lint·diff 공백 검사 통과. 로그: `/tmp/scenenote-action-batch-{before,after,typecheck,lint}.log`.
- 웹 Chrome에서 실제 추천 훅·React/TanStack Query에 모의 인증/추천 응답을 연결한 격리 화면을 실행했다. 단일 완료 표시12→24, 첫 응답5개 후 부족분7개 요청으로24 도달, 연속 완료3건 표시36→48(추가 요청1회), 조회 중 완료 표시48→60 후 예약된 묶음으로72 도달을 확인했다. 실패는 표시72·목표72로 복원되고 추가 요청이 없었다. 예약 대기 중 필터 변경은 이전 예약을 취소하고 새 초기12개 요청만 실행했다. 진전한 빈 응답3회는 목표24에서 중단, 다음 완료 성공으로24까지 복구했다.
- 격리 검증 소스/HTML/증빙은 `/tmp/scenenote-action-batch-qa/`에 보관하고 임시 `public` 페이지는 정리했다. 최종 증빙 `result.png`는 표시24·목표24 및 요청12→7(응답5+7)을 보여준다. 실제 라이브러리 서버 저장을 모의 성공으로 대체한 검증이며 사용자 기록을 변경하지 않았다. 실제 계정의 완료 저장과 함께 재현하는 QA, iOS/Android 실기기 터치·네트워크 검증은 미실행(실기기 없음; 사용자 감상 기록에 테스트 작품을 임의 등록하지 않음). 관심 없음/테마 줄이기 legacy 보충은 이 추가·완료 후속 수정의 범위 밖이다. 서버·DB·배포·커밋 없음.
