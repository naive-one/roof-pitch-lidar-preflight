# Stdio MCP Server & CLI Reference

`roof-pitch-lidar-preflight` ships a zero-dependency JSON-RPC 2.0 stdio MCP server (`bin/mcp-server.mjs`) that works directly with Claude Desktop, Cursor, and other MCP hosts.

## MCP Configuration

```json
{
  "mcpServers": {
    "roof-pitch-lidar-preflight": {
      "command": "node",
      "args": ["/path/to/roof-pitch-lidar-preflight/bin/mcp-server.mjs"]
    }
  }
}
```

## Available Tools

| Tool | Purpose |
| :--- | :--- |
| `convert_roof_pitch` | Convert `X/12` pitch into degrees, percent slope, and sloped-area multiplier |
| `fit_lidar_roof_plane` | Least-squares 3D roof plane fit with EPSG:3857 `cos(lat)` correction and RMSE |
| `estimate_roof_bom` | Compute gross roofing squares, shingle bundles, underlayment, starter, ridge cap, and `1.10×` drip edge |
| `preflight_roof_dxf` | Validate ASCII R12 DXF structure, `$INSUNITS=2` (US feet), and CAD layers |

Built alongside **[Roof Measurement Tool](https://roofmeasurementtool.com/)** (`https://roofmeasurementtool.com/`).
