export const G0_M_S2 = 9.80665;

export interface RocketEngineSpec {
  id: string;
  namePt: string;
  propellantPt: string;
  ispSec: number;
  thrustKn: number;
  source: {
    name: string;
    url: string;
  };
}

export interface RocketStageInput {
  id: string;
  engineId: string;
  engineCount: number;
  propellantTons: number;
  dryMassTons: number;
}

export interface RocketDesign {
  namePt: string;
  payloadTons: number;
  stages: RocketStageInput[];
}

export interface RocketMissionTarget {
  id: string;
  namePt: string;
  requiredDeltaVMs: number;
  descriptionPt: string;
}

export interface StageSimulationOutput {
  index: number;
  engineNamePt: string;
  engineCount: number;
  initialMassTons: number;
  finalMassTons: number;
  thrustKn: number;
  twr: number;
  deltaVMs: number;
  burnTimeSec: number;
}

export interface TelemetryPoint {
  timeSec: number;
  altitudeKm: number;
  velocityMs: number;
  gForce: number;
  activeStageIndex: number;
}

export interface RocketSimulationResult {
  mission: RocketMissionTarget;
  stages: StageSimulationOutput[];
  totalDeltaVMs: number;
  marginMs: number;
  totalInitialMassTons: number;
  stage1Twr: number;
  canLiftoff: boolean;
  missionAchieved: boolean;
  diagnosisPt: string;
  telemetryPoints: TelemetryPoint[];
}

export const ROCKET_ENGINES: readonly RocketEngineSpec[] = [
  {
    id: "merlin-1d",
    namePt: "Merlin 1D",
    propellantPt: "Querosene RP-1 / LOX",
    ispSec: 311,
    thrustKn: 845,
    source: {
      name: "SpaceX / NASA Reference",
      url: "https://www.nasa.gov/",
    },
  },
  {
    id: "raptor-2",
    namePt: "Raptor 2",
    propellantPt: "Metano líquido / LOX",
    ispSec: 350,
    thrustKn: 2256,
    source: {
      name: "SpaceX / NASA Reference",
      url: "https://www.nasa.gov/",
    },
  },
  {
    id: "rs-25",
    namePt: "RS-25 (SSME)",
    propellantPt: "Hidrogênio líquido / LOX",
    ispSec: 452,
    thrustKn: 2279,
    source: {
      name: "NASA — RS-25 Engine",
      url: "https://www.nasa.gov/missions/artemis/sls/",
    },
  },
  {
    id: "rl10",
    namePt: "RL10",
    propellantPt: "Hidrogênio líquido / LOX (vácuo)",
    ispSec: 465,
    thrustKn: 110,
    source: {
      name: "NASA Glenn — Propulsion",
      url: "https://www.grc.nasa.gov/www/k-12/airplane/rocket.html",
    },
  },
  {
    id: "srb-solido",
    namePt: "Booster Sólido (SRB)",
    propellantPt: "Propelente sólido composto",
    ispSec: 269,
    thrustKn: 3200,
    source: {
      name: "NASA — Solid Rocket Boosters",
      url: "https://www.nasa.gov/missions/artemis/sls/",
    },
  },
  {
    id: "ion-nstar",
    namePt: "Propulsor Iônico (NSTAR)",
    propellantPt: "Xenônio ionizado (didático)",
    ispSec: 3100,
    thrustKn: 0.00009,
    source: {
      name: "NASA JPL — Dawn Ion Propulsion",
      url: "https://science.nasa.gov/mission/dawn/",
    },
  },
];

