# Planta da Nave — Cosmos 4.0 "Nave" (Estágio N0)

> Especificação espacial e grafo de navegação dirigido por dados do interior 3D da nave Cosmos. Baseado no comportamento aprovado em [`docs/prototipo-nave.html`](prototipo-nave.html) e estruturado para R3F + Next.js App Router sem física pesada (apenas limites simples de corredor e bloqueio de portas fechadas).

---

## 1. Geometria do Corredor e Limites de Movimento

- **Eixo principal:** corredor retilíneo ao longo do eixo **Z**, iniciando na **Ponte de Comando (`z = +5.0`)** e seguindo em sentido negativo até a **Ante-câmara da Cúpula (`z = -79.5`)**.
- **Seção transversal do casco:** largura útil de **`8.0` unidades** (`x ∈ [-4.0, +4.0]`), altura livre de **`4.0` unidades** (`y ∈ [0.0, 4.0]`).
- **Limites simples do visitante (sem motor de física):**
  - Altura dos olhos: `y = 1.65` (balanço sutil senoidal `±0.03 u` apenas durante caminhada quando `prefers-reduced-motion` estiver desativado).
  - Clamp lateral: **`x ∈ [-2.5, +2.5]`**.
  - Clamp longitudinal: **`z ∈ [-76.4, +4.5]`** no modo corredor (`z` atravessa até `-77.6` ao acionar o salto de dobra pela porta final).
  - Inclinação vertical da câmera (`pitch`): limitada a **`[-0.60, +0.60]` rad**.
- **Acabamento arquitetônico (Seção 4 do Design 4.0):**
  - Casco azul-noite (`#0B0A1F` / `#13122B` / `#1B193B`), painéis estruturais chanfrados a cada `4 u`, juntas transversais no piso a cada `2 u`, vigas de teto e tubulações superiores em `x = ±2.7, y = 3.65`.
  - Faixa guia contínua no piso em **Ignição (`#FF7A4D`)** indicando o fluxo principal até a Cúpula.
  - Tiras emissivas discretas no teto (`x = ±1.6, y = 3.9`) e molduras de janela alinhadas aos recuos das estações.
- **Controles:**
  - Teclado: `W/S` ou `↑/↓` andam, `A/D` andam de lado, `←/→` giram `yaw`, `Shift` acelera (`6 u/s` vs. `3.2 u/s`), arrastar olha em volta, `E` abre/fecha terminal (ou aciona dobra na porta final), `Esc` fecha terminal / volta um nível na Cúpula.
  - Mobile (`<= 700px` / touch): botões direcionais `▲ ▼ ◀ ▶` na tela + arrastar no canvas para olhar.
  - Acessibilidade (`prefers-reduced-motion`): cliques no mapa ou mudanças de rota fazem corte direto para o ponto de parada da estação, sem balanço de cabeça e sem riscos de dobra.

---

## 2. Portas Deslizantes (2 folhas com bloqueio físico simples)

| Porta                                | Posição Z   | Tipo / Abertura                                                                                                          | Regra de Bloqueio                                                                                                               | Papel na Planta                                                       |
| :----------------------------------- | :---------- | :----------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------- |
| **Porta 1 · Eclusa da Ponte**        | `z = -2.0`  | Duas folhas (`±1.0`), moldura `#FF7A4D`, abre se `\|z - (-2.0)\| < 3.5`                                                  | Enquanto `abertura < 0.8` e `\|z - (-2.0)\| < 0.6`, mantém visitante em `z = -2.0 ± 0.6`                                        | Separa a **Ponte de Comando (`/`)** da área de observação e estações  |
| **Porta 2 · Cúpula · Sistema Solar** | `z = -77.0` | Duas folhas (`±1.0`), moldura `#FF7A4D`, letreiro **`Cúpula · Sistema Solar`**, luz laranja frontal, abre se `z < -73.5` | Bloqueia antes de `z = -75.8` se `abertura < 0.8`; atravessar com `abertura > 0.8` (ou tecla `E` em `z < -73`) inicia **Dobra** | Transição cinematográfica para o **Sistema Solar (`/sistema-solar`)** |

---

## 3. Grafo Completo de Estações, Câmeras, Rotas e Fallback Simples

