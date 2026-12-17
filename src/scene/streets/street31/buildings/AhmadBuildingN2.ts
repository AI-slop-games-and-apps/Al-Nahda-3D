import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 5. Ahmad Building N2 (NE corner of Street 31 & Street 26, across from Novo Pharmacy Corner)
 *
 * Built natively at 1:1 true real-world meters on its verified 4-point OSM trapezoid footprint
 * (34.34m x 23.61m, way 377464340), cross-checked against Google Street View Dec 2025:
 * - Ground & Mezzanine Podium (y = 0..6.8m) extruded from its exact OSM trapezoid polygon
 *   [[-15.77,-10.23], [17.06,-11.13], [17.17,11.13], [-14.39,9.39]] in warm camel-sand stucco:
 *   - South (+Z, Street 26) Elevation: Recessed dark-and-cream striped marble residential lobby
 *     topped by the yellow "TO LET / للإيجار 050-4524764" banner, dark-tinted mezzanine glass
 *     ribbon, and security ground windows
 *   - North (-Z, Alley facing P557 SS 11481): 1-story covered driveway bridge ("Max. Height Limit
 *     2.2m" + blue "Entry / دخول" plaque + red/white boom barrier) and white louvered doors
 * - Upper 13 Residential Stories (G+M+13, y = 6.8..46.6m):
 *   - South (+Z, Street 26) Face: Iconic intersecting brutalist white-cream cantilevered concrete
 *     T-frames & stepped piers projecting over the TO LET lobby, framing recessed balconies
 *   - South-West Corner: Full-height vertical reflective dark-blue glass stairwell curtain spine
 *   - West (-X, Street 31) Face: 13 floors of signature prow-chamfered wrap-around balconies
 *     with slatted soffits and dark-blue tinted glass balustrades
 *   - North-West Corner: Broad vertical camel-sand shear-wall tower rising above the roofline with
 *     2 signature small dark square vents near the top parapet
 */
export class AhmadBuildingN2 extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street31_ahmad_n2',
    name: 'Ahmad Building N2',
    godotSlug: 'street31_ahmad_n2',
    street: 'street31',
    category: 'building',
    summary:
      'True 1:1 14-story warm camel-sand brutalist residential tower at the NE corner of Street 31 & Street 26 built on its exact 4-point OSM trapezoid podium with South intersecting cantilevered concrete T-frames over the TO LET 050-4524764 lobby, SW vertical blue-glass spine, West chamfered prow wrap-around balconies, NW shear-wall tower with 2 parapet vents, and North covered boom-gate driveway.',
    position: { x: -93.8, y: 0, z: 99.23 },
    rotationY: 6.2818,
    bounds: { x: 34.34, y: 47.4, z: 23.61 },
    focusCamera: { x: -124.0, y: 12.0, z: 112.0 },
    focusTarget: { x: -93.8, y: 20.0, z: 99.2 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES
    // =========================================================================
    const camelSandMat = ctx.signage.getOrCreate('ahmad_n2_camel_sand', {
      width: 256,
      height: 256,
      roughness: 0.84,
      metalness: 0.02,
      repeatX: 4,
      repeatY: 6,
      draw: (c, w, h) => {
        c.fillStyle = '#ddd0b9';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,248,236,0.12)' : 'rgba(130,112,86,0.10)';
          c.fillRect((i * 49) % w, (i * 31) % h, 4, 3);
        }
        c.fillStyle = 'rgba(130, 114, 92, 0.28)';
        for (let y = 0; y < h; y += 64) {
          c.fillRect(0, y, w, 3);
        }
      },
    });

    const toLetBannerMat = ctx.signage.getOrCreate('ahmad_n2_to_let_0504524764', {
      width: 512,
      height: 160,
      draw: (c, w, h) => {
        c.fillStyle = '#eab308';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#991b1b';
        c.lineWidth = 8;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = '#b91c1c';
        c.font = 'bold 46px sans-serif';
        c.textAlign = 'center';
        c.fillText('TO LET   للإيجار', w * 0.5, 58);
        c.font = 'bold 54px sans-serif';
        c.fillText('050-4524764', w * 0.5, 118);
      },
    });

    const stripedLobbyMat = ctx.signage.getOrCreate('ahmad_n2_lobby_marble_stripe', {
      width: 128,
      height: 128,
      draw: (c, w, h) => {
        c.fillStyle = '#cbd5e1';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#1e293b';
        c.fillRect(0, 44, w, 14);
        c.fillRect(0, 88, w, 14);
      },
    });

    const entrySignMat = ctx.signage.getOrCreate('ahmad_n2_entry_sign', {
      width: 160,
      height: 96,
      draw: (c, w, h) => {
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 4;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.font = 'bold 28px sans-serif';
        c.fillText('دخول', w * 0.5, 40);
        c.font = 'bold 26px sans-serif';
        c.fillText('Entry', w * 0.5, 76);
      },
    });

    const maxHeightMat = ctx.signage.getOrCreate('ahmad_n2_max_height_2_2m', {
      width: 256,
      height: 96,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#b91c1c';
        c.lineWidth = 5;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = '#0f172a';
        c.font = 'bold 22px sans-serif';
        c.textAlign = 'center';
        c.fillText('Max. Height Limit', w * 0.4, 62);
        c.strokeStyle = '#b91c1c';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(w * 0.82, h * 0.5, 28, 0, Math.PI * 2);
        c.stroke();
        c.font = 'bold 20px sans-serif';
        c.fillText('2.2m', w * 0.82, h * 0.5 + 7);
      },
    });

    // =========================================================================
    // 2. EXACT 4-POINT OSM TRAPEZOID GROUND + MEZZANINE PODIUM (y = 0..6.8m)
    // =========================================================================
    const poly: readonly [number, number][] = [
      [-15.77, -10.23],
      [17.06, -11.13],
      [17.17, 11.13],
      [-14.39, 9.39],
    ];
    const podH = 4.4;
    const mezzH = 2.4;
    const totalPodH = podH + mezzH; // 6.8m

    const podShape = new THREE.Shape();
    podShape.moveTo(poly[0][0], -poly[0][1]);
    for (let i = 1; i < poly.length; i++) {
      podShape.lineTo(poly[i][0], -poly[i][1]);
    }
    podShape.closePath();

    const podGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(podShape, { depth: totalPodH, bevelEnabled: false }),
    );
    podGeo.rotateX(-Math.PI / 2);
    const podMesh = new THREE.Mesh(podGeo, camelSandMat);
    podMesh.castShadow = true;
    podMesh.receiveShadow = true;
    group.add(podMesh);

    // Podium cornice belt at y = 4.4m & overhanging mezzanine belt at y = 6.8m
    const capGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(podShape, { depth: 0.36, bevelEnabled: false }),
    );
    capGeo.rotateX(-Math.PI / 2);
    const beltMesh = new THREE.Mesh(capGeo, mats.damasIvoryStucco);
    beltMesh.position.y = podH - 0.18;
    group.add(beltMesh);

    // A. SOUTH (+Z, Street 26) Ground & Mezzanine Elevation (photos 21-56-06 & 21-56-11)
    // Recessed dark-and-cream striped marble residential lobby + bright yellow TO LET banner!
    const southFaceZ = 10.2;
    this.addBox(ctx, group, 6.0, 3.4, 2.4, stripedLobbyMat, -0.8, 1.7, southFaceZ - 0.85, false);
    this.addBox(ctx, group, 5.2, 2.95, 0.16, mats.carGlass, -0.8, 1.65, southFaceZ - 0.1, false);
    this.addPlane(ctx, group, 3.1, 0.96, toLetBannerMat, -0.8, 3.85, southFaceZ + 0.18, 0);
    // Dark security windows near SW corner on Street 26 (photo 21-56-06 left)
    for (const wx of [-10.8, -7.2]) {
      this.addBox(ctx, group, 2.4, 1.45, 0.18, mats.trioDarkGranite, wx, 2.35, 9.75, false);
    }
    // Dark tinted mezzanine glass ribbon across South (+Z) facade (y = 4.6..6.5m, photo 21-56-06)
    this.addBox(ctx, group, 22.0, 1.75, 0.18, mats.trioDarkGranite, 1.0, 5.6, southFaceZ + 0.04, false);

    // B. NORTH (-Z, Alley facing P557 SS 11481, photos 21-57-55 & 22-00-31):
    // 1-story covered driveway bridge ("Max. Height Limit 2.2m" + blue "Entry" + boom barrier) + white louvers
    this.addBox(ctx, group, 3.6, 2.65, 0.16, mats.louverDoor, -11.4, 1.42, -10.35, false);
    // Covered driveway overhead concrete lintel + side pier extending cleanly into the wide North courtyard
    this.addBox(ctx, group, 1.4, 4.1, 4.4, camelSandMat, -13.6, 2.05, -12.6);
    this.addBox(ctx, group, 1.2, 4.1, 4.4, camelSandMat, -4.6, 2.05, -12.6);
    this.addBox(ctx, group, 10.6, 1.35, 4.5, camelSandMat, -9.1, 3.72, -12.6);
    this.addPlane(ctx, group, 1.85, 0.68, maxHeightMat, -10.8, 3.45, -14.88, Math.PI);
    this.addPlane(ctx, group, 0.95, 0.56, entrySignMat, -4.6, 2.45, -14.88, Math.PI);
    this.addBoomGateX(ctx, group, -8.5, 1.05, -13.8, 4.2);

    // West (-X) Street 31 podium mezzanine dark glass band (photo 21-57-07 bottom)
    this.addBox(ctx, group, 0.18, 1.75, 15.6, mats.trioDarkGranite, -15.15, 5.6, -0.4, false);

    // =========================================================================
    // 3. UPPER 13 STORIES (y = 6.8..46.0m):
    //    - SOUTH (+Z): Brutalist cantilevered concrete T-frames & stepped piers over TO LET lobby
    //    - SW CORNER: Full-height dark-blue glass stairwell curtain spine
    //    - WEST (-X): Stacked prow-chamfered wrap-around balconies
    //    - NW CORNER: Broad vertical shear-wall tower with 2 square parapet vents
    // =========================================================================
    const stories = 13;
    const floorH = 3.04;
    const shaftH = stories * floorH; // 39.52m -> y = 6.8..46.32m

    // Main camel-sand tower shaft (x = -14.0 .. +16.4, z = -10.0 .. +9.2)
    const shaftW = 30.4;
    const shaftD = 19.2;
    this.addBox(ctx, group, shaftW, shaftH, shaftD, camelSandMat, 1.2, totalPodH + shaftH * 0.5, -0.4);

    // North-West Shear-Wall Tower (photos 21-57-55 & 22-00-31: solid vertical wall + 2 dark parapet vents!)
    this.addBox(ctx, group, 7.6, shaftH + 1.8, 4.6, camelSandMat, -10.4, totalPodH + shaftH * 0.5 + 0.9, -7.8);
    for (const vx of [-12.0, -8.8]) {
      this.addBox(ctx, group, 0.72, 0.72, 0.16, mats.trioDarkGranite, vx, totalPodH + shaftH + 0.95, -10.14, false);
    }

    // South-West Corner: Full-Height Vertical Reflective Dark-Blue Glass Stairwell Spine (photos 21-56-11 & 21-57-07!)
    this.addBox(ctx, group, 2.75, shaftH + 1.4, 0.24, mats.trioBlueGlass, -12.6, totalPodH + shaftH * 0.5 - 0.5, 9.26, false);
    for (let f = 0; f < stories; f++) {
      this.addBox(ctx, group, 2.82, 0.12, 0.28, camelSandMat, -12.6, totalPodH + 1.4 + f * floorH, 9.26, false);
    }

    // SOUTH (+Z, Street 26) Iconic Intersecting Brutalist Cantilevered Concrete T-Frames (photos 21-56-06 & 21-57-07!)
    // Heavy cantilevered lower concrete fascia beam projecting +1.35m over the TO LET lobby
    const southFrameZ = 10.55;
    this.addBox(ctx, group, 15.8, 1.55, 1.9, mats.damasIvoryStucco, -2.0, totalPodH + 1.05, southFrameZ - 0.35);
    // Bold vertical brutalist piers + cross T-beams rising up the South facade
    for (const px of [-8.8, -4.6, 0.4, 5.2]) {
      this.addBox(ctx, group, 0.92, shaftH - 1.5, 1.55, mats.damasIvoryStucco, px, totalPodH + 1.5 + (shaftH - 1.5) * 0.5, southFrameZ - 0.3);
    }
    for (const ty of [14.5, 23.6, 32.7, 41.8]) {
      this.addBox(ctx, group, 16.0, 1.05, 1.85, mats.damasIvoryStucco, -2.0, ty, southFrameZ - 0.28);
    }

    // West (-X, Street 31) Chamfered Prow Wrap-Around Balcony Geometry (photo 21-57-07 left side!)
    // Built as a clean 2D polygon wrapping West (-X) around a 45° SW chamfer onto South (+Z)
    const prowShape = new THREE.Shape();
    prowShape.moveTo(-14.0, 5.5); // North-West inner edge (z = -5.5 -> -z = +5.5)
    prowShape.lineTo(-15.55, 5.5); // West cantilevered outer face
    prowShape.lineTo(-15.55, -7.2); // South-West bevel start (z = +7.2)
    prowShape.lineTo(-14.1, -9.2); // 45° angled SW chamfer tip (z = +9.2)
    prowShape.lineTo(-13.8, -9.2);
    prowShape.lineTo(-14.0, -7.0);
    prowShape.closePath();
    const prowSlabGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(prowShape, { depth: 0.72, bevelEnabled: false }),
    );
    prowSlabGeo.rotateX(-Math.PI / 2);

    // Stacked Upper Residential Floors (balconies & window columns on all 4 facades)
    for (let f = 0; f < stories; f++) {
      const ySlab = totalPodH + f * floorH;
      const yMid = ySlab + floorH * 0.5;

      // 1) WEST (-X, Street 31) Chamfered Prow Wrap-Around Balconies (photo 21-57-07 & 22-00-31!)
      const prowSlab = new THREE.Mesh(prowSlabGeo, camelSandMat);
      prowSlab.position.y = ySlab;
      prowSlab.castShadow = true;
      prowSlab.receiveShadow = true;
      group.add(prowSlab);
      // Dark-blue tinted glass balustrade along West outer edge + angled SW chamfer
      this.addBox(ctx, group, 0.1, 0.88, 12.6, mats.trioBlueGlass, -15.5, ySlab + 1.12, 0.85, false);
      const swRail = new THREE.Mesh(ctx.geometries.box(0.1, 0.88, 2.45), mats.trioBlueGlass);
      swRail.position.set(-14.8, ySlab + 1.12, 8.2);
      swRail.rotation.y = 0.62;
      group.add(swRail);
      // Recessed sliding balcony windows behind West prow terrace
      this.addBox(ctx, group, 0.16, 2.0, 11.4, mats.alGurgWindowBrown, -14.04, yMid + 0.15, 0.8, false);

      // 2) SOUTH (+Z, Street 26) Cantilevered Balconies framed by Brutalist T-piers + SE Wrap Balconies (photo 21-56-06 & 21-55-59)
      this.addBox(ctx, group, 14.2, 0.55, 1.35, camelSandMat, -2.0, ySlab + 0.28, 9.75);
      this.addBox(ctx, group, 14.0, 0.88, 0.1, mats.trioBlueGlass, -2.0, ySlab + 0.96, 10.38, false);
      this.addBox(ctx, group, 12.6, 2.0, 0.16, mats.alGurgWindowBrown, -2.0, yMid + 0.15, 9.22, false);
      // South-East stacked balconies (photo 21-55-59 left)
      this.addBox(ctx, group, 8.8, 0.55, 1.45, camelSandMat, 12.0, ySlab + 0.28, 9.8);
      this.addBox(ctx, group, 8.6, 0.88, 0.1, mats.trioBlueGlass, 12.0, ySlab + 0.96, 10.48, false);

      // 3) NORTH (-Z, Alley facing P557, photos 21-57-15 & 22-00-31): Twin blue window cols + East cantilevered balconies
      for (const wx of [-4.2, -1.2]) {
        this.addBox(ctx, group, 1.65, 1.55, 0.16, mats.trioBlueGlass, wx, yMid + 0.1, -10.04, false);
      }
      this.addBox(ctx, group, 11.2, 0.55, 1.4, camelSandMat, 8.4, ySlab + 0.28, -10.55);
      this.addBox(ctx, group, 11.0, 0.88, 0.1, mats.trioBlueGlass, 8.4, ySlab + 0.96, -11.2, false);
      this.addBox(ctx, group, 9.8, 2.0, 0.16, mats.alGurgWindowBrown, 8.4, yMid + 0.15, -10.02, false);

      // 4) EAST (+X, photo 21-55-59): Twin central recessed window columns + wrap balconies
      for (const wz of [-6.0, -1.6, 1.6, 6.0]) {
        this.addBox(ctx, group, 0.16, 1.55, 1.9, mats.trioBlueGlass, 16.44, yMid + 0.1, wz, false);
      }
    }

    // Stepped rooftop cornice & mechanical penthouse
    const topY = totalPodH + shaftH;
    this.addBox(ctx, group, shaftW + 0.5, 1.15, shaftD + 0.5, camelSandMat, 1.2, topY + 0.58, -0.4);
    this.addBox(ctx, group, 11.5, 2.3, 8.4, camelSandMat, 1.5, topY + 1.85, -0.4);
  }

  private addBoomGateX(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    xCenter: number,
    y: number,
    z: number,
    length: number,
  ): void {
    const g = new THREE.Group();
    g.position.set(xCenter, y, z);
    this.addBox(ctx, g, 0.26, 1.05, 0.26, ctx.mats.barrierRed, -length * 0.5 - 0.14, -0.5, 0, false);
    const segs = 6;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      this.addBox(
        ctx,
        g,
        segLen - 0.02,
        0.1,
        0.09,
        i % 2 === 0 ? ctx.mats.barrierRed : ctx.mats.barrierWhite,
        -length * 0.5 + (i + 0.5) * segLen,
        0,
        0,
        false,
      );
    }
    parent.add(g);
  }
}
