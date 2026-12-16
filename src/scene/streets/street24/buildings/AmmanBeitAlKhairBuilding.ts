import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

const WORLD_POS = { x: -984.89, z: -360.43 };
const FOCUS_CAM = { x: -982.0, z: -436.0 };
const FOCUS_TGT = { x: WORLD_POS.x, z: -376.0 };

/**
 * Beit Al Khair Society & VIVA Supermarket Building along Amman St (D97) immediately east of NMC Specialty Hospital.
 * Rebuilt natively at 1:1 OSM scale (37.8 m × 57.0 m × 18.2 m, uniformScale = 1) preserving the real C-shaped OSM courtyard:
 * - 4-story (G+3) crisp warm ivory-limestone institutional building with gently arched central attic parapet
 * - Iconic emerald-green top frieze: `BEIT AL KHAIR SOCIETY` + central ornate green mosque-arch crest + `جمعية بيت الخير`
 * - Projecting West (-X) corner wing facing NMC Hospital with a curved arched gable pediment, green emblem,
 *   stacked Arabic/English titles, and glazed charity entrance hall
 * - Three continuous horizontal recessed blue-glass ribbon window galleries separated by clean ivory floor bands
 * - Ground floor featuring bright red/charcoal `VIVA — FRESHER. CHEAPER. BETTER. فيفا` supermarket with
 *   `ALWAYS THE CHEAPEST` column banner and espresso-bronze `Thai FOOT SPA`
 */
export class AmmanBeitAlKhairBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_beit_al_khair',
    name: 'Beit Al Khair Society & VIVA Building',
    godotSlug: 'amman_beit_al_khair',
    street: 'street24',
    category: 'building',
    summary:
      '1:1 4-story ivory-limestone C-shaped institutional building beside NMC Specialty Hospital featuring emerald-green Beit Al Khair Society signage, arched West corner wing, horizontal ribbon galleries, VIVA Supermarket, and Thai Foot Spa.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: 0.0559,
    bounds: { x: 37.8, y: 18.4, z: 57.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 10.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 8.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const totalW = 37.8;
    const totalD = 57.0;
    const h = 16.0; // G(4.4) + 3 floors(3 × 3.2 = 9.6) + top frieze parapet(2.0) = 16.0 m
    const hw = totalW * 0.5; // 18.9
    const hd = totalD * 0.5; // 28.5

    // Main front facade width (East +X main hall = 29.4 m) + Projecting West (-X) corner wing (8.4 m)
    const sideW = 8.4;
    const mainW = totalW - sideW; // 29.4 m
    const mainCenterX = sideW * 0.5; // +4.2
    const westWingX = -hw + sideW * 0.5; // -14.7

    // 1. Real C-shaped OSM massing (front North block + full-depth West spine + rear South block enclosing East light court!)
    // Front North block (z = -28.5 .. -5.0, depth 23.5 m)
    this.addBox(ctx, group, mainW, h, 23.5, m.alGurgCreamStucco, mainCenterX, h * 0.5, -hd + 11.75);
    // Rear South block (z = +5.8 .. +28.5, depth 22.7 m)
    this.addBox(ctx, group, mainW - 0.6, h, 22.7, m.alGurgCreamStucco, mainCenterX - 0.3, h * 0.5, hd - 11.35);
    // Connecting West spine spanning full 57 m depth (x = -18.9 .. +2.0 across center court)
    this.addBox(ctx, group, 20.6, h, 11.2, m.alGurgCreamStucco, -hw + 10.3, h * 0.5, 0.4);
    // Projecting West (-X) corner entrance wing (slightly proud by 0.9 m at North and taller by +0.8 m, matching Photo 4!)
    this.addBox(ctx, group, sideW, h + 0.6, totalD - 0.6, m.alGurgCreamStucco, westWingX, (h + 0.6) * 0.5, -0.2);

    // Subtle recessed cream-ivory parapet coping
    this.addBox(ctx, group, mainW + 0.3, 0.35, 23.8, m.p557SandBeige, mainCenterX, h + 0.16, -hd + 11.75);
    this.addBox(ctx, group, sideW + 0.3, 0.35, totalD - 0.2, m.p557SandBeige, westWingX, h + 0.72, -0.2);

    // Curved arched parapet crest atop the projecting West (-X) corner wing (signature detail in Photo 4!)
    const westArchShape = new THREE.Shape();
    westArchShape.moveTo(-sideW * 0.5, 0);
    westArchShape.lineTo(sideW * 0.5, 0);
    westArchShape.lineTo(sideW * 0.5, 0.45);
    westArchShape.quadraticCurveTo(0, 1.95, -sideW * 0.5, 0.45);
    westArchShape.closePath();
    const westArchGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(westArchShape, { depth: 0.55, bevelEnabled: false, curveSegments: 16 }),
    );
    const westArchMesh = new THREE.Mesh(westArchGeo, m.alGurgCreamStucco);
    westArchMesh.position.set(westWingX, h + 0.55, -hd - 0.52);
    westArchMesh.castShadow = true;
    group.add(westArchMesh);

    // Gently stepped central attic crown over the main Beit Al Khair frieze
    this.addBox(ctx, group, 14.0, 0.75, 0.5, m.alGurgCreamStucco, mainCenterX, h + 0.35, -hd + 0.22);

    // 2. Three continuous horizontal blue-glass ribbon window galleries on Main North Facade (y = 4.6, 7.8, 11.0)
    for (let idx = 0; idx < 3; idx++) {
      const fy = 4.6 + idx * 3.15;
      // Continuous reflective blue-grey ribbon window strip
      this.addBox(ctx, group, mainW - 1.6, 2.05, 0.2, m.trioBlueGlass, mainCenterX, fy + 1.25, -hd - 0.04);
      // Crisp white vertical mullions along the ribbon glass
      for (let mx = mainCenterX - mainW * 0.5 + 2.0; mx <= mainCenterX + mainW * 0.5 - 2.0; mx += 2.8) {
        this.addBox(ctx, group, 0.14, 2.05, 0.26, m.alNoorWhiteCladding, mx, fy + 1.25, -hd - 0.08);
      }
      // Projecting horizontal limestone floor slab / gallery ledge
      this.addBox(ctx, group, mainW + 0.25, 0.96, 0.7, m.alGurgCreamStucco, mainCenterX, fy + 0.3, -hd - 0.34);
      this.addBox(ctx, group, mainW + 0.2, 0.16, 0.66, m.p557SandBeige, mainCenterX, fy - 0.2, -hd - 0.32);

      // Subtle greenery planters on the top (3rd-floor) recessed balcony gallery (visible in Photo 4!)
      if (idx === 2) {
        for (const px of [mainCenterX + 8.0, mainCenterX + 2.0, mainCenterX - 5.0]) {
          this.addBox(ctx, group, 2.8, 0.65, 0.35, m.damasRoofTileGreen, px, fy + 0.95, -hd - 0.22);
        }
      }

      // Projecting West corner wing North (-Z) windows
      this.addBox(ctx, group, sideW - 1.8, 1.9, 0.2, m.trioBlueGlass, westWingX, fy + 1.2, -hd - 0.52);
      this.addBox(ctx, group, sideW + 0.15, 0.9, 0.55, m.alGurgCreamStucco, westWingX, fy + 0.28, -hd - 0.66);

      // Long West flank (-X, facing NMC side street) horizontal ribbon windows spanning the full 57 m depth
      for (let wz = -hd + 5.5; wz <= hd - 5.5; wz += 9.5) {
        this.addBox(ctx, group, 0.2, 1.95, 7.6, m.trioBlueGlass, -hw - 0.04, fy + 1.2, wz);
        this.addBox(ctx, group, 0.58, 0.88, 8.2, m.alGurgCreamStucco, -hw - 0.28, fy + 0.28, wz);
      }
      // East flank (+X) windows on front & rear wings
      for (const wz of [-hd + 6.5, -hd + 16.5, hd - 16.5, hd - 6.5]) {
        this.addBox(ctx, group, 0.2, 1.95, 6.2, m.trioBlueGlass, hw + 0.04, fy + 1.2, wz);
      }
    }

    // 3. Signature emerald-green top frieze: BEIT AL KHAIR SOCIETY + green mosque crest + جمعية بيت الخير
    const beitFrieze = ctx.signage.getOrCreate('amman_beit_al_khair_frieze_v2', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.74,
      draw: (c) => {
        c.fillStyle = '#e7dec9';
        c.fillRect(0, 0, 1024, 192);
        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // Emerald-green English title (left/+X)
        c.fillStyle = '#14532d';
        c.font = '900 36px sans-serif';
        c.fillText('BEIT AL KHAIR SOCIETY', 238, 100);

        // Central ornate green arched mosque crest emblem
        c.fillStyle = '#15803d';
        c.fillRect(474, 34, 76, 124);
        c.fillStyle = '#e7dec9';
        c.fillRect(486, 52, 52, 88);
        c.fillStyle = '#15803d';
        c.font = '900 22px sans-serif';
        c.fillText('بيت', 512, 82);
        c.fillText('الخير', 512, 114);

        // Emerald-green Arabic title (right/-X)
        c.fillStyle = '#14532d';
        c.font = '900 48px sans-serif';
        c.fillText('جمعية بيت الخير', 782, 100);
      },
    });
    this.addPlane(ctx, group, mainW - 0.5, 2.75, beitFrieze, mainCenterX, 14.55, -hd - 0.08, Math.PI);

    // West corner wing North arched crest & stacked Arabic/English labels (matching Photo 4!)
    const westCornerCrest = ctx.signage.getOrCreate('amman_beit_west_corner_front', {
      width: 256,
      height: 256,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.7,
      draw: (c) => {
        c.fillStyle = '#e7dec9';
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = '#15803d';
        c.fillRect(92, 22, 72, 112);
        c.fillStyle = '#e7dec9';
        c.fillRect(102, 36, 52, 82);
        c.fillStyle = '#14532d';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 26px sans-serif';
        c.fillText('جمعية بيت الخير', 128, 178);
        c.font = '800 18px sans-serif';
        c.fillText('Beit Al Khair Society', 128, 222);
      },
    });
    this.addPlane(ctx, group, sideW - 1.2, 4.4, westCornerCrest, westWingX, 14.8, -hd - 0.58, Math.PI);

    // West flank (-X, facing NMC Hospital) side banner
    const beitWestFlank = ctx.signage.getOrCreate('amman_beit_west_flank_v2', {
      width: 512,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.68,
      draw: (c) => {
        c.fillStyle = '#e7dec9';
        c.fillRect(0, 0, 512, 160);
        c.fillStyle = '#14532d';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 38px sans-serif';
        c.fillText('BEIT AL KHAIR SOCIETY', 256, 54);
        c.font = '800 36px sans-serif';
        c.fillText('جمعية بيت الخير', 256, 114);
      },
    });
    this.addPlane(ctx, group, 18.0, 2.4, beitWestFlank, -hw - 0.08, 14.6, -6.0, -Math.PI / 2);

    // 4. Ground-floor storefronts: VIVA Supermarket (red/charcoal + ALWAYS THE CHEAPEST column) & Thai FOOT SPA
    this.addBox(ctx, group, mainW - 0.4, 4.2, 0.22, m.trioDarkGranite, mainCenterX, 2.1, -hd - 0.04);
    for (const gx of [15.5, 10.5, 5.5, 0.5, -4.5, -8.5]) {
      this.addBox(ctx, group, 4.1, 2.65, 0.16, m.sapphireCurtainWall, gx, 1.4, -hd - 0.16);
    }
    // West wing ground charity entrance glass & green fascia
    this.addBox(ctx, group, sideW - 1.6, 3.2, 0.2, m.sapphireCurtainWall, westWingX, 1.6, -hd - 0.56);

    const vivaSpaSign = ctx.signage.getOrCreate('amman_beit_viva_spa_sign_v2', {
      width: 1024,
      height: 144,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.9,
      draw: (c) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // Left (+X): VIVA red badge + charcoal slogan + Arabic فيفا
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, 118, 144);
        c.fillStyle = '#ffffff';
        c.font = '900 42px sans-serif';
        c.fillText('VIVA', 59, 72);

        c.fillStyle = '#1f2937';
        c.fillRect(118, 0, 442, 144);
        c.fillStyle = '#ffffff';
        c.font = '900 30px sans-serif';
        c.fillText('FRESHER. CHEAPER. BETTER.', 339, 72);

        c.fillStyle = '#dc2626';
        c.fillRect(560, 0, 96, 144);
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.fillText('فيفا', 608, 72);

        // Right (-X): Thai FOOT SPA (dark espresso with orange-gold typography)
        c.fillStyle = '#451a03';
        c.fillRect(656, 0, 368, 144);
        c.fillStyle = '#fb923c';
        c.font = '900 38px sans-serif';
        c.fillText('Thai FOOT SPA', 840, 72);
      },
    });
    this.addPlane(ctx, group, mainW - 0.4, 1.5, vivaSpaSign, mainCenterX, 3.65, -hd - 0.24, Math.PI);

    // Signature navy & yellow "ALWAYS THE CHEAPEST" vertical VIVA column poster (visible in Photo 4!)
    const vivaPillarBanner = ctx.signage.getOrCreate('amman_beit_viva_pillar', {
      width: 160,
      height: 256,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, 160, 256);
        c.fillStyle = '#facc15';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 22px sans-serif';
        c.fillText('ALWAYS THE', 80, 68);
        c.font = '900 26px sans-serif';
        c.fillText('CHEAPEST', 80, 112);
        c.strokeStyle = '#facc15';
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(46, 162);
        c.lineTo(74, 196);
        c.lineTo(120, 142);
        c.stroke();
      },
    });
    this.addPlane(ctx, group, 2.2, 2.7, vivaPillarBanner, 1.4, 1.45, -hd - 0.26, Math.PI);

    // Rooftop mechanical rooms (matching the subtle cream/terracotta crown visible behind Beit Al Khair in Photo 4!)
    this.addBox(ctx, group, 9.5, 2.4, 8.0, m.rooftopConcrete, 2.0, h + 1.2, -10.0);
    this.addBox(ctx, group, 8.0, 2.0, 6.5, m.rooftopConcrete, -6.0, h + 1.0, 14.0);
  }
}
