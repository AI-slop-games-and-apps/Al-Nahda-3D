import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St East — VIVA Supermarket Pavilion, Open Sandy Parking Plaza & RTA Bus Shelter,
 * and Setback 10-Story Cream Sloped-Gable Curved-Balcony Residence
 * Located immediately south of Nawaes Market Tower (32 St) and north of Al Madeena Tower (Photos 2, 4, & 6).
 *
 * Photo-matched architecture & urban layering:
 * 1. Front-North Open Sandy/Gravel Parking Plaza (`z ∈ [-21, -1]`):
 *    - Sunlit compacted desert gravel/sand open lot creating the iconic visual opening to the setback residence
 *    - Red-brick sidewalk edge along 19A St with white bollards
 *    - Authentic Dubai RTA Bus Shelter (dark bronze aluminum frame, glass rear/side panels, warm timber bench)
 *    - Parked cream/white Dubai taxi cab near the back of the sandy lot (Photos 2 & 4!)
 * 2. Front-South Standalone 1-Story `VIVA Supermarket` Pavilion (`z ∈ [+1.5, +20.2]`):
 *    - Bold charcoal-black roof fascia with white `FRESHER. CHEAPER. BETTER.` lettering
 *    - Flanking bright crimson-red square brand blocks: `VIVA` (North corner) & `فيفا` (South corner)
 *    - Blue-slate window wraps emblazoned with `ALWAYS THE CHEAPEST` & giant bright-yellow checkmarks (`✓`)
 *    - Recessed red-accented central automatic sliding glass entrance
 * 3. Setback 10-Story Cream Sloped-Gable Curved-Balcony Residence (`x ∈ [+2.5, +22.5]`):
 *    - Warm pale-ivory stucco tower with twin dramatic sloped/angled gable roof parapets
 *    - Twin full-height arched emerald-green glass stairwell bays with rounded cream arches
 *    - 3 rhythmic vertical stacks of warm caramel-ochre curved balconies with crisp cream railings
 *    - Low dark-grey NW ground-floor retail corner block with green-and-white `TODAY'S RESTAURANT` fascia (Photo 6!)
 */
