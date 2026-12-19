"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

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

export interface SquadChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  colorHex: string;
  text: string;
  sentAt: number;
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
  sendChat: (text: string) => void;
  disconnect: () => void;
}

interface SessionCallbacks {
  onPose: (pose: RemotePlayerPose) => void;
  onPeerLeave: (clientId: string) => void;
  onChat: (msg: SquadChatMessage) => void;
  onStatusChange?: (status: "connecting" | "connected" | "local-only") => void;
}

/**
 * Conecta o navegador a uma sala multiplayer em tempo real (Esquadrão Cosmos):
 * - Usa Supabase Realtime Broadcast + Presence quando configurado (funciona entre PCs/celulares diferentes!)
 * - Também espelha via BroadcastChannel local para testes instantâneos em múltiplas abas!
 */
export function connectCosmosSquad(
  rawRoomCode: string,
  playerName: string,
  callbacks: SessionCallbacks
): CosmosSquadSession {
  const roomCode = normalizeSquadCode(rawRoomCode) || "MARS-74";
  const clientId = `astro-${Math.random().toString(36).slice(2, 10)}`;
  const cleanName = playerName.trim().slice(0, 18) || "Explorador";
  const colorHex = pickSquadColor(clientId);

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
          chat?: SquadChatMessage;
          clientId?: string;
        };
        if (payload.type === "pose" && payload.pose) {
          if (payload.pose.clientId !== clientId) {
            callbacks.onPose({ ...payload.pose, updatedAt: Date.now() });
          }
        } else if (payload.type === "chat" && payload.chat) {
          if (payload.chat.senderId !== clientId) {
            callbacks.onChat(payload.chat);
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

  // Canal global Supabase Realtime (multi-dispositivo real!)
  const supabase = getSupabaseBrowserClient();
  let transport: "supabase-realtime" | "local-tabs" = "local-tabs";

  if (supabase) {
    transport = "supabase-realtime";
    callbacks.onStatusChange?.("connecting");
    channel = supabase.channel(`cosmos-squad:${roomCode}`, {
      config: {
        broadcast: { self: false, ack: false },
        presence: { key: clientId },
      },
    });

    channel
      .on("broadcast", { event: "pose" }, ({ payload }) => {
        if (closed || !payload) return;
        const pose = payload as RemotePlayerPose;
        if (pose.clientId && pose.clientId !== clientId) {
          callbacks.onPose({ ...pose, updatedAt: Date.now() });
        }
      })
      .on("broadcast", { event: "chat" }, ({ payload }) => {
        if (closed || !payload) return;
        const chat = payload as SquadChatMessage;
        if (chat.senderId && chat.senderId !== clientId) {
          callbacks.onChat(chat);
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
      if (now - lastPoseSentAt < 95) return; // Máx ~10 Hz para manter 144 FPS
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
    sendChat(rawText) {
      if (closed) return;
      const text = rawText.trim().slice(0, 120);
      if (!text) return;
      const chat: SquadChatMessage = {
        id: `${clientId}-${Date.now()}`,
        senderId: clientId,
        senderName: cleanName,
        colorHex,
        text,
        sentAt: Date.now(),
      };
      callbacks.onChat(chat);
      localBc?.postMessage({ type: "chat", chat });
      if (channel) {
        void channel.send({
          type: "broadcast",
          event: "chat",
          payload: chat,
        });
      }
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
