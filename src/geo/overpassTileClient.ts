import { metersPerDegreeLat, metersPerDegreeLng } from '../scene/editor/geoProjection';
import type {
  DrivingSide,
  OsmBuildingRecord,
  OsmLandmarkPolygonRecord,
  OsmMetroStationRecord,
  OsmParkPolygonRecord,
  OsmRailwayRecord,
  OsmRoadRecord,
  OsmWaterPolygonRecord,
  OsmWaterwayRecord,
  OsmWorldDataset,
} from '../scene/worlds/types';
import {
  GEO_TILE_STEP_DEG,
  GeoTileCache,
  estimateObjectBytes,
  latLngToTileCoord,
  tileIndexToCoord,
  type CachedOsmTileRecord,
  type GeoTileCoord,
  type RawOsmBuildingElement,
  type RawOsmMetroStationElement,
  type RawOsmPolygonElement,
  type RawOsmRailwayElement,
  type RawOsmRoadElement,
  type RawOsmWaterwayElement,
} from './osmTileCache';

export const OVERPASS_ENDPOINTS: readonly string[] = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

/** Distance from a tile border (meters) at which adjacent tiles are prefetched automatically. */
export const TILE_PREFETCH_MARGIN_METERS = 280;
/** Extra look-ahead distance (meters) added along the movement heading when driving. */
export const TILE_DRIVING_LOOKAHEAD_METERS = 180;

const SUPPORTED_HIGHWAYS = new Set<string>([
  'motorway',
  'motorway_link',
  'trunk',
  'trunk_link',
  'primary',
  'primary_link',
  'secondary',
  'secondary_link',
  'tertiary',
  'tertiary_link',
  'unclassified',
  'residential',
  'living_street',
  'service',
  'track',
  'footway',
  'pedestrian',
  'path',
  'steps',
]);

export type OverpassFetchLike = (
  input: string,
  init?: RequestInit,
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

interface OverpassGeomNode {
  lat: number;
  lon: number;
}

interface OverpassRawElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  nodes?: number[];
  geometry?: OverpassGeomNode[];
  tags?: Record<string, string>;
}

interface OverpassRawResponse {
  elements?: OverpassRawElement[];
}

/**
 * Infers regional driving side (`'left'` vs `'right'`) from approximate country bounding boxes
 * so generated live traffic & lanes match local driving conventions (e.g. UAE = right, India/UK = left).
 */
export function inferDrivingSideForCoords(lat: number, lng: number): DrivingSide {
  // India, Sri Lanka, Nepal, Bangladesh, Bhutan
  if (lat >= 5.5 && lat <= 35.8 && lng >= 68.0 && lng <= 97.5) return 'left';
  // UK & Ireland
  if (lat >= 49.8 && lat <= 61.0 && lng >= -10.8 && lng <= 2.0) return 'left';
  // Australia & New Zealand
  if (lat >= -48.0 && lat <= -10.0 && lng >= 112.0 && lng <= 179.5) return 'left';
  // Japan
  if (lat >= 24.0 && lat <= 46.0 && lng >= 123.0 && lng <= 146.5) return 'left';
  // Malaysia, Singapore, Thailand, Indonesia
  if (lat >= -11.5 && lat <= 20.5 && lng >= 95.0 && lng <= 141.0) return 'left';
  // Southern & East Africa (South Africa, Kenya, Tanzania, Uganda, etc.)
  if (lat >= -35.5 && lat <= 4.8 && lng >= 16.0 && lng <= 42.0) return 'left';
  return 'right';
}

/**
 * Builds a compact Overpass QL query using `out geom qt;` so way coordinates arrive inline
 * without redundant node dictionaries.
 */
