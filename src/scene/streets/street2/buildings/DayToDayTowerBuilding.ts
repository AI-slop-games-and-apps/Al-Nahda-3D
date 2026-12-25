import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Builds a smooth convex-curved architectural extrusion along the +X facade,
 * spanning local Z in [-halfSpanZ, +halfSpanZ] and local Y in [0, heightY].
 *
 * Uses pure +1 determinant rotation (rotateX(-PI/2) then rotateY(-PI/2)):
 *   shape.x -> local +Z
 *   shape.y -> local +X (outward projection)
 *   extrudeZ -> local +Y (vertical height)
 */
function createCurvedBalconyGeo(
  halfSpanZ: number,
  edgeProjX: number,
  bowProjX: number,
  heightY: number,
  backX: number | 'shell',
  shellThickness = 0.12,
  segments = 18,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const arcX = (z: number): number => {
    const u = z / halfSpanZ; // -1..+1
    return edgeProjX + bowProjX * (1 - u * u);
  };

  // Outer convex arc from -halfSpanZ to +halfSpanZ
  shape.moveTo(-halfSpanZ, arcX(-halfSpanZ));
  for (let i = 1; i <= segments; i++) {
    const z = -halfSpanZ + (2 * halfSpanZ * i) / segments;
    shape.lineTo(z, arcX(z));
  }

  if (backX === 'shell') {
    // Inner concentric arc for curved glass balustrade or handrail
    for (let i = segments; i >= 0; i--) {
      const z = -halfSpanZ + (2 * halfSpanZ * i) / segments;
      shape.lineTo(z, arcX(z) - shellThickness);
    }
  } else {
    // Straight back edge anchored into the recessed balcony wall
    shape.lineTo(halfSpanZ, backX);
    shape.lineTo(-halfSpanZ, backX);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: heightY,
    bevelEnabled: false,
    curveSegments: segments,
  });
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Day to Day Hypermarket & Residential Tower (دي تو دي) — Amman St (D97), OSM Way 377464159 (62.2 m × 31.78 m).
 * Positioned south of the cross-street directly across from City Exchange / Rapid 5 Tower.
 *
 * Photo-matched architecture & textures:
 * - Massive 2-story retail podium (62.2 m × 31.78 m × 9.2 m):
 *   - Ground floor: Vibrant Day to Day hypermarket storefront with central crimson-red floral entrance
 *     archway, metallic entry handrail, colorful lifestyle/family window graphics, and diagonal striped
 *     promo columns underneath the iconic off-white fascia with red-blue-red "DAY TO DAY / دي تو دي" 3D lettering
 *   - Mezzanine floor: Continuous aluminum-mullioned reflective glass showroom with vertical promo banners,
 *     topped by a mottled warm sandstone/travertine stone-panel parapet frieze
 * - 13-story (G+12, ~47.2 m) warm cream/sandstone residential tower rising from the podium:
 *   - True convex-curved (bowed) central balcony stack (11 floors) split down the middle by a continuous
 *     vertical cream dividing pier, with curved teal-glass balustrades, slim handrails, and recessed dark shadow bays
 *   - Flanked by thick cream side piers and full-height blue-teal reflective glass curtain-wall wings
 *     with floor-by-floor horizontal aluminum spandrel mullions
 *   - Stepped cream parapet crown with recessed vertical decorative slots & rooftop telecom masts
 */
