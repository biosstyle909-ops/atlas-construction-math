/**
 * ASTM C90 concrete masonry unit (CMU) block, mortar, and grout fill formulas.
 * Live interactive calculators:
 * - https://atlascalchub.com/tools/concrete-block-calculator/
 * - https://atlascalchub.com/tools/concrete-block-fill-calculator/
 */

export const CMU_BLOCKS_PER_SQ_FT = 1.125; // Standard nominal 8"x8"x16" block with 3/8" mortar joint
export const CMU_CELL_CROSS_SECTION_SQ_FT = 0.18; // Typical single core cross-section for 8" ASTM C90 block

export type MortarType = "S" | "N";

export const MORTAR_BLOCKS_PER_80LB_BAG: Record<MortarType, number> = {
  S: 32,
  N: 35,
};

export interface CmuWallInput {
  wallLengthFt: number;
  wallHeightFt: number;
  openingsAreaSqFt?: number;
  wastePercent?: number;
  mortarType?: MortarType;
  rebarSpacingIn?: number;
}

export interface CmuWallResult {
  grossAreaSqFt: number;
  openingsAreaSqFt: number;
  netAreaSqFt: number;
  netBlocks: number;
  totalBlocks: number;
  mortarType: MortarType;
  mortarBags80Lb: number;
  rebarSpacingIn: number;
  groutedCells: number;
  groutCuFt: number;
  groutCuYd: number;
}

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number.`);
  }
}

export function calculateCmuGroutFill(
  wallLengthFt: number,
  wallHeightFt: number,
  rebarSpacingIn = 32,
): { groutedCells: number; groutCuFt: number; groutCuYd: number } {
  assertPositive(wallLengthFt, "wallLengthFt");
  assertPositive(wallHeightFt, "wallHeightFt");
  assertPositive(rebarSpacingIn, "rebarSpacingIn");

  const groutedCells = Math.ceil((wallLengthFt * 12) / rebarSpacingIn) + 1;
  // ponytail: uniform vertical cell fill; subtract bond-beam/knockout displacement if exact yardage matters
  const groutCuFt = groutedCells * wallHeightFt * CMU_CELL_CROSS_SECTION_SQ_FT;

  return {
    groutedCells,
    groutCuFt,
    groutCuYd: groutCuFt / 27,
  };
}

export function calculateCmuWall(input: CmuWallInput): CmuWallResult {
  assertPositive(input.wallLengthFt, "wallLengthFt");
  assertPositive(input.wallHeightFt, "wallHeightFt");

  const openingsAreaSqFt = input.openingsAreaSqFt ?? 0;
  if (!Number.isFinite(openingsAreaSqFt) || openingsAreaSqFt < 0) {
    throw new RangeError("openingsAreaSqFt must be a non-negative finite number.");
  }

  const wastePercent = input.wastePercent ?? 5;
  if (!Number.isFinite(wastePercent) || wastePercent < 0) {
    throw new RangeError("wastePercent must be a non-negative finite number.");
  }

  const mortarType = input.mortarType ?? "N";
  const rebarSpacingIn = input.rebarSpacingIn ?? 32;

  const grossAreaSqFt = input.wallLengthFt * input.wallHeightFt;
  const netAreaSqFt = Math.max(0, grossAreaSqFt - openingsAreaSqFt);
  const netBlocks = Math.ceil(netAreaSqFt * CMU_BLOCKS_PER_SQ_FT);
  const totalBlocks = Math.ceil(netBlocks * (1 + wastePercent / 100));
  const mortarBags80Lb = Math.ceil(
    totalBlocks / MORTAR_BLOCKS_PER_80LB_BAG[mortarType],
  );
  const grout = calculateCmuGroutFill(
    input.wallLengthFt,
    input.wallHeightFt,
    rebarSpacingIn,
  );

  return {
    grossAreaSqFt,
    openingsAreaSqFt,
    netAreaSqFt,
    netBlocks,
    totalBlocks,
    mortarType,
    mortarBags80Lb,
    rebarSpacingIn,
    ...grout,
  };
}
