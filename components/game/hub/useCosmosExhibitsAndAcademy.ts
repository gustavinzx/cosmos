"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { ActiveDiscoveryState } from "@/components/game/hub/GameBottomHud";
import { discoverEasterEgg } from "@/lib/game/easter-eggs";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  OBSERVATORY_TOYS,
  PLANET_WEIGHT_SAMPLES,
  EARTH_CUTAWAY_LAYERS,
  type GameToyId,
} from "@/lib/game/world-layout";
import type { SolarAlertState } from "@/lib/nave/ship-graph";
import {
  ACADEMY_STORAGE_KEY,
  applyXpAndStreak,
  type CosmosAcademyProgress,
  type StudyTrackId,
} from "@/lib/study/cosmos-academy";

export const DEFAULT_ACADEMY_PROGRESS: CosmosAcademyProgress = {
  xp: 0,
  dailyXp: 0,
  streakDays: 0,
  lastActiveDate: null,
  completedTracks: [],
  conqueredPlanets: [],
  alienMissionsDone: [],
};

export function useCosmosExhibitsAndAcademy({
  showToast,
  solarAlert,
}: {
  showToast: (msg: string) => void;
  solarAlert: SolarAlertState;
}) {
  const [academyProgress, setAcademyProgress] = useState<CosmosAcademyProgress>(
    DEFAULT_ACADEMY_PROGRESS
  );
  const [zeroG, setZeroG] = useState(false);
  const [hydroponicsLit, setHydroponicsLit] = useState(false);
  const [gravityScaleIdx, setGravityScaleIdx] = useState(0);
  const [earthExploded, setEarthExploded] = useState(false);
  const [earthLayerIdx, setEarthLayerIdx] = useState(0);
  const [rocketLaunchNonce, setRocketLaunchNonce] = useState(0);
  const [telescopeScanUntil, setTelescopeScanUntil] = useState(0);
  const [beaconPulseUntil, setBeaconPulseUntil] = useState(0);
  const [meteorShowerUntil, setMeteorShowerUntil] = useState(0);
  const [moonScanUntil, setMoonScanUntil] = useState(0);
  const [goldenRecordUntil, setGoldenRecordUntil] = useState(0);
  const [blackHolePulseUntil, setBlackHolePulseUntil] = useState(0);
  const [jukeboxPulseUntil, setJukeboxPulseUntil] = useState(0);
  const [wowSignalUntil, setWowSignalUntil] = useState(0);
  const [sputnikUntil, setSputnikUntil] = useState(0);
  const [coffeeLoopUntil, setCoffeeLoopUntil] = useState(0);
  const [discoveredToys, setDiscoveredToys] = useState<Set<GameToyId>>(
    () => new Set()
  );
  const discoveredToysRef = useRef<Set<GameToyId>>(new Set());
  const [activeDiscovery, setActiveDiscovery] =
    useState<ActiveDiscoveryState | null>(null);

  const handleToggleZeroG = useCallback(() => {
    setZeroG((prev) => {
      const next = !prev;
      cosmosSound.playZeroGToggle(next);
      if (next) {
        discoverEasterEgg("zero-g-flip");
      }
      showToast(
        next
          ? "Gravidade Zero ATIVADA! Pule alto e veja os objetos flutuarem!"
          : "Gravidade normal restaurada"
      );
      return next;
    });
  }, [showToast]);

  const handleGainAcademyXp = useCallback(
    (
      amount: number,
      completedTrackId?: StudyTrackId,
      conqueredPlanetId?: string,
      alienMissionId?: string
    ) => {
      setAcademyProgress((prev) => {
        const updated = applyXpAndStreak(prev, amount);
        const next: CosmosAcademyProgress = {
          ...updated,
          completedTracks:
            completedTrackId &&
            !updated.completedTracks.includes(completedTrackId)
              ? [...updated.completedTracks, completedTrackId]
              : updated.completedTracks,
          conqueredPlanets:
            conqueredPlanetId &&
            !updated.conqueredPlanets.includes(conqueredPlanetId)
              ? [...updated.conqueredPlanets, conqueredPlanetId]
              : updated.conqueredPlanets,
          alienMissionsDone:
            alienMissionId &&
            !updated.alienMissionsDone.includes(alienMissionId)
              ? [...updated.alienMissionsDone, alienMissionId]
              : updated.alienMissionsDone,
        };
        try {
          window.localStorage.setItem(
            ACADEMY_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // ignora storage bloqueado
        }
        return next;
      });
    },
    []
  );

  const exhibitState = useMemo(
    () => ({
      zeroG,
      hydroponicsLit,
      gravityScaleIdx,
      earthExploded,
      rocketLaunchNonce,
      telescopeScanUntil,
      beaconPulseUntil,
      meteorShowerUntil,
      moonScanUntil,
      goldenRecordUntil,
      blackHolePulseUntil,
      jukeboxPulseUntil,
      wowSignalUntil,
      sputnikUntil,
      coffeeLoopUntil,
    }),
    [
      zeroG,
      hydroponicsLit,
      gravityScaleIdx,
      earthExploded,
      rocketLaunchNonce,
      telescopeScanUntil,
      beaconPulseUntil,
      meteorShowerUntil,
      moonScanUntil,
      goldenRecordUntil,
      blackHolePulseUntil,
      jukeboxPulseUntil,
      wowSignalUntil,
      sputnikUntil,
      coffeeLoopUntil,
    ]
  );

  const handleActivateToy = useCallback(
    (toyId: GameToyId) => {
      const toyMeta = OBSERVATORY_TOYS.find((t) => t.id === toyId);
      const isNewDiscovery = !discoveredToysRef.current.has(toyId);
      if (isNewDiscovery) {
        discoveredToysRef.current.add(toyId);
        setDiscoveredToys(new Set(discoveredToysRef.current));
        handleGainAcademyXp(40);
      }

      let dynamicReading: string | undefined;
      if (toyId === "toy-zerog") {
        handleToggleZeroG();
        dynamicReading = !zeroG
          ? "Status: MICROGRAVIDADE ATIVA (0,16 g)"
          : "Status: GRAVIDADE NORMAL (1,00 g)";
      } else if (toyId === "toy-rocket") {
        setRocketLaunchNonce((n) => n + 1);
        cosmosSound.playRocketLaunch();
        dynamicReading = "Ignição: Velocidade de escape terrestre = 11,2 km/s";
        showToast("Decolagem do Mini-Foguete na Praça Central!");
      } else if (toyId === "toy-gravity-scale") {
        const nextIdx = (gravityScaleIdx + 1) % PLANET_WEIGHT_SAMPLES.length;
        setGravityScaleIdx(nextIdx);
        const sample = PLANET_WEIGHT_SAMPLES[nextIdx];
        cosmosSound.playScannerBeep();
        dynamicReading = `Em ${sample.name}: 70 kg viram ${sample.kg70} (${sample.gravityRatio.toFixed(2)}× g)`;
        showToast(`Balança Planetária: ${sample.name} (${sample.kg70})`);
      } else if (toyId === "toy-hydroponics") {
        setHydroponicsLit((prev) => !prev);
        cosmosSound.playScannerBeep();
        dynamicReading = !hydroponicsLit
          ? "LEDs Veggie ISS LIGADOS (espectro vermelho + azul)"
          : "LEDs Veggie ISS em repouso";
        showToast("Estufa Hidropônica Veggie (ISS) alternada!");
      } else if (toyId === "toy-telescope") {
        setTelescopeScanUntil(performance.now() + 4500);
        cosmosSound.playScannerBeep();
        dynamicReading =
          "Varredura infravermelha ativa · Distância > 13 bi anos-luz";
        showToast("Telescópio de Cúpula mirando o espaço profundo!");
      } else if (toyId === "toy-beacon") {
        setBeaconPulseUntil(performance.now() + 3500);
        cosmosSound.playSolarAlert();
        dynamicReading = `Clima Solar ao vivo: ${solarAlert.label}`;
        showToast(`Sirene Solar testada · ${solarAlert.label}`);
      } else if (toyId === "toy-earth-layers") {
        const nextLayer = (earthLayerIdx + 1) % EARTH_CUTAWAY_LAYERS.length;
        setEarthLayerIdx(nextLayer);
        setEarthExploded((prev) => !prev);
        cosmosSound.playScannerBeep();
        const layer = EARTH_CUTAWAY_LAYERS[nextLayer];
        dynamicReading = `${layer.name} · ${layer.depth} · ${layer.temp}`;
        showToast(`Globo 3D: ${layer.name} (${layer.temp})`);
      } else if (toyId === "toy-meteor") {
        setMeteorShowerUntil(performance.now() + 4200);
        cosmosSound.playRocketLaunch();
        discoverEasterEgg("meteor-shower-wish");
        dynamicReading =
          "Simulação DART · Velocidade típica de impacto: 17–70 km/s";
        showToast("Chuva de Meteoros holográfica ativada!");
      } else if (toyId === "toy-moon-rock") {
        setMoonScanUntil(performance.now() + 4200);
        cosmosSound.playScannerBeep();
        discoverEasterEgg("moon-rock-apollo");
        dynamicReading =
          "Amostra Basalto Lunar · Missões Apollo (382 kg coletados)";
        showToast("Scanner espectroscópico analisando Rocha Lunar Apollo!");
      } else if (toyId === "toy-golden-record") {
        setGoldenRecordUntil(performance.now() + 4500);
        cosmosSound.playGoldenRecordChime();
        discoverEasterEgg("voyager-golden-record");
        dynamicReading =
          "Voyager 1 (1977) · > 24 bilhões de km da Terra · 55 idiomas";
        showToast(
          "Disco de Ouro da Voyager transmitindo mensagem interestelar!"
        );
      } else if (toyId === "toy-blackhole") {
        setBlackHolePulseUntil(performance.now() + 4200);
        cosmosSound.playBlackHolePulse();
        discoverEasterEgg("black-hole-echo");
        dynamicReading =
          "Sagitário A* · 4,3 milhões de massas solares · Jatos ativos!";
        showToast(
          "Pulso gravitacional disparado no Simulador de Buraco Negro!"
        );
      } else if (toyId === "toy-jukebox") {
        setJukeboxPulseUntil(performance.now() + 4200);
        cosmosSound.playSpaceArpeggio();
        discoverEasterEgg("space-jukebox-vinyl");
        dynamicReading =
          "Sonificação espacial · Ondas de plasma convertidas em áudio";
        showToast("Sintetizador de Sons Cósmicos tocando!");
      } else if (toyId === "toy-wow-signal") {
        setWowSignalUntil(performance.now() + 4500);
        cosmosSound.playSpaceArpeggio();
        discoverEasterEgg("signal-6equj5");
        dynamicReading =
          "Sinal 6EQUJ5 · 1420 MHz · Duração: 72 segundos (1977)";
        showToast(
          isNewDiscovery
            ? "Segredo encontrado: Sinal 'Wow!' (+40 XP)"
            : "Sinal 'Wow!' (6EQUJ5) reproduzido"
        );
      } else if (toyId === "toy-sputnik-laika") {
        setSputnikUntil(performance.now() + 4200);
        cosmosSound.playScannerBeep();
        discoverEasterEgg("sputnik-laika-memorial");
        dynamicReading =
          "Sputnik 1 (04/10/1957) · 20,005 MHz · Primeiro satélite artificial";
        showToast(
          isNewDiscovery
            ? "Segredo encontrado: Sputnik & Laika (+40 XP)"
            : "Pulso histórico do Sputnik 1 ativado"
        );
      } else if (toyId === "toy-space-coffee") {
        setCoffeeLoopUntil(performance.now() + 4000);
        cosmosSound.playZeroGToggle(true);
        discoverEasterEgg("iss-espresso-cup");
        dynamicReading =
          "Xícara capilar ISS · Tensão superficial em microgravidade";
        showToast(
          isNewDiscovery
            ? "Segredo encontrado: Café Zero-G da ISS (+40 XP)"
            : "Xícara capilar em microgravidade ativada"
        );
      }

      if (toyMeta) {
        setActiveDiscovery({
          title: toyMeta.label,
          category: toyMeta.categoryTag,
          reading: dynamicReading,
          fact: toyMeta.scienceFact,
          source: toyMeta.sourceLabel,
        });
      }
    },
    [
      handleGainAcademyXp,
      handleToggleZeroG,
      zeroG,
      gravityScaleIdx,
      hydroponicsLit,
      earthLayerIdx,
      showToast,
      solarAlert.label,
    ]
  );

  return {
    academyProgress,
    setAcademyProgress,
    zeroG,
    exhibitState,
    discoveredToys,
    activeDiscovery,
    setActiveDiscovery,
    handleToggleZeroG,
    handleGainAcademyXp,
    handleActivateToy,
  };
}
