import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/** World placement & orientation of Al Gurg 212 Building (curved front bar facing Amman St, notched T-stem toward East St). */
export const AL_GURG_WORLD = {
  position: { x: 175.5, y: 0, z: -12.5 },
  rotationY: 2.02,
} as const;

/** Architectural dimensional plan constants matching the corrected top-view blueprint & courtyard photos. */
export const AL_GURG_PLAN = {
  frontHalfSpan: 33.0, // 66m curved Amman St retail/residential arc
  frontBaseZ: 12.0,
  frontBulge: 6.5,
  barDepth: 12.6,
  frontSlotDepth: 4.1, // Deep receding canyon slots carved between all 7 projecting front residential fingers
  podiumHeight: 5.2,
  floorHeight: 3.0,
  floorsMain: 12,
  floorsWing: 10,
  rearStepOuterHalfSpan: 26.8, // Outer hatched rear return step along ends of curved front bar
  rearStepOuterDepth: 3.1,
  rearStepInnerHalfSpan: 23.4, // Inner smaller hatched rear return step
  rearStepInnerDepth: 1.45,
  neckHalfWidth: 4.6,
  shoulderHalfWidth: 6.7, // Intermediate transition shoulder between connector neck & mid-stem wing
  midWingHalfWidth: 10.3,
  notchInnerHalfWidth: 5.8, // Deep 4.5m side lightwell/canyon notch on both sides of rear stem
  rearBlockHalfWidth: 11.2,
  stemJoinZ: 4.5,
  neckEndZ: -4.4,
  shoulderEndZ: -6.8,
  midWingEndZ: -13.2,
  rearNotchEndZ: -16.4,
  stemEndZ: -25.6,
  rearPodiumEndZ: -26.3,
} as const;

/**
 * Exact bilateral-symmetric positions of the 6 deep receding vertical gap/canyon slots carved
 * into Al Gurg 212's curved Amman St facade (dividing the upper facade into 7 projecting fingers).
 */
export const AL_GURG_FRONT_SLOTS = [
  { lx0: -25.4, lx1: -23.0, depth: 3.9, floors: 10 }, // Slot 1 (between Wing 1 & Finger 2)
  { lx0: -15.6, lx1: -13.2, depth: 3.9, floors: 12 }, // Slot 2 (between Finger 2 & Finger 3)
  { lx0: -6.0, lx1: -3.7, depth: 4.15, floors: 12 }, // Slot 3 (receding gap left of center crown, above Grand Outlet)
  { lx0: 3.7, lx1: 6.0, depth: 4.15, floors: 12 }, // Slot 4 (receding gap right of center crown)
  { lx0: 13.2, lx1: 15.6, depth: 3.9, floors: 12 }, // Slot 5 (between Finger 5 & Finger 6)
  { lx0: 23.0, lx1: 25.4, depth: 3.9, floors: 10 }, // Slot 6 (between Finger 6 & Wing 7)
] as const;

export interface AlGurgArcSample {
  x: number;
  zFront: number;
  zBack: number;
  zCenter: number;
  nx: number;
  nz: number;
  /** Local Y-rotation so a box's +Z face aligns flush with the outward curved Amman St frontage. */
  yaw: number;
}

/**
 * Pure Node-safe sampler along Al Gurg 212 Building's gently curving Amman St front bar.
 * Local `-X` runs South toward Al Hawai Twin Towers / West Zone; `+X` runs NW toward Dar Al Sahil;
 * Local `+Z` faces NE toward Amman St Service Road; `-Z` runs SW along the notched T-stem toward East St.
 */
export function sampleAlGurgFrontArc(rawLx: number): AlGurgArcSample {
  const half = AL_GURG_PLAN.frontHalfSpan;
  const lx = Math.max(-half, Math.min(half, rawLx));
  const u = lx / half;
  const zFront = AL_GURG_PLAN.frontBaseZ + AL_GURG_PLAN.frontBulge * (1 - u * u);
  const zBack = zFront - AL_GURG_PLAN.barDepth;
  const dzdx = (-2 * AL_GURG_PLAN.frontBulge * lx) / (half * half);
  // Outward (+Z side) unit normal to curve (x, zFront(x)): (-dzdx, +1) normalized
  const len = Math.hypot(dzdx, 1) || 1;
  const nx = -dzdx / len;
  const nz = 1 / len;
  // In Three.js rotateY(yaw): local +Z maps to (sin(yaw), cos(yaw)) -> yaw = atan2(nx, nz)
  const yaw = Math.atan2(nx, nz);
  return {
    x: lx,
    zFront,
    zBack,
    zCenter: (zFront + zBack) * 0.5,
    nx,
    nz,
    yaw,
  };
}

/** Pure Node-safe local-to-world coordinate transform for Al Gurg 212 Building. */
export function alGurgLocalToWorld(lx: number, lz: number): { x: number; z: number } {
  const cosR = Math.cos(AL_GURG_WORLD.rotationY);
  const sinR = Math.sin(AL_GURG_WORLD.rotationY);
  return {
    x: AL_GURG_WORLD.position.x + lx * cosR + lz * sinR,
    z: AL_GURG_WORLD.position.z - lx * sinR + lz * cosR,
  };
}

/**
 * Pure Node-safe closed 2D outline polygon (in local x, z) representing Al Gurg 212's continuous
 * ground-floor retail + rear concrete parking podium footprint.
 */
export function buildAlGurgPodiumPolygon(arcSegments = 28): Array<{ x: number; z: number }> {
  const pts: Array<{ x: number; z: number }> = [];
  const half = AL_GURG_PLAN.frontHalfSpan;

  // 1. Continuous curved outer front retail arc from Left (-half) to Right (+half)
  for (let i = 0; i <= arcSegments; i++) {
    const lx = -half + (2 * half * i) / arcSegments;
    const s = sampleAlGurgFrontArc(lx);
    pts.push({ x: s.x, z: s.zFront });
  }

  // 2. Back edge of right wing (including 2-stepped rear return blocks) inward to right neck
  const rOuter = AL_GURG_PLAN.rearStepOuterHalfSpan;
  const rInner = AL_GURG_PLAN.rearStepInnerHalfSpan;
  const neckW = AL_GURG_PLAN.neckHalfWidth;

  pts.push({ x: half, z: sampleAlGurgFrontArc(half).zBack - AL_GURG_PLAN.rearStepOuterDepth });
  pts.push({ x: rOuter, z: sampleAlGurgFrontArc(rOuter).zBack - AL_GURG_PLAN.rearStepOuterDepth });
  pts.push({ x: rOuter, z: sampleAlGurgFrontArc(rOuter).zBack - AL_GURG_PLAN.rearStepInnerDepth });
  pts.push({ x: rInner, z: sampleAlGurgFrontArc(rInner).zBack - AL_GURG_PLAN.rearStepInnerDepth });
  for (let i = 0; i <= 6; i++) {
    const lx = rInner - ((rInner - neckW) * i) / 6;
    const s = sampleAlGurgFrontArc(lx);
    pts.push({ x: s.x, z: s.zBack });
  }

  // 3. Right (+X) stepped notched side of the rear T-stem (neck -> shoulder -> mid-wing -> deep notch -> rear block)
  pts.push({ x: neckW, z: AL_GURG_PLAN.neckEndZ });
  pts.push({ x: AL_GURG_PLAN.shoulderHalfWidth, z: AL_GURG_PLAN.neckEndZ });
  pts.push({ x: AL_GURG_PLAN.shoulderHalfWidth, z: AL_GURG_PLAN.shoulderEndZ });
  pts.push({ x: AL_GURG_PLAN.midWingHalfWidth, z: AL_GURG_PLAN.shoulderEndZ });
  pts.push({ x: AL_GURG_PLAN.midWingHalfWidth, z: AL_GURG_PLAN.midWingEndZ });
  pts.push({ x: AL_GURG_PLAN.notchInnerHalfWidth, z: AL_GURG_PLAN.midWingEndZ });
  pts.push({ x: AL_GURG_PLAN.notchInnerHalfWidth, z: AL_GURG_PLAN.rearNotchEndZ });
  pts.push({ x: AL_GURG_PLAN.rearBlockHalfWidth, z: AL_GURG_PLAN.rearNotchEndZ });
  pts.push({ x: AL_GURG_PLAN.rearBlockHalfWidth, z: AL_GURG_PLAN.stemEndZ });

  // 4. Left (-X) exact mirror of the stepped notched rear T-stem back to left neck (-neckW)
  pts.push({ x: -AL_GURG_PLAN.rearBlockHalfWidth, z: AL_GURG_PLAN.stemEndZ });
  pts.push({ x: -AL_GURG_PLAN.rearBlockHalfWidth, z: AL_GURG_PLAN.rearNotchEndZ });
  pts.push({ x: -AL_GURG_PLAN.notchInnerHalfWidth, z: AL_GURG_PLAN.rearNotchEndZ });
  pts.push({ x: -AL_GURG_PLAN.notchInnerHalfWidth, z: AL_GURG_PLAN.midWingEndZ });
  pts.push({ x: -AL_GURG_PLAN.midWingHalfWidth, z: AL_GURG_PLAN.midWingEndZ });
  pts.push({ x: -AL_GURG_PLAN.midWingHalfWidth, z: AL_GURG_PLAN.shoulderEndZ });
  pts.push({ x: -AL_GURG_PLAN.shoulderHalfWidth, z: AL_GURG_PLAN.shoulderEndZ });
  pts.push({ x: -AL_GURG_PLAN.shoulderHalfWidth, z: AL_GURG_PLAN.neckEndZ });
  pts.push({ x: -neckW, z: AL_GURG_PLAN.neckEndZ });

  // 5. Back edge of left wing (mirror of 2-stepped rear return blocks) back to -half
  for (let i = 0; i <= 6; i++) {
    const lx = -neckW - ((rInner - neckW) * i) / 6;
    const s = sampleAlGurgFrontArc(lx);
    pts.push({ x: s.x, z: s.zBack });
  }
  pts.push({ x: -rInner, z: sampleAlGurgFrontArc(-rInner).zBack - AL_GURG_PLAN.rearStepInnerDepth });
  pts.push({ x: -rOuter, z: sampleAlGurgFrontArc(-rOuter).zBack - AL_GURG_PLAN.rearStepInnerDepth });
  pts.push({ x: -rOuter, z: sampleAlGurgFrontArc(-rOuter).zBack - AL_GURG_PLAN.rearStepOuterDepth });
  pts.push({ x: -half, z: sampleAlGurgFrontArc(-half).zBack - AL_GURG_PLAN.rearStepOuterDepth });

  return pts;
}

/**
 * Pure Node-safe closed 2D outline polygon (in local x, z) representing Al Gurg 212's upper-tower
 * plan footprint with ALL 6 deep front receding canyon slots, 7 projecting residential fingers,
 * both 2-stepped rear corner returns, and the symmetrically notched rear T-stem (exact match to sketch!).
 */
export function buildAlGurgPlanPolygon(fingerArcSteps = 4): Array<{ x: number; z: number }> {
  const pts: Array<{ x: number; z: number }> = [];
  const half = AL_GURG_PLAN.frontHalfSpan;

  // Build ordered intervals for the 7 projecting front fingers separated by the 6 receding canyon slots
  const fingerSpans: Array<{ lx0: number; lx1: number; slotAfter?: (typeof AL_GURG_FRONT_SLOTS)[number] }> = [
    { lx0: -half, lx1: AL_GURG_FRONT_SLOTS[0].lx0, slotAfter: AL_GURG_FRONT_SLOTS[0] },
    { lx0: AL_GURG_FRONT_SLOTS[0].lx1, lx1: AL_GURG_FRONT_SLOTS[1].lx0, slotAfter: AL_GURG_FRONT_SLOTS[1] },
    { lx0: AL_GURG_FRONT_SLOTS[1].lx1, lx1: AL_GURG_FRONT_SLOTS[2].lx0, slotAfter: AL_GURG_FRONT_SLOTS[2] },
    { lx0: AL_GURG_FRONT_SLOTS[2].lx1, lx1: AL_GURG_FRONT_SLOTS[3].lx0, slotAfter: AL_GURG_FRONT_SLOTS[3] },
    { lx0: AL_GURG_FRONT_SLOTS[3].lx1, lx1: AL_GURG_FRONT_SLOTS[4].lx0, slotAfter: AL_GURG_FRONT_SLOTS[4] },
    { lx0: AL_GURG_FRONT_SLOTS[4].lx1, lx1: AL_GURG_FRONT_SLOTS[5].lx0, slotAfter: AL_GURG_FRONT_SLOTS[5] },
    { lx0: AL_GURG_FRONT_SLOTS[5].lx1, lx1: half },
  ];

  // 1. Curved front edge with 6 deep carved receding canyon slots!
  for (const finger of fingerSpans) {
    for (let i = 0; i <= fingerArcSteps; i++) {
      const lx = finger.lx0 + ((finger.lx1 - finger.lx0) * i) / fingerArcSteps;
      const s = sampleAlGurgFrontArc(lx);
      pts.push({ x: s.x, z: s.zFront });
    }
    if (finger.slotAfter) {
      const s0 = sampleAlGurgFrontArc(finger.slotAfter.lx0);
      const s1 = sampleAlGurgFrontArc(finger.slotAfter.lx1);
      // Step sharply inward along the local inward normal (-nx, -nz) to carve the receding canyon!
      pts.push({
        x: s0.x - s0.nx * finger.slotAfter.depth,
        z: s0.zFront - s0.nz * finger.slotAfter.depth,
      });
      pts.push({
        x: s1.x - s1.nx * finger.slotAfter.depth,
        z: s1.zFront - s1.nz * finger.slotAfter.depth,
      });
    }
  }

  // 2–5. Rear side (2-stepped rear corner blocks + symmetrically notched rear T-stem) matches podium outline
  const podium = buildAlGurgPodiumPolygon(2);
  // Podium vertices after the front arc (indices 3..end) encode the exact rear contour
  for (let i = 3; i < podium.length; i++) {
    pts.push(podium[i]);
  }

  return pts;
}

