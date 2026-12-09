# Roteiro completo do Cosmos — versão 2 (tudo o que falta fazer)

Esta versão substitui o `roteiro-cosmos.md`. Novidade: **Passo 9 (Etapa 2.6: Orrery com data real, escala real e Missões com modelos 3D da NASA)**.

## Situação

- **Concluídas:** Etapas 1 a 7 + 6.1 + 6.2 + 2.1 (dados da NASA, design editorial, hero 3D, logo e fundo, dashboard `/hoje`, catálogo e fichas de exoplanetas 3D, base de conhecimento `/universo`, quiz + Supabase `/quiz`).
- **Próximo:** Passo 5 (Etapa 2.2 — Mapa estelar 3D), seguido de 2.3 (Galáxias), 2.4 (Viagem foguete/astronauta), 2.5 (Quizzes gerados), 2.6 (Orrery, escala real e Missões), Design 2.0 e Etapa 8 (Deploy).

## Preparação (uma vez só)

1. Pasta `projetos\cosmos\docs\` com estes arquivos: `prompt-etapas-5-a-8.md`, `prompt-fase-2-explorador.md` e este `roteiro-cosmos-v2.md`.
2. Projeto em um repositório Git (GitLab). **Commit a cada etapa aprovada** (`git commit -m "etapa X aprovada"`).
3. Se o Antigravity ficar lento ou confuso, abra conversa nova e comece com: _"Leia o DESIGN.md e docs/roteiro-cosmos-v2.md. Estamos no Passo X."_

## Rotina de cada etapa

1. Cole a mensagem no Antigravity.
2. Quando terminar, teste no navegador e confira a lista "Você confere".
3. Se estiver bom: commit.
4. Me mande o relatório em texto e os prints para eu revisar antes de você seguir.

---

# PASSO 1 — Etapa 6.1 + 6.2 (ajustes + exoplanetas com 3D melhor)

_(Concluído)_

---

# PASSO 2 — Revisão do `habitability.ts` (comigo)

_(Concluído / conteúdo enviado para revisão)_

---

# PASSO 3 — Etapa 2.1 (base de conhecimento + fichas do Sistema Solar)

_(Concluído — 27 objetos, 144 fatos com fonte em `lib/universe/` e `docs/REVISAO-CONTEUDO.md`)_

---

# PASSO 4 — Etapa 7 (Quiz + Supabase)

_(Concluído — projeto Supabase `cosmos` provisionado, migration `001_quiz_schema.sql` aplicada com RLS e ranking seguro, `/quiz` implementado)_

---

# PASSO 5 — Etapa 2.2 (mapa estelar 3D)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.2 (Vizinhança estelar). Reporte a medição de FPS e as convenções usadas para converter ra/dec/distância em coordenadas. Rode format, lint, typecheck, testes e build. Não avance para outra etapa.
```

**Você confere:** mapa fluido, anéis de escala (10, 50, 100, 500 anos-luz), clique em estrela abre os planetas com link para a ficha, e há versão sem WebGL (tabela).

---

# PASSO 6 — Etapa 2.3 (galáxias e escalas)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.3 (Galáxias e navegação por escalas). Verifique cada afirmação científica e cada licença de imagem em fonte oficial antes de usar; itens sem fonte confiável devem ser omitidos e listados no relatório. Atualize docs/REVISAO-CONTEUDO.md. Rode format, lint, typecheck, testes e build. Não avance para outra etapa.
```

**Você confere:** nenhuma página mostra "planetas de Andrômeda" como se existissem (a seção "E os planetas?" explica o limite de detecção e cita só candidatos com fonte); toda imagem tem crédito e licença; a navegação por escalas funciona.

---

# PASSO 7 — Etapa 2.4 (viagem com foguete e astronauta)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.4 (Transição de viagem com foguete e astronauta). Respeite: só dispara em mudança de destino, tem botão "Pular" e Esc, e versão simples com prefers-reduced-motion. Atualize a página /design com os SVGs. Rode format, lint, typecheck e build. Não avance para outra etapa.
```

**Você confere:** a animação só aparece ao trocar de destino, não atrasa a navegação, dá para pular, e combina com a logo (traço fino, âmbar discreto).

---

