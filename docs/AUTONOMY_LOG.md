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
