import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Builds a right-handed extruded curved balcony slab bowing outward toward +X (East / 19A St).
 */
function createBowedSlabGeometry(
  spanZ: number,
  baseDepthX: number,
  bowOutX: number,
  thicknessY: number,
): THREE.BufferGeometry {
  const halfSpan = spanZ / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-halfSpan, 0);
  shape.lineTo(-halfSpan, baseDepthX);
  shape.quadraticCurveTo(0, baseDepthX + 2 * bowOutX, halfSpan, baseDepthX);
  shape.lineTo(halfSpan, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thicknessY,
    bevelEnabled: false,
    curveSegments: 14,
  });
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a curved glass balustrade ribbon matching the exact quadratic Bezier bow of `createBowedSlabGeometry`.
 */
function createBowedGlassRibbonGeometry(
  spanZ: number,
  baseDepthX: number,
  bowOutX: number,
  heightY: number,
  segments = 14,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = (t - 0.5) * spanZ;
    const x = baseDepthX + 4 * bowOutX * t * (1 - t);
    positions.push(x, 0, z);
    uvs.push(t, 0);
    positions.push(x, heightY, z);
    uvs.push(t, 1);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b, b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the gently arched central butter-yellow pediment crowning the East (+X) roofline of Building 24.
 */
function createArchedPedimentGeometry(
  spanZ: number,
  baseH: number,
  archRise: number,
  thicknessX: number,
): THREE.BufferGeometry {
  const halfSpan = spanZ / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-halfSpan, 0);
  shape.lineTo(-halfSpan, baseH);
  shape.quadraticCurveTo(0, baseH + 2 * archRise, halfSpan, baseH);
  shape.lineTo(halfSpan, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thicknessX,
    bevelEnabled: false,
    curveSegments: 16,
  });
  // Map (shapeX=z, shapeY=y, extrudeZ=x) -> (+x=extrudeZ, +y=shapeY, +z=-shapeX)
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 19A St West — Building 24 (5-Story G+4 Butter-Yellow & Off-White Curved-Balcony Residence)
 * (OSM way 377464293)
 *
 * Dec 2025 Street View verified details:
 * - 5 stories (G+4, height ~18.4 m), butter-yellow & crisp off-white stucco matching Building 26's height.
 * - East (+X, 19A St front, D = 24.01 m):
 *   - Central gently bowed/curved butter-yellow balcony slabs with curved reflective blue-tinted glass
 *     balustrades & silver handrails, split down the center by a slim crisp off-white vertical pier.
 *   - Gently arched central butter-yellow roof pediment with a small circular blue-and-white crest medallion.
 *   - Inner crisp off-white vertical window strips + outer butter-yellow framed corner piers with inset
 *     white vertical stripes and recessed rectangular roof reliefs.
 *   - Ground floor: warm tan travertine-framed recessed lobby with steps, handrails, and an RTA 241C sign
 *     post in front; twin wide segmentally-arched open recessed parking tunnels with red/white boom barriers;
 *     south yellow louvered wall meeting Building 26; north grooved yellow wall meeting Ahmed Farooq Building.
 */
