import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Dubai Carmel School Campus — Full Al Nahda 2 City Block (bounded by Street 24 East,
 * Street 26 South, Street 35 West, and North service/parking lane toward Al Nahda Park).
 *
 * Authentic 2-story warm sand-cream L-shaped classroom wings with dark espresso roof coping,
 * bold East facade bilingual signage ("DUBAI CARMEL SCHOOL [crest] مدرسة دبي كرمل"),
 * SE gabled main entrance portico, warm rustic split-face stacked-stone East/SE compound wall
 * with green chain-link fence, smooth cream North/West/South walls with white ornate gates,
 * NW cream louvered DEWA substation kiosk, vivid red-and-green playground shade sails,
 * SW corrugated-metal school bus shelter with yellow buses, and perimeter shade tree rows +
 * 90-degree roadside parking aprons matching Google Street View.
 */
export class DubaiCarmelSchoolBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'dubai_carmel_school',
    name: 'Dubai Carmel School Campus',
    godotSlug: 'dubai_carmel_school',
    street: 'street2',
    category: 'building',
    summary:
      'Full-block 2-story Dubai Carmel School campus with gabled SE portico, East stacked-stone wall & green mesh fence, bilingual signage, NW DEWA substation, red-green playground shade sails, SW school bus shelter, and perimeter shade trees.',
    position: { x: 106, y: 0, z: 30 },
    rotationY: 0,
    bounds: { x: 44, y: 11, z: 42 },
    focusCamera: { x: 112, y: 12, z: 78 },
    focusTarget: { x: 106, y: 5, z: 34 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES & SIGNAGE
    // =========================================================================

    // Helper: draw the circular Dubai Carmel School tree-and-open-book crest
    const drawSchoolCrest = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
      c.save();
      c.fillStyle = '#f8f6f0';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#1f2328';
      c.lineWidth = Math.max(2, r * 0.11);
      c.stroke();

      // Open book arc at bottom
      c.beginPath();
      c.moveTo(cx - r * 0.56, cy + r * 0.25);
      c.quadraticCurveTo(cx - r * 0.25, cy + r * 0.12, cx, cy + r * 0.34);
      c.quadraticCurveTo(cx + r * 0.25, cy + r * 0.12, cx + r * 0.56, cy + r * 0.25);
      c.lineTo(cx + r * 0.48, cy + r * 0.52);
      c.quadraticCurveTo(cx + r * 0.22, cy + r * 0.42, cx, cy + r * 0.56);
      c.quadraticCurveTo(cx - r * 0.22, cy + r * 0.42, cx - r * 0.48, cy + r * 0.52);
      c.closePath();
      c.strokeStyle = '#1f2328';
      c.lineWidth = Math.max(1.5, r * 0.08);
      c.stroke();

      // Stylized tree trunk & canopy above the book
      c.fillStyle = '#1f2328';
      c.fillRect(cx - r * 0.06, cy - r * 0.16, r * 0.12, r * 0.42);
      for (const [dx, dy, rr] of [
        [0, -0.34, 0.24],
        [-0.24, -0.2, 0.19],
        [0.24, -0.2, 0.19],
        [-0.14, -0.44, 0.16],
        [0.14, -0.44, 0.16],
      ] as const) {
        c.beginPath();
        c.arc(cx + dx * r, cy + dy * r, rr * r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    };

    // 1a. Warm sand-cream Dubai school stucco (walls & 2-story facades)
    const warmCreamStuccoMat = ctx.signage.getOrCreate('carmel_warm_cream_stucco_v2', {
      width: 256,
      height: 256,
      roughness: 0.86,
      metalness: 0.02,
      repeatX: 4,
      repeatY: 2,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#eae0cb');
        g.addColorStop(0.55, '#e2d5bc');
        g.addColorStop(1, '#d7c8ac');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 650; i++) {
          const px = (i * 59) % cw;
          const py = (i * 37) % ch;
          c.fillStyle = i % 2 === 0 ? 'rgba(255,252,244,0.08)' : 'rgba(92,76,52,0.05)';
          c.fillRect(px, py, 2, 2);
        }
      },
    });

    // 1b. Warm rustic tan/beige split-face natural stone cladding (East & SE compound wall)
    const rusticStoneWallMat = ctx.signage.getOrCreate('carmel_rustic_stone_wall_v2', {
      width: 512,
      height: 256,
      roughness: 0.92,
      metalness: 0.02,
      repeatX: 6,
      repeatY: 1,
      draw: (c, cw, ch) => {
        // Mortar bed
        c.fillStyle = '#9c8b74';
        c.fillRect(0, 0, cw, ch);
        const palette = ['#e4d5bc', '#d8c2a0', '#cdb18a', '#dfd0b5', '#c3a47a', '#eadcc5', '#b99b72'];
        const rowH = 32;
        for (let row = 0; row < ch / rowH; row++) {
          const y = row * rowH;
          let x = (row % 2) * -28;
          let idx = row * 7;
          while (x < cw) {
            const bw = 42 + ((idx * 23) % 44);
            c.fillStyle = palette[idx % palette.length];
            c.fillRect(x + 2, y + 2, bw - 3, rowH - 3);
            // Split-face highlight & bottom shadow bevel
            c.fillStyle = 'rgba(255, 250, 240, 0.22)';
            c.fillRect(x + 2, y + 2, bw - 3, 5);
            c.fillStyle = 'rgba(78, 58, 34, 0.22)';
            c.fillRect(x + 2, y + rowH - 6, bw - 3, 5);
            x += bw;
            idx++;
          }
        }
      },
    });

    // 1c. Bold East Facade Upper Bilingual Signage ("DUBAI CARMEL SCHOOL [crest] مدرسة دبي كرمل")
    const eastFacadeSignMat = ctx.signage.getOrCreate('carmel_east_facade_lettering_v2', {
      width: 1024,
      height: 160,
      roughness: 0.78,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e5d9c2';
        c.fillRect(0, 0, cw, ch);
        // Dark espresso top coping trim
        c.fillStyle = '#262422';
        c.fillRect(0, 0, cw, 16);

        c.textBaseline = 'middle';
        c.fillStyle = '#2b2826';
        c.font = '900 37px sans-serif';
        c.textAlign = 'right';
        c.fillText('DUBAI CARMEL SCHOOL', cw * 0.458, ch * 0.57);

        drawSchoolCrest(c, cw * 0.5, ch * 0.56, 33);

        c.fillStyle = '#2b2826';
        c.font = '900 44px serif';
        c.textAlign = 'left';
        c.fillText('مدرسة دبي كرمل', cw * 0.542, ch * 0.57);
      },
    });

    // 1d. SE Gabled Main Entrance Portico Frieze ("مدرسة دبي كرمل / DUBAI CARMEL SCHOOL" + crest)
    const porticoGableMat = ctx.signage.getOrCreate('carmel_se_portico_gable_v2', {
      width: 512,
      height: 256,
      roughness: 0.78,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e7dcc7';
        c.fillRect(0, 0, cw, ch);
        // Gable roof edge accents
        c.strokeStyle = '#262422';
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(0, ch * 0.42);
        c.lineTo(cw * 0.5, 10);
        c.lineTo(cw, ch * 0.42);
        c.stroke();

        drawSchoolCrest(c, cw * 0.5, 74, 34);

        c.fillStyle = '#2c2622';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 44px serif';
        c.fillText('مدرسة دبي كرمل', cw * 0.5, 148);
        c.font = '900 32px sans-serif';
        c.fillText('DUBAI CARMEL SCHOOL', cw * 0.5, 206);
      },
    });

    // 1e. Gate Signboard: "DUBAI CARMEL SCHOOL — BRITISH CURRICULUM FS 2 TO YEAR 13"
    const britishGateSignMat = ctx.signage.getOrCreate('carmel_british_gate_sign_v2', {
      width: 512,
      height: 256,
      roughness: 0.44,
      metalness: 0.06,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 8;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        drawSchoolCrest(c, cw * 0.29, 68, 34);
        c.fillStyle = '#1e293b';
        c.font = '800 24px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('DUBAI', cw * 0.4, 46);
        c.fillText('CARMEL', cw * 0.4, 72);
        c.fillText('SCHOOL', cw * 0.4, 98);
        // Navy British Curriculum banner
        c.fillStyle = '#123a73';
        c.fillRect(28, 126, cw - 56, 48);
        c.fillStyle = '#ffffff';
        c.font = '900 28px sans-serif';
        c.textAlign = 'center';
        c.fillText('BRITISH CURRICULUM', cw * 0.5, 150);
        // Red/amber FS 2 TO YEAR 13 strip
        c.fillStyle = '#b91c1c';
        c.fillRect(64, 184, cw - 128, 40);
        c.fillStyle = '#fef08a';
        c.font = '800 24px sans-serif';
        c.fillText('FS 2 TO YEAR 13', cw * 0.5, 204);
      },
    });

    // 1f. North Wall Vertical "ADMISSIONS OPEN — British Curriculum" Banner
    const admissionsBannerMat = ctx.signage.getOrCreate('carmel_admissions_banner_v2', {
      width: 256,
      height: 384,
      roughness: 0.5,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#f8fafc');
        g.addColorStop(1, '#dbeafe');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, 0, cw, 22);
        c.fillRect(0, ch - 22, cw, 22);
        drawSchoolCrest(c, cw * 0.5, 76, 32);
        c.fillStyle = '#0f2f63';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 30px sans-serif';
        c.fillText('ADMISSIONS', cw * 0.5, 165);
        c.fillStyle = '#b91c1c';
        c.font = '900 36px sans-serif';
        c.fillText('OPEN', cw * 0.5, 212);
        c.fillStyle = '#1e3a8a';
        c.font = '700 22px sans-serif';
        c.fillText('British Curriculum', cw * 0.5, 268);
        c.fillStyle = '#334155';
        c.font = '700 18px sans-serif';
        c.fillText('FS2 – Year 13', cw * 0.5, 312);
      },
    });

    // 1g. Ornate White Decorative Wrought-Iron School Double Gate
    const whiteOrnateGateMat = ctx.signage.getOrCreate('carmel_white_ornate_gate_v2', {
      width: 512,
      height: 256,
      roughness: 0.42,
      metalness: 0.25,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d4d8dd';
        c.fillRect(0, 0, cw, ch);
        // White perimeter frame & center double-leaf split
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, 16);
        c.fillRect(0, ch - 16, cw, 16);
        c.fillRect(0, 0, 16, ch);
        c.fillRect(cw - 16, 0, 16, ch);
        c.fillRect(cw * 0.5 - 8, 0, 16, ch);
        // Horizontal band + decorative geometric scrollwork panels
        c.fillRect(0, ch * 0.46, cw, 14);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 4;
        for (let x = 28; x < cw - 20; x += 22) {
          if (Math.abs(x - cw * 0.5) < 12) continue;
          c.beginPath();
          c.moveTo(x, 16);
          c.lineTo(x, ch - 16);
          c.stroke();
        }
        // Subtle ornamental circles along top & bottom registers
        c.lineWidth = 3;
        for (const ry of [ch * 0.24, ch * 0.72]) {
          for (let x = 44; x < cw - 30; x += 48) {
            if (Math.abs(x - cw * 0.5) < 26) continue;
            c.beginPath();
            c.arc(x, ry, 14, 0, Math.PI * 2);
            c.stroke();
          }
        }
      },
    });

    // 1h. Semi-Transparent Dark-Green Coated Chain-Link Perimeter Fence (East & SE stone walls)
    const greenChainFenceMat = ctx.signage.getOrCreate('carmel_green_chain_fence_v2', {
      width: 128,
      height: 128,
      roughness: 0.65,
      metalness: 0.2,
      transparent: true,
      opacity: 0.72,
      repeatX: 12,
      repeatY: 2,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.strokeStyle = '#1f4d36';
        c.lineWidth = 3;
        for (let i = -ch; i < cw + ch; i += 16) {
          c.beginPath();
          c.moveTo(i, 0);
          c.lineTo(i + ch, ch);
          c.stroke();
          c.beginPath();
          c.moveTo(i, ch);
          c.lineTo(i + ch, 0);
          c.stroke();
        }
        c.fillStyle = '#143825';
        c.fillRect(0, 0, cw, 5);
        c.fillRect(0, ch - 5, cw, 5);
      },
    });

    // 1i. Horizontal Barred Classroom Window (East South-Half & South Facades)
    const barredWindowMat = ctx.signage.getOrCreate('carmel_barred_window_v2', {
      width: 256,
      height: 128,
      roughness: 0.3,
      metalness: 0.35,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#3d3830');
        g.addColorStop(1, '#26231e');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Horizontal bronze/cream security grille bars
        c.fillStyle = '#d4c5a9';
        for (let y = 14; y < ch - 8; y += 14) {
          c.fillRect(6, y, cw - 12, 4);
        }
        // Vertical window mullions
        c.fillStyle = '#b9a88b';
        for (const mx of [0, cw * 0.25, cw * 0.5, cw * 0.75, cw - 6]) {
          c.fillRect(mx, 0, 6, ch);
        }
        c.fillRect(0, 0, cw, 6);
        c.fillRect(0, ch - 6, cw, 6);
      },
    });

    // 1j. Tall Paired Light-Aluminum Classroom Windows (East North-Half)
    const pairedWindowMat = ctx.signage.getOrCreate('carmel_paired_window_v2', {
      width: 192,
      height: 160,
      roughness: 0.24,
      metalness: 0.42,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e2d5bc';
        c.fillRect(0, 0, cw, ch);
        for (const wx of [6, cw * 0.5 + 4]) {
          const ww = cw * 0.5 - 10;
          const g = c.createLinearGradient(wx, 0, wx, ch);
          g.addColorStop(0, '#64748b');
          g.addColorStop(0.5, '#475569');
          g.addColorStop(1, '#334155');
          c.fillStyle = g;
          c.fillRect(wx, 6, ww, ch - 12);
          c.strokeStyle = '#cbd5e1';
          c.lineWidth = 4;
          c.strokeRect(wx, 6, ww, ch - 12);
          // Interior venetian blinds horizontal stripes
          c.fillStyle = 'rgba(226, 232, 240, 0.35)';
          for (let y = 16; y < ch - 14; y += 10) {
            c.fillRect(wx + 4, y, ww - 8, 3);
          }
          c.fillStyle = '#cbd5e1';
          c.fillRect(wx + ww * 0.5 - 2, 6, 4, ch - 12);
        }
      },
    });

    // 1k. NW Corner Cream Louvered DEWA Substation Kiosk Facade
    const dewaKioskMat = ctx.signage.getOrCreate('carmel_dewa_kiosk_v2', {
      width: 512,
      height: 256,
      roughness: 0.74,
      metalness: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ece2cc';
        c.fillRect(0, 0, cw, ch);
        const drawLouver = (x: number, y: number, w: number, h: number) => {
          c.fillStyle = '#b9b2a2';
          c.fillRect(x, y, w, h);
          for (let sy = y + 3; sy < y + h - 2; sy += 5) {
            c.fillStyle = '#6f6a60';
            c.fillRect(x + 2, sy, w - 4, 2);
          }
        };
        const bayW = cw / 4;
        for (let i = 0; i < 4; i++) {
          const bx = i * bayW;
          c.strokeStyle = '#c9beaa';
          c.lineWidth = 4;
          c.strokeRect(bx + 4, 8, bayW - 8, ch - 16);
          // Upper & lower grey louvered ventilation grilles
          drawLouver(bx + 18, 22, bayW - 36, 30);
          drawLouver(bx + 18, ch - 56, bayW - 36, 34);
        }
        // Small red/yellow high-voltage decal on panel 3
        c.fillStyle = '#dc2626';
        c.fillRect(cw * 0.62, ch * 0.44, 18, 20);
        c.fillStyle = '#facc15';
        c.fillRect(cw * 0.62 + 3, ch * 0.44 + 3, 12, 10);
      },
    });

    // 1l. Pale Grey Interlocking Concrete Sidewalk Pavers
    const greyPaverMat = ctx.signage.getOrCreate('carmel_grey_pavers_v2', {
      width: 256,
      height: 256,
      roughness: 0.9,
      metalness: 0.02,
      repeatX: 6,
      repeatY: 4,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c7c4bc';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 12) {
          for (let x = 0; x < cw; x += 24) {
            const ox = (y / 12) % 2 === 0 ? 0 : 12;
            c.fillStyle = ((x + y) / 12) % 2 === 0 ? '#bdbab2' : '#d0cdc5';
            c.fillRect((x + ox) % cw, y, 22, 10);
          }
        }
      },
    });

    // 1m. 90-Degree Roadside Asphalt Parking Strip with Crisp White Stall Dividers
    const roadsideParkingMat = ctx.signage.getOrCreate('carmel_roadside_parking_v2', {
      width: 512,
      height: 128,
      roughness: 0.88,
      metalness: 0.02,
      repeatX: 4,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#686d73';
        c.fillRect(0, 0, cw, ch);
        // Subtle worn tire patches
        c.fillStyle = 'rgba(40, 44, 48, 0.14)';
        for (let x = 24; x < cw; x += 128) {
          c.fillRect(x, 16, 80, ch - 32);
        }
        // Crisp white perpendicular parking stall divider lines
        c.fillStyle = '#e5e7eb';
        for (let x = 0; x < cw; x += 128) {
          c.fillRect(x, 6, 7, ch - 12);
        }
      },
    });

    // 1n. RTA Blue Paid Parking Zone "P 241C" Street Sign
    const rtaParkingSignMat = ctx.signage.getOrCreate('carmel_rta_p241c_sign_v2', {
      width: 128,
      height: 192,
      roughness: 0.4,
      metalness: 0.2,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 6;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#1d4ed8';
        c.fillRect(14, 14, cw - 28, 72);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('P', cw * 0.5, 52);
        c.fillStyle = '#0f172a';
        c.font = '700 18px sans-serif';
        c.fillText('Paid Parking', cw * 0.5, 114);
        c.fillStyle = '#1e293b';
        c.fillRect(18, 142, cw - 36, 30);
        c.fillStyle = '#ffffff';
        c.font = '800 22px sans-serif';
        c.fillText('241C', cw * 0.5, 158);
      },
    });

    for (const tiledMat of [
      warmCreamStuccoMat,
      rusticStoneWallMat,
      greenChainFenceMat,
      greyPaverMat,
      roadsideParkingMat,
    ]) {
      if (tiledMat.map) {
        tiledMat.map.wrapS = THREE.RepeatWrapping;
        tiledMat.map.wrapT = THREE.RepeatWrapping;
        tiledMat.map.needsUpdate = true;
      }
    }

    // =========================================================================
    // 2. FULL-BLOCK CAMPUS BOUNDS, COURTYARD SLAB & ROADSIDE PARKING APRONS
    //    Local compound spans lx = -38.5 (West) .. +33.0 (East)  [71.5 local = 81.4m world]
    //                         lz = -17.0 (North).. +28.5 (South) [45.5 local = 51.8m world]
    //    Leaves 7.7m..10.2m clear of Streets 24, 26 & 35 for authentic 90° parking & sidewalks!
    // =========================================================================
    const xWest = -38.5;
    const xEast = 33.0;
    const zNorth = -17.0;
    const zSouth = 28.5;
    const lotW = xEast - xWest; // 71.5
    const lotD = zSouth - zNorth; // 45.5
    const cx = (xWest + xEast) * 0.5; // -2.75
    const cz = (zNorth + zSouth) * 0.5; // +5.75

    // Paved interior campus courtyard slab (chamfered cleanly at NE corner!)
    const campusSlabShape = new THREE.Shape();
    campusSlabShape.moveTo(xWest, zSouth);
    campusSlabShape.lineTo(xEast, zSouth);
    campusSlabShape.lineTo(xEast, -13.0);
    campusSlabShape.lineTo(28.0, zNorth);
    campusSlabShape.lineTo(xWest, zNorth);
    campusSlabShape.closePath();
    const campusSlabGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(campusSlabShape, { depth: 0.14, bevelEnabled: false }),
    );
    campusSlabGeo.rotateX(Math.PI / 2);
    const campusSlabMesh = new THREE.Mesh(campusSlabGeo, greyPaverMat);
    campusSlabMesh.position.y = 0.15;
    campusSlabMesh.receiveShadow = true;
    group.add(campusSlabMesh);

    // Outer perimeter walkways & 90-degree roadside parking bays along East, South, West & North!
    // East interlocking paver walkway (lx = 33.0 .. 36.6) + 90° Street 24 parking bay (lx = 36.6 .. 40.4)
    this.addBox(ctx, group, 3.6, 0.08, lotD + 3.0, greyPaverMat, xEast + 1.8, 0.04, cz + 0.5, false);
    this.addBox(ctx, group, 3.8, 0.05, lotD - 2.0, mats.asphalt, xEast + 5.5, 0.025, cz + 2.0, false);
    // South interlocking paver walkway (lz = 28.5 .. 31.1) + 90° Street 26 parking bay (lz = 31.1 .. 34.4)
    this.addBox(ctx, group, lotW + 7.0, 0.08, 2.7, greyPaverMat, cx + 0.5, 0.04, zSouth + 1.35, false);
    this.addBox(ctx, group, lotW + 2.0, 0.05, 3.3, roadsideParkingMat, cx, 0.025, zSouth + 4.35, false);
    // West shaded dirt/paver tree verge (lx = -38.5 .. -41.5) + 90° Street 35 parking bay (lx = -41.5 .. -45.6)
    this.addBox(ctx, group, 3.1, 0.07, lotD + 2.0, mats.p557SandBeige, xWest - 1.55, 0.035, cz, false);
    this.addBox(ctx, group, 4.1, 0.05, lotD - 1.5, mats.asphalt, xWest - 5.15, 0.025, cz + 0.5, false);
    // Crisp white perpendicular stall lines along West & East parking bays
    for (let pz = zNorth + 2.5; pz <= zSouth - 1.5; pz += 3.2) {
      this.addBox(ctx, group, 3.5, 0.02, 0.11, mats.roadMarkingWhite, xWest - 5.15, 0.06, pz, false);
      this.addBox(ctx, group, 3.4, 0.02, 0.11, mats.roadMarkingWhite, xEast + 5.5, 0.06, pz, false);
    }
    // North paver sidewalk apron (lz = -17.0 .. -21.2) — keeps pedestrian walker at (-21.1, -19.3) cleanly on open pavers!
    this.addBox(ctx, group, lotW + 3.0, 0.08, 4.2, greyPaverMat, cx - 1.0, 0.04, zNorth - 2.1, false);

    // =========================================================================
    // 3. PERIMETER COMPOUND WALLS, GATES, GREEN MESH FENCE & NW DEWA SUBSTATION
    // =========================================================================
    const wallH = 2.15;
    const copingMat = mats.trioDarkGranite;

    // Helper: add a stone-clad wall segment (lower rustic stone + upper cream band + dark charcoal coping + green chain fence)
    const addStoneFenceWall = (
      w: number,
      d: number,
      px: number,
      pz: number,
      rotY = 0,
      withFence = true,
    ) => {
      const seg = new THREE.Group();
      seg.position.set(px, 0, pz);
      seg.rotation.y = rotY;
      this.addBox(ctx, seg, w, 1.62, d, rusticStoneWallMat, 0, 0.81, 0);
      this.addBox(ctx, seg, w, 0.42, d - 0.02, warmCreamStuccoMat, 0, 1.83, 0, false);
      this.addBox(ctx, seg, w + 0.06, 0.16, d + 0.08, copingMat, 0, 2.12, 0, false);
      if (withFence) {
        const span = Math.max(w, d);
        const alongX = w >= d;
        const fenceH = 1.55;
        this.addBox(
          ctx,
          seg,
          alongX ? span : 0.05,
          fenceH,
          alongX ? 0.05 : span,
          greenChainFenceMat,
          0,
          2.2 + fenceH * 0.5,
          0,
          false,
        );
        const postCount = Math.max(2, Math.round(span / 3.4));
        for (let i = 0; i <= postCount; i++) {
          const t = -span * 0.5 + (span * i) / postCount;
          this.addBox(
            ctx,
            seg,
            0.08,
            fenceH + 0.1,
            0.08,
            mats.peachGreenScreen,
            alongX ? t : 0,
            2.2 + fenceH * 0.5,
            alongX ? 0 : t,
            false,
          );
        }
      }
      group.add(seg);
    };

    // Helper: add a smooth cream plastered compound wall with dark charcoal top coping
    const addCreamCompoundWall = (w: number, d: number, px: number, pz: number, h = wallH) => {
      this.addBox(ctx, group, w, h, d, warmCreamStuccoMat, px, h * 0.5, pz);
      this.addBox(ctx, group, w + 0.06, 0.16, d + 0.08, copingMat, px, h + 0.08, pz, false);
    };

    // 3a. EAST WALL (lx = +33.0, Street 24): Rustic stacked stone + green mesh fence + Center pedestrian gate
    // South segment (lz = +11.6 .. +28.5, len = 16.9)
    addStoneFenceWall(0.48, 16.9, xEast, 20.05);
    // North segment (lz = -13.0 .. +7.4, len = 20.4)
    addStoneFenceWall(0.48, 20.4, xEast, -2.8);
    // Beveled NE corner wall wrapping smoothly from (33.0, -13.0) to (28.0, -17.0)
    const neLen = Math.hypot(5.0, 4.0);
    const neAng = Math.atan2(-4.0, -5.0);
    addStoneFenceWall(neLen + 0.3, 0.48, 30.5, -15.0, -neAng, true);

    // Center-East Decorative White Pedestrian Gate (lz = +7.4 .. +11.6) + British Curriculum Signboard
    this.addBox(ctx, group, 0.62, 2.35, 0.58, warmCreamStuccoMat, xEast, 1.18, 7.45, false);
    this.addBox(ctx, group, 0.62, 2.35, 0.58, warmCreamStuccoMat, xEast, 1.18, 11.55, false);
    this.addBox(ctx, group, 0.14, 2.1, 3.6, whiteOrnateGateMat, xEast, 1.06, 9.5, false);
    // Signboard directly above East pedestrian gate ("DUBAI CARMEL SCHOOL — BRITISH CURRICULUM FS 2 TO YEAR 13")
    this.addBox(ctx, group, 0.22, 1.65, 3.9, mats.alNoorWhiteCladding, xEast + 0.06, 3.05, 9.5, false);
    this.addPlane(ctx, group, 3.75, 1.52, britishGateSignMat, xEast + 0.2, 3.05, 9.5, Math.PI / 2);
    // Terracotta planters flanking the East gate approach + RTA P 241C sign
    for (const [px, pz] of [
      [xEast + 1.4, 7.1],
      [xEast + 2.3, 7.1],
      [xEast + 1.4, 11.9],
      [xEast + 2.3, 11.9],
    ] as const) {
      this.addCylinder(ctx, group, 0.34, 0.24, 0.52, mats.peachSalmonStucco, px, 0.26, pz, 8, false);
      this.addCylinder(ctx, group, 0.45, 0.22, 0.58, mats.treeFoliage, px, 0.68, pz, 8, false);
    }
    this.addCylinder(ctx, group, 0.04, 0.04, 2.6, mats.chromeTrim, xEast + 3.4, 1.3, 6.8, 6, false);
    this.addPlane(ctx, group, 0.62, 0.92, rtaParkingSignMat, xEast + 3.45, 2.25, 6.8, Math.PI / 2);

    // 3b. SOUTH WALL (lz = +28.5, Street 26):
    // SE rustic stone return from lx = +13.5 .. +33.0 (len = 19.5) with green chain-link fence!
    addStoneFenceWall(19.5, 0.48, 23.25, zSouth);
    // SE South pedestrian gate + British Curriculum signboard (lx = +10.2 .. +13.5)
    this.addBox(ctx, group, 0.52, 2.3, 0.58, warmCreamStuccoMat, 10.25, 1.15, zSouth, false);
    this.addBox(ctx, group, 0.52, 2.3, 0.58, warmCreamStuccoMat, 13.45, 1.15, zSouth, false);
    this.addBox(ctx, group, 2.8, 2.05, 0.14, whiteOrnateGateMat, 11.85, 1.04, zSouth, false);
    this.addBox(ctx, group, 3.1, 1.45, 0.2, mats.alNoorWhiteCladding, 11.85, 2.95, zSouth + 0.06, false);
    this.addPlane(ctx, group, 2.95, 1.32, britishGateSignMat, 11.85, 2.95, zSouth + 0.18, 0);
    // Smooth cream South wall along the tree-lined stretch (lx = -21.0 .. +10.2, len = 31.2)
    addCreamCompoundWall(31.2, 0.44, -5.4, zSouth, 2.2);
    // Wide SW white ornamental double school-bus entrance gate (lx = -28.0 .. -21.0, len = 7.0)
    this.addBox(ctx, group, 0.56, 2.45, 0.56, warmCreamStuccoMat, -21.1, 1.22, zSouth, false);
    this.addBox(ctx, group, 0.56, 2.45, 0.56, warmCreamStuccoMat, -27.9, 1.22, zSouth, false);
    this.addBox(ctx, group, 6.4, 2.15, 0.16, whiteOrnateGateMat, -24.5, 1.1, zSouth, false);
    // Short SW smooth cream corner wall (lx = -38.5 .. -28.0, len = 10.5)
    addCreamCompoundWall(10.5, 0.44, -33.25, zSouth, 2.2);

    // 3c. WEST WALL (lx = -38.5, Street 35): Smooth cream wall with dark coping + mid-north pedestrian gate
    addCreamCompoundWall(0.44, 28.0, xWest, 14.5, 2.25); // lz = +0.5 .. +28.5
    addCreamCompoundWall(0.44, 9.2, xWest, -6.9, 2.25); // lz = -11.5 .. -2.3
    // Narrow West white ornamental double gate (lz = -2.3 .. +0.5)
    this.addBox(ctx, group, 0.16, 2.1, 2.6, whiteOrnateGateMat, xWest, 1.06, -0.9, false);
    for (const pz of [-2.8, 1.1]) {
      this.addCylinder(ctx, group, 0.34, 0.24, 0.5, mats.peachSalmonStucco, xWest - 0.65, 0.25, pz, 8, false);
      this.addCylinder(ctx, group, 0.44, 0.22, 0.55, mats.treeFoliage, xWest - 0.65, 0.65, pz, 8, false);
    }

    // 3d. NORTH WALL (lz = -17.0): Smooth cream wall + Wide white double vehicle gate + NW DEWA Substation Kiosk
    // Taller smooth cream wall east of North double gate (lx = +18.2 .. +28.0, len = 9.8, h = 2.75)
    addCreamCompoundWall(9.8, 0.44, 23.1, zNorth, 2.75);
    // Wide North white ornamental double vehicle gate (lx = +11.6 .. +18.2, len = 6.6)
    this.addBox(ctx, group, 0.55, 2.4, 0.55, warmCreamStuccoMat, 11.7, 1.2, zNorth, false);
    this.addBox(ctx, group, 0.55, 2.8, 0.55, warmCreamStuccoMat, 18.1, 1.4, zNorth, false);
    this.addBox(ctx, group, 6.0, 2.15, 0.16, whiteOrnateGateMat, 14.9, 1.1, zNorth, false);
    // Smooth cream North wall running West to the NW DEWA Substation Kiosk (lx = -30.5 .. +11.6, len = 42.1)
    addCreamCompoundWall(42.1, 0.44, -9.45, zNorth, 2.25);

    // Beige/Cream Louvered DEWA Electrical Substation Kiosk at NW Corner (lx = -38.7 .. -30.5, lz = -17.3 .. -11.5)
    const dewaW = 8.2;
    const dewaD = 5.8;
    const dewaH = 3.05;
    const dewaX = -34.6;
    const dewaZ = -14.4;
    this.addBox(ctx, group, dewaW, dewaH, dewaD, warmCreamStuccoMat, dewaX, dewaH * 0.5, dewaZ);
    this.addBox(ctx, group, dewaW + 0.5, 0.26, dewaD + 0.5, mats.fillerLimestone, dewaX, dewaH + 0.12, dewaZ, false);
    // North 4-bay louvered panels & West double-leaf louvered doors
    this.addPlane(ctx, group, dewaW - 0.3, dewaH - 0.3, dewaKioskMat, dewaX, dewaH * 0.5, dewaZ - dewaD * 0.5 - 0.04, Math.PI);
    this.addPlane(ctx, group, dewaD - 0.3, dewaH - 0.3, dewaKioskMat, dewaX - dewaW * 0.5 - 0.04, dewaH * 0.5, dewaZ, -Math.PI / 2);

    // =========================================================================
    // 4. MAIN 2-STORY WARM SAND-CREAM L-SHAPED SCHOOL BUILDING + SE GABLED PORTICO
    //    Clean flat gravel/waterproof roof with crisp dark espresso parapet coping (no solar panels!)
    // =========================================================================
    const bldgH = 8.2; // ~9.34m world — authentic 2-story Dubai school height!

    // 4a. East Classroom Wing (lx = +10.5 .. +25.0, lz = -8.5 .. +22.0, width = 14.5, length = 30.5)
    const eastWingW = 14.5;
    const eastWingD = 30.5;
    const eastWingX = 17.75;
    const eastWingZ = 6.75;
    this.addBox(ctx, group, eastWingW, bldgH, eastWingD, warmCreamStuccoMat, eastWingX, bldgH * 0.5, eastWingZ);
    // Crisp dark espresso parapet coping band & flat light-grey waterproof roof deck
    this.addBox(ctx, group, eastWingW + 0.2, 0.28, eastWingD + 0.2, copingMat, eastWingX, bldgH + 0.14, eastWingZ, false);
    this.addBox(ctx, group, eastWingW - 0.7, 0.08, eastWingD - 0.7, mats.compoundWallConcrete, eastWingX, bldgH + 0.26, eastWingZ, false);

    // Slightly stepped-back North projection bay on East wing (visible on right of East Street View!)
    this.addBox(ctx, group, 11.2, bldgH - 0.45, 5.2, warmCreamStuccoMat, 17.2, (bldgH - 0.45) * 0.5, -10.4);
    this.addBox(ctx, group, 11.4, 0.24, 5.4, copingMat, 17.2, bldgH - 0.35, -10.4, false);
    this.addBox(ctx, group, 10.6, 0.08, 4.6, mats.compoundWallConcrete, 17.2, bldgH - 0.22, -10.4, false);

    // East (+X) Facade Architectural Details (exact match to East Street 24 Street View!)
    const eastFaceX = 25.04;
    // Bold bilingual upper frieze: "DUBAI CARMEL SCHOOL [crest] مدرسة دبي كرمل"
    this.addPlane(ctx, group, 26.5, 2.0, eastFacadeSignMat, eastFaceX, 7.25, 6.8, Math.PI / 2);

    // South half of East facade: 5 crisp horizontal bronze-barred classroom windows (Floor 2 & Floor 1)
    for (const wz of [19.0, 15.8, 12.6, 9.4, 6.2]) {
      this.addPlane(ctx, group, 2.55, 1.35, barredWindowMat, eastFaceX, 5.15, wz, Math.PI / 2);
      this.addPlane(ctx, group, 2.55, 1.35, barredWindowMat, eastFaceX, 2.45, wz, Math.PI / 2);
    }
    // North half of East facade: 3 pairs of tall light-aluminum windows + 5 white split-AC outdoor condenser boxes
    for (const wz of [1.8, -2.4, -6.2]) {
      this.addPlane(ctx, group, 2.8, 1.55, pairedWindowMat, eastFaceX, 5.15, wz, Math.PI / 2);
      this.addPlane(ctx, group, 2.8, 1.45, pairedWindowMat, eastFaceX, 2.45, wz, Math.PI / 2);
    }
    for (const acZ of [2.6, 0.9, -0.5, -3.5, -5.0]) {
      this.addBox(ctx, group, 0.42, 0.58, 0.82, mats.alNoorWhiteCladding, eastFaceX + 0.16, 6.22, acZ, false);
      this.addBox(ctx, group, 0.08, 0.42, 0.42, mats.trioDarkGranite, eastFaceX + 0.38, 6.22, acZ - 0.14, false);
    }
    // 2 small square high utility windows on North stepped projection
    for (const wz of [-9.4, -11.6]) {
      this.addBox(ctx, group, 0.14, 0.72, 0.72, mats.trioDarkGranite, 22.85, 5.4, wz, false);
    }

    // North (-Z) End Wall of East Wing: Exterior enclosed staircase + tall "ADMISSIONS OPEN" banner
    this.addBox(ctx, group, 4.6, 3.8, 2.4, warmCreamStuccoMat, 14.5, 1.9, -13.6);
    this.addPlane(ctx, group, 3.2, 4.6, admissionsBannerMat, 19.6, 5.1, -13.06, Math.PI);

    // 4b. South Classroom Wing (lx = -17.5 .. +17.5, lz = +11.5 .. +22.0, length = 35.0, depth = 10.5)
    const southWingW = 35.0;
    const southWingD = 10.5;
    const southWingX = 0.0;
    const southWingZ = 16.75;
    this.addBox(ctx, group, southWingW, bldgH, southWingD, warmCreamStuccoMat, southWingX, bldgH * 0.5, southWingZ);
    this.addBox(ctx, group, southWingW + 0.2, 0.28, southWingD + 0.2, copingMat, southWingX, bldgH + 0.14, southWingZ, false);
    this.addBox(ctx, group, southWingW - 0.7, 0.08, southWingD - 0.7, mats.compoundWallConcrete, southWingX, bldgH + 0.26, southWingZ, false);

    // South (+Z) Facade Windows & Paired Split-AC Outdoor Condenser Units (exact match to Street 26 Street View!)
    const southFaceZ = 22.04;
    for (let wx = -14.5; wx <= 12.5; wx += 4.2) {
      this.addPlane(ctx, group, 2.9, 1.35, barredWindowMat, wx, 5.2, southFaceZ, 0);
      this.addPlane(ctx, group, 2.9, 1.3, barredWindowMat, wx, 2.45, southFaceZ, 0);
    }
    for (const acX of [-15.2, -11.4, -10.1, -7.2, -5.9, -3.8, -2.5, 0.2]) {
      this.addBox(ctx, group, 0.82, 0.58, 0.42, mats.alNoorWhiteCladding, acX, 6.45, southFaceZ + 0.18, false);
      this.addBox(ctx, group, 0.42, 0.42, 0.08, mats.trioDarkGranite, acX - 0.12, 6.45, southFaceZ + 0.4, false);
    }
    // Exterior staircase on West gable end of South wing (visible right behind the SW bus gate!)
    const westStair = this.addBox(ctx, group, 2.6, 0.35, 6.2, mats.alNoorWhiteCladding, -18.8, 3.4, 16.5);
    westStair.rotation.x = 0.52;
    this.addBox(ctx, group, 0.16, 1.15, 6.0, mats.peachGreenScreen, -20.0, 3.9, 16.5, false);

    // Rooftop HVAC & water tank units (subtle authentic Dubai school roof details)
    for (const [rx, rz] of [
      [16.0, 4.0],
      [18.5, 11.0],
      [-6.0, 16.5],
      [4.0, 16.5],
    ] as const) {
      this.addBox(ctx, group, 2.2, 0.95, 1.6, mats.alNoorWhiteCladding, rx, bldgH + 0.72, rz, false);
    }

    // 4c. Iconic 2-Story Gabled Main Entrance Portico at SE Corner (lx = +16.5 .. +24.8, projecting South to lz = +25.0)
    const portX = 20.65;
    const portW = 8.2;
    const portFrontZ = 25.0;
    // Recessed shaded lobby wall behind columns
    this.addBox(ctx, group, portW - 1.2, 7.6, 2.6, warmCreamStuccoMat, portX, 3.8, 22.8);
    this.addPlane(ctx, group, 3.4, 1.35, barredWindowMat, portX, 5.2, 24.14, 0);
    this.addBox(ctx, group, 2.8, 2.6, 0.16, mats.trioDarkGranite, portX, 1.35, 24.14, false);
    // Twin tall square cream portico columns
    for (const colX of [portX - portW * 0.5 + 0.55, portX + portW * 0.5 - 0.55]) {
      this.addBox(ctx, group, 0.88, 7.5, 0.88, warmCreamStuccoMat, colX, 3.75, portFrontZ - 0.44);
    }
    // Portico roof slab & pointed triangular gabled pediment crowned with school crest & bilingual name
    this.addBox(ctx, group, portW + 0.2, 1.65, 3.4, warmCreamStuccoMat, portX, 7.65, 23.4);
    // Triangular gable prism
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-portW * 0.5 - 0.1, 0);
    gableShape.lineTo(portW * 0.5 + 0.1, 0);
    gableShape.lineTo(0, 1.85);
    gableShape.closePath();
    const gableGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(gableShape, { depth: 3.4, bevelEnabled: false }),
    );
    const gableMesh = new THREE.Mesh(gableGeo, warmCreamStuccoMat);
    gableMesh.position.set(portX, 8.45, 21.7);
    gableMesh.castShadow = true;
    gableMesh.receiveShadow = true;
    group.add(gableMesh);
    // Front gabled frieze signboard ("مدرسة دبي كرمل / DUBAI CARMEL SCHOOL" + tree/book crest)
    this.addPlane(ctx, group, portW - 0.2, 3.1, porticoGableMat, portX, 8.25, portFrontZ + 0.14, 0);

    // =========================================================================
    // 5. VIVID RED-AND-GREEN PLAYGROUND SHADE SAILS & SW CORRUGATED SCHOOL BUS SHELTER
    // =========================================================================

    // 5a. Large Pitched Red-and-Green Striped Playground Shade Sails over NW & Central Courtyards
    const addShadeSailBay = (
      sx: number,
      sz: number,
      w: number,
      d: number,
      h: number,
      tiltX = 0.08,
    ) => {
      for (const [px, pz] of [
        [sx - w * 0.46, sz - d * 0.46],
        [sx + w * 0.46, sz - d * 0.46],
        [sx - w * 0.46, sz + d * 0.46],
        [sx + w * 0.46, sz + d * 0.46],
      ] as const) {
        this.addCylinder(ctx, group, 0.11, 0.13, h, warmCreamStuccoMat, px, h * 0.5, pz, 8);
      }
      const sail = this.addPlane(ctx, group, w, d, mats.redGreenSail, sx, h - 0.15, sz, 0, -Math.PI / 2 + tiltX);
      sail.castShadow = true;
    };

    // North-West playground canopy (2 large pitched bays visible over North & West walls!)
    addShadeSailBay(-20.0, -7.5, 19.0, 14.5, 5.5, 0.1);
    addShadeSailBay(1.0, -7.5, 18.0, 14.5, 5.5, -0.09);
    // Lower East courtyard playground shade canopy right in front of the East classroom wing (image_f437a235.png!)
    addShadeSailBay(28.8, -2.5, 6.8, 17.5, 3.75, 0.06);

    // Central paved sports/play court line markings
    this.addBox(ctx, group, 18.0, 0.02, 0.14, mats.roadMarkingWhite, -6.0, 0.17, 1.5, false);
    this.addBox(ctx, group, 18.0, 0.02, 0.14, mats.roadMarkingWhite, -6.0, 0.17, 9.5, false);
    this.addBox(ctx, group, 0.14, 0.02, 8.0, mats.roadMarkingWhite, -15.0, 0.17, 5.5, false);
    this.addBox(ctx, group, 0.14, 0.02, 8.0, mats.roadMarkingWhite, 3.0, 0.17, 5.5, false);

    // 5b. SW Covered Corrugated-Metal School Bus Parking Shelter & 4 Yellow Dubai School Buses
    //     Runs right behind the SW West & South walls (exact match to Street 35 & Street 26 Street View!)
    const busShelterW = 14.5;
    const busShelterD = 22.0;
    const busShelterX = -29.8;
    const busShelterZ = 15.8;
    const busRoofH = 4.35;
    this.addBox(ctx, group, busShelterW, 0.24, busShelterD, mats.trioDarkGranite, busShelterX, busRoofH, busShelterZ);
    this.addBox(
      ctx,
      group,
      busShelterW + 0.24,
      0.32,
      busShelterD + 0.24,
      mats.trioAluminum,
      busShelterX,
      busRoofH + 0.12,
      busShelterZ,
      false,
    );
    for (const bx of [busShelterX - 6.6, busShelterX, busShelterX + 6.6]) {
      for (const bz of [busShelterZ - 10.2, busShelterZ, busShelterZ + 10.2]) {
        this.addCylinder(ctx, group, 0.11, 0.13, busRoofH, mats.darkSteel, bx, busRoofH * 0.5, bz, 8);
      }
    }
    // 4 yellow Dubai school buses parked cleanly under the SW bus canopy
    for (const [bx, bz] of [
      [-33.2, 9.8],
      [-26.4, 9.8],
      [-33.2, 20.6],
      [-26.4, 20.6],
    ] as const) {
      this.addBox(ctx, group, 2.45, 2.4, 7.4, mats.schoolBusYellow, bx, 1.5, bz);
      this.addBox(ctx, group, 2.5, 0.72, 6.2, mats.carGlass, bx, 2.0, bz, false);
      this.addBox(ctx, group, 2.52, 0.16, 7.44, mats.trioDarkGranite, bx, 1.25, bz, false);
    }

    // =========================================================================
    // 6. REALISTIC PERIMETER SHADE TREE ROWS (West Eucalyptus Line, South Neat Row, North Trees)
    // =========================================================================
    // Helper: slender tall eucalyptus/neem-style shade tree matching the dense West Street 35 row
    const addSlenderShadeTree = (tx: number, tz: number, heightScale = 1.0) => {
      const tGroup = new THREE.Group();
      tGroup.position.set(tx, 0, tz);
      const trunkH = 3.2 * heightScale;
      this.addCylinder(ctx, tGroup, 0.11, 0.17, trunkH, mats.treeTrunk, 0, trunkH * 0.5, 0, 7);
      // Layered airy oval foliage clusters
      this.addSphere(ctx, tGroup, 1.45 * heightScale, mats.treeFoliage, 0, trunkH + 1.4 * heightScale, 0, 9);
      this.addSphere(ctx, tGroup, 1.15 * heightScale, mats.treeFoliage, 0.35, trunkH + 2.55 * heightScale, -0.25, 8);
      this.addSphere(ctx, tGroup, 1.05 * heightScale, mats.treeFoliage, -0.3, trunkH + 0.75 * heightScale, 0.25, 8);
      group.add(tGroup);
    };

    // 6a. Dense West Wall (Street 35) Eucalyptus Tree Line (13 tall trees from NW substation to SW corner!)
    for (let i = 0; i < 13; i++) {
      const tz = -10.5 + i * 3.15;
      const sc = 1.08 + ((i * 7) % 4) * 0.08;
      addSlenderShadeTree(xWest - 1.55, tz, sc);
    }
    // RTA P 241C sign along West Street 35 parking apron
    this.addCylinder(ctx, group, 0.04, 0.04, 2.5, mats.chromeTrim, xWest - 2.9, 1.25, 10.5, 6, false);
    this.addPlane(ctx, group, 0.6, 0.88, rtaParkingSignMat, xWest - 2.95, 2.2, 10.5, -Math.PI / 2);

    // 6b. Neat Uniform South Wall (Street 26) Row of 9 Trimmed Shade Trees (between SW bus gate & SE stone wall!)
    for (let i = 0; i < 9; i++) {
      const tx = -18.5 + i * 3.3;
      const sc = 0.82 + (i % 3) * 0.06;
      addSlenderShadeTree(tx, zSouth + 1.4, sc);
    }
    // Larger spreading corner shade tree right beside the SW bus gate (visible in image_879aed2e.png!)
    addSlenderShadeTree(-29.8, zSouth + 1.6, 1.32);

    // 6c. North Wall Shade Trees (spaced cleanly clear of pedestrian spawn at (-21.1, -19.3)!)
    for (const [tx, sc] of [
      [7.8, 1.18],
      [2.2, 1.1],
      [-4.0, 1.22],
      [-11.5, 1.14],
      [-28.2, 1.12],
    ] as const) {
      addSlenderShadeTree(tx, zNorth - 1.65, sc);
    }
  }
}
