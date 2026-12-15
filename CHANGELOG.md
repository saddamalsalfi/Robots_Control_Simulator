# Changelog

## Unreleased

These changes are in the working tree, **not** in [v0.1.1](https://github.com/saddamalsalfi/Robots_Control_Simulator/releases/tag/v0.1.1). [VERSION](VERSION) still identifies that release. [Compare the two numbered releases](https://github.com/saddamalsalfi/Robots_Control_Simulator/compare/v0.1.0...v0.1.1).

### Added

- [Survey Atlas](docs/SURVEY-ATLAS-AR.md): fly or dive along an editable route, import a recorded track, or draw and undo strokes. Compare the plan with the actual track and an independent onboard video feed. Explore terrain, depth, weather and loss of positioning or range data. Google Maps is optional.
- [Data center planning lab](docs/DC-RESEARCH.md): test inventory, visit history, asset lookup and two-pass thermal inspection. Inspect the six-joint robot, examine wrist-camera evidence and export a mission as JSON. Offline commands remain available; the optional Gemini planner requires operator approval.
- [Server patrols](docs/DC-RESEARCH.md#server-patrols): inspect individual slots or schedule filtered rounds across three simulated halls and 600 cabinets. Review alerts, recall the robot, print reports or export filtered records as CSV. Schedules depend on an open, visible tab and the device clock.
- [Simulated audio](docs/EXPEDITION-AR.md): listen to received packets, send robot alerts and save the latest received sample as WAV.

### Changed

- Renamed the project to **Robots Control Simulator**. Browser language and patrol records carry over on the same origin. Use `RCS_SETTINGS_DIR` for the optional helper and restart it after upgrading.
- Browser files now live in `html/`, `js/` and `css/`. Open [html/index.html](html/index.html) directly or use the existing local launchers. The helper still accepts the original page URLs. Keep the three folders and `vendor/` together.
- The four-platform catalogue grows from 64 to 73 instruments. Aerial and subsea experiments add thermal and sonar views, weather and leak scenarios, and time-limited navigation after loss of a position fix.
- [Manual control](docs/guides/GUIDE-EN.md#manual-drive) now spans the station, platform lab, road missions, survey and indoor transit. Switch control with `M` and use the floating stick, keyboard or a standard gamepad.
- The [loopback helper](docs/LOCAL-API.md) now serves selected application assets and shares Maps and Gemini settings across pages. It can **write a plaintext `.env`**, unlike the geographic helper in v0.1.1. Changing the Gemini key clears the active model; test and activate a model again.

### Trying the working tree

If you use v0.1.1, unpack the working tree in a separate directory and keep the complete file set together: [geo-serve.py](geo-serve.py) now imports [dc-gemini.py](dc-gemini.py) even without a planner key. Stop the old helper before reusing its port. Offline samples still open directly from [html/index.html](html/index.html). For the optional server, follow the [startup and settings checks](docs/LOCAL-API.md#startup). To return to v0.1.1, stop the new helper and reopen the original copy without the new settings file. Browser records and local settings are separate from application files.

## 0.1.1 — 2026-12-08

Citation and licensing update for archiving with Zenodo. No simulator runtime changes.

- Added the MIT license for code owned by Saddam Al-Slfi and documented third-party exclusions.
- Added bilingual developer, affiliation and supervision credits, with a CITATION.cff for the software.

## 0.1.0 — 2026-12-08

First numbered distribution. Includes the local control station, geographic field, four-platform sensor lab and classic motion prediction lab. No runtime changes relative to the initial repository import.

### Added
- English and Arabic entry guides for the current station, geographic field, platform and classic lab.
- Repository audit, component/data notes, local API reference, private reporting guidance and rights review.
- Dependency-free test/structure runners and a read-only CI workflow definition.

### Changed
- Grouped test harnesses, benchmark tools, catalogue reference and operator guides by purpose; kept runtime entry paths intact.
- New generated screenshots and benchmark output go to artifacts/ instead of overwriting supplied evidence.
- Updated a legacy browser assertion to check the current Arabic station name after a language switch.

No release dates or version numbers have been inferred from historical HTML filenames.
