import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Danat Al Nahda (دانة النهدة) — 27, 32 Street (OSM Way 377464201).
 * Positioned on the north side of 32 Street directly between 29, 32 Street (east) and 24, 32 Street (west).
 *
 * Photo-matched architecture (Capture5–6, Capture12, Capture26–28):
 * - 13-story (G+12, ~44.2 m) residential tower with salmon-peach framing piers & central blue-green
 *   reflective glass curtain-wall spine accented by 3 white horizontal bars on floors 2–4
 * - Richly detailed white ground-floor podium & parking forecourt (Capture26–28!):
 *   - Deep recessed dark-granite lobby carrying "DANAT AL NAHDA   دانة النهدة", banded tan/espresso
 *     marble interior feature wall, 3 granite entrance steps, right-hand glass doors, & blue #27 plaque
 *   - Projecting salmon-peach lobby canopy eyebrow
 *   - Rounded-arch white pedestrian side passageway on the right (east) corner of the ground facade
 *   - East sunken basement garage ramp with cream retaining parapet and red/white boom barrier arm
 *   - Wide 6-panel white louvered transformer doors on the left pier over a terracotta-red plinth step
 *   - 1-story cream utility annex room on the west flank topped by a frosted glass clerestory band
 *   - Marked concrete perpendicular parking bays edged with black-and-white painted curb blocks
 */
