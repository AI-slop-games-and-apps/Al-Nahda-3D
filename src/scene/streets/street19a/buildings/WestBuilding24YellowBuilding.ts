import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West — Building 24 (7-Story Butter-Yellow & Off-White Curved-Balcony Residence)
 * (OSM way 377464293)
 *
 * Photo-verified details:
 * - 7 stories (G+6, height ~23.5 m), butter-yellow & crisp off-white stucco.
 * - East (+X, 19A St front, D = 24.01 m):
 *   - Central gently bowed/curved blue-tinted glass balconies split by a central vertical cream pier.
 *   - Flanking crisp off-white vertical window strips with blue-tinted rectangular windows.
 *   - Ground floor: twin arched drive-in / drive-out parking tunnels with red/white boom barriers
 *     flanking a central travertine-framed recessed glass lobby ("24"), plus white louvered utility
 *     doors on both outer corners.
 */
export class WestBuilding24YellowBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_bldg_24_yellow',
    name: 'Building 24 (19A St West Butter-Yellow)',
    godotSlug: 'street19a_west_bldg_24_yellow',
    street: 'street19a',
    category: 'building',
    summary:
      '7-story butter-yellow and crisp off-white residential building on the west side of 19A St with bowed blue-glass central balconies, twin arched drive-through parking portals with boom barriers, and a travertine-framed Building 24 glass lobby.',
    position: { x: -213.91, y: 0, z: 247.39 },
    rotationY: 0.0307,
    bounds: { x: 21.11, y: 23.6, z: 24.01 },
    focusCamera: { x: -178.0, y: 10.0, z: 247.39 },
    focusTarget: { x: -213.91, y: 11.0, z: 247.39 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 21.11;
    const D = 24.01;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.4;
    const upperFloors = 6;
    const floorH = 3.05;
    const totalH = groundH + upperFloors * floorH; // 22.7 m

    // Building number "24" brass-on-travertine lobby header plaque
    const plaque24Mat = ctx.signage.getOrCreate('west_bldg_24_plaque', {
      width: 256,
      height: 128,
      emissiveColor: 0xfff5d6,
      nightEmissiveIntensity: 0.55,
      draw: (c, w, h) => {
        c.fillStyle = '#d9ccb6';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#8b775a';
        c.lineWidth = 8;
        c.strokeRect(8, 8, w - 16, h - 16);
        c.fillStyle = '#292524';
        c.font = '800 72px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('24', w / 2, h / 2 + 3);
      },
    });

    // Arched drive-through portal fascia (butter-yellow spandrel with semicircular dark tunnel arch)
    const archPortalMat = ctx.signage.getOrCreate('west_bldg_24_arch_portal', {
      width: 256,
      height: 256,
      roughness: 0.8,
      draw: (c, w, h) => {
        c.fillStyle = '#1d2228';
        c.fillRect(0, 0, w, h);
        // Subtle light rear parking yard glimpse through the tunnel
        const grad = c.createLinearGradient(0, h * 0.42, 0, h);
        grad.addColorStop(0, '#1f252b');
        grad.addColorStop(0.55, '#6b675f');
        grad.addColorStop(1, '#c8bba4');
        c.fillStyle = grad;
        c.fillRect(46, h * 0.5, w - 92, h * 0.5);
        // Butter-yellow stucco surround with semicircular arched opening
        c.fillStyle = '#ead8a4';
        c.beginPath();
        c.rect(0, 0, w, h);
        c.moveTo(18, h);
        c.lineTo(18, 120);
        c.arc(w / 2, 120, w / 2 - 18, Math.PI, 0, false);
        c.lineTo(w - 18, h);
        c.closePath();
        c.fill('evenodd');
        // Off-white molded arch trim ring
        c.strokeStyle = '#f3f4f6';
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(18, h);
        c.lineTo(18, 120);
        c.arc(w / 2, 120, w / 2 - 18, Math.PI, 0, false);
        c.lineTo(w - 18, h);
        c.stroke();
      },
    });

    // Main butter-yellow stucco core
    this.addBox(ctx, group, W - 0.8, totalH, D - 0.4, mats.butterYellowStucco, 0, totalH / 2, 0);

    // Crisp off-white vertical side frame strips on East (+X) front flanking the yellow center
    const eastX = hw - 0.4;
    for (const fz of [-9.4, 9.4]) {
      this.addBox(ctx, group, 0.36, totalH - groundH + 0.6, 4.4, mats.alNoorWhiteCladding, eastX + 0.08, groundH + (totalH - groundH) / 2, fz);
    }
    // Central vertical cream pier splitting the curved balconies
    this.addBox(ctx, group, 1.32, totalH - groundH + 0.9, 0.95, mats.alNoorWhiteCladding, eastX + 0.52, groundH + (totalH - groundH) / 2, 0);

    // Roof crown cornice + stepped parapet + mechanical room
    this.addBox(ctx, group, W - 0.2, 0.95, D + 0.1, mats.butterYellowStucco, 0, totalH + 0.48, 0);
    this.addBox(ctx, group, W + 0.15, 0.3, D + 0.35, mats.alNoorWhiteCladding, 0, totalH + 1.05, 0);
    this.addBox(ctx, group, 7.2, 2.2, 7.5, mats.butterYellowStucco, -2.0, totalH + 1.1, 0);
    this.addBox(ctx, group, W - 1.8, 0.18, D - 1.6, mats.rooftopConcrete, 0, totalH + 0.08, 0, false);

    // ==================== GROUND FLOOR (EAST +X): TWIN ARCHED PORTALS + LOBBY 24 ====================
    // Central travertine-framed recessed glass lobby
    this.addBox(ctx, group, 0.45, groundH, 4.6, mats.fillerSandstone, eastX + 0.06, groundH / 2, 0);
    this.addBox(ctx, group, 0.18, 3.1, 3.2, mats.trioBlueGlass, eastX + 0.22, 1.55, 0, false);
    this.addBox(ctx, group, 1.1, 0.26, 4.4, mats.alNoorWhiteCladding, eastX + 0.52, 3.55, 0);
    this.addPlane(ctx, group, 1.25, 0.62, plaque24Mat, eastX + 0.32, 3.98, 0, Math.PI / 2);

    // Twin arched drive-in / drive-out parking portals with red/white boom barriers
    for (const pz of [-5.2, 5.2]) {
      this.addPlane(ctx, group, 4.5, 4.1, archPortalMat, eastX + 0.06, 2.05, pz, Math.PI / 2);
      // Boom barrier pedestal & striped arm across driveway portal
      const bSign = pz < 0 ? -1 : 1;
      this.addBox(ctx, group, 0.3, 0.95, 0.3, mats.barrierRed, eastX + 0.18, 0.48, pz + bSign * 1.75, false);
      this.addBox(ctx, group, 0.08, 0.09, 3.1, mats.barrierWhite, eastX + 0.18, 0.88, pz, false);
      for (const offset of [-1.1, -0.35, 0.4, 1.15]) {
        this.addBox(ctx, group, 0.09, 0.1, 0.32, mats.barrierRed, eastX + 0.18, 0.88, pz + offset, false);
      }
    }

    // White louvered utility doors on both outer East corners
    for (const uz of [-9.8, 9.8]) {
      this.addBox(ctx, group, 0.18, 2.65, 2.4, mats.louverDoor, eastX + 0.06, 1.38, uz, false);
    }

    // ==================== UPPER 6 FLOORS: BOWED BLUE-GLASS BALCONIES & SIDE STRIPS ====================
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.5;

      // Twin gently bowed/curved central blue-glass balconies (3-segment faceted curve per wing)
      for (const side of [-1, 1] as const) {
        const bz = side * 3.85;
        // Bowed balcony slab (center projects slightly further than outer shoulders)
        this.addBox(ctx, group, 1.22, 0.22, 2.8, mats.alNoorWhiteCladding, eastX + 0.56, fy - 1.4, bz, false);
        this.addBox(ctx, group, 0.96, 0.22, 5.8, mats.alNoorWhiteCladding, eastX + 0.42, fy - 1.4, bz, false);
        // Bowed blue-tinted glass balustrade (center + angled wing panels)
        this.addBox(ctx, group, 0.12, 1.02, 2.75, mats.trioBlueGlass, eastX + 1.14, fy - 0.78, bz, false);
        const innerWing = this.addBox(ctx, group, 0.12, 1.02, 1.65, mats.trioBlueGlass, eastX + 0.98, fy - 0.78, bz - side * 2.1, false);
        innerWing.rotation.y = side * 0.18;
        const outerWing = this.addBox(ctx, group, 0.12, 1.02, 1.65, mats.trioBlueGlass, eastX + 0.98, fy - 0.78, bz + side * 2.1, false);
        outerWing.rotation.y = -side * 0.18;
        // Aluminum handrail along curved lip
        this.addBox(ctx, group, 0.14, 0.08, 2.8, mats.trioAluminum, eastX + 1.14, fy - 0.24, bz, false);
        // Recessed balcony sliding glass doors
        this.addBox(ctx, group, 0.16, 2.25, 4.6, mats.jawaherBlueGlass, eastX + 0.04, fy - 0.05, bz, false);
      }

      // Flanking off-white vertical window strips with blue-tinted rectangular windows
      for (const fz of [-9.4, 9.4]) {
        this.addBox(ctx, group, 0.2, 1.52, 2.45, mats.trioBlueGlass, eastX + 0.24, fy + 0.08, fz, false);
        this.addBox(ctx, group, 0.28, 0.14, 2.8, mats.alNoorWhiteCladding, eastX + 0.24, fy - 0.74, fz, false);
      }

      // North (-Z) & South (+Z) side elevations
      for (const zDir of [-1, 1] as const) {
        const zFace = zDir * (hd - 0.2);
        for (const wx of [-6.2, 0, 6.2]) {
          this.addBox(ctx, group, 2.3, 1.48, 0.18, mats.trioBlueGlass, wx, fy + 0.08, zFace + zDir * 0.05, false);
        }
      }

      // West (-X) rear facade facing open parking yard
      const westX = -hw + 0.4;
      for (const wz of [-8.0, -2.8, 2.8, 8.0]) {
        this.addBox(ctx, group, 0.18, 1.48, 2.5, mats.trioBlueGlass, westX - 0.05, fy + 0.08, wz, false);
      }
    }
  }
}
