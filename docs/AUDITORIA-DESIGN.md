# Auditoria de Design — Cosmos (Histórico H0 → Pré-Estágio N0 "Nave")

> Este arquivo preserva o levantamento original do Estágio H0 e registra no topo a **Auditoria Pré-Estágio N0** antes da transição gradual para o **Design 4.0 ("Nave")**.

---

## 0. Auditoria Pré-Estágio N0 — Design 4.0 "Nave" (2026-12-14)

Medição automática executada sobre `app/` e `components/` no branch `design/4.0-nave` antes de iniciar o corte vertical (N1):

| Métrica                                                                                 | Contagem Atual (Pré-N0)  | Status no Estágio N0                                                                                          | Meta N1–N6 ("Nave")                                                                          |
| :-------------------------------------------------------------------------------------- | :----------------------: | :------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------- |
| **Arquivos de UI (`app/` + `components/`)**                                             |      `101` arquivos      | Base unificada sob tokens                                                                                     | Arquitetura orientada a estações em canvas único                                             |
| **Hexadecimais hardcoded em UI**                                                        | **`0`** (`check:tokens`) | **Aprovado** (`115` apenas em `*Scene.tsx` WebGL 3D)                                                          | Manter **`0`** em HTML/CSS                                                                   |
| **Fontes fora dos tokens (`Playfair`/`Georgia`/`font-serif`)**                          | **`0`** (`check:tokens`) | **Aprovado** — migrado para `Unbounded` + `DM Sans` + `JetBrains Mono`                                        | `0` em todo o projeto                                                                        |
| **Ocorrências legadas de `bg-cosmos-cta` / `cosmos-btn-glow` / `cosmos-text-gradient`** |     `40` ocorrências     | Neutralizadas no CSS global (sem gradiente/glow; texto `#0B0A1F` sobre `#FF7A4D`) até refatoração por estação | Migrar para classes limpas sem glow nem `ctaBlue` até N5                                     |
| **Ocorrências de `rounded-full` em UI**                                                 |    `102` ocorrências     | Mantido intacto nas rotas existentes durante N0 (sem mexer em páginas)                                        | Reduzir pílulas decorativas nos novos terminais (`control: 10px`, `panel: 12px`, `tag: 4px`) |
| **Classes com medidas arbitrárias `-[...]`**                                            |    `289` ocorrências     | Mapeadas em layouts/overlays                                                                                  | Consolidar nos tokens de espaçamento e painel                                                |

---

# Auditoria de Design Original — Cosmos (Estágio H0)

> Levantamento completo do repositório antes da transição para o **Design 3.0 ("Embarque")**. Nenhuma aparência de página foi alterada neste estágio.

---

## 1. Resumo Executivo

- **Arquivos de UI auditados (`app/` + `components/`):** 96 arquivos `.ts`, `.tsx` e `.css`
- **Linhas com cores hexadecimais hardcoded fora dos tokens:** **248 ocorrências** em **34 arquivos**
- **Linhas com `rgb()`/`rgba()` hardcoded:** **38 ocorrências** em **12 arquivos**
- **Sombras arbitrárias / glows coloridos ou brancos (`shadow-[...]`):** **14 ocorrências** em **10 arquivos**
- **Uso de `rounded-full` (pílulas em botões, abas, filtros e badges):** **62 ocorrências** em **18 arquivos**
- **Espaçamentos e dimensões arbitrárias (`-[...]`):** **48 ocorrências** em **24 arquivos**
- **Arquivos / CSS sem uso (dead code):** **7 arquivos de componentes/lib** (incluindo toda a subárvore legada `components/solar/SolarSystemHero.tsx`) e **1 classe CSS órfã** (`.cosmos-heading-accent`)
- **Divergência crítica de documentação:** `DESIGN.md` e `README.md` descreviam a versão **3.1** (`#07090D`, `IBM Plex Sans/Mono`, `#E5953A`, sem glow, sem pílulas), enquanto o código misturava **três linguagens simultâneas** (Etapa 3.1 grafite/âmbar + Studio azul/glass + Editorial Playfair/ciano/botões brancos com brilho).

---

## 2. Valores Hardcoded Fora dos Tokens

### 2.1 Cores Hexadecimais Hardcoded (34 arquivos)

