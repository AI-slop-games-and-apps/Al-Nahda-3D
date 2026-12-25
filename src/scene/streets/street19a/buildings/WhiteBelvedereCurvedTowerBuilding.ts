import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St East — 11-Story Crisp White Curved-Balcony & Rooftop-Belvedere Tower
 * Located immediately north of Sandy-Beige Blue-Glass Spine Tower & south of the service crosswalk lane (Photo 7 & Photo 13).
 *
 * Photo-matched architecture:
 * - Crisp gleaming bright-white stucco facade with neat horizontal reveal score joints
 * - Two full-height projecting square corner window towers (NW & SW) with vertical columns of
 *   4-pane green-tinted windows recessed inside warm-taupe/beige vertical spandrel channels
 * - Iconic rooftop open-pier colonnade belvedere turrets crowning BOTH corner towers (4 tall
 *   framed rectangular cutouts per side — unmistakable in Photos 7 & 8!)
 * - Sweeping recessed central bay of 8 stacked convex-curved warm cream-beige balconies with
 *   slender white horizontal tubular metal railings
 * - Ground-floor warm brown travertine base plinth + open white-columned undercroft driveway
 *   parking entry on the South flank (with a parked silver sedan tucked inside, Photo 7!)
 */
export class WhiteBelvedereCurvedTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_white_belvedere_tower',
    name: 'White Curved-Balcony Belvedere Tower (19A St)',
    godotSlug: 'street19a_white_belvedere_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '11-story bright-white residential tower on 19A St featuring twin projecting square corner towers crowned by open-pier rooftop belvedere lanterns, a recessed column of 8 sweeping curved cream balconies with white horizontal railings, vertical green-tinted windows in taupe spandrel strips, and a ground-level undercroft parking portal.',
    position: { x: -131.5, y: 0, z: 613.5 },
    rotationY: 0.0372,
    bounds: { x: 44.0, y: 37.8, z: 26.5 },
    focusCamera: { x: -178.0, y: 12.5, z: 618.0 },
    focusTarget: { x: -131.5, y: 16.0, z: 613.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 44.0;
    const d = 26.5;
    const hw = w * 0.5; // 22.0
    const hd = d * 0.5; // 13.25
    const fx = -hw; // West face overlooking 19A St

    // Ground stone promenade apron
    this.addBox(ctx, group, w + 1.0, 0.24, d + 1.0, m.brickSidewalk, 0, 0.12, 0, false);

    // Crisp horizontal-scored bright white stucco texture (Photo 7!)
    const scoredWhiteStuccoMat = ctx.signage.getOrCreate('white_belvedere_scored_stucco_v1', {
      width: 256,
      height: 512,
      roughness: 0.62,
      repeatX: 2,
      repeatY: 3,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5f4ef';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(180,174,164,0.34)';
        for (let y = 0; y < ch; y += 32) {
          c.fillRect(0, y, cw, 2);
        }
        c.fillStyle = 'rgba(255,255,255,0.4)';
        for (let y = 2; y < ch; y += 32) {
          c.fillRect(0, y, cw, 1.5);
        }
      },
    });

    // =========================================================================
    // 1. GROUND-LEVEL TRAVERTINE PLINTH & UNDERCROFT PARKING BAY (Photo 7!)
    // =========================================================================
    const baseH = 4.35;
    // Recessed dark undercroft parking cavity on SW/South flank + travertine plinth on West
    this.addBox(ctx, group, w - 3.6, baseH, d - 1.2, m.kallosBrownStone, 1.6, 0.24 + baseH * 0.5, 0, true);
    // Crisp white ground-floor entrance overhang & undercroft support piers on South flank (Photo 7 bottom-right!)
    this.addBox(ctx, group, 14.0, 3.85, 6.2, m.trioDarkGranite, fx + 10.5, 2.15, hd - 3.6, false);
    this.addBox(ctx, group, 16.5, 0.45, 7.2, scoredWhiteStuccoMat, fx + 9.5, 4.35, hd - 3.2, true);
    for (const px of [fx + 2.2, fx + 11.2, fx + 17.5]) {
      this.addBox(ctx, group, 0.85, 4.2, 0.85, scoredWhiteStuccoMat, px, 2.34, hd - 0.65, true);
    }
    // Low white compound entry walls flanking the undercroft driveway (Photo 7!)
    this.addBox(ctx, group, 0.42, 1.85, 3.2, scoredWhiteStuccoMat, fx + 17.8, 1.16, hd + 0.9, false);
    this.addBox(ctx, group, 3.6, 1.65, 0.42, scoredWhiteStuccoMat, fx + 19.6, 1.06, hd + 0.3, false);

    // Parked silver sedan tucked inside the shaded undercroft parking bay (Photo 7!)
    const undercroftCar = ctx.vehicles.createVehicle('sedan_silver');
    undercroftCar.position.set(fx + 8.8, 0.25, hd - 2.4);
    undercroftCar.rotation.y = Math.PI * 0.5;
    undercroftCar.userData.preserveTrueScale = true;
    group.add(undercroftCar);

    // =========================================================================
    // 2. MAIN 9-STORY CRISP WHITE TOWER BODY + TWIN PROJECTING CORNER TOWERS
    // =========================================================================
    const shaftY0 = 4.55;
    const floors = 9;
    const floorH = 3.12;
    const shaftH = floors * floorH + 1.1; // 29.18m -> main roof at 33.73m

    // Main central + east rear residential block
    this.addBox(ctx, group, w - 3.2, shaftH, d - 1.0, scoredWhiteStuccoMat, 1.6, shaftY0 + shaftH * 0.5, 0, true);

    // TWIN PROJECTING SQUARE CORNER TOWERS (NW & SW, Photo 7!)
    const turretW = 4.6;
    const turretD = 5.4;
    const turretX = fx + turretW * 0.5;
    const turretZPositions = [-hd + turretD * 0.5, hd - turretD * 0.5] as const;

    for (const tz of turretZPositions) {
      // Full-height crisp white corner tower shaft (extends from ground to belvedere crown)
      this.addBox(ctx, group, turretW, shaftH + baseH, turretD, scoredWhiteStuccoMat, turretX, 0.24 + (shaftH + baseH) * 0.5, tz, true);

      // Recessed warm-taupe/beige vertical spandrel channel + green-tinted 4-pane windows on West face
      this.addBox(ctx, group, 0.26, shaftH - 0.8, 2.25, m.p557SandBeige, fx - 0.04, shaftY0 + shaftH * 0.5, tz, false);
      for (let f = 0; f < floors; f++) {
        const fy = shaftY0 + 1.6 + f * floorH;
        this.addBox(ctx, group, 0.22, 1.68, 1.92, m.damasWindowGreen, fx - 0.12, fy, tz, false);
        // White 4-pane window mullions
        this.addBox(ctx, group, 0.25, 1.7, 0.09, m.alNoorWhiteCladding, fx - 0.14, fy, tz, false);
        this.addBox(ctx, group, 0.25, 0.09, 1.94, m.alNoorWhiteCladding, fx - 0.14, fy, tz, false);
      }

      // ICONIC ROOFTOP OPEN-PIER COLONNADE BELVEDERE LANTERN (Photo 7 & Photo 8!)
      const belvY0 = shaftY0 + shaftH;
      const belvH = 3.15;
      // Molded cornice ledge beneath belvedere
      this.addBox(ctx, group, turretW + 0.55, 0.36, turretD + 0.55, scoredWhiteStuccoMat, turretX, belvY0 + 0.18, tz, true);
      // Dark interior cavity behind the open belvedere colonnade
      this.addBox(ctx, group, turretW - 0.9, belvH - 0.3, turretD - 0.9, m.trioDarkGranite, turretX, belvY0 + 0.36 + belvH * 0.5, tz, false);
      // Crisp corner & intermediate piers creating 3–4 rectangular open-sky bays per side!
      for (const lz of [-turretD * 0.44, -turretD * 0.15, turretD * 0.15, turretD * 0.44]) {
        this.addBox(ctx, group, 0.46, belvH, 0.46, scoredWhiteStuccoMat, fx + 0.24, belvY0 + 0.36 + belvH * 0.5, tz + lz, true);
        this.addBox(ctx, group, 0.46, belvH, 0.46, scoredWhiteStuccoMat, fx + turretW - 0.24, belvY0 + 0.36 + belvH * 0.5, tz + lz, true);
      }
      for (const lx of [-turretW * 0.16, turretW * 0.16]) {
        this.addBox(ctx, group, 0.46, belvH, 0.46, scoredWhiteStuccoMat, turretX + lx, belvY0 + 0.36 + belvH * 0.5, tz - turretD * 0.44, true);
        this.addBox(ctx, group, 0.46, belvH, 0.46, scoredWhiteStuccoMat, turretX + lx, belvY0 + 0.36 + belvH * 0.5, tz + turretD * 0.44, true);
      }
      // Belvedere flat roof entablature & projecting coping cornice
      this.addBox(ctx, group, turretW + 0.35, 0.48, turretD + 0.35, scoredWhiteStuccoMat, turretX, belvY0 + 0.36 + belvH + 0.22, tz, true);
      this.addBox(ctx, group, turretW + 0.65, 0.24, turretD + 0.65, m.p557SandBeige, turretX, belvY0 + 0.36 + belvH + 0.54, tz, false);
    }

    // =========================================================================
    // 3. SWEEPING RECESSED CENTRAL CURVED CREAM-BEIGE BALCONIES (8 FLOORS, Photo 7!)
    // =========================================================================
    const curveSpanZ = d - turretD * 2; // 15.7 m
    const curveR = curveSpanZ * 0.5; // 7.85 m
    // Smooth convex-curved cream balcony floor slab + 3 thin horizontal white tubular railings!
    const balcSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curveR, curveR, 0.48, 22, 1, false, Math.PI, Math.PI),
    );
    balcSlabGeo.scale(0.32, 1, 1);

    const balcRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curveR + 0.05, curveR + 0.05, 0.075, 22, 1, true, Math.PI, Math.PI),
    );
    balcRailGeo.scale(0.32, 1, 1);

    for (let f = 0; f < 8; f++) {
      const fy = shaftY0 + 1.55 + f * floorH;
      // Recessed shaded cream-beige balcony alcove backing & glass doors
      this.addBox(ctx, group, 0.6, 2.55, curveSpanZ - 0.6, m.jawaherSandStucco, fx + 3.0, fy, 0, false);
      for (const dz of [-4.2, 0, 4.2]) {
        this.addBox(ctx, group, 0.22, 2.18, 2.6, m.damasWindowGreen, fx + 2.65, fy - 0.1, dz, false);
      }

      // Sweeping curved cream-beige balcony deck
      const slab = new THREE.Mesh(balcSlabGeo, m.p557SandBeige);
      slab.position.set(fx + 2.7, fy - 1.12, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      // 4 crisp white horizontal tubular metal balcony rails (matches Photo 7!)
      for (const rOff of [-0.72, -0.48, -0.24, 0.0]) {
        const rail = new THREE.Mesh(balcRailGeo, m.alNoorWhiteCladding);
        rail.position.set(fx + 2.7, fy + rOff, 0);
        group.add(rail);
      }
      // Subtle vertical railing stanchion posts along the curve
      for (let i = 1; i <= 5; i++) {
        const theta = Math.PI + (i / 6) * Math.PI;
        const px = fx + 2.7 + Math.sin(theta) * curveR * 0.32;
        const pz = Math.cos(theta) * curveR;
        this.addBox(ctx, group, 0.06, 0.92, 0.06, m.alNoorWhiteCladding, px, fy - 0.42, pz, false);
      }
    }

    // Curved top parapet arch & white roof guardrail crowning the central balcony bay
    const crownSlab = new THREE.Mesh(balcSlabGeo, m.p557SandBeige);
    crownSlab.position.set(fx + 2.7, shaftY0 + shaftH - 0.4, 0);
    crownSlab.castShadow = true;
    group.add(crownSlab);
    const crownRail = new THREE.Mesh(balcRailGeo, m.alNoorWhiteCladding);
    crownRail.position.set(fx + 2.7, shaftY0 + shaftH + 0.35, 0);
    group.add(crownRail);

    // =========================================================================
    // 4. SOUTH, NORTH & REAR FLANK ELEVATIONS (Photo 7 right side!)
    // =========================================================================
    // Recessed taupe vertical window column + side recessed balcony stack on South & North flanks
    for (const side of [-1, 1] as const) {
      const sz = side * (hd - 0.45);
      // Vertical taupe spandrel strip on rear-mid flank
      this.addBox(ctx, group, 2.4, shaftH - 1.0, 0.24, m.p557SandBeige, fx + 15.2, shaftY0 + shaftH * 0.5, sz, false);
      for (let f = 0; f < floors; f++) {
        const fy = shaftY0 + 1.6 + f * floorH;
        // Small service window near front-mid shaft
        this.addBox(ctx, group, 0.9, 1.15, 0.22, m.trioDarkGranite, fx + 10.6, fy, sz, false);
        // Full 4-pane green window inside taupe channel
        this.addBox(ctx, group, 2.0, 1.65, 0.22, m.damasWindowGreen, fx + 15.2, fy, sz + side * 0.08, false);
        this.addBox(ctx, group, 0.09, 1.68, 0.25, m.alNoorWhiteCladding, fx + 15.2, fy, sz + side * 0.1, false);
        // Rear side recessed balconies (x = +2..+18)
        if (f < 8) {
          this.addBox(ctx, group, 14.0, 0.26, 1.1, m.p557SandBeige, 9.5, fy - 1.12, sz + side * 0.25, false);
          this.addBox(ctx, group, 13.4, 0.08, 0.08, m.alNoorWhiteCladding, 9.5, fy - 0.22, sz + side * 0.72, false);
          this.addBox(ctx, group, 13.4, 0.08, 0.08, m.alNoorWhiteCladding, 9.5, fy - 0.56, sz + side * 0.72, false);
          for (const bx of [4.2, 9.5, 14.8]) {
            this.addBox(ctx, group, 2.4, 1.95, 0.2, m.damasWindowGreen, bx, fy, sz - side * 0.12, false);
          }
        }
      }
    }

    // Rear East (+X) windows
    for (let f = 0; f < floors; f++) {
      const fy = shaftY0 + 1.6 + f * floorH;
      for (const ez of [-8.0, -2.5, 2.5, 8.0]) {
        this.addBox(ctx, group, 0.22, 1.55, 2.1, m.damasWindowGreen, hw - 0.02, fy, ez, false);
      }
    }

    // Main rooftop parapet wall & HVAC headhouse
    const mainRoofY = shaftY0 + shaftH;
    this.addBox(ctx, group, w - 2.6, 1.05, d - 0.6, scoredWhiteStuccoMat, 1.5, mainRoofY + 0.52, 0, true);
    this.addBox(ctx, group, 11.5, 2.4, 9.2, scoredWhiteStuccoMat, 6.0, mainRoofY + 1.2, 0, true);
  }
}
