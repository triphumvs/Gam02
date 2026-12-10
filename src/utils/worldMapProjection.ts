import {
  geoContains,
  geoGraticule,
  geoNaturalEarth1,
  geoPath,
  type GeoPermissibleObjects,
} from 'd3-geo';
import * as topojson from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import worldAtlasRaw from 'world-atlas/countries-110m.json';

export const MAP_W = 1000;
export const MAP_H = 520;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 5;

export interface MapViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const INITIAL_VIEWBOX: MapViewBox = {
  x: 0,
  y: 0,
  w: MAP_W,
  h: MAP_H,
};

export interface CountryShape {
  id: string;
  name: string;
  d: string;
  feature: Feature<Geometry, { name?: string }>;
}

interface WorldAtlasObjects {
  countries: GeometryCollection<{ name?: string }>;
  land: GeometryCollection;
  [key: string]: GeometryCollection;
}

const worldTopology = worldAtlasRaw as unknown as Topology<WorldAtlasObjects>;

export const worldProjection = geoNaturalEarth1().fitExtent(
  [
    [14, 14],
    [MAP_W - 14, MAP_H - 14],
  ],
  { type: 'Sphere' }
);

export const worldPathGenerator = geoPath(worldProjection);

export interface PrecomputedWorldMap {
  spherePath: string;
  graticulePath: string;
  equatorPath: string;
  landPath: string;
  countryBordersPath: string;
  countries: CountryShape[];
}

let cachedMapData: PrecomputedWorldMap | null = null;

export function getWorldMapData(): PrecomputedWorldMap {
  if (cachedMapData) return cachedMapData;

  const spherePath = worldPathGenerator({ type: 'Sphere' }) ?? '';

  const graticule = geoGraticule().step([30, 30])();
  const graticulePath = worldPathGenerator(graticule) ?? '';

  const equatorGeo: GeoPermissibleObjects = {
    type: 'LineString',
    coordinates: [
      [-180, 0],
      [-90, 0],
      [0, 0],
      [90, 0],
      [180, 0],
    ],
  };
  const equatorPath = worldPathGenerator(equatorGeo) ?? '';

  const landGeo = topojson.feature(
    worldTopology,
    worldTopology.objects.land
  ) as unknown as GeoPermissibleObjects;
  const landPath = worldPathGenerator(landGeo) ?? '';

  const bordersGeo = topojson.mesh(
    worldTopology,
    worldTopology.objects.countries,
    (a, b) => a !== b
  ) as unknown as GeoPermissibleObjects;
  const countryBordersPath = worldPathGenerator(bordersGeo) ?? '';

  const countriesFc = topojson.feature(
    worldTopology,
    worldTopology.objects.countries
  ) as unknown as FeatureCollection<Geometry, { name?: string }>;

  const countries: CountryShape[] = countriesFc.features
    .map((feature, index) => {
      const d = worldPathGenerator(feature) ?? '';
      return {
        id: String(feature.id ?? index),
        name: feature.properties?.name ?? '',
        d,
        feature,
      };
    })
    .filter((c) => c.d.length > 0);

  cachedMapData = {
    spherePath,
    graticulePath,
    equatorPath,
    landPath,
    countryBordersPath,
    countries,
  };

  return cachedMapData;
}

/**
 * Forward-projects geographic coordinates (lat, lng) into SVG map coordinates (0..MAP_W, 0..MAP_H).
 */
export function projectLatLng(lat: number, lng: number): { x: number; y: number } | null {
  const pt = worldProjection([lng, lat]);
  if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) {
    return null;
  }
  return { x: pt[0], y: pt[1] };
}

/**
 * Inverse-projects SVG map coordinates back to geographic (lat, lng).
 * Returns null if the point falls outside the Natural Earth globe sphere.
 */
