import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 6. Wasl Building P519 (Nahda Gardens Restaurant 24H on 19A St × Street 26 SW corner & Novo Pharmacy on Street 31).
 * Built natively at 1:1 real-world OSM dimensions (46.0 m × 24.0 m × 19.2 m)
 * positioned at its verified NE corner of 19A St × Street 26 directly north across Street 26 from Nawaes Al Madina.
 *
 * 19A Street (-X) & SW corner photo-verified details (Dec 2025 — photos 01-22-20, 01-22-16, 01-22-11, 01-22-02):
 * - North 1-story flat cream-limestone carport annex with 4 square recessed fascia niches & parked SUV
 * - Horizontal grooved cream-limestone ground podium + open drive-through garage portal with striped boom gate
 * - Upper 4 floors of warm ivory-cream stucco with paired blue-tinted windows & recessed white-railed central balconies
 * - Protruding SW corner Nahda Gardens Restaurant (terracotta-red ground walls, horizontal light-grey/white slatted fascia
 *   with bold 3D white "Nahda Gardens RESTAURANT · مطعم حدائق النهدة · 24 HOURS OPEN" lettering & terracotta-red top/bottom trim)
 * - Shaded black-steel outdoor dining pergola lined with terracotta planter boxes of lush green shrubs, yellow chair,
 *   desert cooler, & parked black bicycle with yellow delivery crate
 * - True quarter-cylinder curved ivory-cream SW upper corner bay (R = 4.2 m) with wide curved blue-tinted gridded windows
 */
