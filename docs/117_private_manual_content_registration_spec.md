# 117. 제공처 없는 작품의 비공개 직접 등록

작성일: 2026-11-27 · 기준: main aef3c942 · 선행: [공통 UI](00_ui_style_rules.md), [화면 기준](11_screen_implementation_spec.md), [모바일 입력](19_mobile_usability_spec.md), [116 주소 등록](116_search_provider_lookup_fixes_spec.md)

## 1. 문제 정의
검색 결과가 없거나 무관한 카드만 있고 제공처 주소도 모르면 감상 기록을 시작할 수 없다. 116은 제공처 ID가 있는 작품만 지원한다.

## 2. 근본 원인
`add-to-library`는 실제 외부 ID와 제공처 상세가 필수다. `contents`의 manual enum은 UI·권한 구현을 뜻하지 않으며 작품 소유자 없이 인증 사용자 전체가 읽는다. 기존 공유 함수는 service role로 이 작품을 직렬화한다. 여기에 개인 입력을 넣으면 비공개를 보장할 수 없다.

## 3. 재현 시나리오
검색0건 또는 기대 작품 없는 결과 → 직접 등록 → 제목·애니/드라마·선택 구분 정보 → 등록 → 시청 상태·누적 회차 저장 → 라이브러리의 직접 등록 작품 → 검색·재조회·새로고침.

## 4. 설계 결정
### D-1. 별도 사용자 비공개 테이블
`user_manual_contents`는 공개 contents·기존 라이브러리 FK·공유·추천·통계와 분리한다. 별도 라이브러리 하위 목록을 사용한다. RLS·컬럼 권한과 실제 로컬 SQL 검증을 함께 적용한다. 기존 콘텐츠 공개/쓰기 정책을 완화하지 않는다.
### D-2. 확인한 값만 저장
분류는 anime/drama이며 국적을 추정하지 않는다. ID는 내부 UUID다. 제공처 ID·시즌·에피소드 행을 만들지 않는다. 진도는 **누적 시청 회차 수**이고 NULL(미입력)과0(본 회차 없음)을 구분한다. 실제 마지막 시즌·회차, 최근 시청 시각으로 해석하지 않는다.
### D-3. 명시 저장·중복 보호
같은 계정·분류·공백 정리 및 소문자 제목·구분 정보는 기존 ID를 반환하고 기록을 덮지 않는다. 동명 신구작은 사용자가 구분 정보로 나눈다. 저장 자동 재시도/자동 저장은 없고, 동시 클릭은 동기 잠금으로 차단한다. 실패 시 입력 유지. 오타는 본인 작품 삭제 후 재등록한다.
### D-4. 계정 경계
모든 Query 키는 계정 포함, 각 화면은 계정별 재마운트. 클라이언트 세션 검사와 RPC의 expected_owner=auth.uid 검사를 함께 한다. 늦은 응답은 이탈한 화면·다른 계정 캐시/탐색에 반영하지 않는다. 후기·제목을 URL/영속 초안 저장소에 넣지 않는다.

## 5. 기각한 대안
공개 contents에 제목/가짜 provider ID 저장, 국적·시즌·회차 추정, 작품별 하드코딩은 금지. contents owner 추가만으로는 service-role 공유·외래 참조를 보호할 수 없어 선택하지 않았다. 외부 메타데이터와 자동 병합은 별도 결정이다.

## 6. 계약
`ManualContentInput={title,category:anime|drama,edition}`. 제목1~200자·구분0~80자. 상태 wishlist/watching/completed/dropped, 누적 회차 NULL 또는 정수0~9999. `create_user_manual_content(p_title,p_category,p_expected_owner,p_edition)`는 SECURITY INVOKER이며 실제 owner는 auth.uid로 정한다. 예상 계정 불일치는42501. DELETE/UPDATE는 본인 행에만 적용되고 UPDATE 허용 컬럼은 상태·회차 수뿐이다. 목록은 페이지 끝까지 읽은 뒤 제목·구분으로 검색한다.

## 7. 데이터 모델 / SQL
추가 migration만 생성하며 운영 적용은 이 작업에 포함하지 않는다. SQL 원본: `supabase/migrations/20261127164747_user_manual_contents.sql`.