Regra de distribuição no corredor: estações `1` a `9` alternam entre **Bombordo (`side = -1`, `x = -3.2`)** e **Estibordo (`side = +1`, `x = +3.2`)** pela fórmula `Z(i) = -7 - 8 * (i - 1)`, com ativação automática de terminal por proximidade (`|z - zEstacao| < 3.5 u`). Entrar direto por qualquer URL posiciona o visitante diretamente no `Ponto de Câmera` da respectiva estação, sem caminhada longa.

| #   | Estação (`id`)                        | Rota Next.js           | Lado             | Posição Estação `(x, y, z)`                   | Ponto de Parada Câmera `(x, y, z)` | Yaw Foco                 | Pedestal / Objeto 3D                                      | Janela Externa                                  | Terminal HTML Reutilizado                                                                             | Alternativa Modo Simples                                            |
| :-- | :------------------------------------ | :--------------------- | :--------------- | :-------------------------------------------- | :--------------------------------- | :----------------------- | :-------------------------------------------------------- | :---------------------------------------------- | :---------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------ |
| `0` | **Ponte de Comando** (`ponte`)        | `/`                    | Centro           | `(0, 1.65, +2.0)`                             | `(0, 1.65, +2.5)`                  | `0.0 rad` (olhando `-Z`) | Console central + Astronauta guia (`nasa-astronaut.glb`)  | Estrelas + disco solar distante à frente        | Boas-vindas, atalhos do Mapa e briefing inicial                                                       | Lista simples da Home + links diretos                               |
| `1` | **Hoje no Espaço** (`hoje`)           | `/hoje`                | Bombordo (`-1`)  | `(-3.2, 1.75, -7.0)`                          | `(+0.9, 1.65, -5.6)`               | `+1.1 rad` (esquerda)    | Planeta com lua em miniatura + radar + luz de alerta real | Planeta âmbar-solar iluminado                   | `ApodSection`, `IssLiveSection`, `UpcomingLaunchesSection`, `AsteroidsSection`, `SpaceWeatherSection` | `/hoje` clássico + lista do Modo simples                            |
| `2` | **Universo** (`universo`)             | `/universo`            | Estibordo (`+1`) | `(+3.2, 1.75, -15.0)`                         | `(-0.9, 1.65, -13.6)`              | `-1.1 rad` (direita)     | Planeta azul + satélite natural                           | Planeta rochoso/oceânico                        | Índice de 46 objetos e fichas `lib/universe`                                                          | `/universo` e `/universo/[slug]`                                    |
| `3` | **Orrery** (`orrery`)                 | `/universo/orrery`     | Bombordo (`-1`)  | `(-3.2, 1.75, -23.0)`                         | `(+0.9, 1.65, -21.6)`              | `+1.1 rad`               | Anéis keplerianos concêntricos com corpos em movimento    | Planeta esmeralda-cêntrico                      | `OrreryExplorer` (data real 1800–2050, escala real, tempo-luz)                                        | `/universo/orrery` em modo tabela/2D                                |
| `4` | **Missões 3D** (`missoes`)            | `/universo/missoes`    | Estibordo (`+1`) | `(+3.2, 1.75, -31.0)`                         | `(-0.9, 1.65, -29.6)`              | `-1.1 rad`               | Baia/vitrine com modelos GLB oficiais NASA                | Lua/corpo cinzento metálico                     | `MissionModelViewer` + catálogo das 7 missões GLB                                                     | `/universo/missoes` lista com ficha técnica                         |
| `5` | **Vizinhança Estelar** (`vizinhanca`) | `/universo/vizinhanca` | Bombordo (`-1`)  | `(-3.2, 1.75, -39.0)`                         | `(+0.9, 1.65, -37.6)`              | `+1.1 rad`               | Nuvem esférica de estrelas ICRS                           | Estrela alaranjada próxima                      | Mapa estelar 3D ICRS + anéis de distância                                                             | Tabela ordenável de estrelas (`<= 500 al`)                          |
| `6` | **Galáxias** (`galaxias`)             | `/universo/galaxias`   | Estibordo (`+1`) | `(+3.2, 1.75, -47.0)`                         | `(-0.9, 1.65, -45.6)`              | `-1.1 rad`               | Espiral logarítmica de pontos estelares                   | Galáxia distante em roxo-azul                   | Catálogo das 12 galáxias + diagrama logarítmico                                                       | `/universo/galaxias` e `/universo/galaxias/[slug]`                  |
| `7` | **Exoplanetas** (`exoplanetas`)       | `/exoplanetas`         | Bombordo (`-1`)  | `(-3.2, 1.75, -55.0)`                         | `(+0.9, 1.65, -53.6)`              | `+1.1 rad`               | Esfera com órbita excêntrica                              | Exoplaneta ciano com terminador                 | `ExoplanetsCatalog` (NASA TAP) + esferas GLSL                                                         | `/exoplanetas` tabela + `/exoplanetas/[slug]`                       |
| `8` | **Quiz (Simulador)** (`quiz`)         | `/quiz`                | Estibordo (`+1`) | `(+3.2, 1.75, -63.0)`                         | `(-0.9, 1.65, -61.6)`              | `-1.1 rad`               | Console de treino geométrico + astronauta instrutor       | Gigante com anéis dourados pela janela          | `KnowledgeQuizHub` (4 categorias, cálculo server-side, Supabase)                                      | `/quiz` HTML acessível por teclado                                  |
| `9` | **Sobre (Diário de Bordo)** (`sobre`) | `/sobre`               | Bombordo (`-1`)  | `(-3.2, 1.75, -71.0)`                         | `(+0.9, 1.65, -69.6)`              | `+1.1 rad`               | Livro/placa de telemetria institucional                   | Mundo crepuscular distante                      | Créditos, APIs, licenças e aviso de independência NASA                                                | `/sobre` clássico                                                   |
| `★` | **Cúpula · Sistema Solar** (`cupula`) | `/sistema-solar`       | Fim (`-Z`)       | `(0, 1.65, -78.0)` → Cena Orbital `(0, 0, 0)` | `(0, 15, 46)` olhando `(0, 0, 0)`  | `0.0 rad`                | Visão panorâmica de dobra para o Sistema Solar            | **Janela da Cúpula** full-frame (`border: 1px`) | Console lateral por planeta (lido de `lib/universe` + rótulo ilustração)                              | Botão **Modo simples** + link para `/universo` e `/universo/orrery` |