export class NovoPharmacyCornerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street31_novo_pharmacy_corner',
    name: 'Wasl Building P519 (Nahda Gardens Restaurant & Novo Pharmacy)',
    godotSlug: 'street31_novo_pharmacy_corner',
    street: 'street31',
    category: 'building',
    summary:
      '5-story ivory-cream corner block (46.0 m × 24.0 m) on the NE corner of 19A St & Street 26 featuring north carport annex with 4 square niches, open parking portal, Nahda Gardens Restaurant 24H terracotta-red storefront & planter-lined patio beneath a curved blue-window SW corner bay, and Novo Pharmacy on Street 31.',
    position: { x: -148.8, y: 0, z: 100.0 },
    rotationY: 0.03,
    bounds: { x: 46.0, y: 19.8, z: 24.0 },
    focusCamera: { x: -188.0, y: 8.0, z: 112.0 },
    focusTarget: { x: -156.0, y: 7.5, z: 104.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Building-owned procedural signage via ctx.signage
    const novoPharmacySign = ctx.signage.getOrCreate('novo_pharmacy_sign', {
      width: 512,
      height: 144,
      roughness: 0.34,
      metalness: 0.08,
      emissiveColor: 0xfef2f2,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.55,
      draw: (npCtx) => {
        npCtx.fillStyle = '#f8f9fb';
        npCtx.fillRect(0, 0, 512, 144);
        npCtx.strokeStyle = '#cbd5e1';
        npCtx.lineWidth = 4;
        npCtx.strokeRect(2, 2, 508, 140);
        npCtx.strokeStyle = '#a83c5c';
        npCtx.lineWidth = 10;
        npCtx.beginPath();
        npCtx.arc(106, 54, 24, 0, Math.PI * 2);
        npCtx.stroke();
        npCtx.fillStyle = '#d95b5b';
        npCtx.beginPath();
        npCtx.arc(106, 54, 10, 0, Math.PI * 2);
        npCtx.fill();
        npCtx.fillStyle = '#73294d';
        npCtx.font = '900 72px sans-serif';
        npCtx.textAlign = 'left';
        npCtx.textBaseline = 'middle';
        npCtx.fillText('novo', 148, 54);
        npCtx.fillStyle = '#1d2f5e';
        npCtx.fillRect(14, 96, 484, 38);
        npCtx.fillStyle = '#ffffff';
        npCtx.font = '700 24px sans-serif';
        npCtx.textAlign = 'center';
        npCtx.fillText('NAHDA SAHARA PHARMACY L.L.C', 256, 116);
      },
    });

    // Crisp horizontal white/light-grey slatted fascia with terracotta-red top/bottom bands (matches 01-22-11 & 01-22-02!)
    const nahdaGardensSign = ctx.signage.getOrCreate('nahda_gardens_sign', {
      width: 1024,
      height: 160,
      roughness: 0.32,
      metalness: 0.14,
      emissiveColor: 0xffe8d6,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.62,
      draw: (ngCtx) => {
        ngCtx.fillStyle = '#e5e7eb';
        ngCtx.fillRect(0, 0, 1024, 160);
        for (let sy = 20; sy < 140; sy += 10) {
          ngCtx.fillStyle = sy % 20 === 0 ? '#f3f4f6' : '#cbd5e1';
          ngCtx.fillRect(0, sy, 1024, 4);
        }
        ngCtx.fillStyle = '#a63626';
        ngCtx.fillRect(0, 0, 1024, 18);
        ngCtx.fillRect(0, 142, 1024, 18);
        ngCtx.fillStyle = '#7f1d1d';
        ngCtx.fillRect(0, 18, 1024, 3);
        ngCtx.fillRect(0, 139, 1024, 3);

        // English left section: Nahda Gardens RESTAURANT
        ngCtx.fillStyle = '#374151';
        ngCtx.font = '900 54px sans-serif';
        ngCtx.textAlign = 'left';
        ngCtx.fillText('Nahda Gardens', 34, 80);
        ngCtx.fillStyle = '#ffffff';
        ngCtx.fillText('Nahda Gardens', 30, 76);
        ngCtx.fillStyle = '#9a3412';
        ngCtx.font = '900 32px sans-serif';
        ngCtx.fillText('RESTAURANT', 110, 120);
        ngCtx.fillStyle = '#facc15';
        ngCtx.fillText('RESTAURANT', 108, 118);

        // Center yellow emblem badge
        ngCtx.fillStyle = '#facc15';
        ngCtx.beginPath();
        ngCtx.arc(510, 80, 44, 0, Math.PI * 2);
        ngCtx.fill();
        ngCtx.lineWidth = 4;
        ngCtx.strokeStyle = '#a63626';
        ngCtx.stroke();
        ngCtx.fillStyle = '#a63626';
        ngCtx.font = '900 28px sans-serif';
        ngCtx.textAlign = 'center';
        ngCtx.fillText('NGR', 510, 90);

        // Arabic right section: مطعم حدائق النهدة + 24 HOURS OPEN
        ngCtx.fillStyle = '#374151';
        ngCtx.font = '900 44px sans-serif';
        ngCtx.textAlign = 'center';
        ngCtx.fillText('مطعم حدائق النهدة', 725, 86);
        ngCtx.fillStyle = '#ffffff';
        ngCtx.fillText('مطعم حدائق النهدة', 722, 83);

        ngCtx.fillStyle = '#facc15';
        ngCtx.font = '900 56px sans-serif';
        ngCtx.fillText('24', 948, 72);
        ngCtx.fillStyle = '#1f2937';
        ngCtx.font = '900 20px sans-serif';
        ngCtx.fillText('HOURS', 948, 102);
        ngCtx.fillText('OPEN', 948, 126);
      },
    });

    const nahdaGardensCornerSign = ctx.signage.getOrCreate('nahda_gardens_corner_sign', {
      width: 512,
      height: 144,
      roughness: 0.32,
      metalness: 0.14,
      emissiveColor: 0xffe8d6,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.62,
      draw: (ngCornerCtx) => {
        ngCornerCtx.fillStyle = '#e5e7eb';
        ngCornerCtx.fillRect(0, 0, 512, 144);
        for (let sy = 18; sy < 126; sy += 9) {
          ngCornerCtx.fillStyle = sy % 18 === 0 ? '#f3f4f6' : '#cbd5e1';
          ngCornerCtx.fillRect(0, sy, 512, 4);
        }
        ngCornerCtx.fillStyle = '#a63626';
        ngCornerCtx.fillRect(0, 0, 512, 16);
        ngCornerCtx.fillRect(0, 128, 512, 16);
        ngCornerCtx.fillStyle = '#374151';
        ngCornerCtx.font = '900 42px sans-serif';
        ngCornerCtx.textAlign = 'left';
        ngCornerCtx.fillText('Nahda Gardens', 24, 68);
        ngCornerCtx.fillStyle = '#ffffff';
        ngCornerCtx.fillText('Nahda Gardens', 21, 65);
        ngCornerCtx.fillStyle = '#facc15';
        ngCornerCtx.font = '900 24px sans-serif';
        ngCornerCtx.fillText('RESTAURANT', 70, 106);
        ngCornerCtx.fillStyle = '#facc15';
        ngCornerCtx.font = '900 48px sans-serif';
        ngCornerCtx.textAlign = 'center';
        ngCornerCtx.fillText('24', 442, 64);
        ngCornerCtx.fillStyle = '#1f2937';
        ngCornerCtx.font = '900 18px sans-serif';
        ngCornerCtx.fillText('HOURS', 442, 92);
        ngCornerCtx.fillText('OPEN', 442, 114);
      },
    });

    // Exact 1:1 native OSM dimensions: 46.0 m (E-W) × 24.0 m (N-S) × 18.8 m (G + 4 upper floors)
    const w = 46.0;
    const h = 18.8;
    const d = 24.0;
    const hw = w / 2; // 23.0
    const hd = d / 2; // 12.0
    const fx = hw; // East (+X) Street 31 face
    const wfx = -hw; // West (-X) 19A Street face
    const fz = hd; // South (+Z) Street 26 face

    // Main 5-story cream-ivory body (slightly inset at north 1-story carport annex)
    const mainD = d - 3.6; // 20.4m upper tower depth, leaving 3.6m north 1-story carport annex
    const mainCenterZ = 1.8;
    this.addBox(ctx, group, w, 4.1, mainD, mats.fillerLimestone, 0, 2.05, mainCenterZ);
    this.addBox(ctx, group, w, h - 4.1, mainD, mats.damasIvoryStucco, 0, 4.1 + (h - 4.1) / 2, mainCenterZ);

    // Horizontal grooved limestone reveal lines across ground podium (photo 01-22-16)
    for (const gy of [0.85, 1.7, 2.55, 3.4, 4.08]) {
      this.addBox(ctx, group, w + 0.14, 0.06, mainD + 0.14, mats.compoundWallConcrete, 0, gy, mainCenterZ, false);
    }

    // === NORTH 1-STORY CARPORT ANNEX (Photos 01-22-20 & 01-22-16) ===
    // Flat cream parapet with 4 square recessed niches across top fascia & open cutout showing parked SUV
    const annexD = 3.6;
    const annexZ = -hd + annexD / 2; // -10.2
    this.addBox(ctx, group, w - 1.0, 1.55, annexD, mats.fillerLimestone, 0, 4.1, annexZ);
    this.addBox(ctx, group, w - 1.0, 1.15, annexD, mats.fillerLimestone, 0, 0.58, annexZ);
    this.addBox(ctx, group, 0.75, 2.3, 0.75, mats.fillerLimestone, wfx + 0.88, 2.2, annexZ - annexD / 2 + 0.38);
    this.addBox(ctx, group, 6.2, 2.25, annexD - 0.85, mats.trioDarkGranite, wfx + 3.6, 2.25, annexZ, false);
    // Parked SUV visible inside north carport bay (photo 01-22-20!)
    this.addBox(ctx, group, 2.2, 0.96, 2.5, mats.carSilver, wfx + 2.4, 1.55, annexZ + 0.15, false);
    this.addBox(ctx, group, 1.75, 0.48, 1.9, mats.carGlass, wfx + 2.4, 2.15, annexZ + 0.15, false);
    // 4 signature square recessed fascia niches on 19A St (-X) side of annex (photo 01-22-20 & 01-22-16!)
    for (let i = 0; i < 4; i++) {
      this.addBox(
        ctx,
        group,
        0.1,
        0.46,
        0.46,
        mats.compoundWallConcrete,
        wfx + 0.46,
        4.22,
        annexZ - 1.15 + i * 0.78,
        false,
      );
      this.addBox(
        ctx,
        group,
        0.1,
        0.46,
        0.46,
        mats.compoundWallConcrete,
        fx - 0.46,
        4.22,
        annexZ - 1.15 + i * 0.78,
        false,
      );
    }

    // === EAST (+X) STREET 31 & SE CORNER: NOVO PHARMACY ===
    this.addBox(ctx, group, 1.8, 3.2, 4.2, mats.trioDarkGranite, fx - 0.85, 1.6, -5.8, false);
    this.addBoomGateZ(ctx, group, fx + 0.06, 1.05, -5.8, 3.6);
    this.addBox(ctx, group, 0.2, 2.7, 2.6, mats.louverDoor, fx + 0.04, 1.48, -1.2, false);
    this.addBox(ctx, group, 0.28, 3.0, 9.6, mats.trioDarkGranite, fx - 0.02, 1.55, 6.4, false);
    this.addBox(ctx, group, 14.0, 3.0, 0.28, mats.trioDarkGranite, fx - 7.4, 1.55, fz - 0.02, false);

    // Novo Pharmacy fascia signage on Street 31 (+X) and Street 26 (+Z) east corner
    this.addPlane(ctx, group, 9.2, 1.38, novoPharmacySign, fx + 0.16, 3.48, 6.4, Math.PI / 2);
    this.addBox(ctx, group, 0.18, 1.46, 9.35, mats.alNoorWhiteCladding, fx + 0.05, 3.48, 6.4, false);
    this.addPlane(ctx, group, 9.4, 1.38, novoPharmacySign, fx - 6.2, 3.48, fz + 0.16);
    this.addBox(ctx, group, 9.55, 1.46, 0.18, mats.alNoorWhiteCladding, fx - 6.2, 3.48, fz + 0.05, false);

    this.addBox(ctx, group, 0.8, h - 3.6, 1.45, mats.fillerLimestone, fx + 0.18, 4.0 + (h - 3.6) / 2, 1.6);

    // Upper floors on Street 31 (+X), North (-Z), and Street 26 (+Z)
    const bowBalcGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.6, 2.6, 0.96, 18, 1, false, 0, Math.PI),
    );
    const bowRailGeo = ctx.geometries.trackUnique(
      new THREE.TorusGeometry(2.6, 0.045, 8, 20, Math.PI),
    );
    for (let f = 0; f < 4; f++) {
      const y = 5.8 + f * 3.18;

      // Street 31 (+X) windows & balconies
      for (const wz of [-6.4, -3.8]) {
        this.addBox(ctx, group, 0.24, 1.65, 1.3, mats.damasWindowGreen, fx + 0.04, y + 0.18, wz, false);
      }
      this.addBox(ctx, group, 0.95, 0.96, 3.8, mats.damasIvoryStucco, fx + 0.35, y - 0.62, -0.6);
      this.addBox(ctx, group, 0.08, 0.08, 3.8, mats.alNoorWhiteCladding, fx + 0.84, y - 0.04, -0.6, false);
      this.addBox(ctx, group, 0.22, 1.78, 3.0, mats.alGurgWindowBrown, fx + 0.04, y + 0.22, -0.6, false);

      const bow = new THREE.Mesh(bowBalcGeo, mats.damasIvoryStucco);
      bow.position.set(fx - 0.72, y - 0.62, 6.2);
      bow.castShadow = true;
      group.add(bow);
      const rail = new THREE.Mesh(bowRailGeo, mats.alNoorWhiteCladding);
      rail.rotation.x = Math.PI / 2;
      rail.rotation.z = -Math.PI / 2;
      rail.position.set(fx - 0.72, y - 0.04, 6.2);
      group.add(rail);
      this.addBox(ctx, group, 0.22, 1.8, 3.4, mats.alGurgWindowBrown, fx + 0.04, y + 0.24, 6.2, false);

      // North (-Z) & South (+Z Street 26) windows across full 46m length
      for (const wx of [-16.0, -10.5, -5.0, 0.5, 6.0, 11.5, 17.0]) {
        this.addBox(ctx, group, 2.0, 1.55, 0.22, mats.trioBlueGlass, wx, y + 0.18, mainCenterZ - mainD / 2 - 0.04, false);
        if (wx > -14.0) {
          this.addBox(ctx, group, 2.2, 1.6, 0.22, mats.trioBlueGlass, wx, y + 0.18, fz + 0.04, false);
        }
      }
      this.addBox(ctx, group, w + 0.3, 0.18, mainD + 0.3, mats.fillerLimestone, 0, y - 1.28, mainCenterZ, false);
    }

    // Stepped rooftop parapet cornice
    this.addBox(ctx, group, w + 0.6, 0.92, mainD + 0.6, mats.damasIvoryStucco, 0, h + 0.46, mainCenterZ);

    // === 19A STREET (-X) & SW CORNER: NAHDA GARDENS RESTAURANT 24H (Photos 01-22-16, 01-22-11, 01-22-02) ===
    // 1. Open drive-through underground parking portal north of restaurant (photo 01-22-16)
    this.addBox(ctx, group, 4.4, 3.15, 4.6, mats.trioDarkGranite, wfx + 2.1, 1.58, -5.5, false);
    this.addBox(ctx, group, 1.9, 0.9, 1.7, mats.carWhite, wfx + 2.5, 0.62, -5.1, false);
    this.addBoomGateZ(ctx, group, wfx + 0.05, 1.05, -5.5, 4.1);
    // Small ventilation opening right next to restaurant pier
    this.addBox(ctx, group, 1.4, 1.85, 1.65, mats.trioDarkGranite, wfx + 0.65, 2.1, -1.8, false);

    // 2. Upper 4 floors north of SW curved corner: paired blue-tinted windows + recessed balconies with white railings (photos 01-22-16 & 01-22-11)
    for (let f = 0; f < 4; f++) {
      const y = 5.8 + f * 3.18;
      // North bay above garage portal: crisp paired blue-tinted casement windows (photo 01-22-16!)
      for (const wz of [-6.9, -4.4]) {
        this.addBox(ctx, group, 0.22, 1.6, 1.45, mats.trioBlueGlass, wfx - 0.04, y + 0.18, wz, false);
        this.addBox(ctx, group, 0.26, 1.65, 0.08, mats.alNoorWhiteCladding, wfx - 0.06, y + 0.18, wz, false);
        this.addBox(ctx, group, 0.28, 0.1, 1.58, mats.fillerLimestone, wfx - 0.06, y - 0.65, wz, false);
      }

      // Central recessed balcony bays above Nahda Gardens Restaurant with white horizontal rail bars (photo 01-22-11!)
      for (const bz of [-0.6, 3.8]) {
        this.addBox(ctx, group, 1.35, 2.3, 3.6, mats.trioDarkGranite, wfx + 0.6, y + 0.1, bz, false);
        this.addBox(ctx, group, 0.2, 1.78, 3.2, mats.trioBlueGlass, wfx + 0.05, y + 0.2, bz, false);
        this.addBox(ctx, group, 0.55, 0.72, 3.85, mats.damasIvoryStucco, wfx - 0.2, y - 0.88, bz);
        for (const ry of [-0.42, -0.18]) {
          this.addBox(ctx, group, 0.07, 0.06, 3.8, mats.alNoorWhiteCladding, wfx - 0.48, y + ry, bz, false);
        }
      }
      // Vertical ivory piers framing the recessed balconies
      for (const pz of [-2.75, 1.6, 6.0]) {
        this.addBox(ctx, group, 0.78, 3.18, 0.92, mats.damasIvoryStucco, wfx - 0.28, y - 0.1, pz);
      }
    }

    // 3. Protruding SW Corner Retail Podium — Nahda Gardens Restaurant (terracotta-red ground walls + slatted light-grey fascia)
    const podW = 13.5;
    const podD = 13.2;
    const podLeftX = wfx - 1.25;
    const podSouthZ = fz + 0.85;
    const podCenterX = podLeftX + podW / 2;
    const podCenterZ = podSouthZ - podD / 2;

    // Terracotta-red restaurant ground masonry walls (exact match to photos 01-22-16, 01-22-11, 01-22-02!)
    this.addBox(ctx, group, podW, 4.35, podD, mats.starResTerracotta, podCenterX, 2.175, podCenterZ);
    this.addBox(ctx, group, podW + 0.24, 0.18, podD + 0.24, mats.palmBlackSteel, podCenterX, 4.4, podCenterZ, false);

    // Glazed 24H restaurant storefront with warm lit interior
    this.addBox(ctx, group, 0.24, 2.75, podD - 2.2, mats.trioDarkGranite, podLeftX - 0.04, 1.48, podCenterZ + 0.4, false);
    this.addBox(ctx, group, 0.14, 2.35, podD - 2.7, mats.palmInteriorGlow, podLeftX - 0.12, 1.42, podCenterZ + 0.4, false);
    for (let mz = -4.2; mz <= 4.8; mz += 2.2) {
      this.addBox(ctx, group, 0.18, 2.55, 0.1, mats.palmBlackSteel, podLeftX - 0.15, 1.4, podCenterZ + mz, false);
    }

    this.addBox(ctx, group, podW - 1.8, 2.75, 0.24, mats.trioDarkGranite, podCenterX - 0.2, 1.48, podSouthZ + 0.04, false);
    this.addBox(ctx, group, podW - 2.4, 2.35, 0.14, mats.palmInteriorGlow, podCenterX - 0.2, 1.42, podSouthZ + 0.12, false);
    for (let mx = -4.4; mx <= 4.4; mx += 2.2) {
      this.addBox(ctx, group, 0.1, 2.55, 0.18, mats.palmBlackSteel, podCenterX - 0.2 + mx, 1.4, podSouthZ + 0.15, false);
    }

    // Nahda Gardens West (19A St) & South (Street 26) slatted fascia signs
    this.addPlane(ctx, group, podD + 0.12, 1.48, nahdaGardensSign, podLeftX - 0.2, 3.62, podCenterZ, -Math.PI / 2);
    this.addBox(ctx, group, 0.22, 1.56, podD + 0.26, mats.starResTerracotta, podLeftX - 0.08, 3.62, podCenterZ, false);

    this.addPlane(ctx, group, podW + 0.12, 1.48, nahdaGardensCornerSign, podCenterX, 3.62, podSouthZ + 0.2);
    this.addBox(ctx, group, podW + 0.26, 1.56, 0.22, mats.starResTerracotta, podCenterX, 3.62, podSouthZ + 0.08, false);

    // 4. True Quarter-Cylinder Curved SW Upper Corner Bay (R = 4.2 m, wide curved blue-tinted gridded windows — photo 01-22-02!)
    const swDrumCx = wfx + 3.4;
    const swDrumCz = fz - 3.4;
    const swDrumR = 4.2;
    const swDrumBodyGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR, swDrumR, h - 4.3, 24, 1, false, -Math.PI / 2, Math.PI / 2),
    );
    const swDrumBody = new THREE.Mesh(swDrumBodyGeo, mats.damasIvoryStucco);
    swDrumBody.position.set(swDrumCx, 4.3 + (h - 4.3) / 2, swDrumCz);
    swDrumBody.castShadow = true;
    group.add(swDrumBody);

    const swDrumCapGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR + 0.2, swDrumR + 0.2, 0.9, 24, 1, false, -Math.PI / 2, Math.PI / 2),
    );
    const swDrumCap = new THREE.Mesh(swDrumCapGeo, mats.damasIvoryStucco);
    swDrumCap.position.set(swDrumCx, h + 0.45, swDrumCz);
    group.add(swDrumCap);

    const swGlassBandFirstGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR + 0.06, swDrumR + 0.06, 2.2, 24, 1, true, -Math.PI / 2 + 0.06, Math.PI / 2 - 0.12),
    );
    const swGlassBandGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR + 0.06, swDrumR + 0.06, 1.88, 24, 1, true, -Math.PI / 2 + 0.06, Math.PI / 2 - 0.12),
    );
    const swBandTrimGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR + 0.1, swDrumR + 0.1, 0.14, 24, 1, true, -Math.PI / 2, Math.PI / 2),
    );

    for (let f = 0; f < 4; f++) {
      const y = 5.85 + f * 3.18;
      const bandH = f === 0 ? 2.2 : 1.88;
      const glassBand = new THREE.Mesh(f === 0 ? swGlassBandFirstGeo : swGlassBandGeo, mats.trioBlueGlass);
      glassBand.position.set(swDrumCx, y + 0.12, swDrumCz);
      group.add(glassBand);

      for (const dy of [-bandH / 2, bandH / 2]) {
        const trim = new THREE.Mesh(swBandTrimGeo, mats.alNoorWhiteCladding);
        trim.position.set(swDrumCx, y + 0.12 + dy, swDrumCz);
        group.add(trim);
      }
      // Crisp vertical window mullions along the curved bay (photo 01-22-02!)
      for (let m = 0; m <= 6; m++) {
        const ang = -Math.PI / 2 + 0.08 + (m / 6) * (Math.PI / 2 - 0.16);
        this.addBox(
          ctx,
          group,
          0.09,
          bandH + 0.06,
          0.09,
          mats.alNoorWhiteCladding,
          swDrumCx + Math.sin(ang) * (swDrumR + 0.09),
          y + 0.12,
          swDrumCz + Math.cos(ang) * (swDrumR + 0.09),
          false,
        );
      }
    }

    // 5. Shaded Outdoor Dining Pergola lined with Terracotta Planter Boxes, Yellow Chair, Cooler & Delivery Bike (photos 01-22-11 & 01-22-02)
    const pergola = new THREE.Group();
    pergola.position.set(podLeftX - 1.45, 0.14, podCenterZ + 0.6);
    for (const px of [-1.45, 1.45]) {
      for (const pz of [-4.6, 0, 4.6]) {
        this.addBox(ctx, pergola, 0.11, 2.85, 0.11, mats.palmBlackSteel, px, 1.425, pz);
      }
    }
    this.addBox(ctx, pergola, 3.15, 0.14, 9.5, mats.palmBlackSteel, 0, 2.88, 0);
    for (let s = -4.2; s <= 4.2; s += 0.65) {
      this.addBox(ctx, pergola, 2.98, 0.05, 0.12, mats.darkSteel, 0, 2.95, s, false);
    }

    // Continuous row of terracotta planter boxes overflowing with lush green shrubs along the patio perimeter
    const shrubGeo = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.45, 0));
    for (let bz = -3.8; bz <= 3.8; bz += 1.52) {
      this.addBox(ctx, pergola, 0.56, 0.56, 1.4, mats.starResTerracotta, -1.5, 0.28, bz);
      const shrub = new THREE.Mesh(shrubGeo, Math.round(bz) % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight);
      shrub.scale.set(0.95, 0.85, 1.4);
      shrub.position.set(-1.5, 0.84, bz);
      pergola.add(shrub);
    }
    // Planters along south patio edge as well (photo 01-22-02)
    for (const bx of [-0.6, 0.6]) {
      this.addBox(ctx, pergola, 1.15, 0.56, 0.54, mats.starResTerracotta, bx, 0.28, 4.75);
      const shrub = new THREE.Mesh(shrubGeo, mats.treeFoliage);
      shrub.scale.set(1.15, 0.82, 0.88);
      shrub.position.set(bx, 0.82, 4.75);
      pergola.add(shrub);
    }

    // Portable desert air cooler + yellow accent chair inside patio (photo 01-22-02!)
    this.addBox(ctx, pergola, 0.54, 1.05, 0.92, mats.alNoorWhiteCladding, -0.8, 0.55, 3.5);
    this.addBox(ctx, pergola, 0.06, 0.68, 0.68, mats.darkSteel, -1.08, 0.58, 3.5, false);
    this.addBox(ctx, pergola, 0.45, 0.48, 0.45, mats.deliveryBoxYellow, -0.35, 0.24, 2.4, false);
    this.addBox(ctx, pergola, 0.08, 0.52, 0.45, mats.deliveryBoxYellow, -0.14, 0.68, 2.4, false);

    // Parked black commuter bicycle with yellow delivery crate beside patio (photos 01-22-11 & 01-22-02!)
    const bikeGroup = new THREE.Group();
    bikeGroup.position.set(-1.95, 0, -4.4);
    const wheelTorusGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.32, 0.035, 8, 14));
    for (const wz of [-0.52, 0.52]) {
      const wheel = new THREE.Mesh(wheelTorusGeo, mats.tireRubber);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(0, 0.34, wz);
      bikeGroup.add(wheel);
    }
    this.addBox(ctx, bikeGroup, 0.06, 0.06, 1.05, mats.darkSteel, 0, 0.62, 0, false);
    this.addBox(ctx, bikeGroup, 0.38, 0.36, 0.44, mats.deliveryBoxYellow, 0, 0.88, -0.45);
    pergola.add(bikeGroup);

    // Outdoor dining tables
    for (const tz of [-2.4, 0.2, 2.6]) {
      this.addBox(ctx, pergola, 0.9, 0.06, 0.9, mats.palmTeakWood, 0.25, 0.76, tz, false);
      this.addBox(ctx, pergola, 0.1, 0.74, 0.1, mats.palmBlackSteel, 0.25, 0.37, tz, false);
    }
    group.add(pergola);

    // Bilingual "قف / STOP" sign on SW corner apron
    const stopPost = new THREE.Group();
    stopPost.position.set(podLeftX - 1.8, 0.14, podSouthZ + 1.1);
    this.addCylinder(ctx, stopPost, 0.04, 0.04, 2.55, mats.chromeTrim, 0, 1.28, 0, 8, false);
    this.addPlane(ctx, stopPost, 0.84, 0.84, mats.stopSign, -0.045, 2.42, 0.045, -Math.PI * 0.25);
    group.add(stopPost);
  }

  private addBoomGateZ(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    zCenter: number,
    length = 3.8,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, zCenter);
    this.addBox(ctx, g, 0.28, 1.08, 0.28, ctx.mats.barrierRed, 0, -0.5, -length / 2 - 0.14, false);
    const segs = 6;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      this.addBox(
        ctx,
        g,
        0.1,
        0.12,
        segLen - 0.02,
        i % 2 === 0 ? ctx.mats.barrierRed : ctx.mats.barrierWhite,
        0,
        0,
        -length / 2 + (i + 0.5) * segLen,
        false,
      );
    }
    parent.add(g);
  }
}
