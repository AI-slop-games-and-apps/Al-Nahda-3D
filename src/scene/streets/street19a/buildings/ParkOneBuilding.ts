import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West × 32 Street Junction — Park One Residence (OSM way 1116737113)
 * Opposite the 19A St × 32 St Y-junction & Nawaes Market Tower.
 *
 * Photo-verified details:
 * - 7 stories (G+6, height ~24.0 m), distinctive boutique London/NY-loft residential landmark.
 * - Ground floor (East +X): crisp bright white stucco/stone base with central modern dark-framed
 *   glass lobby entrance, dark architectural planters with greenery, and twin symmetrical white
 *   side parking portals (north -Z & south +Z) each topped by a dark-wood open pergola trellis
 *   & black metal balustrade.
 * - Lower-mid hero facade (Levels 1–2): rich reddish-brown exposed brickwork, crisp white
 *   projecting cornice with bold dark serif "PARK ONE" signage centered over the lobby, two
 *   oversized double-height black-mullioned loft windows (3×4 panes) resting on a crisp white
 *   stone sill, flanked by narrow recessed brick balconies with black wrought-iron railings.
 * - Upper floors (Levels 3–6): warm cream-ivory stucco with tall black-framed mullioned windows,
 *   projecting crisp white classical cornice ledges, and clean roof parapet.
 */
