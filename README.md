# BHARAT · Monsoon Circle

![Illustrated title screen with Aadi overlooking the arcade](docs/qa/Title.jpg)

A storm has knocked out the neighborhood radio station. Ride as Aadi, a courier on his first shift, and help Mira and Rafi get a transmitter to the park. The six jobs take you through 19 stops along two ring roads, eight avenues and a market inspired by central Delhi.

## Play

Start a game or continue your local save. Tap **हिन्दी** on the opening screen to play in Hindi. The first scooter is next to Aadi. Follow the dotted route on the map and enter the gold circle at each stop. The gold chevron shows the destination, which can be around a corner. Cyan dots are your other parked rides.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move, accelerate or reverse | WASD or arrows | Left stick |
| Look around | Drag the scene, R to recenter | Swipe the scene |
| Run | Hold Shift | Hold Run |
| Jump or drift | Space | Jump or Drift |
| Enter or exit | Stop near a ride and press E | Tap Ride or Exit |
| Slow down | Opposite direction | Hold Brake |
| Horn | H | Horn |
| Pause | Esc, P or pause button | Pause button |

**Earn and spend.** Each job pays cash. Arrive at the final stop in the vehicle shown on the job card for a ₹100 tip. The scooter turns quickly, the auto is easy to control at low speed and the SUV has the highest top speed. Rain reduces grip. Park and open Pause to switch rides, upgrade the whole fleet or return to the depot for repairs. Switching requires space and a clear police record.

**Escape.** Hard impacts can raise the pursuit level to three stars. Once the initial pursuit has started, get more than 29 m from all pursuing units and stay clear for five seconds. Stopping near a patrol for three seconds costs up to ₹100.

**Keep progress.** One local slot saves on checkpoints, every six simulation seconds, on pause and when leaving. A failed timer resets the clock for the remaining stops. Once the station comes back on air, stay in the district for free roam. New Game asks before replacing progress. Storage is per browser and origin. Keep using the same link to continue.

## Run locally

Use Node.js 22.12+ or 24 and a current WebGL 2 browser. No server-side application, keys or runtime asset downloads are needed.

```sh
npm ci
npm run dev
```

Open the printed local URL. Use Low graphics to reduce pixel count and disable reflections and directional shadows. The default Balanced setting uses a capped pixel ratio and cached lighting. High increases resolution and refreshes puddles more frequently.

```sh
npm test
npm run build
npx playwright install --with-deps chromium
npm run e2e
npm run smoke
npm run soak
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
