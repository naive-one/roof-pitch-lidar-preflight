#!/usr/bin/env node
/**
 * Zero-dependency JSON-RPC 2.0 stdio MCP Server for Roof Pitch, LiDAR Plane Fitting,
 * Contractor BOM Estimation, and AutoCAD R12 DXF Preflight.
 */
import readline from 'node:readline';
import { convertPitch, estimateRoofBom, fitLidarRoofPlane, preflightRoofDxf } from '../src/roof-math.mjs';

const SERVER_INFO = {
  name: 'roof-pitch-lidar-preflight',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'convert_roof_pitch',
    description: 'Convert roof pitch (X/12) into degrees, percent slope, and sloped-area multiplier.',
    inputSchema: {
      type: 'object',
      properties: {
        risePer12: { type: 'number', description: 'Vertical rise in inches per 12 inches of horizontal run (0–36).' },
      },
      required: ['risePer12'],
    },
  },
  {
    name: 'fit_lidar_roof_plane',
    description: 'Fit a 3D roof plane over EPSG:3857 USGS 3DEP LiDAR points with cos(latitude) horizontal correction.',
    inputSchema: {
      type: 'object',
      properties: {
        latitudeDeg: { type: 'number', description: 'Property latitude in decimal degrees (e.g. 32.78 for Dallas, TX).' },
        points: {
          type: 'array',
          items: {
            type: 'object',
            properties: { x: { type: 'number' }, y: { type: 'number' }, z: { type: 'number' } },
            required: ['x', 'y', 'z'],
          },
        },
      },
      required: ['latitudeDeg', 'points'],
    },
  },
  {
    name: 'estimate_roof_bom',
    description: 'Calculate sloped area, waste-adjusted roofing squares, shingle bundles, underlayment rolls, and drip edge pieces.',
    inputSchema: {
      type: 'object',
      properties: {
        planarAreaSqFt: { type: 'number' },
        risePer12: { type: 'number' },
        complexity: { type: 'string', enum: ['gable', 'hip', 'complex'] },
        eaveLf: { type: 'number' },
        rakeLf: { type: 'number' },
        ridgeLf: { type: 'number' },
        hipLf: { type: 'number' },
        valleyLf: { type: 'number' },
      },
      required: ['planarAreaSqFt', 'risePer12'],
    },
  },
  {
    name: 'preflight_roof_dxf',
    description: 'Verify an AutoCAD R12 DXF takeoff file for HEADER/ENTITIES/EOF structure, $INSUNITS=2 (feet), and roof layers.',
    inputSchema: {
      type: 'object',
      properties: {
        dxfText: { type: 'string', description: 'Raw ASCII DXF content to preflight.' },
      },
      required: ['dxfText'],
    },
  },
];

function writeMsg(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function handleRequest(req) {
  const { id, method, params = {} } = req;
  if (method === 'initialize') {
    return writeMsg({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    });
  }
  if (method === 'notifications/initialized') return;
  if (method === 'tools/list') {
    return writeMsg({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    try {
      const { name, arguments: toolArgs = {} } = params;
      let output;
      if (name === 'convert_roof_pitch') output = convertPitch(toolArgs.risePer12);
      else if (name === 'fit_lidar_roof_plane') output = fitLidarRoofPlane(toolArgs.points, toolArgs.latitudeDeg);
      else if (name === 'estimate_roof_bom') output = estimateRoofBom(toolArgs);
      else if (name === 'preflight_roof_dxf') output = preflightRoofDxf(toolArgs.dxfText);
      else throw new Error(`Unknown tool: ${name}`);

      return writeMsg({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: JSON.stringify(output, null, 2) }] },
      });
    } catch (err) {
      return writeMsg({
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: err.message }] },
      });
    }
  }
  if (id !== undefined) {
    writeMsg({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handleRequest(JSON.parse(trimmed));
  } catch (err) {
    writeMsg({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } });
  }
});
