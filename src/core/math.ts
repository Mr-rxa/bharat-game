export const TAU = Math.PI * 2,
  step = 1 / 60
export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))
export const delta = (to: number, from: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from))
export function rng(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export interface Point {
  x: number
  z: number
}
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export function polar(a: number, r: number) {
  return { x: Math.sin(a) * r, z: Math.cos(a) * r }
}
export function offset(p: Point, a: number, r: number) {
  return { x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r }
}
export interface Wall extends Point {
  a: number
  w: number
  d: number
  h: number
}
export function cast(p: Point, yaw: number, range: number, walls: Wall[], pad = 0.45) {
  let best = range
  for (const v of walls) {
    const dx = p.x - v.x,
      dz = p.z - v.z
    if (Math.abs(dx) + Math.abs(dz) > 2 * (range + pad) + v.w + v.d) continue
    const c = Math.cos(v.a),
      s = Math.sin(v.a)
    const x = dx * c - dz * s,
      z = dx * s + dz * c,
      u = Math.sin(yaw - v.a) || 1e-10,
      f = Math.cos(yaw - v.a) || 1e-10
    const t1 = (-v.w / 2 - pad - x) / u,
      t2 = (v.w / 2 + pad - x) / u,
      t3 = (-v.d / 2 - pad - z) / f,
      t4 = (v.d / 2 + pad - z) / f
    const start = Math.max(Math.min(t1, t2), Math.min(t3, t4)),
      end = Math.min(Math.max(t1, t2), Math.max(t3, t4))
    if (end > 0 && start < end) best = Math.min(best, Math.max(0.03, start))
  }
  return best
}
