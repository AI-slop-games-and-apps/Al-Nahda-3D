import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Pure Node-safe placement & massing specification for Ahli House C — Twin Spire Blue-Glass Towers
 * (SAVA Supermarket · Chicking) directly south of Shadab Tower along Amman St Service Road (D97).
 *
 * Mirror-symmetric twin 12-story alabaster-white towers separated by a clean 2.4m vertical sky slot
 * above a continuous shared ground-floor SAVA / Chicking retail podium. Each twin features an inner
 * curved cobalt-blue glass cylinder bay crowned with a pointed faceted blue-glass conical spire & finial.
 */
export const AHLI_HOUSE_C_SPEC = {
  position: { x: 272.2, y: 0, z: 141.4 },
  rotationY: 0.085,
  depthX: 25.0,
  widthZ: 20.8,
  podiumH: 5.4,
  floors: 12,
  floorH: 3.18,
  towerTopY: 5.4 + 12 * 3.18, // 43.56m
  spireTipY: 50.2,
  gapWidthZ: 2.4,
  twinWidthZ: 9.2, // (20.8 - 2.4) / 2
} as const;

export function getAhliHouseCWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = AHLI_HOUSE_C_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 1.2) * c + (widthZ * 0.5) * s;
  const hz = (depthX * 0.5 + 1.2) * s + (widthZ * 0.5) * c;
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
 * Iconic mirror-symmetric pair of 12-story alabaster-white and cobalt-blue glass towers
 * on Amman St (D97), crowned by twin pointed conical glass spires with metallic ribs and finials
 * above a continuous tan/yellow/blue SAVA supermarket and red Chicking retail podium.
 */
