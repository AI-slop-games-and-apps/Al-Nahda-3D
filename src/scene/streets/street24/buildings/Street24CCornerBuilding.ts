import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const C_CORNER_POS = street24LocalToWorld(-122.0, 22.8);

/**
 * Street 24 5-Story C-Shaped Corner Commercial Building.
 * Spans from 31 St side lane to 19A St divided boulevard with twin rounded cylindrical corner
 * drum towers, central arched-pediment bay, and building-owned retail fascia signage
 * (Gents Salon, Mobile & Computers, Grocery, Yasmin / Aigen Travels, Smart Cut Gents Saloon).
 */
export class Street24CCornerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street24_c_corner_building',
    name: 'Street 24 C-Corner Retail Building',
    godotSlug: 'street24_c_corner_building',
    street: 'street24',
    category: 'building',
    summary:
      '5-story C-shaped sand-beige commercial-residential block between 31 St and 19A St with twin rounded blue-glass corner drums, central arched lobby, Gents Salon, Mobile & Computers, Grocery, Aigen Travels, and Smart Cut.',
    position: { x: C_CORNER_POS.x, y: 0, z: C_CORNER_POS.z },
    rotationY: -0.26,
    bounds: { x: 27, y: 20.5, z: 22 },
    focusCamera: { x: -45.5, y: 3.8, z: -88.6 },
    focusTarget: { x: C_CORNER_POS.x, y: 7.4, z: C_CORNER_POS.z - 4.0 },
  };

  private addNorthSign(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    w: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    this.addBox(ctx, g, w + 0.12, h + 0.12, 0.18, mat, 0, 0, 0.08, false);
    this.addPlane(ctx, g, w, h, mat, 0, 0, -0.02, Math.PI);
    parent.add(g);
  }

  protected build(root: THREE.Group, ctx: SceneBuildContext): void {
    const group = new THREE.Group();
    group.scale.set(0.84, 1, 1);
    root.add(group);
    const mats = ctx.materials;

    // Building-owned retail storefront signage
    const gentsSalonSign = ctx.signage.getOrCreate('s24_gents_salon_sign', {
      width: 512,
      height: 128,
      roughness: 0.36,
      metalness: 0.12,
      draw: (c) => {
        c.fillStyle = '#14171c';
        c.fillRect(0, 0, 256, 128);
        c.strokeStyle = '#d4d8df';
        c.lineWidth = 4;
        c.strokeRect(6, 6, 244, 116);
        c.fillStyle = '#ffffff';
        c.font = 'bold 34px sans-serif';
        c.textAlign = 'center';
        c.fillText('GENTS SALON', 128, 66);
        c.fillStyle = '#9ca3af';
        c.font = 'bold 17px sans-serif';
        c.fillText('صالون حلاقة رجالي', 128, 102);
        c.fillStyle = '#10243d';
        c.fillRect(256, 0, 256, 128);
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 4;
        c.strokeRect(262, 6, 244, 116);
        c.fillStyle = '#f8fafc';
        c.font = 'bold 26px sans-serif';
        c.fillText('MOBILE &', 384, 56);
        c.fillStyle = '#38bdf8';
        c.font = 'bold 28px sans-serif';
        c.fillText('COMPUTERS', 384, 96);
      },
    });

    const groceryGreenSign = ctx.signage.getOrCreate('s24_grocery_green_sign', {
      width: 512,
      height: 160,
      roughness: 0.36,
      metalness: 0.08,
      draw: (c) => {
        c.fillStyle = '#1f8a42';
        c.fillRect(0, 0, 512, 160);
        c.fillStyle = '#ffffff';
        c.fillRect(0, 128, 512, 32);
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(92, 80, 52, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#15803d';
        c.lineWidth = 10;
        c.beginPath();
        c.arc(92, 80, 42, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#dc2626';
        c.font = 'bold 46px sans-serif';
        c.textAlign = 'center';
        c.fillText('G', 92, 95);
        c.fillStyle = '#ffffff';
        c.font = 'bold 44px sans-serif';
        c.fillText('بقالة  GROCERY', 320, 74);
        c.fillStyle = '#dcfce7';
        c.font = 'bold 22px sans-serif';
        c.fillText('FRESH MART · AL NAHDA 2', 320, 112);
      },
    });

    const aigenTravelsSign = ctx.signage.getOrCreate('s24_aigen_travels_sign', {
      width: 512,
      height: 128,
      roughness: 0.36,
      metalness: 0.08,
      draw: (c) => {
        c.fillStyle = '#4c1d52';
        c.fillRect(0, 0, 160, 128);
        c.fillStyle = '#f5d0fe';
        c.font = 'bold 34px sans-serif';
        c.textAlign = 'center';
        c.fillText('ياسمين', 80, 62);
        c.fillStyle = '#ffffff';
        c.font = 'bold 16px sans-serif';
        c.fillText('LADIES TAILORING', 80, 98);
        c.fillStyle = '#c81e1e';
        c.fillRect(160, 0, 352, 128);
        c.strokeStyle = '#fef08a';
        c.lineWidth = 4;
        c.strokeRect(166, 6, 340, 116);
        c.fillStyle = '#ffffff';
        c.font = 'bold 31px sans-serif';
        c.fillText('AIGEN TRAVELS L.L.C', 336, 56);
        c.fillStyle = '#fde047';
        c.font = 'bold 24px sans-serif';
        c.fillText('STUDIO   ·   TYPING', 336, 98);
      },
    });

    const smartCutSign = ctx.signage.getOrCreate('s24_smart_cut_sign', {
      width: 512,
      height: 128,
      roughness: 0.36,
      metalness: 0.14,
      draw: (c) => {
        c.fillStyle = '#252930';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#9ca3af';
        c.lineWidth = 5;
        c.strokeRect(6, 6, 500, 116);
        c.fillStyle = '#ffffff';
        c.font = 'bold 46px sans-serif';
        c.textAlign = 'center';
        c.fillText('SMART CUT', 256, 64);
        c.fillStyle = '#d1d5db';
        c.font = 'bold 26px sans-serif';
        c.fillText('GENTS SALOON', 256, 104);
      },
    });

    const w = 31.4;
    const h = 19.6;
    const d = 21.6;
    const hw = w / 2;
    const hd = d / 2;
    const fz = -hd;

    // C-shaped massing
    this.addBox(ctx, group, w - 4.4, h, 12.2, mats.fillerSandstone, 0, h / 2, fz + 6.1);
    this.addBox(ctx, group, 9.2, h, d - 4.0, mats.fillerSandstone, hw - 4.6, h / 2, 1.8);
    this.addBox(ctx, group, 9.2, h, d - 4.0, mats.fillerSandstone, -hw + 4.6, h / 2, 1.8);

    // Ground-floor dark shopfront retail band
    this.addBox(ctx, group, w - 4.6, 3.85, 0.6, mats.trioDarkGranite, 0, 1.92, fz + 0.4, false);

    // Twin rounded cylindrical corner drum towers
    const drumR = 4.2;
    const cornerDrums: { cx: number; cz: number; thetaStart: number }[] = [
      { cx: hw - 2.6, cz: fz + 3.0, thetaStart: Math.PI * 0.42 },
      { cx: -hw + 2.6, cz: fz + 3.0, thetaStart: Math.PI * 0.92 },
    ];

    for (const drum of cornerDrums) {
      this.addCylinder(ctx, group, drumR, drumR, h + 0.8, mats.fillerSandstone, drum.cx, (h + 0.8) / 2, drum.cz, 24);

      const baseGlassGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumR + 0.05, drumR + 0.05, 3.4, 24, 1, true, drum.thetaStart, Math.PI * 0.68),
      );
      const baseGlass = new THREE.Mesh(baseGlassGeo, mats.trioDarkGranite);
      baseGlass.position.set(drum.cx, 1.8, drum.cz);
      group.add(baseGlass);

      const winBandGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumR + 0.07, drumR + 0.07, 1.75, 22, 1, true, drum.thetaStart, Math.PI * 0.64),
      );
      const grooveRingGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumR + 0.14, drumR + 0.14, 0.22, 22, 1, false, drum.thetaStart - 0.1, Math.PI * 0.84),
      );

      for (let f = 0; f < 4; f++) {
        const y = 5.6 + f * 3.35;
        const winBand = new THREE.Mesh(winBandGeo, mats.jawaherBlueGlass);
        winBand.position.set(drum.cx, y + 0.25, drum.cz);
        group.add(winBand);

        const grooveRing = new THREE.Mesh(grooveRingGeo, mats.fillerLimestone);
        grooveRing.position.set(drum.cx, y - 1.0, drum.cz);
        group.add(grooveRing);
      }

      this.addCylinder(ctx, group, drumR + 0.22, drumR + 0.22, 0.75, mats.fillerLimestone, drum.cx, h + 1.0, drum.cz, 24, false);
    }

    // Central arched-pediment blue-glass bay
    this.addBox(ctx, group, 6.2, h - 3.6, 1.15, mats.fillerSandstone, 0, 3.6 + (h - 3.6) / 2, fz - 0.15);
    const topPedimentGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.1, 3.1, 1.2, 16, 1, false, Math.PI / 2, Math.PI),
    );
    const topPediment = new THREE.Mesh(topPedimentGeo, mats.fillerSandstone);
    topPediment.rotation.x = Math.PI / 2;
    topPediment.position.set(0, h, fz - 0.15);
    group.add(topPediment);

    for (let f = 0; f < 4; f++) {
      const y = 5.6 + f * 3.35;
      this.addBox(ctx, group, 4.8, 1.9, 0.24, mats.jawaherBlueGlass, 0, y + 0.25, fz - 0.74, false);
      this.addBox(ctx, group, 0.14, 1.9, 0.28, mats.fillerLimestone, 0, y + 0.25, fz - 0.76, false);
      this.addBox(ctx, group, 5.4, 0.35, 0.36, mats.fillerLimestone, 0, y - 0.95, fz - 0.78, false);
    }

    // Central ground-floor recessed arched residential entrance lobby
    this.addBox(ctx, group, 5.2, 3.0, 2.2, mats.trioDarkGranite, 0, 1.5, fz + 0.6, false);
    const lobbyArchGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.6, 2.6, 0.6, 16, 1, false, Math.PI / 2, Math.PI),
    );
    const lobbyArch = new THREE.Mesh(lobbyArchGeo, mats.fillerSandstone);
    lobbyArch.rotation.x = Math.PI / 2;
    lobbyArch.position.set(0, 3.45, fz - 0.1);
    group.add(lobbyArch);
    this.addBox(ctx, group, 5.0, 0.42, 1.3, mats.compoundWallConcrete, 0, 0.21, fz - 0.45, false);

    // Flanking recessed cream balcony bays & punched windows
    for (let f = 0; f < 4; f++) {
      const y = 5.6 + f * 3.35;
      for (const bx of [-6.8, 6.8]) {
        this.addBox(ctx, group, 6.2, 0.36, 1.5, mats.fillerSandstone, bx, y - 1.15, fz - 0.45);
        this.addBox(ctx, group, 6.2, 1.02, 0.28, mats.fillerLimestone, bx, y - 0.55, fz - 1.08);
        this.addBox(ctx, group, 5.2, 1.95, 0.22, mats.damasWindowGreen, bx, y + 0.3, fz + 0.02, false);
      }
      for (const wx of [-11.8, 11.8]) {
        this.addBox(ctx, group, 2.2, 1.45, 0.22, mats.trioBlueGlass, wx, y + 0.2, fz - 0.06, false);
      }

      const efx = hw + 0.06;
      for (const sz of [-2.4, 2.4, 7.2]) {
        this.addBox(ctx, group, 0.22, 1.6, 3.2, mats.trioBlueGlass, efx, y + 0.2, sz, false);
        this.addBox(ctx, group, 0.95, 0.38, 3.6, mats.fillerLimestone, efx + 0.35, y - 0.95, sz, false);
      }

      const wfx = -hw - 0.06;
      for (const sz of [-3.0, 2.2, 7.4]) {
        this.addBox(ctx, group, 0.22, 1.65, 3.0, mats.trioBlueGlass, wfx, y + 0.2, sz, false);
        this.addBox(ctx, group, 0.72, 0.92, 3.4, mats.fillerLimestone, wfx - 0.28, y - 0.72, sz);
        for (let r = 0; r < 3; r++) {
          this.addBox(ctx, group, 0.12, 0.36, 0.42, mats.damasIvoryStucco, wfx - 0.66, y - 0.74, sz - 0.9 + r * 0.9, false);
        }
        this.addBox(ctx, group, 0.08, 0.08, 3.4, mats.alNoorWhiteCladding, wfx - 0.65, y - 0.18, sz, false);
      }
    }

    // Ground-floor 19A St (-X) elevation
    const wGroundX = -hw - 0.04;
    this.addBox(ctx, group, 0.22, 2.85, 3.2, mats.trioDarkGranite, wGroundX, 1.45, -4.6, false);
    this.addBox(ctx, group, 0.2, 2.55, 2.8, mats.louverDoor, wGroundX - 0.06, 1.35, -0.4, false);
    this.addBox(ctx, group, 2.2, 3.05, 5.0, mats.trioDarkGranite, -hw + 1.0, 1.52, 6.2, false);
    this.addBox(ctx, group, 0.14, 0.12, 4.4, mats.barrierRed, wGroundX - 0.18, 1.05, 6.2, false);
    this.addBox(ctx, group, 0.16, 0.14, 1.8, mats.barrierWhite, wGroundX - 0.18, 1.05, 5.5, false);

    // Ground-floor shopfront fascia signboards along Street 24 (-Z face)
    this.addNorthSign(ctx, group, 4.8, 1.15, gentsSalonSign, 9.0, 3.55, fz - 0.14);
    this.addNorthSign(ctx, group, 3.2, 1.22, groceryGreenSign, 4.8, 3.55, fz - 0.14);
    this.addNorthSign(ctx, group, 6.6, 1.18, aigenTravelsSign, -6.2, 3.55, fz - 0.14);
    this.addNorthSign(ctx, group, 4.6, 1.05, smartCutSign, -12.6, 3.55, fz - 1.26);

    // Shopfront glass displays
    for (const sx of [-10.2, -6.2, 5.0, 10.2]) {
      this.addBox(ctx, group, 3.4, 2.55, 0.18, mats.trioBlueGlass, sx, 1.4, fz - 0.02, false);
      this.addBox(ctx, group, 0.16, 2.7, 0.24, mats.darkSteel, sx - 1.75, 1.45, fz - 0.04, false);
    }

    // Stepped rooftop cornice & mechanical parapet
    this.addBox(ctx, group, w - 4.0, 0.8, 12.8, mats.fillerLimestone, 0, h + 0.4, fz + 6.1);
    this.addBox(ctx, group, 9.6, 0.8, d - 3.6, mats.fillerLimestone, hw - 4.6, h + 0.4, 1.8);
    this.addBox(ctx, group, 9.6, 0.8, d - 3.6, mats.fillerLimestone, -hw + 4.6, h + 0.4, 1.8);
  }
}