A coexistência de três paletas distintas no código é a principal causa da falta de harmonia:

1. **Resquícios da Etapa 3.1 (grafite `#07090D` + âmbar `#E5953A` / `#F2A23A` + cinza `#232A36` / `#9CA7B8`):**
   - `app/opengraph-image.tsx` (13 linhas: `#07090D`, `#EEF2F6`, `#232A36`, `#E5953A`, `#7F8B9E`)
   - `components/ui/DesignShowcase.tsx` (12 linhas: exibe swatches da Etapa 3.1 já obsoletos)
   - `components/ui/CosmosLogo.tsx` (3 linhas: `#EEF2F6`, `#F2A23A`)
   - `components/dashboard/AsteroidsDistanceChart.tsx` (6 linhas: `#232A36`, `#7F8B9E`, `#E5953A`, `#384254`, `#9CA7B8`, `#EEF2F6`)
   - `components/exoplanets/EarthScaleIndicator.tsx` (4 linhas: `#7BA5C9`, `#5CC98D`, `#E5953A`, `#7F8B9E`)
   - `components/exoplanets/ExoplanetFallbackSvg.tsx` (`#07090D`)
   - `components/exoplanets/ExoplanetSizeComparison.tsx` (9 linhas: `#232A36`, `#3A6FA3`, `#8CBDE8`, `#E5953A`, `#EEF2F6`, `#8E755B`, `#C9B297`)
   - `components/exoplanets/ExoplanetSystemPanel.tsx` (9 linhas: `#232A36`, `#E5953A`, `#263040`, `#EEF2F6`, `#9CA7B8`, `#07090D`)
   - `components/universe/GalaxyDistanceDiagram.tsx` (15 linhas: `#232A36`, `#6F7B8F`, `#1D2430`, `#E5953A`, `#07090D`, `#EEF2F6`)
   - `components/missions/MissionModelViewer.tsx` (10 linhas: `#E5953A`, `#07090D`, `#0A0D13`, `#EEF2F6`, `#C7D6EA`) e `components/missions/MissionsExplorer.tsx` (3 linhas: `#07090D`, `#0A0D13`)
   - `components/orrery/OrreryCanvas.tsx` (7 linhas) e `components/orrery/OrreryScene.tsx` (12 linhas)
   - `components/signature/LiveSunCanvas.tsx` (7 linhas: `#05070A`, `#E5953A`, `#F2A23A`)
   - `components/star-map/StarNeighborhoodScene.tsx` (3 linhas: `#2C384A`, `#E5953A`)
   - `components/travel/TravelLineArt.tsx` (14 linhas) e `components/travel/TravelProvider.tsx` (2 linhas: `#232A36`, `#E5953A`)
   - `components/solar/SolarSystemFallback.tsx` (8 linhas), `SolarSystemHero.tsx` (1 linha) e `SolarSystemScene.tsx` (6 linhas)

2. **Paleta Studio azul-marinho (`#050912` / `#080F1C` / `#0D1727`):**
   - `components/quiz/KnowledgeQuizHub.tsx:283` (`#050912`, `#080f1c`, `#0d1727`)
   - `app/sobre/page.tsx:160` (`#050912`)

3. **Paleta Editorial azul-meia-noite + branco luminoso + ciano (`#071020`, `#f0f7ff`, `#38D9F5`, `#050c19`, `#060e1d`, `#040914`):**
   - `app/globals.css` (30 linhas), `app/layout.tsx:70` (`#071020`)
   - `app/sobre/page.tsx:137` (`#071020`, `#f0f7ff`)
   - `components/ui/Button.tsx:13` (`#071020`, `#f0f7ff`)
   - `components/layout/Navbar.tsx:131,189,190` (`#071020`, `#eef6ff`)
   - `components/home/AtmosphericAscentHero.tsx` (8 linhas: `#38D9F5`, `#162E56`, `#040914`, `#071020`, `#f0f7ff`, `#050c19`, `#060e1d`, `#091427`, `#050b18`)
   - `components/explorer/CosmosExplorerHub.tsx:180,322` (`#071020`, `#f0f7ff`)
   - `components/exoplanets/ExoplanetsCatalog.tsx:126,149` (`#071020`)
   - `components/orrery/OrreryExplorer.tsx:208,472` (`#071020`, `#f0f7ff`, `#07090D`)
   - `components/universe/ScaleNavigation.tsx:65,73` (`#071020`)

