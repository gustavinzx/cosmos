"use client";

import { ExternalLink, Minus, Plus, RotateCcw } from "lucide-react";
import { useState, type PointerEvent } from "react";
import { DEEP_ZOOM_IMAGES } from "@/lib/universe/deep-zoom";

export function DeepZoomViewer() {
  const [imageId, setImageId] = useState(DEEP_ZOOM_IMAGES[0].id);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragOrigin, setDragOrigin] = useState<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string>(
    DEEP_ZOOM_IMAGES[0].annotations[0].id
  );

  const image =
    DEEP_ZOOM_IMAGES.find((item) => item.id === imageId) ?? DEEP_ZOOM_IMAGES[0];
  const activeNote =
    image.annotations.find((a) => a.id === activeNoteId) ??
    image.annotations[0];

  function selectImage(nextId: string) {
    const found = DEEP_ZOOM_IMAGES.find((i) => i.id === nextId);
    if (!found) return;
    setImageId(nextId);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveNoteId(found.annotations[0].id);
  }

  function focusAnnotation(annotationId: string, xPct: number, yPct: number) {
    setActiveNoteId(annotationId);
    const nextZoom = Math.max(zoom, 2);
    setZoom(nextZoom);
    setPan({
      x: (50 - xPct) * (nextZoom - 1) * 0.45,
      y: (50 - yPct) * (nextZoom - 1) * 0.45,
    });
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (zoom <= 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragOrigin({
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    });
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragOrigin) return;
    const dx = ((event.clientX - dragOrigin.x) / 6) * (zoom > 1 ? 1 : 0);
    const dy = ((event.clientY - dragOrigin.y) / 6) * (zoom > 1 ? 1 : 0);
    const limit = (zoom - 1) * 32;
    setPan({
      x: Math.min(limit, Math.max(-limit, dragOrigin.panX + dx)),
      y: Math.min(limit, Math.max(-limit, dragOrigin.panY + dy)),
    });
  }

  function handlePointerUp() {
    setDragOrigin(null);
  }

  return (
    <div className="space-y-6">
      {/* Seletor das 5 observações */}
      <div
        role="group"
        aria-label="Escolher imagem Hubble ou James Webb"
        className="flex flex-wrap gap-2"
      >
        {DEEP_ZOOM_IMAGES.map((item) => {
          const active = item.id === image.id;
          const shortScope = item.telescopePt.includes("James Webb")
            ? "JWST"
            : item.telescopePt.includes("Event Horizon")
              ? "EHT"
              : item.telescopePt.includes("Spitzer")
                ? "Hubble + Spitzer"
                : "Hubble";
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectImage(item.id)}
              className={`cosmos-toon-btn px-3 py-1.5 font-mono text-xs font-bold ${
                active
                  ? "bg-cosmos-gold text-cosmos-ink"
                  : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              {item.catalogId} · {shortScope}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
        {/* Viewport interativo com pan & zoom */}
        <section className="cosmos-toon-panel space-y-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                {image.telescopePt} · {image.catalogId}
              </p>
              <h2 className="font-display text-lg font-bold text-cosmos-text sm:text-xl">
                {image.titlePt}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Diminuir zoom"
                disabled={zoom <= 1}
                onClick={() => {
                  const next = Math.max(1, zoom - 0.5);
                  setZoom(next);
                  if (next === 1) setPan({ x: 0, y: 0 });
                }}
                className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-bg text-cosmos-text disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                aria-live="polite"
                className="min-w-[46px] text-center font-mono text-xs font-bold text-cosmos-gold"
              >
                {zoom.toFixed(1)}×
              </span>
              <button
                type="button"
                aria-label="Aumentar zoom"
                disabled={zoom >= 4}
                onClick={() => setZoom((z) => Math.min(4, z + 0.5))}
                className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-bg text-cosmos-text disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Resetar enquadramento"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-bg text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border-2 border-cosmos-ink bg-cosmos-ink touch-none"
          >
            <div
              style={{
                transform: `translate(${pan.x}%, ${pan.y}%) scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className="relative h-full w-full transition-transform duration-200 ease-out"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.imageUrl}
                alt={`${image.titlePt} — ${image.creditPt}`}
                draggable={false}
                className="h-full w-full object-cover select-none"
              />

              {image.annotations.map((ann) => {
                const selected = ann.id === activeNote.id;
                return (
                  <button
                    key={ann.id}
                    type="button"
                    aria-label={`Anotação ${ann.label}: ${ann.titlePt}`}
                    aria-pressed={selected}
                    onClick={(e) => {
                      e.stopPropagation();
                      focusAnnotation(ann.id, ann.xPct, ann.yPct);
                    }}
                    style={{ left: `${ann.xPct}%`, top: `${ann.yPct}%` }}
                    className={`absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-cosmos-ink font-mono text-xs font-extrabold transition-transform hover:scale-110 ${
                      selected
                        ? "bg-cosmos-gold text-cosmos-ink"
                        : "bg-cosmos-surface/90 text-cosmos-cream"
                    }`}
                  >
                    {ann.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-cosmos-text-muted">
            <span>
              Crédito:{" "}
              <strong className="text-cosmos-text">{image.creditPt}</strong> ·{" "}
              {image.licensePt}
            </span>
            <a
              href={image.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-cosmos-cold hover:underline"
            >
              <span>Fonte original</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Painel de anotações "O que estou vendo?" */}
        <aside className="cosmos-toon-panel space-y-4 p-5 sm:p-6">
          <div className="border-b-2 border-cosmos-ink pb-3">
            <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
              Guia de leitura astronômica
            </p>
            <h3 className="mt-0.5 font-display text-xl font-bold text-cosmos-text">
              O que estou vendo?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-cosmos-text-muted">
              {image.summaryPt}
            </p>
          </div>

          <div className="space-y-2.5">
            {image.annotations.map((ann) => {
              const selected = ann.id === activeNote.id;
              return (
                <button
                  key={ann.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => focusAnnotation(ann.id, ann.xPct, ann.yPct)}
                  className={`cosmos-toon-btn flex w-full flex-col items-start rounded-xl p-3.5 text-left ${
                    selected
                      ? "bg-cosmos-gold text-cosmos-ink"
                      : "bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
                  }`}
                >
                  <span className="font-mono text-[11px] font-extrabold">
                    [{ann.label}] {ann.titlePt}
                  </span>
                  <span
                    className={`mt-1 text-xs leading-relaxed ${
                      selected ? "text-cosmos-ink/90" : "text-cosmos-text-muted"
                    }`}
                  >
                    {ann.descriptionPt}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
