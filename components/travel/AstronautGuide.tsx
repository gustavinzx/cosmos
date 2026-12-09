"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AstronautLineArt } from "@/components/travel/TravelLineArt";
import { COSMOS_EASE } from "@/lib/motion";
import type { UniverseFact } from "@/lib/universe/schema";

export interface AstronautGuideProps {
  objectName: string;
  facts: readonly UniverseFact[];
  compact?: boolean;
}

/**
 * Seleciona de forma determinística a "curiosidade do dia" a partir dos fatos verificados
 * da base de conhecimento (estável durante o dia, compatível com pré-renderização estática).
 */
function pickDailyFact(
  objectName: string,
  facts: readonly UniverseFact[],
  dayBucket: number
): UniverseFact | null {
  if (facts.length === 0) return null;
  let hash = 0;
  for (let i = 0; i < objectName.length; i++) {
    hash = (hash * 31 + objectName.charCodeAt(i)) >>> 0;
  }
  return facts[(hash + dayBucket) % facts.length] ?? facts[0];
}

export function AstronautGuide({
  objectName,
  facts,
  compact = false,
}: AstronautGuideProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [dayBucket, setDayBucket] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDayBucket(Math.floor(Date.now() / 86_400_000));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const fact = pickDailyFact(objectName, facts, dayBucket);
  if (!fact) return null;

  return (
    <motion.aside
      aria-label={`Curiosidade do dia sobre ${objectName}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.24, ease: COSMOS_EASE }
      }
      className={
        compact
          ? "flex items-start gap-3 border-t border-cosmos-border pt-4"
          : "flex items-start gap-4 border-t border-cosmos-border pt-6"
      }
    >
      <div className="shrink-0 pt-0.5">
        <AstronautLineArt size={compact ? 36 : 42} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10px] text-cosmos-accent">
          CURIOSIDADE DO DIA · {objectName.toUpperCase()}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted sm:text-sm">
          {fact.text}
        </p>
        <p className="mt-1.5 font-mono text-[10px] text-cosmos-text-subtle">
          Fonte:{" "}
          <a
            href={fact.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
          >
            {fact.source.name}
          </a>
        </p>
      </div>
    </motion.aside>
  );
}
