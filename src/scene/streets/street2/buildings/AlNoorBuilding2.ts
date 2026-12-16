import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../../street24/centerline';
import {
  AL_NOOR_CORNER_WINGS,
  AL_NOOR_CURVED_NOTCHES,
  AL_NOOR_FOOTPRINT_POINTS,
  AL_NOOR_PEAK_POSITIONS,
  AL_NOOR_SHOULDER_POSITIONS,
  type FootprintPoint2D,
} from './alNoorFootprint';

const AL_NOOR_POS = street24LocalToWorld(19.1, -24.0);

/**
 * Builds a closed vertical prism extruded from a 2D XZ polygon with world-meter-consistent
 * architectural UVs (`u` along horizontal perimeter / `uvScaleU`, `v` along vertical height / `uvScaleV`),
 * so `alNoorTileGrid` white-and-silver ACP panel bands align crisply across every 45° sawtooth wall.
 */
function createArchitecturalPrismGeometry(
  pts: readonly FootprintPoint2D[],
  height: number,
  uvScaleU = 28.0,
  uvScaleV = 40.36,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Map world (x, z) -> Shape (x, -z) so rotateX(-PI/2) restores exact (x, +y, z)
  shape.moveTo(pts[0].x, -pts[0].z);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i].x, -pts[i].z);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);

  // Normalize side-wall & cap UVs to architectural panel scale (avoiding raw world-meter overscaling)
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  if (pos && norm && uv) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = Math.abs(norm.getY(i));
      if (ny > 0.7) {
        uv.setXY(i, x / uvScaleU, z / uvScaleU);
      } else {
        const nx = norm.getX(i);
        const nz = norm.getZ(i);
        const horiz = -x * nz + z * nx;
        uv.setXY(i, horiz / uvScaleU, y / uvScaleV);
      }
    }
    uv.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a crisp thin parapet wall ribbon along the two exposed outer legs of a right-triangle
 * corner balcony (`shoulder -> prow -> peak`), with normalized UVs for silver ACP / blue-teal glass rails.
 */
function createTriangularBalconyRailGeometry(
  shoulder: FootprintPoint2D,
  prow: FootprintPoint2D,
  peak: FootprintPoint2D,
  height: number,
  thickness: number,
): THREE.BufferGeometry {
  const cx = (shoulder.x + prow.x + peak.x) / 3;
  const cz = (shoulder.z + prow.z + peak.z) / 3;
  const inset = (p: FootprintPoint2D, amt: number): FootprintPoint2D => {
    const dx = cx - p.x;
    const dz = cz - p.z;
    const len = Math.hypot(dx, dz) || 1;
    return { x: p.x + (dx / len) * amt, z: p.z + (dz / len) * amt };
  };

  const sIn = inset(shoulder, thickness);
  const prIn = inset(prow, thickness * 1.414);
  const pkIn = inset(peak, thickness);

  const shape = new THREE.Shape();
  shape.moveTo(shoulder.x, -shoulder.z);
  shape.lineTo(prow.x, -prow.z);
  shape.lineTo(peak.x, -peak.z);
  shape.lineTo(pkIn.x, -pkIn.z);
  shape.lineTo(prIn.x, -prIn.z);
  shape.lineTo(sIn.x, -sIn.z);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
  });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  if (pos && norm && uv) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const nx = norm.getX(i);
      const nz = norm.getZ(i);
      const horiz = -x * nz + z * nx;
      uv.setXY(i, horiz / 4.2, y / Math.max(0.1, height));
    }
    uv.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a chamfered trapezoidal projecting balcony slab or parapet rail ribbon along ±X flanks
 * (matches the smooth pale-white chamfered corner balcony stacks photographed on the Street 35/24 flank).
 */
