# Limpeza e Consolidação — Estágio M0

> Registro oficial de todos os arquivos removidos na consolidação arquitetural do **Estágio M0** (`docs/prompt-evolucao-cosmos.md`), branch `design/4.0-nave`.
> **Total removido:** **12 arquivos** (~9.426 linhas de código morto ou duplicado).

## 1. Arquivos removidos

| Arquivo                                           | Linhas | Motivo                                                                            | Destino / Equivalente atual                                                 |
| :------------------------------------------------ | -----: | :-------------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| `components/home/AtmosphericAscentHero.tsx`       |    461 | Hero legado da era editorial/v3, sem referências                                  | Home atual é a Nave-Observatório 3D (`app/page.tsx` → `CosmosGameHub`)      |
| `components/home/AtmosphericAscentScene.tsx`      |    393 | Cena 3D do hero legado, usada apenas por `AtmosphericAscentHero`                  | Substituída por `SpaceObservatoryWorldScene` e `CosmosGameScene`            |
| `components/nave/NaveVerticalSliceExperience.tsx` |  1.208 | Protótipo linear "Nave v1" (corredor em 1ª pessoa), substituído pela Nave em cruz | Substituído por `CosmosGameHub`                                             |
| `components/nave/NaveVerticalSliceScene.tsx`      |  2.710 | Cena 3D do protótipo linear "Nave v1", sem referências                            | Substituída por `SpaceObservatoryWorldScene`                                |
| `components/nave/NaveOpeningOverlay.tsx`          |    150 | Overlay de abertura do protótipo linear, sem referências                          | Substituído por `CosmosWelcomeIntro`                                        |
| `lib/nave/vertical-slice.ts`                      |      6 | Re-export morto do protótipo linear                                               | Removido                                                                    |
| `lib/nave/vertical-slice.test.ts`                 |     95 | Teste exclusivo do protótipo linear removido                                      | Removido                                                                    |
| `components/explorer/CosmosExplorerHub.tsx`       |  1.162 | Sistema Solar paralelo nº 2 (`/explorar`)                                         | Rota `/explorar` agora redireciona para `/sistema-solar?modo=orbital`       |
| `components/explorer/CosmosExplorerScene.tsx`     |  1.952 | Cena duplicada do Sistema Solar paralelo nº 2                                     | Motor único em `CosmosGameScene` + `lib/game/solar-modes.ts`                |
| `components/orrery/OrreryExplorer.tsx`            |    602 | Sistema Solar paralelo nº 3 (`/universo/orrery`)                                  | Rota `/universo/orrery` agora redireciona para `/sistema-solar?modo=orrery` |
| `components/orrery/OrreryScene.tsx`               |    503 | Cena duplicada do Orrery separado                                                 | Integrado ao motor único `CosmosGameScene` usando `lib/solar/ephemeris.ts`  |
| `components/orrery/OrreryCanvas.tsx`              |    184 | Wrapper `<Canvas>` exclusivo do Orrery separado                                   | Integrado ao `<Canvas>` único de `CosmosGameScene`                          |

## 2. Arquivos avaliados e MANTIDOS

| Arquivo                                     | Motivo de permanência                                                                                  |
| :------------------------------------------ | :----------------------------------------------------------------------------------------------------- |
| `lib/solar/atmosphere-layers.ts`            | Ainda importado ativamente por `app/universo/[slug]/page.tsx` (`EARTH_ATMOSPHERE_LAYERS`).             |
| `components/signature/TravelWarpCanvas.tsx` | Ainda importado ativamente por `components/travel/TravelProvider.tsx`.                                 |
| `lib/solar/ephemeris.ts`                    | Reaproveitado pelo motor único de Sistema Solar (`lib/game/solar-modes.ts`) no modo `orrery`.          |
| `lib/nave/ship-graph.ts`                    | Continua fornecendo `CUPOLA_BODIES`, `SIMPLE_MODE_LINKS`, `computeSolarAlertLevel` e `getStationById`. |

## 3. Redirecionamentos de rotas unificadas

- `/explorar` → `redirect("/sistema-solar?modo=orbital")`
- `/universo/orrery` → `redirect("/sistema-solar?modo=orrery")`
- `/sistema-solar` suporta `?modo=orbital | foguete | orrery` (padrão: `foguete`) e data real no modo `orrery` (1800–2050, efemérides NASA/JPL).