export function buildOverpassTileQuery(tile: Pick<GeoTileCoord, 'south' | 'west' | 'north' | 'east'>): string {
  // Pad query bbox slightly (15m ~ 0.00015 deg) so ways crossing tile borders connect seamlessly
  const pad = 0.00015;
  const bbox = `${(tile.south - pad).toFixed(6)},${(tile.west - pad).toFixed(6)},${(
    tile.north + pad
  ).toFixed(6)},${(tile.east + pad).toFixed(6)}`;
  return `[out:json][timeout:18];(way["highway"](${bbox});way["building"](${bbox});way["railway"~"^(rail|light_rail|subway|tram|monorail|station)$"](${bbox});way["public_transport"="station"](${bbox});node["railway"~"^(station|halt)$"](${bbox});node["public_transport"="station"](${bbox});way["waterway"~"^(river|canal|stream|drain)$"](${bbox});way["natural"="water"](${bbox});way["leisure"~"^(park|garden|pitch)$"](${bbox});way["landuse"~"^(grass|recreation_ground|meadow)$"](${bbox});node["place"~"^(suburb|neighbourhood|quarter|village|town|city_block)$"](${bbox}););out geom qt;`;
}

function normalizeHighwayTag(hw: string): string | null {
  const clean = hw.trim().toLowerCase();
  if (!SUPPORTED_HIGHWAYS.has(clean)) return null;
  if (clean === 'motorway') return 'trunk';
  if (clean === 'motorway_link') return 'trunk_link';
  if (clean === 'pedestrian') return 'footway';
  return clean;
}

