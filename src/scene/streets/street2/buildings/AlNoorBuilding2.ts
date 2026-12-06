import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { street24LocalToWorld } from '../../street24/centerline';

const AL_NOOR_POS = street24LocalToWorld(19.1, -24.0);

/**
 * Al Noor Building 2 — Street 2 Flagship Hero Landmark (North Avenue / Street 24).
 * Modeled directly from reference photography:
 * - 12-story white & cool-silver banded square ACP tile-grid tower with 4 petrol-teal vertical pilasters & bevelled crown fins
 * - West main bay: 9 curved white-slab balconies with translucent seafoam-teal glass balustrades + double-height 4x5 gridded blue-glass conservatory drum
 * - Center & East main bays: 10 recessed shaded loggias with curved dark charcoal-slate composite parapets & crisp white slab trims
 * - Dual stepped-back West residential wings (light silver-white inner wing + deep-recessed slate rear balcony wing)
 * - 4-portal silver-grey ACP ground podium along Street 24 ("TO LET" service portals, "AL NOOR BUILDING 2", "بناية النور ٢", west garage ramp & rooftop AC bank)
 */
export class AlNoorBuilding2 extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_noor_tower',
    name: 'Al Noor Building 2',
    godotSlug: 'al_noor_tower',
    street: 'street2',
    category: 'building',
    summary:
      '12-story flagship white-and-silver ACP tile-grid tower with 4 petrol-teal pilasters, teal-glass west balconies, dark-slate curved central/east loggias, top-floor 4x5 gridded blue-glass drum conservatories, dual stepped west wings, and 4-portal silver AL NOOR BUILDING 2 podium.',
    position: { x: AL_NOOR_POS.x, y: 0, z: AL_NOOR_POS.z },
    rotationY: -0.26,
    bounds: { x: 30, y: 42, z: 20 },
    focusCamera: { x: 64, y: 12.5, z: -32 },
    focusTarget: { x: AL_NOOR_POS.x, y: 16, z: AL_NOOR_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned English & Arabic silver-grey ACP canopy signs
    const alNoorSignEnMat = ctx.signage.getOrCreate('al_noor_sign_en', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.28,
      draw: (c) => {
        c.fillStyle = '#cfd5dc';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#9aa3ae';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 504, 120);
        c.fillStyle = '#1f2630';
        c.font = '800 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL NOOR BUILDING 2', 256, 68);
      },
    });
    const alNoorSignArMat = ctx.signage.getOrCreate('al_noor_sign_ar', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.28,
      draw: (c) => {
        c.fillStyle = '#cfd5dc';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#9aa3ae';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 504, 120);
        c.fillStyle = '#1f2630';
        c.font = '800 54px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('بناية النور ٢', 256, 66);
      },
    });

    const w = 29.0;
    const d = 19.0;
    const podiumH = 5.2;
    const towerH = 34.4;
    const podFrontZ = d / 2;

    // 1. Ground-Floor 4-Portal Silver-Grey ACP Podium (Street 24 +Z elevation, matching IMG_155706)
    this.addBox(ctx, group, w + 0.8, podiumH, d, mats.silverCompositeGrid, 0, podiumH / 2, 0);
    this.addBox(ctx, group, w + 1.1, 0.32, d + 0.3, mats.alNoorWhiteCladding, 0, podiumH + 0.14, 0);
    this.addBox(ctx, group, w + 0.4, 0.14, d - 0.4, mats.rooftopConcrete, 0, podiumH + 0.31, 0, false);

    // Helper for the 4 projecting silver-grey ACP street portals along Street 24
    const addSilverPortal = (cx: number, pw: number, depthOut: number) => {
      const zFace = podFrontZ + depthOut;
      // Left & right portal piers
      this.addBox(ctx, group, 0.72, podiumH, depthOut + 0.35, mats.silverCompositeGrid, cx - pw / 2 + 0.36, podiumH / 2, podFrontZ + depthOut / 2 - 0.1);
      this.addBox(ctx, group, 0.72, podiumH, depthOut + 0.35, mats.silverCompositeGrid, cx + pw / 2 - 0.36, podiumH / 2, podFrontZ + depthOut / 2 - 0.1);
      // Deep top fascia lintel & white coping
      this.addBox(ctx, group, pw, 1.25, depthOut + 0.38, mats.silverCompositeGrid, cx, podiumH - 0.62, podFrontZ + depthOut / 2 - 0.1);
      this.addBox(ctx, group, pw + 0.16, 0.18, depthOut + 0.46, mats.alNoorWhiteCladding, cx, podiumH + 0.06, podFrontZ + depthOut / 2 - 0.08);
      return zFace;
    };

    // Portal 1 (Far-West, x = -10.8): TO LET fascia + white paneled utility doors + open garage bay
    const p1Z = addSilverPortal(-10.8, 7.2, 1.35);
    this.addPlane(ctx, group, 2.0, 0.85, mats.alNoorToLetSign, -10.8, podiumH - 0.62, p1Z + 0.12);
    this.addBox(ctx, group, 3.1, 3.3, 0.24, mats.louverDoor, -12.1, 1.75, podFrontZ + 0.55, false);
    this.addBox(ctx, group, 2.6, 3.4, 0.55, mats.trioDarkGranite, -8.9, 1.7, podFrontZ + 0.15, false);
    // West compound retaining wall & rooftop split-AC outdoor condenser bank (IMG_155706 & IMG_155709)
    this.addBox(ctx, group, 0.45, 3.2, 8.6, mats.alNoorWhiteCladding, -14.6, 1.6, podFrontZ - 3.0);
    for (const acX of [-13.2, -11.8, -10.4, -9.0]) {
      this.addBox(ctx, group, 0.92, 0.68, 0.38, mats.acCondenserUnit, acX, podiumH + 0.66, podFrontZ + 0.35, false);
    }

    // Portal 2 (Center-West Main Lobby, x = -3.1): AL NOOR BUILDING 2 projecting canopy + recessed lobby
    const p2Z = addSilverPortal(-3.1, 7.0, 1.85);
    this.addPlane(ctx, group, 5.8, 0.82, alNoorSignEnMat, -3.1, podiumH - 0.62, p2Z + 0.12);
    this.addBox(ctx, group, 5.6, 3.7, 1.2, mats.trioDarkGranite, -3.1, 1.9, podFrontZ - 0.35, false);
    this.addBox(ctx, group, 3.4, 3.1, 0.18, mats.alNoorCobaltGlass, -3.1, 1.75, podFrontZ + 0.05, false);
    this.addBox(ctx, group, 1.6, 3.6, 0.2, mats.alNoorZigzagMarble, -5.3, 1.9, podFrontZ + 0.35, false);
    for (let s = 0; s < 3; s++) {
      this.addBox(ctx, group, 5.4 - s * 0.2, 0.16, 1.5 - s * 0.35, mats.trioDarkGranite, -3.1, 0.08 + s * 0.16, podFrontZ + 0.85 - s * 0.18);
    }
    // Lush green lobby entrance shrub planter at center pier (IMG_155706)
    this.addBox(ctx, group, 1.35, 0.52, 0.95, mats.alNoorWhiteCladding, 0.45, 0.26, podFrontZ + 1.25, false);
    this.addBox(ctx, group, 1.15, 0.78, 0.78, mats.treeFoliageLight, 0.45, 0.82, podFrontZ + 1.25, false);

    // Portal 3 (Center-East Arabic Canopy, x = +4.1): بناية النور ٢ + warm lit interior recess
    const p3Z = addSilverPortal(4.1, 6.8, 1.85);
    this.addPlane(ctx, group, 5.4, 0.82, alNoorSignArMat, 4.1, podiumH - 0.62, p3Z + 0.12);
    this.addBox(ctx, group, 5.2, 3.6, 1.0, mats.trioDarkGranite, 4.1, 1.85, podFrontZ - 0.25, false);
    this.addBox(ctx, group, 3.8, 3.0, 0.2, mats.palmInteriorGlow, 4.1, 1.7, podFrontZ + 0.08, false);
    this.addBox(ctx, group, 1.6, 3.6, 0.2, mats.alNoorZigzagMarble, 6.3, 1.9, podFrontZ + 0.35, false);

    // Portal 4 (Far-East Service Portal, x = +11.1): TO LET fascia + white paneled service doors
    const p4Z = addSilverPortal(11.1, 6.6, 1.35);
    this.addPlane(ctx, group, 1.95, 0.82, mats.alNoorToLetSign, 11.1, podiumH - 0.62, p4Z + 0.12);
    this.addBox(ctx, group, 3.2, 3.25, 0.22, mats.louverDoor, 11.6, 1.72, podFrontZ + 0.55, false);
    this.addBox(ctx, group, 1.9, 3.3, 0.45, mats.trioDarkGranite, 8.9, 1.7, podFrontZ + 0.2, false);

    // 2. Main 11-Story White & Cool-Silver Banded ACP Tile-Grid Tower Shaft
    const tw = 23.6;
    const td = 17.2;
    const txOff = 2.5;
    const frontZ = -0.3 + td / 2;

    this.addBox(ctx, group, tw, towerH, td, mats.alNoorTileGrid, txOff, podiumH + towerH / 2, -0.3);

    // 3. Dual Stepped-Back West Residential Wings (matching IMG_155706 & IMG_155709)
    // 3A. Inner stepped-back cool silver-grey ACP wing (punched casement column + deep shaded apartment loggias)
    const innerWestWing = new THREE.Group();
    innerWestWing.position.set(-10.8, 0, -2.2);
    const wingH = towerH - 0.6;
    this.addBox(ctx, innerWestWing, 6.4, wingH, 13.8, mats.silverCompositeGrid, 0, podiumH + wingH / 2, 0);
    // Continuous dark shaded recessed balcony channel on left of inner west wing
    this.addBox(ctx, innerWestWing, 2.75, wingH - 1.2, 0.45, mats.trioDarkGranite, -1.3, podiumH + wingH / 2, 6.72, false);
    for (let i = 0; i < 10; i++) {
      const wy = podiumH + 1.55 + i * 3.18;
      // Street 24 (+z) shaded recessed loggia with warm bronze sliding door + dark parapet + right casement window
      this.addBox(ctx, innerWestWing, 2.25, 1.85, 0.16, mats.alGurgWindowBrown, -1.3, wy + 0.12, 6.86, false);
      this.addBox(ctx, innerWestWing, 2.85, 0.24, 0.86, mats.alNoorWhiteCladding, -1.3, wy - 0.92, 7.05, false);
      this.addBox(ctx, innerWestWing, 2.78, 0.84, 0.12, mats.alNoorDarkSlateParapet, -1.3, wy - 0.4, 7.42, false);
      this.addBox(ctx, innerWestWing, 1.32, 1.32, 0.2, mats.trioBlueGlass, 1.55, wy + 0.12, 6.92, false);
      // Amman St (-z) face
      this.addBox(ctx, innerWestWing, 2.85, 0.24, 0.86, mats.alNoorWhiteCladding, -1.3, wy - 0.92, -7.05, false);
      this.addBox(ctx, innerWestWing, 2.78, 0.84, 0.12, mats.alNoorTealBand, -1.3, wy - 0.4, -7.42, false);
      this.addBox(ctx, innerWestWing, 1.32, 1.32, 0.2, mats.trioBlueGlass, 1.55, wy + 0.12, -6.92, false);
    }
    group.add(innerWestWing);

    // 3B. Outer deep-recessed cool-slate rear wing with dark-slate stacked balconies (IMG_155706 left edge)
    const outerWestWing = new THREE.Group();
    outerWestWing.position.set(-14.2, 0, -4.6);
    const rearWingH = towerH - 1.4;
    this.addBox(ctx, outerWestWing, 4.6, rearWingH, 10.6, mats.silverCompositeGrid, 0, podiumH + rearWingH / 2, 0);
    for (let i = 0; i < 10; i++) {
      const wy = podiumH + 1.55 + i * 3.12;
      this.addBox(ctx, outerWestWing, 3.0, 0.22, 0.95, mats.alNoorWhiteCladding, -0.2, wy - 0.9, 5.55, false);
      this.addBox(ctx, outerWestWing, 2.9, 0.86, 0.14, mats.alNoorDarkSlateParapet, -0.2, wy - 0.38, 5.98, false);
      this.addBox(ctx, outerWestWing, 2.5, 1.75, 0.2, mats.trioDarkGranite, -0.2, wy + 0.12, 5.26, false);
    }
    group.add(outerWestWing);

    // 4. Four Full-Height Petrol-Teal Vertical ACP Pilasters + Angled Bevel Parapet Fin Caps
    const tealXs = [txOff - 10.4, txOff - 3.8, txOff + 3.8, txOff + 10.4];
    for (const gx of tealXs) {
      this.addBox(ctx, group, 1.28, towerH + 1.35, 0.62, mats.alNoorTealBand, gx, podiumH + towerH / 2 + 0.58, frontZ + 0.16);
      this.addBox(ctx, group, 1.44, 0.55, 0.78, mats.alNoorTealBand, gx, podiumH + towerH + 1.35, frontZ + 0.22, false);
      this.addBox(ctx, group, 1.28, towerH + 1.25, 0.52, mats.alNoorTealBand, gx, podiumH + towerH / 2 + 0.52, -0.3 - td / 2 - 0.14, false);
    }

    // First-floor "TO LET" leasing plaque on center-right white spandrel pier (exact spot in IMG_155706)
    this.addPlane(ctx, group, 1.85, 1.18, mats.alNoorToLetSign, txOff + 2.85, podiumH + 1.55, frontZ + 0.12);

    // 5. Three Distinct Stacked Balcony Columns on South (+Z Street 24) Facade
    const floors = 10;
    const fH = (towerH - 1.2) / floors;
    const balcCols = [txOff - 7.1, txOff, txOff + 7.1];

    // Full-height shaded recessed loggia backing channels for Center & East columns (eliminates bright wall gaps between curved balconies, IMG_155706)
    for (const rcx of [balcCols[1], balcCols[2]]) {
      this.addBox(ctx, group, 4.95, towerH - 0.8, 0.36, mats.trioDarkGranite, rcx, podiumH + towerH / 2 - 0.2, frontZ - 0.12, false);
    }

    const curvedSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.26, 2.26, 0.24, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );
    const curvedCopingGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.23, 2.23, 0.11, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );
    const curvedParapetGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.18, 2.18, 0.88, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );

    for (let i = 0; i < floors; i++) {
      const y = podiumH + 0.92 + i * fH;
      for (let colIdx = 0; colIdx < balcCols.length; colIdx++) {
        const bx = balcCols[colIdx];
        // West bay top 2 floors are occupied by the double-height curved blue-glass conservatory drum
        if (colIdx === 0 && i >= 8) continue;

        // Deep shaded balcony recess + glazed apartment sliding doors
        this.addBox(ctx, group, 4.35, 2.35, 0.42, mats.trioDarkGranite, bx, y + 1.16, frontZ - 0.14, false);
        this.addBox(ctx, group, 3.4, 2.0, 0.16, mats.trioBlueGlass, bx, y + 1.12, frontZ + 0.02, false);

        const slab = new THREE.Mesh(curvedSlabGeo, mats.alNoorWhiteCladding);
        slab.position.set(bx, y + 0.06, frontZ - 0.72);
        group.add(slab);

        // West bay uses seafoam-teal glass balustrade with white vertical mullions; Center & East bays use dark charcoal-slate curved spandrels
        const parapetMat =
          colIdx === 0 ? mats.alNoorTealBalconyGlass : mats.alNoorDarkSlateParapet;
        const parapet = new THREE.Mesh(curvedParapetGeo, parapetMat);
        parapet.position.set(bx, y + 0.58, frontZ - 0.72);
        group.add(parapet);

        const topRail = new THREE.Mesh(curvedCopingGeo, mats.alNoorWhiteCladding);
        topRail.position.set(bx, y + 1.05, frontZ - 0.72);
        group.add(topRail);
      }

      // East flank (+X facing open lot & Dar Al Sahil, IMG_155703 & IMG_155706) stacked cantilevered balconies
      if (i < 8) {
        this.addBox(ctx, group, 1.25, 0.24, 5.4, mats.alNoorWhiteCladding, txOff + tw / 2 + 0.5, y + 0.06, 1.4, false);
        this.addBox(ctx, group, 0.14, 0.88, 5.3, mats.alNoorTealBalconyGlass, txOff + tw / 2 + 1.06, y + 0.58, 1.4, false);
        this.addBox(ctx, group, 0.22, 2.0, 4.5, mats.trioBlueGlass, txOff + tw / 2 + 0.02, y + 1.1, 1.4, false);
      }
    }

    // 6. Top-Floor Double-Height Curved 4x5 Gridded Blue-Glass Drum Conservatories (IMG_155706)
    const drumH = fH * 2.06;
    const drumY = podiumH + 0.92 + 8 * fH + drumH / 2;
    const mainConservatoryGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.58, 2.58, drumH, 22, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    );
    const mainConservatory = new THREE.Mesh(mainConservatoryGeo, mats.alNoorConservatoryGlass);
    mainConservatory.position.set(balcCols[0], drumY, frontZ - 0.64);
    group.add(mainConservatory);

    const trimRingGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.65, 2.65, 0.24, 22, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    );
    for (const ry of [drumY - drumH / 2 + 0.08, drumY, drumY + drumH / 2 - 0.08]) {
      const trimRing = new THREE.Mesh(trimRingGeo, mats.alNoorWhiteCladding);
      trimRing.scale.set(1, ry === drumY ? 0.55 : 1, 1);
      trimRing.position.set(balcCols[0], ry, frontZ - 0.64);
      group.add(trimRing);
    }

    const eastConservatoryGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.08, 2.08, drumH * 0.94, 18, 1, false, 0, Math.PI),
    );
    const eastConservatory = new THREE.Mesh(eastConservatoryGeo, mats.alNoorConservatoryGlass);
    eastConservatory.position.set(txOff + tw / 2 - 0.08, drumY - 0.12, 1.4);
    group.add(eastConservatory);

    // 7. Stepped White/Silver Rooftop Parapet, Waterproofed Deck & Mechanical Penthouse
    const roofTopY = podiumH + towerH;
    this.addBox(ctx, group, tw + 0.55, 1.35, td + 0.55, mats.alNoorWhiteCladding, txOff, roofTopY + 0.68, -0.3);
    this.addBox(ctx, group, tw - 0.3, 0.16, td - 0.3, mats.rooftopConcrete, txOff, roofTopY + 1.36, -0.3, false);
    this.addBox(ctx, group, 14.8, 2.5, 9.8, mats.silverCompositeGrid, txOff + 0.5, roofTopY + 2.45, -1.2);
    for (const acX of [txOff - 5.2, txOff - 3.6, txOff + 6.4, txOff + 8.0]) {
      this.addBox(ctx, group, 0.95, 0.72, 0.42, mats.acCondenserUnit, acX, roofTopY + 1.78, 4.6, false);
    }

    // 8. North (-Z) Amman St Facade: Stacked Curved Balconies + Corner Blue-Glass Conservatory Drum
    const northZ = -0.3 - td / 2;
    const northCurvedSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.26, 2.26, 0.24, 18, 1, false, Math.PI * 0.62, Math.PI * 0.76),
    );
    const northCurvedParapetGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.18, 2.18, 0.88, 18, 1, false, Math.PI * 0.62, Math.PI * 0.76),
    );
    for (let i = 0; i < floors; i++) {
      const y = podiumH + 0.92 + i * fH;
      for (let colIdx = 0; colIdx < balcCols.length; colIdx++) {
        const bx = balcCols[colIdx];
        if (colIdx === 2 && i >= 8) continue;
        this.addBox(ctx, group, 4.35, 2.2, 0.32, mats.trioDarkGranite, bx, y + 1.12, northZ + 0.08, false);
        const slab = new THREE.Mesh(northCurvedSlabGeo, mats.alNoorWhiteCladding);
        slab.position.set(bx, y + 0.06, northZ + 0.72);
        group.add(slab);
        const rail = new THREE.Mesh(
          northCurvedParapetGeo,
          colIdx === 2 ? mats.alNoorTealBalconyGlass : mats.alNoorDarkSlateParapet,
        );
        rail.position.set(bx, y + 0.58, northZ + 0.72);
        group.add(rail);
      }
    }
    const northDrumGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.58, 2.58, drumH, 22, 1, false, Math.PI * 0.55, Math.PI * 0.9),
    );
    const northDrum = new THREE.Mesh(northDrumGeo, mats.alNoorConservatoryGlass);
    northDrum.position.set(balcCols[2], drumY, northZ + 0.64);
    group.add(northDrum);

    // 9. North (-Z) Amman St Ground-Floor Retail Strip:
    // Chinchaus Restaurant (red) -> Al Noor Building 2 -> Noor Al Mandi (gold/brown) -> Royal Smoking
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
    this.addPlane(ctx, group, 7.6, 1.45, chinchausMat, 10.6, 4.25, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 7.0, 3.0, 0.22, mats.palmInteriorGlow, 10.6, 1.75, northPodZ + 0.06, false);

    this.addPlane(ctx, group, 5.2, 1.05, alNoorSignEnMat, 3.4, 4.25, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 4.6, 3.0, 0.22, mats.alNoorCobaltGlass, 3.4, 1.75, northPodZ + 0.06, false);

    this.addPlane(ctx, group, 8.6, 1.45, noorAlMandiMat, -4.0, 4.25, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 8.0, 3.0, 0.22, mats.palmInteriorGlow, -4.0, 1.75, northPodZ + 0.06, false);

    this.addPlane(ctx, group, 5.4, 1.45, royalSmokingMat, -11.6, 4.25, northPodZ - 0.05, Math.PI);
    this.addBox(ctx, group, 4.8, 3.0, 0.22, mats.trioDarkGranite, -11.6, 1.75, northPodZ + 0.06, false);
  }
}
