import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { step, delta, cast, offset, dist, Wall, Point } from '../core/math'
import { rider } from './rider'
import { physics } from '../core/sim'
import { fleet } from '../vehicles/fleet'
import { drive, crash } from '../vehicles/drive'
export async function controller(scene: T.Scene, walls: Wall[], city = false) {
  const player = rider(city)
  scene.add(player.root)
  const sim = await physics(walls, city),
    { rides, nearest } = fleet(scene, city)
  const c = {
    braking: false,
    turbo: false,
    first: false,
    yaw: Math.PI / 2,
    pitch: 0.206,
    heading: Math.PI / 2,
    phase: 0,
    mounted: -1,
    look: 0,
    impact: 0,
    speed: 0,
    level: 0,
  }
  const pos = new T.Vector3(0, 0, 55.2)
  const ride = () => rides[c.mounted]
  function warp(p: Point, a = c.heading) {
    sim.teleport(p)
    pos.set(p.x, 0, p.z)
    c.heading = c.yaw = a
    if (ride()) {
      const m = ride().state
      m.heading = m.travel = a
      m.speed = 0
      ride().p.copy(pos)
    }
  }
  function interact(preferred?: number) {
    const v = ride()
    if (v) {
      if (Math.abs(v.state.speed) > 2) return false
      const a = v.state.heading + Math.PI / 2,
        exit = cast(pos, a, 2, walls) > 1.7 ? a : a + Math.PI
      if (cast(pos, exit, 2, walls) < 1.7) return false
      sim.hull.setShape(new RAPIER.Capsule(0.55, 0.35))
      v.state.speed = 0
      c.mounted = -1
      warp(offset(pos, exit, 1.7))
    } else {
      const i = preferred ?? nearest(pos)
      if (i < 0) return false
      c.mounted = i
      sim.hull.setShape(
        new RAPIER.Capsule(0.9 - [0.49, 0.78, 0.89, 0.88, 0.89][i], [0.49, 0.78, 0.89, 0.88, 0.89][i]),
      )
      warp(rides[i].p, rides[i].state.heading)
    }
    return true
  }
  function move(up: number, side: number, fast: boolean, jump: boolean, rain: number) {
    const v = ride(),
      m = v?.state
    const grounded = sim.body.translation().y < 0.93
    c.impact = 0
    if (v) {
      const radius = Math.hypot(pos.x, pos.z),
        edge = Math.min(Math.abs(radius - 50), Math.abs(radius - 101))
      if (c.braking) {
        m.speed = Math.sign(m.speed) * Math.max(0, Math.abs(m.speed) - step * 21)
        up = 0
      }
      drive(
        m,
        up,
        side,
        jump,
        rain,
        c.level + (c.turbo ? 6 : 0),
        (!city && edge > 7.55 ? 0.053 : 0) +
          Math.sin(pos.x * 3 + pos.z * 3) * Math.min(0.028, 0.002 * Math.abs(m.speed)),
      )
      c.heading = m.heading
      c.speed = m.speed
      c.look -= step
      if (c.look < 0) c.yaw += delta(c.heading, c.yaw) * step * (Math.abs(m.speed) > 1 ? 5 : 1.3)
    } else {
      c.speed = up || side ? (fast ? 7.3 : 3.6) : 0
      if (c.speed) c.heading += delta(c.yaw + Math.atan2(side, up), c.heading) * 0.32
    }
    const angle = v ? m.travel : c.heading
    const vx = Math.sin(angle) * c.speed,
      vz = Math.cos(angle) * c.speed
    sim.body.setLinvel({ x: vx, z: vz, y: !v && grounded && jump ? 6 : sim.body.linvel().y }, true)
    sim.world.step()
    const p = sim.body.translation(),
      vel = sim.body.linvel()
    pos.set(p.x, p.y - 0.9, p.z)
    if (v) {
      const force = Math.hypot(vx - vel.x, vz - vel.z)
      if (crash(m, force)) c.impact = force
      v.p.set(p.x, 0, p.z)
      v.group.rotation.y = c.heading
      v.mesh.position.y = m.spring
      v.mesh.rotation.x = m.wear * 0.00054
      v.mesh.rotation.z = m.tilt
    }
    for (const other of rides) {
      if (other === v) continue
      const r = (other.state.kind === 'scooter' ? 0.43 : 0.96) + (c.mounted >= 2 ? 1.46 : v ? 0.88 : 0.38)
      const gap = dist(pos, other.p)
      if (gap < r && gap > 0.001) {
        const q = offset(other.p, Math.atan2(pos.x - other.p.x, pos.z - other.p.z), r + 0.01)
        sim.body.setTranslation({ ...q, y: p.y }, true)
        pos.x = q.x
        pos.z = q.z
        if (v && crash(m, Math.abs(m.speed))) c.impact = Math.abs(c.speed)
      }
    }
    player.root.visible = !v || c.mounted === 0
    player.root.position.copy(pos)
    player.root.rotation.set(0, c.heading, 0, 'YXZ')
    if (v) {
      player.root.position.y = 0.026 + m.spring
      player.root.rotation.z = m.tilt
      player.root.translateZ(-0.23)
    }
    c.phase += c.speed * step * 1.98
    player.animate(c.phase, c.speed, !grounded, !!v)
  }
  let boom = 5
  function follow(camera: T.PerspectiveCamera, dt: number) {
    const v = ride(),
      wanted = (v ? 7.4 : 4.67) * (camera.aspect < 0.8 ? (city ? 1.66 : 1.39) : 1)
    if (c.first) {
      const a = c.pitch - 0.17
      camera.position.set(
        pos.x - (c.mounted === 0 ? 0.31 : 0) * Math.sin(c.heading),
        pos.y + (v ? [1.67, 1.44, 1.51, 1.28, 1.62][c.mounted] : 1.65),
        pos.z - (c.mounted === 0 ? 0.31 : 0) * Math.cos(c.heading),
      )
      camera.lookAt(pos.x + Math.sin(c.yaw), camera.position.y - Math.tan(a), pos.z + Math.cos(c.yaw))
      player.root.visible = false
      for (const o of rides) o.mesh.visible = o !== v || c.mounted === 0
      return
    }
    const clear = cast(pos, c.yaw + Math.PI, wanted, walls, 0.35)
    boom = Math.min(clear, boom + dt * (city ? 24 : 8))
    const y = pos.y + (v ? 1.53 : 1.31)
    camera.position.set(
      pos.x - boom * Math.sin(c.yaw),
      y + boom * Math.tan(c.pitch) + (v ? 0.77 : 0),
      pos.z - boom * Math.cos(c.yaw),
    )
    camera.lookAt(pos.x, y, pos.z)
    player.root.visible = boom > 0.84 && (!v || c.mounted === 0)
    if (v) v.mesh.visible = boom > 1.65
    for (const o of rides) if (o !== v) o.mesh.visible = dist(o.p, camera.position) > 1.65
  }
  return { actor: player, pos, c, move, rides, nearest, follow, interact, warp, ride }
}
export type Player = Awaited<ReturnType<typeof controller>>
