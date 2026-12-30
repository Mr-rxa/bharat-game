import type { Point, Wall } from './math'
import type { Kind } from '../vehicles/design'

// Half width and half length in metres, including bumpers, bars and the rear spare.
export const size: Record<Kind | 'foot', readonly [number, number]> = {
  foot: [0.33, 0.33],
  scooter: [0.49, 1.08],
  bike: [0.48, 1.15],
  auto: [0.81, 1.29],
  suv: [1.13, 2.13],
  sedan: [1.18, 2.4],
  jeep: [1.18, 2.29],
}
export interface Box extends Point {
  yaw: number
  w: number
  l: number
}
export function box(p: Point, yaw: number, kind: Kind | 'foot'): Box {
  const [w, l] = size[kind]
  return { x: p.x, z: p.z, yaw, w, l }
}
// Minimum translation along the four separating axes. Normal points away from b.
export function contact(a: Box, b: Box) {
  const dx = a.x - b.x,
    dz = a.z - b.z
  const reach = a.w + a.l + b.w + b.l
  if (Math.abs(dx) > reach || Math.abs(dz) > reach) return
  const ca = Math.cos(a.yaw),
    sa = Math.sin(a.yaw),
    cb = Math.cos(b.yaw),
    sb = Math.sin(b.yaw)
  const parallel = Math.abs(ca * cb + sa * sb),
    cross = Math.abs(sa * cb - ca * sb)
  let depth = Infinity,
    x = 0,
    z = 0
  function axis(u: number, v: number, r: number) {
    const proj = dx * u + dz * v,
      overlap = r - Math.abs(proj)
    if (overlap <= 0) return false
    if (overlap < depth) {
      depth = overlap
      const sign = proj < 0 ? -1 : 1
      x = u * sign
      z = v * sign
    }
    return true
  }
  if (
    axis(ca, -sa, a.w + b.w * parallel + b.l * cross) &&
    axis(sa, ca, a.l + b.w * cross + b.l * parallel) &&
    axis(cb, -sb, b.w + a.w * parallel + a.l * cross) &&
    axis(sb, cb, b.l + a.w * cross + a.l * parallel)
  )
    return { x, z, depth }
}

export function wallIndex(walls: Wall[]) {
  const buckets = new Map<number, Box[]>()
  for (const w of walls) {
    const b = { x: w.x, z: w.z, yaw: w.a, w: w.w / 2, l: w.d / 2 }
    const cx = Math.abs(Math.cos(w.a)),
      sz = Math.abs(Math.sin(w.a))
    const x = b.w * cx + b.l * sz + 4,
      z = b.w * sz + b.l * cx + 4
    for (let i = Math.floor((b.x - x) / 16); i <= Math.floor((b.x + x) / 16); i++) {
      for (let j = Math.floor((b.z - z) / 16); j <= Math.floor((b.z + z) / 16); j++) {
        const key = i * 4096 + j
        if (!buckets.has(key)) buckets.set(key, [])
        buckets.get(key)!.push(b)
      }
    }
  }
  const empty: Box[] = []
  return (p: Point) => buckets.get(Math.floor(p.x / 16) * 4096 + Math.floor(p.z / 16)) ?? empty
}

// Sweep in short substeps even during nitro. Project motion onto the contact
// tangent so a glancing blow doesn't bounce the car back at its full speed.
export function sweep(body: Box, dx: number, dz: number, near: (p: Point) => Box[], other: Box[]) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.29))
  let lost = 0
  for (let i = 0; i < n; i++) {
    body.x += dx / n
    body.z += dz / n
    for (let j = 0; j < 4; j++) {
      let touched = false
      for (const list of [near(body), other]) {
        for (const v of list) {
          const hit = contact(body, v)
          if (!hit) continue
          touched = true
          body.x += hit.x * (hit.depth + 0.0001)
          body.z += hit.z * (hit.depth + 0.0001)
          const into = Math.min(0, dx * hit.x + dz * hit.z)
          lost = Math.max(lost, -into)
          dx -= into * hit.x
          dz -= into * hit.z
        }
      }
      if (!touched) break
    }
  }
  return lost
}
