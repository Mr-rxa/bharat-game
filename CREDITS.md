# Credits

BHARAT includes Delhi Streets and the fictional courier story Monsoon Circle. Raunak Verma is an original fictional Delhi roast YouTuber. His model and voice are synthetic.

Original game art, geometry, dialogue, animation, Web Audio effects and music were made for this project. No separate public reuse licence is granted here for original work. External assets retain their licences below. The original Monsoon Circle illustrations and music are procedural. Labels use the browser’s local font fallback, including its Devanagari support.

## Software

- [Three.js](https://threejs.org/) and BufferGeometryUtils, MIT license
- [Rapier](https://rapier.rs/), Apache 2.0 license, via @dimforge/rapier3d-compat
- [Vite](https://vite.dev/), [Vitest](https://vitest.dev/) and [Prettier](https://prettier.io/), MIT license
- [TypeScript](https://www.typescriptlang.org/) and [Playwright](https://playwright.dev/), Apache 2.0 license

The lockfile pins dependencies. The production build includes the runtime dependency licenses in the licenses directory.

## Delhi Streets

The [road and footprint database](src/delhi/streets.json) and [places database](src/delhi/places.json) are derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). This attribution and database license apply to the map data. The game provides an external link to Google Maps. No Google imagery or map tiles are redistributed.

The projection centres on 28.63286 N, 77.21949 E. Local x is metres east at 97,700 metres per degree. Local z is metres south at 110,800 metres per degree. The converter clips an XML extract to the district, rounds the geometry, approximates lane widths and missing heights, clears road corridors and retains exterior building outlines. It discards contributor details. To update the map, obtain OSM API 0.6 XML for 77.204,28.621,77.229,28.645 in west, south, east, north order. With Python 3 and Shapely 2 installed, run `python scripts/delhi.py extract.osm`. The original extract changes over time.

Mapped shop names, Metro entrances and the flagpole use the same ODbL sources. Their architectural details, signs, shutters and lit windows are approximations. The title and shop art depict fictional scenes.

## Poly Haven assets

All of the following source assets are [CC0 1.0](https://polyhaven.com/license). Reduced derivatives are packaged locally. Paths below are relative to `src/`.

| Source | Files and adaptations |
| --- | --- |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | `weather/asphalt.webp` diffuse and `weather/road-pbr.webp` with normal XY and roughness packed in RGB |
| [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | `weather/sky.webp` daytime panorama and reflections |
| [Grasslands Sunset](https://polyhaven.com/a/grasslands_sunset) | `weather/dusk.webp`, log-encoded upper hemisphere from the 2K HDRI. The skies are illustrative. |
| [Grass Path 2](https://polyhaven.com/a/grass_path_2) | `delhi/grass_path_2.webp` ground colour |
| [Concrete Pavers 02](https://polyhaven.com/a/concrete_pavers_02) | `delhi/concrete_pavers_02.webp` sidewalk colour |
| [Plastered Wall 02](https://polyhaven.com/a/plastered_wall_02) | `delhi/plastered_wall_02.webp` façade texture |
| [Painted Wooden Bench](https://polyhaven.com/a/painted_wooden_bench) | `delhi/furniture.json` bench mesh and `delhi/bench.webp` |
| [Plastic Monobloc Chair 01](https://polyhaven.com/a/plastic_monobloc_chair_01) | `delhi/furniture.json` chair mesh and `delhi/chair.webp` |
| [Planter Box 01](https://polyhaven.com/a/planter_box_01) | `delhi/furniture.json` planter mesh and `delhi/planter.webp` |

The three glTF meshes were simplified with [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT), quantized and paired with 256-pixel diffuse maps. [ImageMagick](https://imagemagick.org/license/) was used for image conversion. These preparation tools are not shipped. WebP reduces transfer size. Textures decode to conventional GPU textures at runtime.

## Original visuals and audio

- `src/delhi/cover.webp`, `facades.webp` and `neem.webp` are title artwork, fictional shopfronts and canopy imagery created for BHARAT with OpenAI image generation under the [OpenAI terms](https://openai.com/policies/terms-of-use/). No independent stock licence is claimed.
- Vehicles, cockpit instruments, people including Raunak, clothing, phone, props other than the furniture above, road markings, signs, procedural graphics and animations are original project work implemented in code. The interface uses system fonts.
- [The 24 original lines](src/audio/lines.json) include Devanagari and romanized captions. The three lines per event in JSON order map to `src/audio/raunak/{near,crash,bump,chase,fall,idle,pass,fail}{0,1,2}.mp3`. These are new synthetic game audio. No sample of a performer, cloned voice, video audio or external sound recording is used. The older voice files have been removed from the game. The event selector was inspired by [Delivery Kalesh](https://deliverykalesh.in/).
- [Voice generation script](scripts/voice.py) uses [eSpeak NG](https://github.com/espeak-ng/espeak-ng) 1.52.0 (GPL-3.0-or-later) with the Hindi `hi+m3` formant voice and [FFmpeg](https://ffmpeg.org/legal.html) (LGPL or GPL, depending on build) for normalization and encoding. The executables and voice data are build tools only. To regenerate, install both and run `python scripts/voice.py`.
- [Web Audio synthesis](src/audio/index.ts) generates engines, impact sounds, ambience, horns and music locally. No sound library is required.
