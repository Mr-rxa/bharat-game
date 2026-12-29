import * as T from 'three'
import { paint, batch, place, Model } from '../core/model'
import { polar } from '../core/math'
import { spokes } from './map'
export function lights(scene: T.Scene) {
  const lights: number[] = [],
    cables: number[] = []
  const bulb = new T.Mesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: '#ffeaaa' }))
  const dots = batch(scene, bulb, 640)
  let idx = 0
  function add(x: number, y: number, z: number, r: number) {
    place(dots, idx++, x, y, z, 0, r)
    if (r > 0.1) lights.push(x, y, z)
  }
  for (const b of spokes) {
    for (const r of [41.6, 58.55, 92.5, 109.5])
      for (let j = 1; j < 5; j++) {
        if (j === 1 && r > 46) continue
        const a = b + (2 * Math.PI * j) / 40,
          p = polar(a, r)
        for (const x of [1.21, 2.79]) add(p.x + Math.cos(a) * x, 5.09, p.z - Math.sin(a) * x, 0.306)
      }
    for (const r of [52, 101]) {
      const a = b + 0.355
      let prev: number[] = []
      for (let i = 0; i <= 20; i++) {
        const p = polar(a, r + (i - 10) * 1.11),
          y = 6.04 + 0.017 * (i - 10) ** 2
        if (i > 0) cables.push(...prev, p.x, y, p.z)
        prev = [p.x, y, p.z]
        add(p.x, y - 0.09, p.z, 0.092)
      }
    }
  }
  dots.count = idx
  const cord = new T.BufferGeometry()
  cord.setAttribute('position', new T.Float32BufferAttribute(cables, 3))
  scene.add(new T.LineSegments(cord, new T.LineBasicMaterial({ color: '#273341' })))
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(lights, 3))
  const soft = paint(64, 64, (c) => {
    const grad = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, '#fff9c8')
    grad.addColorStop(0.28, '#ffb52b86')
    grad.addColorStop(1, '#ff701500')
    c.fillStyle = grad
    c.fillRect(0, 0, 64, 64)
  })
  scene.add(
    new T.Points(
      geom,
      new T.PointsMaterial({
        size: 4.4,
        map: soft,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity: 0.8,
      }),
    ),
  )
  const railing = new Model()
  for (let i = -5; i <= 5; i++) railing.cyl('#304948', i * 0.475, 0.48, 0, 0.037, 0.96, 0.037, 5)
  railing.box('#3c5149', 0, 0.95, 0, 4.94, 0.095, 0.1)
  const fence = batch(scene, railing.mesh(), 40)
  for (let i = 0; i < 40; i++) {
    const a = spokes[Math.floor(i / 5)] + 0.154 + (i % 5) * 0.121,
      p = polar(a, 41.21)
    place(fence, i, p.x, 0, p.z, a)
  }
}