export class DanatAlNahdaBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street32_danat_al_nahda',
    name: 'Danat Al Nahda (دانة النهدة · 27, 32 St)',
    godotSlug: 'street32_danat_al_nahda',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 13-story salmon-peach & blue-glass tower at 27, 32 Street (Way 377464201) with banded-marble lobby alcove, arched side passageway, east basement ramp & boom barrier, 6-panel louvered doors, west clerestory utility annex, marked front parking bays, and bilingual DANAT AL NAHDA signage.',
    position: { x: 235.2, y: 0, z: 363.6 },
    rotationY: 0.123,
    bounds: { x: 14.5, y: 44.8, z: 42.5 },
    focusCamera: { x: 242.0, y: 12.0, z: 408.0 },
    focusTarget: { x: 235.2, y: 19.0, z: 363.6 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 14.5;
    const d = 42.5;
    const podH = 4.6;
    const towerH = 38.6;
    const totalH = podH + towerH; // 43.2 m
    const hw = w * 0.5; // 7.25
    const hd = d * 0.5; // 21.25

    // 1. Crisp white ground-floor podium + Detailed Lobby, Arched Passage & Utility Annex (Capture26–28!)
    this.addBox(ctx, group, w, podH, d, m.alNoorWhiteCladding, 0, podH * 0.5, 0);

    // Banded warm-tan & dark-espresso stone wall texture inside the recessed lobby (Capture26 & 27!)
    const lobbyBandedMarbleMat = ctx.signage.getOrCreate('danat_lobby_banded_marble_v1', {
      width: 256,
      height: 256,
      roughness: 0.35,
      metalness: 0.1,
      draw: (c, cw, ch) => {
        for (let i = 0; i < 8; i++) {
          c.fillStyle = i % 2 === 0 ? '#b68663' : '#3a2820';
          c.fillRect(0, i * 32, cw, 32);
        }
      },
    });

    // Recessed dark-bronze lobby frame (centered at x = +1.15 in Capture26 & 27!)
    const lobbyX = 1.15;
    this.addBox(ctx, group, 4.9, 3.6, 0.45, m.trioDarkGranite, lobbyX, 1.8, hd - 0.1);
    this.addPlane(ctx, group, 2.4, 2.75, lobbyBandedMarbleMat, lobbyX - 0.95, 1.75, hd - 0.25, 0);
    this.addBox(ctx, group, 2.1, 2.85, 0.22, m.alNoorCobaltGlass, lobbyX + 0.95, 1.75, hd - 0.22, false);
    for (let s = 0; s < 3; s++) {
      this.addBox(ctx, group, 4.5, 0.14, 0.32 * (3 - s), m.trioDarkGranite, lobbyX, 0.07 + s * 0.14, hd + 0.05 - s * 0.15, false);
    }
    // Projecting salmon-peach lobby canopy eyebrow + blue #27 plaque (Capture26!)
    this.addBox(ctx, group, 6.2, 0.48, 1.15, m.hassaniSalmonStucco, lobbyX, 3.92, hd + 0.42);
    this.addBox(ctx, group, 0.26, 0.22, 0.06, m.rtaSign, lobbyX + 2.35, 2.15, hd + 0.16, false);

    // Bilingual entrance lintel: "DANAT AL NAHDA   دانة النهدة"
    const danatLobbySignMat = ctx.signage.getOrCreate('danat_al_nahda_lobby_sign_v1', {
      width: 512,
      height: 80,
      emissiveColor: 0xfff3d6,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#3d2b24';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f5ead6';
        c.font = '800 28px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('DANAT AL NAHDA   دانة النهدة', cw * 0.5, ch * 0.52);
      },
    });
    this.addPlane(ctx, group, 4.7, 0.65, danatLobbySignMat, lobbyX, 3.32, hd + 0.16, 0);

    // Iconic Arched Pedestrian Side Passageway on East (+X) corner of ground floor (Capture26 & 27!)
    const archX = 5.45;
    this.addBox(ctx, group, 1.75, 2.5, 1.4, m.darkSteel, archX, 1.25, hd - 0.55);
    const archTop = new THREE.Mesh(ctx.geometries.cylinder(0.88, 0.88, 1.42, 14), m.darkSteel);
    archTop.rotation.x = Math.PI / 2;
    archTop.position.set(archX, 2.5, hd - 0.55);
    group.add(archTop);

    // Left (-X) ground pier: wide 6-panel white louvered transformer doors over a terracotta-red plinth step (Capture27!)
    this.addBox(ctx, group, 5.4, 2.75, 0.18, m.louverDoor, -4.15, 1.55, hd + 0.05, false);
    this.addBox(ctx, group, 1.95, 0.45, 0.36, m.alGurgRoseTerracotta, -5.85, 0.225, hd + 0.16, false);

    // 1-story cream utility annex room on West (-X) flank with frosted-glass clerestory band (Capture28!)
    this.addBox(ctx, group, 1.05, 3.4, 8.5, m.p557SandBeige, -(hw + 0.52), 1.7, hd - 4.4);
    this.addBox(ctx, group, 1.08, 0.72, 8.5, m.alNoorConservatoryGlass, -(hw + 0.52), 3.76, hd - 4.4, false);

    // East (+X) Sunken Basement Parking Ramp with Cream Parapet & Red/White Boom Barrier (Capture26!)
    const rampX = hw + 1.05;
    this.addBox(ctx, group, 2.0, 0.08, 11.0, m.parkGreyPaver, rampX, 0.04, hd - 3.5, false);
    this.addBox(ctx, group, 0.24, 1.35, 10.5, m.damasIvoryStucco, hw + 1.95, 0.675, hd - 4.2);
    this.addBox(ctx, group, 0.24, 0.95, 0.24, m.barrierRed, hw + 0.25, 0.475, hd - 0.6);
    this.addBox(ctx, group, 1.65, 0.1, 0.08, m.barrierWhite, rampX, 0.82, hd - 0.6, false);

    // Marked concrete perpendicular parking bays & black-and-white curbs in front of Danat Al Nahda (Capture26 & 27!)
    this.addBox(ctx, group, w + 0.2, 0.1, 4.4, m.parkGreyPaver, -0.4, 0.05, hd + 2.3, false);
    this.addBox(ctx, group, w - 0.6, 0.16, 0.2, m.blackWhiteCurb, -0.4, 0.08, hd + 0.65, false);
    this.addBox(ctx, group, 0.2, 0.16, 3.8, m.blackWhiteCurb, hw - 0.5, 0.08, hd + 2.55, false);
    for (const lx of [-6.2, -3.4, -0.6, 2.2, 5.0]) {
      this.addBox(ctx, group, 0.12, 0.02, 3.6, m.roadMarkingWhite, lx, 0.11, hd + 2.5, false);
    }

    const danatCrownSignMat = ctx.signage.getOrCreate('danat_al_nahda_crown_sign_v1', {
      width: 512,
      height: 160,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.65,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f0d8c4';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#a25645';
        c.fillRect(0, 0, cw, 14);
        c.fillRect(0, ch - 12, cw, 12);
        c.fillStyle = '#6b3a2e';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '800 44px sans-serif';
        c.fillText('دانة النهدة', cw * 0.5, 64);
        c.font = '800 28px sans-serif';
        c.fillText('DANAT AL NAHDA', cw * 0.5, 118);
      },
    });

    // 2. Main 12-story cream-and-peach residential tower body
    this.addBox(ctx, group, w - 0.6, towerH, d - 1.2, m.damasIvoryStucco, 0, podH + towerH * 0.5, -0.3);

    // 3. Front (+Z, facing 32 St): Signature Salmon-Peach Framing Piers + Wide Central Blue-Green Curtain Wall
    const frontFz = hd - 0.55;
    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 1.35, towerH + 1.0, 1.4, m.hassaniSalmonStucco, side * (hw - 0.55), podH + towerH * 0.5 + 0.5, frontFz);
    }
    this.addBox(ctx, group, w + 0.4, 0.9, 1.85, m.hassaniSalmonStucco, 0, podH + 0.45, frontFz + 0.35);

    this.addBox(ctx, group, 5.2, towerH + 0.4, 0.55, m.emeraldRibbonGlass, 0, podH + towerH * 0.5 + 0.2, frontFz + 0.12, false);
    for (const mx of [-1.7, 0, 1.7]) {
      this.addBox(ctx, group, 0.08, towerH + 0.4, 0.62, m.trioAluminum, mx, podH + towerH * 0.5 + 0.2, frontFz + 0.16, false);
    }
    for (const [barY, barW] of [
      [podH + 5.2, 4.4],
      [podH + 8.3, 3.5],
      [podH + 11.4, 2.7],
    ] as const) {
      this.addBox(ctx, group, barW, 0.62, 0.35, m.alNoorWhiteCladding, 0, barY, frontFz + 0.32, false);
    }
    this.addBox(ctx, group, 6.2, 2.1, 1.0, m.hassaniSalmonStucco, 0, totalH + 1.05, frontFz);
    this.addPlane(ctx, group, 5.6, 1.75, danatCrownSignMat, 0, totalH + 1.05, frontFz + 0.54, 0);

    // 4. Photo-matched Rear (-Z, North sandy-lot) elevation of Danat Al Nahda (Far Right tower):
    // Warm blush-peach / dusty-rose full-face cladding with a prominent dark navy-blue vertical
    // central glass spine that widens near the top (floors 10–11) into a bold horizontal dark
    // navy-blue upper tie-band spanning across both flanking bays, recessed peach balconies,
    // twin subtle stepped roof cheeks, and crisp white rear compound wall.
    const backFz = -(hd - 0.55);
    // Warm blush-peach rear cladding shell covering the -Z elevation cleanly
    this.addBox(ctx, group, w - 0.15, towerH + 1.1, 0.58, m.hassaniSalmonStucco, 0, podH + (towerH + 1.1) * 0.5, backFz - 0.18);
    // Subtle outer blush-peach vertical corner pilasters & twin stepped top parapet cheeks
    for (const side of [-1, 1] as const) {
      this.addBox(ctx, group, 1.65, towerH + 1.5, 0.82, m.hassaniSalmonStucco, side * (hw - 0.72), podH + (towerH + 1.5) * 0.5, backFz - 0.24);
      this.addBox(ctx, group, 3.4, 1.35, 0.9, m.hassaniSalmonStucco, side * 4.95, totalH + 1.35, backFz - 0.22);
    }
    this.addBox(ctx, group, w + 0.1, 0.55, 0.95, m.hassaniSalmonStucco, 0, totalH + 0.95, backFz - 0.24, false);

    // Dark navy-blue central vertical glass column (floors G..11) + bold horizontal upper T-tie band!
    const rearSpineH = towerH - 2.6;
    this.addBox(ctx, group, 2.95, rearSpineH + 3.2, 0.42, m.trioDarkGranite, 0, 1.8 + (rearSpineH + 3.2) * 0.5, backFz - 0.36, false);
    this.addBox(ctx, group, 2.45, rearSpineH + 2.8, 0.48, m.alNoorCobaltGlass, 0, 1.8 + (rearSpineH + 2.8) * 0.5, backFz - 0.4, false);
    // Iconic horizontal dark navy-blue upper tie-band at top residential floors (forming the T-capital)
    const tieBandY = totalH - 4.45;
    this.addBox(ctx, group, w - 2.6, 2.35, 0.48, m.trioDarkGranite, 0, tieBandY, backFz - 0.38, false);
    this.addBox(ctx, group, w - 3.1, 1.92, 0.54, m.alNoorCobaltGlass, 0, tieBandY, backFz - 0.42, false);
    for (const mx of [-4.6, -2.3, 0, 2.3, 4.6]) {
      this.addBox(ctx, group, 0.12, 2.15, 0.58, m.trioDarkGranite, mx, tieBandY, backFz - 0.44, false);
    }

    // 5. 12 floors of Front (+Z) balconies, Rear (-Z) recessed blush-peach balconies, & Side windows
    for (let fl = 0; fl < 12; fl++) {
      const fy = podH + 2.0 + fl * 3.15;
      // Dark horizontal transom bar across Rear (-Z) central navy column
      if (fy < tieBandY - 0.8) {
        this.addBox(ctx, group, 3.05, 0.24, 0.56, m.trioDarkGranite, 0, fy - 1.15, backFz - 0.42, false);
      }
      for (const side of [-1, 1]) {
        // Front (+Z) balcony stack
        const bx = side * 4.55;
        this.addBox(ctx, group, 3.6, 0.85, 1.35, m.hassaniSalmonStucco, bx, fy - 0.45, hd - 0.45);
        this.addBox(ctx, group, 3.5, 0.62, 0.08, m.alNoorTealBalconyGlass, bx, fy + 0.24, hd + 0.18, false);

        // Rear (-Z) recessed blush-peach balcony pocket (skip upper tie-band floor fl === 10)
        if (fl !== 10) {
          const rbx = side * 4.25;
          this.addBox(ctx, group, 3.55, 1.75, 0.34, m.trioDarkGranite, rbx, fy + 0.05, backFz - 0.34, false);
          this.addBox(ctx, group, 3.25, 1.5, 0.2, m.alGurgWindowBrown, rbx, fy + 0.08, backFz - 0.42, false);
          this.addBox(ctx, group, 3.7, 0.62, 0.62, m.hassaniSalmonStucco, rbx, fy - 0.88, backFz - 0.48);
          this.addBox(ctx, group, 3.55, 0.32, 0.08, m.trioDarkGranite, rbx, fy - 0.42, backFz - 0.74, false);
        }

        const sx = side * (hw - 0.2);
        for (let wz = -15.5; wz <= 15.5; wz += 5.2) {
          this.addBox(ctx, group, 0.22, 1.45, 1.6, m.alGurgWindowBrown, sx, fy, wz, false);
        }
      }
    }

    // Continuous crisp white concrete rear perimeter compound wall along sandy lot + parked sedans
    const rearWallZ = -(hd + 0.35);
    this.addBox(ctx, group, w + 4.4, 2.25, 0.28, m.alNoorWhiteCladding, 0, 1.125, rearWallZ);
    this.addBox(ctx, group, w + 4.6, 0.16, 0.38, m.damasIvoryStucco, 0, 2.32, rearWallZ, false);
    for (let px = -hw - 1.4; px <= hw + 1.4; px += 3.8) {
      this.addBox(ctx, group, 0.36, 2.48, 0.4, m.alNoorWhiteCladding, px, 1.24, rearWallZ, false);
    }
    for (const [cx, variant] of [
      [-3.4, 'sedan_white'],
      [2.6, 'sedan_silver'],
    ] as const) {
      const lotCar = ctx.vehicles.createVehicle(variant);
      lotCar.position.set(cx, 0.04, rearWallZ - 2.45);
      lotCar.rotation.y = 0;
      group.add(lotCar);
    }

    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 0.38, towerH + 0.8, 7.5, m.hassaniSalmonStucco, side * (hw - 0.18), podH + towerH * 0.5 + 0.4, hd - 4.2);
      this.addBox(ctx, group, 0.38, towerH + 0.8, 7.5, m.hassaniSalmonStucco, side * (hw - 0.18), podH + towerH * 0.5 + 0.4, -(hd - 4.2));
    }

    this.addBox(ctx, group, 8.2, 1.6, 15.0, m.rooftopConcrete, 0, totalH + 0.8, -2.0, false);
  }
}
