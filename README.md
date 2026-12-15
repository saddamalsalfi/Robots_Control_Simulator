[العربية](README-AR.md) · **English**

# Robots Control Simulator

Choose a street in Aden, send a simulated robot to a destination, and watch a pedestrian cross from the robot’s camera while the route stays visible on the map. This bilingual, browser-based simulator asks: **what did the robot observe, what does it expect next, and why did it stop or change course?**

## First mission, offline

1. Extract the **whole directory** and open [html/index.html](html/index.html) in a WebGL-capable browser. Select **English** and **Choose a geographic area**. No build, server, package installation or API key is needed.
2. Choose **Aden · Crater** at the default size. Click **Load and confirm area**, then **Suggest a mapped route**. The route appears between A and B while the clock stays at `0.0 s`.
3. In **Perception & response**, choose **Crossing pedestrian**, enter scenario seed `12` and click **Start mission**. Watch the route on the map and the pedestrian in the robot lens. The robot slows, yields and resumes. The final message is **Destination reached.**

If Start is disabled, confirm the area and request a connected route. Pause to compare the lens, chase, rear, side and front cameras at the same instant. [Camera walkthrough (Arabic)](docs/guides/GEO-CAMERAS-AR.md).

![Paused geographic mission in Aden: street plan with an onboard camera inset and a tracked pedestrian](docs/images/geo-watch-lens.png)

## Choose an experiment by version

