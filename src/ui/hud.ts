import { route } from '../missions/navigate'
import * as T from 'three'
import type { Player } from '../player/controller'
import { dist, TAU, delta, clamp, Point } from '../core/math'
import { spokes, rings } from '../world/map'
import { Progress, target, story, preference, rideNames } from '../missions/story'
import { Settings } from '../save'
import type { patrol } from '../police'
export const $ = (id: string) => document.getElementById(id)!
const set = (id: string, v: string) => {
  if ($(id).textContent !== v) $(id).textContent = v
}
const key = (k: string, v: string) => '<kbd>' + k + '</kbd> ' + v
export function interfaceLayer(
  scene: T.Scene,
  p: Player,
  state: Progress,
  prefs: Settings,
  police: ReturnType<typeof patrol>,
) {
  $('ui').innerHTML = `<div id="hud">
 <div id="mission" class="glass"><div id="kicker"></div><b id="destination"></b><div id="route"></div></div>
 <div id="wallet"><div class="glass" id="cash"></div><button class="glass" id="pause" aria-label="Pause"><i></i><i></i></button></div>
 <div id="heat"></div><div id="notice"></div>
 <canvas id="map" width="330" height="330"></canvas>
 <div id="speed"></div><div id="hint"></div>
 <div id="pin"><i></i><span></span></div>
 <button id="interact"></button><div id="pad"><div></div></div>
 <button class="touch" id="jump"></button><button class="touch" id="boost"></button>
 </div><div id="overlay" hidden></div>`
  const g = new T.Group()
  const ring = new T.Mesh(
    new T.RingGeometry(4.98, 5.35, 54),
    new T.MeshBasicMaterial({ color: 0xffb536, side: T.DoubleSide }),
  )
  ring.rotation.x = -Math.PI / 2
  g.add(ring)
  const pillar = new T.Mesh(
    new T.CylinderGeometry(5.21, 5.21, 0.65, 50, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffbf36,
      transparent: true,
      opacity: 0.28,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
  pillar.position.y = 0.32
  g.add(pillar)
  scene.add(g)
  const map = ($('map') as HTMLCanvasElement).getContext('2d')!
  function drawMap() {
    const c = map
    c.save()
    c.fillStyle = '#183436'
    c.fillRect(0, 0, 330, 330)
    c.translate(165, 165)
    const scale = 1.79
    c.scale(scale, scale)
    c.rotate(p.c.yaw + Math.PI)
    c.translate(-p.pos.x, -p.pos.z)
    function circle(x: number, z: number, r: number, color: string) {
      c.beginPath()
      c.fillStyle = color
      c.arc(x, z, r, 0, TAU)
      c.fill()
    }
    circle(0, 0, 40, '#35604f')
    circle(0, 0, 13, '#648572')
    c.strokeStyle = '#617878'
    c.lineWidth = 12
    for (const r of rings) {
      c.beginPath()
      c.arc(0, 0, r, 0, TAU)
      c.stroke()
    }
    for (const a of spokes) {
      c.save()
      c.rotate(-a)
      c.beginPath()
      c.moveTo(0, 50)
      c.lineTo(0, 146)
      c.stroke()
      c.restore()
    }
    const goal = target(state)
    if (goal) {
      c.strokeStyle = '#ffbc51'
      c.lineWidth = 2.49
      c.setLineDash([3, 3])
      c.beginPath()
      c.moveTo(p.pos.x, p.pos.z)
      for (const point of route(p.pos, goal)) c.lineTo(point.x, point.z)
      c.stroke()
      const waypoint = route(p.pos, goal).find((q) => dist(p.pos, q) > 78) || goal
      const k = Math.min(1, 80 / Math.max(1, dist(p.pos, waypoint)))
      const x = p.pos.x + (waypoint.x - p.pos.x) * k,
        z = p.pos.z + (waypoint.z - p.pos.z) * k
      circle(x, z, 6, '#20343b')
      circle(x, z, 4.8, '#ffb32c')
    }
    p.rides.forEach((v, i) => {
      if (i !== p.c.mounted) circle(v.p.x, v.p.z, 2.95, '#6be6e2')
    })
    police.units.forEach((u) => {
      if (u.group.visible) circle(u.p.x, u.p.z, 3.48, '#ff4b33')
    })
    c.restore()
    c.save()
    c.translate(165, 165)
    c.rotate(p.c.yaw - p.c.heading)
    c.fillStyle = 'white'
    c.strokeStyle = '#132c33'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(0, -19)
    c.lineTo(-13, 15)
    c.lineTo(0, 9)
    c.lineTo(13, 15)
    c.closePath()
    c.stroke()
    c.fill()
    c.restore()
  }
  let until = 0
  function notify(text: string, seconds = 3) {
    $('notice').textContent = text
    until = performance.now() + seconds * 1000
  }
  const hi = (en: string, h: string) => (prefs.lang ? h : en)
  const touch = () =>
    prefs.controls === 2 ||
    (prefs.controls === 0 && (matchMedia('(pointer:coarse)').matches || innerWidth <= 600))
  function settingsTop() {
    return innerWidth < 600 ? 235 : 138
  }
  function update(camera: T.Camera, t: number) {
    const m = story[state.mission],
      goal = target(state),
      l = prefs.lang,
      v = p.ride(),
      h = police.h
    $('hud').classList.toggle('mobile', touch())
    $('notice').hidden = performance.now() > until
    set('cash', '₹ ' + state.cash.toLocaleString('en-IN'))
    set(
      'heat',
      h.level
        ? '★'.repeat(h.level) +
            '   ' +
            (h.arrest > 0
              ? hi('MOVE!', 'भागो!')
              : h.out > 0
                ? hi('ESCAPING', 'बच रहे हो')
                : hi('PURSUIT', 'पीछा'))
        : '',
    )
    g.visible = !!goal
    $('pin').hidden = !goal
    if (goal) {
      set('kicker', hi('JOB ', 'काम ') + (state.mission + 1) + ' / 6   •   ' + m.title[l])
      set('destination', goal.name[l])
      const sec = Math.ceil(state.remaining)
      set(
        'route',
        hi('Stop ', 'पड़ाव ') +
          (state.stop + 1) +
          ' / ' +
          m.route.length +
          '   ' +
          Math.floor(sec / 60) +
          ':' +
          String(sec % 60).padStart(2, '0') +
          '  ·  ' +
          rideNames[preference[state.mission]][l] +
          ' +₹100',
      )
      g.position.set(goal.x, 0.074, goal.z)
      const proj = new T.Vector3(goal.x, 3.56 + 0.16 * Math.sin(3 * t), goal.z).project(camera)
      const relative = delta(Math.atan2(goal.x - p.pos.x, goal.z - p.pos.z), p.c.yaw)
      const x = proj.z > 1 ? -Math.sign(relative) : proj.x
      const pin = $('pin')
      pin.style.left = clamp((0.5 + x * 0.5) * innerWidth, 41, innerWidth - 41) + 'px'
      pin.style.top =
        clamp(
          proj.z > 1 ? innerHeight * 0.47 : (0.5 - proj.y * 0.5) * innerHeight,
          innerHeight < 480 ? 90 : settingsTop(),
          innerHeight * 0.68,
        ) + 'px'
      pin.querySelector('span')!.textContent = Math.ceil(dist(p.pos, goal)) + ' m'
      pin.querySelector('i')!.style.transform =
        'rotate(' + (Math.abs(x) > 0.9 ? -Math.sign(x) * 90 : 0) + 'deg)'
    } else {
      set('kicker', hi('MONSOON CIRCLE', 'मानसून सर्कल'))
      set('destination', hi('Free roam', 'खुली सैर'))
      set('route', hi('All deliveries complete', 'सभी काम पूरे'))
    }
    const near = p.nearest(p.pos)
    const name = rideNames[near]?.[l]
    const action = v
      ? Math.abs(p.c.speed) > 2
        ? hi('Brake ↓', 'धीमे चलो')
        : hi('Exit', 'उतरो')
      : near >= 0
        ? hi('Ride ', 'चलाओ ') + name
        : ''
    $('interact').hidden = !action || (!!v && Math.abs(p.c.speed) > 2 && !touch())
    const actionLabel = touch() ? action : key('E', action)
    if ($('interact').innerHTML !== actionLabel) $('interact').innerHTML = actionLabel
    set(
      'speed',
      v
        ? Math.round(3.6 * Math.abs(p.c.speed)) +
            ' km/h   •   ' +
            hi('Health ', 'हालत ') +
            Math.ceil(100 - v.state.wear) +
            '%'
        : '',
    )
    set('jump', v ? hi('Drift', 'ड्रिफ्ट') : hi('Jump', 'कूदो'))
    set('boost', v ? hi('Horn', 'हॉर्न') : hi('Run', 'दौड़ो'))
    const hint = touch()
      ? hi('Drag to look  •  Use the stick to move', 'देखने के लिए खींचें  •  चलने के लिए स्टिक घुमाएँ')
      : key('WASD', v ? hi('Drive', 'चलाओ') : hi('Move', 'चलो')) +
        key(v ? 'H' : 'Shift', v ? hi('Horn', 'हॉर्न') : hi('Run', 'दौड़ो')) +
        key('Space', v ? hi('Drift', 'ड्रिफ्ट') : hi('Jump', 'कूदो')) +
        key('↔', hi('Drag to look', 'खींचकर देखो'))
    if ($('hint').innerHTML !== hint) $('hint').innerHTML = hint
    $('hint').hidden = (touch() && t > 10) || (t > 21 && !!m && state.active) || (t > 21 && !m)
    drawMap()
  }
  return { notify, update, touch, hi }
}
