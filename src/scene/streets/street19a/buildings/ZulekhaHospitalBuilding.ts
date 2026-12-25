import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Zulekha Hospital, Dubai — Al Nahda 2 (38 St × 19A St × 204th Rd Compound, SE of Al Nahda Pond Park).
 *
 * Photo-matched 360° architecture (Captures 36, 37, 38, 39) at exact 1:1 OpenStreetMap coordinates:
 * - Main Original G+4 North Wing (OSM Way 377464332: 65.4 m × 30.2 m × 22.8 m):
 *   - Cool pearl-silver-grey stone cladding with vertical fluted pilasters & stepped cornice parapet
 *   - North (38 St, Capture 38): Wide full-height dark teal-blue glass corner curtain-wall bays,
 *     4 central columns of 5-story horizontal ribbon windows, two subtle pyramidal rooftop skylight crowns,
 *     and bilingual "Zulekha Hospital [emblem] مستشفى زليخة" parapet signage
 *   - West (19A St, Capture 37): 4 full-height vertical teal-blue glass slits flanking 3 central
 *     ribbon-window bays, bilingual parapet signage, white peaked tensile-fabric ER drop-off canopy,
 *     and crimson EMERGENCY / الطوارئ ambulance bay
 * - South Modern G+5 Glass Expansion Wing (OSM Way 1118027197: 73.6 m × 33.4 m × 23.8 m, Captures 36 & 37):
 *   - Sleek floor-to-ceiling seafoam/teal-silver reflective glass curtain wall with crisp vertical mullions
 *     and frosted horizontal floor spandrels wrapping South (204th Rd), West (19A St), and East
 *   - Rounded/chamfered silver-aluminum SW corner stair/elevator core with horizontal corner ribbon windows
 *   - Stepped rooftop MEP penthouse + large illuminated rooftop "Zulekha Hospital [globe] مستشفى زليخة"
 *     signage mounted on a rooftop steel frame facing 204th Rd
 *   - Ground promenade: 6 projecting open-frame steel pergola canopies, recessed dark-teal main entrance,
 *     and 4 manicured date palm trees
 * - Connecting Full-Height Glazed Clinical Atrium / Skybridge + bold blue "24x7 Pharmacy" West sign (Capture 37)
 * - Iconic light-grey scalloped-arch compound perimeter wall along 38 St (Capture 38) + parked Dubai ambulances
 */
