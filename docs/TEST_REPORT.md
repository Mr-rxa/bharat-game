# Verification of BHARAT · Delhi Streets

## Raunak and adaptive graphics

[Inner Circle](qa/InnerCircle.jpg) · [Rain at night](qa/DelhiNight.jpg) · [Vlog pose](qa/Raunak.jpg) · [Frame data](qa/phone-perf.json) · [Simulation samples](qa/raunak-soak.json)

**30 FPS remains unverified on phones.** In Linux Chromium 156 with a mobile viewport (844 × 390 CSS pixels, DPR 2, touch, Android user agent), the software renderer averaged **3.91 FPS** with 4× CPU throttling. The 95th percentile frame interval was 483 ms. Auto reached Eco with a 455 × 210 drawing buffer. No console or page errors were recorded. This missed the target in emulation. SwiftShader uses the host CPU for graphics. It cannot establish performance on a mid-range Android GPU.

Run `node tests/mobile-perf.mjs` against the production build without other browser tests running. The test throttles gameplay after startup, waits nine seconds, holds the accelerator via touch and samples 59 frame intervals in this run (15.1 seconds). The overlay reports a shorter window. This measurement preceded the change to on-foot vehicle selection. The simulation below also preceded that change.

| Check | Result |
| --- | --- |
| Unit tests, strict TypeScript, Vite and dependency audit | 23 unit tests passed, builds passed, audit reported zero vulnerabilities. |
| Production smoke test | Delhi and classic story launched. No browser errors in the test. The HTML and assets total 3,991,643 bytes before HTTP compression. Largest JS file 581.08 kB, 155.68 kB gzip. Delhi skips the story physics binary. |
| Delhi simulation | 600 simulated seconds across 20 positions. At most 120 main-view draw calls and 152,948 triangles. Maximum traffic wait 18 seconds. Collected heap grew 128,952 bytes between 330 and 600 simulated seconds. No errors. |
| Patrol | Red light deducted ₹150 without dispatching police. A blocked patrol made 19 route requests in 600 steps. |
| Touch controls | The first run exposed a passing driver taking priority over the parked car after a vlog. Fixed selection and repeated the touch check through boarding, steering, fighting and racing. |
| Consent and audio | The phone test starts with an old enabled preference and observes no speech or MP3 requests until confirmation. It checks decline, preview, cooldown, mute, volume, disable and job saves. |
| Production voice check | `node tests/voice-check.mjs` used touch and Web Audio with normal autoplay rules. Eight previews started in a running context at least five seconds apart. All 24 MP3s decoded, with durations between 1.94 and 3.19 seconds. Reload required fresh confirmation. No console or page errors. |
| Standalone HTML | `npm run offline` produced a 4,979,291-byte page with all resources embedded. |

The browser suite runs with `npm run e2e` on phone and wide profiles. The simultaneous touch test applies only to the phone profile. The GitHub Actions run for this revision records the complete result.

**Limits.** Buildings retain simplified OSM outlines and mostly estimated heights. The sky and façades represent the atmosphere of the district. They are not street photography of the site. The models are reduced for the web and the synthetic Hindi has an electronic sound. Event detection includes an on-foot landing after rising more than 0.68 m. A busy voice channel drops another event instead of queueing it. The tests cover event selection and playback separately. They do not exercise every possible combination of activities. No physical phone, iOS Safari, sustained thermal test, cellular network test or native-speaker listening panel was used.

## Historical results from earlier revisions

Earlier audio controls, file sizes, screenshots and test counts below describe those revisions only.


## Mapped landmarks and free roam

[Inner Circle](qa/InnerCircle.jpg) · [Rajiv Chowk Gate 2](qa/RajivChowk.jpg) · [Driver encounter](qa/Driver.jpg)

Linux Chromium used software rendering. The touch profile emulates phone inputs. These checks do not measure frame rates, thermals or controls on physical phones.

| Check | Observed result |
| --- | --- |
| `npm test` and `npm audit` | All 20 unit tests passed and the dependency audit reported zero vulnerabilities. |
| `npm run build` | Strict TypeScript and Vite passed. The production file list totalled 3,573,961 bytes. The largest JS chunk was 567.36 kB before compression. |
| `npm run offline` | The 4,451,492-byte single document opened over local HTTP. No further HTTP resources were requested on entry. Slot 5 selected the paint carbine and the soundboard contained nine events. No browser errors were recorded. |
| `node tests/delhi-soak.mjs` | [20 samples](qa/streets-soak.json) across 600 simulated seconds. Peak 116 draw calls and 139,364 triangles in the main view. Maximum traffic wait about 18 seconds. Collected heap grew by 134,284 bytes from the sample at 330 seconds to the last sample. No errors. |
| `node tests/patrol.mjs` | A red light deducted ₹150, with no wanted level or dispatched cars. An obstructed police unit requested 19 routes in 600 steps. |
| Phone interaction | The free-roam scenario passed with touch input. No attackers after equipping or missing. A hit engaged one pedestrian and triggered a pursuit. A neutral driver waited, five carbine shots won the encounter and boarding worked during pursuit. The landscape pass exposed a jump button overlap, fixed by moving Jump lower. |
| Street review | Staged camera checks at Gates 2, 4 and 7. After clearing a stall from Gate 2, checked Gates 2 and 7 again. Both signs were visible and readable. The screenshot with a red attack ring shows the detailed sedan before boarding. |

