import RAPIER from '@dimforge/rapier3d-compat'
import { Wall, step, Point } from './math'
export async function physics(walls: Wall[], city = false) {
  await RAPIER.init()
  const world = new RAPIER.World({ x: 0, y: -18, z: 0 })
  world.timestep = step
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(city ? 1100 : 200, 0.5, city ? 1100 : 200)
      .setFriction(0)
      .setTranslation(0, -0.5, 0),
  )
  for (const v of walls) {
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(v.w / 2, v.h / 2, v.d / 2)
        .setTranslation(v.x, v.h / 2, v.z)
        .setRotation({ x: 0, y: Math.sin(v.a / 2), z: 0, w: Math.cos(v.a / 2) }),
    )
  }
  if (!city)
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24
      world.createCollider(
        RAPIER.ColliderDesc.cuboid(11, 5, 1)
          .setTranslation(Math.sin(a) * 149, 5, Math.cos(a) * 149)
          .setRotation({ x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) }),
      )
    }
  const body = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic().lockRotations().setCcdEnabled(true).setTranslation(0, 0.9, 55.2),
  )
  const hull = world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.35).setFriction(0), body)
  function teleport(p: Point) {
    body.setTranslation({ ...p, y: 0.931 }, true)
    body.setLinvel({ x: 0, y: 0, z: 0 }, true)
  }
  function shape(w: number, l: number, foot: boolean) {
    hull.setShape(foot ? new RAPIER.Capsule(0.55, 0.35) : new RAPIER.Cuboid(w, 0.9, l))
  }
  return { world, body, shape, teleport }
}
