import * as THREE from 'three';
import { sampleStreet19ACenterline } from './streetData';
import type { StreetMaterialLibrary } from './materials';
import {
  buildHiAceVan,
  buildParkTree,
  buildRtaParkingPost,
  buildVehicle,
} from './props';

function makeBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  return m;
}

/**
 * Dual-arm matte-dark Dubai divided-boulevard streetlamp mounted along the 19A St central median
 * (Photos 19-24-15, 19-24-19, 19-24-31, 19-24-40).
 */
function buildBoulevardDualLamp(mats: StreetMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Tapered matte-black pole + octagonal pedestal base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.75, 8), mats.darkSteel);
  base.position.y = 0.375;
  base.castShadow = true;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 8.8, 10), mats.darkSteel);
  pole.position.y = 4.4;
  pole.castShadow = true;
  g.add(pole);

  // Twin curved outreach arms extending left (-X) and right (+X) over both carriageways
  for (const dir of [-1, 1]) {
    const arm = makeBox(2.2, 0.09, 0.1, mats.darkSteel, dir * 1.05, 8.65, 0);
    arm.rotation.z = dir * 0.14;
    g.add(arm);

    const strut = makeBox(1.15, 0.055, 0.06, mats.darkSteel, dir * 0.52, 8.22, 0, false);
    strut.rotation.z = dir * 0.56;
    g.add(strut);

    const hood = makeBox(0.68, 0.14, 0.34, mats.darkSteel, dir * 2.08, 8.82, 0);
    g.add(hood);

    const bulb = makeBox(0.54, 0.06, 0.24, mats.lampEmissive, dir * 2.08, 8.73, 0, false);
    g.add(bulb);
  }

  return g;
}

/**
 * Yellow-and-black Noon delivery motorbike parked outside Al Madar 4 on 19A St (Photo 19-23-03).
 */
function buildNoonDeliveryBike(mats: StreetMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  for (const wz of [-0.62, 0.62]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 12), mats.tireRubber);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.28, wz);
    g.add(wheel);
  }
  g.add(makeBox(0.32, 0.42, 1.25, mats.darkSteel, 0, 0.58, 0));
  g.add(makeBox(0.28, 0.14, 0.52, mats.deliveryBoxYellow, 0, 0.84, 0.1));
  g.add(makeBox(0.56, 0.05, 0.06, mats.chromeTrim, 0, 1.02, 0.52, false));
  // Iconic bright yellow Noon insulated thermal cargo box with dark-black rim band
  g.add(makeBox(0.52, 0.52, 0.52, mats.deliveryBoxYellow, 0, 1.08, -0.44));
  g.add(makeBox(0.54, 0.1, 0.54, mats.darkSteel, 0, 1.08, -0.44, false));
  return g;
}

/**
 * White Isuzu-style urban commercial box truck driving southbound on 19A St outside Al Madina Supermarket
 * (Photos 19-24-40 & 19-24-51).
 */
function buildWhiteBoxTruck(mats: StreetMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Ground contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 6.4), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  g.add(shadow);

  // Chassis + cab (forward = +Z)
  g.add(makeBox(2.05, 0.45, 5.4, mats.darkSteel, 0, 0.58, 0));
  g.add(makeBox(2.08, 1.72, 1.75, mats.carWhite, 0, 1.48, 1.85));
  g.add(makeBox(1.94, 0.78, 0.14, mats.carGlass, 0, 1.8, 2.7, false));
  // Front dark grille & bumper
  g.add(makeBox(1.72, 0.34, 0.12, mats.darkSteel, 0, 1.02, 2.74, false));
  g.add(makeBox(2.1, 0.24, 0.18, mats.carSilver, 0, 0.62, 2.75, false));
  // Tall refrigerated white cargo box + rooftop AC condenser unit
  g.add(makeBox(2.22, 2.25, 3.85, mats.carWhite, 0, 1.98, -0.95));
  g.add(makeBox(1.35, 0.42, 0.72, mats.alNoorSlateBand, 0, 3.28, 0.52, false));
  // 4 truck wheels
  for (const wx of [-0.98, 0.98]) {
    for (const wz of [-1.8, 1.75]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 14), mats.tireRubber);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.4, wz);
      g.add(wheel);
    }
  }
  return g;
}

