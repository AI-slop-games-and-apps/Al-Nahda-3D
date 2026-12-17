import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Hilly Tower ("Hassani 14") — Street 33 West Side (North of the sandy lot).
 *
 * Built natively at 1:1 true real-world meters on its verified 35.54m × 25.18m OSM footprint:
 * - Speckled grey-granite ground podium with horizontal maroon-burgundy reveal bands,
 *   DEWA white louvered SS 8522 doors, recessed stepped main lobby with plaque "4",
 *   "TO LET 050 860 1373" board, and open SE ground-floor drive-through parking deck
 *   with red fire-hose box, boom gate, AC condensers, bicycles, and parked cars
 * - G + 13 stories (46.8m tall) in grid-jointed cool silver-grey ACP panels and cream bays
 * - Full-width 1st-floor overhang projecting +1.25m over the Street 33 sidewalk with
 *   "HASSANI 14 / 054 4583385" banner & dusty-salmon-terracotta ACP cladding
 * - Continuous vertical brushed-silver central exhaust flue pipe with floor collars
 * - Stacked polygonal chamfered wrap-around corner balconies and stepped front/side
 *   cantilevered salmon-terracotta balconies with bronze glass balustrades.
 */
export class AlGurgPinkTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'al_gurg_pink_tower',
    name: 'Hilly Tower (Hassani 14)',
    godotSlug: 'al_gurg_pink_tower',
    street: 'street1',
    category: 'building',
    summary:
      'True 1:1 G+13 silver-ACP residential tower (Hassani 14) on its 35.54m × 25.18m OSM striped grey-granite podium with open covered parking, central vertical steel flue, and cantilevered salmon-terracotta chamfered balconies overhanging Street 33.',
    position: { x: -17.99, y: 0, z: -5.63 },
    rotationY: -0.3014,
    bounds: { x: 35.54, y: 46.8, z: 25.18 },
    focusCamera: { x: 18, y: 15, z: 6 },
    focusTarget: { x: -14, y: 19, z: -5 },
  };

  /**
   * Builds a polygonal chamfered wrap-around corner balcony tray (`Shape` extruded vertically)
   * projecting symmetrically past `(cornerX, cornerZ)` with sign `(sx, sz)` ∈ {±1}².
   */
  private createCornerBalconyGeo(
    ctx: SceneBuildContext,
    reachAlongEdge: number,
    projection: number,
    chamferCut: number,
    height: number,
    sx: 1 | -1,
    sz: 1 | -1,
  ): THREE.BufferGeometry {
    // Define polygon in +X / +Z quadrant then mirror/orient for (sx, sz)
    const innerX = -reachAlongEdge;
    const innerZ = -reachAlongEdge;
    const outerX = projection;
    const outerZ = projection;

    const pts: [number, number][] = [
      [innerX, 0],
      [innerX, outerZ],
      [outerX - chamferCut, outerZ],
      [outerX, outerZ - chamferCut],
      [outerX, innerZ],
      [0, innerZ],
      [0, 0],
    ].map(([px, pz]) => [px * sx, pz * sz] as [number, number]);

    // Ensure CCW winding in 2D shape coordinates (x, -z)
    const shapePts = pts.map(([px, pz]) => [px, -pz] as const);
    let area = 0;
    for (let i = 0; i < shapePts.length; i++) {
      const [ax, ay] = shapePts[i];
      const [bx, by] = shapePts[(i + 1) % shapePts.length];
      area += ax * by - bx * ay;
    }
    const ordered = area >= 0 ? shapePts : [...shapePts].reverse();

    const shape = new THREE.Shape();
    shape.moveTo(ordered[0][0], ordered[0][1]);
    for (let i = 1; i < ordered.length; i++) {
      shape.lineTo(ordered[i][0], ordered[i][1]);
    }
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    return geo;
  }

  /**
   * Builds a 45°-chamfered projecting side balcony spandrel box projecting outward along +Z
   * (or rotated for other facades).
   */
  private addChamferedFrontBalcony(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    w: number,
    proj: number,
    cut: number,
    yFloor: number,
    salmonMat: THREE.Material,
    glassMat: THREE.Material,
    soffitMat: THREE.Material,
    railMat: THREE.Material,
  ): void {
    const hw = w * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(-hw, -(proj - cut));
    shape.lineTo(-(hw - cut), -proj);
    shape.lineTo(hw - cut, -proj);
    shape.lineTo(hw, -(proj - cut));
    shape.lineTo(hw, 0);
    shape.closePath();

    // Main salmon-terracotta spandrel apron (0.94m tall)
    const trayGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: 0.94, bevelEnabled: false }),
    );
    trayGeo.rotateX(-Math.PI / 2);
    const tray = new THREE.Mesh(trayGeo, salmonMat);
    tray.position.y = yFloor;
    tray.castShadow = true;
    tray.receiveShadow = true;
    parent.add(tray);

    // Cream concrete soffit slab underside (0.14m thick) + recessed puck downlight
    const soffitGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false }),
    );
    soffitGeo.rotateX(-Math.PI / 2);
    const soffit = new THREE.Mesh(soffitGeo, soffitMat);
    soffit.position.y = yFloor - 0.02;
    soffit.receiveShadow = true;
    parent.add(soffit);
    this.addCylinder(ctx, parent, 0.13, 0.13, 0.06, ctx.materials.alNoorWhiteCladding, 0, yFloor - 0.04, proj * 0.52, 10, false);

    // Bronze tinted glass balustrade + thin top rail along the outer perimeter
    const glassThick = 0.08;
    this.addBox(ctx, parent, w - cut * 2 + 0.08, 0.62, glassThick, glassMat, 0, yFloor + 1.24, proj - 0.06, false);
    this.addBox(ctx, parent, w - cut * 2 + 0.12, 0.07, 0.11, railMat, 0, yFloor + 1.57, proj - 0.06, false);

    for (const side of [-1, 1] as const) {
      if (proj - cut > 0.15) {
        const sideLen = proj - cut;
        this.addBox(
          ctx,
          parent,
          glassThick,
          0.62,
          sideLen,
          glassMat,
          side * (hw - 0.05),
          yFloor + 1.24,
          sideLen * 0.5,
          false,
        );
        this.addBox(
          ctx,
          parent,
          0.11,
          0.07,
          sideLen + 0.04,
          railMat,
          side * (hw - 0.05),
          yFloor + 1.57,
          sideLen * 0.5,
          false,
        );
      }
      if (cut > 0.1) {
        const diagLen = Math.hypot(cut, cut);
        const cx = side * (hw - cut * 0.5);
        const cz = proj - cut * 0.5;
        const rot = side * (-Math.PI / 4);
        this.addBox(ctx, parent, diagLen, 0.62, glassThick, glassMat, cx, yFloor + 1.24, cz, false, rot);
        this.addBox(ctx, parent, diagLen + 0.06, 0.07, 0.11, railMat, cx, yFloor + 1.57, cz, false, rot);
      }
    }
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned speckled grey-granite stone texture (horizontal maroon reveal strips added cleanly in 3D)
    const graniteMat = ctx.signage.getOrCreate('hassani14_grey_granite', {
      width: 256,
      height: 256,
      roughness: 0.42,
      metalness: 0.12,
      repeatX: 3,
      repeatY: 2,
      draw: (c, w, h) => {
        c.fillStyle = '#8e9296';
        c.fillRect(0, 0, w, h);
        let seed = 419;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        for (let i = 0; i < 3600; i++) {
          const x = rand() * w;
          const y = rand() * h;
          const sz = 1 + rand() * 2.4;
          const t = rand();
          c.fillStyle = t < 0.35 ? '#4c5056' : t < 0.72 ? '#a9aeb3' : '#c8ccd0';
          c.fillRect(x, y, sz, sz);
        }
        // Subtle vertical stone panel joints
        c.strokeStyle = 'rgba(48, 50, 54, 0.32)';
        c.lineWidth = 2;
        for (let gx = 64; gx < w; gx += 64) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, h);
          c.stroke();
        }
      },
    });

    // Maroon-burgundy horizontal stone reveal band material
    const maroonBandMat = ctx.signage.getOrCreate('hassani14_maroon_reveal', {
      width: 64,
      height: 64,
      roughness: 0.48,
      metalness: 0.08,
      draw: (c, w, h) => {
        c.fillStyle = '#6c3a37';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#572d2b';
        c.fillRect(0, 0, w, 10);
      },
    });

    // Cool silver-grey square grid ACP cladding texture
    const silverAcpMat = ctx.signage.getOrCreate('hassani14_silver_acp', {
      width: 256,
      height: 256,
      roughness: 0.36,
      metalness: 0.48,
      repeatX: 4,
      repeatY: 12,
      draw: (c, w, h) => {
        c.fillStyle = '#b9bfc4';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,255,255,0.08)';
        c.fillRect(0, 0, w / 2, h / 2);
        c.fillRect(w / 2, h / 2, w / 2, h / 2);
        c.strokeStyle = '#555c63';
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

    // Dusty salmon-terracotta ACP balcony panel texture with subtle vertical cladding joints
    const salmonAcpMat = ctx.signage.getOrCreate('hassani14_salmon_acp', {
      width: 256,
      height: 128,
      roughness: 0.44,
      metalness: 0.24,
      repeatX: 3,
      repeatY: 1,
      draw: (c, w, h) => {
        c.fillStyle = '#b0746d';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#9f655f';
        c.fillRect(0, h - 10, w, 10);
        c.strokeStyle = '#6c413d';
        c.lineWidth = 4;
        for (let x = 0; x <= w; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, h);
          c.stroke();
        }
      },
    });

    // "HASSANI 14 | 054 4583385 | TO LET 04-2277811" facade sign banner
    const hassaniBannerMat = ctx.signage.getOrCreate('hassani14_banner', {
      width: 1024,
      height: 192,
      roughness: 0.42,
      metalness: 0.05,
      emissiveColor: 0xfff8ea,
      nightEmissiveIntensity: 0.55,
      draw: (c, w, h) => {
        c.fillStyle = '#ece8df';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#b3ab9c';
        c.lineWidth = 4;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = '#55585c';
        c.font = '700 30px sans-serif';
        c.textAlign = 'center';
        c.fillText('HASSANI 14', w * 0.46, 46);
        c.fillStyle = '#404448';
        c.font = '800 66px sans-serif';
        c.fillText('054 4583385', w * 0.46, 118);
        c.fillStyle = '#625e56';
        c.font = '700 28px sans-serif';
        c.fillText('TO LET 04-2277811 للإيجار', w * 0.46, 166);
      },
    });

    // "TO LET 050 860 1373" wall board
    const toLetMat = ctx.signage.getOrCreate('hassani14_to_let', {
      width: 512,
      height: 320,
      roughness: 0.45,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.3,
      draw: (c, w, h) => {
        c.fillStyle = '#e8dfd1';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#c89b6e';
        c.fillRect(0, 0, w, 68);
        c.fillStyle = '#7c2b26';
        c.font = '900 64px sans-serif';
        c.textAlign = 'center';
        c.fillText('TO LET', w / 2, 146);
        c.fillStyle = '#2d3136';
        c.font = '700 50px sans-serif';
        c.fillText('050 860 1373', w / 2, 224);
        c.fillText('04 22 77811', w / 2, 286);
      },
    });

    // Blue address plaque "4"
    const plaque4Mat = ctx.signage.getOrCreate('hassani14_plaque_4', {
      width: 128,
      height: 128,
      roughness: 0.35,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.45,
      draw: (c, w, h) => {
        c.fillStyle = '#1e428a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 6;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = '#ffffff';
        c.font = '800 78px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('4', w / 2, h / 2 + 4);
      },
    });

    // DEWA SS 8522 louvered door label
    const ss8522Mat = ctx.signage.getOrCreate('hassani14_ss8522', {
      width: 256,
      height: 64,
      roughness: 0.5,
      draw: (c, w, h) => {
        c.fillStyle = '#eef0f2';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#333';
        c.lineWidth = 3;
        c.strokeRect(2, 2, w - 4, h - 4);
        c.fillStyle = '#1d2228';
        c.font = '800 34px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 8522', w / 2, h / 2);
      },
    });

    const W = 35.54;
    const D = 25.18;
    const hw = W * 0.5; // 17.77
    const hd = D * 0.5; // 12.59
    const podiumH = 4.4;
    const revealYs = [0.76, 1.56, 2.36, 3.16, 3.96];

    // ==================== GROUND PODIUM (EXACT 35.54m × 25.18m OSM FOOTPRINT) ====================
    // Concrete parking deck floor + overhead dark structural soffit ceiling
    this.addBox(ctx, group, W - 0.1, 0.12, D - 0.1, mats.asphalt, 0, 0.06, 0);
    this.addBox(ctx, group, W - 0.1, 0.28, D - 0.1, mats.rooftopConcrete, 0, podiumH - 0.14, 0);

    // Recessed North-West / Central enclosed podium core (keeps SE parking corner open & drive-through!)
    this.addBox(ctx, group, 26.2, podiumH - 0.2, 16.5, graniteMat, -4.5, (podiumH - 0.2) * 0.5, -4.2);

    // Street 33 (+X) Facade Piers: North pier (SS 8522), South vestibule pier (TO LET), and SE Corner pier
    const buildStripedGranitePier = (cx: number, cz: number, pw: number, pd: number, ph = podiumH) => {
      this.addBox(ctx, group, pw, ph, pd, graniteMat, cx, ph * 0.5, cz);
      for (const ry of revealYs) {
        if (ry < ph - 0.22) {
          this.addBox(ctx, group, pw + 0.05, 0.12, pd + 0.05, maroonBandMat, cx, ry, cz, false);
        }
      }
    };

    // North Street-33 pier (z: -12.59 .. -4.8)
    buildStripedGranitePier(hw - 1.1, -8.7, 2.2, 7.78);
    // Mid Street-33 pier between lobby & parking portal (z: -0.3 .. +4.8)
    buildStripedGranitePier(hw - 1.1, 2.25, 2.2, 5.1);
    // SE Corner structural pier (z: +10.8 .. +12.59)
    buildStripedGranitePier(hw - 0.9, hd - 0.9, 1.8, 1.8);
    // Mid-South driveway separating pier + SW corner pier along z = +12.59
    buildStripedGranitePier(9.6, hd - 0.5, 1.4, 1.0);
    buildStripedGranitePier(-hw + 1.0, hd - 0.9, 2.0, 1.8);

    // Low 2.25m striped granite compound/garage wall along South lot boundary (x: -4.5 .. +9.0)
    buildStripedGranitePier(2.2, hd - 0.3, 13.4, 0.6, 2.28);
    // Red recessed fire-hose cabinet on South wall (photo 21-46-07)
    this.addBox(ctx, group, 0.92, 0.92, 0.2, mats.barrierRed, 5.4, 1.25, hd + 0.06, false);
    this.addBox(ctx, group, 0.62, 0.62, 0.24, mats.trioDarkGranite, 5.4, 1.25, hd + 0.08, false);
    // Vertical red fire standpipe & twin outdoor AC condensers above South wall
    this.addCylinder(ctx, group, 0.14, 0.14, 2.4, mats.alGurgRoseTerracotta, 7.4, 3.1, hd - 0.45, 10, false);
    for (const ax of [3.2, 4.4, -7.8, -9.2, -10.6]) {
      this.addBox(ctx, group, 0.95, 0.72, 0.38, mats.alNoorWhiteCladding, ax, 3.45, hd - 1.1, false);
      this.addCylinder(ctx, group, 0.24, 0.24, 0.4, mats.trioDarkGranite, ax, 3.45, hd - 1.08, 10, false);
    }

    // SE Parking Entrance Boom Gate + Open Garage Interior Details (bicycles, dumpster bins, cars)
    this.addBox(ctx, group, 0.34, 1.08, 0.34, mats.barrierRed, hw - 1.5, 0.54, 5.2, false);
    const armSegs = 6;
    const armLen = 4.6;
    for (let i = 0; i < armSegs; i++) {
      this.addBox(
        ctx,
        group,
        0.1,
        0.12,
        armLen / armSegs - 0.02,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        hw - 1.5,
        0.96,
        5.4 + (i + 0.5) * (armLen / armSegs),
        false,
      );
    }
    // Parked interior cars + silver garbage dumpsters inside covered parking deck
    const carBlue = ctx.vehicles.createVehicle('sedan_charcoal');
    carBlue.position.set(8.2, 0.12, 8.2);
    carBlue.rotation.y = Math.PI * 0.5;
    group.add(carBlue);
    const carWhite = ctx.vehicles.createVehicle('sedan_white');
    carWhite.position.set(-8.5, 0.12, 8.2);
    carWhite.rotation.y = 0;
    group.add(carWhite);
    for (const bx of [-6.4, -8.8, -11.2]) {
      this.addBox(ctx, group, 1.35, 1.15, 0.95, mats.trioAluminum, bx, 0.68, 9.6, false);
    }
    // Orange overhead fire-sprinkler ceiling pipe inside open garage portal
    this.addBox(ctx, group, 12.0, 0.12, 0.12, mats.barrierRed, 10.5, podiumH - 0.42, 7.2, false);

    // Street 33 (+X) Facade Details: DEWA SS 8522 Louvered Doors, Main Lobby Steps/Glass, Plaques
    this.addBox(ctx, group, 0.16, 2.75, 4.4, mats.louverDoor, hw + 0.03, 1.48, -8.7, false);
    this.addPlane(ctx, group, 1.15, 0.28, ss8522Mat, hw + 0.12, 2.98, -9.9, Math.PI / 2);

    // Recessed Main Entrance Lobby (z = -4.8 .. -0.3)
    this.addBox(ctx, group, 2.4, 3.6, 4.5, mats.trioDarkGranite, hw - 1.4, 1.8, -2.55, false);
    for (let s = 0; s < 5; s++) {
      this.addBox(ctx, group, 0.36, 0.16, 4.2, graniteMat, hw - 0.2 - s * 0.36, 0.08 + s * 0.16, -2.55, false);
    }
    this.addBox(ctx, group, 0.12, 2.55, 3.8, mats.trioBlueGlass, hw - 2.35, 2.05, -2.55, false);
    this.addBox(ctx, group, 0.14, 2.6, 0.12, mats.chromeTrim, hw - 2.32, 2.05, -2.55, false);
    this.addPlane(ctx, group, 0.46, 0.46, plaque4Mat, hw + 0.03, 2.05, -5.05, Math.PI / 2);
    this.addPlane(ctx, group, 1.85, 1.18, toLetMat, hw + 0.04, 2.42, 1.65, Math.PI / 2);
    for (const lz of [-4.9, -0.1]) {
      this.addBox(ctx, group, 0.16, 0.28, 0.22, mats.alNoorWhiteCladding, hw + 0.04, 3.35, lz, false);
    }

    // ==================== UPPER 13-STORY TOWER (WITH STREET OVERHANGS!) ====================
    const stories = 13;
    const floorH = 3.16;
    const bodyStartY = podiumH; // 4.40
    const bodyH = stories * floorH; // 41.08 (top = 45.48m)

    // Upper tower core sits cleanly within the OSM parcel on the back/sides (34.2m × 23.8m)
    // and cantilevers OVER the Street 33 sidewalk (+X) at the 1st-floor slab + balcony bays!
    const coreW = 34.4;
    const coreD = 23.8;
    const coreCenterX = -0.35; // -17.55 .. +16.85 (leaves 0.92m recessed reveal above SE pier while overhang spans +18.9!)
    const coreFrontX = coreCenterX + coreW * 0.5; // +16.85
    const coreBackX = coreCenterX - coreW * 0.5; // -17.55
    const coreHalfD = coreD * 0.5; // 11.9

    // Full-height silver-grey ACP structural tower core
    this.addBox(ctx, group, coreW, bodyH, coreD, silverAcpMat, coreCenterX, bodyStartY + bodyH * 0.5, 0);
    // Warm cream-stucco inner wall panels on the long North & South elevations (photo 21-45-11 & 21-45-27)
    this.addBox(ctx, group, 26.5, bodyH - 0.8, coreD + 0.06, mats.alGurgCreamStucco, -1.2, bodyStartY + bodyH * 0.5, 0);

    // 1st-FLOOR OVERHANG PROJECTING +1.25m PAST OSM PODIUM OVER STREET 33 SIDEWALK!
    // Spans full Street 33 facade (z: -12.6 .. +12.6) from x = +16.85 out to x = +19.02
    const overhangFrontX = hw + 1.25; // +19.02 (extends 1.25m past OSM podium base over street!)
    const overhangSpanX = overhangFrontX - coreFrontX; // 2.17m
    const overhangCenterX = (coreFrontX + overhangFrontX) * 0.5;
    this.addBox(ctx, group, overhangSpanX, 0.22, D + 0.6, mats.alGurgCreamStucco, overhangCenterX, bodyStartY + 0.11, 0);
    this.addBox(ctx, group, overhangSpanX, 0.96, D + 0.6, salmonAcpMat, overhangCenterX, bodyStartY + 0.58, 0);
    this.addBox(ctx, group, 0.08, 0.62, D + 0.5, mats.bronzeBalconyGlass, overhangFrontX - 0.04, bodyStartY + 1.36, 0, false);
    this.addBox(ctx, group, 0.11, 0.07, D + 0.56, maroonBandMat, overhangFrontX - 0.04, bodyStartY + 1.7, 0, false);

    // "HASSANI 14 | 054 4583385" banner mounted right on the cantilevered 1st-floor overhang fascia!
    this.addPlane(ctx, group, 6.2, 1.05, hassaniBannerMat, overhangFrontX + 0.03, bodyStartY + 0.6, -2.2, Math.PI / 2);

    // CONTINUOUS CENTRAL VERTICAL BRUSHED-SILVER EXHAUST FLUE PIPE (Street 33 front center)
    this.addCylinder(
      ctx,
      group,
      0.24,
      0.24,
      bodyH - 0.4,
      mats.chromeTrim,
      coreFrontX + 0.52,
      bodyStartY + 1.1 + (bodyH - 0.4) * 0.5,
      -1.4,
      14,
      true,
    );

    // Prepare 4 chamfered wrap-around corner balcony tray geometries
    const cornerGeos = new Map<string, THREE.BufferGeometry>();
    for (const [key, sx, sz] of [
      ['SE', 1, 1],
      ['NE', 1, -1],
      ['SW', -1, 1],
      ['NW', -1, -1],
    ] as const) {
      cornerGeos.set(
        key,
        this.createCornerBalconyGeo(ctx, 4.6, 2.05, 0.85, 0.94, sx, sz),
      );
    }

    // Stacked residential floors (1..13) with cantilevered balconies + windows
    for (let f = 0; f < stories; f++) {
      const y = bodyStartY + f * floorH;

      // Pipe collar bracket every floor on Street 33
      if (f > 0) {
        this.addCylinder(ctx, group, 0.28, 0.28, 0.09, mats.darkSteel, coreFrontX + 0.52, y + 0.2, -1.4, 12, false);
      }

      // 4 Polygonal Chamfered Corner Wrap-Around Balconies overhanging corners
      const cornerCoords: [string, number, number][] = [
        ['SE', coreFrontX, coreHalfD],
        ['NE', coreFrontX, -coreHalfD],
        ['SW', coreBackX, coreHalfD],
        ['NW', coreBackX, -coreHalfD],
      ];
      for (const [k, cx, cz] of cornerCoords) {
        const tray = new THREE.Mesh(cornerGeos.get(k)!, salmonAcpMat);
        tray.position.set(cx, y + 0.04, cz);
        tray.castShadow = true;
        tray.receiveShadow = true;
        group.add(tray);

        // Corner top glass balustrade hint (simplified orthogonal arms matching wraparound profile)
        const sx = cx > 0 ? 1 : -1;
        const sz = cz > 0 ? 1 : -1;
        this.addBox(ctx, group, 0.08, 0.6, 3.6, mats.bronzeBalconyGlass, cx + sx * 1.98, y + 1.28, cz - sz * 1.6, false);
        this.addBox(ctx, group, 3.6, 0.6, 0.08, mats.bronzeBalconyGlass, cx - sx * 1.6, y + 1.28, cz + sz * 1.98, false);
        this.addBox(ctx, group, 0.11, 0.07, 3.66, maroonBandMat, cx + sx * 1.98, y + 1.6, cz - sz * 1.6, false);
        this.addBox(ctx, group, 3.66, 0.07, 0.11, maroonBandMat, cx - sx * 1.6, y + 1.6, cz + sz * 1.98, false);
      }

      // Street 33 (+X) Facade: 2 stepped projecting chamfered salmon balconies flanking the center flue pipe (floors >= 1)
      if (f >= 1) {
        for (const bz of [-6.4, 3.4]) {
          const balcHolder = new THREE.Group();
          balcHolder.position.set(coreFrontX, 0, bz);
          balcHolder.rotation.y = Math.PI / 2;
          this.addChamferedFrontBalcony(
            ctx,
            balcHolder,
            4.6,
            1.92,
            0.58,
            y + 0.06,
            salmonAcpMat,
            mats.bronzeBalconyGlass,
            mats.alGurgCreamStucco,
            maroonBandMat,
          );
          group.add(balcHolder);
        }
      }
      // Street 33 window openings behind balconies
      for (const wz of [-6.4, 3.4, 9.0, -9.2]) {
        this.addBox(ctx, group, 0.18, 1.55, 2.35, mats.alGurgWindowBrown, coreFrontX + 0.02, y + 1.85, wz, false);
      }

      // North (-Z) & South (+Z) Long 35.54m Elevations: 3 cantilevered chamfered balcony stacks + paired rectangular windows
      for (const side of [-1, 1] as const) {
        const fz = side * coreHalfD;
        for (const bx of [-7.6, 1.2, 9.2]) {
          const sideHolder = new THREE.Group();
          sideHolder.position.set(bx, 0, fz);
          sideHolder.rotation.y = side === 1 ? 0 : Math.PI;
          this.addChamferedFrontBalcony(
            ctx,
            sideHolder,
            4.2,
            1.42,
            0.48,
            y + 0.06,
            salmonAcpMat,
            mats.bronzeBalconyGlass,
            mats.alGurgCreamStucco,
            maroonBandMat,
          );
          group.add(sideHolder);
        }
        for (const wx of [-12.2, -3.2, 5.2, 13.0]) {
          this.addBox(ctx, group, 2.25, 1.38, 0.18, mats.alGurgWindowBrown, wx, y + 1.82, fz + side * 0.05, false);
        }
      }

      // West (-X) Rear Facade windows
      for (const wz of [-5.8, 0, 5.8]) {
        this.addBox(ctx, group, 0.18, 1.4, 2.2, mats.alGurgWindowBrown, coreBackX - 0.04, y + 1.82, wz, false);
      }
    }

    // ==================== ROOFTOP PARAPET & PENTHOUSE ====================
    const roofY = bodyStartY + bodyH; // 45.48
    this.addBox(ctx, group, coreW + 0.6, 0.72, coreD + 0.6, silverAcpMat, coreCenterX, roofY + 0.36, 0);
    this.addBox(ctx, group, coreW + 0.85, 0.24, coreD + 0.85, salmonAcpMat, coreCenterX, roofY + 0.82, 0);
    this.addBox(ctx, group, 14.0, 1.32, 11.5, silverAcpMat, -2.0, roofY + 0.66, 0);
    this.addBox(ctx, group, 14.2, 0.2, 11.7, salmonAcpMat, -2.0, roofY + 1.24, 0);
  }
}
