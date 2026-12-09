-- Cosmos — Etapa 7: Quiz de Habitabilidade + Autenticação + Ranking Seguro
-- Executar no SQL Editor do painel do Supabase ou via Supabase CLI / MCP.
-- Regras de segurança:
--   1. RLS habilitado em todas as tabelas de `public`.
--   2. Cada usuário lê e grava apenas suas próprias linhas (`(select auth.uid())`).
--   3. Ranking exposto exclusivamente pela função `public.get_quiz_leaderboard`,
--      retornando apenas apelido, nível e pontuação (nunca e-mail ou user_id).
--   4. Trigger de criação de perfil isolada no schema não exposto `private`.

create schema if not exists private;
revoke all on schema private from public;

-- ============================================================================
-- 1. Tabela de perfis públicos (apelido único)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null
    constraint profiles_nickname_length check (char_length(trim(nickname)) between 2 and 24),
  criado_em timestamptz not null default now()
);

create unique index if not exists profiles_nickname_lower_uniq
  on public.profiles (lower(trim(nickname)));

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ============================================================================
-- 2. Tabela de tentativas de quiz (gravadas apenas via validação no servidor)
-- ============================================================================
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  modo text not null default 'exoplanetas-habitabilidade',
  pontos integer not null check (pontos >= 0 and pontos <= 2500),
  acertos integer not null check (acertos >= 0),
  total integer not null check (total > 0 and acertos <= total),
  melhor_sequencia_rodada integer not null default 0 check (melhor_sequencia_rodada >= 0 and melhor_sequencia_rodada <= total),
  criado_em timestamptz not null default now()
);

create index if not exists quiz_attempts_user_created_idx
  on public.quiz_attempts (user_id, criado_em desc);

alter table public.quiz_attempts enable row level security;

drop policy if exists "quiz_attempts_select_own" on public.quiz_attempts;
create policy "quiz_attempts_select_own"
  on public.quiz_attempts
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "quiz_attempts_insert_own" on public.quiz_attempts;
create policy "quiz_attempts_insert_own"
  on public.quiz_attempts
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- ============================================================================
-- 3. Tabela de progresso consolidado do usuário
-- ============================================================================
create table if not exists public.user_progress (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  nivel text not null default 'Iniciante'
    constraint user_progress_nivel_check check (nivel in ('Iniciante', 'Explorador', 'Astrônomo')),
  pontos_totais integer not null default 0 check (pontos_totais >= 0),
  melhor_sequencia integer not null default 0 check (melhor_sequencia >= 0),
  rodadas_concluidas integer not null default 0 check (rodadas_concluidas >= 0),
  atualizado_em timestamptz not null default now()
);

create index if not exists user_progress_ranking_idx
  on public.user_progress (pontos_totais desc, melhor_sequencia desc, atualizado_em asc);

alter table public.user_progress enable row level security;

drop policy if exists "user_progress_select_own" on public.user_progress;
create policy "user_progress_select_own"
  on public.user_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_progress_insert_own" on public.user_progress;
create policy "user_progress_insert_own"
  on public.user_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_progress_update_own" on public.user_progress;
create policy "user_progress_update_own"
  on public.user_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ============================================================================
-- 4. Trigger de criação automática de perfil e progresso (schema privado)
-- ============================================================================
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_nick text;
begin
  -- Apelido padrão seguro sem expor e-mail do usuário no ranking
  base_nick := 'explorador_' || substr(replace(new.id::text, '-', ''), 1, 8);

  insert into public.profiles (id, nickname)
  values (new.id, base_nick)
  on conflict (id) do nothing;

  insert into public.user_progress (user_id, nivel, pontos_totais, melhor_sequencia, rodadas_concluidas)
  values (new.id, 'Iniciante', 0, 0, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ============================================================================
-- 5. Função pública de ranking (expõe apenas apelido, nível e pontuação)
-- ============================================================================
create or replace function public.get_quiz_leaderboard(limit_count integer default 20)
returns table (
  posicao bigint,
  nickname text,
  nivel text,
  pontos_totais integer,
  melhor_sequencia integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    row_number() over (
      order by up.pontos_totais desc, up.melhor_sequencia desc, up.atualizado_em asc
    ) as posicao,
    p.nickname,
    up.nivel,
    up.pontos_totais,
    up.melhor_sequencia
  from public.user_progress up
  join public.profiles p on p.id = up.user_id
  where up.pontos_totais > 0
  order by up.pontos_totais desc, up.melhor_sequencia desc, up.atualizado_em asc
  limit least(greatest(coalesce(limit_count, 20), 1), 50);
$$;

revoke all on function public.get_quiz_leaderboard(integer) from public;
grant execute on function public.get_quiz_leaderboard(integer) to anon, authenticated;

-- Garantir acesso mínimo às tabelas da API REST (protegido por RLS)
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.quiz_attempts to authenticated;
grant select, insert, update on public.user_progress to authenticated;
