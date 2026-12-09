# Cosmos — Guia de Design System (`DESIGN.md`)

> Revisão editorial da **Etapa 3.1**: transição de uma estética genérica de SaaS para uma linguagem autoral, sóbria e técnica inspirada em observatórios modernos, painéis de telemetria e publicações científicas.

---

## 1. Direção Visual

**Observatório científico e publicação editorial em tema escuro: base em grafite azulado profundo, tipografia branco-gelo de alto contraste, divisórias estruturais de `1px` e um único acento âmbar de telemetria usado com disciplina cirúrgica.** A interface prioriza rigor informativo, escala tipográfica expressiva, alinhamentos assimétricos e silêncio visual — permitindo que fotografias da NASA, dados orbitais e cenas 3D ocupem o protagonismo sem competir com brilhos artificiais ou ornamentos de landing page.

---

## 2. Anti-padrões a Evitar

Estes padrões produzem uma aparência genérica ("cara de template de IA / SaaS") e estão **proibidos** em todo o projeto:

1. **Badges em pílula com bolinha colorida** (`rounded-full` + ponto colorido + fundo translúcido brilhante) — substituídos por texto discreto em tom neutro ou etiquetas técnicas retangulares (`2px`) reservadas estritamente a estados científicos reais (ex.: `PHA`, `ZONA HABITÁVEL`).
2. **Eyebrow roxo em maiúsculas espaçadas acima de todo título** — removido. Quando uma seção precisa de referência estrutural, usamos um índice numérico curto (`01`) ou uma legenda técnica neutra em monoespaçada, apenas onde agrega clareza.
3. **Gradientes roxo-azul** em fundos, textos, bordas ou botões — eliminados por completo.
4. **Brilho que segue o mouse (`spotlight`), bordas luminosas e sombras coloridas (`glow`)** em cards e botões — substituídos por linhas finas neutras (`1px`) e mudança sutil de superfície.
5. **"Tudo dentro de um card flutuante"** — listas, métricas, cabeçalhos e textos educativos podem viver diretamente sobre a grade editorial com divisórias horizontais/verticais (`1px`) e espaço em branco generoso.
6. **Layout sempre centralizado e simétrico em 3 colunas iguais** — preferir grades editoriais assimétricas (coluna de metadados/índice à esquerda, título e narrativa à direita), contraste forte de escala e respiro real.
7. **Textos com cara de protótipo ou bastidor** ("Aqui serão exibidos...", "Em breve — Etapa 5") — toda cópia deve soar como produto final de observatório; áreas ainda não conectadas usam uma linha neutra e discreta.
8. **Emojis e ícones decorativos sem função** — proibidos. Apenas ícones estritamente funcionais (abrir/fechar menu mobile, indicador de link externo).

---

## 3. Paleta de Cores e Tokens (Contraste WCAG 2.1 AA/AAA Verificado)

Base acromática fria em grafite azulado profundo + branco-gelo + **um único acento científico (Âmbar de Telemetria)**, acompanhado apenas por dois estados semânticos clínicos (nominal e alerta/risco).

| Papel                               | Token Tailwind         | Variável CSS             | Hex       | Contraste Verificado (WCAG 2.1)                          |
| ----------------------------------- | ---------------------- | ------------------------ | --------- | -------------------------------------------------------- |
| **Fundo (Canvas)**                  | `cosmos-bg`            | `--cosmos-bg`            | `#07090D` | Base da página                                           |
| **Superfície (Painéis/Nav)**        | `cosmos-surface`       | `--cosmos-surface`       | `#0E1117` | Elevação estrutural 1                                    |
| **Superfície Elevada**              | `cosmos-elevated`      | `--cosmos-elevated`      | `#161B24` | Hover e faixas de tabela                                 |
| **Linha Divisória (`1px`)**         | `cosmos-border`        | `--cosmos-border`        | `#232A36` | Hairline estrutural neutro                               |
| **Borda Forte (Hover/Ativo)**       | `cosmos-border-strong` | `--cosmos-border-strong` | `#384254` | Contorno de controle/card                                |
| **Texto Principal (Branco-gelo)**   | `cosmos-text`          | `--cosmos-text`          | `#EEF2F6` | **17.71:1** em `bg` / **16.80:1** em `surface` (AAA)     |
| **Texto Secundário**                | `cosmos-text-muted`    | `--cosmos-text-muted`    | `#9CA7B8` | **8.19:1** em `bg` / **7.77:1** em `surface` (AAA)       |
| **Legendas / Metadados**            | `cosmos-text-subtle`   | `--cosmos-text-subtle`   | `#7F8B9E` | **5.78:1** em `bg` / **5.48:1** em `surface` (AA)        |
| **Acento Único — Âmbar Telemetria** | `cosmos-accent`        | `--cosmos-accent`        | `#E5953A` | **8.25:1** em `bg` / **8.25:1** c/ texto `#07090D` (AAA) |
| **Acento Hover**                    | `cosmos-accent-hover`  | `--cosmos-accent-hover`  | `#F0A44E` | **9.61:1** c/ texto `#07090D` (AAA)                      |
| **Estado Nominal / Habitável**      | `cosmos-success`       | `--cosmos-success`       | `#5CC98D` | **9.67:1** em `bg` / **9.17:1** em `surface` (AAA)       |
| **Estado Risco (PHA) / Erro**       | `cosmos-danger`        | `--cosmos-danger`        | `#EB6F70` | **6.68:1** em `bg` / **6.34:1** em `surface` (AA)        |

