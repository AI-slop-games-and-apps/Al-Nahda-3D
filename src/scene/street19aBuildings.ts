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
 * Helper: builds a 5-sided footprint prism with a 45-degree chamfered NW corner (-hw, -hd)
 * extruded vertically from y = yBottom to y = yBottom + height.
 */
function makeChamferedNWPrism(
  hw: number,
  hd: number,
  chamfer: number,
  height: number,
  yBottom: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  // 2D shape in (sx = localX, sy = -localZ), CCW so rotateX(-PI/2) yields outward normals
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw + chamfer, hd);
  shape.lineTo(-hw, hd - chamfer);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = yBottom;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/**
 * Helper: builds a 5-sided footprint prism with a 45-degree chamfered SW corner (-hw, +hd)
 * extruded vertically from y = yBottom to y = yBottom + height.
 */
function makeChamferedSWPrism(
  hw: number,
  hd: number,
  chamfer: number,
  height: number,
  yBottom: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  // 2D shape in (sx = localX, sy = -localZ), CCW so rotateX(-PI/2) yields outward normals.
  // 3D SW corner (-hw, +hd) is 2D (-hw, -hd).
  const shape = new THREE.Shape();
  shape.moveTo(-hw + chamfer, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.lineTo(-hw, -hd + chamfer);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = yBottom;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/**
 * 1. 15 19A St — 5-Story Warm Cream-Sand Nawaes Al Madina Supermarket Corner Block
 * Immediately south of Street 26 and east of 19A St Divided Boulevard, featuring an iconic
 * 45-degree chamfered NW corner, wrap-around charcoal-slate NAWAES AL MADINA fascia,
 * central projecting blue-window bay flanked by twin narrow vertical slit shafts with
 * 3 curved horizontal cream ornamental ribs, and the Street 26 / Community 241 sign.
 */
export function buildStreet19AAlMadinaBlock(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19AAlMadinaSupermarket';

  const w = 16.4;
  const h = 18.2;
  const d = 24.6;
  const hw = w / 2;
  const hd = d / 2;
  const ch = 5.4; // 45-degree NW corner chamfer leg (chamfer face width = 5.4 * sqrt(2) = 7.64m)
  const fx = -hw; // West face overlooking 19A St
  const fz = -hd; // North face overlooking Street 26

  // True 5-sided 45-degree chamfered ground travertine plinth (0..4.15m) & warm cream-sand 4-story upper body
  group.add(makeChamferedNWPrism(hw, hd, ch, 4.15, 0, mats.fillerLimestone));
  group.add(makeChamferedNWPrism(hw, hd, ch, h - 4.15, 4.15, mats.p557SandBeige));

  // Projecting wrap-around chamfered charcoal-slate canopy lip (y = 2.88..4.26m)
  group.add(makeChamferedNWPrism(hw + 0.42, hd + 0.42, ch + 0.25, 1.38, 2.88, mats.darkSteel, true, false));
  group.add(makeChamferedNWPrism(hw + 0.48, hd + 0.48, ch + 0.27, 0.1, 4.24, mats.alNoorWhiteCladding, false, false));

  // === 45-DEGREE CHAMFERED NW CORNER HERO FACADE (facing 19A St / Street 26 Intersection!) ===
  // Local +Z points outward NW (-0.707, 0, -0.707); local +X runs Left (Street 26) -> Right (19A St)
  const chamferGroup = new THREE.Group();
  chamferGroup.position.set(-hw + ch / 2, 0, -hd + ch / 2);
  chamferGroup.rotation.y = (-3 * Math.PI) / 4;

  // Ground-floor dark glazed supermarket storefront windows & travertine piers across chamfered face
  chamferGroup.add(makeBox(7.2, 2.85, 0.22, mats.trioDarkGranite, 0, 1.44, 0.04, false));
  for (const px of [-3.3, -1.2, 1.2, 3.3]) {
    chamferGroup.add(makeBox(0.45, 2.88, 0.28, mats.fillerLimestone, px, 1.44, 0.08, false));
  }
  // Subtle storefront interior glow strips & green/red NMS window emblems
  for (const gx of [-2.25, 0, 2.25]) {
    chamferGroup.add(makeBox(1.75, 2.15, 0.08, mats.damasWindowGreen, gx, 1.45, 0.15, false));
    const nmsDot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), mats.deliveryBoxGreen);
    nmsDot.rotation.x = Math.PI / 2;
    nmsDot.position.set(gx + 0.48, 2.18, 0.21);
    chamferGroup.add(nmsDot);
  }

  // Hero charcoal-slate "NAWAES AL MADINA supermarket" fascia banner spanning the 45-deg chamfered canopy
  const chamferSign = new THREE.Mesh(new THREE.PlaneGeometry(8.1, 1.32), mats.alMadinaSupermarketSign);
  chamferSign.position.set(0, 3.56, 0.48);
  chamferGroup.add(chamferSign);

  // Upper 4 floors on chamfered corner face:
  // 1. Central projecting rectangular bay pier with wide 2-pane blue-tinted windows
  chamferGroup.add(makeBox(2.45, h - 4.2, 0.68, mats.damasIvoryStucco, 0, 4.2 + (h - 4.2) / 2, 0.34));
  // 2. Outer stepped vertical framing pilasters
  for (const px of [-3.45, 3.45]) {
    chamferGroup.add(makeBox(0.68, h - 4.2, 0.42, mats.damasIvoryStucco, px, 4.2 + (h - 4.2) / 2, 0.2));
  }
  // 3. Twin full-height narrow recessed vertical slit window shafts flanking the central bay
  for (const sx of [-1.76, 1.76]) {
    chamferGroup.add(makeBox(0.48, h - 4.6, 0.24, mats.trioDarkGranite, sx, 4.3 + (h - 4.6) / 2, 0.06, false));
    for (let paneY = 4.9; paneY < h - 0.6; paneY += 0.72) {
      chamferGroup.add(makeBox(0.4, 0.56, 0.14, mats.alNoorCobaltGlass, sx, paneY, 0.15, false));
      chamferGroup.add(makeBox(0.48, 0.08, 0.18, mats.damasIvoryStucco, sx, paneY + 0.34, 0.16, false));
    }
  }
  // 4. Wide 2-pane blue-tinted windows with horizontal transom bars on each floor of central bay
  for (let f = 0; f < 4; f++) {
    const wy = 5.85 + f * 3.05;
    chamferGroup.add(makeBox(1.88, 1.56, 0.16, mats.alNoorCobaltGlass, 0, wy, 0.66, false));
    chamferGroup.add(makeBox(1.94, 0.08, 0.2, mats.damasIvoryStucco, 0, wy + 0.32, 0.7, false));
    chamferGroup.add(makeBox(0.08, 1.15, 0.2, mats.damasIvoryStucco, 0, wy - 0.2, 0.7, false));
    chamferGroup.add(makeBox(2.05, 0.12, 0.24, mats.fillerLimestone, 0, wy - 0.82, 0.72, false));
  }

  // 5. SIGNATURE 3 CURVED HORIZONTAL CREAM ARCHITECTURAL PIPE RIBS bridging across both vertical slit shafts!
  for (const side of [-1, 1]) {
    for (const ry of [7.15, 7.56, 7.97]) {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(side * 1.18, ry, 0.64),
        new THREE.Vector3(side * 1.82, ry, 0.82),
        new THREE.Vector3(side * 2.48, ry, 0.38),
      );
      const tubeGeo = new THREE.TubeGeometry(curve, 12, 0.055, 8, false);
      const tube = new THREE.Mesh(tubeGeo, mats.damasIvoryStucco);
      tube.castShadow = true;
      chamferGroup.add(tube);
    }
  }

  // Right-edge street props: Silver flyer-covered electrical/AC utility cabinet on dark-green plinth + black bicycle
  chamferGroup.add(makeBox(1.85, 0.28, 0.95, mats.treeFoliage, 2.05, 0.14, 0.72));
  chamferGroup.add(makeBox(1.62, 1.52, 0.76, mats.alNoorWhiteCladding, 2.05, 1.04, 0.72));
  chamferGroup.add(makeBox(1.52, 1.25, 0.06, mats.fillerLimestone, 2.05, 1.06, 1.11, false));
  const madinaBike = new THREE.Group();
  madinaBike.position.set(2.1, 0, 1.32);
  for (const bx of [-0.5, 0.5]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 14), mats.tireRubber);
    wheel.position.set(bx, 0.34, 0);
    madinaBike.add(wheel);
  }
  madinaBike.add(makeBox(1.0, 0.06, 0.06, mats.darkSteel, 0, 0.6, 0, false));
  madinaBike.add(makeBox(0.38, 0.28, 0.34, mats.deliveryBoxBlue, 0.45, 0.82, 0));
  chamferGroup.add(madinaBike);

  // Iconic Dubai Bilingual White Street Sign: "شارع 26 Street | المنطقة 241 COMMUNITY" at right chamfer edge!
  const s26Sign = new THREE.Group();
  s26Sign.position.set(3.85, 0, 1.45);
  for (const px of [-0.42, 0.42]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.25, 8), mats.darkSteel);
    post.position.set(px, 1.125, 0);
    s26Sign.add(post);
  }
  const s26Board = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.66), mats.street26CommunitySign);
  s26Board.position.set(0, 2.08, 0.05);
  s26Sign.add(s26Board);
  s26Sign.add(makeBox(1.78, 0.69, 0.05, mats.darkSteel, 0, 2.08, 0.02, false));
  chamferGroup.add(s26Sign);

  group.add(chamferGroup);

  // === FLANKING NORTH (Street 26) & WEST (19A St) WINGS ===
  // Ground dark glazed storefront on North (Street 26) & 19A St NW corner + central residential arched lobby, white security grilles & underground garage opening
  group.add(makeBox(w - ch - 0.8, 2.85, 0.24, mats.trioDarkGranite, ch / 2, 1.44, fz - 0.04, false));
  const northSign = new THREE.Mesh(new THREE.PlaneGeometry(w - ch + 0.1, 1.32), mats.alMadinaArabicSign);
  northSign.rotation.y = Math.PI;
  northSign.position.set(ch / 2, 3.56, fz - 0.45);
  group.add(northSign);

  // NW retail wing of West face (Al Madina Supermarket) + central arched dark lobby + underground garage portal + white mesh security grilles
  group.add(makeBox(0.24, 2.85, 6.2, mats.trioDarkGranite, fx - 0.04, 1.44, -4.1, false));
  const westSouthSign = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.32), mats.alMadinaSupermarketSign);
  westSouthSign.rotation.y = -Math.PI / 2;
  westSouthSign.position.set(fx - 0.45, 3.56, -4.0);
  group.add(westSouthSign);

  // Central dark recessed residential entrance lobby & rectangular underground garage opening
  group.add(makeBox(1.8, 3.0, 3.8, mats.trioDarkGranite, fx + 0.72, 1.5, 1.2, false));
  group.add(makeBox(1.9, 2.75, 2.8, mats.trioDarkGranite, fx + 0.76, 1.38, 6.8, false));
  // White diamond-lattice ground-floor security grilles along the south half of West plinth
  for (const gz of [4.2, 9.6, 11.4]) {
    group.add(makeBox(0.22, 1.95, 1.65, mats.podiumMeshGrille, fx - 0.04, 1.42, gz, false));
  }

  // Projecting cream vertical pilasters along West (19A St) and North (Street 26) wings outside the chamfer
  for (const pz of [-6.4, -0.8, 4.8, 10.6]) {
    group.add(makeBox(0.48, h - 4.0, 0.78, mats.damasIvoryStucco, fx - 0.18, 4.1 + (h - 4.0) / 2, pz));
  }
  for (const px of [-2.2, 2.8, 7.6]) {
    group.add(makeBox(0.68, h - 4.1, 0.42, mats.damasIvoryStucco, px, 4.15 + (h - 4.1) / 2, fz - 0.14));
  }

  // White sidewalk safety bollards along southern 19A St frontage
  for (let i = 0; i < 6; i++) {
    const bz = -3.8 + i * 2.9;
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.07, 0.88, 8),
      mats.alNoorWhiteCladding,
    );
    bollard.position.set(fx - 2.15, 0.44, bz);
    group.add(bollard);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.1, 8), mats.barrierRed);
    band.position.set(fx - 2.15, 0.72, bz);
    group.add(band);
  }

  // 4 Upper Residential Floors along West (19A St), North (Street 26), East & South wings
  for (let f = 0; f < 4; f++) {
    const y = 5.75 + f * 3.05;

    // 5-sided horizontal cream floor stringcourse molding wrapping the chamfer cleanly
    group.add(makeChamferedNWPrism(hw + 0.16, hd + 0.16, ch + 0.08, 0.2, y - 1.32, mats.damasIvoryStucco, false, false));

    // West (19A St) wing south of chamfer: recessed frosted-green glass balconies & paired windows
    for (const [idx, bz] of [-3.4, 2.7, 8.8].entries()) {
      if (idx === 0 || idx === 2) {
        group.add(makeBox(0.32, 1.95, 4.1, mats.trioDarkGranite, fx + 0.04, y + 0.12, bz, false));
        group.add(makeBox(0.75, 0.34, 4.45, mats.damasIvoryStucco, fx - 0.28, y - 1.06, bz));
        group.add(makeBox(0.14, 0.88, 4.3, mats.emeraldBalconyGlass, fx - 0.58, y - 0.48, bz, false));
        group.add(makeBox(0.16, 0.08, 4.35, mats.chromeTrim, fx - 0.58, y - 0.02, bz, false));
      } else {
        for (const off of [-1.15, 1.15]) {
          group.add(makeBox(0.22, 1.62, 1.55, mats.damasWindowGreen, fx - 0.04, y + 0.16, bz + off, false));
          group.add(makeBox(0.28, 0.12, 1.72, mats.damasIvoryStucco, fx - 0.06, y - 0.68, bz + off, false));
        }
      }
    }

    // North (Street 26) wing east of chamfer: deeply recessed balcony with frosted-green glass + paired windows
    group.add(makeBox(3.6, 1.92, 0.32, mats.trioDarkGranite, 0.3, y + 0.12, fz + 0.04, false));
    group.add(makeBox(3.9, 0.32, 0.72, mats.damasIvoryStucco, 0.3, y - 1.06, fz - 0.26));
    group.add(makeBox(3.8, 0.86, 0.14, mats.emeraldBalconyGlass, 0.3, y - 0.48, fz - 0.56, false));
    group.add(makeBox(3.85, 0.08, 0.16, mats.chromeTrim, 0.3, y - 0.02, fz - 0.56, false));
    group.add(makeBox(2.4, 1.6, 0.22, mats.damasWindowGreen, 5.2, y + 0.16, fz - 0.04, false));
    group.add(makeBox(2.6, 0.12, 0.28, mats.damasIvoryStucco, 5.2, y - 0.68, fz - 0.06, false));

    // East (+X) & South (+Z) tidy flanking windows
    for (const bz of [-7.5, -1.5, 4.5, 9.5]) {
      group.add(makeBox(0.22, 1.52, 1.85, mats.damasWindowGreen, hw + 0.04, y + 0.14, bz, false));
    }
    for (const wx of [-4.2, 0, 4.2]) {
      group.add(makeBox(2.0, 1.52, 0.22, mats.damasWindowGreen, wx, y + 0.14, hd + 0.04, false));
    }
  }

  // Matching 5-sided chamfered rooftop parapet crown, elevator penthouse, telecom masts & UAE flag
  group.add(makeChamferedNWPrism(hw + 0.28, hd + 0.28, ch + 0.12, 0.95, h, mats.damasIvoryStucco));
  group.add(makeBox(6.2, 2.1, 6.8, mats.p557SandBeige, 1.2, h + 1.9, -1.0));
  for (const [ax, az] of [
    [-2.8, -6.4],
    [-4.2, 2.4],
    [3.8, -6.4],
  ]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), mats.chromeTrim);
    mast.position.set(ax, h + 2.6, az);
    group.add(mast);
    group.add(makeBox(0.18, 1.1, 0.18, mats.alNoorWhiteCladding, ax, h + 4.0, az, false));
  }
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 4.6, 8), mats.chromeTrim);
  flagPole.position.set(-4.6, h + 2.8, -8.2);
  group.add(flagPole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.05), mats.uaeFlag);
  flag.position.set(-3.62, h + 4.55, -8.2);
  group.add(flag);

  return group;
}

