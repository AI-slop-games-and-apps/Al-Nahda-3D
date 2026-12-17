import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 6. Wasl Building P519 (Nahda Gardens Restaurant 24H on 19A St & Novo Pharmacy on Street 31)
 * Owns building-specific procedural signage:
 * - `novo_pharmacy_sign`
 * - `nahda_gardens_sign` (illuminated in Night mode)
 * - `nahda_gardens_corner_sign` (illuminated in Night mode)
 */
export class NovoPharmacyCornerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street31_novo_pharmacy_corner',
    name: 'Wasl Building (Nahda Gardens & Novo Pharmacy)',
    godotSlug: 'street31_novo_pharmacy_corner',
    street: 'street31',
    category: 'building',
    summary:
      '5-story cream-beige corner block spanning Street 31 to 19A St north of Street 26, featuring a symmetrical central arched-pediment balcony portal on 19A St, curved quarter-cylinder SW upper corner with gridded blue-glass bands above the protruding 90-degree Nahda Gardens Restaurant podium & pergola, and Novo Pharmacy on Street 31.',
    position: { x: -87.2, y: 0, z: 51.6 },
    rotationY: -0.02,
    bounds: { x: 19.6, y: 19.8, z: 17.4 },
    focusCamera: { x: -108.5, y: 3.8, z: 62.0 },
    focusTarget: { x: -91.0, y: 7.0, z: 52.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Building-owned procedural signage via ctx.signage
    const novoPharmacySign = ctx.signage.getOrCreate('novo_pharmacy_sign', {
      width: 512,
      height: 144,
      roughness: 0.34,
      metalness: 0.08,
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

    const nahdaGardensSign = ctx.signage.getOrCreate('nahda_gardens_sign', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.14,
      emissiveColor: 0xffe0c2,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.48,
      draw: (ngCtx) => {
        ngCtx.fillStyle = '#5a5c60';
        ngCtx.fillRect(0, 0, 512, 128);
        for (let sy = 16; sy < 112; sy += 8) {
          ngCtx.fillStyle = sy % 16 === 0 ? '#696c72' : '#4a4c50';
          ngCtx.fillRect(0, sy, 512, 4);
        }
        ngCtx.fillStyle = '#7f1d1d';
        ngCtx.fillRect(0, 0, 512, 16);
        ngCtx.fillRect(0, 112, 512, 16);
        ngCtx.fillStyle = '#d1d5db';
        ngCtx.fillRect(0, 16, 512, 2);
        ngCtx.fillRect(0, 110, 512, 2);
        ngCtx.fillStyle = '#1f2937';
        ngCtx.font = '900 44px sans-serif';
        ngCtx.textAlign = 'left';
        ngCtx.fillText('Nahda Gardens', 26, 66);
        ngCtx.fillStyle = '#ffffff';
        ngCtx.fillText('Nahda Gardens', 24, 64);
        ngCtx.fillStyle = '#fde047';
        ngCtx.font = '900 24px sans-serif';
        ngCtx.fillText('RESTAURANT', 76, 98);
        ngCtx.fillStyle = '#e5e7eb';
        ngCtx.font = '700 12px sans-serif';
        ngCtx.fillText('L.L.C', 248, 98);
        ngCtx.fillStyle = '#fde047';
        ngCtx.font = '900 48px sans-serif';
        ngCtx.textAlign = 'center';
        ngCtx.fillText('24', 432, 64);
        ngCtx.fillStyle = '#ffffff';
        ngCtx.font = '800 17px sans-serif';
        ngCtx.fillText('HOURS', 432, 86);
        ngCtx.fillText('OPEN', 432, 105);
      },
    });

    const nahdaGardensCornerSign = ctx.signage.getOrCreate('nahda_gardens_corner_sign', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.14,
      emissiveColor: 0xffe0c2,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.48,
      draw: (ngCornerCtx) => {
        ngCornerCtx.fillStyle = '#5a5c60';
        ngCornerCtx.fillRect(0, 0, 512, 128);
        for (let sy = 16; sy < 112; sy += 8) {
          ngCornerCtx.fillStyle = sy % 16 === 0 ? '#696c72' : '#4a4c50';
          ngCornerCtx.fillRect(0, sy, 512, 4);
        }
        ngCornerCtx.fillStyle = '#7f1d1d';
        ngCornerCtx.fillRect(0, 0, 512, 16);
        ngCornerCtx.fillRect(0, 112, 512, 16);
        ngCornerCtx.fillStyle = '#d1d5db';
        ngCornerCtx.fillRect(0, 16, 512, 2);
        ngCornerCtx.fillRect(0, 110, 512, 2);
        ngCornerCtx.fillStyle = '#facc15';
        ngCornerCtx.beginPath();
        ngCornerCtx.arc(82, 64, 42, 0, Math.PI * 2);
        ngCornerCtx.fill();
        ngCornerCtx.lineWidth = 4;
        ngCornerCtx.strokeStyle = '#7f1d1d';
        ngCornerCtx.stroke();
        ngCornerCtx.fillStyle = '#7f1d1d';
        ngCornerCtx.font = '900 18px sans-serif';
        ngCornerCtx.textAlign = 'center';
        ngCornerCtx.fillText('N', 62, 50);
        ngCornerCtx.fillText('G', 62, 70);
        ngCornerCtx.fillText('R', 62, 90);
        ngCornerCtx.fillRect(82, 38, 6, 52);
        ngCornerCtx.fillRect(96, 38, 10, 30);
        ngCornerCtx.fillRect(98, 68, 6, 22);
        ngCornerCtx.fillStyle = '#ffffff';
        ngCornerCtx.font = '900 34px sans-serif';
        ngCornerCtx.textAlign = 'left';
        ngCornerCtx.fillText('مطعم حدائق النهدة', 152, 62);
        ngCornerCtx.fillStyle = '#fde047';
        ngCornerCtx.font = '800 22px sans-serif';
        ngCornerCtx.fillText('RESTAURANT · 24 HOURS', 152, 98);
      },
    });

    const w = 19.0;
    const h = 18.2;
    const d = 17.6;
    const hw = w / 2;
    const hd = d / 2;
    const fx = hw; // East face overlooking Street 31
    const fz = hd; // South face overlooking Street 26

    // Ground grooved warm-limestone plinth & main 5-story warm cream-beige body
    this.addBox(ctx, group, w, 4.0, d, mats.fillerLimestone, 0, 2.0, 0);
    this.addBox(ctx, group, w, h - 4.0, d, mats.damasIvoryStucco, 0, 4.0 + (h - 4.0) / 2, 0);

    for (const gy of [1.0, 2.0, 3.0, 3.95]) {
      this.addBox(ctx, group, w + 0.14, 0.08, d + 0.14, mats.compoundWallConcrete, 0, gy, 0, false);
    }

    // North projecting flat parking podium extension
    const podDepth = 2.0;
    const podZ = -hd - podDepth / 2 + 0.2;
    this.addBox(ctx, group, w - 1.2, 4.7, podDepth, mats.fillerLimestone, -0.4, 2.35, podZ);
    for (let i = 0; i < 4; i++) {
      this.addBox(ctx, group, 0.14, 0.56, 0.56, mats.damasIvoryStucco, fx - 0.96, 4.1, podZ - 1.05 + i * 0.7, false);
    }
    this.addBox(ctx, group, 1.8, 2.15, 2.5, mats.trioDarkGranite, fx - 1.5, 2.05, podZ, false);
    this.addBox(ctx, group, 1.1, 0.88, 1.55, mats.carWhite, fx - 1.25, 1.42, podZ + 0.25, false);
    this.addBox(ctx, group, 0.9, 0.45, 1.38, mats.carGlass, fx - 1.38, 1.98, podZ + 0.25, false);

    // Dark recessed underground garage portal
    this.addBox(ctx, group, 1.6, 3.15, 3.6, mats.trioDarkGranite, fx - 0.72, 1.58, -6.0, false);
    this.addBox(ctx, group, 1.1, 0.9, 1.5, mats.carCharcoal, fx - 1.0, 0.65, -6.1, false);
    this.addBoomGateZ(ctx, group, fx + 0.04, 1.05, -6.0, 3.2);

    // Tall white double louvered doors & dark glazed retail storefront
    this.addBox(ctx, group, 0.18, 2.65, 2.2, mats.louverDoor, fx + 0.04, 1.45, -1.6, false);
    this.addBox(ctx, group, 0.26, 2.95, 7.6, mats.trioDarkGranite, fx - 0.02, 1.55, 5.2, false);
    this.addBox(ctx, group, w - 2.4, 2.95, 0.26, mats.trioDarkGranite, 0.4, 1.55, fz - 0.02, false);

    // Novo Pharmacy corner fascia signage
    this.addPlane(ctx, group, 7.6, 1.3, novoPharmacySign, fx + 0.16, 3.45, 5.2, Math.PI / 2);
    this.addBox(ctx, group, 0.18, 1.38, 7.72, mats.alNoorWhiteCladding, fx + 0.05, 3.45, 5.2, false);

    this.addPlane(ctx, group, 7.8, 1.3, novoPharmacySign, 3.4, 3.45, fz + 0.16);
    this.addBox(ctx, group, 7.92, 1.38, 0.18, mats.alNoorWhiteCladding, 3.4, 3.45, fz + 0.05, false);

    // Stepped vertical stone pilaster
    this.addBox(ctx, group, 0.75, h - 3.6, 1.35, mats.fillerLimestone, fx + 0.18, 4.0 + (h - 3.6) / 2, 1.65);
    this.addBox(ctx, group, 0.86, 1.15, 2.4, mats.damasIvoryStucco, fx + 0.22, h + 0.55, 1.65);

    // 4 upper residential floors
    const bowBalcGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.35, 2.35, 0.94, 16, 1, false, 0, Math.PI),
    );
    const bowRailGeo = ctx.geometries.trackUnique(
      new THREE.TorusGeometry(2.35, 0.045, 8, 18, Math.PI),
    );
    for (let f = 0; f < 4; f++) {
      const y = 5.65 + f * 3.08;

      for (const wz of [-6.8, -4.4]) {
        this.addBox(ctx, group, 0.24, 1.62, 1.18, mats.damasWindowGreen, fx + 0.04, y + 0.18, wz, false);
        this.addBox(ctx, group, 0.32, 0.12, 1.32, mats.fillerLimestone, fx + 0.06, y - 0.66, wz, false);
      }

      this.addBox(ctx, group, 0.95, 0.94, 3.45, mats.damasIvoryStucco, fx + 0.35, y - 0.62, -0.8);
      for (let r = 0; r < 3; r++) {
        this.addBox(ctx, group, 0.12, 0.44, 0.55, mats.fillerLimestone, fx + 0.84, y - 0.62, -1.9 + r * 1.1, false);
      }
      this.addBox(ctx, group, 0.08, 0.08, 3.45, mats.alNoorWhiteCladding, fx + 0.84, y - 0.04, -0.8, false);
      this.addBox(ctx, group, 0.2, 1.75, 2.65, mats.alGurgWindowBrown, fx + 0.04, y + 0.22, -0.8, false);

      const bow = new THREE.Mesh(bowBalcGeo, mats.damasIvoryStucco);
      bow.position.set(fx - 0.62, y - 0.62, 4.95);
      bow.castShadow = true;
      group.add(bow);
      const rail = new THREE.Mesh(bowRailGeo, mats.alNoorWhiteCladding);
      rail.rotation.x = Math.PI / 2;
      rail.rotation.z = -Math.PI / 2;
      rail.position.set(fx - 0.62, y - 0.04, 4.95);
      group.add(rail);
      this.addBox(ctx, group, 0.22, 1.78, 3.1, mats.alGurgWindowBrown, fx + 0.04, y + 0.24, 4.95, false);

      this.addBox(ctx, group, 0.22, 1.55, 0.95, mats.damasWindowGreen, fx + 0.05, y + 0.18, 8.2, false);

      for (const wx of [-4.6, -1.0, 2.6, 6.0]) {
        this.addBox(ctx, group, 1.45, 1.48, 0.22, mats.damasWindowGreen, wx, y + 0.18, -hd - 0.05, false);
      }
      for (const wx of f === 0 ? [2.2, 6.0] : [-5.8, -1.8, 2.2, 6.0]) {
        this.addBox(ctx, group, 2.05, 1.55, 0.22, mats.damasWindowGreen, wx, y + 0.18, fz + 0.05, false);
      }
      this.addBox(ctx, group, w + 0.34, 0.2, d + 0.34, mats.fillerLimestone, 0, y - 1.24, 0, false);
    }

    // Stepped rooftop parapet cornice
    this.addBox(ctx, group, w + 0.64, 0.92, d + 0.64, mats.damasIvoryStucco, 0, h + 0.46, 0);

    // === 19A ST WEST (-X) & SW CORNER: WASL BUILDING P519 (NAHDA GARDENS RESTAURANT 24H) ===
    const wfx = -hw;

    this.addBox(ctx, group, 4.2, 4.0, 2.2, mats.damasIvoryStucco, wfx + 2.1, 2.0, -hd - 0.9);
    this.addBox(ctx, group, 1.8, 1.4, 0.25, mats.trioDarkGranite, wfx - 0.02, 2.6, -hd - 0.9, false);
    this.addBox(ctx, group, 1.6, 3.05, 3.4, mats.trioDarkGranite, wfx + 0.65, 1.55, -5.6, false);
    this.addBoomGateZ(ctx, group, wfx - 0.15, 1.05, -5.6, 3.0);

    for (let f = 0; f < 4; f++) {
      const y = 5.65 + f * 3.08;
      for (const wz of [-7.1, -4.6]) {
        this.addBox(ctx, group, 0.22, 1.52, 1.38, mats.trioBlueGlass, wfx - 0.04, y + 0.18, wz, false);
        this.addBox(ctx, group, 0.26, 0.1, 1.5, mats.fillerLimestone, wfx - 0.06, y - 0.6, wz, false);
      }
    }
    for (let r = 0; r < 5; r++) {
      this.addBox(ctx, group, 0.14, 0.42, 0.56, mats.fillerLimestone, wfx - 0.06, h - 0.45, -7.8 + r * 1.15, false);
    }

    // Grand central symmetrical portal
    for (const pz of [-2.75, 2.75]) {
      this.addBox(ctx, group, 0.95, h - 3.6, 1.05, mats.damasIvoryStucco, wfx - 0.35, 4.0 + (h - 3.6) / 2, pz);
      this.addBox(ctx, group, 1.06, 0.24, 1.18, mats.fillerLimestone, wfx - 0.38, h + 0.55, pz, false);
    }
    const centerPedShape = new THREE.Shape();
    centerPedShape.moveTo(-3.2, 0);
    centerPedShape.lineTo(3.2, 0);
    centerPedShape.lineTo(3.2, 0.65);
    centerPedShape.quadraticCurveTo(0, 2.55, -3.2, 0.65);
    centerPedShape.closePath();
    const centerPedGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(centerPedShape, { depth: 0.95, bevelEnabled: false }),
    );
    centerPedGeo.rotateY(-Math.PI / 2);
    const centerPed = new THREE.Mesh(centerPedGeo, mats.damasIvoryStucco);
    centerPed.position.set(wfx + 0.1, h + 0.45, 0);
    centerPed.castShadow = true;
    group.add(centerPed);

    const cBowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.35, 2.35, 0.34, 14, 1, false, Math.PI, Math.PI),
    );
    const cBowParapetGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.32, 2.32, 0.88, 14, 1, true, Math.PI, Math.PI),
    );
    const cBowRailGeo = ctx.geometries.trackUnique(
      new THREE.TorusGeometry(2.33, 0.04, 8, 16, Math.PI),
    );
    for (let f = 0; f < 4; f++) {
      const y = 5.65 + f * 3.08;
      const cSlab = new THREE.Mesh(cBowSlabGeo, mats.damasIvoryStucco);
      cSlab.position.set(wfx + 1.4, y - 1.18, 0);
      cSlab.castShadow = true;
      group.add(cSlab);
      const cParapet = new THREE.Mesh(cBowParapetGeo, mats.alNoorWhiteCladding);
      cParapet.position.set(wfx + 1.4, y - 0.62, 0);
      group.add(cParapet);
      const cRail = new THREE.Mesh(cBowRailGeo, mats.alNoorWhiteCladding);
      cRail.rotation.x = Math.PI / 2;
      cRail.rotation.z = Math.PI / 2;
      cRail.position.set(wfx + 1.4, y - 0.06, 0);
      group.add(cRail);
      this.addBox(ctx, group, 0.24, 1.85, 4.1, mats.trioBlueGlass, wfx - 0.04, y + 0.18, 0, false);
      this.addBox(ctx, group, 0.28, 0.1, 4.15, mats.alNoorWhiteCladding, wfx - 0.08, y + 0.18, 0, false);
    }

    // Protruding 90-degree SW corner retail podium (Nahda Gardens Restaurant)
    const podW = 10.6;
    const podD = 11.8;
    const podLeftX = wfx - 1.15;
    const podSouthZ = fz + 0.85;
    const podCenterX = podLeftX + podW / 2;
    const podCenterZ = podSouthZ - podD / 2;
    this.addBox(ctx, group, podW, 4.25, podD, mats.fillerLimestone, podCenterX, 2.125, podCenterZ);
    this.addBox(ctx, group, podW + 0.22, 0.16, podD + 0.22, mats.palmBlackSteel, podCenterX, 4.28, podCenterZ, false);
    this.addBox(ctx, group, 0.52, 4.25, 1.35, mats.barrierRed, podLeftX + 0.08, 2.125, podCenterZ - podD / 2 + 0.68);

    // Dark glazed 24H restaurant storefront
    this.addBox(ctx, group, 0.24, 2.85, podD - 1.8, mats.trioDarkGranite, podLeftX - 0.04, 1.48, podCenterZ + 0.5, false);
    this.addBox(ctx, group, 0.12, 2.35, podD - 2.3, mats.alGurgWindowBrown, podLeftX - 0.12, 1.38, podCenterZ + 0.5, false);
    this.addBox(ctx, group, 0.16, 0.34, podD - 2.0, mats.barrierRed, podLeftX - 0.14, 2.66, podCenterZ + 0.5, false);
    this.addBox(ctx, group, 0.15, 0.52, podD - 2.4, mats.palmInteriorGlow, podLeftX - 0.14, 0.62, podCenterZ + 0.5, false);
    for (let mz = -3.8; mz <= 4.6; mz += 2.1) {
      this.addBox(ctx, group, 0.18, 2.52, 0.1, mats.palmBlackSteel, podLeftX - 0.15, 1.36, podCenterZ + mz, false);
    }
    this.addBox(ctx, group, podW - 1.2, 2.85, 0.24, mats.trioDarkGranite, podCenterX - 0.1, 1.48, podSouthZ + 0.04, false);
    this.addBox(ctx, group, podW - 1.8, 2.35, 0.12, mats.alGurgWindowBrown, podCenterX - 0.1, 1.38, podSouthZ + 0.12, false);
    this.addBox(ctx, group, podW - 2.0, 0.52, 0.15, mats.palmInteriorGlow, podCenterX - 0.1, 0.62, podSouthZ + 0.14, false);
    for (let mx = -3.4; mx <= 3.4; mx += 2.25) {
      this.addBox(ctx, group, 0.1, 2.52, 0.18, mats.palmBlackSteel, podCenterX - 0.1 + mx, 1.36, podSouthZ + 0.15, false);
    }

    // Nahda Gardens West & South fascia signs
    this.addPlane(ctx, group, podD + 0.1, 1.44, nahdaGardensSign, podLeftX - 0.2, 3.56, podCenterZ, -Math.PI / 2);
    this.addBox(ctx, group, 0.22, 1.52, podD + 0.24, mats.palmBlackSteel, podLeftX - 0.08, 3.56, podCenterZ, false);

    this.addPlane(ctx, group, podW + 0.1, 1.44, nahdaGardensCornerSign, podCenterX, 3.56, podSouthZ + 0.2);
    this.addBox(ctx, group, podW + 0.24, 1.52, 0.22, mats.palmBlackSteel, podCenterX, 3.56, podSouthZ + 0.08, false);

    // Smooth quarter-cylinder rounded SW upper corner tower
    const swDrumCx = wfx + 2.35;
    const swDrumCz = fz - 2.35;
    const swDrumR = 3.1;
    const swDrumBodyGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR, swDrumR, h - 4.2, 18, 1, false, -Math.PI / 2, Math.PI / 2),
    );
    const swDrumBody = new THREE.Mesh(swDrumBodyGeo, mats.damasIvoryStucco);
    swDrumBody.position.set(swDrumCx, 4.2 + (h - 4.2) / 2, swDrumCz);
    swDrumBody.castShadow = true;
    group.add(swDrumBody);

    const swDrumCapGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR + 0.18, swDrumR + 0.18, 0.88, 18, 1, false, -Math.PI / 2, Math.PI / 2),
    );
    const swDrumCap = new THREE.Mesh(swDrumCapGeo, mats.damasIvoryStucco);
    swDrumCap.position.set(swDrumCx, h + 0.44, swDrumCz);
    group.add(swDrumCap);

    const swGlassBandFirstGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR + 0.06, swDrumR + 0.06, 2.25, 18, 1, true, -Math.PI / 2 + 0.05, Math.PI / 2 - 0.1),
    );
    const swGlassBandGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR + 0.06, swDrumR + 0.06, 1.82, 18, 1, true, -Math.PI / 2 + 0.06, Math.PI / 2 - 0.12),
    );
    const swBandTrimGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swDrumR + 0.1, swDrumR + 0.1, 0.14, 18, 1, true, -Math.PI / 2, Math.PI / 2),
    );
    for (let f = 0; f < 4; f++) {
      const y = 5.7 + f * 3.08;
      const bandH = f === 0 ? 2.25 : 1.82;
      const glassBand = new THREE.Mesh(f === 0 ? swGlassBandFirstGeo : swGlassBandGeo, mats.trioBlueGlass);
      glassBand.position.set(swDrumCx, y + 0.1, swDrumCz);
      group.add(glassBand);

      for (const dy of [-bandH / 2, bandH / 2]) {
        const trim = new THREE.Mesh(swBandTrimGeo, mats.alNoorWhiteCladding);
        trim.position.set(swDrumCx, y + 0.1 + dy, swDrumCz);
        group.add(trim);
      }
      for (let m = 0; m <= 5; m++) {
        const ang = -Math.PI / 2 + 0.08 + (m / 5) * (Math.PI / 2 - 0.16);
        this.addBox(
          ctx,
          group,
          0.09,
          bandH + 0.06,
          0.09,
          mats.alNoorWhiteCladding,
          swDrumCx + Math.sin(ang) * (swDrumR + 0.09),
          y + 0.1,
          swDrumCz + Math.cos(ang) * (swDrumR + 0.09),
          false,
        );
      }

      this.addBox(ctx, group, 0.75, 0.88, 2.2, mats.damasIvoryStucco, wfx - 0.25, y - 0.62, 4.4);
      this.addBox(ctx, group, 0.08, 0.08, 2.2, mats.alNoorWhiteCladding, wfx - 0.64, y - 0.06, 4.4, false);
      this.addBox(ctx, group, 0.22, 1.72, 1.9, mats.trioBlueGlass, wfx - 0.04, y + 0.18, 4.4, false);
    }

    // Black-Steel Slatted Outdoor Dining Pergola (1:1 true-scale sidewalk prop)
    const pergola = new THREE.Group();
    pergola.position.set(podLeftX - 0.85, 0.16, podCenterZ - 0.4);
    pergola.userData.preserveTrueScale = true;
    for (const px of [-1.45, 1.45]) {
      for (const pz of [-4.0, 0, 4.0]) {
        this.addBox(ctx, pergola, 0.11, 2.85, 0.11, mats.palmBlackSteel, px, 1.425, pz);
      }
    }
    this.addBox(ctx, pergola, 3.15, 0.14, 8.35, mats.palmBlackSteel, 0, 2.88, 0);
    for (let s = -3.7; s <= 3.7; s += 0.62) {
      this.addBox(ctx, pergola, 2.98, 0.05, 0.12, mats.darkSteel, 0, 2.95, s, false);
    }
    const shrubGeo = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.44, 0));
    for (let bz = -3.1; bz <= 3.1; bz += 1.55) {
      this.addBox(ctx, pergola, 0.56, 0.56, 1.42, mats.starResTerracotta, -1.5, 0.28, bz);
      const shrub = new THREE.Mesh(
        shrubGeo,
        Math.round(bz) % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
      );
      shrub.scale.set(0.95, 0.85, 1.38);
      shrub.position.set(-1.5, 0.82, bz);
      pergola.add(shrub);
    }
    this.addBox(ctx, pergola, 0.52, 0.92, 0.98, mats.alNoorWhiteCladding, -1.65, 0.58, -2.5);
    this.addBox(ctx, pergola, 0.06, 0.62, 0.72, mats.darkSteel, -1.92, 0.6, -2.5, false);

    // Parked black commuter bicycle with yellow rear crate
    const bikeGroup = new THREE.Group();
    bikeGroup.position.set(-1.96, 0, 1.4);
    const wheelTorusGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.32, 0.035, 8, 14));
    for (const wz of [-0.52, 0.52]) {
      const wheel = new THREE.Mesh(wheelTorusGeo, mats.tireRubber);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(0, 0.34, wz);
      bikeGroup.add(wheel);
    }
    this.addBox(ctx, bikeGroup, 0.06, 0.06, 1.05, mats.darkSteel, 0, 0.62, 0, false);
    this.addBox(ctx, bikeGroup, 0.36, 0.34, 0.42, mats.deliveryBoxYellow, 0, 0.86, -0.45);
    pergola.add(bikeGroup);

    this.addCylinder(ctx, pergola, 0.24, 0.2, 0.88, mats.treeFoliage, -1.55, 0.44, 3.9, 10, false);
    for (const tz of [-2.0, 0.4, 2.6]) {
      this.addBox(ctx, pergola, 0.85, 0.06, 0.85, mats.palmTeakWood, 0.15, 0.76, tz, false);
      this.addBox(ctx, pergola, 0.1, 0.74, 0.1, mats.palmBlackSteel, 0.15, 0.37, tz, false);
    }
    group.add(pergola);

    // Red Octagonal Bilingual "قف / STOP" Sign on SW Corner Apron (1:1 true-scale sidewalk prop)
    const stopPost = new THREE.Group();
    stopPost.position.set(podLeftX - 1.35, 0.16, podSouthZ + 0.75);
    stopPost.userData.preserveTrueScale = true;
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
    length = 3.4,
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
