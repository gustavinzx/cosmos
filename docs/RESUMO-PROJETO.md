# Cosmos — Resumo Técnico e Diagnóstico Honesto do Projeto

> **Data da auditoria:** 18/12/2026 · **Branch:** `design/4.0-nave` · **Commit de referência:** `ea5cac0` · **Capturas:** `docs/screens/` (60 PNGs: 30 desktop `1440×900` + 30 mobile `390×844`).
> **Status dos checks:** `check:tokens` (0 violações), `check:assets` (4/4), `lint` (0 erros/warnings), `typecheck` (0 erros), `npm test` (79/79 em 20 suítes), `next build` (92/92 rotas OK).

Este documento foi escrito para handoff técnico real: documenta exatamente o que existe no código hoje, sem maquiar problemas, código legado ou divergências de design.

---

## 1. Stack, Versões e Scripts

| Camada      | Pacote (`package.json`)                                                                                                                                              | Papel                                    |
| :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------- |
| Framework   | `next` `16.5.1` (Turbopack, App Router, Cache Components)                                                                                                            | Rotas SSR/SSG/PPR e APIs                 |
| Runtime     | `react` / `react-dom` `19.3.1`                                                                                                                                       | Interface e árvore R3F                   |
| 3D / WebGL  | `three` `^0.187.0`, `@react-three/fiber` `^9.8.2`, `@react-three/drei` `^10.7.9`                                                                                     | Motor WebGL, GLB e shaders               |
| Backend     | `@supabase/supabase-js` `2.120.0`, `@supabase/ssr` `0.12.7`                                                                                                          | Auth, ranking Quiz e cache APOD          |
| Animação    | `motion` `^15.0.1`, `gsap` `^3.15.1`, `lenis` `^1.3.30`                                                                                                              | Transições UI e scroll suave             |
| Estilo / DX | `tailwindcss` `4.3.3`, `lucide-react` `^1.89.0`, `clsx` `^2.1.1`, `tailwind-merge` `^3.7.3`, `zod` `^4.6.7`, `typescript` `^5`, `eslint` `^10`, `prettier` `^3.10.2` | Tokens v5, ícones, validação e qualidade |

**Scripts em `package.json`:**

- `dev`: `next dev` | `build`: `node --test "lib/assets/manifest.test.ts" && next build` | `start`: `next start`
- `lint`: `eslint` | `typecheck`: `tsc --noEmit` | `format` / `format:check`: Prettier
- `check:tokens`: `node scripts/check-design-tokens.ts` (bloqueia `#hex` hardcoded e fontes fora dos tokens fora de `*Scene.tsx`)
- `check:assets`: `node --test "lib/assets/manifest.test.ts"` (valida licenças e peso máximo dos `.glb`)
- `assets:optimize`: `node scripts/otimizar-modelos.mjs` | `clean`: apaga `.next` e `.next-dev` | `test`: `node --test "lib/**/*.test.ts"`

---

## 2. Mapa de Rotas

### Páginas (`app/**/page.tsx`) — 17 rotas

