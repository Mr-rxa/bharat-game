import map from './streets.json'
import { dist, type Point } from '../core/math'
export { map }
export const toGeo = (p: Point) => [
  (28.63286 - p.z / 110800).toFixed(6),
  (77.21949 + p.x / 97700).toFixed(6),
]
export const streetView = (p: Point, yaw: number) =>
  `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${toGeo(p).join(',')}&heading=${(((180 - (yaw * 180) / Math.PI) % 360) + 360) % 360}`
export interface Node extends Point {
  id: number
  links: Edge[]
  name: string
}
export interface Edge {
  a: Node
  b: Node
  len: number
  angle: number
  w: number
  one: boolean
  legal: boolean
  name: string
}
export const nodes: Node[] = [],
  edges: Edge[] = []
const index = new Map<number, Node>()
function node(x: number, z: number, name: string) {
  const key = x * 10000 + z
  let n = index.get(key)
  if (!n) {
    n = { x, z, id: nodes.length, name, links: [] }
    index.set(key, n)
    nodes.push(n)
  }
  if (!n.name) n.name = name
  return n
}
for (const [i, w, one, ...pts] of map.roads) {
  const name = map.names[i]
  let a = node(pts[0], pts[1], name)
  for (let j = 2; j < pts.length; j += 2) {
    const start = a,
      end = node(pts[j], pts[j + 1], name)
    const pieces = Math.ceil(dist(start, end) / 17)
    for (let k = 1; k <= pieces; k++) {
      const b =
        k === pieces
          ? end
          : node(
              Math.round(start.x + ((end.x - start.x) * k) / pieces),
              Math.round(start.z + ((end.z - start.z) * k) / pieces),
              name,
            )
      if (a === b) continue
      const angle = Math.atan2(b.x - a.x, b.z - a.z)
      const edge: Edge = { a, b, len: dist(a, b), angle, w, one: !!one, legal: true, name }
      a.links.push(edge)
      b.links.push({ ...edge, a: b, b: a, angle: angle + Math.PI, legal: !one })
      edges.push(edge)
      a = b
    }
  }
}
const connected = new Set([nodes[0]])
for (const n of connected) for (const e of n.links) connected.add(e.b)
export const streets = Array.from(connected)
export function nearest(p: Point, choices = streets) {
  let best = Infinity,
    near = choices[0]
  for (const n of choices) {
    const q = (p.x - n.x) ** 2 + (p.z - n.z) ** 2
    if (q < best) {
      best = q
      near = n
    }
  }
  return near
}
// A* with a binary heap. Arcade GPS strongly favours signed directions while allowing
// a U-turn on dead ends cut by the district boundary.
export function route(p: Point, target: Point, police = false) {
  const start = nearest(p),
    end = nearest(target)
  const cost = new Float64Array(nodes.length).fill(Infinity),
    prev: Node[] = []
  cost[start.id] = 0
  const heap = [{ n: start, f: 0 }]
  while (heap.length) {
    const { n } = heap[0],
      last = heap.pop()!
    if (n === end) break
    if (heap.length) {
      let i = 0
      while (i * 2 + 1 < heap.length) {
        let j = i * 2 + 1
        if (heap[j + 1]?.f < heap[j].f) j++
        if (heap[j].f >= last.f) break
        heap[i] = heap[j]
        i = j
      }
      heap[i] = last
    }
    for (const { b, len, legal } of n.links) {
      const g = cost[n.id] + len * (legal || police ? 1 : 7)
      if (g >= cost[b.id]) continue
      prev[b.id] = n
      cost[b.id] = g
      const f = g + dist(b, end)
      let j = heap.length
      while (j > 0 && heap[(j - 1) >> 1].f > f) {
        heap[j] = heap[(j - 1) >> 1]
        j = (j - 1) >> 1
      }
      heap[j] = { n: b, f }
    }
  }
  const result: Node[] = []
  for (let n = end; n; n = prev[n.id]) result.push(n)
  return result.reverse()
}
export function pathLength(path: Point[]) {
  return path.reduce((sum, b, i) => (i ? sum + dist(b, path[i - 1]) : 0), 0)
}
export const spawn = nearest({ x: 136, z: 55 })
export const spots = [
  ['Inner Circle', 'इनर सर्कल', 136, 55],
  ['Metro Gate', 'मेट्रो गेट', -57, -130],
  ['Palika Bazaar', 'पालिका बाज़ार', -56, 233],
  ['Janpath', 'जनपथ', -64, 729],
  ['Jantar Mantar', 'जंतर मंतर', -346, 691],
  ['Barakhamba', 'बाराखंबा', 628, 355],
  ['Panchkuian', 'पंचकुइयां', -660, -260],
  ['Minto Road', 'मिंटो रोड', 323, -696],
  ['Shivaji Stadium', 'शिवाजी स्टेडियम', -520, 243],
  ['Outer Circle', 'आउटर सर्कल', -38, -306],
  ['Babar Road', 'बाबर रोड', 650, -48],
].map(([en, hi, x, z]) => ({ name: [String(en), String(hi)], point: nearest({ x: +x, z: +z }) }))
