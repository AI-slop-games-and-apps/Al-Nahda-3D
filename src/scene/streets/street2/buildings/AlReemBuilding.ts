import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Al Reem Building (Oxygen Fitness Center · Lucky SPA · Grand Ustad Restaurant)
 * East of New West Zone Supermarket & directly SE of the RTA Paid Parking oval loop (Al Nahda 2, Dubai).
 *
 * Architectural layout details:
 * - World coordinates (272, 0, 44) -> ~25.2898°N, 55.3802°E in Dubai WGS84 projection.
 * - 10-story warm cream stucco residential tower accented with distinctive plum-burgundy vertical bays,
 *   semi-circular white-framed arched windows, a cantilevered 3rd-floor triple-arch burgundy bay with
 *   sloped terracotta Spanish-tile miniature roof eave, and a rounded NW corner balcony tower.
 * - Ground podium (West main frontage facing DEWA substation & RTA Paid Parking):
 *   - Grand Ustad Restaurant stone-clad south bay
 *   - Arched sandstone basement parking EXIT/ENTRY portal with boom gate & glowing red OXYGEN FITNESS sign
 *   - Crimson-red panelled Lucky SPA (058 279 1986) storefront with Moroccan Bath door, white louvered service
 *     door, and silver-grey wheeled Averda metal dumpster on the curb bay.
 */
