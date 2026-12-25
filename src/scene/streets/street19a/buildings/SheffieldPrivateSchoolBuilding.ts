import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * The Sheffield Private School (مدرسة شفيلد الخاصة) — 204th Rd, Al Nahda 2, OSM Way 503608050 (100.4 m × 64.11 m).
 * Positioned immediately east of the ENOC Petrol Station along 204th Rd.
 *
 * Photo-matched neoclassical campus architecture (Captures 40, 41, & 42):
 * - Symmetrical 3-story bright white neoclassical school facade (~92 m wide × 13.8 m tall):
 *   - Central monumental 2-story classical portico with 6 tall white columns supporting an entablature
 *     bearing "THE SHEFFIELD PRIVATE SCHOOL / مدرسة شفيلد الخاصة", topped by a terracotta pitched roof
 *     with 4 white gabled dormer windows peeking behind the classical balustrade parapet
 *   - Twin full-height tall arched reflective glass stairwell bays flanking the central portico
 *   - Rhythmic neoclassical blue-grey windows topped by white triangular/arched pediment hoods across
 *     all 3 floors on South (204th Rd), West (ENOC side), and East elevations
 *   - Continuous white classical balustrade parapet with square corner finial piers
 *   - Twin large vertical wall banners ("20 Years · Harnessing Excellence" on West risalit &
 *     "20 Years · ADMISSIONS OPEN" on East risalit)
 *   - Colorful striped courtyard playground shade canopies behind the East-South wall
 * - Crisp bright white masonry compound wall wrapping the 100.4 m × 64.11 m campus with white globe
 *   lamps on wall piers, black wrought-iron gates, East corner guardhouse with beige "20 · The Sheffield
 *   Private School" signboard, UAE flagpole, and manicured date palm trees
 */
export class SheffieldPrivateSchoolBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'sheffield_private_school',
    name: 'The Sheffield Private School (مدرسة شفيلد الخاصة)',
    godotSlug: 'sheffield_private_school',
    street: 'street19a',
    category: 'building',
    summary:
      '1:1 OSM neoclassical campus of The Sheffield Private School on 204th Rd (Way 503608050, 100.4 m × 64.11 m) featuring a 6-column central portico, terracotta dormer roof, twin full-height arched glass stairwells, pedimented windows, 20-Years admission banners, striped playground canopies, and white globe-lamp perimeter wall.',
    position: { x: 188.76, y: 0, z: 773.11 },
    rotationY: 0.0354,
    bounds: { x: 100.4, y: 18.5, z: 64.11 },
    focusCamera: { x: 192.0, y: 16.0, z: 855.0 },
    focusTarget: { x: 188.76, y: 8.0, z: 773.11 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const lotW = 100.4;
    const lotD = 64.11;
    const hLotW = lotW * 0.5; // 50.2
    const hLotD = lotD * 0.5; // 32.055

    // -------------------------------------------------------------------------
    // 1. CAMPUS COURTYARD PLINTH & BUILDING-OWNED SCHOOL SIGNAGE / BANNERS
    // -------------------------------------------------------------------------
    this.addBox(ctx, group, lotW, 0.22, lotD, m.parkGreyPaver, 0, 0.11, 0, false);

    // 1a. Central Portico Entablature Sign ("THE SHEFFIELD PRIVATE SCHOOL   مدرسة شفيلد الخاصة", Capture 40!)
    const porticoSignMat = ctx.signage.getOrCreate('sheffield_school_portico_sign_v1', {
      width: 1024,
      height: 112,
      roughness: 0.4,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#cbd5e1';
        c.fillRect(0, 0, cw, 6);
        c.fillRect(0, ch - 6, cw, 6);
        // Crest emblem in center
        c.fillStyle = '#1e3a8a';
        c.fillRect(cw * 0.48, 18, 42, 74);
        c.fillStyle = '#f59e0b';
        c.fillRect(cw * 0.48 + 8, 28, 26, 54);

        c.fillStyle = '#1e293b';
        c.textBaseline = 'middle';
        c.textAlign = 'right';
        c.font = '800 32px Georgia, serif';
        c.fillText('THE SHEFFIELD PRIVATE SCHOOL', cw * 0.46, ch * 0.52);
        c.textAlign = 'left';
        c.font = '800 36px "Tahoma", sans-serif';
        c.fillText('مدرسة شفيلد الخاصة', cw * 0.54, ch * 0.52);
      },
    });

    // 1b. Large Vertical Corner Wall Banner ("20 Years · ADMISSIONS OPEN", Captures 40, 41, 42!)
    const cornerBannerMat = ctx.signage.getOrCreate('sheffield_school_20yr_banner_v1', {
      width: 384,
      height: 512,
      roughness: 0.42,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.55,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        // Top header bar with 20 Years crest
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 0, cw, 64);
        c.fillStyle = '#1e3a8a';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.font = '900 30px Georgia, serif';
        c.fillText('20', 22, 34);
        c.font = '700 16px sans-serif';
        c.fillText('The Sheffield Private School', 70, 34);
        // Cheerful student portrait illustration panel
        const pg = c.createLinearGradient(0, 64, 0, 340);
        pg.addColorStop(0, '#dbeafe');
        pg.addColorStop(1, '#bfdbfe');
        c.fillStyle = pg;
        c.fillRect(16, 72, cw - 32, 260);
        // 3 stylized students in navy/red/amber school uniforms
        for (const [sx, col] of [[96, '#1e3a8a'], [192, '#dc2626'], [288, '#1e40af']] as const) {
          c.fillStyle = col;
          c.fillRect(sx - 34, 185, 68, 145);
          c.fillStyle = '#d97706';
          c.beginPath();
          c.arc(sx, 148, 28, 0, Math.PI * 2);
          c.fill();
        }
        // Bottom ADMISSIONS OPEN callout
        c.fillStyle = '#1e293b';
        c.textAlign = 'center';
        c.font = '900 34px sans-serif';
        c.fillText('ADMISSIONS OPEN', cw * 0.5, 386);
        c.fillStyle = '#b91c1c';
        c.fillRect(42, 418, cw - 84, 34);
        c.fillStyle = '#ffffff';
        c.font = '700 18px sans-serif';
        c.fillText('FS1 to Year 13 · British Curriculum', cw * 0.5, 435);
      },
    });

    // 1c. East Corner Guardhouse Beige "20 · The Sheffield Private School" Signboard (Capture 42!)
    const gateSignMat = ctx.signage.getOrCreate('sheffield_school_gate_sign_v1', {
      width: 512,
      height: 160,
      roughness: 0.45,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.65,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d6c7a9';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e293b';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.font = '900 56px Georgia, serif';
        c.fillText('20', 22, ch * 0.44);
        c.font = '800 28px Georgia, serif';
        c.fillText('The Sheffield Private School', 112, ch * 0.34);
        c.font = '800 32px "Tahoma", sans-serif';
        c.fillText('مدرسة شفيلد الخاصة', 112, ch * 0.74);
      },
    });

    // -------------------------------------------------------------------------
    // 2. MAIN 3-STORY BRIGHT WHITE NEOCLASSICAL SCHOOL BUILDING (92 m × 48 m × 13.6 m)
    // -------------------------------------------------------------------------
    const bW = 92.0;
    const bD = 48.0;
    const bH = 13.2;
    const bZ = -3.5; // Set back cleanly inside the 64.1 m compound leaving front garden/drop-off
    const frontZ = bZ + bD * 0.5; // +20.5

    // Main bright white stucco neoclassical shell + molded cornice & classical balustrade parapet
    this.addBox(ctx, group, bW, bH, bD, m.alNoorWhiteCladding, 0, 0.22 + bH * 0.5, bZ);
    this.addBox(ctx, group, bW + 0.9, 0.55, bD + 0.9, m.whiteCompositeGrid, 0, 0.22 + bH + 0.28, bZ);
    this.addBox(ctx, group, bW + 0.4, 1.15, bD + 0.4, m.alNoorWhiteCladding, 0, 0.22 + bH + 1.1, bZ);

    // Protruding West & East corner risalit wings (carrying the big 20-Years wall banners, Capture 40!)
    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 9.6, bH + 1.6, 2.2, m.alNoorWhiteCladding, side * (bW * 0.5 - 4.8), 0.22 + (bH + 1.6) * 0.5, frontZ + 0.8);
      // Corner banner facing South (204th Rd)
      this.addPlane(ctx, group, 7.6, 9.2, cornerBannerMat, side * (bW * 0.5 - 4.8), 7.8, frontZ + 1.94, 0);
    }
    // West side corner banner visible from ENOC Drive-Thru (Capture 41!)
    this.addPlane(ctx, group, 7.2, 8.8, cornerBannerMat, -(bW * 0.5 + 0.08), 7.8, frontZ - 4.0, -Math.PI / 2);

    // -------------------------------------------------------------------------
    // 3. CENTRAL 6-COLUMN GRAND PORTICO & TERRACOTTA DORMER ROOF (Capture 40!)
    // -------------------------------------------------------------------------
    const portW = 24.0;
    const portH = 8.4;
    // Portico entablature & projecting cornice
    this.addBox(ctx, group, portW, 1.35, 4.4, m.alNoorWhiteCladding, 0, portH + 0.65, frontZ + 2.2);
    this.addPlane(ctx, group, portW - 0.6, 1.15, porticoSignMat, 0, portH + 0.65, frontZ + 4.44, 0);
    // 6 tall classical white columns
    for (const cx of [-10.5, -6.3, -2.1, 2.1, 6.3, 10.5]) {
      this.addCylinder(ctx, group, 0.34, 0.42, portH, m.alNoorWhiteCladding, cx, 0.22 + portH * 0.5, frontZ + 3.8, 12);
      this.addBox(ctx, group, 1.05, 0.36, 1.05, m.whiteCompositeGrid, cx, 0.4, frontZ + 3.8, false);
    }
    // Recessed double entrance doors under portico
    this.addBox(ctx, group, 12.0, 3.8, 0.35, m.alNoorCobaltGlass, 0, 2.2, frontZ + 0.1, false);

    // Terracotta pitched hipped roof + 4 white gabled dormer windows behind central parapet (Capture 40!)
    this.addBox(ctx, group, 26.0, 2.4, 12.0, m.alGurgRoseTerracotta, 0, bH + 2.2, frontZ - 7.0, false);
    for (const dx of [-8.4, -2.8, 2.8, 8.4]) {
      this.addBox(ctx, group, 2.2, 2.0, 2.2, m.alNoorWhiteCladding, dx, bH + 2.5, frontZ - 1.5, false);
      this.addCone(ctx, group, 1.7, 1.1, m.whiteCompositeGrid, dx, bH + 4.0, frontZ - 1.5, 4, false);
    }

    // -------------------------------------------------------------------------
    // 4. TWIN FULL-HEIGHT ARCHED GLASS STAIRWELLS & PEDIMENTED WINDOW GRID
    // -------------------------------------------------------------------------
    // Twin tall arched blue-grey reflective glass stairwell bays flanking the portico (Capture 40!)
    for (const ax of [-15.8, 15.8]) {
      this.addBox(ctx, group, 4.2, bH + 0.8, 1.2, m.alNoorWhiteCladding, ax, 0.22 + (bH + 0.8) * 0.5, frontZ + 0.4);
      this.addBox(ctx, group, 2.8, bH - 1.6, 0.35, m.alNoorCobaltGlass, ax, 0.22 + (bH - 1.6) * 0.5 + 0.6, frontZ + 0.96, false);
      this.addCylinder(ctx, group, 1.4, 1.4, 0.35, m.alNoorCobaltGlass, ax, bH - 0.8, frontZ + 0.96, 12, false);
    }

    // Rhythmic 3-story neoclassical pedimented windows across South (+Z), West (-X), and East (+X)
    const floorYs = [2.6, 6.7, 10.6];
    const southWinXs = [-34.5, -29.8, -25.1, -20.4, -9.0, -4.5, 0, 4.5, 9.0, 20.4, 25.1, 29.8, 34.5];
    for (const wy of floorYs) {
      for (const wx of southWinXs) {
        // Skip ground/2nd floor behind portico columns for cleaner entrance
        if (Math.abs(wx) < 12 && wy < 8) continue;
        this.addBox(ctx, group, 2.15, 2.1, 0.28, m.alNoorCobaltGlass, wx, wy, frontZ + 0.08, false);
        // White classical window sill & triangular/horizontal pediment hood
        this.addBox(ctx, group, 2.55, 0.24, 0.42, m.whiteCompositeGrid, wx, wy + 1.22, frontZ + 0.16, false);
        this.addBox(ctx, group, 2.45, 0.18, 0.36, m.whiteCompositeGrid, wx, wy - 1.14, frontZ + 0.14, false);
      }
      // West (-X, Capture 41!) & East (+X, Capture 42!) side elevations
      for (const side of [-1, 1]) {
        for (let wz = bZ - 19.0; wz <= bZ + 17.0; wz += 4.6) {
          this.addBox(ctx, group, 0.28, 2.1, 2.15, m.alNoorCobaltGlass, side * (bW * 0.5 + 0.08), wy, wz, false);
          this.addBox(ctx, group, 0.42, 0.24, 2.55, m.whiteCompositeGrid, side * (bW * 0.5 + 0.16), wy + 1.22, wz, false);
        }
      }
    }

    // Colorful striped courtyard playground shade canopies on South-East side (Capture 40 right!)
    for (const [cx, mat] of [
      [22.0, m.alGurgRoseTerracotta],
      [29.5, m.rtaMeterGreen],
      [37.0, m.alNoorCobaltGlass],
    ] as const) {
      this.addBox(ctx, group, 6.8, 0.2, 5.2, mat, cx, 3.6, frontZ + 4.5, false);
    }

    // -------------------------------------------------------------------------
    // 5. CRISP WHITE COMPOUND WALL, GLOBE LAMPS, GUARDHOUSE & PALMS (Captures 40–42)
    // -------------------------------------------------------------------------
    const wallH = 2.2;
    const wallY = 0.22 + wallH * 0.5;
    // South wall along 204th Rd (with central & East wrought-iron gate openings)
    this.addBox(ctx, group, 38.0, wallH, 0.36, m.alNoorWhiteCladding, -31.0, wallY, hLotD - 0.3);
    this.addBox(ctx, group, 34.0, wallH, 0.36, m.alNoorWhiteCladding, 14.0, wallY, hLotD - 0.3);
    // West & East perimeter walls
    this.addBox(ctx, group, 0.36, wallH, lotD - 0.6, m.alNoorWhiteCladding, -(hLotW - 0.3), wallY, 0);
    this.addBox(ctx, group, 0.36, wallH, lotD - 0.6, m.alNoorWhiteCladding, hLotW - 0.3, wallY, 0);
    // North rear wall
    this.addBox(ctx, group, lotW - 0.6, wallH, 0.36, m.alNoorWhiteCladding, 0, wallY, -(hLotD - 0.3));

    // White globe lamps along front & East perimeter wall piers (Capture 41 & 42!)
    for (let lx = -46.0; lx <= 46.0; lx += 8.0) {
      this.addSphere(ctx, group, 0.26, m.alNoorWhiteCladding, lx, wallH + 0.5, hLotD - 0.3, 8, 6, false);
    }

    // SE corner white guardhouse topped by the beige "20 · The Sheffield Private School" sign (Capture 42!)
    this.addBox(ctx, group, 7.6, 3.8, 6.2, m.alNoorWhiteCladding, hLotW - 4.0, 2.12, hLotD - 3.4);
    this.addPlane(ctx, group, 5.4, 1.65, gateSignMat, hLotW - 4.0, 4.75, hLotD - 0.2, 0);
    this.addPlane(ctx, group, 5.4, 1.65, gateSignMat, hLotW - 0.14, 4.75, hLotD - 3.4, Math.PI / 2);

    // Date palms along the front school garden (Capture 40!)
    for (const px of [-36.0, -24.0, -5.0, 14.0, 26.0]) {
      const palm = ctx.furniture.createParkTree(1.15);
      palm.position.set(px, 0.22, frontZ + 7.5);
      group.add(palm);
    }
  }
}
