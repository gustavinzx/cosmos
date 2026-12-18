# Cosmos — Design 4.0 "Nave" (v2)

> O site inteiro passa a ser **o interior de uma nave espacial**. O visitante **anda de verdade** por um corredor, passa por **portas que abrem**, para em **estações** (cada uma é uma parte do site) e vê o conteúdo ali. No fim do corredor há a **Cúpula de observação**: uma porta leva a uma **viagem em velocidade de dobra** até o Sistema Solar, visto por uma janela; os planetas são clicáveis, giram com o arrastar e mostram a ficha ao lado.
>
> Este arquivo **substitui `docs/prompt-design-4-0-nave.md`** (estágios N0 a N6). Os estágios **H0** (auditoria e fonte única de design) e o item de fontes/paleta/tokens do **H1** do `prompt-design-3-0.md` continuam valendo.
> **Um estágio por vez**, com commit e prints entre eles.
>
> **Protótipo de referência:** `docs/prototipo-nave.html` (comportamento e ritmo aprovados). É só referência: **não copie o código dele**, reimplemente em R3F/Next com os dados reais do projeto.

---

## 1. O que o protótipo já validou (manter)

| Tema          | Decisão                                                                                                                                                                                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Movimento     | Primeira pessoa num corredor longo. **W/S** andam, **A/D** andam de lado, **setas ← →** giram, **Shift** corre, **arrastar** olha em volta (pitch limitado). No celular: botões ▲ ▼ ◀ ▶ na tela e arrastar para olhar. Sem física pesada: limites simples de corredor.                                                         |
| Estações      | Uma por rota, alternando esquerda/direita. Cada uma tem pedestal com objeto 3D, janela com um corpo celeste lá fora e nome flutuando. Ao chegar perto (≈3,5 unidades), abre o **terminal** (painel HTML) com o conteúdo. **E** abre/fecha; **Esc** fecha.                                                                      |
| Mapa da nave  | Lista sempre acessível. Clicar numa sala **faz o personagem caminhar sozinho** até lá (e parar de frente para a estação).                                                                                                                                                                                                      |
| Portas        | Deslizantes, de duas folhas, com moldura laranja. Abrem sozinhas por proximidade e **bloqueiam a passagem enquanto fechadas**. A porta do fim do corredor tem o letreiro "Cúpula · Sistema Solar".                                                                                                                             |
| Cúpula        | Atravessar a porta final (ou escolher no mapa) dispara: porta abre → campo de visão estica + riscos de luz → clarão → chegada ao Sistema Solar com a câmera descendo suavemente até a visão geral.                                                                                                                             |
| Sistema Solar | Sol e 8 planetas em órbita (distâncias comprimidas, **rotuladas como ilustração**). Cada planeta tem um botão HTML sobre ele (Tab/Enter funcionam). Clicar → câmera voa até o planeta (do lado iluminado), órbitas pausam, **arrastar gira o planeta**, ficha abre ao lado. **Esc** volta um nível (planeta → sistema → nave). |
| Terminal      | Painel lateral (no celular, folha inferior). Dados em mono, rótulos "medido", "estimado", "ilustração".                                                                                                                                                                                                                        |
| Modo simples  | Botão sempre visível: lista as salas como páginas clássicas.                                                                                                                                                                                                                                                                   |

## 2. Estações e rotas

A rota define onde o visitante está e qual terminal está aberto. **Links diretos, botão voltar e SEO continuam funcionando** (cada estação mantém sua URL real).

