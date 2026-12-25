import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 24, 32 Street — 4-Story Curved-Fin Apricot Corner Building (OSM Way 377464357).
 * Positioned at the prominent NE corner of 32 Street × 43 Street directly west of Danat Al Nahda.
 *
 * Photo-matched architecture (Capture7–11, Capture27–28):
 * - 4-story (G+3, ~15.4 m) warm apricot-orange / peach stucco low-rise with exact OSM SW & NW chamfers
 * - Convex curved salmon-peach cantilevered balcony slabs with ornate black wrought-iron railings
 * - Signature vertical curved champagne-silver sail fins pierced by 3 circular dark-rimmed portholes!
 * - Curved dark-steel pergola roof trellises crowning every top-floor balcony bay
 * - Iconic full-height black wrought-iron interlocking-circle decorative trellis screens on the
 *   SW chamfered corner (flanked by twin blue-green glass slits) AND on the West (43 St) entrance bay
 * - Detailed ground-floor pillared garage portal & street forecourt (Capture27 & Capture28!):
 *   - Drive-through pillared ground parking garage on the East side of 32 St with cylindrical apricot
 *     support columns, yellow boom-barrier pedestal, and horizontal red/white striped barrier arm
 *   - Cream East boundary wall nook housing the iconic blue-and-white Dubai charity clothes donation kiosk
 *   - White louvered ground utility shutters on the left bays & black-and-white curbed red-brick islands
 */
