# Local HTTP service and configuration

**Working tree (Unreleased).** Open [html/index.html](../html/index.html) directly for bundled offline missions. The optional Python helper adds custom OpenStreetMap imports and shared project settings. The **v0.1.1** helper has only the geographic endpoint and serves its directory; the project and planner APIs below require the working tree.

## Startup

Use standard-library Python 3 from the project root. Keep [geo-serve.py](../geo-serve.py) and [dc-gemini.py](../dc-gemini.py) together, even without a Gemini key. Use regular Python, not `python -O`: the region handler relies on assertions for some checks.

```sh
python geo-serve.py 8765 --no-browser
```

1. Open <http://127.0.0.1:8765/api/project/status>. With no saved or imported keys, expect HTTP 200 and `{"service": "robots-control-simulator", "maps": false, "gemini": false}`. The flags indicate stored values, not successful provider authentication. If this path is missing, check that you started the working-tree helper, not v0.1.1.
2. Open <http://127.0.0.1:8765/geo.html?local=1> or choose a page below. All pages share the same process. No database or package installation is required.
3. Stop the serving process with `Ctrl+C`. If another application or an older helper occupies the port, stop it or use `python geo-serve.py 0 --no-browser` and follow the printed URL. The port is positional; place it before flags.

| Page | Start and open from the root | Windows shortcut |
|---|---|---|
| Geographic field | `python geo-serve.py 8765` | [OPEN-GEO.cmd](../OPEN-GEO.cmd) |
| Survey Atlas | `python geo-serve.py 8765 --survey` | [OPEN-SURVEY.cmd](../OPEN-SURVEY.cmd) |
| Data center planning | `python geo-serve.py 8765 --gemini` | [OPEN-DC-GEMINI.cmd](../OPEN-DC-GEMINI.cmd) |

Use the shared helper for all fields. The standalone planner hosts only the two data center pages and their assets. The default port is 8765. Launchers can reuse a running Robots Control Simulator helper on that port. The base URL opens the station selector. The helper binds to `127.0.0.1` and serves pages under `html/`, scripts under `js/` and styles under `css/`. The original flat HTTP URLs still work. The helper also serves `vendor/three.min.js`, not the entire repository. This is a desktop tool, not a hosted service.

## Settings and data flow

Use **Project keys** on the geographic, survey or planning page over local HTTP. Blank fields preserve existing values. The helper stores these fields in a **plaintext** `.env` in the project root unless you set `RCS_SETTINGS_DIR` to a different directory before startup. The earlier settings-directory variable is still accepted when `RCS_SETTINGS_DIR` is unset. The directory must be writable to save settings. See the [UI](../js/project-keys.js), [settings loader](../dc-gemini.py) and [ignore rules](../.gitignore).

| Field in the file | When it changes | Where it goes |
|---|---|---|
| `GOOGLE_MAPS_API_KEY` | Save in Project keys **or enter it while connecting** to Maps over the local helper. Leave the connection field blank to reuse it. | The browser retrieves the key and loads the Google SDK. Reload after replacing a loaded key. |
| `GEMINI_API_KEY` | Save in Project keys. Replacing it clears the model selection. | The helper uses it for Google model requests; status calls do not return the key. |
| `GEMINI_MODEL` | Load models, select one, test it and choose **Use this model** within 10 minutes. | The helper restores the active model on restart. A successful test alone does not activate it. |

**Before first start:** If the default project file lacks a Gemini key, the helper checks the previous release’s per-user Gemini settings file under `LOCALAPPDATA` (Windows) or `XDG_CONFIG_HOME` (otherwise), falling back to `~/.config` when the base is unset. It can copy the key and model. If a key is still absent, a nonempty process `GEMINI_API_KEY` is saved to the selected file. To test with empty settings, use a new separate directory via `RCS_SETTINGS_DIR` and unset `GEMINI_API_KEY` in the test process.

Stop the helper before backing up or restoring the settings file privately. Restart and check the status flags and active model. Do not include the file in shared archives or copy it into a directory served by the older helper. Browser preferences, patrol history and schedules are **not** part of this file. Use the same browser profile and origin for those records. [Security](../SECURITY.md) · [Arabic setup](BRIDGE-AR.md).

## Project and planning endpoints

The UI sends same-origin POST requests with `Content-Type: application/json`. Use the page on `127.0.0.1` or `localhost` with the selected port. POST requires the matching HTTP Origin. Project bodies are limited to 2,048 bytes and planner bodies to 4,096 bytes. Use the UI rather than putting credentials in URLs.

| Method and path | Input or effect |
|---|---|
| `GET /api/project/status` | Service name and two presence flags, as shown above. |
| `POST /api/project/save` | Supply `maps`, `gemini` or both. Updates the corresponding fields and preserves unrelated lines. |
| `POST /api/project/maps` | An empty JSON object returns the browser key or an empty string. |
| `GET /api/dc/status` | `ready` indicates a loaded Gemini key. Check `model` separately; it can be empty. |
| `POST /api/dc/models` | An empty JSON object fetches eligible models from Google. Refreshing the list clears prior test approvals. |
| `POST /api/dc/test-model` | Supply `model` from the list. Sends a real B8 planning probe to Google; does not move the robot. |
| `POST /api/dc/use-model` | Supply the recently tested `model` to save it as active. |
| `POST /api/dc/plan` | Send `scenario` (`batch`, `history`, `asset` or `thermal`), `instruction` (1–500 trimmed characters) and optionally the active `model`. The helper sends the instruction and scenario constraints to Google. Review the proposed intent in the [lab](DC-RESEARCH.md) before confirming execution. |

For these JSON APIs, check the request fields (400), page origin (403), body size (413) or media type (415). For 409, refresh the active model or test the selection again. An invalid plan (422) does not launch a mission. Retry later if busy (429), check write access on settings errors (500), and use the offline planner if the provider fails (502) or no key is configured (503).

## GET /region-osm

| Query parameter | Unit | Accepted range |
|---|---|---|
| `lat` | decimal degrees | −80 to 80 |
| `lng` | decimal degrees | −179.98 to 179.98 |
| `r` | metres, half the side of a square; not the side length | 120 to 350 |

Supply each exactly once, no additional keys; values must be finite. Example opt-in online request from the same origin: `/region-osm?lat=12.7807&lng=45.0337&r=150`. No API credential for this endpoint. Coordinates become a bounding box sent to the fixed OSM map endpoint. On success: **200**, `application/json`, `Cache-Control: no-store`; raw OSM object with an `elements` array (including nodes/ways when available). No guarantee that the area contains routable streets.

| Status | Meaning / next action |
|---|---|
| 400 | Invalid query; check names, ranges and duplicated parameters. |
| 403 | Cross-site fetch metadata rejected or directory listing refused. Open the helper’s own page. |
| 413 | Upstream data exceed the 12 MiB cap; reduce the extent. |
| 502 | Upstream request timed out or returned unusable data. Retry later or use an offline sample. |
| 404 | File missing or outside the served set. Check the entry point and keep application files together. |

## Checks without provider accounts

Run from the project root with isolated settings as described above. The integration tests use local requests and test doubles, not live account validation.

```sh
python -I -B tests/helper_smoke.py
python -I -B tests/project_settings_test.py
python -I -B tests/dc_model_settings_test.py
python -I -B tests/dc_gemini_test.py
```

For map setup and optional imagery, see the [geographic guide (Arabic)](guides/GEO-AR.md). Google imagery and searches use external services; the bundled samples do not require them.
