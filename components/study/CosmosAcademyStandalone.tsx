"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_ACADEMY_PROGRESS } from "@/components/game/hub/useCosmosExhibitsAndAcademy";
import { CosmosAcademyHub } from "@/components/study/CosmosAcademyHub";
import {
  applyXpAndStreak,
  type CosmosAcademyProgress,
  type StudyTrackId,
} from "@/lib/study/cosmos-academy";
import {
  isS3MinigameId,
  type S3MinigameId,
} from "@/lib/study/minigame-contract";

const ACADEMY_STORAGE_KEY = "cosmos:academy-v1";

export function CosmosAcademyStandalone() {
  const router = useRouter();
  const [progress, setProgress] = useState<CosmosAcademyProgress>(
    DEFAULT_ACADEMY_PROGRESS
  );
  const [initialTab, setInitialTab] = useState<
    | "diario"
    | "codice"
    | "minijogos"
    | "meuceu"
    | "trilhas"
    | "kahoot"
    | "conquistas"
  >("diario");
  const [initialGameId, setInitialGameId] = useState<S3MinigameId | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get("tab");
        if (
          tabParam === "diario" ||
          tabParam === "codice" ||
          tabParam === "minijogos" ||
          tabParam === "meuceu" ||
          tabParam === "trilhas" ||
          tabParam === "kahoot" ||
          tabParam === "conquistas"
        ) {
          setInitialTab(tabParam);
        }
        const gameParam = params.get("jogo");
        if (gameParam && isS3MinigameId(gameParam)) {
          setInitialGameId(gameParam);
          setInitialTab("minijogos");
        }
      } catch {
        // ignora query inválida
      }
      try {
        const raw = window.localStorage.getItem(ACADEMY_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<CosmosAcademyProgress>;
        if (parsed && typeof parsed.xp === "number") {
          setProgress({
            ...DEFAULT_ACADEMY_PROGRESS,
            ...parsed,
            completedTracks: Array.isArray(parsed.completedTracks)
              ? parsed.completedTracks
              : [],
            conqueredPlanets: Array.isArray(parsed.conqueredPlanets)
              ? parsed.conqueredPlanets
              : [],
            alienMissionsDone: Array.isArray(parsed.alienMissionsDone)
              ? parsed.alienMissionsDone
              : [],
          });
        }
      } catch {
        // ignora storage bloqueado
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleGainXp = useCallback(
    (amount: number, completedTrackId?: StudyTrackId) => {
      setProgress((prev) => {
        const updated = applyXpAndStreak(prev, amount);
        const next: CosmosAcademyProgress = {
          ...updated,
          completedTracks:
            completedTrackId &&
            !updated.completedTracks.includes(completedTrackId)
              ? [...updated.completedTracks, completedTrackId]
              : updated.completedTracks,
        };
        try {
          window.localStorage.setItem(
            ACADEMY_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // ignora storage bloqueado
        }
        return next;
      });
    },
    []
  );

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-6 sm:py-8">
      <CosmosAcademyHub
        progress={progress}
        onGainXp={handleGainXp}
        initialTab={initialTab}
        initialMinigameId={initialGameId}
        onJumpToSpace={() => router.push("/sistema-solar")}
      />
    </div>
  );
}
