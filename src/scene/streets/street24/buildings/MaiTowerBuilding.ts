import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 24-story Mai Tower (برج مي) — iconic landmark along the North side of Amman Street (D97),
 * Al Nahda First (OSM Way 918214609, exact 1:1 GPS placement).
 *
 * Architectural features faithful to Amman St Street View photography:
 * - Wide 2-story warm sandstone-terracotta commercial podium (`NOOR AL SAMA`, `ROTI SHOTI`,
 *   `INNOVATION`, `DELIGHT`) topped by terrace date palms
 * - Twin stepped ivory-white vertical-ribbed corner wing towers with blue-teal ribbon windows
 * - Sweeping cyan-teal reflective glass central curtain wall
 * - Upper recessed warm terracotta-ribbed central balcony core (10 stacked floors)
 * - Signature mid-upper metallic fascia band carrying bold `MAI TOWER` / `برج مي` signage
 * - Giant `GULF FIRST` diamond-emblem commercial billboard across the mid-lower curtain wall
 * - Paved retail forecourt with parked vehicles and front Amman St row of mature date palms
 */
export class MaiTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'mai_tower',
    name: 'Mai Tower (Al Nahda 1)',
    godotSlug: 'mai_tower',
    street: 'street24',
    category: 'building',
    summary:
      'Iconic 24-story Mai Tower on the North side of Amman St (D97) in Al Nahda 1 (OSM Way 918214609) featuring twin stepped ivory-white ribbed wings, sweeping cyan-teal curtain wall, recessed terracotta central balcony core, MAI TOWER fascia, GULF FIRST billboard, terracotta retail podium, and mature date palm forecourt.',
    position: { x: -1472.0, y: 0, z: -568.5 },
    rotationY: 0.195,
    bounds: { x: 60.0, y: 78.0, z: 54.0 },
    focusCamera: { x: -1512.0, y: 24.0, z: -474.0 },
    focusTarget: { x: -1476.0, y: 34.0, z: -562.0 },
  };

  /**
   * Builds a multi-part procedural Dubai date palm tree using pooled geometries
   * (segmented ringed trunk + crown shaft + 12 arching pinnate frond blades).
   */
  private addDatePalm(
    ctx: SceneBuildContext,
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    height: number,
    crownScale: number,
    seed: number,
  ): void {
    const mats = ctx.materials;
    const palmGroup = new THREE.Group();
    palmGroup.position.set(x, y, z);

    // Tapered ringed trunk built from 4 stacked cylinder segments for organic fibrous read
    const segs = 4;
    const segH = height / segs;
    for (let i = 0; i < segs; i++) {
      const rBot = (0.34 - i * 0.045) * Math.max(0.8, crownScale * 0.9);
      const rTop = (0.3 - i * 0.04) * Math.max(0.8, crownScale * 0.9);
      const leanX = Math.sin(seed * 2.1 + i * 0.35) * 0.06 * i;
      const leanZ = Math.cos(seed * 1.7 + i * 0.3) * 0.06 * i;
      this.addCylinder(
        ctx,
        palmGroup,
        rTop,
        rBot,
        segH + 0.12,
        mats.treeTrunk,
        leanX,
        segH * (i + 0.5),
        leanZ,
        7,
        true,
      );
    }

    const crownY = height;
    const crownX = Math.sin(seed * 2.1 + 1.05) * 0.18;
    const crownZ = Math.cos(seed * 1.7 + 0.9) * 0.18;

    // Crown heart & fibrous bulb
    this.addSphere(ctx, palmGroup, 0.44 * crownScale, mats.kallosBrownStone, crownX, crownY, crownZ, 7, 5);

    // 12 arching palm fronds arranged in two whorls (upper & lower)
    const frondCount = 12;
    for (let f = 0; f < frondCount; f++) {
      const isUpper = f % 2 === 0;
      const yaw = (f / frondCount) * Math.PI * 2 + seed * 0.5;
      const frondLen = (isUpper ? 3.2 : 3.85) * crownScale;
      const pitch = isUpper ? 0.32 : -0.18;
      const mat = isUpper ? mats.treeFoliageLight : mats.treeFoliage;

      const frondPivot = new THREE.Group();
      frondPivot.position.set(crownX, crownY + (isUpper ? 0.25 : -0.05), crownZ);
      frondPivot.rotation.y = yaw;
      frondPivot.rotation.x = -pitch;

      // Inner ascending blade segment
      this.addBox(ctx, frondPivot, 0.62 * crownScale, 0.08, frondLen * 0.55, mat, 0, 0.14, frondLen * 0.27, true);
      // Outer drooping tip blade segment
      const tipPivot = new THREE.Group();
      tipPivot.position.set(0, 0.14, frondLen * 0.52);
      tipPivot.rotation.x = 0.56;
      this.addBox(ctx, tipPivot, 0.46 * crownScale, 0.06, frondLen * 0.52, mat, 0, 0, frondLen * 0.25, false);
      frondPivot.add(tipPivot);

      palmGroup.add(frondPivot);
    }

    parent.add(palmGroup);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Ground forecourt stone plinth & sidewalk apron
    this.addBox(ctx, group, 62.0, 0.24, 58.0, mats.brickSidewalk, 0, 0.12, 2.0, false);

    // 2. Wide 2-story warm terracotta-sandstone commercial podium (58m W x 9.2m H x 50m D)
    const podW = 58.0;
    const podH = 9.2;
    const podD = 50.0;
    const podFrontZ = podD * 0.5; // +25.0

    // Main podium body
    this.addBox(ctx, group, podW, podH, podD, mats.apricotPeachStucco, 0, podH * 0.5, 0);
    // Sandstone-terracotta horizontal mid-band & coping parapet
    this.addBox(ctx, group, podW + 0.5, 0.55, podD + 0.5, mats.alWadiTerracottaStone, 0, 4.9, 0);
    this.addBox(ctx, group, podW + 0.7, 0.85, podD + 0.7, mats.alWadiTerracottaStone, 0, podH + 0.35, 0);
    // Warm cream podium roof deck
    this.addBox(ctx, group, podW - 1.2, 0.22, podD - 1.2, mats.rooftopConcrete, 0, podH + 0.05, 0, false);

    // Vertical stone pilasters dividing the front retail bays (7 pilasters = 6 bays)
    for (let i = 0; i < 7; i++) {
      const px = -27.5 + i * (55.0 / 6);
      this.addBox(ctx, group, 1.05, podH + 0.2, 0.9, mats.p557SandBeige, px, podH * 0.5, podFrontZ + 0.18);
    }

    // Recessed ground-floor dark retail glazing & bronze awnings across the front
    this.addBox(ctx, group, podW - 2.4, 4.0, 0.45, mats.trioDarkGranite, 0, 2.15, podFrontZ - 0.06);
    for (let bay = 0; bay < 6; bay++) {
      const bx = -22.9 + bay * (55.0 / 6);
      // Illuminated shopfront glass panel
      this.addBox(ctx, group, 7.6, 3.25, 0.22, mats.alNoorCobaltGlass, bx, 1.85, podFrontZ + 0.12, false);
      // Warm interior glow strip behind glass
      this.addBox(ctx, group, 6.8, 0.35, 0.12, mats.palmInteriorGlow, bx, 3.2, podFrontZ + 0.2, false);
      // Upper 1st-floor retail curtain glazing
      this.addBox(ctx, group, 7.6, 2.35, 0.24, mats.trioBlueGlass, bx, 6.45, podFrontZ + 0.12, false);
      // Projecting dark bronze shop canopy above ground floor
      this.addBox(ctx, group, 8.2, 0.28, 1.35, mats.darkSteel, bx, 4.35, podFrontZ + 0.65);
    }

    // Retail podium signage strip (NOOR AL SAMA / ROTI SHOTI / INNOVATION / DELIGHT)
    const retailSignMat = ctx.signage.getOrCreate('mai_tower_podium_retail_strip', {
      width: 1024,
      height: 160,
      emissiveColor: 0xfff4e0,
      nightEmissiveIntensity: 0.78,
      draw: (c) => {
        c.fillStyle = '#332520';
        c.fillRect(0, 0, 1024, 160);
        // 4 distinct retail fascia bays matching Street View
        const bays = [
          { x: 10, w: 235, bg: '#1e3a8a', fg: '#ffffff', title: 'NOOR AL SAMA', sub: 'MEDICAL CENTER · نور السما' },
          { x: 260, w: 250, bg: '#2c1e16', fg: '#f5c542', title: 'ROTI SHOTI', sub: 'RESTAURANT · 050 55 09 55' },
          { x: 525, w: 245, bg: '#8a2356', fg: '#ffffff', title: 'INNOVATION', sub: 'BUSINESS CENTER · إنوفيشن' },
          { x: 785, w: 230, bg: '#115e59', fg: '#f8fafc', title: 'DELIGHT', sub: 'CAFE & SWEETS · ديلايت' },
        ];
        for (const b of bays) {
          c.fillStyle = b.bg;
          c.fillRect(b.x, 12, b.w, 136);
          c.strokeStyle = 'rgba(255,255,255,0.22)';
          c.lineWidth = 3;
          c.strokeRect(b.x + 2, 14, b.w - 4, 132);
          c.fillStyle = b.fg;
          c.font = '800 32px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(b.title, b.x + b.w * 0.5, 62);
          c.fillStyle = 'rgba(255,255,255,0.88)';
          c.font = '600 17px sans-serif';
          c.fillText(b.sub, b.x + b.w * 0.5, 110);
        }
      },
    });
    this.addBox(ctx, group, 54.4, 2.2, 0.16, mats.darkSteel, 0, 8.22, podFrontZ + 0.66, false);
    this.addPlane(ctx, group, 54.0, 2.05, retailSignMat, 0, 8.22, podFrontZ + 0.78);

    // Lower black-and-gold ROTI SHOTI / JABAL AL NOOR ground-level fascia above awnings
    const lowerRetailMat = ctx.signage.getOrCreate('mai_tower_lower_retail_fascia', {
      width: 1024,
      height: 96,
      emissiveColor: 0xffe8b6,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        c.fillStyle = '#181412';
        c.fillRect(0, 0, 1024, 96);
        c.fillStyle = '#d4a23a';
        c.fillRect(0, 0, 1024, 5);
        c.fillRect(0, 91, 1024, 5);
        c.fillStyle = '#f8e6b8';
        c.font = '700 28px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('JABAL AL NOOR    ·    ROTI SHOTI    ·    050 55 09 55 0    ·    MAI PLAZA', 512, 49);
      },
    });
    this.addPlane(ctx, group, 54.0, 1.05, lowerRetailMat, 0, 4.48, podFrontZ + 1.35);

    // Podium terrace date palms (visible directly above retail fascia in Street View!)
    this.addDatePalm(ctx, group, -19.0, podH + 0.1, podFrontZ - 2.6, 4.4, 0.72, 1.1);
    this.addDatePalm(ctx, group, -8.5, podH + 0.1, podFrontZ - 2.4, 4.8, 0.78, 2.3);
    this.addDatePalm(ctx, group, 14.5, podH + 0.1, podFrontZ - 2.6, 4.5, 0.74, 3.7);

    // 3. Main 22-Story Tower Structure (y = 9.2m to 76.2m, total H = 67.0m above podium)
    const towerBaseY = podH;
    const towerH = 66.8;
    const towerMidY = towerBaseY + towerH * 0.5;
    const towerD = 40.0;
    const towerFrontZ = towerD * 0.5 - 2.0; // +18.0 (set back ~7m from podium edge)

    // Core structural backing block (warm cream-white rear & flanks)
    this.addBox(ctx, group, 50.0, towerH, towerD, mats.alNoorWhiteCladding, 0, towerMidY, -2.0);

    // 4. Twin Stepped Ivory-White Vertical-Ribbed Corner Wing Towers (Left & Right)
    for (const side of [-1, 1]) {
      // Inner taller wing step
      const innerX = side * 21.8;
      this.addBox(ctx, group, 8.8, towerH + 1.2, towerD + 1.2, mats.alNoorWhiteCladding, innerX, towerMidY + 0.6, -1.8);
      // Outer slightly stepped wing cheek
      const outerX = side * 25.4;
      this.addBox(ctx, group, 4.4, towerH - 1.5, towerD - 4.0, mats.whiteCompositeGrid, outerX, towerMidY - 0.75, -2.5);

      // Vertical ivory-white corner ribs framing blue-teal window slots on front of each wing
      for (const ribOff of [-3.4, 0, 3.4]) {
        this.addBox(
          ctx,
          group,
          0.95,
          towerH + 1.2,
          0.85,
          mats.alNoorWhiteCladding,
          innerX + ribOff,
          towerMidY + 0.6,
          towerFrontZ + 0.85,
        );
      }

      // Blue-teal vertical window strips + white floor spandrel bands on front wings
      for (const winOff of [-1.7, 1.7]) {
        this.addBox(
          ctx,
          group,
          2.35,
          towerH - 2.5,
          0.35,
          mats.emeraldRibbonGlass,
          innerX + winOff,
          towerMidY,
          towerFrontZ + 0.65,
          false,
        );
      }
      // Horizontal floor spandrel louvers across the white wing windows (21 floors)
      for (let f = 0; f < 21; f++) {
        const fy = towerBaseY + 2.4 + f * 3.05;
        this.addBox(
          ctx,
          group,
          7.4,
          0.62,
          0.42,
          mats.alNoorWhiteCladding,
          innerX,
          fy,
          towerFrontZ + 0.74,
          false,
        );
      }

      // Side-wall vertical window columns on outer East & West elevations
      for (let col = 0; col < 6; col++) {
        const cz = -16.5 + col * 6.0;
        this.addBox(
          ctx,
          group,
          0.35,
          towerH - 4.0,
          2.6,
          mats.trioBlueGlass,
          side * 27.65,
          towerMidY,
          cz,
          false,
        );
      }
      for (let f = 0; f < 21; f++) {
        const fy = towerBaseY + 2.4 + f * 3.05;
        this.addBox(ctx, group, 0.45, 0.58, towerD - 5.2, mats.alNoorWhiteCladding, side * 27.68, fy, -2.5, false);
      }
    }

    // 5. Sweeping Cyan-Teal Reflective Glass Central Curtain Wall (34.6m wide between white wings)
    const glassW = 34.8;
    const glassZ = towerFrontZ + 0.55;
    this.addBox(ctx, group, glassW, towerH - 0.6, 0.6, mats.emeraldRibbonGlass, 0, towerMidY - 0.3, glassZ);

    // Subtle vertical silver-aluminum curtain-wall mullions
    for (let m = -5; m <= 5; m++) {
      if (Math.abs(m) <= 1) continue; // Center core framed separately
      this.addBox(ctx, group, 0.24, towerH - 1.2, 0.32, mats.silverCompositeGrid, m * 3.15, towerMidY - 0.3, glassZ + 0.36, false);
    }
    // Horizontal curtain-wall floor transoms across lower & upper cyan glass
    for (let f = 0; f < 21; f++) {
      const fy = towerBaseY + 2.2 + f * 3.05;
      this.addBox(ctx, group, glassW + 0.2, 0.28, 0.28, mats.alNoorTealBand, 0, fy, glassZ + 0.32, false);
    }

    // 6. Upper Recessed Warm Terracotta-Ribbed Central Balcony Core (y = 48.5m..74.5m, 11.4m wide)
    const coreW = 11.4;
    const coreH = 25.5;
    const coreBaseY = 49.0;
    const coreMidY = coreBaseY + coreH * 0.5;
    // Recessed dark bronze-blue core glass
    this.addBox(ctx, group, coreW, coreH, 0.8, mats.alNoorCobaltGlass, 0, coreMidY, glassZ + 0.45);
    // Flanking crisp warm sandstone-terracotta vertical frame walls
    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 1.35, coreH + 0.6, 1.55, mats.apricotPeachStucco, side * (coreW * 0.5 + 0.55), coreMidY, glassZ + 0.78);
    }
    // 9 stacked projecting warm terracotta horizontal balcony slabs in the center core
    for (let b = 0; b < 9; b++) {
      const by = coreBaseY + 1.4 + b * 2.85;
      this.addBox(ctx, group, coreW + 0.4, 0.72, 1.65, mats.alWadiTerracottaStone, 0, by, glassZ + 0.92);
      // Dark bronze balcony railing strip
      this.addBox(ctx, group, coreW - 0.3, 0.55, 0.14, mats.darkSteel, 0, by + 0.62, glassZ + 1.66, false);
    }
    // Terracotta crown cap over central core
    this.addBox(ctx, group, coreW + 2.6, 1.35, 1.9, mats.p557SandBeige, 0, coreBaseY + coreH + 0.6, glassZ + 0.88);

    // 7. Mid-Upper Signature Metallic Silver-Beige Fascia Band with `MAI TOWER` / `برج مي`
    const bandY = 46.2;
    this.addBox(ctx, group, glassW + 0.8, 3.1, 1.1, mats.p557SandBeige, 0, bandY, glassZ + 0.62);
    this.addBox(ctx, group, glassW + 1.0, 0.35, 1.25, mats.silverCompositeGrid, 0, bandY + 1.55, glassZ + 0.68);
    this.addBox(ctx, group, glassW + 1.0, 0.35, 1.25, mats.silverCompositeGrid, 0, bandY - 1.55, glassZ + 0.68);

    const maiTitleMat = ctx.signage.getOrCreate('mai_tower_header_sign', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.85,
      draw: (c) => {
        const grad = c.createLinearGradient(0, 0, 1024, 0);
        grad.addColorStop(0, '#cfc2aa');
        grad.addColorStop(0.5, '#ded4be');
        grad.addColorStop(1, '#cfc2aa');
        c.fillStyle = grad;
        c.fillRect(0, 0, 1024, 128);
        // Subtle architectural horizontal grooves
        c.fillStyle = 'rgba(70, 62, 50, 0.18)';
        c.fillRect(0, 14, 1024, 4);
        c.fillRect(0, 110, 1024, 4);
        // Bold metallic `MAI TOWER` on left-center (exact Street View layout)
        c.fillStyle = '#2d3748';
        c.font = '800 62px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('MAI TOWER', 48, 66);
        // Arabic `برج مي` on right
        c.fillStyle = '#2d3748';
        c.font = '800 58px sans-serif';
        c.textAlign = 'right';
        c.fillText('برج مي', 964, 66);
      },
    });
    this.addPlane(ctx, group, 34.4, 2.75, maiTitleMat, 0, bandY, glassZ + 1.22);

    // 8. Horizontal Architectural Louver Band + Giant `GULF FIRST` Commercial Billboard (y = 24m..41m)
    for (let l = 0; l < 4; l++) {
      const ly = 42.8 - l * 1.15;
      this.addBox(ctx, group, glassW + 0.3, 0.34, 0.72, mats.silverCompositeGrid, 0, ly, glassZ + 0.56, false);
    }

    const gulfFirstMat = ctx.signage.getOrCreate('mai_tower_gulf_first_billboard', {
      width: 768,
      height: 512,
      emissiveColor: 0xe6f4ff,
      nightEmissiveIntensity: 0.65,
      draw: (c) => {
        const bg = c.createLinearGradient(0, 0, 0, 512);
        bg.addColorStop(0, '#8ea9b5');
        bg.addColorStop(0.55, '#688a9a');
        bg.addColorStop(1, '#3d5e6e');
        c.fillStyle = bg;
        c.fillRect(0, 0, 768, 512);
        // Outer white frame border
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 10;
        c.strokeRect(8, 8, 752, 496);
        // Top header band
        c.fillStyle = 'rgba(255,255,255,0.86)';
        c.fillRect(20, 20, 728, 92);
        c.fillStyle = '#1e293b';
        c.font = '900 44px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('GULF FIRST', 44, 66);
        // Diamond emblem
        c.fillStyle = '#0f4c5c';
        c.beginPath();
        c.moveTo(410, 34);
        c.lineTo(440, 66);
        c.lineTo(410, 98);
        c.lineTo(380, 66);
        c.closePath();
        c.fill();
        c.fillStyle = '#1e293b';
        c.font = '800 40px sans-serif';
        c.textAlign = 'right';
        c.fillText('جلف فيرست', 724, 66);
        // Mid sleek corporate Dubai skyline & gold-cyan executive graphic panel
        const midGrad = c.createLinearGradient(36, 134, 732, 360);
        midGrad.addColorStop(0, '#0f2938');
        midGrad.addColorStop(0.5, '#194a5e');
        midGrad.addColorStop(1, '#0c2230');
        c.fillStyle = midGrad;
        c.fillRect(36, 134, 696, 226);
        // Subtle stylized architectural tower silhouettes
        c.fillStyle = 'rgba(148, 197, 220, 0.18)';
        const towers = [
          [70, 210, 58, 150],
          [144, 172, 74, 188],
          [238, 195, 62, 165],
          [480, 182, 68, 178],
          [568, 160, 72, 200],
          [654, 205, 56, 155],
        ];
        for (const [tx, ty, tw, th] of towers) {
          c.fillRect(tx, ty, tw, th);
        }
        // Center gold geometric crest & executive typography
        c.strokeStyle = '#d4a84f';
        c.lineWidth = 4;
        c.strokeRect(52, 148, 664, 198);
        c.fillStyle = '#f8fafc';
        c.font = '800 42px sans-serif';
        c.textAlign = 'center';
        c.fillText('BUSINESS SETUP IN DUBAI', 384, 218);
        c.fillStyle = '#d4a84f';
        c.font = '700 28px sans-serif';
        c.fillText('PRO SERVICES  ·  COMPANY FORMATION  ·  OFFICES', 384, 272);
        c.fillStyle = '#bae6fd';
        c.font = '700 24px sans-serif';
        c.fillText('www.gulffirst.ae   |   +971 4 298 0000', 384, 318);
        // Bottom architectural tagline strip
        c.fillStyle = '#0f2938';
        c.fillRect(20, 382, 728, 108);
        c.fillStyle = '#f8fafc';
        c.font = '700 28px sans-serif';
        c.textAlign = 'center';
        c.fillText('COMMERCIAL BROKERS & BUSINESS SETUP · DUBAI', 384, 422);
        c.fillStyle = '#38bdf8';
        c.font = '700 24px sans-serif';
        c.fillText('MAI TOWER — AL NAHDA 1 · AMMAN STREET', 384, 462);
      },
    });
    // Billboard backing frame + graphic
    this.addBox(ctx, group, 21.6, 14.8, 0.45, mats.darkSteel, 0, 32.0, glassZ + 0.56);
    this.addPlane(ctx, group, 21.2, 14.4, gulfFirstMat, 0, 32.0, glassZ + 0.84);

    // 9. Rear (+North) & Crown Details
    // Rear window grid
    for (let col = 0; col < 7; col++) {
      const cx = -21.0 + col * 7.0;
      this.addBox(ctx, group, 3.6, towerH - 5.0, 0.35, mats.trioBlueGlass, cx, towerMidY, -22.25, false);
    }
    // Rooftop crown parapet, mechanical penthouse & chiller units
    this.addBox(ctx, group, 52.0, 1.4, 41.2, mats.alNoorWhiteCladding, 0, towerBaseY + towerH + 0.7, -2.0);
    this.addBox(ctx, group, 24.0, 3.8, 16.0, mats.rooftopConcrete, 0, towerBaseY + towerH + 2.5, -5.0);
    this.addBox(ctx, group, 5.2, 1.9, 3.6, mats.acCondenserUnit, -14.0, towerBaseY + towerH + 1.8, -6.0);
    this.addBox(ctx, group, 5.2, 1.9, 3.6, mats.acCondenserUnit, 14.0, towerBaseY + towerH + 1.8, -6.0);

    // 10. Ground-level Forecourt Parked Cars (head-in along retail plaza, cleanly inside setback)
    const carSpecs: ReadonlyArray<{ x: number; variant: 'sedan_white' | 'suv_white' | 'sedan_silver' | 'sedan_charcoal' }> = [
      { x: -20.0, variant: 'sedan_white' },
      { x: -11.0, variant: 'suv_white' },
      { x: 6.5, variant: 'sedan_silver' },
      { x: 16.0, variant: 'sedan_charcoal' },
    ];
    for (const c of carSpecs) {
      const car = ctx.vehicles.createVehicle(c.variant);
      car.position.set(c.x, 0.24, podFrontZ + 4.0);
      car.rotation.y = Math.PI; // Parked nose-in toward retail shops
      group.add(car);
    }

    // 11. Signature Mature Date Palm Row along the sandy verge fronting Amman St (south of 4th St)
    // Local z = +45..+49 places the palm row cleanly between 4th St (local z ~+38) and Amman St WB (local z ~+62)
    for (let p = 0; p < 7; p++) {
      const px = -28.0 + p * 9.5;
      const pz = 46.5 + (p % 2) * 1.4;
      this.addDatePalm(ctx, group, px, 0, pz, 6.2 + (p % 3) * 0.65, 1.05 + (p % 2) * 0.12, p * 1.37 + 0.4);
    }
  }
}
