import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * UAE Ministry of Sports (General Authority of Sports / وزارة الرياضة) — monumental
 * 4-story federal civic headquarters at the NW corner of 5th St & Amman St (D97),
 * Al Nahda First (OSM Way 377464199, exact 1:1 GPS placement).
 *
 * Architectural features faithful to Street View photography:
 * - Grand central white stone entrance portico with double-height square columns,
 *   deep cantilevered white canopy, dark glass ceremonial entrance & Arabic/English title
 * - 4 white ceremonial flagpoles standing on rectangular white concrete plinths in front
 * - Dramatic wrap-around dark-charcoal openwork steel Islamic mashrabiya rooftop crown
 * - Tall flanking cool-grey stone wing blocks featuring giant geometric mashrabiya relief
 *   screens on both the Amman St (+Z) and 5th St (+X) elevations
 * - Two giant vertical UAE flags draped down the front grey mashrabiya bays flanking the portico
 * - Recessed colonnaded ground-floor loggia with perimeter stone piers
 */
export class MinistryOfSportsBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'ministry_of_sports',
    name: 'UAE Ministry of Sports',
    godotSlug: 'ministry_of_sports',
    street: 'street24',
    category: 'building',
    summary:
      'Monumental 4-story UAE Ministry of Sports headquarters at the NW corner of 5th St & Amman St (D97) (OSM Way 377464199) featuring a grand white cantilevered entrance portico, 4 ceremonial flagpoles, dark-steel mashrabiya rooftop crown, grey Islamic geometric relief bays, and two giant draped vertical UAE flags.',
    position: { x: -1719.0, y: 0, z: -533.0 },
    rotationY: 0.165,
    bounds: { x: 56.0, y: 22.0, z: 52.0 },
    focusCamera: { x: -1682.0, y: 12.0, z: -474.0 },
    focusTarget: { x: -1718.0, y: 10.5, z: -530.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Ceremonial paved stone plaza & stepped entrance apron
    this.addBox(ctx, group, 58.0, 0.24, 56.0, mats.brickSidewalk, 0, 0.12, 1.5, false);
    this.addBox(ctx, group, 26.0, 0.34, 12.0, mats.alNoorWhiteCladding, 0, 0.17, 25.0, false);

    // 2. Main Recessed Ground-Floor Colonnade Core (y = 0..4.8m)
    const bodyW = 52.0;
    const bodyD = 44.0;
    const bodyH = 18.2;
    const frontZ = bodyD * 0.5; // +22.0

    // Recessed dark reflective ground-floor glazing behind colonnade
    this.addBox(ctx, group, bodyW - 4.4, 4.8, bodyD - 4.4, mats.alNoorCobaltGlass, 0, 2.5, 0);

    // Perimeter square white stone colonnade columns along front & 5th St (+X) side
    for (let i = 0; i < 9; i++) {
      const cx = -24.0 + i * 6.0;
      if (Math.abs(cx) < 8.5) continue; // Portico has grand double-height piers
      this.addBox(ctx, group, 1.15, 5.2, 1.15, mats.alNoorWhiteCladding, cx, 2.6, frontZ - 0.6);
    }
    for (let i = 0; i < 7; i++) {
      const cz = -18.0 + i * 6.0;
      this.addBox(ctx, group, 1.15, 5.2, 1.15, mats.alNoorWhiteCladding, bodyW * 0.5 - 0.6, 2.6, cz);
      this.addBox(ctx, group, 1.15, 5.2, 1.15, mats.alNoorWhiteCladding, -bodyW * 0.5 + 0.6, 2.6, cz);
    }

    // 3. Upper 3-Story Monumental White & Cool-Grey Civic Volume (y = 4.8m..18.2m)
    // Inner structural volume in crisp white architectural stone
    this.addBox(ctx, group, bodyW, bodyH - 4.6, bodyD, mats.alNoorWhiteCladding, 0, 4.6 + (bodyH - 4.6) * 0.5, 0);

    // Flanking Cool-Grey Stone Wing Massing (Left -X and Right +X front bays & East 5th St elevation)
    for (const side of [-1, 1]) {
      // Front grey facade wing block framing each mashrabiya relief panel
      this.addBox(ctx, group, 16.8, 13.4, 1.4, mats.silverCompositeGrid, side * 17.4, 11.4, frontZ - 0.15);
      // White architectural border frame around grey wing
      this.addBox(ctx, group, 17.4, 1.15, 1.65, mats.alNoorWhiteCladding, side * 17.4, 17.85, frontZ);
      this.addBox(ctx, group, 17.4, 0.95, 1.65, mats.alNoorWhiteCladding, side * 17.4, 5.15, frontZ);
      this.addBox(ctx, group, 1.2, 13.6, 1.65, mats.alNoorWhiteCladding, side * 25.6, 11.5, frontZ);
    }

    // East (+X, facing 5th St) Cool-Grey Monumental Facade with Vertical Stone Bays & Mashrabiya Panels
    this.addBox(ctx, group, 1.4, 13.4, bodyD - 1.4, mats.silverCompositeGrid, bodyW * 0.5 - 0.15, 11.4, 0);
    // Crisp white stone corner/bay pilasters along 5th St
    for (const pz of [-21.0, -7.0, 7.0, 21.0]) {
      this.addBox(ctx, group, 1.75, 13.8, 1.65, mats.alNoorWhiteCladding, bodyW * 0.5 + 0.05, 11.5, pz);
    }
    // White top & bottom architectural spandrels along 5th St
    this.addBox(ctx, group, 1.7, 1.15, bodyD + 0.4, mats.alNoorWhiteCladding, bodyW * 0.5 + 0.02, 17.85, 0);
    this.addBox(ctx, group, 1.7, 0.95, bodyD + 0.4, mats.alNoorWhiteCladding, bodyW * 0.5 + 0.02, 5.15, 0);

    // Ornate Islamic Geometric Mashrabiya Relief Panel CanvasTexture (matching grey relief bays!)
    const mashrabiyaPanelMat = ctx.signage.getOrCreate('ministry_sports_mashrabiya_panel', {
      width: 512,
      height: 512,
      emissiveColor: 0xe2e8f0,
      nightEmissiveIntensity: 0.25,
      draw: (c) => {
        c.fillStyle = '#8b8f94';
        c.fillRect(0, 0, 512, 512);
        // Subtle recessed dark window shadow strips behind lattice
        c.fillStyle = '#4c5259';
        c.fillRect(28, 24, 456, 464);
        // Ornate geometric 8-point Islamic star & diamond mashrabiya relief
        c.strokeStyle = '#c4c7cb';
        c.lineWidth = 7;
        const step = 64;
        for (let y = 32; y < 480; y += step) {
          for (let x = 32; x < 480; x += step) {
            const cx = x + step * 0.5;
            const cy = y + step * 0.5;
            const r = step * 0.42;
            c.beginPath();
            c.moveTo(cx, cy - r);
            c.lineTo(cx + r, cy);
            c.lineTo(cx, cy + r);
            c.lineTo(cx - r, cy);
            c.closePath();
            c.stroke();
            c.beginPath();
            c.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
            c.stroke();
          }
        }
        // Bold vertical frame mullions dividing each mashrabiya bay into 3 tall panels
        c.fillStyle = '#9ea2a8';
        c.fillRect(0, 0, 24, 512);
        c.fillRect(488, 0, 24, 512);
        c.fillRect(172, 0, 14, 512);
        c.fillRect(326, 0, 14, 512);
        c.fillRect(0, 0, 512, 20);
        c.fillRect(0, 492, 512, 20);
      },
    });

    // Mount Mashrabiya relief panels on front grey wings (+Z)
    for (const side of [-1, 1]) {
      this.addPlane(ctx, group, 13.8, 10.6, mashrabiyaPanelMat, side * 17.4, 11.5, frontZ + 0.62);
    }
    // Mount 3 Mashrabiya relief bays along East 5th St facade (+X)
    for (const bz of [-14.0, 0.0, 14.0]) {
      this.addPlane(ctx, group, 11.4, 10.6, mashrabiyaPanelMat, bodyW * 0.5 + 0.64, 11.5, bz, Math.PI / 2);
    }

    // 4. Two Giant Vertical Draped UAE Flags Flanking the Central Portico (Signature visual!)
    const verticalUaeFlagMat = ctx.signage.getOrCreate('ministry_sports_vertical_uae_flag', {
      width: 256,
      height: 768,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.42,
      draw: (c) => {
        // Horizontal red hoist band at top (exact vertical UAE flag protocol!)
        c.fillStyle = '#cf142b';
        c.fillRect(0, 0, 256, 178);
        // Three vertical stripes below: Black (left/outer), White (center), Green (right/inner)
        c.fillStyle = '#14171a';
        c.fillRect(0, 178, 86, 590);
        c.fillStyle = '#f8fafc';
        c.fillRect(86, 178, 84, 590);
        c.fillStyle = '#007a3d';
        c.fillRect(170, 178, 86, 590);
        // Subtle vertical fabric fold shading for realistic draped textile feel
        const fold = c.createLinearGradient(0, 0, 256, 0);
        fold.addColorStop(0, 'rgba(0,0,0,0.14)');
        fold.addColorStop(0.22, 'rgba(255,255,255,0.08)');
        fold.addColorStop(0.5, 'rgba(0,0,0,0.08)');
        fold.addColorStop(0.78, 'rgba(255,255,255,0.10)');
        fold.addColorStop(1, 'rgba(0,0,0,0.16)');
        c.fillStyle = fold;
        c.fillRect(0, 0, 256, 768);
      },
    });

    for (const side of [-1, 1]) {
      const fx = side * 14.4;
      // Slight backing box for physical depth so flag drapes proudly in front of mashrabiya
      this.addBox(ctx, group, 4.3, 13.8, 0.24, mats.darkSteel, fx, 11.4, frontZ + 0.85);
      this.addPlane(ctx, group, 4.25, 13.7, verticalUaeFlagMat, fx, 11.4, frontZ + 1.0);
    }

    // 5. Grand Central Projecting White Stone Portico & Cantilevered Canopy (+Z Center)
    const portW = 19.6;
    const portD = 7.4;
    const portZ = frontZ + portD * 0.5; // +25.7

    // Massive projecting white stone portico side pylons & upper cantilevered lintel
    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 2.3, 18.4, portD, mats.alNoorWhiteCladding, side * (portW * 0.5 - 1.15), 9.2, portZ);
    }
    // Deep recessed monumental glazed ceremonial entrance wall
    this.addBox(ctx, group, portW - 4.4, 10.6, 0.8, mats.alNoorCobaltGlass, 0, 5.4, frontZ + 0.5);
    // Double-height white square entrance columns supporting lower porte-cochere canopy
    for (const cx of [-6.0, -2.0, 2.0, 6.0]) {
      this.addBox(ctx, group, 0.85, 8.8, 0.85, mats.alNoorWhiteCladding, cx, 4.4, portZ + 1.8);
    }
    // Lower cantilevered entrance canopy slab
    this.addBox(ctx, group, portW - 2.2, 0.85, 5.2, mats.alNoorWhiteCladding, 0, 9.0, portZ + 0.8);
    // Upper projecting monumental white stone cornice hood (y = 14.0..18.4m)
    this.addBox(ctx, group, portW + 1.4, 4.4, portD + 1.4, mats.alNoorWhiteCladding, 0, 16.2, portZ + 0.4);

    // Ministry of Sports gold-and-white header fascia mounted proudly on the projecting portico hood (zero clipping)
    const ministrySignMat = ctx.signage.getOrCreate('ministry_of_sports_header', {
      width: 1024,
      height: 192,
      emissiveColor: 0xfff8e7,
      nightEmissiveIntensity: 0.75,
      draw: (c) => {
        c.fillStyle = '#f6f3ec';
        c.fillRect(0, 0, 1024, 192);
        c.fillStyle = '#b48a3e';
        c.fillRect(0, 0, 1024, 8);
        c.fillRect(0, 184, 1024, 8);
        c.fillStyle = '#1e293b';
        c.font = '800 58px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('وزارة الرياضة', 512, 68);
        c.fillStyle = '#7c5d22';
        c.font = '800 32px sans-serif';
        c.fillText('MINISTRY OF SPORTS · UNITED ARAB EMIRATES', 512, 138);
      },
    });
    const hoodFrontZ = portZ + 0.4 + (portD + 1.4) * 0.5;
    this.addPlane(ctx, group, 17.6, 3.1, ministrySignMat, 0, 16.15, hoodFrontZ + 0.14);

    // 6. Signature Wrap-Around Dark-Charcoal Steel Mashrabiya Rooftop Crown (y = 18.4m..21.4m)
    const crownY = 19.9;
    const crownMat = ctx.signage.getOrCreate('ministry_sports_rooftop_crown_mesh', {
      width: 512,
      height: 128,
      emissiveColor: 0x94a3b8,
      nightEmissiveIntensity: 0.2,
      draw: (c) => {
        c.fillStyle = '#2d333b';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#6e7681';
        c.lineWidth = 4;
        for (let x = 0; x < 512; x += 32) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x + 32, 128);
          c.moveTo(x + 32, 0);
          c.lineTo(x, 128);
          c.stroke();
        }
        c.strokeStyle = '#9ca3af';
        c.lineWidth = 6;
        c.strokeRect(3, 3, 506, 122);
      },
    });
    // Crown structural dark steel frame + textured mashrabiya bands around portico & front wings
    this.addBox(ctx, group, portW + 2.4, 2.8, portD + 2.4, mats.darkIronLattice, 0, crownY, portZ + 0.5);
    this.addPlane(ctx, group, portW + 2.2, 2.6, crownMat, 0, crownY, portZ + portD * 0.5 + 1.75);
    this.addBox(ctx, group, bodyW + 0.8, 2.6, bodyD + 0.8, mats.darkIronLattice, 0, crownY - 0.1, 0);
    // White rooftop parapet cap above mechanical deck
    this.addBox(ctx, group, bodyW - 3.0, 0.4, bodyD - 3.0, mats.rooftopConcrete, 0, 18.3, 0, false);

    // 7. 4 Ceremonial White Flagpoles on Rectangular White Marble Plinths in Front of Portico
    const poleZs = portZ + portD * 0.5 + 3.0; // +32.4 (stands proudly clear in front of portico)
    const poleXs = [-7.8, -2.6, 2.6, 7.8];
    for (let i = 0; i < poleXs.length; i++) {
      const px = poleXs[i];
      // White marble pedestal plinth
      this.addBox(ctx, group, 1.35, 0.72, 1.35, mats.alNoorWhiteCladding, px, 0.36, poleZs);
      // Tall white flagpole shaft (11.5m)
      this.addCylinder(ctx, group, 0.06, 0.11, 11.5, mats.alNoorWhiteCladding, px, 6.4, poleZs, 6);
      // Gold finial ball at top
      this.addSphere(ctx, group, 0.14, mats.chromeTrim, px, 12.2, poleZs, 6, 5);
      // Flowing UAE / Ministerial flag banner
      const flagMat = i === 0 || i === 3 ? mats.uaeFlag : mats.alNoorWhiteCladding;
      this.addBox(ctx, group, 2.2, 1.25, 0.06, flagMat, px + 1.15, 11.2, poleZs, false);
    }
  }
}
