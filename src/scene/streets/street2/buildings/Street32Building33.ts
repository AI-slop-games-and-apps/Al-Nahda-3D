import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 33, 32 Street — Silver-White Curved-Front ACP Tower (OSM Way 377464184).
 * Located on the north side of 32 Street directly between 35, 32 Street (east) and Mirage Tower (west).
 *
 * Photo-matched architecture (Photos 7–8 & Capture20–Capture22):
 * - 13-story (G+12, ~43.5 m) sleek modern tower clad in crisp silver-white / pearl-grey ACP panels
 * - Pronounced curved convex central bay with wide curved horizontal dark teal-blue ribbon windows
 * - Flanking left & right stacks of cantilevered silver-white ACP box balconies with glass balustrades
 * - Detailed ground-floor cream podium recessed beneath the cantilevered upper ACP massing:
 *   - Twin gleaming cylindrical brushed-chrome columns framing the black-granite glass entrance lobby
 *   - "ASPEN REAL ESTATE — TO-LET 050 497 2447" signboard + stainless fire-inlet box on the left pier
 *   - Wide 4-panel white louvered transformer doors + blue #33 plaque & blue directional disk on the right
 *   - Black-and-white painted curb threshold along the brick lobby apron
 *   - Flanking East & West gated service driveways with red/white boom-barrier pedestals, mesh gates,
 *     sunken basement ramp parapet wall, and parked white commuter vans
 */
