import * as THREE from 'three';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import type { GeometryPool } from '../core/GeometryPool';

export type VehicleVariant =
  | 'suv_white'
  | 'suv_maroon'
  | 'sedan_white'
  | 'sedan_silver'
  | 'sedan_charcoal'
  | 'sedan_beige';

/**
 * Reusable OOP factory for realistic procedural Dubai vehicles backed by GeometryPool:
 * - Mitsubishi Lancer Evolution X-inspired sculpted sport sedans (extruded wheel-arch hull,
 *   flared fender arch lips, horizontal door crease, tumblehome-tapered greenhouse, crisp black
 *   B-pillars & quarter-window mullions, shark-nose jet-fighter grille, exposed aluminum intercooler,
 *   swept projector headlights, fog lamps, hood/fender vents, wing mirrors, Evo rear wing, dual
 *   chrome exhaust, and 18" 10-spoke gunmetal alloy wheels with silver rotors & red calipers)
 * - Sculpted modern SUVs with arched fenders, roof rails, side steps, and rear spare wheel
 * - Aerodynamic HiAce minivans with divided passenger windows, utility pickups, and delivery bikes
 */
export class VehicleFactory {
  constructor(
    private readonly mats: BaseMaterialPalette,
    private readonly geometries: GeometryPool,
  ) {}

