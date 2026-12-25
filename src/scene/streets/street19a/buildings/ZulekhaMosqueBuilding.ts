import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Al Nahda 2 Mosque (adjacent to Zulekha Hospital) — OSM Way 1118027196 (28.09 m × 41.28 m).
 * Oriented at exact 1:1 OSM Qibla bearing (`rotationY = 0.77 rad` ≈ 44°), immediately east of
 * Zulekha Hospital along 38 St / 204th Rd.
 *
 * Photo-matched Emirati architecture (Captures 36, 38, & 39):
 * - Main cream-sandstone prayer hall with crenellated/merlon parapet crown and pairs of tall
 *   pointed Islamic arched windows framed in ornate molded cream arabesque borders
 * - Large ribbed/fluted hemispherical central dome resting on an octagonal clerestory drum,
 *   crowned by a tall gilded crescent finial (Hilal)
 * - Tall slender Emirati minaret (~28.5 m) rising from a square sandstone base to a tapered
 *   cylindrical shaft, flared muqarnas balcony (Shurfa), arched lantern turret, conical cap, and finial
 * - Expansive warm-tan tensile-fabric courtyard & shaded entry/parking canopies on slim steel posts
 * - Low Emirati cream-sandstone perimeter wall with square capped piers & decorative mashrabiya metal gates
 */