function parseNumericMeters(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  const ftMatch = /^(\d+(?:\.\d+)?)\s*(?:ft|')/.exec(trimmed);
  if (ftMatch) {
    return Number(ftMatch[1]) * 0.3048;
  }
  const mMatch = /^(\d+(?:\.\d+)?)/.exec(trimmed);
  if (!mMatch) return null;
  const val = Number(mMatch[1]);
  return Number.isFinite(val) && val > 0 ? val : null;
}

function estimateBuildingHeightMeters(
  idNum: number,
  tags: Record<string, string>,
  latLngs: readonly number[],
): number {
  const explicitHeight = parseNumericMeters(tags.height ?? tags['building:height']);
  if (explicitHeight !== null) {
    return Math.max(3.0, Math.min(180, Number(explicitHeight.toFixed(1))));
  }

  const levelsRaw = tags['building:levels'] ?? tags.levels;
  if (levelsRaw) {
    const lv = Number.parseFloat(levelsRaw);
    if (Number.isFinite(lv) && lv >= 0.5) {
      return Math.max(3.2, Math.min(180, Number((lv * 3.4 + 0.6).toFixed(1))));
    }
  }

  const kind = (tags.building ?? 'yes').toLowerCase();
  if (kind === 'roof' || kind === 'shed' || kind === 'garage' || kind === 'garages' || kind === 'kiosk') {
    return 3.8;
  }
  if (kind === 'house' || kind === 'detached' || kind === 'villa' || kind === 'terrace' || kind === 'residential') {
    return 7.2 + (idNum % 3) * 1.4;
  }
  if (kind === 'apartments' || kind === 'hotel' || kind === 'office' || kind === 'commercial') {
    return 18.0 + (idNum % 7) * 3.4;
  }
  if (kind === 'industrial' || kind === 'warehouse' || kind === 'retail' || kind === 'supermarket') {
    return 9.5 + (idNum % 3) * 1.8;
  }

  // Fallback: estimate by approximate footprint span so larger plots become taller blocks naturally
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (let i = 0; i < latLngs.length; i += 2) {
    const la = latLngs[i];
    const ln = latLngs[i + 1];
    if (la < minLat) minLat = la;
    if (la > maxLat) maxLat = la;
    if (ln < minLng) minLng = ln;
    if (ln > maxLng) maxLng = ln;
  }
  const approxSpanM = Math.max((maxLat - minLat) * 111000, (maxLng - minLng) * 100000);
  if (approxSpanM > 38) {
    return 14.5 + (idNum % 5) * 3.2;
  }
  if (approxSpanM < 13) {
    return 6.6 + (idNum % 2) * 2.8;
  }
  return 9.8 + (idNum % 4) * 3.0;
}

function extractWayLatLngs(
  el: OverpassRawElement,
  nodeLookup: Map<number, { lat: number; lon: number }>,
): number[] {
  const out: number[] = [];
  if (Array.isArray(el.geometry) && el.geometry.length >= 2) {
    for (let i = 0; i < el.geometry.length; i++) {
      const g = el.geometry[i];
      if (g && Number.isFinite(g.lat) && Number.isFinite(g.lon)) {
        out.push(Number(g.lat.toFixed(6)), Number(g.lon.toFixed(6)));
      }
    }
    return out;
  }

  if (Array.isArray(el.nodes) && el.nodes.length >= 2) {
    for (let i = 0; i < el.nodes.length; i++) {
      const pt = nodeLookup.get(el.nodes[i]);
      if (pt) {
        out.push(Number(pt.lat.toFixed(6)), Number(pt.lon.toFixed(6)));
      }
    }
  }
  return out;
}

function isClosedLatLngRing(latLngs: readonly number[]): boolean {
  if (latLngs.length < 6) return false;
  const n = latLngs.length;
  return (
    Math.abs(latLngs[0] - latLngs[n - 2]) < 1e-5 &&
    Math.abs(latLngs[1] - latLngs[n - 1]) < 1e-5
  );
}

/**
 * Parses raw Overpass JSON into a compact, WGS84-normalized `CachedOsmTileRecord`.
 */
export function parseOverpassResponseToTile(
  tile: GeoTileCoord,
  rawJson: unknown,
  fetchedAtMs = Date.now(),
): CachedOsmTileRecord {
  const body = (rawJson ?? {}) as OverpassRawResponse;
  const elements = Array.isArray(body.elements) ? body.elements : [];

  const nodeLookup = new Map<number, { lat: number; lon: number }>();
  const placeNames: string[] = [];
  const majorRoadNames: string[] = [];
  const metroStations: RawOsmMetroStationElement[] = [];

  const inferLineHint = (tags?: Record<string, string>): 'red' | 'green' | undefined => {
    if (!tags) return undefined;
    const blob = `${tags.name ?? ''} ${tags['name:en'] ?? ''} ${tags.line ?? ''} ${
      tags.colour ?? ''
    }`.toLowerCase();
    if (blob.includes('green')) return 'green';
    if (blob.includes('red')) return 'red';
    return undefined;
  };

  const computeWayCentroidLatLng = (latLngs: readonly number[]): { lat: number; lng: number } => {
    let sLat = 0;
    let sLng = 0;
    const count = Math.max(1, Math.floor(latLngs.length / 2));
    for (let i = 0; i < count; i++) {
      sLat += latLngs[i * 2];
      sLng += latLngs[i * 2 + 1];
    }
    return {
      lat: Number((sLat / count).toFixed(6)),
      lng: Number((sLng / count).toFixed(6)),
    };
  };

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    if (el.type === 'node' && typeof el.lat === 'number' && typeof el.lon === 'number') {
      nodeLookup.set(el.id, { lat: el.lat, lon: el.lon });
      const name = (el.tags?.['name:en'] ?? el.tags?.name)?.trim();
      if (name && el.tags?.place) {
        placeNames.push(name);
      }
      const isRailStationNode =
        el.tags?.railway === 'station' ||
        el.tags?.railway === 'halt' ||
        (el.tags?.public_transport === 'station' &&
          (el.tags?.subway === 'yes' ||
            el.tags?.train === 'yes' ||
            el.tags?.light_rail === 'yes' ||
            el.tags?.monorail === 'yes' ||
            Boolean(el.tags?.station) ||
            /metro|station/i.test(name ?? '')));
      // Exclude underground-only stations (`layer < 0` or `tunnel=yes` or `location=underground`)
      const isUnderground =
        el.tags?.location === 'underground' ||
        el.tags?.tunnel === 'yes' ||
        (el.tags?.layer !== undefined && Number.parseFloat(el.tags.layer) < 0);
      if (isRailStationNode && !isUnderground) {
        metroStations.push({
          id: `st_n${el.id}`,
          name: name || 'Dubai Metro Station',
          lat: Number(el.lat.toFixed(6)),
          lng: Number(el.lon.toFixed(6)),
          lineHint: inferLineHint(el.tags),
        });
      }
    }
  }

  const roads: RawOsmRoadElement[] = [];
  const railways: RawOsmRailwayElement[] = [];
  const waterways: RawOsmWaterwayElement[] = [];
  const waterPolygons: RawOsmPolygonElement[] = [];
  const parks: RawOsmPolygonElement[] = [];
  const buildings: RawOsmBuildingElement[] = [];

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    if (el.type !== 'way' || !el.tags) continue;
    const tags = el.tags;
    const latLngs = extractWayLatLngs(el, nodeLookup);
    if (latLngs.length < 4) continue;

    const id = `w${el.id}`;
    const name = (tags['name:en'] ?? tags.name)?.trim() || undefined;

    if (tags.highway) {
      const hw = normalizeHighwayTag(tags.highway);
      if (hw) {
        const lanesNum = tags.lanes ? Number.parseInt(tags.lanes, 10) : NaN;
        const widthNum = parseNumericMeters(tags.width);
        const oneway =
          tags.oneway === 'yes' ||
          tags.oneway === '1' ||
          tags.oneway === 'true' ||
          tags.junction === 'roundabout';
        const bridge = tags.bridge !== undefined && tags.bridge !== 'no';

        roads.push({
          id,
          hw,
          name,
          ref: tags.ref?.trim() || undefined,
          lanes: Number.isFinite(lanesNum) && lanesNum >= 1 && lanesNum <= 8 ? lanesNum : undefined,
          width: widthNum !== null && widthNum >= 1.5 && widthNum <= 40 ? widthNum : undefined,
          oneway: oneway || undefined,
          bridge: bridge || undefined,
          latLngs,
        });

        if (
          name &&
          (hw === 'trunk' || hw === 'primary' || hw === 'secondary' || hw === 'tertiary')
        ) {
          majorRoadNames.push(name);
        }
      }
      continue;
    }

    // Detect station footprint ways (e.g. `railway=station`, `building=train_station`, or named Metro Station building)
    const isStationBuildingOrArea =
      tags.railway === 'station' ||
      tags.building === 'train_station' ||
      (tags.public_transport === 'station' && tags.bus !== 'yes') ||
      (Boolean(tags.building) && /metro\s+station/i.test(name ?? ''));
    if (isStationBuildingOrArea) {
      const isUnderground =
        tags.location === 'underground' ||
        tags.tunnel === 'yes' ||
        (tags.layer !== undefined && Number.parseFloat(tags.layer) < 0);
      if (!isUnderground) {
        const c = computeWayCentroidLatLng(latLngs);
        metroStations.push({
          id: `st_w${el.id}`,
          name: name || 'Dubai Metro Station',
          lat: c.lat,
          lng: c.lng,
          lineHint: inferLineHint(tags),
        });
      }
      // Skip generic flat building extrusion so the bespoke 3D Pearl-Shell Metro Station renders cleanly here!
      continue;
    }

    if (tags.building && tags.building !== 'no') {
      if (latLngs.length >= 6) {
        const closed = isClosedLatLngRing(latLngs)
          ? latLngs
          : [...latLngs, latLngs[0], latLngs[1]];
        buildings.push({
          id,
          name,
          kind: tags.building,
          heightMeters: estimateBuildingHeightMeters(el.id, tags, closed),
          latLngs: closed,
        });
      }
      continue;
    }

    if (tags.railway && tags.railway !== 'station' && tags.railway !== 'platform') {
      const isTunnel =
        tags.tunnel === 'yes' ||
        tags.tunnel === 'building_passage' ||
        tags.location === 'underground' ||
        (tags.layer !== undefined &&
          Number.parseFloat(tags.layer) < 0 &&
          tags.bridge === undefined);
      railways.push({
        id,
        name,
        railwayKind: tags.railway,
        bridge: tags.bridge !== undefined && tags.bridge !== 'no' ? true : undefined,
        tunnel: isTunnel || undefined,
        latLngs,
      });
      continue;
    }

    if (tags.natural === 'water' && latLngs.length >= 6) {
      const closed = isClosedLatLngRing(latLngs) ? latLngs : [...latLngs, latLngs[0], latLngs[1]];
      waterPolygons.push({ id, name, kind: 'water', latLngs: closed });
      continue;
    }

    if (tags.waterway) {
      waterways.push({
        id,
        kind: tags.waterway,
        name,
        latLngs,
      });
      continue;
    }

    if ((tags.leisure || tags.landuse) && latLngs.length >= 6) {
      const closed = isClosedLatLngRing(latLngs) ? latLngs : [...latLngs, latLngs[0], latLngs[1]];
      parks.push({
        id,
        name,
        kind: tags.leisure ?? tags.landuse,
        latLngs: closed,
      });
    }
  }

  const areaName = placeNames[0] ?? majorRoadNames[0] ?? null;

  const recordWithoutSize = {
    key: tile.key,
    latIdx: tile.latIdx,
    lngIdx: tile.lngIdx,
    south: tile.south,
    west: tile.west,
    north: tile.north,
    east: tile.east,
    areaName,
    fetchedAtMs,
    approxBytes: 0,
    roads,
    railways,
    waterways,
    waterPolygons,
    parks,
    buildings,
    metroStations,
  };

  return {
    ...recordWithoutSize,
    approxBytes: estimateObjectBytes(recordWithoutSize),
  };
}

