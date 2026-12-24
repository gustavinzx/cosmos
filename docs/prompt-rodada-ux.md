# Cosmos — Rodada de UX (S0 a S5)

> Resposta ao feedback do teste manual: personagem, nave vazia, exterior feio, objeto girando sem explicação, universo fora do 3D, conteúdo que leva a outra página, bugs de chão e configurações, poucas tarefas e planetas parecidos. Rodar **depois** dos bloqueadores de lançamento 1 a 4 (Supabase, multiplayer, privacidade, desempenho de `/hoje`). Salve em `docs/prompt-rodada-ux.md`. Um estágio por vez; cada um começa com plano curto e termina com relatório, prints, FPS e testes.

## Decisões de produto (confirmadas pelo dono do projeto)
1. **Híbrido 3D + 2D.** O 3D fica onde ele brilha (nave, Sistema Solar, pouso em planetas). **A exploração do universo inteiro (estrelas, Via Láctea, outras galáxias, escalas) passa a ser um mapa 2D interativo**, e as atividades de estudo ganham **mini-jogos 2D**. Motivos: 2D escala melhor para distâncias enormes, roda bem em celular modesto, é mais fácil de usar e de testar.
2. **O conteúdo abre dentro do mundo.** Clicar em uma estação da nave abre um **painel sobreposto** (gaveta no desktop, folha inferior no celular) com o conteúdo completo, sem sair da cena. O visitante continua "na nave".
3. **Nada gira sem função.** Todo objeto animado ou tem uma função clara e um rótulo, ou sai.
4. **Cada planeta é um lugar diferente**, com ambiente, perigo, missões e colecionáveis próprios, todos baseados em ciência verificada.

## Regras para todos os estágios
Não recomeçar do zero; refatorar e reaproveitar. Preservar rotas, dados, testes, Supabase/RLS, créditos e acessibilidade. Modo simples/leve, `prefers-reduced-motion`, teclado e toque. Medir FPS e peso antes e depois. Licenças e créditos de todo asset (CC0, domínio público ou verificado). Nenhum fato sem fonte; ilustração rotulada. Um commit por estágio. Todo bug corrigido ganha um teste (unitário ou E2E) quando possível.

---

# S0 — Triagem de bugs, configurações e "objeto misterioso"
```
Leia docs/prompt-rodada-ux.md e execute SOMENTE o ESTÁGIO S0.
```
1. **Inspetor de cena** (modo de desenvolvimento, tecla de atalho): ao passar o mouse sobre qualquer objeto 3D, mostrar nome, arquivo de origem e função. Usar para **identificar o objeto que gira sem função** e qualquer outro objeto decorativo sem propósito; relatar a lista e remover ou rotular (regra: tudo que anima tem função e rótulo).
2. **Auditoria de Configurações:** testar cada opção (3ª Pessoa, Zero-G, som, volumes, Modo Leve, acessibilidade, idioma se houver, controles). Para cada uma: funciona, parcial ou quebrada. Corrigir ou remover o que não funciona, e cobrir o resto com testes E2E.
3. **Bugs de chão e colisão:** reproduzir e corrigir (atravessar o piso, cair no vazio, travar em degraus e bordas, jetpack/Zero-G que não volta ao normal, câmera atravessando paredes, personagem preso em estações). Criar uma "sala de testes" de movimento com rampas, degraus e bordas para regressão.
4. Criar `docs/BUGS.md` com a lista, estado e causa de cada bug, e um modelo de relatório: *onde (sala/rota), o que fiz, o que esperava, o que aconteceu, aparelho/navegador, print*.

