import * as THREE from 'three';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';

export interface AlDonaBuildingDimensions {
  width: number;
  depth: number;
  height: number;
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

/**
 * Creates a horizontal bowed/convex slab or parapet extrusion facing -Z (North / Street 26).
 * Centered at X = 0; back edge at Z = 0, bowed front apex at Z = -(depth + bowDepth).
 * Extruded along Y from 0 to height (centered in Y around height/2 when placed).
 */
function createBowedSlabGeo(
  ctx: SceneBuildContext,
  width: number,
  baseDepth: number,
  bowDepth: number,
  height: number,
  segments = 16,
): THREE.BufferGeometry {
  const hw = width / 2;
  const shape = new THREE.Shape();
  // Shape lives in XY; we rotateX(Math.PI/2) so shape +Y maps to +Z and shape -Y maps to -Z
  // Wait: simpler — shape X = world X, shape Y = world -Z (so positive shape Y projects toward -Z),
  // then rotateX(-Math.PI/2) maps shape (x, y, z_ext) -> world (x, z_ext, -y)!
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, baseDepth);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = -hw + t * width;
    const bulge = Math.sin(t * Math.PI) * bowDepth;
    shape.lineTo(x, baseDepth + bulge);
  }
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  // Rotate so extrusion axis (+Z) becomes +Y, and shape +Y becomes -Z (facing Street 26)
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return ctx.geometries.trackUnique(geo);
}

/**
 * Creates a thin curved railing ribbon facing -Z matching the bowed slab front edge.
 */
function createBowedRailGeo(
  ctx: SceneBuildContext,
  width: number,
  baseDepth: number,
  bowDepth: number,
  thickness: number,
  height: number,
  segments = 16,
): THREE.BufferGeometry {
  const hw = width / 2;
  const shape = new THREE.Shape();
  // Outer bowed edge
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = -hw + t * width;
    const y = baseDepth + Math.sin(t * Math.PI) * bowDepth;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  // Inner edge (offset back by thickness)
  for (let i = segments; i >= 0; i--) {
    const t = i / segments;
    const x = -hw + t * width;
    const y = baseDepth + Math.sin(t * Math.PI) * bowDepth - thickness;
    shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return ctx.geometries.trackUnique(geo);
}

/**
 * Creates a vertical semicircular Roman arch spandrel block in XY (extruded along Z).
 * Bottom of arch springline is at Y = 0; arch radius = spanW / 2; top of spandrel = archR + headH.
 */
function createRomanArchSpandrelGeo(
  ctx: SceneBuildContext,
  spanW: number,
  headH: number,
  thickness: number,
): THREE.BufferGeometry {
  const r = spanW / 2;
  const topY = r + headH;
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.absarc(0, 0, r, Math.PI, 0, true);
  shape.lineTo(r, topY);
  shape.lineTo(-r, topY);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return ctx.geometries.trackUnique(geo);
}

/**
 * Creates a curved-top rooftop wing parapet pierced by a real circular oculus hole.
 * `sideSign = -1` (West wing, sweeps higher toward -X) or `+1` (East wing, sweeps higher toward +X).
 */
function createOculusWingParapetGeo(
  ctx: SceneBuildContext,
  width: number,
  innerH: number,
  outerH: number,
  thickness: number,
  sideSign: -1 | 1,
): THREE.BufferGeometry {
  const hw = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  if (sideSign > 0) {
    // East wing (+X is outer peak)
    shape.lineTo(hw, outerH);
    shape.quadraticCurveTo(hw * 0.1, outerH * 0.92, -hw, innerH);
  } else {
    // West wing (-X is outer peak)
    shape.lineTo(hw, innerH);
    shape.quadraticCurveTo(-hw * 0.1, outerH * 0.92, -hw, outerH);
  }
  shape.closePath();

  // Circular oculus porthole near outer crest
  const hole = new THREE.Path();
  const hx = sideSign * (hw - 1.15);
  const hy = outerH - 1.05;
  hole.absarc(hx, hy, 0.56, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 14,
  });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return ctx.geometries.trackUnique(geo);
}

