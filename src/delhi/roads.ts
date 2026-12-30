import { edges, type Edge } from './network'
import { offset, step, type Point } from '../core/math'

const cells = new Map<number, Edge[]>()
for (const e of edges) {
  const margin = e.w / 2 + 6
  for (
    let i = Math.floor((Math.min(e.a.x, e.b.x) - margin) / 24);
    i <= Math.floor((Math.max(e.a.x, e.b.x) + margin) / 24);
    i++
  )
    for (
      let j = Math.floor((Math.min(e.a.z, e.b.z) - margin) / 24);
      j <= Math.floor((Math.max(e.a.z, e.b.z) + margin) / 24);
      j++
    ) {
      const key = i * 4096 + j
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key)!.push(e)
    }
}
const nearby = (p: Point) => cells.get(Math.floor(p.x / 24) * 4096 + Math.floor(p.z / 24)) ?? []
export function clearance(p: Point, e: Edge) {
  const x = p.x - e.a.x,
    z = p.z - e.a.z,
    dx = e.b.x - e.a.x,
    dz = e.b.z - e.a.z
  const t = Math.min(1, Math.max(0, (x * dx + z * dz) / (e.len * e.len)))
  return Math.hypot(x - dx * t, z - dz * t) - e.w / 2
}
export function clearRoad(p: Point, margin: number) {
  return !nearby(p).some((e) => clearance(p, e) < margin)
}
export function verge(p: Point, margin: number) {
  if (clearRoad(p, margin)) return p
  for (let r = 1; r <= 20; r++)
    for (let i = 0; i < 16; i++) {
      const q = offset(p, (i * Math.PI) / 8, r)
      if (clearRoad(q, margin)) return q
    }
}
export const limit = 70
export const stopLine = 5.8
export function signal(e: Edge, t: number) {
  const phase = (t + (e.b.id % 20) + (Math.abs(Math.sin(e.angle)) > 0.7 ? 0 : 10)) % 20
  return phase < 7 ? 'green' : phase < 9 ? 'amber' : 'red'
}
export const poles = new Map<Edge, Point>()
for (const e of edges.flatMap((e) => (e.one ? [e] : [e, e.b.links.find((v) => v.b === e.a)!]))) {
  if (!e?.legal || e.b.links.length < 3 || e.w < 10 || e.len < 9) continue
  const line = offset(e.b, e.angle, -stopLine)
  for (const back of [0, 1.5, 3.2]) {
    const q = offset(offset(line, e.angle, -back), e.angle + Math.PI / 2, e.w / 2 + 0.86)
    if (clearRoad(q, 0.42)) {
      poles.set(e, q)
      break
    }
  }
}
export function crossing(e: Edge, prev: Point, next: Point) {
  const s = Math.sin(e.angle),
    c = Math.cos(e.angle)
  const along = (p: Point) => (p.x - e.b.x) * s + (p.z - e.b.z) * c + stopLine
  const before = along(prev),
    after = along(next)
  if (before >= 0 || after < 0) return false
  const f = -before / (after - before)
  const side = (prev.x + (next.x - prev.x) * f - e.b.x) * c - (prev.z + (next.z - prev.z) * f - e.b.z) * s
  return side < e.w / 2 && side > (e.one ? -e.w / 2 : -0.25)
}
// Wrong-way tickets require sustained travel along a single one-way segment.
// Exclude intersections and roads whose parallel carriageways overlap.
export function wrongWay(prev: Point, next: Point) {
  const dx = next.x - prev.x,
    dz = next.z - prev.z,
    d = Math.hypot(dx, dz)
  if (d < 0.025 || d > 2.5) return false
  let wrong = false
  for (const e of nearby(next)) {
    if (clearance(next, e) > -0.4) continue
    const along = (dx * Math.sin(e.angle) + dz * Math.cos(e.angle)) / d
    if (!e.one || along > -0.83) return false
    wrong = true
  }
  return wrong
}
export function enforcement() {
  let over = 0,
    speedWait = 0,
    redWait = 0,
    wrong = 0,
    wrongWait = 0
  return (prev: Point, next: Point, speed: number, t: number, lights: Edge[], active: boolean) => {
    redWait -= step
    speedWait -= step
    wrongWait -= step
    if (!active) {
      over = wrong = 0
      return
    }
    wrong = wrongWait <= 0 && wrongWay(prev, next) ? wrong + step : 0
    over = Math.abs(speed) * 3.6 > limit ? over + step : 0
    if (redWait <= 0 && lights.some((e) => signal(e, t) === 'red' && crossing(e, prev, next))) {
      redWait = 3
      return 'red'
    }
    if (wrong >= 1.5) {
      wrongWait = 12
      wrong = 0
      return 'wrong'
    }
    if (over >= 2 && speedWait <= 0) {
      speedWait = 16
      over = 0
      return 'speed'
    }
  }
}
