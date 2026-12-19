# Cosmos — Evolução (adaptada ao estado real do projeto)

> Este arquivo **substitui** os prompts de direção visual anteriores (Design 2.0, 3.0 e 4.0, e os trechos visuais do `prompt-nave-2-0.md`), que assumiam um estilo "observatório editorial" que o projeto não tem mais. Os itens de **conteúdo, jogo, atividades e Arquivos Classificados** do `prompt-nave-2-0.md` continuam valendo e são retomados aqui.
> Salve em `docs/prompt-evolucao-cosmos.md`. Um estágio por vez, com commit, prints e relatório.

## Estado atual (RESUMO-PROJETO.md e prints)

O Cosmos é um **hub 3D estilo jogo**: nave com astronauta controlado por WASD (3ª pessoa, jetpack, Zero-G), alas por tema (Terra e Hoje, Universo, Orrery, Missões, Vizinhança, Galáxias, Exoplanetas, Quiz, Sobre), Academia com XP, sequência diária e "Sala com Amigos (Kahoot)", Cultura & Enigmas (decodificador SETI, teorias, filmes vs. ciência, livros, notícias), voo de foguete pelo Sistema Solar, 17 rotas, 13 APIs, 46 objetos e 226 fatos com fonte, 17 modelos GLB da NASA, 79 testes e 109 a 144 FPS.

**Observado nos prints (desktop 1440 e celular 390):**

1. **HUD sobrecarregado:** duas fileiras com 9 a 10 botões no topo (3ª Pessoa, Zero-G, som, Mapa, Tour 3D, Academia & Kahoot, Cultura & Enigmas, Leve, Páginas) mais XP, estrelas e frascos; no celular os botões se sobrepõem ao personagem e uns aos outros.
2. **Nave vazia e repetitiva:** o piso é uma faixa azul enorme com listras que **produzem efeito moiré** (aliasing); as paredes têm pouco ou nenhum detalhe; as estações são o mesmo pedestal branco com um objeto em cima; áreas inteiras sem parede ("alas abertas") e sem nada para fazer entre uma estação e outra.
3. **Sistema Solar poluído:** anéis amarelo/azul de "boost" (`SPACE_BOOST_RINGS`) soltos, rótulos de todos os corpos ao mesmo tempo, cubos de asteroides espalhados, foguete pequeno e quase preto (silhueta ilegível), escala didática comprimida.
4. **Paleta espalhada:** azul-marinho, laranja, amarelo, ciano, verde e rosa disputam atenção; os "chips" (etiquetas coloridas) aparecem em quase todo bloco, com estilos diferentes.
5. **Arquitetura acumulada:** 4 mudanças de direção sem remover o código antigo, **3 Sistemas Solares paralelos**, `CosmosGameHub` com ~3.000 linhas.
   **Pontos fortes (preservar):** dados reais e resilientes, base de conhecimento validada por schema, modelos oficiais da NASA, pontuação segura no servidor com RLS, testes, desempenho, a ideia de jogo em si.

## Decisões de produto

1. **Direção visual: manter a identidade de jogo "cartoon sci-fi" e torná-la coerente.** Não voltar ao estilo editorial. Coerência = paleta disciplinada, hierarquia, poucos tipos de componentes, e uma nave densa e bonita.
2. **Podar antes de crescer.** Nenhum recurso novo entra antes de consolidar (M0 e M1).
3. **Uma nave, um Sistema Solar, um modelo de navegação.** A nave é a casa; as páginas clássicas ficam como "Páginas"/Modo simples.
4. **Ordem de prioridade:** M0 a M3 (qualidade e identidade) → M4 e M5 (conteúdo e jogo) → M6 a M8 (multiplayer, easter eggs, polimento).

## Regras para todos os estágios