export class DayToDayTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_day_to_day_tower',
    name: 'Day to Day Hypermarket & Tower (دي تو دي)',
    godotSlug: 'amman_day_to_day_tower',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM landmark Day to Day Hypermarket & 13-story tower on Amman St (D97) (Way 377464159, 62.2 m × 31.78 m) with a 2-story mullioned-glass retail podium, photo-matched DAY TO DAY / دي تو دي red-blue-red fascia and storefront graphics, true convex-curved central balconies with central vertical spine, and twin blue-teal curtain-wall wings.',
    position: { x: 464.91, y: 0, z: 624.23 },
    rotationY: 0.0431,
    bounds: { x: 62.2, y: 47.2, z: 31.78 },
    focusCamera: { x: 540.0, y: 16.0, z: 624.0 },
    focusTarget: { x: 464.91, y: 20.0, z: 624.23 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const dX = 62.2;
    const wZ = 31.78;
    const podGroundH = 5.3;
    const podMezzH = 4.1;
    const podTotalH = podGroundH + podMezzH; // 9.4 m
    const floors = 11;
    const fH = 3.2;
    const towerH = floors * fH; // 35.2 m
    const topY = podTotalH + towerH; // 44.6 m
    const hx = dX * 0.5; // 31.1
    const hz = wZ * 0.5; // 15.89

    // 1. Photo-Matched Off-White "دي تو دي   DAY TO DAY" Fascia (Red-Blue-Red 3D Block Lettering)
    const dayToDayFasciaMat = ctx.signage.getOrCreate('amman_day_to_day_fascia_v2', {
      width: 1024,
      height: 160,
      roughness: 0.28,
      metalness: 0.06,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        // Subtle architectural off-white cladding panel with fine vertical panel seams
        const bgGrad = c.createLinearGradient(0, 0, 0, ch);
        bgGrad.addColorStop(0, '#eef1f4');
        bgGrad.addColorStop(0.5, '#f8fafc');
        bgGrad.addColorStop(1, '#e2e6ec');
        c.fillStyle = bgGrad;
        c.fillRect(0, 0, cw, ch);

        // Subtle vertical composite panel joints
        c.strokeStyle = 'rgba(148,163,184,0.35)';
        c.lineWidth = 1.5;
        for (let sx = 64; sx < cw; sx += 64) {
          c.beginPath();
          c.moveTo(sx, 0);
          c.lineTo(sx, ch);
          c.stroke();
        }
        // Top/bottom crisp aluminum trim shadows
        c.fillStyle = '#cbd5e1';
        c.fillRect(0, 0, cw, 5);
        c.fillStyle = '#94a3b8';
        c.fillRect(0, ch - 6, cw, 6);

        const draw3DText = (
          text: string,
          x: number,
          y: number,
          fill: string,
          font: string,
          skew = -0.14,
        ) => {
          c.save();
          c.translate(x, y);
          c.transform(1, 0, skew, 1, 0, 0);
          c.font = font;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          // 3D extruded drop shadow
          c.fillStyle = 'rgba(15,23,42,0.42)';
          c.fillText(text, 4, 5);
          c.fillStyle = fill;
          c.fillText(text, 0, 0);
          c.lineWidth = 1.6;
          c.strokeStyle = 'rgba(255,255,255,0.28)';
          c.strokeText(text, 0, 0);
          c.restore();
        };

        // Two repeating "دي تو دي   DAY TO DAY" cycles matching the red-blue-red rhythm in the photo
        const red = '#dc2626';
        const blue = '#1d4ed8';
        const engFont = '900 58px "Arial Black", "Impact", sans-serif';
        const arFont = '900 62px "Tahoma", "Arial", sans-serif';

        for (const base of [0.25, 0.75]) {
          // Arabic: دي (red) تو (blue) دي (red) on left half of cycle
          draw3DText('دي', cw * (base - 0.19), ch * 0.54, red, arFont, -0.06);
          draw3DText('تو', cw * (base - 0.125), ch * 0.54, blue, arFont, -0.06);
          draw3DText('دي', cw * (base - 0.058), ch * 0.54, red, arFont, -0.06);

          // English: DAY (red) TO (blue) DAY (red) on right half of cycle
          draw3DText('DAY', cw * (base + 0.048), ch * 0.54, red, engFont, -0.16);
          draw3DText('TO', cw * (base + 0.128), ch * 0.54, blue, engFont, -0.16);
          draw3DText('DAY', cw * (base + 0.205), ch * 0.54, red, engFont, -0.16);
        }
      },
    });

    // 2. Photo-Matched Ground-Floor Hypermarket Storefront Graphics + Central Floral Archway Doors
    const storefrontMat = ctx.signage.getOrCreate('amman_day_to_day_storefront_v2', {
      width: 1024,
      height: 256,
      roughness: 0.32,
      metalness: 0.12,
      emissiveColor: 0xfff8f0,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.65,
      draw: (c, cw, ch) => {
        // Dark interior retail base with warm overhead store lighting
        const intGrad = c.createLinearGradient(0, 0, 0, ch);
        intGrad.addColorStop(0, '#334155');
        intGrad.addColorStop(0.35, '#1e293b');
        intGrad.addColorStop(1, '#0f172a');
        c.fillStyle = intGrad;
        c.fillRect(0, 0, cw, ch);

        // Stocked retail shelves & colorful clothing racks visible behind outer display windows
        const shelfColors = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#ec4899', '#eab308', '#a855f7', '#f8fafc'];
        for (let sx = 12; sx < cw - 12; sx += 18) {
          for (let row = 0; row < 4; row++) {
            c.fillStyle = shelfColors[(sx + row * 3) % shelfColors.length];
            c.globalAlpha = 0.52;
            c.fillRect(sx, 58 + row * 44, 13, 30);
          }
        }
        c.globalAlpha = 1;

        // Left & right bright illustrated shopping window murals (cyan/sky lifestyle backdrop + colorful figures)
        const drawLifestyleMural = (x0: number, w: number) => {
          const g = c.createLinearGradient(x0, 0, x0, ch);
          g.addColorStop(0, 'rgba(186,230,253,0.72)');
          g.addColorStop(0.55, 'rgba(125,211,252,0.52)');
          g.addColorStop(1, 'rgba(30,41,59,0.75)');
          c.fillStyle = g;
          c.fillRect(x0, 0, w, ch);

          // Stylized cheerful shopper silhouettes in vivid clothing (blue jacket, yellow dress, red tee)
          const figs = [
            { fx: x0 + w * 0.18, fy: 96, fw: 34, fh: 155, shirt: '#facc15', head: '#d97706' },
            { fx: x0 + w * 0.48, fy: 64, fw: 42, fh: 185, shirt: '#2563eb', head: '#f59e0b' },
            { fx: x0 + w * 0.78, fy: 82, fw: 38, fh: 168, shirt: '#ec4899', head: '#fbbf24' },
          ];
          for (const f of figs) {
            c.fillStyle = f.shirt;
            c.fillRect(f.fx - f.fw * 0.5, f.fy + 28, f.fw, f.fh - 28);
            c.fillStyle = f.head;
            c.beginPath();
            c.arc(f.fx, f.fy + 12, 16, 0, Math.PI * 2);
            c.fill();
          }
        };
        drawLifestyleMural(8, 285);
        drawLifestyleMural(730, 285);

        // Diagonal blue-and-red striped vertical DAY TO DAY promo pillar banners flanking the entrance
        for (const px of [302, 692]) {
          c.fillStyle = '#f8fafc';
          c.fillRect(px, 0, 30, ch);
          for (let sy = -20; sy < ch + 20; sy += 24) {
            c.fillStyle = (sy / 24) % 2 === 0 ? '#1d4ed8' : '#dc2626';
            c.beginPath();
            c.moveTo(px, sy);
            c.lineTo(px + 30, sy + 12);
            c.lineTo(px + 30, sy + 22);
            c.lineTo(px, sy + 10);
            c.closePath();
            c.fill();
          }
        }

        // Central Crimson-Red & White Promotional Archway Surround around Double Glass Doors
        c.fillStyle = '#f8fafc';
        c.fillRect(390, 0, 244, ch);
        // Crimson floral/heart corner & side accents
        c.fillStyle = '#dc2626';
        c.fillRect(390, 0, 48, ch);
        c.fillRect(586, 0, 48, ch);
        c.fillRect(390, 0, 244, 52);
        // Decorative bright red hearts/roses dots on the surround
        c.fillStyle = '#f87171';
        for (let hy = 16; hy < ch; hy += 28) {
          c.beginPath();
          c.arc(414, hy, 9, 0, Math.PI * 2);
          c.arc(610, hy, 9, 0, Math.PI * 2);
          c.fill();
        }
        // Subtle white promo header banner above doors
        c.fillStyle = '#ffffff';
        c.fillRect(436, 12, 152, 34);
        c.fillStyle = '#b91c1c';
        c.font = '700 13px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('DAY TO DAY HYPERMARKET', 512, 29);

        // Central double aluminum-framed glass sliding doors
        c.fillStyle = '#0f172a';
        c.fillRect(452, 56, 120, ch - 56);
        c.fillStyle = 'rgba(255,247,237,0.22)';
        c.fillRect(458, 62, 50, ch - 68);
        c.fillRect(516, 62, 50, ch - 68);
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 4;
        c.strokeRect(452, 56, 120, ch - 56);
        c.beginPath();
        c.moveTo(512, 56);
        c.lineTo(512, ch);
        c.stroke();

        // Crisp silver window mullions & subtle glass sky reflection sheen across storefront
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 3;
        for (let mx = 0; mx <= cw; mx += 128) {
          c.beginPath();
          c.moveTo(mx, 0);
          c.lineTo(mx, ch);
          c.stroke();
        }
        const sheen = c.createLinearGradient(0, 0, cw * 0.4, ch);
        sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
        sheen.addColorStop(1, 'rgba(255,255,255,0.12)');
        c.fillStyle = sheen;
        c.fillRect(0, 0, cw, ch);
      },
    });

    // 3. Photo-Matched Mezzanine Reflective Showroom Curtain Wall (Silver Mullions + Promo Banners)
    const mezzanineGlassMat = ctx.signage.getOrCreate('amman_day_to_day_mezzanine_v2', {
      width: 1024,
      height: 160,
      roughness: 0.16,
      metalness: 0.45,
      emissiveColor: 0x94a3b8,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.38,
      draw: (c, cw, ch) => {
        // Sky-reflected dark teal-slate showroom glass
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#476b7c');
        g.addColorStop(0.45, '#2b4757');
        g.addColorStop(1, '#1b2e3a');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);

        // Subtle showroom mannequin/clothing silhouettes & warm interior ceiling lights
        for (let i = 0; i < 16; i++) {
          const bx = i * 64;
          c.fillStyle = 'rgba(254,243,199,0.18)';
          c.fillRect(bx + 14, 14, 36, 8);
          if (i % 3 === 1) {
            c.fillStyle = 'rgba(226,232,240,0.22)';
            c.fillRect(bx + 22, 48, 18, 96);
            c.beginPath();
            c.arc(bx + 31, 38, 8, 0, Math.PI * 2);
            c.fill();
          }
        }

        // Crisp vertical silver-aluminum curtain-wall mullions (16 bays)
        c.fillStyle = '#cbd5e1';
        for (let mx = 0; mx <= cw; mx += 64) {
          c.fillRect(mx - 2, 0, 4, ch);
        }
        c.fillRect(0, 0, cw, 5);
        c.fillRect(0, ch - 5, cw, 5);

        // Two vertical light-colored promotional mullion banners (as seen in the close-up photo)
        for (const bx of [366, 622]) {
          c.fillStyle = '#f1f5f9';
          c.fillRect(bx, 6, 26, ch - 12);
          c.fillStyle = '#3b82f6';
          c.fillRect(bx + 3, 14, 20, 32);
          c.fillStyle = '#ef4444';
          c.fillRect(bx + 3, 56, 20, 34);
          c.fillStyle = '#f59e0b';
          c.fillRect(bx + 3, 100, 20, 36);
        }
      },
    });

    // 4. Mottled Warm Travertine / Sandstone Podium Parapet Frieze Texture (Photo-Matched!)
    const podiumStoneFriezeMat = ctx.signage.getOrCreate('amman_day_to_day_parapet_stone_v1', {
      width: 512,
      height: 128,
      roughness: 0.78,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#a89078';
        c.fillRect(0, 0, cw, ch);
        // Subtle mottled travertine stone blocks
        for (let bx = 0; bx < cw; bx += 64) {
          for (let by = 0; by < ch; by += 64) {
            const shade = ((bx * 7 + by * 13) % 24) - 12;
            c.fillStyle = `rgb(${168 + shade}, ${144 + shade}, ${120 + shade})`;
            c.fillRect(bx + 1, by + 1, 62, 62);
          }
        }
        c.strokeStyle = 'rgba(92,74,56,0.35)';
        c.lineWidth = 1.5;
        for (let bx = 0; bx <= cw; bx += 64) {
          c.beginPath();
          c.moveTo(bx, 0);
          c.lineTo(bx, ch);
          c.stroke();
        }
        c.beginPath();
        c.moveTo(0, 64);
        c.lineTo(cw, 64);
        c.stroke();
      },
    });

    // 5. Massive 2-Story Hypermarket Retail Podium (62.2 m × 31.78 m × 9.4 m)
    const groundShopH = 3.35;
    const fasciaH = 1.95;
    const mezzGlassH = 2.65;
    const parapetH = 1.45;

    // Structural core
    this.addBox(ctx, group, dX, podGroundH, wZ, m.darkSteel, 0, podGroundH * 0.5, 0);
    // Mezzanine glass core
    this.addBox(ctx, group, dX - 0.16, mezzGlassH, wZ - 0.16, m.alNoorCobaltGlass, 0, podGroundH + mezzGlassH * 0.5, 0, false);
    // Top warm sandstone/travertine parapet crown
    this.addBox(ctx, group, dX + 0.24, parapetH, wZ + 0.24, m.p557SandBeige, 0, podTotalH - parapetH * 0.5, 0);

    // Textured sandstone parapet frieze on East (+X, Amman St) & North (-Z, cross-street) faces
    this.addPlane(ctx, group, wZ + 0.26, parapetH, podiumStoneFriezeMat, hx + 0.14, podTotalH - parapetH * 0.5, 0, Math.PI / 2);
    this.addPlane(ctx, group, dX + 0.26, parapetH, podiumStoneFriezeMat, 0, podTotalH - parapetH * 0.5, -(hz + 0.14), Math.PI);

    // Mullioned showroom glass panels wrapping East (+X) & North (-Z)
    this.addPlane(ctx, group, wZ - 0.1, mezzGlassH, mezzanineGlassMat, hx + 0.02, podGroundH + mezzGlassH * 0.5, 0, Math.PI / 2);
    this.addPlane(ctx, group, dX * 0.78, mezzGlassH, mezzanineGlassMat, hx - dX * 0.39, podGroundH + mezzGlassH * 0.5, -(hz + 0.02), Math.PI);

    // Repeating off-white DAY TO DAY / دي تو دي fascia wrapping East (+X) & North (-Z)
    this.addPlane(ctx, group, wZ + 0.1, fasciaH, dayToDayFasciaMat, hx + 0.12, groundShopH + fasciaH * 0.5, 0, Math.PI / 2);
    this.addPlane(ctx, group, dX * 0.78, fasciaH, dayToDayFasciaMat, hx - dX * 0.39, groundShopH + fasciaH * 0.5, -(hz + 0.12), Math.PI);

    // Colorful hypermarket storefront graphics & central floral archway entrance on East (+X) & North (-Z)
    this.addPlane(ctx, group, wZ - 0.1, groundShopH, storefrontMat, hx + 0.08, groundShopH * 0.5, 0, Math.PI / 2);
    this.addPlane(ctx, group, dX * 0.62, groundShopH, storefrontMat, hx - dX * 0.31, groundShopH * 0.5, -(hz + 0.08), Math.PI);

    // Entrance stainless-steel handrail & brick forecourt apron
    this.addBox(ctx, group, 2.6, 0.14, wZ + 0.6, m.brickSidewalk, hx + 1.3, 0.07, 0, false);
    this.addBox(ctx, group, 0.06, 0.95, 3.6, m.trioAluminum, hx + 1.1, 0.62, 3.2, false);

    // 6. 13-Story Cream & Blue-Teal Glass Residential Tower Rising from the Podium (46 m × 22.8 m)
    const tDX = 46.0;
    const tWZ = 22.8;
    const tCenterX = 2.0;
    const tHx = tDX * 0.5; // 23.0
    const tHz = tWZ * 0.5; // 11.4
    const frontX = tCenterX + tHx; // 25.0

    // Main cream stucco tower volume (set back slightly in the central balcony zone for deep recess)
    this.addBox(ctx, group, tDX - 0.6, towerH, tWZ, m.damasIvoryStucco, tCenterX - 0.3, podTotalH + towerH * 0.5, 0);

    // Stepped cream crown parapet: higher central crown above curved balcony bay + flanking wing parapets
    this.addBox(ctx, group, tDX + 0.3, 1.55, tWZ + 0.25, m.damasIvoryStucco, tCenterX, topY + 0.78, 0);
    // Raised central crown pediment above the curved balcony stack
    this.addBox(ctx, group, 4.2, 2.35, 14.8, m.damasIvoryStucco, frontX - 1.4, topY + 1.18, 0);
    // Fine decorative vertical crown grooves/ribs in the center pediment (visible at top of photo)
    for (const rz of [-1.4, -0.7, 0, 0.7, 1.4]) {
      this.addBox(ctx, group, 0.38, 1.5, 0.18, m.p557SandBeige, frontX + 0.62, topY + 1.45, rz, false);
    }

    // 7. Flanking Full-Height Blue-Teal Reflective Glass Curtain-Wall Wings + Cream Corner & Inner Piers
    // Outer cream corner pilasters
    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 1.2, towerH + 1.55, 0.55, m.damasIvoryStucco, frontX - 0.1, podTotalH + (towerH + 1.55) * 0.5, side * (tHz - 0.24));
      // Full-height blue-teal curtain wall wing (3.65 m wide)
      this.addBox(ctx, group, 0.55, towerH + 0.2, 3.65, m.emeraldRibbonGlass, frontX + 0.08, podTotalH + towerH * 0.5, side * 9.15);
      // Slim vertical aluminum mullion down the center of each glass wing
      this.addBox(ctx, group, 0.62, towerH + 0.2, 0.08, m.trioAluminum, frontX + 0.12, podTotalH + towerH * 0.5, side * 9.15, false);
      // Thick protruding cream framing pier separating glass wing from curved balcony stack
      this.addBox(ctx, group, 1.45, towerH + 1.55, 1.35, m.damasIvoryStucco, frontX + 0.15, podTotalH + (towerH + 1.55) * 0.5, side * 6.65);
      // Slim darker accent reveal strip beside the glass wing
      this.addBox(ctx, group, 0.68, towerH + 0.2, 0.16, m.p557SandBeige, frontX + 0.12, podTotalH + towerH * 0.5, side * 7.34, false);
    }

    // 8. True Convex-Curved Central Balcony Stack + Full-Height Central Vertical Dividing Spine (Photo-Matched!)
    const balcHalfW = 6.0;
    const edgeProjX = 0.58;
    const bowProjX = 1.55; // Smoothly bows +1.55 m further out at center (total +2.13 m projection)

    // Continuous full-height vertical cream dividing column down the exact center of the curved balconies!
    this.addBox(
      ctx,
      group,
      2.62,
      towerH + 0.4,
      0.42,
      m.damasIvoryStucco,
      frontX + 0.84,
      podTotalH + towerH * 0.5 + 0.2,
      0,
    );

    // 3 pooled/tracked curved ExtrudeGeometries reused across all 11 floors (zero waste, true smooth curvature)
    const curvedSlabGeo = ctx.geometries.trackUnique(
      createCurvedBalconyGeo(balcHalfW, edgeProjX, bowProjX, 0.30, -0.55, 0, 20),
    );
    const curvedGlassGeo = ctx.geometries.trackUnique(
      createCurvedBalconyGeo(balcHalfW - 0.04, edgeProjX - 0.04, bowProjX, 1.02, 'shell', 0.10, 20),
    );
    const curvedRailGeo = ctx.geometries.trackUnique(
      createCurvedBalconyGeo(balcHalfW - 0.02, edgeProjX - 0.01, bowProjX, 0.09, 'shell', 0.16, 20),
    );

    for (let fl = 0; fl < floors; fl++) {
      const ySlab = podTotalH + fl * fH;
      const yMid = ySlab + fH * 0.55;

      // Floor-by-floor horizontal aluminum spandrel mullions across both flanking blue-teal glass wings
      for (const side of [-1, 1]) {
        this.addBox(ctx, group, 0.64, 0.16, 3.68, m.trioAluminum, frontX + 0.14, ySlab + 0.1, side * 9.15, false);
      }

      // Recessed dark balcony doorway glazing behind the curved balconies (left & right of center spine)
      for (const side of [-1, 1]) {
        this.addBox(ctx, group, 0.18, 2.25, 5.1, m.alNoorCobaltGlass, frontX - 0.28, yMid + 0.05, side * 3.1, false);
      }

      // Curved cream concrete balcony slab
      const slabMesh = new THREE.Mesh(curvedSlabGeo, m.damasIvoryStucco);
      slabMesh.position.set(frontX, ySlab, 0);
      slabMesh.castShadow = true;
      slabMesh.receiveShadow = true;
      group.add(slabMesh);

      // Curved teal-green tinted glass balustrade
      const glassMesh = new THREE.Mesh(curvedGlassGeo, m.alNoorTealBalconyGlass);
      glassMesh.position.set(frontX, ySlab + 0.30, 0);
      group.add(glassMesh);

      // Curved top handrail cap
      const railMesh = new THREE.Mesh(curvedRailGeo, m.p557SandBeige);
      railMesh.position.set(frontX, ySlab + 1.32, 0);
      group.add(railMesh);

      // North & South side elevations: neat residential window grid
      for (const side of [-1, 1]) {
        for (let wx = -17.0; wx <= 21.0; wx += 4.8) {
          this.addBox(ctx, group, 2.1, 1.7, 0.22, m.alGurgWindowBrown, wx, yMid, side * (tHz + 0.04), false);
        }
      }
    }

    // Top curved canopy slab capping the 11th-floor balcony bay cleanly
    const topCanopyMesh = new THREE.Mesh(curvedSlabGeo, m.damasIvoryStucco);
    topCanopyMesh.position.set(frontX, topY - 0.04, 0);
    topCanopyMesh.castShadow = true;
    topCanopyMesh.receiveShadow = true;
    group.add(topCanopyMesh);

    // Rooftop mechanical room & telecom masts
    this.addBox(ctx, group, 18.0, 2.2, 11.0, m.rooftopConcrete, 0, topY + 1.1, 0, false);
    for (const mz of [-9.5, -8.5]) {
      this.addCylinder(ctx, group, 0.08, 0.1, 4.0, m.trioAluminum, frontX - 2.0, topY + 3.2, mz, 6, false);
    }
  }
}