/**
 * 1. 15 19A St — 5-Story Warm Butter-Yellow Al Madina Supermarket / Al Zwad Grocery Block
 * Immediately south of Street 26 and west of Star Residence (Photos 19-24-31, 19-24-40, 19-24-51).
 * West (-X) face overlooks 19A St Divided Boulevard; North (-Z) face overlooks Street 26!
 */
export function buildStreet19AAlMadinaBlock(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19AAlMadinaSupermarket';

  const w = 15.6;
  const h = 18.2;
  const d = 24.4;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking 19A St!
  const fz = -hd; // North face overlooking Street 26!

  // Ground retail plinth & main 5-story warm butter-yellow stucco body
  group.add(makeBox(w, 4.1, d, mats.fillerLimestone, 0, 2.05, 0));
  group.add(makeBox(w, h - 4.1, d, mats.butterYellowStucco, 0, 4.1 + (h - 4.1) / 2, 0));

  // Projecting cream vertical pilasters dividing the West (19A St) and North (26 St) facades into bays
  for (const pz of [-11.8, -5.8, 0.2, 6.2, 11.8]) {
    group.add(makeBox(0.42, h - 3.8, 0.68, mats.damasIvoryStucco, fx - 0.14, 4.0 + (h - 3.8) / 2, pz));
  }
  for (const px of [-7.4, -2.4, 2.6, 7.4]) {
    group.add(makeBox(0.68, h - 3.8, 0.42, mats.damasIvoryStucco, px, 4.0 + (h - 3.8) / 2, fz - 0.14));
  }

  // Ground-floor dark glazed supermarket storefront along West (19A St) & NW Street 26 corner
  group.add(makeBox(0.28, 3.05, 20.6, mats.trioDarkGranite, fx - 0.04, 1.55, -0.8, false));
  group.add(makeBox(11.6, 3.05, 0.28, mats.trioDarkGranite, -1.6, 1.55, fz - 0.04, false));

  // Vibrant purple-and-white "AL MADINA supermarket · أسواق المدينة سوبرماركت" fascia banners (Photos 19-24-40 & 19-24-51!)
  const westMainSign = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.42), mats.alMadinaSupermarketSign);
  westMainSign.rotation.y = -Math.PI / 2;
  westMainSign.position.set(fx - 0.22, 3.48, -4.6);
  group.add(westMainSign);
  group.add(makeBox(0.2, 1.52, 11.6, mats.darkSteel, fx - 0.1, 3.48, -4.6, false));

  const westSouthSign = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.38), mats.alMadinaSupermarketSign);
  westSouthSign.rotation.y = -Math.PI / 2;
  westSouthSign.position.set(fx - 0.22, 3.48, 6.2);
  group.add(westSouthSign);
  group.add(makeBox(0.2, 1.48, 8.4, mats.darkSteel, fx - 0.1, 3.48, 6.2, false));

  const northSign = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.42), mats.alMadinaSupermarketSign);
  northSign.rotation.y = Math.PI;
  northSign.position.set(-2.4, 3.48, fz - 0.22);
  group.add(northSign);
  group.add(makeBox(9.8, 1.52, 0.2, mats.darkSteel, -2.4, 3.48, fz - 0.1, false));

  // Outdoor supermarket produce display crates & white steel sidewalk safety bollards along 19A St frontage!
  for (const cz of [-8.2, -5.8, -3.4, 3.8, 6.2]) {
    group.add(makeBox(0.85, 0.78, 1.55, mats.palmTeakWood, fx - 0.72, 0.42, cz));
    group.add(
      makeBox(
        0.72,
        0.18,
        1.35,
        cz < 0 ? mats.deliveryBoxGreen : mats.deliveryBoxOrange,
        fx - 0.72,
        0.88,
        cz,
        false,
      ),
    );
  }
  for (let i = 0; i < 8; i++) {
    const bz = -10.2 + i * 2.9;
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.07, 0.88, 8),
      mats.alNoorWhiteCladding,
    );
    bollard.position.set(fx - 2.35, 0.44, bz);
    group.add(bollard);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.1, 8), mats.barrierRed);
    band.position.set(fx - 2.35, 0.72, bz);
    group.add(band);
  }

  // 4 Upper Residential Floors: crisp recessed teal windows + inset balconies with emerald glass rails!
  for (let f = 0; f < 4; f++) {
    const y = 5.65 + f * 3.05;

    // Horizontal cream floor stringcourse molding
    group.add(makeBox(w + 0.36, 0.2, d + 0.36, mats.damasIvoryStucco, 0, y - 1.24, 0, false));

    // West (19A St) face: alternating inset balcony bays & paired teal punched windows
    for (const [idx, bz] of [-8.8, -2.8, 3.2, 9.0].entries()) {
      if (idx === 0 || idx === 2) {
        // Inset balcony bay with pale yellow parapet & emerald glass balustrade strip
        group.add(makeBox(0.32, 1.95, 4.1, mats.trioDarkGranite, fx + 0.04, y + 0.12, bz, false));
        group.add(makeBox(0.75, 0.34, 4.5, mats.damasIvoryStucco, fx - 0.28, y - 1.06, bz));
        group.add(makeBox(0.14, 0.88, 4.35, mats.emeraldBalconyGlass, fx - 0.58, y - 0.48, bz, false));
        group.add(makeBox(0.16, 0.08, 4.4, mats.chromeTrim, fx - 0.58, y - 0.02, bz, false));
      } else {
        // Paired recessed teal-green residential windows
        for (const off of [-1.15, 1.15]) {
          group.add(makeBox(0.22, 1.62, 1.55, mats.damasWindowGreen, fx - 0.04, y + 0.16, bz + off, false));
          group.add(makeBox(0.28, 0.12, 1.72, mats.damasIvoryStucco, fx - 0.06, y - 0.68, bz + off, false));
        }
      }
    }

    // North (Street 26) face: recessed balcony on NW bay + paired teal windows on NE bay (matches Photo 19-24-40!)
    group.add(makeBox(3.6, 1.92, 0.32, mats.trioDarkGranite, -4.9, y + 0.12, fz + 0.04, false));
    group.add(makeBox(3.9, 0.32, 0.72, mats.damasIvoryStucco, -4.9, y - 1.06, fz - 0.26));
    group.add(makeBox(3.8, 0.86, 0.14, mats.emeraldBalconyGlass, -4.9, y - 0.48, fz - 0.56, false));
    for (const wx of [0.1, 4.9]) {
      group.add(makeBox(2.4, 1.6, 0.22, mats.damasWindowGreen, wx, y + 0.16, fz - 0.04, false));
      group.add(makeBox(2.6, 0.12, 0.28, mats.damasIvoryStucco, wx, y - 0.68, fz - 0.06, false));
    }

    // East (+X) & South (+Z) tidy flanking windows
    for (const bz of [-7.5, -1.5, 4.5, 9.5]) {
      group.add(makeBox(0.22, 1.52, 1.85, mats.damasWindowGreen, hw + 0.04, y + 0.14, bz, false));
    }
    for (const wx of [-4.2, 0, 4.2]) {
      group.add(makeBox(2.0, 1.52, 0.22, mats.damasWindowGreen, wx, y + 0.14, hd + 0.04, false));
    }
  }

  // Stepped cream rooftop parapet crown, elevator penthouse, cellular telecom masts & UAE flag (Photo 19-24-40!)
  group.add(makeBox(w + 0.56, 0.95, d + 0.56, mats.damasIvoryStucco, 0, h + 0.48, 0));
  group.add(makeBox(6.2, 2.1, 6.8, mats.butterYellowStucco, 1.2, h + 1.9, -2.0));
  // Rooftop telecom antennas
  for (const [ax, az] of [
    [-4.8, -7.8],
    [-4.2, 2.2],
    [3.8, -6.4],
  ]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), mats.chromeTrim);
    mast.position.set(ax, h + 2.6, az);
    group.add(mast);
    group.add(makeBox(0.18, 1.1, 0.18, mats.alNoorWhiteCladding, ax, h + 4.0, az, false));
  }
  // Rooftop UAE flag fluttering on NW parapet (visible above Al Madina Supermarket in Photo 19-24-40!)
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 4.6, 8), mats.chromeTrim);
  flagPole.position.set(-5.8, h + 2.8, -10.2);
  group.add(flagPole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.05), mats.uaeFlag);
  flag.position.set(-4.82, h + 4.55, -10.2);
  group.add(flag);

  return group;
}

