import * as T from 'three'
import { Model, paint, batch, place } from '../core/model'
import { rng, TAU, offset, type Point } from '../core/math'
import { clearRoad, verge } from './roads'
import info from './places.json'

// Recessed windows and cut stone on the arcade, curtain walls on taller office blocks.
// Eight street bays, four upper-floor styles and four glass office sections.
export function elevations(shops: T.Texture, stone: T.Texture) {
  const random = rng(497)
  return paint(2048, 1024, (c) => {
    for (let bay = 0; bay < 16; bay++) {
      c.save()
      c.translate((bay % 4) * 512, Math.floor(bay / 4) * 256)
      c.drawImage(stone.image, 0, 0, 512, 256)
      const rect = (fill: string, x: number, y: number, w: number, h: number) => {
        c.fillStyle = fill
        c.fillRect(x, y, w, h)
      }
      const grad = c.createLinearGradient(0, 0, 0, 256)
      grad.addColorStop(0, '#21160f90')
      grad.addColorStop(0.21, '#fff6eab3')
      grad.addColorStop(0.76, '#fffbedcb')
      grad.addColorStop(1, '#716a5c88')
      c.fillStyle = grad
      c.fillRect(0, 0, 512, 256)
      if (bay < 8) {
        // Retain only the bottom display cases. Signboards are set separately.
        c.drawImage(
          shops.image,
          (bay % 4) * 320,
          Math.floor(bay / 4) * 320 + 211,
          320,
          109,
          0,
          46,
          512,
          210,
        )
        rect('#352e28', 0, 0, 512, 56)
        rect('#100c0a55', 0, 56, 512, 16)
        rect('#342e27', 0, 239, 512, 12)
        rect('#b3a593', 0, 251, 512, 5)
      } else if (bay < 12) {
        for (let x = 34; x < 500; x += 171) {
          rect('#70685968', x - 9, 47, 127, 169)
          rect('#efe9da', x - 5, 41, 116, 172)
          rect('#463e33', x, 48, 104, 158)
          const lamp = random() > 0.78
          for (let k = 0; k < 2; k++)
            for (let j = 0; j < 4; j++)
              rect(
                lamp
                  ? ['#b97b48', '#f5b667', '#ffd991', '#b56933'][j]
                  : ['#466071', '#344553', '#252f38', '#1a2224'][j],
                x + 6 + k * 47,
                54 + j * 37,
                44,
                33,
              )
          rect('#131c2866', x, 48, 105, 24)
          if (bay === 9 || bay === 11)
            for (const s of [-23, 106]) {
              rect('#454b44', x + s, 53, 21, 149)
              for (let k = 57; k < 200; k += 5) rect('#868378', x + s, k, 21, 1)
            }
          rect('#54483688', x - 18, 32, 144, 20)
          rect('#fff9eb', x - 19, 24, 145, 13)
          rect('#55453480', x - 12, 213, 130, 9)
          rect('#fff3dc', x - 11, 205, 128, 10)
        }
        for (let i = 0; i < 180; i++)
          rect('#6d5d5016', random() * 512, 0, 1 + random() * 3, random() * 51)
        rect('#746555', 0, 246, 512, 10)
      } else {
        rect(['#384e61', '#455759', '#664d45', '#233a47'][bay - 12], 0, 0, 512, 256)
        for (let j = 0; j < 8; j++) {
          rect('#11171c88', 64 * j, 31, 63, 189)
          rect(random() > 0.89 ? '#e8a45d' : '#92bbca42', 64 * j + 4, 34, 56, 152)
          rect('#fbf8e4b0', 64 * j + 2, 0, 4, 245)
          rect('#fafbe942', 64 * j + 7, 45, 53, 6)
          rect('#141a1f69', 64 * j + 7, 105, 54, 3)
        }
        rect('#c4b7a9', 0, 211, 512, 33)
        rect('#131a21', 0, 244, 512, 12)
      }
      c.restore()
    }
  })
}

