# Alpine Rush — Park City | prototype 0.1

A browser-based original ski race over a smoothed and sampled real Park City mountain elevation grid. Unofficial fan project; not affiliated with Park City Mountain or a navigation tool.

## Deploy
1. Extract the ZIP.
2. Upload every file at the same level to the root of a GitHub repository (or the selected Pages publishing folder).
3. In GitHub, go to Settings → Pages → Deploy from a branch, select main and / (root), then save. Open the published Pages URL.
4. For local testing, run `python3 -m http.server 8000` in the extracted folder and visit http://localhost:8000. Do not double-click index.html: browser security can block local JSON/WASM fetches.

No build workflow, key, account or backend is required. The game uses bundled Babylon.js 9.40.0 and Havok 1.3.14. Live model weather requires internet. If unavailable, it uses recently cached conditions (up to 3 hours) or clearly labeled demo conditions. Havok initialization falls back to custom arcade physics if unsupported.

## Gameplay
- Arrow keys / WASD: left/right to steer; up to tuck; down to brake.
- Mobile: hold on-screen buttons; multiple touches for steering and tuck.
- C / Camera: chase, first-person, wide.
- Escape / Pause: pause and resume. The game also pauses on tab visibility changes.
- Clear all 18 gates. Miss: +3 sec; edge impact: +5 sec.
- Choose live weather, groomed/powder/ice/storm previews and four provisional lighting/art presets before racing.
- Personal best is stored locally across all modes (not a comparable official leaderboard).

## Terrain and weather
493 real Copernicus DEM GLO-90 elevation samples in a rotated 17×29 grid, acquired Dec 21, 2026; the 1.37 km fictional course is smoothed for playability. Width, course markers, trees, snow materials, and skier are procedural placeholders and are NOT surveyed trail features. The sampling script is included. Future work: replace with locally verified USGS 3DEP terrain and Blender assets.

Elevation source: Open-Meteo Elevation API, https://open-meteo.com/en/docs/elevation-api. Copernicus DEM GLO-90, 2021 release, https://doi.org/10.5270/ESA-c5d3d65. Data processed, interpolated and modified. Open-Meteo weather model data, https://open-meteo.com/en/docs, CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Free API for noncommercial use only. Weather sampled at a representative mountain location, not on-piste observations. Recent snow is summed from the prior 24 completed model hours; surface types are inferred. Actual skier movement is custom slope/drag/steering dynamics; Havok provides static terrain and dynamic impact particle collisions, not a full biomechanics simulation.

## Artwork
The current 3D objects are original procedural placeholders. Concept sheets provided in chat are inspiration; they are not finished production assets or part of this playable build.

## Licenses
Babylon.js Apache 2.0 and Havok MIT licenses included. See respective license files.
