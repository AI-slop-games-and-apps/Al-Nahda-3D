import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

const WORLD_POS = { x: -1190.0, z: -359.5 };
const FOCUS_CAM = { x: -1245.0, z: -418.0 };
const FOCUS_TGT = { x: -1195.0, z: -368.0 };

/**
 * Exact 9-vertex OpenStreetMap Way 377464370 footprint for Emirates Stars Hotel Apartments
 * expressed in the local building frame (origin = [-1190.0, -359.5], rotationY = -0.72 rad).
 * Positive signed area (area2 = +3099) -> outward normal for edge pA -> pB is (+dz/len, -dx/len).
 */
const EMIRATES_STARS_OSM_POLY: ReadonlyArray<readonly [number, number]> = [
  [-25.09, 21.39], // 0: SW corner along curving 7A St
  [-24.77, -6.98], // 1: WNW lobby transition
  [-21.46, -16.05], // 2: NW curve mid-west
  [-14.31, -24.09], // 3: NNW curve mid-east
  [-0.71, -35.65], // 4: NE corner beside OBS Tower (Saloon 5)
  [18.48, -15.31], // 5: SE corner of East wing
  [3.83, -5.32], // 6: Inner rear notch East
  [3.19, 0.9], // 7: Inner rear notch South
  [4.97, 21.7], // 8: SE corner of South-West wing
];

/**
 * 13-story Emirates Stars Hotel Apartments — Al Nahda along curving 7A St / Amman St (D97).
 * Rebuilt natively at exact 1:1 GPS OSM Way 377464370 geometry (uniformScale = 1, 13 levels = 44.5 m):
 * - Sweeping 4-segment curved NW facade following the real 7A St bend (`2.81 m` exact sidewalk clearance):
 *   - Edge 3 (17.85 m, East straight wing next to OBS Tower): parking barrier gate, `MoneyGram / Al Rostamani Exchange`,
 *     Mashreq ATM, `RR 24/7`, and black-and-gold `WHITE ROSE SPA 052 328 8154`
 *   - Edge 2 (10.76 m, NNW curve): giant brushed-gold 3D `EMIRATES STARS HOTEL APARTMENTS` fascia + sweeping aqua-green balconies
 *   - Edge 1 (9.66 m, WNW main hotel entrance): white marble portal with gold `نجوم الإمارات للشقق الفندقية` fascia,
 *     ornate golden Arabian geometric star emblems, bronze topiary planters, and fluttering flags
 *   - Edge 0 (28.37 m, West wing down 7A St): stacked vertical `HOTEL` pier, `Domino's` & retail strip, and aqua-green balconies
 * - 12 upper hotel stories of warm apricot-tan stucco, crisp white horizontal slab ribbons, seafoam-aqua glass
 *   balcony balustrades, white rooftop arched crown pergola ribs, and rooftop `EMIRATES STARS` gold marquee
 */
