import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Al Hawai Twin Towers (Block B) — North side of straight Street 26 between East Street (Dubai Carmel School) and curved Amman St.
 * Matches architectural reference left-to-right along Street 26:
 * - West corner (x = -28..-18): Kodak Express / KALLOS PHOTOGRAPHIC STUDIO wrapping onto East Street.
 * - West podium (x = -18..-3): grooved warm brown sandstone podium with 3 white louvered shutters & Al Zahed Pharmaceutical & Medical Equipment L.L.C..
 * - Center portico (x = -3..+3): monumental dark-bronze & tan arched AL HAWAI TWIN TOWERS / الحواي توين تاورز entrance with RTA 241C sign.
 * - East podium (x = +3..+28): 24 Hrs OPEN NEW West [W] Zone SUPERMARKET / سوبرماركت المنطقة الغربية wrapping onto curved Amman St corner with UAE flag balcony.
 * - Upper massing: TWO distinct 13-story cream stucco twin towers separated by a clean sky gap revealing Al Gurg 212 behind, each with a central tall glass spine and flanking ornate white wrought-iron lattice balconies.
 */
export class KallosStudioTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'kallos_studio_tower',
    name: 'Al Hawai Twin Towers (Kallos · Al Zahed · New West Zone)',
    godotSlug: 'kallos_studio_tower',
    street: 'street2',
    category: 'building',
    summary:
      'Twin 13-story ornate cream stucco residential towers (Al Hawai Twin Towers) lining the north side of straight Street 26 with Kodak/Kallos Studio on the West corner, Al Zahed Pharmaceuticals, the central AL HAWAI TWIN TOWERS archway, and 24/7 New West Zone Supermarket on the East corner.',
    position: { x: 181, y: 0, z: 45 },
    rotationY: 0,
    bounds: { x: 58, y: 45, z: 20 },
    focusCamera: { x: 181, y: 9.0, z: 76 },
    focusTarget: { x: 181, y: 12.5, z: 45 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned Signage: Kodak/Kallos, Al Zahed, AL HAWAI TWIN TOWERS archway, New West Zone Supermarket, Posters & UAE Flag
    const kallosKodakSignMat = ctx.signage.getOrCreate('kallos_kodak_sign', {
      width: 1024,
      height: 192,
      roughness: 0.34,
      metalness: 0.1,
      emissiveColor: 0xffd97d,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.45,
      draw: (c) => {
        c.fillStyle = '#f3cc28';
        c.fillRect(0, 0, 360, 192);
        c.fillStyle = '#d12622';
        c.font = '800 74px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Kodak', 180, 80);
        c.fillStyle = '#1f2328';
        c.font = '600 28px sans-serif';
        c.fillText('express  Digital Solutions', 180, 144);
        c.fillStyle = '#232426';
        c.fillRect(360, 0, 664, 192);
        c.fillStyle = '#e5b852';
        c.font = '700 58px sans-serif';
        c.fillText('KALLOS', 550, 88);
        c.fillStyle = '#f4f6f8';
        c.font = '700 54px sans-serif';
        c.fillText('STUDIO', 830, 88);
        c.fillStyle = '#c8cdd4';
        c.font = '500 24px sans-serif';
        c.fillText('PHOTOGRAPHIC & PRINTING SERVICES', 692, 148);
      },
    });

    const alZahedMat = ctx.signage.getOrCreate('al_zahed_pharma_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xffe4e6,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#dde5ee';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 8;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = '#7f1d1d';
        c.font = '800 32px serif';
        c.textAlign = 'center';
        c.fillText('الزاهد للأدوية والمعدات الطبية ذ.م.م', cw / 2, 46);
        c.fillStyle = '#0f172a';
        c.font = '800 22px sans-serif';
        c.fillText('Al Zahed Pharmaceutical & Medical Equipment L.L.C.', cw / 2, 94);
      },
    });

    const alHawaiArchMat = ctx.signage.getOrCreate('al_hawai_twin_towers_arch', {
      width: 512,
      height: 192,
      emissiveColor: 0xffe4c4,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.65,
      draw: (c, cw, ch) => {
        c.fillStyle = '#a3896d';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#5c342e';
        c.fillRect(0, 0, cw, 22);
        c.fillStyle = '#7f1d1d';
        c.font = '800 44px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('الحواي توين تاورز', cw / 2, 74);
        c.font = '900 36px sans-serif';
        c.fillText('AL HAWAI TWIN TOWERS', cw / 2, 138);
      },
    });

    const westZoneMainMat = ctx.signage.getOrCreate('new_west_zone_main_fascia', {
      width: 1024,
      height: 160,
      emissiveColor: 0xfff5f5,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#dce2ea';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, cw, 18);
        c.fillStyle = '#15803d';
        c.fillRect(0, ch - 12, cw, 12);

        c.fillStyle = '#b91c1c';
        c.fillRect(14, 24, 72, 114);
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('24', 50, 62);
        c.fillStyle = '#fde047';
        c.font = '900 18px sans-serif';
        c.fillText('OPEN', 50, 108);

        c.fillStyle = '#991b1b';
        c.font = '900 48px sans-serif';
        c.textAlign = 'left';
        c.fillText('NEW West', 98, 84);

        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(412, 82, 37, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#15803d';
        c.lineWidth = 8;
        c.stroke();
        c.fillStyle = '#b91c1c';
        c.font = '900 44px serif';
        c.textAlign = 'center';
        c.fillText('W', 412, 86);

        c.fillStyle = '#991b1b';
        c.font = '900 50px sans-serif';
        c.textAlign = 'left';
        c.fillText('Zone', 464, 84);

        c.fillStyle = '#166534';
        c.font = '900 42px sans-serif';
        c.fillText('SUPERMARKET', 620, 62);
        c.font = '800 32px serif';
        c.fillText('سوبرماركت المنطقة الغربية', 624, 114);
      },
    });

    const westZoneWindowMat = ctx.signage.getOrCreate('new_west_zone_storefront_posters', {
      width: 1024,
      height: 256,
      emissiveColor: 0xeaffea,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.65,
      draw: (c, _cw, ch) => {
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, 0, 290, ch);
        c.fillStyle = '#f97316';
        c.fillRect(290, 0, 120, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 32px sans-serif';
        c.textAlign = 'center';
        c.fillText('AL RAWABI', 145, 72);
        c.fillStyle = '#fef08a';
        c.font = '700 24px sans-serif';
        c.fillText('FRESH DAILY', 145, 130);

        c.fillStyle = '#4d7c0f';
        c.fillRect(410, 0, 250, ch);
        c.fillStyle = '#1e293b';
        c.fillRect(442, 62, 186, 194);
        c.fillStyle = '#ffffff';
        c.font = '800 34px sans-serif';
        c.fillText('WELCOME', 535, 38);
        c.fillStyle = '#bbf7d0';
        c.font = '700 24px sans-serif';
        c.fillText('OPEN 24/7', 535, 155);

        c.fillStyle = '#dc2626';
        c.fillRect(660, 0, 180, ch);
        c.fillStyle = '#15803d';
        c.fillRect(840, 0, 184, ch);
        c.fillStyle = '#ffffff';
        c.font = '800 28px sans-serif';
        c.fillText('HOME MADE', 750, 96);
        c.fillText('IN THE UAE', 750, 140);
        c.fillStyle = '#fef08a';
        c.fillText('24/7', 932, 118);
      },
    });

    const uaeFlagMat = ctx.signage.getOrCreate('west_zone_uae_flag', {
      width: 256,
      height: 128,
      side: THREE.DoubleSide,
      draw: (c, cw, ch) => {
        c.fillStyle = '#00732f';
        c.fillRect(64, 0, cw - 64, ch / 3);
        c.fillStyle = '#ffffff';
        c.fillRect(64, ch / 3, cw - 64, ch / 3);
        c.fillStyle = '#000000';
        c.fillRect(64, (2 * ch) / 3, cw - 64, ch / 3);
        c.fillStyle = '#ff0000';
        c.fillRect(0, 0, 64, ch);
      },
    });

    const w = 56.0; // World X (x = 153..209) along straight Street 26
    const d = 19.6; // World Z (z = 35.2..54.8)
    const hw = w / 2;
    const hd = d / 2;
    const podiumH = 5.4;
    const towerH = 38.2;

    // 2. Shared Ground-Floor Grooved Warm Brown Sandstone Podium + White Cantilevered Canopy
    this.addBox(ctx, group, w, podiumH, d, mats.kallosBrownStone, 0, podiumH / 2, 0);
    for (const gy of [1.2, 2.4, 3.6, 4.8]) {
      this.addBox(ctx, group, w + 0.14, 0.1, d + 0.14, mats.alGurgCreamStucco, 0, gy, 0, false);
    }
    // Crisp white cantilevered fascia cornice wrapping South (+Z), West (-X) & East (+X) fronts
    this.addBox(ctx, group, w + 1.0, 1.35, d + 1.0, mats.alNoorWhiteCladding, 0, podiumH - 0.55, 0);
    // Red upper pinstripe along the East (New West Zone) half of the cornice
    this.addBox(ctx, group, 25.0, 0.16, 0.22, mats.barrierRed, 16.0, podiumH + 0.12, hd + 0.48, false);
    this.addBox(ctx, group, 0.22, 0.16, d + 1.0, mats.barrierRed, hw + 0.48, podiumH + 0.12, 0, false);

    // Podium hedge planters along top parapet edge
    for (let px = -24; px <= 24; px += 4.8) {
      if (Math.abs(px) < 4.5) continue;
      this.addBox(ctx, group, 3.2, 0.85, 0.65, mats.treeFoliage, px, podiumH + 0.52, hd - 0.1, false);
    }

    // 2A. West Corner (-X & South-West): Kodak Express / KALLOS PHOTOGRAPHIC STUDIO + electrical cabinet
    this.addBox(ctx, group, 0.35, 3.0, 10.6, mats.trioDarkGranite, -hw - 0.02, 1.6, 2.2, false);
    this.addBox(ctx, group, 0.25, 2.5, 9.8, mats.palmInteriorGlow, -hw - 0.1, 1.55, 2.2, false);
    this.addBox(ctx, group, 0.45, 1.35, 10.8, mats.palmBlackSteel, -hw - 0.24, 3.65, 2.2);
    this.addPlane(ctx, group, 10.4, 1.22, kallosKodakSignMat, -hw - 0.52, 3.65, 2.2, -Math.PI / 2);
    this.addPlane(ctx, group, 7.6, 1.22, kallosKodakSignMat, -hw + 4.2, 3.65, hd + 0.52, 0);
    this.addBox(ctx, group, 1.4, 1.65, 0.85, mats.alNoorSlateBand, -hw - 1.15, 0.82, 4.6);

    // 2B. South-West Podium (x = -19..-4): 3 white louvered shutters + Al Zahed Pharmaceutical & Medical Equipment L.L.C.
    for (const lx of [-18.2, -14.8, -11.4]) {
      this.addBox(ctx, group, 2.5, 3.05, 0.22, mats.louverDoor, lx, 1.65, hd + 0.08, false);
    }
    this.addBox(ctx, group, 3.8, 3.4, 0.4, mats.trioDarkGranite, -7.2, 1.7, hd + 0.02, false);
    this.addBox(ctx, group, 3.2, 2.8, 0.2, mats.trioBlueGlass, -7.2, 1.6, hd + 0.16, false);
    this.addPlane(ctx, group, 6.2, 1.15, alZahedMat, -7.2, podiumH - 0.55, hd + 0.54, 0);

    // 2C. Center Monumental Portico (x = -3.8..+3.8): الحواي توين تاورز / AL HAWAI TWIN TOWERS archway
    this.addBox(ctx, group, 8.2, 6.2, 2.6, mats.kallosBrownStone, 0, 3.1, hd + 0.65);
    this.addBox(ctx, group, 8.5, 0.5, 2.9, mats.saeedBrownPier, 0, 6.25, hd + 0.65);
    this.addBox(ctx, group, 5.2, 3.35, 1.8, mats.trioDarkGranite, 0, 1.68, hd + 1.12, false);
    this.addPlane(ctx, group, 7.8, 2.45, alHawaiArchMat, 0, 4.75, hd + 1.98, 0);

    // 2D. South-East & East Corner (x = +4.4..+28 & +X East face): 24/7 NEW West Zone SUPERMARKET
    this.addPlane(ctx, group, 23.6, 1.32, westZoneMainMat, 16.2, podiumH - 0.55, hd + 0.54, 0);
    this.addPlane(ctx, group, 22.8, 3.65, westZoneWindowMat, 16.2, 1.95, hd + 0.1, 0);
    // Wrap-around East (+X) facade facing curved Amman St intersection
    this.addPlane(ctx, group, 18.8, 1.32, westZoneMainMat, hw + 0.54, podiumH - 0.55, 0, Math.PI / 2);
    this.addPlane(ctx, group, 17.8, 3.65, westZoneWindowMat, hw + 0.1, 1.95, 0, Math.PI / 2);

    // 3. TWO DISTINCT 13-STORY CREAM STUCCO TWIN TOWERS separated by a clean 5.2m sky gap
    const tw = 24.4;
    const td = 18.0;
    const floors = 12;
    const fH = towerH / floors;

    for (const tx of [-15.0, 15.0]) {
      // Main tower body
      this.addBox(ctx, group, tw, towerH, td, mats.alGurgCreamStucco, tx, podiumH + towerH / 2, 0);
      // Central projecting warm-tan framed tall glass spine
      this.addBox(ctx, group, 6.8, towerH + 0.8, 0.7, mats.kallosBrownStone, tx, podiumH + towerH / 2 + 0.2, td / 2 + 0.15);
      this.addBox(ctx, group, 5.2, towerH - 0.8, 0.82, mats.damasWindowGreen, tx, podiumH + towerH / 2, td / 2 + 0.18, false);
      // Opposite North (-Z) glass spine
      this.addBox(ctx, group, 5.2, towerH - 0.8, 0.3, mats.damasWindowGreen, tx, podiumH + towerH / 2, -td / 2 - 0.06, false);

      // Flanking corner windows on South (+Z), North (-Z), and side elevations
      for (const ox of [-9.4, 9.4]) {
        this.addBox(ctx, group, 2.4, towerH - 1.6, 0.22, mats.damasWindowGreen, tx + ox, podiumH + towerH / 2, td / 2 + 0.04, false);
        this.addBox(ctx, group, 2.4, towerH - 1.6, 0.22, mats.damasWindowGreen, tx + ox, podiumH + towerH / 2, -td / 2 - 0.04, false);
      }

      for (let i = 0; i < floors; i++) {
        const y = podiumH + i * fH + 0.45;
        // Horizontal spandrel mullions across central glass spine & floor slabs
        this.addBox(ctx, group, 6.9, 0.34, 0.9, mats.alGurgCreamStucco, tx, y, td / 2 + 0.22, false);
        this.addBox(ctx, group, tw + 0.2, 0.22, td + 0.2, mats.kallosBrownStone, tx, y, 0, false);

        // Flanking ornate white wrought-iron mashrabiya lattice balconies (South +Z & North -Z)
        for (const ox of [-5.8, 5.8]) {
          this.addBox(ctx, group, 3.8, 0.22, 1.3, mats.alGurgCreamStucco, tx + ox, y, td / 2 + 0.55, false);
          this.addBox(ctx, group, 3.8, 0.92, 0.14, mats.mashrabiyaLattice, tx + ox, y + 0.55, td / 2 + 1.14, false);

          this.addBox(ctx, group, 3.8, 0.22, 1.2, mats.alGurgCreamStucco, tx + ox, y, -td / 2 - 0.5, false);
          this.addBox(ctx, group, 3.8, 0.92, 0.14, mats.mashrabiyaLattice, tx + ox, y + 0.55, -td / 2 - 1.04, false);
        }

        // Side balconies on outer West/East & inner gap faces
        for (const side of [-1, 1]) {
          const sx = tx + side * (tw / 2);
          for (const bz of [-4.4, 4.4]) {
            this.addBox(ctx, group, 1.15, 0.22, 3.6, mats.alGurgCreamStucco, sx + side * 0.48, y, bz, false);
            this.addBox(ctx, group, 0.14, 0.92, 3.6, mats.mashrabiyaLattice, sx + side * 0.98, y + 0.55, bz, false);
          }
        }
      }

      // Stepped cream & brown-stone crown parapet on each twin tower
      this.addBox(ctx, group, tw + 0.4, 1.5, td + 0.4, mats.kallosBrownStone, tx, podiumH + towerH + 0.75, 0);
      this.addBox(ctx, group, 11, 2.2, 9, mats.alGurgCreamStucco, tx, podiumH + towerH + 2.2, 0);
    }

    // UAE Flag flying on the 2nd-floor SE corner balcony above New West Zone Supermarket
    this.addCylinder(ctx, group, 0.04, 0.04, 3.2, mats.chromeTrim, hw - 1.4, podiumH + 2.4, hd + 0.85, 8, false);
    const flag = this.addPlane(ctx, group, 2.2, 1.15, uaeFlagMat, hw - 0.35, podiumH + 3.1, hd + 0.85, 0.42);
    flag.castShadow = false;
  }
}