| #   | Estação                       | Rota                   | Objeto no pedestal / janela                                                                                               |
| --- | ----------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 0   | **Ponte de comando** (início) | `/`                    | Painel de boas-vindas, console central, astronauta guia                                                                   |
| 1   | Hoje no espaço                | `/hoje`                | Telas de parede (APOD, radar de asteroides, clima espacial) + **luz de alerta** ligada a eventos reais (CME, erupção M/X) |
| 2   | Universo                      | `/universo`            | Planeta com lua; estantes de fichas                                                                                       |
| 3   | Orrery                        | `/universo/orrery`     | Anéis concêntricos com corpos                                                                                             |
| 4   | Missões 3D                    | `/universo/missoes`    | Modelos GLB oficiais da NASA na baia                                                                                      |
| 5   | Vizinhança estelar            | `/universo/vizinhanca` | Nuvem de estrelas                                                                                                         |
| 6   | Galáxias                      | `/universo/galaxias`   | Espiral de pontos / imagens reais                                                                                         |
| 7   | Exoplanetas                   | `/exoplanetas`         | Esfera com órbita                                                                                                         |
| 8   | Quiz (Simulador)              | `/quiz`                | Console de treino, astronauta instrutor                                                                                   |
| 9   | Sobre (Diário de bordo)       | `/sobre`               | Créditos, licenças, aviso de independência                                                                                |
| ★   | **Cúpula · Sistema Solar**    | `/sistema-solar`       | Viagem de dobra + Sistema Solar interativo                                                                                |

A Cúpula é a **visão ilustrativa e rápida**. O **Orrery** continua sendo a visão com **data real** (1800–2050) e escalas reais. Não misturar: o rótulo de cada um deixa isso claro.

## 3. Modelos 3D e texturas: fontes e regras

O visitante deve ver **coisa real e bonita**: modelos e texturas de verdade em vez de formas genéricas. Fontes pedidas:

1. **NASA Science 3D Resources** — https://science.nasa.gov/3d-resources/ (prioridade para missões, naves, telescópios, asteroides, luas e planetas disponíveis).
2. **Coleção de planetas no Sketchfab** — https://sketchfab.com/baxterbaxter/collections/planets-82b7abd4e0644304b65fdc5af7d0aa72 (planetas e corpos do Sistema Solar).

### Regra de licença (inegociável)

No Sketchfab **a licença muda de modelo para modelo**. Para cada item:

- Usar se for **CC0**, **CC BY** ou **domínio público (NASA)**. Registrar autor, URL, licença e data em `docs/CREDITOS.md` e no manifesto, e **mostrar o crédito** no terminal da estação e em `/sobre`.
- **Não usar** se for **CC BY-NC**, **CC BY-ND**, "Standard/Editorial" ou se a licença não estiver clara. Trocar por alternativa (outra fonte aprovada, textura Solar System Scope CC BY 4.0 que o projeto já usa, ou esfera procedural em código).
- O download no Sketchfab exige login e o autor ter liberado. **O agente não consegue baixar sozinho:** Gustavo baixa os GLB/glTF aprovados e coloca em `assets-brutos/` (fora do `public/`). O agente só processa o que estiver lá.

### Pipeline de otimização

1. `assets-brutos/` (originais, no `.gitignore` se forem grandes) → script em `scripts/otimizar-modelos` com **glTF-Transform**: Draco ou Meshopt, texturas redimensionadas para 1k/2k em **WebP/KTX2**, remoção de nós e animações inúteis, centralização e escala unitária.
2. Saída em `public/models/` com meta de **≤ 2 MB por planeta/lua** e **≤ 3 MB por missão**; planetas distantes em versão leve (LOD).
3. `lib/assets/manifest.ts` (validado com Zod): `id`, `arquivo`, `fonte`, `autor`, `url`, `licenca`, `credito`, `rotulo` ("ilustração" | "modelo oficial"), `pesoKB`. **Teste automático falha o build** se algum modelo não tiver licença permitida no manifesto.
4. Carregamento **sob demanda** com `useGLTF`/`Suspense` e pré-carregamento só da estação vizinha. Fallback: esfera procedural com a textura atual.

### Onde cada coisa entra

- **Cúpula (planetas):** modelos/texturas dos planetas, Sol, anéis de Saturno com sombra, luzes da Terra à noite, Lua.
- **Universo / Exoplanetas:** manter as esferas procedurais GLSL dos exoplanetas; usar os modelos reais só dos corpos do Sistema Solar.
- **Missões (Hangar):** os GLB oficiais da NASA já usados, mais os novos de 3D Resources, expostos na baia com iluminação de vitrine e rotação lenta.
- **Interior da nave e astronauta:** peças **CC0** (Kenney, Quaternius) ou **construído com primitivas em código**; nada de modelo de licença incerta.
- **Honestidade científica:** modelo bonito não é medida. Tamanhos, distâncias e cores da Cúpula são **ilustração** e ficam rotulados; as fichas continuam vindo de `lib/universe` com fonte.

