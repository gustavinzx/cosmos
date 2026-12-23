-- ============================================================================
-- Cosmos — Bloqueador 2: Hardening de Multiplayer
-- Salas no servidor, canais Realtime privados com RLS em `realtime.messages`,
-- expiração, moderação (silenciar, bloquear, denunciar, expulsar),
-- rate-limit persistente e pontuação autoritativa no servidor.
-- ============================================================================

-- 1. Tabela de salas (Kahoot e Esquadrão)
CREATE TABLE IF NOT EXISTS public.rooms (
  pin text PRIMARY KEY CHECK (char_length(pin) BETWEEN 8 AND 12 AND pin ~ '^[A-Z0-9]+$'),
  kind text NOT NULL CHECK (kind IN ('kahoot', 'squad')),
  host_user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  topic text NOT NULL UNIQUE,
  track_id text NOT NULL DEFAULT 'misto' CHECK (track_id IN ('misto', 'sistema-solar', 'cosmologia', 'mitos-fakes', 'astrobiologia')),
  teacher_mode boolean NOT NULL DEFAULT false,
  phase text NOT NULL DEFAULT 'lobby' CHECK (phase IN ('lobby', 'question', 'reveal', 'podium')),
  round_idx integer NOT NULL DEFAULT 0 CHECK (round_idx >= 0 AND round_idx <= 20),
  round_started_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 minutes'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rooms_expires_at_idx ON public.rooms (expires_at);

-- 2. Membros da sala
CREATE TABLE IF NOT EXISTS public.room_members (
  room_pin text NOT NULL REFERENCES public.rooms (pin) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  nickname text NOT NULL CHECK (char_length(trim(nickname)) BETWEEN 2 AND 16),
  role text NOT NULL DEFAULT 'player' CHECK (role IN ('host', 'player')),
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  is_muted boolean NOT NULL DEFAULT false,
  is_kicked boolean NOT NULL DEFAULT false,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_pin, user_id)
);

CREATE INDEX IF NOT EXISTS room_members_user_idx ON public.room_members (user_id, room_pin);

-- 3. Respostas autoritativas por rodada (chave primária impede reenvio/duplicação)
CREATE TABLE IF NOT EXISTS public.room_answers (
  room_pin text NOT NULL REFERENCES public.rooms (pin) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  round_idx integer NOT NULL CHECK (round_idx >= 0 AND round_idx <= 20),
  chosen_index integer NOT NULL CHECK (chosen_index BETWEEN -1 AND 3),
  is_correct boolean NOT NULL,
  points_earned integer NOT NULL CHECK (points_earned BETWEEN 0 AND 1000),
  answered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_pin, user_id, round_idx)
);

-- 4. Bloqueios locais por jogador dentro da sala
CREATE TABLE IF NOT EXISTS public.room_blocks (
  room_pin text NOT NULL REFERENCES public.rooms (pin) ON DELETE CASCADE,
  blocker_user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  blocked_user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_pin, blocker_user_id, blocked_user_id)
);

-- 5. Denúncias (zero dados pessoais — apenas IDs internos e código de motivo)
CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_pin text NOT NULL REFERENCES public.rooms (pin) ON DELETE CASCADE,
  reporter_user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  target_user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  reason_code text NOT NULL CHECK (reason_code IN ('apelido-inadequado', 'spam-emotes', 'comportamento', 'outro')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reports_created_at_idx ON public.reports (created_at);

-- 6. Rate-limit persistente no servidor (por usuário, ação e janela)
CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  bucket_key text NOT NULL,
  action text NOT NULL,
  window_start timestamptz NOT NULL,
  hit_count integer NOT NULL DEFAULT 1 CHECK (hit_count >= 1),
  PRIMARY KEY (bucket_key, action, window_start)
);

CREATE INDEX IF NOT EXISTS api_rate_limits_window_idx ON public.api_rate_limits (window_start);

-- Habilita RLS em todas as novas tabelas de `public`
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;

-- Permissões base (sempre filtradas por RLS)
GRANT SELECT, INSERT, UPDATE ON public.rooms TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.room_members TO authenticated;
GRANT SELECT, INSERT ON public.room_answers TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.room_blocks TO authenticated;
GRANT SELECT, INSERT ON public.reports TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.api_rate_limits TO authenticated;

-- Helpers privados no schema NÃO exposto `private`
CREATE OR REPLACE FUNCTION private.is_active_room_member(p_pin text, p_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.room_members rm
    JOIN public.rooms r ON r.pin = rm.room_pin
    WHERE rm.room_pin = p_pin
      AND rm.user_id = p_uid
      AND rm.is_kicked = false
      AND r.expires_at > now()
  );
$$;

CREATE OR REPLACE FUNCTION private.is_active_room_member_by_topic(p_topic text, p_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.room_members rm
    JOIN public.rooms r ON r.pin = rm.room_pin
    WHERE r.topic = p_topic
      AND rm.user_id = p_uid
      AND rm.is_kicked = false
      AND r.expires_at > now()
  );
$$;

CREATE OR REPLACE FUNCTION private.can_publish_room_topic(p_topic text, p_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.room_members rm
    JOIN public.rooms r ON r.pin = rm.room_pin
    WHERE r.topic = p_topic
      AND rm.user_id = p_uid
      AND rm.is_kicked = false
      AND rm.is_muted = false
      AND r.expires_at > now()
  );
