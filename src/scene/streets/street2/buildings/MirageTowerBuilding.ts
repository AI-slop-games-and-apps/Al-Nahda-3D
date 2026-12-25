import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Mirage Tower (برج ميراج) — 31, 32 Street (OSM Way 377464310).
 * Located on the north side of 32 Street directly west of 33, 32 Street and east of 29, 32 Street.
 *
 * Photo-matched architecture (Photo 9, Capture, Capture22–Capture24):
 * - 13-story (G+12, ~43.5 m) warm butter-cream / sandstone residential tower
 * - Detailed 1st-floor architectural marquee & ground podium (Capture23!):
 *   - Wide 1st-floor projecting cream balcony deck spanning the full front with flanking corner balconies
 *   - Central curved portico bay with dark-bronze 3D Arabic "برج ميراج" upper lintel, recessed curved
 *     bronze-tinted 1st-floor window niche, and silver-grey marble lower fascia carrying serif "MIRAGE TOWER"
 *   - Right-of-center deep recessed entrance hall with 4 black-and-white granite steps, glass double doors,
 *     and blue #31 street plaque; left 3-panel white louvered transformer doors
 *   - Flanking East & West gated surface parking courts with cream compound walls, wall lanterns,
 *     blue/white "PAID CAR PARKING 1 HOUR 5 AED" signboards, red/white boom barriers, wall-mounted
 *     AC condenser bank, and parked sedans
 * - Signature giant circular reflective glass oculus window (2nd–3rd floor) with mullion grid
 * - Tall vertical silver-reflective glass curtain-wall bay rising to the curved crown
 */
