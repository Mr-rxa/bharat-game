import { lights } from './lights'
import * as T from 'three'
import { Model, batch, place, shade, paint } from '../core/model'
import { rng, TAU, polar, Wall } from '../core/math'
import { pavement, spokes, storefront } from './map'
const iv = '#ffe9c5',
  trim = '#c89868',
  dark = '#192d36'
export function district(scene: T.Scene) {
  lights(scene)
  const rand = rng(113),
    walls: Wall[] = [],
    layout = new Model()
  const ground = new T.Mesh(
    new T.PlaneGeometry(4096 / 12, 4096 / 12).rotateX(-Math.PI / 2),
    new T.MeshLambertMaterial({ map: pavement() }),
  )
  ground.receiveShadow = true
  scene.add(ground)
  const atlas = storefront(),
    frontMat = new T.MeshBasicMaterial({ map: atlas, color: 0xe9d4bc })
  const fronts = Array.from({ length: 8 }, (_, i) => {
    const plane = new T.PlaneGeometry(1, 1),
      uv = plane.attributes.uv
    for (let n = 0; n < 4; n++)
      uv.setXY(n, (uv.getX(n) + (i % 4)) / 4, (uv.getY(n) + 1 - Math.floor(i / 4)) / 2)
    return batch(scene, new T.Mesh(plane, frontMat), 180)
  })
  const indexes = fronts.map(() => 0)
  const columns = new Model()
  for (const x of [-0.24, 0.24]) {
    columns.cyl(iv, x, 2.54, 0, 0.28, 5.35, 0.23, 8)
    for (const [y, w, h] of [
      [0.22, 0.74, 0.44],
      [0.52, 0.65, 0.12],
      [4.75, 0.64, 0.22],
      [5.17, 0.73, 0.32],
    ])
      columns.box(iv, x, y, 0, w, h, 0.76)
  }
  const col = batch(scene, columns.mesh(), 420)
  const canopies = ['#bb4929', '#276b62', '#ca7920', '#26485c'].map((color) => {
    const m = new Model()
    for (let j = -5; j < 6; j++) {
      m.box(j % 2 ? color : iv, j * 0.69, 3.7, 0, 0.7, 0.13, 1.62, 0, 0.33)
      m.box(j % 2 ? color : iv, j * 0.69, 3.27, 0.75, 0.7, 0.35, 0.12)
    }
    return batch(scene, m.mesh(), 150)
  })
  const aw = canopies.map(() => 0)
  let ci = 0
  function face(a: number, r: number, width: number, inside: boolean) {
    const yaw = a + (inside ? Math.PI : 0),
      dir = inside ? -1 : 1
    const bays = Math.max(1, Math.round(width / 8))
    for (let j = 0; j < bays; j++) {
      const id = Math.floor(rand() * 8),
        x = (0.5 - (j + 0.5) / bays) * width
      const mat = new T.Matrix4()
        .makeRotationY(a)
        .multiply(new T.Matrix4().makeTranslation(x, 4.55, r))
        .multiply(new T.Matrix4().makeRotationY(inside ? Math.PI : 0))
      fronts[id].setMatrixAt(indexes[id]++, mat.clone().scale(new T.Vector3(width / bays, 9.1, 1)))
      const k = id % 4
      canopies[k].setMatrixAt(
        aw[k]++,
        mat
          .clone()
          .multiply(new T.Matrix4().makeTranslation(0, -4.55, 0.77))
          .scale(new T.Vector3(width / bays / 7.62, 1, 1)),
      )
    }
    for (let j = 0; j <= bays * 2; j++) {
      const pos = polar(a, r + dir * 2.05),
        off = polar(a + Math.PI / 2, (j / (bays * 2) - 0.5) * (width - 0.92))
      place(col, ci++, pos.x + off.x, 0, pos.z + off.z, yaw)
    }
    for (const [y, h, d, c] of [
      [0.11, 0.22, 5, trim],
      [5.4, 0.28, 5.62, iv],
      [5.63, 0.25, 5.35, trim],
      [5.81, 0.18, 5.8, iv],
      [9.22, 0.45, 5.32, iv],
      [9.62, 0.22, 5.75, iv],
      [10, 0.63, 5, iv],
    ] as const) {
      const p = polar(a, r)
      layout.box(c, p.x, y, p.z, width + 0.35, h, d, a)
    }
  }
  for (const start of spokes) {
    for (const [r, depth, pieces] of [
      [75.5, 23, 3],
      [128, 25, 5],
    ]) {
      const arc = TAU / 8 - 2 * Math.asin(9.6 / (r - depth / 2))
      for (let i = 0; i < pieces; i++) {
        const a = start + TAU / 16 + arc * ((i + 0.5) / pieces - 0.5),
          p = polar(a, r)
        const w = 2 * Math.tan(arc / pieces / 2) * (r - depth / 2)
        layout.box('#efcfac', p.x, 4.6, p.z, w + 0.15, 9.2, depth, a)
        walls.push({ ...p, a, w: w + 0.35, d: depth + 4.58, h: 10 })
        face(a, r - depth / 2 - 0.08, w, true)
        if (r < 100) face(a, r + depth / 2 + 0.08, w + 3.4, false)
        if (i === 0 || i === pieces - 1) {
          const dir = i === 0 ? -1 : 1
          const end = polar(a + Math.PI / 2, dir * (w / 2 + 0.03))
          const matrix = new T.Matrix4()
            .makeRotationY(a + (dir * Math.PI) / 2)
            .scale(new T.Vector3(depth, 9, 1))
            .setPosition(p.x + end.x, 4.52, p.z + end.z)
          fronts[i].setMatrixAt(indexes[i]++, matrix)
        }
        for (let j = 0; j < 1; j++) {
          const h = rand() * 4 + 3.7,
            top = polar(a, r + rand() * 10 - 5)
          layout.box(rand() > 0.5 ? '#de9e76' : '#ffdbac', top.x, 9 + h / 2, top.z, w * 0.8, h, 8, a)
          layout.box(iv, top.x, 9 + h, top.z, w * 0.8 + 0.55, 0.32, 8.4, a)
          for (const side of [-1, 1]) {
            for (let j = -1; j <= 1; j++) {
              const u = polar(a, 4.05 * side),
                v = polar(a + Math.PI / 2, w * 0.246 * j)
              const x = top.x + u.x + v.x,
                z = top.z + u.z + v.z
              layout.box(dark, x, 7 + h, z, 1.72, 2.37, 0.09, a)
              layout.box(trim, x, 7 + h, z, 0.083, 2.38, 0.14, a)
              layout.box(iv, x, 8.23 + h, z, 2.05, 0.18, 0.58, a)
            }
            const off = polar(a + Math.PI / 2, side * (w * 0.4 + 0.036))
            layout.box(dark, top.x + off.x, 7 + h, top.z + off.z, 0.16, 2.26, 3.6, a)
            layout.box(trim, top.x + off.x, 7 + h, top.z + off.z, 0.23, 0.14, 3.61, a)
          }
          if (rand() < 0.68) {
            layout.cyl(dark, top.x, 10.3 + h, top.z, 1.2, 2.35)
            layout.cyl('#62514a', top.x, 11.46 + h, top.z, 1.26, 0.45, 0.45)
            layout.cyl('#6a6560', top.x, 10.16 + h, top.z, 1.225, 0.13)
          }
        }
      }
    }
  }
  col.count = ci
  fronts.forEach((o, i) => (o.count = indexes[i]))
  canopies.forEach((o, i) => (o.count = aw[i]))
  const tree = new Model()
  tree.cyl('#714338', 0, 2.1, 0, 0.26, 4.2, 0.15, 7)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      p = polar(a, 1.42)
    tree.cyl('#694534', p.x / 2, 3, p.z / 2, 0.13, 2, 0.06, 5, 0, Math.cos(a) * 0.8)
    tree.orb(['#476a3c', '#678343', '#87a340', '#53793e'][i % 4], p.x, 4.6 + rand(), p.z, 1.85, 1.7, 1.86)
  }
  tree.orb('#829a43', 0, 6.2, 0, 2.24, 2.08, 2.24)
  const trees = batch(scene, tree.mesh(), 220),
    shadow = batch(scene, shade(7, 7), 220)
  let ti = 0
  for (const [r, n] of [
    [39, 28],
    [25, 22],
    [17, 11],
    [59, 29],
    [91, 46],
    [111, 56],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        p = polar(a, r + rand() * 0.8)
      if (spokes.some((b) => Math.abs(Math.sin(b - a) * r) < (r > 50 ? 9 : 2.4)) || Math.abs(a) < 0.21)
        continue
      const s = 0.68 + rand() * 0.63
      place(trees, ti, p.x, 0, p.z, a, s)
      place(shadow, ti++, p.x, 0.043, p.z, a, s)
    }
  trees.count = shadow.count = ti
  const lamp = new Model()
  lamp.cyl(dark, 2, 2.75, 0, 0.105, 5.5, 0.066, 7)
  lamp.cyl(dark, 2, 0.47, 0, 0.22, 0.94, 0.14, 7)
  lamp.box(dark, 2, 5.54, 0, 1.78, 0.13, 0.14)
  for (const x of [1.21, 2.79]) {
    lamp.cyl(dark, x, 5.41, 0, 0.38, 0.29, 0.1, 6)
    lamp.orb('#ffcf6c', x, 5.14, 0, 0.29, 0.35, 0.29)
  }
  const lamps = batch(scene, lamp.mesh(), 120)
  let li = 0
  for (const r of [41.6, 58.55, 92.5, 109.5])
    for (const b of spokes)
      for (let j = 1; j < 5; j++) {
        const a = b + (TAU * j) / 40,
          p = polar(a, r)
        if (j === 1 && r > 46) continue
        place(lamps, li++, p.x, 0.02, p.z, a)
      }
  lamps.count = li
  // Park pavilion
  layout.cyl(trim, 0, 0.34, 0, 8, 0.68, 8, 24)
  for (let i = 0; i < 12; i++) {
    const p = polar((i * TAU) / 12, 6)
    layout.cyl(iv, p.x, 3, p.z, 0.34, 5.4)
  }
  layout.cyl('#b54c34', 0, 6, 0, 7.4, 1, 6, 12)
  layout.orb('#cb6f41', 0, 6.3, 0, 5, 4, 5, true)
  layout.cyl('#ffc748', 0, 11, 0, 0.43, 2.6, 0.01)
  for (const b of spokes) {
    const p = polar(b + 0.24, 60)
    const stall = new Model()
    stall.box('#963d28', 0, 0.6, 0, 3, 1.2, 1.7)
    for (let j = -2; j < 3; j++) {
      stall.box(j % 2 ? '#eb643a' : '#ffdb87', j * 0.68, 2.54, 0, 0.68, 0.15, 2.15, 0, 0.17)
      stall.box(j % 2 ? '#eb643a' : '#ffdb87', j * 0.68, 2.25, -1, 0.68, 0.3, 0.12)
    }
    for (const x of [-1.32, 1.32]) stall.cyl(dark, x, 1.6, 0, 0.054, 1.95)
    for (let j = 0; j < 35; j++)
      stall.orb(
        j % 2 ? '#ff9800' : '#c5431c',
        rand() * 2.5 - 1.25,
        1.29 + rand() * 0.11,
        rand() - 0.5,
        0.15,
      )
    const shop = stall.mesh()
    shop.position.set(p.x, 0, p.z)
    shop.rotation.y = b + 0.24
    scene.add(shop)
    walls.push({ ...p, a: b + 0.24, w: 3, d: 1.7, h: 2.6 })
  }
  const metro = polar(1.62, 38)
  layout.box('#345461', metro.x, 1.31, metro.z, 4.7, 2.62, 7, 1.62)
  layout.box('#b73923', metro.x, 2.76, metro.z, 5.6, 0.35, 8, 1.62)
  walls.push({ ...metro, a: 1.62, w: 4.7, d: 7, h: 3 })
  const label = paint(512, 100, (c) => {
    c.fillStyle = '#183743'
    c.fillRect(0, 0, 512, 100)
    c.fillStyle = '#ffdfa7'
    c.font = 'bold 54px sans-serif'
    c.fillText('Ⓜ   मेट्रो   METRO', 24, 72)
  })
  const board = new T.Mesh(
    new T.PlaneGeometry(6, 1.18),
    new T.MeshBasicMaterial({ map: label, side: T.DoubleSide }),
  )
  board.position.set(metro.x, 3.5, metro.z)
  board.rotation.y = 1.62
  scene.add(board)
  for (let i = 0; i < 48; i++) {
    const a = (i * TAU) / 48,
      p = polar(a, 149.2)
    layout.box('#c99476', p.x, 1.17, p.z, 20, 2.34, 1.4, a)
    layout.box(iv, p.x, 2.37, p.z, 20, 0.18, 1.61, a)
    const q = polar(a, 163 + rand() * 6),
      h = 5 + rand() * 34
    layout.box('#88696a', q.x, h / 2, q.z, 21, h, 12, a)
    for (let y = 5; y < h; y += 3.1) layout.box('#4e505e', q.x, y, q.z, 19, 1.34, 12.3, a)
    layout.box('#67474b', q.x, h, q.z, 13, 2.2, 9, a)
  }
  // Covered stairs, lit railings and a descending canopy at the metro.
  for (let j = 0; j < 6; j++) {
    layout.box(
      j % 2 ? trim : iv,
      metro.x + 2.32 + j * 0.36,
      0.62 - 0.1 * j,
      metro.z,
      0.41,
      1.24 - 0.2 * j,
      4.2,
    )
  }
  for (const side of [-1, 1]) {
    layout.box('#9eafaf', metro.x + 3.22, 1.68, metro.z + side * 2.17, 2.9, 0.09, 0.1, 0, 0, -0.44)
    layout.box('#3f4449', metro.x + 2.45, 1.51, metro.z + side * 2.2, 0.17, 3.2, 0.17)
  }
  scene.add(layout.mesh())
  return { ground, walls }
}
