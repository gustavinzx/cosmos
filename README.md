# Cosmos — Observatório Educativo do Universo

Plataforma web educativa em português do Brasil (`pt-BR`) para explorar o Sistema Solar, o clima espacial do dia, exoplanetas confirmados, a vizinhança estelar em 3D, galáxias, posições planetárias reais por data (Orrery), missões espaciais em modelos 3D da NASA e quizzes científicos com ranking.

> **Aviso de independência:** O Cosmos é um projeto educacional independente e **não** é afiliado, patrocinado ou endossado pela NASA, ESA, JPL/Caltech ou NOAA.

---

## Principais Módulos

| Rota                   | Descrição                                                                                                                                                                                                                                                         |
| :--------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                    | **Nave Cosmos (Design 4.0):** interior 3D texturizado (PBR + IBL) em primeira pessoa com 10 estações científicas, 3 portas blindadas deslizantes, modelos GLB oficiais da NASA, janelas planetárias, Mapa com caminhada automática e **Modo simples** acessível.  |
| `/sistema-solar`       | **Cúpula · Sistema Solar:** salto de dobra e vista panorâmica ilustrativa com Sol (shader GLSL + corona reativa), todos os 8 planetas e Lua, foco no lado iluminado, rotação por arraste, telemetria de tempo-luz e fichas verificadas de `lib/universe`.         |
| `/hoje`                | Dashboard editorial **"Hoje no espaço"**: Imagem do Dia (APOD com fallback serverless via Supabase + NASA Image Library), aproximações de asteroides (NeoWs) com gráfico SVG próprio e explicação rigorosa sobre PHA, e clima espacial (DONKI + NOAA SWPC GOES).  |
| `/universo`            | Enciclopédia do Sistema Solar (Sol, 8 planetas, 10 luas principais, 5 planetas anões e 3 regiões de pequenos corpos) — fonte única de dados verificados (`lib/universe/`).                                                                                        |
| `/universo/orrery`     | **Orrery em data real** (1800–2050) calculado via Tabela 1 do NASA/JPL (Equação de Kepler), controle de data/velocidade, modo seguir corpo, interruptores independentes de **Distâncias reais** e **Tamanhos reais** e régua de tempo-luz.                        |
| `/universo/missoes`    | **Missões em 3D**: 7 modelos GLB oficiais leves (≤ 2 MB) do NASA Science 3D Resources carregados sob demanda, com ficha verificada, crédito e licença.                                                                                                            |
| `/universo/vizinhanca` | **Mapa estelar 3D** das estrelas hospedeiras de exoplanetas em coordenadas reais ICRS (`ra`, `dec`, `sy_dist`), anéis de escala (`10`, `50`, `100`, `500 al`) e tabela ordenável sem WebGL.                                                                       |
| `/universo/galaxias`   | **Galáxias** do Grupo Local e universo próximo (12 galáxias com imagens verificadas NASA/ESA/Hubble), diagrama logarítmico de distâncias e seção honesta _"E os planetas?"_.                                                                                      |
| `/exoplanetas`         | Catálogo pesquisável do NASA Exoplanet Archive (TAP) com 9 classes planetárias, esferas 3D procedurais GLSL determinísticas, diagrama de sistema, comparativo de tamanho com a Terra e 29 conceitos artísticos oficiais da NASA rotulados.                        |
| `/quiz`                | **Quizzes científicos** com 4 modos (_Exoplanetas_, _Sistema Solar_, _Galáxias_ e _Misto_), correção e pontuação **100% recalculadas no servidor**, login via Supabase Auth (magic link), Row Level Security (RLS) e ranking público apenas com apelido e pontos. |
| `/sobre`               | Metodologia editorial, todas as APIs, licenças de texturas e modelos 3D.                                                                                                                                                                                          |

---

## Stack Técnica

- **Framework:** Next.js 16 (App Router, Turbopack, `cacheComponents: true`) + React 19 + TypeScript estrito
- **Estilo:** Tailwind CSS v4 guiado pelos tokens únicos de [`lib/design/tokens.ts`](lib/design/tokens.ts) e [`DESIGN.md`](DESIGN.md) v4 (**Design 4.0 "Nave"**), tipografia `Unbounded` + `DM Sans` + `JetBrains Mono`
- **3D & Animação:** Three.js, `@react-three/fiber` v9, `@react-three/drei` v10, Motion (respeitando `prefers-reduced-motion` e "Modo leve")
- **Dados & Validação:** Zod (`lib/universe/schema.ts`), NASA Open APIs, NASA Exoplanet Archive TAP, NASA/JPL SSD, NOAA SWPC
- **Backend & Autenticação:** Supabase (`@supabase/supabase-js` + `@supabase/ssr`) com PostgreSQL, RLS em todas as tabelas e RPCs protegidas
- **Testes & Qualidade:** `node --test` nativo do Node.js (efemérides Kepler, coordenadas ICRS, classificação/habitabilidade de exoplanetas, validação da base de conhecimento, contraste WCAG dos tokens e correção do quiz) + `npm run check:tokens`

---

## Como Rodar Localmente

### Pré-requisitos

