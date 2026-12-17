import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Jawaher Mosaic Tower ("جواهر") — Street 33 West Side (South of the sandy lot).
 *
 * Built natively at 1:1 true real-world meters on its verified 38.26m × 18.86m OSM footprint:
 * - Speckled grey-granite Street 33 podium with horizontal maroon stone reveal bands,
 *   SS - 7277 louvered DEWA doors, "TO LET 050 860 1373", address plaque "8", recessed entry,
 *   open ground-floor undercroft with perimeter sand-beige compound wall on North lot,
 *   and South alley parking boom barrier + ENTRY sign + dual-arm CCTV post
 * - G + 13 stories (44.8m tall) in warm golden-ochre stucco
 * - Signature Street 33 Moorish twin-arch cantilevered overhang bay ("جواهر" / JAWAHER)
 *   projecting +1.75m past the podium with Islamic geometric star-mosaic spandrel frieze,
 *   twisted blue/white barber-pole mini-columns, maroon diagonal-lattice grilles, and
 *   continuous vertical cobalt-blue stairwell curtain glass
 * - Long 38.26m North & South elevations framed by full-height Arabesque mosaic panels,
 *   three stacked cantilevered Moorish arched balcony columns, and rooftop mosaic cornice.
 */
export class JawaherTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'jawaher_tower',
    name: 'Jawaher Mosaic Tower',
    godotSlug: 'jawaher_mosaic_tower',
    street: 'street1',
    category: 'building',
    summary:
      'True 1:1 G+13 golden-ochre Arabesque tower ("جواهر") on its 38.26m × 18.86m OSM footprint with striped grey-granite podium, overhanging Moorish twin-arch mosaic bay, full-height Islamic tile panels, and scalloped side balconies.',
    position: { x: -37.98, y: 0, z: 58.48 },
    rotationY: -6.337,
    bounds: { x: 38.26, y: 44.8, z: 18.86 },
    focusCamera: { x: 6, y: 16, z: 78 },
    focusTarget: { x: -32, y: 18, z: 58 },
  };

  /** Builds a multi-arch Moorish balcony module projecting along +Z from z=0 out to z=proj. */
  private addMoorishArchedBalcony(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    w: number,
    proj: number,
    archCount: number,
    yFloor: number,
    wallMat: THREE.Material,
    grilleMat: THREE.Material,
    barberPoleMat: THREE.Material | null,
    glassMat: THREE.Material,
    includeUpperCanopy = true,
  ): void {
    const hw = w * 0.5;
    // Balcony solid lower spandrel apron + slab (0.98m tall)
    this.addBox(ctx, parent, w, 0.96, proj, wallMat, 0, yFloor + 0.48, proj * 0.5);

    const bayW = w / archCount;
    const pierW = Math.min(0.42, bayW * 0.22);
    const openW = bayW - pierW;

    // Arch jamb piers + horseshoe top spandrel bar + diagonal iron lattice openings
    for (let i = 0; i <= archCount; i++) {
      const px = -hw + i * bayW;
      const pw = i === 0 || i === archCount ? pierW * 0.85 : pierW;
      const adjX = i === 0 ? px + pw * 0.5 : i === archCount ? px - pw * 0.5 : px;
      this.addBox(ctx, parent, pw, 1.55, 0.34, wallMat, adjX, yFloor + 1.72, proj - 0.17, false);
      if (barberPoleMat && i > 0 && i < archCount) {
        this.addCylinder(ctx, parent, 0.085, 0.085, 1.25, barberPoleMat, adjX, yFloor + 1.65, proj - 0.05, 10, false);
      }
    }

    for (let i = 0; i < archCount; i++) {
      const cx = -hw + (i + 0.5) * bayW;
      // Diagonal iron lattice railing infill
      this.addBox(ctx, parent, openW, 0.92, 0.06, grilleMat, cx, yFloor + 1.38, proj - 0.12, false);
      if (includeUpperCanopy) {
        // Scalloped Moorish arched spandrel apron above openings
        this.addBox(ctx, parent, openW + 0.06, 0.48, 0.34, wallMat, cx, yFloor + 2.38, proj - 0.17, false);
        // Quarter-arch corner spandrel fillets creating authentic curved Moorish arch silhouette
        this.addBox(ctx, parent, openW * 0.26, 0.28, 0.32, wallMat, cx - openW * 0.37, yFloor + 2.08, proj - 0.17, false);
        this.addBox(ctx, parent, openW * 0.26, 0.28, 0.32, wallMat, cx + openW * 0.37, yFloor + 2.08, proj - 0.17, false);
      }
    }

    // Side return parapet walls + blue glass sliding balcony doors inside alcove
    this.addBox(ctx, parent, 0.22, 1.25, proj, wallMat, -hw + 0.11, yFloor + 1.48, proj * 0.5, false);
    this.addBox(ctx, parent, 0.22, 1.25, proj, wallMat, hw - 0.11, yFloor + 1.48, proj * 0.5, false);
    this.addBox(ctx, parent, w - 0.5, 1.92, 0.16, glassMat, 0, yFloor + 1.88, 0.06, false);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned speckled grey-granite podium texture
    const graniteMat = ctx.signage.getOrCreate('jawaher_grey_granite', {
      width: 256,
      height: 256,
      roughness: 0.44,
      metalness: 0.1,
      repeatX: 4,
      repeatY: 2,
      draw: (c, w, h) => {
        c.fillStyle = '#92969a';
        c.fillRect(0, 0, w, h);
        let seed = 881;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        for (let i = 0; i < 3200; i++) {
          const x = rand() * w;
          const y = rand() * h;
          const sz = 1 + rand() * 2.2;
          const t = rand();
          c.fillStyle = t < 0.35 ? '#4f5358' : t < 0.72 ? '#adb1b6' : '#cccfd4';
          c.fillRect(x, y, sz, sz);
        }
      },
    });

    const maroonBandMat = ctx.signage.getOrCreate('jawaher_maroon_reveal', {
      width: 64,
      height: 64,
      roughness: 0.5,
      draw: (c, w, h) => {
        c.fillStyle = '#6c3835';
        c.fillRect(0, 0, w, h);
      },
    });

    // Warm golden-ochre weathered yellow sand stucco
    const ochreStuccoMat = ctx.signage.getOrCreate('jawaher_ochre_stucco', {
      width: 256,
      height: 256,
      roughness: 0.84,
      metalness: 0.02,
      repeatX: 4,
      repeatY: 8,
      draw: (c, w, h) => {
        c.fillStyle = '#dec07d';
        c.fillRect(0, 0, w, h);
        let seed = 311;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        for (let i = 0; i < 2400; i++) {
          c.fillStyle = rand() > 0.5 ? 'rgba(255,244,214,0.09)' : 'rgba(158,125,68,0.09)';
          c.fillRect(rand() * w, rand() * h, 3, 3);
        }
      },
    });

    // Off-white warm limestone stucco for the Moorish "جواهر" center overhang bay
    const ivoryArchMat = ctx.signage.getOrCreate('jawaher_ivory_arch', {
      width: 128,
      height: 128,
      roughness: 0.78,
      draw: (c, w, h) => {
        c.fillStyle = '#efe2c6';
        c.fillRect(0, 0, w, h);
      },
    });

    // Ornate multi-color geometric Islamic star-and-rosette mosaic frieze under Street 33 overhang
    const archMosaicMat = ctx.signage.getOrCreate('jawaher_arch_mosaic', {
      width: 512,
      height: 192,
      roughness: 0.36,
      metalness: 0.14,
      draw: (c, w, h) => {
        c.fillStyle = '#f5edd9';
        c.fillRect(0, 0, w, h);
        // Intricate blue, emerald green, and gold-ochre geometric border + 12-point star medallions
        c.strokeStyle = '#254372';
        c.lineWidth = 6;
        c.strokeRect(8, 8, w - 16, h - 16);
        for (const cx of [w * 0.18, w * 0.5, w * 0.82]) {
          const cy = h * 0.48;
          for (let r = 0; r < 12; r++) {
            c.save();
            c.translate(cx, cy);
            c.rotate((r * Math.PI) / 6);
            c.fillStyle = r % 3 === 0 ? '#244577' : r % 3 === 1 ? '#2e6f56' : '#d19c3e';
            c.fillRect(-10, -56, 20, 44);
            c.restore();
          }
          c.fillStyle = '#f5edd9';
          c.beginPath();
          c.arc(cx, cy, 20, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#244577';
          c.beginPath();
          c.arc(cx, cy, 11, 0, Math.PI * 2);
          c.fill();
        }
      },
    });

    // Full-height vertical Arabesque floral/geometric panel framing outer long edges
    const arabesqueStripMat = ctx.signage.getOrCreate('jawaher_arabesque_strip', {
      width: 192,
      height: 1024,
      roughness: 0.45,
      metalness: 0.1,
      draw: (c, w, h) => {
        c.fillStyle = '#ede0be';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#6c7c8e';
        c.lineWidth = 6;
        c.strokeRect(10, 10, w - 20, h - 20);
        c.strokeRect(20, 20, w - 40, h - 40);
        // Repeating geometric Arabesque rosette scroll medallions down the vertical panel
        for (let y = 76; y < h - 40; y += 116) {
          c.strokeStyle = '#2d4b75';
          c.lineWidth = 5;
          c.beginPath();
          c.arc(w / 2, y, 42, 0, Math.PI * 2);
          c.stroke();
          for (let a = 0; a < 8; a++) {
            c.save();
            c.translate(w / 2, y);
            c.rotate((a * Math.PI) / 4);
            c.fillStyle = a % 2 === 0 ? '#315780' : '#407358';
            c.fillRect(-7, -36, 14, 22);
            c.restore();
          }
          c.fillStyle = '#d39e43';
          c.beginPath();
          c.arc(w / 2, y, 12, 0, Math.PI * 2);
          c.fill();
        }
      },
    });

    // Maroon/brown diagonal iron lattice filigree grille (alpha-tested crisp cutout!)
    const ironGrilleMat = ctx.signage.getOrCreate('jawaher_iron_grille', {
      width: 128,
      height: 128,
      roughness: 0.55,
      metalness: 0.35,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.strokeStyle = '#5c2623';
        c.lineWidth = 8;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.lineWidth = 6;
        for (let d = -h; d < w + h; d += 26) {
          c.beginPath();
          c.moveTo(d, 0);
          c.lineTo(d + h, h);
          c.stroke();
          c.beginPath();
          c.moveTo(d, h);
          c.lineTo(d + h, 0);
          c.stroke();
        }
      },
    });

    // Blue & white spiral barber-pole column material
    const barberPoleMat = ctx.signage.getOrCreate('jawaher_barber_pole', {
      width: 128,
      height: 128,
      roughness: 0.3,
      metalness: 0.25,
      draw: (c, w, h) => {
        c.fillStyle = '#f2f4f7';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#24467c';
        for (let y = -w; y < h + w; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(w, y + w * 0.6);
          c.lineTo(w, y + w * 0.6 + 14);
          c.lineTo(0, y + 14);
          c.closePath();
          c.fill();
        }
      },
    });

    // Chrome Arabic "جواهر" + "JAWAHER" facade title sign
    const jawaherSignMat = ctx.signage.getOrCreate('jawaher_arabic_title', {
      width: 512,
      height: 128,
      roughness: 0.28,
      metalness: 0.62,
      emissiveColor: 0xe6f0ff,
      nightEmissiveIntensity: 0.68,
      draw: (c, w, h) => {
        c.fillStyle = '#efe2c6';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#7c8591';
        c.font = '800 72px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('جواهر', w / 2, 54);
        c.fillStyle = '#2b4d80';
        c.font = '800 26px sans-serif';
        c.fillText('JAWAHER', w / 2, 104);
      },
    });

    // "TO LET 050 860 1373" sign
    const toLetMat = ctx.signage.getOrCreate('jawaher_to_let', {
      width: 512,
      height: 320,
      roughness: 0.45,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.25,
      draw: (c, w, h) => {
        c.fillStyle = '#e7ded0';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#b98d5f';
        c.fillRect(0, 0, w, 64);
        c.fillStyle = '#8b2923';
        c.font = '900 64px sans-serif';
        c.textAlign = 'center';
        c.fillText('TO LET', w / 2, 144);
        c.fillStyle = '#22262b';
        c.font = '700 50px sans-serif';
        c.fillText('050 860 1373', w / 2, 222);
        c.fillText('04 22 77811', w / 2, 286);
      },
    });

    const ss7277Mat = ctx.signage.getOrCreate('jawaher_ss7277', {
      width: 256,
      height: 64,
      roughness: 0.5,
      draw: (c, w, h) => {
        c.fillStyle = '#eef0f2';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#333';
        c.lineWidth = 3;
        c.strokeRect(2, 2, w - 4, h - 4);
        c.fillStyle = '#1b1e22';
        c.font = '800 32px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS - 7277', w / 2, h / 2);
      },
    });

    const W = 38.26;
    const D = 18.86;
    const hw = W * 0.5; // 19.13
    const hd = D * 0.5; // 9.43
    const podiumH = 4.4;
    const revealYs = [0.76, 1.56, 2.36, 3.16, 3.96];

    // ==================== GROUND PODIUM (EXACT 38.26m × 18.86m OSM FOOTPRINT) ====================
    // Ground parking deck floor & structural ceiling soffit
    this.addBox(ctx, group, W - 0.1, 0.12, D - 0.1, mats.asphalt, 0, 0.06, 0);
    this.addBox(ctx, group, W - 0.1, 0.28, D - 0.1, mats.rooftopConcrete, 0, podiumH - 0.14, 0);

    // Street 33 (+X) Front Striped Grey-Granite Zone (x: +7.5 .. +19.13) housing DEWA room + entrance lobby
    this.addBox(ctx, group, 11.6, podiumH, D, graniteMat, hw - 5.8, podiumH * 0.5, 0);
    for (const ry of revealYs) {
      this.addBox(ctx, group, 11.72, 0.12, D + 0.08, maroonBandMat, hw - 5.8, ry, 0, false);
    }

    // Open Under-Croft Support Piers along West & North/South rear half (x: -19.13 .. +7.5)
    for (const px of [-18.2, -9.5, -1.0, 6.8]) {
      for (const pz of [-hd + 0.65, 0, hd - 0.65]) {
        this.addBox(ctx, group, 0.95, podiumH, 0.95, ochreStuccoMat, px, podiumH * 0.5, pz);
      }
    }
    // Split AC condenser clusters & rear louver room visible inside undercroft behind North compound wall (21-46-26)
    this.addBox(ctx, group, 18.0, podiumH - 0.4, 9.2, mats.trioDarkGranite, -7.0, (podiumH - 0.4) * 0.5, 0);
    for (const ax of [-15.2, -12.6, -6.5, -4.0, 2.2, 4.4]) {
      this.addBox(ctx, group, 0.95, 0.72, 0.42, mats.alNoorWhiteCladding, ax, 3.25, -hd + 1.4, false);
    }

    // Low 2.25m Warm Sand-Beige Perimeter Compound Wall facing North sandy lot (-Z)
    this.addBox(ctx, group, 30.8, 2.25, 0.42, mats.compoundWallConcrete, -3.6, 1.125, -hd + 0.21);
    this.addBox(ctx, group, 31.0, 0.14, 0.52, mats.curbstone, -3.6, 2.28, -hd + 0.21, false);
    // Steel compound gate at NE yard gap + wall AC room louver on SE alley (21-46-38)
    this.addBox(ctx, group, 4.2, 2.1, 0.18, mats.darkSteel, 14.0, 1.05, -hd + 0.18, false);
    this.addBox(ctx, group, 2.6, 2.3, 0.16, mats.louverDoor, 14.2, 1.25, hd + 0.04, false);

    // South Alley Boom Barrier Gate + Blue ENTRY roundel + Dual-Arm CCTV Mast at SE corner (21-46-38)
    this.addBox(ctx, group, 0.34, 1.12, 0.34, mats.coneOrange, 11.4, 0.56, hd + 0.65, false);
    this.addBox(ctx, group, 3.6, 0.1, 0.1, mats.barrierWhite, 9.5, 0.96, hd + 0.65, false);
    this.addBox(ctx, group, 0.5, 0.5, 0.06, mats.charityBinBlue, 9.5, 0.96, hd + 0.68, false);
    this.addCylinder(ctx, group, 0.06, 0.06, 3.2, mats.alNoorWhiteCladding, 11.4, 2.8, hd + 0.4, 8, false);

    // Street 33 (+X) Podium Doors & Entrance Details (21-46-29, 21-46-33)
    this.addBox(ctx, group, 0.16, 2.65, 3.6, mats.louverDoor, hw + 0.04, 1.42, -6.2, false);
    this.addBox(ctx, group, 0.16, 2.65, 2.4, mats.louverDoor, hw + 0.04, 1.42, -1.8, false);
    this.addPlane(ctx, group, 1.15, 0.28, ss7277Mat, hw + 0.14, 2.95, -5.8, Math.PI / 2);

    // Main Entrance Portal (z = +2.8) + "TO LET" board
    this.addBox(ctx, group, 2.2, 3.55, 3.6, mats.trioDarkGranite, hw - 0.95, 1.78, 2.8, false);
    this.addBox(ctx, group, 0.12, 2.8, 3.0, mats.trioBlueGlass, hw - 1.85, 1.5, 2.8, false);
    this.addBox(ctx, group, 0.48, 0.92, 0.48, mats.coneOrange, hw - 1.1, 0.46, 2.2, false);
    this.addPlane(ctx, group, 1.75, 1.1, toLetMat, hw + 0.07, 2.25, 6.2, Math.PI / 2);

    // ==================== UPPER 13-STORY GOLDEN-OCHRE TOWER (WITH OVERHANGS!) ====================
    const stories = 13;
    const floorH = 3.0;
    const bodyStartY = podiumH; // 4.40
    const bodyH = stories * floorH; // 39.0 (top = 43.4m)

    // Upper core extends slightly past Street 33 podium (+0.85m overhang at x=+19.98!)
    // while keeping North/South walls at z = ±9.15 so cantilevered Moorish balconies overhang the OSM line!
    const coreMinX = -hw + 0.45; // -18.68
    const coreMaxX = hw + 0.85; // +19.98 (upper floors overhang +0.85m over Street 33!)
    const coreW = coreMaxX - coreMinX; // 38.66
    const coreCenterX = (coreMinX + coreMaxX) * 0.5; // +0.65
    const coreHalfD = hd - 0.3; // 9.13

    this.addBox(ctx, group, coreW, bodyH, coreHalfD * 2, ochreStuccoMat, coreCenterX, bodyStartY + bodyH * 0.5, 0);

    // Signature Continuous Vertical Blue-Glass Stairwell Strip on Street 33 (+X, z = -3.8)
    this.addBox(
      ctx,
      group,
      0.24,
      bodyH - 6.0,
      2.35,
      mats.jawaherBlueGlass,
      coreMaxX + 0.04,
      bodyStartY + 6.0 + (bodyH - 6.0) * 0.5,
      -3.8,
      false,
    );

    // Iconic Street 33 (+X) CANTILEVERED MOORISH TWIN-ARCH OVERHANG BAY ("جواهر" / JAWAHER)
    // Projects +1.75m past OSM podium (out to x = +20.88 over sidewalk!) centered at z = +2.8
    const frontBayW = 5.4;
    const frontBayCenterZ = 2.8;
    const frontProjFromWall = 1.15; // past +19.98 = +21.13 total! (+2.0m past granite podium!)
    const overhangPlinthH = 1.32;
    this.addBox(
      ctx,
      group,
      frontProjFromWall + 0.4,
      overhangPlinthH,
      frontBayW,
      ivoryArchMat,
      coreMaxX + frontProjFromWall * 0.5 - 0.15,
      bodyStartY + overhangPlinthH * 0.5 - 0.15,
      frontBayCenterZ,
    );
    // Rich multi-color Islamic star-and-rosette mosaic frieze wrapping around the entrance overhang!
    this.addPlane(
      ctx,
      group,
      frontBayW - 0.1,
      overhangPlinthH - 0.08,
      archMosaicMat,
      coreMaxX + frontProjFromWall + 0.08,
      bodyStartY + overhangPlinthH * 0.5 - 0.15,
      frontBayCenterZ,
      Math.PI / 2,
    );

    // 13 Stacked Moorish Twin-Arch Cantilevered Balconies on Street 33 (+X)
    for (let f = 0; f < stories; f++) {
      const y = bodyStartY + (f === 0 ? 1.15 : f * floorH);
      const frontBalcGroup = new THREE.Group();
      frontBalcGroup.position.set(coreMaxX, 0, frontBayCenterZ);
      frontBalcGroup.rotation.y = Math.PI / 2;
      this.addMoorishArchedBalcony(
        ctx,
        frontBalcGroup,
        frontBayW,
        frontProjFromWall,
        2,
        y,
        ivoryArchMat,
        ironGrilleMat,
        barberPoleMat,
        mats.jawaherBlueGlass,
        true,
      );
      group.add(frontBalcGroup);

      // Floor 1 "جواهر" + "JAWAHER" signature crest right above the twin-arch overhang
      if (f === 0) {
        this.addPlane(
          ctx,
          group,
          3.4,
          0.74,
          jawaherSignMat,
          coreMaxX + frontProjFromWall + 0.06,
          y + 2.48,
          frontBayCenterZ,
          Math.PI / 2,
        );
      }

      // Flanking square 2-pane blue windows on Street 33 (+X)
      this.addBox(ctx, group, 0.18, 1.55, 2.2, mats.jawaherBlueGlass, coreMaxX + 0.04, y + 1.55, -7.0, false);
      if (f < 2) {
        this.addBox(ctx, group, 0.18, 1.55, 2.2, mats.jawaherBlueGlass, coreMaxX + 0.04, y + 1.55, -3.8, false);
      }
      this.addBox(ctx, group, 0.18, 1.55, 2.1, mats.jawaherBlueGlass, coreMaxX + 0.04, y + 1.55, 7.2, false);
    }

    // ==================== LONG 38.26m NORTH (-Z) & SOUTH (+Z) ELEVATIONS ====================
    // Full-height vertical Arabesque mosaic panels framing both outer ends
    for (const side of [-1, 1] as const) {
      const fz = side * (coreHalfD + 0.06);
      const rotY = side === 1 ? 0 : Math.PI;
      for (const mx of [coreMinX + 1.8, coreMaxX - 1.8]) {
        this.addPlane(
          ctx,
          group,
          2.25,
          bodyH - 3.6,
          arabesqueStripMat,
          mx,
          bodyStartY + 1.8 + (bodyH - 3.6) * 0.5,
          fz,
          rotY,
        );
      }

      // Three stacked cantilevered Moorish balcony columns along the 38.26m elevation
      // (Left twin-arch, slightly proud Center quad-arch bay, Right twin-arch)
      for (let f = 0; f < stories; f++) {
        const y = bodyStartY + f * floorH;
        const configs: readonly [number, number, number, number][] = [
          [-9.6, 3.8, 1.12, 2],
          [0.4, 6.4, 1.38, 4],
          [10.4, 3.8, 1.12, 2],
        ];
        for (const [bx, bw, bProj, arches] of configs) {
          const holder = new THREE.Group();
          holder.position.set(bx, 0, side * coreHalfD);
          holder.rotation.y = rotY;
          this.addMoorishArchedBalcony(
            ctx,
            holder,
            bw,
            bProj,
            arches,
            y,
            ochreStuccoMat,
            ironGrilleMat,
            null,
            mats.jawaherBlueGlass,
            true,
          );
          group.add(holder);
        }

        // Columns of square blue windows between balconies
        for (const wx of [-14.2, -5.2, 5.8, 14.8]) {
          this.addBox(ctx, group, 1.75, 1.48, 0.18, mats.jawaherBlueGlass, wx, y + 1.68, fz, false);
        }
      }
    }

    // West (-X) Rear Elevation windows + mosaic corner trim
    for (let f = 0; f < stories; f++) {
      const y = bodyStartY + f * floorH;
      for (const wz of [-4.6, 4.6]) {
        this.addBox(ctx, group, 0.18, 1.48, 1.85, mats.jawaherBlueGlass, coreMinX - 0.04, y + 1.68, wz, false);
      }
    }

    // ==================== STEPPED MOORISH ROOFTOP PARAPET & MOSAIC CORNICE ====================
    const roofY = bodyStartY + bodyH; // 43.4m
    this.addBox(ctx, group, coreW + 0.4, 1.35, coreHalfD * 2 + 0.4, ochreStuccoMat, coreCenterX, roofY + 0.68, 0);
    // Horizontal blue/gold Islamic mosaic frieze crowning North, South, and Street 33 parapets
    this.addBox(ctx, group, coreW + 0.52, 0.72, coreHalfD * 2 + 0.52, mats.jawaherMosaic, coreCenterX, roofY + 0.78, 0, false);
    // Stepped center crown over the quad-arch bays & Street 33 Moorish front bay
    this.addBox(ctx, group, 7.2, 1.85, coreHalfD * 2 + 0.7, ochreStuccoMat, 0.4, roofY + 0.92, 0);
    this.addBox(ctx, group, 2.2, 1.75, frontBayW + 0.4, ivoryArchMat, coreMaxX + 0.25, roofY + 0.88, frontBayCenterZ);
  }
}
