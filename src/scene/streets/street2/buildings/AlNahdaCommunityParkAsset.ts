import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { SceneLayerName, StreetAssetMeta } from '../../../core/types';

/**
 * Exact 1:1 GPS perimeter polygon (local XZ meters, rotationY = 0, origin = (52, 8))
 * filling the full Al Nahda 2 Community Park island bounded by:
 * - Street 24 (way 118346170) on the N/NE facing Al Noor Building 2 & Dar Al Sahil
 * - Street 35 (way 118346174) on the E/SE facing Dubai Carmel School
 * - Masjid Nahda compound north boundary on the South
 * - Street 33 (way 118346169) on the W/SW facing Damas Building & Al Gurg Pink Tower
 *
 * Exported as a pure Node-safe constant so road-clearance & overlap tests validate every vertex & edge.
 */
export const AL_NAHDA_PARK_OUTER_POLYGON: ReadonlyArray<readonly [number, number]> = [
  [-12.2, -66.5], // V0: NW tip west chamfer (Street 33)
  [-8.6, -68.6],  // V1: NW tip north chamfer (Street 24)
  [28.0, -45.8],  // V2: N bend along Street 24 (facing Al Noor Building 2)
  [54.8, -26.0],  // V3: NE tip north chamfer (Street 24 / Dar Al Sahil)
  [55.8, -21.4],  // V4: NE tip east chamfer (Street 35)
  [12.0, 38.2],   // V5: E bend along Street 35 (facing Dubai Carmel School)
  [12.0, 44.5],   // V6: SE corner (north of Masjid Nahda)
  [-48.5, 45.8],  // V7: SW corner (north of Masjid Nahda & Palm Valley)
  [-47.8, 30.6],  // V8: W bend along Street 33 (facing Al Gurg Pink Tower)
];

/**
 * Al Nahda 2 Community Park & Sports Courts (full ~7,100 m² real-world island parcel).
 * Bounded by 24 St, 35 St, Al Nahda Mosque, and 33 St featuring:
 * - Full-island light-grey stone-paver perimeter promenade bordered by a continuous young green hedge row
 * - Continuous turquoise rubber jogging & cycling track loop with white directional arrows
 * - Iconic teal "حدائق دبي / DUBAI PUBLIC PARKS" sign monolith, modern park bin, and mature date palms
 * - Two expansive multi-petal mint & slate-teal triangular shade canopies on tall teal tubular steel columns
 * - Striped 4-band EPDM rubber climbing hill, navy/red crawl-through tunnel mound, multi-level play tower
 *   with curved yellow chute slide & lime-green arch, and secondary bullseye toddler playground
 * - Full-size tall 5.2m teal-framed mesh twin multi-sport courts (volleyball + basketball) with floodlight poles
 *   and turquoise outdoor calisthenics / fitness strip along Street 24
 * - Modern crisp-white single-story restroom & service pavilion with vertical wood-slat screens, accessibility
 *   doors, twin beige utility pillars, diagonal tiled entrance plaza, sculptural white benches & lawn gardens
 * - Precast concrete PK 5364 DEWA substation at the NW corner & red/white Jersey barriers along Street 33
 */
