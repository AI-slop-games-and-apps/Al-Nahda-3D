import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Salma Tower — East side of 26 St East (north of Family Building, directly across from New West Zone Supermarket & Al Gurg 212).
 * 12-story warm taupe-grey stone gridded residential tower with recessed blue-glass balcony loggias,
 * silver script Salma Tower entrance, red-white TO LET wall placard, recessed ENTRY parking portal
 * with twin red fire hydrant cabinets, decorative white Mashrabiya annex, and adjacent open sandy lot.
 */
export class SalmaTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'salma_tower',
    name: 'Salma Tower (26 St East)',
    godotSlug: 'salma_tower',
    street: 'street2',
    category: 'building',
    summary:
      '12-story warm taupe-grey stone gridded tower across 26 St East from New West Zone Supermarket featuring recessed blue-glass loggias, Salma Tower glass lobby, Mashrabiya utility annex, ENTRY parking portal with twin red fire cabinets, and adjacent East sandy lot.',
    position: { x: 197, y: 0, z: 92 },
    rotationY: -Math.PI / 2,
    bounds: { x: 24, y: 42, z: 22 },
    focusCamera: { x: 184, y: 7.5, z: 66 },
    focusTarget: { x: 197, y: 12.0, z: 92 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 21.4;
    const d = 23.2;
    const hw = w / 2;
    const hd = d / 2;
    const podH = 5.0;
    const towerH = 35.6;

    // 1. Building-owned Signage: Salma Tower script fascia, TO LET placard & blue ENTRY sign
    const salmaSignMat = ctx.signage.getOrCreate('salma_tower_script_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xe2e8f0,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#8b8378';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f8fafc';
        c.font = 'italic 700 62px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Salma Tower', cw / 2, ch / 2 + 4);
      },
    });

    const toLetMat = ctx.signage.getOrCreate('salma_to_let_placard', {
      width: 256,
      height: 160,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#b91c1c';
        c.lineWidth = 6;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = '#b91c1c';
        c.font = '900 32px sans-serif';
        c.textAlign = 'center';
        c.fillText('TO LET  للإيجار', cw / 2, 42);
        c.font = '800 28px monospace';
        c.fillText('04-283 8358', cw / 2, 94);
        c.fillText('050 6785162', cw / 2, 134);
      },
    });

    const entrySignMat = ctx.signage.getOrCreate('salma_entry_circle_sign', {
      width: 128,
      height: 128,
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
        c.font = '700 30px serif';
        c.textAlign = 'center';
        c.fillText('دخول', 64, 54);
        c.font = '800 22px sans-serif';
        c.fillText('ENTRY', 64, 92);
      },
    });

    // 2. Ground-floor warm taupe-stone podium
    this.addBox(ctx, group, w, podH, d, mats.p531TaupeStucco, 0, podH / 2, 0);

    // West (-x) facade facing 26 St East:
    // North bay: recessed ENTRY parking portal + blue ENTRY circle sign + twin red fire hydrant cabinets
    this.addBox(ctx, group, 2.2, 3.6, 5.2, mats.trioDarkGranite, -hw + 0.9, 1.8, -6.2, false);
    this.addPlane(ctx, group, 0.9, 0.9, entrySignMat, -hw - 0.08, 3.1, -9.4, -Math.PI / 2);
    this.addBox(ctx, group, 0.16, 0.95, 1.15, mats.barrierRed, -hw - 0.1, 2.1, -10.5, false);
    this.addBox(ctx, group, 0.16, 0.95, 1.15, mats.barrierRed, -hw - 0.1, 0.95, -10.5, false);

    // Center bay: Salma Tower glass lobby + silver script fascia + TO LET sign
    this.addBox(ctx, group, 0.4, 3.7, 7.2, mats.trioBlueGlass, -hw - 0.04, 1.85, 0.6, false);
    this.addPlane(ctx, group, 6.2, 1.1, salmaSignMat, -hw - 0.14, 4.35, 0.6, -Math.PI / 2);
    this.addPlane(ctx, group, 1.65, 1.1, toLetMat, -hw - 0.12, 3.85, 5.4, -Math.PI / 2);

    // South bay: grey-stone utility annex with white geometric Mashrabiya lattice panel above cream louvered shutter
    this.addBox(ctx, group, 3.2, 4.6, 6.6, mats.p531TaupeStucco, -hw + 1.4, 2.3, 8.2);
    this.addBox(ctx, group, 0.18, 1.4, 3.8, mats.mashrabiyaLattice, -hw - 0.24, 3.55, 8.2, false);
    this.addBox(ctx, group, 0.22, 2.55, 3.4, mats.louverDoor, -hw - 0.22, 1.45, 8.2, false);
    // Matching Mashrabiya vent & TO LET on North-East / East flank facing the sandy lot
    this.addBox(ctx, group, 3.6, 1.3, 0.18, mats.mashrabiyaLattice, 4.2, 3.45, -hd - 0.08, false);
    this.addPlane(ctx, group, 1.5, 1.0, toLetMat, 1.2, 3.2, -hd - 0.12, Math.PI);

    // 3. Main 12-story warm taupe-grey stone gridded residential shaft
    this.addBox(ctx, group, w - 0.4, towerH, d - 0.4, mats.p531TaupeStucco, 0, podH + towerH / 2, 0);
    this.addBox(ctx, group, w + 0.4, 1.1, d + 0.4, mats.p531TaupeStucco, 0, podH + towerH + 0.55, 0);
    this.addBox(ctx, group, 9.5, 2.4, 9.5, mats.p531TaupeStucco, 0, podH + towerH + 2.2, 0);

    // Horizontal stone panel grid grooves & bright blue-tinted glass windows / recessed loggia balconies
    for (let f = 0; f < 11; f++) {
      const y = podH + 1.7 + f * 3.18;
      // West (-x) 26 St East elevation: recessed balcony loggias with blue glass railings
      for (const bz of [-7.4, -1.6, 4.6]) {
        this.addBox(ctx, group, 0.75, 2.35, 3.8, mats.trioDarkGranite, -hw + 0.18, y + 0.15, bz, false);
        this.addBox(ctx, group, 0.14, 1.0, 3.7, mats.alNoorCobaltGlass, -hw - 0.14, y - 0.45, bz, false);
      }
      // North (-z) Amman St & East (+x) open-lot elevations: crisp grid of reflective blue windows
      for (const wx of [-7.2, -2.4, 2.4, 7.2]) {
        this.addBox(ctx, group, 2.2, 1.7, 0.24, mats.alNoorCobaltGlass, wx, y + 0.15, -hd - 0.06, false);
        this.addBox(ctx, group, 2.2, 1.7, 0.24, mats.alNoorCobaltGlass, wx, y + 0.15, hd + 0.06, false);
      }
      for (const ez of [-7.8, -2.6, 2.6, 7.8]) {
        this.addBox(ctx, group, 0.24, 1.7, 2.4, mats.alNoorCobaltGlass, hw + 0.06, y + 0.15, ez, false);
      }
      // Subtle floor spandrel grooves
      this.addBox(ctx, group, w + 0.08, 0.16, d + 0.08, mats.compoundWallConcrete, 0, y - 1.25, 0, false);
    }

    // 4. Open sandy/gravel lot immediately East of Salma Tower (local -Z -> world +X toward curved Amman St) + red-white chevron
    const lot = new THREE.Group();
    lot.position.set(0, 0, -hd - 10.5);
    this.addBox(ctx, lot, 21.0, 0.08, 18.0, mats.gravelYard, 0, 0.04, 0, false);
    this.addBox(ctx, lot, 0.14, 0.95, 3.6, mats.chevronSign, -9.8, 1.25, 2.2, false);
    this.addCylinder(ctx, lot, 0.06, 0.06, 1.6, mats.darkSteel, -9.8, 0.8, 0.9, 8, false);
    this.addCylinder(ctx, lot, 0.06, 0.06, 1.6, mats.darkSteel, -9.8, 0.8, 3.5, 8, false);
    group.add(lot);
  }
}
