import * as THREE from 'three';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';

export interface GhantootTowerDimensions {
  width: number;
  depth: number;
  height: number;
}

/**
 * Creates a reusable extruded spandrel block whose bottom edge carves a pointed Islamic ogee arch.
 * Centered horizontally at X = 0, with bottom of arch springline at Y = 0 and top of spandrel at Y = archH + headH.
 * Extruded centered on Z from -thickness/2 to +thickness/2.
 */
function createPointedArchSpandrelGeo(
  ctx: SceneBuildContext,
  spanW: number,
  archH: number,
  headH: number,
  thickness: number,
): THREE.BufferGeometry {
  const hw = spanW / 2;
  const totalH = archH + headH;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  // Left half of pointed Islamic ogee curve rising to apex (0, archH)
  shape.bezierCurveTo(-hw, archH * 0.52, -hw * 0.42, archH * 0.72, 0, archH);
  // Right half descending back to (+hw, 0)
  shape.bezierCurveTo(hw * 0.42, archH * 0.72, hw, archH * 0.52, hw, 0);
  shape.lineTo(hw, totalH);
  shape.lineTo(-hw, totalH);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 10,
  });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return ctx.geometries.trackUnique(geo);
}

/**
 * Creates a wide trefoil / cusped multifoil Islamic entrance arch spandrel for Ghantoot Tower's
 * signature 2-story royal-blue glass central portal.
 */
function createMultifoilArchSpandrelGeo(
  ctx: SceneBuildContext,
  spanW: number,
  archH: number,
  headH: number,
  thickness: number,
): THREE.BufferGeometry {
  const hw = spanW / 2;
  const totalH = archH + headH;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  // Lower left foil cusp
  shape.quadraticCurveTo(-hw * 0.96, archH * 0.34, -hw * 0.72, archH * 0.48);
  // Mid left foil cusp
  shape.quadraticCurveTo(-hw * 0.64, archH * 0.76, -hw * 0.32, archH * 0.80);
  // Central pointed apex
  shape.quadraticCurveTo(-hw * 0.16, archH * 0.96, 0, archH);
  shape.quadraticCurveTo(hw * 0.16, archH * 0.96, hw * 0.32, archH * 0.80);
  // Mid right foil cusp
  shape.quadraticCurveTo(hw * 0.64, archH * 0.76, hw * 0.72, archH * 0.48);
  // Lower right foil cusp
  shape.quadraticCurveTo(hw * 0.96, archH * 0.34, hw, 0);
  shape.lineTo(hw, totalH);
  shape.lineTo(-hw, totalH);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 8,
  });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return ctx.geometries.trackUnique(geo);
}

