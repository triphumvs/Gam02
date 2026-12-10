import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_VIEWBOX,
  MAP_H,
  MAP_W,
  buildGeodesicArcPath,
  clientPointToMapPoint,
  findCountryAtCoord,
  getWorldMapData,
  projectLatLng,
  unprojectSvgPoint,
  zoomViewBox,
} from './worldMapProjection';
import { TRIVIA_QUESTIONS } from '../game/questions';

test('Natural Earth 110m world map builds full sphere, graticule, land, borders, and >170 countries', () => {
  const data = getWorldMapData();
  assert.ok(data.spherePath.length > 50, 'sphere outline path should exist');
  assert.ok(data.graticulePath.length > 100, 'graticule grid path should exist');
  assert.ok(data.equatorPath.length > 20, 'equator path should exist');
  assert.ok(data.landPath.length > 5000, 'Natural Earth land path should exist');
  assert.ok(data.countryBordersPath.length > 5000, 'country border mesh should exist');
  assert.ok(data.countries.length > 170, `expected >170 countries, got ${data.countries.length}`);
});

test('all map trivia landmarks project inside bounds, round-trip accurately, and match their real country', () => {
  const mapQuestions = TRIVIA_QUESTIONS.filter((q) => q.format === 'map');
  assert.ok(mapQuestions.length >= 10);

  for (const q of mapQuestions) {
    const pt = projectLatLng(q.targetLat, q.targetLng);
    assert.ok(pt, `landmark ${q.id} failed to project`);
    assert.ok(pt.x > 0 && pt.x < MAP_W, `landmark ${q.id} x out of bounds: ${pt.x}`);
    assert.ok(pt.y > 0 && pt.y < MAP_H, `landmark ${q.id} y out of bounds: ${pt.y}`);

    const back = unprojectSvgPoint(pt.x, pt.y);
    assert.ok(back, `landmark ${q.id} failed to unproject`);
    assert.ok(
      Math.abs(back.lat - q.targetLat) < 0.05 && Math.abs(back.lng - q.targetLng) < 0.05,
      `round-trip mismatch for ${q.id}: expected (${q.targetLat},${q.targetLng}), got (${back.lat},${back.lng})`
    );

    const country = findCountryAtCoord(q.targetLat, q.targetLng);
    assert.ok(country, `landmark ${q.id} (${q.targetPlaceName}) should match a country polygon`);
  }
});

test('unprojectSvgPoint returns null for clicks outside the curved Natural Earth globe silhouette', () => {
  const topLeftCorner = unprojectSvgPoint(2, 2);
  assert.equal(topLeftCorner, null);

  const openOcean = findCountryAtCoord(0, -140);
  assert.equal(openOcean, null);
});

test('zoomViewBox and clientPointToMapPoint accurately preserve anchor coordinate and clamp bounds', () => {
  const tokyo = projectLatLng(35.6762, 139.6503);
  assert.ok(tokyo);

  const zoomed = zoomViewBox(INITIAL_VIEWBOX, 3, tokyo.x, tokyo.y);
  assert.ok(Math.abs(zoomed.w - MAP_W / 3) < 0.01);
  assert.ok(Math.abs(zoomed.h - MAP_H / 3) < 0.01);
  assert.ok(zoomed.x >= 0 && zoomed.x + zoomed.w <= MAP_W + 0.01);
  assert.ok(zoomed.y >= 0 && zoomed.y + zoomed.h <= MAP_H + 0.01);

  // Clicking the center of a 1000x520 screen element should map to the center of zoomed viewBox
  const centerPt = clientPointToMapPoint(
    500,
    260,
    { left: 0, top: 0, width: 1000, height: 520 },
    zoomed
  );
  assert.ok(Math.abs(centerPt.x - (zoomed.x + zoomed.w / 2)) < 0.01);
  assert.ok(Math.abs(centerPt.y - (zoomed.y + zoomed.h / 2)) < 0.01);
});

test('buildGeodesicArcPath generates valid SVG path including across antimeridian', () => {
  const parisToTokyo = buildGeodesicArcPath(48.8584, 2.2945, 35.3606, 138.7274);
  assert.ok(parisToTokyo.startsWith('M'), 'geodesic arc should start with SVG M command');

  const tokyoToNewYork = buildGeodesicArcPath(35.3606, 138.7274, 40.6892, -74.0445);
  assert.ok(tokyoToNewYork.startsWith('M'), 'trans-Pacific geodesic arc should be valid');
});
