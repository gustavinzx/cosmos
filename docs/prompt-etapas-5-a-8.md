# Cosmos — Prompts das Etapas 5 a 8 (visual editorial)

> Ordem: rode a **Etapa 4.1** (logo, fundo animado, remover módulos numerados) antes da Etapa 5. Envie **uma etapa por vez** e só avance depois de testar no navegador.
>
> Todas as etapas abaixo assumem o design atual: tema escuro grafite, acento único âmbar, IBM Plex Sans + Mono, grade editorial de 12 colunas, divisórias de 1px, sem cards flutuantes, sem pílulas, sem glow, sem gradiente roxo-azul. Leia o `DESIGN.md` (incluindo "Anti-padrões a evitar") antes de qualquer UI.

---

## ETAPA 5 — Dashboard "Hoje no espaço" (`/hoje`)

Leia o `DESIGN.md` antes de começar. Conecte a página `/hoje` às rotas já existentes (`/api/apod`, `/api/asteroids`, `/api/space-weather`) e remova o placeholder "Painel em preparação".

### Referências (abra e analise, sem copiar código ou assets)

- Painel técnico com dados e tabelas legíveis: eyes.nasa.gov, spaceweather.com e swpc.noaa.gov (Space Weather Prediction Center)
- Apresentação editorial de imagem astronômica em destaque: apod.nasa.gov (conteúdo) e webbtelescope.org (galeria)
- Densidade de informação com hierarquia clara: linear.app/changelog e stripe.com/docs (apenas a organização da informação, não o estilo)
  Registre no `DESIGN.md` uma seção "Etapa 5 — Dashboard" com as decisões e a rastreabilidade.

### Implementação

Estrutura da página (grade editorial, rótulos mono na coluna esquerda e conteúdo na direita, divisórias de 1px entre blocos, **sem cards**):

1. **Imagem astronômica do dia**
   - Imagem grande com título, data, crédito/copyright (obrigatório quando houver) e explicação.
   - Se `media_type` for vídeo, usar o `embedUrl`/`thumbnailUrl` já entregue pela API.
   - Botão "Explicação resumida": mostra 2 ou 3 frases simples derivadas do texto da NASA (resumo escrito por você a partir do campo `explanation`, sem depender de IA externa). Se o texto original estiver em inglês, manter o original visível e indicar que é da NASA.
   - Seletor de data (input de data, limite: 16/06/1995 até hoje) usando `?date=`.

2. **Asteroides próximos (próximos 7 dias)**
   - Tabela sem cards: nome, data de aproximação, diâmetro estimado (m), velocidade (km/h), distância de passagem (em distâncias lunares e km), classificação.
   - Números em fonte mono, alinhados à direita; ordenação por data, distância ou tamanho.
   - O campo "potencialmente perigoso" deve usar a **etiqueta técnica retangular** existente (Badge), e vir com explicação correta no texto: é uma classificação da NASA para objetos grandes (a partir de cerca de 140 m) que passam a menos de 0,05 UA da órbita da Terra; **não significa risco de impacto**.
   - Comparativo de tamanho em linguagem simples (ex.: "do tamanho de um ônibus", "de um prédio de X andares", "de um estádio"), com limites definidos em um arquivo de apoio e revisados com cuidado.
   - Gráfico simples de distância por dia feito em **SVG próprio** (sem nova dependência), com eixos em mono, acento âmbar só para o destaque.

3. **Clima espacial (últimos 30 dias)**
   - Lista cronológica em tabela: tipo de evento (erupção solar ou ejeção de massa coronal), data/hora UTC, classe/velocidade e se foi direcionada à Terra.
   - Explicação curta e correta de cada tipo (erupção solar: liberação súbita de energia que pode afetar rádio e GPS; ejeção de massa coronal: nuvem de plasma que, ao atingir a Terra, pode causar tempestades geomagnéticas e auroras). Explicar a escala de classes de erupção (A, B, C, M, X) de forma breve.
   - Quando não houver erupções no período, mostrar um estado vazio informativo ("Nenhuma erupção registrada nos últimos 30 dias"), não um erro.

4. **Estados:** cada bloco tem `Skeleton` próprio, mensagem de erro própria em texto sóbrio (a NASA pode estar instável, como o APOD já estava) com botão "Tentar novamente", e nunca derruba a página inteira. Mostrar "Atualizado em HH:MM" em mono.

5. **Dados do servidor:** buscar nos Server Components usando as funções de `lib/nasa/services.ts` diretamente (não chamar a própria API por HTTP), mantendo o cache existente. Datas em fuso America/Sao_Paulo na exibição, UTC onde a fonte for UTC.

### Regras