function addBox(
  ctx: SceneBuildContext,
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(ctx.geometries.box(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addPlane(
  ctx: SceneBuildContext,
  parent: THREE.Object3D,
  w: number,
  h: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(ctx.geometries.plane(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds the photo-calibrated 3D model of Ghantoot Tower (south side of Street 26 across from
 * Palm Valley Restaurant & Street 33 T-junction in Al Nahda 2, Dubai):
 * - Dark charcoal speckled granite ground plinth (G) with recessed garage driveway portal,
 *   West (-X) substation double doors, and projecting warm-taupe ground overhang slab.
 * - 2-story Classical Emirati Podium Arcade (P1 + P2) with monumental multifoil royal-blue
 *   glass central entrance arch, flanking cusped-ogee loggia bays, and bold stepped cornice.
 * - 10-story Residential Tower (G + 2P + 10) with:
 *   - Twin NW & NE corner recessed balcony shafts with cream/taupe framed side panels
 *   - Central stepped Emirati pavilion (Floors 1–5) crowned with cornice & wooden chandal poles
 *   - Upper royal-blue Islamic arched glass curtain wall (Floors 6–10) with 2 stacked heavy
 *     cantilevered cream concrete balconies
 *   - Twin 2-tier Emirati Barjeel wind-tower crowns at the corners with triple arches & timber poles
 *   - East (+X) deep recessed balcony stacks + vertical "DRIVEN · FOR RENT · 052 950 5763" banner
 *   - West (-X) 9-bay rhythmic window facade + dark granite utility wall with brown double doors
 */
export function buildGhantootTower(
  group: THREE.Group,
  dims: GhantootTowerDimensions,
  ctx: SceneBuildContext,
): void {
  const mats = ctx.materials;
  const w = dims.width; // ~26m (East-West along X)
  const d = dims.depth; // ~42m (North-South along Z)
  const h = dims.height; // ~44.5m main parapet height (wind-towers rise to ~50m)
  const hw = w / 2;
  const hd = d / 2;

  // Vertical floor milestones calibrated to real G + 2P + 10 + Barjeel photos
  const groundH = 4.6;
  const overhangY = 4.95;
  const overhangH = 1.25;
  const podiumTopY = 11.4;
  const podiumCorniceY = 11.75;
  const towerStartY = 12.0;
  const floorCount = 10;
  const floorH = (h - towerStartY) / floorCount; // ~3.25m per residential story

  // Reusable architectural materials
  const creamMat = mats.damasIvoryStucco;
  const sandRecessMat = mats.jawaherSandStucco;
  const taupeBandMat = mats.p557SandBeige;
  const warmStoneMat = mats.p531TaupeStucco;
  const graniteMat = mats.trioDarkGranite;
  const blueGlassMat = mats.alNoorCobaltGlass;
  const sideWinMat = mats.alGurgWindowBrown;
  const railMat = mats.darkSteel;
  const latticeMat = mats.darkIronLattice;
  const doorBrownMat = mats.saeedBrownPier;
  const timberPoleMat = mats.woodPost;

  // Shared pooled arch geometries
  const grandArchGeo = createMultifoilArchSpandrelGeo(ctx, 5.2, 2.05, 0.95, 0.55);
  const podiumBayArchGeo = createPointedArchSpandrelGeo(ctx, 3.05, 0.85, 0.5, 0.42);
  const cornerBlindArchGeo = createPointedArchSpandrelGeo(ctx, 3.4, 0.88, 0.48, 0.24);
  const sidePodiumArchGeo = createPointedArchSpandrelGeo(ctx, 2.75, 0.82, 0.42, 0.22);
  const centralTwinArchGeo = createPointedArchSpandrelGeo(ctx, 2.15, 0.72, 0.42, 0.42);
  const centralTripleArchGeo = createPointedArchSpandrelGeo(ctx, 1.32, 0.58, 0.36, 0.4);
  const upperBlueArchGeo = createPointedArchSpandrelGeo(ctx, 2.05, 0.78, 0.44, 0.32);
  const barjeelArchGeo = createPointedArchSpandrelGeo(ctx, 1.05, 0.46, 0.34, 0.32);
  const topSideArchGeo = createPointedArchSpandrelGeo(ctx, 1.75, 0.58, 0.32, 0.22);

  // Building-owned East (+X) vertical leasing banner ("DRIVEN · FOR RENT · 052 950 5763")
  const drivenBannerMat = ctx.signage.getOrCreate('ghantoot_driven_for_rent_banner', {
    width: 192,
    height: 768,
    roughness: 0.48,
    metalness: 0.04,
    draw: (c, cw, ch) => {
      c.fillStyle = '#f2f3f5';
      c.fillRect(0, 0, cw, ch);
      // Top white brand header
      c.fillStyle = '#1e293b';
      c.font = '800 28px sans-serif';
      c.textAlign = 'center';
      c.fillText('DRIVEN', cw / 2, 54);
      c.font = '600 13px sans-serif';
      c.fillStyle = '#475569';
      c.fillText('PROPERTIES', cw / 2, 74);
      // Slate-indigo main banner field
      c.fillStyle = '#4b556b';
      c.fillRect(10, 96, cw - 20, ch - 108);
      c.fillStyle = '#e2e8f0';
      c.font = '700 26px serif';
      c.fillText('للايجار', cw / 2, 140);
      c.font = '800 26px sans-serif';
      c.fillText('FOR RENT', cw / 2, 178);
      // Vertical stacked phone number digits matching Photo 1
      const digits = ['0', '5', '2', '·', '9', '5', '0', '·', '5', '7', '6', '3'];
      c.fillStyle = '#ffffff';
      c.font = '800 40px sans-serif';
      digits.forEach((chDigit, i) => {
        if (chDigit === '·') {
          c.fillStyle = '#94a3b8';
          c.fillRect(cw / 2 - 24, 212 + i * 44, 48, 3);
          c.fillStyle = '#ffffff';
        } else {
          c.fillText(chDigit, cw / 2, 232 + i * 44);
        }
      });
    },
  });

  // Ground-floor Arabic/English lobby entrance nameplate
  const ghantootNameMat = ctx.signage.getOrCreate('ghantoot_lobby_plaque', {
    width: 384,
    height: 96,
    roughness: 0.32,
    metalness: 0.55,
    draw: (c, cw, ch) => {
      c.fillStyle = '#1a1d24';
      c.fillRect(0, 0, cw, ch);
      c.strokeStyle = '#d4af37';
      c.lineWidth = 5;
      c.strokeRect(4, 4, cw - 8, ch - 8);
      c.fillStyle = '#e8c96a';
      c.font = '800 28px serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('GHANTOOT TOWER', cw / 2, 36);
      c.font = '700 22px serif';
      c.fillText('برج غنتوت', cw / 2, 68);
    },
  });

  // ============================================================================
  // 1. GROUND FLOOR DARK GRANITE PLINTH + PROJECTING STREET OVERHANG + GARAGE
  // ============================================================================
  addBox(ctx, group, w + 0.35, groundH, d + 0.35, graniteMat, 0, groundH / 2, 0);

  // Projecting warm-taupe overhang slab across North (-Z) street front (extends over garage & entry)
  const frontZ = -hd;
  addBox(ctx, group, w + 0.85, overhangH, 1.55, warmStoneMat, 0, overhangY, frontZ - 0.55);
  addBox(ctx, group, w + 0.95, 0.22, 1.65, creamMat, 0, overhangY + overhangH / 2 + 0.08, frontZ - 0.55);

  // North (-Z) Ground Floor Recessed Parking Garage Portal (East-center, +X side of front face)
  addBox(ctx, group, 6.2, 3.3, 1.2, mats.palmBlackSteel, 3.4, 1.65, frontZ + 0.25, false);
  // Beige garage ceiling/beam liner & subtle parked car silhouettes inside
  addBox(ctx, group, 6.3, 0.34, 0.65, sandRecessMat, 3.4, 3.32, frontZ - 0.08, false);
  addBox(ctx, group, 2.0, 1.15, 0.7, mats.carCharcoal, 4.6, 0.72, frontZ + 0.38, false);
  addBox(ctx, group, 1.9, 1.1, 0.7, mats.carSilver, 2.1, 0.68, frontZ + 0.42, false);
  // Arched dark-glass pedestrian entrance beside garage + golden Ghantoot Tower plaque
  addBox(ctx, group, 2.4, 3.35, 0.45, mats.carGlass, -1.35, 1.68, frontZ - 0.04, false);
  addBox(ctx, group, 2.65, 0.3, 0.52, creamMat, -1.35, 3.4, frontZ - 0.06, false);
  addPlane(ctx, group, 2.5, 0.62, ghantootNameMat, -1.35, 3.85, frontZ - 0.24, Math.PI);
  // Small dark-blue security/office window on West half of front granite plinth
  addBox(ctx, group, 1.45, 1.35, 0.24, blueGlassMat, -6.2, 2.05, frontZ - 0.14, false);
  addBox(ctx, group, 1.65, 1.55, 0.16, creamMat, -6.2, 2.05, frontZ - 0.1, false);
  // Decorative granite column piers along front ground floor
  for (const gx of [-hw + 0.6, -3.2, 0.15, 6.8, hw - 0.6]) {
    addBox(ctx, group, 0.95, groundH, 0.55, graniteMat, gx, groundH / 2, frontZ - 0.12);
  }

  // West (-X) Ground Floor Dark-Granite Compound / Utility Substation Wall with Two Brown Double Doors
  const westX = -hw;
  addBox(ctx, group, 0.9, 4.95, 18.5, graniteMat, westX - 0.42, 2.48, -hd + 9.2);
  addBox(ctx, group, 1.02, 0.24, 18.7, warmStoneMat, westX - 0.42, 5.05, -hd + 9.2, false);
  for (const dz of [-hd + 4.8, -hd + 12.2]) {
    // Wide dark-brown louvered double substation doors
    addBox(ctx, group, 0.18, 3.45, 5.2, doorBrownMat, westX - 0.86, 1.75, dz, false);
    addBox(ctx, group, 0.24, 3.45, 0.12, railMat, westX - 0.88, 1.75, dz, false);
    addBox(ctx, group, 0.24, 0.14, 5.35, warmStoneMat, westX - 0.86, 3.55, dz, false);
    for (const loff of [-1.25, 1.25]) {
      addBox(ctx, group, 0.22, 1.2, 1.45, mats.louverDoor, westX - 0.88, 2.3, dz + loff, false);
    }
  }
  // Blue RTA Paid Parking Zone sign beside NW corner (visible in Photos 2 & 3)
  addBox(ctx, group, 0.08, 2.65, 0.08, mats.chromeTrim, westX - 1.35, 1.32, frontZ + 1.8, false);
  addBox(ctx, group, 0.08, 0.82, 0.58, mats.rtaSign, westX - 1.38, 2.35, frontZ + 1.8, false);

  // ============================================================================
  // 2. MAIN BUILDING CORE MASSING (PODIUM + 10-STORY TOWER BODY)
  // ============================================================================
  // Podium core slightly wider/fuller (y = groundH to podiumTopY)
  const podiumH = podiumTopY - groundH;
  addBox(ctx, group, w - 0.4, podiumH, d - 0.4, sandRecessMat, 0, groundH + podiumH / 2, 0);
  // Bold stepped podium cornice ring wrapping all 4 sides at y = 11.4..12.0m
  addBox(ctx, group, w + 0.9, 0.65, d + 0.9, creamMat, 0, podiumCorniceY, 0);
  addBox(ctx, group, w + 1.2, 0.28, d + 1.2, creamMat, 0, podiumCorniceY + 0.36, 0);

  // Upper residential tower main core (recessed slightly inward so corner towers & facades have depth)
  const towerCoreH = h - towerStartY;
  addBox(ctx, group, w - 1.1, towerCoreH, d - 1.1, creamMat, 0, towerStartY + towerCoreH / 2, 0);

  // ============================================================================
  // 3. PODIUM ARCADE FACADES (P1 + P2: y = 4.8m -> 11.4m)
  // ============================================================================
  // 3A. North (-Z) Main Street Facade Podium Arcade
  // Monumental 2-story central royal-blue multifoil Islamic entrance arch
  addBox(ctx, group, 5.4, 5.8, 0.32, blueGlassMat, 0, 8.15, frontZ + 0.35, false);
  // Dark mullion frame inside grand blue arch
  addBox(ctx, group, 0.14, 5.7, 0.38, railMat, -1.25, 8.15, frontZ + 0.32, false);
  addBox(ctx, group, 0.14, 5.7, 0.38, railMat, 1.25, 8.15, frontZ + 0.32, false);
  addBox(ctx, group, 5.3, 0.14, 0.38, railMat, 0, 7.9, frontZ + 0.32, false);
  // Sculpted cream multifoil arch spandrel & bold flanking piers
  const grandArchMesh = new THREE.Mesh(grandArchGeo, creamMat);
  grandArchMesh.position.set(0, 8.5, frontZ - 0.22);
  grandArchMesh.castShadow = true;
  grandArchMesh.receiveShadow = true;
  group.add(grandArchMesh);
  for (const px of [-2.95, 2.95]) {
    addBox(ctx, group, 0.95, podiumH, 0.85, creamMat, px, groundH + podiumH / 2, frontZ - 0.12);
  }

  // Flanking 2-story arched podium loggia bays (2 on West, 2 on East of grand arch)
  const podiumBayXs = [-10.05, -6.15, 6.15, 10.05];
  for (const bx of podiumBayXs) {
    // Deep recessed warm-sand back wall + dark apartment openings on P1 & P2
    addBox(ctx, group, 2.9, 5.4, 0.25, sandRecessMat, bx, 8.1, frontZ + 0.45, false);
    addBox(ctx, group, 1.55, 2.0, 0.28, sideWinMat, bx, 6.65, frontZ + 0.4, false);
    addBox(ctx, group, 1.55, 2.0, 0.28, sideWinMat, bx, 9.75, frontZ + 0.4, false);
    // Mid-podium floor slab & brown mashrabiya balustrade on P1
    addBox(ctx, group, 3.2, 0.36, 0.72, creamMat, bx, 8.2, frontZ + 0.05, false);
    addBox(ctx, group, 2.95, 0.88, 0.12, latticeMat, bx, 5.95, frontZ - 0.06, false);
    // Top cusped pointed arch spandrel
    const bayArch = new THREE.Mesh(podiumBayArchGeo, creamMat);
    bayArch.position.set(bx, 10.05, frontZ - 0.12);
    group.add(bayArch);
  }
  // Vertical cream piers separating podium arcade bays + outer corner piers
  for (const px of [-hw + 0.55, -8.1, -4.15, 4.15, 8.1, hw - 0.55]) {
    addBox(ctx, group, 0.85, podiumH, 0.75, creamMat, px, groundH + podiumH / 2, frontZ - 0.06);
  }

  // 3B. East (+X) & West (-X) Podium Side Arcades
  for (const sideSign of [-1, 1]) {
    const sx = sideSign * hw;
    // First bay back from the North corner: tall blind ornamental Islamic ogee panel (Photo 1 & 2)
    const cornerPanelZ = -hd + 2.55;
    addBox(ctx, group, 0.22, podiumH - 0.6, 3.4, taupeBandMat, sx - sideSign * 0.05, groundH + podiumH / 2, cornerPanelZ, false);
    addBox(ctx, group, 0.28, 1.25, 3.45, creamMat, sx + sideSign * 0.02, 8.2, cornerPanelZ, false);
    const blindArch = new THREE.Mesh(cornerBlindArchGeo, creamMat);
    blindArch.rotation.y = Math.PI / 2;
    blindArch.position.set(sx + sideSign * 0.04, 10.0, cornerPanelZ);
    group.add(blindArch);

    // 9 arched window bays running south along the long side of the podium
    for (let b = 0; b < 9; b++) {
      const bz = -hd + 6.9 + b * 3.75;
      addBox(ctx, group, 0.24, 1.55, 1.65, sideWinMat, sx + sideSign * 0.04, 6.8, bz, false);
      addBox(ctx, group, 0.24, 1.65, 1.65, sideWinMat, sx + sideSign * 0.04, 9.75, bz, false);
      const sArch = new THREE.Mesh(sidePodiumArchGeo, creamMat);
      sArch.rotation.y = Math.PI / 2;
      sArch.position.set(sx + sideSign * 0.08, 10.15, bz);
      group.add(sArch);
      // Slender vertical pilaster between side podium bays
      addBox(ctx, group, 0.34, podiumH, 0.55, creamMat, sx + sideSign * 0.05, groundH + podiumH / 2, bz + 1.88, false);
    }
  }

  // ============================================================================
  // 4. TWIN CORNER BALCONY TOWERS (NW & NE) + 2-TIER EMIRATI BARJEEL CROWNS
  // ============================================================================
  const cornerShaftW = 4.65;
  const cornerShaftD = 4.65;
  const cornerXs = [-hw + cornerShaftW / 2 - 0.15, hw - cornerShaftW / 2 + 0.15];
  const cornerNorthZ = frontZ + cornerShaftD / 2 - 0.15;

  for (const cx of cornerXs) {
    const isEast = cx > 0;
    const outerSideSign = isEast ? 1 : -1;

    // Corner tower rear/inner structural piers
    addBox(ctx, group, 0.85, towerCoreH, cornerShaftD, creamMat, cx + outerSideSign * (cornerShaftW / 2 - 0.42), towerStartY + towerCoreH / 2, cornerNorthZ);
    addBox(ctx, group, 0.78, towerCoreH, 0.85, creamMat, cx - outerSideSign * (cornerShaftW / 2 - 0.39), towerStartY + towerCoreH / 2, frontZ + 0.25);

    // 10 stacked deep-recessed corner loggia balconies facing North (-Z)
    for (let f = 0; f < floorCount; f++) {
      const fy = towerStartY + f * floorH;
      // Warm shaded terracotta-sand interior back wall of corner loggia
      addBox(ctx, group, cornerShaftW - 1.2, floorH - 0.28, 0.25, sandRecessMat, cx, fy + floorH / 2, frontZ + 1.45, false);
      // Window / sliding balcony door inside recess
      addBox(ctx, group, 1.85, 2.05, 0.26, f >= 5 ? blueGlassMat : sideWinMat, cx, fy + 1.4, frontZ + 1.38, false);
      // Cream balcony floor slab & parapet rail
      addBox(ctx, group, cornerShaftW + 0.15, 0.34, 1.75, creamMat, cx, fy + 0.17, frontZ + 0.55);
      addBox(ctx, group, cornerShaftW - 1.4, 0.92, 0.24, creamMat, cx, fy + 0.76, frontZ - 0.04, false);
      // Subtle warm-taupe framed horizontal accent panel on the outer flank (+X / -X) of the corner shaft (Photo 1)
      const outerX = cx + outerSideSign * (cornerShaftW / 2 + 0.04);
      addBox(ctx, group, 0.14, 0.92, cornerShaftD - 0.9, taupeBandMat, outerX, fy + 0.65, cornerNorthZ, false);
      addBox(ctx, group, 0.14, 1.45, cornerShaftD - 1.3, creamMat, outerX + outerSideSign * 0.02, fy + 2.0, cornerNorthZ, false);
    }

    // Top-floor arched header on corner shaft
    const cornerTopArch = new THREE.Mesh(podiumBayArchGeo, creamMat);
    cornerTopArch.position.set(cx, h - 1.32, frontZ - 0.08);
    group.add(cornerTopArch);

    // ---- ICONIC 2-TIER EMIRATI BARJEEL WIND-TOWER CROWN (y = h -> h + 5.6m) ----
    const barjeelBaseY = h;
    // Lower cornice collar
    addBox(ctx, group, cornerShaftW + 0.65, 0.45, cornerShaftD + 0.65, creamMat, cx, barjeelBaseY + 0.22, cornerNorthZ);
    // Shaded inner wind-tower core
    addBox(ctx, group, cornerShaftW - 1.35, 5.1, cornerShaftD - 1.35, sandRecessMat, cx, barjeelBaseY + 2.65, cornerNorthZ);

    // 4 Corner piers of the Barjeel rising 5.2m
    for (const pxOff of [-cornerShaftW / 2 + 0.4, cornerShaftW / 2 - 0.4]) {
      for (const pzOff of [-cornerShaftD / 2 + 0.4, cornerShaftD / 2 - 0.4]) {
        addBox(ctx, group, 0.78, 5.25, 0.78, creamMat, cx + pxOff, barjeelBaseY + 2.68, cornerNorthZ + pzOff);
      }
    }
    // Mid-band between Tier 1 and Tier 2 of Barjeel
    addBox(ctx, group, cornerShaftW + 0.32, 0.42, cornerShaftD + 0.32, creamMat, cx, barjeelBaseY + 2.55, cornerNorthZ);

    // Triple narrow Emirati arches on all 4 sides of both Barjeel tiers
    for (const tierY of [barjeelBaseY + 1.55, barjeelBaseY + 4.1]) {
      // North (-Z) and South (+Z) faces
      for (const fSign of [-1, 1]) {
        const az = cornerNorthZ + fSign * (cornerShaftD / 2 - 0.15);
        for (const aOff of [-1.15, 0, 1.15]) {
          const arch = new THREE.Mesh(barjeelArchGeo, creamMat);
          arch.position.set(cx + aOff, tierY, az);
          group.add(arch);
        }
        // Slender inner mullions between the 3 arches
        for (const mOff of [-0.58, 0.58]) {
          addBox(ctx, group, 0.26, 2.0, 0.34, creamMat, cx + mOff, tierY - 0.35, az, false);
        }
      }
      // East (+X) and West (-X) faces
      for (const sSign of [-1, 1]) {
        const ax = cx + sSign * (cornerShaftW / 2 - 0.15);
        for (const aOff of [-1.15, 0, 1.15]) {
          const arch = new THREE.Mesh(barjeelArchGeo, creamMat);
          arch.rotation.y = Math.PI / 2;
          arch.position.set(ax, tierY, cornerNorthZ + aOff);
          group.add(arch);
        }
        for (const mOff of [-0.58, 0.58]) {
          addBox(ctx, group, 0.34, 2.0, 0.26, creamMat, ax, tierY - 0.35, cornerNorthZ + mOff, false);
        }
      }
    }

    // Stepped Barjeel crown parapet cap
    addBox(ctx, group, cornerShaftW + 0.65, 0.48, cornerShaftD + 0.65, creamMat, cx, barjeelBaseY + 5.32, cornerNorthZ);
    addBox(ctx, group, cornerShaftW + 0.92, 0.24, cornerShaftD + 0.92, creamMat, cx, barjeelBaseY + 5.64, cornerNorthZ);

    // Traditional Emirati Wooden Chandal Roof Poles jutting from all 4 sides of the Barjeel!
    const poleY = barjeelBaseY + 5.05;
    for (const pOff of [-1.45, -0.5, 0.5, 1.45]) {
      // North & South projecting timber poles
      addBox(ctx, group, 0.11, 0.11, cornerShaftD + 1.85, timberPoleMat, cx + pOff, poleY, cornerNorthZ, false);
      // East & West projecting timber poles
      addBox(ctx, group, cornerShaftW + 1.85, 0.11, 0.11, timberPoleMat, cx, poleY, cornerNorthZ + pOff, false);
    }
  }

  // ============================================================================
  // 5. NORTH (-Z) CENTRAL SECTION: STEPPED EMIRATI PAVILION (F1–F5) +
  //    ROYAL-BLUE ISLAMIC ARCH WALL & CANTILEVERED BALCONIES (F6–F10)
  // ============================================================================
  const centerInnerW = w - cornerShaftW * 2; // ~16.7m wide between twin corner towers

  // 5A. Floors 1–5 (f = 0..4): Central Projecting Stepped Emirati Pavilion + Flanking Stepped Balconies
  // Lower Pavilion (Floors 1–2, y = 12.0 -> 18.5m): Twin pointed Islamic arches jutting forward
  const pav1H = floorH * 2;
  addBox(ctx, group, 5.2, pav1H, 1.35, sandRecessMat, 0, towerStartY + pav1H / 2, frontZ + 0.15);
  for (const px of [-2.45, 0, 2.45]) {
    addBox(ctx, group, 0.62, pav1H, 1.55, creamMat, px, towerStartY + pav1H / 2, frontZ - 0.25);
  }
  for (const f of [0, 1]) {
    const fy = towerStartY + f * floorH;
    addBox(ctx, group, 5.5, 0.34, 1.65, creamMat, 0, fy + 0.17, frontZ - 0.3);
    for (const ax of [-1.22, 1.22]) {
      addBox(ctx, group, 1.7, 1.8, 0.22, blueGlassMat, ax, fy + 1.4, frontZ + 0.05, false);
      addBox(ctx, group, 1.9, 0.88, 0.1, railMat, ax, fy + 0.78, frontZ - 0.85, false);
      const tArch = new THREE.Mesh(centralTwinArchGeo, creamMat);
      tArch.position.set(ax, fy + floorH - 1.12, frontZ - 0.86);
      group.add(tArch);
    }
  }
  // Pavilion Tier 1 cornice
  addBox(ctx, group, 5.9, 0.42, 1.95, creamMat, 0, towerStartY + pav1H + 0.12, frontZ - 0.35);

  // Upper Pavilion (Floors 3–4, y = 18.5 -> 25.0m): Stepped-in Triple Narrow Arched Emirati Loggia
  const pav2BaseY = towerStartY + pav1H;
  const pav2H = floorH * 2;
  addBox(ctx, group, 4.9, pav2H, 1.55, sandRecessMat, 0, pav2BaseY + pav2H / 2, frontZ - 0.15);
  for (const px of [-2.25, -0.75, 0.75, 2.25]) {
    addBox(ctx, group, 0.38, pav2H, 1.75, creamMat, px, pav2BaseY + pav2H / 2, frontZ - 0.45);
  }
  for (const f of [2, 3]) {
    const fy = towerStartY + f * floorH;
    addBox(ctx, group, 5.1, 0.32, 1.8, creamMat, 0, fy + 0.16, frontZ - 0.45);
    for (const ax of [-1.5, 0, 1.5]) {
      const trArch = new THREE.Mesh(centralTripleArchGeo, creamMat);
      trArch.position.set(ax, fy + floorH - 0.94, frontZ - 1.15);
      group.add(trArch);
    }
  }
  // Dramatic projecting Emirati cornice + wooden chandal poles topping the central pavilion at Floor 5!
  const pavCrownY = pav2BaseY + pav2H;
  addBox(ctx, group, 5.85, 0.46, 2.35, creamMat, 0, pavCrownY + 0.22, frontZ - 0.65);
  addBox(ctx, group, 6.2, 0.26, 2.55, creamMat, 0, pavCrownY + 0.52, frontZ - 0.72);
  for (const px of [-2.1, -1.05, 0, 1.05, 2.1]) {
    addBox(ctx, group, 0.1, 0.1, 1.45, timberPoleMat, px, pavCrownY + 0.08, frontZ - 1.65, false);
  }

  // Flanking open balconies (Left & Right of central pavilion, Floors 1–5)
  for (let f = 0; f < 5; f++) {
    const fy = towerStartY + f * floorH;
    for (const sideSign of [-1, 1]) {
      const bx = sideSign * 5.65;
      // Recessed warm sandstone wall + royal-blue glass windows/doors
      addBox(ctx, group, 4.9, floorH - 0.2, 0.25, sandRecessMat, bx, fy + floorH / 2, frontZ + 0.45, false);
      addBox(ctx, group, 1.65, 1.95, 0.26, blueGlassMat, bx - sideSign * 0.95, fy + 1.45, frontZ + 0.35, false);
      addBox(ctx, group, 1.45, 1.95, 0.26, blueGlassMat, bx + sideSign * 1.15, fy + 1.45, frontZ + 0.35, false);
      // Projecting balcony slab + dark iron horizontal railing
      addBox(ctx, group, 5.1, 0.32, 1.15, creamMat, bx, fy + 0.16, frontZ - 0.15);
      addBox(ctx, group, 4.95, 0.88, 0.08, latticeMat, bx, fy + 0.76, frontZ - 0.66, false);
      addBox(ctx, group, 5.0, 0.08, 0.12, railMat, bx, fy + 1.2, frontZ - 0.66, false);
    }
  }

  // 5B. Floors 6–10 (f = 5..9): Signature Royal-Blue Reflective Islamic Arch Curtain Wall!
  const upperGlassBaseY = towerStartY + 5 * floorH;
  const upperGlassH = 5 * floorH;
  // Continuous vivid royal-cobalt glass backdrop spanning the full central recess
  addBox(ctx, group, centerInnerW - 0.5, upperGlassH - 0.2, 0.32, blueGlassMat, 0, upperGlassBaseY + upperGlassH / 2, frontZ + 0.22, false);

  // Cream Islamic arch lattice framing 5 vertical arched bays across Floors 6–10
  const archBayXs = [-6.2, -3.1, 0, 3.1, 6.2];
  // Vertical cream mullions separating the 5 royal-blue arched bays
  for (const mx of [-7.75, -4.65, -1.55, 1.55, 4.65, 7.75]) {
    addBox(ctx, group, 0.72, upperGlassH, 0.48, creamMat, mx, upperGlassBaseY + upperGlassH / 2, frontZ + 0.08);
  }
  for (let f = 5; f < floorCount; f++) {
    const fy = towerStartY + f * floorH;
    // Horizontal spandrel bar + pointed Islamic arch head in every bay
    addBox(ctx, group, centerInnerW - 0.4, 0.38, 0.44, creamMat, 0, fy + 0.19, frontZ + 0.08, false);
    for (const ax of archBayXs) {
      const uArch = new THREE.Mesh(upperBlueArchGeo, creamMat);
      uArch.position.set(ax, fy + floorH - 1.15, frontZ + 0.06);
      group.add(uArch);
    }
  }

  // Two signature stacked heavy cantilevered cream balconies jutting boldly from the blue glass wall (Floors 7 & 8!)
  for (const bf of [7, 8]) {
    const by = towerStartY + bf * floorH;
    // Deep cantilevered balcony slab & thick curved-feel stepped cream parapet wall
    addBox(ctx, group, 4.85, 0.42, 1.85, creamMat, 0, by + 0.21, frontZ - 0.72);
    addBox(ctx, group, 4.85, 1.05, 0.34, creamMat, 0, by + 0.92, frontZ - 1.48);
    addBox(ctx, group, 0.34, 1.05, 1.65, creamMat, -2.26, by + 0.92, frontZ - 0.68);
    addBox(ctx, group, 0.34, 1.05, 1.65, creamMat, 2.26, by + 0.92, frontZ - 0.68);
    // Warm-taupe underside shadow soffit trim
    addBox(ctx, group, 4.6, 0.16, 1.55, warmStoneMat, 0, by - 0.05, frontZ - 0.64, false);
  }
  // Small side cantilevered balconies flanking the blue glass at Floor 6 (matching Photo 2 & 3)
  const f6y = towerStartY + 5 * floorH;
  for (const sx of [-6.2, 6.2]) {
    addBox(ctx, group, 3.1, 0.34, 1.15, creamMat, sx, f6y + 0.17, frontZ - 0.38);
    addBox(ctx, group, 2.95, 0.82, 0.1, railMat, sx, f6y + 0.72, frontZ - 0.9, false);
  }

  // Main Central Roof Parapet (above Floor 10 between the twin corner Barjeels)
  addBox(ctx, group, centerInnerW + 0.6, 1.15, 1.0, creamMat, 0, h + 0.55, frontZ + 0.18);
  addBox(ctx, group, centerInnerW + 0.8, 0.28, 1.2, creamMat, 0, h + 1.2, frontZ + 0.18);

  // ============================================================================
  // 6. EAST (+X) & WEST (-X) LONG SIDE FACADES (10 UPPER RESIDENTIAL FLOORS)
  // ============================================================================
  // 6A. East (+X) Side (Photo 1): Vertical "DRIVEN · FOR RENT" Banner + Stacked Recessed Balconies
  const eastX = hw;
  // Mount the tall vertical Driven Properties banner near the NE corner pier (Floors 3–8)
  addPlane(ctx, group, 3.2, 14.2, drivenBannerMat, eastX + 0.24, towerStartY + 13.5, -hd + 6.8, Math.PI / 2);

  // 7 deep recessed balcony bays running south along the East (+X) side behind the banner pier
  for (let f = 0; f < floorCount; f++) {
    const fy = towerStartY + f * floorH;
    // Continuous subtle taupe spandrel beltline along the East flank
    addBox(ctx, group, 0.16, 0.42, d - cornerShaftD * 2, taupeBandMat, eastX - 0.42, fy + 0.21, 0, false);

    for (let b = 0; b < 7; b++) {
      const bz = -hd + 10.6 + b * 4.35;
      // Recessed warm sandstone alcove + dark window
      addBox(ctx, group, 0.28, floorH - 0.55, 3.35, sandRecessMat, eastX - 0.56, fy + floorH / 2 + 0.08, bz, false);
      addBox(ctx, group, 0.26, 1.75, 1.9, sideWinMat, eastX - 0.46, fy + 1.45, bz, false);
      // Cream balcony slab + dark railing
      addBox(ctx, group, 0.82, 0.3, 3.65, creamMat, eastX - 0.18, fy + 0.18, bz, false);
      addBox(ctx, group, 0.1, 0.88, 3.45, latticeMat, eastX + 0.18, fy + 0.74, bz, false);
      // Top floor arched window head
      if (f === floorCount - 1) {
        const eArch = new THREE.Mesh(topSideArchGeo, creamMat);
        eArch.rotation.y = Math.PI / 2;
        eArch.position.set(eastX - 0.24, fy + floorH - 0.9, bz);
        group.add(eArch);
      }
    }
  }
  // Vertical cream fins separating East balcony bays
  for (let b = 0; b <= 7; b++) {
    const fz = -hd + 8.42 + b * 4.35;
    addBox(ctx, group, 0.65, towerCoreH, 0.68, creamMat, eastX - 0.2, towerStartY + towerCoreH / 2, fz);
  }

  // 6B. West (-X) Side (Photos 2 & 3): 9 Rhythmic Bays of Recessed Square/Arched Windows + Mid Notch
  for (let f = 0; f < floorCount; f++) {
    const fy = towerStartY + f * floorH;
    addBox(ctx, group, 0.16, 0.38, d - cornerShaftD, taupeBandMat, westX + 0.42, fy + 0.19, 1.6, false);

    for (let b = 0; b < 9; b++) {
      const bz = -hd + 6.9 + b * 3.75;
      addBox(ctx, group, 0.26, 1.68, 1.78, sideWinMat, westX + 0.44, fy + 1.5, bz, false);
      addBox(ctx, group, 0.18, 0.14, 1.98, creamMat, westX + 0.38, fy + 0.62, bz, false);
      if (f === floorCount - 1) {
        const wArch = new THREE.Mesh(topSideArchGeo, creamMat);
        wArch.rotation.y = Math.PI / 2;
        wArch.position.set(westX + 0.36, fy + floorH - 0.88, bz);
        group.add(wArch);
      }
    }
  }
  // Slender vertical cream pilasters framing the West bays
  for (let b = 0; b <= 9; b++) {
    const pz = -hd + 5.02 + b * 3.75;
    addBox(ctx, group, 0.36, towerCoreH, 0.56, creamMat, westX + 0.38, towerStartY + towerCoreH / 2, pz, false);
  }

  // ============================================================================
  // 7. SOUTH (+Z) REAR FACADE + ROOFTOP PARAPET & REAR CORNER TURRETS
  // ============================================================================
  const backZ = hd;
  // South rear facade keeps consistent Emirati cream rhythm with blue accent stair core
  addBox(ctx, group, 4.6, towerCoreH, 0.32, blueGlassMat, 0, towerStartY + towerCoreH / 2, backZ - 0.42, false);
  for (let f = 0; f < floorCount; f++) {
    const fy = towerStartY + f * floorH;
    addBox(ctx, group, w - 1.2, 0.35, 0.36, taupeBandMat, 0, fy + 0.18, backZ - 0.44, false);
    for (const bx of [-8.8, -5.2, 5.2, 8.8]) {
      addBox(ctx, group, 2.0, 1.65, 0.26, sideWinMat, bx, fy + 1.48, backZ - 0.44, false);
    }
  }

  // Perimeter main roof parapet + rear corner turrets + rooftop mechanical penthouse
  addBox(ctx, group, w + 0.5, 1.05, d + 0.5, creamMat, 0, h + 0.52, 0);
  addBox(ctx, group, w - 1.6, 0.12, d - 1.6, mats.rooftopConcrete, 0, h + 0.88, 0, false);
  // Rear SW & SE corner mini-barjeel turrets (balancing the skyline from all orbit angles)
  for (const rcx of cornerXs) {
    const rearZ = backZ - 2.3;
    addBox(ctx, group, 4.2, 3.6, 4.2, creamMat, rcx, h + 2.3, rearZ);
    addBox(ctx, group, 4.6, 0.35, 4.6, creamMat, rcx, h + 4.2, rearZ);
    for (const pOff of [-1.2, 0, 1.2]) {
      addBox(ctx, group, 0.1, 0.1, 5.4, timberPoleMat, rcx + pOff, h + 3.85, rearZ, false);
      addBox(ctx, group, 5.4, 0.1, 0.1, timberPoleMat, rcx, h + 3.85, rearZ + pOff, false);
    }
  }
  // Central elevator/HVAC penthouse box set back on roof
  addBox(ctx, group, 8.4, 2.8, 10.5, creamMat, 0, h + 2.1, 2.5);
  for (const acZ of [-5.5, 10.5]) {
    addBox(ctx, group, 2.6, 1.35, 1.8, mats.acCondenserUnit, -3.5, h + 1.55, acZ, false);
    addBox(ctx, group, 2.6, 1.35, 1.8, mats.acCondenserUnit, 3.5, h + 1.55, acZ, false);
  }
}