/** Converts a local (x, z) polygon into an extruded Three.js vertical prism from y = 0 to height `h`. */
function createExtrudedFootprintGeometry(
  polygon: readonly { x: number; z: number }[],
  height: number,
  uvScale = 12.0,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // rotateX(-PI/2) maps shape (sx, sy) -> world (x = sx, z = -sy), so set sy = -z
  polygon.forEach((p, idx) => {
    if (idx === 0) shape.moveTo(p.x, -p.z);
    else shape.lineTo(p.x, -p.z);
  });
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
  });
  geo.rotateX(-Math.PI / 2);

  // Clean world-meter architectural UV mapping so plaster joint lines never distort
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (pos && uv) {
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) + pos.getZ(i)) / uvScale, pos.getY(i) / uvScale);
    }
    uv.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

/** Creates a curved ribbon band extruded in height between `zBackOff` and `zFrontOff` along the front arc. */
function createCurvedBarSlicePolygon(
  lx0: number,
  lx1: number,
  zFrontOffset: number,
  zBackOffset: number,
  segments = 14,
): Array<{ x: number; z: number }> {
  const pts: Array<{ x: number; z: number }> = [];
  for (let i = 0; i <= segments; i++) {
    const lx = lx0 + ((lx1 - lx0) * i) / segments;
    const s = sampleAlGurgFrontArc(lx);
    pts.push({ x: s.x, z: s.zFront + zFrontOffset });
  }
  for (let i = segments; i >= 0; i--) {
    const lx = lx0 + ((lx1 - lx0) * i) / segments;
    const s = sampleAlGurgFrontArc(lx);
    pts.push({ x: s.x, z: s.zBack + zBackOffset });
  }
  return pts;
}

const FRONT_FOCUS_CAM = alGurgLocalToWorld(0, 76);
const FRONT_FOCUS_TGT = alGurgLocalToWorld(0, 6);

/**
 * Al Gurg 212 Building (Essa Saleh Al Gurg Complex) — Curved NE Corner between Dar Al Sahil,
 * East Street (across from Dubai Carmel School), Amman St Service Road, and Al Hawai Twin Towers (West Zone).
 *
 * Architecturally faithful T-shaped complex with carved receding canyon gaps matching the user's updated
 * top-view plan and courtyard/street reference photos:
 * - Gently curved 66m front residential bar split into 7 projecting residential fingers by 6 deep, open-to-the-sky
 *   receding canyon slots (~4.1m deep), each backed by twin vertical columns of dark-blue 2-pane corridor/stairwell
 *   windows and flanked by shaded plaster return walls.
 * - Taller cool-grey U-shaped architectural portal frames on the central crown finger (Block 4) and outer wings
 *   (Blocks 1 & 7), warm off-white alabaster balcony fingers in between, recessed dark-blue 3-pane sliding balcony
 *   doors, translucent pale sea-green glass balustrades, and Floor 4 lush planter greenery.
 * - Continuous curved ground-floor Amman St retail podium featuring high-resolution bilingual signage left-to-right:
 *   KALYAN / كاليان · MALABAR GOLD & DIAMONDS · GRAND OUTLET | جراند اوتليت · Al-Futtaim HealthHub Pharmacy ·
 *   Al-Futtaim HealthHub Clinic · Clinic Entrance.
 * - Back of curved bar featuring symmetrical 2-stepped rear corner returns and recessed courtyard balconies, joining
 *   a multi-stepped perpendicular rear T-stem (neck -> transition shoulder -> mid-stem balcony wing -> deep 4.5m
 *   receding side canyon notches -> wide rear East St end-block with solid grooved side return walls & slit windows,
 *   twin blue stairwell strips, white louvered concrete parking podium, and angled UAE flag).
 */
