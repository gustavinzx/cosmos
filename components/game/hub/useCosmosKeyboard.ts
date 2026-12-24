"use client";

import { useEffect, type MutableRefObject } from "react";
import type {
  GameInputState,
  GameViewMode,
} from "@/components/game/CosmosGameScene";
import { cosmosSound } from "@/lib/game/sound-fx";

interface UseCosmosKeyboardArgs {
  inputRef: MutableRefObject<GameInputState>;
  viewMode: GameViewMode;
  guidedTourStep: number | null;
  alienModalOpen: boolean;
  planetChallengeOpen: boolean;
  academyOpen: boolean;
  cultureOpen: boolean;
  simpleModeOpen: boolean;
  settingsOpen: boolean;
  expeditionOpen?: boolean;
  albumOpen?: boolean;
  mapOpen: boolean;
  terminalOpen: boolean;
  externalPanelOpen?: boolean;
  surfaceDetailsOpen: boolean;
  selectedDestinationId: string | null;
  nearbyDestinationId: string | null;
  autopilotTargetId: string | null;
  setAlienModalOpen: (v: boolean) => void;
  setPlanetChallengeOpen: (v: boolean) => void;
  setAcademyOpen: (v: boolean) => void;
  setCultureOpen: (v: boolean) => void;
  setSimpleModeOpen: (v: boolean) => void;
  setSettingsOpen: (v: boolean) => void;
  setExpeditionOpen?: (v: boolean) => void;
  setAlbumOpen?: (v: boolean) => void;
  setMapOpen: (v: boolean) => void;
  setTerminalOpen: (v: boolean) => void;
  setSurfaceDetailsOpen: (v: boolean) => void;
  setSelectedDestinationId: (v: string | null) => void;
  setAutopilotTargetId: (v: string | null) => void;
  setRocketFlightMode: (updater: (prev: boolean) => boolean) => void;
  handleInteract: () => void;
  handleLandOnDestination: (id: string) => void;
  handleTakeOffFromSurface: () => void;
  handleReturnToShip: () => void;
  cycleCameraMode: () => void;
  handleToggleZeroG: () => void;
  toggleSound: () => void;
  toggleControlsHint: () => void;
  onToggleInspector?: () => void;
  onTriggerEmote?: (kind: "wave" | "celebrate") => void;
  onUserMoveHint?: () => void;
  onSelectThrottle?: (tier: number) => void;
}

/**
 * Listener global de teclado da Nave, Superfície e Sistema Solar.
 */
