import * as THREE from 'three';
import type { TempleRoadPlotPlacement } from './templeRoadCorridor';

export interface TempleRoadSignSpec {
  width: number;
  height: number;
  bg: string;
  border?: string;
  title: string;
  titleColor: string;
  subtitle?: string;
  subtitleColor?: string;
  accentBar?: { color: string; heightRatio: number; position: 'top' | 'bottom' | 'left' };
  fontSize?: number;
  subFontSize?: number;
  nightGlow?: number;
}

export interface TempleRoadWestBuilderKit {
  M: Record<string, THREE.MeshStandardMaterial>;
  blueCurtainGlass: THREE.MeshStandardMaterial;
  warmShopGlass: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  unitBox: THREE.BufferGeometry;
  unitCyl: THREE.BufferGeometry;
  unitCone: THREE.BufferGeometry;
  unitSphere: THREE.BufferGeometry;
  unitDodeca: THREE.BufferGeometry;
  addBox: (
    g: THREE.Group,
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow?: boolean,
  ) => THREE.Mesh;
  addCyl: (
    g: THREE.Group,
    r: number,
    h: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => THREE.Mesh;
  addHipRoof: (
    g: THREE.Group,
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => THREE.Mesh;
  addPalm: (g: THREE.Group, x: number, z: number, height?: number, leanX?: number) => void;
  addShadeTree: (
    g: THREE.Group,
    x: number,
    z: number,
    trunkH?: number,
    canopyW?: number,
    canopyH?: number,
    leafMat?: THREE.MeshStandardMaterial,
  ) => void;
  addSign: (
    g: THREE.Group,
    w: number,
    h: number,
    spec: TempleRoadSignSpec,
    x: number,
    y: number,
    z: number,
    rotY?: number,
  ) => THREE.Mesh;
  addGroundedPad: (
    g: THREE.Group,
    w: number,
    d: number,
    topMat: THREE.Material,
    extendTowardRoad?: number,
  ) => void;
}

/**
 * Populates a single WEST-side plot along Ettumanoor's Mahadeva Temple Road.
 *
 * Local coordinate convention for West-side buildings (facing East onto Temple Road):
 * - local +Z: front facade facing EAST onto Temple Road (text reads L->R from the road)
 * - local -Z: deeper WEST into the plot
 * - local -X: SOUTH (viewer's LEFT when standing on Temple Road looking West)
 * - local +X: NORTH (viewer's RIGHT when standing on Temple Road looking West)
 */
export function populateTempleRoadWestPlot(
  g: THREE.Group,
  plot: TempleRoadPlotPlacement,
  kit: TempleRoadWestBuilderKit,
): void {
  const {
    M,
    blueCurtainGlass,
    warmShopGlass,
    lampGlow,
    unitBox,
    unitCyl,
    unitCone,
    unitSphere,
    unitDodeca,
    addBox,
    addCyl,
    addHipRoof,
    addPalm,
    addShadeTree,
    addSign,
    addGroundedPad,
  } = kit;

  const W = plot.widthAlongRoad;
  const D = plot.depthEast;
  const frontZ = D * 0.5;

  const addKeralaAuto = (x: number, z: number, yaw = 0.08) => {
    const autoG = new THREE.Group();
    autoG.position.set(x, 0.08, z);
    autoG.rotation.y = yaw;
    addBox(autoG, 2.35, 0.92, 1.32, M.steelDark, 0, 0.65, 0);
    addBox(autoG, 2.38, 0.36, 1.35, M.autoYellow, 0, 0.42, 0);
    addBox(autoG, 0.85, 0.82, 1.24, M.autoYellow, 0.82, 0.82, 0);
    addBox(autoG, 2.15, 0.68, 1.26, M.steelDark, -0.1, 1.42, 0);
    g.add(autoG);
  };

  switch (plot.kind) {
    case 'west_temple_parking_plaza': {
      addGroundedPad(g, W, D, M.concreteGrey, 1.5);
      // Ornamental white & dark-grey perforated Temple Parking Plaza parapet wall along front
      addBox(g, W * 0.72, 1.15, 0.42, M.whitePlaster, -W * 0.12, 0.58, frontZ - 0.5);
      for (let px = -W * 0.46; px <= W * 0.24; px += 2.6) {
        addBox(g, 0.45, 1.3, 0.52, M.charcoalClad, px, 0.65, frontZ - 0.5);
      }
      // Tall temple parking floodlight mast
      addCyl(g, 0.12, 11.5, M.metallicGrey, 0.5, 5.75, frontZ - 1.2);
      addBox(g, 1.6, 0.35, 0.6, M.steelDark, 0.5, 11.4, frontZ - 1.2);
      const lamp = new THREE.Mesh(unitSphere, lampGlow);
      lamp.scale.set(0.55, 0.3, 0.55);
      lamp.position.set(0.5, 11.2, frontZ - 1.2);
      g.add(lamp);

      // Vibrant Gold & Crimson Temple Festival Hoarding (തിരുവുത്സവം · ദേശതാലപ്പൊലി)
      addBox(g, 0.16, 4.4, 0.16, M.steelDark, -1.6, 2.2, frontZ - 0.8);
      addBox(g, 0.16, 4.4, 0.16, M.steelDark, 1.2, 2.2, frontZ - 0.8);
      addSign(
        g,
        3.2,
        3.6,
        {
          width: 280,
          height: 320,
          bg: '#fde047',
          border: '#b91c1c',
          accentBar: { color: '#991b1b', heightRatio: 0.28, position: 'bottom' },
          title: 'തിരുവുത്സവം',
          subtitle: 'ദേശതാലപ്പൊലി · PARKING',
          titleColor: '#991b1b',
          subtitleColor: '#fef08a',
          fontSize: 38,
          subFontSize: 20,
        },
        -0.2,
        3.9,
        frontZ - 0.65,
      );

      // Large spreading corner shade tree + parked pilgrim cars/bus + background tiled house
      addShadeTree(g, -W * 0.34, frontZ - 2.4, 4.4, 9.2, 4.8, M.rainTreeLeaf);
      addBox(g, 4.2, 1.4, 1.85, M.whitePlaster, 2.2, 0.8, -0.5);
      addBox(g, 6.2, 2.4, 2.2, M.offWhite, -2.5, 1.3, -2.2);
      addBox(g, 8.6, 5.8, 6.2, M.whitePlaster, 1.2, 2.9, -D * 0.36);
      addHipRoof(g, 9.8, 2.6, 7.2, M.terracottaRoof, 1.2, 7.1, -D * 0.36);
      addPalm(g, W * 0.36, -D * 0.32, 12.2, 0.06);
      break;
    }

    case 'west_bhadra_kalari_bazaar': {
      addGroundedPad(g, W, D, M.concreteGrey, 1.5);
      const bW = W - 0.5;
      const bD = D - 1.6;
      const bZ = -0.5;
      // 1-Story lively Kerala temple-bazaar row with slanted corrugated tin overhang
      addBox(g, bW, 4.1, bD, M.offWhite, 0, 2.05, bZ);
      const tinOverhang = addBox(g, bW + 0.4, 0.18, 2.2, M.tinRoof, 0, 3.6, bZ + bD * 0.5 + 0.95);
      tinOverhang.rotation.x = 0.2;
      addBox(g, bW * 0.92, 2.75, 0.2, warmShopGlass, 0, 1.45, bZ + bD * 0.5 + 0.06, false);

      // 4 Distinct Temple-Bazaar Shops South(-X) -> North(+X):
      // Easy World -> Bhadra Gift House -> Kalari Ayurveda -> LIC Customer Care
      const seg = bW / 4;
      const signZ = bZ + bD * 0.5 + 2.05;
      addSign(
        g,
        seg - 0.2,
        1.25,
        {
          width: 320,
          height: 104,
          bg: '#fefce8',
          border: '#1d4ed8',
          accentBar: { color: '#facc15', heightRatio: 0.22, position: 'top' },
          title: 'EASY WORLD',
          subtitle: 'MANPOWER & TRAVELS',
          titleColor: '#1e3a8a',
          subtitleColor: '#dc2626',
          fontSize: 34,
          subFontSize: 16,
        },
        -seg * 1.5,
        3.95,
        signZ,
      );
      // Taller vibrant Teal & Red Bhadra Gift House centerpiece board
      addSign(
        g,
        seg * 1.15,
        1.65,
        {
          width: 448,
          height: 140,
          bg: '#0891b2',
          border: '#dc2626',
          accentBar: { color: '#dc2626', heightRatio: 0.24, position: 'bottom' },
          title: 'ഭദ്രാ ഗിഫ്റ്റ് ഹൗസ്',
          subtitle: 'BHADRA GIFT & POOJA PALACE',
          titleColor: '#fef08a',
          subtitleColor: '#ffffff',
          fontSize: 38,
          subFontSize: 18,
          nightGlow: 0.95,
        },
        -seg * 0.45,
        4.15,
        signZ + 0.06,
      );
      addSign(
        g,
        seg * 0.95,
        1.3,
        {
          width: 384,
          height: 112,
          bg: '#ffffff',
          border: '#15803d',
          accentBar: { color: '#15803d', heightRatio: 0.24, position: 'bottom' },
          title: 'കളരി ആയുർവേദ ക്ലിനിക്ക്',
          subtitle: 'KALARI AYURVEDA CLINIC',
          titleColor: '#b91c1c',
          subtitleColor: '#ffffff',
          fontSize: 28,
          subFontSize: 18,
        },
        seg * 0.58,
        3.95,
        signZ,
      );
      addSign(
        g,
        seg * 0.88,
        1.25,
        {
          width: 320,
          height: 104,
          bg: '#f8fafc',
          border: '#1e3a8a',
          accentBar: { color: '#0284c7', heightRatio: 0.22, position: 'top' },
          title: 'LIC CARE & POSTAL',
          subtitle: 'PREMIUM POINT',
          titleColor: '#1e3a8a',
          subtitleColor: '#374151',
          fontSize: 28,
          subFontSize: 17,
        },
        seg * 1.5,
        3.95,
        signZ,
      );
      // Hanging colorful festival garlands/umbrellas display under Bhadra awning
      for (const gx of [-seg * 0.8, -seg * 0.45, -seg * 0.1]) {
        addBox(g, 0.35, 0.85, 0.35, M.crimsonBand, gx, 2.7, bZ + bD * 0.5 + 1.15);
      }
      break;
    }

    case 'west_axis_bank': {
      addGroundedPad(g, W, D, M.interlockRed, 1.8);
      const bW = W - 0.5;
      const bD = D - 1.2;
      const bZ = -0.35;

      // 3-Story Sleek Charcoal-Grey & Full Blue-Reflective Glass Curtain Wall Building
      addBox(g, bW, 11.4, bD, M.charcoalClad, 0, 5.7, bZ);
      // Crisp White-Paneled Triangular Gable Pediment Crown (distinctive Axis Bank silhouette)
      const gable = new THREE.Mesh(unitCone, M.whitePlaster);
      gable.rotation.y = Math.PI / 4;
      gable.scale.set(bW * 0.86, 2.5, bD * 0.86);
      gable.position.set(0, 12.6, bZ);
      gable.castShadow = true;
      g.add(gable);
      addBox(g, bW + 0.35, 0.45, bD + 0.35, M.metallicGrey, 0, 11.55, bZ);

      // Full-Width Blue Reflective Glass Curtain Facade on Floors 2 & 3
      addBox(g, bW * 0.9, 2.7, 0.26, blueCurtainGlass, 0, 5.85, bZ + bD * 0.5 + 0.08, false);
      addBox(g, bW * 0.9, 2.75, 0.26, blueCurtainGlass, 0, 9.45, bZ + bD * 0.5 + 0.08, false);
      for (let mx = -bW * 0.42; mx <= bW * 0.42; mx += 2.2) {
        addBox(g, 0.12, 6.4, 0.32, M.steelDark, mx, 7.65, bZ + bD * 0.5 + 0.1, false);
      }

      // Ground-floor recessed glass banking hall + Sree Parvathy right bay
      addBox(g, bW * 0.88, 3.1, 0.22, warmShopGlass, 0, 1.6, bZ + bD * 0.5 - 0.1, false);

      // Signature Burgundy/Maroon AXIS BANK Fascia (South/Left 62%) + Sree Parvathy (North/Right 34%)
      addBox(g, bW * 0.62, 1.25, 1.2, M.axisBurgundy, -bW * 0.18, 3.65, bZ + bD * 0.5 + 0.55);
      addSign(
        g,
        bW * 0.6,
        1.1,
        {
          width: 512,
          height: 112,
          bg: '#881337',
          title: 'AXIS BANK',
          subtitle: 'ആക്സിസ് ബാങ്ക് · 24x7 ATM',
          titleColor: '#ffffff',
          subtitleColor: '#fecdd3',
          fontSize: 48,
          subFontSize: 20,
          nightGlow: 1.0,
        },
        -bW * 0.18,
        3.65,
        bZ + bD * 0.5 + 1.18,
      );
      addSign(
        g,
        bW * 0.32,
        1.05,
        {
          width: 280,
          height: 96,
          bg: '#fef9c3',
          border: '#15803d',
          title: 'SREE PARVATHY',
          titleColor: '#166534',
          fontSize: 26,
        },
        bW * 0.32,
        3.6,
        bZ + bD * 0.5 + 0.16,
      );

      // Mid-spandrel RAYO ACADEMY / MANISH WARRIER blue-white strip + top dance academy board
      addSign(
        g,
        bW * 0.86,
        0.95,
        {
          width: 640,
          height: 84,
          bg: '#0f766e',
          border: '#ffffff',
          title: 'MANISH WARRIER · RAYO ACADEMY',
          subtitle: 'OET · IELTS · SPOKEN ENGLISH',
          titleColor: '#ffffff',
          subtitleColor: '#ccfbf1',
          fontSize: 26,
          subFontSize: 16,
        },
        0,
        7.65,
        bZ + bD * 0.5 + 0.2,
      );
      addSign(
        g,
        bW * 0.42,
        1.55,
        {
          width: 320,
          height: 128,
          bg: '#991b1b',
          border: '#fde047',
          title: 'നൃത്തവിദ്യാലയം',
          subtitle: 'DANCE ACADEMY',
          titleColor: '#fef08a',
          subtitleColor: '#ffffff',
          fontSize: 32,
          subFontSize: 18,
        },
        -bW * 0.18,
        10.2,
        bZ + bD * 0.5 + 0.24,
      );
      break;
    }

    case 'west_lic_ksfe_jeevan': {
      addGroundedPad(g, W, D, M.interlockRed, 1.8);
      const bW = W - 0.5;
      const bD = D - 1.4;
      const bZ = -0.35;

      // 3-Story Crisp White Arched-Window Commercial Building
      addBox(g, bW, 11.0, bD, M.whitePlaster, 0, 5.5, bZ);
      // Horizontal crisp white balcony slabs & dark-blue trimmed parapets
      for (const fy of [3.7, 7.3, 11.1]) {
        addBox(g, bW + 0.45, 0.35, bD + 1.1, M.whitePlaster, 0, fy, bZ + 0.35);
      }
      addBox(g, bW + 0.35, 0.95, 0.18, M.whitePlaster, 0, 4.35, bZ + bD * 0.5 + 0.8);
      addBox(g, bW + 0.35, 0.95, 0.18, M.whitePlaster, 0, 7.95, bZ + bD * 0.5 + 0.8);
      addBox(g, bW + 0.35, 1.05, bD + 0.35, M.whitePlaster, 0, 11.75, bZ);

      // Signature Curved Green-Tinted Arched Verandah Windows across Upper Floors
      for (let ax = -bW * 0.38; ax <= bW * 0.38; ax += 3.6) {
        addBox(g, 2.5, 1.8, 0.22, M.archedGreen, ax, 5.5, bZ + bD * 0.5 + 0.08, false);
        addBox(g, 2.5, 1.8, 0.22, M.archedGreen, ax, 9.1, bZ + bD * 0.5 + 0.08, false);
        addBox(g, 0.32, 3.2, 0.32, M.whitePlaster, ax - 1.55, 5.5, bZ + bD * 0.5 + 0.72);
        addBox(g, 0.32, 3.2, 0.32, M.whitePlaster, ax - 1.55, 9.1, bZ + bD * 0.5 + 0.72);
      }
      // Ground-floor clinic & opticals storefronts
      addBox(g, bW * 0.88, 2.9, 0.22, warmShopGlass, 0, 1.55, bZ + bD * 0.5 + 0.06, false);

      // Iconic Rooftop Silver Steel Telecom Lattice Tower rising above the white building!
      const tX = -bW * 0.18;
      const tZ = bZ - 1.2;
      for (const [cx, cz] of [
        [-1.1, -1.1],
        [1.1, -1.1],
        [-1.1, 1.1],
        [1.1, 1.1],
      ]) {
        const leg = new THREE.Mesh(unitCyl, M.metallicGrey);
        leg.scale.set(0.16, 13.5, 0.16);
        leg.position.set(tX + cx * 0.65, 18.2, tZ + cz * 0.65);
        leg.rotation.z = cx * 0.055;
        leg.rotation.x = -cz * 0.055;
        g.add(leg);
      }
      for (const ty of [14.5, 17.5, 20.5, 23.2]) {
        const ringW = 2.1 - (ty - 14.5) * 0.12;
        addBox(g, ringW, 0.14, ringW, M.metallicGrey, tX, ty, tZ, false);
      }
      // Top red aviation beacon on telecom mast
      const beacon = new THREE.Mesh(unitSphere, M.crimsonBand);
      beacon.scale.setScalar(0.35);
      beacon.position.set(tX, 25.0, tZ);
      g.add(beacon);

      // Bold Rooftop LIC Signboard + 1st-Floor KSFE & Labour Office + Ground Jeevan Homeo Clinic
      addSign(
        g,
        6.2,
        1.75,
        {
          width: 448,
          height: 128,
          bg: '#1e3a8a',
          border: '#facc15',
          title: 'LIC',
          subtitle: 'LIFE INSURANCE CORPORATION',
          titleColor: '#facc15',
          subtitleColor: '#ffffff',
          fontSize: 64,
          subFontSize: 18,
          nightGlow: 0.95,
        },
        -bW * 0.18,
        12.4,
        bZ + bD * 0.5 + 0.35,
      );
      addSign(
        g,
        5.8,
        1.15,
        {
          width: 448,
          height: 96,
          bg: '#ffffff',
          border: '#0284c7',
          title: 'KSFE · CHITS & LOANS',
          subtitle: 'KERALA STATE FINANCIAL ENTERPRISES',
          titleColor: '#1e3a8a',
          subtitleColor: '#0284c7',
          fontSize: 32,
          subFontSize: 15,
        },
        -bW * 0.12,
        7.95,
        bZ + bD * 0.5 + 0.95,
      );
      addSign(
        g,
        6.2,
        1.2,
        {
          width: 448,
          height: 96,
          bg: '#1d4ed8',
          title: 'LABOUR OFFICE · KSFE',
          subtitle: 'അസിസ്റ്റന്റ് ലേബർ ഓഫീസ്',
          titleColor: '#ffffff',
          subtitleColor: '#fde047',
          fontSize: 28,
          subFontSize: 19,
        },
        bW * 0.25,
        7.95,
        bZ + bD * 0.5 + 0.95,
      );
      addSign(
        g,
        7.2,
        1.25,
        {
          width: 512,
          height: 104,
          bg: '#f8fafc',
          border: '#1d4ed8',
          accentBar: { color: '#1d4ed8', heightRatio: 0.22, position: 'top' },
          title: 'ജീവൻ ഹോമിയോ ക്ലിനിക്ക്',
          subtitle: 'JEEVAN HOMEO CLINIC & OPTICALS',
          titleColor: '#1e3a8a',
          subtitleColor: '#dc2626',
          fontSize: 32,
          subFontSize: 18,
        },
        bW * 0.16,
        3.95,
        bZ + bD * 0.5 + 0.95,
      );
      addSign(
        g,
        5.8,
        1.2,
        {
          width: 384,
          height: 96,
          bg: '#1e3a8a',
          border: '#facc15',
          title: 'JEEVAN OPTICALS',
          subtitle: 'EYE CARE & LENSES',
          titleColor: '#facc15',
          subtitleColor: '#ffffff',
          fontSize: 32,
          subFontSize: 17,
        },
        -bW * 0.26,
        3.95,
        bZ + bD * 0.5 + 0.95,
      );
      break;
    }

    case 'west_ayyappa_mandapam': {
      addGroundedPad(g, W, D, M.interlockRed, 1.3);
      // South Half (-X): Cream-Yellow Compound Wall + Gabled Entry Porch + Two White Guardian Lion Statues + Pyramidal Terracotta Shrine
      addBox(g, W * 0.48, 1.55, 0.42, M.butterYellow, -W * 0.25, 0.78, frontZ - 0.45);
      // Gabled dark-metal entry porch
      const gateX = -W * 0.18;
      addBox(g, 0.55, 2.5, 0.55, M.butterYellow, gateX - 2.1, 1.25, frontZ - 0.55);
      addBox(g, 0.55, 2.5, 0.55, M.butterYellow, gateX + 2.1, 1.25, frontZ - 0.55);
      // Two Iconic White Guardian Lion Statues perched on the gate pedestals!
      for (const lx of [gateX - 1.65, gateX + 1.65]) {
        addBox(g, 0.65, 1.35, 0.65, M.butterYellow, lx, 0.68, frontZ - 0.35);
        const lionBody = new THREE.Mesh(unitSphere, M.whitePlaster);
        lionBody.scale.set(0.55, 0.72, 0.65);
        lionBody.position.set(lx, 1.68, frontZ - 0.35);
        g.add(lionBody);
        const lionHead = new THREE.Mesh(unitSphere, M.whitePlaster);
        lionHead.scale.set(0.46, 0.46, 0.46);
        lionHead.position.set(lx, 2.15, frontZ - 0.25);
        g.add(lionHead);
      }
      // Pitched metal porch roof over the Lion Gate
      const porchL = addBox(g, 2.8, 0.16, 2.6, M.charcoalClad, gateX - 1.1, 3.05, frontZ - 0.55);
      porchL.rotation.z = 0.36;
      const porchR = addBox(g, 2.8, 0.16, 2.6, M.charcoalClad, gateX + 1.1, 3.05, frontZ - 0.55);
      porchR.rotation.z = -0.36;

      // Red Terracotta Pyramidal Ayyappa Mandapam Shrine Roof rising right behind the gate
      const shrineX = -W * 0.34;
      addBox(g, 6.2, 3.4, 5.8, M.creamWall, shrineX, 1.7, -1.2);
      addHipRoof(g, 7.6, 3.2, 7.0, M.terracottaRoof, shrineX, 4.9, -1.2);
      const spire = new THREE.Mesh(unitCone, M.goldBrass);
      spire.scale.set(0.32, 0.85, 0.32);
      spire.position.set(shrineX, 6.85, -1.2);
      g.add(spire);

      // North Half (+X): Vibrant Terracotta-Red Compound Wall + Banana Plants + Towering Rain Tree Canopy
      addBox(g, W * 0.48, 2.15, 0.42, M.compoundRed, W * 0.25, 1.08, frontZ - 0.45);
      addShadeTree(g, W * 0.1, -1.2, 5.2, 13.8, 5.8, M.rainTreeLeaf);
      addPalm(g, W * 0.34, -3.5, 8.6, -0.1);
      addPalm(g, -W * 0.38, -5.0, 11.4, 0.06);
      // Parked dark blue & grey hatchbacks along wall
      addBox(g, 3.8, 1.3, 1.72, M.charcoalClad, -2.5, 0.72, frontZ + 0.35);
      addBox(g, 3.7, 1.35, 1.68, M.carBlue, 4.2, 0.74, frontZ + 0.35);
      break;
    }

    case 'west_medimix_tea_bunk': {
      addGroundedPad(g, W, D, M.interlockRed, 1.3);
      // Weathered laterite stone compound wall + dense tropical mango/jackfruit trees
      addBox(g, W - 0.4, 1.35, 0.48, M.plinthDark, 0, 0.68, frontZ - 1.2);
      addShadeTree(g, -W * 0.22, -1.6, 4.4, 9.6, 5.2, M.foliageDeep);
      addShadeTree(g, W * 0.24, -2.8, 4.6, 8.8, 4.8, M.rainTreeLeaf);

      // Iconic White-Curtained Green/Yellow MEDIMIX Roadside Tea Bunk (North/Right side)
      const bunkX = W * 0.14;
      addBox(g, 4.6, 2.4, 2.2, M.tarpaulinGreen, bunkX, 1.2, frontZ - 0.8);
      addBox(g, 4.8, 0.85, 0.14, M.whitePlaster, bunkX, 2.35, frontZ + 0.35);
      addCyl(g, 0.06, 2.6, M.whitePlaster, bunkX - 2.2, 1.3, frontZ + 0.35);
      addCyl(g, 0.06, 2.6, M.whitePlaster, bunkX + 2.2, 1.3, frontZ + 0.35);
      addSign(
        g,
        4.4,
        1.0,
        {
          width: 384,
          height: 96,
          bg: '#15803d',
          border: '#fde047',
          title: 'MEDIMIX · TEA & SNACKS',
          titleColor: '#fef08a',
          fontSize: 28,
        },
        bunkX,
        0.85,
        frontZ + 0.34,
      );
      // Blue tarpaulin corner canopy on South/Left side
      addBox(g, 3.6, 2.1, 2.1, M.tarpaulinBlue, -W * 0.3, 1.05, frontZ - 0.8);
      break;
    }

    case 'west_yellow_tinroof_house': {
      addGroundedPad(g, W, D, M.interlockRed, 1.4);
      // South/Left 70%: 2-Story Butter-Yellow & Terracotta Kerala House with Huge Overhanging Tin Truss Roof
      const hW = W * 0.66;
      const hX = -W * 0.14;
      const hD = D - 2.6;
      const hZ = -0.5;
      addBox(g, hW, 6.8, hD, M.butterYellow, hX, 3.4, hZ);
      // Vertical-slat terracotta balcony parapet across 1st floor
      addBox(g, hW + 0.35, 0.32, hD + 0.6, M.terracottaWall, hX, 3.5, hZ + 0.2);
      addBox(g, hW * 0.72, 1.05, 0.26, M.terracottaWall, hX - 0.8, 4.15, hZ + hD * 0.5 + 0.42);
      addBox(g, hW + 0.4, 0.32, hD + 0.4, M.terracottaWall, hX, 6.95, hZ);
      for (const wx of [hX - 3.0, hX, hX + 3.0]) {
        addBox(g, 1.6, 1.35, 0.2, M.darkTeak, wx, 5.4, hZ + hD * 0.5 + 0.06);
      }

      // Huge Overhanging Corrugated Tin Truss Roof + Solar Water Heater Panel
      const trussL = addBox(g, hW + 1.6, 0.2, hD * 0.62, M.tinRoof, hX, 8.85, hZ + hD * 0.24);
      trussL.rotation.x = 0.24;
      const trussR = addBox(g, hW + 1.6, 0.2, hD * 0.62, M.tinRoof, hX, 8.85, hZ - hD * 0.24);
      trussR.rotation.x = -0.24;
      for (const px of [hX - hW * 0.44, hX, hX + hW * 0.44]) {
        addCyl(g, 0.1, 2.0, M.steelDark, px, 7.8, hZ + hD * 0.42);
        addCyl(g, 0.1, 2.0, M.steelDark, px, 7.8, hZ - hD * 0.42);
      }
      // Tilted blue solar water heater panel on north terrace edge
      const solar = addBox(g, 2.0, 0.12, 1.4, blueCurtainGlass, hX + hW * 0.36, 7.55, hZ + hD * 0.25);
      solar.rotation.x = 0.42;

      // Yellow compound wall & black iron front gate
      addBox(g, hW, 1.35, 0.35, M.butterYellow, hX, 0.68, frontZ - 0.55);
      addBox(g, 3.4, 1.4, 0.16, M.steelDark, hX, 0.72, frontZ - 0.48);

      // North/Right corner: Cream & Blue Tarpaulin Roadside Stall shaded by tree
      addBox(g, 4.4, 2.5, 3.0, M.offWhite, W * 0.32, 1.25, frontZ - 1.2);
      const blueTop = addBox(g, 4.8, 0.18, 3.4, M.tarpaulinBlue, W * 0.32, 2.6, frontZ - 1.1);
      blueTop.rotation.x = 0.22;
      addShadeTree(g, W * 0.36, -2.5, 4.5, 8.2, 4.6, M.rainTreeLeaf);
      break;
    }

    case 'west_lic_new_india_yellow': {
      addGroundedPad(g, W, D, M.interlockRed, 1.7);
      const bW = W - 0.4;
      const bD = D - 1.2;
      const bZ = -0.3;

      // 3-Story Bright Butter-Yellow Commercial Building (LIC / New India / KPBC Nidhi / Modern Wood House)
      addBox(g, bW, 10.6, bD, M.butterYellow, 0, 5.3, bZ);
      addBox(g, bW + 0.35, 0.42, bD + 0.35, M.ochreWall, 0, 10.75, bZ);
      // Recessed upper balcony slabs & dark-teak louvered shutters
      for (const fy of [3.6, 7.1]) {
        addBox(g, bW + 0.3, 0.3, bD + 0.8, M.butterYellow, 0, fy, bZ + 0.25);
      }
      for (let wx = -bW * 0.38; wx <= bW * 0.38; wx += 3.2) {
        addBox(g, 1.9, 1.8, 0.22, M.darkTeak, wx, 5.35, bZ + bD * 0.5 + 0.06);
        addBox(g, 1.9, 1.8, 0.22, M.darkTeak, wx, 8.85, bZ + bD * 0.5 + 0.06);
      }
      addBox(g, bW * 0.9, 2.9, 0.22, warmShopGlass, 0, 1.5, bZ + bD * 0.5 + 0.06, false);

      const signZ = bZ + bD * 0.5 + 0.65;
      // Stacked Insurance & Finance Signboards matching Street View 14:02:32
      addSign(
        g,
        bW * 0.52,
        1.55,
        {
          width: 512,
          height: 140,
          bg: '#ffffff',
          border: '#1e3a8a',
          accentBar: { color: '#1d4ed8', heightRatio: 0.28, position: 'top' },
          title: 'LIC  |  STAR HEALTH',
          subtitle: 'LIFE & HEALTH INSURANCE',
          titleColor: '#1e3a8a',
          subtitleColor: '#dc2626',
          fontSize: 42,
          subFontSize: 20,
        },
        -bW * 0.22,
        8.6,
        signZ,
      );
      addSign(
        g,
        bW * 0.52,
        1.25,
        {
          width: 512,
          height: 112,
          bg: '#1e3a8a',
          border: '#facc15',
          title: 'THE NEW INDIA ASSURANCE CO.',
          subtitle: 'GENERAL INSURANCE & BEAUTY PARLOUR',
          titleColor: '#ffffff',
          subtitleColor: '#fde047',
          fontSize: 28,
          subFontSize: 16,
        },
        -bW * 0.22,
        6.15,
        signZ,
      );
      addSign(
        g,
        bW * 0.48,
        1.35,
        {
          width: 448,
          height: 112,
          bg: '#ea580c',
          border: '#fef08a',
          title: 'കെപിബി നിധി ലിമിറ്റഡ്',
          subtitle: 'KPBC NIDHI LTD · GOLD LOANS',
          titleColor: '#ffffff',
          subtitleColor: '#fef08a',
          fontSize: 34,
          subFontSize: 18,
          nightGlow: 0.95,
        },
        -bW * 0.24,
        3.65,
        signZ,
      );
      addSign(
        g,
        bW * 0.42,
        1.25,
        {
          width: 448,
          height: 104,
          bg: '#ffffff',
          border: '#78350f',
          title: 'MODERN WOOD HOUSE',
          subtitle: 'ALL KINDS OF WOOD FURNITURE',
          titleColor: '#451a03',
          subtitleColor: '#b91c1c',
          fontSize: 32,
          subFontSize: 16,
        },
        bW * 0.24,
        3.65,
        signZ,
      );
      // Tall Vertical Blue GST / KCUB Pillar Board on North/Right Corner
      addSign(
        g,
        1.35,
        4.4,
        {
          width: 140,
          height: 440,
          bg: '#1e40af',
          border: '#38bdf8',
          title: 'KCUB',
          subtitle: 'GST',
          titleColor: '#ffffff',
          subtitleColor: '#fde047',
          fontSize: 34,
          subFontSize: 28,
        },
        bW * 0.44,
        6.5,
        signZ + 0.12,
      );
      break;
    }

    case 'west_dhanlaxmi_premier_saburi': {
      addGroundedPad(g, W, D, M.interlockRed, 1.9);
      const bD = D - 1.4;
      const bZ = -0.35;

      // 3 Tightly Joined Commercial Buildings South(-X) -> North(+X):
      // 1) Saburi Plywood (South/Left 10.2m, 2-story weathered grey concrete)
      const sabW = 10.2;
      const sabX = -W * 0.5 + sabW * 0.5 + 0.2;
      addBox(g, sabW, 7.2, bD, M.concreteGrey, sabX, 3.6, bZ);
      addBox(g, sabW + 0.2, 0.35, bD + 0.2, M.plinthDark, sabX, 7.3, bZ);
      addBox(g, sabW * 0.9, 1.9, 0.22, blueCurtainGlass, sabX, 5.4, bZ + bD * 0.5 + 0.08, false);
      addBox(g, sabW * 0.94, 0.65, 0.24, M.offWhite, sabX, 4.15, bZ + bD * 0.5 + 0.14);
      addBox(g, sabW * 0.42, 2.7, 0.2, warmShopGlass, sabX - 2.3, 1.45, bZ + bD * 0.5 + 0.05, false);
      addBox(g, sabW * 0.42, 2.7, 0.2, M.terracottaWall, sabX + 2.3, 1.45, bZ + bD * 0.5 + 0.05);
      addSign(
        g,
        sabW * 0.58,
        1.45,
        {
          width: 448,
          height: 128,
          bg: '#ea580c',
          border: '#ffffff',
          accentBar: { color: '#ffffff', heightRatio: 0.26, position: 'bottom' },
          title: 'SABURI PLYWOOD',
          subtitle: 'HYNESS GLASS HOUSE',
          titleColor: '#ffffff',
          subtitleColor: '#0f172a',
          fontSize: 38,
          subFontSize: 20,
          nightGlow: 0.95,
        },
        sabX - 1.6,
        3.55,
        bZ + bD * 0.5 + 0.24,
      );

      // 2) Premier Enterprises (PE) & Anugraha Beauty Parlour (Center 14.0m, 3-story Peach Plaster + Tall Cantilevered Tin Canopy)
      const premW = 14.0;
      const premX = sabX + sabW * 0.5 + premW * 0.5 + 0.15;
      addBox(g, premW, 10.6, bD, M.peachPlaster, premX, 5.3, bZ);
      // Wide dark-tinted glass window bands on floors 2 & 3
      addBox(g, premW * 0.94, 2.25, 0.24, blueCurtainGlass, premX, 5.45, bZ + bD * 0.5 + 0.08, false);
      addBox(g, premW * 0.94, 2.15, 0.24, blueCurtainGlass, premX, 8.75, bZ + bD * 0.5 + 0.08, false);
      // Iconic Tall Cantilevered Corrugated Tin Canopy Roof on Rooftop Concrete Posts!
      const premRoof = addBox(g, premW + 1.0, 0.22, bD + 1.4, M.tinRoof, premX, 12.6, bZ + 0.2);
      premRoof.rotation.x = 0.12;
      for (const px of [premX - premW * 0.42, premX, premX + premW * 0.42]) {
        addBox(g, 0.35, 1.9, 0.35, M.offWhite, px, 11.55, bZ + bD * 0.44);
        addBox(g, 0.35, 1.9, 0.35, M.offWhite, px, 11.55, bZ - bD * 0.44);
      }
      addBox(g, premW * 0.92, 2.8, 0.2, warmShopGlass, premX, 1.45, bZ + bD * 0.5 + 0.05, false);

      // Bold Charcoal-Black PREMIER ENTERPRISES · PE Signboard (South/Left 68%)
      addSign(
        g,
        premW * 0.66,
        1.55,
        {
          width: 576,
          height: 136,
          bg: '#18181b',
          border: '#52525b',
          title: 'PREMIER  (PE)  ENTERPRISES',
          subtitle: 'STATIONARY & GIFT ITEMS',
          titleColor: '#ffffff',
          subtitleColor: '#fde047',
          fontSize: 34,
          subFontSize: 20,
          nightGlow: 0.95,
        },
        premX - premW * 0.16,
        3.5,
        bZ + bD * 0.5 + 0.24,
      );
      // Bright Orange ANUGRAHA BEAUTY PARLOUR Signboard (North/Right 30%) + vertical blade sign
      addSign(
        g,
        premW * 0.31,
        1.45,
        {
          width: 320,
          height: 128,
          bg: '#ea580c',
          border: '#ffffff',
          title: 'ANUGRAHA',
          subtitle: 'BEAUTY PARLOUR',
          titleColor: '#ffffff',
          subtitleColor: '#fef08a',
          fontSize: 36,
          subFontSize: 19,
          nightGlow: 0.92,
        },
        premX + premW * 0.33,
        3.5,
        bZ + bD * 0.5 + 0.24,
      );

      // 3) Dhanlaxmi Bank ATM (North/Right 9.8m, 2-story White Balcony Annex + Deep Purple Fascia + Gold Van)
      const dhanW = 9.8;
      const dhanX = premX + premW * 0.5 + dhanW * 0.5 + 0.15;
      addBox(g, dhanW, 7.8, bD, M.whitePlaster, dhanX, 3.9, bZ);
      addBox(g, dhanW + 0.3, 0.32, bD + 0.8, M.whitePlaster, dhanX, 4.1, bZ + 0.3);
      addBox(g, dhanW + 0.3, 0.85, 0.2, M.whitePlaster, dhanX, 4.6, bZ + bD * 0.5 + 0.6);
      const dhanRoof = addBox(g, dhanW + 0.5, 0.18, bD + 0.6, M.tinRoof, dhanX, 9.6, bZ);
      dhanRoof.rotation.x = 0.14;
      addBox(g, 0.32, 1.8, 0.32, M.whitePlaster, dhanX - dhanW * 0.42, 8.6, bZ + bD * 0.42);
      addBox(g, 0.32, 1.8, 0.32, M.whitePlaster, dhanX + dhanW * 0.42, 8.6, bZ + bD * 0.42);
      addBox(g, dhanW * 0.88, 2.8, 0.2, warmShopGlass, dhanX, 1.45, bZ + bD * 0.5 + 0.05, false);
      // Signature Deep Purple Dhanlaxmi Bank · ATM Fascia
      addSign(
        g,
        dhanW * 0.96,
        1.45,
        {
          width: 576,
          height: 128,
          bg: '#701a75',
          border: '#f0abfc',
          title: 'DhanlaxmiBank  ·  ATM',
          subtitle: 'ധനലക്ഷ്മി ബാങ്ക് · ETTUMANOOR',
          titleColor: '#ffffff',
          subtitleColor: '#fae8ff',
          fontSize: 38,
          subFontSize: 20,
          nightGlow: 1.0,
        },
        dhanX,
        3.5,
        bZ + bD * 0.5 + 0.26,
      );
      // Parked champagne-gold Tata Venture van right outside Anugraha / Dhanlaxmi (Street View 14:02:27)
      addBox(g, 4.1, 1.65, 1.72, M.vanGold, premX + premW * 0.42, 0.92, frontZ + 0.32);
      addBox(g, 3.2, 0.65, 1.76, blueCurtainGlass, premX + premW * 0.42, 1.25, frontZ + 0.32, false);
      break;
    }

    case 'west_anjaly_gm_complex': {
      addGroundedPad(g, W, D, M.interlockRed, 1.8);
      const bW = W - 0.5;
      const bD = D - 1.4;
      const bZ = -0.35;

      // 3-Story Weathered Raw Concrete Commercial Complex with Open Gallery Balconies
      addBox(g, bW, 10.2, bD, M.concreteGrey, 0, 5.1, bZ);
      for (const fy of [3.5, 6.8, 10.1]) {
        addBox(g, bW + 0.35, 0.35, bD + 0.9, M.plinthDark, 0, fy, bZ + 0.32);
      }
      // Open concrete balcony parapet bands
      addBox(g, bW + 0.25, 0.95, 0.2, M.concreteGrey, 0, 4.15, bZ + bD * 0.5 + 0.65);
      addBox(g, bW + 0.25, 0.95, 0.2, M.concreteGrey, 0, 7.45, bZ + bD * 0.5 + 0.65);
      for (let cx = -bW * 0.46; cx <= bW * 0.46; cx += 4.4) {
        addBox(g, 0.36, 9.8, 0.36, M.concreteGrey, cx, 5.0, bZ + bD * 0.5 + 0.65);
      }
      addBox(g, bW * 0.92, 2.8, 0.2, warmShopGlass, 0, 1.45, bZ + bD * 0.5 + 0.05, false);

      const signZ = bZ + bD * 0.5 + 0.82;
      // South/Left Bay: GM SABARI ELECTRICALS / PLUMBING + Upper SAI KRUPA CONSULTANCY
      addSign(
        g,
        bW * 0.42,
        1.35,
        {
          width: 448,
          height: 112,
          bg: '#1e293b',
          accentBar: { color: '#dc2626', heightRatio: 0.2, position: 'left' },
          title: 'GM  SABARI ELECTRICALS',
          subtitle: 'PLUMBING & SANITARY',
          titleColor: '#ffffff',
          subtitleColor: '#fde047',
          fontSize: 30,
          subFontSize: 18,
          nightGlow: 0.92,
        },
        -bW * 0.27,
        3.55,
        signZ,
      );
      addSign(
        g,
        4.6,
        2.9,
        {
          width: 320,
          height: 220,
          bg: '#be185d',
          border: '#fde047',
          accentBar: { color: '#facc15', heightRatio: 0.55, position: 'bottom' },
          title: 'SAI KRUPA',
          subtitle: 'CONSULTANCY · COACHING',
          titleColor: '#ffffff',
          subtitleColor: '#1e1b4b',
          fontSize: 40,
          subFontSize: 20,
        },
        -bW * 0.32,
        7.5,
        signZ + 0.06,
      );

      // North/Right Bay: Bright Orange/Red AASHIRVAAD · ANJALY TRADING CO. + WATTS INVERTERS
      addSign(
        g,
        bW * 0.5,
        1.45,
        {
          width: 576,
          height: 128,
          bg: '#ea580c',
          border: '#fef08a',
          title: 'AASHIRVAAD · ANJALY TRADING CO.',
          subtitle: 'WHOLESALE PROVISIONS & HARDWARE',
          titleColor: '#ffffff',
          subtitleColor: '#fef08a',
          fontSize: 28,
          subFontSize: 17,
          nightGlow: 0.92,
        },
        bW * 0.22,
        3.55,
        signZ,
      );
      addSign(
        g,
        bW * 0.34,
        1.15,
        {
          width: 384,
          height: 96,
          bg: '#15803d',
          border: '#ffffff',
          title: 'WATTS INVERTERS',
          subtitle: 'SOLAR · UPS · BATTERIES',
          titleColor: '#fef08a',
          subtitleColor: '#ffffff',
          fontSize: 30,
          subFontSize: 16,
        },
        bW * 0.26,
        7.45,
        signZ,
      );

      // Signature White & Black Sintex Water Tanks displayed on front sidewalk (Street View 14:02:15)
      addCyl(g, 0.72, 1.65, M.whitePlaster, -0.8, 0.92, frontZ + 0.2);
      addCyl(g, 0.72, 1.65, M.whitePlaster, 0.9, 0.92, frontZ + 0.2);
      addCyl(g, 0.65, 1.45, M.steelDark, -4.4, 0.82, frontZ + 0.2);
      break;
    }

    case 'west_auto_stand_pink_house': {
      addGroundedPad(g, W, D, M.interlockRed, 1.4);
      // Raised weathered concrete retaining wall + rusty terrace railing + blue tarpaulin shelter
      addBox(g, W - 0.6, 2.35, 0.55, M.plinthDark, 0, 1.18, frontZ - 1.4);
      addBox(g, W * 0.56, 1.15, 0.14, M.terracottaWall, -W * 0.18, 2.9, frontZ - 1.4);
      const tarp = addBox(g, 7.2, 0.16, 2.6, M.tarpaulinBlue, -4.5, 2.45, frontZ - 0.5);
      tarp.rotation.x = 0.24;

      // Set-back 2-story Pink & White Kerala House behind ornate iron gate (North/Right side)
      addBox(g, 9.6, 6.2, 7.6, M.vyaparaPink, W * 0.22, 3.1, -3.2);
      addBox(g, 9.8, 0.45, 7.8, M.whitePlaster, W * 0.22, 6.3, -3.2);
      addBox(g, 3.6, 2.3, 0.18, M.steelDark, W * 0.24, 1.25, frontZ - 1.35);

      // Massive overarching shade trees along the auto stand
      addShadeTree(g, -W * 0.28, frontZ - 2.6, 4.8, 12.2, 5.4, M.rainTreeLeaf);
      addShadeTree(g, W * 0.16, frontZ - 2.4, 4.6, 11.4, 5.0, M.foliageDeep);

      // Iconic Yellow "ST. GEORGE" Mahindra Pickup + 3 Black-and-Yellow Kerala Auto-Rickshaws
      const jeepX = W * 0.22;
      addBox(g, 2.1, 1.55, 1.8, M.autoYellow, jeepX, 0.92, frontZ + 0.15);
      addBox(g, 2.4, 1.15, 1.85, M.offWhite, jeepX - 2.1, 0.82, frontZ + 0.15);
      addBox(g, 2.0, 0.36, 1.75, M.whitePlaster, jeepX, 1.82, frontZ + 0.15);
      addKeralaAuto(-W * 0.34, frontZ + 0.2, 0.12);
      addKeralaAuto(-W * 0.14, frontZ + 0.25, 0.06);
      addKeralaAuto(W * 0.04, frontZ + 0.22, -0.05);
      break;
    }

    case 'west_peroor_banyan_platform': {
      addGroundedPad(g, W, D, M.interlockRed, 1.3);
      // Iconic Raised Dark-Granite Stone Retaining Platform with Glossy Red-Terracotta Coping Ledge (Street View 14:01:51)
      const platW = W - 1.2;
      const platD = D - 2.4;
      addBox(g, platW, 1.05, platD, M.graniteBlack, 0, 0.52, -0.4);
      addBox(g, platW + 0.35, 0.22, platD + 0.35, M.terracottaRoof, 0, 1.12, -0.4);
      // Gravel/earth bed on top of platform
      addBox(g, platW - 0.6, 0.14, platD - 0.6, M.gravelOchre, 0, 1.18, -0.4, false);

      // Monumental Ancient Peroor Junction Banyan Tree (multi-stem gnarled aerial-root trunk + huge spreading canopy)
      const bx = -1.2;
      const bz = -0.2;
      addCyl(g, 0.85, 5.2, M.banyanBark, bx, 3.6, bz);
      // Gnarled prop roots & spreading lower boughs
      for (const [rx, rz, tiltX, tiltZ] of [
        [-0.95, 0.65, 0.22, 0.25],
        [0.95, 0.55, 0.18, -0.24],
        [-0.75, -0.85, -0.22, 0.2],
        [0.85, -0.75, -0.2, -0.22],
      ]) {
        const root = new THREE.Mesh(unitCyl, M.banyanBark);
        root.scale.set(0.45, 4.6, 0.45);
        root.position.set(bx + rx, 3.2, bz + rz);
        root.rotation.set(tiltX, 0, tiltZ);
        root.castShadow = true;
        g.add(root);
      }
      // Vast layered multi-lobe Banyan Canopy shading Peroor Junction
      const banyanLobes: Array<[number, number, number, number, number, number, THREE.Material]> = [
        [bx, 8.6, bz, 14.5, 5.4, 13.5, M.rainTreeLeaf],
        [bx - 4.2, 7.6, bz + 1.8, 9.2, 4.4, 9.0, M.foliageDeep],
        [bx + 4.4, 7.8, bz - 1.2, 9.6, 4.6, 9.4, M.rainTreeLeaf],
        [bx + 1.2, 7.2, bz + 3.6, 8.4, 3.8, 8.0, M.foliageDeep],
      ];
      for (const [ox, oy, oz, sx, sy, sz, m] of banyanLobes) {
        const lobe = new THREE.Mesh(unitDodeca, m);
        lobe.scale.set(sx, sy, sz);
        lobe.position.set(ox, oy, oz);
        lobe.castShadow = true;
        g.add(lobe);
      }

      // Background retaining wall + parked auto-rickshaw beside the ledge
      addBox(g, platW, 2.2, 0.45, M.plinthDark, 0, 2.2, -D * 0.44);
      addBox(g, platW, 1.0, 0.14, M.terracottaWall, 0, 3.8, -D * 0.44);
      addKeralaAuto(W * 0.34, frontZ + 0.25, 0.05);
      break;
    }
  }
}
