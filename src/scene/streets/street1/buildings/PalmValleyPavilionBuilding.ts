import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Palm Valley Restaurant & Cafeteria LLC ("وادي النخيل") — SW Corner of Street 26 × Street 33,
 * directly abutting Al Nahda Mosque.
 *
 * Photo-matched corner architecture (4 Street View views):
 *  - Warm split-face tan/sandstone/terracotta stacked stone-brick main corner restaurant volume
 *  - Continuous wrap-around dark chocolate-brown horizontal wood-slatted roof fascia with silver
 *    drip trim and illuminated 3D gold signage on BOTH street faces:
 *      · South (+Z, Street 26): "PALM [golden palm emblem] VALLEY" + "Restaurant & Cafeteria LLC"
 *      · West (-X, Street 33):  "وادي [golden palm emblem] النخيل"
 *  - Wide black steel-mullion grid storefront windows (4×3 muntins) with warm interior glow,
 *    miniature festive flags, and left-hand black-framed entrance door
 *  - Row of 5 outdoor black metal bistro tables & chairs along the Street 26 brick facade
 *  - Signature protruding black-steel outdoor tea/dining kiosk cabin on the Street 33 (-X) plaza:
 *    alternating vertical mahogany wood plank panels & black expanded-metal diamond wire-mesh
 *    panels (lower waist & upper transom), dark brown horizontal slatted fascia cap, glazed
 *    counter/seating bay, interior seating, NW waving UAE flag, and black outdoor waste bins
 *  - Two wheeled stainless-steel glass shawarma/display cabinets (SW & NW alcoves) + blue cart
 *  - Red delivery motorcycle with black helmet & white red-striped rear delivery box on the plaza
 *  - Beige stucco perimeter connector walls seamlessly meeting Al Nahda Mosque (+X) & Park (-Z)
 */