export function unprojectSvgPoint(x: number, y: number): { lat: number; lng: number } | null {
  if (!worldProjection.invert) return null;
  const inverted = worldProjection.invert([x, y]);
  if (!inverted || !Number.isFinite(inverted[0]) || !Number.isFinite(inverted[1])) {
    return null;
  }
  const [lng, lat] = inverted;
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
    return null;
  }
  // Verify the inverted coordinate re-projects close to the original SVG point
  // (points outside the curved Natural Earth globe silhouette re-project far away).
  const reprojected = worldProjection([lng, lat]);
  if (!reprojected) return null;
  const dx = reprojected[0] - x;
  const dy = reprojected[1] - y;
  if (dx * dx + dy * dy > 4) {
    return null;
  }

  return {
    lat: Math.max(-85, Math.min(85, Number(lat.toFixed(2)))),
    lng: Math.max(-180, Math.min(180, Number(lng.toFixed(2)))),
  };
}

/**
 * Converts client pixel coordinates inside an SVG bounding rect to SVG map coordinates
 * accounting for active zoom/pan viewBox.
 */
export function clientPointToMapPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  viewBox: MapViewBox
): { x: number; y: number } {
  const normX = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
  const normY = rect.height > 0 ? (clientY - rect.top) / rect.height : 0;
  return {
    x: viewBox.x + normX * viewBox.w,
    y: viewBox.y + normY * viewBox.h,
  };
}

/**
 * Clamps a MapViewBox so the zoomed viewport always stays cleanly within [0..MAP_W, 0..MAP_H].
 */
export function clampViewBox(vb: MapViewBox): MapViewBox {
  const w = Math.max(MAP_W / MAX_ZOOM, Math.min(MAP_W, vb.w));
  const h = Math.max(MAP_H / MAX_ZOOM, Math.min(MAP_H, vb.h));
  const maxX = Math.max(0, MAP_W - w);
  const maxY = Math.max(0, MAP_H - h);
  return {
    x: Math.max(0, Math.min(maxX, vb.x)),
    y: Math.max(0, Math.min(maxY, vb.y)),
    w,
    h,
  };
}

/**
 * Computes a new zoomed MapViewBox anchored around (anchorX, anchorY) in map coordinates.
 */
export function zoomViewBox(
  current: MapViewBox,
  nextZoom: number,
  anchorX?: number,
  anchorY?: number
): MapViewBox {
  const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
  const nextW = MAP_W / clampedZoom;
  const nextH = MAP_H / clampedZoom;

  const ax = anchorX ?? current.x + current.w / 2;
  const ay = anchorY ?? current.y + current.h / 2;

  const ratioX = current.w > 0 ? (ax - current.x) / current.w : 0.5;
  const ratioY = current.h > 0 ? (ay - current.y) / current.h : 0.5;

  return clampViewBox({
    x: ax - ratioX * nextW,
    y: ay - ratioY * nextH,
    w: nextW,
    h: nextH,
  });
}

/**
 * Builds a true spherical Great Circle geodesic path between two lat/lng coordinates.
 */
export function buildGeodesicArcPath(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): string {
  const line: GeoPermissibleObjects = {
    type: 'LineString',
    coordinates: [
      [fromLng, fromLat],
      [toLng, toLat],
    ],
  };
  return worldPathGenerator(line) ?? '';
}

/**
 * Finds the Natural Earth country polygon containing (lat, lng).
 * Uses a tiny coastal nudge fallback so harbor/island landmarks (e.g. Statue of Liberty,
 * Sydney Opera House) still match their country accurately.
 */
export function findCountryAtCoord(lat: number, lng: number): CountryShape | null {
  const { countries } = getWorldMapData();
  const offsets: Array<[number, number]> = [
    [0, 0],
    [0.2, 0],
    [-0.2, 0],
    [0, 0.2],
    [0, -0.2],
    [0.45, 0],
    [-0.45, 0],
    [0, 0.45],
    [0, -0.45],
    [-0.5, 0.3],
    [0.5, -0.3],
  ];

  for (const [dLng, dLat] of offsets) {
    const testCoord: [number, number] = [lng + dLng, lat + dLat];
    for (const country of countries) {
      if (geoContains(country.feature, testCoord)) {
        return country;
      }
    }
  }
  return null;
}
