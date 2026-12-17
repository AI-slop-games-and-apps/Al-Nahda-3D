import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 7. Rashid Al Bhakit / 19A St Silver-Chrome & Blue-Glass Tower (OSM Way 377464166).
 * Built natively at 1:1 real-world OSM dimensions (45.08 m × 15.54 m × 43.0 m)
 * spanning between 19A Street (-X) and Street 31 (+X) immediately south of the open sandy lot.
 *
 * 19A Street (-X) photo-verified details (Dec 2025):
 * - Speckled grey-brown granite ground podium with horizontal silver reveal grooves
 * - White 4-panel louvered DEWA doors ("SS 7393") + RTA "P 241C" sign post on north front
 * - Central recessed 6-step dark granite lobby with chrome handrails, glass double doors, & blue "11" plaque
 * - Mirrored stainless-steel fascia wrapping Level-1 overhang + signature central vertical chrome column with 3 wide rings
 * - Crisp silver-white composite cladding with horizontal dark-accent corner bands & bright blue curtain-wall bay windows
 * - Powder-blue / periwinkle-blue painted concrete north & south sloping underground parking ramp walls with blue barrier pedestals
 */
export class Street31WestGreyChromeTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street31_west_grey_chrome_tower',
    name: '31 St / 19A St Silver-Chrome & Blue-Glass Tower (#11)',
    godotSlug: 'street31_west_grey_chrome_tower',
    street: 'street31',
    category: 'building',
    summary:
      '14-story tower (45.08 m × 15.54 m OSM footprint) south of the 19A St open sandy lot featuring a speckled granite podium, SS 7393 DEWA doors, 6-step granite lobby (#11), mirror-chrome fascia with vertical ringed chrome column, bright blue curtain-wall bays, and powder-blue north & south parking ramps.',
    position: { x: -141.35, y: 0, z: -25.42 },
    rotationY: -6.6172,
    bounds: { x: 45.08, y: 43.5, z: 15.54 },
    focusCamera: { x: -182.0, y: 12.0, z: -25.4 },
    focusTarget: { x: -141.35, y: 15.0, z: -25.42 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Building-owned signage (SS 7393 DEWA badge, blue "11" address plaque, RTA P 241C)
    const ss7393Badge = ctx.signage.getOrCreate('s19a_ss7393_badge', {
      width: 192,
      height: 64,
      roughness: 0.38,
      metalness: 0.1,
      draw: (c) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 192, 64);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 4;
        c.strokeRect(2, 2, 188, 60);
        c.fillStyle = '#1e3a8a';
        c.font = '900 32px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 7393', 96, 34);
      },
    });

    const plaque11 = ctx.signage.getOrCreate('s19a_plaque_11', {
      width: 96,
      height: 96,
      roughness: 0.32,
      metalness: 0.18,
      draw: (c) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, 96, 96);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 6;
        c.strokeRect(6, 6, 84, 84);
        c.fillStyle = '#ffffff';
        c.font = '900 48px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('11', 48, 52);
      },
    });

    const rta241cSign = ctx.signage.getOrCreate('s19a_rta_241c_sign', {
      width: 160,
      height: 256,
      roughness: 0.35,
      metalness: 0.15,
      draw: (c) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 160, 256);
        c.fillStyle = '#1d4ed8';
        c.fillRect(10, 10, 140, 110);
        c.fillStyle = '#ffffff';
        c.font = '900 74px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('P', 80, 68);
        c.fillStyle = '#0f172a';
        c.font = '800 22px sans-serif';
        c.fillText('PAID PARKING', 80, 156);
        c.fillStyle = '#ea580c';
        c.fillRect(18, 184, 124, 52);
        c.fillStyle = '#ffffff';
        c.font = '900 32px monospace';
        c.fillText('241C', 80, 212);
      },
    });

    // Exact 1:1 OSM dimensions: 45.08 m (E-W) × 15.54 m (N-S) × 42.4 m (14 stories)
    const w = 45.08;
    const h = 42.4;
    const d = 15.54;
    const hw = w / 2; // 22.54
    const hd = d / 2; // 7.77
    const fx = hw; // East (+X) Street 31 face
    const wfx = -hw; // West (-X) 19A Street face

    // === MAIN 14-STORY CORE ===
    // Ground podium: cool taupe-grey on East half + speckled grey-brown granite on West (19A St) half
    this.addBox(ctx, group, w * 0.56, 4.3, d + 0.2, mats.p531TaupeStucco, w * 0.22, 2.15, 0);
    this.addBox(ctx, group, w * 0.45, 4.4, d + 0.32, mats.jabriGranite, -w * 0.275, 2.2, 0);

    // Crisp horizontal silver reveal grooves wrapping the speckled granite 19A St podium (photos 01-23-14 & 01-23-09)
    for (const gy of [0.9, 1.8, 2.7, 3.6, 4.35]) {
      this.addBox(ctx, group, w * 0.46, 0.06, d + 0.4, mats.chromeTrim, -w * 0.275, gy, 0, false);
    }

    // Upper tower shaft: periwinkle / powder-blue concrete side & rear walls (exact match to photos 01-23-04 & 01-23-09!)
    // plus crisp white/silver composite front 19A St block
    this.addBox(ctx, group, w - 3.6, h - 4.3, d, mats.westSlateBlueStucco, 1.8, 4.3 + (h - 4.3) / 2, 0);
    this.addBox(ctx, group, 4.2, h - 4.4, d + 0.14, mats.alNoorWhiteCladding, wfx + 2.1, 4.4 + (h - 4.4) / 2, 0);

    // === EAST (+X) STREET 31 ELEVATION ===
    this.addBox(ctx, group, 0.34, 3.1, 3.4, mats.trioDarkGranite, fx + 0.1, 1.55, 4.6, false);
    this.addBox(ctx, group, 0.24, 2.5, 2.8, mats.louverDoor, fx + 0.12, 1.4, -4.6, false);

    const ribbonZ = -1.1;
    this.addBox(ctx, group, 0.5, h - 4.4, 3.6, mats.alNoorCobaltGlass, fx + 0.16, 4.4 + (h - 4.4) / 2, ribbonZ, false);
    for (const mz of [-1.85, 1.85]) {
      this.addBox(ctx, group, 0.32, h - 4.2, 0.16, mats.chromeTrim, fx + 0.32, 4.4 + (h - 4.2) / 2, ribbonZ + mz, false);
    }
    this.addCylinder(ctx, group, 0.16, 0.16, h - 3.6, mats.chromeTrim, fx + 0.78, 4.2 + (h - 3.6) / 2, ribbonZ - 1.85, 12, false);

    const bowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.2, 2.2, 0.34, 16, 1, false, 0, Math.PI),
    );
    const bowChromeGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.24, 2.24, 0.14, 16, 1, false, 0, Math.PI),
    );
    const bowGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.15, 2.15, 0.92, 16, 1, true, 0, Math.PI),
    );

    for (let f = 0; f < 12; f++) {
      const y = 6.0 + f * 3.04;
      this.addBox(ctx, group, 0.56, 0.14, 3.7, mats.chromeTrim, fx + 0.24, y - 1.25, ribbonZ, false);

      for (const bz of [-4.9, 3.8]) {
        const slab = new THREE.Mesh(bowSlabGeo, mats.alNoorSlateBand);
        slab.position.set(fx - 0.7, y - 1.18, bz);
        slab.castShadow = true;
        group.add(slab);

        const band = new THREE.Mesh(bowChromeGeo, mats.chromeTrim);
        band.position.set(fx - 0.7, y - 1.18, bz);
        group.add(band);

        const rail = new THREE.Mesh(bowGlassGeo, mats.trioBlueGlass);
        rail.position.set(fx - 0.7, y - 0.56, bz);
        group.add(rail);

        const topBand = new THREE.Mesh(bowChromeGeo, mats.chromeTrim);
        topBand.position.set(fx - 0.7, y - 0.08, bz);
        group.add(topBand);

        this.addBox(ctx, group, 0.22, 1.75, 2.6, mats.alNoorCobaltGlass, fx + 0.05, y + 0.1, bz, false);
      }

      // North (-Z facing open sandy lot) & South (+Z facing south ramp): rhythmic paired windows along full 45m length
      for (const wx of [-16.0, -11.2, -6.4, -1.6, 3.2, 8.0, 12.8, 17.6]) {
        this.addBox(ctx, group, 1.65, 1.5, 0.22, mats.trioDarkGranite, wx, y + 0.1, -hd - 0.04, false);
        this.addBox(ctx, group, 1.65, 1.5, 0.22, mats.trioDarkGranite, wx, y + 0.1, hd + 0.04, false);
      }
      // Central shallow balconies along North flank
      for (const bx of [-4.0, 5.6]) {
        this.addBox(ctx, group, 3.6, 0.28, 1.1, mats.alNoorSlateBand, bx, y - 1.15, -hd - 0.45);
        this.addBox(ctx, group, 3.5, 0.88, 0.12, mats.trioBlueGlass, bx, y - 0.56, -hd - 0.94, false);
        this.addBox(ctx, group, 3.55, 0.08, 0.14, mats.chromeTrim, bx, y - 0.08, -hd - 0.94, false);
      }
    }

    // === POWDER-BLUE NORTH & SOUTH SLOPING UNDERGROUND PARKING RAMPS (Photos 01-23-23, 01-23-09, 01-23-04) ===
    // North (-Z) underground ramp portal with sloping powder-blue concrete wall & blue barrier pedestal
    this.addBox(ctx, group, 16.0, 2.8, 0.48, mats.westSlateBlueStucco, -12.5, 1.4, -hd - 3.6);
    this.addBox(ctx, group, 16.2, 0.18, 0.58, mats.alNoorWhiteCladding, -12.5, 2.86, -hd - 3.6, false);
    // Overhead blue ramp lintel beam + dark garage mouth
    this.addBox(ctx, group, 14.0, 0.95, 3.8, mats.westSlateBlueStucco, -10.5, 2.75, -hd - 1.85);
    this.addBox(ctx, group, 12.0, 2.35, 3.4, mats.trioDarkGranite, -9.5, 1.18, -hd - 1.7, false);
    // Blue automated barrier pedestal at north ramp entrance
    this.addBox(ctx, group, 0.48, 1.15, 0.48, mats.alNoorCobaltGlass, wfx + 1.8, 0.58, -hd - 1.9, false);
    // Rest of north compound wall continuing east
    this.addBox(ctx, group, 26.0, 2.4, 0.45, mats.westSlateBlueStucco, 9.5, 1.2, -hd - 1.6);

    // South (+Z) sloping garage ramp driveway with powder-blue side walls & blue barrier pedestal (photo 01-23-09)
    this.addBox(ctx, group, 28.0, 2.1, 0.38, mats.westSlateBlueStucco, -6.5, 1.05, hd + 3.4);
    this.addBox(ctx, group, 28.0, 0.14, 3.2, mats.asphalt, -6.5, 0.1, hd + 1.75, false);
    this.addBox(ctx, group, 0.48, 1.12, 0.48, mats.alNoorCobaltGlass, wfx + 3.2, 0.56, hd + 1.75, false);
    // AC condenser units mounted along south ground wall
    for (const acX of [wfx + 2.2, wfx + 4.4]) {
      this.addBox(ctx, group, 0.95, 0.72, 0.42, mats.acCondenserUnit, acX, 1.65, hd + 0.24, false);
    }

    // === 19A STREET (-X) FRONT ELEVATION (Photos 01-23-14, 01-23-09, 01-23-04) ===
    // 1. Recessed central 6-step dark granite lobby + silver-framed glass double doors + chrome handrails + blue "11" plaque
    this.addBox(ctx, group, 2.8, 3.55, 5.4, mats.trioDarkGranite, wfx + 1.2, 1.78, 0, false);
    this.addBox(ctx, group, 0.24, 2.85, 4.4, mats.palmInteriorGlow, wfx + 2.45, 1.68, 0, false);
    for (const mz of [-1.5, -0.5, 0.5, 1.5]) {
      this.addBox(ctx, group, 0.12, 2.95, 0.08, mats.chromeTrim, wfx + 2.35, 1.72, mz, false);
    }
    this.addBox(ctx, group, 0.12, 0.08, 4.6, mats.chromeTrim, wfx + 2.35, 2.55, 0, false);
    // 6 dark granite entrance steps
    for (let st = 0; st < 6; st++) {
      this.addBox(
        ctx,
        group,
        0.38,
        0.14,
        5.2,
        mats.alNoorSlateBand,
        wfx - 0.15 - st * 0.34,
        0.07 + (5 - st) * 0.13,
        0,
        false,
      );
    }
    // Dual stainless-steel stair handrails
    for (const hz of [-2.35, 2.35]) {
      this.addBox(ctx, group, 2.1, 0.06, 0.06, mats.chromeTrim, wfx - 1.0, 1.05, hz, false);
      this.addBox(ctx, group, 0.06, 0.95, 0.06, mats.chromeTrim, wfx - 1.98, 0.52, hz, false);
    }
    // Blue "11" building address plaque on south granite pier (photo 01-23-14 right)
    this.addPlane(ctx, group, 0.36, 0.36, plaque11, wfx - 0.22, 2.35, 3.35, -Math.PI / 2);

    // 2. White 4-panel louvered DEWA doors ("SS 7393") on north granite pier + RTA "P 241C" sign post (photo 01-23-14 left)
    this.addBox(ctx, group, 0.22, 2.7, 2.8, mats.louverDoor, wfx - 0.22, 1.48, -5.0, false);
    this.addPlane(ctx, group, 0.82, 0.28, ss7393Badge, wfx - 0.24, 3.05, -5.0, -Math.PI / 2);
    // RTA "P 241C" street parking pole in front of DEWA door
    this.addCylinder(ctx, group, 0.04, 0.04, 2.65, mats.chromeTrim, wfx - 1.9, 1.32, -5.2, 8, false);
    this.addPlane(ctx, group, 0.55, 0.88, rta241cSign, wfx - 1.96, 2.35, -5.2, -Math.PI / 2);

    // 3. Mirror-chrome Level-1 cantilevered overhang fascia (signature reflective band in photos 01-23-14 & 01-23-09)
    this.addBox(ctx, group, 1.65, 1.08, d + 0.95, mats.chromeTrim, wfx - 0.65, 4.92, 0);
    // Recessed horizontal dark reveal lines across the chrome fascia & Level-2 corner bands
    for (const cy of [4.62, 5.22]) {
      this.addBox(ctx, group, 1.72, 0.07, d + 1.02, mats.alNoorDarkSlateParapet, wfx - 0.66, cy, 0, false);
    }

    // 4. Signature Level 1–2 bright blue curtain-wall bay windows + crisp white/silver upper wraparound corner bands
    this.addBox(ctx, group, 1.15, 5.2, d + 0.52, mats.alNoorCobaltGlass, wfx - 0.38, 8.05, 0);
    for (const wy of [6.4, 8.1, 9.8]) {
      this.addBox(ctx, group, 1.24, 0.1, d + 0.6, mats.chromeTrim, wfx - 0.4, wy, 0, false);
    }
    // White-silver wraparound cornice fascia with dark horizontal stripes at Level 2 (y = 10.9m)
    this.addBox(ctx, group, 1.55, 1.25, d + 0.88, mats.alNoorWhiteCladding, wfx - 0.58, 10.95, 0);
    for (const sy of [10.62, 10.96, 11.3]) {
      this.addBox(ctx, group, 1.62, 0.12, 3.6, mats.alNoorDarkSlateParapet, wfx - 0.6, sy, hd - 1.4, false);
      this.addBox(ctx, group, 1.62, 0.12, 3.6, mats.alNoorDarkSlateParapet, wfx - 0.6, sy, -hd + 1.4, false);
    }

    // 5. Signature central vertical mirrored stainless-steel cylindrical column with 3 wide chrome rings (photo 01-23-14!)
    this.addCylinder(ctx, group, 0.34, 0.34, 7.6, mats.chromeTrim, wfx - 1.15, 8.55, 0, 18, false);
    const ringGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.48, 0.09, 10, 20));
    for (const ringY of [7.6, 8.2, 8.8]) {
      const ring = new THREE.Mesh(ringGeo, mats.chromeTrim);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(wfx - 1.15, ringY, 0);
      group.add(ring);
    }
    // Continuing slim chrome mast rising through upper central blue-glass balconies
    this.addCylinder(ctx, group, 0.18, 0.18, h - 12.0, mats.chromeTrim, wfx - 0.92, 12.2 + (h - 12.0) / 2, 0, 14, false);

    // 6. Twin full-height vertical reflective royal-blue glass curtain-wall strips + crisp white mullions
    for (const gz of [-4.8, 4.8]) {
      this.addBox(ctx, group, 0.42, h - 11.4, 3.1, mats.alNoorCobaltGlass, wfx - 0.16, 11.6 + (h - 11.4) / 2, gz, false);
      for (let f = 0; f < 10; f++) {
        this.addBox(ctx, group, 0.48, 0.12, 3.18, mats.alNoorWhiteCladding, wfx - 0.18, 12.9 + f * 3.04, gz, false);
      }
      this.addBox(ctx, group, 0.48, h - 11.4, 0.1, mats.alNoorWhiteCladding, wfx - 0.18, 11.6 + (h - 11.4) / 2, gz, false);
    }

    // 7. Central recessed curved royal-blue glass balconies (true circular arc, zero distortion!)
    const cBlueSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.35, 2.35, 0.34, 18, 1, false, Math.PI, Math.PI),
    );
    const cBlueRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.32, 2.32, 0.9, 18, 1, true, Math.PI, Math.PI),
    );
    for (let f = 2; f < 12; f++) {
      const y = 6.0 + f * 3.04;
      const slab = new THREE.Mesh(cBlueSlabGeo, mats.alNoorWhiteCladding);
      slab.position.set(wfx + 1.45, y - 1.18, 0);
      slab.castShadow = true;
      group.add(slab);
      const blueRail = new THREE.Mesh(cBlueRailGeo, mats.alNoorCobaltGlass);
      blueRail.position.set(wfx + 1.45, y - 0.58, 0);
      group.add(blueRail);
      this.addBox(ctx, group, 0.24, 1.85, 3.8, mats.trioDarkGranite, wfx - 0.04, y + 0.12, 0, false);
    }

    // Rooftop crown & mechanical penthouse
    this.addBox(ctx, group, w + 0.6, 1.1, d + 0.6, mats.westSlateBlueStucco, 0, h + 0.55, 0);
    this.addBox(ctx, group, 4.6, 1.65, d + 0.8, mats.alNoorWhiteCladding, wfx + 2.1, h + 0.82, 0);
    this.addBox(ctx, group, w + 0.74, 0.18, d + 0.74, mats.chromeTrim, 0, h + 1.05, 0, false);
    this.addBox(ctx, group, w * 0.32, 2.3, d * 0.48, mats.alNoorSlateBand, -2.0, h + 2.0, 0);
  }
}
