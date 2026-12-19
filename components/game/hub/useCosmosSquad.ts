"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  connectCosmosSquad,
  normalizeSquadCode,
  type CosmosSquadSession,
  type MultiplayerViewMode,
  type RemotePlayerPose,
  type SquadChatMessage,
  type SquadPeerSummary,
} from "@/lib/multiplayer/cosmos-room";

export type SquadStatus = "off" | "connecting" | "connected" | "local-only";

export function useCosmosSquad(showToast: (msg: string) => void) {
  const [squadOpen, setSquadOpen] = useState(false);
  const [squadCodeInput, setSquadCodeInput] = useState("MARS-74");
  const [squadName, setSquadName] = useState("Explorador");
  const [squadStatus, setSquadStatus] = useState<SquadStatus>("off");
  const [squadPeers, setSquadPeers] = useState<SquadPeerSummary[]>([]);
  const [squadChat, setSquadChat] = useState<SquadChatMessage[]>([]);
  const [squadChatInput, setSquadChatInput] = useState("");
  const squadSessionRef = useRef<CosmosSquadSession | null>(null);
  const remotePosesRef = useRef<Record<string, RemotePlayerPose>>({});

  const leaveSquad = useCallback(() => {
    squadSessionRef.current?.disconnect();
    squadSessionRef.current = null;
    remotePosesRef.current = {};
    setSquadPeers([]);
    setSquadStatus("off");
  }, []);

  const joinSquad = useCallback(() => {
    squadSessionRef.current?.disconnect();
    remotePosesRef.current = {};
    setSquadPeers([]);
    setSquadChat([]);
    const code = normalizeSquadCode(squadCodeInput) || "MARS-74";
    setSquadStatus("connecting");
    squadSessionRef.current = connectCosmosSquad(code, squadName, {
      onPose: (pose) => {
        const known = remotePosesRef.current[pose.clientId];
        remotePosesRef.current[pose.clientId] = pose;
        if (!known) {
          setSquadPeers((prev) => [
            ...prev,
            {
              clientId: pose.clientId,
              name: pose.name,
              colorHex: pose.colorHex,
              viewMode: pose.viewMode,
            },
          ]);
        }
      },
      onPeerLeave: (id) => {
        delete remotePosesRef.current[id];
        setSquadPeers((prev) => prev.filter((p) => p.clientId !== id));
      },
      onChat: (msg) => setSquadChat((prev) => [...prev.slice(-24), msg]),
      onStatusChange: (s) => setSquadStatus(s),
    });
    showToast(`Esquadrão ${code} ativo! Mande o código para seus amigos.`);
  }, [squadCodeInput, squadName, showToast]);

  const sendPose = useCallback(
    (pose: {
      viewMode: MultiplayerViewMode;
      x: number;
      y: number;
      z: number;
      yaw: number;
      speed: number;
    }) => {
      squadSessionRef.current?.sendPose(pose);
    },
    []
  );

  const sendChat = useCallback((text: string) => {
    squadSessionRef.current?.sendChat(text);
  }, []);

  useEffect(() => {
    return () => {
      squadSessionRef.current?.disconnect();
    };
  }, []);

  return {
    squadOpen,
    setSquadOpen,
    squadCodeInput,
    setSquadCodeInput,
    squadName,
    setSquadName,
    squadStatus,
    squadPeers,
    squadChat,
    squadChatInput,
    setSquadChatInput,
    remotePosesRef,
    joinSquad,
    leaveSquad,
    sendPose,
    sendChat,
  };
}