function createChamferedSideBalconyGeometry(
  sideSign: 1 | -1,
  halfLenZ: number,
  depthX: number,
  chamfer: number,
  height: number,
  railThickness = 0,
): THREE.BufferGeometry {
  const outerPts: FootprintPoint2D[] = [
    { x: 0, z: -halfLenZ },
    { x: sideSign * (depthX - chamfer), z: -halfLenZ },
    { x: sideSign * depthX, z: -(halfLenZ - chamfer) },
    { x: sideSign * depthX, z: halfLenZ - chamfer },
    { x: sideSign * (depthX - chamfer), z: halfLenZ },
    { x: 0, z: halfLenZ },
  ];

  const shape = new THREE.Shape();
  if (railThickness <= 0) {
    shape.moveTo(outerPts[0].x, -outerPts[0].z);
    for (let i = 1; i < outerPts.length; i++) {
      shape.lineTo(outerPts[i].x, -outerPts[i].z);
    }
    shape.closePath();
  } else {
    const t = railThickness;
    const innerPts: FootprintPoint2D[] = [
      { x: 0, z: halfLenZ - t },
      { x: sideSign * Math.max(0.1, depthX - chamfer - t * 0.5), z: halfLenZ - t },
      { x: sideSign * Math.max(0.1, depthX - t), z: halfLenZ - chamfer - t * 0.45 },
      { x: sideSign * Math.max(0.1, depthX - t), z: -(halfLenZ - chamfer - t * 0.45) },
      { x: sideSign * Math.max(0.1, depthX - chamfer - t * 0.5), z: -(halfLenZ - t) },
      { x: 0, z: -(halfLenZ - t) },
    ];
    shape.moveTo(outerPts[0].x, -outerPts[0].z);
    for (let i = 1; i < outerPts.length; i++) {
      shape.lineTo(outerPts[i].x, -outerPts[i].z);
    }
    for (const p of innerPts) {
      shape.lineTo(p.x, -p.z);
    }
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Al Noor Building 2 — Street 2 / Street 24 / Amman St Flagship Hero Landmark.
 * Built at full 1:1 OSM footprint (`35.76 m × 64.28 m` world) and `60.50 m` skyline height
 * matching Dar Al Sahil Building (`G + 12` residential stories + peaked butterfly crown):
 * - Full-length 18-vertex Butterfly-H Sawtooth tower spanning from Street 24 (+Z) to Amman St (-Z)
 * - 3 sharp petrol-teal sawtooth peaks per front/back facade rising into pointed triangular crown gables
 * - 12 stacked semicircular bow balconies in all 4 inner V-notches (brushed silver lower ACP + teal glass rail)
 * - 4 outer 45° butterfly corner wings with 9 pointed triangular balconies, Floor 10 curved transition balcony,
 *   and Floors 11–12 double-height gridded blue-glass conservatory drums framed by stepped crowns
 * - 12-story smooth pale off-white middle residential spine along East & West flanks with chamfered corner
 *   balcony stacks, 4 columns of square dark windows, shadowed lightwell recesses, North wing curved flank
 *   balconies, open ground stilt parking bays, and smooth warm-grey perimeter compound walls
 * - Full-width Street 24 silver-white arched 4-portal lobby podium (`AL NOOR BUILDING 2` / `بناية النور ٢`,
 *   golden-ochre & zigzag dark marble lobby, flanking parking ramps & louvered substation doors) and full
 *   Amman St D97 retail strip (`CHINCHAAUS`, `بناية النور ٢`, `SAMA AL KHALEEJ PASTRIES`,
 *   `AL NAHDA NOOR AL MANDI RESTAURANT`, `ROYAL SMOKING`).
 */
export class AlNoorBuilding2 extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_noor_tower',
    name: 'Al Noor Building 2',
    godotSlug: 'al_noor_tower',
    street: 'street2',
    category: 'building',
    summary:
      'Full-scale G+12 Butterfly-H sawtooth ACP & pale-plaster tower matching OSM footprint (35.8 m × 64.3 m × 60.5 m) with 3 sharp teal-spined peaked crowns per facade, 12-story curved & triangular balconies, top-floor gridded blue-glass conservatory drums, chamfered-balcony middle flank wings over stilt parking, Street 24 arched silver lobby podium, and Amman St retail strip.',
    position: { x: AL_NOOR_POS.x, y: 0, z: AL_NOOR_POS.z },
    rotationY: -0.26,
    bounds: { x: 30.08, y: 50.88, z: 54.06 },
    focusCamera: { x: 64, y: 18, z: -26 },
    focusTarget: { x: AL_NOOR_POS.x, y: 24, z: AL_NOOR_POS.z },
  };

  /**
   * Al Noor Building 2 authors its own bespoke OSM-matched ground podium (Street 24 arched silver lobby,
   * Amman St 5-bay retail strip, and East/West open stilt parking behind smooth warm-grey compound walls),
   * so we suppress the generic extruded BaseBuilding fallback podium to eliminate coplanar Z-fighting.
   */
  protected override buildOsmFootprintPodium(): void {
    // Intentionally handled in full architectural detail inside build()
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned Signage (Street 24 Lobby + Amman St 5-Bay Retail Strip)
    const alNoorSignEnMat = ctx.signage.getOrCreate('al_noor_sign_en', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.28,
      draw: (c) => {
        c.fillStyle = '#d3d8de';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#9aa3ae';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 504, 120);
        c.fillStyle = '#1f2630';
        c.font = '800 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL NOOR BUILDING 2', 256, 68);
      },
    });
    const alNoorSignArMat = ctx.signage.getOrCreate('al_noor_sign_ar', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.28,
      draw: (c) => {
        c.fillStyle = '#d3d8de';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#9aa3ae';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 504, 120);
        c.fillStyle = '#1f2630';
        c.font = '800 54px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('بناية النور ٢', 256, 66);
      },
    });
    const podiumArchAccentMat = ctx.signage.getOrCreate('al_noor_podium_arch_accent', {
      width: 256,
      height: 128,
      roughness: 0.4,
      metalness: 0.22,
      draw: (c) => {
        c.fillStyle = '#cfd5dc';
        c.fillRect(0, 0, 256, 128);
        c.fillStyle = '#eef2f6';
        c.beginPath();
        c.moveTo(0, 128);
        c.lineTo(0, 0);
        c.quadraticCurveTo(165, 10, 240, 128);
        c.closePath();
        c.fill();
        c.strokeStyle = '#8b95a2';
        c.lineWidth = 3;
        c.strokeRect(2, 2, 252, 124);
      },
    });
    const entrySignMat = ctx.signage.getOrCreate('al_noor_entry_blue_sign', {
      width: 128,
      height: 128,
      roughness: 0.35,
      draw: (c) => {
        c.fillStyle = '#cfd5dc';
        c.fillRect(0, 0, 128, 128);
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.arc(64, 64, 50, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '700 24px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('الدخول', 64, 48);
        c.font = '800 20px sans-serif';
        c.fillText('ENTRY', 64, 80);
      },
    });
    const chinchausMat = ctx.signage.getOrCreate('alnoor_chinchaus_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xffd6d6,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fde047';
        c.lineWidth = 4;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#ffffff';
        c.font = '900 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('CHINCHAAUS', cw / 2, 48);
        c.fillStyle = '#fde047';
        c.font = '700 28px sans-serif';
        c.fillText('RESTAURANT  مطعم شينشاوس', cw / 2, 92);
      },
    });
    const samaAlKhaleejMat = ctx.signage.getOrCreate('alnoor_sama_al_khaleej_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xdbeafe,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.84,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1e3a5f';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#facc15';
        c.lineWidth = 5;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#fde047';
        c.font = '800 36px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('فطائر سما الخليج', cw / 2, 44);
        c.fillStyle = '#ffffff';
        c.font = '800 28px sans-serif';
        c.fillText('SAMA AL KHALEEJ PASTRIES', cw / 2, 92);
      },
    });
    const noorAlMandiMat = ctx.signage.getOrCreate('alnoor_noor_al_mandi_sign', {
      width: 640,
      height: 128,
      emissiveColor: 0xffe8b6,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        c.fillStyle = '#451a03';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 5;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#fcd34d';
        c.font = '700 34px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('مطعم نور المندي  •  AL NAHDA', cw / 2, 44);
        c.fillStyle = '#fef3c7';
        c.font = '900 34px sans-serif';
        c.fillText('NOOR AL MANDI RESTAURANT', cw / 2, 92);
      },
    });
    const royalSmokingMat = ctx.signage.getOrCreate('alnoor_royal_smoking_sign', {
      width: 384,
      height: 128,
      emissiveColor: 0xfff0c4,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#eab308';
        c.lineWidth = 5;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#facc15';
        c.font = '900 36px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ROYAL SMOKING', cw / 2, 64);
      },
    });

    // 2. Ground-Floor Podium (Full OSM Footprint: 29.8 × 54.0 local = 35.4 × 64.2 m world; H = 4.54 local = 5.40 m world)
    // Outer boxed louver/arch wings (|x| ∈ [11.2, 14.9]) project cleanly past the upper tower shoulders (|x| = 11.2)
    // with open sky above them, while the 3 podium piers at x = -7.4, 0.0, +7.4 align directly under the 3 teal pillars.
    const podW = 29.8;
    const podiumH = 4.54;
    const southPodD = 8.4;
    const southPodCenterZ = 21.8; // spans z = +17.6 .. +26.0
    const podFrontZ = southPodCenterZ + southPodD / 2; // +26.0

    // 2A. South (+Z) Street 24 Silver-White ACP Lobby & Garage Podium
    this.addBox(ctx, group, podW, podiumH, southPodD, mats.silverCompositeGrid, 0, podiumH / 2, southPodCenterZ);
    this.addBox(ctx, group, podW + 0.36, 0.28, southPodD + 0.36, mats.alNoorWhiteCladding, 0, podiumH + 0.12, southPodCenterZ);
    this.addBox(ctx, group, podW - 0.5, 0.12, southPodD - 0.5, mats.rooftopConcrete, 0, podiumH + 0.28, southPodCenterZ, false);

    // Helper for projecting silver-white ACP Street 24 podium portals + recessed rooftop 2-bar chrome railing slots
    const addSilverPortal = (cx: number, pw: number, depthOut: number) => {
      const zFace = podFrontZ + depthOut;
      this.addBox(ctx, group, 0.68, podiumH, depthOut + 0.32, mats.silverCompositeGrid, cx - pw / 2 + 0.34, podiumH / 2, podFrontZ + depthOut / 2 - 0.1);
      this.addBox(ctx, group, 0.68, podiumH, depthOut + 0.32, mats.silverCompositeGrid, cx + pw / 2 - 0.34, podiumH / 2, podFrontZ + depthOut / 2 - 0.1);
      this.addBox(ctx, group, pw, 1.24, depthOut + 0.34, mats.silverCompositeGrid, cx, podiumH - 0.62, podFrontZ + depthOut / 2 - 0.1);
      this.addBox(ctx, group, pw + 0.16, 0.18, depthOut + 0.42, mats.alNoorWhiteCladding, cx, podiumH + 0.08, podFrontZ + depthOut / 2 - 0.08);
      // Recessed dark rooftop parapet slot with twin horizontal chrome railing bars
      this.addBox(ctx, group, pw * 0.56, 0.42, 0.2, mats.trioDarkGranite, cx, podiumH + 0.44, zFace - 0.04, false);
      this.addBox(ctx, group, pw * 0.58, 0.05, 0.06, mats.chromeTrim, cx, podiumH + 0.36, zFace + 0.06, false);
      this.addBox(ctx, group, pw * 0.58, 0.05, 0.06, mats.chromeTrim, cx, podiumH + 0.52, zFace + 0.06, false);
      return zFace;
    };

    // Portal 1 (Far-West Boxed Wing, x ∈ [-14.9, -7.4]): Right pier aligns directly under SW teal pillar (x = -7.4);
    // garage ramp sits under the triangular corner balconies (x ∈ [-10.7, -7.8]) while outer white louvers
    // & sweeping arch (x ∈ [-14.9, -11.2]) stand cleanly open-sky with zero tower structure above.
    const p1Z = addSilverPortal(-11.15, 7.5, 0.95);
    this.addPlane(ctx, group, 3.1, 1.18, podiumArchAccentMat, -13.15, podiumH - 0.6, p1Z + 0.11);
    this.addPlane(ctx, group, 1.85, 0.8, mats.alNoorToLetSign, -10.85, podiumH - 0.6, p1Z + 0.12);
    this.addBox(ctx, group, 3.2, 3.0, 0.22, mats.louverDoor, -12.75, 1.56, podFrontZ + 0.42, false);
    this.addBox(ctx, group, 2.8, 3.15, 0.72, mats.trioDarkGranite, -9.2, 1.58, podFrontZ + 0.1, false);
    this.addBox(ctx, group, 0.26, 0.88, 0.26, mats.barrierRed, -7.95, 0.44, podFrontZ + 0.78, false);
    this.addBox(ctx, group, 2.35, 0.07, 0.07, mats.barrierWhite, -9.2, 0.82, podFrontZ + 0.78, false);

    // Portal 2 (Center-West Main Lobby, x ∈ [-7.4, 0.0]): Framed cleanly between x = -7.4 & x = 0.0 teal pillars
    const p2Z = addSilverPortal(-3.7, 7.4, 1.15);
    this.addPlane(ctx, group, 5.8, 0.82, alNoorSignEnMat, -3.7, podiumH - 0.62, p2Z + 0.12);
    this.addBox(ctx, group, 5.8, 3.35, 1.15, mats.trioDarkGranite, -3.7, 1.72, podFrontZ - 0.2, false);
    this.addBox(ctx, group, 3.8, 2.85, 0.18, mats.alNoorCobaltGlass, -3.7, 1.62, podFrontZ + 0.14, false);
    this.addBox(ctx, group, 1.65, 3.3, 0.22, mats.alNoorZigzagMarble, -5.85, 1.72, podFrontZ + 0.36, false);
    for (let s = 0; s < 3; s++) {
      this.addBox(ctx, group, 5.6 - s * 0.2, 0.14, 1.25 - s * 0.28, mats.trioDarkGranite, -3.7, 0.07 + s * 0.14, podFrontZ + 0.62 - s * 0.14);
    }
    this.addBox(ctx, group, 1.28, 0.46, 0.88, mats.alNoorWhiteCladding, 0.0, 0.23, podFrontZ + 0.94, false);
    this.addSphere(ctx, group, 0.68, mats.treeFoliageLight, 0.0, 0.98, podFrontZ + 0.94, 10, 8, false);

    // Portal 3 (Center-East Arabic Lobby, x ∈ [0.0, +7.4]): Framed cleanly between x = 0.0 & x = +7.4 teal pillars
    const p3Z = addSilverPortal(3.7, 7.4, 1.15);
    this.addPlane(ctx, group, 5.6, 0.82, alNoorSignArMat, 3.7, podiumH - 0.62, p3Z + 0.12);
    this.addBox(ctx, group, 5.6, 3.3, 1.05, mats.trioDarkGranite, 3.7, 1.7, podFrontZ - 0.18, false);
    this.addBox(ctx, group, 5.2, 3.28, 0.22, mats.alNoorZigzagMarble, 3.7, 1.72, podFrontZ + 0.32, false);
    for (let s = 0; s < 3; s++) {
      this.addBox(ctx, group, 5.4 - s * 0.2, 0.14, 1.22 - s * 0.28, mats.trioDarkGranite, 3.7, 0.07 + s * 0.14, podFrontZ + 0.6 - s * 0.14);
    }
    // Red fire-hose cabinet box on East lobby pier
    this.addBox(ctx, group, 0.58, 0.66, 0.16, mats.barrierRed, 7.12, 1.08, p3Z + 0.1, false);

    // Portal 4 (Far-East Boxed Wing, x ∈ [+7.4, +14.9]): Left pier aligns directly under SE teal pillar (x = +7.4);
    // ENTRY tunnel sits under SE triangular corner balconies while outer louvers (x ∈ [+11.2, +14.9]) stay open-sky.
    const p4Z = addSilverPortal(11.15, 7.5, 0.95);
    this.addPlane(ctx, group, 2.75, 1.18, podiumArchAccentMat, 9.0, podiumH - 0.6, p4Z + 0.11);
    this.addBox(ctx, group, 3.1, 3.22, 1.7, mats.trioDarkGranite, 9.35, 1.62, podFrontZ - 0.15, false);
    this.addPlane(ctx, group, 0.68, 0.68, entrySignMat, 11.45, 2.38, p4Z + 0.11);
    this.addBox(ctx, group, 2.95, 2.95, 0.22, mats.louverDoor, 13.05, 1.56, podFrontZ + 0.42, false);

    // 2B. North (-Z) Amman St D97 Retail Podium (5 Real Shopfronts Matching Street View Photos)
    const northPodCenterZ = -21.8; // spans z = -26.0 .. -17.6
    const northPodZ = -26.0;
    this.addBox(ctx, group, podW, podiumH, southPodD, mats.silverCompositeGrid, 0, podiumH / 2, northPodCenterZ);
    this.addBox(ctx, group, podW + 0.36, 0.28, southPodD + 0.36, mats.alNoorWhiteCladding, 0, podiumH + 0.12, northPodCenterZ);
    this.addBox(ctx, group, podW - 0.5, 0.12, southPodD - 0.5, mats.rooftopConcrete, 0, podiumH + 0.28, northPodCenterZ, false);
    for (const sx of [-11.15, -3.7, 3.7, 11.15]) {
      this.addBox(ctx, group, 4.2, 0.42, 0.2, mats.trioDarkGranite, sx, podiumH + 0.42, northPodZ - 0.04, false);
      this.addBox(ctx, group, 4.3, 0.05, 0.06, mats.chromeTrim, sx, podiumH + 0.34, northPodZ - 0.12, false);
      this.addBox(ctx, group, 4.3, 0.05, 0.06, mats.chromeTrim, sx, podiumH + 0.5, northPodZ - 0.12, false);
    }

    // Left-to-right when viewed from Amman St (-Z looking toward +Z: +X is left, -X is right):
    this.addPlane(ctx, group, 6.4, 1.28, chinchausMat, 11.4, 3.72, northPodZ - 0.08, Math.PI);
    this.addBox(ctx, group, 5.9, 2.72, 0.2, mats.palmInteriorGlow, 11.4, 1.54, northPodZ + 0.04, false);
    this.addPlane(ctx, group, 4.4, 0.92, alNoorSignArMat, 5.5, 3.52, northPodZ - 0.08, Math.PI);
    this.addPlane(ctx, group, 1.9, 0.72, mats.alNoorToLetSign, 5.5, 4.3, northPodZ - 0.1, Math.PI);
    this.addBox(ctx, group, 4.0, 2.72, 0.2, mats.alNoorCobaltGlass, 5.5, 1.54, northPodZ + 0.04, false);
    this.addPlane(ctx, group, 5.2, 1.28, samaAlKhaleejMat, 0.3, 3.72, northPodZ - 0.08, Math.PI);
    this.addBox(ctx, group, 4.8, 2.72, 0.2, mats.palmInteriorGlow, 0.3, 1.54, northPodZ + 0.04, false);
    this.addPlane(ctx, group, 7.6, 1.28, noorAlMandiMat, -6.5, 3.72, northPodZ - 0.08, Math.PI);
    this.addBox(ctx, group, 7.1, 2.72, 0.2, mats.palmInteriorGlow, -6.5, 1.54, northPodZ + 0.04, false);
    this.addPlane(ctx, group, 4.2, 1.28, royalSmokingMat, -12.6, 3.72, northPodZ - 0.08, Math.PI);
    this.addBox(ctx, group, 3.8, 2.72, 0.2, mats.trioDarkGranite, -12.6, 1.54, northPodZ + 0.04, false);

    // 2C. Middle Spine Open Covered Stilt Parking & Smooth Warm-Grey Perimeter Compound Wall (East & West Flanks)
    // Recessed cleanly behind the outer boxed Street 24/Amman St podium ends, matching both flank & front photos.
    this.addBox(ctx, group, 14.4, podiumH - 0.18, 35.2, mats.trioDarkGranite, 0, (podiumH - 0.18) / 2, 0, false);
    this.addBox(ctx, group, 18.8, 0.34, 35.4, mats.alNoorWhiteCladding, 0, podiumH - 0.17, 0);
    for (const sx of [-1, 1] as const) {
      for (const cz of [-14.8, -9.6, -4.4, 0.8, 6.0, 11.2, 16.0]) {
        this.addBox(ctx, group, 0.64, podiumH - 0.3, 0.64, mats.alNoorWhiteCladding, sx * 8.9, (podiumH - 0.3) / 2, cz);
      }
      // Smooth warm-grey perimeter compound wall flanking the open ground parking
      this.addBox(ctx, group, 0.34, 2.42, 35.4, mats.fillerLimestone, sx * 11.4, 1.21, 0);
      this.addBox(ctx, group, 0.44, 0.14, 35.5, mats.curbstone, sx * 11.4, 2.48, 0, false);
      // Taller solid end-wall privacy stub beside the South Butterfly podium
      this.addBox(ctx, group, 0.42, 4.35, 6.4, mats.fillerLimestone, sx * 11.4, 2.18, 14.6);
      this.addBox(ctx, group, 0.52, 0.16, 6.5, mats.curbstone, sx * 11.4, 4.42, 14.6, false);
    }

    // 3. Full-Scale 18-Vertex Butterfly-H Sawtooth Main Tower Shaft (12 residential floors -> 60.50 m world!)
    const floors = 12;
    const fH = 3.33; // 3.96 m world floor-to-floor (matching Dar Al Sahil G+12 scale)
    const mainShaftH = floors * fH + 0.4; // 40.36 m local (47.99 m world)
    const shaftTopY = podiumH + mainShaftH; // 44.90 m local (53.39 m world)

    const mainShaftGeo = ctx.geometries.trackUnique(
      createArchitecturalPrismGeometry(AL_NOOR_FOOTPRINT_POINTS, mainShaftH, 24.0, mainShaftH),
    );
    const mainShaftMesh = new THREE.Mesh(mainShaftGeo, mats.alNoorTileGrid);
    mainShaftMesh.position.set(0, podiumH, 0);
    mainShaftMesh.castShadow = true;
    mainShaftMesh.receiveShadow = true;
    group.add(mainShaftMesh);

    // Main roof parapet ring + waterproofed concrete roof deck
    const parapetGeo = ctx.geometries.trackUnique(
      createArchitecturalPrismGeometry(AL_NOOR_FOOTPRINT_POINTS, 0.96, 24.0, 14.0),
    );
    const parapetMesh = new THREE.Mesh(parapetGeo, mats.alNoorWhiteCladding);
    parapetMesh.position.set(0, shaftTopY, 0);
    parapetMesh.castShadow = true;
    group.add(parapetMesh);

    const roofDeckGeo = ctx.geometries.trackUnique(
      createArchitecturalPrismGeometry(AL_NOOR_FOOTPRINT_POINTS, 0.16, 16.0, 16.0),
    );
    const roofDeckMesh = new THREE.Mesh(roofDeckGeo, mats.rooftopConcrete);
    roofDeckMesh.position.set(0, shaftTopY + 0.88, 0);
    roofDeckMesh.scale.set(0.96, 1, 0.96);
    group.add(roofDeckMesh);

    // 4. Full-Height Deep Cobalt/Petrol-Teal Vertical Nose Spines Aligned Over Podium Piers (x = -7.4, 0, +7.4)
    // Resting cleanly on top of the podium roof beam (y = podiumH) and rising to sleek stepped butterfly crowns
    const crownExtraH = 3.65;
    for (const peak of AL_NOOR_PEAK_POSITIONS) {
      const isOuterPeak = Math.abs(peak.x) > 1.0;
      const peakRise = isOuterPeak ? crownExtraH + 1.15 : 1.55;
      const stripeH = mainShaftH + peakRise;
      const nose = this.addBox(
        ctx,
        group,
        0.84,
        stripeH,
        0.84,
        mats.alNoorTealBand,
        peak.x,
        podiumH + stripeH / 2,
        peak.z,
      );
      nose.rotation.y = Math.PI / 4;

      // Crisp angled parapet crown behind the center sawtooth peak matching Amman St / Street 24 roofline
      if (!isOuterPeak) {
        const signZ = Math.sign(peak.z);
        const centerCrownPts: readonly FootprintPoint2D[] = [
          { x: -2.4, z: peak.z - signZ * 2.2 },
          { x: 0.0, z: peak.z },
          { x: 2.4, z: peak.z - signZ * 2.2 },
          { x: 0.0, z: peak.z - signZ * 3.1 },
        ];
        const cGeo = ctx.geometries.trackUnique(createArchitecturalPrismGeometry(centerCrownPts, 1.5, 20.0, 12.0));
        const cMesh = new THREE.Mesh(cGeo, mats.alNoorTileGrid);
        cMesh.position.set(0, shaftTopY + 0.1, 0);
        cMesh.castShadow = true;
        group.add(cMesh);
      }
    }

    for (const sh of AL_NOOR_SHOULDER_POSITIONS) {
      const stripeH = mainShaftH + crownExtraH + 1.15;
      const rib = this.addBox(
        ctx,
        group,
        0.74,
        stripeH,
        0.74,
        mats.alNoorTealBand,
        sh.x,
        podiumH + stripeH / 2,
        sh.z,
      );
      rib.rotation.y = Math.PI / 4;
    }

    // Iconic white "TO LET / 056 7050 507" leasing plaque mounted on the lower South Center diagonal wall
    const toLetPlaque = this.addPlane(ctx, group, 2.25, 1.32, mats.alNoorToLetSign, -1.85, podiumH + 2.05, 24.45);
    toLetPlaque.rotation.y = -Math.PI * 0.25;

    // 5. Four Inner V-Notches: 12 Stacked Semicircular Curved Bow Balconies (Silver Lower ACP + Ocean-Teal Upper Glass)
    const curvedRadius = 2.46;
    const southArcStart = -Math.PI * 0.42;
    const northArcStart = Math.PI * 0.58;
    const arcSweep = Math.PI * 0.84;

    const southSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius + 0.08, curvedRadius + 0.08, 0.24, 20, 1, false, southArcStart, arcSweep),
    );
    const southLowerSilverGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius, curvedRadius, 0.62, 20, 1, false, southArcStart, arcSweep),
    );
    const southUpperTealGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius - 0.02, curvedRadius - 0.02, 0.6, 20, 1, true, southArcStart, arcSweep),
    );
    const southRailCapGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius + 0.02, curvedRadius + 0.02, 0.08, 20, 1, false, southArcStart, arcSweep),
    );

    const northSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius + 0.08, curvedRadius + 0.08, 0.24, 20, 1, false, northArcStart, arcSweep),
    );
    const northLowerSilverGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius, curvedRadius, 0.62, 20, 1, false, northArcStart, arcSweep),
    );
    const northUpperTealGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius - 0.02, curvedRadius - 0.02, 0.6, 20, 1, true, northArcStart, arcSweep),
    );
    const northRailCapGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius + 0.02, curvedRadius + 0.02, 0.08, 20, 1, false, northArcStart, arcSweep),
    );

    for (const notch of AL_NOOR_CURVED_NOTCHES) {
      const isSouth = notch.dirZ === 1;
      const slabGeo = isSouth ? southSlabGeo : northSlabGeo;
      const silverGeo = isSouth ? southLowerSilverGeo : northLowerSilverGeo;
      const tealGeo = isSouth ? southUpperTealGeo : northUpperTealGeo;
      const capGeo = isSouth ? southRailCapGeo : northRailCapGeo;

      for (let i = 0; i < floors; i++) {
        const y = podiumH + 0.4 + i * fH;

        const slab = new THREE.Mesh(slabGeo, mats.alNoorWhiteCladding);
        slab.position.set(notch.x, y + 0.08, notch.z);
        slab.castShadow = true;
        group.add(slab);

        const lowerBand = new THREE.Mesh(silverGeo, mats.silverCompositeGrid);
        lowerBand.position.set(notch.x, y + 0.46, notch.z);
        group.add(lowerBand);

        const upperGlass = new THREE.Mesh(tealGeo, mats.alNoorTealBalconyGlass);
        upperGlass.position.set(notch.x, y + 1.06, notch.z);
        group.add(upperGlass);

        const topCap = new THREE.Mesh(capGeo, mats.chromeTrim);
        topCap.position.set(notch.x, y + 1.38, notch.z);
        group.add(topCap);

        // Angled recessed apartment sliding glass doors on both 45° V-notch walls behind the balcony
        for (const [wx, wz, rotY] of [notch.leftWall, notch.rightWall] as const) {
          const win = this.addBox(ctx, group, 2.25, 2.18, 0.18, mats.trioBlueGlass, wx, y + 1.46, wz, false);
          win.rotation.y = rotY;
        }
      }
    }

    // 6. Four Outer 45° Butterfly Corner Wings (strictly within |x| <= 11.2, leaving outer louver boxes open-sky!):
    //    - Floors 1–9: Pointed 90° Right-Triangle Cantilevered Balconies
    //    - Floor 10: Semicircular Curved Transition Balcony
    //    - Floors 11–12: Sleek Stepped Corner Crown + Double-Height Gridded Blue-Glass Conservatory Drum
    const drumRadius = 2.08;
    const drumH = fH * 2.08; // ~6.93 m local (8.24 m world) spanning Floors 11–12 & stepped crown
    const drumY = podiumH + 0.4 + 10 * fH + drumH / 2 - 0.12;

    for (const wing of AL_NOOR_CORNER_WINGS) {
      const triPts: readonly FootprintPoint2D[] = [wing.shoulder, wing.prow, wing.peak];
      const triSlabGeo = ctx.geometries.trackUnique(
        createArchitecturalPrismGeometry(triPts, 0.24, 6.0, 1.0),
      );
      const triLowerSilverGeo = ctx.geometries.trackUnique(
        createTriangularBalconyRailGeometry(wing.shoulder, wing.prow, wing.peak, 0.6, 0.22),
      );
      const triUpperTealGeo = ctx.geometries.trackUnique(
        createTriangularBalconyRailGeometry(wing.shoulder, wing.prow, wing.peak, 0.58, 0.13),
      );
      const triCapGeo = ctx.geometries.trackUnique(
        createTriangularBalconyRailGeometry(wing.shoulder, wing.prow, wing.peak, 0.08, 0.16),
      );

      // Floors 1–9 (i = 0..8): Pointed triangular cantilevered balconies
      for (let i = 0; i < 9; i++) {
        const y = podiumH + 0.4 + i * fH;

        const slab = new THREE.Mesh(triSlabGeo, mats.alNoorWhiteCladding);
        slab.position.set(0, y, 0);
        slab.castShadow = true;
        group.add(slab);

        const silverRail = new THREE.Mesh(triLowerSilverGeo, mats.silverCompositeGrid);
        silverRail.position.set(0, y + 0.24, 0);
        group.add(silverRail);

        const tealGlass = new THREE.Mesh(triUpperTealGeo, mats.alNoorTealBalconyGlass);
        tealGlass.position.set(0, y + 0.84, 0);
        group.add(tealGlass);

        const cap = new THREE.Mesh(triCapGeo, mats.chromeTrim);
        cap.position.set(0, y + 1.42, 0);
        group.add(cap);

        // Recessed apartment glass sliding doors along the 45° diagonal corner wall
        const diagWin = this.addBox(
          ctx,
          group,
          3.1,
          2.18,
          0.18,
          mats.trioBlueGlass,
          wing.diagMid.x,
          y + 1.46,
          wing.diagMid.z,
          false,
        );
        diagWin.rotation.y = wing.diagRotY;
      }

      // Floor 10 (i = 9): Curved transition balcony right beneath the glass conservatory drum
      const y10 = podiumH + 0.4 + 9 * fH;
      const transSlabGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumRadius + 0.08, drumRadius + 0.08, 0.24, 18, 1, false, wing.drumThetaStart, wing.drumThetaLength),
      );
      const transSilverGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumRadius, drumRadius, 0.58, 18, 1, false, wing.drumThetaStart, wing.drumThetaLength),
      );
      const transTealGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumRadius - 0.02, drumRadius - 0.02, 0.56, 18, 1, true, wing.drumThetaStart, wing.drumThetaLength),
      );

      const tSlab = new THREE.Mesh(transSlabGeo, mats.alNoorWhiteCladding);
      tSlab.position.set(wing.drumCenter.x, y10 + 0.08, wing.drumCenter.z);
      group.add(tSlab);
      const tSilver = new THREE.Mesh(transSilverGeo, mats.silverCompositeGrid);
      tSilver.position.set(wing.drumCenter.x, y10 + 0.46, wing.drumCenter.z);
      group.add(tSilver);
      const tTeal = new THREE.Mesh(transTealGeo, mats.alNoorTealBalconyGlass);
      tTeal.position.set(wing.drumCenter.x, y10 + 1.02, wing.drumCenter.z);
      group.add(tTeal);
      const diagWin10 = this.addBox(
        ctx,
        group,
        3.0,
        2.18,
        0.18,
        mats.trioBlueGlass,
        wing.diagMid.x,
        y10 + 1.46,
        wing.diagMid.z,
        false,
      );
      diagWin10.rotation.y = wing.diagRotY;

      // Sleek stepped corner wing crown tracing the outer butterfly wing polygon
      const signX = Math.sign(wing.peak.x);
      const signZ = Math.sign(wing.peak.z);
      const crownWingPts: readonly FootprintPoint2D[] = [
        wing.shoulder,
        wing.peak,
        { x: signX * 5.2, z: signZ * 23.0 },
        { x: signX * 8.6, z: signZ * 18.6 },
      ];
      const crownWingGeo = ctx.geometries.trackUnique(
        createArchitecturalPrismGeometry(crownWingPts, crownExtraH + 1.1, 22.0, crownExtraH + 1.1),
      );
      const crownWingMesh = new THREE.Mesh(crownWingGeo, mats.alNoorTileGrid);
      crownWingMesh.position.set(0, shaftTopY, 0);
      crownWingMesh.castShadow = true;
      group.add(crownWingMesh);

      const crownCapGeo = ctx.geometries.trackUnique(
        createArchitecturalPrismGeometry(crownWingPts, 0.24, 16.0, 16.0),
      );
      const crownCapMesh = new THREE.Mesh(crownCapGeo, mats.alNoorWhiteCladding);
      crownCapMesh.position.set(0, shaftTopY + crownExtraH + 1.1, 0);
      group.add(crownCapMesh);

      // Floors 11–12: Double-height curved gridded blue-glass conservatory drum
      const drumGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumRadius, drumRadius, drumH, 22, 1, false, wing.drumThetaStart, wing.drumThetaLength),
      );
      const drumMesh = new THREE.Mesh(drumGeo, mats.alNoorConservatoryGlass);
      drumMesh.position.set(wing.drumCenter.x, drumY, wing.drumCenter.z);
      group.add(drumMesh);

      const ringGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumRadius + 0.08, drumRadius + 0.08, 0.22, 22, 1, false, wing.drumThetaStart, wing.drumThetaLength),
      );
      for (const ry of [drumY - drumH / 2 + 0.08, drumY, drumY + drumH / 2 - 0.08]) {
        const ring = new THREE.Mesh(ringGeo, mats.alNoorWhiteCladding);
        ring.scale.set(1, ry === drumY ? 0.55 : 1, 1);
        ring.position.set(wing.drumCenter.x, ry, wing.drumCenter.z);
        group.add(ring);
      }
    }

    // 7. Smooth Pale Off-White 12-Story Middle Residential Spine & Side Flank Elevations (East +X & West -X)
    // Recessed cleanly inward behind the outer butterfly shoulders (x ∈ [-9.3, +9.3] vs shoulder ±11.2 & podium ±14.9)
    const midSpineW = 18.6; // x = -9.3 .. +9.3
    const midSpineD = 24.4; // z = -12.2 .. +12.2
    const midSpineH = mainShaftH + 0.96;
    this.addBox(ctx, group, midSpineW, midSpineH, midSpineD, mats.alNoorWhiteCladding, 0, podiumH + midSpineH / 2, 0);
    this.addBox(ctx, group, midSpineW + 0.26, 0.24, midSpineD + 0.26, mats.curbstone, 0, podiumH + midSpineH + 0.12, 0, false);

    // Pre-build reusable chamfered balcony geometries & North-wing curved flank balcony geometries for ±X
    const flankArcR = 1.65;
    for (const sx of [-1, 1] as const) {
      const wallX = sx * (midSpineW / 2); // ±9.3
      const chamfSlabGeo = ctx.geometries.trackUnique(
        createChamferedSideBalconyGeometry(sx, 1.75, 1.4, 0.5, 0.22, 0),
      );
      const chamfLowerGeo = ctx.geometries.trackUnique(
        createChamferedSideBalconyGeometry(sx, 1.75, 1.4, 0.5, 0.54, 0.18),
      );
      const chamfGlassGeo = ctx.geometries.trackUnique(
        createChamferedSideBalconyGeometry(sx, 1.7, 1.35, 0.48, 0.54, 0.1),
      );

      // Curved flank balconies on the North Butterfly Wing side (z = -18.2, facing ±X)
      const flankArcStart = sx === 1 ? Math.PI * 0.08 : -Math.PI * 0.92;
      const flankArcSweep = Math.PI * 0.84;
      const flankSlabGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(flankArcR + 0.08, flankArcR + 0.08, 0.22, 16, 1, false, flankArcStart, flankArcSweep),
      );
      const flankLowerGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(flankArcR, flankArcR, 0.54, 16, 1, false, flankArcStart, flankArcSweep),
      );
      const flankGlassGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(flankArcR - 0.02, flankArcR - 0.02, 0.54, 16, 1, true, flankArcStart, flankArcSweep),
      );

      for (let i = 0; i < floors; i++) {
        const y = podiumH + 0.4 + i * fH;

        // Twin chamfered projecting corner balcony stacks on the smooth pale-white middle spine (z = ±10.2)
        for (const bz of [-10.2, 10.2]) {
          const cSlab = new THREE.Mesh(chamfSlabGeo, mats.alNoorWhiteCladding);
          cSlab.position.set(wallX, y, bz);
          cSlab.castShadow = true;
          group.add(cSlab);

          const cLower = new THREE.Mesh(chamfLowerGeo, mats.alNoorWhiteCladding);
          cLower.position.set(wallX, y + 0.22, bz);
          group.add(cLower);

          const cGlass = new THREE.Mesh(chamfGlassGeo, mats.alNoorTealBalconyGlass);
          cGlass.position.set(wallX, y + 0.76, bz);
          group.add(cGlass);

          this.addBox(ctx, group, 0.16, 2.02, 2.15, mats.trioBlueGlass, wallX + sx * 0.04, y + 1.42, bz, false);
        }

        // 4 crisp vertical columns of square dark-tinted apartment windows across the middle spine flank
        for (const wz of [-6.3, -2.1, 2.1, 6.3]) {
          this.addBox(ctx, group, 0.14, 1.62, 1.68, mats.trioBlueGlass, wallX + sx * 0.05, y + 1.55, wz, false);
          this.addBox(ctx, group, 0.18, 0.1, 1.78, mats.curbstone, wallX + sx * 0.07, y + 0.7, wz, false);
        }

        // South lightwell recessed balcony stack (between South Butterfly Wing and Middle Spine, z = +15.2)
        const lwX = sx * 7.45;
        this.addBox(ctx, group, 1.4, 0.22, 4.4, mats.alNoorWhiteCladding, lwX + sx * 0.65, y + 0.08, 15.2, false);
        this.addBox(ctx, group, 0.14, 0.54, 4.3, mats.alNoorWhiteCladding, lwX + sx * 1.28, y + 0.44, 15.2, false);
        this.addBox(ctx, group, 0.1, 0.54, 4.3, mats.alNoorTealBalconyGlass, lwX + sx * 1.28, y + 0.98, 15.2, false);
        this.addBox(ctx, group, 0.18, 2.0, 3.4, mats.trioBlueGlass, lwX + sx * 0.04, y + 1.42, 15.2, false);

        // North lightwell small paired utility windows + North Butterfly Wing curved flank balcony stack (z = -18.2)
        this.addBox(ctx, group, 0.16, 1.4, 1.35, mats.trioBlueGlass, lwX + sx * 0.04, y + 1.5, -14.8, false);

        const nbX = sx * 9.35;
        const nbZ = -18.4;
        const fSlab = new THREE.Mesh(flankSlabGeo, mats.alNoorWhiteCladding);
        fSlab.position.set(nbX, y + 0.08, nbZ);
        group.add(fSlab);
        const fLower = new THREE.Mesh(flankLowerGeo, mats.alNoorWhiteCladding);
        fLower.position.set(nbX, y + 0.44, nbZ);
        group.add(fLower);
        const fGlass = new THREE.Mesh(flankGlassGeo, mats.alNoorTealBalconyGlass);
        fGlass.position.set(nbX, y + 0.98, nbZ);
        group.add(fGlass);
        this.addBox(ctx, group, 0.18, 1.95, 2.1, mats.trioBlueGlass, nbX - sx * 0.08, y + 1.42, nbZ, false);
      }
    }

    // 8. Central Rooftop Mechanical Penthouse Core, Twin Elevator Shafts & Split-AC Condenser Banks
    this.addBox(ctx, group, 10.6, 4.85, 21.6, mats.silverCompositeGrid, 0, shaftTopY + 3.4, 0);
    this.addBox(ctx, group, 11.1, 0.3, 22.1, mats.alNoorWhiteCladding, 0, shaftTopY + 5.95, 0, false);
    for (const lz of [-16.6, 16.6]) {
      this.addBox(ctx, group, 7.6, 3.6, 5.8, mats.silverCompositeGrid, 0, shaftTopY + 2.75, lz);
      this.addBox(ctx, group, 8.0, 0.24, 6.2, mats.alNoorWhiteCladding, 0, shaftTopY + 4.65, lz, false);
    }
    for (const acZ of [-12.6, 12.6]) {
      for (const acX of [-3.6, -1.6, 1.6, 3.6]) {
        this.addBox(ctx, group, 0.95, 0.72, 0.44, mats.acCondenserUnit, acX, shaftTopY + 1.32, acZ, false);
      }
    }
  }
}
