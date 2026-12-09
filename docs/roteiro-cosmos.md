# Roteiro completo do Cosmos (do ponto atual até o deploy)

## Situação atual

- Concluídas: Etapas 1 a 6 (dados da NASA, design editorial, hero 3D, logo e fundo, dashboard `/hoje`, catálogo e fichas de exoplanetas).
- Pendentes: ajustes pequenos da Etapa 6, 3D melhor dos exoplanetas, Fase 2 (base de conhecimento, mapa estelar, galáxias, viagem com foguete, quizzes gerados), Etapa 7 (quiz + Supabase), Design 2.0 e Etapa 8 (deploy).

## Preparação (uma vez só)

1. Crie a pasta `projetos\cosmos\docs\` e salve nela estes arquivos:
   - `prompt-etapas-5-a-8.md` (contém a Etapa 7 e a Etapa 8)
   - `prompt-fase-2-explorador.md` (contém 6.2 e 2.1 a 2.5)
   - este `roteiro-cosmos.md`
2. Garanta que o projeto está em um repositório Git (GitLab). **Faça um commit depois de cada etapa aprovada** (ex.: `git commit -m "etapa 6.2 aprovada"`). Se alguma etapa quebrar algo, dá para voltar sem perder o resto.
3. Se o Antigravity começar a se perder ou ficar lento (conversa muito longa), abra uma conversa nova e comece com: _"Leia o DESIGN.md e docs/roteiro-cosmos.md. Estamos na etapa X."_

## Rotina de cada etapa

1. Cole a mensagem da etapa no Antigravity.
2. Quando ele terminar, rode no navegador o que ele pedir e confira a lista "Você confere".
3. Se estiver bom: faça o commit.
4. Me mande o relatório em texto e os prints. Eu revisei todas as etapas até aqui e aponto o que ajustar antes de você seguir.

---

# PASSO 1 — Etapa 6.1 + 6.2 (ajustes e exoplanetas com 3D melhor)

**Cole no Antigravity:**

```
Leia o arquivo docs/prompt-fase-2-explorador.md. Vamos executar agora, nesta ordem:

PARTE A — Ajustes da Etapa 6 (6.1)

1. Método de descoberta: conferir via consulta TAP direta ao NASA Exoplanet Archive o campo discoverymethod de HD 189733 b (e de 2 ou 3 outros planetas) e comparar com o que o site mostra. Se houver divergência, corrigir o mapeamento (nunca inferir nem traduzir de forma que mude o significado). Reportar o resultado.

2. /hoje, estatística "Maior estimado": usar o maior valor de estimated_diameter_max entre os objetos listados e rotular como "Maior (estimativa máx.)", consistente com a tabela.

3. APOD: testar a chamada diretamente (curl/fetch) com a chave do projeto e com DEMO_KEY e reportar status HTTP, corpo da resposta e conclusão (NASA fora do ar ou problema nosso). Se continuar fora, adicionar o fallback rotulado com a NASA Image and Video Library ("Imagem em destaque da NASA — fonte: NASA Image and Video Library") com imagem recente, título, data e crédito, mantendo o APOD como fonte primária.

3b. Erupções solares: o endpoint /DONKI/FLR da NASA está retornando 404 (já diagnosticado). Adicionar uma fonte alternativa para o bloco de clima espacial: NOAA Space Weather Prediction Center (serviço público, sem chave), com o JSON de erupções de raios X do GOES (verificar o endpoint atual em services.swpc.noaa.gov antes de usar; a janela costuma ser de poucos dias). Usar apenas se o FLR da NASA estiver indisponível, com rótulo claro da fonte ("Fonte: NOAA SWPC — últimos N dias") e a classe da erupção (A, B, C, M, X). Manter o aviso de que o FLR da NASA está fora do ar. Verificar a licença/uso e registrar o crédito no footer.

4. Home entre 1024 e 1366 px: o Sol e os planetas passam por baixo do parágrafo. Deslocar a composição para a direita nessas larguras. Conferir 1024, 1280, 1440 e 390 px.

PARTE B — ETAPA 6.2 — Exoplanetas: 3D mais fiel e conteúdo visual honesto, exatamente como está no arquivo (inclui a correção de iluminação das esferas escuras e o enquadramento das esferas gigantes).

Rode format, lint, typecheck, testes e build. No relatório final inclua prints de pelo menos 8 exoplanetas de classes diferentes (rochoso gelado, temperado, lava, super-Terra, sub-Netuno, gigante de gelo, júpiter quente, ultraquente) e a lista de imagens de conceito artístico com a licença verificada de cada uma. Não avance para a Etapa 7 nem para a Fase 2.
```

---

# PASSO 2 — Revisão do critério de habitabilidade (comigo, sem Antigravity)

Antes de o quiz depender dele, me envie o conteúdo de `lib/exoplanets/habitability.ts` (principalmente as faixas de raio e temperatura e os textos de justificativa). Eu reviso se as regras fazem sentido científico e se o texto não promete mais do que deveria.

---

# PASSO 3 — Etapa 2.1 (base de conhecimento + fichas do Sistema Solar)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.1 (Base de conhecimento do universo + fichas do Sistema Solar). Respeite a regra de ouro: nenhum fato sem fonte verificável; na dúvida, omita e liste no relatório. Gere também docs/REVISAO-CONTEUDO.md. Rode format, lint, typecheck, testes e build. Não avance para outra etapa.
```

