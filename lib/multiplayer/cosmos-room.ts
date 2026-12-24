"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createRateLimiter,
  getSquadEmoteById,
  isValidCrewDestination,
  sanitizeNickname,
} from "./moderation";

export type MultiplayerViewMode = "hall" | "warp" | "solar" | "surface";

export interface RemotePlayerPose {
  clientId: string;
  name: string;
  colorHex: string;
  viewMode: MultiplayerViewMode;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  updatedAt: number;
}

export interface SquadEmoteEvent {
  id: string;
  senderId: string;
  senderName: string;
  colorHex: string;
  emoteId: string;
  symbol: string;
  text: string;
  sentAt: number;
}

export interface SquadVoteEvent {
  clientId: string;
  senderName: string;
  destId: string;
  votedAt: number;
}

export interface SquadPeerSummary {
  clientId: string;
  name: string;
  colorHex: string;
  viewMode: MultiplayerViewMode;
}

export const SQUAD_COLORS = [
  "#FF7A4D",
  "#7DD3FC",
  "#4ADE80",
  "#FFB830",
  "#C084FC",
  "#F472B6",
] as const;

export function pickSquadColor(clientId: string): string {
  let acc = 0;
  for (let i = 0; i < clientId.length; i++) {
    acc = (acc * 31 + clientId.charCodeAt(i)) % 997;
  }
  return SQUAD_COLORS[acc % SQUAD_COLORS.length];
}

export function normalizeSquadCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 14);
}

export interface CosmosSquadSession {
  roomCode: string;
  clientId: string;
  playerName: string;
  colorHex: string;
  transport: "supabase-realtime" | "local-tabs";
  sendPose: (pose: {
    viewMode: MultiplayerViewMode;
    x: number;
    y: number;
    z: number;
    yaw: number;
    speed: number;
  }) => void;
  sendEmote: (emoteId: string) => boolean;
  sendDestinationVote: (destId: string) => boolean;
  disconnect: () => void;
}

interface SessionCallbacks {
  onPose: (pose: RemotePlayerPose) => void;
  onPeerLeave: (clientId: string) => void;
  onEmote: (ev: SquadEmoteEvent) => void;
  onVote: (ev: SquadVoteEvent) => void;
  onStatusChange?: (status: "connecting" | "connected" | "local-only") => void;
}

/**
 * Conecta o navegador a uma sala multiplayer em tempo real (Esquadrão Cosmos):
 * - Usa Supabase Realtime Broadcast + Presence quando configurado (multi-dispositivo).
 * - Espelha via BroadcastChannel local para testes instantâneos em múltiplas abas.
 * - Segurança M6: SEM chat de texto livre; apenas emotes pré-definidos (rate limit 4/5s),
 *   apelidos sanitizados e votação de destino da tripulação.
 */
