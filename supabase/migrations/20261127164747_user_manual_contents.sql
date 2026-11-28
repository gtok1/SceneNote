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