```sql
-- Owner-private title registration; no external catalog, seasons or episodes are fabricated.
CREATE TABLE public.user_manual_contents (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) <= 200 AND char_length(btrim(regexp_replace(title, '[[:space:]]+', ' ', 'g'))) BETWEEN 1 AND 200),
  category text NOT NULL CHECK (category IN ('anime', 'drama')),
  edition text NOT NULL DEFAULT '' CHECK (char_length(edition) <= 80),
  normalized_title text GENERATED ALWAYS AS (lower(btrim(regexp_replace(title, '[[:space:]]+', ' ', 'g')))) STORED,
  normalized_edition text GENERATED ALWAYS AS (lower(btrim(regexp_replace(edition, '[[:space:]]+', ' ', 'g')))) STORED,
  status public.watch_status NOT NULL DEFAULT 'wishlist' CHECK (status IN ('wishlist', 'watching', 'completed', 'dropped')),
  watched_episode_count integer CHECK (watched_episode_count BETWEEN 0 AND 9999),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_manual_contents_owner_identity UNIQUE (user_id, category, normalized_title, normalized_edition)
);
ALTER TABLE public.user_manual_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_manual_contents FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_manual_contents FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, DELETE ON public.user_manual_contents TO authenticated;
GRANT INSERT (user_id, title, category, edition) ON public.user_manual_contents TO authenticated;
GRANT UPDATE (status, watched_episode_count) ON public.user_manual_contents TO authenticated;
CREATE POLICY user_manual_contents_select_own ON public.user_manual_contents FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY user_manual_contents_insert_own ON public.user_manual_contents FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY user_manual_contents_update_own ON public.user_manual_contents FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY user_manual_contents_delete_own ON public.user_manual_contents FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);
CREATE FUNCTION public.set_user_manual_content_updated_at() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN NEW.updated_at := pg_catalog.now(); RETURN NEW; END;
$$;
REVOKE ALL ON FUNCTION public.set_user_manual_content_updated_at() FROM PUBLIC, anon, authenticated, service_role;
CREATE TRIGGER user_manual_contents_updated_at BEFORE UPDATE ON public.user_manual_contents FOR EACH ROW EXECUTE FUNCTION public.set_user_manual_content_updated_at();
CREATE FUNCTION public.create_user_manual_content(p_title text, p_category text, p_expected_owner uuid, p_edition text DEFAULT '') RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_owner uuid := auth.uid();
  v_id uuid;
  v_title text := pg_catalog.btrim(pg_catalog.regexp_replace(p_title, '[[:space:]]+', ' ', 'g'));
  v_edition text := pg_catalog.btrim(pg_catalog.regexp_replace(coalesce(p_edition, ''), '[[:space:]]+', ' ', 'g'));
BEGIN
  IF v_owner IS NULL OR p_expected_owner IS DISTINCT FROM v_owner THEN RAISE EXCEPTION 'Authentication required or account changed' USING ERRCODE = '42501'; END IF;
  INSERT INTO public.user_manual_contents (user_id, title, category, edition)
    VALUES (v_owner, v_title, p_category, v_edition)
    ON CONFLICT (user_id, category, normalized_title, normalized_edition) DO NOTHING
    RETURNING id INTO v_id;
  IF v_id IS NULL THEN
    SELECT id INTO v_id FROM public.user_manual_contents
    WHERE user_id = v_owner AND category = p_category
      AND normalized_title = pg_catalog.lower(v_title)
      AND normalized_edition = pg_catalog.lower(v_edition);
  END IF;
  IF v_id IS NULL THEN RAISE EXCEPTION 'Registration failed' USING ERRCODE = 'P0001'; END IF;
  RETURN v_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_user_manual_content(text,text,uuid,text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_user_manual_content(text,text,uuid,text) TO authenticated;
```

## 8. 화면 명세
- 검색 일반 모드 헤더에 결과 유무와 무관하게 ‘직접 등록’ 제공. 검색어는 새 폼에 URL로 전달하지 않는다.
- 라이브러리 ‘직접 등록 작품’ → `/library/manual` → 제목/구분 검색 및 등록.
- `/library/manual/new`: 분류 명시 선택, 제목·구분 정보, 등록/취소·작성 중 이탈 확인.
- `/library/manual/[id]`: 비공개 제목·분류·구분, 시청 상태·누적 회차, 기록 저장·취소·삭제 확인. 없는 ID/권한 없음과 조회 오류를 구분한다.
- KeyboardScreen/공통 헤더·테마, 스크롤·44px 버튼·접근성 이름·선택 상태. 값이 있는 입력은 지우기 제공.

