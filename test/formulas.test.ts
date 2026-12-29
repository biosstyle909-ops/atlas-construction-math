import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateRoofPitch,
  estimateRoofMaterials,
  calculateConcreteSlab,
  calculateDryMixSplit,
  calculateCmuWall,
  calculateCmuGroutFill,
  calculatePoolVolume,
  calculatePoolSalt,
  calculateChemicalDoses,
} from "../src/index.ts";

function assertClose(actual: number, expected: number, tolerance = 0.01): void {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`,
  );
}

test("roofMath: pitch conversions for 0:12, 6:12, and 12:12", () => {
  const flat = calculateRoofPitch(0, 12);
  assertClose(flat.degrees, 0);
  assertClose(flat.slopePercent, 0);
  assertClose(flat.secantMultiplier, 1);

  const sixTwelve = calculateRoofPitch(6, 12);
  assertClose(sixTwelve.degrees, 26.57);
  assertClose(sixTwelve.slopePercent, 50);
  assertClose(sixTwelve.secantMultiplier, 1.118, 0.001);

  const twelveTwelve = calculateRoofPitch(12, 12);
  assertClose(twelveTwelve.degrees, 45);
  assertClose(twelveTwelve.slopePercent, 100);
  assertClose(twelveTwelve.secantMultiplier, 1.4142, 0.001);
});

test("roofMath: gable, hip, and complex waste estimates", () => {
  const gable = estimateRoofMaterials({ footprintSqFt: 2000, rise: 6, complexity: "gable" });
  assertClose(gable.slopedAreaSqFt, 2236.07, 0.1);
  assertClose(gable.totalAreaSqFt, 2459.67, 0.1);
  assertClose(gable.roofingSquares, 24.6, 0.01);
  assert.equal(gable.shingleBundles, 74);

  const hip = estimateRoofMaterials({ footprintSqFt: 2000, rise: 6, complexity: "hip" });
  assert.equal(hip.wasteFactor, 0.15);
  assert.ok(hip.totalAreaSqFt > gable.totalAreaSqFt);

  const complex = estimateRoofMaterials({ footprintSqFt: 2000, rise: 6, complexity: "complex" });
  assert.equal(complex.wasteFactor, 0.2);
  assert.ok(complex.shingleBundles > hip.shingleBundles);

  assert.throws(() => calculateRoofPitch(-1, 12), RangeError);
  assert.throws(() => estimateRoofMaterials({ footprintSqFt: 0, rise: 4 }), RangeError);
});

test("concreteSlabMath: volume, bag yields, and 1.54x dry mix split", () => {
  const slab = calculateConcreteSlab({ lengthFt: 20, widthFt: 10, thicknessIn: 4, wastePercent: 10 });
  assert.equal(slab.areaSqFt, 200);
  assertClose(slab.volumeCuFt, 66.67);
  assertClose(slab.volumeCuYd, 2.47);
  assertClose(slab.volumeCuM, 1.89);
  assertClose(slab.adjustedVolumeCuFt, 73.33);
  assertClose(slab.adjustedVolumeCuYd, 2.72);
  assert.equal(slab.bags60Lb, 163);
  assert.equal(slab.bags80Lb, 123);

  const mix = calculateDryMixSplit(100, { cement: 1, sand: 2, gravel: 3 });
  assertClose(mix.dryVolumeCuFt, 154);
  assertClose(mix.cementCuFt, 25.67);
  assertClose(mix.sandCuFt, 51.33);
  assertClose(mix.gravelCuFt, 77);
  assert.equal(mix.cementBags94Lb, 26);

  assert.throws(() => calculateConcreteSlab({ lengthFt: -5, widthFt: 10, thicknessIn: 4 }), RangeError);
});

test("cmuMasonryMath: block counts with openings, mortar bags, and grout fill", () => {
  const wall = calculateCmuWall({
    wallLengthFt: 40,
    wallHeightFt: 8,
    openingsAreaSqFt: 32,
    wastePercent: 5,
    mortarType: "S",
    rebarSpacingIn: 32,
  });
  assert.equal(wall.grossAreaSqFt, 320);
  assert.equal(wall.netAreaSqFt, 288);
  assert.equal(wall.netBlocks, 324);
  assert.equal(wall.totalBlocks, 341);
  assert.equal(wall.mortarBags80Lb, 11);
  assert.equal(wall.groutedCells, 16);
  assertClose(wall.groutCuFt, 23.04);
  assertClose(wall.groutCuYd, 0.85);

  const typeN = calculateCmuWall({ wallLengthFt: 40, wallHeightFt: 8, openingsAreaSqFt: 32, mortarType: "N" });
  assert.equal(typeN.mortarBags80Lb, 10);

  const solid = calculateCmuGroutFill(10, 8, 8);
  assert.equal(solid.groutedCells, 16);
  assertClose(solid.groutCuYd, 0.85);

  assert.throws(() => calculateCmuWall({ wallLengthFt: 10, wallHeightFt: 8, openingsAreaSqFt: -1 }), RangeError);
});

test("poolMath: volumes by shape, salt PPM, and chemical dosing", () => {
  const rect = calculatePoolVolume({ shape: "rectangular", lengthFt: 30, widthFt: 15, avgDepthFt: 5 });
  assertClose(rect.gallons, 16831.17, 0.5);
  assertClose(rect.liters, 63712.92, 1);

  const circ = calculatePoolVolume({ shape: "circular", diameterFt: 18, avgDepthFt: 4 });
  assertClose(circ.gallons, 7614.23, 0.5);

  const oval = calculatePoolVolume({ shape: "oval", lengthFt: 24, widthFt: 12, avgDepthFt: 4 });
  assertClose(oval.gallons, 6768.21, 0.5);

  const kidney = calculatePoolVolume({ shape: "kidney", lengthFt: 28, widthAFt: 14, widthBFt: 10, avgDepthFt: 5 });
  assertClose(kidney.gallons, 11310.55, 0.5);

  const salt = calculatePoolSalt(15000, 1200, 3200);
  assert.equal(salt.deltaPpm, 2000);
  assertClose(salt.saltLbs, 250.35);
  assert.equal(salt.bags40Lb, 7);

  const noSalt = calculatePoolSalt(15000, 3400, 3200);
  assert.equal(noSalt.deltaPpm, 0);
  assert.equal(noSalt.saltLbs, 0);
  assert.equal(noSalt.bags40Lb, 0);

  const dose = calculateChemicalDoses({
    gallons: 10000,
    chlorineDeltaPpm: 2,
    chlorineStrengthPercent: 12.5,
    alkalinityIncreasePpm: 20,
    alkalinityDecreasePpm: 10,
  });
  assertClose(dose.liquidChlorineFlOz, 20.48);
  assertClose(dose.bakingSodaLbs, 3.0);
  assertClose(dose.muriaticAcid31PctFlOz, 26.0);

  assert.throws(() => calculatePoolSalt(0, 1000, 3000), RangeError);
});
