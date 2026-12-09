# Cosmos — Etapa 6.2 e Fase 2 (Explorador do Universo)

> Ordem recomendada: **Etapa 7 (quiz + Supabase)** em andamento ou concluída → **6.2** → **2.1** → **2.2** → **2.3** → **2.4** → **2.5** → **Design 2.0** (depois de me mandar as sugestões do Gemini) → **Etapa 8** (polimento e deploy).
>
> Envie **um prompt por vez**. Todos assumem o `DESIGN.md` atual e a seção "Anti-padrões a evitar" (sem pílulas com bolinha, sem eyebrows roxos, sem glow, sem gradiente roxo-azul, sem cards flutuantes). Se o Design 2.0 mudar o visual, as regras novas valem a partir dele.
>
> Regra de ouro de conteúdo: **nenhum dado ou fato entra sem fonte verificável**. Na dúvida, o item é omitido e listado no relatório.

---

## ETAPA 6.2 — Exoplanetas: 3D mais fiel e conteúdo visual honesto

**Contexto:** não existem imagens reais nem modelos 3D "oficiais" de exoplanetas. Nenhum foi fotografado com detalhe de superfície. Tudo o que se mostra é representação. O objetivo é que cada planeta pareça **coerente com seus dados e único**, e que o site deixe claro o que é medido, o que é estimado e o que é ilustração.

### Referências (abra e analise, sem copiar código ou assets)

- eyes.nasa.gov/apps/exo (Eyes on Exoplanets) e exoplanets.nasa.gov (conceitos artísticos e "Exoplanet Travel Bureau")
- NASA Exoplanet Archive (catálogo e sistemas)
- threejs.org/examples e documentação do drei (shaders, atmosfera, ruído)
  Registre decisões no `DESIGN.md` (seção "Etapa 6.2").

### Implementação

1. **Classes de planeta com visual próprio** (função pura `classifyPlanet` em `lib/exoplanets/`, testada). Usar raio, temperatura de equilíbrio, período orbital e tipo/temperatura da estrela. Classes mínimas: rochoso frio/gelado, rochoso temperado, rochoso quente/lava, super-Terra, sub-Netuno/mini-Netuno (nebuloso), gigante de gelo, gigante gasoso frio, júpiter quente, júpiter ultraquente. Cada classe com shader e paleta próprios (continentes/oceanos/calotas só onde faz sentido fisicamente; faixas e tempestades em gasosos; brilho térmico em ultraquentes).
2. **Semente determinística:** a aparência de cada planeta deriva de um hash do nome, para ser única e **sempre igual** a cada visita (nada de aleatório novo a cada carregamento).
3. **Rotação síncrona:** para planetas muito próximos da estrela (período curto), mostrar lado diurno iluminado e lado noturno escuro, com o terminador visível. Para os demais, rotação lenta.
4. **Luz da estrela:** cor e intensidade da luz derivadas de `st_teff` (anã vermelha avermelhada, estrela amarela quente, etc.), com luz ambiente/hemisférica suficiente para o disco nunca ficar ilegível.
5. **Painel "Sistema":** estrela hospedeira (disco colorido por temperatura, tamanho relativo) e diagrama orbital de todos os planetas do sistema (busque por `hostname`; use `pl_orbsmax` e `pl_orbper`; adicionar as colunas necessárias na rota). Cada planeta do diagrama é clicável e leva à sua página. Ex.: TRAPPIST-1 mostra os 7 planetas.
6. **Comparativo de tamanho:** círculos em escala (Terra, Júpiter e o planeta) em bloco à parte, com a razão em mono. A esfera 3D sempre cabe inteira na moldura.
7. **Conceitos artísticos oficiais da NASA (curados):** para ~20 a 30 planetas famosos (TRAPPIST-1 e/f/g, Proxima b, Kepler-452b, Kepler-186f, Kepler-22b, 51 Pegasi b, HD 209458 b, HD 189733 b, 55 Cnc e, TOI-700 d, LHS 1140 b etc.), exibir a imagem de conceito artístico com crédito completo e link da fonte. **Antes de usar cada imagem, verificar a licença/política de uso (NASA, ESA, ESO) e registrar em `/lib/exoplanets/artist-concepts.ts` (url, crédito, licença, página de origem).** Se não for possível confirmar a licença, não usar. Baixar para `/public/` apenas quando a licença permitir; caso contrário, usar a URL oficial com `next/image` e crédito.
8. **Rótulo de fidelidade** em cada página, em texto mono e sem enfeite: "Dados medidos" (tabela), "Dados estimados" (massa, quando inferida) e "Ilustração" (3D e conceito artístico). Manter o aviso "Nenhuma imagem real deste planeta existe".
9. Desempenho: um único `<Canvas>` por página, instâncias de shader reutilizadas, `dynamic import`, pausa fora da tela, fallback SVG, `prefers-reduced-motion`.