[VERSION](VERSION) records **v0.1.1**. These four experiments are in both the release and the working tree. The second table covers [unreleased changes](CHANGELOG.md#unreleased).

| Field | Try this | What to look for |
|---|---|---|
| [Control station](html/index.html) | Open the local simulation yard and dispatch a destination or take the controls. | Synthetic traffic, weather, sensor faults, measured cuboids and automatic braking. |
| [Geographic field](html/geo.html) | Compare a temporary barrier on the suggested Aden and Paris routes with seed `12`. | The robot waits in Aden and detours in Paris. Roads and footprints come from OpenStreetMap; the camera is rendered, not Street View or live traffic. |
| [Platform lab](html/fleet.html) | Compare a soil probe reading while moving with a sample taken at a station. | Industrial, farm, aerial and subsea platforms. The release has 64 reference instruments; availability depends on equipment and sampling conditions. |
| [Classic prediction lab](html/classic.html) | Freeze a prediction at a junction and advance two seconds. | Synthetic RGB-D and odometry; compare constant velocity with up to three motion hypotheses at 0.5, 1 and 2 seconds. |

### Working tree only

| Experiment | Start here | Details |
|---|---|---|
| Survey Atlas | Open a [flight](html/survey.html?platform=air&lang=en) or [dive](html/survey.html?platform=sea&lang=en). Draw a route, then compare the track with the plan and the independent camera feed. | [Routes and data sources](docs/SURVEY-ATLAS-AR.md) · [Drawing and cameras](docs/BRIDGE-AR.md) (Arabic) |
| Expedition payloads | Open **Payload & audio** in the [aerial](html/fleet.html?platform=air&lang=en) or [subsea](html/fleet.html?platform=sea&lang=en) lab. The catalogue now has 73 instruments (64 + 9). | [Thermal, sonar and WAV export (Arabic)](docs/EXPEDITION-AR.md) |
| Inspection planning | In the [data center lab](html/datacenter.html?lang=en), choose the visit-history experiment. Change Central visits from 4 to 9 and rerun: the choice shifts from Central to West. | [Wrist evidence (Arabic)](docs/DATA-CENTER.md) · [Four scenarios and component explorer](docs/DC-RESEARCH.md) |
| Server patrols | At the [deployment site](html/dc-campus.html?lang=en), select a server or filter across 600 cabinets in three halls. Keep the tab visible for scheduled patrols. | [Schedules and reports](docs/DC-RESEARCH.md#server-patrols) · [Simulation assumptions](docs/DC-RESEARCH.md#deployment-scale) |

**Free drive:** Press `M` to take or return control, Space to brake and `C` to cycle cameras. Start a mission first on mapped roads and indoor inspection routes. [Keyboard, touch and gamepad controls](docs/guides/GUIDE-EN.md#manual-drive) · [Arabic controls](docs/guides/PILOT-AR.md).

## Optional local server

For a custom OpenStreetMap area or Google Maps, run this command from the repository root with Python 3, then open <http://127.0.0.1:8765/geo.html?local=1>. Stop the server with `Ctrl+C`.

```sh
python geo-serve.py 8765 --no-browser
```

On Windows, [OPEN-GEO.cmd](OPEN-GEO.cmd) opens the geographic field. The working tree adds [OPEN-SURVEY.cmd](OPEN-SURVEY.cmd) for the atlas and [OPEN-DC-GEMINI.cmd](OPEN-DC-GEMINI.cmd) for the planning lab. All three use the same helper. With the working-tree helper, [project status](http://127.0.0.1:8765/api/project/status) returns `robots-control-simulator` even without keys.

**In the working tree**, the helper saves keys in plain text in the project-root `.env` by default. This includes a Maps key entered when connecting through the local HTTP page. Set `RCS_SETTINGS_DIR` to choose another directory. Keep that file out of shared copies and older release folders. [Project keys and Gemini model selection](docs/DC-RESEARCH.md) · [API, configuration and errors](docs/LOCAL-API.md) · [Trying the working tree from v0.1.1](CHANGELOG.md#trying-the-working-tree).

## Architecture and repository map

```mermaid
flowchart LR
    W[Classic synthetic world] --> S[RGB-D and odometry]
    S --> T[Association and motion history]
    T --> F[Ranked path candidates]
    W --> E[Delayed evaluator]
    F --> E
    G[Geographic road and building data] --> R[Route planner]
    G --> H[Simulated range returns]
    H --> C[Track and obstacle controller]
    R --> C
    C --> V[Vehicle pose, map and cameras]
```

The two pipelines are distinct: classic predictions do not get future truth; geographic tracking uses simulated semantic range returns, not an image recognition service. See [architecture, data and evaluation](docs/ARCHITECTURE.md).

```text
./                  Local Python helpers and Windows launchers
html/               Browser entry points (start with html/index.html)
js/                 Simulation, controls, UI and bundled area samples
css/                Stylesheets
vendor/             Bundled Three.js r160 and its license
data/               Bilingual sensor catalogue reference
docs/               Architecture, local API, handover and operator guides
tests/              Numerical, browser, integration and entry-point checks
scripts/            Test runner, benchmark and report builder
reports/            Supplied screenshots, benchmark JSON and reference results
artifacts/          New run outputs (generated; ignored)
.github/workflows/  CI definition for offline numerical and structure checks
```

## Requirements and testing

The UI uses JavaScript, HTML and CSS. The 3D views use bundled Three.js and WebGL; the classic lab uses Canvas. Enable graphics acceleration for interactive 3D. No minimum GPU or RAM has been established. The optional server uses the Python 3 standard library only.

To check references and simulation logic without keys or external services, run from the repository root with Node.js 22 or later ([CI](.github/workflows/check.yml) pins `22.20.0`):

```sh
node scripts/verify.cjs
node scripts/test.cjs core
```

Browser checks and benchmarks are optional. Browser checks need Edge or Chromium, plus Python 3 for some scenarios. Set `CHROME_BIN` for another browser executable and `PYTHON` to select the interpreter for tests that start the helper.

```sh
node scripts/test.cjs browser
node scripts/benchmark.js
node scripts/report.js
```

New outputs go to `artifacts/`; `reports/` contains the reference results. [Historical validation record](docs/VALIDATION.md) · [Contributing and optional tests](CONTRIBUTING.md).

## Measured performance and limits

In the **classic** held-out benchmark (36 runs, 3,276 frames), the top-ranked method had **0.355 m** two-second FDE vs **0.402 m** at constant velocity; the hindsight-best candidate had **0.296 m**. Macro F1 was **0.642** vs **0.540**. Four ID switches occurred at crossings. Historical CPU processing p95 was **1.4582 ms**, excluding rendering and image generation. These are not accuracy or latency claims for the geographic camera or a physical robot. [Per-scene metrics, hardware and methodology](reports/RESULTS.md).

**If the scene is blank:** unpack all files together and check WebGL support. **If online maps fail:** use the bundled street plan; check the key’s origin restrictions for Google, or the upstream response for OSM. A disconnected road graph need not yield a valid route. [Station operator guide](docs/guides/GUIDE-EN.md).

## Developer, course and citation

**[Saddam Al-Slfi](https://orcid.org/0000-0002-4006-0193)¹²** — Project developer and corresponding author.
Email: [saddamalsalfi@qau.edu.ye](mailto:saddamalsalfi@qau.edu.ye) · ORCID: [0000-0002-4006-0193](https://orcid.org/0000-0002-4006-0193)

1. Master's Student in Computer Science and Artificial Intelligence, Faculty of Computer and Information Technology, Sana'a University, Sana'a, Yemen.
2. Computer and Information Technology Development Unit, Queen Arwa University, Sana'a, Yemen.

This project was submitted for the **Robotics and Perception** course under the supervision of **[Dr. Marwa Al-Hadi](https://orcid.org/0009-0000-4839-2523)**, Course Instructor (Robotics and Perception) and Research Supervisor, Faculty of Computer and Information Technology, Sana'a University, Sana'a, Yemen.

**Cite the software:** Al-Slfi, S. (2026). *Robots Control Simulator* (Version 0.1.1) [Computer software]. [GitHub release](https://github.com/saddamalsalfi/Robots_Control_Simulator/releases/tag/v0.1.1). Archived version (Zenodo DOI): [10.5281/zenodo.24955903](https://doi.org/10.5281/zenodo.24955903). All versions: [10.5281/zenodo.24955902](https://doi.org/10.5281/zenodo.24955902). Machine-readable citation: [CITATION.cff](CITATION.cff).

## Status, rights and next steps

Current release: **[v0.1.1](https://github.com/saddamalsalfi/Robots_Control_Simulator/releases/tag/v0.1.1)**. This patch packages the academic citation and licensing information. The repository version is recorded in [VERSION](VERSION). Code owned by Saddam Al-Slfi is licensed under the [MIT License](LICENSE). Third-party libraries, map data and other materials are not relicensed; see [licensing scope and notices](docs/RIGHTS.md). Proposed, not implemented: reduce crossing ID switches; add routine browser coverage to hosted CI. [Changelog](CHANGELOG.md) · [Security](SECURITY.md) · [Repository review](docs/HANDOVER.md).
