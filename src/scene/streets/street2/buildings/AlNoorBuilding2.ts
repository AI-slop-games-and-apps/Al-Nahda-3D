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
  uvScaleV = 34.4,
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
        // Horizontal roof/soffit cap
        uv.setXY(i, x / uvScaleU, z / uvScaleU);
      } else {
        // Vertical wall face: project cleanly along horizontal tangent direction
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
  // Compute slightly inset inner corner so the 2 outer edges form a crisp L-shaped parapet wall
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
      uv.setXY(i, horiz / 3.8, y / Math.max(0.1, height));
    }
    uv.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Al Noor Building 2 — Street 2 Flagship Hero Landmark (North Avenue / Street 24).
 * Sculpted directly from 3-angle parallax photography and top-view architectural sketch:
 * - True 18-vertex symmetric Butterfly-H Sawtooth 2D floorplate:
 *   recessed central waist flanked by 4 diagonal 45° butterfly wings with 3 sharp sawtooth peaks
 *   on both Street 24 (+z) and Amman St (-z) clad in white & cool-silver horizontally banded ACP
 * - Full-height deep petrol-teal vertical nose stripes wrapping all 6 sharp sawtooth apexes & 4 shoulders
 * - 4 outer 45° corner wings carrying 9 stacked pointed right-triangle cantilevered balconies
 *   (brushed silver-white lower ACP band + reflective ocean-teal glass upper balustrade + chrome rail),
 *   1 curved transition balcony on Floor 10, and taller stepped corner wing crowns framing double-height
 *   gridded blue-glass drum conservatories on Floors 11–12
 * - 4 deep inner V-notches holding 11 stacked semicircular curved bow balconies with matching two-tone
 *   silver ACP + ocean-teal glass balustrades & angled recessed apartment sliding glass doors
 * - Recessed East & West central waist loggias + silver-white arched 4-portal Street 24 podium
 *   (louvered substation & garage ramp, AL NOOR BUILDING 2, بناية النور ٢, ochre-black zigzag marble lobby,
 *   open ENTRY drive-through tunnel, and North Amman St retail strip)
 */
