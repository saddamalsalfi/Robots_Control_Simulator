# What each simulator knows

Robots Control Simulator has several independently initialized pages, not a single sensor model shared by every experiment. The station chooser in [geo-entry.js](../js/geo-entry.js) loads the local station controller or opens another field. The [working tree](../CHANGELOG.md#unreleased) adds Survey Atlas and two indoor pages to the choices in v0.1.1. A saved UI language does not transfer a mission, track history or destination between pages.

| Pipeline | Inputs and processing | Output and boundary |
|---|---|---|
| Classic | [world.js](../js/world.js) generates RGB, aligned metric depth and estimated odometry. [robot.js](../js/robot.js) pairs timestamps, segments connected components, back-projects to the ground plane, associates observations and fits velocity. Observed lane paint supplies route hypotheses. | Track history, current direction, relative weights and forecasts; [evaluation.js](../js/evaluation.js) matches them to delayed simulated truth. Relative weights are not calibrated probabilities. |
| Local station | [atlas.js](../js/atlas.js) supplies route planning; field, optics and clearance modules simulate events, observations and braking. [volume.js](../js/volume.js) estimates metric cuboids from visible depth and size priors. | WebGL operator cameras and telemetry, manual handover, dispatch and incident ledger. A sensor fault may remove a reading rather than make its value zero. |
| Platform lab | [fleet-core.js](../js/fleet-core.js) advances kinematic missions; [fleet-catalog.js](../js/fleet-catalog.js) names instruments; sample generation depends on platform, conditions and instrument state. | Timed observations and three-station sample records per mission; modeled instruments, not hardware drivers. The [bilingual reference](../data/sensor-reference.md) covers the original 64 entries; the working tree adds nine expedition instruments. |
| Geographic | [geo-core.js](../js/geo-core.js) projects coordinates to a local east/north plane and builds a connected road graph. [geo-watch.js](../js/geo-watch.js) models foreground range returns, occlusion, track expiry, short forecasts and the obstacle controller. | Route-following pose, brake/yield/detour state and observation history. [geo-observer.js](../js/geo-observer.js) renders camera views and map annotations. Semantic labels are simulated; no trained RGB detector. |

## Working-tree extensions

| Experiment | What the operator can observe | What stays separate |
|---|---|---|
| [Survey Atlas](../html/survey.html) | [Survey navigation](../js/survey-core.js) follows a route while the [video link](../js/survey-stream.js) supplies rendered frames. [Tracking](../js/survey-vision.js) groups coloured pixels in the received image. | Video reception is independent of the external camera. Route control uses simulated navigation and range readings, not a live drone or a map image. [Terrain sources](SURVEY-ATLAS-AR.md). |
| [Inspection planning](../html/datacenter.html) | [Scenario settings](../js/dc-missions.js) supply inventory and visit counts. The [inspection engine](../js/dc-core.js) records synthetic LED and thermal observations. | The optional [Gemini planner](../dc-gemini.py) proposes an intent for review, not movement commands. An unreadable server is not a healthy result. |
| [Deployment halls](../html/dc-campus.html) | [Facility routing](../js/dc-facility.js) visits rack positions. [Patrol rules](../js/dc-patrol.js) evaluate filters at dispatch; [reports](../js/dc-report.js) summarize readings. | The device clock triggers schedules independently of simulation speed. The [page](../js/dc-campus-ui.js) stores history and schedules in the browser, not in the helper's settings file. |

The [local service](LOCAL-API.md) handles optional provider requests and project settings. Browser pages still run offline without it. The [acoustic channel](../js/robot-acoustics.js) simulates audio packets rather than recording a microphone.

## Geographic data card

[geo-samples.js](../js/geo-samples.js) contains two small **snapshots**, Aden/Crater and Paris/Le Marais. Each site has `lat`, `lng`, `r` (half-width, metres), bilingual name, source and ways. A way has an OSM `id`, selected tags `t` and ordered `nd` tuples **[node ID, latitude, longitude]**. Shared node IDs preserve connectivity; nearby lines are not necessarily connected. Projection and clipping precede routing. Insufficient or disconnected data can prevent a mission. Buildings are approximated; this is not a surveyed accessibility map. The optional local endpoint returns raw OSM JSON, **not** this packed schema. [Source, acquisition process, region bounds and attribution](guides/GEO-DATA.md).

## Evaluation card

There are no learned weights or training commands. Run `node scripts/benchmark.js --dev` for seeds 17 and 21; omit the flag for held-out seeds 617, 684, 729, 803, 916 and 987. Each of six motion families runs for 9 simulated seconds at 10 Hz. The evaluator uses the same observations and tracking for both predictors. ADE averages position error over the requested horizon; FDE is terminal error. “Best later” selects one whole candidate by minimum ADE and reports that candidate’s FDE, not a pointwise minimum. Behaviour F1 is separate from geometric error. See [raw held-out scores](../reports/held-out.json), [per-class results](../reports/RESULTS.md) and [classic protocol](guides/CLASSIC-AR.md). No end-to-end real-camera precision, energy or GPU-throughput benchmark is established.

Geographic replay is a separate check: six seed-12 routes on the two bundled maps combine walking, cycling and barriers. The [recorded log](../reports/geo-watch-tests.txt) reports arrivals and interventions, **not** perception accuracy. No real participant, vehicle, weather feed or physical robot is connected.
