import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Pure Node-safe 1:1 OSM placement & massing specification for Ahli House C — Twin Spire Blue-Glass Towers
 * (SAVA Supermarket · Chicking) spanning BOTH exact OpenStreetMap twin tower footprints:
 * - North Twin: OSM Way 377464200 (373.00, 206.60 · 51.11 m × 21.21 m)
 * - South Twin: OSM Way 377464182 (390.99, 238.46 · 52.27 m × 21.31 m)
 * - Combined center: (382.00, 222.53), rotY = 0.531, total widthZ = 57.8 m (2 × 21.2 m twins + 15.4 m SAVA courtyard canyon).
 */
export const AHLI_HOUSE_C_SPEC = {
  position: { x: 382.0, y: 0, z: 222.53 },
  rotationY: 0.531,
  depthX: 51.6,
  widthZ: 57.8,
  podiumH: 5.6,
  floors: 12,
  floorH: 3.22,
  towerTopY: 5.6 + 12 * 3.22, // 44.24 m
  spireTipY: 51.8,
  gapWidthZ: 15.4,
  twinWidthZ: 21.2, // (57.8 - 15.4) / 2 === 21.2
} as const;

export function getAhliHouseCWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = AHLI_HOUSE_C_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 1.0) * c + (widthZ * 0.5) * s;
  const hz = (depthX * 0.5 + 1.0) * s + (widthZ * 0.5) * c;
  return {
    id: 'ahli_house_c_sava',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

/**
 * Ahli House C — Twin Spire Blue-Glass Towers (SAVA Hypermarket · Chicking)
 * Native 1:1 OSM Dual-Way Complex: Way 377464200 (North Twin) + Way 377464182 (South Twin).
 *
 * Photo-matched architecture (Capture14, Capture15, Capture16, & close-up Amman St facade):
 * - Two full-size 21.2 m × 51.6 m, 12-story alabaster-white ACP panel towers separated by a dramatic
 *   15.4 m open courtyard canyon bridged at ground level by the SAVA Supermarket podium
 * - Each twin features 4 distinct vertical zones on BOTH Amman St (+X) and Rear Parking (-X) faces:
 *   1. Outer white ACP pier (5.2 m) with 12-floor vertical stack of wide blue-tinted windows & TO-LET banners
 *   2. Wide recessed balcony column (7.8 m) with white slabs, royal-blue glass balustrades, center pier,
 *      and the signature angled diagonal triangular blue-glass 2-story penthouse conservatory at the top!
 *   3. Iconic 5.3 m-diameter half-cylindrical cobalt-blue glass spire drum wrapped with crisp white
 *      horizontal floor rings, crowned by a silver-ribbed pointed conical cupola dome & tapered needle finial
 *   4. Inner canyon-edge white ACP pier (2.8 m)
 * - Continuous 57.8 m ground retail podium on Amman St (+X): Chicking (red) · SAVA (yellow/blue) ·
 *   broad central sandstone SAVA Supermarket centerpiece (bridging the 15.4 m canyon!) · Al Reef (red)
 */
export class AhliHouseCTwinTowersBuilding extends BaseBuilding {
  readonly autoCollider = false;
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'ahli_house_c_sava',
    name: 'Ahli House C Twin Spire Towers (SAVA · Chicking)',
    godotSlug: 'ahli_house_c_sava',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM dual-way twin tower complex spanning Way 377464200 (North Twin) and Way 377464182 (South Twin) on Amman St (D97) (51.6 m × 57.8 m total, 15.4 m central SAVA courtyard canyon), with true circular ribbed blue-glass spire drums & cupolas, angled top glass conservatories, TO-LET banners, and SAVA / Chicking retail podium.',
    position: { ...AHLI_HOUSE_C_SPEC.position },
    rotationY: AHLI_HOUSE_C_SPEC.rotationY,
    bounds: { x: AHLI_HOUSE_C_SPEC.depthX, y: AHLI_HOUSE_C_SPEC.spireTipY, z: AHLI_HOUSE_C_SPEC.widthZ },
    focusCamera: { x: 458.0, y: 16.0, z: 242.0 },
    focusTarget: { x: 382.0, y: 23.0, z: 222.53 },
  };

  override getColliders(): BuildingCollider[] {
    return [getAhliHouseCWorldAABB()];
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = AHLI_HOUSE_C_SPEC;
    const hx = spec.depthX * 0.5; // 25.8
    const podH = spec.podiumH;
    const fH = spec.floorH;
    const topY = spec.towerTopY;
    const towerH = topY - podH;

    // 1. High-Detail Procedural ACP Cladding, Faceted Cobalt Glazing, Cupola Dome & Retail Signage
    const whiteCladdingMat = ctx.signage.getOrCreate('ahli_house_white_clad_v3', {
      width: 512,
      height: 512,
      roughness: 0.56,
      metalness: 0.14,
      repeatX: 6,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e8eef3';
        c.fillRect(0, 0, cw, ch);
        // Subtle architectural ACP panel variation
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
            c.fillStyle = (row + col) % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(130,148,166,0.05)';
            c.fillRect(col * 64, row * 64, 64, 64);
          }
        }
        // Crisp dark-grey aluminum composite panel seam joints
        c.strokeStyle = 'rgba(100, 116, 134, 0.28)';
        c.lineWidth = 2;
        for (let y = 0; y <= ch; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        for (let x = 0; x <= cw; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
    });

    const cobaltGlassMat = ctx.signage.getOrCreate('ahli_house_cobalt_glass_v3', {
      width: 512,
      height: 512,
      roughness: 0.1,
      metalness: 0.56,
      emissiveColor: 0xffe4ad,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.36,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#2262a2');
        g.addColorStop(0.5, '#154476');
        g.addColorStop(1, '#0e2f56');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Vertical & horizontal silver curtain-wall mullions
        c.strokeStyle = '#a8c2dc';
        c.lineWidth = 4;
        for (let y = 0; y <= ch; y += 42) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        c.lineWidth = 3;
        for (let x = 0; x <= cw; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        for (let row = 0; row < 12; row++) {
          if (row % 3 === 0) continue;
          c.fillStyle = '#f2cc84';
          c.fillRect(10, row * 42 + 8, cw - 20, 24);
        }
      },
    });

    const cupolaMetalMat = ctx.signage.getOrCreate('ahli_house_cupola_dome_v1', {
      width: 256,
      height: 256,
      roughness: 0.22,
      metalness: 0.65,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#b5c8d8');
        g.addColorStop(0.5, '#6a8ca8');
        g.addColorStop(1, '#3b5d7a');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Diamond-ribbed Islamic cupola patterning
        c.strokeStyle = '#dce6ef';
        c.lineWidth = 3;
        for (let x = 0; x <= cw; x += 32) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
        for (let y = 0; y <= ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    const blueBalconyRailMat = ctx.signage.getOrCreate('ahli_house_blue_rail_v3', {
      width: 128,
      height: 64,
      roughness: 0.16,
      metalness: 0.38,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1b5998';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#e5edf4';
        c.fillRect(0, 0, cw, 11);
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.fillRect(0, 14, cw, 8);
      },
    });

    const blueWinLitMat = ctx.signage.getOrCreate('ahli_house_win_lit_v3', {
      width: 128,
      height: 128,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xffe4ad,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#3c4a58';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1f5082';
        c.fillRect(7, 7, cw - 14, ch - 14);
        c.fillStyle = '#d8e3ec';
        c.fillRect(cw * 0.5 - 2, 7, 4, ch - 14);
        c.fillRect(7, ch * 0.5 - 2, cw - 14, 4);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f2cc84';
        c.fillRect(10, 10, cw - 20, ch - 20);
      },
    });

    const blueWinDarkMat = ctx.signage.getOrCreate('ahli_house_win_dark_v3', {
      width: 128,
      height: 128,
      roughness: 0.14,
      metalness: 0.42,
      draw: (c, cw, ch) => {
        c.fillStyle = '#3c4a58';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#163b62';
        c.fillRect(7, 7, cw - 14, ch - 14);
        c.fillStyle = '#d8e3ec';
        c.fillRect(cw * 0.5 - 2, 7, 4, ch - 14);
        c.fillRect(7, ch * 0.5 - 2, cw - 14, 4);
      },
    });

    // TO-LET vertical pier banner seen on the North Twin lower right corner in the photo!
    const toLetBannerMat = ctx.signage.getOrCreate('ahli_house_to_let_banner_v1', {
      width: 256,
      height: 384,
      roughness: 0.45,
      metalness: 0.05,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d8e0e6';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e293b';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 44px sans-serif';
        c.fillText('TO LET', cw * 0.5, 92);
        c.font = '700 22px sans-serif';
        c.fillText('2 & 3 BHK FLATS', cw * 0.5, 165);
        c.fillStyle = '#0f172a';
        c.font = '900 32px sans-serif';
        c.fillText('050 400 3131', cw * 0.5, 295);
      },
    });

    // Full Ground-Floor Retail Fascia across the 57.8 m Ahli House C main frontage (matching green circle!):
    // South Twin (+Z, 0..36%): clean sandstone/grey parapet above yellow-blue SAVA promo panels
    // Center Canyon (36..64%): monumental sandstone SAVA [emblem] سافا supermarket centerpiece
    // North Twin (-Z, 64..100%): dark corner shop + crimson-red restaurant fascia
    const savaFasciaMat = ctx.signage.getOrCreate('ahli_house_sava_fascia_v4', {
      width: 2048,
      height: 224,
      roughness: 0.32,
      metalness: 0.08,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // 1. South Twin (+Z, 0..36%): clean neutral sandstone parapet above the yellow/blue SAVA graphic windows
        c.fillStyle = '#c8bca9';
        c.fillRect(0, 0, cw * 0.36, ch);
        c.fillStyle = '#a69680';
        c.fillRect(0, ch - 18, cw * 0.36, 18);

        // 2. Central 15.4 m Courtyard Canyon (36..64%): Monumental sandstone SAVA [emblem] سافا centerpiece!
        c.fillStyle = '#b4926c';
        c.fillRect(cw * 0.36, 0, cw * 0.28, ch);
        c.fillStyle = '#183f91';
        c.font = '900 98px sans-serif';
        c.fillText('SAVA', cw * 0.435, ch * 0.52);
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.52, 46, 0, Math.PI * 2);
        c.fillStyle = '#183f91';
        c.fill();
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.52, 34, 0, Math.PI * 2);
        c.fillStyle = '#f5d226';
        c.fill();
        c.fillStyle = '#183f91';
        c.font = '900 88px sans-serif';
        c.fillText('سافا', cw * 0.57, ch * 0.52);

        // 3. North Twin (-Z, 64..100%): dark boutique slot + crimson-red restaurant strip
        c.fillStyle = '#20242c';
        c.fillRect(cw * 0.64, 0, cw * 0.08, ch);
        c.fillStyle = '#b92622';
        c.fillRect(cw * 0.72, 0, cw * 0.28, ch);
        c.fillStyle = '#ffec99';
        c.font = '800 50px sans-serif';
        c.fillText('AL REEF CAFE  مطعم الريف', cw * 0.86, ch * 0.52);
      },
    });

    // South 1-Story Retail Connector Wing (bridging South Twin -> Panoor): Chicking (red) + LIFE + SAVA (yellow/blue)!
    const southRetailWingMat = ctx.signage.getOrCreate('ahli_south_chicking_sava_wing_v1', {
      width: 1024,
      height: 384,
      roughness: 0.3,
      metalness: 0.1,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Background dark storefront base
        c.fillStyle = '#1d242e';
        c.fillRect(0, 0, cw, ch);

        // Left 46% (+Z toward Panoor): Vibrant Crimson-Red Chicking fascia & warm lit glazing
        c.fillStyle = '#c81f25';
        c.fillRect(0, 28, cw * 0.46, 138);
        c.fillStyle = '#ffffff';
        c.font = '900 56px sans-serif';
        c.fillText('Chicking', cw * 0.17, 98);
        c.fillStyle = '#ffe566';
        c.font = '800 44px sans-serif';
        c.fillText('تشيكنج', cw * 0.36, 98);
        c.fillStyle = '#d9b578';
        c.fillRect(16, 182, cw * 0.43, ch - 196);

        // Right 54% (-Z toward South Twin): Small LIFE blue/red mezzanine sign + Bright Yellow SAVA fascia + purple/blue pharmacy/shop doors!
        c.fillStyle = '#1d4ed8';
        c.fillRect(cw * 0.48, 4, cw * 0.22, 40);
        c.fillStyle = '#ffffff';
        c.font = '800 24px sans-serif';
        c.fillText('LIFE  لايف', cw * 0.59, 25);

        c.fillStyle = '#f5d226';
        c.fillRect(cw * 0.46, 52, cw * 0.54, 114);
        c.fillStyle = '#1c3e8c';
        c.font = '900 60px sans-serif';
        c.fillText('SAVA', cw * 0.59, 110);
        c.beginPath();
        c.arc(cw * 0.72, 110, 28, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f5d226';
        c.beginPath();
        c.arc(cw * 0.72, 110, 19, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#1c3e8c';
        c.font = '900 58px sans-serif';
        c.fillText('سافا', cw * 0.86, 110);

        // Purple/blue illuminated shopfront panels beneath Yellow SAVA (clearly visible in photo!)
        c.fillStyle = '#4c2c7a';
        c.fillRect(cw * 0.48, 180, cw * 0.22, ch - 192);
        c.fillStyle = '#1e3a8a';
        c.fillRect(cw * 0.72, 180, cw * 0.26, ch - 192);
      },
    });

    // North 1-Story Retail Connector Wing (bridging North Twin -> Shadab/Ghazal): Red Restaurant + Warm Cream Shop!
    const northRetailWingMat = ctx.signage.getOrCreate('ahli_north_cafe_wing_v1', {
      width: 1024,
      height: 384,
      roughness: 0.34,
      metalness: 0.1,
      emissiveColor: 0xffe8c2,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.76,
      draw: (c, cw, ch) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#1f262e';
        c.fillRect(0, 0, cw, ch);
        // Left 58% (continuing from North Twin): deep red cafeteria/grill fascia
        c.fillStyle = '#b92622';
        c.fillRect(0, 42, cw * 0.58, 118);
        c.fillStyle = '#ffec99';
        c.font = '800 44px sans-serif';
        c.fillText('SHAWARMA & GRILLS', cw * 0.29, 102);
        c.fillStyle = '#d4aa6e';
        c.fillRect(14, 178, cw * 0.54, ch - 192);

        // Right 42% (directly bordering GHAZAL on Shadab Tower): warm sandstone/cream small shop
        c.fillStyle = '#d8cbb8';
        c.fillRect(cw * 0.58, 42, cw * 0.42, 118);
        c.fillStyle = '#334155';
        c.font = '800 34px sans-serif';
        c.fillText('AL NAHDA MART', cw * 0.79, 102);
        c.fillStyle = '#2c3d4f';
        c.fillRect(cw * 0.6, 178, cw * 0.38, ch - 192);
      },
    });

    const savaShopfrontMat = ctx.signage.getOrCreate('ahli_house_sava_shopfront_v4', {
      width: 2048,
      height: 192,
      roughness: 0.28,
      metalness: 0.14,
      emissiveColor: 0xfff4d0,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.62,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1f2937';
        c.fillRect(0, 0, cw, ch);
        // Yellow & blue SAVA graphic promo strip running across the entire South Twin ground front (0..36%)!
        c.fillStyle = '#f4d024';
        c.fillRect(8, 10, cw * 0.35, ch - 20);
        for (let i = 0; i < 8; i++) {
          const bx = 22 + i * (cw * 0.042);
          c.fillStyle = '#1c4291';
          c.fillRect(bx, 24, cw * 0.03, ch - 48);
          c.fillStyle = '#f4d024';
          c.beginPath();
          c.arc(bx + cw * 0.015, ch * 0.5, 18, 0, Math.PI * 2);
          c.fill();
        }
        // Dark glass automatic supermarket entrance doors in the center canyon (36..64%)
        c.fillStyle = '#1c2d40';
        c.fillRect(cw * 0.37, 10, cw * 0.26, ch - 10);
        c.strokeStyle = '#9bb2c9';
        c.lineWidth = 5;
        c.strokeRect(cw * 0.44, 16, cw * 0.12, ch - 18);
        // Dark boutique + warm lit restaurant glazing under North Twin (64..100%)
        c.fillStyle = '#18202c';
        c.fillRect(cw * 0.64, 14, cw * 0.08, ch - 20);
        c.fillStyle = '#d9b578';
        c.fillRect(cw * 0.73, 16, cw * 0.26, ch - 24);
      },
    });

    // 2. Shared Ground-Floor Retail Podium spanning BOTH Way 377464200 & Way 377464182 + the 15.4 m SAVA Canyon Bridge!
    this.addBox(ctx, group, spec.depthX, podH, spec.widthZ, mats.darkSteel, 0, podH * 0.5, 0);
    // Warm sandstone-terracotta rear podium stone blocks & open undercroft driveway bays along West (-X) loop road (Photos A & B!)
    this.addBox(ctx, group, 8.6, podH - 0.25, spec.widthZ - 0.1, mats.p557SandBeige, -(hx - 4.3), (podH - 0.25) * 0.5, 0);
    // Dark recessed undercroft parking driveway openings beneath North Twin (-Z) & South Twin (+Z) rear piers (Photo B!)
    this.addBox(ctx, group, 2.2, 3.7, 9.2, mats.trioDarkGranite, -hx + 0.85, 1.85, -18.5, false);
    this.addBox(ctx, group, 1.4, 3.85, 1.1, whiteCladdingMat, -hx + 0.55, 1.925, -26.2, true);
    this.addBox(ctx, group, 1.4, 3.85, 1.1, whiteCladdingMat, -hx + 0.55, 1.925, -13.2, true);
    this.addBox(ctx, group, 2.2, 3.7, 7.6, mats.trioDarkGranite, -hx + 0.85, 1.85, 18.2, false);
    // Warm blush-sandstone stone plinth wrap on South Twin rear corner (Photo A foreground!)
    this.addBox(ctx, group, 9.4, podH - 0.2, 21.8, mats.apricotPeachStucco, -(hx - 4.6), (podH - 0.2) * 0.5, 18.3, true);
    // Corner tree at NW rear edge beside Shadab's white perimeter wall (Photo B!)
    const rearPalm = ctx.furniture.createParkTree(1.05);
    rearPalm.position.set(-hx - 1.2, 0.08, -spec.widthZ * 0.5 + 1.4);
    group.add(rearPalm);
    // Raised podium roof parapet cornice over the 15.4 m SAVA courtyard bridge
    this.addBox(ctx, group, spec.depthX + 0.5, 0.55, spec.widthZ + 0.4, whiteCladdingMat, 0, podH + 0.2, 0, false);

    // 3. Mirror-Symmetric North Twin (Way 377464200, sideSign = -1) & South Twin (Way 377464182, sideSign = +1)
    //    Each twin is 51.6 m deep × 21.2 m wide, separated by a dramatic 15.4 m open courtyard canyon!
    const twinCenterOffset = spec.gapWidthZ * 0.5 + spec.twinWidthZ * 0.5; // 7.7 + 10.6 = 18.3
    const bayR = 2.65; // True 5.3 m-diameter circular curved glass drum!
    const spireBaseY = topY + 1.15;
    const spireConeH = 4.35;

    for (const sideSign of [-1, 1] as const) {
      const tz = sideSign * twinCenterOffset;
      const twinGroup = new THREE.Group();
      twinGroup.position.set(0, 0, tz);

      // Main 12-story alabaster-white ACP slab mass (50.8 m × 21.2 m)
      this.addBox(ctx, twinGroup, spec.depthX - 0.8, towerH, spec.twinWidthZ, whiteCladdingMat, 0, podH + towerH * 0.5, 0);
      // Clean stepped top parapet & recessed rooftop MEP penthouse
      this.addBox(ctx, twinGroup, spec.depthX - 0.5, 1.45, spec.twinWidthZ + 0.12, whiteCladdingMat, 0, topY + 0.72, 0);
      this.addBox(ctx, twinGroup, 18.0, 2.4, 11.0, mats.rooftopConcrete, 0, topY + 1.9, 0, false);

      // Horizontal layout across the 21.2 m twin face (from inner canyon edge -> outer edge):
      // innerSign = +1 for North Twin (inner edge is +Z), -1 for South Twin (inner edge is -Z)
      const innerSign = -sideSign;
      const bayZ = innerSign * 5.4; // Inner curved glass drum centered at ±5.4 m (clear of the ±10.6 m inner edge!)
      const balcZ = -innerSign * 1.4; // Wide 7.8 m recessed balcony column
      const outerWinZ = -innerSign * 7.8; // Outer 5.2 m white ACP pier with wide stacked windows

      // Build symmetric detailed elevations on BOTH Amman St (+X) and Rear Parking (-X) ends!
      for (const xSign of [1, -1] as const) {
        const bayX = xSign * (hx - 0.55);
        const startTheta = xSign > 0 ? 0 : Math.PI;
        const rotY = xSign > 0 ? Math.PI / 2 : -Math.PI / 2;

        // A. Iconic 5.3 m-diameter half-cylindrical cobalt-blue glass spire drum (100% circular!)
        const bayCylGeo = ctx.geometries.trackUnique(
          new THREE.CylinderGeometry(bayR, bayR, towerH + 1.2, 24, 1, false, startTheta, Math.PI),
        );
        const bayCyl = new THREE.Mesh(bayCylGeo, cobaltGlassMat);
        bayCyl.position.set(bayX, podH + (towerH + 1.2) * 0.5, bayZ);
        bayCyl.castShadow = true;
        bayCyl.receiveShadow = true;
        twinGroup.add(bayCyl);

        // Crisp white horizontal curved ACP floor bands wrapping the drum every floor
        const ringGeo = ctx.geometries.trackUnique(
          new THREE.CylinderGeometry(bayR + 0.16, bayR + 0.16, 0.36, 24, 1, false, startTheta, Math.PI),
        );
        for (let fl = 0; fl <= spec.floors; fl++) {
          const ring = new THREE.Mesh(ringGeo, whiteCladdingMat);
          ring.position.set(bayX, podH + fl * fH + 0.18, bayZ);
          twinGroup.add(ring);
        }

        // B. Silver-Ribbed Pointed Conical Cupola Dome + Tiered Drum Collar + Needle Finial!
        this.addCylinder(ctx, twinGroup, bayR + 0.22, bayR + 0.22, 0.52, whiteCladdingMat, bayX, spireBaseY, bayZ, 20);
        this.addCone(ctx, twinGroup, bayR * 0.96, spireConeH, cupolaMetalMat, bayX, spireBaseY + spireConeH * 0.5, bayZ, 16, true);
        this.addCylinder(ctx, twinGroup, 0.08, 0.18, 2.15, whiteCladdingMat, bayX, spireBaseY + spireConeH + 0.95, bayZ, 8);
        for (let r = 0; r < 6; r++) {
          const a = startTheta + (r / 6) * Math.PI - Math.PI * 0.35;
          const rib = this.addBox(
            ctx,
            twinGroup,
            0.12,
            spireConeH * 1.06,
            0.12,
            whiteCladdingMat,
            bayX + Math.cos(a) * bayR * 0.48,
            spireBaseY + spireConeH * 0.48,
            bayZ + Math.sin(a) * bayR * 0.48,
            false,
          );
          rib.rotation.z = Math.cos(a) * 0.48;
          rib.rotation.x = -Math.sin(a) * 0.48;
        }

        // Shared curved rear balcony pod geometries matching Photos A & B (rounded cantilevered white slabs & blue balustrades!)
        const rearPodSlabGeo = ctx.geometries.trackUnique(
          new THREE.CylinderGeometry(3.55, 3.55, 0.34, 16, 1, false, Math.PI, Math.PI),
        );
        rearPodSlabGeo.scale(0.54, 1, 1);
        const rearPodGlassGeo = ctx.geometries.trackUnique(
          new THREE.CylinderGeometry(3.48, 3.48, 0.96, 16, 1, true, Math.PI, Math.PI),
        );
        rearPodGlassGeo.scale(0.54, 1, 1);
        const rearPodRailGeo = ctx.geometries.trackUnique(
          new THREE.CylinderGeometry(3.56, 3.56, 0.12, 16, 1, true, Math.PI, Math.PI),
        );
        rearPodRailGeo.scale(0.54, 1, 1);

        // C. Wide 7.8 m Central Recessed Balcony Column (10 lower floors + 2-story sloped blue-glass penthouse!)
        for (let fl = 0; fl < spec.floors; fl++) {
          const ySlab = podH + fl * fH;
          const yMid = ySlab + fH * 0.55;

          if (fl < spec.floors - 2) {
            if (xSign < 0) {
              // Rear (-X, Photos A & B): iconic rounded projecting white balcony pods with cobalt-blue curved glass railings!
              const slab = new THREE.Mesh(rearPodSlabGeo, whiteCladdingMat);
              slab.position.set(-hx + 0.3, ySlab + 0.14, balcZ);
              slab.castShadow = true;
              twinGroup.add(slab);
              const glass = new THREE.Mesh(rearPodGlassGeo, blueBalconyRailMat);
              glass.position.set(-hx + 0.3, ySlab + 0.68, balcZ);
              twinGroup.add(glass);
              const rail = new THREE.Mesh(rearPodRailGeo, whiteCladdingMat);
              rail.position.set(-hx + 0.3, ySlab + 1.18, balcZ);
              twinGroup.add(rail);
            } else {
              // Front (+X, Amman St): rectangular balcony slab + royal-blue reflective glass balustrade + center divider
              this.addBox(ctx, twinGroup, 1.35, 0.24, 7.6, whiteCladdingMat, xSign * (hx - 0.1), ySlab + 0.12, balcZ, false);
              this.addBox(ctx, twinGroup, 0.16, 1.05, 7.45, blueBalconyRailMat, xSign * (hx + 0.5), ySlab + 0.65, balcZ, false);
              this.addBox(ctx, twinGroup, 0.65, fH, 0.55, whiteCladdingMat, xSign * (hx - 0.15), yMid, balcZ, false);
            }
            const isLit = (fl * 7 + (sideSign > 0 ? 2 : 0) + (xSign > 0 ? 0 : 1)) % 3 !== 0;
            this.addPlane(ctx, twinGroup, 3.1, 2.15, isLit ? blueWinLitMat : blueWinDarkMat, xSign * (hx - 0.38), yMid, balcZ - 1.9, rotY);
            this.addPlane(ctx, twinGroup, 3.1, 2.15, !isLit ? blueWinLitMat : blueWinDarkMat, xSign * (hx - 0.38), yMid, balcZ + 1.9, rotY);
          }

          // Outer 5.2 m white ACP pier: wide double-pane square blue-tinted windows
          this.addPlane(ctx, twinGroup, 2.45, 2.0, (fl + sideSign) % 2 === 0 ? blueWinLitMat : blueWinDarkMat, xSign * (hx - 0.38), yMid, outerWinZ, rotY);
          // Inner canyon-edge slim vertical window
          this.addPlane(ctx, twinGroup, 1.25, 1.8, (fl + 1) % 3 === 0 ? blueWinLitMat : blueWinDarkMat, xSign * (hx - 0.38), yMid, innerSign * 9.1, rotY);
        }

        // D. Signature 2-Story Recessed Dark Cobalt-Blue Penthouse Conservatory & Angled Sloped Parapet Beam (visible in photo!)
        this.addPlane(ctx, twinGroup, 7.8, 6.4, cobaltGlassMat, xSign * (hx - 0.32), topY - 3.2, balcZ, rotY);
        const slopeBeam = new THREE.Mesh(ctx.geometries.box(0.55, 0.62, 8.4), whiteCladdingMat);
        slopeBeam.position.set(xSign * (hx + 0.1), topY - 0.9, balcZ);
        slopeBeam.rotation.x = innerSign * -0.22;
        twinGroup.add(slopeBeam);

        // E. TO-LET 050 400 3131 banner on North Twin outer white pier (BOTH Amman St +X front AND Rear -X facing sandy lot, Photos A & B!)
        if (sideSign < 0) {
          this.addPlane(ctx, twinGroup, 3.5, 5.4, toLetBannerMat, xSign * (hx - 0.34), podH + 5.1, outerWinZ, rotY);
        }
      }

      // F. Long 51.6 m Outer & Inner-Canyon Side Walls:
      //    Outer flanks are warm beige/sandstone stucco contrasting cleanly against the crisp white ends (Photos A & B!)
      for (const wallSide of [-1, 1] as const) {
        const isOuterFlank = wallSide === sideSign;
        if (isOuterFlank) {
          this.addBox(
            ctx,
            twinGroup,
            spec.depthX - 1.2,
            towerH - 0.2,
            0.22,
            mats.p557SandBeige,
            0,
            podH + towerH * 0.5,
            wallSide * (spec.twinWidthZ * 0.5 - 0.04),
            false,
          );
        }
        const sideZ = wallSide * (spec.twinWidthZ * 0.5 + 0.1);
        const sideRotY = wallSide > 0 ? 0 : Math.PI;
        for (let fl = 0; fl < spec.floors; fl++) {
          const yMid = podH + fl * fH + fH * 0.55;
          for (let wx = -22.0; wx <= 22.0; wx += 4.4) {
            const isLit = (fl * 3 + Math.abs(Math.round(wx)) + (sideSign > 0 ? 1 : 0)) % 3 !== 0;
            this.addPlane(ctx, twinGroup, 2.05, 1.8, isLit ? blueWinLitMat : blueWinDarkMat, wx, yMid, sideZ, sideRotY);
          }
        }
      }

      group.add(twinGroup);
    }

    // 4. Continuous 57.8 m Main Retail Frontage + South (Chicking/SAVA) & North (Cafe/Mart) 1-Story Connector Wings!
    // Slightly raised central SAVA sandstone centerpiece canopy bridging the 15.4 m courtyard
    this.addBox(ctx, group, 2.4, 0.75, 16.4, mats.p557SandBeige, hx - 1.1, podH + 0.55, 0, false);
    this.addPlane(ctx, group, spec.widthZ, 2.3, savaFasciaMat, hx + 0.08, podH - 1.12, 0, Math.PI / 2);
    this.addPlane(ctx, group, spec.widthZ, 3.05, savaShopfrontMat, hx + 0.07, 1.68, 0, Math.PI / 2);

    // South (+Z) 1-Story Retail Connector Wing bridging toward Panoor Tower: Chicking + LIFE + Yellow SAVA (green circle!)
    const southWingLen = 13.5;
    const southWingZ = spec.widthZ * 0.5 + southWingLen * 0.5;
    this.addBox(ctx, group, 11.0, podH, southWingLen, mats.darkSteel, hx - 5.5, podH * 0.5, southWingZ);
    this.addBox(ctx, group, 11.3, 0.35, southWingLen + 0.2, whiteCladdingMat, hx - 5.5, podH + 0.15, southWingZ, false);
    this.addPlane(ctx, group, southWingLen, podH - 0.1, southRetailWingMat, hx + 0.08, podH * 0.5, southWingZ, Math.PI / 2);

    // North (-Z) 1-Story Retail Connector Wing bridging toward Shadab/Ghazal Tower: Red Grill + Al Nahda Mart (green circle!)
    const northWingLen = 12.2;
    const northWingZ = -(spec.widthZ * 0.5 + northWingLen * 0.5);
    this.addBox(ctx, group, 11.0, podH, northWingLen, mats.darkSteel, hx - 5.5, podH * 0.5, northWingZ);
    this.addBox(ctx, group, 11.3, 0.35, northWingLen + 0.2, whiteCladdingMat, hx - 5.5, podH + 0.15, northWingZ, false);
    this.addPlane(ctx, group, northWingLen, podH - 0.1, northRetailWingMat, hx + 0.08, podH * 0.5, northWingZ, Math.PI / 2);

    // Continuous paved brick promenade spanning the full retail arcade + both connector wings
    const fullRetailZ = spec.widthZ + southWingLen + northWingLen;
    this.addBox(ctx, group, 2.4, 0.14, fullRetailZ, mats.brickSidewalk, hx + 1.2, 0.07, (southWingLen - northWingLen) * 0.5, false);
  }
}
