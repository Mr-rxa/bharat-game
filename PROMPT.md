# BHARAT: autonomous game build kit

## A. Setup (once, before the run)

1. You need a ChatGPT plan that includes GPT-6.3 Astra (Plus or higher). Free and Go don't.
2. On GitHub, create a public repo named `bharat-game` with a README.
3. In the repo: Settings → Pages → Source → **GitHub Actions**.
4. Open chatgpt.com/codex in your browser, connect GitHub, and create an environment for `bharat-game`. Turn on agent internet access so it can install tools.
5. Select **GPT-6.3 Astra**, reasoning **High** or above if your plan offers it.
6. Paste everything in section B as one task.
7. When it finishes, tap **Create PR**, then **Merge**. Don't edit any code.
8. After the GitHub Action turns green, your link is `https://mr-rxa.github.io/bharat-game/`.

## B. Master prompt

```
You are the sole developer of a game: designer, programmer, artist, sound designer and QA.
No human will answer questions, write code, supply assets or fix bugs.

AUTONOMY RULES
- Never ask for clarification or approval. Decide, and record the decision in docs/AUTONOMY_LOG.md.
- If something fails, debug it. After three failed attempts, choose a simpler approach and log why.
- Do not stop at a plan, a skeleton or placeholders. Stop only when DEFINITION OF DONE is met, or you are truly blocked or out of budget. In that case leave a working build and list what is missing.
- Save this brief as PROMPT.md in the repo.
- Never claim anything was tested unless you ran it.

PRODUCT
"BHARAT: Monsoon Circle", a 3D open-world browser game set in an original district inspired by
Delhi's Connaught Place: concentric ring roads, radial roads, white colonnades, a central park,
street stalls, a metro entrance and a surrounding market belt. No real brands, logos or people.

MUST HAVE
1. Third-person character: walk, run, jump, smooth camera that never clips through buildings.
2. Three drivable vehicles (SUV, auto-rickshaw, scooter), each handling differently; enter/exit;
   suspension, drifting, collision response, damage.
3. Left-hand traffic that follows lanes, obeys signals, brakes for obstacles and never gridlocks.
4. Pedestrians who walk routes and jump out of the way.
5. A 3-level wanted system with police pursuit and escape.
6. A 6-mission story about a young delivery rider, with dialogue, checkpoints, timer, cash,
   vehicle upgrades and a clear ending. Free roam afterwards.
7. Day/night, monsoon rain with wet roads and reduced grip, thunder.
8. Synthesised WebAudio: engines, horns, rain, crowd, UI and an original music loop.
9. Title screen, pause menu, settings (graphics, volume, controls), minimap, tutorial,
   save/load, English and Hindi text.
10. Keyboard, mouse and multi-touch controls. Portrait and landscape.

ART DIRECTION
Warm, stylised, cinematic. A consistent palette, soft shadows, dusk glow, lit windows,
puddle reflections, detailed silhouettes. Nothing may look like an untextured box.
Generate models and textures in code. Any outside asset must be CC0, recorded in CREDITS.md.

TECHNOLOGY
Vite, TypeScript (strict), Three.js, Rapier physics. Modular folders: core, player, vehicles,
traffic, npc, police, missions, world, weather, audio, ui, save. Data-driven missions.
Fixed-timestep simulation. Instancing, LOD and object pooling. Vite base set to './'.
No backend and no API keys.

BUDGETS
Under 200 draw calls and 400k triangles in the busiest view; initial download under 6 MB;
target 30 fps on a mid-range phone and 60 on a laptop. Report only what you actually measured.

TESTING
- Unit tests for physics helpers, traffic logic, mission state and save data.
- Playwright tests at 390x844 and 1920x1080: no console errors; a bot completes all six
  missions through a debug hook that is disabled in production.
- After each milestone take screenshots, inspect them, write five weaknesses, fix them.
- 10-minute automated soak test: no crash, stuck traffic or memory growth.

MILESTONES (commit after each, only with tests passing)
M1 world and character. M2 vehicles and camera. M3 traffic and pedestrians.
M4 missions, police and save. M5 art, weather and audio. M6 performance, polish, deploy.
Then do a full critic pass as a strict contest judge, score fun, visuals, controls,
originality and stability out of 10, and improve everything below 8.

DELIVERY
Add a GitHub Actions workflow that builds, tests and deploys to GitHub Pages on push to main.
Write README.md (how to play), docs/AUTONOMY_LOG.md (decisions, failures, fixes),
docs/TEST_REPORT.md (commands run and real results) and CREDITS.md.

DEFINITION OF DONE
All ten features work, the six missions can be completed, tests and production build pass,
no console errors, documents are written and the deploy workflow is ready.
Start now.
```

## C. Only if it stops early (and the rules allow a second prompt)

```
Continue the brief in PROMPT.md until the Definition of Done is met. Make all decisions yourself.
```

## D. Proof to submit

The repo link, the playable link, the commit history, `docs/AUTONOMY_LOG.md` and the Codex task history.