/**
 * Creates the iconic curved caramel-terracotta center crown crest with top circular oculus hole.
 */
function createCenterCrownWallGeo(
  ctx: SceneBuildContext,
  width: number,
  sideH: number,
  apexH: number,
  thickness: number,
): THREE.BufferGeometry {
  const hw = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, sideH);
  shape.quadraticCurveTo(0, apexH + 0.55, -hw, sideH);
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, apexH - 0.85, 0.58, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return ctx.geometries.trackUnique(geo);
}

/**
 * Builds the photo-calibrated 3D model of Al Dona Building (south side of Street 26 across from
 * the Street 35 T-junction, immediately east of Ghantoot Tower).
 *
 * Orientation (rotationY ≈ 0):
 * - `-Z` = North (Main Front Facade facing Street 26 & Street 35 Yield sign)
 * - `+Z` = South (Rear facade toward Street 28)
 * - `-X` = West (Flank facing Ghantoot Tower)
 * - `+X` = East (Flank facing Street 35 / SBK Building)
 */
export function buildAlDonaBuilding(
  group: THREE.Group,
  dims: AlDonaBuildingDimensions,
  ctx: SceneBuildContext,
): void {
  const mats = ctx.materials;
  const w = dims.width; // 24m
  const d = dims.depth; // 42m
  const h = dims.height; // 46m main parapet (sculpted crown peaks at ~50.4m)
  const hw = w / 2;
  const hd = d / 2;
  const frontZ = -hd;

  // ---- Building-owned photo-matched materials (auto-disposed via ctx.signage) ----
  const caramelMat = ctx.signage.getOrCreate('al_dona_caramel_terracotta', {
    width: 256,
    height: 256,
    roughness: 0.74,
    metalness: 0.04,
    draw: (c) => {
      c.fillStyle = '#ae774e';
      c.fillRect(0, 0, 256, 256);
      // Subtle plaster grain
      for (let i = 0; i < 900; i++) {
        const x = (i * 73) % 256;
        const y = (i * 137) % 256;
        c.fillStyle = i % 2 === 0 ? 'rgba(255,240,220,0.05)' : 'rgba(60,30,10,0.05)';
        c.fillRect(x, y, 3, 3);
      }
    },
  });

  const deepTerracottaShadowMat = ctx.signage.getOrCreate('al_dona_recess_terracotta', {
    width: 128,
    height: 128,
    roughness: 0.84,
    metalness: 0.02,
    draw: (c) => {
      c.fillStyle = '#8b5e3c';
      c.fillRect(0, 0, 128, 128);
    },
  });

  // Warm golden-ochre veined travertine marble ground plinth cladding (Photos 1 & 2)
  const goldenMarbleMat = ctx.signage.getOrCreate('al_dona_golden_marble', {
    width: 512,
    height: 256,
    roughness: 0.36,
    metalness: 0.08,
    draw: (c) => {
      const grad = c.createLinearGradient(0, 0, 512, 256);
      grad.addColorStop(0, '#c8a76c');
      grad.addColorStop(0.35, '#d6b97e');
      grad.addColorStop(0.7, '#ba9456');
      grad.addColorStop(1, '#caa96e');
      c.fillStyle = grad;
      c.fillRect(0, 0, 512, 256);
      // Organic golden-amber stone veining
      for (let i = 0; i < 42; i++) {
        const y0 = (i * 19) % 256;
        c.strokeStyle = i % 3 === 0 ? 'rgba(130,90,38,0.22)' : 'rgba(248,236,204,0.24)';
        c.lineWidth = 1.5 + (i % 3);
        c.beginPath();
        c.moveTo(0, y0);
        c.bezierCurveTo(160, y0 + ((i % 5) - 2) * 14, 340, y0 - ((i % 4) - 1.5) * 16, 512, y0 + ((i % 3) - 1) * 10);
        c.stroke();
      }
      // Subtle travertine slab joints
      c.strokeStyle = 'rgba(85,62,32,0.28)';
      c.lineWidth = 2;
      for (let x = 0; x <= 512; x += 64) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 256);
        c.stroke();
      }
      for (let y = 0; y <= 256; y += 64) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(512, y);
        c.stroke();
      }
    },
  });

  // Bilingual "AL DONA BUILDING / الدونا" fascia sign on the ground-floor caramel beam (Photos 1 & 2)
  const alDonaSignMat = ctx.signage.getOrCreate('al_dona_facade_sign', {
    width: 1024,
    height: 192,
    roughness: 0.42,
    metalness: 0.15,
    emissiveColor: 0xffe4c4,
    nightEmissiveIntensity: 0.45,
    draw: (c) => {
      c.fillStyle = '#ae774e';
      c.fillRect(0, 0, 1024, 192);
      // Subtle top & bottom shadow bevel lines
      c.fillStyle = 'rgba(55,30,12,0.35)';
      c.fillRect(0, 0, 1024, 10);
      c.fillRect(0, 180, 1024, 12);

      // Left / Center-Left: bold 3D-extruded metallic silver "AL DONA" + "BUILDING"
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '900 84px sans-serif';
      c.fillStyle = '#2d241e';
      c.fillText('AL DONA', 308, 92);
      c.fillStyle = '#d7dce2';
      c.fillText('AL DONA', 304, 88);

      c.font = '700 22px sans-serif';
      c.fillStyle = '#2d241e';
      c.fillText('BUILDING', 306, 144);
      c.fillStyle = '#e5e9ef';
      c.fillText('BUILDING', 304, 142);

      // Right: Arabic "الدونا"
      c.font = '900 84px sans-serif';
      c.fillStyle = '#2d241e';
      c.fillText('الدونا', 762, 98);
      c.fillStyle = '#d7dce2';
      c.fillText('الدونا', 758, 94);
    },
  });

  const creamMat = mats.damasIvoryStucco;
  const darkWindowMat = mats.alGurgWindowBrown;
  const archGlassMat = mats.alNoorConservatoryGlass;
  const balcGlassMat = mats.bronzeBalconyGlass;
  const chromeMat = mats.chromeTrim;
  const darkSteelMat = mats.darkSteel;
  const darkGraniteMat = mats.trioDarkGranite;

  const groundH = 4.6;
  const fasciaH = 1.05;
  const towerStartY = groundH + fasciaH; // 5.65m
  const floorCount = 13;
  const floorH = (h - towerStartY) / floorCount; // ~3.10m per floor

  // ============================================================================
  // 1. GROUND FLOOR GOLDEN TRAVERTINE MARBLE PLINTH & RECESSED LOBBY (y = 0..4.6m)
  // ============================================================================
  // Dark charcoal granite base skirting along sidewalk
  addBox(ctx, group, w + 0.4, 0.38, d + 0.4, darkGraniteMat, 0, 0.19, 0);

  // Main ground podium core clad in warm golden-ochre veined marble (recessed slightly behind upper overhang)
  addBox(ctx, group, w - 0.8, groundH - 0.38, d - 1.2, goldenMarbleMat, 0, 0.38 + (groundH - 0.38) / 2, 0.4);

  // Front golden marble flanking piers framing the recessed central lobby entrance
  addBox(ctx, group, 7.6, groundH - 0.38, 1.8, goldenMarbleMat, -7.8, 0.38 + (groundH - 0.38) / 2, frontZ + 1.15);
  addBox(ctx, group, 7.6, groundH - 0.38, 1.8, goldenMarbleMat, 7.8, 0.38 + (groundH - 0.38) / 2, frontZ + 1.15);
  // Subtle dark address plaque & intercom box on right marble pier
  addBox(ctx, group, 0.55, 0.45, 0.08, darkSteelMat, 5.2, 2.2, frontZ + 0.22, false);

  // Recessed central lobby portal + dark glass double doors + black granite steps
  addBox(ctx, group, 8.2, groundH - 0.2, 2.2, darkGraniteMat, 0, groundH / 2, frontZ + 2.4, false);
  addBox(ctx, group, 5.8, 3.3, 0.18, mats.carGlass, 0, 2.35, frontZ + 1.55, false);
  addBox(ctx, group, 0.14, 3.3, 0.22, darkSteelMat, 0, 2.35, frontZ + 1.52, false);
  addBox(ctx, group, 5.9, 0.14, 0.24, darkSteelMat, 0, 3.95, frontZ + 1.52, false);
  // 4 wide dark granite entrance steps leading up from sidewalk
  for (let s = 0; s < 4; s++) {
    addBox(
      ctx,
      group,
      6.4,
      0.16,
      0.34,
      darkGraniteMat,
      0,
      0.08 + s * 0.16,
      frontZ + 0.35 + s * 0.28,
      false,
    );
  }

  // Overhanging caramel-terracotta fascia cornice beam above ground floor (`y = 4.6..5.65m`)
  addBox(ctx, group, w + 0.6, fasciaH, d + 0.4, caramelMat, 0, groundH + fasciaH / 2, 0.0);
  // Projecting central fascia sign block carrying "AL DONA BUILDING / الدونا"
  addBox(ctx, group, 10.6, 1.25, 1.15, caramelMat, 0, groundH + fasciaH / 2 + 0.1, frontZ - 0.48);
  const signPlane = new THREE.Mesh(ctx.geometries.plane(10.2, 1.18), alDonaSignMat);
  signPlane.position.set(0, groundH + fasciaH / 2 + 0.1, frontZ - 1.07);
  signPlane.rotation.y = Math.PI; // face -Z (North / Street 26)
  group.add(signPlane);

  // Flanking low white compound walls + parking barrier arms (East & West driveways, Photo 1)
  for (const sideSign of [-1, 1]) {
    const wx = sideSign * (hw + 2.6);
    addBox(ctx, group, 3.6, 1.85, 0.35, mats.alNoorWhiteCladding, wx + sideSign * 1.4, 0.92, frontZ + 0.8);
    // Barrier pedestal + red/white arm
    addBox(ctx, group, 0.28, 1.0, 0.28, darkSteelMat, sideSign * (hw + 0.55), 0.5, frontZ + 0.9, false);
    addBox(ctx, group, 2.8, 0.08, 0.08, mats.barrierWhite, sideSign * (hw + 2.0), 0.86, frontZ + 0.9, false);
  }

  // ============================================================================
  // 2. MAIN TOWER BODY CORE (y = 5.65..46.0m)
  // ============================================================================
  const towerH = h - towerStartY;
  // Recessed interior tower core (pulled back from frontZ so bowed drums & recessed central balcony well read with deep shadow)
  addBox(ctx, group, w - 0.4, towerH, d - 3.6, creamMat, 0, towerStartY + towerH / 2, 1.8);

  // ============================================================================
  // 3. TWIN BOWED CREAM-IVORY DRUM SHAFTS (LEFT & RIGHT OF FRONT FACADE)
  // ============================================================================
  const drumW = 6.9;
  const drumBaseD = 2.6;
  const drumBowD = 1.05;
  const drumCentersX = [-7.35, 7.35];

  const drumBodyGeo = createBowedSlabGeo(ctx, drumW, drumBaseD, drumBowD, towerH, 16);
  const drumBandGeo = createBowedSlabGeo(ctx, drumW + 0.24, drumBaseD + 0.08, drumBowD + 0.14, 0.42, 16);

  for (const dx of drumCentersX) {
    const drumMesh = new THREE.Mesh(drumBodyGeo, creamMat);
    drumMesh.position.set(dx, towerStartY, frontZ + 2.4);
    drumMesh.castShadow = true;
    drumMesh.receiveShadow = true;
    group.add(drumMesh);

    // 13 floors of crisp caramel-terracotta horizontal floor bands + dark horizontal-slider windows
    for (let f = 0; f < floorCount; f++) {
      const fy = towerStartY + f * floorH;
      // Caramel-terracotta band wrapping around the curved drum face
      if (f > 0) {
        const band = new THREE.Mesh(drumBandGeo, caramelMat);
        band.position.set(dx, fy - 0.18, frontZ + 2.4);
        band.receiveShadow = true;
        group.add(band);
      }

      // Centered rectangular dark-framed slider window on the apex of the bowed drum
      const winZ = frontZ + 2.4 - (drumBaseD + drumBowD) - 0.03;
      const winY = fy + floorH * 0.54;
      addBox(ctx, group, 2.55, 1.72, 0.16, darkSteelMat, dx, winY, winZ + 0.04, false);
      addBox(ctx, group, 2.38, 1.56, 0.18, darkWindowMat, dx, winY, winZ, false);
      // Crisp white vertical center slider mullion + thin horizontal sill trim
      addBox(ctx, group, 0.07, 1.56, 0.2, mats.alNoorWhiteCladding, dx, winY, winZ - 0.02, false);
      addBox(ctx, group, 2.58, 0.08, 0.22, creamMat, dx, winY - 0.86, winZ - 0.02, false);
    }
  }

  // ============================================================================
  // 4. OUTER FLANKING CURVED TERRACOTTA SIDE BALCONIES (NW & NE CORNERS)
  // ============================================================================
  const cornerBalcSlabGeo = createBowedSlabGeo(ctx, 2.6, 1.25, 0.55, 0.58, 10);
  const cornerBalcGlassGeo = createBowedRailGeo(ctx, 2.52, 1.22, 0.53, 0.08, 0.82, 10);
  const cornerBalcRailGeo = createBowedRailGeo(ctx, 2.56, 1.24, 0.54, 0.11, 0.08, 10);

  for (const sideSign of [-1, 1]) {
    const bx = sideSign * (hw - 0.35);
    for (let f = 1; f < floorCount; f++) {
      const fy = towerStartY + f * floorH;
      const slab = new THREE.Mesh(cornerBalcSlabGeo, caramelMat);
      slab.position.set(bx, fy - 0.18, frontZ + 2.15);
      slab.rotation.y = sideSign * -0.45;
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      const glass = new THREE.Mesh(cornerBalcGlassGeo, balcGlassMat);
      glass.position.set(bx, fy + 0.4, frontZ + 2.15);
      glass.rotation.y = sideSign * -0.45;
      group.add(glass);

      const rail = new THREE.Mesh(cornerBalcRailGeo, chromeMat);
      rail.position.set(bx, fy + 1.22, frontZ + 2.15);
      rail.rotation.y = sideSign * -0.45;
      group.add(rail);
    }
  }

  // ============================================================================
  // 5. CENTRAL RECESSED CURVED TERRACOTTA BALCONY WELL (FLOORS 1–10)
  // ============================================================================
  const centerWellW = 7.7;
  // Shaded recessed back wall behind the central balconies (Floors 1–10)
  const wellH = floorH * 10;
  addBox(ctx, group, centerWellW + 0.4, wellH, 0.45, deepTerracottaShadowMat, 0, towerStartY + wellH / 2, frontZ + 2.75, false);

  // Floor 1 recessed window directly behind the "AL DONA / الدونا" fascia beam
  addBox(ctx, group, 2.6, 1.85, 0.2, darkWindowMat, -1.95, towerStartY + floorH * 0.52, frontZ + 2.5, false);
  addBox(ctx, group, 2.6, 1.85, 0.2, darkWindowMat, 1.95, towerStartY + floorH * 0.52, frontZ + 2.5, false);

  // 9 stacked convex caramel-terracotta balconies (Floors 2–10 -> f = 1..9)
  const centerBalcSlabGeo = createBowedSlabGeo(ctx, centerWellW + 0.3, 2.35, 0.95, 0.58, 18);
  const centerBalcGlassGeo = createBowedRailGeo(ctx, centerWellW + 0.2, 2.32, 0.92, 0.08, 0.86, 18);
  const centerBalcRailGeo = createBowedRailGeo(ctx, centerWellW + 0.26, 2.34, 0.94, 0.11, 0.08, 18);

  for (let f = 1; f <= 9; f++) {
    const fy = towerStartY + f * floorH;
    // Recessed balcony patio doors on left & right of central spine
    addBox(ctx, group, 2.45, 2.1, 0.2, darkWindowMat, -1.95, fy + 1.35, frontZ + 2.5, false);
    addBox(ctx, group, 2.45, 2.1, 0.2, darkWindowMat, 1.95, fy + 1.35, frontZ + 2.5, false);

    // Convex curved terracotta slab projecting toward Street 26 (-Z)
    const slab = new THREE.Mesh(centerBalcSlabGeo, caramelMat);
    slab.position.set(0, fy - 0.18, frontZ + 2.45);
    slab.castShadow = true;
    slab.receiveShadow = true;
    group.add(slab);

    // Smoked glass balustrade + silver chrome top rail
    const glass = new THREE.Mesh(centerBalcGlassGeo, balcGlassMat);
    glass.position.set(0, fy + 0.4, frontZ + 2.45);
    group.add(glass);

    const rail = new THREE.Mesh(centerBalcRailGeo, chromeMat);
    rail.position.set(0, fy + 1.26, frontZ + 2.45);
    group.add(rail);
  }

  // Continuous central vertical caramel-terracotta structural spine bisecting Floors 1–10 (`x = 0`)
  const spineH = floorH * 10 + 1.4;
  addBox(ctx, group, 0.62, spineH, 3.65, caramelMat, 0, towerStartY + spineH / 2 - 0.2, frontZ + 0.95);

  // ============================================================================
  // 6. UPPER 3-STORY STEPPED ROMAN-ARCH DARK GLASS FEATURE (FLOORS 11–13)
  // ============================================================================
  const archBaseY = towerStartY + floorH * 10; // ~36.65m
  const archTotalH = floorH * 3; // ~9.3m
  const archFrontZ = frontZ + 1.35;

  // Solid recessed cream/terracotta backing box framing the upper stepped arch well
  addBox(ctx, group, centerWellW + 0.2, archTotalH + 0.3, 1.5, creamMat, 0, archBaseY + archTotalH / 2, archFrontZ + 0.9);

  // Floor 11 (widest lower step of dark slate-blue reflective curtain glass)
  addBox(ctx, group, 5.4, floorH + 0.1, 0.32, archGlassMat, 0, archBaseY + floorH * 0.5, archFrontZ, false);
  // Floors 12–13 (narrower upper shaft rising into semicircular Roman arch)
  const upperShaftW = 3.6;
  const archSpringY = archBaseY + floorH * 2.25;
  addBox(
    ctx,
    group,
    upperShaftW,
    archSpringY - archBaseY + 1.8,
    0.32,
    archGlassMat,
    0,
    (archBaseY + archSpringY + 1.8) / 2,
    archFrontZ,
    false,
  );

  // Mullion grid across the stepped dark glass window
  for (const mx of [-1.75, -0.88, 0, 0.88, 1.75]) {
    const mh = Math.abs(mx) > 1.2 ? floorH : archTotalH - 0.6;
    const my = Math.abs(mx) > 1.2 ? archBaseY + floorH * 0.5 : archBaseY + mh / 2;
    addBox(ctx, group, 0.08, mh, 0.38, darkSteelMat, mx, my, archFrontZ - 0.04, false);
  }
  for (let m = 0; m < 4; m++) {
    const mw = m < 2 ? 5.4 : upperShaftW;
    addBox(ctx, group, mw, 0.09, 0.38, darkSteelMat, 0, archBaseY + m * 2.05 + 0.9, archFrontZ - 0.04, false);
  }

  // Stepped caramel-terracotta framing pilasters & semicircular Roman arch spandrel!
  // Lower step piers (Floor 11)
  addBox(ctx, group, 0.95, floorH, 0.55, caramelMat, -3.15, archBaseY + floorH * 0.5, archFrontZ - 0.12);
  addBox(ctx, group, 0.95, floorH, 0.55, caramelMat, 3.15, archBaseY + floorH * 0.5, archFrontZ - 0.12);
  // Upper narrower step piers (Floors 12–13)
  addBox(ctx, group, 1.1, floorH * 2, 0.55, caramelMat, -2.35, archBaseY + floorH * 2.0, archFrontZ - 0.12);
  addBox(ctx, group, 1.1, floorH * 2, 0.55, caramelMat, 2.35, archBaseY + floorH * 2.0, archFrontZ - 0.12);

  // Sculpted Roman arch spandrel over top of dark glass window
  const archSpandrelGeo = createRomanArchSpandrelGeo(ctx, upperShaftW, 0.85, 0.62);
  const archSpandrel = new THREE.Mesh(archSpandrelGeo, caramelMat);
  archSpandrel.position.set(0, archSpringY - 0.15, archFrontZ - 0.14);
  archSpandrel.castShadow = true;
  archSpandrel.receiveShadow = true;
  group.add(archSpandrel);

  // ============================================================================
  // 7. ICONIC SCULPTED ROOFTOP CROWN (CENTER CARAMEL DRUM + TWIN WHITE OCULUS WINGS)
  // ============================================================================
  // Main roof parapet slab
  addBox(ctx, group, w + 0.2, 0.8, d - 1.0, creamMat, 0, h + 0.4, 0.5);

  // Center curved convex caramel-terracotta drum crown with real circular oculus hole (Photos 1 & 2)
  const centerCrownDrumGeo = createBowedSlabGeo(ctx, 8.2, 2.2, 1.15, 3.3, 18);
  const centerCrownDrum = new THREE.Mesh(centerCrownDrumGeo, caramelMat);
  centerCrownDrum.position.set(0, h - 0.1, frontZ + 2.45);
  centerCrownDrum.castShadow = true;
  centerCrownDrum.receiveShadow = true;
  group.add(centerCrownDrum);

  const centerCrownWallGeo = createCenterCrownWallGeo(ctx, 8.2, 2.8, 4.1, 0.55);
  const centerCrownWall = new THREE.Mesh(centerCrownWallGeo, caramelMat);
  centerCrownWall.position.set(0, h + 0.1, frontZ - 0.52);
  centerCrownWall.castShadow = true;
  centerCrownWall.receiveShadow = true;
  group.add(centerCrownWall);

  // Twin slender lightning / finial rods at top crest of center caramel crown (visible in Photos 1 & 2)
  addBox(ctx, group, 0.08, 1.6, 0.08, darkSteelMat, -0.95, h + 4.4, frontZ - 0.55, false);
  addBox(ctx, group, 0.08, 1.4, 0.08, darkSteelMat, 1.15, h + 4.2, frontZ - 0.55, false);

  // Left & Right sweeping white/ivory parapet wings pierced with real circular oculus holes!
  for (const sideSign of [-1, 1] as const) {
    const wingGeo = createOculusWingParapetGeo(ctx, 7.2, 2.4, 4.4, 0.65, sideSign);
    const wing = new THREE.Mesh(wingGeo, creamMat);
    wing.position.set(sideSign * 7.45, h - 0.1, frontZ - 0.65);
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);

    // Side return parapet connecting front wing back along East/West roof edges
    addBox(ctx, group, 0.65, 2.0, d - 3.5, creamMat, sideSign * (hw - 0.35), h + 1.0, 1.6);
  }

  // Rooftop mechanical penthouse & AC units (set back cleanly from front crown)
  addBox(ctx, group, 9.6, 2.8, 12.0, creamMat, 0, h + 1.8, 4.0);
  addBox(ctx, group, 9.9, 0.35, 12.3, caramelMat, 0, h + 3.25, 4.0);
  for (const az of [-6.0, -3.2, 12.5, 15.2]) {
    addBox(ctx, group, 2.4, 1.15, 1.6, mats.alNoorSlateBand, -5.2, h + 0.95, az, false);
    addBox(ctx, group, 2.4, 1.15, 1.6, mats.alNoorSlateBand, 5.2, h + 0.95, az, false);
  }

  // ============================================================================
  // 8. LONG EAST (+X) & WEST (-X) FLANKS (42m DEPTH — VISIBLE ON LEFT OF PHOTO 2)
  // ============================================================================
  const sideBaysZ = [-14.2, -9.8, -5.4, -1.0, 3.4, 7.8, 12.2, 16.4];
  for (const sideSign of [-1, 1]) {
    const fx = sideSign * (hw - 0.15);
    // Horizontal caramel-terracotta floor bands along the full 42m flanks
    for (let f = 1; f < floorCount; f++) {
      const fy = towerStartY + f * floorH;
      addBox(ctx, group, 0.32, 0.34, d - 2.6, caramelMat, fx + sideSign * 0.06, fy - 0.18, 1.1, false);
    }

    // Rhythmic side windows & alternating recessed/projecting caramel balconies
    for (let b = 0; b < sideBaysZ.length; b++) {
      const bz = sideBaysZ[b];
      const isBalconyBay = b === 1 || b === 4 || b === 6;
      for (let f = 0; f < floorCount; f++) {
        const fy = towerStartY + f * floorH;
        if (isBalconyBay && f >= 1) {
          addBox(ctx, group, 0.24, 1.95, 2.8, darkWindowMat, fx, fy + 1.35, bz, false);
          addBox(ctx, group, 1.15, 0.42, 3.4, caramelMat, fx + sideSign * 0.45, fy - 0.12, bz, false);
          addBox(ctx, group, 0.08, 0.85, 3.3, balcGlassMat, fx + sideSign * 0.96, fy + 0.52, bz, false);
          addBox(ctx, group, 0.1, 0.07, 3.36, chromeMat, fx + sideSign * 0.96, fy + 0.96, bz, false);
        } else {
          addBox(ctx, group, 0.22, 1.55, 2.05, darkWindowMat, fx + sideSign * 0.02, fy + floorH * 0.54, bz, false);
          addBox(ctx, group, 0.24, 1.55, 0.07, mats.alNoorWhiteCladding, fx + sideSign * 0.05, fy + floorH * 0.54, bz, false);
        }
      }
    }
  }

  // ============================================================================
  // 9. SOUTH (+Z) REAR FACADE
  // ============================================================================
  const rearZ = hd - 0.15;
  for (let f = 0; f < floorCount; f++) {
    const fy = towerStartY + f * floorH;
    if (f > 0) {
      addBox(ctx, group, w - 0.4, 0.34, 0.3, caramelMat, 0, fy - 0.18, rearZ + 0.06, false);
    }
    for (const rx of [-7.6, -3.2, 3.2, 7.6]) {
      addBox(ctx, group, 2.2, 1.6, 0.22, darkWindowMat, rx, fy + floorH * 0.54, rearZ + 0.04, false);
    }
  }
}
