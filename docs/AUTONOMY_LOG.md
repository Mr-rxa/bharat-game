# Decision and review log

The requested public repository was empty when cloned. Work starts on main. Section B of the uploaded kit governs the game. The complete kit is preserved in PROMPT.md. No imported art, sound, fonts or maps. The fictional district is compact enough to cross on foot.

## M1 · First street

Inspected the initial frame and the corrected street in Chromium. Five changes follow.

1. A tan polygon hid the city. Raised the column capacity from 360 to 420 for 392 pairs and added a capacity check.
2. Software rendering spent time on invisible streets. Cull pooled detail by distance and direction.
3. Flat pavement lacked depth. Added cached soft directional shadows in addition to foot and tree shading.
4. Shop names were hidden by canopies. Lowered their attachment points.
5. Blank end walls faced the avenues. Wrapped shop art onto the ends.

Movement uses a fixed 60 Hz Rapier capsule. Camera tests use oriented slabs expanded past the near plane. Shadows are cached around the player and moving objects use contact shading.

## M2 · Chase camera

Inspected the mounted scooter view.

1. Parked auto blocked the first acceleration. Moved it out and turned the scooter toward the lane.
2. Cached shadows would stay behind on departure. Use mobile contact shadows for the fleet.
3. Tail lamp blended with the paint. Enlarged it and added a highlight.
4. Flat rickshaw roof needed seams. Added rear frame rods.
5. The rider obscured immediate obstacles. Raised the follow boom and lowered the aim slightly.

Vehicle speeds, steering, slip, rebound, wear and suspension are arcade simulations. The player switches the size of the Rapier contact hull when boarding. It approximates the long vehicle bodies. Remote push dry run could not read a GitHub username. Continue with the local clone and prepare a portable history.

## M3 · Street activity

Reviewed the populated view and signal logic.

1. Signal bulbs were buried. Shifted them to the front of the housing.
2. Scooter hid behind the character. Offset it for a clear boarding cue.
3. Distant traffic looked detached. Broadened pooled contact shadows.
4. Pedestrians crowded one radius. Split the two sidewalk tracks.
5. Columns obscured wide names. Repeated short shop lettering between them.

48 traffic agents use continuous left-side loops on the two rings. Spokes are open shortcuts for the player. Timed phases alternate ring priority, queues hold behind the stop line, and cars ease around persistent obstructions. Added a 90-second simulation regression for a blocked lane. The 74 walkers jump and sidestep. They are nonviolent scenery.

## M4 · Courier story

Checked the 390 × 844 HUD. A narrow desktop screenshot exposed overlaps which would be missed by touch emulation alone.

1. Keyboard hints overlapped the map. Split compact desktop and touch rules.
2. The boarding prompt competed with hints. Raised the compact action.
3. Narrow screens needed touch affordances. Auto mode now checks width as well as pointer type.
4. The scooter was cropped. Widened portrait camera framing.
5. A projected target could touch the radio caption. Reserved vertical space above pins.

The narrative follows Aadi during a community radio outage. Timers restart at the most recent stop, upgrades apply to the fleet, and all modes permit foot travel. Major collisions raise heat. Police navigate toward the player via the nearest spoke. A free depot recovery avoids stranding a ride. Local storage saves one checkpoint slot, including vehicles, wear, cash, mission, stop and remaining time. Pursuits reset on reload.

## M5 · Monsoon and poster

Inspected wet gameplay and the wide and phone title screens. The first module split accidentally overwrote the background generator. Restored it and now keep the rider and street in separate modules.

1. The Start button contacted an auto. Moved the auto farther down the road.
2. The phone crop cut the rider’s arm. Shifted and reduced the poster on tall screens.
3. Birds intersected the wires. Lowered their flight path.
4. Heavy canopy concealed the sunset silhouette. Opened the avenue.
5. Only a sliver of sun was visible while playing. Lowered the sky light disc.

The illustrated menu loads before the 3D bundle. Game materials use a low-resolution second camera for puddle reflections on Balanced and High. Low skips that pass. A repeating 336-second day and 142-second monsoon vary independently. All sound uses oscillators, envelopes and a generated filtered noise buffer.

## M6 · Playability, performance and release

Inspected 1920 × 1080, 390 × 844, 844 × 390, a night frame and the release poster.

