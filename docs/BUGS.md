# Registro de Bugs e Auditoria — Cosmos (Estágio S0)

> Este arquivo registra a triagem de bugs, o inventário de objetos animados em 3D e a auditoria das Configurações da Nave realizados no **ESTÁGIO S0** (`docs/prompt-rodada-ux.md`).

## Modelo de relatório de bug

Copie o bloco abaixo para reportar qualquer novo problema:

```md
### [BUG-XXX] Título curto

- **Onde (sala/rota):** ex.: Praça Central / `/teste-movimento`
- **O que fiz:** passos exatos para reproduzir
- **O que esperava:** comportamento esperado
- **O que aconteceu:** comportamento observado
- **Aparelho/navegador:** ex.: Windows 11 / Chrome 131 / 1440×900
- **Print/vídeo:** caminho ou anexo
- **Estado:** aberto | em andamento | corrigido
```

---

## 1. Bugs encontrados e corrigidos no S0

| ID        | Área                      | Causa raiz                                                                                                                                                                            | Correção aplicada                                                                                                                                                                                                        | Estado     |
| --------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| `BUG-001` | Praça Central (`ponte`)   | `<BridgeSolarHologram />` estava renderizado no mesmo espaço do GLB da sonda Voyager (`[0, 1.92, 0]` vs. `[0, 1.50, 0]`), criando sobreposição visual/objeto girando sem rótulo claro | Removido `<BridgeSolarHologram />` sobreposto; mantidos apenas a Voyager GLB e anéis orbitais rotulados no Inspetor de Cena (`SpaceObservatoryWorldScene.tsx`)                                                           | Corrigido  |
| `BUG-002` | Colisão na Praça Central  | `OBSERVATORY_OBSTACLES` continha paredes invisíveis em `(0, 0)` e `(±5.5, ±4.8)` que não correspondiam aos pedestais reais                                                            | Obstáculos alinhados aos pedestais reais (console `ponte` em `(0, -2.2)`, estações das 4 alas, alavanca Zero-G e mini-foguete) + teste garantindo spawns livres (`world-layout.ts`)                                      | Corrigido  |
| `BUG-003` | Bandeja Zero-G            | Três objetos animados (`floatPropsRef`: giroscópio, cápsula e octaedro) flutuavam no ar mesmo com Gravidade Zero desligada                                                            | Criada bandeja física apoiada no piso em `(7.5, 0, -4.6)`; os objetos repousam na bandeja com gravidade normal e só flutuam quando `zeroG === true` (`SpaceExteriorAndExhibitsScene.tsx`)                                | Corrigido  |
| `BUG-004` | Easter Eggs da Praça      | Quadro "Pálido Ponto Azul" flutuava sem parede/suporte em `(3.8, 1.65, 2.4)` e o patinho de borracha flutuava sem pedestal em `(2.9, 1.45, -2.5)`                                     | Adicionado cavalete metálico até `y = 0` no quadro e pedestal expositor com base até `y = 0` sob o patinho (`SpaceObservatoryWorldScene.tsx`)                                                                            | Corrigido  |
| `BUG-005` | Câmera aérea (`top-down`) | Os tetos das 4 alas (`y = 4.8`) e luminárias de teto continuavam visíveis, bloqueando a visão do jogador em `top-down`                                                                | Tetos das 4 alas e `CeilingLuminairesInstanced` ocultados quando `cameraMode === "top-down"`, câmera ajustada para `y = 16.5` (`SpaceObservatoryWorldScene.tsx`, `ShipWingArchitectureScene.tsx`, `CosmosGameScene.tsx`) | Corrigido  |
| `BUG-006` | Câmera 1ª pessoa          | Confirmado que `PlayableAstronautScene` já fica oculto com `cameraMode !== "first-person"`                                                                                            | Validado em `CosmosGameScene.tsx`                                                                                                                                                                                        | Verificado |
| `BUG-007` | Pulo/Jetpack nas alas     | `OBSERVATORY_BOUNDS.maxJumpHeight` era `5.4`, acima do teto real das alas (`y = 4.8`), permitindo atravessar o teto; `input.descend` (`C`/`Ctrl`) era ignorado em Zero-G no hall      | Criado `getObservatoryCeilingHeight(x, z)` (`3.15` nas alas, `5.2` na cúpula central) e suporte a `input.descend` (`KeyC`, `ControlLeft`, `ControlRight`) em Zero-G (`CosmosGameScene.tsx`)                              | Corrigido  |
| `BUG-008` | Ordem de colisão / parede | `clampObservatoryPosition` rodava antes de `resolveCircleObstacles`, permitindo que um obstáculo perto da parede empurrasse o jogador para fora dos limites                           | Criado `clampAndResolveObservatory` (resolução em 2 passadas terminando em clamp) e `clampObservatoryCameraPosition` para evitar câmera atravessando paredes/tetos (`world-layout.ts`)                                   | Corrigido  |
| `BUG-009` | Atalhos de teclado        | Em `useCosmosKeyboard.ts`, `KeyE`, `KeyV`, `KeyG`, `KeyM`, `KeyH`, `KeyP`, `KeyL`, `KeyF` e `Digit1..5` disparavam mesmo com modais abertos (`Configurações`, `Academia`, etc.)       | Guarda `anyModalOpen` movida para cima dos atalhos de gameplay (mantendo apenas `Escape` e `F8`/`Shift+I` acima), e teclas de movimento são limpas ao abrir modal (`useCosmosKeyboard.ts`)                               | Corrigido  |
| `BUG-010` | Botão Modo Leve           | Quando `autoLiteTriggered` ficava `true` (ex.: WebGL por software ou FPS baixo), clicar em "Modo Leve" alternava apenas `liteMode`, mantendo `isLiteActive` travado em ligado         | `handleToggleLiteMode` limpa `autoLiteTriggered` e sincroniza `liteMode` em `CosmosGameHub.tsx`                                                                                                                          | Corrigido  |
| `BUG-011` | Estado inicial de áudio   | `soundOn` iniciava fixo em `false` sem sincronizar com `cosmosSound.isEnabled()` após navegação entre páginas                                                                         | Sincronização de `soundOn` com `cosmosSound.isEnabled()` no `useEffect` de hidratação (`CosmosGameHub.tsx`)                                                                                                              | Corrigido  |

