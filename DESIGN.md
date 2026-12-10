# Cosmos — Design System v3 ("Embarque")

> **Fonte única da verdade visual do Cosmos.** Todos os tokens numéricos, paletas, raios, escalas de espaço, `z-index` e durações deste documento são espelhados em [`lib/design/tokens.ts`](lib/design/tokens.ts) e validados automaticamente por `npm run check:tokens` e `lib/design/tokens.test.ts`.

---

## 1. Direção Visual — "Embarque"

O Cosmos é uma viagem que começa na superfície de um planeta rochoso ao entardecer, com um astronauta e um foguete em primeiro plano. Ao clicar em **"Embarcar"**, o astronauta entra no foguete, a contagem regressiva termina e a câmera parte rumo ao Sistema Solar.

**Princípio central:** a **cor mora nas cenas e nas imagens** (o céu em degradê do entardecer, os planetas, as fotografias espaciais); a **interface é quieta** — superfícies escuras em azul-índigo profundo, linhas estruturais finas de `1px`, tipografia geométrica forte e **um único acento de cor (Ignição)** comandando a hierarquia.

---

## 2. Anti-padrões Proibidos

Para manter identidade autoral e harmonia entre todas as rotas, estão **proibidos**:

1. **Múltiplos acentos competindo** (nunca misturar ciano, branco luminoso, azul e âmbar para ações/links).
2. **Gradientes na interface** (em texto, botões, bordas ou cards) — gradientes existem **apenas dentro das cenas** (céu, atmosfera, chama).
3. **Sombras coloridas e glow** em botões, abas, cards ou painéis.
4. **Pílulas decorativas (`rounded-full`)** em botões, filtros, abas ou badges com bolinha colorida.
5. **Serifa Playfair** e rótulos em caixa alta com espaçamento exagerado acima de todo título.
6. **Grades simétricas de 4 cards idênticos** ou checklists decorativos de ícones (como na página Sobre).
7. **Cores hexadecimais ou famílias tipográficas hardcoded** fora de `lib/design/tokens.ts`.
8. **Cópia de arte, código ou componentes prontos** de bibliotecas de template (Aceternity UI, 21st.dev, Stitch, Subframe) ou de referências visuais.

---

## 3. Paleta de Cores (Contraste WCAG 2.1 AA/AAA Validado)

| Papel                      | Token                   | Variável CSS              | Hex       | Contraste Verificado (WCAG 2.1)                                             |
| :------------------------- | :---------------------- | :------------------------ | :-------- | :-------------------------------------------------------------------------- |
| **Fundo — Noite**          | `cosmos-night`          | `--cosmos-night`          | `#0B0A1F` | Base global da aplicação                                                    |
| **Superfície (Painéis)**   | `cosmos-surface`        | `--cosmos-surface`        | `#13122B` | Painéis, tabelas e barras estruturais                                       |
| **Superfície Elevada**     | `cosmos-elevated`       | `--cosmos-elevated`       | `#1B193B` | Hover discreto e linhas selecionadas                                        |
| **Linha (`1px`)**          | `cosmos-line`           | `--cosmos-line`           | `#2A2850` | Bordas e divisórias estruturais                                             |
| **Linha Forte**            | `cosmos-line-strong`    | `--cosmos-line-strong`    | `#3E3B70` | Contorno de foco/hover em inputs e botões secundários                       |
| **Texto Principal**        | `cosmos-text`           | `--cosmos-text`           | `#F4F2FB` | **17,58:1** em Noite / **16,48:1** em Superfície (AAA)                      |
| **Texto Secundário**       | `cosmos-text-muted`     | `--cosmos-text-muted`     | `#B5B1CC` | **9,40:1** em Noite / **8,81:1** em Superfície (AAA)                        |
| **Acento Único — Ignição** | `cosmos-ignition`       | `--cosmos-ignition`       | `#FF7A4D` | **7,56:1** em Noite / **7,09:1** em Superfície (AAA)                        |
| **Ignição Hover**          | `cosmos-ignition-hover` | `--cosmos-ignition-hover` | `#FF916B` | **8,96:1** com texto `#0B0A1F` (AAA)                                        |
| **Dados Frios**            | `cosmos-cold`           | `--cosmos-cold`           | `#7DD3FC` | **11,69:1** em Noite (AAA) — **somente gráficos e valores frios/distância** |
| **Sucesso**                | `cosmos-success`        | `--cosmos-success`        | `#4ADE80` | **11,19:1** em Noite / **10,49:1** em Superfície (AAA)                      |
| **Alerta / Erro**          | `cosmos-alert`          | `--cosmos-alert`          | `#F87171` | **7,05:1** em Noite / **6,61:1** em Superfície (AA/AAA)                     |
| **Atenção**                | `cosmos-warning`        | `--cosmos-warning`        | `#FACC15` | **12,73:1** em Noite / **11,93:1** em Superfície (AAA)                      |

