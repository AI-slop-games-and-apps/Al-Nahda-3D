import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * SAEED TOWER (سعيد تاور) — Corner of 28 Street bordering the open sandy parking lot.
 *
 * Photo-matched to Street View references (00-50-09, 00-50-17, 00-50-23, 00-50-27):
 * - 14-story warm blush-tan mosaic-tiled residential tower over a smooth cool-grey stone ground podium
 * - Signature wide flattened-arch open podium parking portals on the grey stone base with interior columns,
 *   orange corner bollards, and parked cars visible inside
 * - Gold 3D "سعيد تاور / SAEED TOWER" lettering mounted on the arched grey stone entrance lintel
 * - Red/white "TO LET 04-283 8358 / 050 6781756" poster, white louvered utility doors, and "28 Street / شارع 28" RTA sign
 * - Deep recessed inset balconies with green-tinted lower glass & vertical green-grey glass stairwell strip
 * - East (+X) flank overlooking the open sandy lot: stepped cream crown & rhythmic mint-green glass balcony bays (00-50-09!)
 */
export class Street28SaeedTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street28_saeed_tower',
    name: 'Saeed Tower (28 Street Corner)',
    godotSlug: 'street28_saeed_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story blush-tan mosaic tower on 28 Street with smooth cool-grey stone arched podium portals, gold SAEED TOWER / سعيد تاور signage, 28 Street RTA sign, deep inset balconies, and a stepped-crown mint-glass east flank overlooking the open sandy lot.',
    position: { x: 57.2, y: 0, z: 197.43 },
    rotationY: 0.0377,
    bounds: { x: 24.4, y: 46.0, z: 40.4 },
    focusCamera: { x: 64.0, y: 12.0, z: 234.0 },
    focusTarget: { x: 57.2, y: 17.0, z: 200.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 24.0;
    const d = 39.8;
    const h = 45.4;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd; // +Z faces 28 Street
    const podH = 5.0;
    const towerH = h - podH;

    // Building-owned signage: Gold SAEED TOWER / سعيد تاور, TO LET poster, and 28 Street RTA sign
    const saeedSignMat = ctx.signage.getOrCreate('street28_saeed_tower_sign', {
      width: 640,
      height: 180,
      roughness: 0.34,
      metalness: 0.32,
      emissiveColor: 0xfde68a,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#8b8884';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f5c542';
        c.strokeStyle = '#6b4f1d';
        c.lineWidth = 3;
        c.font = '800 50px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('سعيد تاور', cw / 2, 54);
        c.font = '900 56px sans-serif';
        c.fillText('SAEED TOWER', cw / 2, 124);
        c.strokeText('SAEED TOWER', cw / 2, 124);
      },
    });

    const toLetMat = ctx.signage.getOrCreate('street28_saeed_to_let', {
      width: 224,
      height: 256,
      roughness: 0.45,
      metalness: 0.05,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8f5ec';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#991b1b';
        c.lineWidth = 6;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = '#b91c1c';
        c.font = '800 28px sans-serif';
        c.textAlign = 'center';
        c.fillText('TO LET  للايجار', cw / 2, 46);
        c.font = '900 30px monospace';
        c.fillText('04-283 8358', cw / 2, 118);
        c.fillText('050 6781756', cw / 2, 174);
        c.fillStyle = '#1e293b';
        c.font = '700 20px sans-serif';
        c.fillText('DIRECT FROM OWNER', cw / 2, 224);
      },
    });

    const street28SignMat = ctx.signage.getOrCreate('street28_rta_sign', {
      width: 256,
      height: 112,
      roughness: 0.35,
      metalness: 0.12,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#1e293b';
        c.lineWidth = 5;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#0f172a';
        c.font = '900 44px sans-serif';
        c.textAlign = 'left';
        c.fillText('28', 22, 54);
        c.font = '700 24px sans-serif';
        c.fillText('Street', 22, 88);
        c.font = '800 32px serif';
        c.textAlign = 'right';
        c.fillText('شارع 28', cw - 18, 66);
      },
    });

    // 1. Smooth Cool-Grey Stone Ground Podium with Open Arched Parking Portals (photos 00-50-17 & 00-50-23!)
    this.addBox(ctx, group, w + 0.5, podH, d + 0.4, mats.alNoorSlateBand, 0, podH / 2, 0);
    // Darker shadowed podium parking interior behind open arches
    this.addBox(ctx, group, 14.2, 3.55, 4.2, mats.trioDarkGranite, -3.4, 1.78, fz - 1.6, false);
    // Grey stone facade piers creating 2 wide open flattened-arch garage bays + side pedestrian arch
    for (const px of [-hw + 0.5, -6.2, 1.4, 5.2]) {
      this.addBox(ctx, group, 1.25, podH, 1.1, mats.alNoorSlateBand, px, podH / 2, fz - 0.15);
    }
    // Deep grey stone header lintel spanning the portals
    this.addBox(ctx, group, w + 0.6, 1.52, 1.2, mats.alNoorSlateBand, 0, podH - 0.72, fz - 0.12);
    // Flattened arch spandrel wedges inside the two wide parking openings
    for (const ax of [-9.4, -2.4]) {
      this.addBox(ctx, group, 0.9, 0.52, 1.05, mats.alNoorSlateBand, ax - 2.35, 3.25, fz - 0.14);
      this.addBox(ctx, group, 0.9, 0.52, 1.05, mats.alNoorSlateBand, ax + 2.35, 3.25, fz - 0.14);
      // Orange safety bollards guarding the open parking bay piers (photo 00-50-23!)
      this.addBox(ctx, group, 0.28, 1.05, 0.28, mats.coneOrange, ax - 2.2, 0.52, fz + 0.28);
      this.addBox(ctx, group, 0.28, 1.05, 0.28, mats.coneOrange, ax + 2.2, 0.52, fz + 0.28);
    }
    // Gold "سعيد تاور / SAEED TOWER" sign panel on the western arched entrance bay (00-50-23!)
    this.addBox(ctx, group, 5.4, 2.2, 0.55, mats.alNoorSlateBand, -8.8, 1.9, fz + 0.18);
    this.addPlane(ctx, group, 5.2, 1.46, saeedSignMat, -8.8, 4.18, fz + 0.52);
    // Parked car peeking inside the open arched podium garage (00-50-23!)
    const garageCar = ctx.vehicles.createVehicle('sedan_silver');
    garageCar.position.set(-2.4, 0.04, fz - 1.35);
    garageCar.rotation.y = Math.PI;
    group.add(garageCar);

    // East (+X) grey stone podium corner: white louvered utility doors + TO LET poster + 28 Street RTA sign (00-50-17!)
    this.addBox(ctx, group, 4.4, 2.55, 0.22, mats.louverDoor, 8.8, 1.48, fz + 0.34, false);
    this.addPlane(ctx, group, 1.35, 1.55, toLetMat, 5.2, 2.65, fz + 0.44);
    // 28 Street RTA signpost at the SE corner (+X, +Z)
    this.addCylinder(ctx, group, 0.04, 0.04, 2.85, mats.chromeTrim, hw + 1.15, 1.42, fz + 1.1, 8, false);
    this.addPlane(ctx, group, 0.96, 0.42, street28SignMat, hw + 1.15, 2.55, fz + 1.16);
    this.addPlane(ctx, group, 0.96, 0.42, street28SignMat, hw + 1.15, 2.55, fz + 1.04, Math.PI);

    // West (-X) grey stone arched gateway wall toward Bait Aseel (00-50-27!)
    this.addBox(ctx, group, 3.8, 3.85, 0.72, mats.alNoorSlateBand, -hw - 1.8, 1.92, fz - 0.1);
    this.addBox(ctx, group, 2.3, 2.7, 0.8, mats.trioDarkGranite, -hw - 1.8, 1.35, fz - 0.1, false);
    this.addBox(ctx, group, 2.1, 0.1, 0.1, mats.barrierRed, -hw - 1.8, 0.96, fz + 0.4, false);

    // 2. Main 13-Story Warm Blush-Tan Mosaic Tower Core
    this.addBox(ctx, group, w, towerH, d, mats.apricotPeachStucco, 0, podH + towerH / 2, 0);
    // Crisp cream stucco cladding wrapping the East (+X) sandy-lot flank (matches 00-50-09!)
    this.addBox(ctx, group, 0.45, towerH, d + 0.12, mats.damasIvoryStucco, hw - 0.1, podH + towerH / 2, 0);

    // Narrow full-height vertical green-grey glass stairwell strip on +Z street face (photo 00-50-17!)
    this.addBox(ctx, group, 1.95, towerH - 0.6, 0.32, mats.damasWindowGreen, 0.4, podH + towerH / 2, fz + 0.08, false);

    // 3. 13 Upper Residential Floors
    const floors = 13;
    const floorStep = 3.0;
    for (let f = 0; f < floors; f++) {
      const y = podH + 1.95 + f * floorStep;

      // Horizontal transom across stairwell strip
      this.addBox(ctx, group, 2.05, 0.12, 0.36, mats.alNoorSlateBand, 0.4, y - 0.9, fz + 0.1, false);

      // Front (+Z) Deep Inset Balconies (left wide bay + right narrow bay, exact photo 00-50-17 & 00-50-23!)
      for (const [bx, bw] of [
        [-6.4, 7.6],
        [4.8, 3.8],
      ]) {
        this.addBox(ctx, group, bw, 2.35, 0.16, mats.trioDarkGranite, bx, y + 0.02, fz + 0.04, false);
        this.addBox(ctx, group, bw - 0.45, 1.92, 0.12, mats.damasWindowGreen, bx, y + 0.1, fz + 0.14, false);
        this.addBox(ctx, group, bw, 0.32, 0.85, mats.apricotPeachStucco, bx, y - 1.08, fz + 0.42);
        this.addBox(ctx, group, bw - 0.12, 0.78, 0.1, mats.emeraldBalconyGlass, bx, y - 0.54, fz + 0.78, false);
        this.addBox(ctx, group, bw, 0.07, 0.14, mats.alNoorWhiteCladding, bx, y - 0.12, fz + 0.78, false);
      }
      // Corner windows on east edge of +Z face
      this.addBox(ctx, group, 2.2, 1.55, 0.22, mats.damasWindowGreen, 9.4, y + 0.12, fz + 0.04, false);

      // East (+X) Flank Overlooking Open Sandy Parking Lot (photo 00-50-09!):
      // Rhythmic mint-green glass balcony bays & warm cream pilasters along full 39.8m depth!
      for (const bz of [-15.2, -9.2, -3.2, 2.8, 8.8, 14.8]) {
        this.addBox(ctx, group, 0.16, 2.1, 3.6, mats.trioDarkGranite, hw + 0.08, y + 0.05, bz, false);
        this.addBox(ctx, group, 0.12, 1.72, 3.2, mats.damasWindowGreen, hw + 0.2, y + 0.12, bz, false);
        this.addBox(ctx, group, 0.82, 0.3, 3.8, mats.damasIvoryStucco, hw + 0.32, y - 1.05, bz);
        this.addBox(ctx, group, 0.1, 0.84, 3.7, mats.emeraldBalconyGlass, hw + 0.68, y - 0.48, bz, false);
      }

      // West (-X) flank facing alley toward Bait Aseel
      for (const bz of [-14.5, -8.5, -2.5, 3.5, 9.5, 15.0]) {
        this.addBox(ctx, group, 0.22, 1.52, 2.3, mats.damasWindowGreen, -hw - 0.04, y + 0.12, bz, false);
      }

      // North (-Z) rear windows facing Al Dona
      for (const wx of [-8.0, -3.0, 2.0, 7.0]) {
        this.addBox(ctx, group, 2.4, 1.52, 0.22, mats.damasWindowGreen, wx, y + 0.12, -hd - 0.04, false);
      }
    }

    // 4. Stepped Roofline Parapet (matches stepped cream crown silhouette in 00-50-09!)
    this.addBox(ctx, group, w + 0.3, 1.35, d + 0.3, mats.damasIvoryStucco, 0, h + 0.55, 0);
    this.addBox(ctx, group, w * 0.72, 2.2, d * 0.78, mats.damasIvoryStucco, 0, h + 1.85, 1.2);
    this.addBox(ctx, group, w * 0.46, 2.4, d * 0.48, mats.damasIvoryStucco, 0, h + 3.6, 2.4);

    // 5. Parked silver & white sedans out front along 28 St (00-50-17 & 00-50-23)
    const silverSedan = ctx.vehicles.createVehicle('sedan_silver');
    silverSedan.position.set(5.4, 0.04, fz + 2.2);
    silverSedan.rotation.y = Math.PI / 2;
    group.add(silverSedan);

    const whiteSedan = ctx.vehicles.createVehicle('sedan_white');
    whiteSedan.position.set(-7.6, 0.04, fz + 2.2);
    whiteSedan.rotation.y = Math.PI / 2;
    group.add(whiteSedan);
  }
}
