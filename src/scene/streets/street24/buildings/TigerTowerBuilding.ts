import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-170, -22);
const FOCUS_CAM = street24LocalToWorld(-128, -42);
const FOCUS_TGT = street24LocalToWorld(-170, -22);

/**
 * Exact 1:1 GPS OpenStreetMap 8-vertex L-shaped chamfered corner footprint (way 377464373)
 * in building-local XZ meters (40.7 m × 53.84 m, uniformScale = 1):
 * - V0..V1..V2..V3: Inner SW L-courtyard facing the parking yard between Tiger & Nesto
 * - V3..V4 (18.1 m): West flank facing Nesto Hypermarket (4 fluted glass ribbons + Jupiter billboard)
 * - V4..V5 (16.5 m): North Amman St wing (balcony bays + Kerala Castle corner wrap)
 * - V5..V6 (31.9 m): Grand 45° NE Roundabout chamfer (central dark-glass spine, flanking balconies,
 *                    Kerala Castle / Trio / Al Manahool ground podium, iconic TIGER · تايجر crown)
 * - V6..V7 (31.9 m): East 19A St wing (4 balcony bays + dark-glass stairwell slit + SE corner bay + Jupiter Polyclinic)
 * - V7..V0 (17.5 m): South Street 24 flank (4 fluted dark-glass ribbons + 5 white ACP pilasters)
 */
export const TIGER_TOWER_FOOTPRINT_POLY: ReadonlyArray<readonly [number, number]> = [
  [1.14, 26.92],   // V0: SW corner of South wing
  [1.04, 1.57],    // V1: Inner SW corner
  [-8.67, -7.36],  // V2: Inner chamfer bend
  [-20.24, -8.40], // V3: SW corner of West wing (Nesto side)
  [-20.35, -26.53],// V4: NW corner (Amman St / Nesto alley)
  [-3.82, -26.92], // V5: North corner (start of 45° Roundabout facade)
  [20.23, -5.93],  // V6: East corner (end of 45° Roundabout facade / start of 19A St)
  [18.62, 25.88],  // V7: SE corner (19A St / Street 24 side)
];

/**
 * Computes an inward/outward parallel-offset version of a simple 2D polygon (XZ plane)
 * using clean edge-normal miter intersections (positive `offset` expands outward, negative insets inward).
 */
function offsetPolygonXZ(
  poly: ReadonlyArray<readonly [number, number]>,
  offset: number,
): [number, number][] {
  const n = poly.length;
  // Determine signed area in XZ to pick reliable outward normals
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const [x1, z1] = poly[i];
    const [x2, z2] = poly[(i + 1) % n];
    area2 += x1 * z2 - x2 * z1;
  }
  const sign = area2 > 0 ? 1 : -1;

  const lines = poly.map((p1, i) => {
    const p2 = poly[(i + 1) % n];
    const dx = p2[0] - p1[0];
    const dz = p2[1] - p1[1];
    const len = Math.hypot(dx, dz) || 1;
    // Outward normal
    const nx = (sign * dz) / len;
    const nz = (-sign * dx) / len;
    return {
      x1: p1[0] + nx * offset,
      z1: p1[1] + nz * offset,
      dx,
      dz,
    };
  });

  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = lines[(i - 1 + n) % n];
    const b = lines[i];
    const denom = a.dx * b.dz - a.dz * b.dx;
    if (Math.abs(denom) < 1e-6) {
      out.push([b.x1, b.z1]);
    } else {
      const t = ((b.x1 - a.x1) * b.dz - (b.z1 - a.z1) * b.dx) / denom;
      out.push([a.x1 + t * a.dx, a.z1 + t * a.dz]);
    }
  }
  return out;
}

/**
 * Tiger Tower (Kerala Castle Restaurant / Jupiter Al Nahda Polyclinic / Al Manahool Pharmacy).
 * Native 1:1 15-story L-shaped chamfered corner tower at the 19A St / Amman St Roundabout:
 * - Follows its exact 8-vertex 40.7 m × 53.84 m OpenStreetMap L-shaped chamfered podium footprint
 *   all the way up from the polished black granite commercial podium through all 15 residential floors
 *   and 2-tier stepped silver-white ACP attic cornice
 * - Grand 31.9 m NE 45° Roundabout facade: central dark blue-green glass curtain-wall spine, flanking
 *   curved/cantilevered balconies with teal-blue tinted glass rails, iconic rooftop TIGER · [tiger emblem] · تايجر
 *   crown centered over the spine, and Kerala Castle / Trio / Al Manahool ground-floor retail
 * - East 19A St facade (31.9 m): 4 balcony columns + full-height dark-glass stairwell slit + SE corner
 *   balcony column + Jupiter Al Nahda Polyclinic pink frontage & parking entrance
 * - West (Nesto alley) & South (Street 24) end walls: 4 tall continuous vertical dark-blue glass ribbons
 *   framed by 5 slender white/silver ACP fluted pilasters + Jupiter Polyclinic West billboard
 */