## 9. 엣지 케이스
중복 재요청은 동일 ID/no overwrite, 판본·분류·계정이 다르면 별도. 저장 실패는 초안 유지, 취소는 쓰기0. 다른 계정의 알려진 UUID는 제목·기록 노출0. 저장 직전 세션 교체는 DB가 거부한다. 제목 수정·일반 목록 통합·핀/후기/시즌 정보·제공처 전환은 이번 범위 밖이다.

## 10. 테스트 표
| ID | 입력/상황 | 수용 기준 · 확인 방법 |
|---|---|---|
| T-1 | 검색0건·무관 결과 | 직접 등록 진입, 애니/드라마 명시 분류, 정상 등록·진도·새로고침·목록 재검색(4폭 headless) |
| T-2 | pristine/dirty 취소·브라우저 Back | 쓰기0, 버리기 취소는 초안/화면 유지, 명시 버림만 이탈(headless) |
| T-3 | 등록503·더블클릭·재시도 | 최초1요청, 초안 유지, 명시 재시도 후1행(headless) |
| T-4 | 동명1994/2026·동일 입력 재등록 | 서로 다른ID, 동일 입력은 기존 ID·진도 불변(headless + 실제 SQL) |
| T-5 | 진도 실패·NULL/0·잘못된 정수·삭제·삭제 응답 유실 | 실패 초안 유지, NULL/0 구분, 잘못된 값 쓰기0, 확인 삭제는 본인 대상만·응답 유실 후0행 재삭제 성공(headless + SQL) |
| T-6 | 계정 교체·외국계정 UUID·늦은 응답 | 다른 계정 화면/목록/캐시 오염0, expected_owner 불일치 거부(headless + SQL) |
| T-7 | anon/owner/foreign·직접 INSERT/UPDATE 위조 | grants와 RLS 둘 다 강제, raw/generated 제약·소유자 cascade·service_role ACL(실제 PGlite 역할 검사) |
| T-8 | 320/390/768/1440 CSS px | 가로 넘침 없음, 등록44px, 키보드 명시 저장, 새로고침 후 추가쓰기0(headless) |
| T-9 | 형식·기존 진입점 | 순수 검증/검색 테스트, 타입·린트·문서/ARIA guard·격리 정적 export, 기존116 코드 보존 |
| T-10 | 오프라인에서 캐시 없는 첫 목록 조회 | 빈 목록으로 오인하지 않으며 실패 안내·수동 재시도, 복구 후 본인 목록 표시(headless) |
| T-11 | 새 상세 URL 직접 접속·새로고침 | UUID 한정 로컬 rewrite로 정적 상세 연결, new 경로 제외. 저장소 설정을 읽는 로컬 모델이며 실제 호스팅 미검증 |

## 11. 영향 범위
새 타입/순수 함수·서비스·훅·화면3개·컴포넌트, 검색/라이브러리 진입 버튼과 루트 Stack, DB타입·추가 migration, 새 상세 UUID 한정 로컬 rewrite, QA2개 및 관련 문서. 기존 제공처 검색·등록·핀·시즌 모델은 수정하지 않는다.

| 역할 | 실제 변경 파일 |
|---|---|
| 기존 화면의 진입점 | `app/search.tsx`, `app/(tabs)/library.tsx`, `app/_layout.tsx` |
| 전용 화면 | `app/library/manual/index.tsx`, `new.tsx`, `[id].tsx`, `src/components/library/ManualContentScreens.tsx` |
| 상태·요청·입력 계약 | `src/hooks/useManualContents.ts`, `src/services/manualContents.ts`, `src/utils/manualContent.ts`, `manualContent.test.ts`, `src/types/database.ts` |
| 저장·정적 경로 | `supabase/migrations/20261127164747_user_manual_contents.sql`, `vercel.json` |
| 별도 검증 | `scripts/qa/manualContentJourney.cjs`, `scripts/qa/manualContentRls.mjs` |
| 명세·연결·결과 | 이 문서, `docs/04_architecture.md`, `08_frontend_architecture.md`, `README.md`, `development_next_steps.md` |

## 12. 실행·금지
합성 계정·임시 PGlite와 별도 정적 export/headless loopback 포트만 사용. 사용자 GUI/캡처/8081 서버·운영/원격/API·DB·Git 인덱스/커밋/푸시/배포 접근 금지. SQL 검증의 auth.uid는 합성 claims fixture이며 Supabase Auth/JWT/PostgREST 또는 운영 적용 검증이 아니다.

