# Cosmos — Plano-Mestre (P0)

**Base analisada:** commit `0e04889` (`design/4.0-nave`)  
**Objetivo declarado:** projeto pessoal de vitrine/portfólio, com acabamento para chamar atenção.  
**Tempo disponível:** férias inteiras (~7 h/dia, estimado em ~30 dias úteis ≈ **210 h**).  
**Documentos lidos:** `docs/visao-cosmos-grande.md`, `docs/prompt-evolucao-cosmos.md`, `docs/RESUMO-PROJETO.md`.

> **Nota de transparência:** o arquivo `docs/prompt-melhorias-e-expedicoes.md` (citado no topo de `visao-cosmos-grande.md`, estágios Q0 a Q8) **não foi encontrado** no repositório nem em `Downloads/`. Este plano mantém uma fase inicial de qualidade equivalente (Bloco 1 — Q-base). Se você tiver esse arquivo, envie antes de iniciarmos o Bloco 3 (Expedições).

---

## 1. Estado Atual da Visão (39 recursos · Pilares A–I)

Legenda: **`existe`** (pronto e testado em `0e04889`) · **`parcial`** (base pronta, falta fechar escopo) · **`falta`** (não implementado).

### A. Viagem e mundo

| Recurso                                |  Estado   | O que já existe no código                                                                                               | Esforço restante | Dependências reais                                                                 |
| :------------------------------------- | :-------: | :---------------------------------------------------------------------------------------------------------------------- | :--------------: | :--------------------------------------------------------------------------------- |
| Expedições com eventos                 |  `falta`  | Voo livre/piloto automático (`CosmosGameScene.tsx`), setores e telemetria real (`/api/space-weather`, `/api/asteroids`) |      **L**       | `CosmosGameScene.tsx`, `lib/game/universe-destinations.ts`, `lib/nasa/services.ts` |
| Momentos cinematográficos              |  `falta`  | Dobra warp + skybox GLSL (`lib/shaders/spaceBackdropShader.ts`) + `Pálido Ponto Azul` easter egg                        |      **M**       | `CosmosGameScene.tsx`, `lib/solar/ephemeris.ts`                                    |
| Comparador de tamanhos                 | `parcial` | Apenas exoplaneta × Terra (`components/exoplanets/ExoplanetSizeComparison.tsx`)                                         |      **S**       | `lib/universe/`, `components/exoplanets/`                                          |
| Escala do Universo (potências de 10)   |  `falta`  | —                                                                                                                       |      **M**       | `lib/design/tokens.ts`, `motion`                                                   |
| Linha do tempo cósmica                 |  `falta`  | Marcos soltos em `lib/encyclopedia/`                                                                                    |      **M**       | `lib/encyclopedia/`                                                                |
| Zoom profundo em imagens (Hubble/Webb) |  `falta`  | Galeria simples de galáxias e APOD (`ApodSection.tsx`)                                                                  |      **M**       | `lib/nasa/services.ts`, `lib/universe/data/galaxies.ts`                            |
| Sala de projeção (vídeos NASA/ESA)     |  `falta`  | —                                                                                                                       |      **S**       | `components/game/ShipWingArchitectureScene.tsx`                                    |
| Rádio da nave (sonificações reais)     | `parcial` | Sintetizador Web Audio (`lib/game/sound-fx.ts`) + mini-jogo de rádio (`SpaceMinigamesPanel.tsx`)                        |      **M**       | `lib/game/sound-fx.ts`, áudios NASA CC0/domínio público                            |
| Cabine personalizável                  |  `falta`  | Troca de traje apenas (`CodexAndBadgesPanel.tsx`)                                                                       |      **M**       | `SpaceObservatoryWorldScene.tsx`, `localStorage`                                   |
| Construa seu foguete (`Δv`)            |  `falta`  | Física lunar/Hohmann simples (`lib/study/minigames-physics.ts`)                                                         |      **L**       | `lib/study/minigames-physics.ts`, `CosmosGameScene.tsx`                            |
| Fábrica de sistemas solares (n-corpos) |  `falta`  | —                                                                                                                       |      **M**       | Canvas 2D ou R3F isolado                                                           |
| Robô de bordo (companheiro)            | `parcial` | Comandante Astro no briefing (`CosmosWelcomeIntro.tsx`) + Visitante Zorg                                                |      **M**       | `SpaceObservatoryWorldScene.tsx`                                                   |

### B. Céu real

