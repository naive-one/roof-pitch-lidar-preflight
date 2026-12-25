/**
 * Deterministic engineering utilities for satellite & USGS 3DEP LiDAR roof takeoffs.
 * Zero external dependencies.
 */

const SQ_FT_PER_SQUARE = 100;
const BUNDLES_PER_SQUARE = 3;
const UNDERLAYMENT_SQ_FT_PER_ROLL = 400; // synthetic 4 ft x 100 ft roll (effective coverage)
const DRIP_EDGE_OVERLAP_FACTOR = 1.1;
const DRIP_EDGE_LENGTH_FT = 10;
const STARTER_FT_PER_BUNDLE = 105;
const RIDGE_CAP_FT_PER_BUNDLE = 25;

const WASTE_BY_COMPLEXITY = {
  gable: 0.1,
  hip: 0.15,
  complex: 0.18,
};

export function convertPitch(risePer12) {
  const rise = Number(risePer12);
  if (!Number.isFinite(rise) || rise < 0 || rise > 36) {
    throw new RangeError('risePer12 must be a finite number between 0 and 36');
  }
  const slopeRatio = rise / 12;
  const multiplier = Math.sqrt(1 + slopeRatio * slopeRatio);
  const degrees = (Math.atan(slopeRatio) * 180) / Math.PI;
  const percent = slopeRatio * 100;
  return {
    pitchLabel: `${Number(rise.toFixed(2))}/12`,
    risePer12: Number(rise.toFixed(3)),
    degrees: Number(degrees.toFixed(2)),
    percent: Number(percent.toFixed(2)),
    multiplier: Number(multiplier.toFixed(4)),
  };
}

/**
 * Computes planar area in square units using the Shoelace formula.
 * @param {Array<[number, number]>} vertices
 */
