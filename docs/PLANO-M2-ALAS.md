# Estágio M2 — Plano de Direção de Arte da Nave (por ala)

Objetivo: consolidar a identidade visual **cartoon sci-fi** da Nave-Observatório Cosmos com paleta disciplinada, piso sem moiré, regra dos 25%, arquitetura distinta por ala, estações com silhueta própria e excelente desempenho (meta 60+ FPS desktop, fallback `liteMode`).

> **Origem e licenças:** toda a arquitetura 3D, texturas procedurais em `CanvasTexture` e sinalizações descritas neste plano são de **autoria própria**, geradas em código, sem assets de terceiros sem licença verificada.

## 1. Paleta Disciplinada & Componentes UI

- **Base neutra:** índigo/azul-noite (`#121033`, `#1E1B4B`, `#2A2663`, nanquim `#09071A`, creme `#F7F0DF` / `#FFFDF5`).
- **Acentos (máx. 3 matizes por tela):**
  - **Ação:** Coral/Laranja (`#FF7A4D` / `cosmos-ignition`) — botões primários, portas/alertas mecânicos, telemetria de ação.
  - **Informação:** Ciano (`#7DD3FC` / `cosmos-cold`) — dados científicos, tubulações de O₂/água, projeções holográficas.
  - **Recompensa / XP:** Amarelo Solar (`#FFB830` / `cosmos-gold`) — estrelas, XP, travas de segurança e conquistas.
  - **Acerto / Erro:** Verde (`#4ADE80`) e Vermelho (`#F87171`) **somente** para feedback de acerto/erro, status nominal ou alerta solar crítico.
- **Componentes padronizados em `app/globals.css`:**
  - 3 chips: `.cosmos-chip-info`, `.cosmos-chip-action`, `.cosmos-chip-reward`.
  - 2 botões: `.cosmos-btn-primary` (ação sólida laranja) e `.cosmos-btn-secondary` (superfície índigo com borda).

## 2. Piso sem Moiré e Atlas Ilustrado (`lib/nave/ship-materials.ts`)

- Remoção total das barras finas repetitivas (`8px` a cada `24px`) e do `repeat(3.2, 32)` esticado.
- Novo `floorMap` (512×512) em 2×2 placas grandes de baixa frequência (`#233354` e `#283A5E`), juntas chanfradas suaves, micro-desgaste orgânico discreto (`alpha <= 0.045`), cantos cortados e rebites discretos, com `generateMipmaps = true`, `LinearMipmapLinearFilter` e `anisotropy = 8`.
- `wallMap` e `ceilingMap` com `repeat` proporcional e painéis chanfrados sem ruído de alta frequência.
- Nova função `createWingSignTexture(deckLabel, wingTitle, accentHex)` para placas arquitetônicas de parede em português.

## 3. Arquitetura por Ala (`components/game/ShipWingArchitectureScene.tsx`)

Todos os props respeitam os limites de caminhada (`OBSERVATORY_BOUNDS`) e **nunca** bloqueiam portas nem corredores. Luminárias de teto e braçadeiras usam `InstancedMesh` para reduzir draw calls.

| Ala                           | Placa em Português                        | Elementos Estruturais e Props                                                                                                                                                                                             |
| ----------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Praça Central (`DECK 00`)** | `DECK 00 · PRAÇA CENTRAL`                 | Anéis de piso disciplinados (ciano/laranja/ouro), colunas diagonais com conduítes verticais, molduras de eclusa com luzes de status nas 4 portas e **Elevador / Eclusa de Convés** (`DECK 00 / 01`) na diagonal nordeste. |
| **Ala Norte (`DECK 01`)**     | `DECK 01 · ALA NORTE · PORTAL DE DOBRA`   | Tubulações de propulsão paralelas com válvulas e flanges em laranja/ciano, cabos de energia convergindo para o Portal de Dobra e placas de aviso.                                                                         |
| **Ala Leste (`DECK 01`)**     | `DECK 01 · ALA LESTE · CIÊNCIAS & ESTUFA` | Módulos de estufa orbital com cúpulas de cultivo e plantas estilizadas, tubulação de O₂/água em ciano e bancadas laterais com caixas de amostras.                                                                         |
| **Ala Oeste (`DECK 01`)**     | `DECK 01 · ALA OESTE · HANGAR NASA 3D`    | Pórtico de ponte rolante/guindaste suspenso no teto (grafite + laranja de segurança), caixas de carga de missão e armários laterais com marcações de baia no piso.                                                        |
| **Ala Sul (`DECK 01`)**       | `DECK 01 · ALA SUL · OBSERVATÓRIO & QUIZ` | Estantes de arquivo iluminadas com módulos de livros/fitas de dados, painéis acústicos/luminosos enquadrando o espaço do Quiz.                                                                                            |

## 4. Estações Únicas (`SpaceObservatoryWorldScene.tsx`)

5 arquétipos distintos substituindo o pedestal cilíndrico repetido:

1. **`ponte`**: mesa holográfica octogonal larga (`8` lados) com saia chanfrada e aro ciano.
2. **`hoje`**: console meteorológico espacial com base retangular dupla e antena/sensor.
3. **`missoes`**: plataforma hexagonal de hangar (`6` lados) com sapatas de ancoragem.
4. **`quiz`**: cabine de treino com arco de console traseiro e coluna lateral de destaque.
5. **Demais (`universo`, `exoplanetas`, `galaxias`, `vizinhanca`, `sobre`)**: mesa holográfica/arquivo chanfrada com braços de suporte e anel de projeção ciano.

## 5. Desempenho & Fallback

- `InstancedMesh` para luminárias emissivas de teto e braçadeiras de tubulação.
- Props secundários pulados automaticamente quando `liteMode = true`.
- Descarte explícito (`dispose()`) de todas as `CanvasTexture` e geometrias criadas no unmount.
