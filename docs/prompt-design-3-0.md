# Cosmos — Design 3.0 "Embarque"

> Substitui o `prompt-design-2-0.md` como direção visual. O conteúdo, os dados, o quiz com Supabase e o 3D já entregues **permanecem**; muda a identidade, a narrativa e a harmonia.
> Salve em `docs/prompt-design-3-0.md`. Envie **um estágio por vez**, teste, faça commit e me mande prints.

## Diagnóstico (o que o site tem hoje)

1. **Sem fonte única da verdade:** `DESIGN.md` e README dizem "grafite, âmbar, IBM Plex, sem glow, sem pílulas". As telas mostram serifa Playfair nos títulos, ciano como acento, botões brancos em pílula com brilho, cards arredondados e rótulos ciano em caixa alta. O código e o documento divergiram, e esse é o motivo principal da falta de harmonia.
2. **Acentos demais:** ciano (links, rótulos, sublinhados), branco (botões), âmbar (ranking), azul (estatísticas). Nada comanda a hierarquia.
3. **Mistura de linguagens tipográficas:** serifa de revista + sans neutra + mono + rótulos espaçados. Cada uma tem um clima diferente.
4. **Padrões de template:** grade de 4 cards iguais ("Descubra o Cosmos"), checklist com ícones na página Sobre, rótulos em caixa alta acima de todo título, botões com glow, números de estatística em faixa.
5. **Imagens sem tratamento comum:** conceitos artísticos, foto de sonda cinza, diagrama de galáxia e planetas recortados convivem sem um estilo unificado.
6. **Excesso de modos rasos:** "Explorar 3D" tem 4 modos (Sistema Solar, Camadas 3D, Constelações, Astronauta 3D), nenhum aprofundado. A cena do Sistema Solar é pequena e vazia.
7. **Quiz com cara de formulário:** a promessa "3D" não aparece (planetas recortados e estáticos) e falta clima de jogo.
8. **Narrativa ausente:** o astronauta e o foguete não contam nada. Nada dá sensação de partir em uma viagem.

## Direção: "Embarque"

**Ideia central:** o site é uma viagem que começa na superfície de um planeta, ao entardecer, com um astronauta e um foguete. Ao clicar em "Embarcar", o astronauta entra no foguete, a contagem regressiva termina e você parte para o Sistema Solar. A **cor mora nas imagens** (céu e paisagem); a **interface é quieta** (superfícies escuras, um único acento, tipografia forte).

- **Cena de abertura (diorama 3D estilizado):** superfície marciana/rochosa ao entardecer, céu em degradê índigo → magenta → coral no horizonte, estrelas, um planeta grande e uma lua no céu, foguete e astronauta em primeiro plano, poeira e leve neblina, grão de filme sutil. Estilo estilizado (formas simples, iluminação suave, rim light), não realista. A inspiração enviada pelo usuário é uma ilustração de um conceito de site; **não copiar a arte**: recriar a _ideia_ (astronauta e foguete numa paisagem de planeta) com cena própria.
- **Paleta (o agente valida contraste AA):**
  - Noite `#0B0A1F` (fundo) e Superfície `#13122B` (painéis), Linha `#2A2850`
  - Texto `#F4F2FB`, Texto secundário `#B5B1CC`
  - **Acento único: Ignição `#FF7A4D`** (botões, foco, destaques). Cor de dados frios: `#7DD3FC` usada **apenas** em gráficos e valores de baixa temperatura/distância, nunca em links ou rótulos
  - Estados: sucesso `#4ADE80`, alerta `#F87171`, atenção `#FACC15`
  - Gradientes **só** dentro das cenas (céu, atmosfera, chama). Nenhum gradiente em texto, botão ou borda.
- **Tipografia (duas famílias de texto + uma de dados, escolhidas para combinar com a ilustração):**
  - Títulos: **Unbounded** (larga, geométrica, forte, parente da tipografia da inspiração)
  - Texto e interface: **DM Sans**
  - Dados e coordenadas: **JetBrains Mono**
  - Alternativa (se Unbounded não renderizar bem os acentos): **Sora** + **Inter** + **IBM Plex Mono**. O agente deve renderizar um specimen em português ("Ação, coração, órbita, Júpiter, À, Ã, Õ, ü") e escolher.
  - **Fim da serifa Playfair** e dos rótulos em caixa alta espaçada.