- Sem novas dependências (gráficos em SVG próprio).
- Acessibilidade: tabelas com `<caption>` e `scope`, alternativa textual para o gráfico, `alt` na imagem.
- Responsivo (360px até desktop). Em telas pequenas, tabelas viram listas empilhadas legíveis ou rolam horizontalmente dentro do próprio bloco.
- Ao final: liste arquivos criados, como testar e o que ficou pendente. Rode format, lint, typecheck e build. Não avance para a Etapa 6.

---

## ETAPA 6 — Exoplanetas com 3D procedural (`/exoplanetas` e `/exoplanetas/[slug]`)

Leia o `DESIGN.md` antes de começar.

### Referências (abra e analise, sem copiar código ou assets)

- Catálogo científico de exoplanetas, filtros e fichas: exoplanetarchive.ipac.caltech.edu e exoplanets.nasa.gov (apenas organização e linguagem)
- Visualização e comparação de planetas: eyes.nasa.gov/apps/exo
- Tabelas densas e legíveis com filtros: stripe.com/docs e linear.app (organização de listas, sem copiar o estilo)
- Shaders e atmosferas com Three.js: threejs.org/examples e a documentação do drei
  Registre as decisões no `DESIGN.md` ("Etapa 6 — Exoplanetas").

### Dados (preparando a fase futura de mapa estelar)

Ajuste `lib/nasa` e `/api/exoplanets` para **também** devolver, quando existirem: `hostname`, `ra`, `dec`, `sy_dist` (distância do sistema), `sy_pnum` (número de planetas do sistema), `st_teff` (temperatura da estrela), `st_rad` (raio da estrela), `st_spectype`. Manter o filtro que descarta planetas sem raio ou sem temperatura de equilíbrio. Manter tipos TypeScript e cache de 24h.

### Lista `/exoplanetas`

- Tabela editorial (sem cards): nome, estrela, raio (em raios terrestres), temperatura de equilíbrio (°C), distância (anos-luz), ano e método de descoberta.
- Busca por nome, filtros (categoria de tamanho, faixa térmica, distância, ano), ordenação e paginação. Filtros refletidos na URL (`searchParams`) para links compartilháveis.
- Miniatura 3D leve **não** (para não pesar a lista): usar apenas um pequeno indicador gráfico em SVG do tamanho relativo à Terra.

### Página `/exoplanetas/[slug]`

- Esfera 3D procedural (React Three Fiber, já instalado): tamanho relativo à Terra a partir de `pl_rade`; paleta por temperatura de equilíbrio (muito quente: tons de rocha incandescente/laranja; temperado: azuis e verdes; frio: gelo/branco azulado); relevo e variação por ruído (shader simples), atmosfera em borda (fresnel) discreta, rotação lenta, iluminação coerente com a temperatura da estrela.
- Aviso claro e visível: "Representação artística gerada a partir de raio e temperatura. Não existem imagens reais deste planeta."
- Tabela de dados em mono, com a Terra ao lado para comparação (raio, temperatura, período orbital, distância).
- Seção "O que isso significa?" explicando cada medida, incluindo que temperatura de equilíbrio **não é** a temperatura da superfície.
- Fallback sem WebGL: SVG simples; `prefers-reduced-motion`: rotação parada; pausa quando fora da tela/aba oculta; `dynamic import` com `ssr: false`.
- Página estática/ISR com `generateStaticParams` limitado (por exemplo, os mais famosos) e demais sob demanda; tratar slug inexistente com 404.

### Classificação para o quiz (módulo reutilizável)

Criar `lib/exoplanets/habitability.ts` com uma função pura que classifica cada planeta em "possível candidato a água líquida", "improvável" ou "indeterminado", com regra **conservadora e explicada** (faixa de raio de planeta rochoso/mini-netuno e faixa de temperatura de equilíbrio compatível com água líquida), devolvendo também a **justificativa em texto**. Deixar claro no código e na interface que é um **critério didático**, não um veredito científico. Cobrir com testes unitários.

### Regras

- Sem novas dependências além das já instaladas.
- Acessibilidade e responsividade como nas etapas anteriores.
- Ao final: liste arquivos, como testar e pendências. Rode format, lint, typecheck, testes e build. Não avance para a Etapa 7.

---

## ETAPA 7 — Quiz "Esse planeta é habitável?" + Supabase

Leia o `DESIGN.md` antes de começar.

### Referências (abra e analise, sem copiar)

- Experiências educativas interativas bem desenhadas: duolingo.com (progressão e feedback), brilliant.org (explicações curtas), ncase.me (explicações interativas)
- Feedback de erro/acerto sóbrio e informativo: gov.uk/design-system
  Adapte tudo ao estilo editorial do Cosmos (sem confete, sem cores berrantes, sem emojis).

