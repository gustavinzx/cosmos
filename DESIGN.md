# Cosmos — Design System v4 ("Nave")

> **Fonte única da verdade visual do Cosmos.** Todos os tokens numéricos, paletas, raios, escalas de espaço, `z-index` e durações deste documento são espelhados em [`lib/design/tokens.ts`](lib/design/tokens.ts) e validados automaticamente por `npm run check:tokens` e [`lib/design/tokens.test.ts`](lib/design/tokens.test.ts).

---

## 1. Direção Visual — "Nave" (Design 4.0)

O Cosmos passa a ser **o interior estilizado de uma nave espacial de observação**:

- **Casco e arquitetura:** superfícies azul-noite profundo (`#0B0A1F` e `#13122B`), painéis chanfrados com juntas estruturais, vigas e tubulações no teto, tiras finas de luz emissiva, portas deslizantes de duas folhas emolduradas em **Ignição (`#FF7A4D`)** e uma faixa guia no piso conduzindo até a **Cúpula de Observação**.
- **Onde mora a cor:** a cor viva vem de **fora** pelas janelas (planetas, Sol, estrelas e nebulosas) e dos objetos nos pedestais; o interior permanece técnico, escuro e quieto para dar protagonismo aos dados científicos e à exploração em primeira pessoa.
- **Um único acento de interação:** laranja **Ignição (`#FF7A4D`)** comanda ações primárias, foco, portas e o marcador da sala atual. Verde (`#4ADE80`), âmbar (`#FACC15`) e vermelho (`#F87171`) aparecem apenas como estados reais de dados (ex.: alerta de erupção solar M/X ou CME). **Zero gradientes e zero glow** em botões, bordas ou títulos de interface.
- **Janela da Cúpula:** moldura de vidro escura com borda fina (`1px`), sem painéis cobrindo o centro da vista do Sistema Solar.

---

## 2. Anti-padrões Proibidos

Para manter identidade autoral e consistência entre todas as estações e terminais:

1. **Múltiplos acentos competindo** (nunca usar azul/ciano para links ou botões primários).
2. **Gradientes na interface** (em texto, botões, bordas ou cards) — gradientes pertencem apenas ao interior das cenas 3D e shaders planetários.
3. **Sombras coloridas ou glow artificial** em botões, abas, cards ou painéis.
4. **Pílulas decorativas (`rounded-full`)** em botões, filtros, abas ou badges com bolinha decorativa nos terminais da Nave (usar raios técnicos `4px` / `10px` / `12px`).
5. **Serifa (`Playfair`, `Georgia`, `font-serif`)** e títulos com cara de landing page SaaS.
6. **Cores hexadecimais ou fontes hardcoded** fora de `lib/design/tokens.ts`.
7. **Cópia de código, modelos ou arte** de templates ou referências; toda implementação é autoral ou asset com licença verificada (`CC0`, `CC BY 4.0` ou `NASA Public Domain`).

---

## 3. Paleta de Cores (Contraste WCAG 2.1 AA/AAA Validado)

| Papel                      | Token                   | Variável CSS              | Hex       | Contraste Verificado (WCAG 2.1)                                         |
| :------------------------- | :---------------------- | :------------------------ | :-------- | :---------------------------------------------------------------------- |
| **Fundo — Noite**          | `cosmos-night`          | `--cosmos-night`          | `#0B0A1F` | Base global e casco externo                                             |
| **Superfície (Painéis)**   | `cosmos-surface`        | `--cosmos-surface`        | `#13122B` | Terminais, barras, mapa da nave e superfícies internas                  |
| **Superfície Elevada**     | `cosmos-elevated`       | `--cosmos-elevated`       | `#1B193B` | Hover discreto e linha selecionada                                      |
| **Linha (`1px`)**          | `cosmos-line`           | `--cosmos-line`           | `#2A2850` | Bordas secas e divisórias estruturais                                   |
| **Linha Forte**            | `cosmos-line-strong`    | `--cosmos-line-strong`    | `#3E3B70` | Contorno enfatizado de inputs e botões secundários                      |
| **Texto Principal**        | `cosmos-text`           | `--cosmos-text`           | `#F4F2FB` | **17,58:1** em Noite / **16,48:1** em Superfície (AAA)                  |
| **Texto Secundário**       | `cosmos-text-muted`     | `--cosmos-text-muted`     | `#B5B1CC` | **9,40:1** em Noite / **8,81:1** em Superfície (AAA)                    |
| **Acento Único — Ignição** | `cosmos-ignition`       | `--cosmos-ignition`       | `#FF7A4D` | **7,56:1** em Noite / **7,09:1** em Superfície (AAA)                    |
| **Ignição Hover**          | `cosmos-ignition-hover` | `--cosmos-ignition-hover` | `#FF916B` | **8,96:1** com texto `#0B0A1F` (AAA)                                    |
| **Dados Frios**            | `cosmos-cold`           | `--cosmos-cold`           | `#7DD3FC` | **11,69:1** em Noite (AAA) — **exclusivo para gráficos/distância/frio** |
| **Sucesso**                | `cosmos-success`        | `--cosmos-success`        | `#4ADE80` | **11,19:1** em Noite / **10,49:1** em Superfície (AAA)                  |
| **Alerta / Erro**          | `cosmos-alert`          | `--cosmos-alert`          | `#F87171` | **7,05:1** em Noite / **6,61:1** em Superfície (AA/AAA)                 |
| **Atenção**                | `cosmos-warning`        | `--cosmos-warning`        | `#FACC15` | **12,73:1** em Noite / **11,93:1** em Superfície (AAA)                  |

### Regras Invioláveis de Cor

