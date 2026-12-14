# Moodboard & Referências — Cosmos 4.0 "Nave" (Estágio N0)

> Este documento unifica as decisões visuais e interativas do **Design 4.0 ("Nave")** com o histórico anterior do projeto. Todo código de interior, portas, viagem de dobra, shaders e terminais HTML é **escrito do zero** em React Three Fiber + Next.js, tomando as referências apenas para estudo de composição, cor, ritmo e ergonomia.

---

## 0. Referências do Design 4.0 — "Nave" (Estágio N0)

| Referência                                                                 | O que levamos (princípios)                                                                                                                                                                                                                   | O que evitamos                                                                                                                      |
| :------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| **Normandy (_Mass Effect_)**                                               | Corredor técnico limpo com iluminação intencional por zona, janelas laterais enquadrando corpos celestes, faixa guia no piso levando à ponte/Cúpula e sensação de "cada sala tem um propósito".                                              | Poluição de painéis holográficos flutuantes em excesso, corredores escuros demais sem contraste para leitura.                       |
| **_Alien: Isolation_ & _Dead Space_**                                      | Interface integrada ao mundo (molduras de porta sinalizadas com laranja `#FF7A4D`, terminais conectados às estações físicas, luz de alerta no Centro de Operações ligada a eventos solares reais).                                           | Desconforto de câmera, aberração cromática pesada permanente ou fontes ilegíveis em telas pequenas.                                 |
| **_Elite Dangerous_ & _FTL_**                                              | Leitura espacial limpa pela moldura da Cúpula (`1px` discreto), separação clara entre visão panorâmica e telemetria mono (`tabular-nums`), mapa tático compacto da nave mostrando a sala atual.                                              | Sobrecarga de medidores/HUD simultâneos cobrindo a janela de observação.                                                            |
| _**Myst**_                                                                 | Caminhada guiada entre nós do grafo (clicar no mapa move suavemente até a estação e enquadra o pedestal) combinada com acesso instantâneo por URL direta.                                                                                    | Bloquear links diretos ou forçar animações longas quando o usuário quer abrir uma rota diretamente ou usa `prefers-reduced-motion`. |
| **`bruno-simon.com`, `lusion.co`, `activetheory.net`**                     | Fluxo contínuo em **um único canvas persistente**, transição com alongamento de FOV + riscos luminosos de dobra, foco suave de câmera (`exp(-k*dt)`), arrastar para girar objeto focado.                                                     | Pós-processamento pesado rodando em dispositivos móveis/Modo leve ou efeitos que comprometam `60 fps`.                              |
| **`eyes.nasa.gov`, `apolloinrealtime.org`, `stellarium-web.org`**          | Honestidade científica rigorosa: distâncias comprimidas da Cúpula explicitamente rotuladas como **`ilustração`**, separação nítida do Orrery real (`1800–2050`), dados medidos vs. estimados com fonte.                                      | Apresentar modelos bonitos ou escalas comprimidas como medição real.                                                                |
| **Dribbble / Behance ("spaceship interior", "sci-fi UI")**                 | Disciplina cromática (casco escuro frio `#0B0A1F`/`#13122B`, cor viva vindo de fora pelas janelas, **um único acento de interação `#FF7A4D`**), bordas secas `1px`, cantos técnicos (`10px`/`12px`).                                         | Neon roxo/ciano competindo, gradientes em botões/textos, glow artificial ou clones visuais de template.                             |
| **Protótipo aprovado ([`docs/prototipo-nave.html`](prototipo-nave.html))** | Ritmo do corredor linear com estações alternadas (`-1/+1`), portas de duas folhas com bloqueio físico, abertura por proximidade (`3.5 u`), salto de dobra pela porta final, botões HTML projetados sobre planetas e `Esc` voltando um nível. | Uso direto do script monolítico r128; reimplementação modular em R3F + dados reais `lib/universe`, `lib/nasa` e `lib/assets`.       |

---

# Histórico — Estágio D1.5 (Efeitos de Assinatura)

Este documento registra os princípios visuais e técnicos extraídos das referências estudadas para o **Design 2.0 (Estágio D1.5)** do Cosmos, bem como o que **evitamos explicitamente** e a verificação das licenças de bibliotecas utilizadas.

> **Regra de autoria:** Todo o código de shaders GLSL, retícula, transições, tipografia animada e micro-interações é **escrito do zero** para o Cosmos. Nenhuma linha de código, shader, texto ou asset foi copiada de Aceternity UI, Magic UI, Shadertoy ou repositórios de clones do Awwwards. O protótipo autoral fornecido pelo projeto está arquivado em [`docs/referencias/prototipo-vivo-webgl.html`](referencias/prototipo-vivo-webgl.html).

---

## 1. Análise das Referências