| Rota                        | O que mostra                                                                                          | Componente / Cena 3D                                                                                                   | Capturas                                                  |
| :-------------------------- | :---------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| `/`                         | Nave-Observatório 3D jogável (tela cheia)                                                             | `CosmosGameHub` + `CosmosGameScene` (`SpaceObservatoryWorldScene`)                                                     | `rota-home-*.png`, `ponte-*.png`                          |
| `/sistema-solar`            | Universo 3D voável (Sistema Solar, Exoplanetas, Galáxias) + pouso                                     | `CosmosGameHub (solar)` + `CosmosGameScene` + `PlanetSurfaceScene`                                                     | `rota-sistema-solar-*.png`, `rota-superficie-marte-*.png` |
| `/hoje`                     | APOD (ou fallback NASA Library), ISS, Lançamentos, Asteroides NeoWs + SVG, Clima Solar (DONKI + NOAA) | `ApodSection`, `IssLiveSection`, `UpcomingLaunchesSection`, `AsteroidsSection`, `SpaceWeatherSection`, `LiveSunCanvas` | `rota-hoje-*.png`                                         |
| `/universo`                 | Enciclopédia filtrável (46 objetos)                                                                   | `UniverseCatalog`                                                                                                      | `rota-universo-*.png`                                     |
| `/universo/[slug]`          | Ficha de planeta/lua/estrela/anão/missão + mini-quiz                                                  | `app/universo/[slug]/page.tsx` + `QuickObjectQuiz`                                                                     | `rota-universo-terra-*.png`                               |
| `/universo/orrery`          | Simulador orbital em **data real (1800–2050)** e escala log/real                                      | `OrreryExplorer` + `OrreryScene`                                                                                       | `rota-orrery-*.png`                                       |
| `/universo/missoes`         | Visualizador 3D de sondas e telescópios NASA                                                          | `MissionsExplorer` + `MissionModelViewer`                                                                              | `rota-missoes-*.png`                                      |
| `/universo/vizinhanca`      | Mapa estelar 3D com coordenadas reais ICRS                                                            | `StarNeighborhoodExplorer` + `StarNeighborhoodScene`                                                                   | `rota-vizinhanca-*.png`                                   |
| `/universo/galaxias`        | Catálogo das 12 galáxias verificadas                                                                  | `GalaxiesCatalog`                                                                                                      | `rota-galaxias-*.png`                                     |
| `/universo/galaxias/[slug]` | Ficha individual de galáxia com fotos e fatos                                                         | `app/universo/galaxias/[slug]/page.tsx`                                                                                | `rota-galaxia-via-lactea-*.png`                           |
| `/exoplanetas`              | Catálogo filtrado da API TAP NASA (~5.896 mundos)                                                     | `ExoplanetsCatalog`                                                                                                    | `rota-exoplanetas-*.png`                                  |
| `/exoplanetas/[slug]`       | Ficha de exoplaneta 3D procedural, sistema, escala vs Terra e conceito artístico                      | `ExoplanetViewport` + `ProceduralExoplanetScene` + `ExoplanetArtistConcept`                                            | `rota-exoplaneta-trappist-1-e-*.png`                      |
| `/quiz`                     | Habitabilidade 3D (10 rodadas, server-side) + Conhecimento (265 perguntas) + Ranking                  | `HabitabilityQuiz`, `KnowledgeQuizHub`, `QuizAuthPanel`, `QuizLeaderboard`                                             | `rota-quiz-*.png`                                         |
| `/cultura`                  | 8 teorias, 7 filmes, 8 livros, 5 enigmas e notícias ao vivo                                           | `CosmicCultureHub`                                                                                                     | `rota-cultura-*.png`                                      |
| `/explorar`                 | Hub 3D legado: Sistema Solar, Camadas da Terra, 11 Constelações e Astronauta                          | `CosmosExplorerHub` + `CosmosExplorerScene`                                                                            | `rota-explorar-*.png`                                     |
| `/sobre`                    | Metodologia científica, status das APIs e créditos                                                    | `app/sobre/page.tsx`                                                                                                   | `rota-sobre-*.png`                                        |
| `/design`                   | Vitrine de tokens (**HTTP 404 em produção** por guarda `NODE_ENV`)                                    | `DesignShowcase`                                                                                                       | `rota-design-*.png`                                       |

### API Routes (`app/api/**/route.ts`) — 13 endpoints

`/api/apod`, `/api/asteroids`, `/api/space-weather`, `/api/exoplanets`, `/api/iss`, `/api/launches`, `/api/space-news`, `/api/auth/signout`, `/api/quiz/round`, `/api/quiz/submit`, `/api/quiz/knowledge`, `/api/quiz/leaderboard`, `/api/quiz/profile`.

---

## 3. A Nave-Observatório 3D

Implementada em `components/game/CosmosGameHub.tsx`, `CosmosGameScene.tsx`, `SpaceObservatoryWorldScene.tsx`, `SpaceExteriorAndExhibitsScene.tsx` e `lib/game/world-layout.ts`.

### Arquitetura e salas (Planta em Cruz `+`)

