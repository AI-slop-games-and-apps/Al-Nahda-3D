import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Al Gurg 212 Building (White Blue-Spine Tower) — NE corner between Dar Al Sahil, East Street, Amman St & 26 St East.
 * 14-story crisp white residential superblock featuring:
 * - West face (local +Z, facing East Street & Dubai Carmel School): bold vertical cobalt-blue glass stairwell spine,
 *   flanking balconies, and long grey/white concrete louvered utility wall.
 * - North face (local -X, facing Amman St D97): illuminated 4-shop retail strip — Kalyan Jewellers, Malabar Gold & Diamonds,
 *   Grand Outlet, and HealthHub Clinic.
 */
export class WhiteBlueSpineTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'white_blue_spine_tower',
    name: 'Al Gurg 212 Building (HealthHub · Grand Outlet · Malabar · Kalyan)',
    godotSlug: 'white_blue_spine_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story crisp white Al Gurg 212 residential superblock beside Dar Al Sahil with vertical cobalt-blue stairwell spine & louvered wall facing Dubai Carmel School, and Kalyan Jewellers, Malabar Gold & Diamonds, Grand Outlet, and HealthHub Clinic along Amman St.',
    position: { x: 164, y: 0, z: -10 },
    rotationY: -Math.PI / 2,
    bounds: { x: 22, y: 44, z: 32 },
    focusCamera: { x: 172, y: 9.5, z: -60 },
    focusTarget: { x: 164, y: 12, z: -10 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 33.0; // Local X -> World Z (z = -38.5..-5.5)
    const d = 19.6; // Local Z -> World X (x = 150.2..169.8)
    const hw = w / 2;
    const hd = d / 2;
    const podiumH = 5.2;
    const towerH = 37.6;

    // 1. Ground-floor podium
    this.addBox(ctx, group, w, podiumH, d, mats.alNoorWhiteCladding, 0, podiumH / 2, 0);

    // West (+Z local -> World -X facing East Street & Dubai Carmel School): long concrete louvered utility wall & parking portal
    this.addBox(ctx, group, w + 0.4, 4.4, 0.55, mats.alNoorSlateBand, 0, 2.2, hd + 0.16);
    for (const lx of [-13.5, -10.5, -7.5, -4.5, 4.5, 7.5, 10.5, 13.5]) {
      this.addBox(ctx, group, 2.4, 3.15, 0.2, mats.louverDoor, lx, 1.85, hd + 0.48, false);
    }
    this.addBox(ctx, group, 5.4, 3.4, 0.5, mats.trioDarkGranite, 0, 1.7, hd + 0.22, false);
    this.addBox(ctx, group, 0.3, 1.0, 0.3, mats.barrierRed, -2.9, 0.5, hd + 0.85);
    this.addBox(ctx, group, 4.6, 0.08, 0.08, mats.barrierWhite, -0.5, 0.92, hd + 0.85, false);

    // 2. North (-X local -> World -Z facing Amman St D97) Illuminated Retail Strip:
    // Left-to-right when viewed from Amman St looking South: KALYAN (-z) | MALABAR | GRAND OUTLET | HealthHub (+z)
    const healthHubMat = ctx.signage.getOrCreate('algurg_healthhub_clinic_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0284c7';
        c.fillRect(0, ch - 16, cw, 16);
        c.fillStyle = '#0369a1';
        c.font = '900 46px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('HealthHub', cw / 2, 58);
        c.fillStyle = '#0f766e';
        c.font = '700 28px serif';
        c.fillText('عيادة هيلث هب', cw / 2, 112);
      },
    });
    const grandOutletMat = ctx.signage.getOrCreate('algurg_grand_outlet_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xffe4e6,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ef4444';
        c.fillRect(0, 0, cw, 14);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('GRAND OUTLET', cw / 2, 62);
        c.fillStyle = '#fda4af';
        c.font = '700 28px serif';
        c.fillText('جراند أوتليت', cw / 2, 114);
      },
    });
    const malabarMat = ctx.signage.getOrCreate('algurg_malabar_gold_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xfde68a,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#4c1d24';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d4af37';
        c.lineWidth = 5;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = '#fcd34d';
        c.font = '800 44px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('MALABAR', cw / 2, 58);
        c.fillStyle = '#fef3c7';
        c.font = '700 24px sans-serif';
        c.fillText('GOLD & DIAMONDS  •  مالابار', cw / 2, 114);
      },
    });
    const kalyanMat = ctx.signage.getOrCreate('algurg_kalyan_jewellers_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xfde68a,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#5c1a1b';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f59e0b';
        c.fillRect(0, ch - 10, cw, 10);
        c.fillStyle = '#fde68a';
        c.font = '800 50px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('KALYAN', cw / 2, 58);
        c.fillStyle = '#fef3c7';
        c.font = '700 30px serif';
        c.fillText('JEWELLERS  •  كاليان', cw / 2, 114);
      },
    });

    const ammanShops: [number, number, THREE.Material, THREE.Material][] = [
      [-7.2, 4.65, kalyanMat, mats.palmInteriorGlow],
      [-2.4, 4.65, malabarMat, mats.palmInteriorGlow],
      [2.4, 4.65, grandOutletMat, mats.trioDarkGranite],
      [7.2, 4.65, healthHubMat, mats.palmInteriorGlow],
    ];
    for (const [sz, sw, signMat, winMat] of ammanShops) {
      this.addPlane(ctx, group, sw, 1.55, signMat, -hw - 0.14, 4.05, sz, -Math.PI / 2);
      this.addBox(ctx, group, 0.22, 2.8, sw - 0.4, winMat, -hw - 0.04, 1.6, sz, false);
    }

    // 3. Main 14-story crisp white ACP tower massing + vertical cobalt-blue stairwell spines (IMG_155658 & IMG_155703)
    this.addBox(ctx, group, w - 1.2, towerH, d - 1.4, mats.whiteCompositeGrid, 0, podiumH + towerH / 2, -0.3);
    // Bold vertical cobalt-blue stairwell spine on West (+Z local) & North (-X local) faces
    this.addBox(ctx, group, 4.2, towerH + 1.4, 0.85, mats.alNoorCobaltGlass, 0, podiumH + towerH / 2 + 0.5, hd - 0.65, false);
    this.addBox(ctx, group, 0.4, towerH + 0.8, 3.2, mats.alNoorCobaltGlass, -hw + 0.52, podiumH + towerH / 2 + 0.3, 0, false);

    const floors = 12;
    const fH = towerH / floors;
    for (let i = 0; i <= floors; i++) {
      const y = podiumH + i * fH;
      this.addBox(ctx, group, 4.45, 0.18, 0.98, mats.alNoorWhiteCladding, 0, y, hd - 0.62, false);
      if (i < floors) {
        this.addBox(ctx, group, w - 0.8, 0.22, d - 0.9, mats.alNoorSlateBand, 0, y + 0.3, -0.3, false);
        // West (+Z local, East Street) cantilevered balconies
        for (const bx of [-12.0, -6.2, 6.2, 12.0]) {
          this.addBox(ctx, group, 3.8, 0.22, 1.2, mats.alNoorWhiteCladding, bx, y + 0.35, hd - 0.45, false);
          this.addBox(ctx, group, 3.8, 0.88, 0.12, mats.trioBlueGlass, bx, y + 0.85, hd + 0.08, false);
        }
        // East (-Z local, 26 St East) balconies & blue windows
        for (const bx of [-10.5, -3.5, 3.5, 10.5]) {
          this.addBox(ctx, group, 4.2, 0.22, 1.15, mats.alNoorWhiteCladding, bx, y + 0.35, -hd + 0.15, false);
          this.addBox(ctx, group, 4.0, 0.88, 0.12, mats.trioBlueGlass, bx, y + 0.85, -hd - 0.35, false);
          this.addBox(ctx, group, 3.4, 1.65, 0.2, mats.trioBlueGlass, bx, y + 1.45, -hd + 0.45, false);
        }
        // North (-X local, Amman St) flanking blue-glass balconies
        for (const bz of [-5.8, 5.8]) {
          this.addBox(ctx, group, 1.15, 0.24, 5.2, mats.alNoorWhiteCladding, -hw + 0.2, y + 0.35, bz, false);
          this.addBox(ctx, group, 0.14, 0.9, 5.0, mats.trioBlueGlass, -hw - 0.32, y + 0.85, bz, false);
          this.addBox(ctx, group, 0.22, 1.65, 4.4, mats.trioBlueGlass, -hw + 0.55, y + 1.45, bz, false);
        }
      }
    }

    // Rooftop crown, waterproofed deck & mechanical penthouse
    this.addBox(ctx, group, w - 0.4, 1.4, d - 0.6, mats.alNoorWhiteCladding, 0, podiumH + towerH + 0.7, -0.3);
    this.addBox(ctx, group, w - 1.2, 0.14, d - 1.4, mats.rooftopConcrete, 0, podiumH + towerH + 1.42, -0.3, false);
    this.addBox(ctx, group, 14, 2.6, 10, mats.alNoorWhiteCladding, 0, podiumH + towerH + 2.6, -0.6);
  }
}
