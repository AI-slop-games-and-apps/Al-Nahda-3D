import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 29, 32 Street — Cream & Twin Blue-Glass Columns Tower.
 * Positioned on the north side of 32 Street directly between Mirage Tower (east) and Danat Al Nahda (west).
 *
 * Photo-matched architecture (Capture2–5, Capture13, Capture24–26):
 * - 13-story (G+12, ~43.6 m) warm cream/ivory ACP tiled tower on a dark charcoal/black granite podium
 * - Detailed ground-floor podium & twin dark-granite parking portals (Capture24–26!):
 *   - Monumental symmetrical East & West dark-granite archway portals framing the IN/OUT basement ramps,
 *     each equipped with a red/orange boom-barrier pedestal, red/white striped barrier arm, and ramp rails
 *   - Central recessed granite entrance hall with 4 granite stairs & stainless handrails beneath a
 *     bullnose-curved champagne-beige ACP entrance canopy
 *   - Right pier natural wood-grain double utility door flanked by cream vertical louvers + blue #29 plaque
 *   - Left pier twin stainless fire-breeching cabinets + RTA Paid Parking Zone 241C signpost
 * - Twin full-height blue-green glass columns crowned by 3 stacked oval porthole cutouts
 * - Staggered central cream box balconies + tall arched side stairwell glass slits
 */