1. **Praça Central · Ponte (`ponte-*.png`):** raio caminhável `10.6`, mesa holográfica central com sonda `nasa-voyager.glb`, cadeira do capitão, 4 bancos, cúpula panorâmica e 4 portas automáticas deslizantes.
2. **Ala Norte · Portal de Dobra (`z: -8 a -25.2`):** Portal giratório que dispara a transição de dobra para `/sistema-solar` ao atravessar (`dist < 1.65`) + Telescópio Infravermelho com escotilha motorizada no teto que abre em 3D.
3. **Ala Leste · Lab Terra & Hoje (`x: 8 a 28.8`):** estações **Hoje no Espaço** (`nasa-bennu.glb`, `nave-hoje-*.png`), **Enciclopédia do Universo** (`nasa-juno.glb`, `nave-universo-*.png`) e **Orrery** (`nasa-cassini.glb`, `nave-orrery-*.png`).
4. **Ala Oeste · Hangar NASA 3D (`x: -8 a -28.8`):** estações **Hangar Missões 3D** (`nasa-jwst.glb`, `nasa-iss.glb`, `nasa-saturn-v.glb`, `nasa-apollo-lm.glb`, `nave-missoes-*.png`), **Vizinhança Estelar** (`nasa-hubble.glb`, `nave-vizinhanca-*.png`) e **Galáxias** (`nasa-supernova.glb`, `nave-galaxias-*.png`).
5. **Ala Sul · Exoplanetas & Quiz (`z: 8 a 27.2`):** estações **Exoplanetas** (`nasa-tess.glb`, `nave-exoplanetas-*.png`), **Arena Quiz 3D** (mascote astronauta que comemora acertos, `nave-quiz-*.png`) e **Diário de Bordo / Sobre** (`nasa-astronaut.glb`, `nave-sobre-*.png`).

### Movimentação e Interações

- **Controles:** `WASD`/setas movem o astronauta (`PlayableAstronautScene`), `Shift` corre (`7.4` → `12.2 u/s`), `Espaço` pula e aciona Jetpack (gravidade leve `12.4`, ou `4.8` em Zero-G com tecla `G`), arrastar mouse orbita a câmera, scroll aproxima/afasta, `V` alterna câmera (3ª pessoa / 1ª pessoa / aérea), `E` interage, `M` liga/desliga som, `Esc` fecha painéis. No celular: joystick analógico virtual + botão Jetpack.
- **Colisões:** limites geométricos da planta em cruz (`clampObservatoryPosition`) + 5 obstáculos circulares (`OBSERVATORY_OBSTACLES`) na Praça Central. Não há colisão nas mesas das alas.
- **O que dá para clicar / ativar:**
  - **10 estações:** abrem o painel lateral `NaveStationTerminal` com dados ao vivo da NASA/Supabase e botão para a rota completa.
  - **12 experimentos interativos (`OBSERVATORY_TOYS`):** Alavanca Zero-G, Mini-Foguete de bancada, Balança de Gravidade (6 mundos), Estufa Veggie ISS, Telescópio com teto que abre, Sirene de Alerta Solar, Globo cortado da Terra, Chuva de Meteoros, Scanner de Rocha Lunar Apollo, Disco de Ouro da Voyager, Simulador de Buraco Negro e Sintetizador de Sons Cósmicos — cada um dispara animação 3D + som + card científico com fonte.
  - **10 Estrelas Douradas colecionáveis** (8 na nave, 2 no espaço) persistidas em `localStorage`.
  - **Visitante Zorg (Easter Egg alienígena 3D):** pousa na Praça Central com mini disco voador após 16s (ou via botão na Academia) com 3 enigmas (`+150 XP`).
  - **Consoles sobrepostos dentro da nave:** **Academia & Kahoot** (`nave-academia-*.png`), **Cultura & Enigmas** (`CosmicCultureHub`), **Mapa & Teleporte** (`nave-mapa-*.png`) e **Tour 3D guiado pelo Comandante Astro** (`CosmosWelcomeIntro`).
- **Assets 3D usados:** 17 modelos `.glb` oficiais da **NASA Science 3D Resources (Domínio Público)** em `public/models/` + 11 texturas **Solar System Scope (CC BY 4.0)** em `public/textures/`. Os `.glb` das alas são montados dinamicamente apenas na ala onde o jogador está (wing culling) para economizar GPU.

---

## 4. Sistema Solar (Estado Atual)

Hoje existem **3 cenas 3D distintas do Sistema Solar** no projeto:

