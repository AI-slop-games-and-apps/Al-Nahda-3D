import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { SceneLayerName, StreetAssetMeta } from '../../../core/types';

/**
 * Al Nahda 2 Community Park & Sports Courts.
 * Trapezoidal neighborhood park bounded by 24 St, 35 St, Al Nahda Mosque, and 33 St featuring:
 * - Wide light-grey stone-paver promenade bordered by a continuous young green hedge row
 * - Continuous turquoise rubber jogging track loop
 * - Iconic teal "حدائق دبي / DUBAI PUBLIC PARKS" sign monolith, modern park bin, and mature date palms
 * - Layered mint & slate-teal triangular shade canopies on tall teal tubular steel columns
 * - Striped 4-band EPDM rubber climbing hill (green, terracotta, purple, teal), navy/red crawl-through
 *   tunnel mound, multi-level play tower with curved yellow chute slide & lime-green arch, and park kiosk
 * - Tall 5.2m teal-framed mesh multi-sport courts (volleyball + basketball) with floodlight poles
 * - Outdoor fitness zone, staked young saplings, and PK 5364 DEWA substation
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
      'Trapezoidal neighborhood park bounded by 24 St, 35 St, and 33 St with grey stone-paver promenades, continuous turquoise jogging track, Dubai Public Parks teal sign monolith, layered mint-and-slate triangular shade canopies, striped EPDM climbing mound, navy/red crawl-through tunnel hill, yellow-slide play tower, park kiosk, mature date palms, young hedge borders, and tall fenced volleyball & basketball courts.',
    position: { x: 46, y: 0, z: -12 },
    rotationY: 0,
    bounds: { x: 62, y: 6.8, z: 74 },
    focusCamera: { x: 60.5, y: 2.5, z: -38.5 },
    focusTarget: { x: 38.0, y: 2.6, z: -20.5 },
  };

  private makeFlatPolygon(
    ctx: SceneBuildContext,
    pts: [number, number][],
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
    loopPts: [number, number][],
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

      const ix = curr[0] - nx * halfWidth;
      const iz = curr[1] - nz * halfWidth;
      const ox = curr[0] + nx * halfWidth;
      const oz = curr[1] + nz * halfWidth;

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
    g.position.set(centerX, 0, centerZ);

    // Tall vertical teal tubular steel support mast & hub ring
    this.addCylinder(ctx, g, 0.12, 0.15, hubHeight + 0.4, mats.parkTealSteel, 0, (hubHeight + 0.4) / 2, 0, 10);
    this.addCylinder(ctx, g, 0.44, 0.44, 0.16, mats.parkTealSteel, 0, hubHeight, 0, 12, false);

    for (let i = 0; i < petals; i++) {
      const a0 = rotOffset + (i / petals) * Math.PI * 2;
      const aMid = rotOffset + ((i + 0.5) / petals) * Math.PI * 2;
      const a1 = rotOffset + ((i + 1) / petals) * Math.PI * 2;

      const p0x = Math.cos(a0) * radius;
      const p0z = Math.sin(a0) * radius;
      const p1x = Math.cos(a1) * radius;
      const p1z = Math.sin(a1) * radius;
      const pMx = Math.cos(aMid) * (radius * 1.14);
      const pMz = Math.sin(aMid) * (radius * 1.14);
      const rimY = i % 2 === 0 ? rimHeight + 0.65 : rimHeight - 0.15;
      const midY = i % 2 === 0 ? rimHeight + 1.15 : rimHeight + 0.32;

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

    // Crisp bilingual white-and-teal sign face via building-owned SignageFactory
    const signFaceMat = ctx.signage.getOrCreate('dubai_public_parks_sign', {
      width: 512,
      height: 640,
      roughness: 0.36,
      metalness: 0.08,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.42,
      draw: (c, w, h) => {
        // Off-white matte aluminum signboard
        c.fillStyle = '#e7ecef';
        c.fillRect(0, 0, w, h);

        // Subtle inner border
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 4;
        c.strokeRect(10, 10, w - 20, h - 20);

        // Arabic & English Dubai Public Parks header
        c.fillStyle = '#0e5854';
        c.textAlign = 'center';
        c.font = '800 46px sans-serif';
        c.fillText('حدائق دبي', w * 0.54, 72);
        c.font = '700 22px sans-serif';
        c.fillText('DUBAI PUBLIC PARKS', w * 0.54, 108);

        // Small park bench & tree icon on top-left
        c.fillStyle = '#0e5854';
        c.beginPath();
        c.arc(92, 68, 22, 0, Math.PI * 2);
        c.fill();
        c.fillRect(88, 86, 8, 26);
        c.fillRect(58, 104, 48, 8);

        // Dark-teal park hours header bar
        c.fillStyle = '#0f5c59';
        c.fillRect(28, 142, w - 56, 36);
        c.fillStyle = '#ffffff';
        c.font = '700 18px sans-serif';
        c.fillText('PARK HOURS  •  ساعات العمل', w / 2, 166);

        // Clock icon + hours text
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

        // Divider line
        c.fillStyle = '#cbd5e1';
        c.fillRect(28, 268, w - 56, 2);

        // 2x3 circular park etiquette icons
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

        // Bottom QR code block + hotline strip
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

    // Main tall teal steel monolith body (clean flush rectangular profile matching Photo 1)
    this.addBox(ctx, g, 1.88, 2.68, 0.36, mats.parkTealSteel, 0, 1.34, 0);
    // Flush side vertical decorative teal fin & darker deep-teal stepped base plinth
    this.addBox(ctx, g, 0.2, 2.68, 0.42, mats.parkTealSteel, -0.98, 1.34, 0);
    this.addBox(ctx, g, 2.12, 0.56, 0.54, deepTealPlinthMat, -0.02, 0.28, 0.05);
    // Front & back white Dubai Public Parks graphic panels (clean proud offset, zero z-fighting)
    this.addPlane(ctx, g, 1.44, 1.76, signFaceMat, 0.02, 1.56, 0.2, 0);
    this.addPlane(ctx, g, 1.44, 1.76, signFaceMat, 0.02, 1.56, -0.2, Math.PI);

    // Modern rectangular grey-and-charcoal park trash bin positioned beside the monolith
    const bin = new THREE.Group();
    bin.position.set(-2.05, 0, 0.22);
    this.addBox(ctx, bin, 0.64, 0.94, 0.52, mats.alNoorWhiteCladding, 0, 0.47, 0);
    this.addBox(ctx, bin, 0.7, 0.16, 0.56, mats.darkSteel, 0, 0.95, 0);
    this.addBox(ctx, bin, 0.46, 0.14, 0.06, mats.trioDarkGranite, 0, 0.74, 0.26, false);
    g.add(bin);

    return g;
  }

  /**
   * Signature 4-band striped EPDM rubber climbing hill seen center-left under the canopies:
   * dark forest green base -> warm coral-terracotta middle -> deep eggplant-purple upper -> teal cap.
   */
  private buildStripedClimbingMound(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    g.name = 'StripedEpdmClimbingMound';

    // Reusable banded materials via SignageFactory (clean disposal, zero extra palette bloat)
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

    // Stacked smooth frustum tiers forming the curved conical play hill
    this.addCylinder(ctx, g, 2.25, 3.15, 0.74, bandGreenMat, 0, 0.37, 0, 24);
    this.addCylinder(ctx, g, 1.48, 2.25, 0.62, bandPeachMat, 0, 1.05, 0, 24);
    this.addCylinder(ctx, g, 0.78, 1.48, 0.48, bandPurpleMat, 0, 1.60, 0, 24);
    this.addCylinder(ctx, g, 0.28, 0.78, 0.24, mats.parkTealSteel, 0, 1.96, 0, 20);
    const crownCap = this.addSphere(ctx, g, 0.42, mats.parkTealSteel, 0, 2.02, 0, 14, 10, false);
    crownCap.scale.set(1.2, 0.45, 1.2);

    // Colorful EPDM climbing handhold stepping stones spiralling up the front slope
    for (let i = 0; i < 8; i++) {
      const ang = -0.7 + i * 0.48;
      const frac = (i % 4) / 4;
      const r = 2.65 - frac * 1.45;
      const y = 0.42 + frac * 1.15;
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
   * Flatter navy-blue & dark-green EPDM play hill with crimson-red crawl-through tunnel portal
   * seen on the far right under the playground sails.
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

    // Wide green base + deep navy mid-section + warm terracotta flat cap
    this.addCylinder(ctx, g, 1.85, 2.35, 0.56, bandGreenMat, 0, 0.28, 0, 22);
    this.addCylinder(ctx, g, 1.32, 1.85, 0.62, mats.parkEpdmNavy, 0, 0.87, 0, 22);
    this.addCylinder(ctx, g, 0.96, 1.32, 0.22, bandTerracottaMat, 0, 1.28, 0, 20);

    // Crimson-red tunnel rim + recessed dark crawl opening
    const archGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(0.68, 0.68, 0.42, 16, 1, false, 0, Math.PI),
    );
    const redRim = new THREE.Mesh(archGeo, mats.barrierRed);
    redRim.rotation.z = Math.PI / 2;
    redRim.position.set(1.78, 0.46, 0);
    g.add(redRim);

    const tunnelHole = this.addCylinder(ctx, g, 0.54, 0.54, 0.55, mats.trioDarkGranite, 1.72, 0.44, 0, 14, false);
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

    // Main elevated play deck + bridge + secondary lower platform
    this.addBox(ctx, g, 2.6, 0.16, 2.4, mats.darkSteel, 0, 1.75, 0);
    this.addBox(ctx, g, 1.6, 0.14, 1.5, mats.darkSteel, -2.15, 1.25, 0.25);
    this.addBox(ctx, g, 1.0, 0.12, 1.1, mats.darkSteel, -1.2, 1.48, 0.18);

    // Vertical dark tubular frame posts
    for (const [px, pz, h] of [
      [-1.25, -1.15, 3.1],
      [1.25, -1.15, 3.1],
      [-1.25, 1.15, 3.1],
      [1.25, 1.15, 3.1],
      [-2.9, -0.45, 2.45],
      [-2.9, 0.95, 2.45],
      [-1.4, -0.45, 2.55],
      [-1.4, 0.95, 2.55],
    ] as [number, number, number][]) {
      this.addCylinder(ctx, g, 0.065, 0.065, h, mats.darkSteel, px, h / 2, pz, 8);
    }

    // Slatted safety guardrails around upper deck
    this.addBox(ctx, g, 2.5, 0.08, 0.08, mats.darkSteel, 0, 2.62, -1.15, false);
    this.addBox(ctx, g, 2.5, 0.08, 0.08, mats.darkSteel, 0, 2.62, 1.15, false);
    for (let sx = -1.0; sx <= 1.0; sx += 0.34) {
      this.addBox(ctx, g, 0.05, 0.85, 0.05, mats.darkSteel, sx, 2.2, -1.15, false);
      this.addBox(ctx, g, 0.05, 0.85, 0.05, mats.darkSteel, sx, 2.2, 1.15, false);
    }

    // Bright curved golden-yellow chute slide sweeping forward-right
    const slideBase = new THREE.Group();
    slideBase.position.set(1.3, 1.72, 0.15);
    slideBase.rotation.y = 0.25;
    // Slide portal arch
    this.addBox(ctx, slideBase, 0.12, 1.05, 1.12, mats.schoolBusYellow, 0, 0.45, 0);
    // Smooth stepped curved slide chute segments
    const chuteSteps = 6;
    for (let i = 0; i < chuteSteps; i++) {
      const t = i / (chuteSteps - 1);
      const sx = 0.35 + t * 2.15;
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
    this.addCylinder(ctx, slideBase, 0.06, 0.06, 0.72, mats.darkSteel, 2.35, -1.35, 0.36, 8);
    g.add(slideBase);

    // Lime-green arched climbing panel & play portal on the left wing
    this.addBox(ctx, g, 0.14, 1.65, 1.42, limePanelMat, -2.92, 1.02, 0.25);
    this.addBox(ctx, g, 0.18, 0.85, 0.62, mats.trioDarkGranite, -2.92, 0.62, 0.25, false);
    // Sloped climbing ramp with yellow grips
    const ramp = this.addBox(ctx, g, 1.55, 0.1, 0.96, mats.darkSteel, -3.55, 0.65, 0.25);
    ramp.rotation.z = 0.68;
    for (let r = 0; r < 4; r++) {
      this.addBox(ctx, g, 0.1, 0.08, 0.76, mats.schoolBusYellow, -3.15 - r * 0.28, 0.95 - r * 0.22, 0.25, false);
    }

    return g;
  }

  /**
   * Small modern glass-and-charcoal park service kiosk visible behind the play hills.
   */
  private buildParkKiosk(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    g.name = 'ParkServiceKiosk';
    this.addBox(ctx, g, 4.4, 2.7, 2.8, mats.darkSteel, 0, 1.35, 0);
    this.addBox(ctx, g, 3.6, 2.05, 2.9, mats.trioBlueGlass, 0, 1.25, 0, false);
    this.addBox(ctx, g, 5.1, 0.28, 3.5, mats.alNoorWhiteCladding, 0, 2.84, 0);
    this.addBox(ctx, g, 4.95, 0.14, 3.35, mats.darkSteel, 0, 2.66, 0, false);
    return g;
  }

  private buildBasketballHoop(ctx: SceneBuildContext, rimGeo: THREE.TorusGeometry): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    this.addCylinder(ctx, g, 0.08, 0.1, 3.35, mats.alNoorWhiteCladding, 0, 1.68, 0, 10);
    this.addBox(ctx, g, 0.14, 0.14, 1.25, mats.alNoorWhiteCladding, 0, 3.25, 0.58);
    this.addBox(ctx, g, 1.85, 1.15, 0.07, mats.alNoorWhiteCladding, 0, 3.35, 1.22, false);
    this.addBox(ctx, g, 1.65, 0.95, 0.09, mats.trioBlueGlass, 0, 3.35, 1.22, false);
    const rim = new THREE.Mesh(rimGeo, mats.coneOrange);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 3.05, 1.5);
    g.add(rim);
    return g;
  }

  private buildParkPathLight(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    this.addCylinder(ctx, g, 0.045, 0.065, 3.6, mats.trioAluminum, 0, 1.8, 0, 8);
    this.addBox(ctx, g, 0.55, 0.08, 0.16, mats.trioAluminum, 0.22, 3.58, 0, false);
    this.addBox(ctx, g, 0.32, 0.05, 0.12, mats.lampEmissive, 0.3, 3.53, 0, false);
    return g;
  }

  /**
   * Realistic tall mature Date Palm with segmented ringed trunk and multi-tier arched fronds.
   */
  private buildParkPalm(ctx: SceneBuildContext, h = 6.8): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    // Ringed date-palm trunk
    this.addCylinder(ctx, g, 0.22, 0.32, h, mats.treeTrunk, 0, h / 2, 0, 10);
    for (let ry = 0.6; ry < h - 0.5; ry += 0.55) {
      this.addCylinder(ctx, g, 0.31 - (ry / h) * 0.08, 0.33 - (ry / h) * 0.08, 0.14, mats.kallosBrownStone, 0, ry, 0, 9, false);
    }
    // Crown base + 2 tiers of arched green palm fronds
    this.addSphere(ctx, g, 0.36, mats.treeTrunk, 0, h, 0, 8, 6, false);
    for (let tier = 0; tier < 2; tier++) {
      const count = tier === 0 ? 8 : 6;
      const tilt = tier === 0 ? 0.36 : -0.18;
      const len = tier === 0 ? 2.45 : 1.95;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + tier * 0.42;
        const frond = this.addBox(
          ctx,
          g,
          0.42,
          0.09,
          len,
          tier === 0 ? mats.treeFoliage : mats.treeFoliageLight,
          Math.cos(a) * (len * 0.46),
          h + (tier === 0 ? 0.05 : 0.42),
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
   * Slender staked young Neem/Delonix sapling (visible along the promenade & playground islands).
   */
  private buildStakedSapling(ctx: SceneBuildContext, h = 4.2): THREE.Group {
    const mats = ctx.materials;
    const g = new THREE.Group();
    // Slender trunk + wooden support stake
    this.addCylinder(ctx, g, 0.038, 0.055, h, mats.treeTrunk, 0, h / 2, 0, 7);
    this.addCylinder(ctx, g, 0.022, 0.026, h * 0.72, mats.woodPost, 0.13, h * 0.36, 0.03, 6, false);
    // Airy feathery layered foliage tufts (smaller, lighter clusters matching Photo 1 saplings)
    const puffs: [number, number, number, number][] = [
      [0, h * 0.95, 0, 0.42],
      [-0.36, h * 0.84, 0.2, 0.34],
      [0.38, h * 0.86, -0.18, 0.36],
      [0.14, h * 0.76, 0.28, 0.32],
      [-0.24, h * 0.72, -0.24, 0.3],
      [0.24, h * 0.98, 0.14, 0.3],
      [-0.18, h * 0.92, -0.22, 0.28],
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
   * Bushy multi-stem upright young border hedge plant lining the 24 St promenade edge.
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

    // 1. Wide light-grey rectangular stone-paver perimeter promenade (extending cleanly to 24 St)
    const outerPromenade: [number, number][] = [
      [-24, -42.0],
      [32, -26.8],
      [16, 34],
      [-31, 34],
    ];
    group.add(this.makeFlatPolygon(ctx, outerPromenade, 0.16, 0.0, mats.parkGreyPaver, true));

    // Inner park mulch beds recessed inside the track loop (leaving clean grey stone pavers outside!)
    const curbInner: [number, number][] = [
      [-20.2, -32.2],
      [25.2, -20.2],
      [13.5, 29.0],
      [-26.2, 29.0],
    ];
    group.add(this.makeFlatPolygon(ctx, curbInner, 0.03, 0.16, mats.parkGreyPaver, true));

    // Narrow sandy-mulch planting strip directly along the north hedge & promenade edge
    const mulchStrip: [number, number][] = [
      [-17.2, -35.8],
      [23.5, -24.8],
      [23.0, -23.0],
      [-17.6, -34.0],
    ];
    group.add(this.makeFlatPolygon(ctx, mulchStrip, 0.04, 0.16, mats.parkMulchSoil, true));

    // 2. Continuous turquoise-cyan rubber jogging & cycling track loop
    const trackLoop: [number, number][] = [
      [-19.5, -31.0],
      [-16.0, -33.2],
      [22.5, -22.8],
      [25.5, -19.5],
      [12.5, 25.5],
      [9.0, 28.0],
      [-21.5, 28.0],
      [-24.8, 24.5],
    ];
    group.add(this.makeClosedTrackRibbon(ctx, trackLoop, 1.35, 0.22, mats.parkTurquoiseTrack));

    // 2b. Neat continuous low bushy green hedge row bordering the 24 St promenade edge of the track
    for (let i = 0; i < 30; i++) {
      const t = i / 29;
      const hx = -16.2 + t * 39.2;
      const hz = -35.0 + t * 10.6;
      const shrub = this.buildHedgeShrub(ctx, 0.88 + (i % 3) * 0.16);
      shrub.position.set(hx, 0.19, hz);
      shrub.rotation.y = i * 0.85;
      group.add(shrub);
    }

    // 3. West / Center-West EPDM rubber playgrounds + layered mint/slate tensile canopies
    const mainPlayX = -6.0;
    const mainPlayZ = -10.5;
    const mainPad = this.addCylinder(ctx, group, 12.2, 12.4, 0.06, mats.parkEpdmGreen, mainPlayX, 0.22, mainPlayZ, 28, false);
    mainPad.scale.set(1.12, 1, 0.92);
    const mainWhiteRing = this.addCylinder(ctx, group, 8.6, 8.6, 0.065, mats.alNoorWhiteCladding, mainPlayX + 0.4, 0.225, mainPlayZ + 0.5, 24, false);
    mainWhiteRing.scale.set(1.14, 1, 0.74);
    const mainNavyIsland = this.addCylinder(ctx, group, 8.0, 8.0, 0.07, mats.parkEpdmNavy, mainPlayX + 0.4, 0.23, mainPlayZ + 0.5, 24, false);
    mainNavyIsland.scale.set(1.14, 1, 0.74);

    // Hero Striped 4-Band EPDM Climbing Mound (center-left from 24 St promenade)
    const stripedMound = this.buildStripedClimbingMound(ctx);
    stripedMound.position.set(mainPlayX + 2.8, 0.25, mainPlayZ - 4.0);
    group.add(stripedMound);

    // Multi-Level Playground Structure with Curved Yellow Chute Slide & Lime-Green Arch (right of mound)
    const playTower = this.buildMainPlayStructure(ctx);
    playTower.position.set(mainPlayX - 3.2, 0.26, mainPlayZ - 1.2);
    playTower.rotation.y = 0.52;
    group.add(playTower);

    // Navy-Blue & Forest-Green Crawl-Through Tunnel Mound (far right under sails)
    const tunnelMound = this.buildCrawlTunnelMound(ctx);
    tunnelMound.position.set(mainPlayX - 7.8, 0.25, mainPlayZ - 6.8);
    tunnelMound.rotation.y = -0.35;
    group.add(tunnelMound);

    // Smaller yellow-and-green toddler crawl dome behind the hero climbing mound
    const miniDome = new THREE.Group();
    miniDome.position.set(mainPlayX + 1.4, 0.25, mainPlayZ + 3.2);
    this.addCylinder(ctx, miniDome, 0.82, 1.15, 0.78, mats.schoolBusYellow, 0, 0.39, 0, 14);
    this.addCylinder(ctx, miniDome, 0.46, 0.46, 0.9, mats.trioDarkGranite, 0.65, 0.34, 0, 10, false);
    group.add(miniDome);

    // Modern glass-and-steel park kiosk visible behind the play hills
    const kiosk = this.buildParkKiosk(ctx);
    kiosk.position.set(mainPlayX - 0.8, 0.22, mainPlayZ + 8.6);
    kiosk.rotation.y = -0.26;
    group.add(kiosk);

    // Main triple-cluster layered mint & slate-teal triangular tensile canopies (Photo 1!)
    group.add(this.buildStarburstCanopy(ctx, mainPlayX + 3.4, mainPlayZ - 4.2, 7.2, 6, 5.3, 3.85, 0.18));
    group.add(this.buildStarburstCanopy(ctx, mainPlayX - 3.6, mainPlayZ - 0.6, 7.8, 6, 5.5, 3.95, 0.65));
    group.add(this.buildStarburstCanopy(ctx, mainPlayX - 7.6, mainPlayZ - 6.6, 6.4, 6, 5.1, 3.75, 0.42));

    // Secondary South Playground Pad
    const secPlayX = -6.8;
    const secPlayZ = 14.2;
    const secPad = this.addCylinder(ctx, group, 9.6, 9.8, 0.06, mats.parkEpdmGreen, secPlayX, 0.22, secPlayZ, 26, false);
    secPad.scale.set(1.18, 1, 0.86);
    for (const [ox, oz, sc] of [
      [-4.2, 0.4, 1.0],
      [4.4, 1.2, 1.12],
    ] as [number, number, number][]) {
      this.addCylinder(ctx, group, 3.4 * sc, 3.4 * sc, 0.064, mats.alNoorWhiteCladding, secPlayX + ox, 0.225, secPlayZ + oz, 22, false);
      this.addCylinder(ctx, group, 3.15 * sc, 3.15 * sc, 0.068, mats.parkEpdmNavy, secPlayX + ox, 0.228, secPlayZ + oz, 22, false);
      this.addCylinder(ctx, group, 1.85 * sc, 1.85 * sc, 0.072, mats.coneOrange, secPlayX + ox, 0.231, secPlayZ + oz, 20, false);
      this.addCylinder(ctx, group, 0.85 * sc, 0.85 * sc, 0.076, mats.schoolBusYellow, secPlayX + ox, 0.234, secPlayZ + oz, 16, false);
    }
    const tunnel = this.addCylinder(ctx, group, 0.62, 0.62, 3.2, mats.parkTealSteel, secPlayX - 3.2, 0.82, secPlayZ + 0.5, 12);
    tunnel.rotation.z = Math.PI / 2;
    tunnel.rotation.y = 0.25;

    group.add(this.buildStarburstCanopy(ctx, secPlayX + 0.6, secPlayZ - 0.6, 8.2, 6, 5.1, 3.65, 0.12));

    // Connecting tiled crosswalk bridge between playgrounds
    this.addBox(ctx, group, 4.2, 0.06, 6.2, mats.parkGreyPaver, -6.2, 0.225, 2.6, false);

    // 3b. Iconic Teal "حدائق دبي / DUBAI PUBLIC PARKS" Sign Monolith + Bin + Mature Date Palm (NE promenade gateway)
    const parksMonolith = this.buildDubaiPublicParksMonolith(ctx);
    parksMonolith.position.set(6.5, 0.19, -21.9);
    parksMonolith.rotation.y = Math.PI - 0.26;
    group.add(parksMonolith);

    // 4. Tall Fenced Twin Multi-Sport Courts & Outdoor Fitness Zone
    const courtsGroup = new THREE.Group();
    courtsGroup.position.set(10.2, 0, -0.4);
    courtsGroup.rotation.y = -0.26;

    const courtW = 13.0;
    const courtD = 27.6;
    this.addBox(ctx, courtsGroup, courtW, 0.08, courtD, mats.parkCourtAcrylic, 0, 0.22, 0, false);

    // North Court (Volleyball / Badminton)
    const cw = courtW - 2.0;
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, -12.4, false);
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, -1.4, false);
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, -6.9, false);
    this.addBox(ctx, courtsGroup, 0.12, 0.02, 11.0, mats.roadMarkingWhite, -cw / 2, 0.265, -6.9, false);
    this.addBox(ctx, courtsGroup, 0.12, 0.02, 11.0, mats.roadMarkingWhite, cw / 2, 0.265, -6.9, false);
    this.addCylinder(ctx, courtsGroup, 0.06, 0.06, 2.45, mats.alNoorWhiteCladding, -cw / 2 + 0.5, 1.45, -6.9, 8);
    this.addCylinder(ctx, courtsGroup, 0.06, 0.06, 2.45, mats.alNoorWhiteCladding, cw / 2 - 0.5, 1.45, -6.9, 8);
    this.addBox(ctx, courtsGroup, cw - 1.1, 0.85, 0.05, mats.alNoorWhiteCladding, 0, 2.15, -6.9, false);

    // South Court (Basketball)
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, 1.4, false);
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, 12.6, false);
    this.addBox(ctx, courtsGroup, cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, 7.0, false);
    this.addBox(ctx, courtsGroup, 0.12, 0.02, 11.2, mats.roadMarkingWhite, -cw / 2, 0.265, 7.0, false);
    this.addBox(ctx, courtsGroup, 0.12, 0.02, 11.2, mats.roadMarkingWhite, cw / 2, 0.265, 7.0, false);
    const centerCircleGeo = ctx.geometries.trackUnique(new THREE.RingGeometry(1.55, 1.68, 24));
    const centerCircle = new THREE.Mesh(centerCircleGeo, mats.roadMarkingWhite);
    centerCircle.rotation.x = -Math.PI / 2;
    centerCircle.position.set(0, 0.27, 7.0);
    courtsGroup.add(centerCircle);

    const rimGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.24, 0.035, 8, 16));
    const hoopNorth = this.buildBasketballHoop(ctx, rimGeo);
    hoopNorth.position.set(0, 0.26, 1.8);
    courtsGroup.add(hoopNorth);
    const hoopSouth = this.buildBasketballHoop(ctx, rimGeo);
    hoopSouth.position.set(0, 0.26, 12.2);
    hoopSouth.rotation.y = Math.PI;
    courtsGroup.add(hoopSouth);

    // Tall 5.2m teal-framed dark-green mesh sports enclosure + 6.8m corner floodlight poles
    const fenceH = 5.2;
    const fhw = courtW / 2 + 0.15;
    const fhd = courtD / 2 + 0.15;
    this.addBox(ctx, courtsGroup, courtW + 0.3, fenceH, 0.06, mats.parkSportsFence, 0, 0.22 + fenceH / 2, -fhd, false);
    this.addBox(ctx, courtsGroup, courtW + 0.3, fenceH, 0.06, mats.parkSportsFence, 0, 0.22 + fenceH / 2, fhd, false);
    this.addBox(ctx, courtsGroup, 0.06, fenceH, courtD + 0.3, mats.parkSportsFence, -fhw, 0.22 + fenceH / 2, 0, false);
    this.addBox(ctx, courtsGroup, 0.06, fenceH, courtD + 0.3, mats.parkSportsFence, fhw, 0.22 + fenceH / 2, 0, false);
    this.addBox(ctx, courtsGroup, courtW + 0.2, fenceH, 0.06, mats.parkSportsFence, 0, 0.22 + fenceH / 2, -0.1, false);

    for (let fx = -fhw; fx <= fhw + 0.05; fx += fhw / 2) {
      this.addCylinder(ctx, courtsGroup, 0.06, 0.06, fenceH + 0.15, mats.parkTealSteel, fx, 0.22 + fenceH / 2, -fhd, 6, false);
      this.addCylinder(ctx, courtsGroup, 0.06, 0.06, fenceH + 0.15, mats.parkTealSteel, fx, 0.22 + fenceH / 2, fhd, 6, false);
    }
    for (let fz = -fhd; fz <= fhd + 0.05; fz += 3.8) {
      this.addCylinder(ctx, courtsGroup, 0.06, 0.06, fenceH + 0.15, mats.parkTealSteel, -fhw, 0.22 + fenceH / 2, fz, 6, false);
      this.addCylinder(ctx, courtsGroup, 0.06, 0.06, fenceH + 0.15, mats.parkTealSteel, fhw, 0.22 + fenceH / 2, fz, 6, false);
    }
    for (const [cx, cz] of [[-fhw, -fhd], [fhw, -fhd], [-fhw, fhd], [fhw, fhd]]) {
      this.addCylinder(ctx, courtsGroup, 0.085, 0.11, 6.8, mats.parkTealSteel, cx, 3.62, cz, 8);
      this.addBox(ctx, courtsGroup, 0.52, 0.2, 0.26, mats.lampEmissive, cx, 6.95, cz, false);
    }
    this.addBox(ctx, courtsGroup, courtW + 0.4, 0.1, 0.1, mats.parkTealSteel, 0, 0.22 + fenceH, -fhd, false);
    this.addBox(ctx, courtsGroup, courtW + 0.4, 0.1, 0.1, mats.parkTealSteel, 0, 0.22 + fenceH, fhd, false);
    this.addBox(ctx, courtsGroup, 0.1, 0.1, courtD + 0.4, mats.parkTealSteel, -fhw, 0.22 + fenceH, 0, false);
    this.addBox(ctx, courtsGroup, 0.1, 0.1, courtD + 0.4, mats.parkTealSteel, fhw, 0.22 + fenceH, 0, false);

    // Outdoor fitness / calisthenics pad
    this.addBox(ctx, courtsGroup, courtW + 0.4, 0.07, 6.2, mats.parkTurquoiseTrack, 0, 0.22, -fhd - 3.3, false);
    for (const fx of [-4.2, -1.0, 2.2, 5.0]) {
      this.addCylinder(ctx, courtsGroup, 0.06, 0.06, 2.1, mats.barrierRed, fx, 1.25, -fhd - 3.3, 8, false);
      this.addBox(ctx, courtsGroup, 1.1, 0.08, 0.08, mats.darkSteel, fx + 0.5, 2.25, -fhd - 3.3, false);
      this.addCylinder(ctx, courtsGroup, 0.06, 0.06, 2.1, mats.barrierRed, fx + 1.0, 1.25, -fhd - 3.3, 8, false);
    }

    group.add(courtsGroup);

    // 5. Precast Concrete DEWA Park Substation (PK 5364, IMG_155706 & IMG_155709) + 33 St jersey barriers
    const pk5364 = new THREE.Group();
    pk5364.name = 'ParkDewaSubstation_PK5364';
    pk5364.position.set(-22.2, 0.16, -26.8);
    pk5364.rotation.y = -0.26;
    // Plinth, recessed precast concrete body, corner pilasters & overhanging roof slab
    this.addBox(ctx, pk5364, 5.9, 0.24, 4.7, mats.alNoorSlateBand, 0, 0.12, 0);
    this.addBox(ctx, pk5364, 5.4, 3.05, 4.2, mats.compoundWallConcrete, 0, 1.72, 0);
    for (const px of [-2.55, -0.85, 0.85, 2.55]) {
      this.addBox(ctx, pk5364, 0.34, 3.05, 4.34, mats.damasIvoryStucco, px, 1.72, 0, false);
    }
    this.addBox(ctx, pk5364, 5.85, 0.28, 4.65, mats.damasIvoryStucco, 0, 3.36, 0);
    this.addBox(ctx, pk5364, 5.3, 0.1, 4.1, mats.rooftopConcrete, 0, 3.52, 0, false);
    // Twin raised precast concrete transformer roof hatches (visible from balcony in IMG_155706 & IMG_155709)
    for (const hx of [-1.35, 1.35]) {
      this.addBox(ctx, pk5364, 1.85, 0.26, 2.6, mats.compoundWallConcrete, hx, 3.66, 0, false);
      this.addBox(ctx, pk5364, 1.98, 0.08, 2.74, mats.damasIvoryStucco, hx, 3.82, 0, false);
    }
    for (const lx of [-1.65, 0, 1.65]) {
      this.addBox(ctx, pk5364, 1.18, 1.72, 0.14, mats.louverDoor, lx, 1.42, 2.12, false);
      this.addBox(ctx, pk5364, 1.18, 1.72, 0.14, mats.louverDoor, lx, 1.42, -2.12, false);
    }
    group.add(pk5364);

    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const bx = -25.2 - t * 6.8;
      const bz = -34.0 + t * 62.0;
      const b = ctx.furniture.createJerseyBarrier(i % 2 === 0);
      b.position.set(bx, 0.14, bz);
      b.rotation.y = 0.11;
      group.add(b);
    }

    // 6. Slender staked saplings, mature Date Palms & modern park path lights
    const stakedSaplingSpecs: [number, number, number][] = [
      [-1.0, -26.5, 4.4],
      [-5.6, -24.0, 4.1],
      [2.6, -24.2, 3.9],
      [11.6, -21.8, 4.0],
      [-14.8, -26.8, 3.8],
      [-19.5, -18.0, 4.0],
      [-20.8, -4.0, 4.2],
      [-21.5, 10.5, 3.9],
      [-19.2, 23.5, 4.1],
      [-8.5, 26.2, 4.0],
      [3.5, 26.0, 3.9],
      [22.0, -18.5, 3.8],
      [-15.5, 2.8, 3.7],
      [1.8, 1.5, 3.8],
    ];
    stakedSaplingSpecs.forEach(([tx, tz, sh], idx) => {
      const sapling = this.buildStakedSapling(ctx, sh);
      sapling.position.set(tx, 0.2, tz);
      sapling.rotation.y = idx * 1.1;
      group.add(sapling);
    });

    // Mature Date Palms (hero tall palm right beside the Dubai Public Parks monolith + companion palm)
    for (const [px, pz, ph] of [
      [8.9, -21.5, 7.8],
      [-12.2, -28.6, 6.4],
    ] as [number, number, number][]) {
      const palm = this.buildParkPalm(ctx, ph);
      palm.position.set(px, 0.2, pz);
      group.add(palm);
    }

    for (const [lx, lz, rot] of [
      [-19.0, -12.0, 0],
      [-20.5, 14.0, 0],
      [-4.0, 26.8, -Math.PI / 2],
      [15.0, -21.0, Math.PI / 2],
    ] as [number, number, number][]) {
      const l = this.buildParkPathLight(ctx);
      l.position.set(lx, 0.2, lz);
      l.rotation.y = rot;
      group.add(l);
    }
  }
}
