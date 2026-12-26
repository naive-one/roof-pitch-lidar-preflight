# roof-pitch-lidar-preflight

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-naive-one-roof-pitch-lidar-preflight-5ebe1a11/badge.svg)](https://www.tensorblock.co/mcp/servers/github-naive-one-roof-pitch-lidar-preflight-5ebe1a11)

Zero-dependency Node.js CLI and stdio **MCP Server** for verifying **USGS 3DEP LiDAR roof pitch fitting** (`EPSG:3857` `cos(latitude)` scale correction), **roof pitch multipliers**, **contractor material BOMs**, and **AutoCAD R12 DXF** roof takeoff files.

Companion open-source utility for **[Roof Measurement Tool](https://roofmeasurementtool.com/)** (`roofmeasurementtool.com`) — a US satellite roof measurement and USGS 3DEP LiDAR takeoff workbench with zero-subscription white-label contractor reports.

## Features

- **EPSG:3857 `cos(lat)` Plane Fitting (`fit_lidar_roof_plane`)**: Eliminates the 20–30% mid-latitude Web Mercator slope distortion when fitting 3D roof planes on public USGS 3DEP EPT point clouds.
- **Pitch Multipliers (`convert_roof_pitch`)**: Exact `X/12` ↔ degrees ↔ percent ↔ sloped-area multiplier conversions (`1/12` to `18/12`).
- **Contractor Material BOM (`estimate_roof_bom`)**: Waste-adjusted roofing squares, architectural shingle bundles (`3/sq`), synthetic underlayment rolls, starter strip, ridge cap, and `1.10×` overlapped drip edge.
- **AutoCAD R12 DXF Preflight (`preflight_roof_dxf`)**: Verifies `HEADER`/`ENTITIES`/`EOF` integrity, `$INSUNITS=2` (US feet), and takeoff edge layers.
- **Stdio MCP Server (`bin/mcp-server.mjs`)**: Ready for Claude Desktop, Cursor, and MCP registries with zero runtime dependencies.

## Quick Start

```bash
git clone https://github.com/naive-one/roof-pitch-lidar-preflight.git
cd roof-pitch-lidar-preflight
node --test

# Convert 6/12 pitch
node bin/cli.mjs pitch 6

# Estimate hip roof BOM for a 2,200 sq ft planar footprint
node bin/cli.mjs bom --area 2200 --pitch 6 --complexity hip --eave 130 --rake 50 --ridge 42 --hip 68
```

## Live Web Tools & Documentation

- **Satellite & USGS LiDAR Workbench**: [Roof Measurement Tool](https://roofmeasurementtool.com/)
- **Roof Area & Squares Guide**: [Roof Area Calculator](https://roofmeasurementtool.com/roof-area-calculator)
- **Roof Pitch & Slope Guide**: [Roof Pitch Calculator](https://roofmeasurementtool.com/roof-pitch-calculator)
- **White-Label Contractor Deliverables**: [Roof Takeoff Report (PDF + DXF + CSV)](https://roofmeasurementtool.com/roof-takeoff-report)
- **Metal Roof Panel & Waste Guide**: [Metal Roof Calculator (Standing Seam & PBR)](https://roofmeasurementtool.com/metal-roof-calculator)
- **Remote Aerial Reports & Vendor ROI**: [Aerial Roof Measurement Reports](https://roofmeasurementtool.com/aerial-roof-measurement)
- **Low-Slope TPO/EPDM & 1/4":12" Drainage**: [Flat Roof Calculator](https://roofmeasurementtool.com/flat-roof-calculator)
- **One-Time Pricing (No Subscriptions)**: [Roof Measurement Tool Pricing](https://roofmeasurementtool.com/pricing)
- **GitHub Pages Docs**: [naive-one.github.io/roof-pitch-lidar-preflight](https://naive-one.github.io/roof-pitch-lidar-preflight/)
- **Read the Docs Mirror**: [roof-pitch-lidar-preflight.readthedocs.io](https://roof-pitch-lidar-preflight.readthedocs.io/en/latest/)
- **Engineering Blog (Blogger)**: [How USGS 3DEP LiDAR & EPSG:3857 Scale Math Measure Roof Pitch Accurately Online](https://roofmeasurementtool.blogspot.com/2026/12/how-usgs-3dep-lidar-epsg3857-scale-math.html)
- **Product Profile (Indie Hackers)**: [Roof Measurement Tool on Indie Hackers](https://www.indiehackers.com/product/roof-measurement-tool)
- **Developer Launch (DevHunt)**: [Roof Measurement Tool on DevHunt](https://devhunt.org/tool/roof-measurement-tool)
- **Engineering Cheat Sheet**: [US Satellite & USGS 3DEP LiDAR Reference (Telegraph)](https://telegra.ph/US-Satellite--USGS-3DEP-LiDAR-Roof-Measurement-Reference-Pitch-Math-Scale-Correction--BOM-12-25)

- **MCP Servers Directory (mcpservers.org)**: [Roof Pitch & LiDAR Preflight on mcpservers.org](https://mcpservers.org/servers/naive-one/roof-pitch-lidar-preflight)
- **Glama MCP Directory**: [Roof Pitch & LiDAR Preflight on Glama](https://glama.ai/mcp/servers/naive-one/roof-pitch-lidar-preflight)
- **Engineering Field Math (Mataroa)**: [US Roof Takeoff Field Math: EPSG:3857 Scale Correction, Standing Seam Metal Panels & 1/4:12 Flat Roof Drainage](https://roofmeasurementtool.mataroa.blog/blog/us-roof-takeoff-field-math-epsg3857-scale-correction-standing-seam-metal-panels-and-1412-flat-roof-drainage/)

## License

MIT