type Board = Point & { a: number; y: number; w: number; h: number; label: string; kind: number }
export function architecture(scene: T.Scene) {
  const signs: Board[] = []
  const names = info.buildings as Record<string, (string | number)[]>
  const stores = info.shops.map(([x, z, label]) => ({ x: +x, z: +z, label: String(label), used: false }))
  const roof = new Model().cyl('#282b2a', 0, 0.92, 0, 0.89, 1.72, 0.89, 14)
  for (const y of [0.26, 0.5, 0.74, 0.98, 1.22, 1.46, 1.7])
    roof.cyl('#41413b', 0, y, 0, 0.93, 0.066, 0.93, 14)
  roof.cyl('#292d30', 0, 1.89, 0, 0.8, 0.2, 0.58)
  const tanks = batch(scene, roof.mesh(), 1800)
  tanks.count = 0
  const railing = new Model()
    .box('#e6dbce', 0, 0, 0, 1, 0.18, 1.25)
    .box('#493f36', 0, 0.89, 0.52, 1, 0.064, 0.061)
    .box('#514337', 0, 0.28, 0.52, 1, 0.044, 0.058)
  for (let i = -9; i <= 9; i++) railing.box('#4d4339', i / 19, 0.58, 0.52, 0.005, 0.618, 0.038)
  const rails = batch(scene, railing.mesh(), 6000)
  rails.count = 0
  rails.userData.distance = 91
  const boxes = batch(
    scene,
    new Model()
      .box('#c8c1ad', 0, 0.6, 0, 3, 1.2, 2.2)
      .box('#474646', 0, 0.64, 1.1, 2.55, 0.9, 0.03)
      .mesh(),
    1800,
  )
  boxes.count = 0
  const painted = new Set<number>()
  const generic = [
    'खादी   KHADI',
    'HANDLOOM',
    'BOOK HOUSE',
    'चाय   •   COFFEE',
    'EMPORIUM',
    'दिल्ली  •  DELHI',
    'किताब घर',
    'MEDICAL STORE',
    'कपड़ा बाज़ार',
    'ARTS & CRAFTS',
    'सिलाई घर',
    'MITHAI',
  ]
  function bay(
    id: number,
    x: number,
    z: number,
    a: number,
    w: number,
    height: number,
    cp: boolean,
    seed: number,
  ) {
    if (w < 3) return
    const pt = { x, z }
    if (!painted.has(id) && w > 5) {
      painted.add(id)
      const top = offset(pt, a, -2.1)
      if (id % 3 === 0) place(tanks, tanks.count++, top.x, height, top.z, a)
      else place(boxes, boxes.count++, top.x, height, top.z, a)
      if (names[id]?.[0])
        signs.push({
          ...offset(pt, a, 0.58),
          a,
          y: height - 0.77,
          w: w * 0.98,
          h: 1.15,
          label: String(names[id][0]),
          kind: 1,
        })
    }
    if (!cp) return
    const p = offset(pt, a, 0.42)
    if (height >= 8 && seed % 3 !== 0)
      rails.setMatrixAt(
        rails.count++,
        new T.Matrix4()
          .makeRotationY(a)
          .scale(new T.Vector3(w, 1, 1))
          .setPosition(p.x, 5.16, p.z),
      )
    let nearest: (typeof stores)[number] | undefined,
      range = 16
    for (const s of stores) {
      if (s.used || Math.abs(s.x - x) > range || Math.abs(s.z - z) > range) continue
      const d = Math.hypot(s.x - x, s.z - z)
      if (d < range) {
        nearest = s
        range = d
      }
    }
    if (nearest) nearest.used = true
    const label = nearest?.label || generic[(id + seed + Math.floor(Math.abs(x + z))) % generic.length]
    signs.push({ ...offset(pt, a, 0.12), a, y: 3.88, w: w - 0.24, h: 0.83, label, kind: 0 })
  }
  function complete() {
    // One texture for all the individual shop boards.
    const labels = [...new Set(signs.map((s) => s.label))]
    const cols = 4,
      rows = Math.ceil(labels.length / cols)
    const tex = paint(cols * 384, rows * 56, (c) => {
      labels.forEach((label, i) => {
        c.save()
        c.translate((i % cols) * 384, Math.floor(i / cols) * 56)
        c.fillStyle = ['#13252a', '#782721', '#1e3730', '#262428', '#641f20', '#162742'][i % 6]
        c.fillRect(0, 0, 384, 56)
        c.fillStyle = i % 3 ? '#fff6dd' : '#ffc96b'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = 'bold 32px sans-serif'
        c.fillText(label.toUpperCase(), 192, 29, 362)
        c.fillRect(5, 3, 374, 1)
        c.fillRect(5, 52, 374, 1)
        c.restore()
      })
    })
    const mat = new T.MeshBasicMaterial({ map: tex })
    const partitions = new Map<number, { v: number[]; uv: number[] }>()
    for (const s of signs) {
      const idx = labels.indexOf(s.label),
        key = Math.floor(s.x / 170) * 100 + Math.floor(s.z / 170)
      if (!partitions.has(key)) partitions.set(key, { v: [], uv: [] })
      const { v, uv } = partitions.get(key)!
      for (const [u, t] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [1, 1],
        [0, 1],
        [0, 0],
      ]) {
        const k = (u - 0.5) * s.w
        v.push(s.x + k * Math.cos(s.a), s.y + (t - 0.5) * s.h, s.z - k * Math.sin(s.a))
        uv.push(
          ((idx % cols) + 0.005 + u * 0.99) / cols,
          1 - (Math.floor(idx / cols) + 0.98 - t * 0.96) / rows,
        )
      }
    }
    for (const { v, uv } of partitions.values()) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      scene.add(new T.Mesh(g, mat))
    }
  }
  return { bay, complete, height: (id: number) => Number(names[id]?.[1] || 0) }
}

