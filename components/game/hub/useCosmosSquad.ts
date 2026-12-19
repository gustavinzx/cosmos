"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  connectCosmosSquad,
  normalizeSquadCode,
  type CosmosSquadSession,
  type MultiplayerViewMode,
  type RemotePlayerPose,
  type SquadEmoteEvent,
  type SquadPeerSummary,
} from "@/lib/multiplayer/cosmos-room";
import {
  computeCrewVoteWinner,
  sanitizeNickname,
} from "@/lib/multiplayer/moderation";

export type SquadStatus = "off" | "connecting" | "connected" | "local-only";

export function useCosmosSquad(showToast: (msg: string) => void) {
  const [squadOpen, setSquadOpen] = useState(false);
  const [squadCodeInput, setSquadCodeInput] = useState("MARS-74");
  const [squadName, setSquadName] = useState("Astronauta");
  const [squadStatus, setSquadStatus] = useState<SquadStatus>("off");
  const [squadPeers, setSquadPeers] = useState<SquadPeerSummary[]>([]);
  const [squadEmotes, setSquadEmotes] = useState<SquadEmoteEvent[]>([]);
  const [crewVotes, setCrewVotes] = useState<Record<string, string>>({});
  const [myVoteDestId, setMyVoteDestId] = useState<string | null>(null);
  const squadSessionRef = useRef<CosmosSquadSession | null>(null);
  const remotePosesRef = useRef<Record<string, RemotePlayerPose>>({});

  const leaveSquad = useCallback(() => {
    squadSessionRef.current?.disconnect();
    squadSessionRef.current = null;
    remotePosesRef.current = {};
    setSquadPeers([]);
    setCrewVotes({});
    setMyVoteDestId(null);
    setSquadStatus("off");
  }, []);

  const joinSquad = useCallback(() => {
    squadSessionRef.current?.disconnect();
    remotePosesRef.current = {};
    setSquadPeers([]);
    setSquadEmotes([]);
    setCrewVotes({});
    setMyVoteDestId(null);
    const code = normalizeSquadCode(squadCodeInput) || "MARS-74";
    const safeName = sanitizeNickname(squadName);
    setSquadName(safeName);
    setSquadStatus("connecting");
    squadSessionRef.current = connectCosmosSquad(code, safeName, {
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
        setCrewVotes((prev) => {
          if (!(id in prev)) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        });
      },
      onEmote: (ev) => {
        setSquadEmotes((prev) => [...prev.slice(-11), ev]);
      },
      onVote: (vote) => {
        setCrewVotes((prev) => ({
          ...prev,
          [vote.clientId]: vote.destId,
        }));
      },
      onStatusChange: (s) => setSquadStatus(s),
    });
    showToast(
      `Esquadrão ${code} ativo! Compartilhe o código com sua tripulação.`
    );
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

  const sendEmote = useCallback(
    (emoteId: string) => {
      const ok = squadSessionRef.current?.sendEmote(emoteId) ?? false;
      if (!ok && squadSessionRef.current) {
        showToast("Aguarde alguns segundos antes de enviar outro sinal.");
      }
    },
    [showToast]
  );

  const sendDestinationVote = useCallback(
    (destId: string) => {
      const ok = squadSessionRef.current?.sendDestinationVote(destId) ?? false;
      if (ok) {
        setMyVoteDestId(destId);
      } else if (squadSessionRef.current) {
        showToast("Aguarde um instante antes de trocar seu voto.");
      }
    },
    [showToast]
  );

  const crewVoteSummary = useMemo(
    () => computeCrewVoteWinner(crewVotes),
    [crewVotes]
  );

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
    squadEmotes,
    crewVotes,
    crewVoteSummary,
    myVoteDestId,
    remotePosesRef,
    joinSquad,
    leaveSquad,
    sendPose,
    sendEmote,
    sendDestinationVote,
  };
}