- Não reescrever do zero: refatorar, remover duplicatas e reaproveitar o que funciona. Preservar rotas, dados, testes, Supabase/RLS, quiz, cache, créditos e a pontuação validada no servidor.
- **Fase de plano antes de cada estágio grande:** o agente escreve o plano curto (arquivos que serão tocados, riscos) e só então implementa. Um commit por estágio.
- Acessibilidade e **Modo simples/Leve** sempre; `prefers-reduced-motion`; teclado e toque; metas de FPS e Lighthouse (desktop 90+, mobile 80+); medir antes e depois.
- Licenças e créditos de **todo** asset em `docs/CREDITOS.md` (apenas CC0, domínio público ou licença verificada). Referências são só inspiração (nenhum código, texto ou arte copiado).
- Nenhum fato sem fonte; ilustração sempre rotulada; viagem a outras estrelas e galáxias é **simulada e rotulada**; sem planetas inventados fora da Via Láctea.
- Ao fim de cada estágio: relatório curto, prints antes/depois (desktop e celular), FPS e peso, pendências; rodar format, lint, typecheck, testes e build.

---

# M0 — Consolidação (limpar a casa)

```
Leia docs/prompt-evolucao-cosmos.md, docs/RESUMO-PROJETO.md e docs/screens/. Execute SOMENTE o ESTÁGIO M0.
```

1. Mapear e remover o código morto das 4 direções visuais anteriores (componentes, estilos, rotas, assets sem uso) com ferramenta de análise (ex.: knip/ts-prune) e revisão manual; registrar em `docs/LIMPEZA.md` o que saiu.
2. **Unificar os 3 Sistemas Solares em um só motor** com modos (visão orbital, voo de foguete, Orrery em data real), reaproveitando o melhor de cada um. Rotas antigas redirecionam para o modo correspondente.
3. **Quebrar o `CosmosGameHub`** em módulos pequenos (estado, mundo 3D, HUD, estações, mini-jogos, integração Supabase), com limite de ~400 linhas por arquivo, tipos claros e testes dos módulos puros.
4. Um único modelo de navegação: nave (padrão) ⇄ páginas clássicas (Modo simples), com a mesma URL para o mesmo conteúdo.
5. Entregar `docs/ARQUITETURA.md` (diagrama de módulos, fluxo de dados, convenções).

# M1 — HUD e usabilidade

```
Leia docs/prompt-evolucao-cosmos.md e execute SOMENTE o ESTÁGIO M1.
```

1. Reduzir o topo a **no máximo 5 ações visíveis** (menu, mapa, Academia, Cultura e Enigmas, configurações); mover 3ª Pessoa, Zero-G, som, Leve, Tour e Páginas para um painel de configurações e atalhos de teclado; uma fileira só.
2. Mostrar XP e progresso em um único indicador. Dicas de controle contextuais (aparecem quando relevantes, somem depois).
3. **Celular:** corrigir as sobreposições a 390 px, joystick e botões de ação em zonas seguras, sem cobrir o personagem; testar em 360, 390, 414 e paisagem; gestos de câmera consistentes.
4. Tutorial de primeiro acesso curto (≤ 30 s), pulável, com o astronauta guiando.
5. Foco, contraste, navegação por teclado e leitor de tela em todas as janelas (Academia, Cultura, Mapa).

# M2 — Direção de arte da nave (densa, coerente, bonita)

```
Leia docs/prompt-evolucao-cosmos.md e execute SOMENTE o ESTÁGIO M2. Comece com um plano por ala, depois implemente ala por ala.
```

1. **Paleta disciplinada** em tokens: base índigo/azul-noite, **um acento de ação** (laranja), **um de informação** (ciano), amarelo só para XP/recompensa, verde/vermelho só para certo/errado. No máximo 3 matizes de acento por tela. Definir 3 tipos de chip e 2 de botão e aplicar em todo o site.
2. **Corrigir o piso:** eliminar o moiré (mipmaps, anisotropia, textura de menor frequência, ruído leve ou material com bordas suavizadas) e dar variedade (placas, marcações, grades, sujeira leve, sinalização).
3. **Regra dos 25%:** nenhuma parede/piso/teto liso ocupa mais de ~25% da tela. Cada ala ganha painéis com chanfros, tubulações, cabos, etiquetas em português ("DECK 2 · ALA LESTE"), janelas e vigias com o espaço, luminárias, cartazes, objetos de uso, plantas na estufa, equipamentos na sala de máquinas.
4. **Fechar as alas abertas** (paredes, portas que deslizam, eclusas) e criar **decks** ligados por elevador, para a nave parecer um lugar e não um corredor com plataformas.
5. **Estações únicas:** cada estação com forma, cor e função própria (cúpula do telescópio, mesa holográfica do Orrery, balcão de missões, cabine do quiz), em vez do mesmo pedestal; ponto de interesse com brilho sutil e prompt "E · Abrir".
6. Iluminação com intenção (luz pontual poucas, emissivos e sombras falsas/AO pré-calculado), instancing e LOD para manter o FPS; fallback para o Modo leve.
7. Peças: kits CC0 (Kenney, Quaternius) ou geometria própria, com licença registrada.

