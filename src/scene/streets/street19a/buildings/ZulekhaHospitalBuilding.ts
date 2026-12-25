import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import type { VehicleVariant } from '../../../kits/VehicleFactory';

/**
 * Zulekha Hospital, Dubai — Al Nahda 2 (19A St × 38 St × 42 St / 204th Rd, facing Al Nahda Pond Park).
 *
 * Photo-matched 360° architecture anchored at exact 1:1 OpenStreetMap footprints
 * (North Classic Wing Way 377464332 + South Modern Curved-Corner Wing Way 1118027197):
 *
 * 1. Modern South Extension Wing (Way 1118027197, 75.0 m × 34.4 m × 25.4 m):
 *    - Smooth **curved satin-silver metallic aluminum ACP SW corner** facing Al Nahda Pond Park (19A St)
 *      with 4 continuous curved dark-teal ribbon windows, curved vertical-ribbed metallic crown parapet,
 *      and curved projecting ground-floor metallic entrance canopy drum.
 *    - Adjacent full-height gridded blue-green glass curtain wall on the West (Pond Park) side with
 *      champagne-silver mullions, stepped grey rooftop mechanical penthouse + terracotta-red HVAC exhaust
 *      block, dark horizontal-louvered ground plant boxes, and low concrete lattice perimeter fence.
 *    - Long South (42 St / 204th Rd) facade with dense full-height vertical champagne-silver sun-shading
 *      fins, lower-mid geometric metal brise-soleil lattice across floors 1–2, recessed double-height
 *      main entrance portico, and sky-cutout rooftop illuminated `"Zulekha Hospital [globe] مستشفى زليخة"`
 *      signage mounted on a steel gantry.
 *
 * 2. Central Full-Height Glazed Clinical Atrium Skybridge:
 *    - Gridded seafoam-teal glass curtain wall bridging North & South wings with crisp `"24x7 Pharmacy"`
 *      blue-green illuminated fascia, dark glazed lobby portal, and white automated parking boom barrier.
 *
 * 3. Classic Original G+4 North Wing (Way 377464332, 65.4 m × 30.2 m × 23.6 m):
 *    - Gridded pearl-white/light-grey ACP cladding, bold vertical pilasters, twin outer full-height
 *      vertical teal-blue glass slots on West (19A St), 4 stories of central horizontal ribbon windows,
 *      full-width bilingual parapet header signage (`Zulekha Hospital [globe] مستشفى زليخة`), crimson
 *      `EMERGENCY · طوارئ` entrance fascia, peaked white tensile-fabric ambulance canopy with Dubai
 *      ambulance, landscaped palm-tree driveway island, and solar-capped blue/green directional totem.
 *
 * 4. Perimeter Surface Parking Areas on All Four Sides (West, South, North, & East):
 *    - Dark asphalt parking lots wrapping all four sides of the hospital parcel (cleanly shaped on the
 *      NE flank to preserve clearance to adjacent `ZulekhaMosqueBuilding`), complete with white painted
 *      parking bay lines, concrete wheel stops, red-brick pedestrian walkways, white square 42 St
 *      planters, SE date-palm grove, north shaded tensile parking canopies (OSM Ways 1118027189..200),
 *      RTA `P` posts, lamp poles, and parked vehicles.
 */