# S1 — Conteúdo dentro do mundo (sem sair da nave)
```
Leia docs/prompt-rodada-ux.md e execute SOMENTE o ESTÁGIO S1.
```
1. Usar **rotas interceptadas e paralelas do Next.js (padrão de modal)**: clicar em uma estação ou verbete abre o mesmo conteúdo como **painel sobreposto** enquanto o canvas 3D continua montado e pausado em baixa carga. Acesso direto pela URL continua abrindo a **página completa** (SEO e links compartilhados). O botão Voltar fecha o painel.
2. Painel adaptado ao dispositivo: gaveta lateral no desktop, folha inferior (arrastável) no celular; foco preso, Esc fecha, leitor de tela anuncia o título.
3. **Navegação dentro do painel:** links "ver também" trocam o conteúdo no próprio painel (com migalhas e botão voltar), sem recarregar a página. Botão "abrir em tela cheia" para ler com calma.
4. Cada estação mostra no próprio mundo uma **prévia** (título, 1 fato e o que dá para fazer ali) antes de abrir o painel.
5. Aplicar o padrão a: Hoje, Universo e enciclopédia, Exoplanetas, Missões, Zoom Profundo, Calendário, Meu Céu, Academia, Cultura & Enigmas, Construa seu Foguete e Expedições.
6. Garantir que o 3D não seja desmontado ao navegar (nada de recarregar assets nem perder a posição do personagem).

# S2 — Personagem, nave densa e exterior
```
Leia docs/prompt-rodada-ux.md e docs/prompt-evolucao-cosmos.md (estágio M2) e execute SOMENTE o ESTÁGIO S2.
```
1. **Animação do personagem** com máquina de estados e transições suaves: parado (respiração e olhar), andar, correr, pular, queda e aterrissagem (amassado), jetpack (impulso e chama), flutuar em Zero-G (rotação lenta), interagir (apertar botão, pegar objeto), acenar, emotes. Preferir **modelo animado de licença verificada** (CC0 ou equivalente, com animações) ou rig próprio; corrigir deslizamento de pés, suavizar a câmera, cabeça que acompanha o alvo, sons de passos por tipo de piso.
2. **Nave sem espaços vazios (regra dos 25%)**: preencher paredes, tetos e pisos com painéis, tubulações, cabos, sinalização em português, janelas, luminárias, objetos de uso, plantas na estufa, equipamentos na sala de máquinas; estações únicas (forma e função próprias); corrigir o piso com moiré (mipmaps, anisotropia, textura de menor frequência).
3. **Exterior e entorno da nave:** céu mais bonito e coerente (nebulosa de fundo, planeta e lua grandes no céu, Sol com direção de luz consistente), painéis solares, antenas, braços de acoplamento, satélites e outras naves **com função e rótulo**, parallax entre camadas; nada aleatório.
4. Manter FPS: instancing, LOD, iluminação pré-calculada onde possível, Modo Leve com versão simplificada.

# S3 — Mapa do Universo 2D e kit de mini-jogos 2D
```
Leia docs/prompt-rodada-ux.md e execute SOMENTE o ESTÁGIO S3.
```
**A. Mapa do Universo 2D (dentro da nave, como console "Mapa Galáctico" aberto em painel)**
1. Mapa com pan e zoom contínuos e **zoom semântico** (o nível de detalhe muda com a escala): Sistema Solar → heliopausa e Nuvem de Oort → estrelas próximas (dados reais do Exoplanet Archive e catálogo aberto) → Via Láctea (esquema, com a posição do Sol) → Grupo Local → galáxias famosas → universo observável.
2. Régua de escala em anos-luz sempre visível; busca por nome; filtros; marcadores clicáveis que abrem a ficha **no painel**.
3. "Viajar" até um destino com uma **animação 2D curta** (salto com telemetria de distância e tempo de luz), rotulada como **viagem simulada**; chegar registra no códice e pode abrir um mini-jogo ou uma missão curta.
4. Imagens reais (Hubble, Webb, ESO) com crédito e licença verificados; **sem planetas inventados fora da Via Láctea**; ilustrações rotuladas.
5. Implementar em SVG/Canvas 2D com biblioteca leve de pan e zoom (verificar licença e peso); versão acessível em lista/tabela navegável por teclado.

