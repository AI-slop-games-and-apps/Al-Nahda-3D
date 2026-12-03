import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, SceneLayerName, StreetAssetMeta } from '../../../core/types';
import { addRoundedRectIsland } from '../../shared/JunctionFilletGeometry';

/**
 * RTA Paid Parking Oval Plaza & Stepped DEWA Electrical Substation
 * Located directly across the West Zone – Al Noor Service Road from New West Zone Supermarket & Al Gurg 212,
 * immediately NW of Al Reem Building (Oxygen Fitness Center · Lucky SPA · Grand Ustad Restaurant).
 *
 * Architectural layout details:
 * - World coordinates (248, 0, 2) -> ~25.2902°N, 55.3800°E in Dubai WGS84 projection.
 * - Hollow-ring outer interlocking brick sidewalk & curbstone framing a dark asphalt oval loop roadway.
 * - Central raised oval parking island with brick end noses, dark asphalt bay strip, crisp white angled
 *   stall markings, Dubai RTA Zone 241C Paid Parking signposts, green solar RTA parking meter, and parked cars.
 * - Cleanly curbed paved access lane & raised brick island hosting the stepped two-block beige concrete
 *   DEWA electrical substation (louvered vent panels, red warning plaques, bronze trash bin, shade pergola,
 *   and mature shade trees) directly in front of Al Reem Building.
 */