export class ZulekhaHospitalBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'zulekha_hospital_dubai',
    name: 'Zulekha Hospital, Dubai',
    godotSlug: 'zulekha_hospital_dubai',
    street: 'street19a',
    category: 'building',
    summary:
      '1:1 OSM Zulekha Hospital Dubai complex (North Classic Wing Way 377464332 + Modern Curved-Corner South Wing Way 1118027197) with smooth curved satin-silver Pond-Park facade, vertical sun-fin 42 St elevation, terracotta rooftop exhaust block, 24x7 Pharmacy glass atrium, Emergency tensile ambulance bay, and surface parking on all four sides.',
    position: { x: -72.5, y: 0, z: 790.0 },
    rotationY: 0.0321,
    bounds: { x: 76.0, y: 26.5, z: 78.0 },
    focusCamera: { x: -168.0, y: 14.0, z: 846.0 },
    focusTarget: { x: -80.0, y: 12.0, z: 794.0 },
  };

  /**
   * Builds a smooth curved-SW-corner solid extruded prism grounded at `yBottom` with height `h`.
   * Local footprint spans `[x0, x1] × [z0, z1]` with a circular fillet of radius `radius` on the
   * SW corner `(x0, z1)` facing Al Nahda Pond Park (19A St × 42 St).
   */
  private addRoundedSWPrism(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    radius: number,
    yBottom: number,
    h: number,
    mat: THREE.Material,
    shadow = true,
  ): THREE.Mesh {
    const r = Math.min(radius, (x1 - x0) * 0.48, (z1 - z0) * 0.48);
    // ExtrudeGeometry rotated -PI/2 around X maps 2D (sx, sy) -> 3D (sx, +depth, -sy).
    // So local (lx, lz) maps to 2D shape point (lx, -lz).
    // SW corner is (x0, z1) in local XZ -> (x0, -z1) in 2D shape space (bottom-left).
    const shape = new THREE.Shape();
    shape.moveTo(x0 + r, -z1);
    shape.lineTo(x1, -z1);
    shape.lineTo(x1, -z0);
    shape.lineTo(x0, -z0);
    shape.lineTo(x0, -(z1 - r));
    shape.absarc(x0 + r, -(z1 - r), r, Math.PI, Math.PI * 1.5, false);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, {
        depth: h,
        bevelEnabled: false,
        curveSegments: 22,
      }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /**
   * Builds a curved hollow band (e.g. curved SW ribbon glass window or metallic spandrel trim)
   * wrapping smoothly along the West straight tangent, the SW quarter-circle arc, and the South
   * straight tangent with zero blocky seams.
   */
  private addCurvedSWCornerRibbon(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    arcCx: number,
    arcCz: number,
    radius: number,
    westZStart: number,
    southXEnd: number,
    yCenter: number,
    bandH: number,
    mat: THREE.Material,
    thickness = 0.16,
  ): void {
    // 1. Curved quarter-circle cylindrical band around SW corner (world X <= arcCx, world Z >= arcCz)
    // In Three.js CylinderGeometry: x = r * sin(theta), z = r * cos(theta).
    // At theta = -PI/2 -> (-r, 0) [West]; at theta = 0 -> (0, +r) [South].
    const cylGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(
        radius,
        radius,
        bandH,
        20,
        1,
        true,
        -Math.PI * 0.5,
        Math.PI * 0.5,
      ),
    );
    const arcMesh = new THREE.Mesh(cylGeo, mat);
    arcMesh.position.set(arcCx, yCenter, arcCz);
    arcMesh.receiveShadow = true;
    parent.add(arcMesh);

    // 2. West straight tangent continuation (at x = arcCx - radius, from westZStart to arcCz)
    const westLen = arcCz - westZStart;
    if (westLen > 0.1) {
      this.addBox(
        ctx,
        parent,
        thickness,
        bandH,
        westLen,
        mat,
        arcCx - radius + thickness * 0.45,
        yCenter,
        westZStart + westLen * 0.5,
        false,
      );
    }

    // 3. South straight tangent continuation (at z = arcCz + radius, from arcCx to southXEnd)
    const southLen = southXEnd - arcCx;
    if (southLen > 0.1) {
      this.addBox(
        ctx,
        parent,
        southLen,
        bandH,
        thickness,
        mat,
        arcCx + southLen * 0.5,
        yCenter,
        arcCz + radius - thickness * 0.45,
        false,
      );
    }
  }

  /**
   * Builds a sculpted Dubai date palm with ringed fibrous trunk and arching 8-frond crown.
   */
  private addDatePalm(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    yBase: number,
    z: number,
    height = 7.4,
  ): void {
    const m = ctx.materials;
    const palm = new THREE.Group();
    palm.position.set(x, yBase, z);

    // Tapered ringed palm trunk
    this.addCylinder(ctx, palm, 0.24, 0.36, height, m.treeTrunk, 0, height * 0.5, 0, 8, true);
    // Fibrous crownshaft collar
    this.addSphere(ctx, palm, 0.42, m.treeTrunk, 0, height - 0.1, 0, 8, 6, false);

    // 8 arching green date palm fronds radiating around crown
    const frondCount = 8;
    for (let i = 0; i < frondCount; i++) {
      const ang = (i / frondCount) * Math.PI * 2;
      const frondGroup = new THREE.Group();
      frondGroup.position.set(0, height + 0.05, 0);
      frondGroup.rotation.y = ang;

      const fMat = i % 2 === 0 ? m.treeFoliage : m.treeFoliageLight;
      const inner = this.addBox(ctx, frondGroup, 0.48, 0.12, 1.55, fMat, 0, 0.22, 0.78, true);
      inner.rotation.x = -0.26;
      const outer = this.addBox(ctx, frondGroup, 0.36, 0.1, 1.45, fMat, 0, -0.1, 2.02, true);
      outer.rotation.x = 0.48;
      palm.add(frondGroup);
    }
    // Upper central frond tuft
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const tuft = new THREE.Group();
      tuft.position.set(0, height + 0.15, 0);
      tuft.rotation.y = ang;
      const leaf = this.addBox(ctx, tuft, 0.34, 0.1, 1.25, m.treeFoliageLight, 0, 0.48, 0.46, false);
      leaf.rotation.x = -0.82;
      palm.add(tuft);
    }

    parent.add(palm);
  }

  /**
   * Builds a white-and-red Dubai Hospital Ambulance grounded at y = 0.
   */
  private addDubaiAmbulance(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    rotY: number,
  ): void {
    const m = ctx.materials;
    const amb = new THREE.Group();
    amb.position.set(x, y, z);
    amb.rotation.y = rotY;

    // Contact shadow
    const sh = new THREE.Mesh(ctx.geometries.plane(2.8, 6.2), m.contactShadow);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    amb.add(sh);

    // Main white van chassis & high-roof medical box
    this.addBox(ctx, amb, 2.02, 1.88, 5.45, m.carWhite, 0, 1.32, -0.1, true);
    this.addBox(ctx, amb, 1.98, 1.12, 1.1, m.carWhite, 0, 0.94, 2.38, true);
    // Windshield & side cab glass
    this.addBox(ctx, amb, 1.84, 0.68, 0.14, m.carGlass, 0, 1.62, 2.66, false);
    this.addBox(ctx, amb, 2.05, 0.56, 0.96, m.carGlass, 0, 1.58, 1.92, false);
    // Signature crimson ambulance stripes & medical cross along both flanks
    this.addBox(ctx, amb, 2.06, 0.22, 5.36, m.barrierRed, 0, 1.12, -0.1, false);
    this.addBox(ctx, amb, 2.08, 0.52, 0.16, m.barrierRed, 0, 1.64, -0.6, false);
    this.addBox(ctx, amb, 2.08, 0.16, 0.52, m.barrierRed, 0, 1.64, -0.6, false);
    // Front grille, bumper & roof emergency lightbar
    this.addBox(ctx, amb, 1.48, 0.34, 0.12, m.carTrimBlack, 0, 0.88, 2.94, false);
    this.addBox(ctx, amb, 1.32, 0.16, 0.32, m.barrierRed, 0, 2.34, 1.68, false);
    this.addBox(ctx, amb, 0.44, 0.17, 0.33, m.alNoorCobaltGlass, 0, 2.34, 1.68, false);
    // 4 wheels
    for (const wx of [-0.94, 0.94]) {
      for (const wz of [-1.62, 1.78]) {
        const w = this.addCylinder(ctx, amb, 0.36, 0.36, 0.24, m.tireRubber, wx, 0.36, wz, 12, false);
        w.rotation.z = Math.PI / 2;
      }
    }
    parent.add(amb);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES & SIGNAGE (PHOTO-MATCHED)
    // =========================================================================
    const drawZulekhaLogo = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
      // Soft metallic white halo ring
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.arc(cx, cy, r + 4, 0, Math.PI * 2);
      c.fill();
      // Upper-left royal blue globe crescent
      const blueGrad = c.createLinearGradient(cx - r, cy - r, cx + r * 0.4, cy + r * 0.5);
      blueGrad.addColorStop(0, '#1d4ed8');
      blueGrad.addColorStop(1, '#1e3a8a');
      c.fillStyle = blueGrad;
      c.beginPath();
      c.arc(cx, cy, r, Math.PI * 0.58, Math.PI * 1.92);
      c.fill();
      // Lower-right fresh lime-emerald swoosh
      const greenGrad = c.createLinearGradient(cx - r * 0.2, cy, cx + r, cy + r);
      greenGrad.addColorStop(0, '#84cc16');
      greenGrad.addColorStop(1, '#15803d');
      c.fillStyle = greenGrad;
      c.beginPath();
      c.arc(cx, cy, r, -Math.PI * 0.22, Math.PI * 0.88);
      c.fill();
      // Warm gold-yellow care accent arc
      c.strokeStyle = '#facc15';
      c.lineWidth = Math.max(4, r * 0.14);
      c.beginPath();
      c.arc(cx, cy, r * 0.8, -Math.PI * 0.82, -Math.PI * 0.14);
      c.stroke();
      // Crisp white inner infinity care ribbon
      c.strokeStyle = '#ffffff';
      c.lineWidth = Math.max(5, r * 0.18);
      c.beginPath();
      c.arc(cx - r * 0.06, cy + r * 0.08, r * 0.56, Math.PI * 1.05, Math.PI * 1.98);
      c.stroke();
    };

    // 1a. Classic Wing Full-Width Parapet Sign (Photo 1: pale ACP backing + royal-blue text + globe + Arabic)
    const parapetSignMat = ctx.signage.getOrCreate('zulekha_classic_parapet_v3', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.84,
      draw: (c, w, h) => {
        // Pale warm-silver ACP panel grid backing
        c.fillStyle = '#dde2e7';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(100,116,139,0.22)';
        c.lineWidth = 2;
        for (let gx = 64; gx < w; gx += 64) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, h);
          c.stroke();
        }
        c.beginPath();
        c.moveTo(0, h * 0.5);
        c.lineTo(w, h * 0.5);
        c.stroke();

        // Subtle drop shadow for 3D channel-letter depth
        c.fillStyle = 'rgba(15,23,42,0.22)';
        c.font = '900 50px "Segoe UI", Arial, sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.fillText('Zulekha Hospital', w * 0.432 + 3, h * 0.55 + 3);

        // English royal-blue channel letters
        c.fillStyle = '#1e40af';
        c.fillText('Zulekha Hospital', w * 0.432, h * 0.55);

        // Circular Zulekha globe emblem
        drawZulekhaLogo(c, w * 0.492, h * 0.52, h * 0.34);

        // Arabic channel letters
        c.fillStyle = 'rgba(15,23,42,0.22)';
        c.font = '900 54px Tahoma, Arial, sans-serif';
        c.textAlign = 'left';
        c.fillText('مستشفى زليخة', w * 0.555 + 3, h * 0.54 + 3);
        c.fillStyle = '#1e40af';
        c.fillText('مستشفى زليخة', w * 0.555, h * 0.54);
      },
    });

    // 1b. Sky-Cutout Rooftop Signboard for South 42 St Modern Wing (Photos 2 & 4 — letters against open sky!)
    const rooftopCutoutSignMat = ctx.signage.getOrCreate('zulekha_rooftop_sky_cutout_v3', {
      width: 1024,
      height: 192,
      transparent: true,
      alphaTest: 0.3,
      side: THREE.DoubleSide,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.96,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);

        // Subtle horizontal rooftop mounting rail bars behind the letters
        c.fillStyle = '#64748b';
        c.fillRect(w * 0.06, h * 0.72, w * 0.88, 7);
        c.fillRect(w * 0.08, h * 0.42, w * 0.84, 5);
        for (let sx = w * 0.08; sx <= w * 0.92; sx += w * 0.084) {
          c.fillRect(sx - 3, h * 0.42, 6, h * 0.54);
        }

        // Bold 3D white-rimmed royal-blue channel letters ("Zulekha Hospital")
        c.font = '900 66px "Segoe UI", Arial, sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.lineWidth = 10;
        c.strokeStyle = '#f8fafc';
        c.lineJoin = 'round';
        c.strokeText('Zulekha Hospital', w * 0.44, h * 0.52);
        c.fillStyle = '#1d4ed8';
        c.fillText('Zulekha Hospital', w * 0.44, h * 0.52);

        // Large central glossy Zulekha globe emblem
        drawZulekhaLogo(c, w * 0.5, h * 0.5, h * 0.38);

        // Bold 3D white-rimmed royal-blue Arabic letters ("مستشفى زليخة")
        c.font = '900 68px Tahoma, Arial, sans-serif';
        c.textAlign = 'left';
        c.lineWidth = 10;
        c.strokeStyle = '#f8fafc';
        c.strokeText('مستشفى زليخة', w * 0.562, h * 0.52);
        c.fillStyle = '#1d4ed8';
        c.fillText('مستشفى زليخة', w * 0.562, h * 0.52);
      },
    });

    // 1c. Smooth Brushed Satin-Silver Aluminum ACP Texture for Curved SW Corner (Photos 3 & 4!)
    // RepeatWrapping (repeatX/Y !== 1) ensures clean seam lines on ExtrudeGeometry curved side walls!
    const curvedSilverAcpMat = ctx.signage.getOrCreate('zulekha_curved_silver_acp_v3', {
      width: 512,
      height: 512,
      metalness: 0.54,
      roughness: 0.34,
      repeatX: 0.22,
      repeatY: 0.22,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#c4c9ce');
        g.addColorStop(0.5, '#b6bcc2');
        g.addColorStop(1, '#c7ccd1');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);

        // Subtle horizontal aluminum ACP panel courses & fine brushed sheen
        const rows = 8;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          c.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)';
          c.fillRect(0, y0, cw, rowH);
          c.fillStyle = 'rgba(51,65,85,0.34)';
          c.fillRect(0, y0, cw, 2);
          c.fillStyle = 'rgba(255,255,255,0.22)';
          c.fillRect(0, y0 + 2, cw, 1.5);
        }
        // Fine vertical panel joint seams
        const cols = 4;
        for (let i = 0; i < cols; i++) {
          c.fillStyle = 'rgba(51,65,85,0.20)';
          c.fillRect((i * cw) / cols, 0, 2, ch);
        }
      },
    });

    // 1d. Pond-Park Gridded Blue-Green Glass Curtain Wall (Photo 3 left — 6 floors × 6 crisp bays)
    const pondCurtainWallMat = ctx.signage.getOrCreate('zulekha_pond_curtain_wall_v3', {
      width: 1024,
      height: 1024,
      metalness: 0.42,
      roughness: 0.18,
      emissiveColor: 0xbae6fd,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.44,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#96b7ba');
        bg.addColorStop(0.45, '#7fa4a8');
        bg.addColorStop(1, '#618489');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);

        const rows = 6;
        const cols = 6;
        const rowH = ch / rows;
        const colW = cw / cols;

        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          for (let col = 0; col < cols; col++) {
            const x0 = col * colW;
            // Reflective tinted glazing with subtle interior daylight blinds variation
            const shade = ((r * 7 + col * 13) % 5) * 0.04;
            c.fillStyle = `rgba(38, 68, 76, ${0.34 + shade})`;
            c.fillRect(x0 + 8, y0 + 10, colW - 16, rowH * 0.62);
            // Subtle pale beige interior vertical curtain hints visible through hospital rooms
            if ((r + col) % 3 === 0) {
              c.fillStyle = 'rgba(226, 224, 212, 0.24)';
              c.fillRect(x0 + 12, y0 + 14, (colW - 24) * 0.42, rowH * 0.54);
            }
            // Frosted sage-silver floor slab spandrel band
            c.fillStyle = 'rgba(182, 198, 198, 0.62)';
            c.fillRect(x0 + 6, y0 + rowH * 0.74, colW - 12, rowH * 0.22);
          }
          // Champagne-silver horizontal transom bar
          c.fillStyle = '#9ca39e';
          c.fillRect(0, y0, cw, 10);
          c.fillStyle = '#525b58';
          c.fillRect(0, y0 + 10, cw, 3);
        }

        // Champagne-silver vertical mullion bars
        for (let col = 0; col <= cols; col++) {
          const mx = col * colW;
          c.fillStyle = '#a3a8a0';
          c.fillRect(mx - 6, 0, 12, ch);
          c.fillStyle = '#57605c';
          c.fillRect(mx + 4, 0, 3, ch);
        }

        // Subtle sky reflection diagonal highlight
        const sheen = c.createLinearGradient(0, 0, cw * 0.85, ch);
        sheen.addColorStop(0, 'rgba(255,255,255,0.18)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0.02)');
        sheen.addColorStop(1, 'rgba(255,255,255,0.12)');
        c.fillStyle = sheen;
        c.fillRect(0, 0, cw, ch);
      },
    });

    // 1e. Curved Ribbon Window Glass Texture (Photo 3 & 4 — dark teal-slate panes with slim vertical mullions)
    const curvedRibbonGlassMat = ctx.signage.getOrCreate('zulekha_curved_ribbon_glass_v3', {
      width: 1024,
      height: 128,
      metalness: 0.48,
      roughness: 0.14,
      emissiveColor: 0xbae6fd,
      dayEmissiveIntensity: 0.03,
      nightEmissiveIntensity: 0.46,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#44636b');
        g.addColorStop(0.55, '#597b84');
        g.addColorStop(1, '#365058');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);

        // Subtle sky reflection band & hospital room depth
        const panes = 10;
        const pw = cw / panes;
        for (let i = 0; i < panes; i++) {
          if (i % 2 === 0) {
            c.fillStyle = 'rgba(255,255,255,0.10)';
            c.fillRect(i * pw + 6, 8, pw - 12, ch - 16);
          }
          // Vertical silver-dark mullion
          c.fillStyle = '#2c3d42';
          c.fillRect(i * pw - 3, 0, 6, ch);
        }
        // Top & bottom recessed shadow gaskets
        c.fillStyle = '#1e2c30';
        c.fillRect(0, 0, cw, 8);
        c.fillRect(0, ch - 6, cw, 6);
      },
    });

    // 1f. Classic North Wing Pearl-White Gridded ACP Texture (Photo 1)
    const classicAcpWallMat = ctx.signage.getOrCreate('zulekha_classic_acp_grid_v3', {
      width: 512,
      height: 512,
      roughness: 0.46,
      metalness: 0.18,
      repeatX: 4,
      repeatY: 3,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e2e6ea';
        c.fillRect(0, 0, cw, ch);
        const rows = 8;
        const cols = 8;
        c.strokeStyle = 'rgba(100,116,139,0.28)';
        c.lineWidth = 2;
        for (let r = 0; r <= rows; r++) {
          const y = (r * ch) / rows;
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        for (let col = 0; col <= cols; col++) {
          const x = (col * cw) / cols;
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
    });

    // 1g. "24x7 Pharmacy" Blue-Green Atrium Fascia Sign (Photo 1 right)
    const pharmacySignMat = ctx.signage.getOrCreate('zulekha_24x7_pharmacy_v3', {
      width: 512,
      height: 112,
      emissiveColor: 0xdbeafe,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.88,
      draw: (c, w, h) => {
        const bg = c.createLinearGradient(0, 0, w, 0);
        bg.addColorStop(0, '#93c5fd');
        bg.addColorStop(0.68, '#bae6fd');
        bg.addColorStop(1, '#86efac');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        // Dark navy top/bottom frame border
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, w, 10);
        c.fillRect(0, h - 10, w, 10);
        // Bold deep-blue lettering
        c.fillStyle = '#1e3a8a';
        c.font = '900 46px "Segoe UI", Arial, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('24x7 Pharmacy', w * 0.5, h * 0.52);
      },
    });

    // 1h. Crimson "EMERGENCY · طوارئ" Fascia Sign (Photo 1 center-right)
    const erSignMat = ctx.signage.getOrCreate('zulekha_emergency_fascia_v3', {
      width: 512,
      height: 96,
      emissiveColor: 0xfecaca,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.9,
      draw: (c, w, h) => {
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#b91c1c';
        c.fillRect(0, h - 10, w, 10);
        c.font = '900 38px "Segoe UI", Arial, sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.fillText('EMERGENCY', w * 0.48, h * 0.48);
        c.font = '900 42px Tahoma, Arial, sans-serif';
        c.textAlign = 'left';
        c.fillText('طوارئ', w * 0.56, h * 0.48);
      },
    });

    // 1i. Blue/Green Zulekha Directional Wayfinding Totem Graphic (Photo 1 foreground left)
    const totemSignMat = ctx.signage.getOrCreate('zulekha_wayfinding_totem_v3', {
      width: 256,
      height: 512,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.78,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        // Bottom emerald/blue gradient wave
        const g = c.createLinearGradient(0, h * 0.65, w, h);
        g.addColorStop(0, '#16a34a');
        g.addColorStop(1, '#1d4ed8');
        c.fillStyle = g;
        c.fillRect(0, h * 0.72, w, h * 0.28);
        // Red Emergency band
        c.fillStyle = '#dc2626';
        c.fillRect(14, 56, w - 28, 56);
        c.fillStyle = '#ffffff';
        c.font = '800 24px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('EMERGENCY →', w * 0.5, 84);
        // Blue Valet & Main Entrance bands
        c.fillStyle = '#1d4ed8';
        c.fillRect(14, 134, w - 28, 56);
        c.fillRect(14, 212, w - 28, 56);
        c.fillStyle = '#ffffff';
        c.font = '800 22px sans-serif';
        c.fillText('VALET PARKING', w * 0.5, 162);
        c.fillText('MAIN ENTRANCE', w * 0.5, 240);
      },
    });

    // 1j. Low Concrete Security Wall Lattice Cutout Pattern (Photo 3 bottom)
    const latticeFenceMat = ctx.signage.getOrCreate('zulekha_concrete_lattice_v3', {
      width: 256,
      height: 128,
      roughness: 0.75,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cbd2d9';
        c.fillRect(0, 0, cw, ch);
        // Recessed decorative white geometric square louver lattice box
        c.fillStyle = '#52606d';
        c.fillRect(28, 16, cw - 56, ch - 32);
        c.strokeStyle = '#f1f5f9';
        c.lineWidth = 6;
        c.strokeRect(28, 16, cw - 56, ch - 32);
        for (let gx = 48; gx < cw - 36; gx += 26) {
          c.beginPath();
          c.moveTo(gx, 16);
          c.lineTo(gx, ch - 16);
          c.stroke();
        }
        for (let gy = 36; gy < ch - 20; gy += 24) {
          c.beginPath();
          c.moveTo(28, gy);
          c.lineTo(cw - 28, gy);
          c.stroke();
        }
      },
    });

    // 1k. Dark Horizontal Metallic Louver Texture for Pond-Park Ground Plant Enclosures (Photo 3 bottom)
    const darkLouverMat = ctx.signage.getOrCreate('zulekha_dark_plant_louver_v3', {
      width: 256,
      height: 256,
      metalness: 0.42,
      roughness: 0.46,
      repeatX: 2,
      repeatY: 2,
      draw: (c, cw, ch) => {
        c.fillStyle = '#4f5452';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 12) {
          c.fillStyle = '#2d3230';
          c.fillRect(0, y, cw, 5);
          c.fillStyle = '#7c827e';
          c.fillRect(0, y + 5, cw, 3);
        }
      },
    });

    // =========================================================================
    // 2. PERIMETER SURFACE PARKING AREAS ON ALL FOUR SIDES (WEST, SOUTH, NORTH, EAST)
    //    Cleanly respects ZulekhaMosqueBuilding on NE (+X > 40, -Z < -4) & all OSM roads!
    // =========================================================================
    const asphaltTop = 0.10;
    const stripeY = 0.116;
    const brickTop = 0.24;

    // 2a. Asphalt Parking Apron Slabs (4 cleanly fitted non-overlapping rectangles around the compound)
    //  - West + North + South main wrap: x ∈ [-62, +39.8], z ∈ [-63, +59]
    this.addBox(ctx, group, 101.8, asphaltTop, 122.0, m.asphalt, -11.1, asphaltTop * 0.5, -2.0, false);
    //  - East Main Surface Parking Lot (strictly south of ZulekhaMosqueBuilding's southern tip at z=-4.1):
    //    x ∈ [+39.8, +58.0], z ∈ [-2.0, +59.0]
    this.addBox(ctx, group, 18.2, asphaltTop, 61.0, m.asphalt, 48.9, asphaltTop * 0.5, 28.5, false);

    // 2b. Outer Perimeter Curbs bounding all 4 parking lots
    const curbH = 0.22;
    const curbY = asphaltTop + curbH * 0.5;
    // West outer curb (facing 19A St / Pond Park, leaving wide driveway entries at Emergency & SW)
    this.addBox(ctx, group, 0.42, curbH, 24.0, m.curbstone, -61.8, curbY, -50.8, false);
    this.addBox(ctx, group, 0.42, curbH, 34.0, m.curbstone, -61.8, curbY, 21.0, false);
    this.addBox(ctx, group, 0.42, curbH, 11.0, m.curbstone, -61.8, curbY, 53.3, false);
    // North outer curb (facing 38 St, leaving center visitor entrance)
    this.addBox(ctx, group, 44.0, curbH, 0.42, m.curbstone, -39.8, curbY, -62.8, false);
    this.addBox(ctx, group, 34.0, curbH, 0.42, m.curbstone, 22.8, curbY, -62.8, false);
    // South outer curb (facing 42 St / 204th Rd, leaving two entry/exit drives)
    this.addBox(ctx, group, 38.0, curbH, 0.42, m.curbstone, -42.8, curbY, 58.8, false);
    this.addBox(ctx, group, 44.0, curbH, 0.42, m.curbstone, 12.0, curbY, 58.8, false);
    this.addBox(ctx, group, 14.0, curbH, 0.42, m.curbstone, 51.0, curbY, 58.8, false);
    // East outer curbs (stepped around Mosque parcel!)
    this.addBox(ctx, group, 0.42, curbH, 60.8, m.curbstone, 39.6, curbY, -32.4, false);
    this.addBox(ctx, group, 18.4, curbH, 0.42, m.curbstone, 48.8, curbY, -2.0, false);
    this.addBox(ctx, group, 0.42, curbH, 60.8, m.curbstone, 57.8, curbY, 28.4, false);

    // 2c. Inner Red-Brick Pedestrian Walkways & Building Plinth (Photos 2, 3, 4!)
    //  - Under buildings + 42 St wide red-brick promenade (z up to +45.4) + West Pond-Park promenade (x to -44.2)
    this.addBox(ctx, group, 81.8, brickTop, 83.2, m.brickSidewalk, -3.3, brickTop * 0.5, 3.8, false);
    //  - North Wing inner brick apron
    this.addBox(ctx, group, 69.0, brickTop, 33.4, m.brickSidewalk, 2.5, brickTop * 0.5, -21.1, false);
    //  - Crisp grey stone curb framing the 42 St red-brick promenade (lz = +45.4)
    this.addBox(ctx, group, 82.0, 0.28, 0.36, m.curbstone, -3.3, 0.14, 45.4, false);

    // Helper for crisp painted white parking bay dividers & concrete wheel stops
    const addParkingRow = (
      xStart: number,
      zStart: number,
      count: number,
      pitch: number,
      bayDepth: number,
      axis: 'x' | 'z',
      wheelStopSide: -1 | 1,
    ) => {
      for (let i = 0; i <= count; i++) {
        if (axis === 'x') {
          const bx = xStart + i * pitch;
          this.addBox(ctx, group, 0.14, 0.02, bayDepth, m.roadMarkingWhite, bx, stripeY, zStart, false);
          if (i < count) {
            this.addBox(
              ctx,
              group,
              1.65,
              0.14,
              0.2,
              m.curbstone,
              bx + pitch * 0.5,
              asphaltTop + 0.07,
              zStart + wheelStopSide * (bayDepth * 0.5 - 0.72),
              false,
            );
          }
        } else {
          const bz = zStart + i * pitch;
          this.addBox(ctx, group, bayDepth, 0.02, 0.14, m.roadMarkingWhite, xStart, stripeY, bz, false);
          if (i < count) {
            this.addBox(
              ctx,
              group,
              0.2,
              0.14,
              1.65,
              m.curbstone,
              xStart + wheelStopSide * (bayDepth * 0.5 - 0.72),
              asphaltTop + 0.07,
              bz + pitch * 0.5,
              false,
            );
          }
        }
      }
    };

    // --- WEST PARKING (Facing Al Nahda Pond Park / 19A St — Photo 3!) ---
    // Perpendicular bays along the Pond-Park glass wall & curved SW corner (x ≈ -48.2, z = +6..+43)
    addParkingRow(-48.4, 7.0, 12, 2.95, 5.4, 'z', 1);
    // Outer West curb bays facing 19A St (x ≈ -58.4, z = +10..+42)
    addParkingRow(-58.4, 11.0, 9, 3.0, 5.2, 'z', -1);
    // NW Visitor bays outside North Wing (x ≈ -58.4, z = -56..-36)
    addParkingRow(-58.4, -56.0, 7, 2.95, 5.2, 'z', -1);

    // --- SOUTH PARKING (Facing 42 St / 204th Rd — Photos 2 & 4!) ---
    // Full double-row visitor parking south of the red-brick 42 St promenade (z = +48.5 & +55.8)
    addParkingRow(-44.0, 48.6, 26, 2.95, 5.4, 'x', -1);
    addParkingRow(-38.0, 55.6, 22, 2.95, 5.2, 'x', 1);

    // --- NORTH PARKING (Facing 38 St — OSM Shaded Parking Canopies Ways 1118027189..200!) ---
    // Inner shaded bays along North Wing (z = -43.0) + outer 38 St bays (z = -59.2)
    addParkingRow(-30.0, -43.2, 20, 2.95, 5.4, 'x', 1);
    addParkingRow(-48.0, -59.0, 26, 2.95, 5.2, 'x', -1);
    // 4 white/sand arched tensile-fabric shaded parking canopies over North bays (matching OSM ways!)
    for (const canopyX of [-21.0, -4.5, 12.0, 26.5]) {
      this.addBox(ctx, group, 13.5, 0.14, 5.8, m.mosqueTensileSail, canopyX, 3.05, -43.2, true);
      for (const px of [-6.2, 0, 6.2]) {
        this.addCylinder(ctx, group, 0.09, 0.11, 3.0, m.darkSteel, canopyX + px, 1.58, -40.5, 6);
      }
    }

    // --- EAST PARKING (Cleanly south of ZulekhaMosqueBuilding + NE parallel service bays!) ---
    // SE Main East Parking Lot (two opposing perpendicular rows along x = +42.4 and x = +54.6)
    addParkingRow(42.4, 2.0, 14, 2.95, 5.4, 'z', -1);
    addParkingRow(54.4, 2.0, 14, 2.95, 5.2, 'z', 1);

    // =========================================================================
    // 3. MODERN SOUTH EXTENSION WING (OSM WAY 1118027197)
    //    Curved metallic satin-silver SW corner (Pond Park) + Pond-Park gridded glass
    //    curtain wall + 42 St vertical sun-shading fin facade + sky-cutout rooftop sign!
    // =========================================================================
    const modX0 = -39.8;
    const modX1 = 35.2;
    const modZ0 = 4.5;
    const modZ1 = 38.9;
    const modH = 22.6;
    const swRadius = 5.4;
    const swArcCx = modX0 + swRadius; // -34.4
    const swArcCz = modZ1 - swRadius; // +33.5
    const swSplitX = -25.4; // Where curved silver corner meets the 42 St vertical-fin facade
    const swSplitZ = 22.2; // Where curved silver corner meets the West Pond-Park glass curtain wall

    // 3a. Main Modern Wing Structural Core (excluding SW rounded corner bay)
    //     North-West + East rectangular body behind glass & fins
    this.addBox(
      ctx,
      group,
      modX1 - swSplitX,
      modH,
      modZ1 - modZ0,
      m.silverCompositeGrid,
      (swSplitX + modX1) * 0.5,
      0.2 + modH * 0.5,
      (modZ0 + modZ1) * 0.5,
    );
    // North-West glass-front section (x ∈ [modX0, swSplitX], z ∈ [modZ0, swSplitZ])
    this.addBox(
      ctx,
      group,
      swSplitX - modX0,
      modH,
      swSplitZ - modZ0,
      m.silverCompositeGrid,
      (modX0 + swSplitX) * 0.5,
      0.2 + modH * 0.5,
      (modZ0 + swSplitZ) * 0.5,
    );

    // 3b. HERO SMOOTH CURVED SATIN-SILVER METALLIC SW CORNER (Photos 3 & 4 — facing Al Nahda Pond Park!)
    this.addRoundedSWPrism(
      ctx,
      group,
      modX0,
      swSplitX + 0.4,
      swSplitZ - 0.4,
      modZ1,
      swRadius,
      0.2,
      modH,
      curvedSilverAcpMat,
      true,
    );
    // Sleek recessed horizontal metallic shadow-gap molding just below crown parapet
    this.addRoundedSWPrism(
      ctx,
      group,
      modX0 + 0.08,
      swSplitX + 0.3,
      swSplitZ - 0.3,
      modZ1 - 0.08,
      swRadius - 0.08,
      0.2 + modH,
      0.38,
      m.trioDarkGranite,
      false,
    );
    // Curved Ribbed Vertical-Fluted Metallic Crown Parapet (Photos 3 & 4 top!)
    this.addRoundedSWPrism(
      ctx,
      group,
      modX0 + 0.24,
      swSplitX + 0.3,
      swSplitZ - 0.3,
      modZ1 - 0.24,
      swRadius - 0.24,
      0.2 + modH + 0.35,
      2.45,
      curvedSilverAcpMat,
      true,
    );
    // Curved crown coping lip
    this.addRoundedSWPrism(
      ctx,
      group,
      modX0 + 0.16,
      swSplitX + 0.34,
      swSplitZ - 0.34,
      modZ1 - 0.16,
      swRadius - 0.16,
      0.2 + modH + 2.8,
      0.24,
      m.trioAluminum,
      false,
    );
    // Rhythmic vertical fluted metallic parapet ribs following the smooth curved SW corner!
    const crownRibY = 0.2 + modH + 1.56;
    const crownRibR = swRadius - 0.17;
    for (let i = 0; i <= 16; i++) {
      const theta = -Math.PI * 0.5 + (i / 16) * (Math.PI * 0.5);
      const rx = swArcCx + Math.sin(theta) * crownRibR;
      const rz = swArcCz + Math.cos(theta) * crownRibR;
      this.addBox(ctx, group, 0.1, 2.38, 0.16, m.trioAluminum, rx, crownRibY, rz, false, theta);
    }
    for (let rz = swSplitZ + 0.2; rz < swArcCz - 0.2; rz += 0.48) {
      this.addBox(ctx, group, 0.16, 2.38, 0.1, m.trioAluminum, modX0 + 0.18, crownRibY, rz, false);
    }
    for (let rx = swArcCx + 0.45; rx < swSplitX - 0.1; rx += 0.48) {
      this.addBox(ctx, group, 0.1, 2.38, 0.16, m.trioAluminum, rx, crownRibY, modZ1 - 0.18, false);
    }

    // 4 Continuous Curved Dark-Teal Ribbon Windows wrapping seamlessly around the rounded SW corner (Photos 3 & 4!)
    for (let fl = 0; fl < 4; fl++) {
      const wy = 7.4 + fl * 3.85;
      this.addCurvedSWCornerRibbon(
        ctx,
        group,
        swArcCx,
        swArcCz,
        swRadius + 0.08,
        swSplitZ + 3.4,
        swSplitX - 1.2,
        wy,
        1.72,
        curvedRibbonGlassMat,
        0.16,
      );
      // Slim metallic drip-edge sill line under each curved ribbon window
      this.addCurvedSWCornerRibbon(
        ctx,
        group,
        swArcCx,
        swArcCz,
        swRadius + 0.12,
        swSplitZ + 3.2,
        swSplitX - 1.0,
        wy - 0.92,
        0.12,
        m.trioAluminum,
        0.18,
      );
    }

    // Curved Projecting Ground-Floor Satin-Silver Entrance Canopy Drum (Photos 3 & 4 bottom corner!)
    const drumOut = 2.05;
    this.addRoundedSWPrism(
      ctx,
      group,
      modX0 - drumOut,
      swSplitX + 0.2,
      swSplitZ + 9.2,
      modZ1 + drumOut,
      swRadius + drumOut,
      3.9,
      2.65,
      curvedSilverAcpMat,
      true,
    );
    // Dark recessed curved ground-floor corner lobby glass beneath the projecting canopy drum
    this.addRoundedSWPrism(
      ctx,
      group,
      modX0 - 0.7,
      swSplitX - 0.6,
      swSplitZ + 10.0,
      modZ1 + 0.7,
      swRadius + 0.65,
      0.22,
      3.7,
      m.alNoorCobaltGlass,
      false,
    );
    // Subtle silver facade maintenance brackets near roofline (Photo 3)
    for (let bz = swSplitZ + 2.4; bz <= swArcCz; bz += 3.2) {
      this.addBox(ctx, group, 0.7, 0.08, 0.08, m.chromeTrim, modX0 - 0.28, 21.8, bz, false);
    }

    // 3c. WEST (POND-PARK) FULL-HEIGHT GRIDDED BLUE-GREEN GLASS CURTAIN WALL (Photo 3 left!)
    const pondGlassW = swSplitZ - modZ0; // 17.7 m
    const pondGlassCz = (modZ0 + swSplitZ) * 0.5;
    this.addPlane(
      ctx,
      group,
      pondGlassW,
      modH - 0.4,
      pondCurtainWallMat,
      modX0 - 0.08,
      0.2 + modH * 0.5,
      pondGlassCz,
      -Math.PI / 2,
    );
    // 3D projecting champagne-silver vertical curtain-wall mullions & horizontal floor bands
    for (let i = 0; i <= 6; i++) {
      const mz = modZ0 + (i / 6) * pondGlassW;
      this.addBox(ctx, group, 0.36, modH + 0.2, 0.16, m.trioAluminum, modX0 - 0.14, 0.2 + modH * 0.5, mz, false);
    }
    for (let fl = 1; fl <= 6; fl++) {
      const fy = 0.2 + (fl / 6) * modH;
      this.addBox(ctx, group, 0.28, 0.22, pondGlassW + 0.2, m.trioAluminum, modX0 - 0.12, fy, pondGlassCz, false);
    }

    // Stepped Grey Rooftop Mechanical Penthouse + Iconic Terracotta-Red Rooftop Exhaust Block (Photo 3 top-left!)
    this.addBox(ctx, group, 21.0, 3.2, 14.5, m.silverCompositeGrid, -27.0, 0.2 + modH + 1.6, 13.5, true);
    this.addBox(ctx, group, 12.5, 2.7, 9.0, m.alNoorSlateBand, -28.0, 0.2 + modH + 4.5, 13.0, true);
    // Vertical louvered mechanical crown ribs on upper penthouse
    for (let pz = 9.0; pz <= 17.0; pz += 0.65) {
      this.addBox(ctx, group, 0.16, 2.5, 0.12, m.trioAluminum, -34.35, 0.2 + modH + 4.5, pz, false);
    }
    // Signature terracotta-brick-red rooftop HVAC exhaust stack + white utility housing (Photo 3!)
    this.addBox(ctx, group, 3.4, 3.2, 2.6, m.starResTerracotta, -35.8, 0.2 + modH + 1.6, 19.6, true);
    this.addBox(ctx, group, 2.2, 2.0, 1.8, m.alNoorWhiteCladding, -34.6, 0.2 + modH + 1.0, 21.6, false);

    // Dark Horizontal-Louvered Ground MEP Enclosures + Low Concrete Lattice Perimeter Wall (Photo 3 bottom!)
    for (const [ez, ew] of [
      [8.2, 6.4],
      [17.6, 6.2],
      [28.0, 7.6],
    ] as const) {
      this.addBox(ctx, group, 2.2, 3.85, ew, darkLouverMat, modX0 - 1.1, 2.15, ez, true);
      this.addBox(ctx, group, 2.38, 0.26, ew + 0.24, m.trioAluminum, modX0 - 1.1, 4.18, ez, false);
    }
    // Low light-grey concrete compound screen wall with white square lattice cutouts along Pond-Park bays
    for (let wz = 5.5; wz <= 27.5; wz += 3.8) {
      this.addBox(ctx, group, 0.44, 2.25, 0.44, m.alNoorWhiteCladding, modX0 - 3.6, 1.32, wz, false);
      if (wz + 3.8 <= 28.5) {
        this.addBox(ctx, group, 0.28, 2.0, 3.36, m.silverCompositeGrid, modX0 - 3.6, 1.2, wz + 1.9, false);
        this.addPlane(ctx, group, 3.1, 1.55, latticeFenceMat, modX0 - 3.76, 1.28, wz + 1.9, -Math.PI / 2);
      }
    }

    // 3d. SOUTH (42 ST / 204TH RD) LONG VERTICAL SUN-SHADING FIN FACADE (Photos 2 & 4!)
    const finSpanW = modX1 - swSplitX; // 60.6 m
    const finCenterX = (swSplitX + modX1) * 0.5;
    // Reflective blue-green glass curtain wall backing behind the rhythmic vertical fins
    this.addPlane(
      ctx,
      group,
      finSpanW - 0.4,
      modH - 0.4,
      pondCurtainWallMat,
      finCenterX,
      0.2 + modH * 0.5,
      modZ1 + 0.08,
      0,
    );
    // Horizontal champagne-silver floor spandrel bands + top cornice cap
    this.addBox(ctx, group, finSpanW + 0.6, 0.85, 0.9, m.trioAluminum, finCenterX, 0.2 + modH + 0.35, modZ1 + 0.18, false);
    for (let fl = 1; fl <= 5; fl++) {
      const fy = 0.2 + fl * 3.72;
      this.addBox(ctx, group, finSpanW, 0.28, 0.36, m.trioAluminum, finCenterX, fy, modZ1 + 0.16, false);
    }
    // 30 Slender Full-Height Vertical Champagne-Silver Architectural Sun-Shading Fins (Photos 2 & 4!)
    const finCount = 30;
    for (let i = 0; i <= finCount; i++) {
      const fx = swSplitX + (i / finCount) * finSpanW;
      const isMainEntry = fx > 2.5 && fx < 14.5;
      const finBottom = isMainEntry ? 5.2 : 0.24;
      const finH = modH + 0.5 - finBottom;
      this.addBox(
        ctx,
        group,
        0.24,
        finH,
        0.72,
        m.p557SandBeige,
        fx,
        finBottom + finH * 0.5,
        modZ1 + 0.36,
        true,
      );
    }

    // Lower-Mid Geometric Metal Brise-Soleil / Decorative Open Truss Lattice across Floors 1–2 (Photos 2 & 4!)
    const latX0 = swSplitX + 1.0;
    const latX1 = 16.5;
    const latW = latX1 - latX0;
    const latCx = (latX0 + latX1) * 0.5;
    for (const ly of [5.4, 7.6, 9.8]) {
      this.addBox(ctx, group, latW, 0.12, 0.95, m.trioAluminum, latCx, ly, modZ1 + 0.82, false);
    }
    for (let lx = latX0; lx <= latX1; lx += 3.2) {
      this.addBox(ctx, group, 0.1, 4.5, 0.12, m.trioAluminum, lx, 7.6, modZ1 + 1.24, false);
      if (lx + 3.2 <= latX1) {
        const diagA = this.addBox(ctx, group, 0.08, 2.4, 0.08, m.trioAluminum, lx + 1.0, 6.5, modZ1 + 1.24, false);
        diagA.rotation.z = 0.42;
        const diagB = this.addBox(ctx, group, 0.08, 2.4, 0.08, m.trioAluminum, lx + 2.2, 8.7, modZ1 + 1.24, false);
        diagB.rotation.z = -0.42;
      }
    }

    // Recessed Double-Height Main South Entrance Portico (Photos 2 & 4!)
    this.addBox(ctx, group, 14.2, 4.8, 1.8, m.alNoorDarkSlateParapet, 8.5, 2.64, modZ1 - 0.5, false);
    this.addBox(ctx, group, 13.6, 4.4, 0.18, m.alNoorCobaltGlass, 8.5, 2.45, modZ1 - 1.25, false);
    this.addBox(ctx, group, 15.0, 0.36, 2.2, m.trioAluminum, 8.5, 5.15, modZ1 + 0.4, false);

    // Sky-Cutout Rooftop Illuminated "Zulekha Hospital [globe] مستشفى زليخة" Sign facing 42 St (Photos 2 & 4!)
    this.addPlane(
      ctx,
      group,
      36.0,
      5.4,
      rooftopCutoutSignMat,
      3.5,
      0.2 + modH + 3.15,
      modZ1 + 0.42,
      0,
    );

    // East (+X) & North (-Z) Curtain Walls of Modern South Extension Wing
    this.addPlane(
      ctx,
      group,
      modZ1 - modZ0 - 1.2,
      modH - 0.6,
      pondCurtainWallMat,
      modX1 + 0.08,
      0.2 + modH * 0.5,
      (modZ0 + modZ1) * 0.5,
      Math.PI / 2,
    );
    for (let ez = modZ0 + 1.5; ez <= modZ1 - 1.5; ez += 3.2) {
      this.addBox(ctx, group, 0.42, modH, 0.22, m.p557SandBeige, modX1 + 0.2, 0.2 + modH * 0.5, ez, false);
    }
    this.addPlane(
      ctx,
      group,
      modX1 - modX0 - 2.0,
      modH - 0.6,
      pondCurtainWallMat,
      (modX0 + modX1) * 0.5,
      0.2 + modH * 0.5,
      modZ0 - 0.08,
      Math.PI,
    );

    // 42 St Red-Brick Promenade White Square Planters & SE Date Palm Grove (Photos 2 & 4!)
    for (let px = -30.0; px <= 24.0; px += 6.0) {
      if (px > 4.0 && px < 13.0) continue; // Keep main portico entrance open
      this.addBox(ctx, group, 0.92, 0.82, 0.92, m.alNoorWhiteCladding, px, brickTop + 0.41, 43.2, true);
      this.addSphere(ctx, group, 0.56, m.treeFoliageLight, px, brickTop + 1.05, 43.2, 8, 6, false);
    }
    // Lush 5-tree Date Palm Grove at SE corner of 42 St promenade (clearly visible in Photos 2 & 4!)
    for (const [px, pz, ph] of [
      [25.5, 42.6, 7.6],
      [30.5, 43.2, 8.2],
      [35.2, 42.4, 7.2],
      [39.8, 43.4, 7.8],
      [33.0, 40.4, 6.8],
    ] as const) {
      this.addDatePalm(ctx, group, px, brickTop, pz, ph);
    }

    // =========================================================================
    // 4. CENTRAL FULL-HEIGHT GLAZED CLINICAL ATRIUM BRIDGE + "24x7 Pharmacy" (Photo 1 right!)
    // =========================================================================
    const atrW = 63.6;
    const atrD = 10.8;
    const atrH = 18.6;
    const atrCx = 2.4;
    const atrCz = -0.8;
    const atrWestX = atrCx - atrW * 0.5; // -29.4

    this.addBox(ctx, group, atrW, atrH, atrD, m.silverCompositeGrid, atrCx, 0.2 + atrH * 0.5, atrCz);
    this.addBox(ctx, group, atrW + 0.4, 0.52, atrD + 0.4, m.alNoorWhiteCladding, atrCx, 0.2 + atrH + 0.26, atrCz, false);
    // West (-X) gridded glass curtain wall matching Photo 1 right!
    this.addPlane(
      ctx,
      group,
      atrD - 0.3,
      atrH - 4.4,
      pondCurtainWallMat,
      atrWestX - 0.08,
      4.6 + (atrH - 4.4) * 0.5,
      atrCz,
      -Math.PI / 2,
    );
    // Dark recessed double-height pharmacy entrance portal below the "24x7 Pharmacy" sign
    this.addBox(ctx, group, 0.6, 4.4, atrD - 1.0, m.alNoorDarkSlateParapet, atrWestX - 0.05, 2.4, atrCz, false);
    this.addBox(ctx, group, 0.2, 3.6, atrD - 2.4, m.alNoorCobaltGlass, atrWestX - 0.25, 2.0, atrCz, false);
    // Crisp blue-green "24x7 Pharmacy" illuminated fascia sign (Photo 1 right!)
    this.addPlane(ctx, group, atrD - 0.6, 1.85, pharmacySignMat, atrWestX - 0.24, 5.15, atrCz, -Math.PI / 2);
    // East (+X) glazed connector wall
    this.addPlane(
      ctx,
      group,
      atrD - 0.4,
      atrH - 0.4,
      pondCurtainWallMat,
      atrCx + atrW * 0.5 + 0.08,
      0.2 + atrH * 0.5,
      atrCz,
      Math.PI / 2,
    );

    // White Automated Parking Boom Barrier outside the 24x7 Pharmacy portal (Photo 1 bottom-right!)
    this.addBox(ctx, group, 0.42, 1.15, 0.42, m.alNoorWhiteCladding, -34.2, 0.68, -4.6, true);
    this.addBox(ctx, group, 0.08, 0.1, 4.2, m.barrierWhite, -34.2, 1.02, -2.5, false);
    for (let s = 0; s < 5; s++) {
      this.addBox(ctx, group, 0.09, 0.11, 0.36, m.barrierRed, -34.2, 1.02, -4.0 + s * 0.78, false);
    }

    // =========================================================================
    // 5. CLASSIC ORIGINAL G+4 NORTH WING (OSM WAY 377464332: 65.4 m × 30.2 m × 23.6 m)
    //    Photo 1! Gridded white ACP, 6 pilasters, twin outer vertical teal glass slots,
    //    4 center ribbon windows, bilingual parapet header, EMERGENCY bay, white tent & palm island!
    // =========================================================================
    const mainW = 65.4;
    const mainD = 30.2;
    const mainH = 20.6;
    const parapetH = 2.65;
    const mainGroup = new THREE.Group();
    mainGroup.position.set(2.5, 0.2, -21.1);
    group.add(mainGroup);

    // Core gridded pearl-white ACP mass + stepped classical cornice & attic parapet (Photo 1!)
    this.addBox(ctx, mainGroup, mainW, mainH, mainD, classicAcpWallMat, 0, mainH * 0.5, 0);
    this.addBox(ctx, mainGroup, mainW + 0.9, 0.55, mainD + 0.9, m.alNoorWhiteCladding, 0, mainH + 0.28, 0);
    this.addBox(
      ctx,
      mainGroup,
      mainW + 0.38,
      parapetH,
      mainD + 0.38,
      classicAcpWallMat,
      0,
      mainH + 0.55 + parapetH * 0.5,
      0,
    );
    this.addBox(ctx, mainGroup, mainW + 0.78, 0.3, mainD + 0.78, m.alNoorWhiteCladding, 0, mainH + parapetH + 0.7, 0);
    // Rooftop mechanical block & twin subtle pyramidal skylight crowns
    this.addBox(ctx, mainGroup, 22.0, 2.0, 11.0, m.rooftopConcrete, 0, mainH + 1.0, 0, false);
    for (const sx of [-5.0, 5.0]) {
      this.addCone(ctx, mainGroup, 3.4, 1.45, m.p557SandBeige, sx, mainH + parapetH + 1.45, -1.5, 4, false);
    }

    // West (-X, 19A St — exact match to Photo 1!) & East (+X) End Elevations
    for (const xSign of [-1, 1] as const) {
      const faceX = xSign * (mainW * 0.5);
      // 6 bold vertical white pilasters dividing the facade into 2 outer slit bays + 2 wide center bays
      for (const pz of [-14.4, -8.8, -0.1, 8.6, 14.4]) {
        this.addBox(
          ctx,
          mainGroup,
          0.78,
          mainH + 0.2,
          1.35,
          m.alNoorWhiteCladding,
          faceX + xSign * 0.28,
          mainH * 0.5,
          pz,
        );
      }
      // Secondary thin vertical pilaster mullions between twin outer vertical slits
      for (const pz of [-11.6, 11.5]) {
        this.addBox(
          ctx,
          mainGroup,
          0.54,
          mainH,
          0.78,
          m.alNoorWhiteCladding,
          faceX + xSign * 0.2,
          mainH * 0.5,
          pz,
          false,
        );
      }
      // Twin outer full-height vertical teal-blue glass slits on BOTH flanks (iconic in Photo 1!)
      for (const slitZ of [-13.0, -10.2, 10.1, 12.9]) {
        this.addBox(
          ctx,
          mainGroup,
          0.38,
          mainH - 1.6,
          1.62,
          m.alNoorCobaltGlass,
          faceX + xSign * 0.14,
          mainH * 0.5 + 0.35,
          slitZ,
        );
      }
      // 2 wide central bays × 4 upper stories of dark teal-blue horizontal ribbon windows (Photo 1!)
      for (let floor = 0; floor < 4; floor++) {
        const wy = 6.2 + floor * 3.72;
        for (const wz of [-4.45, 4.25]) {
          this.addBox(ctx, mainGroup, 0.32, 1.68, 6.8, m.alNoorCobaltGlass, faceX + xSign * 0.14, wy, wz);
        }
      }
      // Ground-floor horizontal recessed dark teal lobby band
      this.addBox(ctx, mainGroup, 0.36, 3.1, 16.0, m.alNoorDarkSlateParapet, faceX + xSign * 0.12, 1.75, 0, false);
    }

    // North (-Z, 38 St) & South (+Z, Courtyard) Long Elevations
    for (const zSign of [-1, 1] as const) {
      const faceZ = zSign * (mainD * 0.5);
      for (const cx of [-25.5, 25.5]) {
        this.addBox(ctx, mainGroup, 7.6, mainH - 0.8, 0.46, m.alNoorCobaltGlass, cx, mainH * 0.5 + 0.2, faceZ + zSign * 0.16);
        for (const mx of [-2.4, 0, 2.4]) {
          this.addBox(ctx, mainGroup, 0.12, mainH - 0.8, 0.52, m.trioAluminum, cx + mx, mainH * 0.5 + 0.2, faceZ + zSign * 0.2, false);
        }
      }
      for (const px of [-31.8, -20.8, -12.6, -4.4, 4.4, 12.6, 20.8, 31.8]) {
        this.addBox(ctx, mainGroup, 1.45, mainH, 0.68, m.alNoorWhiteCladding, px, mainH * 0.5, faceZ + zSign * 0.26);
      }
      for (let floor = 0; floor < 5; floor++) {
        const wy = 2.6 + floor * 3.72;
        const wh = floor === 0 ? 2.4 : 1.7;
        for (const wx of [-16.7, -8.5, 0, 8.5, 16.7]) {
          this.addBox(ctx, mainGroup, 6.2, wh, 0.32, m.alNoorCobaltGlass, wx, wy, faceZ + zSign * 0.14);
        }
      }
    }

    // Full-Width Illuminated Bilingual Parapet Signs on West (19A St — Photo 1!) & North (38 St)
    this.addPlane(ctx, mainGroup, 28.6, 2.35, parapetSignMat, -(mainW * 0.5 + 0.26), mainH + 1.88, 0, -Math.PI / 2);
    this.addPlane(ctx, mainGroup, 36.0, 2.35, parapetSignMat, 0, mainH + 1.88, -(mainD * 0.5 + 0.26), Math.PI);

    // Crimson "EMERGENCY طوارئ" Entrance Fascia on West Facade (Photo 1 center-right!)
    this.addPlane(ctx, mainGroup, 7.6, 1.05, erSignMat, -(mainW * 0.5 + 0.32), 4.05, 5.2, -Math.PI / 2);

    // Peaked White Tensile-Fabric Ambulance Canopy Tent (Photo 1 left-center!)
    const tentX = -(mainW * 0.5 + 3.6);
    const tentZ = -4.2;
    this.addBox(ctx, mainGroup, 6.8, 0.22, 10.6, m.mosqueTensileSail, tentX, 4.05, tentZ, true);
    this.addCone(ctx, mainGroup, 4.4, 1.85, m.mosqueTensileSail, tentX, 5.05, tentZ, 4, true);
    for (const pz of [tentZ - 4.8, tentZ + 4.8]) {
      this.addCylinder(ctx, mainGroup, 0.13, 0.16, 4.05, m.alNoorWhiteCladding, tentX - 3.1, 2.02, pz, 8);
      this.addCylinder(ctx, mainGroup, 0.13, 0.16, 4.05, m.alNoorWhiteCladding, tentX + 3.1, 2.02, pz, 8);
    }

    // Parked White-and-Red Dubai Ambulance under the Tensile Tent (Photo 1!)
    this.addDubaiAmbulance(ctx, group, -34.0, asphaltTop, -25.2, 0.05);

    // Central Landscaped Palm-Tree Driveway Island outside Emergency Wing (Photo 1 center!)
    const islX = -38.8;
    const islZ = -18.5;
    this.addCylinder(ctx, group, 4.4, 4.6, 0.32, m.curbstone, islX, asphaltTop + 0.16, islZ, 16, false);
    this.addCylinder(ctx, group, 4.0, 4.0, 0.34, m.parkMulchSoil, islX, asphaltTop + 0.17, islZ, 16, false);
    this.addDatePalm(ctx, group, islX, asphaltTop + 0.32, islZ, 7.8);
    for (const [bx, bz] of [
      [-2.1, -1.4],
      [2.0, -1.6],
      [-1.8, 1.8],
      [2.1, 1.6],
    ] as const) {
      this.addSphere(ctx, group, 1.05, m.treeFoliage, islX + bx, asphaltTop + 1.55, islZ + bz, 8, 6, true);
    }

    // Blue/Green Zulekha Directional Wayfinding Totem with Pitched Solar Panel Roof (Photo 1 foreground left!)
    const totX = -46.8;
    const totZ = -17.5;
    this.addBox(ctx, group, 0.36, 3.25, 1.15, m.alNoorWhiteCladding, totX, asphaltTop + 1.62, totZ, true);
    this.addPlane(ctx, group, 1.05, 3.05, totemSignMat, totX - 0.2, asphaltTop + 1.64, totZ, -Math.PI / 2);
    this.addPlane(ctx, group, 1.05, 3.05, totemSignMat, totX + 0.2, asphaltTop + 1.64, totZ, Math.PI / 2);
    // Pitched photovoltaic solar canopy cap
    const solarLeft = this.addBox(ctx, group, 1.15, 0.08, 1.45, m.alNoorDarkSlateParapet, totX - 0.42, asphaltTop + 3.48, totZ, false);
    solarLeft.rotation.z = 0.42;
    const solarRight = this.addBox(ctx, group, 1.15, 0.08, 1.45, m.alNoorDarkSlateParapet, totX + 0.42, asphaltTop + 3.48, totZ, false);
    solarRight.rotation.z = -0.42;

    // =========================================================================
    // 6. PERIMETER RTA PARKING POSTS, LAMP POLES & PARKED VEHICLES ON ALL 4 SIDES
    // =========================================================================
    // Blue RTA Paid Parking "P" Posts (visible in Photo 3 & around perimeter lots!)
    for (const [rx, rz, rotY] of [
      [-45.0, 17.5, -Math.PI / 2],
      [-45.0, 34.5, -Math.PI / 2],
      [-18.0, 45.8, 0],
      [18.0, 45.8, 0],
      [-12.0, -39.5, Math.PI],
      [40.0, 22.0, Math.PI / 2],
    ] as const) {
      const rta = ctx.furniture.createRtaParkingPost();
      rta.position.set(rx, asphaltTop, rz);
      rta.rotation.y = rotY;
      group.add(rta);
    }

    // Perimeter Parking Lot Lamp Poles on all 4 sides
    for (const [lx, lz] of [
      [-45.2, 11.0],
      [-45.2, 26.5],
      [-45.2, 41.5],
      [-30.0, 52.2],
      [0.0, 52.2],
      [30.0, 52.2],
      [-36.0, -51.0],
      [0.0, -51.0],
      [28.0, -51.0],
      [48.5, 10.0],
      [48.5, 32.0],
    ] as const) {
      this.addCylinder(ctx, group, 0.07, 0.1, 6.4, m.darkSteel, lx, asphaltTop + 3.2, lz, 8, false);
      this.addBox(ctx, group, 0.85, 0.14, 0.28, m.darkSteel, lx, asphaltTop + 6.42, lz, false);
      this.addBox(ctx, group, 0.55, 0.06, 0.2, m.lampEmissive, lx, asphaltTop + 6.32, lz, false);
    }

    // Parked Vehicles across ALL FOUR perimeter parking sides (using valid VehicleVariant values)
    const parkedCars: Array<[number, number, VehicleVariant, number]> = [
      // West Pond-Park side perpendicular bays (Photo 3!)
      [-48.4, 8.5, 'sedan_charcoal', Math.PI * 0.5],
      [-48.4, 14.4, 'sedan_silver', Math.PI * 0.5],
      [-48.4, 17.4, 'sedan_beige', Math.PI * 0.5],
      [-48.4, 23.3, 'suv_white', Math.PI * 0.5],
      [-48.4, 29.2, 'suv_white', Math.PI * 0.5],
      [-48.4, 35.1, 'sedan_white', Math.PI * 0.5],
      [-58.4, 15.5, 'suv_maroon', -Math.PI * 0.5],
      [-58.4, 24.5, 'sedan_charcoal', -Math.PI * 0.5],
      [-58.4, 33.5, 'sedan_silver', -Math.PI * 0.5],
      // White SUV entering past the 24x7 Pharmacy boom barrier (Photo 1!)
      [-37.8, -1.8, 'suv_white', Math.PI * 0.45],
      // South 42 St visitor parking bays (Photos 2 & 4!)
      [-39.5, 48.6, 'suv_white', Math.PI],
      [-30.6, 48.6, 'sedan_white', Math.PI],
      [-21.8, 48.6, 'sedan_silver', Math.PI],
      [-10.0, 48.6, 'suv_white', Math.PI],
      [1.8, 48.6, 'sedan_charcoal', Math.PI],
      [13.6, 48.6, 'suv_maroon', Math.PI],
      [22.5, 48.6, 'sedan_white', Math.PI],
      [-27.6, 55.6, 'sedan_charcoal', 0],
      [-12.8, 55.6, 'suv_white', 0],
      [4.8, 55.6, 'sedan_silver', 0],
      [19.6, 55.6, 'sedan_beige', 0],
      // North 38 St shaded & outer visitor parking bays
      [-22.6, -43.2, 'sedan_white', 0],
      [-10.8, -43.2, 'suv_white', 0],
      [6.9, -43.2, 'sedan_silver', 0],
      [18.7, -43.2, 'sedan_charcoal', 0],
      [-37.6, -59.0, 'suv_maroon', Math.PI],
      [-19.9, -59.0, 'sedan_white', Math.PI],
      [-2.2, -59.0, 'sedan_beige', Math.PI],
      [15.5, -59.0, 'suv_white', Math.PI],
      // East side main surface parking lot (cleanly south of Mosque!)
      [42.4, 6.4, 'sedan_white', -Math.PI * 0.5],
      [42.4, 15.3, 'suv_white', -Math.PI * 0.5],
      [42.4, 24.1, 'sedan_silver', -Math.PI * 0.5],
      [42.4, 33.0, 'sedan_charcoal', -Math.PI * 0.5],
      [54.4, 9.4, 'suv_maroon', Math.PI * 0.5],
      [54.4, 21.2, 'sedan_beige', Math.PI * 0.5],
      [54.4, 33.0, 'suv_white', Math.PI * 0.5],
    ];

    parkedCars.forEach(([vx, vz, variant, rotY], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `zulekha_parking_car_${idx + 1}`;
      car.position.set(vx, asphaltTop + 0.005, vz);
      car.rotation.y = rotY;
      group.add(car);
    });
  }
}
