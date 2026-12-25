# Roof Pitch & USGS 3DEP LiDAR Preflight

`roof-pitch-lidar-preflight` is a zero-dependency Node.js CLI and stdio MCP server for verifying the geometry behind satellite and public-domain LiDAR roof measurements.

It is the companion open-source engineering library for **[Roof Measurement Tool](https://roofmeasurementtool.com/)** (`roofmeasurementtool.com`), a US satellite roof measurement and USGS 3DEP LiDAR takeoff workbench built for contractors and homeowners.

## What This Library Verifies

1. **EPSG:3857 `cos(latitude)` Pitch Correction** — Restores true physical horizontal meters from Web Mercator Entwine Point Tiles (EPT) before 3D plane fitting. Try the interactive workflow on the [Roof Pitch & Slope Calculator](https://roofmeasurementtool.com/roof-pitch-calculator).
2. **Planar-to-Sloped Area Multipliers & Squares** — Computes exact roof area multipliers from `1/12` through `18/12` plus waste-adjusted roofing squares. Compare interactively with the [Roof Area & Squares Calculator](https://roofmeasurementtool.com/roof-area-calculator).
3. **Contractor Material BOM & AutoCAD R12 DXF Preflight** — Calculates shingle bundles, synthetic underlayment rolls, ridge cap, starter strip, `1.10×` overlapped drip edge, and validates `$INSUNITS=2` (US feet) DXF layer structure for [White-Label Contractor Roof Takeoff Reports](https://roofmeasurementtool.com/roof-takeoff-report).

## Quick Install & Run

```bash
git clone https://github.com/naive-one/roof-pitch-lidar-preflight.git
cd roof-pitch-lidar-preflight
node --test

# Pitch conversion
node bin/cli.mjs pitch 6

# Contractor material BOM
node bin/cli.mjs bom --area 2200 --pitch 6 --complexity hip --eave 130 --rake 50 --ridge 42 --hip 68
```

## Documentation Mirrors & Reference Links

- **Live US Satellite & LiDAR Workbench**: [Roof Measurement Tool](https://roofmeasurementtool.com/)
- **One-Time Pricing (No Subscriptions)**: [Roof Measurement Tool Pricing](https://roofmeasurementtool.com/pricing)
- **GitHub Repository**: [naive-one/roof-pitch-lidar-preflight](https://github.com/naive-one/roof-pitch-lidar-preflight)
- **Engineering Blog (Blogger)**: [How USGS 3DEP LiDAR & EPSG:3857 Scale Math Measure Roof Pitch Accurately Online](https://roofmeasurementtool.blogspot.com/2026/12/how-usgs-3dep-lidar-epsg3857-scale-math.html)
- **Product Profile (Indie Hackers)**: [Roof Measurement Tool on Indie Hackers](https://www.indiehackers.com/product/roof-measurement-tool)
- **Developer Launch (DevHunt)**: [Roof Measurement Tool on DevHunt](https://devhunt.org/tool/roof-measurement-tool)
- **Quick Formula Cheat Sheet**: [US Satellite & USGS 3DEP LiDAR Roof Measurement Reference (Telegraph)](https://telegra.ph/US-Satellite--USGS-3DEP-LiDAR-Roof-Measurement-Reference-Pitch-Math-Scale-Correction--BOM-12-25)
