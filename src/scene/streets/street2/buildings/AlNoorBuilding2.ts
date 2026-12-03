import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { street24LocalToWorld } from '../../street24/centerline';

const AL_NOOR_POS = street24LocalToWorld(19.1, -24.0);

/**
 * Al Noor Building 2 — Street 2 Flagship Hero Landmark (North Avenue).
 * 12-story ivory tile-grid tower with 4 petrol-teal vertical bands, curved balconies,
 * top-floor gridded blue-glass drum conservatories, ochre-black zigzag lobby,
 * and building-owned bilingual canopy signage.
 */
export class AlNoorBuilding2 extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_noor_tower',
    name: 'Al Noor Building 2',
    godotSlug: 'al_noor_tower',
    street: 'street2',
    category: 'building',
    summary:
      '12-story flagship ivory tile-grid tower with vertical petrol-teal bands, curved teal balconies, top-floor gridded blue-glass drum conservatories, silver podium, AL NOOR BUILDING 2 canopy, TO LET sign, and ochre-black zigzag lobby.',
    position: { x: AL_NOOR_POS.x, y: 0, z: AL_NOOR_POS.z },
    rotationY: -0.26,
    bounds: { x: 30, y: 42, z: 20 },
    focusCamera: { x: 64, y: 12.5, z: -32 },
    focusTarget: { x: AL_NOOR_POS.x, y: 16, z: AL_NOOR_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned English & Arabic canopy signs
    const alNoorSignEnMat = ctx.signage.getOrCreate('al_noor_sign_en', {
      width: 512,
      height: 128,
      roughness: 0.32,
      metalness: 0.25,
      draw: (c) => {
        c.fillStyle = '#e8ebef';
        c.fillRect(0, 0, 512, 128);
        c.fillStyle = '#2c3440';
        c.font = '700 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL NOOR BUILDING 2', 256, 68);
      },
    });
    const alNoorSignArMat = ctx.signage.getOrCreate('al_noor_sign_ar', {
      width: 512,
      height: 128,
      roughness: 0.32,
      metalness: 0.25,
      draw: (c) => {
        c.fillStyle = '#e8ebef';
        c.fillRect(0, 0, 512, 128);
        c.fillStyle = '#2c3440';
        c.font = '700 58px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('بناية النور ٢', 256, 66);
      },
    });

    const w = 29;
    const d = 19;
    const podiumH = 5.4;
    const towerH = 34.2;

    // Main cool silver-grey composite panel podium
    this.addBox(ctx, group, w + 1.2, podiumH, d, mats.alNoorSlateBand, 0, podiumH / 2, 0);
    this.addBox(ctx, group, w + 1.6, 0.48, d + 0.4, mats.alNoorWhiteCladding, 0, podiumH + 0.16, 0);

    // Wide dark-granite entrance stair plinth
    for (let s = 0; s < 4; s++) {
      const stepD = 3.2 - s * 0.48;
      const stepW = 11.4 - s * 0.25;
      this.addBox(ctx, group, stepW, 0.22, stepD, mats.trioDarkGranite, 0, 0.11 + s * 0.22, d / 2 + stepD / 2 - 0.1);
    }

    // Recessed glazed entrance lobby + ochre-gold & black zigzag marble accent walls
    this.addBox(ctx, group, 11.4, 3.8, 1.4, mats.trioDarkGranite, 0, 2.7, d / 2 - 0.5, false);
    this.addBox(ctx, group, 4.8, 3.2, 0.18, mats.alNoorCobaltGlass, 0, 2.5, d / 2 - 0.05, false);
    this.addBox(ctx, group, 3.5, 3.85, 0.24, mats.alNoorZigzagMarble, -4.15, 2.8, d / 2 + 0.22, false);
    this.addBox(ctx, group, 3.5, 3.85, 0.24, mats.alNoorZigzagMarble, 4.15, 2.8, d / 2 + 0.22, false);

    // Shiny chrome cylindrical lobby columns
    this.addCylinder(ctx, group, 0.26, 0.28, 3.9, mats.chromeTrim, -3.1, 2.8, d / 2 + 1.55, 16);
    this.addCylinder(ctx, group, 0.26, 0.28, 3.9, mats.chromeTrim, 3.1, 2.8, d / 2 + 1.55, 16);
    for (const hx of [-5.2, 5.2]) {
      this.addBox(ctx, group, 0.08, 0.9, 2.8, mats.chromeTrim, hx, 0.95, d / 2 + 1.5, false);
    }

    // Cantilevered bilingual entrance canopy
    this.addBox(ctx, group, 12.2, 0.88, 2.4, mats.alNoorSlateBand, 0, 4.95, d / 2 + 1.1);
    this.addPlane(ctx, group, 5.6, 0.78, alNoorSignEnMat, -2.95, 4.95, d / 2 + 2.33);
    this.addPlane(ctx, group, 5.6, 0.78, alNoorSignArMat, 2.95, 4.95, d / 2 + 2.33);

    // Flanking left & right basement garage ramp openings + white louver doors
    for (const sx of [-1, 1]) {
      this.addBox(ctx, group, 5.2, 3.4, 0.5, mats.trioDarkGranite, sx * 10.8, 1.7, d / 2 - 0.1, false);
      this.addBox(ctx, group, 2.2, 2.9, 0.16, mats.louverDoor, sx * 7.0, 1.8, d / 2 + 0.08, false);
      this.addBox(ctx, group, 0.3, 1.0, 0.3, mats.barrierRed, sx * 8.2, 0.5, d / 2 + 0.7);
      this.addBox(ctx, group, 4.2, 0.08, 0.08, mats.barrierWhite, sx * 10.6, 0.92, d / 2 + 0.7, false);
    }

    // Upper 11-story warm ivory composite tile-grid tower
    const tw = 24.4;
    const td = 17.4;
    const txOff = 2.2;
    const frontZ = -0.3 + td / 2;

    this.addBox(ctx, group, tw, towerH, td, mats.alNoorTileGrid, txOff, podiumH + towerH / 2, -0.3);

    // Stepped-back pale-grey West residential wing (both Street 24 +z and Amman St -z faces)
    const westWing = new THREE.Group();
    westWing.position.set(-10.8, 0, -2.6);
    this.addBox(ctx, westWing, 9.2, towerH - 0.8, 14.2, mats.alNoorSlateBand, 0, podiumH + (towerH - 0.8) / 2, 0);
    for (let i = 0; i < 10; i++) {
      const wy = podiumH + 1.4 + i * 3.15;
      // Street 24 (+z) face
      this.addBox(ctx, westWing, 3.4, 0.22, 1.1, mats.alNoorWhiteCladding, -1.6, wy - 0.85, 7.35, false);
      this.addBox(ctx, westWing, 3.4, 0.75, 0.14, mats.alNoorTealBand, -1.6, wy - 0.38, 7.86, false);
      this.addBox(ctx, westWing, 2.8, 1.65, 0.2, mats.trioDarkGranite, -1.6, wy + 0.15, 7.05, false);
      for (const wx of [1.4, 3.2]) {
        this.addBox(ctx, westWing, 1.15, 1.25, 0.2, mats.trioBlueGlass, wx, wy + 0.1, 7.12, false);
      }
      // Amman St (-z) face
      this.addBox(ctx, westWing, 3.8, 0.24, 1.1, mats.alNoorWhiteCladding, -1.4, wy - 0.85, -7.35, false);
      this.addBox(ctx, westWing, 3.8, 0.78, 0.14, mats.alNoorTealBand, -1.4, wy - 0.38, -7.86, false);
      this.addBox(ctx, westWing, 3.0, 1.65, 0.22, mats.trioDarkGranite, -1.4, wy + 0.15, -7.05, false);
      for (const wx of [1.6, 3.4]) {
        this.addBox(ctx, westWing, 1.25, 1.35, 0.22, mats.trioBlueGlass, wx, wy + 0.1, -7.12, false);
      }
    }
    group.add(westWing);

    // 4 Full-height deep petrol-teal vertical architectural bands
    const tealXs = [txOff - 10.6, txOff - 4.0, txOff + 4.0, txOff + 10.6];
    for (const gx of tealXs) {
      this.addBox(ctx, group, 1.35, towerH + 1.1, 0.58, mats.alNoorTealBand, gx, podiumH + towerH / 2 + 0.45, frontZ + 0.14);
      this.addBox(ctx, group, 1.35, towerH + 1.1, 0.48, mats.alNoorTealBand, gx, podiumH + towerH / 2 + 0.45, -0.3 - td / 2 - 0.12, false);
    }

    // White "TO LET" leasing signs
    this.addPlane(ctx, group, 1.75, 1.15, mats.alNoorToLetSign, txOff + 3.02, podiumH + 1.45, frontZ + 0.14);
    this.addPlane(ctx, group, 2.6, 1.15, mats.alNoorToLetSign, -8.6, podiumH - 1.15, d / 2 + 0.08);

    // 3 Stacked columns of curved/bowed petrol-teal balconies
    const floors = 10;
    const fH = (towerH - 1.2) / floors;
    const balcCols = [txOff - 7.3, txOff, txOff + 7.3];
    const curvedSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.22, 2.22, 0.24, 16, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );
    const curvedTealGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.15, 2.15, 0.88, 16, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );

    for (let i = 0; i < floors; i++) {
      const y = podiumH + 0.9 + i * fH;
      for (let colIdx = 0; colIdx < balcCols.length; colIdx++) {
        const bx = balcCols[colIdx];
        if (colIdx === 0 && i >= 8) continue;

        this.addBox(ctx, group, 4.3, 2.15, 0.24, mats.trioDarkGranite, bx, y + 1.1, frontZ - 0.02, false);
        const slab = new THREE.Mesh(curvedSlabGeo, mats.alNoorWhiteCladding);
        slab.position.set(bx, y + 0.06, frontZ - 0.75);
        group.add(slab);

        const tealParapet = new THREE.Mesh(curvedTealGeo, mats.alNoorTealBand);
        tealParapet.position.set(bx, y + 0.56, frontZ - 0.75);
        group.add(tealParapet);
      }

      // East flank stacked teal-trimmed balconies
      this.addBox(ctx, group, 1.15, 0.24, 5.2, mats.alNoorWhiteCladding, txOff + tw / 2 + 0.45, y + 0.06, 1.5, false);
      this.addBox(ctx, group, 0.14, 0.84, 5.1, mats.alNoorTealBand, txOff + tw / 2 + 0.98, y + 0.54, 1.5, false);
      this.addBox(ctx, group, 0.22, 1.9, 4.4, mats.trioDarkGranite, txOff + tw / 2 + 0.02, y + 1.05, 1.5, false);
    }

    // Top-floor curved gridded blue-glass drum conservatories
    const drumH = fH * 2.05;
    const drumY = podiumH + 0.9 + 8 * fH + drumH / 2;
    const mainConservatoryGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.55, 2.55, drumH, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    );
    const mainConservatory = new THREE.Mesh(mainConservatoryGeo, mats.alNoorConservatoryGlass);
    mainConservatory.position.set(balcCols[0], drumY, frontZ - 0.65);
    group.add(mainConservatory);

    const trimRingGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.62, 2.62, 0.24, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    );
    for (const ry of [drumY - drumH / 2 + 0.08, drumY + drumH / 2 - 0.08]) {
      const trimRing = new THREE.Mesh(trimRingGeo, mats.alNoorWhiteCladding);
      trimRing.position.set(balcCols[0], ry, frontZ - 0.65);
      group.add(trimRing);
    }

    const eastConservatoryGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.05, 2.05, drumH * 0.92, 18, 1, false, 0, Math.PI),
    );
    const eastConservatory = new THREE.Mesh(eastConservatoryGeo, mats.alNoorConservatoryGlass);
    eastConservatory.position.set(txOff + tw / 2 - 0.1, drumY - 0.15, -2.5);
    group.add(eastConservatory);

    // Stepped warm-ivory rooftop parapet & penthouse
    this.addBox(ctx, group, tw + 0.5, 1.35, td + 0.5, mats.alNoorTileGrid, txOff, podiumH + towerH + 0.65, -0.3);
    this.addBox(ctx, group, 15, 2.4, 10, mats.alNoorSlateBand, txOff, podiumH + towerH + 2.25, -1.2);

    // North (-z) Amman St Facade: stacked curved petrol-teal balconies + corner blue-glass drum
    const northZ = -0.3 - td / 2;
    const northCurvedSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.22, 2.22, 0.24, 16, 1, false, Math.PI * 0.62, Math.PI * 0.76),
    );
    const northCurvedTealGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.15, 2.15, 0.88, 16, 1, false, Math.PI * 0.62, Math.PI * 0.76),
    );
    for (let i = 0; i < floors; i++) {
      const y = podiumH + 0.9 + i * fH;
      for (let colIdx = 0; colIdx < balcCols.length; colIdx++) {
        const bx = balcCols[colIdx];
        if (colIdx === 2 && i >= 8) continue;
        this.addBox(ctx, group, 4.3, 2.15, 0.24, mats.trioDarkGranite, bx, y + 1.1, northZ + 0.02, false);
        const slab = new THREE.Mesh(northCurvedSlabGeo, mats.alNoorWhiteCladding);
        slab.position.set(bx, y + 0.06, northZ + 0.75);
        group.add(slab);
        const rail = new THREE.Mesh(northCurvedTealGeo, mats.alNoorTealBand);
        rail.position.set(bx, y + 0.56, northZ + 0.75);
        group.add(rail);
      }
    }
    const northDrumGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.55, 2.55, drumH, 20, 1, false, Math.PI * 0.55, Math.PI * 0.9),
    );
    const northDrum = new THREE.Mesh(northDrumGeo, mats.alNoorConservatoryGlass);
    northDrum.position.set(balcCols[2], drumY, northZ + 0.65);
    group.add(northDrum);

    // North (-z) Amman St Ground-Floor Retail Strip (East +x to West -x):
    // Chinchaus Restaurant (red) -> Al Noor Building 2 -> Sama Al Khaleej -> Noor Al Mandi (gold/brown) -> Royal Smoking
    const chinchausMat = ctx.signage.getOrCreate('alnoor_chinchaus_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xffd6d6,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fde047';
        c.lineWidth = 4;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#ffffff';
        c.font = '900 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('CHINCHAUS', cw / 2, 48);
        c.fillStyle = '#fde047';
        c.font = '700 28px sans-serif';
        c.fillText('RESTAURANT  مطعم تشينشاوس', cw / 2, 92);
      },
    });
    const noorAlMandiMat = ctx.signage.getOrCreate('alnoor_noor_al_mandi_sign', {
      width: 640,
      height: 128,
      emissiveColor: 0xffe8b6,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        c.fillStyle = '#451a03';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 5;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#fcd34d';
        c.font = '700 36px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('مطعم نور المندي', cw / 2, 44);
        c.fillStyle = '#fef3c7';
        c.font = '900 34px sans-serif';
        c.fillText('NOOR AL MANDI RESTAURANT', cw / 2, 92);
      },
    });
    const royalSmokingMat = ctx.signage.getOrCreate('alnoor_royal_smoking_sign', {
      width: 384,
      height: 128,
      emissiveColor: 0xfff0c4,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#eab308';
        c.lineWidth = 5;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#facc15';
        c.font = '900 36px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ROYAL SMOKING', cw / 2, 64);
      },
    });

    const northPodZ = -d / 2 - 0.08;
    // Chinchaus Restaurant (+x East / Viewer Left)
    this.addPlane(ctx, group, 7.6, 1.45, chinchausMat, 10.6, 4.35, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 7.0, 3.0, 0.22, mats.palmInteriorGlow, 10.6, 1.75, northPodZ + 0.06, false);
    // Center Al Noor Building 2 Amman St canopy
    this.addPlane(ctx, group, 5.2, 1.05, alNoorSignEnMat, 3.4, 4.35, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 4.6, 3.0, 0.22, mats.alNoorCobaltGlass, 3.4, 1.75, northPodZ + 0.06, false);
    // Noor Al Mandi Restaurant (Center-West)
    this.addPlane(ctx, group, 8.6, 1.45, noorAlMandiMat, -4.0, 4.35, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 8.0, 3.0, 0.22, mats.palmInteriorGlow, -4.0, 1.75, northPodZ + 0.06, false);
    // Royal Smoking (Far West / Viewer Right -x)
    this.addPlane(ctx, group, 5.4, 1.45, royalSmokingMat, -11.6, 4.35, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 4.8, 3.0, 0.22, mats.trioDarkGranite, -11.6, 1.75, northPodZ + 0.06, false);
  }
}