$$;

CREATE OR REPLACE FUNCTION private.is_room_host(p_pin text, p_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.rooms r
    WHERE r.pin = p_pin
      AND r.host_user_id = p_uid
  );
$$;

REVOKE ALL ON FUNCTION private.is_active_room_member(text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_active_room_member_by_topic(text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.can_publish_room_topic(text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_room_host(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_active_room_member(text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_active_room_member_by_topic(text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.can_publish_room_topic(text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_room_host(text, uuid) TO authenticated;

-- Políticas RLS: `public.rooms`
DROP POLICY IF EXISTS "rooms_select_member" ON public.rooms;
CREATE POLICY "rooms_select_member"
  ON public.rooms FOR SELECT TO authenticated
  USING (
    host_user_id = (SELECT auth.uid())
    OR private.is_active_room_member(pin, (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "rooms_insert_host" ON public.rooms;
CREATE POLICY "rooms_insert_host"
  ON public.rooms FOR INSERT TO authenticated
  WITH CHECK (host_user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "rooms_update_host" ON public.rooms;
CREATE POLICY "rooms_update_host"
  ON public.rooms FOR UPDATE TO authenticated
  USING (host_user_id = (SELECT auth.uid()))
  WITH CHECK (host_user_id = (SELECT auth.uid()));

-- Políticas RLS: `public.room_members`
DROP POLICY IF EXISTS "room_members_select_same_room" ON public.room_members;
CREATE POLICY "room_members_select_same_room"
  ON public.room_members FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR private.is_active_room_member(room_pin, (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "room_members_insert_self" ON public.room_members;
CREATE POLICY "room_members_insert_self"
  ON public.room_members FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
      (role = 'host' AND private.is_room_host(room_pin, (SELECT auth.uid())))
      OR (role = 'player' AND score = 0 AND is_muted = false AND is_kicked = false)
    )
  );

DROP POLICY IF EXISTS "room_members_update_host_mod" ON public.room_members;
CREATE POLICY "room_members_update_host_mod"
  ON public.room_members FOR UPDATE TO authenticated
  USING (private.is_room_host(room_pin, (SELECT auth.uid())))
  WITH CHECK (private.is_room_host(room_pin, (SELECT auth.uid())));

-- Políticas RLS: `public.room_answers` (somente dono lê e insere sua própria resposta)
DROP POLICY IF EXISTS "room_answers_select_own" ON public.room_answers;
CREATE POLICY "room_answers_select_own"
  ON public.room_answers FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "room_answers_insert_own" ON public.room_answers;
CREATE POLICY "room_answers_insert_own"
  ON public.room_answers FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND private.is_active_room_member(room_pin, (SELECT auth.uid()))
  );

-- Políticas RLS: `public.room_blocks`
DROP POLICY IF EXISTS "room_blocks_select_own" ON public.room_blocks;
CREATE POLICY "room_blocks_select_own"
  ON public.room_blocks FOR SELECT TO authenticated
  USING (blocker_user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "room_blocks_insert_own" ON public.room_blocks;
CREATE POLICY "room_blocks_insert_own"
  ON public.room_blocks FOR INSERT TO authenticated
  WITH CHECK (blocker_user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "room_blocks_delete_own" ON public.room_blocks;
CREATE POLICY "room_blocks_delete_own"
  ON public.room_blocks FOR DELETE TO authenticated
  USING (blocker_user_id = (SELECT auth.uid()));

-- Políticas RLS: `public.reports`
DROP POLICY IF EXISTS "reports_select_own" ON public.reports;
CREATE POLICY "reports_select_own"
  ON public.reports FOR SELECT TO authenticated
  USING (reporter_user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "reports_insert_own" ON public.reports;
CREATE POLICY "reports_insert_own"
  ON public.reports FOR INSERT TO authenticated
  WITH CHECK (
    reporter_user_id = (SELECT auth.uid())
    AND private.is_active_room_member(room_pin, (SELECT auth.uid()))
  );

-- Políticas RLS: `public.api_rate_limits`
DROP POLICY IF EXISTS "rate_limits_own" ON public.api_rate_limits;
CREATE POLICY "rate_limits_own"
  ON public.api_rate_limits FOR ALL TO authenticated
  USING (bucket_key = (SELECT auth.uid())::text)
  WITH CHECK (bucket_key = (SELECT auth.uid())::text);

-- ============================================================================
-- Políticas RLS em `realtime.messages` para canais privados (`private: true`)
-- ATENÇÃO: NÃO executar ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY
-- ============================================================================
DROP POLICY IF EXISTS "cosmos_realtime_select_member" ON realtime.messages;
CREATE POLICY "cosmos_realtime_select_member"
  ON realtime.messages
  FOR SELECT
  TO authenticated
  USING (
    realtime.messages.extension IN ('broadcast', 'presence')
    AND private.is_active_room_member_by_topic((SELECT realtime.topic()), (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "cosmos_realtime_insert_member" ON realtime.messages;
CREATE POLICY "cosmos_realtime_insert_member"
  ON realtime.messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    realtime.messages.extension IN ('broadcast', 'presence')
    AND private.can_publish_room_topic((SELECT realtime.topic()), (SELECT auth.uid()))
  );
