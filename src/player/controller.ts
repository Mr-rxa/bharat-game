import * as T from 'three'
import { box, size, sweep, wallIndex, type Box } from '../core/contact'
import { step, delta, cast, offset, dist, Wall, Point } from '../core/math'
import { rider } from './rider'

import { fleet } from '../vehicles/fleet'
import { drive, crash } from '../vehicles/drive'
export async function controller(scene: T.Scene, walls: Wall[], city = false, fixtures: Wall[] = []) {
  const player = rider(city)
  scene.add(player.root)
  const sim = city ? undefined : await (await import('../core/sim')).physics(walls),
    near = wallIndex(city ? [...walls, ...fixtures] : []),
    { rides, nearest } = fleet(scene, city)
  const c = {
    braking: false,
    turbo: false,
    first: false,
    yaw: Math.PI / 2,
    pitch: city ? 0.174 : 0.206,
    heading: Math.PI / 2,
    phase: 0,
    mounted: -1,
    look: 0,
    impact: 0,
    speed: 0,
    level: 0,
  }
  const pos = new T.Vector3(0, 0, 55.2)
  let vertical = 0
  const ride = () => rides[c.mounted]
  function warp(p: Point, a = c.heading) {
    vertical = 0
    c.speed = 0
    sim?.teleport(p)
    pos.set(p.x, 0, p.z)
    c.heading = c.yaw = a
    if (ride()) {
      const m = ride().state
      m.heading = m.travel = a
      m.speed = 0
      ride().p.copy(pos)
      ride().group.rotation.y = a
    }
  }
  function interact(preferred?: number) {
    const v = ride()
    if (v) {
      if (Math.abs(v.state.speed) > 2) return false
      const a = v.state.heading + Math.PI / 2,
        exit = cast(pos, a, 2, walls) > 1.7 ? a : a + Math.PI
      if (cast(pos, exit, 2, walls) < 1.7) return false
      sim?.shape(0, 0, true)
      v.state.speed = 0
      c.mounted = -1
      warp(offset(pos, exit, 1.7))
    } else {
      const i = preferred ?? nearest(pos)
      if (i < 0) return false
      c.mounted = i
      const [w, l] = size[rides[i].state.kind]
      sim?.shape(w, l, false)
      warp(rides[i].p, rides[i].state.heading)
    }
    return true
  }
  function bounds() {
    return box(pos, c.heading, ride()?.state.kind ?? 'foot')
  }
  function parked() {
    return rides.filter((o) => o !== ride()).map((o) => box(o.p, o.state.heading, o.state.kind))
  }
  const twoWheels = () => c.mounted === 0 || c.mounted === 5
  function move(
    up: number,
    side: number,
    fast: boolean,
    jump: boolean,
    rain: number,
    obstacles: Box[] = [],
  ) {
    const v = ride(),
      m = v?.state
    const grounded = pos.y < 0.03 && vertical <= 0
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
      if (c.look < 0)
        c.yaw += delta(c.heading, c.yaw) * step * (city && c.first ? 12 : Math.abs(m.speed) > 1 ? 5 : 1.3)
    } else {
      c.speed = up || side ? (fast ? 7.3 : 3.6) : 0
      if (c.speed) c.heading += delta(c.yaw + Math.atan2(side, up), c.heading) * 0.32
    }
    const angle = v ? m.travel : c.heading
    const vx = Math.sin(angle) * c.speed,
      vz = Math.cos(angle) * c.speed
    const body = bounds()
    let force = 0
    if (sim) {
      sim.body.setRotation({ x: 0, y: Math.sin(c.heading / 2), z: 0, w: Math.cos(c.heading / 2) }, true)
      sim.body.setLinvel({ x: vx, z: vz, y: !v && grounded && jump ? 6 : sim.body.linvel().y }, true)
      sim.world.step()
      const p = sim.body.translation(),
        vel = sim.body.linvel()
      body.x = p.x
      body.z = p.z
      pos.y = p.y - 0.9
      force = Math.hypot(vx - vel.x, vz - vel.z)
    } else {
      if (!v && grounded && jump) vertical = 6
      vertical -= 18 * step
      pos.y = Math.max(0, pos.y + step * vertical)
      if (!pos.y) vertical = 0
    }
    const all = parked()
    if (v || city) all.push(...obstacles)
    const lost = sweep(body, sim ? 0 : vx * step, sim ? 0 : vz * step, near, all)
    if (sim && (body.x !== pos.x || body.z !== pos.z)) {
      const prev = sim.body.translation()
      if (body.x !== prev.x || body.z !== prev.z) {
        force = Math.max(
          force,
          Math.min(Math.abs(c.speed), Math.hypot(prev.x - body.x, prev.z - body.z) / step),
        )
        sim.body.setTranslation({ x: body.x, y: prev.y, z: body.z }, true)
      }
    }
    pos.x = body.x
    pos.z = body.z
    if (v) {
      force = Math.max(force, lost / step)
      if (force > 0.001) {
        const speed = m.speed
        if (crash(m, force)) {
          c.impact = force
          if (force < Math.abs(speed) * 0.8) m.speed = speed * Math.max(0, 1 - force / Math.abs(speed))
        } else m.speed = Math.sign(speed) * Math.max(0, Math.abs(speed) - force)
        c.speed = m.speed
      }
      v.p.set(pos.x, 0, pos.z)
      v.group.rotation.y = c.heading
      v.mesh.position.y = m.spring
      v.mesh.rotation.x = m.wear * 0.00054
      v.mesh.rotation.z = m.tilt
    }
    player.root.visible = !v || twoWheels()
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
      wanted = (v ? (city ? 6.55 : 7.4) : 4.67) * (camera.aspect < 0.8 ? (city ? 1.53 : 1.39) : 1)
    if (c.first) {
      const a = c.pitch - 0.17
      camera.position.set(
        pos.x - (twoWheels() ? 0.31 : 0) * Math.sin(c.heading),
        pos.y + (v ? [1.67, 1.44, 1.51, 1.28, 1.62, 1.67][c.mounted] : 1.65),
        pos.z - (twoWheels() ? 0.31 : 0) * Math.cos(c.heading),
      )
      camera.lookAt(pos.x + Math.sin(c.yaw), camera.position.y - Math.tan(a), pos.z + Math.cos(c.yaw))
      player.root.visible = false
      for (const o of rides) o.mesh.visible = o !== v || twoWheels()
      return
    }
    const clear = cast(pos, c.yaw + Math.PI, wanted, walls, 0.35)
    boom = Math.min(clear, boom + dt * (city ? 24 : 8))
    const y = pos.y + (v ? (city ? 1.36 : 1.53) : 1.31)
    camera.position.set(
      pos.x - boom * Math.sin(c.yaw),
      y + boom * Math.tan(c.pitch) + (v ? (city ? 0.57 : 0.77) : 0),
      pos.z - boom * Math.cos(c.yaw),
    )
    camera.lookAt(pos.x, y, pos.z)
    player.root.visible = boom > 0.84 && (!v || twoWheels())
    if (v) v.mesh.visible = boom > 1.65
    for (const o of rides) if (o !== v) o.mesh.visible = dist(o.p, camera.position) > 1.65
  }
  return {
    bounds,
    parked,
    near,
    actor: player,
    pos,
    c,
    move,
    rides,
    nearest,
    follow,
    interact,
    warp,
    ride,
  }
}
export type Player = Awaited<ReturnType<typeof controller>>