4. **Cores de cena 3D (materiais e luzes Three.js):**
   - `components/explorer/CosmosExplorerScene.tsx` (24 linhas), `components/home/AtmosphericAscentScene.tsx` (13 linhas), `components/three/SpaceCharacters.tsx` (12 linhas).

### 2.2 Fontes Hardcoded e Divergentes

| Local                                                                                                                                                          | Uso atual                                                        | Divergência                                                                         |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| `app/layout.tsx:2,13,20,27`                                                                                                                                    | `Playfair_Display` + `Geist` + `JetBrains_Mono`                  | `DESIGN.md` anterior citava `IBM Plex Sans/Mono`; Design 3.0 proíbe serifa Playfair |
| `app/globals.css:72,83,91`                                                                                                                                     | `Georgia`, `"Times New Roman"`, `system-ui` inline               | Fallbacks fora de um arquivo único de tokens                                        |
| `components/solar/SolarSystemHero.tsx:347,382,409`                                                                                                             | `font-serif` em código morto                                     | Deve ser removido junto com o componente morto                                      |
| `app/opengraph-image.tsx:22`                                                                                                                                   | `fontFamily: "system-ui, ..."`                                   | Sem alinhamento com a fonte de display                                              |
| SVGs de gráficos (`AsteroidsDistanceChart`, `ExoplanetSizeComparison`, `ExoplanetSystemPanel`, `OrreryCanvas`, `SolarSystemFallback`, `GalaxyDistanceDiagram`) | `fontFamily="var(--font-mono), monospace"` repetido em 16 pontos | Deve referenciar o token central de fonte mono                                      |

### 2.3 Sombras e Glows Hardcoded (14 ocorrências em 10 arquivos)

Todas as ocorrências abaixo violam a regra do Design 3.0 ("sem glow, sem sombra colorida"):

- `components/ui/Button.tsx:13` — `shadow-[0_0_28px_rgba(255,255,255,0.28)]` / `hover:shadow-[0_0_38px_rgba(255,255,255,0.46)]`
- `components/layout/Navbar.tsx:189,190` — `shadow-[0_0_24px_rgba(56,217,245,0.45)]` e `shadow-[0_0_22px_rgba(255,255,255,0.22)]`
- `components/home/AtmosphericAscentHero.tsx:182,230` — `shadow-[-16px_-16px_60px_rgba(56,217,245,0.28)]` e `shadow-[0_0_28px_rgba(255,255,255,0.3)]`
- `components/explorer/CosmosExplorerHub.tsx:180,322,533,731` — glows brancos, ciano (`rgba(66,217,232,0.5)`) e azul (`rgba(115,191,255,0.65)`)
- `components/exoplanets/ExoplanetsCatalog.tsx:126,149` — `shadow-[0_0_18px_rgba(255,255,255,0.24)]`
- `components/universe/ScaleNavigation.tsx:65` — `shadow-[0_0_20px_rgba(255,255,255,0.28)]`
- `components/orrery/OrreryExplorer.tsx:208` — `shadow-[0_0_18px_rgba(255,255,255,0.26)]`
- `app/sobre/page.tsx:137` — `shadow-[0_0_26px_rgba(255,255,255,0.28)]`

### 2.4 Raios e Espaçamentos Fora da Escala

- **Raios:** `tailwind.config.ts` define `tag: 6px`, `control: 10px`, `card: 16px`, mas **62 usos de `rounded-full`** aparecem em botões, abas, filtros e badges decorativos em 18 arquivos (ex.: `Navbar`, `Button`, `ScaleNavigation`, `ExoplanetsCatalog`, `CosmosExplorerHub`, `KnowledgeQuizHub`, `OrreryExplorer`). No Design 3.0, os raios oficiais são `control: 10px` e `panel: 12px`, sem pílulas decorativas.
- **Espaçamentos / tamanhos arbitrários:** 48 linhas em 24 arquivos usam classes fora da escala 4/8 px (ex.: `h-[4.75rem]`, `max-w-[430px]`, `min-h-[calc(100dvh-5.25rem)]`, `w-[320px]`, `h-[245px]`, `bottom-[-1px]`).

