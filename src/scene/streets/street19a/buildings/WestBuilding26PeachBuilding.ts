import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West — Building 26 (5-Story G+4 Warm Apricot-Peach & Cream-Ivory Residence)
 * (OSM way 377464277 — architectural sister to Building 24 immediately to its north)
 *
 * Dec 2025 Street View verified details:
 * - 5 stories (G+4, height ~18.0 m), warm apricot-peach stucco with crisp cantilevered cream-ivory
 *   outer vertical corner towers featuring horizontal rustication grooves & 5 roof parapet slots.
 * - East (+X, 19A St front, D = 24.01 m):
 *   - Outer proud cream-ivory corner towers (Floors 1–4) cantilevered forward over the grooved peach ground base.
 *   - Narrow inner apricot-peach window strips with the signature 3 recessed square shadow-box indentations
 *     under the Floor 1 window sill.
 *   - Wide central rectangular projecting balconies with reflective blue-tinted glass balustrades & silver
 *     handrails, split down the center by a crisp cream-peach vertical pier.
 *   - Ground floor: recessed central lobby flanked by twin open flat-lintel drive-through parking tunnels
 *     (black/white curbs, yellow lane arrows, red/white boom barriers), south peach courtyard wall with
 *     white donation/utility kiosk meeting SK Tower's portal, and north peach wall with white louvered
 *     double utility doors meeting Building 24's butter-yellow louvered wall.
 */
