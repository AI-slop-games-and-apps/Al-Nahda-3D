import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Family Building Tower — East side of 26 St East (south of Salma Tower, across from Al Zahed / Block B).
 * 12-story warm sand-beige tower with bright blue-glass cantilevered balconies, crisp white south end wall,
 * dark veined-marble lobby, FAMILY BUILDING (1 BHK, 2 BHK) corner signboard, and open ground parking with orange barrier.
 */
export class EastFamilyTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'east_family_tower',
    name: 'Family Building Tower (26 St East)',
    godotSlug: 'east_family_tower',
    street: 'street2',
    category: 'building',
    summary:
      '12-story warm sand-beige Family Building tower on the east side of 26 St East with bright blue-glass balconies, crisp white south gable wall, marble lobby, and orange automatic parking barrier.',
    position: { x: 168, y: 0, z: 92 },
    rotationY: -Math.PI / 2,
    bounds: { x: 16, y: 40, z: 22 },
    focusCamera: { x: 154, y: 8.5, z: 66 },
    focusTarget: { x: 168, y: 12.0, z: 92 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const fw = 20.6;
    const fd = 14.6;
    const fPodH = 4.8;
    const fTowerH = 34.4;

    const familyLetMat = ctx.signage.getOrCreate('east_family_building_sign', {
      width: 256,
      height: 256,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, cw, 110);
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 110, cw, ch - 110);
        c.fillStyle = '#ffffff';
        c.font = '800 28px sans-serif';
        c.textAlign = 'center';
        c.fillText('FAMILY BUILDING', cw / 2, 46);
        c.fillStyle = '#fde047';
        c.font = '800 26px sans-serif';
        c.fillText('1 BHK, 2 BHK', cw / 2, 86);
        c.fillStyle = '#ffffff';
        c.font = '700 24px monospace';
        c.fillText('050-196 9401', cw / 2, 168);
        c.fillText('04-589 6711', cw / 2, 214);
      },
    });

    // Ground floor: dark veined-marble lobby (North half) + open ground parking deck with orange barrier
    this.addBox(ctx, group, fw, fPodH, fd * 0.52, mats.jawaherSandStucco, 0, fPodH / 2, -fd * 0.24);
    this.addBox(ctx, group, 1.4, 3.6, 4.6, mats.trioDarkGranite, -fw / 2 + 0.5, 1.8, -2.6, false);
    this.addPlane(ctx, group, 1.15, 1.45, familyLetMat, -fw / 2 - 0.14, 2.8, 0.2, -Math.PI / 2);

    this.addBox(ctx, group, fw - 1.4, 3.8, fd * 0.44, mats.trioDarkGranite, 0.6, 1.9, fd * 0.26, false);
    this.addBox(ctx, group, fw + 0.4, 0.9, fd * 0.48, mats.jawaherSandStucco, 0, fPodH - 0.45, fd * 0.26);
    this.addBox(ctx, group, 0.45, 1.15, 0.45, mats.barrierRed, -fw / 2 - 0.35, 0.58, 1.6);
    this.addBox(ctx, group, 0.12, 0.12, 4.4, mats.barrierWhite, -fw / 2 - 0.35, 0.95, 3.8, false);

    // Upper 11-story warm sand-beige tower with crisp white south gable wall
    this.addBox(ctx, group, fw, fTowerH, fd, mats.jawaherSandStucco, 0, fPodH + fTowerH / 2, 0);
    this.addBox(ctx, group, fw + 0.12, fTowerH, 0.26, mats.alNoorWhiteCladding, 0, fPodH + fTowerH / 2, fd / 2 + 0.08, false);
    this.addBox(ctx, group, fw + 0.5, 1.0, fd + 0.5, mats.alNoorWhiteCladding, 0, fPodH + fTowerH + 0.5, 0);

    // Stacked projecting bright blue-glass balconies on West (-x) facade facing 26 St East
    for (let f = 0; f < 10; f++) {
      const y = fPodH + 1.8 + f * 3.28;
      for (const bz of [-4.4, 2.4]) {
        this.addBox(ctx, group, 1.45, 0.32, 4.8, mats.alNoorWhiteCladding, -fw / 2 - 0.58, y - 1.05, bz);
        this.addBox(ctx, group, 0.16, 0.98, 4.6, mats.alNoorCobaltGlass, -fw / 2 - 1.24, y - 0.42, bz, false);
        this.addBox(ctx, group, 0.22, 1.9, 3.8, mats.trioBlueGlass, -fw / 2 - 0.04, y + 0.18, bz, false);
      }
      // Small punched windows along white south end wall
      for (const sx of [-5.2, 0.0, 5.2]) {
        this.addBox(ctx, group, 2.1, 1.5, 0.22, mats.damasWindowGreen, sx, y + 0.15, fd / 2 + 0.18, false);
      }
    }
  }
}