> **Regra de parcimônia:** `#E5953A` aparece exclusivamente na ação principal da tela, no sublinhado fino da rota ativa, no anel de foco de teclado e em leituras-chave de telemetria.

---

## 4. Tipografia (2 Fontes — Superfamília `IBM Plex` via `next/font/google`)

Mantemos exatamente **duas fontes**, da mesma superfamília projetada para clareza científica e editorial:

1. **Títulos e Texto Editorial — `IBM Plex Sans`** (`--font-sans`, pesos `400`, `500`, `600`, `700`): títulos grandes com tracking negativo firme (`-0.035em`) e prosa educativa com legibilidade impecável em português.
2. **Telemetria, Números e Legendas Técnicas — `IBM Plex Mono`** (`--font-mono`, pesos `400`, `500`): valores astronômicos, temperaturas em Kelvin/Celsius, distâncias, datas ISO, coordenadas e índices de seção — no estilo de painel de instrumento.

### Escala Tipográfica

| Nível                        | Fonte           | Tamanho (Mobile → Desktop)                | Altura de Linha | Tracking   | Uso                                   |
| ---------------------------- | --------------- | ----------------------------------------- | --------------- | ---------- | ------------------------------------- |
| **Display**                  | `IBM Plex Sans` | `2.5rem` → `4.5rem` (`40px`–`72px`)       | `1.02`          | `-0.035em` | Abertura principal (Home)             |
| **H1 (Página)**              | `IBM Plex Sans` | `2rem` → `3.25rem` (`32px`–`52px`)        | `1.08`          | `-0.03em`  | Título de cada módulo                 |
| **H2 (Seção)**               | `IBM Plex Sans` | `1.5rem` → `2.125rem` (`24px`–`34px`)     | `1.16`          | `-0.025em` | Títulos editoriais de seção           |
| **H3 (Subbloco)**            | `IBM Plex Sans` | `1.125rem` → `1.25rem` (`18px`–`20px`)    | `1.3`           | `-0.015em` | Cabeçalhos de painel/card             |
| **Body Lead**                | `IBM Plex Sans` | `1.0625rem` → `1.1875rem` (`17px`–`19px`) | `1.6`           | `-0.008em` | Introduções de página                 |
| **Body**                     | `IBM Plex Sans` | `0.9375rem` → `1rem` (`15px`–`16px`)      | `1.65`          | `0`        | Explicações educativas                |
| **Telemetria / Valor**       | `IBM Plex Mono` | `1.125rem` → `1.5rem` (`18px`–`24px`)     | `1.2`           | `-0.02em`  | Métricas de destaque (`tabular-nums`) |
| **Legenda Técnica / Índice** | `IBM Plex Mono` | `0.75rem` (`12px`)                        | `1.45`          | `+0.04em`  | Unidades, datas, coordenadas, códigos |

---

## 5. Espaçamento, Raios, Superfícies e Grade Editorial

### Grade e Espaçamento

- **Grade base:** múltiplos de `4px` (`0.25rem`) com grade editorial de **12 colunas** em desktop (ex.: coluna de índice/metadados `lg:col-span-4` + coluna principal `lg:col-span-8`).
- **Container:** `narrow` (`max-w-3xl`), `default` (`max-w-6xl`), `wide` (`max-w-7xl`); margens laterais `16px` → `24px` → `32px`.
- **Respiro vertical:** seções separadas por divisória fina `border-t border-cosmos-border` e `py-14 sm:py-20` (`56px`–`80px`).

### Raios e Sombras (Sóbrios e Arquiteturais)

- **`tag` (`2px`):** etiquetas técnicas de dados (`Badge`).
- **`control` (`4px`):** botões, inputs e itens do menu mobile.
- **`card` (`6px`):** painéis/cards e navbar flutuante.
- **Sombras:** zero sombras coloridas ou glows. Apenas uma elevação neutra muito discreta na navbar flutuante (`0 12px 28px -16px rgba(0, 0, 0, 0.85)`) para separá-la do conteúdo ao rolar.

---

## 6. Regras de Movimento

- **Durações:** micro-interações `140ms`, indicador da navbar `220ms`, transições de página e revelações `260ms`–`320ms`, cascata `45ms`.
- **Easing padrão (`COSMOS_EASE`):** `[0.22, 1, 0.36, 1]` (desaceleração limpa, sem quique).
- **Deslocamento máximo:** `8px` a `10px` em entradas (`fade + deslocamento curto`), restrito a `opacity` e `transform`.
- **Fundo estelar CSS puro:** 3 camadas muito sutis de estrelas branco-gelo em baixa opacidade, sem cores neon, com parallax leve via CSS scroll-driven animation.
- **O que NUNCA anima:** textos educativos longos após montados, bordas em loop, botões chamando atenção, propriedades que disparam reflow.
- **`prefers-reduced-motion: reduce`:** zera parallax, cintilação, shimmer e transições (`duration: 0`).

---

## 7. Rastreabilidade das Referências (1 Linha por Decisão)

- **`apple.com`:** escala tipográfica monumental com tracking negativo, contraste limpo sobre fundo escuro e ritmo de espaço em branco entre blocos.
- **`spacex.com`:** sobriedade industrial, botões retangulares nítidos, navegação sem ruído visual e foco absoluto no assunto principal.
- **`eyes.nasa.gov`:** vocabulário de observatório interativo, dados numéricos em monoespaçada com unidades explícitas e controles de telemetria discretos.
- **`webbtelescope.org`:** superfícies em grafite profundo, divisórias finas de `1px`, tabelas técnicas escaneáveis e uso contido de cor apenas para sinalizar dados e estados científicos.
- **`awwwards.com` (Science & Space — projetos não-template):** rejeição de grades simétricas previsíveis em favor de colunas editoriais assimétricas, linhas estruturais e tipografia como principal elemento gráfico.

