"use client";

import { Camera, Trash2, X } from "lucide-react";
import { AccessibleDialog } from "@/components/game/hub/AccessibleDialog";

export interface TelescopePhoto {
  id: string;
  label: string;
  capturedAt: string;
  dataUrl: string;
}

export function TelescopeAlbumModal({
  photos,
  onClear,
  onClose,
}: {
  photos: readonly TelescopePhoto[];
  onClear: () => void;
  onClose: () => void;
}) {
  return (
    <AccessibleDialog
      ariaLabelledBy="cosmos-album-title"
      maxWidthClass="max-w-[780px]"
      onClose={onClose}
    >
      <div className="flex items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-3.5">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-cosmos-cold">
            Telescópio de Bordo · {photos.length}/12 registros
          </p>
          <h2
            id="cosmos-album-title"
            className="mt-1 font-display text-2xl font-bold text-cosmos-text"
          >
            Álbum de Viagem Espacial
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {photos.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="cosmos-toon-btn inline-flex min-h-[36px] items-center gap-1 bg-cosmos-surface px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-alert hover:text-cosmos-ink"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Limpar</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar álbum"
            className="cosmos-toon-btn inline-flex min-h-[36px] items-center gap-1 bg-cosmos-elevated px-2.5 py-1 font-mono text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Esc</span>
          </button>
        </div>
      </div>

      {photos.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg/70 p-8 text-center">
          <Camera className="h-8 w-8 text-cosmos-cold" aria-hidden="true" />
          <p className="font-display text-base font-bold text-cosmos-text">
            Nenhuma foto registrada ainda
          </p>
          <p className="max-w-[40ch] text-xs text-cosmos-text-muted">
            No espaço, clique no botão de câmera no canto inferior para
            registrar planetas, sondas NASA e galáxias no seu álbum local.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {photos.map((photo) => (
            <figure
              key={photo.id}
              className="overflow-hidden rounded-xl border-2 border-cosmos-ink bg-cosmos-bg shadow-ink-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.dataUrl}
                alt={`Foto espacial: ${photo.label}`}
                className="aspect-video w-full object-cover"
              />
              <figcaption className="flex items-center justify-between gap-2 px-3 py-2 font-mono text-[10px] text-cosmos-text">
                <strong className="truncate text-cosmos-gold">
                  {photo.label}
                </strong>
                <span className="shrink-0 text-cosmos-text-muted">
                  {photo.capturedAt}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </AccessibleDialog>
  );
}
