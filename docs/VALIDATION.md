# Validation record — 2026-12-07

Windows x64, Node 22.20.0, Python 3.14.6, local Edge/Chromium. Tests were run from the repository root unless explicitly noted. No Google credential or hosted GitHub Actions runner was used. Exit codes below distinguish complete suite runs from targeted retries.

| Check / command | Result |
|---|---|
| Baseline in the original folder: `node release-check.js index.html`, `node geo-view-check.js geo.html`, `node test.js` | All passed before reorganization. |
| `node scripts/verify.cjs` | Relative HTML, Markdown and static CommonJS targets resolve; reciprocal README navigation checked. |
| `node scripts/test.cjs core` | 9/9 passed in the working copy and again in a fresh copy containing only the deliverable files. |
| `node scripts/test.cjs browser` | Initial full run: 14/15 (exit 1). The volume test still expected the retired Arabic title. No other suite failed. |
| `node tests/volume-browser-test.js` | Corrected only its expected heading to the station title at the time; isolated retry passed (exit 0), including depth overlays, the 2D fallback, language persistence and zero browser exceptions. Each of the 15 browser tests therefore has a passing run; the whole suite was not rerun after the correction. |
| `node scripts/test.cjs live` | First attempt timed out waiting for the helper. With PYTHON pointing to the isolated interpreter, the retry passed 1/1: actual Aden OSM import, 300 × 300 m, 112 road segments, 272 buildings, routable destination. External data may change. |
| `python -I -B tests/helper_smoke.py` | Passed using a fresh Python virtual environment without pip or installed packages: four HTML entries return 200, invalid region 400, directory listing 403, missing page 404. |
| `node tests/entry-check.js yard-v2.html`, `node tests/release-check.js index.html`, `node tests/geo-view-check.js geo.html` | All passed in the clean file-only copy: 301.6 m blocked patrol with one replan, geographic preflight and synchronized map/camera check. |
| `node scripts/benchmark.js --dev`, `node scripts/benchmark.js`, `node scripts/report.js` | All completed. Every non-timing field of the new held-out JSON equals its supplied counterpart, including the seeds, 3,276 frames, scores and ID switches. New processing p95 was 12.5924 ms on this run; the reference p95 is 1.4582 ms. Different timing on a shared machine is not an accuracy change. |
| Integrity and documentation | SHA-256 matched all 172 original files to the pre-existing archive. In the review tree the application code, browser entries, vendor files and reference reports retain the original bytes. Local Markdown rendering checked headings, screenshots, code fences and tables; Mermaid source is present. GitHub-hosted rendering was not run. |
| Git and CI | Empty local main branch, no remote, no tags, no commits. Ignore rules verified for generated outputs and secret files; hash-sensitive HTML files are exempt from line-ending conversion. Workflow YAML parsed and commands were run locally, not on GitHub. |

## Security review and boundaries

Inspected text files for common provider credentials, private-key headers, credentials in URLs, literal secret assignments, email addresses and personal absolute paths. No matches in the prepared source tree. The older delivery verification contained a personal directory and was excluded, not erased from the original. Browser integration uses an explicit dummy credential. Pattern matching is not a comprehensive security assessment; image metadata, unrecognized secret formats, provider account permissions and rights ownership were not certified.

The real external check used OSM, **not Google**. The mocked Google integration exercises map controls and synchronized cameras; real Google authentication, billing, and coverage remain unverified. No physical robot tests or public deployments were performed.