export class AlNahdaCommunityParkAsset extends BaseBuilding {
  readonly layer: SceneLayerName = 'infrastructure';
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'al_nahda_community_park',
    name: 'Al Nahda Community Park & Courts',
    godotSlug: 'al_nahda_community_park',
    street: 'street2',
    category: 'infrastructure',
    summary:
      'Full-island (~7,100 m²) neighborhood park bounded by 24 St, 35 St, Masjid Nahda, and 33 St with grey stone-paver promenades, continuous turquoise jogging track, Dubai Public Parks teal monolith, dual layered mint-and-slate triangular shade canopies, striped EPDM climbing mound, yellow-slide play tower, modern white restroom pavilion, landscaped south lawn plaza, and full-size fenced volleyball & basketball courts.',
    position: { x: 52, y: 0, z: 8 },
    rotationY: 0,
    bounds: { x: 105, y: 7.2, z: 115 },
    focusCamera: { x: 84, y: 3.6, z: -46 },
    focusTarget: { x: 48, y: 3.0, z: -4 },
  };

  private makeFlatPolygon(
    ctx: SceneBuildContext,
    pts: ReadonlyArray<readonly [number, number]>,
    thickness: number,
    yBottom: number,
    mat: THREE.Material,
    receiveShadow = true,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    pts.forEach(([px, pz], idx) => {
      if (idx === 0) shape.moveTo(px, -pz);
      else shape.lineTo(px, -pz);
    });
    shape.closePath();
    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.receiveShadow = receiveShadow;
    mesh.castShadow = false;
    return mesh;
  }

  private makeClosedTrackRibbon(
    ctx: SceneBuildContext,
    loopPts: ReadonlyArray<readonly [number, number]>,
    halfWidth: number,
    y: number,
    mat: THREE.Material,
  ): THREE.Mesh {
    const n = loopPts.length;
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    let accumLen = 0;
    for (let i = 0; i <= n; i++) {
      const prev = loopPts[(i - 1 + n) % n];
      const curr = loopPts[i % n];
      const next = loopPts[(i + 1) % n];

      if (i > 0) {
        accumLen += Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
      }

      const dx1 = curr[0] - prev[0];
      const dz1 = curr[1] - prev[1];
      const l1 = Math.hypot(dx1, dz1) || 1;
      const dx2 = next[0] - curr[0];
      const dz2 = next[1] - curr[1];
      const l2 = Math.hypot(dx2, dz2) || 1;

      let nx = -(dz1 / l1 + dz2 / l2);
      let nz = dx1 / l1 + dx2 / l2;
      const nLen = Math.hypot(nx, nz) || 1;
      nx /= nLen;
      nz /= nLen;

      // Mitre clamp to keep corners crisp without ballooning
      const dot = -(dz1 / l1) * nx + (dx1 / l1) * nz;
      const miter = Math.min(1.45, 1 / Math.max(0.55, Math.abs(dot)));

      const ix = curr[0] - nx * halfWidth * miter;
      const iz = curr[1] - nz * halfWidth * miter;
      const ox = curr[0] + nx * halfWidth * miter;
      const oz = curr[1] + nz * halfWidth * miter;

      positions.push(ix, y, iz, ox, y, oz);
      normals.push(0, 1, 0, 0, 1, 0);
      uvs.push(0, accumLen / 38, 1, accumLen / 38);

      if (i < n) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const geo = ctx.geometries.trackUnique(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
  }

  private buildStarburstCanopy(
    ctx: SceneBuildContext,
    centerX: number,
    centerZ: number,
    radius: number,
    petals: number,
    hubHeight: number,
    rimHeight: number,
    rotOffset = 0,
  ): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    g.position.set(centerX, 0.28, centerZ);

    // Tall vertical teal tubular steel support mast & hub ring
    this.addCylinder(ctx, g, 0.13, 0.16, hubHeight + 0.4, mats.parkTealSteel, 0, (hubHeight + 0.4) / 2, 0, 10);
    this.addCylinder(ctx, g, 0.48, 0.48, 0.16, mats.parkTealSteel, 0, hubHeight, 0, 12, false);

    for (let i = 0; i < petals; i++) {
      const a0 = rotOffset + (i / petals) * Math.PI * 2;
      const aMid = rotOffset + ((i + 0.5) / petals) * Math.PI * 2;
      const a1 = rotOffset + ((i + 1) / petals) * Math.PI * 2;

      const p0x = Math.cos(a0) * radius;
      const p0z = Math.sin(a0) * radius;
      const p1x = Math.cos(a1) * radius;
      const p1z = Math.sin(a1) * radius;
      const pMx = Math.cos(aMid) * (radius * 1.15);
      const pMz = Math.sin(aMid) * (radius * 1.15);
      const rimY = i % 2 === 0 ? rimHeight + 0.65 : rimHeight - 0.15;
      const midY = i % 2 === 0 ? rimHeight + 1.18 : rimHeight + 0.32;

      const postH = rimY + 0.35;
      this.addCylinder(
        ctx,
        g,
        0.09,
        0.11,
        postH,
        mats.parkTealSteel,
        p0x * 0.96,
        postH / 2,
        p0z * 0.96,
        8,
      );

      // Double-triangle hyperbolic sail wing alternating emerald-mint and deep slate-teal
      const verts = new Float32Array([
        0, hubHeight, 0,
        p0x, rimY, p0z,
        pMx, midY, pMz,
        0, hubHeight, 0,
        pMx, midY, pMz,
        p1x, rimY, p1z,
      ]);
      const sailGeo = ctx.geometries.trackUnique(new THREE.BufferGeometry());
      sailGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      sailGeo.computeVertexNormals();
      const sail = new THREE.Mesh(sailGeo, i % 2 === 0 ? mats.parkSailMint : mats.parkSailSlate);
      sail.castShadow = true;
      sail.receiveShadow = true;
      g.add(sail);
    }

    return g;
  }

  /**
   * Iconic Dubai Public Parks ("حدائق دبي") teal monolith sign board + stepped plinth + modern trash bin.
   */
  private buildDubaiPublicParksMonolith(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    g.name = 'DubaiPublicParksSign';

    const signFaceMat = ctx.signage.getOrCreate('dubai_public_parks_sign', {
      width: 512,
      height: 640,
      roughness: 0.36,
      metalness: 0.08,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.42,
      draw: (c, w, h) => {
        c.fillStyle = '#e7ecef';
        c.fillRect(0, 0, w, h);

        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 4;
        c.strokeRect(10, 10, w - 20, h - 20);

        c.fillStyle = '#0e5854';
        c.textAlign = 'center';
        c.font = '800 46px sans-serif';
        c.fillText('حدائق دبي', w * 0.54, 72);
        c.font = '700 22px sans-serif';
        c.fillText('DUBAI PUBLIC PARKS', w * 0.54, 108);

        c.fillStyle = '#0e5854';
        c.beginPath();
        c.arc(92, 68, 22, 0, Math.PI * 2);
        c.fill();
        c.fillRect(88, 86, 8, 26);
        c.fillRect(58, 104, 48, 8);

        c.fillStyle = '#0f5c59';
        c.fillRect(28, 142, w - 56, 36);
        c.fillStyle = '#ffffff';
        c.font = '700 18px sans-serif';
        c.fillText('PARK HOURS  •  ساعات العمل', w / 2, 166);

        c.strokeStyle = '#0f5c59';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(78, 218, 20, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(78, 218);
        c.lineTo(78, 204);
        c.moveTo(78, 218);
        c.lineTo(90, 218);
        c.stroke();

        c.fillStyle = '#1e293b';
        c.textAlign = 'left';
        c.font = '600 18px sans-serif';
        c.fillText('Sun – Wed: 08:00 AM – 10:00 PM', 114, 212);
        c.fillText('Thu – Sat: 08:00 AM – 11:00 PM', 114, 240);

        c.fillStyle = '#cbd5e1';
        c.fillRect(28, 268, w - 56, 2);

        const iconPositions: [number, number][] = [
          [116, 336],
          [256, 336],
          [396, 336],
          [116, 446],
          [256, 446],
          [396, 446],
        ];
        iconPositions.forEach(([ix, iy]) => {
          c.strokeStyle = '#64748b';
          c.lineWidth = 4;
          c.beginPath();
          c.arc(ix, iy, 30, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(ix - 20, iy - 20);
          c.lineTo(ix + 20, iy + 20);
          c.stroke();
          c.fillStyle = '#475569';
          c.fillRect(ix - 34, iy + 40, 68, 6);
        });

        c.fillStyle = '#0f172a';
        c.fillRect(w / 2 - 28, 526, 56, 56);
        c.fillStyle = '#ffffff';
        c.fillRect(w / 2 - 20, 534, 16, 16);
        c.fillRect(w / 2 + 4, 534, 16, 16);
        c.fillRect(w / 2 - 20, 558, 16, 16);

        c.fillStyle = '#0f5c59';
        c.textAlign = 'center';
        c.font = '700 16px sans-serif';
        c.fillText('Dubai Municipality  •  800900', w / 2, 612);
      },
    });

    const deepTealPlinthMat = ctx.signage.getOrCreate('dubai_parks_deep_teal_plinth', {
      width: 64,
      height: 64,
      roughness: 0.45,
      metalness: 0.25,
      draw: (c) => {
        c.fillStyle = '#0f4c4d';
        c.fillRect(0, 0, 64, 64);
      },
    });

    this.addBox(ctx, g, 1.88, 2.68, 0.36, mats.parkTealSteel, 0, 1.34, 0);
    this.addBox(ctx, g, 0.2, 2.68, 0.42, mats.parkTealSteel, -0.98, 1.34, 0);
    this.addBox(ctx, g, 2.12, 0.56, 0.54, deepTealPlinthMat, -0.02, 0.28, 0.05);
    this.addPlane(ctx, g, 1.44, 1.76, signFaceMat, 0.02, 1.56, 0.2, 0);
    this.addPlane(ctx, g, 1.44, 1.76, signFaceMat, 0.02, 1.56, -0.2, Math.PI);

    const bin = new THREE.Group();
    bin.position.set(-2.05, 0, 0.22);
    this.addBox(ctx, bin, 0.64, 0.94, 0.52, mats.alNoorWhiteCladding, 0, 0.47, 0);
    this.addBox(ctx, bin, 0.7, 0.16, 0.56, mats.darkSteel, 0, 0.95, 0);
    this.addBox(ctx, bin, 0.46, 0.14, 0.06, mats.trioDarkGranite, 0, 0.74, 0.26, false);
    g.add(bin);

    return g;
  }

  /**
   * Signature 4-band striped EPDM rubber climbing hill under Playground 1 canopies.
   */
  private buildStripedClimbingMound(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    g.name = 'StripedEpdmClimbingMound';

    const bandGreenMat = ctx.signage.getOrCreate('park_mound_green', {
      width: 64,
      height: 64,
      roughness: 0.88,
      metalness: 0.02,
      draw: (c) => {
        c.fillStyle = '#24523d';
        c.fillRect(0, 0, 64, 64);
      },
    });
    const bandPeachMat = ctx.signage.getOrCreate('park_mound_terracotta', {
      width: 64,
      height: 64,
      roughness: 0.86,
      metalness: 0.02,
      draw: (c) => {
        c.fillStyle = '#c5876d';
        c.fillRect(0, 0, 64, 64);
      },
    });
    const bandPurpleMat = ctx.signage.getOrCreate('park_mound_eggplant', {
      width: 64,
      height: 64,
      roughness: 0.86,
      metalness: 0.02,
      draw: (c) => {
        c.fillStyle = '#4c395c';
        c.fillRect(0, 0, 64, 64);
      },
    });

    this.addCylinder(ctx, g, 2.35, 3.25, 0.76, bandGreenMat, 0, 0.38, 0, 24);
    this.addCylinder(ctx, g, 1.55, 2.35, 0.64, bandPeachMat, 0, 1.08, 0, 24);
    this.addCylinder(ctx, g, 0.82, 1.55, 0.50, bandPurpleMat, 0, 1.65, 0, 24);
    this.addCylinder(ctx, g, 0.28, 0.82, 0.26, mats.parkTealSteel, 0, 2.02, 0, 20);
    const crownCap = this.addSphere(ctx, g, 0.44, mats.parkTealSteel, 0, 2.08, 0, 14, 10, false);
    crownCap.scale.set(1.2, 0.45, 1.2);

    for (let i = 0; i < 8; i++) {
      const ang = -0.7 + i * 0.48;
      const frac = (i % 4) / 4;
      const r = 2.75 - frac * 1.5;
      const y = 0.44 + frac * 1.18;
      this.addSphere(
        ctx,
        g,
        0.11,
        i % 2 === 0 ? mats.schoolBusYellow : mats.alNoorWhiteCladding,
        Math.cos(ang) * r,
        y,
        Math.sin(ang) * r,
        8,
        6,
        false,
      );
    }

    return g;
  }

  /**
   * Flatter navy-blue & dark-green EPDM play hill with crimson-red crawl-through tunnel portal.
   */
  private buildCrawlTunnelMound(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    g.name = 'CrawlTunnelPlayMound';

    const bandGreenMat = ctx.signage.getOrCreate('park_mound_green', {
      width: 64,
      height: 64,
      roughness: 0.88,
      metalness: 0.02,
      draw: (c) => {
        c.fillStyle = '#24523d';
        c.fillRect(0, 0, 64, 64);
      },
    });
    const bandTerracottaMat = ctx.signage.getOrCreate('park_mound_terracotta', {
      width: 64,
      height: 64,
      roughness: 0.86,
      metalness: 0.02,
      draw: (c) => {
        c.fillStyle = '#c5876d';
        c.fillRect(0, 0, 64, 64);
      },
    });

    this.addCylinder(ctx, g, 1.9, 2.45, 0.56, bandGreenMat, 0, 0.28, 0, 22);
    this.addCylinder(ctx, g, 1.35, 1.9, 0.62, mats.parkEpdmNavy, 0, 0.87, 0, 22);
    this.addCylinder(ctx, g, 0.98, 1.35, 0.22, bandTerracottaMat, 0, 1.28, 0, 20);

    const archGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(0.68, 0.68, 0.42, 16, 1, false, 0, Math.PI),
    );
    const redRim = new THREE.Mesh(archGeo, mats.barrierRed);
    redRim.rotation.z = Math.PI / 2;
    redRim.position.set(1.82, 0.46, 0);
    g.add(redRim);

    const tunnelHole = this.addCylinder(ctx, g, 0.54, 0.54, 0.55, mats.trioDarkGranite, 1.76, 0.44, 0, 14, false);
    tunnelHole.rotation.z = Math.PI / 2;

    return g;
  }

  /**
   * Multi-level playground climbing structure with dark-slate frame, elevated decks,
   * curved golden-yellow chute slide, and lime-green arched climbing panel.
   */
  private buildMainPlayStructure(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    g.name = 'MainPlaygroundTower';

    const limePanelMat = ctx.signage.getOrCreate('park_lime_play_panel', {
      width: 64,
      height: 64,
      roughness: 0.45,
      metalness: 0.08,
      draw: (c) => {
        c.fillStyle = '#65a30d';
        c.fillRect(0, 0, 64, 64);
      },
    });

    this.addBox(ctx, g, 2.7, 0.16, 2.5, mats.darkSteel, 0, 1.75, 0);
    this.addBox(ctx, g, 1.65, 0.14, 1.55, mats.darkSteel, -2.2, 1.25, 0.25);
    this.addBox(ctx, g, 1.05, 0.12, 1.15, mats.darkSteel, -1.25, 1.48, 0.18);

    for (const [px, pz, h] of [
      [-1.3, -1.2, 3.15],
      [1.3, -1.2, 3.15],
      [-1.3, 1.2, 3.15],
      [1.3, 1.2, 3.15],
      [-2.95, -0.45, 2.45],
      [-2.95, 0.95, 2.45],
      [-1.45, -0.45, 2.55],
      [-1.45, 0.95, 2.55],
    ] as [number, number, number][]) {
      this.addCylinder(ctx, g, 0.065, 0.065, h, mats.darkSteel, px, h / 2, pz, 8);
    }

    this.addBox(ctx, g, 2.6, 0.08, 0.08, mats.darkSteel, 0, 2.62, -1.2, false);
    this.addBox(ctx, g, 2.6, 0.08, 0.08, mats.darkSteel, 0, 2.62, 1.2, false);
    for (let sx = -1.0; sx <= 1.0; sx += 0.34) {
      this.addBox(ctx, g, 0.05, 0.85, 0.05, mats.darkSteel, sx, 2.2, -1.2, false);
      this.addBox(ctx, g, 0.05, 0.85, 0.05, mats.darkSteel, sx, 2.2, 1.2, false);
    }

    const slideBase = new THREE.Group();
    slideBase.position.set(1.35, 1.72, 0.15);
    slideBase.rotation.y = 0.25;
    this.addBox(ctx, slideBase, 0.12, 1.05, 1.12, mats.schoolBusYellow, 0, 0.45, 0);
    const chuteSteps = 6;
    for (let i = 0; i < chuteSteps; i++) {
      const t = i / (chuteSteps - 1);
      const sx = 0.35 + t * 2.2;
      const sy = -0.15 - Math.pow(t, 1.18) * 1.48;
      const sz = Math.sin(t * 1.1) * 0.42;
      const pitch = -0.58 + t * 0.25;
      const bed = this.addBox(ctx, slideBase, 0.56, 0.08, 0.78, mats.schoolBusYellow, sx, sy, sz);
      bed.rotation.z = pitch;
      const wallL = this.addBox(ctx, slideBase, 0.56, 0.32, 0.08, mats.schoolBusYellow, sx, sy + 0.14, sz - 0.38, false);
      wallL.rotation.z = pitch;
      const wallR = this.addBox(ctx, slideBase, 0.56, 0.32, 0.08, mats.schoolBusYellow, sx, sy + 0.14, sz + 0.38, false);
      wallR.rotation.z = pitch;
    }
    this.addCylinder(ctx, slideBase, 0.06, 0.06, 0.72, mats.darkSteel, 2.4, -1.35, 0.36, 8);
    g.add(slideBase);

    this.addBox(ctx, g, 0.14, 1.65, 1.42, limePanelMat, -2.96, 1.02, 0.25);
    this.addBox(ctx, g, 0.18, 0.85, 0.62, mats.trioDarkGranite, -2.96, 0.62, 0.25, false);
    const ramp = this.addBox(ctx, g, 1.55, 0.1, 0.96, mats.darkSteel, -3.58, 0.65, 0.25);
    ramp.rotation.z = 0.68;
    for (let r = 0; r < 4; r++) {
      this.addBox(ctx, g, 0.1, 0.08, 0.76, mats.schoolBusYellow, -3.18 - r * 0.28, 0.95 - r * 0.22, 0.25, false);
    }

    return g;
  }

  /**
   * Modern crisp-white single-story park restroom & service pavilion along Street 33
   * featuring an overhanging white parapet roof fascia, recessed dark-charcoal accessible
   * doors & glazed side room, vertical warm wood-slat architectural screens, and twin
   * beige utility pillars standing immediately beside it.
   */
  private buildRestroomPavilion(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    g.name = 'ParkRestroomPavilion';

    // Crisp white accessibility door graphic (dark charcoal door with white wheelchair icon)
    const accessibleDoorMat = ctx.signage.getOrCreate('park_accessible_restroom_door', {
      width: 256,
      height: 384,
      roughness: 0.42,
      metalness: 0.15,
      draw: (c, w, h) => {
        c.fillStyle = '#242c33';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#334155';
        c.lineWidth = 6;
        c.strokeRect(10, 10, w - 20, h - 20);
        // Clean white accessibility pictogram
        c.strokeStyle = '#f8fafc';
        c.fillStyle = '#f8fafc';
        c.lineWidth = 10;
        c.beginPath();
        c.arc(w * 0.5, h * 0.34, 18, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.moveTo(w * 0.48, h * 0.40);
        c.lineTo(w * 0.48, h * 0.56);
        c.lineTo(w * 0.66, h * 0.56);
        c.lineTo(w * 0.72, h * 0.70);
        c.stroke();
        c.beginPath();
        c.arc(w * 0.47, h * 0.63, 34, 0.4, Math.PI * 1.45);
        c.stroke();
        // Silver handle
        c.fillStyle = '#cbd5e1';
        c.fillRect(w * 0.16, h * 0.52, 26, 8);
      },
    });

    const woodSlatMat = ctx.signage.getOrCreate('park_pavilion_wood_slat', {
      width: 128,
      height: 128,
      roughness: 0.62,
      metalness: 0.05,
      draw: (c) => {
        c.fillStyle = '#7c4e2d';
        c.fillRect(0, 0, 128, 128);
        c.fillStyle = '#5c361c';
        for (let x = 0; x < 128; x += 16) {
          c.fillRect(x, 0, 4, 128);
        }
      },
    });

    // Main recessed crisp-white architectural volume (long axis along local Z = 11.4m, depth X = 4.8m)
    const bodyW = 4.8;
    const bodyH = 2.75;
    const bodyD = 11.4;
    this.addBox(ctx, g, bodyW, bodyH, bodyD, mats.alNoorWhiteCladding, 0, bodyH / 2, 0);

    // Tall overhanging crisp-white flat fascia parapet (signature clean modernist brow)
    this.addBox(ctx, g, bodyW + 0.9, 0.85, bodyD + 1.0, mats.alNoorWhiteCladding, -0.15, bodyH + 0.42, 0);
    // Dark recessed soffit shadow strip under the overhang
    this.addBox(ctx, g, bodyW + 0.7, 0.08, bodyD + 0.8, mats.trioDarkGranite, -0.1, bodyH - 0.02, 0, false);

    // Street-facing (-X) elevation: recessed glazed service room (left / -Z), accessible door (center),
    // men/women dark entry doors + vertical slatted privacy screen (right / +Z)
    this.addBox(ctx, g, 0.14, 2.38, 2.35, mats.darkSteel, -bodyW / 2 - 0.02, 1.2, -3.75, false);
    this.addBox(ctx, g, 0.16, 2.12, 1.98, mats.trioBlueGlass, -bodyW / 2 - 0.04, 1.22, -3.75, false);

    // Accessible restroom recessed dark door + white pictogram on proud plane
    this.addBox(ctx, g, 0.14, 2.32, 1.65, mats.darkSteel, -bodyW / 2 - 0.02, 1.16, -0.95, false);
    this.addPlane(ctx, g, 1.45, 2.15, accessibleDoorMat, -bodyW / 2 - 0.11, 1.16, -0.95, -Math.PI / 2);

    // Secondary dark restroom doors + dark slatted privacy vestibule screen
    this.addBox(ctx, g, 0.14, 2.32, 1.45, mats.darkSteel, -bodyW / 2 - 0.02, 1.16, 1.45, false);
    for (let sz = 2.55; sz <= 3.85; sz += 0.22) {
      this.addBox(ctx, g, 0.16, 2.68, 0.08, mats.trioDarkGranite, -bodyW / 2 - 0.04, 1.34, sz, false);
    }

    // Warm vertical wood-slat architectural corner accents (front-right & south corner)
    this.addBox(ctx, g, 0.22, bodyH, 0.62, woodSlatMat, -bodyW / 2 - 0.04, bodyH / 2, bodyD / 2 - 0.35, false);
    this.addBox(ctx, g, 0.56, bodyH, 0.22, woodSlatMat, -bodyW / 2 + 0.35, bodyH / 2, bodyD / 2 + 0.04, false);
    this.addBox(ctx, g, 0.22, bodyH, 0.52, woodSlatMat, bodyW / 2 + 0.04, bodyH / 2, bodyD / 2 - 0.32, false);

    // Subtle dark wall sconces between doors
    for (const lz of [-2.25, 0.25]) {
      this.addBox(ctx, g, 0.12, 0.3, 0.14, mats.darkSteel, -bodyW / 2 - 0.06, 1.78, lz, false);
      this.addBox(ctx, g, 0.08, 0.1, 0.1, mats.lampEmissive, -bodyW / 2 - 0.09, 1.66, lz, false);
    }

    // Rear park-facing (+X) service louver doors & drinking fountain niche
    this.addBox(ctx, g, 0.14, 2.1, 1.8, mats.louverDoor, bodyW / 2 + 0.02, 1.05, -2.2, false);
    this.addBox(ctx, g, 0.14, 2.1, 1.8, mats.louverDoor, bodyW / 2 + 0.02, 1.05, 2.2, false);

    return g;
  }

  /**
   * Sculptural curved modern white precast concrete park bench (seen along the south tiled plaza).
   */
  private buildModernWhiteBench(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    this.addBox(ctx, g, 2.6, 0.46, 0.68, mats.alNoorWhiteCladding, 0, 0.23, 0);
    this.addBox(ctx, g, 2.48, 0.06, 0.6, mats.parkGreyPaver, 0, 0.48, 0, false);
    return g;
  }

  private buildBasketballHoop(ctx: SceneBuildContext, rimGeo: THREE.TorusGeometry): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    this.addCylinder(ctx, g, 0.085, 0.11, 3.45, mats.alNoorWhiteCladding, 0, 1.72, 0, 10);
    this.addBox(ctx, g, 0.14, 0.14, 1.35, mats.alNoorWhiteCladding, 0, 3.32, 0.62);
    this.addBox(ctx, g, 1.9, 1.18, 0.07, mats.alNoorWhiteCladding, 0, 3.42, 1.28, false);
    this.addBox(ctx, g, 1.7, 0.98, 0.09, mats.trioBlueGlass, 0, 3.42, 1.28, false);
    const rim = new THREE.Mesh(rimGeo, mats.coneOrange);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 3.1, 1.56);
    g.add(rim);
    return g;
  }

  private buildParkPathLight(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    this.addCylinder(ctx, g, 0.045, 0.065, 3.7, mats.parkTealSteel, 0, 1.85, 0, 8);
    this.addBox(ctx, g, 0.56, 0.08, 0.16, mats.parkTealSteel, 0.22, 3.68, 0, false);
    this.addBox(ctx, g, 0.34, 0.05, 0.12, mats.lampEmissive, 0.3, 3.63, 0, false);
    return g;
  }

  /**
   * Realistic tall mature Date Palm with segmented ringed trunk and multi-tier arched fronds.
   */
  private buildParkPalm(ctx: SceneBuildContext, h = 7.4): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    this.addCylinder(ctx, g, 0.22, 0.34, h, mats.treeTrunk, 0, h / 2, 0, 10);
    for (let ry = 0.6; ry < h - 0.5; ry += 0.55) {
      this.addCylinder(ctx, g, 0.32 - (ry / h) * 0.08, 0.34 - (ry / h) * 0.08, 0.14, mats.kallosBrownStone, 0, ry, 0, 9, false);
    }
    this.addSphere(ctx, g, 0.38, mats.treeTrunk, 0, h, 0, 8, 6, false);
    for (let tier = 0; tier < 2; tier++) {
      const count = tier === 0 ? 8 : 6;
      const tilt = tier === 0 ? 0.36 : -0.18;
      const len = tier === 0 ? 2.55 : 2.05;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + tier * 0.42;
        const frond = this.addBox(
          ctx,
          g,
          0.44,
          0.09,
          len,
          tier === 0 ? mats.treeFoliage : mats.treeFoliageLight,
          Math.cos(a) * (len * 0.46),
          h + (tier === 0 ? 0.05 : 0.44),
          Math.sin(a) * (len * 0.46),
          false,
          -a + Math.PI / 2,
        );
        frond.rotation.x = tilt;
      }
    }
    return g;
  }

  /**
   * Slender staked young Neem/Delonix sapling.
   */
  private buildStakedSapling(ctx: SceneBuildContext, h = 4.2): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    this.addCylinder(ctx, g, 0.038, 0.055, h, mats.treeTrunk, 0, h / 2, 0, 7);
    this.addCylinder(ctx, g, 0.022, 0.026, h * 0.72, mats.woodPost, 0.13, h * 0.36, 0.03, 6, false);
    const puffs: [number, number, number, number][] = [
      [0, h * 0.95, 0, 0.44],
      [-0.38, h * 0.84, 0.22, 0.36],
      [0.4, h * 0.86, -0.18, 0.38],
      [0.14, h * 0.76, 0.3, 0.34],
      [-0.26, h * 0.72, -0.24, 0.32],
      [0.24, h * 0.98, 0.14, 0.32],
      [-0.18, h * 0.92, -0.22, 0.3],
    ];
    puffs.forEach(([px, py, pz, r], idx) => {
      const s = this.addSphere(
        ctx,
        g,
        r,
        idx % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
        px,
        py,
        pz,
        7,
        6,
      );
      s.scale.set(1.25, 0.65, 1.25);
    });
    return g;
  }

  /**
   * Bushy multi-stem upright young border hedge plant lining the Street 24 promenade edge.
   */
  private buildHedgeShrub(ctx: SceneBuildContext, hScale = 1): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    const puffs: [number, number, number, number][] = [
      [0, 0.36 * hScale, 0, 0.24],
      [-0.14, 0.28 * hScale, 0.1, 0.2],
      [0.15, 0.3 * hScale, -0.08, 0.21],
      [0.06, 0.48 * hScale, 0.06, 0.18],
      [-0.08, 0.44 * hScale, -0.1, 0.17],
    ];
    puffs.forEach(([px, py, pz, r], idx) => {
      const s = this.addSphere(
        ctx,
        g,
        r,
        idx % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
        px,
        py,
        pz,
        6,
        5,
        false,
      );
      s.scale.set(0.95, 1.28, 0.95);
    });
    return g;
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Full-island light-grey rectangular interlocking stone-paver perimeter promenade
    // Sits cleanly at yTop = 0.245 (above SIDEWALK_Y = 0.22, flush with CURB_Y = 0.24, zero Z-fighting)
    group.add(this.makeFlatPolygon(ctx, AL_NAHDA_PARK_OUTER_POLYGON, 0.285, -0.04, mats.parkGreyPaver, true));

    // Inner park landscaped mulch & earth island bed inside the jogging track loop
    const innerParkBed: [number, number][] = [
      [-10.2, -52.5],
      [-8.5, -55.2],
      [-4.2, -55.8],
      [23.5, -39.5],
      [43.8, -24.5],
      [45.6, -21.0],
      [43.5, -16.8],
      [7.4, 33.4],
      [5.5, 37.2],
      [1.2, 37.8],
      [-37.2, 38.8],
      [-40.8, 37.0],
      [-40.5, 29.5],
      [-37.0, 16.5],
      [-24.8, -17.5],
      [-14.5, -43.5],
    ];
    group.add(this.makeFlatPolygon(ctx, innerParkBed, 0.025, 0.245, mats.parkMulchSoil, true));

    // Clean grey stone-paver inner plaza & diagonal walkways connecting playgrounds, courts & south entrance
    const centralPlaza: [number, number][] = [
      [-30.0, 14.0],
      [14.0, -4.0],
      [33.5, -1.0],
      [6.0, 36.5],
      [-37.5, 37.5],
    ];
    group.add(this.makeFlatPolygon(ctx, centralPlaza, 0.028, 0.248, mats.parkGreyPaver, true));

    // Lush green manicured grass lawns in the SE & S landscaped park garden
    const parkLawnMat = ctx.signage.getOrCreate('park_manicured_lawn', {
      width: 128,
      height: 128,
      roughness: 0.92,
      metalness: 0.0,
      draw: (c) => {
        c.fillStyle = '#3d7c3f';
        c.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 420; i++) {
          c.fillStyle = i % 2 === 0 ? '#498b47' : '#316a35';
          c.fillRect((i * 37) % 128, (i * 53) % 128, 3, 3);
        }
      },
    });
    const southEastLawn: [number, number][] = [
      [-14.0, 18.0],
      [16.0, 6.0],
      [25.5, 8.5],
      [5.0, 35.2],
      [-16.5, 36.2],
    ];
    group.add(this.makeFlatPolygon(ctx, southEastLawn, 0.032, 0.252, parkLawnMat, true));

    // Wide diagonal grey tiled walkway cutting through the south lawn toward Street 35 / Masjid Nahda
    const diagWalk = this.addBox(ctx, group, 4.4, 0.038, 34.0, mats.parkGreyPaver, -4.5, 0.275, 22.0, false, -0.52);
    diagWalk.receiveShadow = true;

    // 2. Continuous turquoise-cyan rubber jogging & cycling track loop (with white chevron arrows)
    const trackLoop: [number, number][] = [
      [-12.0, -52.5],
      [-9.8, -56.6],
      [-4.6, -57.4],
      [24.8, -41.4],
      [45.6, -26.0],
      [48.0, -21.4],
      [45.6, -16.4],
      [8.4, 34.8],
      [6.4, 39.0],
      [2.0, 39.6],
      [-38.8, 40.6],
      [-42.8, 38.5],
      [-42.6, 30.0],
      [-39.0, 16.5],
      [-26.2, -18.5],
      [-15.8, -44.5],
    ];
    group.add(this.makeClosedTrackRibbon(ctx, trackLoop, 1.48, 0.292, mats.parkTurquoiseTrack));

    // 2b. Neat continuous low bushy green hedge row bordering the Street 24 promenade edge of the track
    const hedgeSegments: [[number, number], [number, number], number][] = [
      [[-4.0, -61.8], [26.8, -43.5], 24],
      [[27.6, -42.9], [49.0, -27.2], 18],
    ];
    let hIdx = 0;
    for (const [p0, p1, count] of hedgeSegments) {
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const hx = p0[0] + (p1[0] - p0[0]) * t;
        const hz = p0[1] + (p1[1] - p0[1]) * t;
        const shrub = this.buildHedgeShrub(ctx, 0.88 + (hIdx % 3) * 0.16);
        shrub.position.set(hx, 0.245, hz);
        shrub.rotation.y = hIdx * 0.85;
        group.add(shrub);
        hIdx++;
      }
    }

    // 3. Playground 1 (NW Sector directly across from Al Noor Building 2)
    // Expansive green & navy EPDM safety pad + 4-band striped climbing mound + yellow-slide tower
    // + crimson crawl tunnel + triple-cluster layered mint/slate tensile canopies
    const play1X = -6.0;
    const play1Z = -26.5;
    const mainPad = this.addCylinder(ctx, group, 13.4, 13.6, 0.055, mats.parkEpdmGreen, play1X, 0.275, play1Z, 30, false);
    mainPad.scale.set(1.16, 1, 0.94);
    mainPad.rotation.y = 0.34;

    const mainWhiteRing = this.addCylinder(ctx, group, 9.2, 9.2, 0.06, mats.alNoorWhiteCladding, play1X + 0.6, 0.28, play1Z + 0.4, 26, false);
    mainWhiteRing.scale.set(1.16, 1, 0.76);
    mainWhiteRing.rotation.y = 0.34;

    const mainNavyIsland = this.addCylinder(ctx, group, 8.6, 8.6, 0.065, mats.parkEpdmNavy, play1X + 0.6, 0.284, play1Z + 0.4, 26, false);
    mainNavyIsland.scale.set(1.16, 1, 0.76);
    mainNavyIsland.rotation.y = 0.34;

    // Hero Striped 4-Band EPDM Climbing Mound (visible immediately behind the Dubai Public Parks sign)
    const stripedMound = this.buildStripedClimbingMound(ctx);
    stripedMound.position.set(play1X + 4.4, 0.31, play1Z - 5.2);
    group.add(stripedMound);

    // Multi-Level Playground Structure with Curved Yellow Chute Slide & Lime-Green Arch
    const playTower = this.buildMainPlayStructure(ctx);
    playTower.position.set(play1X - 2.4, 0.31, play1Z - 1.2);
    playTower.rotation.y = 0.58;
    group.add(playTower);

    // Navy-Blue & Forest-Green Crawl-Through Tunnel Mound
    const tunnelMound = this.buildCrawlTunnelMound(ctx);
    tunnelMound.position.set(play1X - 7.8, 0.31, play1Z - 8.0);
    tunnelMound.rotation.y = -0.35;
    group.add(tunnelMound);

    // Smaller yellow-and-green toddler crawl dome
    const miniDome = new THREE.Group();
    miniDome.position.set(play1X + 2.8, 0.31, play1Z + 4.2);
    this.addCylinder(ctx, miniDome, 0.85, 1.18, 0.78, mats.schoolBusYellow, 0, 0.39, 0, 14);
    this.addCylinder(ctx, miniDome, 0.48, 0.48, 0.92, mats.trioDarkGranite, 0.66, 0.34, 0, 10, false);
    group.add(miniDome);

    // Triple-cluster layered mint & slate-teal triangular tensile canopies over Playground 1
    group.add(this.buildStarburstCanopy(ctx, play1X + 4.4, play1Z - 4.8, 8.2, 6, 5.5, 4.0, 0.22));
    group.add(this.buildStarburstCanopy(ctx, play1X - 2.8, play1Z - 0.6, 8.6, 6, 5.7, 4.1, 0.68));
    group.add(this.buildStarburstCanopy(ctx, play1X - 7.4, play1Z - 8.2, 7.2, 6, 5.2, 3.85, 0.44));

    // 3b. Playground 2 (West-Central Sector facing Al Gurg Pink Tower along Street 33)
    const play2X = -18.5;
    const play2Z = 3.0;
    const secPad = this.addCylinder(ctx, group, 11.0, 11.2, 0.055, mats.parkEpdmGreen, play2X, 0.275, play2Z, 28, false);
    secPad.scale.set(1.18, 1, 0.88);
    secPad.rotation.y = 0.34;
    for (const [ox, oz, sc] of [
      [-4.6, -0.6, 1.05],
      [4.6, 1.4, 1.16],
    ] as [number, number, number][]) {
      this.addCylinder(ctx, group, 3.6 * sc, 3.6 * sc, 0.06, mats.alNoorWhiteCladding, play2X + ox, 0.28, play2Z + oz, 22, false);
      this.addCylinder(ctx, group, 3.35 * sc, 3.35 * sc, 0.064, mats.parkEpdmNavy, play2X + ox, 0.283, play2Z + oz, 22, false);
      this.addCylinder(ctx, group, 1.95 * sc, 1.95 * sc, 0.068, mats.coneOrange, play2X + ox, 0.286, play2Z + oz, 20, false);
      this.addCylinder(ctx, group, 0.92 * sc, 0.92 * sc, 0.072, mats.schoolBusYellow, play2X + ox, 0.289, play2Z + oz, 16, false);
    }
    const tunnel = this.addCylinder(ctx, group, 0.64, 0.64, 3.4, mats.parkTealSteel, play2X - 3.6, 0.92, play2Z - 0.2, 12);
    tunnel.rotation.z = Math.PI / 2;
    tunnel.rotation.y = 0.28;

    // Dual-cluster mint/slate tensile canopies over Playground 2
    group.add(this.buildStarburstCanopy(ctx, play2X - 2.0, play2Z - 1.2, 8.6, 6, 5.4, 3.9, 0.14));
    group.add(this.buildStarburstCanopy(ctx, play2X + 5.2, play2Z + 2.0, 7.2, 6, 5.1, 3.7, 0.56));

    // Crisp grey stone-paver promenade crosswalk linking Playground 1, Playground 2 & Sports Courts
    const midWalk = this.addBox(ctx, group, 4.6, 0.04, 15.0, mats.parkGreyPaver, -12.0, 0.28, -11.5, false, -0.35);
    midWalk.receiveShadow = true;

    // 3c. Iconic Teal "حدائق دبي / DUBAI PUBLIC PARKS" Sign Monolith + Bin + Mature Date Palm on Street 24 promenade
    const parksMonolith = this.buildDubaiPublicParksMonolith(ctx);
    parksMonolith.position.set(11.8, 0.245, -52.2);
    parksMonolith.rotation.y = Math.PI - 0.58;
    group.add(parksMonolith);

    // 4. Full-Size Tall Fenced Twin Multi-Sport Courts & Outdoor Fitness Strip (NE Sector along Street 24 / Dar Al Sahil)
    const courtsGroup = new THREE.Group();
    courtsGroup.position.set(22.2, 0, -16.8);
    courtsGroup.rotation.y = 0.94; // Local +Z runs parallel to Street 24 (NW -> SE); Local +X faces NE toward Street 24

    const courtW = 15.4;
    const courtD = 35.0;
    this.addBox(ctx, courtsGroup, courtW, 0.06, courtD, mats.parkCourtAcrylic, 0, 0.275, 0, false);

    // NW Half-Court (Volleyball / Multi-Sport / Badminton)
    const cw = courtW - 2.2;
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.31, -15.8, false);
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.31, -1.6, false);
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.31, -8.7, false);
    this.addBox(ctx, courtsGroup, 0.12, 0.02, 14.2, mats.roadMarkingWhite, -cw / 2, 0.31, -8.7, false);
    this.addBox(ctx, courtsGroup, 0.12, 0.02, 14.2, mats.roadMarkingWhite, cw / 2, 0.31, -8.7, false);
    this.addCylinder(ctx, courtsGroup, 0.065, 0.065, 2.55, mats.alNoorWhiteCladding, -cw / 2 + 0.55, 1.55, -8.7, 8);
    this.addCylinder(ctx, courtsGroup, 0.065, 0.065, 2.55, mats.alNoorWhiteCladding, cw / 2 - 0.55, 1.55, -8.7, 8);
    this.addBox(ctx, courtsGroup, cw - 1.2, 0.88, 0.05, mats.alNoorWhiteCladding, 0, 2.25, -8.7, false);

    // SE Half-Court (Full Basketball Court)
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.31, 1.6, false);
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.31, 15.8, false);
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.31, 8.7, false);
    this.addBox(ctx, courtsGroup, 0.12, 0.02, 14.2, mats.roadMarkingWhite, -cw / 2, 0.31, 8.7, false);
    this.addBox(ctx, courtsGroup, 0.12, 0.02, 14.2, mats.roadMarkingWhite, cw / 2, 0.31, 8.7, false);
    const centerCircleGeo = ctx.geometries.trackUnique(new THREE.RingGeometry(1.75, 1.88, 28));
    const centerCircle = new THREE.Mesh(centerCircleGeo, mats.roadMarkingWhite);
    centerCircle.rotation.x = -Math.PI / 2;
    centerCircle.position.set(0, 0.316, 8.7);
    courtsGroup.add(centerCircle);

    const rimGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.24, 0.035, 8, 16));
    const hoopNW = this.buildBasketballHoop(ctx, rimGeo);
    hoopNW.position.set(0, 0.30, 2.1);
    courtsGroup.add(hoopNW);
    const hoopSE = this.buildBasketballHoop(ctx, rimGeo);
    hoopSE.position.set(0, 0.30, 15.3);
    hoopSE.rotation.y = Math.PI;
    courtsGroup.add(hoopSE);

    // Tall 5.2m teal-framed dark-green mesh sports enclosure + 6.9m corner floodlight poles
    const fenceH = 5.2;
    const fhw = courtW / 2 + 0.15;
    const fhd = courtD / 2 + 0.15;
    this.addBox(ctx, courtsGroup, courtW + 0.3, fenceH, 0.06, mats.parkSportsFence, 0, 0.28 + fenceH / 2, -fhd, false);
    this.addBox(ctx, courtsGroup, courtW + 0.3, fenceH, 0.06, mats.parkSportsFence, 0, 0.28 + fenceH / 2, fhd, false);
    this.addBox(ctx, courtsGroup, 0.06, fenceH, courtD + 0.3, mats.parkSportsFence, -fhw, 0.28 + fenceH / 2, 0, false);
    this.addBox(ctx, courtsGroup, 0.06, fenceH, courtD + 0.3, mats.parkSportsFence, fhw, 0.28 + fenceH / 2, 0, false);
    this.addBox(ctx, courtsGroup, courtW + 0.2, fenceH, 0.06, mats.parkSportsFence, 0, 0.28 + fenceH / 2, 0.0, false);

    for (let fx = -fhw; fx <= fhw + 0.05; fx += fhw / 2) {
      this.addCylinder(ctx, courtsGroup, 0.065, 0.065, fenceH + 0.15, mats.parkTealSteel, fx, 0.28 + fenceH / 2, -fhd, 6, false);
      this.addCylinder(ctx, courtsGroup, 0.065, 0.065, fenceH + 0.15, mats.parkTealSteel, fx, 0.28 + fenceH / 2, fhd, 6, false);
    }
    for (let fz = -fhd; fz <= fhd + 0.05; fz += 4.35) {
      this.addCylinder(ctx, courtsGroup, 0.065, 0.065, fenceH + 0.15, mats.parkTealSteel, -fhw, 0.28 + fenceH / 2, fz, 6, false);
      this.addCylinder(ctx, courtsGroup, 0.065, 0.065, fenceH + 0.15, mats.parkTealSteel, fhw, 0.28 + fenceH / 2, fz, 6, false);
    }
    for (const [cx, cz] of [[-fhw, -fhd], [fhw, -fhd], [-fhw, fhd], [fhw, fhd]]) {
      this.addCylinder(ctx, courtsGroup, 0.09, 0.115, 6.9, mats.parkTealSteel, cx, 3.72, cz, 8);
      this.addBox(ctx, courtsGroup, 0.56, 0.22, 0.28, mats.lampEmissive, cx, 7.08, cz, false);
    }
    this.addBox(ctx, courtsGroup, courtW + 0.4, 0.1, 0.1, mats.parkTealSteel, 0, 0.28 + fenceH, -fhd, false);
    this.addBox(ctx, courtsGroup, courtW + 0.4, 0.1, 0.1, mats.parkTealSteel, 0, 0.28 + fenceH, fhd, false);
    this.addBox(ctx, courtsGroup, 0.1, 0.1, courtD + 0.4, mats.parkTealSteel, -fhw, 0.28 + fenceH, 0, false);
    this.addBox(ctx, courtsGroup, 0.1, 0.1, courtD + 0.4, mats.parkTealSteel, fhw, 0.28 + fenceH, 0, false);

    // Turquoise outdoor fitness & calisthenics zone along the Street 24 flank (+X side of courts)
    this.addBox(ctx, courtsGroup, 3.8, 0.065, 14.0, mats.parkTurquoiseTrack, fhw + 2.1, 0.28, -8.5, false);
    for (const fz of [-13.2, -10.2, -7.2, -4.2]) {
      this.addCylinder(ctx, courtsGroup, 0.055, 0.055, 2.15, mats.barrierRed, fhw + 2.1, 1.32, fz - 0.5, 8, false);
      this.addBox(ctx, courtsGroup, 0.08, 0.08, 1.1, mats.darkSteel, fhw + 2.1, 2.34, fz, false);
      this.addCylinder(ctx, courtsGroup, 0.055, 0.055, 2.15, mats.barrierRed, fhw + 2.1, 1.32, fz + 0.5, 8, false);
    }

    group.add(courtsGroup);

    // 5. Modern Crisp-White Single-Story Restroom & Service Pavilion + Twin Utility Pillars (SW Street 33 frontage)
    const restroom = this.buildRestroomPavilion(ctx);
    restroom.position.set(-29.8, 0.27, 23.8);
    restroom.rotation.y = -0.34;
    group.add(restroom);

    // Two tan/beige concrete utility/meter pillars just north-west of the restroom pavilion along Street 33
    const pillar1 = new THREE.Group();
    pillar1.position.set(-37.8, 0.245, 11.5);
    pillar1.rotation.y = -0.34;
    this.addBox(ctx, pillar1, 0.92, 2.35, 1.55, mats.damasIvoryStucco, 0, 1.18, 0);
    this.addBox(ctx, pillar1, 0.08, 1.25, 0.88, mats.trioAluminum, -0.46, 1.35, 0, false);
    group.add(pillar1);

    const pillar2 = new THREE.Group();
    pillar2.position.set(-35.4, 0.245, 16.5);
    pillar2.rotation.y = -0.34;
    this.addBox(ctx, pillar2, 0.72, 1.95, 0.96, mats.damasIvoryStucco, 0, 0.98, 0);
    this.addBox(ctx, pillar2, 0.08, 0.95, 0.52, mats.trioAluminum, -0.36, 1.15, 0, false);
    group.add(pillar2);

    // Modern sculptural white concrete park benches along the south diagonal plaza & promenade
    for (const [bx, bz, brot] of [
      [-12.5, 29.5, 0.52],
      [-5.8, 25.0, -0.52],
      [2.5, 20.0, 0.52],
      [8.5, 12.5, -0.95],
      [-17.0, 34.0, 0.05],
      [16.0, -35.5, -0.58],
    ] as [number, number, number][]) {
      const bench = this.buildModernWhiteBench(ctx);
      bench.position.set(bx, 0.28, bz);
      bench.rotation.y = brot;
      group.add(bench);
    }

    // 6. Precast Concrete DEWA Park Substation (PK 5364) tucked cleanly at the NW corner outside the track hairpin
    const pk5364 = new THREE.Group();
    pk5364.name = 'ParkDewaSubstation_PK5364';
    pk5364.position.set(-9.6, 0.245, -62.2);
    pk5364.rotation.y = -0.34;
    this.addBox(ctx, pk5364, 4.7, 0.24, 5.9, mats.alNoorSlateBand, 0, 0.12, 0);
    this.addBox(ctx, pk5364, 4.2, 3.05, 5.4, mats.compoundWallConcrete, 0, 1.72, 0);
    for (const pz of [-2.55, -0.85, 0.85, 2.55]) {
      this.addBox(ctx, pk5364, 4.34, 3.05, 0.34, mats.damasIvoryStucco, 0, 1.72, pz, false);
    }
    this.addBox(ctx, pk5364, 4.65, 0.28, 5.85, mats.damasIvoryStucco, 0, 3.36, 0);
    this.addBox(ctx, pk5364, 4.1, 0.1, 5.3, mats.rooftopConcrete, 0, 3.52, 0, false);
    for (const hz of [-1.35, 1.35]) {
      this.addBox(ctx, pk5364, 2.6, 0.26, 1.85, mats.compoundWallConcrete, 0, 3.66, hz, false);
      this.addBox(ctx, pk5364, 2.74, 0.08, 1.98, mats.damasIvoryStucco, 0, 3.82, hz, false);
    }
    for (const lz of [-1.65, 0, 1.65]) {
      this.addBox(ctx, pk5364, 0.14, 1.72, 1.18, mats.louverDoor, 2.12, 1.42, lz, false);
      this.addBox(ctx, pk5364, 0.14, 1.72, 1.18, mats.louverDoor, -2.12, 1.42, lz, false);
    }
    group.add(pk5364);

    // Alternating Red & White Jersey barriers along the Street 33 outer edge
    const barrierSegments: [[number, number], [number, number], number, number][] = [
      [[-13.8, -64.0], [-48.2, 29.0], 24, -0.35],
      [[-48.6, 31.5], [-49.2, 44.5], 5, -0.04],
    ];
    let bIdx = 0;
    for (const [p0, p1, count, rot] of barrierSegments) {
      for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count - 1);
        const bx = p0[0] + (p1[0] - p0[0]) * t;
        const bz = p0[1] + (p1[1] - p0[1]) * t;
        const b = ctx.furniture.createJerseyBarrier(bIdx % 2 === 0);
        b.position.set(bx, 0.22, bz);
        b.rotation.y = rot;
        group.add(b);
        bIdx++;
      }
    }

    // 7. Mature Date Palms, Slender Staked Saplings & Modern Park Path Lights across the full park
    for (const [px, pz, ph] of [
      [14.2, -50.6, 8.2],  // Hero mature palm right beside the Dubai Public Parks monolith
      [-1.0, -56.0, 6.8],  // NW corner palm
      [-21.5, 34.5, 7.6],  // South entrance palm 1 (right of white restroom pavilion)
      [-27.5, 38.2, 7.2],  // South entrance palm 2
      [2.5, 31.5, 7.4],    // SE lawn garden palm
      [39.5, -24.5, 7.0],  // NE corner palm near courts
    ] as [number, number, number][]) {
      const palm = this.buildParkPalm(ctx, ph);
      palm.position.set(px, 0.26, pz);
      group.add(palm);
    }

    const stakedSaplingSpecs: [number, number, number][] = [
      [4.0, -49.5, 4.4],
      [-4.2, -48.0, 4.1],
      [20.2, -39.2, 4.0],
      [34.0, -30.5, 3.9],
      [-17.2, -39.0, 3.9],
      [-23.5, -21.5, 4.1],
      [-31.2, -4.5, 4.0],
      [-35.0, 8.2, 3.8],
      [-34.2, 18.8, 4.0],
      [-26.5, 32.0, 4.2],
      [-10.2, 34.8, 4.1],
      [3.8, 36.0, 3.9],
      [15.5, 19.5, 4.0],
      [26.5, 4.5, 3.9],
      [40.2, -13.5, 3.8],
      [-3.5, -6.5, 3.9],
      [6.2, 6.5, 4.1],
      [-10.5, 16.5, 4.0],
    ];
    stakedSaplingSpecs.forEach(([tx, tz, sh], idx) => {
      const sapling = this.buildStakedSapling(ctx, sh);
      sapling.position.set(tx, 0.26, tz);
      sapling.rotation.y = idx * 1.1;
      group.add(sapling);
    });

    for (const [lx, lz, rot] of [
      [-17.5, -40.5, 0.34],
      [-28.0, -12.0, 0.34],
      [-37.5, 14.0, 0.34],
      [-35.0, 37.5, -Math.PI / 2],
      [-8.0, 37.5, -Math.PI / 2],
      [14.0, 26.0, 2.2],
      [34.0, -3.0, 2.2],
      [22.0, -40.5, -0.58],
    ] as [number, number, number][]) {
      const l = this.buildParkPathLight(ctx);
      l.position.set(lx, 0.26, lz);
      l.rotation.y = rot;
      group.add(l);
    }
  }
}