/**
 * 2. Al Manara Residence & Chicky's Grill Hut Restaurant (19A St & Street 25 NE Corner)
 * 12-story dusty salmon-rose terracotta & warm cream-gold landmark tower featuring an iconic
 * WIDE 45-DEGREE CHAMFERED SW CORNER facing the 19A St / Street 25 intersection:
 * - Straight West (19A St) face: alternating dusty-rose vertical piers & warm sand-ochre gridded
 *   window bays above the vibrant red "Chickys Grill Hut Restaurant / مطعم تشيكيز جريل هوت"
 *   storefront & dark-steel/red outdoor dining enclosure
 * - 45-degree SW chamfered corner face: wide twin cantilevered cream-tan balconies with emerald
 *   glass railings split by a slender center divider pier, framed by full-height rose corner piers,
 *   above the polished granite podium & warm ochre "AL MANARA RESIDENCE | المنارة ريزيدنس" fascia,
 *   fronting a curved brick corner apron with a red STOP sign & blue RTA solar parking meter!
 */
export function buildStreet19ATerracottaTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19AAlManaraResidence';

  const w = 17.8;
  const h = 38.2;
  const d = 27.6;
  const hw = w / 2;
  const hd = d / 2;
  const ch = 8.4; // 45-deg SW chamfer leg -> chamfer face width = 8.4 * sqrt(2) = 11.88m!
  const fx = -hw; // West face overlooking 19A St (runs z = -13.8 .. +5.4)
  const fz = -hd; // North face overlooking Al Madina
  const sz = hd;  // South face overlooking Street 25 (runs x = -0.5 .. +8.9)

  // 1. Low dusty-rose stone North garage wall + dark steel sliding parking gate connecting cleanly toward Al Madina
  group.add(makeBox(w - 1.2, 4.4, 5.6, mats.alGurgRoseTerracotta, 0.4, 2.2, fz - 2.8));
  group.add(makeBox(1.8, 3.05, 3.2, mats.trioDarkGranite, fx + 0.65, 1.52, fz - 2.8, false));
  group.add(makeBox(0.14, 2.35, 2.95, mats.darkIronLattice, fx + 0.05, 1.32, fz - 2.8, false));

  // 2. True 5-sided 45-degree SW-chamfered 12-story tower body
  // Ground granite podium (0..4.2m) + upper dusty-rose & cream-gold residential shaft (4.2..38.2m)
  group.add(makeChamferedSWPrism(hw, hd, ch, 4.2, 0, mats.alGurgRoseTerracotta));
  group.add(makeChamferedSWPrism(hw, hd, ch, h - 4.2, 4.2, mats.alGurgRoseTerracotta));
  // Rooftop stepped cream parapet crown (also 45-deg chamfered!) + elevator penthouse
  group.add(makeChamferedSWPrism(hw + 0.35, hd + 0.35, ch + 0.15, 0.95, h, mats.damasIvoryStucco));
  group.add(makeBox(w * 0.44, 2.2, d * 0.4, mats.alGurgRoseTerracotta, 1.6, h + 1.9, -2.5));

  // === STRAIGHT WEST (19A ST) FACE: SAND-OCHRE GRIDDED COLUMNS + CHICKY'S GRILL HUT ===
  // Runs from z = -13.8 to z = +5.4 (19.2m straight frontage right up to the 45-deg SW chamfer!)
  const westFrontCenterZ = -4.2;
  // Alternating warm sand-ochre vertical cladding strips between the dusty-rose framing piers
  for (const colZ of [-10.8, -5.6, -0.4, 3.2]) {
    const colW = colZ === 3.2 ? 2.4 : 3.2;
    group.add(makeBox(0.24, h - 4.4, colW, mats.p557SandBeige, fx - 0.08, 4.3 + (h - 4.4) / 2, colZ));
  }
  // Bright-red "Chickys Grill Hut Restaurant" ground storefront & outdoor patio along straight 19A St face
  const chkZ = -3.8;
  const chkLen = 15.2;
  group.add(makeBox(0.95, 4.15, chkLen, mats.barrierRed, fx - 0.44, 2.075, chkZ));
  const chkSign = new THREE.Mesh(new THREE.PlaneGeometry(chkLen - 0.4, 1.15), mats.chickysGrillSign);
  chkSign.rotation.y = -Math.PI / 2;
  chkSign.position.set(fx - 0.94, 3.38, chkZ);
  group.add(chkSign);
  // Dark glazed restaurant windows + red bottom wainscot panel on south end
  group.add(makeBox(0.22, 2.45, 9.6, mats.trioDarkGranite, fx - 0.88, 1.32, chkZ - 2.2, false));
  group.add(makeBox(0.18, 0.42, 4.4, mats.alNoorWhiteCladding, fx - 0.9, 2.42, chkZ + 5.0, false));
  // Dark-steel outdoor dining awning & waist-high red patio enclosure outside Chicky's
  const patioOutX = fx - 2.35;
  group.add(makeBox(1.65, 0.12, 8.8, mats.palmBlackSteel, fx - 1.72, 2.55, chkZ - 2.2));
  for (const pz of [chkZ - 6.5, chkZ - 3.6, chkZ - 0.7, chkZ + 2.1]) {
    group.add(makeBox(0.09, 2.55, 0.09, mats.palmBlackSteel, patioOutX, 1.275, pz));
  }
  group.add(makeBox(0.14, 0.98, 8.7, mats.barrierRed, patioOutX, 0.49, chkZ - 2.2));
  group.add(makeBox(1.45, 0.98, 0.14, mats.barrierRed, fx - 1.65, 0.49, chkZ - 6.5));
  group.add(makeBox(1.45, 0.98, 0.14, mats.barrierRed, fx - 1.65, 0.49, chkZ + 2.1));

  // === 45-DEGREE SW CHAMFERED HERO CORNER FACADE ("AL MANARA RESIDENCE") ===
  // Midpoint: (-hw + ch/2, 0, hd - ch/2); rotation.y = -Math.PI/4 makes local +Z point SW (-0.707, 0, +0.707)!
  const chamferGroup = new THREE.Group();
  chamferGroup.position.set(-hw + ch / 2, 0, hd - ch / 2);
  chamferGroup.rotation.y = -Math.PI / 4;

  // Slightly recessed cream-ivory backing wall on the chamfer behind the wide balconies (y = 4.2..h)
  chamferGroup.add(makeBox(9.8, h - 4.2, 0.25, mats.damasIvoryStucco, 0, 4.2 + (h - 4.2) / 2, -0.06, false));
  // Full-height dusty-rose corner framing pilasters on both edges of the 45-deg chamfer
  for (const px of [-5.45, 5.45]) {
    chamferGroup.add(makeBox(1.15, h, 0.62, mats.alGurgRoseTerracotta, px, h / 2, 0.16));
  }
  // Projecting warm ochre-beige chamfered ground fascia beam ("AL MANARA RESIDENCE | المنارة ريزيدنس")
  chamferGroup.add(makeBox(11.9, 1.18, 0.85, mats.p557SandBeige, 0, 3.68, 0.34));
  const manaraSign = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.05), mats.alManaraSign);
  manaraSign.position.set(0, 3.68, 0.78);
  chamferGroup.add(manaraSign);

  // Ground-floor recessed dark-glass residential lobby with marble stairs (left-center) & solid granite pier (right)
  chamferGroup.add(makeBox(4.8, 3.05, 0.35, mats.trioDarkGranite, -1.6, 1.52, -0.02, false));
  chamferGroup.add(makeBox(3.4, 2.5, 0.14, mats.alNoorCobaltGlass, -1.6, 1.48, 0.16, false));
  chamferGroup.add(makeBox(4.6, 0.34, 1.05, mats.fillerLimestone, -1.6, 0.17, 0.55));
  // Solid polished terracotta-granite right pier with red/white "TO LET" plaque & cream louvered utility door
  chamferGroup.add(makeBox(3.6, 3.1, 0.38, mats.alGurgRoseTerracotta, 3.1, 1.55, 0.14));
  chamferGroup.add(makeBox(1.05, 0.82, 0.06, mats.alNoorToLetSign, 2.6, 2.25, 0.36, false));
  chamferGroup.add(makeBox(1.1, 2.35, 0.14, mats.louverDoor, 4.95, 1.18, 0.22, false));

  // Twin vertical stacks of wide cantilevered cream-tan emerald-glass balconies across all 11 upper floors!
  // Slender central vertical divider pier splitting left & right balconies
  chamferGroup.add(makeBox(0.46, h - 4.2, 1.25, mats.alGurgRoseTerracotta, 0, 4.2 + (h - 4.2) / 2, 0.62));
  for (let f = 0; f < 11; f++) {
    const y = 6.0 + f * 2.92;
    // Wide cantilevered cream-tan balcony floor slab & solid warm-tan parapet band
    chamferGroup.add(makeBox(10.0, 0.34, 1.25, mats.damasIvoryStucco, 0, y - 1.08, 0.62));
    chamferGroup.add(makeBox(9.85, 0.56, 0.18, mats.p557SandBeige, 0, y - 0.68, 1.18));
    // Emerald-tinted top safety glass rail + sleek top cap
    chamferGroup.add(makeBox(9.85, 0.46, 0.1, mats.emeraldBalconyGlass, 0, y - 0.18, 1.18, false));
    chamferGroup.add(makeBox(9.9, 0.06, 0.14, mats.alNoorWhiteCladding, 0, y + 0.06, 1.18, false));
    // Recessed sliding balcony windows on left & right bays
    for (const bx of [-2.6, 2.6]) {
      chamferGroup.add(makeBox(3.6, 1.82, 0.18, mats.damasWindowGreen, bx, y + 0.08, 0.05, false));
    }
  }

  // Iconic SW Corner Street Furniture right in front of the 45-degree Al Manara Residence entrance:
  // 1. Blue-and-silver Dubai RTA solar parking meter
  const meter = new THREE.Group();
  meter.position.set(-0.6, 0.18, 3.6);
  meter.add(makeBox(0.42, 0.08, 0.42, mats.curbstone, 0, 0.04, 0, false));
  meter.add(makeBox(0.24, 0.72, 0.24, mats.chromeTrim, 0, 0.44, 0));
  meter.add(makeBox(0.38, 1.08, 0.3, mats.alNoorCobaltGlass, 0, 1.25, 0));
  meter.add(makeBox(0.06, 0.42, 0.06, mats.chromeTrim, 0, 1.98, 0, false));
  const solarCap = makeBox(0.52, 0.05, 0.38, mats.alNoorWhiteCladding, 0, 2.2, 0);
  solarCap.rotation.x = 0.22;
  meter.add(solarCap);
  chamferGroup.add(meter);

  // 2. Red octagonal STOP sign facing drivers turning off Street 25 onto 19A St
  const stopGroup = new THREE.Group();
  stopGroup.position.set(-1.95, 0.18, 4.9);
  const stopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.35, 8), mats.chromeTrim);
  stopPole.position.y = 1.175;
  stopGroup.add(stopPole);
  const stopOct = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74), mats.stopSign);
  stopOct.position.set(0, 2.38, 0.04);
  stopGroup.add(stopOct);
  chamferGroup.add(stopGroup);

  group.add(chamferGroup);

  // === 11 UPPER RESIDENTIAL FLOORS ON STRAIGHT WEST (19A ST), NORTH, SOUTH (ST 25) & EAST FACES ===
  for (let f = 0; f < 11; f++) {
    const y = 6.0 + f * 2.92;

    // Straight West (19A St) face above Chicky's: recessed far-north balcony slot + 3 gridded ochre window columns
    group.add(makeBox(0.42, 2.12, 3.0, mats.trioDarkGranite, fx + 0.06, y + 0.04, -10.8, false));
    group.add(makeBox(0.54, 0.28, 3.1, mats.p557SandBeige, fx - 0.22, y - 0.98, -10.8));
    group.add(makeBox(0.12, 0.78, 3.0, mats.emeraldBalconyGlass, fx - 0.44, y - 0.46, -10.8, false));
    for (const wz of [-6.4, -4.8, -1.2, 0.4, 3.2]) {
      group.add(makeBox(0.24, 1.38, 1.18, mats.alNoorCobaltGlass, fx - 0.24, y + 0.14, wz, false));
    }

    // North (-Z overlooking Al Madina) windows
    for (const wx of [-5.2, -1.6, 2.0, 5.6]) {
      group.add(makeBox(1.65, 1.48, 0.22, mats.alGurgWindowBrown, wx, y + 0.12, fz - 0.04, false));
    }
    // Straight South (Street 25, +Z, x = -0.5..+8.9) windows east of the 45-deg chamfer
    for (const wx of [1.4, 4.4, 7.2]) {
      group.add(makeBox(1.6, 1.45, 0.22, mats.alGurgWindowBrown, wx, y + 0.12, sz + 0.04, false));
    }
    // East (+X) windows
    for (const wz of [-9.0, -3.0, 3.0, 9.0]) {
      group.add(makeBox(0.22, 1.48, 2.1, mats.alGurgWindowBrown, hw + 0.04, y + 0.12, wz, false));
    }
  }

  // Keep local helper reference clean
  void westFrontCenterZ;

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

  // White Isuzu refrigerated box truck outside Al Madina Supermarket
  const truckPt = placeOn19A(0.815, -4.6, 0.025);
  const boxTruck = buildWhiteBoxTruck(mats);
  boxTruck.name = 'street19a_al_madina_box_truck';
  boxTruck.position.set(truckPt.x, truckPt.y, truckPt.z);
  boxTruck.rotation.y = truckPt.angleY + Math.PI;
  group.add(boxTruck);

  // 8. 19A St Landscaped Circular Roundabout Island (west side opposite Jabri, Al Wadi & Peach Curved Building)
  const roundabout = new THREE.Group();
  roundabout.name = 'street19a_roundabout_island';
  roundabout.position.set(-129.0, 0, 26.0);
  // Wide asphalt apron + raised stone curb ring + white gravel landscape bed
  const rbAsphalt = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.2, 0.04, 28), mats.asphalt);
  rbAsphalt.position.y = 0.02;
  rbAsphalt.receiveShadow = true;
  roundabout.add(rbAsphalt);
  const rbCurb = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.8, 0.24, 24), mats.curbstone);
  rbCurb.position.y = 0.12;
  rbCurb.receiveShadow = true;
  roundabout.add(rbCurb);
  const rbGravel = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 0.26, 24), mats.gravelYard);
  rbGravel.position.y = 0.13;
  rbGravel.receiveShadow = true;
  roundabout.add(rbGravel);
  // Sweeping inner green manicured hedge arc + feathery tan-pink ornamental grass tufts
  const rbHedge = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.55, 8, 22), mats.treeFoliageLight);
  rbHedge.rotation.x = Math.PI / 2;
  rbHedge.scale.set(1, 1, 0.55);
  rbHedge.position.y = 0.42;
  roundabout.add(rbHedge);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const tuft = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.68, 0),
      i % 2 === 0 ? mats.alGurgRoseTerracotta : mats.starResTerracotta,
    );
    tuft.scale.set(1.15, 0.72, 1.15);
    tuft.position.set(Math.cos(a) * 3.8, 0.52, Math.sin(a) * 3.8);
    roundabout.add(tuft);
  }
  // Young ornamental desert trees on the roundabout verge
  for (const [tx, tz, sc] of [
    [2.2, -2.5, 0.62],
    [-2.8, 1.8, 0.56],
  ]) {
    const rbTree = buildParkTree(mats, sc);
    rbTree.position.set(tx, 0.22, tz);
    roundabout.add(rbTree);
  }
  // Bilingual white Dubai roundabout street sign pole
  const rbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.7, 8), mats.chromeTrim);
  rbPole.position.set(4.5, 1.45, -1.2);
  roundabout.add(rbPole);
  const rbSign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.52), mats.street26CommunitySign);
  rbSign.position.set(4.5, 2.45, -1.2);
  rbSign.rotation.y = Math.PI / 2;
  roundabout.add(rbSign);
  group.add(roundabout);

  // 9. 19A St South Extension Boulevard Lamps, Landscaped Median Trees & Vehicles (Al Manara -> Park View -> Red-Wing -> Nawaes Market / 32 St)
  for (const [idx, lz] of [164, 198, 232, 254, 298].entries()) {
    const lamp = buildBoulevardDualLamp(mats);
    lamp.name = `street19a_south_lamp_${idx + 1}`;
    lamp.position.set(-114.5, 0.2, lz);
    group.add(lamp);
  }
  for (const [idx, tz] of [156, 178, 192, 214, 228, 250, 264].entries()) {
    const tree = buildParkTree(mats, 0.5 + (idx % 3) * 0.08);
    tree.name = `street19a_south_median_tree_${idx + 1}`;
    tree.position.set(-114.5 + (idx % 2 === 0 ? -0.35 : 0.35), 0.2, tz);
    tree.rotation.y = idx * 0.9;
    group.add(tree);

    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.44, 0),
      idx % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
    );
    bush.scale.set(1.2, 0.62, 1.2);
    bush.position.set(-114.5 + (idx % 2 === 0 ? 0.65 : -0.65), 0.42, tz + 1.2);
    group.add(bush);
  }
  // Contextual vehicles along 19A St South (outside Chicky's, Al Manara, Park View, Red-Wing, Butter-Yellow & 32 Street)
  const southVehicles: [
    number,
    number,
    'suv_white' | 'suv_maroon' | 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige',
    number,
  ][] = [
    [-106.2, 114.5, 'suv_white', 0],
    [-108.5, 134.0, 'suv_maroon', Math.PI],
    [-106.4, 174.0, 'sedan_silver', 0],
    [-106.0, 213.5, 'suv_white', 0],
    [-108.4, 221.0, 'sedan_white', 0],
    [-106.2, 232.0, 'sedan_charcoal', 0],
    [-107.8, 281.0, 'sedan_white', -0.45],
  ];
  southVehicles.forEach(([vx, vz, variant, rotY], idx) => {
    const car = buildVehicle(mats, variant);
    car.name = `street19a_south_vehicle_${idx + 1}`;
    car.position.set(vx, 0.025, vz);
    car.rotation.y = rotY;
    group.add(car);
  });

  // Opposite West-side 19A St South backdrop blocks (Ahmed Farooq Al Awar / Al Mutaiwee / Park One Bldg along x = -142)
  const westSouthBlocks: [number, number, number, number, THREE.Material][] = [
    [138, 17, 24, 24, mats.damasIvoryStucco],
    [174, 17, 22, 22, mats.p557SandBeige],
    [210, 17, 26, 26, mats.fillerLimestone],
    [248, 18, 24, 28, mats.p531TaupeStucco],
  ];
  westSouthBlocks.forEach(([bz, bw, bd, bh, bodyMat], idx) => {
    const blk = new THREE.Group();
    blk.name = `street19a_west_south_block_${idx + 1}`;
    blk.position.set(-140.5, 0, bz);
    blk.add(makeBox(bw, bh, bd, bodyMat, 0, bh / 2, 0));
    blk.add(makeBox(bw + 0.4, 0.75, bd + 0.4, mats.alNoorWhiteCladding, 0, bh + 0.38, 0));
    const floors = Math.floor((bh - 4) / 3.1);
    for (let f = 0; f < floors; f++) {
      const fy = 4.8 + f * 3.1;
      for (const wz of [-bd * 0.34, 0, bd * 0.34]) {
        blk.add(makeBox(0.22, 1.48, bd * 0.22, mats.damasWindowGreen, bw / 2 + 0.05, fy, wz, false));
      }
    }
    group.add(blk);
  });

  return group;
}
