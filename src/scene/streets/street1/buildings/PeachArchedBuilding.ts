import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../../street24/centerline';

const PEACH_ARCHED_POS = street24LocalToWorld(-45.7, -21.5);

/**
 * Sundos Al-Nahda Building (`peach_arched_building` — OSM Way 377464255).
 * Pure rectangular G + 4 dusty rose-peach commercial-residential block (24.0 m × 63.6 m)
 * with strictly equal, symmetrical opposite faces:
 * - Park (+Z) and Amman St (-Z) elevations share the exact same 24.0 m × 21.1 m silhouette
 *   (outer cream corner towers with 4 Juliet-railed windows, Floor-1 quad purple-trimmed arches,
 *   twin recessed 3-story mint-glass loggia bays, framing pilasters, and rooftop pergola).
 * - On the park side (+Z), the ground podium is recessed 1.2 m back under the cantilevered
 *   upper 4 floors, housing the arched parking entry/exit portals, lobby door, and white DEWA louvers.
 * - West (-X) and East (+X) 63.6 m flanks share identical uniform 20.1 m parapets, cream floor
 *   stringcourses, 4-story recessed balcony stacks, and 8 columns of paired framed windows.
 * - Amman St (-Z) ground floor carries the retail strip (Al Nahda Trading, Mobile & Computer,
 *   Lens & Frames, and Nice Burger with striped awning) and green bilingual building title.
 */