---

## 8. Etapa 4 — Hero 3D (Sistema Solar)

### Composição e Legibilidade

- **Desktop (`lg+`):** hero em tela cheia (`min-h-[calc(100dvh-5rem)]`) com composição assimétrica — coluna editorial à esquerda (`max-w-xl`, título monumental, resumo, CTAs e seletor de planetas por teclado) sobre o plano esquerdo protegido por gradiente linear escuro sutil (`#07090D` → transparente), enquanto o Sistema Solar ocupa com folga o centro-direita do viewport.
- **Mobile (`360px`–`1023px`):** cena 3D posicionada ao fundo do hero com gradiente vertical de proteção (`#07090D` sólido na base e topo translúcido) garantindo contraste WCAG AA em todo o texto sobreposto.
- **Zero duplicação do fundo estelar:** o `<Stars />` do drei entra em baixa densidade monocromática branco-gelo, complementando em profundidade 3D as camadas discretas do fundo CSS sem poluição visual.

### Escala Visual, Iluminação e Materiais

- **Escalas comprimidas (visuais, não astronômicas):** distâncias e raios são ajustados para que todos os oito planetas (Mercúrio a Netuno) permaneçam visíveis, identificáveis e clicáveis simultaneamente na tela — fato sinalizado discretamente na interface.
- **Iluminação física simplificada:** `pointLight` central no Sol (`decay={0}`, branco quente `#FFF5E4`) gerando transição realista dia/noite em cada planeta, somada a uma `ambientLight` mínima (`0.14`) para preservar a leitura do hemisfério noturno sem lavar o contraste.
- **Sol emissivo leve:** esfera texturizada (`sun.jpg`) com halo em `Sprite` usando `AdditiveBlending` e gradiente radial procedural — evita pós-processamento pesado (`EffectComposer`/bloom) mantendo 60 fps estáveis.
- **Detalhes celestes:** Terra com camada independente de nuvens (`earth_clouds.jpg`, omitida em dispositivos fracos) e Saturno com `RingGeometry` de mapeamento UV radial corrigido + textura alfa (`saturn_ring_alpha.png`).
- **Órbitas:** linhas elípticas/circulares finas (`1px`) em grafite discreto (`#283242`), realçadas em âmbar de telemetria (`#E5953A`) apenas quando o planeta correspondente está em hover ou selecionado.

### Câmera, Interação e Movimento

- **Deriva ociosa sutil:** quando nenhum planeta está focado e `prefers-reduced-motion` está desativado, a câmera executa uma deriva orbital muito lenta (amplitude pequena) para dar presença tridimensional sem causar enjoo.
- **Hover:** aumento suave de escala (`1.08×` amortecido) e rótulo HTML técnico (`<Html>` do drei) com nome do planeta em estilo de instrumento (`IBM Plex Mono` / grafite `1px`).
- **Foco suave ("fly-to"):** clicar no planeta ou selecioná-lo na lista por teclado interpola posição e alvo da câmera via amortecimento exponencial independente de framerate (`THREE.MathUtils.damp`), acompanhando o planeta em órbita sem teleporte, enquanto abre o painel lateral acessível com dados verificados da NASA.
- **Saída e atalhos:** botão **"Voltar ao sistema solar"** ou tecla `Esc` fecha o painel, retorna o foco ao controle de origem e conduz a câmera de volta à visão panorâmica.
- **`prefers-reduced-motion: reduce`:** congela órbitas automáticas, rotação contínua e deriva da câmera; cliques e seleção por teclado continuam funcionando normalmente com transição imediata.

### Desempenho e Resiliência

- Carregamento exclusivo no cliente (`next/dynamic` com `ssr: false`) com placeholder/skeleton enquanto as texturas carregam e fade-in suave ao concluir.
- `dpr` limitado (`[1, 1.5]` em desktop, `[1, 1.25]` em dispositivos de menor capacidade) e pausa automática do `frameloop` quando a aba está oculta (`visibilitychange`) ou o hero sai da área visível (`IntersectionObserver`).
- Geometria esférica compartilhada entre planetas e descarte explícito (`dispose`) de geometrias/materiais criados manualmente no unmount.
- Detecção simples de dispositivo limitado (`hardwareConcurrency`, `deviceMemory`, `saveData` / conexão lenta) para reduzir segmentos e desativar nuvens, ou exibir o fallback estático SVG/CSS caso WebGL não esteja disponível ou perca contexto.

### Rastreabilidade das Referências da Etapa 4

- **`eyes.nasa.gov/apps/solar-system`:** foco orbital em planeta com rótulos técnicos discretos e acompanhamento contínuo do corpo em movimento.
- **`solarsystemscope.com`:** seletor direto de planetas fora da cena, organização didática de dados planetários e acervo de texturas sob licença CC BY 4.0.
- **`lusion.co` e `activetheory.net`:** iluminação direcional limpa sobre fundo escuro profundo e amortecimento de câmera com inércia orgânica.
- **`bruno-simon.com`:** feedback responsivo de raycasting no hover/clique e troca de estados de câmera (panorâmico vs. foco) sem quebras bruscas.
- **`spacex.com`, `starlink.com` e `apple.com`:** composição de texto grande sobre visual em tela cheia com gradiente de proteção mantendo legibilidade impecável.
- **`threejs.org/examples` e documentação do `@react-three/drei`:** mapeamento UV radial em `RingGeometry`, camadas de nuvens transparentes, `Stars`, `Html` e controle de `frameloop`.

