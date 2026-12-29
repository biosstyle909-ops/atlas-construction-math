# AtlasCalcHub Construction & Pool Math Formulas

Zero-dependency, MIT-licensed TypeScript formulas for roofing geometry, concrete slabs, ASTM C90 CMU masonry walls, and swimming pool dosing. Built for contractors, estimators, and developers who want transparent, unit-tested math alongside the live web tools on [AtlasCalcHub](https://atlascalchub.com/).

## Requirements & Installation

Requires Node.js `>= 22.6.0` (uses native TypeScript type-stripping and `node:test`, zero runtime dependencies).

```bash
git clone https://github.com/biosstyle909-ops/atlas-construction-math.git
cd atlas-construction-math
npm test
```

Import directly from `./src/index.ts` or any individual module:

```ts
import {
  calculateRoofPitch,
  estimateRoofMaterials,
  calculateConcreteSlab,
  calculateCmuWall,
  calculatePoolVolume,
  calculatePoolSalt,
  calculateChemicalDoses,
} from "./src/index.ts";
```

## Quick Examples (Verified Outputs)

### Roofing (`src/roofMath.ts`)

```ts
const pitch = calculateRoofPitch(6, 12);
// { rise: 6, run: 12, degrees: 26.57, slopePercent: 50, secantMultiplier: 1.1180 }

const roof = estimateRoofMaterials({
  footprintSqFt: 2000,
  rise: 6,
  complexity: "gable", // 10% waste; "hip" = 15%, "complex" = 20%
});
// slopedAreaSqFt: 2236.07
// totalAreaSqFt:  2459.67
// roofingSquares: 24.60
// shingleBundles: 74
```

### Concrete Slab (`src/concreteSlabMath.ts`)

```ts
const slab = calculateConcreteSlab({
  lengthFt: 20,
  widthFt: 10,
  thicknessIn: 4,
  wastePercent: 10,
});
// areaSqFt:           200
// volumeCuFt:         66.67 (adjusted: 73.33)
// volumeCuYd:         2.47  (adjusted: 2.72)
// volumeCuM:          1.89
// bags60Lb:           163
// bags80Lb:           123
// mixSplit (1:2:3, 1.54x dry volume):
//   dryVolumeCuFt:    112.93
//   cementBags94Lb:   19
```

### CMU Masonry (`src/cmuMasonryMath.ts`)

```ts
const wall = calculateCmuWall({
  wallLengthFt: 40,
  wallHeightFt: 8,
  openingsAreaSqFt: 32,
  wastePercent: 5,
  mortarType: "S",
  rebarSpacingIn: 32,
});
// grossAreaSqFt:  320, netAreaSqFt: 288
// netBlocks:      324, totalBlocks: 341
// mortarBags80Lb: 11 (Type S @ 32 blocks/bag; Type N @ 35 blocks/bag)
// groutedCells:   16,  groutCuFt: 23.04, groutCuYd: 0.85
```

### Swimming Pool (`src/poolMath.ts`)

```ts
const vol = calculatePoolVolume({
  shape: "rectangular", // "rectangular" | "circular" | "oval" | "kidney"
  lengthFt: 30,
  widthFt: 15,
  avgDepthFt: 5,
});
// gallons: 16831.17, liters: 63712.92

const salt = calculatePoolSalt(15000, 1200, 3200);
// deltaPpm: 2000, saltLbs: 250.35, bags40Lb: 7

const dose = calculateChemicalDoses({
  gallons: 10000,
  chlorineDeltaPpm: 2,
  chlorineStrengthPercent: 12.5,
  alkalinityIncreasePpm: 20,
  alkalinityDecreasePpm: 10,
});
// liquidChlorineFlOz: 20.48, bakingSodaLbs: 3.0, muriaticAcid31PctFlOz: 26.0
```

## Formula Reference & Live Interactive Calculators

| Module | What It Calculates | Live Interactive Tool |
| --- | --- | --- |
| All modules | Full suite of construction, masonry, roofing, and pool estimators | [Building Material Calculator Hub](https://atlascalchub.com/) |
| `src/concreteSlabMath.ts` | Slab volume (`cu yd` / `m³`), 60-lb & 80-lb bags, 1.54× dry-volume mix split | [Concrete Slab Material Calculator](https://atlascalchub.com/tools/concrete-slab-material-calculator/) |
| `src/cmuMasonryMath.ts` | ASTM C90 8×8×16 block counts minus openings, Type S / N mortar bags | [Concrete & CMU Block Calculator](https://atlascalchub.com/tools/concrete-block-calculator/) |
| `src/cmuMasonryMath.ts` | Hollow-core grout fill by vertical rebar spacing (`o.c.`) | [Concrete Block Fill Calculator](https://atlascalchub.com/tools/concrete-block-fill-calculator/) |
| `src/roofMath.ts` | Sloped surface area from footprint and pitch secant multiplier | [Roof Square Footage Calculator](https://atlascalchub.com/tools/roof-square-footage-calculator/) |
| `src/roofMath.ts` | Roofing squares, waste by complexity, and shingle bundle count | [Roof Shingles Calculator](https://atlascalchub.com/tools/roof-shingles-calculator/) |
| `src/roofMath.ts` | Pitch ratio to degrees, slope %, and rafter multiplier reference | [Roof Pitch Chart](https://atlascalchub.com/guides/roof-pitch-chart/) |
| `src/poolMath.ts` | Salt lbs and 40-lb bags needed to reach target PPM | [Pool Salt Calculator](https://atlascalchub.com/tools/pool-salt-calculator/) |
| `src/poolMath.ts` | Liquid chlorine, baking soda, and muriatic acid dosing | [Pool Chemical Calculator](https://atlascalchub.com/tools/pool-chemical-calculator/) |
| Reference | Paving area, tonnage, and cost estimation | [Asphalt Driveway Cost Calculator](https://atlascalchub.com/tools/asphalt-driveway-cost-calculator/) |
| Methodology | Engineering assumptions, conversion constants, and ASTM notes | [Calculation Methodology](https://atlascalchub.com/methodology/) |

## Running Tests

```bash
npm test
```

All tests use Node's built-in `node:test` and `node:assert/strict` runners in [test/formulas.test.ts](test/formulas.test.ts).

## Documentation Site

Static documentation lives in `docs/` and is deployed to GitHub Pages via `.github/workflows/pages.yml` on every push to `main`.

## Author & License

Maintained by [Abu Quatada](https://atlascalchub.com/authors/abu-quatada/) and [CloudNinjaDev](https://www.cloudninjadev.com/). Released under the [MIT License](LICENSE).
