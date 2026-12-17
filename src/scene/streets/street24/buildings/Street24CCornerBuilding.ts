import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Street 24 5-Story C/U-Shaped Corner Commercial Building (OSM Way 377464371).
 * Built natively at 1:1 real-world OSM dimensions (45.74 m × 28.42 m) spanning from
 * Street 31 (+X) to 19A Street (-X) along the south edge of Street 24 (-Z).
 *
 * 19A Street (-X) photo-verified details:
 * - Rounded NW corner drum above Smart Cut Gents Saloon ("GET YOUR SMART CUT HERE!" window graphic + barber pole)
 * - White 4-panel louvered DEWA substation doors labeled "SS 5395"
 * - Horizontal grooved warm cream-beige ground podium cladding
 * - Recessed upper balconies with blue-tinted windows & 4 recessed square facade niches below Level-1 slabs
 * - Horizontal-slatted ground ventilation cutout with white safety rail + open garage portal with striped boom gate
 * - 1-story south-flank open carport wing with white guardrails, parked vehicle, 4 square fascia niches, & trash bin
 */
export class Street24CCornerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street24_c_corner_building',
    name: 'Street 24 C-Corner Retail Building',
    godotSlug: 'street24_c_corner_building',
    street: 'street24',
    category: 'building',
    summary:
      '5-story U-shaped sand-beige commercial-residential block (45.74 m × 28.42 m OSM footprint) between 31 St and 19A St with twin rounded blue-glass corner drums, Smart Cut Gents Saloon, SS 5395 DEWA doors, open garage portal, and 1-story south carport annex.',
    position: { x: -102.6, y: 0, z: -106.56 },
    rotationY: -0.339,
    bounds: { x: 45.74, y: 21.2, z: 28.42 },
    focusCamera: { x: -146.0, y: 8.5, z: -108.0 },
    focusTarget: { x: -102.6, y: 8.5, z: -106.56 },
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
    this.addBox(ctx, g, w + 0.14, h + 0.14, 0.2, ctx.materials.darkSteel, 0, 0, 0.1, false);
    this.addPlane(ctx, g, w, h, mat, 0, 0, -0.02, Math.PI);
    parent.add(g);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned retail storefront signage
    const gentsSalonSign = ctx.signage.getOrCreate('s24_gents_salon_sign', {
      width: 512,
      height: 128,
      roughness: 0.36,
      metalness: 0.12,
      emissiveColor: 0xe2e8f0,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.55,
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
      emissiveColor: 0xdcfce7,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.52,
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
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.55,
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
      emissiveColor: 0xe5e7eb,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.58,
      draw: (c) => {
        c.fillStyle = '#252930';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#9ca3af';
        c.lineWidth = 5;
        c.strokeRect(6, 6, 500, 116);
        c.fillStyle = '#ffffff';
        c.font = 'bold 44px sans-serif';
        c.textAlign = 'center';
        c.fillText('SMART CUT', 256, 62);
        c.fillStyle = '#d1d5db';
        c.font = 'bold 24px sans-serif';
        c.fillText('صالون سمارت كات للرجال', 256, 102);
      },
    });

    const smartCutPoster = ctx.signage.getOrCreate('s24_smart_cut_19a_poster', {
      width: 384,
      height: 320,
      roughness: 0.38,
      metalness: 0.06,
      emissiveColor: 0xf1f5f9,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.35,
      draw: (c) => {
        c.fillStyle = '#181a1f';
        c.fillRect(0, 0, 384, 320);
        // Subtle warm backdrop portrait silhouette on left
        const grad = c.createRadialGradient(118, 140, 16, 118, 150, 115);
        grad.addColorStop(0, '#c89f7e');
        grad.addColorStop(0.55, '#6b5142');
        grad.addColorStop(1, '#1c1f26');
        c.fillStyle = grad;
        c.fillRect(14, 14, 210, 292);
        c.fillStyle = '#261e1a';
        c.beginPath();
        c.arc(118, 128, 54, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#d2a684';
        c.beginPath();
        c.ellipse(118, 142, 42, 54, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#241c17';
        c.beginPath();
        c.ellipse(118, 178, 36, 26, 0, 0, Math.PI);
        c.fill();
        // Right copy column
        c.fillStyle = '#ffffff';
        c.font = '900 42px sans-serif';
        c.textAlign = 'left';
        c.fillText('GET', 238, 76);
        c.fillStyle = '#d1d5db';
        c.font = '800 32px sans-serif';
        c.fillText('YOUR', 238, 116);
        c.fillStyle = '#ffffff';
        c.font = '900 34px sans-serif';
        c.fillText('SMART', 238, 158);
        c.fillText('CUT', 238, 200);
        c.fillStyle = '#f8fafc';
        c.font = '900 34px sans-serif';
        c.fillText('HERE!', 238, 242);
        c.fillStyle = '#9ca3af';
        c.font = '700 16px sans-serif';
        c.fillText('Smart Cut Salon', 238, 282);
        c.strokeStyle = '#64748b';
        c.lineWidth = 6;
        c.strokeRect(4, 4, 376, 312);
      },
    });

    const ss5395Badge = ctx.signage.getOrCreate('s24_ss5395_dewa_badge', {
      width: 192,
      height: 64,
      roughness: 0.4,
      metalness: 0.1,
      draw: (c) => {
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, 192, 64);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 4;
        c.strokeRect(2, 2, 188, 60);
        c.fillStyle = '#1d4ed8';
        c.font = '900 34px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 5395', 96, 34);
      },
    });

    // Exact 1:1 OSM U-shaped footprint: 45.74 m (E-W) × 28.42 m (N-S), height 20.4 m
    const w = 45.74;
    const d = 28.42;
    const h = 20.4;
    const hw = w / 2; // 22.87
    const hd = d / 2; // 14.21
    const fz = -hd; // North (-Z) Street 24 face
    const wfx = -hw; // West (-X) 19A Street face
    const efx = hw; // East (+X) Street 31 face

    // Exact U-shaped core matching osmWayId 377464371 podiumPolygon:
    // North spine spans z in [-14.21, +3.23] (depth 17.44), West wing x in [-22.87, -8.35], East wing x in [+7.85, +22.87]
    const northBarD = 17.4;
    const westWingW = 14.4;
    const eastWingW = 14.8;
    const southWingD = 11.0;

    // Ground podium (h = 4.2m) + upper 4 residential floors (4.2m -> 20.4m)
    this.addBox(ctx, group, w - 5.2, 4.2, northBarD, mats.fillerLimestone, 0, 2.1, fz + northBarD / 2);
    this.addBox(ctx, group, w - 5.2, h - 4.2, northBarD, mats.fillerSandstone, 0, 4.2 + (h - 4.2) / 2, fz + northBarD / 2);

    // West wing (19A Street side — main upper body stops before the 1-story south carport annex!)
    const westMainD = d - 7.8; // leaves 5.0m 1-story carport at south end of 19A face
    this.addBox(ctx, group, westWingW, 4.2, d - 3.6, mats.fillerLimestone, wfx + westWingW / 2, 2.1, 1.8);
    this.addBox(
      ctx,
      group,
      westWingW,
      h - 4.2,
      westMainD,
      mats.fillerSandstone,
      wfx + westWingW / 2,
      4.2 + (h - 4.2) / 2,
      fz + 2.8 + westMainD / 2,
    );

    // East wing (Street 31 side)
    this.addBox(ctx, group, eastWingW, 4.2, d - 3.6, mats.fillerLimestone, efx - eastWingW / 2, 2.1, 1.8);
    this.addBox(
      ctx,
      group,
      eastWingW,
      h - 4.2,
      southWingD,
      mats.fillerSandstone,
      efx - eastWingW / 2,
      4.2 + (h - 4.2) / 2,
      hd - southWingD / 2,
    );

    // Horizontal grooved cream-beige stone reveal lines across ground podium (matching photos 01-23-57 & 01-23-48)
    for (const gy of [0.85, 1.7, 2.55, 3.4, 4.18]) {
      this.addBox(ctx, group, 0.14, 0.06, d - 2.4, mats.compoundWallConcrete, wfx - 0.04, gy, 1.2, false);
      this.addBox(ctx, group, w - 5.0, 0.06, 0.14, mats.compoundWallConcrete, 0, gy, fz - 0.02, false);
    }

    // Ground-floor dark shopfront retail band along Street 24 (-Z)
    this.addBox(ctx, group, w - 7.4, 3.85, 0.65, mats.trioDarkGranite, 0, 1.92, fz + 0.36, false);

    // Twin true-circular cylindrical corner drum towers (NE & NW corners, R = 4.6m)
    const drumR = 4.6;
    const cornerDrums: { cx: number; cz: number; thetaStart: number }[] = [
      { cx: efx - 4.6, cz: fz + 4.6, thetaStart: Math.PI * 0.42 },
      { cx: wfx + 4.6, cz: fz + 4.6, thetaStart: Math.PI * 0.96 },
    ];

    for (const drum of cornerDrums) {
      this.addCylinder(ctx, group, drumR, drumR, h + 0.85, mats.fillerSandstone, drum.cx, (h + 0.85) / 2, drum.cz, 28);
      this.addCylinder(ctx, group, drumR + 0.04, drumR + 0.04, 4.2, mats.fillerLimestone, drum.cx, 2.1, drum.cz, 28, false);

      const baseGlassGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumR + 0.07, drumR + 0.07, 3.25, 24, 1, true, drum.thetaStart, Math.PI * 0.64),
      );
      const baseGlass = new THREE.Mesh(baseGlassGeo, mats.trioDarkGranite);
      baseGlass.position.set(drum.cx, 1.72, drum.cz);
      group.add(baseGlass);

      const winBandGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumR + 0.08, drumR + 0.08, 1.8, 24, 1, true, drum.thetaStart, Math.PI * 0.6),
      );
      const grooveRingGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(drumR + 0.14, drumR + 0.14, 0.2, 24, 1, false, drum.thetaStart - 0.08, Math.PI * 0.78),
      );

      for (let f = 0; f < 4; f++) {
        const y = 5.9 + f * 3.5;
        const winBand = new THREE.Mesh(winBandGeo, mats.jawaherBlueGlass);
        winBand.position.set(drum.cx, y + 0.2, drum.cz);
        group.add(winBand);

        const grooveRing = new THREE.Mesh(grooveRingGeo, mats.fillerLimestone);
        grooveRing.position.set(drum.cx, y - 1.1, drum.cz);
        group.add(grooveRing);
      }

      this.addCylinder(ctx, group, drumR + 0.24, drumR + 0.24, 0.8, mats.fillerLimestone, drum.cx, h + 1.05, drum.cz, 28, false);
    }

    // Central arched-pediment blue-glass bay on Street 24 (-Z)
    this.addBox(ctx, group, 7.6, h - 3.8, 1.2, mats.fillerSandstone, 0, 3.8 + (h - 3.8) / 2, fz - 0.12);
    const topPedimentGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.8, 3.8, 1.25, 18, 1, false, Math.PI / 2, Math.PI),
    );
    const topPediment = new THREE.Mesh(topPedimentGeo, mats.fillerSandstone);
    topPediment.rotation.x = Math.PI / 2;
    topPediment.position.set(0, h, fz - 0.12);
    group.add(topPediment);

    for (let f = 0; f < 4; f++) {
      const y = 5.9 + f * 3.5;
      this.addBox(ctx, group, 5.8, 1.95, 0.24, mats.jawaherBlueGlass, 0, y + 0.2, fz - 0.74, false);
      this.addBox(ctx, group, 0.14, 1.95, 0.28, mats.fillerLimestone, 0, y + 0.2, fz - 0.76, false);
      this.addBox(ctx, group, 6.4, 0.34, 0.36, mats.fillerLimestone, 0, y - 1.0, fz - 0.78, false);
    }

    // Central ground-floor recessed arched lobby on Street 24 (-Z)
    this.addBox(ctx, group, 5.8, 3.1, 2.2, mats.trioDarkGranite, 0, 1.55, fz + 0.65, false);
    const lobbyArchGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.9, 2.9, 0.65, 18, 1, false, Math.PI / 2, Math.PI),
    );
    const lobbyArch = new THREE.Mesh(lobbyArchGeo, mats.fillerSandstone);
    lobbyArch.rotation.x = Math.PI / 2;
    lobbyArch.position.set(0, 3.55, fz - 0.1);
    group.add(lobbyArch);
    this.addBox(ctx, group, 5.6, 0.42, 1.3, mats.compoundWallConcrete, 0, 0.21, fz - 0.48, false);

    // Upper floors: Street 24 (-Z), Street 31 (+X), and 19A Street (-X)
    for (let f = 0; f < 4; f++) {
      const y = 5.9 + f * 3.5;

      // Street 24 (-Z) flanking recessed balconies & windows
      for (const bx of [-9.4, 9.4]) {
        this.addBox(ctx, group, 7.6, 0.36, 1.55, mats.fillerSandstone, bx, y - 1.2, fz - 0.42);
        this.addBox(ctx, group, 7.6, 1.05, 0.28, mats.fillerLimestone, bx, y - 0.58, fz - 1.08);
        this.addBox(ctx, group, 6.4, 2.0, 0.22, mats.damasWindowGreen, bx, y + 0.3, fz + 0.02, false);
      }
      for (const wx of [-15.8, 15.8]) {
        this.addBox(ctx, group, 2.4, 1.55, 0.22, mats.trioBlueGlass, wx, y + 0.2, fz - 0.06, false);
      }

      // Street 31 (+X) elevation
      for (const sz of [-3.6, 2.8, 9.2]) {
        this.addBox(ctx, group, 0.22, 1.65, 3.6, mats.trioBlueGlass, efx + 0.06, y + 0.2, sz, false);
        this.addBox(ctx, group, 0.98, 0.38, 4.0, mats.fillerLimestone, efx + 0.38, y - 1.0, sz, false);
      }

      // 19A Street (-X) elevation (matching photos 01-23-57, 01-23-52, 01-23-48):
      // North balcony bay (above Smart Cut & SS 5395), central projecting pier + recessed balcony, south paired windows above garage
      for (const bz of [-5.8, 0.4]) {
        // Recessed balcony opening with blue-tinted windows & white horizontal metal railing
        this.addBox(ctx, group, 1.15, 2.4, 4.2, mats.trioDarkGranite, wfx + 0.52, y + 0.15, bz, false);
        this.addBox(ctx, group, 0.18, 1.8, 3.6, mats.trioBlueGlass, wfx + 0.05, y + 0.22, bz, false);
        // Solid cream balcony parapet with 4 signature square recessed niches (visible in 01-23-57 & 01-23-48!)
        this.addBox(ctx, group, 0.65, 0.92, 4.45, mats.fillerLimestone, wfx - 0.26, y - 0.78, bz);
        for (let r = 0; r < 4; r++) {
          this.addBox(
            ctx,
            group,
            0.1,
            0.38,
            0.44,
            mats.compoundWallConcrete,
            wfx - 0.58,
            y - 0.8,
            bz - 1.5 + r * 1.0,
            false,
          );
        }
        // Crisp white top balcony rail
        this.addBox(ctx, group, 0.08, 0.08, 4.45, mats.alNoorWhiteCladding, wfx - 0.56, y - 0.2, bz, false);
      }

      // Bold projecting vertical cream pier between the 19A St balconies
      this.addBox(ctx, group, 0.85, 3.5, 1.85, mats.fillerLimestone, wfx - 0.32, y - 0.1, -2.7);

      // South upper bay above open parking portal: paired blue-tinted casement windows (photo 01-23-48)
      for (const wz of [4.6, 7.6]) {
        this.addBox(ctx, group, 0.22, 1.65, 1.55, mats.trioBlueGlass, wfx - 0.04, y + 0.2, wz, false);
        this.addBox(ctx, group, 0.26, 1.72, 0.1, mats.alNoorWhiteCladding, wfx - 0.06, y + 0.2, wz, false);
        this.addBox(ctx, group, 0.28, 0.1, 1.68, mats.fillerLimestone, wfx - 0.06, y - 0.66, wz, false);
      }
    }

    // === GROUND-FLOOR 19A STREET (-X) ELEVATION (Photos 01-23-57, 01-23-52, 01-23-48) ===
    // 1. Smart Cut Gents Saloon window graphic poster ("GET YOUR SMART CUT HERE!") + barber pole + projecting sign
    this.addPlane(ctx, group, 3.1, 2.6, smartCutPoster, wfx - 0.12, 1.55, -7.2, -Math.PI / 2);
    this.addBox(ctx, group, 0.16, 2.72, 3.22, mats.darkSteel, wfx - 0.04, 1.55, -7.2, false);
    // Projecting black barber blade sign + striped barber pole cylinder
    this.addBox(ctx, group, 0.85, 1.05, 0.14, mats.palmBlackSteel, wfx - 0.45, 3.1, -5.45, false);
    this.addCylinder(ctx, group, 0.11, 0.11, 0.78, mats.barrierWhite, wfx - 0.24, 2.95, -5.58, 12, false);
    this.addCylinder(ctx, group, 0.12, 0.12, 0.18, mats.barrierRed, wfx - 0.24, 3.15, -5.58, 12, false);
    this.addCylinder(ctx, group, 0.12, 0.12, 0.18, mats.alNoorCobaltGlass, wfx - 0.24, 2.75, -5.58, 12, false);

    // 2. White 4-panel louvered DEWA doors + "SS 5395" blue badge (photo 01-23-57)
    this.addBox(ctx, group, 0.22, 2.75, 3.1, mats.louverDoor, wfx - 0.08, 1.45, -3.1, false);
    this.addPlane(ctx, group, 0.9, 0.3, ss5395Badge, wfx - 0.12, 3.05, -4.1, -Math.PI / 2);

    // 3. Horizontal-slatted garage ventilation cutout with white horizontal rail (photo 01-23-48 left)
    this.addBox(ctx, group, 1.4, 1.85, 2.6, mats.trioDarkGranite, wfx + 0.65, 2.05, 0.8, false);
    for (const ry of [1.35, 1.65, 1.95]) {
      this.addBox(ctx, group, 0.08, 0.07, 2.55, mats.alNoorWhiteCladding, wfx - 0.06, ry, 0.8, false);
    }

    // 4. Open drive-through garage portal with red-white striped boom barrier & parked car inside (photo 01-23-48)
    this.addBox(ctx, group, 3.6, 3.05, 5.2, mats.trioDarkGranite, wfx + 1.75, 1.52, 5.4, false);
    this.addBox(ctx, group, 1.8, 0.92, 1.65, mats.carSilver, wfx + 1.9, 0.62, 4.6, false);
    this.addBox(ctx, group, 1.35, 0.45, 1.45, mats.carGlass, wfx + 1.9, 1.18, 4.6, false);
    // Striped boom barrier across garage entrance
    for (let i = 0; i < 6; i++) {
      this.addBox(
        ctx,
        group,
        0.1,
        0.12,
        0.78,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        wfx + 0.08,
        1.05,
        3.2 + i * 0.82,
        false,
      );
    }
    // Small utility intercom box on pier south of garage
    this.addBox(ctx, group, 0.24, 0.56, 0.44, mats.compoundWallConcrete, wfx - 0.1, 1.65, 8.65, false);

    // 5. 1-Story South-Flank Open Carport Annex (photo 01-23-48 right):
    // Flat cream parapet with 4 recessed square niches, wide open carport bay with white horizontal rails & parked SUV
    const carpZ = 11.7;
    const carpD = 4.9;
    this.addBox(ctx, group, 6.2, 1.65, carpD, mats.fillerLimestone, wfx + 3.1, 4.05, carpZ);
    this.addBox(ctx, group, 6.2, 0.95, carpD, mats.fillerLimestone, wfx + 3.1, 0.48, carpZ);
    this.addBox(ctx, group, 0.65, 2.4, 0.65, mats.fillerLimestone, wfx + 0.35, 2.1, carpZ + carpD / 2 - 0.35);
    this.addBox(ctx, group, 5.4, 2.25, carpD - 0.9, mats.trioDarkGranite, wfx + 3.2, 2.08, carpZ, false);
    // Parked white SUV visible inside the open carport bay
    this.addBox(ctx, group, 2.1, 0.98, 3.4, mats.carWhite, wfx + 2.1, 1.48, carpZ + 0.1, false);
    this.addBox(ctx, group, 1.7, 0.52, 2.6, mats.carGlass, wfx + 2.1, 2.12, carpZ + 0.1, false);
    // White horizontal carport safety railings
    for (const ry of [1.22, 1.52, 1.82]) {
      this.addBox(ctx, group, 0.08, 0.06, carpD - 0.8, mats.alNoorWhiteCladding, wfx + 0.04, ry, carpZ, false);
    }
    // 4 square recessed fascia niches across top of 1-story carport annex
    for (let n = 0; n < 4; n++) {
      this.addBox(
        ctx,
        group,
        0.1,
        0.48,
        0.48,
        mats.compoundWallConcrete,
        wfx - 0.04,
        4.15,
        carpZ - 1.5 + n * 1.0,
        false,
      );
    }
    // Cylindrical brown municipal street trash bin at the curb
    this.addCylinder(ctx, group, 0.24, 0.22, 0.92, mats.saeedBrownPier, wfx - 1.25, 0.46, carpZ + 1.45, 12, false);

    // Ground-floor shopfront fascia signboards along Street 24 (-Z face)
    this.addNorthSign(ctx, group, 6.2, 1.25, gentsSalonSign, 11.2, 3.6, fz - 0.16);
    this.addNorthSign(ctx, group, 4.4, 1.28, groceryGreenSign, 5.4, 3.6, fz - 0.16);
    this.addNorthSign(ctx, group, 8.2, 1.25, aigenTravelsSign, -7.2, 3.6, fz - 0.16);
    this.addNorthSign(ctx, group, 5.4, 1.15, smartCutSign, -15.6, 3.6, fz - 0.85);

    // Street 24 (-Z) shopfront glass displays
    for (const sx of [-13.5, -8.5, -5.0, 5.4, 9.6, 13.8]) {
      this.addBox(ctx, group, 3.6, 2.6, 0.18, mats.trioBlueGlass, sx, 1.42, fz - 0.02, false);
      this.addBox(ctx, group, 0.16, 2.75, 0.24, mats.darkSteel, sx - 1.85, 1.48, fz - 0.04, false);
    }

    // Stepped rooftop cornice & mechanical parapet matching U-shape
    this.addBox(ctx, group, w - 4.8, 0.85, northBarD + 0.5, mats.fillerLimestone, 0, h + 0.42, fz + northBarD / 2);
    this.addBox(ctx, group, eastWingW + 0.4, 0.85, southWingD + 0.4, mats.fillerLimestone, efx - eastWingW / 2, h + 0.42, hd - southWingD / 2);
    this.addBox(
      ctx,
      group,
      westWingW + 0.4,
      0.85,
      westMainD + 0.4,
      mats.fillerLimestone,
      wfx + westWingW / 2,
      h + 0.42,
      fz + 2.8 + westMainD / 2,
    );
  }
}