export class EmiratesStarsHotelBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'emirates_stars_hotel_apartments',
    name: 'Emirates Stars Hotel Apartments',
    godotSlug: 'emirates_stars_hotel_apartments',
    street: 'street24',
    category: 'building',
    summary:
      '1:1 13-story Emirates Stars Hotel Apartments on its exact 9-vertex curved OSM footprint (Way 377464370) wrapping the 7A St bend with MoneyGram / Al Rostamani, White Rose Spa, marble & gold hotel entrance, Domino\'s, and sweeping aqua-green glass balconies.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.72,
    bounds: { x: 50.0, y: 45.0, z: 32.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.0, z: FOCUS_TGT.z },
  };

  private createEdgeGroup(
    parent: THREE.Group,
    pA: readonly [number, number],
    pB: readonly [number, number],
  ): { edgeGroup: THREE.Group; len: number } {
    const dx = pB[0] - pA[0];
    const dz = pB[1] - pA[1];
    const len = Math.hypot(dx, dz);
    // area2 > 0 -> outward normal is (+dz/len, -dx/len).
    // Local +Z points outward; local -X (pB) is LEFT and local +X (pA) is RIGHT when looking at the facade!
    const nx = dz / len;
    const nz = -dx / len;
    const edgeGroup = new THREE.Group();
    edgeGroup.position.set((pA[0] + pB[0]) * 0.5, 0, (pA[1] + pB[1]) * 0.5);
    edgeGroup.rotation.y = Math.atan2(nx, nz);
    parent.add(edgeGroup);
    return { edgeGroup, len };
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const podiumH = 4.8;
    const towerH = 37.6; // 12 upper floors above 4.8 m ground = 42.4 m roof + 2.6 m pergola crown = 45.0 m (13 levels!)
    const topY = podiumH + towerH; // 42.4 m

    // 1. Extrude exact 9-vertex OSM footprint for both ground podium & 12-story apricot-tan hotel body
    const polyShape = new THREE.Shape();
    polyShape.moveTo(EMIRATES_STARS_OSM_POLY[0][0], -EMIRATES_STARS_OSM_POLY[0][1]);
    for (let i = 1; i < EMIRATES_STARS_OSM_POLY.length; i++) {
      polyShape.lineTo(EMIRATES_STARS_OSM_POLY[i][0], -EMIRATES_STARS_OSM_POLY[i][1]);
    }
    polyShape.closePath();

    // Ground podium plinth (y = 0..4.8)
    const podiumGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(polyShape, { depth: podiumH, bevelEnabled: false }),
    );
    podiumGeo.rotateX(-Math.PI / 2);
    const podiumMesh = new THREE.Mesh(podiumGeo, m.p557SandBeige);
    podiumMesh.castShadow = true;
    podiumMesh.receiveShadow = true;
    group.add(podiumMesh);

    // Main 12-story warm apricot-peach hotel massing (y = 4.8..42.4)
    const bodyGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(polyShape, { depth: towerH, bevelEnabled: false }),
    );
    bodyGeo.rotateX(-Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, m.apricotPeachStucco);
    bodyMesh.position.y = podiumH;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Crisp white roof cornice cap matching exact polygon
    const capGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(polyShape, { depth: 0.65, bevelEnabled: false }),
    );
    capGeo.rotateX(-Math.PI / 2);
    const capMesh = new THREE.Mesh(capGeo, m.alNoorWhiteCladding);
    capMesh.position.y = topY;
    group.add(capMesh);

    const floors = 12;
    const floorStep = (towerH - 0.6) / floors;

    // Helper: attach stacked white slab bands + aqua-green glass balconies along a street-facing edge
    const buildBalconyFacade = (
      edgeGroup: THREE.Group,
      len: number,
      hasPergolaCrown: boolean,
      balconyMargin = 0.6,
    ) => {
      const span = Math.max(2.0, len - balconyMargin * 2);
      for (let f = 0; f < floors; f++) {
        const fy = podiumH + 0.3 + f * floorStep;
        // Crisp white cantilevered horizontal slab band
        this.addBox(ctx, edgeGroup, len + 0.16, 0.38, 1.35, m.alNoorWhiteCladding, 0, fy + 0.24, 0.55);
        // Seafoam / aqua-green tinted glass balcony balustrade
        this.addBox(ctx, edgeGroup, span, 1.02, 0.14, m.emeraldBalconyGlass, 0, fy + 0.94, 1.12);
        // Chrome top handrail
        this.addBox(ctx, edgeGroup, span + 0.1, 0.08, 0.16, m.trioAluminum, 0, fy + 1.46, 1.12);
        // Recessed dark green-tinted sliding doors behind balcony
        this.addBox(ctx, edgeGroup, span - 0.6, 1.85, 0.18, m.damasWindowGreen, 0, fy + 1.65, 0.08);
      }
      // Roof cornice overhang & optional white arched crown pergola ribs (Photos 6 & 7!)
      this.addBox(ctx, edgeGroup, len + 0.24, 0.52, 1.45, m.alNoorWhiteCladding, 0, topY + 0.32, 0.58);
      if (hasPergolaCrown) {
        this.addBox(ctx, edgeGroup, len + 0.12, 0.44, 0.55, m.alNoorWhiteCladding, 0, topY + 2.35, 0.85);
        const postCount = Math.max(3, Math.round(len / 3.2));
        for (let i = 0; i <= postCount; i++) {
          const px = -len * 0.46 + (i / postCount) * len * 0.92;
          this.addBox(ctx, edgeGroup, 0.36, 2.2, 0.36, m.alNoorWhiteCladding, px, topY + 1.3, 0.85);
        }
      }
    };

    // -------------------------------------------------------------------------
    // EDGE 3 (17.85 m): East straight street wing next to OBS Tower (Photos 5 & 6!)
    // Local -X (pB) = East/LEFT (next to Saloon 5), Local +X (pA) = West/RIGHT (meeting curved corner)
    // -------------------------------------------------------------------------
    {
      const { edgeGroup, len } = this.createEdgeGroup(group, EMIRATES_STARS_OSM_POLY[3], EMIRATES_STARS_OSM_POLY[4]);
      buildBalconyFacade(edgeGroup, len, false, 1.2);

      // Ground-floor storefronts (Left/-X -> Right/+X):
      // Parking barrier gate -> MoneyGram / Al Rostamani Exchange + Mashreq ATM -> WHITE ROSE SPA
      this.addBox(ctx, edgeGroup, 3.2, 3.3, 0.4, m.trioDarkGranite, -len * 0.5 + 1.8, 1.65, 0.04);
      this.addBox(ctx, edgeGroup, 2.4, 0.12, 0.12, m.alWadiTerracottaStone, -len * 0.5 + 1.8, 1.0, 0.32);

      // Glazed shop windows
      for (const gx of [-3.2, 1.0, 5.4]) {
        this.addBox(ctx, edgeGroup, 3.6, 2.75, 0.18, m.sapphireCurtainWall, gx, 1.45, 0.12);
      }
      // Mashreq ATM white kiosk box beside Al Rostamani Exchange (Photo 5!)
      this.addBox(ctx, edgeGroup, 1.15, 2.25, 0.65, m.alNoorWhiteCladding, -3.8, 1.12, 0.42);
      this.addBox(ctx, edgeGroup, 0.9, 0.45, 0.7, m.alWadiTerracottaStone, -3.8, 1.85, 0.45);

      const eastWingSign = ctx.signage.getOrCreate('emirates_stars_edge3_retail', {
        width: 1024,
        height: 160,
        emissiveColor: 0xffffff,
        nightEmissiveIntensity: 0.88,
        draw: (c) => {
          c.textAlign = 'center';
          c.textBaseline = 'middle';

          // Left (0..180): Parking entrance header
          c.fillStyle = '#e7dec9';
          c.fillRect(0, 0, 180, 160);
          c.fillStyle = '#b91c1c';
          c.font = '800 22px sans-serif';
          c.fillText('PARKING', 90, 80);

          // Center-left (180..540): MoneyGram / Al Rostamani International Exchange (Photo 5!)
          c.fillStyle = '#f8fafc';
          c.fillRect(180, 0, 360, 160);
          c.fillStyle = '#dc2626';
          c.fillRect(180, 0, 360, 14);
          c.font = '900 34px sans-serif';
          c.fillText('MoneyGram', 360, 56);
          c.fillStyle = '#b91c1c';
          c.font = '800 24px sans-serif';
          c.fillText('Al Rostamani EXCHANGE', 360, 114);

          // Right (540..1024): WHITE ROSE SPA 052 328 8154 (dark charcoal + bright gold, Photo 6!)
          c.fillStyle = '#18181b';
          c.fillRect(540, 0, 484, 160);
          c.strokeStyle = '#d4af37';
          c.lineWidth = 5;
          c.strokeRect(548, 10, 468, 140);
          c.fillStyle = '#fde047';
          c.font = '900 40px sans-serif';
          c.fillText('WHITE ROSE SPA', 782, 62);
          c.fillStyle = '#fef08a';
          c.font = '800 28px sans-serif';
          c.fillText('052 328 8154', 782, 118);
        },
      });
      this.addPlane(ctx, edgeGroup, len - 0.3, 1.65, eastWingSign, 0, 3.72, 0.24, 0);

      // Rooftop gold/bronze marquee facing Amman St: EMIRATES STARS HOTEL APARTMENTS
      const roofMarqueeSign = ctx.signage.getOrCreate('emirates_stars_roof_marquee_v2', {
        width: 768,
        height: 160,
        emissiveColor: 0xfef3c7,
        nightEmissiveIntensity: 0.92,
        draw: (c) => {
          c.fillStyle = '#78350f';
          c.fillRect(0, 0, 768, 160);
          c.strokeStyle = '#fbbf24';
          c.lineWidth = 6;
          c.strokeRect(6, 6, 756, 148);
          c.fillStyle = '#fef08a';
          c.font = '900 54px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('EMIRATES STARS', 384, 58);
          c.fillStyle = '#ffffff';
          c.font = '800 34px sans-serif';
          c.fillText('HOTEL APARTMENTS', 384, 118);
        },
      });
      this.addBox(ctx, edgeGroup, 13.8, 2.8, 0.5, m.darAlSahilOchreStucco, 0, topY + 1.85, 0.3);
      this.addPlane(ctx, edgeGroup, 13.4, 2.5, roofMarqueeSign, 0, topY + 1.85, 0.6, 0);
    }

    // -------------------------------------------------------------------------
    // EDGE 2 (10.76 m): NNW sweeping curved corner — giant 3D gold EMIRATES STARS fascia (Photo 6!)
    // -------------------------------------------------------------------------
    {
      const { edgeGroup, len } = this.createEdgeGroup(group, EMIRATES_STARS_OSM_POLY[2], EMIRATES_STARS_OSM_POLY[3]);
      buildBalconyFacade(edgeGroup, len, true, 0.4);

      // Curved white-marble & glazed ground lobby showcase
      this.addBox(ctx, edgeGroup, len, 4.7, 0.35, m.alNoorWhiteCladding, 0, 2.35, 0.08);
      this.addBox(ctx, edgeGroup, len - 1.2, 2.85, 0.2, m.sapphireCurtainWall, 0, 1.5, 0.22);
      // Giant brushed-gold EMIRATES STARS HOTEL APARTMENTS podium fascia (Photo 6!)
      const curveEnglishSign = ctx.signage.getOrCreate('emirates_stars_curve_english', {
        width: 768,
        height: 144,
        emissiveColor: 0xfef3c7,
        nightEmissiveIntensity: 0.85,
        draw: (c) => {
          c.fillStyle = '#e5e0d5';
          c.fillRect(0, 0, 768, 144);
          c.fillStyle = '#b48a3e';
          c.font = '900 48px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('EMIRATES STARS', 384, 54);
          c.font = '800 26px sans-serif';
          c.fillText('HOTEL APARTMENTS', 384, 108);
        },
      });
      this.addPlane(ctx, edgeGroup, len - 0.1, 1.65, curveEnglishSign, 0, 3.85, 0.32, 0);

      // Golden rooftop ornamental star crest finial crowning the curved apex
      this.addBox(ctx, edgeGroup, 1.8, 3.2, 0.55, m.darAlSahilOchreStucco, 0, topY + 3.6, 0.85);
      this.addBox(ctx, edgeGroup, 1.0, 1.4, 0.6, m.excavatorYellow, 0, topY + 5.1, 0.85);
    }

    // -------------------------------------------------------------------------
    // EDGE 1 (9.66 m): WNW Main Hotel Entrance Portal — Arabic gold fascia, emblems, planters & flags (Photo 7!)
    // -------------------------------------------------------------------------
    {
      const { edgeGroup, len } = this.createEdgeGroup(group, EMIRATES_STARS_OSM_POLY[1], EMIRATES_STARS_OSM_POLY[2]);
      buildBalconyFacade(edgeGroup, len, true, 0.4);

      // Crisp white-marble main lobby entrance surround + recessed sliding glass portal
      this.addBox(ctx, edgeGroup, len, 4.7, 0.45, m.alNoorWhiteCladding, 0, 2.35, 0.1);
      this.addBox(ctx, edgeGroup, 3.8, 2.95, 0.25, m.sapphireCurtainWall, 0, 1.5, 0.24);
      // Flanking ornate golden Arabian geometric star crest plaques (Photo 7!)
      for (const sx of [-2.85, 2.85]) {
        this.addBox(ctx, edgeGroup, 1.15, 1.15, 0.16, m.darAlSahilOchreStucco, sx, 2.25, 0.36);
        this.addBox(ctx, edgeGroup, 0.78, 0.78, 0.2, m.excavatorYellow, sx, 2.25, 0.38);
        // Tall bronze lobby planters with lush green topiary shrubs
        this.addCylinder(ctx, edgeGroup, 0.32, 0.24, 0.95, m.p531BrownStone, sx, 0.48, 0.75, 10);
        this.addSphere(ctx, edgeGroup, 0.52, m.damasRoofTileGreen, sx, 1.25, 0.75, 10, 8);
      }

      // Giant gold Arabic podium fascia: نجوم الإمارات للشقق الفندقية (Photo 7!)
      const curveArabicSign = ctx.signage.getOrCreate('emirates_stars_curve_arabic', {
        width: 768,
        height: 144,
        emissiveColor: 0xfef3c7,
        nightEmissiveIntensity: 0.85,
        draw: (c) => {
          c.fillStyle = '#e5e0d5';
          c.fillRect(0, 0, 768, 144);
          c.fillStyle = '#b48a3e';
          c.font = '900 44px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('نجوم الإمارات للشقق الفندقية', 384, 74);
        },
      });
      this.addPlane(ctx, edgeGroup, len - 0.1, 1.65, curveArabicSign, 0, 3.85, 0.38, 0);

      // Angled row of hotel entrance flags projecting above the lobby (Photo 7!)
      for (const fx of [-2.6, -0.9, 0.9, 2.6]) {
        const pole = this.addCylinder(ctx, edgeGroup, 0.04, 0.05, 2.4, m.chromeTrim, fx, 5.1, 0.85, 6);
        pole.rotation.x = 0.55;
        this.addPlane(ctx, edgeGroup, 0.9, 0.55, m.uaeFlag, fx, 5.55, 1.48, 0);
      }
    }

    // -------------------------------------------------------------------------
    // EDGE 0 (28.37 m): Long West wing curving SW down 7A St — vertical HOTEL pier, Domino's & retail (Photo 7!)
    // Local -X (pB) = North/LEFT (beside hotel lobby), Local +X (pA) = South/RIGHT
    // -------------------------------------------------------------------------
    {
      const { edgeGroup, len } = this.createEdgeGroup(group, EMIRATES_STARS_OSM_POLY[0], EMIRATES_STARS_OSM_POLY[1]);

      // Left-side (-X) vertical tan pier with stacked golden "HOTEL" lettering (clearly visible in Photo 7!)
      const pierX = -len * 0.5 + 2.8;
      this.addBox(ctx, edgeGroup, 4.4, towerH, 0.75, m.p557SandBeige, pierX, podiumH + towerH * 0.5, 0.28);
      const verticalHotelSign = ctx.signage.getOrCreate('emirates_stars_vertical_hotel', {
        width: 128,
        height: 512,
        emissiveColor: 0xfef3c7,
        nightEmissiveIntensity: 0.78,
        draw: (c) => {
          c.fillStyle = '#d9cbb3';
          c.fillRect(0, 0, 128, 512);
          c.fillStyle = '#926c2a';
          c.font = '900 58px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          const letters = ['H', 'O', 'T', 'E', 'L'];
          letters.forEach((ch, idx) => c.fillText(ch, 64, 74 + idx * 92));
        },
      });
      this.addPlane(ctx, edgeGroup, 2.8, 14.0, verticalHotelSign, pierX, podiumH + 18.0, 0.7, 0);

      // Remaining 22 m of Edge 0: stacked white slabs & aqua-green glass balconies
      for (let f = 0; f < floors; f++) {
        const fy = podiumH + 0.3 + f * floorStep;
        for (const bx of [-4.2, 3.8, 10.6]) {
          this.addBox(ctx, edgeGroup, 6.2, 0.36, 1.25, m.alNoorWhiteCladding, bx, fy + 0.24, 0.5);
          this.addBox(ctx, edgeGroup, 5.8, 0.98, 0.14, m.emeraldBalconyGlass, bx, fy + 0.92, 1.05);
          this.addBox(ctx, edgeGroup, 5.4, 1.75, 0.18, m.damasWindowGreen, bx, fy + 1.65, 0.08);
        }
      }

      // Ground-floor storefronts along Edge 0: Domino's + green pharmacy/cafeteria strip (Photo 7!)
      for (let gx = -10.5; gx <= 11.5; gx += 4.4) {
        this.addBox(ctx, edgeGroup, 3.6, 2.75, 0.18, m.sapphireCurtainWall, gx, 1.45, 0.12);
      }
      const westWingRetailSign = ctx.signage.getOrCreate('emirates_stars_edge0_retail', {
        width: 1024,
        height: 144,
        emissiveColor: 0xffffff,
        nightEmissiveIntensity: 0.86,
        draw: (c) => {
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          // Left: Hotel Lobby extension
          c.fillStyle = '#e5e0d5';
          c.fillRect(0, 0, 220, 144);
          c.fillStyle = '#926c2a';
          c.font = '800 24px sans-serif';
          c.fillText('HOTEL LOBBY', 110, 72);
          // Center-left: Domino's Pizza (iconic blue & red, Photo 7!)
          c.fillStyle = '#1d4ed8';
          c.fillRect(220, 0, 280, 144);
          c.fillStyle = '#dc2626';
          c.fillRect(236, 36, 36, 72);
          c.fillStyle = '#ffffff';
          c.font = '900 38px sans-serif';
          c.fillText("Domino's", 380, 72);
          // Center-right: Green Pharmacy / Mart
          c.fillStyle = '#15803d';
          c.fillRect(500, 0, 260, 144);
          c.fillStyle = '#ffffff';
          c.font = '900 30px sans-serif';
          c.fillText('PHARMACY', 630, 72);
          // Right: Cafeteria / Services
          c.fillStyle = '#1e293b';
          c.fillRect(760, 0, 264, 144);
          c.fillStyle = '#fde68a';
          c.font = '800 28px sans-serif';
          c.fillText('CAFE & MARKET', 892, 72);
        },
      });
      this.addPlane(ctx, edgeGroup, len - 0.4, 1.55, westWingRetailSign, 0, 3.72, 0.24, 0);
    }

    // -------------------------------------------------------------------------
    // EDGES 4..8: East flank facing OBS Tower & rear L-shaped courtyard faces (clean 360° detailing)
    // -------------------------------------------------------------------------
    for (let eIdx = 4; eIdx < EMIRATES_STARS_OSM_POLY.length; eIdx++) {
      const pA = EMIRATES_STARS_OSM_POLY[eIdx];
      const pB = EMIRATES_STARS_OSM_POLY[(eIdx + 1) % EMIRATES_STARS_OSM_POLY.length];
      const { edgeGroup, len } = this.createEdgeGroup(group, pA, pB);
      const cols = Math.max(1, Math.floor((len - 3.0) / 5.2));
      for (let f = 0; f < floors; f++) {
        const fy = podiumH + 0.3 + f * floorStep;
        this.addBox(ctx, edgeGroup, len + 0.1, 0.24, 0.26, m.alNoorWhiteCladding, 0, fy + 0.2, 0.1);
        for (let ci = 0; ci < cols; ci++) {
          const wx = cols === 1 ? 0 : -len * 0.36 + (ci / (cols - 1)) * len * 0.72;
          this.addBox(ctx, edgeGroup, 2.4, 1.65, 0.18, m.damasWindowGreen, wx, fy + 1.55, 0.08);
        }
      }
    }

    // Rooftop mechanical penthouse
    this.addBox(ctx, group, 10.0, 2.6, 9.0, m.rooftopConcrete, -8.0, topY + 1.3, -6.0);
  }
}