export function landmarks(scene: T.Scene, solid: (p: Point, w: number, d?: number, a?: number) => void) {
  const portal = new Model()
  for (const side of [-1, 1]) {
    portal.box('#958570', side * 2.17, 0.58, 0, 0.35, 1.16, 5.85)
    portal.box('#222832', side * 2.17, 1.17, 0, 0.43, 0.1, 5.95)
    for (const z of [-2.65, 0, 2.65]) portal.cyl('#b4b1aa', side * 2.17, 2.09, z, 0.11, 3.28)
    portal.box('#233043', side * 2.17, 3.16, 0, 0.17, 0.36, 5.9)
    portal.box('#afb7ae', side * 1.41, 1.07, 0, 0.068, 0.082, 5.3)
  }
  portal.box('#2e425b', 0, 3.58, 0, 4.81, 0.21, 6.16)
  portal.box('#216da6', 0, 3.8, 0, 4.43, 0.23, 6.13)
  portal.box('#233244', 0, 3.29, 2.97, 4.82, 0.79, 0.17)
  portal.box('#24262c', 0, 1.58, -2.64, 4.36, 3.16, 0.16)
  for (let i = 0; i < 14; i++) portal.box('#697077', 0, 0.1 + i * 0.058, 2.8 - i * 0.39, 4, 0.124, 0.4)
  const gate = portal.mesh()
  for (const [num, [x, z]] of Object.entries(info.gates)) {
    const a = Math.atan2(x - 19, z - 9) + Math.PI / 2
    const q = verge({ x, z }, 3.9)
    if (!q || !clearRoad(q, 3.75)) continue
    const mesh = gate.clone()
    mesh.rotation.y = a
    mesh.position.set(q.x, 0, q.z)
    scene.add(mesh)
    solid(q, 4.65, 6.03, a)
    const sign = paint(768, 128, (c) => {
      c.fillStyle = '#ecebe7'
      c.fillRect(0, 0, 768, 128)
      c.strokeStyle = '#bf2024'
      c.lineWidth = 12
      c.beginPath()
      c.arc(65, 63, 41, 0, TAU)
      c.stroke()
      c.fillStyle = '#bf2024'
      c.fillRect(9, 51, 111, 24)
      c.fillStyle = '#141926'
      c.textAlign = 'center'
      c.font = 'bold 55px sans-serif'
      c.fillText('राजीव चौक', 380, 57)
      c.font = 'bold 49px sans-serif'
      c.fillText('RAJIV CHOWK', 380, 109)
      c.fillStyle = '#1c3768'
      c.fillRect(626, 0, 142, 128)
      c.fillStyle = 'white'
      c.font = 'bold 28px sans-serif'
      c.fillText('GATE', 697, 32)
      c.font = 'bold 85px sans-serif'
      c.fillText(num, 697, 111)
    })
    for (const side of [-1, 1]) {
      const board = new T.Mesh(new T.PlaneGeometry(4.8, 0.79), new T.MeshBasicMaterial({ map: sign }))
      board.position.set(0, 3.29, side * 3.071)
      board.rotation.y = side > 0 ? 0 : Math.PI
      mesh.add(board)
    }
  }
  const [x, z, height] = info.flag
  solid({ x, z }, 1.1)
  const mast = new Model()
    .cyl('#dddcd4', x, height / 2, z, 0.39, height, 0.21, 16)
    .cyl('#985d41', x, 0.68, z, 1.22, 1.36, 0.92, 16)
  scene.add(mast.mesh())
  const flag = paint(576, 384, (c) => {
    for (const [i, color] of ['#ff8520', '#ffffff', '#108533'].entries()) {
      c.fillStyle = color
      c.fillRect(0, i * 128, 576, 128)
    }
    c.translate(288, 192)
    c.strokeStyle = c.fillStyle = '#0f2473'
    c.lineWidth = 4
    c.beginPath()
    c.arc(0, 0, 57, 0, TAU)
    c.stroke()
    c.beginPath()
    c.arc(0, 0, 10, 0, TAU)
    c.fill()
    for (let i = 0; i < 24; i++) {
      c.rotate(TAU / 24)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(-2.7, 19)
      c.lineTo(0, 57)
      c.lineTo(2.7, 19)
      c.fill()
    }
  })
  const cloth = new T.PlaneGeometry(27, 18, 32, 6).translate(13.5, 0, 0)
  const material = new T.MeshBasicMaterial({ map: flag, side: T.DoubleSide })
  const banner = new T.Mesh(cloth, material)
  banner.position.set(x, height - 9, z)
  banner.rotation.y = -1.1
  scene.add(banner)
  const attr = cloth.attributes.position
  return (t: number) => {
    for (let i = 0; i < attr.count; i++) {
      const u = attr.getX(i)
      attr.setZ(
        i,
        Math.min(1, u / 4) *
          (Math.sin(0.51 * u - 2.8 * t) + 0.64 * Math.sin(u * 0.27 - 2 * t + attr.getY(i) * 0.19)),
      )
    }
    attr.needsUpdate = true
  }
}