export class Street32CornerRibBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street32_bldg_24_curved_corner',
    name: '24, 32 Street (Curved-Fin Corner Residence)',
    godotSlug: 'street32_bldg_24_curved_corner',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 4-story apricot-peach corner residence at 24, 32 Street × 43 Street (Way 377464357) with chamfered SW/NW corners, convex salmon balconies, porthole-pierced champagne-silver sail fins, dark pergola roof trellises, interlocking-circle iron screens, pillared ground garage with boom barrier, and blue charity donation kiosk.',
    position: { x: 214.2, y: 0, z: 363.2 },
    rotationY: 0.0565,
    bounds: { x: 22.4, y: 16.5, z: 41.0 },
    focusCamera: { x: 186.0, y: 8.5, z: 396.0 },
    focusTarget: { x: 214.2, y: 7.5, z: 368.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 22.4;
    const d = 41.0;
    const h = 14.4; // G+3
    const hw = w * 0.5; // 11.2
    const hd = d * 0.5; // 20.5
    const cham = 6.2;

    // 1. Chamfered 6-vertex OSM warm apricot-orange main massing (Way 377464357)
    const pts: ReadonlyArray<readonly [number, number]> = [
      [hw, -hd],
      [hw, hd],
      [-hw + cham, hd],
      [-hw, hd - cham],
      [-hw, -hd + cham],
      [-hw + cham, -hd],
    ];
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], -pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], -pts[i][1]);
    }
    shape.closePath();
    const bodyGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }),
    );
    bodyGeo.rotateX(-Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, m.apricotPeachStucco);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    const roofGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: false }),
    );
    roofGeo.rotateX(-Math.PI / 2);
    const roofMesh = new THREE.Mesh(roofGeo, m.p557SandBeige);
    roofMesh.position.y = h;
    group.add(roofMesh);

    // Helper: Champagne-silver vertical sail fin with 3 circular porthole accents (Capture27 & 28!)
    const addSailFinWithPortholes = (
      parent: THREE.Object3D,
      x: number,
      z: number,
      alongX: boolean,
    ) => {
      const fw = alongX ? 0.36 : 2.25;
      const fd = alongX ? 2.25 : 0.36;
      this.addBox(ctx, parent, fw, h - 2.4, fd, m.silverCompositeGrid, x, 3.3 + (h - 2.4) * 0.5, z);
      for (const py of [5.4, 8.75, 12.1]) {
        const porthole = new THREE.Mesh(ctx.geometries.cylinder(0.34, 0.34, 0.44, 12), m.trioDarkGranite);
        if (alongX) {
          porthole.rotation.z = Math.PI / 2;
        } else {
          porthole.rotation.x = Math.PI / 2;
        }
        porthole.position.set(x, py, z + (alongX ? 0.35 : 0));
        parent.add(porthole);
      }
    };

    // 2. Signature Interlocking-Circle Black Wrought-Iron Screen Texture (Capture9, 10, 11)
    const circleTrellisMat = ctx.signage.getOrCreate('street32_24_circle_trellis_v1', {
      width: 256,
      height: 512,
      roughness: 0.45,
      metalness: 0.55,
      transparent: true,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.strokeStyle = '#1f2329';
        c.lineWidth = 10;
        c.strokeRect(16, 12, cw - 32, ch - 24);
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(cw * 0.5, 12);
        c.lineTo(cw * 0.5, ch - 12);
        c.stroke();
        const r = cw * 0.36;
        for (let cy = 62; cy <= ch - 52; cy += 74) {
          c.beginPath();
          c.arc(cw * 0.5, cy, r, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(16, cy);
          c.lineTo(cw - 16, cy);
          c.stroke();
        }
      },
    });

    // 3. SW Chamfered Corner Landmark Feature
    const swMidX = -hw + cham * 0.5;
    const swMidZ = hd - cham * 0.5;
    const swGroup = new THREE.Group();
    swGroup.position.set(swMidX, 0, swMidZ);
    swGroup.rotation.y = -Math.PI / 4;
    group.add(swGroup);

    this.addBox(ctx, swGroup, 1.55, h - 3.6, 0.3, m.emeraldRibbonGlass, -2.55, 3.6 + (h - 3.6) * 0.5, 0.08, false);
    this.addBox(ctx, swGroup, 1.55, h - 3.6, 0.3, m.emeraldRibbonGlass, 2.55, 3.6 + (h - 3.6) * 0.5, 0.08, false);
    addSailFinWithPortholes(swGroup, -3.75, 0.75, true);
    addSailFinWithPortholes(swGroup, 3.75, 0.75, true);
    this.addPlane(ctx, swGroup, 3.5, h - 0.5, circleTrellisMat, 0, h * 0.5 + 1.4, 0.55, 0);

    // 4. South (+Z, 32 Street) Facade: 3 Curved Balcony Bays, Porthole Sail Fins, Dark Pergolas & Pillared Garage (Capture28!)
    const southBays = [-2.5, 2.2, 7.2];
    const southWidths = [4.4, 4.0, 5.2];
    for (let fl = 0; fl < 3; fl++) {
      const fy = 4.0 + fl * 3.35;
      for (let i = 0; i < southBays.length; i++) {
        const bx = southBays[i];
        const bw = southWidths[i];
        this.addBox(ctx, group, bw, 0.85, 1.75, m.hassaniSalmonStucco, bx, fy, hd + 0.65);
        this.addBox(ctx, group, bw - 0.2, 0.92, 0.1, m.darkIronLattice, bx, fy + 0.85, hd + 1.48, false);
        this.addBox(ctx, group, bw - 0.9, 1.9, 0.2, m.alNoorCobaltGlass, bx, fy + 1.15, hd - 0.06, false);
      }
    }
    for (const fx of [-4.8, -0.1, 4.4, 10.1]) {
      addSailFinWithPortholes(group, fx, hd + 0.85, true);
    }
    // Detailed louvered pergola roof rafters crowning every South bay (Capture28!)
    for (let i = 0; i < southBays.length; i++) {
      const bx = southBays[i];
      const bw = southWidths[i];
      this.addBox(ctx, group, bw, 0.18, 1.95, m.darkSteel, bx, h + 0.15, hd + 0.9, false);
      for (let rx = -bw * 0.42; rx <= bw * 0.42; rx += 0.65) {
        this.addBox(ctx, group, 0.08, 0.26, 2.1, m.darkSteel, bx + rx, h + 0.26, hd + 0.92, false);
      }
    }

    // Detailed Pillared Ground-Floor Drive-Through Garage Portal, Boom Barrier & Louver Shutters (Capture28!)
    // Deep recessed dark garage hall at East bay (x = 7.2) with internal cylindrical apricot concrete columns
    this.addBox(ctx, group, 5.1, 3.55, 6.5, m.darkSteel, 7.1, 1.775, hd - 3.2);
    this.addCylinder(ctx, group, 0.34, 0.34, 3.5, m.apricotPeachStucco, 5.9, 1.75, hd - 2.6, 12);
    this.addCylinder(ctx, group, 0.34, 0.34, 3.5, m.apricotPeachStucco, 5.9, 1.75, hd - 5.2, 12);
    // Yellow boom-barrier pedestal + horizontal red-and-white barrier arm across garage mouth (Capture28!)
    this.addBox(ctx, group, 0.28, 1.0, 0.28, m.excavatorYellow, 9.35, 0.5, hd - 0.35);
    this.addBox(ctx, group, 4.1, 0.09, 0.08, m.barrierWhite, 7.2, 0.88, hd - 0.35, false);
    this.addBox(ctx, group, 1.4, 0.1, 0.09, m.barrierRed, 6.2, 0.88, hd - 0.35, false);

    // White louvered ground-floor utility shutters on left & center South piers (Capture28!)
    this.addBox(ctx, group, 2.6, 2.45, 0.16, m.louverDoor, -2.5, 1.35, hd + 0.05, false);
    this.addBox(ctx, group, 1.55, 1.65, 0.16, m.louverDoor, 1.25, 1.75, hd + 0.05, false);

    // East Cream Boundary Wall Nook & Iconic Blue-and-White Dubai Charity Clothes Donation Kiosk (Capture27 & 28!)
    this.addBox(ctx, group, 1.35, 2.35, 0.32, m.damasIvoryStucco, hw + 0.65, 1.175, hd - 0.2);
    this.addBox(ctx, group, 0.32, 2.35, 6.0, m.damasIvoryStucco, hw + 1.25, 1.175, hd - 3.1);
    // Blue-and-white charity clothes recycling kiosk box + curved red-brick pedestrian island with black/white curb!
    this.addBox(ctx, group, 1.15, 1.85, 0.95, m.rtaSign, hw + 0.55, 0.98, hd + 0.55);
    this.addBox(ctx, group, 0.82, 1.45, 0.12, m.alNoorWhiteCladding, hw + 0.55, 0.95, hd + 1.02, false);
    this.addBox(ctx, group, 4.6, 0.14, 3.8, m.brickSidewalk, hw - 0.4, 0.07, hd + 2.3, false);
    this.addBox(ctx, group, 4.7, 0.16, 0.2, m.blackWhiteCurb, hw - 0.4, 0.08, hd + 4.2, false);
    this.addBox(ctx, group, 0.2, 0.16, 3.8, m.blackWhiteCurb, hw - 2.7, 0.08, hd + 2.3, false);

    // 5. West (-X, 43 Street) Facade: 4 Curved Balcony Bays, Porthole Sail Fins, Central Black Trellis & Entrance
    const westBays = [-10.0, -3.4, 3.8, 10.4];
    for (let fl = 0; fl < 3; fl++) {
      const fy = 4.0 + fl * 3.35;
      for (const bz of westBays) {
        this.addBox(ctx, group, 1.75, 0.85, 5.4, m.hassaniSalmonStucco, -(hw + 0.65), fy, bz);
        this.addBox(ctx, group, 0.1, 0.92, 5.2, m.darkIronLattice, -(hw + 1.48), fy + 0.85, bz, false);
        this.addBox(ctx, group, 0.2, 1.9, 3.6, m.alNoorCobaltGlass, -(hw - 0.06), fy + 1.15, bz, false);
      }
    }
    for (const fz of [-13.2, -6.6, -0.4, 0.8, 7.0, 13.4]) {
      addSailFinWithPortholes(group, -(hw + 0.85), fz, false);
    }
    for (const bz of westBays) {
      this.addBox(ctx, group, 1.85, 0.22, 5.4, m.darkSteel, -(hw + 0.85), h + 0.15, bz, false);
    }
    this.addBox(ctx, group, 0.45, 3.4, 3.8, m.trioDarkGranite, -(hw - 0.15), 1.7, 0.2);
    this.addPlane(ctx, group, 3.6, h - 0.6, circleTrellisMat, -(hw + 1.35), h * 0.5 + 1.4, 0.2, -Math.PI / 2);

    // 6. East (+X, facing Danat Al Nahda driveway) clean apricot stucco wall with 3 rows of windows & open ground bays (Capture27!)
    for (let fl = 0; fl < 3; fl++) {
      const fy = 5.1 + fl * 3.35;
      for (let wz = -14.0; wz <= 14.0; wz += 5.6) {
        this.addBox(ctx, group, 0.22, 1.45, 2.0, m.alGurgWindowBrown, hw + 0.04, fy, wz, false);
      }
    }
    for (let gz = -12.0; gz <= 8.0; gz += 6.5) {
      this.addBox(ctx, group, 0.35, 2.5, 4.2, m.darkSteel, hw - 0.05, 1.35, gz, false);
    }

    // Rooftop telecom antennas
    for (const [ax, az] of [
      [-4.0, 12.0],
      [2.0, 14.0],
      [-5.0, -4.0],
    ] as const) {
      this.addCylinder(ctx, group, 0.08, 0.09, 3.6, m.trioAluminum, ax, h + 1.8, az, 6, false);
    }
  }
}