/**
 * 2. 19A St South 12-Story Warm Apricot-Terracotta High-Rise
 * Rising cleanly south of Al Madina Supermarket along the East side of 19A St
 * (prominent landmark dead-ahead in Photos 19-24-15, 19-24-19, 19-24-40, 19-24-51!).
 */
export function buildStreet19ATerracottaTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19ATerracottaTower';

  const w = 17.4;
  const h = 37.5;
  const d = 19.4;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking 19A St!
  const fz = -hd; // North face visible down 19A St!

  // Ground stone podium & main 12-story warm apricot-terracotta shaft
  group.add(makeBox(w + 0.35, 4.2, d + 0.35, mats.kallosBrownStone, 0, 2.1, 0));
  group.add(makeBox(w, h - 4.2, d, mats.starResTerracotta, 0, 4.2 + (h - 4.2) / 2, 0));

  // Ground dark lobby & retail arches facing 19A St (-X)
  group.add(makeBox(0.32, 3.0, 9.6, mats.trioDarkGranite, fx - 0.08, 1.55, 0, false));
  group.add(makeBox(0.24, 2.45, 2.6, mats.louverDoor, fx - 0.1, 1.4, 7.2, false));

  // Central vertical recessed slot on both West (-X) and North (-Z) facades (exact silhouette match to Photo 19-24-40!)
  group.add(makeBox(0.55, h - 5.2, 4.4, mats.alGurgRoseTerracotta, fx + 0.1, 4.8 + (h - 5.2) / 2, 0, false));
  group.add(makeBox(4.6, h - 5.2, 0.55, mats.alGurgRoseTerracotta, 0, 4.8 + (h - 5.2) / 2, fz + 0.1, false));

  // 11 Upper Residential Floors
  for (let f = 0; f < 11; f++) {
    const y = 6.0 + f * 2.88;

    // West (19A St) face: central recessed balcony + flanking bronze-tinted square windows with pale cream sills
    group.add(makeBox(0.65, 0.28, 4.3, mats.damasIvoryStucco, fx - 0.15, y - 0.96, 0));
    group.add(makeBox(0.14, 0.78, 4.2, mats.trioBlueGlass, fx - 0.4, y - 0.44, 0, false));
    for (const wz of [-6.4, -4.0, 4.0, 6.4]) {
      group.add(makeBox(0.22, 1.48, 1.55, mats.alGurgWindowBrown, fx - 0.04, y + 0.14, wz, false));
      group.add(makeBox(0.28, 0.12, 1.72, mats.damasIvoryStucco, fx - 0.06, y - 0.66, wz, false));
    }

    // North (-Z face seen prominently down 19A St!): central recessed balcony column + flanking twin window columns
    group.add(makeBox(4.4, 0.28, 0.65, mats.damasIvoryStucco, 0, y - 0.96, fz - 0.15));
    group.add(makeBox(4.3, 0.78, 0.14, mats.trioBlueGlass, 0, y - 0.44, fz - 0.4, false));
    for (const wx of [-5.8, -3.5, 3.5, 5.8]) {
      group.add(makeBox(1.55, 1.48, 0.22, mats.alGurgWindowBrown, wx, y + 0.14, fz - 0.04, false));
      group.add(makeBox(1.72, 0.12, 0.28, mats.damasIvoryStucco, wx, y - 0.66, fz - 0.06, false));
    }

    // South (+Z) & East (+X) tidy gridded windows
    for (const wx of [-5.0, 0, 5.0]) {
      group.add(makeBox(1.8, 1.45, 0.2, mats.alGurgWindowBrown, wx, y + 0.14, hd + 0.04, false));
    }
    for (const wz of [-5.2, 0, 5.2]) {
      group.add(makeBox(0.2, 1.45, 1.8, mats.alGurgWindowBrown, hw + 0.04, y + 0.14, wz, false));
    }
  }

  // Stepped terracotta & cream rooftop cornice + penthouse core
  group.add(makeBox(w + 0.65, 1.0, d + 0.65, mats.damasIvoryStucco, 0, h + 0.5, 0));
  group.add(makeBox(w * 0.45, 2.2, d * 0.45, mats.starResTerracotta, 0, h + 1.9, 0));

  return group;
}