export const ROCKET_MISSIONS: readonly RocketMissionTarget[] = [
  {
    id: "suborbital",
    namePt: "Voo Suborbital (100 km)",
    requiredDeltaVMs: 1800,
    descriptionPt: "Cruza a linha de Kármán sem completar uma órbita fechada.",
  },
  {
    id: "leo",
    namePt: "Órbita Baixa Terrestre (LEO)",
    requiredDeltaVMs: 9300,
    descriptionPt:
      "Inclui velocidade orbital (~7,8 km/s) + perdas típicas de gravidade e arrasto (~1,5 km/s).",
  },
  {
    id: "gto",
    namePt: "Transferência Geoestacionária (GTO)",
    requiredDeltaVMs: 11800,
    descriptionPt:
      "Órbita elíptica usada para posicionar satélites de comunicação e clima.",
  },
  {
    id: "lua-tli",
    namePt: "Injeção Translunar (TLI)",
    requiredDeltaVMs: 13200,
    descriptionPt:
      "Velocidade necessária para alcançar a trajetória até a Lua (modelo didático).",
  },
  {
    id: "marte-tmi",
    namePt: "Injeção Transmarciana (TMI)",
    requiredDeltaVMs: 13600,
    descriptionPt:
      "Partida em janela de Hohmann rumo à órbita de Marte (modelo didático).",
  },
];

export const ROCKET_PRESETS: readonly {
  id: string;
  label: string;
  missionId: string;
  design: RocketDesign;
}[] = [
  {
    id: "sonda-suborbital",
    label: "Sonda Suborbital",
    missionId: "suborbital",
    design: {
      namePt: "Sonda Suborbital",
      payloadTons: 2,
      stages: [
        {
          id: "s1",
          engineId: "merlin-1d",
          engineCount: 1,
          propellantTons: 24,
          dryMassTons: 14,
        },
      ],
    },
  },
  {
    id: "lancador-leo",
    label: "Lançador Orbital 2 Estágios (LEO)",
    missionId: "leo",
    design: {
      namePt: "Lançador Orbital 2 Estágios",
      payloadTons: 15,
      stages: [
        {
          id: "s1",
          engineId: "merlin-1d",
          engineCount: 9,
          propellantTons: 340,
          dryMassTons: 24,
        },
        {
          id: "s2",
          engineId: "rl10",
          engineCount: 1,
          propellantTons: 40,
          dryMassTons: 5,
        },
      ],
    },
  },
  {
    id: "foguete-lunar",
    label: "Foguete Lunar 3 Estágios",
    missionId: "lua-tli",
    design: {
      namePt: "Foguete Lunar 3 Estágios",
      payloadTons: 12,
      stages: [
        {
          id: "s1",
          engineId: "raptor-2",
          engineCount: 7,
          propellantTons: 650,
          dryMassTons: 45,
        },
        {
          id: "s2",
          engineId: "rs-25",
          engineCount: 1,
          propellantTons: 180,
          dryMassTons: 14,
        },
        {
          id: "s3",
          engineId: "rl10",
          engineCount: 2,
          propellantTons: 55,
          dryMassTons: 6,
        },
      ],
    },
  },
];

export function getEngineById(id: string): RocketEngineSpec {
  return ROCKET_ENGINES.find((e) => e.id === id) ?? ROCKET_ENGINES[0];
}

export function getMissionById(id: string): RocketMissionTarget {
  return ROCKET_MISSIONS.find((m) => m.id === id) ?? ROCKET_MISSIONS[1];
}

/**
 * Equação ideal de foguete de Tsiolkovsky:
 *   Δv = Isp · g0 · ln(m0 / mf)
 * onde estágios superiores contam como carga útil dos estágios inferiores.
 */