- **Componentes:** botão primário sólido (Ignição), raio 10px, sem glow, texto em negrito; botão secundário com borda de 1px; painéis com raio 12px e borda de 1px (sem sombra colorida); sem pílulas decorativas; um único conjunto de ícones (Lucide) usado com função.
- **Tratamento único de imagens:** mesma proporção por tipo, leve correção de cor para harmonizar (um sutil véu índigo nas sombras), crédito em mono no canto; imagens de conceito rotuladas como "Conceito artístico".
- **Grade e espaçamento:** escala 4/8 px, 12 colunas, larguras máximas fixas (1200 de conteúdo, 720 de texto), ritmo vertical consistente entre seções.
- **Movimento:** tokens de duração e easing em um único arquivo; nada anima sem função; `prefers-reduced-motion` e "Modo leve" respeitados.

## Regras que continuam

Acessibilidade (teclado, contraste, `aria-live`), um único canvas WebGL persistente, orçamento de desempenho, créditos e licenças de tudo, honestidade científica (ilustração rotulada), **nenhum código, texto ou asset copiado das referências**. Preservar rotas, dados, testes, Supabase e cache.

## Referências (analisar o que fazem de diferente; registrar em `docs/MOODBOARD.md`: "o que levamos" e "o que evitamos")

- **Narrativa e cena:** bruno-simon.com, lusion.co, activetheory.net, e na Dribbble as buscas "space website astronaut", "rocket launch landing page" e "NASA website concept" (apenas para estudar composição, cor e ritmo; nada de copiar arte)
- **Jogo e quiz:** Duolingo, Brilliant e Kahoot (progressão, feedback, ritmo), e na Mobbin os fluxos de quiz/lição em apps
- **Dados do espaço:** eyes.nasa.gov, stellarium-web.org, apolloinrealtime.org
- Ferramentas como Stitch, Subframe, 21st.dev e Aceternity UI podem ser abertas para estudar padrões, mas **seus componentes prontos não serão usados**: eles são a origem do visual de template.

---

# ESTÁGIO H0 — Auditoria e fonte única da verdade

```
Leia docs/prompt-design-3-0.md (Direção "Embarque") e execute SOMENTE o ESTÁGIO H0.
```

1. Auditar o repositório e entregar `docs/AUDITORIA-DESIGN.md`: lista de cores, fontes, raios, sombras e espaçamentos hardcoded fora dos tokens; componentes duplicados ou quase iguais; CSS/arquivos sem uso; conflitos de `z-index` e sobreposições de camadas (painéis, canvas, fundo de estrelas, HUD); pontos em que o código diverge do `DESIGN.md` e do README.
2. Reescrever `DESIGN.md` como **v3** descrevendo exatamente a direção acima (e só ela). Atualizar a seção de design do README.
3. Criar o arquivo único de tokens (cores, tipografia, raios, espaçamentos, duração e easing) e uma verificação automática (script de lint ou teste) que **reprova** cores hexadecimais e fontes fora dos tokens em `components/` e `app/`.
4. Não mudar o visual das páginas neste estágio.

**Você confere:** o relatório da auditoria faz sentido e o `DESIGN.md` v3 descreve o que você quer.

# ESTÁGIO H1 — Sistema visual v3 (fontes, cores, componentes)

```
Leia docs/prompt-design-3-0.md e execute SOMENTE o ESTÁGIO H1. Use apenas os tokens definidos em H0.
```