1. The initial bot tried to run through the market block on job two. It was following a straight line like the map did. Both now use a shared route planner with short chords around the rings and a turn at the correct spoke.
2. The text for slowing down on a phone did not provide braking. Holding Brake now actively decelerates. Keyboard users can countersteer and reverse.
3. Returning to the starting area for each vehicle discouraged experimentation. Added a free ride switch in the pause menu, with clearance, motion and pursuit checks.
4. Flat roofs, unlit lamps and the map edge weakened the street silhouette. Added upper windows, sky glow, lamp halos, festoon lights, landscaping and a perimeter skyline. Expanded building collision volumes to include the front colonnade.
5. The 3D courier and poster had mismatched gear. Matched the helmet, scarf, jacket, backpack and straps. Added vehicle preferences with a ₹100 optional incentive to vary the six runs.

The course has 19 stops, correcting an initial test expectation of 17. The first completed run exposed that counting error. The next run passed at both sizes. A Cloud restart ended the first soak after eight recorded minutes. A separate run started at zero. See TEST_REPORT.md for the measurement scope.

The checkout started empty. Public reads worked but the shell GitHub login was unavailable. The subsequently connected GitHub account confirmed ownership and push access. Initialized the requested README, replayed the milestones through GitHub’s Git data service and checked the fetched tree against the workspace. The PR targets main as specified by the setup guide. Publishing is separate from the private preview.

## Contest review

Subjective scores out of ten. The second score is my evaluation after the changes, with limitations listed for further playtesting.

| Area | First | Revised | Evidence and remaining limit |
| --- | ---: | ---: | --- |
| Fun | 7 | 8 | Added fleet switching and vehicle bonuses. A short courier campaign still relies on navigation and driving. |
| Visuals | 7 | 8 | Matched the title illustration and in-game outfit, added lamps and roofline detail. Facades reuse an atlas. |
| Controls | 7 | 8 | The map routes around blocks, touch braking is explicit and the camera backs away smoothly. Tight clearance can shorten the boom. |
| Originality | 8 | 8 | The monsoon radio relay, illustrated title and generated district give the ride a local identity. |
| Stability | 7 | 8 | Camera, traffic, saves and full campaign routes have regressions. No physical-device frame-rate measurement. |

## CI follow-up

GitHub Actions run 52529533177 failed at checkout before the tests started. The merge ref existed, and Git identified the repository object format as SHA-256. The checkout action changelog records support for that format in 6.0.3. Updated checkout and setup-node to v7. The game files and tests are unchanged.

Run 52529822945 passed checkout and npm installation. Playwright 1.56.1 did not support the hosted runner’s Ubuntu 26.04 browser installation. Pinned verification to Ubuntu 24.04 and selected the runner’s Chrome via CHROME_PATH, the same browser override exercised locally. The Playwright install command is retained as a fallback on the supported OS.

## Delhi Streets expansion

The follow-up requested a playable real district, street-level driving, reactive adult audio and more reasons to return. I chose Connaught Place because its geography connects to the original story. Play Delhi opens the new open world directly. Monsoon Circle retains its save, six missions and stylized district. Artwork, vehicles, code and missions are original. No commercial game's assets or characters were copied.

- The playable area measures roughly 1.78 by 1.84 km. It uses a compact, attributed OSM extract and runs locally. OSM data is ODbL, an exception to the first brief's procedural-only asset preference to accommodate real streets. The map links to a Google panorama request using the game position and heading. A network connection and nearby imagery are needed there. The engine draws its own scene.
- The first converter incorrectly included the underground Rajiv Chowk station as an above-ground obstacle. Filtering underground layers and zero above-ground levels restored the park. Early screenshots showed empty stretches along the ring. Several shopping blocks were mapped as multipolygon relations. Joining their outer ways restored the arcades. The model simplifies courtyards, lane widths, flyovers and service roads. Some signs, stalls and vegetation are decorative and can be crossed. Traffic is pooled locally and can recycle stalled cars after 18 seconds. GPS favours signed directions while permitting some arcade shortcuts.
- The Sound skill requires consent to create a private saved voice in an unsupported language. The autonomous brief precluded requesting a new voice. I made four original instrumental stings and used browser speech and captions for short Hindi and Hinglish reactions. Explicit lines and local clips are opt-in. Users can switch sounds off. No viral recordings or celebrity voice imitations are included.
- Exploration, clean drifts, escaping police, paying jobs, engine upgrades and personal records provide replay goals. There are no paid odds, streak losses, artificial waits or notifications.
- First review found missing storefronts, a sparse foreground, an unclear first-person view, no local patrol markers and tiny map type. I imported more outlines, added cart vendors, extended tree and colonnade visibility, brought the scooter bars into view, marked patrols and enlarged labels. During verification two routing tests used the same imported function name. Aliasing the Delhi router fixed the test collision without changing classic navigation.
- On the Cloud Chromium installation, direct local file navigation returned ERR_BLOCKED_BY_ADMINISTRATOR. The offline file can also be served from a local HTTP origin. The published game uses normal HTTPS.

