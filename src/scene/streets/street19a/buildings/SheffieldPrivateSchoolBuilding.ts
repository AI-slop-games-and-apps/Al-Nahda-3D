import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import type { VehicleVariant } from '../../../kits/VehicleFactory';

/**
 * The Sheffield Private School (مدرسة شفيلد الخاصة) — 204th Rd / 42 St, Al Nahda 2, Dubai.
 * Exact 1:1 OpenStreetMap campus footprint (OSM Way 503608050: 100.4 m × 64.11 m).
 *
 * Photo-matched 360° neoclassical architecture from 8 Street View captures (Feb 2026):
 * - Symmetrical 3-story crisp bright-white neoclassical school (~92 m wide × 15.6 m tall) with
 *   stepped wing risalits, quoined corner pilasters, molded horizontal cornices, continuous 2nd-floor
 *   and rooftop classical turned-baluster parapets, and pitched terracotta-tile central roof with
 *   4 white triangular gabled dormers.
 * - Monumental 2-story central portico supported by classical round columns & end pilasters,
 *   crowned by the entablature fascia `"THE SHEFFIELD PRIVATE SCHOOL [crest] مدرسة شفيلد الخاصة"`,
 *   balustrade terrace, and 5 triangular-pedimented 3rd-floor windows above.
 * - Twin full-height semicircular-arched gridded glass stairwell towers flanking the portico with
 *   cream-beige molded archivolts and engaged classical half-columns.
 * - Authentic white-mullioned 6-pane neoclassical windows with alternating triangular (`△`) and
 *   curved segmental-arch (`◠`) 2nd-floor pediments, arched Palladian windows, and ground-floor
 *   shaded colonnade with blue arched classroom doors.
 * - Twin large vertical `"20 Years · ADMISSIONS OPEN"` portrait banners on West & East corner risalits,
 *   courtyard `"ADMISSIONS OPEN · APPLY TODAY"` banner, UAE flag on angled flagpole, draped vertical
 *   UAE banner, and vibrant rainbow-striped courtyard playground shade canopies on the East wing.
 * - Bright white masonry perimeter wall topped with frosted globe lamps, repeating Sheffield logo
 *   plaques, black wrought-iron sliding gate, SE security guardhouse with rooftop champagne-beige
 *   `"20 · The Sheffield Private School / مدرسة شفيلد الخاصة"` signboard, date palm garden, red-brick
 *   front sidewalk, RTA `P 241C` & accessible disabled parking bay with parked cars.
 */
export class SheffieldPrivateSchoolBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'sheffield_private_school',
    name: 'The Sheffield Private School (مدرسة شفيلد الخاصة)',
    godotSlug: 'sheffield_private_school',
    street: 'street19a',
    category: 'building',
    summary:
      '1:1 OSM neoclassical campus of The Sheffield Private School on 204th Rd (Way 503608050, 100.4 m × 64.11 m) with stepped white facade, central colonnaded portico, terracotta dormer roof, twin arched glass stairwell towers, alternating pedimented 6-pane windows, 20-Years banners, colorful striped playground canopies, globe-lamp wall, guardhouse, and roadside parking.',
    position: { x: 188.76, y: 0, z: 773.11 },
    rotationY: 0.0354,
    bounds: { x: 100.4, y: 18.5, z: 64.11 },
    focusCamera: { x: 188.76, y: 12.5, z: 842.0 },
    focusTarget: { x: 188.76, y: 7.5, z: 788.0 },
  };

  /**
   * Extrudes a clean 3D triangular classical pediment prism centered at `(x, yBase, z)`.
   */
  private addTriangularPediment(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    width: number,
    height: number,
    depth: number,
    mat: THREE.Material,
    x: number,
    yBase: number,
    z: number,
    rotY = 0,
  ): void {
    const hw = width * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(0, height);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }),
    );
    geo.translate(0, 0, -depth * 0.5);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, yBase, z);
    if (rotY !== 0) mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  /**
   * Extrudes a clean 3D curved segmental-arch pediment hood centered at `(x, yBase, z)`.
   */
  private addSegmentalPediment(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    width: number,
    rise: number,
    depth: number,
    mat: THREE.Material,
    x: number,
    yBase: number,
    z: number,
    rotY = 0,
  ): void {
    const hw = width * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.quadraticCurveTo(0, rise * 2.0, -hw, 0);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 14 }),
    );
    geo.translate(0, 0, -depth * 0.5);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, yBase, z);
    if (rotY !== 0) mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  /**
   * Builds a 3D semicircular arched molded archivolt frame (used on twin arched stairwell towers & Palladian windows).
   */
  private addArchivoltRing(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    innerR: number,
    outerR: number,
    depth: number,
    mat: THREE.Material,
    x: number,
    ySpring: number,
    z: number,
  ): void {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI, false);
    shape.lineTo(-innerR, 0);
    shape.absarc(0, 0, innerR, Math.PI, 0, true);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 }),
    );
    geo.translate(0, 0, -depth * 0.5);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, ySpring, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  /**
   * Builds a sculpted Dubai date palm with fibrous ringed trunk and arching multi-frond crown.
   */
  private addDatePalm(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    yBase: number,
    z: number,
    height = 6.8,
  ): void {
    const m = ctx.materials;
    const palm = new THREE.Group();
    palm.position.set(x, yBase, z);

    this.addCylinder(ctx, palm, 0.24, 0.36, height, m.treeTrunk, 0, height * 0.5, 0, 8, true);
    this.addSphere(ctx, palm, 0.42, m.treeTrunk, 0, height - 0.1, 0, 8, 6, false);

    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2;
      const fg = new THREE.Group();
      fg.position.set(0, height + 0.05, 0);
      fg.rotation.y = ang;
      const fMat = i % 2 === 0 ? m.treeFoliage : m.treeFoliageLight;
      const inner = this.addBox(ctx, fg, 0.48, 0.11, 1.55, fMat, 0, 0.22, 0.78, true);
      inner.rotation.x = -0.28;
      const outer = this.addBox(ctx, fg, 0.36, 0.09, 1.45, fMat, 0, -0.1, 2.02, true);
      outer.rotation.x = 0.48;
      palm.add(fg);
    }
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.38;
      const tuft = new THREE.Group();
      tuft.position.set(0, height + 0.14, 0);
      tuft.rotation.y = ang;
      const leaf = this.addBox(ctx, tuft, 0.32, 0.09, 1.2, m.treeFoliageLight, 0, 0.46, 0.44, false);
      leaf.rotation.x = -0.82;
      palm.add(tuft);
    }
    parent.add(palm);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const lotW = 100.4;
    const lotD = 64.11;
    const hLotW = lotW * 0.5; // 50.2
    const hLotD = lotD * 0.5; // 32.055

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES & SIGNAGE (MATCHED TO ALL 8 PHOTOS)
    // =========================================================================

    // Helper: draw the crisp 4-diamond Sheffield crest mark seen on all plaques & signs
    const drawSheffieldCrest = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number, color = '#334155') => {
      c.fillStyle = color;
      for (const [dx, dy] of [
        [-r * 0.55, -r * 0.55],
        [r * 0.55, -r * 0.55],
        [-r * 0.55, r * 0.55],
        [r * 0.55, r * 0.55],
      ]) {
        c.beginPath();
        c.arc(cx + dx, cy + dy, r * 0.18, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = color;
      c.lineWidth = Math.max(2, r * 0.14);
      c.beginPath();
      c.moveTo(cx - r * 0.65, cy);
      c.lineTo(cx, cy - r * 0.65);
      c.lineTo(cx + r * 0.65, cy);
      c.lineTo(cx, cy + r * 0.65);
      c.closePath();
      c.stroke();
    };

    // 1a. Crisp Neoclassical 6-Pane White-Mullioned School Window Texture (Photos 1–8!)
    const window6PaneMat = ctx.signage.getOrCreate('sheffield_6pane_window_v2', {
      width: 256,
      height: 256,
      metalness: 0.35,
      roughness: 0.18,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 0.38,
      draw: (c, cw, ch) => {
        // Outer cool-grey recessed plaster reveal
        c.fillStyle = '#cbd5e1';
        c.fillRect(0, 0, cw, ch);
        // Inner reflective sky-blue / teal school glass with subtle classroom depth
        const g = c.createLinearGradient(0, 14, 0, ch - 14);
        g.addColorStop(0, '#7aa4b8');
        g.addColorStop(0.45, '#5b8296');
        g.addColorStop(1, '#3d5d70');
        c.fillStyle = g;
        c.fillRect(14, 14, cw - 28, ch - 28);
        // Subtle classroom blinds / diagonal sky sheen
        c.fillStyle = 'rgba(255,255,255,0.16)';
        c.beginPath();
        c.moveTo(14, 14);
        c.lineTo(cw * 0.72, 14);
        c.lineTo(14, ch * 0.68);
        c.closePath();
        c.fill();
        // Crisp bright-white Georgian/colonial window frame + 3×2 muntin grid!
        c.fillStyle = '#f8fafc';
        c.fillRect(12, 12, cw - 24, 12);
        c.fillRect(12, ch - 24, cw - 24, 12);
        c.fillRect(12, 12, 12, ch - 24);
        c.fillRect(cw - 24, 12, 12, ch - 24);
        // Vertical muntins (3 columns)
        for (const frac of [1 / 3, 2 / 3]) {
          c.fillRect(Math.round(14 + (cw - 28) * frac) - 4, 14, 8, ch - 28);
        }
        // Horizontal transom bar (2 rows)
        c.fillRect(14, Math.round(ch * 0.5) - 5, cw - 28, 10);
      },
    });

    // 1b. Semicircular Arched Palladian Window Texture (Photos 7 & 8!)
    const archedPalladianMat = ctx.signage.getOrCreate('sheffield_palladian_arch_v2', {
      width: 256,
      height: 256,
      transparent: true,
      alphaTest: 0.4,
      metalness: 0.38,
      roughness: 0.16,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 0.36,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        const cx = cw * 0.5;
        const r = cw * 0.46;
        const springY = ch * 0.52;
        c.save();
        c.beginPath();
        c.moveTo(cx - r, ch - 6);
        c.lineTo(cx - r, springY);
        c.arc(cx, springY, r, Math.PI, 0, false);
        c.lineTo(cx + r, ch - 6);
        c.closePath();
        c.clip();

        const g = c.createLinearGradient(0, 8, 0, ch);
        g.addColorStop(0, '#84afc2');
        g.addColorStop(0.5, '#5d869b');
        g.addColorStop(1, '#3b5c70');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);

        // White radiating fanlight spokes & lower rectangular muntins
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 8;
        for (const ang of [Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75]) {
          c.beginPath();
          c.moveTo(cx, springY);
          c.lineTo(cx + Math.cos(ang) * r, springY - Math.sin(ang) * r);
          c.stroke();
        }
        c.beginPath();
        c.arc(cx, springY, r * 0.48, Math.PI, 0, false);
        c.stroke();
        c.fillStyle = '#f8fafc';
        c.fillRect(0, springY - 5, cw, 10);
        c.fillRect(cx - r * 0.34 - 4, springY, 8, ch - springY);
        c.fillRect(cx + r * 0.34 - 4, springY, 8, ch - springY);
        c.restore();

        // Crisp white arched outer frame
        c.strokeStyle = '#f1f5f9';
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(cx - r, ch - 6);
        c.lineTo(cx - r, springY);
        c.arc(cx, springY, r, Math.PI, 0, false);
        c.lineTo(cx + r, ch - 6);
        c.closePath();
        c.stroke();
      },
    });

    // 1c. Monumental Full-Height Arched Stairwell Curtain-Wall Glass (Photos 2, 3, 7, 8!)
    const stairwellGlassMat = ctx.signage.getOrCreate('sheffield_arched_stairwell_v2', {
      width: 256,
      height: 1024,
      transparent: true,
      alphaTest: 0.4,
      metalness: 0.45,
      roughness: 0.14,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.03,
      nightEmissiveIntensity: 0.46,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        const cx = cw * 0.5;
        const r = cw * 0.47;
        const springY = r + 10;

        c.save();
        c.beginPath();
        c.moveTo(cx - r, ch - 6);
        c.lineTo(cx - r, springY);
        c.arc(cx, springY, r, Math.PI, 0, false);
        c.lineTo(cx + r, ch - 6);
        c.closePath();
        c.clip();

        // Reflective sea-blue / pale-sky stairwell glazing
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#99c1d4');
        g.addColorStop(0.42, '#739eb3');
        g.addColorStop(1, '#4c758a');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);

        // Subtle interior staircase landing shadow diagonals
        c.fillStyle = 'rgba(20, 42, 56, 0.22)';
        c.fillRect(0, ch * 0.34, cw, 28);
        c.fillRect(0, ch * 0.67, cw, 28);

        // Crisp dense grid of pale white/silver mullions (4 columns × 14 rows matching Photos 2, 3, 7!)
        c.fillStyle = '#e8eef2';
        for (let col = 1; col < 4; col++) {
          c.fillRect((col * cw) / 4 - 3, 0, 6, ch);
        }
        for (let row = 1; row < 15; row++) {
          const ry = springY + ((row - 1) * (ch - springY)) / 14;
          c.fillRect(0, ry - 3, cw, 6);
        }
        // Subtle arch muntin ring
        c.strokeStyle = '#e8eef2';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(cx, springY, r * 0.55, Math.PI, 0, false);
        c.stroke();
        c.restore();

        // Outer border frame
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 8;
        c.beginPath();
        c.moveTo(cx - r, ch - 6);
        c.lineTo(cx - r, springY);
        c.arc(cx, springY, r, Math.PI, 0, false);
        c.lineTo(cx + r, ch - 6);
        c.closePath();
        c.stroke();
      },
    });

    // 1d. Cutout Classical Turned-Baluster Parapet Rail Texture (Photos 1–8 — open white spindles!)
    const balustradeMat = ctx.signage.getOrCreate('sheffield_balustrade_v2', {
      width: 512,
      height: 128,
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      repeatX: 6,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        // Top classical rail & bottom plinth rail
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, 22);
        c.fillStyle = '#cbd5e1';
        c.fillRect(0, 22, cw, 5);
        c.fillStyle = '#f8fafc';
        c.fillRect(0, ch - 22, cw, 22);

        // Repeating turned classical vase-shaped white balusters with open sky gaps between!
        const count = 16;
        const step = cw / count;
        for (let i = 0; i < count; i++) {
          const bx = i * step + step * 0.5;
          c.fillStyle = '#f1f5f9';
          c.beginPath();
          c.moveTo(bx - 5, 24);
          c.lineTo(bx + 5, 24);
          c.quadraticCurveTo(bx + 3, ch * 0.42, bx + 8, ch * 0.66);
          c.quadraticCurveTo(bx + 5, ch * 0.84, bx + 6, ch - 22);
          c.lineTo(bx - 6, ch - 22);
          c.quadraticCurveTo(bx - 5, ch * 0.84, bx - 8, ch * 0.66);
          c.quadraticCurveTo(bx - 3, ch * 0.42, bx - 5, 24);
          c.closePath();
          c.fill();
          // Subtle right-edge sculptural highlight/shadow
          c.fillStyle = '#cbd5e1';
          c.fillRect(bx + 3, 28, 2, ch - 52);
        }
      },
    });

    // 1e. Central Portico Entablature Fascia ("THE SHEFFIELD PRIVATE SCHOOL [crest] مدرسة شفيلد الخاصة", Photo 1 & 2!)
    const porticoSignMat = ctx.signage.getOrCreate('sheffield_portico_entablature_v2', {
      width: 1024,
      height: 112,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5f5f0';
        c.fillRect(0, 0, cw, ch);
        // Subtle classical top & bottom cornice shadow molding lines
        c.fillStyle = '#d6d3cb';
        c.fillRect(0, 0, cw, 8);
        c.fillRect(0, ch - 8, cw, 8);
        c.fillStyle = '#ffffff';
        c.fillRect(0, 8, cw, 4);

        // Dark charcoal-bronze architectural lettering (exact Photo 1 layout!)
        c.fillStyle = '#334155';
        c.textBaseline = 'middle';
        c.textAlign = 'right';
        c.font = '800 32px "Segoe UI", Arial, sans-serif';
        c.fillText('THE SHEFFIELD PRIVATE SCHOOL', cw * 0.458, ch * 0.54);

        // Central Sheffield crest mark
        drawSheffieldCrest(c, cw * 0.495, ch * 0.54, 22, '#334155');

        c.textAlign = 'left';
        c.font = '800 38px Tahoma, Arial, sans-serif';
        c.fillText('مدرسة شفيلد الخاصة', cw * 0.535, ch * 0.54);
      },
    });

    // 1f. Large Vertical "20 Years · ADMISSIONS OPEN" Corner Student Portrait Banner (Photos 5 & 6!)
    const cornerBannerMat = ctx.signage.getOrCreate('sheffield_20yr_admissions_banner_v2', {
      width: 512,
      height: 768,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.6,
      draw: (c, cw, ch) => {
        // Warm bright editorial off-white background
        c.fillStyle = '#faf9f5';
        c.fillRect(0, 0, cw, ch);

        // Top-left "20 | The Sheffield Private School" header badge (Photo 5 & 6)
        c.fillStyle = '#1e293b';
        c.font = '900 42px Georgia, serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('20', 26, 48);
        drawSheffieldCrest(c, 96, 46, 14, '#334155');
        c.font = '700 18px Georgia, serif';
        c.fillText('The Sheffield', 120, 38);
        c.fillText('Private School', 120, 58);

        // Warm sunlit classroom photo panel with 3 stylized uniformed British-curriculum students
        const bg = c.createLinearGradient(0, 86, 0, 495);
        bg.addColorStop(0, '#e5e0d5');
        bg.addColorStop(0.6, '#d6cfc2');
        bg.addColorStop(1, '#c4b8a5');
        c.fillStyle = bg;
        c.fillRect(20, 86, cw - 40, 410);

        // Student figures (navy polo, red sweater, dark waistcoat + white shirts & ties — matching Photos 5 & 6!)
        const students = [
          { x: 112, y: 242, shirt: '#1e3a8a', tie: '#f8fafc', skin: '#d6a27c', hair: '#1e1b18' },
          { x: 256, y: 226, shirt: '#991b1b', tie: '#f8fafc', skin: '#e0b18a', hair: '#271c15' },
          { x: 396, y: 214, shirt: '#1f2937', tie: '#fbbf24', skin: '#e8c1a0', hair: '#4a3525' },
        ];
        for (const st of students) {
          // Torso
          c.fillStyle = st.shirt;
          c.fillRect(st.x - 56, st.y + 52, 112, 496 - (st.y + 52));
          // Crisp white collar & tie
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.moveTo(st.x - 22, st.y + 52);
          c.lineTo(st.x + 22, st.y + 52);
          c.lineTo(st.x, st.y + 108);
          c.closePath();
          c.fill();
          c.fillStyle = st.tie;
          c.fillRect(st.x - 5, st.y + 72, 10, 58);
          // Head & hair
          c.fillStyle = st.skin;
          c.beginPath();
          c.arc(st.x, st.y, 44, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = st.hair;
          c.beginPath();
          c.arc(st.x, st.y - 12, 44, Math.PI, Math.PI * 2);
          c.fill();
        }
        // Subtle sunlit warm desk foreground
        c.fillStyle = '#e7d7bf';
        c.fillRect(20, 448, cw - 40, 48);

        // Bottom crisp editorial "ADMISSIONS OPEN" footer (exact Photo 6 typography!)
        c.fillStyle = '#3f3b36';
        c.textAlign = 'center';
        c.font = '800 44px Georgia, serif';
        c.fillText('ADMISSIONS OPEN', cw * 0.5, 558);

        // Dark charcoal pill bar "We are accepting students from FS1 To Year 13"
        c.fillStyle = '#334155';
        c.fillRect(46, 598, cw - 92, 40);
        c.fillStyle = '#ffffff';
        c.font = '700 18px sans-serif';
        c.fillText('We are accepting students from FS1 To Year 13', cw * 0.5, 618);

        // Contact phone & admissions email
        c.fillStyle = '#334155';
        c.font = '700 22px sans-serif';
        c.fillText('☎ +971 4 267 8444', cw * 0.5, 676);
        c.font = '600 20px sans-serif';
        c.fillText('✉ admissions@sheffield-school.com', cw * 0.5, 714);
      },
    });

    // 1g. Courtyard Horizontal "20 · ADMISSIONS OPEN · APPLY TODAY" Banner (Photo 2!)
    const courtyardBannerMat = ctx.signage.getOrCreate('sheffield_courtyard_admissions_v2', {
      width: 512,
      height: 224,
      emissiveColor: 0xfef9c3,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.55,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f4f0e4';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 6;
        c.strokeRect(4, 4, cw - 8, ch - 8);

        c.fillStyle = '#292524';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.font = '900 34px Georgia, serif';
        c.fillText('20', 22, 42);
        drawSheffieldCrest(c, 82, 42, 12, '#44403c');
        c.font = '700 24px Georgia, serif';
        c.fillText('The Sheffield Private School', 106, 42);

        c.font = '900 48px "Segoe UI", Arial, sans-serif';
        c.fillText('ADMISSIONS OPEN', 22, 114);

        c.fillStyle = '#1e293b';
        c.fillRect(22, 156, 210, 44);
        c.fillStyle = '#ffffff';
        c.font = '800 24px sans-serif';
        c.textAlign = 'center';
        c.fillText('APPLY TODAY', 127, 178);

        c.fillStyle = '#44403c';
        c.textAlign = 'left';
        c.font = '700 18px sans-serif';
        c.fillText('+971 4 267 8444', 250, 168);
        c.fillText('admissions@sheffield-school.com', 250, 192);
      },
    });

    // 1h. SE Guardhouse Rooftop Warm Champagne-Beige Signboard (Photo 6 right!)
    const guardhouseSignMat = ctx.signage.getOrCreate('sheffield_guardhouse_sign_v2', {
      width: 512,
      height: 160,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d4c9af';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#9e9278';
        c.lineWidth = 6;
        c.strokeRect(3, 3, cw - 6, ch - 6);

        c.fillStyle = '#292524';
        c.textBaseline = 'middle';
        c.textAlign = 'left';
        c.font = '900 66px Georgia, serif';
        c.fillText('20', 20, ch * 0.44);
        drawSheffieldCrest(c, 122, ch * 0.42, 18, '#292524');

        c.font = '800 28px Georgia, serif';
        c.fillText('The Sheffield', 156, ch * 0.30);
        c.fillText('Private School', 156, ch * 0.56);
        c.font = '800 32px Tahoma, Arial, sans-serif';
        c.fillText('مدرسة شفيلد الخاصة', 42, ch * 0.84);
      },
    });

    // 1i. Repeating White Perimeter Wall Sheffield Logo Plaque (Photos 1, 2, 3, 5, 6, 7, 8!)
    const wallPlaqueMat = ctx.signage.getOrCreate('sheffield_wall_plaque_v2', {
      width: 256,
      height: 96,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e7e5df';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 4;
        c.strokeRect(2, 2, cw - 4, ch - 4);
        drawSheffieldCrest(c, 42, ch * 0.5, 22, '#334155');
        c.fillStyle = '#334155';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.font = '700 24px Georgia, serif';
        c.fillText('The Sheffield', 80, ch * 0.36);
        c.fillText('Private School', 80, ch * 0.68);
      },
    });

    // 1j. Accessible Disabled Parking Bay Road Marking (Yellow cross-hatch + White Wheelchair, Photo 2!)
    const disabledBayMat = ctx.signage.getOrCreate('sheffield_disabled_bay_v2', {
      width: 256,
      height: 256,
      transparent: true,
      alphaTest: 0.15,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        // Yellow hatched border strips on left & right
        c.strokeStyle = '#eab308';
        c.lineWidth = 8;
        c.strokeRect(8, 8, cw - 16, ch - 16);
        for (let y = 16; y < ch; y += 34) {
          c.beginPath();
          c.moveTo(8, y);
          c.lineTo(44, y + 26);
          c.moveTo(cw - 44, y);
          c.lineTo(cw - 8, y + 26);
          c.stroke();
        }
        // Crisp white wheelchair emblem in center
        c.strokeStyle = '#f8fafc';
        c.fillStyle = '#f8fafc';
        c.lineWidth = 14;
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.3, 14, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.moveTo(cw * 0.5, ch * 0.38);
        c.lineTo(cw * 0.5, ch * 0.58);
        c.lineTo(cw * 0.66, ch * 0.58);
        c.lineTo(cw * 0.72, ch * 0.76);
        c.stroke();
        c.beginPath();
        c.arc(cw * 0.47, ch * 0.65, 34, 0.25 * Math.PI, 1.55 * Math.PI);
        c.stroke();
      },
    });

    // 1k. Blue & White Accessible Disabled Parking Sign Post Face (Photo 2!)
    const disabledSignMat = ctx.signage.getOrCreate('sheffield_disabled_sign_v2', {
      width: 128,
      height: 192,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1d4ed8';
        c.fillRect(10, 10, cw - 20, ch - 20);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 68px sans-serif';
        c.fillText('P', cw * 0.5, ch * 0.34);
        c.font = '900 58px sans-serif';
        c.fillText('♿', cw * 0.5, ch * 0.72);
      },
    });

    // =========================================================================
    // 2. CAMPUS COURTYARD PLINTH, FRONT RED-BRICK SIDEWALK & ROADSIDE PARKING (ALL 8 PHOTOS!)
    // =========================================================================
    // Main paved school campus interior plinth
    this.addBox(ctx, group, lotW, 0.22, lotD, m.parkGreyPaver, 0, 0.11, 0, false);

    // Front Red-Brick Pedestrian Sidewalk outside the South perimeter wall (lz = +32.0..+34.8)
    const walkY = 0.18;
    this.addBox(ctx, group, lotW + 2.0, walkY, 2.8, m.brickSidewalk, 0, walkY * 0.5, hLotD + 1.4, false);
    this.addBox(ctx, group, lotW + 2.0, 0.22, 0.24, m.curbstone, 0, 0.11, hLotD + 2.85, false);

    // Perpendicular Asphalt Roadside Parking Strip along 204th Rd frontage (lz = +35.0..+40.8)
    const parkTop = 0.08;
    this.addBox(ctx, group, lotW + 2.0, parkTop, 6.0, m.asphalt, 0, parkTop * 0.5, hLotD + 5.9, false);
    // White painted perpendicular parking bay dividers (skipping East wrought-iron gate entry)
    for (let px = -46.0; px <= 35.0; px += 3.0) {
      this.addBox(ctx, group, 0.12, 0.02, 5.4, m.roadMarkingWhite, px, parkTop + 0.015, hLotD + 5.8, false);
    }
    // Accessible Disabled Parking Bay with yellow cross-hatch + white wheelchair marking (Photo 2!)
    this.addPlane(
      ctx,
      group,
      3.8,
      5.2,
      disabledBayMat,
      -10.0,
      parkTop + 0.02,
      hLotD + 5.7,
      0,
      -Math.PI / 2,
    );
    // Yellow tactile curb ramp strip right beside disabled bay (Photo 2)
    this.addBox(ctx, group, 1.4, 0.03, 0.5, m.roadMarkingYellow, -12.4, walkY + 0.015, hLotD + 2.45, false);
    // Blue Accessible P ♿ Signpost right in front of the white wall (Photo 2!)
    this.addCylinder(ctx, group, 0.04, 0.04, 2.35, m.chromeTrim, -9.2, walkY + 1.18, hLotD + 1.9, 8, false);
    this.addPlane(ctx, group, 0.48, 0.72, disabledSignMat, -9.2, walkY + 2.25, hLotD + 1.96, 0);

    // Blue RTA Paid Parking "P 241C" Signs (Photos 1 & 7!)
    for (const rtaX of [-29.0, 9.0]) {
      const rta = ctx.furniture.createRtaParkingPost();
      rta.position.set(rtaX, walkY, hLotD + 2.2);
      rta.rotation.y = 0;
      group.add(rta);
    }

    // Tall Black Single-Arm Streetlamp Poles along front sidewalk (Photos 2 & 8!)
    for (const lampX of [-16.5, 22.0]) {
      this.addCylinder(ctx, group, 0.08, 0.13, 8.8, m.darkSteel, lampX, walkY + 4.4, hLotD + 2.35, 10, true);
      const arm = this.addBox(ctx, group, 0.1, 0.1, 1.85, m.darkSteel, lampX, walkY + 8.65, hLotD + 3.15, false);
      arm.rotation.x = -0.22;
      this.addBox(ctx, group, 0.42, 0.14, 0.72, m.darkSteel, lampX, walkY + 8.85, hLotD + 3.9, false);
      this.addBox(ctx, group, 0.34, 0.05, 0.56, m.lampEmissive, lampX, walkY + 8.76, hLotD + 3.9, false);
    }

    // =========================================================================
    // 3. MAIN 3-STORY BRIGHT-WHITE NEOCLASSICAL SCHOOL BUILDING (92 m × 48 m)
    //    Stepped risalits, quoined pilasters, continuous cornices & baluster parapets!
    // =========================================================================
    const bW = 92.0;
    const bD = 48.0;
    const bH = 13.8; // 3 full neoclassical stories (G: 0.2..4.6, 1F: 4.6..9.2, 2F: 9.2..13.8)
    const bZ = -3.8;
    const frontZ = bZ + bD * 0.5; // +20.2

    // Main bright white plaster neoclassical building volume
    this.addBox(ctx, group, bW, bH, bD, m.alNoorWhiteCladding, 0, 0.22 + bH * 0.5, bZ);
    // Molded horizontal string-course cornice ledges between floors & crowning cornice (Photos 1–8!)
    this.addBox(ctx, group, bW + 0.55, 0.34, bD + 0.55, m.alNoorWhiteCladding, 0, 4.78, bZ, false);
    this.addBox(ctx, group, bW + 0.95, 0.56, bD + 0.95, m.alNoorWhiteCladding, 0, 0.22 + bH + 0.26, bZ, true);
    this.addBox(ctx, group, bW + 1.25, 0.22, bD + 1.25, m.whiteCompositeGrid, 0, 0.22 + bH + 0.56, bZ, false);

    // Rooftop Classical Turned-Baluster Parapet wrapping all 4 edges (Photos 1–8!)
    const paraY = 0.22 + bH + 1.12;
    this.addPlane(ctx, group, bW, 1.05, balustradeMat, 0, paraY, frontZ + 0.32, 0);
    this.addPlane(ctx, group, bW, 1.05, balustradeMat, 0, paraY, bZ - bD * 0.5 - 0.32, Math.PI);
    this.addPlane(ctx, group, bD, 1.05, balustradeMat, -(bW * 0.5 + 0.32), paraY, bZ, -Math.PI / 2);
    this.addPlane(ctx, group, bD, 1.05, balustradeMat, bW * 0.5 + 0.32, paraY, bZ, Math.PI / 2);
    // Rhythmic square classical parapet finial piers crowning every pilaster line!
    for (const pierX of [-45.8, -37.2, -28.4, -20.2, -15.4, -11.5, 11.5, 15.4, 20.2, 28.4, 37.2, 45.8]) {
      this.addBox(ctx, group, 0.82, 1.38, 0.82, m.alNoorWhiteCladding, pierX, paraY + 0.08, frontZ + 0.34, false);
      this.addBox(ctx, group, 0.98, 0.16, 0.98, m.whiteCompositeGrid, pierX, paraY + 0.82, frontZ + 0.34, false);
    }

    // Stepped Wing Risalit Projections (giving the authentic 3D facade depth seen in Photos 5, 6, 7, 8!)
    for (const side of [-1, 1] as const) {
      // Far-West / Far-East Corner Banner Risalit (x ∈ [37.2, 46.0], projects +1.65 m forward)
      const endCx = side * 41.6;
      this.addBox(ctx, group, 8.8, bH + 0.5, 1.65, m.alNoorWhiteCladding, endCx, 0.22 + (bH + 0.5) * 0.5, frontZ + 0.82);
      this.addBox(ctx, group, 9.4, 0.52, 2.05, m.alNoorWhiteCladding, endCx, 0.22 + bH + 0.35, frontZ + 0.95, false);
      this.addPlane(ctx, group, 8.8, 1.08, balustradeMat, endCx, paraY + 0.12, frontZ + 1.68, 0);
      // Framed vertical "20 Years · ADMISSIONS OPEN" student banner on South face (Photos 5 & 6!)
      this.addBox(ctx, group, 7.6, 10.6, 0.18, m.whiteCompositeGrid, endCx, 7.8, frontZ + 1.66, false);
      this.addPlane(ctx, group, 7.2, 10.2, cornerBannerMat, endCx, 7.8, frontZ + 1.78, 0);

      // Mid-Wing Stepped Section (x ∈ [20.2, 28.4], projects +0.75 m forward — Photos 7 & 8!)
      const midCx = side * 24.3;
      this.addBox(ctx, group, 8.2, bH, 0.75, m.alNoorWhiteCladding, midCx, 0.22 + bH * 0.5, frontZ + 0.38);
      this.addBox(ctx, group, 8.6, 0.45, 1.0, m.alNoorWhiteCladding, midCx, 0.22 + bH + 0.24, frontZ + 0.44, false);
      this.addPlane(ctx, group, 8.2, 1.05, balustradeMat, midCx, paraY, frontZ + 0.78, 0);

      // 2nd-Floor Continuous Classical Baluster Balcony & Ground-Floor Shaded Colonnade (x ∈ [20.2, 37.2], Photos 5, 7, 8!)
      const wingCx = side * 28.7;
      const wingW = 16.8;
      // Projecting 2nd-floor balcony slab
      this.addBox(ctx, group, wingW, 0.38, 1.65, m.alNoorWhiteCladding, wingCx, 4.72, frontZ + 1.0, true);
      // Open classical turned-baluster railing along the 2nd-floor balcony (Photos 5, 7, 8!)
      this.addPlane(ctx, group, wingW, 0.95, balustradeMat, wingCx, 5.38, frontZ + 1.78, 0);
      // Slender white colonnade columns supporting the 2nd-floor balcony
      for (const colOffset of [-7.8, -3.9, 0, 3.9, 7.8]) {
        const cx = wingCx + colOffset;
        this.addCylinder(ctx, group, 0.2, 0.23, 4.35, m.alNoorWhiteCladding, cx, 2.38, frontZ + 1.55, 10);
      }
      // Recessed shaded ground-floor corridor & arched blue school classroom doors (Photo 5 & 7!)
      this.addBox(ctx, group, 2.4, 3.3, 0.22, m.alNoorCobaltGlass, side * 31.2, 1.9, frontZ + 0.08, false);
      this.addPlane(ctx, group, 2.3, 2.3, archedPalladianMat, side * 31.2, 2.7, frontZ + 0.22, 0);
    }

    // West side corner banner visible from ENOC side + East draped vertical UAE flag banner (Photo 4!)
    this.addPlane(ctx, group, 7.2, 9.6, cornerBannerMat, -(bW * 0.5 + 0.1), 7.8, frontZ - 4.4, -Math.PI / 2);
    this.addPlane(ctx, group, 3.8, 9.2, m.uaeFlag, 37.2, 8.6, frontZ + 1.74, 0);

    // =========================================================================
    // 4. TWIN FULL-HEIGHT SEMICIRCULAR ARCHED GLASS STAIRWELL TOWERS (Photos 2, 3, 7, 8!)
    // =========================================================================
    for (const ax of [-17.8, 17.8]) {
      // Projecting monumental white stairwell pavilion bay (4.8 m wide × 1.35 m deep)
      this.addBox(ctx, group, 4.8, bH + 0.9, 1.35, m.alNoorWhiteCladding, ax, 0.22 + (bH + 0.9) * 0.5, frontZ + 0.68);
      this.addBox(ctx, group, 5.4, 0.55, 1.75, m.alNoorWhiteCladding, ax, 0.22 + bH + 0.85, frontZ + 0.78, false);
      this.addPlane(ctx, group, 4.8, 1.1, balustradeMat, ax, paraY + 0.58, frontZ + 1.38, 0);

      // Full-height semicircular-arched gridded blue-grey stairwell glass (11.6 m tall!)
      const winW = 3.1;
      const winH = 11.4;
      this.addPlane(ctx, group, winW, winH, stairwellGlassMat, ax, 1.1 + winH * 0.5, frontZ + 1.4, 0);

      // Molded warm cream-beige semicircular archivolt crown & flanking classical half-columns (Photos 2, 3, 7!)
      const springY = 1.1 + winH - winW * 0.5;
      this.addArchivoltRing(ctx, group, 1.48, 1.88, 0.34, m.damasIvoryStucco, ax, springY, frontZ + 1.42);
      for (const sx of [-1.68, 1.68]) {
        this.addCylinder(ctx, group, 0.22, 0.25, springY - 0.5, m.alNoorWhiteCladding, ax + sx, (springY + 0.5) * 0.5, frontZ + 1.42, 10);
        // Cream classical Ionic capital at arch springline
        this.addBox(ctx, group, 0.68, 0.34, 0.52, m.damasIvoryStucco, ax + sx, springY, frontZ + 1.44, false);
      }
    }

    // =========================================================================
    // 5. CENTRAL MONUMENTAL COLONNADED PORTICO, 5 PEDIMENTED WINDOWS & TERRACOTTA DORMER ROOF
    //    (Photos 1, 2, & 3!)
    // =========================================================================
    const portW = 22.8;
    const portH = 8.4;
    const portDepth = 4.2;

    // Monumental projecting 2-story portico entablature slab + bilingual fascia sign
    this.addBox(ctx, group, portW, 1.42, portDepth, m.alNoorWhiteCladding, 0, portH + 0.71, frontZ + portDepth * 0.5);
    this.addBox(ctx, group, portW + 0.55, 0.28, portDepth + 0.45, m.whiteCompositeGrid, 0, portH + 1.52, frontZ + portDepth * 0.5 + 0.08, false);
    this.addPlane(ctx, group, portW - 0.4, 1.18, porticoSignMat, 0, portH + 0.72, frontZ + portDepth + 0.06, 0);
    // Classical balustrade terrace rail crowning the portico roof (Photo 1!)
    this.addPlane(ctx, group, portW, 0.92, balustradeMat, 0, portH + 2.1, frontZ + portDepth + 0.04, 0);
    for (const px of [-11.2, 11.2]) {
      this.addBox(ctx, group, 0.76, 1.15, 0.76, m.alNoorWhiteCladding, px, portH + 2.18, frontZ + portDepth - 0.1, false);
    }

    // 4 Tall Classical Round White Portico Columns + 2 Engaged End Pilasters (Photo 1 & 2!)
    for (const cx of [-10.4, -5.2, -1.8, 1.8, 5.2, 10.4]) {
      const colZ = frontZ + portDepth - 0.65;
      // Molded square base plinth
      this.addBox(ctx, group, 1.1, 0.48, 1.1, m.whiteCompositeGrid, cx, 0.46, colZ, false);
      // Tapered classical column shaft
      this.addCylinder(ctx, group, 0.34, 0.42, portH - 0.7, m.alNoorWhiteCladding, cx, 0.7 + (portH - 0.7) * 0.5, colZ, 14, true);
      // Molded capital collar + abacus slab
      this.addCylinder(ctx, group, 0.48, 0.34, 0.34, m.damasIvoryStucco, cx, portH - 0.15, colZ, 12, false);
      this.addBox(ctx, group, 1.08, 0.22, 1.08, m.whiteCompositeGrid, cx, portH + 0.04, colZ, false);
    }

    // Recessed main glazed school foyer doors + 2nd-floor inner portico windows (Photo 1!)
    this.addBox(ctx, group, 10.0, 3.8, 0.32, m.alNoorDarkSlateParapet, 0, 2.15, frontZ + 0.06, false);
    this.addPlane(ctx, group, 9.2, 3.4, window6PaneMat, 0, 2.15, frontZ + 0.24, 0);
    for (const iwx of [-7.6, -2.5, 2.5, 7.6]) {
      this.addPlane(ctx, group, 2.05, 2.05, window6PaneMat, iwx, 6.45, frontZ + 0.14, 0);
      this.addBox(ctx, group, 2.35, 0.18, 0.32, m.whiteCompositeGrid, iwx, 5.36, frontZ + 0.18, false);
    }

    // 5 Symmetrical 3rd-Floor Windows Above Portico — EACH with Bold Triangular Pediment (Photo 1!)
    for (const pwx of [-9.2, -4.6, 0, 4.6, 9.2]) {
      const wy = 11.45;
      this.addPlane(ctx, group, 2.1, 2.1, window6PaneMat, pwx, wy, frontZ + 0.14, 0);
      this.addBox(ctx, group, 2.48, 0.22, 0.36, m.whiteCompositeGrid, pwx, wy - 1.14, frontZ + 0.18, false);
      this.addBox(ctx, group, 2.6, 0.2, 0.4, m.whiteCompositeGrid, pwx, wy + 1.14, frontZ + 0.2, false);
      this.addTriangularPediment(ctx, group, 2.75, 0.92, 0.36, m.alNoorWhiteCladding, pwx, wy + 1.24, frontZ + 0.22);
    }

    // Flanking Inner Transition Bay Windows (between Portico & Twin Arched Towers, x = ±13.4, Photo 2!)
    for (const side of [-1, 1] as const) {
      const tx = side * 13.4;
      for (const wy of [2.5, 6.6, 11.2]) {
        this.addPlane(ctx, group, 2.0, 2.1, window6PaneMat, tx, wy, frontZ + 0.14, 0);
        this.addBox(ctx, group, 2.38, 0.2, 0.34, m.whiteCompositeGrid, tx, wy + 1.16, frontZ + 0.18, false);
        this.addBox(ctx, group, 2.32, 0.18, 0.3, m.whiteCompositeGrid, tx, wy - 1.14, frontZ + 0.16, false);
      }
    }

    // Angled UAE Flag on West Inner Transition Bay (Photo 2 left of portico!)
    const flagPole = this.addCylinder(ctx, group, 0.04, 0.05, 4.2, m.chromeTrim, -13.6, 6.4, frontZ + 1.2, 8, false);
    flagPole.rotation.x = 0.52;
    const flagCloth = this.addPlane(ctx, group, 2.2, 1.3, m.uaeFlag, -13.6, 7.2, frontZ + 2.35, Math.PI * 0.22);
    flagCloth.material = m.uaeFlag;

    // Pitched Terracotta-Tile Central Roof + 4 White Triangular Gabled Dormers peeking behind parapet (Photo 1 & 3!)
    const roofBaseY = 0.22 + bH + 0.5;
    // Sloped terracotta-tile roof shell behind central parapet
    const roofSlopeF = this.addBox(ctx, group, 26.5, 0.28, 7.6, m.terracottaRoofTile, 0, roofBaseY + 1.75, frontZ - 4.4, true);
    roofSlopeF.rotation.x = 0.42;
    const roofSlopeB = this.addBox(ctx, group, 26.5, 0.28, 7.6, m.terracottaRoofTile, 0, roofBaseY + 1.75, frontZ - 11.2, true);
    roofSlopeB.rotation.x = -0.42;
    // 4 White Triangular Gabled Dormer Peaks peeking crisply over the white baluster parapet (Photo 1!)
    for (const dx of [-7.6, -2.55, 2.55, 7.6]) {
      this.addBox(ctx, group, 2.4, 1.45, 2.6, m.alNoorWhiteCladding, dx, roofBaseY + 1.05, frontZ - 2.6, false);
      this.addTriangularPediment(ctx, group, 2.9, 1.55, 0.42, m.alNoorWhiteCladding, dx, roofBaseY + 1.75, frontZ - 1.35);
      // Small terracotta dormer ridge roof cap
      this.addBox(ctx, group, 2.6, 0.16, 2.4, m.terracottaRoofTile, dx, roofBaseY + 2.45, frontZ - 2.6, false);
    }

    // =========================================================================
    // 6. WEST & EAST WING 6-PANE WINDOWS WITH ALTERNATING TRIANGULAR & ARCHED PEDIMENTS
    //    (Photos 2, 3, 4, 5, 7, & 8!)
    // =========================================================================
    const addNeoclassicalWindow = (
      wx: number,
      wy: number,
      wz: number,
      rotY: number,
      pediment: 'none' | 'triangle' | 'segmental' | 'palladian',
    ) => {
      const nx = Math.sin(rotY);
      const nz = Math.cos(rotY);

      if (pediment === 'palladian') {
        // Full semicircular arched Palladian window (Photos 7 & 8!)
        this.addPlane(ctx, group, 2.25, 2.45, archedPalladianMat, wx + nx * 0.14, wy + 0.12, wz + nz * 0.14, rotY);
        this.addBox(ctx, group, 2.5, 0.2, 0.34, m.whiteCompositeGrid, wx + nx * 0.18, wy - 1.12, wz + nz * 0.18, false, rotY);
        return;
      }

      this.addPlane(ctx, group, 2.15, 2.1, window6PaneMat, wx + nx * 0.14, wy, wz + nz * 0.14, rotY);
      // Molded projecting sill & upper cornice hood
      this.addBox(ctx, group, 2.45, 0.2, 0.34, m.whiteCompositeGrid, wx + nx * 0.18, wy - 1.14, wz + nz * 0.18, false, rotY);
      this.addBox(ctx, group, 2.58, 0.22, 0.38, m.whiteCompositeGrid, wx + nx * 0.2, wy + 1.16, wz + nz * 0.2, false, rotY);

      if (pediment === 'triangle') {
        this.addTriangularPediment(ctx, group, 2.68, 0.85, 0.34, m.alNoorWhiteCladding, wx + nx * 0.22, wy + 1.26, wz + nz * 0.22, rotY);
      } else if (pediment === 'segmental') {
        this.addSegmentalPediment(ctx, group, 2.68, 0.72, 0.34, m.alNoorWhiteCladding, wx + nx * 0.22, wy + 1.26, wz + nz * 0.22, rotY);
      }
    };

    // Wing windows on South (+Z) facade (West & East wings mirrored!)
    const wingCols: Array<{ offset: number; zExtra: number; f2Pediment: 'triangle' | 'segmental' | 'palladian' }> = [
      { offset: 22.2, zExtra: 0.75, f2Pediment: 'triangle' },
      { offset: 26.2, zExtra: 0.75, f2Pediment: 'segmental' },
      { offset: 30.8, zExtra: 0.0, f2Pediment: 'palladian' },
      { offset: 34.8, zExtra: 0.0, f2Pediment: 'triangle' },
    ];
    for (const side of [-1, 1] as const) {
      for (const col of wingCols) {
        const wx = side * col.offset;
        const wz = frontZ + col.zExtra;
        // 3rd floor (clean molded cornice lintel)
        addNeoclassicalWindow(wx, 11.2, wz, 0, 'none');
        // 2nd floor (alternating triangular / segmental-arch / Palladian arch!)
        addNeoclassicalWindow(wx, 7.15, wz, 0, col.f2Pediment);
        // Ground floor (skip arched classroom doorway bay at offset 30.8)
        if (col.offset !== 30.8) {
          addNeoclassicalWindow(wx, 2.45, wz, 0, 'none');
        }
      }
    }

    // West (-X) & East (+X) Side Elevations (Photos 6 & ENOC side)
    for (const side of [-1, 1] as const) {
      const sideX = side * (bW * 0.5);
      const rotY = side === 1 ? Math.PI / 2 : -Math.PI / 2;
      for (let wz = bZ - 18.0; wz <= bZ + 16.0; wz += 4.8) {
        addNeoclassicalWindow(sideX, 11.2, wz, rotY, 'none');
        addNeoclassicalWindow(sideX, 7.15, wz, rotY, wz % 9.6 === 0 ? 'segmental' : 'triangle');
        addNeoclassicalWindow(sideX, 2.45, wz, rotY, 'none');
      }
    }
    // North (-Z) Rear Campus Elevation
    for (let nx = -38.0; nx <= 38.0; nx += 5.4) {
      for (const wy of [2.45, 7.15, 11.2]) {
        addNeoclassicalWindow(nx, wy, bZ - bD * 0.5, Math.PI, 'none');
      }
    }

    // =========================================================================
    // 7. VIBRANT RAINBOW-STRIPED PLAYGROUND SHADE CANOPIES & COURTYARD BANNER (Photos 2, 3, 4, 8!)
    // =========================================================================
    const canopyStripes: Array<[number, THREE.Material]> = [
      [21.6, m.alNoorCobaltGlass],
      [24.4, m.alGurgRoseTerracotta],
      [27.2, m.excavatorYellow],
      [30.0, m.rtaMeterGreen],
      [32.8, m.trioBlueGlass],
      [35.6, m.apricotPeachStucco],
      [38.4, m.alGurgRoseTerracotta],
    ];
    for (const [cx, mat] of canopyStripes) {
      const sail = this.addBox(ctx, group, 2.85, 0.14, 7.2, mat, cx, 3.65, frontZ + 5.6, true);
      sail.rotation.x = 0.08;
    }
    for (const postX of [20.4, 26.0, 31.6, 37.2, 39.8]) {
      this.addCylinder(ctx, group, 0.1, 0.12, 3.55, m.rtaMeterGreen, postX, 1.98, frontZ + 8.8, 8);
    }

    // Courtyard "20 · ADMISSIONS OPEN · APPLY TODAY" Banner mounted inside West front garden (Photo 2!)
    this.addPlane(ctx, group, 6.2, 2.75, courtyardBannerMat, -10.8, 3.65, hLotD - 2.6, 0);
    for (const bx of [-13.6, -8.0]) {
      this.addCylinder(ctx, group, 0.06, 0.06, 4.9, m.darkSteel, bx, 2.55, hLotD - 2.7, 6, false);
    }

    // =========================================================================
    // 8. BRIGHT WHITE COMPOUND WALL, GLOBE LAMPS, PLAQUES, WROUGHT-IRON GATE & SE GUARDHOUSE
    //    (Matches ALL 8 Photos!)
    // =========================================================================
    const wallH = 2.35;
    const wallY = 0.22 + wallH * 0.5;
    const southWallZ = hLotD - 0.28;

    // South perimeter white masonry wall (continuous frontage + SE wrought-iron gate opening at x ∈ [34.5, 42.2]!)
    this.addBox(ctx, group, 84.5, wallH, 0.36, m.alNoorWhiteCladding, -7.8, wallY, southWallZ);
    this.addBox(ctx, group, 84.7, 0.16, 0.48, m.whiteCompositeGrid, -7.8, 0.22 + wallH + 0.08, southWallZ, false);

    // Black Wrought-Iron Picket Sliding Gate at SE Entrance (Photo 6!)
    const gateCx = 38.4;
    const gateW = 7.4;
    this.addBox(ctx, group, gateW, 0.12, 0.12, m.darkSteel, gateCx, 2.25, southWallZ, false);
    this.addBox(ctx, group, gateW, 0.12, 0.12, m.darkSteel, gateCx, 0.45, southWallZ, false);
    this.addBox(ctx, group, gateW, 0.08, 0.1, m.darkSteel, gateCx, 1.35, southWallZ, false);
    for (let gx = gateCx - gateW * 0.48; gx <= gateCx + gateW * 0.48; gx += 0.26) {
      this.addBox(ctx, group, 0.04, 2.1, 0.05, m.darkSteel, gx, 1.35, southWallZ, false);
    }
    // White gate flank wall connecting gate to SE Guardhouse
    this.addBox(ctx, group, 2.4, wallH, 0.36, m.alNoorWhiteCladding, 43.4, wallY, southWallZ);

    // West, East & North perimeter walls
    this.addBox(ctx, group, 0.36, wallH, lotD - 0.6, m.alNoorWhiteCladding, -(hLotW - 0.3), wallY, 0);
    this.addBox(ctx, group, 0.36, wallH, lotD - 0.6, m.alNoorWhiteCladding, hLotW - 0.3, wallY, 0);
    this.addBox(ctx, group, lotW - 0.6, wallH, 0.36, m.alNoorWhiteCladding, 0, wallY, -(hLotD - 0.3));

    // Glowing Frosted-White Spherical Globe Lamps atop South wall piers (ALL 8 Photos!)
    for (const lx of [-46.0, -39.0, -32.0, -25.0, -18.0, -11.0, -4.0, 3.0, 10.0, 17.0, 24.0, 31.0, 34.4, 42.3]) {
      this.addBox(ctx, group, 0.56, wallH + 0.18, 0.56, m.alNoorWhiteCladding, lx, wallY + 0.09, southWallZ, false);
      this.addCylinder(ctx, group, 0.09, 0.12, 0.18, m.darkSteel, lx, 0.22 + wallH + 0.22, southWallZ, 8, false);
      this.addSphere(ctx, group, 0.28, m.lampEmissive, lx, 0.22 + wallH + 0.54, southWallZ, 10, 8, false);
    }

    // Repeating Small White/Grey "The Sheffield Private School" Logo Plaques along South Wall (Photos 1–8!)
    for (const px of [-42.5, -35.5, -22.5, -14.5, -7.0, 2.5, 13.5, 22.0, 29.5, 43.3]) {
      this.addPlane(ctx, group, 1.55, 0.62, wallPlaqueMat, px, 1.65, southWallZ + 0.21, 0);
    }

    // SE Corner White Masonry Security Guardhouse + Rooftop Champagne-Beige "20" Signboard (Photo 6 right!)
    const ghW = 6.2;
    const ghD = 5.6;
    const ghH = 3.85;
    const ghX = hLotW - ghW * 0.5 - 0.1; // +47.0
    const ghZ = hLotD - ghD * 0.5 - 0.1; // +29.15
    this.addBox(ctx, group, ghW, ghH, ghD, m.alNoorWhiteCladding, ghX, 0.22 + ghH * 0.5, ghZ);
    this.addBox(ctx, group, ghW + 0.24, 0.2, ghD + 0.24, m.whiteCompositeGrid, ghX, 0.22 + ghH + 0.1, ghZ, false);
    // Recessed square 9-pane guardhouse window facing 204th Rd (Photo 6!)
    this.addPlane(ctx, group, 1.65, 1.65, window6PaneMat, ghX, 2.15, ghZ + ghD * 0.5 + 0.06, 0);
    // Steel roof mounting struts + Warm Champagne-Beige "20 · The Sheffield Private School" Signboard
    for (const sx of [-2.0, 0, 2.0]) {
      this.addCylinder(ctx, group, 0.05, 0.05, 1.45, m.darkSteel, ghX + sx, 0.22 + ghH + 0.72, ghZ + 1.1, 6, false);
    }
    this.addPlane(ctx, group, 5.8, 1.8, guardhouseSignMat, ghX, 0.22 + ghH + 1.35, ghZ + ghD * 0.5 - 0.35, 0);
    this.addPlane(ctx, group, 5.2, 1.8, guardhouseSignMat, ghX + ghW * 0.5 + 0.08, 0.22 + ghH + 1.35, ghZ, Math.PI / 2);

    // =========================================================================
    // 9. MANICURED FRONT DATE PALM GARDEN & ROADSIDE PARKED CARS (ALL 8 PHOTOS!)
    // =========================================================================
    for (const [px, pz, ph] of [
      [-40.5, frontZ + 7.4, 6.2],
      [-31.2, frontZ + 7.2, 7.1],
      [-23.8, frontZ + 7.6, 6.5],
      [-5.6, frontZ + 7.6, 7.6],
      [2.6, frontZ + 7.8, 6.9],
      [14.2, frontZ + 7.4, 7.4],
      [24.5, frontZ + 7.8, 7.2],
      [32.5, frontZ + 7.6, 6.6],
    ] as const) {
      this.addDatePalm(ctx, group, px, 0.22, pz, ph);
    }
    // Lush green courtyard trees behind the East wall (Photo 4 & 8!)
    for (const [tx, tz] of [
      [29.0, frontZ + 8.6],
      [36.5, frontZ + 9.0],
    ] as const) {
      const tree = ctx.furniture.createParkTree(1.05);
      tree.position.set(tx, 0.22, tz);
      group.add(tree);
    }

    // Perpendicular Parked Parent & Staff Vehicles along 204th Rd Frontage (ALL 8 Photos!)
    const frontCars: Array<[number, VehicleVariant, number]> = [
      [-41.5, 'sedan_charcoal', Math.PI],
      [-35.5, 'suv_white', Math.PI],
      [-26.5, 'suv_white', Math.PI],
      [-23.5, 'suv_maroon', Math.PI],
      [-17.5, 'sedan_white', Math.PI],
      [-3.5, 'sedan_charcoal', Math.PI],
      [-0.5, 'sedan_silver', Math.PI],
      [2.5, 'suv_white', Math.PI],
      [11.5, 'sedan_charcoal', Math.PI],
      [14.5, 'sedan_white', Math.PI],
      [23.5, 'sedan_charcoal', Math.PI],
      [29.5, 'suv_white', Math.PI],
    ];
    frontCars.forEach(([cx, variant, rotY], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `sheffield_front_car_${idx + 1}`;
      car.position.set(cx, parkTop + 0.005, hLotD + 5.9);
      car.rotation.y = rotY;
      group.add(car);
    });
  }
}
