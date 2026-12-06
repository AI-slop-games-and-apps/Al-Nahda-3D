import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-186, -22);
const FOCUS_CAM = street24LocalToWorld(-164, -56);
const FOCUS_TGT = street24LocalToWorld(-186, -22);

/**
 * Tiger Tower (Kerala Castle Restaurant / Jupiter Al Nahda Polyclinic / Al Manahool Pharmacy).
 * SW corner of the 19A St / Amman St Roundabout:
 * - 15-story cool metallic-silver & ivory composite tower with central dark navy glass spine
 * - Iconic rooftop TIGER lettering with orange roaring tiger emblem facing the roundabout & 19A St
 * - North (-z) roundabout podium: black-and-gold KERALA CASTLE RESTAURANT
 * - East (+x) 19A St podium: magenta-plum JUPITER AL NAHDA POLYCLINIC L.L.C., AL MANAHOOL PHARMACY,
 *   circular illuminated pharmacy pylon sign, protruding rounded blue-glass balconies & vertical stairwell slit
 */
export class TigerTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'tiger_tower_kerala_castle',
    name: 'Tiger Tower (Kerala Castle & Jupiter Polyclinic)',
    godotSlug: 'tiger_tower_kerala_castle',
    street: 'street24',
    category: 'building',
    summary:
      '15-story metallic-silver corner tower at the 19A St / Amman St Roundabout featuring rooftop TIGER emblem signage, central navy glass spine, curved blue-glass 19A St balconies, Kerala Castle Restaurant black-and-gold podium, Jupiter Al Nahda Polyclinic, and Al Manahool Pharmacy.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 25, y: 46, z: 22 },
    focusCamera: { x: FOCUS_CAM.x, y: 12.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 19.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 24.0;
    const d = 21.0;
    const hw = w / 2;
    const hd = d / 2;
    const podiumH = 5.4;
    const towerH = 39.2;

    // 1. Building-owned signage (iconic glowing blue-white bilingual TIGER · تايجر rooftop crown sign)
    const tigerCrownSignMat = ctx.signage.getOrCreate('tiger_tower_crown_sign', {
      width: 512,
      height: 160,
      roughness: 0.24,
      metalness: 0.18,
      emissiveColor: 0x9cd6ff,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 1.48,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, cw, ch);
        bg.addColorStop(0, '#0f1b30');
        bg.addColorStop(0.5, '#162844');
        bg.addColorStop(1, '#0f1b30');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#60a5fa';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);

        // Glowing stylized orange tiger head emblem centered between TIGER and تايجر
        c.save();
        c.translate(cw * 0.5, ch / 2);
        c.shadowColor = '#fb923c';
        c.shadowBlur = 14;
        c.fillStyle = '#fb923c';
        c.beginPath();
        c.arc(0, 0, 40, 0, Math.PI * 2);
        c.fill();
        // Ears
        c.beginPath();
        c.arc(-28, -29, 12, 0, Math.PI * 2);
        c.arc(28, -29, 12, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
        // Bright cream muzzle & dark stripes
        c.fillStyle = '#fff7ed';
        c.beginPath();
        c.ellipse(0, 11, 20, 14, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#0f172a';
        for (const sx of [-21, -9, 9, 21]) {
          c.fillRect(sx - 2.5, -28, 5, 14);
        }
        c.fillRect(-13, -7, 7, 6);
        c.fillRect(6, -7, 7, 6);
        c.beginPath();
        c.moveTo(-8, 5);
        c.lineTo(8, 5);
        c.lineTo(0, 14);
        c.closePath();
        c.fill();
        c.restore();

        // Crisp illuminated electric blue-white bilingual TIGER / تايجر channel lettering
        c.save();
        c.shadowColor = '#60a5fa';
        c.shadowBlur = 18;
        c.fillStyle = '#f0f8ff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('TIGER', 22, ch / 2 + 4);
        c.font = '900 54px serif';
        c.textAlign = 'right';
        c.fillText('تايجر', cw - 22, ch / 2 + 2);
        c.restore();
      },
    });

    const keralaCastleSignMat = ctx.signage.getOrCreate('tiger_kerala_castle_sign', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.35,
      emissiveColor: 0xffdf99,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, '#0f1014');
        grad.addColorStop(0.5, '#1c1917');
        grad.addColorStop(1, '#0f1014');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d4af37';
        c.lineWidth = 6;
        c.strokeRect(8, 8, cw - 16, ch - 16);

        // Golden turret emblem left
        c.fillStyle = '#eab308';
        c.fillRect(46, 56, 56, 82);
        c.fillRect(40, 42, 16, 18);
        c.fillRect(66, 42, 16, 18);
        c.fillRect(92, 42, 16, 18);
        c.fillStyle = '#18181b';
        c.fillRect(64, 96, 20, 42);

        // Arabic & English title
        c.fillStyle = '#facc15';
        c.font = '700 44px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('مطعم كيرالا كاستل', cw * 0.54, 58);

        c.fillStyle = '#fde047';
        c.font = '900 56px sans-serif';
        c.fillText('KERALA CASTLE', cw * 0.54, 118);

        c.fillStyle = '#f8fafc';
        c.font = '700 24px sans-serif';
        c.fillText('RESTAURANT  •  SOUTH INDIAN & MALABAR', cw * 0.54, 162);
      },
    });

    const jupiterPolyclinicSignMat = ctx.signage.getOrCreate('tiger_jupiter_polyclinic_sign', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.15,
      emissiveColor: 0xffd6f0,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, '#86198f');
        grad.addColorStop(0.55, '#9d174d');
        grad.addColorStop(1, '#701a75');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f5d0fe';
        c.lineWidth = 4;
        c.strokeRect(6, 6, cw - 12, ch - 12);

        // White medical cross & ring logo
        c.strokeStyle = '#ffffff';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(82, ch / 2, 44, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillRect(70, ch / 2 - 26, 24, 52);
        c.fillRect(56, ch / 2 - 12, 52, 24);

        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('JUPITER', 150, 68);

        c.fillStyle = '#f5d0fe';
        c.font = '700 32px sans-serif';
        c.fillText('AL NAHDA POLYCLINIC L.L.C.', 150, 128);

        c.fillStyle = '#ffffff';
        c.font = '700 38px serif';
        c.textAlign = 'right';
        c.fillText('مجمع جوبيتر النهضة الطبي', cw - 36, 70);
      },
    });

    const alManahoolPharmacyMat = ctx.signage.getOrCreate('tiger_al_manahool_pharmacy', {
      width: 512,
      height: 160,
      roughness: 0.3,
      metalness: 0.1,
      emissiveColor: 0xd8fff5,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0f766e';
        c.fillRect(0, 0, cw, 16);
        c.fillRect(0, ch - 16, cw, 16);

        // Green pharmacy cross
        c.fillStyle = '#059669';
        c.fillRect(36, 44, 24, 72);
        c.fillRect(12, 68, 72, 24);

        c.fillStyle = '#0f766e';
        c.font = '800 36px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('AL MANAHOOL', 106, 62);
        c.fillStyle = '#15803d';
        c.font = '800 32px sans-serif';
        c.fillText('PHARMACY  صيدلية', 106, 112);
      },
    });

    const roundPharmacyMat = ctx.signage.getOrCreate('tiger_round_pharmacy_disc', {
      width: 256,
      height: 256,
      roughness: 0.25,
      metalness: 0.1,
      emissiveColor: 0xccffea,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#059669';
        c.lineWidth = 18;
        c.beginPath();
        c.arc(cw / 2, ch / 2, 112, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#059669';
        c.fillRect(cw / 2 - 22, ch / 2 - 64, 44, 128);
        c.fillRect(cw / 2 - 64, ch / 2 - 22, 128, 44);
      },
    });

    // 2. Ground-Floor Commercial Podium (Kerala Castle on North -z, Jupiter Polyclinic & Al Manahool on East +x)
    this.addBox(ctx, group, w + 0.6, podiumH, d + 0.6, mats.trioDarkGranite, 0, podiumH / 2, 0);
    this.addBox(ctx, group, w + 1.2, 0.45, d + 1.2, mats.trioAluminum, 0, podiumH + 0.18, 0);

    // Dark charcoal granite structural corner piers
    for (const px of [-hw - 0.1, hw + 0.1]) {
      for (const pz of [-hd - 0.1, hd + 0.1]) {
        this.addBox(ctx, group, 1.4, podiumH + 0.4, 1.4, mats.trioDarkGranite, px, podiumH / 2, pz);
      }
    }

    // North (-z) Roundabout storefront: KERALA CASTLE RESTAURANT
    this.addBox(ctx, group, 15.2, 1.85, 0.45, mats.trioDarkGranite, 1.4, 4.35, -hd - 0.32);
    this.addPlane(ctx, group, 14.8, 1.65, keralaCastleSignMat, 1.4, 4.35, -hd - 0.56, Math.PI);
    // Warm glazed restaurant dining windows & entrance doorway
    for (const gx of [-3.6, 1.4, 6.2]) {
      this.addBox(ctx, group, 4.2, 3.1, 0.24, mats.palmInteriorGlow, gx, 1.7, -hd - 0.26, false);
      this.addBox(ctx, group, 0.16, 3.2, 0.34, mats.trioDarkGranite, gx - 2.15, 1.7, -hd - 0.28, false);
    }
    // West (-x) side of North podium: subtle cream/pharmacy extension
    this.addBox(ctx, group, 5.2, 1.65, 0.36, mats.alNoorWhiteCladding, -8.8, 4.35, -hd - 0.28);
    this.addPlane(ctx, group, 4.8, 1.45, alManahoolPharmacyMat, -8.8, 4.35, -hd - 0.48, Math.PI);
    this.addBox(ctx, group, 4.4, 3.0, 0.22, mats.trioBlueGlass, -8.8, 1.65, -hd - 0.24, false);

    // East (+x) 19A St storefront: JUPITER AL NAHDA POLYCLINIC + AL MANAHOOL PHARMACY
    this.addBox(ctx, group, 0.42, 1.85, 12.2, mats.trioDarkGranite, hw + 0.32, 4.35, 2.6);
    this.addPlane(ctx, group, 11.8, 1.65, jupiterPolyclinicSignMat, hw + 0.56, 4.35, 2.6, Math.PI / 2);
    for (const gz of [-1.2, 2.6, 6.4]) {
      this.addBox(ctx, group, 0.24, 3.05, 3.2, mats.palmInteriorGlow, hw + 0.26, 1.68, gz, false);
    }

    // NE corner (+x, -z) Al Manahool Pharmacy + circular projecting sign
    this.addBox(ctx, group, 0.38, 1.65, 5.8, mats.alNoorWhiteCladding, hw + 0.28, 4.35, -6.6);
    this.addPlane(ctx, group, 5.4, 1.45, alManahoolPharmacyMat, hw + 0.5, 4.35, -6.6, Math.PI / 2);
    this.addBox(ctx, group, 0.22, 3.0, 4.8, mats.trioBlueGlass, hw + 0.24, 1.65, -6.6, false);

    // Circular projecting pharmacy light-box sign sticking out on NE corner
    this.addBox(ctx, group, 0.9, 0.14, 0.14, mats.darkSteel, hw + 0.75, 4.2, -9.8, false);
    const discGeo = ctx.geometries.cylinder(0.68, 0.68, 0.22, 20);
    const disc = new THREE.Mesh(discGeo, mats.chromeTrim);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(hw + 1.35, 4.2, -9.8);
    group.add(disc);
    this.addPlane(ctx, group, 1.24, 1.24, roundPharmacyMat, hw + 1.35, 4.2, -9.94, Math.PI);
    this.addPlane(ctx, group, 1.24, 1.24, roundPharmacyMat, hw + 1.35, 4.2, -9.66, 0);

    // 3. Main 14-story deep sapphire reflective curtain-wall & silver-striped residential tower shaft (IMG_155703 & IMG_155706)
    this.addBox(ctx, group, w, towerH, d, mats.sapphireCurtainWall, 0, podiumH + towerH / 2, 0);

    // Horizontal silver-white spandrel bands along South & West curtain-wall flanks (IMG_155703)
    for (let s = 0; s < 13; s++) {
      const sy = podiumH + 1.4 + s * 2.95;
      this.addBox(ctx, group, 11.4, 0.46, 0.24, mats.alNoorWhiteCladding, -5.8, sy, hd + 0.06, false);
      this.addBox(ctx, group, 0.24, 0.46, d - 1.6, mats.alNoorWhiteCladding, -hw - 0.06, sy, 0, false);
    }

    // Corner vertical silver aluminum cladding piers
    for (const cx of [-hw + 0.7, hw - 0.7]) {
      for (const cz of [-hd + 0.7, hd - 0.7]) {
        this.addBox(ctx, group, 1.7, towerH + 1.2, 1.7, mats.alNoorWhiteCladding, cx, podiumH + towerH / 2 + 0.5, cz);
      }
    }

    // North (-z) Central tall reflective navy-blue glass curtain-wall spine
    this.addBox(ctx, group, 5.2, towerH - 0.6, 0.42, mats.alNoorCobaltGlass, 0, podiumH + towerH / 2, -hd - 0.12, false);
    for (const sx of [-2.75, 2.75]) {
      this.addBox(ctx, group, 0.42, towerH + 0.6, 0.65, mats.trioAluminum, sx, podiumH + towerH / 2 + 0.2, -hd - 0.16);
    }

    // East (+x) vertical narrow blue-glass stairwell slit on South-East side
    this.addBox(ctx, group, 0.36, towerH - 1.0, 2.2, mats.alNoorCobaltGlass, hw + 0.1, podiumH + towerH / 2, 7.6, false);

    // Protruding curved blue-glass balcony geometries for East (+x) 19A St face
    const eastBowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.35, 2.35, 0.28, 16, 1, false, 0, Math.PI),
    );
    const eastBowRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.28, 2.28, 0.92, 16, 1, true, 0, Math.PI),
    );

    // 13 Upper Residential Floors
    const floors = 13;
    const fH = (towerH - 0.8) / floors;
    for (let f = 0; f < floors; f++) {
      const y = podiumH + 1.55 + f * fH;

      // North (-z) spine transom + flanking recessed balconies with navy glass rails
      this.addBox(ctx, group, 5.3, 0.22, 0.48, mats.trioAluminum, 0, y - 1.1, -hd - 0.16, false);
      for (const bx of [-7.1, 7.1]) {
        this.addBox(ctx, group, 6.2, 0.32, 1.35, mats.alNoorWhiteCladding, bx, y - 1.12, -hd - 0.45);
        this.addBox(ctx, group, 6.0, 0.92, 0.14, mats.alNoorCobaltGlass, bx, y - 0.52, -hd - 1.05, false);
        this.addBox(ctx, group, 5.2, 1.85, 0.22, mats.trioBlueGlass, bx, y + 0.15, -hd + 0.04, false);
      }

      // East (+x) 19A St facade: twin stacked rounded blue-glass balconies
      for (const bz of [-4.2, 1.8]) {
        const slab = new THREE.Mesh(eastBowSlabGeo, mats.alNoorWhiteCladding);
        slab.position.set(hw - 0.75, y - 1.12, bz);
        group.add(slab);

        const rail = new THREE.Mesh(eastBowRailGeo, mats.trioBlueGlass);
        rail.position.set(hw - 0.75, y - 0.52, bz);
        group.add(rail);

        this.addBox(ctx, group, 0.22, 1.85, 3.8, mats.trioBlueGlass, hw - 0.02, y + 0.15, bz, false);
      }

      // West (-x) facade facing Nesto Hypermarket: crisp tall blue glass vertical bays
      for (const wz of [-6.0, -2.0, 2.0, 6.0]) {
        this.addBox(ctx, group, 0.24, 1.85, 2.6, mats.trioBlueGlass, -hw - 0.08, y + 0.12, wz, false);
      }

      // South (+z) facade facing Street 24
      for (const sx of [-7.0, 0, 7.0]) {
        this.addBox(ctx, group, 4.6, 0.3, 1.05, mats.alNoorWhiteCladding, sx, y - 1.1, hd + 0.4);
        this.addBox(ctx, group, 4.4, 0.85, 0.12, mats.trioBlueGlass, sx, y - 0.52, hd + 0.88, false);
        this.addBox(ctx, group, 4.0, 1.75, 0.2, mats.trioBlueGlass, sx, y + 0.15, hd + 0.02, false);
      }
    }

    // 4. Signature Rooftop Parapet + Bold TIGER Crown Sign (North -z & East +x)
    const roofY = podiumH + towerH;
    this.addBox(ctx, group, w + 0.8, 1.8, d + 0.8, mats.alNoorWhiteCladding, 0, roofY + 0.9, 0);
    this.addBox(ctx, group, w - 5.0, 2.8, d - 5.0, mats.alNoorSlateBand, 0, roofY + 2.8, 0);

    // Large rooftop TIGER تايجر signboards on North (-z), East (+x), and South (+z facing Al Noor 2 & Park, IMG_155703)
    this.addBox(ctx, group, 14.4, 3.6, 0.55, mats.alNoorWhiteCladding, 0, roofY + 2.5, -hd - 0.18);
    this.addPlane(ctx, group, 13.8, 3.3, tigerCrownSignMat, 0, roofY + 2.5, -hd - 0.48, Math.PI);

    this.addBox(ctx, group, 0.55, 3.4, 12.6, mats.alNoorWhiteCladding, hw + 0.18, roofY + 2.4, 0);
    this.addPlane(ctx, group, 12.0, 3.1, tigerCrownSignMat, hw + 0.48, roofY + 2.4, 0, Math.PI / 2);

    this.addBox(ctx, group, 14.4, 3.4, 0.55, mats.alNoorWhiteCladding, 0, roofY + 2.4, hd + 0.18);
    this.addPlane(ctx, group, 13.8, 3.1, tigerCrownSignMat, 0, roofY + 2.4, hd + 0.48, 0);
  }
}