---

## 2. Auditoria das Configurações da Nave

| Opção                                                         | Estado antes                                               | Estado depois | Evidência / Teste                                                                        |
| ------------------------------------------------------------- | ---------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------- |
| Câmera (3ª / 1ª / Aérea) `[V]`                                | Parcial (teto bloqueava aérea)                             | **Funciona**  | Tetos ocultos em `top-down`, anti-clipping em `world-layout.test.ts`                     |
| Gravidade Zero `[G]`                                          | Parcial (sem `C/Ctrl` para descer; props flutuavam sempre) | **Funciona**  | Bandeja grounded + `descend` em Zero-G + `movement-physics.test.ts` + `/teste-movimento` |
| Áudio & Trilha `[M]`                                          | Parcial (`soundOn` dessincronizava ao navegar)             | **Funciona**  | Sincronizado com `cosmosSound.isEnabled()` no mount                                      |
| Volumes (FX, Ambiente, Rádio)                                 | Funciona                                                   | **Funciona**  | Persistido em `localStorage` via `cosmosSound.setChannelVolume`                          |
| Modo Leve                                                     | **Quebrada** quando `autoLiteTriggered = true`             | **Funciona**  | `handleToggleLiteMode` limpa `autoLiteTriggered` (testado no E2E)                        |
| Escala Didática / Real (UA)                                   | Funciona (visível em `solar`)                              | **Funciona**  | Botão exibido em `viewMode === "solar"`                                                  |
| Acessibilidade (dislexia, alto contraste, movimento reduzido) | Funciona                                                   | **Funciona**  | Testado em `e2e/cosmos-smoke.spec.ts`                                                    |
| Idioma                                                        | Não aplicável                                              | **N/A**       | Projeto 100% em português (`pt-BR`)                                                      |
| Controles / Atalhos (`[H]`, `Esc`, modal guard)               | Parcial (atalhos vazavam por trás de modais)               | **Funciona**  | `anyModalOpen` antes dos atalhos + teste E2E                                             |
| Inspetor de Cena 3D (`[F8]` / `Shift+I` / `?inspector=1`)     | Inexistente                                                | **Funciona**  | Raycaster throttled ~10 Hz + metadados `userData.cosmosInspector`                        |

