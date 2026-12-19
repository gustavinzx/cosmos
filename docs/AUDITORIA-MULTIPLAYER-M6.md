# Auditoria de Multiplayer — Estágio M6

Data: 2026-12-19  
Branch: `design/4.0-nave`  
Referência: `docs/prompt-evolucao-cosmos.md` (Estágio M6 — Jogar com amigos em tempo real)

## 1. Diagnóstico do estado anterior (pré-M6)

| Recurso                                                                                     | Estado encontrado antes do M6                                                                                                                                               | Problemas identificados                                                                                                                                                                        | Decisão no M6                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sala com Amigos (Kahoot)** (`components/study/CosmosAcademyHub.tsx`)                      | 100% **local / passar o dispositivo**: lista `players` em `useState`, turno alternado no mesmo navegador e baralho determinístico via `buildKahootDeck(roomCode, trackId)`. | Não sincronizava entre dispositivos; pontuação era calculada no cliente (`400 + (timeLeft / 15) * 600`), permitindo adulteração; sem papel de anfitrião/professor; sem expiração de sala.      | Substituir por `LiveKahootPanel` + `lib/multiplayer/kahoot-room.ts` (Supabase Realtime Broadcast + Presence com fallback `BroadcastChannel`), **pontuação recalculada no servidor** em `POST /api/quiz/party/score`, **Modo Professor / Turma** e expiração automática de 30 min. |
| **Esquadrão Cosmos (nave compartilhada)** (`lib/multiplayer/cosmos-room.ts` + `SquadPanel`) | Sincronizava poses (x, y, z, yaw, speed) a ~10 Hz via Supabase Realtime Broadcast + Presence e fallback `BroadcastChannel`.                                                 | Possuía **chat de texto livre** (`sendChat`) sem moderação ou limite de taxa; apelidos sem sanitização nem bloqueio de dados pessoais (e-mail/telefone); sem votação de destino em tripulação. | **Remover chat de texto livre**; manter apenas **emotes e frases curtas pré-definidas** (`SQUAD_PRESET_EMOTES`) com rate limit; sanitizar apelidos (`sanitizeNickname`); adicionar **votação de destino da tripulação** (`CREW_VOTE_DESTINATIONS` + `computeCrewVoteWinner`).     |

## 2. Limites do plano gratuito do Supabase Realtime (referência oficial)

- **Conexões simultâneas:** até **200** conexões concorrentes.
- **Mensagens por segundo (pico):** até **100 msg/s**.
- **Volume mensal:** até **2.000.000 de mensagens/mês**.
- **Estratégia adotada no Cosmos para caber com folga no plano gratuito:**
  1. **Broadcast + Presence efêmeros** (zero gravação em banco para salas multiplayer e zero histórico pessoal armazenado).
  2. **Throttle de pose** na nave (~10 Hz, máx. 1 envio a cada 95 ms) apenas quando há sessão ativa.
  3. **Rate limiting no cliente** para emotes (máx. 4 eventos a cada 5 s) e para eventos de sala de quiz.
  4. **Expiração automática** das salas de quiz após **30 minutos**.
  5. **Fallback transparente:** quando o Supabase não está configurado ou o canal falha, a sala cai para `BroadcastChannel` local e informa honestamente `Modo Local · Abas do navegador` na interface.

## 3. Segurança, proteção infantil e LGPD

- **Sem chat livre na nave:** apenas 8 emotes/frases científicas pré-aprovadas.
- **Apelidos sanitizados (`sanitizeNickname`):** remove caracteres de controle e HTML, bloqueia termos ofensivos básicos, remove padrões de e-mail e telefone, limita a 16 caracteres e usa fallback neutro (`Astronauta`).
- **Pontuação autoritativa no servidor:** o cliente envia `{ roomCode, trackId, roundIdx, chosenIndex, elapsedMs }` para `POST /api/quiz/party/score`; o servidor valida com Zod, reconstrói o baralho determinístico via `buildKahootDeck`, corrige a resposta e calcula os pontos (`400..1000` pts para acerto, `0` para erro ou tempo esgotado).
- **Sem dados pessoais persistidos:** salas usam apenas apelido efêmero em memória/canal Realtime e aviso de privacidade visível na interface.
- **Sem mecânicas manipulativas:** sem loot boxes, sem cobrança, sem punições por ausência em salas de amigos.

## 4. Transparência de estado no código

- Todos os arquivos de moderação têm testes unitários em `lib/multiplayer/moderation.test.ts`.
- O endpoint `POST /api/quiz/party/score` é stateless e não exige `service_role`.
- As viagens votadas pela tripulação para galáxias mantêm o rótulo existente de viagem simulada no `CosmosGameHub`.