export class Street32Building29 extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street32_bldg_29_twin_glass',
    name: '29, 32 Street (Twin Glass Columns Tower)',
    godotSlug: 'street32_bldg_29_twin_glass',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 13-story cream ACP tower at 29, 32 Street with dark granite ground podium, symmetrical east/west dark-granite basement parking portals & boom barriers, stepped granite lobby with stainless handrails, wood-and-louver service door, curved champagne canopy, and twin blue-green glass columns.',
    position: { x: 254.0, y: 0, z: 364.2 },
    rotationY: 0.145,
    bounds: { x: 14.2, y: 44.2, z: 42.0 },
    focusCamera: { x: 262.0, y: 12.0, z: 408.0 },
    focusTarget: { x: 254.0, y: 18.0, z: 364.2 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 14.2;
    const d = 42.0;
    const podH = 4.6;
    const towerH = 38.2;
    const totalH = podH + towerH; // 42.8 m
    const hw = w * 0.5; // 7.1
    const hd = d * 0.5; // 21.0

    // 1. Dark charcoal/black granite ground podium +Detailed Recessed Lobby (Capture25!)
    this.addBox(ctx, group, w, podH, d, m.trioDarkGranite, 0, podH * 0.5, 0);

    // Central recessed lobby vestibule, glass doors, 4 granite steps & stainless-steel handrails
    this.addBox(ctx, group, 4.4, 3.6, 1.3, m.darkSteel, 0, 1.8, hd - 0.55);
    this.addBox(ctx, group, 2.8, 3.0, 0.2, m.alNoorCobaltGlass, 0, 1.85, hd - 0.95, false);
    this.addBox(ctx, group, 2.88, 0.08, 0.24, m.chromeTrim, 0, 2.45, hd - 0.92, false);
    for (let s = 0; s < 4; s++) {
      this.addBox(ctx, group, 4.2, 0.13, 0.32 * (4 - s), m.parkGreyPaver, 0, 0.065 + s * 0.13, hd + 0.05 - s * 0.16, false);
    }
    // Brushed stainless-steel handrails on left, center, and right of lobby stairs (Capture25!)
    for (const rx of [-1.75, -0.35, 1.75]) {
      this.addBox(ctx, group, 0.05, 0.85, 0.95, m.chromeTrim, rx, 0.65, hd - 0.25, false);
    }

    // Bullnose-curved champagne-beige ACP entrance canopy overhanging the lobby (Capture25!)
    this.addBox(ctx, group, 5.6, 1.05, 1.85, m.p557SandBeige, 0, podH + 0.25, hd + 0.45);
    const bullnose = new THREE.Mesh(ctx.geometries.cylinder(0.52, 0.52, 5.6, 14), m.p557SandBeige);
    bullnose.rotation.z = Math.PI / 2;
    bullnose.position.set(0, podH + 0.25, hd + 1.35);
    group.add(bullnose);

    // Right ground pier: natural wood-grain double utility door flanked by cream louvers + blue #29 plaque (Capture24 & 25!)
    this.addBox(ctx, group, 2.45, 2.65, 0.16, m.louverDoor, 4.75, 1.35, hd + 0.05, false);
    this.addBox(ctx, group, 1.35, 2.45, 0.2, m.palmTeakWood, 4.75, 1.25, hd + 0.07, false);
    this.addBox(ctx, group, 0.28, 0.22, 0.06, m.rtaSign, 2.55, 1.95, hd + 0.06, false);

    // Left ground pier: twin stainless fire-breeching cabinets (Capture25!)
    this.addBox(ctx, group, 0.65, 0.55, 0.12, m.chromeTrim, -4.95, 1.25, hd + 0.05, false);
    this.addBox(ctx, group, 0.65, 0.55, 0.12, m.chromeTrim, -4.15, 1.25, hd + 0.05, false);

    // 2. Symmetrical East (+X) & West (-X) Monumental Dark-Granite Basement Ramp Portals & Boom Barriers (Capture24–26!)
    // East portal (4.1 m wide, Capture24) & West portal (2.3 m wide, Capture26) sized cleanly to exact parcel boundaries
    for (const [side, portalW] of [
      [1, 4.1],
      [-1, 2.35],
    ] as const) {
      const outerX = side * (hw + portalW);
      const midX = side * (hw + portalW * 0.5);
      const portalZ = hd - 1.4;

      // Dark-granite flat lintel beam & outer vertical pier (flared top cap matching Capture24 & 26!)
      this.addBox(ctx, group, portalW + 0.35, 1.05, 1.25, m.trioDarkGranite, midX, 3.85, portalZ);
      this.addBox(ctx, group, 0.55, 4.35, 1.25, m.trioDarkGranite, outerX - side * 0.25, 2.175, portalZ);
      // Driveway apron, sunken basement ramp walls & dark basement mouth behind portal
      this.addBox(ctx, group, portalW - 0.3, 0.08, 9.0, m.parkGreyPaver, midX, 0.04, hd - 2.5, false);
      this.addBox(ctx, group, portalW - 0.4, 2.4, 1.2, m.darkSteel, midX, 1.2, hd - 10.5, false);
      // Red/orange boom-barrier box & red-and-white horizontal barrier arm inside each portal!
      this.addBox(ctx, group, 0.32, 1.05, 0.32, m.barrierRed, side * (hw + 0.45), 0.525, portalZ - 0.4);
      this.addBox(ctx, group, portalW - 0.7, 0.1, 0.08, m.barrierWhite, midX + side * 0.1, 0.92, portalZ - 0.4, false);
    }

    // Brick pedestrian island in front of lobby + RTA P 241C signpost (Capture25)
    this.addBox(ctx, group, w + 0.4, 0.14, 2.2, m.brickSidewalk, 0, 0.07, hd + 1.1, false);
    const rtaPost = ctx.furniture.createRtaParkingPost();
    rtaPost.position.set(-5.8, 0.14, hd + 1.85);
    group.add(rtaPost);

    // 3. Main 12-story warm cream/ivory ACP tiled tower massing
    this.addBox(ctx, group, w - 0.5, towerH, d - 1.2, m.damasIvoryStucco, 0, podH + towerH * 0.5, -0.3);
    this.addBox(ctx, group, w, 1.4, d - 0.8, m.damasIvoryStucco, 0, totalH + 0.7, -0.3);
    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 3.6, 1.2, 1.4, m.alNoorWhiteCladding, side * 4.8, totalH + 1.4, hd - 0.8);
    }

    // 4. Front (+Z, facing 32 St): Twin full-height vertical blue-green reflective glass columns
    const frontFz = hd - 0.72;
    for (const side of [-1, 1]) {
      const gx = side * 4.85;
      this.addBox(ctx, group, 2.55, towerH - 3.6, 0.38, m.emeraldRibbonGlass, gx, podH + (towerH - 3.6) * 0.5 + 0.3, frontFz, false);
      this.addBox(ctx, group, 0.65, towerH + 0.8, 0.52, m.alNoorWhiteCladding, gx - 1.55, podH + towerH * 0.5 + 0.4, frontFz);
      this.addBox(ctx, group, 0.65, towerH + 0.8, 0.52, m.alNoorWhiteCladding, gx + 1.55, podH + towerH * 0.5 + 0.4, frontFz);
      for (let p = 0; p < 3; p++) {
        this.addBox(ctx, group, 1.55, 0.52, 0.28, m.trioDarkGranite, gx, totalH - 2.6 + p * 0.95, frontFz + 0.08, false);
      }
    }

    // 5. Front (+Z) alternating cantilevered cream box balconies + East/West side windows
    for (let fl = 0; fl < 12; fl++) {
      const fy = podH + 2.0 + fl * 3.12;
      const offsetX = fl % 2 === 0 ? -0.95 : 0.95;
      this.addBox(ctx, group, 4.1, 0.95, 1.65, m.damasIvoryStucco, offsetX, fy - 0.45, hd - 0.15);
      this.addBox(ctx, group, 4.0, 0.52, 0.08, m.alNoorTealBalconyGlass, offsetX, fy + 0.25, hd + 0.64, false);
      this.addBox(ctx, group, 5.2, 1.85, 0.2, m.alNoorCobaltGlass, 0, fy + 0.2, hd - 0.92, false);

      for (const side of [-1, 1]) {
        const sx = side * (hw - 0.18);
        for (const wz of [-15.0, -10.5, -6.0, 6.0, 10.5, 15.0]) {
          this.addBox(ctx, group, 0.22, 1.55, 1.65, m.alGurgWindowBrown, sx, fy, wz, false);
        }
      }
    }

    // 6. Photo-matched Rear (-Z, North sandy-lot) elevation of 29, 32 St (tallest of the 5 towers):
    // Main tower rear wall plane sits at z = -0.3 - (d - 1.2)/2 = -20.70 = -(hd - 0.3).
    // Place the central recessed sapphire-blue glass vertical spine, semicircular cream arched hood,
    // flanking dark-blue balcony stacks, and framing piers cleanly on the exterior of z = -20.70!
    const backFaceZ = -(hd - 0.3); // -20.70
    const spineH = towerH - 2.2;

    // Central sapphire-blue reflective glass vertical spine framed by warm tan/cream piers
    this.addBox(ctx, group, 3.3, spineH, 0.28, m.alNoorCobaltGlass, 0, podH + spineH * 0.5, backFaceZ - 0.14, false);
    for (const mx of [-1.08, 0, 1.08]) {
      this.addBox(ctx, group, 0.1, spineH, 0.34, m.trioAluminum, mx, podH + spineH * 0.5, backFaceZ - 0.16, false);
    }
    for (const side of [-1, 1] as const) {
      this.addBox(ctx, group, 0.92, towerH + 1.3, 0.62, m.p557SandBeige, side * 2.1, podH + (towerH + 1.3) * 0.5, backFaceZ - 0.22);
      this.addBox(ctx, group, 1.15, towerH + 1.3, 0.62, m.damasIvoryStucco, side * (hw - 0.55), podH + (towerH + 1.3) * 0.5, backFaceZ - 0.22);
    }

    // Graceful semicircular cream arched hood crowning the central sapphire-blue glass spine
    const archCenterY = podH + spineH - 0.15;
    const archHoodOuter = new THREE.Mesh(ctx.geometries.cylinder(2.45, 2.45, 0.66, 20), m.damasIvoryStucco);
    archHoodOuter.rotation.x = Math.PI / 2;
    archHoodOuter.position.set(0, archCenterY, backFaceZ - 0.22);
    group.add(archHoodOuter);

    const archGlassTop = new THREE.Mesh(ctx.geometries.cylinder(1.65, 1.65, 0.74, 20), m.alNoorCobaltGlass);
    archGlassTop.rotation.x = Math.PI / 2;
    archGlassTop.position.set(0, archCenterY, backFaceZ - 0.22);
    group.add(archGlassTop);

    // 12 floors of recessed dark-blue flanking balconies + horizontal mullions on the central spine
    for (let fl = 0; fl < 12; fl++) {
      const fy = podH + 1.7 + fl * 3.1;
      // Horizontal cream mullion band across central blue spine
      if (fy < archCenterY - 0.55) {
        this.addBox(ctx, group, 3.4, 0.28, 0.38, m.damasIvoryStucco, 0, fy - 1.15, backFaceZ - 0.18, false);
      }
      // Symmetrical recessed flanking dark-blue balcony columns (left & right of central spine)
      for (const side of [-1, 1] as const) {
        const bx = side * 4.55;
        this.addBox(ctx, group, 3.35, 1.98, 0.24, m.trioDarkGranite, bx, fy + 0.12, backFaceZ - 0.1, false);
        this.addBox(ctx, group, 3.0, 1.68, 0.18, m.alNoorCobaltGlass, bx, fy + 0.15, backFaceZ - 0.16, false);
        this.addBox(ctx, group, 3.65, 0.78, 0.74, m.damasIvoryStucco, bx, fy - 0.92, backFaceZ - 0.32);
        this.addBox(ctx, group, 3.5, 0.34, 0.08, m.alNoorCobaltGlass, bx, fy - 0.34, backFaceZ - 0.66, false);
      }
    }

    // Tall stepped cream-and-sandstone rooftop penthouse rising prominently above neighbors (+4.4 m)
    this.addBox(ctx, group, w - 0.15, 0.75, 0.85, m.p557SandBeige, 0, totalH + 1.48, backFaceZ - 0.22, false);
    this.addBox(ctx, group, 9.8, 2.75, 13.0, m.damasIvoryStucco, 0, totalH + 2.55, -(hd - 6.8));
    this.addBox(ctx, group, 5.8, 1.85, 8.2, m.p557SandBeige, 1.1, totalH + 4.7, -(hd - 6.2));
    this.addBox(ctx, group, 10.0, 0.38, 13.2, m.alNoorWhiteCladding, 0, totalH + 3.98, -(hd - 6.8), false);
    // Recessed dark penthouse ventilation louvers facing the sandy lot
    for (const lx of [-2.4, 0, 2.4]) {
      this.addBox(ctx, group, 1.4, 1.15, 0.2, m.trioDarkGranite, lx, totalH + 2.65, -(hd - 0.25), false);
    }

    // Continuous crisp white concrete rear perimeter compound wall along sandy lot
    const rearWallZ = -(hd + 0.65);
    this.addBox(ctx, group, w + 6.4, 2.25, 0.28, m.alNoorWhiteCladding, 0.8, 1.125, rearWallZ);
    this.addBox(ctx, group, w + 6.6, 0.16, 0.38, m.damasIvoryStucco, 0.8, 2.32, rearWallZ, false);
    for (let px = -hw - 1.6; px <= hw + 3.2; px += 4.2) {
      this.addBox(ctx, group, 0.36, 2.48, 0.4, m.alNoorWhiteCladding, px, 1.24, rearWallZ, false);
    }

    // Tall vertical arched dark-blue glass stairwell slit on East & West side walls
    for (const side of [-1, 1]) {
      const sx = side * (hw - 0.16);
      this.addBox(ctx, group, 0.32, towerH - 2.0, 2.35, m.alNoorCobaltGlass, sx, podH + (towerH - 2.0) * 0.5, 0, false);
      this.addBox(ctx, group, 0.42, towerH - 1.5, 0.35, m.alNoorWhiteCladding, sx, podH + (towerH - 1.5) * 0.5, -1.35);
      this.addBox(ctx, group, 0.42, towerH - 1.5, 0.35, m.alNoorWhiteCladding, sx, podH + (towerH - 1.5) * 0.5, 1.35);
    }

    this.addBox(ctx, group, 8.0, 1.6, 15.0, m.rooftopConcrete, 0, totalH + 0.8, 4.0, false);
  }
}
