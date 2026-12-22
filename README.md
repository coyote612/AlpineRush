# Alpine Rush — Park City | v1.3 Procedural Snow Edition

Original 3D browser skiing game. Enhanced semi-realistic sports graphics, selectable racers and simulation handling. Not affiliated with Park City Mountain and not a navigation or ski-training aid.

## GitHub Pages

1. Extract this ZIP. Upload ALL extracted files to the same publishing directory in your existing repository, replacing files with matching names. All files are in one flat directory. Do not upload the ZIP itself or an extra enclosing folder.
2. Continue using your existing GitHub Pages settings (main branch / root or your current publishing folder). No additional GitHub Actions workflow, build process, backend or API key is needed.
3. After Pages completes deployment, open https://coyote612.github.io/AlpineRush/?v=1.3 to bypass old HTML browser cache. Check that the HUD shows ALPINE RUSH / V1.3 and the starting-position selector is present.
4. For local testing, serve this directory with `python3 -m http.server 8000` and visit http://localhost:8000. Do not open index.html directly via file:// (JSON and WASM need HTTP).

Babylon.js 9.40.0 and Havok 1.3.14 are included; Internet access is needed for updated weather only. The bundled terrain and game run on static hosting.

## Summit routes

| Starting area | Mapped descent | Difficulty | Distance | Vertical drop |
| --- | --- | --- | ---: | ---: |
| Jupiter summit | Main Bowl | Expert | 443 m | 161 m |
| Jupiter summit | Silver Cliff | Expert | 511 m | 197 m |
| Jupiter Peak | 1st Bowl | Expert | 539 m | 236 m |
| Jupiter Peak | East Face | Expert | 555 m | 254 m |
| Jupiter Peak | Pioneer Ridge → Comstock | Expert overall | 1570 m | 339 m |
| Upper Bonanza area | Home Run (upper section) | Easy | 1054 m | 155 m |
| Upper Bonanza area | Parley's Park | Intermediate | 1925 m | 389 m |

Select the departure and trail from the grouped selector before racing. The overview includes 247 named downhill trail ways (individual segments may share names; includes neighboring mapped pistes), and highlights the selected route. The upper Bonanza departures are easier high-mountain alternatives, not the highest summit. The courses follow smoothed geographic centerlines of selected mapped trail segments, not every possible resort trail or complete official trail extents. Race gates, course width, terrain dressing and vegetation are original simulated approximations. The skier is confined to a guided race corridor, not free-roaming. Difficulty labels are mapped classifications, not current operational or safety guidance. Elevations/distances are estimates from the included geospatial data.

## New in v1.3 — Unified procedural snow

- Snow on the regional mountain, detailed terrain, race surface and starting chute now shares a weather-specific white/blue base. The race surface no longer loads the photographic JPGs. Fine, low-contrast generated color and micro-normal maps use repeating, mipmapped textures; distant terrain uses the same base without details.
- Groomed snow has approximately 16 cm corduroy ridges. They fade over the outer 3 m of the race course (scaled on the narrow chute). Edge vertex colors blend toward the surrounding terrain, and continuous artificial painted lines are removed; boundary poles and race gates remain in place. This is a visual change only; race-surface geometry and gate placement are unchanged.
- Powder and storm snow suppress the ridges, while ice has a blue-white tint and tighter directional specular highlights. A sparse procedural specular map approximates crystal glints. Brightened moderately sloped terrain and diffuse blue ambient illumination reduce the contrast between the race piste and the mountain; steep rock shading remains.
- Snow is implemented with a shared physically inspired Babylon StandardMaterial configuration rather than HDR/PBR, to retain the existing opaque depth-writing and mobile-compatible rendering approach. Balance/Ultra use the generated micro-normal and specular maps. Performance uses albedo and simplified directional lighting without those two maps. No external JPG/HDR (or other image) assets are required; those unused files are no longer included. Distant scenery uses the existing geometry and reduced detail.
- Weather-dependent ski track width/opacity and spray particle size/lifetime. The existing steering, friction, gate layout, scoring, records, touch controls and v1.1 menu remain unchanged.
- All files remain flat and relative for GitHub Pages. Old JPG/HDR assets may remain in the repository but are not referenced by this version.

Verification: JavaScript syntax, new snow profile/edge-mask checks, generated albedo pixel range (246–252 for groomed and powder), actual Babylon NullEngine material assignments, graphics quality switching and all existing simulation, gate, pose and touch tests passed. The local Chromium executable was unavailable, so visual rendering in a real browser, physical iPhone performance and the GitHub Pages deployment are not yet verified in this version.