export class AhliHouseCTwinTowersBuilding extends BaseBuilding {
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'ahli_house_c_sava',
    name: 'Ahli House C Twin Spire Towers (SAVA · Chicking)',
    godotSlug: 'ahli_house_c_sava',
    street: 'street2',
    category: 'building',
    summary:
      'Mirror-symmetric pair of 12-story alabaster-white and cobalt-blue glass towers on Amman St (D97) featuring curved blue-glass spire bays topped with pointed conical glass domes & needle finials, cobalt-blue balcony balustrades, and a shared SAVA Supermarket & Chicking podium.',
    position: { ...AHLI_HOUSE_C_SPEC.position },
    rotationY: AHLI_HOUSE_C_SPEC.rotationY,
    bounds: { x: 27.5, y: 50.5, z: 21.4 },
    focusCamera: { x: 325.0, y: 10.0, z: 141.0 },
    focusTarget: { x: 274.0, y: 22.0, z: 141.4 },
  };

  override getColliders(): BuildingCollider[] {
    return [getAhliHouseCWorldAABB()];
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = AHLI_HOUSE_C_SPEC;
    const hx = spec.depthX * 0.5; // 12.5
    const hz = spec.widthZ * 0.5; // 10.4
    const podH = spec.podiumH;
    const fH = spec.floorH;
    const topY = spec.towerTopY;
    const towerH = topY - podH;

    // 1. Building-owned procedural textures & night-lit glazing
    const whiteCladdingMat = ctx.signage.getOrCreate('ahli_house_white_clad_v1', {
      width: 256,
      height: 256,
      roughness: 0.62,
      metalness: 0.12,
      repeatX: 4,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e4eaef';
        c.fillRect(0, 0, cw, ch);
        // Subtle architectural aluminum-composite panel seams
        c.strokeStyle = 'rgba(120, 136, 152, 0.22)';
        c.lineWidth = 2;
        for (let y = 0; y < ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        for (let x = 0; x < cw; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
    });

    const cobaltGlassMat = ctx.signage.getOrCreate('ahli_house_cobalt_glass_v1', {
      width: 256,
      height: 512,
      roughness: 0.12,
      metalness: 0.48,
      emissiveColor: 0xdceeff,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.42,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#2a5f96');
        g.addColorStop(0.5, '#1d4573');
        g.addColorStop(1, '#143255');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        const rows = 12;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          c.fillStyle = '#d4dde6';
          c.fillRect(0, y0, cw, 6);
          c.fillStyle = 'rgba(155, 210, 255, 0.22)';
          c.fillRect(6, y0 + 8, cw - 12, rowH * 0.42);
        }
        c.fillStyle = '#bccad6';
        for (let x = 0; x <= cw; x += cw / 4) {
          c.fillRect(x - 2, 0, 4, ch);
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const rows = 12;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          if ((r * 5 + 2) % 3 === 0) continue;
          const y0 = r * rowH;
          c.fillStyle = r % 2 === 0 ? '#f6d899' : '#c6e2ff';
          c.fillRect(8, y0 + 9, cw - 16, rowH * 0.52);
        }
      },
    });

    const blueBalconyRailMat = ctx.signage.getOrCreate('ahli_house_blue_rail_v1', {
      width: 128,
      height: 64,
      roughness: 0.16,
      metalness: 0.44,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1f5389';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#e5edf4';
        c.fillRect(0, 0, cw, 7);
        c.fillRect(0, ch - 6, cw, 6);
        c.fillStyle = 'rgba(180, 224, 255, 0.24)';
        c.fillRect(0, 10, cw, ch * 0.35);
      },
    });

    const blueWinLitMat = ctx.signage.getOrCreate('ahli_house_win_lit_v1', {
      width: 128,
      height: 128,
      roughness: 0.14,
      metalness: 0.4,
      emissiveColor: 0xffe4ad,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#3c4a58';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e4b7a';
        c.fillRect(7, 7, cw - 14, ch - 14);
        c.fillStyle = '#d5dfe8';
        c.fillRect(cw * 0.5 - 2, 7, 4, ch - 14);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f2cc84';
        c.fillRect(10, 10, cw - 20, ch - 20);
      },
    });

    const blueWinDarkMat = ctx.signage.getOrCreate('ahli_house_win_dark_v1', {
      width: 128,
      height: 128,
      roughness: 0.14,
      metalness: 0.4,
      draw: (c, cw, ch) => {
        c.fillStyle = '#3c4a58';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#16385c';
        c.fillRect(7, 7, cw - 14, ch - 14);
        c.fillStyle = '#d5dfe8';
        c.fillRect(cw * 0.5 - 2, 7, 4, ch - 14);
      },
    });

    // Shared ground-floor retail fascia across BOTH twins:
    // Left (+Z South): Chicking (red) + SAVA (yellow) | Center: SAVA (warm sandstone/tan + blue logo) | Right (-Z North): Red Café
    const savaFasciaMat = ctx.signage.getOrCreate('ahli_house_sava_fascia_v1', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.08,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        // 1. Far Left (+Z South, 0..15%): vibrant red Chicking fascia
        c.fillStyle = '#c81f25';
        c.fillRect(0, 0, cw * 0.15, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Chicking', cw * 0.075, ch * 0.42);
        c.fillStyle = '#ffe566';
        c.font = '700 22px sans-serif';
        c.fillText('تشيكنج', cw * 0.075, ch * 0.74);

        // 2. Mid-Left (15..36%): iconic bright yellow SAVA fascia with navy blue text
        c.fillStyle = '#f5d226';
        c.fillRect(cw * 0.15, 0, cw * 0.21, ch);
        c.fillStyle = '#1c3e8c';
        c.font = '900 48px sans-serif';
        c.fillText('SAVA  سافا', cw * 0.255, ch * 0.52);

        // 3. Broad Center (36..80%): warm sandstone-tan SAVA Supermarket centerpiece with bold royal-blue logo & hand emblem
        c.fillStyle = '#a88a68';
        c.fillRect(cw * 0.36, 0, cw * 0.44, ch);
        c.fillStyle = '#1b4494';
        c.font = '900 66px sans-serif';
        c.fillText('SAVA', cw * 0.48, ch * 0.52);
        // Circular blue-and-yellow emblem
        c.beginPath();
        c.arc(cw * 0.585, ch * 0.52, 34, 0, Math.PI * 2);
        c.fillStyle = '#1b4494';
        c.fill();
        c.beginPath();
        c.arc(cw * 0.585, ch * 0.52, 24, 0, Math.PI * 2);
        c.fillStyle = '#f5d226';
        c.fill();
        c.fillStyle = '#1b4494';
        c.font = '900 58px sans-serif';
        c.fillText('سافا', cw * 0.695, ch * 0.52);

        // 4. Far Right (-Z North, 80..100%): red restaurant fascia connecting toward Ghazal
        c.fillStyle = '#b92622';
        c.fillRect(cw * 0.8, 0, cw * 0.2, ch);
        c.fillStyle = '#ffec99';
        c.font = '800 34px sans-serif';
        c.fillText('AL REEF CAFE', cw * 0.9, ch * 0.52);
      },
    });

    // Lower yellow & blue SAVA graphic shopfront strip under the fascia (highly visible in TESR9 & TESR8!)
    const savaShopfrontMat = ctx.signage.getOrCreate('ahli_house_sava_shopfront_v1', {
      width: 1024,
      height: 160,
      roughness: 0.28,
      metalness: 0.14,
      emissiveColor: 0xfff4d0,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.62,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1f2937';
        c.fillRect(0, 0, cw, ch);
        // Yellow/blue SAVA supermarket promotional panels across center-left
        c.fillStyle = '#f4d024';
        c.fillRect(cw * 0.16, 8, cw * 0.4, ch - 16);
        for (let i = 0; i < 6; i++) {
          const bx = cw * (0.175 + i * 0.064);
          c.fillStyle = '#1c4291';
          c.fillRect(bx, 22, cw * 0.048, ch - 44);
          c.fillStyle = '#f4d024';
          c.beginPath();
          c.arc(bx + cw * 0.024, ch * 0.5, 16, 0, Math.PI * 2);
          c.fill();
        }
        // Dark glass automatic supermarket entrance doors right of center
        c.fillStyle = '#203144';
        c.fillRect(cw * 0.58, 12, cw * 0.2, ch - 12);
        c.strokeStyle = '#9bb2c9';
        c.lineWidth = 4;
        c.strokeRect(cw * 0.62, 18, cw * 0.12, ch - 20);
        // Warm restaurant glazing at far left (Chicking) & far right (Al Reef)
        c.fillStyle = '#d9b578';
        c.fillRect(14, 18, cw * 0.13, ch - 26);
        c.fillRect(cw * 0.81, 18, cw * 0.17, ch - 26);
      },
    });

    // 2. Continuous shared ground-floor retail podium spanning both towers
    this.addBox(ctx, group, spec.depthX + 0.8, podH, spec.widthZ, mats.darkSteel, 0.35, podH * 0.5, 0);
    this.addBox(ctx, group, spec.depthX + 1.1, 0.42, spec.widthZ + 0.4, whiteCladdingMat, 0.45, podH + 0.1, 0);

    // 3. Mirror-symmetric North Twin (`sideSign = -1`) and South Twin (`sideSign = +1`)
    const twinCenterOffset = spec.gapWidthZ * 0.5 + spec.twinWidthZ * 0.5; // 1.2 + 4.6 = 5.8
    for (const sideSign of [-1, 1]) {
      const tz = sideSign * twinCenterOffset;
      const twinGroup = new THREE.Group();
      twinGroup.position.set(0, 0, tz);

      // Main 12-story alabaster-white slab mass
      this.addBox(ctx, twinGroup, spec.depthX, towerH, spec.twinWidthZ, whiteCladdingMat, 0, podH + towerH * 0.5, 0);

      // Signature curved half-cylindrical cobalt-blue glass spire bay on the INNER corner facing the central gap!
      // For North Twin (sideSign=-1), inner corner is +Z (+2.2); for South Twin (sideSign=+1), inner corner is -Z (-2.2)
      const innerSign = -sideSign;
      const bayZ = innerSign * (spec.twinWidthZ * 0.5 - 2.15);
      const bayX = hx - 0.15;
      const bayR = 2.05;

      // Full-height curved blue-glass drum bay
      const bayCylGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(bayR, bayR, towerH + 1.2, 20, 1, false, 0, Math.PI),
      );
      const bayCyl = new THREE.Mesh(bayCylGeo, cobaltGlassMat);
      bayCyl.position.set(bayX, podH + (towerH + 1.2) * 0.5, bayZ);
      bayCyl.castShadow = true;
      bayCyl.receiveShadow = true;
      twinGroup.add(bayCyl);

      // White horizontal curved floor ring bands around the blue-glass cylinder every floor
      const ringGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(bayR + 0.14, bayR + 0.14, 0.32, 20, 1, false, 0, Math.PI),
      );
      for (let fl = 0; fl <= spec.floors; fl++) {
        const ring = new THREE.Mesh(ringGeo, whiteCladdingMat);
        ring.position.set(bayX, podH + fl * fH + 0.16, bayZ);
        twinGroup.add(ring);
      }

      // Iconic Pointed Faceted Conical Glass Dome / Spire + metallic ribs + needle finial!
      const spireBaseY = topY + 1.15;
      const spireConeH = 4.1;
      this.addCone(ctx, twinGroup, bayR * 0.96, spireConeH, cobaltGlassMat, bayX, spireBaseY + spireConeH * 0.5, bayZ, 12, true);
      // Crisp white architectural collar & spire finial mast
      this.addCylinder(ctx, twinGroup, bayR + 0.18, bayR + 0.18, 0.45, whiteCladdingMat, bayX, spireBaseY, bayZ, 16);
      this.addCylinder(ctx, twinGroup, 0.08, 0.16, 2.2, whiteCladdingMat, bayX, spireBaseY + spireConeH + 0.95, bayZ, 8);
      // 4 crisp white curved rib struts rising up the conical spire
      for (let r = 0; r < 4; r++) {
        const a = (r / 4) * Math.PI - Math.PI * 0.35;
        const rib = this.addBox(ctx, twinGroup, 0.12, spireConeH * 1.06, 0.12, whiteCladdingMat, bayX + Math.cos(a) * bayR * 0.48, spireBaseY + spireConeH * 0.48, bayZ + Math.sin(a) * bayR * 0.48, false);
        rib.rotation.z = Math.cos(a) * 0.44;
        rib.rotation.x = -Math.sin(a) * 0.44;
      }

      // Recessed stacked balconies with signature cobalt-blue glass railings on the Amman St (+X) face (adjacent to cylinder bay)
      const balcZ = -innerSign * 0.65;
      for (let fl = 0; fl < spec.floors; fl++) {
        const ySlab = podH + fl * fH;
        const yMid = ySlab + fH * 0.55;
        // Balcony slab + cobalt-blue glass balustrade
        this.addBox(ctx, twinGroup, 0.95, 0.2, 3.6, whiteCladdingMat, hx + 0.42, ySlab + 0.12, balcZ, false);
        this.addBox(ctx, twinGroup, 0.14, 1.02, 3.5, blueBalconyRailMat, hx + 0.84, ySlab + 0.64, balcZ, false);
        // Dark-framed balcony glazing
        const isLit = (fl * 7 + (sideSign > 0 ? 2 : 0)) % 3 !== 0;
        this.addPlane(ctx, twinGroup, 3.1, 2.1, isLit ? blueWinLitMat : blueWinDarkMat, hx + 0.04, yMid, balcZ, Math.PI / 2);

        // Outer corner narrow vertical window column
        const outerWinZ = -innerSign * 3.55;
        this.addPlane(ctx, twinGroup, 1.45, 1.85, (fl + sideSign) % 2 === 0 ? blueWinLitMat : blueWinDarkMat, hx + 0.04, yMid, outerWinZ, Math.PI / 2);
      }

      // Signature recessed 2-story dark cobalt-blue penthouse crown glass band on top of each twin!
      this.addPlane(ctx, twinGroup, 4.4, 5.2, cobaltGlassMat, hx + 0.08, topY - 2.8, balcZ, Math.PI / 2);
      // Raised white penthouse parapet frame flanking the spire
      this.addBox(ctx, twinGroup, spec.depthX + 0.2, 1.85, spec.twinWidthZ + 0.1, whiteCladdingMat, 0, topY + 0.9, 0);
      this.addBox(ctx, twinGroup, 8.2, 2.6, 5.4, whiteCladdingMat, -3.5, topY + 2.4, 0);

      // Outer exposed side wall (`sideSign` side: North on North Twin, South on South Twin) with dense neat white-and-blue window grid
      const outerSideZ = sideSign * (spec.twinWidthZ * 0.5 + 0.04);
      const outerRotY = sideSign > 0 ? 0 : Math.PI;
      for (let fl = 0; fl < spec.floors; fl++) {
        const yMid = podH + fl * fH + fH * 0.55;
        for (const wx of [-9.2, -5.4, -1.6, 2.2, 6.0, 9.4]) {
          const isLit = (fl * 3 + Math.abs(Math.round(wx)) + (sideSign > 0 ? 1 : 0)) % 3 !== 0;
          this.addPlane(ctx, twinGroup, 1.9, 1.75, isLit ? blueWinLitMat : blueWinDarkMat, wx, yMid, outerSideZ, outerRotY);
        }
      }

      // Rear west (-X) windows
      for (let fl = 0; fl < spec.floors; fl++) {
        const yMid = podH + fl * fH + fH * 0.55;
        for (const wz of [-2.4, 2.4]) {
          const isLit = (fl * 5 + (wz > 0 ? 1 : 0)) % 3 !== 0;
          this.addPlane(ctx, twinGroup, 2.1, 1.75, isLit ? blueWinLitMat : blueWinDarkMat, -hx - 0.04, yMid, wz, -Math.PI / 2);
        }
      }

      group.add(twinGroup);
    }

    // 4. Continuous SAVA / Chicking retail signage & shopfront graphics on Amman St (+X) face
    this.addPlane(ctx, group, spec.widthZ, 2.05, savaFasciaMat, hx + 0.78, podH - 1.08, 0, Math.PI / 2);
    this.addPlane(ctx, group, spec.widthZ, 2.95, savaShopfrontMat, hx + 0.77, 1.62, 0, Math.PI / 2);

    // Paved interlocking brick storefront promenade connecting SAVA seamlessly to the Amman Service Road west sidewalk
    this.addBox(ctx, group, 6.4, 0.14, spec.widthZ + 1.2, mats.brickSidewalk, hx + 3.5, 0.07, 0, false);
  }
}
