import * as T from 'three'
import { shade } from '../core/model'
import { vehicle, Kind } from './design'
import { motor } from './drive'
import { Point, dist } from '../core/math'
export function fleet(scene: T.Scene) {
  function park(kind: Kind, x: number, z: number, angle: number) {
    const group = new T.Group(),
      mesh = vehicle(kind)
    mesh.castShadow = false
    group.add(mesh, shade(kind === 'suv' ? 3.44 : 2, kind === 'suv' ? 5.7 : 3.15))
    group.position.set(x, 0, z)
    group.rotation.y = angle
    scene.add(group)
    return { group, mesh, state: motor(kind, angle), p: group.position }
  }
  const rides = [
    park('scooter', 2.46, 56.83, 1.98),
    park('auto', 11.6, 55.65, 1.79),
    park('suv', -8.84, 55.08, 1.4),
  ]
  function nearest(p: Point) {
    let best = 3.85,
      index = -1
    rides.forEach((v, i) => {
      const d = dist(v.p, p)
      if (d < best) {
        best = d
        index = i
      }
    })
    return index
  }
  return { rides, nearest }
}