export function polygonArea(vertices) {
  if (!Array.isArray(vertices) || vertices.length < 3) {
    throw new RangeError('polygonArea requires at least 3 [x, y] vertices');
  }
  let sum = 0;
  for (let i = 0; i < vertices.length; i++) {
    const [x1, y1] = vertices[i];
    const [x2, y2] = vertices[(i + 1) % vertices.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

/**
 * Fits a least-squares roof plane z = a*x + b*y + c over EPSG:3857 LiDAR points,
 * applying cos(latitude) horizontal scale correction so slope matches true physical meters.
 * @param {Array<{x: number, y: number, z: number}>} points
 * @param {number} latitudeDeg
 */
export function fitLidarRoofPlane(points, latitudeDeg) {
  if (!Array.isArray(points) || points.length < 3) {
    throw new RangeError('fitLidarRoofPlane requires at least 3 {x, y, z} points');
  }
  const lat = Number(latitudeDeg);
  if (!Number.isFinite(lat) || lat <= -85 || lat >= 85) {
    throw new RangeError('latitudeDeg must be between -85 and 85');
  }
  const cosLat = Math.cos((lat * Math.PI) / 180);

  let mx = 0;
  let my = 0;
  let mz = 0;
  for (const p of points) {
    mx += p.x;
    my += p.y;
    mz += p.z;
  }
  mx /= points.length;
  my /= points.length;
  mz /= points.length;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  let sxz = 0;
  let syz = 0;
  for (const p of points) {
    const dx = (p.x - mx) * cosLat;
    const dy = (p.y - my) * cosLat;
    const dz = p.z - mz;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
    sxz += dx * dz;
    syz += dy * dz;
  }

  const det = sxx * syy - sxy * sxy;
  if (Math.abs(det) < 1e-12) {
    throw new Error('Points are collinear in X/Y; cannot fit a unique roof plane');
  }
  const a = (syy * sxz - sxy * syz) / det;
  const b = (sxx * syz - sxy * sxz) / det;
  const slopeRatio = Math.hypot(a, b);
  const risePer12 = slopeRatio * 12;

  let sqErr = 0;
  for (const p of points) {
    const dx = (p.x - mx) * cosLat;
    const dy = (p.y - my) * cosLat;
    const pred = mz + a * dx + b * dy;
    const err = p.z - pred;
    sqErr += err * err;
  }
  const rmseMeters = Math.sqrt(sqErr / points.length);
  const pitch = convertPitch(risePer12);

  return {
    pointCount: points.length,
    latitudeDeg: lat,
    cosLatScale: Number(cosLat.toFixed(6)),
    gradient: { dzdx: Number(a.toFixed(5)), dzdy: Number(b.toFixed(5)) },
    rmseMeters: Number(rmseMeters.toFixed(4)),
    ...pitch,
  };
}

/**
 * Estimates waste-adjusted roofing squares and contractor material BOM.
 */
export function estimateRoofBom({
  planarAreaSqFt,
  risePer12,
  complexity = 'hip',
  wasteOverridePct = null,
  eaveLf = 0,
  rakeLf = 0,
  ridgeLf = 0,
  hipLf = 0,
  valleyLf = 0,
}) {
  const planar = Number(planarAreaSqFt);
  if (!Number.isFinite(planar) || planar <= 0) {
    throw new RangeError('planarAreaSqFt must be a positive number');
  }
  const pitch = convertPitch(risePer12);
  const wasteFraction =
    wasteOverridePct != null
      ? Number(wasteOverridePct) / 100
      : (WASTE_BY_COMPLEXITY[complexity] ?? WASTE_BY_COMPLEXITY.hip);

  const slopedAreaSqFt = planar * pitch.multiplier;
  const netSquares = slopedAreaSqFt / SQ_FT_PER_SQUARE;
  const grossAreaSqFt = slopedAreaSqFt * (1 + wasteFraction);
  const grossSquares = grossAreaSqFt / SQ_FT_PER_SQUARE;

  const shingleBundles = Math.ceil(grossSquares * BUNDLES_PER_SQUARE);
  const underlaymentRolls = Math.ceil(grossAreaSqFt / UNDERLAYMENT_SQ_FT_PER_ROLL);
  const perimeterEaveRakeLf = Number(eaveLf) + Number(rakeLf);
  const dripEdgePieces10Ft =
    perimeterEaveRakeLf > 0
      ? Math.ceil((perimeterEaveRakeLf * DRIP_EDGE_OVERLAP_FACTOR) / DRIP_EDGE_LENGTH_FT)
      : 0;
  const starterBundles =
    Number(eaveLf) > 0 ? Math.ceil((Number(eaveLf) * 1.05) / STARTER_FT_PER_BUNDLE) : 0;
  const ridgeHipLf = Number(ridgeLf) + Number(hipLf);
  const ridgeCapBundles =
    ridgeHipLf > 0 ? Math.ceil((ridgeHipLf * 1.05) / RIDGE_CAP_FT_PER_BUNDLE) : 0;

  return {
    pitch: pitch.pitchLabel,
    pitchMultiplier: pitch.multiplier,
    planarAreaSqFt: Number(planar.toFixed(1)),
    slopedAreaSqFt: Number(slopedAreaSqFt.toFixed(1)),
    wastePct: Number((wasteFraction * 100).toFixed(1)),
    netSquares: Number(netSquares.toFixed(2)),
    grossSquares: Number(grossSquares.toFixed(2)),
    materials: {
      shingleBundles,
      underlaymentRolls,
      dripEdgePieces10Ft,
      starterBundles,
      ridgeCapBundles,
      valleyFlashingLf: Number((Number(valleyLf) * 1.05).toFixed(1)),
    },
  };
}

/**
 * Preflights an AutoCAD R12 DXF string for US contractor roof takeoff readiness.
 */
export function preflightRoofDxf(dxfText) {
  const text = String(dxfText ?? '');
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const hasHeader = lines.includes('HEADER');
  const hasEntities = lines.includes('ENTITIES');
  const hasEof = lines.includes('EOF');

  let insunits = null;
  for (let i = 0; i < lines.length - 2; i++) {
    if (lines[i] === '$INSUNITS' && lines[i + 1] === '70') {
      insunits = Number(lines[i + 2]);
      break;
    }
  }

  const foundLayers = new Set();
  for (let i = 0; i < lines.length - 1; i++) {
    if (lines[i] === '8' && lines[i + 1]) {
      foundLayers.add(lines[i + 1]);
    }
  }

  const warnings = [];
  if (!hasHeader) warnings.push('Missing HEADER section');
  if (!hasEntities) warnings.push('Missing ENTITIES section');
  if (!hasEof) warnings.push('Missing EOF sentinel');
  if (insunits !== 2) warnings.push(`Expected $INSUNITS=2 (US feet), found ${insunits ?? 'none'}`);
  if (foundLayers.size === 0) warnings.push('No CAD entity layers (group code 8) detected');

  return {
    valid: warnings.length === 0,
    insunits,
    unitsLabel: insunits === 2 ? 'feet' : insunits === 1 ? 'inches' : insunits === 6 ? 'meters' : 'unknown',
    layers: [...foundLayers].sort(),
    warnings,
  };
}
