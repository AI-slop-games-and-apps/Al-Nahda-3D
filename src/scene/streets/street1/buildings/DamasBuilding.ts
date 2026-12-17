import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Exact verified 1:1 OpenStreetMap 5-point chamfered footprint of Damas Building
 * (Better Homes now) at the SW corner of Street 24 & Street 33, Al Nahda 2, Dubai.
 * Vertices are in building-local XZ meters (CCW):
 *   V0 SW -> V1 NW -> V2 North-NE chamfer -> V3 East-NE chamfer -> V4 SE.
 */
const DAMAS_OSM_POLYGON: ReadonlyArray<readonly [number, number]> = [
  [-21.7, 25.58],
  [-21.7, -25.75],
  [15.22, -19.29],
  [20.82, -13.05],
  [21.7, 25.75],
];

/**
 * Damas Building (Better Homes now) — Street 24 / Street 33 South-West Corner.
 *
 * Built natively at 1:1 true real-world meters on its verified 5-point OSM chamfered footprint:
 * - G + 3 residential stories (15.2m total height) in warm ivory/cream stucco
 * - 45-degree NE chamfered main entrance lobby with twin outer & central round cream columns,
 *   dark glass vestibule, address plaque "12", 2x3 stacked recessed sun-wheel balconies,
 *   and sloped emerald-green glazed ceramic barrel-tile mansard roof
 * - Cantilevered upper double-balcony bays overhanging ~1.15m over the Street 24 & Street 33
 *   sidewalks on stubby corbel blocks, each crowned with emerald-green barrel-tile roof copings
 * - Street 24 north facade: "Al Bateel Real Estate Company" green rooftop banner, blue-and-white
 *   Charity Used Clothes Box, segmental-arch covered-parking vents, and arched garage entry with
 *   blue "دخول ENTRY" plaque & striped boom gate
 * - Street 33 east facade: DEWA SS 3654 white louvered doors, arched parking vents, arched garage
 *   portal showing interior cylindrical white water tank, and projecting 3-story L-shaped SE corner
 *   wraparound green-glass bay window over open covered parking behind a white compound wall
 * - Photo-accurate rooftop: dolphin-mosaic swimming pool, twin cylindrical water tanks + blue
 *   pressure boosters, twin C-band mesh satellite dishes, and perimeter split-AC condensers.
 */
