import { box, contact, type Box } from '../core/contact'
import { poles, signal, stopLine, verge } from './roads'
import * as T from 'three'
import { edges, type Edge, spawn } from './network'
import { dist, offset, delta, rng, step, type Point } from '../core/math'
import { batch, Model, place, shade } from '../core/model'
import { vehicle } from '../vehicles/design'
import { crowd } from '../npc'
export const trafficColors = ['#f0eee0', '#0a9663', '#d65432', '#394b61', '#39638b', '#1c3240']
export const trafficKinds = ['sedan', 'auto', 'scooter', 'bike', 'jeep', 'suv'] as const
export const trafficBox = (car: Point & { slot: number; yaw: number }) =>
  box(car, car.yaw, trafficKinds[car.slot % trafficKinds.length])
export function streetscape(scene: T.Scene, near: (p: Point) => Box[]) {
  const random = rng(1219)
  let lights: Edge[] = [],
    local: Edge[] = [],
    origin = { x: 10000, z: 10000 }
  function refresh(p: Point) {
    if (dist(p, origin) < 33) return
    origin = { x: p.x, z: p.z }
    lights = [...poles.keys()].filter((e) => dist(e.b, p) < 150)
    local = edges.filter((e) => e.len > 5 && dist(p, e.a) < 153 && e.legal)
  }
  refresh(spawn)
  const pick = (p: Point, low: number, high: number) => {
    for (let i = 0; i < 45 && local.length; i++) {
      const e = local[Math.floor(random() * local.length)],
        d = dist(e.a, p)
      if (d > low && d < high) return e
    }
    return undefined
  }
  const pedestrians = crowd(
    scene,
    (_, p) => {
      const edge = pick(p, 18, 92) || pick(p, 0, 150) || edges[0]
      const angle = edge.angle + (random() > 0.5 ? Math.PI : 0)
      const base = offset(
        offset(edge.a, edge.angle, edge.len * 0.5),
        angle + Math.PI / 2,
        edge.w / 2 + 1.35 + random() * 1.3,
      )
      return { base: verge(base, 1) ?? base, angle, reach: edge.len * 0.43 }
    },
    near,
  )
  const cars = Array.from({ length: 26 }, (_, i) => ({
    hidden: false,
    held: false,
    unlocked: false,
    x: 9999,
    z: 9999,
    edge: edges[0],
    s: 0,
    yaw: 0,
    speed: 6,
    spin: 0,
    cruise: 6 + random() * 5,
    wait: 0,
    life: 0,
    slot: i,
  }))
  const meshes = trafficColors.map((c, i) =>
    batch(scene, vehicle(trafficKinds[i], c, false, true), cars.length),
  )
  // The closest vehicles use the same geometry as the fleet, including wheel children.
  // Keep two-wheel commuters on the lightweight mesh until the rider steps off.
  const detailed = trafficKinds.map((kind, i) => {
    const mesh = vehicle(kind, trafficColors[i])
    mesh.traverse((o) => (o.castShadow = false))
    return mesh
  })
  const close = cars.map((v) => {
    const model = detailed[v.slot % trafficKinds.length].clone()
    model.visible = false
    scene.add(model)
    return model
  })
  const shadows = batch(scene, shade(3.42, 5.05), cars.length)
  for (const item of [...meshes, shadows]) {
    item.frustumCulled = false
    item.castShadow = false
  }
  const pole = new Model().cyl('#283843', 0, 2, 0, 0.084, 4).box('#172837', 0, 3.76, 0, 0.53, 1.26, 0.5)
  const signals = batch(scene, pole.mesh(), 100)
  const bulbs = batch(
    scene,
    new T.Mesh(new T.SphereGeometry(0.206, 8, 6), new T.MeshBasicMaterial()),
    100,
  )
  signals.frustumCulled = bulbs.frustumCulled = false
  const colors = {
    red: new T.Color('#ff2020'),
    green: new T.Color('#57ff67'),
    amber: new T.Color('#ffae15'),
  }
  const lines = batch(scene, new Model().box('#eee6d9', 0, 0.034, 0, 1, 0.018, 0.21).mesh(), 100)
  lines.frustumCulled = false
  const dummy = new T.Object3D()
  function update(t: number, p: Point, parked: Box[], speed: number, closed = false) {
    refresh(p)
    const boxes = cars.map(trafficBox)
    function occupied(b: Box, car: (typeof cars)[number]) {
      return (
        near(b).some((q) => contact(b, q)) ||
        parked.some((q) => contact(b, q)) ||
        boxes.some((q, i) => i !== car.slot && !cars[i].hidden && contact(b, q))
      )
    }
    for (const car of cars) {
      if (car.held) {
        if (car.unlocked && dist(car, p) > 50) {
          car.held = car.unlocked = false
          car.x = car.z = 9999
        } else {
          car.speed = 0
          continue
        }
      }
      car.spin += (car.speed * step) / 0.35
      if (dist(car, p) > 160 || car.wait > 18) {
        const e = pick(p, car.life ? 83 : 19, 143)
        if (
          !e ||
          cars.some((v) => v !== car && dist(v, e.a) < 9) ||
          occupied(box(e.a, e.angle, trafficKinds[car.slot % trafficKinds.length]), car)
        ) {
          if (car.wait > 18) {
            car.x = car.z = 9999
            car.wait = 0
            boxes[car.slot] = trafficBox(car)
          }
          continue
        }
        car.edge = e
        car.yaw = e.angle
        car.s = car.wait = 0
        car.life++
        car.speed = 6
        car.x = e.a.x
        car.z = e.a.z
      }
      const oldEdge = car.edge,
        oldS = car.s,
        oldYaw = car.yaw,
        oldX = car.x,
        oldZ = car.z
      const e = car.edge
      const sin = Math.sin(car.yaw),
        cos = Math.cos(car.yaw)
      const blocked = (q: Point) => {
        const dx = q.x - car.x,
          dz = q.z - car.z
        const ahead = dx * sin + dz * cos
        return (
          ahead > 0.06 &&
          ahead < 5.35 + (car.speed * car.speed) / 29 &&
          Math.abs(dx * cos - dz * sin) < 1.94
        )
      }
      const brake =
        blocked(p) ||
        parked.some(blocked) ||
        pedestrians.people.some((n) => n.recover <= 0 && blocked(n)) ||
        cars.some((v) => v !== car && !v.hidden && blocked(v)) ||
        (poles.has(e) &&
          signal(e, t) !== 'green' &&
          e.len - car.s > stopLine &&
          e.len - car.s < stopLine + 2.8 + (car.speed * car.speed) / 28)
      car.speed = Math.max(0, Math.min(car.cruise, car.speed + (brake ? -15 : 3) * step))
      car.wait = car.speed < 0.2 ? car.wait + step : 0
      const line = e.len - stopLine - boxes[car.slot].l
      if (poles.has(e) && signal(e, t) !== 'green' && car.s <= line && car.s + car.speed * step > line)
        car.speed = 0
      car.s += car.speed * step
      if (car.s >= e.len) {
        const options = e.b.links.filter((v) => v.b !== e.a && v.legal)
        car.edge = options[Math.floor(random() * options.length)] || e.b.links.find((v) => v.b === e.a)!
        car.s -= e.len
      }
      const link = car.edge
      car.yaw += delta(link.angle, car.yaw) * step * 7
      const lane = link.one ? ((car.slot % 3) - 1) * link.w * 0.248 : link.w * 0.225
      const to = offset(offset(link.a, link.angle, car.s), car.yaw + Math.PI / 2, lane)
      car.x += (to.x - car.x) * 0.31
      car.z += (to.z - car.z) * 0.31
      const proposed = trafficBox(car)
      if (!(closed && onTrack(car)) && occupied(proposed, car)) {
        car.x = oldX
        car.z = oldZ
        car.yaw = oldYaw
        car.edge = oldEdge
        car.s = oldS
        car.speed = 0
      }
      boxes[car.slot] = trafficBox(car)
    }
    racing(closed)
    pedestrians.update(
      p,
      speed,
      cars.filter((c) => !c.hidden),
      [...parked, ...boxes.filter((_, i) => !cars[i].hidden)],
    )
  }
  function draw(p: Point, t: number) {
    const all = [...meshes, shadows, signals, bulbs, lines]
    for (const m of all) m.count = 0
    for (const v of cars) {
      const d = dist(p, v),
        idx = v.slot % meshes.length,
        model = close[v.slot]
      const twoWheels = idx === 2 || idx === 3
      model.visible = !v.hidden && d < (model.visible ? 19 : 16) && (!twoWheels || v.held)
      if (v.hidden || d > 120) continue
      if (model.visible) {
        model.position.set(v.x, 0, v.z)
        model.rotation.y = v.yaw
        for (const child of model.children) if (child.name === 'wheel') child.rotation.x = v.spin
      } else {
        const m = meshes[idx]
        place(m, m.count++, v.x, 0, v.z, v.yaw)
      }
      place(shadows, shadows.count++, v.x, 0.043, v.z, v.yaw)
    }
    for (const e of lights)
      if (dist(p, e.b) < 92 && bulbs.count < 100) {
        const q = poles.get(e)!,
          phase = signal(e, t)
        place(signals, signals.count++, q.x, 0, q.z, e.angle)
        bulbs.setColorAt(bulbs.count, colors[phase])
        const front = offset(q, e.angle, -0.25)
        place(
          bulbs,
          bulbs.count++,
          front.x,
          phase === 'green' ? 3.39 : phase === 'amber' ? 3.76 : 4.13,
          front.z,
          e.angle,
        )
        const line = offset(offset(e.b, e.angle, -stopLine), e.angle + Math.PI / 2, e.one ? 0 : e.w / 4)
        dummy.position.set(line.x, 0, line.z)
        dummy.rotation.y = e.angle
        dummy.scale.x = e.w * (e.one ? 1 : 0.5)
        dummy.updateMatrix()
        lines.setMatrixAt(lines.count++, dummy.matrix)
      }
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true
    for (const m of all) m.instanceMatrix.needsUpdate = true
    pedestrians.draw(p, t)
  }
  function racing(active: boolean) {
    for (const v of cars) v.hidden = active && onTrack(v)
  }
  function onTrack(p: Point) {
    return Math.abs(Math.hypot(p.x - 19, p.z - 9) - 125) < 17
  }
  return {
    cars,
    pedestrians,
    update,
    draw,
    racing,
    get lights() {
      return lights
    },
  }
}