export class AlNoorBuilding2 extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_noor_tower',
    name: 'Al Noor Building 2',
    godotSlug: 'al_noor_tower',
    street: 'street2',
    category: 'building',
    summary:
      '12-story flagship Butterfly-H sawtooth ACP tower with 3 sharp petrol-teal peaks per facade, pointed triangular outer corner balconies, semicircular inner V-notch bow balconies (silver ACP lower fascia + teal-glass upper rails), top-floor gridded blue-glass conservatory drums in taller corner crowns, recessed central waist loggias, and arched silver AL NOOR BUILDING 2 podium.',
    position: { x: AL_NOOR_POS.x, y: 0, z: AL_NOOR_POS.z },
    rotationY: -0.26,
    bounds: { x: 29.2, y: 40, z: 20.6 },
    focusCamera: { x: 64, y: 14.5, z: -26 },
    focusTarget: { x: AL_NOOR_POS.x, y: 18, z: AL_NOOR_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned English & Arabic silver-grey ACP canopy signs + Street 24 decorative white arch fascia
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
        // Sweeping architectural white quarter-circle arch accent matching Street 24 photos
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

    const podW = 29.2;
    const podD = 20.4;
    const podiumH = 5.0;
    const podFrontZ = podD / 2; // +10.2

    // 2. Ground-Floor Silver-White ACP Podium (Street 24 +Z frontage + Amman St -Z retail)
    this.addBox(ctx, group, podW, podiumH, podD, mats.silverCompositeGrid, 0, podiumH / 2, 0);
    this.addBox(ctx, group, podW + 0.4, 0.34, podD + 0.4, mats.alNoorWhiteCladding, 0, podiumH + 0.14, 0);
    this.addBox(ctx, group, podW - 0.6, 0.14, podD - 0.6, mats.rooftopConcrete, 0, podiumH + 0.32, 0, false);

    // Helper for projecting silver-white ACP Street 24 podium portals + recessed rooftop 3-bar railing slots
    const addSilverPortal = (cx: number, pw: number, depthOut: number) => {
      const zFace = podFrontZ + depthOut;
      this.addBox(ctx, group, 0.72, podiumH, depthOut + 0.35, mats.silverCompositeGrid, cx - pw / 2 + 0.36, podiumH / 2, podFrontZ + depthOut / 2 - 0.1);
      this.addBox(ctx, group, 0.72, podiumH, depthOut + 0.35, mats.silverCompositeGrid, cx + pw / 2 - 0.36, podiumH / 2, podFrontZ + depthOut / 2 - 0.1);
      this.addBox(ctx, group, pw, 1.32, depthOut + 0.38, mats.silverCompositeGrid, cx, podiumH - 0.66, podFrontZ + depthOut / 2 - 0.1);
      this.addBox(ctx, group, pw + 0.16, 0.2, depthOut + 0.46, mats.alNoorWhiteCladding, cx, podiumH + 0.08, podFrontZ + depthOut / 2 - 0.08);
      // Recessed dark rooftop parapet slot with twin horizontal chrome railing bars (exact detail in photos!)
      this.addBox(ctx, group, pw * 0.56, 0.42, 0.22, mats.trioDarkGranite, cx, podiumH + 0.46, zFace - 0.04, false);
      this.addBox(ctx, group, pw * 0.58, 0.05, 0.06, mats.chromeTrim, cx, podiumH + 0.38, zFace + 0.06, false);
      this.addBox(ctx, group, pw * 0.58, 0.05, 0.06, mats.chromeTrim, cx, podiumH + 0.54, zFace + 0.06, false);
      return zFace;
    };

    // Portal 1 (Far-West, x = -11.0): Sweeping white arch fascia, TO LET, louvered substation doors, & basement garage ramp
    const p1Z = addSilverPortal(-11.0, 7.6, 1.15);
    this.addPlane(ctx, group, 3.2, 1.25, podiumArchAccentMat, -13.0, podiumH - 0.64, p1Z + 0.11);
    this.addPlane(ctx, group, 2.0, 0.85, mats.alNoorToLetSign, -10.8, podiumH - 0.64, p1Z + 0.12);
    this.addBox(ctx, group, 3.4, 3.25, 0.24, mats.louverDoor, -12.3, 1.72, podFrontZ + 0.5, false);
    this.addBox(ctx, group, 2.9, 3.4, 0.75, mats.trioDarkGranite, -8.8, 1.7, podFrontZ + 0.12, false);
    this.addBox(ctx, group, 0.28, 0.95, 0.28, mats.barrierRed, -7.5, 0.48, podFrontZ + 0.85, false);
    this.addBox(ctx, group, 2.5, 0.08, 0.08, mats.barrierWhite, -8.8, 0.88, podFrontZ + 0.85, false);

    // Portal 2 (Center-West Main Lobby, x = -3.4): AL NOOR BUILDING 2 + recessed glazed entrance + steps + shrubs
    const p2Z = addSilverPortal(-3.4, 7.2, 1.55);
    this.addPlane(ctx, group, 5.8, 0.84, alNoorSignEnMat, -3.4, podiumH - 0.66, p2Z + 0.12);
    this.addBox(ctx, group, 5.8, 3.7, 1.25, mats.trioDarkGranite, -3.4, 1.9, podFrontZ - 0.25, false);
    this.addBox(ctx, group, 3.8, 3.1, 0.18, mats.alNoorCobaltGlass, -3.4, 1.75, podFrontZ + 0.15, false);
    this.addBox(ctx, group, 1.6, 3.6, 0.22, mats.alNoorZigzagMarble, -5.6, 1.9, podFrontZ + 0.42, false);
    for (let s = 0; s < 3; s++) {
      this.addBox(ctx, group, 5.6 - s * 0.2, 0.15, 1.45 - s * 0.34, mats.trioDarkGranite, -3.4, 0.08 + s * 0.15, podFrontZ + 0.78 - s * 0.16);
    }
    // Signature lush green entrance shrub planter separating English & Arabic lobby bays
    this.addBox(ctx, group, 1.35, 0.5, 0.95, mats.alNoorWhiteCladding, 0.25, 0.25, podFrontZ + 1.12, false);
    this.addSphere(ctx, group, 0.72, mats.treeFoliageLight, 0.25, 1.05, podFrontZ + 1.12, 10, 8, false);

    // Portal 3 (Center-East Arabic Lobby, x = +3.9): بناية النور ٢ + warm ochre-gold & black zigzag marble lobby wall
    const p3Z = addSilverPortal(3.9, 7.2, 1.55);
    this.addPlane(ctx, group, 5.6, 0.84, alNoorSignArMat, 3.9, podiumH - 0.66, p3Z + 0.12);
    this.addBox(ctx, group, 5.6, 3.65, 1.1, mats.trioDarkGranite, 3.9, 1.85, podFrontZ - 0.2, false);
    this.addBox(ctx, group, 5.2, 3.6, 0.22, mats.alNoorZigzagMarble, 3.9, 1.9, podFrontZ + 0.38, false);
    for (let s = 0; s < 3; s++) {
      this.addBox(ctx, group, 5.4 - s * 0.2, 0.15, 1.4 - s * 0.34, mats.trioDarkGranite, 3.9, 0.08 + s * 0.15, podFrontZ + 0.76 - s * 0.16);
    }
    // Red fire-hose cabinet box on East lobby pier (exact detail in photo 1!)
    this.addBox(ctx, group, 0.62, 0.72, 0.16, mats.barrierRed, 7.22, 1.15, p3Z + 0.1, false);

    // Portal 4 (Far-East Drive-Through Entry Tunnel & Service Doors, x = +11.2): Sweeping arch + ENTRY tunnel + white louvers
    const p4Z = addSilverPortal(11.2, 7.2, 1.15);
    this.addPlane(ctx, group, 2.8, 1.25, podiumArchAccentMat, 8.9, podiumH - 0.64, p4Z + 0.11);
    this.addBox(ctx, group, 3.4, 3.55, 1.8, mats.trioDarkGranite, 9.6, 1.78, podFrontZ - 0.2, false);
    this.addBox(ctx, group, 2.6, 3.2, 0.22, mats.louverDoor, 13.0, 1.7, podFrontZ + 0.48, false);

    // 3. True 18-Vertex Butterfly-H Sawtooth Main Tower Shaft (11 residential floors)
    const floors = 11;
    const fH = 2.84;
    const mainShaftH = floors * fH + 0.45; // 31.69 m (from y=5.0 to y=36.69)
    const shaftTopY = podiumH + mainShaftH;

    const mainShaftGeo = ctx.geometries.trackUnique(
      createArchitecturalPrismGeometry(AL_NOOR_FOOTPRINT_POINTS, mainShaftH, 26.0, mainShaftH),
    );
    const mainShaftMesh = new THREE.Mesh(mainShaftGeo, mats.alNoorTileGrid);
    mainShaftMesh.position.set(0, podiumH, 0);
    mainShaftMesh.castShadow = true;
    mainShaftMesh.receiveShadow = true;
    group.add(mainShaftMesh);

    // Recessed waterproofed roof deck + crisp white parapet ring on the main butterfly roof
    const parapetGeo = ctx.geometries.trackUnique(
      createArchitecturalPrismGeometry(AL_NOOR_FOOTPRINT_POINTS, 0.9, 26.0, 12.0),
    );
    const parapetMesh = new THREE.Mesh(parapetGeo, mats.alNoorWhiteCladding);
    parapetMesh.position.set(0, shaftTopY, 0);
    parapetMesh.castShadow = true;
    group.add(parapetMesh);

    const roofDeckGeo = ctx.geometries.trackUnique(
      createArchitecturalPrismGeometry(AL_NOOR_FOOTPRINT_POINTS, 0.14, 16.0, 16.0),
    );
    const roofDeckMesh = new THREE.Mesh(roofDeckGeo, mats.rooftopConcrete);
    roofDeckMesh.position.set(0, shaftTopY + 0.82, 0);
    roofDeckMesh.scale.set(0.96, 1, 0.96);
    group.add(roofDeckMesh);

    // 4. Full-Height Sleek Petrol-Teal Vertical Nose Stripes on All 6 Sawtooth Peaks & 4 Outer Shoulders
    // Outer 4 corner peaks rise a crisp +2.55m above the central sawtooth parapet to frame the conservatory drums
    const crownExtraH = 2.55;
    for (const peak of AL_NOOR_PEAK_POSITIONS) {
      const isOuterPeak = Math.abs(peak.x) > 1.0;
      const stripeH = mainShaftH + (isOuterPeak ? crownExtraH + 0.85 : 1.05);
      const nose = this.addBox(
        ctx,
        group,
        0.78,
        stripeH,
        0.78,
        mats.alNoorTealBand,
        peak.x,
        podiumH + stripeH / 2,
        peak.z,
      );
      nose.rotation.y = Math.PI / 4;
    }
    for (const sh of AL_NOOR_SHOULDER_POSITIONS) {
      const stripeH = mainShaftH + crownExtraH + 0.85;
      const rib = this.addBox(
        ctx,
        group,
        0.68,
        stripeH,
        0.68,
        mats.alNoorTealBand,
        sh.x,
        podiumH + stripeH / 2,
        sh.z,
      );
      rib.rotation.y = Math.PI / 4;
    }

    // Iconic white "TO LET / 056 7050 507" leasing plaque mounted on the lower South Center diagonal wall
    const toLetPlaque = this.addPlane(ctx, group, 2.25, 1.32, mats.alNoorToLetSign, -2.05, podiumH + 1.85, 8.05);
    toLetPlaque.rotation.y = -Math.PI * 0.24;

    // 5. Four Inner V-Notches: 11 Stacked Semicircular Curved Bow Balconies (Silver Lower ACP + Ocean-Teal Upper Glass!)
    const curvedRadius = 2.58;
    const southArcStart = -Math.PI * 0.42;
    const northArcStart = Math.PI * 0.58;
    const arcSweep = Math.PI * 0.84;

    const southSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius + 0.08, curvedRadius + 0.08, 0.24, 20, 1, false, southArcStart, arcSweep),
    );
    const southLowerSilverGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius, curvedRadius, 0.56, 20, 1, false, southArcStart, arcSweep),
    );
    const southUpperTealGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius - 0.02, curvedRadius - 0.02, 0.54, 20, 1, true, southArcStart, arcSweep),
    );
    const southRailCapGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius + 0.02, curvedRadius + 0.02, 0.08, 20, 1, false, southArcStart, arcSweep),
    );

    const northSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius + 0.08, curvedRadius + 0.08, 0.24, 20, 1, false, northArcStart, arcSweep),
    );
    const northLowerSilverGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius, curvedRadius, 0.56, 20, 1, false, northArcStart, arcSweep),
    );
    const northUpperTealGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curvedRadius - 0.02, curvedRadius - 0.02, 0.54, 20, 1, true, northArcStart, arcSweep),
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
        const y = podiumH + 0.45 + i * fH;

        const slab = new THREE.Mesh(slabGeo, mats.alNoorWhiteCladding);
        slab.position.set(notch.x, y + 0.06, notch.z);
        slab.castShadow = true;
        group.add(slab);

        // Two-tone curved parapet: brushed silver-white lower ACP fascia + ocean-teal reflective glass upper rail
        const lowerBand = new THREE.Mesh(silverGeo, mats.silverCompositeGrid);
        lowerBand.position.set(notch.x, y + 0.42, notch.z);
        group.add(lowerBand);

        const upperGlass = new THREE.Mesh(tealGeo, mats.alNoorTealBalconyGlass);
        upperGlass.position.set(notch.x, y + 0.96, notch.z);
        group.add(upperGlass);

        const topCap = new THREE.Mesh(capGeo, mats.chromeTrim);
        topCap.position.set(notch.x, y + 1.25, notch.z);
        group.add(topCap);

        // Angled recessed apartment sliding glass doors on both 45° V-notch walls behind the balcony
        for (const [wx, wz, rotY] of [notch.leftWall, notch.rightWall] as const) {
          const win = this.addBox(ctx, group, 2.2, 1.88, 0.18, mats.trioBlueGlass, wx, y + 1.28, wz, false);
          win.rotation.y = rotY;
        }
      }
    }

    // 6. Four Outer 45° Butterfly Corner Wings:
    //    - Floors 1–9: Pointed 90° Right-Triangle Cantilevered Balconies (exact match to sketch & parallax photos!)
    //    - Floor 10: Semicircular Transition Balcony
    //    - Floors 11–12: Compact Stepped Corner Crown + Double-Height Gridded Blue-Glass Conservatory Drum
    const drumRadius = 2.08;
    const drumH = fH * 1.72; // ~4.88 m spanning top floor + stepped corner crown
    const drumY = podiumH + 0.45 + 10 * fH + drumH / 2 - 0.15;

    for (const wing of AL_NOOR_CORNER_WINGS) {
      const triPts: readonly FootprintPoint2D[] = [wing.shoulder, wing.prow, wing.peak];
      const triSlabGeo = ctx.geometries.trackUnique(
        createArchitecturalPrismGeometry(triPts, 0.22, 6.0, 1.0),
      );
      const triLowerSilverGeo = ctx.geometries.trackUnique(
        createTriangularBalconyRailGeometry(wing.shoulder, wing.prow, wing.peak, 0.52, 0.2),
      );
      const triUpperTealGeo = ctx.geometries.trackUnique(
        createTriangularBalconyRailGeometry(wing.shoulder, wing.prow, wing.peak, 0.5, 0.12),
      );
      const triCapGeo = ctx.geometries.trackUnique(
        createTriangularBalconyRailGeometry(wing.shoulder, wing.prow, wing.peak, 0.08, 0.16),
      );

      // Floors 1–9 (i = 0..8): Pointed triangular cantilevered balconies
      for (let i = 0; i < 9; i++) {
        const y = podiumH + 0.45 + i * fH;

        const slab = new THREE.Mesh(triSlabGeo, mats.alNoorWhiteCladding);
        slab.position.set(0, y, 0);
        slab.castShadow = true;
        group.add(slab);

        const silverRail = new THREE.Mesh(triLowerSilverGeo, mats.silverCompositeGrid);
        silverRail.position.set(0, y + 0.2, 0);
        group.add(silverRail);

        const tealGlass = new THREE.Mesh(triUpperTealGeo, mats.alNoorTealBalconyGlass);
        tealGlass.position.set(0, y + 0.72, 0);
        group.add(tealGlass);

        const cap = new THREE.Mesh(triCapGeo, mats.chromeTrim);
        cap.position.set(0, y + 1.22, 0);
        group.add(cap);

        // Recessed apartment glass sliding doors along the 45° diagonal corner wall behind the triangular balcony
        const diagWin = this.addBox(
          ctx,
          group,
          3.2,
          1.88,
          0.18,
          mats.trioBlueGlass,
          wing.diagMid.x,
          y + 1.28,
          wing.diagMid.z,
          false,
        );
        diagWin.rotation.y = wing.diagRotY;
      }

      // Floor 10 (i = 9): Curved transition balcony right beneath the glass conservatory drum
      const y10 = podiumH + 0.45 + 9 * fH;
      const transSlabGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumRadius + 0.06, drumRadius + 0.06, 0.22, 18, 1, false, wing.drumThetaStart, wing.drumThetaLength),
      );
      const transSilverGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumRadius, drumRadius, 0.52, 18, 1, false, wing.drumThetaStart, wing.drumThetaLength),
      );
      const transTealGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumRadius - 0.02, drumRadius - 0.02, 0.5, 18, 1, true, wing.drumThetaStart, wing.drumThetaLength),
      );

      const tSlab = new THREE.Mesh(transSlabGeo, mats.alNoorWhiteCladding);
      tSlab.position.set(wing.drumCenter.x, y10 + 0.08, wing.drumCenter.z);
      group.add(tSlab);
      const tSilver = new THREE.Mesh(transSilverGeo, mats.silverCompositeGrid);
      tSilver.position.set(wing.drumCenter.x, y10 + 0.42, wing.drumCenter.z);
      group.add(tSilver);
      const tTeal = new THREE.Mesh(transTealGeo, mats.alNoorTealBalconyGlass);
      tTeal.position.set(wing.drumCenter.x, y10 + 0.92, wing.drumCenter.z);
      group.add(tTeal);
      const diagWin10 = this.addBox(
        ctx,
        group,
        3.1,
        1.88,
        0.18,
        mats.trioBlueGlass,
        wing.diagMid.x,
        y10 + 1.28,
        wing.diagMid.z,
        false,
      );
      diagWin10.rotation.y = wing.diagRotY;

      // Compact stepped corner wing crown tracing the exact outer butterfly wing polygon (zero interior roof overlap)
      const signX = Math.sign(wing.peak.x);
      const signZ = Math.sign(wing.peak.z);
      const crownWingPts: readonly FootprintPoint2D[] = [
        wing.shoulder,
        wing.peak,
        { x: signX * 6.0, z: signZ * 7.4 },
        { x: signX * 9.8, z: signZ * 4.55 },
      ];
      const crownWingGeo = ctx.geometries.trackUnique(
        createArchitecturalPrismGeometry(crownWingPts, crownExtraH + 0.75, 22.0, crownExtraH + 0.75),
      );
      const crownWingMesh = new THREE.Mesh(crownWingGeo, mats.alNoorTileGrid);
      crownWingMesh.position.set(0, shaftTopY, 0);
      crownWingMesh.castShadow = true;
      group.add(crownWingMesh);

      const crownCapGeo = ctx.geometries.trackUnique(
        createArchitecturalPrismGeometry(crownWingPts, 0.22, 16.0, 16.0),
      );
      const crownCapMesh = new THREE.Mesh(crownCapGeo, mats.alNoorWhiteCladding);
      crownCapMesh.position.set(0, shaftTopY + crownExtraH + 0.75, 0);
      group.add(crownCapMesh);

      // Floors 11–12: Double-height curved gridded blue-glass conservatory drum tucked cleanly inside the corner wing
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
        ring.scale.set(1, ry === drumY ? 0.52 : 1, 1);
        ring.position.set(wing.drumCenter.x, ry, wing.drumCenter.z);
        group.add(ring);
      }
    }

    // 7. Recessed Central Waist Flank Loggias (West -x & East +x indented sides, z ∈ [-2.8, +2.8])
    for (const sx of [-1, 1] as const) {
      const wx = sx * 7.0;
      for (let i = 0; i < floors; i++) {
        const y = podiumH + 0.45 + i * fH;
        // Projecting horizontal waist balcony slab + two-tone silver/teal rail + recessed dark apartment doors
        this.addBox(ctx, group, 1.25, 0.22, 5.2, mats.alNoorWhiteCladding, wx + sx * 0.52, y + 0.08, 0, false);
        this.addBox(ctx, group, 0.14, 0.5, 5.1, mats.silverCompositeGrid, wx + sx * 1.1, y + 0.4, 0, false);
        this.addBox(ctx, group, 0.1, 0.48, 5.1, mats.alNoorTealBalconyGlass, wx + sx * 1.1, y + 0.9, 0, false);
        this.addBox(ctx, group, 0.2, 1.88, 4.2, mats.trioBlueGlass, wx + sx * 0.06, y + 1.28, 0, false);
      }
    }

    // 8. Central Rooftop Mechanical Penthouse Core & Split-AC Condenser Bank
    this.addBox(ctx, group, 9.6, 2.35, 7.6, mats.silverCompositeGrid, 0, shaftTopY + 1.95, 0);
    this.addBox(ctx, group, 10.0, 0.24, 8.0, mats.alNoorWhiteCladding, 0, shaftTopY + 3.22, 0, false);
    for (const acX of [-3.8, -2.2, 2.2, 3.8]) {
      this.addBox(ctx, group, 0.9, 0.68, 0.4, mats.acCondenserUnit, acX, shaftTopY + 1.25, 4.5, false);
    }

    // 9. North (-Z) Amman St Ground-Floor Retail Strip:
    // Chinchaus Restaurant (red) -> Al Noor Building 2 -> Noor Al Mandi (gold/brown) -> Royal Smoking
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
        c.fillText('CHINCHAUS', cw / 2, 48);
        c.fillStyle = '#fde047';
        c.font = '700 28px sans-serif';
        c.fillText('RESTAURANT  مطعم تشينشاوس', cw / 2, 92);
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
        c.font = '700 36px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('مطعم نور المندي', cw / 2, 44);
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

    const northPodZ = -podD / 2 - 0.08;
    this.addPlane(ctx, group, 7.6, 1.45, chinchausMat, 10.6, 4.25, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 7.0, 3.0, 0.22, mats.palmInteriorGlow, 10.6, 1.75, northPodZ + 0.06, false);

    this.addPlane(ctx, group, 5.2, 1.05, alNoorSignEnMat, 3.4, 4.25, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 4.6, 3.0, 0.22, mats.alNoorCobaltGlass, 3.4, 1.75, northPodZ + 0.06, false);

    this.addPlane(ctx, group, 8.6, 1.45, noorAlMandiMat, -4.0, 4.25, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 8.0, 3.0, 0.22, mats.palmInteriorGlow, -4.0, 1.75, northPodZ + 0.06, false);

    this.addPlane(ctx, group, 5.4, 1.45, royalSmokingMat, -11.6, 4.25, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 4.8, 3.0, 0.22, mats.trioDarkGranite, -11.6, 1.75, northPodZ + 0.06, false);
  }
}
