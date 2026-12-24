-- Bloqueador 5: Telemetria persistida sem PII e expurgo automatico

CREATE TABLE IF NOT EXISTS public.telemetry_daily_counts (
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  kind text NOT NULL CHECK (kind IN ('runtime_error', 'api_fallback', 'feature_used')),
  route text NOT NULL CHECK (char_length(route) <= 80),
  hit_count integer NOT NULL DEFAULT 1 CHECK (hit_count >= 1),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (day, kind, route)
);

ALTER TABLE public.telemetry_daily_counts ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.telemetry_error_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route text NOT NULL CHECK (char_length(route) <= 80),
  digest text CHECK (digest IS NULL OR char_length(digest) <= 48),
  message text NOT NULL CHECK (char_length(message) <= 220),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS telemetry_error_events_created_idx
  ON public.telemetry_error_events (created_at);

ALTER TABLE public.telemetry_error_events ENABLE ROW LEVEL SECURITY;

-- Somente o servidor (service_role) pode gravar ou consultar essas tabelas via RPC
REVOKE ALL ON TABLE public.telemetry_daily_counts FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.telemetry_error_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.telemetry_daily_counts TO service_role;
GRANT SELECT, INSERT, DELETE ON TABLE public.telemetry_error_events TO service_role;

CREATE OR REPLACE FUNCTION public.record_telemetry_event(
  p_kind text,
  p_route text,
  p_message text DEFAULT NULL,
  p_digest text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_route text := left(coalesce(nullif(btrim(p_route), ''), '/'), 80);
  v_day date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF p_kind NOT IN ('runtime_error', 'api_fallback', 'feature_used') THEN
    RAISE EXCEPTION 'Invalid telemetry kind';
  END IF;

  INSERT INTO public.telemetry_daily_counts (day, kind, route, hit_count, updated_at)
  VALUES (v_day, p_kind, v_route, 1, now())
  ON CONFLICT (day, kind, route)
  DO UPDATE SET
    hit_count = public.telemetry_daily_counts.hit_count + 1,
    updated_at = now();

  IF p_kind = 'runtime_error' AND nullif(btrim(p_message), '') IS NOT NULL THEN
    INSERT INTO public.telemetry_error_events (route, digest, message)
    VALUES (
      v_route,
      left(nullif(btrim(p_digest), ''), 48),
      left(btrim(p_message), 220)
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.record_telemetry_event(text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_telemetry_event(text, text, text, text) TO service_role;

-- Atualiza rotina de expurgo para incluir telemetria:
--   - telemetry_error_events: 30 dias
--   - telemetry_daily_counts: 90 dias
CREATE OR REPLACE FUNCTION private.purge_expired_data()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_rooms integer := 0;
  v_answers integer := 0;
  v_members integer := 0;
  v_blocks integer := 0;
  v_rate_limits integer := 0;
  v_reports integer := 0;
  v_attempts integer := 0;
  v_tel_errors integer := 0;
  v_tel_counts integer := 0;
BEGIN
  WITH expired_rooms AS (
    SELECT pin
    FROM public.rooms
    WHERE expires_at < (now() - interval '2 hours')
  )
  DELETE FROM public.room_answers
  WHERE room_pin IN (SELECT pin FROM expired_rooms);
  GET DIAGNOSTICS v_answers = ROW_COUNT;

  WITH expired_rooms AS (
    SELECT pin
    FROM public.rooms
    WHERE expires_at < (now() - interval '2 hours')
  )
  DELETE FROM public.room_blocks
  WHERE room_pin IN (SELECT pin FROM expired_rooms);
  GET DIAGNOSTICS v_blocks = ROW_COUNT;

  WITH expired_rooms AS (
    SELECT pin
    FROM public.rooms
    WHERE expires_at < (now() - interval '2 hours')
  )
  DELETE FROM public.room_members
  WHERE room_pin IN (SELECT pin FROM expired_rooms);
  GET DIAGNOSTICS v_members = ROW_COUNT;

  DELETE FROM public.rooms
  WHERE expires_at < (now() - interval '2 hours');
  GET DIAGNOSTICS v_rooms = ROW_COUNT;

  DELETE FROM public.api_rate_limits
  WHERE window_start < (now() - interval '1 day');
  GET DIAGNOSTICS v_rate_limits = ROW_COUNT;

  DELETE FROM public.reports
  WHERE created_at < (now() - interval '90 days');
  GET DIAGNOSTICS v_reports = ROW_COUNT;

  DELETE FROM public.quiz_attempts
  WHERE criado_em < (now() - interval '180 days');
  GET DIAGNOSTICS v_attempts = ROW_COUNT;

  DELETE FROM public.telemetry_error_events
  WHERE created_at < (now() - interval '30 days');
  GET DIAGNOSTICS v_tel_errors = ROW_COUNT;

  DELETE FROM public.telemetry_daily_counts
  WHERE day < ((now() AT TIME ZONE 'UTC')::date - 90);
  GET DIAGNOSTICS v_tel_counts = ROW_COUNT;

  RETURN jsonb_build_object(
    'rooms_deleted', v_rooms,
    'room_members_deleted', v_members,
    'room_answers_deleted', v_answers,
    'room_blocks_deleted', v_blocks,
    'rate_limits_deleted', v_rate_limits,
    'reports_deleted', v_reports,
    'quiz_attempts_deleted', v_attempts,
    'telemetry_errors_deleted', v_tel_errors,
    'telemetry_counts_deleted', v_tel_counts,
    'ran_at', now()
  );
END;
$$;

REVOKE ALL ON FUNCTION private.purge_expired_data() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.purge_expired_data() FROM anon;
REVOKE ALL ON FUNCTION private.purge_expired_data() FROM authenticated;
GRANT EXECUTE ON FUNCTION private.purge_expired_data() TO service_role;
