import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Palm Valley Restaurant Pavilion ("وادي النخيل") — Street 1 South-East Corner.
 * Dark matte-black steel pavilion with teak wood slats, expanded wire mesh,
 * grid-mullioned windows, building-owned golden Arabic fascia signage, and waving UAE flag.
 */
export class PalmValleyPavilionBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'palm_valley_pavilion',
    name: 'Palm Valley Restaurant',
    godotSlug: 'palm_valley_pavilion',
    street: 'street1',
    category: 'building',
    summary:
      'Dark steel-framed cafe pavilion with teak wood slats, wire mesh screens, golden Arabic signage, and flying UAE flag.',
    position: { x: 16.5, y: 0, z: 43 },
    rotationY: -Math.PI / 2,
    bounds: { x: 18, y: 6.2, z: 11 },
    focusCamera: { x: -2, y: 4.2, z: 46 },
    focusTarget: { x: 15, y: 3.0, z: 43 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned Palm Valley Restaurant Fascia Sign ("وادي النخيل")
    const palmSignMat = ctx.signage.getOrCreate('palm_valley_sign', {
      width: 1024,
      height: 192,
      roughness: 0.45,
      metalness: 0.3,
      draw: (c) => {
        c.fillStyle = '#3f2c22';
        c.fillRect(0, 0, 1024, 192);
        c.fillStyle = '#261812';
        for (let y = 0; y < 192; y += 24) c.fillRect(0, y, 1024, 4);
        c.strokeStyle = '#d6b05c';
        c.lineWidth = 7;
        c.beginPath();
        c.arc(512, 96, 46, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#d6b05c';
        c.fillRect(507, 88, 10, 48);
        for (let f = -3; f <= 3; f++) {
          c.save();
          c.translate(512, 86);
          c.rotate(f * 0.38);
          c.fillRect(-3, -34, 6, 34);
          c.restore();
        }
        c.fillStyle = '#e0bc66';
        c.font = '700 66px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('وادي', 675, 100);
        c.fillText('النخيل', 330, 100);
      },
    });

    // Raised dark-grey paving plinth & warm illuminated cafe core
    this.addBox(ctx, group, 18.4, 0.28, 11.4, mats.trioDarkGranite, 0, 0.14, 0);
    this.addBox(ctx, group, 16.6, 3.8, 6.2, mats.palmInteriorGlow, 0, 2.18, -2.0);
    this.addBox(ctx, group, 17.8, 0.55, 10.6, mats.palmBlackSteel, 0, 4.35, 0);

    // Front fascia signboard
    this.addBox(ctx, group, 17.8, 1.15, 0.28, palmSignMat, 0, 4.78, 5.25, false);

    // Structural black steel terrace posts & rails
    for (const px of [-8.6, -5.8, -2.9, 0.0, 2.9, 5.8, 8.6]) {
      this.addBox(ctx, group, 0.22, 4.1, 0.22, mats.palmBlackSteel, px, 2.2, 5.1);
    }
    this.addBox(ctx, group, 17.4, 0.16, 0.18, mats.palmBlackSteel, 0, 1.45, 5.1);
    this.addBox(ctx, group, 17.4, 0.16, 0.18, mats.palmBlackSteel, 0, 3.35, 5.1);

    // Alternating teak wood slat panels and expanded metal wire mesh
    const bays: [number, number, boolean][] = [
      [-7.2, 2.55, false],
      [-4.35, 2.55, true],
      [-1.45, 2.55, false],
      [1.45, 2.55, true],
      [4.35, 2.55, false],
      [7.2, 2.55, true],
    ];
    for (const [bx, bw, isTeak] of bays) {
      this.addBox(
        ctx,
        group,
        bw,
        0.82,
        0.12,
        isTeak ? mats.palmTeakWood : mats.palmWireMesh,
        bx,
        3.78,
        5.1,
        false,
      );
      if (Math.abs(bx - 4.35) > 0.5) {
        this.addBox(
          ctx,
          group,
          bw,
          1.22,
          0.12,
          isTeak ? mats.palmTeakWood : mats.palmWireMesh,
          bx,
          0.82,
          5.1,
          false,
        );
      }
    }

    // Interior black grid-mullioned glazing behind terrace
    this.addBox(ctx, group, 16.2, 2.8, 0.15, mats.trioBlueGlass, 0, 2.3, 1.25, false);
    for (let gx = -7.5; gx <= 7.5; gx += 1.5) {
      this.addBox(ctx, group, 0.08, 2.8, 0.2, mats.palmBlackSteel, gx, 2.3, 1.28, false);
    }
    for (const gy of [1.4, 2.3, 3.2]) {
      this.addBox(ctx, group, 16.2, 0.08, 0.2, mats.palmBlackSteel, 0, gy, 1.28, false);
    }

    // Side walls
    this.addBox(ctx, group, 0.24, 4.1, 10.2, mats.palmTeakWood, -8.65, 2.2, 0);
    this.addBox(ctx, group, 0.24, 4.1, 10.2, mats.palmTeakWood, 8.65, 2.2, 0);

    // Center angled flagpole flying the UAE flag
    const pole = this.addCylinder(ctx, group, 0.05, 0.06, 3.4, mats.chromeTrim, 0.15, 5.3, 5.55, 10, false);
    pole.rotation.x = 0.22;

    const flagGeo = ctx.geometries.trackUnique(new THREE.PlaneGeometry(1.75, 0.92, 6, 1));
    const posAttr = flagGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const fx = posAttr.getX(i);
      posAttr.setZ(i, Math.sin(fx * 3.5) * 0.11);
    }
    flagGeo.computeVertexNormals();
    const flagMesh = new THREE.Mesh(flagGeo, mats.uaeFlag);
    flagMesh.position.set(-0.72, 6.25, 5.85);
    group.add(flagMesh);

    // Outdoor grey waste bin on forecourt
    this.addBox(ctx, group, 0.68, 1.05, 0.62, mats.trioAluminum, 2.5, 0.65, 5.85);
  }
}