## 13. 검증 결과·남은 한계
선행조건: PGlite0.5.16 PostgreSQL18.6과 프로젝트 설정의 major17에 맞춘 PGlite0.3.6 PostgreSQL17.5에서 각각 실제 역할·ACL·RLS34건 통과. 제품 migration은 검증 SQL 바이트 그대로이며 SHA256 `9b4bd7f73e73547976a32632b354fa984b5d86787b0d4a28e7a98d74597ed06b`.

합성 headless 고유15동선을 확인했다. 최초13선택6통과 후 fixture 누락을 정정해 실패7건만 재검증했고, 추가2경계는 재현 후 수정했다. 최종 변경 관련5건 중4통과, SDK 읽기 재시도 보완 후 오프라인1건 통과했다. 저장소 rewrite 모델의320px 새로고침도 별도 통과했다. 단일 최종15/15 실행은 아니며 미변경 동선의 통과 근거를 재사용했다. 전체 npm test2,162건·타입·린트·격리 합성 export 통과(기존 lint경고1). 단계별 결과는 작업 기록의117절과 증거 폴더를 따른다.

삭제가 성공한 뒤 응답만 유실되면 오류 없는0행 재삭제를 완료로 취급한다(소유자 필터·RLS 유지). 새 private 조회는 networkMode=always, Query retry=false 및 설치된 PostgREST SDK2.105.1의 GET .retry(false)로 첫 오프라인/실패를 빈 결과나 자동 재시도 대기로 숨기지 않고 기존 화면 내 명시 재시도를 제공한다.

정적 상세 새로고침을 위해 로컬 `vercel.json`에 `/library/manual/:id([0-9a-fA-F-]{36})` → `/library/manual/[id]` 한 규칙만 추가한다. new 정적 경로와 기존 규칙은 보존한다. cleanUrls=true의 확장자 없는 목적지와 명명 regex는 [Vercel 공식 설정](https://vercel.com/docs/project-configuration/vercel-json#rewrites)·[regex 지침](https://vercel.com/docs/routing/rewrites#using-regular-expressions)에 따른다. 로컬 QA는 해당 저장소 규칙을 읽는 제한 모델이며 실제 Vercel을 검증하지 않는다.

실제 기기/iOS·Android/OS 키보드·Safari·Supabase Auth/JWT/PostgREST HTTP·다중 연결 동시성·전체 migration 체인 및 계정 삭제 전체 흐름은 미검증이다. SQL의 auth.uid·기존 watch_status·auth.users는 합성 fixture다. 운영 migration 미적용이므로 현재 운영 앱에 이 기능이 활성화됐다고 보지 않는다. 한글 음역·번역 별칭 검색은116의 잔여 과제이며 하드코딩하지 않는다.

## 14. Codex 실행 지시
READ FIRST: AGENTS.md, docs/00_ui_style_rules.md, 본문 D-1~D-4, docs/19, docs/116. 기존 dirty/index/서버 보존. `scenenote-verify` 적용.
1. 기존 구현과117 결과부터 확인하고 중복 구현하지 않는다. 변경 필요 시 위 계약 안에서 최소 수정한다.
2. SQL 변경은 격리 실제 역할/RLS 검증을 선행한다. `SCENENOTE_MANUAL_MIGRATION`은 실제 추가 SQL 절대경로, `SCENENOTE_PGLITE_MODULE`은 공식 PGlite0.3.6(PG17) 또는0.5.16(PG18)의 dist/index.js 절대경로로 지정하고 `node scripts/qa/manualContentRls.mjs`를 실행한다. 의존성은 임시 폴더에만 두고 제품 lockfile을 바꾸지 않는다. grants·계정·중복·공개 공유 분리를 완화하지 않는다.
3. T-1~T-11의 실제 결과/미실행을 대응시키고 입력·재시도·취소·계정·refresh를 사용자 진입점에서 확인한다.
4. `SCENENOTE_UI_WEB_ROOT`는 합성 export, `SCENENOTE_UI_ROUTE_CONFIG`는 해당 후보 vercel.json, `SCENENOTE_UI_ARTIFACTS`는 별도 증거 폴더로 지정해 창 없는 `node --test scripts/qa/manualContentJourney.cjs`를 실행한다(Playwright/Chromium은 설치된 절대경로). 표적 검사·타입·린트와 격리 export, 필요 범위만 재실행. 운영/GUI/원격/커밋/푸시/배포 금지.
5. 수정 파일, 실행 환경/명령·건수, 원본 반영, 실제 SQL/합성 UI/미검증 및 운영 적용 전제 조건을 한국어로 보고한다.