- Node.js 22+ (recomendado LTS atual)
- Conta gratuita na [NASA Open APIs](https://api.nasa.gov/) (ou `DEMO_KEY` para testes leves)
- Projeto gratuito no [Supabase](https://supabase.com/) (opcional para desenvolvimento sem login; necessário para salvar progresso no quiz e cache serverless do APOD)

### Instalação e execução

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env.local
# Preencha NASA_API_KEY, NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY

# 3. Aplicar migrações SQL no Supabase (SQL Editor ou Supabase CLI)
#    - supabase/migrations/001_quiz_schema.sql
#    - supabase/migrations/002_apod_cache.sql

# 4. Rodar em desenvolvimento
npm run dev
```

### Variáveis de Ambiente (`.env.local`)

| Variável                        | Obrigatória |  Escopo  | Descrição                                                                           |
| :------------------------------ | :---------: | :------: | :---------------------------------------------------------------------------------- |
| `NASA_API_KEY`                  |     Sim     | Servidor | Chave da API da NASA (`api.nasa.gov`). Nunca exposta ao cliente.                    |
| `NEXT_PUBLIC_SUPABASE_URL`      | Recomendada | Público  | URL do projeto Supabase (`https://<id>.supabase.co`).                               |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Recomendada | Público  | Chave pública (`anon` / publishable) do Supabase. Nunca usar `service_role` aqui.   |
| `NEXT_PUBLIC_SITE_URL`          |  Produção   | Público  | URL canônica do site (usada em `sitemap.xml`, `robots.txt` e metadados Open Graph). |

### Scripts disponíveis

```bash
npm run dev           # Servidor local com Turbopack
npm run format        # Formata código com Prettier
npm run format:check  # Verifica formatação
npm run lint          # ESLint (Next.js + React Compiler)
npm run typecheck     # tsc --noEmit
npm run check:tokens  # Verifica cores hex e fontes fora de lib/design/tokens.ts
npm test              # Suíte de testes unitários (node --test "lib/**/*.test.ts")
npm run build         # Build de produção Next.js
```

---

## Estrutura de Pastas

```text
app/                  Rotas App Router (/hoje, /universo/**, /exoplanetas/**, /quiz, /sobre, /api/**)
components/           UI editorial, Solar System 3D, Orrery 3D, Missões 3D, Mapa Estelar 3D, Exoplanetas, Viagem e Quiz
docs/                 Roteiro, auditoria de conteúdo (REVISAO-CONTEUDO.md) e amostra do quiz (QUIZ-AMOSTRA.md)
lib/                  Integrações NASA/NOAA, efemérides JPL, base de conhecimento Zod, gerador/correção de quiz e Supabase
public/               Marca SVG (/brand) e texturas planetárias otimizadas (/textures + CREDITS.md)
scripts/              Geradores automáticos de docs/REVISAO-CONTEUDO.md e docs/QUIZ-AMOSTRA.md
supabase/migrations/  Migrações SQL com RLS e RPCs de segurança (001_quiz_schema.sql, 002_apod_cache.sql)
```

---

## Decisões de Design (`DESIGN.md` v3 — "Embarque")

- **Direção visual:** _"Embarque"_ — a cor mora nas cenas e fotografias (entardecer índigo → magenta → coral, planetas e cosmos) enquanto a interface permanece quieta: fundo Noite (`#0B0A1F`), superfícies (`#13122B`), linhas de `1px` (`#2A2850`), texto (`#F4F2FB` / `#B5B1CC`) e um único acento funcional **Ignição** (`#FF7A4D`, sempre com texto `#0B0A1F` em negrito para contraste AAA de `7,56:1`), além de `#7DD3FC` reservado apenas a dados frios e gráficos.
- **Fonte única da verdade:** todos os tokens de cor, tipografia, raios (`10px` controles, `12px` painéis), grade (`1200px` conteúdo / `720px` texto), `z-index` e movimento residem em [`lib/design/tokens.ts`](lib/design/tokens.ts), auditados em [`docs/AUDITORIA-DESIGN.md`](docs/AUDITORIA-DESIGN.md) e verificados por `npm run check:tokens`.
- **Anti-padrões evitados:** sem gradientes na interface (texto, botões ou bordas), sem brilho/glow, sem sombras coloridas, sem pílulas decorativas e sem grades repetitivas de cards idênticos.
- **Acessibilidade & Desempenho:** contraste WCAG AA/AAA verificado por teste automatizado, foco visível por teclado, `aria-live`, `prefers-reduced-motion`, "Modo leve", `dpr` limitado no WebGL, pausa fora da viewport/aba oculta e fallback estático/tabular sem WebGL.
- **Rota `/design`:** vitrine interna de componentes que retorna `404` automaticamente em produção (`NODE_ENV !== "development"`).

---

## Créditos e Licenças

- **Dados científicos:** NASA Open APIs (APOD, NeoWs, DONKI), NASA Exoplanet Archive (Caltech/IPAC), NASA/JPL Solar System Dynamics, NOAA Space Weather Prediction Center (domínio público, Governo dos EUA).
- **Imagens e modelos 3D:** NASA Image and Video Library, NASA Science 3D Resources e ESA/Hubble, com atribuição individual em cada ficha e em `/sobre`.
- **Texturas planetárias:** [Solar System Scope](https://www.solarsystemscope.com/textures/) — licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (detalhadas em `public/textures/CREDITS.md`).
- **Auditoria de conteúdo:** todos os 46 objetos e 226 fatos verificados estão listados com suas fontes HTTPS em [`docs/REVISAO-CONTEUDO.md`](docs/REVISAO-CONTEUDO.md).