1. **Cúpula / Universo 3D principal (`/sistema-solar` — `CosmosGameScene.tsx`):**
   - **Escala:** puramente **ilustrativa e comprimida** (`CUPOLA_BODIES` em `lib/nave/ship-graph.ts`), não está em escala real. Reúne 19 destinos voáveis divididos em 3 setores: Sistema Solar (Sol + 8 planetas + Lua + cinturão de asteroides), Exoplanetas (5 mundos em `DeepUniverseSectorsScene.tsx`) e Outras Galáxias (5 destinos).
   - **Órbitas:** circulares planas (`orbitAnglesRef` avança continuamente e pausa ao focar um planeta).
   - **Controles:** dois modos (`F` alterna): **Pilotar Foguete** (Space Shuttle NASA voando livremente com `WASD`, `Espaço`/`C` sobe/desce, `Shift` acelera, `P` pousa na superfície, piloto automático por clique) e **Visão Geral da Cúpula**. Ao clicar num corpo, a câmera aproxima e **arrastar orbita a câmera 360° ao redor do planeta** (scroll faz zoom). Pousar abre `PlanetSurfaceScene.tsx` com gravidade proporcional ao planeta, rover/lander NASA e 3 cristais coletáveis + desafio local.
   - **Onde está o "boost / acelerar" (para remover depois):**
     - `components/game/CosmosGameScene.tsx`: array `SPACE_BOOST_RINGS` (5 anéis dourados flutuando no espaço, **linhas 160–172**), timer `rocketBoostUntilRef` (**linha 404**), multiplicador de velocidade por anel/Shift (`ringBoostActive`, **linhas 1031–1048**), detecção de colisão com os anéis (**linhas 1165–1177**) e renderização `<torusGeometry>` dos anéis (**linha 1885**).
     - `components/game/CosmosGameHub.tsx`: callback `onSpeedRingBoost` com toast `"TURBO ESPACIAL!"`.
     - `lib/game/sound-fx.ts`: método `playSpeedRingBoost()`.
2. **Orrery Científico (`/universo/orrery` — `OrreryScene.tsx` + `lib/solar/ephemeris.ts`):**
   - Usa efemérides keplerianas aproximadas do **NASA/JPL (Tabela 1, validade 1800–2050)** com seletor de data real, velocidade temporal e alternância entre escala visual/logarítmica e **escala proporcional real de distâncias**.
3. **Explorador 3D Clássico (`/explorar` — `CosmosExplorerScene.tsx`):**
   - Cena legada anterior à Nave 4.0 com abas: Sistema Solar ilustrativo, Camadas da Terra (corte com shader), Constelações (11 constelações) e Astronauta 3D.

---

## 5. Conteúdo, Fontes de Dados e Quizzes

- **Base de conhecimento verificada (`lib/universe/`):** **46 objetos** e **226 fatos**, todos validados por Zod no boot (`validateUniverseCatalog`, exigindo fonte HTTPS e crédito de mídia):
  - 1 estrela (Sol), 8 planetas, 10 luas principais, 5 planetas anões, 3 regiões de pequenos corpos, 12 galáxias, 7 missões espaciais.
- **Cultura Cósmica (`lib/culture/cosmic-library.ts`):** 8 teorias científicas/astrobiológicas, 7 filmes, 8 livros e 5 enigmas alienígenas (ainda sem seção dedicada de "Mitos vs Realidade / Fakes desmascarados").
- **APIs Externas integradas:**
  - **NASA Open APIs:** `APOD` (com cache stale-if-error no Supabase + fallback automático para **NASA Image and Video Library**), `NeoWs` (asteroides próximos deduplicados) e `DONKI` (CMEs e erupções solares).
  - **NOAA SWPC (GOES):** fallback automático de erupções em raios X quando o endpoint `/DONKI/FLR` da NASA retorna 404.
  - **NASA Exoplanet Archive (Caltech/IPAC TAP):** catálogo de exoplanetas confirmados + **29 conceitos artísticos** verificados (`lib/exoplanets/artist-concepts.ts`).
  - **Where the ISS at?** (posição orbital ao vivo), **The Space Devs — Launch Library 2** (próximos lançamentos) e **Spaceflight News API** (notícias em `/api/space-news`).
