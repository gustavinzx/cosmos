# Checklist de Teste Manual em Dispositivos Reais — Cosmos

Use este guia para testar o Cosmos publicado (HTTPS) ou em rede local em aparelhos físicos antes da divulgação pública. Marque `[x]` ao validar e anote problemas encontrados na tabela ao final.

- **URL testada:** `______________________________`
- **Commit / versão:** `______________________________`
- **Data:** `____/____/20____`

---

## 1. iPhone / Safari iOS real

> Exige HTTPS para giroscópio (`DeviceOrientationEvent`) e APIs sensoriais.

- [ ] **Nave 3D (`/`) e Explorar (`/explorar`):** WebGL carrega sem travar nem recarregar a aba; FPS aceitável; controles por toque respondem sem zoom indesejado da página.
- [ ] **Modo Leve:** ativar na navbar ou configurações reduz uso de GPU/bateria e mantém fluidez.
- [ ] **Áudio Web Audio (`RadioDeck` / efeitos):** após o primeiro toque do usuário, som toca sem erro (conferir chave física de silencioso) e os 3 volumes funcionam de forma independente.
- [ ] **Meu Céu Agora (`/meu-ceu`):**
  - [ ] Sem pedido automático de GPS ao abrir a página.
  - [ ] Permissão de giroscópio solicitada **somente** após clique explícito.
  - [ ] Modo Noturno Vermelho funciona sem overflow horizontal.
- [ ] **Dashboard (`/hoje`):** imagens `avif`/`webp` carregam rápido; vídeo do APOD (quando houver) mostra apenas miniatura até o clique.
- [ ] **Layout & Safe Area:** sem corte sob o entalhe/Dynamic Island nem atrás da barra inferior do Safari.
- [ ] **Salas multiplayer (`/quiz` / Kahoot):** teclado virtual não esconde botão de resposta nem campo de PIN (8+ chars).

---

## 2. Android modesto / Chrome

> Preferencialmente aparelho intermediário/básico em rede **4G real** (sem Wi-Fi).

- [ ] **Primeira carga de `/hoje` no 4G:** conteúdo principal visível em poucos segundos, sem travar a rolagem nem baixar imagens gigantes.
- [ ] **Desempenho 3D (`/` e `/sistema-solar`):** medir sensação de fluidez; alternar para **Modo Leve** e confirmar melhoria visível.
- [ ] **Construa seu Foguete (`/foguete`):** controles e simulação de lançamento LEO fluem sem cortes horizontais.
- [ ] **Expedições (`/expedicoes`):** troca de trechos e ping de rádio funcionam em tela estreita (`360–390px`).
- [ ] **Quiz 3D & Kahoot (`/quiz`):** entrar com código de 8+ chars, responder dentro do tempo e conferir botões de moderação (`Silenciar`/`Expulsar`/`Bloquear`/`Denunciar`).
- [ ] **Zoom Profundo (`/universo/zoom`):** gesto de zoom/botões de anotação não travam a aba.
- [ ] **Páginas legais (`/privacidade`, `/termos`, `/responsaveis`):** legíveis, sem overflow horizontal.

---

## 3. Firefox Desktop

- [ ] **WebGL & Shaders (`/` e `/sistema-solar`):** Sol, planetas, atmosfera e órbitas renderizam sem artefatos ou tela preta.
- [ ] **Áudio Web Audio:** trilha, rádio e efeitos sonoros iniciam corretamente após interação do usuário.
- [ ] **Imagens otimizadas (`/hoje`):** imagens AVIF/WebP e fallbacks carregam corretamente.
- [ ] **Navegação por teclado:** `Tab`, `Shift+Tab`, `Enter`, `Space` e `Esc` funcionam na navbar, nos modais e no menu de Acessibilidade.
- [ ] **Console do navegador (F12):** zero erros de CSP, zero erros não tratados de React/hidratação.
- [ ] **Scrollbar e contraste:** barra de rolagem escura e texto legível em `1280px` e `1440px`.

---

## 4. Leitor de tela (`NVDA` no Windows · `VoiceOver` no iOS/macOS · `TalkBack` no Android)

- [ ] **Landmarks e títulos:** cabeçalho (`header`), navegação (`nav`), conteúdo principal (`main`), rodapé (`footer`) e hierarquia `h1 → h2 → h3` anunciados corretamente.
- [ ] **Menu de Acessibilidade:** botão anuncia rótulo claro; ao abrir, foco entra no diálogo (`AccessibleDialog`), fica preso dentro dele (`Tab` não escapa para trás) e `Esc` fecha devolvendo o foco.
- [ ] **Fonte para dislexia e Alto contraste:** ativam corretamente e permanecem legíveis após recarregar.
- [ ] **Modo Simples / Páginas:** lista de rotas é totalmente utilizável sem WebGL.
- [ ] **Formulários (`/quiz`, login, PIN Kahoot):** todos os campos têm `label` ou `aria-label`, mensagens de erro usam `role="alert"` e avisos de status usam `role="status"`.
- [ ] **Imagens e botões de ícone:** imagens relevantes têm `alt` descritivo; botões apenas com ícone (navbar, fechar, copiar PIN, moderação) possuem `aria-label`.

---

## 5. Registro de Resultados

| Ambiente                                     | Dispositivo / Modelo | Versão SO / Navegador | Rede    | Resultado (`OK` / `Falha`) | FPS / Observações     |
| :------------------------------------------- | :------------------- | :-------------------- | :------ | :------------------------: | :-------------------- |
| iPhone / Safari iOS                          |                      |                       |         |                            |                       |
| Android modesto / Chrome                     |                      |                       | 4G      |                            |                       |
| Firefox Desktop                              |                      |                       | Wi-Fi   |                            |                       |
| Leitor de tela (NVDA / VoiceOver / TalkBack) |                      |                       |         |                            |                       |
| Lighthouse Desktop (`/hoje` e `/`)           | —                    | Chrome                | Desktop |                            | Perf: ___ / A11y: ___ |
| Lighthouse Mobile (`/hoje` e `/`)            | —                    | Chrome                | Slow 4G |                            | Perf: ___ / A11y: ___ |

## 6. Problemas encontrados

|  #  | Severidade | Ambiente | Rota | Descrição / Passo para reproduzir |
| :-: | :--------: | :------- | :--- | :-------------------------------- |
|  1  |            |          |      |                                   |
|  2  |            |          |      |                                   |
|  3  |            |          |      |                                   |