---

## 9. Etapa 4.1 — Marca e Fundo Espacial

### Decisões da Marca (`public/brand/logo-mark.svg` e `logo.svg`)

- **Construção geométrica em grade `24×24`:** arco orbital aberto em branco-gelo (`#EEF2F6`) evocando simultaneamente a letra **C** de Cosmos e uma trajetória celeste, com núcleo central sólido e **um único ponto orbital em âmbar de telemetria (`#E5953A`)** posicionado na abertura superior direita.
- **Zero ornamentos:** sem gradientes, sem glow, sem sombras e sem silhueta caricata de planeta com anel — garantindo leitura nítida de `16px` (favicon) até `1200×630` (Open Graph).
- **Aplicação:** acompanha a palavra `COSMOS` na navbar (com a legenda técnica `OBS / NASA` em mono) e no rodapé, com suporte preparado para substituição por `public/brand/logo-custom.*` quando fornecido.

### Decisões do Fundo Espacial Animado

- **Camadas discretas fora do WebGL:** nebulosa extremamente sutil em CSS puro (gradientes radiais frios em grafite azulado + toque mínimo quente em âmbar abaixo de 3% de opacidade) combinada a um único `<canvas>` 2D leve com estrelas em 3 profundidades em deriva muito lenta e uma estrela cadente fina e curta a cada 30–60 segundos.
- **Sem duplicação no Hero 3D:** na página inicial (`/`), enquanto a cena 3D (que já renderiza `<Stars />`) está em evidência, a camada de estrelas 2D é recolhida automaticamente para não duplicar pontos luminosos.
- **Desempenho e acessibilidade:** `devicePixelRatio` limitado a `1.5`, taxa reduzida (~30 fps), pausa imediata com aba oculta (`visibilitychange`) e modo 100% estático (sem deriva e sem estrela cadente) sob `prefers-reduced-motion: reduce`.

### Rastreabilidade das Referências (Etapa 4.1)

- **`nasa.gov` e `esa.int`:** marcas institucionais geométricas com geometria circular de alta legibilidade em tamanhos reduzidos (`16px`–`24px`).
- **`spacex.com`:** uso de trajetória limpa e espaço negativo como elemento de identidade sem excessos decorativos.
- **`webbtelescope.org`:** precisão modular em traço uniforme sobre grafite escuro com acento contido.
- **`starlink.com`, `eyes.nasa.gov` e `lusion.co`:** profundidade espacial criada por deriva quase imperceptível, baixa densidade luminosa e contraste seguro para leitura de texto em primeiro plano.

---

## 10. Etapa 5 — Dashboard ("Hoje no espaço" — `/hoje`)

### Estrutura Editorial sem Cards

- **Grade de 12 colunas com divisórias de `1px`:** cada bloco temático (Imagem do Dia, Asteroides Próximos, Clima Espacial) é separado por uma linha horizontal neutra (`border-t border-cosmos-border`), com índice, contexto educativo e carimbo `"Atualizado em HH:MM"` em `IBM Plex Mono` na coluna esquerda (`lg:col-span-4`) e o conteúdo/dados na coluna direita (`lg:col-span-8`). **Nenhum bloco usa cards flutuantes.**
- **Carregamento e falha isolados:** cada seção busca seus dados no servidor diretamente via `lib/nasa/services.ts` dentro de seu próprio `<Suspense>` com `Skeleton` dedicado, e possui tratamento de erro independente com botão **"Tentar novamente"** para que a instabilidade de um endpoint da NASA nunca derrube os demais.

### Organização por Bloco

- **Imagem do Dia (APOD):** mídia em destaque em largura total da coluna editorial (com suporte nativo a vídeo via `embedUrl`/`thumbnailUrl`), seletor de data (`16/06/1995` até hoje), crédito/copyright obrigatório, botão de alternância **"Explicação resumida"** (2–3 frases didáticas derivadas sem IA externa) e texto original da NASA preservado e sinalizado.
- **Asteroides Próximos (7 dias):** barra de resumo em telemetria mono, gráfico próprio em **SVG puro** (menor distância de passagem por dia em distâncias lunares `LD`, com eixos mono e âmbar apenas para o dia mais próximo) e tabela editorial com números alinhados à direita, ordenação por data/distância/tamanho, comparativo cotidiano de tamanho e etiqueta retangular `PHA` acompanhada de explicação científica precisa (objeto ≥ ~140 m passando a < 0,05 UA — **não significa risco de impacto**).
- **Clima Espacial (30 dias — DONKI):** explicação concisa de erupções solares (escala A, B, C, M, X) e ejeções de massa coronal (CME), estado vazio informativo quando não houver erupções no período e tabela cronológica com data/hora explícita em **UTC**, classe/velocidade e indicação de direção à Terra.
- **Responsividade (`360px`+):** tabelas colapsam para listas empilhadas legíveis em mobile e exibem colunas completas em `md+`, com `<caption>`, `scope` e alternativa textual para o gráfico SVG.

### Rastreabilidade das Referências (Etapa 5)

- **`eyes.nasa.gov`, `spaceweather.com` e `swpc.noaa.gov`:** densidade técnica legível, separação clara entre métricas em UTC e explicação de impacto na Terra, além de hierarquia objetiva em tabelas de eventos solares e orbitais.
- **`apod.nasa.gov` e `webbtelescope.org` (galeria):** protagonismo da fotografia astronômica sem molduras ornamentadas, com crédito visível e legenda técnica discreta.
- **`linear.app/changelog` e `stripe.com/docs`:** organização cronológica em coluna de metadados à esquerda + conteúdo principal à direita, divisórias limpas e divulgação progressiva sem poluição visual.

