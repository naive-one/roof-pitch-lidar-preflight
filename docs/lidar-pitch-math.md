# USGS 3DEP LiDAR Pitch Fitting & EPSG:3857 Scale Math

## Why Raw Web Mercator Coordinates Underestimate Roof Pitch

Public-domain [USGS 3DEP](https://roofmeasurementtool.com/roof-pitch-calculator) Entwine Point Tiles (EPT) store horizontal coordinates `(X, Y)` in **EPSG:3857 (Web Mercator)** while vertical elevation `Z` is stored in true physical meters (NAVD88 / ellipsoidal).

Because EPSG:3857 stretches horizontal distances by a factor of `1 / cos(latitude)`:

```text
dx_true = (x - x_mean) * cos(latitude_rad)
dy_true = (y - y_mean) * cos(latitude_rad)
```

At `40° N` (for example Ohio, Pennsylvania, or Colorado), `cos(40°) ≈ 0.766`. Skipping the `cos(lat)` factor shrinks computed roof rise by roughly **23.4%**—turning a true `8/12` roof into a misleading `6.1/12` reading.

## ASPRS Class 6 Fallback Strategy

Some state USGS 3DEP point clouds omit ASPRS Class 6 (`Building`) classifications. When Class 6 returns are absent inside a building polygon:

1. Compute the 5th-percentile local ground height `P5` inside a buffered search envelope.
2. Keep points above `P5 + 2.2 m` while excluding ASPRS Class 2 (`Ground`) and Class 5 (`High Vegetation`).
3. Fit roof planes with `fitLidarRoofPlane(points, latitudeDeg)` to inspect residual RMSE.

For an interactive browser workbench that runs `laz-perf` WASM directly over public USGS 3DEP EPT tiles with editable building footprint vertices, visit **[Roof Measurement Tool](https://roofmeasurementtool.com/)** or the **[Roof Pitch & Slope Calculator](https://roofmeasurementtool.com/roof-pitch-calculator)**.
