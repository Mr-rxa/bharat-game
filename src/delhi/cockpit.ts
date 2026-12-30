import * as T from 'three'
import { Model, paint } from '../core/model'
import { type Player } from '../player/controller'

// Coordinates are relative to the driver's eye. Positive local X is the
// passenger side. Looking around rotates the camera independently of the car.
export function cockpit(scene: T.Scene, player: Player, renderer: T.WebGLRenderer) {
  const cabin = new T.Group()
  scene.add(cabin)
  cabin.visible = false
  const coal = '#161a22',
    leather = '#30343e',
    chrome = '#959b9e'
  const dash = new Model()
  dash.panel(leather, 0.326, -0.481, 0.805, 1.984, 0.431, 0.4, 0.085)
  dash.panel(coal, 0, -0.255, 0.685, 0.483, 0.183, 0.218, 0.04)
  dash.box(chrome, 0.326, -0.368, 0.6, 1.962, 0.018, 0.009)
  dash.box('#3ec0b5', 0.326, -0.36, 0.599, 1.955, 0.005, 0.009)
  for (const x of [-0.49, 0.445, 0.677, 1.1]) {
    dash.box(coal, x, -0.331, 0.607, 0.203, 0.055, 0.034)
    for (let i = 0; i < 4; i++) dash.box('#696e79', x, -0.353 + 0.012 * i, 0.588, 0.191, 0.004, 0.01)
  }
  for (const s of [-1, 1]) {
    const x = 0.326 + s * 0.927
    dash.box(coal, x, 0.035, 0.57, 0.058, 0.99, 0.127, 0, -0.695)
    dash.box(leather, x, 0.035, 0.566, 0.076, 0.99, 0.08, 0, -0.695)
    dash.box(coal, x, -0.36, -0.01, 0.117, 0.25, 1.36)
  }
  const hood = new T.Mesh(
    new T.BoxGeometry(1.83, 0.09, 1.23),
    new T.MeshPhongMaterial({ color: '#124589', shininess: 80 }),
  )
  hood.position.set(0.326, -0.43, 1.51)
  hood.rotation.x = 0.093
  const panel = dash.mesh()
  panel.castShadow = panel.receiveShadow = false
  cabin.add(panel, hood)
  const wheel = new Model()
  wheel.add(new T.TorusGeometry(0.174, 0.018, 10, 56), coal, 0, 0, 0)
  wheel.add(new T.TorusGeometry(0.159, 0.003, 6, 56), chrome, 0, 0, 0)
  wheel.box('#e44c2a', 0, 0.174, 0, 0.016, 0.038, 0.038)
  wheel.panel(leather, 0, 0, 0, 0.185, 0.121, 0.061, 0.029)
  wheel.box(coal, 0, 0, 0, 0.33, 0.049, 0.03)
  for (const sign of [-1, 1]) {
    wheel.box(chrome, 0.125 * sign, -0.03, -0.012, 0.073, 0.007, 0.014, 0, 0, sign * 0.13)
    wheel.box(chrome, sign * 0.009, 0, -0.033, 0.006, 0.031, 0.004, 0, 0, -sign * 0.67)
  }
  wheel.box(coal, 0, -0.102, 0, 0.058, 0.142, 0.032)
  const steering = wheel.mesh()
  steering.position.set(0, -0.392, 0.38)
  steering.rotation.x = 0.26
  steering.castShadow = steering.receiveShadow = false
  cabin.add(steering)
  const map = paint(512, 160, () => {})
  const ctx = (map.image as HTMLCanvasElement).getContext('2d')!
  const cluster = new T.Mesh(new T.PlaneGeometry(0.408, 0.127), new T.MeshBasicMaterial({ map }))
  cluster.position.set(0, -0.239, 0.573)
  cluster.rotation.y = Math.PI
  cabin.add(cluster)
  const rear = new T.PerspectiveCamera(27, 3.7, 0.2, 134)
  const target = new T.WebGLRenderTarget(296, 80)
  const mirror = new T.Group()
  const housing = new Model()
    .panel(coal, 0, 0, 0, 0.329, 0.096, 0.035, 0.016)
    .box(coal, 0, 0.133, 0, 0.021, 0.2, 0.018)
    .mesh()
  housing.castShadow = housing.receiveShadow = false
  const glass = new T.Mesh(
    new T.PlaneGeometry(0.299, 0.081),
    new T.MeshBasicMaterial({ map: target.texture }),
  )
  // Reverse the horizontal image as a real mirror would.
  glass.scale.x = -1
  glass.rotation.y = Math.PI
  glass.position.z = -0.019
  mirror.add(housing, glass)
  mirror.position.set(0.243, 0.238, 0.533)
  cabin.add(mirror)
  cabin.traverse((o) => o.layers.set(1))
  let lastSpeed = Infinity,
    lastFrame = -1
  function instruments(speed: number) {
    if (lastSpeed === speed) return
    lastSpeed = speed
    ctx.fillStyle = '#080d16'
    ctx.fillRect(0, 0, 512, 160)
    for (const x of [93, 419]) {
      ctx.save()
      ctx.translate(x, 84)
      for (let i = 0; i <= 40; i++) {
        const a = 2.31 + i * 0.12
        ctx.fillStyle = i > 33 ? '#ff4d31' : '#a3faff'
        ctx.beginPath()
        ctx.arc(Math.cos(a) * 67, Math.sin(a) * 67, i % 5 ? 1.4 : 3.6, 0, 7)
        ctx.fill()
      }
      ctx.strokeStyle = '#ff5d38'
      ctx.lineWidth = 5
      ctx.rotate(
        2.31 + 4.8 * (x === 93 ? Math.min(1, Math.abs(speed) / 240) : 0.13 + (Math.abs(speed) % 36) / 52),
      )
      ctx.beginPath()
      ctx.moveTo(-7, 0)
      ctx.lineTo(61, 0)
      ctx.stroke()
      ctx.restore()
    }
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.font = 'bold 67px sans-serif'
    ctx.fillText(String(Math.abs(speed)), 256, 94)
    ctx.font = 'bold 21px sans-serif'
    ctx.fillStyle = '#69ede4'
    ctx.fillText((speed < 0 ? 'R' : 'D') + '   km/h', 256, 126)
    map.needsUpdate = true
  }
  return (camera: T.PerspectiveCamera, turn: number, t: number, quality: number, coat: T.Color) => {
    const { c } = player
    const active = c.first && c.mounted >= 2 && c.mounted <= 4
    cabin.visible = false
    if (!active) {
      lastFrame = -1
      return
    }
    hood.material.color.copy(coat)
    cabin.position.copy(camera.position)
    cabin.rotation.y = c.heading
    cabin.rotateZ(player.ride().state.tilt * 0.44)
    steering.rotation.z = turn * 1.36
    instruments(Math.round(c.speed * 3.6))
    mirror.visible = quality > 0 && camera.aspect > 0.88
    if (mirror.visible && (lastFrame < 0 || t < lastFrame || t - lastFrame > 0.16)) {
      rear.position.copy(camera.position)
      rear.rotation.y = c.heading
      renderer.setRenderTarget(target)
      renderer.render(scene, rear)
      renderer.setRenderTarget(null)
      lastFrame = t
    }
    cabin.visible = true

    camera.layers.enable(1)
  }
}