---

# PASSO 4 — Etapa 7 (Quiz + Supabase)

```
Leia docs/prompt-etapas-5-a-8.md e execute SOMENTE a ETAPA 7 (Quiz "Esse planeta é habitável?" + Supabase). Antes de escrever código que dependa do Supabase, liste o que eu preciso fazer manualmente (criar projeto, variáveis do .env.local, rodar o SQL de supabase/migrations, configurar login) em um passo a passo curto. Mantenha a pontuação calculada no servidor, RLS em todas as tabelas e o ranking apenas com apelido e pontuação. Rode format, lint, typecheck, testes e build. Não avance para outra etapa.
```

---

# PASSO 5 — Etapa 2.2 (mapa estelar 3D)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.2 (Vizinhança estelar). Reporte a medição de FPS e as convenções usadas para converter ra/dec/distância em coordenadas. Rode format, lint, typecheck, testes e build. Não avance para outra etapa.
```

---

# PASSO 6 — Etapa 2.3 (galáxias e escalas)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.3 (Galáxias e navegação por escalas). Verifique cada afirmação científica e cada licença de imagem em fonte oficial antes de usar; itens sem fonte confiável devem ser omitidos e listados no relatório. Atualize docs/REVISAO-CONTEUDO.md. Rode format, lint, typecheck, testes e build. Não avance para outra etapa.
```

---

# PASSO 7 — Etapa 2.4 (viagem com foguete e astronauta)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.4 (Transição de viagem com foguete e astronauta). Respeite: só dispara em mudança de destino, tem botão "Pular" e Esc, e versão simples com prefers-reduced-motion. Atualize a página /design com os SVGs. Rode format, lint, typecheck e build. Não avance para outra etapa.
```

---

# PASSO 8 — Etapa 2.5 (quizzes gerados da base de conhecimento)

```
Leia docs/prompt-fase-2-explorador.md e execute SOMENTE a ETAPA 2.5 (Quizzes gerados a partir da base de conhecimento), reaproveitando a autenticação e as tabelas da Etapa 7 (pontuação continua calculada no servidor). Gere docs/QUIZ-AMOSTRA.md com 30 perguntas de amostra. Rode format, lint, typecheck, testes e build. Não avance para outra etapa.
```

---

# PASSO 9 — Design 2.0 (comigo)

Redesign pelos tokens e componentes preservando acessibilidade, desempenho do 3D e conteúdo.

---

# PASSO 10 — Etapa 8 (polimento e deploy)

```
Leia docs/prompt-etapas-5-a-8.md e execute a ETAPA 8 (Polimento, qualidade e deploy), com estes itens extras:

1. Cache do APOD (stale-if-error): hoje grava em memória e em .next/cache, o que não funciona em hospedagem serverless (disco somente leitura, memória não persiste). Trocar por um cache que funcione em produção (Data Cache do Next ou uma tabela no Supabase) e testar o fallback.
2. Revisar next/image e a Content-Security-Policy para as imagens externas usadas (NASA, ESA, ESO) e para o 3D (WebGL, workers, texturas).
3. Conferir que TODAS as imagens e texturas têm crédito e licença registrados (Solar System Scope, NASA, ESA, ESO, NOAA) e que a página "Sobre" e o footer listam as fontes.
4. Confirmar que NASA_API_KEY, chaves do Supabase (apenas anon no cliente) e qualquer segredo não aparecem no bundle do cliente nem no histórico do Git.
5. Rota /design deve continuar retornando 404 em produção.
6. Revisar docs/REVISAO-CONTEUDO.md e docs/QUIZ-AMOSTRA.md: qualquer item sem fonte confiável sai.
7. Lighthouse (desktop e mobile) com meta: Performance 90+, Acessibilidade 95+, Boas práticas 95+, SEO 95+; reportar as notas.
8. README.md completo com prints, stack, como rodar, variáveis, estrutura e decisões de design.
9. Deploy (Vercel ou Netlify) com variáveis configuradas; testar em produção: 3D, /hoje, exoplanetas, mapa estelar, galáxias, login e quiz.

Rode format, lint, typecheck, testes e build. Entregue a URL do deploy, as notas do Lighthouse e o checklist do que foi verificado.
```

# Checklist rápido de progresso

- [ ] Passo 1 — 6.1 + 6.2
- [ ] Passo 2 — Revisão do habitability.ts
- [ ] Passo 3 — 2.1 Base de conhecimento
- [ ] Passo 4 — Etapa 7 Quiz + Supabase
- [ ] Passo 5 — 2.2 Mapa estelar
- [ ] Passo 6 — 2.3 Galáxias
- [ ] Passo 7 — 2.4 Viagem foguete/astronauta
- [ ] Passo 8 — 2.5 Quizzes gerados
- [ ] Passo 9 — Design 2.0
- [ ] Passo 10 — Etapa 8 Deploy
