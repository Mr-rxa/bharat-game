import { furniture } from './furniture'
import { architecture, elevations, landmarks } from './architecture'
import { clearRoad, verge, poles } from './roads'
import * as T from 'three'
import { paint, Model, batch, place, shade } from '../core/model'
import { dist, offset, rng, type Wall, type Point, TAU } from '../core/math'

import { map, edges } from './network'

export function terrain(c: CanvasRenderingContext2D, radar = false) {
  const polygon = (pts: number[], color: string) => {
    c.beginPath()
    for (let j = 0; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1])
    c.fillStyle = color
    c.fill()
  }
  c.fillStyle = radar ? '#142a35' : '#bdab8d'
  c.fillRect(-1050, -1050, 2100, 2100)
  for (const p of map.parks) polygon(p, radar ? '#275e4a' : '#648346')
  if (!radar) {
    c.strokeStyle = '#dfbe94'
    c.lineWidth = 3
    for (let i = 0; i < 8; i++) {
      c.beginPath()
      c.moveTo(19, 9)
      c.lineTo(19 + Math.cos((i * TAU) / 8) * 121, 9 + Math.sin((i * TAU) / 8) * 121)
      c.stroke()
    }
    for (const r of [24, 69, 102]) {
      c.beginPath()
      c.arc(19, 9, r, 0, TAU)
      c.stroke()
    }
  }
  for (const [, ...p] of map.blocks) polygon(p, radar ? '#28404a' : '#5f5148')
  c.lineJoin = c.lineCap = 'round'
  for (const pass of [0, 1, 2]) {
    for (const [, w, , ...p] of map.roads) {
      c.beginPath()
      for (let j = 0; j < p.length; j += 2) c.lineTo(p[j], p[j + 1])
      c.lineWidth = w + [4, 1.55, 0][pass]
      c.strokeStyle = radar
        ? ['#11252f', '#11252f', w >= 10 ? '#a3b9b8' : '#617e87'][pass]
        : ['#ccb69b', '#78644f', '#474952'][pass]
      c.stroke()
    }
  }
  if (!radar) {
    const rand = rng(529)
    for (let i = 0; i < 165000; i++) {
      c.fillStyle = i % 2 ? '#fff8e411' : '#1e142416'
      c.fillRect(rand() * 2048 - 1024, rand() * 2048 - 1024, rand() * 2, 0.6)
    }
  }
}

