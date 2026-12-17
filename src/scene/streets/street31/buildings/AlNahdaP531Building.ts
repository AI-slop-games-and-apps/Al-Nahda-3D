import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 2. Al Nahda Building (P531) (East side of Street 31, immediately North of Hassani 14 side lane)
 *
 * Built natively at 1:1 true real-world meters on its verified OSM footprint (43.58m x 31.64m,
 * way 377464315), cross-checked against Google Street View Dec 2025:
 * - Ground podium (y = 0..4.0m) in warm sandy-cream stucco with white diamond-grid security
 *   windows, segmental-arch covered garage portal with orange-white boom barrier, red civil defense
 *   breaching-inlet box, glazed lobby, utility louvers, and Assembly Point sign
 * - Upper 3 stories (y = 4.0..14.6m) in warm camel-ochre stucco featuring TWO alternating
 *   cantilevered bay types on Street 31 (-X):
 *   - Type A (Columned Eave Bays): Cantilevered balconies with ornate brown circular-and-square
 *     geometric railings in crisp white frames, terracotta pyramid medallions AND white classical
 *     cylindrical columns on ALL 3 upper floors, topped by pitched red terracotta barrel-tile eaves
 *   - Type B (Pediment Loggia Tower Bays): Cantilevered 3-story solid-cheek loggia bays with
 *     arched top-floor openings and tall stepped parapet pediments trimmed in terracotta coping
 *     and four terracotta pyramid medallions
 * - South (+Z) alley facade looking toward Hassani 16 & Hilly Tower: continuous 3-story recessed
 *   gallery of brown-railed balconies tucked under a continuous pitched red terracotta roof eave
 */