export class ZulekhaMosqueBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'zulekha_mosque_al_nahda',
    name: 'Al Nahda 2 Mosque (Zulekha Hospital)',
    godotSlug: 'zulekha_mosque_al_nahda',
    street: 'street19a',
    category: 'building',
    summary:
      '1:1 OSM Qibla-oriented Emirati mosque immediately east of Zulekha Hospital (Way 1118027196, 28.09 m × 41.28 m) featuring a ribbed hemispherical central dome, 28.5 m slender Emirati minaret, tall pointed-arch arabesque windows, tan tensile courtyard shade canopies, and mashrabiya perimeter gates.',
    position: { x: -8.04, y: 0, z: 759.08 },
    rotationY: 0.77,
    bounds: { x: 28.09, y: 28.5, z: 41.28 },
    focusCamera: { x: 38.0, y: 12.0, z: 720.0 },
    focusTarget: { x: -8.04, y: 8.5, z: 759.08 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const wX = 28.09;
    const dZ = 41.28;
    const hx = wX * 0.5; // 14.045
    const hz = dZ * 0.5; // 20.64

    // -------------------------------------------------------------------------
    // 1. BUILDING-OWNED POINTED-ARCH ARABESQUE WINDOW & MASHRABIYA GATE TEXTURES
    // -------------------------------------------------------------------------
    const archedWindowMat = ctx.signage.getOrCreate('zulekha_mosque_pointed_arch_v1', {
      width: 256,
      height: 384,
      roughness: 0.45,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.03,
      nightEmissiveIntensity: 0.42,
      draw: (c, cw, ch) => {
        // Warm sandstone wall surround
        c.fillStyle = '#d8c5a8';
        c.fillRect(0, 0, cw, ch);

        // Outer molded cream pointed-arch frame with scalloped arabesque dots
        c.fillStyle = '#f5eedf';
        c.beginPath();
        c.moveTo(22, ch - 12);
        c.lineTo(22, ch * 0.42);
        c.quadraticCurveTo(22, ch * 0.14, cw * 0.5, 18);
        c.quadraticCurveTo(cw - 22, ch * 0.14, cw - 22, ch * 0.42);
        c.lineTo(cw - 22, ch - 12);
        c.closePath();
        c.fill();

        // Dark recessed pointed-arch glass & geometric mashrabiya lattice
        c.fillStyle = '#334155';
        c.beginPath();
        c.moveTo(42, ch - 18);
        c.lineTo(42, ch * 0.44);
        c.quadraticCurveTo(42, ch * 0.22, cw * 0.5, 44);
        c.quadraticCurveTo(cw - 42, ch * 0.22, cw - 42, ch * 0.44);
        c.lineTo(cw - 42, ch - 18);
        c.closePath();
        c.fill();

        // Cream geometric Islamic lattice bars inside the arch
        c.strokeStyle = '#e7dcc8';
        c.lineWidth = 4;
        for (let y = 78; y < ch - 24; y += 34) {
          c.beginPath();
          c.moveTo(44, y);
          c.lineTo(cw - 44, y);
          c.stroke();
        }
        for (let x = 76; x < cw - 50; x += 36) {
          c.beginPath();
          c.moveTo(x, 64);
          c.lineTo(x, ch - 18);
          c.stroke();
        }
      },
    });

    const mashrabiyaGateMat = ctx.signage.getOrCreate('zulekha_mosque_mashrabiya_gate_v1', {
      width: 256,
      height: 128,
      roughness: 0.5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e8dcc6';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#a89274';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        // Geometric diamond lattice pattern
        for (let x = 16; x < cw; x += 32) {
          for (let y = 16; y < ch; y += 32) {
            c.beginPath();
            c.moveTo(x, y - 12);
            c.lineTo(x + 12, y);
            c.lineTo(x, y + 12);
            c.lineTo(x - 12, y);
            c.closePath();
            c.stroke();
          }
        }
      },
    });

    // -------------------------------------------------------------------------
    // 2. PAVED MOSQUE COURTYARD PLINTH
    // -------------------------------------------------------------------------
    this.addBox(ctx, group, wX, 0.26, dZ, m.parkGreyPaver, 0, 0.13, 0, false);

    // -------------------------------------------------------------------------
    // 3. MAIN EMIRATI PRAYER HALL + RIBBED CENTRAL DOME (Capture 38 & 39!)
    //    Occupies the SW/Center portion of the OSM footprint
    // -------------------------------------------------------------------------
    const hallW = 21.5;
    const hallD = 21.0;
    const hallH = 7.6;
    const hallZ = 3.5;

    // Warm cream-sandstone prayer hall body
    this.addBox(ctx, group, hallW, hallH, hallD, m.damasIvoryStucco, 0, 0.26 + hallH * 0.5, hallZ);
    // Decorative stepped cornice + crenellated Emirati parapet merlons around top of prayer hall
    this.addBox(ctx, group, hallW + 0.5, 0.42, hallD + 0.5, m.p557SandBeige, 0, 0.26 + hallH + 0.21, hallZ);
    for (let mx = -hallW * 0.5 + 0.8; mx <= hallW * 0.5 - 0.8; mx += 1.6) {
      this.addBox(ctx, group, 0.72, 0.48, 0.35, m.damasIvoryStucco, mx, 0.26 + hallH + 0.65, hallZ - hallD * 0.5 - 0.1, false);
      this.addBox(ctx, group, 0.72, 0.48, 0.35, m.damasIvoryStucco, mx, 0.26 + hallH + 0.65, hallZ + hallD * 0.5 + 0.1, false);
    }
    for (let mz = hallZ - hallD * 0.5 + 0.8; mz <= hallZ + hallD * 0.5 - 0.8; mz += 1.6) {
      this.addBox(ctx, group, 0.35, 0.48, 0.72, m.damasIvoryStucco, -hallW * 0.5 - 0.1, 0.26 + hallH + 0.65, mz, false);
      this.addBox(ctx, group, 0.35, 0.48, 0.72, m.damasIvoryStucco, hallW * 0.5 + 0.1, 0.26 + hallH + 0.65, mz, false);
    }

    // Tall pointed-arch arabesque windows on all 4 prayer hall walls (2–3 per face, Capture 39!)
    for (const wx of [-5.8, 0, 5.8]) {
      this.addPlane(ctx, group, 3.2, 4.8, archedWindowMat, wx, 4.4, hallZ - hallD * 0.5 - 0.08, Math.PI);
      this.addPlane(ctx, group, 3.2, 4.8, archedWindowMat, wx, 4.4, hallZ + hallD * 0.5 + 0.08, 0);
    }
    for (const wz of [hallZ - 5.4, hallZ, hallZ + 5.4]) {
      this.addPlane(ctx, group, 3.2, 4.8, archedWindowMat, -(hallW * 0.5 + 0.08), 4.4, wz, -Math.PI / 2);
      this.addPlane(ctx, group, 3.2, 4.8, archedWindowMat, hallW * 0.5 + 0.08, 4.4, wz, Math.PI / 2);
    }

    // Octagonal Dome Drum + Large Ribbed Hemispherical Central Dome + Gilded Finial (Captures 38 & 39!)
    const domeBaseY = 0.26 + hallH;
    this.addCylinder(ctx, group, 6.2, 6.4, 2.2, m.damasIvoryStucco, 0, domeBaseY + 1.1, hallZ, 8);
    this.addCylinder(ctx, group, 6.5, 6.5, 0.32, m.p557SandBeige, 0, domeBaseY + 2.25, hallZ, 8, false);
    // Large hemispherical ribbed dome (scaled sphere)
    const domeGeo = ctx.geometries.sphere(5.6, 16, 12);
    const domeMesh = new THREE.Mesh(domeGeo, m.alNoorWhiteCladding);
    domeMesh.position.set(0, domeBaseY + 2.35, hallZ);
    domeMesh.scale.set(1, 0.78, 1);
    domeMesh.castShadow = true;
    domeMesh.receiveShadow = true;
    group.add(domeMesh);
    // Tall gilded/bronze Hilal spire finial
    this.addCylinder(ctx, group, 0.08, 0.14, 2.4, m.p531BrownStone, 0, domeBaseY + 7.4, hallZ, 8, false);
    this.addSphere(ctx, group, 0.28, m.p531BrownStone, 0, domeBaseY + 7.2, hallZ, 8, 6, false);

    // -------------------------------------------------------------------------
    // 4. TALL SLENDER EMIRATI MINARET (~28.5 m, Captures 36 & 39!)
    //    Positioned at the East/NE corner of the prayer hall
    // -------------------------------------------------------------------------
    const minX = 10.6;
    const minZ = -6.8;
    // Square sandstone base
    this.addBox(ctx, group, 3.6, 9.2, 3.6, m.damasIvoryStucco, minX, 4.86, minZ);
    // Octagonal transition collar
    this.addCylinder(ctx, group, 1.55, 1.85, 1.8, m.p557SandBeige, minX, 10.3, minZ, 8);
    // Tall slender cylindrical minaret shaft
    this.addCylinder(ctx, group, 1.28, 1.52, 10.6, m.damasIvoryStucco, minX, 16.5, minZ, 16);
    // Flared muqarnas circular balcony (Shurfa) & parapet rail
    this.addCylinder(ctx, group, 2.15, 1.32, 1.05, m.p557SandBeige, minX, 22.1, minZ, 16);
    this.addCylinder(ctx, group, 2.18, 2.18, 0.85, m.damasIvoryStucco, minX, 23.0, minZ, 16);
    // Upper lantern turret + pointed conical cap + tall finial spire
    this.addCylinder(ctx, group, 1.05, 1.15, 2.2, m.damasIvoryStucco, minX, 24.4, minZ, 12);
    this.addCone(ctx, group, 1.18, 2.5, m.alNoorWhiteCladding, minX, 26.6, minZ, 12);
    this.addCylinder(ctx, group, 0.05, 0.08, 1.8, m.p531BrownStone, minX, 28.4, minZ, 6, false);

    // -------------------------------------------------------------------------
    // 5. ABLUTION / IMAM WING & TAN TENSILE COURTYARD SHADE CANOPIES (Capture 39!)
    // -------------------------------------------------------------------------
    // Low cream ablution/service wing along the East-North flank
    this.addBox(ctx, group, 12.5, 4.2, 6.2, m.damasIvoryStucco, 6.5, 2.36, -12.5);
    this.addBox(ctx, group, 12.8, 0.35, 6.5, m.p557SandBeige, 6.5, 4.6, -12.5, false);

    // Wide warm-tan curved tensile-fabric shade canopies over the front entry & NE courtyard (Capture 39!)
    for (const [cx, cz, cw, cd] of [
      [-4.2, -11.5, 13.5, 10.2],
      [6.2, -17.5, 12.0, 5.2],
      [-5.5, -17.5, 10.0, 5.2],
    ] as const) {
      this.addBox(ctx, group, cw, 0.18, cd, m.p557SandBeige, cx, 3.65, cz, false);
      for (const px of [-cw * 0.44, cw * 0.44]) {
        for (const pz of [-cd * 0.42, cd * 0.42]) {
          this.addCylinder(ctx, group, 0.1, 0.12, 3.4, m.darkSteel, cx + px, 1.96, cz + pz, 6);
        }
      }
    }

    // -------------------------------------------------------------------------
    // 6. EMIRATI PERIMETER COMPOUND WALL & MASHRABIYA GATES (Capture 39!)
    // -------------------------------------------------------------------------
    const wallY = 1.05;
    // Front (-Z, facing 38 St) & side perimeter piers with decorative mashrabiya metal panels
    for (let x = -hx + 1.2; x <= hx - 1.2; x += 4.2) {
      this.addBox(ctx, group, 0.48, 1.9, 0.48, m.damasIvoryStucco, x, wallY, -(hz - 0.35));
      if (x + 4.2 <= hx - 1.2 && Math.abs(x + 2.1) > 2.5) {
        this.addBox(ctx, group, 3.6, 0.55, 0.32, m.damasIvoryStucco, x + 2.1, 0.54, -(hz - 0.35), false);
        this.addPlane(ctx, group, 3.6, 1.1, mashrabiyaGateMat, x + 2.1, 1.38, -(hz - 0.18), Math.PI);
      }
    }
    // Side walls along West (-X) and East (+X)
    this.addBox(ctx, group, 0.36, 1.65, dZ - 1.2, m.damasIvoryStucco, -(hx - 0.3), wallY, 0);
    this.addBox(ctx, group, 0.36, 1.65, dZ - 1.2, m.damasIvoryStucco, hx - 0.3, wallY, 0);
  }
}
