# Relatório Final — Cosmos 4.0 "Nave" (Estágios N2–N6)

**Branch:** `design/4.0-nave`  
**Escopo entregue:** Nave espacial 3D completa com interior texturizado em PBR + iluminação IBL, 10 estações científicas sincronizadas com URL e terminais interativos, 3 portas blindadas deslizantes, modelos GLB oficiais da NASA sob demanda, abertura "Embarque", Cúpula completa (Sol + 8 planetas + Lua + telemetria de tempo-luz), créditos atualizados e **Modo simples** acessível.

---

## 1. Principais Entregas por Estágio

- **N2 — Sistema de Navegação Completo ([`lib/nave/ship-graph.ts`](../lib/nave/ship-graph.ts), [`lib/nave/vertical-slice.ts`](../lib/nave/vertical-slice.ts), [`lib/nave/vertical-slice.test.ts`](../lib/nave/vertical-slice.test.ts)):**
  - Corredor expandido (`x ∈ [-2.5, +2.5]`, `z ∈ [-76.2, +4.5]`) com **10 estações** (`00 Ponte` até `09 Diário de bordo / Sobre`) alternando bombordo e estibordo, **3 comportas deslizantes** (`Eclusa`, `Espaço Profundo`, `Cúpula · Sistema Solar`) com bloqueio físico e Mapa completo por setor.
  - Sincronização bidirecional de URL via `?estacao=<id>` (entrada direta sem caminhada longa ao abrir link de estação).
- **Acabamento Visual PBR + IBL ([`lib/nave/ship-materials.ts`](../lib/nave/ship-materials.ts), [`components/nave/NaveVerticalSliceScene.tsx`](../components/nave/NaveVerticalSliceScene.tsx)):**
  - Atlas PBR procedural de `512×512` (albedo, bump e roughness) para piso antiderrapante com rebites, anteparas chanfradas com aletas, teto técnico, vigas metálicas e portas blindadas.
  - Iluminação IBL assada uma única vez na GPU (`<Environment resolution={128} frames={1}>` com `<Lightformer>`), luz dinâmica acompanhando o visitante, poeira espacial sutil (`Modo leve`/`prefers-reduced-motion` respeitados) e telas diegéticas na Ponte e na Estação 01.
  - Janelas panorâmicas das estações `01` a `09` exibindo planetas/estrelas com texturas reais (`public/textures/`).
- **N3 & N4 — Cúpula Completa + Centro de Operações + Hangar + Laboratórios ([`components/nave/NaveStationTerminal.tsx`](../components/nave/NaveStationTerminal.tsx)):**
  - **Cúpula (`/sistema-solar` e via porta final):** Sol (shader GLSL convectivo + corona reativa a CME/erupção), **todos os 8 planetas** (`Mercúrio`, `Vênus`, `Terra` com shader dia/noite + nuvens + **Lua orbitando**, `Marte`, `Júpiter`, `Saturno` com anéis UV radiais, `Urano` inclinado `97,8°` + anel tênue, `Netuno`), foco automático no lado iluminado, rotação por arraste, botões HTML acessíveis (`Tab`/`Enter`) e barra de telemetria `"Destino · UA · tempo-luz"`.
  - **Hangar (`04`):** vitrine iluminada exibindo `/models/nasa-iss.glb` e `/models/nasa-saturn-v.glb` carregados sob demanda por proximidade.
  - Terminais completos e ao vivo para todas as 10 estações reutilizando as APIs existentes (`/api/apod`, `/api/asteroids`, `/api/space-weather`, `/api/iss`, `/api/launches`, `/api/exoplanets`, `/api/quiz/knowledge`) e dados verificados de `lib/universe` / `lib/solar/ephemeris`.
- **N5 — Simulador (Quiz) + Abertura "Embarque" ([`components/nave/NaveOpeningOverlay.tsx`](../components/nave/NaveOpeningOverlay.tsx)):**
  - Estação `08 Simulador` com Astronauta NASA (`/models/nasa-astronaut.glb`) e mini-rodada interativa via `/api/quiz/knowledge` com link ao simulador completo `/quiz` (cálculo no servidor + Supabase).
  - Briefing inicial de embarque na primeira visita (`localStorage`), pulável via `Esc` ou botão e suprimido com `prefers-reduced-motion`.
