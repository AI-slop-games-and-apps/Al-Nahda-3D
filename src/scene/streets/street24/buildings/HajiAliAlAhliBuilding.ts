import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-274.2, -22.7);
const FOCUS_CAM = street24LocalToWorld(-271.2, -62);
const FOCUS_TGT = street24LocalToWorld(-274.2, -22);

/**
 * Haji Ali / Al Ahli Driving Center Building along Amman St (D97) immediately west of Nesto Hypermarket across 21 St.
 * Built natively at its exact 1:1 GPS OpenStreetMap footprint (way 377464254: 28.6 m × 48.12 m, uniformScale = 1):
 * - G + 4 warm sand-tan stucco residential-commercial block with contrasting dusty-terracotta vertical pilasters,
 *   circular recessed cream medallions, and sculpted slanted rooftop crown gables on the North, East & West facades
 * - North (Amman St) frontage: Al Ahli Driving Center corner wrap, bold red/yellow HAJI ALI, black/maroon MR. MOMO /
 *   BOMBAY DHABA, wide matte charcoal/gold-patterned Streaks SALON, and light-grey pitched outdoor dining pavilion
 * - East (21 St facing Nesto) 48.1 m facade: Al Ahli Driving Center glazed showroom, TO LET 04-353 2000 banner,
 *   twin framed teal-glass balcony bays, and recessed basement parking garage entrance
 * - West (Emarat driveway) 48.1 m facade: twin framed teal-glass balcony bays & medallion pilasters
 * - South (Street 24) rear facade: clean 6-column gridded residential window elevation
 */