- **Quizzes existentes (4 sistemas separados):**
  1. **Quiz de Habitabilidade 3D (`/quiz`):** 10 rodadas geradas dinamicamente do catálogo NASA de exoplanetas, critério didático (`lib/exoplanets/habitability.ts`), pontuação **recalculada no servidor** (`/api/quiz/submit`) com persistência no Supabase.
  2. **Quiz de Conhecimento (`/quiz`):** **265 perguntas** geradas deterministicamente da base `lib/universe/` (`lib/quiz/generator.ts`: 188 Sistema Solar + 77 Galáxias; 205 múltipla escolha, 46 V/F, 6 comparação métrica, 5 ordem de proximidade, 3 morfologia galáctica).
  3. **Academia Cosmos & Kahoot (dentro da nave):** **4 trilhas × 4 perguntas = 16 perguntas** (Espaço, Geografia, Filosofia, Astrobiologia) + **3 enigmas do Zorg** + desafios de campo por planeta + sala estilo Kahoot com código determinístico local (pass-and-play / solo com timer de 15s, **ainda sem multiplayer real via WebSocket/Supabase Realtime**).
  4. **Mini-quiz por objeto (`QuickObjectQuiz`)** nas fichas `/universo/[slug]` e **5 Enigmas** em `/cultura`.

---

## 6. Supabase (Banco, RLS e Autenticação)

Migrations em `supabase/migrations/001_quiz_schema.sql` e `002_apod_cache.sql`:

- **Tabelas em `public` (todas com RLS habilitado):**
  1. `public.profiles` (`id`, `nickname` único 2–24 chars, `criado_em`): usuário autenticado só lê/insere/atualiza o próprio registro (`(select auth.uid()) = id`).
  2. `public.quiz_attempts` (`id`, `user_id`, `modo`, `pontos <= 2500`, `acertos`, `total`, `melhor_sequencia_rodada`, `criado_em`): apenas `SELECT`/`INSERT` do próprio usuário.
  3. `public.user_progress` (`user_id`, `nivel` ∈ `Iniciante|Explorador|Astrônomo`, `pontos_totais`, `melhor_sequencia`, `rodadas_concluidas`, `atualizado_em`): `SELECT`/`INSERT`/`UPDATE` apenas do próprio usuário.
  4. `public.apod_cache` (linha única `id = 'latest'`): `SELECT` público (`anon`/`authenticated`); escrita restrita à RPC `SECURITY DEFINER` `public.upsert_apod_cache(...)` que valida domínios oficiais NASA/YouTube/Vimeo.
- **Ranking e Trigger:** `private.handle_new_user()` cria automaticamente `profiles` (apelido `explorador_<hash>` sem expor e-mail) e `user_progress` ao criar conta em `auth.users`. O ranking público é servido somente via `public.get_quiz_leaderboard(limit_count)` (`SECURITY DEFINER`), retornando apenas posição, apelido, nível e pontos.
- **Autenticação:** Supabase Auth (`@supabase/ssr`, callback em `/auth/callback` e signout em `/api/auth/signout`).
- **O que NÃO vai para o Supabase hoje:** progresso da **Academia Cosmos (XP, streak, planetas conquistados, missões do Zorg)**, **estrelas coletadas** (`cosmos:stars-v5`), **enigmas de cultura** e **salas Kahoot** ficam apenas em `localStorage` / memória local do cliente.

---

## 7. Design System e Divergências com `DESIGN.md`

- **Sistema vigente (`DESIGN.md` v5 — "HQ Espacial / Estúdio Ilustrado"):**
  - **Fontes (`app/layout.tsx` via `next/font/google`):** `Fredoka` (display), `Nunito` (UI/corpo) e `Space Mono` (dados/HUD).
  - **Paleta (`app/globals.css` e `lib/design/tokens.ts`):** índigo crepúsculo `#121033`, nanquim `#09071A`, superfície `#1E1B4B`, elevado `#2A2663`, texto creme `#FFFDF5`, ouro solar `#FFB830`, coral ignição `#FF7A4D`, ciano `#7DD3FC`, sucesso `#4ADE80`.
  - **Componentes base (`components/ui/`):** `Badge`, `Button`, `Card`, `Container`, `CosmosLogo`, `DataTable`, `DesignShowcase`, `Field`, `SectionTitle`, `Skeleton`, `Tabs`.