## New in v1.2 — Flat deployment and snow texture recovery

- All files, including snow photographs, normal maps, the bundled engine, WASM, data, scripts and asset credits, are in one directory. Paths are relative to the game page, including when hosted in a GitHub Pages project subpath.
- Photographic snow textures are optional. A missing or invalid image is not assigned to the material; procedurally generated snow color and groomed corduroy remain available and an unavailable normal map is omitted. A bounded timeout prevents a slow texture request from blocking startup indefinitely.
- Graphics settings, all courses, race physics, camera views, mobile start screen and saved best times are unchanged.
- Upload every extracted file directly to the same existing GitHub Pages publishing directory. Old assets/ directories are no longer used and may be left in place or removed.

Verification: served from a project-style URL path with no subfolders inside the game directory. Desktop Chromium and Chromium iPhone 13 emulation loaded the root-level JPGs, JSON, JavaScript and Havok WASM, switched all five snow selections, and launched a race. A separate mobile test deliberately returned a missing color JPG and a corrupt normal JPG: all snow materials stayed opaque, the procedural powder texture was used, and the race rendered without a checkerboard or page errors. Physical iPhone Safari and the deployed GitHub site have not been verified for v1.2.

## New in v1.1 — Mobile start menu

- The start button remains visible in a fixed menu footer while course selection, weather, map, instructions and credits scroll independently when necessary. The menu respects mobile safe-area insets and adapts to landscape orientation.
- Graphics quality moved to a dedicated dialog opened by the Graphics button in the menu header. Performance, Balanced and Ultra retain their existing behavior and saved preference.
- Smaller screens may scroll to see the full trail map and instructions, but do not need to scroll to start a race. Race selection, touch controls, physics, terrain and existing personal bests are unchanged.
- Browser integration tests in Chromium mobile emulation verified the start button was on-screen and tappable at 320×480, 375×548, 390×664, 430×739, 667×320, 844×390 and 1024×768 CSS-pixel viewports. Graphics preference, selected racer and snow conditions, chute launch, pause and return to menu passed with no page errors. Physical iPhone Safari and GitHub Pages deployment have not been tested for this version.

## New in v1.0 — Camera visibility and solid snow

- Chase and wide cameras frame the skier directly and sample the terrain along the sight line to lift above intervening slopes. First person alone hides the racer meshes. The animation hierarchy remains active through camera changes; character bounds are updated as the suit deforms.
- Mountains, race piste and starting chute use opaque, two-sided, depth-writing diffuse/normal-map materials without horizon reflections or texture alpha. Icy conditions retain a small directional highlight. A separate sky rendering group draws the backdrop before the world depth pass, and the camera near clip plane is 0.75 m to improve depth precision.
- The skier uses opaque, simpler lit materials to avoid dependence on HDR/PBR shader paths on mobile GPUs. The detailed geometry, cloth normal map, race numbers, shadows and animations remain. This intentionally reduces image-based reflection/gloss; the HDR and ARM assets are retained in the package for future graphics experiments.
- Existing simulation and v0.8/0.9 personal bests are preserved.

Verification: desktop Chromium and Chromium iPhone 13 emulation rendered the red skier in chase and wide modes, hid the model in first person, then restored it in chase. Screenshot pixel checks verified red racer geometry in both third-person views. All four snow materials reported full opacity, enabled depth writing and no blending/reflection. A bright magenta test sphere under the race surface was fully occluded in both renderers. The Main Bowl, icy conditions, was used for this visual test. No page JavaScript errors. The existing pose, touch, 28 surface/course simulation and 115-gate geometry tests passed. The reported rendering failure was not reproduced on the user's actual hardware; physical Safari and live deployment remain unverified.

## New in v0.9 — Balance and HUD Edition

- Snow conditions selector: Live weather, Groomed, Powder, Icy, Storm. Weather is still used for the snow, visibility and dynamics, but the weather readout appears only in the race-selection/results menu.
- Source credits and the OpenStreetMap attribution link are in the menu, not on the gameplay HUD. Mobile pads now use the regular safe-area inset without the extra credits margin.
- Separate ski-ground alignment from upper-body balance. Hips and torso counter the ski bank, then lean toward the signed edge input. Independent ski support heights and ankle positions follow terrain and ski edging; the rendered root bank is capped at 0.30 rad (17.2°) to limit abrupt visual tilt on rough edges. Core friction, gravity and carving parameters are unchanged.
- The most recently activated steering direction wins if opposite keys or touches overlap. Releasing it returns to any still-held direction; releasing both centers the skis. Stationary touch or repeated keydown cannot steal priority.
- Existing v0.8 personal bests are preserved since the base simulation, gate layout and race start are unchanged.

