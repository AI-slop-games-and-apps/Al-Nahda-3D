import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Hassani 4 Building — South side of Street 26 immediately East of SBK / Bait Al Khair (`SS 19059`).
 *
 * Photo-calibrated 5-story (`G + 4`) stepped apricot-peach & warm cream-sand residential complex:
 * - Native 1:1 real-world meters: 46.0m front width (Street 26) × 38.0m depth × 23.0m rooftop masts
 * - Local `-Z` faces North (Street 26) via `rotationY = +0.035`
 * - Local `-X` faces West (toward DEWA Substation `SS 19059` & SBK Building)
 * - Local `+X` faces East (toward East Street T-junction & Gaya / XFit Gym via white diamond-lattice double gate)
 * - Features:
 *   1. Warm apricot-peach ground plinth with basement wire-mesh ventilation grilles & 4-pane horizontal high windows
 *   2. West dual drive-through parking portals with center peach column, raised striped boom barriers, & interior garage
 *   3. Raised central pedestrian lobby steps (7 steps), glass double doors, twin red fire cabinets, blue "20" plaque,
 *      RTA "P 241C" sign, CCTV plaque, and signature curved thick polished stainless-steel exterior pipe
 *   4. 3 stepped 4-floor upper wings with vibrant turquoise-teal glass balconies, curved NE corner balconies,
 *      rounded coral-peach rooftop parapet crests, and cellular rooftop antenna masts
 */
export class Hassani4Building extends BaseBuilding {
  override readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'hassani_4_building',
    name: 'Hassani 4 Building (26 St Apricot & Teal Residence)',
    godotSlug: 'hassani_4_building',
    street: 'street2',
    category: 'building',
    summary:
      '5-story (G+4) stepped apricot-peach and cream-sand Hassani 4 residential building on Street 26 east of SBK / Bait Al Khair with turquoise-teal glass balconies, curved corner balconies, rounded coral parapet crowns, raised lobby stairs with curved chrome pipe, and twin parking portals.',
    position: { x: 147.0, y: 0, z: 146.5 },
    rotationY: 0.035,
    bounds: { x: 46, y: 23.0, z: 38 },
    focusCamera: { x: 162, y: 9.5, z: 108 },
    focusTarget: { x: 147, y: 9.5, z: 144 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 46.0;
    const d = 38.0;
    const hw = w / 2; // 23.0
    const hd = d / 2; // 19.0
    const frontZ = -hd; // Local -Z = North (facing Street 26)
    const rearZ = hd; // Local +Z = South

    const groundH = 4.35;
    const upperFloors = 4; // G + 4 = 5 stories (Photo 00-38-53)
    const floorH = 3.35;
    const roofY = groundH + upperFloors * floorH; // 17.75m
    const parapetTopY = roofY + 1.15; // 18.90m

    // ============================================================================
    // BUILDING-OWNED PROCEDURAL MATERIALS & SIGNAGE (auto-disposed + night-lit)
    // ============================================================================
    const peachPlinthMat = ctx.signage.getOrCreate('hassani4_apricot_peach_stucco', {
      width: 256,
      height: 256,
      roughness: 0.84,
      metalness: 0.02,
      draw: (c) => {
        c.fillStyle = '#cf9f83';
        c.fillRect(0, 0, 256, 256);
        // Subtle sunlit plaster grain & vertical control-joint seams
        for (let i = 0; i < 900; i++) {
          const px = (i * 73) % 256;
          const py = (i * 131) % 256;
          c.fillStyle = i % 2 === 0 ? 'rgba(255,244,232,0.06)' : 'rgba(130,86,62,0.06)';
          c.fillRect(px, py, 3, 2);
        }
        c.strokeStyle = 'rgba(120,78,56,0.16)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(128, 0);
        c.lineTo(128, 256);
        c.stroke();
      },
    });

    const creamBodyMat = ctx.signage.getOrCreate('hassani4_cream_sand_stucco', {
      width: 256,
      height: 256,
      roughness: 0.82,
      metalness: 0.02,
      draw: (c) => {
        c.fillStyle = '#e8dac2';
        c.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 800; i++) {
          const px = (i * 59) % 256;
          const py = (i * 113) % 256;
          c.fillStyle = i % 2 === 0 ? 'rgba(255,252,245,0.07)' : 'rgba(168,142,110,0.05)';
          c.fillRect(px, py, 3, 2);
        }
      },
    });

