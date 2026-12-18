# Relatório Go / No-Go — Estágio N1 (Corte Vertical "Nave")

**Branch:** `design/4.0-nave`  
**Decisão:** **GO** — Corte vertical validado ponta a ponta em build de produção (`http://localhost:3025`) em desktop (`1440×900`) e mobile (`390×844`), liberando o avanço para o Estágio N2.

---

## 1. Resumo do que foi entregue no Estágio N1

1. **Lógica do corredor e dados verificados (`lib/nave/vertical-slice.ts` + `lib/nave/vertical-slice.test.ts`):**
   - Limites do corredor em primeira pessoa (`CORRIDOR_BOUNDS`), portas deslizantes (`N1_DOORS`: Eclusa `z = -2.0` e Cúpula `z = -15.0`) com bloqueio físico enquanto a abertura for `< 0.8`, detecção automática de estação (`Ponte` e `Hoje no espaço`) e conversão de dados reais de erupções solares/CMEs em severidade do alerta da nave (`computeSolarAlertLevel`).
   - Dados dos 4 corpos da Cúpula (`Sol`, `Terra`, `Marte`, `Saturno`) consumidos diretamente da base verificada `lib/universe` (`medido`), com distâncias e proporções visuais rotuladas como `ilustração`.
   - 11 rotas clássicas preservadas e expostas no diretório `Modo simples`.

2. **Cena 3D única e persistente (`components/nave/NaveVerticalSliceScene.tsx`):**
   - Um único `<Canvas>` R3F atende corredor, salto de dobra e Cúpula, pausando automaticamente quando a aba fica oculta (`frameloop="never"`).
   - Corredor estilizado em azul-noite (`#0B0A1F`) e faixa guia Ignição (`#FF7A4D`), vigas, tubulações superiores, janela Bombordo com globo iluminado, miniatura orbital da Estação 01 e luz de alerta solar pulsante quando há CME direcionada ou erupção classe M/X.
   - 2 portas deslizantes de 2 folhas abrindo por proximidade ou autowalk e bloqueando passagem enquanto fechadas.
   - Salto de dobra (`warp`) com alargamento de FOV (`68°` → até `130°`), integrado à camada 2D de riscos radiais e clarão breve (ou corte instantâneo com `prefers-reduced-motion`).
   - Cúpula com Sol em shader GLSL + corona reativa, Terra em shader real (dia/noite, nuvens, reflexo especular nos oceanos, luzes urbanas e espalhamento atmosférico), Marte com atmosfera e Saturno com anéis UV radiais. Foco automático no lado iluminado do planeta, pausa das órbitas em foco, arraste para girar o corpo selecionado e projeção 3D→2D para botões HTML acessíveis (`Tab`/`Enter`) sem re-renders a cada quadro.

3. **Interface, controles e fallback (`components/nave/NaveVerticalSliceExperience.tsx`):**
   - HUD superior compacto (`CosmosLogo`, indicador da sala + alerta solar ao vivo, `← Voltar`, `Mapa`, `Modo leve`, `Modo simples`).
   - Teclado (`WASD` / `Setas`, `Shift` corrida, `Arrastar` olhar, `E` abrir/fechar terminal ou entrar na Cúpula, `Esc` voltar um nível) e D-pad mobile (`▲ ◀ ▼ ▶`).
   - Terminal ao vivo da Estação 01 consumindo `/api/apod`, `/api/asteroids`, `/api/space-weather` e `/api/iss`.
   - Fallback acessível automático caso WebGL não inicialize (`WebGL context lost` / ausência de WebGL).

4. **Rotas e preservação das páginas clássicas (`components/layout/NaveAwareChrome.tsx`, `app/page.tsx`, `app/sistema-solar/page.tsx`, `app/layout.tsx`, `components/layout/Starfield.tsx`):**
   - `/` e `/sistema-solar` usam experiência full-viewport sem Navbar/Footer padrão e sem sobreposição do `Starfield` 2D.
   - Rotas clássicas (`/hoje`, `/universo/*`, `/exoplanetas/*`, `/quiz`, `/sobre`, `/explorar`) preservadas intactas.

---

## 2. Desempenho e Orçamento de Assets (Medido)