---

## 3. Componentes Duplicados ou Quase Iguais

1. **Dois motores completos do Sistema Solar 3D:**
   - `components/solar/SolarSystemHero.tsx` + `SolarSystemCanvas.tsx` + `SolarSystemScene.tsx` + `PlanetDetailPanel.tsx` + `SolarSystemFallback.tsx` (legado da Etapa 4)
   - `components/explorer/CosmosExplorerHub.tsx` + `CosmosExplorerScene.tsx` (motor atual em `/explorar`)
   - _Ação futura (H1/H3):_ eliminar a subárvore legada `components/solar/SolarSystemHero*` e consolidar o Sistema Solar em um único motor unificado.
2. **Botões primários duplicados fora de `components/ui/Button.tsx`:**
   - `app/sobre/page.tsx:135-140`, `components/explorer/CosmosExplorerHub.tsx:319-325`, `components/orrery/OrreryExplorer.tsx:205-211` e `components/layout/Navbar.tsx:183-195` reimplementam estilização manual de botão primário em vez de usar `<Button>` / `<ButtonLink>`.
3. **Duas representações desconectadas do Astronauta:**
   - `components/three/SpaceCharacters.tsx` (modo "Astronauta 3D" dentro de `/explorar`) vs. `components/travel/AstronautGuide.tsx` + `TravelLineArt.tsx` (dica lateral em SVG 2D). No Estágio H2, o modo "Astronauta 3D" será removido e o personagem passará a ter papel unificado (abertura, guia recolhível e companheiro no quiz).
4. **Duas camadas simultâneas de campo de estrelas em páginas 3D:**
   - `components/layout/Starfield.tsx` (canvas 2D fixo global) + `<Stars />` do `@react-three/drei` renderizados ao mesmo tempo em `AtmosphericAscentScene`, `CosmosExplorerScene`, `OrreryScene` e `StarNeighborhoodScene`.
5. **Múltiplos padrões de abas/filtros:**
   - `CosmosExplorerHub.tsx`, `ScaleNavigation.tsx`, `ExoplanetsCatalog.tsx`, `KnowledgeQuizHub.tsx` e `AtmosphericAscentHero.tsx` implementam cada um sua própria barra de abas/filtros com marcação e estilos diferentes em vez de um componente base compartilhado (`Tabs` / `FilterBar`).

---

## 4. Arquivos, Exports e CSS Sem Uso (Dead Code)

| Item                                       | Tipo              | Motivo                                                                             |
| :----------------------------------------- | :---------------- | :--------------------------------------------------------------------------------- |
| `components/solar/SolarSystemHero.tsx`     | Componente        | Nunca importado por nenhuma rota (`app/page.tsx` usa `AtmosphericAscentHero`)      |
| `components/solar/SolarSystemCanvas.tsx`   | Componente        | Importado apenas por `SolarSystemHero.tsx` (subárvore morta)                       |
| `components/solar/SolarSystemScene.tsx`    | Componente        | Importado apenas por `SolarSystemCanvas.tsx` (subárvore morta)                     |
| `components/solar/SolarSystemFallback.tsx` | Componente        | Importado apenas por `SolarSystemHero.tsx` (subárvore morta)                       |
| `components/solar/PlanetDetailPanel.tsx`   | Componente        | Importado apenas por `SolarSystemHero.tsx` (subárvore morta)                       |
| `lib/exoplanets/appearance.ts`             | Módulo utilitário | Substituído por `lib/exoplanets/classify-planet.ts`; zero importações              |
| `LineRevealTitle` (`LiveTypography.tsx`)   | Export            | Importado apenas por `SolarSystemHero.tsx` (enquanto `RollingNumber` segue em uso) |
| `FocusImage` (`MicroInteractions.tsx`)     | Export            | Zero importações no projeto                                                        |
| `.cosmos-heading-accent` (`globals.css`)   | Classe CSS        | Zero usos em `app/` e `components/` após a remoção do gradiente em título          |

> _Nota:_ Nenhum arquivo morto foi apagado em H0 para respeitar o escopo estrito de auditoria; a limpeza será feita nos estágios H1–H3.

---

## 5. Mapa de `z-index` e Conflitos de Camadas