---

## 4. Diagrama do Grafo de Navegação e Estados da Cúpula

```mermaid
flowchart TD
    P["0 · Ponte de Comando (/) · z=+2.5"] --> D1{{"Porta 1 · Eclusa (z=-2.0)<br/>bloqueia se abertura < 0.8"}}
    D1 --> S1["1 · Hoje (/hoje) · z=-7"]
    S1 --> S2["2 · Universo (/universo) · z=-15"]
    S2 --> S3["3 · Orrery (/universo/orrery) · z=-23"]
    S3 --> S4["4 · Missões 3D (/universo/missoes) · z=-31"]
    S4 --> S5["5 · Vizinhança (/universo/vizinhanca) · z=-39"]
    S5 --> S6["6 · Galáxias (/universo/galaxias) · z=-47"]
    S6 --> S7["7 · Exoplanetas (/exoplanetas) · z=-55"]
    S7 --> S8["8 · Quiz (/quiz) · z=-63"]
    S8 --> S9["9 · Sobre (/sobre) · z=-71"]
    S9 --> D2{{"Porta 2 · Cúpula (z=-77.0)<br/>atravessar ou [E]"}}
    D2 -->|"normal: FOV 70°→140° + riscos + clarão"| C1["★ Cúpula · Sistema Solar (/sistema-solar)"]
    D2 -->|"prefers-reduced-motion: corte direto"| C1
    C1 -->|"Clique/Enter em planeta"| C2["Planeta em Foco (lado iluminado · arraste gira · ficha)"]
    C2 -->|"Esc ou ← Voltar"| C1
    C1 -->|"Esc ou ← Voltar à nave"| S9
```

---

## 5. Regras de Navegação por URL e Modo Simples

1. **Sincronia bidirecional URL ⇄ Estação:** entrar diretamente em `/exoplanetas` ou `/hoje` abre o canvas único persistente já posicionado no ponto de câmera da estação correspondente, com o terminal aberto (sem obrigar o visitante a atravessar o corredor inteiro). Clicar no **Mapa da Nave** inicia caminhada automática curva até a estação e atualiza a rota via Next Router.
2. **Anúncio acessível (`aria-live="polite"`):** toda troca de sala ou entrada na Cúpula atualiza uma região `sr-only` (`"Você chegou em: <Nome da Estação>"`) e atualiza `aria-current="true"` no item correspondente do mapa.
3. **Modo simples universal:** botão sempre visível no HUD superior direito (`Modo simples`). Ativa a exibição direta em HTML clássico sem WebGL — e também entra automaticamente caso o navegador não suporte WebGL ou ocorra perda de contexto GPU.
