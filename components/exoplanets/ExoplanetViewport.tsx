"use client";

import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ExoplanetFallbackSvg } from "@/components/exoplanets/ExoplanetFallbackSvg";
import { Skeleton } from "@/components/ui";
import { classifyPlanet } from "@/lib/exoplanets/classify-planet";
import { getClientSolarDeviceProfile } from "@/lib/solar/device";
import type { Exoplanet } from "@/types/nasa";

const ProceduralExoplanetCanvas = dynamic(
  () => import("@/components/exoplanets/ProceduralExoplanetCanvas"),
  {
    ssr: false,
  }
);

const subscribeNoop = () => () => {};
const getServerProfile = () => null;

export function ExoplanetViewport({
  planet,
  compact = false,
}: {
  planet: Exoplanet;
  compact?: boolean;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const wrapperRef = useRef<HTMLDivElement>(null);

  const deviceProfile = useSyncExternalStore(
    subscribeNoop,
    getClientSolarDeviceProfile,
    getServerProfile
  );

  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    function handleVisibility() {
      setTabVisible(!document.hidden);
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => {
    setWebglFailed(true);
    setReady(true);
  }, []);

  const useFallback =
    webglFailed ||
    (deviceProfile !== null && deviceProfile.tier === "fallback");
  const paused = !tabVisible || !inView;
  const classification = useMemo(() => classifyPlanet(planet), [planet]);

  return (
    <div className="flex flex-col gap-2.5">
      <div
        ref={wrapperRef}
        className={
          compact
            ? "relative h-[220px] w-full overflow-hidden bg-cosmos-bg sm:h-[245px]"
            : "relative aspect-[4/3] w-full overflow-hidden rounded-control border border-cosmos-border bg-cosmos-bg sm:aspect-[16/10]"
        }
      >
        {!ready && !useFallback && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Skeleton
              variant="circle"
              className="h-36 w-36"
              label={`Gerando ilustração 3D de ${planet.name}...`}
            />
          </div>
        )}

        {useFallback ? (
          <ExoplanetFallbackSvg
            planet={planet}
            reason={
              webglFailed
                ? "Visualização 2D — WebGL indisponível"
                : "Visualização 2D — modo economia de dados"
            }
          />
        ) : (
          deviceProfile && (
            <div
              className={`h-full w-full transition-opacity duration-300 ${
                ready ? "opacity-100" : "opacity-0"
              }`}
            >
              <ProceduralExoplanetCanvas
                planet={planet}
                reducedMotion={prefersReducedMotion}
                paused={paused}
                deviceProfile={deviceProfile}
                onReady={handleReady}
                onContextError={handleError}
              />
            </div>
          )
        )}

        {/* Legenda técnica no canto superior esquerdo */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-0.5 font-mono text-[11px] text-cosmos-text-subtle">
          <span className="text-cosmos-text-muted">{classification.label}</span>
          <span>
            {planet.radiusEarth.toFixed(2)} R⊕ · {planet.equilibriumTempK} K
          </span>
        </div>

        {/* Rótulo de fidelidade discreto em mono no canto superior direito */}
        <div className="pointer-events-none absolute top-3 right-3 font-mono text-[11px] text-cosmos-text-subtle">
          Ilustração
        </div>

        {/* Regime de rotação no canto inferior esquerdo */}
        <div className="pointer-events-none absolute bottom-3 left-3 font-mono text-[10px] text-cosmos-text-subtle">
          {classification.rotationLabel}
        </div>
      </div>

      {/* Descrição da classe e aviso obrigatório (oculto no modo compacto do Quiz para caber na primeira dobra) */}
      {!compact && (
        <div className="flex flex-col gap-1.5 border-l-2 border-cosmos-border-strong pl-3 text-xs leading-relaxed text-cosmos-text-muted">
          <p>{classification.shortDescription}</p>
          <p className="font-mono text-[11px] text-cosmos-text-subtle">
            Ilustração procedural derivada de raio, temperatura, órbita e
            estrela hospedeira. Nenhuma imagem real deste planeta existe.
          </p>
        </div>
      )}
    </div>
  );
}