| Recurso                              |  Estado   | O que já existe no código                                                                                | Esforço restante  | Dependências reais                                                       |
| :----------------------------------- | :-------: | :------------------------------------------------------------------------------------------------------- | :---------------: | :----------------------------------------------------------------------- |
| Máquina do tempo do céu              | `existe`  | `BirthdaySkyPanel.tsx` (efemérides JPL por data + `/api/apod?date=...`)                                  | **S** (polimento) | `lib/solar/ephemeris.ts`, `app/api/apod/route.ts`                        |
| Calendário do céu                    |  `falta`  | Dados isolados de lançamentos (`UpcomingLaunchesSection.tsx`)                                            |       **M**       | `lib/solar/ephemeris.ts`, fonte HTTPS de eclipses/chuvas                 |
| Meu céu agora (apontar celular)      |  `falta`  | Catálogo de estrelas ICRS (`lib/star-map/coordinates.ts`) e constelações (`lib/solar/constellations.ts`) |       **L**       | `lib/star-map/`, `lib/solar/constellations.ts`, `DeviceOrientationEvent` |
| Passagens da ISS e eventos na cidade | `parcial` | Posição global em tempo real (`IssLiveSection.tsx`, `/api/iss`)                                          |       **M**       | `app/api/iss/route.ts`, cálculo local de órbita                          |
| Ciência cidadã (Zooniverse)          |  `falta`  | —                                                                                                        |       **S**       | Links verificados e página estática                                      |

### C. Aprender

| Recurso                                |  Estado   | O que já existe no código                                                                                 | Esforço restante | Dependências reais                                       |
| :------------------------------------- | :-------: | :-------------------------------------------------------------------------------------------------------- | :--------------: | :------------------------------------------------------- |
| Academia ampliada                      | `parcial` | 4 trilhas com XP/sequência em `lib/study/cosmos-academy.ts`                                               |      **L**       | `CosmosAcademyHub.tsx`, `lib/encyclopedia/`              |
| Fato ou Fake 60+                       | `parcial` | **30 dossiês** (`AC-01`–`AC-30`) em `lib/culture/classified-files.ts` com 8 classes e palpite obrigatório |      **M**       | `ClassifiedFilesPanel.tsx`                               |
| Enciclopédia pública (SEO por verbete) | `parcial` | **433 verbetes** validados em `lib/encyclopedia/`, mas navegados em SPA única (`EncyclopediaBrowser.tsx`) |      **M**       | `app/universo/`, `app/sitemap.ts`, `opengraph-image.tsx` |
| Glossário contextual                   |  `falta`  | —                                                                                                         |      **S**       | `lib/encyclopedia/`                                      |
| Modo narrado (TTS + legendas)          |  `falta`  | —                                                                                                         |      **M**       | Web Speech API (cliente)                                 |
| Trilhas BNCC e OBA                     |  `falta`  | —                                                                                                         |      **M**       | Documentos oficiais MEC/BNCC e OBA                       |

### D. Jogar junto

| Recurso                          |  Estado   | O que já existe no código                                                                                                                                     |      Esforço restante       | Dependências reais                           |
| :------------------------------- | :-------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------: | :------------------------------------------- |
| Kahoot real                      | `existe`  | `LiveKahootPanel.tsx`, `lib/multiplayer/kahoot-room.ts`, `POST /api/quiz/party/score` (Supabase Realtime + fallback local, score no servidor, Modo Professor) | **S** (teste de carga leve) | `lib/multiplayer/`                           |
| Expedição em tripulação (papéis) | `parcial` | Nave compartilhada sem chat livre + emotes + votação de destino (`cosmos-room.ts`, `SquadPanel`)                                                              |            **L**            | `lib/multiplayer/cosmos-room.ts`, Expedições |
| Metas comunitárias               |  `falta`  | —                                                                                                                                                             |            **S**            | Tabela agregada simples no Supabase          |
| Duelos 1×1 e torneios            |  `falta`  | —                                                                                                                                                             |            **M**            | `lib/multiplayer/`                           |
| Mural de descobertas             |  `falta`  | —                                                                                                                                                             |            **M**            | Curadoria estática ou RPC                    |

### E. Professores e famílias

