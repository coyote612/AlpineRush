# Alpine Rush — Park City | v0.2 Simulation Edition

Original ski racing game using an elevation grid from Park City, Utah. Style D: cool, clean, semi-realistic sports rendering. Not affiliated with Park City Mountain; not a navigation or training simulator.

## Deploy to GitHub Pages
1. Extract this ZIP and upload all extracted files to the publishing directory of your GitHub repository. If you have v0.1, replace matching files and add the new ones.
2. Settings → Pages → Deploy from a branch → main → / (root), or use your existing publishing folder.
3. Open the published HTTPS URL. For local use, run `python3 -m http.server 8000` from the extracted folder, then visit http://localhost:8000. Do not open index.html directly through file:// because JSON and WASM fetches may be blocked.
4. No build workflow, API key, backend or extra dependencies are required. Babylon.js 9.40.0 and Havok 1.3.14 are bundled. Network connectivity is required for fresh model weather, but not for graphics or simulation.

## Race controls
- Arrow Left / Right or A / D: edge the skis, carve, and transfer weight. Release to realign gradually.
- Arrow Up or W: tuck to reduce aerodynamic drag; hold at low speeds to pole-push.
- Arrow Down or S: brake using snow-dependent grip.
- C / Camera: chase, first-person, wide. Escape / Pause: pause and resume.
- Mobile: hold directional and tuck/brake controls; multiple touches supported.
- Select racer 27 (red/charcoal) or 38 (blue/white) before starting. Both share the same underlying physics.
- Clear 18 original racing gates. A missed gate adds 3 seconds; a hard edge-of-course impact adds 5 seconds.
- The HUD displays estimated edge angle, remaining grip and lateral slip (m/s). When the grip meter drops, release the edge or brake.

## New in 0.2
- Original procedural 3D racers with individual legs, knee guards, boots, curved skis, poles, helmet, mirrored goggles, bib numbers and interchangeable colorways.
- Live articulation: lean, tuck, asymmetric knee flex, arm position, ski edging and weight transfer visualization.
- Style D lighting with sky gradient, procedural snow grain/corduroy, detailed spruce models, distant illustrative mountain skyline, richer flag geometry and performance-conscious mesh batching.
- Deterministic 120 Hz arcade-simulation dynamics: horizontal gravity projected from two-axis slope gradient, speed-dependent ski sidecut, lateral grip/edge loading, skidding, snow drag, aerodynamic tuck, snow-specific braking, deterministic gusts and boundary recovery.
- Groomed, soft, powder, wet and icy handling. Custom presets for groomed, powder, ice and storm. Live weather can also infer soft/wet conditions.
- Per-snow-type local personal bests separate from v0.1 records. Weather and racer selection are locked while paused. Conditions are fixed at race start.
- Havok static terrain and dynamic snow-impact collision particles; skier movement is purpose-built numerical dynamics, not a full biomechanical rigid-body model.
- Three camera views, synthesized gate/crash sounds, snow spray, keyboard/touch input, pause on hidden tab.

## Terrain & weather
493 Copernicus DEM GLO-90 elevation samples, rotated 17×29 grid from Dec 21, 2026, original 1.37 km course. The terrain is smoothed/interpolated for playability; the distant skyline is procedural scenery beyond the measured data. This is not a replica of any named real trail. Real USGS high-resolution geographic terrain is a future enhancement.

Elevation: Open-Meteo Elevation API, https://open-meteo.com/en/docs/elevation-api; Copernicus DEM GLO-90 2021, https://doi.org/10.5270/ESA-c5d3d65. Data modified. Weather: Open-Meteo https://open-meteo.com/en/docs, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Free API is for noncommercial use. A representative mountain model grid point is used, not actual groomer reports or on-piste readings. Recent snowfall is summed across 24 completed model hours. Surface type and grip are approximated, not measured. Weather refreshes every 15 minutes without changing an in-progress race. If unavailable, cached conditions up to 3 hours old or explicitly labeled demo conditions are used.

## Tests
Run `node simulation.test.js` optionally to check grip, steering symmetry, snow drag, tucking, braking, stall push, collision recovery and finite integration. Node is not needed to serve or play the game. See source modules: simulation.js (physics), racer.js (original articulated model), game.js (scene, input, UI and weather).
 
Racers, terrain dressing and scenery use procedural original assets rather than finished textured Blender models. Mobile GPU performance and actual iPhone Safari still require device testing. If Havok is unsupported the custom simulation remains available; Havok requires WebAssembly SIMD.

Bundled Babylon.js Apache 2.0 and Havok MIT licenses included.