- **Texto em botão primário Ignição (`#FF7A4D`):** deve usar **sempre** `#0B0A1F` em negrito (**7,56:1 AAA**). Texto branco `#F4F2FB` sobre `#FF7A4D` resulta em `2,33:1` (reprovado em AA) e é proibido.
- **Restrição de `#7DD3FC` (Dados Frios):** permitido exclusivamente em gráficos, temperaturas baixas e medições de distância. **Nunca** usar em links, botões ou acentos de interface.

---

## 4. Tipografia (Decisão Final Registrada no Estágio N0)

Conjunto oficial validado para português em `docs/specimen.png` (`"Ação, coração, órbita, Júpiter, À, Ã, Õ, ü"`), carregado via `next/font/google`:

- **Títulos:** **`Unbounded`** (`--font-display`, pesos `500`, `600`, `700`) — geométrica, larga e marcante em letreiros das estações e cabeçalhos de terminal.
- **Texto e interface:** **`DM Sans`** (`--font-sans`, pesos `400`, `500`, `600`, `700`) — excelente legibilidade em português e ritmo confortável dentro dos terminais.
- **Dados, HUD e coordenadas:** **`JetBrains Mono`** (`--font-mono`, pesos `400`, `500`, `600`) — `tabular-nums`, zero cortado, unidades, datas UTC, coordenadas ICRS e rótulos de origem (`medido`, `estimado`, `ilustração`).

### Escala Tipográfica

| Nível          | Família          | Tamanho (Mobile → Desktop)               | Altura | Tracking   | Uso                                   |
| :------------- | :--------------- | :--------------------------------------- | :----- | :--------- | :------------------------------------ |
| **Display**    | `Unbounded`      | `2.5rem` → `4.5rem` (`40px`–`72px`)      | `1.04` | `-0.03em`  | Ponte de comando / Cúpula / contagem  |
| **H1**         | `Unbounded`      | `1.875rem` → `3rem` (`30px`–`48px`)      | `1.10` | `-0.025em` | Título principal de estação/terminal  |
| **H2**         | `Unbounded`      | `1.375rem` → `2rem` (`22px`–`32px`)      | `1.18` | `-0.02em`  | Seções editoriais e perguntas do quiz |
| **H3**         | `DM Sans`        | `1.0625rem` → `1.25rem` (`17px`–`20px`)  | `1.30` | `-0.01em`  | Subtítulos e cartões do Modo simples  |
| **Body Lead**  | `DM Sans`        | `1.0625rem` → `1.125rem` (`17px`–`18px`) | `1.60` | `0`        | Resumo introdutório de estação        |
| **Body**       | `DM Sans`        | `0.9375rem` → `1rem` (`15px`–`16px`)     | `1.65` | `0`        | Conteúdo educativo em HTML            |
| **Telemetria** | `JetBrains Mono` | `1rem` → `1.375rem` (`16px`–`22px`)      | `1.20` | `-0.02em`  | Métricas, altitudes, velocidades      |
| **Meta**       | `JetBrains Mono` | `0.75rem` (`12px`)                       | `1.45` | `+0.02em`  | Créditos, licenças, origem dos dados  |

---

## 5. Grade, Espaçamento, Raios e Camadas (`z-index`)

- **Escala de espaçamento:** múltiplos estritos de `4px` / `8px` (`4, 8, 12, 16, 24, 32, 48, 64, 80, 96 px`).
- **Grade:** 12 colunas em desktop, largura máxima de **`1200px`** para conteúdo e **`720px`** para leitura contínua; terminais laterais em desktop (`min(440px, 100%)`) e folha inferior no mobile.
- **Raios oficiais:**
  - `tag`: **`4px`** (etiquetas técnicas funcionais: `medido`, `estimado`, `ilustração`, `modelo oficial`)
  - `control`: **`10px`** (botões, inputs, selects, botões do mapa, D-pad mobile)
  - `panel`: **`12px`** (terminais, painéis HUD, modais e vitrines)
- **Hierarquia única de `z-index` (`COSMOS_Z_INDEX`):**
  `0` Starfield base · `1` Canvas WebGL único · `10` Conteúdo / Modo simples · `15` Limite máximo de `<Html>` 3D · `20` HUD sobre cena (mapa, D-pad, projeções de planetas) · `30` Terminais laterais · `40` Barra superior · `50` Drawer mobile / diálogos · `60` Skip link focado · `65` Retícula de observação · `70` Efeito de clarão/dobra.

---

## 6. Movimento, Acessibilidade e Orçamento de Desempenho (3D + Assets)

- **Um único `<Canvas>` persistente** no interior da nave; carregamentos de GLB sob demanda via `useGLTF`/`Suspense`, pré-carregando apenas a estação vizinha.
- **Orçamento estrito:** interior inicial `< ~3 MB`, `< ~6 MB` por estação, **`≤ 2 MB` por planeta/lua** e **`≤ 3 MB` por missão** (`lib/assets/manifest.ts` valida automaticamente via `node --test` e falha o build em caso de excesso ou licença inválida).
- **Licenças permitidas para modelos 3D:** apenas `CC0`, `CC BY 4.0` e `NASA Public Domain` (registrados em [`docs/CREDITOS.md`](docs/CREDITOS.md) e exibidos nos terminais e `/sobre`).
- **Acessibilidade e `prefers-reduced-motion`:** todo conteúdo existe em HTML (terminais e **Modo simples** sempre acessível); áudio opcional desligado por padrão; `aria-live="polite"` ao trocar de sala; `prefers-reduced-motion` substitui caminhada, dobra e voo de câmera por cortes simples sem balanço de cabeça nem riscos luminosos.
- **Metas Lighthouse:** Performance `90+` desktop / `80+` mobile; Acessibilidade `95+`.
