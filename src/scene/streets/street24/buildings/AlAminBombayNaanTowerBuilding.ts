import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-490.0, -22.5);
const FOCUS_CAM = street24LocalToWorld(-512.0, -72.0);
const FOCUS_TGT = street24LocalToWorld(-490.0, -22.5);

/**
 * Exact 1:1 GPS OpenStreetMap 6-vertex irregular corner podium footprint (way 230136825, 46.1 m × 63.26 m)
 * carrying the sleek black AL AMIN OPTICALS / BOMBAY NAAN / 7A St retail wrap and East residential entry!
 * Winding has signed area2 > 0 in XZ so outward edge normal is (+dz/len, -dx/len).
 */
export const AL_AMIN_PODIUM_POLY: ReadonlyArray<readonly [number, number]> = [
  [23.05, 31.63],   // V0: SE corner
  [-22.84, 28.67],  // V1: SW corner (7A St south end)
  [-22.94, -12.34], // V2: West bend (7A St -> NW chamfer)
  [-4.5, -31.57],   // V3: NW corner (Amman St / 7A St)
  [16.69, -31.2],   // V4: NE Amman St corner (AL AMIN OPTICALS)
  [23.01, -24.55],  // V5: East bevel corner (facing Union Coop / Starbucks)
];

/**
 * Al Amin Opticals / Bombay Naan / Al Nahda Residence 2 Corner Tower at Amman St (D97) × 7A St.
 * Built natively at true 1:1 scale (uniformScale = 1):
 * - Ground Podium (0..5.2 m) extrudes the exact 6-vertex 46.1 m × 63.26 m OpenStreetMap polygon with
 *   edge-aligned photo-accurate textures on every face:
 *   - North (Amman St) & NE Bevel: sleek black `AL AMIN OPTICALS · [red glasses] · الامين نظارات` retail wrap
 *   - NW Chamfer & West 7A St (41 m): `BOMBAY NAAN بومباي نان`, magenta `GLAMOUR STYLE LADIES SALON`,
 *     `KAMAL AL NAHDA SALOON`, crimson `RED LINE LAUNDRY`, `SALOON`, and `Streaks MEN'S SALON`
 *   - East Side Street (56 m, Photo 5): warm cream plaster wall with signature slate-blue bottom plinth strip,
 *     mottled granite `Al Nahda Residence 2` entrance portal, dark louvered `SS 6467` utility doors & upper square vents
 * - Upper Residential Tower (5.2..46.8 m, 12 stories) is a PERFECT RECTANGLE (22.0 m × 41.0 m) rising cleanly
 *   above the wider podium:
 *   - North/South narrow ends (Photo 3): proud central dark-glass upper atrium ribbon, flanking paired narrow slit
 *     windows, and sculpted 4-rib white rooftop crest with central finial mast
 *   - West/East long sides (Photo 4): 5 columns of projecting white slab balconies with dark railings flanking
 *     twin tall dark-glass stairwell curtain-wall strips + twin white roof finials
 */