export class TigerTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'tiger_tower_kerala_castle',
    name: 'Tiger Tower (Kerala Castle & Jupiter Polyclinic)',
    godotSlug: 'tiger_tower_kerala_castle',
    street: 'street24',
    category: 'building',
    summary:
      '15-story L-shaped chamfered corner silver-white ACP residential tower at the 19A St / Amman St Roundabout following its exact 40.7 m × 53.84 m footprint with a grand 45° Roundabout facade, central dark-glass spine, glowing TIGER · تايجر rooftop crown, curved teal-glass balconies, fluted 4-ribbon West & South flanks, Kerala Castle Restaurant, Jupiter Al Nahda Polyclinic, and Al Manahool Pharmacy.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.3389,
    bounds: { x: 40.7, y: 58.0, z: 53.84 },
    focusCamera: { x: FOCUS_CAM.x, y: 20.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 26.0, z: FOCUS_TGT.z },
  };

  private makeExtrudedPoly(
    ctx: SceneBuildContext,
    poly: ReadonlyArray<readonly [number, number]>,
    height: number,
    yBottom: number,
    mat: THREE.Material,
    castShadow = true,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    poly.forEach(([px, pz], idx) => {
      if (idx === 0) shape.moveTo(px, -pz);
      else shape.lineTo(px, -pz);
    });
    shape.closePath();
    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    // Clean world-scaled box UVs so ACP grid & granite textures tile evenly on all 8 faces
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const uv = geo.attributes.uv;
    if (pos && norm && uv) {
      for (let i = 0; i < pos.count; i++) {
        const ny = Math.abs(norm.getY(i));
        if (ny > 0.7) {
          uv.setXY(i, pos.getX(i) / 8, pos.getZ(i) / 8);
        } else {
          uv.setXY(i, (pos.getX(i) + pos.getZ(i)) / 10, pos.getY(i) / 10);
        }
      }
      uv.needsUpdate = true;
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Creates an edge-aligned `THREE.Group` centered on segment `pA -> pB` where:
   * - Local `+Z` points directly OUTWARD along the facade normal,
   * - Local `+X` points toward `pA` (RIGHT when standing outside looking at the facade),
   * - Local `-X` points toward `pB` (LEFT when standing outside looking at the facade).
   */
  private createEdgeGroup(
    pA: readonly [number, number],
    pB: readonly [number, number],
  ): { edgeGroup: THREE.Group; len: number } {
    const dx = pB[0] - pA[0];
    const dz = pB[1] - pA[1];
    const len = Math.hypot(dx, dz);
    // Polygon TIGER_TOWER_FOOTPRINT_POLY has signed area2 > 0 in XZ, so outward normal is (+dz/len, -dx/len)
    const nx = dz / len;
    const nz = -dx / len;
    const yaw = Math.atan2(nx, nz);

    const edgeGroup = new THREE.Group();
    edgeGroup.position.set((pA[0] + pB[0]) * 0.5, 0, (pA[1] + pB[1]) * 0.5);
    edgeGroup.rotation.y = yaw;
    return { edgeGroup, len };
  }

  /**
   * Builds a full-height vertical column of 15 curved/chamfered cantilevered residential balconies
   * (white slab bands, dark teal-blue tinted glass railing, recessed shaded sliding doors) on an edge group.
   */
  private addBalconyColumn(
    ctx: SceneBuildContext,
    edgeGroup: THREE.Group,
    cx: number,
    bayW: number,
    podiumH: number,
    floors: number,
    fH: number,
    projectOut = 0.78,
  ): void {
    const mats = ctx.materials;
    const towerH = floors * fH + 0.6;
    const midY = podiumH + towerH * 0.5;

    // Flanking slender vertical cream/silver structural piers framing the balcony stack
    const pierOff = bayW * 0.5 + 0.16;
    this.addBox(ctx, edgeGroup, 0.34, towerH, 0.55, mats.silverCompositeGrid, cx - pierOff, midY, 0.12);
    this.addBox(ctx, edgeGroup, 0.34, towerH, 0.55, mats.silverCompositeGrid, cx + pierOff, midY, 0.12);

    // Continuous dark shaded recessed backdrop behind the balcony sliding doors
    this.addBox(ctx, edgeGroup, bayW - 0.12, towerH - 0.4, 0.14, mats.trioDarkGranite, cx, midY, 0.04, false);

    for (let f = 0; f < floors; f++) {
      const floorBaseY = podiumH + 0.3 + f * fH;
      const winY = floorBaseY + 1.56;

      // Projecting cantilevered white balcony floor slab (slightly chamfered corners feel via layered lip)
      this.addBox(ctx, edgeGroup, bayW + 0.12, 0.32, projectOut + 0.32, mats.alNoorWhiteCladding, cx, floorBaseY + 0.16, projectOut * 0.5, false);

      // Paired dark-blue sliding patio doors separated by a warm cream center mullion
      this.addBox(ctx, edgeGroup, 0.46, 2.35, 0.18, mats.alNoorWhiteCladding, cx, floorBaseY + 1.48, 0.12, false);
      const winHalf = bayW * 0.24;
      const winW = bayW * 0.34;
      this.addBox(ctx, edgeGroup, winW, 1.82, 0.18, mats.trioBlueGlass, cx - winHalf, winY, 0.12, false);
      this.addBox(ctx, edgeGroup, winW, 1.82, 0.18, mats.trioBlueGlass, cx + winHalf, winY, 0.12, false);

      // Lower solid white parapet band + signature dark teal-blue tinted glass railing + chrome top rail
      const railZ = projectOut + 0.08;
      this.addBox(ctx, edgeGroup, bayW + 0.06, 0.36, 0.12, mats.alNoorWhiteCladding, cx, floorBaseY + 0.48, railZ, false);
      this.addBox(ctx, edgeGroup, bayW + 0.04, 0.58, 0.09, mats.alNoorDarkSlateParapet, cx, floorBaseY + 0.94, railZ, false);
      this.addBox(ctx, edgeGroup, bayW + 0.08, 0.06, 0.11, mats.chromeTrim, cx, floorBaseY + 1.25, railZ + 0.01, false);
      // Side returns of the projecting balcony railing
      this.addBox(ctx, edgeGroup, 0.1, 0.96, projectOut, mats.alNoorWhiteCladding, cx - bayW * 0.5, floorBaseY + 0.78, projectOut * 0.5, false);
      this.addBox(ctx, edgeGroup, 0.1, 0.96, projectOut, mats.alNoorWhiteCladding, cx + bayW * 0.5, floorBaseY + 0.78, projectOut * 0.5, false);
    }
  }

  /**
   * Builds the photo-accurate 4-ribbon fluted vertical dark-blue glass elevation (West & South end walls)
   * framed by 5 slender white/silver ACP pilasters running all 15 stories.
   */
  private addFlutedGlassRibbonWall(
    ctx: SceneBuildContext,
    edgeGroup: THREE.Group,
    edgeLen: number,
    podiumH: number,
    floors: number,
    fH: number,
  ): void {
    const mats = ctx.materials;
    const towerH = floors * fH + 0.6;
    const midY = podiumH + towerH * 0.5;
    const ribbonCount = 4;
    const usableW = edgeLen - 2.6;
    const pitch = usableW / ribbonCount;
    const startX = -usableW * 0.5;

    // 5 full-height protruding silver-white ACP pilasters
    for (let i = 0; i <= ribbonCount; i++) {
      const px = startX + i * pitch;
      this.addBox(ctx, edgeGroup, 1.05, towerH + 0.2, 0.58, mats.silverCompositeGrid, px, midY, 0.24);
    }

    // 4 tall continuous recessed dark-blue reflective glass curtain ribbons with floor spandrels & center mullion
    const ribbonW = pitch - 1.05;
    for (let i = 0; i < ribbonCount; i++) {
      const rx = startX + (i + 0.5) * pitch;
      this.addBox(ctx, edgeGroup, ribbonW, towerH - 0.5, 0.16, mats.sapphireCurtainWall, rx, midY, 0.06, false);
      this.addBox(ctx, edgeGroup, 0.16, towerH - 0.5, 0.24, mats.silverCompositeGrid, rx, midY, 0.14, false);
      for (let f = 0; f < floors; f++) {
        const sy = podiumH + 0.3 + f * fH + 0.22;
        this.addBox(ctx, edgeGroup, ribbonW + 0.08, 0.44, 0.26, mats.silverCompositeGrid, rx, sy, 0.15, false);
      }
    }
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const podiumH = 5.2;
    const floors = 15;
    const fH = 2.98;
    const towerH = floors * fH + 0.6; // 45.3 m shaft
    const roofY = podiumH + towerH;   // 50.5 m roof deck

    // ==================== 1. BUILDING-OWNED SIGNAGE ====================
    const tigerCrownSignMat = ctx.signage.getOrCreate('tiger_tower_crown_sign_v2', {
      width: 1024,
      height: 224,
      roughness: 0.24,
      metalness: 0.22,
      emissiveColor: 0xffe4c4,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 1.5,
      draw: (c, cw, ch) => {
        // Transparent-style cool silver ACP backing matching the upper parapet
        const bg = c.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#cfd6df');
        bg.addColorStop(1, '#aeb8c4');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);

        // Bold orange stylized roaring tiger head emblem centered on the crown
        c.save();
        c.translate(cw * 0.5, ch * 0.5);
        c.fillStyle = '#d95b26';
        c.beginPath();
        c.moveTo(-68, -62);
        c.lineTo(54, -76);
        c.lineTo(82, -26);
        c.lineTo(52, 58);
        c.lineTo(-42, 68);
        c.lineTo(-76, 12);
        c.closePath();
        c.fill();
        c.fillStyle = '#f97316';
        c.beginPath();
        c.moveTo(-54, -48);
        c.lineTo(42, -58);
        c.lineTo(64, -18);
        c.lineTo(36, 44);
        c.lineTo(-36, 50);
        c.closePath();
        c.fill();
        // Dark tiger stripes
        c.fillStyle = '#1e293b';
        for (const [sx, sy, sw, sh] of [
          [-38, -36, 26, 9],
          [-26, -16, 32, 9],
          [-32, 8, 28, 9],
          [16, -24, 20, 11],
          [4, 18, 28, 12],
        ] as const) {
          c.fillRect(sx, sy, sw, sh);
        }
        c.restore();

        // Crisp dark-bordered silver/white 3D bilingual lettering: TIGER (left) & تايجر (right)
        c.textBaseline = 'middle';
        c.strokeStyle = '#334155';
        c.lineWidth = 10;
        c.fillStyle = '#f8fafc';
        c.font = '900 108px sans-serif';
        c.textAlign = 'left';
        c.strokeText('TIGER', 48, ch * 0.54);
        c.fillText('TIGER', 48, ch * 0.54);

        c.font = '900 112px serif';
        c.textAlign = 'right';
        c.strokeText('تايجر', cw - 48, ch * 0.52);
        c.fillText('تايجر', cw - 48, ch * 0.52);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#060a12';
        c.fillRect(0, 0, cw, ch);
        c.save();
        c.translate(cw * 0.5, ch * 0.5);
        c.shadowColor = '#fb923c';
        c.shadowBlur = 24;
        c.fillStyle = '#ff7b29';
        c.beginPath();
        c.arc(0, 0, 62, 0, Math.PI * 2);
        c.fill();
        c.restore();

        c.save();
        c.textBaseline = 'middle';
        c.shadowColor = '#60a5fa';
        c.shadowBlur = 22;
        c.fillStyle = '#f0f8ff';
        c.font = '900 108px sans-serif';
        c.textAlign = 'left';
        c.fillText('TIGER', 48, ch * 0.54);
        c.font = '900 112px serif';
        c.textAlign = 'right';
        c.fillText('تايجر', cw - 48, ch * 0.52);
        c.restore();
      },
    });

    const keralaCastleSignMat = ctx.signage.getOrCreate('tiger_kerala_castle_sign', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.35,
      emissiveColor: 0xffdf99,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, '#0f1014');
        grad.addColorStop(0.5, '#1c1917');
        grad.addColorStop(1, '#0f1014');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d4af37';
        c.lineWidth = 6;
        c.strokeRect(8, 8, cw - 16, ch - 16);

        c.fillStyle = '#eab308';
        c.fillRect(46, 56, 56, 82);
        c.fillRect(40, 42, 16, 18);
        c.fillRect(66, 42, 16, 18);
        c.fillRect(92, 42, 16, 18);
        c.fillStyle = '#18181b';
        c.fillRect(64, 96, 20, 42);

        c.fillStyle = '#facc15';
        c.font = '700 44px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('مطعم كيرالا كاستل', cw * 0.54, 58);

        c.fillStyle = '#fde047';
        c.font = '900 56px sans-serif';
        c.fillText('KERALA CASTLE', cw * 0.54, 118);

        c.fillStyle = '#f8fafc';
        c.font = '700 24px sans-serif';
        c.fillText('RESTAURANT  •  SOUTH INDIAN & MALABAR', cw * 0.54, 162);
      },
    });

    const theTrioSignMat = ctx.signage.getOrCreate('tiger_the_trio_sign', {
      width: 512,
      height: 160,
      roughness: 0.3,
      metalness: 0.25,
      emissiveColor: 0xe2e8f0,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#14171c';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#94a3b8';
        c.font = '700 26px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('TO LET  •  056 4334945', cw * 0.5, 42);
        c.fillStyle = '#f8fafc';
        c.font = '800 44px serif';
        c.fillText('The Trio  •  ذا تريو', cw * 0.5, 108);
      },
    });

    const jupiterPolyclinicSignMat = ctx.signage.getOrCreate('tiger_jupiter_polyclinic_sign', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.15,
      emissiveColor: 0xffd6f0,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, '#9d174d');
        grad.addColorStop(0.55, '#be185d');
        grad.addColorStop(1, '#86198f');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f5d0fe';
        c.lineWidth = 4;
        c.strokeRect(6, 6, cw - 12, ch - 12);

        c.strokeStyle = '#ffffff';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(82, ch / 2, 44, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillRect(70, ch / 2 - 26, 24, 52);
        c.fillRect(56, ch / 2 - 12, 52, 24);

        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('JUPITER', 150, 68);

        c.fillStyle = '#f5d0fe';
        c.font = '700 32px sans-serif';
        c.fillText('AL NAHDA POLYCLINIC L.L.C.', 150, 128);

        c.fillStyle = '#ffffff';
        c.font = '700 38px serif';
        c.textAlign = 'right';
        c.fillText('مجمع جوبيتر النهضة الطبي', cw - 36, 70);
      },
    });

    const jupiterWestBillboardMat = ctx.signage.getOrCreate('tiger_jupiter_west_billboard', {
      width: 512,
      height: 512,
      roughness: 0.34,
      metalness: 0.08,
      emissiveColor: 0xffe4f5,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.65,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#9d174d';
        c.fillRect(0, 0, cw, 16);
        c.fillRect(0, ch - 18, cw, 18);

        c.fillStyle = '#86198f';
        c.font = '900 58px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('JUPITER', cw * 0.5, 92);
        c.fillStyle = '#475569';
        c.font = '700 24px sans-serif';
        c.fillText('AL NAHDA POLYCLINIC L.L.C.', cw * 0.5, 144);

        // Department badges down left side (matching photo!)
        const depts = ['GENERAL MEDICINE', 'PEDIATRIC', 'HOMEOPATHY', 'DENTISTRY', 'ORTHOPEDICS'];
        depts.forEach((dept, idx) => {
          const y = 200 + idx * 54;
          c.fillStyle = '#9d174d';
          c.fillRect(28, y, 240, 38);
          c.fillStyle = '#ffffff';
          c.font = '700 18px sans-serif';
          c.textAlign = 'center';
          c.fillText(dept, 148, y + 19);
        });

        // Stylized physician silhouette panel on right half
        c.fillStyle = '#e2e8f0';
        c.fillRect(292, 194, 192, 286);
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.arc(388, 266, 44, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f1f5f9';
        c.beginPath();
        c.moveTo(318, 480);
        c.lineTo(338, 336);
        c.lineTo(438, 336);
        c.lineTo(458, 480);
        c.closePath();
        c.fill();
      },
    });

    const alManahoolPharmacyMat = ctx.signage.getOrCreate('tiger_al_manahool_pharmacy', {
      width: 512,
      height: 160,
      roughness: 0.3,
      metalness: 0.1,
      emissiveColor: 0xd8fff5,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0f766e';
        c.fillRect(0, 0, cw, 16);
        c.fillRect(0, ch - 16, cw, 16);

        c.fillStyle = '#059669';
        c.fillRect(36, 44, 24, 72);
        c.fillRect(12, 68, 72, 24);

        c.fillStyle = '#0f766e';
        c.font = '800 36px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('AL MANAHOOL', 106, 62);
        c.fillStyle = '#15803d';
        c.font = '800 32px sans-serif';
        c.fillText('PHARMACY  صيدلية', 106, 112);
      },
    });

    const roundPharmacyMat = ctx.signage.getOrCreate('tiger_round_pharmacy_disc', {
      width: 256,
      height: 256,
      roughness: 0.25,
      metalness: 0.1,
      emissiveColor: 0xccffea,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#059669';
        c.lineWidth = 18;
        c.beginPath();
        c.arc(cw / 2, ch / 2, 112, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#059669';
        c.fillRect(cw / 2 - 22, ch / 2 - 64, 44, 128);
        c.fillRect(cw / 2 - 64, ch / 2 - 22, 128, 44);
      },
    });

    // ==================== 2. EXACT 8-VERTEX L-SHAPED PODIUM, TOWER SHAFT & CORNICE ====================
    // Ground-floor dark polished black granite commercial podium following the exact 8-vertex OSM polygon
    group.add(this.makeExtrudedPoly(ctx, TIGER_TOWER_FOOTPRINT_POLY, podiumH, 0, mats.trioDarkGranite, true));
    // Crisp silver aluminum transition cornice band between podium and residential shaft
    const podiumBandPoly = offsetPolygonXZ(TIGER_TOWER_FOOTPRINT_POLY, 0.28);
    group.add(this.makeExtrudedPoly(ctx, podiumBandPoly, 0.44, podiumH - 0.04, mats.silverCompositeGrid, false));

    // Main 15-story cool light-silver / pearl-white gridded ACP residential tower following the exact L-shaped footprint!
    const shaftPoly = offsetPolygonXZ(TIGER_TOWER_FOOTPRINT_POLY, -0.18);
    group.add(this.makeExtrudedPoly(ctx, shaftPoly, towerH, podiumH, mats.whiteCompositeGrid, true));

    // Bold 2-tier stepped silver-white ACP attic cornice crown wrapping the entire L-shaped roof silhouette
    group.add(this.makeExtrudedPoly(ctx, TIGER_TOWER_FOOTPRINT_POLY, 0.22, roofY, mats.trioDarkGranite, false));
    group.add(this.makeExtrudedPoly(ctx, offsetPolygonXZ(TIGER_TOWER_FOOTPRINT_POLY, 0.34), 1.24, roofY + 0.22, mats.silverCompositeGrid, true));
    group.add(this.makeExtrudedPoly(ctx, offsetPolygonXZ(TIGER_TOWER_FOOTPRINT_POLY, 0.56), 1.48, roofY + 1.46, mats.whiteCompositeGrid, true));
    group.add(this.makeExtrudedPoly(ctx, offsetPolygonXZ(TIGER_TOWER_FOOTPRINT_POLY, 0.68), 0.22, roofY + 2.94, mats.alNoorWhiteCladding, false));
    group.add(this.makeExtrudedPoly(ctx, offsetPolygonXZ(TIGER_TOWER_FOOTPRINT_POLY, -0.35), 0.16, roofY + 3.04, mats.rooftopConcrete, false));

    const V = TIGER_TOWER_FOOTPRINT_POLY;
    const coreMidY = podiumH + towerH * 0.5;

    // ==================== 3. HERO NE 45° ROUNDABOUT FACADE (V5 -> V6, 31.9 m) ====================
    // Matches image_be46d0f3.png: central dark blue-green glass spine, flanking curved balconies,
    // ground Kerala Castle / Trio / Al Manahool storefronts, and iconic TIGER · تايجر rooftop crown!
    {
      const { edgeGroup } = this.createEdgeGroup(V[5], V[6]);
      // Central tall reflective dark blue-green glass curtain-wall spine (width 5.4 m)
      this.addBox(ctx, edgeGroup, 5.4, towerH - 0.2, 0.42, mats.sapphireCurtainWall, 0, coreMidY, 0.08, false);
      for (const sx of [-3.15, 3.15]) {
        this.addBox(ctx, edgeGroup, 0.92, towerH + 0.3, 0.72, mats.silverCompositeGrid, sx, coreMidY, 0.2);
      }
      for (let f = 0; f < floors; f++) {
        const sy = podiumH + 0.3 + f * fH + 0.14;
        this.addBox(ctx, edgeGroup, 5.5, 0.26, 0.48, mats.silverCompositeGrid, 0, sy, 0.14, false);
      }

      // Paired projecting balconies flanking BOTH sides of the central glass spine + broad corner ACP piers
      this.addBalconyColumn(ctx, edgeGroup, -6.2, 4.6, podiumH, floors, fH, 0.85);
      this.addBalconyColumn(ctx, edgeGroup, 6.2, 4.6, podiumH, floors, fH, 0.85);

      // Broad architectural gridded silver-white corner piers framing the roundabout chamfer (matching photo!)
      for (const px of [-12.0, 12.0]) {
        this.addBox(ctx, edgeGroup, 4.8, towerH + 0.25, 0.58, mats.silverCompositeGrid, px, coreMidY, 0.18);
        // Subtle recessed vertical accent slot inside each broad corner pier
        this.addBox(ctx, edgeGroup, 0.42, towerH - 0.6, 0.62, mats.trioDarkGranite, px, coreMidY, 0.2, false);
      }

      // Ground-floor black granite storefronts along Roundabout chamfer (standing outside looking at facade):
      // Left (-X, near V6 / 19A St): Al Manahool Pharmacy; Center: The Trio / TO LET; Right (+X, near V5 / Amman St): Kerala Castle!
      this.addBox(ctx, edgeGroup, 6.4, 1.45, 0.36, mats.alNoorWhiteCladding, -11.4, 4.05, 0.28);
      this.addPlane(ctx, edgeGroup, 6.0, 1.28, alManahoolPharmacyMat, -11.4, 4.05, 0.48, 0);
      this.addBox(ctx, edgeGroup, 5.8, 2.95, 0.22, mats.trioBlueGlass, -11.4, 1.62, 0.2, false);

      this.addBox(ctx, edgeGroup, 9.6, 1.5, 0.34, mats.trioDarkGranite, -2.2, 4.05, 0.28);
      this.addPlane(ctx, edgeGroup, 9.2, 1.35, theTrioSignMat, -2.2, 4.05, 0.47, 0);
      for (const gx of [-4.6, 0.4]) {
        this.addBox(ctx, edgeGroup, 4.4, 2.95, 0.22, mats.palmInteriorGlow, gx, 1.62, 0.2, false);
      }

      // Iconic KERALA CASTLE RESTAURANT black & gold storefront on right side (toward V5 / Nesto)
      this.addBox(ctx, edgeGroup, 11.8, 1.65, 0.42, mats.trioDarkGranite, 9.2, 4.05, 0.34);
      this.addPlane(ctx, edgeGroup, 11.4, 1.48, keralaCastleSignMat, 9.2, 4.05, 0.57, 0);
      for (const gx of [6.4, 12.2]) {
        this.addBox(ctx, edgeGroup, 4.8, 2.95, 0.22, mats.palmInteriorGlow, gx, 1.62, 0.2, false);
      }

      // Iconic Illuminated Bilingual TIGER · [orange tiger emblem] · تايجر Rooftop Crown Sign (centered over spine!)
      this.addBox(ctx, edgeGroup, 18.6, 3.8, 0.62, mats.silverCompositeGrid, 0, roofY + 3.8, 0.55);
      this.addPlane(ctx, edgeGroup, 18.0, 3.55, tigerCrownSignMat, 0, roofY + 3.8, 0.89, 0);

      group.add(edgeGroup);
    }

    // ==================== 4. EAST 19A ST FACADE (V6 -> V7, 31.9 m) ====================
    // Standing on 19A St looking West: LEFT (-X) is V7 (SE corner / Street 24), RIGHT (+X) is V6 (NE Roundabout).
    // Matches photo: SE corner balcony stack (left), full-height dark-glass stairwell slit, 4 main balcony columns,
    // Jupiter Polyclinic magenta storefront + parking entrance!
    {
      const { edgeGroup } = this.createEdgeGroup(V[6], V[7]);
      // Main 4 balcony columns toward Roundabout (+X): x = -4.2, +1.0, +6.2, +11.4
      for (const bx of [-4.2, 1.0, 6.2, 11.4]) {
        this.addBalconyColumn(ctx, edgeGroup, bx, 4.3, podiumH, floors, fH, 0.72);
      }

      // Full-height dark-glass stairwell slit just right of the SE corner stack
      const stairX = -8.2;
      this.addBox(ctx, edgeGroup, 1.75, towerH - 0.2, 0.36, mats.sapphireCurtainWall, stairX, coreMidY, 0.08, false);
      for (const sx of [stairX - 1.08, stairX + 1.08]) {
        this.addBox(ctx, edgeGroup, 0.42, towerH + 0.2, 0.64, mats.silverCompositeGrid, sx, coreMidY, 0.16);
      }
      for (let f = 0; f < floors; f++) {
        this.addBox(ctx, edgeGroup, 1.85, 0.22, 0.42, mats.silverCompositeGrid, stairX, podiumH + 0.3 + f * fH + 0.12, 0.14, false);
      }

      // Proud SE corner balcony stack (far left, near V7)
      this.addBalconyColumn(ctx, edgeGroup, -12.2, 4.5, podiumH, floors, fH, 0.95);

      // Ground-floor 19A St frontage:
      // North side (near V6, x = +12.5): Al Manahool Pharmacy + projecting circular green-cross lightbox
      this.addBox(ctx, edgeGroup, 5.4, 1.5, 0.36, mats.alNoorWhiteCladding, 12.5, 4.05, 0.28);
      this.addPlane(ctx, edgeGroup, 5.0, 1.32, alManahoolPharmacyMat, 12.5, 4.05, 0.48, 0);
      this.addBox(ctx, edgeGroup, 4.6, 2.9, 0.22, mats.trioBlueGlass, 12.5, 1.6, 0.2, false);

      // Circular green cross pharmacy sign projecting at NE corner (V6)
      this.addBox(ctx, edgeGroup, 0.14, 0.14, 0.9, mats.darkSteel, 15.3, 4.05, 0.55, false);
      const discGeo = ctx.geometries.cylinder(0.68, 0.68, 0.22, 20);
      const disc = new THREE.Mesh(discGeo, mats.chromeTrim);
      disc.rotation.z = Math.PI / 2;
      disc.position.set(15.3, 4.05, 1.15);
      edgeGroup.add(disc);
      this.addPlane(ctx, edgeGroup, 1.24, 1.24, roundPharmacyMat, 15.18, 4.05, 1.15, -Math.PI / 2);
      this.addPlane(ctx, edgeGroup, 1.24, 1.24, roundPharmacyMat, 15.42, 4.05, 1.15, Math.PI / 2);

      // Center-North (x = +1.8): Bright magenta JUPITER AL NAHDA POLYCLINIC storefront sign (14.4 m wide!)
      this.addBox(ctx, edgeGroup, 14.4, 1.65, 0.42, mats.trioDarkGranite, 1.8, 4.05, 0.34);
      this.addPlane(ctx, edgeGroup, 14.0, 1.48, jupiterPolyclinicSignMat, 1.8, 4.05, 0.57, 0);
      for (const gx of [-2.4, 1.8, 6.0]) {
        this.addBox(ctx, edgeGroup, 3.8, 2.95, 0.22, mats.palmInteriorGlow, gx, 1.62, 0.2, false);
      }

      // South side (x = -8.2): Recessed dark parking garage entrance + service utility door at SE corner (x = -13.0)
      this.addBox(ctx, edgeGroup, 4.8, 3.8, 0.36, mats.darkSteel, -8.2, 1.9, 0.08, false);
      this.addBox(ctx, edgeGroup, 2.4, 3.2, 0.22, mats.louverDoor, -13.0, 1.6, 0.2, false);

      group.add(edgeGroup);
    }

    // ==================== 5. SOUTH STREET 24 FLANK (V7 -> V0, 17.5 m) ====================
    // 4 tall continuous vertical dark-blue glass ribbons + 5 white ACP pilasters!
    {
      const { edgeGroup, len } = this.createEdgeGroup(V[7], V[0]);
      this.addFlutedGlassRibbonWall(ctx, edgeGroup, len, podiumH, floors, fH);
      // Clean white-stone concrete parking ramp wall along ground floor
      this.addBox(ctx, edgeGroup, len - 0.8, 3.2, 0.34, mats.alNoorWhiteCladding, 0, 1.6, 0.24, false);
      this.addBox(ctx, edgeGroup, 5.2, 2.8, 0.24, mats.darkSteel, -3.6, 1.45, 0.32, false);
      group.add(edgeGroup);
    }

    // ==================== 6. NORTH AMMAN ST WING (V4 -> V5, 16.5 m) ====================
    // Standing on Amman St looking South: LEFT (-X) is V5 (Roundabout), RIGHT (+X) is V4 (NW Nesto alley corner).
    {
      const { edgeGroup } = this.createEdgeGroup(V[4], V[5]);
      this.addBalconyColumn(ctx, edgeGroup, -3.4, 5.0, podiumH, floors, fH, 0.82);
      this.addBalconyColumn(ctx, edgeGroup, 3.6, 5.0, podiumH, floors, fH, 0.82);
      // Kerala Castle wrap-around gold-on-black canopy sign wrapping to NW corner (V4, +X)
      this.addBox(ctx, edgeGroup, 10.6, 1.65, 0.42, mats.trioDarkGranite, 1.6, 4.05, 0.34);
      this.addPlane(ctx, edgeGroup, 10.2, 1.48, keralaCastleSignMat, 1.6, 4.05, 0.57, 0);
      for (const gx of [-1.2, 4.2]) {
        this.addBox(ctx, edgeGroup, 4.4, 2.95, 0.22, mats.palmInteriorGlow, gx, 1.62, 0.2, false);
      }
      group.add(edgeGroup);
    }

    // ==================== 7. WEST NESTO ALLEY FLANK (V3 -> V4, 18.1 m) ====================
    // Standing in alley looking East: LEFT (-X) is V4 (NW Amman St corner), RIGHT (+X) is V3 (SW corner).
    // 4 tall continuous vertical dark-blue glass ribbons + large white JUPITER POLYCLINIC billboard on right podium!
    {
      const { edgeGroup, len } = this.createEdgeGroup(V[3], V[4]);
      this.addFlutedGlassRibbonWall(ctx, edgeGroup, len, podiumH, floors, fH);
      // Large vertical JUPITER AL NAHDA POLYCLINIC white billboard mounted on the dark granite podium wall (near V3, +X)
      this.addBox(ctx, edgeGroup, 6.4, 4.8, 0.26, mats.alNoorWhiteCladding, 3.6, 2.75, 0.22);
      this.addPlane(ctx, edgeGroup, 6.0, 4.5, jupiterWestBillboardMat, 3.6, 2.75, 0.37, 0);
      // Dark glazed lobby / service wall beside billboard toward NW corner (V4, -X)
      this.addBox(ctx, edgeGroup, 6.6, 3.6, 0.22, mats.trioBlueGlass, -4.2, 2.1, 0.16, false);
      group.add(edgeGroup);
    }

    // ==================== 8. INNER SW COURTYARD WALLS (V0->V1, V1->V2, V2->V3) ====================
    for (const [pA, pB] of [
      [V[0], V[1]],
      [V[1], V[2]],
      [V[2], V[3]],
    ] as const) {
      const { edgeGroup, len } = this.createEdgeGroup(pA, pB);
      const count = Math.max(2, Math.floor((len - 2.0) / 4.2));
      const span = len - 2.6;
      const pitch = span / count;
      for (let i = 0; i < count; i++) {
        const rx = -span * 0.5 + (i + 0.5) * pitch;
        this.addBox(ctx, edgeGroup, pitch * 0.58, towerH - 1.0, 0.14, mats.sapphireCurtainWall, rx, coreMidY, 0.05, false);
        for (let f = 0; f < floors; f++) {
          this.addBox(ctx, edgeGroup, pitch * 0.62, 0.52, 0.2, mats.silverCompositeGrid, rx, podiumH + 0.3 + f * fH + 0.24, 0.1, false);
        }
      }
      group.add(edgeGroup);
    }

    // ==================== 9. L-SHAPED STEPPED ROOFTOP MECHANICAL PENTHOUSE & EQUIPMENT ====================
    const deckY = roofY + 3.16;
    const pent1Poly = offsetPolygonXZ(TIGER_TOWER_FOOTPRINT_POLY, -4.4);
    group.add(this.makeExtrudedPoly(ctx, pent1Poly, 2.9, deckY, mats.silverCompositeGrid, true));
    group.add(this.makeExtrudedPoly(ctx, offsetPolygonXZ(pent1Poly, 0.28), 0.26, deckY + 2.9, mats.alNoorWhiteCladding, false));

    // Tier 2 elevator override core over the central NE chamfer intersection
    this.addBox(ctx, group, 9.2, 2.3, 9.2, mats.whiteCompositeGrid, 2.5, deckY + 3.16 + 1.15, -6.5);
    this.addBox(ctx, group, 9.6, 0.24, 9.6, mats.silverCompositeGrid, 2.5, deckY + 5.58, -6.5, false);

    // Rooftop AC chiller units, water tanks & slender telecom antenna masts
    for (const [ax, az] of [
      [-12.5, -18.5],
      [-8.5, -18.5],
      [9.5, 16.5],
      [9.5, 20.5],
      [13.0, 12.0],
    ] as const) {
      this.addBox(ctx, group, 1.8, 1.25, 1.3, mats.acCondenserUnit, ax, deckY + 0.62, az, false);
    }
    for (const tz of [14.5, 18.2]) {
      this.addCylinder(ctx, group, 1.05, 1.05, 1.95, mats.damasWaterTank, 5.2, deckY + 0.98, tz, 14, false);
    }
    for (const [mx, mz, mh] of [
      [-15.0, -21.5, 3.0],
      [14.0, 21.0, 2.6],
      [15.5, -2.5, 3.2],
      [-2.0, -21.0, 2.8],
    ] as const) {
      this.addCylinder(ctx, group, 0.055, 0.075, mh, mats.darkSteel, mx, deckY + mh * 0.5, mz, 6, false);
    }
  }
}
