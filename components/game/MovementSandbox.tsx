"use client";

import Link from "next/link";
import { ArrowLeft, RotateCcw, Wind } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MovementSandboxScene,
  type SandboxAutoTestCommand,
  type SandboxInputRefState,
  type SandboxTelemetry,
} from "@/components/game/MovementSandboxScene";

const INITIAL_TELEMETRY: SandboxTelemetry = {
  x: 0,
  y: 0,
  z: 0,
  vy: 0,
  isGrounded: true,
  zeroG: false,
  rescuedCount: 0,
  blockedByStep: false,
  surfaceLabel: "Deck Principal",
};

export function MovementSandbox() {
  const [zeroG, setZeroG] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [telemetry, setTelemetry] =
    useState<SandboxTelemetry>(INITIAL_TELEMETRY);
  const [autoCommand, setAutoCommand] = useState<SandboxAutoTestCommand | null>(
    null
  );

  const inputRef = useRef<SandboxInputRefState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
    descend: false,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "KeyW" || e.code === "ArrowUp")
        inputRef.current.forward = true;
      if (e.code === "KeyS" || e.code === "ArrowDown")
        inputRef.current.backward = true;
      if (e.code === "KeyA" || e.code === "ArrowLeft")
        inputRef.current.left = true;
      if (e.code === "KeyD" || e.code === "ArrowRight")
        inputRef.current.right = true;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight")
        inputRef.current.sprint = true;
      if (e.code === "Space") {
        e.preventDefault();
        inputRef.current.jump = true;
      }
      if (
        e.code === "KeyC" ||
        e.code === "ControlLeft" ||
        e.code === "ControlRight"
      ) {
        inputRef.current.descend = true;
      }
      if (e.code === "KeyG") {
        setZeroG((prev) => !prev);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "KeyW" || e.code === "ArrowUp")
        inputRef.current.forward = false;
      if (e.code === "KeyS" || e.code === "ArrowDown")
        inputRef.current.backward = false;
      if (e.code === "KeyA" || e.code === "ArrowLeft")
        inputRef.current.left = false;
      if (e.code === "KeyD" || e.code === "ArrowRight")
        inputRef.current.right = false;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight")
        inputRef.current.sprint = false;
      if (e.code === "Space") inputRef.current.jump = false;
      if (
        e.code === "KeyC" ||
        e.code === "ControlLeft" ||
        e.code === "ControlRight"
      ) {
        inputRef.current.descend = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const triggerTest = useCallback((kind: SandboxAutoTestCommand["kind"]) => {
    setAutoCommand({ kind, nonce: Date.now() });
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-cosmos-canvas text-cosmos-text">
      {webglFailed ? (
        <div className="flex h-full items-center justify-center p-6 text-center">
          <div className="max-w-md rounded-2xl border-2 border-cosmos-ink bg-cosmos-surface p-6">
            <h1 className="font-display text-2xl font-bold">
              Sala de Testes de Movimento
            </h1>
            <p className="mt-2 text-sm text-cosmos-text-muted">
              O WebGL não está disponível neste navegador. A física continua
              coberta pelos testes unitários em{" "}
              <code className="font-mono text-cosmos-cold">
                lib/game/movement-physics.test.ts
              </code>
              .
            </p>
          </div>
        </div>
      ) : (
        <div className="h-full w-full">
          <MovementSandboxScene
            inputRef={inputRef}
            zeroG={zeroG}
            autoCommand={autoCommand}
            onTelemetry={setTelemetry}
            onWebglError={() => setWebglFailed(true)}
          />
        </div>
      )}

      {/* Cabeçalho e controles de regressão (tela cheia sem navbar global) */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-20 flex flex-wrap items-start justify-between gap-3 px-4">
        <div className="pointer-events-auto rounded-2xl border-2 border-cosmos-ink bg-cosmos-canvas/90 px-4 py-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cosmos-cold hover:text-cosmos-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Voltar para a Nave
          </Link>
          <h1 className="mt-1 font-display text-xl font-bold text-cosmos-text">
            Sala de Testes de Movimento
          </h1>
          <p className="text-xs text-cosmos-text-muted">
            WASD mover · Espaço pular/subir · C/Ctrl descer em Zero-G · G Zero-G
          </p>
        </div>

        <aside
          aria-label="Telemetria de física"
          className="pointer-events-auto w-full max-w-[270px] rounded-2xl border-2 border-cosmos-ink bg-cosmos-canvas/90 p-3.5 font-mono text-xs"
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-cosmos-gold">
            Telemetria ao vivo
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
            <dt className="text-cosmos-text-muted">Posição (x, y, z)</dt>
            <dd className="text-right font-bold tabular-nums">
              {telemetry.x.toFixed(1)}, {telemetry.y.toFixed(2)},{" "}
              {telemetry.z.toFixed(1)}
            </dd>
            <dt className="text-cosmos-text-muted">Piso</dt>
            <dd className="truncate text-right font-bold text-cosmos-cold">
              {telemetry.surfaceLabel}
            </dd>
            <dt className="text-cosmos-text-muted">Apoio</dt>
            <dd className="text-right font-bold">
              {telemetry.isGrounded ? "No chão" : "No ar"}
            </dd>
            <dt className="text-cosmos-text-muted">Gravidade</dt>
            <dd className="text-right font-bold">
              {zeroG ? "Zero-G" : "Normal"}
            </dd>
            <dt className="text-cosmos-text-muted">Bloqueio degrau</dt>
            <dd className="text-right font-bold">
              {telemetry.blockedByStep ? "Sim" : "Não"}
            </dd>
            <dt className="text-cosmos-text-muted">Resgates void</dt>
            <dd
              data-testid="sandbox-rescued-count"
              className="text-right font-bold text-cosmos-gold tabular-nums"
            >
              {telemetry.rescuedCount}
            </dd>
          </dl>
        </aside>
      </header>

      {/* Botões rápidos de regressão */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-center gap-2 p-4">
        <button
          type="button"
          onClick={() => triggerTest("ramp")}
          className="cosmos-toon-btn pointer-events-auto bg-cosmos-cold px-3.5 py-2 font-display text-xs font-bold text-cosmos-ink"
        >
          Subir Rampa
        </button>
        <button
          type="button"
          onClick={() => triggerTest("steps")}
          className="cosmos-toon-btn pointer-events-auto bg-cosmos-success px-3.5 py-2 font-display text-xs font-bold text-cosmos-ink"
        >
          Testar Degraus
        </button>
        <button
          type="button"
          aria-pressed={zeroG}
          onClick={() => setZeroG((prev) => !prev)}
          className={`cosmos-toon-btn pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 font-display text-xs font-bold ${
            zeroG
              ? "bg-cosmos-gold text-cosmos-ink"
              : "bg-cosmos-surface text-cosmos-text"
          }`}
        >
          <Wind className="h-3.5 w-3.5" aria-hidden="true" />
          Alternar Zero-G
        </button>
        <button
          type="button"
          onClick={() => triggerTest("void")}
          className="cosmos-toon-btn pointer-events-auto bg-cosmos-surface px-3.5 py-2 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
        >
          Testar Queda / Resgate Anti-Void
        </button>
        <button
          type="button"
          onClick={() => triggerTest("reset")}
          className="cosmos-toon-btn pointer-events-auto inline-flex items-center gap-1.5 bg-cosmos-elevated px-3.5 py-2 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Resetar Posição
        </button>
      </footer>
    </main>
  );
}
