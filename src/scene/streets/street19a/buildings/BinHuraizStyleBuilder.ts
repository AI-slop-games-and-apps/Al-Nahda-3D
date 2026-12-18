import * as THREE from 'three';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';

export interface BinHuraizStyleSpec {
  readonly signKeyPrefix: string;
  readonly width: number;
  readonly depth: number;
  readonly buildingTitle: string;
  readonly arabicSubtitle?: string;
  readonly lobbyNumber: string;
  readonly forRentPhone?: string;
  readonly palette: 'slate_grey' | 'warm_sandstone';
}

/**
 * Shared 6-story (G+5) architectural geometry builder for the three sister buildings
 * along the south-west stretch of 19A Street:
 *   - Bin Huraiz 3 (cool slate-grey stucco + grey stacked ledger stone)
 *   - Bin Huraiz 2 (cool slate-grey stucco + grey stacked ledger stone)
 *   - Al Nahda Residency (warm golden-ochre stucco + warm tan split-face sandstone)
 *
 * Each building still owns its own BaseBuilding subclass file with exact OSM footprint metadata.
 */
export function buildBinHuraizStyleFacade(
  group: THREE.Group,
  ctx: SceneBuildContext,
  spec: BinHuraizStyleSpec,
): void {
  const mats = ctx.materials;
  const W = spec.width;
  const D = spec.depth;
  const hw = W / 2;
  const hd = D / 2;
  const groundH = 4.4;
  const upperFloors = 5;
  const floorH = 3.15;
  const totalH = groundH + upperFloors * floorH; // 20.15 m
  const isWarm = spec.palette === 'warm_sandstone';

  const addBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    shadow = true,
    rotY = 0,
  ) => {
    const mesh = new THREE.Mesh(ctx.geometries.box(w, h, d), mat);
    mesh.position.set(x, y, z);
    if (rotY !== 0) mesh.rotation.y = rotY;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const addPlane = (
    w: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rotY = 0,
  ) => {
    const mesh = new THREE.Mesh(ctx.geometries.plane(w, h), mat);
    mesh.position.set(x, y, z);
    if (rotY !== 0) mesh.rotation.y = rotY;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Stacked ledger-stone / split-face sandstone ground cladding texture
  const stoneCladMat = ctx.signage.getOrCreate(
    isWarm ? 'bin_huraiz_warm_sandstone_clad' : 'bin_huraiz_grey_ledger_clad',
    {
      width: 256,
      height: 256,
      repeatX: 6,
      repeatY: 2,
      roughness: 0.86,
      metalness: 0.04,
      draw: (c, w, h) => {
        c.fillStyle = isWarm ? '#7c6549' : '#4a525a';
        c.fillRect(0, 0, w, h);
        const rows = 14;
        const rh = h / rows;
        const shades = isWarm
          ? ['#cbb088', '#bfa177', '#d5bd99', '#ae9067', '#c5a982']
          : ['#8c959e', '#7c858e', '#9ba4ad', '#6d767f', '#858e97'];
        for (let r = 0; r < rows; r++) {
          let x = (r % 2) * -18;
          let idx = r * 5;
          while (x < w) {
            const bw = 34 + ((idx * 17) % 36);
            c.fillStyle = shades[idx % shades.length];
            c.fillRect(x + 1, r * rh + 1, bw - 2, rh - 2);
            x += bw;
            idx++;
          }
        }
      },
    },
  );

  // Building title signboard mounted on ledger-stone ground wall
  const titleSignMat = ctx.signage.getOrCreate(`${spec.signKeyPrefix}_title_sign`, {
    width: 512,
    height: 128,
    emissiveColor: 0xfff8e8,
    nightEmissiveIntensity: 0.58,
    draw: (c, w, h) => {
      c.fillStyle = isWarm ? '#cbb088' : '#8f98a1';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = isWarm ? '#7c6549' : '#4f5861';
      c.lineWidth = 6;
      c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#18181b';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (spec.arabicSubtitle) {
        c.font = '800 34px sans-serif';
        c.fillText(spec.arabicSubtitle, w / 2, 42);
        c.font = '900 32px sans-serif';
        c.fillText(spec.buildingTitle, w / 2, 92);
      } else {
        c.font = '900 50px sans-serif';
        c.fillText(spec.buildingTitle, w / 2, h / 2 + 2);
      }
    },
  });

  // Champagne-gold horizontal bar balcony railing (alpha cutout)
  const goldRailMat = ctx.signage.getOrCreate('bin_huraiz_gold_horizontal_rail', {
    width: 256,
    height: 96,
    transparent: true,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.34,
    metalness: 0.65,
    draw: (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#c8aa74';
      c.fillRect(0, 0, w, 10); // top rail
      c.fillRect(0, h - 8, w, 8); // bottom rail
      // 4 crisp horizontal champagne-gold bars
      for (const y of [24, 44, 64]) {
        c.fillRect(0, y, w, 6);
      }
      // Vertical end & mid stanchions
      for (const x of [0, 82, 166, w - 8]) {
        c.fillRect(x, 0, 8, h);
      }
    },
  });

  // Gold-framed 3×3 mullioned square window texture
  const mullionedWinMat = ctx.signage.getOrCreate('bin_huraiz_gold_3x3_window', {
    width: 192,
    height: 192,
    roughness: 0.14,
    metalness: 0.38,
    emissiveColor: 0xffe4b5,
    dayEmissiveIntensity: 0,
    nightEmissiveIntensity: 0.4,
    draw: (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#2c4a62');
      grad.addColorStop(0.55, '#3b617d');
      grad.addColorStop(1, '#1e3447');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#c5a46d';
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.lineWidth = 5;
      for (let i = 1; i < 3; i++) {
        c.beginPath();
        c.moveTo((w / 3) * i, 0);
        c.lineTo((w / 3) * i, h);
        c.moveTo(0, (h / 3) * i);
        c.lineTo(w, (h / 3) * i);
        c.stroke();
      }
    },
  });

  // Lobby number plaque ("30", "32", "34")
  const numPlaqueMat = ctx.signage.getOrCreate(`${spec.signKeyPrefix}_num_plaque`, {
    width: 128,
    height: 128,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.5,
    draw: (c, w, h) => {
      c.fillStyle = '#f8fafc';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#c5a46d';
      c.lineWidth = 8;
      c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = '#18181b';
      c.font = '900 64px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(spec.lobbyNumber, w / 2, h / 2 + 2);
    },
  });

  const upperBodyMat = isWarm ? mats.fillerSandstone : mats.alNoorSlateBand;
  const trimBandMat = isWarm ? mats.damasIvoryStucco : mats.alNoorWhiteCladding;
  const goldAccentMat = mats.darAlSahilPanel;

  // Ground-floor stacked stone base
  addBox(W - 0.6, groundH, D - 0.4, stoneCladMat, 0, groundH / 2, 0);
  // Upper 5-story stucco body
  addBox(W - 0.8, totalH - groundH, D - 0.6, upperBodyMat, 0, groundH + (totalH - groundH) / 2, 0);

  // Crisp white/ivory slab band separating ground from upper floors + crown parapet
  addBox(W + 0.1, 0.34, D + 0.16, trimBandMat, 0, groundH + 0.06, 0);
  addBox(W - 0.3, 1.05, D - 0.2, upperBodyMat, 0, totalH + 0.52, 0);
  addBox(W + 0.2, 0.32, D + 0.25, trimBandMat, 0, totalH + 1.12, 0);
  addBox(W - 2.0, 0.18, D - 1.6, mats.rooftopConcrete, 0, totalH + 0.08, 0, false);
  addBox(10.5, 2.2, 8.0, upperBodyMat, -2.5, totalH + 1.2, 0);

  // ==================== EAST (+X) HERO FACADE FACING 19A STREET ====================
  const eastX = hw - 0.35;

  // Ground floor: golden-framed gridded glass lobby entrance (north-center)
  const lobbyZ = -2.2;
  addBox(0.32, 3.35, 4.4, goldAccentMat, eastX + 0.06, 1.68, lobbyZ, false);
  addBox(0.18, 2.95, 3.7, mats.sapphireCurtainWall, eastX + 0.18, 1.5, lobbyZ, false);
  for (const mz of [-0.95, 0, 0.95]) {
    addBox(0.22, 2.95, 0.09, goldAccentMat, eastX + 0.22, 1.5, lobbyZ + mz, false);
  }
  // Twin white planters beside lobby doors + lobby number plaque
  for (const pz of [-2.6, 2.6]) {
    addBox(0.68, 0.65, 0.68, mats.alNoorWhiteCladding, eastX + 0.48, 0.32, lobbyZ + pz);
    addBox(0.54, 0.54, 0.54, mats.treeFoliage, eastX + 0.48, 0.85, lobbyZ + pz, false);
  }
  addPlane(0.75, 0.75, numPlaqueMat, eastX + 0.16, 2.45, lobbyZ - 3.35, Math.PI / 2);

  // Building name lettering on stone wall north of lobby
  addPlane(4.4, 1.1, titleSignMat, eastX + 0.12, 3.15, -7.2, Math.PI / 2);

  // Optional black-and-white "FOR RENT" banner (Al Nahda Residency)
  if (spec.forRentPhone) {
    const rentMat = ctx.signage.getOrCreate(`${spec.signKeyPrefix}_for_rent`, {
      width: 384,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.6,
      draw: (c, w, h) => {
        c.fillStyle = '#111827';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 8;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = '#ffffff';
        c.font = '900 36px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('للإيجار  FOR RENT', w / 2, 54);
        c.fillStyle = '#facc15';
        c.font = '900 40px sans-serif';
        c.fillText(spec.forRentPhone!, w / 2, 114);
      },
    });
    addPlane(3.2, 1.32, rentMat, eastX + 0.22, 5.4, 1.6, Math.PI / 2);
  }

  // Wide open under-building parking bay on south (+Z) side with twin red/white boom barriers
  const parkZ = 5.6;
  addBox(0.55, 3.55, 7.6, mats.darkSteel, eastX - 0.12, 1.78, parkZ, false);
  addBox(0.55, 3.55, 0.45, stoneCladMat, eastX + 0.04, 1.78, parkZ, false);
  for (const bz of [parkZ - 1.9, parkZ + 1.9]) {
    addBox(0.24, 0.9, 0.24, mats.barrierRed, eastX + 0.16, 0.45, bz - 1.45, false);
    addBox(0.07, 0.08, 2.6, mats.barrierWhite, eastX + 0.16, 0.84, bz, false);
    for (const off of [-0.9, -0.2, 0.5]) {
      addBox(0.08, 0.09, 0.28, mats.barrierRed, eastX + 0.16, 0.84, bz + off, false);
    }
  }

  // Low stone courtyard wall on north (-Z) edge + arched white tensile car-shade canopy behind it
  const wallZ = -(hd + 1.6);
  addBox(0.45, 2.2, 3.2, stoneCladMat, eastX - 0.05, 1.1, wallZ);
  addBox(0.52, 0.2, 3.3, trimBandMat, eastX - 0.05, 2.25, wallZ, false);
  // Arched white tensile parking shade canopy nestled in the north side gap
  for (const cx of [eastX - 4.5, eastX - 11.5]) {
    const shade = addBox(5.6, 0.12, 2.8, mats.mosqueTensileSail, cx, 3.25, wallZ, false);
    shade.rotation.x = 0.08;
    addBox(0.14, 3.15, 0.14, mats.darkSteel, cx - 2.3, 1.58, wallZ + 1.1, false);
    addBox(0.14, 3.15, 0.14, mats.darkSteel, cx + 2.3, 1.58, wallZ + 1.1, false);
  }

  // Upper 5 floors: tall multi-pane blue-grey stairwell curtain glass + gold-framed 3×3 windows + balconies
  // Tall vertical stairwell curtain-glass spine on north-center (Z = -2.2)
  addBox(0.26, totalH - groundH - 0.4, 2.8, mats.alNoorConservatoryGlass, eastX + 0.04, groundH + (totalH - groundH) / 2, lobbyZ, false);
  for (const mz of [-1.42, 0, 1.42]) {
    addBox(0.32, totalH - groundH - 0.4, 0.12, goldAccentMat, eastX + 0.08, groundH + (totalH - groundH) / 2, lobbyZ + mz, false);
  }

  for (let f = 0; f < upperFloors; f++) {
    const fy = groundH + f * floorH + 1.55;

    // Horizontal gold mullion bar across vertical stairwell curtain glass
    addBox(0.32, 0.14, 2.9, goldAccentMat, eastX + 0.08, fy - 1.45, lobbyZ, false);

    // Two wide recessed balconies (north & south wings) with crisp white slabs & champagne-gold horizontal bars
    for (const bz of [-7.4, 4.8]) {
      const bw = bz < 0 ? 5.2 : 6.4;
      addBox(1.15, 0.24, bw + 0.25, trimBandMat, eastX + 0.48, fy - 1.42, bz, false);
      addPlane(bw, 1.02, goldRailMat, eastX + 1.02, fy - 0.78, bz, Math.PI / 2);
      addBox(0.95, 1.02, 0.14, trimBandMat, eastX + 0.5, fy - 0.78, bz - bw / 2, false);
      addBox(0.95, 1.02, 0.14, trimBandMat, eastX + 0.5, fy - 0.78, bz + bw / 2, false);
      addBox(0.16, 2.25, bw - 0.8, mats.trioBlueGlass, eastX + 0.02, fy - 0.05, bz, false);
    }

    // Gold-framed 3×3 mullioned square windows between stairwell & south balcony and near SE corner
    for (const wz of [0.3, 9.2]) {
      addPlane(1.75, 1.75, mullionedWinMat, eastX + 0.08, fy + 0.08, wz, Math.PI / 2);
      addBox(0.24, 0.14, 1.9, trimBandMat, eastX + 0.06, fy - 0.84, wz, false);
    }

    // North (-Z) & South (+Z) long elevations (W ~ 49.5 m)
    const sideXs = [-20.2, -13.4, -6.6, 0.2, 7.0, 13.8, 20.2];
    for (const zDir of [-1, 1] as const) {
      const zFace = zDir * (hd - 0.3);
      for (const wx of sideXs) {
        addPlane(2.1, 1.72, mullionedWinMat, wx, fy + 0.08, zFace + zDir * 0.06, zDir > 0 ? 0 : Math.PI);
        addBox(2.25, 0.14, 0.24, trimBandMat, wx, fy - 0.82, zFace + zDir * 0.05, false);
      }
    }

    // West (-X) rear facade
    const westX = -hw + 0.4;
    for (const wz of [-6.8, 0, 6.8]) {
      addPlane(2.1, 1.72, mullionedWinMat, westX - 0.06, fy + 0.08, wz, -Math.PI / 2);
    }
  }
}