## Delhi Streets mobile action update

Free roam is the starting point. New players get a sedan, returning players keep their saved selection and the courier story remains a separate choice. A local fight can start directly from the street. Three waves, counters, loadout changes and tougher rematches reward timing. A closed-course race adds a moving opponent and a best time to beat. Three paint unlocks encourage trying different activities at the player's own pace.

- The first mobile layout placed Exit too close to Drift. Split steering and pedals across the screen, moved secondary controls and separated Exit in portrait. The on-foot layout swaps driving controls for a stick and combat actions.
- The chase camera cropped too much road on narrow screens. Reframed it and added a speed-sensitive field of view. Reduced glare on rear glass, added plates and brake light reflections and improved cloud and road shading.
- Leaving a car for combat could put it directly between the camera and the fighter. Moved the start to the side and adjusted the view. The ride can still occupy part of the screen near a fight.
- In a trial lap the player got stuck behind civilian traffic around gate ten while the rival had a clear route. Cleared the Inner Circle course for both cars during the duel and checked a full lap with steering inputs.
- The browser had no Hindi voice installed. Removed speech synthesis, selected six short excerpts from an existing human reading and normalized their volume. The recording, reader and cut points are listed in CREDITS.md. Players can supply their own local clips. No account, voice service or audio download is needed during play.

## Roads and vehicle update

- The old collision gate used centre distance and a 3 m/s speed threshold. Delhi now tests oriented rectangles on four axes. A spatial grid indexes walls and roadside fixtures. Swept player steps travel at most 29 cm before another contact check. Contact and damage have separate thresholds. A slow touch can stop a vehicle without charging a repair. Pedestrians yield, separate from nearby vehicles and move back toward their paths with damping. Patrols and the rival check their next position. Story mode retains Rapier with an oriented cuboid while driving.
- Story tests caught a second friction loss on the auto-rickshaw after the shape change. Removing ground friction lets the engine model account for rolling resistance. A regression test reproduces the Delhi bumper issue, then checks a high-speed impact, reload, cash deduction and persistence of a paid repair.
- Street props now check distance to entire nearby road segments. Lamp posts, stop lights, trees, stalls, support columns and signposts have physical footprints in Delhi. Signal phases share a clock across AI, the red-light check and rendering. Speed, wrong-way and signal penalties are fictional and only apply outside the closed race. Patrols reuse a blocked route for at least 550 ms. Two marked SUVs respond to the initial Delhi pursuit and up to four can respond at maximum heat.
- Original roadster and car geometry, smoother painted panels, leaf textures, glazing and lighting keep the game playable in the browser. No scanned vehicles, celebrity face, voice imitation or proprietary game assets were added. The adult setting defaults to existing CC0 English exclamations alongside recorded Hindi. Settings previously saved as Clean or Off are respected.
- The story-only Rapier payload previously dominated the common JavaScript chunk. Web builds load it separately and stream the matching binary. Cover art and recordings are separate cacheable assets. The offline export retains embedded assets. The Vite transform checks the pinned package initializer and fails the build if a dependency update changes it.
- Keyboard focus, paused rotation, saved damage, race messages, translated controls and startup failure handling were revised. Touch input clears on rotation. Releasing a second finger no longer resets the first finger's camera or joystick. An unavailable WebGL context or failed import offers a reload action. A reload clears partially initialized event handlers.

## Delhi graphics and street life

The driver spends most of each trip looking at the car, the road and the next junction. I put the extra geometry into the playable sedan, used a lighter mesh for traffic, and kept the new textures local. The road layout still uses the Delhi map. The eight shopfronts, trees and sky are visual interpretations of the setting. The sources and licences are in CREDITS.md.

