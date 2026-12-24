"use client";

import { Compass, Eye, MapPin, ShieldCheck, Smartphone } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  BRAZIL_SKY_CITIES,
  computeMoonPhase,
  computeVisibleSky,
} from "@/lib/sky/astronomy-math";

export function LiveSkyViewer() {
  const [cityId, setCityId] = useState(BRAZIL_SKY_CITIES[0].id);
  const [coords, setCoords] = useState<{
    lat: number;
    lon: number;
    label: string;
  }>({
    lat: BRAZIL_SKY_CITIES[0].latDeg,
    lon: BRAZIL_SKY_CITIES[0].lonDeg,
    label: BRAZIL_SKY_CITIES[0].namePt,
  });
  const [timestampIso, setTimestampIso] = useState("2026-12-23T23:00:00.000Z");
  const [headingOffsetDeg, setHeadingOffsetDeg] = useState(0);
  const [nightRedMode, setNightRedMode] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setTimestampIso(new Date().toISOString());
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const date = useMemo(() => new Date(timestampIso), [timestampIso]);
  const sky = useMemo(
    () => computeVisibleSky(date, coords.lat, coords.lon),
    [date, coords.lat, coords.lon]
  );
  const aboveHorizon = sky.filter((b) => b.altitudeDeg > 0);
  const moonPhase = useMemo(() => computeMoonPhase(date), [date]);

  function handleCityChange(nextCityId: string) {
    const found = BRAZIL_SKY_CITIES.find((c) => c.id === nextCityId);
    if (!found) return;
    setCityId(found.id);
    setCoords({ lat: found.latDeg, lon: found.lonDeg, label: found.namePt });
    setStatusMessage(null);
  }

  function requestLocalGps() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatusMessage("Geolocalização não disponível neste navegador.");
      return;
    }
    setStatusMessage("Consultando GPS apenas no aparelho...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: `GPS local (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°)`,
        });
        setStatusMessage(
          "Coordenadas aplicadas localmente (zero envio ao servidor)."
        );
      },
      () => {
        setStatusMessage("Permissão negada. Mantendo cidade selecionada.");
      },
      { timeout: 8000 }
    );
  }

  async function requestCompass() {
    if (typeof window === "undefined") return;
    const devOri = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (!devOri) {
      setStatusMessage(
        "Giroscópio indisponível — use os botões de direção ou controle deslizante."
      );
      return;
    }
    try {
      if (typeof devOri.requestPermission === "function") {
        const res = await devOri.requestPermission();
        if (res !== "granted") {
          setStatusMessage(
            "Permissão de sensor recusada. Controle manual mantido."
          );
          return;
        }
      }
      const handler = (event: DeviceOrientationEvent) => {
        if (typeof event.alpha === "number") {
          setHeadingOffsetDeg(Math.round(event.alpha));
        }
      };
      window.addEventListener("deviceorientation", handler, { once: true });
      setStatusMessage(
        "Orientação lida localmente. Ajuste fino disponível abaixo."
      );
    } catch {
      setStatusMessage("Sensor indisponível neste dispositivo.");
    }
  }

  const radius = 135;
  const cx = 175;
  const cy = 175;

  return (
    <div
      className={`space-y-6 rounded-2xl transition-colors ${
        nightRedMode ? "bg-cosmos-ink p-3 sm:p-4" : ""
      }`}
    >
      {/* Aviso de privacidade LGPD */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-4 py-3 text-xs text-cosmos-text">
        <ShieldCheck
          className="h-4 w-4 shrink-0 text-cosmos-success"
          aria-hidden="true"
        />
        <span>
          <strong className="text-cosmos-success">Privacidade local:</strong>{" "}
          todos os cálculos astronômicos rodam 100% no seu aparelho. Nenhuma
          localização ou orientação é enviada ao servidor.
        </span>
      </div>

      {/* Controles */}
      <section className="cosmos-toon-panel space-y-4 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_auto_auto_auto] lg:items-end">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
              Cidade de referência
            </span>
            <select
              value={cityId}
              onChange={(e) => handleCityChange(e.target.value)}
              className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg px-3 py-2 text-sm font-semibold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              {BRAZIL_SKY_CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.namePt}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={requestLocalGps}
            className="cosmos-btn-secondary inline-flex items-center justify-center gap-1.5 text-xs"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Usar GPS local</span>
          </button>

          <button
            type="button"
            onClick={requestCompass}
            className="cosmos-btn-secondary inline-flex items-center justify-center gap-1.5 text-xs"
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sensor / bússola</span>
          </button>

          <button
            type="button"
            aria-pressed={nightRedMode}
            onClick={() => setNightRedMode((prev) => !prev)}
            className={`cosmos-toon-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 font-mono text-xs font-bold ${
              nightRedMode
                ? "bg-cosmos-alert text-cosmos-ink"
                : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-alert hover:text-cosmos-ink"
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Modo noturno vermelho</span>
          </button>
        </div>

        <label className="flex flex-col gap-1">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-cosmos-text-muted">
            <Compass
              className="h-3.5 w-3.5 text-cosmos-gold"
              aria-hidden="true"
            />
            <span>Girar carta celeste: {headingOffsetDeg}°</span>
          </span>
          <input
            type="range"
            min={0}
            max={359}
            value={headingOffsetDeg}
            onChange={(e) => setHeadingOffsetDeg(Number(e.target.value))}
            className="accent-cosmos-gold"
          />
        </label>

        {statusMessage && (
          <p role="status" className="font-mono text-xs text-cosmos-gold">
            {statusMessage}
          </p>
        )}
      </section>

      {/* Carta celeste SVG estereográfica + tabela acessível */}
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.25fr]">
        <section className="cosmos-toon-panel flex flex-col items-center gap-3 p-5">
          <p className="font-mono text-xs font-bold text-cosmos-cold">
            {coords.label} · Lua: {moonPhase.phaseNamePt} (
            {moonPhase.illuminationPct}%)
          </p>
          <svg
            viewBox="0 0 350 350"
            role="img"
            aria-label={`Carta celeste local para ${coords.label}, exibindo ${aboveHorizon.length} astros acima do horizonte.`}
            className="h-auto w-full max-w-[360px]"
          >
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill={COSMOS_COLORS.ink}
              stroke={
                nightRedMode ? COSMOS_COLORS.alert : COSMOS_COLORS.lineStrong
              }
              strokeWidth={3}
            />
            <circle
              cx={cx}
              cy={cy}
              r={radius * 0.66}
              fill="none"
              stroke={nightRedMode ? COSMOS_COLORS.alert : COSMOS_COLORS.line}
              strokeDasharray="3 4"
              strokeWidth={1}
              opacity={0.65}
            />
            <circle
              cx={cx}
              cy={cy}
              r={radius * 0.33}
              fill="none"
              stroke={nightRedMode ? COSMOS_COLORS.alert : COSMOS_COLORS.line}
              strokeDasharray="3 4"
              strokeWidth={1}
              opacity={0.65}
            />

            {/* Pontos cardeais rotacionados */}
            {[
              { label: "N", az: 0 },
              { label: "L", az: 90 },
              { label: "S", az: 180 },
              { label: "O", az: 270 },
            ].map((dir) => {
              const rad = ((dir.az - headingOffsetDeg - 90) * Math.PI) / 180;
              const x = cx + Math.cos(rad) * (radius + 16);
              const y = cy + Math.sin(rad) * (radius + 16);
              return (
                <text
                  key={dir.label}
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fill={
                    nightRedMode ? COSMOS_COLORS.alert : COSMOS_COLORS.sunGold
                  }
                  fontSize={13}
                  fontWeight={800}
                >
                  {dir.label}
                </text>
              );
            })}

            {/* Astros acima do horizonte */}
            {aboveHorizon.map((body) => {
              const dist = ((90 - body.altitudeDeg) / 90) * radius;
              const rad =
                ((body.azimuthDeg - headingOffsetDeg - 90) * Math.PI) / 180;
              const x = cx + Math.cos(rad) * dist;
              const y = cy + Math.sin(rad) * dist;
              const color = nightRedMode
                ? COSMOS_COLORS.alert
                : body.kind === "sol"
                  ? COSMOS_COLORS.sunGold
                  : body.kind === "lua"
                    ? COSMOS_COLORS.cream
                    : body.kind === "planeta"
                      ? COSMOS_COLORS.ignition
                      : COSMOS_COLORS.coldData;
              const r =
                body.kind === "sol" || body.kind === "lua"
                  ? 7
                  : body.kind === "planeta"
                    ? 5.5
                    : 3.5;

              return (
                <g key={body.id}>
                  <circle cx={x} cy={y} r={r} fill={color} />
                  {(body.kind !== "estrela" || body.altitudeDeg > 25) && (
                    <text
                      x={x + r + 3}
                      y={
                        y +
                        (body.kind === "sol"
                          ? -3
                          : body.kind === "planeta"
                            ? 7
                            : 3)
                      }
                      fill={color}
                      fontSize={9}
                      fontWeight={700}
                    >
                      {body.namePt}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </section>

        {/* Tabela acessível */}
        <section className="cosmos-toon-panel overflow-hidden p-5">
          <h2
            className={`font-display text-xl font-bold ${
              nightRedMode ? "text-cosmos-alert" : "text-cosmos-text"
            }`}
          >
            Acima do horizonte agora ({aboveHorizon.length})
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b-2 border-cosmos-ink text-cosmos-text-muted">
                  <th className="py-2 pr-3">Astro</th>
                  <th className="py-2 pr-3">Tipo</th>
                  <th className="py-2 pr-3">Altitude</th>
                  <th className="py-2 pr-3">Azimute</th>
                  <th className="py-2">Mag.</th>
                </tr>
              </thead>
              <tbody>
                {aboveHorizon.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-cosmos-text-muted"
                    >
                      Nenhum astro da lista acima do horizonte neste instante.
                    </td>
                  </tr>
                ) : (
                  aboveHorizon.map((b) => (
                    <tr
                      key={b.id}
                      className="border-b border-cosmos-line/60 last:border-0"
                    >
                      <td
                        className={`py-2 pr-3 font-bold ${
                          nightRedMode
                            ? "text-cosmos-alert"
                            : "text-cosmos-text"
                        }`}
                      >
                        {b.namePt}
                      </td>
                      <td className="py-2 pr-3 text-cosmos-text-muted">
                        {b.kind}
                      </td>
                      <td className="py-2 pr-3 text-cosmos-cold">
                        {b.altitudeDeg.toFixed(1)}°
                      </td>
                      <td className="py-2 pr-3 text-cosmos-gold">
                        {Math.round(b.azimuthDeg)}° {b.cardinalPt}
                      </td>
                      <td className="py-2 text-cosmos-text-muted">
                        {b.magnitude.toFixed(1)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