function projectLatLngArrayToLocalMeters(
  latLngs: readonly number[],
  originLat: number,
  originLng: number,
  mPerDegLat: number,
  mPerDegLng: number,
): number[] {
  const pts = new Array<number>(latLngs.length);
  for (let i = 0; i < latLngs.length; i += 2) {
    const lat = latLngs[i];
    const lng = latLngs[i + 1];
    // +X = East, +Z = South (matches BaseTerrainWorldModule & getWorldGeoOrigin northYawRad = 0)
    const x = (lng - originLng) * mPerDegLng;
    const z = -(lat - originLat) * mPerDegLat;
    pts[i] = Math.round(x * 10) / 10;
    pts[i + 1] = Math.round(z * 10) / 10;
  }
  return pts;
}

/**
 * Stitches one or more cached OSM tiles into a single deduplicated `OsmWorldDataset`
 * projected in local 1:1 meters around `(originLat, originLng)`.
 */
export function stitchCachedTilesToDataset(params: {
  tiles: readonly CachedOsmTileRecord[];
  originLat: number;
  originLng: number;
}): { dataset: OsmWorldDataset; areaTitle: string } {
  const { tiles, originLat, originLng } = params;
  const mPerDegLat = metersPerDegreeLat(originLat);
  const mPerDegLng = metersPerDegreeLng(originLat);

  const seenRoads = new Set<string>();
  const seenRailways = new Set<string>();
  const seenWaterways = new Set<string>();
  const seenWaterPolys = new Set<string>();
  const seenParks = new Set<string>();
  const seenBuildings = new Set<string>();

  const roads: OsmRoadRecord[] = [];
  const railways: OsmRailwayRecord[] = [];
  const waterways: OsmWaterwayRecord[] = [];
  const waterPolygons: OsmWaterPolygonRecord[] = [];
  const parks: OsmParkPolygonRecord[] = [];
  const buildings: OsmBuildingRecord[] = [];
  const rawStations: OsmMetroStationRecord[] = [];
  const seenStations = new Set<string>();

  let maxCoordDist = 650;
  let bestAreaName: string | null = null;

  for (const tile of tiles) {
    if (!bestAreaName && tile.areaName) {
      bestAreaName = tile.areaName;
    }

    const corners = [
      [tile.south, tile.west],
      [tile.south, tile.east],
      [tile.north, tile.west],
      [tile.north, tile.east],
    ];
    for (const [cLat, cLng] of corners) {
      const cx = (cLng - originLng) * mPerDegLng;
      const cz = -(cLat - originLat) * mPerDegLat;
      const d = Math.hypot(cx, cz);
      if (d > maxCoordDist) maxCoordDist = d;
    }

    for (const r of tile.roads) {
      if (seenRoads.has(r.id)) continue;
      seenRoads.add(r.id);
      roads.push({
        id: r.id,
        hw: r.hw,
        name: r.name,
        ref: r.ref,
        lanes: r.lanes,
        width: r.width,
        oneway: r.oneway,
        bridge: r.bridge,
        pts: projectLatLngArrayToLocalMeters(r.latLngs, originLat, originLng, mPerDegLat, mPerDegLng),
      });
    }

    for (const rw of tile.railways) {
      if (seenRailways.has(rw.id)) continue;
      seenRailways.add(rw.id);
      const lineHint =
        rw.name && /green/i.test(rw.name)
          ? 'green'
          : rw.name && /red/i.test(rw.name)
            ? 'red'
            : undefined;
      void lineHint;
      railways.push({
        id: rw.id,
        name: rw.name,
        railwayKind: rw.railwayKind,
        bridge: rw.bridge,
        tunnel: rw.tunnel,
        pts: projectLatLngArrayToLocalMeters(
          rw.latLngs,
          originLat,
          originLng,
          mPerDegLat,
          mPerDegLng,
        ),
      });
    }

    for (const st of tile.metroStations ?? []) {
      if (seenStations.has(st.id)) continue;
      seenStations.add(st.id);
      const x = Math.round((st.lng - originLng) * mPerDegLng * 10) / 10;
      const z = Math.round(-(st.lat - originLat) * mPerDegLat * 10) / 10;
      rawStations.push({
        id: st.id,
        name: st.name,
        x,
        z,
        lineHint: st.lineHint,
      });
    }

    for (const ww of tile.waterways) {
      if (seenWaterways.has(ww.id)) continue;
      seenWaterways.add(ww.id);
      waterways.push({
        id: ww.id,
        kind: ww.kind,
        name: ww.name,
        pts: projectLatLngArrayToLocalMeters(
          ww.latLngs,
          originLat,
          originLng,
          mPerDegLat,
          mPerDegLng,
        ),
      });
    }

    for (const wp of tile.waterPolygons) {
      if (seenWaterPolys.has(wp.id)) continue;
      seenWaterPolys.add(wp.id);
      waterPolygons.push({
        id: wp.id,
        name: wp.name,
        pts: projectLatLngArrayToLocalMeters(
          wp.latLngs,
          originLat,
          originLng,
          mPerDegLat,
          mPerDegLng,
        ),
      });
    }

    for (const pk of tile.parks) {
      if (seenParks.has(pk.id)) continue;
      seenParks.add(pk.id);
      parks.push({
        id: pk.id,
        name: pk.name,
        kind: pk.kind,
        pts: projectLatLngArrayToLocalMeters(
          pk.latLngs,
          originLat,
          originLng,
          mPerDegLat,
          mPerDegLng,
        ),
      });
    }

    for (const b of tile.buildings) {
      if (seenBuildings.has(b.id)) continue;
      seenBuildings.add(b.id);
      buildings.push({
        id: b.id,
        name: b.name,
        kind: b.kind,
        heightMeters: b.heightMeters,
        pts: projectLatLngArrayToLocalMeters(
          b.latLngs,
          originLat,
          originLng,
          mPerDegLat,
          mPerDegLng,
        ),
      });
    }
  }

  // Deduplicate colocated station nodes & station building polygons within 85m of each other
  const metroStations: OsmMetroStationRecord[] = [];
  for (const st of rawStations) {
    const existing = metroStations.find((m) => Math.hypot(m.x - st.x, m.z - st.z) < 85);
    if (!existing) {
      metroStations.push(st);
    } else if (existing.name === 'Dubai Metro Station' && st.name !== 'Dubai Metro Station') {
      existing.name = st.name;
    }
  }

  // Filter out generic OSM box buildings that overlap a detected 3D Metro Station footprint (<24m)
  const filteredBuildings =
    metroStations.length === 0
      ? buildings
      : buildings.filter((b) => {
          if (b.pts.length < 2) return false;
          const bx = b.pts[0];
          const bz = b.pts[1];
          return !metroStations.some((st) => Math.hypot(st.x - bx, st.z - bz) < 24);
        });

  // Expose Metro Stations as clickable landmarks for 3D raycast selection & "Navigate Here"
  const landmarks: OsmLandmarkPolygonRecord[] = metroStations.map((st) => {
    const r = 18;
    return {
      id: st.id,
      name: st.name,
      cx: st.x,
      cz: st.z,
      pts: [st.x - r, st.z - r, st.x + r, st.z - r, st.x + r, st.z + r, st.x - r, st.z + r],
    };
  });

  const areaTitle = bestAreaName ? `Live · ${bestAreaName}` : 'Live GPS Area';

  return {
    areaTitle,
    dataset: {
      sourceAttribution: `OpenStreetMap contributors (${tiles.length} cached tile${
        tiles.length === 1 ? '' : 's'
      })`,
      radiusMeters: Math.min(3400, Math.max(600, Math.round(maxCoordDist))),
      roads,
      railways,
      waterways,
      waterPolygons,
      landmarks,
      buildings: filteredBuildings,
      parks,
      metroStations,
      useDubaiMetro: true,
    },
  };
}

