import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-789.5, -21.5);
const FOCUS_CAM = street24LocalToWorld(-789.5, -82.0);
const FOCUS_TGT = street24LocalToWorld(-789.5, -21.5);

/**
 * 11-story Emirates Stars Hotel Apartments — Al Nahda along Amman St (D97)
 * (matching 18PNG right):
 * - Warm apricot-peach / sand stucco luxury hotel apartment tower
 * - Iconic sweeping quarter-circle curved West (-X) corner wrapped in wide aqua-green / seafoam
 *   tinted glass balconies and crisp white horizontal floor slab bands
 * - Stacked horizontal aqua-green glass balconies & recessed windows across the East/center front facade
 * - Rooftop gold/bronze `EMIRATES STARS HOTEL APARTMENTS` marquee sign + ornate white arched crown
 *   pergola & golden crest finial crowning the curved west corner
 * - Ground floor featuring `MoneyGram`, `WHITE ROSE SPA`, and `EMIRATES STARS HOTEL APARTMENTS` lobby
 */
export class EmiratesStarsHotelBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'emirates_stars_hotel_apartments',
    name: 'Emirates Stars Hotel Apartments',
    godotSlug: 'emirates_stars_hotel_apartments',
    street: 'street24',
    category: 'building',
    summary:
      '11-story apricot-peach hotel apartment landmark on Amman St (D97) with a dramatic curved west corner wrapped in aqua-green glass balconies and white slab bands, rooftop gold signage, arched crown pergola, and MoneyGram / White Rose Spa podium.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 32.0, y: 43.0, z: 24.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 17.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const totalW = 32.0;
    const d = 24.0;
    const podiumH = 4.6;
    const towerH = 33.4;
    const topY = podiumH + towerH; // 38.0m
    const hd = d * 0.5;

    // 1. Ground-floor retail & hotel lobby podium
    this.addBox(ctx, group, totalW - 1.0, podiumH, d - 1.0, m.p557SandBeige, 0.4, podiumH * 0.5, 0.3);
    for (let gx = -12.0; gx <= 12.0; gx += 4.8) {
      this.addBox(ctx, group, 4.0, 2.6, 0.18, m.sapphireCurtainWall, gx, 1.4, -hd + 0.35);
    }

    const hotelGroundSign = ctx.signage.getOrCreate('emirates_stars_ground_retail', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.85,
      draw: (c) => {
        // Left (+X): MoneyGram & Al Rustamani Exchange
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 250, 128);
        c.fillStyle = '#dc2626';
        c.font = '900 30px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('MoneyGram', 125, 50);
        c.fillStyle = '#334155';
        c.font = '700 18px sans-serif';
        c.fillText('AL RUSTAMANI EXCHANGE', 125, 92);

        // Center: WHITE ROSE SPA & Retail
        c.fillStyle = '#7c2d12';
        c.fillRect(250, 0, 320, 128);
        c.fillStyle = '#fef3c7';
        c.font = '800 28px sans-serif';
        c.fillText('WHITE ROSE SPA', 410, 64);

        // Right (-X): EMIRATES STARS HOTEL APARTMENTS lobby canopy
        c.fillStyle = '#1e293b';
        c.fillRect(570, 0, 454, 128);
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 4;
        c.strokeRect(578, 10, 438, 108);
        c.fillStyle = '#fde68a';
        c.font = '900 26px sans-serif';
        c.fillText('EMIRATES STARS HOTEL APARTMENTS', 797, 64);
      },
    });
    this.addPlane(ctx, group, totalW - 2.0, 1.4, hotelGroundSign, 0.2, 3.6, -hd + 0.26, Math.PI);

    // 2. Main rectangular apricot-peach hotel wing (East +X to center)
    const rectW = 20.5;
    const rectCenterX = 5.4; // spans x = -4.85 .. +15.65
    this.addBox(ctx, group, rectW, towerH, d - 1.2, m.apricotPeachStucco, rectCenterX, podiumH + towerH * 0.5, 0.4);

    // 3. Iconic Sweeping Curved West (-X) Quarter-Cylinder Corner Drum (matching 18PNG right!)
    // Center of drum at x = -4.6, z = 0.2, radius = 11.2m so it sweeps smoothly from the front (-Z) around West (-X) to rear (+Z)!
    const drumX = -4.6;
    const drumZ = 0.2;
    const drumR = 11.0;
    const drumCore = new THREE.Mesh(
      ctx.geometries.trackUnique(new THREE.CylinderGeometry(drumR - 0.6, drumR - 0.6, towerH, 24, 1, false, Math.PI * 0.5, Math.PI * 1.1)),
      m.apricotPeachStucco,
    );
    drumCore.position.set(drumX, podiumH + towerH * 0.5, drumZ);
    drumCore.castShadow = true;
    drumCore.receiveShadow = true;
    group.add(drumCore);

    // Inner fill cylinder to close the curved drum cleanly into the rectangular main block
    this.addCylinder(ctx, group, drumR - 0.65, drumR - 0.65, towerH, m.apricotPeachStucco, drumX, podiumH + towerH * 0.5, drumZ, 24);

    // 4. 10 hotel floors of crisp white slab ribbons & aqua-green / seafoam tinted glass balconies wrapping BOTH the front & curved corner!
    const floors = 10;
    const floorStep = (towerH - 0.6) / floors;

    // Shared curved arc geometries for the sweeping west corner slab & aqua-green glass balustrade (tracked via GeometryPool!)
    const curvedSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(drumR + 0.55, drumR + 0.55, 0.55, 24, 1, true, Math.PI * 0.92, Math.PI * 0.72),
    );
    const curvedGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(drumR + 0.35, drumR + 0.35, 1.25, 24, 1, true, Math.PI * 0.92, Math.PI * 0.72),
    );
    const curvedWindowGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(drumR - 0.52, drumR - 0.52, floorStep * 0.68, 20, 1, true, Math.PI * 0.95, Math.PI * 0.66),
    );

    for (let f = 0; f < floors; f++) {
      const fy = podiumH + 0.3 + f * floorStep;

      // Sweeping curved corner white floor slab, aqua-green glass balcony railing, and dark glazed backdrop
      const slabMesh = new THREE.Mesh(curvedSlabGeo, m.alNoorWhiteCladding);
      slabMesh.position.set(drumX, fy + 0.28, drumZ);
      group.add(slabMesh);

      const railMesh = new THREE.Mesh(curvedGlassGeo, m.emeraldBalconyGlass);
      railMesh.position.set(drumX, fy + 1.1, drumZ);
      group.add(railMesh);

      const winMesh = new THREE.Mesh(curvedWindowGeo, m.damasWindowGreen);
      winMesh.position.set(drumX, fy + floorStep * 0.55, drumZ);
      group.add(winMesh);

      // Front (-Z) rectangular wing: stacked horizontal white slab & aqua-green glass balconies on left (+X) + punched windows center
      // East-side (+X) balcony stack (x = +10.2)
      this.addBox(ctx, group, 6.2, 0.38, 1.35, m.alNoorWhiteCladding, 10.6, fy + 0.25, -hd + 0.35);
      this.addBox(ctx, group, 5.8, 1.05, 0.16, m.emeraldBalconyGlass, 10.6, fy + 0.95, -hd - 0.22);
      this.addBox(ctx, group, 5.4, 1.75, 0.22, m.damasWindowGreen, 10.6, fy + 1.75, -hd + 0.95);

      // Center apricot-peach wall with paired emerald-tinted hotel windows (x = +4.2 & +1.2)
      for (const wx of [4.6, 1.4]) {
        this.addBox(ctx, group, 2.0, 1.65, 0.2, m.damasWindowGreen, wx, fy + 1.65, -hd + 0.92);
        this.addBox(ctx, group, 2.2, 0.18, 0.28, m.alNoorWhiteCladding, wx, fy + 0.78, -hd + 0.88);
      }

      // East (+X) side facade vertical window columns
      for (const wz of [-6.0, -1.0, 4.0, 8.5]) {
        this.addBox(ctx, group, 0.2, 1.65, 2.4, m.damasWindowGreen, 15.68, fy + 1.65, wz);
      }
    }

    // 5. Rooftop white cornice, iconic white arched lattice crown pergola over curved corner, & golden crest finial!
    this.addBox(ctx, group, rectW + 0.5, 0.65, d - 0.8, m.alNoorWhiteCladding, rectCenterX, topY + 0.3, 0.4);
    const crownSlab = new THREE.Mesh(curvedSlabGeo, m.alNoorWhiteCladding);
    crownSlab.position.set(drumX, topY + 0.3, drumZ);
    group.add(crownSlab);

    // Ornate white rooftop arched pergola ribs crowning the curved corner (matching 18PNG top-right!)
    const crownRimGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(drumR + 0.25, drumR + 0.25, 0.52, 24, 1, true, Math.PI * 0.96, Math.PI * 0.64),
    );
    const crownRim = new THREE.Mesh(crownRimGeo, m.alNoorWhiteCladding);
    crownRim.position.set(drumX, topY + 2.45, drumZ);
    group.add(crownRim);

    for (let i = 0; i <= 6; i++) {
      const ang = Math.PI * 0.98 + (i / 6) * Math.PI * 0.6;
      const px = drumX + Math.sin(ang) * (drumR + 0.05);
      const pz = drumZ + Math.cos(ang) * (drumR + 0.05);
      this.addBox(ctx, group, 0.36, 2.3, 0.36, m.alNoorWhiteCladding, px, topY + 1.35, pz);
    }

    // Golden rooftop ornamental star/crest finial on the curved apex (matching 18PNG!)
    this.addBox(ctx, group, 1.8, 3.2, 0.55, m.darAlSahilOchreStucco, drumX - 6.8, topY + 3.6, drumZ - 7.4, false, -0.75);
    this.addBox(ctx, group, 1.0, 1.4, 0.6, m.excavatorYellow, drumX - 6.8, topY + 5.1, drumZ - 7.4, false, -0.75);

    // Rooftop gold/bronze 3D marquee: EMIRATES STARS HOTEL APARTMENTS (matching 18PNG top!)
    const roofMarqueeSign = ctx.signage.getOrCreate('emirates_stars_roof_marquee', {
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
    this.addBox(ctx, group, 13.8, 2.9, 0.5, m.darAlSahilOchreStucco, 5.2, topY + 1.8, -hd + 1.2);
    this.addPlane(ctx, group, 13.4, 2.6, roofMarqueeSign, 5.2, topY + 1.8, -hd + 0.92, Math.PI);

    // Rooftop mechanical room
    this.addBox(ctx, group, 7.0, 2.4, 6.0, m.rooftopConcrete, 4.0, topY + 1.2, 3.0);
  }
}