1. The old box-shaped saloon had a flat roof and window blocks. I built the new shell from cross-sections and added flared arches, glazing, turning front wheels and rolling tyres. A side view exposed two extra pillar strips sticking through the glass. I removed them.
2. A new footprint test found a gap under the lightweight tyres, a wheel-well insert extending below ground and a diffuser fin beyond the rear collision limit. I changed the tyre segmentation, raised the inserts and shortened the fins. The same test checks both models.
3. The first wet-road pass reflected the entire street like a mirror. A second sample of the asphalt texture now controls the distribution of shallow puddles. Reflections fade near the edge of the camera projection. Lampposts cast warm pools at dusk.
4. The first interior hid the gauges behind the dashboard. I moved the instrument cluster and steering rim, verified both orientations and included a limited-rate rear camera on wider Balanced and High screens. The cabin has a separate rendering layer so it stays out of reflections. It is shared by the sedan, SUV and 4×4.
5. On Delhi pavements the old jump reaction fired even for parked cars. Walkers now step aside based on the driver's direction and speed, turn when blocked and separate as they pass. Limb animation follows distance travelled. Traffic brakes for people ahead. This is an approximation for a local crowd and does not model injuries or full-body rigid dynamics.

A first mobile test navigated away while I was editing a model and the development server reloaded. I reran the suite with the source held fixed.

## Connaught Place and free roam

- The district already used the road network and 948 simplified building outlines. Reprocessed the same map extract for 379 named businesses, eight numbered gates, the 63 m flagpole and 85 building records with a name or measured height. Only four of those records have a usable height in metres. For the others we use level counts when available and estimate missing levels. Ground-floor signage uses nearby names once and then falls back to generic labels. No live map service is required.
- Separated shop display windows from upper floors, added different treatments for office blocks and arcades, and used small photographic textures for paving, plaster and park ground. The first Gate 2 check showed a vendor canopy crossing the station sign. Reserved space around landmarks and checked Gates 2 and 7 again. The nearest cars now use full vehicle geometry. The simpler version returns beyond 19 m. On foot the original fictional character wears a jacket, sunglasses and jeans. Helmets remain on the two-wheelers.
- In Delhi free roam, driving mistakes can still cause fines and damage. Police respond when an attack actually connects. The optional Lose the tail event deliberately starts a pursuit. The separate courier story retains its original rules. Moved three-round waves to Events → Arena. Street mode binds the same individual pedestrian to a combat slot when struck. Attacks require a clear line to the target. An early test placed the player inside a parked sedan, so the test now moves parked vehicles away before staging a clear hit.
- A driver stops beside the vehicle and stays neutral until struck. Defeating that driver unlocks boarding. The matching vehicle slot takes on the traffic colour for the session, keeping wear, upgrades and the existing saved ride format. Two-wheel vehicles lose the seated commuter during the encounter. Moved the landscape jump control away from the boarding button.
- Delivery Kalesh exposes recording slots for race events. Added nine local sound slots in total and kept the existing credited voice tracks. The five weapons are original game items. No public figure, copied commercial game content or downloaded dialogue from that site is included.

## Raunak, opt-in reactions and mobile graphics

- Preserved the Delhi map files, story mode, vehicle saves, road rules and encounters. Retained the procedural courier in the separate story. Built a distinct creator character for Delhi. The Vlog button is an animated pose only. Clipping around the glasses in the first portrait capture was corrected by grouping facial geometry under the same neck pivot.
- The touch test found that traffic arriving during the pose could hijack the Ride action. HUD prompts and interaction now use the same distance check to prefer the closer owned ride. A challenged or unlocked car still takes precedence.
- Used Poly Haven for all imported mesh, HDRI and road material data. Simplified and quantized three meshes offline. Kept compressed WebP textures local, including packed normal and roughness data and a log-encoded sunset sky. Added façade variation and indexed instanced detail in 32 m cells. Existing fog, day/night, rain, shadows, near vehicle detail and reflection passes are still used.
- Replaced the old audio slots with original scripted Hindi lines spoken by a local formant synthesizer. Playback requires session-specific consent even for upgraded saves. Random selection excludes the last played line per event. The global lockout starts when playback actually starts. Muting interrupts pending and active lines. The online edition downloads voice clips only on demand. The single HTML edition embeds them.
- Auto starts at Balanced and measures render cadence. Two successive slow samples below 27 FPS reduce quality by one step. Eight above 44 raise it, with a ceiling of Balanced on touch devices. A final Eco step reduces the drawing buffer further. Manual presets still work. SwiftShader with throttling missed 30 FPS even in Eco. This remains a target pending physical Android profiling.
