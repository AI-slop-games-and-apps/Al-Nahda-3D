import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-230, -21);
const FOCUS_CAM = street24LocalToWorld(-224, -62);
const FOCUS_TGT = street24LocalToWorld(-230, -18);

/**
 * Nesto Hypermarket — Al Nahda 2 (Amman St / D97 West of Tiger Tower).
 * Iconic 4-story wide hypermarket landmark matching the Amman St reference photo:
 * - Sculptural sweeping champagne-gold diamond-lattice S-wave facade ribbon spanning the full 56m frontage
 * - Giant curved dark-blue glass arched atrium on the West/right (-x) corner
 * - Horizontal fluted cream upper cladding with bold red/green NESTO HYPERMARKET + shopping bag emblem,
 *   Arabic نستو هايبرماركت, and FOODBOOK / فودبوك signage
 * - Curved stepped-back rooftop penthouse over the West half
 * - Wide sandy Amman St frontage apron with parked cars & blue/white delivery trucks
 */
export class NestoHypermarketBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'nesto_hypermarket_al_nahda_2',
    name: 'Nesto Hypermarket — Al Nahda 2',
    godotSlug: 'nesto_hypermarket_al_nahda_2',
    street: 'street24',
    category: 'building',
    summary:
      '4-story flagship Nesto Hypermarket along Amman St (D97) west of Tiger Tower featuring the sweeping champagne-gold diamond-lattice S-wave facade ribbon, arched blue-glass atrium, NESTO HYPERMARKET / FOODBOOK signage, curved penthouse, and sandy parking apron with delivery trucks.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 58, y: 22, z: 30 },
    focusCamera: { x: FOCUS_CAM.x, y: 8.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 9.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 56.0;
    const d = 28.0;
    const h = 18.2;
    const hw = w / 2;
    const hd = d / 2;

    // 1. Tileable Champagne-Gold Diamond-Lattice Perforated Cladding (for ExtrudeGeometry S-wave ribbon)
    const diamondRibbonMat = ctx.signage.getOrCreate('nesto_gold_diamond_ribbon', {
      width: 256,
      height: 256,
      roughness: 0.42,
      metalness: 0.36,
      repeatX: 0.36,
      repeatY: 0.36,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c8b38c';
        c.fillRect(0, 0, cw, ch);

        const step = 32;
        for (let y = 0; y < ch; y += step) {
          for (let x = 0; x < cw; x += step) {
            // Subtle chamfered diamond tile highlight + shadow
            c.fillStyle = '#d8c5a0';
            c.beginPath();
            c.moveTo(x + step / 2, y + 2);
            c.lineTo(x + step - 2, y + step / 2);
            c.lineTo(x + step / 2, y + step - 2);
            c.lineTo(x + 2, y + step / 2);
            c.closePath();
            c.fill();

            c.strokeStyle = '#8b7350';
            c.lineWidth = 2.4;
            c.stroke();

            // Inner metallic perforation dot
            c.fillStyle = '#9f8760';
            c.beginPath();
            c.arc(x + step / 2, y + step / 2, 2.6, 0, Math.PI * 2);
            c.fill();
          }
        }
      },
    });

    // 2. Bilingual Upper Cladding Sign Strip: NESTO HYPERMARKET + Bag Logo + نستو هايبرماركت + FOODBOOK
    const nestoHeaderSignMat = ctx.signage.getOrCreate('nesto_hypermarket_header', {
      width: 2048,
      height: 320,
      roughness: 0.38,
      metalness: 0.14,
      emissiveColor: 0xfff8f0,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        // Horizontal fluted ivory-cream cladding background
        c.fillStyle = '#e5dfd2';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#cbc3b2';
        for (let y = 18; y < ch; y += 28) {
          c.fillRect(0, y, cw, 4);
        }
        // Subtle recessed dark-grey vent panels on upper band
        c.fillStyle = '#52525b';
        for (const vx of [120, 410, 740, 1420, 1690]) {
          c.fillRect(vx, 34, 150, 38);
          c.fillStyle = '#3f3f46';
          for (let ly = 40; ly < 70; ly += 8) {
            c.fillRect(vx, ly, 150, 2);
          }
          c.fillStyle = '#52525b';
        }

        // Left side: NESTO (bold crimson red) + HYPERMARKET (forest green)
        c.fillStyle = '#b91c1c';
        c.font = '900 112px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('NESTO', 64, 156);

        c.fillStyle = '#15803d';
        c.font = '800 58px sans-serif';
        c.fillText('HYPERMARKET', 470, 162);

        // Center-left: Iconic red & teal Nesto shopping bag icon
        c.save();
        c.translate(970, 148);
        c.strokeStyle = '#0d9488';
        c.lineWidth = 10;
        c.beginPath();
        c.arc(0, -46, 22, Math.PI, 0);
        c.stroke();
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.moveTo(-36, -42);
        c.lineTo(36, -42);
        c.lineTo(44, 52);
        c.lineTo(-44, 52);
        c.closePath();
        c.fill();
        c.fillStyle = '#14b8a6';
        c.font = '900 56px sans-serif';
        c.textAlign = 'center';
        c.fillText('N', 0, 14);
        c.restore();

        // Center-right: Arabic نستو (red) + هايبرماركت (green)
        c.fillStyle = '#b91c1c';
        c.font = '900 92px serif';
        c.textAlign = 'left';
        c.fillText('نستو', 1320, 146);

        c.fillStyle = '#15803d';
        c.font = '700 44px serif';
        c.fillText('هايبرماركت', 1105, 154);

        // Sub-brand below Arabic: FOODBOOK  فودبوك
        c.fillStyle = '#991b1b';
        c.font = '800 38px sans-serif';
        c.fillText('FOODBOOK', 1170, 246);
        c.fillStyle = '#7f1d1d';
        c.font = '700 40px serif';
        c.fillText('فودبوك', 1420, 244);
      },
    });

    // 3. Main 4-story cream-ivory fluted mall block
    this.addBox(ctx, group, w, h, d, mats.alNoorTileGrid, 0, h / 2, 0);
    // Crisp dark horizontal architectural reveal bands on upper stories
    for (const ry of [12.4, 15.6, 17.85]) {
      this.addBox(ctx, group, w + 0.25, 0.36, d + 0.25, mats.alNoorSlateBand, 0, ry, 0, false);
    }

    // Upper North (-z) header fascia with NESTO HYPERMARKET / FOODBOOK signage
    this.addPlane(ctx, group, 50.0, 7.6, nestoHeaderSignMat, 2.0, 13.6, -hd - 0.08, Math.PI);

    // 4. Ground-floor dark-glazed mall entrance arcade across North (-z) frontage
    // Recessed dark glass curtain wall along the left & center retail bays
    this.addBox(ctx, group, 35.0, 7.2, 0.35, mats.alNoorCobaltGlass, 9.2, 3.6, -hd + 0.15, false);
    for (let i = 0; i <= 10; i++) {
      const mx = -8.0 + i * 3.45;
      this.addBox(ctx, group, 0.22, 7.2, 0.45, mats.trioAluminum, mx, 3.6, -hd + 0.05, false);
    }
    // Main sliding mall entrance frames on East-Center (+x)
    this.addBox(ctx, group, 6.8, 4.4, 0.55, mats.trioDarkGranite, 15.5, 2.2, -hd - 0.08);
    this.addBox(ctx, group, 5.6, 3.8, 0.25, mats.palmInteriorGlow, 15.5, 1.95, -hd - 0.25, false);

    // 5. Giant Curved Dark-Blue Glass Arched Atrium on West/Right (-x) side (Capture25 right!)
    // Deep reflective blue-glass triangular/curved curtain wall spanning x = -27.5 .. -5.5
    const atriumGlassShape = new THREE.Shape();
    atriumGlassShape.moveTo(-27.2, 0.0);
    atriumGlassShape.lineTo(-4.0, 0.0);
    atriumGlassShape.quadraticCurveTo(-12.0, 10.5, -21.0, 14.5);
    atriumGlassShape.quadraticCurveTo(-26.5, 12.0, -27.2, 0.0);
    const atriumGlassGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(atriumGlassShape, { depth: 0.45, bevelEnabled: false }),
    );
    const atriumGlassMesh = new THREE.Mesh(atriumGlassGeo, mats.alNoorCobaltGlass);
    atriumGlassMesh.position.set(0, 0, -hd - 0.28);
    group.add(atriumGlassMesh);

    // Secondary dramatic vaulted arch portal on the far West (-x) entrance bay
    const westArchGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.6, 5.6, 0.7, 24, 1, false, Math.PI / 2, Math.PI),
    );
    const westArchMesh = new THREE.Mesh(westArchGeo, mats.alNoorCobaltGlass);
    westArchMesh.rotation.x = Math.PI / 2;
    westArchMesh.position.set(-22.2, 1.8, -hd - 0.24);
    group.add(westArchMesh);
    // Warm lit mall entrance vestibule inside the arch
    this.addBox(ctx, group, 5.2, 3.6, 0.45, mats.palmInteriorGlow, -22.2, 1.8, -hd - 0.46, false);

    // 6. Iconic Sweeping Champagne-Gold Diamond-Lattice S-Wave Facade Ribbon (Capture25 hero feature!)
    // Remember: Viewer looks South, so +x = Viewer LEFT, -x = Viewer RIGHT!
    // Left (+28): starts low near ground (y = 2.6..6.8) -> rises into broad hump at +16 (y = 6.2..11.2)
    // -> dips smoothly at x = 0 (y = 1.6..6.8) -> sweeps dramatically UP at -16..-28 (cresting at y = 17.6!)
    // with a graceful sculpted arch leg landing at x = -14.5 and curving over the West atrium!
    const waveShape = new THREE.Shape();
    // Upper silhouette edge from Left (+28.2) to Right (-28.2)
    waveShape.moveTo(28.2, 6.2);
    waveShape.bezierCurveTo(22.0, 10.6, 12.0, 10.6, 3.0, 7.4);
    waveShape.bezierCurveTo(-4.0, 4.8, -11.5, 11.4, -19.5, 15.8);
    waveShape.bezierCurveTo(-23.5, 17.4, -26.5, 17.6, -28.2, 17.2);
    // Right edge dropping down around the West arch top
    waveShape.lineTo(-28.2, 11.4);
    // Underside of the dramatic right arch & sweeping S-ribbon back to Left (+28.2)
    waveShape.bezierCurveTo(-24.5, 12.8, -19.2, 11.0, -16.8, 0.0);
    waveShape.lineTo(-10.2, 0.0);
    waveShape.bezierCurveTo(-11.2, 6.2, -14.5, 9.8, -17.5, 11.8);
    // Sweep under center dip & left hump
    waveShape.bezierCurveTo(-10.5, 8.4, -4.5, 1.2, 3.0, 1.4);
    waveShape.bezierCurveTo(11.0, 1.6, 17.5, 5.8, 23.8, 5.2);
    waveShape.bezierCurveTo(26.2, 4.8, 27.6, 3.4, 28.2, 1.8);
    waveShape.closePath();

    const waveGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(waveShape, {
        depth: 0.95,
        bevelEnabled: true,
        bevelThickness: 0.14,
        bevelSize: 0.12,
        bevelSegments: 2,
        curveSegments: 28,
      }),
    );
    const waveMesh = new THREE.Mesh(waveGeo, diamondRibbonMat);
    waveMesh.position.set(0, 0, -hd - 1.05);
    waveMesh.castShadow = true;
    waveMesh.receiveShadow = true;
    group.add(waveMesh);

    // Secondary sculpted structural fin framing the outer right (-x) corner of the arch
    const rightLegShape = new THREE.Shape();
    rightLegShape.moveTo(-28.2, 17.4);
    rightLegShape.lineTo(-25.6, 16.8);
    rightLegShape.quadraticCurveTo(-26.8, 9.0, -28.2, 0.0);
    rightLegShape.closePath();
    const rightLegGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(rightLegShape, { depth: 0.95, bevelEnabled: false }),
    );
    const rightLegMesh = new THREE.Mesh(rightLegGeo, diamondRibbonMat);
    rightLegMesh.position.set(0, 0, -hd - 1.05);
    group.add(rightLegMesh);

    // 7. Curved Stepped-Back Rooftop Penthouse Setback over West/Right half (-x) (Capture25 top-right)
    const pentH = 3.6;
    this.addBox(ctx, group, 34.0, pentH, 22.0, mats.damasIvoryStucco, -8.0, h + pentH / 2, 1.5);
    this.addBox(ctx, group, 34.6, 0.45, 22.6, mats.alNoorWhiteCladding, -8.0, h + pentH + 0.15, 1.5);
    // Rounded East edge drum on penthouse matching Capture25
    this.addCylinder(ctx, group, 11.0, 11.0, pentH, mats.damasIvoryStucco, 8.8, h + pentH / 2, 1.5, 20);
    // Dark penthouse clerestory ribbon windows
    for (const wx of [-20, -14, -8, -2, 4]) {
      this.addBox(ctx, group, 3.6, 1.35, 0.25, mats.trioBlueGlass, wx, h + 1.8, -9.55, false);
    }

    // Side & Rear architectural banding
    for (const sx of [-1, 1]) {
      for (const wy of [6.0, 10.5, 14.8]) {
        this.addBox(ctx, group, 0.22, 1.4, d - 5.0, mats.trioBlueGlass, sx * (hw + 0.06), wy, 0, false);
      }
    }

    // 8. Wide Sandy Amman St Frontage Apron + Parked Cars & Delivery Trucks (Capture25 foreground!)
    this.addBox(ctx, group, w + 8.0, 0.08, 13.0, mats.gravelYard, 0, 0.04, -hd - 7.0, false);

    // Parked customer cars along Nesto frontage
    const nestoCars: [number, number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'suv_white' | 'suv_maroon'][] = [
      [22.5, -hd - 4.2, 'sedan_white'],
      [18.2, -hd - 4.2, 'suv_white'],
      [6.5, -hd - 4.2, 'sedan_silver'],
      [-2.0, -hd - 4.2, 'sedan_charcoal'],
      [-12.5, -hd - 4.2, 'suv_maroon'],
      [-20.5, -hd - 4.2, 'sedan_white'],
    ];
    nestoCars.forEach(([cx, cz, variant], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.position.set(cx, 0.05, cz);
      car.rotation.y = (idx % 2 === 0 ? 0.04 : -0.04);
      group.add(car);
    });

    // Iconic Blue & White Nesto Delivery Box Trucks parked right out front (Capture25!)
    for (const [tx, boxMat] of [
      [12.2, mats.deliveryBoxBlue],
      [1.8, mats.deliveryBoxBlue],
    ] as const) {
      const truck = new THREE.Group();
      truck.position.set(tx, 0.05, -hd - 4.8);
      // Cab
      this.addBox(ctx, truck, 1.95, 1.65, 1.65, mats.carWhite, 0, 1.25, -1.75);
      this.addBox(ctx, truck, 1.75, 0.65, 0.16, mats.carGlass, 0, 1.52, -2.58, false);
      // Tall box cargo body
      this.addBox(ctx, truck, 2.05, 2.25, 3.6, boxMat, 0, 1.72, 0.9);
      // Chassis & wheels
      this.addBox(ctx, truck, 1.85, 0.35, 4.9, mats.darkSteel, 0, 0.55, 0.15, false);
      for (const wx of [-0.95, 0.95]) {
        for (const wz of [-1.7, 1.6]) {
          const wheel = new THREE.Mesh(ctx.geometries.cylinder(0.42, 0.42, 0.28, 12), mats.tireRubber);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(wx, 0.42, wz);
          truck.add(wheel);
        }
      }
      group.add(truck);
    }
  }
}
