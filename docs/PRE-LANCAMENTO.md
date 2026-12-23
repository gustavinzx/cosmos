# Auditoria de Pré-Lançamento — Cosmos v1.0

- **Data da auditoria original:** 2026-12-23 (`3bc9c81`)
- **Atualização pós-correções (Bloqueadores 1 a 5):** 2026-12-23 — branch `design/4.0-nave` (`97c21cc`, `dc6bff4`, `673fc9f`, `2f6166c` e commit do Bloqueador 5).
- **Veredicto geral:** **Bloqueadores técnicos 1 a 5 preparados/resolvidos no código e no Supabase.** Restam ações manuais fora do código antes da divulgação pública irrestrita: subir `.github/workflows/ci.yml` pela web do GitHub, mesclar `design/4.0-nave` em `main`, publicar na Vercel com as variáveis de ambiente (`SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`), desabilitar `"Allow public access"` no Realtime do Supabase, executar `docs/TESTE-DISPOSITIVOS.md` em aparelhos reais e fazer revisão jurídica dos rascunhos em `docs/CONFORMIDADE.md`.

---

## 1. Segurança do Multiplayer (Bloqueador 2 — `dc6bff4`)

| Item                                                 |        Status        | Evidência verificada                                                                                                                                                                                                                                                                                                     |
| :--------------------------------------------------- | :------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Códigos de sala aleatórios e longos                  |         `OK`         | `generatePartyPin(8)` em `lib/multiplayer/moderation.ts` usa `crypto.getRandomValues` (alfabeto de 32 chars sem ambiguidades, ~40 bits). Fallbacks `"COSMOS"` e `"MARS-74"` removidos; validado em `lib/multiplayer/room-security.test.ts`.                                                                              |
| Canais Realtime privados com autorização por RLS     | `OK` _(req. toggle)_ | `config: { private: true }` em `lib/multiplayer/kahoot-room.ts` e `lib/multiplayer/cosmos-room.ts` com tópico `cosmos-room:${pin}` e 2 políticas RLS em `realtime.messages` (`supabase/migrations/004_multiplayer_hardening.sql`). **Ação manual:** desabilitar `"Allow public access"` em Supabase → Realtime Settings. |
| Sem chat de texto livre (só frases prontas e emotes) |         `OK`         | 8 emotes fixos (`SQUAD_PRESET_EMOTES`) em `lib/multiplayer/moderation.ts`, sem `sendChat`; coberto por `lib/multiplayer/moderation.test.ts`.                                                                                                                                                                             |
| Filtro de apelidos                                   |         `OK`         | `sanitizeNickname()` remove e-mails, URLs, telefones, HTML/controle e termos ofensivos; padrão automático `Astronauta <Cor> <NN>` (`generateDefaultNickname`).                                                                                                                                                           |
| Silenciar, bloquear, denunciar e expulsar            |         `OK`         | Rota `POST /api/rooms/moderate` (`mute`/`unmute`/`kick` restritos ao anfitrião via RLS; `block` e `report` sem texto livre para qualquer membro) + botões na lista de tripulação em `components/study/LiveKahootPanel.tsx`.                                                                                              |
| Limites de taxa persistentes                         |         `OK`         | Tabela `public.api_rate_limits` e `checkPersistentRateLimit()` em `lib/multiplayer/room-engine.ts` (não zera em cold start serverless).                                                                                                                                                                                  |
| Salas que expiram no servidor                        |         `OK`         | `public.rooms.expires_at` validado nas políticas RLS e em `evaluateAuthoritativeAnswer()`, com expurgo automático via `pg_cron` (`supabase/migrations/005_privacy_retention.sql`).                                                                                                                                       |
| Pontuação e tempo do Kahoot no servidor              |         `OK`         | `POST /api/quiz/party/score` exige login (`401` sem sessão, testado no E2E #4), rejeita não-membro/expulso/expirada/duplicada (`room_answers` PK), ignora `elapsedMs` do cliente e calcula pontos exclusivamente pelo relógio do servidor (`round_started_at`).                                                          |

---

## 2. Privacidade e ECA Digital / LGPD (Bloqueador 3 — `673fc9f`)

| Item                                                      |      Status       | Evidência verificada                                                                                                                                                                                                                                                                                |
| :-------------------------------------------------------- | :---------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dados coletados e tempo de retenção                       |       `OK`        | Centralizado em `lib/privacy/retention.ts` (`retention.test.ts`) e aplicado em `supabase/migrations/005_privacy_retention.sql`: salas (2 h após expiração), rate limits (24 h), denúncias (90 dias), tentativas de quiz (180 dias). Job `pg_cron` `cosmos_purge_expired_data` ativo (`17 * * * *`). |
| Páginas de Termos, Privacidade e página para responsáveis | `OK` _(rascunho)_ | Criadas `/privacidade`, `/termos` e `/responsaveis` (todas rotuladas como **RASCUNHO**), no `sitemap.ts` e com links no Rodapé, menu mobile, `QuizAuthPanel`, `LiveKahootPanel` e `SquadPanel`.                                                                                                     |
| Exclusão de dados pelo titular ("Apagar meus dados")      |       `OK`        | `DELETE /api/account/data` + políticas `FOR DELETE TO authenticated` nas tabelas do usuário + botão de confirmação em 2 etapas em `components/quiz/QuizAuthPanel.tsx` (limpa servidor e `localStorage`).                                                                                            |
| Privacidade máxima por padrão                             |       `OK`        | Ranking público em modo **opt-in** (`ranking_opt_in boolean NOT NULL DEFAULT false`), `/meu-ceu` 100% local, sem chat livre e `POST /api/telemetry` remove PII (`lib/telemetry/privacy.ts`).                                                                                                        |
| Ausência de loot boxes, compras e publicidade             |       `OK`        | Zero gateways de pagamento, zero anúncios, zero loot boxes; desbloqueios exclusivamente por XP.                                                                                                                                                                                                     |
| `docs/CONFORMIDADE.md` com pendências jurídicas           | `OK` _(rascunho)_ | Criado `docs/CONFORMIDADE.md` separando o que foi implementado tecnicamente do que exige revisão jurídica (ECA Digital, LGPD art. 14, verificação de idade, controles parentais, DPO/contato).                                                                                                      |

---

## 3. Supabase (Bloqueadores 1, 2 e 3 — `97c21cc`, `dc6bff4`, `673fc9f`)

Projeto verificado via MCP em `2026-12-23`: **`cosmos`** (`niihuhhyiguqsjlztkkb`, região `sa-east-1`, status `ACTIVE_HEALTHY`).

| Item                                                     | Status | Evidência verificada                                                                                                                                                                                                                              |
| :------------------------------------------------------- | :----: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tabelas com RLS e políticas (`pg_policies`)              |  `OK`  | Todas as **10 tabelas** em `public` com RLS ativo: `profiles`, `quiz_attempts`, `user_progress`, `apod_cache`, `rooms`, `room_members`, `room_answers`, `room_blocks`, `reports`, `api_rate_limits` (+ políticas `FOR DELETE` próprias na `005`). |
| RPCs `SECURITY DEFINER` travadas                         |  `OK`  | `003_security_hardening.sql`: `REVOKE ALL` em `public.upsert_apod_cache` e `public.get_quiz_leaderboard` de `PUBLIC`, `anon` e `authenticated`; `GRANT EXECUTE` apenas para `service_role`; `SET search_path = ''`.                               |
| Teste automatizado de isolamento RLS cross-user e `anon` |  `OK`  | Teste ao vivo Usuário B × Usuário A retornou `RLS_CROSS_USER_PASS`; `lib/supabase/rls-security.test.ts` confirma que `anon` não executa RPCs privilegiadas.                                                                                       |
| Segredos fora do cliente                                 |  `OK`  | `NASA_API_KEY` e `SUPABASE_SERVICE_ROLE_KEY` apenas em módulos server-side (`lib/nasa/client.ts`, `lib/supabase/admin.ts`).                                                                                                                       |
| Verificadores de segurança (`get_advisors`)              |  `OK`  | **`get_advisors(project_id="niihuhhyiguqsjlztkkb", type="security")` → `{"result":{"lints":[]}}` (0 avisos `WARN` ou `ERROR`)** após as migrations `003`, `004` e `005`.                                                                          |

---

## 4. Conteúdo e Fontes

Contagens auditadas diretamente sobre os módulos de produção:

| Coleção / Módulo                                                            |                  Quantidade                  | Itens sem fonte HTTPS | Observação                                                                         |
| :-------------------------------------------------------------------------- | :------------------------------------------: | :-------------------: | :--------------------------------------------------------------------------------- |
| Enciclopédia Pública (`lib/encyclopedia/`)                                  |               **437 verbetes**               |         **0**         | Todos validados com Zod (`https://`) e páginas SSG individuais.                    |
| Base principal do Universo (`lib/universe/`)                                |          **46 objetos / 226 fatos**          |         **0**         | Validados por `validateUniverseCatalog`.                                           |
| Banco gerado de Quiz (`lib/quiz/generator.ts`)                              |              **265 perguntas**               |         **0**         | Todos os itens herdam URL `https://` da base principal.                            |
| Arquivos Classificados _Fato ou Fake_ (`lib/culture/classified-files.ts`)   |                **30 dossiês**                |         **0**         | Todos possuem ≥ 2 fontes HTTPS de domínios distintos.                              |
| Perguntas da Academia / Kahoot (`lib/study/cosmos-academy.ts`)              |         **16 perguntas (4 trilhas)**         |  **16** _(sem URL)_   | Todas têm nome textual da fonte (`0` vazias), mas nenhuma armazena URL `https://`. |
| Mitos vs. Fatos (`SPACE_MYTHS_VS_FACTS` em `lib/culture/cosmic-library.ts`) |                 **8 itens**                  |   **8** _(sem URL)_   | Possuem crédito textual, mas sem link `https://`.                                  |
| Teorias Cósmicas (`COSMIC_THEORIES` em `lib/culture/cosmic-library.ts`)     |                 **8 itens**                  |         **0**         | Todas com `sourceUrl` HTTPS.                                                       |
| Expedições (`lib/expeditions/engine.ts`)                                    |        **5 expedições / 15 trechos**         |         **0**         | +2 eventos dinâmicos ao vivo por expedição.                                        |
| Glossário Contextual (`lib/encyclopedia/glossary.ts`)                       |                **30 termos**                 |         **0**         | Todos com URL HTTPS oficial.                                                       |
| Comparador de Tamanhos (`lib/universe/size-comparator.ts`)                  |                **12 corpos**                 |         **0**         | Distinção explícita `medido` vs. `estimado`.                                       |
| Zoom Profundo Hubble/Webb/EHT (`lib/universe/deep-zoom.ts`)                 |                **5 imagens**                 |         **0**         | Todas de `images-assets.nasa.gov` (domínio público).                               |
| Construtor de Foguete (`lib/rocket/tsiolkovsky.ts`)                         |          **6 motores / 5 missões**           |         **0**         | Todos com URL HTTPS oficial.                                                       |
| Rádio da Nave (`lib/game/radio-stations.ts`)                                |                **4 estações**                |         **0**         | Rótulos explícitos: `"Síntese educativa Web Audio"`.                               |
| Calendário do Céu (`lib/sky/calendar-events.ts`)                            | **13 eventos (`2026-03-20` a `2027-08-02`)** |         **0**         | **Parcial:** pendente exibir validade `02/08/2027` e rotina anual.                 |

- **Verificação do "Pálido Ponto Azul" (`OK`):** Trecho 1 (`40 UA`, `1990`) separado da Heliopausa (`122 UA`, `2012`).
- **Verificação do rótulo do Rádio (`OK`):** rotulado explicitamente como síntese educativa Web Audio.

---

## 5. Expedições (`/expedicoes` — v2.0)

| Item                                                       | Status  | Evidência verificada                                                                                                                                                                                     |
| :--------------------------------------------------------- | :-----: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Experiência ponta a ponta atual                            |  `OK`   | `ExpeditionsConsole.tsx` + `ExpeditionFlightScene.tsx`: cabine 3D contínua (R3F) com 5 modelos GLB oficiais da NASA, câmera 1ª/3ª pessoa, escudo solar visual, controles `1×`/`2×`/`4×` e fallback 2D.   |
| Duração de trecho, checkpoints, conclusão e salvar/retomar |  `OK`   | `lib/expeditions/engine.ts` (`durationSec`, `advanceFlightState`, `interpolateExpeditionDistanceKm`) + `lib/expeditions/storage.ts` (`cosmos-expeditions-progress` no `localStorage`) + diário de bordo. |
| Vídeo demonstrativo real                                   | `falta` | `ffmpeg-win64.exe` do Playwright não instalado neste ambiente (`npx playwright install ffmpeg`).                                                                                                         |

---

## 6. Desempenho e Compatibilidade (Bloqueador 4)

Causa raiz diagnosticada em `/hoje`:

1. **Peso:** 1 JPEG cru da Launch Library 2 (`thespacedevs-prod.nyc3.digitaloceanspaces.com`) pesava **10.247 KB** em `<img>` sem otimização. Corrigido com `next/image` (`formats: ["image/avif", "image/webp"]`), `sizes`, `quality`, validação de host em `lib/dashboard/image-hosts.ts` e fachada click-to-load para vídeos do APOD.
2. **Latência SSR:** `fetchFreshApod` usava `timeoutMs: 7_500, retries: 1` e, como `"use cache"` não memoriza erros lançados, cada abertura de `/hoje` aguardava **~10–16 s** de timeout antes do fallback. Corrigido com `timeoutMs: 2_500, retries: 0` + circuit-breaker de 10 min em `lib/nasa/services.ts`, timeouts de `4,0–4,5 s` em `lib/space/live-apis.ts` (cache ISS `30 s`) e default `5 s` / 1 retry em `lib/nasa/client.ts`.

### `/hoje` — Antes vs. Depois (`http://localhost:3025`, Chrome, cache do navegador desabilitado)

| Perfil                                  |    Peso (`totalKb`)     | `domContentLoaded` |        `load`         |     `LCP`      |  Reqs   |
| :-------------------------------------- | :---------------------: | :----------------: | :-------------------: | :------------: | :-----: |
| **Antes** — Desktop `1440×900`          |   `14.960–15.838 KB`    |         —          |  `10.815–12.136 ms`   |       —        | `67–72` |
| **Depois** — Desktop `1440×900`         | **`1.360 KB` (-91,4%)** |    **`200 ms`**    | **`397 ms` (-96,7%)** |  **`972 ms`**  |  `74`   |
| **Depois** — Fast 4G Desktop `1440×900` |      **`747 KB`**       |    **`806 ms`**    |      `3.703 ms`       | **`1.568 ms`** |  `57`   |
| **Depois** — Fast 4G Mobile `390×844`   |      **`672 KB`**       |    **`805 ms`**    |      `3.293 ms`       | **`1.548 ms`** |  `44`   |

_(Nota: em Fast 4G `1,6 Mbps / 150 ms RTT`, o `LCP` ficou em `1,55–1,57 s`, bem abaixo da meta de `2,5 s`, e o peso total em `672–1.360 KB`, bem abaixo da meta de `2,5 MB`. O `load` total em Fast 4G ficou em `3,29–3,70 s` devido à fila de chunks JS secundários sob throttling simulado.)_

| Item                                                                         |  Status   | Evidência verificada                                                   |
| :--------------------------------------------------------------------------- | :-------: | :--------------------------------------------------------------------- |
| Lighthouse formal (desktop e mobile)                                         |  `falta`  | Pendente de execução antes do lançamento público.                      |
| FPS em desktop e celular modesto                                             | `parcial` | Desktop `109–144 FPS`; Android modesto físico ainda não medido.        |
| Cross-browser (Firefox, Safari/iOS real, giroscópio, áudio Web Audio, WebGL) |  `falta`  | Testado apenas em Chrome/Chromium desktop e viewport mobile `390×844`. |
| Modo Leve e Modo Simples                                                     |   `OK`    | Presentes na Navbar, Configurações e Hub 3D.                           |

---

## 7. Acessibilidade

| Item                                                                                                                            | Status  | Evidência verificada                                                                                           |
| :------------------------------------------------------------------------------------------------------------------------------ | :-----: | :------------------------------------------------------------------------------------------------------------- |
| Teclado, foco preso em diálogos, contraste AA/AAA, `prefers-reduced-motion`, Modo Dislexia, Alto Contraste e filtros daltonismo |  `OK`   | `lib/design/tokens.test.ts`, `AccessibilityProvider.tsx`, `AccessibleDialog.tsx` e `e2e/cosmos-smoke.spec.ts`. |
| Teste manual real com leitor de tela (`NVDA` / `VoiceOver` / `TalkBack`)                                                        | `falta` | Não executado ainda.                                                                                           |

---

## 8. Operação (Bloqueador 5)

| Item                                             |        Status        | Evidência verificada                                                                                                                                                                                                                                                                                           |
| :----------------------------------------------- | :------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml` pronto para subir (com E2E)             | `OK` _(req. upload)_ | `.github/workflows/ci.yml` atualizado localmente com `check:tokens` e job `e2e` (Playwright Chromium + upload de relatório em falha). Upload pela interface web do GitHub pendente (token OAuth sem escopo `workflow`).                                                                                        |
| Variáveis de ambiente de produção                |         `OK`         | `.env.example` documenta todas as chaves separadas em server-only (`NASA_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`) e públicas (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, 7 `NEXT_PUBLIC_FLAG_*`).                                                       |
| Guia de deploy e checklist de dispositivos reais |         `OK`         | Criados `docs/DEPLOY.md` (Vercel, Supabase Auth/Realtime, crons, limites Free vs. Pro) e `docs/TESTE-DISPOSITIVOS.md` (iOS/Safari, Android modesto, Firefox, leitor de tela).                                                                                                                                  |
| Deploy público, branch `main`, domínio e HTTPS   |  `falta` _(manual)_  | Ainda em `localhost:3025` na branch `design/4.0-nave`. Executar `docs/DEPLOY.md`.                                                                                                                                                                                                                              |
| Keep-alive e tarefas agendadas (cron)            |         `OK`         | `GET /api/cron/keep-alive` protegido por `CRON_SECRET` (`timingSafeEqual`, `lib/cron/auth.test.ts`), ping no Supabase + pré-aquecimento das APIs NASA/LL2, agendado diariamente em `vercel.json` (`0 10 * * *`), mais `pg_cron` horário no Supabase (`005`).                                                   |
| Monitoramento de erros e telemetria sem PII      |         `OK`         | `006_persistent_telemetry.sql`: tabelas `telemetry_daily_counts` (90 dias) e `telemetry_error_events` (30 dias) com RLS ligado, RPC `record_telemetry_event` restrita a `service_role` e integrada em `POST /api/telemetry`. Advisor: `0 WARN`, `0 ERROR` (`2 INFO` intencionais de RLS sem política pública). |

---

## 9. Licenças e Créditos

| Item                                                        | Status | Evidência verificada                                                                      |
| :---------------------------------------------------------- | :----: | :---------------------------------------------------------------------------------------- |
| Modelos 3D, texturas, imagens, APIs, fontes, ícones e áudio |  `OK`  | Documentados em `docs/CREDITOS.md` e validados por `npm run check:assets` (`4/4` testes). |

---

## 10. Top 10 Riscos e Bloqueadores

|   #    | Severidade  |             Status              | Risco e situação atual                                                                                                                                                                                                                 |
| :----: | :---------: | :-----------------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1**  | **CRÍTICO** |          **RESOLVIDO**          | `003_security_hardening.sql` (`97c21cc`): RPCs revogadas de `PUBLIC`/`anon`/`authenticated`, `SET search_path = ''`, ranking opt-in, `0` avisos no Advisor.                                                                            |
| **2**  | **CRÍTICO** |          **RESOLVIDO**          | `004_multiplayer_hardening.sql` (`dc6bff4`): salas no servidor, PIN criptográfico 8+ chars, Realtime privado com RLS, moderação completa e Kahoot autoritativo. _(Ação manual: desabilitar "Allow public access" no painel Realtime.)_ |
| **3**  | **CRÍTICO** | **RESOLVIDO** _(req. jurídico)_ | `005_privacy_retention.sql` (`673fc9f`): `/privacidade`, `/termos`, `/responsaveis` (RASCUNHO), `docs/CONFORMIDADE.md`, retenção `pg_cron` ativa e botão `"Apagar meus dados"`.                                                        |
| **4**  |  **ALTO**   |          **RESOLVIDO**          | `/hoje` caiu de `15.838 KB` / `12,1 s` para `1.360 KB` / `397 ms` (Desktop) e `672 KB` / `LCP 1.548 ms` (Fast 4G Mobile).                                                                                                              |
| **5**  |  **ALTO**   |    **PREPARADO** _(manual)_     | `ci.yml` (com E2E), `.env.example`, `docs/DEPLOY.md` e `vercel.json` prontos. Falta subir `ci.yml` pela web do GitHub, mesclar `main` e publicar na Vercel com as envs.                                                                |
| **6**  |  **ALTO**   |      **CHECKLIST PRONTA**       | Criado `docs/TESTE-DISPOSITIVOS.md`. Falta execução manual em iPhone/Safari, Android modesto, Firefox e leitor de tela + Lighthouse formal.                                                                                            |
| **7**  |  **MÉDIO**  |          **RESOLVIDO**          | Teste de isolamento RLS cross-user validado (`RLS_CROSS_USER_PASS`) + `lib/supabase/rls-security.test.ts`.                                                                                                                             |
| **8**  |  **MÉDIO**  |   **RESOLVIDO** _(req. env)_    | Keep-alive diário `/api/cron/keep-alive` + telemetria persistida sem PII (`006_persistent_telemetry.sql`, retenção 30/90 dias). Requer `CRON_SECRET` e `SUPABASE_SERVICE_ROLE_KEY` na Vercel.                                          |
| **9**  |  **MÉDIO**  |          **RESOLVIDO**          | Expedições 2.0: cabine 3D contínua com modelos NASA GLB, câmera 1ª/3ª pessoa, velocidade `1×`/`2×`/`4×`, checkpoints, conclusão e salvar/retomar em `localStorage` (com fallback 2D leve).                                             |
| **10** |  **BAIXO**  |               Não               | Leitor de tela manual, URLs `https://` nas 16 perguntas da Academia e 8 mitos culturais, e aviso de validade `02/08/2027` no Calendário do Céu.                                                                                        |
