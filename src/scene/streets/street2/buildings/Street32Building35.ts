import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 35, 32 Street — Terracotta-Fin & Blue-Glass Spine Tower (OSM Way 377464288).
 * Located on the north side of 32 Street immediately west of Al Magrudy Residence and east of 33, 32 Street.
 *
 * Photo-matched architecture (Photos 3–6 & Capture18–Capture20):
 * - 13-story (G+12, ~44 m) residential tower on a banded maroon/terracotta-tile ground podium
 * - Wide flanking maroon-tiled compound walls: 8.4 m solid banded wall extending west toward #33's
 *   basement ramp + 4.8 m east utility wing with 3-panel crisp white louvered doors
 * - Deep recessed black-granite entrance lobby with 3 granite steps, left black-granite planter box,
 *   stainless-handled glass double doors, narrow right-hand vertical dark glass sidelight niche,
 *   wall-mounted red fire-hose reel cabinet, and blue #35 street address plaque
 * - Signature terracotta-orange architectural frame: bold diagonal swooping rib, 3rd–4th floor L-hood,
 *   6th-floor cantilevered horizontal slab, and curved crowning terracotta roof fin
 * - Tall central blue-green reflective glass curtain-wall spine + curved champagne-beige bay stack
 */
export class Street32Building35 extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street32_bldg_35_terracotta_fin',
    name: '35, 32 Street (Terracotta-Fin Tower)',
    godotSlug: 'street32_bldg_35_terracotta_fin',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 13-story tower at 35, 32 Street (Way 377464288) with banded maroon-tiled podium & wide flanking compound walls, recessed black-granite stepped lobby & planter, fire-hose cabinet, swooping terracotta diagonal frame & roof fin, blue-green glass spine, and curved champagne bay stack.',
    position: { x: 336.59, y: 0, z: 352.7 },
    rotationY: 0.2968,
    bounds: { x: 15.66, y: 44.8, z: 36.23 },
    focusCamera: { x: 348.0, y: 12.0, z: 396.0 },
    focusTarget: { x: 336.59, y: 19.0, z: 352.7 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 15.66;
    const d = 36.23;
    const podH = 4.6;
    const towerH = 38.6;
    const totalH = podH + towerH; // 43.2 m
    const hw = w * 0.5; // 7.83
    const hd = d * 0.5; // 18.115

    // Banded maroon/terracotta tile texture matching Capture18–20 podium & compound walls
    const bandedMaroonTileMat = ctx.signage.getOrCreate('street32_35_banded_maroon_tile_v1', {
      width: 256,
      height: 256,
      roughness: 0.52,
      metalness: 0.08,
      repeatX: 4,
      repeatY: 2,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6d352a';
        c.fillRect(0, 0, cw, ch);
        // Horizontal darker maroon-brown accent tile bands
        c.fillStyle = '#4e221a';
        for (const by of [28, 92, 156, 214]) {
          c.fillRect(0, by, cw, 16);
        }
        // Subtle ceramic tile grid lines
        c.strokeStyle = 'rgba(35, 14, 10, 0.28)';
        c.lineWidth = 2;
        for (let x = 0; x <= cw; x += 32) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
        for (let y = 0; y <= ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    // 1. Banded maroon-tile ground podium + extended West & East compound walls (Capture18 & Capture19!)
    this.addBox(ctx, group, w, podH, d, bandedMaroonTileMat, 0, podH * 0.5, 0);

    // Extended West (-X) solid banded maroon compound wall (~8.2 m wide, ~2.85 m tall, Capture18–20!)
    const westWallW = 8.2;
    this.addBox(ctx, group, westWallW, 2.85, 0.45, bandedMaroonTileMat, -(hw + westWallW * 0.5), 1.425, hd - 0.22);
    this.addBox(ctx, group, westWallW + 0.15, 0.14, 0.56, m.trioDarkGranite, -(hw + westWallW * 0.5), 2.9, hd - 0.22, false);
    // Side return wall along west property boundary
    this.addBox(ctx, group, 0.38, 2.75, d - 1.0, bandedMaroonTileMat, -(hw + westWallW - 0.19), 1.375, -0.3);

    // Extended East (+X) banded maroon utility wing (~4.6 m wide, 3.6 m tall) with 3-panel white louvered doors (Capture18!)
    const eastWallW = 4.6;
    const eastCx = hw + eastWallW * 0.5;
    this.addBox(ctx, group, eastWallW, 3.65, 3.2, bandedMaroonTileMat, eastCx, 1.825, hd - 1.6);
    this.addBox(ctx, group, 2.55, 2.45, 0.18, m.louverDoor, eastCx + 0.2, 1.25, hd + 0.04, false);
    this.addSphere(ctx, group, 0.13, m.lampEmissive, eastCx + 0.2, 2.82, hd + 0.1, 8, 6);

    // 2. Deep Recessed Black-Granite Entrance Lobby, Planter, 3 Steps & Sidelight Niche (Capture18!)
    // Outer black-granite portal surround
    this.addBox(ctx, group, 5.8, 3.65, 0.55, m.trioDarkGranite, 0.4, 1.825, hd - 0.15);
    // Recessed dark vestibule back wall & glazed entrance doors
    this.addBox(ctx, group, 3.6, 3.15, 0.9, m.darkSteel, 0.05, 1.65, hd - 0.45);
    this.addBox(ctx, group, 2.35, 2.65, 0.16, m.alNoorCobaltGlass, 0.35, 1.72, hd - 0.32, false);
    // Chrome door frame & push handles
    this.addBox(ctx, group, 2.42, 0.08, 0.2, m.chromeTrim, 0.35, 2.45, hd - 0.28, false);
    this.addBox(ctx, group, 0.08, 2.68, 0.2, m.chromeTrim, 0.35, 1.72, hd - 0.28, false);
    // 3 stepped black-granite entrance stairs
    for (let s = 0; s < 3; s++) {
      this.addBox(ctx, group, 2.5, 0.14, 0.32 * (3 - s), m.trioDarkGranite, 0.35, 0.07 + s * 0.14, hd - 0.02 - s * 0.14, false);
    }
    // Left black-granite lobby planter box with green shrub (Capture18!)
    this.addBox(ctx, group, 1.25, 0.68, 0.72, m.trioDarkGranite, -1.52, 0.34, hd + 0.05);
    this.addSphere(ctx, group, 0.32, m.parkEpdmGreen, -1.52, 0.82, hd + 0.05, 8, 6);
    // Narrow right-hand vertical dark glass sidelight niche + blue #35 plaque (Capture18!)
    this.addBox(ctx, group, 0.68, 3.15, 0.24, m.alNoorCobaltGlass, 2.65, 1.6, hd + 0.04, false);
    this.addBox(ctx, group, 0.28, 0.22, 0.08, m.rtaSign, 1.98, 1.92, hd + 0.14, false);
    // Recessed red-trimmed fire breeching cabinet left of lobby (Capture18!)
    this.addBox(ctx, group, 0.56, 0.44, 0.12, m.alGurgRoseTerracotta, -3.35, 1.18, hd + 0.04, false);
    this.addBox(ctx, group, 0.42, 0.3, 0.14, m.barrierRed, -3.35, 1.18, hd + 0.06, false);

    // Interlocking brick forecourt sidewalk apron
    this.addBox(ctx, group, w + westWallW + eastWallW, 0.12, 2.4, m.brickSidewalk, (eastWallW - westWallW) * 0.5, 0.06, hd + 1.2, false);

    // 3. Main 12-story warm beige/sandstone residential core
    this.addBox(ctx, group, w - 0.6, towerH, d - 1.6, m.jawaherSandStucco, 0, podH + towerH * 0.5, -0.5);

    // 4. Signature central blue-green reflective glass curtain-wall spine (+Z facade, Photos 4 & 6)
    this.addBox(ctx, group, 3.6, towerH + 0.6, 0.65, m.emeraldRibbonGlass, 0.4, podH + towerH * 0.5 + 0.2, hd - 0.85);
    for (const mx of [-0.8, 0.4, 1.6]) {
      this.addBox(ctx, group, 0.08, towerH + 0.4, 0.72, m.trioAluminum, mx, podH + towerH * 0.5 + 0.2, hd - 0.82, false);
    }

    // 5. Left curved champagne-beige ACP tiled bay-window column (Photo 4 & Capture18)
    this.addCylinder(ctx, group, 1.55, 1.55, towerH, m.p557SandBeige, -2.0, podH + towerH * 0.5, hd - 0.75, 12);

    // 6. Iconic Terracotta-Orange Architectural Frame, Diagonal Rib & Curved Crown Fins
    this.addBox(ctx, group, 1.15, towerH + 1.6, 1.6, m.starResTerracotta, -(hw - 0.45), podH + towerH * 0.5 + 0.8, hd - 0.6);
    this.addBox(ctx, group, w + 0.4, 1.35, 1.8, m.starResTerracotta, 0, podH + 0.65, hd - 0.3);

    const diagBeam = new THREE.Mesh(ctx.geometries.box(1.1, 13.5, 1.45), m.starResTerracotta);
    diagBeam.position.set(1.9, podH + 6.4, hd - 0.25);
    diagBeam.rotation.z = -0.24;
    diagBeam.castShadow = true;
    diagBeam.receiveShadow = true;
    group.add(diagBeam);

    this.addBox(ctx, group, 5.2, 1.15, 1.7, m.starResTerracotta, 4.9, podH + 12.6, hd - 0.2);
    this.addBox(ctx, group, 6.8, 1.1, 2.2, m.starResTerracotta, 3.8, podH + 19.2, hd - 0.1);

    const upperFin = new THREE.Mesh(ctx.geometries.box(0.95, 18.5, 1.5), m.starResTerracotta);
    upperFin.position.set(3.1, podH + 30.8, hd - 0.35);
    upperFin.rotation.z = 0.18;
    upperFin.castShadow = true;
    upperFin.receiveShadow = true;
    group.add(upperFin);

    // 7. Stacked cantilevered cream & glass balconies on Left & Right columns (12 floors)
    for (let fl = 0; fl < 12; fl++) {
      const fy = podH + 2.2 + fl * 3.15;
      this.addBox(ctx, group, 4.4, 0.32, 1.65, m.p557SandBeige, -5.2, fy - 0.85, hd - 0.15);
      this.addBox(ctx, group, 4.3, 0.92, 0.1, m.alNoorTealBalconyGlass, -5.2, fy - 0.25, hd + 0.62, false);
      this.addBox(ctx, group, 1.65, 1.55, 0.25, m.alNoorCobaltGlass, -2.0, fy, hd + 0.72, false);

      this.addBox(ctx, group, 4.6, 0.32, 1.65, m.p557SandBeige, 5.2, fy - 0.85, hd - 0.15);
      this.addBox(ctx, group, 4.5, 0.92, 0.1, m.alNoorTealBalconyGlass, 5.2, fy - 0.25, hd + 0.62, false);

      for (let wz = -13.0; wz <= 13.0; wz += 5.2) {
        this.addBox(ctx, group, 0.24, 1.55, 2.0, m.alNoorCobaltGlass, -(hw - 0.22), fy, wz, false);
        this.addBox(ctx, group, 0.24, 1.55, 2.0, m.alNoorCobaltGlass, hw - 0.22, fy, wz, false);
      }
    }

    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 0.45, towerH, 1.25, m.starResTerracotta, side * (hw - 0.2), podH + towerH * 0.5, 3.0);
      this.addBox(ctx, group, 0.45, towerH, 1.25, m.starResTerracotta, side * (hw - 0.2), podH + towerH * 0.5, -14.5);
    }

    // =========================================================================
    // 8. REAR (-Z, FACING OPEN SANDY LOT — PHOTO C FAR LEFT & PHOTO A FAR RIGHT!)
    // =========================================================================
    const rearZ = -(hd - 0.3);
    // Warm terracotta-apricot rear cladding panel over the -Z face
    this.addBox(ctx, group, w - 0.4, towerH, 0.45, m.hassaniSalmonStucco, 0, podH + towerH * 0.5, rearZ + 0.25, true);

    // Sweeping curved/diagonal dark-teal reflective glass wave ribbon rising up the East-left side of -Z (Photo C!)
    for (let fl = 0; fl < 12; fl++) {
      const fy = podH + 1.8 + fl * 3.15;
      const t = fl / 11;
      // Graceful S-curve shifting smoothly from left-of-center at bottom to outer-left near top
      const waveX = 1.6 + Math.sin(t * Math.PI * 0.85) * 2.55;
      const waveW = 3.2 - t * 0.45;
      this.addBox(ctx, group, waveW, 3.05, 0.65, m.emeraldRibbonGlass, waveX, fy, rearZ - 0.14, false);
      // Horizontal dark teal transom mullion
      this.addBox(ctx, group, waveW + 0.12, 0.16, 0.72, m.darkSteel, waveX, fy - 1.48, rearZ - 0.16, false);
      // Thick sweeping terracotta-apricot outer arch fin hugging the curved glass wave!
      this.addBox(ctx, group, 1.15, 3.35, 1.15, m.starResTerracotta, waveX + waveW * 0.5 + 0.52, fy + 0.1, rearZ - 0.35, true);

      // Right-hand (-X when viewing from North!) stacked recessed sandstone-tan balconies & dark windows
      this.addBox(ctx, group, 5.2, 0.34, 1.35, m.p557SandBeige, -3.6, fy - 0.92, rearZ - 0.58, true);
      this.addBox(ctx, group, 5.0, 0.82, 0.16, m.hassaniSalmonStucco, -3.6, fy - 0.35, rearZ - 1.18, false);
      this.addBox(ctx, group, 4.2, 1.75, 0.22, m.alNoorCobaltGlass, -3.6, fy + 0.2, rearZ - 0.04, false);
      // Outer right-hand vertical framing pier
      this.addBox(ctx, group, 1.1, 3.2, 0.95, m.starResTerracotta, -(hw - 0.5), fy, rearZ - 0.32, false);
    }

    // Iconic angled canted terracotta roof crest peaking above the sweeping wave glass (Photo C far left!)
    const crestBeam = new THREE.Mesh(ctx.geometries.box(w + 0.8, 1.35, 1.65), m.starResTerracotta);
    crestBeam.position.set(0.4, totalH + 1.05, rearZ - 0.35);
    crestBeam.rotation.z = 0.14;
    crestBeam.castShadow = true;
    group.add(crestBeam);

    // Low crisp white perimeter compound wall along sandy lot boundary (Photo C bottom!)
    this.addBox(ctx, group, w + 4.2, 2.25, 0.38, m.alNoorWhiteCladding, 0, 1.125, -hd - 0.2, true);

    this.addBox(ctx, group, 9.5, 1.6, 14.0, m.rooftopConcrete, 0, totalH + 0.8, -3.0, false);
  }
}