/**
 * 3. 19A St West Divided Boulevard Backdrop Ensemble
 * Positioned at (-150, 0, 102) on the West side of 19A St Divided Boulevard (Photos 19-24-15 to 19-24-51 right side!):
 * - Wide open sandy/gravel lot opposite the 19A St curve (world z = 26..76)
 * - 5-story wide cream-beige horizontal-window residential block facing East (+X) onto 19A St
 * - 11-story sand-taupe gridded residential tower rising behind it
 * - 12-story peach-cream corner tower flanking the NW edge of the sandy lot
 */
export function buildStreet19AWestBoulevardBlocks(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19AWestBoulevardBlocks';

  // 1. Open sandy/gravel lot on the West side of 19A St opposite the curve (local z = -76..-24 -> world z = 26..78)
  const sandyLot = makeBox(38.0, 0.1, 52.0, mats.gravelYard, -2.0, 0.05, -50.0, false, true);
  group.add(sandyLot);
  // Low concrete lot edge blocks along the East border of the sandy lot
  group.add(makeBox(0.45, 0.35, 50.0, mats.curbstone, 16.5, 0.18, -50.0, false, true));

  // 2. 5-Story Wide Cream-Beige Horizontal-Window Residential Block facing East onto 19A St (Photos 19-24-15 & 19-24-40 right midground!)
  const creamBlock = new THREE.Group();
  creamBlock.position.set(6.5, 0, -2.0); // East face at local x = +14.75 -> world x = -135.25 (clear of West sidewalk!)
  const cw = 16.5;
  const ch = 17.5;
  const cd = 34.0;
  creamBlock.add(makeBox(cw, 3.8, cd, mats.compoundWallConcrete, 0, 1.9, 0));
  creamBlock.add(makeBox(cw, ch - 3.8, cd, mats.damasIvoryStucco, 0, 3.8 + (ch - 3.8) / 2, 0));
  creamBlock.add(makeBox(cw + 0.5, 0.85, cd + 0.5, mats.fillerLimestone, 0, ch + 0.42, 0));
  // Horizontal recessed window & balcony bands on East (+X) and North (-Z) elevations
  for (let f = 0; f < 4; f++) {
    const y = 5.4 + f * 3.05;
    creamBlock.add(makeBox(0.32, 0.24, cd + 0.28, mats.fillerLimestone, cw / 2 + 0.08, y - 1.05, 0, false));
    for (const wz of [-12.8, -7.8, -2.6, 2.6, 7.8, 12.8]) {
      creamBlock.add(makeBox(0.22, 1.48, 3.4, mats.damasWindowGreen, cw / 2 + 0.05, y + 0.1, wz, false));
    }
    for (const wx of [-4.6, 0, 4.6]) {
      creamBlock.add(makeBox(3.1, 1.48, 0.22, mats.damasWindowGreen, wx, y + 0.1, -cd / 2 - 0.05, false));
    }
  }
  group.add(creamBlock);

  // 3. 11-Story Sand-Taupe Gridded Residential Tower rising behind the 5-story cream block (Photo 19-24-40!)
  const taupeTower = new THREE.Group();
  taupeTower.position.set(-9.5, 0, 12.0);
  const tw = 15.0;
  const th = 34.5;
  const td = 24.0;
  taupeTower.add(makeBox(tw, th, td, mats.p531TaupeStucco, 0, th / 2, 0));
  taupeTower.add(makeBox(tw + 0.5, 0.9, td + 0.5, mats.damasIvoryStucco, 0, th + 0.45, 0));
  for (let f = 0; f < 10; f++) {
    const y = 5.2 + f * 2.92;
    for (const wz of [-8.4, -4.2, 0, 4.2, 8.4]) {
      taupeTower.add(makeBox(0.22, 1.42, 2.2, mats.alGurgWindowBrown, tw / 2 + 0.05, y, wz, false));
    }
    for (const wx of [-4.4, 0, 4.4]) {
      taupeTower.add(makeBox(2.4, 1.42, 0.22, mats.alGurgWindowBrown, wx, y, -td / 2 - 0.05, false));
    }
  }
  group.add(taupeTower);

  // 4. 12-Story Peach-Cream Corner Tower flanking the far NW edge of the sandy lot (Photo 19-24-15 far right!)
  const peachTower = new THREE.Group();
  peachTower.position.set(-14.0, 0, -48.0);
  const pw = 16.0;
  const ph = 35.5;
  const pd = 18.0;
  peachTower.add(makeBox(pw, ph, pd, mats.hassaniSalmonStucco, 0, ph / 2, 0));
  peachTower.add(makeBox(pw + 0.5, 0.9, pd + 0.5, mats.damasIvoryStucco, 0, ph + 0.45, 0));
  for (let f = 0; f < 10; f++) {
    const y = 5.4 + f * 2.96;
    for (const wz of [-5.8, -2.0, 2.0, 5.8]) {
      peachTower.add(makeBox(0.22, 1.48, 2.1, mats.trioBlueGlass, pw / 2 + 0.05, y, wz, false));
    }
    for (const wx of [-4.5, 0, 4.5]) {
      peachTower.add(makeBox(2.2, 1.48, 0.22, mats.trioBlueGlass, wx, y, pd / 2 + 0.05, false));
    }
  }
  group.add(peachTower);

  return group;
}

