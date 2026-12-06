import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { street24LocalToWorld } from '../../street24/centerline';

const DAR_AL_SAHIL_POS = street24LocalToWorld(76.1, -25.5);

/**
 * Dar Al Sahil Building — Street 2 North-East Corner (east of the Open Space beside Al Noor Building 2).
 * Modeled directly from reference photography (IMG_155658 & IMG_155703):
 * - Wrap-around 1-story golden-ochre ACP perimeter podium with West white multi-panel louver doors,
 *   rooftop shrub planters, South dark garage bays, UAE entrance flags, and champagne-gold DAR AL SAHIL fascia
 * - Two-tone lower 7 stories: warm golden-khaki ACP grid with 6x7 deep-set square emerald windows & twin full-height
 *   projecting vertical piers on the left, paired with a crisp cool silver-grey solid ACP wing on the front-right
 *   and a 7-story stepped-out golden-ochre East balcony stack
 * - Upper 3 stories: 3 continuous horizontal mullioned emerald-teal curtain-wall ribbon-glass bands
 */
export class DarAlSahilTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'dar_al_sahil_tower',
    name: 'Dar Al Sahil Building (Golden-Ochre)',
    godotSlug: 'dar_al_sahil_tower',
    street: 'street2',
    category: 'building',
    summary:
      '10-story warm golden-ochre and silver-grey ACP building East of Al Noor Building 2 with wrap-around podium, white louvered west courtyard doors, UAE entrance flags, deep-set square windows, 7-story East balcony wing, and 3 upper emerald-teal ribbon glass bands.',
    position: { x: DAR_AL_SAHIL_POS.x, y: 0, z: DAR_AL_SAHIL_POS.z },
    rotationY: -0.26,
    bounds: { x: 30, y: 36, z: 22 },
    focusCamera: { x: 96, y: 12, z: -22 },
    focusTarget: { x: DAR_AL_SAHIL_POS.x, y: 14, z: DAR_AL_SAHIL_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned "DAR AL SAHIL / دار الساحل" bilingual podium signage
    const darAlSahilSignMat = ctx.signage.getOrCreate('dar_al_sahil_sign', {
      width: 512,
      height: 192,
      roughness: 0.35,
      metalness: 0.25,
      draw: (c) => {
        c.fillStyle = '#e1d4b5';
        c.fillRect(0, 0, 512, 192);
        c.strokeStyle = '#a8997c';
        c.lineWidth = 3;
        c.strokeRect(4, 4, 504, 184);
        c.fillStyle = '#a85b62';
        c.font = '700 44px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('DAR', 36, 62);
        c.fillText('AL SAHIL', 36, 126);
        c.font = '700 50px serif';
        c.textAlign = 'right';
        c.fillText('دار الساحل', 476, 98);
      },
    });

    const w = 27.0;
    const d = 19.6;
    const podiumH = 4.2;
    const towerH = 31.2;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd;

    // 1. Extended Wrap-Around Golden-Ochre Perimeter Podium (South +Z & West -X open space faces)
    const podW = w + 5.6;
    const podD = d + 4.2;
    const podX = -1.6;
    const podZ = 1.3;
    const podSouthZ = podZ + podD / 2;
    const podWestX = podX - podW / 2;

    this.addBox(ctx, group, podW, podiumH, podD, mats.darAlSahilOchreStucco, podX, podiumH / 2, podZ);
    this.addBox(ctx, group, podW + 0.35, 0.28, podD + 0.35, mats.fillerLimestone, podX, podiumH + 0.12, podZ);
    this.addBox(ctx, group, podW - 0.5, 0.14, podD - 0.5, mats.rooftopConcrete, podX, podiumH + 0.27, podZ, false);

    // West (-X) podium elevation facing Al Noor 2 open space (IMG_155703: twin wide white multi-panel louver banks + dark upper vent band)
    for (const lz of [-3.8, 3.6]) {
      this.addBox(ctx, group, 0.24, 2.35, 5.4, mats.louverDoor, podWestX - 0.08, 1.35, lz, false);
    }
    this.addBox(ctx, group, 0.2, 0.48, podD - 3.6, mats.trioDarkGranite, podWestX - 0.06, podiumH - 0.72, podZ, false);
    this.addBox(ctx, group, 0.85, 0.48, podD - 4.0, mats.treeFoliage, podWestX + 0.65, podiumH + 0.48, podZ, false);

    // South (+Z Street 24) podium garage portals, DAR AL SAHIL entrance & twin angled UAE flags (IMG_155658)
    for (const gx of [-11.2, -5.2, 0.8]) {
      this.addBox(ctx, group, 4.2, 2.55, 0.45, mats.trioDarkGranite, gx, 1.45, podSouthZ - 0.12, false);
    }
    this.addBox(ctx, group, 8.6, podiumH - 0.1, 0.5, mats.darAlSahilPanel, 7.6, podiumH / 2, podSouthZ + 0.08);
    this.addBox(ctx, group, 5.6, 1.08, 0.75, mats.darAlSahilPanel, 7.6, podiumH - 0.72, podSouthZ + 0.32);
    this.addPlane(ctx, group, 5.0, 0.92, darAlSahilSignMat, 7.6, podiumH - 0.72, podSouthZ + 0.73);
    this.addBox(ctx, group, 3.6, 2.65, 0.24, mats.damasWindowGreen, 7.6, 1.45, podSouthZ + 0.22, false);

    // Angled UAE flags mounted at the SE podium gate (IMG_155658 & IMG_155703)
    for (const fx of [2.4, 3.2]) {
      const pole = this.addCylinder(ctx, group, 0.035, 0.04, 2.4, mats.chromeTrim, fx, podiumH + 0.85, podSouthZ - 0.1, 8, false);
      pole.rotation.x = 0.42;
      const flag = this.addPlane(ctx, group, 0.95, 0.52, mats.uaeFlag, fx + 0.46, podiumH + 1.55, podSouthZ + 0.32);
      flag.rotation.y = 0.15;
    }
    this.addBox(ctx, group, podW - 6.0, 0.44, 0.78, mats.treeFoliage, -3.2, podiumH + 0.46, podSouthZ - 0.65, false);

    // 2. Main 10-Story Golden-Ochre ACP Tower Body
    this.addBox(ctx, group, w, towerH, d, mats.darAlSahilOchreStucco, 0, podiumH + towerH / 2, 0);

    // Distinctive 7-Story Cool Silver-Grey Solid ACP Wing on South-East Front Face (IMG_155658 & IMG_155703)
    const lowerWingH = 20.6;
    this.addBox(
      ctx,
      group,
      7.2,
      lowerWingH,
      6.4,
      mats.silverCompositeGrid,
      6.5,
      podiumH + lowerWingH / 2,
      fz - 2.95,
    );

    // Two Full-Height Projecting Golden-Ochre Vertical Piers (breaking the 3 upper ribbon bands cleanly)
    const pierXs = [-11.3, 1.5];
    for (const px of pierXs) {
      this.addBox(ctx, group, 2.75, towerH + 0.6, 0.62, mats.darAlSahilOchreStucco, px, podiumH + towerH / 2 + 0.2, fz + 0.22);
      this.addBox(ctx, group, 2.95, 0.42, 0.78, mats.fillerLimestone, px, podiumH + towerH + 0.52, fz + 0.26, false);
      // Paired small vertical windows inside each projecting golden-ochre pier (IMG_155658)
      for (let f = 0; f < 10; f++) {
        const py = podiumH + 1.75 + f * 3.04;
        for (const ox of [-0.58, 0.58]) {
          this.addBox(ctx, group, 0.64, 1.18, 0.18, mats.damasWindowGreen, px + ox, py, fz + 0.5, false);
        }
      }
    }

    // 3. Lower 7 Stories (Floors 1–7): Deep-Set Square Windows + 7-Story East Stepped Balcony Wing
    const mainWinXs = [-8.5, -6.2, -3.9, -1.6];
    for (let row = 0; row < 7; row++) {
      const wy = podiumH + 1.75 + row * 2.92;
      for (const wx of mainWinXs) {
        this.addBox(ctx, group, 1.42, 1.38, 0.22, mats.damasWindowGreen, wx, wy, fz + 0.08, false);
        this.addBox(ctx, group, 1.56, 0.14, 0.3, mats.fillerLimestone, wx, wy - 0.74, fz + 0.14, false);
      }
      // North (-Z) face square windows
      for (const nx of [-10.2, -6.6, -3.0, 0.6, 4.2, 7.8]) {
        this.addBox(ctx, group, 1.48, 1.38, 0.22, mats.damasWindowGreen, nx, wy, -fz - 0.08, false);
      }
      // West (-X) open-lot face 3-column square window grid (IMG_155703)
      for (const wz of [-5.8, -1.8, 2.2, 6.0]) {
        this.addBox(ctx, group, 0.22, 1.38, 1.45, mats.damasWindowGreen, -hw - 0.08, wy, wz, false);
      }

      // East (+X / SE corner, x = 11.7) 7-story golden-ochre balcony wing (IMG_155658)
      const balcX = hw - 1.75;
      this.addBox(ctx, group, 3.3, 2.25, 0.34, mats.trioDarkGranite, balcX, wy + 0.08, fz - 0.06, false);
      this.addBox(ctx, group, 2.7, 1.9, 0.16, mats.damasWindowGreen, balcX, wy + 0.05, fz + 0.02, false);
      this.addBox(ctx, group, 3.5, 0.24, 1.18, mats.darAlSahilOchreStucco, balcX, wy - 0.98, fz + 0.45, false);
      this.addBox(ctx, group, 3.4, 0.86, 0.12, mats.darkIronLattice, balcX, wy - 0.44, fz + 0.98, false);
      // East (+X) side flank paired windows
      for (const ez of [-6.0, -2.2, 1.6, 5.4]) {
        this.addBox(ctx, group, 0.22, 1.38, 1.52, mats.damasWindowGreen, hw + 0.08, wy, ez, false);
      }
    }
    // Top terrace cap over the 7-story silver-grey & East balcony wing
    this.addBox(ctx, group, 10.8, 0.34, 7.0, mats.fillerLimestone, 8.3, podiumH + lowerWingH + 0.15, fz - 2.7, false);

    // 4. Upper 3 Stories (Floors 8–10): 3 Continuous Horizontal Mullioned Emerald-Teal Ribbon-Glass Bands (IMG_155658)
    for (let r = 0; r < 3; r++) {
      const ry = podiumH + 22.3 + r * 3.08;
      this.addBox(ctx, group, w - 0.4, 1.68, 0.28, mats.emeraldRibbonGlass, 0, ry, fz + 0.1, false);
      this.addBox(ctx, group, w - 0.4, 1.68, 0.28, mats.emeraldRibbonGlass, 0, ry, -fz - 0.1, false);
      this.addBox(ctx, group, 0.28, 1.68, d - 0.4, mats.emeraldRibbonGlass, -hw - 0.1, ry, 0, false);
      this.addBox(ctx, group, 0.28, 1.68, d - 0.4, mats.emeraldRibbonGlass, hw + 0.1, ry, 0, false);
      this.addBox(ctx, group, w + 0.38, 0.32, d + 0.38, mats.darAlSahilOchreStucco, 0, ry - 1.05, 0, false);
    }

    // 5. Stepped Rooftop Cornice, Waterproofed Concrete Deck, Grey Mechanical Penthouse & Amman St Oculus
    const roofY = podiumH + towerH;
    this.addBox(ctx, group, w + 0.85, 1.15, d + 0.85, mats.darAlSahilOchreStucco, 0, roofY + 0.55, 0);
    this.addBox(ctx, group, w + 1.05, 0.26, d + 1.05, mats.fillerLimestone, 0, roofY + 1.18, 0);
    this.addBox(ctx, group, w - 0.4, 0.14, d - 0.4, mats.rooftopConcrete, 0, roofY + 1.32, 0, false);
    this.addBox(ctx, group, w - 8.4, 2.7, d - 6.8, mats.silverCompositeGrid, -0.8, roofY + 2.55, -0.8);
    for (const acX of [-9.5, -7.8, 7.6, 9.4]) {
      this.addBox(ctx, group, 0.92, 0.7, 0.42, mats.acCondenserUnit, acX, roofY + 1.72, 3.6, false);
    }

    const oculusCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.6, 5.6, 1.05, 20, 1, false, Math.PI / 2, Math.PI),
    );
    const oculusCrown = new THREE.Mesh(oculusCrownGeo, mats.darAlSahilOchreStucco);
    oculusCrown.rotation.x = Math.PI / 2;
    oculusCrown.scale.set(1.0, 1.0, 0.55);
    oculusCrown.position.set(0.5, roofY + 0.9, -hd - 0.1);
    group.add(oculusCrown);
    this.addCylinder(ctx, group, 1.2, 1.2, 1.15, mats.alNoorCobaltGlass, 0.5, roofY + 2.25, -hd - 0.1, 16);

    // North (-Z) Amman St projecting balconies
    for (let row = 0; row < 7; row++) {
      const wy = podiumH + 1.75 + row * 2.92;
      for (const bx of [-8.8, -0.4, 7.6]) {
        this.addBox(ctx, group, 4.4, 0.24, 1.15, mats.fillerLimestone, bx, wy - 0.98, -hd - 0.52, false);
        this.addBox(ctx, group, 4.3, 0.86, 0.12, mats.darkIronLattice, bx, wy - 0.44, -hd - 1.04, false);
      }
    }

    // 6. North (-Z) Amman St Ground-Floor Retail Strip: Aster Pharmacy -> Oxford Stationery -> Savemore Supermarket
    const asterSignMat = ctx.signage.getOrCreate('dar_aster_pharmacy_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xd8fff7,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0f766e';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#14b8a6';
        c.fillRect(0, ch - 14, cw, 14);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Aster PHARMACY', cw / 2, 54);
        c.font = '700 28px serif';
        c.fillText('صيدلية أستر', cw / 2, 98);
      },
    });
    const oxfordSignMat = ctx.signage.getOrCreate('dar_oxford_stationery_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xffe4e6,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, 22);
        c.fillRect(0, ch - 16, cw, 16);
        c.fillStyle = '#b91c1c';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('OXFORD STATIONERY', cw / 2, 66);
      },
    });
    const savemoreSignMat = ctx.signage.getOrCreate('dar_savemore_supermarket_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xf0fff4,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.84,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#16a34a';
        c.fillRect(0, ch - 18, cw, 18);
        c.fillStyle = '#dc2626';
        c.font = '900 48px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SAVEMORE', cw / 2, 48);
        c.fillStyle = '#15803d';
        c.font = '800 26px sans-serif';
        c.fillText('SUPERMARKET  سيفمور', cw / 2, 92);
      },
    });

    const northPodZ = -hd - 0.82;
    this.addPlane(ctx, group, 7.6, 1.35, asterSignMat, 8.6, 3.55, northPodZ - 0.06, Math.PI);
    this.addBox(ctx, group, 7.2, 2.55, 0.22, mats.palmInteriorGlow, 8.6, 1.45, northPodZ + 0.04, false);

    this.addPlane(ctx, group, 7.6, 1.35, oxfordSignMat, 0.2, 3.55, northPodZ - 0.06, Math.PI);
    this.addBox(ctx, group, 7.2, 2.55, 0.22, mats.palmInteriorGlow, 0.2, 1.45, northPodZ + 0.04, false);

    this.addPlane(ctx, group, 9.6, 1.45, savemoreSignMat, -9.4, 3.55, northPodZ - 0.06, Math.PI);
    this.addBox(ctx, group, 9.0, 2.55, 0.22, mats.palmInteriorGlow, -9.4, 1.45, northPodZ + 0.04, false);
  }
}