| Referência                                                                  | O que levamos (princípios)                                                                                                                                                                                                                   | O que evitamos                                                                                                         |
| :-------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **Awwwards (Space / Science & CSS/JS Animations)**                          | Conceito editorial único, poucos momentos de assinatura de altíssima execução, ritmo cinematográfico guiado por rolagem e leitura limpa.                                                                                                     | Excesso de efeitos simultâneos, rolagem sequestrada sem escape, telas de carregamento longas que bloqueiam texto HTML. |
| **Lusion (`lusion.co`)**                                                    | Continuidade espacial em um único canvas WebGL persistente, interpolação suave (damping exponencial) e foco em iluminação dramática.                                                                                                         | Pós-processamento pesado rodando por padrão em dispositivos móveis ou sem modo leve.                                   |
| **Active Theory (`activetheory.net`)**                                      | Transições curtas com leve distorção óptica/aberração cromática nas bordas, sensação de profundidade e precisão de interface técnica.                                                                                                        | Telas cheias de texto renderizado dentro de WebGL (mantemos todo conteúdo essencial em HTML semântico acessível).      |
| **Bruno Simon (`bruno-simon.com`)**                                         | Interação direta, resposta física imediata ao ponteiro e orçamento enxuto de geometria/FPS constante.                                                                                                                                        | Estética lúdica/cartoon incompatível com o tom editorial de observatório científico.                                   |
| **NASA Eyes on the Solar System (`eyes.nasa.gov`)**                         | Telemetria UTC contínua, sensação de instrumento científico real, foco orbital suave e honestidade sobre escalas.                                                                                                                            | Sobrecarga de menus sobrepostos no primeiro impacto da página inicial.                                                 |
| **Three.js Official Examples (`threejs.org/examples`, MIT)**                | Técnicas padrão de projeção 3D→2D (`Vector3.project`), `ShaderMaterial` com uniformes reativos, `AdditiveBlending` para halos atmosféricos e gerenciamento correto de `dispose()`.                                                           | Dependência de pipelines pesados de render passes quando um único shader customizado resolve com 1 draw call.          |
| **Motion (`motion.dev`, MIT)**                                              | Respeito nativo a `prefers-reduced-motion`, curvas exponenciais rápidas e ausência de molas exageradas.                                                                                                                                      | Animações decorativas em loops infinitos sem função informativa.                                                       |
| **Protótipo vivo do Cosmos (`docs/referencias/prototipo-vivo-webgl.html`)** | Terra em shader GLSL (dia/noite, luzes de cidades em âmbar, nuvens, atmosfera azul na borda, brilho especular nos oceanos), retícula de 4 colchetes com lock-on, régua lateral de rolagem e barra de telemetria UTC com botão **Modo leve**. | Duplicar canvas separado do Sistema Solar — unificamos Terra + Sistema Solar em um único `<Canvas>` persistente.       |

---

## 2. Anti-padrões Explicitamente Evitados (Anti-Template)

- **Zero** componentes ou estética de _Aceternity UI_ / _Magic UI_ (feixes de luz de fundo, cards com borda luminosa animada, grades em perspectiva neon, texto com gradiente roxo/azul).
- **Zero** partículas aleatórias flutuando sobre textos ou botões.
- **Zero** cópia de shaders do Shadertoy ou repositórios de clones do Awwwards.
- **Zero** informação essencial presa dentro de WebGL: toda legenda, planeta, telemetria e navegação existe em HTML acessível por teclado e leitor de tela.

---

## 3. Os 6 Momentos de Assinatura

1. **Terra por shader GLSL no Hero + Travelling até o Sistema Solar:** Um único `<Canvas>` persistente que abre em close na Terra procedural (dia/noite, luzes de cidades em âmbar `#F2A23A`, nuvens dinâmicas, especular oceânico e atmosfera Fresnel), reage ao mouse movendo a luz do Sol e executa travelling suave pela rolagem até revelar o Sistema Solar completo.
2. **Retícula "lock-on":** Cursor de 4 colchetes finos (`1px` âmbar) em dispositivos com ponteiro fino que trava e se expande ao redor de qualquer corpo 3D selecionável (Terra, planetas do Sistema Solar, Sol em `/hoje`), exibindo rótulo mono (`NOME · DADO-CHAVE`). Em toque, vira realce direto no objeto.
3. **Transição de página como voo de câmera:** Curta distorção radial + aberração cromática em shader WebGL leve (~`0,75 s`) durante trocas de destino astronômico (`TravelProvider`), desligada automaticamente em **Modo leve** e `prefers-reduced-motion`.
4. **Tipografia viva + Rolagem suave:** Revelação de títulos por linha com máscara (`LineRevealTitle`), números de telemetria que rolam até o valor real (`RollingNumber`), e rolagem com inércia via **Lenis** sincronizada ao **GSAP ScrollTrigger** (desligados em `prefers-reduced-motion` e **Modo leve**).
5. **Sol por shader GLSL guiado por dados reais:** Granulação convectiva animada e proeminências solares no Hero e em `/hoje` (`SpaceWeatherSection`), disparando pulso/arco de ejeção coronal quando os dados reais (NASA DONKI ou NOAA SWPC GOES) indicam erupção **M/X** ou **CME direcionada à Terra**.
6. **Micro-interações editoriais:** Botões primários com atração magnética sutil (`MagneticAction`), sincronização hover/foco entre barra/linhas de planetas e objetos 3D, e imagens astronômicas entrando do desfoque óptico ao foco nítido com paralaxe sutil (`FocusRevealImage`).

---

## 4. Licenças Verificadas das Dependências

| Pacote                         | Versão instalada | Licença verificada                                                                                                                                                                      | Uso permitido no Cosmos                                   |
| :----------------------------- | :--------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| `gsap` (incl. `ScrollTrigger`) |      `^3.x`      | **GSAP Standard "No Charge" License** (GreenSock / Webflow — gratuito para uso pessoal, educativo e comercial; veda apenas uso em ferramentas/builders concorrentes de animação visual) | Permitido integralmente no Cosmos (plataforma educativa). |
| `lenis`                        |      `^1.x`      | **MIT License** (darkroom.engineering)                                                                                                                                                  | Permitido sem restrições, mantendo aviso de licença.      |
| `three`                        |    `^0.187.0`    | **MIT License**                                                                                                                                                                         | Permitido sem restrições.                                 |
| `motion`                       |    `^15.0.1`     | **MIT License**                                                                                                                                                                         | Permitido sem restrições.                                 |
