export interface FootprintPoint2D {
  readonly x: number;
  readonly z: number;
}

export interface AlNoorCurvedNotchSpec {
  readonly id: 'sw' | 'se' | 'nw' | 'ne';
  /** Center of the curved semicircular bow balcony cylinder in building local XZ */
  readonly x: number;
  readonly z: number;
  /** Facing direction: +1 for South (+z Street 24), -1 for North (-z Amman St) */
  readonly dirZ: 1 | -1;
  /** Left & right diagonal notch wall centers for recessed apartment sliding doors */
  readonly leftWall: readonly [number, number, number];
  readonly rightWall: readonly [number, number, number];
}

export interface AlNoorCornerWingSpec {
  readonly id: 'sw' | 'se' | 'nw' | 'ne';
  /** Outer diagonal wall endpoint on the side flank (shoulder) */
  readonly shoulder: FootprintPoint2D;
  /** Sharp sawtooth front peak adjacent to the outer diagonal wall */
  readonly peak: FootprintPoint2D;
  /** Pointed 90° outer prow vertex of the cantilevered triangular balcony */
  readonly prow: FootprintPoint2D;
  /** Center of the upper curved transition balcony & top-floor gridded blue-glass conservatory drum */
  readonly drumCenter: FootprintPoint2D;
  /** Starting angle for CylinderGeometry arc of the conservatory drum */
  readonly drumThetaStart: number;
  /** Sweep angle for CylinderGeometry arc of the conservatory drum */
  readonly drumThetaLength: number;
  /** Outward diagonal face yaw for recessed glass sliding doors behind the triangular balcony */
  readonly diagMid: FootprintPoint2D;
  readonly diagRotY: number;
  /** Center of the taller stepped crown cap framing the conservatory drum */
  readonly crownCenter: FootprintPoint2D;
}

/**
 * Full-scale 18-vertex symmetric Butterfly-H Sawtooth 2D plan of Al Noor Building 2
 * calibrated to OSM Way 377464127 and Street 24 parallax photography:
 * - Outer ground podium spans `x ∈ [-14.9, +14.9]` (`35.4 m` world), with its two outer boxed
 *   louver/arch wings (`|x| ∈ [11.2, 14.9]`) completely open to the sky (zero tower structure above)
 * - 3 sharp sawtooth peaks at `x = -7.4, 0, +7.4` align directly above the 3 main Street 24 podium piers
 * - 4 flared 45° butterfly corner wings step out to shoulders at `(±11.2, ±21.8)`, aligning the pointed
 *   triangular corner balconies cleanly over the flanking garage ramp & ENTRY tunnel portals
 * - Deep central waist (`|x| = 7.4, |z| <= 14.8`) connects the South (Street 24) & North (Amman St) wings
 */
export const AL_NOOR_FOOTPRINT_POINTS: readonly FootprintPoint2D[] = [
  // West Waist North -> North-West Wing -> North Sawtooth (-z Amman St)
  { x: -7.4, z: -14.8 },
  { x: -11.2, z: -21.8 },
  { x: -7.4, z: -25.8 }, // NW Peak 1 (aligned over West podium pier)
  { x: -3.7, z: -22.4 }, // NW Inner V-Notch
  { x: 0.0, z: -26.2 }, // North Center Peak 2 (aligned over center podium pier)
  { x: 3.7, z: -22.4 }, // NE Inner V-Notch
  { x: 7.4, z: -25.8 }, // NE Peak 3 (aligned over East podium pier)
  { x: 11.2, z: -21.8 },
  { x: 7.4, z: -14.8 },
  // East Recessed Waist -> South-East Wing -> South Sawtooth (+z Street 24)
  { x: 7.4, z: 14.8 },
  { x: 11.2, z: 21.8 },
  { x: 7.4, z: 25.8 }, // SE Peak 3 (aligned over East podium pier)
  { x: 3.7, z: 22.4 }, // SE Inner V-Notch
  { x: 0.0, z: 26.2 }, // South Center Peak 2 (aligned over center podium pier)
  { x: -3.7, z: 22.4 }, // SW Inner V-Notch
  { x: -7.4, z: 25.8 }, // SW Peak 1 (aligned over West podium pier)
  { x: -11.2, z: 21.8 },
  { x: -7.4, z: 14.8 },
];

/** Six sharp vertical sawtooth apexes (3 South + 3 North) aligned directly above the 3 podium piers */
export const AL_NOOR_PEAK_POSITIONS: readonly FootprintPoint2D[] = [
  { x: -7.4, z: 25.8 },
  { x: 0.0, z: 26.2 },
  { x: 7.4, z: 25.8 },
  { x: -7.4, z: -25.8 },
  { x: 0.0, z: -26.2 },
  { x: 7.4, z: -25.8 },
];

