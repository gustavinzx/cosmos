# Guia de Deploy em Produção — Cosmos

Passo a passo para publicar o Cosmos na **Vercel** conectado ao **Supabase**, com CI/CD, keep-alive diário e telemetria persistida sem dados pessoais (PII).

> **Aviso sobre planos e limites:** os valores abaixo refletem o que estava vigente em **2026-12-23**. Antes de publicar para turmas ou uso recorrente, confirme os limites atuais nos sites oficiais da [Vercel](https://vercel.com/pricing) e do [Supabase](https://supabase.com/pricing).

---

## Passo 1 — GitHub: subir `ci.yml` e abrir PR para `main`

O token OAuth usado na automação não tem escopo `workflow`, então o arquivo `.github/workflows/ci.yml` fica pronto localmente para você subir pela interface web:

1. No repositório do GitHub, clique em **Add file → Create new file** (ou **Upload files**).
2. Caminho: `.github/workflows/ci.yml`.
3. Cole o conteúdo do arquivo local [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) e faça commit na branch `design/4.0-nave`.
   - O workflow executa `verify` (`format:check`, `check:tokens`, `audit:style`, `check:assets`, `typecheck`, `lint`, `npm test`, `npm run build`) e depois `e2e` (`npx playwright install --with-deps chromium`, `build`, `npm run test:e2e`).
4. Abra um **Pull Request** de `design/4.0-nave` → `main`.
5. Aguarde os checks `verify` e `e2e` ficarem verdes antes de mesclar em `main`.

---

## Passo 2 — Vercel: projeto, variáveis de ambiente, domínio e HTTPS

1. Na Vercel, clique em **Add New → Project** e importe o repositório `gustavinzx/cosmos`.
2. Configurações padrão:
   - Framework Preset: **Next.js**
   - Node.js Version: **22.x**
   - Production Branch: **main**
3. Cadastre **todas** as variáveis de ambiente (conforme `.env.example`):

   **Exclusivas do servidor (marcar apenas Server / nunca usar `NEXT_PUBLIC_`):**
   - `NASA_API_KEY`: sua chave pessoal gratuita de [api.nasa.gov](https://api.nasa.gov/) (evite `DEMO_KEY` em produção).
   - `SUPABASE_SERVICE_ROLE_KEY` (ou `SUPABASE_SECRET_KEY`): chave secreta do projeto Supabase. Usada apenas em `upsert_apod_cache`, `get_quiz_leaderboard`, `DELETE /api/account/data` e `record_telemetry_event`.
   - `CRON_SECRET`: string aleatória forte (ex.: `openssl rand -hex 32`). A Vercel envia automaticamente `Authorization: Bearer <CRON_SECRET>` ao chamar crons configurados em `vercel.json`.

   **Públicas (`NEXT_PUBLIC_*`):**
   - `NEXT_PUBLIC_SITE_URL`: URL canônica sem barra final (ex.: `https://cosmos.seudominio.com` ou `https://cosmos-observatory.vercel.app`).
   - `NEXT_PUBLIC_SUPABASE_URL`: URL do projeto Supabase.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: **somente** a chave pública `anon` (protegida por RLS).
   - Flags opcionais (`NEXT_PUBLIC_FLAG_*`, todas `true` por padrão): `PRIVATE_TELEMETRY_V1`, `ACCESSIBILITY_SUITE_V1`, `PUBLIC_ENCYCLOPEDIA_V1`, `EXPEDITIONS_V1`, `ROCKET_BUILDER_V1`, `DEEP_ZOOM_V1`, `LIVE_SKY_V1`.

4. **Domínio e HTTPS:**
   - Em **Settings → Domains**, adicione seu domínio customizado (opcional) ou use o subdomínio `*.vercel.app`.
   - O certificado TLS/HTTPS e o redirecionamento HTTP → HTTPS são provisionados automaticamente pela Vercel.
5. **Limite do plano Hobby (Vercel):**
   - O plano **Hobby** é destinado apenas a projetos **pessoais e não comerciais**. Para portfólio/projeto educativo gratuito costuma atender; se houver monetização, patrocínio ou contratação por escolas pagas, migre para um plano pago adequado.

---

## Passo 3 — Supabase em produção

Projeto atual: `cosmos` (`niihuhhyiguqsjlztkkb`, região `sa-east-1`).

1. **Migrations aplicadas (`supabase/migrations/`):**
   - `001` e `002`: schema base (quiz, perfis, cache APOD).
   - `003_security_hardening.sql`: revoga `EXECUTE` de `PUBLIC`/`anon`/`authenticated` nas RPCs `SECURITY DEFINER`, `SET search_path = ''`, ranking opt-in (`ranking_opt_in = false` por padrão).
   - `004_multiplayer_hardening.sql`: tabelas de salas, moderação, rate limit persistente e políticas RLS em `realtime.messages`.
   - `005_privacy_retention.sql`: políticas `FOR DELETE` próprias + `private.purge_expired_data()` + job horário `pg_cron` (`cosmos_purge_expired_data`).
   - `006_persistent_telemetry.sql`: tabelas `telemetry_daily_counts` e `telemetry_error_events` (RLS ligado, sem acesso público) + RPC `record_telemetry_event` (`service_role` only) + expurgo de 30/90 dias.
2. **Auth → URL Configuration:**
   - **Site URL:** `https://seu-dominio.vercel.app` (mesmo valor de `NEXT_PUBLIC_SITE_URL`).
   - **Redirect URLs:** adicione:
     - `https://seu-dominio.vercel.app/auth/callback`
     - `https://*.vercel.app/auth/callback` (se quiser testar previews)
     - `http://localhost:3025/auth/callback` (desenvolvimento local)
3. **Auth → Providers:**
   - Confirme **Email (Magic Link)** habilitado; se habilitar **Google OAuth**, cadastre a callback URL do Supabase no Google Cloud Console.
4. **Realtime Settings (AÇÃO OBRIGATÓRIA):**
   - Vá em **Database / Project Settings → Realtime Settings**.
   - **Desabilite `"Allow public access"`** para garantir que apenas canais privados (`private: true`) com autorização por RLS em `realtime.messages` funcionem.
5. **Confirmar `pg_cron`:**
   - No SQL Editor, rode:
     ```sql
     SELECT jobname, schedule, active FROM cron.job WHERE jobname = 'cosmos_purge_expired_data';
     ```
   - Esperado: `active = true`, `schedule = 17 * * * *`.
6. **Advisor de segurança:**
   - Execute o Security Advisor no painel do Supabase. Resultado esperado: **0 `WARN` e 0 `ERROR`**. Haverá apenas **2 avisos `INFO`** intencionais (`rls_enabled_no_policy`) em `telemetry_daily_counts` e `telemetry_error_events` — elas bloqueiam todo acesso de `anon`/`authenticated` e aceitam escrita somente via `service_role`.

---

## Passo 4 — Keep-alive diário e pré-aquecimento de cache

O endpoint **`GET /api/cron/keep-alive`**:

- Exige `Authorization: Bearer <CRON_SECRET>` (comparado em tempo constante; retorna `401` sem token válido ou `503` se `CRON_SECRET` não estiver configurado).
- Faz uma leitura leve em `public.apod_cache` (`SELECT date LIMIT 1`) para manter o banco ativo.
- Pré-aquece em paralelo os caches de `getApod`, `getAsteroids`, `getSpaceWeather` e `getUpcomingLaunches`.

### Opção A — Vercel Cron (já configurado em `vercel.json`)

```json
{
  "crons": [{ "path": "/api/cron/keep-alive", "schedule": "0 10 * * *" }]
}
```

Executa todos os dias às `10:00 UTC` (`07:00 BRT`). _(No plano Vercel Hobby, crons têm granularidade diária — confirme limites atuais na documentação da Vercel.)_

### Opção B — Alternativa via GitHub Actions `schedule`

Se preferir não depender do cron da Vercel, crie um workflow agendado no GitHub usando os secrets `COSMOS_SITE_URL` e `CRON_SECRET`:

```yaml
name: Cosmos Keep-Alive
on:
  schedule:
    - cron: "0 10 * * *"
  workflow_dispatch:
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -fsS -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" \
            "${{ secrets.COSMOS_SITE_URL }}/api/cron/keep-alive"
```

### Limites do Supabase Free vs. Pro

- **Supabase Free:** pausa projetos automaticamente após **7 dias sem atividade** (o projeto secundário `purple-piggy` da mesma conta já entrou em pausa), além de limites de banco (500 MB) e conexões Realtime simultâneas (200).
- O keep-alive diário ajuda a evitar a pausa acidental durante testes e portfólio, **mas não substitui** um plano pago quando o projeto tiver uso real contínuo ou turmas escolares. Para SLA, backups automáticos e zero pausa por inatividade, avalie o **Supabase Pro**.

---

## Passo 5 — Monitoramento de erros e telemetria persistida (sem PII)

- `POST /api/telemetry` remove e-mails, telefones, IPs, JWTs, chaves de query string e caminhos locais antes de registrar (`lib/telemetry/privacy.ts`).
- Quando `SUPABASE_SERVICE_ROLE_KEY` está configurada no servidor, os eventos são persistidos via RPC `public.record_telemetry_event` em:
  - `public.telemetry_daily_counts` (contadores agregados por dia/tipo/rota — **retidos por 90 dias**).
  - `public.telemetry_error_events` (erros técnicos sanitizados — **retidos por 30 dias**).
- Nenhum cookie, IP, `User-Agent` ou ID de usuário é gravado.

---

## Passo 6 — Checklist rápido pós-deploy

- [ ] `https://seu-dominio` abre com cadeado TLS válido e sem erros no console.
- [ ] Cabeçalhos `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` e `X-Frame-Options: SAMEORIGIN` presentes.
- [ ] Login por Magic Link em `/quiz` redireciona corretamente para `/auth/callback`.
- [ ] Ranking público em `/quiz` permanece vazio/oculto para usuários sem opt-in.
- [ ] `/hoje` carrega rápido e sem imagens cruas gigantes (verificar aba Network).
- [ ] `GET /api/cron/keep-alive` sem token retorna `401`; com `Authorization: Bearer <CRON_SECRET>` retorna `200` com `supabaseAlive: true`.
- [ ] `/privacidade`, `/termos` e `/responsaveis` acessíveis (manter aviso **RASCUNHO** até revisão jurídica).
- [ ] Executar a checklist manual em aparelhos reais: [docs/TESTE-DISPOSITIVOS.md](./TESTE-DISPOSITIVOS.md).
