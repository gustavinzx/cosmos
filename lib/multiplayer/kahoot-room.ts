"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { StudyTrackId } from "@/lib/study/cosmos-academy";
import {
  createRateLimiter,
  normalizePartyPin,
  sanitizeNickname,
} from "./moderation";

export type PartyPhase = "lobby" | "question" | "reveal" | "podium";
export type PartyTrackFilter = StudyTrackId | "misto";
export type PartyTransport = "supabase-realtime" | "local-tabs";

export const PARTY_ROOM_TTL_MS = 30 * 60_000;

export interface PartyParticipant {
  clientId: string;
  name: string;
  score: number;
  lastGain: number;
  lastCorrect: boolean | null;
  answeredRound: number;
  isHost: boolean;
  joinedAt: number;
}

export interface PartySyncState {
  pin: string;
  hostId: string;
  teacherMode: boolean;
  trackId: PartyTrackFilter;
  phase: PartyPhase;
  roundIdx: number;
  roundStartedAt: number;
  expiresAt: number;
}

export interface PartyScoreBroadcast {
  clientId: string;
  name: string;
  roundIdx: number;
  score: number;
  lastGain: number;
  lastCorrect: boolean;
}

export interface KahootRoomSession {
  pin: string;
  clientId: string;
  playerName: string;
  transport: PartyTransport;
  sendState: (state: PartySyncState) => void;
  sendScore: (payload: PartyScoreBroadcast) => void;
  requestSync: () => void;
  disconnect: () => void;
}

interface KahootRoomCallbacks {
  onStatus: (status: "connecting" | "connected" | "local-only") => void;
  onPeersChange: (peers: PartyParticipant[]) => void;
  onState: (state: PartySyncState) => void;
  onScore: (score: PartyScoreBroadcast) => void;
  onSyncRequest: (requesterId: string) => void;
}

type LocalPartyEnvelope =
  | { kind: "state"; state: PartySyncState; senderId: string }
  | { kind: "score"; score: PartyScoreBroadcast; senderId: string }
  | { kind: "join"; peer: PartyParticipant; senderId: string }
  | { kind: "leave"; clientId: string; senderId: string }
  | { kind: "sync-request"; requesterId: string; senderId: string };

/**
 * Canal em tempo real do Quiz ao Vivo (M6).
 * - Primário: Supabase Realtime Broadcast + Presence (`cosmos-kahoot:${pin}`).
 * - Fallback: BroadcastChannel local para abas no mesmo navegador.
 * - Sem gravação de dados pessoais no banco; salas expiram em 30 minutos.
 */