1. Instalar e testar as fontes (specimen em português com screenshot em `docs/specimen.png`). Escolher entre o conjunto principal e a alternativa.
2. Aplicar a paleta nova e a tipografia em **todas** as páginas existentes, substituindo o ciano, a serifa Playfair, os botões em pílula brancos com brilho, os rótulos em caixa alta ciano e o glow.
3. Refazer os componentes base (botão, painel, tabela, campo de busca, filtros, abas, etiqueta técnica) conforme a direção; sem sombras coloridas.
4. Navegação simplificada: **Início, Sistema Solar, Hoje, Universo, Quiz, Sobre** (Exoplanetas, Galáxias, Missões e Mapa estelar entram em Universo). Remover o botão duplicado "Explorar 3D" do topo; renomear "Quiz 3D" para "Quiz".
5. Remover a seção **"Camadas da atmosfera terrestre"** da home e o modo **"Camadas 3D"**. Se houver conteúdo verificado útil, ele passa para a ficha da Terra, como seção de texto.
6. Atualizar `/design` e o `DESIGN.md`.

**Você confere:** abra 5 páginas diferentes em sequência: parecem do mesmo site? Há somente um acento de cor? A tipografia agrada?

# ESTÁGIO H2 — Cena "Embarque" (diorama, astronauta e foguete)

```
Leia docs/prompt-design-3-0.md e execute SOMENTE o ESTÁGIO H2. Leia antes o DESIGN.md v3 e docs/MOODBOARD.md.
```

**Cena de abertura (na home):**

1. Diorama 3D estilizado no canvas persistente: terreno de planeta rochoso gerado por ruído, céu em degradê (shader de cúpula) índigo → magenta → coral, estrelas, planeta e lua grandes no horizonte, foguete e astronauta em primeiro plano, poeira e neblina leves, vinheta e grão sutil. Câmera com deriva lenta e paralaxe leve com o ponteiro.
2. **Assets:** procurar primeiro modelos GLB de astronauta e foguete com licença CC0 verificada (por exemplo, pacotes de espaço de Kenney ou Quaternius; conferir a licença na página de origem e registrar autor, URL e licença em `docs/CREDITOS.md`). Se não houver modelo adequado, construir astronauta e foguete com primitivas em código (corpo, capacete com visor, mochila; fuselagem, cone, aletas, escotilha) com materiais estilizados. Sem qualquer asset de licença incerta.
3. Texto sobre a cena: título "Cosmos" em Unbounded, frase curta, botão primário **"Embarcar"** (Ignição) e um link "Pular abertura".

**Sequência de embarque (roteiro, ~8 a 10 s, pulável com botão e Esc):**

1. Clique em "Embarcar": a câmera se aproxima do astronauta; aparece um texto de telemetria em mono ("Preparando missão · Destino: Sistema Solar").
2. O astronauta vira, caminha até o foguete (movimento procedural de passos e balanço) e sobe pela escotilha.
3. A escotilha fecha; contagem regressiva **3, 2, 1** em numerais grandes de Unbounded, com leve tremor de câmera.
4. Ignição: chama e fumaça (sprites/partículas leves), o foguete sobe; a câmera acompanha olhando para cima; o céu vai ao preto e as estrelas aparecem.
5. Corte suave para o Sistema Solar (a cena de exploração), com o foguete pequeno em primeiro plano seguindo até o destino.
6. Na primeira visita, a versão completa; nas seguintes, versão curta (~2 s), com a opção "Rever abertura". Preferência salva localmente.

**Viagem entre destinos:** ao clicar em um planeta, o foguete percorre uma trajetória em 3D até ele (rastro fino), com telemetria "Destino · distância". `prefers-reduced-motion`: cortes simples, sem tremor nem câmera automática.

**Astronauta como personagem (não como "modo"):** aparece na abertura, como guia discreto nos painéis de informação (dica ou curiosidade, recolhível) e como companheiro no quiz (reage a acerto e erro). **Remover o modo "Astronauta 3D"** da página Explorar.

**Desempenho:** diorama carregado só na home (dynamic import), orçamento de peso documentado, "Modo leve" troca por imagem estática com a mesma composição.

**Você confere:** a abertura emociona? A sequência é fluida, pulável e não trava? O astronauta tem charme sem atrapalhar?

# ESTÁGIO H3 — Sistema Solar e home

