import { box, contact, type Box } from '../core/contact'
import * as T from 'three'
import { batch, Model, shade, place } from '../core/model'
import { rng, polar, TAU, step, dist, Point, clamp, delta } from '../core/math'
type Path = { base: Point; angle: number; reach: number }
export function crowd(
  scene: T.Scene,
  footpaths?: (i: number, p: Point) => Path,
  near?: (p: Point) => Box[],
) {
  const rand = rng(321)
  const people = Array.from({ length: 74 }, (_, i) => {
    const r = [57.98, 40.9, 92.4, 109.36, 31, 58.12][i % 6],
      a = rand() * TAU
    return {
      path: undefined as Path | undefined,
      travel: rand() * 10,
      r,
      a,
      dir: rand() > 0.5 ? 1 : -1,
      speed: 1.03 + rand() * 0.6,
      scale: 0.9 + 0.27 * rand(),
      phase: i * 2.4,
      facing: 0,
      engaged: false,
      recover: 0,
      punch: 0,
      pace: 0,
      yieldTime: 0,
      jump: 0,
      dodge: 0,
      vx: 0,
      vz: 0,
      dx: 0,
      dz: 0,
      ...polar(a, r),
    }
  })
  const coats = ['#be402f', '#258a82', '#693472', '#e39818', '#3a5d77', '#ece6d5']
  const arms: T.InstancedMesh[] = []
  const torsos = coats.map((c, i) => {
    const m = new Model(),
      skin = ['#a9623c', '#764027', '#c48459'][i % 3],
      hair = '#271d1c'
    const tunic = i % 2 === 0
    m.cyl(c, 0, tunic ? 1.003 : 1.116, 0, tunic ? 0.237 : 0.177, tunic ? 0.77 : 0.543, 0.193, 10)
    m.orb(c, 0, 1.316, 0, 0.226, 0.114, 0.158, true)
    m.cyl(skin, 0, 1.43, 0, 0.078, 0.128)
    m.orb(skin, 0, 1.586, 0.012, 0.132, 0.169, 0.134, true)
    m.orb(hair, 0, 1.667, -0.014, 0.142, 0.105, 0.15, true)
    m.orb(hair, 0, 1.592, -0.083, 0.128, 0.13, 0.079)
    m.orb(skin, 0, 1.573, 0.145, 0.026, 0.033, 0.028)
    for (const x of [-0.049, 0.049]) m.box('#321e19', x, 1.608, 0.136, 0.035, 0.012, 0.011)
    if (tunic) {
      m.orb(hair, 0, 1.624, -0.158, 0.089, 0.084, 0.083, true)
      const scarf = i === 0 ? '#f8ad45' : i === 2 ? '#ec9a89' : '#d9b583'
      m.cyl(scarf, 0, 1.364, 0, 0.171, 0.073, 0.126)
      m.box(scarf, 0.094, 1.102, 0.189, 0.087, 0.55, 0.033, 0, 0.081, -0.09)
      m.cyl(scarf, 0, 0.642, 0, 0.24, 0.042, 0.24)
    } else {
      m.cyl('#382826', 0, 0.864, 0, 0.189, 0.048)
      m.box('#efe6cc', 0, 0.863, 0.188, 0.071, 0.035, 0.012)
      if (i === 3) m.panel('#353642', 0, 1.169, -0.209, 0.335, 0.49, 0.184, 0.064)
    }
    const arm = new Model()
    arm.cyl(c, 0, -0.112, 0, 0.07, 0.276, 0.084, 8)
    arm.cyl(skin, 0, -0.369, 0.038, 0.047, 0.292, 0.065, 7, 0, -0.273)
    arm.orb(skin, 0, -0.526, 0.083, 0.047, 0.079, 0.053)
    arms.push(batch(scene, arm.mesh(), people.length * 2))
    return batch(scene, m.mesh(), people.length)
  })
  const thigh = new Model().cyl('#232e3e', 0, -0.214, 0, 0.087, 0.465, 0.105, 8)
  const shin = new Model().cyl('#253142', 0, -0.163, 0, 0.068, 0.362, 0.087, 8)
  shin.box('#19191f', 0, -0.368, 0.037, 0.144, 0.111, 0.243)
  shin.box('#72675c', 0, -0.42, 0.037, 0.145, 0.019, 0.244)
  const legs = batch(scene, thigh.mesh(), people.length * 2),
    calves = batch(scene, shin.mesh(), people.length * 2),
    shadows = batch(scene, shade(1.4, 1.1), people.length)
  const all = [...torsos, ...arms, legs, calves, shadows],
    dummy = new T.Object3D()
  for (const o of all) {
    o.frustumCulled = false
    o.castShadow = false
  }
  function update(p: Point, speed: number, others: Point[], obstacles: Box[] = []) {
    for (const [i, n] of people.entries()) {
      if (n.engaged) continue
      if (n.recover > 0) {
        n.recover -= step
        if (n.recover > 0) continue
        n.path = undefined
      }
      if (footpaths && (!n.path || dist(n, p) > 103)) {
        n.path = footpaths(i, p)
        n.travel = (rand() * 2 - 1) * n.path.reach
        n.pace = n.yieldTime = n.vx = n.vz = n.dx = n.dz = 0
      }

      if (
        !n.path &&
        n.jump <= 0 &&
        ((Math.abs(speed) > 4 && dist(p, n) < 5.1) || others.some((o) => dist(o, n) < 3.6))
      ) {
        n.jump = 1
        n.dodge = n.r < 50 ? -1 : 1
      }
      n.jump = Math.max(0, n.jump - step * 0.83)
      if (n.path) {
        const { angle, base, reach } = n.path
        const sx = Math.sin(angle),
          sz = Math.cos(angle)
        if (n.pace === 0) {
          n.travel = clamp(n.travel, -reach, reach)
          n.facing = angle + (n.dir === 1 ? 0 : Math.PI)
          n.x = base.x + n.travel * sx
          n.z = base.z + n.travel * sz
        }
        n.yieldTime = Math.max(0, n.yieldTime - step)
        // Yield when the driver is moving toward this walker.
        const driver = obstacles[0]
        if (
          driver &&
          Math.abs(speed) > 3 &&
          Math.abs(driver.x - n.x) < 15 &&
          Math.abs(driver.z - n.z) < 15
        ) {
          const x = n.x - driver.x,
            z = n.z - driver.z,
            ax = Math.sin(driver.yaw),
            az = Math.cos(driver.yaw)
          const along = (x * ax + z * az) * Math.sign(speed)
          const across = x * az - z * ax
          if (
            along > 0 &&
            along < driver.l + Math.abs(speed) * 0.64 &&
            Math.abs(across) < driver.w + 0.72
          ) {
            const side = Math.sign(across) || 1
            n.vx += az * side * 0.45
            n.vz -= ax * side * 0.45
            n.yieldTime = 0.44
          }
        }
        // Separate passing walkers with a small sideways step.
        for (let j = 0; j < i; j++) {
          const other = people[j]
          const x = n.x - other.x,
            z = n.z - other.z
          if (Math.abs(x) > 0.85 || Math.abs(z) > 0.85) continue
          const d = Math.hypot(x, z)
          if (d >= 0.85) continue
          const impulse = (0.85 - d) * 0.86
          const ux = d > 0.001 ? x / d : sz,
            uz = d > 0.001 ? z / d : -sx
          n.vx += ux * impulse
          n.vz += uz * impulse
          other.vx -= ux * impulse
          other.vz -= uz * impulse
        }
        n.pace += ((n.yieldTime > 0 ? 0.04 : n.speed) - n.pace) * step * 8
        n.facing += delta(angle + (n.dir === 1 ? 0 : Math.PI), n.facing) * step * 11
        n.travel += step * n.pace * n.dir
        if (Math.abs(n.travel) > reach) n.dir = -Math.sign(n.travel)
        // Damped return to the pavement after yielding or contact.
        n.vx = clamp(n.vx - (9 * n.dx + 5 * n.vx) * step, -4, 4)
        n.vz = clamp(n.vz - (9 * n.dz + 5 * n.vz) * step, -4, 4)
        n.dx += n.vx * step
        n.dz += n.vz * step
        const b = box(
          { x: base.x + n.travel * sx + n.dx, z: base.z + n.travel * sz + n.dz },
          angle,
          'foot',
        )
        for (const group of [obstacles, near?.(n) ?? []])
          for (const o of group) {
            if (Math.abs(b.x - o.x) > o.w + o.l + 1 || Math.abs(b.z - o.z) > o.w + o.l + 1) continue
            const h = contact(b, o)
            if (!h) continue
            if ((h.x * sx + h.z * sz) * n.dir < -0.55) n.dir *= -1
            if (h.depth > 0.065) n.yieldTime = 0.37
            const shove = h.depth + 0.03,
              j = Math.min(5, shove * 20)
            n.dx += shove * h.x
            n.dz += shove * h.z
            b.x += shove * h.x
            b.z += shove * h.z
            n.vx = clamp(n.vx + h.x * j, -5, 5)
            n.vz = clamp(n.vz + h.z * j, -5, 5)
          }
        n.phase += (Math.min(0.06, dist(n, b)) * 4.61) / n.scale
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
      if (n.recover > 0 || d > 54) return
      const phase = n.path ? n.phase : t * n.speed * 5 + i
      const stride = n.path ? clamp(n.pace / n.speed, 0, 1) : 1
      const y = n.path ? 0 : Math.sin((clamp(1 - n.jump, 0, 0.48) * Math.PI) / 0.48) * 0.61
      const a = n.path ? n.facing : n.a + (n.dir * Math.PI) / 2,
        s = n.scale,
        o = torsos[i % torsos.length],
        arm = arms[i % arms.length]
      const ca = Math.cos(a),
        sa = Math.sin(a)
      const hip = 0.866 - 0.055 * Math.sin(phase) ** 2 * stride
      const bob = y + s * (hip - 0.866)
      place(o, o.count++, n.x, bob, n.z, a, s)
      place(shadows, shadows.count++, n.x, 0.037, n.z, a, s)
      dummy.scale.setScalar(s)
      for (const k of [-1, 1]) {
        const swing = Math.sin(phase) * 0.382 * k * stride
        const kneeBend = Math.max(0, Math.cos(phase) * k) * stride * 0.56
        const x = n.x + ca * 0.102 * k * s,
          z = n.z - sa * 0.102 * k * s
        dummy.rotation.set(swing - kneeBend * 0.45, a, 0, 'YXZ')
        dummy.position.set(x, y + s * hip, z)
        dummy.updateMatrix()
        legs.setMatrixAt(legs.count++, dummy.matrix)
        dummy.translateY(-0.439 * s)
        dummy.rotation.x += kneeBend
        dummy.updateMatrix()
        calves.setMatrixAt(calves.count++, dummy.matrix)
        dummy.rotation.set(
          n.engaged ? (k < 0 ? n.punch : -1.03) : -swing * 0.89 - n.yieldTime,
          a,
          0.062 * k,
          'YXZ',
        )
        dummy.position.set(n.x + ca * 0.211 * k * s, bob + 1.321 * s, n.z - sa * 0.211 * k * s)
        dummy.updateMatrix()
        arm.setMatrixAt(arm.count++, dummy.matrix)
      }
    })
    all.forEach((o) => (o.instanceMatrix.needsUpdate = true))
  }
  return { people, update, draw }
}