### Regras Invioláveis de Cor

- **Texto em botão primário Ignição (`#FF7A4D`):** deve usar **sempre** `#0B0A1F` em negrito (**7,56:1 AAA**). Texto branco `#F4F2FB` sobre `#FF7A4D` resulta em `2,33:1` (reprovado em AA) e é proibido.
- **Restrição de `#7DD3FC` (Dados Frios):** permitido exclusivamente em gráficos, temperaturas baixas e medições de distância. **Nunca** usar em links, botões, sublinhados ou rótulos de interface.
- **Gradientes de cena (exclusivos do diorama 3D):** horizonte do entardecer de índigo `#121036` → magenta `#5B235D` → coral `#E86B58` dentro do shader de cúpula celeste.

---

## 4. Tipografia

Duas famílias de texto + uma de dados, carregadas via `next/font/google`:

- **Conjunto escolhido e validado em PT-BR (`docs/specimen.png`):**
  - **Títulos:** `Unbounded` (`--font-display`) — larga, geométrica, forte, alinhada à estética de pôster espacial estilizado. Validada no specimen real (`"Ação, coração, órbita, Júpiter, À, Ã, Õ, ü"`): cedilha, til, agudo, crase e trema renderizam com desenho nativo, alinhamento correto e sem corte de linha.
  - **Texto e interface:** `DM Sans` (`--font-sans`) — legibilidade limpa em português e excelente ritmo em parágrafos e controles.
  - **Dados e coordenadas:** `JetBrains Mono` (`--font-mono`) — números tabulares (`tabular-nums`), zero cortado, unidades, datas UTC, coordenadas ICRS e telemetria.
- **Alternativa testada e descartada (`Sora` + `Inter` + `IBM Plex Mono`):** também apresentou boa cobertura de diacríticos em `docs/specimen.png`, porém com menor personalidade geométrica nos títulos grandes; mantida apenas no comparativo da rota dev `/design`.

### Escala Tipográfica

| Nível          | Família          | Tamanho (Mobile → Desktop)               | Altura | Tracking   | Uso                                    |
| :------------- | :--------------- | :--------------------------------------- | :----- | :--------- | :------------------------------------- |
| **Display**    | `Unbounded`      | `2.5rem` → `4.5rem` (`40px`–`72px`)      | `1.04` | `-0.03em`  | Abertura "Cosmos" e contagem `3, 2, 1` |
| **H1**         | `Unbounded`      | `1.875rem` → `3rem` (`30px`–`48px`)      | `1.10` | `-0.025em` | Título principal de página             |
| **H2**         | `Unbounded`      | `1.375rem` → `2rem` (`22px`–`32px`)      | `1.18` | `-0.02em`  | Seções editoriais e perguntas do quiz  |
| **H3**         | `DM Sans`        | `1.0625rem` → `1.25rem` (`17px`–`20px`)  | `1.30` | `-0.01em`  | Cabeçalhos de painel e subitens        |
| **Body Lead**  | `DM Sans`        | `1.0625rem` → `1.125rem` (`17px`–`18px`) | `1.60` | `0`        | Resumo de abertura                     |
| **Body**       | `DM Sans`        | `0.9375rem` → `1rem` (`15px`–`16px`)     | `1.65` | `0`        | Prosa educativa e explicações          |
| **Telemetria** | `JetBrains Mono` | `1rem` → `1.375rem` (`16px`–`22px`)      | `1.20` | `-0.02em`  | Métricas e valores medidos             |
| **Meta**       | `JetBrains Mono` | `0.75rem` (`12px`)                       | `1.45` | `+0.02em`  | Créditos, unidades, datas, coordenadas |

---

## 5. Grade, Espaçamento, Raios e Camadas (`z-index`)

