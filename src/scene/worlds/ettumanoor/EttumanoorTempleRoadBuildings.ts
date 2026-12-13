import * as THREE from 'three';
import type { LightingPreset } from '../../core/types';
import type { TerrainField } from '../terrain/TerrainField';
import type { LandmarkBuildHandle } from '../BaseTerrainWorldModule';
import type {
  AarattuMandapamPlacement,
  TempleRoadCorridorLayout,
} from './templeRoadCorridor';
import {
  populateTempleRoadWestPlot,
  type TempleRoadSignSpec,
} from './EttumanoorTempleRoadWestBuildings';

type SignSpec = TempleRoadSignSpec;

interface GroundedAnchor {
  object: THREE.Object3D;
  sampleX: number;
  sampleZ: number;
  roadX: number;
  roadZ: number;
  yOffset: number;
}

/**
 * Builds the 13 authentic east-side buildings/compounds along Ettumanoor's Mahadeva Temple Road
 * (Kovilpadam Rd) from the Temple Entrance down to Peroor Junction, plus the road-spanning
 * two-tiered Kerala Ettumanoor Aarattu Ethirelpu Mandapam archway.
 */
export function buildEttumanoorTempleRoadCorridor(
  parentGroup: THREE.Group,
  terrain: TerrainField,
  layout: TempleRoadCorridorLayout,
  initialVerticalScale: number,
  anisotropy = 4,
): LandmarkBuildHandle {
  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTexs: THREE.Texture[] = [];
  const signMaterials: Array<{ mat: THREE.MeshStandardMaterial; nightGlow: number }> = [];
  const windowGlowMats: THREE.MeshStandardMaterial[] = [];
  const lampGlowMats: THREE.MeshStandardMaterial[] = [];
  const anchors: GroundedAnchor[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Shared unit primitives to minimize geometry allocations
  const unitBox = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const unitCyl = trackGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 10));
  const unitCone = trackGeo(new THREE.ConeGeometry(0.5, 1, 10));
  const unitHipRoof = trackGeo(new THREE.CylinderGeometry(0.18, 0.72, 1, 4));
  const unitSphere = trackGeo(new THREE.SphereGeometry(0.5, 10, 8));
  const unitDodeca = trackGeo(new THREE.DodecahedronGeometry(0.5, 1));
  const unitPlane = trackGeo(new THREE.PlaneGeometry(1, 1));

  // Calibrated PBR Architectural Material Palette (varied roughness & metalness)
  const mat = (
    color: number,
    roughness = 0.85,
    metalness = 0.04,
    extra: Partial<THREE.MeshStandardMaterialParameters> = {},
  ) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness,
        ...extra,
      }),
    );

  const M = {
    plinthDark: mat(0x524c48, 0.94, 0.02),
    graniteBlack: mat(0x282b30, 0.62, 0.14),
    interlockRed: mat(0x9b6456, 0.92, 0.02),
    gravelOchre: mat(0xb8966f, 0.96, 0.0),
    concreteGrey: mat(0x9ca3af, 0.88, 0.03),
    whitePlaster: mat(0xf4f1ea, 0.86, 0.02),
    offWhite: mat(0xe8e4db, 0.86, 0.02),
    creamWall: mat(0xefe2c6, 0.84, 0.02),
    ochreWall: mat(0xdcb87e, 0.84, 0.02),
    salmonPink: mat(0xdba094, 0.84, 0.02),
    vyaparaPink: mat(0xe3a8a8, 0.82, 0.03),
    vyaparaBlue: mat(0x3f84bd, 0.72, 0.12),
    dustyBlue: mat(0x6b8aa6, 0.82, 0.05),
    terracottaWall: mat(0x9d5342, 0.84, 0.04),
    terracottaRoof: mat(0xa84326, 0.72, 0.05),
    charcoalClad: mat(0x363b42, 0.42, 0.48),
    metallicGrey: mat(0x555c66, 0.38, 0.56),
    darkFence: mat(0x2d3238, 0.58, 0.42),
    tinRoof: mat(0x7c8591, 0.44, 0.64),
    maroonBand: mat(0x6e1828, 0.52, 0.18),
    crimsonBand: mat(0xb91c1c, 0.56, 0.12),
    saffronFlag: mat(0xf97316, 0.68, 0.04),
    navyBlue: mat(0x163163, 0.5, 0.18),
    tarpaulinBlue: mat(0x1d4ed8, 0.64, 0.08),
    tarpaulinGreen: mat(0x15803d, 0.66, 0.06),
    shutterDark: mat(0x3d434c, 0.52, 0.46),
    darkTeak: mat(0x4b2e1b, 0.78, 0.05),
    steelDark: mat(0x262b31, 0.4, 0.68),
    goldBrass: mat(0xeab308, 0.22, 0.92),
    trunkBrown: mat(0x6e513b, 0.94, 0.0),
    palmLeaf: mat(0x2f6b2f, 0.82, 0.02),
    rainTreeLeaf: mat(0x3c7d32, 0.84, 0.02),
    foliageDeep: mat(0x255627, 0.86, 0.02),
    truckTarp: mat(0x2d4234, 0.86, 0.02),
    truckBody: mat(0x9a2c24, 0.54, 0.22),
    carBlue: mat(0x2563eb, 0.28, 0.58),
    autoYellow: mat(0xfacc15, 0.42, 0.22),
    // West-side Temple Road architectural finishes
    butterYellow: mat(0xf5e29e, 0.84, 0.02),
    peachPlaster: mat(0xe8baa0, 0.84, 0.02),
    axisBurgundy: mat(0x881337, 0.46, 0.16),
    compoundRed: mat(0xb83823, 0.86, 0.02),
    archedGreen: mat(0x1f5c4e, 0.34, 0.38),
    vanGold: mat(0xc7b194, 0.34, 0.48),
    banyanBark: mat(0x5c4636, 0.94, 0.0),
  };

  // Reflective curtain glass & warm shopfront interior glow materials
  const blueCurtainGlass = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x386690,
      roughness: 0.14,
      metalness: 0.68,
      emissive: 0xffd799,
      emissiveIntensity: 0.04,
    }),
  );
  windowGlowMats.push(blueCurtainGlass);

  const warmShopGlass = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x303c48,
      roughness: 0.18,
      metalness: 0.5,
      emissive: 0xffcf7d,
      emissiveIntensity: 0.08,
    }),
  );
  windowGlowMats.push(warmShopGlass);

  const lampGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    }),
  );
  lampGlowMats.push(lampGlow);

  // Mesh placement helpers in local plot coordinates:
  // x: North(-) -> South(+), y: Ground(0) -> Up(+), z: East(-) -> Road/West(+)
  const addBox = (
    g: THREE.Group,
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
  ) => {
    const m = new THREE.Mesh(unitBox, material);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  const addCyl = (
    g: THREE.Group,
    r: number,
    h: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const m = new THREE.Mesh(unitCyl, material);
    m.scale.set(r * 2, h, r * 2);
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };

  const addHipRoof = (
    g: THREE.Group,
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const m = new THREE.Mesh(unitHipRoof, material);
    m.rotation.y = Math.PI / 4;
    m.scale.set(w * 0.98, h, d * 0.98);
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };

  const addPalm = (g: THREE.Group, x: number, z: number, height = 10.5, leanX = 0.06) => {
    const trunk = new THREE.Mesh(unitCyl, M.trunkBrown);
    trunk.scale.set(0.32, height, 0.32);
    trunk.position.set(x, height * 0.5, z);
    trunk.rotation.z = leanX;
    trunk.castShadow = true;
    g.add(trunk);

    const topX = x - Math.sin(leanX) * height * 0.45;
    // Layered radiating coconut palm frond sprays instead of a single smooth sphere
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + (leanX > 0 ? 0.25 : 0);
      const frond = new THREE.Mesh(unitBox, i % 2 === 0 ? M.palmLeaf : M.foliageDeep);
      frond.scale.set(0.75, 0.14, 3.1);
      frond.position.set(topX + Math.sin(ang) * 1.35, height + 0.25, z + Math.cos(ang) * 1.35);
      frond.rotation.set(0.28, ang, 0);
      frond.castShadow = true;
      g.add(frond);
    }
    const core = new THREE.Mesh(unitDodeca, M.palmLeaf);
    core.scale.set(1.6, 1.1, 1.6);
    core.position.set(topX, height + 0.55, z);
    g.add(core);
  };

  const addShadeTree = (
    g: THREE.Group,
    x: number,
    z: number,
    trunkH = 4.2,
    canopyW = 7.5,
    canopyH = 4.2,
    leafMat = M.rainTreeLeaf,
  ) => {
    addCyl(g, 0.42, trunkH, M.trunkBrown, x, trunkH * 0.5, z);
    // Multi-lobe spreading tropical umbrella canopy
    const lobes: Array<[number, number, number, number, number, number, THREE.Material]> = [
      [0, trunkH + canopyH * 0.42, 0, canopyW * 0.82, canopyH * 0.72, canopyW * 0.78, leafMat],
      [-canopyW * 0.28, trunkH + canopyH * 0.28, canopyW * 0.12, canopyW * 0.58, canopyH * 0.58, canopyW * 0.58, M.foliageDeep],
      [canopyW * 0.26, trunkH + canopyH * 0.3, -canopyW * 0.14, canopyW * 0.62, canopyH * 0.62, canopyW * 0.6, leafMat],
      [canopyW * 0.08, trunkH + canopyH * 0.22, canopyW * 0.28, canopyW * 0.52, canopyH * 0.52, canopyW * 0.54, M.foliageDeep],
    ];
    for (const [ox, oy, oz, sx, sy, sz, m] of lobes) {
      const lobe = new THREE.Mesh(unitDodeca, m);
      lobe.scale.set(sx, sy, sz);
      lobe.position.set(x + ox, oy, z + oz);
      lobe.castShadow = true;
      g.add(lobe);
    }
  };

  // Procedural Canvas2D Kerala Signboard Factory (sharp SRGB + anisotropy + night illumination)
  const createSignMaterial = (spec: SignSpec): THREE.MeshStandardMaterial => {
    const canvas = document.createElement('canvas');
    canvas.width = spec.width;
    canvas.height = spec.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = spec.bg;
      ctx.fillRect(0, 0, spec.width, spec.height);

      if (spec.accentBar) {
        ctx.fillStyle = spec.accentBar.color;
        if (spec.accentBar.position === 'top') {
          ctx.fillRect(0, 0, spec.width, spec.height * spec.accentBar.heightRatio);
        } else if (spec.accentBar.position === 'bottom') {
          const bh = spec.height * spec.accentBar.heightRatio;
          ctx.fillRect(0, spec.height - bh, spec.width, bh);
        } else {
          ctx.fillRect(0, 0, spec.width * spec.accentBar.heightRatio, spec.height);
        }
      }

      if (spec.border) {
        ctx.strokeStyle = spec.border;
        ctx.lineWidth = Math.max(4, Math.round(spec.height * 0.055));
        ctx.strokeRect(
          ctx.lineWidth * 0.5,
          ctx.lineWidth * 0.5,
          spec.width - ctx.lineWidth,
          spec.height - ctx.lineWidth,
        );
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const titleY = spec.subtitle ? spec.height * 0.4 : spec.height * 0.52;
      const titlePx = spec.fontSize ?? Math.round(spec.height * (spec.subtitle ? 0.34 : 0.42));
      ctx.fillStyle = spec.titleColor;
      ctx.font = `800 ${titlePx}px "Noto Sans Malayalam", "Inter", system-ui, sans-serif`;
      ctx.fillText(spec.title, spec.width * 0.5, titleY, spec.width * 0.92);

      if (spec.subtitle) {
        const subPx = spec.subFontSize ?? Math.round(spec.height * 0.2);
        ctx.fillStyle = spec.subtitleColor ?? spec.titleColor;
        ctx.font = `700 ${subPx}px "Noto Sans Malayalam", "Inter", system-ui, sans-serif`;
        ctx.fillText(spec.subtitle, spec.width * 0.5, spec.height * 0.76, spec.width * 0.9);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    ownedTexs.push(tex);

    const signMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.06,
        roughness: 0.42,
        metalness: 0.06,
      }),
    );
    signMaterials.push({ mat: signMat, nightGlow: spec.nightGlow ?? 0.9 });
    return signMat;
  };

  const addSign = (
    g: THREE.Group,
    w: number,
    h: number,
    spec: SignSpec,
    x: number,
    y: number,
    z: number,
    rotY = 0,
  ) => {
    const signMat = createSignMaterial(spec);
    const m = new THREE.Mesh(unitPlane, signMat);
    m.scale.set(w, h, 1);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    g.add(m);
    return m;
  };

  // Deep subterranean masonry plinth so sloped terrain never leaves floating corners
  const addGroundedPad = (
    g: THREE.Group,
    w: number,
    d: number,
    topMat: THREE.Material,
    extendTowardRoad = 1.6,
  ) => {
    const totalD = d + extendTowardRoad;
    const centerZ = extendTowardRoad * 0.5;
    // Subterranean foundation skirt (-4.8m to -0.05m)
    addBox(g, w + 0.3, 4.75, totalD + 0.2, M.plinthDark, 0, -2.42, centerZ, false);
    // Crisp top interlock/concrete apron (0.0m to +0.08m)
    addBox(g, w + 0.2, 0.14, totalD, topMat, 0, 0.02, centerZ, false);
  };

  const corridorRoot = new THREE.Group();
  corridorRoot.name = 'ettumanoor_temple_road_east_corridor';

  // Helper to instantiate each plot group anchored along Mahadeva Temple Road
  for (const plot of layout.plots) {
    const g = new THREE.Group();
    g.name = plot.id;
    g.rotation.y = plot.rotationY;

    const W = plot.widthAlongRoad;
    const D = plot.depthEast;
    const frontZ = D * 0.5; // Front edge facing West onto Temple Road

    switch (plot.kind) {
      case 'temple_entrance_corner': {
        addGroundedPad(g, W, D, M.concreteGrey, 1.4);
        // Ornamental white & grey parking plaza parapet along North edge
        addBox(g, 0.55, 1.25, D * 0.86, M.whitePlaster, -W * 0.45, 0.65, 0);
        addBox(g, 0.72, 0.22, D * 0.88, M.concreteGrey, -W * 0.45, 1.32, 0);

        // Tall Saffron/Orange Temple Flag Mast (Kodi) on NW entrance corner
        addBox(g, 1.4, 1.1, 1.4, M.whitePlaster, -W * 0.34, 0.55, frontZ - 0.6);
        addCyl(g, 0.12, 11.2, M.saffronFlag, -W * 0.34, 6.1, frontZ - 0.6);
        const pennant = new THREE.Mesh(unitCone, M.saffronFlag);
        pennant.rotation.z = -Math.PI / 2;
        pennant.scale.set(1.5, 2.8, 0.12);
        pennant.position.set(-W * 0.34 + 1.35, 10.6, frontZ - 0.6);
        g.add(pennant);

        // Roadside Kerala Lottery Stall + Striped Umbrella
        addBox(g, 2.4, 1.15, 1.4, M.darkTeak, 0.6, 0.58, frontZ - 0.9);
        addCyl(g, 0.06, 2.8, M.steelDark, 0.6, 1.4, frontZ - 0.9);
        const umb = new THREE.Mesh(unitCone, M.crimsonBand);
        umb.scale.set(3.2, 0.95, 3.2);
        umb.position.set(0.6, 3.05, frontZ - 0.9);
        g.add(umb);
        addSign(
          g,
          2.2,
          0.7,
          {
            width: 256,
            height: 80,
            bg: '#fde047',
            border: '#dc2626',
            title: 'KERALA LOTTERY',
            titleColor: '#991b1b',
            fontSize: 26,
          },
          0.6,
          1.55,
          frontZ - 0.16,
        );

        // Set-back 2-story White Traditional Kerala House framed by palms
        addBox(g, 9.4, 6.4, 8.2, M.whitePlaster, 1.4, 3.2, -2.2);
        addBox(g, 9.8, 0.4, 8.6, M.darkTeak, 1.4, 6.5, -2.2);
        addHipRoof(g, 11.2, 2.8, 9.8, M.terracottaRoof, 1.4, 7.9, -2.2);
        // Dark teak framed windows on front elevation
        for (const wx of [-1.8, 1.4, 4.4]) {
          addBox(g, 1.5, 1.5, 0.25, M.darkTeak, wx, 4.7, 1.92);
          addBox(g, 1.25, 1.25, 0.3, warmShopGlass, wx, 4.7, 1.94, false);
          addBox(g, 1.5, 1.5, 0.25, M.darkTeak, wx, 2.1, 1.92);
        }
        addPalm(g, -W * 0.32, -4.5, 12.2, 0.08);
        addPalm(g, W * 0.36, -5.0, 11.4, -0.07);
        break;
      }

      case 'north_residential_compound': {
        addGroundedPad(g, W, D, M.interlockRed, 1.2);
        // Signature White Plaster & Terracotta-Brick Compound Wall along front
        addBox(g, W - 0.4, 1.15, 0.45, M.terracottaWall, 0, 0.58, frontZ - 0.4);
        addBox(g, W - 0.4, 1.15, 0.42, M.whitePlaster, 0, 1.72, frontZ - 0.4);
        addBox(g, W - 0.2, 0.2, 0.58, M.concreteGrey, 0, 2.38, frontZ - 0.4);
        // Entrance gate pillars & dark metal gate
        addBox(g, 0.7, 2.8, 0.7, M.whitePlaster, -3.5, 1.4, frontZ - 0.35);
        addBox(g, 0.7, 2.8, 0.7, M.whitePlaster, 1.5, 1.4, frontZ - 0.35);
        addBox(g, 4.3, 2.1, 0.14, M.steelDark, -1.0, 1.1, frontZ - 0.35);

        // Set-back 2-story Kerala Residence + Covered Carport
        addBox(g, 13.5, 6.8, 9.4, M.creamWall, 3.2, 3.4, -2.0);
        addHipRoof(g, 15.2, 3.1, 11.0, M.terracottaRoof, 3.2, 8.2, -2.0);
        addBox(g, 6.2, 0.25, 5.4, M.tinRoof, -7.2, 3.4, -1.2);
        addCyl(g, 0.12, 3.4, M.steelDark, -10.0, 1.7, 1.2);
        addCyl(g, 0.12, 3.4, M.steelDark, -4.4, 1.7, 1.2);
        for (const wx of [-1.2, 3.2, 7.2]) {
          addBox(g, 1.7, 1.4, 0.22, warmShopGlass, wx, 5.0, 2.75, false);
        }

        // Parked Kerala auto-rickshaw silhouette in front bay
        addBox(g, 2.4, 1.5, 1.35, M.autoYellow, -7.0, 0.95, frontZ + 0.55);
        addBox(g, 2.2, 0.75, 1.38, M.steelDark, -7.0, 1.55, frontZ + 0.55);

        addShadeTree(g, -9.8, -4.2, 3.8, 7.6, 4.2);
        addPalm(g, 11.2, -4.8, 12.6, 0.05);
        addPalm(g, -2.5, -6.2, 11.5, -0.06);
        break;
      }

      case 'corrugated_fence_compound': {
        addGroundedPad(g, W, D, M.interlockRed, 1.3);
        // Long Charcoal Corrugated Metal Boundary Fence (~70.5m)
        addBox(g, W - 0.3, 0.55, 0.45, M.concreteGrey, 0, 0.28, frontZ - 0.45);
        addBox(g, W - 0.3, 2.35, 0.2, M.darkFence, 0, 1.72, frontZ - 0.45);
        // Periodic steel fence posts for realistic rhythm
        for (let fx = -W * 0.48; fx <= W * 0.48; fx += 5.0) {
          addBox(g, 0.16, 2.7, 0.32, M.steelDark, fx, 1.45, frontZ - 0.45, false);
        }

        // Classic Indian Painted Cargo Lorry + Blue Hatchback parked along bay (Street View 12-58-14)
        const truckX = W * 0.22;
        addBox(g, 8.2, 2.4, 2.35, M.truckTarp, truckX, 2.45, frontZ + 0.15);
        addBox(g, 8.4, 0.75, 2.4, M.truckBody, truckX, 1.08, frontZ + 0.15);
        addBox(g, 2.1, 2.1, 2.25, M.autoYellow, truckX + 4.9, 1.65, frontZ + 0.15);
        // Blue hatchback behind lorry
        addBox(g, 3.8, 1.25, 1.75, M.carBlue, truckX - 7.8, 0.72, frontZ + 0.2);
        addBox(g, 2.1, 0.72, 1.55, blueCurtainGlass, truckX - 7.6, 1.45, frontZ + 0.2, false);

        // Two set-back tiled Kerala buildings behind fence + lush grove canopy
        addBox(g, 13.0, 5.8, 8.8, M.offWhite, -16.0, 2.9, -2.5);
        addHipRoof(g, 14.5, 2.7, 10.2, M.terracottaRoof, -16.0, 7.1, -2.5);
        addBox(g, 14.0, 6.2, 9.0, M.creamWall, 14.0, 3.1, -2.6);
        addHipRoof(g, 15.5, 2.9, 10.4, M.terracottaRoof, 14.0, 7.6, -2.6);

        for (let tx = -W * 0.42; tx <= W * 0.42; tx += 11.5) {
          addShadeTree(g, tx, 1.8, 3.6, 6.8, 4.0, M.foliageDeep);
          addPalm(g, tx + 3.4, -4.5, 11.8 + ((Math.abs(tx) * 7) % 3), (tx % 2 === 0 ? 1 : -1) * 0.05);
        }
        break;
      }

      case 'raintree_open_lot_arcade': {
        // Open unpaved ochre-gravel lot with Rain Tree corner & 2-story set-back arcade on south edge
        addGroundedPad(g, W, D, M.gravelOchre, 1.3);

        // Iconic spreading Rain Tree shading the SE corner of the east cross-road junction
        addShadeTree(g, -W * 0.34, frontZ - 2.6, 4.8, 13.5, 5.4, M.rainTreeLeaf);

        // Blue & green tarpaulin roadside stalls + umbrella cart beneath Rain Tree
        addBox(g, 4.4, 2.4, 2.8, M.tarpaulinBlue, -W * 0.32, 1.2, frontZ - 1.8);
        addBox(g, 3.2, 2.1, 2.4, M.tarpaulinGreen, -W * 0.14, 1.05, frontZ - 1.7);

        // Long 2-story Cream/Ochre Shopping Arcade along the South edge extending eastward
        const arcadeLen = D - 2.2;
        const arcadeZ = -0.4;
        const arcadeX = W * 0.29;
        addBox(g, 7.6, 6.8, arcadeLen, M.creamWall, arcadeX, 3.4, arcadeZ);
        addBox(g, 8.2, 0.5, arcadeLen + 0.6, M.ochreWall, arcadeX, 6.95, arcadeZ);
        addBox(g, 8.0, 0.9, arcadeLen + 0.4, M.whitePlaster, arcadeX, 7.55, arcadeZ);
        // Upper corridor colonnade facing the gravel lot (-X)
        for (let cz = -arcadeLen * 0.4; cz <= arcadeLen * 0.4; cz += 4.2) {
          addBox(g, 0.4, 6.6, 0.4, M.whitePlaster, arcadeX - 3.9, 3.3, cz);
          addBox(g, 0.25, 2.2, 3.2, warmShopGlass, arcadeX - 3.82, 1.6, cz + 1.8, false);
        }
        // Colorful shopfront banner strip facing the gravel lot
        addSign(
          g,
          arcadeLen * 0.72,
          1.1,
          {
            width: 512,
            height: 76,
            bg: '#1e3a8a',
            border: '#facc15',
            title: 'KOVILPADAM SHOPPING ARCADE',
            titleColor: '#ffffff',
            fontSize: 28,
          },
          arcadeX - 3.95,
          3.55,
          arcadeZ,
          -Math.PI / 2,
        );
        // West street-facing gable sign
        addSign(
          g,
          6.8,
          1.35,
          {
            width: 384,
            height: 96,
            bg: '#f8fafc',
            border: '#1d4ed8',
            title: 'TEMPLE RD PLAZA',
            subtitle: 'TEXTILES · STUDIO · OFFICE',
            titleColor: '#1e3a8a',
            subtitleColor: '#dc2626',
            fontSize: 32,
          },
          arcadeX,
          6.2,
          arcadeZ + arcadeLen * 0.5 + 0.12,
        );
        addPalm(g, -W * 0.25, -D * 0.35, 11.8, 0.06);
        break;
      }

      case 'sabari_electricals': {
        addGroundedPad(g, W, D, M.interlockRed, 1.5);
        const bW = W - 0.6;
        const bD = D - 1.2;
        const bZ = -0.3;
        // 2-story Cream/Ochre Commercial Building
        addBox(g, bW, 7.8, bD, M.creamWall, 0, 3.9, bZ);
        addBox(g, bW + 0.4, 0.45, bD + 0.4, M.ochreWall, 0, 7.95, bZ);
        addBox(g, bW + 0.2, 0.85, bD + 0.2, M.creamWall, 0, 8.5, bZ);

        // Projecting dark steel portico over ground floor
        addBox(g, bW + 0.5, 0.45, 2.2, M.steelDark, 0, 3.65, bZ + bD * 0.5 + 0.95);
        addCyl(g, 0.14, 3.5, M.steelDark, -bW * 0.46, 1.75, bZ + bD * 0.5 + 1.8);
        addCyl(g, 0.14, 3.5, M.steelDark, bW * 0.46, 1.75, bZ + bD * 0.5 + 1.8);

        // Ground showroom glass & upper windows
        addBox(g, bW * 0.84, 2.9, 0.2, warmShopGlass, 0, 1.6, bZ + bD * 0.5 + 0.06, false);
        addBox(g, bW * 0.8, 1.65, 0.22, blueCurtainGlass, 0, 5.55, bZ + bD * 0.5 + 0.08, false);

        // Bold Navy/Black Main Fascia: GM · SABARI ELECTRICALS
        addSign(
          g,
          bW + 0.3,
          1.45,
          {
            width: 640,
            height: 120,
            bg: '#0f172a',
            accentBar: { color: '#ef4444', heightRatio: 0.14, position: 'left' },
            title: 'GM  SABARI ELECTRICALS',
            subtitle: 'LIGHTS · FANS · SWITCHES · CABLES',
            titleColor: '#ffffff',
            subtitleColor: '#facc15',
            fontSize: 40,
            subFontSize: 20,
          },
          0,
          4.15,
          bZ + bD * 0.5 + 2.1,
        );

        // Yellow-Ochre 1st Floor Sign: SMS COLLEGE OF DESIGNING
        addSign(
          g,
          bW * 0.82,
          1.05,
          {
            width: 512,
            height: 84,
            bg: '#f59e0b',
            border: '#78350f',
            title: 'SMS COLLEGE OF DESIGNING',
            titleColor: '#1e1b4b',
            fontSize: 30,
          },
          0,
          7.05,
          bZ + bD * 0.5 + 0.14,
        );

        // Iconic Rooftop Steel-Framed Hoarding: VISTA GLOBAL
        addBox(g, bW * 0.78, 2.5, 0.35, M.steelDark, 0, 10.2, bZ + bD * 0.35);
        addSign(
          g,
          bW * 0.76,
          2.3,
          {
            width: 512,
            height: 160,
            bg: '#ffffff',
            border: '#1d4ed8',
            accentBar: { color: '#1d4ed8', heightRatio: 0.22, position: 'bottom' },
            title: 'VISTA GLOBAL',
            subtitle: 'STUDY ABROAD · EDUCATION',
            titleColor: '#1e3a8a',
            subtitleColor: '#ffffff',
            fontSize: 54,
            subFontSize: 22,
          },
          0,
          10.2,
          bZ + bD * 0.35 + 0.22,
        );
        break;
      }

      case 'vyapara_bhavan_lane': {
        addGroundedPad(g, W, D, M.concreteGrey, 1.3);
        // KSEB Pole-Mounted Electrical Transformer Enclosure on North side of lane
        addBox(g, 2.8, 2.0, 2.6, M.darkFence, -W * 0.26, 1.0, frontZ - 2.2);
        addCyl(g, 0.16, 6.2, M.concreteGrey, -W * 0.34, 3.1, frontZ - 2.2);
        addCyl(g, 0.16, 6.2, M.concreteGrey, -W * 0.18, 3.1, frontZ - 2.2);
        addBox(g, 1.4, 1.4, 1.2, M.metallicGrey, -W * 0.26, 4.1, frontZ - 2.2);

        // Red Vertical Lane Entrance Sign: ETTUMANOOR VYAPARA BHAVAN
        addBox(g, 0.25, 4.6, 0.25, M.steelDark, W * 0.32, 2.3, frontZ - 0.8);
        addSign(
          g,
          1.35,
          3.4,
          {
            width: 140,
            height: 360,
            bg: '#b91c1c',
            border: '#fde047',
            title: 'VYAPARA',
            subtitle: 'BHAVAN',
            titleColor: '#ffffff',
            subtitleColor: '#fde047',
            fontSize: 26,
            subFontSize: 24,
          },
          W * 0.32,
          3.1,
          frontZ - 0.62,
        );

        // Set-back 4-Story Pink & Blue Ettumanoor Vyapara Bhavan (Guest House / Conference Hall)
        const vbZ = -D * 0.22;
        addBox(g, W - 0.8, 13.8, 11.2, M.vyaparaPink, 0, 6.9, vbZ);
        for (const fy of [3.5, 6.8, 10.1, 13.4]) {
          addBox(g, W - 0.4, 0.85, 11.5, M.vyaparaBlue, 0, fy, vbZ);
        }
        for (const fy of [5.1, 8.4, 11.7]) {
          addBox(g, W - 2.2, 1.5, 0.22, blueCurtainGlass, 0, fy, vbZ + 5.65, false);
        }
        addSign(
          g,
          W - 1.6,
          1.1,
          {
            width: 448,
            height: 84,
            bg: '#1e3a8a',
            title: 'ETTUMANOOR VYAPARA BHAVAN',
            titleColor: '#ffffff',
            fontSize: 25,
          },
          0,
          13.4,
          vbZ + 5.82,
        );
        addPalm(g, -W * 0.32, 3.6, 12.2, 0.08);
        addPalm(g, W * 0.24, 4.2, 11.0, -0.05);
        break;
      }

      case 'sharma_aarattu_row': {
        addGroundedPad(g, W, D, M.interlockRed, 1.9);
        const bW = W - 0.4;
        const bD = D - 1.4;
        const bZ = -0.35;
        // 2-story Dark Terracotta & Cream Concrete Row Building
        addBox(g, bW, 3.9, bD, M.offWhite, 0, 1.95, bZ);
        addBox(g, bW, 3.8, bD, M.terracottaWall, 0, 5.8, bZ);
        // Rooftop metal railing parapet
        addBox(g, bW + 0.2, 0.35, bD + 0.2, M.concreteGrey, 0, 7.85, bZ);
        addBox(g, bW, 0.14, 0.12, M.whitePlaster, 0, 8.75, bZ + bD * 0.5);
        for (let rx = -bW * 0.48; rx <= bW * 0.48; rx += 2.6) {
          addBox(g, 0.1, 0.9, 0.1, M.whitePlaster, rx, 8.3, bZ + bD * 0.5, false);
        }

        // Slanted corrugated metal overhanging canopy across the 3 bays
        const canopy = addBox(g, bW + 0.5, 0.22, 2.6, M.tinRoof, 0, 3.65, bZ + bD * 0.5 + 1.15);
        canopy.rotation.x = 0.16;

        // Ground-floor recessed shop bays (3 divisions)
        addBox(g, bW * 0.92, 2.9, 0.2, warmShopGlass, 0, 1.55, bZ + bD * 0.5 + 0.05, false);
        addBox(g, bW * 0.86, 1.65, 0.2, blueCurtainGlass, 0, 5.75, bZ + bD * 0.5 + 0.06, false);

        // 3 Iconic Shopfront Signboards Left(North) -> Right(South)
        const bayW = (bW - 0.6) / 3;
        const signZ = bZ + bD * 0.5 + 2.45;
        addSign(
          g,
          bayW - 0.2,
          1.35,
          {
            width: 384,
            height: 112,
            bg: '#15803d',
            border: '#facc15',
            title: 'K.B. SHARMA BROTHERS',
            subtitle: 'HERCULES · BSA · HERO CYCLES',
            titleColor: '#ffffff',
            subtitleColor: '#fef08a',
            fontSize: 27,
            subFontSize: 16,
          },
          -bayW,
          4.15,
          signZ,
        );
        addSign(
          g,
          bayW - 0.2,
          1.35,
          {
            width: 384,
            height: 112,
            bg: '#991b1b',
            border: '#ffffff',
            title: 'JEEVAKARUNYA',
            subtitle: 'MEDICALS & SURGICALS',
            titleColor: '#ffffff',
            subtitleColor: '#fde047',
            fontSize: 32,
            subFontSize: 17,
          },
          0,
          4.15,
          signZ,
        );
        addSign(
          g,
          bayW - 0.2,
          1.35,
          {
            width: 384,
            height: 112,
            bg: '#b91c1c',
            border: '#fbbf24',
            title: 'AARATTU SILKS',
            subtitle: 'ആറാട്ട് സിൽക്സ് · TEXTILES',
            titleColor: '#fef08a',
            subtitleColor: '#ffffff',
            fontSize: 34,
            subFontSize: 18,
          },
          bayW,
          4.15,
          signZ,
        );
        // Upper LAKSHYA sign above Aarattu Silks
        addSign(
          g,
          bayW * 0.9,
          1.0,
          {
            width: 320,
            height: 84,
            bg: '#1e293b',
            border: '#38bdf8',
            title: 'LAKSHYA',
            subtitle: 'COMMERCE ACADEMY',
            titleColor: '#ffffff',
            subtitleColor: '#38bdf8',
            fontSize: 32,
            subFontSize: 16,
          },
          bayW,
          7.1,
          bZ + bD * 0.5 + 0.12,
        );
        break;
      }

      case 'vadakkeparambil_best_bakers': {
        // Hero 3-Story Modern Charcoal/Grey + Maroon Centerpiece
        addGroundedPad(g, W, D, M.interlockRed, 2.2);
        const bW = W - 0.4;
        const bD = D - 1.2;
        const bZ = -0.35;

        // Main 3-story charcoal metallic body
        addBox(g, bW, 11.8, bD, M.charcoalClad, 0, 5.9, bZ);
        // Horizontal brushed metallic silver spandrel trims
        addBox(g, bW + 0.24, 0.95, bD + 0.24, M.metallicGrey, 0, 4.35, bZ);
        addBox(g, bW + 0.24, 0.85, bD + 0.24, M.metallicGrey, 0, 8.05, bZ);
        // Signature Deep Maroon/Crimson Roof Parapet Band
        addBox(g, bW + 0.36, 1.55, bD + 0.36, M.maroonBand, 0, 12.15, bZ);

        // Sleek Blue Reflective Curtain Ribbon Windows (Floors 2 & 3)
        addBox(g, bW * 0.92, 2.45, 0.26, blueCurtainGlass, 0, 6.25, bZ + bD * 0.5 + 0.08, false);
        addBox(g, bW * 0.92, 2.35, 0.26, blueCurtainGlass, 0, 9.95, bZ + bD * 0.5 + 0.08, false);
        // Crisp vertical aluminum mullions
        for (let mx = -bW * 0.44; mx <= bW * 0.44; mx += 2.3) {
          addBox(g, 0.14, 2.5, 0.32, M.metallicGrey, mx, 6.25, bZ + bD * 0.5 + 0.1, false);
          addBox(g, 0.14, 2.4, 0.32, M.metallicGrey, mx, 9.95, bZ + bD * 0.5 + 0.1, false);
        }

        // Recessed Warm-Lit Ground-Floor Best Bakers Entrance + Wide Projecting Maroon Canopy
        addBox(g, bW * 0.88, 3.4, 0.24, warmShopGlass, 0, 1.75, bZ + bD * 0.5 - 0.15, false);
        addBox(g, bW + 0.4, 1.55, 2.3, M.maroonBand, 0, 3.85, bZ + bD * 0.5 + 1.05);
        addCyl(g, 0.18, 3.2, M.metallicGrey, -bW * 0.45, 1.6, bZ + bD * 0.5 + 1.85);
        addCyl(g, 0.18, 3.2, M.metallicGrey, bW * 0.45, 1.6, bZ + bD * 0.5 + 1.85);

        // Rooftop Band Signage: VADAKKEPARAMBIL BUILDING
        addSign(
          g,
          bW * 0.92,
          1.15,
          {
            width: 768,
            height: 96,
            bg: '#6e1828',
            title: 'VADAKKEPARAMBIL BUILDING',
            titleColor: '#ffffff',
            fontSize: 42,
            nightGlow: 0.95,
          },
          0,
          12.15,
          bZ + bD * 0.5 + 0.22,
        );

        // 1st-Floor Spandrel Gold Signage: CHEFS INSTITUTE OF HOTEL MANAGEMENT
        addSign(
          g,
          bW * 0.9,
          0.86,
          {
            width: 768,
            height: 76,
            bg: '#3f454e',
            title: 'CHEFS INSTITUTE OF HOTEL MANAGEMENT',
            titleColor: '#fbbf24',
            fontSize: 28,
            nightGlow: 0.85,
          },
          0,
          8.05,
          bZ + bD * 0.5 + 0.18,
        );

        // Bold Maroon Ground Canopy Signage: Best Bakers
        addSign(
          g,
          bW * 0.92,
          1.32,
          {
            width: 640,
            height: 112,
            bg: '#6e1828',
            border: '#f59e0b',
            title: 'Best Bakers',
            subtitle: 'CAKES · PASTRIES · CAFÉ',
            titleColor: '#ffffff',
            subtitleColor: '#fde68a',
            fontSize: 52,
            subFontSize: 19,
            nightGlow: 1.05,
          },
          0,
          3.85,
          bZ + bD * 0.5 + 2.24,
        );
        break;
      }

      case 'balaramapuram_handlooms': {
        addGroundedPad(g, W, D, M.interlockRed, 1.7);
        const bW = W - 0.4;
        const bD = D - 1.2;
        const bZ = -0.3;

        // 2-Story Salmon-Pink & Dusty-Blue Commercial Building
        addBox(g, bW, 3.8, bD, M.dustyBlue, 0, 1.9, bZ);
        addBox(g, bW, 3.8, bD, M.salmonPink, 0, 5.7, bZ);
        addBox(g, bW + 0.3, 0.35, bD + 0.3, M.offWhite, 0, 7.65, bZ);

        // Tall Iconic Pitched Corrugated-Tin Truss Roof over Terrace
        addBox(g, bW * 0.96, 0.22, bD * 0.96, M.steelDark, 0, 8.7, bZ);
        // Sloped front & back tin roof planes + crisp ridge beam
        const frontRoof = addBox(g, bW + 0.6, 0.2, bD * 0.56, M.tinRoof, 0, 9.65, bZ + bD * 0.24);
        frontRoof.rotation.x = 0.32;
        const backRoof = addBox(g, bW + 0.6, 0.2, bD * 0.56, M.tinRoof, 0, 9.65, bZ - bD * 0.24);
        backRoof.rotation.x = -0.32;
        addBox(g, bW + 0.7, 0.26, 0.42, M.steelDark, 0, 10.6, bZ);
        for (const px of [-bW * 0.44, 0, bW * 0.44]) {
          addCyl(g, 0.11, 1.45, M.steelDark, px, 8.35, bZ + bD * 0.44);
          addCyl(g, 0.11, 1.45, M.steelDark, px, 8.35, bZ - bD * 0.44);
        }

        // Continuous White-Mullioned Horizontal 1st-Floor Glass Ribbon
        addBox(g, bW * 0.92, 1.9, 0.22, blueCurtainGlass, 0, 5.65, bZ + bD * 0.5 + 0.08, false);
        for (let mx = -bW * 0.44; mx <= bW * 0.44; mx += 1.9) {
          addBox(g, 0.12, 1.96, 0.26, M.whitePlaster, mx, 5.65, bZ + bD * 0.5 + 0.1, false);
        }

        // Ground-Floor Dark Rolling Shutters & Center Textile Shop Entrance
        addBox(g, bW * 0.28, 2.6, 0.2, M.shutterDark, -bW * 0.32, 1.4, bZ + bD * 0.5 + 0.06);
        addBox(g, bW * 0.34, 2.6, 0.2, warmShopGlass, 0, 1.4, bZ + bD * 0.5 + 0.06, false);
        addBox(g, bW * 0.28, 2.6, 0.2, M.shutterDark, bW * 0.32, 1.4, bZ + bD * 0.5 + 0.06);

        // Left Yellow/Red Tour Operators Fascia
        addSign(
          g,
          bW * 0.28,
          1.1,
          {
            width: 256,
            height: 96,
            bg: '#facc15',
            border: '#dc2626',
            title: 'TOUR OPERATORS',
            titleColor: '#991b1b',
            fontSize: 22,
          },
          -bW * 0.33,
          3.45,
          bZ + bD * 0.5 + 0.16,
        );

        // Center Cream & Green Signboard: BALARAMAPURAM HANDLOOMS
        addSign(
          g,
          bW * 0.42,
          1.25,
          {
            width: 448,
            height: 112,
            bg: '#fefce8',
            border: '#15803d',
            accentBar: { color: '#15803d', heightRatio: 0.22, position: 'top' },
            title: 'BALARAMAPURAM',
            subtitle: 'HANDLOOMS · ബാലരാമപുരം',
            titleColor: '#166534',
            subtitleColor: '#15803d',
            fontSize: 34,
            subFontSize: 20,
          },
          0.2,
          3.5,
          bZ + bD * 0.5 + 0.18,
        );

        // Right Blue-Trimmed Bay Sign
        addSign(
          g,
          bW * 0.24,
          1.1,
          {
            width: 220,
            height: 96,
            bg: '#1d4ed8',
            title: 'SILKS & KASAVU',
            titleColor: '#ffffff',
            fontSize: 20,
          },
          bW * 0.36,
          3.45,
          bZ + bD * 0.5 + 0.16,
        );
        break;
      }

      case 'salkara_bakery': {
        addGroundedPad(g, W, D, M.interlockRed, 1.8);
        const bW = W - 0.35;
        const bD = D - 1.0;
        const bZ = -0.3;

        // Crisp 2-Story White/Light-Grey Modern Commercial Facade
        addBox(g, bW, 8.2, bD, M.whitePlaster, 0, 4.1, bZ);
        // Bold Red Roof Parapet Fascia
        addBox(g, bW + 0.32, 1.35, bD + 0.32, M.crimsonBand, 0, 8.65, bZ);
        // Large Blue Reflective Glass Curtain Grid on 1st Floor
        addBox(g, bW * 0.88, 3.1, 0.24, blueCurtainGlass, 0, 5.95, bZ + bD * 0.5 + 0.08, false);
        for (let mx = -bW * 0.4; mx <= bW * 0.4; mx += 2.0) {
          addBox(g, 0.12, 3.15, 0.28, M.whitePlaster, mx, 5.95, bZ + bD * 0.5 + 0.1, false);
        }
        addBox(g, bW * 0.88, 0.12, 0.28, M.whitePlaster, 0, 5.95, bZ + bD * 0.5 + 0.1, false);

        // Recessed Warm-Lit Ground Dining & Bakery Entrance
        addBox(g, bW * 0.86, 3.1, 0.24, warmShopGlass, 0, 1.65, bZ + bD * 0.5 - 0.15, false);
        addBox(g, bW + 0.24, 1.24, 1.4, M.crimsonBand, 0, 3.65, bZ + bD * 0.5 + 0.62);

        // Top Red Fascia Sign: Salkara
        addSign(
          g,
          bW * 0.88,
          1.1,
          {
            width: 512,
            height: 112,
            bg: '#b91c1c',
            title: 'Salkara',
            titleColor: '#ffffff',
            fontSize: 64,
            nightGlow: 0.95,
          },
          0,
          8.65,
          bZ + bD * 0.5 + 0.2,
        );

        // Ground-Floor Prominent White-and-Red Fascia: SALKARA VEG. RESTAURANT & BAKERY
        addSign(
          g,
          bW * 0.94,
          1.1,
          {
            width: 576,
            height: 112,
            bg: '#ffffff',
            border: '#b91c1c',
            title: 'SALKARA',
            subtitle: 'VEG. RESTAURANT & BAKERY',
            titleColor: '#b91c1c',
            subtitleColor: '#0f172a',
            fontSize: 48,
            subFontSize: 22,
            nightGlow: 0.72,
          },
          0,
          3.65,
          bZ + bD * 0.5 + 1.36,
        );
        break;
      }

      case 'kottikakuzhyil_bhaani': {
        addGroundedPad(g, W, D, M.concreteGrey, 1.5);
        const bW = W - 0.3;
        const bD = D - 1.0;
        const bZ = -0.3;

        // Narrow 2-Story Light-Grey Concrete Commercial Building
        addBox(g, bW, 7.6, bD, M.offWhite, 0, 3.8, bZ);
        addBox(g, bW + 0.2, 0.95, bD + 0.2, M.concreteGrey, 0, 7.95, bZ);
        // Barred recessed blue glass upper window
        addBox(g, bW * 0.78, 2.2, 0.2, blueCurtainGlass, 0, 5.65, bZ + bD * 0.5 + 0.06, false);
        for (const by of [5.0, 5.65, 6.3]) {
          addBox(g, bW * 0.8, 0.08, 0.26, M.steelDark, 0, by, bZ + bD * 0.5 + 0.1, false);
        }
        // Ground wholesale shop bay
        addBox(g, bW * 0.84, 2.7, 0.2, warmShopGlass, 0, 1.45, bZ + bD * 0.5 + 0.05, false);

        // Embossed Concrete Parapet Nameplate: KOTTIKAKUZHYIL BUILDING
        addSign(
          g,
          bW * 0.92,
          0.78,
          {
            width: 384,
            height: 76,
            bg: '#9ca3af',
            border: '#4b5563',
            title: 'KOTTIKAKUZHYIL BUILDING',
            titleColor: '#1f2937',
            fontSize: 24,
            nightGlow: 0.5,
          },
          0,
          7.95,
          bZ + bD * 0.5 + 0.14,
        );

        // Vibrant Yellow & Red Fascia: BHAANI ENTERPRISES
        addSign(
          g,
          bW * 0.96,
          1.2,
          {
            width: 448,
            height: 112,
            bg: '#fde047',
            border: '#dc2626',
            accentBar: { color: '#dc2626', heightRatio: 0.24, position: 'bottom' },
            title: 'BHAANI ENTERPRISES',
            subtitle: 'WHOLESALE & STATIONERY',
            titleColor: '#b91c1c',
            subtitleColor: '#ffffff',
            fontSize: 32,
            subFontSize: 18,
          },
          0,
          3.45,
          bZ + bD * 0.5 + 0.18,
        );
        break;
      }

      case 'siddhi_aarsha': {
        addGroundedPad(g, W, D, M.concreteGrey, 1.5);
        const bW = W - 0.3;
        const bD = D - 1.0;
        const bZ = -0.3;

        // 2-Story Dark-Charcoal Glass & Frame Commercial Building
        addBox(g, bW, 7.6, bD, M.charcoalClad, 0, 3.8, bZ);
        addBox(g, bW * 0.86, 2.35, 0.22, blueCurtainGlass, 0, 5.45, bZ + bD * 0.5 + 0.08, false);
        addBox(g, bW * 0.86, 2.65, 0.22, warmShopGlass, 0, 1.4, bZ + bD * 0.5 + 0.06, false);

        // Slanted Blue Rain Awning over Aarsha Vegetable Stores
        const awning = addBox(g, bW * 0.96, 0.14, 1.45, M.tarpaulinBlue, 0, 2.85, bZ + bD * 0.5 + 0.65);
        awning.rotation.x = 0.28;

        // Crimson-Red 1st-Floor Banner: SIDDHI Dance Studio
        addSign(
          g,
          bW * 0.94,
          1.25,
          {
            width: 448,
            height: 112,
            bg: '#be123c',
            border: '#fda4af',
            title: 'SIDDHI',
            subtitle: 'DANCE STUDIO',
            titleColor: '#ffffff',
            subtitleColor: '#fef08a',
            fontSize: 44,
            subFontSize: 22,
            nightGlow: 0.95,
          },
          0,
          7.0,
          bZ + bD * 0.5 + 0.16,
        );

        // Green-and-White Ground Fascia: AARSHA VEGETABLE STORES
        addSign(
          g,
          bW * 0.96,
          1.05,
          {
            width: 448,
            height: 96,
            bg: '#ffffff',
            border: '#15803d',
            accentBar: { color: '#15803d', heightRatio: 0.26, position: 'top' },
            title: 'AARSHA VEGETABLES',
            subtitle: 'FRESH FRUITS & GROCERIES',
            titleColor: '#166534',
            subtitleColor: '#374151',
            fontSize: 30,
            subFontSize: 17,
          },
          0,
          3.45,
          bZ + bD * 0.5 + 0.18,
        );
        break;
      }

      case 'peroor_shrine_sbi': {
        addGroundedPad(g, W, D, M.interlockRed, 1.2);

        // 1. NE Corner Golden-Dome Mini-Shrine right beside the East Mandapam pillar
        const sX = 1.4;
        const sZ = frontZ - 1.5;
        addBox(g, 2.3, 0.5, 2.3, M.graniteBlack, sX, 0.25, sZ);
        addBox(g, 1.9, 2.2, 1.9, M.whitePlaster, sX, 1.6, sZ);
        addBox(g, 1.98, 0.34, 1.98, M.crimsonBand, sX, 1.3, sZ);
        addBox(g, 2.2, 0.26, 2.2, M.whitePlaster, sX, 2.8, sZ);
        const dome = new THREE.Mesh(unitSphere, M.goldBrass);
        dome.scale.set(1.55, 1.15, 1.55);
        dome.position.set(sX, 3.3, sZ);
        g.add(dome);
        const kal = new THREE.Mesh(unitCone, M.goldBrass);
        kal.scale.set(0.32, 0.85, 0.32);
        kal.position.set(sX, 4.15, sZ);
        g.add(kal);
        const lamp = new THREE.Mesh(unitSphere, lampGlow);
        lamp.scale.setScalar(0.28);
        lamp.position.set(sX, 1.75, sZ + 1.05);
        g.add(lamp);

        // 2. SBI ATM 2-Story Corner Building set behind the Mini-Shrine facing Peroor Junction
        const atmW = W - 0.5;
        const atmD = 7.4;
        const atmZ = -D * 0.5 + atmD * 0.5 + 0.5;
        addBox(g, atmW, 7.2, atmD, M.offWhite, -0.1, 3.6, atmZ);
        addBox(g, atmW + 0.24, 0.42, atmD + 0.24, M.concreteGrey, -0.1, 7.35, atmZ);
        // Upper square windows (both west-facing and south-facing toward Pala Rd)
        addBox(g, 1.45, 1.45, 0.2, blueCurtainGlass, -1.4, 5.2, atmZ + atmD * 0.5 + 0.06, false);
        addBox(g, 1.45, 1.45, 0.2, blueCurtainGlass, 1.3, 5.2, atmZ + atmD * 0.5 + 0.06, false);
        addBox(g, 0.2, 1.45, 1.45, blueCurtainGlass, atmW * 0.5 - 0.04, 5.2, atmZ + 1.2, false);
        addBox(g, 0.2, 1.45, 1.45, blueCurtainGlass, atmW * 0.5 - 0.04, 5.2, atmZ - 1.5, false);

        // Ground ATM glass kiosk door
        addBox(g, 2.8, 2.5, 0.22, warmShopGlass, 0.2, 1.35, atmZ + atmD * 0.5 + 0.05, false);

        // Navy-Blue SBI ATM Fascia facing Temple Road (West) AND facing Pala Rd (South)
        const sbiSpec: SignSpec = {
          width: 384,
          height: 112,
          bg: '#163163',
          accentBar: { color: '#38bdf8', heightRatio: 0.16, position: 'top' },
          title: 'SBI  ATM',
          subtitle: '24 HOURS',
          titleColor: '#ffffff',
          subtitleColor: '#bae6fd',
          fontSize: 48,
          subFontSize: 20,
          nightGlow: 1.0,
        };
        addSign(g, atmW * 0.92, 1.2, sbiSpec, -0.1, 3.35, atmZ + atmD * 0.5 + 0.16);
        addSign(g, atmD * 0.82, 1.2, sbiSpec, atmW * 0.5 + 0.08, 3.35, atmZ, Math.PI / 2);
        break;
      }
    }

    corridorRoot.add(g);
    anchors.push({
      object: g,
      sampleX: plot.x,
      sampleZ: plot.z,
      roadX: plot.roadX,
      roadZ: plot.roadZ,
      yOffset: 0.48,
    });
  }

  // Build all 12 West-Side Temple Road Buildings, Shrines, Auto Stand & Banyan Platform
  const westKit = {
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
  };
  for (const westPlot of layout.westPlots) {
    const wg = new THREE.Group();
    wg.name = westPlot.id;
    wg.rotation.y = westPlot.rotationY;
    populateTempleRoadWestPlot(wg, westPlot, westKit);
    corridorRoot.add(wg);
    anchors.push({
      object: wg,
      sampleX: westPlot.x,
      sampleZ: westPlot.z,
      roadX: westPlot.roadX,
      roadZ: westPlot.roadZ,
      yOffset: 0.48,
    });
  }

  // Grand Road-Spanning Landmark: Ettumanoor Aarattu Ethirelpu Mandapam (Peroor Junction)
  const mandapamGroup = buildAarattuMandapamArchway(
    layout.mandapam,
    { addBox, addCyl, addHipRoof, addSign, unitCone, unitSphere },
    M,
    lampGlow,
  );
  corridorRoot.add(mandapamGroup);
  anchors.push({
    object: mandapamGroup,
    sampleX: layout.mandapam.x,
    sampleZ: layout.mandapam.z,
    roadX: layout.mandapam.x,
    roadZ: layout.mandapam.z,
    yOffset: 0.54,
  });

  const updateVerticalScale = (scale: number) => {
    for (const a of anchors) {
      const hPlot = terrain.sampleHeightMeters(a.sampleX, a.sampleZ, scale);
      const hRoad = terrain.sampleHeightMeters(a.roadX, a.roadZ, scale);
      // Anchor flush with road grade while subterranean skirts absorb any cross-slope drop
      a.object.position.set(a.sampleX, Math.max(hPlot, hRoad) + a.yOffset, a.sampleZ);
    }
  };

  updateVerticalScale(initialVerticalScale);
  parentGroup.add(corridorRoot);

  return {
    applyLighting: (preset: LightingPreset) => {
      const signScale = preset === 'night' ? 0.64 : preset === 'sunset' ? 0.34 : 0.04;
      for (const s of signMaterials) {
        s.mat.emissiveIntensity = s.nightGlow * signScale;
      }
      // Subtle cool-warm upper window sheen vs cozy illuminated ground-floor shopfronts
      blueCurtainGlass.emissiveIntensity = preset === 'night' ? 0.26 : preset === 'sunset' ? 0.16 : 0.03;
      warmShopGlass.emissiveIntensity = preset === 'night' ? 0.68 : preset === 'sunset' ? 0.34 : 0.06;
      const lampIntensity = preset === 'night' ? 2.6 : preset === 'sunset' ? 1.35 : 0.45;
      for (const lm of lampGlowMats) {
        lm.emissiveIntensity = lampIntensity;
      }
    },
    updateVerticalScale,
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTexs) t.dispose();
    },
  };
}