export function connectKahootRoom(input: {
  rawPin: string;
  rawName: string;
  isHost: boolean;
  callbacks: KahootRoomCallbacks;
}): KahootRoomSession {
  const pin = normalizePartyPin(input.rawPin);
  if (!pin) {
    throw new Error(
      "PIN inválido: use um código de 8+ caracteres criado no servidor."
    );
  }
  const playerName = sanitizeNickname(input.rawName);
  const clientId = `quiz-${Math.random().toString(36).slice(2, 10)}`;
  const joinedAt = Date.now();
  const stateLimiter = createRateLimiter(12, 5000);
  const scoreLimiter = createRateLimiter(6, 5000);

  let closed = false;
  let channel: RealtimeChannel | null = null;
  let localBc: BroadcastChannel | null = null;
  const knownLocalPeers = new Map<string, PartyParticipant>();

  const selfPeer: PartyParticipant = {
    clientId,
    name: playerName,
    score: 0,
    lastGain: 0,
    lastCorrect: null,
    answeredRound: -1,
    isHost: input.isHost,
    joinedAt,
  };
  knownLocalPeers.set(clientId, selfPeer);

  const emitPeers = () => {
    if (closed) return;
    input.callbacks.onPeersChange(
      Array.from(knownLocalPeers.values()).sort(
        (a, b) => a.joinedAt - b.joinedAt
      )
    );
  };

  const applyScoreToKnown = (score: PartyScoreBroadcast) => {
    const existing = knownLocalPeers.get(score.clientId);
    knownLocalPeers.set(score.clientId, {
      clientId: score.clientId,
      name: sanitizeNickname(score.name),
      score: Math.max(0, Math.round(score.score)),
      lastGain: Math.max(0, Math.round(score.lastGain)),
      lastCorrect: score.lastCorrect,
      answeredRound: score.roundIdx,
      isHost: existing?.isHost ?? false,
      joinedAt: existing?.joinedAt ?? Date.now(),
    });
    emitPeers();
    input.callbacks.onScore(score);
  };

  // Espelho local via BroadcastChannel (zero latência entre abas)
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    try {
      localBc = new BroadcastChannel(`cosmos-kahoot:${pin}`);
      localBc.onmessage = (ev) => {
        if (closed || !ev.data) return;
        const msg = ev.data as LocalPartyEnvelope;
        if (msg.senderId === clientId) return;

        if (msg.kind === "state") {
          input.callbacks.onState(msg.state);
        } else if (msg.kind === "score") {
          applyScoreToKnown(msg.score);
        } else if (msg.kind === "join") {
          knownLocalPeers.set(msg.peer.clientId, {
            ...msg.peer,
            name: sanitizeNickname(msg.peer.name),
          });
          emitPeers();
          localBc?.postMessage({
            kind: "join-ack",
            peer: selfPeer,
            senderId: clientId,
          });
        } else if ((msg as { kind?: string }).kind === "join-ack") {
          const ack = msg as unknown as { peer: PartyParticipant };
          if (ack.peer && ack.peer.clientId !== clientId) {
            knownLocalPeers.set(ack.peer.clientId, {
              ...ack.peer,
              name: sanitizeNickname(ack.peer.name),
            });
            emitPeers();
          }
        } else if (msg.kind === "leave") {
          knownLocalPeers.delete(msg.clientId);
          emitPeers();
        } else if (msg.kind === "sync-request") {
          input.callbacks.onSyncRequest(msg.requesterId);
        }
      };
      localBc.postMessage({
        kind: "join",
        peer: selfPeer,
        senderId: clientId,
      } satisfies LocalPartyEnvelope);
    } catch {
      localBc = null;
    }
  }

  emitPeers();

  const supabase = getSupabaseBrowserClient();
  let transport: PartyTransport = "local-tabs";

  if (supabase) {
    transport = "supabase-realtime";
    input.callbacks.onStatus("connecting");
    channel = supabase.channel(`cosmos-room:${pin}`, {
      config: {
        private: true,
        broadcast: { self: false, ack: false },
        presence: { key: clientId },
      },
    });

    channel
      .on("broadcast", { event: "state" }, ({ payload }) => {
        if (closed || !payload) return;
        input.callbacks.onState(payload as PartySyncState);
      })
      .on("broadcast", { event: "score" }, ({ payload }) => {
        if (closed || !payload) return;
        const score = payload as PartyScoreBroadcast;
        if (score.clientId && score.clientId !== clientId) {
          applyScoreToKnown(score);
        }
      })
      .on("broadcast", { event: "sync-request" }, ({ payload }) => {
        if (closed || !payload) return;
        const req = payload as { requesterId?: string };
        if (req.requesterId && req.requesterId !== clientId) {
          input.callbacks.onSyncRequest(req.requesterId);
        }
      })
      .on("presence", { event: "sync" }, () => {
        if (closed || !channel) return;
        const presenceState = channel.presenceState<{
          clientId: string;
          name: string;
          isHost: boolean;
          joinedAt: number;
        }>();
        for (const entries of Object.values(presenceState)) {
          for (const entry of entries) {
            if (!entry.clientId) continue;
            const existing = knownLocalPeers.get(entry.clientId);
            knownLocalPeers.set(entry.clientId, {
              clientId: entry.clientId,
              name: sanitizeNickname(entry.name),
              score: existing?.score ?? 0,
              lastGain: existing?.lastGain ?? 0,
              lastCorrect: existing?.lastCorrect ?? null,
              answeredRound: existing?.answeredRound ?? -1,
              isHost: Boolean(entry.isHost),
              joinedAt: entry.joinedAt || Date.now(),
            });
          }
        }
        emitPeers();
      })
      .on("presence", { event: "leave" }, ({ key }) => {
        if (closed || !key || key === clientId) return;
        knownLocalPeers.delete(key);
        emitPeers();
      })
      .subscribe((status) => {
        if (closed) return;
        if (status === "SUBSCRIBED") {
          input.callbacks.onStatus("connected");
          void channel?.track({
            clientId,
            name: playerName,
            isHost: input.isHost,
            joinedAt,
          });
          if (!input.isHost) {
            void channel?.send({
              type: "broadcast",
              event: "sync-request",
              payload: { requesterId: clientId },
            });
          }
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          transport = "local-tabs";
          input.callbacks.onStatus("local-only");
        }
      });
  } else {
    input.callbacks.onStatus("local-only");
  }

  return {
    pin,
    clientId,
    playerName,
    transport,
    sendState(state) {
      if (closed || !stateLimiter.allow()) return;
      localBc?.postMessage({
        kind: "state",
        state,
        senderId: clientId,
      } satisfies LocalPartyEnvelope);
      if (channel) {
        void channel.send({
          type: "broadcast",
          event: "state",
          payload: state,
        });
      }
    },
    sendScore(score) {
      if (closed || !scoreLimiter.allow()) return;
      knownLocalPeers.set(score.clientId, {
        ...(knownLocalPeers.get(score.clientId) ?? selfPeer),
        score: score.score,
        lastGain: score.lastGain,
        lastCorrect: score.lastCorrect,
        answeredRound: score.roundIdx,
      });
      emitPeers();
      localBc?.postMessage({
        kind: "score",
        score,
        senderId: clientId,
      } satisfies LocalPartyEnvelope);
      if (channel) {
        void channel.send({
          type: "broadcast",
          event: "score",
          payload: score,
        });
      }
    },
    requestSync() {
      if (closed) return;
      localBc?.postMessage({
        kind: "sync-request",
        requesterId: clientId,
        senderId: clientId,
      } satisfies LocalPartyEnvelope);
      if (channel) {
        void channel.send({
          type: "broadcast",
          event: "sync-request",
          payload: { requesterId: clientId },
        });
      }
    },
    disconnect() {
      if (closed) return;
      closed = true;
      try {
        localBc?.postMessage({
          kind: "leave",
          clientId,
          senderId: clientId,
        } satisfies LocalPartyEnvelope);
        localBc?.close();
      } catch {
        // ignora fechamento
      }
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    },
  };
}