Run `node racer-pose.test.js` and `node touch-controls.test.js` for direction, neutral balance, and opposing-input regression coverage.

## New in v0.8 — Race start and gate alignment

- Enter the starting chute. The skier remains stationary behind a modeled red-and-white release bar. Press TUCK (Up/W or the on-screen control) once to lift the bar over 0.42 simulated seconds. The race clock and gravity start after it clears; no automatic speed injection or low-speed pole push is used on the first 11 meters.
- A 45% (24.2-degree) downward grade launches the skier into a 20 m chute and merge. Steering is centered during the initial narrow section, and normal carving resumes during the merge. Triple-tap speed boosts are available after the chute.
- The first gate is 30 m (32.8 yd) along the course from the start; the last is 30 m before the finish. All 115 gates use level horizontal panels, vertical planted posts with individually fitted heights, and clearance over the reconstructed triangular snow surface. Paired flags can sit at different elevations on cross-slopes. The finish banners are also leveled and raised over the highest snow in their span.
- All 7 courses / 230 gate panels checked with the actual detailed terrain height and reconstructed piste mesh; minimum horizontal start-to-first-gate-center distance 30.09 m and sampled panel clearance about 0.75 m. Gravity speeds at 11 m were at least 8.35 m/s (18.7 mph) in 28 course/surface combinations, which all reached the finish in deterministic tests. Run `node race-layout.test.js` to reproduce.
- The chutes and gates are fictional race installations on the mapped Park City mountain, not surveyed race infrastructure. Records use a new v0.8 key because the race starts at rest.

## New in v0.7 — Realism Edition

- Rebuilt the red and blue racers using original shaped, continuous torso and flexible limb meshes with dynamically recomputed surface normals, anatomical proportions, a textured racing suit and bib, helmet, ski boots, poles and metallic ski edges. The model is generated at runtime; it is not a scanned or externally authored Blender/GLB character.
- Terrain rendering now uses a full regional mesh plus a seam-matched detail patch around the selected mapped course, with six subdivisions per 36–41 m regional cell (roughly 6–7 m mesh spacing). The underlying 401 × 401 USGS elevation grid is unchanged, with approximately 20–23 m geographical sample spacing. Subdivision uses interpolation; it does not increase the accuracy of the source survey. A new high-resolution USGS download was attempted but timed out. The simulation's existing terrain profile and all gameplay physics remain unchanged.
- Bundled photographic snow color, normal and packed material maps, procedural groomed corduroy, surface-dependent roughness, snow and ice reflections, and slope/elevation-based rock tones. Removed cartographic trail lines from the 3D view (the course map is unchanged).
- Added original varied spruce meshes using thin instances, elevation and slope limits, and clearance from mapped trails. Nearby trees use detailed irregular branches; distant trees use lower-polygon meshes. Forest placement is illustrative, not surveyed vegetation data.
- Local winter HDR environment lighting, PBR materials, ACES tone mapping, approximate time-of-day sun and sky/cloud shading, weather haze and falling snow. The HDR is used for lighting/reflection; the actual visible skyline remains the 3D Park City elevation terrain. Lighting time-of-day uses available weather timestamp and otherwise defaults to noon.
- Improved ski contact with local terrain, paired recent ski marks, directional spray, a closer chase camera and removed the overhead start gantry that could obscure the view.
- Graphics settings: Performance (default for touch devices), Balanced (desktop default), Ultra (higher render resolution and scene density). Graphics choice persists in browser storage. Adaptive render scaling remains active when FPS is low. These settings are quality/performance tradeoffs, not guaranteed frame rates. Existing iPhone touch controls, boost, pause options, seven routes, local race records and weather presets remain intact.

### Photographic asset credits