export class MirageTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street32_mirage_tower',
    name: 'Mirage Tower (برج ميراج · 31, 32 St)',
    godotSlug: 'street32_mirage_tower',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 13-story warm sandstone tower at 31, 32 Street (Way 377464310) with stepped 4-stair lobby, 3-panel louvered doors, silver-marble & cream "برج ميراج / MIRAGE TOWER" curved portico niche, giant circular oculus window, silver-glass spine, and gated east/west paid parking courts.',
    position: { x: 276.53, y: 0, z: 365.4 },
    rotationY: 0.1918,
    bounds: { x: 16.73, y: 44.2, z: 39.26 },
    focusCamera: { x: 288.0, y: 12.0, z: 410.0 },
    focusTarget: { x: 276.53, y: 18.0, z: 365.4 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 16.73;
    const d = 39.26;
    const podH = 4.6;
    const towerH = 38.2;
    const totalH = podH + towerH; // 42.8 m
    const hw = w * 0.5; // 8.365
    const hd = d * 0.5; // 19.63

    // 1. Warm butter-cream / sandstone main tower body
    this.addBox(ctx, group, w - 0.6, totalH, d - 1.4, m.p557SandBeige, 0, totalH * 0.5, -0.4);
    this.addBox(ctx, group, w - 0.2, 0.7, d - 1.0, m.damasIvoryStucco, 0, totalH + 0.35, -0.4, false);

    // 2. Detailed Ground-Floor Lobby, 4 Granite Steps & Louvered Doors (Capture23!)
    const frontZ = hd - 1.1;
    // Right-of-center recessed dark lobby vestibule (x = +1.35 in Capture23!)
    this.addBox(ctx, group, 4.8, 3.85, 1.4, m.darkSteel, 1.35, 1.925, frontZ - 0.55);
    this.addBox(ctx, group, 3.1, 3.05, 0.2, m.alNoorCobaltGlass, 1.35, 1.95, frontZ - 0.95, false);
    this.addBox(ctx, group, 3.18, 0.08, 0.24, m.chromeTrim, 1.35, 2.55, frontZ - 0.92, false);
    // 4 black-and-white granite entrance steps rising into the lobby (Capture23!)
    for (let s = 0; s < 4; s++) {
      this.addBox(
        ctx,
        group,
        4.6,
        0.13,
        0.34 * (4 - s),
        s % 2 === 0 ? m.trioDarkGranite : m.alNoorWhiteCladding,
        1.35,
        0.065 + s * 0.13,
        frontZ - 0.05 - s * 0.17,
        false,
      );
    }
    // Blue #31 street plaque on right lobby pier + Paid Parking signboard on outer right pier (Capture23!)
    this.addBox(ctx, group, 0.28, 0.22, 0.06, m.rtaSign, 3.98, 2.18, frontZ + 0.05, false);

    const paidParkSignMat = ctx.signage.getOrCreate('mirage_paid_parking_board_v1', {
      width: 256,
      height: 256,
      roughness: 0.45,
      metalness: 0.05,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1d4ed8';
        c.fillRect(10, 10, cw - 20, 62);
        c.fillStyle = '#ffffff';
        c.font = '800 24px sans-serif';
        c.textAlign = 'center';
        c.fillText('PAID CAR PARKING', cw * 0.5, 50);
        c.fillStyle = '#1e3a8a';
        c.font = '800 32px sans-serif';
        c.fillText('P  1 HOUR 5 AED', cw * 0.5, 118);
        c.fillStyle = '#1d4ed8';
        c.fillRect(14, 152, cw - 28, 42);
        c.fillStyle = '#ffffff';
        c.font = '700 20px sans-serif';
        c.fillText('MONTHLY AVAILABLE', cw * 0.5, 180);
      },
    });
    this.addPlane(ctx, group, 1.15, 1.15, paidParkSignMat, 6.25, 1.85, frontZ + 0.06, 0);

    // Left ground pier: 3-panel white louvered transformer doors (Capture23!)
    this.addBox(ctx, group, 3.05, 2.65, 0.18, m.louverDoor, -3.55, 1.35, frontZ + 0.05, false);
    // Brick pedestrian threshold with black-and-white curb edge
    this.addBox(ctx, group, w + 0.4, 0.14, 2.0, m.brickSidewalk, 0, 0.07, hd - 0.05, false);
    this.addBox(ctx, group, w + 0.4, 0.16, 0.2, m.blackWhiteCurb, 0, 0.08, hd + 0.96, false);

    // 3. Detailed 1st-Floor Projecting Marquee Portico: Arabic Upper Lintel + Bronze Window + Silver Marble "MIRAGE TOWER" Fascia (Capture23!)
    // Wide 1st-floor cream balcony slab & flanking corner parapets
    this.addBox(ctx, group, w + 0.4, 1.18, 2.35, m.p557SandBeige, 0, podH + 0.22, hd - 0.25);
    // Central curved 2-tier marquee bay (1st floor, y = 4.2..7.8)
    this.addCylinder(ctx, group, 4.15, 4.15, 3.6, m.p557SandBeige, 0, podH + 1.45, hd - 2.15, 16);
    // Recessed dark-bronze 1st-floor curved window band inside marquee
    this.addCylinder(ctx, group, 4.2, 4.2, 1.35, m.alGurgWindowBrown, 0, podH + 1.65, hd - 2.15, 16, false);

    const mirageLowerMarbleSign = ctx.signage.getOrCreate('mirage_tower_silver_marble_sign_v2', {
      width: 512,
      height: 96,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d8dde2';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#27272a';
        c.font = '900 42px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('MIRAGE TOWER', cw * 0.5, ch * 0.54);
      },
    });
    const mirageArabicUpperSign = ctx.signage.getOrCreate('mirage_tower_arabic_upper_sign_v2', {
      width: 512,
      height: 96,
      emissiveColor: 0xffe8c2,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e8d5b7';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#2d241e';
        c.font = '900 50px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('بـــرج مـيـــراج', cw * 0.5, ch * 0.52);
      },
    });
    this.addPlane(ctx, group, 5.2, 1.02, mirageLowerMarbleSign, 0, podH + 0.25, hd + 2.02, 0);
    this.addPlane(ctx, group, 5.0, 0.88, mirageArabicUpperSign, 0, podH + 2.75, hd + 2.02, 0);

    // 4. Flanking West (-X) & East (+X) Surface Parking Courts, Compound Walls, Boom Barriers & AC Units (Capture22–24!)
    // West (-X) narrow service driveway (2.6 m wide, sharing boundary wall with #29's granite portal in Capture24!)
    this.addBox(ctx, group, 2.6, 0.08, d - 2.0, m.parkGreyPaver, -(hw + 1.3), 0.04, -0.5, false);
    this.addBox(ctx, group, 2.2, 2.15, 0.3, m.damasIvoryStucco, -(hw + 1.2), 1.075, frontZ);
    this.addPlane(ctx, group, 1.0, 1.0, paidParkSignMat, -(hw + 1.0), 1.65, frontZ + 0.17, 0);
    this.addBox(ctx, group, 0.28, 1.0, 0.28, m.barrierRed, -(hw + 0.35), 0.5, frontZ - 1.2);
    // Wall-mounted AC split condenser bank along West wall (clearly visible in Capture24!)
    for (let az = 4.0; az <= 11.5; az += 2.5) {
      this.addBox(ctx, group, 0.55, 0.68, 0.85, m.acCondenserUnit, -(hw - 0.1), 2.45, az, false);
      this.addBox(ctx, group, 0.55, 0.68, 0.85, m.acCondenserUnit, -(hw - 0.1), 3.35, az, false);
    }

    // East (+X) surface parking court (4.8 m wide, with parked sedans & boom barrier in Capture22 & Capture23!)
    this.addBox(ctx, group, 4.8, 0.08, d - 2.0, m.asphalt, hw + 2.4, 0.04, -0.5, false);
    this.addBox(ctx, group, 0.32, 2.25, d - 3.0, m.damasIvoryStucco, hw + 4.75, 1.125, -1.0);
    this.addBox(ctx, group, 2.1, 2.2, 0.32, m.damasIvoryStucco, hw + 3.8, 1.1, frontZ);
    this.addPlane(ctx, group, 1.05, 1.05, paidParkSignMat, hw + 3.75, 1.65, frontZ + 0.18, 0);
    this.addBox(ctx, group, 0.32, 1.05, 0.32, m.barrierRed, hw + 2.6, 0.525, frontZ - 0.4);
    this.addBox(ctx, group, 2.3, 0.1, 0.08, m.barrierWhite, hw + 1.4, 0.92, frontZ - 0.4, false);
    // Parked silver sedan inside Mirage's East parking lot (Capture23!)
    const parkedCar = ctx.vehicles.createVehicle('sedan_silver');
    parkedCar.position.set(hw + 2.5, 0.08, frontZ - 6.5);
    parkedCar.rotation.y = 0.35;
    group.add(parkedCar);

    // 5. Curved protruding central upper bay & Giant Circular Oculus Window (Capture & Capture23!)
    this.addCylinder(ctx, group, 3.85, 3.85, totalH - 7.4, m.p557SandBeige, 0, podH + 3.2 + (totalH - 7.4) * 0.5, hd - 2.35, 16);

    const oculusY = podH + 5.75;
    const oculusFrame = new THREE.Mesh(ctx.geometries.cylinder(2.55, 2.55, 0.45, 24), m.damasIvoryStucco);
    oculusFrame.rotation.x = Math.PI / 2;
    oculusFrame.position.set(0, oculusY, hd + 1.35);
    group.add(oculusFrame);

    const oculusGlass = new THREE.Mesh(ctx.geometries.cylinder(2.25, 2.25, 0.52, 24), m.alNoorCobaltGlass);
    oculusGlass.rotation.x = Math.PI / 2;
    oculusGlass.position.set(0, oculusY, hd + 1.38);
    group.add(oculusGlass);
    // Cross-grid mullions across the giant circular oculus window (Capture & Capture23!)
    for (const off of [-1.1, 0, 1.1]) {
      this.addBox(ctx, group, 0.08, 4.1, 0.12, m.trioAluminum, off, oculusY, hd + 1.64, false);
      this.addBox(ctx, group, 4.1, 0.08, 0.12, m.trioAluminum, 0, oculusY + off, hd + 1.64, false);
    }

    // 6. Tall vertical silver-reflective glass curtain-wall spine rising above the oculus to crown
    const spineStartY = podH + 9.2;
    const spineH = totalH - spineStartY - 0.8;
    this.addCylinder(ctx, group, 3.92, 3.92, spineH, m.sapphireCurtainWall, 0, spineStartY + spineH * 0.5, hd - 2.35, 16, false);
    for (let fl = 3; fl < 12; fl++) {
      const ty = podH + 1.8 + fl * 3.15;
      if (ty < spineStartY) continue;
      this.addCylinder(ctx, group, 3.97, 3.97, 0.14, m.trioAluminum, 0, ty, hd - 2.35, 16, false);
    }

    // 7. Flanking left & right stacks of small rounded-corner cream balconies + side window grid
    for (let fl = 1; fl < 12; fl++) {
      const fy = podH + 1.8 + fl * 3.15;
      for (const side of [-1, 1]) {
        const bx = side * 5.85;
        this.addBox(ctx, group, 3.5, 1.05, 1.65, m.damasIvoryStucco, bx, fy - 0.45, hd - 0.25);
        this.addBox(ctx, group, 2.2, 1.55, 0.2, m.alGurgWindowBrown, bx, fy + 0.45, hd - 1.05, false);
      }
      for (let wz = -15.5; wz <= 14.5; wz += 4.3) {
        this.addBox(ctx, group, 0.22, 1.6, 1.75, m.alGurgWindowBrown, -(hw - 0.22), fy, wz, false);
        this.addBox(ctx, group, 0.22, 1.6, 1.75, m.alGurgWindowBrown, hw - 0.22, fy, wz, false);
      }
    }

    // 8. Photo-matched Rear (-Z, North sandy-lot) elevation of Mirage Tower:
    // Warm sandstone-ochre 13-story block with 4 vertical sandstone pilasters framing 3 crisp
    // symmetrical vertical columns of recessed dark square/rectangular windows & small inset
    // utility balconies across all 12 floors, subtle horizontal floor reveals, flat parapet coping,
    // and continuous white concrete rear compound wall along the sandy lot edge.
    const backZ = -(hd + 0.3) + 0.6; // -19.33 (flush with rear of main tower body at z = -0.4 - (d-1.4)/2 = -19.33)
    // 4 crisp vertical sandstone pilasters rising full height on Rear (-Z)
    for (const px of [-7.55, -2.55, 2.55, 7.55]) {
      this.addBox(ctx, group, 1.15, totalH + 0.5, 0.48, m.p557SandBeige, px, (totalH + 0.5) * 0.5, backZ - 0.14);
    }
    // Flat stepped sandstone top cornice & subtle parapet cap on Rear (-Z)
    this.addBox(ctx, group, w - 0.1, 0.62, 0.72, m.p557SandBeige, 0, totalH + 0.32, backZ - 0.18, false);
    this.addBox(ctx, group, w - 0.4, 0.28, 0.58, m.damasIvoryStucco, 0, totalH + 0.72, backZ - 0.12, false);

    // 12 residential floors on Rear (-Z): 3 symmetrical bays of deep recessed dark openings & shadow ledges
    for (let fl = 0; fl < 12; fl++) {
      const fy = podH + 1.45 + fl * 3.16;
      // Subtle horizontal sandstone floor slab belt across rear facade
      this.addBox(ctx, group, w - 0.4, 0.22, 0.34, m.damasIvoryStucco, 0, fy - 1.38, backZ - 0.1, false);

      // Center bay (x = 0): crisp recessed dark twin balcony/window opening with solid sandstone sill
      this.addBox(ctx, group, 3.65, 1.82, 0.32, m.trioDarkGranite, 0, fy + 0.08, backZ - 0.04, false);
      this.addBox(ctx, group, 3.25, 1.56, 0.16, m.alGurgWindowBrown, 0, fy + 0.1, backZ - 0.12, false);
      this.addBox(ctx, group, 0.24, 1.78, 0.24, m.p557SandBeige, 0, fy + 0.08, backZ - 0.14, false);
      this.addBox(ctx, group, 3.72, 0.56, 0.38, m.p557SandBeige, 0, fy - 0.92, backZ - 0.16, false);

      // Flanking Left & Right bays (x = ±5.05): deep recessed dark square window & utility nook pairs
      for (const side of [-1, 1] as const) {
        const bx = side * 5.05;
        this.addBox(ctx, group, 3.35, 1.78, 0.32, m.trioDarkGranite, bx, fy + 0.06, backZ - 0.04, false);
        this.addBox(ctx, group, 1.32, 1.48, 0.16, m.alGurgWindowBrown, bx - 0.8, fy + 0.08, backZ - 0.12, false);
        this.addBox(ctx, group, 1.32, 1.48, 0.16, m.alGurgWindowBrown, bx + 0.8, fy + 0.08, backZ - 0.12, false);
        this.addBox(ctx, group, 0.34, 1.78, 0.26, m.p557SandBeige, bx, fy + 0.06, backZ - 0.14, false);
        this.addBox(ctx, group, 3.45, 0.54, 0.36, m.p557SandBeige, bx, fy - 0.92, backZ - 0.15, false);
      }
    }

    // Rear ground-floor service doors & continuous crisp white perimeter compound wall along sandy lot
    this.addBox(ctx, group, 2.8, 2.5, 0.2, m.louverDoor, -4.8, 1.25, backZ - 0.08, false);
    this.addBox(ctx, group, 2.8, 2.5, 0.2, m.louverDoor, 4.8, 1.25, backZ - 0.08, false);
    const rearWallZ = -(hd + 0.45);
    this.addBox(ctx, group, w + 7.2, 2.25, 0.28, m.alNoorWhiteCladding, 1.1, 1.125, rearWallZ);
    this.addBox(ctx, group, w + 7.4, 0.16, 0.38, m.damasIvoryStucco, 1.1, 2.32, rearWallZ, false);
    for (let px = -hw - 2.0; px <= hw + 4.4; px += 4.2) {
      this.addBox(ctx, group, 0.36, 2.48, 0.4, m.alNoorWhiteCladding, px, 1.24, rearWallZ, false);
    }

    // Two parked sedans nose-in along the rear white compound wall on the sandy lot apron
    for (const [cx, variant] of [
      [-3.8, 'sedan_charcoal'],
      [3.2, 'sedan_white'],
    ] as const) {
      const lotCar = ctx.vehicles.createVehicle(variant);
      lotCar.position.set(cx, 0.04, rearWallZ - 2.45);
      lotCar.rotation.y = 0;
      group.add(lotCar);
    }

    this.addBox(ctx, group, 9.0, 1.8, 14.0, m.rooftopConcrete, 0, totalH + 0.9, -4.0, false);
  }
}