| Recurso                            |  Estado   | O que já existe no código                                       | Esforço restante | Dependências reais                |
| :--------------------------------- | :-------: | :-------------------------------------------------------------- | :--------------: | :-------------------------------- |
| Modo Professor (turmas/atribuição) | `parcial` | Apenas toggle `Modo Professor / Turma` dentro do Kahoot ao vivo |      **L**       | Supabase Auth + novas tabelas RLS |
| Criador de quizzes privado à turma |  `falta`  | Gerador automático já existe (`lib/quiz/generator.ts`)          |      **M**       | `lib/quiz/generator.ts`, Supabase |
| Plano de aula em PDF               |  `falta`  | —                                                               |      **M**       | CSS `@media print` / gerador PDF  |
| Modo telão                         |  `falta`  | —                                                               |      **S**       | `LiveKahootPanel.tsx`             |
| Painel dos responsáveis            |  `falta`  | Aviso LGPD/privacidade já existe no Códice e no Multiplayer     |      **M**       | Supabase Auth                     |

### F. Coleção e identidade

| Recurso                               |  Estado   | O que já existe no código                                              |       Esforço restante       | Dependências reais                    |
| :------------------------------------ | :-------: | :--------------------------------------------------------------------- | :--------------------------: | :------------------------------------ |
| Códice completo e álbum do telescópio | `existe`  | `CodexAndBadgesPanel.tsx` + `TelescopeAlbumModal.tsx` + 20 Easter Eggs | **S** (amarrar novos blocos) | `lib/study/codex.ts`                  |
| Patentes, emblemas e cosméticos       | `existe`  | 7 emblemas SVG próprios + 4 trajes por XP (zero compras)               |            **S**             | `lib/study/codex.ts`                  |
| Cartões compartilháveis (OG dinâmica) | `parcial` | `app/opengraph-image.tsx` global apenas                                |            **S**             | `next/og`                             |
| Temporadas temáticas                  |  `falta`  | —                                                                      |            **M**             | `lib/encyclopedia/`, Expedições       |
| Arcos de história                     |  `falta`  | —                                                                      |            **L**             | Roteiro original rotulado como ficção |

### G. Brasil

| Recurso                |  Estado   | O que já existe no código                                                      | Esforço restante | Dependências reais                                 |
| :--------------------- | :-------: | :----------------------------------------------------------------------------- | :--------------: | :------------------------------------------------- |
| Hub "Brasil no espaço" | `parcial` | 12 verbetes em `lib/encyclopedia/` (AEB, INPE, Alcântara, Marcos Pontes, etc.) |      **M**       | `lib/encyclopedia/`, nova rota `/brasil-no-espaco` |
| Idiomas (`en`, `es`)   |  `falta`  | `pt-BR` apenas                                                                 |      **M**       | Dicionário i18n                                    |

### H. Plataforma e crescimento

| Recurso                                            |  Estado   | O que já existe no código                                                                                                | Esforço restante | Dependências reais                                |
| :------------------------------------------------- | :-------: | :----------------------------------------------------------------------------------------------------------------------- | :--------------: | :------------------------------------------------ |
| Telemetria privada e erros                         |  `falta`  | Apenas `console` + `error.tsx`                                                                                           |      **S**       | Rota agregada ou Sentry/Plausible sem PII         |
| Testes E2E, regressão visual, CI/CD, feature flags | `parcial` | 102 testes unitários + `audit:style` + `.github/workflows/ci.yml` salvo localmente (pendente push com escopo `workflow`) |      **M**       | Playwright, GitHub Actions, `lib/config/flags.ts` |
| Controle de custos (cache/limites)                 | `parcial` | Cache Next.js `use cache` + stale APOD no Supabase                                                                       |      **S**       | `lib/nasa/client.ts`, `app/api/**`                |
| PWA e offline                                      |  `falta`  | —                                                                                                                        |      **M**       | `app/manifest.ts`, service worker                 |
| Painel de conteúdo (CMS interno)                   |  `falta`  | Conteúdo versionado em TS + Zod                                                                                          |      **M**       | Supabase + Auth admin                             |

### I. Acessibilidade e som

| Recurso                  |  Estado   | O que já existe no código                                                                           | Esforço restante | Dependências reais                         |
| :----------------------- | :-------: | :-------------------------------------------------------------------------------------------------- | :--------------: | :----------------------------------------- |
| Opções de acessibilidade | `parcial` | `prefers-reduced-motion`, Modo Leve, Modo Simples, foco preso em diálogos, contraste AA/AAA testado |      **M**       | `app/globals.css`, `GameSettingsModal.tsx` |
| Design de som            | `parcial` | Efeitos Web Audio em `lib/game/sound-fx.ts` com ligar/desligar                                      |      **M**       | `lib/game/sound-fx.ts`, faixas CC0         |

---

## 2. Riscos Técnicos, Legais e de Custo

### Riscos técnicos