# PASSO 8 — Etapa 2.5 (quizzes gerados da base de conhecimento)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.5 (Quizzes gerados a partir da base de conhecimento), reaproveitando a autenticação e as tabelas da Etapa 7 (pontuação continua calculada no servidor). Gere docs/QUIZ-AMOSTRA.md com 30 perguntas de amostra. Rode format, lint, typecheck, testes e build. Não avance para outra etapa.
```

**Você confere:** leia o `docs/QUIZ-AMOSTRA.md`: cada pergunta com uma só resposta correta, distratores plausíveis, explicação com fonte. Perguntas ambíguas: me mande.

---

# PASSO 9 — Etapa 2.6 (Orrery com data real, escala real e Missões) — NOVO

**Ideias vindas da pesquisa de referências:** um modelo do Sistema Solar com posições reais dos planetas por data (como o Astro.Observer Orrery, que é AGPL e serve **só de inspiração**, sem copiar código), alternância entre escala artística e escala real, e uma página de missões com modelos 3D oficiais da NASA (science.nasa.gov/3d-resources).

**Cole no Antigravity:**

```
ETAPA 2.6 — Orrery com data real, escala real e Missões (modelos 3D da NASA)

Execute depois que as Etapas 2.1 a 2.5 estiverem concluídas e validadas.

## Referências (abra e analise, sem copiar código ou assets)
- Astro.Observer Orrery (astro.observer/orrery): controle de data, seguir um corpo, escala real. O código é AGPL: usar APENAS como inspiração de comportamento, nunca copiar código.
- eyes.nasa.gov/apps/solar-system (linha do tempo e viagem de câmera)
- science.nasa.gov/3d-resources (catálogo oficial de modelos 3D da NASA)
Registre as decisões no DESIGN.md (seção "Etapa 2.6").

## Parte A — Orrery com data real
1. Posições dos planetas calculadas a partir de elementos orbitais keplerianos publicados pelo JPL ("Approximate Positions of the Major Planets", ssd.jpl.nasa.gov). ANTES de implementar, abra a página oficial, confirme os elementos, as taxas de variação e o intervalo de datas de validade, e documente a fonte, as fórmulas e a precisão informada por eles em lib/solar/ephemeris.ts. Implementar a equação de Kepler (solução numérica) e a conversão para coordenadas eclípticas heliocêntricas. Testes unitários com datas conhecidas (por exemplo, conferindo contra os valores que o próprio JPL publica ou outra fonte oficial).
2. Controle de data em estilo editorial (rótulos mono): botão "Hoje", campo de data, passos de dia/mês/ano e velocidade de reprodução (pausar, 1 dia/s, 1 mês/s, 1 ano/s), com limites do intervalo válido e aviso claro fora dele. Mostrar "Posições aproximadas" com a fonte.
3. A cena do hero continua com órbitas artísticas; o Orrery fica em uma página própria (/universo/orrery) com as posições reais e a data atual por padrão. Seguir um corpo (câmera acompanha o planeta) e clique para abrir a ficha.

## Parte B — Escala real
1. Dois interruptores independentes: "Distâncias reais" e "Tamanhos reais" (juntos, os planetas viram pontos invisíveis, e isso deve ser explicado em um texto curto e honesto sobre como o Sistema Solar é vazio).
2. Em escala real, mostrar uma régua de distância (UA) e o tempo que a luz leva do Sol a cada planeta (valores calculados a partir das distâncias, com a fonte da constante usada).
3. Câmera, rótulos e linhas de órbita devem continuar legíveis nos dois modos.

## Parte C — Missões com modelos 3D da NASA
1. Página /universo/missoes com 6 a 10 modelos de science.nasa.gov/3d-resources (por exemplo ISS, Hubble, Voyager, rover de Marte, Webb, se disponíveis). Para CADA modelo: abrir a página oficial dele, confirmar licença/uso e crédito do contribuidor, e registrar em lib/universe/missions.ts (título, crédito, licença, URL da página). Modelos sem licença verificável ficam de fora.
2. Visualizador 3D (React Three Fiber, GLB) com órbita de câmera e iluminação neutra, carregado apenas quando o usuário abre o modelo (dynamic import, ssr:false). Limite de peso por modelo (ideal abaixo de 2 MB; se precisar otimizar, me avise antes de adicionar dependências). Fallback com imagem/legenda se WebGL falhar.
3. Ficha de cada missão na base de conhecimento (2.1): agência, data de lançamento, status, objetivo, 3 a 5 fatos com fonte. Tipo "mission" no schema, com validação (todo fato com fonte).
4. Não usar insígnias da NASA (logo "meatball" ou "worm") nem sugerir apoio da NASA. Manter o aviso de projeto independente no footer.