    // Iconic glossy turquoise-teal balcony glass panels with crisp white aluminum frame dividers
    const tealBalconyMat = ctx.signage.getOrCreate('hassani4_turquoise_balcony_glass', {
      width: 512,
      height: 128,
      roughness: 0.16,
      metalness: 0.34,
      emissiveColor: 0x2dd4bf,
      nightEmissiveIntensity: 0.12,
      draw: (c) => {
        const g = c.createLinearGradient(0, 0, 512, 128);
        g.addColorStop(0, '#22a6a0');
        g.addColorStop(0.5, '#178f8c');
        g.addColorStop(1, '#117474');
        c.fillStyle = g;
        c.fillRect(0, 0, 512, 128);
        // Subtle sunlit diagonal glass reflection shimmer
        c.fillStyle = 'rgba(224, 255, 252, 0.24)';
        c.beginPath();
        c.moveTo(32, 0);
        c.lineTo(148, 0);
        c.lineTo(96, 128);
        c.lineTo(0, 128);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(280, 0);
        c.lineTo(350, 0);
        c.lineTo(304, 128);
        c.lineTo(234, 128);
        c.closePath();
        c.fill();
        // Crisp white aluminum top & bottom rails + vertical divider mullions
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, 512, 10);
        c.fillRect(0, 118, 512, 10);
        for (const mx of [0, 126, 252, 380, 502]) {
          c.fillRect(mx, 0, 10, 128);
        }
      },
    });

    // Reflective blue-tinted sliding window / 4-pane horizontal window material
    const window4PaneMat = ctx.signage.getOrCreate('hassani4_4pane_window', {
      width: 512,
      height: 160,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xffe8c2,
      nightEmissiveIntensity: 0.34,
      draw: (c) => {
        const g = c.createLinearGradient(0, 0, 0, 160);
        g.addColorStop(0, '#5d839e');
        g.addColorStop(0.55, '#3b5870');
        g.addColorStop(1, '#263a4d');
        c.fillStyle = g;
        c.fillRect(0, 0, 512, 160);
        c.fillStyle = 'rgba(230,242,255,0.18)';
        c.fillRect(8, 10, 496, 52);
        // Silver-white aluminum outer & 4-pane mullions
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 10;
        c.strokeRect(5, 5, 502, 150);
        c.lineWidth = 8;
        for (const px of [128, 256, 384]) {
          c.beginPath();
          c.moveTo(px, 0);
          c.lineTo(px, 160);
          c.stroke();
        }
      },
    });

    // Barred basement diamond-mesh ventilation grille strip (Photos 00-38-07, 00-38-11, 00-38-16, 00-38-19)
    const basementGrilleMat = ctx.signage.getOrCreate('hassani4_basement_grille', {
      width: 512,
      height: 128,
      roughness: 0.65,
      metalness: 0.35,
      draw: (c) => {
        c.fillStyle = '#20262b';
        c.fillRect(0, 0, 512, 128);
        // Diagonal silver galvanized wire mesh
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 3;
        for (let k = -128; k < 640; k += 14) {
          c.beginPath();
          c.moveTo(k, 0);
          c.lineTo(k + 128, 128);
          c.moveTo(k + 128, 0);
          c.lineTo(k, 128);
          c.stroke();
        }
        // Heavy white-grey vertical divider bays (4 bays per strip)
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 10;
        c.strokeRect(5, 5, 502, 118);
        for (const gx of [128, 256, 384]) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, 128);
          c.stroke();
        }
      },
    });

    // White decorative diamond-lattice double gate (East corner next to XFit Gym — Photos 00-38-19 & 00-39-28)
    const eastDiamondGateMat = ctx.signage.getOrCreate('hassani4_east_diamond_gate', {
      width: 256,
      height: 256,
      roughness: 0.45,
      metalness: 0.25,
      draw: (c) => {
        c.fillStyle = '#3f3d38';
        c.fillRect(0, 0, 256, 256);
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 8;
        c.strokeRect(4, 4, 248, 248);
        c.beginPath();
        c.moveTo(128, 0);
        c.lineTo(128, 256);
        c.stroke();
        // Ornate white diamond-lattice filigree
        c.lineWidth = 3.5;
        for (let k = -256; k < 512; k += 22) {
          c.beginPath();
          c.moveTo(k, 0);
          c.lineTo(k + 256, 256);
          c.moveTo(k + 256, 0);
          c.lineTo(k, 256);
          c.stroke();
        }
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(0, 128);
        c.lineTo(256, 128);
        c.stroke();
      },
    });

    // Red-and-white striped boom barrier pole texture (Photos 00-38-03 & 00-38-07)
    const stripedBoomMat = ctx.signage.getOrCreate('hassani4_striped_boom', {
      width: 256,
      height: 32,
      roughness: 0.35,
      metalness: 0.18,
      draw: (c) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, 256, 32);
        c.fillStyle = '#dc2626';
        for (let x = 0; x < 256; x += 44) {
          c.fillRect(x, 0, 20, 32);
        }
      },
    });

    // Blue Dubai Building Number "20" plaque (Photo 00-38-11)
    const plaque20Mat = ctx.signage.getOrCreate('hassani4_plaque_20', {
      width: 128,
      height: 128,
      roughness: 0.36,
      metalness: 0.12,
      draw: (c) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, 128, 128);
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 6;
        c.strokeRect(4, 4, 120, 120);
        c.fillStyle = '#ffffff';
        c.font = '900 66px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('20', 64, 68);
      },
    });

    // Red-white CCTV warning plaque (Photo 00-38-16)
    const cctvSignMat = ctx.signage.getOrCreate('hassani4_cctv_sign', {
      width: 192,
      height: 192,
      roughness: 0.4,
      metalness: 0.08,
      draw: (c) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, 192, 192);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, 192, 34);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 4;
        c.strokeRect(2, 2, 188, 188);
        c.fillStyle = '#ffffff';
        c.font = '800 18px sans-serif';
        c.textAlign = 'center';
        c.fillText('ATTENTION', 96, 23);
        c.fillStyle = '#1e293b';
        c.fillRect(58, 66, 64, 30);
        c.fillRect(120, 74, 18, 14);
        c.fillRect(72, 96, 10, 22);
        c.font = '700 16px sans-serif';
        c.fillText('CCTV', 96, 154);
      },
    });

    // RTA "P 241C Paid Parking Zone" sign (Photo 00-38-11)
    const rta241cMat = ctx.signage.getOrCreate('hassani4_rta_p241c', {
      width: 160,
      height: 224,
      roughness: 0.38,
      metalness: 0.1,
      draw: (c) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, 160, 224);
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 6;
        c.strokeRect(3, 3, 154, 218);
        c.fillStyle = '#1d4ed8';
        c.fillRect(18, 14, 124, 96);
        c.fillStyle = '#ffffff';
        c.font = '900 72px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('P', 80, 64);
        c.fillStyle = '#0f172a';
        c.font = '700 16px sans-serif';
        c.fillText('Paid Parking', 80, 142);
        c.fillStyle = '#1e3a8a';
        c.font = '900 32px sans-serif';
        c.fillText('241C', 80, 190);
      },
    });

    const whiteMat = mats.alNoorWhiteCladding;
    const chromeMat = mats.chromeTrim;
    const darkSteelMat = mats.darkSteel;

    // ============================================================================
    // 1. GROUND FLOOR APRICOT-PEACH PLINTH, LOBBY STEPS & DUAL PARKING PORTALS (y = 0..4.35m)
    // ============================================================================
    // Solid rear & east-center ground plinth mass (`x = -7.5..+23.0` front-to-back, plus rear parking core)
    this.addBox(ctx, group, 30.5, groundH, d, peachPlinthMat, 7.75, groundH / 2, 0);
    // West ground floor (`x = -23.0..-7.5`): open drive-through parking portals at front + solid rear bay
    this.addBox(ctx, group, 15.5, groundH, d - 16.0, peachPlinthMat, -15.25, groundH / 2, 8.0);
    // Parking bay ceiling soffit slab & asphalt driveway floor
    this.addBox(ctx, group, 15.6, 0.38, 16.4, peachPlinthMat, -15.25, groundH - 0.19, frontZ + 8.2);
    this.addBox(ctx, group, 15.6, 0.1, 16.4, mats.asphalt, -15.25, 0.05, frontZ + 8.2, false);
    // West flank outer ground wall enclosing the west side of the parking ramp
    this.addBox(ctx, group, 0.85, groundH, 16.4, peachPlinthMat, -hw + 0.42, groundH / 2, frontZ + 8.2);
    // Slim center peach structural column splitting the west dual-lane portal (Photo 00-38-03!)
    this.addBox(ctx, group, 0.48, groundH, 0.72, peachPlinthMat, -17.35, groundH / 2, frontZ + 1.15);
    // Dividing wall between West twin-lane portal (`x=-22..-13`) and Center-West portal (`x=-12.2..-7.5`) (Photo 00-38-07)
    this.addBox(ctx, group, 1.35, groundH, 14.0, peachPlinthMat, -12.75, groundH / 2, frontZ + 7.2);
    // Overhead parking ceiling strip lights & parked cars inside the open parking bay (Photos 00-38-03 & 00-38-07)
    for (const lz of [frontZ + 3.5, frontZ + 8.5, frontZ + 13.5]) {
      this.addBox(ctx, group, 0.18, 0.08, 1.4, whiteMat, -19.8, groundH - 0.42, lz, false);
      this.addBox(ctx, group, 0.18, 0.08, 1.4, whiteMat, -15.0, groundH - 0.42, lz, false);
      this.addBox(ctx, group, 0.18, 0.08, 1.4, whiteMat, -10.1, groundH - 0.42, lz, false);
    }
    // 2 dark-grey waste dumpsters tucked along the inner west garage wall (Photo 00-38-03 left!)
    for (const dz of [frontZ + 4.8, frontZ + 6.9]) {
      this.addBox(ctx, group, 1.15, 1.12, 1.65, mats.alNoorSlateBand, -21.5, 0.62, dz, false);
    }
    // Parked cars visible deeper inside the shadowed garage bay
    this.addBox(ctx, group, 1.85, 0.74, 4.1, mats.carCharcoal, -19.6, 0.54, frontZ + 11.4, false);
    this.addBox(ctx, group, 1.55, 0.54, 2.1, mats.carGlass, -19.6, 1.12, frontZ + 11.2, false);
    this.addBox(ctx, group, 1.85, 0.74, 4.1, mats.carSilver, -10.2, 0.54, frontZ + 10.6, false);
    this.addBox(ctx, group, 1.55, 0.54, 2.1, mats.carGlass, -10.2, 1.12, frontZ + 10.4, false);

    // Raised angled red-white boom barrier arms on pedestals at the parking portals (Photos 00-38-03 & 00-38-07!)
    const addRaisedBoom = (bx: number, bz: number, tiltZ: number, pedestalMat: THREE.Material) => {
      this.addBox(ctx, group, 0.34, 1.05, 0.34, pedestalMat, bx, 0.525, bz);
      const arm = new THREE.Mesh(ctx.geometries.box(0.08, 3.25, 0.08), stripedBoomMat);
      arm.position.set(bx + Math.sin(tiltZ) * 1.45, 0.88 + Math.cos(tiltZ) * 1.45, bz);
      arm.rotation.z = -tiltZ;
      group.add(arm);
    };
    addRaisedBoom(-17.75, frontZ + 1.05, 0.08, darkSteelMat); // Center pier left boom
    addRaisedBoom(-13.65, frontZ + 1.05, -0.34, darkSteelMat); // West portal right boom
    addRaisedBoom(-11.85, frontZ + 1.05, -0.22, mats.coneOrange); // Second portal orange pedestal boom
    // Two slender red-white striped sidewalk bollards outside second portal (Photo 00-38-07)
    for (const bx of [-7.75, -7.25]) {
      this.addCylinder(ctx, group, 0.045, 0.045, 1.15, stripedBoomMat, bx, 0.58, frontZ - 0.65, 8, false);
    }

    // --- FRONT GROUND WALL DETAILS FROM WEST TO EAST (`x = -7.5 .. +23.0`, Photos 00-38-07, 00-38-11, 00-38-16, 00-38-19) ---
    // Barred square window & basement mesh grilles right of second parking portal (`x = -5.4`)
    this.addPlane(ctx, group, 2.05, 1.45, window4PaneMat, -5.2, 2.45, frontZ - 0.04, Math.PI);
    this.addPlane(ctx, group, 3.6, 0.88, basementGrilleMat, -4.7, 0.62, frontZ - 0.04, Math.PI);

    // RTA "P 241C" parking sign post right in front of the grille (Photo 00-38-11)
    this.addCylinder(ctx, group, 0.045, 0.045, 2.95, chromeMat, -4.3, 1.48, frontZ - 1.35, 8);
    this.addPlane(ctx, group, 0.62, 0.86, rta241cMat, -4.3, 2.58, frontZ - 1.4, Math.PI);

    // Twin red fire-hose cabinets & blue "20" building number plaque right beside the curved chrome pipe (Photo 00-38-11!)
    this.addBox(ctx, group, 1.55, 0.82, 0.16, mats.barrierRed, -1.75, 1.52, frontZ - 0.06, false);
    for (const fx of [-2.12, -1.38]) {
      this.addBox(ctx, group, 0.52, 0.56, 0.18, darkSteelMat, fx, 1.52, frontZ - 0.08, false);
    }
    this.addPlane(ctx, group, 0.36, 0.36, plaque20Mat, -1.15, 2.18, frontZ - 0.05, Math.PI);

    // Raised Central Pedestrian Lobby Entrance (`x = -0.3 .. +4.1`, Photo 00-38-11!)
    // Deep recessed shadowed portico cavity
    this.addBox(ctx, group, 4.4, 3.85, 2.4, mats.trioDarkGranite, 1.9, 1.95, frontZ + 0.9, false);
    // Warm cream interior lobby walls & recessed glass double entrance doors
    this.addBox(ctx, group, 4.1, 3.6, 0.24, creamBodyMat, 1.9, 2.4, frontZ + 1.85, false);
    this.addBox(ctx, group, 3.2, 2.35, 0.28, mats.carGlass, 1.9, 2.35, frontZ + 1.75, false);
    for (const mx of [0.35, 1.35, 2.45, 3.45]) {
      this.addBox(ctx, group, 0.1, 2.4, 0.34, whiteMat, mx, 2.35, frontZ + 1.72, false);
    }
    // 7 broad stone concrete entrance steps climbing from y = 0 up to landing y = 1.22m
    for (let st = 0; st < 7; st++) {
      const stepY = 0.09 + st * 0.175;
      const stepD = 2.35 - st * 0.28;
      this.addBox(ctx, group, 4.15, 0.175, stepD, mats.curbstone, 1.9, stepY, frontZ + 1.65 - stepD / 2, false);
    }
    // White vertical-baluster side handrail on East side of entrance stairs
    this.addBox(ctx, group, 0.08, 0.95, 1.85, whiteMat, 3.92, 1.45, frontZ + 0.45, false);

    // Signature Thick Curved Polished Chrome Exterior Drain/Vent Pipe framing the West edge of lobby (Photo 00-38-11!)
    const chromePipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.15, 3.72, frontZ - 0.42),
      new THREE.Vector3(0.05, 3.72, frontZ - 0.42),
      new THREE.Vector3(-0.32, 3.62, frontZ - 0.42),
      new THREE.Vector3(-0.46, 3.25, frontZ - 0.42),
      new THREE.Vector3(-0.46, 1.6, frontZ - 0.42),
      new THREE.Vector3(-0.46, 0.0, frontZ - 0.42),
    ]);
    const chromePipeGeo = ctx.geometries.trackUnique(new THREE.TubeGeometry(chromePipeCurve, 22, 0.145, 12, false));
    const chromePipeMesh = new THREE.Mesh(chromePipeGeo, chromeMat);
    chromePipeMesh.castShadow = true;
    group.add(chromePipeMesh);

    // East-Center & East-Corner Ground Floor (`x = +4.4 .. +22.8`, Photos 00-38-16 & 00-38-19!)
    // Three 4-pane horizontal high windows + red-white CCTV warning plaque + two long basement vent grilles
    for (const wx of [7.8, 13.4, 19.3]) {
      this.addPlane(ctx, group, 4.15, 1.18, window4PaneMat, wx, 3.32, frontZ - 0.04, Math.PI);
    }
    this.addPlane(ctx, group, 0.72, 0.72, cctvSignMat, 6.25, 2.22, frontZ - 0.04, Math.PI);
    this.addPlane(ctx, group, 4.3, 0.92, basementGrilleMat, 7.6, 0.62, frontZ - 0.04, Math.PI);
    this.addPlane(ctx, group, 4.3, 0.92, basementGrilleMat, 19.3, 0.62, frontZ - 0.04, Math.PI);

    // ============================================================================
    // 2. UPPER 4-STORY STEPPED CREAM-SAND MASSING (`G + 4`, y = 4.35..17.75m, Photo 00-38-53)
    // ============================================================================
    const upperH = upperFloors * floorH; // 13.40m
    const upperMidY = groundH + upperH / 2;

    // 3 subtly stepped architectural wings matching Photo 00-38-53:
    // Wing A (East Corner + Main East-Center, x = -2.0..+23.0, flush at frontZ = -19.0)
    this.addBox(ctx, group, 25.0, upperH, d, creamBodyMat, 10.5, upperMidY, 0);
    // Wing B (Center-West stepped slightly back 0.45m, x = -13.5..-2.0)
    this.addBox(ctx, group, 11.5, upperH, d - 0.45, creamBodyMat, -7.75, upperMidY, 0.225);
    // Wing C (Far-West stepped slightly back 0.9m, x = -23.0..-13.5)
    this.addBox(ctx, group, 9.5, upperH, d - 0.9, creamBodyMat, -18.25, upperMidY, 0.45);

    // Vertical apricot-peach expansion joint pilasters separating the wings (Photos 00-38-11 & 00-38-53)
    for (const px of [-13.45, -2.05, 15.15, 22.85]) {
      this.addBox(ctx, group, 0.36, upperH + 1.15, 0.32, peachPlinthMat, px, upperMidY + 0.5, frontZ + 0.08, false);
    }

    // Perimeter rooftop parapet coping wall
    this.addBox(ctx, group, 25.2, 1.15, d + 0.2, creamBodyMat, 10.5, roofY + 0.575, 0);
    this.addBox(ctx, group, 11.6, 1.15, d - 0.3, creamBodyMat, -7.75, roofY + 0.575, 0.225);
    this.addBox(ctx, group, 9.6, 1.15, d - 0.75, creamBodyMat, -18.25, roofY + 0.575, 0.45);
    // Apricot-peach top coping trim capping the roof edge
    this.addBox(ctx, group, 25.4, 0.22, d + 0.4, peachPlinthMat, 10.5, parapetTopY + 0.08, 0, false);

    // ============================================================================
    // 3. VIBRANT TURQUOISE-TEAL GLASS BALCONIES ACROSS ALL 4 UPPER FLOORS (Photo 00-38-53)
    // ============================================================================
    // Shared curved geometry for the East-Corner rounded balconies (`x = +19.3`, Photos 00-38-19 & 00-39-28!)
    const curvedSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.75, 2.75, 0.54, 18, 1, false, Math.PI * 0.5, Math.PI),
    );
    const curvedGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.68, 2.68, 0.94, 18, 1, true, Math.PI * 0.5, Math.PI),
    );
    const curvedRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.7, 2.7, 0.07, 18, 1, true, Math.PI * 0.5, Math.PI),
    );

    const addStraightTealBalcony = (cx: number, fy: number, fz: number, bw: number, proj = 1.35) => {
      // Apricot-peach projecting slab fascia
      this.addBox(ctx, group, bw, 0.54, proj, peachPlinthMat, cx, fy + 0.2, fz - proj / 2 + 0.05);
      // Vibrant turquoise-teal glass balustrade panel (front + short return sides)
      this.addBox(ctx, group, bw - 0.1, 0.96, 0.08, tealBalconyMat, cx, fy + 0.95, fz - proj + 0.1, false);
      this.addBox(ctx, group, 0.08, 0.96, proj - 0.12, tealBalconyMat, cx - bw / 2 + 0.08, fy + 0.95, fz - proj / 2 + 0.08, false);
      this.addBox(ctx, group, 0.08, 0.96, proj - 0.12, tealBalconyMat, cx + bw / 2 - 0.08, fy + 0.95, fz - proj / 2 + 0.08, false);
      // Crisp white top rail bar
      this.addBox(ctx, group, bw, 0.07, 0.1, whiteMat, cx, fy + 1.46, fz - proj + 0.1, false);
      // Sliding blue-glass balcony doors behind balustrade
      const doorCount = bw > 10 ? 3 : bw > 6 ? 2 : 1;
      const step = bw / (doorCount + 0.4);
      for (let dIdx = 0; dIdx < doorCount; dIdx++) {
        const dx = cx + (dIdx - (doorCount - 1) / 2) * step;
        this.addPlane(ctx, group, Math.min(3.0, step * 0.72), 2.1, window4PaneMat, dx, fy + 1.62, fz - 0.03, Math.PI);
      }
    };

    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH;

      // 1. East Corner Curved Rounded Turquoise-Teal Balcony (`x = +19.3`, z = frontZ, Photos 00-38-19 & 00-39-28!)
      const slab = new THREE.Mesh(curvedSlabGeo, peachPlinthMat);
      slab.scale.set(1, 1, 0.58);
      slab.position.set(19.3, fy + 0.2, frontZ + 0.06);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      const glass = new THREE.Mesh(curvedGlassGeo, tealBalconyMat);
      glass.scale.set(1, 1, 0.58);
      glass.position.set(19.3, fy + 0.94, frontZ + 0.06);
      group.add(glass);

      const rail = new THREE.Mesh(curvedRailGeo, whiteMat);
      rail.scale.set(1, 1, 0.58);
      rail.position.set(19.3, fy + 1.44, frontZ + 0.06);
      group.add(rail);

      // Sliding balcony door behind curved balcony
      this.addPlane(ctx, group, 2.9, 2.15, window4PaneMat, 19.3, fy + 1.62, frontZ - 0.03, Math.PI);

      // 2. Main East-Center Long Horizontal Turquoise-Teal Balcony (`x = +6.55`, width = 14.2m, Photo 00-38-53!)
      addStraightTealBalcony(6.55, fy, frontZ, 14.2, 1.38);

      // 3. Center-West Turquoise-Teal Balcony (`x = -7.75`, width = 9.4m, stepped back 0.45m)
      addStraightTealBalcony(-7.75, fy, frontZ + 0.45, 9.4, 1.3);

      // 4. Far-West Turquoise-Teal Balcony (`x = -18.25`, width = 7.4m, stepped back 0.9m)
      addStraightTealBalcony(-18.25, fy, frontZ + 0.9, 7.4, 1.25);

      // Occasional wall-mounted white AC outdoor units beside balconies (Photos 00-38-16 & 00-38-53)
      if (f === 0 || f === 2) {
        this.addBox(ctx, group, 0.82, 0.58, 0.36, whiteMat, 15.85, fy + 2.25, frontZ - 0.22, false);
        this.addBox(ctx, group, 0.82, 0.58, 0.36, whiteMat, -2.55, fy + 2.25, frontZ + 0.2, false);
      }
    }

    // ============================================================================
    // 4. SIGNATURE ROUNDED CORAL-PEACH ROOFTOP PARAPET CROWNS & TELECOM MASTS (Photo 00-38-53!)
    // ============================================================================
    // Curved East-Corner drum crown directly atop the rounded corner balconies
    const cornerCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.78, 2.78, 2.05, 18, 1, false, Math.PI * 0.5, Math.PI),
    );
    const cornerCrown = new THREE.Mesh(cornerCrownGeo, peachPlinthMat);
    cornerCrown.scale.set(1, 1, 0.58);
    cornerCrown.position.set(19.3, roofY + 1.02, frontZ + 0.06);
    cornerCrown.castShadow = true;
    group.add(cornerCrown);

    // Broad shallow-arched coral-peach parapet crests over Center-East (`x = +6.55`) & Center-West (`x = -7.75`)
    const makeCrestGeo = (spanW: number, crestH: number) => {
      const s = new THREE.Shape();
      s.moveTo(-spanW / 2, 0);
      s.lineTo(-spanW / 2, crestH * 0.42);
      s.quadraticCurveTo(0, crestH * 1.28, spanW / 2, crestH * 0.42);
      s.lineTo(spanW / 2, 0);
      s.closePath();
      const g = ctx.geometries.trackUnique(
        new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false, curveSegments: 16 }),
      );
      g.translate(0, 0, -0.275);
      return g;
    };
    const mainCrest = new THREE.Mesh(makeCrestGeo(12.2, 2.15), peachPlinthMat);
    mainCrest.position.set(6.55, roofY + 0.45, frontZ + 0.12);
    mainCrest.castShadow = true;
    group.add(mainCrest);

    const westCrest = new THREE.Mesh(makeCrestGeo(8.2, 1.85), peachPlinthMat);
    westCrest.position.set(-7.75, roofY + 0.45, frontZ + 0.58);
    westCrest.castShadow = true;
    group.add(westCrest);

    // Rooftop cellular telecom antenna poles & vertical white sector panels (clearly visible in Photo 00-38-53!)
    for (const [ax, az, ah] of [
      [19.9, frontZ + 1.6, 3.8],
      [18.2, frontZ + 2.4, 3.4],
      [8.6, frontZ + 2.2, 3.1],
      [5.4, frontZ + 2.6, 2.8],
      [-7.2, frontZ + 2.5, 2.9],
    ]) {
      this.addCylinder(ctx, group, 0.065, 0.085, ah, chromeMat, ax, roofY + ah / 2 + 0.8, az, 8, false);
      this.addBox(ctx, group, 0.22, 1.35, 0.16, whiteMat, ax, roofY + ah - 0.1, az - 0.14, false);
    }

    // Rooftop stair/elevator penthouse block set back from the street edge
    this.addBox(ctx, group, 11.5, 2.75, 9.0, creamBodyMat, 4.0, roofY + 1.38, 3.5);
    this.addBox(ctx, group, 11.8, 0.3, 9.3, peachPlinthMat, 4.0, roofY + 2.88, 3.5, false);

    // ============================================================================
    // 5. EAST FLANK (`+X`), WEST FLANK (`-X`), SOUTH REAR (`+Z`) & WHITE DIAMOND-LATTICE GATE
    // ============================================================================
    // East Flank (`+X = +23.0`, clearly visible in Photos 00-38-19, 00-38-53, 00-39-28!)
    // 5 vertical columns of rhythmic recessed windows + wall-mounted white AC outdoor condensers
    const flankWindowZs = [-13.0, -6.2, 0.6, 7.4, 13.8];
    for (let f = 0; f < upperFloors; f++) {
      const wy = groundH + f * floorH + 1.72;
      for (let i = 0; i < flankWindowZs.length; i++) {
        const wz = flankWindowZs[i];
        // East flank recessed window
        this.addBox(ctx, group, 0.18, 1.55, 1.85, mats.alGurgWindowBrown, hw + 0.04, wy, wz, false);
        this.addBox(ctx, group, 0.22, 0.1, 1.98, whiteMat, hw + 0.06, wy - 0.82, wz, false);
        // Wall-mounted AC unit beneath alternate windows (Photo 00-39-28 right flank!)
        if ((i + f) % 2 === 0) {
          this.addBox(ctx, group, 0.36, 0.56, 0.82, whiteMat, hw + 0.2, wy - 1.12, wz + 0.75, false);
        }

        // West flank (`-X = -23.0`, visible in Photo 00-37-53 left side!)
        this.addBox(ctx, group, 0.18, 1.5, 1.8, mats.alGurgWindowBrown, -hw - 0.04, wy, wz, false);
        this.addBox(ctx, group, 0.22, 0.1, 1.92, whiteMat, -hw - 0.06, wy - 0.8, wz, false);
        if ((i + f) % 2 === 1) {
          this.addBox(ctx, group, 0.36, 0.56, 0.82, whiteMat, -hw - 0.2, wy - 1.1, wz - 0.65, false);
        }
      }
    }

    // South rear (`+Z = +19.0`) rhythmic windows so building looks finished from behind
    for (let f = 0; f < upperFloors; f++) {
      const wy = groundH + f * floorH + 1.72;
      for (let rx = -18.5; rx <= 18.5; rx += 6.2) {
        this.addBox(ctx, group, 2.4, 1.55, 0.18, mats.alGurgWindowBrown, rx, wy, rearZ + 0.04, false);
      }
    }

    // White decorative diamond-lattice double gate on the East corner alley (Photos 00-38-19 & 00-39-28!)
    this.addBox(ctx, group, 3.25, 2.38, 0.12, whiteMat, hw + 1.65, 1.19, frontZ + 0.42, false);
    this.addPlane(ctx, group, 3.16, 2.28, eastDiamondGateMat, hw + 1.65, 1.19, frontZ + 0.34, Math.PI);
  }
}