/**
 * Determines the primary tile for `(lat, lng)` plus any neighboring tiles that should be
 * prefetched immediately because the user is near a tile boundary or driving toward it.
 */
export function selectTilesForPositionAndMovement(params: {
  lat: number;
  lng: number;
  speedMps?: number | null;
  headingDeg?: number | null;
  stepDeg?: number;
  prefetchMarginMeters?: number;
}): { primary: GeoTileCoord; prefetchNeighbors: GeoTileCoord[] } {
  const stepDeg = params.stepDeg ?? GEO_TILE_STEP_DEG;
  const baseMargin = params.prefetchMarginMeters ?? TILE_PREFETCH_MARGIN_METERS;
  const primary = latLngToTileCoord(params.lat, params.lng, stepDeg);

  const mLat = metersPerDegreeLat(params.lat);
  const mLng = Math.max(1, metersPerDegreeLng(params.lat));

  const distNorth = (primary.north - params.lat) * mLat;
  const distSouth = (params.lat - primary.south) * mLat;
  const distEast = (primary.east - params.lng) * mLng;
  const distWest = (params.lng - primary.west) * mLng;

  // Project forward velocity look-ahead when moving (e.g. driving in Car Mode)
  let northBoost = 0;
  let southBoost = 0;
  let eastBoost = 0;
  let westBoost = 0;
  const speed = params.speedMps ?? 0;
  if (speed >= 2.5 && typeof params.headingDeg === 'number' && Number.isFinite(params.headingDeg)) {
    const rad = (params.headingDeg * Math.PI) / 180;
    const look = Math.min(TILE_DRIVING_LOOKAHEAD_METERS, speed * 14);
    const vNorth = Math.cos(rad) * look;
    const vEast = Math.sin(rad) * look;
    if (vNorth > 0) northBoost = vNorth;
    else southBoost = -vNorth;
    if (vEast > 0) eastBoost = vEast;
    else westBoost = -vEast;
  }

  const nearNorth = distNorth <= baseMargin + northBoost;
  const nearSouth = distSouth <= baseMargin + southBoost;
  const nearEast = distEast <= baseMargin + eastBoost;
  const nearWest = distWest <= baseMargin + westBoost;

  const dLats: number[] = [0];
  const dLngs: number[] = [0];
  if (nearNorth) dLats.push(1);
  if (nearSouth) dLats.push(-1);
  if (nearEast) dLngs.push(1);
  if (nearWest) dLngs.push(-1);

  const prefetchNeighbors: GeoTileCoord[] = [];
  for (const dLat of dLats) {
    for (const dLng of dLngs) {
      if (dLat === 0 && dLng === 0) continue;
      prefetchNeighbors.push(
        tileIndexToCoord(primary.latIdx + dLat, primary.lngIdx + dLng, stepDeg),
      );
    }
  }

  return { primary, prefetchNeighbors };
}

