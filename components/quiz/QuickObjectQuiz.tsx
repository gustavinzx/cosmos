"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { GeneratedQuizQuestion } from "@/lib/quiz/generator";

export interface QuickObjectQuizProps {
  objectName: string;
  questions: GeneratedQuizQuestion[];
}

export function QuickObjectQuiz({
  objectName,
  questions,
}: QuickObjectQuizProps) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  if (questions.length === 0) return null;

  const current = questions[index];

  function handleSelect(option: string) {
    if (selected !== null || !current) return;
    setSelected(option);
    if (option === current.correctOption) {
      setCorrectCount((prev) => prev + 1);
    }
  }

  function handleNext() {
    if (index + 1 >= questions.length) {
      setDone(true);
      return;
    }
    setIndex((prev) => prev + 1);
    setSelected(null);
  }

  function handleReset() {
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setDone(false);
    setStarted(true);
  }

  return (
    <aside
      aria-labelledby="quick-quiz-heading"
      className="border-t border-cosmos-border pt-6"
    >
      <p className="font-mono text-[11px] text-cosmos-text-subtle">
        QUIZ RÁPIDO · {questions.length} PERGUNTAS
      </p>
      <h2
        id="quick-quiz-heading"
        className="mt-1.5 text-base font-semibold text-cosmos-text"
      >
        Teste seus conhecimentos sobre {objectName}
      </h2>

      {!started ? (
        <div className="mt-3 flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            Três perguntas geradas diretamente dos fatos verificados desta
            ficha, com explicação e fonte após cada resposta.
          </p>
          <div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setStarted(true)}
            >
              Iniciar quiz rápido ({questions.length} perguntas)
            </Button>
          </div>
        </div>
      ) : done ? (
        <div className="mt-4 flex flex-col gap-3 border-l-2 border-cosmos-accent py-1 pl-3.5">
          <p className="font-mono text-xs text-cosmos-accent">
            RESULTADO: {correctCount} DE {questions.length} ACERTOS
          </p>
          <p className="text-sm text-cosmos-text-muted">
            {correctCount === questions.length
              ? `Você acertou todas as perguntas sobre ${objectName}.`
              : "Revise os fatos acima ou jogue o modo completo em /quiz."}
          </p>
          <div>
            <Button variant="secondary" size="sm" onClick={handleReset}>
              Refazer quiz rápido
            </Button>
          </div>
        </div>
      ) : current ? (
        <div className="mt-4 flex flex-col gap-3">
          <p className="font-mono text-[11px] text-cosmos-text-subtle">
            PERGUNTA {index + 1} DE {questions.length}
          </p>
          <p className="text-sm leading-relaxed text-cosmos-text">
            {current.prompt}
          </p>

          <div className="flex flex-col gap-2">
            {current.options.map((opt) => {
              const isSelected = selected === opt;
              const isCorrect = opt === current.correctOption;
              let style =
                "border-cosmos-border bg-cosmos-surface text-cosmos-text hover:border-cosmos-border-strong";
              if (selected !== null) {
                if (isSelected && isCorrect) {
                  style =
                    "border-cosmos-success bg-cosmos-success/10 text-cosmos-text";
                } else if (isSelected && !isCorrect) {
                  style =
                    "border-cosmos-danger bg-cosmos-danger/10 text-cosmos-text";
                } else if (isCorrect) {
                  style =
                    "border-cosmos-success/80 bg-cosmos-surface text-cosmos-text";
                } else {
                  style =
                    "border-cosmos-border/60 bg-cosmos-bg text-cosmos-text-subtle";
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selected !== null}
                  aria-pressed={isSelected}
                  onClick={() => handleSelect(opt)}
                  className={cn(
                    "w-full rounded-control border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
                    style
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div
              aria-live="polite"
              className={cn(
                "flex flex-col gap-2 border-l-2 py-1 pl-3 text-xs",
                selected === current.correctOption
                  ? "border-cosmos-success"
                  : "border-cosmos-danger"
              )}
            >
              <p
                className={
                  selected === current.correctOption
                    ? "font-mono text-cosmos-success"
                    : "font-mono text-cosmos-danger"
                }
              >
                {selected === current.correctOption
                  ? "Correto"
                  : `Incorreto · Resposta: ${current.correctOption}`}
              </p>
              <p className="leading-relaxed text-cosmos-text-muted">
                {current.explanation}
              </p>
              <p className="font-mono text-[10px] text-cosmos-text-subtle">
                Fonte:{" "}
                <a
                  href={current.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                >
                  {current.source.name}
                </a>
              </p>
              <div className="pt-1">
                <Button variant="primary" size="sm" onClick={handleNext}>
                  {index + 1 >= questions.length
                    ? "Ver resultado"
                    : "Próxima →"}
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </aside>
  );
}