# M3 — Sistema Solar único: escala real, foguete e viagem

```
Leia docs/prompt-evolucao-cosmos.md e execute SOMENTE o ESTÁGIO M3.
```

1. **Remover `SPACE_BOOST_RINGS`** e todo efeito de "boost" visual. No lugar, uma **manete de tempo/velocidade** discreta no painel do foguete (marcas 1x, 10x, 100x…), com velocímetro em km/s e em % da luz, distância ao destino e tempo de luz.
2. **Escala real** de tamanhos e distâncias (com alternância para "escala didática", rotulada). Em escala real, os planetas são minúsculos: usar marcadores de busca (retículas) que aparecem à distância e somem ao chegar; cinturão e Kuiper realmente esparsos.
3. **Limpar a cena:** rótulos só para o corpo sob o cursor, o alvo e os mais próximos; asteroides como pontos discretos; órbitas finas; Sol e planetas mais bonitos (materiais, atmosfera, anéis com sombra, luzes da Terra à noite).
4. **Foguete legível e bonito:** modelo com cores claras e iluminação adequada (hoje é uma silhueta quase preta), rastro, câmera de perseguição suave; cabine com o astronauta.
5. **Posições reais:** planetas por efeméride do JPL (data ajustável) e sondas reais (Voyager 1 e 2, Parker, Juno etc.) via JPL Horizons, com cache e fallback. Verificar endpoints e limites antes de usar.
6. **Escalas navegáveis:** Sistema Solar → heliopausa e Nuvem de Oort → vizinhança estelar → Via Láctea → galáxias, com salto simulado e rotulado; telescópio para fotografar objetos (álbum).
7. Chegada a um destino abre a ficha (reaproveitando a base de conhecimento) e registra a descoberta no códice.

# M4 — Conteúdo denso (de 46 para 400+ verbetes) e Arquivos Classificados

```
Leia docs/prompt-evolucao-cosmos.md e docs/prompt-nave-2-0.md (seções 1.4, 1.6 e do banco inicial). Execute SOMENTE o ESTÁGIO M4.
```

1. **Meta:** 400+ verbetes com fonte, cobrindo Sol; planetas; luas (as principais detalhadas e as ~200 conhecidas catalogadas); planetas anões; asteroides e cometas notáveis; tipos de estrelas e estrelas famosas; 88 constelações; os 110 objetos Messier; nebulosas, aglomerados, galáxias, buracos negros, cosmologia; missões, sondas, telescópios, foguetes e estações; astronautas e a história da corrida espacial; astrobiologia; física do espaço; observação do céu; eclipses e auroras; clima espacial; Brasil no espaço (AEB, INPE, Alcântara, Marcos Pontes); agenda de lançamentos.
2. **Popular a partir de bases abertas** com script reprodutível (`scripts/import-*`) e cache: JPL Small-Body Database, JPL Horizons, NASA Exoplanet Archive, catálogos como OpenNGC e HYG, USGS Planetary Nomenclature, catálogo de missões do NSSDCA, Launch Library 2. **Verificar licenças e termos de cada fonte** e registrar. Texto explicativo curto escrito à mão (em português, com fonte) para os verbetes principais; os demais com dados estruturados.
3. Schema com validação (fonte obrigatória, data de acesso, classe do conteúdo) e `docs/REVISAO-CONTEUDO.md` com amostra para conferência.
4. **Arquivos Classificados** sobre o que já existe em Cultura & Enigmas (decodificador SETI, teorias, filmes vs. ciência): adicionar as classes (fato, teoria científica, hipótese em debate, especulação, mito popular, boato desmentido, ilusão, imagem falsa), a mecânica de **palpite antes da revelação**, pontos de Detetive e a revelação com origem, evidências, como verificar e fontes (mínimo 2 fontes independentes, uma primária). Começar pelos 30 itens do `prompt-nave-2-0.md`, confirmando as fontes e omitindo o que não for confirmável. Separar hipótese legítima (Planeta Nove) de boato (Nibiru, Terra plana).

