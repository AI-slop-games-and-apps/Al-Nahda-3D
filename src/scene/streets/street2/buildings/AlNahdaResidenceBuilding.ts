import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Exact 10-vertex 1:1 OpenStreetMap L-shaped footprint polygon for Al Magrudy Residence /
 * Al Nahda Residence (OSM Way 377464363, 49.06 m × 34.66 m, centered at (430.51, 320.64), rotY = 0.2871):
 * - East Wing (+X = 5.8..24.53, Z = -17.33..+9.04) fronting Amman St Service Rd
 * - South-East Recessed Corner Plaza (X = 17.38..24.53, Z = +9.0..+17.3) framing the 45° diagonal
 *   monumental terracotta-red "AL MAGRUDY RESIDENCE / المجرودي ريزيدنس" grand arch portal
 * - Long South Wing (X = -24.51..+17.38, Z = -3.74..+17.3) fronting 32 Street
 */
export const AL_MAGRUDY_OSM_POLYGON: ReadonlyArray<readonly [number, number]> = [
  [-24.51, -3.74],
  [5.72, -3.61],
  [5.84, -17.21],
  [24.48, -17.33],
  [24.53, 9.04],
  [17.3, 9.0],
  [17.38, 17.3],
  [8.5, 17.23],
  [8.47, 14.55],
  [-24.49, 14.66],
];

/**
 * Pure Node-safe 1:1 OSM placement & massing specification for Al Magrudy Residence / Al Nahda Residence
 * (Nawaes Al Madina · Med 7 Pharmacy · LuLu Exchange), positioned on the NW corner of
 * 32 Street × Amman St Service Road directly south of Panoor Restaurant (OSM Way 377464363).
 */
export const AL_NAHDA_RESIDENCE_SPEC = {
  position: { x: 430.51, y: 0, z: 320.64 },
  rotationY: 0.2871,
  depthX: 49.06,
  widthZ: 34.66,
  podiumH: 5.2,
  mezzH: 3.8,
  upperFloors: 8,
  floorH: 3.22,
  mainRoofY: 5.2 + 3.8 + 8 * 3.22, // 34.76 m
  pedimentTopY: 38.2,
} as const;

