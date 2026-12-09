"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { UniverseObject } from "@/lib/universe";
import { Skeleton } from "@/components/ui/Skeleton";

const MissionModelViewer = dynamic(
  () => import("./MissionModelViewer").then((mod) => mod.MissionModelViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] w-full items-center justify-center border border-cosmos-border bg-[#07090D] sm:h-[420px]">
        <Skeleton className="h-full w-full" />
      </div>
    ),
  }
);

function formatSize(kb: number): string {
  if (kb >= 1024) {
    return `${(kb / 1024).toFixed(2).replace(".", ",")} MB`;
  }
  return `${kb} KB`;
}

export function MissionsExplorer({
  missions,
}: {
  missions: readonly UniverseObject[];
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    missions[0]?.slug ?? ""
  );
  const [loadedModels, setLoadedModels] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    const timer = window.setTimeout(update, 0);
    mq.addEventListener("change", update);
    return () => {
      window.clearTimeout(timer);
      mq.removeEventListener("change", update);
    };
  }, []);

  const activeMission =
    missions.find((m) => m.slug === selectedSlug) ?? missions[0];
  const meta = activeMission?.missionMeta;
  const isModelLoaded = activeMission
    ? Boolean(loadedModels[activeMission.slug])
    : false;

  if (!activeMission || !meta) return null;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Coluna esquerda: índice editorial das missões */}
      <aside
        aria-label="Lista de missões com modelos 3D"
        className="space-y-2 lg:col-span-4"
      >
        <p className="border-b border-cosmos-border pb-2 font-mono text-[11px] uppercase tracking-widest text-cosmos-text-muted">
          Catálogo ({missions.length} modelos GLB ≤ 2 MB)
        </p>

        <div className="divide-y divide-cosmos-border/70 border-b border-cosmos-border">
          {missions.map((mission, idx) => {
            const mMeta = mission.missionMeta;
            const active = mission.slug === activeMission.slug;
            return (
              <button
                key={mission.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => setSelectedSlug(mission.slug)}
                className={`flex w-full items-start justify-between gap-3 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent ${
                  active
                    ? "border-l-2 border-cosmos-accent pl-3 text-cosmos-text"
                    : "pl-0 text-cosmos-text-muted hover:text-cosmos-text"
                }`}
              >
                <div className="space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-cosmos-text-muted">
                    {String(idx + 1).padStart(2, "0")} · {mMeta?.agency}
                  </span>
                  <span className="block text-sm font-medium text-cosmos-text">
                    {mission.namePt}
                  </span>
                  <span className="block text-xs text-cosmos-text-muted">
                    {mission.classificationLabel}
                  </span>
                </div>
                {mMeta ? (
                  <span className="shrink-0 font-mono text-[11px] text-cosmos-text-muted">
                    {formatSize(mMeta.modelSizeKb)}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <p className="pt-2 font-mono text-[11px] leading-relaxed text-cosmos-text-muted">
          Os arquivos GLB só são baixados quando você clica em &ldquo;Abrir
          modelo 3D&rdquo;, preservando banda e desempenho. Todos os modelos são
          do acervo oficial{" "}
          <a
            href="https://science.nasa.gov/3d-resources/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cosmos-text underline decoration-cosmos-border underline-offset-4 hover:text-cosmos-accent"
          >
            NASA Science 3D Resources
          </a>
          .
        </p>
      </aside>

      {/* Coluna direita: visualizador sob demanda + ficha verificada */}
      <section
        aria-labelledby="active-mission-title"
        className="space-y-8 lg:col-span-8"
      >
        <div className="space-y-3 border-b border-cosmos-border pb-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-cosmos-text-muted">
            <span>{meta.agency}</span>
            <span>·</span>
            <span>Lançamento: {meta.launchDate}</span>
            <span>·</span>
            <span className="text-cosmos-accent">{meta.status}</span>
          </div>
          <h2
            id="active-mission-title"
            className="text-2xl font-medium tracking-tight text-cosmos-text sm:text-3xl"
          >
            {activeMission.namePt}
          </h2>
          <p className="text-base leading-relaxed text-cosmos-text-muted">
            {activeMission.summary}
          </p>
          <p className="text-sm text-cosmos-text/90">
            <span className="font-mono text-xs uppercase tracking-wider text-cosmos-text-muted">
              Objetivo:{" "}
            </span>
            {meta.objective}
          </p>
        </div>

        {/* Área do modelo 3D (carregamento estritamente sob demanda) */}
        <div className="space-y-3">
          {isModelLoaded ? (
            <MissionModelViewer
              key={activeMission.slug}
              modelUrl={meta.modelUrl}
              missionName={activeMission.namePt}
              previewImageUrl={meta.previewImageUrl}
              credit={meta.modelCredit}
              reducedMotion={reducedMotion}
            />
          ) : (
            <div className="relative flex h-[360px] w-full flex-col items-center justify-center overflow-hidden border border-cosmos-border bg-[#0A0D13] p-6 text-center sm:h-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={meta.previewImageUrl}
                alt={`Prévia oficial da missão ${activeMission.namePt}`}
                className="max-h-56 w-auto object-contain opacity-90"
              />
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setLoadedModels((prev) => ({
                      ...prev,
                      [activeMission.slug]: true,
                    }))
                  }
                  className="border border-cosmos-accent bg-cosmos-accent px-4 py-2 font-mono text-xs font-medium text-[#07090D] transition-colors hover:bg-cosmos-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
                >
                  Abrir modelo 3D ({formatSize(meta.modelSizeKb)})
                </button>
              </div>
              <p className="mt-2 font-mono text-[11px] text-cosmos-text-muted">
                Carregamento sob demanda · GLB oficial da NASA
              </p>
            </div>
          )}

          {/* Créditos, licença e link oficial do modelo 3D */}
          <div className="flex flex-col gap-1 border-l-2 border-cosmos-border pl-3 font-mono text-[11px] text-cosmos-text-muted">
            <p>
              Crédito do modelo 3D:{" "}
              <span className="text-cosmos-text">{meta.modelCredit}</span>
            </p>
            <p>
              Licença:{" "}
              <span className="text-cosmos-text">{meta.modelLicense}</span>
            </p>
            <p>
              Página oficial:{" "}
              <a
                href={meta.modelPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-accent underline-offset-4 hover:underline"
              >
                {meta.modelPageUrl}
              </a>
            </p>
          </div>
        </div>

        {/* Dados-chave */}
        <div className="grid grid-cols-2 gap-4 border-y border-cosmos-border py-5 sm:grid-cols-4">
          {activeMission.keyData.map((datum) => (
            <div key={datum.key} className="space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-muted">
                {datum.label}
              </p>
              <p className="font-mono text-xs text-cosmos-text">
                {datum.value}
                {datum.unit ? ` ${datum.unit}` : ""}
              </p>
            </div>
          ))}
        </div>

        {/* Fatos verificados com fonte */}
        <div className="space-y-4">
          <h3 className="font-mono text-xs uppercase tracking-widest text-cosmos-text-muted">
            Fatos verificados ({activeMission.facts.length})
          </h3>
          <ol className="divide-y divide-cosmos-border/70 border-t border-cosmos-border">
            {activeMission.facts.map((fact, index) => (
              <li key={fact.id} className="py-4">
                <div className="flex gap-3">
                  <span className="font-mono text-xs text-cosmos-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="space-y-1.5">
                    <p className="text-sm leading-relaxed text-cosmos-text">
                      {fact.text}
                    </p>
                    <p className="font-mono text-[11px] text-cosmos-text-muted">
                      Fonte:{" "}
                      <a
                        href={fact.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-cosmos-border underline-offset-4 hover:text-cosmos-accent"
                      >
                        {fact.source.name}
                      </a>
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Relacionados */}
        {activeMission.relatedIds.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-2 font-mono text-xs">
            <span className="text-cosmos-text-muted">
              Explorar corpos ligados:
            </span>
            {activeMission.relatedIds.map((relId) => (
              <Link
                key={relId}
                href={
                  relId === "via-lactea" || relId === "m51" || relId === "m87"
                    ? `/universo/galaxias/${relId}`
                    : `/universo/${relId}`
                }
                className="border border-cosmos-border px-2.5 py-1 text-cosmos-text transition-colors hover:border-cosmos-accent hover:text-cosmos-accent"
              >
                {relId}
              </Link>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