/**
 * Resilient Overpass tile loader with IndexedDB caching, in-flight request deduplication,
 * multi-mirror failover, and expired-cache offline fallback.
 */
export class OverpassTileService {
  private readonly inFlight = new Map<string, Promise<CachedOsmTileRecord>>();
  private readonly fetchImpl?: OverpassFetchLike;
  private readonly endpoints: readonly string[];

  constructor(options?: {
    fetchImpl?: OverpassFetchLike;
    endpoints?: readonly string[];
  }) {
    this.fetchImpl = options?.fetchImpl;
    this.endpoints = options?.endpoints ?? OVERPASS_ENDPOINTS;
  }

  /**
   * Returns an already-cached tile from IndexedDB/memory if available without hitting the network.
   */
  async peekCachedTile(tile: GeoTileCoord): Promise<CachedOsmTileRecord | null> {
    return GeoTileCache.getOsmTile(tile.key);
  }

  /**
   * Returns all currently cached tiles in the `3x3` neighborhood centered on `centerTile`.
   */
  async getLoadedNeighborhoodTiles(
    centerTile: GeoTileCoord,
    stepDeg = GEO_TILE_STEP_DEG,
  ): Promise<CachedOsmTileRecord[]> {
    const coords: GeoTileCoord[] = [];
    for (let dLat = -1; dLat <= 1; dLat++) {
      for (let dLng = -1; dLng <= 1; dLng++) {
        coords.push(
          tileIndexToCoord(centerTile.latIdx + dLat, centerTile.lngIdx + dLng, stepDeg),
        );
      }
    }
    const lookedUp = await Promise.all(coords.map((c) => GeoTileCache.getOsmTile(c.key)));
    return lookedUp.filter((item): item is CachedOsmTileRecord => item !== null);
  }