export class ZulekhaHospitalBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'zulekha_hospital_dubai',
    name: 'Zulekha Hospital, Dubai',
    godotSlug: 'zulekha_hospital_dubai',
    street: 'street19a',
    category: 'building',
    summary:
      '1:1 OSM Zulekha Hospital Dubai complex (Main G+4 North Wing Way 377464332 + Modern Full-Glass G+5 South Expansion Wing Way 1118027197) with seafoam curtain-wall glass, rounded silver corner core, 6 steel entry pergolas, 24x7 Pharmacy skybridge, peaked white ER canopy, and scalloped-arch perimeter wall.',
    position: { x: -72.5, y: 0, z: 790.0 },
    rotationY: 0.0321,
    bounds: { x: 76.0, y: 26.5, z: 78.0 },
    focusCamera: { x: -134.0, y: 18.0, z: 724.0 },
    focusTarget: { x: -72.5, y: 11.5, z: 778.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;

    // -------------------------------------------------------------------------
    // 1. COMPOUND PLINTH & BUILDING-OWNED SIGNAGE / CURTAIN-WALL TEXTURES
    // -------------------------------------------------------------------------
    this.addBox(ctx, group, 76.0, 0.24, 78.0, m.parkGreyPaver, 0, 0.12, 0, false);

    // 1a. Bilingual "Zulekha Hospital [Blue-Green Globe] مستشفى زليخة" Parapet & Rooftop Signage
    const drawZulekhaBrand = (
      c: CanvasRenderingContext2D,
      w: number,
      h: number,
      bg: string | null,
      textColor: string,
    ) => {
      if (bg) {
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
      } else {
        c.clearRect(0, 0, w, h);
        c.fillStyle = 'rgba(226,232,240,0.92)';
        c.fillRect(0, h * 0.14, w, h * 0.72);
      }

      // English wordmark (left)
      c.fillStyle = textColor;
      c.font = '900 52px Georgia, serif';
      c.textAlign = 'right';
      c.textBaseline = 'middle';
      c.fillText('Zulekha Hospital', w * 0.445, h * 0.54);

      // Iconic circular blue & green Zulekha ribbon-globe emblem (center, Captures 36 & 37)
      const cx = w * 0.5;
      const cy = h * 0.52;
      const r = h * 0.36;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx, cy, r + 4, 0, Math.PI * 2);
      c.fill();
      // Upper-left royal blue crescent
      c.fillStyle = '#1d4ed8';
      c.beginPath();
      c.arc(cx, cy, r, Math.PI * 0.65, Math.PI * 1.85);
      c.fill();
      // Lower-right lime/emerald green swoosh
      c.fillStyle = '#65a30d';
      c.beginPath();
      c.arc(cx, cy, r, -Math.PI * 0.25, Math.PI * 0.85);
      c.fill();
      // White inner care-swoosh ribbon
      c.strokeStyle = '#ffffff';
      c.lineWidth = 7;
      c.beginPath();
      c.arc(cx - 2, cy + 4, r * 0.62, Math.PI * 1.05, Math.PI * 1.95);
      c.stroke();

      // Arabic wordmark (right)
      c.fillStyle = textColor;
      c.font = '900 54px "Tahoma", sans-serif';
      c.textAlign = 'left';
      c.fillText('مستشفى زليخة', w * 0.555, h * 0.54);
    };

    const parapetSignMat = ctx.signage.getOrCreate('zulekha_hospital_parapet_sign_v2', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.82,
      draw: (c, w, h) => drawZulekhaBrand(c, w, h, '#d6dce3', '#1e3a8a'),
    });

    const rooftopSignMat = ctx.signage.getOrCreate('zulekha_hospital_rooftop_sign_v2', {
      width: 1024,
      height: 144,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.88,
      draw: (c, w, h) => drawZulekhaBrand(c, w, h, '#e2e8f0', '#1d4ed8'),
    });

    // 1b. Seafoam/Teal-Silver Reflective Glass Curtain-Wall Texture for South Expansion Wing (Captures 36 & 37!)
    const expansionGlassMat = ctx.signage.getOrCreate('zulekha_expansion_curtain_wall_v1', {
      width: 1024,
      height: 512,
      roughness: 0.16,
      metalness: 0.42,
      emissiveColor: 0x99c2c9,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.34,
      draw: (c, cw, ch) => {
        // Seafoam-teal reflective sky gradient
        const grad = c.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#8db4ba');
        grad.addColorStop(0.45, '#739da4');
        grad.addColorStop(1, '#587f87');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);

        // 6 horizontal floors: alternating reflective vision glass & lighter frosted teal-silver spandrel bands
        const rows = 6;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          // Vision glass band
          c.fillStyle = 'rgba(30,62,72,0.38)';
          c.fillRect(0, y0 + 6, cw, rowH * 0.58);
          // Lighter frosted horizontal spandrel strip
          c.fillStyle = 'rgba(203,218,220,0.45)';
          c.fillRect(0, y0 + rowH * 0.64, cw, rowH * 0.32);
          // Crisp dark horizontal transom seam
          c.fillStyle = '#334e56';
          c.fillRect(0, y0, cw, 3);
        }

        // Crisp vertical dark-teal curtain-wall mullions (16 bays across texture)
        const cols = 16;
        const colW = cw / cols;
        c.fillStyle = '#2b444c';
        for (let i = 0; i <= cols; i++) {
          c.fillRect(i * colW - 2, 0, 4, ch);
        }
        // Subtle diagonal sky reflection sheen
        const sheen = c.createLinearGradient(0, 0, cw * 0.6, ch);
        sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
        sheen.addColorStop(1, 'rgba(255,255,255,0.12)');
        c.fillStyle = sheen;
        c.fillRect(0, 0, cw, ch);
      },
    });

    // 1c. Bold Blue "24x7 Pharmacy" Atrium Sign (Capture 37) & Crimson "EMERGENCY / الطوارئ" Sign
    const pharmacySignMat = ctx.signage.getOrCreate('zulekha_24x7_pharmacy_v1', {
      width: 512,
      height: 112,
      emissiveColor: 0xbfdbfe,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.85,
      draw: (c, w, h) => {
        c.fillStyle = '#1e40af';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('24x7 Pharmacy', w * 0.5, h * 0.52);
      },
    });

    const erSignMat = ctx.signage.getOrCreate('zulekha_hospital_er_sign_v1', {
      width: 512,
      height: 96,
      emissiveColor: 0xffd6d6,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, w, h) => {
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('EMERGENCY · الطوارئ', w * 0.5, h * 0.52);
      },
    });

    // -------------------------------------------------------------------------
    // 2. MAIN ORIGINAL G+4 NORTH WING (OSM WAY 377464332: 65.4 m × 30.2 m × 22.8 m)
    //    Captures 37 & 38!
    // -------------------------------------------------------------------------
    const mainW = 65.4;
    const mainD = 30.2;
    const mainH = 20.6;
    const parapetH = 2.4;
    const mainGroup = new THREE.Group();
    mainGroup.position.set(2.5, 0.2, -21.1);
    group.add(mainGroup);

    // Core pearl-silver-grey stone cladding + stepped classical-modern cornice & attic parapet
    this.addBox(ctx, mainGroup, mainW, mainH, mainD, m.silverCompositeGrid, 0, mainH * 0.5, 0);
    this.addBox(ctx, mainGroup, mainW + 1.0, 0.65, mainD + 1.0, m.alNoorWhiteCladding, 0, mainH + 0.32, 0);
    this.addBox(ctx, mainGroup, mainW + 0.45, parapetH, mainD + 0.45, m.silverCompositeGrid, 0, mainH + 0.65 + parapetH * 0.5, 0);
    this.addBox(ctx, mainGroup, mainW + 0.85, 0.3, mainD + 0.85, m.whiteCompositeGrid, 0, mainH + parapetH + 0.8, 0);

    // Subtle twin pyramidal rooftop skylight crowns peeking above the North parapet (Capture 38!)
    for (const sx of [-4.5, 4.5]) {
      this.addCone(ctx, mainGroup, 3.6, 1.5, m.p557SandBeige, sx, mainH + parapetH + 1.5, -2.0, 4, false);
    }
    this.addBox(ctx, mainGroup, 20.0, 2.0, 10.0, m.rooftopConcrete, 0, mainH + 1.0, 0, false);

    // North (-Z, 38 St — Capture 38!) & South (+Z, Courtyard) Long Facades
    for (const zSign of [-1, 1] as const) {
      const faceZ = zSign * (mainD * 0.5);
      // Wide full-height dark teal-blue glass corner curtain-wall bays at BOTH ends (Capture 38!)
      for (const cx of [-25.5, 25.5]) {
        this.addBox(ctx, mainGroup, 7.6, mainH - 0.8, 0.5, m.alNoorCobaltGlass, cx, mainH * 0.5 + 0.2, faceZ + zSign * 0.16);
        for (const mx of [-2.4, 0, 2.4]) {
          this.addBox(ctx, mainGroup, 0.12, mainH - 0.8, 0.56, m.trioAluminum, cx + mx, mainH * 0.5 + 0.2, faceZ + zSign * 0.2, false);
        }
      }
      // Vertical fluted pilasters separating the 4 central ribbon-window columns & corner glass bays
      for (const px of [-31.8, -20.8, -12.6, -4.4, 4.4, 12.6, 20.8, 31.8]) {
        this.addBox(ctx, mainGroup, 1.45, mainH, 0.68, m.alNoorWhiteCladding, px, mainH * 0.5, faceZ + zSign * 0.26);
      }
      // 4 central columns × 5 stories of horizontal dark teal-blue ribbon windows (Capture 38!)
      for (let floor = 0; floor < 5; floor++) {
        const wy = 2.6 + floor * 3.75;
        const wh = floor === 0 ? 2.4 : 1.75;
        for (const wx of [-16.7, -8.5, 0, 8.5, 16.7]) {
          this.addBox(ctx, mainGroup, 6.2, wh, 0.32, m.alNoorCobaltGlass, wx, wy, faceZ + zSign * 0.14);
        }
        this.addBox(ctx, mainGroup, 41.0, 0.22, 0.26, m.whiteCompositeGrid, 0, wy - wh * 0.5 - 0.24, faceZ + zSign * 0.12, false);
      }
    }

    // West (-X, 19A St — Capture 37!) & East (+X) End Elevations:
    // 4 full-height vertical teal-blue glass slits flanking 3 central ribbon-window columns!
    for (const xSign of [-1, 1] as const) {
      const faceX = xSign * (mainW * 0.5);
      // 6 pronounced vertical pilasters
      for (const pz of [-14.4, -9.2, -4.6, 0, 4.6, 9.2, 14.4]) {
        this.addBox(ctx, mainGroup, 0.72, mainH, 1.25, m.alNoorWhiteCladding, faceX + xSign * 0.24, mainH * 0.5, pz);
      }
      // 4 full-height narrow vertical teal-blue glass slits (2 on left, 2 on right — iconic in Capture 37!)
      for (const slitZ of [-12.6, -10.5, 10.5, 12.6]) {
        this.addBox(ctx, mainGroup, 0.42, mainH - 1.4, 1.45, m.alNoorCobaltGlass, faceX + xSign * 0.16, mainH * 0.5 + 0.2, slitZ);
      }
      // 3 central columns × 5 stories of horizontal ribbon windows (Capture 37!)
      for (let floor = 0; floor < 5; floor++) {
        const wy = 2.6 + floor * 3.75;
        const wh = floor === 0 ? 2.4 : 1.75;
        for (const wz of [-6.9, -2.3, 2.3, 6.9]) {
          this.addBox(ctx, mainGroup, 0.34, wh, 3.2, m.alNoorCobaltGlass, faceX + xSign * 0.14, wy, wz);
        }
      }
    }

    // Illuminated bilingual parapet signs on North (38 St) & West (19A St) facades (Captures 37 & 38!)
    this.addPlane(ctx, mainGroup, 36.0, 2.25, parapetSignMat, 0, mainH + 1.85, -(mainD * 0.5 + 0.32), Math.PI);
    this.addPlane(ctx, mainGroup, 26.0, 2.15, parapetSignMat, -(mainW * 0.5 + 0.32), mainH + 1.85, 0, -Math.PI / 2);

    // White peaked tensile-fabric ER drop-off canopy & crimson EMERGENCY sign on West (-X, 19A St — Capture 37!)
    this.addBox(ctx, mainGroup, 5.2, 0.24, 10.5, m.mosqueTensileSail, -(mainW * 0.5 + 2.8), 4.1, -2.0, false);
    this.addCone(ctx, mainGroup, 3.8, 1.35, m.mosqueTensileSail, -(mainW * 0.5 + 2.8), 4.9, -2.0, 4, false);
    for (const pz of [-6.6, 2.6]) {
      this.addCylinder(ctx, mainGroup, 0.16, 0.2, 4.1, m.alNoorWhiteCladding, -(mainW * 0.5 + 5.0), 2.05, pz, 8);
    }
    this.addPlane(ctx, mainGroup, 6.2, 0.95, erSignMat, -(mainW * 0.5 + 0.32), 3.8, 7.5, -Math.PI / 2);

    // -------------------------------------------------------------------------
    // 3. MODERN G+5 FULL-GLASS SOUTH EXPANSION WING (OSM WAY 1118027197)
    //    Captures 36 & 37! Seafoam curtain wall, rounded SW silver corner core,
    //    6 steel-frame entry pergolas, rooftop steel-frame signage & stepped penthouse
    // -------------------------------------------------------------------------
    const expW = 73.6;
    const expD = 33.4;
    const expH = 22.4;
    const expGroup = new THREE.Group();
    expGroup.position.set(-2.5, 0.2, 21.7);
    group.add(expGroup);

    // Main structural core + metallic silver-grey roof fascia trim
    this.addBox(ctx, expGroup, expW, expH, expD, m.silverCompositeGrid, 0, expH * 0.5, 0);
    this.addBox(ctx, expGroup, expW + 0.6, 0.85, expD + 0.6, m.alNoorWhiteCladding, 0, expH + 0.42, 0);

    // Full-height seafoam/teal-silver reflective glass curtain walls wrapping South (+Z), West (-X), East (+X), North (-Z)
    // South (+Z, 204th Rd — Capture 36! Glass spans 62 m leaving the 10.5 m silver corner stair core on the West/-X end)
    this.addPlane(ctx, expGroup, expW - 11.0, expH - 0.6, expansionGlassMat, 5.2, expH * 0.5, expD * 0.5 + 0.08, 0);
    // West (-X, 19A St — Capture 37! Glass spans 24 m leaving the silver corner stair core on the South/+Z end)
    this.addPlane(ctx, expGroup, expD - 9.0, expH - 0.6, expansionGlassMat, -(expW * 0.5 + 0.08), expH * 0.5, -4.4, -Math.PI / 2);
    // East (+X) & North (-Z) curtain walls
    this.addPlane(ctx, expGroup, expD - 2.0, expH - 0.6, expansionGlassMat, expW * 0.5 + 0.08, expH * 0.5, 0, Math.PI / 2);
    this.addPlane(ctx, expGroup, expW - 4.0, expH - 0.6, expansionGlassMat, 0, expH * 0.5, -(expD * 0.5 + 0.08), Math.PI);

    // Rounded/chamfered silver-aluminum SW corner stair/elevator tower (left in Capture 36, right in Capture 37!)
    const coreW = 11.2;
    const coreD = 9.4;
    const coreX = -expW * 0.5 + coreW * 0.5 - 0.2;
    const coreZ = expD * 0.5 - coreD * 0.5 + 0.2;
    this.addBox(ctx, expGroup, coreW, expH + 1.1, coreD, m.alNoorWhiteCladding, coreX, (expH + 1.1) * 0.5, coreZ);
    // Horizontal corner ribbon windows on the SW silver stair core
    for (let fl = 1; fl < 6; fl++) {
      const wy = 2.4 + fl * 3.5;
      this.addBox(ctx, expGroup, coreW - 2.2, 1.35, 0.22, m.alNoorCobaltGlass, coreX, wy, coreZ + coreD * 0.5 + 0.04, false);
      this.addBox(ctx, expGroup, 0.22, 1.35, coreD - 2.2, m.alNoorCobaltGlass, coreX - coreW * 0.5 - 0.04, wy, coreZ, false);
    }

    // Stepped rooftop mechanical penthouse visible in Capture 37!
    this.addBox(ctx, expGroup, 26.0, 2.8, 16.0, m.alNoorWhiteCladding, -10.0, expH + 1.8, 1.0, false);
    this.addBox(ctx, expGroup, 14.0, 2.4, 10.0, m.silverCompositeGrid, -12.0, expH + 4.4, 0.0, false);

    // Large illuminated rooftop "Zulekha Hospital [globe] مستشفى زليخة" sign facing 204th Rd (Capture 36!)
    this.addPlane(ctx, expGroup, 40.0, 3.1, rooftopSignMat, 4.0, expH + 2.3, expD * 0.5 + 0.24, 0);

    // Ground-floor South (+Z, 204th Rd) promenade: recessed dark-teal entrance + 6 open steel pergola canopies (Capture 36!)
    this.addBox(ctx, expGroup, 22.0, 4.2, 2.2, m.alNoorTealBand, 4.0, 2.1, expD * 0.5 - 0.4, false);
    for (let px = -21.0; px <= 24.0; px += 9.0) {
      // Open-frame steel canopy roof beams + slender front posts
      this.addBox(ctx, expGroup, 6.8, 0.24, 3.8, m.trioAluminum, px, 6.2, expD * 0.5 + 1.9, false);
      this.addCylinder(ctx, expGroup, 0.09, 0.1, 6.2, m.darkSteel, px - 3.1, 3.1, expD * 0.5 + 3.6, 6);
      this.addCylinder(ctx, expGroup, 0.09, 0.1, 6.2, m.darkSteel, px + 3.1, 3.1, expD * 0.5 + 3.6, 6);
    }
    // 4 signature date palms along the South 204th Rd entrance forecourt (Capture 36!)
    for (const palmX of [-22.0, -9.5, 7.5, 21.5]) {
      const palm = ctx.furniture.createParkTree(1.25);
      palm.position.set(palmX, 0.04, expD * 0.5 + 5.2);
      expGroup.add(palm);
    }

    // -------------------------------------------------------------------------
    // 4. FULL-HEIGHT GLAZED CLINICAL ATRIUM SKYBRIDGE + "24x7 Pharmacy" SIGN (Capture 37)
    // -------------------------------------------------------------------------
    this.addBox(ctx, group, 58.0, 17.5, 11.6, m.alNoorCobaltGlass, -1.0, 9.6, -0.5);
    this.addBox(ctx, group, 58.4, 0.65, 11.8, m.alNoorWhiteCladding, -1.0, 18.4, -0.5, false);
    // Bold blue "24x7 Pharmacy" sign facing West (-X, 19A St — Capture 37!)
    this.addPlane(ctx, group, 9.8, 2.1, pharmacySignMat, -30.25, 4.6, -0.5, -Math.PI / 2);

    // -------------------------------------------------------------------------
    // 5. ICONIC SCALLOPED-ARCH COMPOUND WALL (Capture 38) & AMBULANCES
    // -------------------------------------------------------------------------
    const wallY = 1.45;
    for (const [segStart, segEnd] of [
      [-37.0, -9.0],
      [9.0, 37.0],
    ] as const) {
      const segW = segEnd - segStart;
      const segCx = (segStart + segEnd) * 0.5;
      this.addBox(ctx, group, segW, 2.5, 0.38, m.silverCompositeGrid, segCx, wallY, -38.4);
      // Repeating light-grey arched cutouts & capped pilasters (Capture 38!)
      for (let x = segStart + 1.8; x <= segEnd - 1.2; x += 3.6) {
        this.addBox(ctx, group, 0.48, 2.75, 0.54, m.alNoorWhiteCladding, x, wallY + 0.1, -38.4);
        if (x + 1.8 < segEnd) {
          this.addBox(ctx, group, 2.4, 1.75, 0.44, m.alNoorWhiteCladding, x + 1.8, wallY - 0.1, -38.4, false);
        }
      }
    }

    // Landscaped forecourt trees & parked Dubai Ambulances
    for (const [tx, tz] of [
      [-33.5, -24.0],
      [-11.5, -34.5],
      [11.5, -34.5],
    ] as const) {
      const tree = ctx.furniture.createParkTree(1.1);
      tree.position.set(tx, 0.24, tz);
      group.add(tree);
    }

    const amb1 = ctx.vehicles.createHiAceVan();
    amb1.position.set(-18.0, 0.24, -36.0);
    amb1.rotation.y = Math.PI * 0.5;
    group.add(amb1);
    const amb2 = ctx.vehicles.createHiAceVan();
    amb2.position.set(-34.8, 0.24, -22.5);
    amb2.rotation.y = 0;
    group.add(amb2);
  }
}
