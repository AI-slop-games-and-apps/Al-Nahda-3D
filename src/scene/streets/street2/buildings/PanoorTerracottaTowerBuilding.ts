import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Exact 10-vertex 1:1 OSM podium polygon for Panoor & Ahl Al Mandi Terracotta Wave Tower
 * (OSM Way 377464108, "Al Ahli House 1", 50.8 m × 30.28 m).
 */
export const PANOOR_OSM_PODIUM_POLYGON: ReadonlyArray<readonly [number, number]> = [
  [-22.91, -13.42],
  [20.76, -15.14],
  [25.4, -7.05],
  [25.27, 7.12],
  [20.87, 15.14],
  [-22.62, 12.67],
  [-23.57, 6.72],
  [-25.4, 6.73],
  [-25.4, -7.83],
  [-23.13, -8.03],
];

/**
 * Pure Node-safe 1:1 OSM placement & massing specification for Panoor & Ahl Al Mandi Terracotta Wave Tower,
 * located immediately south of Ahli House C Twin Spire Towers (SAVA) along Amman St Service Road (D97).
 */
export const PANOOR_TOWER_SPEC = {
  position: { x: 412.52, y: 0, z: 275.08 },
  rotationY: 6.7389,
  depthX: 50.8,
  widthZ: 30.28,
  podiumH: 5.6,
  floors: 12,
  floorH: 3.18,
  towerTopY: 5.6 + 12 * 3.18, // 43.76 m
  crownTopY: 47.6,
} as const;

