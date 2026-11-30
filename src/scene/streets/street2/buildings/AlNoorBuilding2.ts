import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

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
    position: { x: 74, y: 0, z: -67 },
    rotationY: -0.26,
    bounds: { x: 30, y: 42, z: 20 },
    focusCamera: { x: 64, y: 12.5, z: -26 },
    focusTarget: { x: 74, y: 16, z: -67 },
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

    // Stepped-back pale-grey West residential wing
    const westWing = new THREE.Group();
    westWing.position.set(-10.8, 0, -2.6);
    this.addBox(ctx, westWing, 9.2, towerH - 0.8, 14.2, mats.alNoorSlateBand, 0, podiumH + (towerH - 0.8) / 2, 0);
    for (let i = 0; i < 10; i++) {
      const wy = podiumH + 1.4 + i * 3.15;
      this.addBox(ctx, westWing, 3.4, 0.22, 1.1, mats.alNoorWhiteCladding, -1.6, wy - 0.85, 7.35, false);
      this.addBox(ctx, westWing, 3.4, 0.75, 0.14, mats.alNoorTealBand, -1.6, wy - 0.38, 7.86, false);
      this.addBox(ctx, westWing, 2.8, 1.65, 0.2, mats.trioDarkGranite, -1.6, wy + 0.15, 7.05, false);
      for (const wx of [1.4, 3.2]) {
        this.addBox(ctx, westWing, 1.15, 1.25, 0.2, mats.trioBlueGlass, wx, wy + 0.1, 7.12, false);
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
  }
}
