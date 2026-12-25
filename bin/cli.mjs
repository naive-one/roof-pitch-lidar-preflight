#!/usr/bin/env node
import fs from 'node:fs';
import { convertPitch, estimateRoofBom, fitLidarRoofPlane, preflightRoofDxf } from '../src/roof-math.mjs';

const [cmd, ...args] = process.argv.slice(2);

function readFlag(name, fallback = undefined) {
  const idx = args.indexOf(`--${name}`);
  if (idx === -1 || idx + 1 >= args.length) return fallback;
  return args[idx + 1];
}

if (!cmd || cmd === '--help' || cmd === '-h') {
  console.log(`roof-preflight — USGS 3DEP LiDAR Roof Pitch, BOM & DXF Preflight CLI

Usage:
  roof-preflight pitch <risePer12>
  roof-preflight bom --area <sqFt> --pitch <risePer12> [--complexity gable|hip|complex] [--eave <lf>] [--rake <lf>] [--ridge <lf>] [--hip <lf>] [--valley <lf>]
  roof-preflight fit-plane --lat <deg> --points '[{"x":0,"y":0,"z":10},...]'
  roof-preflight dxf-check <path/to/file.dxf>

Companion CLI for https://roofmeasurementtool.com/`);
  process.exit(0);
}

try {
  if (cmd === 'pitch') {
    console.log(JSON.stringify(convertPitch(Number(args[0])), null, 2));
  } else if (cmd === 'bom') {
    const result = estimateRoofBom({
      planarAreaSqFt: Number(readFlag('area')),
      risePer12: Number(readFlag('pitch', 6)),
      complexity: readFlag('complexity', 'hip'),
      eaveLf: Number(readFlag('eave', 0)),
      rakeLf: Number(readFlag('rake', 0)),
      ridgeLf: Number(readFlag('ridge', 0)),
      hipLf: Number(readFlag('hip', 0)),
      valleyLf: Number(readFlag('valley', 0)),
    });
    console.log(JSON.stringify(result, null, 2));
  } else if (cmd === 'fit-plane') {
    const points = JSON.parse(readFlag('points', '[]'));
    const lat = Number(readFlag('lat'));
    console.log(JSON.stringify(fitLidarRoofPlane(points, lat), null, 2));
  } else if (cmd === 'dxf-check') {
    const content = fs.readFileSync(args[0], 'utf8');
    console.log(JSON.stringify(preflightRoofDxf(content), null, 2));
  } else {
    console.error(`Unknown command: ${cmd}`);
    process.exit(1);
  }
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
