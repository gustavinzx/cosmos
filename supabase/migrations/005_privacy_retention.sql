-- Bloqueador 3: Exclusao pelo titular (LGPD) e politica de retencao automatica

-- 1. Politicas FOR DELETE para que o proprio usuario possa apagar seus dados via RLS
DROP POLICY IF EXISTS profiles_delete_own ON public.profiles;
CREATE POLICY profiles_delete_own
  ON public.profiles FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS quiz_attempts_delete_own ON public.quiz_attempts;
CREATE POLICY quiz_attempts_delete_own
  ON public.quiz_attempts FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS user_progress_delete_own ON public.user_progress;
CREATE POLICY user_progress_delete_own
  ON public.user_progress FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS room_members_delete_own ON public.room_members;
CREATE POLICY room_members_delete_own
  ON public.room_members FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS room_answers_delete_own ON public.room_answers;
CREATE POLICY room_answers_delete_own
  ON public.room_answers FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS rooms_delete_host ON public.rooms;
CREATE POLICY rooms_delete_host
  ON public.rooms FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = host_user_id);

DROP POLICY IF EXISTS reports_delete_own ON public.reports;
CREATE POLICY reports_delete_own
  ON public.reports FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = reporter_user_id);

-- 2. Funcao de expurgo automatico (somente schema privado, search_path vazio)
-- Prazos alinhados com lib/privacy/retention.ts e docs/CONFORMIDADE.md:
--   - Salas expiradas (e respostas/membros/bloqueios): 2 horas apos expires_at
--   - Limites de taxa (api_rate_limits): 1 dia
--   - Denuncias (reports): 90 dias
--   - Tentativas de quiz (quiz_attempts): 180 dias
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

  RETURN jsonb_build_object(
    'rooms_deleted', v_rooms,
    'room_members_deleted', v_members,
    'room_answers_deleted', v_answers,
    'room_blocks_deleted', v_blocks,
    'rate_limits_deleted', v_rate_limits,
    'reports_deleted', v_reports,
    'quiz_attempts_deleted', v_attempts,
    'ran_at', now()
  );
END;
$$;

REVOKE ALL ON FUNCTION private.purge_expired_data() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.purge_expired_data() FROM anon;
REVOKE ALL ON FUNCTION private.purge_expired_data() FROM authenticated;
GRANT EXECUTE ON FUNCTION private.purge_expired_data() TO service_role;

-- 3. Agendamento horario via pg_cron (executado somente se a extensao estiver disponivel)
CREATE EXTENSION IF NOT EXISTS pg_cron;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'cosmos_purge_expired_data') THEN
      PERFORM cron.unschedule('cosmos_purge_expired_data');
    END IF;
    PERFORM cron.schedule(
      'cosmos_purge_expired_data',
      '17 * * * *',
      'SELECT private.purge_expired_data();'
    );
  END IF;
END;
$$;