- **N6 — Créditos e Polimento ([`docs/CREDITOS.md`](CREDITOS.md), [`app/sobre/page.tsx`](../app/sobre/page.tsx), [`README.md`](../README.md)):**
  - Atribuições completas registradas para NASA 3D Resources, Solar System Scope (`CC BY 4.0`), APIs públicas, materiais PBR/GLSL próprios e aviso de independência.

---

## 2. Verificações Técnicas e QA Real no Navegador

### Suítes automatizadas (executadas após a última edição)

- `npm run format` (Prettier): OK.
- `npm run check:tokens`: `0` violações em `app/` e `components/`.
- `npm run check:assets`: `4/4` testes passando.
- `npm run lint`: `0` erros, `0` avisos.
- `npm run typecheck`: `0` erros.
- `npm test`: `66/66` testes passando em `15` suítes (`lib/nave/vertical-slice.test.ts` com 6 casos cobrindo 10 estações, 3 portas, 9 corpos + Lua e cálculo de tempo-luz).
- `npm run build`: `90/90` páginas compiladas sem erro (`/` e `/sistema-solar` estáticas).

### Desempenho e rede observados em produção (`next start -p 3025`)

> **Nota transparente de cobertura:** A bateria completa de 9 screenshots em navegador real foi executada sobre o build de produção completo (`1440×900` e `390×844`) imediatamente antes de um ajuste final pontual em `NaveVerticalSliceScene.tsx` (troca do material das molduras das portas para `atlas.ribMap` e aproximação do Astronauta na Ponte para dentro da moldura). O build após esse ajuste final compilou 100% em produção e subiu em `http://localhost:3025`; a captura extra opcional desse último ajuste esbarrou em limite de cota (`429`) do subagente de navegador.

| Cenário QA (1440×900 / 390×844)          | FPS medido | Status HTTP / Assets                            |
| :--------------------------------------- | :--------- | :---------------------------------------------- |
| `/` — Ponte de Comando (PBR + Astronaut) | `72 FPS`   | `/` 200 · `nasa-astronaut.glb` 200              |
| `/?estacao=hoje` — Estação 01 + telas    | `72 FPS`   | APOD/NeoWs/ISS/Weather/Launches 200             |
| `/?estacao=missoes` — Hangar ISS/SaturnV | `72 FPS`   | `nasa-iss.glb` & `nasa-saturn-v.glb` 200        |
| `/?estacao=quiz` — Simulador + Quiz      | `72 FPS`   | `/api/quiz/knowledge` 200                       |
| Cúpula — Visão geral (Sol + 8 planetas)  | `144 FPS`  | Todas as 11 texturas `200 OK`                   |
| Cúpula — Foco em Terra + Lua / Saturno   | `72 FPS`   | Tempo-luz exibido (`8 min 19 s` / `1 h 19 min`) |
| `/` Mobile `390×844` (D-pad)             | `72 FPS`   | Zero overflow horizontal                        |
| `/sistema-solar` Mobile `390×844`        | `71 FPS`   | Zero overflow horizontal · barra rolável OK     |
| `/hoje` e `/sobre` (Regressão clássica)  | —          | HTTP 200 · Navbar e Footer intactos · 0 erros   |

### Peso total dos assets 3D locais em `public/`

- **Modelos GLB NASA (`public/models/`):**
  - `nasa-astronaut.glb`: `762 988 B`
  - `nasa-iss.glb`: `476 992 B`
  - `nasa-saturn-v.glb`: `927 212 B`
  - **Subtotal GLBs (carregados sob demanda por zona):** `2 167 192 B` (~2,07 MB)
- **Texturas planetárias (`public/textures/`):** `1 565 513 B` (~1,49 MB ao todo nos 11 arquivos).
- **Total em disco (`public/models` + `public/textures`):** `3 732 705 B` (~3,56 MB).
