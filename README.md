# Cosmos · Observatório Orbital 3D

Plataforma educativa em português do Brasil (`pt-BR`) em formato de nave espacial 3D estilizada (**Design v5 "HQ Espacial"**), conectada a APIs públicas da NASA, JPL, NOAA, Launch Library 2 e Where the ISS at?.

> **Aviso de independência:** o Cosmos é um projeto educacional independente e **não** é afiliado, patrocinado ou endossado pela NASA, ESA, JPL/Caltech, NOAA ou SpaceX.

---

## Principais Módulos (v1.0 Completa)

| Rota                            | Descrição                                                                                                                                                                                                                                                                           |
| :------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                             | **Nave Cosmos 3D:** praça central e 4 alas temáticas com arquitetura `InstancedMesh`, piso sem moiré, astronauta em 3ª pessoa/jetpack/Zero-G, 17 modelos `.glb` oficiais da NASA, Visitante Zorg, props de easter eggs, Rádio da Nave, Acessibilidade e **Modo simples** acessível. |
| `/sistema-solar`                | **Cúpula · Sistema Solar & Galáxias:** motor unificado com Sol e 8 planetas, foguete iluminado (`1×`..`Warp`), 5 sondas da NASA clicáveis, **12 galáxias reais + Sagitário A\*** e Álbum do Telescópio.                                                                             |
| `/expedicoes`                   | **Expedições Cinematográficas (Bloco 3):** 5 missões roteirizadas (Lua, Marte, Europa, Saturno e Heliopausa) com atraso real de rádio na velocidade da luz, Diretor de Eventos ao Vivo (NASA DONKI/NOAA/NeoWs) e Rádio da Nave.                                                     |
| `/foguete`                      | **Construa seu Foguete Δv (Bloco 4):** editor de 1 a 3 estágios e 6 motores usando a equação de Tsiolkovsky ($\Delta v = I_{sp} g_0 \ln(m_0/m_f)$), TWR, presets e lançamento de teste com telemetria física.                                                                       |
| `/universo/zoom`                | **Zoom Profundo Hubble & Webb (Bloco 5A):** 5 registros oficiais NASA/ESA/EHT com pan/zoom até `4×` e marcadores científicos anotados.                                                                                                                                              |
| `/universo/calendario`          | **Calendário do Céu (Bloco 5B):** eclipses, chuvas de meteoros e estações 2026–2027 (NASA Eclipse, IMO, USNO) + calculadora local de fase lunar.                                                                                                                                    |
| `/meu-ceu`                      | **Meu Céu Agora (Bloco 5C):** carta celeste alt/az calculada 100% no aparelho (zero PII enviada), GPS/bússola opcionais e Modo Noturno Vermelho.                                                                                                                                    |
| `/universo/comparador`          | **Comparador de Tamanhos (Bloco 2):** 12 corpos de `12 m` a `1,98 B km`, escala linear, aviso sub-pixel + lupa, razão volumétrica e tempo-luz.                                                                                                                                      |
| `/brasil-no-espaco`             | **Hub Brasil no Espaço (Bloco 2):** linha do tempo `1784–2021` e 16 verbetes oficiais (AEB, INPE, Alcântara, SCD-1, CBERS, Amazônia-1, Bendegó, Marcos Pontes, Pico dos Dias, Sirius, César Lattes e Duília de Mello).                                                              |
| `/universo/enciclopedia/[slug]` | **437 páginas públicas SEO (Bloco 2):** SSG, JSON-LD `DefinedTerm`, glossário contextual clicável e OG dinâmica PNG (`/api/og/verbete/[slug]`).                                                                                                                                     |
| `/hoje`                         | **Hoje no espaço:** APOD (com fallback em cache Supabase + NASA Image Library), asteroides NeoWs com gráfico SVG próprio e nota sobre PHA, clima espacial (DONKI + NOAA SWPC GOES), telemetria da ISS e próximos lançamentos.                                                       |
| `/universo`                     | **Enciclopédia do Espaço:** **437 verbetes únicos** validados com Zod e fontes HTTPS.                                                                                                                                                                                               |
| `/universo/orrery`              | **Orrery em data real (1800–2050):** cálculo via Tabela 1 NASA/JPL (Equação de Kepler), escalas reais e régua de tempo-luz.                                                                                                                                                         |
| `/universo/missoes`             | **Missões em 3D:** modelos GLB oficiais leves da NASA com carregamento sob demanda e atribuição completa.                                                                                                                                                                           |
| `/universo/vizinhanca`          | **Mapa estelar 3D:** estrelas hospedeiras de exoplanetas em coordenadas reais ICRS (`ra`, `dec`, `sy_dist`) e tabela acessível sem WebGL.                                                                                                                                           |
| `/universo/galaxias`            | **Galáxias:** Grupo Local e universo próximo com imagens verificadas NASA/ESA/Hubble.                                                                                                                                                                                               |
| `/exoplanetas`                  | **Exoplanetas:** catálogo TAP do NASA Exoplanet Archive com 9 classes e esferas GLSL procedurais determinísticas.                                                                                                                                                                   |
| `/cultura`                      | **Cultura & Enigmas:** decodificador SETI, livros, filmes vs. ciência, notícias espaciais e **30 Arquivos Classificados** (`AC-01`..`AC-30`).                                                                                                                                       |
| `/quiz`                         | **Quizzes científicos + Academia Cosmos:** modos individuais validados no servidor (Supabase Auth + RLS), Códice (7 emblemas SVG, trajes por XP), 4 mini-jogos físicos e **Sala ao Vivo (Kahoot)**.                                                                                 |
| `/*` (404)                      | **Sinal perdido:** página 404 com a citação histórica da Apollo 13 e registro automático do **Easter Egg #6**.                                                                                                                                                                      |
| `/sobre`                        | Metodologia editorial, todas as APIs, licenças e aviso de privacidade (LGPD).                                                                                                                                                                                                       |

