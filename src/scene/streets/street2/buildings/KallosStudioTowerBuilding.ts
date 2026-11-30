import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Kallos Studio / Kodak Express Tower — Street 2 SE Corner (East Street & South Avenue).
 * 14-story warm cream apartment tower with ornate white mashrabiya lattice balconies,
 * grooved brown stone podium, and building-owned night-illuminated Kodak/Kallos fascia.
 */
export class KallosStudioTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'kallos_studio_tower',
    name: 'Kallos Studio / Kodak Tower',
    godotSlug: 'kallos_studio_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story warm cream apartment tower with ornate white lattice balconies, grooved brown stone podium, mashrabiya vents, and Kodak/Kallos Studio signs.',
    position: { x: 158, y: 0, z: 32 },
    rotationY: -Math.PI / 2,
    bounds: { x: 26, y: 45, z: 22 },
    focusCamera: { x: 126, y: 9, z: 54 },
    focusTarget: { x: 154, y: 12, z: 32 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned night-illuminated Kodak Express & Kallos Studio storefront fascia
    const kallosKodakSignMat = ctx.signage.getOrCreate('kallos_kodak_sign', {
      width: 1024,
      height: 192,
      roughness: 0.34,
      metalness: 0.1,
      emissiveColor: 0xffd97d,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.45,
      draw: (c) => {
        c.fillStyle = '#f3cc28';
        c.fillRect(0, 0, 420, 192);
        c.fillStyle = '#d12622';
        c.font = '800 76px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Kodak', 210, 82);
        c.fillStyle = '#1f2328';
        c.font = '600 30px sans-serif';
        c.fillText('express  Digital Solutions', 210, 144);
        c.fillStyle = '#232426';
        c.fillRect(420, 0, 604, 192);
        c.fillStyle = '#e5b852';
        c.font = '700 62px sans-serif';
        c.fillText('KALLOS', 630, 88);
        c.fillStyle = '#f4f6f8';
        c.font = '700 56px sans-serif';
        c.fillText('STUDIO', 880, 88);
        c.fillStyle = '#c8cdd4';
        c.font = '500 24px sans-serif';
        c.fillText('PHOTOGRAPHY & PRINTING SERVICES', 722, 148);
      },
    });

    const w = 25;
    const d = 21;
    const podiumH = 5.4;
    const towerH = 38.2;

    // Ground-floor warm brown grooved stone podium
    this.addBox(ctx, group, w, podiumH, d, mats.kallosBrownStone, 0, podiumH / 2, 0);
    for (const gy of [1.2, 2.4, 3.6, 4.8]) {
      this.addBox(ctx, group, w + 0.14, 0.1, d + 0.14, mats.alGurgCreamStucco, 0, gy, 0, false);
    }

    // White decorative mashrabiya lattice vents
    for (const vx of [-9.4, -6.2, 6.2, 9.4]) {
      this.addBox(ctx, group, 2.1, 1.1, 0.18, mats.mashrabiyaLattice, vx, 4.25, d / 2 + 0.08, false);
    }

    // Ground-floor retail storefront + Kodak/Kallos fascia
    this.addBox(ctx, group, 11.6, 3.0, 0.35, mats.trioDarkGranite, -2.5, 1.6, d / 2 + 0.02, false);
    this.addBox(ctx, group, 10.8, 2.5, 0.25, mats.palmInteriorGlow, -2.5, 1.55, d / 2 + 0.12, false);
    this.addBox(ctx, group, 11.8, 1.35, 0.45, mats.palmBlackSteel, -2.5, 3.65, d / 2 + 0.24);
    this.addPlane(ctx, group, 11.4, 1.22, kallosKodakSignMat, -2.5, 3.65, d / 2 + 0.49);
    this.addPlane(ctx, group, 7.2, 1.15, kallosKodakSignMat, -(w / 2 + 0.12), 3.65, 3.5, -Math.PI / 2);

    // Grey sidewalk electrical cabinet
    this.addBox(ctx, group, 1.5, 1.7, 0.9, mats.alNoorSlateBand, 8.6, 0.85, d / 2 + 1.2);
    this.addBox(ctx, group, 1.2, 1.3, 0.08, mats.louverDoor, 8.6, 0.9, d / 2 + 1.66, false);

    // Upper 13-story warm cream stucco apartment tower
    this.addBox(ctx, group, w - 1.4, towerH, d - 1.6, mats.alGurgCreamStucco, 0, podiumH + towerH / 2, -0.3);

    for (const wx of [-8.4, -4.2, 0, 4.2, 8.4]) {
      this.addBox(ctx, group, 2.2, towerH - 1.4, 0.22, mats.alGurgWindowBrown, wx, podiumH + towerH / 2, d / 2 - 0.72, false);
    }
    for (const wz of [-6.0, -2.0, 2.0, 6.0]) {
      this.addBox(ctx, group, 0.22, towerH - 1.4, 2.1, mats.alGurgWindowBrown, -(w / 2 - 0.65), podiumH + towerH / 2, wz, false);
    }

    const floors = 12;
    const fH = towerH / floors;
    for (let i = 0; i < floors; i++) {
      const y = podiumH + i * fH + 0.45;
      this.addBox(ctx, group, w - 0.9, 0.24, d - 1.1, mats.kallosBrownStone, 0, y, -0.3, false);
      for (const bx of [-6.3, 0, 6.3]) {
        this.addBox(ctx, group, 3.4, 0.2, 1.25, mats.alGurgCreamStucco, bx, y, d / 2 - 0.25, false);
        this.addBox(ctx, group, 3.4, 0.92, 0.14, mats.mashrabiyaLattice, bx, y + 0.55, d / 2 + 0.34, false);
      }
      for (const bz of [-3.8, 3.8]) {
        this.addBox(ctx, group, 1.25, 0.2, 3.2, mats.alGurgCreamStucco, -(w / 2 - 0.2), y, bz, false);
        this.addBox(ctx, group, 0.14, 0.92, 3.2, mats.mashrabiyaLattice, -(w / 2 + 0.36), y + 0.55, bz, false);
      }
    }

    // Stepped brown-stone & cream crown parapet
    this.addBox(ctx, group, w - 0.6, 1.6, d - 0.8, mats.kallosBrownStone, 0, podiumH + towerH + 0.8, -0.3);
    this.addBox(ctx, group, 13, 2.2, 10, mats.alGurgCreamStucco, 0, podiumH + towerH + 2.3, -0.8);
  }
}