export function getPanoorTowerWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = PANOOR_TOWER_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 0.8) * c + (widthZ * 0.5) * s;
  const hz = (depthX * 0.5 + 0.8) * s + (widthZ * 0.5) * c;
  return {
    id: 'panoor_terracotta_tower',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

/**
 * Panoor & Ahl Al Mandi Terracotta Wave Tower ("Al Ahli House 1") — Native 1:1 OSM Scale (Way 377464108).
 *
 * Photo-matched architecture (Capture14, Capture16, Capture17, & front-on Amman St elevation):
 * - Exact 10-vertex OSM ground podium (50.8 m × 30.28 m)
 * - Ground-floor retail strip on Amman St (+X):
 *   - Full 30.28 m main tower front: deep mahogany-and-gold "AHL ALMANDI RESTAURANT [crest] مطعم أهل المندي"
 *     fascia, full-width illuminated food-poster glass storefront, plus mezzanine "V.K.M KALARI" &
 *     "TOTAL Dental Care" signs directly above
 *   - 1-story South (+Z) retail connector wing (15.5 m, bridging toward Al Magrudy Residence / Nawaes):
 *     warm brushed champagne-gold "PANOOR RESTAURANT [R] بانور" fascia, dark restaurant glazing, &
 *     mezzanine green gym banner
 * - Twin sweeping S-curved salmon-terracotta balcony wings flanking a recessed beige central spine
 *   carrying "AL AHLI HOUSE 1 / أهلي هاوس 1"
 * - Iconic stepped cantilevered top-floor wing overhangs on floors 11–12 & roof cornice flaring
 *   outward beyond the North & South flanks (matching the exact inverted-stepped crown silhouette!)
 * - Matching rear (-X) wave balconies & warm sandstone "AHLI HOUSE C" rear podium (Capture14)
 */
export class PanoorTerracottaTowerBuilding extends BaseBuilding {
  readonly autoCollider = false;
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'panoor_terracotta_tower',
    name: 'Panoor & Ahl Al Mandi Terracotta Wave Tower',
    godotSlug: 'panoor_terracotta_tower',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 12-story Al Ahli House 1 terracotta wave tower on Amman St (D97) (Way 377464108, 50.8 m × 30.28 m) with twin S-curved salmon-terracotta balcony wings, recessed central spine, stepped cantilevered top-floor wing overhangs, full-width Ahl Al Mandi Restaurant front, and south 1-story Panoor Restaurant connector wing.',
    position: { ...PANOOR_TOWER_SPEC.position },
    rotationY: PANOOR_TOWER_SPEC.rotationY,
    bounds: { x: PANOOR_TOWER_SPEC.depthX, y: PANOOR_TOWER_SPEC.crownTopY, z: PANOOR_TOWER_SPEC.widthZ },
    focusCamera: { x: 468.0, y: 15.0, z: 288.0 },
    focusTarget: { x: 412.52, y: 22.0, z: 275.08 },
  };

  override getColliders(): BuildingCollider[] {
    return [getPanoorTowerWorldAABB()];
  }

  private makeOsmPolygonExtrusion(
    ctx: SceneBuildContext,
    pts: ReadonlyArray<readonly [number, number]>,
    height: number,
    yBottom: number,
    mat: THREE.Material,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    pts.forEach(([px, pz], idx) => {
      if (idx === 0) shape.moveTo(px, -pz);
      else shape.lineTo(px, -pz);
    });
    shape.closePath();
    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Builds one smooth curved salmon-terracotta wave balcony wing (for either North zSign = -1 or South zSign = +1),
   * optionally flaring outward in Z on the upper overhang floors (floors 11–12 & roof cornice!).
   */
  private makeCurvedBalconyWingGeometry(
    ctx: SceneBuildContext,
    zSign: -1 | 1,
    outerZExtend: number,
    height: number,
    frontBaseX: number,
    maxBulgeX: number,
  ): THREE.BufferGeometry {
    const zInner = zSign * 3.85;
    const zOuter = zSign * (14.4 + outerZExtend);
    const segs = 12;
    const shape = new THREE.Shape();

    // Inner back edge at frontBaseX
    shape.moveTo(frontBaseX - 0.6, -zInner);
    // Smooth convex wave curve from zInner -> zOuter peaking near the middle of the wing
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const z = zInner + (zOuter - zInner) * t;
      // Sine-bell bulge peaking around t = 0.45 and tapering cleanly toward the outer flared corner
      const bulge = Math.sin(t * Math.PI) * maxBulgeX + (t > 0.7 ? (t - 0.7) * 0.45 : 0);
      shape.lineTo(frontBaseX + bulge, -z);
    }
    // Outer return edge back to the side flank
    shape.lineTo(frontBaseX - 1.4, -zOuter);
    shape.lineTo(frontBaseX - 1.4, -zInner);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    return geo;
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = PANOOR_TOWER_SPEC;
    const podH = spec.podiumH;
    const fH = spec.floorH;
    const topY = spec.towerTopY;
    const towerH = topY - podH;

    // 1. Building-owned procedural finishes & photo-accurate retail signage
    const terracottaMat = ctx.signage.getOrCreate('panoor_terracotta_stucco_v3', {
      width: 256,
      height: 256,
      roughness: 0.74,
      metalness: 0.05,
      repeatX: 4,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#bc7158';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 32) {
          c.fillStyle = y % 64 === 0 ? 'rgba(90, 38, 24, 0.14)' : 'rgba(255, 224, 206, 0.09)';
          c.fillRect(0, y, cw, 3);
        }
      },
    });

    const ochreCoreMat = ctx.signage.getOrCreate('panoor_ochre_core_v3', {
      width: 128,
      height: 128,
      roughness: 0.82,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cbb796';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(72, 54, 40, 0.12)';
        c.fillRect(0, ch - 8, cw, 8);
      },
    });

    const darkBronzeMat = ctx.signage.getOrCreate('panoor_dark_bronze_v3', {
      width: 128,
      height: 128,
      roughness: 0.54,
      metalness: 0.18,
      draw: (c, cw, ch) => {
        c.fillStyle = '#47362e';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(255, 232, 210, 0.06)';
        c.fillRect(0, 0, cw, 12);
      },
    });

    const stripedSideWallMat = ctx.signage.getOrCreate('panoor_striped_side_v3', {
      width: 512,
      height: 512,
      roughness: 0.72,
      metalness: 0.06,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cbb796';
        c.fillRect(0, 0, cw, ch);
        const rows = 12;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y = r * rowH;
          c.fillStyle = '#4b382f';
          c.fillRect(0, y, cw, rowH * 0.28);
          for (let col = 0; col < 10; col++) {
            const wx = 14 + col * ((cw - 28) / 10);
            c.fillStyle = (r + col) % 3 === 0 ? '#27383f' : '#1b272c';
            c.fillRect(wx, y + rowH * 0.34, 30, rowH * 0.52);
          }
        }
      },
    });

    const frontWinLitMat = ctx.signage.getOrCreate('panoor_win_lit_v3', {
      width: 128,
      height: 128,
      roughness: 0.16,
      metalness: 0.36,
      emissiveColor: 0xffe0a3,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#362c27';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#253940';
        c.fillRect(8, 8, cw - 16, ch - 16);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ebb96b';
        c.fillRect(10, 10, cw - 20, ch - 20);
      },
    });

    const frontWinDarkMat = ctx.signage.getOrCreate('panoor_win_dark_v3', {
      width: 128,
      height: 128,
      roughness: 0.16,
      metalness: 0.36,
      draw: (c, cw, ch) => {
        c.fillStyle = '#362c27';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1f2e34';
        c.fillRect(8, 8, cw - 16, ch - 16);
      },
    });

    // Full-width AHL AL MANDI RESTAURANT main tower retail fascia + food-poster storefront + mezzanine signs!
    const ahlAlMandiMainFrontMat = ctx.signage.getOrCreate('panoor_ahl_al_mandi_full_front_v1', {
      width: 1536,
      height: 448,
      roughness: 0.32,
      metalness: 0.1,
      emissiveColor: 0xffe8c2,
      dayEmissiveIntensity: 0.07,
      nightEmissiveIntensity: 0.84,
      draw: (c, cw, ch) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Background dark bronze mezzanine & storefront
        c.fillStyle = '#241b17';
        c.fillRect(0, 0, cw, ch);

        // Top mezzanine strip (y = 0..76): V.K.M KALARI (left) + TOTAL Dental Care (center-right)
        c.fillStyle = '#1a202c';
        c.fillRect(cw * 0.04, 14, cw * 0.24, 52);
        c.fillStyle = '#facc15';
        c.font = '800 26px sans-serif';
        c.fillText('V.K.M KALARI', cw * 0.16, 40);

        c.fillStyle = '#3b1d5a';
        c.fillRect(cw * 0.38, 14, cw * 0.3, 52);
        c.fillStyle = '#ffffff';
        c.font = '800 24px sans-serif';
        c.fillText('TOTAL Dental Care', cw * 0.53, 40);

        // Main full-width AHL AL MANDI RESTAURANT mahogany-and-gold fascia (y = 82..226)
        c.fillStyle = '#5c2318';
        c.fillRect(0, 82, cw, 144);
        c.fillStyle = '#e0a94c';
        c.fillRect(0, 82, cw, 10);
        c.fillRect(0, 218, cw, 8);

        // Left half: English AHL ALMANDI RESTAURANT
        c.fillStyle = '#fde6ad';
        c.font = '900 54px Georgia, serif';
        c.fillText('AHL ALMANDI RESTAURANT', cw * 0.24, 142);
        c.fillStyle = '#f2c772';
        c.font = '700 20px sans-serif';
        c.fillText('MANDI · MADHBI · MADFOON · MUTTON · ZURBIAN · FRESH JUICES', cw * 0.24, 192);

        // Center golden emblem crest
        c.fillStyle = '#f5e6c8';
        c.beginPath();
        c.arc(cw * 0.5, 152, 42, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#d49a3a';
        c.lineWidth = 6;
        c.stroke();
        c.fillStyle = '#7c2d12';
        c.font = '900 32px serif';
        c.fillText('م', cw * 0.5, 154);

        // Right half: Arabic مطعم أهل المندي
        c.fillStyle = '#fde6ad';
        c.font = '900 66px sans-serif';
        c.fillText('مطعم أهل المندي', cw * 0.76, 142);
        c.fillStyle = '#f2c772';
        c.font = '700 22px sans-serif';
        c.fillText('مندي · مظبي · مدفون · لحم أهل المندي · زربيان · كنافة · عصائر طازجة', cw * 0.76, 192);

        // Lower full-width illuminated food-poster glass storefront & entrance doors (y = 236..440)
        for (let i = 0; i < 8; i++) {
          const px = 14 + i * ((cw - 28) / 8);
          const pw = (cw - 28) / 8 - 10;
          if (i === 3 || i === 4) {
            // Central warm lit glass restaurant entrance doors
            c.fillStyle = '#d9b578';
            c.fillRect(px, 240, pw, ch - 246);
            c.strokeStyle = '#3b2416';
            c.lineWidth = 4;
            c.strokeRect(px + 6, 246, pw - 12, ch - 258);
          } else {
            // Food photo display windows with stylized mandi platter circles
            c.fillStyle = '#e7dcc5';
            c.fillRect(px, 244, pw, ch - 254);
            c.fillStyle = '#b45309';
            c.beginPath();
            c.arc(px + pw * 0.5, 315, 34, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#15803d';
            c.beginPath();
            c.arc(px + pw * 0.5, 392, 24, 0, Math.PI * 2);
            c.fill();
          }
        }
      },
    });

    // South 1-Story Retail Connector Wing (bridging Panoor Tower -> Al Magrudy Residence): PANOOR RESTAURANT [R] بانور!
    const panoorSouthWingMat = ctx.signage.getOrCreate('panoor_south_restaurant_wing_v1', {
      width: 1024,
      height: 384,
      roughness: 0.34,
      metalness: 0.14,
      emissiveColor: 0xffe8c2,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.8,
      draw: (c, cw, ch) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#1d1c1a';
        c.fillRect(0, 0, cw, ch);

        // Small green gym mezzanine banner on far-south (+Z) roof corner (visible in photo!)
        c.fillStyle = '#2d4a22';
        c.fillRect(cw * 0.05, 6, cw * 0.38, 46);
        c.fillStyle = '#bef264';
        c.font = '800 24px sans-serif';
        c.fillText('GYM & FITNESS CLUB', cw * 0.24, 30);

        // Iconic brushed champagne-gold PANOOR RESTAURANT [R] بانور fascia (y = 60..205)
        const g = c.createLinearGradient(0, 60, 0, 205);
        g.addColorStop(0, '#c8b698');
        g.addColorStop(0.5, '#b6a180');
        g.addColorStop(1, '#9c8766');
        c.fillStyle = g;
        c.fillRect(0, 60, cw, 145);
        c.fillStyle = '#473626';
        c.fillRect(0, 60, cw, 8);
        c.fillRect(0, 198, cw, 8);

        c.fillStyle = '#4e3c2c';
        c.font = '900 58px Georgia, serif';
        c.fillText('PANOOR', cw * 0.24, 118);
        c.font = '700 26px sans-serif';
        c.fillText('RESTAURANT', cw * 0.24, 166);

        // Stylized [R] Panoor monogram crest in center
        c.strokeStyle = '#5c4632';
        c.lineWidth = 6;
        c.strokeRect(cw * 0.45, 92, 76, 76);
        c.font = '900 46px Georgia, serif';
        c.fillText('R', cw * 0.487, 132);

        c.font = '900 72px sans-serif';
        c.fillText('بـانــور', cw * 0.74, 134);

        // Lower dark tinted restaurant glazing & warm lit doorway
        c.fillStyle = '#232830';
        c.fillRect(16, 218, cw * 0.62, ch - 228);
        c.fillStyle = '#c49f68';
        c.fillRect(cw * 0.66, 218, cw * 0.32, ch - 228);
      },
    });

    const rearPodiumFasciaMat = ctx.signage.getOrCreate('panoor_rear_ahli_house_c_fascia_v2', {
      width: 1024,
      height: 192,
      roughness: 0.45,
      metalness: 0.08,
      emissiveColor: 0xffe8c2,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d4b494';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#5c3c28';
        c.fillRect(0, 0, cw, 14);
        c.fillStyle = '#efe2cf';
        c.fillRect(cw * 0.34, 24, cw * 0.32, ch - 48);
        c.fillStyle = '#3b2618';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 38px sans-serif';
        c.fillText('AHLI HOUSE C', cw * 0.5, ch * 0.42);
        c.font = '800 30px sans-serif';
        c.fillText('أهلي هاوس', cw * 0.5, ch * 0.72);
        c.fillStyle = '#2d4a7c';
        c.fillRect(cw * 0.06, 36, cw * 0.22, ch - 72);
        c.fillStyle = '#ffffff';
        c.font = '800 26px sans-serif';
        c.fillText('KARATE CLUB', cw * 0.17, ch * 0.52);
        c.fillStyle = '#7c2d34';
        c.fillRect(cw * 0.72, 36, cw * 0.22, ch - 72);
        c.fillStyle = '#fde6ad';
        c.font = '800 26px sans-serif';
        c.fillText('SALOON', cw * 0.83, ch * 0.52);
      },
    });

    // 2. Exact 10-Vertex OSM Ground Podium (Way 377464108) + Recessed Tower Core
    group.add(this.makeOsmPolygonExtrusion(ctx, PANOOR_OSM_PODIUM_POLYGON, podH, 0, darkBronzeMat));
    group.add(this.makeOsmPolygonExtrusion(ctx, PANOOR_OSM_PODIUM_POLYGON, 0.48, podH, terracottaMat));

    // Main 12-story tower body cleanly inset so the twin curved wings & stepped top overhangs read dramatically!
    this.addBox(ctx, group, 46.2, towerH, 27.6, ochreCoreMat, -0.4, podH + towerH * 0.5, 0);

    // 3. Twin Sweeping S-Curved Salmon-Terracotta Balcony Wings & Stepped Cantilevered Top Overhangs!
    //    Look at the photo: floors 0..9 stay flush with the flanks; floors 10, 11, & roof cornice
    //    step dramatically outward (+1.35 m -> +2.75 m) forming the iconic cantilevered wing-tip overhangs!
    const frontBaseX = 22.7;
    for (let fl = 0; fl < spec.floors; fl++) {
      const ySlab = podH + fl * fH;
      const yMid = ySlab + fH * 0.55;
      const outerExtend = fl === spec.floors - 2 ? 1.4 : fl === spec.floors - 1 ? 2.8 : 0.0;
      const bulgeX = fl >= spec.floors - 2 ? 3.2 : 2.65;

      // Dark-bronze recessed horizontal spandrel across the central spine & flanking walls
      this.addBox(ctx, group, 0.35, 0.62, 27.8, darkBronzeMat, frontBaseX + 0.05, ySlab + 0.3, 0, false);

      // North (-Z) and South (+Z) sweeping curved salmon-terracotta balcony wings (separated by recessed center spine!)
      for (const zSign of [-1, 1] as const) {
        const wingSlabGeo = this.makeCurvedBalconyWingGeometry(ctx, zSign, outerExtend, 1.18, frontBaseX, bulgeX);
        const wingSlab = new THREE.Mesh(wingSlabGeo, terracottaMat);
        wingSlab.position.y = ySlab + 0.14;
        wingSlab.castShadow = true;
        wingSlab.receiveShadow = true;
        group.add(wingSlab);

        // Dark-bronze top rail rim following the curved balcony parapet
        const railGeo = this.makeCurvedBalconyWingGeometry(ctx, zSign, outerExtend, 0.14, frontBaseX, bulgeX + 0.06);
        const rail = new THREE.Mesh(railGeo, darkBronzeMat);
        rail.position.y = ySlab + 1.32;
        group.add(rail);

        // Recessed glazed balcony doors behind each curved wing
        this.addPlane(ctx, group, 5.2, 2.0, (fl + zSign) % 2 === 0 ? frontWinLitMat : frontWinDarkMat, frontBaseX + 0.08, yMid, zSign * 8.6, Math.PI / 2);
      }

      // Recessed Beige Central Spine (z = -3.8..+3.8): flat dark windows & slim divider piers
      this.addBox(ctx, group, 0.55, 0.22, 7.6, ochreCoreMat, frontBaseX + 0.25, ySlab + 0.12, 0, false);
      this.addBox(ctx, group, 0.12, 0.95, 7.4, darkBronzeMat, frontBaseX + 0.48, ySlab + 0.62, 0, false);
      for (const wz of [-2.1, 2.1]) {
        this.addPlane(ctx, group, 2.4, 1.85, (fl + Math.round(wz)) % 2 === 0 ? frontWinLitMat : frontWinDarkMat, frontBaseX + 0.08, yMid, wz, Math.PI / 2);
      }

      // Rear West (-X) continuous bowed salmon-terracotta wave balconies across the stepped rear bay (Capture14!)
      this.addBox(ctx, group, 1.75, 0.28, 14.4, terracottaMat, -24.3, ySlab + 0.14, -0.5, false);
      this.addBox(ctx, group, 0.36, 1.12, 14.2, terracottaMat, -25.05, ySlab + 0.68, -0.5, false);
      this.addBox(ctx, group, 0.42, 1.12, 8.2, terracottaMat, -25.32, ySlab + 0.68, -0.5, false);
      this.addBox(ctx, group, 0.14, 0.12, 14.2, darkBronzeMat, -25.12, ySlab + 1.28, -0.5, false);
      for (const wz of [-4.8, -0.5, 3.8]) {
        this.addPlane(ctx, group, 2.8, 1.95, (fl + Math.round(wz)) % 2 === 0 ? frontWinLitMat : frontWinDarkMat, -23.68, yMid, wz, -Math.PI / 2);
      }
    }

    // Vertical dark-bronze framing fins bordering the recessed central spine (visible in photo!)
    for (const finZ of [-3.85, 3.85]) {
      this.addBox(ctx, group, 0.65, towerH, 0.42, darkBronzeMat, frontBaseX + 0.25, podH + towerH * 0.5, finZ);
    }

    // 4. Sculpted Flared Cantilevered Rooftop Wing Overhangs & Stepped Central Penthouse Crown!
    for (const zSign of [-1, 1] as const) {
      const crownWingGeo = this.makeCurvedBalconyWingGeometry(ctx, zSign, 3.35, 1.45, frontBaseX, 3.45);
      const crownWing = new THREE.Mesh(crownWingGeo, terracottaMat);
      crownWing.position.y = topY;
      crownWing.castShadow = true;
      group.add(crownWing);
    }
    // Central recessed crown parapet & stepped terracotta rooftop penthouse
    this.addBox(ctx, group, 46.8, 1.35, 28.0, terracottaMat, -0.2, topY + 0.68, 0);
    this.addBox(ctx, group, 22.0, 3.2, 14.5, terracottaMat, 2.5, topY + 2.6, 0);
    this.addBox(ctx, group, 23.2, 0.55, 15.6, darkBronzeMat, 2.5, spec.crownTopY - 0.25, 0, false);

    // 5. Long North (-Z) & South (+Z) Bold Horizontal Dark-Bronze & Sandstone Striped Side Walls
    this.addPlane(ctx, group, 44.0, towerH - 0.3, stripedSideWallMat, -0.4, podH + towerH * 0.5, 13.85, 0);
    this.addPlane(ctx, group, 44.0, towerH - 0.3, stripedSideWallMat, -0.4, podH + towerH * 0.5, -13.85, Math.PI);

    // 6. Full-Width Main Tower AHL AL MANDI RESTAURANT Front (+X) + South 1-Story PANOOR RESTAURANT Connector Wing!
    const retailFrontX = 25.44;
    // Main 29.8 m tower retail front: full-width AHL AL MANDI RESTAURANT + V.K.M KALARI + TOTAL Dental Care
    this.addBox(ctx, group, 3.2, podH + 0.6, 29.8, darkBronzeMat, 23.85, (podH + 0.6) * 0.5, 0);
    this.addPlane(ctx, group, 29.6, podH + 0.45, ahlAlMandiMainFrontMat, retailFrontX + 0.04, (podH + 0.45) * 0.5, 0, Math.PI / 2);

    // South (+Z) 1-Story Retail Connector Wing (15.5 m long, bridging toward Al Magrudy Residence): PANOOR RESTAURANT [R] بانور!
    const panoorWingLen = 15.5;
    const panoorWingZ = 14.9 + panoorWingLen * 0.5;
    this.addBox(ctx, group, 11.5, podH, panoorWingLen, darkBronzeMat, retailFrontX - 5.75, podH * 0.5, panoorWingZ);
    this.addBox(ctx, group, 11.8, 0.32, panoorWingLen + 0.2, ochreCoreMat, retailFrontX - 5.75, podH + 0.14, panoorWingZ, false);
    this.addPlane(ctx, group, panoorWingLen, podH - 0.05, panoorSouthWingMat, retailFrontX + 0.04, podH * 0.5, panoorWingZ, Math.PI / 2);

    // Rear (-X) AHLI HOUSE C Podium Signage & Recessed Entrance Arch (Capture14!)
    this.addPlane(ctx, group, 14.6, 2.1, rearPodiumFasciaMat, -25.46, podH - 1.1, -0.5, -Math.PI / 2);
    this.addBox(ctx, group, 0.35, 3.2, 3.8, mats.trioDarkGranite, -25.44, 1.6, -0.5, false);

    // Continuous paved brick promenade spanning Ahl Al Mandi + Panoor Restaurant south wing
    this.addBox(ctx, group, 2.4, 0.14, 29.8 + panoorWingLen, mats.brickSidewalk, retailFrontX + 1.2, 0.07, panoorWingLen * 0.5, false);
  }
}