function buildAarattuMandapamArchway(
  spec: AarattuMandapamPlacement,
  helpers: {
    addBox: (
      g: THREE.Group,
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      castShadow?: boolean,
    ) => THREE.Mesh;
    addCyl: (
      g: THREE.Group,
      r: number,
      h: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
    ) => THREE.Mesh;
    addHipRoof: (
      g: THREE.Group,
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
    ) => THREE.Mesh;
    addSign: (
      g: THREE.Group,
      w: number,
      h: number,
      signSpec: SignSpec,
      x: number,
      y: number,
      z: number,
      rotY?: number,
    ) => THREE.Mesh;
    unitCone: THREE.BufferGeometry;
    unitSphere: THREE.BufferGeometry;
  },
  M: Record<string, THREE.MeshStandardMaterial>,
  lampGlow: THREE.MeshStandardMaterial,
): THREE.Group {
  const { addBox, addHipRoof, addSign, unitCone, unitSphere } = helpers;
  const g = new THREE.Group();
  g.name = spec.id;
  g.rotation.y = spec.rotationY;

  const pillarOffsetX = spec.portalClearWidth * 0.5 + 0.85; // ~4.05 m from road centerline
  const clearH = spec.portalClearHeight; // 5.6 m

  // Twin Stepped Black-Granite Plinths + White-Plastered Pillars straddling Mahadeva Temple Road
  for (const side of [-1, 1]) {
    const px = side * pillarOffsetX;
    // Deep foundation skirt (-4.5m -> 0m) so slopes never leave floating pillars
    addBox(g, 2.2, 4.5, 2.2, M.graniteBlack, px, -2.25, 0, false);
    // Stepped black granite pedestal above shoulder
    addBox(g, 2.1, 0.7, 2.1, M.graniteBlack, px, 0.35, 0);
    addBox(g, 1.8, 0.45, 1.8, M.graniteBlack, px, 0.92, 0);
    // Crimson molding band at base of white pillar
    addBox(g, 1.5, 0.32, 1.5, M.crimsonBand, px, 1.3, 0);
    // Main white square masonry column
    addBox(g, 1.32, clearH - 1.45, 1.32, M.whitePlaster, px, 1.45 + (clearH - 1.45) * 0.5, 0);
    // Decorative corbel capital
    addBox(g, 1.72, 0.45, 1.72, M.whitePlaster, px, clearH - 0.15, 0);
    addBox(g, 1.9, 0.25, 1.9, M.darkTeak, px, clearH + 0.15, 0);
  }

  // Main Archway Lintel Beam Spanning Across Temple Road
  const lintelSpan = pillarOffsetX * 2 + 1.9;
  addBox(g, lintelSpan, 1.35, 1.85, M.whitePlaster, 0, clearH + 0.92, 0);
  addBox(g, lintelSpan + 0.3, 0.28, 2.1, M.darkTeak, 0, clearH + 1.68, 0);

  // Malayalam & English Gateway Plaque facing BOTH Peroor Junction (+Z) and Temple Road (-Z)
  const plaqueSpec: SignSpec = {
    width: 768,
    height: 128,
    bg: '#f8fafc',
    border: '#1e3a8a',
    accentBar: { color: '#b91c1c', heightRatio: 0.14, position: 'bottom' },
    title: 'ഏറ്റുമാനൂർ ആറാട്ട് എതിരേൽപ്പ് മണ്ഡപം',
    subtitle: 'ETTUMANOOR AARATTU ETHIRELPU MANDAPAM',
    titleColor: '#991b1b',
    subtitleColor: '#1e3a8a',
    fontSize: 34,
    subFontSize: 19,
    nightGlow: 1.0,
  };
  addSign(g, lintelSpan - 0.6, 1.12, plaqueSpec, 0, clearH + 0.92, 0.96, 0);
  addSign(g, lintelSpan - 0.6, 1.12, plaqueSpec, 0, clearH + 0.92, -0.96, Math.PI);

  // Carved Dark-Teak Slatted Wooden Frieze (Charupadi)
  const friezeY = clearH + 2.15;
  addBox(g, lintelSpan - 0.3, 0.92, 1.72, M.darkTeak, 0, friezeY, 0);

  // Two-Tiered Rectangular Kerala Red Terracotta Pitched Roofs (authentic elongated East-West gable silhouette)
  const addKeralaPitchedRoofTier = (
    spanX: number,
    depthZ: number,
    baseY: number,
    riseH: number,
  ) => {
    const slopeAngle = Math.atan2(riseH, depthZ * 0.5);
    const slopeLen = Math.hypot(depthZ * 0.5, riseH) + 0.25;
    const midY = baseY + riseH * 0.5;
    const offsetZ = depthZ * 0.25;

    // White plastered soffit / eave trim underneath
    addBox(g, spanX - 0.3, 0.24, depthZ - 0.4, M.whitePlaster, 0, baseY - 0.06, 0);
    // Front (+Z) & Back (-Z) angled terracotta tile slopes
    const southSlope = addBox(g, spanX, 0.24, slopeLen, M.terracottaRoof, 0, midY, offsetZ);
    southSlope.rotation.x = slopeAngle;
    const northSlope = addBox(g, spanX, 0.24, slopeLen, M.terracottaRoof, 0, midY, -offsetZ);
    northSlope.rotation.x = -slopeAngle;
    // Upturned traditional Kerala gable end bargeboards (East & West)
    for (const side of [-1, 1]) {
      addBox(g, 0.28, riseH * 0.82, depthZ * 0.56, M.darkTeak, side * (spanX * 0.48), midY - 0.1, 0);
      addBox(g, 0.36, 0.28, depthZ * 0.98, M.terracottaRoof, side * (spanX * 0.5), baseY + 0.14, 0);
    }
    // Crisp terracotta ridge beam
    addBox(g, spanX + 0.35, 0.32, 0.42, M.terracottaRoof, 0, baseY + riseH + 0.08, 0);
  };

  // Tier 1: Wide lower overhanging terracotta Kerala roof
  addKeralaPitchedRoofTier(spec.overallSpan + 1.1, 4.4, friezeY + 0.62, 1.55);

  // Upper Lantern Clerestory Box with teak cornice
  const tier2BaseY = friezeY + 2.22;
  addBox(g, spec.overallSpan * 0.64, 1.25, 2.1, M.whitePlaster, 0, tier2BaseY + 0.55, 0);
  addBox(g, spec.overallSpan * 0.68, 0.22, 2.28, M.darkTeak, 0, tier2BaseY + 1.24, 0);

  // Tier 2: Upper crowned terracotta Kerala roof
  const tier2RoofY = tier2BaseY + 1.38;
  const tier2Rise = 1.45;
  addKeralaPitchedRoofTier(spec.overallSpan * 0.78, 3.2, tier2RoofY, tier2Rise);

  // Three Gleaming Golden Brass Kalasham Finials along the Upper Ridge
  const ridgeTopY = tier2RoofY + tier2Rise + 0.24;
  for (const kx of [-2.4, 0, 2.4]) {
    const orb = new THREE.Mesh(unitSphere, M.goldBrass);
    orb.scale.setScalar(0.46);
    orb.position.set(kx, ridgeTopY + 0.22, 0);
    g.add(orb);
    const spire = new THREE.Mesh(unitCone, M.goldBrass);
    spire.scale.set(0.32, 0.95, 0.32);
    spire.position.set(kx, ridgeTopY + 0.82, 0);
    g.add(spire);
  }

  // Hanging Warm Brass Temple Lamps beneath the Mandapam Eaves
  for (const lx of [-spec.portalClearWidth * 0.36, 0, spec.portalClearWidth * 0.36]) {
    const flame = new THREE.Mesh(unitSphere, lampGlow);
    flame.scale.setScalar(0.32);
    flame.position.set(lx, clearH + 0.12, 0);
    g.add(flame);
  }

  return g;
}
