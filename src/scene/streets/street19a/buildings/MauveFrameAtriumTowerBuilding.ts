import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St East — 12-Story Cream-Apricot & Mauve-Framed Twin-Atrium Glass Tower
 * Located immediately north of White Belvedere Curved Tower (Photos 7, 9, & 13).
 *
 * Photo-matched architecture:
 * - Warm pale cream / butter-apricot stucco facade
 * - Unmistakable front (19A St West) architectural centerpiece: TWO massive stacked rectangular
 *   dark-bronze reflective curtain-wall panels (each spanning 4 stories) framed by thick projecting
 *   dusty-rose / mauve-terracotta molded picture frames — including realistic subtly tilted-open
 *   awning window panes glinting inside the dark bronze grid!
 * - Flanking both sides of the huge central glass frames: tall narrow full-height recessed vertical
 *   dark-bronze glass corner slots AND columns of warm ochre/gold-framed 4-pane square windows
 * - Ground floor mauve-framed vehicle parking portal + `TO LET` plaque + blue RTA `P` post
 * - South flank (facing the narrow service lane to White Belvedere Tower, Photo 13!): recessed
 *   vertical central light-well bay, neat grid of dark square service windows, low beige DEWA/utility
 *   substation block with tan louvered doors, and white perimeter wall with red-white barrier gate
 */
