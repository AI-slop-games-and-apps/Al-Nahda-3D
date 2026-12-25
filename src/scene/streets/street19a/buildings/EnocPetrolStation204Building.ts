import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * ENOC Petrol Station #1049 — 204th Rd, Al Nahda 2 (immediately east of Zulekha Mosque & west of The Sheffield Private School).
 *
 * Built natively at exact 1:1 OpenStreetMap compound coordinates (OSM Ways 377464130, 377464226, 377464146, 377464135):
 * - ENOC Fuel Canopy (Way 377464130: 16.2 m × 28.3 m, Capture 43 & 44):
 *   - Iconic emerald-green & crimson-red curved/beveled fascia bearing bold white "ENOC / اينوك" signage
 *   - 4 parallel fuel dispenser islands with green/white ENOC pumps, red price headers, steel bollards & white columns
 * - ZOOM Convenience Store (Way 377464226: 15.6 m × 20.0 m, Capture 43 & 44):
 *   - Crisp white retail pavilion topped by a crimson-red overhanging fascia with bold white "ZOOM / زوم" signage
 * - McDonald's 24H Drive-Thru Pavilion (Way 377464146: 12.5 m × 17.7 m) + Tall Golden Arches / 24H Drive-Thru Pylon
 *   (Captures 41, 43, & 44!)
 * - ProWash Car Wash Bay (Way 377464135: 20.0 m × 14.2 m, Capture 41 & 44) with green/red "prowash / بروواش" canopy
 * - Iconic tall ENOC emerald-green & red totem pylon facing 204th Rd (Capture 44 left)
 */
