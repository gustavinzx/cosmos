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

const ACADEMY_STORAGE_KEY = "cosmos:academy-v1";

export function CosmosAcademyStandalone() {
  const router = useRouter();
  const [progress, setProgress] = useState<CosmosAcademyProgress>(
    DEFAULT_ACADEMY_PROGRESS
  );

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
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
        onJumpToSpace={() => router.push("/sistema-solar")}
      />
    </div>
  );
}
