import { Point, delta, dist, polar } from '../core/math'
import { spokes } from '../world/map'
const radius = (p: Point) => Math.hypot(p.x, p.z)
const angle = (p: Point) => Math.atan2(p.x, p.z)
function nearest(a: number) {
  return spokes.reduce((best, x) => (Math.abs(delta(x, a)) < Math.abs(delta(best, a)) ? x : best))
}
function zone(r: number) {
  return r <= 60 ? 50 : r >= 91 ? 101 : 0
}
// Use the ring arc, then a radial, then the destination arc. Short chords stay within the lane.
export function route(p: Point, goal: Point) {
  const out: Point[] = []
  let a = angle(p),
    r = radius(p),
    start = zone(r)
  const b = angle(goal),
    end = zone(radius(goal))
  function arc(next: number, lane: number) {
    const diff = delta(next, a),
      n = Math.ceil((Math.abs(diff) * lane) / 9)
    for (let j = 1; j <= n; j++) out.push(polar(a + (diff * j) / n, lane))
    a = next
  }
  if (!start) {
    const spoke = nearest(a)
    if (!end && spoke === nearest(b)) return [goal]
    start = end || zone(r < 75 ? 50 : 101)
    a = spoke
    out.push(polar(a, start))
  }
  if (start !== end) {
    const cost = (x: number) => Math.abs(delta(x, a)) * start + Math.abs(delta(x, b)) * end
    const via = !end ? nearest(b) : spokes.reduce((best, x) => (cost(x) < cost(best) ? x : best))
    arc(via, start)
    if (end) out.push(polar(via, end))
  }
  if (end) arc(b, end)
  out.push(goal)
  while (out.length > 1 && dist(p, out[0]) < 4.8) out.shift()
  return out
}
