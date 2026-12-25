import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { convertPitch, estimateRoofBom, fitLidarRoofPlane, polygonArea, preflightRoofDxf } from '../src/roof-math.mjs';

test('convertPitch computes exact multiplier and degrees for 6/12 and 12/12', () => {
  const p6 = convertPitch(6);
  assert.equal(p6.pitchLabel, '6/12');
  assert.equal(p6.multiplier, 1.118);
  assert.equal(p6.percent, 50);

  const p12 = convertPitch(12);
  assert.equal(p12.degrees, 45);
  assert.equal(p12.multiplier, 1.4142);
});

test('polygonArea computes accurate planar footprint area', () => {
  const area = polygonArea([[0, 0], [50, 0], [50, 40], [0, 40]]);
  assert.equal(area, 2000);
});

test('fitLidarRoofPlane applies EPSG:3857 cos(lat) correction to recover true 6/12 pitch', () => {
  const lat = 40;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  // True physical slope dz/dx = 0.5 (6/12). In EPSG:3857, dx_merc = dx_true / cos(lat).
  const pts = [
    { x: 0, y: 0, z: 10 },
    { x: 4 / cosLat, y: 0, z: 12 },
    { x: 0, y: 4 / cosLat, z: 10 },
    { x: 4 / cosLat, y: 4 / cosLat, z: 12 },
  ];
  const fit = fitLidarRoofPlane(pts, lat);
  assert.equal(fit.risePer12, 6);
  assert.equal(fit.rmseMeters, 0);
});

test('estimateRoofBom computes waste-adjusted squares, bundles, and 1.10x drip edge', () => {
  const bom = estimateRoofBom({
    planarAreaSqFt: 2000,
    risePer12: 6,
    complexity: 'hip',
    eaveLf: 120,
    rakeLf: 60,
    ridgeLf: 40,
    hipLf: 64,
  });
  assert.equal(bom.slopedAreaSqFt, 2236);
  assert.equal(bom.grossSquares, 25.71);
  assert.equal(bom.materials.shingleBundles, 78);
  assert.equal(bom.materials.dripEdgePieces10Ft, 20); // 180 * 1.10 / 10 = 19.8 -> 20
});

test('preflightRoofDxf validates R12 structure, $INSUNITS=2, and layers', () => {
  const sample = `0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n2\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nLINE\n8\nROOF_OUTLINE\n0\nENDSEC\n0\nEOF\n`;
  const check = preflightRoofDxf(sample);
  assert.equal(check.valid, true);
  assert.equal(check.unitsLabel, 'feet');
  assert.deepEqual(check.layers, ['ROOF_OUTLINE']);
});

test('stdio MCP server lists and executes convert_roof_pitch cleanly', () => {
  const input = [
    JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }),
    JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
    JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'convert_roof_pitch', arguments: { risePer12: 8 } } }),
  ].join('\n') + '\n';

  const out = execFileSync(process.execPath, ['bin/mcp-server.mjs'], { input, encoding: 'utf8' });
  const responses = out.trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(responses.length, 3);
  assert.equal(responses[1].result.tools.length, 4);
  const parsed = JSON.parse(responses[2].result.content[0].text);
  assert.equal(parsed.pitchLabel, '8/12');
  assert.equal(parsed.multiplier, 1.2019);
});
