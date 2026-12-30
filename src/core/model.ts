import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const primitives = new Map<string, T.BufferGeometry>()
const matte = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
const base = new T.BoxGeometry(),
  ball = new T.IcosahedronGeometry(1, 0),
  smooth = new T.SphereGeometry(1, 10, 7)
export class Model {
  parts: T.BufferGeometry[] = []
  add(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    let p = g.index ? g.toNonIndexed() : g.clone()
    p.deleteAttribute('uv')
    p.scale(w, h, d).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x, y, z)
    let c = new T.Color(color),
      pos = p.attributes.position,
      colors = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) c.toArray(colors, i * 3)
    p.setAttribute('color', new T.BufferAttribute(colors, 3))
    this.parts.push(p)
    return this
  }
  box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    return this.add(base, c, x, y, z, w, h, d, ry, rx, rz)
  }
  panel(color: string, x: number, y: number, z: number, w: number, h: number, d: number, r = 0.11) {
    const geo = new RoundedBoxGeometry(w, h, d, 2, r)
    return this.add(geo, color, x, y, z)
  }
  orb(c: string, x: number, y: number, z: number, w: number, h = w, d = w, round = false) {
    return this.add(round ? smooth : ball, c, x, y, z, w, h, d)
  }
  cyl(c: string, x: number, y: number, z: number, r: number, h: number, top = r, n = 10, rz = 0, rx = 0) {
    const key = [top / r, n].join()
    if (!primitives.has(key)) primitives.set(key, new T.CylinderGeometry(top / r, 1, 1, n))
    return this.add(primitives.get(key)!, c, x, y, z, r, h, r, 0, rx, rz)
  }
  mesh() {
    const obj = new T.Mesh(mergeGeometries(this.parts), matte)
    obj.castShadow = obj.receiveShadow = true
    this.parts = []
    return obj
  }
}
export function batch(parent: T.Object3D, obj: T.Mesh, count: number) {
  const out = new T.InstancedMesh(obj.geometry, obj.material, count)
  out.castShadow = obj.castShadow
  out.receiveShadow = obj.receiveShadow
  parent.add(out)
  return out
}
export function place(obj: T.InstancedMesh, i: number, x: number, y: number, z: number, a = 0, s = 1) {
  const m = new T.Matrix4()
    .makeRotationY(a)
    .scale(new T.Vector3(s, s, s))
    .setPosition(x, y, z)
  obj.setMatrixAt(i, m)
}
export function paint(w: number, h: number, fn: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  fn(el.getContext('2d')!)
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
const shadow = () =>
  paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 64)
    g.addColorStop(0, '#140e22df')
    g.addColorStop(0.6, '#110d21a0')
    g.addColorStop(1, '#140e2200')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
let sm: T.MeshBasicMaterial
export function shade(w: number, d: number) {
  sm ??= new T.MeshBasicMaterial({ map: shadow(), transparent: true, depthWrite: false, opacity: 0.78 })
  const s = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), sm)
  s.position.y = 0.032
  return s
}
// Reuse instance slots and omit fine detail behind the camera or beyond the fog.
export function detailRange(scene: T.Scene) {
  const pools: { mesh: T.InstancedMesh; matrices: T.Matrix4[]; range: number }[] = []
  scene.traverse((m) => {
    if (!(m instanceof T.InstancedMesh)) return
    if (m.count > m.instanceMatrix.count) throw Error('Batch capacity exceeded')
    const matrices = Array.from({ length: m.count }, (_, i) => {
      const t = new T.Matrix4()
      m.getMatrixAt(i, t)
      return t
    })
    pools.push({
      mesh: m,
      matrices,
      range: m.userData.distance ?? (m.geometry instanceof T.PlaneGeometry ? 100 : 69),
    })
    m.frustumCulled = false
  })
  const eye = new T.Vector3(9999, 0, 0),
    dir = new T.Vector3(),
    v = new T.Vector3(),
    fwd = new T.Vector3()
  let behind = 10
  return (camera: T.Camera, rearView = false) => {
    const rangeBehind = rearView ? 55 : 10
    camera.getWorldDirection(fwd)
    if (behind === rangeBehind && eye.distanceToSquared(camera.position) < 9 && dir.dot(fwd) > 0.991)
      return
    behind = rangeBehind
    eye.copy(camera.position)
    dir.copy(fwd)
    for (const { mesh, matrices, range } of pools) {
      mesh.count = 0
      for (const matrix of matrices) {
        v.setFromMatrixPosition(matrix).sub(eye)
        if (v.lengthSq() < range * range && v.dot(dir) > -behind) mesh.setMatrixAt(mesh.count++, matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