---

## 11. Etapa 6 — Exoplanetas (`/exoplanetas` e `/exoplanetas/[slug]`)

### Lista Editorial (`/exoplanetas`)

- **Tabela sem cards:** colunas alinhadas com `IBM Plex Mono` para números à direita — indicador SVG leve de raio relativo à Terra (zero miniaturas 3D na tabela), nome do planeta, estrela hospedeira, raio (`R⊕`), temperatura de equilíbrio (`°C` e `K`), distância (`anos-luz`), ano e método de descoberta.
- **Filtros compartilháveis via URL (`searchParams`):** busca por nome/estrela, categoria de tamanho, faixa térmica, distância máxima, ano de descoberta, ordenação e paginação sincronizados com a URL.
- **Metadados estelares preservados:** a consulta TAP `pscomppars` inclui `ra`, `dec`, `sy_dist`, `sy_pnum`, `st_teff`, `st_rad` e `st_spectype` (cache de 24h), preparando a base estrutural do futuro mapa estelar da Fase 2.

### Ficha Individual com 3D Procedural (`/exoplanetas/[slug]`)

- **Esfera procedural em React Three Fiber (`ssr: false`):** escala proporcional ao raio (`pl_rade`), paleta térmica derivada de `pl_eqt` (muito quente: rocha incandescente/laranja; temperado: oceanos e massas continentais em azul/verde; frio: gelo branco-azulado), variação de relevo/nuvens por ruído procedural em shader GLSL, atmosfera discreta em efeito Fresnel na borda, rotação lenta e iluminação ajustada à temperatura efetiva da estrela hospedeira (`st_teff`).
- **Transparência científica obrigatória:** aviso visível próximo à cena — _"Representação artística gerada a partir de raio e temperatura. Não existem imagens reais deste planeta."_ — além da seção **"O que isso significa?"** explicando explicitamente que temperatura de equilíbrio **não é** temperatura de superfície (pois ignora atmosfera e efeito estufa).
- **Comparação com a Terra:** tabela técnica em mono lado a lado (`Planeta` vs. `Terra`) para raio, temperatura de equilíbrio, período orbital e distância, acompanhada da classificação didática de `lib/exoplanets/habitability.ts`.
- **Desempenho e acessibilidade:** `dynamic import` com `ssr: false`, pausa quando fora da tela ou aba oculta, rotação parada sob `prefers-reduced-motion: reduce` e fallback estático em SVG caso WebGL não esteja disponível.

### Rastreabilidade das Referências (Etapa 6)

- **`exoplanetarchive.ipac.caltech.edu` e `exoplanets.nasa.gov`:** estrutura de ficha técnica, nomenclatura científica de parâmetros (`pscomppars`) e transparência sobre limites observacionais.
- **`eyes.nasa.gov/apps/exo`:** comparação direta de escala planetária com a Terra e ambientação iluminada pela classe térmica da estrela hospedeira.
- **`stripe.com/docs` e `linear.app`:** organização de catálogos filtráveis e tabelas densas escaneáveis por teclado sem excesso visual.
- **`threejs.org/examples` e documentação do `@react-three/drei`:** shaders customizados GLSL com ruído 3D simplex/valor e halo atmosférico por cálculo de Fresnel.

---

## 12. Etapa 6.2 — Exoplanetas: 3D Mais Fiel e Conteúdo Visual Honesto

### Princípio de Honestidade Visual

Nenhum exoplaneta foi fotografado com detalhes de superfície. Toda visualização planetária na plataforma é **ilustração derivada de parâmetros físicos medidos ou estimados**. Por isso, cada bloco das fichas individuais recebe um rótulo discreto em `IBM Plex Mono`, sem pílulas nem ornamento:

- **`Dados medidos`** — tabela de parâmetros observacionais (`pl_rade`, `pl_eqt`, `pl_orbper`, `pl_orbsmax`, `sy_dist`, dados estelares) e comparativo de escala.
- **`Dados estimados`** — aplicado explicitamente à massa quando `pl_bmassprov` do NASA Exoplanet Archive indica inferência (ex.: `M-R relationship` ou `Msini`).
- **`Ilustração`** — aplicado ao visor 3D procedural e ao bloco de conceito artístico oficial da NASA, sempre acompanhado do aviso `"Nenhuma imagem real deste planeta existe."`

### 9 Classes Físicas e Semente Determinística

A função pura `classifyPlanet` (`lib/exoplanets/classify-planet.ts`) classifica cada exoplaneta a partir de raio (`pl_rade`), temperatura de equilíbrio (`pl_eqt`), período orbital (`pl_orbper`) e estrela hospedeira (`st_teff`) em 9 classes visuais distintas, cada uma com modo de shader GLSL e paleta próprios:

