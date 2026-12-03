import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Gaya Building (Fit GYM Residence) — South side of Street 26 directly facing the East Street T-Junction.
 * 4-story cream-beige residential block right beside Old Lootah Building (Apricot & Teal-Balcony Residence) with
 * central stacked reflective glass balconies, rooftop arched pediment medallion, charity bin, 2 orange cones,
 * underground parking barrier gate, blue Fit GYM fascia, and low cream compound wall with red-white chevron sign.
 */
export class EastFamilyFitGymBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'east_family_fitgym_complex',
    name: 'Gaya Building / Fit GYM Residence (26 St T-Junction)',
    godotSlug: 'east_family_fitgym_complex',
    street: 'street2',
    category: 'building',
    summary:
      '4-story cream-beige Gaya Building (Fit GYM) directly facing the East Street / Street 26 T-junction across from Dubai Carmel School with reflective balconies, rooftop pediment arch, charity bin, and chevron compound wall.',
    position: { x: 144, y: 0, z: 92 },
    rotationY: -Math.PI / 2,
    bounds: { x: 18, y: 17, z: 21 },
    focusCamera: { x: 138, y: 4.8, z: 54 },
    focusTarget: { x: 142, y: 7.5, z: 92 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned Signage: Fit GYM blue sign
    const fitGymSignMat = ctx.signage.getOrCreate('east_fit_gym_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xdbeafe,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, 0);
        g.addColorStop(0, '#1e3a8a');
        g.addColorStop(1, '#1d4ed8');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#93c5fd';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#38bdf8';
        c.font = 'italic 900 66px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('Fit', 46, 68);
        c.fillStyle = '#ffffff';
        c.font = '900 64px sans-serif';
        c.fillText('GYM', 156, 68);
        c.fillStyle = '#e0f2fe';
        c.font = '700 32px monospace';
        c.textAlign = 'center';
        c.fillText('050 532 5771', cw / 2 + 20, 124);
      },
    });

    const gw = 19.6; // Local X -> World Z (front -X faces North -Z into East Street T-junction)
    const gd = 17.6; // Local Z -> World X (left/East = -Z, right/West next to Old Lootah = +Z)
    const gH = 15.6;

    // 4-story warm cream-beige main body + subtle horizontal beige band moldings
    this.addBox(ctx, group, gw, gH, gd, mats.fillerSandstone, 0, gH / 2, 0);
    this.addBox(ctx, group, gw + 0.5, 0.75, gd + 0.5, mats.fillerLimestone, 0, gH + 0.35, 0);

    // Rooftop arched center pediment medallion flush with front (-X -> World North) facade
    const medShape = new THREE.Shape();
    medShape.moveTo(1.65, 0);
    medShape.absarc(0, 0, 1.65, 0, Math.PI, false);
    medShape.closePath();
    const medGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(medShape, { depth: 0.48, bevelEnabled: false, curveSegments: 16 }),
    );
    medGeo.translate(0, 0, -0.24);
    const med = new THREE.Mesh(medGeo, mats.fillerLimestone);
    med.rotation.y = Math.PI / 2;
    med.position.set(-gw / 2 - 0.05, gH + 0.55, 0);
    group.add(med);

    // Ground-floor front (-X -> World North) facade:
    // East/Left (local -Z): white louvered doors + grey charity donation bin + 2 orange traffic cones + parking portal with barrier gate
    this.addBox(ctx, group, 0.22, 2.8, 1.9, mats.louverDoor, -gw / 2 - 0.08, 1.55, -7.2, false);
    this.addBox(ctx, group, 1.05, 1.65, 0.9, mats.alNoorSlateBand, -gw / 2 - 0.65, 0.82, -5.6);
    for (const cz of [-4.85, -6.35]) {
      this.addCone(ctx, group, 0.2, 0.62, mats.barrierRed, -gw / 2 - 0.65, 0.31, cz, 8, false);
    }
    this.addBox(ctx, group, 2.2, 3.4, 4.2, mats.trioDarkGranite, -gw / 2 + 0.9, 1.7, -3.4, false);
    this.addBox(ctx, group, 0.1, 0.1, 3.6, mats.barrierWhite, -gw / 2 - 0.28, 0.92, -3.4, false);

    // Center: recessed glazed lobby entrance
    this.addBox(ctx, group, 1.6, 3.4, 3.8, mats.trioDarkGranite, -gw / 2 + 0.6, 1.7, 0.8, false);
    this.addBox(ctx, group, 0.2, 2.9, 3.2, mats.trioBlueGlass, -gw / 2 + 0.1, 1.55, 0.8, false);

    // West/Right (local +Z, toward Old Lootah Building): bold blue Fit GYM fascia + low cream compound wall with red-white chevron sign
    this.addPlane(ctx, group, 4.2, 1.25, fitGymSignMat, -gw / 2 - 0.14, 2.85, 5.2, -Math.PI / 2);
    this.addBox(ctx, group, 0.36, 2.15, 5.4, mats.fillerLimestone, -gw / 2 - 0.18, 1.08, 6.6);
    this.addBox(ctx, group, 0.14, 0.85, 2.8, mats.chevronSign, -gw / 2 - 0.42, 1.35, 7.2, false);

    // Levels 2-4 front (-X) facade: central stacked reflective glass balconies + flanking square windows
    for (let f = 0; f < 3; f++) {
      const y = 5.4 + f * 3.4;
      this.addBox(ctx, group, 1.35, 0.32, 7.2, mats.fillerLimestone, -gw / 2 - 0.55, y - 1.1, 0);
      this.addBox(ctx, group, 0.14, 0.98, 7.0, mats.trioBlueGlass, -gw / 2 - 1.18, y - 0.45, 0, false);
      this.addBox(ctx, group, 0.22, 1.9, 6.0, mats.damasWindowGreen, -gw / 2 - 0.04, y + 0.18, 0, false);
      for (const wz of [-6.2, 6.2]) {
        this.addBox(ctx, group, 0.24, 1.7, 2.5, mats.trioBlueGlass, -gw / 2 - 0.06, y + 0.12, wz, false);
        this.addBox(ctx, group, 0.32, 0.24, 3.0, mats.fillerLimestone, -gw / 2 - 0.08, y - 0.85, wz, false);
      }
      this.addBox(ctx, group, gw + 0.24, 0.22, gd + 0.24, mats.fillerLimestone, 0, y - 1.35, 0, false);
    }
  }
}
