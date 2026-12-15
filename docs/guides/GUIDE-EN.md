# Robots Control Simulator · Operator guide

> Run commands from the repository root. Supplied results: `reports/`; newly generated files: `artifacts/`.

## Choose a field

Open [html/index.html](../../html/index.html) in a WebGL-capable browser. Select **English**, then **Open the local simulation yard** for the exercises below. For a road mission choose **Choose a geographic area** instead, load Aden or Paris offline, request a route suggestion and start. [OPEN-GEO.cmd](../../OPEN-GEO.cmd) starts the Python 3 helper for live OSM imports. Maps and Street View are optional; place search also uses the Geocoding API. [Map data](GEO-DATA.md) · [Settings and key storage](../LOCAL-API.md).

**Robot platforms:** Choose Robot platforms from the local station or open [html/fleet.html](../../html/fleet.html). Select Industrial, Precision Farm, Aerial or Subsea and compare readings while moving and at a sampling station. The catalogue has 64 instruments in v0.1.1 and 73 in the working tree. Fitted sensors can have no return. Each three-station mission records valid samples with timestamps. Check the four missions with `node tests/fleet-test.js` and `node tests/fleet-browser-test.js`. The models do not simulate full fluid or flight physics.

**[Working tree only](../../CHANGELOG.md#unreleased):** From the initial chooser, Aerial survey lab and Subsea observatory open [Survey Atlas](../../html/survey.html?lang=en), not the platform lab. Select **Instrument lab** there to switch to the matching platform. For indoor missions use the [planning lab](../../html/datacenter.html?lang=en) or [server patrols](../DC-RESEARCH.md#server-patrols).

## Manual drive

Select **Take control** in the station or platform lab. On mapped roads, start a mission first. In the working tree you can also take over while the indoor base is travelling or before or during a survey. The inspection arm remains automatic.

- Use the floating stick, arrows or WASD. Release to stop. Space brakes; the emergency stop stays latched until explicitly reset. Return to autonomy resumes from the current pose.
- In the working tree, `M` toggles control, Shift boosts and `C` cycles cameras. In air or water use J/L to strafe and E/Q to rise or descend.
- On a standard gamepad, the left stick steers and drives; the right stick controls lateral and vertical movement where available. RT boosts, B brakes, Y cycles cameras and Start toggles control.

## Random field experiments
Start in Random field exercise and dispatch a destination as usual. Open **Field lab** for mixed, cargo, blind crossings, traffic incidents, roadworks, or a low-load experiment, at three event densities. Keep the panel open beside the view or close it while driving. Legacy scripted reference scenes remain selectable.
- Field hazards: crossing forklift, low rolling dolly, pedestrians emerging behind a van, braking/rear-end incident, moving barrier, stop-and-go courier AMR, and local mist affecting optical visibility and packet return rates. No schedule or actor IDs reach the controller. Physics uses simplified footprints, not full crash or weather dynamics. Color tags on selected assets support visual classification; raw depth can slow the robot without classifying an obstacle.
- A new run uses a fresh random seed. Same seed + same robot trajectory reproduces generation. Replay recorded events instead to hold realized hazard locations, timing and trajectories fixed if the robot takes a different route. Only already-started events are replayed, then generation ends. Restore the same weather, mission and sensor switches for a controlled comparison. Export JSON downloads the current run data, not a video.
- Try normal density, low-load profile, seed 21, dry weather, standard patrol and all sensors on. Advance 10 s; compare depth and horizontal scan, then replay with depth disabled. The memory label is a recently observed low obstacle advanced by odometry, not a fresh depth return. Losing laser coverage still triggers a precautionary stop. The operator event ledger is separate from measured response and robot-contact counters.
- Run node tests/field-test.js for the 12-seed campaign and depth fixture, node tests/field-browser-test.js for the rendered Edge/WebGL flow. Use ?paused=1&seed=21&profile=low for the paused reproducible example.

You can change language during a run or while paused: time, selected track, pinned forecast, scene and camera are preserved. The preference is stored locally in that browser.

## Inspect a detection
1. Choose **Robot lens** and **Pedestrian & motorcycle crossing**.
2. Coloured wireframes marked **3D** show estimated metric cuboids, not just rectangles in the image. The fixed onboard thumbnail uses the same detections. Far edges are dashed.
3. Select **Inspect forecast**, choose a track, and inspect the estimated length, width and height in metres. Pin a forecast and advance two seconds to compare it with the recorded motion.
4. Open **Sensors**, turn **DEPTH** off, and step forward. Colour detections continue with dashed **2D** outlines but no new metric dimensions. Restore the channel to resume 3D bounds. Disabling RGB removes the optical detections altogether.

**What is measured?** The estimator back-projects registered depth samples connected to the detected colour patch. It fits a gravity-aligned box to those points, aligning its horizontal axes to reliable track velocity or the observed footprint. Hidden thickness is completed using compact class-size priors: it is an estimate, not a measurement of the invisible rear face. Simulator actor meshes and dimensions are not inputs.

## Controls
- Switch between lens, chase, side, front, rear, overhead and free orbit. Drag and scroll in free orbit.
- Use the scene menu for crossings, queuing traffic, a staged incident or a service lane. Rain and storms affect visibility, depth availability, scan range and speed.
- Use the six channel switches or fault presets in **Sensors**. The panel reports actual sample counters and measured processing time. Its **−** button collapses it.
- Use **Full screen** to enter/leave native full screen. On small screens, scroll the settings strip horizontally and use **Map** to open the side instruments.

## Verification
With Node 22 or later: `node tests/volume-test.js`, `node tests/volume-browser-test.js`, and `node tests/tower-browser-test.js`. Browser tests use local Edge/Chromium; set CHROME_BIN for a non-default installation. See reports/depth-en.png and reports/depth-ar.png for real rendered views.

## Select and dispatch a destination
Open **Dispatch map**, click a road or enter east/north coordinates in metres, and inspect the dashed preview. You can also choose a landmark, zoom, pan, or centre the map on the robot. Off-road picks show a separate proposed road point and the offset: confirm that point explicitly. **Dispatch robot to point** starts from the current pose; **Cancel mission & stop** halts the robot. A new dispatch replaces the destination without resetting the clock.

The expanded 3D road network has 36 intersections, 57 links and 1,650.8 m of centreline. Virtual start/goal nodes support mid-link destinations. Persistent LiDAR occupancy records a local blockage, not a simulator-supplied road-closure label. The controller can yield, brake, detour, wait for a feasible route, and resume after sensor recovery. The dispatch journal shows these decisions. The arrival tolerance is 0.31 m. The green line is active, amber dashes are the preview. External-camera mission graphics are not rendered into the robot's optical sensor.

**To test a detour**, select **Pedestrian & motorcycle crossing**, enable **Southern lane barrier**, then dispatch from the depot to `(23, -23)`. Watch the journal. In the default random exercise, the fixed barrier switch is disabled and the robot may arrive without a detour. [The full-trip browser check](../../tests/mission-live-test.js) expects at least one detour but does not select a fixed scenario. For an explicit blocked-road comparison, run `node tests/mission-test.js`.

## Geographic cameras

Open [html/geo.html](../../html/geo.html), confirm an area, pick a route and select a camera above the map. In **Perception & response** choose a crossing or a temporary barrier and enter seed `12` before starting. Compare the same route in fog or with a LiDAR fault. [Arabic walkthrough](GEO-CAMERAS-AR.md).