export class VivaPlazaResidenceBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_viva_plaza_residence',
    name: 'VIVA Supermarket Plaza, RTA Shelter & Sloped-Gable Residence (19A St)',
    godotSlug: 'street19a_viva_plaza_residence',
    street: 'street19a',
    category: 'building',
    summary:
      'Layered 19A St urban block south of Nawaes Market combining an open sandy parking plaza with a dark-bronze RTA bus shelter, the standalone 1-story VIVA Supermarket pavilion (red VIVA/فيفا corner squares, charcoal FRESHER. CHEAPER. BETTER. fascia, yellow checkmark graphics), and the setback 10-story cream sloped-gable curved-balcony residence with Today’s Restaurant corner annex.',
    position: { x: -135.5, y: 0, z: 477.0 },
    rotationY: 0.0372,
    bounds: { x: 46.0, y: 36.0, z: 42.0 },
    focusCamera: { x: -178.0, y: 11.0, z: 478.0 },
    focusTarget: { x: -135.5, y: 12.5, z: 477.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 46.0;
    const d = 42.0;
    const hw = w * 0.5; // 23.0
    const hd = d * 0.5; // 21.0
    const fx = -hw; // West edge facing 19A St

    // =========================================================================
    // 1. BUILDING-OWNED SIGNAGE: VIVA SUPERMARKET & TODAY'S RESTAURANT (Photos 4 & 6!)
    // =========================================================================
    const vivaFasciaMat = ctx.signage.getOrCreate('viva_supermarket_fascia_v1', {
      width: 1024,
      height: 192,
      emissiveColor: 0xfef2f2,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        // Charcoal-black main fascia background
        c.fillStyle = '#1f2328';
        c.fillRect(0, 0, cw, ch);

        // Left crimson-red VIVA square plaque
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, 178, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('VIVA', 89, ch * 0.52);

        // Right crimson-red Arabic فيفا square plaque
        c.fillStyle = '#dc2626';
        c.fillRect(cw - 178, 0, 178, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 62px sans-serif';
        c.fillText('فيفا', cw - 89, ch * 0.52);

        // Center crisp bold white slogan
        c.fillStyle = '#f8fafc';
        c.font = '900 46px sans-serif';
        c.fillText('FRESHER. CHEAPER. BETTER.', cw * 0.5, ch * 0.54);
      },
    });

    const vivaWindowCheckMat = ctx.signage.getOrCreate('viva_window_checkmark_v1', {
      width: 512,
      height: 384,
      emissiveColor: 0xfef08a,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.62,
      draw: (c, cw, ch) => {
        // Blue-slate supermarket window wrap
        c.fillStyle = '#3f4956';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#334155';
        c.fillRect(10, 10, cw - 20, ch - 20);

        // White + Bright Yellow "ALWAYS THE CHEAPEST"
        c.fillStyle = '#e2e8f0';
        c.font = '800 36px sans-serif';
        c.textAlign = 'center';
        c.fillText('ALWAYS THE', cw * 0.5, 68);
        c.fillStyle = '#facc15';
        c.font = '900 62px sans-serif';
        c.fillText('CHEAPEST', cw * 0.5, 134);

        // Giant bold bright-yellow VIVA checkmark!
        c.strokeStyle = '#facc15';
        c.lineWidth = 36;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(136, 250);
        c.lineTo(222, 332);
        c.lineTo(392, 178);
        c.stroke();
      },
    });

    const vivaRedSquareMat = ctx.signage.getOrCreate('viva_red_side_square_v1', {
      width: 256,
      height: 256,
      emissiveColor: 0xfca5a5,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 76px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('VIVA', cw * 0.5, ch * 0.52);
      },
    });

    const todaysRestaurantMat = ctx.signage.getOrCreate('viva_todays_restaurant_v1', {
      width: 512,
      height: 128,
      emissiveColor: 0xbbf7d0,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        c.fillStyle = '#27272a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#16a34a';
        c.fillRect(0, ch - 18, cw, 18);
        c.fillStyle = '#4ade80';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText("TODAY'S RESTAURANT", cw * 0.5, ch * 0.44);
      },
    });

    // =========================================================================
    // 2. FRONT-NORTH OPEN SANDY PARKING PLAZA & RTA BUS SHELTER (Photos 2, 4, 6!)
    // =========================================================================
    // Front red-brick sidewalk apron running full length along 19A St
    this.addBox(ctx, group, 5.2, 0.24, d + 0.8, m.brickSidewalk, fx + 2.4, 0.12, 0, false);
    // Open sunlit compacted sandy/gravel parking plaza (North-West quadrant)
    this.addBox(ctx, group, 24.5, 0.2, 23.0, m.p557SandBeige, fx + 15.0, 0.1, -9.5, false);
    // Rear paved ground under VIVA & Setback Residence
    this.addBox(ctx, group, w - 4.0, 0.22, d, m.parkGreyPaver, 2.0, 0.11, 0, false);

    // Authentic Dubai RTA Bus Shelter facing 19A St (x = -20.8, z = -12.8, Photos 2 & 4!)
    const shelter = new THREE.Group();
    shelter.position.set(fx + 2.1, 0.24, -12.8);
    // Dark bronze roof canopy & slim steel posts
    this.addBox(ctx, shelter, 2.35, 0.18, 6.2, m.darkSteel, 0, 2.68, 0, true);
    for (const pz of [-2.85, 0, 2.85]) {
      this.addBox(ctx, shelter, 0.14, 2.68, 0.14, m.darkSteel, 0.95, 1.34, pz, true);
    }
    this.addBox(ctx, shelter, 0.14, 2.68, 0.14, m.darkSteel, -0.95, 1.34, -2.85, true);
    this.addBox(ctx, shelter, 0.14, 2.68, 0.14, m.darkSteel, -0.95, 1.34, 2.85, true);
    // Tinted rear & side glass windbreak panels
    this.addBox(ctx, shelter, 0.08, 2.35, 5.6, m.alNoorCobaltGlass, 0.94, 1.36, 0, false);
    this.addBox(ctx, shelter, 1.82, 2.35, 0.08, m.alNoorCobaltGlass, 0, 1.36, -2.82, false);
    this.addBox(ctx, shelter, 1.82, 2.35, 0.08, m.alNoorCobaltGlass, 0, 1.36, 2.82, false);
    // Warm slatted timber bench inside bus shelter
    this.addBox(ctx, shelter, 0.56, 0.09, 4.4, m.louverDoor, 0.42, 0.56, 0, false);
    this.addBox(ctx, shelter, 0.08, 0.42, 4.4, m.louverDoor, 0.68, 0.84, 0, false);
    for (const lz of [-1.8, 0, 1.8]) {
      this.addBox(ctx, shelter, 0.42, 0.52, 0.08, m.darkSteel, 0.42, 0.26, lz, false);
    }
    group.add(shelter);

    // Sidewalk white bollards flanking the open sandy lot edge (Photo 2!)
    for (const bz of [-18.5, -16.8, -8.5, -5.8, -3.2]) {
      this.addCylinder(ctx, group, 0.09, 0.1, 0.85, m.alNoorWhiteCladding, fx + 4.4, 0.64, bz, 8, false);
    }

    // Parked cream/white Dubai RTA Taxi in the open sandy lot (Photos 2 & 4!)
    const taxi = ctx.vehicles.createVehicle('sedan_beige');
    taxi.position.set(fx + 14.5, 0.2, -16.2);
    taxi.rotation.y = Math.PI * 0.46;
    // Iconic red Dubai RTA taxi roof cap
    this.addBox(ctx, taxi, 0.95, 0.16, 1.15, m.barrierRed, 0, 1.46, 0.05, false);
    group.add(taxi);

    // =========================================================================
    // 3. FRONT-SOUTH STANDALONE 1-STORY VIVA SUPERMARKET PAVILION (Photo 4!)
    // =========================================================================
    const vivaW = 19.2;
    const vivaD = 18.6;
    const vivaH = 5.3;
    const vivaCx = fx + 12.6; // West face at x = fx + 3.0 = -20.0 (aligned with sidewalk!)
    const vivaCz = 11.2; // z ∈ [1.9, 20.5]
    const vivaFrontX = vivaCx - vivaW * 0.5;

    // Main supermarket box
    this.addBox(ctx, group, vivaW, vivaH - 1.5, vivaD, m.trioDarkGranite, vivaCx, 0.24 + (vivaH - 1.5) * 0.5, vivaCz, true);
    // Bold overhanging charcoal-black fascia crown
    this.addBox(ctx, group, vivaW + 0.5, 1.72, vivaD + 0.5, m.darkSteel, vivaCx, vivaH - 0.58, vivaCz, true);

    // Hero West (19A St) VIVA fascia: [VIVA] FRESHER. CHEAPER. BETTER. [فيفا]
    this.addPlane(ctx, group, vivaD + 0.35, 1.66, vivaFasciaMat, vivaFrontX - 0.28, vivaH - 0.58, vivaCz, -Math.PI / 2);
    // Red VIVA return signs wrapping North & South pavilion corners
    this.addPlane(ctx, group, 2.8, 1.66, vivaRedSquareMat, vivaFrontX + 1.15, vivaH - 0.58, vivaCz - vivaD * 0.5 - 0.28, Math.PI);
    this.addPlane(ctx, group, 2.8, 1.66, vivaRedSquareMat, vivaFrontX + 1.15, vivaH - 0.58, vivaCz + vivaD * 0.5 + 0.28, 0);

    // Ground-level storefront windows: ALWAYS THE CHEAPEST + giant yellow checkmarks flanking central glass doors!
    this.addPlane(ctx, group, 4.9, 3.35, vivaWindowCheckMat, vivaFrontX - 0.04, 2.02, vivaCz - 6.3, -Math.PI / 2);
    this.addPlane(ctx, group, 6.2, 3.35, vivaWindowCheckMat, vivaFrontX - 0.04, 2.02, vivaCz + 5.7, -Math.PI / 2);
    // Central recessed red-accented sliding glass entrance & interior display wall
    this.addBox(ctx, group, 0.36, 3.25, 5.2, m.alNoorCobaltGlass, vivaFrontX + 0.06, 1.98, vivaCz - 0.6, false);
    this.addPlane(ctx, group, 3.4, 2.45, vivaRedSquareMat, vivaFrontX - 0.03, 1.95, vivaCz + 0.6, -Math.PI / 2);
    this.addBox(ctx, group, 0.24, 3.3, 0.18, m.chromeTrim, vivaFrontX - 0.02, 1.98, vivaCz - 2.4, false);
    this.addBox(ctx, group, 0.24, 3.3, 0.18, m.chromeTrim, vivaFrontX - 0.02, 1.98, vivaCz - 1.2, false);

    // =========================================================================
    // 4. SETBACK 10-STORY CREAM SLOPED-GABLE CURVED-BALCONY RESIDENCE (Photos 2, 4, 6!)
    // =========================================================================
    const resW = 19.6;
    const resD = 38.4;
    const resCx = hw - resW * 0.5 - 0.4; // x ∈ [+3.0, +22.6]
    const resFx = resCx - resW * 0.5; // West face at x = +3.0
    const resH = 31.4;

    // Main 10-story warm pale-ivory/cream residence body
    this.addBox(ctx, group, resW, resH, resD, m.damasIvoryStucco, resCx, 0.24 + resH * 0.5, 0, true);

    // Low dark-grey NW ground-floor retail corner block (`TODAY'S RESTAURANT`, Photo 6!)
    this.addBox(ctx, group, 7.6, 4.35, 7.4, m.darkSteel, resFx - 1.8, 0.24 + 2.175, -15.6, true);
    this.addPlane(ctx, group, 7.2, 1.18, todaysRestaurantMat, resFx - 5.64, 3.85, -15.6, -Math.PI / 2);
    this.addBox(ctx, group, 0.2, 2.55, 5.4, m.alNoorCobaltGlass, resFx - 5.56, 1.65, -15.6, false);

    // Twin tall arched vertical emerald-green glass stairwell bays (Photos 2 & 4!)
    for (const az of [-10.4, 6.2]) {
      this.addBox(ctx, group, 0.42, resH - 3.6, 3.2, m.alGurgCreamStucco, resFx - 0.12, 3.4 + (resH - 3.6) * 0.5, az, false);
      this.addBox(ctx, group, 0.28, resH - 5.2, 2.55, m.damasWindowGreen, resFx - 0.24, 3.8 + (resH - 5.2) * 0.5, az, false);
      // Horizontal floor mullions across the tall arched stairwell glass
      for (let fy = 6.2; fy < resH - 1.5; fy += 2.95) {
        this.addBox(ctx, group, 0.32, 0.14, 2.6, m.damasIvoryStucco, resFx - 0.25, fy, az, false);
      }
      // Semi-circular emerald arch top cap
      const archCap = this.addCylinder(ctx, group, 1.28, 1.28, 0.26, m.damasWindowGreen, resFx - 0.24, resH - 1.4, az, 14, false);
      archCap.rotation.z = Math.PI / 2;
    }

    // 9 floors of stacked WARM CARAMEL-OCHRE CURVED BALCONIES across 3 vertical stacks (Photos 2 & 4!)
    const curvedSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.2, 3.2, 0.34, 14, 1, false, Math.PI, Math.PI),
    );
    curvedSlabGeo.scale(0.46, 1, 1);
    const curvedWallGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.16, 3.16, 0.92, 14, 1, true, Math.PI, Math.PI),
    );
    curvedWallGeo.scale(0.46, 1, 1);
    const curvedRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.22, 3.22, 0.1, 14, 1, true, Math.PI, Math.PI),
    );
    curvedRailGeo.scale(0.46, 1, 1);

    for (let f = 0; f < 9; f++) {
      const fy = 5.4 + f * 2.86;
      for (const bz of [-15.2, -3.2, 13.6]) {
        const slab = new THREE.Mesh(curvedSlabGeo, m.p557SandBeige);
        slab.position.set(resFx - 0.06, fy - 0.95, bz);
        slab.castShadow = true;
        group.add(slab);

        const wall = new THREE.Mesh(curvedWallGeo, m.p557SandBeige);
        wall.position.set(resFx - 0.06, fy - 0.38, bz);
        group.add(wall);

        const rail = new THREE.Mesh(curvedRailGeo, m.alNoorWhiteCladding);
        rail.position.set(resFx - 0.06, fy + 0.12, bz);
        group.add(rail);

        // Recessed green balcony door behind each curved balcony
        this.addBox(ctx, group, 0.22, 1.85, 2.6, m.damasWindowGreen, resFx - 0.04, fy + 0.05, bz, false);
      }

      // North, South & East residence windows
      for (const nx of [resCx - 6.0, resCx, resCx + 6.0]) {
        this.addBox(ctx, group, 2.0, 1.45, 0.22, m.damasWindowGreen, nx, fy + 0.08, -resD * 0.5 - 0.04, false);
        this.addBox(ctx, group, 2.0, 1.45, 0.22, m.damasWindowGreen, nx, fy + 0.08, resD * 0.5 + 0.04, false);
      }
      for (const ez of [-13.0, -6.5, 0, 6.5, 13.0]) {
        this.addBox(ctx, group, 0.22, 1.45, 2.1, m.damasWindowGreen, resCx + resW * 0.5 + 0.04, fy + 0.08, ez, false);
      }
    }

    // Twin iconic SLOPED / ANGLED GABLE ROOFTOP PARAPETS (Photos 2 & 4!)
    const roofY = 0.24 + resH;
    this.addBox(ctx, group, resW + 0.4, 0.75, resD + 0.4, m.damasIvoryStucco, resCx, roofY + 0.38, 0, true);

    // Angled triangular/trapezoidal gable crowns extruded cleanly along X
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-8.8, 0);
    gableShape.lineTo(8.8, 0);
    gableShape.lineTo(8.8, 1.1);
    gableShape.lineTo(-2.5, 3.6);
    gableShape.lineTo(-8.8, 2.1);
    gableShape.closePath();
    const gableGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(gableShape, { depth: 1.4, bevelEnabled: false }),
    );
    for (const gz of [-9.4, 9.4]) {
      const gable = new THREE.Mesh(gableGeo, m.damasIvoryStucco);
      gable.rotation.y = Math.PI / 2;
      gable.position.set(resFx - 0.1, roofY + 0.72, gz);
      gable.castShadow = true;
      group.add(gable);
    }
    // Mechanical penthouse behind sloped gables
    this.addBox(ctx, group, 10.5, 2.2, 16.0, m.damasIvoryStucco, resCx + 2.5, roofY + 1.1, 0, true);
  }
}
