/**
 * Swimming pool volume, salt PPM, and chemical dosing formulas.
 * Live interactive calculators:
 * - https://atlascalchub.com/tools/pool-salt-calculator/
 * - https://atlascalchub.com/tools/pool-chemical-calculator/
 */

export const GALLONS_PER_CU_FT = 7.48052;
export const LITERS_PER_GALLON = 3.785411784;
export const LBS_PER_GALLON_WATER = 8.345;

export type PoolDimensions =
  | { shape: "rectangular"; lengthFt: number; widthFt: number; avgDepthFt: number }
  | { shape: "circular"; diameterFt: number; avgDepthFt: number }
  | { shape: "oval"; lengthFt: number; widthFt: number; avgDepthFt: number }
  | {
      shape: "kidney";
      lengthFt: number;
      widthAFt: number;
      widthBFt: number;
      avgDepthFt: number;
    };

export interface PoolVolumeResult {
  gallons: number;
  liters: number;
}

export interface PoolSaltResult {
  deltaPpm: number;
  saltLbs: number;
  bags40Lb: number;
}

export interface ChemicalDoseInput {
  gallons: number;
  chlorineDeltaPpm?: number;
  chlorineStrengthPercent?: number;
  alkalinityIncreasePpm?: number;
  alkalinityDecreasePpm?: number;
}

export interface ChemicalDoseResult {
  liquidChlorineFlOz: number;
  bakingSodaLbs: number;
  muriaticAcid31PctFlOz: number;
}

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number.`);
  }
}

export function calculatePoolVolume(dims: PoolDimensions): PoolVolumeResult {
  assertPositive(dims.avgDepthFt, "avgDepthFt");
  let areaSqFt: number;

  switch (dims.shape) {
    case "rectangular":
      assertPositive(dims.lengthFt, "lengthFt");
      assertPositive(dims.widthFt, "widthFt");
      areaSqFt = dims.lengthFt * dims.widthFt;
      break;
    case "circular":
      assertPositive(dims.diameterFt, "diameterFt");
      areaSqFt = Math.PI * (dims.diameterFt / 2) ** 2;
      break;
    case "oval":
      assertPositive(dims.lengthFt, "lengthFt");
      assertPositive(dims.widthFt, "widthFt");
      areaSqFt = Math.PI * (dims.lengthFt / 2) * (dims.widthFt / 2);
      break;
    case "kidney":
      assertPositive(dims.lengthFt, "lengthFt");
      assertPositive(dims.widthAFt, "widthAFt");
      assertPositive(dims.widthBFt, "widthBFt");
      areaSqFt = 0.45 * (dims.widthAFt + dims.widthBFt) * dims.lengthFt;
      break;
  }

  const gallons = areaSqFt * dims.avgDepthFt * GALLONS_PER_CU_FT;
  return {
    gallons,
    liters: gallons * LITERS_PER_GALLON,
  };
}

export function calculatePoolSalt(
  gallons: number,
  currentPpm: number,
  targetPpm: number,
): PoolSaltResult {
  assertPositive(gallons, "gallons");
  if (!Number.isFinite(currentPpm) || currentPpm < 0) {
    throw new RangeError("currentPpm must be a non-negative finite number.");
  }
  if (!Number.isFinite(targetPpm) || targetPpm < 0) {
    throw new RangeError("targetPpm must be a non-negative finite number.");
  }

  const deltaPpm = Math.max(0, targetPpm - currentPpm);
  const saltLbs = gallons * LBS_PER_GALLON_WATER * (deltaPpm / 1_000_000);

  return {
    deltaPpm,
    saltLbs,
    bags40Lb: Math.ceil(saltLbs / 40),
  };
}

export function calculateChemicalDoses(input: ChemicalDoseInput): ChemicalDoseResult {
  assertPositive(input.gallons, "gallons");

  const chlorineDeltaPpm = Math.max(0, input.chlorineDeltaPpm ?? 0);
  const strength = input.chlorineStrengthPercent ?? 12.5;
  assertPositive(strength, "chlorineStrengthPercent");

  const alkInc = Math.max(0, input.alkalinityIncreasePpm ?? 0);
  const alkDec = Math.max(0, input.alkalinityDecreasePpm ?? 0);
  const factor10k = input.gallons / 10_000;

  return {
    liquidChlorineFlOz: factor10k * chlorineDeltaPpm * (128 / strength),
    bakingSodaLbs: factor10k * (alkInc / 10) * 1.5,
    muriaticAcid31PctFlOz: factor10k * (alkDec / 10) * 26,
  };
}