1. **Rochoso frio / gelado (`rochoso-gelado`)** — crosta congelada, fraturas tectônicas sutis e calotas amplas; sem oceanos líquidos.
2. **Rochoso temperado (`rochoso-temperado`)** — massas continentais, oceanos, nuvens discretas e calotas polares proporcionais.
3. **Rochoso quente / lava (`rochoso-lava`)** — crosta basáltica escura com fissuras incandescentes de magma visíveis inclusive no lado noturno.
4. **Super-Terra (`super-terra`)** — superfície rochosa densa com cobertura atmosférica/nebulosa mais espessa, ajustada à temperatura.
5. **Sub-Netuno / mini-Netuno (`sub-netuno`)** — envelope nebuloso espesso com bandas suaves e neblina atmosférica (haze) pronunciada.
6. **Gigante de gelo (`gigante-de-gelo`)** — tons ciano/azul-ardósia com bandas metânicas sutis e nuvens altas discretas.
7. **Gigante gasoso frio (`gigante-gasoso-frio`)** — faixas zonais de nuvens de amônia/água com tempestades ovais estáveis.
8. **Júpiter quente (`jupiter-quente`)** — bandas atmosféricas turbulentas e névoa quente sob irradiação intensa.
9. **Júpiter ultraquente (`jupiter-ultraquente`)** — atmosfera escura fortemente irradiada com ponto quente subestelar (brilho térmico alaranjado/âmbar no lado voltado à estrela).

- **Semente determinística:** derivada do hash FNV-1a do nome do planeta (`hashPlanetNameToSeed`), garantindo que a geografia procedural e o padrão de bandas sejam **únicos e idênticos em todas as visitas**.
- **Rotação síncrona:** planetas em órbitas muito curtas (`pl_orbper <= 25 dias` ou `pl_orbsmax <= 0,15 UA`, em especial mundos em anãs vermelhas e Júpiteres quentes/ultraquentes) apresentam travamento de maré com terminador nítido entre o hemisfério diurno e o noturno; os demais têm rotação lenta, sempre pausada sob `prefers-reduced-motion: reduce`.
- **Iluminação legível e enquadramento seguro:** a cor da luz principal segue `st_teff` sem saturar nem escurecer excessivamente mundos de anãs vermelhas (preenchimento hemisférico/ambiente de leitura garante que o disco e o limbo noturno sejam sempre discerníveis). O raio visual no `<Canvas>` é normalizado com folga garantida para que nenhum planeta gigante seja cortado pela moldura.

### Painéis de Sistema, Escala e Conceito Artístico Curado

- **Painel "Sistema":** disco da estrela hospedeira (colorido por `st_teff` e rotulado com tipo espectral e raio solar) seguido de diagrama orbital em escala logarítmica com **todos os planetas catalogados do mesmo `hostname`** (ex.: os 7 planetas de TRAPPIST-1), cada um clicável para navegar à sua ficha.
- **Comparativo de tamanho:** bloco editorial próprio com círculos em escala real para **Terra (`1,00 R⊕`)**, **Júpiter (`11,21 R⊕`)** e o exoplaneta, acompanhados das razões exatas em `IBM Plex Mono`.
- **Conceitos artísticos oficiais da NASA (`lib/exoplanets/artist-concepts.ts`):** curadoria verificada na NASA Image and Video Library com URL oficial HTTPS (`next/image`), crédito completo, licença verificada (Política de Uso de Mídia da NASA / domínio público) e link para a página de origem. Planetas sem imagem oficial verificada são omitidos de forma transparente.

### Rastreabilidade das Referências (Etapa 6.2)

- **`eyes.nasa.gov/apps/exo` e `exoplanets.nasa.gov`:** leitura imediata de sistemas multiplanetários, comparação visual de escalas e uso disciplinado de conceitos artísticos com atribuição.
- **`exoplanetarchive.ipac.caltech.edu` (`pscomppars`):** uso de `pl_orbsmax` para órbitas do sistema e `pl_bmassprov` para distinguir massa medida de massa estimada.
- **`threejs.org/examples` e `@react-three/drei`:** reutilização de geometria esférica única, shader GLSL unificado por modo de classe e controle de ciclo de vida (`dispose`, `frameloop="never"` fora da tela).

---

## 13. Etapa 2.1 — Base de Conhecimento do Universo e Fichas do Sistema Solar (`/universo`)

### Arquitetura de Fonte Única (`lib/universe/`)

- **Schema validado com Zod (`lib/universe/schema.ts`):** cada `UniverseObject` exige `id`, `slug`, `type`, `namePt`, `nameEn`, `parentId`, `keyData` (valores com unidade e fonte HTTPS), `facts` (5 a 8 fatos distintos cobrindo níveis `1`, `2` e `3`, cada um com `source: { name, url }` em HTTPS), `media` (cada item exige `credit`, `license` e `sourceUrl`) e `relatedIds`.
- **Validação no build e nos testes:** `lib/universe/index.ts` executa `validateUniverseCatalog` no carregamento do módulo e `lib/universe/universe.test.ts` testa todas as restrições (incluindo rejeição de fatos sem URL HTTPS, mídias sem crédito/licença e referências quebradas).
- **Unificação sem duplicação:** `lib/solar/planets.ts` e o painel lateral do hero 3D (`PlanetDetailPanel.tsx`) leem diretamente os dados-chave e os três primeiros fatos de `lib/universe/`, adicionando o link **"Ver ficha completa"** para `/universo/[slug]`.

### Layout Editorial das Páginas `/universo` e `/universo/[slug]`

- **`/universo`:** índice dividido por escala e categoria (Estrela, Planetas, Luas principais, Planetas anões, Regiões de pequenos corpos) em grade de 12 colunas (`lg:col-span-4` cabeçalho de categoria + `lg:col-span-8` lista separada por divisórias `1px`, sem cards flutuantes), com filtro por categoria e busca instantânea.
- **`/universo/[slug]`:** ficha editorial com tabela de dados-chave em `IBM Plex Mono` (cada linha vinculada à fonte), mídia oficial verificada com crédito e licença (ou aviso explícito quando omitida por ausência de foto dedicada, como Haumea e Makemake), fatos verificados numerados com nível de dificuldade e link da fonte, navegação entre corpo-pai/luas/relacionados e bloco reservado discreto para o **"Quiz rápido de 3 perguntas"** da Etapa 2.5.