- **Onde o código diverge do `DESIGN.md`:**
  1. `docs/CREDITOS.md` e `app/design/page.tsx` ainda referenciam as fontes da era v4 (`Unbounded`, `DM Sans`, `JetBrains Mono`) e `app/design/page.tsx` ainda carrega `Sora`, `Inter` e `IBM Plex Mono` extras.
  2. Páginas clássicas como `/hoje`, `/exoplanetas` e `/explorar` misturam herança editorial sóbria (Etapa 3.1) com botões/bordas cartoon HQ (Etapa 5.0), gerando duas personalidades visuais no mesmo site.
  3. A estética cartoon `Fredoka` + bordas pretas grossas (`cosmos-toon-panel`) contrasta fortemente com modelos fotorrealistas/técnicos da NASA e com as referências cinematográficas iniciais de observatório espacial.

---

## 8. Efeitos, Animações, Shaders e Áudio

- **Astronauta jogável (`PlayableAstronautScene.tsx`):** personagem estilizado com PBR acetinado, caminhada procedural, pulo/jetpack com chama reativa, flutuação em Zero-G e animação de celebração.
- **Foguete (`CosmosGameScene.tsx`):** modelo oficial `nasa-space-shuttle.glb` com inclinação (bank/pitch), jato de propulsão, piloto automático e anéis de turbo.
- **Shaders GLSL autorais (`lib/shaders/`):** `sunShader.ts` (granulação solar + corona reativa a CMEs), `earthShader.ts` (Terra dia/noite com luzes urbanas e espalhamento atmosférico), `planetLayerShader.ts` (corte de camadas) e exoplanetas procedurais (`ProceduralExoplanetScene.tsx`).
- **Retícula e Transições:** `ObservationReticle.tsx` (colchetes "lock-on" em rotas clássicas com 0% CPU em repouso), `PageTransition.tsx` (Motion) e `TravelProvider.tsx` (overlay de viagem de foguete/astronauta legado que ainda envolve todo o app em `app/layout.tsx`).
- **Áudio (`lib/game/sound-fx.ts`):** sintetizador 100% Web Audio API (zero MP3): trilha ambiente espacial procedural (acordes + sinos) e 15 efeitos arcade (pulo, jetpack, estrela, dobra, pouso, decolagem, voz do Astro, alerta solar, Disco de Ouro). Começa mutado por padrão até o clique do usuário.

---

## 9. Desempenho

- **FPS medido ao vivo em `http://localhost:3025` (1440×900, build de produção):**
  - Nave 3D / Praça Central / Hangar / Academia: **141–144 FPS** (Chrome e navegador do Antigravity).
  - `/sistema-solar` (órbita 360° em Marte): **109–134 FPS**.
  - Superfície de Marte (3 cristais + Rover + Viking + Ingenuity + Apollo LM): **143 FPS**.
  - **Brave:** cai para **~2 FPS** quando aceleração gráfica está desligada (SwiftShader/CPU) ou Shields bloqueia WebGL.
- **Peso de bundle e assets:**
  - Chunks JS totais gerados em `.next/static/chunks`: **~3,45 MB** somados entre todas as rotas (maior chunk: `887 KB` — Three.js/R3F carregado via `dynamic(..., { ssr: false })` sob demanda nas rotas 3D).
  - Modelos `.glb` locais (`public/models/`, 17 arquivos): **~13,7 MB** no disco (carregados sob demanda por ala; maior modelo: `nasa-ingenuity.glb`, 1.972 KB). Texturas (`public/textures/`, 11 arquivos): **~1,5 MB** no total.
- **Lighthouse:** não foi executada auditoria formal de Lighthouse neste ciclo (pendente para a etapa de deploy).
- **Modo Leve (`liteMode` + `lib/game/performance-profile.ts`):** ativável manualmente ou automaticamente quando FPS < 28 ou software WebGL é detectado. Reduz `dpr` (`[0.75, 0.85]`), quantidade de estrelas (`1100 → 450`), segmentos das esferas (`36 → 22`), desativa `<Environment>`, nuvens, anéis extras, modelos `.glb` das alas e helicóptero Ingenuity.

---

## 10. Acessibilidade e Modo Simples