export class ParkOneBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_park_one',
    name: 'Park One Residence (19A St × 32 St)',
    godotSlug: 'street19a_west_park_one',
    street: 'street19a',
    category: 'building',
    summary:
      '7-story boutique brick-and-ivory loft residence ("PARK ONE") on the west side of 19A St opposite 32 Street featuring twin white side parking portals with dark-wood pergolas, exposed reddish-brown brick Levels 1–2 with double-height black-mullioned loft windows, and classical white cornices.',
    position: { x: -220.19, y: 0, z: 431.35 },
    rotationY: 0.0377,
    bounds: { x: 46.7, y: 24.4, z: 14.42 },
    focusCamera: { x: -176.0, y: 10.5, z: 431.35 },
    focusTarget: { x: -220.19, y: 11.5, z: 431.35 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 46.7;
    const D = 14.42;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.3;
    const brickH = 6.4; // Levels 1–2 exposed brick zone
    const upperFloors = 4; // Levels 3–6 cream-ivory upper zone
    const upperFloorH = 3.1;
    const upperH = upperFloors * upperFloorH; // 12.4 m
    const totalH = groundH + brickH + upperH; // 23.1 m

    // Procedural reddish-brown exposed loft brick texture
    const redBrickMat = ctx.signage.getOrCreate('park_one_red_brick', {
      width: 256,
      height: 256,
      repeatX: 4,
      repeatY: 2,
      roughness: 0.85,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = '#c8b8a8'; // mortar lines
        c.fillRect(0, 0, w, h);
        const rows = 16;
        const cols = 6;
        const bh = h / rows;
        const bw = w / cols;
        const palette = ['#8f3e2f', '#9c4636', '#7d3326', '#a44f3d', '#87382b'];
        for (let r = 0; r < rows; r++) {
          const offset = (r % 2) * (bw * 0.5);
          for (let col = -1; col <= cols; col++) {
            const idx = Math.abs(r * 7 + col * 13) % palette.length;
            c.fillStyle = palette[idx];
            c.fillRect(col * bw + offset + 2, r * bh + 2, bw - 4, bh - 3);
          }
        }
      },
    });

    // Crisp white fascia with bold dark serif "PARK ONE" lettering
    const parkOneSignMat = ctx.signage.getOrCreate('park_one_cornice_sign', {
      width: 512,
      height: 96,
      emissiveColor: 0xfff8eb,
      nightEmissiveIntensity: 0.65,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#1c1917';
        c.font = '700 50px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('P A R K   O N E', w / 2, h / 2 + 2);
      },
    });

    // Oversized double-height 3×4 black-mullioned loft window texture
    const loftWindowMat = ctx.signage.getOrCreate('park_one_loft_window', {
      width: 256,
      height: 384,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xffd7a3,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.42,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#1e2c3a');
        grad.addColorStop(0.5, '#2b3e50');
        grad.addColorStop(1, '#16202a');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#111418';
        c.lineWidth = 10;
        c.strokeRect(5, 5, w - 10, h - 10);
        c.lineWidth = 6;
        for (let i = 1; i < 3; i++) {
          c.beginPath();
          c.moveTo((w / 3) * i, 0);
          c.lineTo((w / 3) * i, h);
          c.stroke();
        }
        for (let j = 1; j < 4; j++) {
          c.beginPath();
          c.moveTo(0, (h / 4) * j);
          c.lineTo(w, (h / 4) * j);
          c.stroke();
        }
      },
    });

    // 1. Ground floor: crisp white stone/stucco base
    this.addBox(ctx, group, W - 0.6, groundH, D - 0.4, mats.alNoorWhiteCladding, 0, groundH / 2, 0);

    // 2. Levels 1–2: rich exposed reddish-brown brick podium massing
    this.addBox(ctx, group, W - 0.6, brickH, D - 0.4, redBrickMat, 0, groundH + brickH / 2, 0);

    // Crisp projecting white cornice separating Ground from Brick, and Brick from Upper Ivory
    this.addBox(ctx, group, W + 0.1, 0.42, D + 0.18, mats.alNoorWhiteCladding, 0, groundH + 0.08, 0);
    this.addBox(ctx, group, W + 0.25, 0.46, D + 0.3, mats.alNoorWhiteCladding, 0, groundH + brickH + 0.12, 0);

    // 3. Levels 3–6: warm cream-ivory stucco upper massing
    this.addBox(ctx, group, W - 0.6, upperH, D - 0.4, mats.damasIvoryStucco, 0, groundH + brickH + upperH / 2, 0);

    // Classical white roof cornice & parapet + rooftop penthouse
    this.addBox(ctx, group, W - 0.2, 1.05, D - 0.1, mats.damasIvoryStucco, 0, totalH + 0.52, 0);
    this.addBox(ctx, group, W + 0.35, 0.38, D + 0.4, mats.alNoorWhiteCladding, 0, totalH + 1.15, 0);
    this.addBox(ctx, group, 10.5, 2.1, 7.2, mats.damasIvoryStucco, -2.5, totalH + 1.15, 0);
    this.addBox(ctx, group, W - 2.0, 0.18, D - 1.6, mats.rooftopConcrete, 0, totalH + 0.08, 0, false);

    // ==================== EAST (+X) HERO FACADE FACING 19A STREET ====================
    const eastX = hw - 0.3;

    // Ground floor: central modern dark-framed glass lobby + dark planters with greenery
    this.addBox(ctx, group, 0.32, 3.45, 5.4, mats.palmBlackSteel, eastX + 0.06, 1.72, 0, false);
    this.addBox(ctx, group, 0.16, 3.05, 4.6, mats.carGlass, eastX + 0.18, 1.55, 0, false);
    // Vertical black lobby mullions
    for (const mz of [-1.2, 0, 1.2]) {
      this.addBox(ctx, group, 0.2, 3.05, 0.1, mats.palmBlackSteel, eastX + 0.22, 1.55, mz, false);
    }
    // Dark planters flanking the lobby entrance
    for (const pz of [-3.6, 3.6]) {
      this.addBox(ctx, group, 0.85, 0.72, 1.6, mats.trioDarkGranite, eastX + 0.55, 0.36, pz);
      this.addSphere(ctx, group, 0.55, mats.treeFoliage, eastX + 0.55, 0.98, pz - 0.35, 8, 6, false);
      this.addSphere(ctx, group, 0.52, mats.treeFoliageLight, eastX + 0.55, 0.95, pz + 0.35, 8, 6, false);
    }

    // "PARK ONE" serif signage centered on crisp white cornice above the lobby
    this.addPlane(ctx, group, 5.2, 0.96, parkOneSignMat, eastX + 0.42, groundH + 0.22, 0, Math.PI / 2);

    // Twin symmetrical white side parking portals extending 3.6 m north (-Z) & south (+Z)
    // each topped by a dark-wood open pergola trellis & black metal balustrade
    for (const zDir of [-1, 1] as const) {
      const portalZ = zDir * (hd + 1.8);
      // White masonry portal wall
      this.addBox(ctx, group, 1.4, groundH, 3.8, mats.alNoorWhiteCladding, eastX - 0.1, groundH / 2, portalZ);
      this.addBox(ctx, group, 1.5, 3.25, 2.75, mats.darkSteel, eastX - 0.08, 1.62, portalZ, false);
      // Black metal terrace railing above portal
      this.addBox(ctx, group, 0.12, 0.95, 3.6, mats.darkIronLattice, eastX + 0.54, groundH + 0.52, portalZ, false);
      // Dark-wood open pergola posts & crossbeams
      for (const pz of [portalZ - 1.55, portalZ + 1.55]) {
        this.addBox(ctx, group, 0.16, 2.65, 0.16, mats.palmTeakWood, eastX + 0.48, groundH + 1.32, pz, false);
      }
      this.addBox(ctx, group, 1.25, 0.16, 3.65, mats.palmTeakWood, eastX - 0.05, groundH + 2.62, portalZ, false);
      for (let slat = -1.4; slat <= 1.45; slat += 0.48) {
        this.addBox(ctx, group, 1.35, 0.12, 0.12, mats.palmTeakWood, eastX - 0.05, groundH + 2.74, portalZ + slat, false);
      }
    }

    // Levels 1–2 (Brick Hero Zone): two oversized double-height black-mullioned loft windows
    // resting on a crisp white stone sill, flanked by narrow recessed brick balconies with iron rails
    this.addBox(ctx, group, 0.36, 0.26, 8.8, mats.alNoorWhiteCladding, eastX + 0.12, groundH + 1.05, 0, false);
    for (const lz of [-2.1, 2.1]) {
      this.addPlane(ctx, group, 3.25, 4.85, loftWindowMat, eastX + 0.08, groundH + 3.62, lz, Math.PI / 2);
      // White stone header lintel
      this.addBox(ctx, group, 0.28, 0.22, 3.45, mats.alNoorWhiteCladding, eastX + 0.1, groundH + 6.12, lz, false);
    }
    // Narrow flanking recessed balconies on Levels 1 & 2 with black wrought-iron railings
    for (const zDir of [-1, 1] as const) {
      const bz = zDir * 5.6;
      for (const bY of [groundH + 1.45, groundH + 4.55]) {
        this.addBox(ctx, group, 0.85, 0.18, 2.35, mats.alNoorWhiteCladding, eastX + 0.35, bY - 1.25, bz, false);
        this.addBox(ctx, group, 0.1, 0.98, 2.3, mats.darkIronLattice, eastX + 0.74, bY - 0.68, bz, false);
        this.addBox(ctx, group, 0.14, 2.25, 1.75, mats.carGlass, eastX + 0.04, bY - 0.05, bz, false);
      }
    }

    // Levels 3–6 (Cream-Ivory Upper Zone): tall black-framed mullioned windows & projecting white ledges
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + brickH + f * upperFloorH + 1.55;
      if (f === 2) {
        // Intermediate classical white cornice ledge
        this.addBox(ctx, group, W + 0.18, 0.26, D + 0.24, mats.alNoorWhiteCladding, 0, fy - 1.48, 0, false);
      }

      // East (+X) front: 4 tall black-mullioned windows
      for (const wz of [-5.2, -1.9, 1.9, 5.2]) {
        this.addBox(ctx, group, 0.2, 2.05, 2.05, mats.palmBlackSteel, eastX + 0.04, fy + 0.08, wz, false);
        this.addBox(ctx, group, 0.22, 1.85, 1.82, mats.alGurgWindowBrown, eastX + 0.06, fy + 0.08, wz, false);
        this.addBox(ctx, group, 0.28, 0.14, 2.25, mats.alNoorWhiteCladding, eastX + 0.09, fy - 0.98, wz, false);
      }
    }

    // ==================== NORTH (-Z) & SOUTH (+Z) LONG ELEVATIONS (W = 46.7 m) ====================
    const sideXs = [-19.2, -12.8, -6.4, 0, 6.4, 12.8, 19.2];
    for (const zDir of [-1, 1] as const) {
      const zFace = zDir * (hd - 0.2);
      // Brick levels 1–2 loft windows along sides
      for (const wx of sideXs) {
        for (const by of [groundH + 1.65, groundH + 4.75]) {
          this.addBox(ctx, group, 2.25, 1.85, 0.18, mats.palmBlackSteel, wx, by, zFace + zDir * 0.04, false);
          this.addBox(ctx, group, 2.05, 1.68, 0.2, mats.alGurgWindowBrown, wx, by, zFace + zDir * 0.06, false);
        }
      }
      // Ivory levels 3–6 windows along sides
      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + brickH + f * upperFloorH + 1.55;
        for (const wx of sideXs) {
          this.addBox(ctx, group, 2.35, 1.85, 0.18, mats.palmBlackSteel, wx, fy + 0.06, zFace + zDir * 0.04, false);
          this.addBox(ctx, group, 2.15, 1.68, 0.2, mats.alGurgWindowBrown, wx, fy + 0.06, zFace + zDir * 0.06, false);
          this.addBox(ctx, group, 2.55, 0.14, 0.24, mats.alNoorWhiteCladding, wx, fy - 0.9, zFace + zDir * 0.07, false);
        }
      }
    }

    // ==================== WEST (-X) REAR ELEVATION ====================
    const westX = -hw + 0.3;
    for (let f = 0; f < upperFloors + 2; f++) {
      const fy = groundH + f * 3.1 + 1.55;
      for (const wz of [-4.4, 0, 4.4]) {
        this.addBox(ctx, group, 0.18, 1.75, 2.2, mats.alGurgWindowBrown, westX - 0.05, fy, wz, false);
      }
    }
  }
}