## 4. Direção visual

- **Interior estilizado**, formas limpas, materiais suaves, luz com intenção: casco azul-noite (`#0B0A1F`/`#13122B` ou os tokens do `DESIGN.md` v4), painéis com chanfros, **tiras de luz emissivas**, **tubulações no teto**, vigas, juntas no piso, faixa laranja no chão guiando para a frente.
- **Cor vem das janelas** (planetas, nebulosas, Sol). No interior, **um único acento de interação**: laranja Ignição `#FF7A4D`. Verde/âmbar/vermelho só como estado de dados. Sem gradiente em texto, botão ou borda.
- **Tipografia:** conforme o `DESIGN.md` v4 (`Unbounded` para títulos, `DM Sans` para texto, `JetBrains Mono` para dados). Se a decisão for manter IBM Plex do `DESIGN.md` atual, o N0 registra a escolha final.
- **Detalhes de vida (discretos):** vidro com reflexos suaves, luzes de status piscando, poeira perto da luz, portas que deslizam, zumbido opcional (som **desligado por padrão**).
- **Janela da Cúpula:** moldura de vidro escura com borda fina; nada cobre o conteúdo.

## 5. Regras inegociáveis

- **Acessibilidade:** todo conteúdo existe em HTML (terminais e Modo simples). O canvas é complemento. Teclado completo (WASD/setas, Tab entre pontos, Enter, Esc, atalho do mapa), foco gerenciado, `aria-live` ao entrar em sala nova, **contraste AA**, `prefers-reduced-motion` troca caminhada suave, viagem de dobra e voo de câmera por **cortes simples** (teleporte para a estação, sem riscos de luz, sem balanço de cabeça).
- **Desempenho:** **um único canvas persistente**; interior e modelos carregados sob demanda; orçamento de assets (interior inicial < ~3 MB, < ~6 MB por estação); `dpr` limitado; pausa fora da viewport/aba oculta; **Modo leve** reduz resolução, luzes e efeitos; metas Lighthouse: Performance 90+ no desktop, 80+ no mobile, Acessibilidade 95+.
- **Modo simples** sempre disponível (botão e fallback automático sem WebGL ou em dispositivo fraco): mostra as páginas clássicas que já existem.
- **Preservar** todos os dados, rotas, testes, Supabase, quiz (pontuação no servidor), cache e créditos.
- **Referências são só inspiração:** nenhum código, texto, arte ou modelo copiado.

## 6. Referências (registrar em `docs/MOODBOARD.md`: "o que levamos" e "o que evitamos")

- Decks da Normandy em _Mass Effect_, _Alien: Isolation_, _Dead Space_ (interface dentro do mundo), cabines de _Elite Dangerous_ e _FTL_.
- `bruno-simon.com`, `lusion.co`, `activetheory.net` (3D na web).
- _Myst_ (câmera andando entre nós), `eyes.nasa.gov`, `apolloinrealtime.org`, `stellarium-web.org`.
- Dribbble/Behance ("spaceship interior", "sci-fi UI"), só para estudar cor e composição.

---

# ESTÁGIO N0 — Planta, assets e fundações

1. Registrar `docs/MOODBOARD.md`.
2. Escrever `docs/PLANTA-DA-NAVE.md`: grafo do corredor e das estações, posição de cada estação e porta, pontos de câmera, qual rota abre qual terminal, o que aparece pela janela, a alternativa de Modo simples de cada uma.
3. Auditoria (`docs/AUDITORIA-DESIGN.md`), `DESIGN.md` v4 e tokens com verificação automática (sem hexadecimais fora dos tokens).
4. **Assets:** criar `docs/ASSETS-3D.md` com a lista de modelos candidatos das duas fontes (nome, URL, licença **conferida na página do modelo**, peso, uso). Criar a pasta `assets-brutos/`, o script de otimização e o `lib/assets/manifest.ts` com o teste de licença. **Parar e pedir ao Gustavo os downloads** dos modelos aprovados.
5. Escolher e testar as fontes (specimen em português).

