import * as T from 'three'
import { sound } from '../audio'
import { kinds, reactions } from '../audio/reactions'
import { monsoon, climate } from '../weather'
import { step, dist, offset, delta } from '../core/math'
import { detailRange } from '../core/model'
import { controller } from '../player/controller'
import { crash } from '../vehicles/drive'
import { patrol } from '../police'
import { prefs, write, key } from '../save'
import { initial, rideNames } from '../missions/story'
import { $ } from '../ui/hud'
import { input } from '../ui/input'
import { dialogs } from '../ui/dialogs'
import { buildCity } from './world'
import { streetscape } from './traffic'
import { nearest, route, spots, toGeo, streetView } from './network'
import { dashboard } from './hud'
import { career, jobs } from './jobs'
export async function start(
  settings: ReturnType<typeof prefs>,
  audio: ReturnType<typeof sound>,
  _resume: boolean,
) {
  const canvas = $('game') as HTMLCanvasElement
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.065, 340)
  scene.background = new T.Color('#ffcd9d')
  scene.fog = new T.FogExp2('#f9b28a', 0.015)
  const hemi = new T.HemisphereLight('#fff3e8', '#ce9d98', 1.76)
  const sun = new T.DirectionalLight('#ffdcad', 2.24)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -44, right: 44, bottom: -44, top: 44, near: 0.1, far: 200 })
  sun.shadow.normalBias = 0.055
  sun.shadow.bias = -0.0004
  scene.add(hemi, sun, sun.target)

  const { ground, walls } = buildCity(scene),
    lod = detailRange(scene)
  const player = await controller(scene, walls, true),
    { c, pos, rides } = player
  const police = patrol(scene, walls, (a, b) => route(a, b, true)),
    road = streetscape(scene)
  const weather = climate(scene, sun, hemi, ground, renderer)
  const game = career(),
    { profile, mission, save } = game
  const nearby = () => road.cars.find((v) => v.speed < 3.6 && dist(pos, v) < 3.9)
  const hud = dashboard(scene, player, settings, game),
    { h, tell } = hud
  const fx = reactions(settings, (s) => hud.banner('quote', s))
  const debug = import.meta.env.DEV && location.search.includes('delhiqa')
  let time = 0,
    sky = 0,
    playing = false,
    cooldown = 0,
    signal = 0,
    shake = 0,
    previous = 0
  function apply() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        [0.68, 1, 1.45][settings.quality],
        Math.sqrt(2160000 / (innerWidth * innerHeight)),
      ),
    )
    renderer.setSize(innerWidth, innerHeight)
    renderer.shadowMap.enabled = !!settings.quality
    renderer.shadowMap.needsUpdate = true
    c.level = profile.level + 1
    audio.volume()
  }
  function mount(i: number) {
    if (c.mounted === i) return true
    const here = pos.clone(),
      a = c.heading
    if (player.ride() && !player.interact()) return false
    const ride = rides[i]
    ride.p.set(here.x, 0, here.z)
    ride.state.heading = a
    for (const o of rides)
      if (o !== ride && dist(o.p, here) < 3) {
        const q = offset(offset(here, a, -6), a + Math.PI / 2, 3)
        o.p.set(q.x, 0, q.z)
      }
    player.interact(i)
    profile.ride = i
    save()
    return true
  }
  function depot() {
    const n = spots[profile.base].point,
      a = n.links.find((l) => l.legal)?.angle ?? n.links[0].angle
    game.mark()
    police.clear()
    c.mounted = -1
    for (const [i, o] of rides.entries()) {
      const p = offset(offset(n, a, -9 - 6 * i), a + Math.PI / 2, 3.6)
      o.p.set(p.x, 0, p.z)
      o.group.rotation.y = o.state.heading = a
      o.state.speed = 0
    }
    player.warp(n, a)
    mount(profile.ride)
  }
  function play() {
    $('overlay').hidden = true
    $('hud').hidden = false
    fx.stop()
    audio.start()
    audio.ui()
    playing = true
    apply()
    hud.recalc()
  }
  function stop() {
    playing = false
    keys.release()
    audio.pause()
    fx.stop()
    save()
    $('hud').hidden = true
    $('overlay').hidden = false
    $('overlay').scrollTop = 0
  }
  function open(title: string, body = '', wide = false) {
    stop()
    $('overlay').innerHTML =
      `<section class="dialog ${wide ? 'atlas' : ''}"><small>BHARAT  /  DELHI</small><h1>${title}</h1>${body}</section>`
    return $('overlay').firstElementChild!
  }
  function button(text: string, fn: () => void, primary = false) {
    const el = document.createElement('button')
    el.innerHTML = text
    el.onclick = fn
    if (primary) el.className = 'primary'
    $('overlay').firstElementChild!.append(el)
    return el
  }
  const back = () => button(h('Back', 'वापस'), pauseMenu, true)
  function garage() {
    open(
      h('Garage', 'गैराज') + '  ·  ₹' + profile.cash,
      `<p>${h('Park before changing rides. Upgrades improve every engine.', 'गाड़ी बदलने से पहले रुकें। सुधार सभी इंजन पर लागू होगा।')}</p>`,
    )
    rides.forEach((r, i) =>
      button(
        rideNames[i][settings.lang] +
          '  ·  ' +
          Math.round(100 - r.state.wear) +
          '% ♥' +
          (i === c.mounted ? ' ✓' : ''),
        () => {
          if (police.h.level || (player.ride() && Math.abs(c.speed) > 2) || !mount(i)) {
            play()
            tell(h('Stop in a clear area and lose the cops.', 'खुले में रुकें और पुलिस से बचें।'))
            return
          }
          play()
        },
      ),
    )
    const price = (profile.level + 1) * 500
    button(
      h('Tune engine', 'इंजन सुधार') +
        '  ' +
        profile.level +
        '/3' +
        (profile.level < 3 ? '   ·   ₹' + price : ''),
      () => {
        profile.cash -= price
        profile.level++
        garage()
      },
    ).disabled = profile.cash < price || profile.level === 3
    button(h('Repair all', 'सभी की मरम्मत') + '  ·  ₹100', () => {
      profile.cash -= 100
      rides.forEach((v) => (v.state.wear = 0))
      garage()
    }).disabled = profile.cash < 100 || !rides.some((v) => v.state.wear)
    back()
  }
  function soundboard() {
    const el = open(
      h('Meme reactions', 'मीम संवाद'),
      `<p>${h('Hindi speech uses device voices. 18+ enables strong language and your own audio. Choose clips you own, up to 2 MB. Only the first 8 seconds play.', 'हिंदी आवाज़ फ़ोन पर निर्भर है। 18+ में गाली और आपकी अपनी ऑडियो। अधिकतम 2 MB, पहले 8 सेकंड।')}</p>`,
    )
    const opts = [h('Off', 'बंद'), h('Clean', 'साफ़'), h('18+ Explicit', '18+ गाली')]
    button(
      opts[settings.reactions] + '   ⇄',
      () => {
        settings.reactions = (settings.reactions + 1) % 3
        write(key + '.prefs', settings)
        soundboard()
      },
      true,
    )
    const status = document.createElement('p')
    kinds.forEach((kind, i) => {
      const row = document.createElement('div')
      row.className = 'clip'
      row.innerHTML = `<button>▶  ${h(kind, ['टक्कर', 'जीत', 'हार', 'पुलिस'][i])}</button>${settings.reactions === 2 ? '<label>+ MP3<input type="file" accept="audio/*"></label>' : ''}${fx.custom.urls.has(i) ? '<button>×</button>' : ''}`
      row.querySelector('button')!.onclick = () => {
        fx.play(i, true)
        status.textContent = settings.reactions ? $('quote').textContent : opts[0]
      }
      const file = row.querySelector('input')
      if (file)
        file.onchange = async () => {
          const blob = file.files?.[0]
          if (!blob) return
          if (blob.size > 2e6 || !blob.type.startsWith('audio/')) {
            status.textContent = h('Choose audio under 2 MB', '2 MB से कम ऑडियो चुनें')
            return
          }
          const saved = await fx.custom.import(i, blob)
          soundboard()
          if (!saved) $('clipstatus').textContent = h('Session only', 'इस खेल तक')
        }
      if (fx.custom.urls.has(i))
        row.querySelectorAll('button')[1].onclick = async () => {
          await fx.custom.import(i)
          soundboard()
        }
      el.append(row)
    })
    status.id = 'clipstatus'
    el.append(status)
    back()
  }
  function atlas() {
    hud.recalc()
    const busy = mission.id >= 0
    open(
      h('City map', 'शहर का नक्शा'),
      `<p>${busy ? h('Finish or cancel your job to pin a destination.', 'पहले काम पूरा या रद्द करें।') : h('Tap a road to set GPS. Visit gold dots for ₹75 each.', 'रास्ता चुनें। हर सुनहरे बिंदु के लिए ₹75।')}  ·  ${profile.visits.toString(2).replaceAll('0', '').length}/11</p>
  <canvas id="atlas" width="1300" height="1300"></canvas>
  <a id="sv" target="_blank" rel="noopener noreferrer" href="${streetView(pos, c.yaw)}">Google Street View →</a> ${toGeo(pos).join(', ')}
  <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a>`,
      true,
    )
    const canvas = $('atlas') as HTMLCanvasElement
    hud.draw(canvas, true)
    if (!busy)
      canvas.onclick = (e) => {
        const r = canvas.getBoundingClientRect()
        game.mark(
          nearest({
            x: ((e.clientX - r.x) / r.width - 0.5) * 1940,
            z: ((e.clientY - r.y) / r.height - 0.5) * 1940,
          }),
        )
        play()
      }
    button(h('Resume', 'जारी रखें'), play, true)
    if (game.target())
      button(busy ? h('Cancel job', 'काम रद्द करें') : h('Clear route', 'रास्ता हटाएँ'), () => {
        game.mark()
        play()
      })
  }
  function board() {
    open(h('Street jobs', 'काम') + '  ·  ' + profile.wins)
    if (mission.id >= 0)
      button(h('Cancel current job', 'काम रद्द करें'), () => {
        game.mark()
        play()
      })
    else
      jobs.forEach((job, i) => {
        const best = profile.best[i]
        button(
          `<div>${job.name[settings.lang]}<span>${job.detail[settings.lang]}${best ? '  ·  ' + h('Best ', 'रिकॉर्ड ') + best.toFixed(1) + 's' : ''}</span></div><strong>₹${job.pay}</strong>`,
          () => {
            if (job.auto && c.mounted !== 1 && (!player.ride() || Math.abs(c.speed) < 2)) mount(1)
            if (!player.ride() || (job.auto && c.mounted !== 1)) {
              play()
              tell(h('Stop and select the right ride in Garage.', 'गैराज में सही गाड़ी चुनें।'))
              return
            }
            game.start(i, pos)
            if (i === 4) sky = 54
            play()
            tell(job.detail[settings.lang], 4300)
            if (job.heat) {
              police.h.grace = 0
              police.offense(player)
              fx.play(3)
            }
          },
        ).id = 'job' + i
      })
    button(h('Resume', 'जारी रखें'), play, true)
  }
  const menus = dialogs(
    settings,
    initial(),
    play,
    () => {},
    depot,
    save,
    apply,
    () => location.reload(),
  )
  function pauseMenu() {
    open(h('Paused', 'विराम'))
    button(h('Resume', 'जारी रखें'), play, true)
    button(h('Map & Street View', 'नक्शा और स्ट्रीट व्यू'), atlas)
    button(h('Street jobs', 'काम'), board)
    button(h('Garage', 'गैराज'), garage)
    button(h('Meme sounds  ·  18+', 'मीम आवाज़ें  ·  18+'), soundboard)
    button(h('Settings & controls', 'सेटिंग्स और नियंत्रण'), () => menus.settings(pauseMenu))
    button(h('Return to depot  ·  end job', 'गैराज लौटें  ·  काम छोड़ें'), () => {
      depot()
      play()
    })
    button(h('Main menu', 'मुख्य मेन्यू'), () => location.reload())
  }
  const pause = () => (playing ? pauseMenu() : play())
  const enter = () => {
    const car = nearby()
    if (!player.ride() && car && player.nearest(pos) < 0) {
      const kind = car.slot % 6 === 2 ? 0 : car.slot % 2 ? 1 : 2
      player.warp(car, car.yaw)
      car.x = car.z = 9999
      mount(kind)
      police.h.grace = 0
      police.offense(player)
      fx.play(3)
      tell(h('Vehicle taken  ·  Lose the patrol', 'गाड़ी ले ली  ·  पुलिस से बचें'))
    } else if (!player.ride() && player.nearest(pos) < 0) garage()
    else if (!player.interact()) tell(h('Stop to get out', 'उतरने के लिए रुकें'))
  }
  const keys = input(player, settings, () => playing, pause, enter, audio.horn)
  const cameraMode = () => {
    c.first = !c.first
    c.yaw = c.heading
    c.pitch = 0.206
  }
  $('camera').onclick = cameraMode
  $('mission').onclick = $('map').onclick = atlas
  $('jobs').onclick = board
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return
    if (!playing) {
      if (e.code === 'KeyM' && $('atlas')) play()
      return
    }
    if (e.code === 'KeyV') cameraMode()
    if (e.code === 'KeyM') atlas()
    if (e.code === 'KeyJ') board()
    if (e.code === 'KeyG') garage()
  })
  window.onblur = () => {
    if (playing && !debug) pause()
  }
  window.onresize = apply
  window.onpagehide = save
  // Reward a controlled drift when the rider straightens out without an impact.
  let slide = 0,
    settled = 0
  function tick() {
    if (!playing) return
    const k = keys.read()
    player.move(k.up, k.side, k.fast, k.jump, monsoon(sky))
    time += step
    sky += step
    cooldown -= step
    signal -= step
    road.update(
      time,
      pos,
      rides.map((r) => r.p),
      c.speed,
    )
    if (
      player.ride() &&
      cooldown < 0 &&
      Math.abs(c.speed) > 3 &&
      road.cars.some((v) => dist(pos, v) < 1.91)
    ) {
      c.impact = Math.abs(c.speed)
      crash(player.ride().state, c.impact)
      cooldown = 1.1
    }
    if (!player.ride() || c.impact || c.speed < 4) slide = settled = 0
    else if (k.jump && Math.abs(delta(c.heading, player.ride().state.travel)) > 0.24 && c.speed > 8) {
      slide += step * c.speed
      settled = 0
    } else if (slide > 0 && (settled += step) > 0.6) {
      if (slide > 6) {
        const amount = Math.min(120, Math.round(slide * 2))
        profile.cash += amount
        tell(h('Clean drift  ·  ', 'ड्रिफ्ट  ·  ') + Math.round(slide) + ' m  +₹' + amount)
        audio.ui()
        save()
      }
      slide = 0
    }
    if (c.impact) {
      audio.hit()
      fx.play(0)
      shake = 0.28
    }
    shake = Math.max(0, shake - step)
    const old = police.h.level
    const result = police.update(player, time)
    if (old < police.h.level) signal = 2.5
    if (signal > 0 && signal <= step && police.h.level) fx.play(3)
    if (result === 'fine') {
      profile.cash = Math.max(0, profile.cash - 100)
      tell(h('Caught  ·  Fine up to ₹100', 'पकड़े गए  ·  जुर्माना ₹100 तक'))
      fx.play(2)
      save()
    }
    if (result === 'escape') {
      tell(h('Patrol lost', 'पुलिस से बच गए'))
      fx.play(1)
    }
    const visited = game.visit(pos)
    if (visited > 0) tell(spots[visited].name[settings.lang] + '  +₹75')
    const event = game.tick(pos, c.mounted, c.speed, c.impact, police.h.level, result === 'fine')
    if (event === 'park') tell(h('Stop the auto in the circle', 'ऑटो को गोले में रोकें'), 850)
    if (event === 'escape') tell(h('Lose the patrol first', 'पहले पुलिस से बचें'), 850)
    if (event === 'gate') {
      audio.ui()
      tell(mission.id === 1 ? h('Passenger aboard', 'सवारी बैठ गई') : h('Checkpoint', 'पड़ाव पार'))
    }
    if (event === 'arrived') {
      audio.ui()
      tell(h('Arrived', 'पहुँच गए'))
    }
    if (event === 'fail') {
      tell(h('Job failed  ·  J to retry', 'काम असफल  ·  J फिर खेलें'))
      fx.play(2)
    }
    if (typeof event === 'object') {
      tell(
        (event.record ? h('Personal best', 'नया रिकॉर्ड') : h('Job complete', 'काम पूरा')) +
          '  ·  ' +
          mission.clock.toFixed(1) +
          's   +₹' +
          event.pay,
        4600,
      )
      fx.play(1)
    }
  }
  function render(dt: number) {
    road.draw(pos, time)
    player.follow(camera, dt)
    if (shake) camera.position.y += Math.sin(time * 82) * shake * 0.6
    camera.updateMatrixWorld()
    if (sun.target.position.distanceTo(pos) > 10) {
      sun.position.set(pos.x + 38, 51, pos.z - 34)
      sun.target.position.copy(pos)
      renderer.shadowMap.needsUpdate = true
    }
    lod(camera)
    hud.update(
      time,
      police.h.level,
      !!nearby(),
      police.units.filter((u) => u.group.visible).map((u) => u.p),
    )
    weather.update(camera, sky, settings.quality)
    ;(scene.fog as T.FogExp2).density *= 0.44
    audio.tick(
      c.speed,
      c.mounted,
      monsoon(sky),
      police.h.level,
      road.pedestrians.people.filter((n) => dist(pos, n) < 10).length,
    )
    renderer.render(scene, camera)
  }
  let acc = step
  function frame(now: number) {
    const dt = Math.min(0.15, (now - previous) / 1000)
    previous = now
    if (playing) {
      acc += dt
      while (acc >= step) {
        tick()
        acc -= step
      }
      render(dt)
    }
    requestAnimationFrame(frame)
  }
  depot()
  play()
  tick()
  render(0.02)
  if (import.meta.env.DEV && debug)
    Object.assign(window, {
      __delhi: { tick, render, game, player, road, renderer, police, board, play, fx, spots, keys },
    })
  if (!debug || !location.search.includes('manual')) requestAnimationFrame(frame)
}
