# Licensing scope and third-party notices

The root [MIT License](../LICENSE) applies to original software code in this repository for which **Saddam Al-Slfi** holds copyright. It does not relicense other people's contributions, third-party libraries, databases, imagery or other non-code materials. The course and affiliations are acknowledgments, not claims of copyright on behalf of the supervisor or either university.

| Material | Source or terms | Scope |
|---|---|---|
| Three.js r160 | [Complete bundled MIT notice](../vendor/LICENSE); SHA-256 of unchanged three.min.js: `170c6789f43217c96b3170f4b42fafE135de7f7cd48497a4218f9757ee1d49fa`. | Preserve the notice with the library. It does not license Robots Control Simulator. |
| Aden and Paris extracts | © OpenStreetMap contributors, ODbL 1.0. [Data provenance](guides/GEO-DATA.md) and [OSM attribution](https://www.openstreetmap.org/copyright). | Keep source/attribution and applicable database obligations separate from code licensing. |
| Sensor list, guides and screenshots | Supplied with the working project. The [sensor list](../data/sensor-reference.md) is a fleet test fixture. | Confirm authorship and redistribution permission, including for public screenshots. |
| Google Maps / Street View | Optional third-party service; no Google tiles were bundled. | Use an authorized browser key; confirm provider terms separately. |

Survey Atlas: survey-bathy.js contains an extracted NOAA GEODAS relief grid, not project-authored MIT data. Source: [Hawaii data in marmap](https://github.com/cran/marmap/blob/7871b7ea9a7ab0b2b3ab35521e7e4e8d3874cc20/data/hawaii.rda); original RDA SHA-256 88532665e31054cb4e136fab066cdae82a865caa7f9b543289d6c28f496a3ceb. Only the lon/lat grid subset and integer elevations are distributed here, not marmap code. No Google imagery or API credentials are included. [Data and display distinctions](SURVEY-ATLAS-AR.md).