1. **Desempenho WebGL em celulares medianos e Brave:** cenas 3D com GLBs da NASA (`~2 MB` cada) e shaders GLSL podem derrubar FPS se houver excesso de luzes/draw calls. Mitigação: orçamento rígido (≤ 2 `pointLight` extras, `InstancedMesh`, DPR máx. `1.5`, Modo Leve automático).
2. **Sensores `DeviceOrientationEvent` (iOS Safari):** exige permissão explícita do usuário (`requestPermission()`) e HTTPS; desktops não têm giroscópio. Mitigação: fallback completo por arrastar/mouse sempre disponível.
3. **Limites e instabilidade de APIs externas:** Launch Library 2 gratuito limita a **15 req/h**; o APOD da NASA apresenta `502/503` intermitentes (já mitigado com stale cache + fallback NASA Image Library).
4. **Push de `.github/workflows/ci.yml`:** o token OAuth atual não tem escopo `workflow`; precisa ser enviado manualmente via PAT/SSH ou interface web do GitHub para o CI rodar automaticamente.

### Riscos legais (ECA Digital e LGPD)

- **Proteção infantil (ECA Digital):** o Cosmos já cumpre os pilares essenciais — **zero loot boxes/compras**, **zero chat de texto livre**, **zero publicidade/perfilamento** e **zero rankings públicos com dados pessoais**.
- **LGPD:** no **Meu Céu Agora**, latitude/longitude e orientação do aparelho serão processadas **100% no cliente** (nenhuma coordenada enviada ao servidor). No multiplayer, apenas apelidos sanitizados e efêmeros.

### Custos estimados (Cenário: projeto pessoal / portfólio)

| Serviço                                                     | Plano    | Limites relevantes                                                                                      | Custo mensal estimado |
| :---------------------------------------------------------- | :------- | :------------------------------------------------------------------------------------------------------ | :-------------------: |
| **Vercel**                                                  | Hobby    | 100 GB bandwidth/mês, 1M invocations (suficiente para portfólio)                                        |      **US\$ 0**       |
| **Supabase**                                                | Free     | 500 MB DB, 200 conexões Realtime simultâneas, 100 msg/s, 2M msg/mês _(pausa após 7 dias sem atividade)_ |      **US\$ 0**       |
| **NASA Open APIs**                                          | Gratuito | 1.000 req/h com chave própria                                                                           |      **US\$ 0**       |
| **NOAA SWPC / JPL / Where the ISS at? / Exoplanet Archive** | Público  | Gratuito sem chave (com cache no servidor)                                                              |      **US\$ 0**       |
| **Launch Library 2**                                        | Gratuito | 15 req/h (já com cache `30m`)                                                                           |      **US\$ 0**       |
| **Total estimado**                                          | —        | —                                                                                                       |    **US\$ 0/mês**     |

---

## 3. Escopo Proposto da **v1.0** (Projeto Pessoal de Vitrine · ~30 dias × 7 h/dia ≈ 210 h)

Priorizado para **máximo impacto visual, técnico e científico** em demonstração/portfólio:

| Ordem | Bloco                                              | Escopo                                                                                                                                                                                                                                                                          | Esforço | Dias (~7 h/d) |
| :---: | :------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-----: | :-----------: |
| **1** | **Base de Qualidade & Deploy (Q-base)**            | Subir `.github/workflows/ci.yml`, deploy público na Vercel, testes Playwright E2E das rotas críticas, feature flags, telemetria agregada sem PII, cache/rate limit de APIs e opções de acessibilidade (fonte para dislexia, alto contraste, filtro daltonismo).                 |    S    |    ~3 dias    |
| **2** | **Enciclopédia Pública SEO + Comparador + Brasil** | Páginas SSG/ISR individuais para os **433 verbetes** (`/universo/enciclopedia/[slug]`) com metadados, JSON-LD e OG dinâmica; glossário contextual; **Comparador de Tamanhos** (ISS → Terra → Júpiter → Sol → VY Canis Majoris); **Hub "Brasil no espaço"** com fontes oficiais. |    M    |    ~5 dias    |
| **3** | **Expedições Cinematográficas com Eventos Reais**  | 4–6 expedições em trechos roteirizados (_Terra → Lua "Nascer da Terra"_, _Marte_, _Saturno_, _Heliopausa / "Pálido Ponto Azul"_) com diretor de eventos ligado ao clima solar/asteroides reais do dia e atraso real de rádio.                                                   |    L    |    ~7 dias    |
| **4** | **Construa seu Foguete (`Δv`)**                    | Editor visual de estágios, motores e massa com a equação de Tsiolkovsky ($\Delta v$), lançamento simulado com telemetria e diagnóstico físico. _(Principal chamariz técnico e viral de portfólio.)_                                                                             |    L    |    ~6 dias    |
| **5** | **Zoom Profundo + Calendário + Meu Céu Agora**     | Visualizador com pan/zoom e anotações em imagens oficiais Hubble/Webb; calendário astronômico mensal com fontes; **Meu Céu Agora** calculado 100% no aparelho (sensores com permissão + arrastar no desktop + modo noturno vermelho).                                           |    M    |    ~5 dias    |
| **6** | **Som, Rádio da Nave & Lançamento v1.0**           | Volumes separados (efeitos/ambiente), sonificações reais NASA/CC0, auditoria Lighthouse (desktop **90+**, mobile **80+**), revisão cross-browser (Chrome/Brave/Firefox/Safari), README de portfólio e vídeo/prints finais.                                                      |    S    |    ~4 dias    |