export class WestBuilding24YellowBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_bldg_24_yellow',
    name: 'Building 24 (19A St West Butter-Yellow)',
    godotSlug: 'street19a_west_bldg_24_yellow',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story (G+4) butter-yellow and crisp off-white residential building on 19A St West with smooth bowed blue-glass central balconies, an arched roof pediment with circular medallion, framed corner piers, twin arched open parking tunnels with boom barriers, travertine-framed recessed lobby with RTA 241C post, and louvered courtyard walls.',
    position: { x: -213.91, y: 0, z: 247.39 },
    rotationY: 0.0307,
    bounds: { x: 21.11, y: 18.4, z: 24.01 },
    focusCamera: { x: -178.0, y: 8.5, z: 247.39 },
    focusTarget: { x: -213.91, y: 9.0, z: 247.39 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 21.11;
    const D = 24.01;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.45;
    const upperFloors = 4;
    const floorH = 3.05;
    const totalH = groundH + upperFloors * floorH; // 16.65 m
    const eastX = hw - 0.4;
    const coreRecessX = eastX - 0.88;

    // Horizontally grooved butter-yellow ground wall texture (Photos 5 & 6)
    const groovedYellowMat = ctx.signage.getOrCreate('west_bldg_24_v2_grooved_yellow', {
      width: 256,
      height: 256,
      repeatX: 2,
      repeatY: 1,
      roughness: 0.84,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = '#e4dc9e';
        c.fillRect(0, 0, w, h);
        for (let y = 24; y < h; y += 34) {
          c.fillStyle = 'rgba(130, 122, 68, 0.25)';
          c.fillRect(0, y, w, 3);
          c.fillStyle = 'rgba(255, 255, 240, 0.28)';
          c.fillRect(0, y + 3, w, 2);
        }
      },
    });

    // Crisp split rectangular blue-grey window texture
    const splitWinMat = ctx.signage.getOrCreate('west_bldg_24_v2_split_win', {
      width: 192,
      height: 160,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xffe4b5,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.4,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#224568');
        grad.addColorStop(0.5, '#3d6e96');
        grad.addColorStop(1, '#18344f');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f1f5f9';
        c.lineWidth = 10;
        c.strokeRect(5, 5, w - 10, h - 10);
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(w / 2, 0);
        c.lineTo(w / 2, h);
        c.stroke();
      },
    });

    // Curved reflective blue-glass balcony railing texture with silver aluminum handrail & subtle mullions
    const curvedBlueGlassMat = ctx.signage.getOrCreate('west_bldg_24_v2_curved_blue_glass', {
      width: 512,
      height: 128,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      roughness: 0.12,
      metalness: 0.48,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#1d538a');
        grad.addColorStop(0.38, '#3978b5');
        grad.addColorStop(0.72, '#1f5a91');
        grad.addColorStop(1, '#16426e');
        c.fillStyle = grad;
        c.fillRect(0, 12, w, h - 18);
        // Crisp silver aluminum top & bottom rails
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 0, w, 12);
        c.fillRect(0, h - 8, w, 8);
        // Subtle vertical aluminum stanchions
        for (let i = 0; i <= 8; i++) {
          c.fillRect((w / 8) * i - 3, 0, 6, h);
        }
      },
    });

    // Circular blue-and-white medallion at the apex of the central roof pediment (Photo 7!)
    const crestMedallionMat = ctx.signage.getOrCreate('west_bldg_24_v2_crest_medallion', {
      width: 128,
      height: 128,
      transparent: true,
      alphaTest: 0.4,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.arc(w / 2, h / 2, 54, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#2563a6';
        c.beginPath();
        c.arc(w / 2, h / 2, 42, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#fef3c7';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(w / 2, h / 2, 26, 0, Math.PI * 2);
        c.stroke();
      },
    });

    // Segmental arch opening fascia overlay for the twin ground parking tunnels
    const archHeaderMat = ctx.signage.getOrCreate('west_bldg_24_v2_arch_spandrel', {
      width: 256,
      height: 128,
      transparent: true,
      alphaTest: 0.4,
      roughness: 0.84,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#e6dd9c';
        c.beginPath();
        c.rect(0, 0, w, h);
        c.moveTo(0, h);
        c.quadraticCurveTo(w / 2, -16, w, h);
        c.closePath();
        c.fill('evenodd');
      },
    });

    // ==================== MAIN MASSING (G + 4 = 5 STORIES) ====================
    const tunnelDepth = 7.2;
    const rearGroundW = W - tunnelDepth - 0.5;
    this.addBox(ctx, group, rearGroundW, groundH, D - 0.35, groovedYellowMat, -hw + 0.3 + rearGroundW / 2, groundH / 2, 0);

    // Ground floor outer corners & central travertine-framed recessed lobby enclosure
    for (const side of [-1, 1] as const) {
      this.addBox(
        ctx,
        group,
        tunnelDepth + 0.2,
        groundH,
        4.1,
        groovedYellowMat,
        eastX - (tunnelDepth + 0.2) / 2,
        groundH / 2,
        side * 9.9,
      );
    }
    this.addBox(
      ctx,
      group,
      tunnelDepth - 0.75,
      groundH,
      4.9,
      mats.fillerSandstone,
      eastX - 0.75 - (tunnelDepth - 0.75) / 2,
      groundH / 2,
      0,
    );
    // Continuous flat ground-floor header beam above tunnels & lobby
    this.addBox(ctx, group, 0.95, 0.72, D - 0.25, groovedYellowMat, eastX - 0.45, groundH - 0.36, 0);

    // Upper 4-story recessed structural core
    const upperCoreW = W - 1.3;
    this.addBox(
      ctx,
      group,
      upperCoreW,
      totalH - groundH,
      D - 0.4,
      mats.butterYellowStucco,
      -hw + 0.4 + upperCoreW / 2,
      groundH + (totalH - groundH) / 2,
      0,
    );

    // Roof parapet, coping & low rooftop mechanical room
    this.addBox(ctx, group, W - 0.45, 0.82, D - 0.2, mats.butterYellowStucco, -0.1, totalH + 0.41, 0);
    this.addBox(ctx, group, W - 0.15, 0.22, D + 0.1, mats.alNoorWhiteCladding, -0.1, totalH + 0.88, 0);
    this.addBox(ctx, group, 6.6, 1.5, 7.0, mats.butterYellowStucco, -2.2, totalH + 0.75, 0);
    this.addBox(ctx, group, W - 1.8, 0.16, D - 1.6, mats.rooftopConcrete, -0.1, totalH + 0.08, 0, false);

    // ==================== EAST (+X) GROUND FLOOR: TRAVERTINE LOBBY, ARCHED TUNNELS & RTA 241C ====================
    // Warm tan travertine stone portal surround framing the recessed central lobby (Photo 7!)
    this.addBox(ctx, group, 0.75, groundH - 0.1, 0.65, mats.fillerSandstone, eastX - 0.32, (groundH - 0.1) / 2, -2.35);
    this.addBox(ctx, group, 0.75, groundH - 0.1, 0.65, mats.fillerSandstone, eastX - 0.32, (groundH - 0.1) / 2, 2.35);
    this.addBox(ctx, group, 0.78, 0.85, 5.35, mats.fillerSandstone, eastX - 0.32, groundH - 0.45, 0);
    // Lobby glass door, steps & white metal handrail inside travertine alcove
    this.addBox(ctx, group, 0.18, 3.05, 3.4, mats.trioBlueGlass, eastX - 0.7, 1.88, 0, false);
    for (let st = 0; st < 3; st++) {
      this.addBox(ctx, group, 0.9 - st * 0.22, 0.14, 3.6, mats.curbstone, eastX - 0.32 - st * 0.11, st * 0.14 + 0.07, 0, false);
    }
    this.addBox(ctx, group, 0.85, 0.06, 0.06, mats.alNoorWhiteCladding, eastX - 0.25, 0.95, -1.65, false);
    // Red fire-alarm panel on south lobby pier
    this.addBox(ctx, group, 0.14, 0.65, 0.42, mats.barrierRed, eastX + 0.08, 1.15, 3.05, false);
    // Blue-and-white RTA Paid Parking Zone 241C sign post right in front of the lobby (Photo 7!)
    const rtaPost = ctx.furniture.createRtaParkingPost();
    rtaPost.position.set(eastX + 1.15, 0.02, -0.35);
    rtaPost.rotation.y = Math.PI / 2;
    group.add(rtaPost);

    // Twin wide segmentally-arched open recessed parking tunnels (z = ±5.15) with red/white boom barriers
    for (const side of [-1, 1] as const) {
      const pz = side * 5.15;
      this.addBox(ctx, group, tunnelDepth, 0.06, 4.95, mats.asphalt, eastX - tunnelDepth / 2, 0.04, pz, false);
      this.addBox(ctx, group, tunnelDepth, 0.35, 4.95, mats.darkSteel, eastX - tunnelDepth / 2, 3.62, pz, false);
      this.addBox(ctx, group, 0.25, 3.6, 4.95, mats.darkSteel, eastX - tunnelDepth + 0.1, 1.8, pz, false);
      // Graceful segmental arch spandrel header framing the tunnel mouth (Photo 7!)
      this.addPlane(ctx, group, 4.95, 1.15, archHeaderMat, eastX + 0.03, 3.22, pz, Math.PI / 2);
      // Red/white boom barrier inside tunnel
      this.addBox(ctx, group, 0.26, 0.92, 0.26, mats.barrierRed, eastX - 0.5, 0.46, pz + side * 1.95, false);
      this.addBox(ctx, group, 0.08, 0.08, 3.45, mats.barrierWhite, eastX - 0.5, 0.86, pz, false);
      for (const off of [-1.1, -0.35, 0.4, 1.15]) {
        this.addBox(ctx, group, 0.09, 0.09, 0.3, mats.barrierRed, eastX - 0.5, 0.86, pz + off, false);
      }
    }

    // South (+Z) butter-yellow courtyard wall with tall white louvered utility doors (2.82 m south to meet Bldg 26 — Photo 5!)
    const southSpan = 2.82;
    this.addBox(ctx, group, 0.9, groundH - 0.15, southSpan, groovedYellowMat, eastX - 0.45, (groundH - 0.15) / 2, hd + southSpan / 2);
    this.addBox(ctx, group, 1.02, 0.2, southSpan + 0.04, mats.alNoorWhiteCladding, eastX - 0.45, groundH - 0.06, hd + southSpan / 2, false);
    this.addBox(ctx, group, 0.16, 2.85, 2.4, mats.louverDoor, eastX + 0.06, 1.48, 9.9, false);
    this.addBox(ctx, group, 0.16, 2.85, 2.35, mats.louverDoor, eastX + 0.06, 1.48, hd + southSpan / 2, false);

    // North (-Z) butter-yellow grooved courtyard wall (4.25 m north to meet Ahmed Farooq's dusty-rose wall — Photo 6!)
    const northSpan = 4.25;
    this.addBox(ctx, group, 0.9, groundH - 0.35, northSpan, groovedYellowMat, eastX - 0.45, (groundH - 0.35) / 2, -(hd + northSpan / 2));
    this.addBox(ctx, group, 1.02, 0.2, northSpan + 0.04, mats.alNoorWhiteCladding, eastX - 0.45, groundH - 0.26, -(hd + northSpan / 2), false);
    this.addBox(ctx, group, 0.16, 2.65, 2.25, mats.louverDoor, eastX + 0.06, 1.38, -9.9, false);

    // ==================== EAST (+X) UPPER 4 FLOORS: BOWED BALCONIES, ARCHED PEDIMENT & FRAMED CORNERS ====================
    // Outer butter-yellow framed corner piers with crisp vertical off-white inset stripes (z = ±9.95, Photo 7!)
    const cornerH = totalH - groundH + 1.15;
    for (const side of [-1, 1] as const) {
      const tz = side * 9.95;
      this.addBox(ctx, group, 1.35, cornerH, 3.85, mats.butterYellowStucco, coreRecessX + 0.68, groundH + cornerH / 2, tz);
      // Vertical off-white recessed center stripe running up each corner pier
      this.addBox(ctx, group, 0.08, totalH - groundH + 0.2, 2.15, mats.alNoorWhiteCladding, coreRecessX + 1.36, groundH + (totalH - groundH) / 2, tz, false);
      // Stepped corner crown & 4 recessed roof relief squares
      const crownY = groundH + cornerH;
      this.addBox(ctx, group, 1.5, 0.22, 4.02, mats.alNoorWhiteCladding, coreRecessX + 0.68, crownY + 0.08, tz, false);
      for (let slot = -1.5; slot <= 1.5; slot += 1) {
        this.addBox(ctx, group, 0.08, 0.26, 0.32, mats.fillerSandstone, coreRecessX + 1.38, crownY - 0.28, tz + slot * 0.65, false);
      }
      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + f * floorH + 1.52;
        this.addPlane(ctx, group, 1.85, 1.38, splitWinMat, coreRecessX + 1.42, fy + 0.06, tz, Math.PI / 2);
      }
    }

    // Inner bright off-white vertical window strips flanking the bowed central balconies (z = ±6.45, Photo 7!)
    for (const side of [-1, 1] as const) {
      const wz = side * 6.45;
      this.addBox(ctx, group, 0.92, totalH - groundH + 0.65, 2.85, mats.alNoorWhiteCladding, coreRecessX + 0.46, groundH + (totalH - groundH + 0.65) / 2, wz);
      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + f * floorH + 1.52;
        this.addPlane(ctx, group, 1.75, 1.34, splitWinMat, coreRecessX + 0.94, fy + 0.06, wz, Math.PI / 2);
      }
    }

    // Central bowed balconies (true 3D ExtrudeGeometry curved slabs + curved reflective blue-glass balustrades!)
    const bowedSpanZ = 9.85;
    const bowedBaseDepth = 1.02;
    const bowedOut = 0.78;
    const bowedSlabGeo = ctx.geometries.trackUnique(
      createBowedSlabGeometry(bowedSpanZ, bowedBaseDepth, bowedOut, 0.32),
    );
    const bowedGlassGeo = ctx.geometries.trackUnique(
      createBowedGlassRibbonGeometry(bowedSpanZ - 0.2, bowedBaseDepth - 0.06, bowedOut, 1.0, 16),
    );

    // Slim crisp off-white vertical center pier splitting the curved balconies (Photo 7!)
    this.addBox(
      ctx,
      group,
      1.78,
      totalH - groundH + 0.85,
      0.72,
      mats.alNoorWhiteCladding,
      coreRecessX + 0.89,
      groundH + (totalH - groundH + 0.85) / 2,
      0,
    );

    for (let f = 0; f < upperFloors; f++) {
      const slabY = groundH + f * floorH;
      const fy = slabY + 1.52;

      const slab = new THREE.Mesh(bowedSlabGeo, mats.butterYellowStucco);
      slab.position.set(coreRecessX, slabY, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      const glassRail = new THREE.Mesh(bowedGlassGeo, curvedBlueGlassMat);
      glassRail.position.set(coreRecessX, slabY + 0.3, 0);
      group.add(glassRail);

      // Recessed twin sliding balcony doors flanking center pier
      for (const dz of [-2.45, 2.45]) {
        this.addPlane(ctx, group, 3.65, 2.18, splitWinMat, coreRecessX + 0.04, fy - 0.1, dz, Math.PI / 2);
      }
    }

    // Curved butter-yellow eyebrow canopy above Floor 4 + Signature Arched Pediment with circular medallion (Photo 7!)
    const topBrow = new THREE.Mesh(bowedSlabGeo, mats.butterYellowStucco);
    topBrow.position.set(coreRecessX, totalH, 0);
    topBrow.castShadow = true;
    topBrow.receiveShadow = true;
    group.add(topBrow);

    const pedimentGeo = ctx.geometries.trackUnique(createArchedPedimentGeometry(15.2, 0.65, 1.05, 0.55));
    const pediment = new THREE.Mesh(pedimentGeo, mats.butterYellowStucco);
    pediment.position.set(coreRecessX + 0.55, totalH + 0.25, 0);
    pediment.castShadow = true;
    pediment.receiveShadow = true;
    group.add(pediment);
    // Circular blue-and-white decorative medallion centered at apex of arched pediment
    this.addPlane(ctx, group, 0.72, 0.72, crestMedallionMat, coreRecessX + 1.13, totalH + 1.32, 0, Math.PI / 2);

    // ==================== NORTH (-Z), SOUTH (+Z) & WEST (-X) ELEVATIONS ====================
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.52;
      for (const zDir of [-1, 1] as const) {
        const zFace = zDir * (hd - 0.2);
        const rotY = zDir > 0 ? 0 : Math.PI;
        for (const wx of [-6.0, 0, 6.0]) {
          this.addPlane(ctx, group, 2.15, 1.42, splitWinMat, wx, fy + 0.08, zFace + zDir * 0.05, rotY);
        }
      }
      const westX = -hw + 0.4;
      for (const wz of [-8.0, -2.8, 2.8, 8.0]) {
        this.addPlane(ctx, group, 2.2, 1.42, splitWinMat, westX - 0.05, fy + 0.08, wz, -Math.PI / 2);
      }
    }
  }
}