## Regras
- Respeitar o DESIGN.md e os anti-padrões. Desempenho: pausar fora da tela, dpr limitado, carregar modelos sob demanda.
- Acessibilidade: controles por teclado, anúncio da data atual em aria-live.
- Atualizar docs/REVISAO-CONTEUDO.md e a página /design.
- Ao final: relatório, medição de FPS, lista de modelos usados com licença/crédito, itens omitidos. Rode format, lint, typecheck, testes e build. Não avance.
```

**Você confere:**

- Em `/universo/orrery`, a data de hoje mostra os planetas em posições plausíveis (compare com o Eyes on the Solar System da NASA) e mudar a data move os planetas de forma coerente.
- A escala real mostra como é vazio e a régua de luz faz sentido (Sol → Terra por volta de 8 minutos).
- Cada modelo 3D de missão tem crédito, licença e link da página oficial; nenhum logo da NASA foi usado.

---

# PASSO 10 — Design 2.0 (comigo)

1. **Você junta e me manda:**
   - 3 a 5 sites que você acha lindos (qualquer área) e o que atrai em cada um (tipografia, imagem, animação, cor). Boas fontes: Awwwards, Godly.website, Land-book.
   - O que você mais odeia no visual atual, em uma frase.
   - O clima que você quer: "revista científica", "agência espacial", "cinematográfico", "jogo"...
   - As sugestões do Gemini que você gostou (se houver) e 2 ou 3 prints do site atual que mais te incomodam.
   - Opcional: se quiser, eu monto aqui 2 direções de home em HTML interativo para você escolher.
2. Eu filtro tudo o que trouxer a "cara de IA" de volta (gradiente roxo, glow, cards arredondados em todo lugar) e escrevo o prompt do Design 2.0.
3. O redesign será feito pelos **tokens e componentes**, preservando acessibilidade, desempenho do 3D e todo o conteúdo.

---

# PASSO 11 — Etapa 8 (polimento e deploy)

**Cole no Antigravity:**

```
Leia docs/prompt-etapas-5-a-8.md e execute a ETAPA 8 (Polimento, qualidade e deploy), com estes itens extras:

1. Cache do APOD (stale-if-error): hoje grava em memória e em .next/cache, o que não funciona em hospedagem serverless (disco somente leitura, memória não persiste). Trocar por um cache que funcione em produção (Data Cache do Next ou uma tabela no Supabase) e testar o fallback.
2. Revisar next/image e a Content-Security-Policy para as imagens externas usadas (NASA, ESA, ESO) e para o 3D (WebGL, workers, texturas, modelos GLB).
3. Conferir que TODAS as imagens, texturas e modelos 3D têm crédito e licença registrados (Solar System Scope, NASA, ESA, ESO, NOAA) e que a página "Sobre" e o footer listam as fontes.
4. Confirmar que NASA_API_KEY, chaves do Supabase (apenas anon no cliente) e qualquer segredo não aparecem no bundle do cliente nem no histórico do Git.
5. A rota /design deve continuar retornando 404 em produção.
6. Revisar docs/REVISAO-CONTEUDO.md e docs/QUIZ-AMOSTRA.md: qualquer item sem fonte confiável sai.
7. Lighthouse (desktop e mobile) com meta: Performance 90+, Acessibilidade 95+, Boas práticas 95+, SEO 95+; reportar as notas.
8. README.md completo com prints, stack, como rodar, variáveis, estrutura e decisões de design.
9. Deploy (Vercel ou Netlify) com variáveis configuradas; testar em produção: 3D, /hoje, exoplanetas, mapa estelar, galáxias, orrery, missões, login e quiz.

Rode format, lint, typecheck, testes e build. Entregue a URL do deploy, as notas do Lighthouse e o checklist do que foi verificado.
```

**Você confere:** abra o site publicado no celular e no computador, faça login, jogue o quiz e veja se o APOD e o clima espacial mostram dados (ou fallbacks com fonte).

---

# Depois do deploy

- Divulgar no LinkedIn e colocar o Cosmos no portfólio (prints, link e uma descrição curta do que ele ensina e dos dados que usa).
- Próximos projetos das férias: um app de uso diário com banco e autenticação (controle financeiro ou hábitos), uma versão PWA/mobile de um dos projetos e um mini-jogo educativo no navegador.

# Checklist de progresso

- [x] Passo 1 — 6.1 + 6.2
- [x] Passo 2 — Revisão do habitability.ts (comigo)
- [x] Passo 3 — 2.1 Base de conhecimento
- [x] Passo 4 — Etapa 7 Quiz + Supabase
- [x] Passo 5 — 2.2 Mapa estelar
- [x] Passo 6 — 2.3 Galáxias
- [x] Passo 7 — 2.4 Viagem foguete/astronauta
- [x] Passo 8 — 2.5 Quizzes gerados
- [x] Passo 9 — 2.6 Orrery, escala real e Missões
- [ ] Passo 10 — Design 2.0 (comigo — opcional)
- [x] Passo 11 — Etapa 8 Polimento, segurança e pronto para deploy