### Critérios obrigatórios de "Pronto" (DoD) por bloco

1. **Testes:** testes unitários para toda fórmula física/astronômica + Playwright E2E do fluxo principal.
2. **Acessibilidade:** teclado completo, foco visível, contraste AA/AAA, `prefers-reduced-motion`, fallback sem WebGL/sem sensores.
3. **Desempenho:** `audit:style` e `check:tokens` verdes, meta de FPS fluido em desktop/mobile e `next build` limpo.
4. **Fontes e licenças:** toda informação científica com URL HTTPS e todo asset registrado em `docs/CREDITOS.md`.
5. **Evidência visual:** capturas desktop (`1440×900`) e mobile (`390×844`) salvas em `docs/screens/`.

---

## 4. O que Cortar ou Adiar (e Por Quê)

| Recurso adiado                                                                                   | Destino | Motivo (foco em projeto pessoal de vitrine)                                                                                               |
| :----------------------------------------------------------------------------------------------- | :-----: | :---------------------------------------------------------------------------------------------------------------------------------------- |
| **Modo Professor completo** (turmas, atribuições, criador de quiz, PDF, painel dos responsáveis) |  v1.5   | Consome semanas de CRUD/RLS escolar e raramente é testado em portfólio; o **Modo Professor** já existe de forma enxuta no Kahoot ao vivo. |
| **Trilhas BNCC e OBA**                                                                           |  v1.5   | Exige revisão documental extensa de currículo oficial; melhor fazer depois que a v1.0 estiver publicada.                                  |
| **Painel CMS interno de conteúdo**                                                               |  v1.5   | Com 1 mantenedor, conteúdo tipado em TypeScript + Zod + Git é mais rápido, seguro e auditável.                                            |
| **Fábrica n-corpos, Temporadas, Arcos de história, Duelos 1×1, Idiomas (`en`/`es`)**             |  v2.0   | Ótimos diferenciais pós-lançamento, mas cada um adicionaria 1–3 semanas e atrasaria o fechamento da v1.0.                                 |
| **Fora de escopo permanente**                                                                    |  Nunca  | Loot boxes/compras, chat livre, UGC aberto, rankings públicos com dados de crianças, notificações insistentes e mecânicas de culpa.       |

---

## Próximo passo — v1.0 Concluída

Todos os **6 blocos da v1.0** foram implementados, testados e validados:

- [x] **Bloco 1:** Base de Qualidade, Telemetria Privada, Rate-Limit, Feature Flags, Acessibilidade e Playwright E2E (`f61fe88`)
- [x] **Bloco 2:** Enciclopédia Pública SEO (437 páginas + OG dinâmica), Glossário Contextual, Comparador de Tamanhos e Hub Brasil no Espaço (`ba40cad`)
- [x] **Bloco 3:** Expedições Cinematográficas com Eventos Reais e Atraso de Rádio (`/expedicoes`)
- [x] **Bloco 4:** Construa seu Foguete — Equação de Tsiolkovsky $\Delta v$ (`/foguete`)
- [x] **Bloco 5:** Zoom Profundo Hubble/Webb (`/universo/zoom`), Calendário do Céu (`/universo/calendario`) e Meu Céu Agora 100% local (`/meu-ceu`)
- [x] **Bloco 6:** Rádio da Nave (4 estações Web Audio + 3 volumes independentes), polimento da Navbar desktop, sitemap e documentação final v1.0

Pendente apenas envio manual de `.github/workflows/ci.yml` via PAT/SSH/UI do GitHub (o token OAuth atual não tem escopo `workflow`) e eventual publicação na Vercel com variáveis de ambiente.
