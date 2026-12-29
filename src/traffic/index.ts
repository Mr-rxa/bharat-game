import * as T from 'three'
import { fleetAI, simulate, green } from './lanes'
import { vehicle } from '../vehicles/design'
import { batch, shade, place, Model } from '../core/model'
import { dist, polar, Point } from '../core/math'
import { rings, spokes } from '../world/map'
export function traffic(scene: T.Scene) {
  const cars = fleetAI()
  const types = ['#ffefcd', '#1e8853', '#be4a31', '#107d69', '#43608b'].map((c, i) =>
    batch(scene, vehicle(i % 2 ? 'auto' : 'suv', c, false, true), cars.length),
  )
  const contact = batch(scene, shade(3.7, 5.8), cars.length)
  for (const t of [...types, contact]) {
    t.frustumCulled = false
    t.castShadow = false
  }
  const pole = new Model()
  pole.cyl('#203442', 0, 2.62, 0, 0.094, 5.25)
  pole.box('#192635', 0, 4.61, 0, 0.69, 1.65, 0.54)
  for (const y of [4.27, 4.95]) pole.cyl('#161c25', 0, y, 0, 0.251, 0.62, 0.251, 10, 0, Math.PI / 2)
  const poles = batch(scene, pole.mesh(), 32)
  const bulbs = batch(scene, new T.Mesh(new T.SphereGeometry(0.29, 10, 7), new T.MeshBasicMaterial()), 32)
  const points = rings.flatMap((r) =>
    spokes.flatMap((a, j) =>
      [-1, 1].map((dir) => ({ a: a - (dir * 10.55) / r, j, r: r - dir * 7.48, dir })),
    ),
  )
  points.forEach(({ a, r, dir }, i) => {
    const p = polar(a, r)
    place(poles, i, p.x, 0, p.z, a - (dir * Math.PI) / 2)
  })
  const go = new T.Color('#58ffac'),
    red = new T.Color('#ff3217')
  function draw(p: Point, time: number) {
    for (const m of types) m.count = 0
    contact.count = 0
    cars.forEach((v, i) => {
      if (dist(p, v) > 72) return
      const o = types[i % types.length],
        yaw = v.a + (v.dir * Math.PI) / 2
      place(o, o.count++, v.x, 0, v.z, yaw)
      place(contact, contact.count++, v.x, 0.046, v.z, yaw)
    })
    for (const m of [...types, contact]) m.instanceMatrix.needsUpdate = true
    points.forEach(({ a, j, r }, i) => {
      const p = polar(a, r),
        ok = green(time, j)
      place(
        bulbs,
        i,
        p.x - points[i].dir * 0.26 * Math.cos(a),
        ok ? 4.27 : 4.95,
        p.z + points[i].dir * 0.26 * Math.sin(a),
        a,
      )
      bulbs.setColorAt(i, ok ? go : red)
    })
    bulbs.instanceColor!.needsUpdate = bulbs.instanceMatrix.needsUpdate = true
  }
  return { cars, draw, step: (time: number, obstacles: Point[]) => simulate(cars, time, obstacles) }
}
