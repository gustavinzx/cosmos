# Cosmos — Design System v5 ("HQ Espacial / Estúdio Ilustrado")

> **Fonte única da verdade visual do Cosmos.** Todos os tokens numéricos, paletas, raios, escalas de espaço, `z-index` e durações deste documento são espelhados em [`lib/design/tokens.ts`](lib/design/tokens.ts) e validados automaticamente por `npm run check:tokens` e [`lib/design/tokens.test.ts`](lib/design/tokens.test.ts).

---

## 1. Direção Visual & Referências Pesquisadas (Design 5.0)

Todo o ecossistema Cosmos — a **Nave 3D**, a **Cúpula do Sistema Solar**, o **Explorador 3D**, o **Orrery**, os **Exoplanetas**, o **Dashboard Hoje**, o **Quiz 3D**, a **Navbar**, o **Footer** e o **Fundo Estrelado** — fala a mesma linguagem de **ilustração científica / quadrinho espacial (HQ / animação 2D+3D)**:

- **Kurzgesagt – In a Nutshell:** fundo índigo-crepúsculo vibrante (`#121033`), nebulosas em camadas planas pastéis, formas geométricas limpas, estrelinhas desenhadas de 4 pontas (`✦`) e acentos quentes super legíveis (`#FF7A4D`, `#FFB830`, `#7DD3FC`).
- **Outer Wilds & Sable / Moebius (_Ligne Claire_):** interior de nave aconchegante e "habitado" (painéis marfim-creme, botões táteis coloridos, alavanca de dobra, cadeira de piloto, pôsteres científicos nas paredes, caixas de carga, plantinha espacial, xícara flutuando), sombreamento em bandas cel-shaded (`MeshToonMaterial`) e contornos nítidos em nanquim (`#09071A` / `#14102B`).
- **Neo-Brutalist Comic UI:** bordas sólidas em nanquim (`2.5px solid #09071A`), sombras deslocadas sem desfoque (`4px–5px 0 #09071A`), retícula sutil de quadrinhos (pontos Ben-Day), botões táteis que afundam ao clicar e selos/adesivos de dados científicos.
- **Modelos 3D Oficiais da NASA:** 12 modelos `.glb` reais de Domínio Público (`NASA-3D-Resources`) integrados como acervo de museu vivo dentro da nave ilustrada.

---

## 2. Paleta de Cores (Contraste WCAG 2.1 AA/AAA Validado)

| Papel                      | Token                   | Variável CSS            | Hex                               | Uso Principal                                                        |
| :------------------------- | :---------------------- | :---------------------- | :-------------------------------- | :------------------------------------------------------------------- |
| **Fundo — Crepúsculo**     | `cosmos-night`          | `--cosmos-night`        | `#121033`                         | Base global do céu ilustrado e cenas 3D                              |
| **Nanquim (Contorno)**     | `cosmos-ink`            | `--cosmos-ink`          | `#09071A`                         | Contornos grossos (`2.5px`), sombras deslocadas e texto sobre botões |
| **Superfície (Cartão HQ)** | `cosmos-surface`        | `--cosmos-surface`      | `#1E1B4B`                         | Painéis, terminais, tabelas, navbar e cartões                        |
| **Superfície Elevada**     | `cosmos-elevated`       | `--cosmos-elevated`     | `#2A2663`                         | Hover tátil e estado ativo secundário                                |
| **Linha Estrutural**       | `cosmos-line`           | `--cosmos-line`         | `#433D8B`                         | Divisórias internas e grades de tabela                               |
| **Linha Forte**            | `cosmos-line-strong`    | `--cosmos-line-strong`  | `#635CC7`                         | Realce interno de molduras e inputs                                  |
| **Papel Claro (Texto)**    | `cosmos-text`           | `--cosmos-text`         | `#FFFDF5`                         | Texto principal branco-creme (AAA)                                   |
| **Texto Secundário**       | `cosmos-text-muted`     | `--cosmos-text-muted`   | `#C7C4EC`                         | Descrições e metadados (AAA)                                         |
| **Papel HQ (Creme)**       | `cosmos-cream`          | `--cosmos-cream`        | `#F7F0DF`                         | Placas da nave, balões de fala e cartazes                            |
| **Ouro Solar**             | `cosmos-gold`           | `--cosmos-gold`         | `#FFB830`                         | Portas da nave, anéis de foco, estrelas e destaques                  |
| **Coral Ignição (CTA)**    | `cosmos-ignition`       | `--cosmos-ignition`     | `#FF7A4D`                         | Ação primária com texto `#09071A` (7,77:1 AAA)                       |
| **Ciano Celeste**          | `cosmos-cold`           | `--cosmos-cold`         | `#7DD3FC`                         | Gráficos, telemetria espacial, água e dados frios                    |
| **Sucesso / Alerta / Av.** | `success/alert/warning` | `--cosmos-success` etc. | `#4ADE80` / `#F87171` / `#FACC15` | Estados reais de dados NASA/NOAA e Quiz                              |