export class Street32Building33 extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street32_bldg_33_silver_curve',
    name: '33, 32 Street (Silver Curved Tower)',
    godotSlug: 'street32_bldg_33_silver_curve',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 13-story silver-white ACP tower at 33, 32 Street (Way 377464184) with convex curved ribbon-window bay, cantilevered ACP box balconies, twin cylindrical chrome lobby pillars, TO-LET signage, 4-panel louvered doors, black-white curb apron, and gated east/west barrier driveways.',
    position: { x: 306.75, y: 0, z: 355.26 },
    rotationY: 0.2827,
    bounds: { x: 14.15, y: 44.2, z: 43.47 },
    focusCamera: { x: 318.0, y: 12.0, z: 400.0 },
    focusTarget: { x: 306.75, y: 19.0, z: 355.26 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 14.15;
    const d = 43.47;
    const podH = 4.2;
    const towerH = 38.4;
    const totalH = podH + towerH; // 42.6 m
    const hw = w * 0.5; // 7.075
    const hd = d * 0.5; // 21.735

    // 1. Warm cream/sandstone recessed ground-floor podium (cantilevered over by upper ACP slab, Capture21!)
    this.addBox(ctx, group, w - 1.5, podH, d - 1.8, m.damasIvoryStucco, 0, podH * 0.5, -0.5);
    // Side ground-floor ventilation louver grilles visible along East & West driveways (Capture20 & Capture21)
    for (const side of [-1, 1]) {
      for (const lz of [14.5, 9.5, 4.5]) {
        this.addBox(ctx, group, 0.16, 1.85, 3.2, m.louverDoor, side * ((w - 1.5) * 0.5 + 0.04), 2.1, lz, false);
      }
    }

    // 2. Signature Twin Cylindrical Brushed-Chrome Columns & Black-Granite Lobby Portal (Capture21!)
    const lobbyZ = hd - 1.38;
    this.addBox(ctx, group, 3.9, 3.65, 0.35, m.trioDarkGranite, -1.65, 1.825, lobbyZ);
    this.addBox(ctx, group, 2.2, 3.15, 0.25, m.alNoorCobaltGlass, -1.65, 1.65, lobbyZ + 0.08, false);
    // Twin gleaming cylindrical stainless-steel / chrome pillars flanking the glass entrance!
    this.addCylinder(ctx, group, 0.32, 0.32, 3.55, m.chromeTrim, -2.75, 1.78, lobbyZ + 0.28, 16);
    this.addCylinder(ctx, group, 0.32, 0.32, 3.55, m.chromeTrim, -0.55, 1.78, lobbyZ + 0.28, 16);

    // Left pier: "ASPEN — TO-LET 050 497 2447" signboard + recessed metal fire-inlet cabinet (Capture21!)
    const toLetSignMat = ctx.signage.getOrCreate('street32_33_to_let_sign_v1', {
      width: 256,
      height: 256,
      roughness: 0.4,
      metalness: 0.05,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#475569';
        c.font = '700 22px sans-serif';
        c.textAlign = 'center';
        c.fillText('ASPEN REAL ESTATE', cw * 0.5, 48);
        c.fillStyle = '#b91c1c';
        c.font = '900 54px sans-serif';
        c.fillText('TO-LET', cw * 0.5, 122);
        c.fillStyle = '#1e293b';
        c.font = '700 22px sans-serif';
        c.fillText('CONTACT', cw * 0.5, 168);
        c.font = '800 30px sans-serif';
        c.fillText('050 497 2447', cw * 0.5, 210);
      },
    });
    this.addPlane(ctx, group, 1.35, 1.35, toLetSignMat, -4.75, 2.35, lobbyZ + 0.06, 0);
    this.addBox(ctx, group, 0.72, 0.62, 0.12, m.darkSteel, -4.75, 1.15, lobbyZ + 0.05, false);

    // Right pier: wide 4-panel white louvered transformer doors + blue #33 plaque & blue arrow disk (Capture21!)
    this.addBox(ctx, group, 3.35, 2.75, 0.18, m.louverDoor, 2.85, 1.38, lobbyZ + 0.05, false);
    this.addBox(ctx, group, 0.28, 0.22, 0.06, m.rtaSign, 0.55, 2.05, lobbyZ + 0.08, false);
    this.addCylinder(ctx, group, 0.24, 0.24, 0.06, m.rtaSign, 5.45, 1.35, lobbyZ + 0.06, 12, false);

    // Raised red-brick lobby threshold edged with black-and-white painted curb blocks (Capture21!)
    this.addBox(ctx, group, w - 0.4, 0.16, 2.1, m.brickSidewalk, 0, 0.08, hd - 0.25, false);
    this.addBox(ctx, group, w - 0.2, 0.18, 0.22, m.blackWhiteCurb, 0, 0.09, hd + 0.82, false);
    // RTA Paid Parking Zone 241C post & delivery bike at front-left corner (Capture21)
    const rtaPost = ctx.furniture.createRtaParkingPost();
    rtaPost.position.set(-5.8, 0.16, hd + 0.55);
    group.add(rtaPost);

    // 3. Flanking East (+X) & West (-X) Gated Driveways, Boom Barriers & Parked White Vans (Capture20–22!)
    for (const side of [-1, 1] as const) {
      const driveX = side * (hw + 2.4);
      // Asphalt/paver driveway strip
      this.addBox(ctx, group, 4.6, 0.08, d - 2.0, m.parkGreyPaver, driveX, 0.04, -0.5, false);
      // Red/orange automatic boom-barrier pedestal + vertical/horizontal barrier arm + low metal mesh gate
      this.addBox(ctx, group, 0.36, 1.05, 0.36, m.barrierRed, side * (hw + 0.65), 0.525, hd - 2.2);
      this.addBox(ctx, group, 2.6, 0.1, 0.08, m.barrierWhite, driveX - side * 0.3, 0.92, hd - 2.2, false);
      this.addBox(ctx, group, 2.8, 0.85, 0.12, m.podiumMeshGrille, driveX + side * 0.2, 0.45, hd - 1.75, false);
      // Outer cream driveway boundary wall
      this.addBox(ctx, group, 0.32, 2.35, d - 3.5, m.damasIvoryStucco, side * (hw + 4.55), 1.175, -1.2);
      // Parked white Toyota HiAce commuter van inside each side driveway (matching Capture21 & Capture22!)
      const van = ctx.vehicles.createHiAceVan();
      van.position.set(driveX, 0.08, hd - 6.8);
      group.add(van);
    }

    // 4. Main 12-story sleek silver-white ACP clad residential slab
    this.addBox(ctx, group, w - 0.4, towerH, d - 1.6, m.silverCompositeGrid, 0, podH + towerH * 0.5, -0.6);
    this.addBox(ctx, group, w - 0.2, 0.8, d - 1.4, m.whiteCompositeGrid, 0, totalH + 0.4, -0.6, false);

    // 5. Signature convex curved central ACP bay on +Z (32 St) facade
    this.addCylinder(ctx, group, 3.45, 3.45, towerH + 0.8, m.whiteCompositeGrid, 0, podH + towerH * 0.5 + 0.4, hd - 2.35, 16);

    // 6. 12 floors of wide curved dark teal-blue ribbon windows + flanking cantilevered silver ACP box balconies
    for (let fl = 0; fl < 12; fl++) {
      const fy = podH + 1.9 + fl * 3.15;
      this.addCylinder(ctx, group, 3.54, 3.54, 1.45, m.alNoorCobaltGlass, 0, fy, hd - 2.35, 16, false);

      for (const side of [-1, 1]) {
        const bx = side * 4.85;
        this.addBox(ctx, group, 3.85, 1.15, 1.85, m.whiteCompositeGrid, bx, fy - 0.65, hd - 0.15);
        this.addBox(ctx, group, 3.8, 0.55, 0.08, m.alNoorTealBalconyGlass, bx, fy + 0.18, hd + 0.74, false);
        this.addBox(ctx, group, 2.9, 1.85, 0.2, m.alNoorCobaltGlass, bx, fy + 0.25, hd - 1.35, false);
      }

      for (const side of [-1, 1]) {
        this.addBox(ctx, group, 0.24, 1.35, d - 6.0, m.alNoorCobaltGlass, side * (hw - 0.15), fy, -1.2, false);
      }

      // Rear (-Z, facing open sandy lot — Photo C 2nd from Left!):
      // Crisp bright-white horizontal cantilevered ribbon slabs + deep recessed dark-navy balcony bands + vertical white dividers!
      const rearZ = -(hd - 0.2);
      this.addBox(ctx, group, w - 0.3, 0.42, 1.45, m.alNoorWhiteCladding, 0, fy - 1.05, rearZ - 0.62, true);
      this.addBox(ctx, group, w - 2.6, 1.05, 0.16, m.alNoorCobaltGlass, 0, fy - 0.36, rearZ - 1.24, false);
      this.addBox(ctx, group, w - 2.4, 0.12, 0.18, m.alNoorWhiteCladding, 0, fy + 0.16, rearZ - 1.22, false);
      // Recessed dark-blue glazed patio doors behind each horizontal ribbon
      this.addBox(ctx, group, w - 2.8, 1.95, 0.22, m.trioDarkGranite, 0, fy + 0.18, rearZ - 0.06, false);
      // Crisp white vertical flanking piers & twin slim center dividers
      for (const px of [-(hw - 0.65), -2.2, 2.2, hw - 0.65]) {
        this.addBox(ctx, group, Math.abs(px) > 4 ? 1.15 : 0.48, 3.15, 0.92, m.alNoorWhiteCladding, px, fy, rearZ - 0.48, false);
      }
    }

    // Crisp stepped white rooftop penthouse & parapet crown visible on Rear (-Z) skyline (Photo C 2nd from left!)
    const rearZTop = -(hd - 0.6);
    this.addBox(ctx, group, w - 0.2, 1.25, 2.4, m.alNoorWhiteCladding, 0, totalH + 0.62, rearZTop, true);
    this.addBox(ctx, group, w * 0.64, 2.15, 8.5, m.alNoorWhiteCladding, 0, totalH + 1.85, rearZTop + 3.4, true);
    this.addBox(ctx, group, w * 0.66, 0.24, 8.7, m.alNoorSlateBand, 0, totalH + 2.95, rearZTop + 3.4, false);

    // Low white perimeter compound wall along sandy lot boundary (Photo C bottom!)
    this.addBox(ctx, group, w + 4.4, 2.25, 0.38, m.alNoorWhiteCladding, 0, 1.125, -hd - 0.2, true);

    this.addBox(ctx, group, 8.2, 1.6, 16.0, m.rooftopConcrete, 0, totalH + 0.8, -4.0, false);
  }
}