### Regras

- Testes unitários para `classifyPlanet` e para o hash determinístico.
- Ao final: lista de arquivos, prints de pelo menos 8 planetas de classes diferentes, licenças verificadas e itens omitidos. Rode format, lint, typecheck, testes e build. Não avance.

---

## ETAPA 2.1 — Base de conhecimento do universo + fichas do Sistema Solar

**Objetivo:** criar a **fonte única de conteúdo** (site e quizzes leem os mesmos dados) e as fichas educativas do Sistema Solar.

### Referências (abra e analise)

- science.nasa.gov (Solar System Exploration), esa.int, JPL Solar System Dynamics (ssd.jpl.nasa.gov)
- Organização de fichas editoriais: webbtelescope.org e britannica.com (apenas estrutura da informação)

### Implementação

1. **Modelo de dados** em `lib/universe/` (TypeScript + validação com Zod, que já pode ser adicionado se necessário; me avise):
   - `UniverseObject`: `id`, `slug`, `type` (star, planet, dwarf-planet, moon, small-body-region, galaxy, exoplanet-system), `namePt`, `nameEn`, `parentId`, `keyData` (valores numéricos com unidade e fonte), `facts` (cada fato: `text`, `source: {name, url}`, `difficulty: 1|2|3`, `topic`), `media` (tipo, url, crédito, licença), `relatedIds`.
   - Regra de validação (rodando no build e nos testes): **todo fato precisa de fonte com URL**, todo `media` precisa de crédito e licença.
2. **Conteúdo inicial (revisado e com fonte):** Sol; 8 planetas; Lua; luas principais (Fobos, Deimos, Io, Europa, Ganimedes, Calisto, Titã, Encélado, Tritão); planetas anões (Ceres, Plutão, Éris, Haumea, Makemake); Cinturão de Asteroides, Cinturão de Kuiper e Nuvem de Oort. Para cada objeto: 5 a 8 fatos distintos (variando dificuldade) e dados-chave com unidade.
3. **Páginas** `/universo` (índice por escala e tipo) e `/universo/[slug]` (ficha editorial: tabela de dados em mono, fatos com fonte, mídia com crédito, objetos relacionados e espaço reservado para "Quiz rápido de 3 perguntas").
4. **Unificar:** `lib/solar/planets.ts` e o painel do hero passam a ler a base de conhecimento (sem duplicar fatos). O painel lateral ganha o link "Ver ficha completa".
5. **Arquivo de revisão:** gerar `docs/REVISAO-CONTEUDO.md` com todos os fatos e fontes em tabela, para eu conferir por amostragem.

### Regras

- Fatos conservadores; nada de superlativos sem fonte ("o maior", "o único") a menos que a fonte diga.
- Testes unitários da validação do schema.
- Ao final: relatório, quantidade de objetos e fatos, itens omitidos por falta de fonte. Rode format, lint, typecheck, testes e build. Não avance.

---

## ETAPA 2.2 — Vizinhança estelar (mapa 3D das estrelas com planetas)

**Objetivo:** um mapa 3D real das estrelas hospedeiras de exoplanetas ao redor do Sol, a partir dos dados do NASA Exoplanet Archive (`ra`, `dec`, `sy_dist`, `st_teff`, `st_rad`, `sy_pnum`).

### Referências (abra e analise)

- eyes.nasa.gov/apps/exo, stellarium-web.org, galaxymap.org (navegação em mapas estelares)
- bruno-simon.com e lusion.co (suavidade de câmera)

### Implementação