Local assets from [Poly Haven](https://polyhaven.com/) — public-domain CC0:
- [Snow 01](https://polyhaven.com/a/snow_01): photographic 1K diffuse, OpenGL normal and packed AO/roughness/metalness maps.
- [Snow Field (Pure Sky)](https://polyhaven.com/a/snow_field_puresky): 1K HDR environment.
- License: [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).

These credits describe historical source assets used in earlier versions. v1.3 generates snow without these image files, which are no longer bundled.

## New in v0.6 — Pause menu and triple-tap boost
- Pause menu now provides Resume race, Restart race, and Main menu. Resume preserves current race state; Restart clears the run and returns to the same summit with the same locked weather/racer; Main menu abandons the run, restores the course/racer/weather selectors, and stops the skier. Current selections remain as defaults and the player can select a different course.
- Rapidly tap TUCK three times (three short press-and-release cycles, within 900 ms from the first completed tap, each press at most 280 ms). On keyboard, tap W or the Up arrow three times. Holding TUCK continues the normal aerodynamic tuck; key repeat, cancelled touches, overlapping contacts and slides do not count as multiple taps.
- The boost adds up to 4.5 m/s (about 10 mph) along the current movement direction, capped at the existing 55 m/s maximum. The four-second cooldown is in race time and freezes while paused. A boost is not applied during braking or crash recovery. The HUD shows tap progress, activation and recharge time; a short sound and skier-relative message confirm a successful boost.
- Steering and touch controls remain independent. Restart or Main menu clears any partial tap sequence and cooldown. Personal bests from v0.4/v0.5 remain in browser storage, but v0.6 uses a separate leaderboard to keep times comparable now that the boost mechanic exists.

## New in v0.5 — iPhone browser controls
- Open the game in Safari on an iPhone. There is no app installation, permission prompt, or additional GitHub build required.
- Left thumb: hold LEFT or RIGHT to carve. Slide between the two buttons without lifting your thumb to change direction. The gap/outside the pad releases steering.
- Right thumb: hold TUCK to accelerate or BRAKE to slow down. Slide between the two buttons to switch. The two pads are independent and support simultaneous touches.
- A highlighted button shows its active input. Let go to release the action. Touches are tracked individually, and releasing one does not release the other.
- Larger control targets, iPhone safe-area spacing, dynamic Safari viewport sizing, and a reflowed HUD work in portrait and landscape. Landscape is recommended for a wider view of the trail. Camera and Pause targets are enlarged. Pinch/scroll gestures are suppressed in the play area while the course menu remains scrollable.
- Turning the phone between portrait and landscape during a race pauses the run and clears current inputs. Resume when ready. Browser blur, page hiding, and cancelled touches also clear inputs, preventing stuck steering.
- Desktop keyboard and mouse controls remain supported. Physics, terrain, sound effects, weather and personal-best records from v0.4 are unchanged.
- Optionally, Safari's Share → Add to Home Screen can provide a more app-like viewport; it is not required to play and does not add offline caching.

## New in v0.4
- Pause → Resume race or Restart race. Restart clears progress, elapsed time, gates, penalties and crash state; it preserves the selected racer, trail, camera and locked race weather. Personal bests in v0.8 are separated from previous versions because the starting sequence changes race timing.
- The course selection screen has a shaded-relief map derived from the existing USGS data, with course-detail and resort-overview views, north arrow, scale, and selected descent start/finish markers. Course detail is the default view.
- Gate notifications are projected below the skier in third-person cameras; first-person messages use the lower screen area. Positive and negative notifications have distinct colors.
- Original Web Audio ski-edge scrape changes with turn intensity, slip, velocity and snow surface. Going off-course produces a combined impact thud and snow burst. Audio begins after interaction and continuous turn audio stops when paused.
- Rolling start speed rises from 5.5 m/s (12 mph) to 10 m/s (22 mph), an approximately 82% increase. All other v0.3 snow profiles and the maximum speed are maintained.

## Controls and physics

- Left / Right or A / D: edge the skis and carve. Release to center ski edging gradually.
- Up or W: raise the start bar, then tuck to reduce aerodynamic drag; pole push at low speed outside the initial chute.
- Down or S: brake. C switches camera (chase, first-person, wide); Escape pauses. Touch controls support simultaneous inputs.
- Choose racer 27 (red/charcoal) or 38 (blue/white). Both use the same underlying simulation.
- Race gate count varies by route length. A missed gate adds 3 seconds; an off-course boundary exit adds 5 seconds, with a short recovery cooldown.
- HUD displays speed, time, gates, slope-dependent edge/grip/slip, route progress and current weather. Personal bests are separated by route and snow type.

The numerical simulation runs at a fixed 120 Hz with downhill gravity, lateral grip, sidecut, edge loading, skidding, wind, snow drag and braking. The v0.3 groomed profile has more glide (nominal friction .026 → .012), higher grip (.95 → 1.38), faster edge response (4.2 → 7.2), and reduced nominal sidecut radius (22 → 16 m). Aerodynamic drag is reduced. Top game speed is capped at 55 m/s (123 mph); this is a gameplay parameter, not a claim about realistic or safe ski speeds. Four manual weather presets and live model conditions affect handling. Havok provides static ground and dynamic impact particle collisions; skier dynamics remain a purpose-built numerical model, not full biomechanical physics.

## Map data and attribution

The included parkcity.json contains a regular 401 × 401 elevation grid (160,801 values, approximately 20–23 m sample spacing), resampled from a 650 × 650 USGS 3DEP elevation export on December 21, 2026. Elevation source: U.S. Geological Survey, 3D Elevation Program, National Map. https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer — USGS elevation data are public domain. The game surface optimizes the render mesh independently of the terrain sample density.

Trail centerlines: © OpenStreetMap contributors, https://www.openstreetmap.org/copyright. OSM trail data and the derived trail centerline database included in parkcity.json are licensed under the Open Database License 1.0 (ODbL), https://opendatacommons.org/licenses/odbl/1-0/. The trail subset is distributed with the game, including source way identifiers; coordinate conversion, interpolation and smoothing are described in build_terrain.py. Data extracted December 21, 2026 using the OpenStreetMap API. The generator can reproduce the data from the original GeoTIFF and OSM XML extracts with Python, Pillow, NumPy and SciPy; those are not required to run the game.

Weather: Open-Meteo https://open-meteo.com/en/docs, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Its free API is for noncommercial use. Model conditions are queried for the selected departure, not measured on the ski trail. Recent snowfall is summed across 24 completed model hours. Snow surface types are approximated. Weather refreshes every 15 minutes; it is fixed during the race. If live weather is unavailable, cached values up to three hours old or explicitly labeled demo weather will be used.

## Verification

Run `node touch-controls.test.js` for independent touch and keyboard input state tests, plus rapid-tap timing, long-hold rejection, overlapping touch rejection and cancellation. Run `node simulation.test.js` for deterministic physics and completion tests across seven routes and four surfaces (28 combinations). v0.7: Desktop Chromium loaded the bundled photographic assets, initialized Havok, rendered Main Bowl (groomed), completed gate crossings in controlled advancement, and verified graphics selection and pause/main menu. Chromium iPhone 13 emulation on Home Run (powder, blue racer) verified simultaneous steering and tuck, release, and advancement. The final desktop render was also inspected after adjusting the distant tree geometry. Software rendering was slow; actual iPhone/GPU FPS is not established. Live weather requests were intentionally blocked for controlled tests. The 28 route/surface simulation tests and touch/boost input tests pass.

v0.6: Chromium iPhone 13 emulation with real browser touch events verified three taps add 4.5 m/s, immediate repetition is blocked by the four-second cooldown, keyboard taps activate a second boost after cooldown, Resume preserves time, Restart clears progress and boost state, and Main menu restores enabled selectors and resets the run. No page JavaScript errors occurred.

v0.5: Chromium iPhone 13 mobile emulation (390×664 portrait and 844×390 landscape) with real browser touch-event dispatch verified simultaneous left/right pad touches, sliding between buttons, releasing an individual finger while keeping the other active, touch cancellation, keyboard coexistence, pause clearing controls, and orientation-change auto-pause. No page JavaScript errors occurred. Physical iPhone Safari, hardware-specific performance, and actual safe-area inset behavior were not tested.

v0.4: Desktop Chromium with Havok enabled verified both map views, the 10 m/s launch, pause/resume, restarting with progress and penalties reset, racer and weather selection preserved, hard-carve and off-course impact sound triggers, silence while paused, and the below-skier gate notification. Weather requests were deliberately blocked for fallback testing. Sound event generation was checked programmatically, not auditioned through physical speakers. Live weather availability, physical iPhone Safari and performance on all GPUs are not verified by that test. If Havok is unsupported, the custom skier dynamics remain available.

Babylon.js Apache 2.0 and Havok MIT licenses are included.

v0.8: Desktop Chromium verified waiting at zero speed, keyboard TUCK release, animated bar clearance before movement, gravity acceleration, gate clearing, pause/restart, and main menu reset. Chromium iPhone 13 emulation verified the actual touch TUCK tap launches from rest without a triple-tap boost. All automated geometry and simulation checks passed; physical iPhone Safari was not tested.

v0.9: Chromium iPhone 13 emulation confirmed the five selector labels, selected icy and storm weather profiles, weather and attribution visible only in the menu, unobstructed gameplay controls, release-bar launch, left-to-right leaning with simultaneous opposing touch inputs, recentering after release, and pause/main menu behavior. No page JavaScript errors. All five physics profile balance tests, touch/boost tests, 28 course/surface completion tests, and 115-gate geometry checks passed. Live weather was blocked for controlled browser testing; a physical iPhone Safari session was not tested.
