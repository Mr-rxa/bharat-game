import * as T from 'three'
import { Model } from '../core/model'

type Row = number[][]
// Each row runs left to right around one cross-section. Keep a shared normal
// within a panel, with sharp seams at the glass, sill and belt line.
function skin(m: Model, color: string, rows: Row[]) {
  const geometry = new T.BufferGeometry()
  const n = rows[0].length
  const triangles: number[] = []
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j
      triangles.push(a, a + n, a + 1, a + 1, a + n, a + n + 1)
    }
  geometry.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3))
  geometry.setIndex(triangles)
  geometry.computeVertexNormals()
  m.add(geometry, color, 0, 0, 0)
}
const rubber = '#12151c',
  dark = '#0c1320',
  rim = '#bdc7ca',
  glass = '#15293a',
  led = '#ff1921'

export function saloon(paint: string, lite: boolean) {
  const m = new Model()
  // Rear valance, flared wheel wells, high belt line and tapered nose.
  const sections = [
    [-2.31, 0.78, 1.01],
    [-2.26, 0.89, 1.06],
    [-2.12, 0.96, 1.04],
    [-1.91, 0.99, 1.02],
    [-1.84, 1, 1.02],
    [-1.77, 1, 1.02],
    [-1.61, 1.01, 1.02],
    [-1.42, 1.01, 1.01],
    [-1.23, 1.01, 1.0],
    [-1.07, 1, 1],
    [-1, 0.99, 1],
    [-0.94, 0.98, 1],
    [-0.3, 0.97, 0.985],
    [0.8, 0.974, 0.969],
    [0.94, 0.984, 0.97],
    [1, 0.99, 0.97],
    [1.07, 1, 0.97],
    [1.23, 1, 0.97],
    [1.42, 1, 0.97],
    [1.61, 1, 0.96],
    [1.77, 0.99, 0.94],
    [1.84, 0.98, 0.929],
    [1.91, 0.97, 0.91],
    [2.12, 0.928, 0.87],
    [2.25, 0.86, 0.799],
    [2.31, 0.737, 0.746],
  ]
  const shoulders = sections.map(([z, w, h]) => {
    const d = Math.abs(Math.abs(z) - 1.42)
    const sill = d < 0.425 ? 0.35 + Math.sqrt(0.425 ** 2 - d * d) : 0.238
    return [
      [w * 0.97, sill, z],
      [w, Math.max(sill + 0.022, h - 0.19), z],
      [w, h - 0.069, z],
      [w * 0.974, h - 0.028, z],
      [w * 0.89, h, z],
      [w * 0.67, h + 0.019, z],
      [0, h + 0.044, z],
    ]
  })
  const rows = shoulders.map((half) => [
    ...half.slice(0, -1).map(([x, y, z]) => [-x, y, z]),
    ...half.slice().reverse(),
  ])
  skin(m, paint, rows)
  // End caps
  for (const row of [rows[0], rows.at(-1)!]) {
    const base = row.map(([x, , z]) => [x, 0.23, z])
    skin(m, paint, row === rows[0] ? [base, row] : [row, base])
  }
  m.box(rubber, 0, 0.245, 0, 1.66, 0.115, 4.47)
  // A continuous crowned roof, screen, backlight and raked pillars.
  const roof = [
    [-1.88, 1.027, 0.789],
    [-1.61, 1.187, 0.764],
    [-1.09, 1.444, 0.706],
    [-0.88, 1.507, 0.69],
    [-0.45, 1.535, 0.679],
    [0.18, 1.53, 0.681],
    [0.43, 1.483, 0.708],
    [0.99, 1.167, 0.794],
    [1.25, 0.989, 0.841],
  ]
  const crown = roof.map(([z, h, w]) =>
    [-1, -0.8, -0.48, 0, 0.48, 0.8, 1].map((k) => [k * w, h + 0.047 * (1 - k * k), z]),
  )
  skin(m, glass, crown.slice(0, 3))
  skin(m, paint, crown.slice(2, 7))
  skin(m, glass, crown.slice(6))
  for (const s of [-1, 1]) {
    const pillar = roof.map(([z, h, w]) => {
      const row = [
        [s * w, h, z],
        [s * (w + 0.068), h - 0.033, z],
        [s * 0.907, 0.938, z],
      ]
      return s > 0 ? row : row.reverse()
    })
    skin(m, paint, pillar.slice(0, 3))
    skin(m, glass, pillar.slice(2, 8))
    skin(m, paint, pillar.slice(7))
    m.box(dark, s * 0.903, 0.996, -0.146, 0.04, 0.044, 2.26, 0, 0.018)
    m.box(dark, s * 0.829, 1.231, -0.25, 0.067, 0.547, 0.102, 0, 0, s * 0.288)
    m.box(rubber, s * 0.955, 0.235, 0, 0.09, 0.102, 1.957)
    m.box(dark, s * 0.979, 0.702, 0.93, 0.018, 0.48, 0.016)
    m.orb(paint, s * 1.046, 1.072, 0.839, 0.135, 0.061, 0.101, !lite)
    m.box(dark, s * 0.946, 1.047, 0.857, 0.176, 0.061, 0.081)
    m.orb(rim, s * 1.05, 1.077, 0.774, 0.106, 0.043, 0.032, !lite)
    for (const dir of [-1, 1]) {
      const z = dir * 1.42
      if (lite) {
        m.cyl(rubber, 0.888 * s, 0.35, z, 0.35, 0.255, 0.35, 16, Math.PI / 2)
        m.cyl(rim, 1.02 * s, 0.35, z, 0.217, 0.02, 0.217, 12, Math.PI / 2)
      } else {
        m.cyl(dark, 0.743 * s, 0.408, z, 0.368, 0.208, 0.368, 24, Math.PI / 2)
        m.box(rim, s * 0.992, 0.886, 0.519 * dir - 0.307, 0.035, 0.033, 0.205)
      }
    }
    m.box('#510e19', s * 0.634, 0.862, -2.294, 0.533, 0.164, 0.063, -s * 0.12)
    m.box(led, s * 0.664, 0.899, -2.335, 0.457, 0.032, 0.02, -s * 0.12, 0, s * 0.064)
    m.box(led, s * 0.696, 0.829, -2.335, 0.361, 0.024, 0.02, -s * 0.12, 0, s * 0.077)
    m.box(led, s * 0.873, 0.883, -2.313, 0.04, 0.091, 0.02)
    m.box('#f8ffff', s * 0.616, 0.729, 2.299, 0.466, 0.078, 0.054, s * 0.215, 0, s * 0.106)
    m.box(dark, s * 0.746, 0.446, 2.28, 0.265, 0.139, 0.072, s * 0.146)
    if (lite) continue
    m.box(dark, s * 0.975, 0.591, -0.25, 0.021, 0.644, 0.013)
    m.box(rim, s * 0.926, 0.289, 0, 0.097, 0.017, 1.85)
    m.box('#ff3931', s * 0.689, 0.455, -2.326, 0.21, 0.024, 0.028, 0, 0, s * 0.083)
    for (const offset of [-0.075, 0.075]) {
      m.cyl(rim, s * 0.664 + offset, 0.314, -2.304, 0.069, 0.166, 0.069, 20, 0, Math.PI / 2)
      m.cyl('#050609', s * 0.664 + offset, 0.314, -2.39, 0.055, 0.012, 0.055, 20, 0, Math.PI / 2)
    }
  }
  m.box(dark, 0, 0.883, -2.313, 0.89, 0.109, 0.041)
  m.box(led, 0, 0.898, -2.338, 0.913, 0.017, 0.014)
  m.box(dark, 0, 0.593, -2.312, 0.687, 0.212, 0.042)
  m.box('#fff4cb', 0, 0.592, -2.336, 0.571, 0.153, 0.013)
  m.box(dark, 0, 0.321, -2.298, 1.709, 0.182, 0.104)
  m.box(dark, 0, 0.529, 2.302, 0.99, 0.37, 0.052)
  if (!lite) {
    m.box(dark, 0, 1.065, -2.251, 1.786, 0.033, 0.126)
    m.orb(paint, 0, 1.565, -0.764, 0.041, 0.079, 0.128, true)
    m.box(led, 0, 1.116, -1.794, 0.396, 0.022, 0.033)
    for (let j = -4; j <= 4; j++) m.box('#1d2631', j * 0.105, 0.285, -2.346, 0.021, 0.104, 0.103)
    for (let j = 0; j < 5; j++) m.box('#5d666a', 0, 0.412 + 0.062 * j, 2.334, 0.921, 0.014, 0.018)
    for (const s of [-1, 1]) m.box(rim, s * 0.034, 0.918, -2.36, 0.027, 0.119, 0.013, 0, 0, -s * 0.67)
  }
  const car = m.mesh()
  if (!lite) {
    const wheel = new Model()
    const cross = Math.PI / 2
    wheel.cyl(rubber, 0, 0, 0, 0.35, 0.23, 0.35, 32, cross)
    wheel.add(new T.TorusGeometry(0.287, 0.063, 8, 32), rubber, 0.091, 0, 0, 1, 1, 1, cross)
    wheel.cyl(rim, 0.129, 0, 0, 0.25, 0.023, 0.25, 32, cross)
    wheel.cyl(dark, 0.142, 0, 0, 0.23, 0.013, 0.23, 32, cross)
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI) / 5
      wheel.box(rim, 0.155, 0, 0, 0.023, 0.467, 0.029, 0, a)
    }
    wheel.cyl(rim, 0.164, 0, 0, 0.061, 0.019, 0.061, 16, cross)
    const mesh = wheel.mesh()
    mesh.castShadow = false
    for (const s of [-1, 1])
      for (const z of [-1.42, 1.42]) {
        const corner = mesh.clone()
        corner.name = 'wheel'
        corner.position.set(s * 0.869, 0.35, z)
        corner.scale.x = s
        car.add(corner)
      }
  }
  return car
}
