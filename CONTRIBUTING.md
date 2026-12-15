# Working on Robots Control Simulator

Start in the repository root. A recent WebGL browser runs the app; no npm or pip install step. Use Node 22+ for the harness. Browser tests on Windows default to installed Edge; set CHROME_BIN to a Chromium executable if necessary. PYTHON selects the interpreter for the live OSM integration test.

```sh
node scripts/verify.cjs
node scripts/test.cjs core
node scripts/test.cjs browser
python -I -B tests/helper_smoke.py
node tests/release-check.js html/index.html
node tests/geo-view-check.js html/geo.html
```

The first two suites need no network, map credentials or installed JS dependencies. Run the browser suite sequentially; it starts isolated profiles. Only `node scripts/test.cjs live` explicitly requests a real OSM area (network, Chromium and Python required). The Google contract test is a mock, not account authentication. Benchmarks: `node scripts/benchmark.js --dev`, then `node scripts/benchmark.js` and `node scripts/report.js`. New outputs land in artifacts/. Do not replace historical reports without stating the seeds, environment and scope.

Keep browser pages in `html/`, runtime scripts in `js/` and styles in `css/`. Keep current HTML entry names and their relative script order intact. Retained historical entries are regression/rollback fixtures. Match behaviour in English and Arabic; check RTL/LTR layouts. Add focused tests for observation boundaries, failure states or route changes. For a proposed change describe the entry point, seed, expected and actual behaviour, test commands, and any data or licensing impact. Redact personal paths and keys from evidence.

Maintainers should review changes before accepting them. No release tag, public repository or contributor license agreement is implied. Discuss rights and ownership before seeking public contributions.
