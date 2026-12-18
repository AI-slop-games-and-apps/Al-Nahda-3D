import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West × 27 Street Corner — Ahmed Farooq Al Awar Building (OSM way 377464356)
 * 6-story (G+5) pale blush-beige residential building with 45° chamfered NE and NW corners.
 *
 * Photo-verified details:
 * - Warm dusty blush-beige / pale peach-cream stucco matching the 6-vertex OSM chamfered footprint.
 * - Ground floor: wide open columned under-building parking bay on SE (+X/+Z) corner with
 *   red-and-white boom barrier inside; white louvered DEWA/service doors ("SS 5617") + recessed
 *   dark-wood double lobby entrance on East (+X) face; vertical white-and-blue
 *   "ROCKY TO LET 04-3532000" banner mounted on the NE chamfered corner.
 * - Upper 5 floors: wide projecting balconies with solid pale-cream lower half-wall topped by
 *   crisp white vertical picket railing bars, dark sliding glass balcony doors, and small square
 *   utility windows on chamfered and north faces.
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
      '6-story blush-beige residential building at the 19A St × 27 St corner with dual chamfered NE/NW corners, solid-base picket balconies, columned SE parking portal with boom barrier, DEWA SS 5617 service bay, and ROCKY TO LET vertical banner.',
    position: { x: -230.14, y: 0, z: 212.74 },
    rotationY: 0.0328,
    bounds: { x: 50.12, y: 21.4, z: 28.13 },
    focusCamera: { x: -182.0, y: 9.5, z: 200.0 },
    focusTarget: { x: -230.14, y: 9.5, z: 212.74 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const groundH = 4.3;
    const upperFloors = 5;
    const floorH = 3.15;
    const totalH = groundH + upperFloors * floorH; // 20.05 m

    // Helper: extrude the exact 6-vertex OSM polygon (chamfered NE & NW corners)
    // OSM local vertices: [-25.06, 14.06], [-24.46, -5.78], [-15.35, -14.06], [17.05, -13.12], [24.96, -6.38], [25.06, 14.06]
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

    // Vertical white-and-blue "ROCKY TO LET 04-3532000" banner for NE chamfered corner
    const rockySignMat = ctx.signage.getOrCreate('ahmed_farooq_rocky_to_let', {
      width: 256,
      height: 512,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.55,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, w, 140);
        c.fillStyle = '#ffffff';
        c.font = '900 52px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ROCKY', w / 2, 58);
        c.font = '700 22px sans-serif';
        c.fillStyle = '#bfdbfe';
        c.fillText('REAL ESTATE', w / 2, 108);
        c.fillStyle = '#dc2626';
        c.font = '900 44px sans-serif';
        c.fillText('TO LET', w / 2, 235);
        c.fillStyle = '#1e3a8a';
        c.fillRect(22, 290, w - 44, 6);
        c.font = '800 32px sans-serif';
        c.fillText('04-3532000', w / 2, 360);
        c.fillStyle = '#475569';
        c.font = '700 22px sans-serif';
        c.fillText('www.rockyrealestate.com', w / 2, 435);
      },
    });

    // White picket balcony top grille texture (transparent between crisp white vertical bars)
    const picketMat = ctx.signage.getOrCreate('ahmed_farooq_white_picket', {
      width: 256,
      height: 64,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      roughness: 0.4,
      metalness: 0.2,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#f3f4f6';
        c.fillRect(0, 0, w, 9); // top handrail
        c.fillRect(0, h - 7, w, 7); // bottom rail
        for (let x = 8; x < w; x += 18) {
          c.fillRect(x, 0, 5, h);
        }
      },
    });

    // DEWA SS 5617 service sign
    const dewaSignMat = ctx.signage.getOrCreate('ahmed_farooq_dewa_ss5617', {
      width: 256,
      height: 128,
      draw: (c, w, h) => {
        c.fillStyle = '#f3f4f6';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#dc2626';
        c.lineWidth = 8;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = '#166534';
        c.font = '900 30px sans-serif';
        c.textAlign = 'center';
        c.fillText('DEWA', w / 2, 48);
        c.fillStyle = '#111827';
        c.font = '800 34px sans-serif';
        c.fillText('SS 5617', w / 2, 96);
      },
    });

    // Main building body (inset slightly so balconies sit cleanly inside footprint)
    const bodyShape = makeFootprintShape(0.65);
    addExtrudedPoly(bodyShape, 0, totalH, mats.hassaniSalmonStucco);

    // Subtle cream-beige ground-floor base molding & roof parapet crown
    addExtrudedPoly(makeFootprintShape(0.45), 0, 0.45, mats.curbstone);
    addExtrudedPoly(makeFootprintShape(0.35), groundH - 0.25, 0.35, mats.damasIvoryStucco);
    addExtrudedPoly(makeFootprintShape(0.45), totalH, 1.1, mats.hassaniSalmonStucco);
    addExtrudedPoly(makeFootprintShape(0.25), totalH + 1.1, 0.32, mats.damasIvoryStucco);

    // Roof concrete deck & penthouse
    const roofGeo = ctx.geometries.trackUnique(new THREE.ShapeGeometry(makeFootprintShape(0.9)));
    roofGeo.rotateX(-Math.PI / 2);
    const roofMesh = new THREE.Mesh(roofGeo, mats.rooftopConcrete);
    roofMesh.position.y = totalH + 0.15;
    roofMesh.receiveShadow = true;
    group.add(roofMesh);
    this.addBox(ctx, group, 9.5, 2.3, 7.0, mats.hassaniSalmonStucco, -2.0, totalH + 1.25, 1.0);
    for (const ax of [-12, 8, 14]) {
      this.addBox(ctx, group, 1.5, 1.0, 1.1, mats.acCondenserUnit, ax, totalH + 0.65, -2.0, false);
    }

    // ==================== GROUND FLOOR DETAILS (EAST +X FACE & NE CHAMFER) ====================
    const eastX = 24.4;

    // SE (+X/+Z) open columned under-building parking bay with red/white boom barrier
    this.addBox(ctx, group, 0.5, 3.65, 9.2, mats.darkSteel, eastX - 0.1, 1.85, 8.2, false);
    // Parking entry structural cream piers
    this.addBox(ctx, group, 0.85, 4.1, 0.9, mats.p557SandBeige, eastX + 0.15, 2.05, 3.4);
    this.addBox(ctx, group, 0.85, 4.1, 0.9, mats.p557SandBeige, eastX + 0.15, 2.05, 13.0);
    // Boom barrier housing + striped arm inside SE parking entry
    this.addBox(ctx, group, 0.36, 1.05, 0.36, mats.barrierRed, eastX - 0.05, 0.52, 4.1, false);
    this.addBox(ctx, group, 0.08, 0.1, 4.6, mats.barrierWhite, eastX - 0.05, 0.95, 6.4, false);
    for (let bz = 4.6; bz <= 8.2; bz += 0.9) {
      this.addBox(ctx, group, 0.1, 0.11, 0.35, mats.barrierRed, eastX - 0.05, 0.95, bz, false);
    }

    // Center East recessed dark-wood double lobby entrance + portico overhang
    this.addBox(ctx, group, 0.35, 3.1, 3.1, mats.saeedBrownPier, eastX + 0.02, 1.55, 0.2, false);
    this.addBox(ctx, group, 0.12, 2.55, 2.1, mats.alGurgWindowBrown, eastX + 0.14, 1.35, 0.2, false);
    this.addBox(ctx, group, 1.25, 0.28, 3.8, mats.damasIvoryStucco, eastX + 0.55, 3.35, 0.2);

    // North-East white louvered DEWA service doors ("SS 5617")
    this.addBox(ctx, group, 0.2, 2.75, 2.9, mats.louverDoor, eastX + 0.06, 1.42, -3.8, false);
    this.addPlane(ctx, group, 1.15, 0.58, dewaSignMat, eastX + 0.2, 2.35, -3.8, Math.PI / 2);

    // NE 45° chamfered corner angle: edge from (17.05, -13.12) to (24.96, -6.38)
    const neMidX = (17.05 + 24.96) / 2 - 0.42;
    const neMidZ = (-13.12 - 6.38) / 2 + 0.42;
    const neDx = 24.96 - 17.05;
    const neDz = -6.38 - -13.12;
    const neLen = Math.hypot(neDx, neDz); // ~10.39 m
    const neRotY = Math.atan2(-neDz, neDx); // outward normal faces NE (+X, -Z)
    // Outward normal for NE chamfer
    const neNx = neDz / neLen;
    const neNz = -neDx / neLen;

    // Vertical white-and-blue "ROCKY TO LET 04-3532000" banner on NE chamfered wall
    this.addPlane(
      ctx,
      group,
      2.35,
      4.9,
      rockySignMat,
      neMidX + neNx * 0.22,
      8.8,
      neMidZ + neNz * 0.22,
      neRotY,
    );

    // ==================== UPPER 5 FLOORS BALCONIES & WINDOWS ====================
    const addBalconyOnAxisX = (xFace: number, dir: 1 | -1, fy: number, bz: number, bw: number) => {
      // Floor slab
      this.addBox(ctx, group, 1.05, 0.2, bw + 0.2, mats.damasIvoryStucco, xFace + dir * 0.42, fy - 1.45, bz, false);
      // Solid pale-cream lower half-wall parapet
      this.addBox(ctx, group, 0.16, 0.56, bw, mats.p557SandBeige, xFace + dir * 0.88, fy - 1.08, bz, false);
      // Crisp white vertical picket bar rail on top of lower parapet
      this.addPlane(ctx, group, bw, 0.52, picketMat, xFace + dir * 0.92, fy - 0.54, bz, dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      // Side returns of balcony parapet
      this.addBox(ctx, group, 0.9, 0.58, 0.16, mats.p557SandBeige, xFace + dir * 0.45, fy - 1.08, bz - bw / 2, false);
      this.addBox(ctx, group, 0.9, 0.58, 0.16, mats.p557SandBeige, xFace + dir * 0.45, fy - 1.08, bz + bw / 2, false);
      // Recessed dark sliding glass balcony door
      this.addBox(ctx, group, 0.18, 2.35, bw - 0.7, mats.alGurgWindowBrown, xFace + dir * 0.04, fy - 0.15, bz, false);
    };

    const addBalconyOnAxisZ = (zFace: number, dir: 1 | -1, fy: number, bx: number, bw: number) => {
      this.addBox(ctx, group, bw + 0.2, 0.2, 1.05, mats.damasIvoryStucco, bx, fy - 1.45, zFace + dir * 0.42, false);
      this.addBox(ctx, group, bw, 0.56, 0.16, mats.p557SandBeige, bx, fy - 1.08, zFace + dir * 0.88, false);
      this.addPlane(ctx, group, bw, 0.52, picketMat, bx, fy - 0.54, zFace + dir * 0.92, dir > 0 ? 0 : Math.PI);
      this.addBox(ctx, group, 0.16, 0.58, 0.9, mats.p557SandBeige, bx - bw / 2, fy - 1.08, zFace + dir * 0.45, false);
      this.addBox(ctx, group, 0.16, 0.58, 0.9, mats.p557SandBeige, bx + bw / 2, fy - 1.08, zFace + dir * 0.45, false);
      this.addBox(ctx, group, bw - 0.7, 2.35, 0.18, mats.alGurgWindowBrown, bx, fy - 0.15, zFace + dir * 0.04, false);
    };

    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.55;

      // East (+X, 19A St front): 2 wide balconies + center window
      addBalconyOnAxisX(eastX, 1, fy, -2.0, 5.8);
      addBalconyOnAxisX(eastX, 1, fy, 8.2, 6.2);
      this.addBox(ctx, group, 0.18, 1.5, 2.1, mats.alGurgWindowBrown, eastX + 0.06, fy + 0.05, 3.0, false);

      // North (-Z, 27 St front): 3 wide balconies + bathroom windows
      for (const bx of [-10.0, 0.5, 11.0]) {
        addBalconyOnAxisZ(-13.0, -1, fy, bx, 6.2);
      }
      for (const wx of [-4.8, 5.8]) {
        this.addBox(ctx, group, 1.35, 1.15, 0.18, mats.alGurgWindowBrown, wx, fy + 0.15, -13.06, false);
      }

      // South (+Z, facing Building 24 lane): 4 wide balconies
      for (const bx of [-17.5, -6.0, 6.0, 17.5]) {
        addBalconyOnAxisZ(13.4, 1, fy, bx, 6.4);
      }

      // West (-X, facing rear yard): 2 balconies
      addBalconyOnAxisX(-24.2, -1, fy, -0.5, 5.8);
      addBalconyOnAxisX(-24.2, -1, fy, 8.2, 6.0);

      // Small windows on NE chamfered wall
      for (const t of [-2.8, 2.8]) {
        const wx = neMidX + (neDx / neLen) * t;
        const wz = neMidZ + (neDz / neLen) * t;
        this.addBox(ctx, group, 1.35, 1.25, 0.2, mats.alGurgWindowBrown, wx + neNx * 0.08, fy + 0.1, wz + neNz * 0.08, false, neRotY);
      }
    }
  }
}
