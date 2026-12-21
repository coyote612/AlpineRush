# Alpine Rush — Park City | v0.6 Boost Edition

Original 3D browser skiing game. Style D semi-realistic sports graphics, selectable racers and simulation handling. Not affiliated with Park City Mountain and not a navigation or ski-training aid.

## GitHub Pages

1. Extract this ZIP. Upload ALL extracted files to the same publishing directory in your existing repository, replacing files with matching names. Do not upload the ZIP itself or an extra enclosing folder.
2. Continue using your existing GitHub Pages settings (main branch / root or your current publishing folder). No additional GitHub Actions workflow, build process, backend or API key is needed.
3. After Pages completes deployment, open https://coyote612.github.io/AlpineRush/?v=0.6 to bypass old HTML browser cache. Check that the HUD shows ALPINE RUSH / V0.6 and the starting-position selector is present.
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
- Pause → Resume race or Restart race. Restart clears progress, elapsed time, gates, penalties and crash state; it preserves the selected racer, trail, camera and locked race weather. Personal bests are recorded separately from v0.3 due to the faster launch.
- The course selection screen has a shaded-relief map derived from the existing USGS data, with course-detail and resort-overview views, north arrow, scale, and selected descent start/finish markers. Course detail is the default view.
- Gate notifications are projected below the skier in third-person cameras; first-person messages use the lower screen area. Positive and negative notifications have distinct colors.
- Original Web Audio ski-edge scrape changes with turn intensity, slip, velocity and snow surface. Going off-course produces a combined impact thud and snow burst. Audio begins after interaction and continuous turn audio stops when paused.
- Rolling start speed rises from 5.5 m/s (12 mph) to 10 m/s (22 mph), an approximately 82% increase. All other v0.3 snow profiles and the maximum speed are maintained.

## Controls and physics

- Left / Right or A / D: edge the skis and carve. Release to center ski edging gradually.
- Up or W: tuck to reduce aerodynamic drag; pole push at low speed.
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

Run `node touch-controls.test.js` for independent touch and keyboard input state tests, plus rapid-tap timing, long-hold rejection, overlapping touch rejection and cancellation. Run `node simulation.test.js` for deterministic physics and completion tests across seven routes and four surfaces (28 combinations). v0.6: Chromium iPhone 13 emulation with real browser touch events verified three taps add 4.5 m/s, immediate repetition is blocked by the four-second cooldown, keyboard taps activate a second boost after cooldown, Resume preserves time, Restart clears progress and boost state, and Main menu restores enabled selectors and resets the run. No page JavaScript errors occurred.

v0.5: Chromium iPhone 13 mobile emulation (390×664 portrait and 844×390 landscape) with real browser touch-event dispatch verified simultaneous left/right pad touches, sliding between buttons, releasing an individual finger while keeping the other active, touch cancellation, keyboard coexistence, pause clearing controls, and orientation-change auto-pause. No page JavaScript errors occurred. Physical iPhone Safari, hardware-specific performance, and actual safe-area inset behavior were not tested.

v0.4: Desktop Chromium with Havok enabled verified both map views, the 10 m/s launch, pause/resume, restarting with progress and penalties reset, racer and weather selection preserved, hard-carve and off-course impact sound triggers, silence while paused, and the below-skier gate notification. Weather requests were deliberately blocked for fallback testing. Sound event generation was checked programmatically, not auditioned through physical speakers. Live weather availability, physical iPhone Safari and performance on all GPUs are not verified by that test. If Havok is unsupported, the custom skier dynamics remain available.

Babylon.js Apache 2.0 and Havok MIT licenses are included.
