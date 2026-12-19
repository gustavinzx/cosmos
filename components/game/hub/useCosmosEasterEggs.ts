"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  discoverEasterEgg,
  EASTER_EGG_FOUND_EVENT,
  ROCKET_CONSOLE_ASCII,
  isKonamiMatch,
  rollRareCometAppearance,
  type DiscoverEasterEggResult,
} from "@/lib/game/easter-eggs";
import { cosmosSound } from "@/lib/game/sound-fx";

declare global {
  interface Window {
    __cosmosSecret?: () => DiscoverEasterEggResult;
  }
}

export function useCosmosEasterEggs(
  showToast: (msg: string) => void,
  onGainXp: (amount: number) => void
) {
  const [rareCometVisible, setRareCometVisible] = useState(false);
  const logoClicksRef = useRef(0);
  const konamiBufferRef = useRef<string[]>([]);
  const consolePrintedRef = useRef(false);

  const triggerEasterEgg = useCallback((id: string) => {
    const res = discoverEasterEgg(id);
    if (res.newlyFound) {
      cosmosSound.playStarCollect();
    } else {
      cosmosSound.playScannerBeep();
    }
    return res;
  }, []);

  const handleLogoClick = useCallback(() => {
    logoClicksRef.current += 1;
    if (logoClicksRef.current >= 10) {
      logoClicksRef.current = 0;
      const res = triggerEasterEgg("logo-10-clicks");
      if (!res.newlyFound) {
        showToast("Protocolo dos 10 cliques recalibrado.");
      }
    }
  }, [showToast, triggerEasterEgg]);

  const collectRareComet = useCallback(() => {
    setRareCometVisible(false);
    triggerEasterEgg("rare-comet-1pct");
  }, [triggerEasterEgg]);

  // Escuta descobertas globais para conceder XP único e notificar o jogador
  useEffect(() => {
    const onFound = (ev: Event) => {
      const detail = (ev as CustomEvent<DiscoverEasterEggResult>).detail;
      if (!detail || !detail.newlyFound || !detail.egg) return;
      onGainXp(detail.egg.xpReward);
      showToast(
        `Easter Egg #${detail.egg.number}: ${detail.egg.title} (+${detail.egg.xpReward} XP · ${detail.totalFound}/20)`
      );
    };
    window.addEventListener(EASTER_EGG_FOUND_EVENT, onFound);
    return () => window.removeEventListener(EASTER_EGG_FOUND_EVENT, onFound);
  }, [onGainXp, showToast]);

  // Foguete ASCII no console + helper window.__cosmosSecret() + sorteio do Cometa Raro (1%)
  useEffect(() => {
    if (!consolePrintedRef.current) {
      consolePrintedRef.current = true;
      console.info(ROCKET_CONSOLE_ASCII);
    }
    window.__cosmosSecret = () => discoverEasterEgg("console-rocket-ascii");

    const raf = window.requestAnimationFrame(() => {
      if (rollRareCometAppearance()) {
        setRareCometVisible(true);
      }
    });

    return () => {
      window.cancelAnimationFrame(raf);
      delete window.__cosmosSecret;
    };
  }, []);

  // Sequência Konami (↑↑↓↓←→←→BA) fora de campos de texto
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const key = e.key.toLowerCase();
      konamiBufferRef.current = [...konamiBufferRef.current.slice(-9), key];
      if (isKonamiMatch(konamiBufferRef.current)) {
        konamiBufferRef.current = [];
        triggerEasterEgg("konami-code");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerEasterEgg]);

  return {
    rareCometVisible,
    collectRareComet,
    handleLogoClick,
    triggerEasterEgg,
  };
}