export class WestBuilding26PeachBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_bldg_26_peach',
    name: 'Building 26 (19A St West Apricot-Peach)',
    godotSlug: 'street19a_west_bldg_26_peach',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story (G+4) warm apricot-peach and cream-ivory sister building to Building 24 on 19A St West featuring cantilevered cream-ivory corner towers with roof parapet slots, triple shadow-box accents below Floor 1 windows, blue-tinted glass rectangular balconies, twin open flat-lintel parking tunnels, and louvered utility courtyard walls.',
    position: { x: -212.38, y: 0, z: 277.11 },
    rotationY: 0.0303,
    bounds: { x: 21.11, y: 18.2, z: 24.01 },
    focusCamera: { x: -176.0, y: 8.5, z: 277.11 },
    focusTarget: { x: -212.38, y: 9.0, z: 277.11 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 21.11;
    const D = 24.01;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.45;
    const upperFloors = 4;
    const floorH = 3.05;
    const totalH = groundH + upperFloors * floorH; // 16.65 m
    const eastX = hw - 0.4;
    const coreRecessX = eastX - 0.9;

    // Horizontally grooved warm apricot-peach ground base texture (Photos 1, 3, 5)
    const groovedPeachMat = ctx.signage.getOrCreate('west_bldg_26_v2_grooved_peach', {
      width: 256,
      height: 256,
      repeatX: 2,
      repeatY: 1,
      roughness: 0.85,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = '#e2be94';
        c.fillRect(0, 0, w, h);
        for (let y = 24; y < h; y += 34) {
          c.fillStyle = 'rgba(130, 92, 54, 0.28)';
          c.fillRect(0, y, w, 3);
          c.fillStyle = 'rgba(255, 245, 232, 0.25)';
          c.fillRect(0, y + 3, w, 2);
        }
      },
    });

    // Smooth cream-ivory stucco with subtle horizontal floor rustication lines for outer corner towers
    const creamTowerMat = ctx.signage.getOrCreate('west_bldg_26_v2_cream_tower', {
      width: 256,
      height: 512,
      roughness: 0.84,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = '#e7dac6';
        c.fillRect(0, 0, w, h);
        for (let y = 32; y < h; y += 64) {
          c.fillStyle = 'rgba(148, 128, 102, 0.22)';
          c.fillRect(0, y, w, 2);
        }
      },
    });

    // Crisp dark-blue-tinted split rectangular window texture
    const blueSplitWinMat = ctx.signage.getOrCreate('west_bldg_26_v2_split_win', {
      width: 192,
      height: 160,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xffe4b5,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.4,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#22476b');
        grad.addColorStop(0.5, '#3b6d96');
        grad.addColorStop(1, '#1a3652');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#e5e7eb';
        c.lineWidth = 10;
        c.strokeRect(5, 5, w - 10, h - 10);
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(w / 2, 0);
        c.lineTo(w / 2, h);
        c.stroke();
      },
    });

    // White charity/utility kiosk box standing in front of south courtyard wall (Photo 1 & 3)
    const charityBoxMat = ctx.signage.getOrCreate('west_bldg_26_v2_charity_box', {
      width: 128,
      height: 160,
      draw: (c, w, h) => {
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 6;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = '#334155';
        c.fillRect(20, 26, w - 40, 22);
        c.fillStyle = '#be123c';
        c.beginPath();
        c.arc(w / 2, 96, 22, 0, Math.PI * 2);
        c.fill();
      },
    });

    // ==================== MAIN MASSING (G + 4 = 5 STORIES) ====================
    // Recessed ground-floor rear structural core (behind the 7.5 m deep twin open parking tunnels)
    const tunnelDepth = 7.2;
    const rearGroundW = W - tunnelDepth - 0.5;
    this.addBox(ctx, group, rearGroundW, groundH, D - 0.35, groovedPeachMat, -hw + 0.3 + rearGroundW / 2, groundH / 2, 0);

    // Ground floor front piers separating lobby, twin parking tunnels, and outer corners
    // Outer corners (z = ±10.0)
    for (const side of [-1, 1] as const) {
      this.addBox(
        ctx,
        group,
        tunnelDepth + 0.2,
        groundH,
        4.2,
        groovedPeachMat,
        eastX - (tunnelDepth + 0.2) / 2,
        groundH / 2,
        side * 9.85,
      );
    }
    // Center recessed lobby block (z ∈ [-2.4, +2.4])
    this.addBox(
      ctx,
      group,
      tunnelDepth - 0.65,
      groundH,
      4.9,
      groovedPeachMat,
      eastX - 0.65 - (tunnelDepth - 0.65) / 2,
      groundH / 2,
      0,
    );
    // Flat continuous lintel header spanning above twin open parking tunnels
    this.addBox(ctx, group, 0.95, 0.85, D - 0.25, groovedPeachMat, eastX - 0.45, groundH - 0.42, 0);

    // Upper 4-story recessed structural core (allows true recessed balcony alcoves)
    const upperCoreW = W - 1.3;
    this.addBox(
      ctx,
      group,
      upperCoreW,
      totalH - groundH,
      D - 0.4,
      mats.apricotPeachStucco,
      -hw + 0.4 + upperCoreW / 2,
      groundH + (totalH - groundH) / 2,
      0,
    );

    // Roof crown parapet, coping & low rooftop service room
    this.addBox(ctx, group, W - 0.45, 0.85, D - 0.2, mats.apricotPeachStucco, -0.1, totalH + 0.42, 0);
    this.addBox(ctx, group, W - 0.15, 0.22, D + 0.1, mats.damasIvoryStucco, -0.1, totalH + 0.92, 0);
    this.addBox(ctx, group, 6.8, 1.55, 7.0, mats.apricotPeachStucco, -2.2, totalH + 0.78, 0);
    this.addBox(ctx, group, W - 1.8, 0.16, D - 1.6, mats.rooftopConcrete, -0.1, totalH + 0.08, 0, false);

    // ==================== EAST (+X) GROUND FLOOR: LOBBY, TWIN TUNNELS & COURTYARD WALLS ====================
    // Recessed central glass lobby + entry steps
    this.addBox(ctx, group, 0.22, 3.1, 3.4, mats.trioBlueGlass, eastX - 0.6, 1.85, 0, false);
    this.addBox(ctx, group, 0.7, 0.3, 3.8, mats.curbstone, eastX - 0.25, 0.15, 0, false);

    // Twin open flat-lintel drive-through parking tunnels (z = ±5.05, recessed dark tunnels + red/white boom barriers)
    for (const side of [-1, 1] as const) {
      const pz = side * 5.05;
      // Asphalt floor & ceiling inside tunnel
      this.addBox(ctx, group, tunnelDepth, 0.06, 4.9, mats.asphalt, eastX - tunnelDepth / 2, 0.04, pz, false);
      this.addBox(ctx, group, tunnelDepth, 0.35, 4.9, mats.darkSteel, eastX - tunnelDepth / 2, 3.52, pz, false);
      this.addBox(ctx, group, 0.25, 3.55, 4.9, mats.darkSteel, eastX - tunnelDepth + 0.1, 1.78, pz, false);
      // Black/white striped curbs lining the driveway edge
      for (const cz of [pz - 2.32, pz + 2.32]) {
        this.addBox(ctx, group, tunnelDepth, 0.14, 0.24, mats.curbstone, eastX - tunnelDepth / 2, 0.07, cz, false);
      }
      // Red/white boom barrier inside tunnel
      this.addBox(ctx, group, 0.26, 0.92, 0.26, mats.barrierRed, eastX - 0.55, 0.46, pz + side * 1.95, false);
      this.addBox(ctx, group, 0.08, 0.08, 3.4, mats.barrierWhite, eastX - 0.55, 0.86, pz, false);
      for (const off of [-1.1, -0.35, 0.4, 1.15]) {
        this.addBox(ctx, group, 0.09, 0.09, 0.3, mats.barrierRed, eastX - 0.55, 0.86, pz + off, false);
      }
    }

    // South (+Z) peach horizontal-grooved courtyard wall (5.05 m south to meet SK Tower's north portal — Photo 1 & 3!)
    const southSpan = 5.05;
    this.addBox(ctx, group, 0.9, groundH - 0.15, southSpan, groovedPeachMat, eastX - 0.45, (groundH - 0.15) / 2, hd + southSpan / 2);
    this.addBox(ctx, group, 1.02, 0.2, southSpan + 0.04, mats.damasIvoryStucco, eastX - 0.45, groundH - 0.06, hd + southSpan / 2, false);
    // White charity/utility donation kiosk box sitting cleanly in front of the south peach courtyard wall (Photo 1!)
    this.addBox(ctx, group, 0.72, 1.55, 1.05, mats.alNoorWhiteCladding, eastX + 0.42, 0.78, hd + southSpan - 1.15);
    this.addPlane(ctx, group, 0.92, 1.4, charityBoxMat, eastX + 0.79, 0.78, hd + southSpan - 1.15, Math.PI / 2);

    // North (-Z) peach courtyard wall with tall white louvered double utility doors (2.82 m north to meet Building 24 — Photo 5!)
    const northSpan = 2.82;
    this.addBox(ctx, group, 0.9, groundH - 0.15, northSpan, groovedPeachMat, eastX - 0.45, (groundH - 0.15) / 2, -(hd + northSpan / 2));
    this.addBox(ctx, group, 1.02, 0.2, northSpan + 0.04, mats.damasIvoryStucco, eastX - 0.45, groundH - 0.06, -(hd + northSpan / 2), false);
    // Tall white louvered utility doors on both outer north ground pier and north courtyard wall (Photo 5!)
    this.addBox(ctx, group, 0.16, 2.85, 2.35, mats.louverDoor, eastX + 0.06, 1.48, -9.85, false);
    this.addBox(ctx, group, 0.16, 2.85, 2.4, mats.louverDoor, eastX + 0.06, 1.48, -(hd + northSpan / 2), false);

    // ==================== EAST (+X) UPPER 4 FLOORS: CREAM CORNER TOWERS, SHADOW-BOXES & BLUE-GLASS BALCONIES ====================
    // Twin proud cantilevered cream-ivory vertical corner towers (z = ±10.2, projecting +0.58 m proud of ground base!)
    const towerH = totalH - groundH + 1.25;
    for (const side of [-1, 1] as const) {
      const tz = side * 10.2;
      this.addBox(ctx, group, 1.5, towerH, 3.55, creamTowerMat, coreRecessX + 0.75, groundH + towerH / 2, tz);
      // Crisp top cornice + 5 vertical recessed slot reliefs at the very top of each corner tower (Photos 3 & 5!)
      const crownY = groundH + towerH;
      this.addBox(ctx, group, 1.66, 0.22, 3.72, mats.damasIvoryStucco, coreRecessX + 0.75, crownY + 0.08, tz, false);
      for (let slot = -2; slot <= 2; slot++) {
        this.addBox(ctx, group, 0.08, 0.34, 0.18, mats.apricotPeachStucco, coreRecessX + 1.52, crownY - 0.34, tz + slot * 0.52, false);
      }
      // Split blue rectangular windows on Floors 1–4
      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + f * floorH + 1.52;
        this.addPlane(ctx, group, 1.92, 1.48, blueSplitWinMat, coreRecessX + 1.52, fy + 0.08, tz, Math.PI / 2);
      }
    }

    // Inner narrow apricot-peach window strips (z = ±7.15) with signature 3 recessed square shadow-boxes below Floor 1!
    for (const side of [-1, 1] as const) {
      const wz = side * 7.15;
      this.addBox(ctx, group, 0.92, totalH - groundH + 0.75, 2.55, mats.apricotPeachStucco, coreRecessX + 0.46, groundH + (totalH - groundH + 0.75) / 2, wz);
      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + f * floorH + 1.52;
        this.addPlane(ctx, group, 1.62, 1.38, blueSplitWinMat, coreRecessX + 0.94, fy + 0.08, wz, Math.PI / 2);
        // Signature 3 small recessed square shadow-box indentations directly below the Floor 1 window sill (Photo 3!)
        if (f === 0) {
          for (const sz of [-0.52, 0, 0.52]) {
            this.addBox(ctx, group, 0.08, 0.28, 0.28, mats.saeedBrownPier, coreRecessX + 0.94, fy - 0.92, wz + sz, false);
          }
        }
      }
    }

    // Central crisp cream-peach vertical pier splitting the wide rectangular blue-glass balconies
    this.addBox(
      ctx,
      group,
      1.55,
      totalH - groundH + 0.95,
      0.85,
      mats.damasIvoryStucco,
      coreRecessX + 0.78,
      groundH + (totalH - groundH + 0.95) / 2,
      0,
    );

    // Wide central rectangular projecting balconies with reflective blue-tinted glass balustrades (Floors 1–4)
    for (let f = 0; f < upperFloors; f++) {
      const slabY = groundH + f * floorH;
      const fy = slabY + 1.52;
      for (const side of [-1, 1] as const) {
        const bz = side * 3.12;
        const bw = 5.35;
        // Crisp thick warm peach-cream projecting balcony slab
        this.addBox(ctx, group, 1.52, 0.34, bw + 0.16, mats.damasIvoryStucco, coreRecessX + 0.76, slabY + 0.17, bz, false);
        // Reflective blue-tinted glass balustrade + silver aluminum posts & top handrail
        this.addBox(ctx, group, 0.1, 0.98, bw, mats.trioBlueGlass, coreRecessX + 1.46, slabY + 0.34 + 0.49, bz, false);
        this.addBox(ctx, group, 0.13, 0.07, bw + 0.06, mats.trioAluminum, coreRecessX + 1.46, slabY + 0.34 + 0.99, bz, false);
        for (const postOff of [-bw / 2 + 0.1, 0, bw / 2 - 0.1]) {
          this.addBox(ctx, group, 0.12, 1.0, 0.08, mats.trioAluminum, coreRecessX + 1.46, slabY + 0.34 + 0.5, bz + postOff, false);
        }
        // Recessed balcony sliding glass doors
        this.addPlane(ctx, group, bw - 1.1, 2.18, blueSplitWinMat, coreRecessX + 0.04, fy - 0.1, bz, Math.PI / 2);
      }
    }
    // Clean projecting horizontal roof brow spanning across central balconies above Floor 4
    this.addBox(ctx, group, 1.45, 0.34, 11.6, mats.damasIvoryStucco, coreRecessX + 0.72, totalH + 0.17, 0);

    // ==================== NORTH (-Z), SOUTH (+Z) & WEST (-X) ELEVATIONS ====================
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.52;
      for (const zDir of [-1, 1] as const) {
        const zFace = zDir * (hd - 0.2);
        const rotY = zDir > 0 ? 0 : Math.PI;
        for (const wx of [-6.0, 0, 6.0]) {
          this.addPlane(ctx, group, 2.15, 1.42, blueSplitWinMat, wx, fy + 0.08, zFace + zDir * 0.05, rotY);
        }
      }
      const westX = -hw + 0.4;
      for (const wz of [-8.0, -2.8, 2.8, 8.0]) {
        this.addPlane(ctx, group, 2.2, 1.42, blueSplitWinMat, westX - 0.05, fy + 0.08, wz, -Math.PI / 2);
      }
    }
  }
}
