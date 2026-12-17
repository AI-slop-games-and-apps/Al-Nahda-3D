import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Exact verified 1:1 OpenStreetMap 8-point stepped ground podium polygon of
 * The Trio 2 ("ذا تريو ٢"), Al Nahda 2, Dubai (way 1116733739).
 * Local XZ meters (CCW), featuring the NW recessed covered parking yard bay.
 */
const TRIO2_OSM_PODIUM: ReadonlyArray<readonly [number, number]> = [
  [-19.98, 14.25],
  [-19.99, -0.54],
  [-10.83, -0.53],
  [-10.86, -3.87],
  [3.99, -3.75],
  [4.09, -14.12],
  [19.9, -14.24],
  [20.05, 14.25],
];

/**
 * The Trio 2 ("ذا تريو ٢") — Street 33 / Street 26 North-West Corner.
 *
 * Built natively at 1:1 true real-world meters on its exact 8-point 40.1m × 28.5m OSM podium:
 * - Speckled dark black-granite 8-point podium with DEWA SS 18433 louvered doors,
 *   white double utility doors, sliding security-room window, recessed entrance lobby steps,
 *   green EXIT signage, and horizontal soffit drain pipe
 * - NW stepped undercroft covered parking court with structural granite piers, orange boom
 *   barriers, red/white striped barrier arms, circular ENTRY/NO ENTRY signs, CCTV mast,
 *   interior parked white SUV, and beige West ramp portal ("Max. Height Limit 2.2m")
 * - G + 14 upper stories (49.8m tall) overhanging +1.05m over the Street 33 sidewalk and
 *   spanning seamlessly across the NW covered driveway
 * - Two-tone grid-jointed ACP cladding: cool metallic charcoal-grey on lower 4 stories
 *   transitioning to crisp pearl off-white on upper 10 stories
 * - 3 vertical blue-glass curtain bays alternating with 3 cantilevered balcony stacks
 *   (teal-blue glass balustrades + silver top rails), plus NE corner "ذا تريو ٢" + orange tiger sign.
 */