/** Four outer shoulder corners clad in slender petrol-teal vertical accent ribs */
export const AL_NOOR_SHOULDER_POSITIONS: readonly FootprintPoint2D[] = [
  { x: -11.2, z: 21.8 },
  { x: 11.2, z: 21.8 },
  { x: -11.2, z: -21.8 },
  { x: 11.2, z: -21.8 },
];

/** Four inner V-notches holding 12 stacked semicircular curved silver-and-teal-glass balconies */
export const AL_NOOR_CURVED_NOTCHES: readonly AlNoorCurvedNotchSpec[] = [
  {
    id: 'sw',
    x: -3.7,
    z: 23.2,
    dirZ: 1,
    leftWall: [-5.55, 24.1, Math.PI * 0.24],
    rightWall: [-1.85, 24.3, -Math.PI * 0.25],
  },
  {
    id: 'se',
    x: 3.7,
    z: 23.2,
    dirZ: 1,
    leftWall: [1.85, 24.3, Math.PI * 0.25],
    rightWall: [5.55, 24.1, -Math.PI * 0.24],
  },
  {
    id: 'nw',
    x: -3.7,
    z: -23.2,
    dirZ: -1,
    leftWall: [-5.55, -24.1, Math.PI * 0.76],
    rightWall: [-1.85, -24.3, -Math.PI * 0.75],
  },
  {
    id: 'ne',
    x: 3.7,
    z: -23.2,
    dirZ: -1,
    leftWall: [1.85, -24.3, Math.PI * 0.75],
    rightWall: [5.55, -24.1, -Math.PI * 0.76],
  },
];

/**
 * Four outer 45° butterfly corner wings holding:
 * - Floors 1–9: pointed cantilevered right-triangle balconies (shoulder -> peak -> outer prow)
 *   aligned strictly over the garage ramp / ENTRY portals (stopping short of the outer louver wings)
 * - Floor 10: curved semicircular transition balcony
 * - Floors 11–12: compact stepped corner crown + double-height curved gridded blue-glass conservatory drum
 */
export const AL_NOOR_CORNER_WINGS: readonly AlNoorCornerWingSpec[] = [
  {
    id: 'sw',
    shoulder: { x: -11.2, z: 21.8 },
    peak: { x: -7.4, z: 25.8 },
    prow: { x: -11.2, z: 25.8 },
    drumCenter: { x: -9.25, z: 23.75 },
    drumThetaStart: -Math.PI * 0.75,
    drumThetaLength: Math.PI * 0.96,
    diagMid: { x: -9.3, z: 23.8 },
    diagRotY: -Math.PI * 0.25,
    crownCenter: { x: -7.4, z: 14.8 },
  },
  {
    id: 'se',
    shoulder: { x: 11.2, z: 21.8 },
    peak: { x: 7.4, z: 25.8 },
    prow: { x: 11.2, z: 25.8 },
    drumCenter: { x: 9.25, z: 23.75 },
    drumThetaStart: -Math.PI * 0.21,
    drumThetaLength: Math.PI * 0.96,
    diagMid: { x: 9.3, z: 23.8 },
    diagRotY: Math.PI * 0.25,
    crownCenter: { x: 7.4, z: 14.8 },
  },
  {
    id: 'nw',
    shoulder: { x: -11.2, z: -21.8 },
    peak: { x: -7.4, z: -25.8 },
    prow: { x: -11.2, z: -25.8 },
    drumCenter: { x: -9.25, z: -23.75 },
    drumThetaStart: Math.PI * 0.79,
    drumThetaLength: Math.PI * 0.96,
    diagMid: { x: -9.3, z: -23.8 },
    diagRotY: -Math.PI * 0.75,
    crownCenter: { x: -7.4, z: -14.8 },
  },
  {
    id: 'ne',
    shoulder: { x: 11.2, z: -21.8 },
    peak: { x: 7.4, z: -25.8 },
    prow: { x: 11.2, z: -25.8 },
    drumCenter: { x: 9.25, z: -23.75 },
    drumThetaStart: Math.PI * 0.25,
    drumThetaLength: Math.PI * 0.96,
    diagMid: { x: 9.3, z: -23.8 },
    diagRotY: Math.PI * 0.75,
    crownCenter: { x: 7.4, z: -14.8 },
  },
];

/** Pure signed-area helper (positive for CCW in XZ) for unit-testing footprint integrity. */
export function computeFootprintArea2D(pts: readonly FootprintPoint2D[]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    sum += a.x * b.z - b.x * a.z;
  }
  return Math.abs(sum) * 0.5;
}
