# Credits

BHARAT · Monsoon Circle is a fictional courier story set in a stylized district inspired by Connaught Place. The game uses original character and shop names.

All illustration paths, the title lettering, procedural street and shop textures, geometry, lighting, synthesized sound effects and music sequence were created for this project. The original Monsoon Circle illustrations and music are procedural. Labels use the browser’s local font fallback, including its Devanagari support.

## Software

- [Three.js](https://threejs.org/) and BufferGeometryUtils, MIT license
- [Rapier](https://rapier.rs/), Apache 2.0 license, via @dimforge/rapier3d-compat
- [Vite](https://vite.dev/), [Vitest](https://vitest.dev/) and [Prettier](https://prettier.io/), MIT license
- [TypeScript](https://www.typescriptlang.org/) and [Playwright](https://playwright.dev/), Apache 2.0 license

The lockfile pins dependencies. The production build includes the runtime dependency licenses in the licenses directory.

## Delhi Streets

The [map database](src/delhi/streets.json) is derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). This attribution and database license apply to the map data. The game provides an external link to Google Maps. No Google imagery or map tiles are redistributed.

The projection centres on 28.63286 N, 77.21949 E. Local x is metres east at 97,700 metres per degree. Local z is metres south at 110,800 metres per degree. The converter clips an XML extract to the district, rounds the geometry, approximates lane widths and missing heights, clears road corridors and retains exterior building outlines. It discards contributor details. To update the map, obtain OSM API 0.6 XML for 77.204,28.621,77.229,28.645 in west, south, east, north order. With Python 3 and Shapely 2 installed, run `python scripts/delhi.py extract.osm`. The original extract changes over time.

Original title artwork was created with OpenAI image generation for this project. Four short instrumental and comedy cues were generated with OpenAI Sound, split and encoded with FFmpeg. Lines are performed through the browser speech API. There are no imported movie, viral video or commercial game recordings. Optional user-selected sound files stay in local browser storage.