### FPS observado em build de produção (`next start -p 3025`)

| Cenário                                        | Viewport   | `data-fps` estabilizado | Observação                                           |
| :--------------------------------------------- | :--------- | :---------------------- | :--------------------------------------------------- |
| `/` — Ponte / Corredor inicial                 | `1440×900` | `120 FPS`               | Medido após estabilização pós-carga (~1,8 s)         |
| `/` — Estação 01 (`Hoje no espaço`) + terminal | `1440×900` | `144 FPS`               | Após autowalk pela Porta 1 com 4 cards ao vivo       |
| `/` — Cúpula · Foco em `Terra` + ficha         | `1440×900` | `144 FPS`               | Shader dia/noite + projeção HTML + painel lateral    |
| `/sistema-solar` — Acesso direto à Cúpula      | `1440×900` | `60 FPS`                | Leitura direta na entrada da rota (pré-ajuste final) |
| `/` — Corredor inicial Mobile + D-pad          | `390×844`  | `136 FPS`               | Sem overflow horizontal (`390×844`)                  |

### Peso real das texturas em `public/textures/` usadas na Cúpula N1

| Arquivo                 | Uso na Cúpula N1                |        Tamanho em disco | Fonte / Licença                             |
| :---------------------- | :------------------------------ | ----------------------: | :------------------------------------------ |
| `earth.jpg`             | Superfície diurna da Terra (2k) |               184 734 B | Solar System Scope / dados NASA · CC BY 4.0 |
| `earth_clouds.jpg`      | Camada de nuvens da Terra (2k)  |               513 513 B | Solar System Scope / dados NASA · CC BY 4.0 |
| `mars.jpg`              | Superfície de Marte (1k)        |                74 173 B | Solar System Scope / dados NASA · CC BY 4.0 |
| `saturn.jpg`            | Superfície de Saturno (2k)      |                87 032 B | Solar System Scope / dados NASA · CC BY 4.0 |
| `saturn_ring_alpha.png` | Anéis de Saturno com alfa       |                12 119 B | Solar System Scope / dados NASA · CC BY 4.0 |
| **Total carregado N1**  | **Sol usa shaders GLSL puros**  | **871 571 B (~851 KB)** | **100% CC BY 4.0 / autorais**               |

---

## 3. Verificações Técnicas Executadas

- `npm run format` (Prettier): OK.
- `npm run check:tokens`: `0` violações de cores/fontes hardcoded em `app/` e `components/`.
- `npm run check:assets`: `4/4` testes de manifesto e orçamento passando.
- `npm run lint` (ESLint + React Compiler hooks): `0` erros, `0` avisos.
- `npm run typecheck` (`tsc --noEmit`): `0` erros.
- `npm test` (`node --test`): `65/65` testes passando em `15` suítes (inclui 5 novos testes de `lib/nave/vertical-slice.test.ts`).
- `npm run build`: `90/90` rotas geradas sem erro (`/` e `/sistema-solar` pré-renderizadas).
- **Console / HTTP >= 400 no navegador:** `0` erros de console, `0` `pageerror`, `0` respostas HTTP >= 400 em `/`, `/sistema-solar`, `/hoje` e mobile `/`.
- **Achados encontrados e já corrigidos durante o QA N1:**
  1. Botões escuros, títulos dos cards e D-pad usavam `text-cosmos-ink` (`#0B0A1F`) sobre fundo escuro; corrigido para `text-cosmos-text` (`#F4F3FF`) e revalidado visualmente nos screenshots.
  2. Iluminação do corredor e placa 3D da Ponte em `390×844` ajustadas para maior nitidez arquitetônica e enquadramento sem recortes nas bordas.
  3. `AbortController` adicionado ao `fetch` da Estação 01 para cancelar limpo em desmontagens rápidas sem gerar erro não tratado.

---

## 4. Parecer Final

- **Status:** **APROVADO (GO)**
- **Próximo passo autorizado:** Aguardar aprovação visual de Gustavo no ambiente `http://localhost:3025` antes de iniciar o **Estágio N2** (extensão do corredor com todas as 9 estações, modelos GLB locais na baia e astronautas).