# ESTÁGIO N1 — Corte vertical: corredor, porta e Cúpula (go/no-go)

1. Corredor em 3D com o visual da seção 4, **uma estação** (Hoje) com terminal real, **duas portas deslizantes** (uma intermediária, uma no fim) que bloqueiam enquanto fechadas.
2. Movimento completo (teclado, arrastar, botões no celular, mapa com caminhada automática) e `prefers-reduced-motion`.
3. **Cúpula:** viagem de dobra, chegada ao Sistema Solar com **Sol e 3 planetas** com modelos/texturas reais aprovados, foco ao clicar, girar com o arrastar, ficha ao lado, Esc voltando um nível.
4. Mapa da nave, Modo simples, rota `/sistema-solar`.
5. **Relatório de go/no-go:** FPS em desktop e celular, peso dos assets, tempo até a primeira imagem, problemas e decisão recomendada. Registrar licenças usadas.

# ESTÁGIO N2 — Sistema de navegação

1. Grafo de salas dirigido por dados: posição de estação, porta, ponto de parada e direção do olhar. Caminhada automática com curva suave.
2. Integração com rotas do Next: URL ⇄ estação/terminal, botão voltar, links diretos, metadados por rota. Entrar direto numa URL leva o visitante à estação certa sem animação longa.
3. Teclado completo, mapa com a sala atual destacada, `aria-live` ao entrar em sala.
4. Carregamento por estação, pré-carregamento da vizinha, indicador discreto (telemetria).

# ESTÁGIO N3 — Cúpula completa e Centro de operações

1. **Cúpula:** os 8 planetas, Sol, Lua e anéis de Saturno com sombra, usando os modelos aprovados; órbitas com velocidades relativas; foco com câmera do lado iluminado; **ficha com os dados de `lib/universe`** (fonte e rótulo medido/ilustração); luas principais visíveis ao focar. Telemetria "Destino · distância · tempo estimado" ao escolher um planeta no console.
2. **Hoje no espaço:** telas de parede com APOD, radar de asteroides (objetos 3D, clique abre tabela) e clima espacial; **luz de alerta** que reflete eventos reais com fonte e horário.
3. Conteúdo longo nos terminais, reutilizando os componentes existentes.

# ESTÁGIO N4 — Universo, Laboratório e Hangar

1. **Universo e Orrery:** estações com a enciclopédia e o Orrery em data real (escalas reais e régua de tempo-luz).
2. **Laboratório:** mapa estelar 3D (vizinhança), galáxias com imagens reais, exoplanetas (esfera procedural + sistema orbital ao clicar). Navegação por escalas.
3. **Hangar (Missões):** GLB oficiais da NASA nas baias, iluminação de vitrine, rotação lenta, ficha com crédito e licença.
4. Rótulos "medido", "estimado", "ilustração" em todos os terminais.

# ESTÁGIO N5 — Simulador (quiz), abertura e astronauta

1. **Simulador:** quiz em tela cheia dentro da sala; progresso como trajetória da nave; astronauta instrutor reage a acertos e erros; **Relatório de missão** no final; login opcional para o ranking. **Pontuação continua calculada no servidor**; 100% operável por teclado.
2. **Abertura "Embarque"** na primeira visita (superfície de um planeta → foguete → contagem → decolagem → chegada à ponte), pulável, com versão curta (~2 s) nas visitas seguintes.
3. **Diário de bordo (Sobre):** texto curto com fontes, créditos, licenças e aviso de independência.

# ESTÁGIO N6 — Polimento e entrega

1. Lighthouse (desktop e mobile), bundle por rota, FPS medido; ajustar luzes, texturas, modelos e níveis de qualidade até cumprir as metas.
2. Auditoria de acessibilidade (teclado, leitor de tela, contraste, foco, `prefers-reduced-motion`, Modo simples) e cross-browser (Chrome, Firefox, Safari) e mobile.
3. `docs/CREDITOS.md` e a página Sobre com **todos** os modelos, texturas, fontes, imagens e áudios; `DESIGN.md`, `README` com prints; format, lint, typecheck, testes e build.