The test fixture stages a pedestrian and a sedan at known coordinates. Movement, attacks, damage, wanted state, retaliation and boarding use the game code. The UI tests run with `npm run e2e` in both phone and desktop profiles. The steering and multi-touch case runs only on the phone profile. See the pull request checks for the complete suite on the submitted revision.

## Earlier release with cockpit and pedestrians

[Inner Circle](qa/InnerCircle.jpg) · [Inside the car](qa/Cockpit.jpg) · [Portrait](qa/PortraitDrive.jpg) · [Prior release](qa/Delhi.jpg)

The tests used Linux, Node 24, Chromium and SwiftShader. The phone profile emulates touch input and viewport dimensions. Physical Android and iOS hardware, sustained frame rate and mobile network speed remain unmeasured.

| Check | Observed result |
| --- | --- |
| `npm test` | 20 passed. The new test checks that both sedan models meet the ground and stay inside the body used for collisions. |
| `npm run build` and `npm run smoke` | TypeScript and Vite passed. 3,465,804 bytes across the test's production file list, up 344,212 bytes. Largest JS chunk about 567 kB raw and 150 kB gzip. Both campaigns started without console errors. The Delhi start skipped the Story WASM download. Production contains neither development hook. |
| `node tests/delhi-soak.mjs` | [20 samples](qa/visuals-soak.json) across 600 simulated seconds. The main view peaked at 93 draw calls and 138,702 triangles. The longest sampled traffic wait was 18 seconds, the local traffic recycling threshold. Collected heap moved from 30,782,688 bytes at 330 seconds to 30,967,504 at 600 seconds. No browser errors. |
| `node tests/patrol.mjs` | Ran the red light, incurred a ₹150 fine, and received two responding units. A blocked patrol requested a route 19 times in 600 ticks. |
| `npm run e2e` | 15 passed on the clean rerun. The desktop project skipped one mobile-only case. Both projects completed the story and the full racing lap. The phone project also covered two-finger driving, rotation and combat. |
| `npm run offline` | The 4,316,942-byte HTML opened over local HTTP. Only the single document was requested through first drive. Verified portrait, rotation, cockpit, adult audio playback, motorcycle selection, combat and duel launch without browser errors. |
| `npm audit` | Zero reported vulnerabilities. |

The new browser checks render night, daytime and sunset and verify that a nearby pedestrian reacts to a driver approaching at 12 m/s and stays grounded. The renderer counts describe one main pass. Reflections and the optional rear camera cost additional passes. The rear camera draws at most about six times a second on wider screens. Low disables the live mirror, directional shadows and wet reflections.

## Previous release · Road physics and mobile loading

Checked on Linux with Chromium, Playwright, SwiftShader and Node 24. [Red-light response](qa/Patrol.jpg) · [Street](qa/Delhi.jpg) · [Motorcycle duel](qa/Duel.jpg)

| Check | Result |
| --- | --- |
| `npm test` | 19 passed. Covers slow contact, high-speed sweeps, rotated corners, thin walls, signal placement, green and red crossings, speed grace, one-way enforcement and wear migration. |
| `npm run build` and `npm run smoke` | TypeScript and Vite passed. 3,121,592 bytes of production output including optional assets. The largest JS chunk is 562,531 bytes, about 149 kB gzipped. Production test loaded Delhi without a WASM request, followed by a successful Story start. No console errors or debug hooks. |
| `npm run e2e` | 15 passed, one mobile-only test skipped on desktop. Checked both campaigns, two-finger controls, all three fight rounds, a complete duel, saves, paid repairs after a crash, pause and resize, Space after a camera click, the garage warning in a duel, patrol directions, the motorcycle and a failed WebGL startup followed by a retry. Ran the phone portion before the final traffic rider artwork and desktop portion after it. |
| `node tests/patrol.mjs` | Crossed a red line with the front bumper on Inner Circle. ₹250 became ₹100, and two units responded. With a wall blocking the path and the patrol held in place, the route callback ran 19 times in 600 ticks. |
| `node tests/delhi-soak.mjs` | [20 samples](qa/roads-soak.json) over 600 simulated seconds. Peak 80 draw calls, 101,476 triangles and 18.0 s stopped traffic timer. Collected heap moved from 29.54 MB at 330 seconds to 29.71 MB at 600 seconds. All thresholds passed. |
| `npm run offline` | The self-contained edition is 3,863,089 bytes. The pre-rider edition was served over local HTTP and exercised through motorcycle selection, default adult audio playback, fight and duel without errors. |
| `npm audit` | Zero reported vulnerabilities. |