/**
 * 4. 19A St Divided Boulevard Props, Landscaped Median Trees, Dual-Arm Lamps, 60 Speed Signs,
 * Roadside Billboard Kiosk, Brick Plaza Planters & Photo-Matched Vehicles (world-space root 0,0,0).
 */
export function buildStreet19APropsPack(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19APropsAndVehicles';

  // Helper: tangent points South (+Z), so right = (-tangentZ, tangentX) points WEST (-X)
  // and -right points EAST (+X).
  const placeOn19A = (t: number, lateralWest: number, y: number) => {
    const p = sampleStreet19ACenterline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    return {
      x: p.x + rightX * lateralWest,
      y,
      z: p.z + rightZ * lateralWest,
      angleY: p.angleY,
      rightX,
      rightZ,
    };
  };

  // 1. Dual-Arm Matte-Dark Boulevard Streetlamps along the 19A St Central Median (Photos 19-24-15 to 19-24-40!)
  for (const [idx, t] of [0.14, 0.29, 0.44, 0.58, 0.76, 0.91].entries()) {
    const pt = placeOn19A(t, 0, 0.2);
    const lamp = buildBoulevardDualLamp(mats);
    lamp.name = `street19a_median_lamp_${idx + 1}`;
    lamp.position.set(pt.x, pt.y, pt.z);
    lamp.rotation.y = pt.angleY;
    group.add(lamp);
  }

  // 2. Landscaped Young Desert Trees & Ornamental Shrubs along the Sandy/Grassy Central Median!
  for (const [idx, t] of [0.22, 0.36, 0.50, 0.54, 0.61, 0.66, 0.79, 0.84, 0.89, 0.95].entries()) {
    const pt = placeOn19A(t, (idx % 2 === 0 ? -0.35 : 0.35), 0.2);
    const tree = buildParkTree(mats, 0.52 + (idx % 3) * 0.08);
    tree.name = `street19a_median_tree_${idx + 1}`;
    tree.position.set(pt.x, pt.y, pt.z);
    tree.rotation.y = idx * 1.1;
    group.add(tree);

    // Small flowering shrub cluster beside young trees
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45, 0),
      idx % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
    );
    bush.scale.set(1.2, 0.65, 1.2);
    bush.position.set(pt.x + pt.rightX * (idx % 2 === 0 ? 0.65 : -0.65), 0.42, pt.z + pt.rightZ * 0.5);
    group.add(bush);
  }

  // 3. Circular Red-Border "60" km/h Dubai Speed Limit Signs on Median & West Verge (Photos 19-24-22 & 19-24-31!)
  for (const [t, lateral] of [
    [0.56, 0.9],
    [0.78, 11.4],
  ] as [number, number][]) {
    const pt = placeOn19A(t, lateral, 0.2);
    const signGroup = new THREE.Group();
    signGroup.position.set(pt.x, pt.y, pt.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.55, 8), mats.chromeTrim);
    pole.position.y = 1.28;
    signGroup.add(pole);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), mats.speed60Sign);
    board.position.set(0, 2.42, -0.05);
    board.rotation.y = pt.angleY + Math.PI; // Faces north toward southbound drivers!
    signGroup.add(board);
    group.add(signGroup);
  }

  // 4. Illuminated Median Roadside Advertising Billboard Kiosk (Photo 19-24-19 & 19-24-31!)
  const bbPt = placeOn19A(0.62, 0.0, 0.2);
  const billboard = new THREE.Group();
  billboard.name = 'street19a_median_billboard';
  billboard.position.set(bbPt.x, bbPt.y, bbPt.z);
  billboard.rotation.y = bbPt.angleY;
  billboard.add(makeBox(0.32, 0.9, 0.36, mats.darkSteel, 0, 0.45, 0));
  billboard.add(makeBox(1.42, 2.05, 0.22, mats.darkSteel, 0, 1.9, 0));
  const posterFront = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.85), mats.boulevardBillboard);
  posterFront.position.set(0, 1.9, -0.12);
  posterFront.rotation.y = Math.PI;
  billboard.add(posterFront);
  const posterBack = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.85), mats.boulevardBillboard);
  posterBack.position.set(0, 1.9, 0.12);
  billboard.add(posterBack);
  group.add(billboard);

  // 5. Blue RTA Paid Parking "P 241C" Posts along 19A St East Sidewalk (Al Madar 4 #7, Blue Bldg, Al Madina)
  for (const t of [0.21, 0.39, 0.81]) {
    const pt = placeOn19A(t, -10.8, 0.18);
    const rta = buildRtaParkingPost(mats);
    rta.position.set(pt.x, pt.y, pt.z);
    rta.rotation.y = pt.angleY + Math.PI;
    group.add(rta);
  }

  // Lush green sidewalk shade tree outside Smart Cut / Highway Computer Service (Photos 20-04-55 & 20-04-52!)
  const smartTreePt = placeOn19A(0.145, -11.4, 0.18);
  const smartTree = buildParkTree(mats, 0.72);
  smartTree.name = 'street19a_smart_cut_tree';
  smartTree.position.set(smartTreePt.x, smartTreePt.y, smartTreePt.z);
  group.add(smartTree);

  // 6. Brick Plaza Potted Plants & Triangular Yield Sign outside Apricot-Peach Curved Building (Photos 19-24-15 & 19-24-19!)
  for (const [idx, t] of [0.49, 0.515, 0.54, 0.565].entries()) {
    const pt = placeOn19A(t, -12.6 + (idx % 2) * 0.9, 0.18);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.56, 10), mats.starResTerracotta);
    pot.position.set(pt.x, pt.y + 0.28, pt.z);
    group.add(pot);
    const plant = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.42, 0),
      idx % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
    );
    plant.position.set(pt.x, pt.y + 0.78, pt.z);
    group.add(plant);
  }
  const peachWarnPt = placeOn19A(0.555, -10.6, 0.18);
  const warnSign = new THREE.Group();
  warnSign.position.set(peachWarnPt.x, peachWarnPt.y, peachWarnPt.z);
  const wPole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.45, 8), mats.chromeTrim);
  wPole.position.y = 1.22;
  warnSign.add(wPole);
  const wBoard = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.72), mats.yieldSign);
  wBoard.position.set(0, 2.32, -0.04);
  wBoard.rotation.y = peachWarnPt.angleY + Math.PI;
  warnSign.add(wBoard);
  group.add(warnSign);

  // 7. Photo-Matched 19A St Vehicles (Lancer, Tesla Model Y, Noon Bike, Sunny, Innova, Land Cruiser, Van, MG SUV, Box Truck!)
  const vehicles19A: [
    number,
    number,
    'suv_white' | 'suv_maroon' | 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige',
    boolean,
  ][] = [
    // White Mitsubishi Lancer outside Smart Cut Gents Saloon (Photo 20-04-55)
    [0.115, -8.3, 'sedan_white', false],
    // White Tesla Model Y north of Al Madar 4 driveway (Photo 20-04-44)
    [0.17, -8.3, 'suv_white', false],
    // Silver Nissan Sunny sedan outside Rashid Al Bha Blue Building (south of the open gravel lot!)
    [0.375, -8.3, 'sedan_silver', false],
    // White Toyota Innova MPV outside Blue Building
    [0.415, -8.2, 'suv_white', false],
    // White Toyota Land Cruiser SUV rounding the 19A St curve! (Hero vehicle on right of Photos 19-24-15 & 19-24-19!)
    [0.53, -4.3, 'suv_white', true],
    // White MG crossover SUV parked/driving outside Al Madina Supermarket (Photo 19-24-40!)
    [0.775, -8.0, 'suv_white', true],
    // Silver sedan cruising north on the opposite West carriageway (Photo 19-24-19)
    [0.77, 6.2, 'sedan_silver', true],
  ];

  vehicles19A.forEach(([t, lateral, variant, facingNorth], idx) => {
    const pt = placeOn19A(t, lateral, 0.025);
    const car = buildVehicle(mats, variant);
    car.name = `street19a_vehicle_${idx + 1}`;
    car.position.set(pt.x, pt.y, pt.z);
    car.rotation.y = pt.angleY + (facingNorth ? Math.PI : 0);
    group.add(car);
  });

  // 3 Parked Cars lined up along the far East (Street 31) edge of the open gravel parking lot (Photos 20-04-27 & 20-04-22!)
  const lotCars: [number, number, 'suv_white' | 'sedan_silver' | 'sedan_charcoal'][] = [
    [-68.0, -31.8, 'sedan_charcoal'],
    [-68.5, -27.2, 'sedan_silver'],
    [-69.0, -22.6, 'suv_white'],
  ];
  lotCars.forEach(([lx, lz, variant], idx) => {
    const car = buildVehicle(mats, variant);
    car.name = `street19a_gravel_lot_car_${idx + 1}`;
    car.position.set(lx, 0.11, lz);
    car.rotation.y = Math.PI / 2 - 0.12;
    group.add(car);
  });

  // Yellow-and-black Noon delivery motorbike parked on sidewalk outside Al Madar 4 (Photo 19-23-03!)
  const noonPt = placeOn19A(0.245, -11.4, 0.18);
  const noonBike = buildNoonDeliveryBike(mats);
  noonBike.name = 'street19a_noon_motorbike';
  noonBike.position.set(noonPt.x, noonPt.y, noonPt.z);
  noonBike.rotation.y = noonPt.angleY + 0.3;
  group.add(noonBike);

  // White delivery van on 19A St near Nahda Gardens curve (Photo 19-24-19!)
  const vanPt = placeOn19A(0.60, -6.6, 0.025);
  const van = buildHiAceVan(mats);
  van.name = 'street19a_delivery_van';
  van.position.set(vanPt.x, vanPt.y, vanPt.z);
  van.rotation.y = vanPt.angleY + Math.PI;
  group.add(van);

  // White Isuzu refrigerated box truck outside Al Madina Supermarket (Photos 19-24-40 & 19-24-51!)
  const truckPt = placeOn19A(0.815, -4.6, 0.025);
  const boxTruck = buildWhiteBoxTruck(mats);
  boxTruck.name = 'street19a_al_madina_box_truck';
  boxTruck.position.set(truckPt.x, truckPt.y, truckPt.z);
  boxTruck.rotation.y = truckPt.angleY + Math.PI;
  group.add(boxTruck);

  return group;
}