  /**
   * Loads a tile from IndexedDB cache or fetches it from Overpass mirrors and persists it.
   */
  async loadOrFetchTile(tile: GeoTileCoord): Promise<{
    record: CachedOsmTileRecord;
    fromCache: boolean;
  }> {
    const cached = await GeoTileCache.getOsmTile(tile.key);
    if (cached) {
      return { record: cached, fromCache: true };
    }

    const existingPromise = this.inFlight.get(tile.key);
    if (existingPromise) {
      const record = await existingPromise;
      return { record, fromCache: false };
    }

    const fetchPromise = this.fetchFromMirrorsAndStore(tile);
    this.inFlight.set(tile.key, fetchPromise);

    try {
      const record = await fetchPromise;
      return { record, fromCache: false };
    } finally {
      this.inFlight.delete(tile.key);
    }
  }

  private async fetchFromMirrorsAndStore(tile: GeoTileCoord): Promise<CachedOsmTileRecord> {
    const fetcher: OverpassFetchLike | undefined =
      this.fetchImpl ??
      (typeof fetch !== 'undefined' ? (fetch as unknown as OverpassFetchLike) : undefined);

    if (!fetcher) {
      const stale = await GeoTileCache.getOsmTile(tile.key, Date.now(), true);
      if (stale) return stale;
      throw new Error('Network fetch unavailable for Overpass OSM data');
    }

    const query = buildOverpassTileQuery(tile);
    const bodyEncoded = `data=${encodeURIComponent(query)}`;
    let lastError: unknown = null;

    for (let i = 0; i < this.endpoints.length; i++) {
      const endpoint = this.endpoints[i];
      try {
        const res = await fetcher(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          },
          body: bodyEncoded,
        });
        if (!res.ok) {
          lastError = new Error(`Overpass HTTP ${res.status} from ${endpoint}`);
          continue;
        }
        const json = await res.json();
        const parsed = parseOverpassResponseToTile(tile, json);
        await GeoTileCache.putOsmTile(parsed);
        return parsed;
      } catch (err) {
        lastError = err;
      }
    }

    // Offline resilience: use expired cached copy if all mirrors are unreachable
    const staleFallback = await GeoTileCache.getOsmTile(tile.key, Date.now(), true);
    if (staleFallback) {
      return staleFallback;
    }

    throw lastError instanceof Error
      ? lastError
      : new Error('Unable to download OpenStreetMap street data');
  }
}

export const defaultOverpassTileService = new OverpassTileService();
