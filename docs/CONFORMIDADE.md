# Conformidade, Privacidade e ECA Digital — Rascunho Técnico

> **Aviso importante:** este documento é um **rascunho técnico**. Ele lista o que foi implementado no código do Cosmos e o que **ainda depende de revisão jurídica especializada** antes de declarar conformidade legal com a LGPD (Lei 13.709/2018) ou com o ECA Digital (Lei 15.211/2025).

## 1. O que foi implementado tecnicamente

### Banco de dados e segurança (Bloqueador 1)

- `supabase/migrations/003_security_hardening.sql`:
  - `REVOKE ALL` em `public.upsert_apod_cache` e `public.get_quiz_leaderboard` de `PUBLIC`, `anon` e `authenticated`; `GRANT EXECUTE` apenas para `service_role`.
  - `SET search_path = ''` nas funções `SECURITY DEFINER`.
  - Ranking público em modo **opt-in** (`profiles.ranking_opt_in boolean NOT NULL DEFAULT false`), exibindo apenas apelido, nível e pontuação (sem IDs ou e-mails), limitado a 20 linhas.
  - Apelido padrão gerado automaticamente no formato `Astronauta <Cor> <NN>`.
  - `get_advisors(type="security")` verificado sem `WARN`.
  - Teste automatizado de isolamento entre usuários (`lib/supabase/rls-security.test.ts`).

### Multiplayer seguro (Bloqueador 2)

- `supabase/migrations/004_multiplayer_hardening.sql`:
  - Salas criadas exclusivamente no servidor (`public.rooms`) com PIN criptográfico (`crypto.getRandomValues`, ≥ 8 caracteres sem ambiguidades, ~40 bits) e expiração (`expires_at`).
  - Canais Supabase Realtime **privados** (`config: { private: true }`) com autorização via RLS em `realtime.messages` restrita a membros ativos não expulsos (e não silenciados para envio).
  - Sem chat de texto livre: apenas emotes pré-definidos e respostas ao quiz.
  - Moderação real no servidor: silenciar/reativar, expulsar (anfitrião), bloquear e denunciar com código pré-definido (qualquer membro).
  - Pontuação e tempo do Kahoot calculados exclusivamente no servidor (cliente não envia `elapsedMs`).
  - Limites de taxa persistentes em `public.api_rate_limits`.

### Privacidade, retenção e direitos do titular (Bloqueador 3)

- Páginas publicadas como **rascunho**: `/privacidade`, `/termos`, `/responsaveis`, com links no rodapé, menu mobile, painel de login/conta (`/quiz`), painel de criação/entrada em sala Kahoot e painel do Esquadrão.
- Política de retenção centralizada em `lib/privacy/retention.ts` e aplicada no banco em `supabase/migrations/005_privacy_retention.sql`:
  - Salas expiradas (e respostas/membros/bloqueios): **2 horas** após `expires_at`.
  - Contadores de limite de taxa (`api_rate_limits`): **24 horas**.
  - Denúncias (`reports`): **90 dias**.
  - Tentativas de quiz (`quiz_attempts`): **180 dias**.
  - Função `private.purge_expired_data()` (revogada de `PUBLIC`/`anon`/`authenticated`, agendada via `pg_cron`).
- Botão **"Apagar meus dados"** (confirmação em duas etapas) em `components/quiz/QuizAuthPanel.tsx` chamando `DELETE /api/account/data` e limpando chaves locais do `localStorage`.
- Políticas `FOR DELETE` com `(select auth.uid())` para o titular apagar os próprios registros em todas as tabelas do usuário.
- Ausência de anúncios, compras, loot boxes, rastreadores de marketing e envio de geolocalização ("Meu Céu Agora" é 100% local).

## 2. O que exige revisão jurídica e decisão humana (PENDENTE)

Não declare conformidade legal enquanto os itens abaixo não forem avaliados por advogado(a) / responsável legal:

1. **Enquadramento no ECA Digital (Lei 15.211/2025):** confirmar quais obrigações aplicam-se a um projeto educativo gratuito/portfólio aberto ao público e como os prazos de regulamentação vigentes afetam o lançamento.
2. **Verificação de idade e consentimento/controles parentais:** definir se haverá mecanismo de verificação etária ou consentimento específico de responsável legal (LGPD art. 14 §1º) antes de permitir criação de conta e entrada em salas multiplayer.
3. **Bases legais por tratamento:** validar formalmente a base legal (consentimento, legítimo interesse, execução de serviço) para cada tabela e fluxo (autenticação, ranking opt-in, denúncias, telemetria técnica).
4. **Identificação do controlador e canal do encarregado (DPO):** substituir o link provisório do GitHub Issues por nome/identificação do responsável e e-mail dedicado para solicitações de titulares e responsáveis.
5. **Política de resposta a denúncias:** definir procedimento humano e prazo para análise de registros em `public.reports`.
6. **Revisão final dos textos de `/privacidade`, `/termos` e `/responsaveis`:** remover o selo "RASCUNHO" somente após validação jurídica.
7. **Configuração operacional pendente (não é código):**
   - No painel do Supabase → **Realtime Settings**, desabilitar **"Allow public access"** para forçar que apenas canais privados com RLS funcionem.
   - Configurar `SUPABASE_SERVICE_ROLE_KEY` apenas em variáveis secretas do servidor (local `.env.local` e Vercel), para que `upsert_apod_cache`, `get_quiz_leaderboard` e exclusão de `auth.users` operem em modo completo.
