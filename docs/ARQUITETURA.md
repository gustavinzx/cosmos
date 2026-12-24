# Cosmos — Arquitetura Atual (pós-Estágio M0)

> Visão de alto nível da arquitetura consolidada após o **Estágio M0** (`docs/prompt-evolucao-cosmos.md`).

## 1. Diagrama de Módulos

```mermaid
flowchart TD
  App["App Router (app/)"] --> NaveHome["/ e /sistema-solar -> CosmosGameHub"]
  App --> Redirects["/explorar e /universo/orrery -> redirect()"]
  App --> ClassicPages["Rotas Clássicas (/hoje, /universo, /exoplanetas, /quiz, /cultura, /sobre)"]

  NaveHome --> HubHooks["Hooks (components/game/hub/)"]
  HubHooks --> Live["useCosmosLiveTelemetry"]
  HubHooks --> Squad["useCosmosSquad (Realtime + BroadcastChannel)"]
  HubHooks --> Exhibits["useCosmosExhibitsAndAcademy"]
  HubHooks --> Keys["useCosmosKeyboard"]

  NaveHome --> HubUI["HUD e Modais (components/game/hub/)"]
  HubUI --> TopHud["GameTopHud"]
  HubUI --> BottomHud["GameBottomHud + Radar/Joystick"]
  HubUI --> Drawer["DestinationInspectorDrawer"]
  HubUI --> MapModal["GameMapModal"]
  HubUI --> Overlays["GameOverlaysModals + SquadPanel"]

  NaveHome --> Scene["CosmosGameScene (Motor 3D único, ssr: false)"]
  Scene --> World["SpaceObservatoryWorldScene + SpaceExteriorAndExhibitsScene"]
  Scene --> Solar["Sistema Solar único (orbital / foguete / orrery)"]
  Scene --> Surface["PlanetSurfaceScene"]
  Scene --> Remote["RemotePlayersScene"]

  Solar --> SolarLib["lib/game/solar-modes.ts + lib/solar/ephemeris.ts"]
  Live --> ApiRoutes["app/api/* (NASA, NOAA, ISS, LL2, SpaceNews)"]
  ClassicPages --> ApiRoutes
  Overlays --> Supa["Supabase (Auth, Quiz server-side, RLS, Realtime)"]
```

## 2. Fluxo de Dados e Desempenho

- **Loop 3D sem re-renders React:** a telemetria de posição (`radarArrowRef`), velocidade (`speedTextRef`), marcadores projetados (`markerRefs`) e poses de amigos (`remotePosesRef`) é atualizada diretamente via `ref` / DOM no `useFrame`. React só recebe mudanças discretas (ala, setor, prompt `[E]`, FPS amostrado).
- **Motor Solar Único (`lib/game/solar-modes.ts`):**
  - `orbital`: visão panorâmica 360° arrastável com zoom e clique nos planetas.
  - `foguete`: voo livre em 3ª pessoa com Space Shuttle NASA, piloto automático e pouso em superfície.
  - `orrery`: posições heliocêntricas calculadas via Tabela 1 do NASA/JPL (`1800–2050`).
- **Dados científicos e segurança:**
  - `app/api/*` centraliza chamadas a NASA Open APIs (`APOD`, `NeoWs`, `DONKI`), fallback **NOAA SWPC**, **NASA Exoplanet Archive**, **Where the ISS at?**, **Launch Library 2** e **Spaceflight News**.
  - Pontuação de `/quiz` é recalculada exclusivamente no servidor (`/api/quiz/submit`) com persistência protegida por RLS no Supabase.

## 3. Navegação Única (Nave ⇄ Páginas Clássicas)

- A **Nave (`/` e `/sistema-solar`)** é a casa principal do produto.
- O botão **Páginas** (Modo simples) abre o catálogo direto com as mesmas URLs reais (`/hoje`, `/universo`, `/exoplanetas`, `/quiz`, `/cultura`, `/sobre`).
- As rotas legadas `/explorar` e `/universo/orrery` redirecionam automaticamente para `/sistema-solar?modo=orbital` e `/sistema-solar?modo=orrery`.

## 4. Convenções de Engenharia

1. **Limite de tamanho:** componentes de HUD/orquestração em `components/game/hub/` devem se manter enxutos (~400 linhas alvo).
2. **Design Tokens (`npm run check:tokens`):** zero `#hex` hardcoded fora de `*Scene.tsx`, `lib/` e `app/globals.css`.
3. **Assets 3D (`npm run check:assets`):** todo modelo `.glb` e textura passa por validação Zod de licença (`CC0`, `CC BY 4.0` ou `NASA Public Domain`) e orçamento de peso.
4. **Testes puros (`node --test`):** módulos sob `lib/` testados pelo Node usam imports relativos com extensão `.ts`.
