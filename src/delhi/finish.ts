import * as T from 'three'
import { paint, batch, place } from '../core/model'
import { type Player } from '../player/controller'
import { type streetscape } from './traffic'
import { dist, offset } from '../core/math'

// A small set of additive light sprites and pools of light shared by all local traffic.
export function finish(scene: T.Scene, player: Player, road: ReturnType<typeof streetscape>) {
  const glow = paint(96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    for (const [t, color] of [
      [0, '#fff'],
      [0.12, '#ffffffcf'],
      [0.32, '#ffffff4f'],
      [1, '#ffffff00'],
    ] as const)
      g.addColorStop(t, color)
    c.fillStyle = g
    c.fillRect(0, 0, 96, 96)
  })
  const spot = paint(128, 128, (c) => {
    const grad = c.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, '#fff6d400')
    grad.addColorStop(0.74, '#ffebaa70')
    grad.addColorStop(1, '#fff2cb00')
    c.fillStyle = grad
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(128, 0)
    c.lineTo(68, 128)
    c.lineTo(59, 128)
    c.fill()
  })
  const lit = (map: T.Texture) =>
    new T.MeshBasicMaterial({ map, blending: T.AdditiveBlending, transparent: true, depthWrite: false })
  const beams = batch(scene, new T.Mesh(new T.PlaneGeometry(5, 9).rotateX(-Math.PI / 2), lit(spot)), 2)
  const pools = batch(
    scene,
    new T.Mesh(new T.PlaneGeometry(1.11, 3.4).rotateX(-Math.PI / 2), lit(glow)),
    62,
  )
  const lights = batch(scene, new T.Mesh(new T.PlaneGeometry(1.29, 1.29), lit(glow)), 62)
  for (const o of [lights, pools, beams]) o.frustumCulled = false
  const amber = new T.Color('#ff3012'),
    cream = new T.Color('#fff2c3')
  for (const [i, r] of player.rides.entries()) {
    if (i < 2 || i === 5) continue
    const tag = paint(256, 72, (ctx) => {
      ctx.fillStyle = '#fff6cb'
      ctx.fillRect(0, 0, 256, 72)
      ctx.fillStyle = '#133e80'
      ctx.fillRect(0, 0, 26, 72)
      ctx.font = 'bold 15px Arial'
      ctx.fillStyle = '#fff'
      ctx.fillText('IND', 1, 52)
      ctx.font = 'bold 44px Arial'
      ctx.fillStyle = '#142432'
      ctx.fillText('DL 3C ' + (2135 + i * 1302), 32, 53, 216)
    })
    const plate = new T.Mesh(new T.PlaneGeometry(0.586, 0.165), new T.MeshBasicMaterial({ map: tag }))
    plate.position.set(i === 4 ? 0.645 : 0, i === 2 ? 0.761 : 0.69, -[0, 0, 2.069, 2.31, 2.01][i])
    plate.rotation.y = Math.PI
    r.mesh.add(plate)
    // Gloss on the player's painted panels and glazing with a sky tint at grazing angles.
    const material = new T.MeshPhongMaterial({
      vertexColors: true,
      shininess: 66,
      specular: '#404858',
      flatShading: false,
    })
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float rim=pow(1.0-max(0.,dot(normal,normalize(vViewPosition))),3.);
   float glaze=smoothstep(.012,.07,diffuseColor.b);
   vec3 source=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float band=smoothstep(-.16,.18,source.y);
   float tower=.11*step(.51,fract(sin(floor(atan(source.z,source.x)*12.))*4715.));
   vec3 tint=mix(vec3(.022,.032,.041),vec3(.83,.52,.32),smoothstep(tower-.025,tower+.025,source.y));
   tint=mix(tint,vec3(.31,.46,.69),smoothstep(.12,.8,source.y));
   outgoingLight+=tint*(.078+rim*.41)*glaze*band;
   #include <opaque_fragment>`,
      )
    }
    ;(r.mesh as T.Mesh).material = material
  }
  const temp = new T.Object3D()
  return (camera: T.Camera, sky: number, nitro: boolean) => {
    const { pos, c } = player
    beams.count = pools.count = lights.count = 0
    const night = 0.5 + 0.5 * Math.sin((sky * Math.PI * 2) / 336)
    ;(beams.material as T.MeshBasicMaterial).opacity = 0.42 + night * 0.58
    const draw = (
      x: number,
      z: number,
      a: number,
      wide: number,
      end: number,
      y: number,
      front: boolean,
      scale: number,
    ) => {
      for (const side of [-1, 1]) {
        const p = offset(offset({ x, z }, a, end), a + Math.PI / 2, wide * side)
        const col = front ? cream : amber
        temp.position.set(p.x, y, p.z)
        temp.scale.setScalar(scale)
        temp.quaternion.copy(camera.quaternion)
        temp.updateMatrix()
        lights.setColorAt(lights.count, col)
        lights.setMatrixAt(lights.count++, temp.matrix)
        const spot = offset(p, a, front ? 1.35 : -1.08)
        pools.setColorAt(pools.count, col)
        place(pools, pools.count++, spot.x, 0.045, spot.z, a, scale * 0.79)
      }
    }
    if (c.mounted >= 0) {
      const i = c.mounted
      for (let j = 0; j < 2; j++) {
        const q = offset(offset(pos, c.heading, 5.24), c.heading + Math.PI / 2, j ? 0.68 : -0.68)
        place(beams, beams.count++, q.x, 0.052, q.z, c.heading + Math.PI)
      }
      if (nitro && !c.first)
        for (const side of [-1, 1]) {
          const back = offset(
            offset(pos, c.heading, -[1.21, 1.39, 2.18, 2.37, 2.19, 1.13][i]),
            c.heading + Math.PI / 2,
            side * (i === 0 || i === 5 ? 0.17 : 0.64),
          )
          temp.position.set(back.x, 0.404, back.z)
          temp.scale.setScalar(0.82 + Math.sin(sky * 39) * 0.23)
          temp.quaternion.copy(camera.quaternion)
          temp.updateMatrix()
          const blue = new T.Color('#25dcff')
          lights.setColorAt(lights.count, blue)
          lights.setMatrixAt(lights.count++, temp.matrix)
          pools.setColorAt(pools.count, blue)
          place(pools, pools.count++, back.x, 0.053, back.z, c.heading, 1.4)
        }
      if (!c.first && i >= 1) {
        draw(
          pos.x,
          pos.z,
          c.heading,
          [0, 0.58, 0.79, 0.72, 0.72, 0.057][i],
          -[0, 1.245, 2.1, 2.34, 2.032, 1.036][i],
          i === 1 ? 0.69 : 0.948,
          false,
          c.braking ? 1.25 : 0.75,
        )
      }
    }
    for (const car of road.cars) {
      if (car.hidden || dist(car, pos) > 82 || car.slot % 6 === 2 || car.slot % 6 === 3) continue
      const front =
        Math.sin(car.yaw) * (camera.position.x - car.x) +
          Math.cos(car.yaw) * (camera.position.z - car.z) >
        0
      const auto = car.slot % 6 === 1
      draw(
        car.x,
        car.z,
        car.yaw,
        auto ? 0.51 : 0.701,
        (auto ? 1.26 : car.slot % 6 === 0 ? 2.35 : 2.16) * (front ? 1 : -1),
        auto ? 0.876 : 0.94,
        front,
        0.48 + night * 0.36,
      )
    }
    for (const o of [beams, pools, lights]) {
      o.instanceMatrix.needsUpdate = true
      if (o.instanceColor) o.instanceColor.needsUpdate = true
    }
  }
}