---

## 3. Inventário de objetos animados em 3D (regra: função e rótulo)

| Objeto                                              | Arquivo                             | Função                                         | Rótulo no Inspetor / Decisão                                                |
| --------------------------------------------------- | ----------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------- |
| Mini Sistema Solar `BridgeSolarHologram`            | `SpaceObservatoryWorldScene.tsx`    | Sobrepunha-se ao GLB da Voyager na `ponte`     | **Removido** (`BUG-001`)                                                    |
| Sonda Voyager GLB + anéis                           | `SpaceObservatoryWorldScene.tsx`    | Exposição principal da estação `ponte`         | Rotulado (`station:ponte`)                                                  |
| Estações 01–09 (GLBs NASA + anéis)                  | `SpaceObservatoryWorldScene.tsx`    | Identificar estações clicáveis / `[E]`         | Rotulado (`station:<id>`)                                                   |
| Portal de Dobra Norte                               | `SpaceObservatoryWorldScene.tsx`    | Entrada para o espaço 3D / Sistema Solar       | Rotulado (`gate:north-warp`)                                                |
| Estrelas douradas colecionáveis                     | `SpaceObservatoryWorldScene.tsx`    | Colecionável da nave                           | Rotulado (`collectible:star`)                                               |
| Visitante Alienígena Zorg + disco                   | `SpaceObservatoryWorldScene.tsx`    | Easter egg com mini-quiz científico            | Rotulado (`npc:zorg`)                                                       |
| Patinho Zero-G                                      | `SpaceObservatoryWorldScene.tsx`    | Easter egg sobre indicador Zero-G              | **Apoiado em pedestal** + rotulado (`easter:zero-g-rubber-duck`)            |
| Sinalizador Alarme 1202                             | `SpaceObservatoryWorldScene.tsx`    | Easter egg Apollo 11                           | Rotulado (`easter:apollo-1202-alarm`)                                       |
| Quadro Pálido Ponto Azul                            | `SpaceObservatoryWorldScene.tsx`    | Easter egg Voyager 1 (~40 UA, 1990)            | **Apoiado em cavalete** + rotulado (`easter:pale-blue-dot`)                 |
| Alavanca Gravidade Zero                             | `SpaceExteriorAndExhibitsScene.tsx` | Alterna `zeroG` na nave                        | Rotulado (`toy:toy-zerog`)                                                  |
| Instrumentos Zero-G (giroscópio, cápsula, octaedro) | `SpaceExteriorAndExhibitsScene.tsx` | Mostram efeito visual da microgravidade        | **Repousam em bandeja** + só flutuam com `zeroG` (`prop:zerog-instruments`) |
| Demais 14 experimentos (`TwelveSpaceExhibits3D`)    | `SpaceExteriorAndExhibitsScene.tsx` | Demonstrações interativas acionáveis via `[E]` | Mantidos (todos têm função e rótulo em `OBSERVATORY_TOYS`)                  |
| Nuvens Terra / Lua / Disco Quasar / Estrelas        | `SpaceExteriorAndExhibitsScene.tsx` | Cenário externo astronômico                    | Mantidos (ilustração de fundo; estáticos com `prefers-reduced-motion`)      |

---

## 4. Desempenho medido (pós-S0)

Medido em produção local (`http://localhost:3025`, Chrome headless 1440×900, janela de 2 s por rota):

- `/` (Nave 3D): **144 FPS** (teto do monitor; painel de Configurações reportou `141 FPS` em execução contínua)
- `/teste-movimento` (Sala de testes de movimento): **144 FPS**
- **Build & Testes:** `156/156` testes unitários · `18/18` testes E2E · `549/549` páginas estáticas/SSR geradas · `0` violações em `check:tokens` e `audit:style`