- **O que já existe:**
  - Contraste AA/AAA validado por teste automatizado (`lib/design/tokens.test.ts`).
  - Link "Pular para o conteúdo principal", foco visível, `prefers-reduced-motion` respeitado (pausa deriva, partículas, dobra e animações 3D), `aria-label` nos canvases e diálogos (`role="dialog"`, `aria-modal`, tecla `Esc`).
  - **Botão "Páginas" (Modo Simples)** sempre acessível no topo da Nave + fallback automático em HTML puro caso WebGL falhe.
- **O que ainda falta:**
  - Focus trap completo (prender Tab dentro dos modais da Nave, Academia e Cultura) e retorno automático de foco ao botão disparador ao fechar.
  - Alternativa 100% por teclado para os 12 experimentos 3D sem precisar caminhar até cada coordenada (hoje existe teleporte pelo Mapa, mas o próprio Mapa mistura mouse e teclado).
  - Descrições `aria-live` para toasts, coleta de amostras e cronômetro do Kahoot.

---

## 11. Dívidas Técnicas e Problemas Conhecidos (Top 15)

1. **Nave "sem parede" e salas abertas para o vazio:** em `SpaceObservatoryWorldScene.tsx`, as alas usam muretas baixas (`~1,4 u`) sem paredes completas/janelas emolduradas, deixando espaços vazios e sensação de cenário inacabado (visível em `nave-missoes-desktop.png` e `ponte-desktop.png`).
2. **Placa "Ponte Central" espelhada vista de trás (`lartneC etnoP`):** planos de placa de estação usam um único mesh `DoubleSide`, invertendo o texto quando vistos pelo verso (confirmado no print do usuário).
3. **Objetos primitivos genéricos no meio da Nave:** cubos coloridos soltos, cilindros e icosaedros verdes na estufa destoem muito dos modelos reais da NASA.
4. **3 implementações separadas do Sistema Solar:** `/sistema-solar` (`CosmosGameScene`), `/universo/orrery` (`OrreryScene`) e `/explorar` (`CosmosExplorerScene`) duplicam lógica, texturas e UX em vez de unificar uma experiência principal com alternância de escala real/ilustrativa.
5. **Escala real ausente na navegação principal (`/sistema-solar`):** o voo principal ainda usa distâncias comprimidas e os **5 anéis dourados de boost (`SPACE_BOOST_RINGS`)** que o usuário já pediu para remover.
6. **Não existe "explorar o espaço inteiro de dentro da nave" nem multiplayer real:** hoje o jogador sai da nave por um portal de dobra para pilotar um ônibus espacial fora dela; a sala estilo Kahoot é local/determinística (sem sincronização em tempo real entre dispositivos via Supabase Realtime).
7. **Padrões com "cara de IA" no visual e nos textos:** excesso de badges/tags em pílula empilhados, textos de UI com exclamações promocionais repetitivas (`"Salto de dobra ativado!"`, `"Conquiste o planeta!"`), cartões simétricos genéricos na Academia/Cultura e contraste visual entre fonte cartoon `Fredoka` e páginas científicas sérias.
8. **Conflitos de HUD no celular (`390×844`):** comprovados nos prints em `docs/screens/`: prompt `[E]` colide com o joystick virtual (`ponte-mobile.png`), barra superior em `/sistema-solar` quebra em 3 linhas e encosta nas abas de setor (`rota-sistema-solar-mobile.png`), card de missão em Marte cobre o topo da tela (`rota-superficie-marte-mobile.png`) e a 4ª aba de `/explorar` (`Astronauta 3D`) é cortada horizontalmente (`rota-explorar-mobile.png`).
9. **Quebra do cabeçalho em 2 linhas no desktop (`1440px`):** na nave (`ponte-desktop.png`), o acúmulo de botões (`3ª Pessoa`, `Zero-G`, `Som`, `Mapa`, `Tour 3D`, `Academia & Kahoot`, `Cultura & Enigmas`, `Leve`, `Páginas`) força duas fileiras no topo.
10. **Código legado morto ocupando o repositório:** `components/home/AtmosphericAscentHero.tsx`, `AtmosphericAscentScene.tsx`, `components/nave/NaveVerticalSliceExperience.tsx`, `NaveVerticalSliceScene.tsx`, `NaveOpeningOverlay.tsx`, além de constantes de corredor linear obsoletas em `lib/nave/ship-graph.ts`.
11. **Componentes monolíticos gigantes:** `CosmosGameHub.tsx` (~3.040 linhas) e `CosmosGameScene.tsx` (~1.985 linhas) concentram jogo, HUD, 4 modais, física, áudio e 3 mundos 3D, dificultando manutenção por outra pessoa.
12. **Colisões incompletas na Nave:** apenas 5 obstáculos da Praça Central têm colisão física; o astronauta atravessa pedestais, mesas e modelos das 4 alas.
13. **Progresso fragmentado (Supabase vs `localStorage`):** Quiz `/quiz` salva no Supabase, mas Academia, Streak, XP, Estrelas e Planetas Conquistados somem ao trocar de navegador/dispositivo.
14. **Desalinhamento vertical de filtros em `/exoplanetas` e documentação desatualizada:** selects de filtro (`Temperatura`, `Distância`, `Ano`) têm alinhamento alto em `rota-exoplanetas-mobile.png`; `docs/CREDITOS.md` e `/design` ainda listam fontes da v4.
15. **Sem seção de "Fatos vs Mitos/Fakes Espaciais" nem validação real de Brave/Safari:** o projeto já tem teorias/filmes, mas ainda não desmascara mitos/fakes com base científica, e o fallback no Brave depende de o usuário ativar aceleração de hardware.