export function getAlNahdaResidenceWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = AL_NAHDA_RESIDENCE_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 0.5) * c + (widthZ * 0.5 + 0.5) * s;
  const hz = (depthX * 0.5 + 0.5) * s + (widthZ * 0.5 + 0.5) * c;
  return {
    id: 'al_nahda_residence_nawaes',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

/**
 * Al Magrudy Residence / Al Nahda Residence (Nawaes Al Madina · Med 7 Pharmacy · LuLu Exchange)
 * Built natively at 1:1 scale on its exact 10-vertex L-shaped OSM footprint (Way 377464363).
 *
 * Photo-matched architecture across the SE Corner, 32 Street, and Amman Street elevations:
 * - 45° Diagonal Recessed SE Corner Atrium: monumental 2.5-story terracotta-red "AL MAGRUDY RESIDENCE /
 *   المجرودي ريزيدنس" grand arch portal with 3D extruded white molded archivolt, carved circular rosettes,
 *   towering pale green-blue gridded glass atrium, 6-column fluted classical teak pergola, 6 stacked
 *   double cantilevered balconies with ornate filigree wrought-iron railings & UAE flag, and curved
 *   semicircular pediment crown framed symmetrically by the Amman St & 32 St corner towers
 * - 32 Street (+Z) 49 m Classical Elevation: warm salmon-terracotta horizontal-rusticated podium with
 *   TWO recessed white-framed basement parking garage portals (yellow/white boom barrier gates, security
 *   booth, overhead ceiling pipes, yellow cross-hatched apron & 40 km/h sign), unbroken arcade of 3D
 *   paired tall semicircular white-framed arched windows with Juliette railings & circular medallions,
 *   far-west cream limestone shaft crowned by a 3D Palladian/Serlian arched window, stepped balcony bays
 *   with corbeled slabs & filigree iron railings, and multi-tier columned teak pergolas
 * - Amman Street (+X) Retail & Arabesque Elevation: corner twin-arm black streetlamp, 3D projecting
 *   royal-blue LuLu Exchange canopy, white/green Ardh Al Naseem / Med 7 Pharmacy with vertical PHARMACY
 *   pillar & blade sign, 19.7 m matte-charcoal NAWAES AL MADINA SUPERMARKET (nms) storefront with banana
 *   produce & Almarai posters, 3D carved floral-scroll mezzanine arches with rosettes, 2nd-floor tall
 *   rectangular Juliette windows beneath a dentiled cornice, and 3rd-floor & northern 1-story fluted-column
 *   slatted teak pergolas
 */
export class AlNahdaResidenceBuilding extends BaseBuilding {
  readonly autoCollider = false;
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'al_nahda_residence_nawaes',
    name: 'Al Magrudy / Al Nahda Residence (Nawaes · Med 7 · LuLu)',
    godotSlug: 'al_nahda_residence_nawaes',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 10-vertex L-shaped Emirati-Arabesque palace residence at Amman St × 32 St (Way 377464363, 49.06 m × 34.66 m) featuring the 45° diagonal SE corner terracotta-red AL MAGRUDY RESIDENCE grand arch atrium, twin 32 St basement garage portals with boom barriers, 3D paired arched podium arcades, carved floral-scroll Amman St mezzanine arches, 3rd-floor fluted-column teak pergolas, LuLu Exchange, Med 7 Pharmacy, and Nawaes Al Madina Supermarket.',
    position: { ...AL_NAHDA_RESIDENCE_SPEC.position },
    rotationY: AL_NAHDA_RESIDENCE_SPEC.rotationY,
    bounds: {
      x: AL_NAHDA_RESIDENCE_SPEC.depthX,
      y: AL_NAHDA_RESIDENCE_SPEC.pedimentTopY,
      z: AL_NAHDA_RESIDENCE_SPEC.widthZ,
    },
    focusCamera: { x: 486.0, y: 14.0, z: 342.0 },
    focusTarget: { x: 430.51, y: 17.0, z: 320.64 },
  };

  override getColliders(): BuildingCollider[] {
    return [getAlNahdaResidenceWorldAABB()];
  }

  private extrudePoly(
    ctx: SceneBuildContext,
    pts: ReadonlyArray<readonly [number, number]>,
    height: number,
    yBottom: number,
    mat: THREE.Material,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    pts.forEach(([px, pz], idx) => {
      if (idx === 0) shape.moveTo(px, -pz);
      else shape.lineTo(px, -pz);
    });
    shape.closePath();
    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Builds a reusable 3D extruded semicircular arch frame (outer arch + vertical jambs with hollow
   * inner arch opening), centered at x = 0, bottom at y = 0, protruding along +Z from z = 0..depth.
   */
  private createArchFrameGeo(
    ctx: SceneBuildContext,
    innerR: number,
    outerR: number,
    straightH: number,
    depth: number,
    segments = 16,
  ): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    shape.moveTo(-outerR, 0);
    shape.lineTo(-outerR, straightH);
    shape.absarc(0, straightH, outerR, Math.PI, 0, true);
    shape.lineTo(outerR, 0);
    shape.lineTo(innerR, 0);
    shape.lineTo(innerR, straightH);
    shape.absarc(0, straightH, innerR, 0, Math.PI, false);
    shape.lineTo(-innerR, 0);
    shape.closePath();
    return ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        curveSegments: segments,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 2,
      }),
    );
  }

  /**
   * Builds a solid semicircular-topped arch slab (used for curved pediment crown).
   */
  private createSolidArchGeo(
    ctx: SceneBuildContext,
    radius: number,
    straightH: number,
    depth: number,
    segments = 18,
  ): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    shape.moveTo(-radius, 0);
    shape.lineTo(-radius, straightH);
    shape.absarc(0, straightH, radius, Math.PI, 0, true);
    shape.lineTo(radius, 0);
    shape.closePath();
    return ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        curveSegments: segments,
        bevelEnabled: false,
      }),
    );
  }

  /**
   * Builds a rectangular portal wall with a true hollow semicircular arch opening cut through it,
   * allowing the recessed glass atrium to sit genuinely behind the 3D wall with zero occlusion or corner bleed.
   */
  private createPortalWithArchCutoutGeo(
    ctx: SceneBuildContext,
    wallW: number,
    wallH: number,
    archR: number,
    archStraightH: number,
    depth: number,
    segments = 22,
  ): THREE.BufferGeometry {
    const hw = wallW * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(-hw, wallH);
    shape.lineTo(hw, wallH);
    shape.lineTo(hw, 0);
    shape.lineTo(archR, 0);
    shape.lineTo(archR, archStraightH);
    shape.absarc(0, archStraightH, archR, 0, Math.PI, false);
    shape.lineTo(-archR, 0);
    shape.closePath();
    return ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        curveSegments: segments,
        bevelEnabled: false,
      }),
    );
  }

  /**
   * Classical fluted-column timber-slat pergola terrace with pedestal plinths, capitals,
   * bearer beams, and projecting notched wooden rafter tails (Photos 1, 3 & 4).
   */
  private addPergolaTrellis(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    cx: number,
    baseY: number,
    cz: number,
    spanX: number,
    spanZ: number,
    colCount: number,
    alongZ: boolean,
    colMat: THREE.Material,
    woodMat: THREE.Material,
    railMat?: THREE.Material,
  ): void {
    const pedH = 0.58;
    const colH = 1.92;
    const totalColTop = baseY + pedH + colH;

    // Low stone terrace plinth curb + optional filigree balustrade between pedestals
    this.addBox(
      ctx,
      parent,
      alongZ ? 0.34 : spanX,
      pedH * 0.55,
      alongZ ? spanZ : 0.34,
      colMat,
      cx,
      baseY + pedH * 0.275,
      cz,
      false,
    );
    if (railMat) {
      this.addPlane(
        ctx,
        parent,
        (alongZ ? spanZ : spanX) - 0.3,
        0.72,
        railMat,
        alongZ ? cx + 0.02 : cx,
        baseY + pedH * 0.55 + 0.36,
        alongZ ? cz : cz + 0.02,
        alongZ ? Math.PI / 2 : 0,
      );
    }

    for (let i = 0; i < colCount; i++) {
      const t = colCount === 1 ? 0 : i / (colCount - 1) - 0.5;
      const px = alongZ ? cx : cx + t * (spanX - 0.55);
      const pz = alongZ ? cz + t * (spanZ - 0.55) : cz;
      // Square pedestal block + molded plinth cap
      this.addBox(ctx, parent, 0.44, pedH, 0.44, colMat, px, baseY + pedH * 0.5, pz, false);
      this.addBox(ctx, parent, 0.52, 0.1, 0.52, colMat, px, baseY + pedH + 0.04, pz, false);
      // Tapered classical column shaft
      this.addCylinder(ctx, parent, 0.145, 0.175, colH, colMat, px, baseY + pedH + colH * 0.5, pz, 10);
      // Stepped classical capital
      this.addBox(ctx, parent, 0.4, 0.12, 0.4, colMat, px, totalColTop + 0.04, pz, false);
      this.addBox(ctx, parent, 0.5, 0.1, 0.5, colMat, px, totalColTop + 0.14, pz, false);
    }

    // Twin longitudinal teak bearer beams
    for (const off of [-0.14, 0.14]) {
      this.addBox(
        ctx,
        parent,
        alongZ ? 0.14 : spanX + 0.5,
        0.22,
        alongZ ? spanZ + 0.5 : 0.14,
        woodMat,
        alongZ ? cx + off : cx,
        totalColTop + 0.28,
        alongZ ? cz : cz + off,
        false,
      );
    }

    // Rhythmic slatted teak cross-rafters with projecting tails
    const rafters = Math.max(6, Math.round((alongZ ? spanZ : spanX) / 0.58));
    for (let r = 0; r <= rafters; r++) {
      const u = r / rafters - 0.5;
      const rx = alongZ ? cx : cx + u * (spanX + 0.35);
      const rz = alongZ ? cz + u * (spanZ + 0.35) : cz;
      this.addBox(
        ctx,
        parent,
        alongZ ? spanX + 0.72 : 0.1,
        0.2,
        alongZ ? 0.1 : spanZ + 0.72,
        woodMat,
        rx,
        totalColTop + 0.46,
        rz,
        false,
      );
    }
    // Thin longitudinal purlin battens across rafters
    for (const pOff of [-0.45, 0, 0.45]) {
      this.addBox(
        ctx,
        parent,
        alongZ ? 0.08 : spanX + 0.4,
        0.07,
        alongZ ? spanZ + 0.4 : 0.08,
        woodMat,
        alongZ ? cx + pOff * spanX * 0.7 : cx,
        totalColTop + 0.58,
        alongZ ? cz : cz + pOff * spanZ * 0.7,
        false,
      );
    }
  }

  /**
   * Cantilevered classical balcony with 2-tier corbeled cream slab, ornate transparent white
   * wrought-iron filigree railing, 3D top handrail, corner posts, and optional potted greenery.
   */
  private addClassicalBalcony(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    slabY: number,
    z: number,
    width: number,
    depth: number,
    rotY: number,
    slabMat: THREE.Material,
    railMat: THREE.Material,
    railTrimMat: THREE.Material,
    hasPlanter = false,
    foliageMat?: THREE.Material,
    potMat?: THREE.Material,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, slabY, z);
    g.rotation.y = rotY;

    // 2-tier molded/corbeled balcony slab (stepped bevel underside matching Photos 1, 3, 4)
    this.addBox(ctx, g, width, 0.18, depth, slabMat, 0, 0.09, depth * 0.5);
    this.addBox(ctx, g, width - 0.18, 0.14, depth - 0.12, slabMat, 0, -0.05, depth * 0.46, false);

    const railH = 0.96;
    const frontZ = depth - 0.07;

    // Front & side ornate see-through white filigree wrought-iron railings
    this.addPlane(ctx, g, width - 0.12, railH, railMat, 0, 0.18 + railH * 0.5, frontZ, 0);
    this.addPlane(ctx, g, depth - 0.1, railH, railMat, -width * 0.5 + 0.07, 0.18 + railH * 0.5, depth * 0.5, -Math.PI / 2);
    this.addPlane(ctx, g, depth - 0.1, railH, railMat, width * 0.5 - 0.07, 0.18 + railH * 0.5, depth * 0.5, Math.PI / 2);

    // Crisp 3D top handrail & corner newel posts
    this.addBox(ctx, g, width - 0.06, 0.065, 0.075, railTrimMat, 0, 0.18 + railH, frontZ, false);
    this.addBox(ctx, g, 0.075, 0.065, depth - 0.06, railTrimMat, -width * 0.5 + 0.07, 0.18 + railH, depth * 0.5, false);
    this.addBox(ctx, g, 0.075, 0.065, depth - 0.06, railTrimMat, width * 0.5 - 0.07, 0.18 + railH, depth * 0.5, false);
    this.addBox(ctx, g, 0.08, railH, 0.08, railTrimMat, -width * 0.5 + 0.07, 0.18 + railH * 0.5, frontZ, false);
    this.addBox(ctx, g, 0.08, railH, 0.08, railTrimMat, width * 0.5 - 0.07, 0.18 + railH * 0.5, frontZ, false);

    // Subtle realistic terracotta planter box & greenery (seen on several balconies in Photos 1, 3, 4)
    if (hasPlanter && foliageMat && potMat) {
      this.addBox(ctx, g, Math.min(1.1, width * 0.38), 0.28, 0.26, potMat, -width * 0.22, 0.32, depth - 0.26, false);
      this.addSphere(ctx, g, 0.26, foliageMat, -width * 0.28, 0.56, depth - 0.26, 8, 6);
      this.addSphere(ctx, g, 0.22, foliageMat, -width * 0.12, 0.52, depth - 0.24, 8, 6);
    }

    parent.add(g);
  }

  /**
   * 3D framed recessed square/rectangular window with projecting molded cream stone surround & sill.
   */
  private addFramedWindow(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    rotY: number,
    glassMat: THREE.Material,
    frameMat: THREE.Material,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const border = 0.13;
    const proj = 0.14;
    // Recessed glass pane
    this.addPlane(ctx, g, w - border * 1.4, h - border * 1.4, glassMat, 0, 0, 0.03, 0);
    // 3D projecting molded surround (top lintel, bottom sill, left & right jambs)
    this.addBox(ctx, g, w + 0.06, border * 1.15, proj, frameMat, 0, h * 0.5 - border * 0.45, proj * 0.5, false);
    this.addBox(ctx, g, w + 0.14, border * 1.25, proj + 0.06, frameMat, 0, -h * 0.5 + border * 0.4, (proj + 0.06) * 0.5, false);
    this.addBox(ctx, g, border, h - border, proj * 0.85, frameMat, -w * 0.5 + border * 0.5, 0, proj * 0.42, false);
    this.addBox(ctx, g, border, h - border, proj * 0.85, frameMat, w * 0.5 - border * 0.5, 0, proj * 0.42, false);

    parent.add(g);
  }

  /**
   * 3D circular carved stone rosette medallion mounted flush on a facade.
   */
  private addRosetteMedallion(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    radius: number,
    rotY: number,
    mat: THREE.Material,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const outer = new THREE.Mesh(ctx.geometries.cylinder(radius, radius * 1.04, 0.12, 14), mat);
    outer.rotation.x = Math.PI / 2;
    outer.position.z = 0.06;
    g.add(outer);
    const inner = new THREE.Mesh(ctx.geometries.cylinder(radius * 0.55, radius * 0.62, 0.17, 12), mat);
    inner.rotation.x = Math.PI / 2;
    inner.position.z = 0.085;
    g.add(inner);
    parent.add(g);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = AL_NAHDA_RESIDENCE_SPEC;
    const podH = spec.podiumH; // 5.2
    const mezzH = spec.mezzH; // 3.8
    const mezzTopY = podH + mezzH; // 9.0
    const fH = spec.floorH; // 3.22

    // -------------------------------------------------------------------------
    // 1. PHOTO-MATCHED PROCEDURAL STONEWORK, FILIGREE RAILINGS & STOREFRONTS
    // -------------------------------------------------------------------------
    const limestoneLightMat = ctx.signage.getOrCreate('magrudy_limestone_light_v3', {
      width: 256,
      height: 256,
      roughness: 0.76,
      metalness: 0.04,
      repeatX: 6,
      repeatY: 7,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e0d5c0';
        c.fillRect(0, 0, cw, ch);
        // Subtle weathered limestone ashlar joints & sandstone variation
        for (let y = 0; y < ch; y += 32) {
          c.fillStyle = y % 64 === 0 ? 'rgba(255,250,240,0.08)' : 'rgba(130,114,92,0.06)';
          c.fillRect(0, y, cw, 32);
          c.fillStyle = 'rgba(116, 100, 82, 0.17)';
          c.fillRect(0, y, cw, 2);
        }
        c.strokeStyle = 'rgba(116, 100, 82, 0.1)';
        c.lineWidth = 1.5;
        for (let row = 0; row < 8; row++) {
          const offset = (row % 2) * 32;
          for (let x = offset; x < cw; x += 64) {
            c.beginPath();
            c.moveTo(x, row * 32);
            c.lineTo(x, (row + 1) * 32);
            c.stroke();
          }
        }
      },
    });

    const warmTaupeStoneMat = ctx.signage.getOrCreate('magrudy_warm_taupe_stone_v3', {
      width: 256,
      height: 256,
      roughness: 0.78,
      metalness: 0.04,
      repeatX: 5,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c4b6a4';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 32) {
          c.fillStyle = 'rgba(92, 78, 64, 0.16)';
          c.fillRect(0, y, cw, 2);
        }
      },
    });

    const mutedGreyTaupeMezzMat = ctx.signage.getOrCreate('magrudy_grey_taupe_mezz_v3', {
      width: 256,
      height: 256,
      roughness: 0.8,
      metalness: 0.04,
      repeatX: 4,
      repeatY: 3,
      draw: (c, cw, ch) => {
        // Warm grey-taupe stone visible directly above Nawaes & Pharmacy (Photo 4)
        c.fillStyle = '#b4a89e';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(84, 72, 64, 0.14)';
        for (let y = 0; y < ch; y += 32) {
          c.fillRect(0, y, cw, 2);
        }
      },
    });

    const roseRusticatedPodiumMat = ctx.signage.getOrCreate('magrudy_rose_rusticated_v3', {
      width: 256,
      height: 256,
      roughness: 0.75,
      metalness: 0.05,
      repeatX: 5,
      repeatY: 2,
      draw: (c, cw, ch) => {
        // Warm muted salmon-terracotta stucco (Photos 1, 2, 3)
        c.fillStyle = '#c68e73';
        c.fillRect(0, 0, cw, ch);
        // Crisp horizontal rusticated grooves across lower half (ground floor)
        for (let y = 132; y < ch; y += 22) {
          c.fillStyle = 'rgba(92, 54, 38, 0.34)';
          c.fillRect(0, y, cw, 4);
          c.fillStyle = 'rgba(246, 224, 210, 0.16)';
          c.fillRect(0, y + 4, cw, 2);
        }
      },
    });

    const salmonSmoothMat = ctx.signage.getOrCreate('magrudy_salmon_smooth_v3', {
      width: 128,
      height: 128,
      roughness: 0.74,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c68e73';
        c.fillRect(0, 0, cw, ch);
      },
    });

    const creamMoldingMat = ctx.signage.getOrCreate('magrudy_cream_molding_v3', {
      width: 128,
      height: 128,
      roughness: 0.64,
      metalness: 0.05,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f3ece0';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(130, 114, 92, 0.14)';
        c.fillRect(0, ch - 10, cw, 10);
      },
    });

    const crispWhiteArchMat = ctx.signage.getOrCreate('magrudy_crisp_white_arch_v3', {
      width: 128,
      height: 128,
      roughness: 0.55,
      metalness: 0.06,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8f5ef';
        c.fillRect(0, 0, cw, ch);
      },
    });

    const terracottaRedPortalMat = ctx.signage.getOrCreate('magrudy_terracotta_red_v3', {
      width: 128,
      height: 128,
      roughness: 0.68,
      metalness: 0.06,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b1473b';
        c.fillRect(0, 0, cw, ch);
      },
    });

    const teakPergolaMat = ctx.signage.getOrCreate('magrudy_teak_pergola_v3', {
      width: 128,
      height: 128,
      roughness: 0.72,
      metalness: 0.06,
      draw: (c, cw, ch) => {
        c.fillStyle = '#8b5734';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(54, 28, 12, 0.22)';
        for (let y = 0; y < ch; y += 16) c.fillRect(0, y, cw, 3);
      },
    });

    // Ornate See-Through White Wrought-Iron Filigree Balcony Railing (alpha-cutout, double-sided!)
    const filigreeRailMat = ctx.signage.getOrCreate('magrudy_filigree_railing_v3', {
      width: 256,
      height: 128,
      roughness: 0.42,
      metalness: 0.25,
      side: THREE.DoubleSide,
      alphaTest: 0.45,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.strokeStyle = '#f4f2ec';
        c.fillStyle = '#f4f2ec';
        // Top & bottom horizontal rails
        c.fillRect(0, 6, cw, 9);
        c.fillRect(0, ch - 14, cw, 10);
        // Vertical pickets + central ornate scroll medallion (Photos 1, 3, 4)
        for (let x = 10; x <= cw - 10; x += 18) {
          if (Math.abs(x - cw * 0.5) < 42) continue;
          c.fillRect(x - 2.5, 10, 5, ch - 20);
          c.beginPath();
          c.arc(x, ch - 24, 5, 0, Math.PI * 2);
          c.stroke();
        }
        // Central arabesque C-scroll filigree panel
        c.lineWidth = 5;
        const cx = cw * 0.5;
        const cy = ch * 0.5;
        c.beginPath();
        c.arc(cx, cy, 24, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(cx - 24, cy - 8, 14, 0, Math.PI * 2);
        c.arc(cx + 24, cy - 8, 14, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(cx - 24, cy + 12, 12, 0, Math.PI * 2);
        c.arc(cx + 24, cy + 12, 12, 0, Math.PI * 2);
        c.stroke();
        c.fillRect(cx - 44, 10, 5, ch - 20);
        c.fillRect(cx + 39, 10, 5, ch - 20);
      },
    });

    // Monumental 2.5-Story Terracotta-Red Grand Arch Signage & Gridded Glass Atrium (Photo 1!)
    const grandArchHeaderMat = ctx.signage.getOrCreate('magrudy_grand_arch_header_v3', {
      width: 1024,
      height: 256,
      roughness: 0.45,
      metalness: 0.12,
      emissiveColor: 0xffe4b8,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.65,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b1473b';
        c.fillRect(0, 0, cw, ch);
        // Subtle crisp white top cornice border
        c.fillStyle = '#f6f1e8';
        c.fillRect(0, 0, cw, 22);
        // Bilingual raised cream-white lettering matching Photo 1 exactly
        c.fillStyle = '#f8f2e4';
        c.textBaseline = 'middle';
        c.textAlign = 'left';
        c.font = '800 54px Georgia, serif';
        c.fillText('AL MAGRUDY', 56, 94);
        c.font = '800 50px Georgia, serif';
        c.fillText('RESIDENCE', 70, 162);

        c.textAlign = 'right';
        c.font = '900 62px sans-serif';
        c.fillText('المجرودي', cw - 56, 92);
        c.font = '800 56px sans-serif';
        c.fillText('ريزيدنس', cw - 56, 166);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#fff1d0';
        c.textBaseline = 'middle';
        c.textAlign = 'left';
        c.font = '800 54px Georgia, serif';
        c.fillText('AL MAGRUDY', 56, 94);
        c.font = '800 50px Georgia, serif';
        c.fillText('RESIDENCE', 70, 162);
        c.textAlign = 'right';
        c.font = '900 62px sans-serif';
        c.fillText('المجرودي', cw - 56, 92);
        c.font = '800 56px sans-serif';
        c.fillText('ريزيدنس', cw - 56, 166);
      },
    });

    const grandArchGlassMat = ctx.signage.getOrCreate('magrudy_grand_arch_glass_v3', {
      width: 512,
      height: 768,
      roughness: 0.14,
      metalness: 0.36,
      emissiveColor: 0xffe4b0,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        // Reflective pale sea-green/sky-blue glass atrium visible in Photo 1
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#9db9b4');
        g.addColorStop(0.35, '#7c9c99');
        g.addColorStop(0.68, '#537070');
        g.addColorStop(1, '#2f4548');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Bright sunlit lobby floor & subtle interior column reflection at ground level
        c.fillStyle = 'rgba(235, 224, 198, 0.28)';
        c.fillRect(cw * 0.12, ch * 0.72, cw * 0.76, ch * 0.28);
        c.fillStyle = 'rgba(20, 34, 38, 0.32)';
        c.fillRect(cw * 0.34, ch * 0.76, cw * 0.32, ch * 0.24);
        // Crisp silver-aluminum curtain wall grid (6 cols × 8 rows)
        c.strokeStyle = '#d4dedc';
        c.lineWidth = 6;
        for (let i = 1; i < 6; i++) {
          const gx = (cw / 6) * i;
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, ch);
          c.stroke();
        }
        for (let j = 1; j < 8; j++) {
          const gy = (ch / 8) * j;
          c.beginPath();
          c.moveTo(0, gy);
          c.lineTo(cw, gy);
          c.stroke();
        }
        // Double framed automatic entrance glass doors at bottom center
        c.strokeStyle = '#e5ecec';
        c.lineWidth = 9;
        c.strokeRect(cw * 0.33, ch * 0.76, cw * 0.34, ch * 0.24);
        c.beginPath();
        c.moveTo(cw * 0.5, ch * 0.76);
        c.lineTo(cw * 0.5, ch);
        c.stroke();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#c89b56');
        g.addColorStop(1, '#f4d392');
        c.fillStyle = g;
        c.fillRect(10, 10, cw - 20, ch - 20);
      },
    });

    // Carved floral-scroll stone semicircular mezzanine arch (Photo 4!)
    const carvedMezzArchMat = ctx.signage.getOrCreate('magrudy_carved_mezz_arch_v3', {
      width: 384,
      height: 384,
      roughness: 0.42,
      metalness: 0.16,
      emissiveColor: 0xffe0a4,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.48,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b4a89e';
        c.fillRect(0, 0, cw, ch);
        // Sculpted cream arabesque outer archivolt band with floral scroll relief pattern
        const cx = cw * 0.5;
        const ay = 178;
        c.fillStyle = '#e5dccb';
        c.beginPath();
        c.arc(cx, ay, 162, Math.PI, 0, false);
        c.lineTo(cx + 162, ch - 6);
        c.lineTo(cx - 162, ch - 6);
        c.closePath();
        c.fill();
        // Carved floral scroll motif along the wide cream arch ring (Photo 4!)
        c.strokeStyle = '#bfb29c';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(cx, ay, 146, Math.PI, 0, false);
        c.stroke();
        c.beginPath();
        c.arc(cx, ay, 118, Math.PI, 0, false);
        c.stroke();
        for (let a = Math.PI + 0.2; a < Math.PI * 2 - 0.15; a += 0.32) {
          const sx = cx + Math.cos(a) * 132;
          const sy = ay + Math.sin(a) * 132;
          c.beginPath();
          c.arc(sx, sy, 9, 0, Math.PI * 2);
          c.stroke();
        }
        // Deep recessed stone reveal shadow
        c.fillStyle = '#8b7f72';
        c.beginPath();
        c.arc(cx, ay + 4, 108, Math.PI, 0, false);
        c.lineTo(cx + 108, ch - 10);
        c.lineTo(cx - 108, ch - 10);
        c.closePath();
        c.fill();
        // Curved arched window glass inside deep niche
        const wg = c.createLinearGradient(cx - 88, ay - 90, cx + 88, ch);
        wg.addColorStop(0, '#4c6d75');
        wg.addColorStop(0.55, '#2b4047');
        wg.addColorStop(1, '#1f2e34');
        c.fillStyle = wg;
        c.beginPath();
        c.arc(cx, ay + 12, 86, Math.PI, 0, false);
        c.lineTo(cx + 86, ch - 14);
        c.lineTo(cx - 86, ch - 14);
        c.closePath();
        c.fill();
        // White arched window mullions
        c.strokeStyle = '#efe9de';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(cx, ay - 74);
        c.lineTo(cx, ch - 14);
        c.moveTo(cx - 86, ay + 16);
        c.lineTo(cx + 86, ay + 16);
        c.stroke();
        // Ornate white wrought-iron Juliette balustrade across lower half of arch
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 6;
        c.strokeRect(cx - 86, ch - 118, 172, 100);
        c.lineWidth = 4;
        for (let sx = -68; sx <= 68; sx += 22) {
          c.beginPath();
          c.moveTo(cx + sx, ch - 116);
          c.lineTo(cx + sx, ch - 20);
          c.stroke();
        }
        c.beginPath();
        c.arc(cx, ch - 68, 22, 0, Math.PI * 2);
        c.stroke();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#e5bc70';
        c.beginPath();
        c.arc(cw * 0.5, 190, 80, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 80, ch - 16);
        c.lineTo(cw * 0.5 - 80, ch - 16);
        c.closePath();
        c.fill();
      },
    });

    // Narrow Arched Recessed Window + White Juliette Railing (alpha-clipped to exact semicircle arch!)
    const pairedArchWindowMat = ctx.signage.getOrCreate('magrudy_paired_arch_win_v3', {
      width: 192,
      height: 384,
      roughness: 0.24,
      metalness: 0.26,
      alphaTest: 0.4,
      emissiveColor: 0xffe2a8,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.42,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.save();
        // Clip strictly to the semicircular arch silhouette so corners never bleed outside the 3D arch frame
        const r = cw * 0.49;
        c.beginPath();
        c.arc(cw * 0.5, r + 2, r, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + r, ch);
        c.lineTo(cw * 0.5 - r, ch);
        c.closePath();
        c.clip();

        // Warm recessed beige alcove interior
        c.fillStyle = '#9a8474';
        c.fillRect(0, 0, cw, ch);
        // Sky-reflecting tall casement glass door inside arch
        const g = c.createLinearGradient(0, 20, cw, ch);
        g.addColorStop(0, '#8ba9b2');
        g.addColorStop(0.5, '#526e78');
        g.addColorStop(1, '#2c3d45');
        c.fillStyle = g;
        c.fillRect(18, 22, cw - 36, ch - 34);
        // Crisp white vertical + horizontal window frames
        c.strokeStyle = '#f5f2ec';
        c.lineWidth = 8;
        c.strokeRect(18, 22, cw - 36, ch - 34);
        c.beginPath();
        c.moveTo(cw * 0.5, 22);
        c.lineTo(cw * 0.5, ch - 12);
        c.moveTo(18, ch * 0.44);
        c.lineTo(cw - 18, ch * 0.44);
        c.stroke();
        // Delicate white vertical-bar Juliette railing at bottom of arch (Photos 2 & 3!)
        c.fillStyle = '#f8f7f3';
        c.fillRect(8, ch - 126, cw - 16, 8);
        c.fillRect(8, ch - 16, cw - 16, 10);
        for (let bx = 18; bx <= cw - 18; bx += 18) {
          c.fillRect(bx - 3, ch - 124, 6, 110);
        }
        c.restore();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const r = cw * 0.4;
        c.fillStyle = '#dfb56c';
        c.beginPath();
        c.arc(cw * 0.5, r + 24, r, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + r, ch - 24);
        c.lineTo(cw * 0.5 - r, ch - 24);
        c.closePath();
        c.fill();
      },
    });

    // Tall Rectangular Recessed Juliette Window (2nd Floor above Carved Arches on Amman St, Photo 4!)
    const rectJulietteWinMat = ctx.signage.getOrCreate('magrudy_rect_juliette_win_v3', {
      width: 128,
      height: 256,
      roughness: 0.22,
      metalness: 0.25,
      emissiveColor: 0xffe0a4,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.45,
      draw: (c, cw, ch) => {
        c.fillStyle = '#8b7e73';
        c.fillRect(0, 0, cw, ch);
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#5a7882');
        g.addColorStop(1, '#26363d');
        c.fillStyle = g;
        c.fillRect(14, 14, cw - 28, ch - 28);
        c.strokeStyle = '#f2ece0';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(cw * 0.5, 14);
        c.lineTo(cw * 0.5, ch - 14);
        c.stroke();
        // Crisp white Juliette railing across bottom 38% (Photo 4!)
        c.fillStyle = '#f8f7f3';
        c.fillRect(8, ch - 96, cw - 16, 7);
        c.fillRect(8, ch - 16, cw - 16, 8);
        for (let bx = 18; bx <= cw - 18; bx += 16) {
          c.fillRect(bx - 2.5, ch - 94, 5, 80);
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#e4ba6e';
        c.fillRect(16, 18, cw - 32, ch - 36);
      },
    });

    // Sky-Reflecting Upper Tower Windows (Lit & Dark variations with crisp white muntins & blinds)
    const squareWinLitMat = ctx.signage.getOrCreate('magrudy_sq_win_lit_v3', {
      width: 192,
      height: 192,
      roughness: 0.16,
      metalness: 0.36,
      emissiveColor: 0xffe2a8,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        // Pale blue-sky / warm desert reflection gradient matching Photos 1, 2, 3
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#8db4c4');
        g.addColorStop(0.52, '#537382');
        g.addColorStop(1, '#2a404a');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Subtle warm interior curtain band at top
        c.fillStyle = 'rgba(240, 232, 214, 0.24)';
        c.fillRect(0, 0, cw * 0.26, ch);
        c.fillRect(cw * 0.74, 0, cw * 0.26, ch);
        // Crisp cream aluminum frame & sliding mullion cross
        c.strokeStyle = '#f2eadb';
        c.lineWidth = 8;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(cw * 0.5, 4);
        c.lineTo(cw * 0.5, ch - 4);
        c.moveTo(4, ch * 0.34);
        c.lineTo(cw - 4, ch * 0.34);
        c.stroke();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#efc57a';
        c.fillRect(10, 10, cw - 20, ch - 20);
      },
    });

    const squareWinDarkMat = ctx.signage.getOrCreate('magrudy_sq_win_dark_v3', {
      width: 192,
      height: 192,
      roughness: 0.16,
      metalness: 0.36,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#6a8f9e');
        g.addColorStop(0.55, '#3b5663');
        g.addColorStop(1, '#1d3038');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f2eadb';
        c.lineWidth = 8;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(cw * 0.5, 4);
        c.lineTo(cw * 0.5, ch - 4);
        c.moveTo(4, ch * 0.34);
        c.lineTo(cw - 4, ch * 0.34);
        c.stroke();
      },
    });

    // Yellow-and-White Cross-Hatched "Keep Clear" Garage Apron Marking (Photos 2 & 3!)
    const yellowBoxHatchMat = ctx.signage.getOrCreate('magrudy_yellow_hatch_v3', {
      width: 512,
      height: 256,
      roughness: 0.85,
      metalness: 0.02,
      transparent: true,
      alphaTest: 0.15,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(232, 184, 42, 0.85)';
        c.lineWidth = 10;
        c.strokeRect(8, 8, cw - 16, ch - 16);
        c.lineWidth = 7;
        for (let i = -ch; i < cw + ch; i += 44) {
          c.beginPath();
          c.moveTo(i, 8);
          c.lineTo(i + ch, ch - 8);
          c.stroke();
          c.beginPath();
          c.moveTo(i + ch, 8);
          c.lineTo(i, ch - 8);
          c.stroke();
        }
      },
    });

    // Dubai 40 km/h Circular Speed Limit Sign (Photo 3!)
    const speed40SignMat = ctx.signage.getOrCreate('magrudy_speed_40_sign_v3', {
      width: 128,
      height: 128,
      roughness: 0.32,
      metalness: 0.15,
      transparent: true,
      alphaTest: 0.4,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.arc(64, 64, 58, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#c8232c';
        c.lineWidth = 14;
        c.beginPath();
        c.arc(64, 64, 50, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#1e293b';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('40', 64, 67);
      },
    });

    // Red-and-White Striped Boom Barrier Arm & Yellow Barrier Cabinet Materials (Photos 2 & 3!)
    const barrierArmMat = ctx.signage.getOrCreate('magrudy_barrier_arm_v3', {
      width: 256,
      height: 32,
      roughness: 0.35,
      metalness: 0.2,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        for (let x = 0; x < cw; x += 48) {
          c.fillRect(x, 0, 22, ch);
        }
      },
    });
    const barrierCabinetYellowMat = ctx.signage.getOrCreate('magrudy_barrier_cab_yellow_v3', {
      width: 64,
      height: 64,
      roughness: 0.38,
      metalness: 0.22,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e6b422';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#475569';
        c.fillRect(0, 0, cw, 10);
      },
    });

    // LuLu Exchange 3D Royal-Blue Canopy Sign (Photo 1!)
    const luluSignMat = ctx.signage.getOrCreate('magrudy_lulu_exchange_v3', {
      width: 512,
      height: 192,
      roughness: 0.26,
      metalness: 0.15,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1b4da8';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 7;
        for (let a = -0.9; a <= 0.1; a += 0.25) {
          c.beginPath();
          c.moveTo(74, 118);
          c.lineTo(74 + Math.cos(a) * 56, 118 + Math.sin(a) * 56);
          c.stroke();
        }
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '800 42px sans-serif';
        c.fillText('لولو للصرافة', cw * 0.62, 62);
        c.font = '800 44px sans-serif';
        c.fillText('LuLu Exchange', cw * 0.62, 126);
      },
    });

    // PHARMACY MED 7* / Ardh Al Naseem Pharmacy White & Emerald-Green Storefront (Photos 1 & 4!)
    const med7FasciaMat = ctx.signage.getOrCreate('magrudy_med7_pharmacy_v3', {
      width: 768,
      height: 224,
      roughness: 0.28,
      metalness: 0.1,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f4f6f8';
        c.fillRect(0, 0, cw, ch * 0.68);
        c.fillStyle = '#484f56';
        c.fillRect(0, ch * 0.68, cw, ch * 0.32);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#4cb346';
        c.font = '900 48px sans-serif';
        c.fillText('PHARMACY', cw * 0.2, ch * 0.35);

        c.fillStyle = '#7ac142';
        c.fillRect(cw * 0.39, 24, 96, 88);
        c.fillStyle = '#ffffff';
        c.font = '900 32px sans-serif';
        c.fillText('MED', cw * 0.39 + 48, 68);
        c.fillStyle = '#1e293b';
        c.font = '900 78px sans-serif';
        c.fillText('7*', cw * 0.565, 72);

        c.fillStyle = '#4cb346';
        c.font = '900 54px sans-serif';
        c.fillText('صيدلية', cw * 0.8, ch * 0.35);

        c.fillStyle = '#e2e8f0';
        c.font = '700 22px sans-serif';
        c.fillText('ARDH AL NASEEM PHARMACY LLC', cw * 0.25, ch * 0.84);
        c.fillText('صيدلية أرض النسيم ذ.م.م', cw * 0.78, ch * 0.84);
      },
    });

    // Vertical white pillar with stacked green letters "P H A R M A C Y" (Photo 4 left!)
    const pharmPillarMat = ctx.signage.getOrCreate('magrudy_pharm_pillar_v3', {
      width: 64,
      height: 384,
      roughness: 0.32,
      metalness: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1b6d38';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const letters = ['P', 'H', 'A', 'R', 'M', 'A', 'C', 'Y'];
        letters.forEach((l, i) => c.fillText(l, cw * 0.5, 36 + i * 44));
      },
    });

    // Projecting 7 PHARMACY blade box sign (Photo 1!)
    const med7BladeMat = ctx.signage.getOrCreate('magrudy_med7_blade_v3', {
      width: 256,
      height: 256,
      roughness: 0.28,
      metalness: 0.1,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#2d8a42';
        c.fillRect(16, 16, cw - 32, ch - 32);
        c.fillStyle = '#f8fafc';
        c.fillRect(28, 28, cw - 56, ch - 56);
        c.fillStyle = '#1e293b';
        c.font = '900 116px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('7', cw * 0.5, ch * 0.44);
        c.fillStyle = '#2d8a42';
        c.font = '900 32px sans-serif';
        c.fillText('PHARMACY', cw * 0.5, ch * 0.78);
      },
    });

    // NAWAES AL MADINA SUPERMARKET (nms) High-Res Charcoal Fascia + Produce & Almarai Storefront (Photo 4!)
    const nawaesFullFrontMat = ctx.signage.getOrCreate('magrudy_nawaes_full_front_v3', {
      width: 2048,
      height: 512,
      roughness: 0.34,
      metalness: 0.12,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#393e42';
        c.fillRect(0, 0, cw, ch);
        // Upper matte charcoal fascia board with crisp silver-white lower bevel bar (Photo 4!)
        c.fillStyle = '#474d52';
        c.fillRect(0, 0, cw, 184);
        c.fillStyle = '#d1d5db';
        c.fillRect(0, 178, cw, 10);
        c.fillStyle = '#1f2326';
        c.fillRect(0, 188, cw, 12);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Raised bold white NAWAES with crisp drop shadow
        c.fillStyle = 'rgba(0,0,0,0.45)';
        c.font = '900 112px sans-serif';
        c.fillText('NAWAES', cw * 0.155 + 4, 98 + 4);
        c.fillStyle = '#f8fafc';
        c.fillText('NAWAES', cw * 0.155, 98);

        // Stacked AL MADINA (white) above SUPERMARKET (vibrant red)
        c.fillStyle = '#f8fafc';
        c.font = '900 58px sans-serif';
        c.fillText('AL MADINA', cw * 0.385, 62);
        c.fillStyle = '#cc2424';
        c.font = '900 52px sans-serif';
        c.fillText('SUPERMARKET', cw * 0.385, 130);

        // Circular silver-white (nms) emblem
        c.fillStyle = '#e5e7eb';
        c.beginPath();
        c.arc(cw * 0.555, 94, 54, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#334155';
        c.lineWidth = 6;
        c.stroke();
        c.fillStyle = '#1e293b';
        c.font = '900 44px sans-serif';
        c.fillText('nms', cw * 0.555, 96);

        // Arabic نواعس المدينة + سوبر ماركت
        c.fillStyle = '#f8fafc';
        c.font = '900 76px sans-serif';
        c.fillText('نواعس المدينة', cw * 0.74, 94);
        c.fillStyle = '#cc2424';
        c.font = '900 46px sans-serif';
        c.fillText('سوبر ماركت', cw * 0.915, 110);

        // Window 1 (left of banana display): warmly lit supermarket interior
        const wg = c.createLinearGradient(0, 220, 0, 420);
        wg.addColorStop(0, '#80878a');
        wg.addColorStop(1, '#32383c');
        c.fillStyle = wg;
        c.fillRect(36, 220, 240, 200);
        // Window 2: bright hanging yellow banana bunches above vibrant green Almarai dairy poster (Photo 4!)
        c.fillStyle = '#d4a72c';
        c.fillRect(318, 220, 258, 128);
        c.fillStyle = '#b47b14';
        for (let bx = 338; bx < 560; bx += 38) {
          c.beginPath();
          c.arc(bx, 276, 16, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#16803d';
        c.fillRect(318, 348, 258, ch - 352);
        c.fillStyle = '#f8fafc';
        c.font = '900 28px sans-serif';
        c.fillText('Almarai', 447, 412);
        // Glazed double supermarket entrance doorway
        c.fillStyle = '#14191f';
        c.fillRect(620, 214, 318, ch - 214);
        c.strokeStyle = '#9ca3af';
        c.lineWidth = 6;
        c.strokeRect(626, 220, 306, ch - 224);
        // 3 vibrant blue/cream Almarai dairy posters on the northern half
        for (let p = 0; p < 3; p++) {
          const px = 1020 + p * 330;
          c.fillStyle = p === 2 ? '#e7e0d6' : '#1d6fa5';
          c.fillRect(px, 222, 286, ch - 238);
          c.fillStyle = '#1e3a8a';
          c.fillRect(px + 24, 248, 96, 46);
          c.fillStyle = '#ffffff';
          c.font = '800 24px sans-serif';
          c.fillText('Almarai', px + 72, 272);
        }
      },
    });

    // Reusable 3D Extruded Arch Geometry Templates (shared across all repeated arches for zero bloat!)
    const narrowArchFrameGeo = this.createArchFrameGeo(ctx, 0.54, 0.72, 2.35, 0.24, 14);
    const largePodiumArchFrameGeo = this.createArchFrameGeo(ctx, 0.92, 1.16, 2.45, 0.26, 16);
    const grandArchFrameGeo = this.createArchFrameGeo(ctx, 2.45, 2.86, 5.2, 0.34, 22);
    const grandPortalWallGeo = this.createPortalWithArchCutoutGeo(ctx, 8.4, 10.8, 2.5, 5.2, 1.15, 22);
    const crownArchHoodGeo = this.createSolidArchGeo(ctx, 4.1, 1.35, 0.85, 22);
    const crownArchTrimGeo = this.createArchFrameGeo(ctx, 3.85, 4.22, 1.35, 0.96, 22);
    const palladianCenterArchGeo = this.createArchFrameGeo(ctx, 0.62, 0.82, 1.75, 0.22, 14);

    // -------------------------------------------------------------------------
    // 2. EXACT 10-VERTEX 1:1 OSM L-SHAPED PODIUM & STEPPED UPPER TOWER MASSING
    // -------------------------------------------------------------------------
    // Ground floor (y = 0..5.2m) & Mezzanine (y = 5.2..9.0m) extruded directly from Way 377464363
    group.add(this.extrudePoly(ctx, AL_MAGRUDY_OSM_POLYGON, podH, 0, roseRusticatedPodiumMat));
    group.add(this.extrudePoly(ctx, AL_MAGRUDY_OSM_POLYGON, mezzH, podH, salmonSmoothMat));
    // Crisp white classical podium belt course & multi-stepped top podium cornice
    group.add(this.extrudePoly(ctx, AL_MAGRUDY_OSM_POLYGON, 0.28, 4.35, crispWhiteArchMat));
    group.add(this.extrudePoly(ctx, AL_MAGRUDY_OSM_POLYGON, 0.5, mezzTopY - 0.08, crispWhiteArchMat));

    // Amman St (+X) Mezzanine & 2nd-floor grey-taupe stone cladding zone above retail (Photo 4!)
    this.addBox(ctx, group, 0.22, mezzH + fH + 0.4, 26.2, mutedGreyTaupeMezzMat, 24.46, podH + (mezzH + fH) * 0.5, -4.1, false);

    // Upper L-shaped residential tower massing (y = 9.0..38.2m):
    const upperBaseY = mezzTopY; // 9.0 m

    // A. East Amman Wing (X = 6.2..24.4, Z = -16.7..+9.04)
    // Bay 1: SE Corner Amman Tower Shaft (X = 16.4..24.4, Z = +1.5..+9.04, rises to 38.2 m, Photo 1 right!)
    const bay1H = 8 * fH + 2.65; // 28.41 m -> top 37.41 m + cornice 38.2 m
    this.addBox(ctx, group, 8.0, bay1H, 7.54, limestoneLightMat, 20.4, upperBaseY + bay1H * 0.5, 5.27);
    this.addBox(ctx, group, 8.5, 0.48, 8.0, creamMoldingMat, 20.4, upperBaseY + bay1H + 0.16, 5.27);
    this.addBox(ctx, group, 8.8, 0.34, 8.3, crispWhiteArchMat, 20.4, upperBaseY + bay1H + 0.52, 5.27, false);
    // Corner tower classical parapet crown (Photo 1 right top!)
    this.addBox(ctx, group, 1.2, 0.85, 4.4, limestoneLightMat, 23.85, upperBaseY + bay1H + 0.72, 5.27, false);

    // Bay 2: Mid-South Amman Recessed Bay (X = 6.4..23.7, Z = -6.8..+1.5, 8 upper floors = 34.76m)
    const bay2H = 8 * fH;
    this.addBox(ctx, group, 17.3, bay2H, 8.3, limestoneLightMat, 15.05, upperBaseY + bay2H * 0.5, -2.65);
    this.addBox(ctx, group, 17.7, 0.52, 8.6, creamMoldingMat, 15.05, upperBaseY + bay2H + 0.12, -2.65);

    // Bay 3 & 4: North-East Amman Bay above Nawaes & 3rd-floor pergola (X = 6.4..22.4, Z = -16.7..-6.8)
    // Lower 2nd-floor block flush to Amman facade up to y = 13.4m (supporting the 3rd-floor pergola, Photo 4!)
    this.addBox(ctx, group, 18.0, 4.4, 9.9, mutedGreyTaupeMezzMat, 15.4, upperBaseY + 2.2, -11.75);
    // Upper tower steps back 2.1m behind the 3rd-floor colonnaded teak pergola!
    const bay4UpperH = 6.8 * fH;
    this.addBox(ctx, group, 15.8, bay4UpperH, 9.9, warmTaupeStoneMat, 14.3, upperBaseY + 4.4 + bay4UpperH * 0.5, -11.75);
    this.addBox(ctx, group, 16.2, 0.5, 10.2, creamMoldingMat, 14.3, upperBaseY + 4.4 + bay4UpperH + 0.1, -11.75);

    // B. South 32 Street Wing (X = -24.2..+17.35, Z = -3.2..+17.25)
    // Far-West Projecting Cream Limestone Tower Shaft (X = -24.3..-16.0, Z = -3.2..+14.35, Photos 2 & 3!)
    const westTowerH = 8.4 * fH; // 27.05 -> top 36.05 m
    this.addBox(ctx, group, 8.3, westTowerH, 17.55, limestoneLightMat, -20.15, upperBaseY + westTowerH * 0.5, 5.58);
    this.addBox(ctx, group, 8.75, 0.54, 17.95, crispWhiteArchMat, -20.15, upperBaseY + westTowerH + 0.16, 5.58);
    // Vertical corner pilasters framing the Far-West tower shaft (Photos 2 & 3!)
    this.addBox(ctx, group, 0.55, westTowerH, 0.45, creamMoldingMat, -24.1, upperBaseY + westTowerH * 0.5, 14.32, false);
    this.addBox(ctx, group, 0.55, westTowerH, 0.45, creamMoldingMat, -16.2, upperBaseY + westTowerH * 0.5, 14.32, false);

    // Center & Mid-East 32 Street Recessed Wing (X = -16.0..+8.6, Z = -3.2..+13.7, Photo 3!)
    const southMidH = 8 * fH;
    this.addBox(ctx, group, 24.6, southMidH, 16.9, warmTaupeStoneMat, -3.7, upperBaseY + southMidH * 0.5, 5.25);
    this.addBox(ctx, group, 25.0, 0.52, 17.3, creamMoldingMat, -3.7, upperBaseY + southMidH + 0.12, 5.25);

    // Projecting SE 32-Street Corner Tower (X = +8.6..+17.35, Z = +8.6..+17.25, Photo 1 left!)
    const seProjH = 8 * fH + 2.45; // matches Amman SE corner tower symmetrically
    this.addBox(ctx, group, 8.75, seProjH, 8.65, limestoneLightMat, 12.98, upperBaseY + seProjH * 0.5, 12.92);
    this.addBox(ctx, group, 9.2, 0.48, 9.05, creamMoldingMat, 12.98, upperBaseY + seProjH + 0.16, 12.92);
    this.addBox(ctx, group, 9.5, 0.34, 9.35, crispWhiteArchMat, 12.98, upperBaseY + seProjH + 0.52, 12.92, false);
    this.addBox(ctx, group, 4.4, 0.85, 1.2, limestoneLightMat, 12.98, upperBaseY + seProjH + 0.72, 16.85, false);

    // -------------------------------------------------------------------------
    // 3. 45° DIAGONAL SE CORNER RECESSED ATRIUM & MONUMENTAL RED GRAND ARCH (PHOTO 1!)
    // -------------------------------------------------------------------------
    // Paved interlocking red-brick entrance plaza filling the SE corner notch (X = 17.3..26.0, Z = 9.0..18.4)
    this.addBox(ctx, group, 9.2, 0.14, 9.6, mats.brickSidewalk, 21.7, 0.07, 13.7, false);

    const seCornerGroup = new THREE.Group();
    // Centered in the SE notch facing directly South-East (+X, +Z at 45°) between the two corner wings
    seCornerGroup.position.set(18.55, 0, 10.55);
    seCornerGroup.rotation.y = Math.PI / 4;
    group.add(seCornerGroup);

    // Smooth recessed warm-taupe backdrop wall bridging between the 32 St & Amman St corner towers
    this.addBox(ctx, seCornerGroup, 13.2, 34.8, 3.2, warmTaupeStoneMat, 0, 17.4, -0.7);
    this.addBox(ctx, seCornerGroup, 13.5, 0.5, 3.5, creamMoldingMat, 0, 34.8, -0.7, false);

    // Flanking terracotta-salmon rusticated ground-to-mezzanine cheeks on left & right of red arch (Photo 1!)
    for (const side of [-1, 1]) {
      this.addBox(ctx, seCornerGroup, 2.2, 9.2, 1.4, roseRusticatedPodiumMat, side * 5.2, 4.6, 1.2);
      this.addBox(ctx, seCornerGroup, 2.35, 0.28, 1.55, crispWhiteArchMat, side * 5.2, 4.35, 1.22, false);
      this.addBox(ctx, seCornerGroup, 2.35, 0.36, 1.55, crispWhiteArchMat, side * 5.2, 9.1, 1.22, false);
      // Small decorative circular stone medallion on each smooth taupe flank wall (visible in Photo 1!)
      this.addRosetteMedallion(ctx, seCornerGroup, side * 5.15, 22.8, 0.92, 0.36, 0, creamMoldingMat);
    }

    // Central projecting 45° tower bay rising from ground to curved semicircular crown
    const portalW = 8.4;
    const portalH = 10.8;
    const portalFaceZ = 1.95;

    // Terracotta-red monumental portal block with TRUE HOLLOW ARCH CUTOUT (y = 0..10.8m)
    const grandPortalWallMesh = new THREE.Mesh(grandPortalWallGeo, terracottaRedPortalMat);
    grandPortalWallMesh.position.set(0, 0, portalFaceZ - 1.15);
    grandPortalWallMesh.castShadow = true;
    grandPortalWallMesh.receiveShadow = true;
    seCornerGroup.add(grandPortalWallMesh);
    // Crisp white outer pilaster frame + top cornice around the terracotta-red portal (Photo 1!)
    this.addBox(ctx, seCornerGroup, 0.42, portalH + 0.1, 0.28, crispWhiteArchMat, -portalW * 0.5 + 0.16, portalH * 0.5, portalFaceZ + 0.06, false);
    this.addBox(ctx, seCornerGroup, 0.42, portalH + 0.1, 0.28, crispWhiteArchMat, portalW * 0.5 - 0.16, portalH * 0.5, portalFaceZ + 0.06, false);
    this.addBox(ctx, seCornerGroup, portalW + 0.36, 0.44, 0.42, crispWhiteArchMat, 0, portalH - 0.08, portalFaceZ + 0.12, false);

    // Bilingual "AL MAGRUDY RESIDENCE | المجرودي ريزيدنس" red header signboard (y = 8.45..10.65m)
    this.addPlane(ctx, seCornerGroup, portalW - 0.65, 2.1, grandArchHeaderMat, 0, 9.52, portalFaceZ + 0.04, 0);

    // Two 3D carved white circular rosette medallions flanking the upper arch spandrels (Photo 1!)
    this.addRosetteMedallion(ctx, seCornerGroup, -3.28, 7.85, portalFaceZ + 0.03, 0.34, 0, crispWhiteArchMat);
    this.addRosetteMedallion(ctx, seCornerGroup, 3.28, 7.85, portalFaceZ + 0.03, 0.34, 0, crispWhiteArchMat);

    // TRUE 3D EXTRUDED WHITE MOLDED SEMICIRCULAR ARCHIVOLT & RECESSED GRIDDED GLASS ATRIUM!
    const grandArchMesh = new THREE.Mesh(grandArchFrameGeo, crispWhiteArchMat);
    grandArchMesh.position.set(0, 0, portalFaceZ - 0.04);
    grandArchMesh.castShadow = true;
    grandArchMesh.receiveShadow = true;
    seCornerGroup.add(grandArchMesh);

    // Deep recessed reflective pale blue-green gridded glass atrium cleanly framed inside the hollow arch opening!
    this.addPlane(ctx, seCornerGroup, 5.2, 7.85, grandArchGlassMat, 0, 3.92, portalFaceZ - 0.55, 0);
    // Warm sunlit lobby interior backing behind glass
    this.addBox(ctx, seCornerGroup, 5.4, 7.9, 0.2, mats.trioDarkGranite, 0, 3.95, portalFaceZ - 0.85, false);
    // Ground-level marble threshold step
    this.addBox(ctx, seCornerGroup, 5.4, 0.16, 0.9, creamMoldingMat, 0, 0.08, portalFaceZ + 0.25, false);

    // 6-Column Classical White Colonnade + Slatted Teak Pergola crowning the Red Grand Arch (Photo 1!)
    this.addPergolaTrellis(
      ctx,
      seCornerGroup,
      0,
      portalH + 0.05,
      portalFaceZ + 0.1,
      7.2,
      1.55,
      6,
      false,
      crispWhiteArchMat,
      teakPergolaMat,
      filigreeRailMat,
    );

    // Central Cream Shaft rising behind the 6 Stacked Double Cantilevered Balconies (y = 11.0..34.4m)
    this.addBox(ctx, seCornerGroup, 7.8, 23.4, 1.4, limestoneLightMat, 0, 11.0 + 11.7, portalFaceZ - 0.78);
    // 6 Stacked PAIRED Cantilevered Balconies (2 side-by-side balconies per floor, Photo 1!)
    for (let fl = 0; fl < 6; fl++) {
      const slabY = 13.6 + fl * fH;
      const winY = slabY + 1.45;
      // Central slender cream divider pier between left & right balcony pairs
      this.addBox(ctx, seCornerGroup, 0.36, fH - 0.1, 0.32, creamMoldingMat, 0, slabY + fH * 0.5, portalFaceZ - 0.02, false);
      for (const side of [-1, 1]) {
        const bx = side * 1.85;
        this.addClassicalBalcony(
          ctx,
          seCornerGroup,
          bx,
          slabY,
          portalFaceZ - 0.05,
          3.35,
          1.35,
          0,
          creamMoldingMat,
          filigreeRailMat,
          crispWhiteArchMat,
          (fl === 1 && side === -1) || (fl === 4 && side === 1) || (fl === 5 && side === -1),
          mats.treeFoliage,
          roseRusticatedPodiumMat,
        );
        // Sliding balcony glass doors behind each balcony
        this.addFramedWindow(
          ctx,
          seCornerGroup,
          bx,
          winY,
          portalFaceZ - 0.08,
          2.65,
          2.25,
          0,
          (fl + (side > 0 ? 1 : 0)) % 2 === 0 ? squareWinLitMat : squareWinDarkMat,
          creamMoldingMat,
        );
      }
    }

    // Small UAE Flag hanging vertically at the 4th-floor left-center balcony (Photo 1!)
    this.addBox(ctx, seCornerGroup, 0.05, 1.25, 0.05, mats.chromeTrim, -0.35, 24.45, portalFaceZ + 1.32, false);
    this.addBox(ctx, seCornerGroup, 0.06, 0.92, 0.52, mats.uaeFlag, -0.35, 24.3, portalFaceZ + 1.58, false);

    // TRUE 3D EXTRUDED CURVED SEMICIRCULAR PEDIMENT CROWN ("Arch Hood") at top of Central Shaft (Photo 1!)
    const hoodSolid = new THREE.Mesh(crownArchHoodGeo, limestoneLightMat);
    hoodSolid.position.set(0, 32.85, portalFaceZ - 1.05);
    hoodSolid.castShadow = true;
    seCornerGroup.add(hoodSolid);
    const hoodTrim = new THREE.Mesh(crownArchTrimGeo, creamMoldingMat);
    hoodTrim.position.set(0, 32.85, portalFaceZ - 1.0);
    seCornerGroup.add(hoodTrim);
    this.addRosetteMedallion(ctx, seCornerGroup, 0, 35.8, portalFaceZ - 0.16, 0.42, 0, creamMoldingMat);

    // -------------------------------------------------------------------------
    // 4. AMMAN ST (+X = 24.53) STOREFRONTS, CARVED ARCHES & 3RD-FLOOR PERGOLA (PHOTOS 1 & 4!)
    // -------------------------------------------------------------------------
    const ammanX = 24.53;

    // A. Corner rusticated stone pier (Z = +5.6..+9.04) + classic black twin-arm corner streetlamp (Photo 1!)
    this.addBox(ctx, group, 0.55, 0.68, 0.48, creamMoldingMat, ammanX + 0.05, 1.05, 6.65, false);
    this.addBox(ctx, group, 0.06, 0.26, 0.3, mats.rtaSign, ammanX + 0.06, 1.98, 8.65, false);
    // Sleek black twin-arm decorative corner streetlamp standing on Amman St sidewalk in front of LuLu (Photo 1!)
    const lampX = ammanX + 1.85;
    const lampZ = 6.2;
    this.addCylinder(ctx, group, 0.11, 0.18, 1.3, mats.darkSteel, lampX, 0.65, lampZ, 8);
    this.addCylinder(ctx, group, 0.065, 0.1, 7.6, mats.darkSteel, lampX, 4.9, lampZ, 8);
    this.addBox(ctx, group, 0.1, 0.1, 2.4, mats.darkSteel, lampX, 8.45, lampZ, false);
    this.addCylinder(ctx, group, 0.22, 0.12, 0.24, mats.lampEmissive, lampX, 8.28, lampZ - 1.1, 8);
    this.addCylinder(ctx, group, 0.22, 0.12, 0.24, mats.lampEmissive, lampX, 8.28, lampZ + 1.1, 8);

    // B. Projecting 3D Royal-Blue "LuLu Exchange" Canopy Box (Z = +1.4..+5.6, Photo 1!)
    this.addBox(ctx, group, 1.5, 1.88, 4.2, mats.rtaSign, ammanX + 0.72, 4.16, 3.5);
    this.addPlane(ctx, group, 4.16, 1.82, luluSignMat, ammanX + 1.49, 4.16, 3.5, Math.PI / 2);
    this.addPlane(ctx, group, 1.44, 1.82, luluSignMat, ammanX + 0.72, 4.16, 5.62, 0);
    this.addBox(ctx, group, 0.36, 3.24, 0.36, mats.rtaSign, ammanX + 0.18, 1.62, 5.4);
    this.addBox(ctx, group, 0.36, 3.24, 0.36, mats.rtaSign, ammanX + 0.18, 1.62, 1.6);
    this.addPlane(ctx, group, 3.44, 3.05, mats.palmInteriorGlow, ammanX + 0.07, 1.56, 3.5, Math.PI / 2);

    // C. White & Emerald-Green "PHARMACY MED 7* / Ardh Al Naseem" + Vertical Pillar + Blade Sign (Photos 1 & 4!)
    this.addBox(ctx, group, 0.56, 1.78, 5.2, mats.alNoorWhiteCladding, ammanX + 0.26, 4.16, -1.2);
    this.addPlane(ctx, group, 5.15, 1.72, med7FasciaMat, ammanX + 0.56, 4.16, -1.2, Math.PI / 2);
    this.addPlane(ctx, group, 4.4, 3.05, mats.palmInteriorGlow, ammanX + 0.07, 1.56, -1.0, Math.PI / 2);
    // Vertical white pillar with stacked green "P H A R M A C Y" lettering right next to Nawaes (Photo 4!)
    this.addBox(ctx, group, 0.45, 3.3, 0.56, mats.alNoorWhiteCladding, ammanX + 0.24, 1.65, -3.55);
    this.addPlane(ctx, group, 0.52, 3.22, pharmPillarMat, ammanX + 0.48, 1.65, -3.55, Math.PI / 2);
    // Projecting double-sided "7 PHARMACY" blade box sign (Photo 1!)
    this.addBox(ctx, group, 1.35, 1.45, 0.2, mats.alNoorWhiteCladding, ammanX + 0.92, 5.8, 1.2);
    this.addPlane(ctx, group, 1.3, 1.4, med7BladeMat, ammanX + 0.92, 5.8, 1.32, 0);
    this.addPlane(ctx, group, 1.3, 1.4, med7BladeMat, ammanX + 0.92, 5.8, 1.08, Math.PI);

    // D. 1-Story Northern Terrace Wing + 4-Column Teak Pergola + Full 19.7 m NAWAES Storefront (Photo 4!)
    const northAnnexLen = 6.2; // Z = -17.33..-23.53 right up toward Panoor Restaurant
    const northAnnexZ = -17.33 - northAnnexLen * 0.5;
    this.addBox(ctx, group, 11.5, podH + 1.15, northAnnexLen, roseRusticatedPodiumMat, ammanX - 5.75, (podH + 1.15) * 0.5, northAnnexZ);
    this.addBox(ctx, group, 11.9, 0.38, northAnnexLen + 0.3, crispWhiteArchMat, ammanX - 5.75, podH + 1.24, northAnnexZ, false);
    this.addPergolaTrellis(
      ctx,
      group,
      ammanX - 1.85,
      podH + 1.42,
      northAnnexZ,
      2.6,
      northAnnexLen - 0.8,
      4,
      true,
      creamMoldingMat,
      teakPergolaMat,
      filigreeRailMat,
    );

    // Full 19.7 m Matte-Charcoal NAWAES AL MADINA SUPERMARKET (nms) fascia & Almarai storefronts (Z = -23.5..-3.8)
    const nawaesSpanZ = 19.7;
    const nawaesCenterZ = -3.8 - nawaesSpanZ * 0.5; // -13.65
    this.addBox(ctx, group, 0.65, podH - 0.08, nawaesSpanZ, mats.darkSteel, ammanX + 0.28, (podH - 0.08) * 0.5, nawaesCenterZ);
    this.addPlane(ctx, group, nawaesSpanZ, podH - 0.12, nawaesFullFrontMat, ammanX + 0.62, (podH - 0.12) * 0.5, nawaesCenterZ, Math.PI / 2);

    // Paved interlocking red-brick Amman St sidewalk promenade
    this.addBox(ctx, group, 3.0, 0.14, 33.4, mats.brickSidewalk, ammanX + 1.5, 0.07, -7.0, false);

    // E. Carved Floral-Scroll Arched Mezzanine + Carved Rosettes + 2nd-Floor Rectangular Juliette Windows + Dentiled Cornice (Photo 4!)
    const mezzArchZs = [2.6, -1.0, -5.8, -9.5, -13.2];
    mezzArchZs.forEach((az, idx) => {
      this.addPlane(ctx, group, 3.35, 3.65, carvedMezzArchMat, ammanX + 0.07, podH + mezzH * 0.5, az, Math.PI / 2);
      // 3D protruding cream archivolt framing the carved floral scroll
      const mArch = new THREE.Mesh(largePodiumArchFrameGeo, creamMoldingMat);
      mArch.position.set(ammanX + 0.02, podH + 0.15, az);
      mArch.rotation.y = Math.PI / 2;
      group.add(mArch);
      // Carved circular stone spandrel rosette between arches (Photo 4!)
      if (idx < mezzArchZs.length - 1 && Math.abs(mezzArchZs[idx + 1] - az) < 4.5) {
        this.addRosetteMedallion(ctx, group, ammanX + 0.06, podH + mezzH - 0.52, (az + mezzArchZs[idx + 1]) * 0.5, 0.32, Math.PI / 2, creamMoldingMat);
      }
      // Lush green potted balcony plant cascading over arch railing (exact Photo 4 detail!)
      if (az === -5.8) {
        this.addSphere(ctx, group, 0.34, mats.treeFoliage, ammanX + 0.26, podH + 1.35, az - 0.35, 8, 6);
        this.addSphere(ctx, group, 0.26, mats.treeFoliage, ammanX + 0.24, podH + 1.15, az + 0.25, 8, 6);
      }
    });

    // 2nd-Floor Row of Tall Narrow Rectangular Recessed Juliette Windows above Carved Arches (Photo 4!)
    const julietteZs = [-15.2, -13.4, -11.6, -9.8, -8.0, -6.2, -4.4, -2.0, -0.2];
    for (const jz of julietteZs) {
      this.addFramedWindow(ctx, group, ammanX + 0.06, mezzTopY + 2.15, jz, 1.32, 2.55, Math.PI / 2, rectJulietteWinMat, creamMoldingMat);
    }

    // Bold Classical Dentiled Cream-Stone Cornice above the 2nd-Floor Juliette Windows (y = 13.15..13.55m, Photo 4!)
    this.addBox(ctx, group, 0.65, 0.36, 22.8, creamMoldingMat, ammanX + 0.2, mezzTopY + 4.35, -5.2, false);
    for (let dz = -16.2; dz <= 5.4; dz += 0.72) {
      this.addBox(ctx, group, 0.34, 0.2, 0.26, creamMoldingMat, ammanX + 0.12, mezzTopY + 4.08, dz, false);
    }

    // 3rd-Floor Classical Fluted-Column Teak Pergola Terrace above Nawaes (y = 13.55m, Photo 4!)
    this.addPergolaTrellis(
      ctx,
      group,
      ammanX - 0.95,
      mezzTopY + 4.48,
      -11.2,
      2.15,
      9.4,
      5,
      true,
      creamMoldingMat,
      teakPergolaMat,
      filigreeRailMat,
    );

    // F. Amman St (+X) Upper Residential Floors: Balconies, Framed Windows & Top-Floor Arches (Photos 1 & 4!)
    for (let fl = 0; fl < 8; fl++) {
      const ySlab = upperBaseY + fl * fH;
      const yMid = ySlab + fH * 0.56;
      const isTop = fl === 7;

      // Bay 1: SE Corner Amman Tower Shaft (Z = +3.3, +7.0): 7 stacked paired cantilevered balconies + arched top floor (Photo 1 right!)
      for (const wz of [3.4, 7.0]) {
        if (isTop) {
          const topArch = new THREE.Mesh(palladianCenterArchGeo, creamMoldingMat);
          topArch.position.set(24.38, ySlab + 0.3, wz);
          topArch.rotation.y = Math.PI / 2;
          group.add(topArch);
          this.addPlane(ctx, group, 1.3, 2.2, pairedArchWindowMat, 24.44, yMid, wz, Math.PI / 2);
        } else {
          this.addClassicalBalcony(
            ctx,
            group,
            24.4,
            ySlab,
            wz,
            2.95,
            1.28,
            Math.PI / 2,
            creamMoldingMat,
            filigreeRailMat,
            crispWhiteArchMat,
            fl === 2 && wz === 7.0,
            mats.treeFoliage,
            roseRusticatedPodiumMat,
          );
          this.addFramedWindow(
            ctx,
            group,
            24.42,
            yMid,
            wz,
            2.25,
            2.15,
            Math.PI / 2,
            (fl + Math.round(wz)) % 2 === 0 ? squareWinLitMat : squareWinDarkMat,
            creamMoldingMat,
          );
        }
      }

      // Bay 2: Mid-South Light Limestone Recessed Bay (Z = -5.4, -3.5, -1.6, +0.2)
      if (fl >= 1) {
        if (isTop) {
          for (const wz of [-4.5, -0.7]) {
            const mArch = new THREE.Mesh(palladianCenterArchGeo, creamMoldingMat);
            mArch.position.set(23.7, ySlab + 0.25, wz);
            mArch.rotation.y = Math.PI / 2;
            group.add(mArch);
            this.addPlane(ctx, group, 1.3, 2.15, pairedArchWindowMat, 23.76, yMid, wz, Math.PI / 2);
          }
        } else {
          for (const wz of [-5.4, -3.6, -1.8, 0.0]) {
            this.addFramedWindow(
              ctx,
              group,
              23.72,
              yMid,
              wz,
              1.32,
              1.92,
              Math.PI / 2,
              (fl + Math.round(wz)) % 3 !== 0 ? squareWinLitMat : squareWinDarkMat,
              creamMoldingMat,
            );
          }
        }
      }

      // Bay 4: North-East Bay stepping back above the 3rd-floor pergola (Z = -14.2, -9.6, Photo 4 top!)
      if (fl >= 2 && fl < 8) {
        const bay4X = 22.22;
        for (const wz of [-14.2, -9.6]) {
          this.addClassicalBalcony(
            ctx,
            group,
            bay4X,
            ySlab + 0.9,
            wz,
            3.2,
            1.25,
            Math.PI / 2,
            creamMoldingMat,
            filigreeRailMat,
            crispWhiteArchMat,
            fl === 3 && wz === -9.6,
            mats.treeFoliage,
            roseRusticatedPodiumMat,
          );
          this.addFramedWindow(
            ctx,
            group,
            bay4X + 0.02,
            ySlab + 0.9 + 1.45,
            wz,
            2.35,
            2.05,
            Math.PI / 2,
            fl % 2 === 0 ? squareWinLitMat : squareWinDarkMat,
            creamMoldingMat,
          );
        }
      }
    }

    // -------------------------------------------------------------------------
    // 5. LONG 49 m SOUTH (+Z, 32 STREET) ELEVATION: TWIN GARAGES, PAIRED ARCHES & PERGOLAS (PHOTOS 2 & 3!)
    // -------------------------------------------------------------------------
    const southZ = 14.66;

    // A. TWO Realistic 3D Recessed Basement Parking Garage Portals with Boom Barriers & Security Booth (Photos 2 & 3!)
    const garagePortals = [
      { cx: -18.3, w: 5.8, h: 3.85, hasBooth: false }, // West garage portal (Photo 2 left!)
      { cx: -7.5, w: 6.2, h: 3.95, hasBooth: true },   // Center-West garage portal with booth & pipes (Photos 2 & 3!)
    ];
    for (const gp of garagePortals) {
      // Deep shadowed recessed concrete garage throat protruding cleanly in front of the podium polygon (zero occlusion!)
      this.addBox(ctx, group, gp.w - 0.08, gp.h - 0.06, 0.08, mats.trioDarkGranite, gp.cx, gp.h * 0.5, southZ + 0.05, false);
      // Warm tan interior ramp side cheeks & soffit inside the projecting garage frame
      this.addBox(ctx, group, 0.22, gp.h, 0.42, salmonSmoothMat, gp.cx - gp.w * 0.5 + 0.1, gp.h * 0.5, southZ + 0.22, false);
      this.addBox(ctx, group, 0.22, gp.h, 0.42, salmonSmoothMat, gp.cx + gp.w * 0.5 - 0.1, gp.h * 0.5, southZ + 0.22, false);
      // Crisp 3D projecting white molded portal frame (jambs + lintel)
      this.addBox(ctx, group, gp.w + 0.46, 0.28, 0.48, crispWhiteArchMat, gp.cx, gp.h + 0.11, southZ + 0.24, false);
      this.addBox(ctx, group, 0.24, gp.h, 0.46, crispWhiteArchMat, gp.cx - gp.w * 0.5 - 0.09, gp.h * 0.5, southZ + 0.23, false);
      this.addBox(ctx, group, 0.24, gp.h, 0.46, crispWhiteArchMat, gp.cx + gp.w * 0.5 + 0.09, gp.h * 0.5, southZ + 0.23, false);

      // Yellow barrier pedestal cabinets + red/white striped horizontal boom gate arms (Photos 2 & 3!)
      const leftCabX = gp.cx - gp.w * 0.5 + 0.48;
      this.addBox(ctx, group, 0.34, 1.02, 0.34, barrierCabinetYellowMat, leftCabX, 0.51, southZ + 0.54, false);
      this.addBox(ctx, group, 2.55, 0.1, 0.08, barrierArmMat, leftCabX + 1.32, 0.86, southZ + 0.58, false);
      if (!gp.hasBooth) {
        const rightCabX = gp.cx + gp.w * 0.5 - 0.48;
        this.addBox(ctx, group, 0.34, 1.02, 0.34, barrierCabinetYellowMat, rightCabX, 0.51, southZ + 0.54, false);
        this.addBox(ctx, group, 2.25, 0.1, 0.08, barrierArmMat, rightCabX - 1.18, 0.86, southZ + 0.58, false);
      } else {
        // White security guard booth with dark wood door & horizontal overhead silver ceiling pipes (Photos 2 & 3!)
        this.addBox(ctx, group, 1.65, 2.75, 0.26, crispWhiteArchMat, gp.cx - gp.w * 0.5 + 1.05, 1.38, southZ + 0.18, false);
        this.addBox(ctx, group, 0.65, 2.1, 0.08, teakPergolaMat, gp.cx - gp.w * 0.5 + 1.35, 1.05, southZ + 0.32, false);
        this.addBox(ctx, group, 0.52, 0.65, 0.08, squareWinDarkMat, gp.cx - gp.w * 0.5 + 0.62, 1.68, southZ + 0.32, false);
        // Horizontal overhead silver steel utility pipes running across garage ceiling
        const pipe = new THREE.Mesh(ctx.geometries.cylinder(0.065, 0.065, gp.w - 0.5, 8), mats.chromeTrim);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(gp.cx, gp.h - 0.26, southZ + 0.26);
        group.add(pipe);
        const pipe2 = new THREE.Mesh(ctx.geometries.cylinder(0.05, 0.05, gp.w - 0.5, 8), mats.chromeTrim);
        pipe2.rotation.z = Math.PI / 2;
        pipe2.position.set(gp.cx, gp.h - 0.44, southZ + 0.24);
        group.add(pipe2);
      }
      // Yellow cross-hatched "Keep Clear" ground marking directly in front of each garage portal
      this.addPlane(ctx, group, gp.w + 0.6, 3.2, yellowBoxHatchMat, gp.cx, 0.16, southZ + 2.0, 0, -Math.PI / 2);
    }

    // Two architectural brown wall sconces on the rusticated masonry pier between the two garages (Photo 2!)
    for (const sx of [-14.6, -11.4]) {
      this.addBox(ctx, group, 0.16, 0.38, 0.22, teakPergolaMat, sx, 3.72, southZ + 0.12, false);
    }

    // Ground-floor crisp white louvered service doors on the east half of 32 St podium (Photo 1 left!)
    for (const lx of [-1.2, 3.2, 6.4]) {
      this.addBox(ctx, group, 2.4, 3.3, 0.16, mats.louverDoor, lx, 1.65, southZ + 0.08, false);
      this.addBox(ctx, group, 2.65, 0.2, 0.24, crispWhiteArchMat, lx, 3.35, southZ + 0.1, false);
    }

    // 32 Street red-brick sidewalk promenade + authentic "40" speed limit circular road sign (Photo 3!)
    this.addBox(ctx, group, 33.4, 0.14, 3.0, mats.brickSidewalk, -7.8, 0.07, southZ + 1.5, false);
    this.addCylinder(ctx, group, 0.04, 0.04, 2.65, mats.chromeTrim, -9.8, 1.32, southZ + 2.55, 8);
    this.addPlane(ctx, group, 0.72, 0.72, speed40SignMat, -9.8, 2.72, southZ + 2.6, 0);
    this.addPlane(ctx, group, 0.72, 0.72, speed40SignMat, -9.8, 2.72, southZ + 2.5, Math.PI);

    // B. Unbroken Arcade of 7 PAIRS (14 total!) of 3D White-Framed Tall Arched Openings + Rosettes (Photos 2 & 3!)
    for (let pair = 0; pair < 7; pair++) {
      const pairCx = -21.2 + pair * 4.65;
      // 3D Carved White Circular Rosette Medallion centered directly above each arch pair!
      this.addRosetteMedallion(ctx, group, pairCx, 8.38, southZ + 0.05, 0.34, 0, crispWhiteArchMat);
      for (const offset of [-0.88, 0.88]) {
        const ax = pairCx + offset;
        // True 3D extruded white semicircular arch frame
        const aMesh = new THREE.Mesh(narrowArchFrameGeo, crispWhiteArchMat);
        aMesh.position.set(ax, 4.92, southZ - 0.04);
        group.add(aMesh);
        // Projecting white molded windowsill
        this.addBox(ctx, group, 1.62, 0.16, 0.3, crispWhiteArchMat, ax, 4.88, southZ + 0.12, false);
        // Recessed glazed casement window & white Juliette vertical-bar railing
        this.addPlane(ctx, group, 1.12, 2.86, pairedArchWindowMat, ax, 6.4, southZ + 0.04, 0);
      }
    }

    // C. Projecting SE 32-St Corner Wing Podium Base (X = +8.5..+17.38, Z = +17.25, Photo 1 left!)
    const seSouthZ = 17.28;
    this.addBox(ctx, group, 9.2, 0.14, 2.6, mats.brickSidewalk, 13.0, 0.07, seSouthZ + 1.3, false);
    for (const ax of [10.8, 15.0]) {
      const lArch = new THREE.Mesh(largePodiumArchFrameGeo, crispWhiteArchMat);
      lArch.position.set(ax, 4.85, seSouthZ - 0.05);
      group.add(lArch);
      this.addBox(ctx, group, 2.52, 0.18, 0.32, crispWhiteArchMat, ax, 4.8, seSouthZ + 0.12, false);
      this.addPlane(ctx, group, 1.88, 3.25, pairedArchWindowMat, ax, 6.55, seSouthZ + 0.04, 0);
      this.addRosetteMedallion(ctx, group, ax, 8.58, seSouthZ + 0.05, 0.34, 0, crispWhiteArchMat);
      // Crisp white louvered ground-floor service doors below each twin arch
      this.addBox(ctx, group, 2.2, 3.6, 0.18, mats.louverDoor, ax, 1.8, seSouthZ + 0.08, false);
    }

    // D. 3 Tiers of Classical Columned Slatted Teak Pergola Trellises along 32 St Stepped Terraces (Photo 3!)
    this.addPergolaTrellis(ctx, group, -1.8, upperBaseY + 2 * fH + 0.05, 14.3, 8.6, 1.65, 4, false, creamMoldingMat, teakPergolaMat, filigreeRailMat);
    this.addPergolaTrellis(ctx, group, -11.0, upperBaseY + 7 * fH + 0.1, 14.2, 9.6, 1.65, 5, false, creamMoldingMat, teakPergolaMat, filigreeRailMat);
    this.addPergolaTrellis(ctx, group, 3.8, upperBaseY + 5 * fH + 0.1, 14.2, 8.2, 1.65, 4, false, creamMoldingMat, teakPergolaMat, filigreeRailMat);

    // E. Upper 32 Street Residential Facades: Far-West Window Shaft + Palladian Crown, Stepped Balconies & SE Corner Stack!
    for (let fl = 0; fl < 8; fl++) {
      const ySlab = upperBaseY + fl * fH;
      const yMid = ySlab + fH * 0.56;
      const isTop = fl === 7;

      // Bay A: Far-West Cream Limestone Window Tower (X = -22.0, -18.3, Z = +14.36, Photos 2 & 3!)
      if (isTop) {
        // Iconic 3D Palladian / Serlian 3-Part Arched Window Composition at top of Far-West Shaft (Photo 3 top left!)
        const pCx = -20.15;
        const cArch = new THREE.Mesh(palladianCenterArchGeo, crispWhiteArchMat);
        cArch.position.set(pCx, ySlab + 0.35, 14.34);
        group.add(cArch);
        this.addPlane(ctx, group, 1.24, 2.25, pairedArchWindowMat, pCx, ySlab + 1.55, 14.42, 0);
        for (const sx of [-1.45, 1.45]) {
          this.addFramedWindow(ctx, group, pCx + sx, ySlab + 1.25, 14.36, 1.15, 1.75, 0, squareWinLitMat, crispWhiteArchMat);
        }
        // Projecting Palladian balustrade sill
        this.addBox(ctx, group, 4.8, 0.24, 0.85, crispWhiteArchMat, pCx, ySlab + 0.25, 14.72, false);
        this.addPlane(ctx, group, 4.6, 0.72, filigreeRailMat, pCx, ySlab + 0.7, 15.1, 0);
      } else {
        for (const wx of [-22.0, -18.3]) {
          this.addFramedWindow(
            ctx,
            group,
            wx,
            yMid,
            14.36,
            2.15,
            2.05,
            0,
            (fl + Math.round(wx)) % 2 === 0 ? squareWinLitMat : squareWinDarkMat,
            creamMoldingMat,
          );
        }
      }

      // Bay B: Center-West Stacked Cantilevered Balcony Bay (X = -13.5, -8.6, Z = +13.72, Photo 3!)
      if (fl < 7) {
        for (const bx of [-13.5, -8.6]) {
          this.addClassicalBalcony(
            ctx,
            group,
            bx,
            ySlab,
            13.7,
            3.75,
            1.38,
            0,
            creamMoldingMat,
            filigreeRailMat,
            crispWhiteArchMat,
            (fl === 0 && bx === -8.6) || (fl === 2 && bx === -13.5) || (fl === 4 && bx === -8.6),
            mats.treeFoliage,
            roseRusticatedPodiumMat,
          );
          this.addFramedWindow(
            ctx,
            group,
            bx,
            yMid,
            13.72,
            2.55,
            2.15,
            0,
            (fl + Math.round(bx)) % 3 !== 0 ? squareWinLitMat : squareWinDarkMat,
            creamMoldingMat,
          );
        }
      }

      // Bay C: Center-East Stepped Window & Lower Balcony Bay (X = -4.2, -1.6, +1.8, +4.4, +6.8)
      if (fl < 2) {
        for (const bx of [-3.2, 2.4]) {
          this.addClassicalBalcony(
            ctx,
            group,
            bx,
            ySlab,
            13.7,
            3.6,
            1.32,
            0,
            creamMoldingMat,
            filigreeRailMat,
            crispWhiteArchMat,
          );
        }
      }
      for (const wx of [-4.2, -1.8, 1.4, 3.8, 6.2]) {
        this.addFramedWindow(
          ctx,
          group,
          wx,
          yMid,
          13.72,
          1.45,
          1.92,
          0,
          (fl + Math.round(wx)) % 2 === 0 ? squareWinLitMat : squareWinDarkMat,
          creamMoldingMat,
        );
      }

      // Bay D: Projecting SE 32-St Corner Tower (Z = +17.26, X = +10.8, +15.0, Photo 1 left!)
      for (const bx of [10.8, 15.0]) {
        if (isTop) {
          const topArch = new THREE.Mesh(palladianCenterArchGeo, creamMoldingMat);
          topArch.position.set(bx, ySlab + 0.3, 17.24);
          group.add(topArch);
          this.addPlane(ctx, group, 1.3, 2.2, pairedArchWindowMat, bx, yMid, 17.3, 0);
        } else {
          this.addClassicalBalcony(
            ctx,
            group,
            bx,
            ySlab,
            17.24,
            3.25,
            1.34,
            0,
            creamMoldingMat,
            filigreeRailMat,
            crispWhiteArchMat,
            fl === 3 && bx === 10.8,
            mats.treeFoliage,
            roseRusticatedPodiumMat,
          );
          this.addFramedWindow(
            ctx,
            group,
            bx,
            yMid,
            17.26,
            2.35,
            2.15,
            0,
            fl % 2 === 0 ? squareWinLitMat : squareWinDarkMat,
            creamMoldingMat,
          );
        }
      }

      // Rear North (-Z) & West (-X) inner courtyard framed windows
      for (const wx of [-20.0, -14.0, -8.0, -2.0, 4.0]) {
        this.addFramedWindow(
          ctx,
          group,
          wx,
          yMid,
          -3.22,
          1.9,
          1.85,
          Math.PI,
          (fl + Math.round(wx)) % 3 !== 0 ? squareWinLitMat : squareWinDarkMat,
          creamMoldingMat,
        );
      }
      for (const wz of [1.0, 6.0, 11.0]) {
        this.addFramedWindow(
          ctx,
          group,
          -24.32,
          yMid,
          wz,
          1.9,
          1.85,
          -Math.PI / 2,
          fl % 2 === 0 ? squareWinLitMat : squareWinDarkMat,
          creamMoldingMat,
        );
      }
    }

    // Rooftop mechanical penthouses & stairwell bulkheads tucked cleanly behind the classical cornices
    this.addBox(ctx, group, 14.0, 2.4, 8.0, limestoneLightMat, -6.0, upperBaseY + southMidH + 1.2, 5.0, false);
    this.addBox(ctx, group, 8.0, 2.2, 10.0, limestoneLightMat, 14.5, upperBaseY + bay2H + 1.1, -4.0, false);
  }
}