export class PeachArchedBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'peach_arched_building',
    name: 'Sundos Al-Nahda Building',
    godotSlug: 'peach_arched_building',
    street: 'street1',
    category: 'building',
    summary:
      'Rectangular G+4 rose-peach commercial-residential block (24 m × 63.6 m, Sundos Al-Nahda) with equal symmetrical Street 24 and Amman St elevations, +1.2 m park-side upper cantilever over the parking podium, purple-trimmed arches, and Amman St retail strip.',
    position: { x: PEACH_ARCHED_POS.x, y: 0, z: PEACH_ARCHED_POS.z },
    rotationY: -0.26,
    bounds: { x: 25, y: 21.5, z: 64.04 },
    focusCamera: { x: 8, y: 11, z: -56 },
    focusTarget: { x: PEACH_ARCHED_POS.x, y: 9.5, z: PEACH_ARCHED_POS.z },
  };

  /** Suppress BaseBuilding's generic OSM podium box so our recessed ground podium & cantilever overhang read cleanly. */
  protected override buildOsmFootprintPodium(): void {}

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // ---------------------------------------------------------------------------
    // 1. Exact Rectangular Dimensions & Story Datum Elevations (G + 4)
    // ---------------------------------------------------------------------------
    const W = 24.0; // x in [-12.0, +12.0]
    const halfD = 31.8; // z in [-31.8, +31.8] (63.6 m exact rectangle)
    const zNorth = -halfD; // Amman St (-Z) flush elevation (-31.8)
    const zSouthUpper = halfD; // Street 24 / Park (+Z) cantilevered upper 4 floors (+31.8)
    const zSouthGround = halfD - 1.2; // Street 24 / Park (+Z) recessed ground podium (+30.6)

    const pocketD = 1.8; // Identical 1.8 m end-loggia & corner-tower pocket depth on BOTH ends
    const coreZMin = zNorth + pocketD; // -30.0
    const coreZMax = zSouthUpper - pocketD; // +30.0
    const coreDepth = coreZMax - coreZMin; // 60.0 m centered at z = 0

    const groundH = 4.4;
    const floorH = 3.6;
    const roofY = groundH + floorH * 4; // 18.8 m top of 4th floor
    const parapetTop = 20.1; // Uniform parapet height along all 4 sides
    const towerTop = 21.1; // Identical corner window tower crowns on both ends

    // ---------------------------------------------------------------------------
    // 2. Building-Owned Storefront & Identity Signage
    // ---------------------------------------------------------------------------
    const briteMedicalSignMat = ctx.signage.getOrCreate('peach_brite_medical_sign', {
      width: 512,
      height: 128,
      roughness: 0.4,
      metalness: 0.08,
      emissiveColor: 0xeff6ff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#1e40af';
        c.lineWidth = 6;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#1d4ed8';
        c.fillRect(14, 16, 86, 96);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('+', 57, 64);
        c.fillStyle = '#1e3a8a';
        c.font = '900 38px sans-serif';
        c.fillText('BRITESMILE', 302, 46);
        c.fillStyle = '#0f766e';
        c.font = '700 22px sans-serif';
        c.fillText('DENTAL & MEDICAL CARE', 302, 88);
      },
    });

    const sundosTitleEnMat = ctx.signage.getOrCreate('sundos_al_nahda_en_band', {
      width: 512,
      height: 96,
      emissiveColor: 0xdcfce7,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#dfa997';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#14532d';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SUNDOS AL-NAHDA', cw / 2, ch / 2);
      },
    });

    const sundosTitleArMat = ctx.signage.getOrCreate('sundos_al_nahda_ar_band', {
      width: 512,
      height: 96,
      emissiveColor: 0xdcfce7,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#dfa997';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#14532d';
        c.font = '900 50px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('سندس النهدة', cw / 2, ch / 2);
      },
    });

    const blueShopSignMat = ctx.signage.getOrCreate('sundos_amman_blue_shop_sign', {
      width: 384,
      height: 112,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, 0, cw, 28);
        c.fillRect(0, ch - 18, cw, 18);
        c.fillStyle = '#1e3a8a';
        c.font = '800 28px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL NAHDA TRADING', cw / 2, 62);
      },
    });

    const mobileCompMat = ctx.signage.getOrCreate('sundos_mobile_comp_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#27272a';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#71717a';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#ffffff';
        c.font = '800 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Mobile & Computer', cw / 2, 64);
      },
    });

    const lensFramesMat = ctx.signage.getOrCreate('sundos_lens_frames_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0x86efac,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        c.fillStyle = '#15803d';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#dcfce7';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#ffffff';
        c.font = '900 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Lens & Frames', cw / 2, 48);
        c.font = '700 28px serif';
        c.fillText('لينس أند فريمز', cw / 2, 96);
      },
    });

    const niceBurgerMat = ctx.signage.getOrCreate('sundos_nice_burger_sign', {
      width: 640,
      height: 128,
      emissiveColor: 0xfef08a,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#facc15';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#facc15';
        c.font = '900 48px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('NICE BURGER', cw * 0.34, 66);
        c.fillStyle = '#fde047';
        c.font = '800 44px serif';
        c.fillText('نايس برغر', cw * 0.78, 66);
      },
    });

    const stripedAwningMat = ctx.signage.getOrCreate('sundos_nice_burger_awning', {
      width: 256,
      height: 128,
      roughness: 0.75,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        const stripes = 16;
        const sw = cw / stripes;
        for (let i = 0; i < stripes; i++) {
          c.fillStyle = i % 2 === 0 ? '#a16207' : '#d4a72c';
          c.fillRect(i * sw, 0, sw + 1, ch);
        }
        c.fillStyle = '#422006';
        c.fillRect(0, ch - 14, cw, 14);
      },
    });

    const redWhiteBarMat = ctx.signage.getOrCreate('sundos_boom_barrier_stripe', {
      width: 256,
      height: 32,
      roughness: 0.4,
      metalness: 0.2,
      draw: (c, cw, ch) => {
        for (let i = 0; i < 8; i++) {
          c.fillStyle = i % 2 === 0 ? '#dc2626' : '#f8fafc';
          c.fillRect(i * 32, 0, 32, ch);
        }
      },
    });

    // ---------------------------------------------------------------------------
    // 3. Primary Structural Massing (Pure 24.0 m × 63.6 m Rectangular Shell)
    // ---------------------------------------------------------------------------
    // Ground floor (G): spans z in [-31.8, +30.6] (flush on Amman St, recessed 1.2 m on Park side)
    const groundDepth = zSouthGround - zNorth; // 62.4 m
    const groundCenterZ = (zNorth + zSouthGround) / 2; // -0.6 m
    this.addBox(ctx, group, W, groundH, groundDepth, mats.peachSalmonStucco, 0, groundH / 2, groundCenterZ);

    // Upper 4 Residential Floors Central Core: spans z in [-30.0, +30.0] (centered at z = 0)
    const upperCoreH = roofY - groundH; // 14.4 m
    const upperCoreY = groundH + upperCoreH / 2; // 11.6 m
    this.addBox(ctx, group, W, upperCoreH, coreDepth, mats.peachSalmonStucco, 0, upperCoreY, 0);

    // Clean cream soffit + horizontal cornice band along the park-side (+Z) +1.2 m cantilever overhang
    this.addBox(
      ctx,
      group,
      W,
      0.16,
      zSouthUpper - zSouthGround,
      mats.damasIvoryStucco,
      0,
      groundH + 0.08,
      (zSouthGround + zSouthUpper) / 2,
    );
    this.addBox(ctx, group, W + 0.2, 0.2, 0.24, mats.damasIvoryStucco, 0, groundH + 0.14, zSouthUpper + 0.06, false);
    this.addBox(ctx, group, W + 0.2, 0.2, 0.24, mats.damasIvoryStucco, 0, groundH + 0.14, zNorth - 0.06, false);

    // ---------------------------------------------------------------------------
    // 4. Shared Symmetrical End-Elevation Builder (Identical Shape on +Z & -Z)
    // ---------------------------------------------------------------------------
    const segArchTrimGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(1.06, 1.06, 0.28, 14, 1, false, Math.PI / 2, Math.PI),
    );
    const segArchVoidGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(0.88, 0.88, 0.34, 14, 1, false, Math.PI / 2, Math.PI),
    );

    const buildEndElevation = (zFace: number, dir: 1 | -1) => {
      const pocketCenterZ = zFace - dir * (pocketD / 2); // ±30.9 (exact flush join with core at ±30.0)
      const backWallZ = zFace - dir * pocketD; // ±30.0

      // Floor-1 solid rose-peach center wall ONLY between the corner towers (x in [-7.2, +7.2], ZERO Z-fighting!)
      this.addBox(
        ctx,
        group,
        14.4,
        floorH,
        pocketD,
        mats.peachSalmonStucco,
        0,
        groundH + floorH / 2,
        pocketCenterZ,
      );

      // Outer Left (x = -9.6) & Outer Right (x = +9.6) Corner Window Towers (width 4.8 m -> flush with x = ±12.0!)
      const shaftH = 15.2; // y from 4.4 to 19.6
      const capH = towerTop - (groundH + shaftH); // 1.5 m (y from 19.6 to 21.1)
      for (const tx of [-9.6, 9.6]) {
        // Pale cream-tiled tower shaft (flush with x = ±12.0 and z = ±31.8)
        this.addBox(ctx, group, 4.8, shaftH, pocketD, mats.alGurgCreamStucco, tx, groundH + shaftH / 2, pocketCenterZ);
        // Rose-peach rooftop parapet crown
        this.addBox(ctx, group, 4.8, capH, pocketD, mats.peachSalmonStucco, tx, groundH + shaftH + capH / 2, pocketCenterZ);
        this.addBox(ctx, group, 4.94, 0.16, pocketD + 0.14, mats.alGurgRoseTerracotta, tx, towerTop + 0.06, pocketCenterZ, false);
        // Dark purple mosaic dentil accent strip just below crown
        this.addBox(ctx, group, 2.8, 0.22, 0.14, mats.peachPurpleTrim, tx, towerTop - 1.22, zFace + dir * 0.06, false);

        // 4 stacked rectangular windows with purple eyebrow lintels & 4-bar chrome Juliet railings
        for (let f = 0; f < 4; f++) {
          const wy = groundH + 1.85 + f * floorH;
          this.addBox(ctx, group, 2.55, 2.0, 0.16, mats.alNoorWhiteCladding, tx, wy, zFace + dir * 0.04, false);
          this.addBox(ctx, group, 2.3, 1.82, 0.2, mats.damasWindowGreen, tx, wy, zFace + dir * 0.07, false);
          this.addBox(ctx, group, 2.85, 0.22, 0.36, mats.peachPurpleTrim, tx, wy + 1.1, zFace + dir * 0.18, false);
          this.addBox(ctx, group, 2.75, 0.16, 0.28, mats.damasIvoryStucco, tx, wy - 1.05, zFace + dir * 0.14, false);
          for (let r = 0; r < 4; r++) {
            this.addBox(ctx, group, 2.72, 0.045, 0.05, mats.chromeTrim, tx, wy - 0.8 + r * 0.25, zFace + dir * 0.3, false);
          }
          for (const sx of [-1.32, 1.32]) {
            this.addBox(ctx, group, 0.05, 0.88, 0.22, mats.chromeTrim, tx + sx, wy - 0.42, zFace + dir * 0.19, false);
          }
        }
      }

      // Floor-1 Quad Segmental-Arched Loggia Windows (2 left + 2 right of center)
      for (const ax of [-5.15, -2.05, 2.05, 5.15]) {
        const archBaseY = groundH + 1.55;
        this.addBox(ctx, group, 2.12, 1.45, 0.18, mats.peachPurpleTrim, ax, archBaseY, zFace + dir * 0.04, false);
        this.addBox(ctx, group, 1.76, 1.35, 0.24, mats.trioDarkGranite, ax, archBaseY, zFace + dir * 0.06, false);
        this.addBox(ctx, group, 1.5, 1.05, 0.28, mats.damasWindowGreen, ax, archBaseY + 0.15, zFace + dir * 0.08, false);
        const trimMesh = new THREE.Mesh(segArchTrimGeo, mats.peachPurpleTrim);
        trimMesh.rotation.x = Math.PI / 2;
        trimMesh.position.set(ax, archBaseY + 0.72, zFace + dir * 0.04);
        group.add(trimMesh);
        const voidMesh = new THREE.Mesh(segArchVoidGeo, mats.trioDarkGranite);
        voidMesh.rotation.x = Math.PI / 2;
        voidMesh.position.set(ax, archBaseY + 0.7, zFace + dir * 0.07);
        group.add(voidMesh);
        this.addBox(ctx, group, 1.72, 0.44, 0.1, mats.darkIronLattice, ax, archBaseY - 0.42, zFace + dir * 0.18, false);
        this.addBox(ctx, group, 1.84, 0.12, 0.18, mats.damasIvoryStucco, ax, archBaseY - 0.68, zFace + dir * 0.16, false);
      }

      // Horizontal cream + purple mosaic frieze separating Floor 1 from Floors 2–4 loggias
      this.addBox(ctx, group, 14.4, 0.32, 0.28, mats.damasIvoryStucco, 0, groundH + floorH + 0.08, zFace + dir * 0.08, false);
      this.addBox(ctx, group, 14.2, 0.14, 0.32, mats.peachPurpleTrim, 0, groundH + floorH + 0.28, zFace + dir * 0.1, false);

      // Three Projecting Rose-Peach Pilasters framing the Twin Recessed Loggia Bays (Floors 2–4)
      const upperPilH = parapetTop - (groundH + floorH); // 12.1 m
      const upperPilY = groundH + floorH + upperPilH / 2;
      const pilConfigs: Array<{ x: number; w: number }> = [
        { x: -6.7, w: 1.0 },
        { x: 0.0, w: 1.7 },
        { x: 6.7, w: 1.0 },
      ];
      for (const pil of pilConfigs) {
        this.addBox(ctx, group, pil.w, upperPilH, pocketD, mats.peachSalmonStucco, pil.x, upperPilY, pocketCenterZ);
        this.addBox(
          ctx,
          group,
          pil.w + 0.22,
          0.3,
          0.3,
          mats.damasIvoryStucco,
          pil.x,
          parapetTop - 0.6,
          zFace + dir * 0.08,
          false,
        );
      }

      // Twin Recessed 3-Story Loggia Bays (Left x = -3.35, Right x = +3.35)
      for (const bx of [-3.35, 3.35]) {
        for (let f = 0; f < 3; f++) {
          const slabY = groundH + floorH + f * floorH; // 8.0, 11.6, 15.2
          this.addBox(ctx, group, 5.5, 0.32, pocketD, mats.peachSalmonStucco, bx, slabY + 0.16, pocketCenterZ);
          this.addBox(ctx, group, 5.5, 0.12, 0.14, mats.damasIvoryStucco, bx, slabY + 0.18, zFace + dir * 0.04, false);
          this.addBox(ctx, group, 5.3, 0.92, 0.08, mats.emeraldBalconyGlass, bx, slabY + 0.82, zFace - dir * 0.08, false);
          this.addBox(ctx, group, 5.45, 0.08, 0.12, mats.alNoorWhiteCladding, bx, slabY + 1.3, zFace - dir * 0.08, false);
          this.addBox(ctx, group, 5.45, 0.08, 0.12, mats.alNoorWhiteCladding, bx, slabY + 0.38, zFace - dir * 0.08, false);
          for (const mx of [-1.95, -0.65, 0.65, 1.95]) {
            this.addBox(ctx, group, 0.07, 0.94, 0.1, mats.alNoorWhiteCladding, bx + mx, slabY + 0.84, zFace - dir * 0.08, false);
          }
          // Recessed sliding glass apartment doors on back wall
          this.addBox(ctx, group, 5.0, 2.35, 0.16, mats.alNoorWhiteCladding, bx, slabY + 1.55, backWallZ + dir * 0.06, false);
          this.addBox(ctx, group, 4.75, 2.15, 0.2, mats.damasWindowGreen, bx, slabY + 1.55, backWallZ + dir * 0.08, false);
        }
        // Top loggia soffit beam at roof level
        this.addBox(ctx, group, 5.6, 0.4, pocketD, mats.peachSalmonStucco, bx, roofY + 0.2, pocketCenterZ);
      }

      // Open Rooftop Pergola Beam Canopy between the taller left & right corner towers
      this.addBox(ctx, group, 14.4, 0.34, 0.28, mats.apricotPeachStucco, 0, parapetTop - 0.17, zFace - dir * 0.14, false);
      for (let i = 0; i < 9; i++) {
        const rx = -6.0 + i * 1.5;
        this.addBox(ctx, group, 0.14, 0.2, pocketD, mats.apricotPeachStucco, rx, parapetTop - 0.08, pocketCenterZ, false);
      }
    };

    // Build Street 24 (+Z) and Amman St (-Z) with 100% equal, symmetrical upper silhouettes
    buildEndElevation(zSouthUpper, 1);
    buildEndElevation(zNorth, -1);

    // Park-side (+Z) upper signage & privacy screen
    this.addPlane(ctx, group, 4.5, 1.1, briteMedicalSignMat, 3.35, groundH + floorH * 3 + 2.35, zSouthUpper - 0.22, 0);
    this.addBox(ctx, group, 4.2, 1.45, 0.08, mats.peachGreenScreen, 3.7, groundH + floorH + 1.95, zSouthUpper - 0.18, false);

    // Amman St (-Z) green bilingual building title above Floor-1 arches
    this.addPlane(ctx, group, 5.4, 0.9, sundosTitleEnMat, 3.45, groundH + floorH + 0.54, zNorth - 0.12, Math.PI);
    this.addPlane(ctx, group, 5.4, 0.9, sundosTitleArMat, -3.45, groundH + floorH + 0.54, zNorth - 0.12, Math.PI);

    // ---------------------------------------------------------------------------
    // 5. Street 24 / Park (+Z) Recessed Ground-Floor Podium (Contained in 24 m width)
    // ---------------------------------------------------------------------------
    // Left arched parking garage entrance (x = -6.2)
    this.addBox(ctx, group, 4.4, 2.9, 1.2, mats.trioDarkGranite, -6.2, 1.45, zSouthGround - 0.45, false);
    this.addBox(ctx, group, 4.7, 0.24, 0.22, mats.damasIvoryStucco, -6.2, 2.98, zSouthGround + 0.04, false);
    this.addBox(ctx, group, 0.34, 1.15, 0.34, mats.excavatorYellow, -7.95, 0.58, zSouthGround - 0.08, false);
    this.addBox(ctx, group, 3.3, 0.09, 0.09, redWhiteBarMat, -6.0, 1.05, zSouthGround - 0.12, false);

    // Center-left residential lobby entry door (x = -2.35)
    this.addBox(ctx, group, 1.75, 2.95, 0.28, mats.trioDarkGranite, -2.35, 1.48, zSouthGround - 0.04, false);
    this.addBox(ctx, group, 1.45, 2.7, 0.32, mats.carGlass, -2.35, 1.4, zSouthGround - 0.02, false);
    this.addBox(ctx, group, 0.65, 0.35, 0.08, mats.alNoorCobaltGlass, -0.75, 2.25, zSouthGround + 0.05, false);

    // Center white louvered DEWA substation doors (x = +1.35)
    this.addBox(ctx, group, 3.3, 2.85, 0.14, mats.alNoorWhiteCladding, 1.35, 1.42, zSouthGround + 0.04, false);
    this.addBox(ctx, group, 3.05, 2.65, 0.18, mats.louverDoor, 1.35, 1.42, zSouthGround + 0.06, false);

    // Right arched parking garage exit tunnel (x = +6.6) — cleanly bounded below y = 3.65 m (well under groundH = 4.4 m)
    this.addBox(ctx, group, 4.2, 2.55, 1.6, mats.trioDarkGranite, 6.6, 1.28, zSouthGround - 0.62, false);
    const exitArchGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.1, 2.1, 0.38, 16, 1, false, Math.PI / 2, Math.PI),
    );
    const exitArch = new THREE.Mesh(exitArchGeo, mats.trioDarkGranite);
    exitArch.rotation.x = Math.PI / 2;
    exitArch.scale.set(1, 0.5, 1); // Arch rises 1.05 m from y = 2.55 to y = 3.60 m cleanly under the overhang
    exitArch.position.set(6.6, 2.55, zSouthGround - 0.02);
    group.add(exitArch);
    this.addBox(ctx, group, 0.4, 1.05, 0.4, mats.alNoorWhiteCladding, 5.15, 0.52, zSouthGround - 0.1, false);
    this.addBox(ctx, group, 3.2, 0.09, 0.09, redWhiteBarMat, 6.8, 1.02, zSouthGround - 0.12, false);
    // Small white utility box tucked inside right ground wall (x = +10.4)
    this.addBox(ctx, group, 0.72, 1.5, 0.4, mats.alNoorWhiteCladding, 10.4, 0.75, zSouthGround + 0.22, false);

    // ---------------------------------------------------------------------------
    // 6. Amman St (-Z) Ground-Floor Retail Strip (Contained strictly within 24 m width)
    // ---------------------------------------------------------------------------
    const shopSignY = 3.58;
    const shopWinY = 1.48;

    // 1) Far-left (+X): Al Nahda Trading (blue & white fascia)
    this.addPlane(ctx, group, 4.6, 1.18, blueShopSignMat, 9.5, shopSignY, zNorth - 0.08, Math.PI);
    this.addBox(ctx, group, 4.2, 2.7, 0.22, mats.trioDarkGranite, 9.5, shopWinY, zNorth - 0.02, false);
    this.addBox(ctx, group, 3.8, 2.45, 0.26, mats.palmInteriorGlow, 9.5, shopWinY, zNorth - 0.04, false);

    // 2) Center-left (+X): Mobile & Computer (charcoal fascia)
    this.addPlane(ctx, group, 4.7, 1.18, mobileCompMat, 4.7, shopSignY, zNorth - 0.08, Math.PI);
    this.addBox(ctx, group, 4.3, 2.7, 0.22, mats.trioDarkGranite, 4.7, shopWinY, zNorth - 0.02, false);
    this.addBox(ctx, group, 3.9, 2.45, 0.26, mats.palmInteriorGlow, 4.7, shopWinY, zNorth - 0.04, false);

    // 3) Center: Lens & Frames (emerald-green bilingual fascia)
    this.addPlane(ctx, group, 5.2, 1.2, lensFramesMat, -0.35, shopSignY, zNorth - 0.08, Math.PI);
    this.addBox(ctx, group, 4.8, 2.7, 0.22, mats.trioDarkGranite, -0.35, shopWinY, zNorth - 0.02, false);
    this.addBox(ctx, group, 4.4, 2.45, 0.26, mats.palmInteriorGlow, -0.35, shopWinY, zNorth - 0.04, false);

    // 4) Right (-X): NICE BURGER / نايس برغر (black & yellow fascia + striped awning flush with -X edge)
    this.addPlane(ctx, group, 8.8, 1.26, niceBurgerMat, -7.45, shopSignY, zNorth - 0.1, Math.PI);
    this.addBox(ctx, group, 8.4, 2.7, 0.22, mats.trioDarkGranite, -7.45, shopWinY, zNorth - 0.02, false);
    this.addBox(ctx, group, 8.0, 2.45, 0.26, mats.palmInteriorGlow, -7.45, shopWinY, zNorth - 0.04, false);

    // Striped awning neatly aligned inside the building's [-12.0, -3.0] X span
    const burgerAwning = this.addBox(ctx, group, 8.8, 0.14, 1.45, stripedAwningMat, -7.45, 2.95, zNorth - 0.65, false);
    burgerAwning.rotation.x = -0.32;

    // ---------------------------------------------------------------------------
    // 7. Equal Symmetrical 63.6 m West (-X) & East (+X) Side Flanks
    // ---------------------------------------------------------------------------
    // Uniform 20.1 m rooftop parapet along BOTH ±X flanks (z in [-30.0, +30.0]) matching the end elevations
    for (const sx of [-11.82, 11.82]) {
      this.addBox(
        ctx,
        group,
        0.36,
        parapetTop - roofY,
        coreDepth,
        mats.peachSalmonStucco,
        sx,
        roofY + (parapetTop - roofY) / 2,
        0,
      );
      this.addBox(ctx, group, 0.5, 0.16, coreDepth + 0.08, mats.alGurgRoseTerracotta, sx, parapetTop + 0.06, 0, false);
    }

    // Identical horizontal cream floor stringcourses, recessed balcony stack, and 8 paired window columns on BOTH ±X flanks
    for (const side of [-1, 1] as const) {
      const fx = side * (W / 2 + 0.05);
      for (let f = 0; f <= 4; f++) {
        const sy = groundH + f * floorH;
        const bandLen = f === 0 ? groundDepth : halfD * 2;
        const bandMidZ = f === 0 ? groundCenterZ : 0;
        this.addBox(ctx, group, 0.16, 0.22, bandLen, mats.damasIvoryStucco, fx, sy, bandMidZ, false);
      }

      for (let f = 0; f < 4; f++) {
        const wy = groundH + 1.85 + f * floorH;

        // 4-story recessed balcony stack (z = +19.2) flanked by paired small square windows
        this.addBox(ctx, group, 0.24, 2.25, 3.9, mats.trioDarkGranite, side * (W / 2 - 0.02), wy, 19.2, false);
        this.addBox(ctx, group, 0.14, 2.05, 3.5, mats.damasWindowGreen, side * (W / 2 + 0.04), wy + 0.08, 19.2, false);
        this.addBox(ctx, group, 0.2, 0.92, 3.8, mats.emeraldBalconyGlass, side * (W / 2 + 0.14), wy - 0.62, 19.2, false);
        this.addBox(ctx, group, 0.24, 0.14, 4.05, mats.damasIvoryStucco, side * (W / 2 + 0.12), wy - 1.12, 19.2, false);

        for (const sz of [14.0, 24.2]) {
          this.addBox(ctx, group, 0.14, 1.05, 1.05, mats.peachPurpleTrim, side * (W / 2 + 0.03), wy + 0.15, sz, false);
          this.addBox(ctx, group, 0.18, 0.84, 0.84, mats.damasWindowGreen, side * (W / 2 + 0.05), wy + 0.15, sz, false);
        }

        // 8 evenly-spaced vertical columns of paired dark-green framed windows
        for (let col = 0; col < 8; col++) {
          const wz = -25.2 + col * 4.55;
          this.addBox(ctx, group, 0.14, 1.48, 2.75, mats.peachPurpleTrim, side * (W / 2 + 0.03), wy + 0.05, wz, false);
          this.addBox(ctx, group, 0.18, 1.24, 1.16, mats.damasWindowGreen, side * (W / 2 + 0.05), wy + 0.05, wz - 0.68, false);
          this.addBox(ctx, group, 0.18, 1.24, 1.16, mats.damasWindowGreen, side * (W / 2 + 0.05), wy + 0.05, wz + 0.68, false);
        }
      }
    }

    // ---------------------------------------------------------------------------
    // 8. Waterproofed Roof Deck, Stair Bulkheads & Rooftop MEP
    // ---------------------------------------------------------------------------
    this.addBox(ctx, group, W - 0.8, 0.18, coreDepth - 0.4, mats.rooftopConcrete, 0, roofY + 0.09, 0, false);
    this.addBox(ctx, group, 7.6, 2.6, 10.5, mats.damasIvoryStucco, 0, roofY + 1.3, 4.0);
    this.addBox(ctx, group, 7.9, 0.22, 10.8, mats.alNoorWhiteCladding, 0, roofY + 2.68, 4.0, false);
    this.addBox(ctx, group, 6.2, 2.2, 7.2, mats.damasIvoryStucco, 0, roofY + 1.1, -15.5);
    this.addBox(ctx, group, 6.5, 0.2, 7.5, mats.alNoorWhiteCladding, 0, roofY + 2.28, -15.5, false);
    for (const acZ of [-22.0, -9.0, -3.5, 13.5, 17.0]) {
      this.addBox(ctx, group, 1.3, 0.85, 0.72, mats.acCondenserUnit, -6.2, roofY + 0.52, acZ, false);
      this.addBox(ctx, group, 1.3, 0.85, 0.72, mats.acCondenserUnit, 6.2, roofY + 0.52, acZ, false);
    }
  }
}
