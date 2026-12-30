# BHARAT · Delhi Streets

[Play in your browser](https://mr-rxa.github.io/bharat-game/)

**Meme audio starts off every time.** To hear the synthetic Hindi lines, open Pause → Meme sounds and confirm you are 18 or older.

![Dilli LX on Inner Circle at sunset](docs/qa/InnerCircle.jpg)

Choose **Play Delhi** to start free roam in Connaught Place. New players start in a Dilli LX sedan. Your previous vehicle selection carries over. Use **Weapons** on foot or choose **Events → Arena** to start a match. **Events → Ring duel** starts a race. The district covers roughly 3.3 km² around Rajiv Chowk. Roads and buildings use [OpenStreetMap](https://www.openstreetmap.org/copyright) data © OpenStreetMap contributors. Look for the numbered Rajiv Chowk Metro entrances, Central Park flagpole and shop names from the map. The game reconstructs façades, estimates missing heights and shifts some entrances and signs to keep the roads clear. Do not use game routes for real navigation.

| In Delhi | Keyboard | Touch |
| --- | --- | --- |
| Drive | WASD or arrows | Left and right arrows steer. Hold the gold pedal for gas. The other pedal brakes, then reverses. |
| Walk | WASD or arrows | Left stick |
| Vlog pose in free roam | B while standing still on foot | Vlog |
| Nitro | Hold N | Hold N₂O |
| Ready or holster weapons | F | Weapons or Holster |
| Strike, guard, switch weapons | Hold X, hold C, tap Q or 1–5 | Hit or Fire, Block, weapon button |
| First person or chase | V | 1P / 3P |
| Look around | Drag, R to reset | Swipe |
| Events | J | Events |
| GPS and Google Street View | M | Tap the minimap |
| Garage and upgrades | G | Pause, then Garage |
| Exit or board a ride | E while stopped | Exit or Ride |
| Take over a traffic vehicle | E near a slow driver, E again after winning | Stop driver, then Take ride |
| Drift or jump | Space | Drift or Jump |
| Run on foot | Shift | Run |
| Horn | H | Tap the speed readout |
| Menu | Esc or P | Pause |

**Try the cockpit.** In Play Delhi, use **1P** or **V** in the Dilli LX, Highway SUV or Aravali 4×4. Look around by dragging. The steering wheel and digital speedometer follow your inputs and car speed. Rotate to landscape on Balanced or High to see behind you in the live mirror. Use **3P** or **V** to return to the chase camera.

[Rajiv Chowk Gate 2](docs/qa/RajivChowk.jpg) · [Driver encounter](docs/qa/Driver.jpg) · [Driver’s seat](docs/qa/Cockpit.jpg) · [Phone view](docs/qa/PortraitDrive.jpg) · [Previous street view](docs/qa/Delhi.jpg)

**Choose a ride.** The garage now offers the Deccan 350 motorcycle alongside the City scooter, Delhi auto, Dilli LX sedan, Highway SUV and Aravali 4×4. These are original models with distinct dimensions, acceleration, turning and grip. Wear survives reloading. Repair all costs ₹100 and restores the entire fleet. The speed display shows the arcade speed limit and turns red when you exceed it.

**Road rules.** These are game rules and fictional prices. Ring duel runs on a closed circuit and is exempt.

| Violation | In-game fine, capped by available cash |
| --- | --- |
| Crossing a red stop line in the direction controlled by the light | ₹150 |
| Driving against a marked one-way direction for 1.5 seconds | ₹100 |
| Exceeding 70 km/h for two seconds | ₹75 |

In free roam, crashes, missed swings and traffic fines leave the wanted level unchanged. Landing the first hit on a person can trigger a pursuit. You can also choose **Lose the tail** to begin a chase directly. [Patrols](docs/qa/Patrol.jpg) can approach from in front and behind. Higher wanted levels can bring two additional SUVs from side roads. Break contact for five seconds after the initial chase to escape.

**Explore.** Tap a road on the large map to set a waypoint. Follow the gold chevrons. The external Google Street View link uses the simulated position and camera bearing. Imagery availability varies. No Google imagery is embedded. The game does not request your physical location.

**Earn cash.** Discover marked destinations for ₹75 each after your starting point. Chain a drift for more than six metres and straighten out without crashing to bank a bonus.

**On foot.** F readies your weapons. Press 1 for fists, 2 for the cricket bat, 3 for the paint pistol, 4 for a steel rod or 5 for the automatic paint carbine. Both paint weapons share an eight-shot magazine and reload automatically. Face someone and press X to strike. Pedestrians keep walking until you hit them. Tap Block as the red ring appears to counter.

**Take a ride.** On foot in free roam, approach slow traffic and tap **Stop driver** or press E. The driver gets out and waits. Defeat them and tap **Take ride** or press E near the vehicle. You can drive off during a pursuit. This replaces the matching vehicle in your six-ride fleet. Damage and upgrades carry over. Traffic paint lasts until you change the paint or reload. Holster before defeating the driver to let the vehicle go.

**Arena.** Select Events → Arena for three rounds of two, three and four opponents. F exits the match. Later victories increase difficulty and rewards. A win pays at least ₹600.

**Ring duel.** A closed-course one-lap race starts on Inner Circle. Pass under the twelve gold gates in order before the red rival finishes. A win pays ₹1,100. Your personal best is stored. In the garage, Car colours unlocks gold for a race win, pink for a fight win and jade for discovering all eleven landmarks.

**Other events.** Try Circle Sprint, stop your auto at both pins in Last Metro, deliver Chai Express without damage, shake a tail or race Delhi After Dark. Timers scale with route length from your starting point. Best times, landmark visits, wins, earnings, engine upgrades and last completed destination save locally. A reload ends the active job and restarts you at your depot.

**Meet [Raunak Verma](docs/qa/Raunak.jpg).** The fictional Delhi roast YouTuber wears a rust jacket with a microphone patch and carries a teal phone. Exit the car and tap Vlog while standing still with your weapons holstered. The selfie animation is cosmetic. It doesn’t access your camera or microphone. The classic story keeps its original courier.

**Sound.** The new lines cover near misses, crashes, pedestrian bumps, police pursuits, falls, idling, mission wins and mission failures. Each event has three variants. Only one line can play at a time, with a five-second gap between starts and no immediate repeat for the same event. Use the 18+ panel to mute, set voice volume or disable reactions. In-game previews share the same cooldown. The old personal audio slots and recorded voices are retired. See [credits](CREDITS.md) and [lines](src/audio/lines.json).

**Graphics.** The new Auto default starts at Balanced. It adjusts resolution, shadows, reflections and clutter distance toward a target of 30 FPS. Use Settings → FPS overlay to check the current speed and preset. The [throttled test](docs/TEST_REPORT.md) used software rendering and missed the target. Physical phone performance remains unverified. See [Delhi at night](docs/qa/DelhiNight.jpg).

## Monsoon Circle story


![Illustrated title screen with Aadi overlooking the arcade](docs/qa/Title.jpg)

A storm has knocked out the neighborhood radio station. Ride as Aadi, a courier on his first shift, and help Mira and Rafi get a transmitter to the park. The six jobs take you through 19 stops along two ring roads, eight avenues and a market inspired by central Delhi.


Choose Monsoon Circle or Continue Story to open the separate story save. Tap **हिन्दी** on the opening screen to play in Hindi. The first scooter is next to Aadi. Follow the dotted route on the map and enter the gold circle at each stop. The gold chevron shows the destination, which can be around a corner. Cyan dots are your other parked rides.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move, accelerate or reverse | WASD or arrows | Left stick |
| Look around | Drag the scene, R to recenter | Swipe the scene |
| Run | Hold Shift | Hold Run |
| Jump or drift | Space | Jump or Drift |
| Enter or exit | Stop near a ride and press E | Tap Ride or Exit |
| Slow down | Opposite direction | Hold Brake |
| Horn | H | Tap the speed readout |
| Pause | Esc, P or pause button | Pause button |

**Earn and spend.** Each job pays cash. Arrive at the final stop in the vehicle shown on the job card for a ₹100 tip. The scooter turns quickly, the auto is easy to control at low speed and the SUV has the highest top speed. Rain reduces grip. Park and open Pause to switch rides, upgrade the whole fleet or return to the depot for repairs. Switching requires space and a clear police record.

**Escape.** Hard impacts can raise the pursuit level to three stars. Once the initial pursuit has started, get more than 29 m from all pursuing units and stay clear for five seconds. Stopping near a patrol for three seconds costs up to ₹100.

**Keep progress.** One local slot saves on checkpoints, every six simulation seconds, on pause and when leaving. A failed timer resets the clock for the remaining stops. Once the station comes back on air, stay in the district for free roam. Restart Story asks before replacing progress. Storage is per browser and origin. Keep using the same link to continue.

## Run locally

Use Node.js 22.12+ or 24 and a current WebGL 2 browser. The web build serves textures alongside the game. The standalone HTML embeds them. No API keys or third-party asset requests are needed for driving.

```sh
npm ci
npm run dev
```

Open the printed local URL. Use Low graphics to reduce pixel count and disable reflections and directional shadows. Balanced uses a capped pixel ratio and cached lighting. High increases resolution and refreshes puddles more frequently. Select High before loading Delhi to enable multisample antialiasing on supported devices.

```sh
npm test
npm run build
npx playwright install --with-deps chromium
npm run e2e
npm run smoke
npm run soak
node tests/delhi-soak.mjs
node tests/patrol.mjs
node tests/voice-check.mjs
node tests/mobile-perf.mjs
npm run preview
```

For an existing Chromium installation on Linux, set `CHROME_PATH=/usr/bin/chromium` for the browser tests. The production output is `dist/`. Serve that directory over HTTP. Opening index.html directly from a file manager can block JavaScript modules.

Run `npm run offline` to build an optional single HTML edition with embedded scripts, styles and runtime licenses. Browser policies for local files vary. If necessary, serve the offline folder with a local static server.

## Publish

Set the repository’s **Settings → Pages → Source** to **GitHub Actions**. The [workflow](.github/workflows/pages.yml) verifies pull requests. Pushing to main runs the checks again and deploys the compiled site with relative paths. After deployment the [Pages address](https://mr-rxa.github.io/bharat-game/) serves the game.

## Project notes

- [Build decisions and review](docs/AUTONOMY_LOG.md)
- [Test results and limitations](docs/TEST_REPORT.md)
- [Milestone screenshots](docs/qa/)
- [Attribution](CREDITS.md)
- [Original build kit](PROMPT.md)