  private box(
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
    receiveShadow = true,
  ): THREE.Mesh {
    const m = new THREE.Mesh(this.geometries.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    return m;
  }

  /**
   * Extrudes a 2D side profile drawn in (z, y) along world X, centers it at X = 0,
   * and optionally applies realistic cabin tumblehome taper above yBase.
   */
  private createSideProfileGeometry(
    key: string,
    drawShape: (shape: THREE.Shape) => void,
    width: number,
    bevelThickness = 0.045,
    bevelSize = 0.035,
    bevelSegments = 2,
    taper?: { yBase: number; yTop: number; amount: number },
  ): THREE.BufferGeometry {
    return this.geometries.getOrCreate(key, () => {
      const shape = new THREE.Shape();
      drawShape(shape);
      shape.closePath();

      const innerDepth = Math.max(0.05, width - bevelThickness * 2);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: innerDepth,
        steps: 1,
        curveSegments: 16,
        bevelEnabled: bevelThickness > 0 && bevelSize > 0,
        bevelThickness,
        bevelSize,
        bevelSegments,
      });

      // Center along local Z, then rotate -90 deg around Y so shapeX -> +Z (front) and localZ -> X (width)
      geo.translate(0, 0, -innerDepth / 2);
      geo.rotateY(-Math.PI / 2);

      if (taper) {
        const pos = geo.attributes.position;
        const span = Math.max(0.01, taper.yTop - taper.yBase);
        for (let i = 0; i < pos.count; i++) {
          const vy = pos.getY(i);
          if (vy > taper.yBase) {
            const t = THREE.MathUtils.clamp((vy - taper.yBase) / span, 0, 1);
            const scaleX = 1 - taper.amount * Math.pow(t, 1.12);
            pos.setX(i, pos.getX(i) * scaleX);
          }
        }
        pos.needsUpdate = true;
      }

      geo.computeVertexNormals();
      return geo;
    });
  }

  /**
   * Builds a high-detail 10-spoke gunmetal alloy wheel with rounded rubber tire sidewall,
   * outer metallic rim lip, recessed silver brake rotor disc, and crimson Brembo brake caliper.
   */
  private createAlloyWheel(radius: number, width: number, isRightSide: boolean): THREE.Group {
    const wheel = new THREE.Group();
    wheel.userData.isTrafficWheel = true;
    const outSign = isRightSide ? 1 : -1;

    // 1. Rounded low-profile rubber tire carcass (tread + twin plump sidewall tori)
    const treadGeo = this.geometries.cylinder(radius, radius, width * 0.72, 22);
    const tread = new THREE.Mesh(treadGeo, this.mats.tireRubber);
    tread.rotation.z = Math.PI / 2;
    tread.castShadow = true;
    tread.receiveShadow = true;
    wheel.add(tread);

    const wallRadius = radius * 0.8;
    const wallTube = radius * 0.2;
    const sidewallGeo = this.geometries.getOrCreate(
      `tire_wall_v2:${Math.round(radius * 1000)}`,
      () => {
        const g = new THREE.TorusGeometry(wallRadius, wallTube, 8, 22);
        g.rotateY(Math.PI / 2);
        g.scale(0.42, 1, 1);
        return g;
      },
    );
    for (const sx of [-width * 0.34, width * 0.34]) {
      const wall = new THREE.Mesh(sidewallGeo, this.mats.tireRubber);
      wall.position.x = sx;
      wheel.add(wall);
    }

    // 2. Deep-dish alloy rim barrel & crisp outer metallic gunmetal lip
    const rimRadius = radius * 0.73;
    const barrelGeo = this.geometries.cylinder(rimRadius, rimRadius, width * 0.86, 20);
    const barrel = new THREE.Mesh(barrelGeo, this.mats.carTrimBlack);
    barrel.rotation.z = Math.PI / 2;
    wheel.add(barrel);

    const rimLipGeo = this.geometries.getOrCreate(
      `rim_lip_v2:${Math.round(rimRadius * 1000)}`,
      () => {
        const g = new THREE.TorusGeometry(rimRadius - 0.015, 0.022, 8, 22);
        g.rotateY(Math.PI / 2);
        return g;
      },
    );
    const outerLip = new THREE.Mesh(rimLipGeo, this.mats.carAlloyGunmetal);
    outerLip.position.x = outSign * (width * 0.445);
    wheel.add(outerLip);

    // 3. Recessed bright silver brake disc rotor & red Brembo brake caliper
    const rotorGeo = this.geometries.cylinder(rimRadius * 0.72, rimRadius * 0.72, 0.024, 18);
    const rotor = new THREE.Mesh(rotorGeo, this.mats.chromeTrim);
    rotor.rotation.z = Math.PI / 2;
    rotor.position.x = outSign * (width * 0.2);
    wheel.add(rotor);

    const caliper = this.box(
      0.048,
      rimRadius * 0.44,
      rimRadius * 0.24,
      this.mats.barrierRed,
      outSign * (width * 0.24),
      rimRadius * 0.26,
      -rimRadius * 0.46,
      false,
      false,
    );
    caliper.rotation.x = 0.42;
    wheel.add(caliper);

    // 4. 10-Spoke Enkei/BBS-style gunmetal alloy star (5 thin crossing spokes)
    const spokeGeo = this.geometries.box(0.028, rimRadius * 1.9, 0.028);
    for (let i = 0; i < 5; i++) {
      const spoke = new THREE.Mesh(spokeGeo, this.mats.carAlloyGunmetal);
      spoke.position.x = outSign * (width * 0.405);
      spoke.rotation.x = (i / 5) * Math.PI;
      wheel.add(spoke);
    }

    // Center hub cap & lug highlight
    const hub = new THREE.Mesh(
      this.geometries.cylinder(rimRadius * 0.23, rimRadius * 0.25, 0.042, 12),
      this.mats.carAlloyGunmetal,
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.x = outSign * (width * 0.415);
    wheel.add(hub);

    const centerCap = new THREE.Mesh(
      this.geometries.cylinder(rimRadius * 0.11, rimRadius * 0.11, 0.048, 10),
      this.mats.chromeTrim,
    );
    centerCap.rotation.z = Math.PI / 2;
    centerCap.position.x = outSign * (width * 0.425);
    wheel.add(centerCap);

    return wheel;
  }

  /**
   * Builds a sculpted wheel-arch eyebrow flare hugging the top of each wheel cutout.
   */
  private createFenderArchLip(archRadius: number, mat: THREE.Material): THREE.Mesh {
    const geo = this.geometries.getOrCreate(
      `fender_arch_lip:${Math.round(archRadius * 1000)}`,
      () => {
        const g = new THREE.TorusGeometry(archRadius, 0.036, 7, 18, Math.PI * 1.06);
        g.rotateY(-Math.PI / 2);
        g.scale(0.65, 1, 1);
        return g;
      },
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Builds a Mitsubishi Lancer Evolution X-inspired sculpted sport sedan facing +Z.
   */
  private createSportSedan(
    bodyMat: THREE.Material,
    withEvoWing: boolean,
  ): THREE.Group {
    const group = new THREE.Group();
    const width = 1.84;
    const length = 4.54;
    const frontAxleZ = 1.37;
    const rearAxleZ = -1.32;
    const wheelR = 0.35;
    const wheelW = 0.245;
    const archR = 0.415;

    // 0. Soft contact shadow grounded right above asphalt
    const shadow = new THREE.Mesh(
      this.geometries.plane(width + 0.72, length + 0.78),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    // 1. Primary sculpted lower body hull with true curved wheel-arch cutouts & Evo X shark-nose
    const lowerHullGeo = this.createSideProfileGeometry(
      'evo_sedan_lower_hull_v2',
      (s) => {
        s.moveTo(-2.14, 0.24);
        s.lineTo(-2.23, 0.36);
        s.lineTo(-2.25, 0.75);
        s.lineTo(-2.16, 1.00);
        // Short muscular trunk decklid
        s.lineTo(-1.55, 1.02);
        s.lineTo(-1.36, 1.005);
        // Subtle forward-sloping wedge beltline
        s.lineTo(-0.12, 0.965);
        s.lineTo(0.86, 0.93);
        // Sculpted sloping hood down to aggressive forward-raked shark-nose brow
        s.lineTo(1.58, 0.87);
        s.lineTo(2.08, 0.765);
        s.lineTo(2.26, 0.635);
        // Slight shark-nose undercut down to chin lip
        s.lineTo(2.22, 0.41);
        s.lineTo(2.17, 0.21);
        // Front overhang to front wheel arch cutout
        s.lineTo(frontAxleZ + archR, 0.20);
        s.absarc(frontAxleZ, wheelR, archR, -0.28, Math.PI + 0.28, false);
        // Low rocker skirt between wheels
        s.lineTo(rearAxleZ + archR, 0.19);
        s.absarc(rearAxleZ, wheelR, archR, -0.28, Math.PI + 0.28, false);
        // Rear bumper bottom
        s.lineTo(-2.14, 0.24);
      },
      width - 0.04,
      0.055,
      0.038,
      2,
    );
    const lowerHull = new THREE.Mesh(lowerHullGeo, bodyMat);
    lowerHull.castShadow = true;
    lowerHull.receiveShadow = true;
    group.add(lowerHull);

    // Dark recessed underbody & inner wheel-well liner core (prevents see-through arches)
    group.add(
      this.box(width - 0.48, 0.56, length - 0.44, this.mats.carTrimBlack, 0, 0.46, 0.02, false),
    );

    // Flared sculpted fender arch eyebrows, side rocker skirts, door character crease & chin splitter
    for (const sx of [-1, 1]) {
      for (const az of [frontAxleZ, rearAxleZ]) {
        const lip = this.createFenderArchLip(archR + 0.005, bodyMat);
        lip.position.set(sx * (width / 2 - 0.02), wheelR, az);
        group.add(lip);
      }

      // Sculpted flared side skirt & lower matte-black splitter strip
      group.add(
        this.box(0.095, 0.11, 1.86, bodyMat, sx * (width / 2 - 0.005), 0.23, 0.025, false),
      );
      group.add(
        this.box(0.06, 0.04, 1.84, this.mats.carTrimBlack, sx * (width / 2 - 0.01), 0.165, 0.025, false),
      );

      // Subtle sculpted shoulder crease along door beltline
      const crease = this.box(0.022, 0.032, 2.55, bodyMat, sx * (width / 2 - 0.005), 0.86, -0.18, false, true);
      crease.rotation.x = 0.02;
      group.add(crease);
    }
    // Matte-black front chin splitter lip
    group.add(this.box(width - 0.06, 0.055, 0.36, this.mats.carTrimBlack, 0, 0.175, 2.06, false));

    // 2. Tumblehome-tapered aerodynamic cabin shell (forms sculpted A-pillars, roof rails, C-pillars)
    const cabinGeo = this.createSideProfileGeometry(
      'evo_sedan_cabin_v2',
      (s) => {
        s.moveTo(-1.58, 0.94);
        s.lineTo(-0.92, 1.40);
        s.quadraticCurveTo(-0.34, 1.48, 0.22, 1.445);
        s.lineTo(0.96, 0.92);
        s.lineTo(-1.58, 0.92);
      },
      1.64,
      0.048,
      0.032,
      2,
      { yBase: 0.94, yTop: 1.48, amount: 0.16 },
    );
    const cabin = new THREE.Mesh(cabinGeo, bodyMat);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    group.add(cabin);

    // Gloss-black panoramic roof center panel & angled rear whip antenna (Photo detail!)
    const roofPanelGeo = this.createSideProfileGeometry(
      'evo_sedan_roof_panel_v2',
      (s) => {
        s.moveTo(-0.84, 1.39);
        s.quadraticCurveTo(-0.34, 1.488, 0.16, 1.452);
        s.lineTo(0.16, 1.405);
        s.lineTo(-0.84, 1.36);
      },
      1.1,
      0.01,
      0.01,
      1,
    );
    group.add(new THREE.Mesh(roofPanelGeo, this.mats.carTrimBlack));

    const antenna = new THREE.Mesh(
      this.geometries.cylinder(0.008, 0.014, 0.24, 6),
      this.mats.carTrimBlack,
    );
    antenna.position.set(0, 1.50, -0.78);
    antenna.rotation.x = -0.46;
    group.add(antenna);

    // 3. Flush wrap-around glossy sky-tinted greenhouse glass (clean separation, zero Z-fighting)
    const frontRearGlassGeo = this.createSideProfileGeometry(
      'evo_sedan_fr_glass_v2',
      (s) => {
        s.moveTo(-1.61, 0.96);
        s.lineTo(-0.94, 1.395);
        s.lineTo(0.24, 1.435);
        s.lineTo(0.985, 0.94);
        s.lineTo(-1.61, 0.94);
      },
      1.42,
      0.018,
      0.012,
      1,
      { yBase: 0.94, yTop: 1.48, amount: 0.16 },
    );
    group.add(new THREE.Mesh(frontRearGlassGeo, this.mats.carGlass));

    const sideGlassGeo = this.createSideProfileGeometry(
      'evo_sedan_side_glass_v2',
      (s) => {
        s.moveTo(-1.14, 0.98);
        s.lineTo(-0.84, 1.355);
        s.quadraticCurveTo(-0.32, 1.415, 0.16, 1.39);
        s.lineTo(0.76, 0.97);
        s.lineTo(-1.14, 0.97);
      },
      1.665,
      0.012,
      0.01,
      1,
      { yBase: 0.94, yTop: 1.48, amount: 0.16 },
    );
    group.add(new THREE.Mesh(sideGlassGeo, this.mats.carGlass));

    // Matte-black B-pillars, rear quarter window mullions, wing mirrors, fender vents & door handles
    for (const sx of [-1, 1]) {
      // Crisp vertical matte-black B-pillar standing cleanly proud of the tinted side glass
      const bPillar = this.box(0.036, 0.42, 0.115, this.mats.carTrimBlack, sx * 0.785, 1.19, -0.05, false, false);
      bPillar.rotation.z = sx * 0.25;
      group.add(bPillar);

      // Slim rear quarter-window vertical division bar
      const qBar = this.box(0.032, 0.36, 0.036, this.mats.carTrimBlack, sx * 0.785, 1.17, -0.78, false, false);
      qBar.rotation.z = sx * 0.25;
      group.add(qBar);

      // Lower matte-black rubber beltline weatherstrip molding along window sill
      group.add(
        this.box(0.025, 0.024, 1.94, this.mats.carTrimBlack, sx * 0.835, 0.975, -0.18, false, false),
      );

      // Wing mirror triangular black stalk + aerodynamic body-colored mirror cap + indicator line
      group.add(
        this.box(0.08, 0.08, 0.12, this.mats.carTrimBlack, sx * 0.86, 1.005, 0.56, false, false),
      );
      const mirrorCap = this.box(0.19, 0.095, 0.135, bodyMat, sx * 0.955, 1.035, 0.54, true, false);
      mirrorCap.rotation.y = sx * -0.18;
      group.add(mirrorCap);
      group.add(
        this.box(0.14, 0.018, 0.03, this.mats.carHeadlightLens, sx * 0.965, 1.035, 0.605, false, false),
      );

      // Flush body-colored front & rear door handles
      group.add(this.box(0.045, 0.038, 0.155, bodyMat, sx * 0.92, 0.87, 0.08, false, false));
      group.add(this.box(0.045, 0.038, 0.155, bodyMat, sx * 0.92, 0.88, -0.76, false, false));

      // Signature Evo X dark curved front fender gill vent right behind front wheel arch
      const fenderVent = this.box(0.028, 0.26, 0.08, this.mats.carTrimBlack, sx * 0.915, 0.58, 0.87, false, false);
      fenderVent.rotation.x = -0.34;
      group.add(fenderVent);
    }

    // Evo X hood intake vents (center NACA scoop + twin louver heat extractors)
    group.add(this.box(0.28, 0.024, 0.24, this.mats.carTrimBlack, 0, 0.872, 1.56, false, false));
    for (const hx of [-0.42, 0.42]) {
      const vent = this.box(0.22, 0.02, 0.28, this.mats.carTrimBlack, hx, 0.888, 1.36, false, false);
      vent.rotation.x = 0.09;
      group.add(vent);
    }

    // 4. Signature Lancer Evo X Shark-Nose "Jet-Fighter" Front Fascia (+Z)
    // Trapezoidal matte-black center grille tilted forward (+rotation.x) to match shark-nose rake!
    const grilleGeo = this.geometries.getOrCreate('evo_jet_grille_v2', () => {
      const s = new THREE.Shape();
      s.moveTo(-0.47, 0);
      s.lineTo(0.47, 0);
      s.lineTo(0.36, 0.46);
      s.lineTo(-0.36, 0.46);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false });
      g.translate(0, 0, -0.045);
      return g;
    });
    const grille = new THREE.Mesh(grilleGeo, this.mats.carTrimBlack);
    grille.position.set(0, 0.20, 2.20);
    grille.rotation.x = 0.14;
    group.add(grille);

    // Horizontal matte-black bumper crossbar across the middle of the jet-fighter mouth
    group.add(this.box(0.86, 0.11, 0.09, this.mats.darkSteel, 0, 0.465, 2.245, false, false));

    // Exposed brushed-aluminum intercooler core recessed inside lower intake mouth
    group.add(this.box(0.68, 0.18, 0.06, this.mats.trioAluminum, 0, 0.315, 2.23, false, false));
    for (const fy of [0.265, 0.315, 0.365]) {
      group.add(this.box(0.66, 0.014, 0.068, this.mats.alNoorSlateBand, 0, fy, 2.234, false, false));
    }

    // Chrome 3-diamond Mitsubishi-style center grille emblem in upper grille
    const badge = this.box(0.085, 0.085, 0.035, this.mats.chromeTrim, 0, 0.585, 2.285, false, false);
    badge.rotation.z = Math.PI / 4;
    group.add(badge);

    // Sharp angular swept-back headlights + recessed circular lower fog lamps
    for (const sx of [-1, 1]) {
      // Dark smoked headlight housing angled cleanly along the shark-nose corners
      const hlHousing = this.box(0.4, 0.12, 0.16, this.mats.carTrimBlack, sx * 0.64, 0.645, 2.18, false, false);
      hlHousing.rotation.y = sx * -0.24;
      hlHousing.rotation.z = sx * 0.06;
      group.add(hlHousing);

      // Bright xenon projector lens inside housing
      const hlLens = this.box(0.3, 0.085, 0.14, this.mats.carHeadlightLens, sx * 0.62, 0.645, 2.205, false, false);
      hlLens.rotation.y = sx * -0.24;
      hlLens.rotation.z = sx * 0.06;
      group.add(hlLens);

      // Warm amber outer turn-signal corner accent
      const amber = this.box(0.095, 0.082, 0.14, this.mats.carAmberSignal, sx * 0.80, 0.66, 2.11, false, false);
      amber.rotation.y = sx * -0.34;
      group.add(amber);

      // Recessed black lower fog-light pod & glowing round projector fog lamp
      group.add(this.box(0.28, 0.14, 0.09, this.mats.carTrimBlack, sx * 0.66, 0.335, 2.21, false, false));
      const fogLamp = new THREE.Mesh(
        this.geometries.cylinder(0.052, 0.052, 0.045, 12),
        this.mats.carHeadlightLens,
      );
      fogLamp.rotation.x = Math.PI / 2;
      fogLamp.position.set(sx * 0.68, 0.335, 2.245);
      group.add(fogLamp);
    }

    // 5. Muscular Rear Fascia: Sharp Taillights, Diffuser, Dual Chrome Exhaust, Plate & Evo Wing (-Z)
    for (const sx of [-1, 1]) {
      const tailHousing = this.box(0.44, 0.115, 0.12, this.mats.carTrimBlack, sx * 0.63, 0.86, -2.22, false, false);
      tailHousing.rotation.y = sx * 0.18;
      group.add(tailHousing);

      const tailRed = this.box(0.38, 0.084, 0.11, this.mats.carTaillightRed, sx * 0.62, 0.86, -2.235, false, false);
      tailRed.rotation.y = sx * 0.18;
      group.add(tailRed);

      // Dual round chrome exhaust tips protruding from rear diffuser
      const tip = new THREE.Mesh(
        this.geometries.cylinder(0.058, 0.058, 0.16, 12),
        this.mats.chromeTrim,
      );
      tip.rotation.x = Math.PI / 2;
      tip.position.set(sx * 0.56, 0.255, -2.22);
      group.add(tip);
    }

    // Matte-black rear diffuser + crisp white rear Dubai license plate
    group.add(this.box(1.5, 0.145, 0.12, this.mats.carTrimBlack, 0, 0.26, -2.22, false, false));
    group.add(this.box(0.46, 0.11, 0.03, this.mats.alNoorWhiteCladding, 0, 0.56, -2.255, false, false));

    // Signature Lancer Evo X Rear Wing Spoiler (or sleek lip spoiler on executive beige sedans)
    if (withEvoWing) {
      const wingEndplateGeo = this.createSideProfileGeometry(
        'evo_wing_endplate_v2',
        (s) => {
          s.moveTo(-2.14, 0.99);
          s.lineTo(-1.86, 1.00);
          s.lineTo(-1.94, 1.30);
          s.lineTo(-2.20, 1.28);
        },
        0.048,
        0.008,
        0.008,
        1,
      );
      for (const sx of [-1, 1]) {
        const plate = new THREE.Mesh(wingEndplateGeo, bodyMat);
        plate.position.x = sx * 0.69;
        plate.castShadow = true;
        group.add(plate);
      }
      const blade = this.box(1.42, 0.044, 0.24, bodyMat, 0, 1.26, -2.07, true, false);
      blade.rotation.x = 0.09;
      group.add(blade);
    } else {
      group.add(this.box(1.38, 0.046, 0.11, bodyMat, 0, 1.03, -2.14, false, false));
    }

    // 6. Four 18" 10-Spoke Gunmetal Alloy Wheels tucked flush inside the flared wheel arches
    const wheelTrackX = width / 2 - wheelW * 0.5;
    const wheelCoords: [number, number, boolean][] = [
      [-wheelTrackX, frontAxleZ, false],
      [wheelTrackX, frontAxleZ, true],
      [-wheelTrackX, rearAxleZ, false],
      [wheelTrackX, rearAxleZ, true],
    ];
    for (const [wx, wz, isRight] of wheelCoords) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    return group;
  }

  /**
   * Builds a sculpted modern Dubai SUV (Prado/Patrol proportions) facing +Z with real wheel arches,
   * flared fender eyebrows, tumblehome greenhouse, slatted grille, roof rails, side steps, and alloys.
   */
  private createSculptedSuv(bodyMat: THREE.Material): THREE.Group {
    const group = new THREE.Group();
    const width = 1.94;
    const length = 4.76;
    const frontAxleZ = 1.44;
    const rearAxleZ = -1.36;
    const wheelR = 0.39;
    const wheelW = 0.27;
    const archR = 0.465;

    const shadow = new THREE.Mesh(
      this.geometries.plane(width + 0.78, length + 0.85),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    // 1. Sculpted SUV lower hull with wheel-arch cutouts
    const lowerGeo = this.createSideProfileGeometry(
      'dubai_suv_lower_hull_v1',
      (s) => {
        s.moveTo(-2.28, 0.34);
        s.lineTo(-2.36, 0.48);
        s.lineTo(-2.36, 1.12);
        s.lineTo(0.95, 1.11);
        s.lineTo(1.78, 1.07);
        s.lineTo(2.26, 0.99);
        s.lineTo(2.38, 0.82);
        s.lineTo(2.36, 0.42);
        s.lineTo(2.24, 0.30);
        s.lineTo(frontAxleZ + archR, 0.29);
        s.absarc(frontAxleZ, wheelR, archR, -0.25, Math.PI + 0.25, false);
        s.lineTo(rearAxleZ + archR, 0.29);
        s.absarc(rearAxleZ, wheelR, archR, -0.25, Math.PI + 0.25, false);
        s.lineTo(-2.28, 0.34);
      },
      width - 0.04,
      0.055,
      0.04,
      2,
    );
    const lowerHull = new THREE.Mesh(lowerGeo, bodyMat);
    lowerHull.castShadow = true;
    lowerHull.receiveShadow = true;
    group.add(lowerHull);

    // Inner chassis core, front silver skid plate, fender flares & side running boards
    group.add(this.box(width - 0.54, 0.62, length - 0.46, this.mats.carTrimBlack, 0, 0.56, 0.02, false));
    group.add(this.box(1.16, 0.14, 0.24, this.mats.trioAluminum, 0, 0.31, 2.26, false));
    for (const sx of [-1, 1]) {
      for (const az of [frontAxleZ, rearAxleZ]) {
        const lip = this.createFenderArchLip(archR + 0.005, bodyMat);
        lip.position.set(sx * (width / 2 - 0.02), wheelR, az);
        group.add(lip);
      }
      group.add(this.box(0.16, 0.06, 1.9, this.mats.carTrimBlack, sx * (width / 2 + 0.02), 0.31, 0.04, false));
    }

    // 2. Tapered tall SUV greenhouse
    const cabinGeo = this.createSideProfileGeometry(
      'dubai_suv_cabin_v1',
      (s) => {
        s.moveTo(-2.26, 1.08);
        s.lineTo(-2.06, 1.79);
        s.lineTo(0.42, 1.80);
        s.lineTo(1.06, 1.09);
        s.lineTo(-2.26, 1.08);
      },
      1.78,
      0.05,
      0.035,
      2,
      { yBase: 1.08, yTop: 1.80, amount: 0.13 },
    );
    const cabin = new THREE.Mesh(cabinGeo, bodyMat);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    group.add(cabin);

    // Front/rear & side SUV tinted glass
    const frGlassGeo = this.createSideProfileGeometry(
      'dubai_suv_fr_glass_v1',
      (s) => {
        s.moveTo(-2.28, 1.12);
        s.lineTo(-2.085, 1.765);
        s.lineTo(0.44, 1.775);
        s.lineTo(1.085, 1.11);
        s.lineTo(-2.28, 1.11);
      },
      1.56,
      0.018,
      0.012,
      1,
      { yBase: 1.08, yTop: 1.80, amount: 0.13 },
    );
    group.add(new THREE.Mesh(frGlassGeo, this.mats.carGlass));

    const sideGlassGeo = this.createSideProfileGeometry(
      'dubai_suv_side_glass_v1',
      (s) => {
        s.moveTo(-2.02, 1.14);
        s.lineTo(-1.88, 1.71);
        s.lineTo(0.36, 1.72);
        s.lineTo(0.84, 1.13);
        s.lineTo(-2.02, 1.13);
      },
      1.805,
      0.012,
      0.01,
      1,
      { yBase: 1.08, yTop: 1.80, amount: 0.13 },
    );
    group.add(new THREE.Mesh(sideGlassGeo, this.mats.carGlass));

    // Roof rails, proud B/C pillars, mirrors & chrome door handles
    for (const sx of [-1, 1]) {
      group.add(this.box(0.055, 0.065, 2.25, this.mats.trioAluminum, sx * 0.68, 1.855, -0.82, false));
      const bPillar = this.box(0.04, 0.6, 0.115, this.mats.carTrimBlack, sx * 0.87, 1.43, -0.05, false, false);
      bPillar.rotation.z = sx * 0.16;
      group.add(bPillar);
      const cPillar = this.box(0.04, 0.6, 0.125, this.mats.carTrimBlack, sx * 0.87, 1.43, -1.08, false, false);
      cPillar.rotation.z = sx * 0.16;
      group.add(cPillar);

      group.add(this.box(0.18, 0.12, 0.13, bodyMat, sx * 1.02, 1.2, 0.64, true, false));
      group.add(this.box(0.04, 0.04, 0.16, this.mats.chromeTrim, sx * 0.96, 1.0, 0.1, false, false));
      group.add(this.box(0.04, 0.04, 0.16, this.mats.chromeTrim, sx * 0.96, 1.0, -0.88, false, false));
    }

    // Slatted chrome SUV grille, headlights, fog lamps & taillights
    group.add(this.box(1.06, 0.34, 0.08, this.mats.carTrimBlack, 0, 0.78, 2.365, false, false));
    for (const gy of [0.68, 0.78, 0.88]) {
      group.add(this.box(1.02, 0.028, 0.1, this.mats.chromeTrim, 0, gy, 2.37, false, false));
    }
    for (const sx of [-1, 1]) {
      group.add(this.box(0.36, 0.16, 0.12, this.mats.carHeadlightLens, sx * 0.72, 0.84, 2.34, false, false));
      group.add(this.box(0.12, 0.1, 0.06, this.mats.carHeadlightLens, sx * 0.72, 0.48, 2.36, false, false));
      group.add(this.box(0.22, 0.42, 0.1, this.mats.carTaillightRed, sx * 0.79, 0.92, -2.35, false, false));
    }
    group.add(this.box(0.46, 0.11, 0.03, this.mats.alNoorWhiteCladding, -0.45, 0.68, -2.37, false, false));

    // Rear-mounted full-size spare tire & painted cover
    const spare = new THREE.Mesh(
      this.geometries.cylinder(0.39, 0.39, 0.25, 18),
      this.mats.tireRubber,
    );
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0.22, 0.96, -2.47);
    group.add(spare);
    const cover = new THREE.Mesh(
      this.geometries.cylinder(0.33, 0.33, 0.27, 18),
      bodyMat,
    );
    cover.rotation.x = Math.PI / 2;
    cover.position.set(0.22, 0.96, -2.48);
    group.add(cover);

    // 4 High-detail alloy wheels
    const wheelTrackX = width / 2 - wheelW * 0.48;
    for (const [wx, wz, isRight] of [
      [-wheelTrackX, frontAxleZ, false],
      [wheelTrackX, frontAxleZ, true],
      [-wheelTrackX, rearAxleZ, false],
      [wheelTrackX, rearAxleZ, true],
    ] as [number, number, boolean][]) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    return group;
  }

  createVehicle(variant: VehicleVariant): THREE.Group {
    const isSuv = variant === 'suv_white' || variant === 'suv_maroon';
    const bodyMat =
      variant === 'suv_white' || variant === 'sedan_white'
        ? this.mats.carWhite
        : variant === 'suv_maroon'
          ? this.mats.carMaroon
          : variant === 'sedan_silver'
            ? this.mats.carSilver
            : variant === 'sedan_charcoal'
              ? this.mats.carCharcoal
              : this.mats.carBeige;

    if (isSuv) {
      return this.createSculptedSuv(bodyMat);
    }

    // Sporty Lancer Evo X rear wing on white, silver, and charcoal sedans; clean lip spoiler on beige
    const withEvoWing = variant !== 'sedan_beige';
    return this.createSportSedan(bodyMat, withEvoWing);
  }

  createDeliveryBikeCluster(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DeliveryMotorbikesAndVehicles';

    const wheelGeo = this.geometries.cylinder(0.28, 0.28, 0.12, 14);
    const rimGeo = this.geometries.cylinder(0.18, 0.18, 0.13, 10);

    for (let i = 0; i < 6; i++) {
      const bike = new THREE.Group();
      bike.position.set(0.2 * (i % 2 === 0 ? 1 : -1), 0, -5.2 + i * 1.45);
      bike.rotation.y = -0.35;

      for (const wz of [0.62, -0.58]) {
        const tire = new THREE.Mesh(wheelGeo, this.mats.tireRubber);
        tire.rotation.z = Math.PI / 2;
        tire.position.set(0, 0.28, wz);
        bike.add(tire);
        const rim = new THREE.Mesh(rimGeo, this.mats.carAlloyGunmetal);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(0, 0.28, wz);
        bike.add(rim);
      }

      bike.add(this.box(0.32, 0.44, 1.28, this.mats.darkSteel, 0, 0.62, 0));
      bike.add(this.box(0.22, 0.16, 0.14, this.mats.carHeadlightLens, 0, 0.88, 0.56, false));
      bike.add(this.box(0.68, 0.06, 0.08, this.mats.chromeTrim, 0, 1.02, 0.48));
      const boxMat = i % 3 === 1 ? this.mats.deliveryBoxGreen : this.mats.deliveryBoxYellow;
      bike.add(this.box(0.48, 0.48, 0.48, boxMat, 0, 1.05, -0.52));

      group.add(bike);
    }

    const sedan = this.createVehicle('sedan_charcoal');
    sedan.position.set(-1.3, 0, -9.2);
    sedan.rotation.y = -0.08;
    group.add(sedan);

    return group;
  }

  createHiAceVan(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'WhiteHiAceMinivan';

    const w = 1.92;
    const len = 5.1;
    const frontAxleZ = 1.62;
    const rearAxleZ = -1.52;
    const wheelR = 0.355;
    const wheelW = 0.24;
    const archR = 0.42;

    const shadow = new THREE.Mesh(
      this.geometries.plane(w + 0.75, len + 0.8),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    // Sculpted sloped-nose HiAce body with wheel-arch cutouts
    const vanHullGeo = this.createSideProfileGeometry(
      'dubai_hiace_hull_v1',
      (s) => {
        s.moveTo(-2.5, 0.28);
        s.lineTo(-2.54, 1.25);
        s.lineTo(-2.42, 2.08);
        s.lineTo(1.52, 2.08);
        s.lineTo(2.22, 1.32);
        s.lineTo(2.54, 1.12);
        s.lineTo(2.55, 0.34);
        s.lineTo(2.42, 0.26);
        s.lineTo(frontAxleZ + archR, 0.25);
        s.absarc(frontAxleZ, wheelR, archR, -0.25, Math.PI + 0.25, false);
        s.lineTo(rearAxleZ + archR, 0.25);
        s.absarc(rearAxleZ, wheelR, archR, -0.25, Math.PI + 0.25, false);
        s.lineTo(-2.5, 0.28);
      },
      w - 0.04,
      0.05,
      0.04,
      2,
    );
    const hull = new THREE.Mesh(vanHullGeo, this.mats.carWhite);
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    group.add(this.box(w - 0.5, 0.6, len - 0.5, this.mats.carTrimBlack, 0, 0.52, 0, false));

    // Sloped front windshield + flush side passenger windows with black B/C/D pillar dividers + rear glass
    const ws = this.box(w - 0.26, 0.82, 0.08, this.mats.carGlass, 0, 1.66, 1.88, false);
    ws.rotation.x = -0.68;
    group.add(ws);
    group.add(this.box(w - 0.01, 0.62, len - 1.35, this.mats.carGlass, 0, 1.62, -0.42, false));
    for (const pz of [0.82, -0.45, -1.62]) {
      group.add(this.box(w + 0.015, 0.64, 0.09, this.mats.carTrimBlack, 0, 1.62, pz, false, false));
    }
    group.add(this.box(w - 0.26, 0.64, 0.08, this.mats.carGlass, 0, 1.64, -2.47, false));

    // Wing mirrors, chrome grille, bumper, sliding door rail, headlights & vertical taillights
    for (const sx of [-1, 1]) {
      group.add(this.box(0.14, 0.22, 0.1, this.mats.carTrimBlack, sx * 1.04, 1.38, 1.95, false));
      group.add(this.box(0.03, 0.035, 1.8, this.mats.carTrimBlack, sx * 0.965, 1.24, -0.9, false, false));
      group.add(this.box(0.32, 0.2, 0.1, this.mats.carHeadlightLens, sx * 0.68, 0.96, 2.53, false));
      group.add(this.box(0.22, 0.52, 0.08, this.mats.carTaillightRed, sx * 0.76, 1.05, -2.53, false));
    }
    group.add(this.box(w * 0.56, 0.26, 0.08, this.mats.carTrimBlack, 0, 0.88, 2.54, false));
    group.add(this.box(w * 0.52, 0.04, 0.1, this.mats.chromeTrim, 0, 0.92, 2.55, false));
    group.add(this.box(w + 0.02, 0.24, 0.18, this.mats.carTrimBlack, 0, 0.42, 2.5, false));

    const wheelTrackX = w / 2 - wheelW * 0.52;
    for (const [wx, wz, isRight] of [
      [-wheelTrackX, frontAxleZ, false],
      [wheelTrackX, frontAxleZ, true],
      [-wheelTrackX, rearAxleZ, false],
      [wheelTrackX, rearAxleZ, true],
    ] as [number, number, boolean][]) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    return group;
  }

  createFlatbedPickup(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'WhiteUtilityFlatbed';

    const w = 1.86;
    const len = 4.9;
    const wheelR = 0.345;
    const wheelW = 0.24;

    const shadow = new THREE.Mesh(
      this.geometries.plane(w + 0.65, len + 0.65),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    // Sculpted sloped-windshield cab
    const cabGeo = this.createSideProfileGeometry(
      'dubai_pickup_cab_v1',
      (s) => {
        s.moveTo(0.58, 0.42);
        s.lineTo(0.58, 1.92);
        s.lineTo(1.72, 1.92);
        s.lineTo(2.26, 1.18);
        s.lineTo(2.38, 0.96);
        s.lineTo(2.38, 0.38);
        s.lineTo(1.94, 0.38);
        s.absarc(1.55, wheelR, 0.41, 0, Math.PI, false);
        s.lineTo(0.58, 0.42);
      },
      w - 0.06,
      0.04,
      0.03,
      2,
    );
    const cab = new THREE.Mesh(cabGeo, this.mats.carWhite);
    cab.castShadow = true;
    cab.receiveShadow = true;
    group.add(cab);

    const ws = this.box(w - 0.24, 0.72, 0.08, this.mats.carGlass, 0, 1.54, 2.0, false);
    ws.rotation.x = -0.56;
    group.add(ws);
    group.add(this.box(w - 0.04, 0.56, 0.95, this.mats.carGlass, 0, 1.54, 1.24, false));
    group.add(this.box(w * 0.56, 0.22, 0.08, this.mats.carTrimBlack, 0, 0.86, 2.38, false));
    for (const sx of [-1, 1]) {
      group.add(this.box(0.28, 0.16, 0.08, this.mats.carHeadlightLens, sx * 0.64, 0.88, 2.37, false));
      group.add(this.box(0.14, 0.22, 0.08, this.mats.carTrimBlack, sx * 0.98, 1.38, 1.82, false));
    }

    // Chassis rails + flatbed cargo deck + drop-sides
    group.add(this.box(w - 0.56, 0.28, 3.2, this.mats.carTrimBlack, 0, 0.62, -0.82, false));
    group.add(this.box(w + 0.04, 0.18, 3.05, this.mats.alNoorSlateBand, 0, 0.88, -0.95));
    group.add(this.box(0.08, 0.44, 3.05, this.mats.carWhite, -w / 2, 1.18, -0.95));
    group.add(this.box(0.08, 0.44, 3.05, this.mats.carWhite, w / 2, 1.18, -0.95));
    group.add(this.box(w, 0.44, 0.08, this.mats.carWhite, 0, 1.18, -2.44));
    for (const sx of [-1, 1]) {
      group.add(this.box(0.24, 0.12, 0.06, this.mats.carTaillightRed, sx * 0.68, 0.72, -2.44, false));
    }

    const wheelTrackX = w / 2 - wheelW * 0.52;
    for (const [wx, wz, isRight] of [
      [-wheelTrackX, 1.55, false],
      [wheelTrackX, 1.55, true],
      [-wheelTrackX, -1.35, false],
      [wheelTrackX, -1.35, true],
    ] as [number, number, boolean][]) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    return group;
  }

  /**
   * Builds an iconic Dubai RTA Taxi (sand-cream sculpted sedan with crimson red roof cap
   * and glowing golden-amber TAXI roof beacon). Grounded at y = 0, facing +Z.
   */
  createDubaiTaxi(): THREE.Group {
    const group = this.createSportSedan(this.mats.carBeige, false);
    group.name = 'DubaiRtaTaxi';

    // Iconic Dubai Taxi Corporation crimson red roof cap
    group.add(this.box(1.36, 0.065, 1.56, this.mats.barrierRed, 0, 1.435, -0.16, true, true));
    // Subtle crimson lower body trim accent on left & right doors
    for (const sx of [-1, 1]) {
      group.add(this.box(0.03, 0.08, 2.35, this.mats.barrierRed, sx * 0.945, 0.62, -0.05, false, false));
    }
    // Roof TAXI light base & glowing amber-yellow beacon housing
    group.add(this.box(0.56, 0.045, 0.22, this.mats.carTrimBlack, 0, 1.48, 0.06, false, false));
    group.add(this.box(0.5, 0.125, 0.18, this.mats.carAmberSignal, 0, 1.555, 0.06, false, false));

    return group;
  }

  /**
   * Builds an iconic Dubai RTA red-and-white low-floor city bus (~11.2m × 2.55m × 3.12m)
   * with panoramic tinted windows, roof HVAC pod, amber LED front destination matrix,
   * side mirrors, and spinning heavy-duty wheels. Grounded at y = 0, facing +Z.
   */
  createRtaBus(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DubaiRtaCityBus';

    const w = 2.55;
    const len = 11.2;
    const frontAxleZ = 3.25;
    const rearAxleZ = -2.85;
    const wheelR = 0.5;
    const wheelW = 0.34;
    const archR = 0.59;

    // Grounded contact shadow directly beneath bus chassis
    const shadow = new THREE.Mesh(
      this.geometries.plane(w + 0.9, len + 0.9),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);

    // 1. Main white low-floor aerodynamic bus body with front & rear wheel arch cutouts
    const busHullGeo = this.createSideProfileGeometry(
      'dubai_rta_bus_hull_v1',
      (s) => {
        s.moveTo(-5.55, 0.34);
        s.lineTo(-5.58, 2.86);
        s.lineTo(-5.36, 3.04);
        s.lineTo(5.12, 3.04);
        s.lineTo(5.46, 2.74);
        s.lineTo(5.58, 1.38);
        s.lineTo(5.56, 0.38);
        s.lineTo(5.32, 0.3);
        s.lineTo(frontAxleZ + archR, 0.3);
        s.absarc(frontAxleZ, wheelR, archR, -0.22, Math.PI + 0.22, false);
        s.lineTo(rearAxleZ + archR, 0.3);
        s.absarc(rearAxleZ, wheelR, archR, -0.22, Math.PI + 0.22, false);
        s.lineTo(-5.55, 0.34);
      },
      w - 0.04,
      0.06,
      0.045,
      2,
    );
    const hull = new THREE.Mesh(busHullGeo, this.mats.carWhite);
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    // 2. Dark recessed underbody chassis & wheel-well backing
    group.add(this.box(w - 0.58, 0.62, len - 0.7, this.mats.carTrimBlack, 0, 0.62, 0, false, false));

    // 3. Iconic Dubai RTA crimson livery: rear wrap, bold upper-rear diagonal accent, front bumper band & side stripe
    group.add(this.box(w + 0.02, 2.48, 2.35, this.mats.barrierRed, 0, 1.62, -4.42, true, true));
    group.add(this.box(w + 0.03, 0.44, 1.65, this.mats.barrierRed, 0, 2.74, -2.65, false, false));
    group.add(this.box(w + 0.03, 0.38, 6.2, this.mats.barrierRed, 0, 0.74, 0.15, false, false));
    group.add(this.box(w + 0.03, 0.32, 0.92, this.mats.barrierRed, 0, 0.62, 5.14, false, false));
    // Crisp RTA roof-edge crimson accent band
    group.add(this.box(w + 0.02, 0.16, len - 0.5, this.mats.barrierRed, 0, 2.93, -0.05, false, false));

    // 4. Panoramic dark-tinted side window band & structural mullions
    group.add(this.box(w + 0.025, 1.18, 7.65, this.mats.carGlass, 0, 1.98, 0.55, false, false));
    for (const pz of [4.1, 2.6, 1.1, -0.4, -1.9, -3.2]) {
      group.add(this.box(w + 0.045, 1.22, 0.1, this.mats.carTrimBlack, 0, 1.98, pz, false, false));
    }

    // Dual right-side passenger boarding doors (curbside +X in +Z facing coordinates)
    for (const dz of [4.45, 0.35]) {
      group.add(this.box(0.04, 2.02, 1.12, this.mats.carGlass, w * 0.5 + 0.015, 1.56, dz, false, false));
      group.add(this.box(0.055, 2.04, 0.06, this.mats.carTrimBlack, w * 0.5 + 0.018, 1.56, dz, false, false));
    }

    // 5. Full-height panoramic front windshield + amber LED route header (`F21 AL NAHDA`)
    const frontGlass = this.box(w - 0.24, 1.55, 0.08, this.mats.carGlass, 0, 1.98, 5.49, false, false);
    frontGlass.rotation.x = -0.08;
    group.add(frontGlass);
    // Dark LED route matrix recess + glowing amber route bar
    group.add(this.box(w - 0.42, 0.34, 0.08, this.mats.carTrimBlack, 0, 2.64, 5.44, false, false));
    group.add(this.box(1.62, 0.17, 0.09, this.mats.carAmberSignal, 0, 2.64, 5.46, false, false));
    // Side route LED indicator on curbside
    group.add(this.box(0.05, 0.16, 0.68, this.mats.carAmberSignal, w * 0.5 + 0.02, 2.42, 3.65, false, false));

    // 6. Roof-mounted streamlined A/C HVAC unit
    group.add(this.box(1.88, 0.28, 4.9, this.mats.carWhite, 0, 3.16, -0.35, true, true));
    group.add(this.box(1.92, 0.08, 4.75, this.mats.carTrimBlack, 0, 3.07, -0.35, false, false));
    group.add(this.box(1.42, 0.05, 3.8, this.mats.carAlloyGunmetal, 0, 3.31, -0.35, false, false));

    // 7. Front bumper, grille, headlights, tall vertical rear brake/taillight clusters & wing mirrors
    group.add(this.box(w + 0.04, 0.34, 0.22, this.mats.carTrimBlack, 0, 0.48, 5.52, false, false));
    group.add(this.box(1.42, 0.22, 0.08, this.mats.carTrimBlack, 0, 0.96, 5.56, false, false));
    group.add(this.box(w - 0.48, 0.48, 0.08, this.mats.carTrimBlack, 0, 1.02, -5.58, false, false));
    for (const sx of [-1, 1]) {
      // Headlights & amber turn corners
      group.add(this.box(0.38, 0.22, 0.1, this.mats.carHeadlightLens, sx * 0.92, 0.88, 5.55, false, false));
      group.add(this.box(0.14, 0.2, 0.1, this.mats.carAmberSignal, sx * 1.18, 0.88, 5.53, false, false));
      // Tall vertical rear taillights
      group.add(this.box(0.24, 0.68, 0.09, this.mats.carTaillightRed, sx * 1.04, 1.24, -5.58, false, false));
      // Forward-mounted bus wing mirrors on stalks
      group.add(this.box(0.18, 0.05, 0.34, this.mats.carTrimBlack, sx * (w * 0.5 + 0.14), 2.34, 5.38, false, false));
      group.add(this.box(0.14, 0.42, 0.12, this.mats.carTrimBlack, sx * (w * 0.5 + 0.22), 2.12, 5.52, false, false));
    }

    // 8. Heavy-duty front & rear bus wheels
    const wheelTrackX = w / 2 - wheelW * 0.52;
    for (const [wx, wz, isRight] of [
      [-wheelTrackX, frontAxleZ, false],
      [wheelTrackX, frontAxleZ, true],
      [-wheelTrackX, rearAxleZ, false],
      [wheelTrackX, rearAxleZ, true],
    ] as [number, number, boolean][]) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    return group;
  }
}