**B. Kit de mini-jogos 2D (contrato único)**
1. Interface comum: `iniciar`, `pausar`, `terminar({ pontos, acertos, aprendizado })`, teclado e toque, texto alternativo, versão sem animação, duração de 30 a 90 s, tutorial de 10 s. Registro no códice e XP pequeno; pontuação sensível validada no servidor quando entrar no ranking.
2. Jogos iniciais: **Ordene os planetas** (arrastar), **Ligue as constelações** (conectar estrelas), **Classifique a galáxia** (diagrama de Hubble: espiral, elíptica, irregular), **Pouso lunar 2D** (empuxo e inclinação, gravidade 1/6), **Satélite em órbita** (ajustar velocidade para fechar a órbita), **Qual é maior?** (escalas), **Linha do tempo** (arrastar eventos espaciais), **Radar de asteroides** (achar o mais próximo), **Memória cósmica** (pares), **Fato ou Fake em deslize**.
3. Integrar à **Academia** como tipos de exercício (múltipla escolha, arrastar para ordenar, ligar pares, completar, mini-jogo), à Cultura & Enigmas e às missões dos planetas.
4. Testes de lógica de cada jogo (regras de pontuação, vitória, derrota) e E2E de abertura e término.

# S4 — Cada planeta, um lugar diferente
```
Leia docs/prompt-rodada-ux.md e execute SOMENTE o ESTÁGIO S4.
```
Para cada mundo, definir em dados (arquivo por planeta) o **ambiente** (cor do céu, atmosfera, gravidade, iluminação, terreno), o **perigo** próprio, **3 a 5 missões diferentes**, um **colecionável** próprio, um **easter egg**, e uma **linha do tempo de missões reais** (com fonte). Todo fato deve ser verificado em fonte primária (NASA, ESA, JAXA) antes de entrar. Ideias de diferenciais para o agente validar e adaptar:
- **Mercúrio:** extremos de temperatura entre dia e noite; gelo em crateras polares permanentemente sombreadas; missão de gerenciar calor e achar o gelo.
- **Vênus:** pressão e calor esmagadores; descida por camadas de nuvens; pousadores soviéticos sobreviveram pouco tempo; rotação retrógrada.
- **Terra:** auroras, biosfera, a ISS e a vista da órbita.
- **Lua:** locais das missões Apollo, gravidade baixa (golfe lunar, saltos), pegadas, refletores laser.
- **Marte:** Olympus Mons, Valles Marineris, tempestades de poeira, rovers e o helicóptero Ingenuity; missão de voo de drone e de coleta de amostras.
- **Júpiter (sem superfície):** descida atmosférica com sonda, radiação intensa, Grande Mancha Vermelha; **Io, Europa, Ganimedes** como destinos de pouso com ambientes próprios.
- **Saturno (sem superfície):** anéis e plumas de Encélado; **Titã** como destino de pouso (sonda Huygens, lagos de metano).
- **Urano e Netuno:** inclinação extrema e estações longas, ventos supersônicos e Tritão; missões de observação e de passagem (Voyager 2).
- **Plutão:** o "coração" de nitrogênio e montanhas de gelo; missão de fotografar durante o sobrevoo com o tempo exato.
Gigantes gasosos e o Sol **não têm superfície**: usar descida atmosférica, sobrevoo ou luas, sempre rotulado. Cada planeta mostra no painel um quadro "o que o torna único" com fonte.

# S5 — Expedições 2.0 integradas
```
Leia docs/prompt-rodada-ux.md, docs/prompt-melhorias-e-expedicoes.md (seção 2) e execute SOMENTE o ESTÁGIO S5.
```
Mover as Expedições para dentro do voo de foguete 3D já existente (cabine e painel em sobreposição, trechos com duração, salvar e retomar, momentos cinematográficos, eventos reais do dia), reaproveitando o motor de eventos e o rádio com atraso real. **Viagens além do Sistema Solar usam o Mapa do Universo 2D e as animações 2D de salto**, rotuladas como simuladas.