export function useCosmosKeyboard(args: UseCosmosKeyboardArgs) {
  const {
    inputRef,
    viewMode,
    guidedTourStep,
    alienModalOpen,
    planetChallengeOpen,
    academyOpen,
    cultureOpen,
    simpleModeOpen,
    settingsOpen,
    expeditionOpen = false,
    albumOpen,
    mapOpen,
    terminalOpen,
    externalPanelOpen = false,
    surfaceDetailsOpen,
    selectedDestinationId,
    nearbyDestinationId,
    autopilotTargetId,
    setAlienModalOpen,
    setPlanetChallengeOpen,
    setAcademyOpen,
    setCultureOpen,
    setSimpleModeOpen,
    setSettingsOpen,
    setExpeditionOpen,
    setAlbumOpen,
    setMapOpen,
    setTerminalOpen,
    setSurfaceDetailsOpen,
    setSelectedDestinationId,
    setAutopilotTargetId,
    setRocketFlightMode,
    handleInteract,
    handleLandOnDestination,
    handleTakeOffFromSurface,
    handleReturnToShip,
    cycleCameraMode,
    handleToggleZeroG,
    toggleSound,
    toggleControlsHint,
    onToggleInspector,
    onTriggerEmote,
    onUserMoveHint,
    onSelectThrottle,
  } = args;

  const anyModalOpen =
    guidedTourStep !== null ||
    academyOpen ||
    alienModalOpen ||
    planetChallengeOpen ||
    cultureOpen ||
    Boolean(albumOpen) ||
    settingsOpen ||
    terminalOpen ||
    externalPanelOpen ||
    mapOpen ||
    simpleModeOpen;

  useEffect(() => {
    if (!anyModalOpen) return;
    inputRef.current.forward = false;
    inputRef.current.backward = false;
    inputRef.current.left = false;
    inputRef.current.right = false;
    inputRef.current.sprint = false;
    inputRef.current.jump = false;
    inputRef.current.descend = false;
  }, [anyModalOpen, inputRef]);

  useEffect(() => {
    const isTypingTarget = (el: EventTarget | null) =>
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (externalPanelOpen) return;
      const code = e.code;

      if (code === "Escape") {
        if (alienModalOpen) setAlienModalOpen(false);
        else if (planetChallengeOpen) setPlanetChallengeOpen(false);
        else if (academyOpen) setAcademyOpen(false);
        else if (cultureOpen) setCultureOpen(false);
        else if (albumOpen && setAlbumOpen) setAlbumOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (expeditionOpen && setExpeditionOpen) setExpeditionOpen(false);
        else if (simpleModeOpen) setSimpleModeOpen(false);
        else if (mapOpen) setMapOpen(false);
        else if (terminalOpen) setTerminalOpen(false);
        else if (surfaceDetailsOpen) setSurfaceDetailsOpen(false);
        else if (viewMode === "surface") handleTakeOffFromSurface();
        else if (selectedDestinationId) setSelectedDestinationId(null);
        else if (viewMode === "solar") handleReturnToShip();
        return;
      }

      // Atalho do Inspetor de Cena 3D (F8 ou Shift+I)
      if (
        onToggleInspector &&
        (code === "F8" || (e.shiftKey && code === "KeyI"))
      ) {
        e.preventDefault();
        onToggleInspector();
        return;
      }

      // Nenhum atalho de gameplay dispara por trás de modais abertos
      if (anyModalOpen) return;

      if (code === "KeyE") {
        e.preventDefault();
        handleInteract();
        return;
      }
      if (code === "KeyP" && viewMode === "solar") {
        const landTarget = selectedDestinationId ?? nearbyDestinationId;
        if (landTarget) {
          e.preventDefault();
          handleLandOnDestination(landTarget);
        }
        return;
      }
      if (code === "KeyL" && viewMode === "surface") {
        e.preventDefault();
        handleTakeOffFromSurface();
        return;
      }
      if (code === "KeyV" && (viewMode === "hall" || viewMode === "surface")) {
        cycleCameraMode();
        return;
      }
      if (code === "KeyG" && viewMode === "hall") {
        handleToggleZeroG();
        return;
      }
      if (code === "KeyF" && viewMode === "solar" && !selectedDestinationId) {
        setRocketFlightMode((prev) => !prev);
        cosmosSound.playUiClick();
        return;
      }
      if (code === "KeyM") {
        toggleSound();
        return;
      }
      if (code === "KeyH") {
        toggleControlsHint();
        return;
      }
      if (
        onTriggerEmote &&
        (viewMode === "hall" || viewMode === "surface") &&
        (code === "KeyB" || code === "KeyJ")
      ) {
        onTriggerEmote(code === "KeyB" ? "wave" : "celebrate");
        return;
      }
      if (
        viewMode === "solar" &&
        onSelectThrottle &&
        code >= "Digit1" &&
        code <= "Digit5"
      ) {
        const tier = Number(code.replace("Digit", "")) - 1;
        onSelectThrottle(tier);
        return;
      }

      if (
        onUserMoveHint &&
        (code === "KeyW" ||
          code === "KeyS" ||
          code === "KeyA" ||
          code === "KeyD" ||
          code === "ArrowUp" ||
          code === "ArrowDown" ||
          code === "ArrowLeft" ||
          code === "ArrowRight")
      ) {
        onUserMoveHint();
      }

      if (
        autopilotTargetId &&
        (code === "KeyW" ||
          code === "KeyS" ||
          code === "KeyA" ||
          code === "KeyD" ||
          code === "ArrowUp" ||
          code === "ArrowDown" ||
          code === "ArrowLeft" ||
          code === "ArrowRight")
      ) {
        setAutopilotTargetId(null);
      }

      if (code === "KeyW" || code === "ArrowUp")
        inputRef.current.forward = true;
      if (code === "KeyS" || code === "ArrowDown")
        inputRef.current.backward = true;
      if (code === "KeyA" || code === "ArrowLeft") inputRef.current.left = true;
      if (code === "KeyD" || code === "ArrowRight")
        inputRef.current.right = true;
      if (code === "ShiftLeft" || code === "ShiftRight")
        inputRef.current.sprint = true;
      if (code === "Space") {
        e.preventDefault();
        inputRef.current.jump = true;
      }
      if (code === "KeyC" || code === "ControlLeft" || code === "ControlRight")
        inputRef.current.descend = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === "KeyW" || code === "ArrowUp")
        inputRef.current.forward = false;
      if (code === "KeyS" || code === "ArrowDown")
        inputRef.current.backward = false;
      if (code === "KeyA" || code === "ArrowLeft")
        inputRef.current.left = false;
      if (code === "KeyD" || code === "ArrowRight")
        inputRef.current.right = false;
      if (code === "ShiftLeft" || code === "ShiftRight")
        inputRef.current.sprint = false;
      if (code === "Space") inputRef.current.jump = false;
      if (code === "KeyC" || code === "ControlLeft" || code === "ControlRight")
        inputRef.current.descend = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    inputRef,
    viewMode,
    guidedTourStep,
    alienModalOpen,
    planetChallengeOpen,
    academyOpen,
    cultureOpen,
    simpleModeOpen,
    settingsOpen,
    expeditionOpen,
    albumOpen,
    mapOpen,
    terminalOpen,
    externalPanelOpen,
    surfaceDetailsOpen,
    selectedDestinationId,
    nearbyDestinationId,
    autopilotTargetId,
    setAlienModalOpen,
    setPlanetChallengeOpen,
    setAcademyOpen,
    setCultureOpen,
    setSimpleModeOpen,
    setSettingsOpen,
    setExpeditionOpen,
    setAlbumOpen,
    setMapOpen,
    setTerminalOpen,
    setSurfaceDetailsOpen,
    setSelectedDestinationId,
    setAutopilotTargetId,
    setRocketFlightMode,
    handleInteract,
    handleLandOnDestination,
    handleTakeOffFromSurface,
    handleReturnToShip,
    cycleCameraMode,
    handleToggleZeroG,
    toggleSound,
    toggleControlsHint,
    onToggleInspector,
    onTriggerEmote,
    onUserMoveHint,
    onSelectThrottle,
    anyModalOpen,
  ]);
}
