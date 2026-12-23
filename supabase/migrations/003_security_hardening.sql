-- ============================================================================
-- Cosmos — Bloqueador 1: Hardening de funções SECURITY DEFINER e Ranking Opt-in
-- Corrige avisos 0028 (anon_security_definer_function_executable) e
-- 0029 (authenticated_security_definer_function_executable) do Supabase Advisor.
-- ============================================================================

-- 1. Ranking estritamente opt-in (desligado por padrão — menor risco LGPD/ECA Digital)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS ranking_opt_in boolean NOT NULL DEFAULT false;

-- 2. Apelido padrão amigável (sem expor e-mail ou prefixo técnico)
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  colors text[] := ARRAY['Azul', 'Dourado', 'Coral', 'Verde', 'Celeste', 'Prata'];
  hash_int bigint;
  color_pick text;
  num_pick text;
  base_nick text;
BEGIN
  hash_int := abs(hashtext(new.id::text));
  color_pick := colors[(hash_int % array_length(colors, 1)) + 1];
  num_pick := lpad(((hash_int / 7) % 100)::text, 2, '0');
  base_nick := 'Astronauta ' || color_pick || ' ' || num_pick;

  INSERT INTO public.profiles (id, nickname, ranking_opt_in)
  VALUES (new.id, base_nick, false)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_progress (user_id, nivel, pontos_totais, melhor_sequencia, rodadas_concluidas)
  VALUES (new.id, 'Iniciante', 0, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN new;
END;
$$;

-- 3. upsert_apod_cache: somente service_role (servidor). Nunca anon ou authenticated.
CREATE OR REPLACE FUNCTION public.upsert_apod_cache(
  p_apod_date TEXT,
  p_title TEXT,
  p_explanation TEXT,
  p_media_type TEXT,
  p_url TEXT,
  p_hd_url TEXT DEFAULT NULL,
  p_thumbnail_url TEXT DEFAULT NULL,
  p_copyright TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_media_type NOT IN ('image', 'video') THEN
    RAISE EXCEPTION 'media_type inválido';
  END IF;

  IF p_url !~ '^https://(apod\.nasa\.gov|images-assets\.nasa\.gov|www\.youtube\.com|youtube\.com|player\.vimeo\.com)/' THEN
    RAISE EXCEPTION 'URL fora dos domínios oficiais permitidos para o APOD';
  END IF;

  INSERT INTO public.apod_cache (
    id,
    apod_date,
    title,
    explanation,
    media_type,
    url,
    hd_url,
    thumbnail_url,
    copyright,
    updated_at
  )
  VALUES (
    'latest',
    LEFT(p_apod_date, 20),
    LEFT(p_title, 300),
    LEFT(p_explanation, 6000),
    p_media_type,
    LEFT(p_url, 1000),
    CASE WHEN p_hd_url IS NOT NULL THEN LEFT(p_hd_url, 1000) ELSE NULL END,
    CASE WHEN p_thumbnail_url IS NOT NULL THEN LEFT(p_thumbnail_url, 1000) ELSE NULL END,
    CASE WHEN p_copyright IS NOT NULL THEN LEFT(p_copyright, 300) ELSE NULL END,
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    apod_date = EXCLUDED.apod_date,
    title = EXCLUDED.title,
    explanation = EXCLUDED.explanation,
    media_type = EXCLUDED.media_type,
    url = EXCLUDED.url,
    hd_url = EXCLUDED.hd_url,
    thumbnail_url = EXCLUDED.thumbnail_url,
    copyright = EXCLUDED.copyright,
    updated_at = NOW();
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_apod_cache(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_apod_cache(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO service_role;

-- 4. get_quiz_leaderboard: apenas opt-in, sem IDs, limite <= 20, somente service_role (servidor)
CREATE OR REPLACE FUNCTION public.get_quiz_leaderboard(limit_count integer default 20)
RETURNS TABLE (
  posicao bigint,
  nickname text,
  nivel text,
  pontos_totais integer,
  melhor_sequencia integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    row_number() OVER (
      ORDER BY up.pontos_totais DESC, up.melhor_sequencia DESC, up.atualizado_em ASC
    ) AS posicao,
    p.nickname,
    up.nivel,
    up.pontos_totais,
    up.melhor_sequencia
  FROM public.user_progress up
  JOIN public.profiles p ON p.id = up.user_id
  WHERE p.ranking_opt_in = true
    AND up.pontos_totais > 0
  ORDER BY up.pontos_totais DESC, up.melhor_sequencia DESC, up.atualizado_em ASC
  LIMIT LEAST(GREATEST(COALESCE(limit_count, 20), 1), 20);
$$;

REVOKE ALL ON FUNCTION public.get_quiz_leaderboard(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_quiz_leaderboard(integer) TO service_role;
