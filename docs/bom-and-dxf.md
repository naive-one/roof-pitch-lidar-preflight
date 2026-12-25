# Contractor Material BOM & AutoCAD R12 DXF Preflight

## Sloped Area & Waste-Adjusted Squares

Given a horizontal planar footprint area measured from satellite imagery:

```text
pitch_multiplier = sqrt(1 + (rise / 12)^2)
sloped_area_sqft = planar_area_sqft * pitch_multiplier
gross_squares    = (sloped_area_sqft * (1 + waste_pct)) / 100
```

| Roof Complexity | Recommended Waste | Typical Features |
| :--- | :---: | :--- |
| Simple Gable | `10%` | Two main planes, straight ridge, no valleys |
| Hip Roof | `15%` | Four sloped planes, angled hip cuts |
| Cut-Up / Multi-Valley | `18%–20%` | Dormers, L-notches, intersecting valleys |

Explore all `1/12`–`18/12` pitch multipliers interactively on the **[Roof Area & Squares Calculator](https://roofmeasurementtool.com/roof-area-calculator)**.

## Linear Material Formulas

- **Architectural Shingles**: `ceil(gross_squares * 3)` bundles
- **Synthetic Underlayment**: `ceil(gross_area_sqft / 400)` rolls (4 ft × 100 ft effective coverage)
- **Drip Edge (10 ft pieces)**: `ceil((eave_lf + rake_lf) * 1.10 / 10)` — the `1.10×` factor covers required 2–3 inch end-lap splices
- **AutoCAD R12 DXF**: Verify `$INSUNITS = 2` (US feet) and explicit layers (`ROOF_OUTLINE`, `RIDGE`, `HIP`, `VALLEY`, `EAVE`, `RAKE`, `WALL_FLASHING`)

See a full 2-page sample deliverable on **[White-Label Contractor Roof Takeoff Report](https://roofmeasurementtool.com/roof-takeoff-report)** and zero-subscription packs on **[Roof Measurement Tool Pricing](https://roofmeasurementtool.com/pricing)**.
