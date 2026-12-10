CREATE TABLE public.feed_generation_settings (
  id boolean PRIMARY KEY NOT NULL DEFAULT true CHECK (id = true),
  paused boolean NOT NULL DEFAULT false,
  topic_prompt text NOT NULL DEFAULT '' CHECK (char_length(topic_prompt) <= 1000),
  articles_per_run integer NOT NULL DEFAULT 2 CHECK (articles_per_run BETWEEN 1 AND 10),
  weekly_limit integer NOT NULL DEFAULT 6 CHECK (weekly_limit BETWEEN 1 AND 42),
  generation_started_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
GRANT ALL ON public.feed_generation_settings TO service_role;
ALTER TABLE public.feed_generation_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Deny all direct access" ON public.feed_generation_settings AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
INSERT INTO public.feed_generation_settings (id) VALUES (true) ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.claim_feed_generation(p_stale_before timestamptz)
RETURNS boolean
LANGUAGE sql
SET search_path = public
AS $$
  WITH claimed AS (
    UPDATE public.feed_generation_settings
    SET generation_started_at = now()
    WHERE id = true
      AND (generation_started_at IS NULL OR generation_started_at < p_stale_before)
    RETURNING id
  )
  SELECT EXISTS (SELECT 1 FROM claimed);
$$;
REVOKE ALL ON FUNCTION public.claim_feed_generation(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_feed_generation(timestamptz) TO service_role;

CREATE OR REPLACE FUNCTION public.search_feed_posts(p_query text)
RETURNS TABLE (
  id uuid,
  title text,
  summary text,
  body text,
  area text,
  image_url text,
  links jsonb,
  likes integer,
  dislikes integer,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  WITH search_input AS (
    SELECT left(btrim(coalesce(p_query, '')), 200) AS query_text
  )
  SELECT
    p.id,
    p.title,
    p.summary,
    p.body,
    p.area,
    p.image_url,
    p.links,
    p.likes,
    p.dislikes,
    p.created_at
  FROM public.feed_posts AS p
  CROSS JOIN search_input AS input
  WHERE p.published = true
    AND input.query_text <> ''
    AND to_tsvector('simple', concat_ws(' ', p.title, p.summary, p.body, p.area))
      @@ websearch_to_tsquery('simple', input.query_text)
  ORDER BY ts_rank(
    to_tsvector('simple', concat_ws(' ', p.title, p.summary, p.body, p.area)),
    websearch_to_tsquery('simple', input.query_text)
  ) DESC, p.created_at DESC
  LIMIT 60;
$$;
REVOKE ALL ON FUNCTION public.search_feed_posts(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.search_feed_posts(text) TO anon, authenticated, service_role;