import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West × 27 Street Corner — Ahmed Farooq Al Awar Building (OSM way 377464356)
 * 5-story (G+4) warm dusty blush-taupe residential building with 45° chamfered NE and NW corners.
 *
 * Dec 2025 Street View verified details (Photos 6, 8, 9):
 * - 5 stories (G+4, height ~18.3 m), muted dusty blush-taupe stucco with pale cream-ivory horizontal
 *   balcony half-walls and crisp bright-white vertical picket top railings.
 * - Ground floor (East +X, 19A St):
 *   - South (+Z, Left): true open recessed columned under-building parking bay with interior columns,
 *     parked cars, and red/white boom barrier + low dusty-rose courtyard wall meeting Building 24.
 *   - Center: flat dusty-beige wall with two dark horizontal clerestory/transom windows high under Floor 1.
 *   - North-Center: tall white louvered double DEWA service doors ("SS 5617").
 *   - Far North-East (right before 45° chamfer): recessed dark-wood double entrance door set cleanly into wall.
 * - Upper 4 floors (East +X):
 *   - Three bold vertical dusty-taupe piers (South, Center, North) framing two wide deeply-recessed balcony bays.
 *   - Solid pale cream-ivory lower parapet half-walls topped by crisp white vertical picket bars, recessed
 *     sliding balcony doors, Floor 1 AC condenser unit, Floor 2 glass-enclosed north balcony, and paired
 *     recessed square cornice panels at both outer roofline corners.
 * - NE 45° chamfer & North (-Z, 27 St):
 *   - Rough stone plinth base skirt at ground level, vertical column of small recessed square windows on
 *     the chamfer, slim vertical white-and-blue "TO LET 04-3532000" hanging banner, and wide recessed
 *     solid-base + white-picket balconies along 27 St.
 */
export class AhmedFarooqAlAwarBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_ahmed_farooq_bldg',
    name: 'Ahmed Farooq Al Awar Building (27 St Corner)',
    godotSlug: 'street19a_west_ahmed_farooq_bldg',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story (G+4) muted dusty blush-taupe corner building at 19A St × 27 St with dual 45° chamfered corners, three bold vertical piers framing recessed solid-base white-picket balconies, open columned SE parking bay with boom barrier, DEWA louvered doors, NE recessed wood lobby, stone plinth skirt, and vertical 04-3532000 TO LET banner.',
    position: { x: -230.14, y: 0, z: 212.74 },
    rotationY: 0.0328,
    bounds: { x: 50.12, y: 18.4, z: 28.13 },
    focusCamera: { x: -182.0, y: 8.5, z: 200.0 },
    focusTarget: { x: -230.14, y: 8.8, z: 212.74 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const groundH = 4.3;
    const upperFloors = 4;
    const floorH = 3.05;
    const totalH = groundH + upperFloors * floorH; // 16.5 m

    // Helper: extrude the exact 6-vertex OSM polygon (chamfered NE & NW corners)
    const makeFootprintShape = (inset = 0): THREE.Shape => {
      const pts: [number, number][] = [
        [-25.06 + inset, 14.06 - inset],
        [-24.46 + inset, -5.78 + inset * 0.4],
        [-15.35 + inset * 0.4, -14.06 + inset],
        [17.05 - inset * 0.4, -13.12 + inset],
        [24.96 - inset, -6.38 + inset * 0.4],
        [25.06 - inset, 14.06 - inset],
      ];
      const s = new THREE.Shape();
      s.moveTo(pts[0][0], -pts[0][1]);
      for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], -pts[i][1]);
      s.closePath();
      return s;
    };

    const addExtrudedPoly = (shape: THREE.Shape, y0: number, h: number, mat: THREE.Material) => {
      const geo = ctx.geometries.trackUnique(
        new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }),
      );
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = y0;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    // Building-owned muted dusty blush-taupe stucco & pale cream-ivory balcony concrete (Photos 6, 8, 9!)
    const dustyTaupeMat = ctx.signage.getOrCreate('ahmed_farooq_v2_dusty_taupe', {
      width: 128,
      height: 128,
      repeatX: 4,
      repeatY: 4,
      roughness: 0.87,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = '#cab3a3';
        c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 4) {
          for (let x = 0; x < w; x += 4) {
            const v = ((x * 29 + y * 43) % 13) - 6;
            c.fillStyle = v > 0 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.028)';
            c.fillRect(x, y, 4, 4);
          }
        }
      },
    });

    const paleCreamMat = ctx.signage.getOrCreate('ahmed_farooq_v2_pale_cream', {
      width: 128,
      height: 128,
      roughness: 0.84,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = '#e5ded6';
        c.fillRect(0, 0, w, h);
      },
    });

    // Natural rubble stone plinth skirt along the ground perimeter (clearly visible on NE chamfer in Photo 9!)
    const rubbleBaseMat = ctx.signage.getOrCreate('ahmed_farooq_v2_rubble_plinth', {
      width: 256,
      height: 64,
      repeatX: 12,
      repeatY: 1,
      roughness: 0.92,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = '#6f6b63';
        c.fillRect(0, 0, w, h);
        const shades = ['#9f988c', '#888176', '#b1aa9d', '#797268'];
        for (let row = 0; row < 3; row++) {
          let x = (row % 2) * -14;
          let idx = row * 7;
          while (x < w) {
            const bw = 22 + ((idx * 17) % 24);
            c.fillStyle = shades[idx % shades.length];
            c.fillRect(x + 1, row * 21 + 1, bw - 2, 19);
            x += bw;
            idx++;
          }
        }
      },
    });

    // Slim vertical white-and-blue "TO LET 04 3532000" vertical hanging banner on NE chamfer (Photo 9!)
    const verticalBannerMat = ctx.signage.getOrCreate('ahmed_farooq_v2_vertical_banner', {
      width: 128,
      height: 512,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.5,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 6;
        c.strokeRect(3, 3, w - 6, h - 6);
        c.fillStyle = '#1e3a8a';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '800 22px sans-serif';
        c.fillText('TO LET', w / 2, 42);
        // Vertical stacked phone digits matching Photo 9 ("0 4 3 5 3 2 0 0 0")
        const digits = ['0', '4', '3', '5', '3', '2', '0', '0', '0'];
        c.font = '900 40px sans-serif';
        digits.forEach((d, i) => {
          c.fillText(d, w / 2, 92 + i * 44);
        });
      },
    });

    // Crisp bright-white vertical picket bar top rail (alpha cutout, sitting atop pale cream solid parapet)
    const picketMat = ctx.signage.getOrCreate('ahmed_farooq_v2_white_picket', {
      width: 256,
      height: 64,
      transparent: true,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
      roughness: 0.35,
      metalness: 0.15,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, 10); // crisp top rail
        c.fillRect(0, h - 8, w, 8); // bottom bar
        for (let x = 6; x < w; x += 14) {
          c.fillRect(x, 0, 5, h);
        }
      },
    });

    // Recessed dark sliding balcony door texture
    const slidingDoorMat = ctx.signage.getOrCreate('ahmed_farooq_v2_sliding_door', {
      width: 256,
      height: 192,
      roughness: 0.16,
      metalness: 0.35,
      emissiveColor: 0xffe4b8,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.38,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#1e2c38');
        grad.addColorStop(0.5, '#334859');
        grad.addColorStop(1, '#162029');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#d6d3d1';
        c.lineWidth = 8;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.lineWidth = 5;
        for (const x of [w * 0.33, w * 0.67]) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, h);
          c.stroke();
        }
      },
    });

    // ==================== MAIN 5-STORY (G+4) CHAMFERED BODY & ROOF CROWN ====================
    const bodyShape = makeFootprintShape(0.65);
    addExtrudedPoly(bodyShape, 0, totalH, dustyTaupeMat);

    // Rough stone plinth skirt at ground base & stepped cream cornice crown
    addExtrudedPoly(makeFootprintShape(0.45), 0, 0.58, rubbleBaseMat);
    addExtrudedPoly(makeFootprintShape(0.35), groundH - 0.28, 0.32, paleCreamMat);
    addExtrudedPoly(makeFootprintShape(0.45), totalH, 1.05, dustyTaupeMat);
    addExtrudedPoly(makeFootprintShape(0.22), totalH + 1.05, 0.28, paleCreamMat);

    // Roof deck & low mechanical penthouse
    const roofGeo = ctx.geometries.trackUnique(new THREE.ShapeGeometry(makeFootprintShape(0.9)));
    roofGeo.rotateX(-Math.PI / 2);
    const roofMesh = new THREE.Mesh(roofGeo, mats.rooftopConcrete);
    roofMesh.position.y = totalH + 0.15;
    roofMesh.receiveShadow = true;
    group.add(roofMesh);
    this.addBox(ctx, group, 9.2, 1.8, 6.8, dustyTaupeMat, -2.0, totalH + 0.9, 1.0);
    for (const ax of [-12, 8, 14]) {
      this.addBox(ctx, group, 1.4, 0.95, 1.05, mats.acCondenserUnit, ax, totalH + 0.62, -2.0, false);
    }

    // ==================== EAST (+X, 19A ST) GROUND FLOOR (PHOTOS 6, 8, 9) ====================
    const eastX = 24.42;

    // 1. South (+Z, Left) Open Columned Under-Building Parking Garage Bay (z from +6.6 to +13.3)
    const parkZ = 9.95;
    const parkW = 6.7;
    const parkDepth = 6.4;
    this.addBox(ctx, group, 0.35, 3.65, parkW, mats.darkSteel, eastX - 0.05, 1.82, parkZ, false);
    // Visible interior recessed white parking columns & parked white sedan hint (Photos 6 & 8!)
    this.addBox(ctx, group, 0.52, 3.65, 0.52, paleCreamMat, eastX + 0.08, 1.82, 6.55);
    this.addBox(ctx, group, 0.52, 3.65, 0.52, paleCreamMat, eastX + 0.08, 1.82, 13.3);
    this.addBox(ctx, group, 0.45, 3.65, 0.45, paleCreamMat, eastX + 0.05, 1.82, 10.2, false);
    // Red/white boom barrier inside SE parking bay
    this.addBox(ctx, group, 0.28, 0.95, 0.28, mats.barrierRed, eastX + 0.12, 0.48, 7.15, false);
    this.addBox(ctx, group, 0.07, 0.08, 3.1, mats.barrierWhite, eastX + 0.12, 0.86, 8.75, false);
    for (const off of [7.65, 8.35, 9.05, 9.75]) {
      this.addBox(ctx, group, 0.08, 0.09, 0.28, mats.barrierRed, eastX + 0.12, 0.86, off, false);
    }
    // Deep recessed lintel overhang above SE parking bay
    this.addBox(ctx, group, 1.15, 0.45, parkW + 0.6, paleCreamMat, eastX + 0.32, 3.85, parkZ);
    // Low dusty-rose south courtyard boundary wall (4.25 m south to meet Building 24's butter-yellow wall — Photo 6!)
    const southWallSpan = 4.25;
    this.addBox(
      ctx,
      group,
      0.48,
      2.45,
      southWallSpan,
      dustyTaupeMat,
      eastX - 0.12,
      1.22,
      14.06 + southWallSpan / 2,
    );
    this.addBox(
      ctx,
      group,
      0.56,
      0.55,
      southWallSpan + 0.04,
      rubbleBaseMat,
      eastX - 0.12,
      0.28,
      14.06 + southWallSpan / 2,
      false,
    );
    void parkDepth;

    // 2. Center Ground Wall: Two dark horizontal clerestory/transom windows high under Floor 1 soffit (Photo 8!)
    this.addBox(ctx, group, 0.18, 0.78, 3.25, mats.darkSteel, eastX + 0.06, 3.45, 3.55, false);
    this.addBox(ctx, group, 0.18, 0.78, 1.85, mats.darkSteel, eastX + 0.06, 3.45, 0.25, false);

    // 3. North-Center: Tall white louvered double DEWA service doors (Photo 8 & 9!)
    this.addBox(ctx, group, 0.18, 2.75, 2.85, mats.louverDoor, eastX + 0.08, 1.4, -2.55, false);

    // 4. Far North-East (right before 45° chamfer!): Recessed dark-wood double lobby entrance door (Photo 9!)
    this.addBox(ctx, group, 0.42, 3.05, 1.95, mats.darkSteel, eastX - 0.04, 1.52, -5.15, false);
    this.addBox(ctx, group, 0.14, 2.65, 1.55, mats.saeedBrownPier, eastX + 0.02, 1.35, -5.15, false);

    // ==================== EAST (+X) UPPER 4 FLOORS: 3 BOLD PIERS & 2 WIDE RECESSED PICKET BALCONIES ====================
    // Three prominent vertical dusty-taupe framing piers spanning Floors 1–4 + roof parapet (Photo 8!)
    const pierH = totalH - groundH + 1.15;
    for (const [pz, pw] of [
      [12.7, 1.65], // South outer pier
      [3.55, 2.05], // Wide bold Center vertical pier
      [-5.6, 1.65], // North outer pier
    ] as const) {
      this.addBox(ctx, group, 0.95, pierH, pw, dustyTaupeMat, eastX + 0.42, groundH + pierH / 2, pz);
    }
    // Stepped top cornice + paired recessed square relief panels at outer corners (Photos 8 & 9!)
    this.addBox(ctx, group, 1.1, 0.34, 20.1, dustyTaupeMat, eastX + 0.44, totalH + 1.18, 3.55);
    this.addBox(ctx, group, 1.24, 0.18, 20.3, paleCreamMat, eastX + 0.46, totalH + 1.38, 3.55, false);
    for (const rz of [-4.4, -3.55, 10.65, 11.5]) {
      this.addBox(ctx, group, 0.12, 0.38, 0.55, paleCreamMat, eastX + 0.94, totalH + 0.85, rz, false);
    }

    // Two wide deeply-recessed horizontal balcony bays between the 3 piers (South bay z = +8.12, North bay z = -1.02)
    const addEastRecessedBalcony = (fy: number, bz: number, bw: number, enclosedGlass = false) => {
      // Floor slab
      this.addBox(ctx, group, 0.92, 0.2, bw + 0.1, paleCreamMat, eastX + 0.44, fy - 1.42, bz, false);
      // Tall solid pale cream-ivory lower parapet half-wall (~0.92 m tall — Photo 8!)
      this.addBox(ctx, group, 0.18, 0.92, bw, paleCreamMat, eastX + 0.82, fy - 0.88, bz, false);
      if (enclosedGlass) {
        // North bay Floor 2 glass enclosure (clearly visible in Photo 8!)
        this.addPlane(ctx, group, bw - 0.1, 1.65, slidingDoorMat, eastX + 0.84, fy + 0.38, bz, Math.PI / 2);
      } else {
        // Crisp bright-white vertical picket grille atop solid half-wall (~0.40 m tall)
        this.addPlane(ctx, group, bw, 0.42, picketMat, eastX + 0.86, fy - 0.22, bz, Math.PI / 2);
      }
      // Deeply recessed sliding glass balcony doors
      this.addPlane(ctx, group, bw - 0.65, 2.25, slidingDoorMat, eastX + 0.04, fy - 0.12, bz, Math.PI / 2);
    };

    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.52;
      addEastRecessedBalcony(fy, 8.12, 7.25, false);
      addEastRecessedBalcony(fy, -1.02, 7.25, f === 1);
      // Wall-mounted white AC outdoor condenser on South bay Floor 1 (visible in Photo 8!)
      if (f === 0) {
        this.addBox(ctx, group, 0.45, 0.58, 0.82, mats.acCondenserUnit, eastX + 0.32, fy + 0.42, 7.05, false);
      }
    }

    // ==================== NE 45° CHAMFERED CORNER & NORTH (-Z, 27 ST) ELEVATION (PHOTO 9!) ====================
    const neMidX = (17.05 + 24.96) / 2 - 0.42;
    const neMidZ = (-13.12 - 6.38) / 2 + 0.42;
    const neDx = 24.96 - 17.05;
    const neDz = -6.38 - -13.12;
    const neLen = Math.hypot(neDx, neDz); // ~10.39 m
    const neRotY = Math.atan2(-neDz, neDx);
    const neNx = neDz / neLen;
    const neNz = -neDx / neLen;

    // Slim vertical white-and-blue "TO LET 04 3532000" hanging banner along Floors 1–3 of NE chamfer (Photo 9!)
    const bannerT = -0.35;
    this.addPlane(
      ctx,
      group,
      1.15,
      6.8,
      verticalBannerMat,
      neMidX + (neDx / neLen) * bannerT + neNx * 0.26,
      10.2,
      neMidZ + (neDz / neLen) * bannerT + neNz * 0.26,
      neRotY,
    );

    // Stacked vertical column of small recessed square utility windows on East half of NE chamfer (Photo 9!)
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.52;
      const t = 2.4;
      const wx = neMidX + (neDx / neLen) * t;
      const wz = neMidZ + (neDz / neLen) * t;
      this.addBox(ctx, group, 0.82, 0.82, 0.18, mats.darkSteel, wx + neNx * 0.08, fy + 0.15, wz + neNz * 0.08, false, neRotY);
    }

    // North (-Z, 27 St), South (+Z) & West (-X) recessed solid-base + white-picket balconies
    const addBalconyOnAxisZ = (zFace: number, dir: 1 | -1, fy: number, bx: number, bw: number) => {
      this.addBox(ctx, group, bw + 0.18, 0.2, 0.92, paleCreamMat, bx, fy - 1.42, zFace + dir * 0.42, false);
      this.addBox(ctx, group, bw, 0.88, 0.16, paleCreamMat, bx, fy - 0.9, zFace + dir * 0.82, false);
      this.addPlane(ctx, group, bw, 0.4, picketMat, bx, fy - 0.26, zFace + dir * 0.86, dir > 0 ? 0 : Math.PI);
      this.addPlane(ctx, group, bw - 0.7, 2.2, slidingDoorMat, bx, fy - 0.12, zFace + dir * 0.05, dir > 0 ? 0 : Math.PI);
    };

    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.52;
      for (const bx of [-10.0, 0.5, 11.0]) {
        addBalconyOnAxisZ(-13.0, -1, fy, bx, 6.2);
      }
      for (const wx of [-4.8, 5.8]) {
        this.addBox(ctx, group, 1.35, 1.15, 0.18, mats.darkSteel, wx, fy + 0.15, -13.06, false);
      }
      for (const bx of [-17.5, -6.0, 6.0, 17.5]) {
        addBalconyOnAxisZ(13.4, 1, fy, bx, 6.4);
      }
      // West (-X) rear balconies
      for (const bz of [-0.5, 8.2]) {
        this.addBox(ctx, group, 0.92, 0.2, 5.9, paleCreamMat, -24.2 - 0.42, fy - 1.42, bz, false);
        this.addBox(ctx, group, 0.16, 0.88, 5.8, paleCreamMat, -24.2 - 0.82, fy - 0.9, bz, false);
        this.addPlane(ctx, group, 5.8, 0.4, picketMat, -24.2 - 0.86, fy - 0.26, bz, -Math.PI / 2);
      }
    }
  }
}