export class EnocPetrolStation204Building extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'enoc_petrol_station_204rd',
    name: 'ENOC Petrol Station, ZOOM & McDonald’s (204th Rd)',
    godotSlug: 'enoc_petrol_station_204rd',
    street: 'street19a',
    category: 'building',
    summary:
      '1:1 OSM ENOC Petrol Station compound on 204th Rd (Ways 377464130/226/146/135, 62 m × 66 m) featuring the green-and-red ENOC fuel canopy with 4 pump islands, ZOOM convenience store, McDonald’s 24H Drive-Thru pavilion & tall Golden Arches pylon, ProWash car wash bay, and tall ENOC totem sign.',
    position: { x: 97.5, y: 0, z: 795.0 },
    rotationY: 0.035,
    bounds: { x: 62.0, y: 12.5, z: 66.0 },
    focusCamera: { x: 118.0, y: 12.0, z: 856.0 },
    focusTarget: { x: 97.5, y: 4.5, z: 798.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;

    // -------------------------------------------------------------------------
    // 1. PAVED INTERLOCKING FORECOURT APRON & BUILDING-OWNED SIGNAGE
    // -------------------------------------------------------------------------
    this.addBox(ctx, group, 62.0, 0.16, 66.0, m.parkGreyPaver, 0, 0.08, 0, false);

    // 1a. ENOC Canopy Fascia (Emerald-Green center + Crimson-Red lower swoop + ENOC / اينوك, Captures 43 & 44!)
    const enocFasciaMat = ctx.signage.getOrCreate('enoc_204rd_canopy_fascia_v1', {
      width: 1024,
      height: 160,
      roughness: 0.25,
      metalness: 0.18,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        // Signature ENOC emerald green field
        c.fillStyle = '#047857';
        c.fillRect(0, 0, cw, ch);
        // Crimson-red bottom accent stripe & bright white sweeping ribbon
        c.fillStyle = '#dc2626';
        c.fillRect(0, ch - 34, cw, 34);
        c.fillStyle = '#f8fafc';
        c.fillRect(0, ch - 42, cw, 10);
        // Subtle light-silver top edge
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 0, cw, 10);

        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 66px "Arial Black", sans-serif';
        c.fillText('ENOC', cw * 0.32, ch * 0.42);
        c.font = '900 66px "Tahoma", sans-serif';
        c.fillText('اينوك', cw * 0.68, ch * 0.42);
      },
    });

    // 1b. ZOOM Convenience Store Crimson-Red Fascia (Capture 43 & 44)
    const zoomFasciaMat = ctx.signage.getOrCreate('enoc_204rd_zoom_fascia_v1', {
      width: 512,
      height: 128,
      roughness: 0.28,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f8fafc';
        c.fillRect(0, ch - 10, cw, 10);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 58px "Arial Black", sans-serif';
        c.fillText('ZOOM', cw * 0.34, ch * 0.48);
        c.font = '900 56px "Tahoma", sans-serif';
        c.fillText('زوم', cw * 0.74, ch * 0.48);
      },
    });

    // 1c. ProWash Car Wash Green-and-Red Fascia (Capture 41 & 44)
    const prowashFasciaMat = ctx.signage.getOrCreate('enoc_204rd_prowash_fascia_v1', {
      width: 512,
      height: 112,
      roughness: 0.3,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#047857';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, 18);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 44px sans-serif';
        c.fillText('prowash   بروواش', cw * 0.5, ch * 0.58);
      },
    });

    // 1d. Tall ENOC Totem Pylon Graphic (Capture 44 left!)
    const enocTotemMat = ctx.signage.getOrCreate('enoc_204rd_totem_v1', {
      width: 256,
      height: 640,
      roughness: 0.25,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#047857';
        c.fillRect(0, 0, cw, ch);
        // Top silver/white header with ENOC flame-drop emblem
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, cw, 210);
        // Circular ENOC green & red emblem
        c.fillStyle = '#047857';
        c.beginPath();
        c.arc(cw * 0.5, 72, 46, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(cw * 0.5 + 10, 78, 22, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#047857';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 42px "Tahoma", sans-serif';
        c.fillText('اينوك', cw * 0.5, 146);
        c.font = '900 38px sans-serif';
        c.fillText('ENOC', cw * 0.5, 188);
        // Sweeping white & red diagonal stripe at base
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(cw * 0.35, ch);
        c.lineTo(cw, ch - 190);
        c.lineTo(cw, ch - 120);
        c.lineTo(cw * 0.62, ch);
        c.closePath();
        c.fill();
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.moveTo(cw * 0.62, ch);
        c.lineTo(cw, ch - 120);
        c.lineTo(cw, ch - 65);
        c.lineTo(cw * 0.82, ch);
        c.closePath();
        c.fill();
      },
    });

    // 1e. McDonald's Golden Arches & 24H Badge (Capture 41 & 44 right!)
    const mcdSignMat = ctx.signage.getOrCreate('enoc_204rd_mcd_sign_v1', {
      width: 256,
      height: 256,
      roughness: 0.25,
      emissiveColor: 0xfef08a,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.92,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#facc15';
        c.font = '900 170px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('M', cw * 0.5, ch * 0.46);
        c.fillStyle = '#18181b';
        c.fillRect(0, ch - 52, cw, 52);
        c.fillStyle = '#ffffff';
        c.font = '800 26px sans-serif';
        c.fillText('Drive-Thru', cw * 0.5, ch - 26);
      },
    });

    const badge24hMat = ctx.signage.getOrCreate('enoc_204rd_24h_badge_v1', {
      width: 192,
      height: 192,
      roughness: 0.3,
      emissiveColor: 0xfef08a,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#facc15';
        c.lineWidth = 14;
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.5, cw * 0.38, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#dc2626';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('24H', cw * 0.5, ch * 0.52);
      },
    });

    // -------------------------------------------------------------------------
    // 2. ENOC FUEL CANOPY & 4 PUMP ISLANDS (OSM Way 377464130: 16.2 m × 28.3 m)
    //    Local offset (+11.0, 0, +11.8)
    // -------------------------------------------------------------------------
    const canX = 11.0;
    const canZ = 11.8;
    const canW = 16.4;
    const canD = 28.4;
    const canY = 5.4;

    // White structural canopy soffit + green/red branded fascia on all 4 sides
    this.addBox(ctx, group, canW, 1.25, canD, m.rtaMeterGreen, canX, canY, canZ);
    this.addPlane(ctx, group, canW, 1.25, enocFasciaMat, canX, canY, canZ + canD * 0.5 + 0.04, 0);
    this.addPlane(ctx, group, canW, 1.25, enocFasciaMat, canX, canY, canZ - canD * 0.5 - 0.04, Math.PI);
    this.addPlane(ctx, group, canD, 1.25, enocFasciaMat, canX + canW * 0.5 + 0.04, canY, canZ, Math.PI / 2);
    this.addPlane(ctx, group, canD, 1.25, enocFasciaMat, canX - canW * 0.5 - 0.04, canY, canZ, -Math.PI / 2);

    // 4 parallel fuel dispenser islands with canopy columns, green/white ENOC pumps & red grade headers
    for (const iz of [canZ - 9.0, canZ - 3.0, canZ + 3.0, canZ + 9.0]) {
      // Raised concrete pump island curb
      this.addBox(ctx, group, 11.5, 0.24, 1.35, m.alNoorWhiteCladding, canX, 0.28, iz, false);
      // Canopy support columns
      for (const cx of [canX - 4.2, canX + 4.2]) {
        this.addBox(ctx, group, 0.45, 4.8, 0.45, m.alNoorWhiteCladding, cx, 2.56, iz);
      }
      // Twin ENOC fuel dispensers on each island
      for (const px of [canX - 1.8, canX + 1.8]) {
        this.addBox(ctx, group, 0.92, 1.85, 0.58, m.rtaMeterGreen, px, 1.32, iz, false);
        this.addBox(ctx, group, 0.96, 0.34, 0.62, m.alNoorWhiteCladding, px, 2.38, iz, false);
      }
    }

    // -------------------------------------------------------------------------
    // 3. ZOOM CONVENIENCE STORE (OSM Way 377464226: 15.6 m × 20.0 m)
    //    Local offset (-18.3, 0, +17.8)
    // -------------------------------------------------------------------------
    const zmX = -18.3;
    const zmZ = 17.8;
    const zmW = 15.6;
    const zmD = 20.0;
    this.addBox(ctx, group, zmW, 4.4, zmD, m.alNoorWhiteCladding, zmX, 2.36, zmZ);
    // Crimson-red ZOOM fascia wrapping East (+X, facing pumps) & South (+Z, facing 204th Rd)
    this.addBox(ctx, group, zmW + 0.6, 1.15, zmD + 0.6, m.alGurgRoseTerracotta, zmX, 4.55, zmZ);
    this.addPlane(ctx, group, zmD + 0.6, 1.15, zoomFasciaMat, zmX + zmW * 0.5 + 0.34, 4.55, zmZ, Math.PI / 2);
    this.addPlane(ctx, group, zmW + 0.6, 1.15, zoomFasciaMat, zmX, 4.55, zmZ + zmD * 0.5 + 0.34, 0);
    // Illuminated convenience-store glass frontage facing the pumps
    this.addBox(ctx, group, 0.22, 2.85, zmD - 4.0, m.alNoorCobaltGlass, zmX + zmW * 0.5 + 0.04, 1.75, zmZ, false);

    // -------------------------------------------------------------------------
    // 4. MCDONALD'S 24H DRIVE-THRU PAVILION (OSM Way 377464146: 12.5 m × 17.7 m)
    //    Local offset (-19.4, 0, -17.0)
    // -------------------------------------------------------------------------
    const mcX = -19.4;
    const mcZ = -17.0;
    this.addBox(ctx, group, 12.5, 4.4, 17.7, m.p531BrownStone, mcX, 2.36, mcZ);
    this.addBox(ctx, group, 12.9, 0.65, 18.1, m.trioDarkGranite, mcX, 4.7, mcZ);
    this.addBox(ctx, group, 0.22, 2.5, 12.0, m.alNoorCobaltGlass, mcX + 6.28, 1.8, mcZ, false);
    this.addPlane(ctx, group, 2.4, 2.4, mcdSignMat, mcX + 6.48, 3.6, mcZ, Math.PI / 2);

    // -------------------------------------------------------------------------
    // 5. PROWASH CAR WASH BAY (OSM Way 377464135: 20.0 m × 14.2 m, Capture 41 & 44)
    //    Local offset (+19.5, 0, -22.6)
    // -------------------------------------------------------------------------
    const pwX = 19.5;
    const pwZ = -22.6;
    this.addBox(ctx, group, 20.0, 4.5, 14.2, m.alNoorWhiteCladding, pwX, 2.41, pwZ);
    this.addBox(ctx, group, 20.6, 0.95, 4.2, m.rtaMeterGreen, pwX, 4.35, pwZ + 8.6);
    this.addPlane(ctx, group, 16.0, 0.95, prowashFasciaMat, pwX, 4.35, pwZ + 10.74, 0);
    // Dark car-wash tunnel entrance bay
    this.addBox(ctx, group, 5.2, 3.4, 0.3, m.trioDarkGranite, pwX, 1.86, pwZ + 7.12, false);

    // -------------------------------------------------------------------------
    // 6. TALL ENOC TOTEM PYLON & MCDONALD'S GOLDEN ARCHES / 24H PYLON (Capture 41 & 44!)
    // -------------------------------------------------------------------------
    // Tall ENOC emerald-green & red totem pylon at SW corner facing 204th Rd
    this.addBox(ctx, group, 2.6, 8.6, 0.72, m.rtaMeterGreen, -25.5, 4.46, 28.5);
    this.addPlane(ctx, group, 2.56, 8.5, enocTotemMat, -25.5, 4.46, 28.9, 0);
    this.addPlane(ctx, group, 2.56, 8.5, enocTotemMat, -25.5, 4.46, 28.1, Math.PI);

    // Tall McDonald's Golden Arches + 24H Drive-Thru pylon at SE corner beside Sheffield School
    const pylonX = 27.8;
    const pylonZ = 24.5;
    this.addCylinder(ctx, group, 0.24, 0.34, 10.2, m.trioAluminum, pylonX, 5.26, pylonZ, 10);
    this.addBox(ctx, group, 2.8, 2.8, 0.52, m.alGurgRoseTerracotta, pylonX, 10.6, pylonZ);
    this.addPlane(ctx, group, 2.75, 2.75, mcdSignMat, pylonX, 10.6, pylonZ + 0.3, 0);
    this.addPlane(ctx, group, 2.75, 2.75, mcdSignMat, pylonX, 10.6, pylonZ - 0.3, Math.PI);
    // Circular 24H clock badge mounted mid-pole (Capture 41 & 44!)
    this.addCylinder(ctx, group, 0.95, 0.95, 0.22, m.trioDarkGranite, pylonX, 6.4, pylonZ + 0.65, 16);
    this.addPlane(ctx, group, 1.65, 1.65, badge24hMat, pylonX + 0.14, 6.4, pylonZ + 0.65, Math.PI / 2);
    this.addPlane(ctx, group, 1.65, 1.65, badge24hMat, pylonX - 0.14, 6.4, pylonZ + 0.65, -Math.PI / 2);

    // Forecourt vehicles (white van fueling + pickup + SUV)
    const van = ctx.vehicles.createHiAceVan();
    van.position.set(canX + 0.5, 0.16, canZ + 6.0);
    van.rotation.y = Math.PI * 0.5;
    group.add(van);
    const car = ctx.vehicles.createVehicle('sedan_white');
    car.position.set(canX - 0.5, 0.16, canZ - 6.0);
    car.rotation.y = Math.PI * 0.5;
    group.add(car);
  }
}
