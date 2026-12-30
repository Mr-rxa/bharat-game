import * as T from 'three'
import { batch, place, shade } from '../core/model'
import { dist, offset, TAU, type Point, type Wall } from '../core/math'
import { clearRoad } from './roads'
import shapes from './furniture.json'
import bench from './bench.webp'
import planter from './planter.webp'
import chair from './chair.webp'

export function loadFurniture(loader: T.TextureLoader) {
  return Promise.all([bench, chair, planter].map((url) => loader.loadAsync(url)))
}
// The reduced CC0 meshes use interleaved fixed-point positions and UVs.
export function furniture(
  scene: T.Scene,
  maps: T.Texture[],
  fixtures: Wall[],
  reserved: (p: Point, margin: number) => boolean,
) {
  const groups = [shapes.bench, shapes.chair, shapes.planter].map(({ v, f }, i) => {
    const geo = new T.BufferGeometry()
    const data = new T.InterleavedBuffer(
      Float32Array.from(v, (k) => k / 4096),
      5,
    )
    geo.setAttribute('position', new T.InterleavedBufferAttribute(data, 3, 0))
    geo.setAttribute('uv', new T.InterleavedBufferAttribute(data, 2, 3))
    geo.setIndex(f)
    geo.computeVertexNormals()
    maps[i].colorSpace = T.SRGBColorSpace
    maps[i].wrapS = maps[i].wrapT = T.RepeatWrapping
    const m = batch(
      scene,
      new T.Mesh(geo, new T.MeshLambertMaterial({ map: maps[i], side: T.DoubleSide })),
      120,
    )
    m.castShadow = m.receiveShadow = true
    m.userData.distance = i === 0 ? 62 : 42
    m.count = 0
    return m
  })
  const shadow = batch(scene, shade(2.4, 1.5), 360)
  shadow.count = 0
  shadow.userData.distance = 42
  function add(index: number, p: Point, a: number, s = 1) {
    const w = [1.18, 0.64, 0.92][index] * s,
      d = [0.52, 0.65, 0.42][index] * s
    const radius = Math.hypot(w, d) / 2
    if (
      reserved(p, 5 + radius) ||
      !clearRoad(p, radius + 0.65) ||
      fixtures.some((o) => dist(p, o) < radius + Math.hypot(o.w, o.d) / 2 + 0.24)
    )
      return
    const group = groups[index]
    place(group, group.count++, p.x, 0, p.z, a, s)
    place(shadow, shadow.count++, p.x, 0.031, p.z, a, s)
    fixtures.push({ ...p, w, d, h: 1, a })
  }
  for (let i = 0; i < 48; i++) {
    if (i % 6 === 0) continue
    const a = (i * TAU) / 48,
      seat = offset({ x: 19, z: 9 }, a, 107.9)
    add(0, seat, a + Math.PI, 1.27)
    if (i % 2 === 1) add(2, offset(seat, a + Math.PI / 2, 1.91), a, 1.18)
  }
  return (stall: Point, a: number) => {
    add(1, offset(stall, a + Math.PI / 2, 2.64), a - 2.6)
    add(2, offset(stall, a - Math.PI / 2, 2.8), a, 1.25)
  }
}