export class DamasBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'damas_building',
    name: 'Damas Building',
    godotSlug: 'damas_building',
    street: 'street1',
    category: 'building',
    summary:
      'True 1:1 4-story warm ivory residence on its 5-point chamfered OSM footprint with cantilevered sun-wheel balcony bays, emerald-green barrel-tile mansards, NE columned glass lobby, arched parking portals, and rooftop dolphin pool.',
    position: { x: -3.74, y: 0, z: -54.98 },
    rotationY: 5.943,
    bounds: { x: 43.4, y: 15.6, z: 51.5 },
    focusCamera: { x: 34, y: 11, z: -84 },
    focusTarget: { x: 4, y: 7, z: -60 },
  };

  /** Creates a local frame along edge `start -> end` where local +X runs along the edge (0..len) and +Z points outward. */
  private createOutwardEdgeFrame(
    parent: THREE.Group,
    start: readonly [number, number],
    end: readonly [number, number],
  ): { group: THREE.Group; length: number } {
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);
    const tx = dx / length;
    const tz = dz / length;
    const g = new THREE.Group();
    g.position.set(start[0], 0, start[1]);
    g.rotation.y = Math.atan2(-tz, tx);
    parent.add(g);
    return { group: g, length };
  }

  /** Adds a 4-pane square or 6-pane tall framed green-tinted window on local +Z face. */
  private addFramedWindow(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    zFace: number,
    w: number,
    h: number,
    rows: 2 | 3 = 2,
  ): void {
    const mats = ctx.materials;
    // Raised warm-sandstone outer architrave frame
    this.addBox(ctx, parent, w + 0.34, h + 0.34, 0.14, mats.fillerSandstone, x, y, zFace + 0.05, false);
    // Green-tinted reflective window glazing
    this.addBox(ctx, parent, w, h, 0.1, mats.damasWindowGreen, x, y, zFace + 0.11, false);
    // Crisp white outer perimeter sash + center vertical mullion + horizontal transom bars
    const t = 0.065;
    this.addBox(ctx, parent, w, t, 0.13, mats.alNoorWhiteCladding, x, y + h / 2 - t / 2, zFace + 0.13, false);
    this.addBox(ctx, parent, w, t, 0.13, mats.alNoorWhiteCladding, x, y - h / 2 + t / 2, zFace + 0.13, false);
    this.addBox(ctx, parent, t, h, 0.13, mats.alNoorWhiteCladding, x - w / 2 + t / 2, y, zFace + 0.13, false);
    this.addBox(ctx, parent, t, h, 0.13, mats.alNoorWhiteCladding, x + w / 2 - t / 2, y, zFace + 0.13, false);
    this.addBox(ctx, parent, t, h, 0.13, mats.alNoorWhiteCladding, x, y, zFace + 0.13, false);
    if (rows === 2) {
      this.addBox(ctx, parent, w, t, 0.13, mats.alNoorWhiteCladding, x, y, zFace + 0.13, false);
    } else {
      this.addBox(ctx, parent, w, t, 0.13, mats.alNoorWhiteCladding, x, y + h / 6, zFace + 0.13, false);
      this.addBox(ctx, parent, w, t, 0.13, mats.alNoorWhiteCladding, x, y - h / 6, zFace + 0.13, false);
    }
  }

  /** Adds a wide low segmental-arch covered-parking ventilation cutout along ground level. */
  private addArchedParkingVent(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    zFace: number,
    width: number,
    height = 0.72,
    yBase = 2.45,
  ): void {
    const mats = ctx.materials;
    const shape = new THREE.Shape();
    const hw = width * 0.5;
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, height * 0.35);
    shape.quadraticCurveTo(0, height * 1.45, -hw, height * 0.35);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false }),
    );
    const mesh = new THREE.Mesh(geo, mats.trioDarkGranite);
    mesh.position.set(x, yBase, zFace - 0.14);
    parent.add(mesh);
  }

  /** Adds a segmental-arch garage portal with interior dark recess & striped red/white boom gate. */
  private addArchedGaragePortal(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    zFace: number,
    width: number,
    height = 3.25,
    opts?: { showWaterTank?: boolean; entrySignMat?: THREE.Material },
  ): void {
    const mats = ctx.materials;
    const shape = new THREE.Shape();
    const hw = width * 0.5;
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, height - 0.55);
    shape.quadraticCurveTo(0, height + 0.45, -hw, height - 0.55);
    shape.closePath();

    const portalGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: false }),
    );
    const portal = new THREE.Mesh(portalGeo, mats.trioDarkGranite);
    portal.position.set(x, 0, zFace - 1.48);
    parent.add(portal);

    // Interior white cylindrical water tank visible inside Street 33 garage portal (photo 3)
    if (opts?.showWaterTank) {
      this.addCylinder(ctx, parent, 0.92, 0.92, 2.45, mats.damasWaterTank, x + 0.55, 1.24, zFace - 0.55, 16, false);
    }

    // Striped red-and-white parking boom barrier arm
    this.addBox(ctx, parent, 0.3, 1.05, 0.3, mats.barrierRed, x - hw + 0.35, 0.52, zFace + 0.18);
    const armLen = width - 0.9;
    this.addBox(ctx, parent, armLen, 0.09, 0.09, mats.barrierWhite, x + 0.15, 0.9, zFace + 0.18, false);
    for (let s = 0; s < 3; s++) {
      this.addBox(
        ctx,
        parent,
        0.55,
        0.1,
        0.1,
        mats.barrierRed,
        x - armLen * 0.35 + s * (armLen * 0.34),
        0.9,
        zFace + 0.18,
        false,
      );
    }

    // Blue circular "دخول / ENTRY" plaque next to garage opening (photo 6)
    if (opts?.entrySignMat) {
      this.addPlane(ctx, parent, 0.58, 0.58, opts.entrySignMat, x + hw + 0.58, 2.25, zFace + 0.06);
    }
  }

  /**
   * Builds one iconic overhanging 2-column × 3-floor Damas cantilevered balcony bay
   * projecting `overhangDepth` meters outward from `zFace` above ground level (y = 3.95..14.0),
   * resting on stubby corbel brackets under the piers, with white sun-wheel railings and a
   * sloped dark emerald-green glazed ceramic barrel-tile mansard roof crown.
   */
  private addOverhangingDoubleBalconyBay(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    centerX: number,
    zFace: number,
    bayWidth: number,
    overhangDepth: number,
    wheelRailingMat: THREE.Material,
    includeCorbels = true,
  ): void {
    const mats = ctx.materials;
    const hw = bayWidth * 0.5;
    const pierW = 0.62;
    const centerPierW = 0.54;
    const slotW = (bayWidth - pierW * 2 - centerPierW) * 0.5;
    const leftSlotX = centerX - centerPierW * 0.5 - slotW * 0.5;
    const rightSlotX = centerX + centerPierW * 0.5 + slotW * 0.5;
    const yStart = 3.95;
    const floorH = 3.35;
    const topY = yStart + floorH * 3; // 14.0m

    // Full-height left, center, and right cantilevered stucco vertical piers
    for (const [px, pw] of [
      [centerX - hw + pierW * 0.5, pierW],
      [centerX, centerPierW],
      [centerX + hw - pierW * 0.5, pierW],
    ] as const) {
      this.addBox(
        ctx,
        parent,
        pw,
        topY - yStart + 0.35,
        overhangDepth,
        mats.damasIvoryStucco,
        px,
        (yStart + topY + 0.35) * 0.5,
        zFace + overhangDepth * 0.5,
      );
      if (includeCorbels) {
        // Stubby stepped support corbel block right under each cantilevered pier
        this.addBox(
          ctx,
          parent,
          pw + 0.14,
          0.32,
          overhangDepth * 0.86,
          mats.fillerSandstone,
          px,
          yStart - 0.16,
          zFace + overhangDepth * 0.43,
          false,
        );
      }
    }

    // 3 stacked residential balcony floors
    for (let f = 0; f < 3; f++) {
      const yFloor = yStart + f * floorH;
      const yMid = yFloor + floorH * 0.5;

      // Projecting cream balcony floor slab + ribbed underside soffit
      this.addBox(
        ctx,
        parent,
        bayWidth + 0.08,
        0.52,
        overhangDepth + 0.08,
        mats.damasIvoryStucco,
        centerX,
        yFloor + 0.26,
        zFace + overhangDepth * 0.5,
      );

      for (const sx of [leftSlotX, rightSlotX]) {
        // Solid lower balcony spandrel kick-wall (0.48m tall)
        this.addBox(
          ctx,
          parent,
          slotW + 0.08,
          0.54,
          0.22,
          mats.damasIvoryStucco,
          sx,
          yFloor + 0.68,
          zFace + overhangDepth - 0.12,
          false,
        );
        // Distinctive white metal sun/compass-wheel medallion railing panel
        this.addPlane(
          ctx,
          parent,
          slotW - 0.06,
          0.86,
          wheelRailingMat,
          sx,
          yFloor + 1.38,
          zFace + overhangDepth - 0.04,
        );
        // White top handrail bar
        this.addBox(
          ctx,
          parent,
          slotW + 0.04,
          0.07,
          0.09,
          mats.alNoorWhiteCladding,
          sx,
          yFloor + 1.81,
          zFace + overhangDepth - 0.04,
          false,
        );
        // Dark shaded recessed balcony back wall & white-framed sliding green glass balcony doors
        this.addBox(
          ctx,
          parent,
          slotW - 0.04,
          floorH - 0.55,
          0.18,
          mats.trioDarkGranite,
          sx,
          yMid + 0.22,
          zFace + 0.04,
          false,
        );
        this.addBox(
          ctx,
          parent,
          slotW - 0.36,
          2.25,
          0.1,
          mats.damasWindowGreen,
          sx,
          yFloor + 1.55,
          zFace + 0.14,
          false,
        );
        // Crisp white sliding-door mullions (3-panel grid + transom bar)
        for (const mx of [-slotW * 0.18, slotW * 0.18]) {
          this.addBox(ctx, parent, 0.06, 2.25, 0.12, mats.alNoorWhiteCladding, sx + mx, yFloor + 1.55, zFace + 0.16, false);
        }
        this.addBox(ctx, parent, slotW - 0.36, 0.07, 0.12, mats.alNoorWhiteCladding, sx, yFloor + 2.22, zFace + 0.16, false);

        // Shallow curved segmental arch brow on the top residential floor (floor 2)
        if (f === 2) {
          this.addBox(
            ctx,
            parent,
            slotW + 0.08,
            0.34,
            overhangDepth * 0.48,
            mats.damasIvoryStucco,
            sx,
            yFloor + floorH - 0.17,
            zFace + overhangDepth * 0.76,
            false,
          );
          // Slight arched corner haunches
          for (const side of [-1, 1]) {
            this.addBox(
              ctx,
              parent,
              0.42,
              0.38,
              overhangDepth * 0.44,
              mats.damasIvoryStucco,
              sx + side * (slotW * 0.5 - 0.18),
              yFloor + floorH - 0.42,
              zFace + overhangDepth * 0.76,
              false,
            );
          }
        }
      }
    }

    // Upper cornice beam + sloped dark emerald-green glazed ceramic barrel-tile mansard roof crown
    this.addBox(
      ctx,
      parent,
      bayWidth + 0.28,
      0.32,
      overhangDepth + 0.22,
      mats.damasIvoryStucco,
      centerX,
      topY + 0.28,
      zFace + overhangDepth * 0.52,
    );
    const tileMansard = this.addBox(
      ctx,
      parent,
      bayWidth + 0.38,
      0.22,
      overhangDepth + 0.55,
      mats.damasRoofTileGreen,
      centerX,
      topY + 0.88,
      zFace + overhangDepth * 0.44,
      false,
    );
    tileMansard.rotation.x = 0.52;
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned custom Canvas2D architectural textures & signs
    const alBateelBannerMat = ctx.signage.getOrCreate('damas_al_bateel_banner_v2', {
      width: 1024,
      height: 192,
      roughness: 0.48,
      metalness: 0.05,
      side: THREE.DoubleSide,
      draw: (c, w, h) => {
        c.fillStyle = '#19783c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 8;
        c.strokeRect(8, 8, w - 16, h - 16);
        // White square "B" logo box on left (photo 1)
        c.fillStyle = '#ffffff';
        c.fillRect(24, 24, 152, h - 48);
        c.strokeStyle = '#19783c';
        c.lineWidth = 6;
        c.strokeRect(36, 36, 128, h - 72);
        c.fillStyle = '#19783c';
        c.font = '900 72px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('B', 100, h * 0.45);
        c.font = '700 18px sans-serif';
        c.fillText('AL BATEEL', 100, h * 0.78);
        // Text on right
        c.fillStyle = '#ffffff';
        c.textAlign = 'left';
        c.font = '700 32px sans-serif';
        c.fillText('Al Bateel Real Estate Company   شركة البتيل العقارية', 200, 56);
        c.font = '900 44px monospace';
        c.fillText('056-6743944', 200, 112);
        c.fillText('055-8011253', 200, 160);
      },
    });

    const wheelRailingMat = ctx.signage.getOrCreate('damas_sun_wheel_railing', {
      width: 512,
      height: 192,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.35,
      metalness: 0.25,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.strokeStyle = '#f8fafc';
        c.fillStyle = '#f8fafc';
        // Top, bottom, and inner horizontal rails
        c.fillRect(0, 6, w, 12);
        c.fillRect(0, h - 18, w, 12);
        c.fillRect(0, 26, w, 6);
        // 3 compass/sun-wheel medallion panels (exact motif in photos 4, 9, 11, 14)
        const panels = 3;
        const pw = w / panels;
        for (let i = 0; i < panels; i++) {
          const x0 = i * pw;
          const cx = x0 + pw * 0.5;
          const cy = h * 0.54;
          const r = Math.min(pw * 0.24, h * 0.29);
          // Vertical panel posts
          c.fillRect(x0 + 4, 6, 9, h - 12);
          c.fillRect(x0 + pw - 13, 6, 9, h - 12);
          // Cross + diagonal sunburst bars behind medallion ring
          c.lineWidth = 7;
          c.beginPath();
          c.moveTo(x0 + 10, 30);
          c.lineTo(x0 + pw - 10, h - 16);
          c.moveTo(x0 + pw - 10, 30);
          c.lineTo(x0 + 10, h - 16);
          c.moveTo(cx, 26);
          c.lineTo(cx, h - 16);
          c.moveTo(x0 + 10, cy);
          c.lineTo(x0 + pw - 10, cy);
          c.stroke();
          // Outer & inner circular sun-wheel rings
          c.lineWidth = 8;
          c.beginPath();
          c.arc(cx, cy, r, 0, Math.PI * 2);
          c.stroke();
          c.lineWidth = 6;
          c.beginPath();
          c.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
          c.stroke();
        }
      },
    });

    const entrySignMat = ctx.signage.getOrCreate('damas_entry_blue_circle', {
      width: 128,
      height: 128,
      alphaTest: 0.4,
      draw: (c) => {
        c.clearRect(0, 0, 128, 128);
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.arc(64, 64, 58, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.font = 'bold 28px sans-serif';
        c.fillText('دخول', 64, 56);
        c.font = 'bold 24px sans-serif';
        c.fillText('ENTRY', 64, 92);
      },
    });

    const addressPlaqueMat = ctx.signage.getOrCreate('damas_address_12', {
      width: 128,
      height: 128,
      draw: (c) => {
        c.fillStyle = '#1e293b';
        c.fillRect(0, 0, 128, 128);
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 6;
        c.strokeRect(8, 8, 112, 112);
        c.fillStyle = '#ffffff';
        c.font = 'bold 68px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('12', 64, 68);
      },
    });

    const usedClothesBinMat = ctx.signage.getOrCreate('damas_used_clothes_bin', {
      width: 256,
      height: 384,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        // Blue charity frame border (photo 13)
        c.fillStyle = '#1d63b8';
        c.fillRect(0, 0, w, 36);
        c.fillRect(0, 0, 32, h);
        c.fillRect(w - 32, 0, 32, h);
        c.fillRect(0, h - 24, w, 24);
        // Deposit chute slot
        c.fillStyle = '#1e293b';
        c.fillRect(54, 56, w - 108, 72);
        c.fillStyle = '#38bdf8';
        c.fillRect(68, 72, w - 136, 22);
        // Labels
        c.fillStyle = '#1e3a8a';
        c.textAlign = 'center';
        c.font = 'bold 20px sans-serif';
        c.fillText('صندوق الملابس المستعملة', w / 2, 260);
        c.font = 'bold 22px sans-serif';
        c.fillText('USED CLOTHES BOX', w / 2, 294);
      },
    });

    // 2. Main 5-Point Extruded Warm Ivory Stucco Volume (y = 0 .. 14.0m)
    const roofY = 14.0;
    const baseShape = new THREE.Shape();
    baseShape.moveTo(DAMAS_OSM_POLYGON[0][0], -DAMAS_OSM_POLYGON[0][1]);
    for (let i = 1; i < DAMAS_OSM_POLYGON.length; i++) {
      baseShape.lineTo(DAMAS_OSM_POLYGON[i][0], -DAMAS_OSM_POLYGON[i][1]);
    }
    baseShape.closePath();

    const bodyGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(baseShape, { depth: roofY, bevelEnabled: false }),
    );
    bodyGeo.rotateX(-Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, mats.damasIvoryStucco);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Subtle horizontal string-course moldings wrapping the 5-point perimeter between floors
    for (const bandY of [3.95, 7.3, 10.65, 13.85]) {
      for (let i = 0; i < DAMAS_OSM_POLYGON.length; i++) {
        const a = DAMAS_OSM_POLYGON[(i + 1) % DAMAS_OSM_POLYGON.length];
        const b = DAMAS_OSM_POLYGON[i];
        const { group: eg, length } = this.createOutwardEdgeFrame(group, a, b);
        this.addBox(ctx, eg, length + 0.12, 0.16, 0.14, mats.fillerSandstone, length * 0.5, bandY, 0.04, false);
      }
    }

    const [vSW, vNW, vNNE, vENE, vSE] = DAMAS_OSM_POLYGON;

    // =========================================================================
    // 3. NE 45° CHAMFERED MAIN ENTRANCE FACADE (V3 -> V2, len = 8.38m — Photos 1, 4, 11)
    // =========================================================================
    {
      const { group: eg, length } = this.createOutwardEdgeFrame(group, vENE, vNNE);
      const mid = length * 0.5; // 4.19m

      // Recessed dark-glass entrance lobby vestibule + black granite step
      this.addBox(ctx, eg, length - 0.9, 3.65, 1.4, mats.trioDarkGranite, mid, 1.825, -0.58, false);
      this.addBox(ctx, eg, length - 1.4, 3.2, 0.12, mats.damasWindowGreen, mid, 1.68, -0.25, false);
      // Chrome glass double entry doors & framing
      for (const mx of [-1.8, -0.6, 0.6, 1.8]) {
        this.addBox(ctx, eg, 0.08, 3.15, 0.16, mats.chromeTrim, mid + mx, 1.66, -0.18, false);
      }
      this.addBox(ctx, eg, length - 0.6, 0.22, 0.85, mats.trioDarkGranite, mid, 0.11, 0.25, false);

      // Twin tall round cream outer entrance columns + central interior round column
      for (const cx of [0.75, mid, length - 0.75]) {
        this.addCylinder(ctx, eg, 0.28, 0.3, 3.85, mats.damasIvoryStucco, cx, 1.92, cx === mid ? -0.05 : 0.42, 14);
        this.addCylinder(ctx, eg, 0.35, 0.35, 0.22, mats.fillerSandstone, cx, 0.24, cx === mid ? -0.05 : 0.42, 14, false);
      }
      // Small wooden lobby bin & dark-blue address plaque "12" on right pier (photo 11)
      this.addBox(ctx, eg, 0.42, 0.78, 0.42, mats.woodPost, length - 1.35, 0.58, 0.18, false);
      this.addPlane(ctx, eg, 0.38, 0.38, addressPlaqueMat, length - 0.28, 2.2, 0.12);

      // Upper 3 floors: 2x3 stacked sun-wheel balconies projecting 0.78m over lobby + green barrel-tile crown
      this.addOverhangingDoubleBalconyBay(ctx, eg, mid, 0.0, length - 0.3, 0.78, wheelRailingMat, false);
    }

    // =========================================================================
    // 4. NORTH (STREET 24) FACADE (V2 -> V1, len = 37.48m — Photos 1, 6, 9, 13, 14)
    //    x = 0 is NE chamfer corner; x = 37.48 is NW corner beside Mashrabiya Residence.
    // =========================================================================
    {
      const { group: eg } = this.createOutwardEdgeFrame(group, vNNE, vNW);

      // A. Flat wall bay #1 (x = 0..8.6m): 2x3 4-pane windows, charity clothes box, arched vent & Al Bateel banner
      for (let f = 0; f < 3; f++) {
        const y = 5.65 + f * 3.35;
        this.addFramedWindow(ctx, eg, 2.5, y, 0, 1.65, 1.75, 2);
        this.addFramedWindow(ctx, eg, 5.8, y, 0, 1.65, 1.75, 2);
      }
      // Blue-and-white Charity Used Clothes Box on sidewalk (photo 13)
      const bin = new THREE.Group();
      bin.position.set(3.2, 0, 0.58);
      this.addBox(ctx, bin, 1.25, 1.92, 0.96, mats.charityBinBlue, 0, 0.96, 0);
      this.addPlane(ctx, bin, 1.22, 1.88, usedClothesBinMat, 0, 0.96, 0.49);
      eg.add(bin);
      // Wide low segmental-arch covered-parking vent + red fire-hydrant box (photo 13)
      this.addArchedParkingVent(ctx, eg, 6.4, 0, 3.6, 0.75, 2.45);
      this.addBox(ctx, eg, 0.46, 0.54, 0.14, mats.barrierRed, 8.15, 0.95, 0.06, false);
      // Green "B | Al Bateel Real Estate Company" rooftop banner at NE corner (photo 1)
      this.addPlane(ctx, eg, 7.4, 1.48, alBateelBannerMat, 4.1, roofY + 0.76, 0.14);

      // B. OVERHANGING DOUBLE-BALCONY BAY #1 (x = 8.6..16.6m, cantilevered 1.15m over Street 24 sidewalk!)
      this.addOverhangingDoubleBalconyBay(ctx, eg, 12.6, 0, 7.8, 1.15, wheelRailingMat, true);
      this.addArchedParkingVent(ctx, eg, 11.2, 0, 3.4, 0.75, 2.45);
      this.addArchedParkingVent(ctx, eg, 14.8, 0, 2.4, 0.72, 2.45);

      // C. Flat wall bay #2 (x = 16.6..23.6m — Photo 14): 2x3 4-pane windows
      for (let f = 0; f < 3; f++) {
        const y = 5.65 + f * 3.35;
        this.addFramedWindow(ctx, eg, 18.6, y, 0, 1.65, 1.75, 2);
        this.addFramedWindow(ctx, eg, 21.8, y, 0, 1.65, 1.75, 2);
      }

      // D. OVERHANGING DOUBLE-BALCONY BAY #2 (x = 23.6..31.4m — Photo 9, cantilevered 1.15m over sidewalk!)
      this.addOverhangingDoubleBalconyBay(ctx, eg, 27.5, 0, 7.8, 1.15, wheelRailingMat, true);
      this.addArchedParkingVent(ctx, eg, 25.4, 0, 2.6, 0.78, 2.38);
      // Wide segmental-arch GARAGE ENTRY portal with blue "دخول ENTRY" sign & boom gate (photos 6 & 9)
      this.addArchedGaragePortal(ctx, eg, 30.2, 0, 4.4, 3.25, { entrySignMat });

      // E. NW End Bay (x = 31.4..37.48m — Photo 6): tall 6-pane windows + white low parking enclosure wall
      for (let f = 0; f < 3; f++) {
        const y = 5.65 + f * 3.35;
        this.addFramedWindow(ctx, eg, 33.4, y, 0, 1.55, 2.1, 3);
        this.addFramedWindow(ctx, eg, 35.8, y, 0, 1.55, 2.1, 3);
      }
      // Open-top covered-parking enclosure wall slot at ground floor (photo 6)
      this.addBox(ctx, eg, 4.1, 0.75, 0.24, mats.trioDarkGranite, 35.2, 3.22, -0.04, false);
    }

    // =========================================================================
    // 5. EAST (STREET 33 / PARK-FACING) FACADE (V4 -> V3, len = 38.81m — Photos 2, 3, 8, 18)
    //    x = 0 is SE corner; x = 38.81 is NE chamfer corner.
    // =========================================================================
    {
      const { group: eg, length } = this.createOutwardEdgeFrame(group, vSE, vENE);

      // A. SE Corner Bay (x = 0..8.8m — Photos 3 & 18):
      //    Projecting 3-story L-shaped wraparound green-glass bay window + open parking slot behind white wall
      this.addBox(ctx, eg, 5.4, 0.88, 0.28, mats.trioDarkGranite, 2.8, 3.02, -0.06, false);
      for (let f = 0; f < 3; f++) {
        const y = 5.65 + f * 3.35;
        // Projecting SE corner bay window return on Street 33 face
        this.addBox(ctx, eg, 3.4, 2.55, 0.95, mats.damasIvoryStucco, 2.1, y, 0.45);
        this.addFramedWindow(ctx, eg, 2.1, y, 0.92, 2.55, 2.05, 2);
        // Smaller square stairwell/utility window column beside the garage (photo 3)
        this.addFramedWindow(ctx, eg, 7.1, y, 0, 1.15, 1.25, 2);
      }
      // Segmental-arch GARAGE PORTAL with visible white cylindrical water tank & boom gate (photo 3)
      this.addArchedGaragePortal(ctx, eg, 7.8, 0, 4.2, 3.2, { showWaterTank: true });

      // B. OVERHANGING DOUBLE-BALCONY BAY #2 (x = 9.8..17.6m — Photos 2 & 3, cantilevered 1.15m!)
      this.addOverhangingDoubleBalconyBay(ctx, eg, 13.7, 0, 7.8, 1.15, wheelRailingMat, true);
      this.addArchedParkingVent(ctx, eg, 12.2, 0, 3.4, 0.78, 2.45);
      this.addArchedParkingVent(ctx, eg, 16.0, 0, 2.5, 0.72, 2.45);

      // C. Flat wall bay #2 (x = 17.6..23.6m — Photo 2): 2x3 4-pane windows
      for (let f = 0; f < 3; f++) {
        const y = 5.65 + f * 3.35;
        this.addFramedWindow(ctx, eg, 19.3, y, 0, 1.65, 1.75, 2);
        this.addFramedWindow(ctx, eg, 22.1, y, 0, 1.65, 1.75, 2);
      }

      // D. OVERHANGING DOUBLE-BALCONY BAY #1 (x = 23.6..31.4m — Photos 2 & 8, cantilevered 1.15m!)
      this.addOverhangingDoubleBalconyBay(ctx, eg, 27.5, 0, 7.8, 1.15, wheelRailingMat, true);
      this.addArchedParkingVent(ctx, eg, 25.8, 0, 3.1, 0.72, 2.45);
      this.addArchedParkingVent(ctx, eg, 29.4, 0, 2.8, 0.72, 2.45);

      // E. NE Flat Wall Bay (x = 31.4..38.81m — Photo 8): 2x3 4-pane windows + white louvered DEWA SS 3654 doors
      for (let f = 0; f < 3; f++) {
        const y = 5.65 + f * 3.35;
        this.addFramedWindow(ctx, eg, 33.4, y, 0, 1.65, 1.75, 2);
        this.addFramedWindow(ctx, eg, 36.4, y, 0, 1.65, 1.75, 2);
      }
      // Tall white slatted DEWA substation doors (SS 3654) + service door at ground floor (photo 8)
      this.addBox(ctx, eg, 4.4, 2.75, 0.14, mats.louverDoor, 33.6, 1.48, 0.06, false);
      this.addBox(ctx, eg, 1.25, 2.35, 0.14, mats.alNoorWhiteCladding, 36.8, 1.25, 0.06, false);
      // Small parapet accent along NE corner edge
      this.addBox(ctx, eg, length, 0.25, 0.25, mats.damasIvoryStucco, length * 0.5, roofY + 0.12, 0.05, false);
    }

    // =========================================================================
    // 6. SOUTH FACADE (V0 -> V4, len = 43.40m — Photo 18, facing Al Gurg driveway)
    // =========================================================================
    {
      const { group: eg, length } = this.createOutwardEdgeFrame(group, vSW, vSE);
      // SE corner L-wraparound bay window return (photo 18)
      for (let f = 0; f < 3; f++) {
        const y = 5.65 + f * 3.35;
        this.addBox(ctx, eg, 3.6, 2.55, 0.95, mats.damasIvoryStucco, length - 2.2, y, 0.45);
        this.addFramedWindow(ctx, eg, length - 2.2, y, 0.92, 2.65, 2.05, 2);
      }
      // Tall 3-story vertical cream-framed stairwell window shaft (photo 18)
      const stairX = length - 9.8;
      this.addBox(ctx, eg, 2.5, 10.2, 0.36, mats.fillerSandstone, stairX, 9.0, 0.14);
      for (let f = 0; f < 3; f++) {
        this.addFramedWindow(ctx, eg, stairX, 5.65 + f * 3.35, 0.22, 1.75, 2.35, 2);
      }
      // Regular grid of 4-pane square green windows across South elevation
      for (const wx of [4.2, 8.8, 13.4, 18.0, 22.6, 27.6, 37.6]) {
        for (let f = 0; f < 3; f++) {
          this.addFramedWindow(ctx, eg, wx, 5.65 + f * 3.35, 0, 1.7, 1.75, 2);
        }
      }
      // Ground-floor parking slots + driveway compound wall & white boom barrier (photo 18)
      for (const vx of [6.5, 15.5, 24.5, 34.5]) {
        this.addBox(ctx, eg, 5.2, 0.85, 0.22, mats.trioDarkGranite, vx, 3.05, -0.04, false);
      }
      this.addBox(ctx, eg, 24.0, 2.1, 0.38, mats.compoundWallConcrete, 14.0, 1.05, 1.2);
    }

    // =========================================================================
    // 7. WEST ALLEY FACADE (V1 -> V0, len = 51.33m — facing Mashrabiya Residence)
    // =========================================================================
    {
      const { group: eg } = this.createOutwardEdgeFrame(group, vNW, vSW);
      for (let i = 0; i < 8; i++) {
        const wx = 5.2 + i * 5.8;
        for (let f = 0; f < 3; f++) {
          this.addFramedWindow(ctx, eg, wx, 5.65 + f * 3.35, 0, 1.65, 1.75, 2);
        }
        if (i % 2 === 0) {
          this.addBox(ctx, eg, 4.4, 0.85, 0.22, mats.trioDarkGranite, wx, 3.05, -0.04, false);
        }
      }
    }

    // =========================================================================
    // 8. PHOTO-ACCURATE 5-POINT ROOFTOP (Dolphin Pool, Water Tanks, Sat Dishes, ACs)
    // =========================================================================
    const roofDeckGeo = ctx.geometries.trackUnique(new THREE.ShapeGeometry(baseShape));
    roofDeckGeo.rotateX(-Math.PI / 2);
    const roofDeck = new THREE.Mesh(roofDeckGeo, mats.rooftopConcrete);
    roofDeck.position.y = roofY + 0.04;
    roofDeck.receiveShadow = true;
    group.add(roofDeck);

    // 5-point perimeter parapet walls (1.15m tall)
    for (let i = 0; i < DAMAS_OSM_POLYGON.length; i++) {
      const a = DAMAS_OSM_POLYGON[(i + 1) % DAMAS_OSM_POLYGON.length];
      const b = DAMAS_OSM_POLYGON[i];
      const { group: eg, length } = this.createOutwardEdgeFrame(group, a, b);
      this.addBox(ctx, eg, length + 0.16, 1.15, 0.42, mats.damasIvoryStucco, length * 0.5, roofY + 0.58, -0.18);
    }

    // Rooftop Swimming Pool with Jumping Dolphin Mosaic & Terracotta Sun Deck
    const poolX = 4.2;
    const poolZ = 2.0;
    this.addBox(ctx, group, 11.2, 0.58, 17.6, mats.damasIvoryStucco, poolX, roofY + 0.34, poolZ);
    this.addBox(ctx, group, 10.6, 0.08, 17.0, mats.alGurgRoseTerracotta, poolX, roofY + 0.65, poolZ, false);
    this.addBox(ctx, group, 7.2, 0.1, 13.0, mats.alNoorWhiteCladding, poolX, roofY + 0.71, poolZ, false);
    const poolSurface = this.addPlane(ctx, group, 6.6, 12.2, mats.rooftopPoolWater, poolX, roofY + 0.77, poolZ);
    poolSurface.rotation.x = -Math.PI / 2;
    for (const lx of [poolX - 0.36, poolX + 0.36]) {
      this.addCylinder(ctx, group, 0.035, 0.035, 0.75, mats.chromeTrim, lx, roofY + 1.05, poolZ - 5.9, 6, false);
    }

    // Twin Large White Cylindrical Water Tanks + Blue Pressure-Booster Tanks
    for (const tz of [10.5, 14.2]) {
      this.addCylinder(ctx, group, 1.55, 1.55, 2.75, mats.damasWaterTank, -9.8, roofY + 1.42, tz, 18);
      this.addCylinder(ctx, group, 0.48, 0.48, 0.28, mats.alNoorSlateBand, -9.8, roofY + 2.86, tz, 12, false);
    }
    for (const bz of [11.4, 13.0]) {
      this.addCylinder(ctx, group, 0.32, 0.32, 0.85, mats.charityBinBlue, -6.8, roofY + 0.48, bz, 10, false);
    }
    this.addBox(ctx, group, 0.16, 0.16, 6.4, mats.darkSteel, -7.6, roofY + 0.28, 12.2, false);

    // Twin Wire-Mesh Parabolic C-Band Satellite Dishes
    const dishGeo = ctx.geometries.trackUnique(
      new THREE.SphereGeometry(1.65, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.36),
    );
    for (const [dx, dz, tiltZ] of [
      [-11.5, -10.5, 0.55],
      [-12.0, -15.2, 0.48],
    ] as const) {
      this.addCylinder(ctx, group, 0.09, 0.11, 1.35, mats.darkSteel, dx, roofY + 0.72, dz, 8, false);
      const dish = new THREE.Mesh(dishGeo, mats.palmWireMesh);
      dish.rotation.x = Math.PI - 0.45;
      dish.rotation.z = tiltZ;
      dish.position.set(dx, roofY + 1.68, dz);
      group.add(dish);
    }

    // Perimeter Rows of Split-AC Outdoor Condenser Units + Conduit Trunking
    for (let i = 0; i < 10; i++) {
      const az = -11.5 + i * 3.4;
      this.addBox(ctx, group, 0.48, 0.72, 1.05, mats.acCondenserUnit, 17.8, roofY + 0.42, az, false);
      if (i % 2 === 0) {
        this.addBox(ctx, group, 0.48, 0.72, 1.05, mats.acCondenserUnit, 16.2, roofY + 0.42, az, false);
      }
    }
    for (let i = 0; i < 8; i++) {
      const ax = -15.5 + i * 4.2;
      this.addBox(ctx, group, 1.05, 0.72, 0.48, mats.acCondenserUnit, ax, roofY + 0.42, 22.4, false);
    }
    this.addBox(ctx, group, 0.18, 0.14, 31.0, mats.darkSteel, 18.6, roofY + 0.2, 4.0, false);

    // Stairwell & lift-machine roof access housings
    this.addBox(ctx, group, 6.2, 2.45, 7.2, mats.damasIvoryStucco, -11.8, roofY + 1.24, -1.5);
    this.addBox(ctx, group, 5.2, 2.25, 5.8, mats.damasIvoryStucco, -10.5, roofY + 1.14, 19.2);
  }
}
