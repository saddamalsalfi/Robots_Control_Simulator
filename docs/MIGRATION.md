# Source-to-repository inventory

> Historical review snapshot. For the current layout, see the [repository map](../README.md#architecture-and-repository-map). Browser pages, scripts and styles have since moved to `html/`, `js/` and `css/`.

All relative paths in the first column refer to the supplied application folder. The original files remain there. Runtime scripts, HTML, CSS, the vendor directory and geographic samples retain their original bytes. Regenerated measurements go to an ignored output directory, not the reference reports.

| Supplied file | Review tree | Reason |
|---|---|---|
| `atlas-ui.js` | `atlas-ui.js` | Unchanged |
| `atlas.css` | `atlas.css` | Unchanged |
| `atlas.js` | `atlas.js` | Unchanged |
| `benchmark.js` | `scripts/benchmark.js` | Relocated harness; only path wiring changed |
| `brand-browser-test.js` | `tests/brand-browser-test.js` | Relocated harness; only path wiring changed |
| `browser-3d-test.js` | `tests/browser-3d-test.js` | Relocated harness; only path wiring changed |
| `browser-test.js` | `tests/browser-test.js` | Relocated harness; only path wiring changed |
| `changes.patch` | `—` | Previous local delivery evidence; retained in original only |
| `classic.html` | `classic.html` | Unchanged |
| `clearance.js` | `clearance.js` | Unchanged |
| `cockpit.js` | `cockpit.js` | Unchanged |
| `console3d.js` | `console3d.js` | Unchanged |
| `district.js` | `district.js` | Unchanged |
| `entry-check.js` | `tests/entry-check.js` | Relocated harness; only path wiring changed |
| `evaluation.js` | `evaluation.js` | Unchanged |
| `field-ab-test.js` | `tests/field-ab-test.js` | Relocated harness; only path wiring changed |
| `field-browser-test.js` | `tests/field-browser-test.js` | Relocated harness; only path wiring changed |
| `field-console.js` | `field-console.js` | Unchanged |
| `field-entities.js` | `field-entities.js` | Unchanged |
| `field-lab.css` | `field-lab.css` | Unchanged |
| `field-locale.js` | `field-locale.js` | Unchanged |
| `field-optics.js` | `field-optics.js` | Unchanged |
| `field-overlay.js` | `field-overlay.js` | Unchanged |
| `field-test.js` | `tests/field-test.js` | Relocated harness; only path wiring changed |
| `field-ui.js` | `field-ui.js` | Unchanged |
| `field-world.js` | `field-world.js` | Unchanged |
| `finish.js` | `finish.js` | Unchanged |
| `fleet-browser-test.js` | `tests/fleet-browser-test.js` | Relocated harness; only path wiring changed |
| `fleet-catalog.js` | `fleet-catalog.js` | Unchanged |
| `fleet-core.js` | `fleet-core.js` | Unchanged |
| `fleet-imager.js` | `fleet-imager.js` | Unchanged |
| `fleet-notes.js` | `fleet-notes.js` | Unchanged |
| `fleet-scene.js` | `fleet-scene.js` | Unchanged |
| `fleet-test.js` | `tests/fleet-test.js` | Relocated harness; only path wiring changed |
| `fleet-ui.js` | `fleet-ui.js` | Unchanged |
| `fleet.css` | `fleet.css` | Unchanged |
| `fleet.html` | `fleet.html` | Unchanged |
| `GEO-AR.md` | `docs/guides/GEO-AR.md` | Operator guide / data provenance |
| `geo-browser-test.js` | `tests/geo-browser-test.js` | Relocated harness; only path wiring changed |
| `GEO-CAMERAS-AR.md` | `docs/guides/GEO-CAMERAS-AR.md` | Operator guide / data provenance |
| `geo-core.js` | `geo-core.js` | Unchanged |
| `GEO-DATA.md` | `docs/guides/GEO-DATA.md` | Operator guide / data provenance |
| `geo-drive-ui.js` | `geo-drive-ui.js` | Unchanged |
| `geo-entry.css` | `geo-entry.css` | Unchanged |
| `geo-entry.js` | `geo-entry.js` | Unchanged |
| `geo-google-contract-test.js` | `tests/geo-google-contract-test.js` | Relocated harness; only path wiring changed |
| `geo-google.js` | `geo-google.js` | Unchanged |
| `geo-live-test.js` | `tests/geo-live-test.js` | Relocated harness; only path wiring changed |
| `geo-observer.js` | `geo-observer.js` | Unchanged |
| `geo-samples.js` | `geo-samples.js` | Unchanged |
| `geo-scene.js` | `geo-scene.js` | Unchanged |
| `geo-serve.py` | `geo-serve.py` | Unchanged |
| `geo-test.js` | `tests/geo-test.js` | Relocated harness; only path wiring changed |
| `geo-ui.js` | `geo-ui.js` | Unchanged |
| `geo-v1.html` | `geo-v1.html` | Unchanged |
| `geo-view-check.js` | `tests/geo-view-check.js` | Relocated harness; only path wiring changed |
| `geo-watch-browser-test.js` | `tests/geo-watch-browser-test.js` | Relocated harness; only path wiring changed |
| `geo-watch-test.js` | `tests/geo-watch-test.js` | Relocated harness; only path wiring changed |
| `geo-watch.css` | `geo-watch.css` | Unchanged |
| `geo-watch.js` | `geo-watch.js` | Unchanged |
| `geo.css` | `geo.css` | Unchanged |
| `geo.html` | `geo.html` | Unchanged |
| `GUIDE-AR.md` | `docs/guides/GUIDE-AR.md` | Operator guide / data provenance |
| `GUIDE-EN.md` | `docs/guides/GUIDE-EN.md` | Operator guide / data provenance |
| `index.html` | `index.html` | Unchanged |
| `instrumentation.js` | `instrumentation.js` | Unchanged |
| `lens.js` | `lens.js` | Unchanged |
| `locale.js` | `locale.js` | Unchanged |
| Original brand stylesheet | `css/rcs-brand.css` | Renamed with the simulator |
| `math.js` | `math.js` | Unchanged |
| `mission-browser-test.js` | `tests/mission-browser-test.js` | Relocated harness; only path wiring changed |
| `mission-console.js` | `mission-console.js` | Unchanged |
| `mission-live-test.js` | `tests/mission-live-test.js` | Relocated harness; only path wiring changed |
| `mission-test.js` | `tests/mission-test.js` | Relocated harness; only path wiring changed |
| `nav-test.js` | `tests/nav-test.js` | Relocated harness; only path wiring changed |
| `navigation.js` | `navigation.js` | Unchanged |
| `OPEN-GEO.cmd` | `OPEN-GEO.cmd` | Unchanged |
| `PILOT-AR.md` | `docs/guides/PILOT-AR.md` | Operator guide / data provenance |
| `pilot-browser-test.js` | `tests/pilot-browser-test.js` | Relocated harness; only path wiring changed |
| `pilot-console.js` | `pilot-console.js` | Unchanged |
| `pilot-fleet-ui.js` | `pilot-fleet-ui.js` | Unchanged |
| `pilot-handover-test.js` | `tests/pilot-handover-test.js` | Relocated harness; only path wiring changed |
| `PLATFORMS-AR.md` | `docs/guides/PLATFORMS-AR.md` | Operator guide / data provenance |
| `README-3D.md` | `README-3D.md` | Historical yard entry and test paths corrected |
| `README.md` | `docs/guides/CLASSIC-AR.md` | Preserve the original lab manual; distinguish classic from station |
| `region-locale.js` | `region-locale.js` | Unchanged |
| `region-render.js` | `region-render.js` | Unchanged |
| `release-check.js` | `tests/release-check.js` | Relocated harness; only path wiring changed |
| `report.js` | `scripts/report.js` | Relocated harness; only path wiring changed |
| `reports/3d-chase.png` | `reports/3d-chase.png` | Unchanged |
| `reports/3d-left.png` | `reports/3d-left.png` | Unchanged |
| `reports/3d-lens.png` | `reports/3d-lens.png` | Unchanged |
| `reports/brand-browser.txt` | `reports/brand-browser.txt` | Unchanged |
| `reports/depth-ar.png` | `reports/depth-ar.png` | Unchanged |
| `reports/depth-en.png` | `reports/depth-en.png` | Unchanged |
| `reports/dev.json` | `reports/dev.json` | Unchanged |
| `reports/dispatch-ar.png` | `reports/dispatch-ar.png` | Unchanged |
| `reports/dispatch-browser.txt` | `reports/dispatch-browser.txt` | Unchanged |
| `reports/dispatch-en.png` | `reports/dispatch-en.png` | Unchanged |
| `reports/dispatch-mobile.png` | `reports/dispatch-mobile.png` | Unchanged |
| `reports/dispatch-routes.txt` | `reports/dispatch-routes.txt` | Unchanged |
| `reports/field-ab.txt` | `reports/field-ab.txt` | Unchanged |
| `reports/field-browser.txt` | `reports/field-browser.txt` | Unchanged |
| `reports/field-lab-ar.png` | `reports/field-lab-ar.png` | Unchanged |
| `reports/field-low.png` | `reports/field-low.png` | Unchanged |
| `reports/field-seeds.txt` | `reports/field-seeds.txt` | Unchanged |
| `reports/fleet-air.png` | `reports/fleet-air.png` | Unchanged |
| `reports/fleet-browser.txt` | `reports/fleet-browser.txt` | Unchanged |
| `reports/fleet-factory.png` | `reports/fleet-factory.png` | Unchanged |
| `reports/fleet-farm.png` | `reports/fleet-farm.png` | Unchanged |
| `reports/fleet-mobile.png` | `reports/fleet-mobile.png` | Unchanged |
| `reports/fleet-model.txt` | `reports/fleet-model.txt` | Unchanged |
| `reports/fleet-sea.png` | `reports/fleet-sea.png` | Unchanged |
| `reports/geo-3d.png` | `reports/geo-3d.png` | Unchanged |
| `reports/geo-brand-regression.txt` | `reports/geo-brand-regression.txt` | Unchanged |
| `reports/geo-browser.txt` | `reports/geo-browser.txt` | Unchanged |
| `reports/geo-google-contract.txt` | `reports/geo-google-contract.txt` | Unchanged |
| `reports/geo-live.txt` | `reports/geo-live.txt` | Unchanged |
| `reports/geo-mobile.png` | `reports/geo-mobile.png` | Unchanged |
| `reports/geo-model.txt` | `reports/geo-model.txt` | Unchanged |
| `reports/geo-plan-ar.png` | `reports/geo-plan-ar.png` | Unchanged |
| `reports/geo-watch-browser-regression.txt` | `reports/geo-watch-browser-regression.txt` | Unchanged |
| `reports/geo-watch-google-regression.txt` | `reports/geo-watch-google-regression.txt` | Unchanged |
| `reports/geo-watch-lens.png` | `reports/geo-watch-lens.png` | Unchanged |
| `reports/geo-watch-tests.txt` | `reports/geo-watch-tests.txt` | Unchanged |
| `reports/geo-watch-views.txt` | `reports/geo-watch-views.txt` | Unchanged |
| `reports/held-out.json` | `reports/held-out.json` | Unchanged |
| `reports/incident.png` | `reports/incident.png` | Unchanged |
| `reports/mission-arrival.png` | `reports/mission-arrival.png` | Unchanged |
| `reports/mission-live.txt` | `reports/mission-live.txt` | Unchanged |
| `reports/mobile.png` | `reports/mobile.png` | Unchanged |
| `reports/navigation-results.txt` | `reports/navigation-results.txt` | Unchanged |
| `reports/pilot-air-en.png` | `reports/pilot-air-en.png` | Unchanged |
| `reports/pilot-browser.txt` | `reports/pilot-browser.txt` | Unchanged |
| `reports/pilot-ground-ar.png` | `reports/pilot-ground-ar.png` | Unchanged |
| `reports/pilot-handover.txt` | `reports/pilot-handover.txt` | Unchanged |
| `reports/pilot-mobile.png` | `reports/pilot-mobile.png` | Unchanged |
| `reports/pilot-model.txt` | `reports/pilot-model.txt` | Unchanged |
| `reports/preview.png` | `reports/preview.png` | Unchanged |
| `reports/RESULTS.md` | `reports/RESULTS.md` | Unchanged |
| `reports/telemetry.png` | `reports/telemetry.png` | Unchanged |
| `reports/tower-browser-results.txt` | `reports/tower-browser-results.txt` | Unchanged |
| `reports/tower.png` | `reports/tower.png` | Unchanged |
| `reports/volume-results.txt` | `reports/volume-results.txt` | Unchanged |
| `robot.js` | `robot.js` | Unchanged |
| `ROLLBACK-STATION.sh` | `ROLLBACK-STATION.sh` | Unchanged |
| `ROLLBACK.sh` | `ROLLBACK.sh` | Unchanged |
| `sensor-reference.md` | `data/sensor-reference.md` | Reference fixture for the fleet catalogue |
| `teleop-test.js` | `tests/teleop-test.js` | Relocated harness; only path wiring changed |
| `teleop.css` | `teleop.css` | Unchanged |
| `teleop.js` | `teleop.js` | Unchanged |
| `test.js` | `tests/test.js` | Relocated harness; only path wiring changed |
| `tower-browser-test.js` | `tests/tower-browser-test.js` | Relocated harness; only path wiring changed |
| `tower-v3.html` | `tower-v3.html` | Unchanged |
| `tower-v4.html` | `tower-v4.html` | Unchanged |
| `tower-v5.html` | `tower-v5.html` | Unchanged |
| `tower-v6.html` | `tower-v6.html` | Unchanged |
| `tower-v7.html` | `tower-v7.html` | Unchanged |
| `tower-v8.html` | `tower-v8.html` | Unchanged |
| `tower-v9.html` | `tower-v9.html` | Unchanged |
| `tower.css` | `tower.css` | Unchanged |
| `tower.js` | `tower.js` | Unchanged |
| `ui.js` | `ui.js` | Unchanged |
| `vendor/LICENSE` | `vendor/LICENSE` | Unchanged |
| `vendor/three.min.js` | `vendor/three.min.js` | Unchanged |
| `VERIFICATION.txt` | `—` | Previous local delivery evidence; retained in original only |
| `volume-browser-test.js` | `tests/volume-browser-test.js` | Relocated harness; expected Arabic heading updated to current brand |
| `volume-test.js` | `tests/volume-test.js` | Relocated harness; only path wiring changed |
| `volume.js` | `volume.js` | Unchanged |
| `world.js` | `world.js` | Unchanged |
| `yard-render.js` | `yard-render.js` | Unchanged |
| `yard-v2.html` | `yard-v2.html` | Unchanged |