### Rastreabilidade das Referências (Etapa 2.1)

- **`science.nasa.gov`, `nssdc.gsfc.nasa.gov/planetary/factsheet/` e `ssd.jpl.nasa.gov`:** dados físicos, orbitais e fatos verificados de todos os 27 objetos iniciais do Sistema Solar.
- **`webbtelescope.org` e `britannica.com`:** organização editorial clara entre sumário, tabela lateral de dados de referência, lista de fatos atribuídos e links cruzados entre corpos relacionados.

---

## 14. Etapa 7 — Quiz de Habitabilidade (`/quiz`) e Supabase

### Experiência Editorial e Acessibilidade

- **Sem gamificação genérica:** zero confete, zero emojis, zero medalhas decorativas e zero cores berrantes. Progresso (`01/10`), pontuação da rodada, sequência atual e nível (`Iniciante`, `Explorador`, `Astrônomo`) ficam em faixa de telemetria `IBM Plex Mono` separada por divisórias `1px`.
- **Feedback educativo sóbrio (`gov.uk/design-system`, `brilliant.org`):** após cada escolha, exibe estado textual explícito (`RESPOSTA CORRETA` / `RESPOSTA INCORRETA`, nunca apenas cor), as justificativas da função `classifyExoplanetHabitability`, o aviso sobre o limite do critério didático e foco movido automaticamente para o botão de avanço. Operável 100% por teclado (`Tab`, `Enter` e atalhos `1`, `2`, `3`).
- **Leveza visual por questão:** cada pergunta usa o SVG procedural determinístico (`ExoplanetFallbackSvg`) com rótulo `"Ilustração"` e tabela de dados medidos em mono, evitando instanciar múltiplos contextos WebGL durante a rodada. No resumo final, cada planeta aponta para sua ficha 3D completa em `/exoplanetas/[slug]`.

### Segurança, Validação no Servidor e Supabase

- **Pontuação recalculada exclusivamente no servidor (`POST /api/quiz/submit`):** o cliente envia apenas os 10 pares `{ slug, choice }`. O Route Handler valida sessão via `supabase.auth.getUser()`, aplica limite de taxa por usuário (`15s` entre envios e máximo `5` rodadas em `10 min`), consulta o catálogo oficial da NASA, recalcula acertos/sequência/pontos com `gradeQuizRound` e só então grava em `quiz_attempts` e `user_progress`.
- **RLS em todas as tabelas (`supabase/migrations/001_quiz_schema.sql`):** `profiles`, `quiz_attempts` e `user_progress` têm Row Level Security ativada com políticas `TO authenticated` restritas a `(select auth.uid())`.
- **Ranking público privado por design (`get_quiz_leaderboard`):** expõe apenas `posicao`, `nickname`, `nivel`, `pontos_totais` e `melhor_sequencia` — nunca `email` ou `user_id`.
- **Fluxo visitante → login:** visitantes jogam sem conta; as respostas da rodada concluída ficam temporariamente no `localStorage` com oferta **"Entrar para salvar no ranking"**, sincronizando automaticamente no servidor após login via link mágico ou Google.

---

## 15. Etapa 2.2 — Vizinhança estelar 3D (`/universo/vizinhanca`)

- **Convenção de coordenadas:** conversão direta de ascensão reta (`ra`), declinação (`dec`) e distância em parsecs (`sy_dist`) do NASA Exoplanet Archive (ICRS) para cartesiano `(x = d cos(dec) cos(ra), y = d cos(dec) sin(ra), z = d sin(dec))`, mapeado para Three.js Y-up destro (`[x, z, -y]`).
- **Desempenho:** renderização de todas as estrelas hospedeiras em um único `Points` com shader GLSL customizado (1 draw call), cores baseadas em temperatura efetiva (`st_teff` / tipo espectral), anéis de distância reais em `10`, `50`, `100` e `500 anos-luz`, e fallback completo em tabela ordenável sem WebGL.
- **Honestidade científica:** nota explícita sobre viés observacional (concentração aparente de sistemas na direção do campo do telescópio Kepler e prevalência de estrelas próximas).

---

## 16. Etapa 2.3 — Galáxias e navegação por escalas (`/universo/galaxias`)

- **Navegação por 4 escalas cósmicas:** `01 Sistema Solar → 02 Vizinhança estelar → 03 Via Láctea → 04 Grupo Local e além` (`ScaleNavigation`), mantendo consistência editorial com indicadores mono e foco visível.
- **Diagrama logarítmico de distâncias:** gráfico SVG clicável centrado na Via Láctea cobrindo de `0,16 M al` (LMC) até `61 M al` (NGC 1300).
- **Rigor científico na seção "E os planetas?":** nenhuma galáxia externa apresenta "planetas confirmados"; cada ficha explica o limite observacional atual e cita apenas o candidato `M51-ULS-1b` (Chandra, 2021) na ficha de M51 com nota explícita de candidato não confirmado.

---

## 17. Etapa 2.4 e 2.5 — Transição de viagem e quizzes gerados