---

## 12. Créditos e Licenças de Todos os Assets

- **17 Modelos 3D locais (`public/models/*.glb`) + 7 modelos remotos sob demanda (`lib/assets/manifest.ts`):** `nasa-astronaut`, `nasa-iss`, `nasa-saturn-v`, `nasa-jwst`, `nasa-hubble`, `nasa-voyager`, `nasa-tess`, `nasa-bennu`, `nasa-cassini`, `nasa-juno`, `nasa-apollo-lm`, `nasa-supernova`, `nasa-eva-suit`, `nasa-space-shuttle`, `nasa-mars-rover`, `nasa-ingenuity`, `nasa-viking-lander`, mais Parker Solar Probe, Galileo, Pioneer 10, Spitzer e Chandra — **Fonte:** NASA Science 3D Resources / GitHub oficial `nasa/NASA-3D-Resources` · **Licença:** **NASA Public Domain** (_NASA Media Usage Guidelines_, sem uso de insígnia como marca).
- **8 Modelos Sketchfab pré-auditados (`SKETCHFAB_APPROVED_CANDIDATES` em `lib/assets/manifest.ts`, ainda NÃO baixados):** Sol, Mercúrio, Júpiter, Saturno, Urano, Netuno, Lua (**CC BY 4.0** — SebastianSosnowski, Mieke Roth, Akshat) e Marte (**CC0** — Thomas Flynn).
- **11 Texturas planetárias (`public/textures/`):** `sun.jpg`, `mercury.jpg`, `venus.jpg`, `earth.jpg`, `earth_clouds.jpg`, `mars.jpg`, `jupiter.jpg`, `saturn.jpg`, `saturn_ring_alpha.png`, `uranus.jpg`, `neptune.jpg` — **Fonte:** Solar System Scope (INOVE, base NASA) · **Licença:** **CC BY 4.0**.
- **29 Conceitos Artísticos de Exoplanetas (`lib/exoplanets/artist-concepts.ts`):** imagens `PIA*` verificadas na NASA Image and Video Library — **Crédito:** NASA/JPL-Caltech/Ames/STScI · **Licença:** NASA Public Domain (atribuição exibida por imagem).
- **APIs de Dados Públicos:** NASA Open APIs (`APOD`, `NeoWs`, `DONKI`), NASA Image Library, NASA Exoplanet Archive (Caltech/IPAC), NASA/JPL SSD, NOAA SWPC (GOES), Where the ISS at?, The Space Devs (Launch Library 2), Spaceflight News API.
- **Tipografia, Ícones, Shaders e Áudio:** `Fredoka`, `Nunito`, `Space Mono` (**SIL OFL 1.1**, Google Fonts via `next/font`); `lucide-react` (**ISC**); shaders GLSL (`lib/shaders/`), texturas procedurais Canvas 2D (`lib/nave/ship-materials.ts`) e motor de áudio Web Audio (`lib/game/sound-fx.ts`) escritos do zero para o Cosmos.