export function connectCosmosSquad(
  rawRoomCode: string,
  rawPlayerName: string,
  callbacks: SessionCallbacks
): CosmosSquadSession {
  const roomCode = normalizeSquadCode(rawRoomCode);
  if (roomCode.length < 8) {
    throw new Error(
      "Código de esquadrão inválido: use 8+ caracteres gerados no servidor."
    );
  }
  const clientId = `astro-${Math.random().toString(36).slice(2, 10)}`;
  const cleanName = sanitizeNickname(rawPlayerName);
  const colorHex = pickSquadColor(clientId);
  const emoteLimiter = createRateLimiter(4, 5000);
  const voteLimiter = createRateLimiter(5, 5000);

  let channel: RealtimeChannel | null = null;
  let localBc: BroadcastChannel | null = null;
  let lastPoseSentAt = 0;
  let closed = false;

  // Canal local entre abas (fallback + latência 0ms em testes locais)
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    try {
      localBc = new BroadcastChannel(`cosmos-squad:${roomCode}`);
      localBc.onmessage = (ev) => {
        if (closed || !ev.data) return;
        const payload = ev.data as {
          type?: string;
          pose?: RemotePlayerPose;
          emote?: SquadEmoteEvent;
          vote?: SquadVoteEvent;
          clientId?: string;
        };
        if (payload.type === "pose" && payload.pose) {
          if (payload.pose.clientId !== clientId) {
            callbacks.onPose({
              ...payload.pose,
              name: sanitizeNickname(payload.pose.name),
              updatedAt: Date.now(),
            });
          }
        } else if (payload.type === "emote" && payload.emote) {
          if (payload.emote.senderId !== clientId) {
            const preset = getSquadEmoteById(payload.emote.emoteId);
            if (!preset) return;
            callbacks.onEmote({
              ...payload.emote,
              senderName: sanitizeNickname(payload.emote.senderName),
              symbol: preset.symbol,
              text: preset.shortText,
            });
          }
        } else if (payload.type === "vote" && payload.vote) {
          if (
            payload.vote.clientId !== clientId &&
            isValidCrewDestination(payload.vote.destId)
          ) {
            callbacks.onVote({
              ...payload.vote,
              senderName: sanitizeNickname(payload.vote.senderName),
            });
          }
        } else if (payload.type === "leave" && payload.clientId) {
          if (payload.clientId !== clientId) {
            callbacks.onPeerLeave(payload.clientId);
          }
        }
      };
    } catch {
      localBc = null;
    }
  }

  // Canal global Supabase Realtime (multi-dispositivo real)
  const supabase = getSupabaseBrowserClient();
  let transport: "supabase-realtime" | "local-tabs" = "local-tabs";

  if (supabase) {
    transport = "supabase-realtime";
    callbacks.onStatusChange?.("connecting");
    channel = supabase.channel(`cosmos-room:${roomCode}`, {
      config: {
        private: true,
        broadcast: { self: false, ack: false },
        presence: { key: clientId },
      },
    });

    channel
      .on("broadcast", { event: "pose" }, ({ payload }) => {
        if (closed || !payload) return;
        const pose = payload as RemotePlayerPose;
        if (pose.clientId && pose.clientId !== clientId) {
          callbacks.onPose({
            ...pose,
            name: sanitizeNickname(pose.name),
            updatedAt: Date.now(),
          });
        }
      })
      .on("broadcast", { event: "emote" }, ({ payload }) => {
        if (closed || !payload) return;
        const incoming = payload as SquadEmoteEvent;
        if (incoming.senderId && incoming.senderId !== clientId) {
          const preset = getSquadEmoteById(incoming.emoteId);
          if (!preset) return;
          callbacks.onEmote({
            ...incoming,
            senderName: sanitizeNickname(incoming.senderName),
            symbol: preset.symbol,
            text: preset.shortText,
          });
        }
      })
      .on("broadcast", { event: "vote" }, ({ payload }) => {
        if (closed || !payload) return;
        const incoming = payload as SquadVoteEvent;
        if (
          incoming.clientId &&
          incoming.clientId !== clientId &&
          isValidCrewDestination(incoming.destId)
        ) {
          callbacks.onVote({
            ...incoming,
            senderName: sanitizeNickname(incoming.senderName),
          });
        }
      })
      .on("presence", { event: "leave" }, ({ key }) => {
        if (closed || !key || key === clientId) return;
        callbacks.onPeerLeave(key);
      })
      .subscribe((status) => {
        if (closed) return;
        if (status === "SUBSCRIBED") {
          callbacks.onStatusChange?.("connected");
          void channel?.track({
            clientId,
            name: cleanName,
            colorHex,
            joinedAt: Date.now(),
          });
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          callbacks.onStatusChange?.("local-only");
        }
      });
  } else {
    callbacks.onStatusChange?.("local-only");
  }

  return {
    roomCode,
    clientId,
    playerName: cleanName,
    colorHex,
    transport,
    sendPose(input) {
      if (closed) return;
      const now = performance.now();
      if (now - lastPoseSentAt < 95) return; // Máx ~10 Hz para economizar mensagens
      lastPoseSentAt = now;

      const pose: RemotePlayerPose = {
        clientId,
        name: cleanName,
        colorHex,
        viewMode: input.viewMode,
        x: Math.round(input.x * 100) / 100,
        y: Math.round(input.y * 100) / 100,
        z: Math.round(input.z * 100) / 100,
        yaw: Math.round(input.yaw * 100) / 100,
        speed: Math.round(input.speed * 10) / 10,
        updatedAt: Date.now(),
      };

      localBc?.postMessage({ type: "pose", pose });
      if (channel) {
        void channel.send({
          type: "broadcast",
          event: "pose",
          payload: pose,
        });
      }
    },
    sendEmote(emoteId) {
      if (closed) return false;
      const preset = getSquadEmoteById(emoteId);
      if (!preset) return false;
      if (!emoteLimiter.allow()) return false;

      const emote: SquadEmoteEvent = {
        id: `${clientId}-${Date.now()}`,
        senderId: clientId,
        senderName: cleanName,
        colorHex,
        emoteId: preset.id,
        symbol: preset.symbol,
        text: preset.shortText,
        sentAt: Date.now(),
      };
      callbacks.onEmote(emote);
      localBc?.postMessage({ type: "emote", emote });
      if (channel) {
        void channel.send({
          type: "broadcast",
          event: "emote",
          payload: emote,
        });
      }
      return true;
    },
    sendDestinationVote(destId) {
      if (closed) return false;
      if (!isValidCrewDestination(destId)) return false;
      if (!voteLimiter.allow()) return false;

      const vote: SquadVoteEvent = {
        clientId,
        senderName: cleanName,
        destId,
        votedAt: Date.now(),
      };
      callbacks.onVote(vote);
      localBc?.postMessage({ type: "vote", vote });
      if (channel) {
        void channel.send({
          type: "broadcast",
          event: "vote",
          payload: vote,
        });
      }
      return true;
    },
    disconnect() {
      if (closed) return;
      closed = true;
      try {
        localBc?.postMessage({ type: "leave", clientId });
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
