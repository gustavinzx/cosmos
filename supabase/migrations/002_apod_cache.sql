-- ============================================================================
-- Cosmos — Cache serverless persistente para fallback stale-if-error do APOD
-- Substitui gravação em disco (.next/cache) por tabela pública read-only com
-- escrita validada via função SECURITY DEFINER de linha única (id = 'latest').
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.apod_cache (
  id TEXT PRIMARY KEY CHECK (id = 'latest'),
  apod_date TEXT NOT NULL,
  title TEXT NOT NULL,
  explanation TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  url TEXT NOT NULL,
  hd_url TEXT,
  thumbnail_url TEXT,
  copyright TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.apod_cache ENABLE ROW LEVEL SECURITY;

-- Leitura pública permitida (dados oficiais NASA APOD)
CREATE POLICY "Leitura pública do cache do APOD"
  ON public.apod_cache
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Escrita estritamente controlada por função validada (domínios oficiais NASA/vídeo)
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

REVOKE ALL ON FUNCTION public.upsert_apod_cache(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.upsert_apod_cache(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