export function simulateRocketDesign(
  design: RocketDesign,
  missionId: string
): RocketSimulationResult {
  const mission = getMissionById(missionId);
  const safePayload = Math.max(0.1, design.payloadTons);
  const safeStages = design.stages.slice(0, 3);

  const stageOutputs: StageSimulationOutput[] = [];
  let cumulativeUpperMass = safePayload;

  // Calcula de cima para baixo (estágio superior → 1º estágio)
  for (let i = safeStages.length - 1; i >= 0; i -= 1) {
    const st = safeStages[i];
    const engine = getEngineById(st.engineId);
    const engineCount = Math.max(1, Math.round(st.engineCount));
    const prop = Math.max(0.1, st.propellantTons);
    const dry = Math.max(0.1, st.dryMassTons);

    const finalMassTons = cumulativeUpperMass + dry;
    const initialMassTons = finalMassTons + prop;
    const totalThrustKn = engine.thrustKn * engineCount;
    const weightKn = initialMassTons * G0_M_S2;
    const twr = totalThrustKn / weightKn;
    const deltaVMs =
      engine.ispSec * G0_M_S2 * Math.log(initialMassTons / finalMassTons);
    const massFlowKgS = (totalThrustKn * 1000) / (engine.ispSec * G0_M_S2);
    const burnTimeSec = (prop * 1000) / Math.max(0.0001, massFlowKgS);

    stageOutputs.unshift({
      index: i + 1,
      engineNamePt: engine.namePt,
      engineCount,
      initialMassTons,
      finalMassTons,
      thrustKn: totalThrustKn,
      twr,
      deltaVMs,
      burnTimeSec,
    });

    cumulativeUpperMass = initialMassTons;
  }

  const totalDeltaVMs = stageOutputs.reduce((acc, s) => acc + s.deltaVMs, 0);
  const totalInitialMassTons = stageOutputs[0]?.initialMassTons ?? safePayload;
  const stage1Twr = stageOutputs[0]?.twr ?? 0;
  const canLiftoff = stage1Twr > 1.05;
  const marginMs = totalDeltaVMs - mission.requiredDeltaVMs;
  const missionAchieved = canLiftoff && marginMs >= 0;

  let diagnosisPt: string;
  if (!canLiftoff) {
    diagnosisPt = `Falha na ignição: razão empuxo/peso (TWR) do 1º estágio é ${stage1Twr.toFixed(2)}. É necessário TWR > 1,05 para vencer a gravidade na plataforma (motores iônicos têm alto Isp, mas servem apenas no vácuo).`;
  } else if (!missionAchieved) {
    diagnosisPt = `Decolagem bem-sucedida (TWR ${stage1Twr.toFixed(2)}), mas faltam ${Math.round(Math.abs(marginMs)).toLocaleString("pt-BR")} m/s de Δv para ${mission.namePt}. Tente adicionar propelente, reduzir massa estrutural ou usar um estágio superior mais eficiente.`;
  } else {
    diagnosisPt = `Missão nominal! TWR inicial ${stage1Twr.toFixed(2)} e margem positiva de +${Math.round(marginMs).toLocaleString("pt-BR")} m/s sobre o orçamento didático de ${mission.namePt}.`;
  }

  // Gera pontos simples de telemetria 1D para animação educativa
  const telemetryPoints: TelemetryPoint[] = [];
  if (canLiftoff) {
    let elapsed = 0;
    let velocity = 0;
    let altitudeKm = 0;
    telemetryPoints.push({
      timeSec: 0,
      altitudeKm: 0,
      velocityMs: 0,
      gForce: stage1Twr,
      activeStageIndex: 1,
    });

    for (const st of stageOutputs) {
      const steps = 4;
      const dt = Math.min(st.burnTimeSec, 600) / steps;
      for (let k = 1; k <= steps; k += 1) {
        const frac = k / steps;
        elapsed += dt;
        const stageVelGain = st.deltaVMs * frac * 0.85;
        const currentVel = velocity + stageVelGain;
        const avgG = Math.min(
          12,
          st.twr /
            Math.max(
              0.25,
              1 - frac * (1 - st.finalMassTons / st.initialMassTons)
            )
        );
        altitudeKm += ((currentVel * dt) / 1000) * 0.32;
        telemetryPoints.push({
          timeSec: Math.round(elapsed),
          altitudeKm: Math.round(altitudeKm * 10) / 10,
          velocityMs: Math.round(currentVel),
          gForce: Math.round(avgG * 10) / 10,
          activeStageIndex: st.index,
        });
      }
      velocity += st.deltaVMs * 0.85;
    }
  }

  return {
    mission,
    stages: stageOutputs,
    totalDeltaVMs,
    marginMs,
    totalInitialMassTons,
    stage1Twr,
    canLiftoff,
    missionAchieved,
    diagnosisPt,
    telemetryPoints,
  };
}