export class PalmValleyPavilionBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'palm_valley_pavilion',
    name: 'Palm Valley Restaurant',
    godotSlug: 'palm_valley_pavilion',
    street: 'street1',
    category: 'building',
    summary:
      'Stacked stone-brick corner restaurant & cafeteria ("PALM VALLEY / وادي النخيل") with dark wood-slat wrap-around gold fascia, black-steel mahogany & wire-mesh outdoor tea kiosk, bistro tables, shawarma cabinets, and red delivery bike.',
    position: { x: 12.5, y: 0, z: 99.5 },
    rotationY: 0.03,
    bounds: { x: 18.0, y: 6.2, z: 14.0 },
    focusCamera: { x: -4.5, y: 3.3, z: 117.5 },
    focusTarget: { x: 15.0, y: 3.6, z: 98.0 },
  };

  /** Draws the circular golden palm-tree medallion shared by both English & Arabic fascia signs. */
  private drawPalmEmblem(c: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
    c.save();
    c.strokeStyle = '#d9b563';
    c.lineWidth = Math.max(4, r * 0.13);
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.stroke();

    // Subtle inner glow ring
    c.strokeStyle = 'rgba(250, 224, 152, 0.45)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
    c.stroke();

    // Palm trunk
    c.fillStyle = '#e2be6b';
    c.fillRect(cx - r * 0.09, cy - r * 0.08, r * 0.18, r * 0.92);

    // Arched palm fronds
    for (let f = -3; f <= 3; f++) {
      c.save();
      c.translate(cx, cy - r * 0.12);
      c.rotate(f * 0.4);
      c.beginPath();
      c.ellipse(0, -r * 0.38, r * 0.11, r * 0.36, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.restore();
  }

  /** Draws the dark chocolate-brown horizontal wood-slat background used across the fascia band. */
  private drawSlattedFasciaBg(c: CanvasRenderingContext2D, w: number, h: number): void {
    c.fillStyle = '#3b2920';
    c.fillRect(0, 0, w, h);
    const slats = 11;
    const slatH = h / slats;
    for (let i = 0; i < slats; i++) {
      const y = i * slatH;
      c.fillStyle = i % 2 === 0 ? '#473328' : '#3e2b22';
      c.fillRect(0, y + 1, w, slatH - 4);
      // Warm wood grain highlight along upper lip
      c.fillStyle = 'rgba(130, 92, 65, 0.25)';
      c.fillRect(0, y + 2, w, 2);
      // Deep shadow groove between horizontal slats
      c.fillStyle = '#1b110c';
      c.fillRect(0, y + slatH - 3.5, w, 3.5);
    }
    // Thin dark top cap & brushed aluminum bottom drip trim
    c.fillStyle = '#1e1612';
    c.fillRect(0, 0, w, 6);
    c.fillStyle = '#9aa3ad';
    c.fillRect(0, h - 8, w, 8);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // ------------------------------------------------------------------
    // 1. Building-owned procedural textures & night-illuminated signage
    // ------------------------------------------------------------------

    // Multi-tone split-face stacked sandstone/tan/terracotta stone-brick facade texture
    const stoneBrickMat = ctx.signage.getOrCreate('palm_valley_stacked_stone_brick', {
      width: 512,
      height: 512,
      roughness: 0.88,
      metalness: 0.02,
      repeatX: 3,
      repeatY: 2,
      draw: (c) => {
        c.fillStyle = '#7b6149';
        c.fillRect(0, 0, 512, 512);
        const palette = [
          '#d8bc98',
          '#c9a47c',
          '#b6845c',
          '#dfc7a7',
          '#a6724c',
          '#c59a72',
          '#8e6243',
          '#e3cfb2',
        ];
        const rows = 20;
        const rowH = 512 / rows;
        let seed = 1337;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };
        for (let r = 0; r < rows; r++) {
          const y = r * rowH;
          let x = -(rand() * 48);
          while (x < 512) {
            const bw = 42 + rand() * 58;
            const col = palette[Math.floor(rand() * palette.length)];
            c.fillStyle = col;
            c.fillRect(x + 1.5, y + 1.5, bw - 3, rowH - 3);
            // Split-face chiseled highlight & underside shadow
            c.fillStyle = 'rgba(255, 246, 230, 0.24)';
            c.fillRect(x + 2, y + 2, bw - 4, 3);
            c.fillStyle = 'rgba(42, 24, 12, 0.28)';
            c.fillRect(x + 2, y + rowH - 5, bw - 4, 3);
            x += bw;
          }
        }
      },
    });

    // Rich vertical cedar / mahogany timber plank panels for the outdoor kiosk
    const mahoganyPanelMat = ctx.signage.getOrCreate('palm_valley_mahogany_planks', {
      width: 256,
      height: 512,
      roughness: 0.56,
      metalness: 0.06,
      draw: (c) => {
        c.fillStyle = '#6f3218';
        c.fillRect(0, 0, 256, 512);
        const planks = 6;
        const pw = 256 / planks;
        const tones = ['#8b4120', '#7c3619', '#994b25', '#733217', '#8f4421', '#7d381a'];
        for (let i = 0; i < planks; i++) {
          const x = i * pw;
          c.fillStyle = tones[i % tones.length];
          c.fillRect(x + 2, 0, pw - 4, 512);
          // Vertical wood grain streaks
          c.fillStyle = 'rgba(46, 17, 6, 0.24)';
          for (let g = 0; g < 5; g++) {
            c.fillRect(x + 6 + g * 7, 0, 2, 512);
          }
          // Plank seam groove
          c.fillStyle = '#2d1107';
          c.fillRect(x, 0, 2.5, 512);
        }
      },
    });

    // Crisp black expanded-metal diamond wire-mesh screen texture for the kiosk panels
    const diamondMeshMat = ctx.signage.getOrCreate('palm_valley_diamond_mesh', {
      width: 256,
      height: 256,
      roughness: 0.42,
      metalness: 0.55,
      draw: (c) => {
        // Dark translucent-feel interior backing showing dim counter/shadow through diamond steel mesh
        c.fillStyle = '#1b1d20';
        c.fillRect(0, 0, 256, 256);
        // Subtle warm café ambient glimpse behind mesh
        const grad = c.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, 'rgba(65, 56, 48, 0.35)');
        grad.addColorStop(1, 'rgba(28, 25, 22, 0.25)');
        c.fillStyle = grad;
        c.fillRect(0, 0, 256, 256);

        // High-contrast metallic silver-charcoal diamond expanded-metal lattice
        c.strokeStyle = '#525861';
        c.lineWidth = 3.2;
        const step = 16;
        for (let i = -256; i <= 512; i += step) {
          c.beginPath();
          c.moveTo(i, 0);
          c.lineTo(i + 256, 256);
          c.stroke();

          c.beginPath();
          c.moveTo(i, 0);
          c.lineTo(i - 256, 256);
          c.stroke();
        }
        // Dark matte-black steel diamond intersections
        c.strokeStyle = '#121417';
        c.lineWidth = 1.6;
        for (let i = -256; i <= 512; i += step) {
          c.beginPath();
          c.moveTo(i + 1, 0);
          c.lineTo(i + 257, 256);
          c.stroke();
        }
      },
    });

    // South (+Z, Street 26) Fascia Sign: "PALM [emblem] VALLEY" + "Restaurant & Cafeteria LLC"
    const southEnglishFasciaMat = ctx.signage.getOrCreate('palm_valley_south_english_fascia', {
      width: 1024,
      height: 192,
      roughness: 0.46,
      metalness: 0.28,
      emissiveColor: 0xffe09c,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        this.drawSlattedFasciaBg(c, 1024, 192);

        // Small white subtitle above emblem: "Restaurant & Cafeteria LLC"
        c.fillStyle = '#f3f1eb';
        c.font = '600 21px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Restaurant & Cafeteria LLC', 540, 34);

        // Gold circular palm medallion
        this.drawPalmEmblem(c, 540, 106, 40);

        // Bold serif 3D-extruded gold "PALM" & "VALLEY"
        c.font = '700 72px Georgia, serif';
        c.textBaseline = 'middle';

        // Shadow extrusion
        c.fillStyle = '#1e120a';
        c.textAlign = 'right';
        c.fillText('PALM', 484, 114);
        c.textAlign = 'left';
        c.fillText('VALLEY', 596, 114);

        // Brushed gold face
        c.fillStyle = '#e5c16c';
        c.textAlign = 'right';
        c.fillText('PALM', 481, 110);
        c.textAlign = 'left';
        c.fillText('VALLEY', 593, 110);
      },
    });

    // West (-X, Street 33) Fascia Sign: "وادي [emblem] النخيل"
    const westArabicFasciaMat = ctx.signage.getOrCreate('palm_valley_west_arabic_fascia', {
      width: 1024,
      height: 192,
      roughness: 0.46,
      metalness: 0.28,
      emissiveColor: 0xffe09c,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        this.drawSlattedFasciaBg(c, 1024, 192);

        // Centered gold circular palm medallion
        this.drawPalmEmblem(c, 588, 104, 42);

        // Bold Arabic gold lettering: "وادي" (right of emblem) & "النخيل" (left of emblem)
        c.font = '700 68px serif';
        c.textBaseline = 'middle';

        // Dark shadow
        c.fillStyle = '#1d110a';
        c.textAlign = 'left';
        c.fillText('وادي', 648, 110);
        c.textAlign = 'right';
        c.fillText('النخيل', 528, 110);

        // Brushed gold face
        c.fillStyle = '#e5c16c';
        c.textAlign = 'left';
        c.fillText('وادي', 645, 106);
        c.textAlign = 'right';
        c.fillText('النخيل', 525, 106);
      },
    });

    // Plain dark wood-slatted fascia texture for kiosk valance & secondary fascia returns
    const plainSlattedFasciaMat = ctx.signage.getOrCreate('palm_valley_plain_slatted_fascia', {
      width: 512,
      height: 128,
      roughness: 0.5,
      metalness: 0.16,
      draw: (c) => {
        this.drawSlattedFasciaBg(c, 512, 128);
      },
    });

    // Small projecting white blade sign at the NW wall edge ("RESTAURANT & CAFETERIA")
    const sideBladeSignMat = ctx.signage.getOrCreate('palm_valley_side_blade_sign', {
      width: 256,
      height: 128,
      roughness: 0.4,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.55,
      draw: (c) => {
        c.fillStyle = '#f2f0eb';
        c.fillRect(0, 0, 256, 128);
        c.strokeStyle = '#3b2920';
        c.lineWidth = 8;
        c.strokeRect(4, 4, 248, 120);
        c.fillStyle = '#2d2019';
        c.font = '700 22px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('PALM VALLEY', 128, 44);
        c.font = '600 16px sans-serif';
        c.fillText('CAFETERIA LLC', 128, 82);
      },
    });

    // ------------------------------------------------------------------
    // 2. Interlocking brick plaza plinth & corner base
    // ------------------------------------------------------------------
    // Ground-hugging warm grey-rose Dubai brick apron under the restaurant + kiosk + outdoor seating
    this.addBox(ctx, group, 18.0, 0.08, 14.0, mats.brickSidewalk, 0, 0.04, 0, false);

    // ------------------------------------------------------------------
    // 3. Main Stacked Stone-Brick Corner Restaurant Building
    //    Positioned in the NE quadrant of local bounds:
    //      x ∈ [-3.2, +8.4] (11.6 m wide along Street 26)
    //      z ∈ [-6.6, +4.4] (11.0 m deep along Street 33)
    //    Leaving front Street 26 dining apron (z ∈ [4.4, 7.0]) and
    //    West Street 33 kiosk apron (x ∈ [-9.0, -3.2]).
    // ------------------------------------------------------------------
    const mainCx = 2.6;
    const mainCz = -1.1;
    const mainW = 11.6;
    const mainD = 11.0;
    const wallH = 3.55;

    // Main stone-brick structural volume
    this.addBox(ctx, group, mainW, wallH, mainD, stoneBrickMat, mainCx, wallH / 2 + 0.14, mainCz);

    // Warm dark interior glow chamber behind the South (+Z) & West (-X) glazing
    this.addBox(
      ctx,
      group,
      mainW - 0.8,
      2.65,
      mainD - 0.8,
      mats.palmInteriorGlow,
      mainCx,
      1.78,
      mainCz,
      false,
    );

    // Dark parapet & roof deck behind the wrap-around wooden fascia
    this.addBox(ctx, group, mainW + 0.35, 0.35, mainD + 0.35, mats.palmBlackSteel, mainCx, 3.82, mainCz);
    // Low pitched beige roof ridge & rooftop AC units (matches Photo 4 roofline behind fascia)
    this.addBox(ctx, group, mainW - 0.4, 0.55, mainD - 0.6, mats.mosqueSandWall, mainCx, 4.95, mainCz - 0.2);
    this.addBox(ctx, group, 1.4, 0.65, 1.1, mats.trioAluminum, mainCx - 2.4, 5.5, mainCz - 1.5, false);
    this.addBox(ctx, group, 1.2, 0.6, 1.0, mats.trioAluminum, mainCx + 2.8, 5.48, mainCz - 2.2, false);

    // Continuous Wrap-Around Dark Chocolate-Brown Slatted Roof Fascia (y = 3.72 .. 4.92)
    // South (+Z, Street 26) English Signboard ("PALM [emblem] VALLEY")
    this.addBox(
      ctx,
      group,
      mainW + 0.7,
      1.18,
      0.26,
      southEnglishFasciaMat,
      mainCx,
      4.32,
      mainCz + mainD / 2 + 0.24,
      false,
    );
    // West (-X, Street 33) Arabic Signboard ("وادي [emblem] النخيل")
    this.addBox(
      ctx,
      group,
      0.26,
      1.18,
      mainD + 0.7,
      westArabicFasciaMat,
      mainCx - mainW / 2 - 0.24,
      4.32,
      mainCz,
      false,
    );
    // East (+X) & North (-Z) fascia returns
    this.addBox(
      ctx,
      group,
      0.24,
      1.18,
      mainD + 0.7,
      plainSlattedFasciaMat,
      mainCx + mainW / 2 + 0.22,
      4.32,
      mainCz,
      false,
    );
    this.addBox(
      ctx,
      group,
      mainW + 0.7,
      1.18,
      0.24,
      plainSlattedFasciaMat,
      mainCx,
      4.32,
      mainCz - mainD / 2 - 0.22,
      false,
    );
    // Brushed aluminum under-soffit overhang beneath the wrap-around fascia
    this.addBox(
      ctx,
      group,
      mainW + 0.65,
      0.1,
      mainD + 0.65,
      mats.trioAluminum,
      mainCx,
      3.68,
      mainCz,
      false,
    );

    // Small projecting blade sign at NW corner (visible in Photo 3 against beige stucco wall)
    this.addBox(ctx, group, 0.72, 0.42, 0.1, sideBladeSignMat, mainCx - mainW / 2 - 0.45, 3.65, mainCz - mainD / 2 + 0.35, false);

    // ------------------------------------------------------------------
    // 4. Street 26 (+Z) Storefront: Entrance Door + Wide Grid-Mullion Windows
    // ------------------------------------------------------------------
    const southFaceZ = mainCz + mainD / 2; // +4.40

    // Left glazed black-framed entrance door (x = -2.2 .. -0.6)
    this.addBox(ctx, group, 1.72, 2.75, 0.16, mats.palmBlackSteel, -1.45, 1.52, southFaceZ + 0.04, false);
    this.addBox(ctx, group, 1.44, 2.48, 0.12, mats.trioBlueGlass, -1.45, 1.52, southFaceZ + 0.08, false);
    // Door muntin bars & brushed steel vertical pull handle
    this.addBox(ctx, group, 1.48, 0.07, 0.15, mats.palmBlackSteel, -1.45, 1.55, southFaceZ + 0.09, false);
    this.addBox(ctx, group, 1.48, 0.07, 0.15, mats.palmBlackSteel, -1.45, 2.25, southFaceZ + 0.09, false);
    this.addBox(ctx, group, 0.05, 0.62, 0.14, mats.chromeTrim, -1.0, 1.25, southFaceZ + 0.16, false);

    // Wide storefront grid-mullion window bank across center & right (x = 0.2 .. 7.3)
    const winW = 7.1;
    const winH = 1.98;
    const winCx = 3.75;
    const winCy = 2.38;
    // Outer black steel window frame & sill
    this.addBox(ctx, group, winW + 0.24, winH + 0.22, 0.18, mats.palmBlackSteel, winCx, winCy, southFaceZ + 0.04, false);
    this.addBox(ctx, group, winW, winH, 0.12, mats.trioBlueGlass, winCx, winCy, southFaceZ + 0.09, false);
    // Warm interior backlit ceiling strip visible inside top of window
    this.addBox(ctx, group, winW - 0.16, 0.22, 0.06, mats.palmInteriorGlow, winCx, winCy + 0.68, southFaceZ + 0.05, false);

    // Vertical black steel mullions (8 bays matching the crisp square muntin grid in Photo 1)
    for (let i = 1; i < 8; i++) {
      const mx = winCx - winW / 2 + (winW / 8) * i;
      this.addBox(ctx, group, 0.065, winH + 0.04, 0.16, mats.palmBlackSteel, mx, winCy, southFaceZ + 0.1, false);
    }
    // Horizontal black steel mullions (3 rows)
    for (let r = 1; r < 3; r++) {
      const my = winCy - winH / 2 + (winH / 3) * r;
      this.addBox(ctx, group, winW + 0.04, 0.065, 0.16, mats.palmBlackSteel, winCx, my, southFaceZ + 0.1, false);
    }
    // Miniature festive UAE / restaurant triangle flags visible along bottom window pane in Photo 1
    for (let f = 0; f < 6; f++) {
      const fx = winCx - 2.6 + f * 1.05;
      this.addBox(ctx, group, 0.16, 0.14, 0.03, f % 2 === 0 ? mats.coralRedWingCladding : mats.parkEpdmGreen, fx, winCy - 0.72, southFaceZ + 0.14, false);
    }

    // West (-X) recessed service & display window behind the outdoor kiosk
    const westFaceX = mainCx - mainW / 2; // -3.20
    this.addBox(ctx, group, 0.16, 2.45, 7.6, mats.palmBlackSteel, westFaceX - 0.03, 1.98, mainCz + 0.6, false);
    this.addBox(ctx, group, 0.12, 2.25, 7.35, mats.trioBlueGlass, westFaceX - 0.06, 1.98, mainCz + 0.6, false);
    for (let mz = -2.4; mz <= 3.6; mz += 1.2) {
      this.addBox(ctx, group, 0.16, 2.3, 0.07, mats.palmBlackSteel, westFaceX - 0.07, 1.98, mz, false);
    }
    for (const my of [1.45, 2.25]) {
      this.addBox(ctx, group, 0.16, 0.07, 7.4, mats.palmBlackSteel, westFaceX - 0.07, my, mainCz + 0.6, false);
    }

    // ------------------------------------------------------------------
    // 5. Signature Outdoor Black-Steel + Mahogany + Diamond-Mesh Kiosk Cabin
    //    Protruding on the Street 33 (-X) plaza corner (Photo 1, 2, 3 & 4):
    //      x ∈ [-7.45, -4.15] (3.30 m deep)
    //      z ∈ [-3.10, +4.40] (7.50 m long along Street 33)
    //    Leaves a clean 0.95 m walkway gap between kiosk east edge (-4.15)
    //    and main stone-brick wall (-3.20) for the wheeled shawarma cabinet!
    // ------------------------------------------------------------------
    const kCx = -5.8;
    const kCz = 0.65;
    const kW = 3.3; // X depth
    const kD = 7.5; // Z length along Street 33
    const kH = 3.15;
    const kWestX = kCx - kW / 2; // -7.45
    const kEastX = kCx + kW / 2; // -4.15
    const kSouthZ = kCz + kD / 2; // +4.40
    const kNorthZ = kCz - kD / 2; // -3.10

    // Matte-black steel corner & intermediate structural posts (4 along Street 33, 3 along South/North)
    const kZPosts = [kNorthZ, kNorthZ + kD / 3, kNorthZ + (2 * kD) / 3, kSouthZ];
    for (const pz of kZPosts) {
      this.addBox(ctx, group, 0.14, kH, 0.14, mats.palmBlackSteel, kWestX, kH / 2 + 0.14, pz);
      this.addBox(ctx, group, 0.14, kH, 0.14, mats.palmBlackSteel, kEastX, kH / 2 + 0.14, pz);
    }
    // Mid post on South & North short ends (splits each 3.3 m end into 3 crisp bays like Photo 1 & 2)
    for (const px of [kWestX + kW / 3, kWestX + (2 * kW) / 3]) {
      this.addBox(ctx, group, 0.12, kH, 0.12, mats.palmBlackSteel, px, kH / 2 + 0.14, kSouthZ);
      this.addBox(ctx, group, 0.12, kH, 0.12, mats.palmBlackSteel, px, kH / 2 + 0.14, kNorthZ);
    }

    // Horizontal steel frame rails (base sill, waist rail y=1.22, transom rail y=2.55, top eaves y=3.26)
    for (const ry of [0.22, 1.22, 2.55, 3.24]) {
      this.addBox(ctx, group, 0.13, 0.1, kD + 0.14, mats.palmBlackSteel, kWestX, ry, kCz, false);
      this.addBox(ctx, group, 0.13, 0.1, kD + 0.14, mats.palmBlackSteel, kEastX, ry, kCz, false);
      this.addBox(ctx, group, kW + 0.14, 0.1, 0.13, mats.palmBlackSteel, kCx, ry, kSouthZ, false);
      this.addBox(ctx, group, kW + 0.14, 0.1, 0.13, mats.palmBlackSteel, kCx, ry, kNorthZ, false);
    }

    // Kiosk Roof Deck + Dark Chocolate-Brown Horizontal Wood-Slatted Fascia Cap
    this.addBox(ctx, group, kW + 0.42, 0.18, kD + 0.42, mats.palmBlackSteel, kCx, 3.36, kCz);
    this.addBox(ctx, group, kW + 0.36, 0.48, 0.14, plainSlattedFasciaMat, kCx, 3.66, kSouthZ + 0.14, false);
    this.addBox(ctx, group, kW + 0.36, 0.48, 0.14, plainSlattedFasciaMat, kCx, 3.66, kNorthZ - 0.14, false);
    this.addBox(ctx, group, 0.14, 0.48, kD + 0.36, plainSlattedFasciaMat, kWestX - 0.14, 3.66, kCz, false);
    this.addBox(ctx, group, 0.14, 0.48, kD + 0.36, plainSlattedFasciaMat, kEastX + 0.14, 3.66, kCz, false);

    // South (+Z) Kiosk End (Photo 1 & 2): [Mahogany | Diamond Wire Mesh | Mahogany] waist + upper mesh/wood
    const southBayW = kW / 3 - 0.14;
    const southBays: [number, boolean][] = [
      [kWestX + kW / 6, true],
      [kCx, false],
      [kEastX - kW / 6, true],
    ];
    for (const [bx, isWood] of southBays) {
      // Lower waist panel (y = 0.25 .. 1.20)
      this.addBox(
        ctx,
        group,
        southBayW,
        0.95,
        0.09,
        isWood ? mahoganyPanelMat : diamondMeshMat,
        bx,
        0.72,
        kSouthZ,
        false,
      );
      // Upper transom panel (y = 2.58 .. 3.20)
      this.addBox(
        ctx,
        group,
        southBayW,
        0.6,
        0.09,
        isWood ? mahoganyPanelMat : diamondMeshMat,
        bx,
        2.89,
        kSouthZ,
        false,
      );
    }
    // Glazed middle viewing bay on South end (y = 1.25 .. 2.52)
    this.addBox(ctx, group, kW - 0.2, 1.24, 0.05, mats.trioBlueGlass, kCx, 1.88, kSouthZ - 0.02, false);

    // North (-Z) Kiosk End (Photo 3): [Mahogany | Diamond Wire Mesh | Mahogany] waist + upper panels
    for (const [bx, isWood] of southBays) {
      this.addBox(
        ctx,
        group,
        southBayW,
        0.95,
        0.09,
        isWood ? mahoganyPanelMat : diamondMeshMat,
        bx,
        0.72,
        kNorthZ,
        false,
      );
      this.addBox(
        ctx,
        group,
        southBayW,
        0.6,
        0.09,
        isWood ? mahoganyPanelMat : diamondMeshMat,
        bx,
        2.89,
        kNorthZ,
        false,
      );
    }
    this.addBox(ctx, group, kW - 0.2, 1.24, 0.05, mats.trioBlueGlass, kCx, 1.88, kNorthZ + 0.02, false);

    // West (-X, Street 33) Kiosk Long Face (Photo 3 & 4): 6 alternating bays [Wood | Mesh | Wood | Mesh | Wood | Mesh]
    const westBayCount = 6;
    const westBayD = kD / westBayCount;
    for (let i = 0; i < westBayCount; i++) {
      const bz = kNorthZ + (i + 0.5) * westBayD;
      const isWood = i % 2 === 0;
      // Intermediate thin vertical divider mullion
      if (i > 0) {
        const divZ = kNorthZ + i * westBayD;
        this.addBox(ctx, group, 0.08, 0.98, 0.08, mats.palmBlackSteel, kWestX, 0.72, divZ, false);
        this.addBox(ctx, group, 0.08, 0.62, 0.08, mats.palmBlackSteel, kWestX, 2.89, divZ, false);
      }
      // Lower waist panel (leave bay 3 open as walk-in seating entry gap as seen in Photo 4)
      if (i !== 2) {
        this.addBox(
          ctx,
          group,
          0.09,
          0.95,
          westBayD - 0.1,
          isWood ? mahoganyPanelMat : diamondMeshMat,
          kWestX,
          0.72,
          bz,
          false,
        );
      }
      // Upper transom panel
      this.addBox(
        ctx,
        group,
        0.09,
        0.6,
        westBayD - 0.1,
        isWood ? mahoganyPanelMat : diamondMeshMat,
        kWestX,
        2.89,
        bz,
        false,
      );
    }
    // Clear glazed upper serving/seating window along West kiosk face (with open entry gap at bay 2)
    this.addBox(ctx, group, 0.05, 1.24, kD * 0.32, mats.trioBlueGlass, kWestX + 0.03, 1.88, kNorthZ + kD * 0.16, false);
    this.addBox(ctx, group, 0.05, 1.24, kD * 0.48, mats.trioBlueGlass, kWestX + 0.03, 1.88, kSouthZ - kD * 0.24, false);

    // Kiosk Interior: warm recessed ceiling light, serving counter, wooden table & seating stools
    this.addBox(ctx, group, kW - 0.45, 0.14, kD - 0.45, mats.palmInteriorGlow, kCx, 3.12, kCz, false);
    this.addBox(ctx, group, 0.72, 0.92, kD - 1.4, mats.palmTeakWood, kEastX - 0.55, 0.6, kCz, false);
    this.addBox(ctx, group, 0.85, 0.08, 2.6, mats.trioAluminum, kCx - 0.2, 0.88, kCz + 1.4, false);
    for (const sz of [kCz + 0.5, kCz + 1.4, kCz + 2.3]) {
      this.addCylinder(ctx, group, 0.18, 0.2, 0.55, mats.palmBlackSteel, kCx - 0.3, 0.42, sz, 8, false);
    }

    // Waving UAE Flag mounted on the NW corner post of the kiosk (Photo 1 & 4)
    const pole = this.addCylinder(
      ctx,
      group,
      0.04,
      0.05,
      2.6,
      mats.chromeTrim,
      kWestX - 0.05,
      4.35,
      kNorthZ - 0.05,
      8,
      false,
    );
    pole.rotation.z = 0.14;
    const flagGeo = ctx.geometries.trackUnique(new THREE.PlaneGeometry(1.55, 0.84, 6, 1));
    const posAttr = flagGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const fx = posAttr.getX(i);
      posAttr.setZ(i, Math.sin(fx * 3.8) * 0.1);
    }
    flagGeo.computeVertexNormals();
    const flagMesh = new THREE.Mesh(flagGeo, mats.uaeFlag);
    flagMesh.position.set(kWestX - 0.82, 5.1, kNorthZ - 0.05);
    group.add(flagMesh);

    // Black cylindrical outdoor waste bins beside the kiosk corner posts (Photo 1 & 4)
    this.addCylinder(ctx, group, 0.24, 0.22, 0.86, mats.palmBlackSteel, kEastX - 0.35, 0.57, kSouthZ + 0.35, 10);
    this.addCylinder(ctx, group, 0.25, 0.25, 0.12, mats.darkSteel, kEastX - 0.35, 1.03, kSouthZ + 0.35, 10, false);
    this.addCylinder(ctx, group, 0.24, 0.22, 0.86, mats.palmBlackSteel, kWestX - 0.35, 0.57, kCz - 0.6, 10);
    this.addCylinder(ctx, group, 0.25, 0.25, 0.12, mats.darkSteel, kWestX - 0.35, 1.03, kCz - 0.6, 10, false);

    // ------------------------------------------------------------------
    // 6. Outdoor Bistro Tables & Chairs along Street 26 (+Z) Brick Front (Photo 1 & 4)
    // ------------------------------------------------------------------
    const tableXs = [0.6, 2.2, 3.8, 5.4, 7.0];
    const tableZ = southFaceZ + 1.05; // +5.45
    for (const tx of tableXs) {
      // Square dark-top bistro table with central pedestal & cross base
      this.addBox(ctx, group, 0.78, 0.05, 0.72, mats.palmBlackSteel, tx, 0.88, tableZ, false);
      this.addCylinder(ctx, group, 0.04, 0.04, 0.72, mats.darkSteel, tx, 0.5, tableZ, 6, false);
      this.addBox(ctx, group, 0.48, 0.04, 0.48, mats.darkSteel, tx, 0.16, tableZ, false);

      // Pair of slender black metal bistro chairs flanking each table
      for (const side of [-0.56, 0.56]) {
        const cx = tx + side;
        this.addBox(ctx, group, 0.4, 0.04, 0.4, mats.palmBlackSteel, cx, 0.56, tableZ, false);
        this.addBox(
          ctx,
          group,
          0.05,
          0.46,
          0.4,
          mats.palmBlackSteel,
          cx + Math.sign(side) * 0.18,
          0.8,
          tableZ,
          false,
        );
        // 4 slender chair legs
        for (const lx of [-0.16, 0.16]) {
          for (const lz of [-0.16, 0.16]) {
            this.addBox(ctx, group, 0.03, 0.42, 0.03, mats.darkSteel, cx + lx, 0.35, tableZ + lz, false);
          }
        }
      }
    }

    // ------------------------------------------------------------------
    // 7. Wheeled Stainless-Steel Glass Shawarma / Display Cabinets (Photo 1 & 3)
    // ------------------------------------------------------------------
    const addDisplayCabinet = (cx: number, cz: number, rotY = 0) => {
      const cab = new THREE.Group();
      cab.position.set(cx, 0.14, cz);
      cab.rotation.y = rotY;
      // Stainless steel lower body
      this.addBox(ctx, cab, 0.92, 0.68, 0.78, mats.trioAluminum, 0, 0.44, 0);
      // Upper glazed display vitrine with steel corner posts & sloped top hood
      this.addBox(ctx, cab, 0.86, 1.05, 0.72, mats.trioBlueGlass, 0, 1.3, 0, false);
      for (const px of [-0.43, 0.43]) {
        for (const pz of [-0.36, 0.36]) {
          this.addBox(ctx, cab, 0.05, 1.08, 0.05, mats.chromeTrim, px, 1.3, pz, false);
        }
      }
      this.addBox(ctx, cab, 0.96, 0.14, 0.82, mats.chromeTrim, 0, 1.88, 0, false);
      // Small black caster wheels
      for (const wx of [-0.34, 0.34]) {
        for (const wz of [-0.28, 0.28]) {
          this.addCylinder(ctx, cab, 0.06, 0.06, 0.05, mats.palmBlackSteel, wx, 0.06, wz, 8, false);
        }
      }
      group.add(cab);
    };

    // Cabinet 1: tucked in the SW gap between kiosk & entrance door (Photo 1)
    addDisplayCabinet(-3.65, 3.65, 0);
    // Cabinet 2: tucked in the NW alcove against the stone-brick pier & beige wall (Photo 3)
    addDisplayCabinet(-3.95, -4.6, Math.PI / 2);

    // Small blue flatbed trolley & leaning brooms next to NW cabinet (Photo 3)
    this.addBox(ctx, group, 0.72, 0.08, 0.48, mats.parkEpdmNavy, -4.55, 0.24, -5.65, false);
    this.addBox(ctx, group, 0.05, 0.82, 0.46, mats.chromeTrim, -4.88, 0.62, -5.65, false);

    // ------------------------------------------------------------------
    // 8. Red Delivery Motorcycle with White & Red-Striped Box (Photo 3)
    //    Parked along the West (-X, Street 33) interlocking brick curb
    // ------------------------------------------------------------------
    const bike = new THREE.Group();
    bike.name = 'PalmValleyDeliveryBike';
    bike.position.set(-8.2, 0.08, -1.75);
    bike.rotation.y = 0.58;

    // Front & rear rubber tires + silver rims
    for (const wz of [-0.68, 0.68]) {
      const wheel = this.addCylinder(ctx, bike, 0.3, 0.3, 0.12, mats.palmBlackSteel, 0, 0.3, wz, 12);
      wheel.rotation.z = Math.PI / 2;
      const rim = this.addCylinder(ctx, bike, 0.17, 0.17, 0.13, mats.chromeTrim, 0, 0.3, wz, 10, false);
      rim.rotation.z = Math.PI / 2;
    }
    // Engine block, frame & exhaust muffler
    this.addBox(ctx, bike, 0.28, 0.34, 0.72, mats.darkSteel, 0, 0.48, 0);
    this.addCylinder(ctx, bike, 0.05, 0.06, 0.72, mats.palmBlackSteel, 0.18, 0.36, -0.35, 8, false);
    // Bright red fuel tank, side fairing, front fender & headlight cowl
    this.addBox(ctx, bike, 0.36, 0.3, 0.52, mats.coralRedWingCladding, 0, 0.85, 0.22);
    this.addBox(ctx, bike, 0.28, 0.32, 0.3, mats.coralRedWingCladding, 0, 0.94, 0.64);
    this.addBox(ctx, bike, 0.22, 0.1, 0.38, mats.coralRedWingCladding, 0, 0.62, 0.68, false);
    // Front forks & handlebars
    const fork = this.addCylinder(ctx, bike, 0.03, 0.03, 0.72, mats.chromeTrim, 0, 0.68, 0.56, 6, false);
    fork.rotation.x = -0.34;
    this.addBox(ctx, bike, 0.66, 0.04, 0.04, mats.palmBlackSteel, 0, 1.06, 0.48, false);
    // Black contoured seat + resting matte-black delivery helmet (Photo 3!)
    this.addBox(ctx, bike, 0.28, 0.14, 0.56, mats.palmBlackSteel, 0, 0.78, -0.18);
    this.addSphere(ctx, bike, 0.16, mats.palmBlackSteel, 0, 0.98, 0.02, 10, 8, false);
    // Signature White Square Rear Delivery Box with Red Reflective Corner Stripes
    this.addBox(ctx, bike, 0.56, 0.54, 0.56, mats.alNoorWhiteCladding, 0, 1.08, -0.66);
    for (const ry of [0.85, 1.31]) {
      this.addBox(ctx, bike, 0.58, 0.06, 0.58, mats.coralRedWingCladding, 0, ry, -0.66, false);
    }
    for (const rx of [-0.27, 0.27]) {
      this.addBox(ctx, bike, 0.05, 0.54, 0.06, mats.coralRedWingCladding, rx, 1.08, -0.93, false);
      this.addBox(ctx, bike, 0.05, 0.54, 0.06, mats.coralRedWingCladding, rx, 1.08, -0.39, false);
    }
    group.add(bike);

    // ------------------------------------------------------------------
    // 9. Beige Stucco Mosque & Park Perimeter Connector Walls (Photo 1, 3 & 4)
    // ------------------------------------------------------------------
    // Right (+X) mosque courtyard connector wall extending seamlessly toward Al Nahda Mosque
    this.addBox(ctx, group, 5.2, 2.85, 0.46, mats.mosqueSandWall, mainCx + mainW / 2 + 2.6, 1.5, southFaceZ - 0.15);
    this.addBox(ctx, group, 5.25, 0.12, 0.56, mats.alNoorWhiteCladding, mainCx + mainW / 2 + 2.6, 2.98, southFaceZ - 0.15, false);
    // Left-rear (-Z / -X) low beige stucco perimeter wall continuing north toward Al Nahda Community Park
    this.addBox(ctx, group, 2.6, 2.65, 0.45, mats.mosqueSandWall, -4.5, 1.4, mainCz - mainD / 2 + 0.2);
    this.addBox(ctx, group, 2.65, 0.12, 0.54, mats.alNoorWhiteCladding, -4.5, 2.78, mainCz - mainD / 2 + 0.2, false);
  }
}
