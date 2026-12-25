import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * ART V (آرت 5) — 28 Street NE Corner opposite Mirage Tower & the School Zone.
 *
 * Photo-matched to Street View references (00-49-20 & 00-49-29):
 * - 14-story modern cream-limestone & reflective sky-blue glass curtain-wall corner tower (#22 plaque)
 * - East/right half (+X): full-height sweeping sky-blue reflective glass curtain wall wrapping the SE/NE corner
 * - West/left half (-X): gently curved cantilevered cream limestone balconies with clear/blue glass balustrades
 * - Ground floor: cream limestone podium, curved lobby canopy with brushed-metal 3D "ART V  آرت 5",
 *   wide recessed dark-granite entrance steps with stainless handrails, 1-story east utility annex with
 *   double white louvered doors, orange/grey parking meter, and yellow "School Zone / منطقة مدارس 40" sign
 *
 * Local convention: +Z faces SE onto 28 Street, +X faces NE toward the sandy lot corner loop,
 * -X faces SW toward Tower #20, -Z faces NW toward Salma Tower.
 */
export class Street28ArtVTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street28_art_v_tower',
    name: 'ART V Residence (28 St Corner · #22)',
    godotSlug: 'street28_art_v_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story modern cream-limestone and sweeping sky-blue curtain-wall corner tower ("ART V / آرت 5") opposite Mirage Tower with curved cantilevered balconies, recessed granite lobby steps, east louvered utility annex, and School Zone 40 signage.',
    position: { x: 239.03, y: 0, z: 196.07 },
    rotationY: 0.0377,
    bounds: { x: 31.6, y: 45.0, z: 32.8 },
    focusCamera: { x: 248.0, y: 12.0, z: 229.0 },
    focusTarget: { x: 239.0, y: 16.0, z: 198.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 30.8;
    const d = 32.0;
    const h = 44.2;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd; // +Z faces 28 Street
    const podH = 4.9;
    const towerH = h - podH;

    // Building-owned signage: ART V / آرت 5 fascia + blue #22 plaque + yellow School Zone 40 sign
    const artVSignMat = ctx.signage.getOrCreate('street28_art_v_fascia', {
      width: 768,
      height: 160,
      roughness: 0.34,
      metalness: 0.25,
      emissiveColor: 0xfff3d6,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d9cfb8';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#b4a58b';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#3f382e';
        c.font = '800 66px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ART V   آرت 5', cw / 2, ch / 2 + 2);
      },
    });

    const plaque22Mat = ctx.signage.getOrCreate('street28_art_v_plaque_22', {
      width: 96,
      height: 96,
      roughness: 0.3,
      metalness: 0.15,
      draw: (c) => {
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, 0, 96, 96);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.strokeRect(5, 5, 86, 86);
        c.fillStyle = '#ffffff';
        c.font = '900 46px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('22', 48, 52);
      },
    });

    const schoolZoneSignMat = ctx.signage.getOrCreate('street28_art_v_school_zone', {
      width: 256,
      height: 320,
      roughness: 0.36,
      metalness: 0.1,
      draw: (c) => {
        c.fillStyle = '#e5e7eb';
        c.fillRect(0, 0, 256, 320);
        // Yellow School Zone header
        c.fillStyle = '#eab308';
        c.fillRect(8, 8, 240, 112);
        c.strokeStyle = '#111827';
        c.lineWidth = 5;
        c.strokeRect(8, 8, 240, 112);
        c.fillStyle = '#111827';
        c.font = '800 34px serif';
        c.textAlign = 'center';
        c.fillText('منطقة مدارس', 128, 52);
        c.font = '800 28px sans-serif';
        c.fillText('School Zone', 128, 96);
        // Lower white panel with warning triangle + 40 circle
        c.fillStyle = '#ffffff';
        c.fillRect(8, 128, 240, 184);
        c.strokeRect(8, 128, 240, 184);
        // Red warning triangle
        c.beginPath();
        c.moveTo(72, 152);
        c.lineTo(24, 276);
        c.lineTo(120, 276);
        c.closePath();
        c.strokeStyle = '#dc2626';
        c.lineWidth = 10;
        c.stroke();
        c.fillStyle = '#111827';
        c.fillRect(62, 212, 18, 42);
        // Red speed 40 circle
        c.beginPath();
        c.arc(186, 220, 44, 0, Math.PI * 2);
        c.strokeStyle = '#dc2626';
        c.lineWidth = 10;
        c.stroke();
        c.fillStyle = '#111827';
        c.font = '900 42px sans-serif';
        c.fillText('40', 186, 234);
      },
    });

    // 1. Cream-limestone ground podium & recessed granite lobby entrance
    this.addBox(ctx, group, w - 0.6, podH, d - 0.6, mats.damasIvoryStucco, -0.3, podH / 2, -0.3);
    // Crisp projecting cornice ledge above ground podium
    this.addBox(ctx, group, w + 0.5, 0.72, d + 0.5, mats.alNoorWhiteCladding, 0, podH + 0.15, 0);

    // Wide recessed granite lobby mouth centered at x = -1.2 on +Z street face
    this.addBox(ctx, group, 8.2, 3.65, 2.2, mats.trioDarkGranite, -1.2, 1.85, fz - 0.85, false);
    this.addBox(ctx, group, 6.4, 2.95, 0.22, mats.carGlass, -1.2, 1.95, fz - 1.55, false);
    // Warm interior lobby ceiling glow strip
    this.addBox(ctx, group, 5.6, 0.14, 1.2, mats.palmInteriorGlow, -1.2, 3.45, fz - 0.75, false);
    // 6 wide grey granite entrance steps + stainless steel handrails
    for (let s = 0; s < 6; s++) {
      this.addBox(
        ctx,
        group,
        7.6,
        0.15,
        0.38 + s * 0.28,
        mats.alNoorSlateBand,
        -1.2,
        0.08 + (5 - s) * 0.15,
        fz - 0.35 + s * 0.14,
        false,
      );
    }
    for (const rx of [-4.65, 2.25]) {
      this.addBox(ctx, group, 0.08, 1.05, 1.95, mats.chromeTrim, rx, 0.95, fz + 0.1, false);
    }
    // Blue #22 address plaque on right granite lobby pier
    this.addPlane(ctx, group, 0.42, 0.42, plaque22Mat, 3.35, 2.38, fz + 0.06);

    // Sweeping projecting cream lobby canopy carrying "ART V  آرت 5"
    this.addBox(ctx, group, 10.6, 1.38, 1.25, mats.damasIvoryStucco, -1.2, 4.42, fz + 0.42);
    this.addPlane(ctx, group, 8.6, 1.18, artVSignMat, -1.2, 4.44, fz + 1.06);

    // Side ground-floor glazing bays flanking lobby
    this.addBox(ctx, group, 5.6, 3.2, 0.22, mats.trioBlueGlass, 8.2, 1.85, fz - 0.15, false);
    this.addBox(ctx, group, 5.2, 3.2, 0.22, mats.trioBlueGlass, -9.2, 1.85, fz - 0.15, false);
    // West basement garage entrance ramp opening (-X corner on +Z)
    this.addBox(ctx, group, 4.4, 3.25, 1.6, mats.trioDarkGranite, -13.0, 1.62, fz - 0.6, false);

    // 2. 1-story East (+X) Utility Annex matching real OSM Way 1115174279 (cx=260.17, cz=208.35 -> local x=+21.0, z=+11.6!)
    const annexX = hw + 5.4;
    const annexZ = fz - 4.4;
    this.addBox(ctx, group, 7.8, 4.15, 9.2, mats.damasIvoryStucco, annexX, 2.075, annexZ);
    this.addBox(ctx, group, 8.1, 0.42, 9.5, mats.alNoorWhiteCladding, annexX, 4.28, annexZ);
    for (const lz of [annexZ + 2.1, annexZ - 2.1]) {
      this.addBox(ctx, group, 0.22, 2.85, 2.9, mats.louverDoor, annexX + 3.92, 1.48, lz, false);
    }
    this.addBox(ctx, group, 3.2, 2.85, 0.22, mats.louverDoor, annexX, 1.48, annexZ + 4.62, false);

    // Orange & silver parking meter right beside the utility annex
    this.addBox(ctx, group, 0.42, 1.35, 0.36, mats.coneOrange, annexX + 4.6, 0.68, annexZ + 1.8);
    this.addBox(ctx, group, 0.68, 0.12, 0.56, mats.trioAluminum, annexX + 4.6, 1.44, annexZ + 1.8);

    // Yellow "منطقة مدارس / School Zone 40" roadside sign at the NE/SE corner
    this.addCylinder(ctx, group, 0.045, 0.045, 3.2, mats.chromeTrim, annexX + 5.1, 1.6, annexZ + 4.4, 8, false);
    this.addPlane(ctx, group, 0.92, 1.15, schoolZoneSignMat, annexX + 5.1, 2.65, annexZ + 4.47);
    this.addPlane(ctx, group, 0.92, 1.15, schoolZoneSignMat, annexX + 5.1, 2.65, annexZ + 4.33, Math.PI);

    // 3. Main 13-story Residential Tower Core (cream limestone architectural stone grid)
    this.addBox(ctx, group, w - 1.4, towerH, d - 1.4, mats.damasIvoryStucco, 0, podH + towerH / 2, 0);

    // Signature SE/East (+X, +Z) Full-Height Sweeping Sky-Blue Reflective Glass Curtain Wall!
    this.addBox(ctx, group, 12.6, towerH - 0.6, 0.42, mats.trioBlueGlass, 7.6, podH + towerH / 2, fz - 0.48, false);
    this.addBox(ctx, group, 0.42, towerH - 0.6, 19.2, mats.trioBlueGlass, hw - 0.48, podH + towerH / 2, 3.4, false);
    // Crisp brushed aluminum horizontal spandrel mullions & vertical fins across curtain wall
    for (const mx of [2.2, 4.8, 7.4, 10.0, 12.6, 14.0]) {
      this.addBox(ctx, group, 0.14, towerH - 0.5, 0.48, mats.trioAluminum, mx, podH + towerH / 2, fz - 0.45, false);
    }
    for (const mz of [-4.6, -1.0, 2.6, 6.2, 9.8, 12.8]) {
      this.addBox(ctx, group, 0.48, towerH - 0.5, 0.14, mats.trioAluminum, hw - 0.45, podH + towerH / 2, mz, false);
    }
    // Cream corner stone pilaster dividing east blue glass from east balconies (00-49-20)
    this.addBox(ctx, group, 1.65, towerH + 0.6, 2.6, mats.damasIvoryStucco, hw - 0.35, podH + towerH / 2 + 0.2, -7.8);

    // 4. 13 Upper Floors: Curved/Stepped Cantilevered Cream Balconies with Blue-Tinted Glass Balustrades
    const floors = 13;
    const floorStep = 2.95;
    for (let f = 0; f < floors; f++) {
      const y = podH + 1.85 + f * floorStep;

      // Curtain-wall floor spandrel bands on +Z & +X glass bays
      this.addBox(ctx, group, 12.8, 0.22, 0.52, mats.trioAluminum, 7.6, y - 1.05, fz - 0.44, false);
      this.addBox(ctx, group, 0.52, 0.22, 19.4, mats.trioAluminum, hw - 0.44, y - 1.05, 3.4, false);

      // Front (+Z) West/Center gently stepped-out curved cream balcony bay (matches 00-49-29!)
      this.addBox(ctx, group, 13.6, 0.42, 1.5, mats.damasIvoryStucco, -7.2, y - 1.08, fz + 0.26);
      this.addBox(ctx, group, 8.8, 0.42, 0.5, mats.damasIvoryStucco, -7.2, y - 1.08, fz + 1.1);
      this.addBox(ctx, group, 13.4, 0.96, 0.12, mats.trioBlueGlass, -7.2, y - 0.42, fz + 0.96, false);
      this.addBox(ctx, group, 8.8, 0.96, 0.12, mats.trioBlueGlass, -7.2, y - 0.42, fz + 1.3, false);
      this.addBox(ctx, group, 13.5, 0.08, 0.16, mats.chromeTrim, -7.2, y + 0.08, fz + 0.96, false);
      this.addBox(ctx, group, 12.0, 1.95, 0.24, mats.alNoorCobaltGlass, -7.2, y + 0.14, fz - 0.56, false);

      // East (+X) projecting balconies north of the glass corner (00-49-20 right)
      this.addBox(ctx, group, 1.35, 0.4, 5.4, mats.damasIvoryStucco, hw + 0.25, y - 1.08, -11.4);
      this.addBox(ctx, group, 0.12, 0.92, 5.2, mats.trioBlueGlass, hw + 0.88, y - 0.44, -11.4, false);
      this.addBox(ctx, group, 0.24, 1.85, 4.4, mats.alNoorCobaltGlass, hw - 0.52, y + 0.12, -11.4, false);

      // West (-X) rhythmic windows facing alley toward Tower #20
      for (const wz of [-10.8, -5.2, 0.4, 6.0, 11.4]) {
        this.addBox(ctx, group, 0.22, 1.52, 2.35, mats.alGurgWindowBrown, -hw + 0.58, y + 0.12, wz, false);
      }

      // North (-Z) rear windows facing East Family / FitGym
      for (const wx of [-10.5, -5.2, 0.0, 5.2, 10.5]) {
        this.addBox(ctx, group, 2.6, 1.52, 0.22, mats.alNoorCobaltGlass, wx, y + 0.12, -hd + 0.58, false);
      }
    }

    // 5. Roof Crown Parapet & Mechanical Penthouse
    this.addBox(ctx, group, w - 0.8, 1.35, d - 0.8, mats.damasIvoryStucco, 0, h + 0.55, 0);
    this.addBox(ctx, group, w - 1.8, 0.2, d - 1.8, mats.rooftopConcrete, 0, h + 0.1, 0, false);
    this.addBox(ctx, group, 11.5, 3.2, 11.0, mats.damasIvoryStucco, -1.5, h + 1.8, -1.5);
    for (const acX of [5.4, 7.8]) {
      this.addBox(ctx, group, 1.5, 1.35, 1.8, mats.acCondenserUnit, acX, h + 0.85, -4.0);
    }

    // 6. Parked compact dark sedan cleanly in the east corner forecourt beside the utility annex (clear of 28 St asphalt!)
    const car = ctx.vehicles.createVehicle('sedan_charcoal');
    car.position.set(annexX - 3.6, 0.04, fz - 1.2);
    car.rotation.y = Math.PI / 2;
    group.add(car);
  }
}
