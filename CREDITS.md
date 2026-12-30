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

The [road and footprint database](src/delhi/streets.json) and [places database](src/delhi/places.json) are derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). This attribution and database license apply to the map data. The game provides an external link to Google Maps. No Google imagery or map tiles are redistributed.

The projection centres on 28.63286 N, 77.21949 E. Local x is metres east at 97,700 metres per degree. Local z is metres south at 110,800 metres per degree. The converter clips an XML extract to the district, rounds the geometry, approximates lane widths and missing heights, clears road corridors and retains exterior building outlines. It discards contributor details. To update the map, obtain OSM API 0.6 XML for 77.204,28.621,77.229,28.645 in west, south, east, north order. With Python 3 and Shapely 2 installed, run `python scripts/delhi.py extract.osm`. The original extract changes over time.

Original title artwork was created with OpenAI image generation for this project. Four short instrumental and comedy cues were generated with OpenAI Sound, split and encoded with FFmpeg. The current voice clips are credited below. There are no imported movie, viral video or commercial game recordings. Optional user-selected sound files stay in local browser storage.

## Recorded Hindi reactions

The mobile action update uses excerpts of [Do Sakhiyan by Premchand, read in Hindi by Sonali Ekka for LibriVox](https://librivox.org/do-sakhiyan-by-premchand/). The source is the [Internet Archive recording](https://archive.org/details/dosakhiyan_2512_librivox). LibriVox identifies its recordings as public domain in the US. The original voice has been trimmed, loudness-normalized and re-encoded. The reader is credited for the source reading and has no affiliation with the game. These clips replace synthetic speech. No voice cloning was used.

| Event | Source part | Start in seconds | Duration in seconds | File |
| --- | --- | --- | --- | --- |
| Crash | 9 | 48.55 | 1.84 | roast.mp3 |
| Victory | 1 | 97.96 | 3.15 | fearless.mp3 |
| Defeat | 9 | 164.57 | 2.07 | regret.mp3 |
| Pursuit | 1 | 312.10 | 2.98 | danger.mp3 |
| Match start | 9 | 389.35 | 1.33 | go.mp3 |
| Alternate mishap | 9 | 249.68 | 1.37 | trouble.mp3 |

## 18+ English event reactions

The default 18+ mode includes the following existing voice recordings, both marked [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) by their uploaders. Files were trimmed, normalized and re-encoded for the game. The creators are credited for the recordings and do not endorse the project.

- Crash, `src/audio/shock.mp3` — [Oh Shit Silly by BlockFrog](https://freesound.org/people/BlockFrog/sounds/724976/), first 2.36 seconds.
- Loss, `src/audio/disbelief.mp3` — [saying wtf by Magic-Cap](https://freesound.org/people/Magic-Cap/sounds/412869/), from 3.55 to 5.20 seconds.

## Delhi graphics update

- [Asphalt 02](https://polyhaven.com/a/asphalt_02) and [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) are [Poly Haven CC0 assets](https://polyhaven.com/license). The game uses a reduced greyscale diffuse map for road detail and the upper hemisphere of the panorama for clouds and vehicle reflections. Both are local WebP files.
- The eight fictional shopfronts and neem canopy were created with OpenAI image generation and encoded as WebP for the game. The panorama comes from a different location. The storefronts and foliage do not document specific premises or trees.
- The vehicle shells, trim, lamps, dashboard, instruments and articulated pedestrian geometry were built in code for BHARAT.

## Street details and event sounds

- [Concrete Pavers 02](https://polyhaven.com/a/concrete_pavers_02), [Grass Path 2](https://polyhaven.com/a/grass_path_2) and [Plastered Wall 02](https://polyhaven.com/a/plastered_wall_02) come from Poly Haven under [CC0](https://polyhaven.com/license). The game ships reduced WebP versions for sidewalks, park surfaces and façades.
- Building names and heights, business names, numbered Metro entrances and flagpole location come from the OpenStreetMap extract credited above. Map labels may be outdated. Signage, shutters, upper floors, railings and Metro entrance structures are drawn or modelled for the game. Some shop windows reuse portions of the earlier fictional shopfronts.
- The [Delivery Kalesh](https://deliverykalesh.in/) dialogue panel inspired the event-specific clip slots. No audio was taken from the site. The new slots reuse the credited recordings or play a local user recording.