export class MauveFrameAtriumTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_mauve_frame_tower',
    name: 'Cream & Mauve-Frame Atrium Glass Tower (19A St)',
    godotSlug: 'street19a_mauve_frame_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '12-story warm cream-apricot tower on 19A St showcasing two massive stacked dark-bronze curtain-wall atrium panels framed in bold dusty-rose mauve moldings, tall narrow full-height vertical corner glass slots, gold-framed 4-pane square windows, ground-floor parking portal, beige utility annex, and red-white barrier gate.',
    position: { x: -132.5, y: 0, z: 582.0 },
    rotationY: 0.0372,
    bounds: { x: 45.0, y: 41.5, z: 28.0 },
    focusCamera: { x: -178.0, y: 14.0, z: 585.0 },
    focusTarget: { x: -132.5, y: 18.0, z: 582.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 45.0;
    const d = 28.0;
    const hw = w * 0.5; // 22.5
    const hd = d * 0.5; // 14.0
    const fx = -hw; // West face overlooking 19A St

    // Ground stone promenade apron
    this.addBox(ctx, group, w + 1.0, 0.24, d + 1.0, m.brickSidewalk, 0, 0.12, 0, false);

    // =========================================================================
    // 1. PROCEDURAL TEXTURES: MAUVE-FRAMED BRONZE ATRIUM GLASS & GOLD-FRAMED WINDOWS
    // =========================================================================
    const bronzeAtriumGlassMat = ctx.signage.getOrCreate('mauve_tower_bronze_atrium_v1', {
      width: 512,
      height: 768,
      metalness: 0.45,
      roughness: 0.14,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.03,
      nightEmissiveIntensity: 0.42,
      draw: (c, cw, ch) => {
        // Dark reflective bronze-charcoal curtain-wall sky gradient
        const g = c.createLinearGradient(0, 0, cw * 0.4, ch);
        g.addColorStop(0, '#2a3038');
        g.addColorStop(0.45, '#3b3d3b');
        g.addColorStop(0.75, '#4c463c');
        g.addColorStop(1, '#262930');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);

        const cols = 4;
        const rows = 5;
        const colW = cw / cols;
        const rowH = ch / rows;

        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const x0 = col * colW;
            const y0 = r * rowH;
            // Subtle warm gold reflection variation per pane
            c.fillStyle = (r + col) % 2 === 0 ? 'rgba(217,178,116,0.12)' : 'rgba(15,23,42,0.16)';
            c.fillRect(x0 + 6, y0 + 6, colW - 12, rowH - 12);

            // Photo-matched angled open awning/hopper window glints on a few panes (Photo 9 & 13!)
            if ((r === 2 && col === 1) || (r === 2 && col === 2) || (r === 3 && col === 1) || (r === 3 && col === 2)) {
              c.fillStyle = '#0f172a';
              c.fillRect(x0 + 14, y0 + 26, colW - 28, rowH - 40);
              c.fillStyle = '#d4a359';
              c.beginPath();
              c.moveTo(x0 + 14, y0 + 26);
              c.lineTo(x0 + colW - 14, y0 + 26);
              c.lineTo(x0 + colW - 8, y0 + rowH - 18);
              c.lineTo(x0 + 20, y0 + rowH - 18);
              c.closePath();
              c.fill();
              c.fillStyle = 'rgba(30,41,59,0.72)';
              c.fillRect(x0 + 20, y0 + 34, colW - 40, rowH - 58);
            }
          }
        }

        // Crisp dark bronze-gold mullion grid
        c.fillStyle = '#786248';
        for (let col = 0; col <= cols; col++) {
          c.fillRect(col * colW - 4, 0, 8, ch);
        }
        for (let r = 0; r <= rows; r++) {
          c.fillRect(0, r * rowH - 4, cw, 8);
        }
      },
    });

    const goldFramedWindowMat = ctx.signage.getOrCreate('mauve_tower_gold_window_v1', {
      width: 128,
      height: 128,
      metalness: 0.3,
      roughness: 0.24,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 0.45,
      draw: (c, cw, ch) => {
        // Thick warm golden-ochre window casing (signature detail in Photos 9 & 13!)
        c.fillStyle = '#c59245';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#33373d';
        c.fillRect(12, 12, cw - 24, ch - 24);
        // 4-pane golden mullion cross
        c.fillStyle = '#c59245';
        c.fillRect(cw * 0.5 - 4, 12, 8, ch - 24);
        c.fillRect(12, ch * 0.44 - 4, cw - 24, 8);
        // Subtle sky reflection sheen
        c.fillStyle = 'rgba(255,244,214,0.16)';
        c.fillRect(16, 16, cw * 0.34, ch * 0.24);
      },
    });

    const mauveTrimMat = m.alGurgRoseTerracotta;
    const creamBodyMat = m.alGurgCreamStucco;

    // =========================================================================
    // 2. MAIN 12-STORY WARM CREAM-APRICOT TOWER MASSING (y = 0.24..40.2)
    // =========================================================================
    const h = 39.8;
    // Main front + rear tower mass (split around a realistic recessed central light-well on South flank, Photo 13!)
    this.addBox(ctx, group, w - 0.8, h, d - 1.2, creamBodyMat, 0.2, 0.24 + h * 0.5, 0, true);
    // Projecting front-south and rear-south wing cheeks creating the subtle flank light-well shadow seen in Photo 13!
    this.addBox(ctx, group, 14.5, h, 1.4, creamBodyMat, fx + 7.2, 0.24 + h * 0.5, hd - 0.7, true);
    this.addBox(ctx, group, 14.0, h, 1.4, creamBodyMat, hw - 7.0, 0.24 + h * 0.5, hd - 0.7, true);

    // =========================================================================
    // 3. HERO FRONT (19A ST WEST) FACADE: TWIN MAUVE-FRAMED BRONZE ATRIUM PANELS
    // =========================================================================
    // Two massive stacked rectangular mauve-molded frames surrounding bronze curtain walls (Photos 9 & 13!)
    for (const [py, ph] of [
      [14.2, 11.4], // Lower 4-story glass atrium panel (y = 8.5..19.9)
      [30.2, 11.4], // Upper 4-story glass atrium panel (y = 24.5..35.9)
    ] as const) {
      const pw = 11.6;
      const frameT = 1.05;
      // Outer thick projecting dusty-rose / mauve molded border frame
      this.addBox(ctx, group, 0.72, frameT, pw + frameT * 2, mauveTrimMat, fx - 0.28, py + ph * 0.5 + frameT * 0.5, 0, true);
      this.addBox(ctx, group, 0.72, frameT, pw + frameT * 2, mauveTrimMat, fx - 0.28, py - ph * 0.5 - frameT * 0.5, 0, true);
      this.addBox(ctx, group, 0.72, ph, frameT, mauveTrimMat, fx - 0.28, py, -pw * 0.5 - frameT * 0.5, true);
      this.addBox(ctx, group, 0.72, ph, frameT, mauveTrimMat, fx - 0.28, py, pw * 0.5 + frameT * 0.5, true);
      // Recessed dark-bronze reflective curtain-wall atrium panel
      this.addPlane(ctx, group, pw, ph, bronzeAtriumGlassMat, fx - 0.16, py, 0, -Math.PI / 2);
    }

    // TWO FULL-HEIGHT NARROW VERTICAL DARK-BRONZE GLASS CORNER SLOTS (Photo 9 & 13!)
    for (const slotZ of [-hd + 2.0, hd - 2.0]) {
      this.addBox(ctx, group, 0.45, h - 2.6, 1.85, m.trioDarkGranite, fx - 0.04, 2.2 + (h - 2.6) * 0.5, slotZ, false);
      this.addPlane(ctx, group, 1.55, h - 3.0, bronzeAtriumGlassMat, fx - 0.28, 2.2 + (h - 3.0) * 0.5, slotZ, -Math.PI / 2);
    }

    // Columns of signature GOLD-FRAMED 4-PANE SQUARE WINDOWS flanking the mauve panels (Photo 9 & 13!)
    const floorH = 3.1;
    for (let f = 0; f < 12; f++) {
      const fy = 2.6 + f * floorH;
      // Left & right full-height columns between the corner slots and mauve atrium frames
      for (const wz of [-8.8, 8.8]) {
        this.addPlane(ctx, group, 2.05, 1.95, goldFramedWindowMat, fx - 0.24, fy, wz, -Math.PI / 2);
      }
      // Intermediate floors between & below the two giant mauve glass panels (floors 0, 1, 6, 7, 11)
      if (f === 1 || f === 6 || f === 7) {
        for (const wz of [-3.6, 0, 3.6]) {
          this.addPlane(ctx, group, 2.1, 1.95, goldFramedWindowMat, fx - 0.24, fy, wz, -Math.PI / 2);
        }
      }
    }

    // Ground-floor recessed mauve-framed parking garage portal + TO LET sign + RTA P post (Photo 9!)
    this.addBox(ctx, group, 0.9, 3.6, 8.6, m.trioDarkGranite, fx + 0.1, 2.04, 0, false);
    this.addBox(ctx, group, 1.25, 0.72, 9.6, mauveTrimMat, fx - 0.45, 4.15, 0, true);
    this.addBox(ctx, group, 0.85, 3.85, 0.72, mauveTrimMat, fx - 0.22, 2.16, -4.6, true);
    this.addBox(ctx, group, 0.85, 3.85, 0.72, mauveTrimMat, fx - 0.22, 2.16, 4.6, true);
    // Small TO LET plaque & blue RTA parking post
    this.addPlane(ctx, group, 1.1, 1.5, m.alNoorToLetSign, fx - 0.28, 2.4, -6.2, -Math.PI / 2);
    const rtaPost = ctx.furniture.createRtaParkingPost();
    rtaPost.position.set(fx - 1.5, 0.24, -7.8);
    rtaPost.rotation.y = -Math.PI / 2;
    rtaPost.userData.preserveTrueScale = true;
    group.add(rtaPost);

    // =========================================================================
    // 4. SOUTH FLANK (PHOTO 13!): SERVICE WINDOWS, BEIGE UTILITY ANNEX & BARRIER GATE
    // =========================================================================
    for (let f = 1; f < 12; f++) {
      const fy = 2.6 + f * floorH;
      // Front-south wing (small recessed service windows)
      for (const sx of [fx + 4.8, fx + 9.2]) {
        this.addBox(ctx, group, 1.1, 1.05, 0.22, m.trioDarkGranite, sx, fy, hd - 0.04, false);
      }
      // Mid recessed light-well windows
      for (const sx of [-5.0, -0.5, 4.0]) {
        this.addBox(ctx, group, 1.1, 1.05, 0.22, m.trioDarkGranite, sx, fy, hd - 0.62, false);
      }
      // Rear-south wing windows
      for (const sx of [10.5, 15.2, 19.2]) {
        this.addBox(ctx, group, 1.1, 1.05, 0.22, m.trioDarkGranite, sx, fy, hd - 0.04, false);
      }
      // North flank & Rear East windows
      for (const nx of [-14.0, -7.0, 0, 7.0, 14.0]) {
        this.addBox(ctx, group, 1.35, 1.25, 0.22, m.alGurgWindowBrown, nx, fy, -hd + 0.56, false);
      }
      for (const ez of [-9.0, -3.0, 3.0, 9.0]) {
        this.addBox(ctx, group, 0.22, 1.55, 2.2, m.alGurgWindowBrown, hw - 0.16, fy, ez, false);
      }
    }

    // Low beige DEWA/utility substation annex with warm-tan louvered doors on South flank (Photo 13!)
    this.addBox(ctx, group, 9.2, 4.2, 3.4, creamBodyMat, fx + 5.8, 2.34, hd + 1.1, true);
    this.addBox(ctx, group, 2.8, 2.65, 0.18, m.louverDoor, fx + 3.2, 1.56, hd + 2.82, false);
    this.addBox(ctx, group, 3.2, 2.65, 0.18, m.louverDoor, fx + 8.0, 1.56, hd + 2.82, false);
    // White perimeter driveway wall & red-and-white automated barrier arm (Photo 13 bottom-right!)
    this.addBox(ctx, group, 3.8, 2.1, 0.55, m.alNoorWhiteCladding, fx + 12.8, 1.29, hd + 1.4, false);
    this.addBox(ctx, group, 0.42, 1.1, 0.42, m.barrierWhite, fx + 15.6, 0.79, hd + 1.4, false);
    this.addBox(ctx, group, 4.2, 0.12, 0.1, m.barrierRed, fx + 17.8, 1.08, hd + 1.4, false);
    this.addBox(ctx, group, 1.8, 0.13, 0.11, m.barrierWhite, fx + 17.8, 1.08, hd + 1.4, false);

    // =========================================================================
    // 5. CLASSICAL STEPPED CREAM CORNICE & ROOFTOP HEADHOUSE (Photo 13 top!)
    // =========================================================================
    const roofY = 0.24 + h;
    this.addBox(ctx, group, w + 0.2, 0.85, d + 0.2, m.p557SandBeige, 0.1, roofY + 0.42, 0, true);
    this.addBox(ctx, group, w - 0.4, 0.55, d - 0.4, creamBodyMat, 0.1, roofY + 1.1, 0, false);
    this.addBox(ctx, group, 12.0, 2.2, 10.0, creamBodyMat, 3.5, roofY + 1.1, 0, true);
  }
}