1. **Posições:** converter coordenadas equatoriais (ICRS) + distância em parsecs para cartesianas (x = d·cos(dec)·cos(ra), y = d·cos(dec)·sin(ra), z = d·sin(dec)), com o Sol na origem. Documentar a convenção e testar a função com casos conhecidos.
2. **Renderização eficiente:** milhares de estrelas com `Points`/instancing (um único draw call), cor pela temperatura (`st_teff`), tamanho sutil pelo raio. Rótulos só para a estrela sob o cursor e para as mais próximas, em mono.
3. **Controles:** órbita da câmera, zoom suave, botão "Voltar ao Sol", anéis de escala (10, 50, 100, 500 anos-luz) em linhas finas com legenda mono, filtros (distância máxima, nº de planetas, tipo de estrela) e busca por nome.
4. **Interação:** clicar em uma estrela abre painel editorial (nome, tipo espectral, temperatura, distância em anos-luz, lista de planetas com link para `/exoplanetas/[slug]`).
5. **Rota** `/universo/vizinhanca`; versão sem WebGL: tabela ordenável das estrelas mais próximas.
6. Desempenho (obrigatório): dados do servidor com cache; `dynamic import` ssr:false; `dpr` limitado; pausa fora da tela; perfil de dispositivo fraco reduz a contagem de pontos.

### Regras

- Dado do Archive é a única fonte; mostrar a data da última atualização.
- Texto explicando o que o mapa mostra e o que **não** mostra (só estrelas com planetas conhecidos; viés de detecção).
- Ao final: relatório, medição de FPS, como testar. Rode format, lint, typecheck, testes e build. Não avance.

---

## ETAPA 2.3 — Galáxias e navegação por escalas

**Fato científico que o conteúdo deve respeitar:** praticamente todos os exoplanetas confirmados estão na Via Láctea. Não existe catálogo de planetas em outras galáxias; há apenas raríssimos **candidatos** (por exemplo, um candidato em M51 apontado por observações de raios X em 2021), nenhum confirmado. O site **nunca** deve mostrar "planetas de Andrômeda" como se existissem; deve explicar por que ainda não os detectamos. Verifique cada afirmação em fonte oficial (NASA, ESA, NED/IPAC, Nature Astronomy) antes de escrever.

### Referências (abra e analise)

- "Powers of Ten" (Eames Office) e eyes.nasa.gov (navegação por escala)
- science.nasa.gov/hubble e webbtelescope.org / esahubble.org (galerias e fichas de galáxias)
- ned.ipac.caltech.edu e simbad.cds.unistra.fr (dados de referência)

### Implementação

1. **Navegação por escalas** (componente de topo, estilo editorial, em mono): Sistema Solar → Vizinhança estelar → Via Láctea → Grupo Local e além. Cada nível leva à sua página e mostra a escala em anos-luz.
2. **Galáxias curadas (10 a 12), na base de conhecimento (2.1):** Via Láctea, Grande Nuvem de Magalhães, Pequena Nuvem de Magalhães, Andrômeda (M31), Triângulo (M33), M81, M51 (Redemoinho), M101 (Cata-vento), M104 (Sombreiro), Centaurus A, NGC 1300 e uma de sua escolha bem documentada. Para cada: tipo morfológico, distância (em milhões de anos-luz, com fonte), diâmetro, nº estimado de estrelas, constelação, curiosidades verificadas, e **imagem real do Hubble/Webb/ESO com crédito e licença conferidos**.
3. **Páginas:** `/universo/galaxias` (diagrama de distâncias em escala logarítmica, em SVG, com a Via Láctea ao centro) e `/universo/galaxias/[slug]` (ficha + imagem + posição no diagrama + seção "E os planetas?" explicando o limite de detecção, com os candidatos descritos de forma honesta e fonte).
4. **Via Láctea:** como não temos foto externa da nossa galáxia, usar apenas representações oficiais **rotuladas como conceito artístico** (NASA/JPL-Caltech), com a posição do Sol indicada. Ligar com o mapa estelar da 2.2.
5. Mídia: `next/image`, dimensões fixas, `alt` descritivo, crédito visível.

### Regras

- Qualquer dado sem fonte confiável é omitido e listado no relatório.
- Atualizar `docs/REVISAO-CONTEUDO.md`.
- Ao final: relatório, rode format, lint, typecheck, testes e build. Não avance.

---

## ETAPA 2.4 — Transição de viagem (foguete e astronauta)

**Objetivo:** uma animação marcante, mas sóbria, ao viajar entre destinos. Precisa conviver com o visual editorial atual (ou com o Design 2.0, se já aplicado).