export function buildCity(
  scene: T.Scene,
  shops: T.Texture,
  leafMap: T.Texture,
  stone: T.Texture,
  props: T.Texture[],
) {
  const atlas = elevations(shops, stone)
  const local = architecture(scene)
  const fixtures: Wall[] = []
  function solid(p: Point, w: number, d = w, a = 0) {
    fixtures.push({ x: p.x, z: p.z, w, d, a, h: 2.5 })
  }
  for (const p of poles.values()) solid(p, 0.26)
  const entrances: Point[] = []
  const flag = landmarks(scene, (p, w, d, a) => {
    solid(p, w, d, a)
    entrances.push(p)
  })
  const reserved = (p: Point, margin: number) => entrances.some((q) => dist(p, q) < margin)
  const walls: Wall[] = [],
    rand = rng(1729)
  const ground = new T.Mesh(
    new T.PlaneGeometry(2048, 2048).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({
      roughness: 0.84,
      metalness: 0,
      map: paint(4096, 4096, (c) => {
        c.translate(2048, 2048)
        c.scale(2, 2)
        terrain(c)
      }),
    }),
  )
  ground.receiveShadow = true
  scene.add(ground)
  atlas.colorSpace = T.SRGBColorSpace
  atlas.anisotropy = 4
  const lanterns: Point[] = []
  const mat = new T.MeshLambertMaterial({
    map: atlas,
    vertexColors: true,
    emissiveMap: atlas,
    emissive: 0xffffff,
    side: T.DoubleSide,
  })
  // Bright shop interiors stay lit while painted plaster follows daylight.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
    #include <emissivemap_fragment>
    float warm=smoothstep(.08,.47,totalEmissiveRadiance.r-totalEmissiveRadiance.b);
    totalEmissiveRadiance*=.047+warm*.98;
    `,
    )
  }
  type Group = { v: number[]; uv: number[]; colors: number[] }
  const sectors = new Map<string, Group>()
  const post = new Model()
  post.cyl('#eee8d8', 0, 2.2, 0, 0.36, 4.45, 0.305)
  for (const y of [0.18, 0.45, 4.1, 4.39]) post.box('#fff6df', 0, y, 0, 0.9, 0.24, 0.9)
  const pool = (mesh: T.Mesh, max: number) => {
    const out = batch(scene, mesh, max)
    out.count = 0
    return out
  }
  const columns = pool(post.mesh(), 4600)
  const arch = pool(
    new Model()
      .box('#f7eed4', 0, 4.66, 0, 1, 0.6, 2.8)
      .box('#b9a994', 0, 4.28, 0, 1, 0.16, 2.9)
      .box('#fff3da', 0, 5, 0, 1, 0.15, 3.05)
      .mesh(),
    4200,
  )
  const cornice = pool(
    new Model().box('#f4e8c9', 0, 0, 0, 1, 0.29, 0.94).box('#867465', 0, -0.22, 0, 1, 0.15, 0.6).mesh(),
    8400,
  )
  const machine = pool(
    new Model()
      .box('#acb0a7', 0, 0, 0, 1.16, 0.72, 0.65)
      .cyl('#313d4a', 0.14, 0, 0.34, 0.28, 0.04, 0.28, 8, 0, Math.PI / 2)
      .mesh(),
    6700,
  )
  const placeLong = (obj: T.InstancedMesh, x: number, y: number, z: number, a: number, w: number) => {
    obj.setMatrixAt(
      obj.count++,
      new T.Matrix4()
        .makeRotationY(a)
        .scale(new T.Vector3(w, 1, 1))
        .setPosition(x, y, z),
    )
  }
  const tones = ['#fff9e8', '#cf9782', '#e0d3b0', '#aec2bd', '#e8a675', '#a7a4ae', '#fff6e9']
  for (const [id, [levels, ...pts]] of map.blocks.entries()) {
    const cp = Math.hypot(pts[0] - 19, pts[1] - 9) < 356
    const cpStone = ['#fffdf4', '#fff2db', '#f6eddc', '#f2ede3', '#fff9ea']
    const color = new T.Color(
      cp ? cpStone[id % cpStone.length] : tones[Math.floor(rand() * tones.length)],
    )
    const height = local.height(id) || Math.max(8.42, levels * 3.55 + 1.38)
    for (let j = 0; j < pts.length; j += 2) {
      const end = (j + 2) % pts.length,
        x = pts[j],
        z = pts[j + 1],
        dx = pts[end] - x,
        dz = pts[end + 1] - z,
        len = Math.hypot(dx, dz)
      if (len < 0.6) continue
      const a = Math.atan2(dz, -dx),
        mx = x + dx / 2,
        mz = z + dz / 2,
        nx = dz / len,
        nz = -dx / len
      walls.push({ x: mx, z: mz, w: len + 0.13, d: 0.32, h: height, a })
      const key = Math.floor(mx / 125) + ',' + Math.floor(mz / 125)
      if (!sectors.has(key)) sectors.set(key, { v: [], uv: [], colors: [] })
      const sector = sectors.get(key)!
      const count = Math.max(1, Math.round(len / (cp ? 8.5 : 6.8 + (id % 5) * 0.67)))
      placeLong(cornice, mx, height, mz, a, len + 0.12)
      if (cp && len > 3) placeLong(arch, mx + nx * 1.26, 0, mz + nz * 1.26, a, len + 0.18)
      for (let k = 0; k < count; k++) {
        const l = k / count,
          r = (k + 1) / count
        const shop = Math.floor(rand() * 8)
        local.bay(id, x + dx * (l + r) * 0.5, z + dz * (l + r) * 0.5, a, len / count, height, cp, shop)
        const rows = Math.max(2, levels)
        for (let row = 0; row < rows; row++) {
          const low = row === 0 ? 0 : 4.38 + ((height - 4.38) * (row - 1)) / (rows - 1),
            high = 4.38 + ((height - 4.38) * row) / (rows - 1)
          const glass = !cp && (levels >= 6 || id % 5 === 2)
          const cell =
            row === 0
              ? shop
              : glass
                ? 12 + ((id + (row === 1 && id % 2 ? 1 : 0)) % 4)
                : 8 + ((id + Math.floor(k / 4) + (row === rows - 1 && id % 3 ? 1 : 0)) % 4)
          const sunFade = row === 0 ? 1 : 0.88 + (0.12 * row) / (rows - 1)
          const aged = 1 - (0.075 * ((k * 71 + id * 13 + row * 3) % 8)) / 8
          const left = (cell % 4) / 4,
            top = 1 - Math.floor(cell / 4) / 4
          for (const [t, y, q, b] of [
            [l, low, 1, 0],
            [r, low, 0, 0],
            [r, high, 0, 1],
            [r, high, 0, 1],
            [l, high, 1, 1],
            [l, low, 1, 0],
          ]) {
            sector.v.push(x + dx * t, y, z + dz * t)
            sector.uv.push(left + 0.002 + 0.246 * q, top - 0.004 - (b ? 0 : 0.241))
            sector.colors.push(
              color.r * sunFade * aged,
              color.g * sunFade * aged,
              color.b * sunFade * aged,
            )
          }
        }
        if (cp && len > 3)
          for (let b = 0; b < 2; b++) {
            const t = (k + b * 0.5) / count
            const q = { x: x + dx * t + nx * 2.18, z: z + dz * t + nz * 2.18 }
            if (clearRoad(q, 0.75)) {
              solid(q, 0.71)
              place(columns, columns.count++, q.x, 0, q.z, a)
            }
          }
        if (len > 5 && rand() > 0.5)
          place(machine, machine.count++, x + dx * l + nx * 0.31, 6.22, z + dz * l + nz * 0.31, a)
      }
    }
  }
  local.complete()
  for (const { v, uv, colors } of sectors.values()) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.computeVertexNormals()
    const block = new T.Mesh(g, mat)
    block.castShadow = block.receiveShadow = true
    scene.add(block)
  }
  const stripe = pool(new Model().box('#ede4c7', 0, 0, 0, 1, 0.015, 0.145).mesh(), 42000)
  stripe.castShadow = false
  const curb = pool(
    new Model()
      .box('#e5ce8f', -0.25, 0, 0, 0.5, 0.22, 0.34)
      .box('#2e2c35', 0.25, 0, 0, 0.5, 0.22, 0.34)
      .mesh(),
    44000,
  )
  curb.castShadow = false
  const pole = new Model()
    .cyl('#47454a', 0, 3.6, 0, 0.088, 7.2, 0.067, 6)
    .cyl('#202c31', 0, 0.76, 0, 0.16, 1.52)
  pole.box('#34434a', 0, 7.19, 1, 0.095, 0.13, 2.2).box('#fae0a6', 0, 7.08, 1.89, 0.51, 0.13, 0.98)
  const lamp = pool(pole.mesh(), 3600)
  const trees = [0, 1, 2].map((i) => {
    const model = new Model()
      .cyl('#514335', 0, 2.3, 0, 0.321, 4.6, 0.144, 9)
      .cyl('#493a2e', 0, 0.46, 0, 0.433, 0.92, 0.247, 9)
    for (const s of [-1, 1]) model.cyl('#53402f', 0.65 * s, 4, 0, 0.141, 3.1, 0.073, 7, -s * 0.5)
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4 + i
      model.cyl(
        '#56402b',
        Math.cos(a) * 1.2,
        5 + rand(),
        Math.sin(a) * 1.2,
        0.107,
        3,
        0.036,
        6,
        -0.9 * Math.cos(a),
        0.9 * Math.sin(a),
      )
    }
    return pool(model.mesh(), 4000)
  })
  // Crossed, cut-out branch clusters keep fine leaf silhouettes in a single batch.
  leafMap.colorSpace = T.SRGBColorSpace
  leafMap.anisotropy = 2
  const leafMat = new T.MeshLambertMaterial({
    map: leafMap,
    alphaTest: 0.42,
    side: T.DoubleSide,
    emissiveMap: leafMap,
    emissive: 0x575443,
  })
  const crowns = pool(new T.Mesh(new T.PlaneGeometry(12.6, 8.4), leafMat), 36000)
  crowns.userData.distance = 165
  crowns.castShadow = true
  for (const tree of trees) tree.userData.distance = 161
  columns.userData.distance = arch.userData.distance = 126
  const dark = pool(shade(10, 9), 11500)
  function tree(p: Point) {
    if (!clearRoad(p, 2.45)) return
    const o = trees[Math.floor(rand() * trees.length)],
      s = 0.67 + rand() * 0.66
    if (reserved(p, 5.65)) {
      rand()
      return
    }
    solid(p, 0.63 * s)
    place(o, o.count++, p.x, 0, p.z, rand() * 6, s)
    place(dark, dark.count++, p.x, 0.03, p.z, 0, s)
    for (let j = 0; j < 3; j++)
      place(crowns, crowns.count++, p.x, (6.93 + 0.29 * j) * s, p.z, p.x + (j * Math.PI) / 3, s)
  }
  for (let i = 0; i < 110; i++) {
    const a = i * 2.4,
      r = 42 + rand() * 63
    tree({ x: 19 + Math.sin(a) * r, z: 9 + Math.cos(a) * r })
  }
  for (const e of edges) {
    const { a, b, angle, len, w } = e,
      m = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
    const cross = a.links.length > 2 || b.links.length > 2
    if (len < 2 || (cross && len < 6)) continue
    const rot = angle - Math.PI / 2
    const draw = (obj: T.InstancedMesh, p: Point, side: number, y: number, l: number) => {
      const q = offset(p, angle + Math.PI / 2, side)
      if (obj === curb && !clearRoad(q, -0.06)) return
      placeLong(obj, q.x, y, q.z, rot, l)
    }
    const count = Math.ceil(len / 4)
    for (const side of [-1, 1]) {
      if (!cross) {
        draw(stripe, m, side * (w / 2 - 0.68), 0.026, len + 0.22)
        for (let j = 0; j < count; j++)
          draw(
            curb,
            offset(a, angle, (len * (j + 0.5)) / count),
            side * (w / 2 + 0.11),
            0.056,
            len / count + 0.07,
          )
      }
      if (!cross && len > 8) {
        if (rand() > 0.49) tree(offset(m, angle + Math.PI / 2, side * (w / 2 + 3 + rand() * 2)))
        if (rand() > 0.68) {
          const q = offset(a, angle + Math.PI / 2, side * (w / 2 + 0.93))
          if (!reserved(q, 4.75) && clearRoad(q, 0.52)) {
            solid(q, 0.27)
            lanterns.push(offset(q, angle - (side * Math.PI) / 2, 1.89))
            place(lamp, lamp.count++, q.x, 0, q.z, angle - (side * Math.PI) / 2)
          }
        }
      }
    }
    if (!cross) {
      for (let j = 0; j < count; j++) {
        const p = offset(a, angle, ((j + 0.5) * len) / count)
        for (const side of w > 13 ? [-w / 6, w / 6] : [0])
          draw(stripe, p, side, 0.025, (len / count) * 0.49)
      }
    } else if (w > 8 && len > 9) {
      const p = offset(m, angle, (a.links.length > 2 ? 1 : -1) * 2.4)
      for (let j = 1; j < w - 1; j++) {
        const t = offset(p, angle + Math.PI / 2, j - w / 2 + 0.5)
        stripe.setMatrixAt(
          stripe.count++,
          new T.Matrix4()
            .makeRotationY(rot)
            .scale(new T.Vector3(2.4, 1, 3.5))
            .setPosition(t.x, 0.031, t.z),
        )
      }
    }
  }
  // District perimeter with alternating concrete chevrons.
  for (const sign of [-1, 1])
    for (const vertical of [true, false]) {
      const x = vertical ? sign * 892 : 0,
        z = vertical ? 0 : sign * 922,
        a = vertical ? Math.PI / 2 : 0
      walls.push({ x, z, a, w: 1900, h: 6, d: 1 })
      for (let t = -920; t < 920; t += 4)
        for (const y of [0.1, 0.32, 0.54, 0.76, 0.98])
          placeLong(curb, x + (vertical ? 0 : t), y, z + (vertical ? t : 0), a, 4)
    }
  // Central Park railings leave openings on the eight radial paths.
  const fence = pool(
    new Model()
      .box('#25494a', 0, 0.49, 0, 0.088, 1, 0.088)
      .box('#214742', 0, 0.74, 0, 2.04, 0.078, 0.08)
      .box('#35504a', 0, 0.27, 0, 2.04, 0.07, 0.08)
      .mesh(),
    360,
  )
  for (let i = 0; i < 352; i++) {
    if (i % 44 < 5) continue
    const ang = (i * TAU) / 352
    const pt = { x: 19 + Math.sin(ang) * 110, z: 9 + Math.cos(ang) * 110 }
    if (!reserved(pt, 5.4) && clearRoad(pt, 1.12))
      place(fence, fence.count++, 19 + Math.sin(ang) * 110, 0, 9 + Math.cos(ang) * 110, ang)
  }
  const billboard = (x: number, z: number, a: number, text: string, sub: string, color: string) => {
    const tex = paint(768, 256, (c) => {
      c.fillStyle = color
      c.fillRect(0, 0, 768, 256)
      c.strokeStyle = c.fillStyle = '#fff8e3'
      c.lineWidth = 6
      c.strokeRect(8, 8, 752, 240)
      c.textAlign = 'center'
      c.font = 'bold 78px sans-serif'
      c.fillText(text, 384, 111, 698)
      c.font = 'bold 66px sans-serif'
      c.fillText(sub, 384, 207, 698)
    })
    const group = new T.Group()
    const sign = new T.Mesh(
      new T.PlaneGeometry(4.9, 1.64),
      new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }),
    )
    sign.position.y = 3.66
    group.add(sign)
    const frame = new Model()
    for (const s of [-2, 2]) frame.cyl('#565865', s, 1.47, 0, 0.08, 2.95)
    group.add(frame.mesh())
    const q = verge({ x, z }, 2.65)
    if (!q || reserved(q, 6.5)) return
    for (const side of [-2, 2]) solid(offset(q, a + Math.PI / 2, side), 0.19)
    group.position.set(q.x, 0, q.z)
    group.rotation.y = a
    scene.add(group)
  }
  billboard(110, 85, 0.52, 'राजीव चौक', 'RAJIV CHOWK    ↑', '#106451')
  const stall = (i: number) => {
    const m = new Model(),
      color = ['#ba3827', '#048770', '#cb6517'][i]
    m.box('#753c25', 0, 0.65, 0, 2.94, 0.64, 1.47).box('#f9cd70', 0, 1, 0, 3, 0.08, 1.52)
    for (const s of [-1, 1]) {
      for (const d of [-1, 1]) {
        m.cyl('#342631', s * 1.11, 0.31, d * 0.69, 0.31, 0.12, 0.31, 12, 0, Math.PI / 2)
        m.cyl('#523326', s * 1.29, 1.68, d * 0.59, 0.045, 2.3)
      }
    }
    for (let k = 0; k < 12; k++) {
      const stripe = k % 2 ? color : '#fff1bd'
      m.box(stripe, k * 0.29 - 1.59, 2.81, 0, 0.292, 0.1, 2.3, 0, 0.144)
      m.box(stripe, k * 0.29 - 1.59, 2.52, 1.12, 0.292, 0.32, 0.06)
    }
    for (let k = 0; k < 14; k++)
      m.orb(
        ['#fabb27', '#ea7427', '#7b932a'][k % 3],
        (k % 7) * 0.33 - 0.98,
        1.17,
        k > 6 ? 0.18 : -0.17,
        0.19,
        0.16,
        0.19,
      )
    return pool(m.mesh(), 120)
  }
  const stalls = [stall(0), stall(1), stall(2)]
  const stallsPlaced: { p: Point; a: number }[] = []
  for (let k = 0; k < 90; k++) {
    const a = (k * TAU) / 90,
      r = k % 3 === 0 ? 142 : 139
    if (k % 7 > 2) continue
    const p = { x: 19 + Math.sin(a) * r, z: 9 + Math.cos(a) * r }
    if (reserved(p, 7) || !clearRoad(p, 2.42)) continue
    solid(p, 3.03, 1.55, a)
    stallsPlaced.push({ p, a })
    const o = stalls[k % 3]
    place(o, o.count++, p.x, 0, p.z, a + Math.PI)
    place(dark, dark.count++, p.x, 0.03, p.z, a, 0.58)
  }
  billboard(25, 125, 1.35, 'राजीव चौक', 'RAJIV CHOWK   ↑', '#15614f')
  billboard(-42, 125, 1.93, 'जनपथ', '←    JANPATH', '#0a5f56')
  billboard(-121, 34, Math.PI, 'मेट्रो', 'METRO     ↘', '#a33029')
  billboard(-66, -113, 0, 'राजीव चौक', 'METRO     ↘', '#ad3128')
  billboard(142, 79, Math.PI, 'बाहरी वृत्त', 'OUTER CIRCLE   ↑', '#105f59')
  const furnish = furniture(scene, props, fixtures, reserved)
  for (const { p, a } of stallsPlaced) furnish(p, a)
  return { ground, walls, fixtures, lanterns, flag, atlas }
}