export class RtaPaidParkingPlazaAsset extends BaseBuilding {
  readonly layer: SceneLayerName = 'infrastructure';
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'rta_paid_parking_plaza',
    name: 'RTA Paid Parking Oval & DEWA Substation (West Zone)',
    godotSlug: 'rta_paid_parking_plaza',
    street: 'street2',
    category: 'infrastructure',
    summary:
      'Oval Dubai RTA Paid Parking loop directly across from New West Zone Supermarket with interlocking brick curb islands, angled parking stalls, green solar RTA meter, parked vehicles, and the adjacent stepped two-block DEWA electrical substation outside Al Reem Building.',
    position: { x: 248, y: 0, z: 2 },
    rotationY: -0.14,
    bounds: { x: 34, y: 4.5, z: 54 },
    focusCamera: { x: 222, y: 12.5, z: 36 },
    focusTarget: { x: 248, y: 2.2, z: 6 },
  };

  /**
   * Only the solid stepped DEWA electrical substation kiosk blocks walking pedestrians;
   * the surrounding oval parking plaza, sidewalks, and access lanes remain freely walkable.
   */
  override getColliders(): BuildingCollider[] {
    const cos = Math.cos(this.meta.rotationY);
    const sin = Math.sin(this.meta.rotationY);
    const lx = 1.5;
    const lz = 24.5;
    const wx = this.meta.position.x + lx * cos + lz * sin;
    const wz = this.meta.position.z - lx * sin + lz * cos;
    return [
      {
        id: `${this.meta.id}_dewa_substation`,
        minX: wx - 4.4,
        maxX: wx + 4.4,
        minZ: wz - 2.6,
        maxZ: wz + 2.6,
      },
    ];
  }

  /** Creates a filled stadium (oval) slab lying flat in XZ with bottom at yBottom. */
  private makeStadiumSlab(
    ctx: SceneBuildContext,
    halfWidth: number,
    straightHalfLen: number,
    thickness: number,
    yBottom: number,
    mat: THREE.Material,
    receiveShadow = true,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    shape.absarc(0, straightHalfLen, halfWidth, 0, Math.PI, false);
    shape.absarc(0, -straightHalfLen, halfWidth, Math.PI, Math.PI * 2, false);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 28 }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.receiveShadow = receiveShadow;
    mesh.castShadow = false;
    return mesh;
  }

  /**
   * Creates an open-mouth outer stadium ring band sweeping from the North-West exit opening
   * clockwise around the North semicircle, East straight edge, and South-East semicircle
   * (stopping cleanly before the South-West driveway apron), with rounded semicircular end caps.
   */
  private makeOpenOvalPerimeterBand(
    ctx: SceneBuildContext,
    innerR: number,
    outerR: number,
    straightHalfLen: number,
    thickness: number,
    yBottom: number,
    mat: THREE.Material,
    northStartAngle: number,
    southEndAngle: number,
    receiveShadow = true,
  ): THREE.Mesh {
    // Shape coords (sx, sy) map via rotateX(-PI/2) to world-local (x = sx, z = -sy):
    // North center = (0, +straightHalfLen), South center = (0, -straightHalfLen).
    const arcPts = (cx: number, cy: number, r: number, a0: number, a1: number, steps: number) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= steps; i++) {
        const a = a0 + ((a1 - a0) * i) / steps;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      return pts;
    };

    const outerPts: [number, number][] = [
      ...arcPts(0, straightHalfLen, outerR, northStartAngle, 0, 20),
      ...arcPts(0, -straightHalfLen, outerR, 0, southEndAngle, 20),
    ];
    const innerPts: [number, number][] = [
      ...arcPts(0, -straightHalfLen, innerR, southEndAngle, 0, 20),
      ...arcPts(0, straightHalfLen, innerR, 0, northStartAngle, 20),
    ];

    // Semicircular rounded end-cap centers at both driveway openings
    const capR = (outerR - innerR) * 0.5;
    const midR = (outerR + innerR) * 0.5;
    const southCapPts = arcPts(
      Math.cos(southEndAngle) * midR,
      -straightHalfLen + Math.sin(southEndAngle) * midR,
      capR,
      southEndAngle,
      southEndAngle - Math.PI,
      10,
    );
    const northCapPts = arcPts(
      Math.cos(northStartAngle) * midR,
      straightHalfLen + Math.sin(northStartAngle) * midR,
      capR,
      northStartAngle + Math.PI,
      northStartAngle,
      10,
    );

    const outline: [number, number][] = [
      ...outerPts,
      ...southCapPts.slice(1, -1),
      ...innerPts,
      ...northCapPts.slice(1, -1),
    ];

    const shape = new THREE.Shape();
    shape.moveTo(outline[0][0], outline[0][1]);
    for (let i = 1; i < outline.length; i++) {
      shape.lineTo(outline[i][0], outline[i][1]);
    }
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);

    // Planar world-scale brick UVs matching Straight & Curved sidewalks
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    if (pos && uv) {
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, pos.getX(i) / 4.4, pos.getZ(i) / 48.0);
      }
      uv.needsUpdate = true;
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.receiveShadow = receiveShadow;
    mesh.castShadow = false;
    return mesh;
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned DEWA substation louvered concrete facade & warning plaques
    const dewaLouverPanelMat = ctx.signage.getOrCreate('rta_plaza_dewa_louver_panel', {
      width: 512,
      height: 256,
      roughness: 0.72,
      metalness: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d4c8ae';
        c.fillRect(0, 0, cw, ch);
        const bays = [16, 180, 344];
        for (let i = 0; i < bays.length; i++) {
          const bx = bays[i];
          const bw = 152;
          c.fillStyle = '#b9ab8d';
          c.fillRect(bx, 18, bw, ch - 30);
          c.strokeStyle = '#8b7e64';
          c.lineWidth = 4;
          c.strokeRect(bx, 18, bw, ch - 30);
          for (const ly of [32, 148]) {
            c.fillStyle = '#7c7058';
            c.fillRect(bx + 14, ly, bw - 28, 72);
            c.fillStyle = '#a89a7c';
            for (let sy = ly + 6; sy < ly + 68; sy += 9) {
              c.fillRect(bx + 18, sy, bw - 36, 4);
            }
          }
          if (i === 1) {
            c.fillStyle = '#f8fafc';
            c.fillRect(bx + 52, 108, 48, 32);
            c.strokeStyle = '#dc2626';
            c.lineWidth = 3;
            c.strokeRect(bx + 54, 110, 44, 28);
            c.fillStyle = '#dc2626';
            c.font = '900 11px sans-serif';
            c.textAlign = 'center';
            c.fillText('DANGER', bx + 76, 129);
          }
        }
      },
    });

    // 2. Dark Asphalt Oval Loop Roadway framed by Open-Mouth Interlocking Brick Perimeter & Curbstone
    group.add(this.makeStadiumSlab(ctx, 14.05, 6.2, 0.04, 0.0, mats.asphalt, true));
    // Open North-East-South-East oval rim leaving clean unobstructed openings for NW exit & SW/SE driveway aprons
    const northOpenAngle = Math.PI * 0.72; // North-West opening just north of the NW driveway
    const southOpenAngle = -Math.PI * 0.42; // South-East opening just west of DEWA substation
    group.add(
      this.makeOpenOvalPerimeterBand(ctx, 14.0, 14.35, 6.2, 0.16, 0.0, mats.curbstone, northOpenAngle, southOpenAngle, true),
    );
    group.add(
      this.makeOpenOvalPerimeterBand(ctx, 14.35, 16.4, 6.2, 0.15, 0.0, mats.brickSidewalk, northOpenAngle, southOpenAngle, true),
    );

    const ownedGeos: THREE.BufferGeometry[] = [];
    // Track custom fillet geometries through GeometryPool so disposal is automatic
    const trackOwned = () => {
      for (const g of ownedGeos) ctx.geometries.trackUnique(g);
    };

    // Rounded interlocking brick cheek island along the West straight flank between NW exit and SW entrance
    addRoundedRectIsland(group, ownedGeos, {
      cx: -15.3,
      cz: 0.2,
      width: 2.5,
      depth: 12.2,
      cornerRadius: 1.2,
      yTop: 0.16,
      topMat: mats.brickSidewalk,
      curbMat: mats.curbstone,
      curbWidth: 0.28,
      uvMode: 'brick',
    });

    // Paved West (-X) entry & exit driveways linking the oval seamlessly into West Zone – Al Noor Service Road
    this.addBox(ctx, group, 21.0, 0.04, 9.2, mats.asphalt, -19.2, 0.032, 11.2, false);
    this.addBox(ctx, group, 26.5, 0.04, 8.6, mats.asphalt, -22.2, 0.032, -10.5, false);
    // Zebra pedestrian crosswalk at the West Zone entrance
    for (let zi = -2; zi <= 2; zi++) {
      this.addBox(ctx, group, 2.4, 0.016, 0.55, mats.roadMarkingWhite, -18.5, 0.056, 11.2 + zi * 1.6, false);
    }

    // Cleanly Curbed South-East Service Lane linking Oval Loop past DEWA Substation to Al Reem Building & Street 26
    this.addBox(ctx, group, 24.5, 0.04, 17.5, mats.asphalt, 3.8, 0.025, 24.2, false);
    this.addBox(ctx, group, 14.5, 0.04, 18.0, mats.asphalt, -9.2, 0.028, 20.5, false);
    // Rounded interlocking brick shoulder framing the south edge of the DEWA / Al Reem access lane
    addRoundedRectIsland(group, ownedGeos, {
      cx: 3.6,
      cz: 34.1,
      width: 25.0,
      depth: 2.5,
      cornerRadius: 1.2,
      yTop: 0.15,
      topMat: mats.brickSidewalk,
      curbMat: mats.curbstone,
      curbWidth: 0.26,
      uvMode: 'brick',
    });
    trackOwned();
    // Yellow shoulder edge line along the South-East access lane
    this.addBox(ctx, group, 21.5, 0.015, 0.22, mats.roadMarkingYellow, 4.2, 0.048, 32.3, false);
    // White dashed lane separator on the access lane
    for (let dx = -12; dx <= 12; dx += 4.2) {
      this.addBox(ctx, group, 2.0, 0.015, 0.18, mats.roadMarkingWhite, dx, 0.048, 29.4, false);
    }

    // 3. Central Oval Parking Bay Island (raised brick end noses + concrete curb + paved dark asphalt parking stalls)
    group.add(this.makeStadiumSlab(ctx, 5.8, 5.8, 0.16, 0.01, mats.curbstone, true));
    group.add(this.makeStadiumSlab(ctx, 5.55, 5.8, 0.17, 0.01, mats.brickSidewalk, true));
    // Inner dark asphalt stall strip across the central island between the two curved brick noses
    this.addBox(ctx, group, 10.6, 0.05, 13.8, mats.asphalt, 0, 0.165, 0, false);
    // Raised central concrete spine curb dividing West-facing and East-facing stalls
    this.addBox(ctx, group, 0.55, 0.16, 13.2, mats.curbstone, 0, 0.225, 0, false);

    // Crisp white painted parking stall lines on the central island
    for (let i = -2; i <= 3; i++) {
      const sz = i * 2.55 - 1.25;
      this.addBox(ctx, group, 4.7, 0.016, 0.14, mats.roadMarkingWhite, -2.75, 0.198, sz, false);
      this.addBox(ctx, group, 4.7, 0.016, 0.14, mats.roadMarkingWhite, 2.75, 0.198, sz, false);
    }

    // Outer East perimeter parking stall lines along the dark asphalt loop
    for (let i = -2; i <= 2; i++) {
      const sz = i * 2.8;
      this.addBox(ctx, group, 3.8, 0.016, 0.14, mats.roadMarkingWhite, 11.6, 0.048, sz, false);
    }

    // White painted directional loop arrows on the dark asphalt oval road
    for (const [ax, az, rot] of [
      [-9.8, 5.5, Math.PI],
      [-9.8, -5.5, Math.PI],
      [8.6, -4.0, 0],
      [8.6, 5.0, 0],
    ]) {
      const arrow = new THREE.Group();
      arrow.position.set(ax, 0.05, az);
      arrow.rotation.y = rot;
      this.addBox(ctx, arrow, 0.24, 0.014, 2.2, mats.roadMarkingWhite, 0, 0, 0, false);
      this.addBox(ctx, arrow, 0.22, 0.014, 0.9, mats.roadMarkingWhite, -0.28, 0, 0.85, false, 0.65);
      this.addBox(ctx, arrow, 0.22, 0.014, 0.9, mats.roadMarkingWhite, 0.28, 0, 0.85, false, -0.65);
      group.add(arrow);
    }

    // 4. Dubai RTA Zone 241C Paid Parking Signposts & Green Solar Parking Meter
    const rtaPost = ctx.furniture.createRtaParkingPost();
    rtaPost.position.set(0, 0.18, 9.2);
    rtaPost.rotation.y = -Math.PI / 2;
    group.add(rtaPost);

    const rtaPostNorth = ctx.furniture.createRtaParkingPost();
    rtaPostNorth.position.set(0, 0.18, -9.2);
    rtaPostNorth.rotation.y = Math.PI / 2;
    group.add(rtaPostNorth);

    const rtaMeter = ctx.furniture.createRtaSolarMeter();
    rtaMeter.position.set(-0.2, 0.18, 7.2);
    rtaMeter.rotation.y = -Math.PI / 2;
    group.add(rtaMeter);

    // Streetlamps illuminating the RTA Paid Parking oval
    for (const [lx, lz, lrot] of [
      [0, 10.6, 0],
      [0, -10.6, Math.PI],
    ]) {
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.position.set(lx, 0.18, lz);
      lamp.rotation.y = lrot;
      group.add(lamp);
    }

    // 5. Realistic Parked Cars in the Central Oval & Outer Bays
    const parkedSpecs: [
      number,
      number,
      number,
      'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige' | 'suv_white' | 'suv_maroon',
    ][] = [
      [-2.85, 5.1, -Math.PI / 2, 'sedan_white'],
      [-2.85, 2.55, -Math.PI / 2, 'sedan_silver'],
      [-2.85, -2.55, -Math.PI / 2, 'sedan_charcoal'],
      [-2.85, -5.1, -Math.PI / 2, 'sedan_beige'],
      [2.85, 5.1, Math.PI / 2, 'suv_white'],
      [2.85, 0.0, Math.PI / 2, 'sedan_silver'],
      [2.85, -2.55, Math.PI / 2, 'suv_maroon'],
      [2.85, -5.1, Math.PI / 2, 'sedan_white'],
      [11.6, 1.4, -Math.PI / 2, 'sedan_charcoal'],
      [11.6, -4.2, -Math.PI / 2, 'sedan_white'],
    ];
    parkedSpecs.forEach(([vx, vz, vrot, variant], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `rta_plaza_parked_${idx + 1}`;
      car.position.set(vx, vx > 8 ? 0.045 : 0.195, vz);
      car.rotation.y = vrot;
      group.add(car);
    });

    // 6. Stepped Two-Block Beige Concrete DEWA Electrical Substation on Raised Curb Island
    const subGroup = new THREE.Group();
    subGroup.position.set(1.5, 0, 24.5);
    subGroup.rotation.y = 0.08;

    this.addBox(ctx, subGroup, 10.6, 0.22, 6.2, mats.curbstone, 0, 0.11, 0, false);
    this.addBox(ctx, subGroup, 10.1, 0.24, 5.7, mats.brickSidewalk, 0, 0.12, 0, false);

    // Block 1 (West slightly lower block)
    this.addBox(ctx, subGroup, 4.1, 2.85, 3.6, mats.mosqueSandWall, -1.9, 1.66, 0.15);
    this.addBox(ctx, subGroup, 4.35, 0.22, 3.85, mats.compoundWallConcrete, -1.9, 3.16, 0.15);
    this.addPlane(ctx, subGroup, 3.9, 2.55, dewaLouverPanelMat, -1.9, 1.64, 1.98, 0);
    this.addPlane(ctx, subGroup, 3.9, 2.55, dewaLouverPanelMat, -1.9, 1.64, -1.68, Math.PI);
    this.addPlane(ctx, subGroup, 3.3, 2.55, dewaLouverPanelMat, -3.98, 1.64, 0.15, -Math.PI / 2);

    // Block 2 (East slightly taller & stepped block)
    this.addBox(ctx, subGroup, 4.2, 3.25, 3.9, mats.mosqueSandWall, 2.1, 1.86, -0.05);
    this.addBox(ctx, subGroup, 4.45, 0.24, 4.15, mats.compoundWallConcrete, 2.1, 3.56, -0.05);
    this.addPlane(ctx, subGroup, 4.0, 2.85, dewaLouverPanelMat, 2.1, 1.84, 1.93, 0);
    this.addPlane(ctx, subGroup, 4.0, 2.85, dewaLouverPanelMat, 2.1, 1.84, -2.03, Math.PI);
    this.addPlane(ctx, subGroup, 3.6, 2.85, dewaLouverPanelMat, 4.23, 1.84, -0.05, Math.PI / 2);

    // Cylindrical bronze/brown Dubai street trash bin on the West corner of the substation island
    this.addCylinder(ctx, subGroup, 0.24, 0.22, 0.96, mats.p531BrownStone, -4.65, 0.72, 1.9, 12);
    this.addCylinder(ctx, subGroup, 0.26, 0.26, 0.1, mats.darkSteel, -4.65, 1.22, 1.9, 12, false);

    group.add(subGroup);

    // 7. Shaded Parking Pergola & Lush Shade Trees East of DEWA Substation
    const shadeGroup = new THREE.Group();
    shadeGroup.position.set(12.2, 0, 20.0);
    this.addBox(ctx, shadeGroup, 8.6, 0.65, 1.1, mats.treeFoliage, 0, 0.42, 3.4);
    this.addBox(ctx, shadeGroup, 8.8, 0.25, 1.3, mats.curbstone, 0, 0.12, 3.4, false);
    for (const px of [-3.4, 0, 3.4]) {
      this.addCylinder(ctx, shadeGroup, 0.08, 0.08, 2.6, mats.darkSteel, px, 1.3, -1.6, 8);
    }
    const canopy = this.addBox(ctx, shadeGroup, 8.2, 0.12, 3.8, mats.mosqueTensileSail, 0, 2.65, -0.5);
    canopy.rotation.x = 0.08;
    const tree1 = ctx.furniture.createParkTree(1.55);
    tree1.position.set(-2.6, 0.1, 2.2);
    shadeGroup.add(tree1);
    const tree2 = ctx.furniture.createParkTree(1.3);
    tree2.position.set(3.2, 0.1, 1.6);
    shadeGroup.add(tree2);

    group.add(shadeGroup);
  }
}