export class AlReemBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_reem_building',
    name: 'Al Reem Building (Oxygen Fitness · Lucky SPA · Grand Ustad)',
    godotSlug: 'al_reem_building',
    street: 'street2',
    category: 'building',
    summary:
      '10-story cream stucco and plum-burgundy arched residential tower east of New West Zone Supermarket & the RTA Paid Parking oval, featuring Oxygen Fitness Center above the arched parking portal, crimson-red Lucky SPA storefront, Grand Ustad Restaurant, terracotta eave bay, and rounded NW corner balconies.',
    position: { x: 272, y: 0, z: 44 },
    rotationY: 0,
    bounds: { x: 32, y: 38, z: 22 },
    focusCamera: { x: 236, y: 8.5, z: 36 },
    focusTarget: { x: 272, y: 12.5, z: 44 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned architectural finishes & storefront signage (auto night-mode & disposal)
    const plumStuccoMat = ctx.signage.getOrCreate('al_reem_plum_stucco', {
      width: 64,
      height: 64,
      roughness: 0.82,
      metalness: 0.04,
      draw: (c) => {
        c.fillStyle = '#7d4a5d';
        c.fillRect(0, 0, 64, 64);
        c.fillStyle = 'rgba(255,255,255,0.04)';
        for (let y = 0; y < 64; y += 8) {
          c.fillRect(0, y, 64, 2);
        }
      },
    });

    const archedWindowMat = ctx.signage.getOrCreate('al_reem_arched_window', {
      width: 128,
      height: 192,
      roughness: 0.18,
      metalness: 0.3,
      emissiveColor: 0xffe4b5,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.42,
      draw: (c, cw, ch) => {
        // Plum surround
        c.fillStyle = '#7d4a5d';
        c.fillRect(0, 0, cw, ch);
        // White arched outer frame
        c.fillStyle = '#f4efe6';
        c.beginPath();
        c.arc(cw / 2, 58, 44, Math.PI, 0, false);
        c.lineTo(cw / 2 + 44, ch - 10);
        c.lineTo(cw / 2 - 44, ch - 10);
        c.closePath();
        c.fill();
        // Dark reflective glass interior
        c.fillStyle = '#2d4b5a';
        c.beginPath();
        c.arc(cw / 2, 60, 36, Math.PI, 0, false);
        c.lineTo(cw / 2 + 36, ch - 18);
        c.lineTo(cw / 2 - 36, ch - 18);
        c.closePath();
        c.fill();
        // Crisp white mullions (radial fanlight + vertical/horizontal cross)
        c.strokeStyle = '#f4efe6';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(cw / 2 - 36, 62);
        c.lineTo(cw / 2 + 36, 62);
        c.moveTo(cw / 2, 24);
        c.lineTo(cw / 2, ch - 18);
        c.moveTo(cw / 2 - 36, 122);
        c.lineTo(cw / 2 + 36, 122);
        c.stroke();
      },
    });

    const oxygenSignMat = ctx.signage.getOrCreate('al_reem_oxygen_fitness_sign', {
      width: 512,
      height: 192,
      emissiveColor: 0xffd4d4,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fca5a5';
        c.lineWidth = 6;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = '#fef2f2';
        c.font = '800 36px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('أوكسجين للياقة البدنية', cw / 2, 48);
        c.fillStyle = '#ffffff';
        c.font = '900 46px sans-serif';
        c.fillText('OXYGEN FITNESS', cw / 2, 108);
        c.fillStyle = '#fde68a';
        c.font = '700 24px sans-serif';
        c.fillText('GENTS & LADIES', cw / 2, 156);
      },
    });

    const oxygenBladeMat = ctx.signage.getOrCreate('al_reem_oxygen_blade_sign', {
      width: 384,
      height: 128,
      emissiveColor: 0xffe4e6,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5eee4';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, 108, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('O2', 54, ch / 2);
        c.fillStyle = '#991b1b';
        c.font = '900 34px sans-serif';
        c.fillText('OXYGEN', 246, 46);
        c.fillStyle = '#334155';
        c.font = '700 26px sans-serif';
        c.fillText('FITNESS CENTER', 246, 90);
      },
    });

    const luckySpaMat = ctx.signage.getOrCreate('al_reem_lucky_spa_facade', {
      width: 1024,
      height: 384,
      emissiveColor: 0xffd0d0,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.58,
      draw: (c, cw, ch) => {
        // Bold crimson red architectural panel cladding
        c.fillStyle = '#be2227';
        c.fillRect(0, 0, cw, ch);
        // Subtle panel grid lines
        c.strokeStyle = '#92171b';
        c.lineWidth = 3;
        for (let gx = 0; gx < cw; gx += 128) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, ch);
          c.stroke();
        }
        for (let gy = 0; gy < ch; gy += 96) {
          c.beginPath();
          c.moveTo(0, gy);
          c.lineTo(cw, gy);
          c.stroke();
        }
        // Dark brown top fascia stripe
        c.fillStyle = '#3e2723';
        c.fillRect(0, 0, cw, 28);
        // Large raised gold/white "Lucky SPA 058 279 1986 SPA" lettering
        c.fillStyle = '#fde68a';
        c.font = 'italic 900 54px Georgia, serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('Lucky', 36, 94);
        c.fillStyle = '#ffffff';
        c.font = '900 72px sans-serif';
        c.fillText('SPA', 194, 94);
        c.fillStyle = '#fef08a';
        c.font = '900 50px sans-serif';
        c.fillText('058 279 1986', 362, 94);
        c.fillStyle = '#ffffff';
        c.font = '900 78px sans-serif';
        c.fillText('SPA', 748, 94);
        // Arabic subtext
        c.fillStyle = '#fee2e2';
        c.font = '700 28px serif';
        c.textAlign = 'center';
        c.fillText('مؤسسة لاكي سبا للاستجمام والحمام المغربي', cw / 2, 168);
        // Green recessed Moroccan Bath glass entry panel on left-center
        c.fillStyle = '#1f5f3b';
        c.fillRect(108, 200, 290, 184);
        c.strokeStyle = '#d1fae5';
        c.lineWidth = 5;
        c.strokeRect(116, 208, 274, 172);
        c.fillStyle = '#ecfdf5';
        c.font = '800 32px sans-serif';
        c.fillText('MOROCCAN BATH', 253, 272);
        c.font = '700 26px monospace';
        c.fillText('058 279 1986', 253, 326);
      },
    });

    const grandUstadMat = ctx.signage.getOrCreate('al_reem_grand_ustad_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1e293b';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#2563eb';
        c.fillRect(0, 0, cw, 16);
        c.fillRect(0, ch - 16, cw, 16);
        c.fillStyle = '#fde68a';
        c.font = '700 26px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('GRAND', cw / 2, 46);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.fillText('USTAD', cw / 2, 96);
        c.fillStyle = '#93c5fd';
        c.font = '700 22px sans-serif';
        c.fillText('RESTAURANT  •  مطعم جراند أستاد', cw / 2, 134);
      },
    });

    const alNahdaRestMat = ctx.signage.getOrCreate('al_reem_nahda_restaurant_sign', {
      width: 512,
      height: 140,
      emissiveColor: 0xffedd5,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.75,
      draw: (c, cw, ch) => {
        c.fillStyle = '#7c2d12';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fb923c';
        c.lineWidth = 6;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = '#fff7ed';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL NAHDA RESTAURANT', cw / 2, 54);
        c.fillStyle = '#fed7aa';
        c.font = '700 28px serif';
        c.fillText('مطعم النهضة  •  AL REEM BUILDING', cw / 2, 102);
      },
    });

    const exitCircleMat = ctx.signage.getOrCreate('al_reem_exit_circle', {
      width: 128,
      height: 128,
      draw: (c) => {
        c.clearRect(0, 0, 128, 128);
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.arc(64, 64, 56, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.font = '700 28px serif';
        c.textAlign = 'center';
        c.fillText('مخرج', 64, 52);
        c.font = '800 24px sans-serif';
        c.fillText('EXIT', 64, 92);
      },
    });

    const w = 30.8; // Local X (World X: 256.6 .. 287.4)
    const d = 21.2; // Local Z (World Z: 33.4 .. 54.6)
    const hw = w / 2;
    const hd = d / 2;
    const podiumH = 5.4;
    const towerH = 30.8;

    // 2. Ground-Floor Travertine / Warm Sandstone Podium + Interlocking Brick Storefront Apron
    this.addBox(ctx, group, w + 7.2, 0.14, d + 5.6, mats.brickSidewalk, -1.8, 0.07, 1.4, false);
    this.addBox(ctx, group, w, podiumH, d, mats.jawaherSandStucco, 0, podiumH / 2, 0);
    // Horizontal podium cornice belt
    this.addBox(ctx, group, w + 0.5, 0.52, d + 0.5, mats.alGurgCreamStucco, 0, podiumH + 0.1, 0);
    this.addBox(ctx, group, w + 0.3, 0.34, d + 0.3, plumStuccoMat, 0, podiumH - 0.35, 0, false);

    // 2A. West (-X) Main Storefront Facade (facing DEWA Substation, RTA Paid Parking & New West Zone — Images 5 & 14)
    // South-West bay: GRAND USTAD RESTAURANT (z = +5.0..+9.8)
    this.addBox(ctx, group, 0.55, 4.9, 5.2, mats.kallosBrownStone, -hw - 0.18, 2.45, 7.4);
    this.addBox(ctx, group, 0.3, 3.1, 3.8, mats.palmInteriorGlow, -hw - 0.36, 1.58, 7.4, false);
    this.addPlane(ctx, group, 4.7, 1.25, grandUstadMat, -hw - 0.5, 3.95, 7.4, -Math.PI / 2);

    // Center-South bay: Arched Sandstone Parking Portal + Boom Barrier + OXYGEN FITNESS sign (z = -0.2..+4.8)
    this.addBox(ctx, group, 0.65, 5.2, 5.2, mats.kallosBrownStone, -hw - 0.22, 2.6, 2.2);
    this.addBox(ctx, group, 0.55, 3.15, 3.6, mats.trioDarkGranite, -hw - 0.32, 1.58, 2.2, false);
    // Automatic parking boom gate + control post inside portal
    this.addBox(ctx, group, 0.38, 1.15, 0.38, mats.darkSteel, -hw - 0.62, 0.58, 0.65);
    this.addBox(ctx, group, 0.12, 0.12, 3.0, mats.barrierRed, -hw - 0.62, 0.96, 2.15, false);
    this.addBox(ctx, group, 0.13, 0.13, 1.3, mats.barrierWhite, -hw - 0.62, 0.96, 2.15, false);
    // Blue EXIT circle placard beside arch
    this.addPlane(ctx, group, 0.68, 0.68, exitCircleMat, -hw - 0.58, 2.15, -0.1, -Math.PI / 2);
    // Bold glowing red OXYGEN FITNESS signboard above the arch
    this.addPlane(ctx, group, 4.9, 1.68, oxygenSignMat, -hw - 0.58, 4.28, 2.2, -Math.PI / 2);
    // Upper cantilevered OXYGEN FITNESS blade sign projecting on 2nd-floor wall (Image 5!)
    this.addBox(ctx, group, 0.24, 1.05, 3.2, mats.alGurgCreamStucco, -hw - 0.55, 7.35, 3.4);
    this.addPlane(ctx, group, 3.1, 0.98, oxygenBladeMat, -hw - 0.7, 7.35, 3.4, -Math.PI / 2);

    // Center-North bay: Crimson-Red Lucky SPA (058 279 1986) + White Louvered Door + Silver Averda Dumpster
    this.addBox(ctx, group, 0.45, 4.85, 7.2, mats.barrierRed, -hw - 0.14, 2.42, -4.05);
    this.addPlane(ctx, group, 5.4, 4.45, luckySpaMat, -hw - 0.4, 2.38, -4.65, -Math.PI / 2);
    // White louvered double service door on right side of Lucky SPA (Image 14)
    this.addBox(ctx, group, 0.2, 2.65, 1.25, mats.louverDoor, -hw - 0.38, 1.35, -1.15, false);

    // Weathered silver-grey wheeled Averda metal dumpster sitting in curb alcove outside Lucky SPA (Images 5 & 14)
    const dumpster = new THREE.Group();
    dumpster.position.set(-hw - 1.55, 0.14, -4.9);
    dumpster.rotation.y = 0.22;
    this.addBox(ctx, dumpster, 1.35, 1.08, 1.78, mats.trioAluminum, 0, 0.68, 0);
    this.addBox(ctx, dumpster, 1.44, 0.14, 1.86, mats.alNoorSlateBand, 0, 1.24, 0, false);
    for (const [wx, wz] of [
      [-0.5, -0.65],
      [0.5, -0.65],
      [-0.5, 0.65],
      [0.5, 0.65],
    ]) {
      this.addCylinder(ctx, dumpster, 0.12, 0.12, 0.1, mats.tireRubber, wx, 0.12, wz, 8, false);
    }
    group.add(dumpster);

    // 2B. North (-Z) Ground Storefront (facing Amman St Service Road — Al Nahda / Shadab Restaurant bay)
    this.addBox(ctx, group, 14.0, 4.4, 0.4, mats.kallosBrownStone, 2.5, 2.2, -hd - 0.1, false);
    this.addBox(ctx, group, 12.4, 2.9, 0.25, mats.palmInteriorGlow, 2.5, 1.55, -hd - 0.22, false);
    this.addPlane(ctx, group, 9.6, 1.35, alNahdaRestMat, 2.5, 4.1, -hd - 0.34, Math.PI);

    // 2C. South (+Z) Ground Podium Colonnade (facing straight Street 26)
    for (const sx of [-11.0, -5.5, 0, 5.5, 11.0]) {
      this.addBox(ctx, group, 1.0, 4.8, 0.85, mats.kallosBrownStone, sx, 2.4, hd + 0.22);
    }
    this.addBox(ctx, group, 21.0, 3.0, 0.25, mats.trioBlueGlass, 0, 1.65, hd + 0.04, false);

    // 3. Upper 9-Story Warm Cream Stucco Tower + Plum-Burgundy Vertical Pilaster Bays
    this.addBox(ctx, group, w - 0.6, towerH, d - 0.6, mats.alGurgCreamStucco, 0, podiumH + towerH / 2, 0);

    // Signature Rounded NW Corner Balcony Cylinder (Image 5 far left — clear of Lucky SPA fascia!)
    const cornerX = -hw + 1.85;
    const cornerZ = -hd + 1.85;
    const cornerR = 2.65;
    this.addCylinder(ctx, group, cornerR, cornerR, towerH + podiumH, mats.alGurgCreamStucco, cornerX, (towerH + podiumH) / 2, cornerZ, 20);

    // Cantilevered 2nd–3rd Floor Plum-Burgundy Triple-Arch Feature Bay with Terracotta Spanish-Tile Roof Eave (Image 5!)
    this.addBox(ctx, group, 1.55, 6.2, 5.4, plumStuccoMat, -hw - 0.68, podiumH + 5.8, 1.8);
    // Sloped terracotta Spanish-tile miniature roof eave capping the cantilevered bay
    const eave = this.addBox(ctx, group, 1.85, 0.26, 5.8, mats.terracottaRoofTile, -hw - 0.78, podiumH + 9.02, 1.8);
    eave.rotation.z = 0.26;
    // Triple arched lancet windows on the cantilevered burgundy bay
    for (const az of [0.1, 1.8, 3.5]) {
      this.addPlane(ctx, group, 1.25, 2.2, archedWindowMat, -hw - 1.48, podiumH + 5.9, az, -Math.PI / 2);
    }

    // Vertical plum-burgundy projecting pilaster strips rising full tower height on all 4 elevations
    // West (-X) face: 2 prominent plum vertical columns framing central recessed balconies (Image 5!)
    for (const pz of [-5.2, 1.8, 7.6]) {
      this.addBox(ctx, group, 0.65, towerH + 0.6, 3.0, plumStuccoMat, -hw + 0.06, podiumH + towerH / 2 + 0.2, pz);
    }
    // East (+X) face matching plum vertical strips
    for (const pz of [-6.0, 0.0, 6.0]) {
      this.addBox(ctx, group, 0.65, towerH + 0.6, 3.0, plumStuccoMat, hw - 0.06, podiumH + towerH / 2 + 0.2, pz);
    }
    // North (-Z) & South (+Z) faces matching plum vertical strips
    for (const px of [-7.5, 0.0, 7.5]) {
      this.addBox(ctx, group, 3.4, towerH + 0.6, 0.65, plumStuccoMat, px, podiumH + towerH / 2 + 0.2, -hd + 0.06);
      this.addBox(ctx, group, 3.4, towerH + 0.6, 0.65, plumStuccoMat, px, podiumH + towerH / 2 + 0.2, hd - 0.06);
    }

    // 9 Repeating Residential Stories: Arched Windows, Recessed Balconies & Plum Horizontal Accents
    const floors = 9;
    const fH = towerH / floors;
    for (let f = 0; f < floors; f++) {
      const y = podiumH + f * fH + 1.65;

      // Subtle cream & plum floor spandrel bands + rounded NW corner balcony rings
      this.addBox(ctx, group, w - 0.15, 0.22, d - 0.15, mats.jawaherSandStucco, 0, y - 1.4, 0, false);
      this.addCylinder(ctx, group, cornerR + 0.35, cornerR + 0.35, 0.24, mats.alGurgCreamStucco, cornerX, y - 1.35, cornerZ, 20, false);
      this.addCylinder(ctx, group, cornerR + 0.26, cornerR + 0.26, 0.82, plumStuccoMat, cornerX, y - 0.85, cornerZ, 20, false);

      // West (-X) arched windows in plum columns + flanking balconies
      for (const pz of [-5.2, 7.6]) {
        this.addPlane(ctx, group, 1.55, 2.1, archedWindowMat, -hw - 0.29, y, pz, -Math.PI / 2);
      }
      // Upper floors above the cantilevered terracotta bay at z = 1.8
      if (f >= 3) {
        this.addPlane(ctx, group, 1.55, 2.1, archedWindowMat, -hw - 0.29, y, 1.8, -Math.PI / 2);
      }
      // Recessed West balconies between plum columns (z = -1.7 & +4.7)
      for (const bz of [-1.7, 4.7]) {
        this.addBox(ctx, group, 0.9, 0.22, 3.1, mats.alGurgCreamStucco, -hw - 0.25, y - 1.25, bz, false);
        this.addBox(ctx, group, 0.14, 0.9, 3.0, mats.darkIronLattice, -hw - 0.64, y - 0.72, bz, false);
        this.addBox(ctx, group, 0.25, 1.9, 2.2, mats.damasWindowGreen, -hw + 0.32, y + 0.05, bz, false);
      }

      // East (+X) arched windows & balconies
      for (const pz of [-6.0, 0.0, 6.0]) {
        this.addPlane(ctx, group, 1.55, 2.1, archedWindowMat, hw + 0.29, y, pz, Math.PI / 2);
      }
      for (const bz of [-3.0, 3.0]) {
        this.addBox(ctx, group, 0.85, 0.22, 2.8, mats.alGurgCreamStucco, hw + 0.22, y - 1.25, bz, false);
        this.addBox(ctx, group, 0.14, 0.9, 2.7, mats.darkIronLattice, hw + 0.58, y - 0.72, bz, false);
      }

      // North (-Z) & South (+Z) arched windows in plum strips + flanking balconies
      for (const px of [-7.5, 0.0, 7.5]) {
        this.addPlane(ctx, group, 1.65, 2.1, archedWindowMat, px, y, -hd - 0.29, Math.PI);
        this.addPlane(ctx, group, 1.65, 2.1, archedWindowMat, px, y, hd + 0.29, 0);
      }
      for (const bx of [-3.8, 3.8]) {
        this.addBox(ctx, group, 3.2, 0.22, 0.9, mats.alGurgCreamStucco, bx, y - 1.25, -hd - 0.24, false);
        this.addBox(ctx, group, 3.1, 0.9, 0.14, mats.darkIronLattice, bx, y - 0.72, -hd - 0.62, false);

        this.addBox(ctx, group, 3.2, 0.22, 0.9, mats.alGurgCreamStucco, bx, y - 1.25, hd + 0.24, false);
        this.addBox(ctx, group, 3.1, 0.9, 0.14, mats.darkIronLattice, bx, y - 0.72, hd + 0.62, false);
      }
    }

    // 4. Stepped Cream & Plum-Burgundy Rooftop Parapet, Corner Dome Cap & Mechanical Penthouse
    const roofY = podiumH + towerH;
    this.addBox(ctx, group, w + 0.2, 1.35, d + 0.2, mats.alGurgCreamStucco, 0, roofY + 0.68, 0);
    this.addBox(ctx, group, w + 0.4, 0.45, d + 0.4, plumStuccoMat, 0, roofY + 1.42, 0);
    // Decorative plum-burgundy parapet pediments over the vertical bays
    for (const pz of [-5.2, 1.8, 7.6]) {
      this.addBox(ctx, group, 0.75, 1.15, 3.1, plumStuccoMat, -hw + 0.06, roofY + 1.95, pz);
    }
    this.addCylinder(ctx, group, cornerR + 0.15, cornerR + 0.25, 1.4, plumStuccoMat, cornerX, roofY + 0.75, cornerZ, 20);
    // Rooftop mechanical penthouse & AC units
    this.addBox(ctx, group, 11.0, 2.8, 8.2, mats.alGurgCreamStucco, 2.0, roofY + 2.4, 0);
    this.addBox(ctx, group, 11.4, 0.35, 8.6, plumStuccoMat, 2.0, roofY + 3.85, 0);
  }
}