### Referências (abra e analise, sem copiar)

- Filme "Powers of Ten" (Eames) para a sensação de zoom entre escalas
- eyes.nasa.gov (viagem de câmera entre corpos)
- lusion.co e activetheory.net (transições com identidade)

### Implementação

1. **Quando dispara:** apenas em **mudança de destino** (abrir um planeta, estrela ou galáxia, ou trocar de escala). Nunca em hover, abertura de painel ou rolagem.
2. **Como é:** transição de ~0,9 a 1,2 s: a câmera faz o zoom/travelling na cena 3D (ou fade escuro nas páginas sem 3D), um **foguete em line-art** (mesma linguagem da logo: traço fino, branco-gelo e um detalhe âmbar) cruza a tela em curva, e um texto de telemetria em mono aparece ("Destino: Marte · distância: 1,52 UA"). Sem emojis, sem estrelas cadentes cartoon, sem confete.
3. **Astronauta guia:** pequena figura em line-art no canto do painel de informações, que apresenta a "curiosidade do dia" do objeto (texto vindo da base de conhecimento). Estático por padrão; micro-animação sutil ao abrir.
4. **Controle:** botão "Pular" e tecla Esc/clique interrompem imediatamente; `prefers-reduced-motion` troca por um fade simples; a animação não bloqueia o carregamento nem atrasa a navegação por teclado.
5. **Implementação:** contexto `TravelProvider` com Motion; SVGs próprios (sem dependências novas); tempo e easing definidos em `lib/motion.ts`. A viagem usa a mesma interpolação de câmera do hero.
6. Desempenho: sem custo extra quando não está ativa; 60 fps em desktop.

### Regras

- Respeitar acessibilidade (anúncio em `aria-live` do destino, foco gerenciado ao chegar).
- Atualizar `/design` com os SVGs do foguete e do astronauta e as regras de uso.
- Ao final: relatório, como testar. Rode format, lint, typecheck e build. Não avance.

---

## ETAPA 2.5 — Quizzes gerados a partir da base de conhecimento

**Objetivo:** reaproveitar a base de conhecimento (2.1 a 2.3) e o módulo de habilidade da Etapa 7 para gerar quizzes por tema e nível.

### Referências (abra e analise, sem copiar)

- duolingo.com (progressão), brilliant.org (explicações curtas), gov.uk/design-system (feedback sóbrio)

### Implementação

1. **Gerador** em `lib/quiz/`: modelos de pergunta a partir dos fatos e dados-chave: múltipla escolha ("Qual planeta tem...?"), verdadeiro/falso, ordenar por tamanho/distância, comparar dois objetos, "qual destes é uma galáxia espiral?", habilidade de exoplanetas (já existente). Distratores do mesmo tipo de objeto, nunca absurdos nem ambíguos.
2. **Dificuldade:** níveis 1 a 3 mapeados para Iniciante, Explorador e Astrônomo (já previstos), usando o campo `difficulty` dos fatos.
3. **Modos:** Sistema Solar, Exoplanetas, Galáxias e Misto; rodada de 10 perguntas; revisão ao final com explicação, fonte e link para a ficha do objeto.
4. **Qualidade:** testes automáticos garantindo exatamente uma resposta correta por pergunta, nenhuma pergunta sem fonte e ausência de distratores iguais à resposta. Gerar `docs/QUIZ-AMOSTRA.md` com 30 perguntas de amostra para eu revisar.
5. **Supabase (Etapa 7):** reaproveitar autenticação, `quiz_attempts` e `user_progress` (adicionar o campo de modo/tema), mantendo a **pontuação calculada no servidor** e as políticas de RLS.
6. Botão "Quiz rápido" nas fichas de `/universo/*` com 3 perguntas do próprio objeto.

### Regras

- Nenhuma pergunta depende de dado sem fonte.
- Acessibilidade total por teclado, feedback também em texto.
- Ao final: relatório e amostra de perguntas. Rode format, lint, typecheck, testes e build.

---

## DEPOIS: Design 2.0

Não começar antes de receber o briefing de design (as sugestões do Gemini revisadas). O prompt de design vai preservar: acessibilidade, os "Anti-padrões a evitar" que valerem, o desempenho do 3D e os conteúdos acima.
