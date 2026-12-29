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

The narrative follows Aadi during a community radio outage. Timers restart at the most recent stop, upgrades apply to the fleet, and all modes permit foot travel. Major collisions raise heat. Police navigate toward the player via the nearest spoke. A free depot recovery avoids stranding a ride. Local storage saves one reversible checkpoint slot, including vehicles, wear, cash, mission, stop and remaining time. Pursuits reset on reload.

## M5 · Monsoon and poster

Inspected wet gameplay and the wide and phone title screens. The first module split accidentally overwrote the background generator. Restored it and now keep the rider and street in separate modules.

1. The Start button contacted an auto. Moved the auto farther down the road.
2. The phone crop cut the rider’s arm. Shifted and reduced the poster on tall screens.
3. Birds intersected the wires. Lowered their flight path.
4. Heavy canopy concealed the sunset silhouette. Opened the avenue.
5. Only a sliver of sun was visible while playing. Lowered the sky light disc.

The illustrated menu loads before the 3D bundle. Game materials use a low-resolution second camera for puddle reflections on Balanced and High. Low skips that pass. A repeating 336-second day and 142-second monsoon vary independently. All sound uses oscillators, envelopes and a generated filtered noise buffer.