### Quiz

- Rodada de 10 exoplanetas sorteados (apenas planetas com dados suficientes). Para cada um: esfera 3D (ou o SVG leve), tabela de dados em mono e a pergunta "Este planeta poderia ter água líquida na superfície?" com 3 opções: Provavelmente sim / Provavelmente não / Dados insuficientes para afirmar.
- Correção pela função de `lib/exoplanets/habitability.ts`, mostrando a **justificativa** após cada resposta (feedback educativo), e um comentário curto sobre o limite do critério.
- Pontuação, sequência de acertos e níveis (Iniciante, Explorador, Astrônomo) exibidos em texto/mono, sem medalhas decorativas.
- Resumo final com revisão das respostas e link para a página de cada planeta.

### Supabase

- Autenticação por e-mail (magic link) e Google, usando `@supabase/ssr` com cookies e Server Components/Route Handlers.
- Tabelas: `profiles` (id = auth.uid, nickname único, criado_em), `quiz_attempts` (id, user_id, pontos, acertos, total, criado_em), `user_progress` (user_id, nível, pontos_totais, melhor_sequência, atualizado_em).
- **Row Level Security ativada em todas as tabelas**: cada usuário só lê e escreve as próprias linhas. O ranking usa uma **view** (ou função) que expõe apenas `nickname` e pontuação, nunca e-mail ou id.
- **Validação no servidor:** a pontuação NÃO pode ser enviada pelo cliente. O cliente envia as respostas; um Route Handler recalcula acertos e pontos com a mesma função de classificação e só então grava. Limitar a taxa de envios por usuário.
- Quem não está logado joga normalmente; o progresso só é salvo após login (guardar o resultado local temporariamente e oferecer "Entrar para salvar").
- Entregar o SQL (tabelas, RLS, view do ranking, trigger de criação de perfil) em `supabase/migrations/` e instruções curtas no README para rodar no painel do Supabase.
- Variáveis em `.env.example`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. **Nunca** usar a service role no cliente.

### Regras

- Acessibilidade: o quiz precisa ser 100% operável por teclado, com foco visível e feedback também em texto (não depender só de cor).
- Testes unitários para a lógica de pontuação e níveis.
- Ao final: liste arquivos, SQL, como testar e pendências. Rode format, lint, typecheck, testes e build. Não avance para a Etapa 8.

---

## ETAPA 8 — Polimento, qualidade e deploy

### Revisão geral

- Responsividade (360px, 768px, 1280px+), navegação por teclado e leitor de tela em todas as páginas.
- Lighthouse (desktop e mobile) com meta: Performance 90+, Acessibilidade 95+, Boas práticas 95+, SEO 95+. Corrigir o que fugir. Atenção ao peso do 3D: lazy load, texturas otimizadas, nenhum 3D carregado em páginas que não o usam.
- Estados de erro e vazios revisados em todas as páginas (NASA fora do ar, sem WebGL, sem internet).
- `prefers-reduced-motion` respeitado em tudo (fundo, hero, páginas de planeta, transições).

### Segurança e configuração

- Confirmar que `NASA_API_KEY` e qualquer segredo **não aparecem** no bundle do cliente (inspecionar o build) nem no Git (`.gitignore`, histórico).
- Cabeçalhos de segurança básicos (`Content-Security-Policy` compatível com Next, `X-Content-Type-Options`, `Referrer-Policy`).
- Revisar rate limiting e tratamento de erros das rotas `/api/*`.

### SEO, compartilhamento e créditos

- Metadados por página, `sitemap.xml`, `robots.txt`, Open Graph/Twitter com a marca do Cosmos.
- Página "Sobre" sóbria: propósito educativo, fontes dos dados (NASA APIs, Exoplanet Archive), créditos das texturas (Solar System Scope, CC BY 4.0), aviso de que o projeto é independente e não afiliado à NASA.
- Texto das fichas e do quiz revisado quanto à correção científica; qualquer dado duvidoso removido ou marcado.

### Documentação e deploy

- `README.md` completo: descrição, prints, stack, como rodar, variáveis de ambiente, estrutura de pastas e decisões de design.
- Deploy em Vercel ou Netlify com variáveis configuradas; conferir que as rotas, o 3D e o Supabase funcionam em produção.
- Listar o que ficou pendente e sugestões para uma próxima versão.

### Regras

- Não adicionar funcionalidades novas nesta etapa; apenas qualidade, correções e deploy.
- Ao final: relatório com as notas do Lighthouse, a URL do deploy e checklist do que foi verificado.