---

## 3. Tipografia Ilustrada (`next/font/google`)

- **Títulos e Botões (`--font-display`):** **`Fredoka`** (`500`, `600`, `700`) — arredondada, carismática e expressiva, com sombra sólida de nanquim (`2px–3px 0 #09071A`) em `h1`/`h2`.
- **Texto e Interface (`--font-sans`):** **`Nunito`** (`400`, `500`, `600`, `700`, `800`) — terminais suaves que harmonizam com `Fredoka` e mantêm excelente leitura científica em português.
- **Dados, HUD e Selos (`--font-mono`):** **`Space Mono`** (`400`, `700`) — personalidade retrô de quadrinhos / console espacial para números, datas UTC, coordenadas e rótulos (`medido`, `estimado`, `ilustração`).

---

## 4. Acessibilidade e Desempenho

- Contraste WCAG 2.1 AA/AAA testado automaticamente em `lib/design/tokens.test.ts`.
- `prefers-reduced-motion` pausa estrelas cadentes, deriva do céu ilustrado, animações da nave, balanço da câmera e efeito de dobra.
- Modo leve (`liteMode`) reduz DPR, nebulosas e complexidade geométrica mantendo a experiência fluida.

---

## 5. Voz da Nave & Auditoria Automática (Estágio M8)

- **Tom de voz:** computador de bordo seco, técnico, preciso e com humor discreto (ex.: _"Gravidade opcional"_, _"Zero chutes; cada número traz origem"_).
- **Proibições:** sem clichês de marketing genéricos (`experiência 3D imersiva`, `descubra os mistérios`, `jornada inesquecível`, `revolucionário`, `explore o universo em 3D`, etc.).
- **Validação automática (`npm run audit:style`):** verifica em `app/` e `components/` zero cores hexadecimais hardcoded fora dos tokens, zero fontes legadas e zero clichês de marketing — integrado ao CI em `.github/workflows/ci.yml`.

---

## 6. Mapa de Capturas de Evolução (`docs/screens/`)

- `docs/screens/m1/` — HUD de fileira única, menu Config e responsividade mobile
- `docs/screens/m2/` — Direção de arte da nave, piso sem moiré e sinalização por ala
- `docs/screens/m3/` — Sistema Solar único, foguete iluminado, sondas e 12 galáxias
- `docs/screens/m4/` — Enciclopédia (433 verbetes) e 30 Arquivos Classificados
- `docs/screens/m5/` — Códice, emblemas, 4 mini-jogos e Meu Céu
- `docs/screens/m6/` — Sala ao Vivo (Supabase Realtime + pontuação no servidor) e Esquadrão sem chat livre
- `docs/screens/m7/` — Página 404 "Sinal perdido" (Apollo 13) e Diário de Easter Eggs (20 segredos)
- `docs/screens/m8/` — Capturas finais de entrega desktop (`1440×900`) e mobile (`390×844`)