export class Trio2TowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'trio_2_tower',
    name: 'Trio 2 Tower',
    godotSlug: 'trio_2_tower',
    street: 'street1',
    category: 'building',
    summary:
      'True 1:1 G+14 two-tone ACP-clad tower ("ذا تريو ٢") on its exact 8-point 40.1m × 28.5m OSM dark black-granite podium with NW covered driveway, cantilevered balconies, and orange tiger mascot signage.',
    position: { x: -37.13, y: 0, z: 95.77 },
    rotationY: -6.2551,
    bounds: { x: 40.1, y: 49.8, z: 28.5 },
    focusCamera: { x: 10, y: 18, z: 120 },
    focusTarget: { x: -32, y: 20, z: 95 },
  };

  /** Builds a cantilevered ACP balcony spandrel tray with teal glass rail & soffit light projecting along +Z. */
  private addTrioBalcony(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    w: number,
    proj: number,
    yFloor: number,
    acpMat: THREE.Material,
    glassMat: THREE.Material,
    balustradeGlassMat: THREE.Material,
    railMat: THREE.Material,
    bevelNE = false,
  ): void {
    const hw = w * 0.5;
    if (bevelNE) {
      // Slightly chamfered corner apron as seen at the NE sign corner (photo 21-46-44)
      const cut = 0.65;
      const shape = new THREE.Shape();
      shape.moveTo(-hw, 0);
      shape.lineTo(-hw, -(proj - cut));
      shape.lineTo(-(hw - cut), -proj);
      shape.lineTo(hw, -proj);
      shape.lineTo(hw, 0);
      shape.closePath();
      const geo = ctx.geometries.trackUnique(
        new THREE.ExtrudeGeometry(shape, { depth: 0.96, bevelEnabled: false }),
      );
      geo.rotateX(-Math.PI / 2);
      const apron = new THREE.Mesh(geo, acpMat);
      apron.position.y = yFloor;
      apron.castShadow = true;
      apron.receiveShadow = true;
      parent.add(apron);
    } else {
      this.addBox(ctx, parent, w, 0.96, proj, acpMat, 0, yFloor + 0.48, proj * 0.5);
    }

    // Recessed warm off-white soffit underside + circular downlight
    this.addCylinder(ctx, parent, 0.14, 0.14, 0.06, ctx.materials.alNoorWhiteCladding, 0, yFloor - 0.02, proj * 0.55, 10, false);

    // Teal-blue reflective glass balustrade + sleek silver top rail
    const frontW = bevelNE ? w - 0.65 : w;
    const frontX = bevelNE ? 0.325 : 0;
    this.addBox(ctx, parent, frontW, 0.64, 0.07, balustradeGlassMat, frontX, yFloor + 1.28, proj - 0.05, false);
    this.addBox(ctx, parent, frontW + 0.04, 0.06, 0.1, railMat, frontX, yFloor + 1.62, proj - 0.05, false);

    // Side return glass balustrades
    const sideLen = proj - (bevelNE ? 0.65 : 0.06);
    this.addBox(ctx, parent, 0.07, 0.64, sideLen, balustradeGlassMat, -hw + 0.05, yFloor + 1.28, sideLen * 0.5, false);
    this.addBox(ctx, parent, 0.07, 0.64, proj - 0.06, balustradeGlassMat, hw - 0.05, yFloor + 1.28, (proj - 0.06) * 0.5, false);
    this.addBox(ctx, parent, 0.1, 0.06, sideLen + 0.04, railMat, -hw + 0.05, yFloor + 1.62, sideLen * 0.5, false);
    this.addBox(ctx, parent, 0.1, 0.06, proj, railMat, hw - 0.05, yFloor + 1.62, proj * 0.5, false);

    // Recessed wide sliding balcony window inside alcove
    this.addBox(ctx, parent, w - 0.7, 2.05, 0.14, glassMat, 0, yFloor + 1.92, 0.04, false);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned dark speckled black granite cladding for 8-point OSM podium
    const blackGraniteMat = ctx.signage.getOrCreate('trio2_speckled_granite', {
      width: 256,
      height: 256,
      roughness: 0.28,
      metalness: 0.18,
      repeatX: 6,
      repeatY: 2,
      draw: (c, w, h) => {
        c.fillStyle = '#24282e';
        c.fillRect(0, 0, w, h);
        let seed = 733;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        for (let i = 0; i < 4200; i++) {
          const x = rand() * w;
          const y = rand() * h;
          const sz = 1 + rand() * 2.1;
          c.fillStyle = rand() < 0.4 ? '#4d535c' : rand() < 0.8 ? '#7a808a' : '#b2b8c0';
          c.fillRect(x, y, sz, sz);
        }
        c.strokeStyle = 'rgba(10, 12, 16, 0.45)';
        c.lineWidth = 2;
        for (let gx = 64; gx < w; gx += 64) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, h);
          c.stroke();
        }
      },
    });

    // Lower 4 stories: cool medium-dark metallic grey grid-jointed ACP panels
    const greyAcpMat = ctx.signage.getOrCreate('trio2_grey_acp', {
      width: 256,
      height: 256,
      roughness: 0.34,
      metalness: 0.46,
      repeatX: 5,
      repeatY: 4,
      draw: (c, w, h) => {
        c.fillStyle = '#7e8690';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,255,255,0.06)';
        c.fillRect(0, 0, w / 2, h / 2);
        c.fillRect(w / 2, h / 2, w / 2, h / 2);
        c.strokeStyle = '#3f454d';
        c.lineWidth = 4;
        for (let x = 0; x <= w; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, h);
          c.stroke();
        }
        for (let y = 0; y <= h; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(w, y);
          c.stroke();
        }
      },
    });

    // Upper 10 stories: crisp pearl silver-white grid-jointed ACP panels
    const whiteAcpMat = ctx.signage.getOrCreate('trio2_white_acp', {
      width: 256,
      height: 256,
      roughness: 0.34,
      metalness: 0.32,
      repeatX: 5,
      repeatY: 10,
      draw: (c, w, h) => {
        c.fillStyle = '#e4e7eb';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(210,216,224,0.18)';
        c.fillRect(0, 0, w / 2, h / 2);
        c.fillRect(w / 2, h / 2, w / 2, h / 2);
        c.strokeStyle = '#9aa2ac';
        c.lineWidth = 4;
        for (let x = 0; x <= w; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, h);
          c.stroke();
        }
        for (let y = 0; y <= h; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(w, y);
          c.stroke();
        }
      },
    });

    // Teal-blue tempered balcony balustrade glass
    const balustradeGlassMat = ctx.signage.getOrCreate('trio2_balustrade_glass', {
      width: 128,
      height: 64,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.78,
      draw: (c, w, h) => {
        const g = c.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#5a99b8');
        g.addColorStop(0.5, '#86bdd8');
        g.addColorStop(1, '#3e738f');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#d8e3ec';
        c.lineWidth = 3;
        c.strokeRect(2, 2, w - 4, h - 4);
      },
    });

    // Building-owned Trio 2 Arabic + Orange Tiger Mascot Logo ("ذا تريو ٢")
    const trioTigerSignMat = ctx.signage.getOrCreate('trio_2_tiger_sign', {
      width: 1024,
      height: 192,
      roughness: 0.36,
      metalness: 0.42,
      emissiveColor: 0xffead6,
      nightEmissiveIntensity: 0.72,
      draw: (c, w, h) => {
        c.fillStyle = '#7e8690';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#434a52';
        c.lineWidth = 4;
        for (let x = 0; x <= w; x += 128) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, h);
          c.stroke();
        }
        // Vibrant orange roaring tiger/panther mascot silhouette on left
        c.save();
        c.translate(150, 96);
        c.fillStyle = '#eb6728';
        c.strokeStyle = '#f3f5f8';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(-48, -32);
        c.lineTo(18, -36);
        c.lineTo(54, -14);
        c.lineTo(28, 2);
        c.lineTo(52, 24);
        c.lineTo(10, 38);
        c.lineTo(-42, 32);
        c.lineTo(-22, 6);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();

        // Bold Arabic "ذا تريو ٢" + "2" in brushed silver relief
        c.fillStyle = '#e7ecf2';
        c.font = '800 84px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ذا تريو ٢', 600, 98);
        c.font = '800 72px sans-serif';
        c.fillText('2', 265, 98);
      },
    });

    const ss18433Mat = ctx.signage.getOrCreate('trio2_ss18433', {
      width: 256,
      height: 64,
      roughness: 0.5,
      draw: (c, w, h) => {
        c.fillStyle = '#eef0f2';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#333';
        c.lineWidth = 3;
        c.strokeRect(2, 2, w - 4, h - 4);
        c.fillStyle = '#1b1e22';
        c.font = '800 32px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 18433', w / 2, h / 2);
      },
    });

    const maxHeightMat = ctx.signage.getOrCreate('trio2_max_height_22m', {
      width: 384,
      height: 128,
      roughness: 0.45,
      draw: (c, w, h) => {
        c.fillStyle = '#ece6da';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#444';
        c.lineWidth = 4;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.strokeStyle = '#b91c1c';
        c.lineWidth = 7;
        c.beginPath();
        c.arc(w - 64, h / 2, 42, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#1d2228';
        c.font = '800 30px sans-serif';
        c.textAlign = 'center';
        c.fillText('2.2m', w - 64, h / 2 + 10);
        c.fillText('Max. Height Limit', w * 0.36, h / 2 + 10);
      },
    });

    const W = 40.1;
    const D = 28.5;
    const hw = W * 0.5; // 20.05
    const hd = D * 0.5; // 14.25
    const podiumH = 4.6;

    // ==================== 1. EXACT 8-POINT OSM DARK GRANITE PODIUM ====================
    const podShape = new THREE.Shape();
    podShape.moveTo(TRIO2_OSM_PODIUM[0][0], -TRIO2_OSM_PODIUM[0][1]);
    for (let i = 1; i < TRIO2_OSM_PODIUM.length; i++) {
      podShape.lineTo(TRIO2_OSM_PODIUM[i][0], -TRIO2_OSM_PODIUM[i][1]);
    }
    podShape.closePath();

    const podGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(podShape, { depth: podiumH, bevelEnabled: false }),
    );
    podGeo.rotateX(-Math.PI / 2);
    const podMesh = new THREE.Mesh(podGeo, blackGraniteMat);
    podMesh.castShadow = true;
    podMesh.receiveShadow = true;
    group.add(podMesh);

    // NW Covered Undercroft Parking Court & Driveway (x: -19.99 .. +4.09, z: -14.24 .. -0.53)
    this.addBox(ctx, group, 24.0, 0.1, 13.6, mats.asphalt, -7.95, 0.05, -7.4);
    // Corner support piers holding up upper tower slab over NW driveway
    this.addBox(ctx, group, 1.35, podiumH, 1.35, blackGraniteMat, -19.2, podiumH * 0.5, -13.5);
    this.addBox(ctx, group, 1.15, podiumH, 1.15, blackGraniteMat, -5.8, podiumH * 0.5, -13.5);
    // Orange boom barrier posts & striped arms + parked white crossover SUV inside covered court (21-47-24)
    for (const bx of [-1.2, 3.6]) {
      this.addBox(ctx, group, 0.34, 1.12, 0.34, mats.coneOrange, bx, 0.56, -12.6, false);
    }
    this.addBox(ctx, group, 4.4, 0.1, 0.1, mats.barrierWhite, 1.2, 0.96, -12.6, false);
    this.addBox(ctx, group, 0.55, 0.55, 0.05, mats.charityBinBlue, 0.4, 0.96, -12.54, false);
    const suv = ctx.vehicles.createVehicle('suv_white');
    suv.position.set(-4.2, 0.1, -6.2);
    suv.rotation.y = Math.PI * 0.5;
    group.add(suv);

    // West Concrete Ramp Portal ("Max. Height Limit 2.2m") (21-49-10)
    this.addBox(ctx, group, 9.2, 3.85, 1.1, mats.damasIvoryStucco, -14.5, 1.92, -13.5);
    this.addPlane(ctx, group, 2.2, 0.72, maxHeightMat, -14.5, 3.15, -14.08, Math.PI);

    // Street 33 (+X) & NE (-Z) Podium Doors, Sliding Window, Fire Box, Pipe, Lobby & Green EXIT Sign
    // DEWA SS 18433 white 4-leaf louvered doors near NE corner (21-46-44)
    this.addBox(ctx, group, 0.16, 2.75, 4.2, mats.louverDoor, hw - 0.02, 1.48, -10.8, false);
    this.addPlane(ctx, group, 1.1, 0.28, ss18433Mat, hw + 0.08, 2.98, -10.8, Math.PI / 2);

    // White double service door + red fire alarm box + horizontal drain pipe under 1st floor overhang (21-46-41)
    this.addBox(ctx, group, 0.16, 2.6, 2.2, mats.alNoorWhiteCladding, hw - 0.02, 1.38, -5.6, false);
    this.addBox(ctx, group, 0.18, 0.65, 0.65, mats.barrierRed, hw + 0.02, 1.65, -3.6, false);
    this.addCylinder(ctx, group, 0.08, 0.08, 1.35, mats.alNoorWhiteCladding, hw + 0.45, 4.25, -4.6, 8, false).rotation.z = Math.PI / 2;

    // Recessed Lobby Opening (z = -1.2 .. +3.8) + steps + glass doors
    this.addBox(ctx, group, 2.2, 3.6, 4.6, mats.trioDarkGranite, hw - 0.9, 1.8, 1.3, false);
    this.addBox(ctx, group, 0.12, 2.85, 3.8, mats.trioBlueGlass, hw - 1.8, 1.55, 1.3, false);

    // South-East (+X) white double door + sliding white guard-room window + green EXIT plaque (21-46-38, 21-48-10)
    this.addBox(ctx, group, 0.16, 2.55, 2.2, mats.alNoorWhiteCladding, hw - 0.02, 1.35, 6.2, false);
    this.addBox(ctx, group, 0.18, 1.35, 2.2, mats.alNoorWhiteCladding, hw - 0.02, 1.95, 9.8, false);
    this.addBox(ctx, group, 0.1, 1.15, 1.9, mats.trioBlueGlass, hw + 0.04, 1.95, 9.8, false);
    this.addBox(ctx, group, 0.14, 0.52, 0.52, mats.rtaMeterGreen, hw + 0.04, 2.55, 4.4, false);

    // NE Wing (-Z) podium doors & guard window (21-46-44, 21-47-24)
    this.addBox(ctx, group, 2.8, 2.6, 0.16, mats.louverDoor, 16.4, 1.4, -hd + 0.02, false);
    this.addBox(ctx, group, 2.2, 2.55, 0.16, mats.alNoorWhiteCladding, 11.4, 1.35, -hd + 0.02, false);
    this.addBox(ctx, group, 2.1, 1.25, 0.16, mats.alNoorWhiteCladding, 7.6, 1.9, -hd + 0.02, false);
    this.addBox(ctx, group, 1.85, 1.05, 0.1, mats.trioBlueGlass, 7.6, 1.9, -hd - 0.04, false);

    // ==================== 2. UPPER 14-STORY TWO-TONE ACP TOWER WITH OVERHANGS ====================
    const stories = 14;
    const floorH = 3.14;
    const bodyStartY = podiumH; // 4.60
    const bodyH = stories * floorH; // 43.96 (top = 48.56m)
    const lowerStories = 4;
    const lowerH = lowerStories * floorH; // 12.56 (y: 4.60 .. 17.16)
    const upperH = bodyH - lowerH; // 31.40 (y: 17.16 .. 48.56)

    // Upper floorplate spans full NW-SE footprint AND cantilevers +1.05m outward over Street 33 (+X)!
    const coreMinX = -hw + 0.4; // -19.65
    const coreMaxX = hw + 1.05; // +21.10 (cantilevers +1.05m forward past dark granite podium!)
    const coreW = coreMaxX - coreMinX; // 40.75
    const coreCenterX = (coreMinX + coreMaxX) * 0.5; // +0.725
    const coreMinZ = -hd - 0.45; // -14.70 (cantilevers slightly past NE podium & bridges cleanly over NW yard!)
    const coreMaxZ = hd + 0.35; // +14.60
    const coreD = coreMaxZ - coreMinZ; // 29.30
    const coreCenterZ = (coreMinZ + coreMaxZ) * 0.5; // -0.05

    // Lower 4 stories: cool metallic charcoal-grey ACP shell
    this.addBox(ctx, group, coreW, lowerH, coreD, greyAcpMat, coreCenterX, bodyStartY + lowerH * 0.5, coreCenterZ);
    // Upper 10 stories: crisp pearl-white ACP shell
    this.addBox(ctx, group, coreW, upperH, coreD, whiteAcpMat, coreCenterX, bodyStartY + lowerH + upperH * 0.5, coreCenterZ);

    // NE Corner Signage ("ذا تريو ٢" + Orange Tiger Mascot) at 1st-floor overhang fascia (y = 4.65 .. 6.05)
    this.addPlane(
      ctx,
      group,
      7.4,
      1.35,
      trioTigerSignMat,
      coreMaxX + 0.05,
      bodyStartY + 0.72,
      -9.6,
      Math.PI / 2,
    );
    this.addPlane(
      ctx,
      group,
      7.4,
      1.35,
      trioTigerSignMat,
      14.8,
      bodyStartY + 0.72,
      coreMinZ - 0.05,
      Math.PI,
    );

    // Street 33 (+X) Facade: 3 Continuous Vertical Blue-Glass Curtain Piers (2x2 window panels)
    const curtainZs = [-10.4, -0.4, 9.6];
    for (const cz of curtainZs) {
      this.addBox(
        ctx,
        group,
        0.26,
        bodyH - 1.8,
        4.1,
        mats.trioBlueGlass,
        coreMaxX + 0.05,
        bodyStartY + 1.4 + (bodyH - 1.8) * 0.5,
        cz,
        false,
      );
    }

    // Street 33 (+X) & South (+Z) & North (-Z) Cantilevered Open Balconies + Windows across all 14 floors
    for (let f = 0; f < stories; f++) {
      const y = bodyStartY + f * floorH;
      const acpMat = f < lowerStories ? greyAcpMat : whiteAcpMat;

      // 3 Street 33 (+X) cantilevered open balcony stacks alternating with the 3 curtain piers!
      const eastBalconyConfigs: readonly [number, number, boolean][] = [
        [-5.4, 4.4, false],
        [4.6, 4.4, false],
        [12.8, 3.2, false],
      ];
      for (const [bz, bw, bevel] of eastBalconyConfigs) {
        const holder = new THREE.Group();
        holder.position.set(coreMaxX, 0, bz);
        holder.rotation.y = Math.PI / 2;
        this.addTrioBalcony(ctx, holder, bw, 1.05, y, acpMat, mats.trioBlueGlass, balustradeGlassMat, mats.chromeTrim, bevel);
        group.add(holder);
      }

      // NE Corner overhanging balcony (starts at floor 1 just above the "ذا تريو ٢" fascia sign!)
      if (f >= 1) {
        const neHolder = new THREE.Group();
        neHolder.position.set(coreMaxX, 0, -13.0);
        neHolder.rotation.y = Math.PI / 2;
        this.addTrioBalcony(ctx, neHolder, 3.2, 1.05, y, acpMat, mats.trioBlueGlass, balustradeGlassMat, mats.chromeTrim, true);
        group.add(neHolder);
      }

      // North (-Z) Facade (facing Jawaher & alley): Balcony stack + wide curtain on East half, punched windows on West half (21-47-24)
      const northBalc = new THREE.Group();
      northBalc.position.set(13.2, 0, coreMinZ);
      northBalc.rotation.y = Math.PI;
      this.addTrioBalcony(ctx, northBalc, 4.6, 1.0, y, acpMat, mats.trioBlueGlass, balustradeGlassMat, mats.chromeTrim, false);
      group.add(northBalc);
      for (const wx of [-14.0, -7.2, 6.2]) {
        this.addBox(ctx, group, 2.8, 1.55, 0.2, mats.trioBlueGlass, wx, y + 1.65, coreMinZ - 0.05, false);
      }

      // South (+Z) Street 26 Facade: 2 vertical curtain strips + 2 cantilevered balcony bays + punched windows
      for (const sx of [-11.5, 11.5]) {
        this.addBox(ctx, group, 3.8, 2.1, 0.22, mats.trioBlueGlass, sx, y + 1.8, coreMaxZ + 0.05, false);
      }
      for (const bx of [-4.2, 4.2]) {
        const southBalc = new THREE.Group();
        southBalc.position.set(bx, 0, coreMaxZ);
        this.addTrioBalcony(ctx, southBalc, 4.4, 1.05, y, acpMat, mats.trioBlueGlass, balustradeGlassMat, mats.chromeTrim, false);
        group.add(southBalc);
      }

      // West (-X) Rear Elevation: 2 slim columns of compact square dark-glass windows (21-49-10)
      for (const wz of [-4.4, 4.4]) {
        this.addBox(ctx, group, 0.2, 1.25, 1.45, mats.trioBlueGlass, coreMinX - 0.05, y + 1.65, wz, false);
      }
    }

    // ==================== 3. ROOFTOP PARAPET & PENTHOUSE ====================
    const roofY = bodyStartY + bodyH; // 48.56
    this.addBox(ctx, group, coreW + 0.35, 1.15, coreD + 0.35, whiteAcpMat, coreCenterX, roofY + 0.58, coreCenterZ);
    this.addBox(ctx, group, 14.0, 1.2, 11.5, blackGraniteMat, -2.0, roofY + 0.6, 0);
  }
}
