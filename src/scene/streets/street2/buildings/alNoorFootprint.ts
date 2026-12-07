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
 * Exact 18-vertex symmetric Butterfly-H Sawtooth 2D plan of Al Noor Building 2
 * derived directly from parallax photography and top-view architectural plan:
 * - Narrower recessed central waist (|x| = 7.2, |z| <= 3.6) between South & North wings
 * - 4 flared 45° butterfly corner wings stepping out to shoulders at (±12.6, ±6.8)
 * - 3 sharp sawtooth peaks along BOTH Street 24 (+z) and Amman St (-z) at x = -8.6, 0, +8.6
 * - 2 deep inner V-notches per facade (at x = ±4.4, z = ±6.6) holding semicircular bow balconies
 * - 4 outer 45° corner diagonals holding pointed triangular balconies & top-floor blue-glass drums
 */
export const AL_NOOR_FOOTPRINT_POINTS: readonly FootprintPoint2D[] = [
  // West Waist North -> North-West Wing -> North Sawtooth (-z Amman St)
  { x: -7.0, z: -3.2 },
  { x: -12.4, z: -6.0 },
  { x: -8.4, z: -9.7 }, // NW Peak 1
  { x: -4.2, z: -6.0 }, // NW Inner V-Notch
  { x: 0.0, z: -9.7 }, // North Center Peak 2
  { x: 4.2, z: -6.0 }, // NE Inner V-Notch
  { x: 8.4, z: -9.7 }, // NE Peak 3
  { x: 12.4, z: -6.0 },
  { x: 7.0, z: -3.2 },
  // East Recessed Waist -> South-East Wing -> South Sawtooth (+z Street 24)
  { x: 7.0, z: 3.2 },
  { x: 12.4, z: 6.0 },
  { x: 8.4, z: 9.7 }, // SE Peak 3
  { x: 4.2, z: 6.0 }, // SE Inner V-Notch
  { x: 0.0, z: 9.7 }, // South Center Peak 2
  { x: -4.2, z: 6.0 }, // SW Inner V-Notch
  { x: -8.4, z: 9.7 }, // SW Peak 1
  { x: -12.4, z: 6.0 },
  { x: -7.0, z: 3.2 },
];

/** Six sharp vertical sawtooth apexes (3 South + 3 North) clad in full-height petrol-teal ACP stripes */
export const AL_NOOR_PEAK_POSITIONS: readonly FootprintPoint2D[] = [
  { x: -8.4, z: 9.7 },
  { x: 0.0, z: 9.7 },
  { x: 8.4, z: 9.7 },
  { x: -8.4, z: -9.7 },
  { x: 0.0, z: -9.7 },
  { x: 8.4, z: -9.7 },
];

/** Four outer shoulder corners clad in slender petrol-teal vertical accent ribs */
export const AL_NOOR_SHOULDER_POSITIONS: readonly FootprintPoint2D[] = [
  { x: -12.4, z: 6.0 },
  { x: 12.4, z: 6.0 },
  { x: -12.4, z: -6.0 },
  { x: 12.4, z: -6.0 },
];

/** Four inner V-notches holding stacked semicircular curved silver-and-teal-glass balconies */
export const AL_NOOR_CURVED_NOTCHES: readonly AlNoorCurvedNotchSpec[] = [
  {
    id: 'sw',
    x: -4.2,
    z: 6.75,
    dirZ: 1,
    leftWall: [-6.3, 7.85, Math.PI * 0.24],
    rightWall: [-2.1, 7.85, -Math.PI * 0.24],
  },
  {
    id: 'se',
    x: 4.2,
    z: 6.75,
    dirZ: 1,
    leftWall: [2.1, 7.85, Math.PI * 0.24],
    rightWall: [6.3, 7.85, -Math.PI * 0.24],
  },
  {
    id: 'nw',
    x: -4.2,
    z: -6.75,
    dirZ: -1,
    leftWall: [-6.3, -7.85, Math.PI * 0.76],
    rightWall: [-2.1, -7.85, -Math.PI * 0.76],
  },
  {
    id: 'ne',
    x: 4.2,
    z: -6.75,
    dirZ: -1,
    leftWall: [2.1, -7.85, Math.PI * 0.76],
    rightWall: [6.3, -7.85, -Math.PI * 0.76],
  },
];

/**
 * Four outer 45° butterfly corner wings holding:
 * - Floors 1–9: pointed cantilevered right-triangle balconies (shoulder -> peak -> outer prow)
 * - Floor 10: curved semicircular transition balcony
 * - Floors 11–12: compact stepped corner crown + double-height curved gridded blue-glass conservatory drum
 */
export const AL_NOOR_CORNER_WINGS: readonly AlNoorCornerWingSpec[] = [
  {
    id: 'sw',
    shoulder: { x: -12.4, z: 6.0 },
    peak: { x: -8.4, z: 9.7 },
    prow: { x: -12.4, z: 9.7 },
    drumCenter: { x: -10.35, z: 7.8 },
    drumThetaStart: -Math.PI * 0.75,
    drumThetaLength: Math.PI * 0.96,
    diagMid: { x: -10.4, z: 7.85 },
    diagRotY: -Math.PI * 0.24,
    crownCenter: { x: -7.0, z: 3.2 },
  },
  {
    id: 'se',
    shoulder: { x: 12.4, z: 6.0 },
    peak: { x: 8.4, z: 9.7 },
    prow: { x: 12.4, z: 9.7 },
    drumCenter: { x: 10.35, z: 7.8 },
    drumThetaStart: -Math.PI * 0.21,
    drumThetaLength: Math.PI * 0.96,
    diagMid: { x: 10.4, z: 7.85 },
    diagRotY: Math.PI * 0.24,
    crownCenter: { x: 7.0, z: 3.2 },
  },
  {
    id: 'nw',
    shoulder: { x: -12.4, z: -6.0 },
    peak: { x: -8.4, z: -9.7 },
    prow: { x: -12.4, z: -9.7 },
    drumCenter: { x: -10.35, z: -7.8 },
    drumThetaStart: Math.PI * 0.79,
    drumThetaLength: Math.PI * 0.96,
    diagMid: { x: -10.4, z: -7.85 },
    diagRotY: -Math.PI * 0.76,
    crownCenter: { x: -7.0, z: -3.2 },
  },
  {
    id: 'ne',
    shoulder: { x: 12.4, z: -6.0 },
    peak: { x: 8.4, z: -9.7 },
    prow: { x: 12.4, z: -9.7 },
    drumCenter: { x: 10.35, z: -7.8 },
    drumThetaStart: Math.PI * 0.25,
    drumThetaLength: Math.PI * 0.96,
    diagMid: { x: 10.4, z: -7.85 },
    diagRotY: Math.PI * 0.76,
    crownCenter: { x: 7.0, z: -3.2 },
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