- **Traço geométrico (`TravelLineArt`):** ilustrações vetoriais em linha fina (`1.4px`, `#EEF2F6` com acento único `#E5953A`) de foguete e astronauta alinhadas à geometria da marca Cosmos, sem gradientes, glow ou clip-art.
- **Comportamento da transição (`TravelProvider`):** dispara exclusivamente em mudanças de destino cósmico (~`0.95 s`), possui botão **"Pular"**, tecla `Esc` e clique para dispensar imediatamente, anuncia destino em `aria-live="polite"` e reduz-se a um fade curto sob `prefers-reduced-motion`.
- **Quizzes da base de conhecimento:** gerador determinístico (`lib/quiz/generator.ts`) a partir de `lib/universe/` com 4 modos em `/quiz` (Exoplanetas, Sistema Solar, Galáxias, Misto), Quiz rápido (3 perguntas) nas fichas de objetos, pontuação recalculada no servidor e amostra auditável em `docs/QUIZ-AMOSTRA.md`.

---

## 18. Etapa 2.6 — Orrery em data real, escala real e Missões 3D

- **Referências analisadas (apenas comportamento/estrutura, zero cópia de código):**
  - _Astro.Observer Orrery_ (AGPL — inspiração conceitual apenas): barra temporal com passos discretos, velocidade ajustável, modo seguir corpo e interruptores de escala real.
  - _NASA Eyes on the Solar System_: leitura contínua de coordenadas heliocêntricas e acompanhamento suave de câmera.
  - _NASA Science 3D Resources_: catálogo oficial de arquivos GLB públicos com crédito explícito de contribuidor.
- **Efemérides (`lib/solar/ephemeris.ts`):** elementos keplerianos oficiais da Tabela 1 do NASA/JPL (`1800–2050`), solução numérica da Equação de Kepler por Newton-Raphson (`tol = 10⁻⁶ grau`), aviso visual fora da faixa de validade e régua de distância em UA e tempo-luz (`1 UA = 149 597 870,7 km` IAU 2012, `c = 299 792,458 km/s` SI).
- **Escala real honesta:** dois interruptores independentes (`Distâncias reais` e `Tamanhos reais`) com texto explicativo quando ambos estão ativos e miras circulares discretas para que cada planeta permaneça clicável mesmo quando seu raio físico é subpixel.
- **Missões 3D (`/universo/missoes`):** 7 modelos GLB oficiais ≤ 2 MB (`243 KB` a `2,0 MB`), carregados estritamente sob demanda (`dynamic import`, `ssr: false`) com iluminação neutra, fallback de imagem oficial sem WebGL, fatos com fontes HTTPS e zero insígnias da NASA.

---

## 19. Estágio D1.5 — Efeitos de assinatura (Design 2.0)

- **Documentação de referências e licenças:** registrada em [`docs/MOODBOARD.md`](docs/MOODBOARD.md), incluindo o protótipo autoral de referência (`docs/referencias/prototipo-vivo-webgl.html`) e a verificação de licenças (`gsap` Standard "No Charge" License / `lenis` MIT).
- **Canvas único persistente no Hero (`SolarSystemHero` + `SolarSystemScene`):** unifica a abertura em close-up da **Terra por shader GLSL** (`lib/shaders/earthShader.ts` — dia/noite, luzes urbanas em âmbar, nuvens em movimento, brilho especular nos oceanos e espalhamento atmosférico Fresnel) com o **Sistema Solar completo** e **Sol por shader GLSL** (`lib/shaders/sunShader.ts`), conectados por travelling contínuo de 3 atos via **Lenis + GSAP ScrollTrigger**.
- **Retícula "lock-on" (`ObservationReticle`):** 4 colchetes finos em `#E5953A` projetados em tempo real sobre corpos 3D em ponteiros finos, com realce direto em toque e desligamento automático sob `prefers-reduced-motion`.
- **Transição voo de câmera (`TravelWarpCanvas`):** shader WebGL leve de distorção radial periférica e aberração cromática curta em `TravelProvider`, desativado automaticamente em **Modo leve** e `prefers-reduced-motion`.
- **Clima espacial vivo (`/hoje`):** `LiveSunCanvas` reage em tempo real às classes de erupção solar (`M`/`X`) e CMEs direcionadas à Terra (NASA DONKI / NOAA SWPC GOES).
- **Tipografia viva e micro-interações:** `LineRevealTitle`, `RollingNumber`, `MagneticAction`, destaque bidirecional linha/barra ↔ 3D (Hero e Orrery) e `FocusRevealImage` (APOD e Galáxias).

---

## 20. Harmonização Editorial 2.0 — Tipografia de 3 Vozes e Arquitetura de Navegação

- **Sistema tipográfico autoral (via `next/font/google`):**
  - **Display (`Unbounded`, 400/500/600):** aplicada globalmente em `h1`, `h2`, `h3` e na marca `COSMOS`, com tracking `-0.025em` e presença arquitetural de observatório.
  - **Editorial / Leitura (`Newsreader`, 400/500 normal e itálico):** aplicada ao corpo de texto, subtítulos em itálico e notas científicas, substituindo a sans-serif corporativa por uma voz de revista científica / monografia.
  - **Telemetria / Interface (`Martian Mono`, 400/500):** aplicada à barra de navegação, botões, tabelas numéricas, coordenadas, datas UTC e legendas de instrumentos.
- **Paleta refinada:** fundo `#05070A`, superfícies `#0B0F15`, divisórias hairline `#1E2630`, texto `#EEF2F6` / `#B7C2CD` / `#8A96A3` e acento único **Âmbar Solar** `#F2A23A` com tinta `#14110D` nos botões primários.
- **Navbar arquitetural:** removida a moldura flutuante estilo SaaS em favor de um cabeçalho limpo de largura total com linha inferior de `1px`, fundo transparente sobre o hero que transita para vidro fosco ao rolar, e sublinhado âmbar no item ativo.