```
Leia docs/prompt-design-3-0.md e execute SOMENTE o ESTÁGIO H3. Leia antes o DESIGN.md v3.
```

1. Unir a exploração do Sistema Solar em **uma experiência só** ("Sistema Solar"): o seletor de planetas com planeta grande e texto (como o hero atual com Terra/Saturno) e a visão geral orbital, com troca fluida entre os dois. Planetas **maiores** na visão geral, câmera inicial melhor enquadrada, órbitas mais legíveis, rótulos mono limpos, Sol mais bonito.
2. Planetas mais bonitos: materiais e iluminação revisados (atmosfera com espalhamento, sombra dos anéis de Saturno corrigida, noite com luzes na Terra, relevo sutil), mantendo o orçamento de desempenho.
3. Modos: apenas **Sistema Solar** e **Orrery em data real**. "Constelações" só continua se for sólido; senão, remover e registrar.
4. Home abaixo da abertura: substituir a grade de 4 cards iguais por uma seção "Destinos" **editorial**: painéis grandes e diferentes (Sistema Solar, Hoje no espaço, Universo, Exoplanetas) com imagem tratada de forma única e uma frase forte cada, em ritmo alternado.
5. Rodapé enxuto e consistente.

# ESTÁGIO H4 — Quiz como missão

```
Leia docs/prompt-design-3-0.md e execute SOMENTE o ESTÁGIO H4. Leia antes o DESIGN.md v3.
```

1. Tela de entrada com 4 categorias como painéis grandes e claros (Exoplanetas, Sistema Solar, Galáxias, Misto), sem faixa de estatísticas.
2. Jogo em **tela cheia**, uma pergunta por vez: objeto 3D grande no centro (planeta, galáxia ou modelo), dados em mono, pergunta em Unbounded, opções como botões grandes e numerados; barra de progresso como **trajetória do foguete** até o destino; sequência de acertos e pontuação visíveis; o astronauta companheiro reage (gesto sutil) ao resultado.
3. Feedback imediato com a explicação e a fonte (curto, legível, com botão "Próxima").
4. Resumo final como **"Relatório de missão"**: pontuação, nível (Iniciante, Explorador, Astrônomo), acertos por tema, botão para revisar e para jogar de novo; login opcional para o ranking.
5. 100% operável por teclado, feedback também em texto, pontuação continua calculada no servidor.

# ESTÁGIO H5 — Universo, Exoplanetas, Hoje e Sobre (harmonização)

```
Leia docs/prompt-design-3-0.md e execute SOMENTE o ESTÁGIO H5. Leia antes o DESIGN.md v3.
```

1. Aplicar o tratamento único de imagens e a grade em Universo, Exoplanetas, Missões, Galáxias, Orrery e Hoje. Evitar grades de cards iguais: usar hierarquia (um destaque grande + itens menores), tabelas e listas editoriais.
2. Fichas de exoplanetas: planeta grande iluminado pela cor da estrela, sistema orbital, anotações em linha fina, comparativo com a Terra, rótulos de fidelidade (medido, estimado, ilustração).
3. Página Sobre: reescrever como texto editorial curto e honesto (propósito, fontes, licenças, aviso de independência) sem checklist de ícones.
4. Revisar os estados vazios, de erro e de carregamento no estilo novo.

# ESTÁGIO H6 — Polimento e entrega

```
Leia docs/prompt-design-3-0.md e execute SOMENTE o ESTÁGIO H6.
```

1. Lighthouse (desktop e mobile), bundle por rota, FPS medido em desktop e celular; ajustar até cumprir as metas (Performance 90+ desktop e 80+ mobile, Acessibilidade 95+).
2. Acessibilidade: teclado, leitor de tela, contraste, foco, `prefers-reduced-motion`, "Modo leve".
3. Conferir `docs/CREDITOS.md` e a página Sobre com todos os assets e licenças (inclusive modelos de astronauta e foguete).
4. Atualizar `DESIGN.md`, README com prints e rodar format, lint, typecheck, testes e build.
