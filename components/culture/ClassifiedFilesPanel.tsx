"use client";

import { CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  ALL_CLASSIFIED_CLASSES,
  CLASSIFIED_CLASS_META,
  CLASSIFIED_FILES,
  type ClassifiedVerdictClass,
} from "@/lib/culture/classified-files";
import { cosmosSound } from "@/lib/game/sound-fx";

const STORAGE_KEY = "cosmos:detective-files-v1";
const POINTS_PER_HIT = 25;

function getDetectiveRank(points: number): string {
  if (points >= 600) return "Arquivista-Chefe";
  if (points >= 350) return "Detetive Cósmico";
  if (points >= 150) return "Analista Espacial";
  return "Cadete";
}

function getToneClass(
  tone: (typeof CLASSIFIED_CLASS_META)[ClassifiedVerdictClass]["tone"]
): string {
  switch (tone) {
    case "success":
      return "bg-cosmos-success text-cosmos-ink";
    case "alert":
      return "bg-cosmos-alert text-cosmos-ink";
    case "action":
      return "bg-cosmos-ignition text-cosmos-ink";
    case "reward":
      return "bg-cosmos-gold text-cosmos-ink";
    default:
      return "bg-cosmos-cold text-cosmos-ink";
  }
}

export function ClassifiedFilesPanel({
  onProgressChange,
}: {
  onProgressChange?: (solvedCount: number) => void;
}) {
  const [guesses, setGuesses] = useState<
    Record<string, ClassifiedVerdictClass>
  >({});
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "resolved"
  >("all");
  const [classFilter, setClassFilter] = useState<
    ClassifiedVerdictClass | "all"
  >("all");

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Record<
            string,
            ClassifiedVerdictClass
          >;
          if (parsed && typeof parsed === "object") {
            setGuesses(parsed);
            onProgressChange?.(Object.keys(parsed).length);
          }
        }
      } catch {
        // ignora storage bloqueado
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [onProgressChange]);

  const { solvedCount, hits, points } = useMemo(() => {
    let solved = 0;
    let right = 0;
    for (const file of CLASSIFIED_FILES) {
      const g = guesses[file.id];
      if (g) {
        solved += 1;
        if (g === file.verdictClass) right += 1;
      }
    }
    return { solvedCount: solved, hits: right, points: right * POINTS_PER_HIT };
  }, [guesses]);

  const visibleFiles = useMemo(() => {
    return CLASSIFIED_FILES.filter((file) => {
      const isResolved = Boolean(guesses[file.id]);
      if (statusFilter === "pending" && isResolved) return false;
      if (statusFilter === "resolved" && !isResolved) return false;
      if (
        classFilter !== "all" &&
        (!isResolved || file.verdictClass !== classFilter)
      )
        return false;
      return true;
    });
  }, [guesses, statusFilter, classFilter]);

  const handleGuess = (
    fileId: string,
    choice: ClassifiedVerdictClass,
    correct: ClassifiedVerdictClass
  ) => {
    setGuesses((prev) => {
      if (prev[fileId]) return prev;
      const next = { ...prev, [fileId]: choice };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignora cota cheia
      }
      onProgressChange?.(Object.keys(next).length);
      return next;
    });
    if (choice === correct) {
      cosmosSound.playStarCollect();
    } else {
      cosmosSound.playSolarAlert();
    }
  };

  return (
    <section
      aria-label="Arquivos Classificados — 30 dossiês científicos"
      className="mt-6 space-y-4"
    >
      {/* Barra de Pontos de Detetive */}
      <div className="cosmos-toon-panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="cosmos-chip-reward">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{points} pts de Detetive</span>
          </span>
          <span className="cosmos-chip-info">
            Patente: {getDetectiveRank(points)}
          </span>
          <span className="font-mono text-xs font-bold text-cosmos-text-muted">
            {solvedCount}/{CLASSIFIED_FILES.length} analisados · {hits} acertos
          </span>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filtrar dossiês"
        >
          {(
            [
              ["all", "Todos"],
              ["pending", "Pendentes"],
              ["resolved", "Resolvidos"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={statusFilter === id}
              onClick={() => setStatusFilter(id)}
              className={`cosmos-toon-btn px-2.5 py-1 font-mono text-[11px] font-bold ${
                statusFilter === id
                  ? "bg-cosmos-gold text-cosmos-ink"
                  : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Filtro por classe (somente revelados) */}
      <div
        className="flex flex-wrap gap-1.5"
        aria-label="Filtrar dossiês revelados por classe"
      >
        <button
          type="button"
          aria-pressed={classFilter === "all"}
          onClick={() => setClassFilter("all")}
          className={`rounded-tag border border-cosmos-ink px-2 py-0.5 font-mono text-[10px] font-bold ${
            classFilter === "all"
              ? "bg-cosmos-cream text-cosmos-ink"
              : "bg-cosmos-surface text-cosmos-text-muted"
          }`}
        >
          Todas as classes
        </button>
        {ALL_CLASSIFIED_CLASSES.map((cls) => (
          <button
            key={cls}
            type="button"
            aria-pressed={classFilter === cls}
            onClick={() => setClassFilter(cls)}
            className={`rounded-tag border border-cosmos-ink px-2 py-0.5 font-mono text-[10px] font-bold ${
              classFilter === cls
                ? getToneClass(CLASSIFIED_CLASS_META[cls].tone)
                : "bg-cosmos-surface text-cosmos-text-muted"
            }`}
          >
            {CLASSIFIED_CLASS_META[cls].shortLabel}
          </button>
        ))}
      </div>

      <p className="font-mono text-[11px] text-cosmos-text-muted">
        Dê seu palpite antes de revelar a classificação oficial. Cada acerto
        rende +{POINTS_PER_HIT} pontos de Detetive e exibe origem, evidências,
        como verificar e pelo menos 2 fontes independentes.
      </p>

      {visibleFiles.length === 0 ? (
        <div className="cosmos-toon-panel p-6 text-center text-sm text-cosmos-text-muted">
          Nenhum dossiê neste filtro ainda. Resolva mais casos para vê-los por
          classe.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleFiles.map((file) => {
            const guess = guesses[file.id];
            const revealed = Boolean(guess);
            const hit = guess === file.verdictClass;
            const meta = CLASSIFIED_CLASS_META[file.verdictClass];

            return (
              <article
                key={file.id}
                className="cosmos-toon-panel flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="cosmos-chip-info">{file.code}</span>
                    {revealed && (
                      <span
                        className={`rounded-tag border-2 border-cosmos-ink px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase ${getToneClass(
                          meta.tone
                        )}`}
                      >
                        {meta.label}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-bold text-cosmos-text">
                    {file.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-cosmos-text-muted">
                    &ldquo;{file.claim}&rdquo;
                  </p>
                </div>

                {!revealed ? (
                  <div className="mt-4">
                    <p className="mb-2 font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                      Qual é a classificação correta?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {file.choices.map((choice) => (
                        <button
                          key={choice}
                          type="button"
                          onClick={() =>
                            handleGuess(file.id, choice, file.verdictClass)
                          }
                          className="cosmos-toon-btn min-h-[38px] bg-cosmos-elevated px-2.5 py-1.5 text-left font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
                        >
                          {CLASSIFIED_CLASS_META[choice].shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3.5 text-xs">
                    <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase text-cosmos-gold">
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          hit ? "text-cosmos-success" : "text-cosmos-ignition"
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {hit
                          ? `Acertou! +${POINTS_PER_HIT} pts de Detetive`
                          : `Você marcou "${CLASSIFIED_CLASS_META[guess!].shortLabel}" — veredito: ${meta.shortLabel}`}
                      </span>
                    </p>
                    <p className="leading-relaxed text-cosmos-text-muted">
                      <strong className="text-cosmos-text">Origem:</strong>{" "}
                      {file.origin}
                    </p>
                    <p className="leading-relaxed text-cosmos-text-muted">
                      <strong className="text-cosmos-text">Evidências:</strong>{" "}
                      {file.evidence}
                    </p>
                    <p className="leading-relaxed text-cosmos-text-muted">
                      <strong className="text-cosmos-text">
                        Como verificar:
                      </strong>{" "}
                      {file.howToVerify}
                    </p>
                    <div className="border-t border-cosmos-line pt-2">
                      <p className="mb-1 font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                        Fontes independentes ({file.sources.length}):
                      </p>
                      <ul className="space-y-1">
                        {file.sources.map((src) => (
                          <li key={src.url}>
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cosmos-cold hover:underline"
                            >
                              <span>
                                {src.isPrimary ? "[Primária] " : ""}
                                {src.name}
                              </span>
                              <ExternalLink
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
