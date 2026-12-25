import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St East — 13-Story Off-White Stepped-Wing Teal-Balcony Tower (Eye 2 Eye Optics / Ladies Salon)
 * Located immediately north of Cream & Mauve-Frame Atrium Tower and south of Al Madeena Tower (Photos 5 & 9).
 *
 * Photo-matched architecture:
 * - 13-story bright off-white / warm limestone-cream stepped dual-wing tower
 * - Signature crisp bright-white cantilevered rectangular balconies with vibrant teal-blue glass balustrades
 *   and solid white corner uprights stacked cleanly across the West facade & recessed East-South flank
 * - Unmistakable full-height smooth light-grey vertical concrete recess strip bisecting the West elevation
 * - Broad flat SW corner limestone pier facing South with vertical tiny service vents + twin-pane slate windows
 * - Protruding crisp white ground-floor retail podium:
 *   - North bay: recessed dark underground parking ramp portal with circular gold emblem & stripes
 *   - Center bay: `SALOON` & `Eye 2 Eye Optics` purple-grey fascia crowned by a giant 3D red/orange eyeglasses cutout!
 *   - South corner bay: bright crimson-magenta `LADIES SALON / صالون` wrap-around corner fascia + salon window posters
 */
export class Eye2EyeLadiesSalonTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_eye2eye_salon_tower',
    name: 'Eye 2 Eye Optics & Ladies Salon Tower (19A St)',
    godotSlug: 'street19a_eye2eye_salon_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '13-story off-white stepped dual-wing tower on 19A St featuring stacked crisp white cantilevered balconies with teal-blue glass balustrades, a full-height light-grey vertical concrete strip, broad flat limestone south pier, underground parking portal with gold emblem, Eye 2 Eye Optics with 3D rooftop eyeglasses sign, and crimson Ladies Salon corner podium.',
    position: { x: -133.5, y: 0, z: 549.0 },
    rotationY: 0.0372,
    bounds: { x: 46.0, y: 44.5, z: 30.0 },
    focusCamera: { x: -178.0, y: 15.0, z: 552.0 },
    focusTarget: { x: -133.5, y: 19.0, z: 549.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 46.0;
    const d = 30.0;
    const hw = w * 0.5; // 23.0
    const hd = d * 0.5; // 15.0
    const fx = -hw; // West face overlooking 19A St

    // Ground promenade & driveway apron
    this.addBox(ctx, group, w + 1.0, 0.24, d + 1.0, m.brickSidewalk, 0, 0.12, 0, false);

    // =========================================================================
    // 1. BUILDING-OWNED SIGNAGE & TEAL BALCONY GLASS TEXTURES (Photo 5!)
    // =========================================================================
    const parkingFasciaMat = ctx.signage.getOrCreate('eye2eye_parking_fascia_v1', {
      width: 512,
      height: 128,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d6d3cb';
        c.fillRect(0, 0, cw, ch);
        // Subtle horizontal gold-ochre stripes flanking circular gold building crest
        c.fillStyle = '#b48a3e';
        c.fillRect(24, ch * 0.36, cw * 0.34, 8);
        c.fillRect(24, ch * 0.56, cw * 0.34, 8);
        c.fillRect(cw * 0.66 - 24, ch * 0.36, cw * 0.34, 8);
        c.fillRect(cw * 0.66 - 24, ch * 0.56, cw * 0.34, 8);
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.5, 38, 0, Math.PI * 2);
        c.fillStyle = '#c29238';
        c.fill();
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.5, 24, 0, Math.PI * 2);
        c.fillStyle = '#292524';
        c.fill();
        c.fillStyle = '#facc15';
        c.font = '900 26px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('P', cw * 0.5, ch * 0.52);
      },
    });

    const eye2eyeSignMat = ctx.signage.getOrCreate('eye2eye_optics_fascia_v1', {
      width: 1024,
      height: 192,
      emissiveColor: 0xf5d0fe,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        // Left section: dark olive/charcoal SALOON sign
        c.fillStyle = '#2e3230';
        c.fillRect(0, 0, 240, ch);
        c.fillStyle = '#e5e7eb';
        c.font = '700 28px sans-serif';
        c.textAlign = 'center';
        c.fillText('صالون رجالي', 120, 62);
        c.fillStyle = '#d4b46a';
        c.font = '900 44px sans-serif';
        c.fillText('SALOON', 120, 134);

        // Center section: Eye 2 Eye Optics signature purple-slate fascia
        const g = c.createLinearGradient(240, 0, 650, ch);
        g.addColorStop(0, '#4c3f58');
        g.addColorStop(0.5, '#645473');
        g.addColorStop(1, '#3f3549');
        c.fillStyle = g;
        c.fillRect(240, 0, 410, ch);
        c.fillStyle = '#f8fafc';
        c.font = '700 30px sans-serif';
        c.fillText('آي تو آي لتجارة النظارات', 445, 58);
        c.fillStyle = '#ffffff';
        c.font = '900 50px sans-serif';
        c.fillText('Eye 2 Eye Optics', 445, 132);
        // Subtle stylized orange lens accent
        c.strokeStyle = '#fb923c';
        c.lineWidth = 4;
        c.strokeRect(248, 12, 394, ch - 24);

        // Right section: warm dusty-rose/silver beauty salon banner leading into Ladies Salon
        c.fillStyle = '#d4ced1';
        c.fillRect(650, 0, cw - 650, ch);
        c.fillStyle = '#9f1239';
        c.font = '800 32px sans-serif';
        c.fillText('صالون للتجميل', 835, 62);
        c.fillStyle = '#881337';
        c.font = '900 42px sans-serif';
        c.fillText('BEAUTY SALON', 835, 134);
      },
    });

    const ladiesSalonSignMat = ctx.signage.getOrCreate('eye2eye_ladies_salon_fascia_v1', {
      width: 512,
      height: 192,
      emissiveColor: 0xfda4af,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#be123c');
        g.addColorStop(0.6, '#9f1239');
        g.addColorStop(1, '#881337');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ffffff';
        c.font = '800 42px sans-serif';
        c.textAlign = 'center';
        c.fillText('صالون', cw * 0.5, 62);
        c.font = '900 52px sans-serif';
        c.fillText('LADIES SALON', cw * 0.5, 140);
      },
    });

    const salonPosterMat = ctx.signage.getOrCreate('eye2eye_salon_poster_v1', {
      width: 256,
      height: 384,
      emissiveColor: 0xfef2f2,
      dayEmissiveIntensity: 0.03,
      nightEmissiveIntensity: 0.48,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5f0eb';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#be123c';
        c.fillRect(0, 0, cw, 54);
        c.fillStyle = '#ffffff';
        c.font = '800 26px sans-serif';
        c.textAlign = 'center';
        c.fillText('HAIR & BEAUTY', cw * 0.5, 36);
        // Stylized portrait poster silhouette
        c.fillStyle = '#e7d2c1';
        c.beginPath();
        c.ellipse(cw * 0.5, 196, 56, 72, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#3b2417';
        c.beginPath();
        c.arc(cw * 0.5, 170, 62, Math.PI, Math.PI * 2);
        c.fill();
        c.fillStyle = '#9f1239';
        c.fillRect(16, ch - 72, cw - 32, 46);
        c.fillStyle = '#ffffff';
        c.font = '700 22px sans-serif';
        c.fillText('SPECIAL OFFERS', cw * 0.5, ch - 42);
      },
    });

    const tealBalconyGlassMat = ctx.signage.getOrCreate('eye2eye_teal_balcony_glass_v1', {
      width: 256,
      height: 128,
      metalness: 0.4,
      roughness: 0.14,
      emissiveColor: 0x38bdf8,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.22,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#1e5f74');
        g.addColorStop(0.5, '#2b7a8c');
        g.addColorStop(1, '#164e63');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Crisp white vertical glass clips & specular diagonal sheen
        c.fillStyle = 'rgba(224,242,254,0.22)';
        c.beginPath();
        c.moveTo(28, 0);
        c.lineTo(96, 0);
        c.lineTo(54, ch);
        c.lineTo(0, ch);
        c.closePath();
        c.fill();
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 0, cw, 10);
        c.fillRect(cw * 0.5 - 3, 0, 6, ch);
      },
    });

    // =========================================================================
    // 2. PROTRUDING CRISP WHITE GROUND RETAIL PODIUM (y = 0.24..4.45, Photo 5!)
    // =========================================================================
    const podH = 4.2;
    // South & center protruding white retail box (z = -5.0..+14.6)
    this.addBox(ctx, group, w + 1.2, podH, 19.6, m.alNoorWhiteCladding, -0.4, 0.24 + podH * 0.5, 4.8, true);
    // North bay podium housing underground parking ramp (z = -14.6..-5.0)
    this.addBox(ctx, group, w + 0.4, podH, 9.6, m.damasIvoryStucco, 0, 0.24 + podH * 0.5, -9.8, true);

    const podFrontX = fx - 1.05;
    // Underground parking ramp dark portal (North bay, z = -10.0)
    this.addBox(ctx, group, 0.9, 3.05, 6.2, m.trioDarkGranite, fx - 0.12, 1.78, -9.8, false);
    this.addPlane(ctx, group, 7.6, 1.25, parkingFasciaMat, fx - 0.26, 3.72, -9.8, -Math.PI / 2);

    // Center bay: SALOON + Eye 2 Eye Optics + Beauty Salon fascia (z = -4.8..+7.6)
    this.addPlane(ctx, group, 12.2, 1.38, eye2eyeSignMat, podFrontX - 0.04, 3.68, 1.4, -Math.PI / 2);
    // Glazed shopfront windows below Eye 2 Eye
    for (const sz of [-3.2, 0.2, 3.6, 6.2]) {
      this.addBox(ctx, group, 0.2, 2.55, 2.75, m.alNoorCobaltGlass, podFrontX + 0.04, 1.56, sz, false);
      this.addBox(ctx, group, 0.24, 2.6, 0.14, m.chromeTrim, podFrontX + 0.02, 1.56, sz - 1.4, false);
    }

    // SIGNATURE GIANT 3D RED/ORANGE EYEGLASSES CUTOUT ON TOP OF CANOPY ABOVE EYE 2 EYE OPTICS (Photo 5!)
    const glassesY = 4.88;
    const glassesX = podFrontX + 0.15;
    const lensGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.46, 0.095, 10, 18));
    for (const gz of [-0.55, 0.55]) {
      const lens = new THREE.Mesh(lensGeo, m.barrierRed);
      lens.rotation.y = Math.PI / 2;
      lens.position.set(glassesX, glassesY, 0.4 + gz);
      group.add(lens);
      const glassDisc = this.addCylinder(ctx, group, 0.38, 0.38, 0.06, m.alNoorCobaltGlass, glassesX, glassesY, 0.4 + gz, 14, false);
      glassDisc.rotation.z = Math.PI / 2;
    }
    // Eyeglasses bridge & support rods
    this.addBox(ctx, group, 0.12, 0.12, 0.36, m.barrierRed, glassesX, glassesY + 0.08, 0.4, false);
    this.addBox(ctx, group, 0.08, 0.5, 0.08, m.darkSteel, glassesX, 4.58, -0.15, false);
    this.addBox(ctx, group, 0.08, 0.5, 0.08, m.darkSteel, glassesX, 4.58, 0.95, false);

    // South corner bay: LADIES SALON crimson fascia wrapping West & South corners (z = +7.6..+14.6)
    this.addPlane(ctx, group, 6.9, 1.38, ladiesSalonSignMat, podFrontX - 0.04, 3.68, 11.1, -Math.PI / 2);
    this.addPlane(ctx, group, 3.6, 1.38, ladiesSalonSignMat, fx + 0.8, 3.68, 14.64, 0);
    // Salon window posters & entrance door
    this.addPlane(ctx, group, 2.2, 2.65, salonPosterMat, podFrontX - 0.03, 1.56, 9.2, -Math.PI / 2);
    this.addBox(ctx, group, 0.2, 2.6, 1.85, m.alNoorCobaltGlass, podFrontX + 0.02, 1.56, 11.6, false);
    this.addPlane(ctx, group, 1.8, 2.65, salonPosterMat, podFrontX - 0.03, 1.56, 13.5, -Math.PI / 2);

    // =========================================================================
    // 3. MAIN 13-STORY STEPPED OFF-WHITE TOWER MASSING (y = 4.44..44.0)
    // =========================================================================
    const towerBaseY = 4.44;
    const floors = 13;
    const floorH = 2.98;
    const towerH = floors * floorH; // 38.74m -> top = 43.18m

    // Main core mass (slightly stepped back on the East-South half so the SW pier stands out boldly!)
    // Front-West & North full-depth main tower block (x = -22.2..+22.2, z = -14.0..+12.2)
    this.addBox(ctx, group, w - 1.6, towerH, 26.2, m.damasIvoryStucco, 0, towerBaseY + towerH * 0.5, -0.9, true);
    // Bold projecting front-SW broad smooth limestone corner pier (Photo 5 right-center!)
    this.addBox(ctx, group, 16.5, towerH, 2.4, m.damasIvoryStucco, fx + 9.0, towerBaseY + towerH * 0.5, 13.0, true);
    // Signature vertical full-height LIGHT-GREY CONCRETE RECESS STRIP on West face (z = -1.8, Photo 5!)
    this.addBox(ctx, group, 0.55, towerH + 0.4, 1.95, m.parkGreyPaver, fx + 0.65, towerBaseY + towerH * 0.5, -1.8, false);

    // =========================================================================
    // 4. 13 FLOORS OF CANTILEVERED WHITE TEAL-GLASS BALCONIES & WINDOWS
    // =========================================================================
    const addCantileverBalconyWest = (y: number, zCenter: number, bw: number) => {
      const depth = 1.65;
      // Crisp bright-white horizontal cantilevered slab
      this.addBox(ctx, group, depth, 0.36, bw, m.alNoorWhiteCladding, fx + 0.8 - depth * 0.5, y - 1.04, zCenter, true);
      // Bright white corner wrap uprights (signature boxy 3D frame in Photo 5!)
      this.addBox(ctx, group, depth * 0.88, 1.15, 0.24, m.alNoorWhiteCladding, fx + 0.8 - depth * 0.44, y - 0.34, zCenter - bw * 0.5 + 0.12, true);
      this.addBox(ctx, group, depth * 0.88, 1.15, 0.24, m.alNoorWhiteCladding, fx + 0.8 - depth * 0.44, y - 0.34, zCenter + bw * 0.5 - 0.12, true);
      // Vibrant teal-blue translucent balustrade panel
      this.addPlane(ctx, group, bw - 0.48, 0.92, tealBalconyGlassMat, fx + 0.8 - depth - 0.02, y - 0.38, zCenter, -Math.PI / 2);
      // White horizontal top cap rail
      this.addBox(ctx, group, 0.14, 0.1, bw, m.alNoorWhiteCladding, fx + 0.8 - depth + 0.04, y + 0.14, zCenter, false);
      // Recessed sliding patio glass doors behind balcony
      this.addBox(ctx, group, 0.24, 2.05, bw - 0.85, m.alNoorCobaltGlass, fx + 0.72, y + 0.05, zCenter, false);
    };

    const addCantileverBalconySouth = (y: number, xCenter: number, bw: number) => {
      const depth = 1.55;
      const wallZ = 12.2;
      this.addBox(ctx, group, bw, 0.36, depth, m.alNoorWhiteCladding, xCenter, y - 1.04, wallZ + depth * 0.5, true);
      this.addBox(ctx, group, 0.24, 1.12, depth * 0.88, m.alNoorWhiteCladding, xCenter - bw * 0.5 + 0.12, y - 0.34, wallZ + depth * 0.44, true);
      this.addBox(ctx, group, 0.24, 1.12, depth * 0.88, m.alNoorWhiteCladding, xCenter + bw * 0.5 - 0.12, y - 0.34, wallZ + depth * 0.44, true);
      this.addPlane(ctx, group, bw - 0.48, 0.92, tealBalconyGlassMat, xCenter, y - 0.38, wallZ + depth + 0.02, 0);
      this.addBox(ctx, group, bw, 0.1, 0.14, m.alNoorWhiteCladding, xCenter, y + 0.14, wallZ + depth - 0.04, false);
      this.addBox(ctx, group, bw - 0.7, 1.95, 0.22, m.alNoorCobaltGlass, xCenter, y + 0.05, wallZ + 0.04, false);
    };

    for (let f = 0; f < floors; f++) {
      const fy = towerBaseY + 1.55 + f * floorH;

      // West (19A St) facade — 3 stacked columns of crisp white cantilevered teal-glass balconies
      addCantileverBalconyWest(fy, -10.8, 4.4);
      addCantileverBalconyWest(fy, -5.6, 4.4);
      addCantileverBalconyWest(fy, 2.2, 4.8);
      // South-West corner balcony column wrapping into the SW pier
      addCantileverBalconyWest(fy, 8.6, 4.2);

      // South Flank (Photo 5 right side!)
      // 1) Broad front-SW smooth limestone pier: 1 column of tiny dark vertical vents + 1 column of twin-pane slate windows
      this.addBox(ctx, group, 0.65, 1.05, 0.22, m.trioDarkGranite, fx + 6.4, fy + 0.05, 14.22, false);
      this.addBox(ctx, group, 2.35, 1.85, 0.22, m.alNoorCobaltGlass, fx + 12.2, fy + 0.1, 14.22, false);
      this.addBox(ctx, group, 0.12, 1.88, 0.26, m.alNoorWhiteCladding, fx + 12.2, fy + 0.1, 14.23, false);

      // 2) Recessed East-South flank: 2 columns of cantilevered teal-glass balconies + flanking dark-slate windows
      addCantileverBalconySouth(fy, -2.5, 4.2);
      this.addBox(ctx, group, 2.2, 1.75, 0.22, m.alNoorCobaltGlass, 3.2, fy + 0.1, 12.24, false);
      addCantileverBalconySouth(fy, 9.2, 4.2);
      this.addBox(ctx, group, 2.2, 1.75, 0.22, m.alNoorCobaltGlass, 15.8, fy + 0.1, 12.24, false);

      // North & East flank windows
      for (const nx of [-14.0, -6.5, 1.0, 8.5, 16.0]) {
        this.addBox(ctx, group, 2.0, 1.55, 0.22, m.alNoorCobaltGlass, nx, fy + 0.1, -14.04, false);
      }
      for (const ez of [-9.0, -3.0, 3.0, 9.0]) {
        this.addBox(ctx, group, 0.22, 1.55, 2.1, m.alNoorCobaltGlass, hw - 0.76, fy + 0.1, ez, false);
      }
    }

    // =========================================================================
    // 5. CRISP WHITE PARAPET & SLIM TUBULAR ROOFTOP RAILING FRAME (Photo 5 top!)
    // =========================================================================
    const roofY = towerBaseY + towerH;
    this.addBox(ctx, group, w - 1.2, 0.85, 26.6, m.alNoorWhiteCladding, 0, roofY + 0.42, -0.9, true);
    this.addBox(ctx, group, 16.9, 0.85, 2.8, m.alNoorWhiteCladding, fx + 9.0, roofY + 0.42, 13.0, true);
    // Lightweight white tubular rooftop architectural crown bar along SW/NW parapet
    this.addBox(ctx, group, 0.14, 0.14, 27.6, m.alNoorWhiteCladding, fx + 0.9, roofY + 1.18, 0, false);
    this.addBox(ctx, group, 16.4, 0.14, 0.14, m.alNoorWhiteCladding, fx + 9.0, roofY + 1.18, 14.1, false);
    for (const pz of [-13.4, -5.5, 2.4, 13.8]) {
      this.addBox(ctx, group, 0.12, 0.42, 0.12, m.alNoorWhiteCladding, fx + 0.9, roofY + 0.96, pz, false);
    }
    this.addBox(ctx, group, 11.5, 2.1, 10.5, m.damasIvoryStucco, 4.0, roofY + 1.05, -1.0, true);
  }
}