### Camadas Atuais Encontradas

| Camada / Componente                                   | `z-index` atual    | Tipo de posicionamento  |
| :---------------------------------------------------- | :----------------- | :---------------------- |
| `.cosmos-space-bg` (`Starfield.tsx` / `globals.css`)  | `0`                | `fixed inset-0`         |
| Palco WebGL da Home (`AtmosphericAscentHero.tsx:170`) | `z-0`              | `absolute inset-0`      |
| `<main>` (`app/layout.tsx:102`) e `Footer.tsx:51`     | `z-10`             | `relative`              |
| HUD sobre canvas (`CosmosExplorerHub.tsx:383`)        | `z-10`             | `absolute`              |
| Painéis laterais e barras (`CosmosExplorerHub.tsx`)   | `z-20`             | `relative` / flex child |
| `Navbar.tsx:129` (header fixo)                        | `z-50`             | `fixed inset-x-0 top-0` |
| `Navbar.tsx:229` (drawer mobile)                      | `z-50`             | `fixed inset-0`         |
| `PlanetDetailPanel.tsx:114` (modal legado)            | `z-50`             | `fixed`                 |
| Skip link focado (`app/layout.tsx:89`)                | `z-[60]`           | `fixed`                 |
| `ObservationReticle.tsx:125`                          | `z-[65]`           | `fixed`                 |
| `TravelProvider.tsx:225` (overlay de viagem)          | `z-[70]`           | `fixed inset-0`         |
| `<Html>` do `@react-three/drei` (sem `zIndexRange`)   | **Até `16777271`** | Portal 3D → DOM         |

### Conflitos Identificados

1. **Rótulos `<Html>` do Three.js sem `zIndexRange` limitado:** por padrão no `@react-three/drei`, `<Html>` atribui `z-index` dinâmico na casa de milhões (`[16777271, 0]`). Em cenas 3D (`CosmosExplorerScene`, `OrreryScene`, `StarNeighborhoodScene`), rótulos podem atravessar painéis laterais (`z-20`), a `Navbar` (`z-50`) e até overlays (`z-[70]`) quando não há isolamento de contexto de empilhamento ou `zIndexRange={[15, 0]}`.
2. **Empate de `z-50` entre `Navbar`, Drawer Mobile e `PlanetDetailPanel`:** os três usam `z-50`, dependendo da ordem do DOM em vez de uma hierarquia declarada.
3. **Empate de `z-0` entre `Starfield` (`fixed`) e o Canvas 3D da Home (`absolute`):** ambos disputam o mesmo plano base sem separação formal.
4. **Solução oficial registrada em `lib/design/tokens.ts` (`COSMOS_Z_INDEX`):** `starfield: 0`, `sceneCanvas: 1`, `content: 10`, `sceneHtmlMax: 15`, `hud: 20`, `panel: 30`, `navbar: 40`, `drawer: 50`, `skipLink: 60`, `reticle: 65`, `travelOverlay: 70`.

---

## 6. Divergências entre Código, `DESIGN.md` e `README.md`

| Dimensão       | `DESIGN.md` / `README.md` (antes de H0)             | Código atual (antes de H1)                                                  | Design 3.0 ("Embarque" — alvo único)                                        |
| :------------- | :-------------------------------------------------- | :-------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| **Fundo**      | Grafite `#07090D` / `#0E1117`                       | Azul-noite `#071020`, `#050912`, `#040914`                                  | Noite `#0B0A1F` / Superfície `#13122B` / Linha `#2A2850`                    |
| **Acento**     | Âmbar `#E5953A` único                               | Mistura de ciano `#38D9F5`, branco `#FFFFFF`, azul, âmbar                   | **Ignição `#FF7A4D`** único (+ `#7DD3FC` só dados frios)                    |
| **Tipografia** | `IBM Plex Sans` + `IBM Plex Mono`                   | `Playfair Display` + `Geist` + `JetBrains Mono`                             | **`Unbounded`** + **`DM Sans`** + **`JetBrains Mono`**                      |
| **Botões**     | Retangulares `4px`, sólidos âmbar, sem glow         | Pílula `rounded-full` brancos com glow branco                               | Sólido `#FF7A4D` com texto `#0B0A1F`, raio `10px`, zero glow                |
| **Painéis**    | Divisórias `1px`, raio `6px`, sem glass             | `.cosmos-glass` com blur + `rounded-card` (`16px`)                          | Superfície `#13122B`, borda `1px` `#2A2850`, raio `12px`                    |
| **Home (`/`)** | README diz "Hero com Sistema Solar 3D interativo"   | Home atual mostra planeta isolado + grade de 4 cards + Camadas da atmosfera | Diorama 3D "Embarque" + sequência de decolagem + seção editorial "Destinos" |
| **Navegação**  | 4–6 links + botão "Sobre & Fontes" ou "Explorar 3D" | 6 links + botão pill "Explorar 3D" duplicado                                | 6 links limpos: **Início, Sistema Solar, Hoje, Universo, Quiz, Sobre**      |

