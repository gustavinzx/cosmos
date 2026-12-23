import { Calendar, MapPin, Rocket } from "lucide-react";
import Image from "next/image";
import { Container } from "@/components/ui";
import { isOptimizedImageUrl } from "@/lib/dashboard/image-hosts";
import type {
  JplCloseApproachData,
  UpcomingLaunchesData,
} from "@/lib/space/live-apis";

export interface UpcomingLaunchesSectionProps {
  launches: UpcomingLaunchesData | null;
  launchesError: string | null;
  jplCad: JplCloseApproachData | null;
}

function formatPtDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(dt);
}

function statusLabelPt(abbrev: string): {
  text: string;
  toneClass: string;
} {
  const key = abbrev.toLowerCase();
  if (key === "go") {
    return {
      text: "Confirmado (GO)",
      toneClass: "border-cosmos-cold/50 bg-cosmos-cold/15 text-cosmos-cold",
    };
  }
  if (key === "success") {
    return {
      text: "Sucesso em órbita",
      toneClass: "border-cosmos-accent/50 bg-cosmos-cta/25 text-cosmos-accent",
    };
  }
  if (key === "tbc" || key === "tbd") {
    return {
      text: "Janela a confirmar",
      toneClass:
        "border-cosmos-warning/50 bg-cosmos-warning/15 text-cosmos-warning",
    };
  }
  return {
    text: abbrev,
    toneClass: "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted",
  };
}

export function UpcomingLaunchesSection({
  launches,
  launchesError,
  jplCad,
}: UpcomingLaunchesSectionProps) {
  return (
    <Container
      as="section"
      className="space-y-8 py-8"
      aria-labelledby="launches-heading"
    >
      {/* Bloco 1: Próximos Lançamentos Espaciais (The Space Devs — Launch Library 2) */}
      <div className="cosmos-glass rounded-panel p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs text-cosmos-accent">
              AGENDA GLOBAL DE FOGUETES · LAUNCH LIBRARY 2
            </p>
            <h2
              id="launches-heading"
              className="mt-1 font-display text-2xl font-bold text-cosmos-text sm:text-3xl"
            >
              Próximos Lançamentos Espaciais
            </h2>
            <p className="mt-1 text-sm text-cosmos-text-muted">
              Missões orbitais programadas por agências e operadores globais —
              fonte:{" "}
              <a
                href="https://thespacedevs.com/llapi"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-accent underline-offset-4 hover:underline"
              >
                The Space Devs (LL2)
              </a>
            </p>
          </div>
        </div>

        {launchesError && (!launches || launches.items.length === 0) ? (
          <div className="mt-6 rounded-control border border-cosmos-border bg-cosmos-surface/60 p-6 text-sm text-cosmos-text-muted">
            {launchesError}
          </div>
        ) : launches && launches.items.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {launches.items.map((item) => {
              const badge = statusLabelPt(item.statusAbbrev);
              return (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-panel border border-cosmos-border bg-cosmos-surface/80 transition-colors hover:border-cosmos-accent/50"
                >
                  <div className="cosmos-image-veil relative aspect-[16/9] w-full overflow-hidden bg-cosmos-bg">
                    {item.imageUrl && isOptimizedImageUrl(item.imageUrl) ? (
                      <Image
                        src={item.imageUrl}
                        alt={`Foguete ${item.rocketName}`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        loading="lazy"
                        quality={65}
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-cosmos-accent/50">
                        <Rocket className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                    <span
                      className={`absolute top-3 left-3 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold backdrop-blur-md ${badge.toneClass}`}
                    >
                      {badge.text}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-mono text-[11px] text-cosmos-accent">
                      {item.rocketName} · {item.providerName}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-cosmos-text">
                      {item.missionName}
                    </h3>

                    {item.missionDescription && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-cosmos-text-muted">
                        {item.missionDescription}
                      </p>
                    )}

                    <div className="mt-auto space-y-1.5 border-t border-cosmos-border/70 pt-3.5 text-xs text-cosmos-text-muted">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-cosmos-text">
                        <Calendar
                          className="h-3.5 w-3.5 shrink-0 text-cosmos-accent"
                          aria-hidden="true"
                        />
                        <span>{formatPtDateTime(item.netIso)} UTC</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-cosmos-text-muted"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {item.padName} — {item.locationName}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Bloco 2: Aproximações Rasantes de Pequenos Corpos — NASA/JPL SBDB Close-Approach (CAD) */}
      {jplCad && jplCad.items.length > 0 && (
        <div className="cosmos-glass rounded-panel p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs text-cosmos-warning">
                NASA/JPL SMALL-BODY DATABASE · CAD API (&lt; 0,05 UA)
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-cosmos-text sm:text-2xl">
                Próximas Aproximações Rasantes (60 dias)
              </h3>
              <p className="mt-1 text-xs text-cosmos-text-muted sm:text-sm">
                Efemérides de alta precisão calculadas pelo Jet Propulsion
                Laboratory (1 DL = 384.400 km, distância Terra–Lua).
              </p>
            </div>
            <a
              href={jplCad.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-cosmos-accent hover:underline"
            >
              Documentação JPL CAD ↗
            </a>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-muted">
                  <th className="pb-2.5 font-medium">OBJETO (JPL)</th>
                  <th className="pb-2.5 font-medium">DATA MÁX. APROX. (UTC)</th>
                  <th className="pb-2.5 font-medium">DIST. LUNAR (DL)</th>
                  <th className="pb-2.5 font-medium">DISTÂNCIA (KM)</th>
                  <th className="pb-2.5 font-medium">VEL. RELATIVA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cosmos-border/50 font-mono">
                {jplCad.items.map((item) => (
                  <tr key={`${item.designation}-${item.closeApproachUtc}`}>
                    <td className="py-3 font-semibold text-cosmos-text">
                      {item.designation}
                    </td>
                    <td className="py-3 text-cosmos-text-muted">
                      {item.closeApproachUtc}
                    </td>
                    <td className="py-3 font-semibold text-cosmos-warning">
                      {item.distanceLunar.toFixed(2)} DL
                    </td>
                    <td className="py-3 text-cosmos-text">
                      {Math.round(item.distanceKm).toLocaleString("pt-BR")} km
                    </td>
                    <td className="py-3 text-cosmos-cold">
                      {item.relativeVelocityKms.toFixed(2)} km/s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Container>
  );
}
