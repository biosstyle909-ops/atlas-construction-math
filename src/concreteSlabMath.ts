/**
 * Concrete slab volume, premix bag yield, and dry-volume mix ratio formulas.
 * Live interactive calculator:
 * - https://atlascalchub.com/tools/concrete-slab-material-calculator/
 */

export const DRY_VOLUME_FACTOR = 1.54;
export const CU_FT_PER_CU_YD = 27;
export const CU_M_PER_CU_YD = 0.764554857984;
export const BAG_YIELD_CU_FT_60LB = 0.45;
export const BAG_YIELD_CU_FT_80LB = 0.6;
export const CEMENT_BAG_CU_FT_94LB = 1.0;

export interface ConcreteMixRatio {
  cement: number;
  sand: number;
  gravel: number;
}

export interface ConcreteSlabInput {
  lengthFt: number;
  widthFt: number;
  thicknessIn: number;
  wastePercent?: number;
  mixRatio?: ConcreteMixRatio;
}

export interface ConcreteMixSplit {
  dryVolumeCuFt: number;
  cementCuFt: number;
  sandCuFt: number;
  gravelCuFt: number;
  cementBags94Lb: number;
}

export interface ConcreteSlabResult {
  areaSqFt: number;
  volumeCuFt: number;
  volumeCuYd: number;
  volumeCuM: number;
  adjustedVolumeCuFt: number;
  adjustedVolumeCuYd: number;
  bags60Lb: number;
  bags80Lb: number;
  mixSplit: ConcreteMixSplit;
}

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number.`);
  }
}

export function calculateDryMixSplit(
  wetVolumeCuFt: number,
  ratio: ConcreteMixRatio = { cement: 1, sand: 2, gravel: 3 },
): ConcreteMixSplit {
  assertPositive(wetVolumeCuFt, "wetVolumeCuFt");
  assertPositive(ratio.cement, "ratio.cement");
  assertPositive(ratio.sand, "ratio.sand");
  assertPositive(ratio.gravel, "ratio.gravel");

  const dryVolumeCuFt = wetVolumeCuFt * DRY_VOLUME_FACTOR;
  const totalParts = ratio.cement + ratio.sand + ratio.gravel;
  const cementCuFt = dryVolumeCuFt * (ratio.cement / totalParts);
  const sandCuFt = dryVolumeCuFt * (ratio.sand / totalParts);
  const gravelCuFt = dryVolumeCuFt * (ratio.gravel / totalParts);

  return {
    dryVolumeCuFt,
    cementCuFt,
    sandCuFt,
    gravelCuFt,
    cementBags94Lb: Math.ceil(cementCuFt / CEMENT_BAG_CU_FT_94LB),
  };
}

export function calculateConcreteSlab(input: ConcreteSlabInput): ConcreteSlabResult {
  assertPositive(input.lengthFt, "lengthFt");
  assertPositive(input.widthFt, "widthFt");
  assertPositive(input.thicknessIn, "thicknessIn");

  const wastePercent = input.wastePercent ?? 10;
  if (!Number.isFinite(wastePercent) || wastePercent < 0) {
    throw new RangeError("wastePercent must be a non-negative finite number.");
  }

  const areaSqFt = input.lengthFt * input.widthFt;
  const volumeCuFt = areaSqFt * (input.thicknessIn / 12);
  const volumeCuYd = volumeCuFt / CU_FT_PER_CU_YD;
  const volumeCuM = volumeCuYd * CU_M_PER_CU_YD;

  const adjustedVolumeCuFt = volumeCuFt * (1 + wastePercent / 100);
  const adjustedVolumeCuYd = adjustedVolumeCuFt / CU_FT_PER_CU_YD;

  return {
    areaSqFt,
    volumeCuFt,
    volumeCuYd,
    volumeCuM,
    adjustedVolumeCuFt,
    adjustedVolumeCuYd,
    bags60Lb: Math.ceil(adjustedVolumeCuFt / BAG_YIELD_CU_FT_60LB),
    bags80Lb: Math.ceil(adjustedVolumeCuFt / BAG_YIELD_CU_FT_80LB),
    mixSplit: calculateDryMixSplit(adjustedVolumeCuFt, input.mixRatio),
  };
}