# M5 — Jogo e progressão (viciante sem manipular)

```
Leia docs/prompt-evolucao-cosmos.md e execute SOMENTE o ESTÁGIO M5.
```

1. Amarrar tudo em um **códice** (planetas, luas, galáxias, sondas, fatos, mitos desvendados, easter eggs, fotos do telescópio) com percentual de conclusão, ligado ao XP e às conquistas existentes.
2. **Missão diária** com dados reais (1 minuto), sem punição por faltar; sequência de dias apenas como bônus leve.
3. **Mini-jogos curtos** nas estações, cada um com tutorial de 10 segundos, teclado e toque: pouso lunar, golfe lunar (gravidade 1/6), transferência orbital até Marte (modo simples), telescópio, rádio com sons reais da NASA (licença verificada).
4. "Meu céu hoje" e "Céu do meu aniversário" (planetas na data e imagem astronômica do dia daquela data).
5. Patentes, emblemas de missão desenhados para o projeto e desbloqueios por aprendizado (cabines, trajes, alas extras).
6. Proibido: caixas de recompensa, cobrança, urgência artificial, notificações insistentes, culpa por faltar. O público inclui crianças: privacidade e LGPD, dados mínimos.

# M6 — Jogar com amigos (tempo real)

```
Leia docs/prompt-evolucao-cosmos.md e execute SOMENTE o ESTÁGIO M6. Comece auditando o que a "Sala com Amigos (Kahoot)" faz hoje.
```

1. Auditar: a sala de amigos atual usa tempo real de verdade ou é simulada/local? Reportar antes de mexer.
2. **Sala ao vivo de quiz (estilo Kahoot):** anfitrião cria sala com PIN, jogadores entram pelo celular com apelido, perguntas sincronizadas, pontuação por acerto e velocidade **calculada no servidor**, ranking ao vivo e pódio; modo para turmas (professor).
3. **Nave compartilhada (estilo "Gather"):** os amigos aparecem como astronautas andando pela mesma nave, com emotes e frases prontas (sem chat livre); **viagem em tripulação** de foguete com votação do destino.
4. Supabase Realtime (presença e broadcast), salas que expiram, limites de taxa, filtro de apelidos, nenhum dado pessoal, aviso de privacidade; conferir limites e custos do plano e documentar; testes de carga simples.

# M7 — Easter eggs

```
Leia docs/prompt-evolucao-cosmos.md e execute SOMENTE o ESTÁGIO M7.
```

20 easter eggs integrados às alas (sem assets nem textos protegidos de terceiros; referências viram "piscadelas" em texto), cada um registrado no códice como descoberta e listado em `docs/EASTER-EGGS.md` (spoiler). Ideias: código Konami, patinho de borracha flutuando, cafeteira de espresso real da ISS com café esférico, quadro do "Pálido Ponto Azul" (paráfrase, no máximo uma citação curta com autoria), toca-discos do Golden Record, número 42 no console de coordenadas, luz piscando explicando o alarme 1202 da Apollo 11, página 404 como "Sinal perdido" com a frase real da Apollo 13, cartaz "6EQUJ5", cometa raro (1% por visita) colecionável, cor do traje, ASCII de foguete no console do navegador, 10 cliques na logo.

# M8 — Polimento, voz e entrega

```
Leia docs/prompt-evolucao-cosmos.md e execute SOMENTE o ESTÁGIO M8.
```

1. **Voz da nave:** reescrever os textos genéricos na voz do computador de bordo (seca, técnica, com humor discreto), específicos e curtos, sem clichês de marketing.
2. Script de auditoria (`audit:style`) que reprova cores, fontes e componentes fora dos tokens e as palavras de marketing genérico; rodando no CI.
3. Desempenho (Lighthouse e FPS em desktop e celular), acessibilidade completa, cross-browser, créditos e licenças, README e `DESIGN.md` atualizados com a direção final e prints, testes e build.
