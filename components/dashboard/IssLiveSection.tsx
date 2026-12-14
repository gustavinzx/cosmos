"use client";

import { ArrowRight, RefreshCw, Satellite } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Container } from "@/components/ui";
import type { IssTelemetryData } from "@/lib/space/live-apis";

export interface IssLiveSectionProps {
  initialData: IssTelemetryData | null;
  initialError: string | null;
}

function formatCoord(val: number, posHem: string, negHem: string): string {
  const hem = val >= 0 ? posHem : negHem;
  return `${Math.abs(val).toFixed(2)}° ${hem}`;
}

export function IssLiveSection({
  initialData,
  initialError,
}: IssLiveSectionProps) {
  const [data, setData] = useState<IssTelemetryData | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [refreshing, setRefreshing] = useState(false);

  const pollIss = async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await fetch("/api/iss", { cache: "no-store" });
      if (!res.ok) throw new Error("ISS HTTP error");
      const json = (await res.json()) as {
        ok?: boolean;
        data?: IssTelemetryData;
      };
      if (json.ok && json.data) {
        setData(json.data);
        setError(null);
      }
    } catch {
      if (!data) {
        setError(
          "Telemetria em tempo real da ISS temporariamente indisponível."
        );
      }
    } finally {
      if (manual) setRefreshing(false);
    }
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) {
        void pollIss(false);
      }
    }, 15_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trajetória orbital senoidal aproximada (inclinação 51,6°) passando pela posição atual
  const trackPoints = useMemo(() => {
    if (!data) return "";
    const latRad =
      (Math.max(-51.5, Math.min(51.5, data.latitude)) * Math.PI) / 180;
    const incRad = (51.6 * Math.PI) / 180;
    const sinRatio = Math.max(
      -1,
      Math.min(1, Math.sin(latRad) / Math.sin(incRad))
    );
    const phase0 = Math.asin(sinRatio) - (data.longitude * Math.PI) / 180;

    const pts: string[] = [];
    for (let lon = -180; lon <= 180; lon += 4) {
      const x = ((lon + 180) / 360) * 720;
      const lat =
        (Math.asin(
          Math.sin(incRad) * Math.sin((lon * Math.PI) / 180 + phase0)
        ) *
          180) /
        Math.PI;
      const y = ((90 - lat) / 180) * 360;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [data]);

  const issSvgPos = useMemo(() => {
    if (!data) return { x: 360, y: 180 };
    return {
      x: ((data.longitude + 180) / 360) * 720,
      y: ((90 - data.latitude) / 180) * 360,
    };
  }, [data]);

  return (
    <Container as="section" className="py-8" aria-labelledby="iss-live-heading">
      <div className="cosmos-glass overflow-hidden rounded-panel p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cosmos-cold">
              <span className="h-2 w-2 rounded-full bg-cosmos-cold" />
              <span>TEMPO REAL · NORAD 25544 · ATUALIZA A CADA 15S</span>
            </div>
            <h2
              id="iss-live-heading"
              className="mt-1.5 font-display text-2xl font-bold text-cosmos-text sm:text-3xl"
            >
              Estação Espacial Internacional (ISS) Agora
            </h2>
            <p className="mt-1 text-sm text-cosmos-text-muted">
              Posição orbital instantânea a ~420 km de altitude via{" "}
              <a
                href="https://wheretheiss.at/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-accent underline-offset-4 hover:underline"
              >
                Where the ISS at?
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void pollIss(true)}
              disabled={refreshing}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-cosmos-border bg-cosmos-surface/85 px-4 text-xs font-medium text-cosmos-text transition-colors hover:border-cosmos-accent/60 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Atualizar agora</span>
            </button>
            <Link
              href="/universo/missoes"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-cosmos-accent/45 bg-cosmos-cta/20 px-4 text-xs font-semibold text-cosmos-text transition-colors hover:bg-cosmos-cta/35"
            >
              <span>Ver modelo 3D da ISS</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {error && !data ? (
          <div className="mt-6 rounded-control border border-cosmos-border bg-cosmos-surface/60 p-6 text-sm text-cosmos-text-muted">
            {error}
          </div>
        ) : data ? (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Mapa orbital vetorial 2:1 com grade equiretangular e ground-track 51.6° */}
            <div className="relative overflow-hidden rounded-control border border-cosmos-border bg-cosmos-bg/85 p-3 lg:col-span-7">
              <svg
                viewBox="0 0 720 360"
                role="img"
                aria-label={`Posição orbital atual da ISS: latitude ${data.latitude.toFixed(1)} graus, longitude ${data.longitude.toFixed(1)} graus`}
                className="h-auto w-full"
              >
                {/* Grade de meridianos e paralelos */}
                {[60, 120, 180, 240, 300].map((y) => (
                  <line
                    key={`lat-${y}`}
                    x1={0}
                    y1={y}
                    x2={720}
                    y2={y}
                    stroke="currentColor"
                    className={
                      y === 180
                        ? "text-cosmos-accent/30"
                        : "text-cosmos-border/60"
                    }
                    strokeWidth={y === 180 ? 1.2 : 0.7}
                    strokeDasharray={y === 180 ? undefined : "3 5"}
                  />
                ))}
                {[120, 240, 360, 480, 600].map((x) => (
                  <line
                    key={`lon-${x}`}
                    x1={x}
                    y1={0}
                    x2={x}
                    y2={360}
                    stroke="currentColor"
                    className={
                      x === 360
                        ? "text-cosmos-accent/25"
                        : "text-cosmos-border/60"
                    }
                    strokeWidth={0.7}
                    strokeDasharray="3 5"
                  />
                ))}

                {/* Faixas extremas da inclinação orbital de 51,6° */}
                <line
                  x1={0}
                  y1={((90 - 51.6) / 180) * 360}
                  x2={720}
                  y2={((90 - 51.6) / 180) * 360}
                  stroke="currentColor"
                  className="text-cosmos-cold/25"
                  strokeWidth={0.8}
                />
                <line
                  x1={0}
                  y1={((90 + 51.6) / 180) * 360}
                  x2={720}
                  y2={((90 + 51.6) / 180) * 360}
                  stroke="currentColor"
                  className="text-cosmos-cold/25"
                  strokeWidth={0.8}
                />

                {/* Curva da trajetória orbital */}
                {trackPoints && (
                  <polyline
                    fill="none"
                    stroke="currentColor"
                    className="text-cosmos-accent/70"
                    strokeWidth={2}
                    points={trackPoints}
                  />
                )}

                {/* Footprint de visibilidade no solo + marcador da ISS */}
                <circle
                  cx={issSvgPos.x}
                  cy={issSvgPos.y}
                  r={26}
                  fill="currentColor"
                  className="text-cosmos-cold/15"
                  stroke="currentColor"
                  strokeWidth={1}
                />
                <circle
                  cx={issSvgPos.x}
                  cy={issSvgPos.y}
                  r={6}
                  fill="currentColor"
                  className="text-cosmos-cold"
                />
                <circle
                  cx={issSvgPos.x}
                  cy={issSvgPos.y}
                  r={11}
                  fill="none"
                  stroke="currentColor"
                  className="text-cosmos-text"
                  strokeWidth={1.4}
                />
              </svg>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-cosmos-text-muted">
                <span>Inclinação orbital: 51,6° · ~15,5 órbitas/dia</span>
                <span>
                  Horizonte visível: ~
                  {Math.round(data.footprintKm).toLocaleString("pt-BR")} km
                </span>
              </div>
            </div>

            {/* Cartões de telemetria numérica */}
            <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
              <div className="rounded-control border border-cosmos-border bg-cosmos-surface/75 p-4">
                <p className="font-mono text-[11px] text-cosmos-text-muted">
                  Latitude
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-cosmos-text sm:text-xl">
                  {formatCoord(data.latitude, "N", "S")}
                </p>
              </div>
              <div className="rounded-control border border-cosmos-border bg-cosmos-surface/75 p-4">
                <p className="font-mono text-[11px] text-cosmos-text-muted">
                  Longitude
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-cosmos-text sm:text-xl">
                  {formatCoord(data.longitude, "L", "O")}
                </p>
              </div>
              <div className="rounded-control border border-cosmos-border bg-cosmos-surface/75 p-4">
                <p className="font-mono text-[11px] text-cosmos-text-muted">
                  Altitude Orbital
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-cosmos-cold sm:text-xl">
                  {data.altitudeKm.toFixed(1)} km
                </p>
              </div>
              <div className="rounded-control border border-cosmos-border bg-cosmos-surface/75 p-4">
                <p className="font-mono text-[11px] text-cosmos-text-muted">
                  Velocidade
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-cosmos-accent sm:text-xl">
                  {Math.round(data.velocityKmh).toLocaleString("pt-BR")} km/h
                </p>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-control border border-cosmos-border bg-cosmos-surface/75 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Satellite
                    className="h-4 w-4 text-cosmos-accent"
                    aria-hidden="true"
                  />
                  <span className="text-xs text-cosmos-text-muted">
                    Iluminação orbital atual
                  </span>
                </div>
                <span className="rounded-full border border-cosmos-accent/40 bg-cosmos-cta/20 px-3 py-0.5 font-mono text-xs font-semibold text-cosmos-text">
                  {data.visibility === "daylight"
                    ? "Exposta à luz do Sol"
                    : "Em sombra terrestre (eclipse)"}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </Container>
  );
}
