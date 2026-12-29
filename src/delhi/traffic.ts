import * as T from 'three'
import { edges, type Edge, spawn } from './network'
import { dist, offset, delta, rng, step, type Point } from '../core/math'
import { batch, Model, place, shade } from '../core/model'
import { vehicle } from '../vehicles/design'
import { crowd } from '../npc'
export const trafficKinds = ['sedan', 'auto', 'scooter', 'auto', 'jeep', 'suv'] as const
export function streetscape(scene: T.Scene) {
  const random = rng(1219)
  let local: Edge[] = [],
    origin = { x: 10000, z: 10000 }
  function refresh(p: Point) {
    if (dist(p, origin) < 33) return
    origin = { x: p.x, z: p.z }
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
  const pedestrians = crowd(scene, (_, p) => {
    const edge = pick(p, 18, 92) || pick(p, 0, 150) || edges[0]
    const angle = edge.angle + (random() > 0.5 ? Math.PI : 0)
    const base = offset(
      offset(edge.a, edge.angle, edge.len * 0.5),
      angle + Math.PI / 2,
      edge.w / 2 + 1.35 + random() * 1.3,
    )
    return { base, angle, reach: edge.len * 0.52 }
  })
  const cars = Array.from({ length: 26 }, (_, i) => ({
    hidden: false,
    x: 9999,
    z: 9999,
    edge: edges[0],
    s: 0,
    yaw: 0,
    speed: 6,
    cruise: 6 + random() * 5,
    wait: 0,
    life: 0,
    slot: i,
  }))
  const meshes = ['#f0eee0', '#0a9663', '#d65432', '#138150', '#39638b', '#1c3240'].map((c, i) =>
    batch(scene, vehicle(trafficKinds[i], c, false, true), cars.length),
  )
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
  const green = (e: Edge, t: number) => (t + (e.b.id % 16)) % 16 < 8 === Math.abs(Math.sin(e.angle)) > 0.7
  const light = (e: Edge) => e.b.links.length >= 3 && e.w >= 10 && e.len > 7
  const red = new T.Color('#ff2020'),
    lime = new T.Color('#57ff67')
  function update(t: number, p: Point, parked: Point[], speed: number) {
    refresh(p)
    for (const car of cars) {
      if (dist(car, p) > 160 || car.wait > 18) {
        const e = pick(p, car.life ? 83 : 19, 143)
        if (!e || cars.some((v) => v !== car && dist(v, e.a) < 9)) continue
        car.edge = e
        car.yaw = e.angle
        car.s = car.wait = 0
        car.life++
        car.speed = 6
        car.x = e.a.x
        car.z = e.a.z
      }
      const e = car.edge
      const blocked = (q: Point) => {
        const dx = q.x - car.x,
          dz = q.z - car.z
        const ahead = dx * Math.sin(car.yaw) + dz * Math.cos(car.yaw)
        return (
          ahead > 0.06 && ahead < 5.8 && Math.abs(dx * Math.cos(car.yaw) - dz * Math.sin(car.yaw)) < 1.94
        )
      }
      const brake =
        blocked(p) ||
        parked.some(blocked) ||
        cars.some(blocked) ||
        (light(e) && !green(e, t) && e.len - car.s < 6)
      car.speed = Math.max(0, Math.min(car.cruise, car.speed + (brake ? -15 : 3) * step))
      car.wait = car.speed < 0.2 ? car.wait + step : 0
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
    }
    pedestrians.update(p, speed, cars)
  }
  function draw(p: Point, t: number) {
    const all = [...meshes, shadows, signals, bulbs]
    for (const m of all) m.count = 0
    for (const v of cars) {
      if (v.hidden || dist(p, v) > 120) continue
      const m = meshes[v.slot % meshes.length]
      place(m, m.count++, v.x, 0, v.z, v.yaw)
      place(shadows, shadows.count++, v.x, 0.043, v.z, v.yaw)
    }
    for (const e of local)
      if (light(e) && dist(p, e.a) < 92 && bulbs.count < 100) {
        const q = offset(offset(e.b, e.angle, -5.8), e.angle + Math.PI / 2, e.w / 2 + 0.52),
          go = green(e, t)
        place(signals, signals.count++, q.x, 0, q.z, e.angle)
        bulbs.setColorAt(bulbs.count, go ? lime : red)
        const front = offset(q, e.angle, -0.25)
        place(bulbs, bulbs.count++, front.x, go ? 3.49 : 4.06, front.z, e.angle)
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
  return { cars, pedestrians, update, draw, racing }
}