The road checks use deterministic positions for targeted collisions and traffic violations. The browser reports rendering calls and playback events. Performance on physical phones and a cold mobile network remains unmeasured. An accelerated simulation cannot establish sustained frame rate. City collision shapes are oriented rectangles on a horizontal plane. Pedestrian responses use a simplified motion model.

## Previous release · Mobile action update

Checked with Linux Chromium, Playwright and SwiftShader. [Portrait driving](qa/Mobile.jpg) · [Landscape driving](qa/Delhi.jpg) · [Race start](qa/Duel.jpg)

| Check | Observed result |
| --- | --- |
| `npm test` | 12 tests passed. |
| `npm run build` and `npm run smoke` | Strict TypeScript and production bundle passed. 3,778,131 bytes before compression. Both development hooks were absent in production. No browser errors. |
| `npm run e2e` | Nine passed. The touch-specific case skips the desktop project. The phone test presses the steering and pedal buttons simultaneously at 390 × 844 and again after rotation to 844 × 390. It changes to the Aravali 4×4, starts a fight in open space, cycles through both weapons, defeats nine rivals, starts a duel and retires from the race. The story tests still complete all six missions at both sizes. |
| `npx playwright test tests/action.spec.mjs -g 'full Inner'` | Added after the full run. Two further passes on phone and desktop. A driver uses steering and throttle to clear 12 gates. The test checks the saved time, win count and ₹1,100 increase. An earlier development run recorded a 37.95 s lap. |
| `npm run offline` | The single file is 3,790,189 bytes. Served it over local HTTP, opened Delhi, rotated to landscape, entered combat, selected the cricket bat, left and started a duel. Observed playback events for the recorded start cue and no console errors. This environment blocks direct local file URLs. |
| `node tests/delhi-soak.mjs` | [20 samples](qa/mobile-soak.json) over 36,000 ticks of simulated free roam. Peak 75 draw calls and 110,950 triangles in the sampled main pass. Stopped traffic timers peaked at 18.0 s. JS heap after collection changed from 31.47 MB at 330 s to 31.57 MB at 600 s. All thresholds passed. |

The automated tests use Chromium touch emulation and accelerated simulation. Physical Android and iOS performance, audio latency and touch comfort remain unverified.

## Previous release · Delhi Streets

Tested locally on Linux with system Chromium, Playwright and SwiftShader. This section predates the mobile action update and the switch from browser speech to recorded audio. The separate Monsoon Circle report follows.

| Check | Observed result |
| --- | --- |
| `npm test` | 12 passed. Two new tests cover graph continuity to all marked places, heading conversion, job progression and save recovery. |
| `npm run build` and `npm run smoke` | Strict TypeScript and Vite passed. The raw web payload was 3,606,347 bytes. The 844 × 390 production page entered Inner Circle with no console errors and neither debug hook in the output. |
| `npm run e2e` | Eight cases passed across 390 × 844 and 1920 × 1080 in the first complete run. The story bot ran the full route in each viewport. Delhi tests drive forward, change cameras, check the Street View URL, set a GPS pin, start a job, trigger win and timeout, check saved records, preview all four reactions and import a clip. They move directly between job gates to check events. They do not simulate driving every route. |
| `npm run offline` | Built a single 3,618,084-byte HTML file. Loaded over localhost, opened the map, checked the outgoing Street View coordinates and started Circle Sprint with both QA hooks absent and zero console errors. This managed browser blocks direct file URLs. |
| Map review | Imported 547 road sections, 948 building outlines and 15 green areas. Compared desktop and phone captures of the title, first person, third person and the city map. [See the final build](qa/Delhi.jpg). |


**Soak check.** `CHROME_PATH=/usr/bin/chromium node tests/delhi-soak.mjs` ran 36,000 fixed ticks, or 600 seconds of simulated time, at 20 sampled positions using 11 different locations. [Samples](qa/delhi-soak.json) show a peak of 72 draw calls and 98,782 triangles in the main pass. The longest stopped traffic timer was 18.0 seconds. After garbage collection the JS heap rose from 30.44 MB at 330 seconds to 30.57 MB at 600 seconds, within the test threshold. The renderer cached additional geometry as areas came into view. There were no browser errors. This is an accelerated simulation, not a sustained frame-rate measurement. Physical phone and laptop frame rates remain unmeasured.

