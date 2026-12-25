import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

export interface Street28CreamSteppedConfig {
  readonly id: string;
  readonly plaqueNumber: '9' | '7' | '5';
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly width?: number;
  readonly depth?: number;
}

/**
 * Butter-Cream Stepped-Lobby Residence Triplet (#9, #7, #5) — West end of 28 Street between
 * Razn House and Al Manara Residence (19A St corner).
 *
 * Photo-matched to Street View references (00-51-10, 00-51-13, 00-51-16, 00-51-24, 00-51-32, 00-51-37):
 * - 12-story slender warm butter-cream smooth-stucco residential tower with crisp white ground-level trim
 * - Signature narrow central vertical recessed notched balcony slot with pale-green glass rails
 *   flanked by green-tinted rectangular windows on +Z
 * - Deep recessed raised lobby vestibule reached by 8 wide granite steps with stainless handrails,
 *   blue address plaque (#9 / #7 / #5), glazed doors, and 4-panel white louvered utility doors on left
 * - East (+X) flank driveway ramp with a horizontal row of 5 wall-mounted AC condensers,
 *   striped boom barrier on twin pedestals, and cream ramp perimeter wall
 * - Dense rhythmic grid of green-tinted windows + vertical service riser along the long +X/-X flanks
 */
export class Street28CreamSteppedTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta;
  private readonly plaqueNumber: '9' | '7' | '5';
  private readonly towerW: number;
  private readonly towerD: number;

  constructor(cfg: Street28CreamSteppedConfig) {
    super();
    this.plaqueNumber = cfg.plaqueNumber;
    this.towerW = cfg.width ?? 14.8;
    this.towerD = cfg.depth ?? 36.6;
    this.meta = {
      id: cfg.id,
      name: cfg.name,
      godotSlug: cfg.id,
      street: 'street2',
      category: 'building',
      summary: `12-story butter-cream stucco residential tower (#${cfg.plaqueNumber}) on 28 Street with raised granite-stepped lobby vestibule, central recessed balcony slot, 4-panel white louvered doors, and east driveway ramp with 5 wall-mounted AC condensers and boom barrier.`,
      position: { x: cfg.x, y: 0, z: cfg.z },
      rotationY: 0.0377,
      bounds: { x: this.towerW, y: 41.0, z: this.towerD },
      focusCamera: { x: cfg.x + 2.0, y: 11.0, z: cfg.z + 34.0 },
      focusTarget: { x: cfg.x, y: 15.0, z: cfg.z + 2.0 },
    };
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = this.towerW - 0.3;
    const d = this.towerD - 0.4;
    const h = 40.4;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd; // +Z faces 28 Street
    const podH = 4.6;
    const towerH = h - podH;

    // Building-owned blue address plaque (#9, #7, #5)
    const plaqueNum = this.plaqueNumber;
    const plaqueMat = ctx.signage.getOrCreate(`street28_cream_plaque_${plaqueNum}`, {
      width: 96,
      height: 96,
      roughness: 0.32,
      metalness: 0.15,
      draw: (c) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, 96, 96);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 6;
        c.strokeRect(5, 5, 86, 86);
        c.fillStyle = '#ffffff';
        c.font = '900 56px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(plaqueNum, 48, 52);
      },
    });

    // 1. Ground Floor: Deep Recessed Raised Lobby Vestibule + 8 Granite Steps + 4-Panel White Louvered Doors (00-51-16!)
    this.addBox(ctx, group, w, podH, d, mats.butterYellowStucco, 0, podH / 2, 0);
    // Crisp white upper soffit overhang beam wrapping front entrance
    this.addBox(ctx, group, w + 0.4, 0.42, 1.35, mats.alNoorWhiteCladding, 0, podH - 0.1, fz + 0.2);

    // Deep recessed raised vestibule on east/center half of +Z
    this.addBox(ctx, group, 6.2, 3.85, 3.2, mats.trioDarkGranite, 2.3, 2.05, fz - 1.15, false);
    // Raised glazed lobby doors set back at the top of the 8 granite steps
    this.addBox(ctx, group, 4.6, 2.65, 0.22, mats.carGlass, 2.3, 2.55, fz - 2.35, false);
    for (const gx of [0.2, 1.6, 3.0, 4.4]) {
      this.addBox(ctx, group, 0.1, 2.7, 0.26, mats.alNoorWhiteCladding, gx, 2.55, fz - 2.32, false);
    }
    this.addBox(ctx, group, 4.4, 0.12, 1.8, mats.palmInteriorGlow, 2.3, 3.88, fz - 1.4, false);

    // 8 wide grey-pink granite steps climbing into the raised vestibule + stainless handrails (00-51-16!)
    for (let s = 0; s < 8; s++) {
      const stepD = 0.28 + s * 0.22;
      this.addBox(
        ctx,
        group,
        5.8,
        0.15,
        stepD,
        mats.alNoorSlateBand,
        2.3,
        0.08 + (7 - s) * 0.15,
        fz - 1.35 + s * 0.11,
        false,
      );
    }
    for (const rx of [5.05, -0.45]) {
      this.addBox(ctx, group, 0.08, 1.25, 2.1, mats.chromeTrim, rx, 1.18, fz - 0.35, false);
    }
    // Crisp white slender corner portal frame + blue address plaque on east pier
    this.addBox(ctx, group, 0.28, 4.2, 0.28, mats.alNoorWhiteCladding, 5.8, 2.1, fz + 0.15);
    this.addPlane(ctx, group, 0.38, 0.38, plaqueMat, 5.8, 2.25, fz + 0.32);

    // 4-panel crisp white louvered utility doors on west (-X) half of ground floor (00-51-16 left!)
    this.addBox(ctx, group, 4.4, 3.15, 0.24, mats.louverDoor, -4.2, 1.62, fz + 0.08, false);
    this.addBox(ctx, group, 4.7, 0.28, 0.35, mats.alNoorWhiteCladding, -4.2, 3.28, fz + 0.1, false);

    // East (+X) Driveway Ramp + Horizontal Row of 5 Wall-Mounted AC Condensers + Striped Boom Barrier (00-51-13 & 00-51-24!)
    for (let ac = 0; ac < 5; ac++) {
      const az = fz - 4.2 - ac * 1.35;
      this.addBox(ctx, group, 0.56, 0.78, 0.96, mats.acCondenserUnit, hw + 0.28, 2.48, az);
      this.addBox(ctx, group, 0.62, 0.08, 0.08, mats.darkSteel, hw + 0.28, 2.06, az - 0.32, false);
      this.addBox(ctx, group, 0.62, 0.08, 0.08, mats.darkSteel, hw + 0.28, 2.06, az + 0.32, false);
    }
    // Twin grey boom-barrier pedestals + striped white/red barrier arm across east ramp
    this.addBox(ctx, group, 0.42, 1.08, 0.42, mats.alNoorSlateBand, hw + 2.4, 0.54, fz - 1.2);
    this.addBox(ctx, group, 0.42, 1.08, 0.42, mats.alNoorSlateBand, hw + 3.1, 0.54, fz - 1.2);
    this.addBox(ctx, group, 3.8, 0.11, 0.11, mats.barrierWhite, hw + 2.5, 0.96, fz - 1.2, false);
    this.addBox(ctx, group, 1.5, 0.12, 0.12, mats.barrierRed, hw + 2.1, 0.96, fz - 1.2, false);
    // Low cream perimeter ramp wall bordering the alley
    this.addBox(ctx, group, 0.42, 2.25, 7.6, mats.butterYellowStucco, hw + 4.8, 1.12, fz - 4.0);

    // 2. Main 11-Story Warm Butter-Cream Smooth-Stucco Tower Body
    this.addBox(ctx, group, w, towerH, d, mats.butterYellowStucco, 0, podH + towerH / 2, 0);
    // Subtle vertical service riser pilaster along the east flank (00-51-13!)
    this.addBox(ctx, group, 0.55, towerH, 1.65, mats.butterYellowStucco, hw + 0.22, podH + towerH / 2, -5.2);

    // 3. 11 Upper Residential Floors
    const floors = 11;
    const floorStep = 3.02;
    for (let f = 0; f < floors; f++) {
      const y = podH + 1.9 + f * floorStep;

      // Signature Central Vertical Recessed Notched Balcony Slot on +Z (00-51-13, 00-51-16, 00-51-24!)
      this.addBox(ctx, group, 3.8, 2.38, 0.16, mats.trioDarkGranite, -0.4, y + 0.04, fz + 0.04, false);
      this.addBox(ctx, group, 3.2, 1.95, 0.12, mats.damasWindowGreen, -0.4, y + 0.1, fz + 0.14, false);
      // Curved/notched white slab projection + green-tinted balcony glass rail
      this.addBox(ctx, group, 4.1, 0.34, 0.72, mats.alNoorWhiteCladding, -0.4, y - 1.08, fz + 0.38);
      this.addBox(ctx, group, 3.8, 0.84, 0.1, mats.emeraldBalconyGlass, -0.4, y - 0.48, fz + 0.68, false);
      this.addBox(ctx, group, 4.0, 0.06, 0.12, mats.alNoorWhiteCladding, -0.4, y - 0.04, fz + 0.68, false);

      // Flanking Green-Tinted Rectangular Windows on +Z (left & right of central balcony slot)
      for (const wx of [-4.8, 4.4]) {
        this.addBox(ctx, group, 2.35, 1.56, 0.2, mats.damasWindowGreen, wx, y + 0.12, fz + 0.04, false);
        this.addBox(ctx, group, 2.48, 0.1, 0.24, mats.alNoorWhiteCladding, wx, y - 0.68, fz + 0.06, false);
      }

      // East (+X) & West (-X) long 36m flank dense grid of green-tinted apartment windows (photo 00-51-13 & 00-51-24!)
      for (const wz of [-14.2, -10.2, -6.2, -2.2, 1.8, 5.8, 9.8, 13.8]) {
        this.addBox(ctx, group, 0.2, 1.44, 1.95, mats.damasWindowGreen, hw + 0.04, y + 0.12, wz, false);
        this.addBox(ctx, group, 0.2, 1.44, 1.95, mats.damasWindowGreen, -hw - 0.04, y + 0.12, wz, false);
      }

      // North (-Z) rear windows
      for (const wx of [-4.4, 0.0, 4.4]) {
        this.addBox(ctx, group, 2.2, 1.46, 0.2, mats.damasWindowGreen, wx, y + 0.12, -hd - 0.04, false);
      }
    }

    // 4. Crisp Rooftop Parapet & Service Penthouse
    this.addBox(ctx, group, w + 0.4, 1.15, d + 0.4, mats.butterYellowStucco, 0, h + 0.5, 0);
    this.addBox(ctx, group, w + 0.55, 0.28, d + 0.55, mats.alNoorWhiteCladding, 0, h + 1.14, 0);
    this.addBox(ctx, group, w - 0.8, 0.18, d - 0.8, mats.rooftopConcrete, 0, h + 0.1, 0, false);
    this.addBox(ctx, group, 6.6, 2.5, 10.6, mats.butterYellowStucco, -0.4, h + 1.5, -1.0);
  }
}
