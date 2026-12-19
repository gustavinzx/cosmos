export interface RocketThrottleTier {
  index: number;
  label: string;
  shortLabel: string;
  speedMult: number;
  /** Conversão ilustrativa de unidade/s do jogo para km/s exibidos no velocímetro */
  kmPerSecScale: number;
  isSimulated: boolean;
  description: string;
}

export const SPEED_OF_LIGHT_KM_S = 299792.458;

/**
 * Manete discreta de velocidade/escala temporal do foguete (Estágio M3).
 * Substitui qualquer anel/efeito de "boost" arcade por controle técnico claro.
 */
export const ROCKET_THROTTLE_TIERS: readonly RocketThrottleTier[] = [
  {
    index: 0,
    label: "1× Orbital",
    shortLabel: "1×",
    speedMult: 0.7,
    kmPerSecScale: 12,
    isSimulated: false,
    description: "Aproximação precisa para pouso e inspeção planetária",
  },
  {
    index: 1,
    label: "10× Interplanetário",
    shortLabel: "10×",
    speedMult: 1.15,
    kmPerSecScale: 180,
    isSimulated: false,
    description: "Trânsito entre planetas internos e gigantes gasosos",
  },
  {
    index: 2,
    label: "100× Heliopausa",
    shortLabel: "100×",
    speedMult: 1.85,
    kmPerSecScale: 4200,
    isSimulated: false,
    description: "Viagem acelerada até Cinturão de Kuiper e Voyagers",
  },
  {
    index: 3,
    label: "1k× Interestelar",
    shortLabel: "1k×",
    speedMult: 2.7,
    kmPerSecScale: 45000,
    isSimulated: true,
    description: "Velocidade simulada para explorar exoplanetas vizinhos",
  },
  {
    index: 4,
    label: "Warp Intergaláctico",
    shortLabel: "Warp",
    speedMult: 3.9,
    kmPerSecScale: 450000,
    isSimulated: true,
    description:
      "Viagem simulada entre galáxias — apenas para passeio educativo",
  },
];

export function clampThrottleTier(index: number): number {
  if (!Number.isFinite(index)) return 1;
  return Math.max(
    0,
    Math.min(ROCKET_THROTTLE_TIERS.length - 1, Math.round(index))
  );
}

export interface FormattedRocketTelemetry {
  speedKmS: number;
  speedKmSLabel: string;
  lightSpeedPctLabel: string;
  isSimulated: boolean;
  isSuperluminal: boolean;
  targetDistanceLabel: string | null;
}

export function formatRocketTelemetry(
  rawSpeedUnitsPerSec: number,
  tierIndex: number,
  targetDistanceLabel?: string | null
): FormattedRocketTelemetry {
  const tier = ROCKET_THROTTLE_TIERS[clampThrottleTier(tierIndex)];
  const absRaw = Math.max(0, Math.abs(rawSpeedUnitsPerSec));
  const speedKmS = absRaw * (tier.kmPerSecScale / 24);
  const pctC = (speedKmS / SPEED_OF_LIGHT_KM_S) * 100;
  const isSuperluminal = speedKmS > SPEED_OF_LIGHT_KM_S;

  const speedKmSLabel =
    speedKmS >= 1000
      ? `${Math.round(speedKmS).toLocaleString("pt-BR")} km/s`
      : `${speedKmS.toFixed(1).replace(".", ",")} km/s`;

  const lightSpeedPctLabel =
    pctC >= 10
      ? `${pctC.toFixed(0)}% c`
      : pctC >= 0.1
        ? `${pctC.toFixed(1).replace(".", ",")}% c`
        : `${pctC.toFixed(3).replace(".", ",")}% c`;

  return {
    speedKmS,
    speedKmSLabel,
    lightSpeedPctLabel,
    isSimulated: tier.isSimulated || isSuperluminal,
    isSuperluminal,
    targetDistanceLabel: targetDistanceLabel ?? null,
  };
}