**Additional interaction check.** A separate Playwright run used the live physics to drift in an open area and earn ₹54, placed a stopped traffic vehicle within reach, pressed E and confirmed the SUV and one-star pursuit. The browser fired playback events for the pursuit and all four effect previews without console errors. This browser exposed zero speech voices. The generated stings were reviewed by ear. Device-dependent speech pronunciation is unverified. No Google panoramas were fetched by the tests.


# Verification of BHARAT · Monsoon Circle

## Release candidate

Local Cloud runner with Node 24.22.3, Playwright 1.56.1 and system Chromium 156.0.8078.79 on Linux. WebGL used SwiftShader. The test runner used the equivalent of the following commands, with CHROME_PATH set to /usr/bin/chromium.

| Command | Observed result |
| --- | --- |
| npm test | 10 tests passed. Includes camera slab intersections, turning, wet grip, collisions, blocked lanes, signal timing, mission deadlines, tips, purchases, saves and routing. |
| npm run build | Strict TypeScript and Vite passed. The HTML, CSS and both JavaScript bundles total 2,820,896 bytes before compression. This counts the game code loaded after Start. |
| npm run e2e | Six Playwright tests passed across two viewports in about 1.5 minutes. No page exceptions or console errors were recorded. |
| npm run smoke | Loaded the production output from a /bharat-game/ subpath at 844 × 390. The title and first job opened, the QA hook was absent in both the bundles and the browser, and there were no console errors. |
| npm run offline | Generated a 2,833,151-byte self-contained file. Chromium loaded it via a local HTTP server with one document request, switched to Low, started the game and boarded the scooter. Direct local file navigation was blocked by the managed Chromium policy. |

## Campaign and rendering

The development-only bot steers the runner through the same keyboard actions, collision world and goal-radius checks as a player. It advances fixed steps manually. It does not teleport on the story run. The dedicated vehicle checks reposition the player to isolate boarding and pursuit behavior. The final story was completed in 126.82 simulated seconds at each size, visiting 19 stops and earning ₹2,450 on foot. Both runs displayed the ending, entered free roam and reloaded the completed game.

| Viewport | Sampled frames | Max draw calls | Max triangles |
| --- | ---: | ---: | ---: |
| 390 × 844 with touch | 8 | 116 | 288,326 |
| 1920 × 1080 | 8 | 120 | 291,266 |

The counter sums Three.js passes within each measured frame, including the secondary camera and shadow updates when active. Frames were sampled at the start, on the first intermediate stop of each job, and in free roam. This is a sample, not a bound on every possible camera position. No physical phone or laptop was available to establish 30 or 60 fps.

The menu checks used the English and Hindi toggle, help, settings, keyboard and touch boarding, orientation change, pause, save and continue. The vehicle checks exercised acceleration and braking on each of the three vehicles, entry and exit, all three police levels, escape after relocation, nighttime rendering and the SUV switch. Audio execution ran in Chromium. Listening quality and native multi-finger ergonomics remain unverified. The Rapier library emits a deprecation warning on initialization in development.

## Soak methodology

The first run stopped at a workspace restart. A fresh run used the M5 simulation before the last detail and HUD edits. It parked the rider on the scooter with mission deadlines disabled, advanced 120 fixed ticks per two wall seconds and drew a rotating view after each batch. Traffic, pedestrians, physics, weather and audio stayed enabled. A forced collection preceded each one-minute sample. The test checks rendering resource counts and flags a post-warmup JavaScript heap rise of 2 MB or more. It does not measure total GPU or browser process memory. This is a stability test, not a frame-rate benchmark.

**Result.** The new run completed 36,000 simulation ticks over 600.798 wall seconds with zero recorded errors or crashes. Longest continuous traffic stop was 5.183 seconds and the least-travelled car moved 2,134.88 m. Three.js reported 53 geometries and six textures at every sample. The collected JS heap rose from 8.896 MB at minute one to 9.211 MB at minute ten, a 0.315 MB increase. This met the threshold, but does not prove zero memory growth. See the [minute samples](qa/soak.json).

A separate production check used two simulated touch pointers at 390 × 844. The left stick and Drift button both held pointer capture, the scooter reached 15 km/h, the stick returned to center on release, and the browser reported no errors. Input on physical phones still needs field testing.

**Final simulation repeat.** A separate accelerated check on the M6 content ran the same 36,000 ticks with a render every 600 ticks and a sample every 3,600. The 600 simulated seconds took 31.458 wall seconds. No errors occurred. The longest traffic stop was 5.183 seconds, the least distance travelled was 2,134.88 m and all 10 samples showed 58 geometries and seven textures. The collected heap changed from 8.906 to 9.269 MB, or from 9.215 to 9.269 MB after three simulated minutes of warmup.
