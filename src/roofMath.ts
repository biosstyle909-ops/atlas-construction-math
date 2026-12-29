/**
 * Roofing geometry and material estimation formulas.
 * Live interactive calculators:
 * - https://atlascalchub.com/tools/roof-square-footage-calculator/
 * - https://atlascalchub.com/tools/roof-shingles-calculator/
 * - https://atlascalchub.com/guides/roof-pitch-chart/
 */

export type RoofComplexity = "gable" | "hip" | "complex";

export const ROOF_WASTE_FACTORS: Record<RoofComplexity, number> = {
  gable: 0.1,
  hip: 0.15,
  complex: 0.2,
};

export interface RoofPitchMetrics {
  rise: number;
  run: number;
  degrees: number;
  slopePercent: number;
  secantMultiplier: number;
}

export interface RoofEstimateInput {
  footprintSqFt: number;
  rise: number;
  run?: number;
  complexity?: RoofComplexity;
  customWasteFactor?: number;
  bundlesPerSquare?: number;
}

export interface RoofEstimateResult extends RoofPitchMetrics {
  footprintSqFt: number;
  slopedAreaSqFt: number;
  wasteFactor: number;
  totalAreaSqFt: number;
  roofingSquares: number;
  shingleBundles: number;
}

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number.`);
  }
}

export function calculateRoofPitch(rise: number, run = 12): RoofPitchMetrics {
  if (!Number.isFinite(rise) || rise < 0) {
    throw new RangeError("rise must be a non-negative finite number.");
  }
  assertPositive(run, "run");

  const ratio = rise / run;
  return {
    rise,
    run,
    degrees: (Math.atan(ratio) * 180) / Math.PI,
    slopePercent: ratio * 100,
    secantMultiplier: Math.sqrt(1 + ratio * ratio),
  };
}

export function estimateRoofMaterials(input: RoofEstimateInput): RoofEstimateResult {
  assertPositive(input.footprintSqFt, "footprintSqFt");

  const pitch = calculateRoofPitch(input.rise, input.run ?? 12);
  const wasteFactor =
    input.customWasteFactor ?? ROOF_WASTE_FACTORS[input.complexity ?? "gable"];

  if (!Number.isFinite(wasteFactor) || wasteFactor < 0) {
    throw new RangeError("wasteFactor must be a non-negative finite number.");
  }

  const bundlesPerSquare = input.bundlesPerSquare ?? 3;
  assertPositive(bundlesPerSquare, "bundlesPerSquare");

  const slopedAreaSqFt = input.footprintSqFt * pitch.secantMultiplier;
  const totalAreaSqFt = slopedAreaSqFt * (1 + wasteFactor);
  const roofingSquares = totalAreaSqFt / 100;

  return {
    ...pitch,
    footprintSqFt: input.footprintSqFt,
    slopedAreaSqFt,
    wasteFactor,
    totalAreaSqFt,
    roofingSquares,
    shingleBundles: Math.ceil(roofingSquares * bundlesPerSquare),
  };
}
