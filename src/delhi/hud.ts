import * as T from 'three'
import { limit } from './roads'
import { terrain } from './world'
import { nearest, pathLength, route, spots, type Node } from './network'
import { type Player } from '../player/controller'
import { type Settings } from '../save'
import { type career, jobs } from './jobs'
import { dist, type Point, delta } from '../core/math'
import { $ } from '../ui/hud'
import './style.css'

export function dashboard(
  scene: T.Scene,
  player: Player,
  prefs: Settings,
  game: ReturnType<typeof career>,
) {
  const { pos, c } = player,
    { profile, mission } = game
  const h = (a: string, b: string) => (prefs.lang ? b : a)
  $('ui').innerHTML = `<div id="hud" class="delhi">
 <button id="mission" class="glass"><div id="kicker"></div><b id="destination"></b><div id="route"></div></button>
 <div id="wallet"><div class="glass" id="cash"></div><button class="glass" id="pause" aria-label="Pause"><i></i><i></i></button></div>
 <div id="heat"></div><div id="notice" hidden></div><div id="quote" hidden></div>
 <canvas id="map" width="330" height="330"></canvas>
 <div id="speed"></div><div id="hint"></div>
 <button id="interact"></button><div id="pad"><div></div></div>
 <button class="touch" id="jump"></button><button class="touch" id="boost"></button>
 <div id="buttons"><button id="camera" class="glass"></button><button id="jobs" class="glass"></button></div>
 <button id="vlog" class="glass"></button>
 <button id="fight" class="glass"></button>
 <div id="battle" hidden></div><div id="counter" hidden></div>
 <button id="weapon"></button><button id="attack"></button><button id="guard"></button>
 <button class="wheel" id="left" aria-label="Turn left"><svg viewBox="0 0 24 24"><path d="M15 4L7 12L15 20"/></svg></button>
 <button class="wheel" id="right" aria-label="Turn right"><svg viewBox="0 0 24 24"><path d="M9 4L17 12L9 20"/></svg></button>
 <button class="wheel" id="reverse" aria-label="Brake or reverse"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M7 9V15M12 9V15M17 9V15"/></svg></button>
 <button class="wheel" id="gas" aria-label="Accelerate"><svg viewBox="0 0 24 24"><path d="M4 13L12 5L20 13M4 20L12 12L20 20"/></svg></button>
 <div id="race" hidden></div><button id="nitro">N₂O</button>
 <div id="credit">© OpenStreetMap contributors</div></div><div id="overlay" hidden></div>`
  const plate = document.createElement('canvas')
  plate.width = plate.height = 2048
  const bg = plate.getContext('2d')!
  bg.translate(1024, 1024)
  terrain(bg, true)
  const banner = (id: string, s: string, delay = 2600) => {
    const el = $(id)
    el.textContent = s
    el.hidden = false
    clearTimeout(+el.dataset.timer!)
    el.dataset.timer = String(window.setTimeout(() => (el.hidden = true), delay))
  }
  const tell = (s: string, ms?: number) => banner('notice', s, ms)
  const ring = new T.Mesh(
    new T.RingGeometry(8.8, 9.5, 48).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#ffbb27', side: T.DoubleSide }),
  )
  ring.add(
    new T.Mesh(
      new T.CylinderGeometry(9.1, 9.1, 1.6, 36, 1, true),
      new T.MeshBasicMaterial({
        color: '#ffbc36',
        transparent: true,
        opacity: 0.29,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    ),
  )
  scene.add(ring)
  const shape = new T.Shape()
  shape.moveTo(-0.96, -0.4)
  shape.lineTo(0, 0.54)
  shape.lineTo(0.96, -0.4)
  shape.lineTo(0.96, 0.09)
  shape.lineTo(0, 1.05)
  shape.lineTo(-0.96, 0.09)
  const arrows = new T.InstancedMesh(
    new T.ShapeGeometry(shape).rotateX(Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#ffcb52', side: T.DoubleSide }),
    22,
  )
  arrows.frustumCulled = false
  scene.add(arrows)
  let prev: Node | undefined,
    path: Node[] = [],
    last = -1,
    street = '',
    next = '',
    remaining = 0
  function recalc() {
    const target = game.target()
    street = nearest(pos).name
    prev = target
    path = target ? route(pos, target) : []
    remaining = pathLength(path) + (path.length ? dist(path[0], pos) : 0)
    ring.visible = !!target
    if (target) ring.position.set(target.x, 0.086, target.z)
    arrows.count = 0
    next = ''
    let lastArrow: Point = pos
    for (let i = 0; i < path.length - 1 && i < 30; i++) {
      const a = path[i],
        b = path[i + 1]
      if (dist(a, lastArrow) < 5) continue
      const ang = Math.atan2(b.x - a.x, b.z - a.z)
      if (!next && dist(a, pos) > 11) {
        const diff = delta(Math.atan2(a.x - pos.x, a.z - pos.z), c.yaw)
        next = Math.abs(diff) > 2.35 ? '↶' : Math.abs(diff) < 0.55 ? '↑' : diff > 0 ? '←' : '→'
      }
      arrows.setMatrixAt(arrows.count++, new T.Matrix4().makeRotationY(ang).setPosition(a.x, 0.079, a.z))
      lastArrow = a
      if (arrows.count === 22) break
    }
    arrows.instanceMatrix.needsUpdate = true
  }
  let units: Point[] = [],
    lastDraw = -1
  function draw(el: HTMLCanvasElement, full: boolean) {
    const g = el.getContext('2d')!,
      w = el.width,
      scale = full ? w / 1940 : 1.23
    g.save()
    g.fillStyle = '#122733'
    g.fillRect(0, 0, w, w)
    g.translate(w / 2, w / 2)
    g.scale(scale, scale)
    if (!full) {
      g.rotate(c.yaw + Math.PI)
      g.translate(-pos.x, -pos.z)
    }
    g.drawImage(plate, -1024, -1024)
    function dot(p: Point, r: number, color: string) {
      g.fillStyle = color
      g.beginPath()
      g.arc(p.x, p.z, r, 0, Math.PI * 2)
      g.fill()
    }
    for (const [i, s] of spots.entries()) {
      dot(s.point, full ? 13 : 5, profile.visits & (1 << i) ? '#61cfb1' : '#ffe8a3')
      if (full) {
        g.font = 'bold 38px Arial'
        g.textAlign = 'center'
        g.fillStyle = '#fff'
        g.strokeStyle = '#152733'
        g.lineWidth = 9
        const text = s.name[prefs.lang]
        g.strokeText(text, s.point.x, s.point.z - 22)
        g.fillText(text, s.point.x, s.point.z - 22)
      }
    }
    if (path.length) {
      g.strokeStyle = '#ffb737'
      g.lineWidth = full ? 10 : 6
      g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(pos.x, pos.z)
      for (const p of path) g.lineTo(p.x, p.z)
      g.stroke()
      dot(path.at(-1)!, full ? 20 : 8, '#ffc136')
    }
    for (const u of units) {
      dot(u, full ? 18 : 8, '#ff4b49')
      dot(u, full ? 8 : 4, '#416bff')
    }
    for (const v of player.rides) dot(v.p, full ? 7 : 4, '#54edff')
    g.translate(pos.x, pos.z)
    g.rotate(Math.PI - c.yaw)
    if (full) g.scale(2.5, 2.5)
    g.fillStyle = '#fff'
    g.strokeStyle = '#142435'
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(0, -16)
    g.lineTo(11, 11)
    g.lineTo(0, 6)
    g.lineTo(-11, 11)
    g.closePath()
    g.stroke()
    g.fill()
    g.restore()
  }
  const set = (id: string, s: string) => {
    if ($(id).textContent !== s) $(id).textContent = s
  }
  function update(
    time: number,
    heat: number,
    car: { held: boolean; unlocked: boolean } | undefined,
    cops: Point[],
  ) {
    units = cops
    const mobile =
      prefs.controls === 2 ||
      (prefs.controls === 0 && (matchMedia('(pointer:coarse)').matches || innerWidth <= 600))
    $('hud').classList.toggle('mobile', mobile)
    const target = game.target(),
      job = jobs[mission.id]
    if (time - last > 0.52 || target !== prev) {
      recalc()
      last = time
    }
    if (time - lastDraw >= 0.065 || time < lastDraw) {
      lastDraw = time
      draw($('map') as HTMLCanvasElement, false)
    }
    set('cash', '₹' + profile.cash.toLocaleString('en-IN'))
    set('heat', heat ? '★'.repeat(heat) : '')
    set(
      'kicker',
      job
        ? job.name[prefs.lang] + '   ·   ' + Math.ceil(mission.limit - mission.clock) + ' s'
        : !player.ride()
          ? h('RAUNAK  /  ROAST CAM', 'रौनक  /  रोस्ट कैम')
          : h('NEW DELHI   /   FREE ROAM', 'नई दिल्ली   /   खुली सैर'),
    )
    set(
      'destination',
      job ? spots[job.stops[mission.stop]].name[prefs.lang] : street || h('Connaught Place', 'कनॉट प्लेस'),
    )
    set(
      'route',
      target
        ? next +
            '  ' +
            Math.round(remaining) +
            ' m   ·   ' +
            (job ? mission.stop + 1 + ' / ' + job.stops.length : h('Waypoint', 'मंज़िल'))
        : h('Open map  →', 'नक्शा खोलें  →'),
    )
    $('hud').classList.toggle('driving', !!player.ride())
    const active = $('hud').classList.contains('fighting')
    $('vlog').hidden = !!player.ride() || active || !!job || !!heat
    set('vlog', player.actor.filming ? '● REC' : h('Vlog', 'व्लॉग') + (mobile ? '' : '  B'))
    $('fight').hidden = !!job
    $('hud').classList.toggle('canEnter', !!(car ? car.unlocked || !car.held : player.nearest(pos) >= 0))
    set('fight', active ? h('Holster', 'रखें') : h('Weapons', 'हथियार') + (mobile ? '' : '  F'))
    set('jobs', h('Events', 'इवेंट') + (mobile ? '' : '   J'))
    set('camera', (c.first ? '3P' : '1P') + (mobile ? '' : '   V'))
    set(
      'interact',
      player.ride()
        ? Math.abs(c.speed) > 2
          ? h('Brake', 'ब्रेक')
          : h('Exit', 'उतरें')
        : car
          ? car.unlocked
            ? h('Take ride', 'गाड़ी लें')
            : h('Stop driver', 'रोकें')
          : player.nearest(pos) >= 0
            ? h('Ride', 'बैठें')
            : h('Garage', 'गैराज'),
    )
    const capped = player.ride() && !$('hud').classList.contains('racing')
    $('speed').classList.toggle('over', !!capped && Math.abs(c.speed) * 3.6 > limit)
    set(
      'speed',
      player.ride()
        ? Math.round(Math.abs(c.speed) * 3.6) +
            ' km/h  ·  ' +
            Math.round(100 - player.ride().state.wear) +
            '% ♥' +
            (capped ? '   ·   ' + h('Limit ', 'सीमा ') + limit : '')
        : '',
    )
    set('jump', player.ride() ? h('Drift', 'ड्रिफ्ट') : h('Jump', 'कूदें'))
    set('boost', player.ride() ? h('Horn', 'हॉर्न') : h('Run', 'दौड़ें'))
    $('hint').hidden = mobile || innerWidth < 780 || time > 24
    if (active) {
      $('hint').hidden = mobile || innerWidth < 760
      set(
        'hint',
        h(
          'WASD Move  •  X Strike  •  C Block  •  1–5 / Q Weapon  •  E Ride  •  F Holster',
          'WASD चलें  •  X वार  •  C रोकें  •  1–5 / Q हथियार  •  E गाड़ी  •  F रखें',
        ),
      )
    } else
      set(
        'hint',
        h(
          'WASD Move  •  E Ride  •  Space Drift / Jump  •  N Nitro  •  G Garage  •  M Map  •  Esc Pause',
          'WASD चलें  •  E गाड़ी  •  Space ड्रिफ्ट / कूदें  •  N नाइट्रो  •  G गैराज  •  M नक्शा  •  Esc मेन्यू',
        ),
      )
  }
  return { update, tell, h, banner, draw, recalc }
}