export class WhiteBlueSpineTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'white_blue_spine_tower',
    name: 'Al Gurg 212 Building (HealthHub · Grand Outlet · Malabar · Kalyan)',
    godotSlug: 'white_blue_spine_tower',
    street: 'street2',
    category: 'building',
    summary:
      '12-story T-shaped Al Gurg 212 complex beside Dar Al Sahil featuring a gently curved front bar split into 7 projecting balcony fingers by 6 deep open-sky receding canyon slots with twin dark-blue window columns, cool-grey portal crowns, curved Amman St retail parade (Kalyan, Malabar, Grand Outlet, HealthHub), 2-stepped rear wing returns, and a multi-stepped notched rear T-stem with white louvered concrete parking podium facing East Street.',
    position: {
      x: AL_GURG_WORLD.position.x,
      y: 0,
      z: AL_GURG_WORLD.position.z,
    },
    rotationY: AL_GURG_WORLD.rotationY,
    bounds: { x: 66, y: 43.8, z: 45 },
    focusCamera: { x: FRONT_FOCUS_CAM.x, y: 22.0, z: FRONT_FOCUS_CAM.z },
    focusTarget: { x: FRONT_FOCUS_TGT.x, y: 21.0, z: FRONT_FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const podiumH = AL_GURG_PLAN.podiumHeight;
    const fH = AL_GURG_PLAN.floorHeight;
    const mainFloors = AL_GURG_PLAN.floorsMain;
    const wingFloors = AL_GURG_PLAN.floorsWing;
    const mainTowerH = mainFloors * fH + 0.85; // 36.85m local -> 42.05m * 1.38 = 58.03m world roofline (matches Al Hawai & Dar Al Sahil!)
    const wingTowerH = wingFloors * fH + 0.85; // 30.85m local -> 36.05m * 1.38 = 49.75m world
    const centerCrownH = mainTowerH + 1.8; // 38.65m local -> 43.85m * 1.38 = 60.51m world crown

    // =========================================================================
    // 1. BUILDING-OWNED HIGH-RESOLUTION PBR ARCHITECTURAL & SIGNAGE MATERIALS
    // =========================================================================
    // 1a. Warm Off-White / Alabaster Architectural Plaster with crisp floor-line reveal grooves
    const alabasterStuccoMat = ctx.signage.getOrCreate('algurg_alabaster_plaster_v3', {
      width: 256,
      height: 256,
      roughness: 0.76,
      metalness: 0.03,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e3e0d8';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(150, 144, 134, 0.16)';
        for (let i = 0; i < 480; i++) {
          c.fillRect((i * 73) % cw, (i * 137) % ch, 2, 2);
        }
        c.strokeStyle = 'rgba(128, 124, 118, 0.56)';
        c.lineWidth = 2.5;
        for (let y = 32; y < ch; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        c.strokeStyle = 'rgba(138, 134, 128, 0.38)';
        c.lineWidth = 1.5;
        for (let x = 64; x < cw; x += 128) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
    });

    // 1b. Medium Cool-Grey Architectural Portal Frame Concrete/Plaster (#8c9096)
    const coolGreyPortalMat = ctx.signage.getOrCreate('algurg_cool_grey_portal_v2', {
      width: 256,
      height: 256,
      roughness: 0.68,
      metalness: 0.06,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#8c9096';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(65, 69, 76, 0.12)';
        for (let i = 0; i < 320; i++) {
          c.fillRect((i * 89) % cw, (i * 151) % ch, 2, 2);
        }
        c.strokeStyle = 'rgba(68, 72, 78, 0.36)';
        c.lineWidth = 2;
        for (let y = 64; y < ch; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        for (let x = 128; x < cw; x += 128) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
    });

    // 1c. Rear Podium Smooth Light-Grey Architectural Concrete (#b4b8be)
    const podiumConcreteMat = ctx.signage.getOrCreate('algurg_rear_podium_concrete_v2', {
      width: 256,
      height: 256,
      roughness: 0.78,
      metalness: 0.04,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b4b8be';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(110, 116, 124, 0.36)';
        c.lineWidth = 2;
        for (let y = 64; y < ch; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        for (let x = 64; x < cw; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
    });

    // 1d. Signature 2-Pane Narrow Vertical Dark Steel-Blue Gridded Stairwell Glass Strip (rear East St face)
    const blueStairwellStripMat = ctx.signage.getOrCreate('algurg_blue_stairwell_strip_v2', {
      width: 128,
      height: 512,
      roughness: 0.16,
      metalness: 0.55,
      emissiveColor: 0xffe4b5,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 0.58,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e5e7eb';
        c.fillRect(0, 0, cw, ch);
        const rows = 12;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          c.fillStyle = '#edeae3';
          c.fillRect(0, y0, cw, rowH * 0.2);
          for (const px of [10, cw * 0.5 + 4]) {
            const pw = cw * 0.5 - 14;
            const g = c.createLinearGradient(px, y0, px, y0 + rowH);
            g.addColorStop(0, '#1f3a52');
            g.addColorStop(0.55, '#294d6b');
            g.addColorStop(1, '#162b3d');
            c.fillStyle = g;
            c.fillRect(px, y0 + rowH * 0.22, pw, rowH * 0.72);
            c.fillStyle = '#cbd5e1';
            c.fillRect(px, y0 + rowH * 0.56, pw, 3);
          }
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const rows = 12;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          c.fillStyle = r % 2 === 0 ? '#78623e' : '#3a4c60';
          for (const px of [12, cw * 0.5 + 6]) {
            const pw = cw * 0.5 - 18;
            c.fillRect(px, y0 + rowH * 0.25, pw, rowH * 0.65);
          }
        }
      },
    });

    // 1d-2. Deep Receding Canyon Slot Back Wall — Shaded Stucco with Twin Columns of 2-Pane Dark-Blue Windows!
    // Exact match to the orange-circled receding gap in Screenshot_2026-12-09-13-22-44-459!
    const buildSlotWindowsMat = (key: string, rows: number) =>
      ctx.signage.getOrCreate(key, {
        width: 192,
        height: 512,
        roughness: 0.42,
        metalness: 0.28,
        emissiveColor: 0xffdfa8,
        dayEmissiveIntensity: 0.02,
        nightEmissiveIntensity: 0.55,
        draw: (c, cw, ch) => {
          // Ambiently shadowed warm plaster canyon back wall (darker along side corners for natural AO depth!)
          const ao = c.createLinearGradient(0, 0, cw, 0);
          ao.addColorStop(0, '#9fa19d');
          ao.addColorStop(0.14, '#c8c6be');
          ao.addColorStop(0.5, '#d2d0c7');
          ao.addColorStop(0.86, '#c8c6be');
          ao.addColorStop(1, '#9fa19d');
          c.fillStyle = ao;
          c.fillRect(0, 0, cw, ch);

          const rowH = ch / rows;
          for (let r = 0; r < rows; r++) {
            const y0 = r * rowH;
            // Subtle horizontal floor joint line
            c.fillStyle = 'rgba(90, 92, 96, 0.42)';
            c.fillRect(0, y0, cw, 2);

            // Twin columns of crisp 2-pane dark-blue recessed windows (left column & right column)
            for (const wx of [22, cw * 0.5 + 10]) {
              const ww = cw * 0.5 - 32;
              const wy = y0 + rowH * 0.16;
              const wh = rowH * 0.72;
              // Crisp off-white outer window casing
              c.fillStyle = '#dde1e6';
              c.fillRect(wx - 3, wy - 2, ww + 6, wh + 4);
              // Deep reflective dark-blue architectural glass
              const g = c.createLinearGradient(wx, wy, wx, wy + wh);
              g.addColorStop(0, '#132638');
              g.addColorStop(0.5, '#213f59');
              g.addColorStop(1, '#0e1d2b');
              c.fillStyle = g;
              c.fillRect(wx, wy, ww, wh);
              // Center vertical + mid horizontal white aluminum mullions (2x2 pane grid!)
              c.fillStyle = '#cbd5e1';
              c.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);
              c.fillRect(wx, wy + wh * 0.48, ww, 3);
            }
          }
        },
        drawEmissive: (c, cw, ch) => {
          c.fillStyle = '#000000';
          c.fillRect(0, 0, cw, ch);
          const rowH = ch / rows;
          for (let r = 0; r < rows; r++) {
            const y0 = r * rowH;
            const wy = y0 + rowH * 0.18;
            const wh = rowH * 0.68;
            for (let col = 0; col < 2; col++) {
              const wx = col === 0 ? 22 : cw * 0.5 + 10;
              const ww = cw * 0.5 - 32;
              // Organic warm lit corridor/apartment windows at night
              const lit = (r * 3 + col) % 3 !== 1;
              c.fillStyle = lit ? '#7d623b' : '#223142';
              c.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
            }
          }
        },
      });
    const slotWindows12Mat = buildSlotWindowsMat('algurg_canyon_slot_12f_v1', 12);
    const slotWindows10Mat = buildSlotWindowsMat('algurg_canyon_slot_10f_v1', 10);

    // 1e. Balcony Sliding Glass Door Backdrop (deep shaded dark-blue 3-pane aluminum frames + warm lit night apartments)
    const balconyDoorsMat = ctx.signage.getOrCreate('algurg_balcony_doors_v3', {
      width: 256,
      height: 128,
      roughness: 0.18,
      metalness: 0.48,
      emissiveColor: 0xffdfa8,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#9aa0a8';
        c.fillRect(0, 0, cw, ch);
        const ceilGrad = c.createLinearGradient(0, 0, 0, 22);
        ceilGrad.addColorStop(0, '#5a6068');
        ceilGrad.addColorStop(1, '#b5b8bc');
        c.fillStyle = ceilGrad;
        c.fillRect(0, 0, cw, 22);
        const padX = 10;
        const padY = 8;
        const innerW = cw - padX * 2;
        const innerH = ch - padY * 2;
        const grad = c.createLinearGradient(0, padY, 0, padY + innerH);
        grad.addColorStop(0, '#162b3d');
        grad.addColorStop(0.45, '#254864');
        grad.addColorStop(0.75, '#193247');
        grad.addColorStop(1, '#0e1d2b');
        c.fillStyle = grad;
        c.fillRect(padX, padY, innerW, innerH);
        c.fillStyle = 'rgba(186, 224, 245, 0.14)';
        c.beginPath();
        c.moveTo(padX + 18, padY);
        c.lineTo(padX + 76, padY);
        c.lineTo(padX + 38, padY + innerH);
        c.lineTo(padX, padY + innerH);
        c.closePath();
        c.fill();
        c.fillStyle = '#e5e9ee';
        c.fillRect(padX, padY, innerW, 5);
        c.fillRect(padX, padY + innerH - 5, innerW, 5);
        c.fillRect(padX, padY + innerH * 0.34, innerW, 4);
        for (let k = 0; k <= 3; k++) {
          const mx = padX + (innerW * k) / 3;
          c.fillRect(mx - 2.5, padY, 5, innerH);
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#7c5d32';
        c.fillRect(16, 14, cw - 32, ch - 28);
        c.fillStyle = '#000000';
        for (let k = 1; k < 3; k++) {
          c.fillRect(10 + ((cw - 20) * k) / 3 - 3, 8, 6, ch - 16);
        }
      },
    });

    // 1e-2. Architectural Retail Storefront Display Glazing
    const retailGlassMat = ctx.signage.getOrCreate('algurg_retail_shopfront_glass_v3', {
      width: 256,
      height: 128,
      roughness: 0.14,
      metalness: 0.52,
      emissiveColor: 0xffe2ad,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.95,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#1b2b38');
        bg.addColorStop(0.55, '#2b3e4c');
        bg.addColorStop(1, '#1a242c');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(255, 224, 168, 0.38)';
        c.fillRect(12, 10, cw - 24, 14);
        c.fillStyle = 'rgba(235, 198, 140, 0.22)';
        c.fillRect(24, 48, cw * 0.25, ch - 58);
        c.fillRect(cw * 0.38, 42, cw * 0.24, ch - 52);
        c.fillRect(cw * 0.72, 50, cw * 0.2, ch - 60);
        c.fillStyle = 'rgba(180, 220, 245, 0.16)';
        c.beginPath();
        c.moveTo(cw * 0.15, 0);
        c.lineTo(cw * 0.45, 0);
        c.lineTo(cw * 0.25, ch);
        c.lineTo(0, ch);
        c.closePath();
        c.fill();
      },
      drawEmissive: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#ffe3a8');
        g.addColorStop(0.4, '#c48f48');
        g.addColorStop(1, '#4a3214');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
      },
    });

    // 1f. Translucent Pale Sea-Green/Blue Frameless Glass Balustrade
    const seaGreenGlassMat = ctx.signage.getOrCreate('algurg_seagreen_balustrade_v2', {
      width: 128,
      height: 64,
      roughness: 0.14,
      metalness: 0.25,
      transparent: true,
      opacity: 0.66,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#a6cdd0');
        g.addColorStop(0.45, '#7db2b8');
        g.addColorStop(1, '#689ea6');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dde5ea';
        c.fillRect(0, 0, cw, 5);
        c.fillStyle = 'rgba(255, 255, 255, 0.38)';
        c.fillRect(cw * 0.33, 5, 2, ch - 5);
        c.fillRect(cw * 0.66, 5, 2, ch - 5);
      },
    });

    // 1g. Crisp White Horizontal-Slatted Garage / Mechanical Louver Grille Gate (rear East St podium!)
    const whiteLouverGateMat = ctx.signage.getOrCreate('algurg_white_louver_gate_v2', {
      width: 256,
      height: 256,
      roughness: 0.45,
      metalness: 0.18,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f2f4f6';
        c.fillRect(0, 0, cw, ch);
        for (let y = 10; y < ch - 10; y += 10) {
          c.fillStyle = '#8b95a0';
          c.fillRect(8, y, cw - 16, 4);
          c.fillStyle = '#ffffff';
          c.fillRect(8, y + 4, cw - 16, 5);
        }
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, 10);
        c.fillRect(0, ch - 10, cw, 10);
        c.fillRect(0, 0, 10, ch);
        c.fillRect(cw - 10, 0, 10, ch);
        c.fillRect(cw * 0.5 - 5, 0, 10, ch);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 2;
        c.strokeRect(1, 1, cw - 2, ch - 2);
      },
    });

    // 1g-2. Rear Street 24 Architectural Smooth Light-Grey Precast Concrete Wall (facing Carmel School)
    const rearPrecastConcreteMat = ctx.signage.getOrCreate('algurg_rear_precast_concrete_v1', {
      width: 512,
      height: 256,
      roughness: 0.84,
      metalness: 0.03,
      repeatX: 3,
      repeatY: 1,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#d4d7dc');
        g.addColorStop(0.55, '#c9cdd3');
        g.addColorStop(1, '#bcc1c8');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Subtle architectural vertical precast panel joint seams + faint horizontal reveal
        c.strokeStyle = 'rgba(72, 80, 92, 0.24)';
        c.lineWidth = 2;
        for (let x = 0; x <= cw; x += 128) {
          c.beginPath();
          c.moveTo(x + 0.5, 0);
          c.lineTo(x + 0.5, ch);
          c.stroke();
        }
        c.strokeStyle = 'rgba(72, 80, 92, 0.14)';
        c.beginPath();
        c.moveTo(0, ch * 0.52);
        c.lineTo(cw, ch * 0.52);
        c.stroke();
        // Fine matte stucco/concrete grain speckles
        for (let i = 0; i < 600; i++) {
          const px = (i * 73) % cw;
          const py = (i * 41) % ch;
          c.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(55,62,72,0.05)';
          c.fillRect(px, py, 2, 2);
        }
      },
    });

    // 1g-3. Wide Continuous White Horizontal-Louvered DEWA Substation / Garage Ventilation Ribbon
    // Exact pattern from Carmel School Street View: 3 wide double-leaf louver doors separated & flanked by louver vents
    const rearDewaLouverWallMat = ctx.signage.getOrCreate('algurg_rear_dewa_louver_ribbon_v1', {
      width: 1024,
      height: 256,
      roughness: 0.44,
      metalness: 0.18,
      draw: (c, cw, ch) => {
        // Light grey architectural concrete recess surround & plinth
        c.fillStyle = '#c5c9cf';
        c.fillRect(0, 0, cw, ch);

        const drawSlats = (x: number, y: number, w: number, h: number) => {
          c.fillStyle = '#f5f7f9';
          c.fillRect(x, y, w, h);
          for (let sy = y + 4; sy < y + h - 3; sy += 6) {
            c.fillStyle = '#8b939d';
            c.fillRect(x + 3, sy, w - 6, 2.5);
            c.fillStyle = '#ffffff';
            c.fillRect(x + 3, sy + 2.5, w - 6, 3);
          }
          c.strokeStyle = '#dde2e8';
          c.lineWidth = 3;
          c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
        };

        // 5 columns across the continuous louver ribbon:
        // [Door 1] [Vent A] [Door 2] [Vent B] [Door 3]
        const cols: Array<{ x: number; w: number; isDoor: boolean }> = [
          { x: 10, w: 224, isDoor: true },
          { x: 240, w: 158, isDoor: false },
          { x: 404, w: 224, isDoor: true },
          { x: 634, w: 154, isDoor: false },
          { x: 794, w: 220, isDoor: true },
        ];

        for (const col of cols) {
          // Continuous top transom louver row
          const transomH = 54;
          drawSlats(col.x, 8, col.w, transomH);
          // Center mullion in transom
          c.fillStyle = '#f8fafc';
          c.fillRect(col.x + col.w * 0.5 - 3, 8, 6, transomH);

          if (col.isDoor) {
            // Twin double-leaf full-height louvered steel doors down to apron
            const leafW = (col.w - 8) * 0.5;
            const doorY = 8 + transomH + 4;
            const doorH = ch - doorY - 6;
            drawSlats(col.x, doorY, leafW, doorH);
            drawSlats(col.x + leafW + 8, doorY, leafW, doorH);
            // Crisp white door frame & center astragal + chrome lever handles
            c.fillStyle = '#f1f5f9';
            c.fillRect(col.x + leafW, doorY, 8, doorH);
            c.fillStyle = '#64748b';
            c.fillRect(col.x + leafW - 10, doorY + doorH * 0.52, 9, 4);
            c.fillRect(col.x + leafW + 9, doorY + doorH * 0.52, 9, 4);
            // Small yellow high-voltage safety triangle decal on door
            c.fillStyle = '#facc15';
            c.beginPath();
            c.moveTo(col.x + leafW - 22, doorY + doorH * 0.36);
            c.lineTo(col.x + leafW - 12, doorY + doorH * 0.45);
            c.lineTo(col.x + leafW - 32, doorY + doorH * 0.45);
            c.closePath();
            c.fill();
          } else {
            // Upper louver vent screen above solid smooth grey concrete bottom plinth
            const ventY = 8 + transomH + 4;
            const ventH = ch - ventY - 46;
            const halfW = (col.w - 6) * 0.5;
            drawSlats(col.x, ventY, halfW, ventH);
            drawSlats(col.x + halfW + 6, ventY, halfW, ventH);
            // Solid smooth light-grey plinth below vent louvers
            c.fillStyle = '#c5c9cf';
            c.fillRect(col.x, ventY + ventH + 4, col.w, 42);
          }
        }
      },
    });

    // 1g-4. Red-Brick Interlocking Herringbone Sidewalk / Parking Apron with Grey Bay Divider Lines
    const rearBrickApronMat = ctx.signage.getOrCreate('algurg_rear_brick_apron_v1', {
      width: 512,
      height: 256,
      roughness: 0.9,
      metalness: 0.02,
      repeatX: 4,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c29284';
        c.fillRect(0, 0, cw, ch);
        // Subtle interlocking brick courses
        for (let y = 0; y < ch; y += 10) {
          for (let x = 0; x < cw; x += 20) {
            const ox = (y / 10) % 2 === 0 ? 0 : 10;
            c.fillStyle = ((x + y) / 10) % 3 === 0 ? '#b78577' : '#c99b8d';
            c.fillRect((x + ox) % cw, y, 18, 8);
          }
        }
        // Crisp light-grey concrete parking stall divider stripes + curb band along Street 24 edge
        c.fillStyle = '#b4b9bf';
        c.fillRect(0, 0, 14, ch);
        c.fillRect(cw * 0.5 - 7, 0, 14, ch);
        c.fillStyle = '#bfc4ca';
        c.fillRect(0, ch - 20, cw, 20);
      },
    });

    // 1g-5. Cool Grey Interlocking Concrete Driveway Pavers (North & South Ramp Aprons)
    const rearPaverDrivewayMat = ctx.signage.getOrCreate('algurg_rear_paver_driveway_v1', {
      width: 256,
      height: 256,
      roughness: 0.88,
      metalness: 0.04,
      repeatX: 2,
      repeatY: 3,
      draw: (c, cw, ch) => {
        c.fillStyle = '#9ea4ac';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 12) {
          for (let x = 0; x < cw; x += 24) {
            const ox = (y / 12) % 2 === 0 ? 0 : 12;
            c.fillStyle = ((x + y) / 12) % 2 === 0 ? '#9399a1' : '#a6acb4';
            c.fillRect((x + ox) % cw, y, 22, 10);
          }
        }
      },
    });

    // 1g-6. Alternating Safety Yellow & Black Painted Concrete Ramp Hazard Curb
    const hazardCurbMat = ctx.signage.getOrCreate('algurg_hazard_curb_v1', {
      width: 256,
      height: 64,
      roughness: 0.72,
      metalness: 0.04,
      repeatX: 4,
      repeatY: 1,
      draw: (c, cw, ch) => {
        const stripeW = 32;
        for (let x = 0; x < cw; x += stripeW) {
          c.fillStyle = (x / stripeW) % 2 === 0 ? '#e5b219' : '#23272f';
          c.fillRect(x, 0, stripeW, ch);
        }
      },
    });

    // 1g-7. Twin Red Fire-Hose Cabinet Doors Mounted on South Low Concrete Wall
    const fireCabinetMat = ctx.signage.getOrCreate('algurg_fire_cabinet_v1', {
      width: 256,
      height: 160,
      roughness: 0.38,
      metalness: 0.35,
      draw: (c, cw, ch) => {
        c.fillStyle = '#991b1b';
        c.fillRect(0, 0, cw, ch);
        for (const dx of [6, cw * 0.5 + 3]) {
          const dw = cw * 0.5 - 9;
          c.fillStyle = '#b91c1c';
          c.fillRect(dx, 6, dw, ch - 12);
          c.strokeStyle = '#7f1d1d';
          c.lineWidth = 3;
          c.strokeRect(dx + 4, 10, dw - 8, ch - 20);
          // Small inspection glass window + chrome handle
          c.fillStyle = '#e2e8f0';
          c.fillRect(dx + dw * 0.35, 24, dw * 0.3, 38);
          c.fillStyle = '#cbd5e1';
          c.fillRect(dx + dw - 18, ch * 0.5 - 8, 8, 18);
        }
      },
    });

    for (const tiledMat of [
      alabasterStuccoMat,
      coolGreyPortalMat,
      podiumConcreteMat,
      rearPrecastConcreteMat,
      rearBrickApronMat,
      rearPaverDrivewayMat,
      hazardCurbMat,
    ]) {
      if (tiledMat.map) {
        tiledMat.map.wrapS = THREE.RepeatWrapping;
        tiledMat.map.wrapT = THREE.RepeatWrapping;
        tiledMat.map.needsUpdate = true;
      }
    }

    // 1h. Ground-Floor Amman St Retail Bilingual Signage
    const drawKalyanRibbedBase = (c: CanvasRenderingContext2D, cw: number, ch: number) => {
      const bg = c.createLinearGradient(0, 0, 0, ch);
      bg.addColorStop(0, '#6a3830');
      bg.addColorStop(0.5, '#592c25');
      bg.addColorStop(1, '#4a221c');
      c.fillStyle = bg;
      c.fillRect(0, 0, cw, ch);
      // Signature fine vertical metallic-maroon architectural ribbing (image_bd5c7f4c.png)
      for (let x = 0; x < cw; x += 6) {
        c.fillStyle = 'rgba(255, 224, 210, 0.08)';
        c.fillRect(x, 0, 2, ch);
        c.fillStyle = 'rgba(22, 8, 6, 0.24)';
        c.fillRect(x + 3, 0, 2, ch);
      }
      // Subtle metallic top & bottom drip rail trim
      c.fillStyle = '#8b6a5e';
      c.fillRect(0, 0, cw, 5);
      c.fillStyle = '#381914';
      c.fillRect(0, ch - 6, cw, 6);
    };

    const kalyanSignMat = ctx.signage.getOrCreate('algurg_kalyan_v2', {
      width: 768,
      height: 160,
      roughness: 0.42,
      metalness: 0.28,
      emissiveColor: 0xffe8c2,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.92,
      draw: (c, cw, ch) => {
        drawKalyanRibbedBase(c, cw, ch);
        // Gold stylized Kalyan emblem on left + crisp silver-white Arabic "كاليان" + "JEWELLERS"
        c.save();
        c.translate(cw * 0.2, ch * 0.52);
        c.fillStyle = '#d9b366';
        c.beginPath();
        c.moveTo(-22, -32);
        c.lineTo(10, -32);
        c.lineTo(24, 0);
        c.lineTo(10, 32);
        c.lineTo(-22, 32);
        c.lineTo(-10, 0);
        c.closePath();
        c.fill();
        c.restore();

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = 'rgba(20, 6, 4, 0.45)';
        c.font = '800 66px serif';
        c.fillText('كاليان', cw * 0.52 + 3, 76 + 3);
        c.fillStyle = '#f3f1ee';
        c.fillText('كاليان', cw * 0.52, 76);

        c.fillStyle = '#e5dccb';
        c.font = '600 22px sans-serif';
        c.fillText('JEWELLERS', cw * 0.82, 82);
      },
    });

    const kalyanConnectorSignMat = ctx.signage.getOrCreate('algurg_kalyan_connector_sign', {
      width: 512,
      height: 160,
      roughness: 0.42,
      metalness: 0.28,
      emissiveColor: 0xfff0d8,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.95,
      draw: (c, cw, ch) => {
        drawKalyanRibbedBase(c, cw, ch);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '600 66px sans-serif';
        c.fillStyle = 'rgba(20, 6, 4, 0.5)';
        c.fillText('KALYAN', cw * 0.54 + 3, ch * 0.54 + 3);
        c.fillStyle = '#f6f4f0';
        c.fillText('KALYAN', cw * 0.54, ch * 0.54);
      },
    });

    const kalyanShowroomGlassMat = ctx.signage.getOrCreate('algurg_kalyan_showroom_bay', {
      width: 512,
      height: 384,
      roughness: 0.18,
      metalness: 0.2,
      emissiveColor: 0xfff3d4,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        // Crisp warm off-white plaster storefront surround (exact match to image_bd5c7f4c.png)
        c.fillStyle = '#e8e4df';
        c.fillRect(0, 0, cw, ch);

        // Left celebrity portrait poster bay flush near West Zone seam
        const posterBg = c.createLinearGradient(16, 26, 134, ch - 14);
        posterBg.addColorStop(0, '#e5d3c5');
        posterBg.addColorStop(1, '#c4a895');
        c.fillStyle = posterBg;
        c.fillRect(16, 26, 112, ch - 40);
        // Subtle stylized portrait silhouettes in warm gold/champagne tones
        c.fillStyle = '#8b5e46';
        c.beginPath();
        c.arc(54, 118, 22, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#a87958';
        c.fillRect(28, 144, 52, 190);
        c.fillStyle = '#6f4232';
        c.beginPath();
        c.arc(92, 144, 18, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#d4af6a';
        c.fillRect(72, 166, 44, 168);

        // Wide brightly lit gold jewelry showroom glass window
        const winGrad = c.createLinearGradient(0, 26, 0, ch - 14);
        winGrad.addColorStop(0, '#fff7e0');
        winGrad.addColorStop(0.58, '#c8b496');
        winGrad.addColorStop(0.62, '#6b3e33');
        winGrad.addColorStop(1, '#3d1e18');
        c.fillStyle = winGrad;
        c.fillRect(146, 26, cw - 162, ch - 40);

        // Glowing interior gold showcase bays & ceiling spotlights
        c.fillStyle = '#fef3c7';
        for (let sx = 176; sx < cw - 40; sx += 56) {
          c.fillRect(sx, 36, 26, 10);
          c.fillStyle = 'rgba(255, 240, 190, 0.35)';
          c.fillRect(sx - 6, 86, 40, 112);
          c.fillStyle = '#fef3c7';
        }
        // Ornate dark-maroon display plinth along lower glass edge
        c.fillStyle = '#532520';
        c.fillRect(152, ch - 110, cw - 174, 86);
        c.strokeStyle = '#c8a670';
        c.lineWidth = 3;
        c.strokeRect(158, ch - 102, cw - 186, 70);

        // Thin silver window mullions
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 4;
        c.strokeRect(146, 26, cw - 162, ch - 40);
        c.beginPath();
        c.moveTo(270, 26);
        c.lineTo(270, ch - 14);
        c.moveTo(394, 26);
        c.lineTo(394, ch - 14);
        c.stroke();
      },
    });

    const malabarSignMat = ctx.signage.getOrCreate('algurg_malabar_v2', {
      width: 768,
      height: 160,
      emissiveColor: 0xffe8b0,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.95,
      draw: (c, cw, ch) => {
        c.fillStyle = '#5c3c2e';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d6b26e';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.strokeStyle = '#e7c97c';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.5, 42, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#f3d88e';
        c.font = '900 44px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('M', cw * 0.5, ch * 0.52);

        c.font = '800 38px serif';
        c.fillText('MALABAR', cw * 0.24, 62);
        c.font = '600 20px sans-serif';
        c.fillText('GOLD & DIAMONDS', cw * 0.24, 108);

        c.font = '800 42px serif';
        c.fillText('مالابار', cw * 0.76, 62);
        c.font = '600 22px serif';
        c.fillText('للذهب والألماس', cw * 0.76, 108);
      },
    });

    const grandOutletSignMat = ctx.signage.getOrCreate('algurg_grand_outlet_v2', {
      width: 1024,
      height: 160,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 1.15,
      draw: (c, cw, ch) => {
        c.fillStyle = '#181a1f';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#2d3138';
        c.fillRect(0, 0, cw, 10);
        c.fillRect(0, ch - 10, cw, 10);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.fillText('GRAND OUTLET', cw * 0.435, ch * 0.52);

        c.save();
        c.translate(cw * 0.5, ch * 0.5);
        c.fillStyle = '#ea580c';
        c.beginPath();
        c.arc(0, 0, 44, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 7;
        c.beginPath();
        c.arc(0, 0, 26, 0.35, Math.PI * 1.65);
        c.stroke();
        c.beginPath();
        c.arc(4, 2, 13, 0.6, Math.PI * 1.8);
        c.stroke();
        c.restore();

        c.fillStyle = '#ffffff';
        c.font = '900 58px serif';
        c.textAlign = 'left';
        c.fillText('جراند اوتليت', cw * 0.565, ch * 0.52);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#050507';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.fillText('GRAND OUTLET', cw * 0.435, ch * 0.52);

        c.save();
        c.translate(cw * 0.5, ch * 0.5);
        c.fillStyle = '#ff6a1a';
        c.beginPath();
        c.arc(0, 0, 44, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#fff7ed';
        c.lineWidth = 7;
        c.beginPath();
        c.arc(0, 0, 26, 0.35, Math.PI * 1.65);
        c.stroke();
        c.restore();

        c.fillStyle = '#ffffff';
        c.font = '900 58px serif';
        c.textAlign = 'left';
        c.fillText('جراند اوتليت', cw * 0.565, ch * 0.52);
      },
    });

    const healthHubPharmacyMat = ctx.signage.getOrCreate('algurg_healthhub_pharmacy_v2', {
      width: 512,
      height: 160,
      emissiveColor: 0xe6f4ff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e5e9ee';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0f3d5e';
        c.fillRect(0, ch - 10, cw, 10);
        c.fillStyle = '#1e3a5f';
        c.font = '600 18px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Al-Futtaim', cw * 0.5, 36);
        c.font = '800 44px sans-serif';
        c.fillText('HealthHub', cw * 0.5, 80);
        c.fillStyle = '#0e7490';
        c.font = '700 24px sans-serif';
        c.fillText('Pharmacy  •  صيدلية', cw * 0.5, 124);
      },
    });

    const healthHubClinicMat = ctx.signage.getOrCreate('algurg_healthhub_clinic_v2', {
      width: 768,
      height: 160,
      emissiveColor: 0xe6f4ff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e5e9ee';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e3a5f';
        c.fillRect(0, ch - 10, cw, 10);
        c.fillStyle = '#0284c7';
        for (let a = 0; a < 8; a++) {
          const ang = (a * Math.PI) / 4;
          c.beginPath();
          c.arc(145 + Math.cos(ang) * 20, 80 + Math.sin(ang) * 20, 4.5, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#1e3a5f';
        c.font = '600 20px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('Al-Futtaim', 195, 42);
        c.font = '800 48px sans-serif';
        c.fillText('HealthHub Clinic', 195, 88);
        c.fillStyle = '#334155';
        c.font = '700 24px serif';
        c.fillText('عيادة هيلث هب', 195, 130);
      },
    });

    const clinicEntranceMat = ctx.signage.getOrCreate('algurg_clinic_entrance_v2', {
      width: 512,
      height: 160,
      emissiveColor: 0xe6f4ff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d9dfe6';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e293b';
        c.font = '700 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Clinic Entrance', cw * 0.5, 68);
        c.fillStyle = '#334155';
        c.font = '700 28px serif';
        c.fillText('مدخل العيادة', cw * 0.5, 118);
      },
    });

    // =========================================================================
    // 2. CONTINUOUS T-SHAPED PODIUM (UNBROKEN CURVED FRONT RETAIL + REAR GARAGE)
    // =========================================================================
    const podiumPoly = buildAlGurgPodiumPolygon(28);
    const fullPodiumGeo = ctx.geometries.trackUnique(
      createExtrudedFootprintGeometry(podiumPoly, podiumH, 10.0),
    );
    const fullPodiumMesh = new THREE.Mesh(fullPodiumGeo, podiumConcreteMat);
    fullPodiumMesh.castShadow = true;
    fullPodiumMesh.receiveShadow = true;
    group.add(fullPodiumMesh);

    const podiumCapGeo = ctx.geometries.trackUnique(
      createExtrudedFootprintGeometry(podiumPoly, 0.34, 10.0),
    );
    const podiumCapMesh = new THREE.Mesh(podiumCapGeo, alabasterStuccoMat);
    podiumCapMesh.position.y = podiumH;
    group.add(podiumCapMesh);

    // 2b. Curved Front Retail Storefront Strip along Amman St Service Rd (unbroken underneath all 6 receding canyon slots!)
    const retailPanels: Array<{
      lx0: number;
      lx1: number;
      signMat: THREE.Material;
      glassMat: THREE.Material;
    }> = [
      { lx0: -33.0, lx1: -23.0, signMat: kalyanSignMat, glassMat: kalyanShowroomGlassMat },
      { lx0: -22.6, lx1: -11.4, signMat: malabarSignMat, glassMat: retailGlassMat },
      { lx0: -11.0, lx1: 8.8, signMat: grandOutletSignMat, glassMat: retailGlassMat },
      { lx0: 9.2, lx1: 16.4, signMat: healthHubPharmacyMat, glassMat: retailGlassMat },
      { lx0: 16.8, lx1: 25.4, signMat: healthHubClinicMat, glassMat: retailGlassMat },
      { lx0: 25.8, lx1: 32.2, signMat: clinicEntranceMat, glassMat: mats.trioBlueGlass },
    ];
    for (const shop of retailPanels) {
      const midLx = (shop.lx0 + shop.lx1) * 0.5;
      const segW = Math.hypot(
        shop.lx1 - shop.lx0,
        sampleAlGurgFrontArc(shop.lx1).zFront - sampleAlGurgFrontArc(shop.lx0).zFront,
      );
      const arc = sampleAlGurgFrontArc(midLx);
      const shopGroup = new THREE.Group();
      shopGroup.position.set(arc.x + arc.nx * 0.35, 0, arc.zFront + arc.nz * 0.35);
      shopGroup.rotation.y = arc.yaw;

      this.addBox(ctx, shopGroup, segW - 0.15, 3.2, 0.35, mats.trioDarkGranite, 0, 1.65, 0.0, false);
      this.addBox(ctx, shopGroup, segW - 0.65, 2.75, 0.2, shop.glassMat, 0, 1.5, 0.12, false);
      const numMulls = Math.max(2, Math.round(segW / 3.4));
      for (let m = 0; m <= numMulls; m++) {
        const mx = -(segW - 0.65) * 0.5 + ((segW - 0.65) * m) / numMulls;
        this.addBox(ctx, shopGroup, 0.14, 2.85, 0.24, mats.trioAluminum, mx, 1.5, 0.16, false);
      }
      this.addBox(ctx, shopGroup, segW, 1.72, 0.42, mats.trioDarkGranite, 0, 4.18, 0.04, false);
      this.addPlane(ctx, shopGroup, segW - 0.16, 1.56, shop.signMat, 0, 4.18, 0.28, 0);

      group.add(shopGroup);
    }

    // 2b-ii. Extended 1-Story South Kalyan Jewellers Connector Bay (meets West Zone Supermarket flush & coplanar!)
    // Exact world seam computed from Three.js world matrices:
    //   South end (sx = -1.5818, sz = 0) meets Al Hawai's straight East West Zone wall flush at (265.17, 72.05)
    //   North end (sx = +1.5818, sz = 0) merges solidly into Al Gurg's South (-X) Kalyan corner at (265.54, 67.71)
    const klConnLen = 3.1636;
    const klConnNorthOverlap = 0.78;
    const klConnTotalW = klConnLen + klConnNorthOverlap;
    const klConnCenterX = klConnNorthOverlap * 0.5;
    const klConnDepth = 8.4;
    const klConnGroup = new THREE.Group();
    klConnGroup.position.set(-34.5301, 0, 11.5929);
    klConnGroup.rotation.y = -0.48167; // coplanar within 6.7° of West Zone East wall & Kalyan main storefront!

    // Solid 1-story concrete retail podium body filling the entire ground-level junction (zero gap or exposed white wall!)
    this.addBox(
      ctx,
      klConnGroup,
      klConnTotalW,
      podiumH,
      klConnDepth,
      podiumConcreteMat,
      klConnCenterX,
      podiumH * 0.5,
      -klConnDepth * 0.5,
    );
    // Signature raised light-grey concrete parapet wall crowning the 1-story Kalyan extension (exact match to image_bd5c7f4c.png!)
    const parapetH = 0.86;
    this.addBox(
      ctx,
      klConnGroup,
      klConnTotalW,
      parapetH,
      0.55,
      coolGreyPortalMat,
      klConnCenterX,
      podiumH + parapetH * 0.5 - 0.14,
      0.22,
    );
    this.addBox(
      ctx,
      klConnGroup,
      klConnTotalW,
      0.18,
      klConnDepth,
      podiumConcreteMat,
      klConnCenterX,
      podiumH + 0.09,
      -klConnDepth * 0.5,
    );
    // Vertically-ribbed bronze-maroon KALYAN fascia aligned seamlessly with the main Kalyan bay + West Zone fascia depth
    this.addBox(ctx, klConnGroup, klConnTotalW + 0.08, 1.66, 0.46, mats.trioDarkGranite, klConnCenterX, 4.18, 0.24, false);
    this.addPlane(ctx, klConnGroup, klConnLen + 0.2, 1.54, kalyanConnectorSignMat, 0.1, 4.18, 0.49, 0);
    // Warm cream storefront frame + left celebrity poster niche + bright illuminated gold jewelry showroom glass window
    this.addBox(ctx, klConnGroup, klConnLen + 0.08, 3.36, 0.28, alabasterStuccoMat, 0.04, 1.68, 0.08, false);
    this.addPlane(ctx, klConnGroup, klConnLen, 3.24, kalyanShowroomGlassMat, 0.0, 1.66, 0.24, 0);
    group.add(klConnGroup);

    // 2c. Extended Street 24 Rear Covered Parking Podium, White DEWA Louver Ribbon,
    //     Freestanding Pedestrian Portal Archway, North Ramp Portal (bordering Dar Al Sahil),
    //     and South Driveway + Recessed Basement Ramp (bordering Al Hawai Twin Towers)
    //     Aligned parallel to Street 24 facing Dubai Carmel School (+Z in rearPodiumGroup faces Street 24;
    //     -X runs North toward Dar Al Sahil; +X runs South toward Al Hawai Twin Towers).
    const rearPodiumGroup = new THREE.Group();
    rearPodiumGroup.position.set(0.5, 0, -35.6);
    rearPodiumGroup.rotation.y = Math.atan2(0.306, -0.952); // 2.83059 rad — exact parallel to Street 24!

    // Helper: crisp red-and-white striped boom barrier + dark grey motorized pedestal
    const addBoomGate = (
      parent: THREE.Group,
      pedX: number,
      pedZ: number,
      barLen: number,
      dir: 1 | -1,
    ) => {
      this.addBox(ctx, parent, 0.34, 1.08, 0.34, mats.trioDarkGranite, pedX, 0.54, pedZ, false);
      this.addBox(ctx, parent, 0.38, 0.08, 0.38, mats.chromeTrim, pedX, 1.09, pedZ, false);
      const barCenterX = pedX + dir * (barLen * 0.5 + 0.14);
      this.addBox(ctx, parent, barLen, 0.075, 0.065, mats.barrierWhite, barCenterX, 0.96, pedZ, false);
      const stripeCount = Math.max(2, Math.floor(barLen / 0.85));
      for (let i = 0; i < stripeCount; i++) {
        const sx = pedX + dir * (0.45 + i * 0.85);
        if (Math.abs(sx - pedX) < barLen) {
          this.addBox(ctx, parent, 0.36, 0.082, 0.072, mats.barrierRed, sx, 0.96, pedZ, false);
        }
      }
    };

    // 2c-i. Main Extended 1-Story Covered Parking Podium Mass & Roof Deck (rx = -12.6 .. +6.4)
    // Reaches close to Street 24 just like Dar Al Sahil's parking podium right beside it,
    // and connects solidly back into Al Gurg 212's rear T-stem with zero aerial gaps!
    const extPodW = 19.0; // rx = -12.6 .. +6.4 (26.2m world frontage)
    const extPodCenterX = -3.1;
    const extPodDepth = 13.8; // rz = 0.0 .. -13.8 (merges cleanly into rear T-stem!)
    this.addBox(
      ctx,
      rearPodiumGroup,
      extPodW,
      podiumH,
      extPodDepth,
      rearPrecastConcreteMat,
      extPodCenterX,
      podiumH * 0.5,
      -extPodDepth * 0.5,
    );
    // Secondary back deck bridging solidly over the North garage entry & rear T-stem while
    // stopping cleanly at the left edge of the freestanding pedestrian archway (rx = +6.4)
    // so looking through the archway stays open to the shaded courtyard walkway!
    this.addBox(
      ctx,
      rearPodiumGroup,
      24.7,
      podiumH,
      9.4,
      podiumConcreteMat,
      -5.95,
      podiumH * 0.5,
      -11.9,
    );
    // Crisp parapet coping border crowning the extended concrete parking podium roof
    this.addBox(
      ctx,
      rearPodiumGroup,
      extPodW + 0.14,
      0.24,
      0.42,
      coolGreyPortalMat,
      extPodCenterX,
      podiumH + 0.12,
      -0.18,
      false,
    );
    this.addBox(
      ctx,
      rearPodiumGroup,
      0.42,
      0.24,
      extPodDepth,
      coolGreyPortalMat,
      -12.6 + 0.18,
      podiumH + 0.12,
      -extPodDepth * 0.5,
      false,
    );

    // Subtle concrete base plinth along the front Street 24 wall
    this.addBox(
      ctx,
      rearPodiumGroup,
      extPodW + 0.06,
      0.22,
      0.14,
      coolGreyPortalMat,
      extPodCenterX,
      0.11,
      0.04,
      false,
    );

    // 2c-ii. Wide Continuous White Horizontal-Louvered DEWA Substation / Garage Grille Ribbon
    // Spans the North-Center half of the extended podium wall (rx = -11.5 .. +0.3, 16.3m world!)
    const dewaW = 11.8;
    const dewaH = 3.28;
    const dewaCenterX = -5.6;
    this.addBox(
      ctx,
      rearPodiumGroup,
      dewaW + 0.16,
      dewaH + 0.14,
      0.16,
      coolGreyPortalMat,
      dewaCenterX,
      dewaH * 0.5 + 0.06,
      0.04,
      false,
    );
    this.addPlane(
      ctx,
      rearPodiumGroup,
      dewaW,
      dewaH,
      rearDewaLouverWallMat,
      dewaCenterX,
      dewaH * 0.5 + 0.06,
      0.135,
      0,
    );

    // Red-brick interlocking sidewalk / angled parking apron directly in front of the extended podium wall
    this.addBox(
      ctx,
      rearPodiumGroup,
      extPodW + 3.2,
      0.07,
      2.55,
      rearBrickApronMat,
      extPodCenterX + 1.5,
      0.035,
      1.28,
      false,
    );
    // Low concrete parking wheel stops seated along the brick apron near the wall
    for (const wx of [-10.0, -6.4, -2.8, 0.8, 4.0]) {
      this.addBox(ctx, rearPodiumGroup, 0.95, 0.11, 0.16, mats.trioDarkGranite, wx, 0.11, 0.34, false);
    }

    // Small white electrical box, tiny red strobe indicator, and grey municipal charity donation bin
    // sitting against the solid concrete wall section right beside the freestanding archway
    this.addBox(ctx, rearPodiumGroup, 0.42, 0.62, 0.12, alabasterStuccoMat, 2.75, 1.95, 0.06, false);
    this.addBox(ctx, rearPodiumGroup, 0.12, 0.12, 0.1, mats.barrierRed, 2.95, 2.42, 0.07, false);
    // Charity / clothing donation bin
    this.addBox(ctx, rearPodiumGroup, 1.12, 1.38, 0.86, coolGreyPortalMat, 4.45, 0.75, 0.54, false);
    this.addBox(ctx, rearPodiumGroup, 0.84, 0.36, 0.12, mats.trioDarkGranite, 4.45, 1.06, 0.96, false);
    this.addBox(ctx, rearPodiumGroup, 1.18, 0.1, 0.92, mats.trioAluminum, 4.45, 1.46, 0.54, false);

    // 2c-iii. Monumental Freestanding Off-White Rectangular Pedestrian Portal Archway (rx = +6.4 .. +9.2)
    // Slightly taller & proud of the adjoining smooth grey concrete wall, with true open walk-through cutout
    const archH = podiumH + 0.36;
    const archDepth = 1.18;
    const archCenterX = 7.8;
    const archZ = -0.35;
    // Left pier, right pier, and deep top lintel framing a crisp open courtyard entrance
    this.addBox(ctx, rearPodiumGroup, 0.68, archH, archDepth, alabasterStuccoMat, 6.74, archH * 0.5, archZ);
    this.addBox(ctx, rearPodiumGroup, 0.68, archH, archDepth, alabasterStuccoMat, 8.86, archH * 0.5, archZ);
    this.addBox(
      ctx,
      rearPodiumGroup,
      2.8,
      1.18,
      archDepth,
      alabasterStuccoMat,
      archCenterX,
      archH - 0.59,
      archZ,
    );
    // Paved pedestrian walkway passing through the archway into Al Gurg's shaded courtyard
    this.addBox(
      ctx,
      rearPodiumGroup,
      2.4,
      0.06,
      11.5,
      rearPaverDrivewayMat,
      archCenterX,
      0.03,
      -5.4,
      false,
    );

    // 2c-iv. North Parking Ramp Portal Bordering Dar Al Sahil (rx = -18.4 .. -12.6)
    // Dark grey interlocking paver driveway, black-and-yellow curb, red/white boom barrier,
    // overhead white height-limit bar, and recessed dark garage entry under white louvered transom!
    const northRampCenterX = -15.5;
    const northRampW = 5.6;
    this.addBox(
      ctx,
      rearPodiumGroup,
      northRampW,
      0.07,
      15.4,
      rearPaverDrivewayMat,
      northRampCenterX,
      0.035,
      -5.2,
      false,
    );
    // Yellow-and-black striped concrete curb running along the Dar Al Sahil side of the North ramp
    this.addBox(
      ctx,
      rearPodiumGroup,
      0.34,
      0.26,
      10.8,
      hazardCurbMat,
      -18.1,
      0.15,
      -4.2,
      false,
    );
    // Low retaining cheek wall on the Dar Al Sahil edge of the ramp
    this.addBox(
      ctx,
      rearPodiumGroup,
      0.32,
      1.75,
      9.6,
      rearPrecastConcreteMat,
      -18.3,
      0.88,
      -5.4,
    );
    // Recessed light-grey concrete North garage entry frame with dark mouth & white horizontal-louver transom
    this.addBox(ctx, rearPodiumGroup, 5.8, podiumH, 1.3, rearPrecastConcreteMat, northRampCenterX, podiumH * 0.5, -7.2);
    this.addBox(ctx, rearPodiumGroup, 4.1, 3.05, 1.45, mats.trioDarkGranite, northRampCenterX, 1.54, -7.25, false);
    this.addBox(ctx, rearPodiumGroup, 4.2, 0.92, 0.22, whiteLouverGateMat, northRampCenterX, 3.68, -6.5, false);
    // Overhead white steel clearance gantry spanning the North ramp lane
    this.addBox(ctx, rearPodiumGroup, 0.14, 2.95, 0.14, alabasterStuccoMat, -18.0, 1.48, -2.1, false);
    this.addBox(ctx, rearPodiumGroup, 0.14, 2.95, 0.14, alabasterStuccoMat, -12.8, 1.48, -2.1, false);
    this.addBox(ctx, rearPodiumGroup, 5.35, 0.14, 0.14, alabasterStuccoMat, -15.4, 2.92, -2.1, false);
    // Motorized boom barrier at the North ramp entry
    addBoomGate(rearPodiumGroup, -13.15, -0.65, 4.35, -1);

    // 2c-v. South Utility Wall (Twin Red Fire Cabinets), Convex Mirror, Louvered Kiosk & Surface Parking Driveway
    //       (rx = +9.2 .. +14.6 — exact match to Carmel School South Street View!)
    // Half-height smooth light-grey concrete wall with twin red fire-hose cabinets
    this.addBox(ctx, rearPodiumGroup, 2.05, 2.05, 0.44, rearPrecastConcreteMat, 10.22, 1.025, -0.15);
    this.addPlane(ctx, rearPodiumGroup, 1.02, 0.72, fireCabinetMat, 10.18, 1.32, 0.085, 0);
    // Convex orange-rimmed traffic safety mirror mounted on steel post above the low wall corner
    this.addCylinder(ctx, rearPodiumGroup, 0.04, 0.045, 0.85, mats.chromeTrim, 11.1, 2.35, -0.15, 8, false);
    const mirrorRim = this.addCylinder(
      ctx,
      rearPodiumGroup,
      0.34,
      0.34,
      0.08,
      mats.barrierRed,
      11.1,
      2.75,
      -0.06,
      14,
      false,
    );
    mirrorRim.rotation.x = Math.PI * 0.5;
    mirrorRim.rotation.z = -0.25;
    const mirrorGlass = this.addCylinder(
      ctx,
      rearPodiumGroup,
      0.29,
      0.29,
      0.09,
      mats.chromeTrim,
      11.1,
      2.75,
      -0.05,
      14,
      false,
    );
    mirrorGlass.rotation.x = Math.PI * 0.5;
    mirrorGlass.rotation.z = -0.25;

    // Square white-painted concrete utility kiosk with white horizontal-louvered vent panel behind low wall
    this.addBox(ctx, rearPodiumGroup, 2.15, 3.38, 2.6, alabasterStuccoMat, 10.75, 1.69, -1.85);
    this.addBox(ctx, rearPodiumGroup, 1.45, 1.55, 0.12, whiteLouverGateMat, 10.85, 1.68, -0.52, false);

    // South surface parking driveway apron + boom barrier + white steel clearance gantry (rx = +11.4 .. +14.6)
    this.addBox(
      ctx,
      rearPodiumGroup,
      3.5,
      0.07,
      15.0,
      rearPaverDrivewayMat,
      13.0,
      0.035,
      -5.0,
      false,
    );
    addBoomGate(rearPodiumGroup, 11.55, 0.15, 2.95, 1);
    // White tubular steel clearance gantry framing the South driveway
    this.addBox(ctx, rearPodiumGroup, 0.13, 2.9, 0.13, alabasterStuccoMat, 11.8, 1.45, -1.65, false);
    this.addBox(ctx, rearPodiumGroup, 0.13, 2.9, 0.13, alabasterStuccoMat, 14.45, 1.45, -1.65, false);
    this.addBox(ctx, rearPodiumGroup, 2.8, 0.13, 0.13, alabasterStuccoMat, 13.12, 2.86, -1.65, false);

    // 2c-vi. Recessed Basement Parking Ramp Bordering Al Hawai Twin Towers (rx = +14.6 .. +19.6)
    // Downward-sloping ramp flanked by black-and-yellow striped curbs, concrete side walls,
    // twin red-and-white boom barriers on dark grey pedestals, and medium slate-grey upper screen wall!
    const southRampCenterX = 17.15;
    const southRampW = 4.9;
    // Paved entrance apron & curb along Street 24 edge
    this.addBox(
      ctx,
      rearPodiumGroup,
      southRampW + 0.5,
      0.07,
      2.65,
      rearPaverDrivewayMat,
      southRampCenterX,
      0.035,
      1.25,
      false,
    );
    this.addBox(
      ctx,
      rearPodiumGroup,
      southRampW + 0.5,
      0.16,
      0.28,
      hazardCurbMat,
      southRampCenterX,
      0.08,
      2.52,
      false,
    );
    // Downward-sloping recessed ramp floor + shaded dark basement garage mouth
    const rampFloor = this.addBox(
      ctx,
      rearPodiumGroup,
      southRampW - 0.5,
      0.16,
      9.4,
      mats.asphalt,
      southRampCenterX,
      -0.65,
      -4.5,
      false,
    );
    rampFloor.rotation.x = -0.15;
    // Left & right concrete retaining cheek walls framing the recessed basement ramp
    this.addBox(ctx, rearPodiumGroup, 0.42, 2.95, 9.6, alabasterStuccoMat, 14.78, 1.48, -4.6);
    this.addBox(ctx, rearPodiumGroup, 0.42, 2.45, 9.6, rearPrecastConcreteMat, 19.52, 1.22, -4.6);
    // Yellow-and-black striped concrete hazard curbs running down both sides of the ramp
    for (const cx of [15.12, 19.18]) {
      const sideCurb = this.addBox(ctx, rearPodiumGroup, 0.24, 0.26, 8.8, hazardCurbMat, cx, -0.25, -4.4, false);
      sideCurb.rotation.x = -0.15;
    }
    // Recessed dark basement portal + concrete lintel + medium slate-grey upper screen wall behind the ramp
    this.addBox(ctx, rearPodiumGroup, 5.1, 2.65, 1.2, mats.trioDarkGranite, southRampCenterX, 1.32, -9.2, false);
    this.addBox(ctx, rearPodiumGroup, 5.4, 2.6, 1.4, coolGreyPortalMat, southRampCenterX, 3.85, -9.1);
    this.addBox(ctx, rearPodiumGroup, 5.48, 0.22, 1.5, rearPrecastConcreteMat, southRampCenterX, 5.2, -9.1, false);
    // Twin motorized boom barriers guarding both lanes at the top of the basement ramp
    addBoomGate(rearPodiumGroup, 15.1, 0.12, 1.85, 1);
    addBoomGate(rearPodiumGroup, 19.2, 0.12, 1.85, -1);

    // Iconic angled UAE Flag mounted above the North corner of Al Gurg's extended Street 24 podium
    const rearFlagPole = this.addCylinder(
      ctx,
      rearPodiumGroup,
      0.035,
      0.04,
      2.6,
      mats.chromeTrim,
      -12.1,
      podiumH + 1.0,
      -0.35,
      8,
      false,
    );
    rearFlagPole.rotation.z = 0.32;
    rearFlagPole.rotation.x = 0.22;
    const rearFlag = this.addPlane(
      ctx,
      rearPodiumGroup,
      1.35,
      0.72,
      mats.uaeFlag,
      -12.6,
      podiumH + 1.85,
      -0.12,
      0.25,
    );
    rearFlag.rotation.z = 0.08;

    group.add(rearPodiumGroup);

    // =========================================================================
    // 3. RECESSED CURVED BACK SPINE + 6 OPEN-SKY FRONT RECEDING CANYON SLOTS
    //    + 7 PROJECTING CURVED FRONT FINGERS + 2-STEPPED REAR CORNER RETURNS
    // =========================================================================
    // 3a. Recessed Curved Backing Spine (starts a full 4.1m BEHIND `zFront`, leaving all 6 front slots TRUE 3D canyons!)
    const slotBackOff = -AL_GURG_PLAN.frontSlotDepth;
    const centerSpineH = mainTowerH - 1.05; // Slightly lower than fingers so sky notches dip cleanly into each receding slot!
    const wingSpineH = wingTowerH - 0.95;

    const curvedCenterSpinePoly = createCurvedBarSlicePolygon(-23.1, 23.1, slotBackOff, 0.0, 22);
    const curvedCenterSpineGeo = ctx.geometries.trackUnique(
      createExtrudedFootprintGeometry(curvedCenterSpinePoly, centerSpineH, 12.0),
    );
    const curvedCenterSpineMesh = new THREE.Mesh(curvedCenterSpineGeo, alabasterStuccoMat);
    curvedCenterSpineMesh.position.y = podiumH;
    curvedCenterSpineMesh.castShadow = true;
    curvedCenterSpineMesh.receiveShadow = true;
    group.add(curvedCenterSpineMesh);

    const curvedCenterSpineCapGeo = ctx.geometries.trackUnique(
      createExtrudedFootprintGeometry(curvedCenterSpinePoly, 0.22, 12.0),
    );
    const curvedCenterSpineCap = new THREE.Mesh(curvedCenterSpineCapGeo, coolGreyPortalMat);
    curvedCenterSpineCap.position.y = podiumH + centerSpineH;
    group.add(curvedCenterSpineCap);

    // Outer wing recessed curved spines (Slots 1 & 6 sit between 10-story outer wings and 12-story inner fingers!)
    for (const [x0, x1] of [
      [-32.9, -22.9],
      [22.9, 32.9],
    ] as const) {
      const wingPoly = createCurvedBarSlicePolygon(x0, x1, slotBackOff, 0.0, 8);
      const wingGeo = ctx.geometries.trackUnique(
        createExtrudedFootprintGeometry(wingPoly, wingSpineH, 12.0),
      );
      const wingMesh = new THREE.Mesh(wingGeo, alabasterStuccoMat);
      wingMesh.position.y = podiumH;
      wingMesh.castShadow = true;
      wingMesh.receiveShadow = true;
      group.add(wingMesh);

      const wingCapGeo = ctx.geometries.trackUnique(
        createExtrudedFootprintGeometry(wingPoly, 0.22, 12.0),
      );
      const wingCap = new THREE.Mesh(wingCapGeo, coolGreyPortalMat);
      wingCap.position.y = podiumH + wingSpineH;
      group.add(wingCap);
    }

    // 3b. Recessed Back-Wall Twin Dark-Blue Window Columns Inside ALL 6 Front Receding Canyon Slots!
    for (const slot of AL_GURG_FRONT_SLOTS) {
      const midLx = (slot.lx0 + slot.lx1) * 0.5;
      const slotW = Math.hypot(
        slot.lx1 - slot.lx0,
        sampleAlGurgFrontArc(slot.lx1).zFront - sampleAlGurgFrontArc(slot.lx0).zFront,
      );
      const arc = sampleAlGurgFrontArc(midLx);
      const slotH = slot.floors === 10 ? wingSpineH - 0.15 : centerSpineH - 0.15;
      const slotMat = slot.floors === 10 ? slotWindows10Mat : slotWindows12Mat;

      const slotGroup = new THREE.Group();
      // Place right on the recessed curved spine outer surface (`zFront - frontSlotDepth + 0.08`)
      slotGroup.position.set(
        arc.x - arc.nx * (AL_GURG_PLAN.frontSlotDepth - 0.12),
        0,
        arc.zFront - arc.nz * (AL_GURG_PLAN.frontSlotDepth - 0.12),
      );
      slotGroup.rotation.y = arc.yaw;

      // Recessed canyon back wall with twin dark-blue 2-pane window columns + natural canyon AO shading
      this.addPlane(
        ctx,
        slotGroup,
        slotW + 0.35,
        slotH - 0.3,
        slotMat,
        0,
        podiumH + slotH * 0.5,
        0.04,
        0,
      );
      group.add(slotGroup);
    }

    // 3c. Helper to add a crisp stacked recessed balcony column (`wallZ` = exact outer backing wall surface!)
    const addBalconyStack = (
      parent: THREE.Group,
      cx: number,
      wallZ: number,
      bayW: number,
      floors: number,
      facingSign: 1 | -1,
      balconyDepth = 1.22,
      addGreeneryOnMidFloor = false,
    ) => {
      for (let f = 0; f < floors; f++) {
        const ySlab = podiumH + f * fH + 0.35;
        // Recessed 3-pane dark-blue sliding glass balcony doors (sits cleanly 0.05m proud of wallZ!)
        this.addPlane(
          ctx,
          parent,
          bayW - 0.28,
          fH - 0.42,
          balconyDoorsMat,
          cx,
          ySlab + (fH - 0.28) * 0.5 + 0.06,
          wallZ + facingSign * 0.05,
          facingSign === 1 ? 0 : Math.PI,
        );
        // Projecting white architectural balcony floor slab extending outward from wallZ
        this.addBox(
          ctx,
          parent,
          bayW + 0.14,
          0.28,
          balconyDepth,
          alabasterStuccoMat,
          cx,
          ySlab,
          wallZ + facingSign * (balconyDepth * 0.5),
          false,
        );
        // Crisp white vertical side balcony divider fins creating true shadowed balcony alcoves
        for (const finSide of [-1, 1] as const) {
          this.addBox(
            ctx,
            parent,
            0.2,
            fH - 0.14,
            balconyDepth * 0.88,
            alabasterStuccoMat,
            cx + finSide * (bayW * 0.5 - 0.04),
            ySlab + (fH - 0.14) * 0.5,
            wallZ + facingSign * (balconyDepth * 0.44),
            false,
          );
        }
        // Translucent frosted pale sea-green glass balustrade at outer slab edge
        const railZ = wallZ + facingSign * (balconyDepth - 0.08);
        this.addBox(
          ctx,
          parent,
          bayW - 0.14,
          0.98,
          0.08,
          seaGreenGlassMat,
          cx,
          ySlab + 0.62,
          railZ,
          false,
        );
        // Sleek brushed silver top handrail
        this.addBox(
          ctx,
          parent,
          bayW - 0.1,
          0.06,
          0.1,
          mats.chromeTrim,
          cx,
          ySlab + 1.13,
          railZ,
          false,
        );
        // Lush potted balcony greenery on Floor 4 (matching Screenshot_2026-12-09-13-22-44-459!)
        if (addGreeneryOnMidFloor && f === 3) {
          this.addBox(
            ctx,
            parent,
            bayW * 0.78,
            0.62,
            0.44,
            mats.treeFoliage,
            cx,
            ySlab + 0.58,
            railZ - facingSign * 0.32,
            false,
          );
        }
      }
      // Top roof slab capping the balcony stack
      const yTop = podiumH + floors * fH + 0.38;
      this.addBox(
        ctx,
        parent,
        bayW + 0.18,
        0.34,
        balconyDepth,
        alabasterStuccoMat,
        cx,
        yTop,
        wallZ + facingSign * (balconyDepth * 0.5),
        false,
      );
    };

    // 3d. 7 Projecting Front Residential Fingers Separated by the 6 Deep Open-Sky Canyon Slots!
    interface FrontFingerSpec {
      lx0: number;
      lx1: number;
      floors: number;
      height: number;
      protrude: number;
      style: 'grey_portal' | 'white_balcony' | 'grey_center_crown';
      greenery?: boolean;
    }
    const frontFingers: FrontFingerSpec[] = [
      { lx0: -33.0, lx1: -25.4, floors: wingFloors, height: wingTowerH, protrude: 0.25, style: 'grey_portal' },
      { lx0: -23.0, lx1: -15.6, floors: mainFloors, height: mainTowerH, protrude: 0.15, style: 'white_balcony' },
      { lx0: -13.2, lx1: -6.0, floors: mainFloors, height: mainTowerH, protrude: 0.15, style: 'white_balcony', greenery: true },
      { lx0: -3.7, lx1: 3.7, floors: mainFloors, height: centerCrownH, protrude: 0.9, style: 'grey_center_crown', greenery: true },
      { lx0: 6.0, lx1: 13.2, floors: mainFloors, height: mainTowerH, protrude: 0.15, style: 'white_balcony', greenery: true },
      { lx0: 15.6, lx1: 23.0, floors: mainFloors, height: mainTowerH, protrude: 0.15, style: 'white_balcony' },
      { lx0: 25.4, lx1: 33.0, floors: wingFloors, height: wingTowerH, protrude: 0.25, style: 'grey_portal' },
    ];

    for (const finger of frontFingers) {
      const midLx = (finger.lx0 + finger.lx1) * 0.5;
      const width = Math.hypot(
        finger.lx1 - finger.lx0,
        sampleAlGurgFrontArc(finger.lx1).zFront - sampleAlGurgFrontArc(finger.lx0).zFront,
      );
      const arc = sampleAlGurgFrontArc(midLx);
      const bayGroup = new THREE.Group();
      bayGroup.position.set(arc.x, 0, arc.zFront);
      bayGroup.rotation.y = arc.yaw;

      // Each finger projects cleanly forward from the recessed back spine (`-frontSlotDepth - 0.35`) to `wallFaceZ`,
      // creating a TRUE ~4.1m–5.0m deep canyon slot on BOTH sides of every finger!
      const backAnchorZ = -AL_GURG_PLAN.frontSlotDepth - 0.35;
      const wallFaceZ = finger.protrude - 0.35;
      const fingerDepth = wallFaceZ - backAnchorZ;
      const bodyCenterZ = (wallFaceZ + backAnchorZ) * 0.5;
      const isGrey = finger.style === 'grey_portal' || finger.style === 'grey_center_crown';

      // Main projecting finger volume (with exposed shaded side return walls inside the canyon slots!)
      this.addBox(
        ctx,
        bayGroup,
        width,
        finger.height,
        fingerDepth,
        isGrey ? coolGreyPortalMat : alabasterStuccoMat,
        0,
        podiumH + finger.height * 0.5,
        bodyCenterZ,
      );

      // Crisp cool-grey parapet coping trim capping each projecting finger for unmistakable top-down slotted silhouette!
      this.addBox(
        ctx,
        bayGroup,
        width + 0.14,
        0.24,
        fingerDepth + 0.14,
        coolGreyPortalMat,
        0,
        podiumH + finger.height + 0.12,
        bodyCenterZ,
        false,
      );

      if (finger.style === 'grey_portal' || finger.style === 'grey_center_crown') {
        const frameThick = finger.style === 'grey_center_crown' ? 0.96 : 0.9;
        const crownH = finger.style === 'grey_center_crown' ? 2.75 : 1.55;
        // Bold projecting Cool-Grey U-Shaped Architectural Portal Frame (left pilaster + right pilaster + thick crown lintel)
        for (const side of [-1, 1] as const) {
          this.addBox(
            ctx,
            bayGroup,
            frameThick,
            finger.height,
            1.48,
            coolGreyPortalMat,
            side * (width * 0.5 - frameThick * 0.5),
            podiumH + finger.height * 0.5,
            wallFaceZ + 0.64,
          );
        }
        this.addBox(
          ctx,
          bayGroup,
          width + 0.1,
          crownH,
          1.54,
          coolGreyPortalMat,
          0,
          podiumH + finger.height - crownH * 0.5,
          wallFaceZ + 0.66,
        );

        // Recessed crisp white balconies inside the grey portal frame
        const innerW = width - frameThick * 2 - 0.16;
        addBalconyStack(
          bayGroup,
          0,
          wallFaceZ,
          innerW,
          finger.floors,
          1,
          1.22,
          Boolean(finger.greenery),
        );
      } else {
        // Warm off-white alabaster balcony finger with deep recessed 3-pane sliding glass doors & full-width sea-green balconies
        const balW = width - 0.92;
        addBalconyStack(
          bayGroup,
          0,
          wallFaceZ,
          balW,
          finger.floors,
          1,
          1.24,
          Boolean(finger.greenery),
        );
        // Clean outer vertical alabaster edge piers framing the balcony stack and returning sharply into the canyon slot
        for (const side of [-1, 1] as const) {
          this.addBox(
            ctx,
            bayGroup,
            0.48,
            finger.height,
            1.28,
            alabasterStuccoMat,
            side * (width * 0.5 - 0.24),
            podiumH + finger.height * 0.5,
            wallFaceZ + 0.54,
            false,
          );
        }
        // Crisp projecting top parapet brow across the alabaster finger
        this.addBox(
          ctx,
          bayGroup,
          width + 0.1,
          0.95,
          1.36,
          alabasterStuccoMat,
          0,
          podiumH + finger.height - 0.45,
          wallFaceZ + 0.58,
          false,
        );
      }

      group.add(bayGroup);
    }

    // 3e. Back Side of Curved Front Bar: Symmetrical 2-Stepped Hatched Rear Corner Blocks + Inner Courtyard Balconies!
    // Matches the two hatched rear stepped projections on IMG_20261209_132420 + courtyard background in 13-21-42!
    for (const side of [-1, 1] as const) {
      // Outer wider rear return step (lx = ±32.8 .. ±26.8, protrudes 3.1m rearward from zBack)
      const outerMidLx = side * 29.8;
      const outerArc = sampleAlGurgFrontArc(outerMidLx);
      const outerStepGroup = new THREE.Group();
      outerStepGroup.position.set(outerArc.x, 0, outerArc.zBack);
      outerStepGroup.rotation.y = outerArc.yaw;
      const outerD = AL_GURG_PLAN.rearStepOuterDepth;
      this.addBox(
        ctx,
        outerStepGroup,
        6.0,
        wingTowerH,
        outerD + 0.5,
        alabasterStuccoMat,
        0,
        podiumH + wingTowerH * 0.5,
        -outerD * 0.5 + 0.25,
      );
      this.addBox(
        ctx,
        outerStepGroup,
        6.16,
        0.24,
        outerD + 0.64,
        coolGreyPortalMat,
        0,
        podiumH + wingTowerH + 0.12,
        -outerD * 0.5 + 0.25,
        false,
      );
      addBalconyStack(outerStepGroup, 0, -outerD, 4.9, wingFloors, -1, 1.05, false);
      group.add(outerStepGroup);

      // Inner smaller rear step right beside it (lx = ±26.8 .. ±23.4, protrudes 1.45m rearward from zBack)
      const innerMidLx = side * 25.1;
      const innerArc = sampleAlGurgFrontArc(innerMidLx);
      const innerStepGroup = new THREE.Group();
      innerStepGroup.position.set(innerArc.x, 0, innerArc.zBack);
      innerStepGroup.rotation.y = innerArc.yaw;
      const innerD = AL_GURG_PLAN.rearStepInnerDepth;
      const innerStepH = wingTowerH + 2.4;
      this.addBox(
        ctx,
        innerStepGroup,
        3.6,
        innerStepH,
        innerD + 0.5,
        alabasterStuccoMat,
        0,
        podiumH + innerStepH * 0.5,
        -innerD * 0.5 + 0.25,
      );
      this.addBox(
        ctx,
        innerStepGroup,
        3.74,
        0.24,
        innerD + 0.64,
        coolGreyPortalMat,
        0,
        podiumH + innerStepH + 0.12,
        -innerD * 0.5 + 0.25,
        false,
      );
      this.addPlane(
        ctx,
        innerStepGroup,
        1.6,
        innerStepH - 1.2,
        blueStairwellStripMat,
        0,
        podiumH + innerStepH * 0.5,
        -innerD - 0.06,
        Math.PI,
      );
      group.add(innerStepGroup);

      // Recessed white courtyard balcony stacks lining the inner curved wall of the front bar (far-left in Photo 3!)
      for (const courtLx of [side * 19.0, side * 11.4]) {
        const cArc = sampleAlGurgFrontArc(courtLx);
        const courtGroup = new THREE.Group();
        courtGroup.position.set(cArc.x, 0, cArc.zBack);
        courtGroup.rotation.y = cArc.yaw;
        addBalconyStack(courtGroup, 0, -0.04, 6.4, mainFloors - 1, -1, 1.08, false);
        group.add(courtGroup);
      }
    }

    // =========================================================================
    // 4. REAR PERPENDICULAR MULTI-STEPPED NOTCHED T-STEM (EAST ST & COURTYARD!)
    //    Exact match to IMG_20261209_132420 + Photo 3 (Screenshot_2026-12-09-13-21-42)
    // =========================================================================
    // 4a. Connector Neck (lz = -4.4 .. +4.8, half-width = 4.6m)
    const neckD = 9.2;
    const neckZ = 0.2;
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.neckHalfWidth * 2,
      mainTowerH,
      neckD,
      alabasterStuccoMat,
      0,
      podiumH + mainTowerH * 0.5,
      neckZ,
    );
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.neckHalfWidth * 2 + 0.22,
      0.24,
      neckD + 0.18,
      coolGreyPortalMat,
      0,
      podiumH + mainTowerH + 0.12,
      neckZ,
      false,
    );

    // 4b. Intermediate Transition Shoulder Step (lz = -6.8 .. -4.4, half-width = 6.7m — exact little step on new sketch!)
    const shoulderD = Math.abs(AL_GURG_PLAN.shoulderEndZ - AL_GURG_PLAN.neckEndZ); // 2.4m
    const shoulderZ = (AL_GURG_PLAN.neckEndZ + AL_GURG_PLAN.shoulderEndZ) * 0.5; // -5.6
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.shoulderHalfWidth * 2,
      mainTowerH - 0.5,
      shoulderD + 0.4,
      alabasterStuccoMat,
      0,
      podiumH + (mainTowerH - 0.5) * 0.5,
      shoulderZ,
    );
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.shoulderHalfWidth * 2 + 0.22,
      0.24,
      shoulderD + 0.54,
      coolGreyPortalMat,
      0,
      podiumH + mainTowerH - 0.38,
      shoulderZ,
      false,
    );
    for (const side of [-1, 1] as const) {
      this.addPlane(
        ctx,
        group,
        1.45,
        mainTowerH - 1.6,
        blueStairwellStripMat,
        side * (AL_GURG_PLAN.shoulderHalfWidth + 0.06),
        podiumH + (mainTowerH - 0.5) * 0.5,
        shoulderZ,
        side === 1 ? Math.PI / 2 : -Math.PI / 2,
      );
    }

    // 4c. Projecting Mid-Stem Balcony Wings (lz = -13.2 .. -6.8, half-width = 10.3m — exact courtyard wing in Photo 3!)
    const midWingD = Math.abs(AL_GURG_PLAN.midWingEndZ - AL_GURG_PLAN.shoulderEndZ); // 6.4m
    const midWingZ = (AL_GURG_PLAN.shoulderEndZ + AL_GURG_PLAN.midWingEndZ) * 0.5; // -10.0
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.midWingHalfWidth * 2,
      mainTowerH,
      midWingD,
      alabasterStuccoMat,
      0,
      podiumH + mainTowerH * 0.5,
      midWingZ,
    );
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.midWingHalfWidth * 2 + 0.24,
      0.24,
      midWingD + 0.24,
      coolGreyPortalMat,
      0,
      podiumH + mainTowerH + 0.12,
      midWingZ,
      false,
    );

    // 4d. Deep Narrow Rear Receding Side Notches (lz = -16.4 .. -13.2, half-width = 5.8m -> 4.5m deep canyon notch!)
    const rearNotchD = Math.abs(AL_GURG_PLAN.rearNotchEndZ - AL_GURG_PLAN.midWingEndZ); // 3.2m
    const rearNotchZ = (AL_GURG_PLAN.midWingEndZ + AL_GURG_PLAN.rearNotchEndZ) * 0.5; // -14.8
    const rearNotchH = mainTowerH - 0.9;
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.notchInnerHalfWidth * 2,
      rearNotchH,
      rearNotchD + 0.6,
      alabasterStuccoMat,
      0,
      podiumH + rearNotchH * 0.5,
      rearNotchZ,
    );
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.notchInnerHalfWidth * 2 + 0.2,
      0.22,
      rearNotchD + 0.6,
      coolGreyPortalMat,
      0,
      podiumH + rearNotchH + 0.11,
      rearNotchZ,
      false,
    );

    // Balconies on BOTH mid-stem wings + recessed twin dark-blue window columns inside BOTH deep side notches!
    for (const side of [-1, 1] as const) {
      const flankGroup = new THREE.Group();
      flankGroup.position.set(side * AL_GURG_PLAN.midWingHalfWidth, 0, midWingZ);
      flankGroup.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
      addBalconyStack(flankGroup, 0, 0.0, midWingD - 0.85, mainFloors, 1, 1.18, false);
      group.add(flankGroup);

      // Deep side-notch back wall with twin dark-blue 2-pane corridor/stairwell windows (inside the 4.5m notch!)
      this.addPlane(
        ctx,
        group,
        rearNotchD - 0.1,
        rearNotchH - 0.4,
        slotWindows12Mat,
        side * (AL_GURG_PLAN.notchInnerHalfWidth + 0.06),
        podiumH + rearNotchH * 0.5,
        rearNotchZ,
        side === 1 ? Math.PI / 2 : -Math.PI / 2,
      );
    }

    // 4e. Wider Rear End-Block Directly Facing East Street (lz = -25.6 .. -16.4, half-width = 11.2m, 12 floors)
    const rearBlockD = Math.abs(AL_GURG_PLAN.stemEndZ - AL_GURG_PLAN.rearNotchEndZ); // 9.2m
    const rearBlockZ = (AL_GURG_PLAN.rearNotchEndZ + AL_GURG_PLAN.stemEndZ) * 0.5; // -21.0
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.rearBlockHalfWidth * 2,
      mainTowerH,
      rearBlockD,
      alabasterStuccoMat,
      0,
      podiumH + mainTowerH * 0.5,
      rearBlockZ,
    );
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.rearBlockHalfWidth * 2 + 0.24,
      0.24,
      rearBlockD + 0.24,
      coolGreyPortalMat,
      0,
      podiumH + mainTowerH + 0.12,
      rearBlockZ,
      false,
    );

    // Rear East-Street Elevation (lz = -25.6):
    // 3 Crisp White Recessed Balcony Columns divided by TWO Full-Height Narrow Dark-Blue 2-Pane Stairwell Strips!
    const rearFaceZ = AL_GURG_PLAN.stemEndZ;
    for (const sx of [-4.2, 4.2]) {
      this.addBox(
        ctx,
        group,
        1.85,
        mainTowerH - 0.6,
        1.16,
        alabasterStuccoMat,
        sx,
        podiumH + (mainTowerH - 0.6) * 0.5,
        rearFaceZ - 0.52,
        false,
      );
      this.addPlane(
        ctx,
        group,
        1.55,
        mainTowerH - 1.0,
        blueStairwellStripMat,
        sx,
        podiumH + mainTowerH * 0.5,
        rearFaceZ - 1.14,
        Math.PI,
      );
    }
    addBalconyStack(group, -7.8, rearFaceZ, 5.1, mainFloors, -1, 1.15, false);
    addBalconyStack(group, 0.0, rearFaceZ, 6.2, mainFloors, -1, 1.15, false);
    addBalconyStack(group, 7.8, rearFaceZ, 5.1, mainFloors, -1, 1.15, false);

    for (const px of [-10.85, 10.85]) {
      this.addBox(
        ctx,
        group,
        0.72,
        mainTowerH,
        1.22,
        alabasterStuccoMat,
        px,
        podiumH + mainTowerH * 0.5,
        rearFaceZ - 0.56,
        false,
      );
    }
    this.addBox(
      ctx,
      group,
      AL_GURG_PLAN.rearBlockHalfWidth * 2 + 0.16,
      1.15,
      1.28,
      alabasterStuccoMat,
      0,
      podiumH + mainTowerH - 0.52,
      rearFaceZ - 0.58,
      false,
    );

    // Solid Grooved White Side Return Walls on BOTH flanks of the Rear End-Block (lx = ±11.2, lz = -25.6..-16.4)
    // Exact match to the tall bright grooved corner shaft with single vertical column of tiny slit windows in Photo 3!
    for (const side of [-1, 1] as const) {
      const sideX = side * (AL_GURG_PLAN.rearBlockHalfWidth + 0.06);
      for (let f = 0; f < mainFloors; f++) {
        const wy = podiumH + f * fH + 1.55;
        this.addBox(ctx, group, 0.16, 0.92, 0.36, mats.trioDarkGranite, sideX, wy, rearBlockZ + 0.4, false);
      }
    }

    // =========================================================================
    // 5. ROOFTOP MECHANICAL PENTHOUSES & AC UNITS
    // =========================================================================
    this.addBox(ctx, group, 14.2, 2.5, 5.8, alabasterStuccoMat, 0, podiumH + centerCrownH + 1.25, 10.2);
    this.addBox(ctx, group, 14.8, 0.25, 6.4, coolGreyPortalMat, 0, podiumH + centerCrownH + 2.55, 10.2, false);

    this.addBox(ctx, group, 10.2, 2.2, 7.2, alabasterStuccoMat, 0, podiumH + mainTowerH + 1.1, -20.5);
    this.addBox(ctx, group, 10.6, 0.24, 7.6, coolGreyPortalMat, 0, podiumH + mainTowerH + 2.24, -20.5, false);
    for (const [ax, az] of [
      [-6.5, -21.5],
      [6.5, -21.5],
      [-15.5, 9.2],
      [15.5, 9.2],
    ] as const) {
      this.addBox(ctx, group, 1.2, 0.85, 0.9, mats.acCondenserUnit, ax, podiumH + mainTowerH + 0.45, az, false);
    }
  }
}