export class HajiAliAlAhliBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'haji_ali_al_ahli',
    name: 'Haji Ali / Al Ahli Building',
    godotSlug: 'haji_ali_al_ahli',
    street: 'street24',
    category: 'building',
    summary:
      'G+4 warm sand-tan corner building (28.6 m × 48.12 m) west of Nesto Hypermarket with dusty-terracotta medallion pilasters, sculpted slanted roof gables, recessed teal-glass balconies, Al Ahli Driving Center, Haji Ali, Mr. Momo / Bombay Dhaba, Streaks Salon, and outdoor dining pavilion.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.2733,
    bounds: { x: 28.6, y: 21.8, z: 48.12 },
    focusCamera: { x: FOCUS_CAM.x, y: 10.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 9.5, z: FOCUS_TGT.z },
  };

  /**
   * Builds a sculpted sweeping slanted gable parapet fin (ExtrudeGeometry tracked in GeometryPool).
   * Shape runs horizontally from `-span/2` to `+span/2`, rising from `hLeft` to `hRight`.
   */
  private addSlantedGable(
    ctx: SceneBuildContext,
    group: THREE.Group,
    span: number,
    hLeft: number,
    hRight: number,
    thickness: number,
    mat: THREE.Material,
    x: number,
    yBase: number,
    z: number,
    rotY = 0,
  ): void {
    const shape = new THREE.Shape();
    shape.moveTo(-span * 0.5, 0);
    shape.lineTo(span * 0.5, 0);
    shape.lineTo(span * 0.5, hRight);
    shape.quadraticCurveTo(0, (hLeft + hRight) * 0.5 + 0.45, -span * 0.5, hLeft);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }),
    );
    geo.translate(0, 0, -thickness * 0.5);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, yBase, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  /**
   * Adds a recessed 4-story teal-glass balcony stack along either the North (-Z), East (+X), or West (-X) face.
   */
  private addRecessedBalconyStack(
    ctx: SceneBuildContext,
    group: THREE.Group,
    face: 'north' | 'east' | 'west',
    centerAlong: number,
    bayW: number,
    floorsY: readonly number[],
    hw: number,
    hd: number,
  ): void {
    const m = ctx.materials;
    for (const fy of floorsY) {
      if (face === 'north') {
        // Dark shaded recessed balcony cavity + sliding glass doors
        this.addBox(ctx, group, bayW - 0.16, 2.55, 0.24, m.trioDarkGranite, centerAlong, fy + 0.25, -hd + 0.04, false);
        this.addBox(ctx, group, bayW - 0.52, 2.2, 0.16, m.damasWindowGreen, centerAlong, fy + 0.28, -hd - 0.02, false);
        // Sand stucco slab lip + cream coping + teal-blue tinted glass railing + chrome handrail
        this.addBox(ctx, group, bayW + 0.14, 0.28, 0.58, m.jawaherSandStucco, centerAlong, fy - 1.02, -hd - 0.14, false);
        this.addBox(ctx, group, bayW - 0.04, 0.92, 0.09, m.alNoorTealBalconyGlass, centerAlong, fy - 0.46, -hd - 0.36, false);
        this.addBox(ctx, group, bayW + 0.04, 0.07, 0.11, m.chromeTrim, centerAlong, fy + 0.02, -hd - 0.36, false);
      } else {
        const sgn = face === 'east' ? 1 : -1;
        const wallX = sgn * hw;
        this.addBox(ctx, group, 0.24, 2.55, bayW - 0.16, m.trioDarkGranite, wallX - sgn * 0.04, fy + 0.25, centerAlong, false);
        this.addBox(ctx, group, 0.16, 2.2, bayW - 0.52, m.damasWindowGreen, wallX + sgn * 0.02, fy + 0.28, centerAlong, false);
        this.addBox(ctx, group, 0.58, 0.28, bayW + 0.14, m.jawaherSandStucco, wallX + sgn * 0.14, fy - 1.02, centerAlong, false);
        this.addBox(ctx, group, 0.09, 0.92, bayW - 0.04, m.alNoorTealBalconyGlass, wallX + sgn * 0.36, fy - 0.46, centerAlong, false);
        this.addBox(ctx, group, 0.11, 0.07, bayW + 0.04, m.chromeTrim, wallX + sgn * 0.36, fy + 0.02, centerAlong, false);
      }
    }
  }

  /**
   * Adds a gridded white-framed green-tinted window (2x2 or 4-pane horizontal strip) onto any facade.
   */
  private addFramedWindow(
    ctx: SceneBuildContext,
    group: THREE.Group,
    face: 'north' | 'south' | 'east' | 'west',
    centerAlong: number,
    fy: number,
    winW: number,
    winH: number,
    hw: number,
    hd: number,
    verticalMullions = 1,
  ): void {
    const m = ctx.materials;
    if (face === 'north' || face === 'south') {
      const sgn = face === 'south' ? 1 : -1;
      const wz = sgn * hd;
      this.addBox(ctx, group, winW + 0.2, winH + 0.2, 0.14, m.alNoorWhiteCladding, centerAlong, fy + 0.15, wz + sgn * 0.04, false);
      this.addBox(ctx, group, winW, winH, 0.18, m.damasWindowGreen, centerAlong, fy + 0.15, wz + sgn * 0.05, false);
      // Horizontal transom + vertical mullions
      this.addBox(ctx, group, winW + 0.04, 0.08, 0.2, m.alNoorWhiteCladding, centerAlong, fy + 0.15, wz + sgn * 0.06, false);
      for (let i = 1; i <= verticalMullions; i++) {
        const mx = centerAlong - winW * 0.5 + (winW * i) / (verticalMullions + 1);
        this.addBox(ctx, group, 0.08, winH + 0.04, 0.2, m.alNoorWhiteCladding, mx, fy + 0.15, wz + sgn * 0.06, false);
      }
      this.addBox(ctx, group, winW + 0.28, 0.14, 0.26, m.alGurgCreamStucco, centerAlong, fy - winH * 0.5 + 0.04, wz + sgn * 0.09, false);
    } else {
      const sgn = face === 'east' ? 1 : -1;
      const wx = sgn * hw;
      this.addBox(ctx, group, 0.14, winH + 0.2, winW + 0.2, m.alNoorWhiteCladding, wx + sgn * 0.04, fy + 0.15, centerAlong, false);
      this.addBox(ctx, group, 0.18, winH, winW, m.damasWindowGreen, wx + sgn * 0.05, fy + 0.15, centerAlong, false);
      this.addBox(ctx, group, 0.2, 0.08, winW + 0.04, m.alNoorWhiteCladding, wx + sgn * 0.06, fy + 0.15, centerAlong, false);
      for (let i = 1; i <= verticalMullions; i++) {
        const mz = centerAlong - winW * 0.5 + (winW * i) / (verticalMullions + 1);
        this.addBox(ctx, group, 0.2, winH + 0.04, 0.08, m.alNoorWhiteCladding, wx + sgn * 0.06, fy + 0.15, mz, false);
      }
      this.addBox(ctx, group, 0.26, 0.14, winW + 0.28, m.alGurgCreamStucco, wx + sgn * 0.09, fy - winH * 0.5 + 0.04, centerAlong, false);
    }
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 28.6;
    const d = 48.12;
    const h = 18.8;
    const hw = w * 0.5; // 14.3 m
    const hd = d * 0.5; // 24.06 m
    const floorsY = [5.85, 9.25, 12.65, 16.05] as const;

    // ==================== 1. MAIN WARM SAND-TAN STUCCO MASSING & ROOF PARAPET ====================
    this.addBox(ctx, group, w, h, d, m.jawaherSandStucco, 0, h * 0.5, 0);
    // Subtle lower commercial plinth trim band at ground ceiling (y = 4.35 m)
    this.addBox(ctx, group, w + 0.24, 0.28, d + 0.24, m.alGurgCreamStucco, 0, 4.35, 0, false);
    // Perimeter roof parapet cap + recessed dark rooftop slab
    this.addBox(ctx, group, w + 0.22, 0.34, d + 0.22, m.alGurgCreamStucco, 0, h + 0.15, 0, false);
    this.addBox(ctx, group, w - 0.9, 0.24, d - 0.9, m.rooftopConcrete, 0, h + 0.18, 0, false);

    // Rooftop elevator / stair penthouse & AC chillers
    this.addBox(ctx, group, 8.8, 2.4, 10.6, m.jawaherSandStucco, -0.5, h + 1.2, 2.5);
    this.addBox(ctx, group, 9.2, 0.22, 11.0, m.alGurgCreamStucco, -0.5, h + 2.48, 2.5, false);
    for (const [ax, az] of [
      [5.5, -10.0],
      [5.5, -6.5],
      [-6.5, 14.0],
      [5.2, 15.0],
    ] as const) {
      this.addBox(ctx, group, 1.8, 1.15, 1.3, m.acCondenserUnit, ax, h + 0.65, az, false);
    }

    // ==================== 2. SIGNATURE DUSTY-TERRACOTTA MEDALLION PILASTERS & SLANTED ROOF GABLES ====================
    // North (-Z) Amman St front frame: twin vertical dusty-terracotta piers with circular cream medallions
    // & sweeping slanted gable rising highest on the West (-X, right when looking from Amman St) pier!
    for (const [px, pw, topExtra] of [
      [8.6, 1.75, 1.1],   // East-side pier (left of HAJI ALI)
      [-8.3, 2.25, 2.65], // West-side pier (between MR. MOMO & Streaks Salon — peaks highest!)
    ] as const) {
      const pierH = h - 4.3 + topExtra;
      this.addBox(ctx, group, pw, pierH, 0.42, m.jabriCamelStucco, px, 4.3 + pierH * 0.5, -hd - 0.14);
      // Signature circular cream stucco medallions down the upper terracotta pilasters (matching Photo 1!)
      for (const cy of [17.4, 14.6, 11.8]) {
        const med = this.addCylinder(ctx, group, 0.42, 0.42, 0.12, m.alGurgCreamStucco, px, cy, -hd - 0.34, 14, false);
        med.rotation.x = Math.PI / 2;
      }
    }
    // Sweeping curved/slanted crown gable connecting the two North terracotta piers (higher at -X / West)
    this.addSlantedGable(ctx, group, 16.4, 2.55, 0.95, 0.56, m.jabriCamelStucco, 0.15, h, -hd + 0.25, 0);
    // Subtle recessed square attic decorative niches along the top of the North front parapet
    for (const nx of [-5.8, -3.2, -0.6, 2.0, 4.6, 7.0]) {
      this.addBox(ctx, group, 0.62, 0.62, 0.2, m.jabriCamelStucco, nx, h - 0.55, -hd - 0.08, false);
    }

    // East (+X, 21 St) & West (-X, Emarat driveway) 48.12 m side frames:
    // 3 dusty-terracotta vertical medallion piers framing 2 grand slanted-gable balcony zones!
    for (const side of [-1, 1] as const) {
      const wx = side * hw;
      for (const [pz, topExtra] of [
        [-9.2, 2.15],
        [3.8, 1.95],
        [16.8, 1.65],
      ] as const) {
        const pierH = h - 4.3 + topExtra;
        this.addBox(ctx, group, 0.42, pierH, 1.85, m.jabriCamelStucco, wx + side * 0.14, 4.3 + pierH * 0.5, pz);
        for (const cy of [17.4, 14.6]) {
          const med = this.addCylinder(ctx, group, 0.38, 0.38, 0.12, m.alGurgCreamStucco, wx + side * 0.34, cy, pz, 14, false);
          med.rotation.z = Math.PI / 2;
        }
      }
      // Two sculpted slanted gable crowns along each long side (visible in Photos 2, 3, 4 & 5!)
      this.addSlantedGable(ctx, group, 12.4, 2.1, 0.85, 0.56, m.jabriCamelStucco, wx - side * 0.25, h, -2.7, Math.PI / 2);
      this.addSlantedGable(ctx, group, 12.4, 1.9, 0.8, 0.56, m.jabriCamelStucco, wx - side * 0.25, h, 10.3, Math.PI / 2);
      // Small square recessed attic accents along the side roof parapet
      for (const nz of [-19.5, -16.5, -13.5, 19.5, 22.0]) {
        this.addBox(ctx, group, 0.2, 0.6, 0.6, m.jabriCamelStucco, wx + side * 0.08, h - 0.55, nz, false);
      }
    }

    // ==================== 3. NORTH (-Z) AMMAN ST UPPER FLOORS (Photo 1) ====================
    // Left (+X, above Al Ahli corner): narrow stacked corner balconies
    this.addRecessedBalconyStack(ctx, group, 'north', 11.45, 3.1, floorsY, hw, hd);
    // Center-Left (+X, above HAJI ALI): wide recessed teal-glass balconies
    this.addRecessedBalconyStack(ctx, group, 'north', 3.7, 6.8, floorsY, hw, hd);
    // Center-Right (-X, above MR. MOMO / BOMBAY DHABA): wide 4-pane horizontal strip windows
    for (const fy of floorsY) {
      this.addFramedWindow(ctx, group, 'north', -3.7, fy, 6.6, 2.05, hw, hd, 3);
      // Far-Right (-X, above Streaks Salon): tall 2x2 windows
      this.addFramedWindow(ctx, group, 'north', -11.55, fy, 3.0, 2.25, hw, hd, 1);
    }

    // ==================== 4. EAST (+X, 21 ST) & WEST (-X, EMARAT) UPPER FLOORS (Photos 2, 3, 4, 5) ====================
    for (const face of ['east', 'west'] as const) {
      // Twin wide recessed teal-glass balcony bays inside the terracotta frames
      this.addRecessedBalconyStack(ctx, group, face, -2.7, 8.6, floorsY, hw, hd);
      this.addRecessedBalconyStack(ctx, group, face, 10.3, 8.6, floorsY, hw, hd);
      // Flanking window bays (North corner section + South corner section)
      for (const fy of floorsY) {
        this.addFramedWindow(ctx, group, face, -21.0, fy, 2.5, 2.15, hw, hd, 1);
        this.addFramedWindow(ctx, group, face, -16.6, fy, 2.5, 2.15, hw, hd, 1);
        // Narrow vertical stairwell slit window beside terracotta pier
        this.addFramedWindow(ctx, group, face, -12.4, fy, 1.05, 2.15, hw, hd, 0);
        // South corner window bay
        this.addFramedWindow(ctx, group, face, 20.6, fy, 2.6, 2.15, hw, hd, 1);
      }
    }

    // ==================== 5. SOUTH (+Z) STREET 24 REAR FACADE (Photo 3 left) ====================
    // Clean 6-column residential window elevation + solid plastered ground base with low vents
    for (const fy of floorsY) {
      for (const bx of [-11.0, -6.6, -2.2, 2.2, 6.6, 11.0]) {
        this.addFramedWindow(ctx, group, 'south', bx, fy, 2.5, 2.15, hw, hd, 1);
      }
    }
    for (const vx of [-7.5, 0, 7.5]) {
      this.addBox(ctx, group, 3.8, 0.85, 0.16, m.louverDoor, vx, 2.7, hd + 0.05, false);
    }

    // ==================== 6. GROUND-FLOOR RETAIL STRIP & PHOTO-ACCURATE SIGNAGE ====================
    // North (-Z) Amman St retail strip: Canvas x = 0..cw maps to +X (East/Left) -> -X (West/Right)!
    const frontRetailMat = ctx.signage.getOrCreate('haji_ali_front_retail_sign_v2', {
      width: 2048,
      height: 256,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);

        // 1. Far-Left (+X, 0..340): Al Ahli Driving Center (white/red/blue compact wrap)
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 340, ch);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, 340, 28);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, ch - 24, 340, 24);
        c.fillStyle = '#0f172a';
        c.font = '800 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Al Ahli Driving', 170, 108);
        c.fillStyle = '#1e40af';
        c.font = '700 30px sans-serif';
        c.fillText('مركز الأهلي للقيادة', 170, 174);

        // 2. Center-Left (348..840): HAJI ALI (bold crimson red & bright yellow!)
        c.fillStyle = '#dc2626';
        c.fillRect(348, 0, 492, ch);
        c.fillStyle = '#fde047';
        c.fillRect(348, ch - 22, 492, 22);
        c.fillStyle = '#ffffff';
        c.strokeStyle = '#7f1d1d';
        c.lineWidth = 8;
        c.font = '900 92px sans-serif';
        c.strokeText('HAJI ALI', 594, 114);
        c.fillText('HAJI ALI', 594, 114);
        c.fillStyle = '#fef08a';
        c.font = '700 28px sans-serif';
        c.fillText('JUICE CENTRE  •  حاجي علي', 594, 192);

        // 3. Center-Right (848..1410): MR. MOMO + BOMBAY DHABA (black/gold & warm maroon!)
        c.fillStyle = '#111827';
        c.fillRect(848, 0, 340, ch);
        c.fillStyle = '#f59e0b';
        c.font = '900 54px sans-serif';
        c.fillText('MR. MOMO', 1018, 116);
        c.fillStyle = '#e5e7eb';
        c.font = '600 24px sans-serif';
        c.fillText('مطعم مستر مومو', 1018, 184);

        c.fillStyle = '#6b2137';
        c.fillRect(1188, 0, 222, ch);
        c.fillStyle = '#fde68a';
        c.font = '900 34px sans-serif';
        c.fillText('BOMBAY', 1299, 92);
        c.fillText('DHABA', 1299, 146);
        c.fillStyle = '#f8fafc';
        c.font = '600 18px sans-serif';
        c.fillText('RESTAURANT', 1299, 198);

        // 4. Far-Right (-X, 1420..2048): Streaks SALON (matte warm charcoal/taupe & silver script)
        const sGrad = c.createLinearGradient(1420, 0, cw, 0);
        sGrad.addColorStop(0, '#3f3b39');
        sGrad.addColorStop(0.5, '#524b46');
        sGrad.addColorStop(1, '#3b3735');
        c.fillStyle = sGrad;
        c.fillRect(1420, 0, cw - 1420, ch);
        c.strokeStyle = '#d6d3d1';
        c.lineWidth = 4;
        c.strokeRect(1428, 10, cw - 1436, ch - 20);
        c.fillStyle = '#f8fafc';
        c.font = 'italic 700 68px serif';
        c.fillText('Streaks', 1734, 102);
        c.fillStyle = '#e7e5e4';
        c.font = '600 30px sans-serif';
        c.fillText('S A L O N   •   صالون تجميل', 1734, 174);
      },
    });
    // Full-width ground retail fascia box + glowing signage face
    this.addBox(ctx, group, w + 0.16, 4.25, 0.32, m.trioDarkGranite, 0, 2.12, -hd - 0.04);
    this.addPlane(ctx, group, w - 0.1, 1.68, frontRetailMat, 0, 3.46, -hd - 0.22, Math.PI);

    // Distinct patterned black/gold Streaks Salon full-height glass storefront on West (-X) third (Photo 1!)
    const streaksGlassMat = ctx.signage.getOrCreate('haji_ali_streaks_glass_v2', {
      width: 512,
      height: 256,
      emissiveColor: 0xffe4c4,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.32,
      draw: (c, cw, ch) => {
        c.fillStyle = '#262322';
        c.fillRect(0, 0, cw, ch);
        // Subtle repeating gold 'S' monogram grid matching Photo 1!
        c.fillStyle = '#a89f91';
        c.font = '700 18px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 14; col++) {
            c.fillText('S', 20 + col * 36, 18 + row * 32);
          }
        }
        // Subtle vertical glass panel mullions
        c.strokeStyle = '#0f0e0d';
        c.lineWidth = 5;
        for (let i = 1; i < 4; i++) {
          c.beginPath();
          c.moveTo((cw * i) / 4, 0);
          c.lineTo((cw * i) / 4, ch);
          c.stroke();
        }
      },
    });
    this.addPlane(ctx, group, 8.8, 2.55, streaksGlassMat, -9.8, 1.32, -hd - 0.22, Math.PI);
    // Glazed storefronts for Al Ahli / Haji Ali / Mr. Momo on East-Center 2/3
    this.addBox(ctx, group, 18.8, 2.55, 0.18, m.palmInteriorGlow, 4.4, 1.32, -hd - 0.16, false);

    // Iconic light-grey / canvas pitched outdoor dining tent canopy in front of HAJI ALI & MR. MOMO (Photo 1!)
    const tentX = 2.0;
    const tentZ = -hd - 2.65;
    const tentW = 10.6;
    const tentD = 4.4;
    // Pitched canvas roof (slightly sloped toward road)
    this.addBox(ctx, group, tentW, 0.18, tentD, m.alGurgCreamStucco, tentX, 2.72, tentZ);
    this.addBox(ctx, group, tentW - 0.4, 0.45, tentD - 0.6, m.alNoorWhiteCladding, tentX, 2.95, tentZ, false);
    // Corner & mid metal support posts + low semi-transparent grey wind screen
    for (const px of [tentX - tentW * 0.48, tentX, tentX + tentW * 0.48]) {
      this.addCylinder(ctx, group, 0.055, 0.055, 2.72, m.darkSteel, px, 1.36, tentZ - tentD * 0.46, 6, false);
      this.addCylinder(ctx, group, 0.055, 0.055, 2.72, m.darkSteel, px, 1.36, tentZ + tentD * 0.46, 6, false);
    }
    this.addBox(ctx, group, 0.12, 1.05, tentD - 0.3, m.alGurgCreamStucco, tentX - tentW * 0.48, 0.55, tentZ, false);
    // Warm orange dining chairs & tables clustered under the Haji Ali outdoor canopy (visible in Photo 1!)
    for (const tx of [tentX - 3.4, tentX - 1.1, tentX + 1.2, tentX + 3.5]) {
      this.addBox(ctx, group, 0.85, 0.08, 0.85, m.alNoorWhiteCladding, tx, 0.78, tentZ - 0.6, false);
      this.addCylinder(ctx, group, 0.05, 0.05, 0.76, m.darkSteel, tx, 0.38, tentZ - 0.6, 6, false);
      for (const cxOff of [-0.55, 0.55]) {
        this.addBox(ctx, group, 0.38, 0.46, 0.38, m.coneOrange, tx + cxOff, 0.46, tentZ - 0.6, false);
      }
    }

    // East (+X, 21 St) ground floor: Al Ahli Driving Center glazed showroom + TO LET banner + parking garage entrance!
    const alAhliSideMat = ctx.signage.getOrCreate('haji_ali_east_driving_sign_v2', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, 22);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, ch - 20, cw, 20);
        c.fillStyle = '#0f172a';
        c.font = '800 46px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL AHLI DRIVING CENTER', cw * 0.5, 76);
        c.fillStyle = '#1e40af';
        c.font = '700 34px sans-serif';
        c.fillText('مركز الأهلي لتعليم قيادة السيارات', cw * 0.5, 134);
      },
    });
    this.addBox(ctx, group, 0.3, 4.25, 14.4, m.alNoorWhiteCladding, hw + 0.05, 2.12, -16.8);
    this.addPlane(ctx, group, 14.0, 1.55, alAhliSideMat, hw + 0.22, 3.45, -16.8, Math.PI / 2);
    this.addBox(ctx, group, 0.16, 2.55, 13.4, m.trioBlueGlass, hw + 0.16, 1.32, -16.8, false);
    // Signature red & blue horizontal decal bands along lower Al Ahli showroom glass (Photo 2!)
    this.addBox(ctx, group, 0.2, 0.22, 13.5, m.coneOrange, hw + 0.18, 0.92, -16.8, false);

    // TO LET 04-353 2000 ROCKY banner on Floor 1 East facade (Photo 2!)
    const toLetMat = ctx.signage.getOrCreate('haji_ali_tolet_banner_v2', {
      width: 384,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.25,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, cw, 14);
        c.fillStyle = '#dc2626';
        c.font = '800 32px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('TO LET', 20, 46);
        c.fillStyle = '#1e3a8a';
        c.font = '900 40px sans-serif';
        c.fillText('04-353 2000', 20, 92);
        c.fillStyle = '#0f172a';
        c.font = '700 22px sans-serif';
        c.textAlign = 'right';
        c.fillText('ROCKY', cw - 20, 46);
      },
    });
    this.addPlane(ctx, group, 4.4, 1.45, toLetMat, hw + 0.2, 5.2, -16.5, Math.PI / 2);

    // Recessed basement parking garage entrance on East (+X) middle-south side (Photo 3 center!)
    this.addBox(ctx, group, 0.52, 3.35, 6.2, m.darkSteel, hw - 0.14, 1.68, 7.6, false);
    this.addBox(ctx, group, 0.34, 0.26, 6.6, m.alGurgCreamStucco, hw + 0.08, 3.42, 7.6, false);
    // Horizontal utility louvers flanking the East & West ground plaster walls
    this.addBox(ctx, group, 0.16, 0.9, 5.2, m.louverDoor, hw + 0.05, 2.5, -2.5, false);
    this.addBox(ctx, group, 0.16, 0.9, 4.8, m.louverDoor, hw + 0.05, 2.5, 17.5, false);
    // Low crisp white utility wall trim along West (-X) Emarat driveway side (Photo 4!)
    this.addBox(ctx, group, 0.28, 1.35, 34.0, m.alNoorWhiteCladding, -hw - 0.12, 0.68, 4.5, false);
  }
}