---

## 7. Validação Matemática de Contraste WCAG 2.1 (Paleta Design 3.0)

Todos os pares oficiais do Design 3.0 foram verificados via fórmula de luminância relativa WCAG 2.1 (também cobertos por teste unitário em `lib/design/tokens.test.ts`):

| Par (Texto sobre Fundo)                         | Razão       |  Nível WCAG   | Regra de uso                                            |
| :---------------------------------------------- | :---------- | :-----------: | :------------------------------------------------------ |
| Texto `#F4F2FB` sobre Noite `#0B0A1F`           | **17,58:1** |      AAA      | Texto principal da página                               |
| Texto `#F4F2FB` sobre Superfície `#13122B`      | **16,48:1** |      AAA      | Texto principal em painéis                              |
| Texto sec. `#B5B1CC` sobre Noite `#0B0A1F`      | **9,40:1**  |      AAA      | Corpo secundário e descrições                           |
| Texto sec. `#B5B1CC` sobre Superfície `#13122B` | **8,81:1**  |      AAA      | Metadados e legendas em painéis                         |
| Ignição `#FF7A4D` sobre Noite `#0B0A1F`         | **7,56:1**  |      AAA      | Destaques, foco, links ativos                           |
| Ignição `#FF7A4D` sobre Superfície `#13122B`    | **7,09:1**  |      AAA      | Destaques e indicadores em painéis                      |
| **Noite `#0B0A1F` sobre Ignição `#FF7A4D`**     | **7,56:1**  |    **AAA**    | **Obrigatório para texto de botão primário sólido**     |
| Texto `#F4F2FB` sobre Ignição `#FF7A4D`         | **2,33:1**  | **REPROVADO** | **PROIBIDO** (nunca usar texto branco no botão Ignição) |
| Dado frio `#7DD3FC` sobre Noite `#0B0A1F`       | **11,69:1** |      AAA      | Apenas gráficos e valores frios/distância               |
| Sucesso `#4ADE80` sobre Superfície `#13122B`    | **10,49:1** |      AAA      | Feedback positivo / nominal                             |
| Alerta `#F87171` sobre Superfície `#13122B`     | **6,61:1**  |      AA       | Erro / alerta crítico (PHA)                             |
| Atenção `#FACC15` sobre Superfície `#13122B`    | **11,93:1** |      AAA      | Aviso / estado intermediário                            |

---

## 8. Verificação Automática de Tokens (`npm run check:tokens`)

Foi criado o script [`scripts/check-design-tokens.ts`](../scripts/check-design-tokens.ts), executável via `npm run check:tokens`, que inspeciona `app/` e `components/` e **reprova** (código de saída `1`) qualquer:

1. Cor hexadecimal hardcoded (`#...`) fora de `lib/design/tokens.ts` e dos arquivos estritamente permitidos (`app/globals.css`, `app/opengraph-image.tsx` e cenas/shaders WebGL 3D declaradamente isentas enquanto não migradas);
2. Família tipográfica fora dos tokens (ex.: `Playfair_Display`, `Geist`, `IBM_Plex`, `Georgia`, `font-serif`).

No fechamento de **H0**, o script detecta e reprova integralmente a dívida visual pré-H1 (**163 violações em 26 arquivos**: 155 ocorrências de cores hex hardcoded e 8 de fontes fora dos tokens, mais 90 cores informativas em cenas WebGL 3D), servindo como meta mensurável a ser zerada no **Estágio H1**.
