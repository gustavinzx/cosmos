"use client";

import {
  Camera,
  Gauge,
  HelpCircle,
  Keyboard,
  LayoutGrid,
  Ruler,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import { AccessibilityControls } from "@/components/accessibility/AccessibilityControls";
import type { GameViewMode } from "@/components/game/CosmosGameScene";
import { RadioDeck } from "@/components/game/RadioDeck";
import { AccessibleDialog } from "@/components/game/hub/AccessibleDialog";
import type { SquadStatus } from "@/components/game/hub/useCosmosSquad";
import type { PerformanceProfile } from "@/lib/game/performance-profile";
import type { GameCameraMode } from "@/lib/game/world-layout";

interface GameSettingsModalProps {
  viewMode: GameViewMode;
  cameraMode: GameCameraMode;
  zeroG: boolean;
  soundOn: boolean;
  liteMode: boolean;
  autoLiteTriggered: boolean;
  performanceProfile: PerformanceProfile;
  fps: number;
  realScaleMode: boolean;
  squadStatus: SquadStatus;
  squadPeerCount: number;
  controlsHintVisible: boolean;
  alienActive: boolean;
  inspectorEnabled?: boolean;
  onClose: () => void;
  onCycleCamera: () => void;
  onToggleZeroG: () => void;
  onToggleSound: () => void;
  onToggleLite: () => void;
  onToggleRealScale: () => void;
  onOpenSquad: () => void;
  onStartTour: () => void;
  onOpenSimpleMode: () => void;
  onToggleControlsHint: () => void;
  onSummonAlien: () => void;
  onToggleInspector?: () => void;
}

const KEYBOARD_SHORTCUTS: readonly { key: string; label: string }[] = [
  { key: "WASD", label: "Mover ou pilotar" },
  { key: "Shift", label: "Correr ou acelerar" },
  { key: "Espaço", label: "Pular / Jetpack" },
  { key: "C / Ctrl", label: "Descer em Zero-G" },
  { key: "E", label: "Interagir / Ficha" },
  { key: "V", label: "Trocar câmera" },
  { key: "G", label: "Alternar Zero-G" },
  { key: "M", label: "Ligar/mutar som" },
  { key: "H", label: "Mostrar/ocultar dicas" },
  { key: "F8", label: "Inspetor de cena 3D" },
  { key: "B", label: "Astronauta acenar" },
  { key: "J", label: "Astronauta comemorar" },
  { key: "Esc", label: "Fechar ou voltar" },
];

export function GameSettingsModal(p: GameSettingsModalProps) {
  const camLabel =
    p.cameraMode === "third-person"
      ? "3ª Pessoa"
      : p.cameraMode === "first-person"
        ? "1ª Pessoa"
        : "Aérea";
  const isLiteActive = p.liteMode || p.autoLiteTriggered;

  return (
    <AccessibleDialog
      ariaLabelledBy="cosmos-settings-title"
      maxWidthClass="max-w-[580px]"
      onClose={p.onClose}
    >
      <div className="flex items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-3.5">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-cosmos-cold">
            Controles · Desempenho · Atalhos
          </p>
          <h2
            id="cosmos-settings-title"
            className="mt-1 font-display text-2xl font-bold text-cosmos-text"
          >
            Configurações da Nave
          </h2>
        </div>
        <button
          type="button"
          onClick={p.onClose}
          aria-label="Fechar configurações"
          className="cosmos-toon-btn inline-flex min-h-[38px] items-center gap-1.5 bg-cosmos-elevated px-3 py-1.5 font-mono text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Esc</span>
        </button>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {(p.viewMode === "hall" || p.viewMode === "surface") && (
          <button
            type="button"
            onClick={p.onCycleCamera}
            className="cosmos-toon-btn flex min-h-[56px] items-center justify-between gap-3 bg-cosmos-elevated/90 px-3.5 py-2.5 text-left hover:bg-cosmos-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
          >
            <span className="flex items-center gap-2.5">
              <Camera className="h-4 w-4 text-cosmos-cold" aria-hidden="true" />
              <span>
                <span className="block font-display text-sm font-bold text-cosmos-text">
                  Câmera: {camLabel}
                </span>
                <span className="font-mono text-[10px] text-cosmos-text-muted">
                  Toque para alternar [V]
                </span>
              </span>
            </span>
          </button>
        )}

        {p.viewMode === "hall" && (
          <button
            type="button"
            aria-pressed={p.zeroG}
            onClick={p.onToggleZeroG}
            className={`cosmos-toon-btn flex min-h-[56px] items-center justify-between gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
              p.zeroG
                ? "bg-cosmos-cold text-cosmos-ink"
                : "bg-cosmos-elevated/90 text-cosmos-text hover:bg-cosmos-surface"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Wind className="h-4 w-4" aria-hidden="true" />
              <span>
                <span className="block font-display text-sm font-bold">
                  Gravidade Zero
                </span>
                <span className="font-mono text-[10px] opacity-80">
                  {p.zeroG ? "Ativada [G]" : "Desativada [G]"}
                </span>
              </span>
            </span>
          </button>
        )}

        <button
          type="button"
          aria-pressed={p.soundOn}
          onClick={p.onToggleSound}
          className={`cosmos-toon-btn flex min-h-[56px] items-center justify-between gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
            p.soundOn
              ? "bg-cosmos-success text-cosmos-ink"
              : "bg-cosmos-elevated/90 text-cosmos-text hover:bg-cosmos-surface"
          }`}
        >
          <span className="flex items-center gap-2.5">
            {p.soundOn ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              <span className="block font-display text-sm font-bold">
                Áudio & Trilha
              </span>
              <span className="font-mono text-[10px] opacity-80">
                {p.soundOn ? "Som ligado [M]" : "Silenciado [M]"}
              </span>
            </span>
          </span>
        </button>

        <button
          type="button"
          aria-pressed={isLiteActive}
          onClick={p.onToggleLite}
          className={`cosmos-toon-btn flex min-h-[56px] items-center justify-between gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
            isLiteActive
              ? "bg-cosmos-gold text-cosmos-ink"
              : "bg-cosmos-elevated/90 text-cosmos-text hover:bg-cosmos-surface"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Gauge className="h-4 w-4" aria-hidden="true" />
            <span>
              <span className="block font-display text-sm font-bold">
                Modo Leve
              </span>
              <span className="font-mono text-[10px] opacity-80">
                {p.performanceProfile.label} · {p.fps} FPS
              </span>
            </span>
          </span>
        </button>

        {p.viewMode === "solar" && (
          <button
            type="button"
            aria-pressed={p.realScaleMode}
            onClick={p.onToggleRealScale}
            className={`cosmos-toon-btn flex min-h-[56px] items-center justify-between gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
              p.realScaleMode
                ? "bg-cosmos-gold text-cosmos-ink"
                : "bg-cosmos-elevated/90 text-cosmos-text hover:bg-cosmos-surface"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Ruler className="h-4 w-4" aria-hidden="true" />
              <span>
                <span className="block font-display text-sm font-bold">
                  Escala: {p.realScaleMode ? "Real (UA)" : "Didática"}
                </span>
                <span className="font-mono text-[10px] opacity-80">
                  Distâncias orbitais
                </span>
              </span>
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={p.onOpenSquad}
          className={`cosmos-toon-btn flex min-h-[56px] items-center justify-between gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
            p.squadStatus !== "off"
              ? "bg-cosmos-success text-cosmos-ink"
              : "bg-cosmos-elevated/90 text-cosmos-text hover:bg-cosmos-surface"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>
              <span className="block font-display text-sm font-bold">
                Esquadrão
                {p.squadPeerCount > 0 ? ` (${p.squadPeerCount + 1})` : ""}
              </span>
              <span className="font-mono text-[10px] opacity-80">
                {p.squadStatus === "off"
                  ? "Voar com amigos"
                  : "Sala aberta · ver painel"}
              </span>
            </span>
          </span>
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-cosmos-ink pt-4">
        <button
          type="button"
          onClick={p.onStartTour}
          className="cosmos-toon-btn inline-flex min-h-[40px] items-center gap-1.5 bg-cosmos-surface px-3.5 py-2 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span>Reiniciar Tour 3D</span>
        </button>

        <button
          type="button"
          onClick={p.onToggleControlsHint}
          aria-pressed={p.controlsHintVisible}
          className="cosmos-toon-btn inline-flex min-h-[40px] items-center gap-1.5 bg-cosmos-surface px-3.5 py-2 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
        >
          <Keyboard className="h-4 w-4" aria-hidden="true" />
          <span>
            {p.controlsHintVisible ? "Ocultar dicas [H]" : "Mostrar dicas [H]"}
          </span>
        </button>

        <button
          type="button"
          onClick={p.onOpenSimpleMode}
          className="cosmos-toon-btn inline-flex min-h-[40px] items-center gap-1.5 bg-cosmos-surface px-3.5 py-2 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
        >
          <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          <span>Páginas clássicas</span>
        </button>

        {p.alienActive && p.viewMode === "hall" && (
          <button
            type="button"
            onClick={p.onSummonAlien}
            className="cosmos-toon-btn inline-flex min-h-[40px] items-center gap-1.5 bg-cosmos-gold px-3.5 py-2 font-display text-xs font-bold text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cream"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Sinal do Visitante Zorg</span>
          </button>
        )}

        {p.onToggleInspector && (
          <button
            type="button"
            aria-pressed={Boolean(p.inspectorEnabled)}
            onClick={p.onToggleInspector}
            className={`cosmos-toon-btn inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-2 font-display text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
              p.inspectorEnabled
                ? "bg-cosmos-cold text-cosmos-ink"
                : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
            }`}
          >
            <span>
              {p.inspectorEnabled
                ? "Inspetor 3D ativo [F8]"
                : "Inspetor 3D [F8]"}
            </span>
          </button>
        )}
      </div>

      <section
        aria-label="Acessibilidade"
        className="mt-4 border-t-2 border-cosmos-ink pt-3.5"
      >
        <AccessibilityControls compact />
      </section>

      <section
        aria-label="Rádio e volumes independentes"
        className="mt-4 border-t-2 border-cosmos-ink pt-3.5"
      >
        <RadioDeck compact />
      </section>

      <section
        aria-label="Atalhos de teclado"
        className="mt-4 border-t-2 border-cosmos-ink pt-3.5"
      >
        <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-cosmos-text-muted">
          Atalhos de teclado
        </p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-3">
          {KEYBOARD_SHORTCUTS.map((sc) => (
            <div key={sc.key} className="flex items-center gap-2">
              <dt className="shrink-0 rounded border border-cosmos-ink bg-cosmos-cream px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-cosmos-ink">
                {sc.key}
              </dt>
              <dd className="truncate text-[11px] text-cosmos-text-muted">
                {sc.label}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </AccessibleDialog>
  );
}