export class AlNahdaP531Building extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street31_al_nahda_p531',
    name: 'Al Nahda Building (P531) - Andalusian Residence',
    godotSlug: 'street31_al_nahda_p531',
    street: 'street31',
    category: 'building',
    summary:
      'True 1:1 G+3 warm cream-ochre Andalusian residence directly behind Hilly Tower featuring alternating terracotta-eave columned balcony bays and stepped pediment loggia towers, brown circular geometric railings in white frames, terracotta pyramid medallions, continuous recessed south-alley colonnade, segmental arch garage, and diamond-mesh ground grilles.',
    position: { x: -68.4, y: 0, z: -20.83 },
    rotationY: -6.5987,
    bounds: { x: 43.58, y: 16.4, z: 31.64 },
    focusCamera: { x: -102.0, y: 7.5, z: -26.0 },
    focusTarget: { x: -68.4, y: 7.2, z: -20.8 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES
    // =========================================================================
    const camelStuccoMat = ctx.signage.getOrCreate('p531_camel_ochre_stucco', {
      width: 256,
      height: 256,
      roughness: 0.85,
      metalness: 0.02,
      repeatX: 4,
      repeatY: 2,
      draw: (c, w, h) => {
        c.fillStyle = '#e3cfa7';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,248,230,0.12)' : 'rgba(138,112,72,0.10)';
          c.fillRect((i * 47) % w, (i * 31) % h, 4, 3);
        }
        c.fillStyle = 'rgba(138, 112, 76, 0.28)';
        for (let y = 0; y < h; y += 64) {
          c.fillRect(0, y, w, 3);
        }
      },
    });

    const circularRailMat = ctx.signage.getOrCreate('p531_andalusian_circle_rail', {
      width: 512,
      height: 128,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      roughness: 0.48,
      metalness: 0.24,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, 10);
        c.fillRect(0, h - 10, w, 10);
        c.fillRect(0, 0, 10, h);
        c.fillRect(w - 10, 0, 10, h);

        c.strokeStyle = '#7c2d12';
        c.lineWidth = 6;
        c.strokeRect(12, 12, w - 24, h - 24);
        const cells = 7;
        const cw = (w - 24) / cells;
        for (let i = 0; i < cells; i++) {
          const cx = 12 + (i + 0.5) * cw;
          const cy = h * 0.5;
          const r = Math.min(cw, h - 28) * 0.36;
          c.beginPath();
          c.moveTo(12 + i * cw, 12);
          c.lineTo(12 + i * cw, h - 12);
          c.stroke();
          c.beginPath();
          c.arc(cx, cy, r, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(cx - cw * 0.44, cy - h * 0.36);
          c.lineTo(cx + cw * 0.44, cy + h * 0.36);
          c.moveTo(cx + cw * 0.44, cy - h * 0.36);
          c.lineTo(cx - cw * 0.44, cy + h * 0.36);
          c.stroke();
        }
      },
    });

    const assemblyMat = ctx.signage.getOrCreate('p531_assembly_point', {
      width: 128,
      height: 160,
      draw: (c, w, h) => {
        c.fillStyle = '#15803d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.font = 'bold 26px sans-serif';
        c.fillText('↘ ↙', w / 2, 46);
        c.fillText('↗ ↖', w / 2, 80);
        c.font = 'bold 16px sans-serif';
        c.fillText('Assembly', w / 2, 116);
        c.fillText('Point', w / 2, 138);
      },
    });

    // =========================================================================
    // 2. TRUE 1:1 OSM GROUND PODIUM (43.5m x 31.5m, y = 0..4.0m)
    // =========================================================================
    const w = 43.5;
    const d = 31.5;
    const hw = w * 0.5; // 21.75
    const hd = d * 0.5; // 15.75
    const podH = 4.0;
    const fx = -hw; // West face overlooking Street 31

    this.addBox(ctx, group, w, podH, d, camelStuccoMat, 0, podH * 0.5, 0);
    this.addBox(ctx, group, w + 0.08, 0.24, d + 0.08, mats.curbstone, 0, 0.12, 0, false);

    // West (-X) Street 31 Ground Elevation
    this.addBox(ctx, group, 0.16, 2.55, 3.6, mats.louverDoor, fx - 0.04, 1.38, -13.0, false);
    // Wide segmental-arch garage entrance + striped boom barrier (z = -6.0)
    this.addBox(ctx, group, 3.0, 2.95, 5.2, mats.trioDarkGranite, fx + 1.3, 1.475, -6.0, false);
    this.addBoomGateZ(ctx, group, fx - 0.22, 1.05, -6.0, 4.4);
    this.addBox(ctx, group, 0.14, 0.65, 0.68, mats.barrierRed, fx - 0.06, 1.35, -2.2, false);

    // Diamond-mesh window between garage & lobby (z = -0.2)
    this.addBox(ctx, group, 0.18, 1.75, 1.65, mats.carGlass, fx - 0.02, 1.85, -0.2, false);
    this.addBox(ctx, group, 0.14, 1.8, 1.7, mats.mashrabiyaLattice, fx - 0.07, 1.85, -0.2, false);

    // Stepped recessed dark-glass main lobby (z = +3.6)
    this.addBox(ctx, group, 2.2, 3.3, 4.8, mats.trioDarkGranite, fx + 0.9, 1.7, 3.6, false);
    this.addBox(ctx, group, 0.14, 2.9, 3.9, mats.carGlass, fx + 0.14, 1.65, 3.6, false);
    this.addBox(ctx, group, 0.75, 0.22, 4.2, mats.curbstone, fx - 0.3, 0.11, 3.6, false);

    // South diamond-grid security ground windows + Assembly Point plaque
    for (const wz of [8.8, 12.4]) {
      this.addBox(ctx, group, 0.18, 1.65, 2.8, mats.carGlass, fx - 0.02, 1.85, wz, false);
      this.addBox(ctx, group, 0.14, 1.72, 2.86, mats.mashrabiyaLattice, fx - 0.07, 1.85, wz, false);
    }
    this.addPlane(ctx, group, 0.5, 0.64, assemblyMat, fx - 0.04, 1.9, 14.9, -Math.PI / 2);

    // South (+Z) Side Alley Podium (dark perimeter wall facing Hassani 16 boom-barrier driveway)
    this.addBox(ctx, group, w - 0.4, 3.2, 0.35, mats.p531TaupeStucco, 0, 1.6, hd + 0.05);

    // =========================================================================
    // 3. UPPER 3 STORIES (y = 4.0..14.6m): ALTERNATING COLUMNED & PEDIMENT BAYS
    // =========================================================================
    const upH = 10.6;
    this.addBox(ctx, group, w, upH, d, camelStuccoMat, 0, podH + upH * 0.5, 0);

    // Type A: Columned Terracotta-Eave Cantilevered Bays (z = -11.8, +11.6)
    // Features terracotta medallions + short white classical cylindrical columns on ALL 3 upper floors!
    for (const bz of [-11.8, 11.6]) {
      for (let f = 0; f < 3; f++) {
        const y = 5.6 + f * 3.45;
        this.addBox(ctx, group, 1.7, 0.92, 5.2, camelStuccoMat, fx - 0.55, y - 1.12, bz);
        this.addBox(ctx, group, 1.35, 1.05, 0.46, camelStuccoMat, fx - 0.4, y - 0.55, bz - 2.38);
        this.addBox(ctx, group, 1.35, 1.05, 0.46, camelStuccoMat, fx - 0.4, y - 0.55, bz + 2.38);
        // Terracotta square pyramid medallions on every floor's corner pilasters
        for (const mz of [bz - 2.38, bz + 2.38]) {
          this.addBox(ctx, group, 0.14, 0.36, 0.36, mats.starResTerracotta, fx - 1.12, y - 0.55, mz, false);
          // Crisp white cylindrical classical column on EVERY upper floor (1, 2, AND 3!)
          this.addCylinder(ctx, group, 0.17, 0.19, 2.05, mats.alNoorWhiteCladding, fx - 1.08, y + 0.65, mz, 12, true);
          this.addBox(ctx, group, 0.44, 0.2, 0.44, mats.alNoorWhiteCladding, fx - 1.08, y + 1.72, mz, false);
        }
        this.addPlane(ctx, group, 4.3, 0.96, circularRailMat, fx - 1.38, y - 0.32, bz, -Math.PI / 2);
        this.addBox(ctx, group, 0.18, 2.2, 3.7, mats.damasWindowGreen, fx + 0.02, y + 0.1, bz, false);
      }
      // Pitched terracotta roof eave crowning the columned bay
      const bayEave = new THREE.Mesh(
        ctx.geometries.box(2.1, 0.26, 5.7),
        mats.terracottaRoofTile,
      );
      bayEave.position.set(fx - 0.72, 15.15, bz);
      bayEave.rotation.z = 0.36;
      bayEave.castShadow = true;
      group.add(bayEave);
    }

    // Type B: Full-Height Recessed Loggia Pediment Tower Bays (z = -4.2, +3.8)
    // Solid cantilevered side piers framing deeply recessed brown-railed loggias + tall pediment crown
    for (const bz of [-4.2, 3.8]) {
      const bayD = 5.4;
      // Full-height cantilevered solid side piers
      this.addBox(ctx, group, 1.55, upH + 1.5, 0.65, camelStuccoMat, fx - 0.55, podH + (upH + 1.5) * 0.5, bz - bayD * 0.5 + 0.32);
      this.addBox(ctx, group, 1.55, upH + 1.5, 0.65, camelStuccoMat, fx - 0.55, podH + (upH + 1.5) * 0.5, bz + bayD * 0.5 - 0.32);
      // Recessed floor slabs + brown circular geometric railings
      for (let f = 0; f < 3; f++) {
        const y = 5.6 + f * 3.45;
        this.addBox(ctx, group, 1.55, 0.88, bayD, camelStuccoMat, fx - 0.55, y - 1.12, bz);
        this.addPlane(ctx, group, bayD - 1.35, 0.94, circularRailMat, fx - 1.24, y - 0.32, bz, -Math.PI / 2);
        this.addBox(ctx, group, 0.18, 2.2, bayD - 1.6, mats.damasWindowGreen, fx + 0.02, y + 0.1, bz, false);
      }
      // Tall stepped parapet pediment rising above the roof line with brown terracotta coping + 4 medallions
      this.addBox(ctx, group, 1.55, 1.65, bayD, camelStuccoMat, fx - 0.55, 15.35, bz);
      this.addBox(ctx, group, 1.68, 0.24, bayD + 0.2, mats.starResTerracotta, fx - 0.55, 16.22, bz, false);
      for (const mz of [bz - 1.8, bz - 0.6, bz + 0.6, bz + 1.8]) {
        this.addBox(ctx, group, 0.14, 0.32, 0.32, mats.starResTerracotta, fx - 1.34, 15.48, mz, false);
      }
    }

    // Recessed punched square bathroom/kitchen windows between bays (with round exhaust fans)
    for (let f = 0; f < 3; f++) {
      const y = 5.75 + f * 3.45;
      for (const wz of [-8.0, -0.2, 7.7]) {
        this.addBox(ctx, group, 0.16, 1.15, 1.1, mats.alGurgWindowBrown, fx - 0.04, y, wz, false);
        this.addCylinder(ctx, group, 0.18, 0.18, 0.12, mats.alNoorWhiteCladding, fx - 0.1, y + 0.2, wz, 10, false);
      }
    }

    // South (+Z) Side Alley Elevation (photo 21-58-32): Continuous recessed 3-story gallery
    // with regular cream piers, ornate brown circular railings, and continuous sloped terracotta eave
    const southColXs = [-18.5, -13.5, -8.5, -3.5, 1.5, 6.5, 11.5, 16.5];
    for (let i = 0; i < southColXs.length - 1; i++) {
      const bx = (southColXs[i] + southColXs[i + 1]) * 0.5;
      for (let f = 0; f < 3; f++) {
        const y = 5.6 + f * 3.45;
        this.addBox(ctx, group, 4.4, 2.2, 0.18, mats.damasWindowGreen, bx, y + 0.1, hd - 0.15, false);
        this.addBox(ctx, group, 4.95, 0.62, 0.45, camelStuccoMat, bx, y - 1.15, hd + 0.08);
        this.addPlane(ctx, group, 4.2, 0.92, circularRailMat, bx, y - 0.42, hd + 0.28, 0);
      }
    }
    for (const px of southColXs) {
      this.addBox(ctx, group, 0.58, upH, 0.52, camelStuccoMat, px, podH + upH * 0.5, hd + 0.08);
    }

    // North (-Z) and East (+X) punched side windows
    for (let f = 0; f < 3; f++) {
      const y = 5.6 + f * 3.45;
      for (const wx of [-15, -7.5, 0, 7.5, 15]) {
        this.addBox(ctx, group, 2.1, 1.45, 0.16, mats.alGurgWindowBrown, wx, y, -hd - 0.04, false);
      }
      for (const wz of [-10, -3.5, 3.5, 10]) {
        this.addBox(ctx, group, 0.16, 1.45, 2.1, mats.alGurgWindowBrown, hw + 0.04, y, wz, false);
      }
    }

    // =========================================================================
    // 4. TERRACOTTA BARREL-TILE PITCHED ROOF EAVES & CROWN (y = 14.6..16.2m)
    // =========================================================================
    this.addBox(ctx, group, w + 0.5, 0.52, d + 0.5, mats.alNoorWhiteCladding, -0.1, 14.85, 0.05);

    const southEave = new THREE.Mesh(
      ctx.geometries.box(w + 1.2, 0.28, 1.9),
      mats.terracottaRoofTile,
    );
    southEave.position.set(-0.1, 15.25, hd + 0.55);
    southEave.rotation.x = 0.36;
    southEave.castShadow = true;
    group.add(southEave);

    const northEave = new THREE.Mesh(
      ctx.geometries.box(w + 0.8, 0.24, 1.15),
      mats.terracottaRoofTile,
    );
    northEave.position.set(-0.1, 15.25, -hd - 0.18);
    northEave.rotation.x = -0.36;
    group.add(northEave);

    this.addBox(ctx, group, w + 0.4, 0.48, d + 0.4, mats.terracottaRoofTile, 0, 15.35, 0);
    this.addBox(ctx, group, w - 1.0, 0.14, d - 1.0, mats.rooftopConcrete, 0, 15.65, 0, false);
  }

  private addBoomGateZ(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    zCenter: number,
    length: number,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, zCenter);
    this.addBox(ctx, g, 0.26, 1.05, 0.26, ctx.mats.barrierRed, 0, -0.5, -length * 0.5 - 0.14, false);
    const segs = 6;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      this.addBox(
        ctx,
        g,
        0.09,
        0.1,
        segLen - 0.02,
        i % 2 === 0 ? ctx.mats.barrierRed : ctx.mats.barrierWhite,
        0,
        0,
        -length * 0.5 + (i + 0.5) * segLen,
        false,
      );
    }
    parent.add(g);
  }
}
