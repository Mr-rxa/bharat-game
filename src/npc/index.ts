import { box, contact, type Box } from '../core/contact'
import * as T from 'three'
import { batch, Model, shade, place } from '../core/model'
import { rng, polar, TAU, step, dist, Point, clamp } from '../core/math'
export function crowd(
  scene: T.Scene,
  footpaths?: (i: number, p: Point) => { base: Point; angle: number; reach: number },
  near?: (p: Point) => Box[],
) {
  const rand = rng(321)
  const people = Array.from({ length: 74 }, (_, i) => {
    const r = [57.98, 40.9, 92.4, 109.36, 31, 58.12][i % 6],
      a = rand() * TAU
    return {
      path: footpaths?.(i, { x: 136, z: 55 }),
      travel: rand() * 10,
      r,
      a,
      dir: rand() > 0.5 ? 1 : -1,
      speed: 1.03 + rand() * 0.6,
      scale: 0.9 + 0.27 * rand(),
      jump: 0,
      dodge: 0,
      vx: 0,
      vz: 0,
      dx: 0,
      dz: 0,
      ...polar(a, r),
    }
  })
  const torsos = ['#dc5241', '#2aa492', '#9362ae', '#ffb720', '#32678b', '#e3e7cd'].map((c, i) => {
    const m = new Model()
    m.cyl(c, 0, 1.087, 0, i % 2 ? 0.258 : 0.322, 0.684, 0.214, 7)
    m.orb('#995031', 0, 1.57, 0, 0.175, 0.222, 0.17)
    m.orb('#242031', 0, 1.681, -0.04, 0.197, 0.158, 0.181)
    m.cyl(i % 2 ? '#1b4151' : '#e3973a', 0, 1.323, 0, 0.244, 0.08, 0.24, 7)
    for (const s of [-1, 1]) {
      m.cyl(c, s * 0.239, 1.18, 0, 0.084, 0.33)
      m.cyl('#89472c', s * 0.251, 0.926, 0.04, 0.067, 0.293, 0.076, 6, 0, -0.28)
    }
    return batch(scene, m.mesh(), people.length)
  })
  const limb = new Model()
  limb.cyl('#27364c', 0, -0.322, 0, 0.079, 0.689, 0.105, 6)
  limb.box('#251e2b', 0, -0.679, 0.023, 0.138, 0.13, 0.258)
  const legs = batch(scene, limb.mesh(), people.length * 2),
    shadows = batch(scene, shade(1.4, 1.1), people.length)
  const all = [...torsos, legs, shadows],
    dummy = new T.Object3D()
  for (const o of all) {
    o.frustumCulled = false
    o.castShadow = false
  }
  function update(p: Point, speed: number, others: Point[], obstacles: Box[] = []) {
    for (const [i, n] of people.entries()) {
      if (footpaths && dist(n, p) > 103) {
        n.path = footpaths(i, p)
        n.travel = n.vx = n.vz = n.dx = n.dz = 0
      }

      if (
        n.jump <= 0 &&
        ((Math.abs(speed) > 4 && dist(p, n) < 5.1) || others.some((o) => dist(o, n) < 3.6))
      ) {
        n.jump = 1
        n.dodge = n.r < 50 ? -1 : 1
      }
      n.jump = Math.max(0, n.jump - step * 0.83)
      if (n.path) {
        const { angle, base, reach } = n.path
        n.a = angle - Math.PI / 2
        n.travel += step * n.speed * n.dir
        if (Math.abs(n.travel) > reach) n.dir = -Math.sign(n.travel)
        // A damped return to the pavement after yielding or contact.
        const shift = Math.sin(n.jump * Math.PI) * 1.15
        n.vx -= (11 * n.dx + 6 * n.vx) * step
        n.vz -= (11 * n.dz + 6 * n.vz) * step
        n.dx += n.vx * step
        n.dz += n.vz * step
        n.x = base.x + n.travel * Math.sin(angle) + shift * Math.cos(angle) + n.dx
        n.z = base.z + n.travel * Math.cos(angle) - shift * Math.sin(angle) + n.dz
        const b = box(n, angle, 'foot')
        for (const group of [obstacles, near?.(n) ?? []])
          for (const o of group) {
            if (Math.abs(b.x - o.x) > o.w + o.l + 1 || Math.abs(b.z - o.z) > o.w + o.l + 1) continue
            const h = contact(b, o)
            if (!h) continue
            const shove = h.depth + 0.03,
              j = Math.min(5, shove * 20)
            n.dx += shove * h.x
            n.dz += shove * h.z
            b.x += shove * h.x
            b.z += shove * h.z
            n.vx = clamp(n.vx + h.x * j, -5, 5)
            n.vz = clamp(n.vz + h.z * j, -5, 5)
          }
        n.x = b.x
        n.z = b.z
        continue
      }
      n.a += (step * n.speed * n.dir) / n.r
      const r = n.r + (n.r === 58.12 ? 0.59 : 0) + Math.sin(n.jump * Math.PI) * n.dodge * 1.68
      n.x = r * Math.sin(n.a)
      n.z = r * Math.cos(n.a)
    }
  }
  function draw(p: Point, t: number) {
    all.forEach((o) => (o.count = 0))
    people.forEach((n, i) => {
      const d = dist(p, n)
      if (d > 54) return
      const y = Math.sin((clamp(1 - n.jump, 0, 0.48) * Math.PI) / 0.48) * 0.61
      const a = n.a + (n.dir * Math.PI) / 2,
        s = n.scale,
        o = torsos[i % torsos.length]
      place(o, o.count++, n.x, y, n.z, a, s)
      place(shadows, shadows.count++, n.x, 0.037, n.z, a, s)
      for (const k of [-1, 1]) {
        dummy.rotation.set(d > 35 ? 0 : Math.sin(t * n.speed * 5 + i) * 0.421 * k, a, 0, 'YXZ')
        dummy.position.set(n.x + Math.cos(a) * 0.109 * k, y + s * 0.733, n.z - Math.sin(a) * 0.109 * k)
        dummy.scale.setScalar(s)
        dummy.updateMatrix()
        legs.setMatrixAt(legs.count++, dummy.matrix)
      }
    })
    all.forEach((o) => (o.instanceMatrix.needsUpdate = true))
  }
  return { people, update, draw }
}