- **Escala de espaçamento:** múltiplos estritos de `4px` / `8px` (`4, 8, 12, 16, 24, 32, 48, 64, 80, 96 px`).
- **Grade:** 12 colunas em desktop, largura máxima de **1200 px** para conteúdo e **720 px** para blocos de leitura contínua.
- **Raios oficiais:**
  - `tag`: **`4px`** (etiquetas técnicas estritamente funcionais, ex.: `PHA`, `Conceito artístico`)
  - `control`: **`10px`** (botões, inputs, selects, abas)
  - `panel`: **`12px`** (painéis, tabelas emolduradas, modais)
- **Superfícies:** fundo sólido/semi-opaco `#13122B` com borda `1px` `#2A2850`, **sem** sombra colorida ou glow.
- **Hierarquia única de `z-index` (`COSMOS_Z_INDEX`):**
  - `0` Starfield base · `1` Canvas WebGL 3D · `10` Conteúdo de página · `15` Limite máximo de `<Html>` em cenas 3D (`zIndexRange={[15, 0]}`) · `20` HUD sobre cena · `30` Painéis laterais · `40` Navbar fixa · `50` Drawer mobile / diálogos · `60` Skip link focado · `65` Retícula de observação · `70` Overlay de viagem/embarque.

---

## 6. Componentes Base e Navegação

- **Botão primário:** fundo sólido Ignição `#FF7A4D`, texto `#0B0A1F` em negrito, raio `10px`, sem glow, foco visível `2px` com offset `2px`.
- **Botão secundário:** fundo transparente / `#13122B`, borda `1px` `#2A2850` (hover `#3E3B70`), texto `#F4F2FB`, raio `10px`.
- **Ícones:** um único conjunto (**Lucide**), usado exclusivamente com função de interface (navegação, controles de tempo/câmera, fechar, som/modo leve).
- **Navegação principal (6 itens limpos, sem botão duplicado no topo):**
  `Início` · `Sistema Solar` · `Hoje` · `Universo` _(agrupa Exoplanetas, Galáxias, Missões e Mapa Estelar)_ · `Quiz` · `Sobre`.

---

## 7. Tratamento Único de Imagens e Honestidade Visual

- **Proporções padronizadas por tipo:** destaque editorial `16:9`, painéis secundários `4:3`, retratos de missão/objeto `1:1`.
- **Harmonização cromática:** leve véu índigo nas sombras (`rgba(11, 10, 31, 0.22)` em modo multiply/overlay discreto) para unificar fotografias de telescópios, sondas e conceitos artísticos no mesmo universo cromático.
- **Crédito e fidelidade:** crédito sempre em `JetBrains Mono` no canto inferior; toda ilustração ou arte da NASA deve exibir o rótulo **`Conceito artístico`**; dados estimados nunca são apresentados como medição direta.

---

## 8. Regras de Movimento

Tokens centralizados em `lib/design/tokens.ts` (`COSMOS_MOTION`) e espelhados em `lib/motion.ts`:

- **Durações:** `fast: 140ms`, `normal: 240ms`, `page: 280ms`, `reveal: 320ms`, `travel: 950ms`.
- **Easings:** padrão `[0.22, 1, 0.36, 1]` e saída rápida `[0.16, 1, 0.3, 1]`.
- **Função acima de enfeite:** apenas `opacity` e `transform` animam em UI; sequências cinematográficas ("Embarque" e viagem entre destinos) são sempre puláveis (botão + `Esc`).
- **`prefers-reduced-motion` e "Modo leve":** eliminam deriva automática, tremor de câmera, partículas e transições longas; no "Modo leve", o diorama da abertura é substituído por composição estática equivalente.

---

## 9. Cenas 3D, Narrativa e Orçamento de Desempenho

- **Canvas WebGL único e persistente** quando em exploração; `dpr` limitado (`[1, 1.5]`), pausa automática quando fora da viewport ou em aba oculta.
- **Abertura "Embarque" (Estágio H2):** diorama estilizado carregado sob demanda na Home (`dynamic import`, `ssr: false`), sequência completa na primeira visita (~8–10 s, pulável) e versão curta (~2 s) nas seguintes, com opção **"Rever abertura"**.
- **Astronauta como personagem (não como "modo"):** presente na abertura, como guia discreto recolhível nos painéis informativos e como companheiro reativo no Quiz.
- **Sistema Solar unificado (Estágio H3):** modos **Sistema Solar** (visão orbital + foco em planeta) e **Orrery em data real**; remoção de "Camadas 3D" e do modo "Astronauta 3D".
- **Créditos e licenças:** todo asset 3D, textura e fotografia deve ter autor, URL e licença registrados em `docs/CREDITOS.md` e em `/sobre`.
