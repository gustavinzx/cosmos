/**
 * Conversão de coordenadas equatoriais celestes (ICRS: RA, Dec) + distância
 * em parsecs (`sy_dist`) para coordenadas cartesianas heliocêntricas (Sol na origem).
 *
 * Convenção astronômica padrão:
 * - `ra` (ascensão reta) em graus [0, 360), convertida para radianos `α`;
 * - `dec` (declinação) em graus [-90, +90], convertida para radianos `δ`;
 * - `d` = distância em parsecs (ou anos-luz usando `1 pc = 3.26156 al`, IAU 2012/2015);
 * - `x = d · cos(δ) · cos(α)` (direção do equinócio vernal, RA = 0°, Dec = 0°);
 * - `y = d · cos(δ) · sin(α)` (direção RA = 90°, Dec = 0°);
 * - `z = d · sin(δ)` (direção do polo norte celeste, Dec = +90°).
 *
 * Mapeamento para a cena Three.js (onde o eixo vertical da câmera é +Y):
 * - `threeX = x`
 * - `threeY = z` (polo norte celeste para cima)
 * - `threeZ = -y` (mantém sistema destro com plano equatorial no plano horizontal XZ)
 */

export const PARSEC_TO_LIGHT_YEARS = 3.26156;
const DEG_TO_RAD = Math.PI / 180;

export interface EquatorialPosition {
  raDeg: number;
  decDeg: number;
  distanceParsecs: number;
}

export interface CartesianCoords {
  x: number;
  y: number;
  z: number;
}

export interface StarSpatialPosition {
  distanceLightYears: number;
  /** Coordenadas cartesianas ICRS em anos-luz (x, y no equador celeste; z no polo norte). */
  icrsLy: CartesianCoords;
  /** Coordenadas mapeadas para Three.js (Y para cima, plano equatorial em XZ). */
  sceneLy: CartesianCoords;
}

export function equatorialToCartesian(
  raDeg: number,
  decDeg: number,
  distance: number
): CartesianCoords {
  const raRad = raDeg * DEG_TO_RAD;
  const decRad = decDeg * DEG_TO_RAD;
  const cosDec = Math.cos(decRad);

  return {
    x: distance * cosDec * Math.cos(raRad),
    y: distance * cosDec * Math.sin(raRad),
    z: distance * Math.sin(decRad),
  };
}

export function convertStarPosition(
  pos: EquatorialPosition
): StarSpatialPosition {
  const distanceLightYears = pos.distanceParsecs * PARSEC_TO_LIGHT_YEARS;
  const icrsLy = equatorialToCartesian(
    pos.raDeg,
    pos.decDeg,
    distanceLightYears
  );

  return {
    distanceLightYears,
    icrsLy,
    sceneLy: {
      x: icrsLy.x,
      y: icrsLy.z,
      z: -icrsLy.y,
    },
  };
}