export class AlAminBombayNaanTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_amin_bombay_naan_tower',
    name: 'Al Amin Opticals & Bombay Naan Corner Tower',
    godotSlug: 'al_amin_bombay_naan_tower',
    street: 'street24',
    category: 'building',
    summary:
      '13-story crisp ivory-white rectangular residential tower rising above its exact 6-vertex 46.1 m × 63.26 m OSM retail podium at Amman St & 7A St, featuring Al Amin Opticals, Bombay Naan, Glamour Style Salon, Red Line Laundry, East Al Nahda Residence 2 granite portal, and 5-bay projecting white balcony stacks.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.1118,
    bounds: { x: 46.1, y: 49.5, z: 63.26 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 20.0, z: FOCUS_TGT.z },
  };

  private makeExtrudedPodium(
    ctx: SceneBuildContext,
    poly: ReadonlyArray<readonly [number, number]>,
    height: number,
    yBottom: number,
    mat: THREE.Material,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    poly.forEach(([px, pz], idx) => {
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
   * Edge-aligned group for `AL_AMIN_PODIUM_POLY` (area2 > 0 in XZ):
   * - Local `+Z` points OUTWARD along `(+dz/len, -dx/len)`
   * - Local `-X` is LEFT (`pB`) and `+X` is RIGHT (`pA`) when standing outside facing the wall.
   */
  private createEdgeGroup(
    pA: readonly [number, number],
    pB: readonly [number, number],
  ): { edgeGroup: THREE.Group; len: number } {
    const dx = pB[0] - pA[0];
    const dz = pB[1] - pA[1];
    const len = Math.hypot(dx, dz);
    const nx = dz / len;
    const nz = -dx / len;
    const yaw = Math.atan2(nx, nz);

    const edgeGroup = new THREE.Group();
    edgeGroup.position.set((pA[0] + pB[0]) * 0.5, 0, (pA[1] + pB[1]) * 0.5);
    edgeGroup.rotation.y = yaw;
    return { edgeGroup, len };
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const podiumH = 5.2;
    const V = AL_AMIN_PODIUM_POLY;

    // ==================== 1. EXACT 6-VERTEX OSM PODIUM BASE (46.1 m × 63.26 m) ====================
    // Warm cream plastered podium body + crisp slightly proud white upper coping slab
    group.add(this.makeExtrudedPodium(ctx, V, podiumH, 0, m.alGurgCreamStucco));
    group.add(this.makeExtrudedPodium(ctx, V, 0.42, podiumH, m.alNoorWhiteCladding));
    group.add(this.makeExtrudedPodium(ctx, V, 0.16, podiumH + 0.36, m.rooftopConcrete));

    // Shared AL AMIN OPTICALS black & red-glasses signage texture (North, NE bevel & NW wrap — Photo 3!)
    const alAminFrontSign = ctx.signage.getOrCreate('al_amin_opticals_front_v2', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0f131a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#9ca3af';
        c.fillRect(0, 8, cw, 6);
        c.fillRect(0, ch - 14, cw, 6);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#f8fafc';
        c.font = '800 62px sans-serif';
        c.fillText('AL AMIN', 205, ch * 0.52);
        c.font = '600 36px sans-serif';
        c.fillText('OPTICALS', 425, ch * 0.54);

        // Signature red twin-lens spectacles emblem
        c.strokeStyle = '#ef4444';
        c.lineWidth = 9;
        c.beginPath();
        c.arc(565, ch * 0.52, 24, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(628, ch * 0.52, 24, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(589, ch * 0.5);
        c.lineTo(604, ch * 0.5);
        c.stroke();

        c.fillStyle = '#f8fafc';
        c.font = '800 58px serif';
        c.fillText('الامين نظارات', 842, ch * 0.52);
      },
    });

    // West 7A St full 41 m multi-shop retail strip texture (Photo 4 left-to-right: North V2 -> South V1!)
    const west7aRetailSign = ctx.signage.getOrCreate('al_amin_west_7a_retail_v2', {
      width: 2048,
      height: 256,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        // On V1 -> V2, local -X (Canvas left) is V2 (North/Bombay Naan) and +X (Canvas right) is V1 (South/Streaks)!
        c.fillStyle = '#14171d';
        c.fillRect(0, 0, cw, ch);
        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // 1. BOMBAY NAAN بومباي نان (0..380)
        c.fillStyle = '#111827';
        c.fillRect(0, 0, 380, ch);
        c.fillStyle = '#f8fafc';
        c.font = '900 42px sans-serif';
        c.fillText('BOMBAY NAAN', 190, 96);
        c.fillStyle = '#facc15';
        c.font = '800 38px serif';
        c.fillText('بومباي نان', 190, 166);

        // 2. GLAMOUR STYLE LADIES SALON صالون جلامور ستايل النسائي (388..810, vivid magenta-purple — Photo 4!)
        const glamGrad = c.createLinearGradient(388, 0, 810, 0);
        glamGrad.addColorStop(0, '#86198f');
        glamGrad.addColorStop(0.5, '#a21caf');
        glamGrad.addColorStop(1, '#701a75');
        c.fillStyle = glamGrad;
        c.fillRect(388, 0, 422, ch);
        c.fillStyle = '#ffffff';
        c.font = '800 34px serif';
        c.fillText('صالون جلامور ستايل النسائي', 599, 86);
        c.fillStyle = '#fbcfe8';
        c.font = '900 30px sans-serif';
        c.fillText('GLAMOUR STYLE LADIES SALON', 599, 164);

        // 3. KAMAL AL NAHDA SALOON صالون (818..1190, sleek charcoal-slate — Photo 4!)
        c.fillStyle = '#27272a';
        c.fillRect(818, 0, 372, ch);
        c.fillStyle = '#e5e7eb';
        c.font = '700 46px serif';
        c.fillText('SALOON   صالون', 1004, 128);

        // 4. RED LINE LAUNDRY مغسلة الخط الأحمر (1198..1560, bright crimson red — Photo 4!)
        c.fillStyle = '#b91c1c';
        c.fillRect(1198, 0, 362, ch);
        c.fillStyle = '#fef08a';
        c.font = '800 36px serif';
        c.fillText('مغسلة الخط الأحمر', 1379, 88);
        c.fillStyle = '#ffffff';
        c.font = '900 32px sans-serif';
        c.fillText('RED LINE LAUNDRY', 1379, 164);

        // 5. SALOON صالون (1568..1800) + Streaks MEN'S SALON (1808..2048)
        c.fillStyle = '#334155';
        c.fillRect(1568, 0, 232, ch);
        c.fillStyle = '#f8fafc';
        c.font = '700 36px sans-serif';
        c.fillText('SALOON', 1684, 128);

        c.fillStyle = '#292524';
        c.fillRect(1808, 0, cw - 1808, ch);
        c.fillStyle = '#e7e5e4';
        c.font = 'italic 700 42px serif';
        c.fillText('Streaks', 1928, 102);
        c.font = '600 22px sans-serif';
        c.fillText("MEN'S SALON", 1928, 164);
      },
    });

    // Edge V3 -> V4: North Amman St main facade (21.2 m) — AL AMIN OPTICALS black wrap
    {
      const { edgeGroup, len } = this.createEdgeGroup(V[3], V[4]);
      this.addBox(ctx, edgeGroup, len, 4.15, 0.24, m.palmBlackSteel, 0, 2.08, 0.06, false);
      this.addPlane(ctx, edgeGroup, len - 0.3, 1.5, alAminFrontSign, 0, 3.45, 0.2, 0);
      for (const gx of [-6.8, 0, 6.8]) {
        this.addBox(ctx, edgeGroup, 5.8, 2.45, 0.16, m.palmInteriorGlow, gx, 1.32, 0.15, false);
      }
      group.add(edgeGroup);
    }

    // Edge V4 -> V5: NE Bevel corner facing Union Coop / Starbucks (9.2 m) — AL AMIN OPTICALS wrap
    {
      const { edgeGroup, len } = this.createEdgeGroup(V[4], V[5]);
      this.addBox(ctx, edgeGroup, len, 4.15, 0.24, m.palmBlackSteel, 0, 2.08, 0.06, false);
      this.addPlane(ctx, edgeGroup, len - 0.3, 1.5, alAminFrontSign, 0, 3.45, 0.2, 0);
      this.addBox(ctx, edgeGroup, len - 1.2, 2.45, 0.16, m.palmInteriorGlow, 0, 1.32, 0.15, false);
      group.add(edgeGroup);
    }

    // Edge V2 -> V3: NW Chamfer corner (26.6 m) — AL AMIN OPTICALS transitioning into BOMBAY NAAN
    {
      const { edgeGroup, len } = this.createEdgeGroup(V[2], V[3]);
      this.addBox(ctx, edgeGroup, len, 4.15, 0.24, m.palmBlackSteel, 0, 2.08, 0.06, false);
      this.addPlane(ctx, edgeGroup, 13.0, 1.5, alAminFrontSign, -5.8, 3.45, 0.2, 0);
      this.addPlane(ctx, edgeGroup, 11.4, 1.5, west7aRetailSign, 6.8, 3.45, 0.2, 0);
      for (const gx of [-8.4, 0, 8.4]) {
        this.addBox(ctx, edgeGroup, 7.2, 2.45, 0.16, m.trioBlueGlass, gx, 1.32, 0.15, false);
      }
      group.add(edgeGroup);
    }

    // Edge V1 -> V2: West 7A St full 41.0 m retail strip (Photo 4!)
    {
      const { edgeGroup, len } = this.createEdgeGroup(V[1], V[2]);
      this.addBox(ctx, edgeGroup, len, 4.15, 0.22, m.palmBlackSteel, 0, 2.08, 0.05, false);
      this.addPlane(ctx, edgeGroup, len - 0.4, 1.55, west7aRetailSign, 0, 3.48, 0.18, 0);
      // Shopfront glass & pink/magenta salon display glazing below fascias
      for (let i = 0; i < 6; i++) {
        const gx = -len * 0.5 + 3.4 + i * 6.8;
        const winMat = i === 1 ? m.peachSalmonStucco : m.trioBlueGlass;
        this.addBox(ctx, edgeGroup, 5.8, 2.55, 0.16, winMat, gx, 1.32, 0.14, false);
      }
      group.add(edgeGroup);
    }

    // Edge V5 -> V0: East Side Street 56.2 m Podium Wall (Photo 5!)
    // Warm cream plaster wall + signature slate-blue bottom plinth strip + granite residential entrance portal
    // + dark-brown louvered metal utility doors (SS 6467) + row of small square dark upper parapet vents!
    {
      const { edgeGroup, len } = this.createEdgeGroup(V[5], V[0]);
      // Signature slate-blue painted bottom plinth strip along full length (Photo 5!)
      this.addBox(ctx, edgeGroup, len - 0.4, 0.92, 0.14, m.alNoorCobaltGlass, 0, 0.46, 0.06, false);
      // Crisp projecting light-cream upper parapet band with evenly spaced small dark square vents (Photo 5!)
      this.addBox(ctx, edgeGroup, len, 1.05, 0.22, m.alNoorWhiteCladding, 0, 4.65, 0.08, false);
      for (let vx = -len * 0.5 + 3.0; vx <= len * 0.5 - 3.0; vx += 4.2) {
        this.addBox(ctx, edgeGroup, 0.48, 0.48, 0.26, m.trioDarkGranite, vx, 4.65, 0.12, false);
      }
      // Mottled grey-brown granite main residential entrance portal (Al Nahda Residence 2 — Photo 5 center!)
      const entryX = 2.0;
      this.addBox(ctx, edgeGroup, 6.2, 5.15, 0.52, m.trioDarkGranite, entryX, 2.58, 0.22);
      this.addBox(ctx, edgeGroup, 4.0, 3.65, 0.34, m.alNoorCobaltGlass, entryX, 1.85, 0.36, false);
      // Dark-brown louvered metal electrical/substation doors (SS 6467 — Photo 5 right & left!)
      for (const lx of [-18.5, -10.0, 12.5, 20.5]) {
        this.addBox(ctx, edgeGroup, 5.2, 3.2, 0.22, m.louverDoor, lx, 1.75, 0.1, false);
      }
      group.add(edgeGroup);
    }

    // Edge V0 -> V1: South Rear Podium Wall (46.0 m)
    {
      const { edgeGroup, len } = this.createEdgeGroup(V[0], V[1]);
      this.addBox(ctx, edgeGroup, len - 0.4, 0.92, 0.14, m.alNoorCobaltGlass, 0, 0.46, 0.06, false);
      this.addBox(ctx, edgeGroup, len, 1.05, 0.22, m.alNoorWhiteCladding, 0, 4.65, 0.08, false);
      for (const lx of [-14.0, 0, 14.0]) {
        this.addBox(ctx, edgeGroup, 5.4, 3.1, 0.22, m.louverDoor, lx, 1.75, 0.1, false);
      }
      group.add(edgeGroup);
    }

    // ==================== 2. PERFECT RECTANGULAR 12-STORY RESIDENTIAL TOWER ABOVE PODIUM (Photos 3 & 4!) ====================
    const tw = 22.0; // East-West narrow front facing Amman St (Photo 3!)
    const td = 41.0; // North-South wide facade facing 7A St (Photo 4!)
    const th = 40.8; // 12 residential levels above 5.2 m podium -> roof at 46.0 m
    const tx = 3.2;  // Centered cleanly inside the 6-vertex OSM podium!
    const tz = 1.5;
    const htw = tw * 0.5; // 11.0 m
    const htd = td * 0.5; // 20.5 m
    const roofY = podiumH + th; // 46.0 m

    const towerGroup = new THREE.Group();
    towerGroup.position.set(tx, 0, tz);
    group.add(towerGroup);

    // Main warm ivory-white rectangular residential tower shaft
    this.addBox(ctx, towerGroup, tw, th, td, m.alGurgCreamStucco, 0, podiumH + th * 0.5, 0);
    // Crisp stepped white neoclassical rooftop parapet crown (Photos 3 & 4!)
    this.addBox(ctx, towerGroup, tw + 0.4, 1.85, td + 0.4, m.alNoorWhiteCladding, 0, roofY + 0.92, 0);
    this.addBox(ctx, towerGroup, tw + 0.65, 0.28, td + 0.65, m.alGurgCreamStucco, 0, roofY + 1.9, 0, false);
    this.addBox(ctx, towerGroup, 9.6, 2.2, 14.5, m.alGurgCreamStucco, 0, roofY + 2.1, 0);

    // North (-Z) & South (+Z) Proud Central Atrium Pilaster + Sculpted 4-Rib Curved Roof Crest & Finial Mast (Photo 3!)
    for (const endSgn of [-1, 1] as const) {
      const ez = endSgn * htd;
      // Central projecting white pilaster
      this.addBox(ctx, towerGroup, 7.6, th + 1.8, 0.48, m.alNoorWhiteCladding, 0, podiumH + (th + 1.8) * 0.5, ez + endSgn * 0.16);
      // Iconic rooftop crest emblem (4 horizontal louver ribs + slender vertical mast finial, Photo 3 top!)
      this.addBox(ctx, towerGroup, 7.8, 1.75, 0.68, m.alNoorWhiteCladding, 0, roofY + 2.45, ez + endSgn * 0.14);
      for (let r = 0; r < 4; r++) {
        this.addBox(ctx, towerGroup, 5.2, 0.15, 0.32, m.silverCompositeGrid, 0, roofY + 1.45 + r * 0.44, ez + endSgn * 0.52, false);
      }
      this.addBox(ctx, towerGroup, 0.22, 3.2, 0.28, m.alNoorWhiteCladding, 0, roofY + 2.85, ez + endSgn * 0.52, false);

      // Upper 5-story twin vertical dark-glass atrium curtain-wall ribbons (Floors 7..11) + wide penthouse glass (Floor 12, Photo 3!)
      this.addBox(ctx, towerGroup, 2.15, 13.8, 0.22, m.sapphireCurtainWall, -1.35, 32.8, ez + endSgn * 0.42, false);
      this.addBox(ctx, towerGroup, 2.15, 13.8, 0.22, m.sapphireCurtainWall, 1.35, 32.8, ez + endSgn * 0.42, false);
      this.addBox(ctx, towerGroup, 4.9, 3.6, 0.22, m.sapphireCurtainWall, 0, 42.6, ez + endSgn * 0.42, false);
      for (const ty of [28.0, 31.2, 34.4, 37.6, 40.8]) {
        this.addBox(ctx, towerGroup, 5.0, 0.22, 0.28, m.alNoorWhiteCladding, 0, ty, ez + endSgn * 0.46, false);
      }
    }

    // West (-X, 7A St) & East (+X, Union Coop side) Twin Tall Dark-Glass Stairwell Ribbons + Twin Roof Finials (Photo 4!)
    for (const sideSgn of [-1, 1] as const) {
      const sx = sideSgn * htw;
      // Twin tall vertical dark-glass stairwell curtain-wall strips flanking the central balcony stack (Photo 4!)
      for (const gz of [-5.5, 5.5]) {
        this.addBox(ctx, towerGroup, 0.22, 17.5, 3.1, m.sapphireCurtainWall, sx + sideSgn * 0.08, 35.8, gz, false);
        for (const ty of [29.2, 32.5, 35.8, 39.1, 42.4]) {
          this.addBox(ctx, towerGroup, 0.28, 0.22, 3.25, m.alNoorWhiteCladding, sx + sideSgn * 0.12, ty, gz, false);
        }
        // Slender white vertical roof finial spires above the twin stairwell strips (clearly visible in Photo 4!)
        this.addBox(ctx, towerGroup, 0.28, 3.4, 0.34, m.alNoorWhiteCladding, sx + sideSgn * 0.14, roofY + 2.65, gz, false);
      }
      // Subtle golden-cream central attic relief plaque between the twin finials (Photo 4 top center!)
      this.addBox(ctx, towerGroup, 0.32, 1.45, 7.6, m.jawaherSandStucco, sx + sideSgn * 0.14, roofY + 1.15, 0, false);
    }

    // ==================== 3. 12 STACKED RESIDENTIAL FLOORS (y = 6.9 .. 43.2, step 3.28 m) ====================
    const sideBalconyZs = [-16.6, -11.0, 0.0, 11.0, 16.6] as const;
    for (let fl = 0; fl < 12; fl++) {
      const fy = podiumH + 1.7 + fl * 3.28;

      // North (-Z) & South (+Z) narrow ends (Photo 3!): paired narrow vertical dark slit windows on both flanks
      for (const endSgn of [-1, 1] as const) {
        const ez = endSgn * htd;
        for (const wx of [-8.4, -7.0, 7.0, 8.4]) {
          this.addBox(ctx, towerGroup, 0.72, 1.95, 0.18, m.trioDarkGranite, wx, fy + 0.15, ez + endSgn * 0.06, false);
        }
        // Lower 6 floors central paired square windows below the tall dark-glass atrium
        if (fl < 6) {
          for (const cx of [-1.35, 1.35]) {
            this.addBox(ctx, towerGroup, 1.85, 1.85, 0.2, m.trioDarkGranite, cx, fy + 0.15, ez + endSgn * 0.42, false);
          }
        }
      }

      // West (-X, 7A St) & East (+X, Union Coop side) long facades (Photo 4!):
      // 5 dense vertical columns of projecting white concrete slab balconies with dark railings!
      for (const sideSgn of [-1, 1] as const) {
        const sx = sideSgn * htw;
        for (const bz of sideBalconyZs) {
          const bw = bz === 0 ? 6.4 : 4.6;
          // Projecting white slab balcony floor
          this.addBox(ctx, towerGroup, 1.55, 0.36, bw, m.alNoorWhiteCladding, sx + sideSgn * 0.74, fy - 1.12, bz, false);
          // Crisp dark metal balcony railing (front & side returns)
          this.addBox(ctx, towerGroup, 0.1, 0.92, bw - 0.14, m.darkIronLattice, sx + sideSgn * 1.46, fy - 0.48, bz, false);
          this.addBox(ctx, towerGroup, 1.42, 0.92, 0.08, m.darkIronLattice, sx + sideSgn * 0.74, fy - 0.48, bz - bw * 0.5 + 0.08, false);
          this.addBox(ctx, towerGroup, 1.42, 0.92, 0.08, m.darkIronLattice, sx + sideSgn * 0.74, fy - 0.48, bz + bw * 0.5 - 0.08, false);
          // Recessed dark sliding patio doors behind balcony
          this.addBox(ctx, towerGroup, 0.2, 2.05, bw - 0.8, m.trioDarkGranite, sx + sideSgn * 0.05, fy + 0.2, bz, false);
        }
        // Lower 6 floors paired windows under the twin stairwell glass ribbons
        if (fl < 6) {
          for (const gz of [-5.5, 5.5]) {
            this.addBox(ctx, towerGroup, 0.18, 1.85, 2.5, m.trioDarkGranite, sx + sideSgn * 0.06, fy + 0.15, gz, false);
          }
        }
      }
    }
  }
}