## Multiplayer Seguro & Easter Eggs

- **Esquadrão Cosmos (M6):** sem chat de texto livre; apenas 8 sinais/emotes pré-definidos (rate limit), apelidos sanitizados (proteção infantil/LGPD) e votação de destino em tripulação. Documentado em [`docs/AUDITORIA-MULTIPLAYER-M6.md`](docs/AUDITORIA-MULTIPLAYER-M6.md).
- **20 Easter Eggs (M7):** Código Konami, 10 cliques na logo, foguete ASCII no console (`window.__cosmosSecret()`), coordenada `42` no Mapa, Alarme `1202` da Apollo 11, 404 da Apollo 13, Pálido Ponto Azul, Patinho Zero-G, Cometa Raro (1%) e mais — lista com spoilers em [`docs/EASTER-EGGS.md`](docs/EASTER-EGGS.md).

## Stack Técnica

- **Framework:** Next.js 16 (App Router, Turbopack, `cacheComponents: true`) + React 19 + TypeScript estrito
- **Design System v5 ("HQ Espacial"):** Tailwind CSS v4 + tokens em [`lib/design/tokens.ts`](lib/design/tokens.ts), tipografia `Fredoka` (display) + `Nunito` (UI) + `Space Mono` (dados), auditado por `npm run audit:style`
- **3D & Animação:** Three.js, `@react-three/fiber` v9, `@react-three/drei` v10, Motion (`prefers-reduced-motion` e Modo Leve)
- **Backend & Realtime:** Supabase (`@supabase/supabase-js` + `@supabase/ssr`), RLS em todas as tabelas, Realtime Broadcast + Presence efêmeros
- **Testes & CI:** `node --test` (**102 testes em 29 suites**), `check:assets`, `check:tokens`, `audit:style` e GitHub Actions em [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

## Scripts Disponíveis

```bash
npm run dev           # Servidor local com Turbopack
npm run format        # Formata código com Prettier
npm run format:check  # Verifica formatação
npm run check:tokens  # Verifica cores hex e fontes fora de lib/design/tokens.ts
npm run audit:style   # Audita tokens, fontes legadas e clichês de marketing (CI)
npm run check:assets  # Valida manifesto e licenças dos modelos 3D
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint (Next.js + React Compiler)
npm test              # Suíte de testes unitários (node --test "lib/**/*.test.ts")
npm run build         # Valida assets e gera o build de produção Next.js
```

## Como Rodar Localmente

```bash
cp .env.example .env.local
# Preencha NASA_API_KEY, NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Créditos e Licenças

Consulte [`docs/CREDITOS.md`](docs/CREDITOS.md) para a lista completa de modelos NASA (Domínio Público), texturas Solar System Scope (`CC BY 4.0`), APIs públicas, fontes (`SIL OFL 1.1`) e ícones (`ISC`).
